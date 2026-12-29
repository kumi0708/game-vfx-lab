// 開発・撮影用の静的サーバー: node tools/serve.mjs [port]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
export const serve = (port = 0) => new Promise((ok) => {
  const s = http.createServer(async (q, r) => {
    try {
      let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
      if (p.endsWith('/')) p += 'index.html';
      const b = await readFile(join(root, p));
      r.writeHead(200, { 'content-type': (types[extname(p)] || 'application/octet-stream') + ';charset=utf-8', 'cache-control': 'no-store' }); r.end(b);
    } catch { r.writeHead(404); r.end('404'); }
  }).listen(port, '127.0.0.1', () => ok(s));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await serve(+process.argv[2] || 8123); console.log(`http://127.0.0.1:${s.address().port}/`); }
