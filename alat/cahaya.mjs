// Menghitung cahaya ruang: berapa cahaya langit dan pantulan pertama (berwarna) yang sampai ke tiap tempat, dari bentuk map yang sekarang.
//   node alat/cahaya.mjs telyu            (perlu g++ dan npm i --no-save @napi-rs/canvas; sekitar 10 menit di 2 inti)
//   hasilnya di maps/<nama>/data/panggang/: ruang-0..7.webp (kisi 3D, Tinggi dan Ultra), tanah.webp (berwarna, Tinggi dan Ultra),
//   luas.webp, lot.webp, petak.webp (Ringan juga memakainya), dan panggang.bin/.json (nilai per titik untuk benda yang bentuknya berubah, Ringan)
// Caranya: semua segitiga ditulis ke satu berkas, lalu alat/cahaya/lacak.cpp menembakkan sinar ke segala arah.
// Letaknya dihitung di dunia, bukan per mesh, jadi benda yang baru ditambahkan tetap mendapat cahaya yang masuk akal.
// alat/cahaya/langit.bin = terang langit per arah (32 x 16, linear), diambil dari peta lingkungan di tampilan/cahaya.js.
import fs from 'node:fs';
import os from 'node:os';
import zlib from 'node:zlib';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { AKAR } from './rumah.mjs';
import { createCanvas } from '@napi-rs/canvas';
const nama = process.argv[2] || 'telyu',
  TMP = process.env.TMP3D || path.join(os.tmpdir(), 'cahaya-' + nama),
  INTI = process.env.INTI || Math.max(1, os.cpus().length >> 1),
  dir = path.join(AKAR, 'maps', nama, 'data/panggang');
fs.mkdirSync(TMP, { recursive: true });
const T = await import('three'),
  M = await import(path.join(AKAR, 'maps', nama, 'index.js')),
  J = JSON.parse(fs.readFileSync(path.join(dir, 'panggang.json'))),
  tahap = process.env.TAHAP || 'segitiga,titik,lacak,dalam,kemas';
const f32 = (f, w, h, n) => {
  const b = fs.readFileSync(path.join(TMP, f));
  return new Float32Array(b.buffer, b.byteOffset, w * h * n);
};

