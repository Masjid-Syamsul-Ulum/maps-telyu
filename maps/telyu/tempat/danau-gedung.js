// Gedung di sekitar danau: rektorat (Gedung Bangkit) dan deret Wiyata. Dipanggil danau.js.
import { fasad, undi } from '../perkakas/fasad.js';
import { PI, elips, kot, BADAN, H, WIYATA } from './danau-denah.js';

export async function rektorat(T, K) {
  const D = K.daerah('rektorat'),
    F = fasad(T, D, K),
    { C, ringkas: hp } = K,
    ABU = '#a9aeb2',
    PUTIH = '#d5d8d8',
    KACA = '#56676f',
    BIRU = '#2c5488',
    HITAM = '#1f2123',
    n = BADAN.length,
    TL = 4;
  for (let i = 0; i < 28; i++) K.rnd(); // undian yang dulu dipakai bak tanaman, supaya mural di bawah tidak bergeser
  await K.jeda();
  D.dinding(BADAN, 0, H, ABU);
  D.dinding(D.geser(BADAN, 0.06), 0, 4.1, HITAM, { b: 'granit' });
  // kaca cermin berkisi: warnanya beda sedikit tiap petak, seperti langit yang terpantul
  const kaca = (f, u0, u1, v0, v1, m, { w = KACA, tebal = 0.035 } = {}) => {
    if (hp) f(u0, u1, v0, v1, w, { b: 'kaca' });
    else
      for (let j = 0, r = Math.max(1, Math.round((v1 - v0) / TL)); j < r; j++)
        f(u0, u1, v0 + ((v1 - v0) * j) / r, v0 + ((v1 - v0) * (j + 1)) / r, w, {
          b: 'kaca',
          k: 0.8 + 0.45 * undi(u0, j, f.titik(0)[0]),
        });
    for (let k = 0; k <= m; k++) {
      const u = u0 + ((u1 - u0) * k) / m;
      f(Math.max(u0, u - tebal), Math.min(u1, u + tebal), v0, v1, PUTIH, { maju: 0.06 });
    }
    for (let y = v0 + 1; y < v1 - 0.4; y += 1) f(u0, u1, y - 0.03, y + 0.03, PUTIH, { maju: 0.06 });
  };
  // tiap potong muka: ruas lengkung penuh kaca berbingkai putih; ruas lurus beralas batu hitam, di atasnya pita kaca tegak di antara panel
  await K.jeda();
  for (let i = 0; i < n; i++) {
    await K.jeda();
    const f = D.mukaKe(BADAN, i),
      L = f.L,
      [ax, az] = BADAN[i],
      [bx, bz] = BADAN[(i + 1) % n],
      depan = az > 226.2 && bz > 226.2 && ax > -505 && ax < -481,
      ujung = (ax < -513.4 && bx < -513.4) || (ax > -469.6 && bx > -469.6);
    if (depan || ujung) {
      const m = Math.max(1, Math.round(L / 1.1));
      kaca(f, 0, L, depan ? 6 : 1, H - 2, m);
      if (depan) {
        f(0, L, 0.4, 3.8, '#12181b', { b: 'kaca', maju: 0.1 });
        f(0, L, 3.8, 6, '#b4b3ad', { maju: 0.1 });
        for (let k = 0; k <= m; k++)
          f(Math.max(0, (L * k) / m - 0.03), Math.min(L, (L * k) / m + 0.03), 0.4, 3.8, '#848b8a', { maju: 0.13 });
        f(0, L, 2.7, 2.76, '#848b8a', { maju: 0.13 });
      }
      for (let j = depan ? 2 : 1; j < 5; j++) {
        f.kotak(0, L, j * TL - 0.14, j * TL + 0.14, 0.3, '#dcdfde');
        if (!hp) f(0, L, j * TL + 0.16, j * TL + 0.24, '#3c4448', { maju: 0.07 });
      }
      if (ujung) f.kotak(-0.02, L + 0.02, H - 2, H + 1, 0.45, '#a9aeb1');
    } else if (L > 8) {
      const m = 3,
        s = (L - 0.8) / m;
      for (let k = 0; k < m; k++) {
        const a = 0.4 + s * k + 0.62,
          b = 0.4 + s * (k + 1) - 0.62;
        kaca(f, a, b, 5.2, H - 1.4, 3, { tebal: 0.045 });
        for (let j = 2; j < 5; j++) f.kotak(a - 0.05, b + 0.05, j * TL + 0.9, j * TL + 1.2, 0.14, '#b7bcbf');
      }
      if (!hp) {
        for (let k = 0; k <= m; k++) {
          const u = 0.4 + s * k;
          f.kotak(Math.max(0, u - 0.34), Math.min(L, u + 0.34), 4.1, H, 0.1, ABU);
          f(u - 0.02, u + 0.02, 4.1, H, '#7d8387', { maju: 0.12 });
        }
        for (let y = 5.2; y < H; y += 2) f(0, L, y - 0.02, y + 0.02, '#80868a', { maju: 0.035 });
      }
      // alas batu hitam: dua kelompok jendela sempit berbingkai putih dan satu pintu kisi
      f.kotak(0, L, 3.95, 4.2, 0.2, '#84898c');
      if (az > 220) {
        const kiri = ax + bx < -986,
          P = kiri
            ? [
                [0.16, 0],
                [0.46, 0],
                [0.83, 1],
              ]
            : [
                [0.84, 0],
                [0.54, 0],
                [0.17, 1],
              ];
        for (const [q, pintu] of P) {
          const c = L * (ax < bx ? q : 1 - q);
          if (pintu) {
            F.dindingkaca(f, c - 1.1, c + 1.1, 0.15, 3, {
              kolom: 3,
              baris: 3,
              kaca: '#141a1d',
              rangka: '#e2e4e2',
              maju: 0.08,
              tonjol: 0,
            });
            continue;
          }
          for (let k = 0; k < 4; k++) {
            const u = c - 1.05 + k * 0.7;
            f(u - 0.25, u + 0.25, 1, 3.1, '#e2e4e2', { maju: 0.08 });
            f(u - 0.17, u + 0.17, 1.08, 3.02, '#14191c', { b: 'kaca', maju: 0.1 });
            if (!hp) f(u - 0.17, u + 0.17, 1.95, 2.01, '#e2e4e2', { maju: 0.12 });
          }
        }
      } else
        for (let k = 0; k < 5; k++)
          F.jendela(f, (L * (k + 0.5)) / 5 - 0.8, (L * (k + 0.5)) / 5 + 0.8, 1.2, 3, {
            bagi: 3,
            kusen: '#e2e4e2',
            kaca: '#14191c',
            maju: 0.08,
          });
    }
  }
  await K.jeda();
  for (const [x, s] of [
    [-504, 1],
    [-482, -1],
  ])
    D.kotak(x + s * 0.1, 226.7, 1.3, 1.9, 0, H, 0, BIRU);
  // pita biru di atas muka lengkung
  await K.jeda();
  {
    const p = elips(-493, 225.8, 11.6, 6.4, 0, 180, 18);
    for (let i = 0; i < 18; i++) {
      const f = D.muka(p[i], p[i + 1], 0, 1),
        g = (p[i][0] + p[i + 1][0]) / 2 + 493,
        h = (p[i][1] + p[i + 1][1]) / 2 - 225.8,
        s = f.N[0] * g + f.N[2] * h > 0 ? f : D.muka(p[i], p[i + 1], 0, -1);
      s.kotak(-0.02, s.L + 0.02, H - 2, H + 1.4, 0.5, BIRU, { mulai: -0.3 });
    }
  }
  await K.jeda();
  D.plat(BADAN, H, '#7d848a');
  D.dinding(BADAN, H, H + 1, ABU);
  D.dinding(D.geser(BADAN, -0.3), H, H + 1, '#8d9295', { dalam: true, kaki: 1 });
  // empat kepala sudut berlis merah, bingkai besi, deret mesin AC
  await K.jeda();
  for (const [x, z] of [
    [-508, 206.6],
    [-477, 206.6],
    [-508, 224],
    [-477, 224],
  ]) {
    await K.jeda();
    D.kotak(x, z, 9, 4.6, H, H + 2.2, 0, '#b6b9ba');
    D.kotak(x, z, 10.4, 5.6, H + 2.2, H + 2.9, 0, '#b0333a', { bawah: true });
    D.plat(D.sudut(x, z, 10, 5.2), H + 2.93, '#a59f92');
  }
  await K.jeda();
  for (const x of [-481, -479.4, -477.8, -476.2, -474.6])
    for (const z of [209.8, 220.8]) D.kotak(x, z, 1.1, 0.5, H + 0.1, H + 1.1, 0, '#d8d9d6');
  // atap lengkung bergelombang dengan lembaran tembus cahaya
  await K.jeda();
  {
    const x0 = -506,
      x1 = -481,
      z0 = 211.4,
      z1 = 219.4;
    D.dinding(kot(x0, z0, x1, z1), H, H + 2.6, '#d6d6d0', { kaki: 1 });
    const m = 10,
      t = i => {
        const a = (PI * i) / m;
        return [(z0 + z1) / 2 - Math.cos(a) * 4.5, H + 2.5 + Math.sin(a) * 2.2];
      };
    for (let i = 0; i < m; i++) {
      const [a, ya] = t(i),
        [b, yb] = t(i + 1);
      for (let k = 0; k < 10; k++) {
        const u = x0 - 0.4 + 2.58 * k,
          v = u + 2.58;
        const N = j => {
          const q = (PI * j) / m,
            l = Math.hypot(Math.sin(q) / 2.2, Math.cos(q) / 4.5);
          return [0, Math.sin(q) / 2.2 / l, -Math.cos(q) / 4.5 / l];
        };
        D.bidang(
          'seng',
          [
            [u, ya, a],
            [v, ya, a],
            [v, yb, b],
            [u, yb, b],
          ],
          [0, 1, (a + b) / 2 - 215.4],
          C(k % 2 && i > 1 && i < 8 && k < 9 ? '#5d707c' : '#a3a194'),
          { arah: [N(i), N(i), N(i + 1), N(i + 1)] },
        );
      }
    }
    for (const x of [x0 - 0.3, x1 + 0.1])
      D.bidang(
        'tembok',
        Array.from({ length: m + 1 }, (_, i) => {
          const [z, y] = t(i);
          return [x, y, z];
        }),
        [x < -493 ? -1 : 1, 0, 0],
        C('#4c5458'),
      );
  }
  // sirip menara bertangga dan busur panel di atasnya
  await K.jeda();
  for (const [a, b, y] of [
    [-501, -485.6, 2.6],
    [-500, -487.6, 4.6],
    [-499, -490, 6.4],
  ]) {
    await K.jeda();
    const c = [-493, 226.6];
    for (let k = 0; k < 6; k++) {
      const u = a + ((b - a) * k) / 6,
        v = a + ((b - a) * (k + 1)) / 6,
        z = q => c[1] - 0.1 + 1.6 * (1 - ((q + 493) / 9) ** 2);
      const f = D.muka([u, z(u)], [v, z(v)], H, -1),
        g = f.N[2] > 0 ? f : D.muka([u, z(u)], [v, z(v)], H, 1);
      g.kotak(0, g.L, 0, y, 0.5, k % 2 ? '#a7adb1' : '#9ba1a5', { mulai: -0.5 });
    }
  }
  await K.jeda();
  D.kotak(-495.6, 226.2, 3.6, 3, H, H + 11, 0, '#a6acb0');
  D.kotak(-495.6, 226.2, 4.6, 4, H + 11, H + 12, 0, '#8f969b', { bawah: true });
  D.kotak(-495.6, 226.2, 3, 2.6, H + 12, H + 12.8, 0, '#8d979e');
  D.kotak(-495.6, 227.75, 1.6, 0.16, H + 7.4, H + 8.2, 0, '#a6232c');
  D.kotak(-495.6, 227.75, 1.6, 0.16, H + 4.4, H + 7, 0, '#c4c9cc');
  await K.jeda();
  {
    const m = 14,
      t = i => {
        const a = (PI * 0.5 * i) / m;
        return [-495.6 + 3 * Math.sin(a), H + 1 + 9 * Math.cos(a) ** 0.8, 225 - 18 * Math.sin(a)];
      };
    for (let i = 0; i < m; i++) D.balok(t(i), t(i + 1), 2.2, i % 2 ? '#a3a9ad' : '#9aa1a5', { h: 1.1 });
    for (const i of [5, 10]) {
      const [x, y, z] = t(i);
      for (const e of [-0.8, 0.8])
        for (const g of [-0.8, 0.8]) D.tabung(x + e, z + g, 0.06, H, y, '#8a8f92', { n: 4, tutup: false });
    }
  }
  // kanopi busur: lisplang pelat abu yang miring, kaca berusuk baja di dalamnya, lalu mangkuk panel di atas teras lobi
  await K.jeda();
  {
    const m = hp ? 14 : 26,
      r = (i, s) => {
        const t = (PI * i) / m;
        return [-493 + 22 * s * Math.cos(t), 226 + 16.3 * s * Math.sin(t)];
      },
      v = (i, s, y) => {
        const [x, z] = r(i, s);
        return [x, y, z];
      },
      luar = i => {
        const [x, z] = r(i, 1);
        return [x + 493, 0, z - 226];
      };
    const sabuk = (s0, y0, s1, y1, w, b, N) => {
      for (let i = 0; i < m; i++) {
        const k = (j => j)(i),
          L = luar(k + 0.5);
        D.bidang(
          b,
          [v(k, s0, y0), v(k + 1, s0, y0), v(k + 1, s1, y1), v(k, s1, y1)],
          N === 1 ? [0, 1, 0] : N === -1 ? [0, -1, 0] : [L[0], N, L[2]],
          C(w, i % 2 ? 0.97 : 1.03),
        );
      }
    };
    sabuk(1, 5.9, 0.93, 6, '#b2b6b7', 'tembok', 1);
    sabuk(1, 5.9, 0.955, 5, '#8f9291', 'tembok', -6);
    sabuk(0.955, 5, 0.9, 5.2, '#7d7f7d', 'tembok', -1);
    sabuk(0.9, 5.2, 0.9, 6, '#9a9d9c', 'tembok', -1);
    sabuk(0.93, 5.95, 0.72, 5.75, '#8fa5ac', 'kaca', 1);
    sabuk(0.9, 5.7, 0.72, 5.6, '#a9bcc2', 'kaca', -1); // kaca dilihat dari atas dan dari bawah
    sabuk(0.74, 5.75, 0.7, 5.2, '#a2a29c', 'tembok', -3);
    sabuk(0.7, 5.2, 0.56, 3.9, '#94948e', 'tembok', -14);
    sabuk(0.56, 3.9, 0.3, 3.9, '#c9c8c1', 'tembok', -1);
    sabuk(0.74, 5.76, 0.5, 5.8, '#b9bcba', 'tembok', 1);
    if (!hp)
      for (let i = 0; i <= m; i++) {
        D.balok(v(i, 0.57, 3.98), v(i, 0.7, 5.17), 0.04, '#4a4b49');
        if (i % 2 === 0) D.balok(v(i, 0.72, 5.62), v(i, 0.92, 5.62), 0.16, '#dfe2e1', { h: 0.3 });
        D.balok(v(i, 1.004, 5.9), v(i, 0.958, 5), 0.03, '#5f6261');
      }
    for (const s of [0.785, 0.85])
      for (let i = 0; i < m; i++) D.balok(v(i, s, 5.62), v(i + 1, s, 5.62), 0.07, '#dfe2e1');
    // batang penahan putih dari dinding ke lisplang, tiang bundar baja
    for (const i of [0.13, 0.24, 0.33, 0.42, 0.5, 0.58, 0.67, 0.76, 0.87]) {
      const a = v(i * m, 0.36, 8.6),
        b = v(i * m, 0.9, 6);
      D.balok(a, b, 0.13, '#eceeec');
    }
    for (const [x, s, t] of [
      [-6.7, 0.9, 0.52],
      [6.7, 0.9, 0.52],
      [-9.4, 0.56, 0.36],
      [-3.3, 0.56, 0.42],
      [3.3, 0.56, 0.42],
      [9.4, 0.56, 0.36],
    ]) {
      const z = 226 + 16.3 * s * Math.sqrt(Math.max(0, 1 - (x / 22 / s) ** 2)),
        at = s > 0.6 ? 5.2 : 3.95;
      D.tabung(-493 + x, z, t, 0.03, at, '#a3a19b', { b: 'logam', n: hp ? 8 : 16, tutup: false });
      if (!hp)
        for (const y of [1.4, 2.8, 4.2])
          if (y < at) D.tabung(-493 + x, z, t + 0.008, y, y + 0.04, '#55534f', { n: 16, tutup: false });
    }
    // teras lobi: undakan batu gelap, ubin krem dengan sisipan hitam, keset merah
    const teras = Array.from({ length: 21 }, (_, i) => r((i / 20) * m, 0.6));
    D.dinding(teras, 0.03, 0.2, '#3a3a38', { kaki: 1 });
    D.plat(teras, 0.2, '#4a4a47');
    const dlm = Array.from({ length: 21 }, (_, i) => r((i / 20) * m, 0.575));
    D.dinding(dlm, 0.2, 0.36, '#3a3a38', { kaki: 1 });
    D.plat(dlm, 0.36, '#d6d1c2');
    if (!hp)
      for (let i = 0; i < 9; i++) {
        const [x, z] = r((0.14 + i * 0.09) * m, 0.5);
        D.plat(D.sudut(x, z, 0.8, 0.8, 0.78), 0.364, '#26272a');
      }
    // di lobi: papan nama kampus, huruf myU, tong tiga warna, pot putih, landaian berpagar
    {
      const f = F.depan([-497.6, 231.9], [-488.4, 231.9]);
      f.kotak(0, f.L, 2.75, 3.75, 0.15, '#e6e4dd');
      F.tulis(f, 0.4, f.L - 0.4, 2.9, 3.6, { teks: ['Telkom University'], warna: '#3c4043' }, { maju: 0.17 });
    }
    {
      const f = F.depan([-486.6, 232.6], [-483.6, 232]);
      f.kotak(0, f.L, 0.36, 0.8, 0.6, '#dcdbd5');
      F.tulis(
        f,
        0.2,
        f.L - 0.2,
        0.8,
        1.9,
        { teks: ['myU'], warna: '#b3282f', huruf: '"Arial Rounded MT Bold", Arial' },
        { maju: 0.3 },
      );
    }
    if (!hp) {
      for (const [i, w] of ['#2f5f9e', '#c9a53a', '#3f7a48', '#a33a35'].entries())
        D.kotak(-503.4 + i * 0.5, 230.2 + i * 0.12, 0.42, 0.4, 0.04, 1, 0, w);
      for (const [x, z] of [
        [-484.6, 240.8],
        [-501.4, 240.8],
        [-485.4, 233.6],
      ]) {
        D.tabung(x, z, 0.34, 0.03, 0.8, '#e3e1da', { n: 12, r1: 0.5 });
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4,
            q = 0.4 + 0.3 * undi(x, i);
          D.balok(
            [x, 0.8, z],
            [x + Math.cos(a) * q, 1.35 + 0.3 * undi(i, z), z + Math.sin(a) * q],
            0.12,
            ['#4e6a34', '#3f5a2e'][i % 2],
            { h: 0.02 },
          );
        }
      }
      for (const z of [231.6, 233.4])
        for (const y of [0.55, 0.95]) D.balok([-503.6, y - 0.2, z], [-500.6, y + 0.15, z], 0.05, '#c6c9c8');
    }
  }
  // bak tanaman batu hitam di depan kanopi dengan huruf GEDUNG BANGKIT berdiri di bibirnya
  await K.jeda();
  {
    const p = [
      [-500.4, 243.3],
      [-485.6, 243.3],
      [-486.2, 245],
      [-489, 245.7],
      [-493, 246],
      [-497, 245.7],
      [-499.8, 245],
    ];
    D.dinding(p, 0, 0.62, HITAM, { b: 'granit' });
    D.plat(p, 0.56, '#4b3f2c');
    for (const [a, b, t, w] of [
      [[-499, 246], [-493.4, 246.25], 'GEDUNG', '#c23c2c'],
      [[-492.6, 246.25], [-486.6, 246], 'BANGKIT', '#e8e8e4'],
    ]) {
      const f = F.depan(a, b);
      for (const [e, k] of [
        [0, '#6f2a22'],
        [0.05, w],
      ])
        F.tulis(
          f,
          0,
          f.L,
          0.58,
          1.62,
          {
            teks: [t],
            warna: k === w ? w : t === 'GEDUNG' ? k : '#8d8e8c',
            tebal: 800,
            huruf: 'Arial, sans-serif',
            ukuran: [1.2],
          },
          { maju: e, titik: 100 },
        );
    }
  }
  // tiga prasasti batu abu dengan bilah merah putih di utara halaman
  await K.jeda();
  for (const [x, z, a, e] of [
    [-470.9, 240.6, 2.75, -1],
    [-471.4, 247.2, 2.9, 1],
    [-472.8, 250.6, 3.2, 1],
  ]) {
    const q = (u, d) => [x + Math.cos(a) * d + Math.sin(a) * u, z + Math.sin(a) * d - Math.cos(a) * u],
      f = F.depan(q(-1.05, 0.16), q(1.05, 0.16));
    D.kotak(x, z, 0.32, 2.1, 0, 2.2, a, '#85888a', { b: 'granit' });
    f(0.45, 1.65, 1.2, 1.8, '#2b2c2d', { maju: 0.02 });
    F.tulis(f, 0.55, 1.55, 1.25, 1.75, { teks: ['PRASASTI', 'GEDUNG BANGKIT'], warna: '#c3c1b8' }, { maju: 0.04 });
    for (const [i, w] of ['#b8322b', '#e4e3de', '#b8322b'].entries()) {
      const u = e > 0 ? 1.55 : -0.35;
      f.kotak(u, u + 0.9, 1.95 - i * 0.36, 2.09 - i * 0.36, 0.14, w, { mulai: 0.02 });
    }
  }
  // unit AC di tanah, papan kecil, dan rangka putih di sisi barat laut
  if (!hp) for (let i = 0; i < 4; i++) D.kotak(-519.6 - i * 0.2, 224.6 + i * 1, 0.4, 0.85, 0.1, 1, 0.3, '#d8d9d6');
  {
    const f = F.depan([-527.4, 216.6], [-527.4, 214]);
    f.kotak(0, f.L, 0.1, 0.9, 0.2, '#e2e2de', { mulai: -0.2 });
    F.tulis(f, 0.2, f.L - 0.2, 0.3, 0.8, { teks: ['Gd. Bangkit'], warna: '#b3282f' }, { maju: 0.02 });
  }
  return F.pasang(await D.jadi());
}

