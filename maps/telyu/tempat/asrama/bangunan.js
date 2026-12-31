// Bangunan selain gedung asrama: kantin, TJ Mart, Dormitory Hall, kompos, Asrama Park, dan kios.
// Dipakai: bangunanAsrama({ shed, box, polos, C, RM })
import { KANTIN, MART, KOMPOS, TAMAN, KIOS } from './tapak.js';

// dipanggil dari tempat/tult/; shed = bangunan beratap miring satu arah
export function bangunanAsrama({ shed, box, polos, C, RM }) {
  // dinding plester kusam tanpa jendela: bentuk mukanya belum terekam, jadi tidak dikarang
  const f = ([x, z, , , r], a, y, e) => [
      x + a * Math.cos(r) + e * Math.sin(r),
      y,
      z - a * Math.sin(r) + e * Math.cos(r),
    ],
    n = ([, , , , r], a, h, e) => {
      const l = Math.hypot(a, h, e);
      return [(a * Math.cos(r) + e * Math.sin(r)) / l, h / l, (-a * Math.sin(r) + e * Math.cos(r)) / l];
    };
  const tembok = (B, tinggi, c) => {
    const [, , w, d] = B,
      W = w / 2,
      D = d / 2,
      k = c.map(v => v * 1.5),
      b = k.map(v => v * 0.72),
      pt = (L, N) => {
        const [p, q] = L,
          m = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 7));
        RM.ubin(
          [f(B, p[0], -0.2, p[1]), f(B, q[0], -0.2, q[1]), f(B, q[0], tinggi, q[1]), f(B, p[0], tinggi, p[1])],
          N,
          12,
          k,
          m,
          1,
          b,
        );
      };
    for (const s of [-1, 1]) {
      pt(
        [
          [-W * s, s * D],
          [W * s, s * D],
        ],
        n(B, 0, 0, s),
      );
      pt(
        [
          [s * W, s * D],
          [s * W, -s * D],
        ],
        n(B, s, 0, 0),
      );
    }
  };
  // atap pelana memanjang searah d: dua atap miring yang bertemu di tengah
  const pelana = (B, rendah, puncak, c, sel, atap) => {
    const [x, z, w, d, r] = B,
      a = (Math.cos(r) * w) / 4,
      b = (-Math.sin(r) * w) / 4;
    tembok(B, rendah, c);
    shed(x - a, z - b, w / 2, d, rendah, puncak, r, c, sel, atap, 1);
    shed(x + a, z + b, w / 2, d, puncak, rendah, r, c, sel, atap, 1);
    for (const e of [-1, 1]) {
      const q = e * (d / 2 - 0.02);
      RM.bidang(
        [f(B, -w / 2, rendah, q), f(B, w / 2, rendah, q), f(B, 0, puncak, q)],
        n(B, 0, 0, e),
        12,
        c.map(v => v * 1.5),
        [0, 1, 0.4, 0.9],
      );
    }
  };
  const miring = (B, hd, hb, c, sel, atap) => {
    tembok(B, Math.min(hd, hb), c);
    shed(B[0], B[1], B[2], B[3], hd, hb, B[4], c, sel, atap, 1);
  };
  const krem = C('#c6bba8'),
    putih = C('#d9d8d3');
  pelana(KANTIN, 4.2, 6.4, krem, 1, C('#b9a893'));
  pelana(MART, 3.6, 5, putih, 1, C('#a9a49b'));
  // Dormitory Hall dan dua atap di tepi lapangan bola sekarang digambar tempat/asrama-depan.js dan tempat/tengah.js menurut
  // foto 360. Atap lamanya tetap dibuat di bawah tanah dengan jumlah titik yang sama: cahaya panggang mencocokkan mesh lewat
  // jumlah titiknya, dan undian warnanya dipakai bersama
  const hilang = (x, z, w, d, r = 0) => shed(x, z, w, d, -3, -3.4, r, putih, 1, putih, 1);
  tembok([-204.2, -22.5, 12.6, 58.9, 0], -0.25, putih);
  hilang(-207.35, -22.5, 6.3, 58.9);
  hilang(-201.05, -22.5, 6.3, 58.9);
  miring(KOMPOS, 3.2, 3.8, putih, 1, C('#d8d5cd')); // pengelolaan kompos
  pelana(TAMAN[0], 3.6, 3.6, putih, 1, C('#b3b3b0'));
  miring(TAMAN[1], 3.2, 3.6, putih, 1, C('#a9a9a6'));
  miring(TAMAN[2], 3.2, 3.6, putih, 1, C('#bdbcb8'));
  for (const q of KIOS) hilang(...q);
  // gawang dan pagar lapangan bola: lihat tempat/tengah.js
  // bangku di sepanjang lorong
  for (const [x, z, r] of [
    [-101, -53, 0],
    [-116, -53, 0],
    [-134, -115, 0],
    [-151, -121, 0],
    [-168, -53, 0],
    [-103, -115, 0],
  ])
    box(polos, x, 0, z, 1.1, 0.42, 0.5, r, C('#a3282c'), 'b');
}
