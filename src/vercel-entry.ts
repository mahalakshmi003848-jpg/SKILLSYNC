import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const rewrittenPath = parsed.searchParams.get('__path');

      if (rewrittenPath !== null) {
        parsed.searchParams.delete('__path');
        const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
        const remainingQuery = parsed.searchParams.toString();

        if (parsed.pathname === '/api/index' || parsed.pathname === '/api') {
          req.url = cleanSubPath
            ? `/api/${cleanSubPath}${remainingQuery ? `?${remainingQuery}` : ''}`
            : `/api${remainingQuery ? `?${remainingQuery}` : ''}`;
        } else {
          req.url = `${parsed.pathname}${remainingQuery ? `?${remainingQuery}` : ''}`;
        }
      } else if (parsed.pathname === '/api/index') {
        const forwardedRaw =
          req.headers['x-vercel-forwarded-url'] ||
          req.headers['x-forwarded-uri'] ||
          req.headers['x-original-url'];
        const forwardedPath = Array.isArray(forwardedRaw)
          ? forwardedRaw[0]
          : forwardedRaw;

        if (typeof forwardedPath === 'string' && forwardedPath.startsWith('/api')) {
          req.url = forwardedPath;
        } else {
          const remainingQuery = parsed.searchParams.toString();
          req.url = `/api${remainingQuery ? `?${remainingQuery}` : ''}`;
        }
      }
    } catch {
      // Preserve incoming req.url if URL parsing fails
    }
  }

  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
