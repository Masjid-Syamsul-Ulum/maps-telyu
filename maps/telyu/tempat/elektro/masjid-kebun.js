// Kebun barat Masjid Syamsul Ulum (foto 665 sampai 701): tanah merah terbuka di bawah pohon, petak lumut, akar yang menjalar,
// daun kering berserakan, dan jalur orang beton berlumut dengan kanstin krem yang sebagian miring.
//   pohonBarat()   letak pohonnya, dipakai bersama kebunMasjid di masjid.js dan akarnya di sini
//   kebunBarat({ D, titik3, bulat, gelombang })   dipanggil taman di masjid-taman.js; HP dan Ringan tidak memuatnya
import { msu } from './denah.js';
import { undi } from '../../perkakas/fasad.js';

export function pohonBarat() {
  const o = [];
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++) {
      const u = 16 - i * 4.7 + 2.6 * (undi(i, j, 3) - 0.5),
        t = -30.4 - j * 4.2 + 2.4 * (undi(i, j, 5) - 0.5) - (j % 2),
        [x, z] = msu(u, t);
      // di atas z 364 sudah jalur jalan lingkar dan pohon tepinya
      if (z < 366) continue;
      o.push({ u, t, x, z, i, j, besar: 0.62 + 0.3 * undi(i, j, 7) });
    }
  return o;
}

