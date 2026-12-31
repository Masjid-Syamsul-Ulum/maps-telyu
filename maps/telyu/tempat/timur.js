// Sisi timur TULT dan parkiran motor, dicocokkan dengan rekaman drone (Juli sampai November 2026) dan foto satelit:
// tiga gedung di timur laut, saung di kebun, bangunan putih kecil di gerbang, pos kedua, dan motor yang parkir.
// Koordinat denah: x utara, z timur, meter.
import { motorParkir, deretMotor } from '../benda/motor.js';
import { rimbunAsrama, gundulAsrama } from './asrama/index.js';
import { fasad, undi } from '../perkakas/fasad.js';
const PUTIH = '#e3e4e3',
  KACA = '#23292d';

// gedung putih empat lantai (selesai dibangun), rumah beratap pelana, dan kos beratap limas
const G1 = [
    [72.8, -2.6],
    [68.7, -20.2],
    [79.3, -22.8],
    [83.6, -5.9],
  ],
  G2 = [
    [84.6, -5.7],
    [81, -21.4],
    [89.6, -23.4],
    [93, -8],
  ],
  G3 = [
    [93.6, -8.7],
    [90.2, -24.3],
    [103.2, -27.4],
    [106.2, -12.3],
  ];

// pos jaga berkaki hitam (foto 374-377): panel merah di bawah, jendela keliling berbingkai krem, atap limas seng
export function posKaki(
  D,
  F,
  K,
  x,
  z,
  r,
  { s = 3, kaki = 0.75, panel = '#a93028', kusen = '#ddd3b8', atap = '#a3a5a3' } = {},
) {
  const p = D.sudut(x, z, s, s, r),
    y1 = kaki + 0.95,
    y2 = kaki + 2.15;
  for (const q of D.geser(p, -0.12)) D.balok([q[0], -0.1, q[1]], [q[0], kaki, q[1]], 0.14, '#2a2826');
  D.dinding(p, kaki, y1, F.cat(panel));
  D.plat(p, kaki, '#3a3532', { turun: true });
  D.dinding(p, y1, y2, kusen);
  F.sisi(p).forEach((f, i) => {
    f.kotak(0, f.L, y1 - 0.05, y1 + 0.05, 0.07, kusen);
    F.jendela(f, 0.16, f.L - 0.16, y1 + 0.14, y2 - 0.14, {
      bagi: 3,
      kusen: '#3a3330',
      lebar: 0.03,
      sela: 0.14,
      tirai: 0,
    });
    if (!K.ringkas)
      for (const k of [1, 2]) f((f.L * k) / 3 - 0.06, (f.L * k) / 3 + 0.06, y1 + 0.1, y2 - 0.1, kusen, { maju: 0.06 });
    if (i === 1) {
      f(f.L - 1.05, f.L - 0.2, kaki + 0.05, y2 - 0.1, '#6d3a30', { maju: 0.07 });
      for (let k = 0; k < 3 && kaki > 0.5; k++)
        f.kotak(f.L - 1.1, f.L - 0.15, 0, (kaki * (3 - k)) / 4, 0.28 * (k + 1), '#8d8a83');
    }
  });
  D.limas(p, y2, 0.85, atap, { b: 'seng', lebih: 0.6, bawah: '#4a423c' });
}
// satu rumah di balik tembok jalan: muka jalannya dari A ke B (z naik), badannya sedalam d ke utara. isi(f) menghias muka itu
export function rumahTepi(
  D,
  F,
  K,
  A,
  B,
  { d = 8, h = 3, warna = '#b3a893', b = 'tembok', atap = '#7d7a74', limas = 0, pelana = null, mundur = 0, isi } = {},
) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
    n = [(B[1] - A[1]) / L, -(B[0] - A[0]) / L],
    g = 0.28 + mundur,
    p = [
      [A[0] + n[0] * g, A[1] + n[1] * g],
      [B[0] + n[0] * g, B[1] + n[1] * g],
      [B[0] + n[0] * (d + g), B[1] + n[1] * (d + g)],
      [A[0] + n[0] * (d + g), A[1] + n[1] * (d + g)],
    ];
  D.dinding(p, 0, h, warna, { b });
  if (limas)
    D.limas(p, h, limas, atap, { lebih: 0.3, pelana: pelana !== null, sejajar: pelana ?? undefined, ujung: warna });
  else D.plat(p, h, atap);
  const f = F.sisi(p)[0];
  isi?.(f);
  return { p, f };
}

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const G = await lantai(tanahTimur);
  await jeda();
  G.add(...(await bangunanTimur(K)).children);
  await jeda();
  G.add(...(await tepiParkiran(T, K)).children);
  await jeda();
  G.add(motorParkir(K, T, await letakMotor(K)));
  G.add(await rambatan(K, tanam));
  if (!K.ringkas) {
    await jeda();
    const { nodaLot, pohonLot } = await import('./lot-selatan.js'),
      A = rimbunAsrama();
    G.add(nodaLot(T, gundulAsrama()), await tanam('peneduhasrama', 'peneduhjauh', [...A.besar, ...pohonLot()]));
    await jeda();
    G.add(await tanam('pohonasrama', 'pohonhalaman', A.kecil));
  }
  return G;
}

