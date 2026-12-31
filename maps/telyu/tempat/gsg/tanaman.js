// Letak pohon dan semak di sekitar Gedung H, dan warna kulit batangnya.
import { undi } from '../../perkakas/fasad.js';
import { TENGAH, POT, ukuranPohon } from './denah.js';
export function tanaman() {
  const u = (i, k, a, b) => a + (b - a) * undi(i, k),
    hijau = (i, a, b) => {
      const k = u(i, 9, a, b);
      return [k * u(i, 8, 0.86, 1.04), k, k * u(i, 7, 0.76, 0.92)];
    },
    L = [],
    isi = [];
  for (let i = 0; i < 14; i++) {
    L.push([
      -661.5 - i * 5.25 + u(i, 1, -0.7, 0.7),
      193.7 + i * 0.17 + u(i, 2, -0.3, 0.3),
      [u(i, 3, 1.05, 1.25), u(i, 4, 0.86, 1.12), u(i, 5, 1.05, 1.25)],
      u(i, 6, 0, 6.28),
      hijau(i, 0.13, 0.2),
      0,
    ]);
    isi.push([
      -664 - i * 5.25 + u(i, 11, -0.8, 0.8),
      193.4 + i * 0.17,
      u(i, 12, 0.85, 1.2),
      u(i, 13, 0, 6.28),
      hijau(i + 40, 0.12, 0.19),
      0,
    ]);
  }
  const palem = [
    [-739.2, 229.8, 0.85],
    [-738.8, 208.6, 1.1],
    [-691, 235.4, 1],
    [-714.6, 237, 1.1],
  ]
    .map(([x, z, s], i) => [x, z, s, u(i, 21, 0, 6.28), [0.26, 0.33, 0.19], 0])
    .slice(2); // dua yang pertama diganti suji besar di gedungH
  // palem berumpun setinggi 5 sampai 6 m dan semak bulat gelap di kebun depan gedung D
  const rumpun = [
    [-682.4, 235.6],
    [-687.8, 236.6],
    [-711.4, 237.6],
    [-719, 237.8],
  ].flatMap(([x, z], i) =>
    [0, 1, 2].map(k => {
      const a = k * 2.1 + i,
        s = u(i, 41 + k, 0.4, 0.54);
      return [
        x + Math.cos(a) * 0.7,
        z + Math.sin(a) * 0.7,
        [s * 1.15, s, s * 1.15],
        u(i, 44 + k, 0, 6.28),
        [0.42, 0.5, 0.34],
        0,
      ];
    }),
  );
  for (const [i, [x, z, s]] of [
    [-679.4, 235, 0.62],
    [-685, 234.8, 0.5],
    [-693.6, 236.6, 0.66],
    [-707.6, 236, 0.72],
    [-715.4, 236, 0.5],
  ].entries())
    isi.push([x, z, [s * 1.25, s, s * 1.25], u(i, 47, 0, 6.28), hijau(i + 60, 0.24, 0.34), 0]);
  // semak rendah: bak di kiri kanan jalan masuk, sepanjang belakang lorong, dan kebun depan gedung D
  const semak = [];
  for (let i = 0; i < 16; i++)
    for (const [z, s] of [
      [224.4 + i * 1.5, 1],
      [213.6 - i * 1.5, 2],
    ])
      semak.push([-738.3 + u(i, 31 + s, -0.7, 0.7), z, [1.25, u(i, 32 + s, 0.8, 2.7), 1.25], 0, 1]);
  for (let i = 0; i < 13; i++) semak.push([-677 - i * 3.5, 234.2 + i * 0.3 + u(i, 33, -1, 1.6), u(i, 34, 0.9, 1.5)]);
  for (const s of [-1, 1])
    for (const [x, e] of [
      [-738.5, 3.2],
      [-739.4, 3.08],
      [-740.3, 2.98],
      [-741.2, 2.92],
      [-742.1, 2.9],
    ])
      semak.push([x, TENGAH + s * e + (x + 748) * -0.028, 0.42, 0.42]);
  return {
    rumpun,
    peneduh: L,
    belukar: isi,
    palem,
    semak: semak
      .filter(([x, z]) => Math.abs(x + 701.6) > 3.2 || z > 240)
      .map(([x, z, s, y = 0, teduh], i) => [
        x,
        z,
        s,
        u(i, 35, 0, 6.28),
        teduh ? hijau(i + 90, 0.15, 0.34) : hijau(i + 90, 0.3, 0.5),
        y,
      ])
      .concat(
        [
          [-737.4, 227.4, 2.3, 1],
          [-737.5, 212.2, 2.1, 0.4],
        ].map(([x, z, s, r]) => [x, z, s, r, [0.85, 1.08, 0.22], 0]),
      ),
    /* puring kuning terang di belakang lorong (foto 154, 155) */ kuning: [
      [-668.6, 236.4, 1.62],
      [-728.8, 239.8, 1.7],
    ],
  };
}
export function tanamanBelakang(K) {
  const u = (i, k, a, b) => a + (b - a) * undi(i, k),
    hijau = (i, a, b) => {
      const k = u(i, 9, a, b);
      return [k * u(i, 8, 0.88, 1.06), k, k * u(i, 7, 0.6, 0.78)];
    };
  // peneduh terakhir = kamboja di belakang tulisan (pohon yang sama, dikecilkan). Semak: perdu di belakang tulisan, lalu rumpun rapat yang
  // menutup kaki tembok huruf
  return {
    peneduh: [
      ...POT.map(([x, z], i) => {
        const [s, t, r] = ukuranPohon(i);
        return [x, z, [s, t, s], r, hijau(i + 50, 0.55, 0.72), 0];
      }),
      [-834.4, 223.4, [0.62, 0.4, 0.62], 1.1, [1, 1.05, 0.52], 0],
    ],
    palem: K.ringkas ? [] : [[-833.7, 226.4, [1.45, 0.8, 1.45], 1, [0.3, 0.36, 0.2], 2.35]],
    semak: Array.from({ length: K.ringkas ? 10 : 42 }, (_, i) =>
      K.ringkas
        ? [
            -837.45 + 0.3 * (i % 2),
            221.6 + i * 0.8,
            [1, 1.25, 1],
            u(i, 55, 0, 6.28),
            hijau(i + 90, 0.34, 0.52),
            0,
          ] /* di HP semuanya dipakai menutup kaki tembok huruf */
        : i < 11
          ? [
              -835.1 + (i % 2) * 1.3,
              221.8 + i * 0.72,
              [1, 1.5 + 0.7 * undi(i, 57), 1],
              u(i, 55, 0, 6.28),
              hijau(i + 70, 0.3, 0.46),
              0,
            ]
          : i < 21
            ? [-837.6, 212.9 + i * 0.8, [0.8, 0.85, 0.8], u(i, 55, 0, 6.28), hijau(i + 70, 0.2, 0.32), 0]
            : [
                -837.35 - (0.75 * (i % 3)) / 2 + 0.1 * undi(i, 56),
                221.35 + (i - 21) * 0.385,
                [0.62, 1.0 + 0.35 * undi(i, 58), 0.62],
                u(i, 55, 0, 6.28),
                hijau(i + 90, 0.34, 0.56),
                0,
              ],
    ),
  };
}
// pohon berpot memakai bentuk peneduh yang sama, tetapi batangnya lurus, kulitnya abu kehijauan berlumut, tajuknya naik ke atas atap dan
// jarang sehingga langit dan muka gedung terlihat (foto 75, 76, 79).
// m = hasil tanam(), geometrinya salinan sendiri. Kartu yang dibuang juga meringankan
export function kulitPohon(m, hp) {
  const G = m.geometry,
    { position: P, color: c, aux: a } = G.attributes,
    I = G.index.array,
    sisa = [],
    naik = y => {
      const t = Math.min(1, Math.max(0, (y - 2.6) / 3));
      return y + 2.5 * t * t * (3 - 2 * t);
    };
  for (let i = 0; i < I.length; i += 6) {
    const v = I[i];
    if (
      a.getX(v) < 0.5 ||
      undi(P.getX(v) * 7, P.getY(v) * 5, P.getZ(v) * 3) < (hp ? 0.74 : 0.6) - (P.getY(v) < 6 ? 0.22 : 0)
    )
      for (let j = 0; j < 6; j++) sisa.push(I[i + j]);
  }
  G.setIndex(sisa);
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i);
    P.setY(i, naik(y));
    if (a.getX(i) > 0.5) continue;
    const q = undi(P.getX(i) * 3, y * 0.7, P.getZ(i) * 3),
      l = 0.5 + 0.5 * Math.sin(y * 1.9 + Math.atan2(P.getZ(i), P.getX(i)) * 2),
      k = (2.1 + 1.1 * q) * (y < 0.6 ? 0.75 : 1);
    c.setXYZ(i, c.getX(i) * k * (1 - 0.1 * l), c.getY(i) * k * 1.02, c.getZ(i) * k * (1 - 0.2 * l));
    a.setX(i, -1);
  }
  m.computeBoundingSphere();
  return m;
}
