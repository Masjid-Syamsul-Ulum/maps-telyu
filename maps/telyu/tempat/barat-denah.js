// Garis denah sisi barat kampus yang dipakai bersama barat.js dan barat-gedung.js.
import { JALAN } from './kampus.js';
export const PI = Math.PI,
  kot = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ];
// promenade di sebelah jalan satu jalur
export const PROMENADE = [
    [-641.7, 218],
    [-640.3, 250],
    [-638.3, 295],
    [-637, 335],
  ],
  AUDITORIUM = kot(-613, 154, -585, 184.4),
  GUDANG = kot(-584.6, 168, -573, 183);
export const TELKOMART = kot(-566.4, 43, -555.6, 62.6),
  RIUNG = kot(-555.4, 17.4, -539.2, 48),
  KANTIN = kot(-555.4, 48, -537.6, 62.8),
  ATM = kot(-537, 55, -532.4, 62),
  ASRAMA = kot(-527, 1.4, -508.4, 52),
  UTILITAS = kot(-598.6, 54, -585.4, 60),
  PUTRI = [
    [-546.7, 92.5],
    [-545.3, 79.8],
    [-522.4, 81.6],
    [-510, 87],
    [-510.1, 96.3],
  ],
  MUSHOLA = kot(-555.4, 83, -548.4, 89.6),
  POS = kot(-624, 62, -612.4, 66);
// selasar beratap seng: dari serambi auditorium ke utara, dan keliling timur parkiran sampai jalan utama
export const SELASAR = [
  [
    [-594, 186.8],
    [-565, 186.4],
    [-541, 186],
  ],
  [
    [-534.6, 230.6],
    [-549.5, 233.1],
    [-586.2, 234.8],
    [-622, 236.6],
  ],
  [
    [-625.6, 240],
    [-624.9, 294],
    [-622.8, 340],
  ],
];
// letak x sumbu jalan pada z tertentu
export const sumbu = (n, z) => {
    const g = JALAN[n][0];
    for (let i = 1; i < g.length; i++)
      if (z <= g[i][1]) {
        const [a, b] = [g[i - 1], g[i]];
        return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
      }
    return g.at(-1)[0];
  },
  median = z => (sumbu('baratutara', z) + sumbu('baratselatan', z)) / 2;
export const TEMBOK = [
    [-760, 68.4],
    [-706, 65.4],
    [-650, 61.5],
    [-642, 57.6],
    [-634, 50.6],
    [-626.6, 43],
    [-622, 37],
  ],
  W0 = '#d9dad5',
  BAMBU = [
    [-531.6, 75],
    [-529.4, 76.2],
  ],
  BERINGIN = [-621.4, 226.6];
