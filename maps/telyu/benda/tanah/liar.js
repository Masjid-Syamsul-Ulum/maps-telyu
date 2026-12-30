// Tanah, jerami, dan rumput liar yang tumpah dari pulau ke kaki kanstin. Hanya kalau max >= 1024 (tidak di Ringan).
// Dipanggil benda/tanah/ sesudah susun(G); memakai pengundi sendiri dan mengosongkan wadah lebih dulu.
import { rng } from './alat.js';
import { rumpunLiar } from '../../tempat/sekitar.js';

// mengisi ulang wadah dengan tumpahan lalu menyusunnya menjadi mesh sendiri
export function tumpahkanLiar(
  T,
  { max, wadah, smoothR, med, left, iris, right, tk, gt, g2, selatan, garis, susun, G },
) {
  // ---------- tanah, jerami, dan rumput liar yang tumpah dari pulau ke kaki kanstin: tidak rata, terputus-putus (tidak di Ringan)
  if (max >= 1024) {
    const Rg = rng(4711),
      liar = [];
    wadah.datar = [];
    wadah.kanstin = { p: [], n: [], u: [], k: [], i: [] };
    const tumpah = (p, closed, sisi, rapat, batas = () => true) => {
      const P = closed ? [...p, p[0]] : p,
        L = [0];
      for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      let ls = 0;
      if (closed)
        for (let i = 0; i < p.length; i++) {
          const r = p[(i + 1) % p.length];
          ls += p[i][0] * r[1] - r[0] * p[i][1];
        }
      const sg = sisi || (ls > 0 ? -1 : 1),
        tot = L[L.length - 1];
      let k = 1;
      const di = s => {
        while (k < L.length - 1 && L[k] < s) k++;
        while (k > 1 && L[k - 1] > s) k--;
        const t = (s - L[k - 1]) / (L[k] - L[k - 1] || 1),
          A = P[k - 1],
          B = P[k],
          l = L[k] - L[k - 1] || 1;
        return [
          A[0] + (B[0] - A[0]) * t,
          A[1] + (B[1] - A[1]) * t,
          (-(B[1] - A[1]) / l) * sg,
          ((B[0] - A[0]) / l) * sg,
        ];
      };
      for (let s = Rg() * 3; s < tot - 0.6;) {
        const pj = 0.5 + 3.6 * Rg() * Rg(),
          n = Math.max(4, Math.round(pj / 0.13)),
          lb = 0.05 + 0.24 * Rg() * Rg(),
          tg = 0.01 + 0.026 * Rg();
        if (Rg() < rapat && s + pj < tot && batas(di(s + pj / 2))) {
          const v = [],
            f = [];
          for (let i = 0; i <= n; i++) {
            const t = i / n,
              a = Math.sqrt(Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + 1e-4),
              [x, z, nx, nz] = di(s + pj * t),
              w = 0.012 + lb * a * (0.45 + 0.95 * Rg()),
              h = 0.004 + tg * a * (0.6 + 0.7 * Rg());
            for (const [d, y, ny] of [
              [0.08, h, 0.35],
              [0.092 + w * 0.42, h * 0.55, 0.22],
              [0.095 + w, 0.0045, 0.12],
            ]) {
              const X = x + nx * d,
                Z = z + nz * d,
                q = Math.hypot(ny, 1);
              v.push([
                X,
                y,
                Z,
                X,
                Z,
                4 + (((i >> 2) % 3) + 2) / 64,
                0,
                0,
                1,
                0,
                0,
                (nx * ny) / q,
                1 / q,
                (nz * ny) / q,
              ]);
            }
            if (i) {
              const o = i * 3;
              f.push([o - 3, o - 2, o], [o - 2, o + 1, o], [o - 2, o - 1, o + 1], [o - 1, o + 2, o + 1]);
            }
            if (Rg() < 0.16)
              liar.push([
                x + nx * (0.09 + w * 0.4 * Rg()),
                z + nz * (0.09 + w * 0.4 * Rg()),
                0.05 + 0.13 * Rg() * Rg(),
                Rg(),
              ]);
          }
          wadah.datar.push({ lp: 0, f, v });
        } else if (Rg() < 0.5)
          for (let i = 0; i < 3; i++) {
            const [x, z, nx, nz] = di(s + Rg() * Math.min(pj, tot - s - 0.1));
            liar.push([x + nx * 0.1, z + nz * 0.1, 0.04 + 0.08 * Rg(), Rg()]);
          }
        s += pj * (0.8 + 0.7 * Rg());
      }
    };
    for (const k in smoothR) tumpah(smoothR[k], true, 0, 0.62);
    tumpah(med, true, 0, 0.6);
    tumpah(left, false, -1, 0.55);
    tumpah(iris(right, -60, 102), false, 1, 0.5);
    tumpah(tk, false, 1, 0.4);
    tumpah(
      gt.filter(p => p[0] > -60),
      false,
      1,
      0.45,
    );
    tumpah(
      g2.filter(p => p[0] > -60 && p[1] < 38),
      false,
      -1,
      0.45,
    );
    if (selatan)
      garis(
        7,
        0,
        [
          [2.78, 66.9],
          [6.98, 67.75],
        ],
        0.15,
        0,
        { sd: 4, bilas: 0 },
      ); // garis putih melintang di jalan selatan, dekat ujung lapangan beton
    susun(G);
    if (liar.length)
      G.add(
        rumpunLiar(
          T,
          liar.map(([x, z, h, q]) => ({
            x,
            z,
            y: 0,
            h,
            r: q * 6.28,
            c: q < 0.45 ? [0.105, 0.118, 0.04] : q < 0.75 ? [0.15, 0.138, 0.06] : [0.23, 0.185, 0.1],
          })),
          { helai: 9, lebar: 0.055, benih: 3, nama: 'gulma' },
        ),
      );
  }
}
