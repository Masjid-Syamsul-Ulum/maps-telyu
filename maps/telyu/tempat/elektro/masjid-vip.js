// Gerbang VIP dan dinding kiblat Masjid Syamsul Ulum dari luar, untuk Tinggi dan Ultra: sayap melengkung, tiang bermarmer jingga,
// ubin teras, bibir kanopi bertulisan mengikuti lengkungnya, pipa kabel, dan cat yang mengelupas tidak beraturan.
//   bahanVip(T, K)   dipanggil bahanTeras di masjid-teras.js
//   const V = vip({ D, F, S, C, titik3, undi });  V.gerbang(depan);  V.dinding(f, a, b, maju);  V.kaki(f, a, b, h1, warna, maju)
// Bentuknya dari foto 669, 673, dan 677.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';
import { undi as acak } from '../../perkakas/fasad.js';
import { bahanLobi } from './masjid-lobi.js';

// ubin bercorak dari hitungan: n x n ubin segambar, warna dasar w, bercak lembut, dan nat
export function ubin(T, n, w, nat, kuat, memanjang, beda = 0.2) {
  const N = 512,
    k = document.createElement('canvas');
  k.width = k.height = N;
  const g = k.getContext('2d'),
    l = N / n;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const v = 1 - beda / 2 + beda * acak(i, j, 301);
      g.save();
      g.beginPath();
      g.rect(i * l, j * l, l, l);
      g.clip();
      g.fillStyle = `rgb(${w.map(x => (x * v) | 0)})`;
      g.fillRect(i * l, j * l, l, l);
      for (let q = 0; q < 46; q++) {
        const r = l * (0.05 + 0.2 * acak(q, i, j + 302));
        g.fillStyle = acak(q, j, i + 303) > 0.5 ? `rgba(255,240,215,${kuat})` : `rgba(60,28,12,${kuat})`;
        g.beginPath();
        g.ellipse(
          (i + acak(q, i, 304 + j)) * l,
          (j + acak(q, j, 305 + i)) * l,
          r * (memanjang ? 2.4 : 1.3),
          r * (memanjang ? 0.24 : 0.6),
          memanjang ? 0.25 * (acak(q, 306, i) - 0.5) : 3 * acak(q, 306, i),
          0,
          7,
        );
        g.fill();
      }
      g.restore();
      g.strokeStyle = nat;
      g.lineWidth = 2.4;
      g.strokeRect(i * l, j * l, l, l);
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// gambar titik demi titik dari derau yang berulang mulus; warna(x, y, d) mengembalikan [r, g, b], d(petak, benih) = derau 0..1
function titikan(T, N, warna, halus) {
  const k = document.createElement('canvas');
  k.width = k.height = N;
  const g = k.getContext('2d'),
    I = g.createImageData(N, N),
    kisi = {};
  let X = 0,
    Y = 0;
  const d = (px, z, py = px, gx = 0, gy = 0) => {
    const A = (kisi[px + ',' + py + ',' + z] ||= Float32Array.from({ length: px * py }, (_, i) => acak(i, z, 340))),
      x = (X / N) * px + gx + px,
      y = (Y / N) * py + gy + py,
      [i, j] = [Math.floor(x), Math.floor(y)],
      [a, b] = [x - i, y - j].map(v => v * v * (3 - 2 * v)),
      q = (m, n) => A[((m % px) + px) % px + (((n % py) + py) % py) * px]; // prettier-ignore
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  };
  for (Y = 0; Y < N; Y++)
    for (X = 0; X < N; X++) {
      const w = warna(X / N, Y / N, d),
        o = 4 * (Y * N + X);
      for (let c = 0; c < 3; c++) I.data[o + c] = w[c];
      I.data[o + 3] = 255;
    }
  g.putImageData(I, 0, 0);
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return new T.MeshStandardMaterial({ vertexColors: true, map: t, roughness: halus });
}
// awan tipis, urat pucat, dan butir halus seperti keramik bermotif marmer jingga
const marmer = (x, y, d) => {
  const a = 0.5 * d(3, 1) + 0.28 * d(7, 2) + 0.22 * d(17, 3),
    b = 0.6 * d(5, 4, 9, a, a) + 0.4 * d(23, 5, 31, a, 0),
    pucat = Math.max(0, b - 0.52) * 1.5,
    gelap = Math.max(0, 0.45 - b) * 0.9,
    v = 0.82 + 0.3 * a + 0.07 * (d(150, 8) - 0.5);
  return [197, 153, 120].map((w, k) => w * v + [34, 46, 52][k] * pucat - [40, 44, 40][k] * gelap);
};
// keramik batu susun: tiap ubin 40 cm berisi bilah abu dan cokelat yang tidak sama tebal
const batususun = (x, y, d) => {
  const [i, j] = [Math.floor(x * 4), Math.floor(y * 4)],
    [e, f] = [x * 4 - i, y * 4 - j];
  if (e < 0.012 || f < 0.012) return [66, 62, 58];
  const g = f * 11 + 1.2 * acak(i, j, 351) + 0.7 * (d(24, 9) - 0.5),
    b = Math.floor(g),
    l = Math.floor(e * 3 + 3 * acak(b, i, j + 352)),
    v = 0.62 + 0.62 * acak(b, l + 7 * i, j + 353),
    c = acak(l, b + 5 * i, j + 354),
    t = 0.86 + 0.14 * Math.min(1, (g - b) * 6) + 0.16 * (d(90, 10, 200) - 0.5);
  return [112 + 12 * c, 104 + 4 * c, 98 - 6 * c].map(w => w * v * t);
};
// undakan semen poles: abu, bernoda air lebar, mengilap tipis, natnya tiap 60 cm
const semen = (x, y, d) => {
  const a = 0.5 * d(3, 11) + 0.3 * d(8, 12) + 0.2 * d(26, 13),
    noda = Math.max(0, d(5, 14) * 0.6 + d(15, 15) * 0.4 - 0.62) * 1.6,
    nat = (x * 4) % 1 < 0.008 ? 0.7 : 1,
    v = (0.8 + 0.36 * a - 0.5 * noda + 0.1 * (d(200, 16) - 0.5)) * nat;
  return [140, 139, 133].map(w => w * v);
};
// tepi kanopi: beton cat krem abu yang luntur dari atas ke bawah
const luntur = (x, y, d) => {
  const garis = d(46, 17, 3) * 0.6 + d(130, 18, 2) * 0.4,
    v = 0.97 - 0.24 * Math.max(0, garis - 0.5) * (0.3 + 1.3 * y) - 0.1 * (d(9, 19) - 0.5) + 0.05 * (d(200, 20) - 0.5);
  return [226 * v, 223 * v, 213 * v - 4 * garis];
};
// dua pemberitahuan di kaca: garis-garis mewakili tulisan yang tidak terbaca di foto
function kertas(T) {
  const k = document.createElement('canvas');
  k.width = 256;
  k.height = 384;
  const g = k.getContext('2d'),
    kotak = (w, ...a) => ((g.fillStyle = w), g.fillRect(...a));
  kotak('#eeebe6', 0, 0, 256, 384);
  kotak('#3c8f67', 104, 18, 48, 30);
  for (let i = 0; i < 3; i++) kotak('#d9848f', 34 + 9 * i, 74 + i * 34, 188 - 18 * i, 20);
  for (let i = 0; i < 6; i++) kotak('#9a9893', 30, 190 + i * 15, 190 - 60 * acak(i, 361), 5);
  kotak('#1f8450', 0, 296, 256, 88);
  for (let i = 0; i < 3; i++) kotak('#cfe3d6', 40, 314 + i * 19, 176 - 50 * acak(i, 362), 7);
  const t = new T.CanvasTexture(k);
  t.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ vertexColors: true, map: t, roughness: 0.6 });
}

