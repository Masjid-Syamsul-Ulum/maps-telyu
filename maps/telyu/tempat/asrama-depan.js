// Tepi jalan asrama dan tepi selatan parkiran TULT menurut foto 360 (30 Desember 2026, foto 298-314 dan 354-366):
// pagar kawat, gerbang kecil, papan larangan, hidran, lampu bola, Dormitory Hall dengan tamannya, dan tanjakan ke Asrama 10.
// Dimuat bersama plaza.js. Letak foto di jalan ini kira-kira 3,5 m di depan letak sebenarnya; semuanya diukur dari sudut gedung asrama.
// Koordinat denah: x utara, z timur, meter.
import { fasad } from '../perkakas/fasad.js';
import { AULA } from './asrama/index.js';
import { motorParkir, deretMotor } from '../benda/motor.js';
const PI = Math.PI,
  MERAH = '#a8322c',
  PUTIH = '#e2e1da',
  LARANG = {
    teks: ['DILARANG', 'merokok . parkir . berjualan'],
    ukuran: [1.1, 0.62],
    warna: '#f3efe8',
    latar: '#b5372b',
  };
// garis pagar; putusnya di mulut gang x -126, -92, dan -58,5
const PAGAR = [
  [
    [-187.2, 2.5],
    [-187.2, 13.2],
    [-162.4, 13.2],
  ],
  [
    [-157.8, 13.2],
    [-128.2, 13.2],
  ],
  [
    [-123.9, 13.2],
    [-95.4, 13.2],
    [-95.4, 1.5],
  ],
  [
    [-81.2, 10.1],
    [-60.4, 10.1],
  ],
  [
    [-56.6, 10.1],
    [-41, 10.2],
    [-22.1, 10.2],
    [-21.7, 8],
    [-21.6, -52],
  ],
  [
    [-21.6, -52],
    [-21.4, -86.5],
  ],
];
// mulut halaman Dormitory Hall: aspal sampai serambinya
export const HALAMAN = [
  [-203.4, 14.4],
  [-187.6, 14.4],
  [-188.2, 12],
  [-188.6, 7.6],
  [-191.4, 6.4],
  [-191.4, 2],
  [-195.2, 2],
  [-195.2, 8.8],
  [-203.4, 8.8],
];

