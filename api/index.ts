import app from '../src/server/app.ts';

export default function handler(req: any, res: any) {
  try {
    return app(req, res);
  } catch (err: any) {
    console.error('[vercel-handler] Uncaught synchronous error:', {
      method: req?.method,
      url: typeof req?.url === 'string' ? req.url.split('?')[0] : undefined,
      code: err?.code,
      message: err?.message || 'Serverless invocation failed',
    });
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Internal server error.' }));
    }
  }
}
