import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GIRLS, BOYS, roster, palettes } from './characters.js';

const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'method_not_allowed' });
        return;
      }
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

      if (url.pathname === '/api/health') {
        sendJson(res, 200, { ok: true, girls: GIRLS.length, boys: BOYS.length });
        return;
      }
      if (url.pathname === '/api/characters') {
        sendJson(res, 200, {
          girls: GIRLS,
          boys: BOYS,
          total: roster.length,
          counts: { girls: GIRLS.length, boys: BOYS.length },
          palettes
        });
        return;
      }

      const rel = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
      const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
      if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
        sendJson(res, 403, { error: 'forbidden' });
        return;
      }
      let data;
      try {
        data = await readFile(filePath);
      } catch {
        sendJson(res, 404, { error: 'not_found' });
        return;
      }
      const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': type,
        'Content-Length': data.length,
        'Cache-Control': 'no-cache'
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (err) {
      console.error('request failed', err);
      sendJson(res, 500, { error: 'internal_error' });
    }
  });
}

const isEntryPoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntryPoint) {
  createServer().listen(PORT, HOST, () => {
    console.log(`hiddei listening on http://${HOST}:${PORT}`);
  });
}
