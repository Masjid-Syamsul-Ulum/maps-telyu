// Tanah sisi selatan: alas rumput, jalan, trotoar, parkiran, pulau, lapangan, dan bundaran. Dipanggil index.js.
import { JALAN } from '../kampus.js';
import { jalanDaerah, luarJalan } from '../../perkakas/simpang.js';
import { tanahFKS } from '../fks.js';
import { PI, kot, FIT, BUNDAR, TUGU, BATA, LAP, PULAU, PARKIR, PULAU2, KALI, geserGaris, BAK } from './denah.js';
const KEBUN = [
  [
    [-572, 356.4],
    [-500, 354.6],
    [-494.6, 380],
    [-493.6, 428],
    [-510, 441],
    [-510, 382],
    [-572, 382],
  ],
  [
    [-598, 441],
    [-560, 440],
    [-512, 441],
    [-491.4, 430],
    [-491, 452],
    [-503, 449],
    [-520, 444.5],
    [-552, 442],
    [-580, 449],
  ],
  [
    [-474, 446],
    [-470, 463],
    [-442, 486],
    [-404, 520],
    [-410, 500],
    [-424, 492],
    [-440, 470],
    [-443, 445],
  ],
  [
    [-336, 508],
    [-352, 519],
    [-372, 536],
    [-372, 547],
    [-300, 547],
    [-286, 543],
  ],
];

