// Tanah kompleks asrama: rumput, jalan, gang, lapangan bola, dan kanstin. Dipakai: tanahAsrama({ datar, garis, kanstin })
import { GANG, LORONG, LAPANGAN } from './tapak.js';

// dipanggil dari benda/tanah/; datar, garis, dan kanstin sama dengan yang dipakai parkiran
export function tanahAsrama({ datar, garis, kanstin }) {
  datar(
    5,
    1,
    [
      [-120, 11.6],
      [-205, 11.6],
      [-205, -205],
      [-91, -206],
      [-24.5, -125],
      [-22.6, -97],
      [-120, -97],
    ],
    0.04,
    { sd: 16 },
  );
  for (const x of GANG) {
    garis(
      8,
      0,
      [
        [x, 11.6],
        [x, -75],
        [x, x === -92 ? -168 : -184.5],
      ],
      3.4,
      0.055,
      { sd: 4 },
    );
    datar(
      8,
      0,
      [
        [x - 1.7, 11.6],
        [x + 1.7, 11.6],
        [x + 2.4, 15],
        [x - 2.4, 15],
      ],
      0.1,
      { sd: 4 },
    );
  }
  for (const z of LORONG)
    garis(
      8,
      0,
      [
        [z === -118 ? -89 : -93.2, z],
        [-140, z],
        [-194, z],
      ],
      3.4,
      0.058,
      { sd: 5 },
    );
  // jalan utama di timur asrama diteruskan ke selatan
  datar(
    6,
    6,
    [
      [-78, 14.9],
      [-78, 20.9],
      [-140, 20.9],
      [-205, 20.9],
      [-205, 14.9],
      [-140, 14.9],
    ],
    0,
  );
  // kanstinnya terbuka di mulut gang asrama dan di mulut jalan kolam
  {
    const G = [...GANG].sort((a, b) => a - b);
    for (let i = 0; i <= G.length; i++)
      kanstin(
        [
          [i ? G[i - 1] + 2.4 : -205, 14.6],
          [G[i] === undefined ? -78 : G[i] - 2.4, 14.6],
        ],
        false,
        { sisi: 1, sd: 9 },
      );
  }
  kanstin(
    [
      [-194.5, 20.75],
      [-140, 20.75],
      [-78, 20.75],
    ],
    false,
    { sisi: -1, sd: 9 },
  );
  datar(
    6,
    5,
    [
      [-207, 20.7],
      [-194.6, 20.7],
      [-196.8, 23],
      [-203.2, 23],
      [-207, 21.4],
    ],
    0.002,
  );
  datar(
    8,
    0,
    [
      [-194.4, 20.8],
      [-78, 20.8],
      [-78, 22.1],
      [-195.4, 22.1],
    ],
    0.11,
    { sd: 2 },
  );
  datar(
    5,
    1,
    [
      [-205, 11.5],
      [-78, 11.5],
      [-78, 14.5],
      [-205, 14.5],
    ],
    0.09,
    { sd: 16 },
  );
  datar(
    7,
    1,
    [
      [-187, 22.1],
      [-94, 22.1],
      [-94, 30.6],
      [-187, 30.6],
    ],
    0.02,
    { sd: 1 },
  );
  // parkir di depan kantin
  datar(
    6,
    0,
    [
      [-87, -172],
      [-76, -160],
      [-43, -139.4],
      [-32, -125.7],
      [-42, -121.8],
      [-87, -121.8],
    ],
    0.06,
    { sd: 1 },
  );
  {
    const [x0, z0, x1, z1] = LAPANGAN;
    datar(
      5,
      1,
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      0.03,
      { sd: 13 },
    );
  }
  // pelat di sekitar bangunan Asrama Park, Dormitory Hall
  datar(
    7,
    0,
    [
      [-90, -80],
      [-90, -59],
      [-123, -59],
      [-123, -82],
      [-111, -82],
      [-111, -70],
      [-103, -70],
      [-103, -80],
    ],
    0.062,
    { e: () => [2.4, 2.4] },
  );
  datar(
    7,
    0,
    [
      [-196.8, 8],
      [-196.8, -53],
      [-205, -53],
      [-205, 8],
    ],
    0.062,
    { e: () => [2.4, 2.4] },
  );
}
