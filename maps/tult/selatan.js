// Sisi selatan kampus: gerbang depan dan lapangan rumput, gedung FIT, gedung "Creating the Future", perpustakaan, gerbang tengah,
// bundaran bertugu, jalan raya dengan deretan warung, sungai, kampung, dan apartemen yang belum jadi.
// Letak dan ukuran dari foto satelit, bentuk dan warna dari rekaman 20 Juli, 13 dan 18 Agustus, dan 14 September 2026.
// Yang masih perkiraan: tiap rumah di kampung, letak tepat dan tinggi apartemen, muka perpustakaan, dan letak tiap pohon dan mobil.
import { rinci } from './rinci.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, luarJalan, diJalan } from './simpang.js';
import { gedungPutih, atapLengkung } from './gedung.js';
import { motorParkir } from './motor.js';
const PI = Math.PI,
  kot = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ];
const FIT = [
  [-406, 416],
  [-417, 423],
  [-426, 434],
  [-431.6, 447],
  [-433, 461],
  [-429, 473],
  [-404, 496],
  [-376.6, 461],
  [-362, 457],
  [-341, 450.4],
  [-352, 428],
  [-366, 420],
  [-382.6, 436.6],
];
const CTF = [
    [-310, 487],
    [-296, 469],
    [-256, 501],
    [-268, 518],
  ],
  KOM = [
    [-277, 466],
    [-256, 447],
    [-238, 474],
    [-257, 495],
  ],
  PUSTAKA = [
    [-251, 402],
    [-243, 400],
    [-207, 424],
    [-225, 447],
    [-256, 431],
  ],
  FEB2 = [
    [-202, 367],
    [-178, 384],
    [-197, 416],
    [-222, 398],
  ];
const BUNDAR = [
    [-360.4, 561],
    [-283.6, 560],
    [-291.4, 576],
    [-301.5, 586],
    [-311.5, 593],
    [-324, 594.6],
    [-333, 588.6],
    [-345.6, 576],
  ],
  TUGU = [-320, 571],
  BATA = [
    [-340, 454],
    [-347, 440],
    [-331, 417],
    [-313, 400],
    [-303, 408],
    [-319, 430],
  ],
  LAP = kot(-568, 383, -511, 440);
const PARKIR = [
    [
      [-340, 508],
      [-322, 499],
      [-290, 534],
      [-300, 546],
      [-332, 531],
    ],
    [
      [-398, 501],
      [-374, 468],
      [-352, 474],
      [-368, 495],
      [-388, 518],
    ],
  ],
  KALI = [
    [-640, 494],
    [-606, 491],
    [-560, 485],
    [-530, 488],
    [-500, 501],
    [-470, 522],
    [-440, 547],
    [-415, 572],
    [-396, 600],
    [-384, 640],
  ];
const geserGaris = (S, d) =>
  S.map((c, i) => {
    const a = S[Math.max(0, i - 1)],
      b = S[Math.min(S.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [c[0] - ((b[1] - a[1]) / l) * d, c[1] + ((b[0] - a[0]) / l) * d];
  });
const SHELTER = [
  [-344, 392],
  [-338, 397.4],
  [-332, 402.8],
  [-326, 408.2],
];
const APART = [-452, 588]; // pusat podium apartemen

export async function bangun({ T, K, lantai, tanam, hp, jeda, mobil: mobilParkir }) {
  parkir = [];
  const g = await lantai(tanah);
  await jeda();
  {
    const a = geserGaris(KALI, 4),
      b = geserGaris(KALI, -4),
      L = [];
    for (let i = 0; i < KALI.length - 1; i++) L.push([a[i], a[i + 1], b[i + 1], b[i]]);
    {
      const kali = K.air(L, -0.03, '#3f4436');
      kali.userData.tanpaCermin = true;
      g.add(kali);
    }
  }
  g.add(...(await gedung(K)).children);
  await jeda();
  g.add(...(await depan(K)).children);
  await jeda();
  g.add(...(await luar(K)).children);
  await jeda();
  {
    const n = [-0.572, 0.82],
      c = [(CTF[0][0] + CTF[3][0]) / 2, (CTF[0][1] + CTF[3][1]) / 2];
    g.add(
      K.tulisan('Creating the Future', {
        w: 27,
        h: 2.6,
        x: c[0] + n[0] * 0.62 + 3.6,
        y: 12.9,
        z: c[1] + n[1] * 0.62 + 2.6,
        arah: Math.atan2(n[0], n[1]),
        warna: '#96525a',
        tebal: 700,
      }),
    );
  }
  for (const [t, u, w] of [
    ['Telkom', -1, 7],
    ['University', 1, 9.4],
  ]) {
    const a = u * 0.22,
      r = 25;
    g.add(
      K.tulisan(t, {
        w,
        h: 1.7,
        x: TUGU[0] + Math.sin(a) * r,
        y: 2.3,
        z: TUGU[1] + Math.cos(a) * r - 1.4,
        arah: a,
        warna: '#e6e7e6',
        tebal: 700,
      }),
    );
  }
  {
    const { R, rnd } = K,
      L = [];
    for (let k = 0; k < 6; k++)
      for (let i = 0; i < 26; i++) {
        const x = -345 + i * 1.62,
          z = 449 - i * 1.78 + 0,
          u = (k - 2.5) * 2.7;
        const X = x + u * 0.72,
          Z = z + u * 0.69;
        if (K.dalam(BATA, X, Z) && rnd() < 0.55) L.push([X, Z, R(-0.1, 0.1) + (k % 2 ? 0 : PI) + 0.8]);
      }
    const S = JALAN.raya[0];
    for (let i = 3; i < S.length - 3; i++)
      for (let k = 0; k < 14; k++)
        if (rnd() < 0.5) {
          const t = k / 14,
            a = S[i],
            b = S[i + 1],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
          L.push([
            a[0] + (b[0] - a[0]) * t + n[0] * 5.6,
            a[1] + (b[1] - a[1]) * t + n[1] * 5.6,
            Math.atan2(n[0], n[1]) + R(-0.15, 0.15),
          ]);
        }
    g.add(motorParkir(K, T, L));
  }
  g.add(...(await pohon(K, tanam)));
  if (mobilParkir) g.add(await mobilParkir(parkir.filter((_, i) => i % 6 < 2)));
  /* sepertiganya saja, berdua-dua: mobil parkir yang banyak membuat gambar berat */ return g;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  // alas rumput dan tanah kampung, dibelah oleh sungai
  const a = geserGaris(KALI, 4.2),
    b = geserGaris(KALI, -4.2);
  await jeda();
  datar(
    5,
    6,
    [
      [-640, 400],
      [-600, 452.2],
      [-452, 452.2],
      [-440, 412.2],
      [-400, 392.2],
      [-262, 392],
      [-200, 398],
      [-150, 400],
      [-136, 360],
      [-128, 372],
      [-150, 420],
      [-200, 480],
      [-262, 580],
      [-300, 640],
      ...b.slice().reverse(),
    ],
    0,
    { sd: 16 },
  );
  await jeda();
  datar(4, 6, [...a, [-640, 640]], 0, { sd: 9 });
  datar(
    5,
    6,
    [
      [-642, 398],
      [-598, 398],
      [-450, 451],
      [-450, 456],
      [-600, 456],
    ],
    -0.01,
    { sd: 16 },
  );
  garis(
    5,
    6,
    [
      [-408, 392.6],
      [-340, 392.6],
    ],
    2.4,
    -0.01,
    { sd: 16 },
  ); // sela dengan daerah danau
  // jalan
  await jeda();
  jalanDaerah('selatan', { datar, garis, kanstin, smooth });
  garis(11, 1, smooth(JALAN.raya[0], false), 0.16, 0.034);
  await jeda();
  for (const g of luarJalan(
    geserGaris(smooth(JALAN.raya[0], false), -6.2).filter(p => p[0] < -368),
    smooth,
    { sela: 1.3, kecuali: ['raya'] },
  ))
    garis(8, 2, g, 2.2, 0.1, { sd: 2 });
  // lapangan rumput dengan bekas injakan, dan pelat beton di tepinya
  await jeda();
  datar(5, 4, LAP, 0.03, { sd: 17 });
  datar(7, 2, kot(-566, 372, -553, 381), 0.04, { e: () => [3, 3], sd: 1 });
  // parkir motor batu bata di samping jalan masuk, parkir mobil, halaman FIT
  await jeda();
  datar(3, 2, BATA, 0.04, { sd: 1 });
  kanstin(BATA, true, { sd: 57 });
  for (const p of PARKIR) {
    datar(6, 4, p, 0.02);
    let ls = 0;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      ls += a[0] * b[1] - b[0] * a[1];
    });
    for (const g of luarJalan(p, smooth, { tutup: true })) kanstin(g, false, { sisi: ls > 0 ? 1 : -1, sd: 58 });
  }
  datar(
    6,
    4,
    [
      [-378, 466],
      [-340, 454],
      [-334, 470],
      [-352, 492],
      [-368, 506],
    ],
    0.018,
  );
  await jeda();
  datar(
    7,
    4,
    FIT.map(([x, z]) => [-392 + (x + 392) * 1.05, 456 + (z - 456) * 1.05]),
    0.024,
    { e: () => [3, 3], sd: 1 },
  );
  datar(
    6,
    4,
    [
      [-270, 378],
      [-228, 352],
      [-206, 366],
      [-226, 398],
      [-252, 398],
      [-262, 432],
      [-282, 462],
      [-296, 466],
      [-292, 430],
      [-274, 404],
    ],
    0.018,
  );
  {
    const P = Array.from({ length: 10 }, (_, i) => [
      -349.2 + Math.cos((i / 5) * PI) * 1.15,
      476.7 + Math.sin((i / 5) * PI) * 1.15,
    ]);
    datar(4, 1, P, 0.06, { sd: 6 });
    kanstin(P, true, { sd: 61 });
  } // bak tanah untuk pohon di halaman FIT
  // bundaran: tanah kering berumput, lingkar taman di sekeliling tugu
  await jeda();
  datar(4, 3, BUNDAR, 0.03, { sd: 9 });
  kanstin(BUNDAR, true, { sd: 59 });
  datar(
    5,
    2,
    Array.from({ length: 24 }, (_, i) => [
      TUGU[0] + Math.cos((i / 12) * PI) * 12,
      TUGU[1] + Math.sin((i / 12) * PI) * 9,
    ]),
    0.045,
    { sd: 16 },
  );
  for (let k = 0; k < 5; k++) {
    const c = (k / 5) * 2 * PI + 0.3;
    datar(
      7,
      1,
      [
        ...Array.from({ length: 7 }, (_, i) => [
          TUGU[0] + Math.cos(c + i * 0.15) * 12,
          TUGU[1] + Math.sin(c + i * 0.15) * 9,
        ]),
        ...Array.from({ length: 7 }, (_, i) => [
          TUGU[0] + Math.cos(c + (6 - i) * 0.15) * 9,
          TUGU[1] + Math.sin(c + (6 - i) * 0.15) * 6.6,
        ]),
      ],
      0.06,
      { sd: 1 },
    );
  }
}

