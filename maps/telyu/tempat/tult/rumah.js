// Rumah dan gedung pengisi di kampung sekitar.
// Cara pakai: bangunRumah(bersama), dipanggil berurutan oleh ../buildings.js.
// Letaknya mengikuti guna(x, z) dari lahan-jauh.js.
import { diKompleks as diAsrama } from '../asrama/index.js';
import { diKampus, diSukabirus } from '../kampus.js';
import { blokPadat } from '../kota.js';
const diKompleks = (x, z) => diAsrama(x, z) || diKampus(x, z);

export function bangunRumah(bersama) {
  const { C, R, rnd, HP, guna, RM, PI, ringkas, selatan, xJ, ambil, aW, cyl, P, beam, camp, box } = bersama;

  // ---------- rumah: pelana sederhana, digabung (bukan dipakai ulang) supaya ragam warna dan bentuk
  const adaRumah = [];
  {
    const cd = [
        [0.66, 0.64, 0.61],
        [0.55, 0.53, 0.5],
        [0.7, 0.69, 0.67],
        [0.44, 0.42, 0.39],
        [0.58, 0.53, 0.46],
        [0.4, 0.4, 0.39],
      ],
      ca = ['#7c5648', '#6b4a42', '#86706a', '#6f6d6b', '#8d8a87', '#544e4b', '#9a9691', '#775d54'].map(h => C(h));
    let nr = 0;
    // undian lama tetap ditarik (rnd) supaya letak pohon dan rumah berikutnya tidak bergeser
    const rumah = (x, z, w, d, h, r, tb = R(1.4, 2.4)) => {
      nr++;
      for (let i = 0; i < 8; i++) rnd();
      if (diKompleks(x, z) || diSukabirus(x, z, 6) || (!HP && blokPadat(x, z, guna))) return;
      adaRumah.push([x, z, Math.max(w, d) / 2 + 1.5]);
      if (w > 17 || d > 17)
        RM.kotak(x, z, d > w ? d : w, h, d > w ? w : d, d > w ? r + PI / 2 : r, 19, 9, 6, {
          a: 4,
          pelana: Math.max(1, tb),
          atap: [0.95, 0.93, 0.9],
        });
      else
        RM.rumah({
          x,
          z,
          w,
          d,
          h,
          r,
          tb,
          dekat: Math.hypot(x, z) < (HP ? 190 : 300),
          putih: z < -120 && z > -335 && x > -70 && x < 140,
        });
    };
    for (const [x, z, w, d, h, r, tb] of [
      [63, 88, 13, 14, 6.4, 0.42],
      [76, 97, 12, 13, 6.2, 0.42],
      [104, 66, 13, 12, 6.4, 0.3],
      [32.4, 103, 9, 19, 9.6, 0.12, 0.1],
      [17.4, 113, 7.6, 20, 6.2, 0.12],
      [12.4, 91, 5.4, 13, 3.4, 0.1],
      [16.2, 67.8, 3.6, 3.4, 3, 0.1, 0.1],
      [48, 78, 10, 8, 4, 0.2],
      [90, 84, 10, 9, 6, 0.3],
      [118, 88, 11, 10, 6, 0.2],
      [46, 120, 11, 9, 6, 0.2],
      [43, 137, 9, 9, 6, 0.2],
      [60, 122, 11, 8, 4, -0.2],
      [103, 104, 12, 9, 6, 0.2],
      [27, 150, 14, 8, 4, 0.15],
      [26, 171, 16, 9, 4, 0.1],
      [10, 184, 18, 9, 4, 0.1],
      [-4, 196, 16, 10, 4, 0.05],
      [38, -147, 7, 9, 6, 0.1, 0.1],
      [48.5, -146, 8, 8, 5.4, 0.1, 0.1],
      [203, -28, 13, 11, 6.6, -0.1],
      [190, -24, 8, 7, 3.4, -0.1],
      [165, -20, 15, 11, 6.4, 0.1],
      [181, -8, 10, 8, 4, 0.1],
      [-54, 146, 22, 38, 5, 0.12],
      [-72, 160, 20, 34, 6, 0.12],
      [-60, 118, 12, 14, 4, 0.12],
      [120, 474, 46, 12, 9, 0.1],
    ])
      rumah(x, z, w, d, h, r, tb);
    if (!ringkas)
      for (const [x, z, w, d, h, r, g] of [
        [38, -147, 7, 9, 6.7, 0.1, 0.62],
        [48.5, -146, 8, 8, 6.1, 0.1 + PI / 2, 0.4],
      ]) {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
          W = w / 2,
          D = d / 2,
          k = [g, g * 0.97, g * 0.93];
        for (const s of [-1, 1]) {
          RM.bidang(
            [
              f(s * (W + 0.6), h - 0.35, D + 0.5),
              f(s * (W + 0.6), h - 0.35, -D - 0.5),
              f(0, h + 2, -D - 0.5),
              f(0, h + 2, D + 0.5),
            ],
            [s * 0.5 * cs, 0.86, -s * 0.5 * sn],
            2,
            k,
          );
          RM.bidang(
            [f(-W, h - 0.1, s * D), f(W, h - 0.1, s * D), f(0, h + 1.9, s * D)],
            [s * sn, 0, s * cs],
            12,
            [1.35, 1.38, 1.42],
          );
        }
      } // atap pelana gelap di atas dua rumah putih terdekat
    for (const [x, z, w, d, c] of [
      [-74, -150, 28, 8, '#8f8d88'],
      [-64, -165, 24, 9, '#a5a19a'],
      [-82, -178, 26, 8, '#7d7a76'],
      [-66, -136, 18, 7, '#9a9590'],
    ]) {
      if (diKompleks(x, z)) continue;
      RM.kotak(x, z, w, 2.9, d, 0.1, 12, 7, 3.1, { a: 6, pelana: 1.1, warna: [0.7, 0.68, 0.64] });
    }
    for (let i = 0; i < 24; i++)
      rumah(
        21 + (i % 8) * 7.6 + R(-0.5, 0.5),
        -210 - ((i / 8) | 0) * 15 + R(-1, 1) - (i % 8) * 0.6,
        7,
        9.6,
        4,
        0.1,
        2.1,
      );
    for (let i = 0; i < 6; i++) rumah(-120 + i * 8, -331 + i * 7, 6.6, 8.6, 3.8, -0.7, 2); // perumahan beratap abu di barat laut
    for (let i = 0; nr < (HP ? 420 : 640) && i < 5000; i++) {
      const a = rnd() * 2 * PI,
        r = Math.sqrt(R(140 * 140, 440 * 440)),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (
        guna(x, z) !== 2 ||
        (x > 2 && x < 52 && z > 60 && z < 480 && Math.abs(x - 32 - z * 0.06) < 14) ||
        (selatan && z > 60 && z < 430 && Math.abs(x - xJ(z)) < 11) ||
        (x > -176 && x < 128 && z > -134 && z < 72)
      )
        continue;
      rumah(
        x,
        z,
        R(6, 12),
        R(6, 10),
        rnd() < 0.35 ? R(5.5, 7) : R(3, 4.2),
        ambil(aW, x / 700, z / 700) * -3 + R(-0.1, 0.1),
      );
    }
    for (let i = 0, n = 0; n < (HP ? 170 : 270) && i < 3000; i++) {
      const x = R(-46, 330),
        z = -292 - 380 * Math.pow(rnd(), 1.25);
      if (guna(x, z) !== 2 && rnd() < 0.7) continue;
      rumah(
        Math.round(x / 11.5) * 11.5 + R(-1.6, 1.6),
        Math.round(z / 12.5) * 12.5 + R(-1.6, 1.6),
        R(8, 12),
        R(7, 10.5),
        rnd() < 0.45 ? R(5.6, 7.4) : R(3.2, 4.4),
        0.12 + (ambil(aW, x / 500, z / 500) - 0.5) * 0.8 + (rnd() < 0.3 ? PI / 2 : 0),
      );
      n++;
    }
    for (const [x, z, w, d, r] of [
      [-229, -1090, 90, 40, 0.15],
      [-340, -1170, 120, 44, 0.1],
      [-72, -1090, 100, 34, 0.05],
      [90, -1118, 90, 40, 0.05],
      [-590, -1450, 150, 50, 0.2],
      [-668, -1430, 120, 50, 0.2],
      [-430, -1290, 110, 50, 0.1],
      [210, -900, 70, 34, 0.2],
      [330, -760, 60, 30, 0.1],
      [-420, -930, 90, 40, 0.25],
      [40, -960, 60, 30, 0.1],
      [-180, -900, 70, 30, 0.2],
    ]) {
      const k = R(0.8, 1.05),
        t = rnd() < 0.5;
      RM.kotak(x, z, w, 8, d, r, 17, 14, 8, {
        a: t ? 5 : 6,
        pelana: d * 0.09,
        warna: [k, k, k],
        atap: (q => [q, q, q])(R(0.9, 1.1)),
      });
    }
    // penanda jauh: menara pendingin, tiang listrik, gedung kota
    cyl(P, -88, 0, 22, -2140, 20, C('#8d8a88'), 14, false, { r1: 14.5 });
    cyl(P, -88, 22, 58, -2140, 14.5, C('#8d8a88'), 14, true, { r1: 17 });
    for (const [x, z, h] of [
      [-563, -1388, 52],
      [348, -944, 46],
      [411, -1058, 46],
      [513, -400, 45],
      [672, -279, 45],
      [420, 380, 44],
    ]) {
      for (const [a, b] of [
        [-3, -3],
        [3, -3],
        [3, 3],
        [-3, 3],
      ])
        beam(P, [x + a, 0, z + b], [x + a * 0.15, h, z + b * 0.15], 0.5, C('#6d7072'));
      for (const y of [0.62, 0.76, 0.9]) beam(P, [x - 6, h * y, z], [x + 6, h * y, z], 0.5, C('#6d7072'));
    }
    {
      const mst = (x, z, h, w, wn) => {
        const n = Math.round(h / 4.5),
          rr = t => (w * camp(1, 0.42, t)) / 2;
        for (let k = 0; k < n; k++) {
          const a = k / n,
            b = (k + 1) / n,
            c = wn[k % wn.length],
            f = (t, i) => {
              const q = (i * PI) / 2 + PI / 4;
              return [x + Math.cos(q) * rr(t) * 1.414, h * t, z + Math.sin(q) * rr(t) * 1.414];
            };
          for (let i = 0; i < 4; i++) {
            beam(P, f(a, i), f(b, i), 0.22, c);
            beam(P, f(k % 2 ? a : b, i), f(k % 2 ? b : a, i + 1), 0.13, c);
          }
        }
        for (let i = 0; i < 9; i++)
          box(
            P,
            x + Math.cos(i * 2.1) * w * 0.42,
            h * R(0.72, 0.97),
            z + Math.sin(i * 2.1) * w * 0.42,
            0.5,
            2.2,
            0.5,
            R(0, 3),
            C('#d6d6d4'),
            'b',
          );
      };
      mst(12, 248, 41, 3.4, [C('#b9babb')]);
      for (let i = 0; i < 18; i++)
        rnd(); /* menara di danau: lihat danau.js */ /* apartemen di selatan: lihat selatan.js */
    }
    for (const [x, z, w, d, h] of [
      [616, -1698, 20, 16, 72],
      [640, -1720, 44, 22, 26],
      [300, -1300, 60, 26, 18],
      [640, -760, 80, 30, 14],
      [-160, -1500, 50, 24, 22],
      [30, -1620, 70, 26, 20],
      [-560, -520, 60, 30, 12],
      [-1010, 260, 70, 40, 12],
      [700, 300, 60, 40, 14],
      [180, 760, 60, 34, 18],
      [420, 860, 34, 24, 34],
      [-300, 940, 80, 36, 12],
      [-180, 900, 28, 22, 42],
    ]) {
      const r = R(0, 1),
        k = R(0.8, 1.05);
      RM.kotak(x, z, w, h, d, r, h > 25 ? 18 : 16, 13, h > 25 ? 18 : 10, { warna: [k, k, k] });
    }
  }

  Object.assign(bersama, { adaRumah });
}
