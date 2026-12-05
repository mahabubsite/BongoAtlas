import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './src/server/app.ts';
import { ensureSeeded } from './src/db/seed.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = createApiApp();

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) return next();
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
      })
    );
    app.get('*', (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BongoAtlas server listening on port ${PORT}`);
    // Pre-warm core encyclopedia caches gently in sequence so PostgreSQL connections never spike on cold start
    setTimeout(async () => {
      try {
        await ensureSeeded();
        const base = `http://127.0.0.1:${PORT}`;
        const warmupPaths = [
          '/api/bootstrap',
          '/api/research-coverage',
          '/api/map-data',
          '/api/map/config',
          '/api/places',
          '/api/personalities',
          '/api/timeline',
          '/api/travel/destinations',
          '/api/quiz/hub',
        ];
        for (const p of warmupPaths) {
          try {
            await fetch(`${base}${p}`);
          } catch {
            // Non-fatal per-route warm-up failure
          }
        }
      } catch {
        // Non-fatal background warm-up
      }
    }, 350);
  });
}

startServer();
