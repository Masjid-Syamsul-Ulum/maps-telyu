// Garis putih, panah kuning, dan pelat di atas permukaan, lalu tanah asrama dan jalan lingkar (selatan: true).
// Dipanggil benda/tanah/ sesudah permukaan.js.
import { a, b } from './denah.js';
import { tanahLingkar } from '../../tempat/lingkar.js';
import { tanahAsrama } from '../../tempat/asrama/index.js';

// memakai pengumpul yang sama dengan permukaan.js
export function lukisMarka({ garis, pj, sa, DR, datar, selatan, kanstin }) {
  // garis putih dan panah kuning yang sudah aus; batako di bawahnya tetap terlihat
  [
    a(298, 200, 315, 372),
    a(282, 738, 305, 915),
    a(487, 1278, 506, 1486),
    a(1270, 112, 1297, 288),
    a(1206, 640, 1235, 862),
    b(1310, 1090, 1445, 1372),
    b(890, 692, 1075, 680),
  ].forEach(l => garis(11, 0, l, 0.11, 0, { pola: pj(sa), sd: 1 }));
  const panah = (x, z, r, lj, rupa = 0) => {
    const c = Math.cos(r),
      s = Math.sin(r),
      f = p => p.map(([p, q]) => [x + p * c - q * s, z + p * s + q * c]),
      o = { ...pj(DR[lj].a, DR[lj].A), e: () => [0, 1], sd: rupa ? 1 : 0 };
    if (!rupa) {
      datar(
        12,
        0,
        f([
          [-0.1, -0.14],
          [0.6, -0.14],
          [0.6, 0.14],
          [-0.1, 0.14],
        ]),
        0,
        o,
      );
      datar(
        12,
        0,
        f([
          [-0.58, 0],
          [-0.1, -0.28],
          [-0.1, 0.28],
        ]),
        0,
        o,
      );
    } else {
      datar(
        12,
        0,
        f([
          [-0.2, -0.13],
          [1.5, -0.13],
          [1.5, 0.13],
          [-0.2, 0.13],
        ]),
        0,
        o,
      );
      datar(
        12,
        0,
        f([
          [-0.75, 0],
          [-0.2, -0.34],
          [-0.2, 0.34],
        ]),
        0,
        o,
      );
      if (rupa > 1) {
        datar(
          12,
          0,
          f([
            [0.45, 0.13],
            [0.75, 0.13],
            [0.35, 0.85],
            [0.1, 0.72],
          ]),
          0,
          o,
        );
        datar(
          12,
          0,
          f([
            [-0.12, 0.62],
            [0.56, 0.98],
            [-0.02, 1.3],
          ]),
          0,
          o,
        );
      }
    }
  };
  panah(3.3, -16.4, 0, 1);
  panah(0.8, 0.3, 0, 3);
  panah(19.2, -1.2, 1.35, 3, 2);
  panah(21.8, -15.4, 1.75, 3, 2);
  panah(-16.1, -14.4, -1.5, 3, 2);
  panah(14.6, 16.2, 2.6, 3, 1);
  panah(3.6, 17.7, 0.05, 3, 1);
  panah(24.1, -26.4, 2.0, 3, 2);
  panah(53.4, -25.3, -0.25, 3, 1);
  panah(-16.4, -37, -1.55, 3, 1);
  // pelat gelap di halaman asrama
  const kotak = (x, z, w, h, r) => {
    const c = Math.cos(r),
      s = Math.sin(r);
    return [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ].map(([p, q]) => [x + (p * c - q * s) / 2, z + (p * s + q * c) / 2]);
  };
  datar(8, 0, kotak(-26.6, -18.7, 1.3, 5.7, 0.05), 0.075, { sd: 5 });
  if (selatan) {
    tanahAsrama({ datar, garis, kanstin });
    tanahLingkar({ datar, kanstin });
  }
}
