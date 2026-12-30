// Pengisi di sekitar kampus: rumah kampung, gudang, gedung jauh, pohon jauh, dan rincian tanah.
import { keadaan } from '../tampilan/grafis/inti.js';
// Tiga gambar dipakai bersama supaya ringan, semuanya dibuat dari rekaman drone sendiri:
//   data/gambar/sekitar.jpg  20 petak: genteng, seng, dak, muka rumah, tembok samping, gedung (warna dan noda diukur dari atap di rekaman)
//   data/gambar/pohon.webp   tajuk pohon dari rekaman, batang digambar
//   data/gambar/tanah.jpg    R semak, G tanah kering, B sawah (gelap terangnya saja)
// Rumah warga hanya mirip gayanya: tiap rumah diundi, tidak ada yang meniru rumah tertentu.
const PI = Math.PI,
  KOL = 4,
  BAR = 5,
  TEPI = 5 / 256;
export const PETAK = {
  genteng: 0,
  gentengtua: 1,
  gentengabu: 2,
  gentengmerah: 3,
  sengkarat: 4,
  sengterang: 5,
  asbes: 6,
  dak: 7,
  muka: 8,
  jendela: 9,
  balkon: 10,
  warung: 11,
  plester: 12,
  samping: 13,
  terkelupas: 14,
  bata: 15,
  kantor: 16,
  pabrik: 17,
  menara: 18,
  spandek: 19,
};
const uvP = (s, u, v) => [
  ((s % KOL) + TEPI + (1 - 2 * TEPI) * u) / KOL,
  1 - (((s / KOL) | 0) + TEPI + (1 - 2 * TEPI) * (1 - v)) / BAR,
];

let janji = null;
export function muatGambar(T, { aniso = 8 } = {}) {
  return (janji ||= Promise.all(
    [
      ['sekitar.jpg', 1, 0],
      ['pohon.webp', 1, 0],
      ['tanah.jpg', 0, 1],
    ].map(async ([f, warna, ulang]) => {
      const t = await new T.TextureLoader().loadAsync(new URL('../data/gambar/' + f, import.meta.url).href);
      if (warna) t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = ulang ? T.RepeatWrapping : T.ClampToEdgeWrapping;
      t.anisotropy = aniso;
      t.name = f;
      return t;
    }),
  ).then(
    ([atlas, pohon, tanah]) => ({ atlas, pohon, tanah }),
    e => {
      janji = null;
      throw e;
    },
  ));
}
let bahan = null;
export const bahanSekitar = (T, gambar) =>
  (bahan ||= Object.assign(new T.MeshStandardMaterial({ map: gambar.atlas, vertexColors: true, roughness: 0.9 }), {
    name: 'sekitar',
  }));