export function kebunBarat({ D, titik3, bulat, gelombang }) {
  const TAU = Math.PI * 2,
    // batas baratnya sejajar jalan lingkar
    tepi = u => (364.6 + 0.9 * gelombang(u * 0.9, 3) - 409.5 - 0.358 * u) / 0.935,
    lantai = (b, P, y, m, w, g) =>
      D.bidang(
        b,
        P.map(([u, t]) => titik3(u, t, y)),
        [0, 1, 0],
        w,
        {
          uv: P.map(([u, t]) => [(u + 0.5 * gelombang(t, u)) / m, (t + 0.5 * gelombang(u * 0.7, t * 0.6)) / m]),
          gelap: P.map(g),
        },
      );
  for (let u = -48; u < 20; u += 1)
    for (const [atas, bawah] of [
      [tepi, () => -26.68],
      [() => -25.32, () => (u < -30.8 ? -12 : u >= 4 && u < 6 ? -18 : -24)],
    ]) {
      const n = Math.ceil((bawah(u) - atas(u)) / 1.2);
      for (let j = 0; j < n; j++) {
        const di = (a, f) => [a, atas(a) + ((bawah(a) - atas(a)) * f) / n];
        lantai(
          'tanahmerah',
          [di(u, j), di(u + 1, j), di(u + 1, j + 1), di(u, j + 1)],
          0.036,
          5.2,
          [1, 1, 1],
          ([a, t]) => 0.72 + 0.34 * gelombang(a * 0.45, t * 0.4),
        );
      }
    }
  for (let u = -50; u < 20; u += 1)
    for (const [a, b] of [
      [-26.55, -26],
      [-26, -25.45],
    ])
      lantai(
        'kerikil',
        [
          [u, a],
          [u + 1, a],
          [u + 1, b],
          [u, b],
        ],
        0.046,
        0.45,
        [1.05, 0.93, 0.7],
        ([p, t]) => 0.7 + 0.32 * gelombang(p * 0.35, t * 2),
      );
  // kanstin krem dari batu cetak 90 cm; ada yang turun atau miring, ada yang sudah cokelat
  for (const s of [-1, 1])
    for (let i = 0; i < 77; i++) {
      const u = -50.3 + i * 0.91,
        q = undi(i, s, 501),
        h = 0.095 + 0.03 * undi(i, s, 502),
        g = 0.05 * (undi(i, s, 503) - 0.5),
        [a, b] = [-0.085, 0.085].map(v => -26 + s * 0.62 + v),
        v = 0.8 + 0.3 * undi(i, s, 504),
        w = (q < 0.24 ? [0.3, 0.22, 0.16] : [0.54, 0.47, 0.33]).map(x => x * v),
        P = [[u, a + g], [u + 0.89, a - g], [u + 0.89, b - g], [u, b + g]], // prettier-ignore
        y = [h, h - 0.35 * g, h - 0.35 * g, h];
      D.bidang(
        'tembok',
        P.map((p, k) => titik3(...p, y[k])),
        [0, 1, 0],
        w,
      );
      for (const [k, l, n] of [
        [0, 1, -1],
        [3, 2, 1],
      ])
        D.bidang(
          'tembok',
          [titik3(...P[k], 0), titik3(...P[l], 0), titik3(...P[l], y[l]), titik3(...P[k], y[k])],
          [-0.355 * n, 0, 0.935 * n],
          w.map(x => x * 0.75),
        );
    }
  // akar tiap pohon menjalar di permukaan lalu masuk tanah, ada yang bercabang
  for (const p of pohonBarat()) {
    if (p.j > 2) continue;
    const n = 3 + Math.floor(3 * undi(p.i, p.j, 511));
    for (let k = 0; k < n; k++) {
      const q = m => undi(k, p.i * 7 + p.j, m),
        a = (TAU * (k + 0.7 * q(512))) / n,
        l = 0.9 + 2.3 * q(513) ** 1.5,
        r = 0.05 + 0.04 * q(514),
        belok = 1.1 * (q(515) - 0.5),
        jalur = (u0, t0, a0, L, f) => {
          const b = a0 + belok * f + 0.13 * Math.sin(5 * f + 6 * q(516));
          return [u0 + L * f * Math.cos(b), t0 + L * f * Math.sin(b)];
        },
        w = [0.25, 0.19, 0.13].map(v => v * (0.8 + 0.5 * q(517)));
      // tidak melewati jalur orang
      if (jalur(p.u, p.t, a, l, 1)[1] > -27) continue;
      bulat(
        f => [
          ...jalur(p.u, p.t, a, l, f),
          0.1 * (1 - f) ** 0.6 + 0.012 * Math.sin(9 * f + 6 * q(518)) + 0.03 * (1 - f),
        ],
        f => r * (1.25 - f),
        w,
        k + p.i,
        8,
        6,
      );
      if (l < 1.7) continue;
      const [u1, t1] = jalur(p.u, p.t, a, l, 0.45),
        c = a + belok * 0.45 + (q(519) < 0.5 ? -0.8 : 0.8);
      if (t1 + 0.5 * l * Math.sin(c) < -27)
        bulat(f => [...jalur(u1, t1, c, l * 0.5, f), 0.07 - 0.06 * f], f => r * 0.65 * (1.15 - f), w, k + 3, 6, 5); // prettier-ignore
    }
  }
  // daun kering yang baru jatuh: pucat dan rebah, lebih rapat di dekat jalur
  for (let i = 0; i < 2600; i++) {
    const u = -46 + 65 * undi(i, 521),
      t = -26.7 - 13 * undi(i, 522) ** 1.3;
    if (t < tepi(u) + 0.3) continue;
    // belah ketupat yang satu ujungnya terangkat sedikit sudah cukup untuk daun sepanjang 10 cm
    const v = 0.65 + 0.6 * undi(i, 523),
      w = (undi(i, 524) < 0.55 ? [0.56, 0.45, 0.28] : undi(i, 524) < 0.85 ? [0.36, 0.23, 0.14] : [0.4, 0.42, 0.17]).map(
        x => x * v,
      ),
      a = TAU * undi(i, 525),
      [c, d] = [Math.cos(a), Math.sin(a)],
      l = 0.045 + 0.04 * undi(i, 527),
      b = l * (0.26 + 0.2 * undi(i, 528)),
      y = 0.05 + 0.035 * undi(i, 526) ** 3;
    D.bidang(
      'tembok',
      [
        [u - c * l, t - d * l, 0.044],
        [u + d * b - c * l * 0.15, t - c * b - d * l * 0.15, y],
        [u + c * l, t + d * l, y + 0.006],
        [u - d * b - c * l * 0.15, t + c * b - d * l * 0.15, 0.046],
      ].map(p => titik3(...p)),
      [0, 1, 0],
      w,
    );
  }
}