async function gedung(K) {
  const D = K.daerah('gedungselatan'),
    { C } = K,
    ABU = '#84898d',
    HIJAU = '#3f8a3a',
    TL = 3.9,
    H = 5 * TL;
  // FIT: pita kaca menerus di antara panel kelabu, garis merah, lis hijau di atap
  await K.jeda();
  D.dinding(K.ringkas ? FIT : D.geser(FIT, -0.4), 0, H, ABU);
  D.plat(FIT, H, '#8a8d8d');
  if (K.ringkas)
    for (let i = 0; i < FIT.length; i++) {
      const f = D.mukaKe(FIT, i),
        L = f.L,
        lengkung = i < 5 || i > 10,
        polos = i === 9 || i === 8;
      for (let j = 0; j < 5; j++) {
        if (polos && j < 4) continue;
        f(lengkung ? 0 : 0.8, lengkung ? L : L - 0.8, j * TL + 1, j * TL + 2.9, '#1f262b', { b: 'kaca' });
        if (lengkung && j > 1)
          f(0, L * (0.45 + (0.4 * ((i * 7 + j * 3) % 5)) / 5), j * TL + 1.05, j * TL + 2.85, '#2f6f98', { maju: 0.12 });
        if (j) {
          f.kotak(0, L, j * TL + 0.72, j * TL + 0.98, 0.3, '#98262e');
          f.kotak(0, L, j * TL + 2.9, j * TL + 3.02, 0.16, '#5d6266');
        }
        f(lengkung ? 0 : 0.8, lengkung ? L : L - 0.8, j * TL + 1.9, j * TL + 1.96, '#6d7478', { maju: 0.14 });
        for (let u = 1.6; u < L - 0.5; u += 1.6)
          f(u - 0.04, u + 0.04, j * TL + 1, j * TL + 2.9, '#8e9599', { maju: 0.06 });
      }
      for (let u = 0; u < L; u += 2.4) f(u, u + 0.05, 0, H, '#5f6569', { maju: 0.035 });
      for (let y = TL; y < H + 0.1; y += polos ? 1.95 : TL) f(0, L, y - 0.03, y + 0.03, '#62686c', { maju: 0.034 });
      f.kotak(-0.03, L + 0.03, H, H + 1.3, 0.14, (i > 6 && i < 11) || i === 5 ? HIJAU : '#8f9497', { mulai: -0.12 });
    }
  // rekaman 18 Agustus: pita beton menonjol di atas kaca yang mundur, lembar kaca satu-satu (sebagian berlapis film
  // biru), rel merah, lantai atas terbuka beratap seng karatan
  else
    for (let i = 0; i < FIT.length; i++) {
      await K.jeda();
      const f = D.mukaKe(FIT, i),
        L = f.L,
        lengkung = i < 5 || i > 10,
        polos = i === 9 || i === 8,
        h1 = (...q) => {
          const v = Math.sin(q.reduce((t, a, k) => t + a * (12.99 + 47.1 * k), i * 7.7 + 1)) * 43758.5;
          return v - Math.floor(v);
        },
        D0 = 0.34,
        DK = -0.32,
        BT = j => [0.172, 0.181, 0.196].map(v => v * (0.95 + 0.1 * h1(j, 3))),
        // di sudut luar, bidang yang menonjol dipanjangkan sampai bertemu bidang sebelahnya; tanpa itu rel dan pita putus di udara
        P0 = f.titik(0),
        P1 = f.titik(1),
        sudut = (k, s) => {
          const N = D.mukaKe(FIT, (k + FIT.length) % FIT.length).N,
            q = s * ((P1[0] - P0[0]) * N[0] + (P1[1] - P0[1]) * N[2]);
          return Math.min(1, Math.max(0, q / (1 + f.N[0] * N[0] + f.N[2] * N[2])));
        },
        kA = sudut(i - 1, -1),
        kB = sudut(i + 1, 1),
        uA = -(D0 - 0.006) * kA,
        uB = L + (D0 - 0.006) * kB;
      for (let j = 0; j < 5; j++) {
        const y = j * TL,
          a = lengkung ? 0 : 0.8,
          b = lengkung ? L : L - 0.8;
        if (polos && j < 4) continue;
        const n = Math.max(2, Math.round((b - a) / 0.82)),
          w = (b - a) / n;
        let film = h1(j, 1) < 0.5;
        for (let k = 0; k < n; k++) {
          if (h1(j, k, 2) < 0.1) film = !film;
          const biru = (film && lengkung && j > 0 && j < 4) || (film && !lengkung && j === 2),
            h = h1(j, k, 5),
            c = biru
              ? [0.012 + 0.014 * h, 0.048 + 0.04 * h, 0.09 + 0.055 * h]
              : h < 0.05
                ? [0.045, 0.044, 0.04]
                : h < 0.14
                  ? [0.028, 0.031, 0.032]
                  : [0.01 + 0.012 * h, 0.014 + 0.012 * h, 0.017 + 0.014 * h];
          f(a + k * w, a + (k + 1) * w, y + 1, y + 2.9, c, { b: 'kacarata', maju: DK + 0.02 * h1(k, j, 8) });
          if (!biru && h1(k, j, 9) < 0.11)
            f(
              a + k * w + 0.05,
              a + (k + 1) * w - 0.05,
              y + 2.9 - 0.4 - 1.4 * h1(j, k, 12),
              y + 2.86,
              [0.105, 0.102, 0.092].map(v => v * (0.4 + 0.8 * h)),
              { b: 'tembok', maju: DK + 0.04 },
            );
          f.kotak(a + k * w - 0.022, a + k * w + 0.022, y + 1, y + 2.9, 0.13, '#33383b', { mulai: DK });
          if (h1(k, j, 14) < 0.03) {
            const [p, q, r2, s2] = [
                f.titik(a + k * w + 0.03, DK + 0.1),
                f.titik(a + (k + 1) * w - 0.03, DK + 0.1),
                f.titik(a + (k + 1) * w - 0.03, 0.42),
                f.titik(a + k * w + 0.03, 0.42),
              ],
              P = [
                [p[0], y + 2.86, p[1]],
                [q[0], y + 2.86, q[1]],
                [r2[0], y + 2.32, r2[1]],
                [s2[0], y + 2.32, s2[1]],
              ];
            D.bidang('kacarata', P, [f.N[0], 0.8, f.N[2]], [0.05, 0.075, 0.09]);
            D.bidang('tembok', P, [-f.N[0], -0.8, -f.N[2]], [0.03, 0.035, 0.04]);
          } // daun atas terbuka
        }
        f.kotak(a, b, y + 2.22, y + 2.27, 0.12, '#33383b', { mulai: DK });
        f(a, b, y + 2.6, y + 2.9, [0.006, 0.007, 0.008], { maju: DK + 0.05 });
        f.kotak(a, b, y + 1, y + 1.07, 0.09, '#4b5053', { mulai: DK });
        if (j) {
          f.kotak(uA - 0.11 * kA, uB + 0.11 * kB, y + 1.24, y + 1.46, 0.13, [0.36, 0.036, 0.062], { mulai: D0 - 0.02 });
          for (let u = 0.6; u < L; u += 2.4)
            f.kotak(u, u + 0.05, y + 0.95, y + 1.3, 0.05, [0.24, 0.04, 0.045], { mulai: D0 });
        }
      }
      // pita beton di antara lantai, dengan sambungan panel dan bekas rembesan
      if (polos) {
        f(uA, uB, 0, 4 * TL + 1, BT(0), { b: 'tembok', maju: D0 });
        for (const u of [uA, uB]) f.kotak(Math.max(uA, u - 0.02), Math.min(uB, u + 0.02), 0, 4 * TL + 1, D0, BT(0));
        f.kotak(uA, uB, 4 * TL + 0.98, 4 * TL + 1.04, 0.04, BT(1), { mulai: D0 });
        f.kotak(uA, uB, H - 1, H, D0 + 0.42, BT(2), { mulai: -0.42 });
        for (const [a, b] of [
          [0, 0.8],
          [L - 0.8, L],
        ])
          f(a, b, 4 * TL + 1, H - 1, ABU, { b: 'tembok', maju: 0 });
      } else {
        for (let j = 0; j <= 5; j++)
          f.kotak(uA, uB, j ? j * TL - 1 : 0, j < 5 ? j * TL + 1 : H, D0 + 0.42, BT(j), { mulai: -0.42 });
        if (!lengkung)
          for (const [a, b] of [
            [uA, 0.8],
            [L - 0.8, uB],
          ])
            f.kotak(a, b, 0, H, D0 + 0.01, BT(9));
      }
      // sambungan cor: siar mendatar gelap dan tidak sama tebal, siar tegak tipis yang hilang timbul; di pita antarlantai cuma siar tegak samar
      const garis = (u0, u1, v0, v1, k = 0.1) => f(u0, u1, v0, v1, [k, k * 1.04, k * 1.09], { maju: D0 + 0.016 }),
        mundur = (u, y0, y1, w, t, g) => {
          const a = f.titik(u, D0 + 0.012),
            b = f.titik(u + w, D0 + 0.012),
            c = f.titik(u + w * 0.62, D0 + 0.012),
            d = f.titik(u + w * 0.3, D0 + 0.012),
            m = y1 - t * 0.55,
            ya = f.titik(u + w * 0.04, D0 + 0.012),
            yb = f.titik(u + w * 0.93, D0 + 0.012),
            q = [g, g * 1.02, g * 1.04];
          D.bidang(
            'hias',
            [
              [ya[0], m, ya[1]],
              [yb[0], m, yb[1]],
              [b[0], y1, b[1]],
              [a[0], y1, a[1]],
            ],
            f.N,
            q,
          );
          D.bidang(
            'hias',
            [
              [d[0], y1 - t, d[1]],
              [c[0], y1 - t * 0.93, c[1]],
              [yb[0], m, yb[1]],
              [ya[0], m, ya[1]],
            ],
            f.N,
            q.map(v => v * 1.13),
          );
        };
      for (let u = 2.4, k = 0; u < L; u += 2.4, k++)
        for (let j = 0; j <= 5; j++) {
          const s0 = polos ? j * TL : j ? j * TL - 1 : 0,
            s1 = polos ? Math.min(j * TL + TL, 4 * TL + 1) : j < 5 ? j * TL + 1 : H;
          if ((polos && j > 4) || h1(k, j, 31) < (polos ? 0.12 : 0.35)) continue;
          const p = h1(k, j, 32) < 0.3 ? 0.4 + 0.5 * h1(k, j, 33) : 1;
          garis(
            u + 0.02 * h1(j, k, 34),
            u + 0.02 + 0.01 * h1(j, k, 35),
            s1 - (s1 - s0) * p,
            s1,
            polos ? 0.105 + 0.035 * h1(k, j, 36) : 0.125 + 0.03 * h1(k, j, 36),
          );
        }
      if (polos)
        for (let y = 1.95, k = 0; y < 4 * TL + 0.9; y += 1.95, k++)
          for (let u = uA, m = 0; u < uB; u += 2.4, m++) {
            const e = Math.min(uB, u + 2.4),
              g = 0.05 + 0.035 * h1(k, m, 37),
              d = 0.016 + 0.02 * h1(k, m, 38);
            garis(u, e, y - d, y + d, g);
            if (h1(k, m, 39) < 0.45) {
              const w = 0.25 + 1.1 * h1(m, k, 40);
              garis(u + 0.1, Math.min(e, u + 0.1 + w), y - d - 0.05 - 0.09 * h1(m, k, 41), y - d, 0.135);
            }
          }
      // rembesan hanya turun dari ambang jendela, bibir atap, dan siar yang bocor: melebar di atas, habis di bawah
      for (let k = 0, u = 0.5; u < L - 0.6; u += 0.7 + 4.6 * h1(k, 4) ** 1.6, k++) {
        const j = polos ? 5 : 1 + Math.floor(h1(k, 6) * 5),
          y = j < 5 ? j * TL + 1 : H,
          t = Math.min(0.35 + 1.5 * h1(k, 7), polos ? 0.95 : 1.8),
          g = 0.118 + 0.03 * h1(k, 11);
        mundur(u, 0, y, 0.05 + 0.2 * h1(k, 10), t, g);
      }
      if (polos && L > 8)
        for (let k = 0; k < 7; k++) {
          const u = 1.4 + (L - 3) * h1(k, 51),
            y = 1.95 * (2 + Math.floor(h1(k, 52) * 6));
          mundur(u, 0, y - 0.02, 0.06 + 0.16 * h1(k, 53), 0.5 + 1.3 * h1(k, 54), 0.112 + 0.03 * h1(k, 55));
        }
      // kabel, kotak sambung, dan pipa buang AC di muka FIT
      if (L > 5)
        for (let k = 0; k < Math.ceil(L / 9); k++) {
          const u = 0.8 + ((L - 1.8) * (k + h1(k, 61))) / Math.ceil(L / 9),
            j = 1 + Math.floor(h1(k, 62) * 4),
            y0 = polos ? 0.3 : j * TL - 0.98,
            y1 = polos ? H + 0.7 : j * TL + 0.98;
          f.kotak(u, u + 0.04 + 0.05 * h1(k, 63), y0, y1, 0.06, h1(k, 64) < 0.5 ? '#a9aba7' : '#4a4d4e', { mulai: D0 });
          if (h1(k, 65) < 0.6) {
            const y = y0 + (y1 - y0) * (0.35 + 0.3 * h1(k, 66));
            f.kotak(u - 0.1, u + 0.22, y, y + 0.34, 0.12, '#8f9290', { mulai: D0 });
            mundur(u - 0.06, 0, y, 0.22, 0.5, 0.115);
          }
        }
      f.kotak(uA - 0.03, uB + 0.03, H, H + 1.3, 0.14, (i > 6 && i < 11) || i === 5 ? [0.06, 0.205, 0.042] : '#8f9497', {
        mulai: D0 - 0.12,
      });
      f.kotak(uA - 0.03 - 0.07 * kA, uB + 0.03 + 0.07 * kB, H + 1.3, H + 1.36, 0.3, '#7f8486', { mulai: D0 - 0.2 });
      if (polos)
        for (const [u, w, y0, y1] of [
          [1.2, 0.42, 5, H - 0.3],
          [1.75, 0.1, 0.2, H + 0.8],
          [L - 1.1, 0.1, 0.2, H + 0.6],
        ])
          if (L > 8) {
            f.kotak(u, u + w, y0, y1, w * 0.8, '#8d9294', { mulai: D0 });
            for (let y = y0 + 1.5; y < y1; y += 2.4)
              f.kotak(u - 0.05, u + w + 0.05, y, y + 0.06, w * 0.8 + 0.05, '#6d7274', { mulai: D0 });
          }
      if (polos && L > 8) {
        const u = 3.4;
        for (const e of [0, 0.44]) f.kotak(u + e, u + e + 0.05, 6.2, H + 1.7, 0.05, '#777c7d', { mulai: D0 + 0.16 });
        for (let y = 6.35; y < H + 1.6; y += 0.31)
          f.kotak(u + 0.05, u + 0.44, y, y + 0.035, 0.035, '#777c7d', { mulai: D0 + 0.165 });
        for (let y = 6.6; y < H; y += 2.3)
          for (const e of [0, 0.44]) f.kotak(u + e, u + e + 0.05, y, y + 0.05, 0.17, '#5d6162', { mulai: D0 });
      }
      if (lengkung) {
        const A = f.titik(0, 2.3),
          B = f.titik(L, 2.3),
          E = f.titik(L),
          F = f.titik(0),
          n = Math.max(2, Math.round(L / 1.1));
        for (let k = 0; k < n; k++) {
          const m = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t],
            a = m(A, B, k / n),
            b = m(A, B, (k + 1) / n),
            c = m(F, E, (k + 1) / n),
            e = m(F, E, k / n),
            h = h1(k, 13),
            w = h < 0.3 ? [0.3, 0.29, 0.27] : h < 0.65 ? [0.2, 0.12, 0.095] : [0.15, 0.075, 0.058],
            P = [
              [a[0], H - 0.75, a[1]],
              [b[0], H - 0.75, b[1]],
              [c[0], H - 0.18, c[1]],
              [e[0], H - 0.18, e[1]],
            ];
          D.bidang('seng', P, [0, 1, 0], w);
          D.bidang(
            'tembok',
            P.map(v => [v[0], v[1] - 0.05, v[2]]),
            [0, -1, 0],
            w.map(v => v * 0.5),
          );
          if (k % 3 === 0) D.balok([a[0], H - 0.78, a[1]], [e[0], H - 1.7, e[1]], 0.05, '#6d4a40');
        }
      }
    }
  await K.jeda();
  {
    const p = [
      [-412, 430],
      [-392, 446],
      [-404, 478],
      [-424, 462],
    ];
    D.gedung(p, H, H + 4, '#9fb5a9', { atap: '#a9a69d' });
    D.bibir(p, H + 3.8, H + 4.5, 0.3, HIJAU);
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i, H);
      D.deret(f, Math.round(f.L / 3), 2, 1, 1.5, { kaca: '#23292d' });
    }
    D.kotak(-368, 438, 14, 9, H, H + 3.4, 0.7, '#a4a9ab');
  }
  // isi atap FIT: AC luar berderet di belakang bibir, tandon, pipa, dan atap seng tambahan
  await K.jeda();
  {
    const ac = (x, z, r, y = H) => {
      D.kotak(x, z, 0.95, 0.42, y + 0.12, y + 0.92, r, '#c9cac5');
      D.kotak(x - Math.sin(r) * 0.22, z + Math.cos(r) * 0.22, 0.56, 0.03, y + 0.24, y + 0.8, r, '#33373a');
    };
    for (const [i, a, b, d] of [
      [8, 1, 9, -1.4],
      [7, 2, 14, -1.6],
      [4, 3, 12, -1.5],
      [10, 2, 8, -1.5],
    ]) {
      const f = D.mukaKe(FIT, i),
        r = Math.atan2(FIT[(i + 1) % FIT.length][1] - FIT[i][1], FIT[(i + 1) % FIT.length][0] - FIT[i][0]);
      for (let u = a; u < Math.min(b, f.L - 1); u += 1.35) ac(...f.titik(u, d), r);
    }
    D.limas(
      [
        [-392, 452],
        [-380, 460],
        [-388, 472],
        [-400, 464],
      ],
      H + 2.6,
      0.9,
      '#7d5a50',
      { b: 'seng', lebih: 0.5, pelana: true, ujung: '#9aa09e' },
    );
    D.dinding(
      [
        [-391, 453],
        [-381, 460],
        [-388, 471],
        [-399, 464],
      ],
      H,
      H + 2.6,
      '#a9c4b8',
    );
    for (const [x, z] of [
      [-374, 446],
      [-372.2, 447],
      [-371, 444.6],
    ])
      D.tabung(x, z, 0.75, H + 3.4, H + 5.1, '#c4572f', { n: 10 });
    for (const [a, b] of [
      [
        [-376, 452],
        [-392, 449],
      ],
      [
        [-370, 436],
        [-384, 442],
      ],
    ])
      D.balok([a[0], H + 0.25, a[1]], [b[0], H + 0.25, b[1]], 0.11, '#9b9f9f');
  }
  if (!K.ringkas) {
    await K.jeda(); // atap FIT: deretan AC di balik lis hijau, talang kabel, lembar seng karatan, dan noda genangan
    const h = (a, b) => {
      const v = Math.sin(a * 12.99 + b * 78.23 + 5) * 43758.5;
      return v - Math.floor(v);
    };
    for (const [i, a, b, d] of [
      [5, 1, 13, -1.2],
      [6, 2, 26, -1.3],
      [9, 1, 9, -1.2],
    ]) {
      const f = D.mukaKe(FIT, i),
        r = Math.atan2(FIT[(i + 1) % FIT.length][1] - FIT[i][1], FIT[(i + 1) % FIT.length][0] - FIT[i][0]);
      for (let u = a, k = 0; u < Math.min(b, f.L - 1); u += 1.05 + (h(i, k) < 0.2 ? 2.2 : 0), k++) {
        const [x, z] = f.titik(u, d - 0.15 * h(k, i)),
          c = [0.52, 0.52, 0.49].map(v => v * (0.72 + 0.36 * h(k, i + 9))),
          y = H + 0.75;
        D.kotak(x, z, 0.85, 0.34, y, y + 0.62, r, c);
        D.kotak(x + Math.sin(r) * 0.18, z - Math.cos(r) * 0.18, 0.5, 0.03, y + 0.08, y + 0.56, r, '#2f3335');
        D.kotak(x, z, 0.7, 0.1, H, y, r, '#6f7476', { atap: false });
      }
      const P = f.titik(a, d - 0.5),
        Q = f.titik(Math.min(b, f.L - 1), d - 0.5);
      D.balok([P[0], H + 0.18, P[1]], [Q[0], H + 0.18, Q[1]], 0.14, '#83796c');
    }
    for (const [x, z, w, l, r, c] of [
      [-381, 449, 9, 4.2, 0.62, '#6f4a3d'],
      [-374, 455, 6, 3.4, 0.62, '#8b8f8d'],
      [-360, 446, 5, 7, 0.3, '#7a5244'],
      [-399, 484, 6, 5, 0.9, '#6f4a3d'],
    ]) {
      const s = D.sudut(x, z, w, l, r);
      D.bidang(
        'seng',
        s.map((q, k) => [q[0], H + (k < 2 ? 2.0 : 2.45), q[1]]),
        [0, 1, 0],
        C(c),
      );
      for (const q of s) D.kotak(q[0], q[1], 0.09, 0.09, H, H + 2.1, r, '#73787a', { atap: false });
      D.dinding(D.sudut(x, z, w - 0.8, l - 0.8, r), H, H + 1.95, '#a7b3aa');
    }
  }
  // kanopi putih miring di pintu FIT
  await K.jeda();
  {
    const q = [
      [-362, 459, 7.4],
      [-345, 452.6, 7.8],
      [-341, 463, 6.2],
      [-355, 470, 5.6],
    ];
    if (K.ringkas)
      D.bidang(
        'seng',
        q.map(([x, z, y]) => [x, y, z]),
        [0, 1, 0],
        C('#d9dbd9'),
      );
    else {
      // cat putihnya terkelupas, digantung batang tarik ke dinding
      const m = (u, v) =>
          [0, 1, 2].map(k => (q[0][k] * (1 - u) + q[1][k] * u) * (1 - v) + (q[3][k] * (1 - u) + q[2][k] * u) * v),
        t = (u, v, d = 0) => {
          const a = m(u, v);
          return [a[0], a[2] + d, a[1]];
        },
        nu = 40,
        nv = 14,
        h2 = (a, b) => {
          const v = Math.sin(a * 12.99 + b * 78.23 + 3) * 43758.5;
          return v - Math.floor(v);
        };
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const h = h2(i, j) * 0.4 + h2((i + (j >> 1)) >> 2, (j >> 1) + 40) * 0.6,
            k = h < 0.3 ? 0.27 + 0.25 * h : 0.4 + 0.14 * h,
            w = [k * 0.985, k, k * 1.01],
            s = (a, b) =>
              t(
                (a + (a && a < nu ? (h2(a, b + 60) - 0.5) * 0.46 : 0)) / nu,
                (b + (b && b < nv ? (h2(b + 70, a) - 0.5) * 0.46 : 0)) / nv,
              );
          D.bidang('tembok', [s(i, j), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)], [0, 1, 0], w);
        }
      for (let i = 0; i <= 6; i++) D.balok(t(i / 6, 0, 0.03), t(i / 6, 1, 0.03), 0.07, '#8f9390');
      const g = D.mukaKe(FIT, 8),
        A = g.titik(0),
        E = g.titik(1);
      for (const [u, v] of [
        [0.2, 0.75],
        [0.5, 0.85],
        [0.8, 0.75],
      ]) {
        const a = t(u, v, 0.05),
          o = t(u, 0),
          s = (o[0] - A[0]) * (E[0] - A[0]) + (o[2] - A[1]) * (E[1] - A[1]),
          P = g.titik(s, 0.3),
          y = o[1] + 5.2;
        D.balok(a, [P[0], y, P[1]], 0.09, '#b9bcba');
        g.kotak(s - 0.16, s + 0.16, y - 0.2, y + 0.2, 0.05, '#8f9390', { mulai: 0.34 });
      } /* ujung atas batang tertanam di dinding FIT */
    }
    D.bidang(
      'tembok',
      q.map(([x, z, y]) => [x, y - 0.5, z]),
      [0, -1, 0],
      C('#a9acab'),
    );
    for (let i = 0; i < 4; i++) {
      const a = q[i],
        b = q[(i + 1) % 4];
      D.bidang(
        'tembok',
        [
          [a[0], a[2] - 0.5, a[1]],
          [b[0], b[2] - 0.5, b[1]],
          [b[0], b[2], b[1]],
          [a[0], a[2], a[1]],
        ],
        [(a[0] + b[0]) / 2 + 351, 0, (a[1] + b[1]) / 2 - 461],
        C('#c9ccca'),
      );
    }
    for (const [x, z, y] of q.slice(2))
      D.tabung(x + (x < -350 ? 1.2 : -1.2), z - 1.2, 0.3, 0, y - 0.5, '#9da2a4', { n: 8, tutup: false });
    D.dinding(kot(-359, 455.6, -346, 457), 0, 3.2, '#1f262b', { b: 'kaca' });
  }
  // teras atap seng merah tua di sisi luar FIT
  await K.jeda();
  for (let i = 3; i < 6; i++) {
    await K.jeda();
    const f = D.mukaKe(FIT, i),
      a = f.titik(0, 5),
      b = f.titik(f.L, 5),
      c = f.titik(f.L),
      d = f.titik(0);
    D.bidang(
      'seng',
      [
        [a[0], 2.7, a[1]],
        [b[0], 2.7, b[1]],
        [c[0], 3.4, c[1]],
        [d[0], 3.4, d[1]],
      ],
      [0, 1, 0],
      C('#8a5f55'),
    );
    for (let u = 1; u < f.L; u += 4) {
      const p = f.titik(u, 4.7);
      D.kotak(...p, 0.12, 0.12, 0, 2.7, 0, '#8d9092', { atap: false });
    }
  }
  // gedung bertulisan "Creating the Future": muka panjang putih, dua sirip merah, lis merah di bawah jendela atas, atap miring bertepi biru
  await K.jeda();
  {
    const p = CTF,
      h = 15.2,
      W = '#e7e7e4';
    D.dinding(p, 0, h, W);
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i),
        L = f.L,
        muka = i === 3;
      for (let u = muka ? 2.6 : 2; u < L - (muka ? 16 : 4); u += muka ? 9 : 5)
        for (let j = 0; j < 3; j++) {
          const w = muka ? 6 : 3.2,
            y = 0.8 + j * 3.7;
          f(u, u + w, y + 0.6, y + 2.4, '#232a2f', { b: 'kaca' });
          for (let k = 1; k < 4; k++)
            f(u + (w * k) / 4 - 0.06, u + (w * k) / 4 + 0.06, y + 0.6, y + 2.4, W, { maju: 0.06 });
          f.kotak(u - 0.15, u + w + 0.15, y - 0.2, y + 0.5, 0.5, '#96655c');
        }
      f.kotak(0, L, h - 1, h - 0.5, 0.2, '#b23a42');
      if (muka) for (const u of [L - 6.2, L - 10.6]) f.kotak(u, u + 2.2, 1, h - 1, 0.3, '#a83a3e');
    }
    const y1 = h + 3.4,
      t = D.geser(p, -0.3);
    D.dinding(t, h - 0.5, y1, '#d8d8d4', { kaki: 1 });
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(t, i, h);
      for (let u = 0.8; u < f.L - 1.4; u += 2) f(u, u + 1.5, 0.3, 2.9, '#20262a', { b: 'kaca' });
    }
    atapLengkung(D, K, [p[1], p[2], p[3], p[0]], y1, 1.4, {
      tepi: '#2a5c96',
      tebal: 1.1,
      lebih: 1.4,
      warna: K.ringkas ? '#9a958c' : '#aeb3b5',
    });
  }
  await K.jeda();
  gedungPutih(D, K, KOM, { tinggi: 2 });
  gedungPutih(D, K, FEB2, { atap: 'miring', tinggi: -1.6, tanam: '#8e3f38' });
  await K.jeda();
  {
    const p = PUSTAKA;
    D.dinding(p, 0, 17, '#dddcd6');
    D.plat(p, 17, '#b9ad9c');
    D.bibir(p, 16.8, 18, 0.4, '#2a5c96');
    for (let i = 0; i < p.length; i++) {
      const f = D.mukaKe(p, i),
        n = Math.round(f.L / 5);
      if (f.L < 9) continue;
      for (let j = 0; j < 4; j++) {
        D.deret(f, n, 3.4, 1.1 + j * 4.1, 1.9, { kaca: '#242b30', bagi: 2 });
      }
      for (let k = 0; k <= n; k++)
        f.kotak(Math.max(0, (f.L * k) / n - 0.3), Math.min(f.L, (f.L * k) / n + 0.3), 0, 16.8, 0.4, '#e6e5df');
    }
    D.kotak(-232, 424, 16, 12, 17, 20, 0.6, '#c6bfb2');
  }
  return D.jadi();
}