const lin = h =>
  [1, 3, 5].map(i => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const kali = (a, k) => a.map(v => v * k),
  DASAR = lin('#cbc6bb'),
  cat = h => lin(h).map((v, i) => v / DASAR[i]);
// cat tembok: kebanyakan putih kusam, krem, dan abu semen; sesekali hijau, biru, atau oranye pudar seperti di kampung selatan
const CAT = [
  ['#bdb8ae', 9],
  ['#aaa59b', 8],
  ['#b9ab93', 7],
  ['#97938c', 7],
  ['#a8957e', 5],
  ['#8c867d', 4],
  ['#9fa79c', 2],
  ['#93a0a6', 2],
  ['#a5816a', 2],
  ['#8a9c90', 1],
  ['#8296a0', 1],
  ['#ad8d68', 1],
].map(([h, n]) => [cat(h), n]);
const ATAP = [
  [0, 10],
  [1, 9],
  [3, 7],
  [2, 5],
  [4, 4],
  [6, 4],
  [5, 2],
];
const undi = (L, q) => {
  let s = 0;
  for (const [, n] of L) s += n;
  q *= s;
  for (const [v, n] of L) if ((q -= n) < 0) return v;
  return L[0][0];
};

// cat di luar ruang: yang pekat dipudarkan matahari dan debu (linear, terangnya tetap)
export const pudar = c => {
  const a = Math.max(...c),
    s = a > 0 ? (a - Math.min(...c)) / a : 0,
    t = Math.min(1, Math.max(0, (s - 0.5) / 0.35)),
    k = 1 - 0.32 * t * t * (3 - 2 * t),
    l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  return c.map(v => l + (v - l) * k);
};
// atap tiap rumah: umur dan ronanya sendiri (0..1 dari terangnya, tanpa undian baru), tepi bawah gelap, bubungan terang
export const ragamAtap = k => {
  const t = (k * 977.3) % 1,
    l = (k * 3571.7) % 1,
    g = k * (l > 0.8 ? 1.45 : 0.78 + 0.32 * l),
    a = [g * (0.7 + 0.16 * t), g * (0.9 - 0.02 * t), g * (1.02 - 0.15 * t)];
  return [a.map(v => v * 0.7), a.map(v => Math.min(1.3, v * 1.1)), a];
};
export function kumpulan(T, benih = 5) {
  const Q = { p: [], n: [], u: [], c: [], i: [] };
  let sd = benih;
  const acak = () => {
      sd = (sd + 0x6d2b79f5) | 0;
      let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    R = (a, b) => a + (b - a) * acak();
  // P empat (atau tiga) titik keliling mulai dari kiri bawah; c = [warna bawah, warna atas]; petak s dipotong u0..u1, v0..v1
  const bidang = (P, N, s, c, [u0, u1, v0, v1] = [0, 1, 0, 1], b = c) => {
    const o = Q.p.length / 3,
      U =
        P.length === 3
          ? [
              [u0, v0],
              [u1, v0],
              [(u0 + u1) / 2, v1],
            ]
          : [
              [u0, v0],
              [u1, v0],
              [u1, v1],
              [u0, v1],
            ],
      a = P[0],
      e = P[1],
      g = P[2],
      x = [e[0] - a[0], e[1] - a[1], e[2] - a[2]],
      y = [g[0] - a[0], g[1] - a[1], g[2] - a[2]],
      k = (x[1] * y[2] - x[2] * y[1]) * N[0] + (x[2] * y[0] - x[0] * y[2]) * N[1] + (x[0] * y[1] - x[1] * y[0]) * N[2];
    P.forEach((v, j) => {
      Q.p.push(...v);
      Q.n.push(...N);
      Q.u.push(...uvP(s, ...U[j]));
      Q.c.push(...(j < 2 ? b : c));
    });
    const t = P.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
    for (let j = 0; j < t.length; j += 3)
      k > 0 ? Q.i.push(o + t[j], o + t[j + 1], o + t[j + 2]) : Q.i.push(o + t[j], o + t[j + 2], o + t[j + 1]);
  };
  const lp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // bidang lebar dibagi beberapa petak supaya ukuran genteng dan jendela tetap wajar
  const ubin = (P, N, s, c, nu, nv = 1, b = c, pilih) => {
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const f = (u, v) => lp(lp(P[0], P[1], u), lp(P[3], P[2], u), v),
          m = acak() < 0.5 && !pilih;
        bidang(
          [f(i / nu, j / nv), f((i + 1) / nu, j / nv), f((i + 1) / nu, (j + 1) / nv), f(i / nu, (j + 1) / nv)],
          N,
          pilih ? pilih(i, j) : s,
          c,
          m ? [1, 0, 0, 1] : [0, 1, 0, 1],
          j ? c : b,
        );
      }
  };
  const letak = (x, y, z, r) => {
    const cs = Math.cos(r),
      sn = Math.sin(r);
    return [
      (a, h, e) => [x + a * cs + e * sn, y + h, z - a * sn + e * cs],
      (a, h, e) => {
        const l = Math.hypot(a, h, e);
        return [(a * cs + e * sn) / l, h / l, (-a * sn + e * cs) / l];
      },
    ];
  };

  // w sejajar nok, d melintang; tb tinggi atap; dekat = tambah tritisan, kanopi, dan tandon
  const rumah = ({ x, z, w, d, h, r = 0, tb = 1.8, dekat = true, y = -0.3, putih = false }) => {
    // putih = rumah baru di barat laut: tembok putih, genteng abu tua
    const [f, n] = letak(x, y, z, r),
      W = w / 2,
      D = d / 2,
      H = h - y,
      lt = Math.max(1, Math.round(h / 3.1)),
      c = kali((q => (putih ? cat('#d9d7d0') : undi(CAT, q)))(acak()), R(0.86, 1.1)),
      cb = kali(c, 0.74),
      depan = acak() < 0.5 ? 1 : -1,
      toko = acak() < 0.13,
      bt = acak(),
      sp = bt < 0.12 ? 15 : bt < 0.26 ? 14 : 12;
    const kr = kali([1, 0.97, 0.93], R(0.8, 1.05));
    for (const s of [-1, 1]) {
      const nu = Math.max(1, Math.round(w / 6.4)),
        P = [f(-W * s, 0, s * D), f(W * s, 0, s * D), f(W * s, H, s * D), f(-W * s, H, s * D)],
        ats = acak() < 0.45 ? 10 : 9;
      ubin(P, n(0, 0, s), 0, c, nu, lt, cb, (i, j) =>
        s === depan ? (j ? ats : toko ? 11 : i % 2 ? 9 : 8) : j || acak() < 0.4 ? 13 : sp,
      );
      const nd = Math.max(1, Math.round(d / 7)),
        wr = sp === 15 ? kr : c;
      ubin(
        [f(s * W, 0, s * D), f(s * W, 0, -s * D), f(s * W, H, -s * D), f(s * W, H, s * D)],
        n(s, 0, 0),
        sp,
        wr,
        nd,
        lt,
        kali(wr, 0.74),
        (i, j) => (sp === 12 && acak() < 0.4 ? 13 : sp),
      );
    }
    const q = tb <= 0.15 ? 9 : acak(),
      at = (q => (putih ? 2 : undi(ATAP, q)))(acak()),
      [cb0, ca, cm] = ragamAtap(R(0.6, 1)),
      o = 0.55,
      ns = Math.max(1, Math.round(w / 8)),
      lis = kali(c, 0.5);
    if (q > 0.9) {
      // dak beton berbibir, tandon air di atasnya
      const e = 0.8;
      bidang([f(-W, H + 0.05, D), f(W, H + 0.05, D), f(W, H + 0.05, -D), f(-W, H + 0.05, -D)], [0, 1, 0], 7, cm);
      for (const s of [-1, 1])
        for (const [a, b, m] of [
          [
            [-W * s, s * D],
            [W * s, s * D],
            [0, s],
          ],
          [
            [s * W, s * D],
            [s * W, -s * D],
            [s, 0],
          ],
        ])
          for (const t of [1, -1])
            bidang(
              [
                f(a[0] - (t < 0 ? m[0] * 0.14 : 0), H - 0.02, a[1] - (t < 0 ? m[1] * 0.14 : 0)),
                f(b[0] - (t < 0 ? m[0] * 0.14 : 0), H - 0.02, b[1] - (t < 0 ? m[1] * 0.14 : 0)),
                f(b[0] - (t < 0 ? m[0] * 0.14 : 0), H + e, b[1] - (t < 0 ? m[1] * 0.14 : 0)),
                f(a[0] - (t < 0 ? m[0] * 0.14 : 0), H + e, a[1] - (t < 0 ? m[1] * 0.14 : 0)),
              ],
              n(m[0] * t, 0, m[1] * t),
              12,
              kali(c, 0.9),
              [0, 1, 0.5, 0.62],
            );
      if (dekat || acak() < 0.5) tandon(f(W * R(-0.5, 0.5), 0, D * R(-0.5, 0.5)), y + H);
      return;
    }
    if (q > 0.78) {
      // seng miring satu arah
      const a = undi(
          [
            [4, 3],
            [6, 3],
            [5, 2],
          ],
          acak(),
        ),
        s = depan,
        t = Math.min(tb, d * 0.16),
        e = o;
      bidang(
        [f(-W * s, H, -s * D), f(W * s, H, -s * D), f(W * s, H + t, -s * D), f(-W * s, H + t, -s * D)],
        n(0, 0, -s),
        12,
        c,
        [0, 1, 0.4, 0.8],
      );
      ubin(
        [
          f(-W - e, H + 0.06 - (t * e) / d, s * (D + e)),
          f(W + e, H + 0.06 - (t * e) / d, s * (D + e)),
          f(W + e, H + 0.06 + t, -s * (D + 0.2)),
          f(-W - e, H + 0.06 + t, -s * (D + 0.2)),
        ],
        n(0, d, s * t),
        a,
        ca,
        ns,
        1,
        cb0,
      );
      for (const g of [-1, 1])
        bidang([f(g * W, H, s * D), f(g * W, H, -s * D), f(g * W, H + t, -s * D)], n(g, 0, 0), 12, c, [0, 1, 0.4, 0.8]);
    } else {
      const li = q > 0.52 && w > d * 0.9,
        k = li ? Math.max(0.4, W - D * 0.92) : W,
        y0 = H + 0.06 - (o * tb) / D; // limasan atau pelana
      for (const s of [-1, 1]) {
        const Z = s * (D + o),
          N = n(0, D, s * tb);
        if (li) {
          bidang(
            [f(-(W + o) * s, y0, Z), f((W + o) * s, y0, Z), f(k * s, H + tb, 0), f(-k * s, H + tb, 0)],
            N,
            at,
            ca,
            [0, 1, 0, 1],
            cb0,
          );
          bidang(
            [f(s * (W + o), y0, s * (D + o)), f(s * (W + o), y0, -s * (D + o)), f(s * k, H + tb, 0)],
            n(tb, W - k + 0.01, 0).map((v, i) => (i === 1 ? v : v * s)),
            at,
            kali(ca, 0.95),
            [0, 1, 0, 1],
            cb0,
          );
        } else {
          ubin(
            [
              f(-(W + o) * s, y0, Z),
              f((W + o) * s, y0, Z),
              f((W + o) * s, H + tb + 0.06, 0),
              f(-(W + o) * s, H + tb + 0.06, 0),
            ],
            N,
            at,
            ca,
            ns,
            1,
            cb0,
          );
          bidang(
            [f(s * W, H, s * D), f(s * W, H, -s * D), f(s * W, H + tb, 0)],
            n(s, 0, 0),
            sp === 15 ? 15 : 12,
            sp === 15 ? kr : c,
            [0, 1, 0.45, 0.85],
          );
        }
        if (dekat)
          bidang(
            [
              f(-(W + o) * s, y0 - 0.16, Z),
              f((W + o) * s, y0 - 0.16, Z),
              f((W + o) * s, y0, Z),
              f(-(W + o) * s, y0, Z),
            ],
            n(0, 0, s),
            12,
            lis,
            [0.1, 0.9, 0.5, 0.53],
          );
      }
    }
    if (dekat && acak() < 0.6) {
      const s = depan,
        m = undi(
          [
            [4, 3],
            [5, 2],
            [6, 3],
          ],
          acak(),
        ),
        a = W * R(0.55, 1),
        t = R(1.2, 2.2),
        yk = 2.75 - y;
      bidang(
        [
          f(-a * s, yk - 0.35, s * (D + t)),
          f(a * s, yk - 0.35, s * (D + t)),
          f(a * s, yk, s * D),
          f(-a * s, yk, s * D),
        ],
        n(0, t, s * 0.35),
        m,
        ca,
        [0, a / 4, 0, 0.3],
      );
      bidang(
        [
          f(-a * s, yk - 0.37, s * (D + t)),
          f(a * s, yk - 0.37, s * (D + t)),
          f(a * s, yk - 0.02, s * D),
          f(-a * s, yk - 0.02, s * D),
        ],
        n(0, -t, -s * 0.35),
        m,
        kali(ca, 0.35),
        [0, a / 4, 0, 0.3],
      );
    }
  };
  const tandon = ([x, , z], y) => {
    const c = acak() < 0.68 ? cat('#c05a3c') : cat('#4a6d9c'),
      g = cat('#77736b'),
      n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI,
        b = ((i + 1) / n) * 2 * PI,
        t = (q, h, r = 0.55) => [x + Math.cos(q) * r, y + h, z + Math.sin(q) * r],
        m = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
      bidang([t(a, 0.7), t(b, 0.7), t(b, 1.75), t(a, 1.75)], m, 12, c, [0.3, 0.4, 0.5, 0.7], kali(c, 0.7));
      bidang([t(a, 1.75), t(b, 1.75), [x, y + 2, z]], [m[0] * 0.3, 0.95, m[2] * 0.3], 12, c, [0.3, 0.4, 0.6, 0.7]);
    }
    for (const [a, b] of [
      [-0.4, -0.4],
      [0.4, 0.4],
      [0.4, -0.4],
      [-0.4, 0.4],
    ])
      bidang(
        [
          [x + a - 0.06, y, z + b],
          [x + a + 0.06, y, z + b],
          [x + a + 0.06, y + 0.7, z + b],
          [x + a - 0.06, y + 0.7, z + b],
        ],
        [0, 0, 1],
        12,
        g,
        [0.4, 0.42, 0.4, 0.6],
      );
  };
  // gedung kotak: s = petak dinding (lebar mU x tinggi mV meter), a = petak atap
  const kotak = (
    x,
    z,
    w,
    h,
    d,
    r,
    s,
    mU,
    mV,
    { a = 7, warna = [1, 1, 1], atap = [0.9, 0.9, 0.9], pelana = 0, y = -0.3 } = {},
  ) => {
    const [f, n] = letak(x, y, z, r),
      W = w / 2,
      D = d / 2,
      H = h - y,
      nv = Math.max(1, Math.round(h / mV)),
      b = kali(warna, 0.8);
    for (const q of [-1, 1]) {
      ubin(
        [f(-W * q, 0, q * D), f(W * q, 0, q * D), f(W * q, H, q * D), f(-W * q, H, q * D)],
        n(0, 0, q),
        s,
        warna,
        Math.max(1, Math.round(w / mU)),
        nv,
        b,
      );
      ubin(
        [f(q * W, 0, q * D), f(q * W, 0, -q * D), f(q * W, H, -q * D), f(q * W, H, q * D)],
        n(q, 0, 0),
        s,
        warna,
        Math.max(1, Math.round(d / mU)),
        nv,
        b,
      );
      if (pelana) {
        ubin(
          [
            f(-(W + 0.6) * q, H - 0.15, q * (D + 0.6)),
            f((W + 0.6) * q, H - 0.15, q * (D + 0.6)),
            f((W + 0.6) * q, H + pelana, 0),
            f(-(W + 0.6) * q, H + pelana, 0),
          ],
          n(0, D, q * pelana),
          a,
          atap,
          Math.max(1, Math.round(w / 9)),
          Math.max(1, Math.round(D / 8)),
        );
        bidang(
          [f(q * W, H, q * D), f(q * W, H, -q * D), f(q * W, H + pelana, 0)],
          n(q, 0, 0),
          19,
          warna,
          [0, 1, 0, 0.4],
        );
      }
    }
    if (!pelana)
      ubin(
        [f(-W, H, D), f(W, H, D), f(W, H, -D), f(-W, H, -D)],
        [0, 1, 0],
        a,
        atap,
        Math.max(1, Math.round(w / 12)),
        Math.max(1, Math.round(d / 12)),
      );
  };
  const geo = () => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(Q.p, 3));
    g.setAttribute(
      'normal',
      new T.Int8BufferAttribute(
        Q.n.map(v => Math.round(v * 127)),
        3,
        true,
      ),
    );
    g.setAttribute('uv', new T.Float32BufferAttribute(Q.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(Q.c, 3));
    g.setIndex(Q.i);
    g.computeBoundingSphere();
    return g;
  };
  return { rumah, kotak, bidang, ubin, tandon, R, acak, geo, Q };
}

