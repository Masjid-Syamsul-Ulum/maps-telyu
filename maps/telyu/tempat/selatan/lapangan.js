// Di antara gerbang depan dan bundaran: gawang di lapangan rumput, tempat teduh motor, pos ATM, gerbang tengah, dan mobil parkir.
// Dipakai depan.js berurutan: gawang(), teduhMotor(), gerbangTengah(), parkirDepan()
import { PI, SHELTER } from './denah.js';
import { rinci } from '../../perkakas/rinci.js';
import { JALAN } from '../kampus.js';
import { mobil } from './mobil.js';

export async function gawang({ D, K, PUTIH }) {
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
}

export async function teduhMotor({ D, K }) {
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
}

export async function gerbangTengah({ D, K }) {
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
}

export async function parkirDepan({ K, R, parkir }) {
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
        if (R(0, 1) < 0.78) mobil(parkir, x0 + dx * i, z0 + dz * i, r + R(-0.04, 0.04) + (R(0, 1) < 0.5 ? PI : 0));
  }
}
