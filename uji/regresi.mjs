// Uji regresi: membandingkan map sekarang dengan patokan yang tersimpan di uji/patokan/.
//
//   node uji/regresi.mjs                  bandingkan semua mutu
//   node uji/regresi.mjs ultra hp         bandingkan mutu tertentu saja
//   node uji/regresi.mjs --simpan         jadikan keadaan sekarang patokan baru (sesudah perubahan yang disengaja)
//
// Yang dibandingkan: galat di konsol, bentuk tiap mesh, isi shader, jumlah segitiga dan panggilan gambar, dan gambarnya.
// Merapikan kode tidak boleh mengubah satu pun. Mengubah tampilan boleh, asal yang berubah memang yang dimaksud.
// Gambar yang berbeda disimpan di uji/hasil/.
import fs from 'node:fs';
import path from 'node:path';
import { AKAR, bukaBrowser, sajikan } from './server.mjs';

const MUTU = { ultra: 'mutu=ultra', tinggi: 'mutu=tinggi', ringan: 'mutu=ringan', hp: 'mutu=ringan&hp' };
const PATOKAN = path.join(AKAR, 'uji/patokan');
const HASIL = path.join(AKAR, 'uji/hasil');
const LEBAR = 640,
  TINGGI = 360;
const BEDA_WARNA = 20; // beda per saluran (0-255) yang baru dihitung sebagai titik berubah
const BATAS_GAMBAR = 0.3; // persen titik berubah yang masih dianggap sama
// persen beda segitiga dan panggilan yang masih dianggap sama. Mode Ringan lebih longgar karena benda yang tertutup gedung dihitung bertahap menurut waktu
const BATAS_BIAYA = { ultra: 2, tinggi: 2, ringan: 12, hp: 12 };

const kata = process.argv.slice(2);
const simpan = kata.includes('--simpan');
const dipilih = kata.filter(k => !k.startsWith('--'));
const salah = dipilih.filter(k => !MUTU[k]);
if (salah.length) {
  console.error(`Mutu tidak dikenal: ${salah.join(', ')}. Pilihannya: ${Object.keys(MUTU).join(', ')}`);
  process.exit(2);
}

const sudut = JSON.parse(fs.readFileSync(path.join(AKAR, 'uji/sudut.json')));
const server = await sajikan();
const browser = await bukaBrowser();

/** Membuka map di satu mutu dan mencatat semua sudutnya. */
async function catat(mutu) {
  const halaman = await browser.newPage({ viewport: { width: LEBAR, height: TINGGI } });
  halaman.setDefaultTimeout(300000);
  const konsol = [];
  halaman.on('pageerror', e => konsol.push('galat ' + e.message));
  halaman.on('console', m => {
    const t = m.text();
    if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message/.test(t))
      konsol.push(`${m.type()} ${t.slice(0, 600)}`);
  });
  await halaman.goto(`${server.alamat}uji/panggung.html?${MUTU[mutu]}`);
  const siap = await (await halaman.waitForFunction('window.SIAP')).jsonValue();
  if (siap !== 'ya') throw new Error(`${mutu}: ${siap}`);
  const biaya = {},
    mesh = {},
    gambar = {};
  for (const s of sudut.filter(s => s.di.includes(mutu))) {
    const h = await halaman.evaluate(([s, m]) => UJI.ke(s, m), [s, s.mode]);
    gambar[s.id] = h.gambar;
    biaya[s.id] = { segitiga: h.segitiga, panggilan: h.panggilan };
    for (const [k, v] of Object.entries(await halaman.evaluate(() => UJI.isi()))) mesh[`${s.id}: ${k}`] = v;
  }
  const shader = await halaman.evaluate(() => UJI.shader());
  await halaman.close();
  if (konsol.some(k => /CONTEXT_LOST/.test(k)))
    throw new Error('kartu grafis kehabisan memori, tutup program lain lalu ulangi');
  return { konsol: [...new Set(konsol)].sort(), biaya, shader, mesh, gambar };
}

const berkasGambar = (mutu, id) => path.join(PATOKAN, `${mutu}-${id}.webp`);
const tulisGambar = (berkas, data) => fs.writeFileSync(berkas, Buffer.from(data.split(',')[1], 'base64'));

/** Persen titik yang warnanya berubah, dan gambar bedanya (merah = berubah). */
async function bandingGambar(lama, baru) {
  const halaman = await browser.newPage();
  const hasil = await halaman.evaluate(
    async ([lama, baru, batas]) => {
      const baca = async alamat => {
        const i = await createImageBitmap(await (await fetch(alamat)).blob());
        const g = new OffscreenCanvas(i.width, i.height).getContext('2d');
        g.drawImage(i, 0, 0);
        return g.getImageData(0, 0, i.width, i.height);
      };
      const [a, b] = [await baca(lama), await baca(baru)];
      let n = 0;
      for (let i = 0; i < a.data.length; i += 4) {
        const beda = Math.max(...[0, 1, 2].map(k => Math.abs(a.data[i + k] - b.data[i + k])));
        if (beda > batas) {
          n++;
          b.data.set([255, 0, 0], i);
        }
      }
      const c = document.createElement('canvas');
      c.width = b.width;
      c.height = b.height;
      c.getContext('2d').putImageData(b, 0, 0);
      return { persen: (400 * n) / a.data.length, peta: c.toDataURL('image/png') };
    },
    [lama, baru, BEDA_WARNA],
  );
  await halaman.close();
  return hasil;
}

