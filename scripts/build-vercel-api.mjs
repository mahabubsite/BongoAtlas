#!/usr/bin/env node
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const apiDir = path.resolve(root, 'api');
fs.mkdirSync(apiDir, { recursive: true });

const sharedOptions = {
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  packages: 'external',
  sourcemap: false,
  logLevel: 'info',
};

async function build() {
  await Promise.all([
    esbuild.build({
      ...sharedOptions,
      entryPoints: [path.resolve(root, 'src/server/app.ts')],
      outfile: path.resolve(apiDir, '_app.mjs'),
    }),
    esbuild.build({
      ...sharedOptions,
      entryPoints: [path.resolve(root, 'src/db/index.ts')],
      outfile: path.resolve(apiDir, '_db.mjs'),
    }),
  ]);
  console.log('[build-vercel-api] Built api/_app.mjs and api/_db.mjs successfully.');
}

build().catch((err) => {
  console.error('[build-vercel-api] Failed:', err);
  process.exit(1);
});
