import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server';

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
        const remainingQuery = parsed.searchParams.toString();
        req.url = `/api${remainingQuery ? `?${remainingQuery}` : ''}`;
      }
    } catch {
      // Preserve incoming req.url if URL parsing fails
    }
  }

  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
