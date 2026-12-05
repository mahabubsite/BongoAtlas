import app from '../src/server/app.ts';

console.info('[vercel-fn] api/index.ts module loaded', {
  runtime: process.env.VERCEL ? 'vercel-serverless' : 'node',
  nodeVersion: process.version,
});

export default function handler(req: any, res: any) {
  const rawUrl = typeof req?.url === 'string' ? req.url : '';
  const pathOnly = rawUrl.split('?')[0] || '/';
  console.info('[vercel-fn] Request entry', {
    method: req?.method || 'UNKNOWN',
    path: pathOnly,
  });

  try {
    return app(req, res);
  } catch (err: any) {
    const safeMessage = String(err?.message || 'Serverless invocation failed').replace(
      /postgres(?:ql)?:\/\/[^\s'"]+/gi,
      '[redacted-db-uri]'
    );
    console.error('[vercel-fn] Uncaught synchronous error:', {
      method: req?.method,
      path: pathOnly,
      code: err?.code,
      message: safeMessage,
    });
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Internal server error.' }));
    }
  }
}