export async function asramaDepan(T, K) {
  const D = K.daerah('asramadepan'),
    F = fasad(T, D, K),
    hp = K.ringkas;
  for (const p of PAGAR) {
    await K.jeda();
    F.pagarkawat(p, p[0][0] > -30 || p.length > 4 ? 2.1 : 1.75, {
      jarak: 2.5,
      warna: '#8b9391',
      kawat: '#7f8a86',
      palang: [0.12, 0.97],
      t: 0.06,
    });
  }
  // tembok bata rendah di belakang pagar parkiran
  await K.jeda();
  for (const [a, b] of [
    [
      [-22, -51],
      [-22.1, 9.6],
    ],
    [
      [-22.2, 9.75],
      [-40, 9.7],
    ],
  ])
    D.balok([a[0], 0.2, a[1]], [b[0], 0.2, b[1]], 0.16, '#a5442f', { h: 0.42 });
  await K.jeda();
  gerbang(D, F, hp);
  await K.jeda();
  aula(D, F, K, hp);
  await K.jeda();
  // papan larangan: dua tiang pipa putih
  for (const [x, z, r] of [
    [-97.8, 11.4, PI / 2],
    [-189.7, 4.2, PI / 2],
    [-64.4, 7.6, PI / 2],
  ])
    papan(D, F, x, z, r, 1.9, 1.05, 2.5, LARANG);
  // hidran dan kotak slangnya, lampu taman bola, tiang batas hitam kuning di tepi jalan
  for (const [x, e] of [
    [-181.6, 1.8],
    [-146.2, -1.9],
    [-107.4, 0],
  ]) {
    D.kotak(x, 13.75, 0.5, 0.4, 0, 0.08, 0, '#8d8a82');
    D.tabung(x, 13.75, 0.11, 0.08, 0.68, '#b3261f', { n: hp ? 5 : 8 });
    D.tabung(x, 13.75, 0.15, 0.5, 0.56, '#b3261f', { n: hp ? 5 : 8 });
    D.kotak(x, 13.75, 0.38, 0.12, 0.4, 0.52, 0, '#b3261f');
    if (e) D.kotak(x + e, 13.8, 0.85, 0.32, 0.1, 1.35, 0, '#a8301f');
  }
  for (const [x, z] of [
    [-149.4, 8.2],
    [-135, 8.2],
    [-114.2, 8.4],
    [-102, 8.4],
    [-170.5, 8.6],
    [-87.5, 2],
  ])
    F.bola(x, z, 1.7);
  if (!hp)
    for (let x = -184, i = 0; x < -88; x += 8, i++) {
      if (Math.abs(x + 160) < 3 || Math.abs(x + 126) < 3 || Math.abs(x + 92) < 5) continue;
      D.tabung(x, 14.35, 0.2, 0.08, 0.34, '#a9583a', { n: 8, r1: 0.1 });
      for (let k = 0; k < 4; k++)
        D.tabung(x, 14.35, 0.035, 0.34 + k * 0.17, 0.51 + k * 0.17, k % 2 ? '#c9a02f' : '#26282a', {
          n: 5,
          tutup: k === 3,
        });
    }
  // lantai hijau di tepi jalan: catnya di foto jauh lebih pekat daripada tanah dasarnya, jadi dilapis tipis
  for (const q of [
    [
      [-57, 10.5],
      [-24.7, 11.2],
      [-24.4, 14.72],
      [-33.6, 14.72],
      [-41.4, 14.56],
      [-57, 14.5],
    ],
    [
      [-70.9, 10.3],
      [-60.1, 10.5],
      [-60.1, 14.45],
      [-70.9, 14.42],
    ],
  ])
    D.plat(q, 0.118, '#3d8f49');
  // spanduk kain di pagar depan Asrama 1, papan arah biru dan pembatas jingga di mulut halaman
  papan(D, F, -175, 13.45, PI / 2, 4.6, 2.5, 3, {
    teks: ['#BaikBaikdiTelU', 'Jaga diri. Jaga sesama. Jaga TelU.'],
    ukuran: [0.8, 0.5],
    warna: ['#26282a', '#b5372b'],
    latar: '#e9e7e2',
  });
  papan(D, F, -192.4, 11.9, PI / 2, 1, 0.62, 1.35, { teks: ['DROP OFF', 'MOTOR'], latar: '#2f62ad' });
  for (const [x, z] of [
    [-193.4, 11.2],
    [-193.4, 9.9],
    [-193.4, 8.6],
  ]) {
    D.kotak(x, z, 0.42, 1.15, 0, 0.5, 0, '#cf5a22');
    D.kotak(x, z, 0.22, 1.15, 0.5, 0.95, 0, '#cf5a22');
  }
  // tanjakan beton berpegangan merah dari parkiran ke halaman Asrama 10
  await K.jeda();
  for (const z of [-92.4, -90.2])
    for (const y of [0.5, 1]) {
      D.balok([-19.8, y + 0.1, z], [-23, y + 0.1, z], 0.06, MERAH);
      D.balok([-23, y + 0.1, z], [-27, y, z], 0.06, MERAH);
    }
  for (const z of [-92.4, -90.2])
    for (const x of [-19.8, -21.4, -23, -25, -27]) D.balok([x, 0, z], [x, 1.1, z], 0.06, MERAH);
  D.kotak(-23.4, -91.3, 7.4, 2, -0.1, 0.1, 0, '#a7a49b');
  const G = F.pasang(await D.jadi()),
    lama = K.benih(299300);
  G.add(
    motorParkir(
      K,
      T,
      deretMotor(
        K,
        [
          [8.4, 13, -191.2, 0.95],
          [3.4, 13, -189.4, 0.9],
        ],
        { tegak: true },
      ),
    ),
  );
  K.benih(lama);
  return G;
}

const papan = (D, F, x, z, r, w, h, y, isi) => {
  const c = Math.cos(r),
    s = Math.sin(r),
    q = e => [x + e * s, z - e * c];
  for (const e of [-w / 2, w / 2]) {
    const p = q(e);
    D.balok([p[0], 0, p[1]], [p[0], y + 0.05, p[1]], 0.07, '#dedfda');
  }
  const f = F.depan(q(w / 2), q(-w / 2)),
    g = F.depan(q(-w / 2), q(w / 2)),
    m = f.N[0] * c + f.N[2] * s > 0 ? f : g;
  F.papan(m, 0.05, w - 0.05, y - h, y, isi, { tebal: 0.05, mulai: 0 });
};

