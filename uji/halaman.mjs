// Uji halaman situs seperti pengunjung: node uji/halaman.mjs [alamat]
// Tanpa alamat, yang diuji salinan di folder ini. Contoh untuk yang sudah tayang:
//   node uji/halaman.mjs https://masjid-syamsul-ulum.github.io/maps-telyu/
// Dibuka di ukuran laptop dan HP: pilih gambar, tunggu map tampil, ganti ke drone, buka menu, pindah tempat. Galat apa pun dilaporkan.
import { createRequire } from 'node:module';
import { bukaBrowser, sajikan } from './server.mjs';

const { devices } = createRequire(import.meta.url)('playwright');
const tayang = process.argv[2];
const server = tayang ? null : await sajikan();
const browser = await bukaBrowser();
const LAYAR = { laptop: { viewport: { width: 1366, height: 768 } }, hp: devices['Pixel 7'] };

async function jelajahi(nama) {
  const konteks = await browser.newContext(LAYAR[nama]);
  const h = await konteks.newPage();
  const galat = [];
  h.setDefaultTimeout(150000);
  h.on('pageerror', e => galat.push(e.message));
  h.on('console', m => m.type() === 'error' && galat.push(m.text().slice(0, 300)));
  h.on('response', r => r.status() >= 400 && galat.push(`${r.status()} ${r.url()}`));
  const klik = pilih => h.evaluate(p => document.querySelector(p).click(), pilih);
  try {
    await h.goto(tayang || server.alamat);
    await h.getByRole('button', { name: 'Lanjut' }).click();
    // adegan pembuka: laptop menunggu tombolnya, HP memakai Lewati
    // ditekan lewat evaluate: click() menunggu beberapa bingkai, dan tanpa kartu grafis satu bingkai bisa beberapa detik
    const tombol = h.getByRole('button', { name: nama === 'hp' ? 'Lewati' : 'Mulai jelajah' });
    await tombol.waitFor();
    await tombol.evaluate(b => b.click());
    await h.waitForFunction(() => !document.getElementById('alat').hidden);
    await klik('[data-mode=drone]');
    await h.waitForFunction(() => document.querySelector('[data-mode=drone]').getAttribute('aria-pressed') === 'true');
    await klik('#bukaMenu');
    await h.waitForFunction(() => !document.getElementById('menu').hidden);
    await klik('#tempat button:nth-of-type(3)');
    await h.waitForTimeout(8000);
  } catch (e) {
    galat.push(e.message.split('\n')[0]);
  }
  await konteks.close();
  console.log(`${nama}: ${galat.length ? '\n  - ' + [...new Set(galat)].join('\n  - ') : 'tidak ada galat'}`);
  return galat.length;
}

const jumlah = await Promise.all(Object.keys(LAYAR).map(jelajahi));
await browser.close();
server?.tutup();
process.exit(jumlah.some(Boolean) ? 1 : 0);
