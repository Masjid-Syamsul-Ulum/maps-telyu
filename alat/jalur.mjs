// Menghitung bagian map yang bisa dipijak dan dilewati, lalu menyimpannya ke maps/<nama>/data/jalur/:
// daftar.json (ukuran, daftar ubin, peta ketinggian untuk drone) dan satu berkas per ubin yang diambil waktu pemain mendekat.
// Jalankan ulang tiap kali bentuk atau batas map berubah:
//
//   npm i --no-save @napi-rs/canvas
//   node alat/jalur.mjs telyu [--kendaraan]     --kendaraan = mobil dan motor parkirnya ikut dihitung (game)
//
// Caranya: semua permukaan padat dipotong ke petak 20 cm, dicari lantai yang punya ruang setinggi orang,
// lalu ditelusuri dari titik mulai. Tempat yang tidak tersambung dari situ dianggap tidak bisa didatangi.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { AKAR } from './rumah.mjs';

const nama = process.argv.slice(2).find(a => !a.startsWith('--')) || 'telyu';
const PETAK = 0.2,
  NAIK = 0.35,
  TINGGI = 1.7,
  JARI = 0.28; // meter: ukuran petak, langkah naik, tinggi orang, jari-jari badan
const LANGIT = 1; // ukuran petak untuk drone

const T = await import('three'),
  M = await import(pathToFileURL(path.join(AKAR, 'maps', nama, 'index.js')).href);
const peringatan = console.warn;
console.warn = () => {};
const map = await M.muat({
  scene: new T.Scene(),
  renderer: { shadowMap: {} },
  cahaya: false,
  rinci: true,
  kendaraan: process.argv.includes('--kendaraan'),
});
console.warn = peringatan;
map.akar.updateMatrixWorld(true);
const J = M.jelajah,
  kotak = p => [
    Math.min(...p.map(q => q[0])),
    Math.min(...p.map(q => q[1])),
    Math.max(...p.map(q => q[0])),
    Math.max(...p.map(q => q[1])),
  ];
const dalam = (p, x, z) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
      c = !c;
  return c;
};

// ---------- segitiga padat, dipotong ke petak: f(kolom, baris, yBawah, yAtas)
const potong = (P, k, v, sisi) => {
  const o = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      da = (a[k] - v) * sisi,
      db = (b[k] - v) * sisi;
    if (da >= 0) o.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
  }
  return o;
};
function cacah(P, X0, Z0, s, W, H, f) {
  const x0 = Math.min(P[0][0], P[1][0], P[2][0]),
    x1 = Math.max(P[0][0], P[1][0], P[2][0]),
    z0 = Math.min(P[0][2], P[1][2], P[2][2]),
    z1 = Math.max(P[0][2], P[1][2], P[2][2]);
  const i0 = Math.max(0, Math.floor((x0 - X0) / s)),
    i1 = Math.min(W - 1, Math.floor((x1 - X0) / s)),
    j0 = Math.max(0, Math.floor((z0 - Z0) / s)),
    j1 = Math.min(H - 1, Math.floor((z1 - Z0) / s));
  for (let j = j0; j <= j1; j++) {
    let B = P;
    if (j1 > j0) B = potong(potong(P, 2, Z0 + j * s, 1), 2, Z0 + (j + 1) * s, -1);
    if (!B.length) continue;
    for (let i = i0; i <= i1; i++) {
      let C = B;
      if (i1 > i0) C = potong(potong(B, 0, X0 + i * s, 1), 0, X0 + (i + 1) * s, -1);
      if (!C.length) continue;
      let a = 1e9,
        b = -1e9;
      for (const v of C) {
        if (v[1] < a) a = v[1];
        if (v[1] > b) b = v[1];
      }
      f(i, j, a, b);
    }
  }
}
function* segitiga() {
  const m = new T.Matrix4(),
    v = new T.Vector3(),
    daftar = [];
  map.akar.traverse(o => {
    if (o.isMesh) daftar.push(o);
  });
  for (const o of daftar) {
    const jenis = M.padat(o);
    if (!jenis) continue;
    const g = o.geometry,
      p = g.attributes.position,
      ix = g.index,
      n = (ix ? ix.count : p.count) / 3;
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      m.copy(o.matrixWorld);
      if (o.isInstancedMesh) {
        const q = new T.Matrix4();
        o.getMatrixAt(k, q);
        m.multiply(q);
      }
      for (let t = 0; t < n; t++) {
        const I = [0, 1, 2].map(e => (ix ? ix.getX(t * 3 + e) : t * 3 + e));
        if (jenis.saring && !jenis.saring(g, I)) continue;
        const P = I.map(i => {
          v.fromBufferAttribute(p, i).applyMatrix4(m);
          return [v.x, v.y, v.z];
        });
        if (jenis.maks !== undefined && Math.min(P[0][1], P[1][1], P[2][1]) > jenis.maks) continue;
        yield [P, jenis];
      }
    }
  }
}

