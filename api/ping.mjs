/**
 * Independent zero-dependency Node.js diagnostic endpoint (GET /api/ping).
 * Does NOT import Express, Drizzle, PostgreSQL, Firebase Admin, or Gemini.
 * Used to verify basic Vercel Node.js Serverless Function execution.
 */
export default function handler(req, res) {
  console.info('[vercel-ping] Request received', {
    method: req?.method || 'GET',
    url: typeof req?.url === 'string' ? req.url.split('?')[0] : '/api/ping',
  });

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(
    JSON.stringify({
      ok: true,
      stage: 'basic-node-function',
      endpoint: '/api/ping',
      runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-standalone',
      nodeVersion: process.version,
      vercelRegion: process.env.VERCEL_REGION || null,
      timestamp: new Date().toISOString(),
    })
  );
}
