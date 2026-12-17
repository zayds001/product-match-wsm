import 'dotenv/config';
import type { NextFunction, Request, Response } from 'express';
import { createExpressApp } from './src/server/app.js';

async function startServer(): Promise<void> {
  const isDev = process.env.NODE_ENV !== 'production' && process.env.VERCEL !== '1';
  const preMiddlewares: Array<(req: Request, res: Response, next: NextFunction) => void> = [];

  if (isDev) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'custom',
    });
    preMiddlewares.push(vite.middlewares);
  }

  const app = createExpressApp({ isDev, preMiddlewares });
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Product Match Express + EJS server running on port ${port} (dev=${isDev})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Product Match server:', err);
  process.exit(1);
});
