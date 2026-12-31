// Bangunan di sekitar GKU selain GKU sendiri: gelanggang olahraga dengan deret jajanan, Gedung L, selasar beratap, papan, dan pagar.
// Dicocokkan dengan foto 360 dari atap mobil (30 Desember 2026: foto 198 sampai 300 dan 430 sampai 462). Letak kios, payung, dan papan
// ditaksir dari foto, ketelitiannya sekitar 2 m.
import { MERAH } from './gku-badan.js';
import { undi } from '../perkakas/fasad.js';
import { diJalan } from '../perkakas/simpang.js';
const kot = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ],
  PI = Math.PI;
export const GELANGGANG = kot(-257, -5, -215, 31),
  GELANGGANG2 = kot(-279, -5, -257, 31),
  GEDUNGL = [
    [-468, 104],
    [-460, 96],
    [-438, 96],
    [-438, 146],
    [-444, 152],
    [-470, 152],
    [-470, 142],
    [-468, 140],
  ];
// jalur beratap: [titik, sisi tiang, gaya]. sisi 1 = di kiri orang yang berjalan ke selatan (asrama), -1 = seberangnya
export const SELASAR = [
  [
    [-276.7, 62],
    [-276.7, 114],
  ],
  [
    [-276.7, 122],
    [-276.4, 150],
    [-273.4, 176],
  ],
  [
    [-283, 46],
    [-344, 50],
    [-354, 49.6],
    [-366, 53],
    [-376, 60.6],
    [-383, 69],
    [-392, 71.4],
    [-420, 72.6],
    [-448, 73.8],
    [-490, 76.4],
  ],
  [
    [-280, 192.6],
    [-338, 193.2],
    [-422, 194.2],
  ],
  [
    [-282.6, 45],
    [-280.4, 34.2],
    [-238, 34.2],
  ],
  [
    [-427.8, 150],
    [-425.9, 157.4],
    [-423.8, 164.4],
    [-421.5, 171.6],
    [-420.4, 176.4],
  ],
];
const GAYA = [
  [-1, 0],
  [-1, 0],
  [1, 1],
  [-1, 0],
  [-1, 1],
  [1, 0],
];
export const TEDUH = [
    [-396, 69.4, 17, -0.05],
    [-461, 72.4, 18, -0.06],
  ],
  PANCURAN = [-364.5, 60.8];

// atap seng satu lereng di atas sebaris tiang: tiang di belakang dengan lengan miring, atapnya naik ke arah jalan
function selasar(D, K, p, sisi, gaya) {
  const { C, ringkas: hp } = K,
    W = gaya ? '#c9ccca' : '#34414f',
    ATAP = '#6b706f',
    BAWAH = '#15191b';
  let sisa = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const [A, B] = [p[i], p[i + 1]],
      L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      q = (u, e, y) => [A[0] + t[0] * u - t[1] * e * sisi, y, A[1] + t[1] * u + t[0] * e * sisi],
      a = -0.5,
      b = L + 0.5;
    for (const [e0, y0, e1, y1] of hp
      ? [[1.6, 2.5, -1.7, 3.05]]
      : [
          [1.6, 2.5, -0.2, 2.92],
          [-0.2, 2.92, -1.7, 3.05],
        ]) {
      D.bidang('seng', [q(a, e0, y0), q(b, e0, y0), q(b, e1, y1), q(a, e1, y1)], [0, 1, 0], C(ATAP));
      D.bidang(
        'seng',
        [q(a, e0, y0 - 0.04), q(b, e0, y0 - 0.04), q(b, e1, y1 - 0.04), q(a, e1, y1 - 0.04)],
        [0, -1, 0],
        C(BAWAH),
      );
    }
    for (const [e, y] of [[1.6, 2.46], [-1.7, 3.01], ...(hp ? [] : [[-0.2, 2.84]])])
      D.balok(q(a, e, y), q(b, e, y), 0.06, '#3c4245', { h: 0.1 });
    for (; sisa < L; sisa += 4) {
      const u = sisa,
        k = q(u, 0.95, 0);
      if (diJalan(k[0], k[2], 0.3)) continue;
      D.balok(k, q(u, 0.95, 2.6), 0.13, W);
      D.balok(q(u, 0.95, 1.95), q(u, -1.2, 2.9), 0.09, W);
      D.kotak(k[0], k[2], 0.5, 0.5, 0, 0.38, Math.atan2(t[1], t[0]), gaya ? '#77787a' : '#b9b8b2');
    }
    sisa -= L;
  }
}