// gerbang depan, lapangan, gerbang tengah, tempat teduh motor, bundaran
const JENIS = [
  ['mpv', 'putih'],
  ['suv', 'hitam'],
  ['mpv', 'perak'],
  ['hatch', 'putih'],
  ['sedan', 'abu'],
  ['hatch', 'marun'],
  ['mpv', 'perakmuda'],
  ['suv', 'putih'],
];
let parkir = []; // mobil parkir memakai bentuk yang sama dengan parkiran TULT; r = arah moncong dari +x ke +z
function mobil(x, z, r) {
  const [type, warna] = JENIS[(parkir.length * 5) % 8],
    a = Math.abs(Math.sin(x * 12.9 + z * 78.2));
  parkir.push({
    x,
    z,
    y: 0,
    angle: Math.atan2(Math.cos(r), Math.sin(r)),
    length: 4.3,
    width: 1.72,
    type,
    warna,
    debu: 0.15 + 0.6 * a,
  });
}
async function depan(K) {
  const D = K.daerah('gerbangdepan'),
    { R, C } = K,
    PUTIH = '#e8e8e4';
  // atap gerbang depan: pelat putih lebar di atas tiang, tepinya terangkat
  await K.jeda();
  {
    const A = [
      [-495, 440, 7.4],
      [-479, 440.6, 6.2],
      [-479, 449, 6.2],
      [-495, 449.6, 7.4],
    ];
    D.bidang(
      'tembok',
      A.map(([x, z, y]) => [x, y, z]),
      [0, 1, 0],
      C(PUTIH),
    );
    D.bidang(
      'tembok',
      A.map(([x, z, y]) => [x, y - 0.6, z]),
      [0, -1, 0],
      C('#c3c4c1'),
    );
    for (let i = 0; i < 4; i++) {
      const a = A[i],
        b = A[(i + 1) % 4];
      D.bidang(
        'tembok',
        [
          [a[0], a[2] - 0.6, a[1]],
          [b[0], b[2] - 0.6, b[1]],
          [b[0], b[2], b[1]],
          [a[0], a[2], a[1]],
        ],
        [(a[0] + b[0]) / 2 + 487, 0, (a[1] + b[1]) / 2 - 445],
        C('#b23a42'),
      );
    }
    for (const x of [-494, -488.8, -480])
      for (const z of [442, 448])
        D.tabung(x, z, 0.24, 0, x < -490 ? 6.8 : x < -485 ? 6.3 : 5.7, '#d4d6d5', { n: 10, tutup: false });
    D.kotak(-488.8, 445, 1.8, 3.4, 0, 2.6, 0, '#cfcfca');
    for (const x of [-489.8, -487.8]) D.balok([x, 1, 447], [x + (x < -489 ? -1.25 : 1.25), 5.4, 447], 0.1, '#c23b36');
  }
  // pos jaga di tengah gerbang: kaca di empat sisi, pintu, lis merah, talang, AC; palang belang dan lampu di plafon
  {
    const p = D.sudut(-488.8, 445, 1.8, 3.4),
      A = rinci(D, K);
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i),
        L = f.L;
      f.kotak(-0.03, L + 0.03, 0, 0.3, 0.04, '#6e6f70');
      f.kotak(-0.02, L + 0.02, 0.86, 1, 0.035, '#a8363c');
      if (i === 3) {
        f(0.35, 1.2, 0.3, 2.2, '#7b8184', { maju: 0.04 });
        f(0.45, 1.1, 1.15, 2.05, '#263036', { b: 'kaca', maju: 0.05 });
        f(1.45, L - 0.15, 1.1, 2.1, '#263036', { b: 'kaca', maju: 0.045 });
      } else {
        f(0.12, L - 0.12, 1.1, 2.1, '#263036', { b: 'kaca', maju: 0.045 });
        for (let u = 0.12, n = Math.round(L / 0.85), k = 0; k <= n; k++)
          f.kotak(u + ((L - 0.24) * k) / n - 0.03, u + ((L - 0.24) * k) / n + 0.03, 1.05, 2.15, 0.06, '#d9dbda');
      }
      f.kotak(-0.12, L + 0.12, 2.42, 2.66, 0.14, '#dfe0dc');
      f.kotak(0.05, L - 0.05, 1, 1.07, 0.16, '#c3c4c1');
    }
    A.ac(D.mukaKe(p, 1), 2.8, 0.25);
    for (const x of [-494, -488.8, -480])
      for (const z of [442, 448]) {
        for (let j = 0; j < 4; j++)
          D.tabung(x, z, 0.262, 0.1 + j * 0.25, 0.35 + j * 0.25, j % 2 ? '#c9a63a' : '#2c2c2c', {
            n: 12,
            tutup: false,
          });
        D.tabung(x, z, 0.42, -0.1, 0.1, '#a5a39c', { n: 12 });
        D.tabung(
          x,
          z,
          0.32,
          x < -490 ? 6.4 : x < -485 ? 5.9 : 5.3,
          x < -490 ? 6.75 : x < -485 ? 6.25 : 5.65,
          '#c2c4c2',
          { n: 12, tutup: false },
        );
      }
    for (const x of [-489.8, -487.8]) {
      const e = x < -489 ? -1 : 1;
      for (let k = 0; k < 5; k++)
        D.balok(
          [x + e * (0.45 + k) * 0.273, 1 + (0.45 + k) * 0.962, 447],
          [x + e * (0.95 + k) * 0.273, 1 + (0.95 + k) * 0.962, 447],
          0.115,
          '#e6e4de',
        );
      /* palang terbuka */ D.kotak(x, 447, 0.36, 0.42, 0, 1.12, 0, '#b8902f');
      D.kotak(x, 447, 0.4, 0.46, 1.12, 1.2, 0, '#55585a');
      D.kotak(x + e * 5.1, 447, 0.1, 0.1, 0, 0.92, 0, '#55585a');
      D.kotak(x + e * 0.5, 444, 0.34, 0.3, 0, 1.25, 0, '#d3d5d4');
      D.kotak(x + e * 0.5, 443.84, 0.24, 0.02, 0.85, 1.15, 0, '#22282c');
    }
    for (const x of [-492, -486, -482])
      for (const z of [443.5, 446.8])
        D.kotak(x, z, 1.2, 0.3, 7.4 - (x + 495) * 0.075 - 0.72, 7.4 - (x + 495) * 0.075 - 0.55, 0, '#f0eee4', {
          bawah: true,
        });
    for (const [x, z] of [
      [-486.4, 451],
      [-491.2, 451.4],
      [-486.6, 439.6],
    ]) {
      D.kotak(x, z, 0.4, 0.4, 0, 0.05, 0.2, '#2d2d2d');
      D.tabung(x, z, 0.15, 0.05, 0.72, '#c65a2e', { n: 9, r1: 0.035 });
      D.tabung(x, z, 0.118, 0.3, 0.44, '#e8e6e0', { n: 9, r1: 0.092, tutup: false });
    }
    A.tong(-477.6, 450.6, 0.1);
    A.bangku(-478.2, 442, 1.57);
  }
  // pagar merah putih di tepi jalan raya
  await K.jeda();
  if (!K.ringkas) {
    // tiang miring, cat pudar dan berkarat, pipa melendut atau hilang, tembok retak yang bergeser, rumput liar di kakinya
    const hh = (a, b) => {
        const v = Math.sin(a * 12.99 + b * 78.23 + 8) * 43758.5;
        return v - Math.floor(v);
      },
      helai = (x, z, t, m, q) => {
        for (let i = 0; i < m; i++) {
          const a = hh(q, i) * 6.28,
            h = t * (0.5 + 0.7 * hh(i, q)),
            l = h * (0.2 + 0.5 * hh(q + i, 3)),
            w = 0.012 + 0.014 * hh(i, 4),
            c = Math.cos(a),
            s = Math.sin(a),
            ox = (hh(q, i + 40) - 0.5) * 0.5,
            oz = (hh(q, i + 80) - 0.5) * 0.4,
            k = 0.7 + 0.6 * hh(i, q + 5),
            W = hh(q, 9) < 0.4 ? [0.14 * k, 0.12 * k, 0.05 * k] : [0.06 * k, 0.085 * k, 0.024 * k];
          for (const e of [1, -1])
            D.bidang(
              'hias',
              [
                [x + ox - s * w, 0, z + oz + c * w],
                [x + ox + s * w, 0, z + oz - c * w],
                [x + ox + c * l, h, z + oz + s * l],
              ],
              [c * e * 0.3 - s * e * 0, 0.5 * e, s * e * 0.3],
              W,
            );
        }
      };
    const S = geserGaris(JALAN.raya[0], -8.6).filter(([x]) => x < -497 || (x > -478 && x < -402));
    let no = 0;
    for (let i = 0; i < S.length - 1; i++) {
      const [A, B] = [S[i], S[i + 1]];
      if ((A[0] < -497 && B[0] > -478) || A[0] < -620) continue;
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 3),
        r = Math.atan2(B[1] - A[1], B[0] - A[0]),
        c = Math.cos(r),
        s = Math.sin(r),
        puncak = q => [0.09 * (hh(q, 1) - 0.5), 0.12 * (hh(q, 2) - 0.5)],
        geser = (k, q) => (k > 0 && k < n ? (hh(q, 70) - 0.5) * 0.34 : 0);
      for (let k = 0; k < n; k++) {
        no++;
        const t = (k + geser(k, no)) / n,
          bt = (k + 1 + geser(k + 1, no + 1)) / n - t,
          x = A[0] + (B[0] - A[0]) * t,
          z = A[1] + (B[1] - A[1]) * t,
          dx = (B[0] - A[0]) * bt,
          dz = (B[1] - A[1]) * bt;
        if (diJalan(x + dx / 2, z + dz / 2, 2.4)) continue;
        const h = hh(no, 3),
          p = puncak(no),
          p2 = puncak(no + 1),
          H = 1.84 + 0.12 * hh(no, 4),
          q = D.sudut(x, z, 0.45, 0.45, r + 0.06 * (h - 0.5)),
          w = [0.15 + 0.085 * h, 0.034 + 0.034 * hh(no, 5), 0.034 + 0.028 * hh(no, 5)],
          at = q.map(v => [v[0] + p[0], H, v[1] + p[1]]);
        for (let e = 0; e < 4; e++) {
          const a = q[e],
            b = q[(e + 1) % 4],
            N = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z],
            m = 0.34 + 0.3 * hh(no, e + 11),
            g = (o, y) => {
              const u = y / H;
              return [o[0] + p[0] * u, y, o[1] + p[1] * u];
            };
          D.bidang(
            'tembok',
            [g(a, 0), g(b, 0), g(b, m), g(a, m * (0.7 + 0.5 * hh(e, no)))],
            N,
            w.map((v, i) => v * 0.55 + [0.1, 0.085, 0.07][i]),
          );
          D.bidang('tembok', [g(a, m * (0.7 + 0.5 * hh(e, no))), g(b, m), at[(e + 1) % 4], at[e]], N, w);
        }
        D.bidang(
          'tembok',
          at,
          [0, 1, 0],
          w.map(v => v * 0.8 + 0.05),
        );
        if (h < 0.7)
          D.kotak(
            x + p[0],
            z + p[1],
            0.54,
            0.54,
            H,
            H + 0.07,
            r,
            [0.33, 0.32, 0.29].map(v => v * (0.8 + 0.4 * h)),
            { bawah: true },
          );
        // tembok rendah dua potong, puncaknya tidak rata dan catnya mengelupas di bawah
        for (const e of [0, 1]) {
          const u = (e + 0.5) / 2,
            d = 0.035 * (hh(no, e + 20) - 0.5),
            g = 0.4 + 0.14 * hh(no, e + 22),
            y1 = 0.67 + 0.06 * hh(no, e + 24),
            X = x + dx * u - s * d,
            Z = z + dz * u + c * d,
            l = (L * bt) / 2;
          D.kotak(X, Z, l + 0.01, 0.14, 0, y1, r + 0.012 * (hh(e, no) - 0.5), [g, g * 0.975, g * 0.9]);
          const f = D.muka([X - (c * l) / 2, Z - (s * l) / 2], [X + (c * l) / 2, Z + (s * l) / 2], 0, 1),
            f2 = D.muka([X - (c * l) / 2, Z - (s * l) / 2], [X + (c * l) / 2, Z + (s * l) / 2], 0, -1);
          for (const F of [f, f2]) {
            F(0, l, 0, 0.07 + 0.05 * hh(no, e + 30), [g * 0.62, g * 0.59, g * 0.5], { maju: 0.073 });
            if (hh(no, e + 33) < 0.3) {
              const a = l * (0.1 + 0.5 * hh(no, 34));
              F(a, a + 0.22 + 0.4 * hh(no, 35), y1 - 0.1 - 0.22 * hh(no, 36), y1, [g * 0.82, g * 0.79, g * 0.72], {
                maju: 0.075,
              });
            }
          }
        }
        for (const y of [1.1, 1.6]) {
          const v = hh(no, y * 10);
          if (v < 0.02) continue;
          const a = [x + p[0] * 0.6, y, z + p[1] * 0.6],
            b = [x + dx + p2[0] * 0.6, y - (v < 0.06 ? 0.2 : 0), z + dz + p2[1] * 0.6],
            lt = v < 0.06 ? 0.02 : 0.055 * hh(no, y * 7),
            M = [(a[0] + b[0]) / 2 + 0.03 * (v - 0.5), (a[1] + b[1]) / 2 - lt, (a[2] + b[2]) / 2],
            g = 0.42 + 0.14 * v,
            W = [g, g * 0.985, g * 0.95],
            kr = [0.17, 0.075, 0.04];
          D.balok(a, M, 0.066, W);
          D.balok(
            M,
            b,
            0.066,
            W.map(q => q * 0.94),
          );
          for (const [P, Q] of [
            [a, M],
            [b, M],
          ])
            if (hh(no, P[0]) < 0.7) {
              const j = 0.11 + 0.16 * hh(no, P[2]);
              D.balok(
                P,
                P.map((o, i) => o + (Q[i] - o) * j),
                0.071,
                kr,
              );
            }
          if (hh(no, 41 + y) < 0.4) {
            const j = 0.3 + 0.5 * hh(no, 42 + y);
            D.balok(
              a.map((o, i) => o + (M[i] - o) * j),
              a.map((o, i) => o + (M[i] - o) * (j + 0.13)),
              0.07,
              kr,
            );
          }
        }
        // cat tiang mengelupas sampai ke semen, pelat las di sambungan pipa, dan sisa kawat pengikat
        {
          const F = [
            D.muka(q[0], q[1], 0, 1),
            D.muka(q[0], q[1], 0, -1),
            D.muka(q[2], q[3], 0, 1),
            D.muka(q[2], q[3], 0, -1),
          ];
          for (let e = 0; e < 4; e++)
            for (let m = 0; m < 3; m++)
              if (hh(no * 3 + m, e + 90) < 0.5) {
                const y = 0.3 + 1.3 * hh(no + m, e + 94),
                  u = 0.3 * hh(no + m, e + 97),
                  v = y / H,
                  g = 0.2 + 0.1 * hh(m, no),
                  o = [p[0] * v, p[1] * v],
                  a = F[e].titik(u, 0.006),
                  b = F[e].titik(u + 0.05 + 0.1 * hh(e, no + m), 0.006),
                  t2 = 0.06 + 0.3 * hh(no + m, e + 99);
                D.bidang(
                  'hias',
                  [
                    [a[0] + o[0], y, a[1] + o[1]],
                    [b[0] + o[0], y + 0.03, b[1] + o[1]],
                    [b[0] + o[0], y + t2 * 0.8, b[1] + o[1]],
                    [a[0] + o[0] + c * 0.03, y + t2, a[1] + o[1] + s * 0.03],
                  ],
                  F[e].N,
                  m ? [g, g * 0.97, g * 0.9] : w.map((v, i) => v * 0.6 + 0.012 * (2 - i)),
                );
              }
        }
        for (const y of [1.1, 1.6])
          if (hh(no, y * 30) < 0.75) {
            D.kotak(
              x + p[0] * 0.6 + c * 0.245,
              z + p[1] * 0.6 + s * 0.245,
              0.03,
              0.15,
              y - 0.08,
              y + 0.08,
              r,
              [0.13, 0.062, 0.042],
            );
            if (hh(no, y * 31) < 0.35)
              D.balok(
                [x + p[0] * 0.6 + c * 0.32, y + 0.05, z + p[1] * 0.6 + s * 0.32],
                [
                  x + p[0] * 0.6 + c * 0.36 - s * 0.06,
                  y - 0.16 - 0.2 * hh(no, 77),
                  z + p[1] * 0.6 + s * 0.36 + c * 0.06,
                ],
                0.01,
                [0.1, 0.07, 0.055],
              );
          }
        for (let e = 0; e < 4; e++)
          if (hh(no, e + 50) < 0.62) {
            const u = hh(no, e + 54),
              d = e % 2 ? 0.22 : -0.22;
            helai(x + dx * u - s * d, z + dz * u + c * d, 0.18 + 0.42 * hh(no, e + 58), 7, no * 7 + e);
          }
      }
    }
  } else {
    const S = geserGaris(JALAN.raya[0], -8.6).filter(([x]) => x < -497 || (x > -478 && x < -402));
    for (let i = 0; i < S.length - 1; i++) {
      const [A, B] = [S[i], S[i + 1]];
      if ((A[0] < -497 && B[0] > -478) || A[0] < -620) continue;
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 3),
        r = Math.atan2(B[1] - A[1], B[0] - A[0]);
      for (let k = 0; k < n; k++) {
        const t = k / n,
          x = A[0] + (B[0] - A[0]) * t,
          z = A[1] + (B[1] - A[1]) * t;
        if (diJalan(x + (B[0] - A[0]) / n / 2, z + (B[1] - A[1]) / n / 2, 2.4)) continue;
        D.kotak(x, z, 0.45, 0.45, 0, 1.9, r, '#a8363c');
        D.kotak(x + (B[0] - A[0]) / n / 2, z + (B[1] - A[1]) / n / 2, L / n, 0.14, 0, 0.7, r, '#dcdad3');
        for (const y of [1.1, 1.6])
          D.balok([x, y, z], [x + (B[0] - A[0]) / n, y, z + (B[1] - A[1]) / n], 0.07, '#d9dad8');
      }
    }
  }
  // lapangan rumput: gawang kecil, gawang besar, dan palang besi putih
  await K.jeda();
  {
    const gw = (x, z, r, w, h, d) => {
      const c = Math.cos(r),
        s = Math.sin(r),
        f = (u, v, y) => [x + c * u - s * v, y, z + s * u + c * v];
      for (const e of [-w / 2, w / 2]) {
        D.balok(f(e, 0, 0), f(e, 0, h), 0.08, PUTIH);
        D.balok(f(e, 0, h), f(e, d, 0.05), 0.05, PUTIH);
      }
      D.balok(f(-w / 2, 0, h), f(w / 2, 0, h), 0.09, PUTIH);
    };
    gw(-539, 386, PI, 5.6, 2.2, 1.6);
    for (const [x, z, r] of [
      [-560, 387, PI],
      [-522, 387, PI],
      [-514, 398, -PI / 2],
      [-514, 424, -PI / 2],
      [-565, 402, PI / 2],
      [-548, 437, 0],
      [-528, 437, 0],
    ])
      gw(x, z, r, 2.6, 1, 0.8);
    for (let i = 0; i < 4; i++)
      for (const z of [430, 432]) {
        D.tabung(-565 + i * 1.8, z, 0.05, 0, 2.4, PUTIH, { n: 6 });
        if (i < 3) D.balok([-565 + i * 1.8, 2.4, z], [-563.2 + i * 1.8, 2.4, z], 0.06, PUTIH);
        if (z < 431) D.balok([-565 + i * 1.8, 2.4, 430], [-565 + i * 1.8, 2.4, 432], 0.06, PUTIH);
      }
  }
  // tempat teduh motor: empat atap seng panjang
  await K.jeda();
  for (const [x, z] of SHELTER) {
    await K.jeda();
    const p = D.sudut(x, z, 3.6, 27, -0.72);
    D.limas(p, 2.7, 0.5, '#b7b3aa', { b: 'seng', lebih: 0.3 });
    for (let k = -3; k <= 3; k++)
      for (const e of [-1.5, 1.5])
        D.kotak(
          x + Math.cos(-0.72) * e - Math.sin(-0.72) * k * 4,
          z + Math.sin(-0.72) * e + Math.cos(-0.72) * k * 4,
          0.1,
          0.1,
          0,
          2.7,
          0,
          '#9da0a0',
          { atap: false },
        );
  }
  // pos dan ruang ATM, gerbang tengah, umbul-umbul
  await K.jeda();
  for (const [x, z, w, d, r] of [
    [-348, 511, 8, 7, 0.7],
    [-349, 466, 6.4, 6, 0.7],
  ]) {
    await K.jeda();
    D.kotak(x, z, w - 1, d - 1, 0, 3, r, '#d4d3cc');
    D.kotak(x, z, w, d, 3, 3.9, r, '#e4e3de', { bawah: true });
    D.kotak(x, z, w + 0.06, d + 0.06, 3.1, 3.4, r, '#b0333a', { atap: false });
    {
      const A = rinci(D, K),
        f = A.fasad(D.sudut(x, z, w - 1, d - 1, r), 3, {
          pola: ['KP', 'JV', 'PK', 'JJ'],
          sel: 2.8,
          ac: 1,
          tiang: '#c9c8c0',
        });
      A.kecil(f[1], 3);
      A.tong(...f[0].titik(0.7, 0.9), -Math.atan2(f[0].N[0], f[0].N[2]));
    }
    D.plat(D.sudut(x, z, w - 0.6, d - 0.6, r), 3.93, '#8d8f8c');
  }
  await K.jeda();
  D.kotak(-373.2, 529.4, 4.4, 3.4, 0, 3, 0.8, '#cdd6cc');
  D.kotak(-373.2, 529.4, 5.6, 4.6, 3, 3.5, 0.8, '#6b8763');
  for (let i = 0; i < 8; i++) {
    const S = JALAN.masuk[0],
      t = ((i + 0.5) / 8) * 4 + 1,
      k = t | 0,
      x = S[k][0] + (S[k + 1][0] - S[k][0]) * (t - k) - 3.6,
      z = S[k][1] + (S[k + 1][1] - S[k][1]) * (t - k) - 3;
    D.tabung(x, z, 0.04, 0, 4.6, '#c9cbcb', { n: 5, tutup: false });
    D.balok([x, 4.4, z], [x + 0.5, 2.4, z - 0.5], 0.3, '#c02c33', { h: 0.05 });
    D.balok([x + 0.1, 3.6, z - 0.1], [x + 0.55, 1.9, z - 0.55], 0.3, '#e9e9e6', { h: 0.04 });
  }
  // mobil parkir
  await K.jeda();
  {
    for (const [x0, z0, dx, dz, n, r] of [
      [-326, 505, 2.2, 2.4, 12, -0.72],
      [-331, 511, 2.2, 2.4, 9, -0.72],
      [-383, 484, 1.8, -2.4, 6, 0.5],
      [-374, 500, 1.8, -2.4, 6, 0.5],
      [-519, 345.5, -2.7, 0, 8, PI / 2],
      [-519, 354.6, -2.7, 0, 9, PI / 2],
      [-232, 383, -2, 2.1, 6, 0.8],
    ])
      for (let i = 0; i < n; i++)
        if (R(0, 1) < 0.78) mobil(x0 + dx * i, z0 + dz * i, r + R(-0.04, 0.04) + (R(0, 1) < 0.5 ? PI : 0));
  }
  // tugu dua bilah: satu kelabu, satu cokelat, di atas alas merah putih
  await K.jeda();
  {
    const [x, z] = TUGU;
    D.tabung(x, z, 1.5, 0, 1.1, '#b23a42', { n: 18 });
    D.tabung(x, z, 1.35, 1.1, 2.2, '#e8e8e4', { n: 18 });
    D.tabung(x, z, 2.6, 0, 0.35, '#8d8f90', { n: 22 });
    const bil = (s, w, h) => {
      const n = 12,
        f = i => {
          const t = i / n;
          return [s * (0.15 + 1.35 * Math.sin(PI * t) ** 0.8), 2.2 + t * h];
        };
      for (const e of [-0.22, 0.22])
        for (let i = 0; i < n; i++) {
          const [a, ya] = f(i),
            [b, yb] = f(i + 1);
          D.bidang(
            'logam',
            [
              [x + s * 0.12, ya, z + e],
              [x + a, ya, z + e * 0.4],
              [x + b, yb, z + e * 0.4],
              [x + s * 0.12, yb, z + e],
            ],
            [0, 0, e],
            C(w),
          );
        }
      for (let i = 0; i < n; i++) {
        const [a, ya] = f(i),
          [b, yb] = f(i + 1);
        D.bidang(
          'logam',
          [
            [x + a, ya, z - 0.09],
            [x + a, ya, z + 0.09],
            [x + b, yb, z + 0.09],
            [x + b, yb, z - 0.09],
          ],
          [s, 0, 0],
          C(w, 0.85),
        );
        D.bidang(
          'logam',
          [
            [x + s * 0.12, ya, z - 0.22],
            [x + s * 0.12, ya, z + 0.22],
            [x + s * 0.12, yb, z + 0.22],
            [x + s * 0.12, yb, z - 0.22],
          ],
          [-s, 0, 0],
          C(w, 0.7),
        );
      }
    };
    bil(-1, '#84716a', 9.6);
    bil(1, '#aab1b6', 8.4);
    D.tabung(x, z, 0.5, 6.2, 7.2, '#cfd2d4', { n: 10 });
    // sambungan pelat di kedua bilah, alas berlapis granit, lampu sorot, dan semen melingkar di kakinya
    for (const [s, h, w] of [
      [-1, 9.6, '#4d403b'],
      [1, 8.4, '#6d7378'],
    ])
      for (let k = 1; k < 9; k++) {
        const t = k / 9,
          r = 0.15 + 1.35 * Math.sin(PI * t) ** 0.8,
          y = 2.2 + t * h;
        for (const e of [-1, 1])
          D.balok([x + s * 0.12, y, z + e * 0.212], [x + s * (r - 0.02), y, z + e * 0.095], 0.022, w);
      }
    for (const e of [-1, 1]) D.balok([x, 2.1, z + e * 0.2], [x, 11.6, z + e * 0.12], 0.16, '#b9bcbe');
    for (const [r, a, b, w] of [
      [1.53, 0.36, 0.5, '#7d2b30'],
      [1.55, 1.02, 1.12, '#c8c8c4'],
      [1.4, 2.12, 2.24, '#bcbdba'],
      [2.64, 0.24, 0.36, '#aaa89f'],
      [3.5, -0.05, 0.12, '#a19d93'],
    ])
      D.tabung(x, z, r, a, b, w, { n: 28, b: r > 2 ? 'granit' : 'tembok' });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * PI;
      D.kotak(x + Math.cos(a) * 1.51, z + Math.sin(a) * 1.51, 0.03, 0.03, 0.5, 1.03, a, '#7a2a2f');
      D.kotak(x + Math.cos(a) * 1.36, z + Math.sin(a) * 1.36, 0.025, 0.025, 1.12, 2.12, a, '#aaaba7');
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI + 0.3;
      D.kotak(x + Math.cos(a) * 3.1, z + Math.sin(a) * 3.1, 0.3, 0.22, 0.12, 0.36, a, '#303335');
      D.kotak(x + Math.cos(a) * 2.98, z + Math.sin(a) * 2.98, 0.03, 0.18, 0.16, 0.33, a, '#dfe3e2');
    }
  }
  // tembok nama kampus melengkung dan pagar keliling bundaran
  await K.jeda();
  {
    const m = 16;
    for (let i = 0; i < m; i++) {
      const f = k => {
          const a = -0.42 + (0.84 * k) / m;
          return [TUGU[0] + Math.sin(a) * 25, TUGU[1] + Math.cos(a) * 25 - 1.9];
        },
        A = f(i),
        B = f(i + 1);
      D.kotak(
        (A[0] + B[0]) / 2,
        (A[1] + B[1]) / 2,
        Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.05,
        0.6,
        0,
        1.45,
        Math.atan2(B[1] - A[1], B[0] - A[0]),
        '#77797a',
      );
    }
    for (let i = 1; i < BUNDAR.length; i++) {
      const [A, B] = [BUNDAR[i], BUNDAR[(i + 1) % BUNDAR.length]],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 2.8);
      for (let k = 0; k < n; k++) {
        const p = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t],
          a = p(k / n),
          b = p((k + 1) / n);
        D.kotak(...a, 0.22, 0.22, 0, 1.5, 0, k % 2 ? '#e2e2de' : '#c9c7c0');
        for (const y of [0.6, 1.25]) D.balok([a[0], y, a[1]], [b[0], y, b[1]], 0.06, '#a6605a');
      }
    }
  }
  // kios seng di utara bundaran
  await K.jeda();
  const A2 = rinci(D, K);
  for (let i = 0; i < 23; i++) {
    await K.jeda();
    const x = -368 + i * 3.7,
      h = R(2.4, 2.9);
    if (i === 13 || diJalan(x, 558, 2.2)) continue;
    D.kotak(x, 555.4, 3.4, 3.2, 0, h, 0, ['#b9b4a8', '#8d9aa0', '#a3473f', '#c4bfb4', '#6f7f74'][(i * 7) % 5]);
    D.bidang(
      'seng',
      [
        [x - 1.9, h + 0.55, 553.4],
        [x + 1.9, h + 0.55, 553.4],
        [x + 1.9, h - 0.15, 558.6],
        [x - 1.9, h - 0.15, 558.6],
      ],
      [0, 1, 0],
      C(['#8c5a4c', '#a9a7a0', '#7a5a50', '#b5b2aa'][(i * 5) % 4]),
    );
    D.kotak(x, 557.1, 2.8, 0.16, 0.9, 2.1, 0, '#2a2624');
    // kerai kain, meja dagangan, rak, dan tiang bambu di mulut kios
    const v = (i * 11) % 6,
      W = ['#8d3c38', '#4f6d82', '#b0924c', '#5f7a56', '#9b958a', '#7c4d3d'][v],
      f = D.muka([x - 1.7, 557], [x + 1.7, 557], 0, -1);
    if (v === 4) {
      f(0.25, 3.15, 0.05, 2.15, '#8f9597', { b: 'bilah', maju: 0.2 });
    } else {
      f.kotak(0.3, 3.1, 0, 0.92, 0.5, W, { mulai: 0.15 });
      f.kotak(0.25, 3.15, 0.92, 0.98, 0.6, '#b9b2a3', { mulai: 0.12 });
      if (!K.hp)
        for (let j = 0; j < 2; j++) {
          f(0.4, 3, 1.3 + j * 0.4, 1.33 + j * 0.4, '#8d8476', { maju: 0.25 });
          for (let k = 0; k < 9; k++)
            f(
              0.45 + k * 0.28,
              0.65 + k * 0.28,
              1.33 + j * 0.4,
              1.5 + j * 0.4 + (0.1 * ((k * 5 + i) % 3)) / 2,
              ['#8b3a34', '#c2a24e', '#4d6d86', '#d9d4c8', '#5c7a50'][(k * 3 + i + j) % 5],
              { maju: 0.26 },
            );
        }
    }
    D.bidang(
      'seng',
      [
        [x - 1.75, h - 0.2, 558.5],
        [x + 1.75, h - 0.2, 558.5],
        [x + 1.75, h - 0.62, 559.9],
        [x - 1.75, h - 0.62, 559.9],
      ],
      [0, 1, 0],
      C(W),
    );
    for (const e of [-1.6, 1.6]) D.tabung(x + e, 559.7, 0.035, 0, h - 0.58, '#7d6a4e', { n: 5, tutup: false });
    if (i % 4 === 1) A2.meja(x, 561, 0);
    else if (i % 4 === 3) A2.barang(x + 0.8, 559.2, 0, 4);
    if (i % 9 === 2) A2.tong(x - 1.7, 560.4, 0);
  }
  A2.sepanjang(...JALAN.masuk);
  A2.sepanjang(...JALAN.belakang, { geser: 0.5 });
  if (!K.hp) {
    for (const [x, z, r] of [[-392, 512, -0.7]]) A2.bangku(x, z, r);
    for (const [x, z] of [
      [-346, 461.5],
      [-360, 466],
      [-343, 465],
    ])
      A2.pot(x, z);
  }
  return D.jadi();
}