// gerbang kecil di mulut gang: rangka putih, tiga patok merah, dan gardu putih di jalan masuk Asrama 3
function gerbang(D, F, hp) {
  for (const [a, b] of [[-128.2, -125.9]]) {
    for (const x of [a, b]) D.kotak(x, 13.2, 0.1, 0.1, 0, 2, 0, PUTIH);
    for (const y of [0.12, 1.1, 1.95]) D.balok([a, y, 13.2], [b, y, 13.2], 0.07, PUTIH);
    if (!hp) for (let x = a + 0.2; x < b; x += 0.2) D.balok([x, 0.12, 13.2], [x, 1.95, 13.2], 0.02, '#b9bfbd');
  }
  for (const x of [-127.4, -126.6, -125.8, -59.4, -57.8])
    D.tabung(x, x > -100 ? 13.4 : 14.1, 0.05, 0, 0.8, '#c23a2b', { n: 6 });
  for (const x of [-94.6, -90.2]) {
    D.kotak(x, 1.6, 0.28, 0.28, 0, 1.9, 0, PUTIH);
    D.kotak(x, 1.6, 0.38, 0.38, 1.9, 2, 0, PUTIH);
  }
  // gardu: badan putih, jendela bertirai kisi, atap limas berlisplang merah
  const p = D.sudut(-96.7, 2.6, 1.5, 1.5, 0);
  D.dinding(p, 0, 2.2, '#e6e5df');
  for (const f of F.sisi(p)) {
    f(0.3, 1.2, 1, 1.95, '#3b4144', { b: 'kaca' });
    f.kotak(0.72, 0.78, 1, 1.95, 0.05, PUTIH);
  }
  D.limas(p, 2.2, 0.75, '#9b8f84', { b: 'seng', lebih: 0.35, bawah: '#a8322c' });
  D.dinding(D.geser(p, 0.35), 2.12, 2.24, MERAH);
}

