// DealHound — tiny static file server for the app/ directory.
// Node standard library only: no dependencies, no build step.
// Usage: `node serve.ts` then open http://localhost:8080
// The port can be changed with the PORT environment variable.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// The app lives in app/ next to this file, so the server works no matter
// which directory it is started from.
const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const appDir = join(here, 'app');
const port = Number(process.env.PORT ?? 8080);

// Content types for the file kinds the app actually ships. Anything
// unlisted falls back to a generic binary type rather than failing.
const mimeTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function mimeFor(filePath: string): string {
  return mimeTypes[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
}

// Turn a request path into a file inside app/, refusing anything that
// would escape the directory (for example a path containing "..").
function safePath(urlPath: string): string | null {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const joined = normalize(join(appDir, clean));
  if (joined !== appDir && !joined.startsWith(appDir + sep)) return null;
  return joined;
}

// A request for "/" (or any path ending in "/") serves index.html; every
// other path serves the matching file under app/. Missing files get a
// plain 404 instead of leaking a stack trace.
const server = createServer(async (req, res) => {
  try {
    const urlPath = req.url ?? '/';
    let target = safePath(urlPath);
    if (target === null) {
      res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Bad request\n');
      return;
    }
    if (urlPath === '/' || urlPath.endsWith('/')) {
      target = join(target, 'index.html');
    }
    const body = await readFile(target);
    res.writeHead(200, { 'content-type': mimeFor(target) });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found\n');
  }
});

server.listen(port, () => {
  console.log(`DealHound running at http://localhost:${port}`);
});