// di luar pagar: warung sepanjang jalan, turap sungai, kampung, apartemen
async function luar(K) {
  const D = K.daerah('luar'),
    RM = K.rumah(17),
    { R, C, dalam, keGaris } = K,
    S = JALAN.raya[0];
  await K.jeda();
  {
    const p = geserGaris(S, 10.4);
    for (let i = 3; i < p.length - 3; i++) {
      const [A, B] = [p[i], p[i + 1]],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        r = Math.atan2(B[1] - A[1], B[0] - A[0]),
        n = Math.round(L / 4);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n,
          x = A[0] + (B[0] - A[0]) * t,
          z = A[1] + (B[1] - A[1]) * t,
          w = L / n,
          nx = -Math.sin(r),
          nz = Math.cos(r),
          y = R(-0.06, 0.06);
        const q = (u, v, h) => [x + Math.cos(r) * u + nx * v, h + y, z + Math.sin(r) * u + nz * v],
          W = w * 0.49,
          g = R(0.62, 1),
          c = [g, g * R(0.92, 1), g * R(0.8, 0.98)],
          b = c.map(e => e * 0.75),
          a = g < 0.74 ? 4 : g < 0.9 ? 6 : 5;
        RM.bidang(
          [q(-W, -0.5, -0.2), q(W, -0.5, -0.2), q(W, -0.5, 2.7), q(-W, -0.5, 2.7)],
          [-nx, 0, -nz],
          11,
          c,
          (i + k) % 2 ? [0, 1, 0, 1] : [1, 0, 0, 1],
          b,
        );
        RM.bidang(
          [q(-W, 2.5, -0.2), q(W, 2.5, -0.2), q(W, 2.5, 3.2), q(-W, 2.5, 3.2)],
          [nx, 0, nz],
          14,
          c,
          [0, 0.7, 0, 1],
          b,
        );
        for (const e of [-1, 1])
          RM.bidang(
            [q(e * W, -0.5, -0.2), q(e * W, 2.5, -0.2), q(e * W, 2.5, 3.2), q(e * W, -0.5, 2.7)],
            [Math.cos(r) * e, 0, Math.sin(r) * e],
            12,
            c,
            [0, 0.5, 0, 1],
            b,
          );
        for (const [e, m] of [
          [0, 1],
          [-0.04, -1],
        ])
          RM.bidang(
            [q(-w / 2, -2.6, 2.55 + e), q(w / 2, -2.6, 2.55 + e), q(w / 2, 2.9, 3.35 + e), q(-w / 2, 2.9, 3.35 + e)],
            [0, m, 0],
            a,
            m > 0 ? [g, g, g] : [0.3, 0.29, 0.28],
            [0.05, 0.55, 0, 0.8],
          );
      }
    }
  }
  await K.jeda();
  for (const e of [4.4, -4.4]) {
    await K.jeda();
    const p = geserGaris(KALI, e);
    for (let i = 0; i < p.length - 1; i++) {
      const [A, B] = [p[i], p[i + 1]];
      D.kotak(
        (A[0] + B[0]) / 2,
        (A[1] + B[1]) / 2,
        Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.3,
        0.5,
        -0.5,
        0.5,
        Math.atan2(B[1] - A[1], B[0] - A[0]),
        '#8f8c84',
      );
    }
  }
  await K.jeda();
  D.kotak(-538, 484, 1.8, 14, 0.5, 0.75, 0.1, '#a7a49b', { bawah: true });
  for (const e of [-0.9, 0.9]) D.balok([-538 + e, 1.5, 477], [-538 + e, 1.5, 491], 0.07, '#8d9092');
  // rumah kampung: petak berjajar mengikuti sungai, bentuk dan warnanya diundi (sekitar.js)
  await K.jeda();
  const APB = (x, z) => Math.abs(x - APART[0]) < 38 && Math.abs(z - APART[1]) < 24;
  await K.jeda();
  for (let z = 496; z < 640; z += 10.4)
    for (let x = -636; x < -384; x += 9.4) {
      await K.jeda();
      const X = x + R(-1.2, 1.2),
        Z = z + R(-1.2, 1.2),
        i = KALI.findIndex(q => q[0] > X),
        k =
          i < 1
            ? 640
            : KALI[i - 1][1] + ((KALI[i][1] - KALI[i - 1][1]) * (X - KALI[i - 1][0])) / (KALI[i][0] - KALI[i - 1][0]);
      if (Z < k + 10 || APB(X, Z) || R(0, 1) < 0.1) continue;
      const h = R(0, 1) < 0.4 ? R(5.6, 7) : R(2.9, 3.8),
        r = R(-0.12, 0.12) + (X > -470 ? 0.7 : 0.15),
        w = R(7, 8.6),
        d = R(7.4, 9.4);
      RM.rumah({ x: X, z: Z, w, d, h, r: -r, tb: R(1.3, 2.1) });
    }
  // ruko di timur bundaran dan sepanjang jalan belakang
  await K.jeda();
  {
    const B = geserGaris(JALAN.belakang[0], 9.5);
    for (let i = 1; i < 7; i++) {
      const [A, E] = [B[i], B[i + 1]],
        L = Math.hypot(E[0] - A[0], E[1] - A[1]),
        r = Math.atan2(E[1] - A[1], E[0] - A[0]),
        n = Math.floor(L / 7.6);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n,
          x = A[0] + (E[0] - A[0]) * t,
          z = A[1] + (E[1] - A[1]) * t,
          h = R(3.4, 9.6),
          tb = k % 3 ? 1.6 : 0.1;
        if (!diJalan(x, z, 5.6)) RM.rumah({ x, z, w: 7, d: 9, h, r: -r, tb });
      }
    }
  }
  // apartemen yang belum jadi: podium lengkung lima lantai, empat menara
  await K.jeda();
  {
    const [cx, cz] = APART,
      u = [0.94, 0.34],
      v = [-0.34, 0.94],
      f = (a, b) => [cx + u[0] * a + v[0] * b, cz + u[1] * a + v[1] * b],
      tepi = Array.from({ length: 13 }, (_, i) => f(-34 + i * 5.67, -14 + 3 * Math.sin(i * 0.9))),
      P = [...tepi, f(34, 16), f(-34, 16)];
    for (let j = 1; j <= 5; j++) {
      D.plat(P, j * 3.6, '#cfc6b4', { tepi: j > 1 ? 1.3 : 0.5 });
      D.plat(P, j * 3.6 - (j > 1 ? 1.3 : 0.5), '#8f8778', { turun: true });
    }
    D.dinding(D.geser(P, -5), 0, 18, '#7d7568');
    for (const q of tepi) D.kotak(...q, 0.8, 0.8, 0, 17.6, 0.35, '#d3cab9', { atap: false });
    for (const [a, w, c, m] of [
      [-26, 15, '#e0ddd4', 1],
      [-8.6, 15, '#b9a688', 0],
      [9, 15, '#dcd3c2', 0],
      [26, 14, '#c4b498', 0],
    ]) {
      const p = D.sudut(...f(a, 3), w, 19, Math.atan2(u[1], u[0])),
        H = 74 + a * 0.06;
      D.gedung(p, 18, H, c, { atap: '#a39b8c' });
      for (let i = 0; i < 4; i++) {
        const g = D.mukaKe(p, i, 18),
          hh = H - 18;
        if (!K.ringkas) {
          if (m) for (let y = 1.2; y < hh - 2; y += 3.1) for (let k = 0; k < 5; k++) K.R(0, 1);
          continue;
        }
        /* mukanya di mukaApartemen(), asrama.js: terlihat juga dari jauh. Undiannya tetap ditarik supaya letak pohon tidak bergeser */ if (
          m
        )
          for (let y = 1.2; y < hh - 2; y += 3.1) D.deret(g, 5, 1.1, y, 1.4, { kaca: '#33383b', kusen: null });
        else for (let y = 1.4; y < hh - 2; y += 3.1) g(g.L / 2 - 0.7, g.L / 2 + 0.7, y, y + 1.6, '#24201c');
        if (m) for (const s of [0.18, 0.62]) g.kotak(g.L * s, g.L * s + 2, 0, hh, 0.3, '#a83244');
        else for (const s of [0.32, 0.66]) g.kotak(g.L * s, g.L * s + 0.4, 0, hh, 0.3, c);
      }
    }
  }
  await K.jeda();
  const G = await D.jadi();
  G.add(K.jadiRumah(RM));
  return G;
}