if (tahap.includes('segitiga')) {
  const log = console.warn;
  console.warn = () => {};
  const map = await M.muat({ scene: new T.Scene(), renderer: null, cahaya: false, rinci: true });
  console.warn = log;
  const A = map.akar;
  A.position.set(0, 0, 0);
  A.updateMatrixWorld(true);
  const TANPA =
      /^(helaian|kacabening|serasah|tikar|gulma|jaring|tulisan|basemendalam|basemenlampu|basementulisan|cakrawala|bendera|pembatasair)/,
    DAUN = /^(ketapang|menjari|perdu|pohon|peneduh|jarang|semak|pisang|belukar|ilalang|lain)/;
  // warna lantai menurut jenisnya (benda/tanah/), linear
  const LANTAI = {
    0: [0.14, 0.13, 0.115],
    1: [0.13, 0.12, 0.11],
    2: [0.15, 0.14, 0.12],
    3: [0.17, 0.07, 0.05],
    4: [0.13, 0.1, 0.05],
    5: [0.09, 0.115, 0.035],
    6: [0.1, 0.097, 0.092],
    7: [0.24, 0.235, 0.215],
    8: [0.15, 0.13, 0.11],
    10: [0.07, 0.14, 0.08],
    13: [0.03, 0.03, 0.025],
  };
  const NAMA = {
    lahanjauh: [0.1, 0.12, 0.05],
    lahandekat: [0.1, 0.12, 0.05],
    air: [0.03, 0.045, 0.02],
    kanstin: [0.28, 0.28, 0.26],
    rumput: [0.09, 0.11, 0.04],
  };
  const rata = new Map(),
    rerata = t => {
      if (!t?.image?.width) return [1, 1, 1];
      if (rata.has(t)) return rata.get(t);
      const c = createCanvas(16, 16),
        g = c.getContext('2d');
      let q = [0.5, 0.5, 0.5];
      try {
        if (t.image.data) {
          const d = t.image.data;
          let s = [0, 0, 0],
            n = 0;
          for (let i = 0; i < d.length; i += 4 * 97) {
            s = s.map((v, k) => v + d[i + k]);
            n++;
          }
          q = s.map(v => v / n / 255);
        } else {
          g.drawImage(t.image.asli || t.image, 0, 0, 16, 16);
          const d = g.getImageData(0, 0, 16, 16).data;
          let s = [0, 0, 0],
            W = 0;
          for (let i = 0; i < d.length; i += 4) {
            const w = d[i + 3];
            W += w;
            for (let k = 0; k < 3; k++) s[k] += d[i + k] * w;
          }
          q = s.map(v => v / (W || 1) / 255);
        }
      } catch {}
      if (t.colorSpace === T.SRGBColorSpace) q = q.map(v => v ** 2.2);
      rata.set(t, q);
      return q;
    };
  const fd = fs.openSync(path.join(TMP, 'segitiga.bin'), 'w'),
    BLOK = 1 << 16,
    buf = Buffer.alloc(BLOK * 40),
    F = new Float32Array(buf.buffer, buf.byteOffset, BLOK * 10),
    B = new Uint8Array(buf.buffer, buf.byteOffset, BLOK * 40);
  let n = 0,
    tot = 0;
  const kuras = () => {
    fs.writeSync(fd, buf, 0, n * 40);
    tot += n;
    n = 0;
  };
  const berlubang = new Set(),
    mx = new T.Matrix4(),
    v = [new T.Vector3(), new T.Vector3(), new T.Vector3()],
    w = v.map(q => q.clone());
  A.traverse(m => {
    if (!m.isMesh || TANPA.test(m.name)) return;
    const g = m.geometry,
      P = g.attributes.position,
      I = g.index,
      C = g.attributes.color,
      S = g.attributes.aS,
      b = [].concat(m.material)[0],
      nyala = b.userData.nyala, // lampu dan kaca menyala di dalam masjid: warnanya = terangnya, dipakai dalam.cpp
      daun = DAUN.test(m.name) && b.alphaTest > 0,
      // kisi bintang dan anyaman separuhnya lubang, pagar kawat hampir semuanya
      lubang = daun ? 0 : /jala/.test(m.name) ? 16 : b.alphaTest > 0 ? 8 : 0,
      dua = b.side === T.DoubleSide,
      r = NAMA[m.name] || rerata(b.map),
      k = m.isInstancedMesh ? m.count : 1,
      jml = I ? I.count : P.count;
    if (lubang) berlubang.add(m.name + ' ' + lubang);
    for (let q = 0; q < k; q++) {
      if (m.isInstancedMesh) {
        m.getMatrixAt(q, mx);
        mx.premultiply(m.matrixWorld);
      } else mx.copy(m.matrixWorld);
      for (let i = 0; i < jml; i += 3) {
        const id = [0, 1, 2].map(j => (I ? I.getX(i + j) : i + j));
        for (let j = 0; j < 3; j++) {
          w[j].fromBufferAttribute(P, id[j]).applyMatrix4(mx);
          F[n * 10 + j * 3] = w[j].x;
          F[n * 10 + j * 3 + 1] = w[j].y;
          F[n * 10 + j * 3 + 2] = w[j].z;
        }
        let c = r;
        if (S) c = LANTAI[Math.floor(S.getZ(id[0]) + 0.001)] || LANTAI[7];
        else if (C && !NAMA[m.name])
          c = [0, 1, 2].map(
            z =>
              (r[z] *
                (z ? (z > 1 ? b.color.b : b.color.g) : b.color.r) *
                (C.getComponent(id[0], z) + C.getComponent(id[1], z) + C.getComponent(id[2], z))) /
              3,
          );
        else if (!NAMA[m.name]) c = [r[0] * b.color.r, r[1] * b.color.g, r[2] * b.color.b];
        for (let z = 0; z < 3; z++)
          B[n * 40 + 36 + z] = nyala
            ? Math.sqrt(Math.min(1, c[z] / 64)) * 255
            : Math.min(255, Math.sqrt(Math.min(0.85, Math.max(0.012, c[z]))) * 255);
        B[n * 40 + 39] =
          (nyala ? 32 : 0) |
          lubang |
          (daun ? 1 : 0) |
          (dua ? 2 : 0) |
          (S || (NAMA[m.name] && m.name !== 'kanstin') ? 4 : 0);
        if (++n === BLOK) kuras();
      }
    }
  });
  kuras();
  fs.closeSync(fd);
  if (process.env.UJI) console.log([...berlubang].join('\n'));
  console.log('segitiga', tot);
}
if (tahap.includes('titik')) {
  // Ringan: benda yang bentuknya berubah sejak dipanggang dulu, nilainya dihitung per titik
  const { pakai } = await import(path.join(AKAR, 'maps', nama, 'tampilan/panggang/pakai.js')),
    D = [],
    isi = [],
    a = new T.Vector3(),
    n = new T.Vector3(),
    c = new T.Vector3(),
    mx = new T.Matrix4();
  pakai.catat = (kunci, m, rec, cocok) => {
    if (
      (cocok && !J.baru?.[kunci]) ||
      /^(pohonjauh|semakjauh|tulisan|sekitar|tikar|helaian|jaring|mobil|skuter|motor)/.test(kunci)
    )
      return;
    const g = m.geometry,
      P = g.attributes.position,
      N = g.attributes.normal,
      I = g.index,
      jml = P.count,
      pusat = new Float32Array(jml * 4),
      k = m.isInstancedMesh ? Math.min(3, m.count) : 1;
    for (let i = 0, t = I ? I.count : jml; i < t; i += 3) {
      const q = [0, 1, 2].map(j => (I ? I.getX(i + j) : i + j));
      for (const v of q)
        for (const u of q) {
          pusat[v * 4] += P.getX(u);
          pusat[v * 4 + 1] += P.getY(u);
          pusat[v * 4 + 2] += P.getZ(u);
          pusat[v * 4 + 3]++;
        }
    }
    const S = [];
    for (let j = 0; j < 16; j++) {
      const i = Math.floor((j * (jml - 1)) / 15);
      S.push(+(P.getX(i) + P.getY(i) + P.getZ(i)).toFixed(2));
    }
    D.push({
      kunci,
      jml,
      k,
      tanda: [jml, S],
      cara: /^(putih|gelang|kaca|pita|kisi|polos|aneka|asrama)/.test(kunci) ? 'sudut' : 'titik',
    });
    for (let q = 0; q < k; q++) {
      if (m.isInstancedMesh) {
        m.getMatrixAt(q, mx);
        mx.premultiply(m.matrixWorld);
      } else mx.copy(m.matrixWorld);
      mx.elements[12] -= pakai.asal.x;
      mx.elements[14] -= pakai.asal.z;
      for (let i = 0; i < jml; i++) {
        a.fromBufferAttribute(P, i);
        const w = pusat[i * 4 + 3] || 1;
        if (pusat[i * 4 + 3]) a.lerp(c.set(pusat[i * 4] / w, pusat[i * 4 + 1] / w, pusat[i * 4 + 2] / w), 0.2);
        a.applyMatrix4(mx);
        n.fromBufferAttribute(N, i).transformDirection(mx);
        isi.push(a.x, a.y, a.z, n.x, n.y, n.z);
      }
    }
  }; // digeser sedikit ke tengah segitiganya: sudut yang menempel ke dinding lain tidak jadi hitam
  const w = console.warn;
  console.warn = () => {};
  await M.muat({ scene: new T.Scene(), renderer: null, cahaya: false, mutu: 'ringan', hp: true });
  console.warn = w;
  pakai.catat = null;
  fs.writeFileSync(path.join(TMP, 'titik.in'), Buffer.from(new Float32Array(isi).buffer));
  fs.writeFileSync(path.join(TMP, 'titik.json'), JSON.stringify(D));
  console.log('titik', isi.length / 6, D.map(q => q.kunci).join(' '));
}
const K = J.kotak.luas,
  [KX, KZ, KW, KH] = K,
  R = { x: KW / 2, y: 12, z: KH / 2 },
  ukur = { tanah: [KW * 3, KH * 3], lot: [1024, 2048], petak: [1536, 1536] };