const bedaDaftar = (a, b) => ({ hilang: a.filter(x => !b.includes(x)), baru: b.filter(x => !a.includes(x)) });
const persen = (a, b) => (100 * Math.abs(a - b)) / Math.max(1, a);

/** Daftar perubahan satu mutu dibanding patokannya, dalam kalimat. */
async function bandingkan(mutu, kini) {
  const berkas = path.join(PATOKAN, `${mutu}.json`);
  if (!fs.existsSync(berkas)) return [`belum ada patokan, jalankan: node uji/regresi.mjs ${mutu} --simpan`];
  const lama = JSON.parse(fs.readFileSync(berkas)),
    L = [];
  for (const [nama, beda] of [
    ['konsol', bedaDaftar(lama.konsol, kini.konsol)],
    ['shader', bedaDaftar(lama.shader, kini.shader)],
  ]) {
    for (const x of beda.baru) L.push(`${nama} baru: ${x}`);
    for (const x of beda.hilang) L.push(`${nama} hilang: ${x}`);
  }
  for (const k of new Set([...Object.keys(lama.mesh), ...Object.keys(kini.mesh)])) {
    const a = lama.mesh[k],
      b = kini.mesh[k];
    if (!a) L.push(`mesh baru: ${k}`);
    else if (!b) L.push(`mesh hilang: ${k}`);
    else if (a.join() !== b.join()) L.push(`bentuk berubah: ${k}`);
  }
  for (const [id, b] of Object.entries(kini.biaya)) {
    const a = lama.biaya[id];
    if (!a) {
      L.push(`sudut baru: ${id}`);
      continue;
    }
    for (const x of ['segitiga', 'panggilan'])
      if (persen(a[x], b[x]) > BATAS_BIAYA[mutu]) L.push(`${id}: ${x} ${a[x]} menjadi ${b[x]}`);
    const png = 'data:image/webp;base64,' + fs.readFileSync(berkasGambar(mutu, id)).toString('base64');
    const g = await bandingGambar(png, kini.gambar[id]);
    if (g.persen > BATAS_GAMBAR) {
      L.push(`${id}: gambar berubah ${g.persen.toFixed(2)}% (uji/hasil/${mutu}-${id}*)`);
      fs.mkdirSync(HASIL, { recursive: true });
      tulisGambar(path.join(HASIL, `${mutu}-${id}.webp`), kini.gambar[id]);
      tulisGambar(path.join(HASIL, `${mutu}-${id}-beda.png`), g.peta);
    }
  }
  // yang bisa berarti kerusakan ditaruh di atas; daftar bentuk dan shader biasanya panjang dan menutupinya
  const biasa = x => /^(bentuk berubah|shader)/.test(x);
  return [...L.filter(x => !biasa(x)), ...L.filter(biasa)];
}

let gagal = 0;
const periksa = async mutu => {
  try {
    const kini = await catat(mutu);
    if (simpan) {
      fs.mkdirSync(PATOKAN, { recursive: true });
      const { gambar, ...data } = kini;
      for (const [id, g] of Object.entries(gambar)) tulisGambar(berkasGambar(mutu, id), g);
      fs.writeFileSync(path.join(PATOKAN, `${mutu}.json`), JSON.stringify(data, null, 1) + '\n');
      console.log(`${mutu}: patokan disimpan`);
      return;
    }
    const L = await bandingkan(mutu, kini);
    if (L.length) gagal++;
    console.log(
      L.length
        ? `${mutu}: ${L.length} perubahan\n${L.slice(0, 40)
            .map(x => '  - ' + x)
            .join('\n')}`
        : `${mutu}: sama dengan patokan`,
    );
    if (L.length > 40) console.log(`  … dan ${L.length - 40} lagi`);
  } catch (e) {
    gagal++;
    console.log(`${mutu}: gagal dijalankan, ${e.message}`);
  }
};

// Tinggi dan Ultra memakai banyak memori, jadi bergantian. Ringan dan HP bisa bersamaan
const urut = dipilih.length ? dipilih : Object.keys(MUTU);
await Promise.all(urut.filter(m => m === 'ringan' || m === 'hp').map(periksa));
for (const mutu of urut.filter(m => m === 'tinggi' || m === 'ultra')) await periksa(mutu);
await browser.close();
server.tutup();
process.exit(gagal ? 1 : 0);
