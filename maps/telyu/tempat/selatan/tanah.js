// Permukaan tanah sisi selatan: rumput, jalan, parkiran, halaman FIT, dan bundaran. Dipakai: lantai(tanah) di tempat/selatan/
import { geserGaris, KALI, LAP, kot, BATA, PARKIR, FIT, PI, BUNDAR, TUGU } from './denah.js';
import { jalanDaerah, luarJalan } from '../../perkakas/simpang.js';
import { JALAN } from '../kampus.js';

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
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
  garis(11, 1, smooth(JALAN.raya[0], false), 0.16, 0.034);
  await jeda();
  for (const g of luarJalan(
    geserGaris(smooth(JALAN.raya[0], false), -6.2).filter(p => p[0] < -368),
    smooth,
    { sela: 1.3, kecuali: ['raya'] },
  ))
    garis(8, 2, g, 2.2, 0.1, { sd: 2 });
  // lapangan rumput dengan bekas injakan, dan pelat beton di tepinya
  await jeda();
  datar(5, 4, LAP, 0.03, { sd: 17 });
  datar(7, 2, kot(-566, 372, -553, 381), 0.04, { e: () => [3, 3], sd: 1 });
  // parkir motor batu bata di samping jalan masuk, parkir mobil, halaman FIT
  await jeda();
  datar(3, 2, BATA, 0.04, { sd: 1 });
  kanstin(BATA, true, { sd: 57 });
  for (const p of PARKIR) {
    datar(6, 4, p, 0.02);
    let ls = 0;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      ls += a[0] * b[1] - b[0] * a[1];
    });
    for (const g of luarJalan(p, smooth, { tutup: true })) kanstin(g, false, { sisi: ls > 0 ? 1 : -1, sd: 58 });
  }
  datar(
    6,
    4,
    [
      [-378, 466],
      [-340, 454],
      [-334, 470],
      [-352, 492],
      [-368, 506],
    ],
    0.018,
  );
  await jeda();
  datar(
    7,
    4,
    FIT.map(([x, z]) => [-392 + (x + 392) * 1.05, 456 + (z - 456) * 1.05]),
    0.024,
    { e: () => [3, 3], sd: 1 },
  );
  datar(
    6,
    4,
    [
      [-270, 378],
      [-228, 352],
      [-206, 366],
      [-226, 398],
      [-252, 398],
      [-262, 432],
      [-282, 462],
      [-296, 466],
      [-292, 430],
      [-274, 404],
    ],
    0.018,
  );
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

export { tanah };
