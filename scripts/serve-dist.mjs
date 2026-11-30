// Static file server for the built site, used by Playwright.
//
// Astro 7 runs `astro dev` and `astro preview` as detached background daemons,
// which breaks Playwright's webServer contract (the process exits immediately).
// Serving `dist/` in the foreground keeps the smoke tests deterministic and
// tests the real build output rather than a dev-server transform.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const ROOT = join(process.cwd(), 'dist');
const PORT = Number(process.env.PORT ?? 4321);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function resolvePath(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const candidate = normalize(join(ROOT, clean));
  // Refuse anything that escapes dist/
  if (!candidate.startsWith(ROOT + sep) && candidate !== ROOT) return null;
  return candidate;
}

const server = createServer(async (req, res) => {
  let filePath = resolvePath(req.url === '/' ? '/index.html' : req.url);
  if (!filePath) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  try {
    let info = await stat(filePath).catch(() => null);
    if (info?.isDirectory()) {
      filePath = join(filePath, 'index.html');
      info = await stat(filePath).catch(() => null);
    }
    if (!info) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, {
      'content-type': TYPES[extname(filePath)] ?? 'application/octet-stream',
      'content-length': body.length,
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch (error) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(error));
  }
});

server.listen(PORT, () => {
  console.log(`serving dist/ at http://localhost:${PORT}`);
});
