// Di luar pagar selatan: warung sepanjang jalan raya, tiang listrik, turap sungai, kampung, dan apartemen. Dipanggil index.js.
import { JALAN } from '../kampus.js';
import { diJalan } from '../../perkakas/simpang.js';
import { fasad, undi } from '../../perkakas/fasad.js';
import { KALI, geserGaris } from './denah.js';
const APART = [-452, 588]; // pusat podium apartemen

// di luar pagar: warung sepanjang jalan, turap sungai, kampung, apartemen
export async function luar(K, T) {
  const D = K.daerah('luar'),
    RM = K.rumah(17),
    { R, C, dalam, keGaris } = K,
    S = JALAN.raya[0];
  // warung satu lantai yang berderet rapat di seberang jalan: atap seng landai, mulut gelap, meja dagangan, kain spanduk pendek, dan pagar besi di tepi trotoar
  const F = fasad(T, D, K);
  await K.jeda();
  {
    const p = geserGaris(S, 7.4),
      hp = K.ringkas,
      AT = ['#5f463c', '#6b4c40', '#58524c', '#77706a', '#4e4844', '#7a5a4d'],
      KAIN = ['#8d3c38', '#3f6582', '#b0924c', '#4d7050', '#9b958a', '#b5652f', '#5a4a78'],
      DG = ['#8b3a34', '#c2a24e', '#4d6d86', '#d9d4c8', '#5c7a50'];
    for (let i = 3; i < p.length - 3; i++) {
      await K.jeda();
      const f0 = F.depan(p[i + 1], p[i]),
        f = f0.N[2] < 0 || f0.N[0] > 0.3 ? f0 : F.depan(p[i], p[i + 1]),
        L = f.L,
        n = Math.max(1, Math.round(L / 3.9)),
        w = L / n;
      f.kotak(0, L, -0.1, 0.16, 4.2, '#8f8b82', { mulai: -4.4 });
      for (let k = 0; k < n; k++) {
        const u = k * w,
          h = 2.55 + 0.3 * undi(i, k),
          a = AT[Math.floor(undi(k, i, 3) * 6)],
          q = undi(i, k, 7),
          g = (x, e, y) => {
            const [X, Z] = f.titik(x, e);
            return [X, y, Z];
          };
        if (diJalan(...f.titik(u + w / 2, -1.5), 1)) continue;
        D.bidang(
          'seng',
          [g(u - 0.05, 0.5, h), g(u + w + 0.05, 0.5, h), g(u + w + 0.05, -4.4, h + 0.8), g(u - 0.05, -4.4, h + 0.8)],
          [0, 1, 0],
          C(a),
        );
        D.bidang(
          'tembok',
          [g(u, 0.5, h - 0.03), g(u + w, 0.5, h - 0.03), g(u + w, -4.4, h + 0.77), g(u, -4.4, h + 0.77)],
          [0, -1, 0],
          C('#3a3430'),
        );
        f(u, u + w, 0, h + 0.3, ['#1d1a17', '#26201b', '#1b1d1e', '#2a241d'][Math.floor(q * 4)], {
          maju: -2.6,
          b: 'tembok',
        });
        f.kotak(u - 0.06, u + 0.06, 0, h + 0.2, 2.9, '#4b443c', { mulai: -2.7 });
        D.bidang(
          'tembok',
          [g(u + w, -4.4, 0), g(u, -4.4, 0), g(u, -4.4, h + 0.75), g(u + w, -4.4, h + 0.75)],
          f.N.map(v => -v),
          C('#8d867a'),
        );
        if (q < 0.16) f(u + 0.15, u + w - 0.15, 0.16, 2.2, '#7d8587', { b: 'bilah', maju: 0 });
        else {
          f.kotak(u + 0.3, u + w * (0.5 + 0.4 * undi(k, 5, i)), 0.16, 1.05, 0.6, KAIN[Math.floor(undi(i, k, 9) * 7)], {
            mulai: -0.7,
          });
          if (!hp) {
            for (let j = 0; j < 5; j++)
              f.kotak(
                u + 0.4 + j * 0.3,
                u + 0.58 + j * 0.3,
                1.05,
                1.25 + 0.2 * undi(j, k),
                0.2,
                DG[(j * 3 + k + i) % 5],
                { mulai: -0.5 },
              );
            f.kotak(u + 0.4, u + w - 0.4, 0.55, 0.6, 0.35, '#7a5f45', { mulai: -1.9 });
            f.kotak(u + 0.3, u + w - 0.3, 0.82, 0.88, 0.6, '#8a6d50', { mulai: -1.5 });
          }
        }
        if (undi(k, i, 11) < 0.42) {
          const b = KAIN[Math.floor(undi(k, i, 13) * 7)];
          f.kotak(u + 0.15, u + w - 0.15, h - 0.62, h - 0.1, 0.03, b, { mulai: 0.36 });
          if (!hp) f(u + 0.5, u + w * 0.7, h - 0.45, h - 0.27, '#e4e0d4', { maju: 0.4 });
        }
        D.balok(g(u + 0.05, 0.4, 0), g(u + 0.05, 0.4, h), 0.07, '#6b6259');
      }
    }
    // tiang listrik dan kabelnya
    const tl = geserGaris(S, 5.2),
      T3 = [];
    for (let i = 2; i < tl.length - 2; i++) {
      const [x, z] = tl[i];
      if (diJalan(x, z, 0.2)) continue;
      D.tabung(x, z, 0.13, 0, 8.4, '#8f8d87', { n: hp ? 5 : 8, r1: 0.09, tutup: false });
      D.kotak(x, z, 1.5, 0.1, 7.7, 7.85, 0.7, '#7a7770');
      T3.push([x, z]);
    }
    for (let i = 0; i < T3.length - 1; i++)
      for (const y of hp ? [7.8] : [7.8, 7.3, 6.8]) {
        const [a, b] = [T3[i], T3[i + 1]],
          m = [(a[0] + b[0]) / 2, y - 0.5, (a[1] + b[1]) / 2];
        D.balok([a[0], y, a[1]], m, 0.03, '#26282a');
        D.balok(m, [b[0], y, b[1]], 0.03, '#26282a');
      }
    F.pagarpipa(geserGaris(S, 6.55).slice(4, 13), { h: 0.95, baris: 3, jarak: 2.2, warna: '#8b9092', t: 0.05 });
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
      [-8.6, 15, '#c9c3b6', 0],
      [9, 15, '#dedbd2', 0],
      [26, 14, '#cbc6ba', 0],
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
  const G = F.pasang(await D.jadi());
  G.add(K.jadiRumah(RM));
  return G;
}
