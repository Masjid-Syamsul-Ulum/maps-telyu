// Membuat berkas bentuk ringan dari bentuk lengkap:
//   data/mobil/mobil.bin            data/mobil/mobil.glb yang dimampatkan (disusulkan sesudah map tampil)
//   data/mobil/mobil-ringan.bin    mobil dengan titik yang dirapatkan, dipakai waktu map baru dibuka
//   data/siluet/<daerah>.bin satu mesh per daerah untuk dilihat dari jauh
// Jalankan ulang tiap kali data/mobil/mobil.glb atau isi sebuah daerah berubah:  node alat/ringan.mjs telyu
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { AKAR } from './rumah.mjs';
const nama = process.argv[2] || 'telyu',
  F = path.join(AKAR, 'maps', nama),
  url = f => pathToFileURL(path.join(F, f)).href;
const T = await import('three'),
  { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'),
  { tulis } = await import(url('perkakas/jaring.js')),
  { rapatkan } = await import(url('tampilan/jarak/index.js'));
const simpan = (f, B) => {
  const z = zlib.deflateSync(B, { level: 9 });
  fs.mkdirSync(path.dirname(path.join(F, f)), { recursive: true });
  fs.writeFileSync(path.join(F, f), z);
  console.log(f.padEnd(26), (z.length / 1024).toFixed(1), 'KB');
};
const bulat = (d, J) => J.from(d, Math.round),
  indeks = a => (a.length && a.reduce((m, v) => Math.max(m, v), 0) > 65535 ? Uint32Array.from(a) : Uint16Array.from(a));

{
  // mobil
  const B = fs.readFileSync(path.join(F, 'data/mobil/mobil.glb'));
  simpan('data/mobil/mobil.bin', B);
  const g = await new GLTFLoader().parseAsync(B.buffer.slice(B.byteOffset, B.byteOffset + B.length), ''),
    L = [];
  let a = 0,
    b = 0;
  g.scene.traverse(m => {
    if (!m.isMesh) return;
    const s = m.geometry,
      q = rapatkan(T, s, 0.12 * 8192);
    a += s.index.count / 3;
    b += q.index.count / 3;
    const at = {};
    for (const [k, v] of Object.entries(q.attributes))
      at[k] =
        k === 'position'
          ? { d: bulat(v.array, Int16Array), n: 3, normal: s.attributes.position.normalized }
          : { d: v.array, n: v.itemSize, normal: v.normalized };
    L.push({ nama: m.name, atribut: at, indeks: indeks(q.index.array) });
  });
  simpan('data/mobil/mobil-ringan.bin', tulis(L));
  console.log('segitiga mobil', a, '->', b);
}

console.warn = () => {};
const M = await import(url('index.js')),
  map = await M.muat({ scene: new T.Scene(), renderer: { shadowMap: {} }, cahaya: false, rinci: true });
// warna rata-rata permukaan tanah per jenis (lihat benda/tanah/), linear
const LANTAI = {
  0: [0.125, 0.111, 0.095],
  1: [0.135, 0.117, 0.097],
  2: [0.149, 0.122, 0.09],
  3: [0.165, 0.104, 0.077],
  4: [0.137, 0.106, 0.06],
  5: [0.095, 0.099, 0.044],
  6: [0.127, 0.114, 0.097],
  7: [0.251, 0.231, 0.193],
  8: [0.155, 0.137, 0.111],
  9: [0.231, 0.196, 0.159],
  10: [0.175, 0.242, 0.129],
};
// warna rata-rata tiap petak data/gambar/sekitar.jpg (rumah dan ruko), linear
const PETAK = await (async () => {
  const { loadImage, createCanvas } = await import('@napi-rs/canvas'),
    im = await loadImage(path.join(F, 'data/gambar/sekitar.jpg')),
    c = createCanvas(4, 5),
    g = c.getContext('2d'),
    kl = createCanvas(im.width, im.height),
    h = kl.getContext('2d');
  h.drawImage(im, 0, 0);
  const d = h.getImageData(0, 0, im.width, im.height).data,
    o = Array.from({ length: 20 }, () => [0, 0, 0]),
    lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
    n = im.width / 4;
  for (let y = 0; y < im.height; y += 4)
    for (let x = 0; x < im.width; x += 4)
      for (let k = 0; k < 3; k++)
        o[((y / n) | 0) * 4 + ((x / n) | 0)][k] += lin(d[(y * im.width + x) * 4 + k]) / ((n * n) / 16);
  return o;
})();
map.akar.updateMatrixWorld(true);
const balik = map.akar.matrixWorld.clone().invert();
for (const d of map.benda.daerah.children) {
  const p = [],
    c = [],
    n = [],
    ix = [],
    pohon = [],
    v = new T.Vector3(),
    w = new T.Vector3(),
    mx = new T.Matrix4(),
    mi = new T.Matrix4(),
    nm = new T.Matrix3(),
    kc = new T.Color(),
    lantai = { p: [], c: [], n: [], ix: [] };
  d.traverse(m => {
    if (!m.isMesh) return;
    const g = m.geometry,
      P = g.attributes.position,
      N = g.attributes.normal,
      C = g.attributes.color,
      I = g.index,
      U = m.name === 'sekitar' ? g.attributes.uv : null;
    for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
      mx.copy(balik).multiply(m.matrixWorld);
      if (m.isInstancedMesh) {
        m.getMatrixAt(k, mi);
        mx.multiply(mi);
      }
      if (g.attributes.aux) {
        g.computeBoundingBox();
        const b = g.boundingBox.clone().applyMatrix4(mx);
        if (b.max.y > 2)
          pohon.push([
            +((b.min.x + b.max.x) / 2).toFixed(1),
            +((b.min.z + b.max.z) / 2).toFixed(1),
            +((b.max.x - b.min.x) / 2.1).toFixed(2),
            +(b.max.y / 2).toFixed(2),
          ]);
        continue;
      }
      if (
        /^(kanstin|tulisan|logam|mobil_.*)$/.test(m.name) ||
        (m.isInstancedMesh && (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).radius < 1.6)
      )
        continue; // kendaraan dan benda kecil tidak terlihat dari jarak siluet
      if (!C && m.name !== 'lahan') {
        console.log('  dilewati, tanpa warna titik:', m.name || m.material?.name);
        continue; // misalnya air mancur: tembus pandang dan tidak terlihat dari jauh
      }
      m.isInstancedMesh && m.instanceColor ? m.getColorAt(k, kc) : kc.setRGB(1, 1, 1);
      nm.getNormalMatrix(mx);
      const S = m.name === 'lahan' ? g.attributes.aS : null,
        K = m.name === 'kacagedung' ? 0.8 : 0.93,
        q = S ? lantai : { p, c, n, ix },
        o = q.p.length / 3;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(mx);
        w.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        q.p.push(v.x, v.y, v.z);
        q.n.push(w.x, w.y, w.z);
        const kp = U ? PETAK[Math.floor((1 - U.getY(i)) * 5) * 4 + Math.floor(U.getX(i) * 4)] : [K, K, K],
          t = S
            ? LANTAI[Math.floor(S.getZ(i))] || LANTAI[7]
            : [C.getX(i) * kc.r * kp[0], C.getY(i) * kc.g * kp[1], C.getZ(i) * kc.b * kp[2]];
        q.c.push(...t);
      }
      for (let i = 0; i < I.count; i += 3) {
        const t = [0, 1, 2].map(k => o + I.getX(i + k)),
          e = (a, b) => [0, 1, 2].map(k => q.p[t[a] * 3 + k] - q.p[t[b] * 3 + k]),
          [u, w] = [e(1, 0), e(2, 0)],
          luas = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
        if (S || luas > 0.3) q.ix.push(...t);
      }
    }
  }); // bidang di bawah 0,3 m2 (ambang, kusen, perabot) tidak terlihat dari 150 m
  const jadikan = q => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3));
    g.setIndex(q.ix);
    return g;
  };
  const L = [],
    ringan = rapatkan(T, jadikan({ p, c, n, ix }), 0.8),
    semua = [ringan, ...(lantai.p.length ? [jadikan(lantai)] : [])],
    kotak = new T.Box3();
  for (const g of semua) {
    g.computeBoundingBox();
    kotak.union(g.boundingBox);
  }
  const pusat = kotak
      .getCenter(new T.Vector3())
      .toArray()
      .map(x => +x.toFixed(2)),
    skala = +(Math.max(...kotak.getSize(new T.Vector3()).toArray()) / 2 / 32000).toPrecision(6);
  for (const g of semua) {
    const A = g.attributes;
    L.push({
      nama: 'siluet',
      atribut: {
        position: { d: Int16Array.from(A.position.array, (x, i) => Math.round((x - pusat[i % 3]) / skala)), n: 3 },
        normal: { d: Int8Array.from(A.normal.array, x => Math.round(x * 127)), n: 3, normal: true },
        color: { d: Uint8Array.from(A.color.array, x => Math.min(255, Math.round(x * 255))), n: 3, normal: true },
      },
      indeks: indeks(g.index.array),
    });
  }
  simpan(
    `data/siluet/${d.name}.bin`,
    tulis(L, {
      pusat,
      skala,
      kotak: [kotak.min.x, kotak.min.z, kotak.max.x, kotak.max.z].map(x => +x.toFixed(1)),
      pohon,
    }),
  );
  console.log(
    '  segitiga',
    ix.length / 3 + lantai.ix.length / 3,
    '->',
    L.reduce((s, m) => s + m.indeks.length / 3, 0),
    'pohon',
    pohon.length,
  );
}
process.exit(0);
