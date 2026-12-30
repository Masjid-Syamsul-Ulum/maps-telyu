// Letak pohon di sisi selatan: hutan, tepi jalan, dan tepi sungai. Dipakai tempat/selatan/: await pohon(K, tanam)
import { FIT, CTF, KOM, PUSTAKA, FEB2, BATA, BUNDAR, LAP, PARKIR, kot, SHELTER, geserGaris, KALI } from './denah.js';
import { diJalan } from '../../perkakas/simpang.js';
import { JALAN } from '../kampus.js';

async function pohon(K, tanam) {
  const { R, tebar, keGaris, dalam } = K,
    G = [
      FIT,
      CTF,
      KOM,
      PUSTAKA,
      FEB2,
      BATA,
      BUNDAR,
      LAP,
      ...PARKIR,
      kot(-566, 372, -553, 381),
      [
        [-378, 466],
        [-340, 454],
        [-334, 470],
        [-352, 492],
        [-368, 506],
      ],
      kot(-498, 340, -478, 462),
      kot(-372, 551, -280, 560),
    ],
    J = ['raya', 'masuk', 'belakang'];
  await K.jeda();
  const no = (x, z) =>
    diJalan(x, z, 1.8) ||
    G.some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < 3.2) ||
    J.some(k => keGaris(JALAN[k][0], x, z) < JALAN[k][1] / 2 + 2.4) ||
    SHELTER.some(([a, b]) => Math.hypot(x - a, z - b) < 15) ||
    Math.hypot(x + 348, z - 511) < 7 ||
    Math.hypot(x + 349, z - 466) < 6 ||
    Math.hypot(x + 376, z - 528) < 5 ||
    keGaris(
      [
        [-501, 343],
        [-520, 349],
        [-560, 350],
        [-596, 350],
      ],
      x,
      z,
    ) < 10 ||
    Math.hypot(x + 362, z - 464) < 9;
  await K.jeda();
  const hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.92, 1.2), k, k * R(0.7, 0.92)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  await K.jeda();
  const hutan = [
    tebar(
      [
        [-600, 340],
        [-500, 340],
        [-500, 450],
        [-600, 452],
      ],
      8,
      no,
    ),
    tebar(
      [
        [-476, 446],
        [-440, 412],
        [-400, 392],
        [-262, 392],
        [-258, 398],
        [-330, 480],
        [-300, 470],
        [-262, 520],
        [-274, 556],
        [-386, 548],
        [-440, 492],
        [-476, 464],
      ],
      8,
      no,
    ),
    tebar(
      [
        [-264, 520],
        [-206, 450],
        [-150, 366],
        [-140, 362],
        [-178, 396],
        [-206, 428],
        [-258, 500],
      ],
      7,
      no,
    ),
  ].flat();
  await K.jeda();
  const tepi = [];
  {
    const S = JALAN.masuk[0];
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 4; k++) {
        const t = k / 4,
          a = S[i],
          b = S[i + 1],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
        tepi.push([a[0] + (b[0] - a[0]) * t + n[0] * -5.4, a[1] + (b[1] - a[1]) * t + n[1] * -5.4]);
      }
  }
  const kali = [];
  for (const e of [-7, 7.4]) {
    const p = geserGaris(KALI, e);
    for (let i = 2; i < p.length - 1; i++)
      for (const t of [0.2, 0.7])
        if (R(0, 1) < 0.55) kali.push([p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]);
  }
  await K.jeda();
  return [
    tanam('peneduhselatan', 'peneduhjauh', W(hutan, 0.85, 1.4, 0.22, 0.4)),
    tanam('pohonselatan', 'pohonhalaman', [
      ...W(
        tepi.filter(p => !diJalan(...p, 0.6)),
        0.8,
        1.1,
        0.36,
        0.54,
      ),
      ...W(kali, 0.9, 1.4, 0.3, 0.44),
      [-341, 489.5, 1.5, 0.4, [0.6, 0.68, 0.74], 0],
    ]),
  ];
}

export { pohon };
