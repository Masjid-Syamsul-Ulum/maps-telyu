// Bentuk gedung kampus yang dipakai beberapa daerah. p = empat sudut denah [[x, z], …]; sisi 0 = p[0] ke p[1].
const campur = (a, b, t) => a + (b - a) * t;

// atap lengkung memanjang sejajar sisi 0: naik di tengah (busur) atau miring ke satu sisi
export function atapLengkung(
  D,
  K,
  p,
  y,
  tinggi,
  { warna = '#8d8f8f', tepi = '#2c5490', tebal = 0.7, lebih = 1.1, n = 10, miring = 0 } = {},
) {
  const g = D.geser(p, lebih),
    { C } = K,
    f = (u, v, e = 0) => {
      const a = [campur(g[0][0], g[1][0], u), campur(g[0][1], g[1][1], u)],
        b = [campur(g[3][0], g[2][0], u), campur(g[3][1], g[2][1], u)];
      return [campur(a[0], b[0], v), y + tinggi * (1 - (2 * u - 1) ** 2) + miring * u + e, campur(a[1], b[1], v)];
    };
  const N = v => [v ? g[3][0] - g[0][0] : g[0][0] - g[3][0], 0, v ? g[3][1] - g[0][1] : g[0][1] - g[3][1]];
  // arah tegak lurus busur di tiap ruas: atapnya mulus, tidak bersegi
  const lx = g[1][0] - g[0][0],
    lz = g[1][1] - g[0][1],
    ll = Math.hypot(lx, lz) || 1,
    tegak = u => {
      const s = (-4 * tinggi * (2 * u - 1) + miring) / ll,
        k = Math.hypot(s, 1);
      return [(-s * lx) / ll / k, 1 / k, (-s * lz) / ll / k];
    };
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    D.bidang('seng', [f(a, 0, tebal), f(b, 0, tebal), f(b, 1, tebal), f(a, 1, tebal)], [0, 1, 0], C(warna), {
      arah: [tegak(a), tegak(b), tegak(b), tegak(a)],
    });
    D.bidang('tembok', [f(a, 0), f(b, 0), f(b, 1), f(a, 1)], [0, -1, 0], C('#b9b8b2'));
    for (const v of [0, 1]) D.bidang('tembok', [f(a, v), f(b, v), f(b, v, tebal), f(a, v, tebal)], N(v), C(tepi));
  }
  for (const u of [0, 1])
    D.bidang(
      'tembok',
      [f(u, 0), f(u, 1), f(u, 1, tebal), f(u, 0, tebal)],
      [(g[1][0] - g[0][0]) * (u ? 1 : -1), 0, (g[1][1] - g[0][1]) * (u ? 1 : -1)],
      C(tepi),
    );
  // dinding pengisi di antara badan gedung dan atap
  const q = (u, v) => {
      const a = [campur(p[0][0], p[1][0], u), campur(p[0][1], p[1][1], u)],
        b = [campur(p[3][0], p[2][0], u), campur(p[3][1], p[2][1], u)];
      return [campur(a[0], b[0], v), campur(a[1], b[1], v)];
    },
    h = u => y + tinggi * (1 - (2 * u - 1) ** 2) + miring * u + 0.02;
  for (let i = 0; i < n; i++)
    for (const v of [0, 1]) {
      const a = q(i / n, v),
        b = q((i + 1) / n, v);
      D.bidang(
        'tembok',
        [
          [a[0], y - 0.05, a[1]],
          [b[0], y - 0.05, b[1]],
          [b[0], h((i + 1) / n), b[1]],
          [a[0], h(i / n), a[1]],
        ],
        N(v),
        C('#e2e1da'),
      );
    }
  if (miring) {
    const a = q(1, 0),
      b = q(1, 1);
    D.bidang(
      'tembok',
      [
        [a[0], y - 0.05, a[1]],
        [b[0], y - 0.05, b[1]],
        [b[0], h(1), b[1]],
        [a[0], h(1), a[1]],
      ],
      [g[1][0] - g[0][0], 0, g[1][1] - g[0][1]],
      C('#e2e1da'),
    );
  }
}

