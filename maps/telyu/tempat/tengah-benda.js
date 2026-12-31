// Benda di sisi tengah kampus yang terlihat dari jalan: kanopi motor, pagar, gardu, lampu, teratai, dan rumah kampung di utara jalan selatan.
// Dipanggil tengah.js lewat benda(T, K); kampung() dipanggil dari dalamnya.
import { JALAN } from './kampus.js';
import { diJalan, geserGaris } from '../perkakas/simpang.js';
import { fasad, undi } from '../perkakas/fasad.js';
import { posKaki, rumahTepi } from './timur.js';
import { PI, KANAL, TGr, keTangga } from './tengah-denah.js';

// benda yang terlihat dari jalan di foto 299-435: kanopi motor dan pelataran di timur jalan asrama, naungan sepeda dan gedung seng di
// parkiran Techno Park, gardu listrik, teratai, serta tembok dan rumah kampung di utara jalan selatan (z > 100; sisanya di timur.js)
export async function benda(T, K) {
  const D = K.daerah('bendatengah'),
    F = fasad(T, D, K),
    { ringkas: hp, C } = K;
  // kanopi motor menerus, tiang merah tua di belakang (foto 299-308), lalu undakan lebar dan pelataran berbangku
  await K.jeda();
  F.kanopimotor([-94, 25], [-150, 25]);
  F.kanopimotor([-153.6, 25], [-186.5, 25]);
  for (let i = 0; i < 4; i++)
    D.kotak(-90.4, 25.6 + i * 1.7, 5, 1.7, -0.1, 0.16 + i * 0.15, 0, ['#77766f', '#827f78'][i % 2]);
  D.kotak(-93.05, 27.4, 0.35, 6.8, -0.1, 0.85, 0, '#96938a');
  D.kotak(-87.75, 27.4, 0.35, 6.8, -0.1, 0.85, 0, '#96938a');
  {
    const f = F.depan([-94.2, 21.4], [-93, 21.4]);
    D.tabung(-93.6, 21.5, 0.04, 0, 2.6, '#8f9394', { n: 6 });
    F.papan(f, 0, 1.2, 1.9, 2.3, { teks: ['KELUAR'], latar: '#2f7a4a', warna: '#eef2ec' }, { tebal: 0.04, mulai: 0 });
  }
  await K.jeda();
  for (const x of [-82, -74, -66, -59]) {
    D.kotak(x, 26.6, 1.8, 0.45, 0.42, 0.5, 0, '#3f6fa3', { bawah: true });
    for (const e of [-0.7, 0.7]) D.kotak(x + e, 26.6, 0.1, 0.4, 0, 0.42, 0, '#33363a');
  }
  for (const [x, z] of [
    [-130, 24.2],
    [-113, 24.2],
    [-87, 24.4],
    [-70.4, 25.4],
    [-160, 24.2],
  ])
    ['#2f62a3', '#b5372b', '#c9a02f'].forEach((w, i) => F.tong(x + i * 0.62, z, w));
  for (const x of [-176, -141, -100]) F.rambu(x, 21.3, PI, 'larangparkir');
  // bak pengolahan limbah berpagar pipa krem
  await K.jeda();
  F.pagarpipa(
    [
      [-57.6, 26.7],
      [-46.4, 26.7],
      [-46.4, 33.4],
      [-57.6, 33.4],
      [-57.6, 26.7],
    ],
    { h: 1.05, warna: '#cfc6a6', jarak: 1.9, baris: 3 },
  );
  {
    const f = F.depan([-57.6, 26.6], [-56, 26.6]);
    F.papan(f, 0, 1.6, 1.1, 1.75, { teks: ['IPAL'], latar: '#e6e4da', warna: '#33506e' }, { tebal: 0.04, mulai: 0 });
  }
  // pos jaga di sisi asrama: berkaki, panel oranye, jendela lebar, atap seng
  posKaki(D, F, K, -186.5, 9.6, PI / 2, { s: 2.5, kaki: 0.35, panel: '#b0492c', kusen: '#dedcd2' });
  // pagar kawat galvanis di rumput tepi asrama, terputus di mulut gangnya (foto 299-308)
  await K.jeda();
  for (const [a, b] of [
    [-184.4, -162.4],
    [-157.6, -128.4],
    [-123.6, -94.6],
  ])
    F.pagarkawat(
      [
        [a, 12.7],
        [b, 12.7],
      ],
      1.75,
      { jarak: 2.5, warna: '#b9bdbb', kawat: '#b3b8b6', palang: [0.08, 1] },
    );
  // gudang listrik di seberang pelataran: pintu gelap di kedua ujungnya
  await K.jeda();
  {
    const p = D.sudut(-85.5, 9.4, 7.4, 4.6, 0);
    F.sisi(p).forEach(f => {
      if (f.L < 6) {
        f(f.L / 2 - 0.95, f.L / 2 + 0.95, 0.1, 2.25, '#3b3d3f', { maju: 0.05 });
        f(f.L / 2 - 0.02, f.L / 2 + 0.02, 0.1, 2.25, '#8b8e8f', { maju: 0.06 });
      }
    });
  }
  // naungan sepeda beratap merah dan gedung berpanel di bawah pohon parkiran Techno Park (foto 398-405)
  await K.jeda();
  F.kanopimotor([-113.4, 214.9], [-100, 214.3], {
    dalam: 2.9,
    h: 2.4,
    naik: 0.35,
    jarak: 3.3,
    tiang: '#a8382e',
    atap: '#6b4a44',
    pagar: false,
  });
  D.kotak(-106.7, 214.3, 13.2, 0.14, 0, 2.35, -0.045, '#d9dad6');
  {
    const f = F.depan([-100.2, 214.5], [-113.2, 215.1]),
      m = f.N[2] > 0 ? f : F.depan([-113.2, 215.1], [-100.2, 214.5]);
    for (let y = 0.3; y < 2.3; y += 0.34) m(0, m.L, y, y + 0.04, '#a3a6a4', { maju: 0.02 });
    F.papan(
      m,
      m.L * 0.55,
      m.L * 0.9,
      1.2,
      2,
      { teks: ['TECHNO PARK'], latar: '#b5372b', warna: '#f1efe8' },
      { tebal: 0.04, mulai: 0.02 },
    );
  }
  {
    const p = [
      [-79.4, 229.6],
      [-90.6, 221],
      [-86, 215],
      [-74.6, 223.8],
    ];
    D.dinding(p, 0, 3.1, '#d3d4d0');
    for (const f of F.sisi(p)) {
      F.panel(f, 0.1, f.L - 0.1, 0.2, 3, { w: 1.3, h: 1.4, warna: '#d3d5d3' });
      if (f.L > 9) {
        F.pintu(f, f.L * 0.3, { lebar: 1.6 });
        F.jajar(f, 3, 1.5, 1, 2.2, { a: f.L * 0.45, bagi: 2 });
      }
    }
    D.limas(p, 3.1, 0.9, '#8d9192', { b: 'seng', lebih: 0.5 });
    D.kotak(-93.4, 219.6, 1.8, 1.8, 0, 2.3, 0.6, '#d9d7ce');
    D.limas(D.sudut(-93.4, 219.6, 1.8, 1.8, 0.6), 2.3, 0.7, '#a8382e', { lebih: 0.35 });
  }
  D.plat(
    [
      [31.6, -9.8],
      [31.6, -5.4],
      [34.6, -5.4],
      [34.6, -9.8],
    ].map(a => keTangga(...a)),
    0.033,
    '#a8873f',
    { b: 'hias' },
  );
  // batu peringatan cokelat dan pot di kaki tangga, bola lampu di hutan
  await K.jeda();
  {
    const p = keTangga(30.6, 6.2);
    D.kotak(...p, 0.5, 1.5, 0, 1.35, TGr, '#7a4a38');
    D.kotak(...p, 1, 2.2, 0, 0.3, TGr, '#5d5a54');
    for (const e of [-8.4, -5.8, 8.6]) F.potpalem(...keTangga(30.4, e));
    const t = keTangga(30.4, 11.4),
      f = F.depan(...(q => [q, [q[0] + 0.8, q[1] + 0.55]])(t));
    F.papan(f, 0, 0.95, 0.1, 2.5, { teks: ['P'], latar: '#b5372b', warna: '#f1efe8' }, { tebal: 0.18, mulai: 0 });
  }
  for (const [x, z] of [
    [-131.4, 214.6],
    [-135.6, 220],
    [-97.4, 216.2],
    [-79.2, 239],
    [-134, 243],
    [-122, 250.6],
  ])
    if (!diJalan(x, z, 0.3)) F.bola(x, z, 2.5);
  // gardu tiang berpasangan di tepi kolam dan di tikungan (foto 423, 392)
  await K.jeda();
  for (const [x, z, r] of [
    [-195.4, 187.4, PI / 2],
    [-68.6, 250.4, 2.7],
  ]) {
    const c = Math.cos(r),
      s = Math.sin(r);
    for (const e of [-1.15, 1.15]) D.tabung(x + c * e, z + s * e, 0.17, -0.2, 10.5, '#a29d93', { n: 8, r1: 0.11 });
    for (const y of [9.9, 8.7, 4.6])
      D.balok([x - c * 1.7, y, z - s * 1.7], [x + c * 1.7, y, z + s * 1.7], 0.14, '#6f7072');
    D.kotak(x, z, 1.15, 0.85, 4.7, 6.1, r, '#7d8587', { bawah: true });
    D.kotak(x - c * 1.15, z - s * 1.15, 0.55, 0.45, 1.5, 2.6, r, '#8d9294', { bawah: true });
  }
  // daun teratai di ujung barat kanal (foto 432-435)
  await K.jeda();
  for (let i = 0; i < (hp ? 70 : 480); i++) {
    const x = -193 + 12 * undi(i, 1),
      z = 47.4 + 21 * undi(i, 2) ** 1.3,
      r = (hp ? 0.5 : 0.26) + 0.3 * undi(i, 3);
    if (!K.dalam(KANAL, x, z) || !K.dalam(KANAL, x + 0.5, z)) continue;
    D.plat(
      Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * 1.047) * r, z + Math.sin(k * 1.047) * r]),
      0.012 + 0.01 * undi(i, 4),
      ['#4f7a3c', '#5f8a46', '#3f6a35', '#76923f'][i % 4],
    );
  }
  // lampu jalan pipa tipis berleher miring, di sisi tembok jalan selatan dan di trotoar kolam (foto 374-392, 418-435)
  await K.jeda();
  for (const [g, d, a, b] of [
    [JALAN.selatan[0], -4.6, 104, 246],
    [JALAN.kolam[0], -(JALAN.kolam[1] / 2 + 0.55), 52, 222],
  ]) {
    let sisa = 6;
    const G = geserGaris(g, d);
    for (let i = 1; i < G.length; i++) {
      const [p, q] = [G[i - 1], G[i]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
      for (; sisa < l; sisa += 24) {
        const x = p[0] + ((q[0] - p[0]) * sisa) / l,
          z = p[1] + ((q[1] - p[1]) * sisa) / l;
        if (z < a || z > b || diJalan(x, z, 0.3)) continue;
        D.tabung(x, z, 0.055, 0, 5.4, '#a3a7a5', { n: 6, tutup: false });
        D.balok([x, 5.4, z], [x - n[0] * 0.8, 6.4, z - n[1] * 0.8], 0.06, '#a3a7a5');
        D.balok([x - n[0] * 0.7, 6.35, z - n[1] * 0.7], [x - n[0] * 1.3, 6.7, z - n[1] * 1.3], 0.2, '#3a3c3e', {
          h: 0.07,
        });
      }
      sisa -= l;
    }
  }
  // papan larangan di tepi hutan dan patok kuning di jalan setapak
  await K.jeda();
  {
    const x = -21.4,
      z = 170;
    D.balok([x, 0, z], [x, 1.9, z], 0.07, '#c9c9c4');
    F.papan(
      F.depan([x - 0.3, z - 0.6], [x - 0.1, z + 0.6]),
      0,
      1.2,
      1.2,
      1.9,
      { teks: ['DILARANG', 'MEMANCING'], latar: '#e6e4da', warna: '#a8322c' },
      { tebal: 0.04, mulai: 0 },
    );
  }
  for (const [x, z] of [
    [-48.6, 230],
    [-50.2, 230.8],
    [-51.8, 231.6],
  ])
    if (!diJalan(x, z, 0.3)) D.tabung(x, z, 0.09, 0, 0.9, '#c9a02f', { n: 7 });
  await kampung(D, F, K);
  const G = await D.jadi();
  return F.pasang(G);
}

