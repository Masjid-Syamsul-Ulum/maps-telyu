// Membuat berkas bentuk ringan dari bentuk lengkap:
//   data/mobil/mobil.bin            data/mobil/mobil.glb yang dimampatkan (disusulkan sesudah map tampil)
//   data/mobil/mobil-ringan.bin    mobil dengan titik yang dirapatkan, dipakai waktu map baru dibuka
//   data/siluet/<daerah>.bin       bentuk sederhana tiap daerah yang tampak dari jauh sebelum daerahnya dimuat: tanah dan jalan
//                                  apa adanya, bagian gedung yang cukup besar, dan daftar letak pohon untuk gambar pohon jauh
// Jalankan ulang tiap kali data/mobil/mobil.glb atau isi sebuah daerah berubah, sebelum alat/jalur.mjs:
//   node alat/ringan.mjs telyu [daerah…]     dengan nama daerah, cuma siluetnya yang dibuat
//   --kendaraan                              mobil dan motor parkirnya ikut dihitung (game)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { AKAR } from './rumah.mjs';
const opsi = process.argv.slice(2).filter(a => a.startsWith('--')),
  [nama = 'telyu', ...cuma] = process.argv.slice(2).filter(a => !a.startsWith('--')),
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

if (!cuma.length) {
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
const M = await import(url('index.js'));
const map = await M.muat({
  scene: new T.Scene(),
  renderer: { shadowMap: {} },
  cahaya: false,
  rinci: true,
  siluet: false,
  kendaraan: opsi.includes('--kendaraan'),
});
map.akar.updateMatrixWorld(true);
const asal = map.akar.position;
// warna rata-rata jenis tanah (nomornya di benda/tanah/shader-datar.js), linear 0 sampai 255
const TANAH = {
  0: [32, 28, 24],
  1: [32, 28, 24],
  2: [30, 28, 18],
  3: [42, 27, 20],
  4: [35, 27, 15],
  5: [24, 25, 11],
  6: [32, 29, 25],
  7: [64, 59, 49],
  8: [40, 35, 28],
  9: [59, 50, 41],
  10: [24, 34, 26],
  11: [64, 59, 49],
  12: [64, 50, 20],
  13: [24, 22, 18],
  14: [64, 59, 49],
};
const SEMPIT = 0.3, // m2: bidang yang lebih kecil (ambang, kusen, perabot) dilewati
  KECIL = 3,
  TIPIS = 0.7; // m: bagian yang ukuran terbesarnya atau ukuran keduanya di bawah ini tidak kelihatan dari jauh
const luas = (a, b, c) => {
  const [ux, uy, uz, wx, wy, wz] = [b, c].flatMap(q => q.map((v, k) => v - a[k]));
  return Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / 2;
};
const rata = new Map(),
  rataPeta = t => {
    if (!t?.image) return [1, 1, 1];
    if (rata.has(t)) return rata.get(t);
    let r = [1, 1, 1];
    try {
      const c = t.image,
        g = c.getContext('2d'),
        d = g.getImageData(0, 0, c.width, c.height).data;
      r = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) r[k] += (d[i + k] / 255) ** 2.2;
      r = r.map(v => (1.2 * v) / (d.length / 4));
    } catch {
      r = [0.6, 0.6, 0.6];
    }
    rata.set(t, r);
    return r;
  };
// gambar atlas (gedung sekitar): warnanya diambil di tempat segitiganya
const kecil = new Map(),
  contoh = (t, uv, I) => {
    let q = kecil.get(t);
    if (!q) {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      g.drawImage(t.image.asli || t.image, 0, 0, 256, 256);
      kecil.set(t, (q = g.getImageData(0, 0, 256, 256).data));
    }
    const r = [0, 0, 0];
    for (const [a, b, c] of [
      [0.6, 0.2, 0.2],
      [0.2, 0.6, 0.2],
      [0.2, 0.2, 0.6],
      [0.34, 0.33, 0.33],
    ]) {
      let x = uv.getX(I[0]) * a + uv.getX(I[1]) * b + uv.getX(I[2]) * c,
        y = uv.getY(I[0]) * a + uv.getY(I[1]) * b + uv.getY(I[2]) * c;
      x -= Math.floor(x);
      y -= Math.floor(y);
      if (t.flipY) y = 1 - y;
      const o = (Math.min(255, (y * 256) | 0) * 256 + Math.min(255, (x * 256) | 0)) * 4;
      for (let k = 0; k < 3; k++) r[k] += (q[o + k] / 255) ** 2.2 * 0.3;
    }
    return r;
  };