async function bangunanTimur(K) {
  const D = K.daerah('timur'),
    { R } = K;
  await K.jeda();
  {
    // gedung putih: muka selatan berjendela tegak dan celah mendatar, lantai dasar sebagian terbuka
    const H = 14.2,
      tl = 3.45;
    D.dinding(G1, 0, H, [PUTIH, '#8b8e92', PUTIH, PUTIH]);
    D.bibir(G1, H - 0.7, H, 0.25, PUTIH);
    D.plat(G1, H - 0.55, '#3b3a3b');
    if (K.ringkas) {
      const s = D.mukaKe(G1, 0),
        k = s.L;
      for (let i = 0; i < 4; i++) {
        const y = i * tl + (i ? 0.15 : 0),
          h = i ? 2.75 : 2.6,
          tegak = u => s(u - 0.62, u + 0.62, y, y + h, '#1f2326', { b: 'kaca' }),
          celah = (a, b) => s(a, b, y + 1.45, y + 1.95, '#1f2326', { b: 'kaca' });
        // dihitung dari ujung timur (u = 0) ke barat
        if (i) {
          for (const u of [0.055, 0.4, 0.6, 0.93])
            tegak(k * (1 - [0.93, 0.6, 0.4, 0.055][[0.055, 0.4, 0.6, 0.93].indexOf(u)]));
          celah(k * 0.1, k * 0.19);
          celah(k * 0.21, k * 0.32);
          celah(k * 0.66, k * 0.76);
          celah(k * 0.78, k * 0.88);
        } else {
          s(k * 0.07, k * 0.36, 0, 2.9, '#2b2a29', { b: 'hias' });
          s.kotak(k * 0.19, k * 0.215, 0, 2.9, 0.06, PUTIH);
          tegak(k * 0.43);
          tegak(k * 0.6);
          tegak(k * 0.93);
          celah(k * 0.68, k * 0.84);
        }
      }
      for (const y of [tl, tl * 2, tl * 3])
        for (let i = 0; i < 4; i++) {
          const f = D.mukaKe(G1, i);
          f(0, f.L, y - 0.02, y + 0.03, '#a9aaa9');
        }
      const t = D.mukaKe(G1, 3);
      for (let i = 1; i < 4; i++) {
        const y = i * tl + 0.15;
        t(t.L - 2.4, t.L - 0.8, y, y + 2.75, KACA, { b: 'kaca' });
        t(t.L * 0.42, t.L * 0.42 + 0.3, y + 0.4, y + 2.2, KACA, { b: 'kaca' });
        t(0.5, 1.7, y, y + 2.75, KACA, { b: 'kaca' });
      }
      t(0.8, 3.4, 0, 2.7, '#2b2a29');
      const u = D.mukaKe(G1, 2);
      for (let i = 1; i < 4; i++) D.deret(u, 5, 1.1, i * tl + 0.3, 2.4, { kusen: null });
    } else gedungPutih(D, G1, H, tl, () => R(0.75, 1.25));
    D.kotak(77.2, -12.4, 4.4, 4, H - 0.6, H + 2.5, 0.24, PUTIH);
    D.tabung(74.6, -8.4, 0.55, H - 0.5, H + 1, '#2c4f86');
  }
  await K.jeda();
  {
    // rumah pelana tiga lantai di atas parkir: muka timur berornamen kelabu
    const y0 = 2.8,
      H = 10.4;
    D.dinding(G2, y0, H, '#dcdddb');
    D.plat(G2, y0, '#7c7a76', { turun: true });
    D.limas(G2, H, 2.6, '#4b403c', { pelana: true, ujung: '#dcdddb', lebih: 0.35, sejajar: 0 });
    const g = D.geser(G2, -0.5);
    for (const p of [
      ...g,
      [(g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2],
      [(g[2][0] + g[3][0]) / 2, (g[2][1] + g[3][1]) / 2],
    ])
      D.kotak(...p, 0.4, 0.4, -0.3, y0, 0.24, '#c9cac8', { atap: false });
    D.dinding(D.geser(G2, -1.2), 0, y0, '#8d8a85', { lewat: [3] });
    const f = D.mukaKe(G2, 3),
      k = f.L;
    f(k * 0.3, k * 0.7, y0 + 0.4, H - 0.1, '#5f5b58');
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 4; i++)
        f(
          k * 0.3 + (i + 0.5 + (j % 2 ? 0.12 : -0.12)) * k * 0.1 - 0.22,
          k * 0.3 + (i + 0.5 + (j % 2 ? 0.12 : -0.12)) * k * 0.1 + 0.22,
          y0 + 0.7 + j * 0.78,
          y0 + 1.15 + j * 0.78,
          '#a7a29c',
          { maju: 0.05 },
        );
    for (let i = 0; i < 2; i++)
      for (const u of [0.14, 0.86]) {
        f(k * u - 0.55, k * u + 0.55, y0 + 0.9 + i * 3.5, y0 + 3 + i * 3.5, KACA, { b: 'kaca' });
        f.kotak(k * u - 0.7, k * u + 0.7, y0 + 0.75 + i * 3.5, y0 + 0.85 + i * 3.5, 0.5, '#cfd0ce');
      }
    for (const i of [0, 2]) {
      const s = D.mukaKe(G2, i);
      for (let j = 0; j < 2; j++) D.deret(s, 4, 1.1, y0 + 1 + j * 3.5, 1.5, { kaca: KACA });
    }
    D.deret(D.mukaKe(G2, 1), 3, 1.2, y0 + 1, 1.5, { kaca: KACA });
  }
  await K.jeda();
  {
    // kos: panel cokelat bermotif di muka timur, kisi abu di utara, atap limas di balik tembok
    const H = 11.2;
    D.dinding(G3, 0, H + 0.9, '#d6d7d5');
    D.dinding(D.geser(G3, -0.3), H - 1.2, H + 0.9, '#c4c5c3', { dalam: true });
    D.plat(D.geser(G3, -0.3), H - 1.2, '#8c8a86');
    D.limas(D.geser(G3, -1.6), H - 0.6, 3.2, '#463c39', { lebih: 0.3 });
    const f = D.mukaKe(G3, 3),
      k = f.L;
    f.kotak(k * 0.22, k * 0.97, 2.9, H - 0.4, 0.35, '#5d4a42');
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 9; i++) {
        const u = k * 0.22 + ((i + 0.5) * k * 0.75) / 9,
          v = 3.3 + j * 0.84,
          d = 0.16 + 0.1 * ((i + j) % 3);
        f(u - d, u + d, v, v + 0.42, '#8a7468', { maju: 0.4 });
      }
    f(k * 0.3, k * 0.9, 0, 2.7, '#33302e');
    const u = D.mukaKe(G3, 2);
    for (let j = 0; j < 8; j++)
      u.kotak(0.6, u.L - 0.6, 2.2 + j * 1.12, 2.85 + j * 1.12, 0.16, j % 2 ? '#aeb4b8' : '#c3c8cb');
    for (const i of [0, 1]) {
      const s = D.mukaKe(G3, i);
      for (let j = 0; j < 3; j++) D.deret(s, 5, 1.1, 1.2 + j * 3.4, 1.5, { kaca: KACA });
    }
  }
  await K.jeda();
  {
    // saung lapuk di kebun: tiang beton, atap pelana papan
    const p = D.sudut(51.4, 13.7, 13.6, 5.6, -0.06);
    for (let i = 0; i <= 4; i++)
      for (const e of [-1, 1]) {
        const q = [51.4 + (-6.4 + i * 3.2), 13.7 + e * 2.5 + (6.4 - i * 3.2) * 0.06];
        D.kotak(...q, 0.24, 0.24, -0.3, 2.6, 0, '#8f897e', { atap: false });
      }
    D.limas(p, 2.5, 2.9, '#8d7f74', { b: 'seng', pelana: true, ujung: '#5e554c', lebih: 0.6 });
    D.kotak(47.6, 13.9, 4.6, 4.4, -0.3, 2.4, -0.06, '#77706a', { atap: false });
  }
  // lampu sorot kecil dan kerucut jalan di parkiran motor
  await K.jeda();
  D.tabung(-14.2, 47.2, 0.05, -0.2, 4.6, '#3a3c3e', { n: 6 });
  D.kotak(-14.2, 47.2, 0.9, 0.3, 4.5, 4.8, 0, '#26282a', { bawah: true });
  await K.jeda();
  for (let i = 0; i < 7; i++) D.tabung(-17 + i * 1.7, 48 + (i % 2) * 0.5, 0.17, 0, 0.62, '#c8431f', { n: 6, r1: 0.03 });
  return D.jadi();
}

