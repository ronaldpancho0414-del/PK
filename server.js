import http from 'http';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const ALLOWED_PREFIXES = ['/css/', '/js/', '/assets/'];
const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.txt']);
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function pickEncoding(reqHeaders, ext, size) {
  if (!COMPRESSIBLE_EXTS.has(ext) || size < 1024) return null;
  const accept = String(reqHeaders['accept-encoding'] || '').toLowerCase();
  if (/\bbr\b/.test(accept)) return 'br';
  if (/\bgzip\b/.test(accept)) return 'gzip';
  return null;
}

function getCacheControlHeader(ext, hasVersion) {
  if (ext === '.html') return 'no-cache';
  if (hasVersion && ['.js', '.mjs', '.css', '.json', '.webp', '.png', '.jpg', '.jpeg', '.svg', '.woff2'].includes(ext)) {
    return 'public, max-age=31536000, immutable';
  }
  if (['.js', '.mjs', '.css', '.json'].includes(ext)) {
    return 'no-cache';
  }
  return 'public, max-age=3600';
}

function sendFile(req, res, filePath, method, hasVersion) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const encoding = method === 'GET' ? pickEncoding(req.headers, ext, stats.size) : null;
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': getCacheControlHeader(ext, hasVersion),
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    };
    if (COMPRESSIBLE_EXTS.has(ext)) {
      headers['Vary'] = 'Accept-Encoding';
    }
    if (encoding) {
      headers['Content-Encoding'] = encoding;
    } else {
      headers['Content-Length'] = stats.size;
    }

    res.writeHead(200, headers);
    if (method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    const onStreamError = () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal server error');
    };
    stream.on('error', onStreamError);

    if (encoding === 'br') {
      const compressor = zlib.createBrotliCompress({
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
      });
      compressor.on('error', onStreamError);
      stream.pipe(compressor).pipe(res);
    } else if (encoding === 'gzip') {
      const compressor = zlib.createGzip({ level: 6 });
      compressor.on('error', onStreamError);
      stream.pipe(compressor).pipe(res);
    } else {
      stream.pipe(res);
    }
  });
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    });
    res.end();
    return;
  }
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method not allowed');
    return;
  }

  let pathname = '/';
  let hasVersion = false;
  try {
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(parsedUrl.pathname);
    hasVersion = parsedUrl.searchParams.has('v');
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    sendFile(req, res, path.join(__dirname, 'index.html'), method, false);
    return;
  }

  if (ALLOWED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const resolved = path.resolve(__dirname, `.${pathname}`);
    if (!resolved.startsWith(__dirname + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    sendFile(req, res, resolved, method, hasVersion);
    return;
  }

  if (!path.extname(pathname)) {
    sendFile(req, res, path.join(__dirname, 'index.html'), method, false);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, HOST, () => {
  console.log(`Cultivation Rebirth running at http://${HOST}:${PORT}`);
});
