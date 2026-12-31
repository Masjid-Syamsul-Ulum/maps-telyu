// Bangunan sisi barat kampus: auditorium, gudang, toko, kantin, musala, asrama, dan selasarnya. Dipanggil barat.js.
import { rinci } from '../perkakas/rinci.js';
import { JALAN } from './kampus.js';
import { diJalan } from '../perkakas/simpang.js';
import { fasad, undi } from '../perkakas/fasad.js';
import {
  PI,
  kot,
  GUDANG,
  TELKOMART,
  RIUNG,
  ATM,
  ASRAMA,
  UTILITAS,
  PUTRI,
  MUSHOLA,
  SELASAR,
  sumbu,
  median,
  TEMBOK,
  W0,
  BAMBU,
  BERINGIN,
} from './barat-denah.js';

export async function bangunan(K, T) {
  const D = K.daerah('barat'),
    A = rinci(D, K),
    F = fasad(T, D, K),
    hp = K.ringkas,
    C = K.C,
    MR = '#b5352c',
    GEN = '#6f4c3f',
    PUTIH = '#e6e4dc';
  A.sepanjang(...JALAN.barat, { jarak: 30, mulai: 14 });
  // gerbang ke jalan raya: dua tiang bata, pos jaga, palang terbuka
  const S = JALAN.barat[0],
    [a, b] = [S.at(-5), S.at(-4)],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [-u[1], u[0]],
    r = Math.atan2(u[1], u[0]),
    P = (s, e) => [a[0] + u[0] * s + n[0] * e, a[1] + u[1] * s + n[1] * e];
  await K.jeda();
  for (const e of [-4.7, 4.7]) {
    D.kotak(...P(L * 0.5, e), 0.8, 0.8, 0, 2.7, r, '#a8553f');
    D.kotak(...P(L * 0.5, e), 1, 1, 2.7, 2.86, r, '#d9d8d2');
  }
  {
    const [x, z] = P(L * 0.5 - 3.4, 6.2);
    D.kotak(x, z, 2.6, 2.2, 0, 2.5, r, '#dcdad2');
    D.kotak(x, z, 3.4, 3, 2.5, 2.72, r, '#a8363c', { bawah: true });
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(D.sudut(x, z, 2.6, 2.2, r), i);
      f(0.35, f.L - 0.35, 1, 2.1, '#262d31', { b: 'kaca' });
    }
  }
  {
    const [x, z] = P(L * 0.5 - 1.4, 4.4),
      [X, Z] = P(L * 0.5 - 1.4, 3.5);
    D.kotak(x, z, 0.3, 0.3, 0, 1.05, r, '#c23b36');
    D.balok([x, 1, z], [X, 4.9, Z], 0.09, '#e3e3df');
    for (const t of [0.25, 0.55, 0.85])
      D.balok(
        [x + (X - x) * t, 1 + 3.9 * t, z + (Z - z) * t],
        [x + (X - x) * (t + 0.13), 1 + 3.9 * (t + 0.13), z + (Z - z) * (t + 0.13)],
        0.1,
        '#c23b36',
      );
  }

  // ---------- gedung auditorium: ruang besar berdinding putih dengan atap pelana landai, keliling lantai bawahnya beratap genteng cokelat,
  // menara kecil di tiap sudut ----------
  await K.jeda();
  {
    const [x0, z0, x1, z1] = [-613, 154, -585, 181.6],
      I = kot(x0 + 1.4, z0 + 1.6, x1 - 1.4, z1 - 1.6),
      Q = kot(x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.3),
      xt = -599.2,
      h0 = 6,
      h1 = 7.2;
    D.dinding(Q, 0, 3, '#ddd6c8');
    D.dinding(I, 2.9, h0, PUTIH, { kaki: 1 });
    D.limas(I, h0, h1 - h0, '#8f8c88', { b: 'seng', lebih: 0.35, sejajar: 1, pelana: true, ujung: PUTIH });
    for (const z of [z0 + 1.25, z1 - 1.25])
      for (const s of [-1, 1])
        D.balok([s < 0 ? x0 + 1 : x1 - 1, h0 + 0.02, z], [xt + 0.2, h1 + 0.04, z], 0.1, MR, { h: 0.2 });
    for (const x of [x0 + 1.05, x1 - 1.05]) D.balok([x, h0, z0 + 1.2], [x, h0, z1 - 1.2], 0.1, MR, { h: 0.24 });
    F.sisi(I).forEach((f, i) => {
      if (hp && i === 0) return;
      const m = Math.floor(f.L / 6);
      for (let k = 0; k < m; k++) {
        const c = (f.L * (k + 0.5)) / m;
        if (i === 2 && Math.abs(c - f.L / 2) < 2) continue;
        for (const e of [-1, 1])
          F.jendela(f, c + e * 0.95 - 0.42, c + e * 0.95 + 0.42, 4.6, 5.2, { bagi: 1, kusen: '#cfcac0', tirai: 0 });
        if (!hp) f(c - 0.2, c + 0.2, 4.75, 5.1, '#3a3632');
      }
    });
    F.sisi(Q).forEach((f, i) => {
      const depan = i === 2,
        U = depan
          ? [
              [3.2, 9.4],
              [18.2, f.L - 3.2],
            ]
          : [[3.2, f.L - 3.2]];
      f.kotak(0, f.L, 0, 0.55, 0.22, '#b9b3a6');
      f.kotak(0, f.L, 0.55, 0.68, 0.26, MR);
      for (const [p, q] of U) {
        F.tritis(f, p, q, 2.72, { mulai: -1.05, dalam: 2.55, naik: 1.3, warna: GEN, lis: '#8d3a30' });
        const m = Math.max(1, Math.round((q - p) / 4.4));
        if (!hp)
          for (let k = 0; k < m; k++) {
            const c = p + ((q - p) * (k + 0.5)) / m,
              k0 = [f.titik(c - 0.1, 0.1), f.titik(c + 0.8, 0.1), f.titik(c + 1.4, 1), f.titik(c + 0.5, 1)];
            D.bidang(
              'hias',
              k0.map(([x, z], j) => [x, (j < 2 ? 3.49 : 2.96) + 0.03, z]),
              [f.N[0], 2, f.N[2]],
              C('#c9cbc6'),
            );
            for (const e of [-0.9, 0, 0.9])
              f(c + e - 0.14, c + e + 0.14, 0.95, 2.3, '#2b2926', { b: 'kaca', maju: 0.04 });
          }
        for (const c of F.petak(p + 0.1, q - 0.1, m)) {
          f.kotak(c - 0.2, c + 0.2, 1, 2.7, 1.1, MR);
          f.kotak(c - 0.27, c + 0.27, 0, 1, 1.18, '#a99a84');
        }
      }
    });
    // menara sudut: putih, tiang merah di sudutnya, jendela tegak bersekat merah, atap limas
    for (const [x, z] of [
      [x0 + 1.7, z1 - 1.7],
      [x1 - 1.7, z1 - 1.7],
      [x0 + 1.7, z0 + 1.7],
      [x1 - 1.7, z0 + 1.7],
    ]) {
      const p = D.sudut(x, z, 3.4, 3.4);
      D.dinding(p, 0, 6.2, PUTIH);
      F.sisi(p).forEach(f => {
        for (const c of [0.24, f.L - 0.24]) {
          f.kotak(c - 0.24, c + 0.24, 1, 6.2, 0.12, MR);
          f.kotak(c - 0.28, c + 0.28, 0, 1, 0.2, '#a99a84');
        }
        f(1.2, 2.2, 3.7, 5.7, '#25292b', { b: 'kaca' });
        for (const y of [3.62, 4.4, 5.05]) f.kotak(y < 4 ? 1 : 0.5, f.L - (y < 4 ? 1 : 0.5), y, y + 0.1, 0.22, MR);
        f(1.45, 1.95, 0.9, 2.2, '#2b2926', { b: 'kaca' });
      });
      D.limas(p, 6.2, 0.95, GEN, { lebih: 0.55 });
      D.dinding(D.geser(p, 0.56), 6.1, 6.24, '#7d5545', { kaki: 1 });
    }
    // serambi: dua pilar merah, papan nama, pintu gelap, undakan tegel, dan atap limas rendah
    await K.jeda();
    const B = kot(xt - 4.2, z1 - 2, xt + 4.2, z1 + 2.8),
      f = F.sisi(B)[2];
    D.dinding(B, 2.3, 3.5, PUTIH, { kaki: 1 });
    D.plat(B, 2.3, '#9b958a', { turun: true });
    D.limas(B, 3.5, 1.5, GEN, { lebih: 0.55 });
    D.dinding(D.geser(B, 0.56), 3.36, 3.54, '#9c3a35', { kaki: 1 });
    F.kolom(f, [0.5, f.L - 0.5], 0.9, 3.5, { lebar: 0.95, tonjol: 0.25, warna: MR });
    for (const [x, z] of [
      [xt - 3.7, z1 + 2.3],
      [xt + 3.7, z1 + 2.3],
    ]) {
      D.kotak(x, z, 0.95, 1, 0.9, 2.4, 0, MR);
      D.kotak(x, z, 1.1, 1.15, 0, 0.95, 0, '#a99a84');
    }
    f.kotak(1, f.L - 1, 2.86, 3, 0.1, MR);
    F.tulis(
      f,
      2,
      f.L - 2,
      2.36,
      2.8,
      { teks: ['AUDITORIUM'], warna: '#a8342b', tebal: 800 },
      { maju: 0.06, titik: 110 },
    );
    for (const c of [2.1, f.L - 2.1]) f(c - 0.5, c + 0.5, 3.06, 3.4, '#34383a', { b: 'kaca' });
    const g = F.sisi(Q)[2],
      c0 = xt - x0 - 0.5;
    g(c0 - 2.6, c0 + 2.6, 0.4, 2.3, '#7d3b2c', { maju: 0.06 });
    F.dindingkaca(g, c0 - 1.7, c0 + 1.7, 0.4, 2.2, {
      kolom: 4,
      baris: 2,
      kaca: '#1f2628',
      rangka: '#565b5c',
      maju: 0.08,
      tonjol: 0,
    });
    for (let k = 0; k < 3; k++)
      D.kotak(
        xt,
        z1 + 1.9 - k * 0.2,
        8 - k * 0.2,
        5 - k * 0.8,
        k * 0.12,
        (k + 1) * 0.12,
        0,
        k % 2 ? '#a55b40' : '#96513a',
      );
    // kanopi putih di jalur turun penumpang, tembok batu putih berlogo di sisi selatannya, dan landaian bersusur baja
    const W = '#e2e3df',
      KN = [
        [-602.7, 183.4],
        [-596.3, 183.4],
        [-596.3, 191.4],
        [-602.7, 191.4],
      ];
    D.bidang(
      'seng',
      KN.map(([x, z], i) => [x, i < 2 ? 3.62 : 3.3, z]),
      [0, 1, 0],
      C('#dcdcd6'),
    );
    D.bidang(
      'tembok',
      KN.map(([x, z], i) => [x, i < 2 ? 3.58 : 3.26, z]),
      [0, -1, 0],
      C('#b9b7b0'),
    );
    for (const [p, q] of [
      [1, 2],
      [2, 3],
      [3, 0],
    ])
      D.balok(
        [KN[p][0], p === 1 || p === 0 ? 3.6 : 3.28, KN[p][1]],
        [KN[q][0], q === 0 || q === 1 ? 3.6 : 3.28, KN[q][1]],
        0.1,
        W,
        { h: 0.2 },
      );
    for (const x of [-602.4, -596.6])
      for (const z of hp ? [190.8] : [184.9, 190.8]) {
        D.balok([x, 0, z], [x, 3.3, z], 0.15, W);
        if (!hp) D.balok([x, 2.6, z], [x + Math.sign(-599.5 - x) * 0.8, 3.3, z], 0.08, W);
      }
    const tb = F.depan([-602.7, 190.9], [-602.7, 186.2]);
    D.kotak(-602.85, 188.5, 0.26, 4.9, 0, 2.15, 0, '#d9d7cf');
    if (!hp) {
      const t = F.depan([-602.71, 190.9], [-602.71, 186.1]);
      F.tulis(
        t,
        1.2,
        2.1,
        1.1,
        2,
        (g, w, h) => {
          g.fillStyle = '#b5352c';
          g.beginPath();
          g.arc(w / 2, h / 2, w * 0.42, 0, 7);
          g.fill();
        },
        { maju: 0.02 },
      );
      for (const y of [0.55, 0.8, 1.05]) {
        D.balok([-603.3, y, 191], [-603.3, y + 0.3, 185.6], 0.045, '#c9cccc');
        D.balok([-605, y, 191], [-605, y + 0.3, 185.6], 0.045, '#c9cccc');
        D.balok([-605, y + 0.3, 185.6], [-609, y + 0.3, 185.6], 0.045, '#c9cccc');
      }
      for (let z = 185.8; z < 191.2; z += 1.3)
        for (const x of [-603.3, -605]) D.balok([x, 0, z], [x, 1.2, z], 0.05, '#c9cccc');
      D.plat(kot(-604.9, 185.6, -603.4, 192.4), 0.12, '#6d8a76');
    }
    // sekat bilah gelap di selatan serambi
    {
      const p = kot(-613.4, 185.2, -608.8, 188.4);
      D.dinding(p, 0, 2.35, '#2e332f', { b: hp ? 'tembok' : 'bilah' });
      D.plat(p, 2.35, '#8d918c');
      if (!hp)
        F.sisi(p).forEach(f => {
          for (let u = 0.15; u < f.L; u += 0.3) f.kotak(u - 0.05, u + 0.05, 0, 2.3, 0.05, '#252a26');
        });
    }
    // gudang terbuka beratap seng di utara gedung
    {
      const p = GUDANG;
      D.limas(p, 3, 1.7, '#8f9594', { b: 'seng', lebih: 0.5, sejajar: 1, pelana: true, ujung: '#a3a8a6' });
      for (const [x, z] of D.geser(p, -0.3)) D.balok([x, 0, z], [x, 3, z], 0.16, W);
      for (const z of [173, 178])
        for (const x of [p[0][0] + 0.3, p[1][0] - 0.3]) D.balok([x, 0, z], [x, 3, z], 0.16, W);
      if (!hp) for (let i = 0; i < 3; i++) for (const x of [-581.5, -576.5]) A.meja(x, 171 + i * 4, PI / 2);
    }
  }

  // ---------- parkiran utara ----------
  await K.jeda();
  F.pos(-622.6, 207.4, PI, { nama: 'POS 02' });
  F.jeruji(-629.6, 205.6, 0.2, 2, 1.3);
  F.payung(-615.9, 207.6, { warna: '#8e3b30', r: 1.6, kursi: false });
  if (!hp) A.meja(-615.9, 207.6, PI / 2, '#d5d5ce');
  const seng = (p, { w = 1.55, h = 2.5, warna = '#a3a6a2', jarak = 4.6, W = '#dfe0dc' } = {}) => {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        q = (u, e, y) => [a[0] + t[0] * u - t[1] * e, y, a[1] + t[1] * u + t[0] * e],
        m = Math.max(1, Math.round(l / (hp ? jarak * 2 : jarak)));
      for (const s of [-1, 1]) {
        D.bidang(
          'seng',
          [q(-0.2, s * w, h), q(l + 0.2, s * w, h), q(l + 0.2, 0, h + 0.38), q(-0.2, 0, h + 0.38)],
          [-t[1] * s * 0.3, 1, t[0] * s * 0.3],
          C(warna, s > 0 ? 1 : 0.94),
        );
        D.balok(q(0, s * w * 0.94, h - 0.03), q(l, s * w * 0.94, h - 0.03), 0.05, W, { h: 0.1 });
      }
      for (let k = 0; k <= m; k++) {
        if (k === m && i < p.length - 1) break;
        const u = Math.min(l - 0.1, Math.max(0.1, (l * k) / m));
        for (const e of [-1.05, 1.05]) {
          const o = q(u, e, 0);
          if (diJalan(o[0], o[2], 0.3)) continue;
          D.balok([o[0], 0.3, o[2]], [o[0], h, o[2]], 0.12, W);
          if (hp) continue;
          D.kotak(o[0], o[2], 0.5, 0.5, 0, 0.32, 0, '#a5a39a');
          D.balok([o[0], h - 0.5, o[2]], q(u, e * 1.4, h), 0.06, W);
          D.balok([o[0], h - 0.5, o[2]], q(u, e * 0.5, h + 0.2), 0.06, W);
        }
      }
    }
  };
  for (const p of SELASAR) {
    await K.jeda();
    seng(p, { warna: p === SELASAR[0] ? '#7f8482' : '#96938d' });
  }
  if (!hp)
    for (let x = -592; x < -574; x += 3) {
      D.kotak(x, 188.9, 2.2, 0.42, 0.42, 0.48, 0, W0, { bawah: true });
      for (const e of [-0.9, 0.9]) D.balok([x + e, 0, 188.9], [x + e, 0.9, 188.9], 0.05, W0);
      D.balok([x - 0.9, 0.9, 189.1], [x + 0.9, 0.9, 189.1], 0.05, W0);
    }
  const lentera = (x, z) => {
    D.balok([x, 0, z], [x, 1.7, z], 0.06, '#dfe0dc');
    if (!hp) {
      D.kotak(x, z, 0.2, 0.2, 1.7, 1.98, 0, '#f0e6c8');
      D.limas(D.sudut(x, z, 0.2, 0.2), 1.98, 0.12, '#d9dad6', { b: 'tembok', lebih: 0.06 });
    }
  };
  for (const [x, z] of [
    [-615.6, 191.6],
    [-606.2, 191.4],
    [-595.2, 191.8],
    [-579, 191.2],
    [-562, 191.2],
    [-560, 226],
    [-580, 226.4],
    [-600, 226.8],
  ])
    lentera(x, z);
  F.rambu(-589, 191.6, PI / 2, 'parkir', { h: 2.4 });
  F.rambu(-592, 224.6, -PI / 2, 'parkir', { h: 2.4 });
  // papan pemberitahuan bertiang dua
  const papan = (x, z, hadap, w, y0, y1, isi, { tiang = '#d5d6d2', bingkai = '#cfd0cb' } = {}) => {
    const c = Math.cos(hadap),
      s = Math.sin(hadap),
      q = e => [x + e * s, z - e * c],
      f = F.depan(q(-w / 2), q(w / 2));
    for (const e of [-w / 2 + 0.12, w / 2 - 0.12]) {
      const [X, Z] = q(e);
      D.balok([X, 0, Z], [X, y1, Z], 0.08, tiang);
    }
    F.papan(f, 0, w, y0, y1, isi, { warna: bingkai, mulai: 0.05, tebal: 0.05 });
    D.dinding(D.sudut(x, z, 0.04, w, hadap), y0, y1, '#a9aaa5', { kaki: 1 });
  };
  papan(-585, 224.8, -PI / 2, 1.5, 1.5, 2.6, {
    teks: ['PARKIR TAMU', 'REKTORAT DAN', 'AUDITORIUM'],
    latar: '#e8e7e1',
    warna: '#4d4f50',
  });
  papan(-566, 191.4, PI / 2, 1.3, 1.6, 2.5, { teks: ['AREA PARKIR', 'KAMPUS'], latar: '#e8e7e1', warna: '#4d4f50' });
  papan(
    -592,
    207.6,
    PI / 2,
    0.9,
    1.4,
    2.4,
    { teks: ['TITIK', 'KUMPUL'], latar: '#2f8a66', warna: '#e8efe9' },
    { bingkai: '#2f8a66' },
  );
  const larangan = {
    teks: ['DILARANG', 'merokok, berjualan,', 'membawa hewan'],
    ukuran: [1.1, 0.7, 0.7],
    latar: '#c5533b',
    warna: '#f0ede4',
  };
  papan(-615.4, 194.6, 1.15, 1.2, 1.5, 2.5, larangan);

  // ---------- jalan utama barat: rambu, zebra, lampu median, papan peta, lentera batu ----------
  await K.jeda();
  const tepi = (n, z, e) => [sumbu(n, z) + e, z];
  for (const z of [89, 114, 140, 162, 181]) F.rambu(...tepi('baratutara', z, 3.3), -PI / 2, 'larangparkir');
  for (const z of [92, 117, 139, 168, 191]) F.rambu(...tepi('baratselatan', z, -3.3), PI / 2, 'larangparkir');
  const kembar = (x, z, hadap) => {
    const c = Math.cos(hadap),
      s = Math.sin(hadap);
    D.balok([x - c * 0.1, 0, z - s * 0.1], [x - c * 0.1, 1.5, z - s * 0.1], 0.09, '#dcddd9');
    for (const [e, j] of [
      [-0.33, 'serong'],
      [0.33, 'masuk'],
    ])
      F.rambu(x + e * s, z - e * c, hadap, j, { h: 1.7, s: 0.62, tanpaTiang: true });
  };
  kembar(-644.95, 82.4, -PI / 2 - 0.5);
  kembar(-639.8, 191.9, PI / 2);
  kembar(-640.6, 223.7, -PI / 2);
  for (const n of ['baratutara', 'baratselatan'])
    for (let i = 0; i < 6; i++) {
      const x = sumbu(n, 133) - 2.25 + i * 0.9;
      D.plat(kot(x - 0.24, 131.4, x + 0.24, 134.6), 0.034, '#d2d1ca', { b: 'hias' });
    }
  D.plat(kot(median(133) - 0.7, 131.8, median(133) + 0.7, 134.2), 0.16, '#8d8a80');
  for (const z of [88, 113, 138, 164, 189]) {
    const x = median(z);
    D.tabung(x, z, 0.12, 0, 1.6, '#2c2e2f', { n: hp ? 5 : 8 });
    D.tabung(x, z, 0.08, 1.6, 7.6, '#b4b7b6', { n: hp ? 5 : 8, r1: 0.055, tutup: false });
    for (const s of [-1, 1]) D.balok([x, 7.4, z], [x + s * 1.6, 8, z], 0.06, '#b4b7b6');
    if (!hp) for (const s of [-1, 1]) D.kotak(x + s * 1.9, z, 0.7, 0.24, 7.95, 8.06, 0, '#d3d5d2', { bawah: true });
  }
  papan(
    -630,
    78.8,
    -2.5,
    2.9,
    1.9,
    5,
    (g, w, h) => {
      // papan peta kampus: bidang jalan, gedung, dan taman yang disederhanakan
      g.fillStyle = '#eceae3';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#c9dcae';
      g.beginPath();
      for (const [x, y] of [
        [0.12, 0.3],
        [0.4, 0.12],
        [0.62, 0.2],
        [0.9, 0.24],
        [0.82, 0.55],
        [0.58, 0.74],
        [0.3, 0.7],
        [0.2, 0.5],
      ])
        g.lineTo(x * w, y * h);
      g.fill();
      g.strokeStyle = '#f4efd8';
      g.lineWidth = w * 0.03;
      for (const l of [
        [
          [0.2, 0.4],
          [0.5, 0.45],
          [0.85, 0.4],
        ],
        [
          [0.45, 0.15],
          [0.5, 0.45],
          [0.55, 0.7],
        ],
        [
          [0.7, 0.22],
          [0.68, 0.55],
        ],
      ]) {
        g.beginPath();
        for (const [x, y] of l) g.lineTo(x * w, y * h);
        g.stroke();
      }
      ['#d9795a', '#e0b050', '#7fa8c4', '#cf8a9a'].forEach((c, k) => {
        g.fillStyle = c;
        for (let i = 0; i < 7; i++)
          g.fillRect(
            (0.22 + 0.56 * undi(i, k)) * w,
            (0.24 + 0.36 * undi(k, i, 3)) * h,
            w * (0.04 + 0.05 * undi(i, k, 5)),
            h * 0.045,
          );
      });
      g.fillStyle = '#8a8c88';
      for (let i = 0; i < 6; i++)
        for (const x of [0.12, 0.55]) g.fillRect(x * w, (0.79 + i * 0.03) * h, w * 0.3, h * 0.009);
      g.fillStyle = '#b5352c';
      g.fillRect(w * 0.72, h * 0.04, w * 0.2, h * 0.035);
    },
    { tiang: '#6d5a4c' },
  );
  F.rambu(-632.6, 77.4, -PI / 2 - 0.5, 'larangparkir', { h: 2.3 });
  // lentera batu di atas umpak putih di keempat sudut simpang parkiran
  for (const [x, z] of [
    [-631.6, 198.4],
    [-647.6, 200.8],
  ]) {
    D.kotak(x, z, 1, 1, 0, 0.75, 0, '#d5d3cb');
    D.kotak(x, z, 0.6, 0.6, 0.75, 1.05, 0, '#4b4d4c');
    D.kotak(x, z, 0.4, 0.4, 1.05, 1.4, 0, '#3a3c3b');
    D.kotak(x, z, 0.66, 0.66, 1.4, 1.5, 0, '#4b4d4c');
    D.tabung(x, z, 0.16, 1.5, 1.72, '#4b4d4c', { n: 6, r1: 0.05 });
  }
  // tong hijau di samping zebra dan saluran beruji di mulut parkiran
  D.kotak(-633.8, 136.4, 0.8, 0.6, 0.1, 1, 0, '#2f8a4e');
  D.kotak(-633.8, 136.4, 0.86, 0.66, 1, 1.08, 0.1, '#26743f');

  // ---------- promenade: kanopi putih, meja, dan bola warna di tepi petak bunga ----------
  await K.jeda();
  for (let z = 224; z < 334; z += 7.4) {
    const x = -641.6 + (z - 218) * 0.0402,
      p = [
        [x - 1.9, 2.75, z - 2.7],
        [x + 1.9, 2.75, z - 2.7],
        [x + 1.9, 2.75, z + 2.7],
        [x - 1.9, 2.75, z + 2.7],
      ],
      m = p.map(([a, , c]) => [x + (a - x) * 0.38, 3.12, z + (c - z) * 0.38]),
      c = [x, 3.8, z];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        N = [(p[i][0] + p[j][0]) / 2 - x, 2, (p[i][2] + p[j][2]) / 2 - z];
      D.bidang('tenda', [p[i], p[j], m[j], m[i]], N, C('#e6e3d8'));
      D.bidang('tenda', [m[i], m[j], c], N, C('#e6e3d8'));
    }
    D.tabung(x - 2.1, z, 0.1, 0, 3.4, '#e2e3e0', { n: hp ? 5 : 8 });
    D.balok([x - 2.1, 3.35, z], [x, 3.95, z], 0.12, '#e2e3e0');
    if (hp) continue;
    D.balok([x - 2.1, 2.6, z], [x - 1.2, 3.55, z], 0.07, '#e2e3e0');
    A.meja(x + 0.1, z, PI / 2, '#8d9694');
    D.kotak(x - 2.1, z, 0.4, 0.4, 0, 0.16, 0, '#b1ada2');
  }
  {
    const W = ['#b8322b', '#2a5fae', '#e4e3dc', '#2f7d4e', '#c9702f', '#2a5fae'];
    for (let i = 0; i < 24; i++) {
      const z = 221 + i * 3.7,
        x = -641.7 + (z - 218) * 0.0402 - 2.5;
      for (let k = 0; k < (hp ? 1 : 5); k++) {
        const y0 = hp ? 0 : -0.34 + k * 0.136,
          y1 = hp ? 0.6 : y0 + 0.136,
          q = y => Math.sqrt(Math.max(0.001, 0.1156 - y * y));
        D.tabung(x, z, hp ? 0.3 : q(y0), 0.34 + (hp ? -0.3 : y0), 0.34 + (hp ? 0.3 : y1), W[i % 6], {
          n: hp ? 5 : 10,
          r1: hp ? 0.3 : q(y1),
          tutup: hp,
        });
      }
    }
  }

  // ---------- gerbang keluar barat: dua payung lengkung gelap di satu tiang, palang, tembok dan pagar kawat ----------
  await K.jeda();
  {
    const [x, z] = [-625.6, 63.6],
      t = [0.77, -0.64],
      N = [-0.64, -0.77]; // t = arah jalan keluar, N = melintang ke arah tembok
    const q = (u, e, y) => [x + t[0] * u + N[0] * e, y, z + t[1] * u + N[1] * e],
      m = hp ? 3 : 6,
      y = e => 3.95 + 0.75 * Math.sin(PI * (0.18 + 0.8 * e)) - 1.1 * e * e;
    D.balok(q(0, 0, 0), q(0, 0, 4.4), 0.2, '#d9dad6');
    D.kotak(x, z, 0.5, 0.5, 0, 0.4, -0.7, '#c9a02f');
    for (const s of [-1, 1]) {
      const w = s < 0 ? 3.4 : 5.2;
      for (let k = 0; k < m; k++) {
        const [a, b] = [k / m, (k + 1) / m];
        for (const n of [1, -1])
          D.bidang(
            'seng',
            [
              q(-1.9, s * w * a, y(a) + n * 0.015),
              q(1.9, s * w * a, y(a) + n * 0.015),
              q(1.9, s * w * b, y(b) + n * 0.015),
              q(-1.9, s * w * b, y(b) + n * 0.015),
            ],
            [0, n, 0],
            C('#454a4c'),
          );
        if (!hp)
          for (const u of [-1.9, 0, 1.9])
            D.balok(q(u, s * w * a, y(a) - 0.05), q(u, s * w * b, y(b) - 0.05), 0.07, '#33383a');
      }
    }
    F.palang(...[0, 2].map(i => q(-2.6, -0.3, 0)[i]), PI + Math.atan2(t[1], t[0]), 1, 3.4);
    for (const [u, e] of [
      [-1, -1.4],
      [0.6, -1.6],
    ]) {
      const p = q(u, e, 0);
      D.kotak(p[0], p[2], 1.1, 0.45, 0, 0.85, -0.7, '#c23b2c');
    }
    F.kerucut(...[0, 2].map(i => q(-2.4, -1.4, 0)[i]));
  }
  D.pagar(TEMBOK.slice(2), 2.5, '#8d8679', '#787165');
  F.pagarkawat(
    [
      [-658, 69.4],
      [-651, 68.8],
      [-646.6, 67.4],
      [-642, 64.2],
      [-636.4, 58.6],
    ],
    1.35,
    { jarak: 3.2, warna: '#5d5048', kawat: '#54483f', palang: [0.1, 0.96], t: 0.06 },
  );
  D.tabung(-646, 66.4, 0.09, 0, 7.6, '#3b3a38', { n: hp ? 5 : 7 });
  D.balok([-646, 7.1, 66.4], [-647.4, 7.4, 66.2], 0.06, '#3b3a38');
  if (!hp) {
    D.kotak(-647.6, 66.2, 0.5, 0.2, 7.35, 7.45, 0, '#c9ccca', { bawah: true });
    D.kotak(-645.8, 66.6, 0.3, 0.4, 4.9, 5.3, 0, '#4a4c4c');
  }
  {
    const f = F.depan([-644.7, 66.9], [-643.9, 66.4]);
    for (const u of [0, f.L]) {
      const [X, Z] = f.titik(u);
      D.balok([X, 0, Z], [X, 3.9, Z], 0.05, '#7b6a58');
    }
    F.papan(
      f,
      0,
      f.L,
      0.9,
      3.9,
      (g, w, h) => {
        g.fillStyle = '#b5352c';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#26508f';
        g.fillRect(0, h * 0.72, w, h * 0.28);
        g.fillRect(0, 0, w, h * 0.08);
        g.fillStyle = '#efece4';
        g.textAlign = 'center';
        g.font = `800 ${(w * 0.34) | 0}px Arial`;
        g.fillText('FAST', w / 2, h * 0.22);
        for (let i = 0; i < 6; i++) g.fillRect(w * 0.2, h * (0.3 + i * 0.05), w * 0.6, h * 0.018);
      },
      { tebal: 0.02 },
    );
  }
  F.penunjuk(
    -629.4,
    67.2,
    -2.2,
    ['Gerbang Keluar', 'Asrama Putri'],
    ['Rektorat', 'Auditorium', ['Parkir', '#5b7a86']],
    { h: 3.1, lebar: 1.1, tinggi: 0.36 },
  );
  F.tong(-620.6, 67.3);
  D.tabung(-622.4, 67.4, 0.07, 0, 6, '#4c4a46', { n: 6 });
  D.kotak(-622.4, 67.4, 0.6, 0.3, 5.5, 5.95, 0, '#3a3c3b');
  // pos gerbang: rumah rendah beratap genteng, serambi terbuka di selatannya, emper seng bertiang merah di utaranya
  await K.jeda();
  {
    const p = kot(-620.2, 62.4, -616.8, 65.8);
    D.dinding(p, 0, 2.3, '#d9cfb5');
    D.limas(kot(-624, 62, -616.6, 66), 2.2, 1.25, '#7d5643', { lebih: 0.55 });
    for (const [x, z] of [
      [-623.8, 65.7],
      [-623.8, 62.3],
    ])
      D.kotak(x, z, 0.24, 0.24, 0, 2.2, 0, '#d9cfb5');
    D.kotak(-622, 62.3, 3.6, 0.14, 0, 0.8, 0, '#a93a32');
    const S = F.sisi(p);
    S[3](0.4, 1.5, 0, 2, '#5d2f25');
    F.jendela(S[3], 2, 3, 0.95, 1.85, { bagi: 1, kusen: '#a93a32' });
    F.jendela(S[2], 0.35, 1.1, 1, 1.85, { bagi: 1, kusen: '#e2ddd0' });
    S[3].kotak(0, S[3].L, 0, 0.8, 0.04, '#a93a32');
    F.ac(S[2], 2.4, 1.35);
    D.bidang(
      'seng',
      [
        [-617, 2.42, 62.2],
        [-617, 2.42, 66.3],
        [-612.6, 2.14, 66.3],
        [-612.6, 2.14, 62.2],
      ],
      [0.1, 1, 0],
      C('#a5a7a3'),
    );
    for (const z of [62.4, 66]) for (const x of [-614.6, -612.7]) D.balok([x, 0, z], [x, 2.2, z], 0.07, '#a8483a');
    F.pagarpipa(
      [
        [-615, 64.4],
        [-609.4, 64.2],
        [-604.8, 64],
      ],
      { h: 0.8, warna: '#b0503f', baris: 2 },
    );
    papan(
      -611.6,
      62.4,
      PI / 2,
      1.8,
      0.9,
      1.9,
      { teks: ['PENGUMUMAN'], ukuran: [0.4], latar: '#e4e3dd', warna: '#7d7f80' },
      { tiang: '#a8483a', bingkai: '#a8483a' },
    );
  }
  for (const x of [-626.6 + 7, -609, -608.4, -607.8]) {
    D.tabung(x, 67.2, 0.06, 0, 0.75, '#dcdcd6', { n: 6 });
    D.tabung(x, 67.2, 0.062, 0.1, 0.32, '#26302a', { n: 6 });
  }

  // ---------- jalan asrama, sisi barat ----------
  await K.jeda();
  {
    const p = UTILITAS,
      f = F.sisi(p)[2],
      w = f.L;
    D.dinding(p, 0, 3, '#d8cfb8');
    D.kotak(-592, 57.4, 14.8, 8.6, 2.95, 3.7, 0, '#8a3a33', { bawah: true });
    F.kolom(f, [0.15, w - 0.15], 0, 3, { lebar: 0.3, tonjol: 0.12, warna: '#7a322c' });
    for (const [a, b, k] of [
      [0.03, 0.17, 0],
      [0.2, 0.38, 1],
      [0.41, 0.52, 0],
      [0.68, 0.83, 1],
    ]) {
      f(a * w, b * w, k ? 0 : 0.5, 2.15, k ? '#7a2c27' : '#6e2a26', { b: k || hp ? 'hias' : 'bilah', maju: 0.04 });
      if (k && !hp) {
        const c = ((a + b) / 2) * w;
        f(c - 0.015, c + 0.015, 0, 2.15, '#4a1c19', { maju: 0.05 });
        f(c - 0.5, c - 0.2, 1.2, 1.5, '#d9d6cc', { maju: 0.05 });
      }
    }
    for (const f of [F.sisi(p)[1], F.sisi(p)[3]]) F.jendela(f, 1.5, 3, 1.2, 2.2, { bagi: 2, kusen: '#7a322c' });
  }
  // tembok kebun putih rendah dengan susuran pipa hitam, saluran di depannya
  for (const [x0, x1] of [
    [-601.6, -580.4],
    [-572.6, -566.8],
  ]) {
    D.kotak((x0 + x1) / 2, 65.3, x1 - x0, 0.22, 0, 0.68, 0, '#cfcabb');
    F.pagarpipa(
      [
        [x0, 65],
        [x1, 65],
      ],
      { h: 1.3, warna: '#2b2c2d', baris: 2, jarak: 3 },
    );
    D.plat(kot(x0, 65.9, x1, 66.5), 0.05, '#2b2a27');
  }
  F.pagarpipa(
    [
      [-580.4, 65],
      [-580.4, 60],
    ],
    { h: 1.1, warna: '#2b2c2d' },
  );
  F.pagarpipa(
    [
      [-572.8, 65],
      [-572.8, 61],
    ],
    { h: 1.1, warna: '#2b2c2d' },
  );
  // bangunan kecil berlis merah di ujung halaman motor
  D.kotak(-589, 45, 9, 5, 0, 2.6, 0, '#d8cfb8');
  D.kotak(-589, 45, 9.6, 5.6, 2.6, 3, 0, '#b0402f', { bawah: true });
  // warung TJ: dinding merah muda di atas, putih di bawah, kaca gelap menerus; atap sengnya menyambung ke kantin
  await K.jeda();
  {
    const p = TELKOMART,
      [d, u] = [F.sisi(p)[2], F.sisi(p)[3]],
      w = d.L;
    D.dinding(p, 0, 3.05, '#a9a9a4');
    d(4.6, w, 1, 3.05, '#cf6fa3', { maju: 0.02 });
    d(4.6, w, 0, 1, '#dcdad4', { maju: 0.02 });
    F.jendela(d, 5.3, w - 0.75, 1.05, 2.4, { bagi: 4, baris: [3, 1], kusen: '#26282a', kaca: '#3a4247', tirai: 0 });
    d(0, 4.6, 0, 3.05, '#9c9c97', { maju: 0.02 });
    d(1, 3.2, 0, 2.2, '#5a5d5e', { maju: 0.04 });
    D.kotak(-561, 52.6, 11.8, 21.6, 3.05, 3.24, 0, '#8d9090', { b: 'seng', bawah: true });
    F.papan(
      d,
      6.4,
      w + 0.5,
      1.95,
      2.95,
      (g, W, H) => {
        const q = g.createLinearGradient(0, 0, W, 0);
        q.addColorStop(0, '#c879b4');
        q.addColorStop(1, '#e58aa6');
        g.fillStyle = q;
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#e9e2ea';
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(W * 0.24, 0);
        g.lineTo(W * 0.1, H);
        g.lineTo(0, H);
        g.fill();
        g.fillStyle = '#3a2c54';
        g.font = `800 ${(H * 0.42) | 0}px Arial`;
        g.textBaseline = 'middle';
        g.fillText('TJ Mart', W * 0.03, H * 0.32);
        for (let i = 0; i < 9; i++) {
          g.fillStyle = ['#e8c14a', '#5fb0d0', '#e8e4ea', '#7a4fa0'][i % 4];
          g.fillRect(W * (0.32 + i * 0.042), H * (0.3 + 0.12 * undi(i)), W * 0.03, H * 0.42);
        }
        g.fillStyle = '#f2ecef';
        for (let i = 0; i < 5; i++) g.fillRect(W * 0.78, H * (0.16 + i * 0.14), W * 0.18, H * 0.05);
      },
      { mulai: 0.35, tebal: 0.03, warna: '#d9a0c4' },
    );
    if (!hp) {
      F.ac(u, 6, 2.2);
      F.ac(u, 11, 2.2);
    }
  }
  // kantin terbuka: tiang abu, atap seng landai, isi gelap berlampu, pagar besi dan bangku di tepinya
  await K.jeda();
  {
    const [x0, z0, x1, z1] = [-555.6, 48, -537.6, 62.8];
    D.bidang(
      'seng',
      [
        [x0, 3.75, z0],
        [x1, 3.75, z0],
        [x1, 2.98, z1 + 0.5],
        [x0, 2.98, z1 + 0.5],
      ],
      [0, 1, 0.05],
      C('#a2a5a4'),
    );
    D.plat(kot(x0, z0, x1, z1 + 0.4), 2.9, '#3d4142', { turun: true });
    D.balok([x0, 2.92, z1 + 0.45], [x1, 2.92, z1 + 0.45], 0.08, '#8d9292', { h: 0.22 });
    D.dinding(
      [
        [x0, z0 + 0.2],
        [x1, z0 + 0.2],
      ],
      0,
      3,
      '#474a4a',
      { tutup: false, sisi: -1 },
    );
    const f = F.depan([x0, z0 + 0.3], [x1, z0 + 0.3]);
    F.dindingkaca(f, 0.5, f.L - 0.5, 1.9, 2.75, { kolom: 12, baris: 2, kaca: '#5f6b6e', rangka: '#2d3031', tonjol: 0 });
    for (let i = 0; i < 5; i++) {
      const u = 0.5 + i * 3.5;
      f(u, u + 3, 0.1, 1.8, ['#33302d', '#5a4438', '#2e3a3d', '#4c3a33', '#37413c'][i], { maju: 0.05 });
      f(u + 0.2, u + 2.8, 1.45, 1.8, ['#b5452f', '#d0a53a', '#37708f', '#4f8a52', '#b5452f'][i], { maju: 0.07 });
    }
    for (let i = 0; i <= 4; i++) {
      const x = x0 + 0.3 + ((x1 - x0 - 0.6) * i) / 4;
      for (const z of hp ? [z1] : [z1, 55.4]) D.balok([x, 0, z], [x, 2.95, z], 0.16, '#8f9698');
    }
    if (!hp) {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          D.kotak(x0 + 2.4 + i * 4.4, 51 + j * 3.7, 1.3, 0.16, 2.78, 2.86, 0, '#f6f6f0', { bawah: true });
          A.meja(x0 + 2.4 + i * 4.4, 52 + j * 3.7, PI / 2, '#6d5a4a');
        }
    }
    F.pagarpipa(
      [
        [x0 + 5, z1 + 0.1],
        [x0 + 9, z1 + 0.1],
      ],
      { h: 0.95, warna: '#2e3031', baris: 3, jarak: 2 },
    );
    F.pagarpipa(
      [
        [x0 + 11.4, z1 + 0.1],
        [x1 - 0.4, z1 + 0.1],
      ],
      { h: 0.95, warna: '#2e3031', baris: 3, jarak: 2 },
    );
    F.papan(
      F.depan([x0 + 13, z1 + 0.25], [x1 - 0.5, z1 + 0.25]),
      0,
      4.4,
      0.55,
      1.35,
      { teks: ['Kuliah Jalan,', 'Cucian Aman'], latar: '#c8402f', warna: '#f3efe6' },
      { tebal: 0.02 },
    );
    F.potpalem(x0 + 7.6, z1 + 0.7, { warna: '#3a3b38', tinggi: 1 });
    D.balok([x0 + 6.6, 0, 65], [x0 + 6.6, 7.2, 65], 0.12, '#d5d6d2');
  }
  // kantin Ruang Riung di belakangnya: tembok putih panjang berjendela kisi, atap seng
  await K.jeda();
  {
    const p = RIUNG;
    D.dinding(p, 0, 3.4, '#d3d2cc');
    D.limas(p, 3.4, 1.2, '#a4a6a4', { b: 'seng', lebih: 0.5, pelana: true, ujung: '#c9c8c2' });
    F.sisi(p).forEach((f, i) => {
      if (i === 2) return;
      const m = Math.round(f.L / 5);
      for (let k = 0; k < m; k++)
        F.jendela(f, (f.L * (k + 0.5)) / m - 1.7, (f.L * (k + 0.5)) / m + 1.7, 1, 2.6, {
          bagi: 5,
          baris: [1, 1, 1],
          kusen: '#dcdcd6',
          tirai: 0,
        });
      F.kolom(f, F.petak(0.15, f.L - 0.15, m), 0, 3.4, { lebar: 0.25, tonjol: 0.12, warna: '#8f9392' });
    });
  }
  // kios ATM: kotak abu berlis merah, papan bank tinggi di depannya
  {
    const p = ATM;
    D.dinding(p, 0, 2.7, '#6f7575');
    D.kotak(-534.7, 58.5, 5, 7.4, 2.6, 3.1, 0, '#a3392f', { bawah: true });
    const S = F.sisi(p);
    F.dindingkaca(S[2], 0.4, S[2].L - 0.4, 0.1, 2.2, { kolom: 3, baris: 2, kaca: '#4d5a60' });
    F.jendela(S[1], 1, 2.4, 0.8, 2, { bagi: 2, baris: [1, 1, 1], kusen: '#dcdcd6' });
    F.jendela(S[1], 4, 5.4, 0.8, 2, { bagi: 2, baris: [1, 1, 1], kusen: '#dcdcd6' });
    D.kotak(-533.4, 64, 1.1, 0.36, 0, 5, 0, '#b9bdbd');
    for (const s of [0, 1]) {
      const f = s ? F.depan([-532.84, 64.18], [-532.84, 63.82]) : F.depan([-533.95, 64.2], [-532.85, 64.2]);
      if (!s) {
        F.tulis(
          f,
          0.1,
          1,
          3.4,
          4.8,
          (g, w, h) => {
            g.fillStyle = '#dfe3e2';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#d9772f';
            g.fillRect(w * 0.2, h * 0.1, w * 0.6, h * 0.35);
            g.fillStyle = '#2f7f86';
            g.fillRect(0, h * 0.72, w, h * 0.28);
            g.fillStyle = '#2f6f7c';
            g.textAlign = 'center';
            g.font = `800 ${(h * 0.2) | 0}px Arial`;
            g.fillText('BNI', w / 2, h * 0.64);
            g.fillStyle = '#eef1f0';
            g.font = `700 ${(h * 0.16) | 0}px Arial`;
            g.fillText('ATM', w / 2, h * 0.92);
          },
          { maju: 0.02 },
        );
      }
    }
    D.kotak(-535, 63.6, 1.2, 0.3, 0, 1.9, 0, '#c9ccca');
    papan(
      -536.4,
      63.7,
      PI / 2,
      1,
      2.6,
      5,
      { teks: ['PRINT', 'FOTOKOPI', 'JILID'], latar: '#c9cfa8', warna: '#3c6a4c' },
      { tiang: '#3a3c3b' },
    );
  }
  // asrama putri gedung A: empat lantai putih berkaki abu, lajur merah, tangga darurat merah di muka jalan, atap pelana
  await K.jeda();
  {
    const p = ASRAMA,
      H = 12.4,
      AB = '#83888a',
      JG = '#c9432f',
      S = F.sisi(p);
    D.dinding(p, 0, H, '#dfdeda');
    D.limas(p, H, 3.5, '#5d4a42', { lebih: 1, sejajar: 1, pelana: true, ujung: '#dfdeda' });
    S.forEach(f => f(0, f.L, 0, 3.3, AB, { maju: 0.02 }));
    for (const i of [0, 2]) {
      const f = S[i],
        c = f.L / 2;
      F.kolom(f, [0.35, f.L - 0.35], 0, H + 0.2, { lebar: 0.7, tonjol: 0.25, warna: JG });
      f.kotak(c - 1, c + 1, 0, H + 1.9, 0.12, JG);
      if (i === 2) F.tulis(f, c - 0.6, c + 0.6, H + 0.2, H + 1.6, { teks: ['A'], warna: '#efede6' }, { maju: 0.14 });
      if (i === 0 && hp) continue;
      for (let j = 0; j < 4; j++) {
        const y = j * 3.1;
        F.pintu(f, c, { lebar: 1, v: y + 0.1, tinggi: 2.05, maju: 0.14, bingkai: '#8d9092' });
        if (j) {
          f.kotak(c - 1.1, c + 1.4, y - 0.18, y + 0.05, 1.5, '#e2e1dc');
          F.pagarpipa([f.titik(c - 1.1, 1.5), f.titik(c + 1.2, 1.5)], { h: 0, baris: 0 });
          for (const yy of [0.5, 1]) {
            D.balok(F.L3(f, c - 1.1, 1.45, y + yy), F.L3(f, c + 1.2, 1.45, y + yy), 0.05, JG);
            D.balok(F.L3(f, c - 1.1, 0.1, y + yy), F.L3(f, c - 1.1, 1.45, y + yy), 0.05, JG);
          }
          F.tangga(f, c + 1.3, y, c + 4.2, y - 1.5, { d: 0.8, lebar: 0.9, warna: JG });
          f.kotak(c + 4.2, c + 5.3, y - 1.6, y - 1.5, 2.1, JG);
          F.tangga(f, c + 4.2, y - 1.5, c + 1.3, y - 3.05, { d: 1.9, lebar: 0.9, warna: JG });
        }
      }
      f.kotak(c - 1.4, c + 1.4, H - 0.5, H - 0.3, 1.5, '#e2e1dc');
    }
    for (const i of [1, 3]) {
      const f = S[i],
        m = 13,
        w = f.L / m;
      for (let j = 0; j < 4; j++) {
        f.kotak(0, f.L, j * 3.1 + 2.75, j * 3.1 + 2.95, 0.3, '#cfcec9');
        F.jajar(f, m, 1.7, j * 3.1 + 1, j * 3.1 + 2.4, { bagi: 2, kusen: '#4a4d4f', tirai: 0.5 });
      }
      F.kolom(
        f,
        F.petak(0, f.L, m).filter((_, k) => k % 3 === 0),
        0,
        H,
        { lebar: 0.7, tonjol: 0.35, warna: JG },
      );
    }
  }
  F.pagarpipa(
    [
      [-528.6, 61],
      [-519, 61.8],
      [-509, 65],
      [-502, 70],
      [-499.6, 71.8],
    ],
    { h: 1.9, warna: '#868e8b', baris: hp ? 1 : 2, jarak: 3 },
  );

  // ---------- jalan asrama, sisi timur ----------
  // dua atap mobil lengkung putih berusuk merah bata
  await K.jeda();
  for (const x of [-554.7, -549.2]) {
    const z = 76.6,
      m = hp ? 4 : 8,
      q = i => [x - 2.75 + (5.5 * i) / m, 2.55 + 1.05 * Math.sin((PI * i) / m)];
    for (let i = 0; i < m; i++) {
      const [a, y] = q(i),
        [b, v] = q(i + 1);
      D.bidang(
        'seng',
        [
          [a, y, z - 2.7],
          [b, v, z - 2.7],
          [b, v, z + 2.7],
          [a, y, z + 2.7],
        ],
        [y - v, 5.5 / m, 0],
        C('#dddcd6'),
      );
      for (const zz of hp ? [z - 2.6] : [z - 2.6, z, z + 2.6])
        D.balok([a, y - 0.07, zz], [b, v - 0.07, zz], 0.09, '#96503f');
    }
    for (const e of [-2.6, 2.6])
      for (const u of [-2.4, 2.4]) {
        D.balok([x + e, 0, z + u], [x + e, 2.6, z + u], 0.1, '#dcddd8');
        if (!hp) D.balok([x + e, 1.9, z + u], [x + e * 0.6, 3.25, z + u], 0.06, '#dcddd8');
      }
  }
  papan(-611.6, 77.4, -PI / 2, 1.2, 1.3, 1.9, {
    teks: ['KAWASAN HIJAU'],
    ukuran: [0.5],
    latar: '#dfe0da',
    warna: '#5b7a66',
  });
  for (const x of [-562, -572, -581, -590]) F.rambu(x, 82.4 - (x + 608) * 0.035, -PI / 2, 'parkir', { h: 2.3, s: 0.5 });
  for (const x of [-577, -589]) {
    D.kotak(x, 75.6, 0.55, 0.6, 0.08, 1, 0, '#2f8a4e');
    D.kotak(x, 75.6, 0.6, 0.66, 1, 1.07, 0, '#26743f');
  }
  if (!hp) for (const x of [-592, -580, -568, -556, -544]) F.jeruji(x, 74.6 - (x + 608) * 0.04, 0, 2, 0.7, { y: 0.06 });
  D.kotak(-538.6, 72.9, 12.4, 0.22, 0, 0.38, -0.03, '#c9c3a0');
  D.kotak(-544.8, 76, 0.22, 6, 0, 0.38, 0, '#c9c3a0');
  // kantin asrama putri: terbuka, tiang hijau, atap gelap yang melandai; musala dan rumah kecil di sebelahnya
  await K.jeda();
  {
    const p = PUTRI,
      y = 2.75,
      o = D.geser(p, 0.9),
      c = D.geser(p, -4);
    D.plat(p, 0.16, '#b3aea2');
    D.dinding(p, 0, 0.16, '#8f8b80');
    p.forEach((_, i) => {
      const j = (i + 1) % p.length;
      D.bidang(
        'seng',
        [
          [o[i][0], y, o[i][1]],
          [o[j][0], y, o[j][1]],
          [c[j][0], y + 1.1, c[j][1]],
          [c[i][0], y + 1.1, c[i][1]],
        ],
        [0, 1, 0],
        C('#39413c'),
      );
      D.balok([o[i][0], y - 0.05, o[i][1]], [o[j][0], y - 0.05, o[j][1]], 0.07, '#2c5a48', { h: 0.18 });
      const l = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]),
        m = Math.round(l / 4.2);
      for (let k = 0; k < m; k++) {
        const x = p[i][0] + ((p[j][0] - p[i][0]) * k) / m,
          z = p[i][1] + ((p[j][1] - p[i][1]) * k) / m;
        D.balok([x, 0.1, z], [x, y, z], 0.14, '#2f7058');
      }
    });
    D.plat(c, y + 1.1, '#39413c', { b: 'seng' });
    D.plat(o, y - 0.06, '#2f3432', { turun: true });
    D.dinding(
      [
        [-545, 91.6],
        [-511.4, 95.2],
      ],
      0,
      y,
      '#585e59',
      { tutup: false, sisi: 1 },
    );
    D.dinding(
      [
        [-545, 91.6],
        [-511.4, 95.2],
      ],
      0,
      y,
      '#585e59',
      { tutup: false, sisi: -1 },
    );
    if (!hp)
      for (let i = 0; i < 8; i++) {
        const x = -542.6 + i * 4;
        A.meja(x, 84.6 + i * 0.5, 0.05, '#3f6e5c');
        D.kotak(x, 85, 1.3, 0.16, 2.55, 2.62, 0, '#eef0ea', { bawah: true });
      }
    D.kotak(-541, 81.4, 3.4, 0.5, 0.16, 1, 0.05, '#b5452f');
  }
  {
    const p = MUSHOLA;
    D.dinding(p, 0, 2.7, '#bcc3b8');
    D.limas(p, 2.7, 1.5, '#8d5343', { lebih: 0.7 });
    const S = F.sisi(p);
    F.jendela(S[0], 1, 3, 1, 2, { bagi: 2 });
    F.pintu(S[0], 5, { bingkai: '#2f7058' });
    F.jendela(S[3], 2, 4, 1, 2, { bagi: 2 });
    D.kotak(-545.6, 80.6, 3.4, 2, 0, 2.4, 0, '#7f9184');
    D.kotak(-545.6, 80.6, 4, 2.6, 2.4, 2.5, 0, '#8f9290', { b: 'seng', bawah: true });
  }
  // tiang lampu di sisi barat jalan asrama dan papan larangan di mulut halaman motor
  for (const [x, r] of [
    [-609, 0.3],
    [-588, 0],
    [-565.6, 0],
    [-541, 0],
    [-516.6, 0.2],
  ])
    A.lampu(x, x > -520 ? 65.6 : 66.7 - Math.max(0, x + 580) * 0.05, PI / 2);
  for (const [x, z] of [
    [-603.6, 66.4],
    [-540.4, 64.7],
  ])
    F.rambu(x, z, PI, 'larangparkir', { h: 2.3 });
  papan(-569.4, 64.3, PI - 0.5, 1.2, 1.3, 2.2, larangan);
  papan(-566.6, 65.6, PI, 1, 3.3, 4.2, larangan, { tiang: '#c98f78' });
  // rumpun bambu di sudut kantin: buluh rapat; daunnya ditanam di pohon()
  for (const [x, z] of BAMBU)
    for (let i = 0; i < (hp ? 8 : 26); i++) {
      const a = i * 2.4,
        q = 0.75 * Math.sqrt((i + 0.5) / 26),
        X = x + Math.cos(a) * q,
        Z = z + Math.sin(a) * q;
      D.balok(
        [X, 0, Z],
        [X + Math.cos(a) * q * 0.5, 6.2, Z + Math.sin(a) * q * 0.5],
        0.075,
        ['#5f6136', '#75703c', '#4b5630'][i % 3],
      );
    }
  // beringin di ujung selasar: akar gantungnya menebal jadi sekumpulan batang
  for (let i = 0; i < (hp ? 14 : 46); i++) {
    const [x, z] = BERINGIN,
      a = i * 2.4,
      q = 1.15 * Math.sqrt((i + 0.5) / 46),
      X = x + Math.cos(a) * q,
      Z = z + Math.sin(a) * q,
      m = i < 14 ? 0.3 : 0.07 + 0.08 * undi(i, 3);
    D.balok(
      [X, -0.1, Z],
      [
        X + Math.cos(a) * q * (i < 14 ? 0.45 : 0.2),
        (i < 14 ? 3.2 : 2.6) + 1.2 * undi(i, 7),
        Z + Math.sin(a) * q * (i < 14 ? 0.45 : 0.2),
      ],
      m,
      ['#5c4c3f', '#6d5c4c', '#4c3f35'][i % 3],
    );
  }

  // ---------- di balik tembok barat: rumpun ilalang tinggi, cat putih dan coretan di sepanjang tembok lingkar elektro ----------
  await K.jeda();
  {
    const G = TEMBOK;
    for (let i = 1, s = 0; i < G.length; i++) {
      const [a, b] = [G[i - 1], G[i]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      for (let u = 0.5; u < l; u += hp ? 4 : 1.15, s++) {
        const t = undi(s, 4),
          e = 0.7 + 1.5 * undi(s, 1);
        if (t < 0.16) continue;
        const x = a[0] + ((b[0] - a[0]) * u) / l + N[0] * e,
          z = a[1] + ((b[1] - a[1]) * u) / l + N[1] * e,
          h = 4 + 1.9 * undi(s, 2) + 0.8 * Math.sin(s * 0.21);
        for (let k = 0; k < (hp ? 7 : 17); k++) {
          const c = undi(s, k) * 6.28,
            r = 0.25 + 0.85 * undi(k, s),
            H = h * (0.72 + 0.28 * undi(k, s, 2)),
            q = [Math.cos(c), Math.sin(c)],
            v = [-q[1] * 0.05, q[0] * 0.05],
            w = C(['#7d8f55', '#94a06a', '#66793f', '#a8a878'][k % 4], 0.8 + 0.3 * undi(k, 9)),
            M = [x + q[0] * r * 0.35, H * 0.78, z + q[1] * r * 0.35];
          D.bidang(
            'tenda',
            [
              [x - v[0], 0, z - v[1]],
              [x + v[0], 0, z + v[1]],
              [M[0] + v[0], M[1], M[2] + v[1]],
              [M[0] - v[0], M[1], M[2] - v[1]],
            ],
            [q[0], 0.6, q[1]],
            w,
          );
          D.bidang(
            'tenda',
            [
              [M[0] - v[0], M[1], M[2] - v[1]],
              [M[0] + v[0], M[1], M[2] + v[1]],
              [x + q[0] * r, H * (0.8 + 0.2 * undi(k, 5)), z + q[1] * r],
            ],
            [q[0], 1, q[1]],
            w,
          );
        }
      }
    }
    const f = F.depan([-745, 67.57 + 0.1], [-706, 65.4 + 0.1]),
      g = F.depan([-706, 65.5], [-650, 61.6]);
    if (!hp) {
      f(0, f.L, 0.15, 2.35, '#d6d5cf', { maju: 0.02 });
      const coret = (f, u, w, warna, tebal, k) =>
        F.tulis(
          f,
          u,
          u + w,
          0.5,
          1.75,
          (g, W, H) => {
            g.lineCap = g.lineJoin = 'round';
            const jalur = () => {
              g.beginPath();
              for (let i = 0; i <= 26; i++) {
                const t = i / 26;
                g[i ? 'lineTo' : 'moveTo'](
                  W * (0.08 + 0.84 * t) + Math.sin(i * 1.7 + k) * W * 0.035,
                  H * (0.5 + 0.3 * Math.sin(i * (1.1 + 0.2 * undi(k)) + k)),
                );
              }
            };
            jalur();
            g.strokeStyle = tebal > 0.1 ? '#23323c' : warna;
            g.lineWidth = H * (tebal + (tebal > 0.1 ? 0.08 : 0));
            g.stroke();
            if (tebal > 0.1) {
              jalur();
              g.strokeStyle = warna;
              g.lineWidth = H * tebal;
              g.stroke();
            }
          },
          { maju: 0.05, titik: 60 },
        );
      for (const [q, u, w, c, t, k] of [
        [f, 2, 2.4, '#8a4a5a', 0.03, 1],
        [f, 8, 1.8, '#3a3b3d', 0.05, 2],
        [f, 13, 4.2, '#4d9cc4', 0.24, 3],
        [f, 20, 3.2, '#6a5560', 0.03, 4],
        [f, 28, 2, '#9a4048', 0.06, 5],
        [f, 33, 2.6, '#33343a', 0.04, 6],
        [g, 6, 2.6, '#333538', 0.05, 7],
        [g, 18, 2.4, '#3f6fa0', 0.2, 8],
        [g, 25, 3, '#4a4a48', 0.03, 9],
      ])
        coret(q, u, w, c, t, k);
    }
  }
  return F.pasang(await A.jadi());
}