async function pohon(K, tanam) {
  const { R, tebar, keGaris, dalam } = K,
    G = [
      FIT,
      CTF,
      KOM,
      PUSTAKA,
      FEB2,
      BATA,
      BUNDAR,
      LAP,
      ...PARKIR,
      kot(-566, 372, -553, 381),
      [
        [-378, 466],
        [-340, 454],
        [-334, 470],
        [-352, 492],
        [-368, 506],
      ],
      kot(-498, 340, -478, 462),
      kot(-372, 551, -280, 560),
    ],
    J = ['raya', 'masuk', 'belakang'];
  await K.jeda();
  const no = (x, z) =>
    diJalan(x, z, 1.8) ||
    G.some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < 3.2) ||
    J.some(k => keGaris(JALAN[k][0], x, z) < JALAN[k][1] / 2 + 2.4) ||
    SHELTER.some(([a, b]) => Math.hypot(x - a, z - b) < 15) ||
    Math.hypot(x + 348, z - 511) < 7 ||
    Math.hypot(x + 349, z - 466) < 6 ||
    Math.hypot(x + 376, z - 528) < 5 ||
    keGaris(
      [
        [-501, 343],
        [-520, 349],
        [-560, 350],
        [-596, 350],
      ],
      x,
      z,
    ) < 10 ||
    Math.hypot(x + 362, z - 464) < 9;
  await K.jeda();
  const hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.92, 1.2), k, k * R(0.7, 0.92)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  await K.jeda();
  const hutan = [
    tebar(
      [
        [-600, 340],
        [-500, 340],
        [-500, 450],
        [-600, 452],
      ],
      8,
      no,
    ),
    tebar(
      [
        [-476, 446],
        [-440, 412],
        [-400, 392],
        [-262, 392],
        [-258, 398],
        [-330, 480],
        [-300, 470],
        [-262, 520],
        [-274, 556],
        [-386, 548],
        [-440, 492],
        [-476, 464],
      ],
      8,
      no,
    ),
    tebar(
      [
        [-264, 520],
        [-206, 450],
        [-150, 366],
        [-140, 362],
        [-178, 396],
        [-206, 428],
        [-258, 500],
      ],
      7,
      no,
    ),
  ].flat();
  await K.jeda();
  const tepi = [];
  {
    const S = JALAN.masuk[0];
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 4; k++) {
        const t = k / 4,
          a = S[i],
          b = S[i + 1],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
        tepi.push([a[0] + (b[0] - a[0]) * t + n[0] * -5.4, a[1] + (b[1] - a[1]) * t + n[1] * -5.4]);
      }
  }
  const kali = [];
  for (const e of [-7, 7.4]) {
    const p = geserGaris(KALI, e);
    for (let i = 2; i < p.length - 1; i++)
      for (const t of [0.2, 0.7])
        if (R(0, 1) < 0.55) kali.push([p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]);
  }
  await K.jeda();
  return [
    tanam('peneduhselatan', 'peneduhjauh', W(hutan, 0.85, 1.4, 0.22, 0.4)),
    tanam('pohonselatan', 'pohonhalaman', [
      ...W(
        tepi.filter(p => !diJalan(...p, 0.6)),
        0.8,
        1.1,
        0.36,
        0.54,
      ),
      ...W(kali, 0.9, 1.4, 0.3, 0.44),
      [-341, 489.5, 1.5, 0.4, [0.6, 0.68, 0.74], 0],
    ]),
  ];
}
