// Muka utara menara: kaca hijau, tembok berjendela kecil, dan tulisan nama kampus.
// Cara pakai: bangunMukaUtara(bersama), dipanggil berurutan oleh ../buildings.js.
// Dikumpulkan terpisah di utara, tidak ikut B.

export function bangunMukaUtara(bersama) {
  const {
    mk,
    Y0,
    FL,
    B,
    acak,
    wall,
    arc,
    teduh,
    ringFlat,
    cBawah,
    wg,
    ringUbin,
    abu,
    P,
    GR,
    muka,
    RB,
    birai,
    t6,
    lp,
    wt,
    Y2,
    quad,
    pol,
    RY,
    box,
    C,
    ringkas,
    W,
    CR,
    cr,
    R,
    T,
    aniso,
    norm,
    O,
  } = bersama;

  // muka utara (rekaman 31 Juli 2026): kaca hijau dua belas lantai di antara dua tembok putih berjendela kecil, tulisan nama kampus di atasnya.
  // Mesh sendiri, supaya bayangan panggang bagian menara yang lain tetap cocok
  const utara = { putih: mk(), kaca: mk(), gelang: mk(), pita: mk() },
    KC = 52.8,
    YU = Y0 + 12 * FL,
    YB = 70.5;
  let tulisan;
  {
    const asli = { ...B },
      benih = acak.seed;
    Object.assign(B, utara);
    wall(B.kaca, arc(-KC, KC, 0, 2), Y0, YU, {
      tu: 16 * 0.96,
      tv: 2 * FL,
      ref: Y0,
      ...teduh(Y0, YU, 0.85, 0.5, 0.35, 0.8),
    });
    ringFlat(-KC, KC, -0.05, 0.3, YU - 0.05, cBawah, -1);
    wall(B.gelang, arc(-KC, KC, 0.3, 2.5), YU - 0.05, YU + 1.2, wg);
    ringUbin(-KC, KC, -0.9, 0.3, YU + 1.2, abu(0.98));
    wall(B.gelang, arc(-KC, KC, -0.9, 2.5), YU + 1.15, YB, { ...wg, ...teduh(YU + 1.15, YB, 0.7, 0.4) });
    ringFlat(-KC, KC, -1.25, -0.9, YB, abu(0.95));
    wall(P, arc(-KC, KC, -1.25, 4), YU, YB, { inv: -1, tv: GR, c: abu(0.8) });
    muka(-KC, KC, 0.43, 14.64, Y0 + 0.02, RB, { tu: 7.84 });
    ringUbin(-KC, KC, -0.02, 0.43, Y0 + 0.02, abu(0.86), { tu: 7.84 });
    birai(-KC, KC, 0.43, 0.82, 14.48, 14.64, 2, 7.84);
    ringFlat(
      -KC,
      KC,
      -0.02,
      0.82,
      14.48,
      cBawah.map(v => v * 0.32),
      -1,
      2,
      cBawah.map(v => v * 0.75),
    );
    wall(B.pita, arc(-KC, KC, 0, 2), 11.68, 14.48, { tu: 6, ...teduh(11.68, 14.48, 0.85, 0.4, 0.4, 0.6) });
    wall(P, arc(-KC, KC, 0.07, 2), 11.55, 11.7, { tv: GR, c: abu(1.06) });
    for (const m of [1, -1]) {
      const n1 = [10.1, 31.5],
        n2 = [20.5, 26.95];
      wall(
        B.putih,
        [t6, n1, n2].map(q => lp(q, m)),
        11.5,
        YB,
        { ...wt, smooth: false, inv: -m, ...teduh(15.7, YB, 0.72, 1.6) },
      );
      wall(
        P,
        [n1, n2].map(q => lp([q[0] - 0.15, q[1] - 0.3], m)),
        Y2 - 1.1,
        YB,
        { tv: GR, smooth: false, inv: m, c: abu(0.8) },
      );
      quad(
        P,
        [n1, n2, [n2[0] - 0.15, n2[1] - 0.3], [n1[0] - 0.15, n1[1] - 0.3]]
          .map(q => lp(q, m))
          .map(p => [p[0], YB, p[1]]),
        [0, 1, 0],
        [
          [0, 0],
          [2, 0],
          [2, 0.1],
          [0, 0.1],
        ],
        abu(0.95),
      );
      {
        const c = pol(m * (KC - 0.1), 0.25),
          r = m * 0.35 + RY,
          cs = Math.cos(r),
          sn = Math.sin(r),
          f = (a, e) => [c[0] + a * cs + e * sn, c[1] - a * sn + e * cs];
        wall(B.putih, [f(-0.5, -0.4), f(-0.5, 0.4), f(0.5, 0.4), f(0.5, -0.4), f(-0.5, -0.4)], 11.5, YB, {
          ...wt,
          tu: 7.6,
          smooth: false,
          inv: -1,
          u0: 0.1,
        });
        const t = [f(-0.5, -0.4), f(-0.5, 0.4), f(0.5, 0.4), f(0.5, -0.4)];
        quad(
          P,
          t.map(p => [p[0], YB, p[1]]),
          [0, 1, 0],
          t.map(p => [p[0] / GR, p[1] / GR]),
          abu(0.9),
        );
      }
      const A = lp(n2, m),
        Bq = lp(n1, m),
        L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]),
        t = [(Bq[0] - A[0]) / L, (Bq[1] - A[1]) / L],
        n = [t[1] * m, -t[0] * m];
      const gugus = (y, s0, base = A, tt = t, nn = n, w = 1.45, lubang = 1) => {
        const at = (s, o) => [base[0] + tt[0] * s + nn[0] * o, base[1] + tt[1] * s + nn[1] * o],
          ry = Math.atan2(-tt[1], tt[0]),
          kt = (s, o, y, w, h, d, c, sk = '') => {
            const p = at(s, o);
            box(P, p[0], y, p[1], w, h, d, ry, c, sk);
          };
        for (let k = 0; k < 3; k++) {
          const c = s0 + k * (w + 0.32) + w / 2;
          kt(c, 0.015, y - 0.72, w + 0.1, 0.72, 0.05, abu(1.02), 'bt');
          kt(c, 0.03, y - 0.66, w, 0.6, 0.05, C('#262b2e'), 'bt');
          kt(c, 0.05, y - 0.66, 0.07, 0.6, 0.05, C('#d6d7d6'), 'bt');
          kt(c, 0.07, y - 0.76, w + 0.16, 0.07, 0.15, abu(1.02));
          if (k) kt(s0 + k * (w + 0.32) - 0.16, 0.05, y - 0.7, 0.24, 0.68, 0.1, abu(1), 'bt');
        }
        const l = 3 * w + 0.95,
          cm = ringkas ? C('#7d1a30') : [0.34, 0.02, 0.036];
        kt(s0 + l / 2 - 0.1, 0.15, y - 0.02, l + 0.24, 0.3, 0.3, cm);
        kt(s0 + l / 2 - 0.1, 0.11, y - 0.07, l + 0.1, 0.05, 0.2, C('#3c0c15'));
        kt(s0 + l, 0.15, y - 0.8, 0.28, 0.82, 0.3, cm);
        if (lubang) kt(s0 + l * 0.55, 0.03, y + 0.62, 0.26, 0.26, 0.05, C('#54585c'), 'b');
      };
      for (let k = 0; k < 12; k++) gugus(20.4 + k * FL, 0.75);
      // empat lajur jendela di sisi cekung mahkota
      for (let k = 0; k < 4; k++)
        wall(
          P,
          [
            [-3.1, 17.6],
            [-4.45, 15.75],
            [-7.45, 11.35],
            [-8.7, 7.6],
          ].map(q => lp([q[0] + 0.12, q[1] + 0.02], m)),
          Y2 + 1.7 + k * 3.95,
          Y2 + 3.3 + k * 3.95,
          { inv: -m, smooth: true, c: C('#1f2527') },
        );
    }
    // jendela hijau berpasangan di silinder
    {
      const c = W(...CR);
      for (let k = 0; k < 5; k++)
        for (const s of [-0.17, 0.17]) {
          const q = Array.from({ length: 5 }, (_, i) => {
            const a = s - 0.115 + i * 0.0575 - 0.083;
            return [c[0] + (cr + 0.06) * Math.cos(a), c[1] + (cr + 0.06) * Math.sin(a)];
          });
          wall(P, q, Y2 + 0.9 + k * 3.35, Y2 + 2.9 + k * 3.35, { c: C('#35684f') });
        }
    }
    // mesin pendingin di atap utara
    {
      const ac = (x, z, n) => {
        for (let i = 0; i < n; i++) {
          const p = W(x, z + i * 1.55);
          box(P, p[0], Y2 - 1, p[1], 1.5, 1.7, 1.3, RY, C('#cfcfca', R(0.85, 1.05)), 'b', 0.6);
        }
      };
      for (let i = 0; i < 4; i++) {
        ac(15.5 + i * 2.1, 8.5 - i * 0.5, 8);
        ac(15.5 + i * 2.1, -19 + i * 0.5, 7);
      }
    }
    // tulisan merah berdiri di atas gelang
    {
      const w = 2048,
        h = 224,
        k = document.createElement('canvas');
      k.width = w;
      k.height = h;
      const g = k.getContext('2d');
      g.fillStyle = '#b3202a';
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.font = '700 238px "Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif';
      g.fillText('Telkom University', w / 2, 176, w - 20);
      const t = new T.CanvasTexture(k);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = aniso;
      const q = mk();
      for (const o of [0.12, -0.02, -0.16]) {
        const p = arc(26, -26, o, 2);
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i],
            b = p[i + 1],
            n = p.length - 1,
            d = o > 0.1 ? 1 : 0.6;
          quad(
            q,
            [
              [a[0], YU + 1.2, a[1]],
              [b[0], YU + 1.2, b[1]],
              [b[0], YU + 4.25, b[1]],
              [a[0], YU + 4.25, a[1]],
            ],
            norm([a[0] - O[0], 0, a[1] - O[1]]),
            [
              [i / n, 0],
              [(i + 1) / n, 0],
              [(i + 1) / n, 1],
              [i / n, 1],
            ],
            [d, d, d],
          );
        }
      }
      tulisan = [q, t];
    }
    Object.assign(B, asli);
    acak.seed = benih;
  }

  Object.assign(bersama, { utara, tulisan });
}