if (tahap.includes('lacak')) {
  const p = path.join(TMP, 'lacak');
  execFileSync(
    'g++',
    [
      '-O3',
      '-march=native',
      '-ffast-math',
      '-std=c++17',
      '-pthread',
      '-o',
      p,
      path.join(AKAR, 'alat/cahaya/lacak.cpp'),
    ],
    { stdio: 'inherit' },
  );
  const kerja = [
    process.env.RUANG === 'lama'
      ? ['muatruang', ...K, R.x, R.z, R.y]
      : ['ruang', ...K, R.x, R.z, R.y, process.env.SINAR || 192] /* RUANG=lama memakai kisi yang sudah dihitung */,
    ['datar', 'tanah', ...K, ...ukur.tanah, 32],
    ['datar', 'lot', ...J.kotak.lot, ...ukur.lot, 32],
    ['datar', 'petak', ...J.kotak.petak, ...ukur.petak, 32],
  ];
  if (fs.existsSync(path.join(TMP, 'titik.in'))) kerja.push(['titik', 'titik']);
  execFileSync(p, [TMP, path.join(AKAR, 'alat/cahaya/langit.bin'), String(INTI), ...kerja.map(q => q.join(','))], {
    stdio: 'inherit',
  });
}
// bagian dalam masjid: kisi yang lebih rapat, lihat tampilan/grafis/dalam.js
if (tahap.includes('dalam')) {
  const p = path.join(TMP, 'dalam');
  execFileSync(
    'g++',
    [
      '-O3',
      '-march=native',
      '-ffast-math',
      '-std=c++17',
      '-pthread',
      '-o',
      p,
      path.join(AKAR, 'alat/cahaya/dalam.cpp'),
    ],
    { stdio: 'inherit' },
  );
  const sinar = (process.env.SINAR_DALAM || '64,64,96,768').split(',');
  execFileSync(p, [TMP, path.join(AKAR, 'alat/cahaya/langit.bin'), String(INTI), ...sinar], { stdio: 'inherit' });
  const { SEL } = await import(path.join(AKAR, 'maps', nama, 'tampilan/grafis/dalam.js')),
    { u, t, y } = SEL,
    V = f32('dalam.f32', u * t, y * 6, 3),
    c = createCanvas(u * 7, t * 4),
    g = c.getContext('2d');
  for (let e = 0; e < 6; e++) {
    const d = g.createImageData(u * 7, t * 4);
    for (let k = 0; k < y; k++)
      for (let i = 0; i < u * t; i++) {
        const o = (((((k / 7) | 0) * t + ((i / u) | 0)) * 7 + (k % 7)) * u + (i % u)) * 4,
          s = ((e * y + k) * u * t + i) * 3;
        for (let q = 0; q < 3; q++)
          d.data[o + q] = Math.min(255, Math.sqrt(Math.max(0, V[s + q]) / SEL.batas) * 255 + 0.5);
        d.data[o + 3] = 255;
      }
    g.putImageData(d, 0, 0);
    const b = c.toBuffer('image/webp', 92);
    fs.writeFileSync(path.join(dir, `dalam-${e}.webp`), b);
    console.log(`dalam-${e}.webp`, (b.length / 1024).toFixed(0) + ' KB');
  }
}
if (tahap.includes('kemas')) {
  if (fs.existsSync(path.join(TMP, 'titik.f32'))) {
    // data lama yang tidak cocok dibuang, yang baru ditambahkan; atlas gedung tetap karena susunannya saling bergantung
    const D = JSON.parse(fs.readFileSync(path.join(TMP, 'titik.json'))),
      V = f32(
        'titik.f32',
        1,
        1,
        D.reduce((s, q) => s + q.jml * q.k, 0),
      ),
      lama = zlib.inflateSync(fs.readFileSync(path.join(dir, 'panggang.bin'))),
      B = [];
    let o = 0,
      p = 0;
    const taruh = b => {
      const r = [o, b.length];
      B.push(b);
      o += b.length;
      if (o % 4) {
        B.push(Buffer.alloc(4 - (o % 4)));
        o += 4 - (o % 4);
      }
      return r;
    };
    for (const q of D) if (J.mesh[q.kunci] && J.mesh[q.kunci].cara !== 'atlas') delete J.mesh[q.kunci];
    for (const r of [...Object.values(J.mesh), J.kisi])
      for (const [k, b] of [
        ['sisi', 1],
        ['ix', 4],
        ['nilai', 1],
        ['buah', 1],
        ['d', 1],
      ])
        if (r[k]) {
          const [a, n] = r[k];
          r[k] = [taruh(lama.subarray(a, a + n * b))[0], n];
        }
    // sudut yang berdekatan dan sehadap diratakan, supaya tembok yang tersusun dari potongan pendek tidak bergerigi
    const X = new Float32Array(fs.readFileSync(path.join(TMP, 'titik.in')).buffer);
    let oX = 0;
    const rata = (n, o) => {
      const S = new Map(),
        k = (x, y, z) => x + ',' + y + ',' + z,
        c = v => Math.floor(v / 0.6),
        H = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const a = (o + i) * 6,
          q = k(c(X[a]), c(X[a + 1]), c(X[a + 2]));
        S.has(q) ? S.get(q).push(i) : S.set(q, [i]);
      }
      for (let i = 0; i < n; i++) {
        const a = (o + i) * 6;
        let s = 0,
          w = 0;
        for (let x = -1; x < 2; x++)
          for (let y = -1; y < 2; y++)
            for (let z = -1; z < 2; z++)
              for (const j of S.get(k(c(X[a]) + x, c(X[a + 1]) + y, c(X[a + 2]) + z)) || []) {
                const b = (o + j) * 6;
                if (X[a + 3] * X[b + 3] + X[a + 4] * X[b + 4] + X[a + 5] * X[b + 5] < 0.75) continue;
                const d = (X[a] - X[b]) ** 2 + (X[a + 2] - X[b + 2]) ** 2 + 3 * (X[a + 1] - X[b + 1]) ** 2,
                  h = Math.max(0, 1 - d / 0.36) ** 2;
                s += h * V[o + j];
                w += h;
              }
        H[i] = w ? s / w : V[o + i];
      }
      V.set(H, o);
    };
    for (const q of D) {
      if (q.k === 1 && !/^(lain|ketapang)/.test(q.kunci)) rata(q.jml, oX);
      oX += q.jml * q.k;
    }
    J.baru = {};
    for (const q of D) {
      const b = Buffer.alloc(q.jml);
      for (let i = 0; i < q.jml; i++) {
        let s = 0;
        for (let k = 0; k < q.k; k++) s += V[p + k * q.jml + i];
        s = Math.min(1.3, s / q.k);
        s += 0.3 * Math.max(0, 1 - s);
        b[i] = Math.min(255, Math.round((Math.sqrt(s / 1.3) * 255) / 5) * 5);
      }
      p += q.jml * q.k;
      J.baru[q.kunci] = { cara: q.cara, tanda: q.tanda, nilai: taruh(b) };
    }
    fs.writeFileSync(path.join(dir, 'panggang.bin'), zlib.deflateSync(Buffer.concat(B), { level: 9 }));
    fs.writeFileSync(path.join(dir, 'panggang.json'), JSON.stringify(J));
    fs.rmSync(path.join(TMP, 'titik.f32'));
    console.log('panggang.bin', fs.statSync(path.join(dir, 'panggang.bin')).size);
  }
  const tulis = (f, w, h, isi, mutu) => {
    const c = createCanvas(w, h),
      g = c.getContext('2d'),
      d = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const q = isi(i);
      d.data[i * 4] = q[0];
      d.data[i * 4 + 1] = q[1];
      d.data[i * 4 + 2] = q[2];
      d.data[i * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    const b = c.toBuffer('image/webp', mutu);
    fs.writeFileSync(path.join(dir, f), b);
    console.log(f, w + 'x' + h, (b.length / 1024).toFixed(0) + ' KB');
  };
  const sandi = (v, r) => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / r) * 255)));
  {
    // kisi ruang: 8 bidang (+x -x +z -z atas bawah merah biru), tiap bidang 12 lapis disusun 4 x 3
    const V = f32('ruang.f32', R.x * R.z, R.y, 8);
    for (let k = 0; k < 8; k++)
      tulis(
        `ruang-${k}.webp`,
        R.x * 4,
        R.z * 3,
        i => {
          const X = i % (R.x * 4),
            Y = (i / (R.x * 4)) | 0,
            y = ((Y / R.z) | 0) * 4 + ((X / R.x) | 0),
            v = V[((y * R.z + (Y % R.z)) * R.x + (X % R.x)) * 8 + k],
            s = k < 6 ? sandi(v, 2) : Math.max(0, Math.min(255, Math.round(v * 127.5)));
          return [s, s, s];
        },
        90,
      );
  }
  const Y = (V, i) => V[i * 3] * 0.2126 + V[i * 3 + 1] * 0.7152 + V[i * 3 + 2] * 0.0722;
  {
    const [w, h] = ukur.tanah,
      V = f32('tanah.f32', w, h, 3);
    // lantai beratap (serambi masjid, kolong gedung) hanya diterangi pantulan ketiga dan seterusnya, yang tidak dilacak:
    // yang nyaris hitam diangkat sedikit, yang sudah kena langit dibiarkan
    const angkat = i => 0.11 * Math.max(0, 1 - Y(V, i) / 0.3) ** 2;
    tulis('tanah.webp', w, h, i => [0, 1, 2].map(k => sandi(V[i * 3 + k] + angkat(i), 1.3)), 90);
    // Ringan: ukuran berkas lama (1990 x 2200), abu-abu
    const W = 1990,
      H = 2200,
      a = (X, Z) => {
        const q = Y(V, Math.min(h - 1, Z) * w + Math.min(w - 1, X));
        return q + 0.3 * Math.max(0, 1 - q);
      };
    /* Ringan tidak punya pantulan lain, jadi tempat yang gelap diangkat */ tulis(
      'luas.webp',
      W,
      H,
      i => {
        const x = (((i % W) + 0.5) / W) * w - 0.5,
          z = ((((i / W) | 0) + 0.5) / H) * h - 0.5,
          X = Math.max(0, x | 0),
          Z = Math.max(0, z | 0),
          u = x - X,
          v = z - Z,
          s = sandi(
            (a(X, Z) * (1 - u) + a(X + 1, Z) * u) * (1 - v) + (a(X, Z + 1) * (1 - u) + a(X + 1, Z + 1) * u) * v,
            1.3,
          );
        return [s, s, s];
      },
      72,
    );
  }
  for (const f of ['lot', 'petak']) {
    const [w, h] = ukur[f],
      V = f32(f + '.f32', w, h, 3);
    tulis(
      f + '.webp',
      w,
      h,
      i => {
        const s = sandi(Y(V, i), 1.3);
        return [s, s, s];
      },
      f === 'lot' ? 62 : 40,
    );
  }
}
process.exit(0);