// tembok panel dan rumah di baliknya, urut dari z 103 sampai tikungan (foto 379-396)
async function kampung(D, F, K) {
  const S = JALAN.selatan[0],
    garis = geserGaris(S, -5.5),
    W = z => {
      let i = 1;
      while (i < garis.length - 1 && garis[i][1] < z) i++;
      const [a, b] = [garis[i - 1], garis[i]],
        t = (z - a[1]) / (b[1] - a[1]);
      return [a[0] + (b[0] - a[0]) * t, z];
    },
    R = (z0, z1, o) => rumahTepi(D, F, K, W(z0), W(z1), o);
  // tembok lamanya berhenti di z 165 (tempat/tult/); ini sambungannya sampai lewat tikungan
  await K.jeda();
  {
    const p = [[-10, 165], ...garis.filter(q => q[1] > 172 && q[1] < 262)];
    D.pagar(p, 2.05, '#a9a59b', '#b9b5aa', { jarak: 2.4, t: 0.16 });
    if (!K.ringkas)
      for (let i = 0; i < p.length - 1; i++) {
        const [a, b] = [p[i], p[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = [(-(b[1] - a[1]) / l) * 0.075, ((b[0] - a[0]) / l) * 0.075];
        for (const y of [0.42, 0.83, 1.24, 1.65])
          D.balok([a[0] + n[0], y, a[1] + n[1]], [b[0] + n[0], y, b[1] + n[1]], 0.02, '#77736a');
        D.balok([a[0] + n[0] * 2, 1.32, a[1] + n[1] * 2], [b[0] + n[0] * 2, 1.32, b[1] + n[1] * 2], 0.035, '#dcdbd6');
      }
  }
  // rumah berlis putih, lalu gudang bata tertutup rambatan
  await K.jeda();
  R(103.6, 111.4, {
    d: 7,
    h: 4.4,
    warna: '#d6d2c8',
    atap: '#7d7a74',
    isi: f => {
      f(0, f.L, 0, 3.2, '#8f8778');
      F.jajar(f, 2, 1.2, 2.5, 3.5, { bagi: 2 });
    },
  });
  // tembok plester cokelat tinggi dan rumah hitam tiga lantai berpipa putih (foto 380)
  await K.jeda();
  R(118.4, 128, {
    d: 9,
    h: 8.6,
    warna: '#8b7962',
    atap: '#6b655c',
    isi: f => {
      for (const [u, v] of [
        [4.1, 2.6],
        [4.7, 2.6],
        [4.1, 3],
        [4.7, 3],
      ])
        f(u, u + 0.42, v, v + 0.28, '#d3cfc4');
      f(f.L - 2.6, f.L - 0.2, 7.7, 8.6, '#d0ccc2');
      for (let i = 0; i < 9; i++) {
        const u = undi(i, 5) * f.L * 0.9;
        f(u, u + 0.5 + undi(i, 6), 2 + undi(i, 7) * 3, 8.4, '#7d6c57', { maju: 0.02 });
      }
    },
  });
  await K.jeda();
  R(128, 137.2, {
    d: 9,
    h: 8.4,
    warna: '#2b2d30',
    atap: '#4a4a48',
    isi: f => {
      for (const u of [0.12, f.L - 0.15]) f.kotak(u - 0.07, u + 0.07, 0.3, 8.4, 0.12, '#dcdcd8');
      f(0, f.L, 8.05, 8.4, '#8f8d88');
      f.kotak(1, 2.3, 4.9, 6.2, 0.05, '#4d4f50');
      f(1.1, 2.2, 5, 6.1, '#101214', { maju: 0.06 });
      for (const [u, a, b] of [
        [3.9, 5, 7.2],
        [3.9, 1.6, 3.4],
        [7.2, 5.2, 7.2],
      ]) {
        f(u, u + 0.75, a, b, '#5a6264');
        if (!K.ringkas)
          for (let y = a; y < b - 0.05; y += 0.37)
            for (const e of [0, 0.37])
              f(u + e + 0.03, u + e + 0.34, y + 0.03, y + 0.34, '#93a0a2', { b: 'kaca', maju: 0.05 });
      }
    },
  });
  // deret rumah genteng rendah, tembok bata berambatan, dan bengkel bata dua lantai berbalkon (foto 382-385)
  await K.jeda();
  R(138.4, 143.6, { d: 8, h: 2.9, warna: '#a59c8c', atap: '#7a4a38', limas: 1.7, pelana: 0 });
  R(144.4, 150, { d: 8, h: 3.1, warna: '#8b8578', atap: '#6d4436', limas: 1.8, pelana: 0 });
  await K.jeda();
  R(151, 167, { d: 0.3, h: 3.5, warna: '#86604e', b: F.BATA, atap: '#5e4a40' });
  await K.jeda();
  R(168, 176.4, {
    mundur: 2.6,
    d: 8,
    h: 6,
    warna: '#8a5c49',
    b: F.BATA,
    atap: '#54504c',
    isi: f => {
      f(0, f.L, 3, 5.7, '#3b352f');
      F.jajar(f, 4, 1.5, 3.9, 5.3, { bagi: 2, kusen: '#8f8d86' });
      f.kotak(0, f.L, 2.75, 3, 1.2, '#6d6a64');
      for (const y of [3.4, 3.8]) D.balok(F.L3(f, 0, 1.15, y), F.L3(f, f.L, 1.15, y), 0.05, '#4b4642');
      f.kotak(-0.4, f.L + 0.3, 5.85, 5.97, 1.7, '#4f5152', { b: 'seng' });
      F.jajar(f, 3, 0.8, 2.2, 2.7, { bagi: 1, kusen: '#c9c5ba' });
    },
  });
  R(176.4, 182.4, {
    mundur: 1.4,
    d: 8,
    h: 7.2,
    warna: '#93806a',
    atap: '#6b655c',
    isi: f => f(0, f.L, 0, 3.4, '#7d5646', { b: F.BATA }),
  });
  // bata tua tiga lantai berjendela putih (foto 385-386)
  await K.jeda();
  R(183.6, 191.4, {
    d: 9,
    h: 6.6,
    warna: '#94796a',
    b: F.BATA,
    atap: '#5d5a55',
    isi: f => {
      f(0, f.L, 0, 6.2, '#8f7a68');
      for (let i = 0; i < 9; i++) {
        const u = undi(i, 31) * (f.L - 1.4),
          v = undi(i, 32) * 5;
        f(u, u + 0.5 + undi(i, 33), v, v + 0.5 + undi(i, 34), '#85604f', { b: F.BATA, maju: 0.04 });
      }
      F.jajar(f, 3, 0.55, 3.6, 4.9, { bagi: 1, kusen: '#cfc8b8' });
      f(0, f.L, 3, 3.15, '#a39a8c', { maju: 0.045 });
    },
  });
  // rumah cat biru kelabu berpipa putih (foto 386)
  await K.jeda();
  R(191.4, 202, {
    d: 15,
    h: 9,
    warna: '#8996a4',
    atap: '#7d7c78',
    isi: f => {
      for (const u of [0.2, 6.2, 7.6, 10.2]) if (u < f.L - 0.2) f.kotak(u - 0.06, u + 0.06, 0.2, 8.8, 0.12, '#dcdcd8');
      for (const [u, v] of [
        [2.2, 4.6],
        [4.1, 4.6],
        [8, 4.8],
        [2.8, 7],
      ]) {
        f(u - 0.1, u + 1.5, v - 0.1, v + 1.5, '#b9bec2');
        f(u, u + 1.4, v, v + 1.4, '#23282c', { b: 'kaca', maju: 0.05 });
        for (const y of [0.45, 0.9]) f(u, u + 1.4, v + y, v + y + 0.06, '#c9ccce', { maju: 0.06 });
      }
      for (let i = 0; i < 9; i++)
        f(2.2 + i * 0.34 + (i > 5 ? 3 : 0), 2.4 + i * 0.34 + (i > 5 ? 3 : 0), 3.1, 3.3, '#3b444c');
      f(0, f.L, 0, 1, '#7b8691');
    },
  });
  // gedung putih kusam tiga lantai, lantai atasnya terbuka (foto 386-388)
  await K.jeda();
  R(202.4, 219, {
    d: 14,
    h: 10.4,
    warna: '#d3d1c9',
    atap: '#8d8a83',
    isi: f => {
      const n = 6,
        w = f.L / n;
      f(0, f.L, 7, 9.9, '#33342f');
      f.kotak(0, f.L, 6.7, 7, 0.5, '#c9c7bf');
      f.kotak(-0.2, f.L + 0.2, 9.9, 10.4, 0.8, '#c4c2ba');
      f.kotak(0, f.L, 7, 7.9, 0.14, '#bfbdb5');
      for (let i = 0; i <= n; i++)
        f.kotak(Math.max(0, i * w - 0.2), Math.min(f.L, i * w + 0.2), 0.2, 9.9, 0.32, '#dcdad3');
      for (let i = 0; i < n; i++) {
        const a = i * w + 0.8,
          b = (i + 1) * w - 0.8;
        if (i % 3 !== 2) F.jendela(f, a, b, 4.3, 5.5, { bagi: 5, kusen: '#8fa3ad', kaca: '#4f6b78', tirai: 0 });
        f(a, b, 2.6, 3.3, '#8b877c');
        if (!K.ringkas)
          for (let u = a; u < b - 0.2; u += 0.34) f(u + 0.05, u + 0.27, 2.68, 3.2, '#4d4b45', { maju: 0.045 });
      }
      for (let i = 0; i < 26; i++) {
        const u = undi(i, 11) * (f.L - 2),
          v = undi(i, 12) * 6;
        f(u, u + 0.5 + 1.4 * undi(i, 13), v, v + 0.3 + 1.5 * undi(i, 14), ['#a9a69c', '#bcb9b0', '#8f8b80'][i % 3], {
          maju: 0.018,
        });
      }
    },
  });
  // sesudah tikungan: tembok blok, rumah genteng, lalu dua rumah modern putih dan oranye (foto 390-395)
  const luar = geserGaris(S, -10.5),
    pada = x => {
      let i = 1;
      while (i < luar.length - 1 && luar[i][0] > x) i++;
      const [a, b] = [luar[i - 1], luar[i]],
        t = (x - a[0]) / (b[0] - a[0]);
      return [x, a[1] + (b[1] - a[1]) * t];
    },
    Q = (x0, x1, o) => rumahTepi(D, F, K, pada(x0), pada(x1), o);
  await K.jeda();
  Q(-33, -43, { d: 8, h: 3.2, warna: '#b9b2a4', atap: '#8a4f3a', limas: 2 });
  Q(-45, -55, { d: 9, h: 3.2, warna: '#c9c4b8', atap: '#7a4536', limas: 2.1 });
  await K.jeda();
  Q(-58, -68.6, {
    d: 11,
    h: 6.8,
    warna: '#dfe0dd',
    atap: '#a7a6a1',
    isi: f => {
      f(f.L * 0.5, f.L * 0.66, 0, 7, '#8d9296');
      f.kotak(f.L * 0.66, f.L, 0, 7.3, 0.7, '#e6e6e2');
      f(f.L * 0.55, f.L * 0.6, 3.4, 6.2, '#262c30', { b: 'kaca', maju: 0.05 });
      F.jendela(f, 1.4, 3, 4, 5.6, { bagi: 2, kusen: '#e9e9e5' });
      f(0, f.L, 3.1, 3.2, '#a9aaa6');
    },
  });
  await K.jeda();
  Q(-69.6, -80, {
    d: 11,
    h: 6.4,
    warna: '#e1ddd3',
    atap: '#7a4a3a',
    limas: 1.6,
    isi: f => {
      for (const u of [0.2, f.L * 0.42]) f.kotak(u, u + 1.9, 0, 6.9, 0.6, '#c77a48');
      F.jendela(f, 2.6, 4, 4, 5.6, { bagi: 2 });
      f.kotak(f.L * 0.62, f.L, 3.2, 3.45, 1.2, '#8a5a42');
      F.jendela(f, f.L * 0.68, f.L - 0.5, 3.9, 5.7, { bagi: 3 });
      f.kotak(f.L * 0.6, f.L + 0.2, 6, 6.2, 1.3, '#5a4a42');
    },
  });
  await K.jeda();
  Q(-82, -90, { d: 9, h: 3.1, warna: '#b3a893', atap: '#5f4034', limas: 2.2 });
  F.menara(-52, 283, { h: 34 });
}