// noda lembap kaki dinding: bagian tembus pandangnya saja yang digambar, warnanya dari warna titik. Mendatar berulang tiap 3 m
function gambarLembap(T) {
  const [W, H] = [1024, 256],
    k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const g = k.getContext('2d'),
    o = g.createImageData(W, H),
    // derau halus yang bersambung di tepi kiri dan kanan: nx petak per gambar
    derau = (x, y, nx, ny, z) => {
      const [a, b] = [(x / W) * nx, (y / H) * ny],
        [i, j] = [Math.floor(a), Math.floor(b)],
        [e, f] = [a - i, b - j].map(v => v * v * (3 - 2 * v)),
        n = (p, q) => acak(p % nx, q, z);
      return (n(i, j) * (1 - e) + n(i + 1, j) * e) * (1 - f) + (n(i, j + 1) * (1 - e) + n(i + 1, j + 1) * e) * f;
    };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const h = 1 - y / H, // 0 di tanah
        t = 0.3 + 0.7 * (0.6 * derau(x, 0, 7, 1, 321) + 0.4 * derau(x, 0, 23, 1, 322)),
        p = Math.max(0, 1 - h / t) ** 1.5,
        d = 0.45 * derau(x, y, 40, 11, 323) + 0.35 * derau(x, y, 110, 30, 324) + 0.2 * derau(x, y, 330, 90, 325),
        i = 4 * (y * W + x);
      o.data.fill(255, i, i + 3);
      o.data[i + 3] = 255 * Math.min(0.8, p * (0.25 + 1.25 * d));
    }
  g.putImageData(o, 0, 0);
  const t = new T.CanvasTexture(k);
  t.wrapS = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function bahanVip(T, K) {
  bahanLobi(T, K);
  {
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      map: gambarLembap(T),
      roughness: 0.95,
      transparent: true,
    });
    m.depthWrite = false;
    m.defines = { ...m.defines, GF_MULUS: '' };
    K.BAHAN.lembap = ['lembap', m, 1];
  }
  K.BAHAN.undakan = ['undakan', titikan(T, 512, semen, 0.5), 2.4];
  K.BAHAN.bibirkanopi = ['bibirkanopi', titikan(T, 512, luntur, 0.85), 2.4];
  K.BAHAN.kertaspintu = ['kertaspintu', kertas(T), 1];
  // kaca kantor yang gelap: hanya memantulkan sekitarnya
  K.BAHAN.kacahitam = [
    'kacahitam',
    bahanDalam(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.06 })),
    1,
  ];
  K.BAHAN.marmerjingga = ['marmerjingga', titikan(T, 512, marmer, 0.12), 1.24];
  K.BAHAN.ubinteras = ['ubinteras', titikan(T, 1024, batususun, 0.4), 1.6];
}