// ---------- jalan kaki
const [x0, z0, x1, z1] = kotak(J.batas).map((v, i) => (i < 2 ? Math.floor(v) - 1 : Math.ceil(v) + 1)),
  W = Math.round((x1 - x0) / PETAK),
  H = Math.round((z1 - z0) / PETAK),
  isi = new Map();
const [u0, w0, u1, w1] = kotak(J.batasDrone).map((v, i) => (i < 2 ? Math.floor(v) - 1 : Math.ceil(v) + 1)),
  DW = (u1 - u0) / LANGIT,
  DH = (w1 - w0) / LANGIT,
  puncak = new Float32Array(DW * DH);
const tidur = Array.from({ length: W * H }, () => null);
for (const [P, jenis] of segitiga()) {
  cacah(P, x0, z0, PETAK, W, H, (i, j, a, b) => {
    if (jenis.benam) {
      a -= 0.6;
      b += 2.4;
    }
    if (b < -0.5) return;
    const q = (tidur[j * W + i] ??= []);
    q.push([a, b]);
  });
  if (jenis.drone)
    cacah(P, u0, w0, LANGIT, DW, DH, (i, j, a, b) => {
      const k = j * DW + i;
      if (b > puncak[k]) puncak[k] = b;
    });
}
for (let c = 0; c < tidur.length; c++) {
  const q = tidur[c];
  if (!q) continue;
  q.sort((a, b) => a[0] - b[0]);
  const o = [q[0]];
  for (const s of q) {
    const e = o.at(-1);
    if (s[0] <= e[1] + 0.02) e[1] = Math.max(e[1], s[1]);
    else o.push(s);
  }
  tidur[c] = o;
}
// lantai di satu petak yang tingginya paling dekat dengan y
const lantai = (c, y) => {
  const q = tidur[c];
  if (!q) return null;
  let h = null;
  for (const s of q) if (Math.abs(s[1] - y) <= NAIK && (h === null || Math.abs(s[1] - y) < Math.abs(h - y))) h = s[1];
  return h;
};
const lega = (c, y) => {
  const q = tidur[c];
  if (q) for (const s of q) if (s[1] > y + NAIK && s[0] < y + TINGGI) return false;
  return true;
};
const R = Math.ceil(JARI / PETAK),
  badan = [];
for (let j = -R; j <= R; j++)
  for (let i = -R; i <= R; i++)
    if (Math.hypot(Math.max(0, Math.abs(i) - 0.5), Math.max(0, Math.abs(j) - 0.5)) * PETAK < JARI) badan.push([i, j]);
const muat = (i, j, y) => {
  for (const [a, b] of badan) {
    const I = i + a,
      K = j + b;
    if (I < 0 || K < 0 || I >= W || K >= H || !lega(K * W + I, y)) return false;
    if (Math.abs(a) + Math.abs(b) === 1 && lantai(K * W + I, y) === null) return false;
  }
  return true;
};
const petak = (x, z) => [Math.floor((x - x0) / PETAK), Math.floor((z - z0) / PETAK)],
  batas = new Uint8Array(W * H);
for (let j = 0; j < H; j++)
  for (let i = 0; i < W; i++) batas[j * W + i] = dalam(J.batas, x0 + (i + 0.5) * PETAK, z0 + (j + 0.5) * PETAK) ? 1 : 0;
const capai = Array.from({ length: W * H }, () => null),
  antre = [],
  ujung = new Uint8Array(W * H);
// atap yang memang ditutup dari pejalan kaki (tutup di maps/<nama>/jelajah.js)
const ditutup = (i, j, y) => {
  const x = x0 + (i + 0.5) * PETAK,
    z = z0 + (j + 0.5) * PETAK;
  return (J.tutup || []).some(q => y > q[4] && x > q[0] && z > q[1] && x < q[2] && z < q[3]);
};
const masuk = (i, j, y) => {
  if (ditutup(i, j, y)) return;
  const c = j * W + i,
    q = (capai[c] ??= []);
  if (q.some(v => Math.abs(v - y) < 0.02)) return;
  q.push(y);
  antre.push([i, j, y]);
};
for (const [x, z] of J.mulai) {
  const [i, j] = petak(x, z),
    y = lantai(j * W + i, 0);
  if (y === null || !muat(i, j, y)) throw Error('titik mulai tidak bisa dipijak');
  masuk(i, j, y);
}
while (antre.length) {
  const [i, j, y] = antre.pop();
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const I = i + a,
      K = j + b;
    if (I < 0 || K < 0 || I >= W || K >= H) continue;
    const c = K * W + I;
    for (const [, h] of tidur[c] || []) {
      if (Math.abs(h - y) > NAIK || !muat(I, K, h)) continue;
      if (!batas[c]) {
        ujung[c] = 1;
        continue;
      }
      masuk(I, K, h);
    }
  }
}
let luas = 0,
  lapis = 0;
