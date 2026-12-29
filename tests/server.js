import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

/** Serve dist/ e a página de teste. /restrito responde com a política de segurança mais dura. */
const files = { '/': 'dist/index.html', '/widget.js': 'dist/widget.js', '/site': 'tests/site.html', '/restrito': 'tests/site.html', '/recursos': 'tests/features.html', '/photo.png': 'tests/photo.png' };
const types = { js: 'text/javascript', html: 'text/html; charset=utf-8', png: 'image/png' };
createServer(async (request, response) => {
  const path = files[new URL(request.url, 'http://x').pathname];
  if (!path) return response.writeHead(404).end();
  const strict = request.url.startsWith('/restrito');
  response.writeHead(200, {
    'Content-Type': types[path.split('.').pop()],
    ...(strict && { 'Content-Security-Policy': "default-src 'none'; script-src 'self' 'nonce-a'; style-src 'nonce-a'; require-trusted-types-for 'script'" }),
  });
  response.end(await readFile(path));
}).listen(4181);