// tepi parkiran motor dan rumah di balik tembok panel, dicocokkan dengan foto 371-378
async function tepiParkiran(T, K) {
  const D = K.daerah('tepiparkiran'),
    F = fasad(T, D, K);
  // bangunan krem panjang di gerbang: lisplang merah pudar, jendela kecil tinggi, dak gelap; emper seng karat di ujung timurnya, kanopi
  // putih dan tandon biru di utara
  await K.jeda();
  {
    const p = [
      [-12.4, 32],
      [-12.4, 40],
      [-36.6, 40.8],
      [-36.6, 33.4],
    ];
    D.gedung(p, 0, 4.2, '#d8d0b6', { atap: '#5a5652' });
    D.bibir(D.geser(p, 0.25), 3.95, 4.55, 0.3, '#b0645a');
    F.sisi(p).forEach(f => {
      f(0, f.L, 0, 0.5, '#a79f8a');
      if (f.L > 12) {
        for (let i = 0; i < 6; i++) {
          const u = (f.L * (i + 0.5)) / 6;
          if (i % 3 === 1) F.pintu(f, u, { lebar: 1.1, tinggi: 2.2, bingkai: '#6d4a38', kaca: '#6b4434' });
          else F.jendela(f, u - 0.75, u + 0.75, 1.9, 2.8, { bagi: 3, kusen: '#7d5a48' });
        }
      } else F.jendela(f, f.L / 2 - 0.7, f.L / 2 + 0.7, 1.8, 2.8, { bagi: 2, kusen: '#7d5a48' });
    });
    D.bidang(
      'seng',
      [
        [-36.4, 3.3, 40.9],
        [-19, 3.3, 40.3],
        [-19, 2.6, 43],
        [-31, 2.6, 43.6],
      ],
      [0, 1, 0.2],
      K.C('#8a5a42'),
    );
    for (const x of [-30.4, -25, -19.4]) D.balok([x, 0, 42.9], [x, 2.65, 42.9], 0.1, '#6d5a4c');
    D.kotak(-10.9, 36, 2.6, 5, 2.7, 2.8, 0, '#dfe0da', { bawah: true });
    for (const z of [33.8, 38.2]) D.balok([-9.8, 0, z], [-9.8, 2.7, z], 0.08, '#cfd0ca');
    D.tabung(-14.6, 34.4, 0.6, 4.2, 5.6, '#2f62a3', { n: 12 });
  }
  // pos merah, pagar pipa jingga, pembatas air, dan kerucut
  await K.jeda();
  posKaki(D, F, K, -4.6, 80.1, 0.17);
  const J = { h: 1, warna: F.JG, jarak: 2.6, baris: 2, t: 0.08 };
  F.pagarpipa(
    [
      [4.4, 49.6],
      [2.9, 57],
      [1, 69.6],
      [-0.1, 75.4],
    ],
    J,
  );
  F.pagarpipa(
    [
      [-3.4, 84.2],
      [-6.4, 100],
    ],
    J,
  );
  F.pagarpipa(
    [
      [-6.4, 100],
      [-15, 100.6],
      [-30, 101],
    ],
    J,
  );
  for (const [x, z, r] of [
    [-9.6, 80.4, 0.1],
    [-11.2, 80.6, 0],
    [-13, 80.9, 0.1],
    [-14.4, 84.6, -0.1],
    [-9, 86.4, 1.3],
    [-20, 90, 0.4],
  ]) {
    D.kotak(x, z, 1.25, 0.42, -0.1, 0.5, r, F.JG);
    D.kotak(x, z, 1.1, 0.26, 0.5, 0.86, r, F.JG);
  }
  for (const [x, z] of [
    [0.4, 66],
    [-1.6, 77.4],
    [-10.6, 94],
    [-7.6, 91],
  ])
    F.kerucut(x, z);
  {
    const a = [-8, 101.6],
      b = [-7.6, 103.2];
    for (const q of [a, b]) D.balok([q[0], 0, q[1]], [q[0], 3.4, q[1]], 0.1, '#dfe0dc');
    const f = F.depan(b, a);
    F.papan(
      f,
      0,
      f.L,
      2.6,
      3.2,
      { teks: ['BANDUNG', 'TECHNO PARK'], latar: '#3c6b46', warna: '#eef0e8' },
      { tebal: 0.06, mulai: 0 },
    );
  }
  if (!K.ringkas) {
    await K.jeda();
    isiTimur(D);
    await K.jeda();
    (await import('./lot-selatan.js')).selatanLot(D);
  }
  // rumah di balik tembok: garis temboknya sama dengan tempat/tult/
  const G = [
      [12.9, 50.4],
      [12.55, 58],
      [12.5, 61.1],
      [11.28, 65.9],
      [8.92, 74.2],
      [6.11, 86.3],
      [3.4, 102.4],
    ],
    W = z => {
      let i = 1;
      while (i < G.length - 1 && G[i][1] < z) i++;
      const [a, b] = [G[i - 1], G[i]],
        t = (z - a[1]) / (b[1] - a[1]);
      return [a[0] + (b[0] - a[0]) * t + 0.1, z];
    },
    R = (a, b, o) => rumahTepi(D, F, K, W(a), W(b), o),
    lapuk = (f, n, v0, v1, w, s = 0) => {
      for (let i = 0; i < n; i++) {
        const u = undi(i, s, 1) * (f.L - 1.6),
          v = v0 + undi(i, s, 2) * (v1 - v0 - 0.6);
        f(u, u + 0.6 + 1.2 * undi(i, s, 3), v, v + 0.3 + 0.8 * undi(i, s, 4), w[i % w.length], { maju: 0.02 });
      }
    };
  // tembok bata ringan yang belum jadi, besinya mencuat
  await K.jeda();
  R(50.6, 57.4, {
    d: 0.25,
    h: 3,
    warna: '#b3aca0',
    atap: '#a39c90',
    isi: f => {
      if (!K.ringkas) for (let y = 0.4; y < 3; y += 0.42) f(0, f.L, y, y + 0.03, '#8d877c');
      for (let i = 0; i < 4; i++) {
        const u = 0.3 + (i * f.L) / 4;
        for (const e of [0, 0.14])
          D.balok(F.L3(f, u + e, -0.1, 2.9), F.L3(f, u + e + 0.04, -0.1, 3.7), 0.025, '#6d4a3a');
      }
    },
  });
  // rumah bata dua lantai: ujungnya bata ringan, terpal biru, papan dan seng tua, lubang jendela
  await K.jeda();
  R(58, 64.6, {
    d: 7,
    h: 6.6,
    warna: '#a8a39a',
    atap: '#6d6862',
    isi: f => {
      f(0, f.L, 0, 2.9, '#84594a', { b: F.BATA });
      if (!K.ringkas) for (let y = 3.2; y < 6.5; y += 0.42) f(0, f.L, y, y + 0.025, '#87827a');
      f(0.2, 1.7, 5.7, 6.6, '#3f7fb5');
    },
  });
  await K.jeda();
  R(64.6, 75, {
    d: 7,
    h: 5.7,
    warna: '#845645',
    b: F.BATA,
    atap: '#5a534d',
    limas: 1,
    isi: f => {
      f(0, f.L * 0.62, 3, 5.6, '#5f4c40');
      lapuk(f, 9, 3, 5.4, ['#7a6656', '#8b8377', '#4b3d35', '#9a9186'], 1);
      f(f.L * 0.1, f.L * 0.22, 3.7, 4.8, '#1d1b1a', { maju: 0.04 });
      f(f.L * 0.34, f.L * 0.48, 3.7, 4.8, '#1d1b1a', { maju: 0.04 });
      f.kotak(f.L * 0.7, f.L * 0.86, 3.6, 5, 0.08, '#7a6a5c');
      f(f.L * 0.73, f.L * 0.83, 3.75, 4.85, '#1d1b1a', { maju: 0.1 });
      f.kotak(-0.2, f.L + 0.2, 5.6, 5.72, 0.9, '#5b524b', { b: 'seng' });
      lapuk(f, 5, 1.6, 2.8, ['#a39c90', '#6d4438'], 2);
    },
  });
  await K.jeda();
  R(75.4, 88.6, {
    d: 8.5,
    h: 3.5,
    warna: '#744a3c',
    b: F.BATA,
    atap: '#4a4441',
    limas: 1.5,
    isi: f => {
      for (const u of [f.L * 0.2, f.L * 0.52, f.L * 0.84]) f(u - 0.12, u + 0.12, 0, 3.4, '#8f887c');
      f(f.L * 0.85, f.L * 0.95, 2.3, 2.8, '#1f1d1c', { maju: 0.04 });
    },
  });
  // menara bata tiga lantai yang tertutup rambatan
  await K.jeda();
  R(91.6, 101.6, {
    d: 8,
    h: 8.4,
    warna: '#5f5a44',
    atap: '#4f5a38',
    isi: f => f(0, f.L, 0, 8.4, '#3c4d2a', { b: 'rumput' }),
  });
  return F.pasang(await D.jadi());
}
// daun yang merambat di menara bata dan di sepanjang tembok; undiannya dari letaknya sendiri
async function rambatan(K, tanam) {
  const L = [],
    w = (i, s) => {
      const k = 0.24 + 0.16 * undi(i, s, 9);
      return [k * 0.95, k, k * 0.8];
    },
    x = z => 6.11 + (z - 86.3) * -0.168;
  for (let i = 0; i < (K.ringkas ? 40 : 90); i++) {
    const e = i % 3 === 0,
      z = e ? 91.5 : 91.4 + 10.4 * undi(i, 21),
      y = 7.6 * undi(i, 22);
    L.push([x(z) + (e ? 8 * undi(i, 21) : 0.25), z, 0.8 + 0.4 * undi(i, 23), undi(i, 24) * 6.28, w(i, 1), y]);
  }
  for (let i = 0; i < 14; i++) L.push([x(92 + i * 0.7) + 1.5 + 5 * undi(i, 25), 92 + i * 0.7, 0.8, i, w(i, 2), 8.1]);
  const T = [
    [12.6, 52],
    [12.5, 60.4],
    [11.3, 65.4],
    [9.6, 71.4],
    [8.9, 74],
    [7.9, 78.4],
    [6.2, 85.4],
    [5.2, 91.2],
    [4.3, 96.4],
  ];
  T.forEach(([a, b], i) => {
    L.push([a - 0.1, b, 0.5 + 0.3 * undi(i, 26), i, w(i, 3), 1.2]);
    if (!K.ringkas) L.push([a - 0.25, b + 0.3, 0.4, i * 2, w(i, 4), 0]);
  });
  return tanam('semakrambatantimur', 'belukar', L);
}

