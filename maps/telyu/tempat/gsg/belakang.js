// Sisi belakang Gedung H: teras, tangga, kantin, dan halaman parkirnya.
import { undi } from '../../perkakas/fasad.js';
import { TENGAH, DEPAN, POT, ukuranPohon } from './denah.js';
import { NODA, lukisNoda, GORES } from './noda.js';
// batang kedua: [tinggi percabangan, arah, simpangan]
const CABANG = { 0: [3.4, 1.9, 1.05], 1: [2.9, -1.1, 1.2], 2: [3.1, 0.6, 1.1], 4: [3.8, 2.6, 0.9], 6: [1.1, 1.2, 1] };

export function belakangH(D, F, K, T) {
  const hp = K.ringkas,
    C = K.C,
    W = F.cat,
    cr = '#e0dbcf',
    MR = W('#8f2520'),
    LS = W('#351411'),
    HTM = '#26282a',
    PT = '#dcdcd6',
    z0 = 202.4,
    z1 = 239.8,
    a = 215.7,
    b = 226.5,
    dalam = DEPAN + 2.6,
    H = 7.7,
    L3 = F.L3;
  K.BAHAN.noda ||= ['nodahalaman', lukisNoda(T, hp), 1];
  const uv = (x0, y0, x1, y1) =>
      [
        [x0, y1],
        [x1, y1],
        [x1, y0],
        [x0, y0],
      ].map(([x, y]) => [x / 1024, 1 - y / 2048]),
    putih = [1, 1, 1],
    noda = (f, u0, u1, v0, v1, j, maju = 0.026) => {
      if (hp && j !== 1) return;
      const w = Math.min(420, (u1 - u0) * [130, 75, 60][j]),
        o = 600 + (420 - w) * undi(u0, f.L, j),
        [y0, y1] = [
          [0, 500],
          [520, 820],
          [840, 960],
        ][j];
      D.bidang(
        'noda',
        [L3(f, u0, maju, v0), L3(f, u1, maju, v0), L3(f, u1, maju, v1), L3(f, u0, maju, v1)],
        f.N,
        putih,
        { uv: uv(o, y0, o + w, y1) },
      );
    };
  D.bidang(
    'noda',
    [
      [NODA.x0, NODA.z0],
      [NODA.x0, NODA.z0 + NODA.h / 50],
      [NODA.x0 + NODA.w / 50, NODA.z0 + NODA.h / 50],
      [NODA.x0 + NODA.w / 50, NODA.z0],
    ].map(([x, z]) => [x, 0.062, z]),
    [0, 1, 0],
    putih,
    {
      uv: [
        [0, 0],
        [0, NODA.h],
        [NODA.w, NODA.h],
        [NODA.w, 0],
      ].map(([x, y]) => [x / 1024, 1 - y / 2048]),
    },
  );
  // badan: dinding bawah sayap timur dilubangi untuk serambi pintu kaca yang menjorok
  const p = [
    [DEPAN, z0],
    [DEPAN, a],
    [dalam, a],
    [dalam, b],
    [DEPAN, b],
    [DEPAN, z1],
    [-808, z1],
    [-808, z0],
  ];
  D.dinding(p, 0, H, cr, { lewat: [0, 1, 2, 3, 4, 5, 7] });
  const barat = F.depan([DEPAN, z0], [DEPAN, a]),
    tengah = F.depan([dalam, a], [dalam, b]),
    timur = F.depan([DEPAN, b], [DEPAN, z1]),
    utara = F.depan([-808, z1], [-808, z0]),
    sisiB = F.depan([-808, z0], [DEPAN, z0]),
    sisiT = F.depan([DEPAN, z1], [-808, z1]);
  const cat = (f, u0, u1, v0, v1, k = 1) => {
    const n = Math.max(1, Math.round((u1 - u0) / 7)),
      w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) {
      const m = Math.min(420, w * 58),
        o = 600 + (420 - m) * undi(i, f.L, u0),
        b = 2040 - v0 * 57,
        P = (u, v) => L3(f, u, 0, v);
      D.bidang(
        'noda',
        [P(u0 + i * w, v0), P(u0 + i * w + w, v0), P(u0 + i * w + w, v1), P(u0 + i * w, v1)],
        f.N,
        [k, k, k],
        { uv: uv(o, b - (v1 - v0) * 57, o + m, b) },
      );
    }
  };
  for (const f of [barat, sisiB, sisiT]) cat(f, 0, f.L, 0, H);
  for (const f of [tengah, F.depan([DEPAN, a], [dalam, a]), F.depan([dalam, b], [DEPAN, b])]) {
    cat(f, 0, f.L, 0, 3.86, 0.36);
    cat(f, 0, f.L, 3.86, H, 0.85);
  } // di bawah balkon selalu gelap
  const q0 = 4.6,
    q1 = 8.7,
    qt = 3.12,
    masuk = 1.9;
  for (const [u0, u1, v0, v1] of [
    [0, q0, 0, qt],
    [q1, timur.L, 0, qt],
    [0, timur.L, qt, H],
  ])
    cat(timur, u0, u1, v0, v1);
  {
    const q = (u, d, y) => L3(timur, u, -d, y),
      sisi = (u, s) =>
        D.bidang(
          'noda',
          [q(u, 0, 0.1), q(u, masuk, 0.1), q(u, masuk, qt), q(u, 0, qt)],
          [0, 0, s],
          [0.55, 0.56, 0.55],
          { uv: uv(610, 1750, 730, 1930) },
        );
    sisi(q0, 1);
    sisi(q1, -1);
    D.bidang('tembok', [q(q0, 0, qt), q(q1, 0, qt), q(q1, masuk, qt), q(q0, masuk, qt)], [0, -1, 0], C('#8a857a', 0.7));
    D.bidang(
      'tembok',
      [q(q0, 0, 0.16), q(q1, 0, 0.16), q(q1, masuk, 0.16), q(q0, masuk, 0.16)],
      [0, 1, 0],
      C('#b9b2a4', 0.75),
    );
  }
  // atap (foto 76, 79, 81): bubungan sejajar muka gedung, cukup curam sehingga gentengnya terbaca dari halaman, lisplangnya tipis. Dua sayap
  // maju, badannya mundur di belakang
  const [zA, zB, yT, NA, IN] = [z0 - 1.5, z1 + 1.5, H + 0.1, 2.75, 4.1],
    P3 = (x, y, z) => [x, y, z];
  // bidang genteng tua: A, B = tritisan kiri dan kanan, E = bubungan di atas B, G = di atas A. Tiap baris dipotong selebar gambar, ujungnya mengikuti jurai
  const genteng = (A, B, E, G, N, w) => {
    const k = (a, b) => [0, 1, 2].map(i => b[i] - a[i]),
      d = k(A, B),
      l = Math.hypot(...d),
      e = d.map(v => v / l),
      g = k(A, G),
      sl = g[0] * e[0] + g[2] * e[2],
      h = k(B, E),
      sr = -(h[0] * e[0] + h[2] * e[2]),
      naik = g.map((v, i) => v - e[i] * sl),
      n = Math.round(Math.hypot(...naik) / 1.45),
      q = (s, t) => [0, 1, 2].map(i => A[i] + e[i] * s + naik[i] * t);
    for (let j = 0; j < n; j++) {
      const t0 = j / n,
        t1 = (j + 1) / n,
        a0 = sl * t0,
        a1 = sl * t1,
        b0 = l - sr * t0,
        b1 = l - sr * t1,
        m = Math.max(1, Math.ceil((b1 - a1) / 3.7));
      for (let i = 0; i < m; i++) {
        const s = c => a1 + ((b1 - a1) * c) / m,
          [p0, p1, r0, r1] = [i ? s(i) : a0, i ? s(i) : a1, i === m - 1 ? b0 : s(i + 1), i === m - 1 ? b1 : s(i + 1)],
          sk = Math.min(80, 420 / (r0 - p0)),
          o = 1176 + 134 * ((j * 2 + i + (l | 0)) % 3),
          kk = 0.9 + 0.2 * undi(i, j, l),
          U = (x, y) => [(600 + (x - p0) * sk) / 1024, 1 - y / 2048];
        D.bidang(
          'noda',
          [q(p0, t0), q(r0, t0), q(r1, t1), q(p1, t1)],
          N,
          w.map(v => v * kk),
          { uv: [U(p0, o + 127), U(r0, o + 127), U(r1, o + 1), U(p1, o + 1)] },
        );
      }
    }
  };
  const tua = [0.8, 0.76, 0.74],
    atap = (xa, xb, xc, u, v, y, naik, w) => {
      const a = P3(xa, y, u),
        b = P3(xa, y, v),
        c = P3(xb, y + naik, v - IN),
        d = P3(xb, y + naik, u + IN),
        e = P3(xc, y, v),
        f = P3(xc, y, u),
        k = C('#6b4c3e');
      if (hp)
        for (const [q, n] of [
          [
            [a, b, c, d],
            [-1, 1, 0],
          ],
          [
            [b, e, c],
            [0, 1, 1],
          ],
          [
            [f, a, d],
            [0, 1, -1],
          ],
        ])
          D.bidang('genteng', q, n, k);
      else {
        genteng(a, b, c, d, [-1, 1, 0], w);
        genteng(b, e, c, c, [0, 1, 1], w);
        genteng(f, a, d, d, [0, 1, -1], w);
        for (const [p, q] of [
          [a, d],
          [b, c],
          [d, c],
        ])
          D.balok([p[0], p[1] + 0.04, p[2]], [q[0], q[1] + 0.04, q[2]], 0.2, '#6d5042', { h: 0.12 });
      }
      D.bidang('genteng', [e, f, d, c], [1, 1, 0], k);
    };
  for (const [u, v] of [
    [zA, a + 1.5],
    [b - 1.5, zB],
  ])
    atap(DEPAN - 1.5, DEPAN - 1.5 + IN, DEPAN - 1.5 + 2 * IN, u, v, yT, NA, tua);
  atap(
    dalam - 1.5,
    dalam + 2.6,
    -806.5,
    zA + 0.15,
    zB - 0.15,
    yT - 0.02,
    NA - 0.1,
    tua.map(v => v * 0.94),
  );
  // plafon tiga persegi: bentuk U dalam satu pelat meninggalkan celah
  for (const [xa, xb, u, v] of [
    [DEPAN - 1.5, dalam - 1.5, zA, a + 1.5],
    [DEPAN - 1.5, dalam - 1.5, b - 1.5, zB],
    [dalam - 1.5, -806.5, zA, zB],
  ])
    D.plat(
      [
        [xa, u],
        [xb, u],
        [xb, v],
        [xa, v],
      ],
      H - 0.02,
      '#5a4038',
      { turun: true },
    );
  D.dinding(D.geser(p, 1.52), H - 0.12, H + 0.1, LS);
  if (!hp) D.dinding(D.geser(p, 1.57), H + 0.05, H + 0.15, '#5b3d2e');
  // pelana aula yang menyembul di belakang: tembok krem terang dan kisi angin beratap kecil di bawah puncaknya (foto 78, 81)
  {
    const u = -0.028,
      X = -783.75 - 28.12 * Math.cos(u),
      Z = TENGAH - 28.12 * Math.sin(u),
      f = F.depan([X + Math.sin(u) * 19.6, Z - 19.6], [X - Math.sin(u) * 19.6, Z + 19.6]),
      c = f.L / 2,
      L = (e, y, m = 0.04) => L3(f, c + e, m, y);
    D.bidang('noda', [L(-16.6, 9.9), L(16.6, 9.9), L(0, 17.4)], f.N, [1.12, 1.1, 1.04], {
      uv: [
        [605, 2040],
        [1015, 2040],
        [810, 1700],
      ].map(([x, y]) => [x / 1024, 1 - y / 2048]),
    });
    f(c - 0.95, c + 0.95, 13.9, 15.35, '#d9d6cd', { maju: 0.07 });
    if (hp) f(c - 0.82, c + 0.82, 14.02, 15.25, '#77746f', { maju: 0.09 });
    else
      for (let i = 0; i < 6; i++)
        f(c - 0.82, c + 0.82, 14 + i * 0.21, 14.15 + i * 0.21, '#6d6a66', { maju: 0.09, k: 0.85 + 0.3 * undi(i, 5) });
    D.bidang('tembok', [L(-1.15, 15.38, 0.3), L(1.15, 15.38, 0.3), L(0, 16.1, 0.3)], f.N, W('#4a2a26'));
    if (!hp)
      for (const s of [-1, 1])
        D.bidang(
          'tembok',
          [L(s * 1.25, 15.32, 0.34), L(0, 16.15, 0.34), L(0, 16.15, 0.04), L(s * 1.25, 15.32, 0.04)],
          [0, 1, 0],
          W('#7a4a3c'),
        );
  }
  // atap rok di antara dua lantai: genteng tua berlisplang merah, sudut luarnya jurai
  const rok = (f, u0, u1, e0, e1) => {
    const v = 3.72,
      dd = 1.35,
      nk = 0.8,
      A = t => u0 - e0 * t,
      B = t => u1 + e1 * t,
      N = [f.N[0] * nk, dd, f.N[2] * nk],
      lis = W('#651f1b'),
      n = Math.max(1, Math.round((u1 - u0) / 5)),
      w = (u1 - u0) / n,
      atas = u => L3(f, u, 0, v + nk),
      kaki = u => L3(f, u, dd + 0.05, v - 0.01);
    for (let i = 0; i < n; i++) {
      const o = 1176 + 134 * ((i + (f.N[0] < -0.5 ? f === timur : 2)) % 3),
        a = u0 + i * w;
      D.bidang('noda', [atas(a), atas(a + w), kaki(a + w), kaki(a)], N, putih, {
        uv: uv(600, o + 127, 600 + Math.min(420, w * 80), o + 1),
      });
    }
    for (const [u, e, s] of [
      [u0, e0, -1],
      [u1, e1, 1],
    ])
      if (e)
        D.bidang('noda', [atas(u), kaki(u), kaki(u + s * (e + 0.05))], N, putih, {
          uv: [
            [700, 1177],
            [700, 1303],
            [700 + s * 80 * e * 0.9, 1303],
          ].map(([x, y]) => [x / 1024, 1 - y / 2048]),
        });
    if (!hp) f(A(1), B(1), v - 0.03, v + 0.035, '#5b3d2e', { maju: dd + 0.045, b: 'tembok' });
    const y = v - 0.26,
      E = [L3(f, u0, 0, y), L3(f, u1, 0, y), L3(f, B(1), dd, y), L3(f, A(1), dd, y)];
    f(A(1), B(1), y, v, lis, { maju: dd, b: 'tembok' });
    if (!hp) f(A(1), B(1), y - 0.02, y + 0.07, '#3b1614', { maju: dd + 0.02, b: 'tembok' });
    D.bidang('tembok', E, [0, -1, 0], C('#6d665b')); // plafon gelap
    for (const [u, e, s] of [
      [u0, e0, -1],
      [u1, e1, 1],
    ])
      if (!e)
        D.bidang(
          'tembok',
          [L3(f, u, 0, y), L3(f, u, dd, y), L3(f, u, dd, v), L3(f, u, 0, v + nk)],
          [f.N[2] * s, 0, -f.N[0] * s],
          lis,
        );
      else if (!hp && f.N[0] < -0.5)
        D.balok(L3(f, u, 0, v + nk + 0.03), L3(f, u + s * e, dd, v + 0.05), 0.17, '#8a5a45', { h: 0.1 });
  };
  const pilar = (f, U, v1 = H - 0.24) => F.kolom(f, U, 0, v1, { lebar: 0.46, tonjol: 0.24, warna: MR }),
    celah = (f, u, w = 1.3) => {
      F.jendela(f, u - w / 2, u + w / 2, 2.72, 3.12, { bagi: 2, tirai: 0, kusen: '#1d1f20', kaca: '#14191b' });
    };
  // jendela besar lantai atas: kusen hitam menonjol, kacanya dilukis satu-satu: pantulan langit di atas, pepohonan di bawah, sebagian bertirai
  const kacaPohon = (u, bagi) => (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#4a5559');
    l.addColorStop(0.45, '#262d2e');
    l.addColorStop(1, '#14181a');
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      g.fillStyle = `rgba(${i % 4 ? '16,22,16' : '150,164,168'},${0.05 + 0.1 * undi(i, u)})`;
      g.beginPath();
      g.ellipse(
        w * undi(i, u, 1),
        h * (0.1 + 0.9 * undi(i, u, 2)),
        h * (0.04 + 0.14 * undi(i, u, 3)),
        h * (0.03 + 0.1 * undi(i, u, 4)),
        0,
        0,
        7,
      );
      g.fill();
    }
    for (let i = 0; i < bagi; i++) {
      const q = undi(i, u, 9),
        x = (w * i) / bagi;
      g.fillStyle = q < 0.3 ? 'rgba(150,146,132,.5)' : `rgba(0,0,0,${0.35 * q})`;
      g.fillRect(x, 0, w / bagi, q < 0.3 ? h * (0.45 + q) : h);
    }
  };
  const besar = (f, u0, u1, bagi, v0 = 4.95, v1 = 6.6) => {
    if (hp) return F.jendela(f, u0, u1, v0, v1, { bagi });
    f(u0 - 0.07, u1 + 0.07, v0 - 0.07, v1 + 0.07, '#1b1d1e', { maju: 0.02 });
    F.tulis(f, u0, u1, v0, v1, kacaPohon(u0 + f.L, bagi), { maju: 0.035, titik: 64 });
    const t = '#232627',
      m = v0 + (v1 - v0) * 0.72;
    for (let i = 0; i <= bagi; i++) {
      const u = u0 + ((u1 - u0) * i) / bagi;
      f(u - 0.035, u + 0.035, v0, v1, t, { maju: 0.075 });
    }
    f(u0, u1, m - 0.03, m + 0.03, t, { maju: 0.078 });
    f.kotak(u0 - 0.12, u1 + 0.12, v0 - 0.14, v0 - 0.05, 0.13, '#c9c4b7');
    f.kotak(u0 - 0.08, u1 + 0.08, v1 + 0.05, v1 + 0.12, 0.1, '#2a2c2d');
    noda(f, u0 - 0.1, u1 + 0.1, v0 - 0.42, v0 - 0.13, 0);
  };
  rok(barat, 0, barat.L, 1.35, 0);
  rok(timur, 0, timur.L, 0, 1.35);
  rok(sisiB, 0, sisiB.L, 0, 1.35);
  rok(sisiT, 0, sisiT.L, 1.35, 0);
  for (const f of [sisiB, sisiT]) {
    pilar(
      f,
      F.petak(0.3, f.L - 0.3, 3).filter(u => (f === sisiB ? u < f.L - 1 : u > 1)),
    );
    for (let k = 0; k < 3; k++) {
      const w = f.L / 3;
      F.jendela(f, (k + 0.25) * w, (k + 0.75) * w, 5, 6.5, { bagi: 4, tirai: 0.2 });
      celah(f, (k + 0.5) * w, 2);
    }
  }
  F.jajar(utara, 6, 2.4, 5, 6.5, { bagi: 3 });
  for (const [f, L] of [
    [barat, [[0, barat.L]]],
    [
      timur,
      [
        [0, q0],
        [q1, timur.L],
      ],
    ],
    [tengah, [[0, 0.7]]],
  ])
    for (const [u0, u1] of L) noda(f, u0, u1, 0.12, 1.0, 1);
  if (!hp)
    for (const f of [barat, timur]) {
      noda(f, 0, f.L, 4.5, 4.86, 2);
      for (const [u, v, y0, y1] of [
        [0, f.L, 7, 7.74],
        ...(f === barat
          ? [[0, f.L, 2.5, 3.46]]
          : [
              [0, q0, 2.5, 3.46],
              [q1, f.L, 2.5, 3.46],
            ]),
      ])
        D.bidang(
          'noda',
          [L3(f, u, 0.028, y0), L3(f, v, 0.028, y0), L3(f, v, 0.028, y1), L3(f, u, 0.028, y1)],
          f.N,
          [0.6, 0.6, 0.6],
          { uv: uv(620, 960, 1000, 840) },
        );
    } // teduh di bawah tritisan
  // teras rendah berlantai ubin krem, tepinya beton gelap dengan satu anak tangga
  D.plat(
    [
      [DEPAN - 1.9, z0 - 0.4],
      [dalam, z0 - 0.4],
      [dalam, z1 + 0.4],
      [DEPAN - 1.9, z1 + 0.4],
    ],
    0.15,
    '#8f887a',
  );
  D.dinding(
    [
      [DEPAN - 1.9, z0 - 0.4],
      [DEPAN - 1.9, z1 + 0.4],
      [dalam, z1 + 0.4],
      [dalam, z0 - 0.4],
    ],
    0,
    0.15,
    '#3f403c',
  );
  if (!hp) {
    const t = F.depan([DEPAN - 1.9, z0 - 0.4], [DEPAN - 1.9, z1 + 0.4]);
    for (let i = 0; i < 24; i++)
      t.kotak(
        i * 1.59 + 0.01,
        i * 1.59 + 1.57,
        0.1,
        0.163 + 0.008 * undi(i, 4),
        0.03 + 0.02 * undi(i, 5),
        C('#6f6c62', 0.75 + 0.4 * undi(i, 6)),
      );
  }
  // sayap barat: jendela kembar dibelah pilar merah, pintu gelap, celah jendela
  pilar(barat, [0.3, 6.9, barat.L - 0.3]);
  besar(barat, 4.1, 6.55, 3);
  besar(barat, 7.25, 9.7, 3);
  F.ac(barat, 3.1, 5.0);
  noda(barat, 2.7, 3.5, 4.55, 5, 0, 0.03);
  barat(3.1, 4.6, 0.15, 2.85, '#33241f', { maju: 0.03 });
  barat(3.22, 4.48, 0.15, 2.75, '#121415', { maju: 0.05 });
  if (!hp) {
    for (const u of [3.42, 3.9]) barat(u, u + 0.38, 0.5, 2.55, '#1f2526', { maju: 0.06, b: 'kaca' });
    for (const u of [5.35, 11.9]) barat(u - 0.025, u + 0.025, 0.2, 3.4, '#bdb7a8', { maju: 0.05 });
  }
  for (const u of [1.7, 5.7, 9.2, 11.2]) celah(barat, u);
  // sayap timur: jendela besar, huruf H berkait, serambi pintu kaca dibelah pilar, bangku kayu bersandaran, tanjakan hijau berpegangan hitam
  pilar(timur, [0.3, timur.L - 0.3]);
  besar(timur, 4.6, 8.4, 6);
  F.ac(timur, 3.75, 5.2);
  noda(timur, 3.3, 4.2, 4.6, 5.2, 0, 0.03);
  if (!hp)
    for (const u of [1.4, 2.5]) {
      timur(u - 0.42, u + 0.42, 5.95, 6.35, '#2b2f30', { maju: 0.03 });
      timur(u - 0.36, u + 0.36, 6, 6.3, '#59666a', { maju: 0.05, b: 'kaca', k: 0.5 });
    }
  {
    const c = 10.6,
      v = 5.2,
      k = (q, r, s, t) => timur.kotak(c + q, c + r, v + s, v + t, 0.13, W('#a5331f'));
    for (const s of [-1, 1]) {
      k(s * 0.3 - 0.13, s * 0.3 + 0.13, 0, 1.15);
      for (const h of [0, 1.01]) k(s * 0.3 - 0.25, s * 0.3 + 0.25, h, h + 0.14);
    }
    k(-0.2, 0.2, 0.49, 0.67);
  }
  for (const u of [0.98, 2.4, 3.8]) celah(timur, u, 1.16);
  {
    const g = F.depan([DEPAN + masuk, b], [DEPAN + masuk, z1]),
      n = 4,
      w = (q1 - q0) / n;
    g(q0, q1, 0.12, qt, '#15191a', { b: 'tembok', maju: 0 }); // ruang tunggu di balik kaca: lampu, kursi, meja
    if (hp) F.jendela(g, q0, q1, 0.2, qt, { bagi: 4, kaca: '#4a5554', tirai: 0 });
    else {
      F.tulis(
        g,
        q0,
        q1,
        0.16,
        qt,
        (g, w, h) => {
          const l = g.createLinearGradient(0, 0, 0, h);
          l.addColorStop(0, '#59645f');
          l.addColorStop(0.35, '#39423f');
          l.addColorStop(0.8, '#1c2120');
          l.addColorStop(1, '#3d3f3a');
          g.fillStyle = l;
          g.fillRect(0, 0, w, h);
          g.fillStyle = 'rgba(196,212,206,.75)';
          for (const x of [0.1, 0.36, 0.63, 0.87]) g.fillRect(w * x, h * 0.13, w * 0.09, h * 0.022);
          g.fillStyle = 'rgba(160,176,170,.35)';
          g.fillRect(w * 0.04, h * 0.3, w * 0.2, h * 0.34);
          g.fillRect(w * 0.56, h * 0.28, w * 0.15, h * 0.3);
          g.fillStyle = '#571c17';
          g.fillRect(w * 0.1, h * 0.74, w * 0.22, h * 0.14);
          g.fillStyle = '#0f1212';
          g.fillRect(w * 0.5, h * 0.7, w * 0.34, h * 0.04);
          for (const x of [0.53, 0.8]) g.fillRect(w * x, h * 0.7, w * 0.02, h * 0.24);
          g.fillStyle = 'rgba(170,184,178,.16)';
          g.fillRect(0, 0, w * 0.25, h);
          g.fillRect(w * 0.75, 0, w * 0.25, h);
        },
        { maju: 0.02, titik: 80 },
      );
      for (let i = 0; i <= n; i++)
        g.kotak(q0 + i * w - 0.04, q0 + i * w + 0.04, 0.16, qt, 0.07, '#3a3f40', { b: 'hias' });
      for (const y of [2.42, qt - 0.06]) g.kotak(q0, q1, y, y + 0.07, 0.07, '#3a3f40', { b: 'hias' });
    }
  }
  timur.kotak(6.45, 6.93, 0.1, 3.5, 0.5, MR, { mulai: -0.26 });
  if (!hp) timur(6.6, 6.78, 1.75, 1.97, '#d8d4c8', { maju: 0.26 });
  {
    const q = W('#8a623c'),
      s = W('#5f4028');
    timur.kotak(0.9, 3.5, 0.52, 0.6, 0.48, q, { mulai: 0.3 });
    if (hp) timur.kotak(0.9, 3.5, 0.7, 1, 0.05, q, { mulai: 0.3 });
    else {
      for (const y of [0.7, 0.86, 1.02]) timur.kotak(0.9, 3.5, y, y + 0.11, 0.04, q, { mulai: 0.3 });
      for (const u of [0.95, 2.2, 3.45]) {
        timur.kotak(u - 0.05, u + 0.05, 0.15, 1.12, 0.06, s, { mulai: 0.25 });
        timur.kotak(u - 0.05, u + 0.05, 0.15, 0.52, 0.07, s, { mulai: 0.68 });
      }
    }
  }
  if (!hp) {
    F.tulis(
      timur,
      1.05,
      3.5,
      2.06,
      2.36,
      { teks: ['#WELLNESSINACTION'], warna: '#3d3c3b', tebal: 800 },
      { titik: 110, maju: 0.02 },
    );
    timur(1.55, 3, 1.9, 1.94, '#8f8b82', { maju: 0.02 }); // baris kecil di bawahnya tidak terbaca di foto
    F.tulis(
      timur,
      9.55,
      10,
      1.85,
      2.5,
      (g, w, h) => {
        g.strokeStyle = '#33353a';
        g.lineWidth = w * 0.2;
        g.beginPath();
        g.moveTo(w * 0.22, h * 0.04);
        g.lineTo(w * 0.22, h * 0.66);
        g.arc(w * 0.5, h * 0.68, w * 0.28, Math.PI, -1.9, true);
        g.stroke();
      },
      { titik: 110, maju: 0.02 },
    );
    for (const [u, y, t] of [
      [0.38, 2.24, '#77736c'],
      [1.35, 2.05, '#56544f'],
      [1.1, 1.92, '#8a867e'],
    ])
      timur(10.12, 10.12 + u, y, y + 0.055, t, { maju: 0.02 });
  }
  {
    const P = (u, d, y) => L3(timur, u, d, y);
    D.bidang(
      'tembok',
      [P(8.9, 1.9, 0.16), P(10.9, 1.9, 0.16), P(11.1, 4.1, 0.06), P(8.7, 4.1, 0.06)],
      [0, 1, 0],
      W('#1f5a43'),
    );
    if (!hp)
      D.bidang(
        'noda',
        [P(9.3, 3.7, 0.085), P(10.5, 3.7, 0.085), P(10.5, 2.3, 0.15), P(9.3, 2.3, 0.15)],
        [0, 1, 0],
        putih,
        { uv: uv(630, 965, 780, 1140) },
      );
    for (const u of [8.9, 10.9]) {
      D.balok(P(u, 1.9, 1.06), P(u, 3.3, 0.92), 0.05, HTM);
      if (!hp) D.balok(P(u, 1.9, 0.9), P(u, 3.3, 0.76), 0.03, HTM);
      for (let i = 0; i < (hp ? 1 : 9); i++) {
        const d = hp ? 3.28 : 1.92 + i * 0.17;
        D.balok(P(u, d, 0.1), P(u, d, 1.06 - (d - 1.9) * 0.1), i % 8 && !hp ? 0.022 : 0.045, HTM);
      }
    }
  }

  // bagian tengah: ruang berkaca buram di bawah balkon, pintu dan jendela di atas
  const L = tengah.L,
    dep = DEPAN - 0.5,
    o = F.depan([dep, a], [dep, b]);
  if (hp) {
    F.jendela(tengah, 0.7, 4.3, 0.2, 2.9, { bagi: 4, kusen: '#b9bdbb', kaca: '#5f6f6c', tirai: 0 });
    F.jendela(tengah, 5, L - 0.6, 0.2, 2.9, { bagi: 5, kusen: '#a9adab', kaca: '#3c4745', tirai: 0 });
  } else {
    const dalamnya = (n, pintu) => (g, w, h) => {
      const l = g.createLinearGradient(0, 0, 0, h);
      l.addColorStop(0, '#20282a');
      l.addColorStop(0.3, '#2a3331');
      l.addColorStop(0.75, '#121615');
      l.addColorStop(1, '#25231f');
      g.fillStyle = l;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const x = (w * i) / n,
          q = undi(i, n, 5),
          m = undi(i, n, 6);
        g.fillStyle = q > 0.55 ? `rgba(148,164,160,${0.05 + 0.16 * m})` : `rgba(4,8,8,${0.5 * m})`;
        g.fillRect(x, 0, w / n, h);
        g.fillStyle = `rgba(${q > 0.5 ? '12,14,14' : '120,132,126'},.55)`;
        g.fillRect(x + (w / n) * 0.5 * m, h * (0.5 + 0.2 * q), (w / n) * (0.25 + 0.3 * q), h * (0.5 - 0.2 * q));
        g.fillStyle = `rgba(132,148,143,${0.2 + 0.4 * m})`;
        g.fillRect(x, h * 0.46, w / n, h * 0.2);
      }
      for (let i = 0; i < 2; i++) {
        g.save();
        g.translate(w * (0.42 + 0.38 * i + 0.1 * undi(i, n, 8)), h * (0.12 + 0.13 * undi(i, n, 9)));
        g.rotate(i ? -0.07 : 0.05);
        g.fillStyle = 'rgba(196,212,208,.7)';
        g.fillRect(0, 0, w * 0.11, h * 0.022);
        g.restore();
      } // dua lampu saja, tidak sejajar; lembar buram setinggi mata
      if (pintu) {
        g.fillStyle = '#5d6c6b';
        g.fillRect(0, h * 0.06, w * 0.32, h * 0.94);
        g.fillStyle = '#273031';
        for (const x of [0.035, 0.185]) g.fillRect(w * x, h * 0.14, w * 0.1, h * 0.4);
        g.fillStyle = '#5a6a69';
        g.fillRect(w * 0.158, h * 0.06, w * 0.008, h * 0.94);
      }
      g.fillStyle = 'rgba(226,226,216,.9)';
      g.fillRect(w * 0.86, h * 0.4, w * 0.03, h * 0.07);
    };
    for (const [u0, u1, n, q] of [
      [0.75, 4.35, 4, true],
      [4.95, L - 0.6, 5, false],
    ]) {
      tengah(u0 - 0.08, u1 + 0.08, 0.15, 2.98, '#858b89', { maju: 0.02 });
      F.tulis(tengah, u0, u1, 0.17, 2.92, dalamnya(n, q), { maju: 0.035, titik: 84 });
      for (let i = 0; i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n;
        tengah.kotak(u - 0.035, u + 0.035, 0.17, 2.92, 0.06, '#7b8280', { b: 'hias', mulai: 0.02 });
      }
    }
  }
  D.bidang(
    'noda',
    [
      [dalam, 0.17, a],
      [dalam, 0.17, b],
      [DEPAN - 1.6, 0.17, b],
      [DEPAN - 1.6, 0.17, a],
    ],
    [0, 1, 0],
    putih,
    { uv: uv(620, 960, 1000, 846) },
  ); // lantai di bawah balkon tidak kena langit
  pilar(tengah, [0.3, 4.65, L - 0.3]);
  tengah(0.62, 1.95, 4.15, 6.62, '#c9c3b5', { maju: 0.03 });
  tengah(0.75, 1.82, 4.15, 6.5, '#241917', { maju: 0.05 });
  besar(tengah, 2.5, 5.3, 3, 5, 6.55);
  besar(tengah, 6, 9.8, 4, 5, 6.55);
  if (!hp) {
    const [x, y] = tengah.titik(2.5, 0.55),
      [q, w] = tengah.titik(0.25, 0.8);
    D.tabung(x, y, 0.17, 0.15, 0.5, '#dcdad2', { n: 8, r1: 0.22 });
    for (let i = 0; i < 9; i++) {
      const c = i * 2.4;
      D.balok(
        [x, 0.5, y],
        [x + Math.cos(c) * 0.3, 1.2 + 0.5 * undi(i, 91), y + Math.sin(c) * 0.3],
        0.13,
        W(i % 2 ? '#2f4a22' : '#3b5a29'),
        { h: 0.02 },
      );
    }
    D.kotak(q, w, 0.4, 0.5, 0.15, 0.55, 0, W('#a8a31c'));
  }
  // balkon baja: pelat tipis, balok merah di tepi, kisi balok gelap di bawahnya, tiang hitam
  const M3 = (x, y, z) => [x, y, z],
    batang = (A, B, t, w = MR, h = t) => {
      if (t > 0.05 || h !== t) return D.balok(A, B, t, w, { h }); // batang tipis cukup bersisi tiga
      const d = [0, 1, 2].map(i => B[i] - A[i]),
        l = Math.hypot(...d),
        e = d.map(v => v / l),
        k = Math.abs(e[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0],
        x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        s0 = x(e, k),
        m = Math.hypot(...s0),
        s = s0.map(v => v / m),
        u = x(s, e),
        q = i => {
          const a = i * 2.0944 + 1.5708;
          return [0, 1, 2].map(j => (s[j] * Math.cos(a) + u[j] * Math.sin(a)) * t * 0.62);
        },
        c = C(w);
      for (let i = 0; i < 3; i++) {
        const p0 = q(i),
          p1 = q(i + 1),
          n = p0.map((v, j) => v + p1[j]);
        D.bidang(
          'tembok',
          [
            A.map((v, j) => v + p0[j]),
            A.map((v, j) => v + p1[j]),
            B.map((v, j) => v + p1[j]),
            B.map((v, j) => v + p0[j]),
          ],
          n,
          c,
        );
      }
    },
    pagar = (P, tinggi, baris, jarak, w = MR) => {
      for (let i = 0; i < P.length - 1; i++) {
        const A = P[i],
          B = P[i + 1],
          l = Math.hypot(B[0] - A[0], B[2] - A[2]),
          n = Math.max(1, Math.round(l / jarak));
        for (const h of baris) batang([A[0], A[1] + h, A[2]], [B[0], B[1] + h, B[2]], h === tinggi ? 0.06 : 0.035, w);
        for (let k = i ? 1 : 0; k <= n; k++) {
          const q = j => A[j] + ((B[j] - A[j]) * k) / n;
          batang([q(0), q(1) - 0.06, q(2)], [q(0), q(1) + tinggi, q(2)], 0.05, w);
        }
      }
    };
  D.plat(
    [
      [dep, a],
      [dalam, a],
      [dalam, b],
      [dep, b],
    ],
    4.12,
    '#7c776c',
  );
  D.plat(
    [
      [dep, a],
      [dalam, a],
      [dalam, b],
      [dep, b],
    ],
    3.86,
    '#1b1615',
    { turun: true },
  );
  o.kotak(0, L, 3.86, 4.14, 0.06, MR);
  if (!hp) {
    o.kotak(0, L, 3.7, 3.86, 0.05, '#241c1a');
    for (let i = 0; i <= 6; i++) {
      const z = a + 0.15 + ((L - 0.3) * i) / 6;
      batang([dep, 3.78, z], [dalam, 3.78, z], 0.09, '#241c1a', 0.16);
    }
  }
  for (const u of hp ? [0.12, L - 0.12] : [0.12, 4.6, L - 0.12])
    batang(L3(o, u, 0, 0.1), L3(o, u, 0, 3.85), 0.13, '#1f1b1a');
  const zt = b - 0.72,
    lb = 1.24;
  pagar(
    [M3(dalam, 4.12, a + 0.06), M3(dep, 4.12, a + 0.06), M3(dep, 4.12, zt - lb / 2)],
    1.06,
    hp ? [1.06] : [0.27, 0.53, 0.8, 1.06],
    hp ? 3 : 1.25,
  );
  // tangga: dua ibu tangga, anak tangga, dan lima batang pegangan sejajar di tiap sisi (foto 75 sampai 78)
  const naik = (A, B, l = lb) => {
    const d = Math.hypot(B[0] - A[0], B[2] - A[2]),
      s = [((-(B[2] - A[2]) / d) * l) / 2, (((B[0] - A[0]) / d) * l) / 2],
      q = (t, e, y = 0) => [
        A[0] + (B[0] - A[0]) * t + s[0] * e,
        A[1] + (B[1] - A[1]) * t + y,
        A[2] + (B[2] - A[2]) * t + s[1] * e,
      ],
      n = Math.max(2, Math.round((B[1] - A[1]) / 0.19));
    for (const e of [-1, 1]) {
      batang(q(0, e), q(1, e), 0.07, MR, 0.28);
      for (const h of hp ? [1.05] : [0.25, 0.45, 0.65, 0.85, 1.05])
        batang(q(0, e, h), q(1, e, h), h > 1 ? 0.06 : 0.042);
      if (!hp) for (const t of [0, 0.5, 1]) batang(q(t, e), q(t, e, 1.05), 0.05);
    }
    if (hp) {
      const S = [q(0, -1), q(0, 1), q(1, 1), q(1, -1)];
      for (const y of [1, -1]) D.bidang('tembok', S, [0, y, 0], W('#8a2a25'));
    } /* di HP cukup satu lembar miring */ else
      for (let i = 1; i < n; i++) batang(q(i / n, -1), q(i / n, 1), 0.27, W('#8a2a25'), 0.04);
  };
  // turun ke arah jalan dari ujung timur balkon sampai bordes, lalu membelok ke timur menyusuri muka gedung
  const xb = -831.1,
    yb = 1.42;
  naik(M3(xb, yb, zt), M3(dep, 4.1, zt));
  {
    const e = lb / 2 + 0.05;
    D.kotak(xb - 0.7, zt, 1.5, 2 * e, yb - 0.16, yb, 0, MR, { bawah: true });
    if (!hp)
      for (const [x, z] of [
        [xb - 1.35, zt - e + 0.08],
        [xb - 1.35, zt + e - 0.08],
        [xb - 0.02, zt - e + 0.08],
        [xb - 0.02, zt + e - 0.08],
      ])
        batang([x, 0, z], [x, yb - 0.1, z], 0.09);
    pagar(
      [M3(xb, yb, zt - e), M3(xb - 1.42, yb, zt - e), M3(xb - 1.42, yb, zt + e)],
      1.05,
      hp ? [1.05] : [0.25, 0.45, 0.65, 0.85, 1.05],
      1.3,
    );
    naik(M3(xb - 0.75, 0.06, zt + e + 2.1), M3(xb - 0.75, yb, zt + e));
  }
  // tangga kedua dari balkon ke atap, berakhir di bordes kecil berpagar di atas tritisan
  {
    const x = dep + 0.75;
    naik(M3(x, 4.12, a + 4.5), M3(x, 7.98, a + 9.1), 0.95);
    D.plat(
      [
        [x - 0.6, a + 9],
        [x + 1.5, a + 9],
        [x + 1.5, a + 10.7],
        [x - 0.6, a + 10.7],
      ],
      8,
      MR,
    );
    D.plat(
      [
        [x - 0.6, a + 9],
        [x + 1.5, a + 9],
        [x + 1.5, a + 10.7],
        [x - 0.6, a + 10.7],
      ],
      7.94,
      W('#5a1c19'),
      { turun: true },
    );
    if (!hp)
      pagar(
        [M3(x - 0.55, 8, a + 9.1), M3(x - 0.55, 8, a + 10.65), M3(x + 1.45, 8, a + 10.65)],
        1,
        [0.25, 0.5, 0.75, 1],
        1,
      );
  }

  // pot pohon dari batu tidak rata, batang pucat berlumut, gelang putih di tiga batang dekat payung
  for (const [i, [x, z]] of POT.entries()) {
    const [s, t, r] = ukuranPohon(i),
      c = Math.cos(r),
      e = Math.sin(r),
      n = 11;
    if (hp) {
      D.tabung(x, z, 1, 0, 0.27, '#6a6354', { n: 6, tutup: false });
      D.plat(
        Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * 1.0472) * 0.99, z + Math.sin(k * 1.0472) * 0.99]),
        0.24,
        '#2f2920',
      );
    } else {
      const m = 17,
        q = (j, R, h) => [x + Math.cos((j / m) * 6.2832) * R, h, z + Math.sin((j / m) * 6.2832) * R],
        t = j => 0.27 + 0.05 * undi(i, j % m, 3),
        rr = j => 1.06 + 0.05 * undi(j % m, i, 2);
      for (let j = 0; j < m; j++) {
        const N = q(j + 0.5, 1, 0),
          n = [N[0] - x, 0.25, N[2] - z],
          w = k =>
            C(
              undi(j, i, 5 + k) > 0.68 ? '#474d30' : ['#6b6151', '#5a5347', '#7a705d'][(undi(i, j, k) * 3) | 0],
              0.62 + 0.5 * undi(i, j, 6 + k),
            ); // cincin batu utuh dua lapis, tiap batu lain warnanya, sebagian berlumut
        D.bidang(
          'tembok',
          [q(j, rr(j) + 0.03, 0), q(j + 1, rr(j + 1) + 0.03, 0), q(j + 1, rr(j + 1), 0.14), q(j, rr(j), 0.14)],
          n,
          w(0),
        );
        D.bidang(
          'tembok',
          [
            q(j, rr(j), 0.14),
            q(j + 1, rr(j + 1), 0.14),
            q(j + 1, rr(j + 1) - 0.04, t(j + 1)),
            q(j, rr(j) - 0.04, t(j)),
          ],
          n,
          w(1),
        );
        D.bidang(
          'tembok',
          [q(j, rr(j) - 0.04, t(j)), q(j + 1, rr(j + 1) - 0.04, t(j + 1)), q(j + 1, 0.8, 0.22), q(j, 0.8, 0.22)],
          [0, 1, 0],
          w(2),
        );
      }
      D.plat(
        Array.from({ length: 10 }, (_, k) => {
          const p = q(k * 1.7, 0.88, 0);
          return [p[0], p[2]];
        }),
        0.235,
        '#2f2920',
      );
    }
    const P = [
        [0, 0, 0],
        [0.009, 2.8, -0.03],
        [-0.025, 5.6, -0.1],
      ].map(([u, y, w]) => [x + (u * c + w * e) * s, y * t, z + (w * c - u * e) * s]),
      T1 = y => {
        const k = y / t / 2.8,
          j = Math.min(1, k | 0),
          f = k - j;
        return [0, 1, 2].map(q => P[j][q] + (P[j + 1][q] - P[j][q]) * f);
      },
      R0 = y => 0.21 * s * (1 - y / 26) + 0.012;
    if (!hp && CABANG[i]) {
      const [y0, A, m] = CABANG[i],
        a0 = T1(y0 - 0.25),
        n = 6,
        ruas = 5,
        g = j => {
          const f = j / ruas,
            e = m * (1 - (1 - f) ** 2.7);
          return [
            a0[0] + Math.cos(A) * e,
            y0 - 0.25 + (9.2 - y0) * f,
            a0[2] + Math.sin(A) * e,
            R0(y0) * (0.86 - 0.72 * f),
          ];
        };
      for (let j = 0; j < ruas; j++) {
        const P0 = g(j),
          P1 = g(j + 1);
        for (let k = 0; k < n; k++) {
          const h = (P, b) => [P[0] + Math.cos(b * 1.0472) * P[3], P[1], P[2] + Math.sin(b * 1.0472) * P[3]];
          D.bidang(
            'tembok',
            [h(P0, k), h(P0, k + 1), h(P1, k + 1), h(P1, k)],
            [Math.cos((k + 0.5) * 1.0472), 0, Math.sin((k + 0.5) * 1.0472)],
            C(undi(i, j, k) > 0.6 ? '#3f4431' : '#4a463b', 0.75 + 0.2 * undi(k, j, i)),
          );
        }
      }
    } // batang kedua yang memisah lalu masuk ke tajuk (foto 75, 79)
    if (i < 3)
      for (let k = 0; k < (hp ? 1 : 11); k++) {
        const y = 0.45 + k * 0.125,
          A = T1(y);
        D.tabung(A[0], A[2], R0(y), y, y + (hp ? 0.9 : 0.045), hp ? '#9a998c' : C('#dedcd2', 0.8 + 0.2 * undi(i, k)), {
          n: hp ? 5 : 8,
          tutup: false,
        });
      }
  }
  // payung kelabu berjuntai, meja bundar, kursi kawat putih
  for (const [i, [x, z]] of [
    [-830.3, 204.3],
    [-829.4, 210.2],
    [-829.6, 213],
  ].entries()) {
    if (i === 2 && hp) continue;
    F.payung(x, z, { warna: ['#6d6866', '#68676a', '#75716c'][i], kursi: hp });
    if (hp) continue;
    for (let k = 0; k < 8; k++) {
      const q = j => [x + Math.cos((j * Math.PI) / 4) * 1.5, z + Math.sin((j * Math.PI) / 4) * 1.5],
        [A, B] = [q(k), q(k + 1)];
      D.bidang(
        'tenda',
        [
          [A[0], 2.06, A[1]],
          [B[0], 2.06, B[1]],
          [B[0], 1.88 + 0.03 * undi(k, i), B[1]],
          [A[0], 1.9, A[1]],
        ],
        [A[0] + B[0] - 2 * x, 0, A[1] + B[1] - 2 * z],
        C('#5b5756'),
      );
    }
    D.tabung(x, z, 0.55, 0.72, 0.75, PT, { n: 12 });
    D.tabung(x, z, 0.3, 0, 0.1, '#8d8b84', { n: 8, r1: 0.1 });
    D.tabung(x, z, 0.08, 0.1, 0.72, '#c9c8c1', { n: 6, tutup: false });
    for (let k = 0; k < 4; k++) {
      const A = k * 1.57 + 0.6 + 1.1 * undi(i, k),
        j = 1.12 + 0.3 * undi(k, i),
        c = Math.cos(A),
        s = Math.sin(A),
        q = (d, e, y) => [x + c * (j + d) - s * e, y, z + s * (j + d) + c * e],
        t = 0.028,
        ba = (P, R) => batang(P, R, t, PT);
      for (const e of [-0.25, 0.25]) {
        ba(q(-0.25, e, 0), q(-0.2, e, 0.44));
        ba(q(-0.25, e, 0.02), q(0.28, e, 0.02));
        ba(q(0.28, e, 0.02), q(-0.2, e, 0.44));
        ba(q(-0.2, e, 0.44), q(0.24, e, 0.4));
        ba(q(0.24, e, 0.4), q(0.36, e, 0.92));
        ba(q(-0.2, e, 0.62), q(0.29, e, 0.64));
      }
      ba(q(-0.2, -0.25, 0.44), q(-0.2, 0.25, 0.44));
      ba(q(0.36, -0.25, 0.92), q(0.36, 0.25, 0.92));
      D.bidang(
        'jala',
        [q(-0.2, -0.25, 0.44), q(-0.2, 0.25, 0.44), q(0.24, 0.25, 0.4), q(0.24, -0.25, 0.4)],
        [0, 1, 0],
        C(PT),
      );
      D.bidang(
        'jala',
        [q(0.24, -0.25, 0.4), q(0.24, 0.25, 0.4), q(0.36, 0.25, 0.92), q(0.36, -0.25, 0.92)],
        [c, 0.2, s],
        C(PT),
      );
    }
  }
  // tiang putih; yang di dekat payung berkepala lampu piring
  for (const [i, [x, z]] of [
    [-833.2, 203.4],
    [-834.6, 217],
    [-835.6, 221.2],
    [-835.4, 229.9],
  ].entries()) {
    D.tabung(x, z, 0.05, 0, i ? 3.3 : 3.7, '#d3d4cf', { n: hp ? 4 : 6 });
    if (hp) continue;
    D.tabung(x, z, 0.07, 0, 0.22, '#8d7f6c', { n: 6, tutup: false });
    if (!i) {
      D.tabung(x, z, 0.06, 3.7, 3.95, HTM, { n: 8, r1: 0.2, tutup: false });
      D.tabung(x, z, 0.36, 3.95, 4.02, HTM, { n: 12 });
      D.plat(
        Array.from({ length: 12 }, (_, k) => [x + Math.cos(k * 0.5236) * 0.36, z + Math.sin(k * 0.5236) * 0.36]),
        3.95,
        '#3a3d3f',
        { turun: true },
      );
    }
  }
  // saluran berjeruji di sepanjang tepi jalan setapak: lubang gelap dan empat batang besi memanjang (foto 76, 79)
  for (const [u, v] of [
    [201.8, 221.4],
    [230.8, 241.6],
  ]) {
    D.plat(
      [
        [-839.15, u],
        [-838.72, u],
        [-838.72, v],
        [-839.15, v],
      ],
      0.068,
      '#161614',
      { b: 'hias' },
    );
    if (!hp)
      for (let k = 0; k < 4; k++)
        batang([-839.1 + k * 0.11, 0.08, u], [-839.1 + k * 0.11, 0.08, v], 0.045, '#4b4a47', 0.04);
  }

  // taman kecil STUDENT AFFAIRS: tembok batu gelap, huruf tebal timbul, pipa putih di kaki huruf, daun pita bergerombol
  {
    const x = -836.8,
      z = 221.6,
      k = 0.375,
      tb = 0.15,
      W1 = W('#fbfaf6').map(v => v * 1.4),
      W2 = W('#cc2a16'),
      g = F.depan([x, z], [x, z + 7]),
      v0 = 0.86;
    let u = 0;
    for (const h of 'STUDENT AFFAIRS') {
      if (h === ' ') {
        u += 0.16;
        continue;
      }
      if (h === 'I') u -= 0.19 * k;
      const w = u < 7 * k - 0.01 ? W1 : W2;
      for (const G of GORES[h]) {
        // satu goresan dipecah di sudut tajam; di lengkung, tepi pitanya bersambung jadi tidak bertumpuk
        const bag = [[G[0]]];
        for (let i = 1; i < G.length; i++) {
          bag.at(-1).push(G[i]);
          const o = G[i + 1],
            l = G[i - 1];
          if (
            o &&
            Math.cos(Math.atan2(o[1] - G[i][1], o[0] - G[i][0]) - Math.atan2(G[i][1] - l[1], G[i][0] - l[0])) < 0.5
          )
            bag.push([G[i]]);
        }
        for (let P of bag) {
          if (hp && P.length > 6) P = P.filter((_, i) => i % 2 < 1 || i === P.length - 1);
          P = P.map(q => q.map(v => v * k * 0.86));
          const th = (tb * k) / 0.86,
            m = P.length,
            ar = (a, b) => {
              const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
              return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
            },
            Q = P.map((p, i) => {
              const a = i ? ar(P[i - 1], p) : ar(p, P[1]),
                b = i < m - 1 ? ar(p, P[i + 1]) : a,
                c = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
              return [p, [(-(a[1] + b[1]) / c) * th, ((a[0] + b[0]) / c) * th]];
            });
          let awal, akhir;
          for (const [i, s] of [
            [0, -1],
            [m - 1, 1],
          ]) {
            const d = i ? ar(P[m - 2], P[m - 1]) : ar(P[0], P[1]),
              f = hp
                ? [[0.8, 1]]
                : [
                    [0.55, 0.86],
                    [0.92, 0.42],
                  ],
              o = f.map(([e, w]) => [
                [P[i][0] + d[0] * s * e * th, P[i][1] + d[1] * s * e * th],
                Q[i][1].map(v => v * w),
              ]);
            if (s > 0) akhir = o;
            else awal = o.reverse();
          }
          const R = [...awal, ...Q, ...akhir],
            v = ([p, n], s, d) => L3(g, u + p[0] + n[0] * s, d, v0 + p[1] + n[1] * s);
          for (let i = 0; i < R.length - 1; i++) {
            const A = R[i],
              B = R[i + 1];
            D.bidang('tembok', [v(A, -1, 0.13), v(B, -1, 0.13), v(B, 1, 0.13), v(A, 1, 0.13)], g.N, w);
            if (!hp)
              for (const s of [-1, 1])
                D.bidang(
                  'tembok',
                  [v(A, s, 0), v(B, s, 0), v(B, s, 0.13), v(A, s, 0.13)],
                  [g.N[2] * A[1][0] * s, A[1][1] * s, -g.N[0] * A[1][0] * s],
                  w.map(c => c * 0.42),
                );
          }
        }
      }
      u += h === 'I' ? 0.81 * k : k;
    }
    const pj = u;
    D.kotak(x + 0.22, z + pj / 2, 0.3, pj + 0.5, 0, 0.78, 0, '#2c2a25');
    if (!hp)
      for (let i = 0; i < 18; i++) {
        const q = undi(i, 61);
        D.kotak(
          x + 0.34 + 0.3 * undi(i, 62),
          z + 0.1 + ((pj - 0.2) * i) / 17,
          0.3 + 0.2 * q,
          0.34 + 0.16 * q,
          0,
          0.62 + 0.42 * undi(i, 63),
          undi(i, 64),
          C(q > 0.6 ? '#3a3a30' : '#2b2724', 0.7 + 0.5 * q),
        );
      }
    batang([x - 0.1, 0.74, z - 0.1], [x - 0.1, 0.72, z + pj + 0.1], 0.035, '#d5d5cf');
    if (!hp)
      for (let i = 0; i < 9; i++)
        batang([x - 0.1, 0.73, z + (pj * i) / 9], [x - 0.1, 0.5, z + (pj * (i + 0.5)) / 9], 0.025, '#cfcfc8');
    batang([-838.6, 0.09, 220.9], [-838.5, 0.09, 229.6], 0.05, '#cfcdc4');
    // daun pita melengkung: tegak dari pangkal, lalu ujungnya merunduk
    const helai = (X, Z, y, A, l, w, wr) => {
      const c = Math.cos(A),
        s = Math.sin(A),
        q = (d, h, e) => [X + c * l * d - s * w * e, y + l * h, Z + s * l * d + c * w * e],
        N = [c * 0.5, 1, s * 0.5],
        T0 = [q(0, 0, -0.6), q(0, 0, 0.6)],
        T1 = [q(0.16, 0.55, -1), q(0.16, 0.55, 1)],
        T2 = [q(0.42, 0.84, -0.8), q(0.42, 0.84, 0.8)];
      D.bidang(
        'tenda',
        [...T0, T1[1], T1[0]],
        N,
        wr.map(v => v * 0.3),
      );
      D.bidang(
        'tenda',
        [...T1, T2[1], T2[0]],
        N,
        wr.map(v => v * 0.85),
      );
      D.bidang(
        'tenda',
        [...T2, q(0.78, 0.7, 0)],
        N,
        wr.map(v => v * 1.35),
      );
    };
    const rumpun = (X, Z, y, l, n, i, w) => {
      for (let k = 0; k < n; k++) {
        const kk = 0.6 + 0.75 * undi(i, k, 3),
          c = undi(i, k, 6) * 0.12;
        helai(
          X + c * Math.cos(k),
          Z + c * Math.sin(k),
          y,
          k * 2.4 + 2 * undi(i, k),
          l * (0.6 + 0.5 * undi(k, i)),
          0.011 + 0.009 * undi(k, i, 5),
          W(w).map(v => v * kk),
        );
      }
    };
    if (!hp)
      for (let i = 0; i < 20; i++)
        rumpun(
          -838.2 + 1.15 * undi(i, 71),
          221.3 + (8 * (i + undi(i, 73))) / 20,
          0.03,
          0.62 + 0.34 * undi(i, 72),
          9,
          i,
          ['#34501f', '#41601f', '#2c4720', '#52692a'][i % 4],
        );
    if (!hp) {
      for (let i = 0; i < 9; i++)
        rumpun(
          x + 0.5 + 0.3 * undi(i, 81),
          z + 0.4 + i * 0.66,
          1.05 + 0.2 * undi(i, 82),
          0.4,
          9,
          i + 90,
          i % 3 ? '#43201f' : '#3e4c28',
        );
      for (const [i, [X, Z]] of [
        [-837.2, 228.6],
        [-836.2, 229.1],
        [-834.6, 229.2],
      ].entries())
        rumpun(X, Z, 0.1, 1, 20, i + 120, '#6f7440'); // nanas hias merah di balik huruf, semak runcing kuning di ujung
      // rangka cabang kamboja (daunnya di tanamanBelakang), dan batang palem berserat gelap di belakang tulisan
      const cabang = (P, A, el, l, r, n, i) => {
        const Q = [
          P[0] + Math.cos(A) * Math.cos(el) * l,
          P[1] + Math.sin(el) * l,
          P[2] + Math.sin(A) * Math.cos(el) * l,
        ];
        batang(P, Q, r, '#575044');
        if (!n) return;
        for (const s of [-1, 1])
          cabang(
            Q,
            A + s * (0.6 + 0.5 * undi(i, s + 3)),
            Math.min(1.35, el + 0.3 * (undi(i, s + 5) - 0.55)),
            l * (0.72 + 0.2 * undi(i, s + 7)),
            r * 0.68,
            n - 1,
            i * 2 + s + 1,
          );
      };
      for (let i = 0; i < 3; i++) cabang([-834.4, 0.05, 223.4], i * 2.1 + 0.4, 1.05 + 0.15 * i, 1.35, 0.1, 2, i + 11);
      for (const [k, [n, y]] of [
        [0, 2.4],
        [1, 3.6],
        [3, 1.7],
        [4, 3],
        [5, 2.6],
      ].entries())
        rumpun(POT[n][0], POT[n][1], y, 0.5, 10, k + 160, '#5f8030'); // pakis menumpang di batang
      for (let i = 0; i < 6; i++)
        D.tabung(
          -833.8 + 0.02 * i,
          226.4,
          0.15 - 0.006 * i,
          i * 0.48,
          i * 0.48 + 0.5,
          C('#3a332a', 0.75 + 0.4 * undi(i, 88)),
          { n: 8, r1: 0.19 - 0.006 * i, tutup: i > 4 },
        );
    }
  }
}
