import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isServerlessRuntime } from '../db/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_ROOT = path.resolve(__dirname, '../../public/uploads');

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB binary cap

export class StorageValidationError extends Error {
  statusCode = 400;
}

export class StorageConfigurationError extends Error {
  statusCode = 503;
}

interface ImageSignature {
  ext: '.jpg' | '.png' | '.webp' | '.gif';
  mime: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
}

function detectImageSignature(buf: Buffer): ImageSignature | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: '.png', mime: 'image/png' };
  }
  const ascii4 = buf.subarray(0, 4).toString('ascii');
  const ascii6 = buf.subarray(0, 6).toString('ascii');
  if (ascii6 === 'GIF87a' || ascii6 === 'GIF89a') {
    return { ext: '.gif', mime: 'image/gif' };
  }
  if (ascii4 === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
}

function readR2Config(): { config: R2Config | null; missing: string[] } {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || '';
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || '';
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || '';
  const bucketName = process.env.R2_BUCKET_NAME?.trim() || '';
  const publicUrl = process.env.R2_PUBLIC_URL?.trim() || '';

  const missing: string[] = [];
  if (!accountId) missing.push('R2_ACCOUNT_ID');
  if (!accessKeyId) missing.push('R2_ACCESS_KEY_ID');
  if (!secretAccessKey) missing.push('R2_SECRET_ACCESS_KEY');
  if (!bucketName) missing.push('R2_BUCKET_NAME');
  if (!publicUrl) missing.push('R2_PUBLIC_URL');

  if (missing.length > 0) {
    return { config: null, missing };
  }

  if (!/^https?:\/\//i.test(publicUrl)) {
    return { config: null, missing: ['R2_PUBLIC_URL (must start with https://)'] };
  }

  return {
    config: {
      accountId,
      accessKeyId,
      secretAccessKey,
      bucketName,
      publicUrl: publicUrl.replace(/\/+$/, ''),
    },
    missing: [],
  };
}

let cachedR2Client: { key: string; client: S3Client } | null = null;

function getR2Client(cfg: R2Config): S3Client {
  const cacheKey = `${cfg.accountId}:${cfg.bucketName}`;
  if (cachedR2Client && cachedR2Client.key === cacheKey) {
    return cachedR2Client.client;
  }
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
  cachedR2Client = { key: cacheKey, client };
  return client;
}

export function getStorageStatus(): {
  provider: 'r2' | 'local' | 'unconfigured';
  r2Configured: boolean;
  serverless: boolean;
} {
  const serverless = isServerlessRuntime();
  const { config } = readR2Config();
  if (config) {
    return { provider: 'r2', r2Configured: true, serverless };
  }
  if (serverless) {
    return { provider: 'unconfigured', r2Configured: false, serverless };
  }
  return { provider: 'local', r2Configured: false, serverless };
}

export async function uploadHeritageImage(dataUrl: string): Promise<{
  url: string;
  filename: string;
  bytes: number;
  provider: 'r2' | 'local';
}> {
  const match = /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) {
    throw new StorageValidationError('Only JPEG, PNG, WebP, or GIF image uploads are permitted.');
  }

  const buffer = Buffer.from(match[1], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    throw new StorageValidationError('Image size must be under 4 MB.');
  }

  const sig = detectImageSignature(buffer);
  if (!sig) {
    throw new StorageValidationError('Uploaded file failed image signature verification.');
  }

  const filename = `place-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${sig.ext}`;
  const { config: r2Config, missing } = readR2Config();

  // Prefer Cloudflare R2 whenever configured, and REQUIRE R2 on Vercel serverless (never write to read-only bundle disk)
  if (r2Config) {
    const objectKey = `uploads/${filename}`;
    const client = getR2Client(r2Config);
    await client.send(
      new PutObjectCommand({
        Bucket: r2Config.bucketName,
        Key: objectKey,
        Body: buffer,
        ContentType: sig.mime,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    return {
      url: `${r2Config.publicUrl}/${objectKey}`,
      filename,
      bytes: buffer.length,
      provider: 'r2',
    };
  }

  if (isServerlessRuntime()) {
    throw new StorageConfigurationError(
      `Cloudflare R2 image storage is not configured for Vercel production. Missing: ${missing.join(', ')}.`
    );
  }

  // Standalone Node.js / Google AI Studio local storage fallback with strict path confinement
  fs.mkdirSync(LOCAL_UPLOADS_ROOT, { recursive: true });
  const targetPath = path.resolve(LOCAL_UPLOADS_ROOT, filename);
  const rootWithSep = LOCAL_UPLOADS_ROOT.endsWith(path.sep)
    ? LOCAL_UPLOADS_ROOT
    : LOCAL_UPLOADS_ROOT + path.sep;
  if (!targetPath.startsWith(rootWithSep)) {
    throw new StorageValidationError('Invalid upload destination.');
  }

  await fs.promises.writeFile(targetPath, buffer);
  return {
    url: `/uploads/${filename}`,
    filename,
    bytes: buffer.length,
    provider: 'local',
  };
}