export function vip({ D, F, S, C, titik3, undi }) {
  const cat = F.cat,
    // tanpa bahan yang disebut, kotak di luar ruangan memakai cat tembok
    kotak = (...a) => S.kotak(...a.slice(0, 7), { b: 'tembok', ...a[7] }),
    PUTIH = cat('#b9c2bf'), // foto 669: cat abu kehijauan, lebih tua daripada tepi kanopinya
    HITAM = cat('#25211f'),
    GRANIT = [0.055, 0.046, 0.042];

  // bidang tegak menghadap barat di garis t; G = [kiri, kanan, bawah, atas] gambarnya
  const tegak = (u0, u1, t, y0, y1, b, G) => {
    const Q = [[0, 2], [1, 2], [1, 3], [0, 3]]; // prettier-ignore
    S.bidang(Q.map(([i, j]) => [i ? u1 : u0, t, j > 2 ? y1 : y0]), [0, 0, -1], [1, 1, 1], b, Q.map(([i, j]) => [G[i], G[j]])); // prettier-ignore
  };
  // bercak berbentuk pulau di muka f, berpusat (u, v)
  const bercak = (f, u, v, r, warna, maju) => {
    const n = 11,
      q = [];
    for (let i = 0; i < n; i++) {
      const a = (6.2832 * i) / n,
        k = r * (0.45 + 0.75 * undi(i, u, v));
      q.push(F.L3(f, u + k * 1.2 * Math.cos(a), maju, v + k * Math.sin(a)));
    }
    for (let i = 0; i < n; i++) D.bidang('tembok', [F.L3(f, u, maju, v), q[i], q[(i + 1) % n]], f.N, C(warna));
  };
  // kaki dinding yang lembap: lembar tembus pandang setinggi h1, paling pekat di tanah dan memudar ke atas (foto 661 dan 665)
  const kaki = (f, a, b, h1, warna, maju) => {
    const u = undi(a, b, 316),
      uv = [[u, 0], [u + (b - a) / 3, 0], [u + (b - a) / 3, 1], [u, 1]]; // prettier-ignore
    D.bidang('lembap', [[a, 0], [b, 0], [b, h1], [a, h1]].map(([x, v]) => F.L3(f, x, maju, v)), f.N, C(warna), { uv }); // prettier-ignore
  };
  // cat biru abu di dinding kiblat: beberapa kelompok kecil yang mengelupas, dan kaki yang kotor
  const dinding = (f, a, b, maju) => {
    kaki(f, a, b, 1, '#857c66', maju + 0.004);
    for (let q = 0; q < 3; q++) {
      const u = a + 0.7 + (b - a - 1.4) * undi(q, a, 311),
        v = 0.9 + 3.6 * undi(q, b, 312) ** 1.6;
      for (let i = 0; i < 7; i++)
        bercak(
          f,
          Math.max(a + 0.2, Math.min(b - 0.2, u + 1.1 * (undi(i, q, 313) - 0.5))),
          v + 0.8 * (undi(i, q, 314) - 0.5),
          0.04 + 0.12 * undi(i, q, 315) ** 2,
          i % 3 ? '#b9beb8' : '#a9a595',
          maju + 0.006 + 0.001 * i,
        );
    }
  };

  // gerbang: depan = titik tepi kanopi di denah masjid [u, t], urut dari selatan ke utara
  function gerbang(depan) {
    const Y = 0.6,
      A = 3.56, // langit-langit kanopi
      N = 14,
      busur = a => [1.85 + 2.95 * Math.cos(a), -17.6 - 2.85 * Math.sin(a)];
    // sayap kanan dan kiri melengkung ke luar, berjendela kecil dekat dinding
    for (const s of [-1, 1]) {
      for (let i = 0; i < N; i++) {
        const [a, b] = [i, i + 1].map(v => (v * Math.PI) / 2 / N),
          [p, q] = [busur(a), busur(b)],
          m = (a + b) / 2;
        S.bidang(
          [
            [s * p[0], p[1], Y],
            [s * q[0], q[1], Y],
            [s * q[0], q[1], A],
            [s * p[0], p[1], A],
          ],
          [s * Math.cos(m), 0, -Math.sin(m)],
          PUTIH,
          'tembok',
        );
      }
      const [p, q] = [busur(0.2), busur(0.33)],
        luar = (r, w, y0, y1) =>
          S.bidang(
            [
              [s * (p[0] + r), p[1], y0],
              [s * (q[0] + r), q[1], y0],
              [s * (q[0] + r), q[1], y1],
              [s * (p[0] + r), p[1], y1],
            ],
            [s, 0, -0.26],
            w,
            'tembok',
          );
      luar(0.02, cat('#8d9a98'), 1.72, 2.3);
      luar(0.03, cat('#23282a'), 1.78, 2.24);
      // tembok tegak di sisi pintu, menjorok ke depan, lalu ambang ubin hitam
      const x = s * 1.55;
      kotak(Math.min(x, x + s * 0.32), Math.max(x, x + s * 0.32), -20.95, -20.2, Y, A, PUTIH);
      const h = s * 1.24;
      kotak(Math.min(h, h + s * 0.31), Math.max(h, h + s * 0.31), -20.72, -20.2, Y, 2.95, GRANIT, {
        b: 'undakan',
        m: 0.9,
      });
      // nat ubin ambangnya
      for (const y of [1.2, 1.8, 2.4])
        kotak(Math.min(h, h + s * 0.31), Math.max(h, h + s * 0.31), -20.722, -20.7, y, y + 0.005, cat('#55504c'), {
          muka: 't',
        });
    }
    kotak(-1.55, 1.55, -20.72, -20.2, 2.68, 2.95, GRANIT, { b: 'undakan', m: 0.9 });
    kotak(-1.55, 1.55, -20.62, -20.2, 2.95, A, PUTIH);
    // pintu kaca ganda berpegangan baja, dengan pemberitahuan yang isinya tidak ditiru
    tegak(-1.24, 1.24, -20.4, Y, 2.68, 'kacalobi', [-1.24, 1.24, 0, 2.68 - Y]);
    // kusen putih tipis; daun pintunya kaca penuh, hanya bersepatu logam di bawah dan atas
    for (const u of [-1.215, 1.215]) kotak(u - 0.025, u + 0.025, -20.46, -20.39, Y, 2.68, cat('#d5d6d1'));
    kotak(-1.24, 1.24, -20.46, -20.39, 2.635, 2.68, cat('#d5d6d1'));
    kotak(-0.006, 0.006, -20.41, -20.395, Y, 2.64, cat('#5d6562'));
    for (const s of [-1, 1])
      for (const [p, q] of [
        [Y + 0.012, Y + 0.1],
        [2.55, 2.63],
      ])
        kotak(Math.min(s * 0.012, s * 1.18), Math.max(s * 0.012, s * 1.18), -20.425, -20.385, p, q, cat('#9b9f9d'));
    for (const s of [-1, 1]) {
      S.batang([s * 0.11, -20.49, 1.28], [s * 0.11, -20.49, 2], 0.028, cat('#c9cccb'), 'tembok');
      for (const y of [1.36, 1.92])
        S.batang([s * 0.11, -20.49, y], [s * 0.11, -20.4, y], 0.018, cat('#a9adab'), 'tembok');
      tegak(s * 0.5 - 0.15, s * 0.5 + 0.15, -20.406, 1.66, 2.11, 'kertaspintu', [1, 0, 0, 1]);
    }
    // nama gerbang di atas pintu, huruf timbul hijau (foto 669)
    for (const [d, w] of [
      [0.03, '#0c5a34'],
      [0, '#15824c'],
    ]) {
      const P = [[0.72, 3.06], [-0.72, 3.06], [-0.72, 3.36], [0.72, 3.36]]; // prettier-ignore
      F.tulis(
        null,
        0,
        1.44,
        0,
        0.3,
        { teks: ['VIP GATE'], warna: w, tebal: 800 },
        { titik: 140, P: P.map(([u, y]) => titik3(u - d * 0.4, -20.66 + d, y)), N: S.arah(0, 0, -1) },
      );
    }
    // sepasang sandal jepit biru dan satu sandal cokelat yang tertinggal di undakan
    const sandal = (u, t, y, a, w) => {
      const [c, s] = [Math.cos(a), Math.sin(a)],
        L = [[-0.13, 0.034], [-0.1, 0.044], [0, 0.036], [0.08, 0.05], [0.125, 0.036], [0.14, 0]], // prettier-ignore
        tepinya = [...L, ...L.slice(0, -1).reverse().map(([p, q]) => [p, -q])].map(([p, q]) => [u + p * c - q * s, t + p * s + q * c]); // prettier-ignore
      S.bidang(tepinya.map(p => [...p, y + 0.022]), [0, 1, 0], w, 'tembok'); // prettier-ignore
      for (let i = 0; i < tepinya.length; i++) {
        const [p, q] = [tepinya[i], tepinya[(i + 1) % tepinya.length]];
        S.bidang(
          [
            [...p, y],
            [...q, y],
            [...q, y + 0.022],
            [...p, y + 0.022],
          ],
          [p[0] + q[0] - 2 * u, 0, p[1] + q[1] - 2 * t],
          w.map(v => v * 0.6),
          'tembok',
        );
      }
      for (const k of [-1, 1])
        S.batang(
          [u + 0.07 * c, t + 0.07 * s, y + 0.045],
          [u - 0.02 * c - k * 0.036 * s, t - 0.02 * s + k * 0.036 * c, y + 0.024],
          0.012,
          w.map(v => v * 0.8),
          'tembok',
        );
    };
    sandal(-1.35, -23.16, 0.48, 1.3, cat('#23479b'));
    sandal(-1.5, -23.13, 0.48, 1.62, cat('#23479b'));
    sandal(-2.1, -23.55, 0.34, 0.7, cat('#5b4a40'));
    // teras berubin, keset merah tua, dan papan kecil hijau berkaki tiga di utara pintu
    kotak(-4.58, 4.58, -22.98, -17.7, Y - 0.05, Y + 0.012, [1, 1, 1], { b: 'ubinteras', muka: 'Y', m: 1.6 });
    kotak(-1, 1, -21.75, -21.05, Y + 0.012, Y + 0.03, cat('#3a1c19'));
    kotak(-0.95, 0.95, -21.7, -21.1, Y + 0.03, Y + 0.036, [0.42, 0.13, 0.11], { b: 'kerikil', muka: 'Y', m: 0.35 });
    for (const [a, b] of [
      [0.2, 0],
      [-0.12, 0.18],
      [-0.12, -0.18],
    ])
      S.batang([-2.2, -21.35, 1.0], [-2.2 + a, -21.35 + b, Y + 0.01], 0.022, HITAM, 'tembok');
    S.batang([-2.2, -21.35, 1], [-2.2, -21.35, 1.75], 0.025, HITAM, 'tembok');
    kotak(-2.34, -2.06, -21.38, -21.35, 1.62, 2.12, cat('#1f7a4b'));
    kotak(-2.29, -2.11, -21.386, -21.38, 1.68, 1.8, cat('#e4e8e2'));
    // tiang bermarmer jingga; lempengnya bersambung di atas mata
    for (const u of [-3.3, 3.3]) {
      kotak(u - 0.32, u + 0.32, -22.6, -21.96, Y, 2.5, [1, 1, 1], { b: 'marmerjingga', muka: 'uUtT', m: 1.24 });
      kotak(u - 0.317, u + 0.317, -22.597, -21.963, 2.5, 2.506, cat('#6f4c36'), { muka: 'uUtT' });
      kotak(u - 0.32, u + 0.32, -22.6, -21.96, 2.506, 3.72, [0.97, 0.97, 0.97], { b: 'marmerjingga', muka: 'uUtT', m: 1.24 }); // prettier-ignore
    }
    // undakan semen: pijakannya abu terang, tegaknya lebih gelap dengan bibir yang aus
    for (let i = 0; i < 4; i++) {
      const [e, t, y] = [4.6 + 0.02 * i, -23 - 0.36 * i, 0.6 - 0.14 * (i + 1) + 0.02];
      kotak(-e, e, t - 0.36, t + 0.02, y - 0.02, y, [1.12, 1.12, 1.12], {
        b: 'undakan',
        muka: 'Y',
        m: 2.4,
        serat: 't',
      });
      kotak(-e, e, t - 0.36, t - 0.35, 0, y, [0.62, 0.62, 0.6], { b: 'undakan', muka: 't', m: 2.4 });
      kotak(-e, e, t - 0.363, t - 0.325, y - 0.028, y + 0.002, [1.32, 1.31, 1.27], { b: 'undakan', muka: 'tY', m: 2.4, serat: 't' }); // prettier-ignore
      for (const s of ['u', 'U'])
        kotak(-e, e, t - 0.36, t + 0.1, 0, y, [0.8, 0.8, 0.78], { b: 'undakan', muka: s, m: 2.4 });
    }
    kotak(-4.6, 4.6, -23.004, -22.99, 0.4, Y + 0.012, [0.66, 0.66, 0.64], { b: 'undakan', muka: 't', m: 2.4 });
    // tepi kanopi miring naik ke luar, lalu bibir tegak yang luntur (foto 669 dan 673)
    const K2 = [[5.2, -17.6], ...[...depan].reverse(), [-5.2, -17.6]], // prettier-ignore
      masuk = ([u, t]) => [u * 0.9, Math.min(-17.6, t < -21 ? t + 0.62 : t)];
    for (let i = 0; i + 1 < K2.length; i++) {
      const [p, q] = [K2[i], K2[i + 1]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        N = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l],
        arahnya = (p[0] + q[0]) * N[0] + (p[1] + q[1] + 39) * N[1] < 0 ? -1 : 1, // selalu menghadap ke luar kanopi
        n = N.map(v => v * arahnya),
        e = i * 0.31 + l / 2.4,
        s = i * 0.31;
      S.bidang(
        [[...masuk(p), 3.55], [...masuk(q), 3.55], [...q, 3.8], [...p, 3.8]], // prettier-ignore
        [0.3 * n[0], -1, 0.3 * n[1]],
        cat('#dedfd9'),
        'tembok',
      );
      S.bidang(
        [[...p, 3.8], [...q, 3.8], [...q, 4], [...p, 4]], // prettier-ignore
        [n[0], 0, n[1]],
        [1, 1, 1],
        'bibirkanopi',
        [
          [s, 0.3],
          [e, 0.3],
          [e, 1],
          [s, 1],
        ],
      );
    }
    // lampu sorot kecil di bawah bibir kanopi (foto 673)
    S.batang([-2.2, -22.35, 3.62], [-2.2, -22.4, 3.48], 0.05, HITAM, 'tembok');
    S.batang([-2.2, -22.36, 3.48], [-2.2, -22.5, 3.43], 0.1, cat('#d8dad6'), 'tembok');
    // lampu bulat di langit-langit
    const [x, , z] = titik3(0, -21.7, 0);
    D.tabung(x, z, 0.17, 3.48, 3.56, '#d9dad5', { n: 16 });
    D.tabung(x, z, 0.13, 3.46, 3.49, '#f3f1e8', { n: 16 });
    // bibir kanopi: lis abu yang sudah kotor di atas tepinya
    for (let i = 0; i + 1 < depan.length; i++) {
      const [p, q] = [depan[i], depan[i + 1]],
        k = 0.8 + 0.3 * undi(i, 321);
      S.batang([p[0], p[1] + 0.05, 4.02], [q[0], q[1] + 0.05, 4.02], 0.16, cat('#8f8e86').map(v => v * k), 'tembok', 0.09); // prettier-ignore
    }
    // tulisan berdiri di tepi kanopi: tiap kata mengikuti arah lengkungnya sendiri
    const tepi = u => -19.42 - 3.3 * Math.sqrt(Math.max(0, 1 - 0.82 * (u / 5.2) ** 2));
    for (const [teks, a, b] of [
      ['SYAMSUL', 2.75, -0.55],
      ['ULUM', -0.95, -2.85],
    ]) {
      const [p, q] = [
          [a, tepi(a)],
          [b, tepi(b)],
        ],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
P = [[...p, 4.08], [...q, 4.08], [...q, 4.72], [...p, 4.72]]; // prettier-ignore
      // sisi huruf yang lebih gelap di belakangnya membuatnya tampak tebal
      for (const [d, w] of [
        [0.064, '#0a5531'],
        [0.048, '#0a5531'],
        [0.032, '#0c6238'],
        [0.016, '#0c6238'],
        [0, '#14a45c'],
      ])
        F.tulis(
          null,
          0,
          l,
          0,
          0.64,
          { teks: [teks], warna: w, tebal: 800 },
          { titik: 120, P: P.map(([u, t, y]) => titik3(u - d * 0.4, t + d, y)), N: [-0.36, 0, -0.93] },
        );
    }
    // lambang segitiga berundak di utara tulisan
    for (let i = 0; i < 5; i++) {
      const r = 0.42 - 0.085 * i,
        t = tepi(3.4);
      kotak(3.4 - r, 3.4 + r, t, t + 0.07, 4.08 + i * 0.12, 4.17 + i * 0.12, cat(i % 2 ? '#0f8a4c' : '#14a45c'));
    }
  }

  // pipa kabel putih dari celah dinding ke kaki dinding di utara gerbang
  function pipa() {
    const t = -17.79,
      w = cat('#dcdeda');
    for (const [a, b] of [
      [
        [4.75, t, 3.3],
        [4.9, t, 2.62],
      ],
      [
        [4.9, t, 2.62],
        [6.35, t, 2.6],
      ],
      [
        [6.35, t, 2.6],
        [6.35, t, 0.85],
      ],
    ])
      // prettier-ignore
      S.batang(a, b, 0.032, w, 'tembok');
  }
  return { gerbang, dinding, kaki, pipa };
}
