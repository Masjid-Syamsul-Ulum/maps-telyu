// Pagar geser, pilar gerbang barat, dan pengeras suara (corong) di tiang lampu.
export function pagarPilar(bekal) {
  const { dalam, letak, pipa, balok, selatan, PI, lempeng, CAT, putar, jadi } = bekal;
  // ---------- pagar geser pipa putih (dua rel, kaki melintang), pengeras suara dan kamera di tiang lampu
  const PTH = { c: [0.74, 0.74, 0.72], g: 0.5 },
    pagar = (x, z, ry, L, c = PTH) =>
      dalam(letak(x, 0, z, ry), () => {
        for (const s of [-1, 1]) {
          pipa(
            [
              [(s * L) / 2, 0.03, 0],
              [(s * L) / 2, 0.97, 0],
            ],
            0.024,
            7,
            { ...c, tutup: true },
          );
          pipa(
            [
              [(s * L) / 2, 0.028, -0.36],
              [(s * L) / 2, 0.028, 0.36],
            ],
            0.024,
            7,
            { ...c, tutup: true },
          );
          for (const e of [-1, 1])
            pipa(
              [
                [(s * L) / 2, 0.26, 0],
                [(s * L) / 2, 0.035, e * 0.22],
              ],
              0.014,
              5,
              c,
            );
        }
        for (const y of [0.95, 0.63, 0.31])
          pipa(
            [
              [-L / 2, y, 0],
              [L / 2, y, 0],
            ],
            0.021,
            7,
            c,
          );
        for (const s of [-1, 1])
          pipa(
            [
              [s * L * 0.21, 0.31, 0],
              [s * L * 0.21, 0.95, 0],
            ],
            0.012,
            5,
            c,
          );
        balok(0, 0.63, 0, L * 0.42, 0.27, 0.012, { uv: 'pelat', c: [1, 1, 0.98], g: 0.6 });
      });
  pagar(-18.5, 15.35, -0.48, 1.75);
  selatan ? pagar(17.72, 19.35, PI / 2 + 0.1, 1.82) : pagar(19.4, 20.35, PI / 2 + 0.16, 1.82);
  // tiang gerbang barat: pilar gelap dengan lampu kotak di atasnya; pilar selatan memasang rambu dilarang masuk ke arah parkiran
  const pilar = (x, z) =>
    dalam(letak(x, 0, z, 0.02), () => {
      const c = { c: [0.04, 0.036, 0.034], g: 0.7 };
      balok(0, 0.05, 0, 0.6, 0.1, 0.6, { c: [0.1, 0.095, 0.085], g: 0.9 });
      balok(0, 0.8, 0, 0.52, 1.42, 0.52, c);
      balok(0, 1.525, 0, 0.58, 0.05, 0.58, c);
      balok(0, 1.7, 0, 0.34, 0.3, 0.34, { c: [0.92, 0.88, 0.74], g: 0.35 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) balok(a * 0.172, 1.7, b * 0.172, 0.028, 0.3, 0.028, c);
      for (const k of [0, 1])
        dalam(letak(0, 1.7, 0, (k * PI) / 2), () => {
          for (const s of [-1, 1]) balok(0, 0, s * 0.173, 0.022, 0.3, 0.01, c);
        });
      balok(0, 1.875, 0, 0.46, 0.05, 0.46, { c: [0.72, 0.71, 0.67], g: 0.6 });
      balok(0, 1.915, 0, 0.3, 0.04, 0.3, { c: [0.72, 0.71, 0.67], g: 0.6 });
    });
  pilar(-20.05, 15.2);
  pilar(-20.15, selatan ? 21.15 : 23.1);
  dalam(letak(-20.15 + 0.265, 0, selatan ? 21.15 : 23.1, PI / 2 + 0.02), () => {
    dalam(letak(0, 1.315, 0), () => lempeng(0.4, 0.38, { uv: 'masuk2', g: 0.45 }, 0.008));
    balok(0, 1.02, 0, 0.4, 0.2, 0.014, { c: [0.44, 0.022, 0.036], g: 0.45 });
    for (const y of [1.05, 0.99]) balok(0, y, 0.008, 0.3, 0.026, 0.002, { c: [0.7, 0.68, 0.66], g: 0.5 });
  });
  pipa(
    [
      [-19.3, 0, selatan ? 20.45 : 22.45],
      [-19.27, 1.55, selatan ? 20.42 : 22.42],
    ],
    0.022,
    6,
    { ...CAT, tutup: true },
  );
  const corong = (x, z, ry, h) =>
    dalam(letak(x, h, z, ry), () => {
      const q = { c: [0.78, 0.78, 0.74], g: 0.45 };
      dalam(letak(0.13, 0, 0, 0, -PI / 2), () => {
        putar(
          [
            [0.045, -0.02],
            [0.052, 0.03],
            [0.062, 0.1],
            [0.085, 0.17],
            [0.128, 0.225],
            [0.165, 0.25],
          ],
          14,
          q,
        );
        putar(
          [
            [0.16, 0.249],
            [0.118, 0.215],
            [0.075, 0.15],
            [0.05, 0.08],
            [0.0, 0.05],
          ],
          14,
          { c: [0.42, 0.42, 0.4], g: 0.6 },
        );
        putar(
          [
            [0.0, -0.125],
            [0.058, -0.12],
            [0.064, -0.09],
            [0.064, -0.02],
            [0.045, -0.015],
          ],
          10,
          q,
        );
      });
      pipa(
        [
          [0.02, -0.02, 0],
          [0.1, -0.07, 0],
          [0.17, -0.07, 0],
        ],
        0.011,
        5,
        CAT,
      );
      balok(0, -0.02, 0, 0.03, 0.12, 0.15, { c: [0.1, 0.1, 0.105], g: 0.5, l: 0.4 });
      balok(0.075, -0.27, 0, 0.05, 0.05, 0.05, CAT);
      dalam(letak(0.1, -0.315, 0), () =>
        putar(
          [
            [0.0, -0.045],
            [0.032, -0.032],
            [0.045, 0],
            [0.045, 0.03],
            [0.0, 0.032],
          ],
          10,
          { c: [0.02, 0.02, 0.022], g: 0.15 },
        ),
      );
    });
  corong(17.8, -9.3, PI - 0.25, 3.75);
  corong(1197 / 32 - 22, 968 / 32 - 24, PI / 2 + 0.5, 3.75);
  jadi('kecildekat');

  return { PTH, pagar };
}