// Grha Wiyata A dan B: tiga lantai, sandaran putih menerus, selasar gelap, tiang merah, atap limas genteng di tiap sayap
export async function wiyata(T, K) {
  const D = K.daerah('wiyata'),
    F = fasad(T, D, K),
    { ringkas: hp } = K,
    TL = 3.6,
    HW = TL * 3,
    MERAH = F.MR,
    PUTIH = '#e6e3da',
    KREM = '#c6bcab',
    AT = F.cat('#8c4c2d');
  const teras = (f, tembok, tiang) => {
    const L = f.L,
      n = Math.max(1, Math.round(L / 4.1)),
      w = L / n;
    if (L < 3.4) return;
    for (let j = 0; j < 3; j++) {
      const y = j * TL;
      if (j) {
        f.kotak(0, L, y - 0.32, y + 1.02, 1.25, tembok, { mulai: -1.25 });
        f(0, L, y + 1.02, y + TL - 0.3, '#5d5750', { maju: -1.23 });
      }
      for (let i = 0; i < n; i++) {
        const a = w * i + 0.35,
          b = w * (i + 1) - 0.35;
        if (!j) F.jendela(f, a, b, 1.7, 2.75, { bagi: 5, kusen: '#4a4541', tirai: 0.25, maju: -1.22 });
        else F.jendela(f, a, b, y + 1.3, y + 2.85, { bagi: 4, kusen: '#3a3734', tirai: 0.2, maju: -1.21 });
        if (!hp && !j && undi(a, f.titik(0)[0]) < 0.62) F.ac(f, a + 1 + undi(b, L), 0.5, { maju: -1.2 });
      }
    }
    F.petak(0.3, L - 0.3, n).forEach(u => f.kotak(u - 0.19, u + 0.19, 0, HW, 0.4, tiang, { mulai: -0.62 }));
    f.kotak(0, L, HW - 0.34, HW, 0.3, tembok, { mulai: -0.7 });
  };
  // ujung sayap: hampir polos, garis lantai, bukaan gelap di satu sudut
  const ujung = (f, gaya, kiri) => {
    const L = f.L,
      A = gaya === 'krem',
      w = A ? KREM : PUTIH,
      G = A ? '#b3a68e' : MERAH;
    f.kotak(0, L, 0, HW, 1.25, w, { mulai: -1.25 });
    for (let j = 1; j < 3; j++) f.kotak(0, L, j * TL - 0.28, j * TL + (A ? -0.02 : 0.32), 0.1, G);
    const c = kiri ? 1.7 : L - 1.7;
    for (let j = 1; j < 3; j++) {
      f(c - 1.05, c + 1.05, j * TL + 1.1, j * TL + 3.05, '#2a2725', { maju: 0.03 });
      if (!hp) f.kotak(c - 0.06, c + 0.06, j * TL + 1.1, j * TL + 3.05, 0.06, w);
    }
    if (!A) for (const u of [0.3, L - 0.3]) f.kotak(u - 0.3, u + 0.3, 0, HW, 0.16, MERAH);
    else
      for (const y of [1.9, 2.6, HW - 1.1])
        f(0, L, y > 9 ? y : y + 4, (y > 9 ? y : y + 4) + 0.07, '#97896f', { maju: 0.02 });
    if (A) {
      f.kotak(0, L, 3.05, 3.34, 0.5, '#8d877a');
      for (const [a, b] of [
        [0.7, L * 0.45],
        [L * 0.5, L - 0.7],
      ]) {
        F.jendela(f, a, b, 0.75, 2.9, { bagi: 6, baris: [1, 1, 1], kusen: '#6b6250', tirai: 0, kaca: '#2a2f2c' });
        if (!hp)
          for (let i = 0; i < 9; i++) {
            const u = a + 0.3 + (b - a - 1) * undi(i, a),
              v = 1 + 1.4 * undi(a, i);
            f(u, u + 0.55, v, v + 0.4, ['#c9c4a8', '#b9b07a', '#d8d5c9'][i % 3], { maju: 0.06 });
          }
      }
    }
  };
  for (const [g, p] of WIYATA.entries()) {
    await K.jeda();
    const dlm = D.geser(p, -1.25);
    D.dinding(dlm, 0, HW, '#d9d5ca');
    D.plat(p, HW, '#6b5a50', { turun: true });
    let i = 0;
    for (const f of F.sisi(p)) {
      await K.jeda();
      if ([10, 14].includes(i)) ujung(f, g ? 'merah' : 'krem', i === (g ? 10 : 14));
      else if (i === 0 || i === 4) ujung(f, 'merah', i === 4);
      else !g && i > 10 && i < 14 ? teras(f, KREM, '#8a867c') : teras(f, PUTIH, MERAH);
      i++;
    }
    const s = (a, b, c, d) => [p[a], p[b], p[c], p[d]]; // atap: empat sayap dan penghubungnya
    const A = g
      ? [
          [-587.6, 288.6],
          [-596.3, 289.7],
          [-586.4, 296.1],
          [-594.9, 298.4],
        ]
      : [
          [-532, 284.6],
          [-541, 285.8],
          [-530.4, 292.3],
          [-539.4, 294.6],
        ];
    for (const q of [
      [p[0], p[1], A[0], p[19]],
      [p[4], p[5], p[6], A[1]],
      [p[16], A[2], p[14], p[15]],
      [A[3], p[9], p[10], p[11]],
    ]) {
      await K.jeda();
      D.limas(q, HW + 0.1, 5, AT, { lebih: 1.3, sejajar: 1, bawah: '#6b6258' });
    }
    const X = p[18][0] + 1.5,
      Y = p[7][0] - 1.5;
    D.limas(kot(X, p[2][1] + 1, Y, p[12][1] - 1), HW + 0.15, 5.4, AT, { lebih: 1, sejajar: 1, bawah: '#6b6258' });
  }
  // gerbang halaman timur Grha Wiyata A: kanopi abu bertulisan, tiang miring, huruf myU merah, serambi di sayap utara dan selatan
  await K.jeda();
  {
    const f = F.depan([-538.9, 333.6], [-528.7, 333]),
      L = f.L;
    f.kotak(-0.4, L + 0.4, 3.5, 3.95, 2.2, '#c6c9c8', { mulai: -1.2 });
    f.kotak(-0.4, L + 0.4, 4.02, 4.16, 0.3, '#e2e3df', { mulai: 0.7 });
    F.tulis(
      f,
      1.9,
      L - 0.4,
      4.15,
      5.15,
      { teks: ['Telkom University'], warna: '#dcdcd6', tebal: 800 },
      { maju: 0.86, titik: 80 },
    );
    f.kotak(0.9, 1.6, 4.2, 5, 0.16, '#a9322c', { mulai: 0.76 });
    for (const u of [0.25, L - 0.25]) {
      f.kotak(u - 0.35, u + 0.35, 0, 3.5, 1.7, '#aeb2b2', { mulai: -0.9 });
      D.balok(F.L3(f, u + (u < 2 ? 0.9 : -0.9), 0.7, 0), F.L3(f, u, 0.7, 3.5), 0.5, '#b9bcbb');
    }
    f(0, L, 0, 3.4, '#2b2826', { maju: -9 });
    const g = F.depan(f.titik(3.2, -4), f.titik(7.4, -4));
    D.kotak(...g.titik(2.1, 0), 4.6, 1.1, 0, 0.75, -0.06, '#a9a69c');
    for (const [e, w] of [
      [0, '#5e1a1c'],
      [0.1, '#c3302f'],
    ])
      F.tulis(
        g,
        0.3,
        3.9,
        0.7,
        2.5,
        { teks: ['myU'], warna: w, tebal: 900, huruf: '"Arial Rounded MT Bold", Arial' },
        { maju: e },
      );
  }
  if (!hp) {
    // bak beton rendah, papan pengumuman, dan lampu bola di depan kedua ujung krem
    for (const [x, z, w, d] of [
      [-522, 335.6, 6.5, 0.9],
      [-545.5, 336.8, 7, 0.9],
      [-517.6, 337, 1.6, 1.6],
      [-550.4, 338, 1.6, 1.6],
    ]) {
      D.kotak(x, z, w, d, 0, 0.55, -0.05, '#a7a49b');
      D.kotak(x, z, w - 0.3, d - 0.3, 0.55, 0.57, -0.05, '#4b4032');
      for (let i = 0; i < w * 1.6; i++) {
        const X = x - w / 2 + 0.4 + (w - 0.8) * undi(i, x),
          h = 0.5 + 0.5 * undi(x, i);
        for (const e of [-0.3, 0, 0.3])
          D.balok([X, 0.55, z], [X + e, 0.55 + h, z + 0.4 * undi(i, e) - 0.2], 0.09, '#44603a', { h: 0.02 });
      }
    }
    for (const [x, z] of [
      [-526.6, 338.6],
      [-541.4, 339.4],
      [-514.6, 337.4],
      [-556.6, 340],
    ]) {
      D.tabung(x, z, 0.045, 0, 2.2, '#2b2d2e', { n: 6, tutup: false });
      F.tulis(F.depan([x - 0.01, z], [x + 0.01, z]), 0, 0.01, 0, 0.01, { teks: [' '] });
      D.tabung(x, z, 0.1, 2.2, 2.34, '#f0efe8', { n: 8, r1: 0.19 });
      D.tabung(x, z, 0.19, 2.34, 2.5, '#f0efe8', { n: 8, r1: 0.1 });
    }
    const b = F.depan([-514, 338.8], [-512.4, 338.6]);
    for (const u of [0.05, b.L - 0.05]) b.kotak(u - 0.04, u + 0.04, 0, 1.6, 0.08, '#3a3d3e');
    F.papan(
      b,
      0,
      b.L,
      0.9,
      1.6,
      { teks: ['GRHA WIYATA', 'CACUK SUDARIJANTO'], warna: '#7a3a34', latar: '#e4e2da' },
      { mulai: 0.08, tebal: 0.05 },
    );
  }
  D.tabung(-533.7, 336.8, 1.5, 0, 0.3, '#cfccc2', { n: 18 });
  D.tabung(-533.7, 336.8, 1.3, 0.3, 0.31, '#4b4032', { n: 18 });
  // peneduh kecil beratap seng dengan bangku merah di depan ujung timur Grha Wiyata B dan di mulut gang
  await K.jeda();
  for (const [x, z, w, d] of [
    [-578, 339.4, 6, 2.8],
    [-558.6, 330, 4.4, 3],
  ]) {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        D.tabung(x + a * (w / 2 - 0.3), z + b * (d / 2 - 0.3), 0.06, 0, 2.6 - b * 0.1, '#d9dad6', {
          n: 6,
          tutup: false,
        });
    D.bidang(
      'seng',
      [
        [x - w / 2, 2.75, z - d / 2],
        [x + w / 2, 2.75, z - d / 2],
        [x + w / 2, 2.5, z + d / 2],
        [x - w / 2, 2.5, z + d / 2],
      ],
      [0, 1, 0],
      K.C('#7a7568'),
    );
    for (const y of [2.68, 2.43])
      D.balok(
        [x - w / 2, y, z + ((y > 2.5 ? -1 : 1) * d) / 2],
        [x + w / 2, y, z + ((y > 2.5 ? -1 : 1) * d) / 2],
        0.06,
        '#5c4b40',
        { h: 0.14 },
      );
    for (const e of [-1.2, 1]) {
      D.kotak(x + e, z, 1.2, 0.8, 0.66, 0.74, 0, '#b3372c', { bawah: true });
      D.tabung(x + e, z, 0.1, 0, 0.66, '#8f2d25', { n: 6, tutup: false });
      for (const k of [-0.75, 0.75]) D.kotak(x + e, z + k, 1.1, 0.3, 0.4, 0.46, 0, '#b3372c', { bawah: true });
    }
  }
  return F.pasang(await D.jadi());
}