export async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  // alas rumput dan tanah kampung, dibelah oleh sungai
  const a = geserGaris(KALI, 4.2),
    b = geserGaris(KALI, -4.2);
  await jeda();
  datar(
    5,
    6,
    [
      [-640, 400],
      [-600, 452.2],
      [-452, 452.2],
      [-440, 412.2],
      [-400, 392.2],
      [-262, 392],
      [-200, 398],
      [-150, 400],
      [-136, 360],
      [-128, 372],
      [-150, 420],
      [-200, 480],
      [-262, 580],
      [-300, 640],
      ...b.slice().reverse(),
    ],
    0,
    { sd: 16 },
  );
  await jeda();
  datar(4, 6, [...a, [-640, 640]], 0, { sd: 9 });
  datar(
    5,
    6,
    [
      [-642, 398],
      [-598, 398],
      [-450, 451],
      [-450, 456],
      [-600, 456],
    ],
    -0.01,
    { sd: 16 },
  );
  garis(
    5,
    6,
    [
      [-408, 392.6],
      [-340, 392.6],
    ],
    2.4,
    -0.01,
    { sd: 16 },
  ); // sela dengan daerah danau
  // jalan
  await jeda();
  jalanDaerah('selatan', { datar, garis, kanstin, smooth });
  for (const [e, w] of [
    [-0.16, 0.1],
    [0.16, 0.1],
    [-4.35, 0.12],
    [4.35, 0.12],
  ])
    garis(12, 1, geserGaris(smooth(JALAN.raya[0], false), e), w, 0.034);
  await jeda();
  for (const g of luarJalan(
    geserGaris(smooth(JALAN.raya[0], false), -6.2).filter(p => p[0] < -368),
    smooth,
    { sela: 1.3, kecuali: ['raya'] },
  ))
    garis(10, 2, g, 2.7, 0.1, { sd: 2 });
  for (const g of luarJalan(geserGaris(smooth(JALAN.raya[0], false), 5.9), smooth, { sela: 0.3, kecuali: ['raya'] }))
    garis(7, 2, g, 1.9, 0.08, { sd: 2 });
  await jeda();
  for (const e of [-6.6, 6.6])
    for (const g of luarJalan(
      geserGaris(smooth(JALAN.masuk[0], false), e).filter(p => p[1] > 449),
      smooth,
      { sela: 0.5, kecuali: ['masuk'] },
    ))
      garis(8, 2, g, 4.4, 0.05, { sd: 2 }); // trotoar lebar di kedua sisi jalan masuk
  // lapangan rumput dengan bekas injakan, dan pelat beton di tepinya
  await jeda();
  datar(5, 4, LAP, 0.03, { sd: 17 });
  datar(7, 2, kot(-566, 372, -553, 381), 0.04, { e: () => [3, 3], sd: 1 });
  // parkir motor batu bata di samping jalan masuk, parkir mobil, halaman FIT
  await jeda();
  datar(3, 2, BATA, 0.04, { sd: 1 });
  kanstin(BATA, true, { sd: 57 });
  for (const p of PARKIR) {
    datar(0, 3, p, 0.02);
    let ls = 0;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      ls += a[0] * b[1] - b[0] * a[1];
    });
    for (const g of luarJalan(p, smooth, { tutup: true })) kanstin(g, false, { sisi: ls > 0 ? 1 : -1, sd: 58 });
  }
  for (const p of [PULAU, ...PULAU2]) datar(5, 2, p, 0.05, { sd: 16 });
  for (const p of PULAU2) kanstin(p, true, { sd: 58 });
  kanstin(PULAU, true, { sd: 58 });
  await jeda();
  datar(
    7,
    4,
    FIT.map(([x, z]) => [-392 + (x + 392) * 1.03, 456 + (z - 456) * 1.03]),
    0.024,
    { e: () => [3, 3], sd: 1 },
  );
  tanahFKS({ datar, garis, kanstin });
  datar(
    0,
    3,
    [
      [-348, 444],
      [-357, 439.5],
      [-366, 443],
      [-374.6, 463],
      [-369.4, 473.9],
      [-356.4, 461.7],
      [-349.5, 452.2],
    ],
    0.021,
  );
  for (const p of [
    [
      [-490, 432],
      [-483.4, 432],
      [-483, 448],
      [-489.8, 448],
    ],
    [
      [-481.6, 432],
      [-477.1, 432],
      [-476.7, 448],
      [-481.1, 448],
    ],
  ])
    datar(3, 2, p, 0.03);
  garis(
    8,
    3,
    geserGaris(
      [
        [-364, 468.6],
        [-369.4, 473.9],
        [-380.5, 485.6],
        [-392, 497.7],
        [-398.5, 504.5],
      ],
      5.7,
    ),
    3,
    0.06,
    { sd: 2 },
  );
  {
    const P = BAK();
    datar(4, 1, P, 0.52, { sd: 6 });
  }
  await jeda();
  for (const p of KEBUN) datar(4, 5, p, 0.012, { sd: 42 });
  {
    const P = Array.from({ length: 10 }, (_, i) => [
      -349.2 + Math.cos((i / 5) * PI) * 1.15,
      476.7 + Math.sin((i / 5) * PI) * 1.15,
    ]);
    datar(4, 1, P, 0.06, { sd: 6 });
    kanstin(P, true, { sd: 61 });
  } // bak tanah untuk pohon di halaman FIT
  // bundaran: tanah kering berumput, lingkar taman di sekeliling tugu
  await jeda();
  datar(4, 3, BUNDAR, 0.03, { sd: 9 });
  kanstin(BUNDAR, true, { sd: 59 });
  datar(
    5,
    2,
    Array.from({ length: 24 }, (_, i) => [
      TUGU[0] + Math.cos((i / 12) * PI) * 12,
      TUGU[1] + Math.sin((i / 12) * PI) * 9,
    ]),
    0.045,
    { sd: 16 },
  );
  for (let k = 0; k < 5; k++) {
    const c = (k / 5) * 2 * PI + 0.3;
    datar(
      7,
      1,
      [
        ...Array.from({ length: 7 }, (_, i) => [
          TUGU[0] + Math.cos(c + i * 0.15) * 12,
          TUGU[1] + Math.sin(c + i * 0.15) * 9,
        ]),
        ...Array.from({ length: 7 }, (_, i) => [
          TUGU[0] + Math.cos(c + (6 - i) * 0.15) * 9,
          TUGU[1] + Math.sin(c + (6 - i) * 0.15) * 6.6,
        ]),
      ],
      0.06,
      { sd: 1 },
    );
  }
}