const A = new Uint8Array(W * H),
  B = new Uint8Array(W * H),
  kode = y => Math.max(2, Math.min(255, Math.round((y + 0.48) / 0.04) + 2));
for (let c = 0; c < W * H; c++) {
  const q = capai[c];
  if (!q) {
    if (ujung[c]) A[c] = 1;
    continue;
  }
  q.sort((a, b) => a - b);
  luas++;
  A[c] = kode(q.findLast(v => v <= q[0] + TINGGI));
  const s = q.filter(v => v > q[0] + TINGGI);
  if (s.length) {
    B[c] = kode(s.findLast(v => v <= s[0] + NAIK));
    lapis++;
  }
  if (q[0] > 9.5) throw Error('lantai terlalu tinggi untuk disimpan');
}
// nilai berurutan yang sama diringkas: [nilai, banyak]
const ringkas = a => {
  const o = [];
  for (let i = 0; i < a.length;) {
    let n = 1;
    while (n < 255 && a[i + n] === a[i]) n++;
    o.push(a[i], n);
    i += n;
  }
  return Buffer.from(o).toString('base64');
};
const D = Uint8Array.from(puncak, v => Math.min(255, Math.ceil(v * 2)));
const UBIN = 256,
  folder = path.join(AKAR, 'maps', nama, 'data/jalur'),
  ada = [];
let besar = 0;
fs.rmSync(folder, { recursive: true, force: true });
fs.mkdirSync(folder);
for (let J = 0; J * UBIN < H; J++)
  for (let I = 0; I * UBIN < W; I++) {
    // isi ubin: lantai bawah lalu lantai atas
    const u = new Uint8Array(UBIN * UBIN * 2);
    let isi = 0;
    for (let j = 0; j < UBIN && J * UBIN + j < H; j++)
      for (let i = 0; i < UBIN && I * UBIN + i < W; i++) {
        const c = (J * UBIN + j) * W + I * UBIN + i,
          q = j * UBIN + i;
        u[q] = A[c];
        u[UBIN * UBIN + q] = B[c];
        if (A[c]) isi++;
      }
    if (isi) {
      const z = zlib.deflateSync(u, { level: 9 });
      fs.writeFileSync(path.join(folder, `${I}_${J}.bin`), z);
      ada.push(`${I}_${J}`);
      besar += z.length;
    }
  }
fs.writeFileSync(
  path.join(folder, 'daftar.json'),
  JSON.stringify({
    x: x0,
    z: z0,
    petak: PETAK,
    lebar: W,
    tinggi: H,
    ubin: UBIN,
    ada,
    drone: { x: u0, z: w0, petak: LANGIT, lebar: DW, tinggi: DH, puncak: ringkas(D) },
  }),
);
console.log(`${ada.length} ubin, ${(besar / 1024).toFixed(0)} KB`);
console.log(
  `${nama}: ${W} x ${H} petak, bisa dijelajahi ${(luas * PETAK * PETAK).toFixed(0)} m2, bertumpuk ${(lapis * PETAK * PETAK).toFixed(0)} m2`,
);
for (const t of J.tempat) {
  const [i, j] = petak(...t.jalan),
    ok = capai[j * W + i];
  console.log(ok ? 'ok   ' : 'BUNTU', t.nama, ok || '');
}
if (process.argv[3]) {
  const c = createCanvas(W, H),
    g = c.getContext('2d'),
    im = g.createImageData(W, H);
  for (let k = 0; k < W * H; k++) {
    const v =
      A[k] > 1
        ? B[k]
          ? [255, 200, 0]
          : [60, 200 - Math.min(150, (A[k] - 14) * 3), 90 + Math.min(160, (A[k] - 14) * 3)]
        : A[k] === 1
          ? [255, 0, 0]
          : batas[k]
            ? [70, 70, 80]
            : [25, 25, 30];
    im.data.set([...v, 255], k * 4);
  }
  g.putImageData(im, 0, 0);
  fs.writeFileSync(process.argv[3], c.toBuffer('image/png'));
}
process.exit(0);
