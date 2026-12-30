// Peta warna lahan dekat dan rinciannya (rumput, kerikil, bercak).
// Cara pakai: buatTeksturLahan(bersama), dipanggil berurutan oleh ../buildings.js.
// Keduanya digabung di shader bahan lahan, lihat bahan.js.
import { petaLingkar, SUKAPURA } from '../lingkar.js';

export function buatTeksturLahan(bersama) {
  const { cv, css, R, ny, rnd, selatan, nL, ambil, aW, aH, S2L, halus, camp, klem, T, aniso } = bersama;

  // ================= LAHAN DEKAT: peta warna besar + tekstur rinci diulang (di shader) =================
  const LX = -180,
    LZ = -136,
    LW = 310,
    LD = 210;
  const tLahan = cv(
    1024,
    694,
    (g, w, h, c) => {
      const c2 = document.createElement('canvas');
      c2.width = c.width;
      c2.height = c.height;
      const m = c2.getContext('2d', { willReadFrequently: true });
      m.scale(c.width / w, c.height / h);
      for (const q of [g, m]) {
        q.scale(w / LW, h / LD);
        q.translate(-LX, -LZ);
        q.lineJoin = 'round';
      }
      // jenis: 0 keras, .5 tanah, 1 rumput; b = seberapa cokelat
      const jl = (q, p, tutup) => {
          q.beginPath();
          p.forEach((v, i) => q[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
          tutup && q.closePath();
        },
        jn = (j, b = 0.5) => css(j * 255, b * 255, 0),
        pg = (cl, j, p, b, a = 1) => {
          g.globalAlpha = m.globalAlpha = a;
          g.fillStyle = cl;
          m.fillStyle = jn(j, b);
          jl(g, p, 1);
          g.fill();
          jl(m, p, 1);
          m.fill();
          g.globalAlpha = m.globalAlpha = 1;
        },
        ln = (cl, j, wd, p, b, a = 1) => {
          g.globalAlpha = m.globalAlpha = a;
          g.strokeStyle = cl;
          m.strokeStyle = jn(j, b);
          g.lineWidth = m.lineWidth = wd;
          jl(g, p);
          g.stroke();
          jl(m, p);
          m.stroke();
          g.globalAlpha = m.globalAlpha = 1;
        },
        kt = (x0, z0, x1, z1) => [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ];
      const bl = (cl, j, x, z, rx, rz, b, a) => {
        for (const [q, f] of [
          [g, cl],
          [m, jn(j, b)],
        ]) {
          q.save();
          q.translate(x, z);
          q.rotate(R(-0.3, 0.3));
          q.scale(rx, rz);
          const s = q.createRadialGradient(0, 0, 0, 0, 0, 1),
            t = f.replace(/[\d.]+\)$/, '0)');
          s.addColorStop(0, f);
          s.addColorStop(0.55, f);
          s.addColorStop(1, t);
          q.globalAlpha = a;
          q.fillStyle = s;
          q.fillRect(-1, -1, 2, 2);
          q.restore();
        }
      };
      const hj = ny(112, 112, 58),
        hjT = ny(83, 97, 44),
        hjC = ny(124, 140, 66),
        ck = ny(152, 126, 92),
        kr = ny(125, 103, 64),
        as = ny(140, 131, 122),
        jp = ny(130, 122, 114),
        bt = ny(209, 196, 184),
        ap = ny(178, 168, 156);
      g.fillStyle = hjT;
      g.fillRect(LX, LZ, LW, LD);
      m.fillStyle = jn(1, 0.25);
      m.fillRect(LX, LZ, LW, LD);
      pg(
        kr,
        1,
        [
          [-180, 24],
          [-36, 24],
          [-34, 74],
          [-180, 74],
        ],
        0.62,
      );
      pg(
        hj,
        1,
        [
          [-104, -107],
          [-24, -107],
          [24, -118],
          [24, -140],
          [-104, -140],
        ],
        0.4,
      );
      pg(
        hjC,
        1,
        [
          [24, -118],
          [100, -128],
          [100, -140],
          [24, -140],
        ],
        0.1,
      );
      pg(hjT, 1, kt(-180, -136, -122, 12), 0.3);
      pg(hjC, 1, kt(96, -136, 130, 0), 0.1);
      // halaman asrama
      pg(hj, 1, kt(-124, -105, -20, 11.8), 0.45);
      pg(ck, 1, kt(-67.5, -105, -47, 11.8), 0.82, 0.8);
      pg(ck, 1, kt(-103, -105, -83, 11.8), 0.7, 0.7);
      for (const z of [-46, -52]) pg(ck, 1, kt(-120, z - 3, -26, z + 3), 0.8, 0.5);
      for (let i = 0; i < 90; i++)
        bl(rnd() < 0.5 ? ck : hjC, 1, R(-122, -24), R(-104, 11), R(2, 6), R(2, 9), rnd() < 0.55 ? 0.95 : 0.1, 0.55);
      for (let z = -100; z < 11; z += 7) {
        bl(ck, 0.8, -28 + R(-1, 1), z, 2.4, 3, 0.95, 0.6);
        bl(hjC, 1, -30.2, z + 3, 1.6, 3.6, 0.05, 0.6);
      }
      for (const x of [-57.9, -92])
        ln(jp, 0, 2.5, [
          [x, -105],
          [x, 11.8],
        ]);
      ln(jp, 0, 2.2, [
        [-122, -47.6],
        [-24.4, -47.6],
      ]);
      for (const z of [-19.6, -85]) pg(jp, 0, kt(-62.6, z - 5, -52.2, z + 5));
      for (const z of [-19.6, -85]) {
        pg(jp, 0, kt(-131.5, z - 4, -121, z + 4));
        ln(jp, 0, 3, [
          [-100, z],
          [-92, z],
        ]);
      }
      for (const x of [-39.6, -73.9, -108.8, -143])
        for (const z of [-18.6, -83]) pg(ap, 0, kt(x - 10.2, z - 25.8, x + 10.2, z + 25.8));
      // jalan dan lahan di timur asrama
      ln(as, 0, 7, [
        [-180, 18],
        [-110, 19.4],
        [-40, 19.3],
      ]);
      pg(as, 0, kt(-108, 21, -74, 30));
      pg(
        ap,
        0,
        [
          [-34, 29],
          [-6, 30],
          [-5, 41],
          [-34, 41],
        ],
        0,
        0.7,
      );
      pg(
        ny(214, 206, 200),
        0,
        selatan
          ? [
              [-31, 41],
              [5.8, 41.5],
              [5, 50],
              [3.2, 59],
              [0.6, 71],
              [-30, 70],
            ]
          : [
              [-31, 41],
              [5.5, 41.5],
              [9, 74],
              [-29, 74],
            ],
      );
      for (let i = 0; i < 26; i++)
        bl(rnd() < 0.6 ? ny(190, 180, 172) : ny(226, 220, 214), 0, R(-29, 6), R(42, 73), R(1, 5), R(1, 5), 0.5, 0.35);
      for (let k = 0; k < 6; k++)
        ln(
          ny(176, 166, 158),
          0,
          0.12,
          [
            [-30.6, 43 + k * 6],
            [6.4, 43.6 + k * 6],
          ],
          0,
          0.5,
        );
      pg(
        ck,
        0.6,
        [
          [-36, 23],
          [-24, 23],
          [-7, 30],
          [-7, 34],
          [-34, 32],
        ],
        0.8,
      );
      selatan
        ? (ln(ap, 0, 3, [
            [14.4, 40],
            [12.4, 55],
            [10.4, 66],
            [9, 75],
          ]),
          ln(as, 0, 5.4, [
            [9.4, 40],
            [8.6, 50],
            [6.6, 60],
            [3.8, 73],
            [3.4, 76],
          ]))
        : ln(as, 0, 6.6, [
            [14.6, 45],
            [19, 75],
          ]);
      // sisi menara: jalan lingkar, pelataran, rumput
      pg(
        hj,
        1,
        [
          [19, -97],
          [30, -112],
          [44, -119.5],
          [75, -122],
          [100, -112],
          [110, -80],
          [108, -50],
          [96, -24],
          [70, -21],
          [40, -40],
          [18, -60],
        ],
        0.25,
      );
      pg(as, 0, petaLingkar.jalan);
      pg(as, 0, petaLingkar.pintu);
      pg(bt, 0, petaLingkar.pelataran[0], 0, 0.8);
      pg(as, 0, petaLingkar.pelataran[1]);
      ln(as, 0, 7, SUKAPURA);
      pg(
        ck,
        1,
        [
          [-20, -106],
          [22, -106],
          [18, -97],
          [-20, -96],
        ],
        0.5,
        0.7,
      );
      // pekarangan: beton kusam, puing, jalur rumput
      pg(
        bt,
        0.12,
        [
          [27.8, -13.8],
          [36.9, -14.2],
          [59.5, -19],
          [69.5, -21.6],
          [95, -30],
          [96, 3],
          [54.2, 6.3],
          [30.4, 12.3],
          [25.2, 13.8],
          [24, 8],
          [25.9, -3.7],
        ],
        0.5,
      );
      for (let i = 0; i < 70; i++) {
        const x = R(28, 92),
          z = R(-20, 9);
        bl(
          rnd() < 0.4 ? ny(178, 160, 146) : ny(216, 207, 197),
          rnd() < 0.25 ? 0.3 : 0.1,
          x,
          z,
          R(1, 5),
          R(1, 4),
          0.5,
          0.45,
        );
      }
      bl(ny(196, 170, 154), 0.3, 35.6, -2.5, 6.4, 11, 0.6, 0.95);
      pg(
        hjT,
        1,
        [
          [33, -13.6],
          [39.8, -13.4],
          [40.2, -7.6],
          [43.7, 0],
          [42.6, 1.7],
          [38.9, -0.5],
          [37.6, -6.5],
          [36, -12.4],
        ],
        0.2,
        0.9,
      );
      for (let i = 0; i < 14; i++) bl(hjC, 1, R(37, 43), R(-13, 0), 1.2, 1.4, 0.1, 0.7);
      // kebun dan rumah di timur tembok
      pg(
        hjT,
        1,
        [
          [25.6, 14.6],
          [54.2, 7],
          [96, 3.6],
          [130, 0],
          [130, 74],
          [23, 74],
          [21.6, 45],
          [23.3, 15.4],
        ],
        0.2,
      );
      for (let i = 0; i < 130; i++)
        bl(
          rnd() < 0.55 ? ny(58, 72, 32) : rnd() < 0.5 ? ny(120, 132, 62) : ny(150, 128, 98),
          1,
          R(24, 128),
          R(10, 74),
          R(2, 7),
          R(2, 6),
          rnd(),
          0.55,
        );
      pg(
        ny(196, 178, 158),
        0.25,
        [
          [27.4, 19.6],
          [33.4, 19.4],
          [32.2, 41.6],
          [23.4, 41.8],
          [24.4, 31],
        ],
        0.7,
        0.9,
      );
      for (const [x, z, a, c2] of [
        [86, 21, 5, 0],
        [58, 26, 6, 1],
        [44, 40, 8, 1],
        [37, 52, 6, 1],
        [70, 48, 7, 0],
      ])
        bl(c2 ? ny(118, 134, 58) : ny(84, 98, 48), 1, x, z, a, a * 0.8, 0.1, 0.8);
      pg(ap, 0.2, kt(22, 15.6, 30, 31), 0.5, 0.7);
      // variasi alami: pencampuran hijau - cokelat bertingkat
      const n = c.width * c.height,
        A = g.getImageData(0, 0, c.width, c.height),
        M = m.getImageData(0, 0, c.width, c.height).data,
        a = A.data,
        sx = LW / c.width,
        sz = LD / c.height,
        HJ = nL(104, 116, 52),
        HK = nL(74, 86, 38),
        CK = nL(158, 124, 88),
        KG = nL(168, 144, 98),
        ls = a2 => 255 * (a2 <= 0.0031308 ? a2 * 12.92 : 1.055 * a2 ** (1 / 2.4) - 0.055);
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const x = (i % c.width) * sx,
          z = ((i / c.width) | 0) * sz,
          j = M[p] / 255,
          b = M[p + 1] / 255,
          n1 = ambil(aW, x / 34, z / 34),
          n2 = ambil(aW, x / 11 + 0.4, z / 11 + 0.7),
          n3 = ambil(aH, x / 40, z / 40);
        let r = S2L(a[p]),
          gg = S2L(a[p + 1]),
          bb = S2L(a[p + 2]);
        if (j > 0.55) {
          const t = halus(0.34, 0.66, n1 * 0.42 + n2 * 0.38 + n3 * 0.2 + (b - 0.5) * 0.55),
            u = halus(0.35, 0.75, n2),
            k = (0.74 * (j - 0.55)) / 0.45;
          const R1 = [0, 1, 2].map(q => camp(camp(HK[q], HJ[q], u), camp(CK[q], KG[q], n3), t));
          r = camp(r, R1[0], k);
          gg = camp(gg, R1[1], k);
          bb = camp(bb, R1[2], k);
        }
        const q = (0.8 + 0.4 * n1) * (0.88 + 0.24 * n3);
        a[p] = klem(ls(r * q), 0, 255);
        a[p + 1] = klem(ls(gg * q), 0, 255);
        a[p + 2] = klem(ls(bb * q), 0, 255);
        a[p + 3] = 255 * (0.4 + 0.6 * j);
      }
      g.putImageData(A, 0, 0);
    },
    { ulang: false },
  );
  // rinci: R rumput, G kerikil/tanah, B bercak lebar
  const tRinci = (() => {
    const n = 256,
      d = new Uint8Array(n * n * 4),
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#5a5a5a';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 5200; i++) {
      const x = rnd() * n,
        y = rnd() * n,
        l = R(3, 9),
        q = R(0, 7),
        v = R(40, 235) | 0;
      g.strokeStyle = `rgba(${v},${v},${v},.7)`;
      g.lineWidth = R(0.7, 1.5);
      for (const dx of [0, -n, n])
        for (const dy of [0, -n, n]) {
          if (x + dx < -12 || x + dx > n + 12 || y + dy < -12 || y + dy > n + 12) continue;
          g.beginPath();
          g.moveTo(x + dx, y + dy);
          g.lineTo(x + dx + Math.cos(q) * l, y + dy + Math.sin(q) * l);
          g.stroke();
        }
    }
    const q = g.getImageData(0, 0, n, n).data;
    let s = 0;
    for (let i = 0; i < n * n; i++) s += q[i * 4];
    s /= n * n;
    for (let i = 0; i < n * n; i++) {
      d[i * 4] = klem((q[i * 4] / s) * 0.5 * (0.6 + 0.8 * aW[i]), 0, 1) * 255;
      d[i * 4 + 1] = klem(0.5 + (aH[i] - 0.5) * 0.7 + (rnd() - 0.5) * 0.22) * 255;
      d[i * 4 + 2] = aW[i] * 255;
      d[i * 4 + 3] = 255;
    }
    const t = new T.DataTexture(d, n, n, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = aniso;
    t.needsUpdate = true;
    return t;
  })();

  Object.assign(bersama, { LX, LW, LZ, LD, tRinci, tLahan });
}
