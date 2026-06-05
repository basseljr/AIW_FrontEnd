import { APP_BASE_HREF } from '@angular/common';
import { renderApplication } from '@angular/platform-server';
import express, { Request, Response, NextFunction } from 'express';
import compression from 'compression';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import bootstrap from './src/main.server';

const PORT = parseInt(process.env['PORT'] ?? '4300', 10);

export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');

  const documentPath = [
    join(serverDistFolder, 'index.server.html'),
    join(browserDistFolder, 'index.csr.html'),
    join(browserDistFolder, 'index.html'),
  ].find(existsSync) ?? join(browserDistFolder, 'index.html');

  const document = readFileSync(documentPath, 'utf8');

  server.use(compression());
  server.use('/assets', express.static(join(browserDistFolder, 'assets'), { maxAge: '7d' }));
  server.use(express.static(browserDistFolder, {
    maxAge: '1y',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    },
  }));

  server.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\n');
  });

  server.get('**', async (req: Request, res: Response, next: NextFunction) => {
    const host = req.headers.host ?? 'localhost';
    if (req.path === '/') {
      return res.redirect(302, '/en');
    }

    try {
      const lang = /^\/(ar)(\/|$)/.test(req.originalUrl) ? 'ar' : 'en';
      const dir = lang === 'ar' ? 'rtl' : 'ltr';

      let rawHtml = await renderApplication(bootstrap, {
        document,
        url: `${req.protocol}://${host}${req.originalUrl}`,
        platformProviders: [{ provide: APP_BASE_HREF, useValue: '/' }],
      });

      rawHtml = rawHtml.replace(
        /<html([^>]*)>/i,
        `<html$1 lang="${lang}" dir="${dir}">`,
      );

      res.send(rawHtml);
    } catch (err) {
      next(err);
    }
  });

  server.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Marketing SSR Error]', err);
    res.status(500).send('Internal Server Error');
  });

  return server;
}

app().listen(PORT, () => {
  console.log(`Marketing SSR listening on http://localhost:${PORT}`);
});