const v = new T.Vector3(),
  m4 = new T.Matrix4(),
  byte = c => Math.max(0, Math.min(255, Math.round(c * 255)));
for (const d of map.benda.daerah.children) {
  if (cuma.length && !cuma.includes(d.name)) continue;
  const B = { p: [], n: [], c: [], i: [] },
    L = { p: [], n: [], c: [], i: [] },
    pohon = [],
    kotak = [1e9, 1e9, -1e9, -1e9],
    titik = (m, a, i) => v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).sub(asal);
  d.traverse(m => {
    if (!m.isMesh) return;
    const g = m.geometry,
      A = g.attributes,
      P = A.position,
      I = g.index;
    if (m.isInstancedMesh) {
      if (!A.aux || m.userData.rendah) return;
      /* pagar tanaman dan semak rendah bukan pohon */ g.computeBoundingBox();
      const b = g.boundingBox,
        lebar = (b.max.x - b.min.x + b.max.z - b.min.z) / 2;
      for (let k = 0; k < m.count; k++) {
        m.getMatrixAt(k, m4);
        const e = m4.elements,
          sx = Math.hypot(e[0], e[1], e[2]),
          sy = Math.hypot(e[4], e[5], e[6]);
        pohon.push([e[12], e[14], lebar * sx * 0.66, b.max.y * sy * 0.5].map((q, i) => +q.toFixed(i < 2 ? 1 : 2)));
      }
      return;
    }
    if (/^(tulisan|jala|skuter|mobil_|tikar)/.test(m.name) || m.parent.name === 'mobil') return;
    const n = I ? I.count : P.count,
      ix = k => (I ? I.getX(k) : k);
    if (m.name === 'lahan') {
      const o = L.p.length / 3;
      for (let i = 0; i < P.count; i++) {
        titik(m, P, i);
        L.p.push(v.x, v.y, v.z);
        L.n.push(0, 127, 0);
        L.c.push(...(TANAH[Math.floor(A.aS.getZ(i) + 0.001)] || TANAH[7]));
        kotak[0] = Math.min(kotak[0], v.x);
        kotak[1] = Math.min(kotak[1], v.z);
        kotak[2] = Math.max(kotak[2], v.x);
        kotak[3] = Math.max(kotak[3], v.z);
      }
      for (let k = 0; k < n; k++) L.i.push(o + ix(k));
      return;
    }
    if (m.name === 'kanstin') return;
    // satukan titik yang berimpit, pisahkan per bagian, buang yang kecil
    const kunci = new Map(),
      induk = [],
      X = [],
      ke = new Int32Array(P.count),
      cari = a => {
        while (induk[a] !== a) a = induk[a] = induk[induk[a]];
        return a;
      };
    for (let i = 0; i < P.count; i++) {
      titik(m, P, i);
      const s = `${Math.round(v.x * 50)},${Math.round(v.y * 50)},${Math.round(v.z * 50)}`;
      let k = kunci.get(s);
      if (k === undefined) {
        k = induk.length;
        kunci.set(s, k);
        induk.push(k);
        X.push([v.x, v.y, v.z]);
      }
      ke[i] = k;
    }
    for (let k = 0; k < n; k += 3) {
      const a = cari(ke[ix(k)]);
      induk[cari(ke[ix(k + 1)])] = a;
      induk[cari(ke[ix(k + 2)])] = a;
    }
    const ukur = new Map();
    X.forEach((p, i) => {
      const r = cari(i);
      let u = ukur.get(r);
      if (!u) ukur.set(r, (u = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]));
      for (let k = 0; k < 3; k++) {
        u[k] = Math.min(u[k], p[k]);
        u[k + 3] = Math.max(u[k + 3], p[k]);
      }
    });
    const besar = new Map(
        [...ukur].map(([r, u]) => {
          const s = [u[3] - u[0], u[4] - u[1], u[5] - u[2]].sort((a, b) => b - a);
          return [r, s[0] > KECIL && s[1] > TIPIS && s[0] * s[1] > 5];
        }),
      ),
      W = m.name === 'sekitar' ? null : rataPeta(m.material.map),
      C = m.material.color.toArray(),
      N = A.normal,
      baru = new Map();
    for (let k = 0; k < n; k += 3) {
      if (!besar.get(cari(ke[ix(k)])) || luas(X[ke[ix(k)]], X[ke[ix(k + 1)]], X[ke[ix(k + 2)]]) < SEMPIT) continue;
      for (let e = 0; e < 3; e++) {
        const i = ix(k + e);
        let q = baru.get(i);
        if (q === undefined) {
          const p = X[ke[i]];
          q = B.p.length / 3;
          baru.set(i, q);
          B.p.push(...p);
          B.n.push(...[N.getX(i), N.getY(i), N.getZ(i)].map(a => Math.max(-127, Math.min(127, Math.round(a * 127)))));
          {
            const w =
              W ||
              contoh(
                m.material.map,
                A.uv,
                [0, 1, 2].map(o => ix(k + o)),
              );
            B.c.push(...[0, 1, 2].map(a => byte((A.color ? A.color.getComponent(i, a) : 1) * C[a] * w[a])));
          }
        }
        B.i.push(q);
      }
    }
  });
  if (B.i.length) {
    // titik sedekat 0,8 m disatukan: dari 150 m tidak kelihatan bedanya, dan unduhannya tinggal kurang dari separuhnya
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(B.n), 3, true));
    g.setAttribute('color', new T.BufferAttribute(new Uint8Array(B.c), 3, true));
    g.setIndex(B.i);
    const q = rapatkan(T, g, 0.8);
    B.p = Array.from(q.attributes.position.array);
    B.n = q.attributes.normal.array;
    B.c = q.attributes.color.array;
    B.i = Array.from(q.index.array);
  }
  let a = [1e9, 1e9, 1e9],
    b = [-1e9, -1e9, -1e9];
  for (const G of [B, L])
    for (let i = 0; i < G.p.length; i++) {
      a[i % 3] = Math.min(a[i % 3], G.p[i]);
      b[i % 3] = Math.max(b[i % 3], G.p[i]);
    }
  const pusat = a.map((q, i) => +((q + b[i]) / 2).toFixed(2)),
    skala = +(Math.max(...a.map((q, i) => (b[i] - q) / 2 + 0.01)) / 32700).toPrecision(6),
    bidang = [
      Math.min(kotak[0], a[0]),
      Math.min(kotak[1], a[2]),
      Math.max(kotak[2], b[0]),
      Math.max(kotak[3], b[2]),
    ].map(q => +q.toFixed(1));
  const mesh = [B, L]
    .filter(G => G.i.length)
    .map(G => ({
      nama: 'siluet',
      atribut: {
        position: { d: new Int16Array(G.p.map((q, i) => Math.round((q - pusat[i % 3]) / skala))), n: 3, normal: false },
        normal: { d: new Int8Array(G.n), n: 3, normal: true },
        color: { d: new Uint8Array(G.c), n: 3, normal: true },
      },
      indeks: G.p.length / 3 < 65536 ? new Uint16Array(G.i) : new Uint32Array(G.i),
    }));
  simpan(`data/siluet/${d.name}.bin`, tulis(mesh, { pusat, skala, kotak: bidang, pohon }));
  console.log(d.name, 'gedung', B.i.length / 3, 'tanah', L.i.length / 3, 'pohon', pohon.length, JSON.stringify(bidang));
}
process.exit(0);
