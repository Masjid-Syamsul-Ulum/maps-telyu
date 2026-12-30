// Alat menyusun muka gedung asrama: segi empat, kotak, jendela, AC, dan kain jemuran, ditulis ke jaring M (muka) dan A (atap).
// Dipakai muka.js: alatMuka({ uv }) mengembalikan semua alat, warna, dan nomor undian bersama
import { TGH, PJG, LB, LT } from './muka-ukuran.js';

export function alatMuka({ uv }) {
  const buat = () => ({ p: [], n: [], u: [], c: [], j: [], a: [], i: [] }),
    M = buat(),
    A = buat(),
    U0 = uv('bersih', 0.5, 0.5),
    nol = [0, 0, 0, 0];
  const quad = (q, P, N, c, { j = nol, uj, a = nol, g } = {}) => {
    const o = q.p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      s = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    P.forEach((v, k) => {
      const t = g ? g[k] : 1;
      q.p.push(...v);
      q.n.push(...N);
      q.u.push(...U0);
      q.c.push(c[0] * t, c[1] * t, c[2] * t);
      q.j.push(j[0], j[1], uj ? uj[k][0] : j[2], uj ? uj[k][1] : j[3]);
      q.a.push(...(Array.isArray(a[0]) ? a[k] : a));
    });
    s > 0 ? q.i.push(o, o + 1, o + 2, o, o + 2, o + 3) : q.i.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  const PUTIH = [0.8, 0.8, 0.79],
    AMBANG = [0.62, 0.61, 0.58],
    MERAH = [0.36, 0.04, 0.055],
    KISI = [0.15, 0.058, 0.046],
    GELAP = [0.03, 0.026, 0.024],
    PIPA = [0.6, 0.6, 0.57];
  // muka tegak menghadap s di x tetap; TB = dinding bercat pita (jenis 8 di shader)
  const TB = { j: [8, 0, 0, 0] },
    tegak = (s, x, z0, z1, y0, y1, c, o) =>
      y1 - y0 > 0.01 &&
      quad(
        M,
        [
          [s * x, y0, z0],
          [s * x, y0, z1],
          [s * x, y1, z1],
          [s * x, y1, z0],
        ],
        [s, 0, 0],
        c,
        o,
      );
  const kotak = (s, x0, x1, y0, y1, z0, z1, c, { bawah = true, atas = true, o } = {}) => {
    if (c === MERAH && y1 - y0 > 3) {
      const r = 0.045,
        q = 0.72,
        L = (a, b, na, nb) => {
          quad(
            M,
            [
              [s * x1, y0, a],
              [s * x1, y0, b],
              [s * x1, y1, b],
              [s * x1, y1, a],
            ],
            [s, 0, 0],
            c,
            { ...o, g: [1.06, 1.06, 1.06, 1.06] },
          );
          [na, nb, nb, na].forEach((v, k) => {
            const i = M.n.length - 12 + k * 3;
            M.n[i] = s * Math.sqrt(1 - v * v);
            M.n[i + 2] = v;
          });
        };
      L(z0, z0 + r, -q, 0);
      L(z1 - r, z1, 0, q);
      tegak(s, x1, z0 + r, z1 - r, y0, y1, c, o);
    } else tegak(s, x1, z0, z1, y0, y1, c, o);
    for (const [z, n] of [
      [z0, -1],
      [z1, 1],
    ])
      quad(
        M,
        [
          [s * x0, y0, z],
          [s * x1, y0, z],
          [s * x1, y1, z],
          [s * x0, y1, z],
        ],
        [0, 0, n],
        c,
        o,
      );
    if (atas)
      quad(
        M,
        [
          [s * x0, y1, z0],
          [s * x1, y1, z0],
          [s * x1, y1, z1],
          [s * x0, y1, z1],
        ],
        [0, 1, 0],
        c,
        o,
      );
    if (bawah)
      quad(
        M,
        [
          [s * x0, y0, z0],
          [s * x1, y0, z0],
          [s * x1, y0, z1],
          [s * x0, y0, z1],
        ],
        [0, -1, 0],
        c.map(v => v * 0.6),
        o,
      );
  };
  const nomor = { n: 1 }; // nomor urut undian, dipakai bersama semua bagian muka
  // satu lubang jendela selebar w setinggi h, kaca mundur 16 cm; daun jendelanya digantung di atas
  const jendela = (s, x, z, y, w, h) => {
    const d = 0.16,
      a = z - w / 2,
      b = z + w / 2,
      X = x - d,
      id = nomor.n++,
      k = [0.62, 0.61, 0.6];
    quad(
      M,
      [
        [s * X, y, a],
        [s * X, y, b],
        [s * X, y + h, b],
        [s * X, y + h, a],
      ],
      [s, 0, 0],
      [1, 1, 1],
      {
        j: [1, id, 0, 0],
        uj: [
          [-w / 2, -h / 2],
          [w / 2, -h / 2],
          [w / 2, h / 2],
          [-w / 2, h / 2],
        ],
        a: [w, h, 0, 0],
      },
    );
    for (const [e, n] of [
      [a, 1],
      [b, -1],
    ])
      quad(
        M,
        [
          [s * X, y, e],
          [s * x, y, e],
          [s * x, y + h, e],
          [s * X, y + h, e],
        ],
        [0, 0, n],
        k,
      );
    quad(
      M,
      [
        [s * X, y + h, a],
        [s * x, y + h, a],
        [s * x, y + h, b],
        [s * X, y + h, b],
      ],
      [0, -1, 0],
      k.map(v => v * 0.6),
    );
    quad(
      M,
      [
        [s * X, y, a],
        [s * x, y, a],
        [s * x, y, b],
        [s * X, y, b],
      ],
      [0, 1, 0],
      k,
    );
    if (w < 1) {
      const W = w - 0.05,
        H = h * 0.6,
        t = y + h - 0.02,
        x1 = x - 0.045;
      quad(
        M,
        [
          [s * x1, t - H, z - W / 2],
          [s * x1, t - H, z + W / 2],
          [s * x1, t, z + W / 2],
          [s * x1, t, z - W / 2],
        ],
        [s, 0, 0],
        [1, 1, 1],
        {
          j: [2, id, 0, 0],
          uj: [
            [-W / 2, -H / 2],
            [W / 2, -H / 2],
            [W / 2, H / 2],
            [-W / 2, H / 2],
          ],
          a: [s * x1, t, z, 0],
        },
      );
    }
    kotak(s, x, x + 0.52, y + h + 0.07, y + h + 0.16, z - w / 2 - 0.22, z + w / 2 + 0.22, AMBANG);
  };
  // lajur dinding dari z0 ke z1 dengan satu kolom jendela
  const lajur = (s, x, z0, z1, zc, w, tinggi, buka) => {
    const a = zc - w / 2,
      b = zc + w / 2,
      g = { ...TB };
    tegak(s, x, z0, a, 0, tinggi, PUTIH, g);
    tegak(s, x, b, z1, 0, tinggi, PUTIH, g);
    let y = 0;
    for (const [v, h] of buka) {
      tegak(s, x, a, b, y, v, PUTIH, g);
      jendela(s, x, zc, v, w, h);
      y = v + h;
    }
    tegak(s, x, a, b, y, tinggi, PUTIH, g);
  };
  // benda pilihan: di letak aslinya menciut jadi satu titik, dibesarkan shader kalau undiannya kena (peluang p)
  const pilihan = (jenis, p, c0, isi) => {
    const id = nomor.n++;
    isi((P, N, c, uj) => {
      const o = P.map(v => [v[0] - c0[0], v[1] - c0[1], v[2] - c0[2], p]);
      const q = M,
        k = q.p.length;
      quad(q, P, N, c, { j: [jenis, id, 0, 0], uj, a: o });
      for (let i = k; i < q.p.length; i += 3) {
        q.p[i] = c0[0];
        q.p[i + 1] = c0[1];
        q.p[i + 2] = c0[2];
      }
    });
  };
  const ac = (s, x, y, z, p) =>
    pilihan(4, p, [s * x, y, z], f => {
      const a = z - 0.4,
        b = z + 0.4,
        X0 = s * (x + 0.08),
        X1 = s * (x + 0.38),
        t = y + 0.56,
        c = [0.62, 0.62, 0.59];
      f(
        [
          [X1, y, a],
          [X1, y, b],
          [X1, t, b],
          [X1, t, a],
        ],
        [s, 0, 0],
        c,
        [
          [-0.4, -0.28],
          [0.4, -0.28],
          [0.4, 0.28],
          [-0.4, 0.28],
        ],
      );
      f(
        [
          [X0, t, a],
          [X1, t, a],
          [X1, t, b],
          [X0, t, b],
        ],
        [0, 1, 0],
        c,
        [9, 9, 9, 9].map(v => [v, v]),
      );
      f(
        [
          [X0, y, a],
          [X1, y, a],
          [X1, y, b],
          [X0, y, b],
        ],
        [0, -1, 0],
        c.map(v => v * 0.4),
        [9, 9, 9, 9].map(v => [v, v]),
      );
      for (const [e, n] of [
        [a, -1],
        [b, 1],
      ])
        f(
          [
            [X0, y, e],
            [X1, y, e],
            [X1, t, e],
            [X0, t, e],
          ],
          [0, 0, n],
          c.map(v => v * 0.9),
          [9, 9, 9, 9].map(v => [v, v]),
        );
    });
  const NOLU = [0, 1, 2, 3].map(() => [0, 0]);
  // rangka atap melendut di antara tumpuannya, paling dalam di tengah bentang; tepi yang bertemu tembok dan lis ujung tetap
  const lendut = (x, z) => {
    const t = Math.min(1, Math.max(0, (Math.abs(z) - TGH) / (PJG - 0.2 - TGH))),
      k = Math.sin(t * Math.PI);
    return (
      -k *
      (0.045 + 0.04 * Math.sin(t * 7.3 + (z > 0 ? 1.2 : 3.9)) + 0.018 * Math.sin(t * 19 + z)) *
      (1 - (0.45 * Math.abs(x)) / LB)
    );
  };
  const kain = (P, N, p, c0) =>
    pilihan(5, p, c0, f => {
      f(
        P,
        N,
        [1, 1, 1],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
      f(
        P,
        N.map(v => -v),
        [0.8, 0.8, 0.8],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
    });

  const LANTAI = k => [k * LT + 0.8, 1.34];
  return {
    LANTAI,
    lajur,
    quad,
    M,
    PUTIH,
    TB,
    tegak,
    GELAP,
    kotak,
    KISI,
    MERAH,
    PIPA,
    ac,
    kain,
    lendut,
    A,
    nomor,
    pilihan,
    NOLU,
  };
}
