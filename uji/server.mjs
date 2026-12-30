// Perkakas bersama untuk uji/: server berkas kecil dan browser.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPE = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

/** Menyajikan folder akar repo. Hasilnya { alamat, tutup }. */
export async function sajikan(akar = AKAR) {
  const server = http.createServer((minta, jawab) => {
    let berkas = path.join(akar, decodeURIComponent(minta.url.split('?')[0]));
    if (fs.existsSync(berkas) && fs.statSync(berkas).isDirectory()) berkas = path.join(berkas, 'index.html');
    if (!berkas.startsWith(akar) || !fs.existsSync(berkas)) {
      jawab.writeHead(404).end();
      return;
    }
    jawab.writeHead(200, { 'content-type': TIPE[path.extname(berkas)] || 'application/octet-stream' });
    fs.createReadStream(berkas).pipe(jawab);
  });
  await new Promise(siap => server.listen(0, '127.0.0.1', siap));
  return { alamat: `http://127.0.0.1:${server.address().port}/`, tutup: () => server.close() };
}

/** Browser dengan WebGL lewat perangkat lunak, jadi hasilnya sama di mesin tanpa kartu grafis. */
export async function bukaBrowser() {
  const { chromium } = createRequire(import.meta.url)('playwright');
  return chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}