// deret motor di foto satelit: [x awal, x akhir, z, isi 0..1]; motor menghadap sumbu z
const DERET = [
  [-18.5, -8.5, 43.6, 0.8],
  [-18.5, -8.5, 47, 0.7],
  [-29.5, -23, 51, 0.8],
  [-14, 2.4, 50.6, 0.8],
  [-30, 1.6, 54.4, 0.7],
  [-30, 0.8, 59.4, 0.75],
  [-30, 0.4, 61.8, 0.7],
  [-19, -0.2, 65.6, 0.8],
  [-30, -21, 65.6, 0.6],
  [-30, -1.2, 69.6, 0.7],
  [-16, -2, 73.8, 0.75],
  [-46, -16.4, 84.4, 0.55],
  [-47, -10.4, 88.6, 0.6],
  [-46, -12, 92.6, 0.45],
];
async function letakMotor(K) {
  const { R, rnd } = K,
    letak = deretMotor(K, DERET);
  await K.jeda();
  for (let i = 0; i < 24; i++)
    if (rnd() < 0.8) letak.push([-39.2 + R(-0.4, 0.4), 53 + i * 1.02, Math.PI / 2 + R(-0.12, 0.12)]);
  await K.jeda();
  return letak;
}

// lantai: beton parkiran motor bersudut bulat, jalur paving di sekelilingnya, tanah kerikil di selatan, dan depan tiga gedung
async function tanahTimur({ datar, kanstin, jeda }) {
  const lot = [
    [-6.4, 40.8],
    [6.1, 41.2],
    [5.4, 47.6],
    [3.6, 56.8],
    [1.5, 70.3],
    [0.4, 76.6],
    [-26, 77.4],
    [-29.4, 75.9],
    [-31, 73],
    [-31, 49],
    [-24.6, 48.8],
    [-24.6, 41],
  ];
  await jeda();
  datar(
    4,
    2,
    [
      [-49, 79],
      [-33, 80.5],
      [-33, 97.5],
      [-49, 97.5],
    ],
    0.0,
    { sd: 27 },
  );
  datar(
    6,
    3,
    [
      [-33, 80.6],
      [-0.6, 80.6],
      [-2.6, 83],
      [-5.9, 99.6],
      [-33, 100.4],
    ],
    0.02,
    { sd: 1.3 },
  );
  datar(
    0,
    2,
    [
      [1, 73],
      [-0.3, 81.4],
      [-30, 81.6],
      [-34.4, 79],
      [-36, 74.6],
      [-36, 48.4],
      [-30.6, 48.6],
      [-30.6, 73],
      [-26, 77],
    ],
    0.012,
    { sd: 9 },
  );
  await jeda();
  datar(
    6,
    3,
    [
      [7.3, 41.2],
      [6.6, 47.6],
      [4.9, 56.8],
      [2.8, 70.3],
      [1.7, 76.6],
      [-0.6, 80.6],
      [-6, 80.6],
      [-4, 60],
      [2, 41],
    ],
    0.006,
    { sd: 1.3 },
  );
  datar(6, 3, lot, 0.024, { sd: 1.3 });
  kanstin(
    [
      [-31.1, 49.2],
      [-31.1, 73],
      [-29.5, 76],
      [-26, 77.5],
      [-4.4, 77],
    ],
    false,
    { jenis: 1, h: 0.12, w: 0.14, bl: 1.2, sisi: 1, sd: 21 },
  );
  await jeda();
  datar(
    7,
    0,
    [
      [24.8, 13.2],
      [40, 9.8],
      [60, 5],
      [80, -0.4],
      [104.6, -6.2],
      [106.6, -12],
      [93.4, -8.4],
      [84.4, -5.4],
      [73, -2.2],
      [60, 0],
      [44, 4],
    ],
    0.02,
    { e: () => [3, 3], sd: 1 },
  );
}

