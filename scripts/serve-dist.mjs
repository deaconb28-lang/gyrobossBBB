/**
 * Minimal foreground static server for `dist/`, used by the Playwright suite.
 *
 * `astro preview` daemonizes itself when stdout is not a TTY, so Playwright's
 * `webServer` sees the parent exit immediately and gives up. This stays in the
 * foreground and adds no dependency.
 */

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const ROOT = resolve(process.argv[2] ?? 'dist');
const PORT = Number(process.env.PORT ?? process.argv[3] ?? 4321);
const HOST = process.env.HOST ?? '127.0.0.1';

const TYPES = new Map(
  Object.entries({
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
  }),
);

/** Resolves a URL path to a file inside ROOT, or null if it escapes or is missing. */
function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  let filePath = join(ROOT, clean);

  if (!filePath.startsWith(ROOT + sep) && filePath !== ROOT) return null;

  try {
    if (statSync(filePath).isDirectory()) filePath = join(filePath, 'index.html');
    statSync(filePath);
    return filePath;
  } catch {
    return null;
  }
}

const server = createServer((req, res) => {
  const [urlPath] = (req.url ?? '/').split('?');
  const filePath = resolveFile(urlPath ?? '/');

  if (!filePath) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  res.writeHead(200, {
    'content-type': TYPES.get(extname(filePath)) ?? 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Serving ${ROOT} at http://${HOST}:${PORT}`);
});
