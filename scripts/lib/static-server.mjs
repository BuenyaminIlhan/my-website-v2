/**
 * Minimal static file server for the layout guard's `--serve <dir>` option:
 * serves a prerendered build the way the web server does (a route is a folder
 * with an index.html, unknown paths get the 404 page). Local use only, bound to
 * 127.0.0.1 on a free port.
 */
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain', '.xml': 'application/xml',
};

/** The file for a URL path, or null. Never leaves `root`. */
export function fileFor(root, urlPath) {
  let path;
  try {
    path = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  const file = resolve(root, '.' + normalize('/' + path));
  if (file !== root && !file.startsWith(root + sep)) return null;
  if (!existsSync(file)) return null;
  if (statSync(file).isDirectory()) {
    const index = join(file, 'index.html');
    return existsSync(index) ? index : null;
  }
  return file;
}

export function serveStatic(dir) {
  const root = resolve(dir);
  if (!existsSync(join(root, 'index.html'))) {
    return Promise.reject(new Error(`--serve ${dir}: no index.html there. Run npm run build first.`));
  }
  const server = createServer((req, res) => {
    const file = fileFor(root, req.url ?? '/');
    const notFound = join(root, '404', 'index.html');
    const body = file ?? (existsSync(notFound) ? notFound : null);
    const type = TYPES[extname(body ?? '')] ?? 'application/octet-stream';
    const zip = /text|javascript|json|svg|xml/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '');
    const data = body ? readFileSync(body) : Buffer.from('not found');
    res.writeHead(file ? 200 : 404, { 'content-type': type, ...(zip ? { 'content-encoding': 'gzip' } : {}) });
    res.end(zip ? gzipSync(data) : data);
  });
  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => done({
      url: `http://127.0.0.1:${server.address().port}`,
      close: () => new Promise(r => { server.closeAllConnections(); server.close(r); }),
    }));
  });
}
