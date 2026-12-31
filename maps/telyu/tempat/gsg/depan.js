// Muka depan dan sisi jalan Gedung H (Student Affairs): jendela, kanopi, tulisan, undakan, dan kerucut jalan.
import { undi } from '../../perkakas/fasad.js';
import { TENGAH } from './denah.js';
const KREM = '#dcd6c8',
  KUNING = '#e0a02c',
  JINGGA = '#e39237',
  LIS = '#6e3431',
  LISMUDA = '#8c4f48',
  GT = '#54392e',
  GTM = '#6d4136';

export function gedungH(D, F, K) {
  const hp = K.ringkas,
    C = K.C,
    W = F.cat,
    u = -0.028,
    cz = TENGAH,
    n = hp ? 5 : 8;
  const kot = (x0, x1, z0, z1) => D.sudut((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(z1 - z0), u),
    tengah = (a, b, y) => [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2];
  // lisplang dipotong-potong: catnya pudar tidak sama di tiap papan
  const lis = (a, b, t, w, h, no = 0, m = 5) => {
    m = hp ? 1 : m;
    const P = i => a.map((v, k) => v + ((b[k] - v) * i) / m);
    for (let i = 0; i < m; i++) {
      const q = undi(i, no, 17),
        p = q > 0.72 ? 0.16 : 0;
      D.balok(
        P(i),
        P(i + 1),
        t,
        W(w).map((v, k) => v * (hp ? 1 : 0.84 + 0.3 * q) * (1 - p) + p * [0.3, 0.17, 0.15][k]),
        { h },
      );
    }
  };

  // ---------- aula: atap pelana besar berlisplang merah dua susun ----------
  const aula = kot(-811, -756.5, cz - 18.6, cz + 18.6),
    H = 8.6,
    NAIK = 8.9;
  D.dinding(aula, 0, H + 0.3, KREM);
  {
    const g = D.geser(aula, 1),
      o = D.geser(aula, 0.02),
      P = (p, y) => [p[0], y, p[1]],
      a = tengah(g[1], g[2], H + NAIK),
      b = tengah(g[3], g[0], H + NAIK),
      turun = (q, d) => [q[0], q[1] - d, q[2]]; // atap dan plafonnya sama-sama miring, jadi tidak ada pelat datar di bawah segitiga
    for (const [p, q] of [
      [1, 0],
      [2, 3],
    ]) {
      const r = [P(g[p], H), P(g[q], H), b, a],
        s = g[p][1] > cz ? 1 : -1;
      D.bidang('genteng', r, [0, 2, s], C('#7c4638'));
      D.bidang(
        'tembok',
        r.map(v => turun(v, 0.3)),
        [0, -2, -s],
        C('#a39d90'),
      );
      D.balok(P(g[p], H - 0.15), P(g[q], H - 0.15), 0.16, W(LIS), { h: 0.4 });
    }
    D.bidang('tembok', [P(o[3], H + 0.1), P(o[0], H + 0.1), turun(b, 0.3)], [-1, 0, 0], C(KREM));
    for (const [p, q, r] of [
      [g[1], g[2], a],
      [g[3], g[0], b],
    ])
      for (const e of [p, q]) {
        lis([e[0], H - 0.24, e[1]], turun(r, 0.18), 0.16, LIS, 0.58, e[1], 8);
        lis([e[0], H + 0.14, e[1]], turun(r, -0.2), 0.3, LISMUDA, 0.17, e[1] + 1, 8);
      }
  }
  {
    const g = F.sisi(aula)[1],
      c = g.L / 2,
      m = 0.05,
      L = (e, y) => F.L3(g, c + e, m, y);
    D.bidang(
      'tembok',
      [L(-c, H - 0.4), L(c, H - 0.4), L(c, H + 0.46), L(0, H + NAIK - 0.1), L(-c, H + 0.46)],
      g.N,
      C(KREM),
    ); // satu bidang dari bahu sampai puncak, tanpa sambungan
    // celah tegak bertumpuk dua: yang atas lebih tinggi, bilahnya duduk di dalam bingkai abu keunguan, di bawah ambang ada bekas air
    for (const s of [-1, 1]) {
      for (const [y, h] of [
        [4.7, 2.3],
        [7.6, 2.7],
      ]) {
        const e = c + s * 9.8,
          q = Math.round(h / 0.23);
        g(e - 0.46, e + 0.46, y - 0.05, y + h + 0.05, '#77717a', { maju: m + 0.02 });
        g(e - 0.37, e + 0.37, y, y + h, '#2f2c33', { maju: m + 0.035 });
        if (!hp) {
          for (let i = 0; i < q; i++)
            g(e - 0.37, e + 0.37, y + 0.02 + (i * h) / q, y + 0.12 + (i * h) / q, '#524d57', {
              maju: m + 0.05,
              k: 0.75 + 0.4 * undi(i, y, s),
            });
          g.kotak(e - 0.52, e + 0.52, y - 0.13, y - 0.05, 0.12, '#bdb7a9', { mulai: m });
          g(e - 0.37, e + 0.37, y + h * 0.46, y + h * 0.5, '#8b858d', { maju: m + 0.07 });
        }
      }
      if (!hp) {
        for (const [e, y] of [
          [12.4, 6.4],
          [7.4, 4.9],
        ]) {
          g(c + s * e - 0.17, c + s * e + 0.17, y, y + 0.34, '#b7b1a3', { maju: m + 0.02 });
          g(c + s * e - 0.12, c + s * e + 0.12, y + 0.04, y + 0.29, '#4f4b47', { maju: m + 0.035 });
        }
        for (const e of [8.2, 11.6])
          g(c + s * e - 0.4, c + s * e + 0.4, 10.35 - (e - 8.2) * 0.3, 10.47 - (e - 8.2) * 0.3, '#8a857b', {
            maju: m + 0.02,
          });
      }
    }
    const y = 13.2;
    g(c - 1.05, c + 1.05, y, y + 1.15, '#8f8a86', { maju: m + 0.02 });
    for (let i = 0; i < (hp ? 1 : 5); i++)
      g(c - 0.95, c + 0.95, y + 0.08 + i * 0.21, y + (hp ? 1.05 : 0.2 + i * 0.21), '#5b5757', { maju: m + 0.04 }); // kisi angin di puncak
    if (!hp) g(c - 1.2, c + 1.2, y + 1.17, y + 1.27, '#d8d3c6', { maju: m + 0.05 });
    D.bidang(
      'hias',
      [L(-1, y + 1.3), L(1, y + 1.3), L(0, y + 1.88)].map(p => [p[0] + g.N[0] * 0.03, p[1], p[2] + g.N[2] * 0.03]),
      g.N,
      C('#4b4340'),
    ); // segitiga gelap di atas ambang krem (foto 154, 156)
    if (!hp)
      for (const [s, t] of [
        [-1, 0.3],
        [-1, 0.62],
        [1, 0.27],
        [1, 0.55],
        [1, 0.81],
      ]) {
        const e = (1 - t) * 19.6,
          d = H + NAIK * t;
        D.balok(F.L3(g, c + s * e, 1.02, d - 0.1), F.L3(g, c + s * (e - 0.16), 1.12, d + 0.34), 0.07, '#d9d7d2');
      }
    if (!hp)
      D.tabung(
        ...tengah(D.geser(aula, 0.9)[1], D.geser(aula, 0.9)[2], 0).filter((_, i) => i !== 1),
        0.025,
        H + NAIK,
        H + NAIK + 1.1,
        '#77736c',
        { n: 4 },
      );
  }

  // ---------- kedua sayap: dinding putih polos, atap limas genteng tua berlisplang dua susun ----------
  for (const [a, b] of [
    [193.4, 208.2],
    [229.8, 244.4],
  ]) {
    const p = kot(-763, -743, a, b);
    D.dinding(p, 0, 4.3, KREM);
    D.limas(p, 4.4, a < 200 ? 4.1 : 3.5, GT, { lebih: 1.4, bawah: '#4a2f29' });
    D.dinding(D.geser(p, 1.42), 4.12, 4.46, '#4b2c27');
    D.dinding(D.geser(p, 0.7), 3.85, 4.2, '#5d3a32');
    D.plat(D.geser(p, 0.7), 3.86, '#8b857a', { turun: true });
    F.sisi(p).forEach((f, i) => {
      if (i !== 1)
        F.jajar(f, Math.max(2, Math.round(f.L / 4.4)), 1.9, 1.2, 2.8, {
          bagi: 3,
          kusen: '#4d2a26',
          kaca: '#101416',
          tirai: 0.1,
        });
      else {
        f(0, f.L, 3.3, 3.87, '#8f8375', { maju: 0.02 });
        if (!hp)
          D.bidang(
            'tembok',
            [
              [0, 0],
              [f.L, 0],
              [f.L, 2.6],
              [0, 2.6],
            ].map(([a, h]) => F.L3(f, a, 0.015, h)),
            f.N,
            C(KREM),
            { gelap: [0.4, 0.4, 1, 1] },
          ); // teduh di belakang semak dan lorong
        if (a < 200) {
          f(0.7, f.L - 0.7, 1.2, 3.75, '#15181a', { maju: 0.035 });
          if (!hp)
            for (let i = 0; i <= 9; i++) {
              const u = 0.7 + ((f.L - 1.4) * i) / 9;
              f.kotak(u - 0.05, u + 0.05, 1.2, 3.75, 0.08, '#3a2b27', { mulai: 0.03 });
              if (i < 9 && undi(i, 71) > 0.6) f(u + 0.06, u + 1.3, 1.3, 2.9, '#2b3032', { maju: 0.045 });
            }
        }
      }
    });
  } // sayap barat berkaca gelap lebar, sayap timur tembok polos (foto 154, 155)

  // ---------- badan pintu masuk: atap pelana yang ujungnya terpancung genteng ----------
  // lebar dan tingginya terhadap pelana aula dicocokkan dengan foto 152, 154 dan 159. mukanya 11 m di belakang mulut kanopi (dihitung dari
  // jarak tampak keempat tiang di foto 154)
  const M = kot(-758, -743.5, cz - 6.95, cz + 6.95),
    f = F.sisi(M)[1],
    c = f.L / 2,
    y = 7.45,
    R = 4,
    e = c + 1.35,
    t = 3.6,
    yt = y + R * (1 - t / e),
    v = (a, d, h) => F.L3(f, c + a, d, h),
    N = (s, a, b) => [f.N[0] * a + f.N[2] * s, b, f.N[2] * a - f.N[0] * s],
    G = W('#94564a'),
    NA = 7.8;
  D.dinding(M, 0, NA, KREM, { lewat: [1] });
  const lr = a => y + R * (1 - Math.abs(a) / e),
    PLA = C('#c2bcae');
  for (const s of [-1, 1]) {
    D.bidang(
      'genteng',
      [v(s * e, 1.5, y), v(s * t, 1.5, yt), v(0, -1.1, y + R), v(0, -14, y + R), v(s * e, -14, y)],
      N(s, 0, 1.6),
      G,
    );
    for (const [d, h, w, k] of [
      [1.5, -0.12, 0.27, LIS],
      [1.57, 0.08, 0.13, LISMUDA],
      [1.44, -0.3, 0.09, '#4d211e'],
    ].slice(0, hp ? 2 : 3))
      lis(v(s * e, d, y + h), v(s * t, d, yt + h), d > 1.5 ? 0.24 : 0.14, k, w, s + d);
    D.balok(v(s * e, 1.5, y - 0.1), v(s * e, -14, y - 0.1), 0.16, W(LIS), { h: 0.3 });
    // plafon terang mengikuti kemiringan atap: di depan muka dinding dan di sepanjang sisi
    D.bidang(
      'tembok',
      [v(s * e, 1.45, y - 0.4), v(s * t, 1.45, yt - 0.4), v(s * t, 0, yt - 0.4), v(s * e, 0, y - 0.4)],
      N(-s, 0, -1.6),
      PLA,
    );
    D.bidang(
      'tembok',
      [
        v(s * e, 0, y - 0.4),
        v(s * (c - 0.05), 0, lr(c) - 0.4),
        v(s * (c - 0.05), -14, lr(c) - 0.4),
        v(s * e, -14, y - 0.4),
      ],
      N(-s, 0, -1.6),
      PLA,
    );
  }
  D.bidang('genteng', [v(-t, 1.5, yt), v(t, 1.5, yt), v(0, -1.1, y + R)], N(0, 1, 1.4), G);
  for (const [d, h, w, k] of [
    [1.5, -0.12, 0.27, LIS],
    [1.57, 0.08, 0.13, LISMUDA],
    [1.44, -0.3, 0.09, '#4d211e'],
  ].slice(0, hp ? 2 : 3))
    lis(v(-t, d, yt + h), v(t, d, yt + h), d > 1.5 ? 0.24 : 0.14, k, w, d + 5);
  D.bidang(
    'tembok',
    [v(-t, 1.45, yt - 0.4), v(t, 1.45, yt - 0.4), v(t, 0, yt - 0.4), v(-t, 0, yt - 0.4)],
    N(0, 0, -1),
    PLA,
  );
  D.bidang(
    'tembok',
    [v(-c, 0, NA), v(c, 0, NA), v(c, 0, lr(c) - 0.1), v(t, 0, yt - 0.1), v(-t, 0, yt - 0.1), v(-c, 0, lr(c) - 0.1)],
    f.N,
    C(KREM),
  );
  if (!hp)
    for (const s of [-1, 1]) {
      D.balok(v(s * t, 1.45, yt + 0.06), v(0, -1.1, y + R + 0.02), 0.2, W('#6f3a31'), { h: 0.12 });
    } // jurai atap
  // muka dinding berlubang pintu: mulutnya sungguh menjorok 3,4 m, gelap makin ke dalam, pintu kaca di ujungnya
  {
    const o = 2.45,
      h = 3.2,
      dl = 3.4,
      A = f.titik(0),
      B = f.titik(f.L),
      sg = Math.sign((B[1] - A[1]) * f.N[0] - (B[0] - A[0]) * f.N[2]),
      T = (a, b, l) => D.bidang('tembok', a, b, C('#cfc8b8'), { gelap: l }),
      dg = 0.13;
    for (const [a, b] of [
      [0, c - o],
      [c + o, f.L],
    ])
      D.dinding([f.titik(a), f.titik(b)], 0, h, KREM, { tutup: false, sisi: sg });
    D.dinding([A, B], h, NA, KREM, { tutup: false, sisi: sg });
    for (const s of [-1, 1])
      T([v(s * o, 0, 0.1), v(s * o, 0, h), v(s * o, -dl, h), v(s * o, -dl, 0.1)], N(-s, 0, 0), [0.62, 0.6, dg, dg]);
    T([v(-o, 0, h), v(o, 0, h), v(o, -dl, h), v(-o, -dl, h)], [0, -1, 0], [0.4, 0.4, 0.08, 0.08]);
    T([v(-o, 0, 0.135), v(o, 0, 0.135), v(o, -dl, 0.135), v(-o, -dl, 0.135)], [0, 1, 0], [0.62, 0.62, 0.16, 0.16]);
    const q = (a, b, u, w, k, d = 0) =>
      D.bidang(
        'hias',
        /* tanpa noda kaki tembok */ [v(a, d - dl, u), v(b, d - dl, u), v(b, d - dl, w), v(a, d - dl, w)],
        f.N,
        C(k),
      );
    q(-o, o, 0.1, h, '#1b1a19');
    if (!hp) {
      for (let i = 0; i < 4; i++) {
        const a = -1.9 + i * 0.96;
        q(a, a + 0.88, 0.2, 2.35, '#0d0d0c', 0.03);
        q(a + 0.06, a + 0.1, 0.9, 1.35, '#4a4a47', 0.06);
      }
      q(-1.95, 1.95, 2.38, 2.46, '#35322e', 0.05);
      q(0.35, 0.95, 2.62, 2.8, '#6f7470', 0.06);
    }
  }
  // jendela kaca susu berkisi hitam: lajur tepi dan baris bawahnya lebih sempit; diapit bidang jingga, di atasnya lis jingga bertopi krem
  {
    const X0 = [-1.94, -1.5, -0.75, 0, 0.75, 1.5, 1.94],
      Y0 = [4.29, 4.67, 5.4, 6.13, 6.87],
      kis = '#23292b',
      o = 2.47;
    for (const s of [-1, 1]) f.kotak(c + s * o - 0.49, c + s * o + 0.49, 4.18, 7.03, 0.16, W('#d9822c'));
    f.kotak(c - 3.48, c + 3.48, 7.03, 7.45, 0.62, W('#d8945c'));
    f.kotak(c - 3.56, c + 3.56, 7.45, 7.58, 0.7, W('#e9dcc6'));
    if (!hp) f(c - 3.08, c + 3.08, 6.82, 7.03, '#8a5a2c', { maju: 0.175 }); // bayang di bawah lis
    if (hp) F.jendela(f, c - 1.94, c + 1.94, 4.29, 6.87, { kusen: kis, kaca: '#a9b9be' });
    else {
      f(c - 1.98, c + 1.98, 4.18, 6.98, '#1a1e20', { maju: 0.03 });
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 4; j++) {
          const q = undi(i, j, 5);
          f(c + X0[i], c + X0[i + 1], Y0[j], Y0[j + 1], q > 0.8 ? '#93a5ac' : '#c3ced0', {
            b: 'kaca',
            maju: 0.045,
            k: 0.62 + 0.34 * q,
          });
        }
      for (const [i, x] of X0.entries())
        f.kotak(c + x - 0.033, c + x + 0.033, i % 3 ? 4.67 : 4.22, 6.94, 0.08, kis, { b: 'hias', mulai: 0.04 });
      for (const h of Y0) f.kotak(c - 1.98, c + 1.98, h - 0.033, h + 0.033, 0.1, kis, { b: 'hias', mulai: 0.04 });
      f.kotak(c - 2.05, c + 2.05, 4.08, 4.2, 0.2, '#b8b2a4');
    }
  }
  // huruf timbul putih perak: tepi abu supaya tebalnya terbaca dari halaman, lampu sorot gelap memanjang di kakinya
  F.tulis(
    f,
    c - 2.5,
    c + 3.3,
    7.64,
    8.4,
    (g, w, h) => {
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = `700 ${(h * 0.84) | 0}px "Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif`;
      g.lineJoin = 'round';
      g.lineWidth = h * 0.07;
      for (const [k, x] of [
        ['#6f7475', 5],
        ['#c2c7c6', 1],
      ]) {
        g.fillStyle = g.strokeStyle = k;
        if (x > 1) g.strokeText('Telkom University', x, h * 0.56 + 3, w - 10);
        g.fillText('Telkom University', x, h * 0.53, w - 10);
      }
    },
    { maju: 0.56, titik: 150 },
  );
  // lambang di kiri tulisan: dua bilah perak berkait dengan aksen merah pudar (bentuk persisnya tidak terbaca di foto)
  if (!hp) {
    const X = c - 3.02;
    for (const [a, b, u, w, k, m] of [
      [0, 0.13, 7.76, 8.28, '#cdd1d0', 0.55],
      [0.13, 0.4, 7.76, 7.9, '#c3c7c6', 0.55],
      [0.29, 0.4, 7.9, 8.12, '#d4d7d6', 0.55],
      [0.17, 0.25, 7.97, 8.2, '#b08f8a', 0.56],
    ])
      f(X + a, X + b, u, w, k, { maju: m });
    f.kotak(c - 1.35, c + 1.25, 7.58, 7.68, 0.12, '#33363a', { mulai: 0.58 });
  }
  // huruf H merah berkait
  {
    const a = c + 4.75,
      b = 5.95,
      W0 = W('#6f2521'),
      k = (p, q, r, s) => f.kotak(a + p, a + q, b + r, b + s, 0.1, W0);
    for (const s of [-1, 1]) {
      k(s * 0.3 - 0.11, s * 0.3 + 0.11, 0, 1.12);
      for (const h of [0, 0.98]) k(s * 0.3 - 0.23, s * 0.3 + 0.23, h, h + 0.14);
    }
    k(-0.2, 0.2, 0.48, 0.64);
  }
  f.kotak(c - 1.5, c + 1.5, 0.1, 0.52, 0.4, '#d9d4c6', { mulai: 2.2 }); // tembok rendah krem di muka pintu

  // ---------- teras masuk: empat tiang kuning di tiap sisi berjarak 3 m, di atasnya pergola beton tipis, jalan beton, tembok bak melengkung putih ----------
  const DP = [0.7, 3.6, 6.5, 9.45];
  f.kotak(c - 3.75, c + 3.75, -0.1, 0.14, 9.72, '#8f8b82');
  for (const s of [-1, 1]) {
    for (const d of DP) {
      const [x, z] = f.titik(c + s * 3.4, d);
      D.kotak(x, z, 0.24, 0.4, 0, 3.16, u, W(KUNING), { atap: false });
      if (!hp) D.kotak(x, z, 0.27, 0.43, 0.1, 0.24, u, W('#8d6420'), { atap: false });
    } // kaki tiang kotor
    const T = [
      [2.35, 1.2],
      [2.4, 3],
      [2.62, 4.8],
      [2.95, 6.1],
      [3.25, 6.9],
    ].filter((_, i) => !hp || i % 2 === 0);
    for (let i = 1; i < T.length; i++) {
      const [a, d] = T[i - 1],
        [b, q] = T[i];
      D.balok(v(s * a, d, 0.3), v(s * b, q, 0.3), 0.16, '#dcd7ca', { h: 0.5 });
      D.bidang(
        'tembok',
        [v(s * a, d, 0.46), v(s * b, q, 0.46), v(s * 3.3, q, 0.46), v(s * 3.3, d, 0.46)],
        [0, 1, 0],
        C('#3a3026'),
      );
    }
    if (!hp) f.kotak(c + s * 3.4 - 0.08, c + s * 3.4 + 0.08, 0, 0.5, 5.7, '#cfc9bb', { mulai: 1.2 });
  }
  // pergola: balok memanjang di atas tiang, rusuk searah jalan masuk, pelat tipis di atasnya, dan bilah tipis yang menggantung lebih lebar di mulutnya
  {
    const B = '#b9b2a1',
      a = 4.35,
      k = hp ? 3 : 9;
    for (const s of [-1, 1]) f.kotak(c + s * 3.4 - 0.13, c + s * 3.4 + 0.13, 3.16, 3.36, 9.8, B);
    f.kotak(c - a, c + a, 3.46, 3.53, 9.7, '#a8a190');
    D.bidang(
      'tembok',
      [v(-a, 0.02, 3.455), v(a, 0.02, 3.455), v(a, 9.7, 3.455), v(-a, 9.7, 3.455)],
      [0, -1, 0],
      C('#bdb6a6'),
    );
    for (let i = 0; i < k; i++) {
      const x = (i / (k - 1) - 0.5) * 2 * (a - 0.15);
      f.kotak(c + x - 0.04, c + x + 0.04, 3.36, 3.46, 9.9 + (hp ? 0 : 0.3 * undi(i, 3)), B);
    }
    f.kotak(c - a + 0.1, c + a - 0.1, 3.22, 3.34, 0.13, '#cbc4b3', { mulai: 9.3 });
    if (!hp) {
      for (let i = 0; i < 6; i++)
        f.kotak(c - a + 0.1, c + a - 0.1, 3.28, 3.35, 0.08, '#b9b2a2', { mulai: 0.8 + i * 1.45 });
      for (let i = 0; i < 3; i++) {
        const q = undi(i, 12),
          g = undi(i, 13);
        D.balok(
          v(-a - 0.1 - 0.35 * q, 9.55 + i * 0.2, 3.57 + 0.05 * g),
          v(a + 0.1 + 0.35 * g, 9.55 + i * 0.2, 3.57 + 0.05 * q),
          0.08,
          '#a39c8c',
          { h: 0.045 },
        );
      }
      f.kotak(c - 4.75, c - 3.5, 3.24, 3.42, 0.3, W(KUNING), { mulai: 6.4 });
    }
  }
  // lentera batu di kaki tiang depan, tong hijau, kerucut di mulut jalan masuk, dan dua tiang putih di tepi halaman
  for (const s of [-1, 1]) {
    const [x, z] = f.titik(c + s * 4.25, 8.9);
    D.kotak(x, z, 0.34, 0.34, 0, 0.7, u, '#4d5250');
    D.kotak(x, z, 0.5, 0.5, 0.7, 0.78, u, '#5d625f');
    D.kotak(x, z, 0.28, 0.28, 0.78, 1.04, u, '#c9c5b4', { atap: false });
    D.kotak(x, z, 0.56, 0.56, 1.04, 1.14, u, '#454a48');
  }
  F.tong(...f.titik(c - 2.75, 8), '#2f5b45');
  for (const s of [-1.5, 0.7]) {
    const [x, z] = f.titik(c + s, 10.7);
    D.kotak(x, z, 0.4, 0.4, 0, 0.05, s, '#a8361f');
    D.tabung(x, z, 0.17, 0.05, 0.92, W('#d8402a'), { n: hp ? 5 : 10, r1: 0.035, tutup: false });
  }
  for (const z of [228.2, 232.4]) {
    D.tabung(-732.6, z, 0.055, 0, 2.25, '#e3e3de', { n, tutup: false });
    if (!hp) D.tabung(-732.6, z, 0.075, 0.5, 0.56, '#c4c5c0', { n: 6 });
  }

  // ---------- suji besar di kiri kanan pintu masuk: batang bercabang, di ujungnya roset daun pita gelap; yang kanan setinggi 7 m (foto 154
  // sampai 157) ----------
  for (const [no, [x, z, h, r, n]] of [
    [-740.3, 209.9, 6.9, 1.85, 52],
    [-740.2, 228.7, 5, 0.8, 10],
  ].entries()) {
    const U = (i, k) => undi(i, k, no + 3),
      jn = hp ? 7 : 20;
    for (let i = 0; i < (hp ? Math.ceil(n * 0.2) : n); i++) {
      const a = i * 2.4 + no,
        q = ((i + 0.4) / (hp ? n * 0.2 : n)) ** 0.72 * r,
        rapat = 0.5 + (0.5 * q) / r,
        /* tengah tajuk lebih rapat dan gelap */ y = h * (0.36 + 0.56 * U(i, 1)) + (r - q) * 0.35,
        X = x + Math.cos(a) * q,
        Z = z + Math.sin(a) * q;
      if (i < (hp ? 2 : 9))
        D.balok([x + Math.cos(a) * q * 0.15, 0, z + Math.sin(a) * q * 0.15], [X, y, Z], 0.11, '#6b6253');
      for (let j = 0; j < jn; j++) {
        const b = j * 2.4 + i,
          m = 0.62 + 0.4 * U(j, i),
          e = -1.15 + 2 * ((j + 0.5) / jn),
          w = hp ? 0.19 : 0.08,
          P = (t, s, dr) => {
            const l = m * t,
              he = Math.cos(e) * l;
            return [
              X + Math.cos(b) * he - Math.sin(b) * w * s,
              y + Math.sin(e) * l - dr * m,
              Z + Math.sin(b) * he + Math.cos(b) * w * s,
            ];
          },
          k = rapat * (0.5 + 0.75 * (j / jn) * (0.7 + 0.5 * U(j, i + 9)));
        D.bidang(
          'tenda',
          [P(0, -1, 0), P(0, 1, 0), P(0.62, 1, 0.1), P(0.62, -1, 0.1)],
          [Math.cos(b) * 0.3, 1, Math.sin(b) * 0.3],
          C('#304330', k),
        );
        if (!hp)
          D.bidang(
            'tenda',
            [P(0.62, -1, 0.1), P(0.62, 1, 0.1), P(1.05, 0, 0.5)],
            [Math.cos(b) * 0.6, 1, Math.sin(b) * 0.6],
            C('#3a5036', k),
          );
      }
    }
  }
}
