// Di luar pagar selatan. Dipakai tempat/selatan/: await luar(K)
import { JALAN } from '../kampus.js';
import { geserGaris, KALI, APART } from './denah.js';
import { diJalan } from '../../perkakas/simpang.js';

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
  // rumah kampung: petak berjajar mengikuti sungai, bentuk dan warnanya diundi (tempat/sekitar.js)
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

export { luar };