// Dormitory Hall: badan memanjang di sebelah Asrama 1, serambi terbuka bertiang putih di depannya, taman bermeja kayu di kiri (foto 298-301)
function aula(D, F, K, hp) {
  const [x, z, w, d] = AULA,
    p = D.sudut(x, z, w, d, 0),
    H = 4.2,
    KREM = '#dfdcd3',
    GENTENG = '#a1968b';
  D.dinding(p, 0, H, KREM);
  D.dinding(D.geser(p, 0.02), 0, 0.5, MERAH);
  D.limas(p, H, 2, GENTENG, { b: 'seng', pelana: true, ujung: KREM, lebih: 0.8, sejajar: 1 });
  // jendela, pintu, dan tiang dinding badan panjang ini digambar rinci.js bagian 'aula' (dipanggil gku.js) memakai AULA dari asrama.js
  // bangsal depan: atap pelana di atas atap serambi yang mengelilinginya
  const X = -199.3,
    a = D.sudut(X, -0.6, 6.6, 9.2, 0),
    s = D.sudut(X, 1.6, 8.2, 13.8, 0);
  D.dinding(a, 0, 4, KREM);
  D.limas(a, 3.75, 1.85, GENTENG, { b: 'seng', pelana: true, ujung: '#e4e1d8', lebih: 0.55, sejajar: 1 });
  // lisplang segitiga di ujung atap, dan kisi angin kecil di bawah bubungan
  for (const e of [-1, 1]) D.balok([X + e * 3.85, 3.72, 4.62], [X, 5.62, 4.62], 0.07, '#8b6d58', { h: 0.24 });
  const m = F.depan([X - 3.3, 4], [X + 3.3, 4]);
  m(2.7, 3.9, 4.35, 4.95, '#8a857b');
  if (!hp) for (let i = 0; i < 4; i++) m(2.7, 3.9, 4.4 + i * 0.14, 4.47 + i * 0.14, '#5c5a55', { maju: 0.045 });
  // atap serambi: empat bidang miring dari badan ke tepi luar
  const L = D.geser(a, 0.02),
    O = D.geser(s, 0.55),
    yb = 3.45,
    yt = 2.72;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      A = O[i],
      B = O[j],
      E = L[j],
      G = L[i],
      N = [(A[0] + B[0] - E[0] - G[0]) / 2, 4, (A[1] + B[1] - E[1] - G[1]) / 2];
    if (i === 0) continue;
    D.bidang(
      'seng',
      [
        [A[0], yt, A[1]],
        [B[0], yt, B[1]],
        [E[0], yb, E[1]],
        [G[0], yb, G[1]],
      ],
      N,
      K.C(GENTENG, 0.95),
    );
  }
  D.dinding(O, yt - 0.16, yt + 0.02, '#d8d4ca', { lewat: [0] });
  D.plat(O, yt - 0.05, '#8f8a80', { turun: true });
  D.plat(s, 0.12, '#8d4a3c');
  D.dinding(s, 0, 0.12, '#b5b1a6', { lewat: [0] });
  // tiang putih berkaki merah, tembok sandaran merah, isi serambi yang teduh
  const tiang = [
    [-203.2, 8.3],
    [-200.4, 8.3],
    [-198, 8.3],
    [-195.4, 8.3],
    [-195.4, 5],
    [-195.4, 1.6],
    [-203.2, 5],
    [-203.2, 1.6],
  ];
  for (const [u, v] of tiang) {
    D.kotak(u, v, 0.34, 0.34, 0, yt, 0, '#ecebe5', { atap: false });
    D.kotak(u, v, 0.38, 0.38, 0, 0.22, 0, MERAH);
  }
  const b = F.depan([X - 3.2, 4], [X + 3.2, 4]);
  b(0.1, 6.3, 0.15, 2.6, '#3a2e2a');
  F.jendela(b, 0.3, 2.6, 0.9, 2.4, { bagi: 4, kusen: MERAH });
  F.jendela(b, 4, 6.1, 0.9, 2.4, { bagi: 4, kusen: MERAH });
  F.pintu(b, 3.3, { bingkai: PUTIH });
  F.tulis(
    F.depan([-200.4, 8.5], [-195.4, 8.5]),
    1,
    3.9,
    2.3,
    2.62,
    { teks: ['DORMITORY HALL'], latar: '#b5372b' },
    { maju: 0.02 },
  );
  // nama kompleks: lempeng hitam di mulut taman
  D.kotak(-205, 11.6, 2.5, 0.3, 0, 0.25, 0, '#8f8c84');
  D.kotak(-205, 11.6, 2.3, 0.16, 0.25, 1.25, 0, '#1f2122');
  F.tulis(
    F.depan([-206.1, 11.68], [-203.9, 11.68]),
    0.06,
    2.14,
    0.4,
    1.15,
    { teks: ['ASRAMA PUTRA', 'TELKOM UNIVERSITY'], ukuran: [1, 0.78], warna: '#e6e6e2' },
    { maju: 0.02, titik: 110 },
  );
  // meja batu dan bangku kayu di bawah pohon
  for (const [u, v, r] of [
    [-208.4, 10.6, 0.2],
    [-210.8, 8.2, -0.3],
    [-207.2, 7.2, 0.1],
  ]) {
    const c = Math.cos(r),
      n = Math.sin(r);
    D.kotak(u, v, 1.5, 0.8, 0.62, 0.7, r, '#6e4a3a', { bawah: true });
    D.kotak(u, v, 0.5, 0.4, 0, 0.62, r, '#5a4238', { atap: false });
    for (const e of [-1, 1]) D.kotak(u - n * e * 0.8, v + c * e * 0.8, 1.4, 0.32, 0, 0.42, r, '#67463a');
  }
}

// pohon di taman Dormitory Hall dan di balik pagar: [x, z, skala, putar, warna]
export const POHON = {
  teduh: [
    [-206.6, 9.2, 0.62],
    [-210, 11.4, 0.6],
    [-204.8, 5.4, 0.5],
  ],
  lebar: [
    [-179.6, 8.6, 0.5],
    [-172.4, 9, 0.56],
    [-168.2, 9.4, 0.46],
    [-163.8, 7.6, 0.55],
    [-155.4, 8, 0.5],
    [-145.6, 9.6, 0.5],
    [-133.6, 9.2, 0.44],
    [-130.4, 7.6, 0.52],
    [-121.8, 8, 0.5],
    [-65.2, 7.4, 0.52],
    [-54.6, 7.6, 0.44],
  ],
  kecil: [
    [-190.9, 3.4, 0.8],
    [-113.4, 11, 0.7],
    [-98.6, 11.2, 0.5],
    [-110.4, 10.8, 0.5],
  ],
};
