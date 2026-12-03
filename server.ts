import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import publicRoutes from './src/server/routes/public.ts';
import adminRoutes from './src/server/routes/admin.ts';
import quizRoutes from './src/server/routes/quiz.ts';
import travelRoutes from './src/server/routes/travel.ts';
import mapRoutes from './src/server/routes/map.ts';
import { recordApiRequest } from './src/server/cache.ts';
import { db } from './src/db/index.ts';
import { ensureSeeded } from './src/db/seed.ts';
import { articles, districts, divisions, historicalPlaces, quizCategories } from './src/db/schema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Basic security headers & JSON parsing
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve admin-uploaded heritage images cleanly in both dev and production
const uploadsDir = path.resolve(__dirname, 'public/uploads');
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

// Lightweight built-in gzip compression for API & text responses > 1 KB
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

// Lightweight sliding-window rate limiter for API routes
const rateHits = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMin: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path.startsWith('/api/ai') ? 'ai' : 'api'}`;
    const now = Date.now();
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

// Mount API routes
app.use('/api/map', rateLimit(1200), mapRoutes);
app.use('/api/ai', rateLimit(25));
app.use('/api/admin', rateLimit(180), adminRoutes);
app.use('/api/quiz', rateLimit(240), quizRoutes);
app.use('/api/travel', rateLimit(240), travelRoutes);
app.use('/api', rateLimit(360), publicRoutes);

// Dynamic SEO XML Sitemap covering divisions, 64 districts, historical places, articles, travel & quizzes
app.get('/sitemap.xml', async (_req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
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

    res.setHeader('Cache-Control', 'public, max-age=600');
    res.type('application/xml').send(xml);
  } catch (error) {
    console.error('Sitemap error:', error);
    res.status(500).send('Unable to generate sitemap');
  }
});

app.get('/robots.txt', (_req, res) => {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

async function startServer() {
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
    // Pre-warm core encyclopedia caches gently in sequence so Cloud SQL connections never spike on cold start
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
