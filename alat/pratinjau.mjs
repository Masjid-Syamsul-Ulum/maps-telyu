// Gambar contoh dan besar unduhan tiap mutu untuk layar pilihan. Ulangi tiap warna map atau isi berkasnya berubah:
//   node alat/pratinjau.mjs            semua mutu; atau sebut salah satu: node alat/pratinjau.mjs ultra
// Butuh playwright. Hasilnya aset/mutu/<mutu>.webp (paling besar 15 KB) dan aset/mutu/ukuran.json
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const A = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  { chromium } = createRequire(import.meta.url)('playwright');
const GAME = fs.existsSync(path.join(A, 'js/utama.js')),
  KE = path.join(A, 'aset/mutu'),
  W = 480,
  H = 270,
  MAKS = 15 * 1024;
fs.mkdirSync(KE, { recursive: true });
const TIPE = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
  },
  TEKS = /\.(html|js|css|json|svg)$/;
// besar yang sungguh lewat di jaringan: GitHub Pages memampatkan teks (gzip), berkas lain apa adanya
const besar = f => {
  const b = fs.readFileSync(f);
  return TEKS.test(f) ? zlib.gzipSync(b, { level: 6 }).length : b.length;
};
const berkasUkuran = path.join(KE, 'ukuran.json'),
  hasil = fs.existsSync(berkasUkuran) ? JSON.parse(fs.readFileSync(berkasUkuran)) : {};
let terpakai = new Set();
const srv = http
  .createServer((q, s) => {
    const f = path.join(A, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(A) || !fs.existsSync(f) || !fs.statSync(f).isFile()) {
      s.writeHead(404);
      return s.end();
    }
    terpakai.add(f);
    s.writeHead(200, { 'Content-Type': TIPE[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(s);
  })
  .listen(0);
await new Promise(f => srv.once('listening', f));
const P = srv.address().port;
const b = await chromium.launch({
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
for (const mutu of process.argv[2] ? [process.argv[2]] : ['ringan', 'tinggi', 'ultra']) {
  terpakai = new Set();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  p.setDefaultTimeout(600000);
  p.on('pageerror', e => console.log('galat', e.message));
  await p.goto(`http://localhost:${P}/?uji&mutu=${mutu}`);
  if (GAME) {
    await p.waitForSelector('#daftar button', { state: 'attached' });
    await p.evaluate(n => {
      document.querySelectorAll('#daftar button')[n].click();
      document.getElementById('mulai').click();
    }, +process.env.LATIHAN || 0);
    await p.waitForFunction('window.UJI?.main');
    await p.waitForTimeout(400);
    await p.evaluate(() => document.getElementById('menu').click());
  } // berhenti dulu, supaya ketajamannya tidak diturunkan di komputer yang lambat
  else await p.waitForFunction('!document.getElementById("pesan")');
  // berkas besar (langit dan mobil lengkap) menyusul beberapa detik sesudah gambar pertama
  for (let n = terpakai.size, diam = 0; diam < 45;) {
    await p.waitForTimeout(1000);
    if (terpakai.size === n) diam++;
    else {
      n = terpakai.size;
      diam = 0;
    }
  }
  await p.addStyleTag({ content: 'body>:not(canvas){display:none!important}' });
  await p.waitForTimeout(1500);
  if (GAME)
    await p.evaluate(async () => {
      const k = UJI.dunia.kam;
      k.zoom = 1.5;
      k.setViewOffset(480, 270, 12, 24, 480, 270);
      k.updateProjectionMatrix();
      /* didekatkan supaya bedanya terlihat di gambar kecil */ for (let i = 0; i < 4; i++) {
        UJI.dunia.gambar(0);
        await new Promise(requestAnimationFrame);
      }
    });
  const png = (await p.screenshot({ timeout: 0 })).toString('base64');
  const webp = await p.evaluate(
    async ([png, maks]) => {
      const i = new Image();
      i.src = 'data:image/png;base64,' + png;
      await i.decode();
      const c = document.createElement('canvas');
      c.width = i.width;
      c.height = i.height;
      c.getContext('2d').drawImage(i, 0, 0);
      let u;
      for (let q = 0.86; q > 0.1; q -= 0.04) {
        u = c.toDataURL('image/webp', q);
        if (u.length * 0.75 < maks) break;
      }
      return u.split(',')[1];
    },
    [png, MAKS - 200],
  );
  fs.writeFileSync(path.join(KE, mutu + '.webp'), Buffer.from(webp, 'base64'));
  hasil[mutu] = [...terpakai].filter(f => !f.startsWith(KE)).reduce((s, f) => s + besar(f), 0);
  fs.writeFileSync(
    berkasUkuran,
    JSON.stringify(Object.fromEntries(['ringan', 'tinggi', 'ultra'].filter(k => hasil[k]).map(k => [k, hasil[k]]))) +
      '\n',
  );
  if (process.env.RINCI)
    console.log(
      [...terpakai]
        .map(f => [besar(f), path.relative(A, f)])
        .sort((x, y) => y[0] - x[0])
        .slice(0, 14)
        .map(v => v.join(' '))
        .join('\n'),
    );
  console.log(
    mutu,
    (hasil[mutu] / 1e6).toFixed(1),
    'MB,',
    terpakai.size,
    'berkas, gambar',
    (Buffer.from(webp, 'base64').length / 1024).toFixed(1),
    'KB',
  );
  await p.context().close();
}
await b.close();
srv.close();