export async function luar(T, K, D, F, A) {
  const { C, ringkas: hp } = K;
  for (const [i, q] of SELASAR.entries()) {
    await K.jeda();
    selasar(D, K, q, ...GAYA[i]);
  }
  // atap lengkung yang menyeberangi jalan samping ke pintu selatan GKU; tiangnya di luar badan jalan
  await K.jeda();
  {
    const n = hp ? 3 : 6,
      q = i => {
        const t = (i / n) * 2 - 1;
        return [150.6 + t * 1.8, 3.95 - 0.55 * t * t];
      };
    for (let i = 0; i < n; i++) {
      const [z, y] = q(i),
        [Z, Y] = q(i + 1);
      for (const s of [1, -1])
        D.bidang(
          'seng',
          [
            [-428.6, y - (s < 0) * 0.04, z],
            [-412.6, y - (s < 0) * 0.04, z],
            [-412.6, Y - (s < 0) * 0.04, Z],
            [-428.6, Y - (s < 0) * 0.04, Z],
          ],
          [0, s, (z + Z - 301.2) * s * 0.3],
          C(s > 0 ? '#6b706f' : '#15191b'),
        );
    }
    for (const x of [-427.8, -419.2, -413.4])
      if (!diJalan(x, 150.6, 0.3))
        for (const z of [149, 152.2]) {
          D.balok([x, 0, z], [x, 3.45, z], 0.13, '#2b3a55');
          D.kotak(x, z, 0.45, 0.45, 0, 0.3, 0, '#b9b8b2');
        }
    for (const z of [148.8, 152.4]) D.balok([-428.6, 3.4, z], [-412.6, 3.4, z], 0.08, '#2b3a55', { h: 0.16 });
  }
  // tempat duduk di samping selasar: atap terang, lantai hijau, meja panjang, kios merah
  for (const [x, z, w, r] of TEDUH) {
    await K.jeda();
    const p = D.sudut(x, z, w, 6.4, r);
    D.kotak(x, z, w, 6.4, 0, 0.12, r, '#2c6a50');
    D.limas(p, 3.05, 1, '#d9d8d2', { b: 'seng', lebih: 0.3, pelana: true, ujung: '#5a5e60', bawah: '#45494b' });
    for (let i = 0; i <= 4; i++)
      for (const e of [-1, 1]) {
        const u = -w / 2 + 0.3 + ((w - 0.6) * i) / 4,
          X = x + u * Math.cos(r) - e * 2.9 * Math.sin(r),
          Z = z + u * Math.sin(r) + e * 2.9 * Math.cos(r);
        D.balok([X, 0, Z], [X, 3.05, Z], 0.12, i % 2 ? '#8f2f2b' : '#c9ccca');
      }
    for (let i = 0; i < (hp ? 4 : 10); i++) {
      const u = -w / 2 + 2.2 + (i % (hp ? 4 : 5)) * (hp ? 3.4 : 2.9),
        e = i > 4 ? 1.3 : -1.3;
      A.meja(x + u * Math.cos(r) - e * Math.sin(r), z + u * Math.sin(r) + e * Math.cos(r), r, '#5d625f');
    }
  }
  {
    const [x, z, w, r] = TEDUH[0],
      X = x - w / 2 - 1.6;
    D.kotak(X, z - 1, 2.6, 3.4, 0, 2.5, r, '#7d2c26');
    D.kotak(X, z - 1, 2.2, 3.5, 0.9, 2, r, '#c78a4a');
  }

  // ---------- gelanggang olahraga: tiga atap pelana baja yang ujungnya terbuka, lis merah terang, dinding bawah putih bergaris merah
  await K.jeda();
  {
    const Z0 = -5,
      Z1 = 31,
      zd = Z1 + 3.4,
      PUTIH = '#dfe0dd';
    for (const [x0, x1, y, naik] of [
      [-279, -257, 6.4, 3.4],
      [-257, -236, 7.2, 3.6],
      [-236, -215, 6.4, 3.4],
    ]) {
      await K.jeda();
      const xm = (x0 + x1) / 2,
        a = x0 - 0.8,
        b = x1 + 0.8,
        yt = y + naik;
      for (const [p, s] of [
        [a, -1],
        [b, 1],
      ]) {
        const q = (z, e) => [
          [p, y + e, z],
          [xm, yt + e, z],
        ];
        D.bidang('seng', [q(Z0 - 1, 0)[0], q(Z0 - 1, 0)[1], q(zd, 0)[1], q(zd, 0)[0]], [s * 0.3, 1, 0], C('#74746f'));
        D.bidang(
          'seng',
          [q(Z0 - 1, -0.12)[0], q(Z0 - 1, -0.12)[1], q(zd, -0.12)[1], q(zd, -0.12)[0]],
          [-s * 0.3, -1, 0],
          C('#4d565e'),
        );
        for (const z of [Z0 - 1, zd]) D.balok([p, y - 0.05, z], [xm, yt - 0.05, z], 0.16, MERAH, { h: 0.55 });
        if (!hp) {
          for (let k = 1; k < 7; k++) {
            const m = k / 7,
              X = p + (xm - p) * m,
              Y = y + naik * m - 0.28;
            D.balok([X, Y, Z0], [X, Y, zd], 0.1, '#6d767d', { h: 0.16 });
          }
          for (const z of [Z1 - 6, Z1, Z1 + 2.6])
            D.balok([p, y - 0.4, z], [xm, yt - 0.4, z], 0.16, '#8b9297', { h: 0.3 });
        }
      }
      D.balok([a, y, Z0], [a, y, zd], 0.2, '#a9acaa', { h: 0.24 });
      D.balok([b, y, Z0], [b, y, zd], 0.2, '#a9acaa', { h: 0.24 });
      for (const X of [x0 + 0.2, x1 - 0.2])
        for (const z of [Z1 + 2.8, Z0]) D.balok([X, 0, z], [X, y, z], 0.24, '#d5d7d5');
    }
    D.dinding(kot(-279, Z0, -215, Z1), 0, 3.4, PUTIH);
    D.dinding(kot(-279, Z0, -215, Z1), 3.4, 5.6, '#b3b5b2', { b: hp ? 'tembok' : 'seng' });
    D.dinding(kot(-279, Z0, -215, Z1), 3.4, 5.6, '#8a8c8a', { dalam: true });
    D.plat(kot(-279, Z0, -215, Z1), 0.1, '#7a6f60');
    for (const f of F.sisi(kot(-279, Z0, -215, Z1))) {
      f(0, f.L, 3.05, 3.4, MERAH, { maju: 0.05 });
      f(0, f.L, 0, 0.35, '#7d7f7e', { maju: 0.05 });
      for (let u = 4; u < f.L - 1; u += 5.2) f(u, u + 0.26, 0.35, 3.05, MERAH, { maju: 0.04 });
    }
    const f = F.depan([-279, Z1], [-215, Z1]);
    f(17, 20.4, 0.2, 2.9, '#9aa0a3', { b: hp ? 'hias' : 'bilah', maju: 0.06 });
    f(50, 53, 0.2, 2.7, '#8d9396', { b: hp ? 'hias' : 'bilah', maju: 0.06 });
    // kantor rendah di depan pelana tengah: jendela berjajar, lis merah
    await K.jeda();
    const g = F.depan([-256, 33.2], [-239, 33.2]);
    D.dinding(kot(-256, Z1 - 0.1, -239, 33.2), 0, 3, '#6f7274');
    D.limas(kot(-256, Z1 - 0.1, -239, 33.4), 3, 0.3, '#a0463c', { b: 'genteng', lebih: 0.3 });
    for (let i = 0; i < 6; i++)
      if (i % 3 !== 2)
        F.jendela(g, 0.5 + i * 2.75, 2.9 + i * 2.75, 1.05, 2.3, { bagi: 4, kusen: '#e4e4e0', maju: 0.06 });
      else {
        g(0.3 + i * 2.75, 2.9 + i * 2.75, 0, 2.7, MERAH, { maju: 0.05 });
        F.pintu(g, 1.6 + i * 2.75, { lebar: 1.9, bingkai: '#e4e4e0', maju: 0.08 });
      }
    // kanopi U-Street Food: atap seng gelap di tiang putih, gerobak warna-warni, payung, papan nama
    await K.jeda();
    const x0 = -237,
      x1 = -211.5;
    for (const s of [1, -1])
      D.bidang(
        'seng',
        [
          [x0, 3.1 - (s < 0) * 0.05, 30.9],
          [x1, 3.1 - (s < 0) * 0.05, 30.9],
          [x1, 3.75 - (s < 0) * 0.05, 35.6],
          [x0, 3.75 - (s < 0) * 0.05, 35.6],
        ],
        [0, s, 0],
        C(s > 0 ? '#8d8f8b' : '#33383c'),
      );
    for (let i = 0; i <= 6; i++) {
      const X = x0 + 0.3 + ((x1 - x0 - 0.6) * i) / 6;
      D.balok([X, 0, 34.4], [X, 3.5, 34.4], 0.13, '#d5d7d4');
      D.balok([X, 3.1, 31.2], [X, 3.62, 35.4], 0.1, '#6e757a');
      D.balok([X, 2.6, 34.4], [X, 3.3, 32.6], 0.08, '#d5d7d4');
    }
    const W = ['#d9a328', '#c96a2c', '#3f8fb0', '#8e2f36', '#d9b83a', '#5a4a3c', '#d9a328', '#c9b13f'];
    for (let i = 0; i < 8; i++) {
      const X = x0 + 2 + i * 3.05,
        h = i % 3 === 1 ? 1.15 : 2;
      D.kotak(X, 32.7, 2.3, 1.5, 0.25, h, 0, W[i]);
      D.kotak(X, 32.7, 2.34, 1.54, 0.75, 0.95, 0, '#e3ddcd');
      if (h < 1.5) {
        D.kotak(X, 32.7, 2.5, 1.8, 2.15, 2.3, 0, W[(i + 3) % 8], { bawah: true });
        for (const e of [-1.1, 1.1]) D.balok([X + e, 1.1, 32.1], [X + e, 2.15, 32.1], 0.05, '#6c6f70');
      } else D.kotak(X, 32.7, 1.7, 1.6, 1.15, 1.75, 0, '#39352f');
    }
    const u = F.depan([-229, 35.6], [-222, 35.6]);
    F.papan(u, 0, 6.6, 2.75, 4.05, (c, w, h) => {
      c.fillStyle = '#e9e9e4';
      c.fillRect(0, 0, w, h);
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      c.font = `800 ${(h * 0.56) | 0}px "Trebuchet MS", Arial`;
      c.fillStyle = '#a3302c';
      c.fillText('U', w * 0.06, h * 0.5);
      c.fillStyle = '#3c4144';
      c.fillText('Street', w * 0.2, h * 0.5, w * 0.4);
      c.fillStyle = '#c2452f';
      c.fillText('food', w * 0.62, h * 0.5, w * 0.32);
    });
    for (const [i, X] of [-235.4, -230.2, -225.6, -220.6, -215.4].entries())
      if (!diJalan(X, 36, 0.2)) F.payung(X, 36, { warna: i ? '#c9ccd0' : '#6d7175', r: 1.35, kursi: !hp || i % 2 });
    for (const [X, w] of [
      [-238.6, '#b8322b'],
      [-239.6, '#c9a23a'],
      [-240.5, '#3f6f4a'],
    ])
      F.tong(X, 35.9, w);
    {
      const a = kot(-213.6, 34.8, -209.6, 37);
      D.dinding(a, 0, 0.5, '#a9a79d');
      D.bibir(a, 0.5, 0.58, 0.3, '#bdbab0');
      D.plat(a, 0.44, '#3d3222', { b: 'rumput' });
    } // bak tanaman beton di sudut jalan
    // papan larangan parkir dan mobil pemadam yang selalu parkir di bahu jalan
    F.papan(F.depan([-250.6, 36.1], [-249.2, 36.1]), 0, 1.4, 0.8, 1.7, {
      teks: ['DILARANG', 'PARKIR', 'DISINI'],
      latar: '#e4e4df',
      warna: '#26282a',
    });
    for (const X of [-250.5, -249.3]) D.balok([X, 0, 36.1], [X, 0.85, 36.1], 0.05, '#222');
    pemadam(D, K, -260.8, 34.6);
    for (const [X, Z] of [
      [-266.6, 33],
      [-263.9, 33],
      [-266.6, 36],
      [-263.9, 36],
    ])
      D.balok([X, 0, Z], [X, Z > 34 ? 2.5 : 2.2, Z], 0.1, '#a8452f');
    D.kotak(-265.2, 34.5, 3.4, 3.7, 2.4, 2.48, 0, '#4a4f52', { b: 'seng', bawah: true });
  }

  // ---------- Gedung L: empat lantai putih bertiang merah, tritisan genteng di tiap lantai, atap lengkung gelap di atas ruang besarnya
  await K.jeda();
  {
    const p = GEDUNGL,
      TL = 3.4,
      H = 4 * TL;
    D.dinding(p, 0, H, '#d9d4c8');
    for (const [i, f] of F.sisi(p).entries()) {
      await K.jeda();
      const n = Math.max(1, Math.round(f.L / 4.4)),
        w = f.L / n;
      for (let k = 0; k <= n; k++) {
        const u = Math.min(f.L - 0.2, Math.max(0.2, k * w));
        f.kotak(u - 0.2, u + 0.2, 0, H, 0.3, MERAH);
      }
      for (let j = 0; j < 4; j++) {
        const y = j * TL;
        for (let k = 0; k < n; k++) {
          const u = k * w;
          if (f.L < 6) continue;
          if (!j && f.N[2] < -0.5) {
            F.dindingkaca(f, u + 0.5, u + w - 0.5, 0.15, 2.5, { kolom: 3, baris: 1, rangka: '#b9b4a8' });
            continue;
          }
          F.jendela(f, u + 0.7, u + w - 0.7, y + 1.1, y + 2.4, { bagi: 3, kusen: '#4a3530' });
          if (undi(u, y, i) < 0.35) F.ac(f, u + 1, y + 0.25);
        }
        if (j < 3) F.tritis(f, -0.6, f.L + 0.6, y + TL - 0.55, { dalam: 1.3, naik: 0.5, warna: '#7a4a3c', lis: MERAH });
      }
    }
    const o = D.geser(p, 1.5),
      pusat = [-453.5, 124],
      r = p.map(q => [pusat[0] + (q[0] - pusat[0]) * 0.52, pusat[1] + (q[1] - pusat[1]) * 0.72]);
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length,
        m = [(o[i][0] + o[j][0]) / 2 - pusat[0], (o[i][1] + o[j][1]) / 2 - pusat[1]];
      D.bidang(
        'genteng',
        [
          [o[i][0], H - 0.2, o[i][1]],
          [o[j][0], H - 0.2, o[j][1]],
          [r[j][0], H + 3, r[j][1]],
          [r[i][0], H + 3, r[i][1]],
        ],
        [m[0], 14, m[1]],
        C('#8f4a3c'),
      );
    }
    D.dinding(o, H - 0.5, H - 0.2, MERAH);
    D.plat(o, H - 0.5, '#a49a8c', { turun: true });
    D.plat(r, H + 3, '#8f4438', { b: 'genteng' });
    const a = await import('../perkakas/gedung.js');
    a.atapLengkung(D, K, kot(-461, 104, -444, 123), H + 3, 2.2, {
      warna: '#3a3836',
      tepi: '#54504c',
      lebih: 0.3,
      tebal: 0.3,
    });
    D.bibir(kot(-459, 129, -447, 139), H + 2.9, H + 3.5, 0.5, '#8a4b40');
    D.plat(kot(-458.5, 129.5, -447.5, 138.5), H + 3.05, '#23211f');
    // teras seng di depan toko, sudut dekat jalan
    const f = F.depan([-438, 96], [-460, 96]);
    F.kanopi(f, 0, 7, 2.6, 4, { tebal: 0.12, warna: '#d9d6cc', bawah: '#8b8a84', n: 3, t: 0.14 });
    F.tulis(
      f,
      0.6,
      6,
      3.3,
      4.6,
      (c, w, h) => {
        ['#c23b30', '#e0a52e', '#e9e9e4', '#2f64a8'].forEach((q, i) => {
          c.fillStyle = q;
          c.fillRect(0, (h * i) / 4, w, h / 4 + 1);
        });
      },
      { maju: 0.35 },
    );
  }

  // ---------- halaman barat GKU dan sepanjang jalan asrama
  await K.jeda();
  for (const [x, z] of [
    [-363.5, 88.6],
    [-359.6, 89.8],
    [-355.6, 88.4],
    [-351.6, 89.8],
    [-361.4, 85.4],
    [-356.6, 84.8],
  ]) {
    F.payung(x, z, { warna: '#3f9cb8', r: 1.6, kursi: false });
    A.meja(x, z, 0.3, '#7a4a34');
  }
  {
    const X = -389.4,
      Z = 83;
    D.balok([X, 0, Z], [X, 5, Z], 0.16, '#d9dad7');
    D.balok([X + 0.9, 0, Z + 0.5], [X + 0.9, 4.4, Z + 0.5], 0.12, '#d9dad7');
    D.balok([X, 4.2, Z], [X + 1.6, 3.9, Z + 0.7], 0.09, '#d9dad7');
    const g = F.depan([X + 1.6, Z + 0.2], [X + 0.1, Z + 0.2]),
      O = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => (i * PI) / 6),
      c = [X + 0.85, 4.7, Z + 0.2];
    for (const s of [-1, 1]) {
      D.bidang(
        'tembok',
        O.map(a => [c[0] + Math.cos(a) * 0.8, c[1] + Math.sin(a) * 0.8, c[2] + s * 0.1]),
        [0, 0, s],
        C('#dcdcd6'),
      );
      D.bidang(
        'tembok',
        O.map(a => [c[0] + Math.cos(a) * 0.66, c[1] + Math.sin(a) * 0.66, c[2] + s * 0.11]),
        [0, 0, s],
        C('#3a3c3d'),
      );
    }
    F.tulis(g, 0.25, 1.25, 4.5, 4.9, { teks: ['Tel-U', 'COFFEE'], warna: '#e8e6df' }, { maju: 0.13 });
  }
  {
    const g = F.depan([-371.2, 90.6], [-372.8, 90.6]);
    for (const u of [0.25, 1.35]) g.kotak(u - 0.1, u + 0.1, 0, 3.2, 0.16, [0.62, 0.13, 0.03]);
    g.kotak(0, 1.6, 3.1, 5, 0.16, [0.62, 0.13, 0.03]);
    g.kotak(0.12, 1.48, 3.25, 4.9, 0.04, '#e4e6e0', { mulai: 0.16 });
    g(0.12, 1.48, 3.25, 3.6, '#2f7a55', { maju: 0.21 });
    g(0.5, 1.1, 3.75, 4.6, '#b98f6c', { maju: 0.21 });
  }
  F.rambu(-381.2, 83.4, -PI / 2, 'serong', { h: 2.3 });
  for (const z of [92.6]) D.kotak(-400.2, z, 1.1, 0.5, 0, 1.2, 0, '#a8412f');
  // papan peta kampus dan papan putih kosong di sudut barat daya, gardu kecil
  {
    const g = F.depan([-405.6, 92.2], [-408.8, 92.2]);
    for (const u of [0.8, 2.4]) g.kotak(u - 0.06, u + 0.06, 0, 2, 0.1, '#1f2122');
    F.papan(
      g,
      0,
      3.2,
      1.7,
      5,
      (c, w, h) => {
        c.fillStyle = '#cbbb9b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#9b8c72';
        c.lineWidth = 3;
        for (const L of [
          [0.2, 0.1, 0.5, 0.3, 0.45, 0.62, 0.75, 0.7],
          [0.5, 0.3, 0.8, 0.25, 0.75, 0.7],
          [0.15, 0.45, 0.45, 0.62],
        ]) {
          c.beginPath();
          for (let i = 0; i < L.length; i += 2) c.lineTo(L[i] * w, L[i + 1] * h);
          c.stroke();
        }
        c.fillStyle = '#a8694f';
        for (let i = 0; i < 26; i++) c.fillRect(w * (0.15 + 0.65 * undi(i, 1)), h * (0.1 + 0.58 * undi(i, 2)), 9, 6);
        c.fillStyle = '#8f836d';
        for (let i = 0; i < 18; i++) c.fillRect(w * (i % 2 ? 0.54 : 0.08), h * (0.76 + (i >> 1) * 0.024), w * 0.34, 2);
      },
      { titik: 40 },
    );
  }
  {
    const g = F.depan([-402.4, 92], [-404.2, 92]);
    F.papan(g, 0, 1.8, 0.9, 1.7, { teks: [' '], latar: '#dfe1de' });
    for (const u of [0.2, 1.6]) g.kotak(u - 0.04, u + 0.04, 0, 0.95, 0.06, '#6b5a44');
  }
  D.kotak(-411.6, 92.6, 0.9, 0.7, 0, 2, 0, '#8b9397');
  // tanggul rendah bata abu dan pancuran di tikungan depan Gedung D
  await K.jeda();
  {
    const [x, z] = PANCURAN;
    D.tabung(x, z, 2.1, 0, 0.55, '#77746c', { n: 16, tutup: false });
    D.tabung(x, z, 2.25, 0.55, 0.62, '#8d8a81', { n: 16 });
    D.tabung(x, z, 1.85, 0.63, 0.64, '#3a4a48', { n: 16 });
    D.tabung(x, z, 0.16, 0.6, 1.5, '#77746c', { n: 8, r1: 0.1 });
    D.tabung(x, z, 0.2, 1.4, 1.52, '#8d8a81', { n: 12, r1: 0.75 });
    for (const L of [
      [
        [-377, 70.4],
        [-372.6, 68.6],
        [-368.4, 65.4],
      ],
      [
        [-360.4, 58],
        [-357, 55.4],
        [-352, 53.6],
      ],
    ])
      for (let i = 1; i < L.length; i++) {
        const [a, b] = [L[i - 1], L[i]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        D.kotak(
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          l + 0.3,
          0.3,
          0,
          0.85,
          Math.atan2(b[1] - a[1], b[0] - a[0]),
          '#6d6b64',
        );
      }
  }
  // pagar kawat asrama di belakang selasar, dan pagar kawat di antara GKU dan parkiran
  await K.jeda();
  for (const L of [
    [
      [-287, 43.4],
      [-344, 47.2],
      [-352, 47],
    ],
    [
      [-406, 68.8],
      [-420, 69.4],
      [-448, 70.6],
      [-450.6, 70.8],
    ],
    [
      [-471, 72.2],
      [-490, 73.4],
    ],
    [
      [-208.6, 30.6],
      [-208.6, 8],
    ],
  ])
    F.pagarkawat(L, 1.8, { jarak: 3, warna: '#a9b0ac', kawat: '#8f9e94' });
  F.pagarkawat(
    [
      [-339.9, 92],
      [-339.9, 168],
    ],
    1.9,
    { jarak: 3, warna: '#8d938f' },
  );
  // pagar pipa putih parkiran motor, terbuka di dua mulutnya
  await K.jeda();
  for (const L of [
    [
      [-271.5, 55],
      [-260.5, 55],
    ],
    [
      [-255.5, 55],
      [-237.5, 55],
    ],
    [
      [-232.5, 55],
      [-208.5, 55],
    ],
    [
      [-208.5, 55],
      [-208.5, 196],
    ],
  ]) {
    const n = Math.ceil(Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]) / 6),
      q = i => [L[0][0] + ((L[1][0] - L[0][0]) * i) / n, L[0][1] + ((L[1][1] - L[0][1]) * i) / n];
    for (let i = 0; i < n; i++)
      if (!diJalan(...q(i), 0.4) && !diJalan(...q(i + 1), 0.4))
        F.pagarpipa([q(i), q(i + 1)], { h: 1, baris: 3, warna: '#e0e1dd' });
  }
  // rambu dan spanduk kain
  for (const [x, z] of [
    [-285, 49.6],
    [-331, 51.6],
  ])
    F.rambu(x, z, PI / 2, 'larangparkir');
  F.rambu(-257.2, 46.4, PI, 'serong', { h: 2.6 });
  F.rambu(-257.2, 47.8, PI, 'masuk', { h: 2.6 });
  {
    const g = F.depan([-306.6, 51.2], [-302.6, 51.2]);
    for (const u of [0, 2, 4]) D.balok(F.L3(g, u, -0.05, 0), F.L3(g, u, -0.05, 3.3), 0.08, '#8c7a55');
    F.tulis(
      g,
      0.05,
      3.95,
      1,
      3.25,
      (c, w, h) => {
        c.fillStyle = '#e6e4df';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#b3342e';
        c.fillRect(0, 0, w * 0.04, h);
        c.fillRect(w * 0.96, 0, w * 0.04, h);
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.font = `800 ${(h * 0.15) | 0}px Arial`;
        c.fillText('Jaga diri. Jaga sesama.', w * 0.08, h * 0.24, w * 0.72);
        c.fillStyle = '#35383a';
        c.fillText('#BaikBaikdiTelU', w * 0.08, h * 0.1, w * 0.6);
        for (let i = 0; i < 6; i++) {
          const X = w * (0.12 + (i % 3) * 0.28),
            Y = h * (0.46 + (i > 2) * 0.22);
          c.fillStyle = '#b3342e';
          c.beginPath();
          c.arc(X, Y, h * 0.065, 0, 7);
          c.fill();
          c.fillStyle = '#8b8d8c';
          for (let j = 0; j < 4; j++) c.fillRect(X + h * 0.1, Y - h * 0.05 + j * h * 0.03, w * 0.14, 2);
        }
        c.fillStyle = '#35383a';
        c.fillRect(w * 0.2, h * 0.87, w * 0.6, 5);
      },
      { maju: 0.02 },
    );
    D.bidang(
      'tembok',
      [F.L3(g, 0.05, -0.01, 1), F.L3(g, 3.95, -0.01, 1), F.L3(g, 3.95, -0.01, 3.25), F.L3(g, 0.05, -0.01, 3.25)],
      g.N.map(v => -v),
      C('#d5d2ca'),
    );
  }
  // palang roda merah putih di tepi pulau rumput lobi
  for (let i = 0; i < (hp ? 1 : 12); i++) {
    const n = hp ? 1 : 12;
    D.balok(
      [-392 + (25.6 * i) / n, 0.28, 169.6],
      [-392 + (25.6 * (i + 1)) / n, 0.28, 169.6],
      0.12,
      i % 2 ? '#dedcd3' : MERAH,
    );
  }
}