// gedung perkuliahan putih: tiga lantai berjendela dengan kotak tanaman merah bata, lantai teratas berjendela pita, atap bertepi biru
export function gedungPutih(
  D,
  K,
  p,
  {
    lantai = 4,
    tl = 3.8,
    warna = '#e2e1da',
    atap = 'lengkung',
    tepi = '#2c5490',
    tanam = '#93564c',
    lewat = [],
    tinggi = 2,
  } = {},
) {
  const H = lantai * tl;
  D.dinding(p, 0, H, warna);
  D.dinding(D.geser(p, 0.03), 0, 0.7, '#8d8c86');
  for (let i = 0; i < 4; i++) {
    if (lewat.includes(i)) continue;
    const f = D.mukaKe(p, i),
      n = Math.max(2, Math.round(f.L / 4.6)),
      w = f.L / n;
    for (let k = 0; k <= n; k++)
      f.kotak(Math.max(0, k * w - 0.35), Math.min(f.L, k * w + 0.35), 0, H - tl - 0.3, 0.38, warna);
    f.kotak(0, f.L, H - tl - 0.35, H - tl + 0.05, 0.55, '#d2d1c9');
    for (let k = 0; k < n; k++) {
      const a = k * w + 0.75,
        b = (k + 1) * w - 0.75;
      for (let j = 0; j < lantai - 1; j++) {
        f(a, b, j * tl + 1.05, j * tl + 2.95, '#232a2f', { b: 'kaca' });
        f((a + b) / 2 - 0.05, (a + b) / 2 + 0.05, j * tl + 1.05, j * tl + 2.95, '#d8d8d4', { maju: 0.06 });
        if (!K.hp) {
          const y0 = j * tl + 1.05,
            y1 = j * tl + 2.95;
          for (const [u, v] of [
            [a - 0.07, a + 0.02],
            [b - 0.02, b + 0.07],
          ])
            f.kotak(u, v, y0, y1, 0.1, '#cfcfca');
          f.kotak(a - 0.16, b + 0.16, y1, y1 + 0.12, 0.3, '#d3d2ca');
          f.kotak(a - 0.12, b + 0.12, y0 - 0.12, y0, 0.16, '#b7b5ad');
          f(a, b, y1 - 0.16, y1, '#14181a', { maju: 0.055 });
          for (const t of [0.25, 0.75])
            f(a + (b - a) * t - 0.025, a + (b - a) * t + 0.025, y0, y1, '#a9adad', { maju: 0.058 });
          f(a, b, y0 + 1.3, y0 + 1.35, '#a9adad', { maju: 0.058 });
          if ((k * 7 + j * 3 + i) % 9 === 4) {
            f.kotak((a + b) / 2 - 0.4, (a + b) / 2 + 0.4, j * tl + 0.12, j * tl + 0.62, 0.28, '#d2d3cf', {
              mulai: j ? 0.56 : 0.06,
            });
          }
        }
        if (j) f.kotak(a - 0.1, b + 0.1, j * tl + 0.45, j * tl + 1.05, 0.55, tanam);
      }
      for (const y of [0.75, 2.1])
        f(k * w + 0.5, (k + 1) * w - 0.5, H - tl + y, H - tl + y + 0.95, '#262e34', { b: 'kaca' });
      for (let e = 1; e < 3; e++)
        f(
          k * w + 0.5 + ((w - 1) * e) / 3 - 0.06,
          k * w + 0.5 + ((w - 1) * e) / 3 + 0.06,
          H - tl + 0.75,
          H - tl + 3.05,
          warna,
          { maju: 0.06 },
        );
    }
  }
  if (atap === 'datar') {
    const g = D.geser(p, 1.1);
    D.dinding(g, H, H + 0.7, tepi);
    D.plat(g, H, '#b9b8b2', { turun: true });
    D.plat(g, H + 0.7, '#a9aaa8', { b: 'seng' });
  } else atapLengkung(D, K, p, H, atap === 'miring' ? 0 : tinggi, { tepi, miring: atap === 'miring' ? tinggi : 0 });
}