// undian tetap dari letak, supaya deret acak bersama tidak bergeser
const h1 = (...q) => {
  const v = Math.sin(q.reduce((t, a, i) => t + a * (12.99 + 47.1 * i), 3.7)) * 43758.5;
  return v - Math.floor(v);
};

// gedung putih: dinding tebal berlubang, kaca masuk 20 cm, ambang, tritisan, AC, talang, dan isi atap
function gedungPutih(D, p, H, tl, buang) {
  for (let i = 0; i < 15; i++) buang(); // jumlah undian jendela lama
  const T = 0.34,
    W = [['#ece5db'], ['#8f9295'], ['#e6e1d8'], ['#e8e3da']].map(q => q[0]),
    F = [0, 1, 2, 3].map(i => D.mukaKe(p, i)),
    [s, u, b, t] = F,
    isi = [[], [], [], []],
    tambah = (i, a, z, v0, v1, o = {}) => isi[i].push([[a, z, v0, v1], o]);
  {
    const k = s.L;
    for (let i = 0; i < 4; i++) {
      const y = i * tl + (i ? 0.15 : 0),
        tegak = q => tambah(0, k * q - 0.62, k * q + 0.62, y + (i ? 0.12 : 0.02), y + 2.62, { palang: 0.72, bagi: 2 }),
        celah = (a, z) => tambah(0, k * a, k * z, y + 1.45, y + 1.98, { bagi: 3 });
      if (i) {
        for (const q of [0.07, 0.4, 0.6, 0.93]) tegak(q);
        celah(0.13, 0.21);
        celah(0.235, 0.34);
        celah(0.66, 0.76);
        celah(0.78, 0.88);
      } else {
        tambah(0, k * 0.07, k * 0.19, 0, 2.7, { gelap: 1 });
        tambah(0, k * 0.215, k * 0.36, 0, 2.7, { gelap: 1 });
        tegak(0.43);
        tegak(0.6);
        tegak(0.93);
        celah(0.68, 0.84);
      }
    }
  }
  for (let i = 1; i < 4; i++) {
    const y = i * tl + 0.15;
    for (const [a, z, o] of [
      [0.5, 1.7, { palang: 0.7, bagi: 2 }],
      [t.L * 0.42, t.L * 0.42 + 0.5, { palang: 0.5 }],
      [t.L - 2.6, t.L - 0.9, { palang: 0.7, bagi: 2 }],
    ])
      tambah(3, a, z, y + 0.45, y + 2.6, o);
    for (let j = 0; j < 5; j++) {
      const c = (b.L * (j + 0.5)) / 5;
      if (h1(i, j, 7) > 0.12) tambah(2, c - 0.58, c + 0.58, y + 0.55, y + 2.45, { palang: 0.74, bagi: 2 });
    }
    for (let j = 0; j < 4; j++) {
      const c = (u.L * (j + 0.5)) / 4;
      tambah(1, c - 0.4, c + 0.4, y + 1.1, y + 2.1, { bagi: 2 });
    }
  }
  tambah(3, 0.8, 3.4, 0, 2.7, { gelap: 1 });
  tambah(3, t.L * 0.5, t.L * 0.5 + 1, 0, 2.15, { pintu: 1 });
  for (let j = 0; j < 4; j++) {
    const c = (b.L * (j + 0.5)) / 4;
    tambah(2, c - 0.5, c + 0.5, 0.9, 2.2, { bagi: 2 });
  }
  F.forEach((f, i) => {
    D.kulit(
      f,
      isi[i].map(q => q[0]),
      0,
      H,
      T,
      W[i],
    );
    f.kotak(-T, f.L + T, H, H + 0.09, T + 0.05, '#8f9090', { mulai: -0.03 });
    f(-T, f.L + T, 0, 0.42, '#77787a', { maju: T + 0.008 });
    isi[i].forEach(([q, o], j) => {
      const h = h1(i, j, 3);
      if (o.gelap) {
        f(q[0], q[1], q[2], q[3], '#1c1b1a', { maju: 0.015 });
        for (let v = 0.2; v < 2.5; v += 0.16) if (i === 3) f(q[0], q[1], v, v + 0.02, '#3d3b38', { maju: 0.03 });
        return;
      }
      if (o.pintu) {
        f(q[0], q[1], q[2], q[3], '#6a5240', { maju: 0.02 });
        f.kotak(q[0] + 0.8, q[0] + 0.86, 1, 1.1, 0.05, '#b8b4a8', { mulai: 0.02 });
        return;
      }
      D.jendela(f, q, T, { ...o, h });
      if (q[1] - q[0] < 1.5 && q[2] > 3 && (i > 1 || h < 0.5))
        f.kotak(q[0] - 0.14, q[1] + 0.14, q[3] + 0.06, q[3] + 0.13, 0.42, '#b9bab6', { mulai: T });
      if (h1(j, i, 9) < 0.24 && q[2] > 3 && q[1] - q[0] < 1.5) {
        const a = q[1] + 0.16,
          kena = (l, r) => isi[i].map(o => o[0]).filter(o => o[0] < r && o[1] > l),
          kaki = Math.max(
            0.4,
            ...kena(a + 0.66, a + 0.78)
              .filter(o => o[3] < q[2])
              .map(o => o[3] + 0.16),
          );
        if (a + 0.9 < f.L && !kena(a - 0.04, a + 0.86).some(o => o[2] < q[2] + 0.24 && o[3] > q[2] - 0.39)) {
          /* tidak menutup jendela sebelah, pipanya berhenti di atas jendela bawah */ f.kotak(
            a,
            a + 0.82,
            q[2] - 0.35,
            q[2] + 0.2,
            0.3,
            '#b9bab4',
            { mulai: T + 0.06 },
          );
          f(a + 0.08, a + 0.52, q[2] - 0.28, q[2] + 0.13, '#45484a', { maju: T + 0.366 });
          f.kotak(a + 0.7, a + 0.74, kaki, q[2] - 0.35, 0.04, '#c9c7be', { mulai: T });
        }
      }
    });
    // sambungan lantai, talang, dan kabel yang ditempel
    for (let j = 1; j < 4; j++) f(-T, f.L + T, j * tl - 0.012, j * tl + 0.012, '#9b9c9a', { maju: T + 0.006 });
    for (const q of i % 2 ? [0.25, f.L - 0.35] : [f.L * (i ? 0.43 : 0.5), f.L - 0.3]) {
      f.kotak(q, q + 0.1, 0.1, H - 0.2, 0.1, i === 1 ? '#7d7f80' : '#c5c6c2', { mulai: T });
      for (let y = 1; y < H; y += 2.1) f.kotak(q - 0.03, q + 0.13, y, y + 0.04, 0.12, '#85868a', { mulai: T });
    }
  });
  // atap: ruang tangga berpintu, tandon di dudukan, pipa, AC, besi sisa cor, tali jemuran, noda genangan
  const y = H - 0.55;
  for (const [x, z, c, r] of [
    [74.8, -7.2, '#2c4f86', 0.62],
    [73.4, -8.2, '#b05a2c', 0.62],
    [79, -19, '#c9cac6', 0.55],
  ]) {
    D.kotak(x, z, 1.4, 1.4, y, y + 0.8, 0.24, '#8e8c86');
    D.tabung(x, z, r, y + 0.8, y + 2.3, c, { n: 14, r1: r * 0.94 });
    D.tabung(x, z, r * 0.35, y + 2.3, y + 2.42, c, { n: 8 });
  }
  const pt = D.mukaKe(D.sudut(77.2, -12.4, 4.4, 4, 0.24), 0, y);
  pt(1.2, 2.1, 0.1, 2.1, '#5c4a3c');
  pt.kotak(1, 2.3, 2.2, 2.28, 0.7, '#a9aaa6');
  D.kotak(77.2, -12.4, 5, 4.6, H + 2.5, H + 2.64, 0.24, '#b4b5b1', { bawah: true });
  for (const [a, z] of [
    [
      [71.6, -9],
      [76, -14.6],
    ],
    [
      [74, -18.4],
      [80, -17],
    ],
    [
      [80.6, -9.6],
      [77.6, -10.4],
    ],
  ])
    D.balok([a[0], y + 0.1, a[1]], [z[0], y + 0.1, z[1]], 0.07, '#b9bab5');
  for (let i = 0; i < 6; i++) {
    const x = 71.2 + i * 1.05,
      z = -17.6 - i * 0.28;
    D.kotak(x, z, 0.84, 0.34, y + 0.1, y + 0.72, 0.24, i % 3 ? '#b5b6b0' : '#8f918e');
  }
  for (let i = 0; i < 14; i++) {
    const [x, z] = [73 + 9 * h1(i, 1), -21 + 15 * h1(i, 2)],
      q = 0.5 + 1.6 * h1(i, 3);
    D.plat(
      Array.from({ length: 7 }, (_, j) => [
        x + Math.cos(j * 0.9) * q * (0.6 + 0.5 * h1(i, j)),
        z + Math.sin(j * 0.9) * q * (0.6 + 0.5 * h1(j, i)),
      ]),
      y + 0.012 + i * 0.001,
      h1(i, 5) < 0.5 ? '#2b2a2a' : '#57544f',
    );
  }
  for (const f of [s, t])
    for (let q = 0.6; q < f.L; q += 2.6) {
      const [x, z] = f.titik(q, -0.1);
      for (const e of [-0.06, 0.06])
        D.balok(
          [x + e, H, z],
          [x + e * 1.6 + 0.05 * (h1(q, e) - 0.5), H + 0.35 + 0.35 * h1(q, 4), z],
          0.018,
          '#6b4030',
        );
    }
}

