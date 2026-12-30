// Skuter parkir: letak, arah, dan warna tiap skuter.
import { KENDARAAN } from '../kendaraan.js';

export function parkirSkuter(bekal) {
  const { jadi, T, letak, skuter, R, PI } = bekal;
  // ---------- skuter: berjajar di kanstin menara (roda depan ke kanstin), satu di pos jaga, sisanya di lahan motor selatan
  const S1 = [
      [29.25, -40.42, 0.42],
      [29.46, -39.83, 0.36],
      [29.68, -39.24, 0.4],
      [29.84, -38.64, 0.2],
      [29.05, -42.26, 0.28],
      [26.65, -46.3, 0.64],
      [23.93, -51.27, 0.44],
      [-0.9, 22.0, 0.06],
    ]
      .map((q, i) => [...q, i % 4])
      .filter((_, i) => i < 3),
    UNGU = [
      [0.078, 0.052, 0.255],
      [0.066, 0.046, 0.215],
      [0.09, 0.06, 0.29],
      [0.058, 0.044, 0.18],
    ];
  const pasangSkuter = (nama, list) => {
    const m = jadi(nama, list.length),
      q = new T.Matrix4(),
      w = new T.Color();
    list.forEach(([x, z, r, c], i) => {
      m.setMatrixAt(i, q.copy(letak(x, 0, z, r, 0, -0.02)));
      m.setColorAt(i, w.setRGB(...c));
    });
    m.computeBoundingSphere();
    return m;
  };
  skuter();
  {
    const m = pasangSkuter(
      'skuter',
      S1.map(([x, z, r, w]) => [x, z, r, UNGU[w]]),
    );
    if (!KENDARAAN) {
      m.removeFromParent();
      m.dispose();
    }
  }
  const S2 = [],
    W2 = [
      [0.03, 0.03, 0.032],
      [0.55, 0.55, 0.54],
      [0.3, 0.03, 0.03],
      [0.05, 0.1, 0.26],
      [0.2, 0.42, 0.55],
      [0.035, 0.035, 0.04],
      [0.06, 0.05, 0.16],
    ];
  for (const [x, z, n, d] of [
    [5.2, 53.6, 1, 0],
    [1.6, 52.4, 2, 0.8],
    [-1.4, 55.6, 2, 0.8],
    [-3.2, 52.2, 2, 0.9],
    [-6.2, 52.0, 4, 0.75],
    [-10.6, 53.4, 1, 0],
    [-12.2, 50.8, 1, 0],
    [-14.6, 51.4, 3, 0.8],
    [-13.4, 56.0, 1, 0],
    [-17.2, 52.2, 3, 0.8],
    [-20.6, 57.8, 1, 0],
    [-28.5, 56.4, 1, 0],
  ])
    for (let i = 0; i < n; i++)
      S2.push([
        x - i * d + R(-0.1, 0.1),
        z + R(-0.25, 0.25),
        PI / 2 + R(-0.25, 0.25) + (R() < 0.3 ? PI : 0),
        W2[R(0, 7) | 0],
      ]);

  return { S1 };
}
