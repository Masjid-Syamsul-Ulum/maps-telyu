// Tepian danau: bangku, payung, bak tanaman, warung, dan palem kipas, dicocokkan dengan foto 360. Dipanggil danau.js.
import { fasad, undi } from '../perkakas/fasad.js';
import { PI, elips, tepiB, SELASAR, sumbu, SAWIT, tinggiSawit, BONSAI } from './danau-denah.js';

// yang berbaris di tepi jalan utama, bundaran, boulevard, dan selasar di barat rektorat; juga toko dan ATM
export async function tepian(T, K) {
  const D = K.daerah('tepian'),
    F = fasad(T, D, K),
    { ringkas: hp, C } = K,
    KREM = '#e3dcc6',
    BATA = '#a44e3a',
    HIJAU = '#1f6a52',
    HITAM = '#2f3032';
  // bangku putih berkisi: r = arah mukanya
  const bangku = (x, z, r) => {
    const f = F.depan(
        [x - Math.sin(r) * -0.95, z + Math.cos(r) * -0.95].map((v, i) => (i ? v : v)),
        [x + Math.sin(r) * -0.95, z + Math.cos(r) * 0.95],
      ),
      W = '#dddeda',
      g = Math.abs(f.N[0] * Math.cos(r) + f.N[2] * Math.sin(r) - 1) < 0.1 ? f : F.depan(f.titik(f.L), f.titik(0));
    for (const v of hp ? [0.45] : [0, 0.13, 0.26, 0.39])
      g.kotak(0, 1.9, 0.42 + v * 0.02, 0.45 + v * 0.02, hp ? 0.5 : 0.1, W, { mulai: 0.02 + (hp ? 0 : v) });
    for (const v of hp ? [0.65] : [0.54, 0.66, 0.78, 0.9])
      g.kotak(0, 1.9, v, v + (hp ? 0.3 : 0.08), 0.04, W, { mulai: -0.06 - (v - 0.5) * 0.2 });
    for (const u of [0.12, 0.95, 1.78]) {
      D.balok(F.L3(g, u, 0.45, 0), F.L3(g, u, 0.3, 0.42), 0.05, W);
      D.balok(F.L3(g, u, -0.1, 0), F.L3(g, u, -0.12, 0.95), 0.05, W);
    }
  };
  // lampu taman pendek: kaki kotak merah bata, tabung putih bercincin hitam
  const lampuTaman = (x, z) => {
    D.kotak(x, z, 0.5, 0.5, 0, 0.42, 0, '#b4502f');
    D.tabung(x, z, 0.09, 0.42, 1.35, '#e9e9e4', { n: 8 });
    D.tabung(x, z, 0.095, 0.85, 0.97, '#26282a', { n: 8, tutup: false });
  };
  // meja bundar putih dengan kursi besi
  const meja = (x, z, q = 0) => {
    D.tabung(x, z, 0.52, 0.7, 0.74, '#e4e4e0', { n: hp ? 8 : 14 });
    D.tabung(x, z, 0.04, 0, 0.7, '#dcdcd8', { n: 5, tutup: false });
    for (let i = 0; i < (hp ? 2 : 3); i++) {
      const a = q + i * 2.1,
        X = x + Math.cos(a) * 0.98,
        Z = z + Math.sin(a) * 0.98;
      D.kotak(X, Z, 0.48, 0.48, 0.4, 0.44, a, '#d6d8d5', { bawah: true });
      for (const y of [0.58, 0.7, 0.82])
        D.balok(
          [X + Math.cos(a) * 0.26 - Math.sin(a) * 0.24, y, Z + Math.sin(a) * 0.26 + Math.cos(a) * 0.24],
          [X + Math.cos(a) * 0.26 + Math.sin(a) * 0.24, y, Z + Math.sin(a) * 0.26 - Math.cos(a) * 0.24],
          0.04,
          '#d6d8d5',
        );
      for (const e of [-0.2, 0.2]) D.balok([X + e, 0, Z - e], [X + e * 0.8, 0.42, Z - e * 0.8], 0.035, '#d6d8d5');
    }
  };
  // batang sawit berbekas pelepah, dan pot kisi hitam di kakinya; tajuknya dari pohon()
  for (const [z, e] of SAWIT) {
    await K.jeda();
    const x = sumbu(z) + e * 5.9,
      tb = tinggiSawit(z, e);
    D.tabung(x, z, 0.33, 0.9, tb, '#4a4034', { n: hp ? 6 : 9, r1: 0.27, tutup: false });
    if (!hp)
      for (let k = 0; k < tb * 5 - 5; k++) {
        const a = k * 2.4,
          y = 1.2 + k * 0.2;
        D.balok(
          [x + Math.cos(a) * 0.26, y, z + Math.sin(a) * 0.26],
          [x + Math.cos(a) * 0.42, y + 0.26, z + Math.sin(a) * 0.42],
          0.17,
          k % 3 ? '#3d352b' : '#5a5040',
          { h: 0.06 },
        );
      }
    D.tabung(x, z, 0.66, 0.05, 1.12, '#2c2b2a', { n: hp ? 8 : 14, r1: 0.82, tutup: false });
    D.tabung(x, z, 0.8, 0.98, 0.99, '#3f3629', { n: 10 });
    if (!hp) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 10) * PI,
          c = Math.cos(a),
          s = Math.sin(a);
        D.balok([x + c * 0.69, 0.08, z + s * 0.69], [x + c * 0.86, 1.16, z + s * 0.86], 0.07, '#46443f', { h: 0.025 });
      }
      for (const [y, r] of [
        [0.42, 0.755],
        [0.8, 0.81],
      ])
        D.tabung(x, z, r, y, y + 0.07, '#46443f', { n: 14, tutup: false });
    }
  }
  for (const [z, e] of [
    [272.8, -1],
    [295.4, -1],
    [302.8, -1],
    [320.4, -1],
    [274.6, 1],
    [289.6, 1],
    [255.4, -1.7],
  ]) {
    await K.jeda();
    bangku(sumbu(Math.max(262, z)) + e * 6.1, z, e > 0 ? PI : 0);
  }
  await K.jeda();
  if (!hp) {
    const x = sumbu(281) - 6.2,
      z = 280.4,
      W = '#dcddd9';
    for (const e of [-1.05, 1.05]) {
      for (const s of [-0.75, 0.75]) D.balok([x + s, 0, z + e], [x, 2.35, z + e], 0.08, W);
      D.balok([x - 0.5, 0.75, z + e], [x + 0.5, 0.75, z + e], 0.05, W);
    }
    D.balok([x, 2.35, z - 1.1], [x, 2.35, z + 1.1], 0.08, W);
    for (const e of [-0.7, 0.7])
      for (const s of [-0.15, 0.2]) D.balok([x, 2.3, z + e], [x + s, 0.55, z + e], 0.025, '#a99a7a');
    D.kotak(x, z, 0.5, 1.5, 0.5, 0.56, 0, W, { bawah: true });
    D.kotak(x - 0.24, z, 0.05, 1.5, 0.56, 1.05, 0, W, { bawah: true });
  } // ayunan
  await K.jeda();
  for (let z = 266; z < 334; z += 15)
    for (const e of [-1, 1]) if (e < 0 || z < 310) lampuTaman(sumbu(z) + e * 9.5, z + 2);
  lampuTaman(-501.6, 336.6);
  for (const [x, z, r] of [
    [sumbu(264) - 5, 262.4, 0],
    [sumbu(264) + 5, 262.4, PI],
  ]) {
    D.tabung(x, z, 0.055, 0, 5.8, '#8d9190', { n: 7, r1: 0.04, tutup: false });
    D.kotak(x + Math.cos(r) * 0.3, z, 1.3, 0.55, 5.8, 5.86, 0, '#39434c', { bawah: true });
    D.balok([x, 5.2, z], [x + Math.cos(r) * 1.2, 5.45, z], 0.05, '#c4c6c3');
  } // lampu surya di mulut halaman
  // cemara udang yang dipangkas bertingkat di kedua sudut mulut halaman: batang saja, daunnya dari pohon()
  for (const [x, z] of BONSAI) {
    D.balok([x, 0, z], [x + 0.3, 1, z + 0.2], 0.34, '#6b5a48');
    D.balok([x + 0.3, 1, z + 0.2], [x - 0.2, 2.1, z], 0.26, '#6b5a48');
    D.balok([x - 0.2, 2, z], [x, 3.5, z - 0.1], 0.16, '#6b5a48');
  }
  await K.jeda();
  meja(-477, 257, 0.4);
  meja(-479.6, 260.4, 1.3);
  meja(-474.8, 254, 2);
  // toko: kotak krem, panel tembok hijau, tiang bata, lisplang merah, tenda garis merah putih di atas pintu
  await K.jeda();
  {
    const [x, z, w, d] = [-478.4, 322.5, 6, 11],
      p = D.sudut(x, z, w, d, 0),
      HT = 3.9;
    D.dinding(p, 0, HT, KREM);
    D.plat(p, HT - 0.25, '#8b8a84');
    D.dinding(D.geser(p, 0.04), 0, 0.5, HITAM);
    D.dinding(D.geser(p, 0.14), HT - 0.1, HT + 0.08, BATA);
    D.plat(D.geser(p, 0.14), HT + 0.08, BATA);
    const tenda = (f, a, b) => {
      const y = 2.95,
        n = Math.round((b - a) / 0.28),
        e = 1;
      for (let i = 0; i < (hp ? 1 : n); i++) {
        const u = hp ? a : a + ((b - a) * i) / n,
          v = hp ? b : a + ((b - a) * (i + 1)) / n,
          W = i % 2 ? '#e9dcd2' : '#b8423e';
        D.bidang(
          'tenda',
          [F.L3(f, u, 0.04, y), F.L3(f, v, 0.04, y), F.L3(f, v, e, y - 0.5), F.L3(f, u, e, y - 0.5)],
          [f.N[0], 2, f.N[2]],
          C(W),
        );
        D.bidang(
          'tenda',
          [F.L3(f, u, e, y - 0.5), F.L3(f, v, e, y - 0.5), F.L3(f, v, e, y - 0.7), F.L3(f, u, e, y - 0.7)],
          f.N,
          C(W),
        );
      }
    };
    const pilar = (f, U) => U.forEach(u => f.kotak(Math.max(0, u - 0.2), Math.min(f.L, u + 0.2), 0, HT, 0.14, BATA)),
      hitam = (f, U) => U.forEach(u => f.kotak(u - 0.12, u + 0.12, 0, HT - 0.1, 0.1, HITAM)),
      ijo = (f, a, b) => {
        f(a, b, 0.55, 3.4, HIJAU, { maju: 0.05 });
        if (!hp) {
          for (let v = 1; v < 3.3; v += 0.42) f(a, b, v, v + 0.025, '#17513f', { maju: 0.06 });
          f(a, b, 0.5, 0.58, BATA, { maju: 0.06 });
        }
      },
      pintu = (f, c, l = 1.8) => {
        F.pintu(f, c, { lebar: l, tinggi: 2.2, bingkai: HITAM, kaca: '#23282b', v: 0.1, maju: 0.05 });
        for (const [e, y] of [
          [-0.4, 1.2],
          [0.35, 1.3],
        ])
          f(c + e - 0.16, c + e + 0.16, y, y + 0.42, '#dfe3e2', { maju: 0.09 });
      };
    const lubang = (f, a, b) => {
      for (let i = 0; i < 5; i++) {
        const u = a + ((b - a) * (i + 0.5)) / 5;
        f(u - 0.09, u + 0.09, 3.12, 3.3, HITAM);
      }
    };
    const S = F.sisi(p),
      Mk = q => S.find(f => f.N[0] * q[0] + f.N[2] * q[1] > 0.9),
      s = Mk([-1, 0]),
      b = Mk([0, -1]),
      t = Mk([0, 1]),
      u = Mk([1, 0]); // s = ke jalan, kirinya barat
    pilar(s, [0.2, s.L - 0.2]);
    hitam(s, [1.75, 4.65, 7.75]);
    ijo(s, 1.9, 4.5);
    ijo(s, 7.9, 10.55);
    pintu(s, 6.2);
    lubang(s, 4.8, 7.6);
    tenda(s, 4.5, 7.9);
    pilar(b, [0.2, b.L - 0.2]);
    lubang(b, 1, 5);
    tenda(b, 1, 5);
    F.jendela(b, 1.4, 4.6, 0.9, 2.3, { bagi: 2, kusen: HITAM, tirai: 0 });
    pilar(t, [0.2, t.L - 0.2]);
    pintu(t, t.L / 2 - 0.6, 2.4);
    f3(t);
    ijo(u, 1, 4.6);
    ijo(u, 6, 10);
    pilar(u, [0.2, u.L - 0.2]);
    function f3(f) {
      f(0.5, f.L - 0.5, 2.75, 2.85, HITAM);
    }
    {
      const [X, Z] = t.titik(0.1, 0.2);
      D.kotak(X - 0.1, Z + 0.4, 0.1, 0.8, 2.7, 3.3, 0, '#e4e8ec', { bawah: true });
    } // kotak nama
    for (const [X, Z, q] of [
      [-483.2, 316.4, 0.3],
      [-483.4, 319.4, 1.2],
      [-483.2, 326, 2.2],
      [-481.4, 313.8, 0],
    ])
      meja(X, Z, q);
    for (const Z of [321.4, 325.2]) {
      D.tabung(-481.9, Z, 0.2, 0, 0.4, '#d8d5cb', { n: 9, r1: 0.27 });
      if (!hp)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4;
          D.balok(
            [-481.9, 0.4, Z],
            [-481.9 + Math.cos(a) * 0.35, 0.9 + 0.3 * undi(i, Z), Z + Math.sin(a) * 0.35],
            0.16,
            '#4b6b38',
            { h: 0.02 },
          );
        }
    }
    D.tabung(-483.4, 328.4, 0.95, 0, 0.32, '#c5c1b6', { n: 14 });
    D.tabung(-483.4, 328.4, 0.8, 0.32, 0.33, '#4b4032', { n: 14 });
  }
  // payung meja di belakang toko
  await K.jeda();
  for (const [x, z] of [
    [-474, 313],
    [-473.4, 334.4],
  ]) {
    D.tabung(x, z, 0.05, 0, 2.5, '#6b5a48', { n: 6, tutup: false });
    D.tabung(x, z, 1.7, 2.2, 2.85, '#a86a52', { n: 8, r1: 0.05, tutup: false });
    D.plat(elips(x, z, 1.68, 1.68, 0, 315, 7), 2.2, '#6d4436', { turun: true });
    D.tabung(x, z, 0.6, 0.68, 0.74, '#8a5a44', { n: 10 });
  }
  // ATM: kaca berbingkai putih di antara pilar krem, lisplang jingga tebal, hurufnya berdiri di atas atap
  await K.jeda();
  {
    const [x, z, w, d] = [-471.8, 345, 5, 12],
      p = D.sudut(x, z, w, d, 0);
    D.dinding(p, 0, 2.9, '#e6d6a6');
    const o = D.sudut(x, z, w + 1.7, d + 1.5, 0);
    D.dinding(o, 2.85, 3.75, F.cat('#b53a22'));
    D.plat(o, 3.75, F.cat('#8f3220'));
    D.plat(o, 2.85, '#c9b894', { turun: true });
    F.sisi(p).forEach(f => {
      const depan = f.N[0] < -0.9;
      f(0, f.L, 0, 0.25, '#8a8578', { maju: 0.04 });
      if (depan) {
        const n = 6,
          l = f.L / n;
        for (let i = 0; i < n; i++) {
          F.dindingkaca(f, i * l + 0.22, (i + 1) * l - 0.22, 0.2, 2.6, {
            kolom: 2,
            baris: 2,
            kaca: i % 3 === 1 ? '#8ea0a2' : '#4a585c',
            rangka: '#e9ebe9',
            tonjol: 0,
          });
          if (!hp && i % 2)
            f(i * l + 0.4, i * l + 1, 0.9, 1.9, ['#2f62a4', '#c96a2a', '#2f8a7a'][i >> 1], { maju: 0.07 });
        }
        F.kolom(f, F.petak(0, f.L, n), 0, 2.9, { lebar: 0.34, tonjol: 0.12, warna: '#e6d6a6' });
        const g = F.depan(f.titik(3.2, 0.3), f.titik(8.8, 0.3));
        for (const [e, k] of [
          [0, '#55595b'],
          [0.06, '#a9adad'],
        ])
          F.tulis(g, 0, g.L, 3.75, 4.6, { teks: ['ATM CENTER'], warna: k, tebal: 800 }, { maju: e, titik: 90 });
      } else F.jendela(f, 1, f.L - 1, 0.9, 2.4, { bagi: 3, kusen: '#e9ebe9' });
    });
    F.rambu(-477.6, 350.4, PI, 'lurus', { h: 2.4 });
    F.tong(-476, 338.6, '#2f6da3');
  }
  // penunjuk arah di sudut bundaran, papan peta kampus di seberangnya ada di selatan.js
  F.penunjuk(-504.8, 335.2, 0.9, ['FIT', 'FEB'], [['Rektorat', '#2f62a4']], { h: 2.9 }); // totem biru berpuncak merah miring di taman sudut
  {
    const f = F.depan([-508.6, 335.4], [-507.3, 334.5]),
      L = f.L;
    f.kotak(0, L, 0.1, 2.5, 0.28, '#2660a8', { mulai: -0.28 });
    D.bidang(
      'tembok',
      [F.L3(f, 0, 0.01, 2.3), F.L3(f, L, 0.01, 2.5), F.L3(f, L, 0.01, 2.95), F.L3(f, 0, 0.01, 2.55)],
      f.N,
      C('#c5432f'),
    );
    F.tulis(
      f,
      0.15,
      L - 0.15,
      1.2,
      2.1,
      { teks: ['Grha Wiyata', 'Telkom University'], warna: '#e8edf2' },
      { maju: 0.02 },
    );
    for (let i = 0; i < 4; i++) f(0.2, L - 0.3, 0.45 + i * 0.16, 0.51 + i * 0.16, '#b9cde2', { maju: 0.02 });
  }
  // sisi barat jalan lapangan: bangku hijau, rambu, tiang lampu hitam
  await K.jeda();
  for (const [x, z] of [
    [-534.6, 339.6],
    [-560, 341.6],
  ]) {
    D.kotak(x, z, 2.1, 0.42, 0.42, 0.48, -0.05, '#2f8a66', { bawah: true });
    for (const e of [-0.8, 0.8]) D.kotak(x + e, z, 0.08, 0.36, 0, 0.42, 0, '#2a5a48', { atap: false });
  }
  F.rambu(-549.6, 341, PI / 2, 'larangparkir', { h: 2.3 });
  F.rambu(-585.4, 344, PI / 2 + PI, 'larangparkir', { h: 2.5 });
  F.tong(-581.6, 341.4, '#2f8a66');
  F.tong(-513.8, 248.4, '#d9b32c');
  for (const x of [-546, -584])
    D.tabung(x, 341.6 - (x + 546) * 0.05, 0.06, 0, 6, '#2b2d2f', { n: 6, r1: 0.045, tutup: false });
  // boulevard: tiang lampu di belakang trotoar, palem kipas di median
  await K.jeda();
  for (let z = 366; z < 432; z += 22)
    for (const e of [-1, 1]) {
      const x = tepiB(z, e < 0 ? 1 : 4) + e * 2.35;
      D.tabung(x, z, 0.07, 0, 6.2, '#b9bbb8', { n: 6, r1: 0.045, tutup: false });
      D.balok([x, 6.1, z], [x - e * 1.3, 6.4, z], 0.05, '#b9bbb8');
      D.kotak(x - e * 1.5, z, 0.6, 0.2, 6.36, 6.46, 0, '#d3d5d2', { bawah: true });
    }
  for (let i = 0; i < 7; i++) {
    await K.jeda();
    kipas(D, K, (tepiB(361 + i * 11.5, 2) + tepiB(361 + i * 11.5, 3)) / 2, 361 + i * 11.5, 2 + 0.8 * undi(i, 5));
  }
  for (let i = 0; i < 7; i++) {
    const z = 364.8 + i * 11.5,
      x = (tepiB(z, 2) + tepiB(z, 3)) / 2 - 0.2;
    for (let k = 0; k < (hp ? 7 : 16); k++) {
      const a = k * 2.4,
        l = 0.55 + 0.3 * undi(k, z),
        c = Math.cos(a),
        s = Math.sin(a),
        m = [x + c * l * 0.55, 0.2 + 0.5 * undi(z, k) + 0.15, z + s * l * 0.55];
      D.balok([x, 0.16, z], m, 0.13, '#5f7a58', { h: 0.03 });
      D.balok(m, [x + c * l * 1.1, m[1] + 0.05, z + s * l * 1.1], 0.07, '#6b8763', { h: 0.02 });
    }
  } // agave
  // selasar beratap seng lengkung bertiang putih di barat rektorat
  await K.jeda();
  {
    const W = '#d9dbdb',
      S = SELASAR,
      q = (i, e) => {
        const a = S[Math.max(0, i - 1)],
          b = S[Math.min(S.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [S[i][0] - ((b[1] - a[1]) / l) * e, S[i][1] + ((b[0] - a[0]) / l) * e];
      },
      lung = hp
        ? [
            [-1.9, 2.55],
            [0, 2.95],
            [1.9, 2.55],
          ]
        : [
            [-1.9, 2.5],
            [-1, 2.82],
            [0, 2.95],
            [1, 2.82],
            [1.9, 2.5],
          ];
    for (let i = 0; i < S.length; i++) {
      await K.jeda();
      if (i)
        for (let k = 1; k < lung.length; k++) {
          const [e, y] = lung[k - 1],
            [g, h] = lung[k],
            a = q(i - 1, e),
            b = q(i, e),
            c = q(i, g),
            d = q(i - 1, g);
          D.bidang(
            'seng',
            [
              [a[0], y, a[1]],
              [b[0], y, b[1]],
              [c[0], h, c[1]],
              [d[0], h, d[1]],
            ],
            [0, 1, 0],
            C('#a6a9a6'),
          );
        }
      for (const e of [-1.35, 1.35]) {
        const [x, z] = q(i, e);
        D.kotak(x, z, 0.55, 0.55, 0, 0.4, i, '#b1aea6');
        D.balok([x, 0.4, z], [x, 2.2, z], 0.13, W);
        const [X, Z] = q(i, e * 1.4),
          [U, V] = q(i, e * 0.3);
        D.balok([x, 2, z], [X, 2.5, Z], 0.08, W);
        D.balok([x, 2, z], [U, 2.86, V], 0.08, W);
        if (i) {
          const [A, B] = q(i - 1, e);
          D.balok([A, 2.6, B], [x, 2.6, z], 0.08, W);
          const mx = (A + x) / 2,
            mz = (B + z) / 2;
          D.kotak(mx, mz, 0.5, 0.5, 0, 0.35, i, '#b1aea6');
          D.balok([mx, 0.35, mz], [mx, 2.6, mz], 0.13, W);
        }
      }
    }
  }
  return F.pasang(await D.jadi());
}

// palem kipas kebiruan di median: tajuk daun kipas yang bilahnya memancar dan merunduk di ujung
function kipas(D, K, x, z, h) {
  const { ringkas: hp, C } = K,
    y0 = h + 0.25;
  D.tabung(x, z, 0.2, 0.1, h, '#4d443a', { n: hp ? 6 : 9, r1: 0.14, tutup: false });
  const n = hp ? 10 : 20,
    m = hp ? 7 : 15;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + undi(x, z) * 6,
      e = 1.35 - (1.6 * i) / n,
      c = Math.cos(a),
      s = Math.sin(a),
      u = [c * Math.cos(e), Math.sin(e), s * Math.cos(e)],
      v = [-s, 0, c],
      lt = 1.15 + 0.4 * undi(i, z),
      P = [x + u[0] * lt, y0 + u[1] * lt, z + u[2] * lt],
      l = 1.35 + 0.35 * undi(z, i),
      w = ['#7b8c78', '#66785f', '#8b9b88', '#55684f'][i % 4];
    D.balok([x, y0 - 0.2, z], P, 0.06, '#9aa07c');
    for (let k = 0; k < m; k++) {
      const t = (k / (m - 1) - 0.5) * 3.5,
        q = t + 1.75 / (m - 1),
        f = (t, r, j) => [0, 1, 2].map(o => P[o] + (u[o] * Math.cos(t) + v[o] * Math.sin(t)) * r - (o === 1 ? j : 0)),
        L = l * (0.72 + 0.28 * Math.cos(t * 0.8));
      D.bidang(
        'tenda',
        [P, f(t - 1.75 / (m - 1), L * 0.5, 0), f(t, L, 0.09 * L * L), f(q, L * 0.5, 0)],
        [u[0] * -0.4, 1, u[2] * -0.4],
        C(w, 0.85 + 0.3 * undi(k, i)),
      );
    }
  }
}