// perabot kecil di rumah, kos, saung, dan bangunan gerbang: talang, AC, tandon, jemuran, dan barang di kaki dinding
function isiTimur(D) {
  for (const [P, y0, H, n] of [
    [G2, 2.8, 10.4, 1],
    [G3, 0, 11.2, 2],
  ])
    for (const i of [0, 1, 2]) {
      const f = D.mukaKe(P, i);
      for (const q of [0.18, f.L - 0.3]) {
        f.kotak(q, q + 0.09, y0, H - 0.1, 0.09, i === 1 ? '#8c8d8b' : '#bfc0bb', { mulai: 0.02 });
        for (let y = y0 + 1; y < H; y += 1.9)
          f.kotak(q - 0.03, q + 0.12, y, y + 0.04, 0.11, '#77787a', { mulai: 0.02 });
      }
      for (let j = 0; j < 4; j++) {
        const u = 1.2 + (f.L - 3) * h1(i, j, n),
          y = y0 + 3.05 + 3.4 * (j % 2);
        if (h1(j, n, i) < 0.6) {
          f.kotak(u, u + 0.8, y - 0.4, y + 0.14, 0.3, '#b4b5ae', { mulai: 0.08 });
          f(u + 0.08, u + 0.5, y - 0.34, y + 0.08, '#45484a', { maju: 0.386 });
          f.kotak(u + 0.68, u + 0.72, y0, y - 0.4, 0.035, '#c9c7be', { mulai: 0.02 });
        }
      }
      for (const y of [y0 + 3.3, y0 + 6.8]) if (y < H) f.kotak(0, f.L, y, y + 0.09, 0.07, '#a9aaa6', { mulai: 0 });
      f(0, f.L, H - 0.7 - 0.3 * h1(i, n), H - 0.02, '#a8a8a1', { maju: 0.012 });
    }
  for (const [x, z, c] of [
    [98.5, -13, '#2f6da3'],
    [100.2, -12.7, '#b05a2c'],
  ]) {
    D.kotak(x, z, 1.3, 1.3, 10, 12.6, 0.24, '#8d8b86');
    D.tabung(x, z, 0.6, 12.6, 14.1, c, { n: 12, r1: 0.56 });
  }
  // lantai kolong rumah pelana: motor tidak ada, jadi hanya barang: papan, drum, tangga bambu
  for (let i = 0; i < 9; i++) {
    const x = 84.6 + 6 * h1(i, 2),
      z = -19 + 10 * h1(i, 4),
      q = h1(i, 6);
    q < 0.4
      ? D.tabung(x, z, 0.28, -0.1, 0.85, ['#2c4f7a', '#7d3a22', '#3b3d3e'][i % 3], { n: 9 })
      : D.kotak(
          x,
          z,
          0.5 + q,
          0.4 + 0.4 * h1(i, 8),
          -0.1,
          0.3 + 0.5 * h1(i, 9),
          q * 3,
          ['#7c5b3c', '#8f8b82', '#5d3a2c'][i % 3],
        );
  }
  // saung: palang, papan yang copot, tumpukan genteng
  for (let i = 0; i < 4; i++)
    for (const e of [-1, 1])
      D.balok(
        [45 + i * 3.2, 2.35, 13.7 + e * 2.5 + (6.4 - i * 3.2) * 0.06],
        [48.2 + i * 3.2, 2.35, 13.7 + e * 2.5 + (3.2 - i * 3.2) * 0.06],
        0.12,
        '#5d4a3b',
      );
  for (let i = 0; i < 7; i++)
    D.kotak(
      52 + 5 * h1(i, 3),
      12.4 + 3 * h1(i, 5),
      0.3 + h1(i, 7),
      0.3,
      -0.2,
      0.1 + 0.5 * h1(i, 8),
      h1(i, 9) * 3,
      i % 2 ? '#7d3f2c' : '#6f6257',
    );
  {
    const f = D.mukaKe(D.sudut(-24.6, 28.4, 6.4, 5.2, 0.04), 0);
    f.kotak(2.9, 5.6, 2.3, 2.38, 0.5, '#8f8c85');
    f.kotak(6.1, 6.2, 0.1, 3.4, 0.1, '#b9bab5');
    f.kotak(0.2, 0.75, 1.4, 1.95, 0.16, '#a7a8a2');
    for (const u of [3.08, 3.85, 4.62, 5.36]) f.kotak(u, u + 0.05, 0.9, 2.2, 0.09, '#d5d5cf', { mulai: 0.02 });
  }
}
