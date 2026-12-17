import type { IncomingMessage, ServerResponse } from 'http';
import { createExpressApp } from '../src/server/app.js';

const app = createExpressApp({ isDev: false });

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const parsed = new URL(req.url || '/', 'https://example.invalid');
  const targetPath = parsed.searchParams.get('__path');
  if (targetPath) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    req.url = `${targetPath}${qs ? `?${qs}` : ''}`;
  }
  app(req, res);
}