const acakan = s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// rumput liar dan ilalang: helai melengkung dari satu pangkal. L = [{ x, y, z, h (tinggi m), r, c (warna linear) }]
export function rumpunLiar(
  T,
  L,
  { helai = 12, lebar = 0.07, tebar = 0.16, benih = 1, nama = 'ilalang', bayang = false } = {},
) {
  const q = acakan(benih),
    P = [],
    N = [],
    C = [],
    I = [];
  for (let i = 0; i < helai; i++) {
    const a = i * 2.4 + q(),
      c = Math.cos(a),
      s = Math.sin(a),
      j = tebar * Math.sqrt(q()),
      l = 0.25 + 0.75 * q(),
      t = 0.55 + 0.45 * q(),
      w = lebar * (0.6 + 0.8 * q()),
      k = 0.75 + 0.5 * q(),
      o = P.length / 3; // pangkal, tengah, ujung yang merunduk
    for (const [m, y, e, g] of [
      [0, 0, -1, 0.42],
      [0, 0, 1, 0.42],
      [0.42, 0.62, -0.8, 0.9],
      [0.42, 0.62, 0.8, 0.9],
      [1, 1, 0, 1.25],
    ]) {
      P.push(c * (j + l * m) - s * e * w, y * t, s * (j + l * m) + c * e * w);
      const n = Math.hypot(0.35, 1);
      N.push((c * 0.35) / n, 1 / n, (s * 0.35) / n);
      C.push(g * k, g * k, g * k * 0.95);
    }
    I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  const b = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 });
  b.name = nama;
  b.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'),
    );
  };
  b.customProgramCacheKey = () => 'tultliar1';
  const M = new T.InstancedMesh(g, b, L.length),
    o = new T.Object3D(),
    w = new T.Color();
  L.forEach((e, i) => {
    o.position.set(e.x, (e.y || 0) - 0.01, e.z);
    o.rotation.y = e.r;
    const k = e.h * (0.8 + 0.5 * q());
    o.scale.set(k, e.h, k);
    o.updateMatrix();
    M.setMatrixAt(i, o.matrix);
    const t = 0.75 + 0.5 * q();
    M.setColorAt(i, w.setRGB(...e.c.map(v => v * t)));
  });
  M.name = nama;
  M.castShadow = bayang;
  M.receiveShadow = true;
  M.computeBoundingSphere();
  keadaan.dekat.push([M, 75]);
  return M;
}

