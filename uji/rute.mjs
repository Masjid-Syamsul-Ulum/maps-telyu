// Uji perpindahan kamera tanpa browser: node uji/rute.mjs
// Dari tiap tempat di daftar ke tempat mulai dan sebaliknya: rutenya ada, tidak menembus dinding atau lantai, tidak berputar
// terlalu cepat, dan berhenti tepat di tempat yang sama dengan pindah biasa. Pohon tidak diperiksa (datanya hanya ada di browser).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as T from '../lib/three.module.min.js';
import { jelajah as info } from '../maps/telyu/jelajah.js';

const AKAR = fileURLToPath(new URL('..', import.meta.url));
globalThis.fetch = async a => new Response(fs.readFileSync(a));
globalThis.addEventListener = () => {};
const { buatJelajah } = await import('../jelajah.js'),
  { lintasan } = await import('../lintasan.js'),
  kamera = new T.PerspectiveCamera(),
  J = await buatJelajah({
    T,
    kamera,
    kanvas: { addEventListener() {} },
    info,
    alamat: AKAR + 'maps/telyu/data/jalur/',
  }),
  L = lintasan({ T, kamera, J, info }),
  MULAI = info.tempat[0],
  galat = [];
const arahnya = () => kamera.getWorldDirection(new T.Vector3());
let paling = 0;
for (const [a, b] of info.tempat.slice(1).flatMap(t => [
  [t, MULAI],
  [MULAI, t],
])) {
  // prettier-ignore
  const salah = s => galat.push(`${a.nama} ke ${b.nama}: ${s}`);
  await J.pindah(a);
  await J.sekitar(...b.jalan, 90);
  const R = L.rute({ tujuan: b });
  if (!R) {
    salah('tidak ada rutenya');
    continue;
  }
  paling = Math.max(paling, R.lama);
  let tembus = 0,
    putar = 0,
    lalu = null;
  for (let t = 0; t <= R.lama; t += 1 / 60) {
    const y = R.pasang(t),
      { x, z } = kamera.position;
    // di bawah atap: harus ada lantai yang bisa dipijak tepat di bawahnya
    if (J.atap(x, z) > y + 0.2 && ![-0.5, -0.25, 0, 0.25, 0.5].some(h => J.lantai(x, z, y - 1.62 + h) !== null))
      tembus++;
    const d = arahnya();
    if (lalu) putar = Math.max(putar, (d.angleTo(lalu) * 60 * 180) / Math.PI);
    lalu = d;
  }
  if (tembus) salah(`menembus sesuatu selama ${tembus} bingkai`);
  if (putar > 150) salah(`berputar ${putar.toFixed(0)} derajat per detik`);
  const letak = kamera.position.clone();
  await J.pindah(b);
  if (letak.distanceTo(kamera.position) > 0.15 || lalu.angleTo(arahnya()) > 0.04) salah('berhentinya meleset');
}
console.log(
  galat.length
    ? galat.join('\n')
    : `${info.tempat.length} tempat: semua rute bersih, paling lama ${paling.toFixed(1)} detik`,
);
process.exit(galat.length ? 1 : 0);
