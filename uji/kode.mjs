// Uji cepat tanpa browser (beberapa detik): node uji/kode.mjs
// Memeriksa: sisa konflik git, alamat import, kunci shader kembar, dan panjang baris.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { AKAR } from './server.mjs';

const BARIS_TERPANJANG = 160;
const BERKAS_TERPANJANG = 1500;
// berkas lama yang belum dipecah. Jangan menambah isinya; keluarkan dari daftar sesudah dipecah
const BOLEH_PANJANG = JSON.parse(fs.readFileSync(path.join(AKAR, 'uji/boleh-panjang.json')));

const masalah = [];
const berkas = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.js', '*.mjs'], {
  cwd: AKAR,
  encoding: 'utf8',
})
  .trim()
  .split('\n')
  .filter(f => !f.startsWith('lib/') && fs.existsSync(path.join(AKAR, f)));

const kunci = new Map();
for (const f of berkas) {
  const isi = fs.readFileSync(path.join(AKAR, f), 'utf8').replace(/^\s*\/\/.*import .*$/gm, ''); // contoh di komentar tidak dihitung
  const baris = isi.split('\n');
  const bolehPanjang = BOLEH_PANJANG[f] || {};
  if (/^(<{7}|>{7}|={7}$)/m.test(isi)) masalah.push(`${f}: ada sisa konflik git`);

  for (const m of isi.matchAll(/(?:from\s+|import\s+|import\()'(\.{1,2}\/[^']+)'/g)) {
    if (!fs.existsSync(path.resolve(AKAR, path.dirname(f), m[1]))) masalah.push(`${f}: import ${m[1]} tidak ada`);
  }

  for (const m of isi.matchAll(/customProgramCacheKey = \(\) => '([^']+)'/g)) {
    if (kunci.has(m[1]) && kunci.get(m[1]) !== f)
      masalah.push(`${f}: kunci shader ${m[1]} sudah dipakai ${kunci.get(m[1])}`);
    kunci.set(m[1], f);
  }

  const panjang = baris.filter(b => b.length > BARIS_TERPANJANG).length;
  if (panjang > (bolehPanjang.baris || 0)) {
    masalah.push(`${f}: ${panjang} baris lebih dari ${BARIS_TERPANJANG} huruf (batas ${bolehPanjang.baris || 0})`);
  }
  if (baris.length > (bolehPanjang.berkas || BERKAS_TERPANJANG)) {
    masalah.push(
      `${f}: ${baris.length} baris, pecah menjadi beberapa berkas (batas ${bolehPanjang.berkas || BERKAS_TERPANJANG})`,
    );
  }
}

console.log(masalah.length ? masalah.map(m => '- ' + m).join('\n') : `${berkas.length} berkas kode: tidak ada masalah`);
process.exit(masalah.length ? 1 : 0);