// kabel digambar selebar satu piksel, padahal aslinya lebih tipis: makin jauh makin samar. Semua kabel satu gambar; L
// = [[titik garis, warna, pekat, jauh]]
function jaringKabel(T, L) {
  const P = [],
    C = [],
    J = [];
  for (const [p, w, a, j] of L)
    for (let i = 0; i < p.length; i += 3) {
      P.push(p[i], p[i + 1], p[i + 2]);
      C.push(...w, a);
      J.push(j);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 4));
  g.setAttribute('jauh', new T.Float32BufferAttribute(J, 1));
  const b = new T.LineBasicMaterial({ vertexColors: true, transparent: true });
  b.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float jauh; varying float vJauh;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvJauh = jauh;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vJauh;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n#ifdef USE_FOG\n\tdiffuseColor.a *= min( 1.0, vJauh / length( vFogArah ) );\n#endif`,
      );
  };
  b.customProgramCacheKey = () => 'tultkabel2';
  const m = new T.LineSegments(g, b);
  m.name = 'kabel';
  m.raycast = () => {};
  return m;
}

// tiang listrik beton dan kabelnya yang melendut di Jl. Sukapura (tepi jalan selatan sendiri tidak bertiang), sampah
// kecil di tepi jalan, dan ilalang di kebun.
// Hanya hiasan: tidak ikut alat/ dan jalurnya tidak menutup jalan. Letaknya perkiraan, bentuknya umum.
// Berdiri di bahu timur jalan, di sela tiang sukapura.js, tidak di atas rumah.
const TIANG = [
  [25.3, 89.3],
  [30.7, 127.3],
  [36.2, 162.3],
  [40.9, 189.3],
  [46.2, 225.5],
  [50.5, 259],
  [54.6, 292],
  [58.7, 325],
  [63.3, 359.5],
  [67.9, 392.4],
];
export function jalanSelatan(T, kabelJauh = []) {
  const G = new T.Group(),
    q = acakan(6121),
    R = (a, b) => a + (b - a) * q();
  G.name = 'jalanselatan';
  const Q = { p: [], n: [], c: [], i: [] },
    tabung = (a, b, r0, r1, w, n = 7) => {
      const A = new T.Vector3(...a),
        B = new T.Vector3(...b),
        d = B.clone().sub(A).normalize(),
        u = new T.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(),
        v = d.clone().cross(u),
        o = Q.p.length / 3;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * 2 * PI,
          x = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t));
        for (const [K, r, g] of [
          [A, r0, 0.85],
          [B, r1, 1],
        ]) {
          Q.p.push(K.x + x.x * r, K.y + x.y * r, K.z + x.z * r);
          Q.n.push(x.x, x.y, x.z);
          Q.c.push(...w.map(e => e * g));
        }
        if (i) {
          const k = o + i * 2;
          Q.i.push(k - 2, k, k - 1, k - 1, k, k + 1);
        }
      }
    };
  const kotak = (x, y, z, w, h, d, r, c) => {
    const g = new T.BoxGeometry(w, h, d).applyMatrix4(new T.Matrix4().makeRotationY(r).setPosition(x, y, z)),
      o = Q.p.length / 3;
    Q.p.push(...g.attributes.position.array);
    Q.n.push(...g.attributes.normal.array);
    for (let i = 0; i < 24; i++) Q.c.push(...c);
    for (const i of g.index.array) Q.i.push(o + i);
  };
  const BETON = [0.33, 0.315, 0.285],
    BESI = [0.15, 0.15, 0.148],
    PORSELEN = [0.3, 0.2, 0.14],
    garis = [];
  const kabel = (a, b, lendut) => {
    let l = null;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - lendut * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      if (l) garis.push(...l, ...p);
      l = p;
    }
  };
  {
    const S = TIANG,
      J = S.map(([x, z], i) => {
        const a = S[Math.max(0, i - 1)],
          b = S[Math.min(S.length - 1, i + 1)],
          r = Math.atan2(b[1] - a[1], b[0] - a[0]),
          n = [-Math.sin(r), Math.cos(r)],
          mx = R(-0.1, 0.1),
          mz = R(-0.1, 0.1),
          H = 9.2,
          p = (y, e = 0) => [x + (mx * y) / H + n[0] * e, y, z + (mz * y) / H + n[1] * e];
        tabung([x, -0.3, z], p(H), 0.155, 0.095, BETON, 9);
        tabung(p(8.75, -0.85), p(8.75, 0.85), 0.045, 0.045, BESI, 4);
        tabung(p(8.2), p(8.72, 0.55), 0.02, 0.02, BESI, 4);
        for (const e of [-0.8, 0, 0.8]) tabung(p(8.78, e), p(8.98, e), 0.035, 0.05, PORSELEN, 6);
        tabung(p(7.1, 0.1), p(7.1, 0.28), 0.03, 0.03, BESI, 4);
        kotak(...p(5.9, 0.17), 0.2, 0.34, 0.16, -r, [0.42, 0.42, 0.4]);
        if (i % 3 === 1) kotak(...p(1.7, -0.2), 0.3, 0.46, 0.18, -r, [0.36, 0.37, 0.35]);
        if (i % 2) {
          const c = p(5.35, 0.2);
          for (let j = 0; j < 3; j++) {
            let l = null;
            for (let t = 0; t <= 12; t++) {
              const a = (t / 12) * 2 * PI,
                h = 0.2 + j * 0.035,
                s = [
                  c[0] + Math.cos(r) * Math.cos(a) * h,
                  c[1] + Math.sin(a) * h,
                  c[2] + Math.sin(r) * Math.cos(a) * h,
                ];
              if (l) garis.push(...l, ...s);
              l = s;
            }
          }
        } // gulungan kabel serat
        if (i === 3) {
          kotak(...p(6.9, -0.55), 0.75, 0.95, 0.6, -r, [0.3, 0.32, 0.31]);
          for (const e of [-0.25, 0, 0.25])
            tabung(
              [p(7.4, -0.55)[0] + Math.cos(r) * e, 7.36, p(7.4, -0.55)[2] + Math.sin(r) * e],
              [p(7.4, -0.55)[0] + Math.cos(r) * e, 7.62, p(7.4, -0.55)[2] + Math.sin(r) * e],
              0.04,
              0.05,
              PORSELEN,
              6,
            );
          kotak(...p(6.4, -0.4), 0.9, 0.08, 0.8, -r, BESI);
        } // trafo
        return p;
      });
    for (let i = 1; i < J.length; i++) {
      const a = J[i - 1],
        b = J[i];
      for (const e of [-0.8, 0, 0.8]) kabel(a(9, e), b(9, e), R(0.3, 0.55));
      for (let j = 0; j < 2; j++) kabel(a(7.1, 0.28 + j * 0.03), b(7.1, 0.28 + j * 0.03), 0.62 + j * 0.04);
      for (let j = 0; j < 5; j++) kabel(a(6.15 - j * 0.13, 0.12), b(6.15 - j * 0.13, 0.12), R(0.45, 1.35));
      if (q() < 0.8) {
        const p = a(6.9, 0.2),
          e = R(-1, 1) > 0 ? 1 : -1,
          r = Math.atan2(b(0)[2] - a(0)[2], b(0)[0] - a(0)[0]);
        kabel(p, [p[0] - Math.sin(r) * 13 * e, 4.4, p[2] + Math.cos(r) * 13 * e], 0.8);
      }
    }
  } // sambungan ke rumah
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(Q.p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(Q.n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(Q.c, 3));
  g.setIndex(Q.i);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), 1);
  m.setMatrixAt(0, new T.Matrix4());
  m.name = 'tiangkabel';
  /* satu contoh: jarak.js tidak memecahnya, jadi bayangannya sekali gambar */ m.castShadow = m.receiveShadow = true;
  m.computeBoundingSphere();
  keadaan.dekat.push([m, 160]);
  G.add(m);
  G.add(
    jaringKabel(T, [
      [garis, [0.035, 0.035, 0.038], 0.85, 24],
      [kabelJauh, [0.08, 0.085, 0.09], 0.5, 330],
    ]),
  );
  // sampah kecil: kertas dan plastik remuk, gelas, daun pisang kering
  {
    const S = [],
      tinggi = [0.125, 0.03, -0.135, 0.005, 0.005],
      ke = [0.5, -0.5, -0.5, -0.5, -0.5],
      awal = [0, 0.1, 0, 0.42, 0.3],
      tepi = [
        [
          [14.6, 36],
          [13.9, 41.2],
          [13.1, 46.4],
          [12, 52],
          [11, 56],
          [9, 66],
          [7.3, 75],
          [5.4, 88],
          [2.4, 102],
        ],
        [
          [-30.6, 49.4],
          [-30.6, 73],
          [-26, 77],
          [0.2, 76.4],
          [1.2, 70],
          [3.3, 56.8],
          [5.1, 47.6],
        ],
        [
          [24, 23],
          [21, 34],
          [17, 46],
          [15, 60],
          [12, 74],
        ],
        [
          [-18.6, -40],
          [-18.6, 12],
        ],
        [
          [-19, 14.9],
          [-60, 15.2],
        ],
      ];
    for (const [n, p] of tepi.entries())
      for (let i = 1; i < p.length; i++) {
        const [a, b] = [p[i - 1], p[i]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let k = 0; k < l * 0.75; k++) {
          const t = q(),
            e = ke[n] * q() * q() + Math.sign(ke[n]) * awal[n];
          S.push([
            a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * e,
            b[1] * t + a[1] * (1 - t) + ((b[0] - a[0]) / l) * e,
            tinggi[n],
          ]);
        }
      } // bergeser hanya ke sisi yang tingginya sama, bukan ke atas kanstin
    const v = [
        [-0.5, 0.06, -0.35],
        [0.5, 0.02, -0.4],
        [0.55, 0.1, 0.3],
        [-0.45, 0.03, 0.38],
        [0.05, 0.3, 0],
        [-0.1, 0.16, 0.2],
      ],
      f = [
        [0, 4, 1],
        [1, 4, 2],
        [2, 4, 5],
        [5, 4, 3],
        [3, 4, 0],
        [2, 5, 3],
      ],
      s = new T.BufferGeometry();
    s.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        f.flat().flatMap(i => v[i]),
        3,
      ),
    );
    s.computeVertexNormals();
    const M = new T.InstancedMesh(s, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.6 }), S.length),
      o = new T.Object3D(),
      w = new T.Color(),
      W = [
        [0.62, 0.61, 0.57],
        [0.55, 0.54, 0.5],
        [0.4, 0.33, 0.22],
        [0.12, 0.2, 0.34],
        [0.42, 0.07, 0.06],
        [0.24, 0.17, 0.1],
        [0.5, 0.42, 0.14],
      ];
    S.forEach(([x, z, y], i) => {
      const h = R(0.04, 0.15);
      o.position.set(x, y, z);
      o.rotation.set(R(-0.2, 0.2), R(0, 6.3), R(-0.2, 0.2));
      o.scale.set(h * R(0.7, 1.6), h, h);
      o.updateMatrix();
      M.setMatrixAt(i, o.matrix);
      M.setColorAt(i, w.setRGB(...W[Math.min(6, (q() * q() * 8) | 0)]));
    });
    M.name = 'sampah';
    M.receiveShadow = true;
    M.castShadow = false;
    M.computeBoundingSphere();
    keadaan.dekat.push([M, 25]);
    G.add(M);
  }
  // ilalang dan gulma bergerombol: kebun kampung di kanan jalan selatan, tepi lapangan bola, kebun kolam
  {
    let L = [];
    const bising = (x, z) =>
        0.5 +
        0.25 * Math.sin(x * 0.31 + 1.7 * Math.sin(z * 0.23)) +
        0.25 * Math.sin(z * 0.37 + 1.9 * Math.sin(x * 0.19 + 2)),
      rumah = [
        [32.4, 103, 11],
        [17.4, 113, 11],
        [12.4, 91, 8],
        [16.2, 67.8, 3.4],
        [48, 78, 7],
        [51.4, 13.7, 8],
        [20, -236, 15],
        [-110, -222, 20],
        [-58, -192, 9],
      ];
    let b8 = 8;
    const tanam = () => {
        if (L.length) G.add(rumpunLiar(T, L, { helai: 10, lebar: 0.046, tebar: 0.34, benih: b8++ }));
        L = [];
      },
      petak = (x0, z0, x1, z1, n, ambang, y, boleh = () => true) => {
        for (let i = 0; i < n; i++) {
          const x = R(x0, x1),
            z = R(z0, z1),
            b = bising(x, z);
          if (b < ambang + 0.25 * q() || rumah.some(([a, c, r]) => Math.hypot(x - a, z - c) < r) || !boleh(x, z))
            continue;
          const m = 1 + ((q() * 4) | 0);
          for (let k = 0; k < m; k++) {
            const t = q();
            L.push({
              x: x + R(-0.9, 0.9),
              z: z + R(-0.9, 0.9),
              y,
              h: (0.2 + 0.6 * q() * q()) * (0.6 + b),
              r: q() * 6.28,
              c: t < 0.72 ? [0.05, 0.078, 0.02] : t < 0.93 ? [0.1, 0.122, 0.036] : [0.19, 0.165, 0.08],
            });
          }
        }
      };
    const pagar = z => 23.4 - (z - 8.6) * 0.2;
    petak(18, 14, 62, 79, 2100, 0.42, -0.13, (x, z) => x > pagar(z) + 2.2 && Math.abs(x - 22 - (z - 59) * 0.16) > 4.6);
    tanam(); // di belakang pagar, bukan di jalan kampung
    petak(-143, 82.5, -84, 100, 800, 0.4, 0);
    petak(
      -168,
      101,
      -106,
      146,
      1300,
      0.52,
      0.01,
      (x, z) => x > -189 && z - 101 > (x + 137) * -0.55 * (x < -137 ? 1 : 0),
    );
    tanam(); // dua petak di lapangan bola satu gambar
    petak(-110, -270, 20, -138, 900, 0.45, -0.35, (x, z) => x > z + 120);
    tanam();
  } // lahan utara: di selatan garis ini tanah kampus lebih tinggi 40 cm
  return G;
}