// mobil pemadam kecil, moncongnya ke arah jalan (+z)
function pemadam(D, K, x, z) {
  const M = [0.5, 0.035, 0.025],
    k = (dx, dz, w, l, y0, y1, c, o) => D.kotak(x + dx, z + dz, w, l, y0, y1, 0, c, o);
  k(0, -1, 2, 3.6, 0.75, 2.1, M);
  k(0, 1.7, 1.95, 1.7, 0.55, 1.35, M);
  D.bidang(
    'kaca',
    [
      [x - 0.85, 1.35, z + 2.5],
      [x + 0.85, 1.35, z + 2.5],
      [x + 0.78, 2.1, z + 2],
      [x - 0.78, 2.1, z + 2],
    ],
    [0, 0.4, 1],
    K.C('#1d2427'),
  );
  k(0, 1.4, 1.85, 1.2, 1.35, 2.15, M);
  for (const e of [-1, 1])
    D.muka([x + e * 0.94, z + 0.9], [x + e * 0.94, z + 1.9], 0, e)(0, 1, 1.4, 1.98, '#1d2427', { b: 'kaca' });
  k(0, 2.6, 2, 0.16, 0.45, 0.85, '#dedbd2');
  k(0, 1.4, 1.2, 0.3, 2.15, 2.3, '#b9302a');
  k(0, -1, 0.7, 3.2, 2.1, 2.25, '#c9ccca');
  for (const e of [-1, 1]) {
    const f = D.muka([x + e * 1.01, z - 2.6], [x + e * 1.01, z + 0.6], 0, e);
    f(0.2, 3, 1.15, 1.35, '#dedbd2');
    f(0.5, 1.5, 1.45, 1.95, '#a3a7a8');
  }
  if (!K.ringkas)
    for (const e of [-0.9, 0.9])
      for (const dz of [-1.6, 1.7])
        for (let i = 0; i < 1; i++) {
          const n = 10,
            P = Array.from({ length: n }, (_, q) => [
              x + e * 1.02,
              0.42 + Math.sin((q / n) * 2 * PI) * 0.42,
              z + dz + Math.cos((q / n) * 2 * PI) * 0.42,
            ]);
          D.bidang('tembok', P, [e, 0, 0], K.C('#1b1c1d'));
        }
  k(0, 0, 1.7, 4.6, 0.3, 0.75, '#2a2b2c');
}
