/**
 * Vercel Node.js Serverless Entry Point (/api and rewritten /api/* routes).
 * Pure ES Module with zero static top-level framework imports so module load never
 * crashes silently before handler diagnostics can run.
 */

let cachedApp = null;
let cachedAppPromise = null;

console.info('[vercel-fn] api/index.mjs registered', {
  runtime: process.env.VERCEL ? 'vercel-serverless' : 'node',
  nodeVersion: process.version,
});

function sendJson(res, statusCode, payload) {
  if (res.headersSent) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function scrubMessage(raw) {
  return String(raw || 'Unknown error').replace(
    /postgres(?:ql)?:\/\/[^\s'"]+/gi,
    '[redacted-db-uri]'
  );
}

async function loadExpressApp() {
  if (cachedApp) return cachedApp;
  if (!cachedAppPromise) {
    cachedAppPromise = import('./_app.mjs')
      .then((mod) => {
        const app = mod?.default || mod?.createApiApp?.();
        if (typeof app !== 'function') {
          throw new Error('api/_app.mjs did not export an Express request handler.');
        }
        cachedApp = app;
        return app;
      })
      .catch((err) => {
        cachedAppPromise = null;
        throw err;
      });
  }
  return cachedAppPromise;
}

export default async function handler(req, res) {
  const rawUrl = typeof req?.url === 'string' ? req.url : '/';
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl, 'http://localhost');
  } catch {
    parsedUrl = new URL('/', 'http://localhost');
  }

  const stage = parsedUrl.searchParams.get('__stage');
  const rewrittenPath = parsedUrl.searchParams.get('__path');
  console.info('[vercel-fn] Request entry', {
    method: req?.method || 'UNKNOWN',
    path: parsedUrl.pathname,
    rewrittenPath: rewrittenPath || undefined,
    stage: stage || undefined,
  });

  // Progressive Diagnostic Stage 1: pure handler (no Express, no DB)
  if (stage === 'basic') {
    return sendJson(res, 200, {
      ok: true,
      stage: 'api-index-basic',
      runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-standalone',
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
    });
  }

  // Progressive Diagnostic Stage 2: minimal Express init only (no DB, no Firebase, no Gemini)
  if (stage === 'express') {
    try {
      const { default: express } = await import('express');
      const diagApp = express();
      diagApp.use((_req, r) => {
        r.setHeader('Cache-Control', 'no-store');
        r.json({
          ok: true,
          stage: 'express-init',
          runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-standalone',
          nodeVersion: process.version,
          timestamp: new Date().toISOString(),
        });
      });
      return diagApp(req, res);
    } catch (err) {
      console.error('[vercel-fn] Stage express failed:', {
        code: err?.code,
        message: scrubMessage(err?.message),
      });
      return sendJson(res, 500, {
        ok: false,
        stage: 'express-init',
        error: 'Express initialization failed.',
        code: err?.code || undefined,
      });
    }
  }

  // Progressive Diagnostic Stage 3: DB module + connection + schema probe only
  if (stage === 'db') {
    try {
      const dbMod = await import('./_db.mjs');
      const health = await dbMod.checkDatabaseHealth();
      return sendJson(res, health.ok ? 200 : 503, {
        ok: health.ok,
        stage: 'db-probe',
        runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-standalone',
        databaseConfigured: health.configured,
        databaseConnected: health.connected,
        schemaAvailable: health.schemaAvailable,
        database: health,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('[vercel-fn] Stage db failed:', {
        code: err?.code,
        message: scrubMessage(err?.message),
      });
      return sendJson(res, 500, {
        ok: false,
        stage: 'db-probe',
        error: 'Database module initialization failed.',
        code: err?.code || undefined,
      });
    }
  }

  // Restore original /api/<subpath> before invoking Express so route matching and middleware see the real path
  if (rewrittenPath && parsedUrl.pathname === '/api') {
    parsedUrl.searchParams.delete('__path');
    const qs = parsedUrl.searchParams.toString();
    req.url = `/api/${rewrittenPath.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  }

  // Full Express application invocation with guarded async error boundary
  try {
    const app = await loadExpressApp();
    return await new Promise((resolve, reject) => {
      res.once('finish', resolve);
      res.once('close', resolve);
      try {
        app(req, res, (nextErr) => {
          if (nextErr) reject(nextErr);
          else resolve(undefined);
        });
      } catch (syncErr) {
        reject(syncErr);
      }
    });
  } catch (err) {
    console.error('[vercel-fn] App invocation error:', {
      method: req?.method,
      path: req?.url?.split('?')[0],
      code: err?.code || err?.cause?.code,
      message: scrubMessage(err?.message),
    });
    return sendJson(res, 500, {
      ok: false,
      error: 'Internal server error.',
      code: err?.code || undefined,
    });
  }
}
