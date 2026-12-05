import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import publicRoutes from './routes/public.ts';
import adminRoutes from './routes/admin.ts';
import quizRoutes from './routes/quiz.ts';
import travelRoutes from './routes/travel.ts';
import mapRoutes from './routes/map.ts';
import { recordApiRequest } from './cache.ts';
import { isGeminiConfigured } from './ai.ts';
import { getStorageStatus } from './storage.ts';
import {
  checkDatabaseHealth,
  db,
  getDatabaseMode,
  isDatabaseConfigured,
  isServerlessRuntime,
} from '../db/index.ts';
import { ensureSeeded } from '../db/seed.ts';
import { articles, districts, divisions, historicalPlaces, quizCategories } from '../db/schema.ts';

const PROJECT_ROOT = process.cwd();

function resolveBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return (vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`).replace(/\/$/, '');
  }
  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
  if (host) return `${proto}://${host}`.replace(/\/$/, '');
  return 'http://localhost:3000';
}

async function handleSitemap(req: express.Request, res: express.Response) {
  try {
    await ensureSeeded();
    const baseUrl = resolveBaseUrl(req);
    const [divs, dists, places, arts, qCats] = await Promise.all([
      db.select({ slug: divisions.slug }).from(divisions),
      db.select({ slug: districts.slug }).from(districts),
      db.select({ slug: historicalPlaces.slug }).from(historicalPlaces),
      db.select({ slug: articles.slug }).from(articles),
      db.select({ slug: quizCategories.slug }).from(quizCategories),
    ]);

    const urls: string[] = [
      `${baseUrl}/bn`,
      `${baseUrl}/en`,
      `${baseUrl}/bn/divisions`,
      `${baseUrl}/bn/districts`,
      `${baseUrl}/bn/places`,
      `${baseUrl}/bn/history`,
      `${baseUrl}/bn/map`,
      `${baseUrl}/bn/personalities`,
      `${baseUrl}/bn/archive`,
      `${baseUrl}/bn/assistant`,
      `${baseUrl}/bn/travel`,
      `${baseUrl}/en/travel`,
      `${baseUrl}/bn/travel/planner`,
      `${baseUrl}/en/travel/planner`,
      `${baseUrl}/bn/travel/foreign-visitors`,
      `${baseUrl}/en/travel/foreign-visitors`,
      `${baseUrl}/bn/directory`,
      `${baseUrl}/en/directory`,
      `${baseUrl}/bn/culture`,
      `${baseUrl}/en/culture`,
      `${baseUrl}/bn/quiz`,
      `${baseUrl}/en/quiz`,
    ];

    for (const d of divs) {
      urls.push(`${baseUrl}/bn/divisions/${d.slug}`, `${baseUrl}/en/divisions/${d.slug}`);
    }
    for (const d of dists) {
      urls.push(`${baseUrl}/bn/districts/${d.slug}`, `${baseUrl}/en/districts/${d.slug}`);
    }
    for (const p of places) {
      urls.push(`${baseUrl}/bn/places/${p.slug}`, `${baseUrl}/en/places/${p.slug}`);
    }
    for (const a of arts) {
      urls.push(`${baseUrl}/bn/articles/${a.slug}`, `${baseUrl}/en/articles/${a.slug}`);
    }
    for (const q of qCats) {
      urls.push(`${baseUrl}/bn/quiz/${q.slug}`, `${baseUrl}/en/quiz/${q.slug}`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc><changefreq>weekly</changefreq></url>`)
      .join('\n')}\n</urlset>`;

    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=600');
    res.type('application/xml').send(xml);
  } catch (error) {
    console.error('Sitemap error:', error);
    res.status(500).send('Unable to generate sitemap');
  }
}

function handleRobots(req: express.Request, res: express.Response) {
  const baseUrl = resolveBaseUrl(req);
  res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=600');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
}

export function createApiApp(): express.Express {
  const app = express();
  const serverless = isServerlessRuntime();
  console.info('[express-init] Initializing Express application', {
    serverless,
    databaseConfigured: isDatabaseConfigured(),
    databaseMode: getDatabaseMode(),
    storageProvider: getStorageStatus().provider,
    aiConfigured: isGeminiConfigured(),
  });

  // Security headers & JSON body parsing (8mb allows 4MB base64 admin image uploads)
  app.set('trust proxy', 1);

  // Restore original API subpath if Vercel's rewrite maps /api/(.*) -> /api?__path=$1
  app.use((req, _res, next) => {
    const rawPath = req.query?.__path;
    if (typeof rawPath === 'string' && rawPath.length > 0 && req.path === '/api') {
      try {
        const parsed = new URL(req.originalUrl, 'http://localhost');
        parsed.searchParams.delete('__path');
        const cleanedSubpath = rawPath.replace(/^\/+/, '');
        const qs = parsed.searchParams.toString();
        req.url = `/api/${cleanedSubpath}${qs ? `?${qs}` : ''}`;
      } catch {
        // Keep original req.url if parsing fails
      }
    }
    next();
  });

  app.use((req, _res, next) => {
    if (req.path.startsWith('/api')) {
      console.info('[middleware] API request', {
        method: req.method,
        path: req.path,
      });
    }
    next();
  });

  app.use(express.json({ limit: '8mb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Serve local admin-uploaded images ONLY on standalone Node.js / AI Studio environments.
  // On Vercel serverless, the deployment bundle directory is read-only and uploads use Cloudflare R2.
  if (!serverless) {
    const uploadsDir = path.resolve(PROJECT_ROOT, 'public/uploads');
    try {
      fs.mkdirSync(uploadsDir, { recursive: true });
      app.use(
        '/uploads',
        express.static(uploadsDir, {
          maxAge: '30d',
          fallthrough: true,
          setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
          },
        })
      );
    } catch {
      // Ignore if filesystem is read-only
    }
  } else {
    app.use('/uploads', (_req, res) => {
      res.status(404).json({
        error: 'Local /uploads storage is not available in serverless production. Uploaded images are served from Cloudflare R2.',
      });
    });
  }

  // Built-in gzip compression for standalone Node.js API responses > 1 KB.
  // On Vercel, the Edge Network handles Brotli/Gzip compression automatically.
  if (!serverless) {
    app.use((req, res, next) => {
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (!acceptEncoding.includes('gzip') || (!req.path.startsWith('/api') && req.path !== '/sitemap.xml')) {
        return next();
      }

      const origJson = res.json.bind(res);
      res.json = (body: any) => {
        const payload = Buffer.from(JSON.stringify(body), 'utf8');
        if (payload.length < 1024) {
          return origJson(body);
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        const compressed = zlib.gzipSync(payload, { level: 6 });
        return res.send(compressed);
      };
      next();
    });
  }

  // API response-time telemetry middleware
  app.use('/api', (req, res, next) => {
    const start = performance.now();
    res.on('finish', () => {
      const duration = performance.now() - start;
      const cacheHit = res.getHeader('X-Cache') === 'HIT';
      recordApiRequest(req.originalUrl, duration, res.statusCode, cacheHit);
    });
    next();
  });

  // Lightweight sliding-window rate limiter for API routes (bounded to prevent memory leaks)
  const rateHits = new Map<string, { count: number; resetAt: number }>();
  function rateLimit(maxPerMin: number) {
    return (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const key = `${req.ip || 'unknown'}:${req.path.startsWith('/api/ai') ? 'ai' : 'api'}`;
      const now = Date.now();
      if (rateHits.size > 5000) {
        rateHits.clear();
      }
      const entry = rateHits.get(key);
      if (!entry || now > entry.resetAt) {
        rateHits.set(key, { count: 1, resetAt: now + 60_000 });
        return next();
      }
      if (entry.count >= maxPerMin) {
        return res.status(429).json({ error: 'অনুরোধের সীমা অতিক্রম হয়েছে। এক মিনিট পর চেষ্টা করুন।' });
      }
      entry.count += 1;
      next();
    };
  }

  // Lightweight zero-DB ping endpoint (mirrors api/ping.mjs in local / AI Studio runtime)
  app.get('/api/ping', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      stage: 'basic-node-function',
      endpoint: '/api/ping',
      runtime: serverless ? 'vercel-serverless' : 'node-standalone',
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
    });
  });

  // Diagnostic health endpoint (safe — booleans & status only, never exposes secrets or stack traces)
  app.get('/api/health', async (_req, res) => {
    const dbStatus = await checkDatabaseHealth();
    const storage = getStorageStatus();
    const statusCode = dbStatus.ok ? 200 : 503;
    res.setHeader('Cache-Control', 'no-store');
    res.status(statusCode).json({
      ok: dbStatus.ok,
      serverStatus: 'running',
      runtime: serverless ? 'vercel-serverless' : 'node-standalone',
      nodeEnv: process.env.NODE_ENV || 'development',
      databaseConfigured: dbStatus.configured,
      databaseConnected: dbStatus.connected,
      schemaAvailable: dbStatus.schemaAvailable,
      database: dbStatus,
      storage,
      aiConfigured: isGeminiConfigured(),
      cartoConfigured: Boolean(process.env.CARTO_API_KEY && process.env.CARTO_API_KEY.trim().length > 4),
      timestamp: new Date().toISOString(),
    });
  });

  // Support Vercel rewrite query routing for /sitemap.xml and /robots.txt if routed via /api
  app.get('/api', (req, res, next) => {
    if (req.query.__route === 'sitemap') return handleSitemap(req, res);
    if (req.query.__route === 'robots') return handleRobots(req, res);
    return next();
  });

  // Mount API routes
  app.use('/api/map', rateLimit(1200), mapRoutes);
  app.use('/api/ai', rateLimit(25));
  app.use('/api/admin', rateLimit(180), adminRoutes);
  app.use('/api/quiz', rateLimit(240), quizRoutes);
  app.use('/api/travel', rateLimit(240), travelRoutes);
  app.use('/api', rateLimit(360), publicRoutes);

  // SEO XML Sitemap & robots.txt
  app.get('/sitemap.xml', handleSitemap);
  app.get('/robots.txt', handleRobots);

  // Clean 404 JSON for unmatched /api/* endpoints
  app.use('/api', (req, res) => {
    console.warn('[api-404] Unmatched API route', { method: req.method, path: req.path });
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global sanitized error handler (never expose raw stack traces or secrets to browser)
  app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const safeMsg = String(err?.message || 'Unknown error').replace(
      /postgres(?:ql)?:\/\/[^\s'"]+/gi,
      '[redacted-db-uri]'
    );
    console.error('[express-error]', {
      method: req.method,
      path: req.path,
      code: err?.code || err?.cause?.code || undefined,
      message: safeMsg,
    });
    if (res.headersSent) return;
    const status = typeof err?.status === 'number' ? err.status : 500;
    res.status(status).json({
      error: status === 413 ? 'Payload too large.' : 'Internal server error.',
    });
  });

  return app;
}

const sharedApp = createApiApp();
export default sharedApp;
