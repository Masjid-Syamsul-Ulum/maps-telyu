// Gerbang VIP dan dinding kiblat Masjid Syamsul Ulum dari luar, untuk Tinggi dan Ultra: sayap melengkung, tiang bermarmer jingga,
// ubin teras, bibir kanopi bertulisan mengikuti lengkungnya, pipa kabel, dan cat yang mengelupas tidak beraturan.
//   bahanVip(T, K)   dipanggil bahanTeras di masjid-teras.js
//   const V = vip({ D, F, S, C, titik3, undi });  V.gerbang(depan);  V.dinding(f, a, b, maju);  V.kaki(f, a, b, h0, h1, warna, maju)
// Bentuknya dari foto 669, 673, dan 677.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';
import { undi as acak } from '../../perkakas/fasad.js';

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

export function bahanVip(T, K) {
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  // kaca kantor yang gelap: hanya memantulkan sekitarnya
  K.BAHAN.kacahitam = [
    'kacahitam',
    bahanDalam(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.06 })),
    1,
  ];
  K.BAHAN.marmerjingga = [
    'marmerjingga',
    std({ map: ubin(T, 2, [190, 134, 94], 'rgba(120,80,55,.6)', 0.035), roughness: 0.32 }),
    1.24,
  ];
  K.BAHAN.ubinteras = [
    'ubinteras',
    std({ map: ubin(T, 4, [104, 95, 90], 'rgba(62,57,54,.7)', 0.16, true), roughness: 0.42 }),
    1.6,
  ];
}

export function vip({ D, F, S, C, titik3, undi }) {
  const cat = F.cat,
    // tanpa bahan yang disebut, kotak di luar ruangan memakai cat tembok
    kotak = (...a) => S.kotak(...a.slice(0, 7), { b: 'tembok', ...a[7] }),
    PUTIH = cat('#cfd3cf'),
    HITAM = cat('#25211f');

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
  // kaki dinding yang lembap: tepi atasnya naik turun, tidak bertangga
  const kaki = (f, a, b, h0, h1, warna, maju) => {
    const n = Math.max(2, Math.round((b - a) / 0.12)),
      // naik turun yang halus: titik acak tiap 0,9 m dan tiap 0,3 m, disambung tanpa sudut
      halus = (x, l, z) => {
        const q = Math.floor(x / l),
          e = x / l - q,
          [p, r] = [undi(q, a, z), undi(q + 1, a, z)];
        return p + (r - p) * e * e * (3 - 2 * e);
      },
      tinggi = i => {
        const x = (i * (b - a)) / n;
        return h0 + (h1 - h0) * halus(x, 0.9, f.N[0]) ** 2 * (0.65 + 0.35 * halus(x, 0.3, f.N[2]));
      };
    for (let i = 0; i < n; i++) {
      const [x, y] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      D.bidang(
        'tembok',
        [
          [x, 0],
          [y, 0],
          [y, tinggi(i + 1)],
          [x, tinggi(i)],
        ].map(([u, v]) => F.L3(f, u, maju, v)),
        f.N,
        C(warna),
      );
    }
  };
  // cat biru abu di dinding kiblat: beberapa kelompok kecil yang mengelupas, dan kaki yang kotor
  const dinding = (f, a, b, maju) => {
    kaki(f, a, b, 0.12, 0.62, '#a1937a', maju + 0.004);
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
      kotak(Math.min(h, h + s * 0.31), Math.max(h, h + s * 0.31), -20.72, -20.2, Y, 2.95, HITAM);
    }
    kotak(-1.55, 1.55, -20.72, -20.2, 2.68, 2.95, HITAM);
    kotak(-1.55, 1.55, -20.62, -20.2, 2.95, A, PUTIH);
    // pintu kaca ganda berpegangan baja, dengan pemberitahuan yang isinya tidak ditiru
    S.bidang([[-1.24, -20.4, Y], [1.24, -20.4, Y], [1.24, -20.4, 2.68], [-1.24, -20.4, 2.68]], [0, 0, -1], cat('#39403d'), 'kaca'); // prettier-ignore
    for (const u of [-1.21, -0.03, 0.03, 1.21]) kotak(u - 0.028, u + 0.028, -20.45, -20.39, Y, 2.68, cat('#8e918e'));
    for (const y of [Y + 0.05, 2.63]) kotak(-1.24, 1.24, -20.45, -20.39, y - 0.045, y + 0.045, cat('#8e918e'));
    for (const s of [-1, 1]) {
      S.batang([s * 0.13, -20.49, 1.35], [s * 0.13, -20.49, 2], 0.03, cat('#c9cccb'), 'tembok');
      kotak(s * 0.52 - 0.13, s * 0.52 + 0.13, -20.415, -20.405, 1.78, 2.14, cat('#e8e6e0'));
      kotak(s * 0.52 - 0.13, s * 0.52 + 0.13, -20.42, -20.414, 1.62, 1.75, cat('#1d8a55'));
      kotak(s * 0.52 - 0.09, s * 0.52 + 0.09, -20.42, -20.414, 1.86, 2.02, cat('#e39aa5'));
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
    kotak(-1, 1, -21.75, -21.05, Y + 0.012, Y + 0.03, cat('#4e2723'));
    for (const [a, b] of [
      [0.2, 0],
      [-0.12, 0.18],
      [-0.12, -0.18],
    ])
      S.batang([-2.2, -21.35, 1.0], [-2.2 + a, -21.35 + b, Y + 0.01], 0.022, HITAM, 'tembok');
    S.batang([-2.2, -21.35, 1], [-2.2, -21.35, 1.75], 0.025, HITAM, 'tembok');
    kotak(-2.34, -2.06, -21.38, -21.35, 1.62, 2.12, cat('#1f7a4b'));
    kotak(-2.29, -2.11, -21.386, -21.38, 1.68, 1.8, cat('#e4e8e2'));
    // tiang bermarmer jingga
    for (const u of [-3.3, 3.3])
      kotak(u - 0.32, u + 0.32, -22.6, -21.96, Y, 3.55, [1, 1, 1], { b: 'marmerjingga', muka: 'uUtT', m: 1.24 });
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
        [0.05, '#0c6238'],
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
