// Bangunan dan lahan sekitar parkiran TULT. Satuan meter; X utara (kanan peta), Z timur (ke bawah peta), Y ke atas, tanah y=0.
// Letak dan ukuran dari pose kamera drone yang dihitung dari rekaman. Tekstur menara dan asrama dilukis di sini;
// rumah, pohon jauh, dan rincian tanah memakai gambar/ (lihat sekitar.js).
// Satu bahan = satu draw call. Bahan bertanda userData.pantul memakai peta pantul sendiri (disetel terangnya oleh cahaya.js).
// selatan: true = pakai bersama ground(T, { selatan: true }) (jalan selatan dan pagar hasil ukur ulang, halaman asrama dari ground.js)
import { GLSL_SEBERANG } from './grafis/kaca.js';
import { KENDARAAN } from './kendaraan.js';
import { SURYA, langit as langitDunia } from './cahaya.js';
import { blokPadat } from './kota.js';
import { jelajah } from './jelajah.js';
import {
  GEDUNG,
  PUTRI,
  diKompleks as diAsrama,
  bangunanAsrama,
  mukaAsrama,
  mukaLama,
  shaderMuka,
  halamanAsrama,
  mukaApartemen,
} from './asrama.js';
import { diKampus } from './kampus.js';
const diKompleks = (x, z) => diAsrama(x, z) || diKampus(x, z);
import { kumpulan, bahanSekitar, pudar } from './sekitar.js';
import { petaLingkar, bangunanLingkar, SUKAPURA } from './lingkar.js';
export function buildings(T, { aniso = 8, ringkas = aniso < 8, max = 1024, selatan = false, gambar } = {}) {
  const RM = kumpulan(T); // rumah dan gedung pengisi, satu mesh satu lembar gambar
  const G = new T.Group();
  G.name = 'gedung';
  let seed = 11;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = (a, b) => a + (b - a) * rnd(),
    PI = Math.PI,
    W1 = [1, 1, 1],
    HP = aniso < 8,
    QT = Math.min(1, max / 1024);
  const cc = new T.Color(),
    lin = {},
    C = (h, k = 1) => {
      const q = lin[h] || (lin[h] = pudar(cc.set(h).toArray()));
      return k === 1 ? q : q.map(v => v * k);
    };
  const klem = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
    halus = (a, b, x) => {
      const t = klem((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    },
    camp = (a, b, t) => a + (b - a) * t;
  const L2S = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055),
    S2L = v => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
  // warna terukur di rekaman (pajanan c67/a121) -> warna bahan untuk bidang mendatar: kebalikan lengkung nada di cahaya.js,
  // lalu dibagi cahaya dari atas (1,6 x SKALA 1,42, dikurangi sedikit naungan)
  const KE = 1 / 2.2,
    BLK = (() => {
      const f = x => {
          x = Math.pow(x, 1.25);
          return x / (Math.pow(x, 0.98) * 1.0121 + 0.5275);
        },
        o = new Float32Array(257);
      for (let i = 0; i <= 256; i++) {
        const t = S2L(Math.min(i, 252));
        let a = 0,
          b = 12;
        for (let k = 0; k < 40; k++) {
          const m = (a + b) / 2;
          f(m) < t ? (a = m) : (b = m);
        }
        o[i] = a;
      }
      return o;
    })(),
    bk = v => {
      v = klem(v, 0, 255);
      const i = v | 0;
      return BLK[i] + (BLK[i + 1] - BLK[i]) * (v - i);
    };
  const nL = (r, g, b, k = 1) => [bk(r) * KE * k, bk(g) * KE * k, bk(b) * KE * k],
    ny = (r, g, b, k = 1, a = 1) => {
      const q = nL(r, g, b, k).map(v => L2S(klem(v)) | 0);
      return `rgba(${q},${a})`;
    };
  const css = (r, g, b, a = 1) => `rgba(${klem(r, 0, 255) | 0},${klem(g, 0, 255) | 0},${klem(b, 0, 255) | 0},${a})`;

  // ---------- kanvas dan derau
  const cv = (w, h, f, { srgb = true, ulang = true, q = QT } = {}) => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.scale(c.width / w, c.height / h);
    f(g, w, h, c);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = ulang ? T.RepeatWrapping : T.ClampToEdgeWrapping;
    t.anisotropy = aniso;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // derau halus yang menyambung di tepi, n x n
  const derau = (n, sel, okt, sx = 1) => {
    const o = new Float32Array(n * n);
    let amp = 1,
      tot = 0;
    for (let k = 0; k < okt; k++) {
      const my = sel << k,
        mx = Math.max(1, Math.round(my * sx)),
        g = new Float32Array(mx * my).map(rnd);
      for (let y = 0; y < n; y++) {
        const fy = (y / n) * my,
          y0 = fy | 0,
          ty = fy - y0,
          sy = ty * ty * (3 - 2 * ty),
          a = y0 * mx,
          b = ((y0 + 1) % my) * mx;
        for (let x = 0; x < n; x++) {
          const fx = (x / n) * mx,
            x0 = fx | 0,
            tx = fx - x0,
            s = tx * tx * (3 - 2 * tx),
            x1 = (x0 + 1) % mx,
            A = g[a + x0],
            B = g[a + x1],
            D = g[b + x0],
            E = g[b + x1];
          o[y * n + x] += amp * (A + (B - A) * s + (D - A) * sy + (A - B - D + E) * s * sy);
        }
      }
      tot += amp;
      amp *= 0.55;
    }
    let lo = 9,
      hi = -9;
    for (const v of o) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    for (let i = 0; i < o.length; i++) o[i] = (o[i] - lo) / (hi - lo);
    return o;
  };
  const NN = 256,
    aW = derau(NN, 3, 6),
    aH = derau(NN, 48, 3),
    aV = derau(NN, 2, 5, 14),
    kanv = f => {
      const c = document.createElement('canvas');
      c.width = c.height = NN;
      const g = c.getContext('2d'),
        im = g.createImageData(NN, NN);
      for (let i = 0; i < NN * NN; i++) {
        const v = f(i) * 255;
        im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
        im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      return c;
    };
  const kA = kanv(i => klem(0.5 + (aW[i] - 0.5) * 1.7)),
    kH = kanv(i => aH[i]),
    kV = kanv(i => klem(0.5 + (aV[i] - 0.5) * 1.6));
  const ambil = (A, u, v) => {
    u = (((u % 1) + 1) % 1) * NN;
    v = (((v % 1) + 1) % 1) * NN;
    const x = u | 0,
      y = v | 0,
      a = u - x,
      b = v - y,
      X = (x + 1) % NN,
      Y = (y + 1) % NN;
    return (
      (A[(y % NN) * NN + (x % NN)] * (1 - a) + A[(y % NN) * NN + X] * a) * (1 - b) +
      (A[Y * NN + (x % NN)] * (1 - a) + A[Y * NN + X] * a) * b
    );
  };
  // taburkan derau: overlay (gelap terang) dengan ubin sx x sy piksel
  const tabur = (g, w, h, K, sx, sy, a, mode = 'overlay') => {
    g.save();
    g.globalAlpha = a;
    g.globalCompositeOperation = mode;
    const p = g.createPattern(K, 'repeat');
    p.setTransform(new DOMMatrix().scale(sx / NN, sy / NN));
    g.fillStyle = p;
    g.fillRect(0, 0, w, h);
    g.restore();
  };
  // noda air turun
  const luntur = (g, x, y, w, L, a, rgb = '64,60,54') => {
    const q = g.createLinearGradient(0, y, 0, y + L);
    q.addColorStop(0, `rgba(${rgb},${a})`);
    q.addColorStop(0.3, `rgba(${rgb},${a * 0.62})`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q;
    g.fillRect(x, y, w, L);
  };
  const alfa = (g, c, f) => {
    const w = c.width,
      h = c.height,
      im = g.getImageData(0, 0, w, h);
    for (let y = 0, i = 3; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) im.data[i] = 255 * f((x + 0.5) / w, (y + 0.5) / h, im.data, i);
    g.putImageData(im, 0, 0);
  };

  // ---------- pengumpul geometri
  const mk = () => ({ p: [], n: [], u: [], c: [], i: [] });
  const GR = 6; // meter per petak kusam
  const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    norm = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(x => x / l);
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // P 4 titik keliling; N satu atau 4 normal; c satu atau 4 warna
  const quad = (q, P, N, U, c = W1) => {
    const o = q.p.length / 3,
      x = cross(vsub(P[1], P[0]), vsub(P[2], P[0])),
      y = cross(vsub(P[2], P[0]), vsub(P[3], P[0])),
      four = Array.isArray(N[0]),
      c4 = Array.isArray(c[0]),
      n0 = four ? N[0] : N;
    for (let k = 0; k < 4; k++) {
      const v = P[k],
        n = four ? N[k] : N,
        w = c4 ? c[k] : c;
      q.p.push(v[0], v[1], v[2]);
      q.n.push(n[0], n[1], n[2]);
      q.u.push(U[k][0], U[k][1]);
      q.c.push(w[0], w[1], w[2]);
    }
    (x[0] + y[0]) * n0[0] + (x[1] + y[1]) * n0[1] + (x[2] + y[2]) * n0[2] > 0
      ? q.i.push(o, o + 1, o + 2, o, o + 2, o + 3)
      : q.i.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  const uvG = (P, n) => {
    const h = Math.abs(n[1]) > 0.7;
    return P.map(v => (h ? [v[0] / GR, v[2] / GR] : [(Math.abs(n[0]) > 0.7 ? v[2] : v[0]) / GR, v[1] / GR]));
  };
  const face = (q, P, c, out, U) => {
    let n = norm(cross(vsub(P[1], P[0]), vsub(P[2], P[0])));
    if (out && n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map(v => -v);
    quad(q, P, n, U || uvG(P, n), c);
  };
  // kotak berputar, x y z = pusat alas. skip: b tanpa alas, t tanpa atap; kb = gelap di kaki; sel = fungsi uv [u,v] 0..1 -> uv atlas
  const TNM = 0.2; // benda yang berdiri di tanah ditanam 20 cm supaya tidak melayang di lahan yang sedikit lebih rendah
  const box = (q, x, y, z, w, h, d, r = 0, c = W1, skip = '', kb = 1, sel = null) => {
    if (y === 0) {
      y = -TNM;
      h += TNM;
    }
    const cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, b, e) => [x + a * cs + e * sn, y + b, z - a * sn + e * cs],
      W = w / 2,
      D = d / 2,
      dir = (a, e) => [a * cs + e * sn, 0, -a * sn + e * cs],
      uv = l =>
        sel
          ? [sel(0, 0), sel(1, 0), sel(1, 1), sel(0, 1)]
          : [
              [0, y / GR],
              [l / GR, y / GR],
              [l / GR, (y + h) / GR],
              [0, (y + h) / GR],
            ],
      b = kb === 1 ? c : c.map(v => v * kb),
      cc4 = kb === 1 ? c : [b, b, c, c];
    quad(q, [f(-W, 0, D), f(W, 0, D), f(W, h, D), f(-W, h, D)], dir(0, 1), uv(w), cc4);
    quad(q, [f(W, 0, -D), f(-W, 0, -D), f(-W, h, -D), f(W, h, -D)], dir(0, -1), uv(w), cc4);
    quad(q, [f(W, 0, D), f(W, 0, -D), f(W, h, -D), f(W, h, D)], dir(1, 0), uv(d), cc4);
    quad(q, [f(-W, 0, -D), f(-W, 0, D), f(-W, h, D), f(-W, h, -D)], dir(-1, 0), uv(d), cc4);
    const U = P => (sel ? [sel(0, 0), sel(1, 0), sel(1, 1), sel(0, 1)] : P.map(v => [v[0] / GR, v[2] / GR]));
    if (!skip.includes('t')) {
      const t = [f(-W, h, -D), f(W, h, -D), f(W, h, D), f(-W, h, D)];
      quad(q, t, [0, 1, 0], U(t), c);
    }
    if (!skip.includes('b')) {
      const t = [f(-W, 0, -D), f(W, 0, -D), f(W, 0, D), f(-W, 0, D)];
      quad(q, t, [0, -1, 0], U(t), kb === 1 ? c.map(v => v * 0.8) : b);
    }
  };
  const poly = (q, pts, y, c, up = 1, uvf) => {
    const s = pts.map(p => new T.Vector2(p[0], p[1])),
      tr = T.ShapeUtils.triangulateShape(s, []),
      o = q.p.length / 3;
    for (const [x, z] of pts) {
      q.p.push(x, y, z);
      q.n.push(0, up, 0);
      q.u.push(...(uvf ? uvf(x, z) : [x / GR, z / GR]));
      q.c.push(...c);
    }
    for (const [a, b, d] of tr) {
      const A = pts[a],
        B = pts[b],
        D = pts[d],
        w = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
      w < 0 === up > 0 ? q.i.push(o + a, o + b, o + d) : q.i.push(o + a, o + d, o + b);
    }
  };
  const cyl = (q, x, y0, y1, z, r, c, seg = 18, cap = true, { ys = [], k = () => 1, r1 = r } = {}) => {
    if (y0 === 0) y0 = -TNM;
    const Y = [y0, ...ys, y1];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * 2 * PI,
        b = ((i + 1) / seg) * 2 * PI,
        A = [Math.cos(a), 0, Math.sin(a)],
        B = [Math.cos(b), 0, Math.sin(b)];
      for (let j = 0; j < Y.length - 1; j++) {
        const u = Y[j],
          v = Y[j + 1],
          ru = camp(r, r1, (u - y0) / (y1 - y0)),
          rv = camp(r, r1, (v - y0) / (y1 - y0)),
          cu = c.map(t => t * k(u)),
          cw = c.map(t => t * k(v));
        quad(
          q,
          [
            [x + A[0] * ru, u, z + A[2] * ru],
            [x + B[0] * ru, u, z + B[2] * ru],
            [x + B[0] * rv, v, z + B[2] * rv],
            [x + A[0] * rv, v, z + A[2] * rv],
          ],
          [A, B, B, A],
          [
            [(a * r) / GR, u / GR],
            [(b * r) / GR, u / GR],
            [(b * r) / GR, v / GR],
            [(a * r) / GR, v / GR],
          ],
          [cu, cu, cw, cw],
        );
      }
    }
    if (cap)
      poly(
        q,
        Array.from({ length: seg }, (_, i) => [
          x + Math.cos((i / seg) * 2 * PI) * r1,
          z + Math.sin((i / seg) * 2 * PI) * r1,
        ]),
        y1,
        c,
      );
  };
  // gelap di pertemuan: kb = terang di kaki (jarak db), ka = terang di atas/bawah tritisan (jarak da)
  const teduh = (lo, hi, kb = 0.62, db = 1.1, ka = 1, da = 0.8) => ({
    k: y => (1 - (1 - kb) * Math.exp(-Math.max(0, y - lo) / db)) * (1 - (1 - ka) * Math.exp(-Math.max(0, hi - y) / da)),
    ys: [
      ...(kb < 1 ? [lo + db * 0.5, lo + db * 1.3, lo + db * 2.6] : []),
      ...(ka < 1 ? [hi - da * 2.6, hi - da * 1.3, hi - da * 0.5] : []),
    ]
      .filter(y => y > lo + 0.02 && y < hi - 0.02)
      .sort((a, b) => a - b),
  });
  // dinding menyusuri garis; normal keluar = (tz,-tx) untuk urutan sudut naik. ys = potongan mendatar, k(y) = terang
  const wall = (
    q,
    pts,
    y0,
    y1,
    { tu = GR, tv = 0, ref = 0, smooth = true, inv = 1, c = W1, u0 = 0, v0 = 0, v1 = 1, ys = [], k = null } = {},
  ) => {
    if (y0 === 0) y0 = -TNM;
    const n = pts.length,
      N = [],
      f0 = typeof y0 === 'function' ? y0 : () => y0,
      f1 = typeof y1 === 'function' ? y1 : () => y1;
    let s = u0;
    const seg = pts.slice(1).map((p, i) => norm([(p[1] - pts[i][1]) * inv, 0, -(p[0] - pts[i][0]) * inv]));
    for (let i = 0; i < n; i++) {
      const a = seg[Math.max(0, i - 1)],
        b = seg[Math.min(n - 2, i)];
      N.push(norm([a[0] + b[0], 0, a[2] + b[2]]));
    }
    const F = [f0, ...ys.map(y => () => y), f1];
    for (let i = 0; i < n - 1; i++) {
      const A = pts[i],
        B = pts[i + 1],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        nn = smooth ? [N[i], N[i + 1], N[i + 1], N[i]] : seg[i],
        H = f1(...A) - f0(...A);
      for (let j = 0; j < F.length - 1; j++) {
        const a0 = F[j](...A),
          b0 = F[j](...B),
          a1 = F[j + 1](...A),
          b1 = F[j + 1](...B),
          V = y => (tv ? (y - ref) / tv : v0 + (v1 - v0) * (H ? (y - f0(...A)) / H : 0)),
          w0 = k ? c.map(v => v * k(a0)) : c,
          w1 = k ? c.map(v => v * k(a1)) : c;
        quad(
          q,
          [
            [A[0], a0, A[1]],
            [B[0], b0, B[1]],
            [B[0], b1, B[1]],
            [A[0], a1, A[1]],
          ],
          nn,
          [
            [s / tu, V(a0)],
            [(s + L) / tu, V(b0)],
            [(s + L) / tu, V(b1)],
            [s / tu, V(a1)],
          ],
          k ? [w0, w0, w1, w1] : c,
        );
      }
      s += L;
    }
  };
  // batang miring antara dua titik 3D
  const beam = (q, a, b, t, c, h = t, sel) => {
    const d = norm(vsub(b, a)),
      s = norm(cross(d, Math.abs(d[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
      u = cross(s, d),
      k = (p, i, j) => [0, 1, 2].map(n => p[n] + (s[n] * i * t) / 2 + (u[n] * j * h) / 2);
    for (const [i, j, e, f, n] of [
      [-1, 1, 1, 1, u],
      [-1, -1, 1, -1, u.map(v => -v)],
      [1, -1, 1, 1, s],
      [-1, -1, -1, 1, s.map(v => -v)],
    ])
      face(
        q,
        [k(a, i, j), k(a, e, f), k(b, e, f), k(b, i, j)],
        c,
        n,
        sel ? [sel(0, 0), sel(1, 0), sel(1, 1), sel(0, 1)] : undefined,
      );
  };
  const B = { putih: mk(), gelang: mk(), kaca: mk(), pita: mk(), kisi: mk(), polos: mk(), aneka: mk(), jaring: mk() },
    P = B.polos;
  const cPutih = C('#dfe0e2'),
    cBeton = C('#a8a49b'),
    cMerah = ringkas ? C('#8e1626') : [0.46, 0.014, 0.02] /* merah menyala, seperti cat tiang di rekaman */,
    cGelap = C('#1b1d1f');

  // ---------- tekstur menara
  // panel putih: 8 kolom x 8 baris = 10,4 x 8,45 m (dua lantai); sambungan mendatar kuat dan samar bergantian, noda air tipis
  const tPanel = cv(1024, 512, (g, w, h) => {
    const a = w / 8,
      b = h / 8;
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const v = R(229, 238),
          t = R(-1.5, 1.5);
        g.fillStyle = css(v - 2 + t, v, v + 3);
        g.fillRect(i * a, j * b, a + 1, b + 1);
      }
    tabur(g, w, h, kA, 512, 512, 0.1);
    tabur(g, w, h, kV, 512, 1024, 0.07);
    tabur(g, w, h, kH, 256, 256, 0.05);
    for (let i = 0; i < 34; i++)
      luntur(g, rnd() * w, ((rnd() * 4) | 0) * b * 2 + 2, R(18, 70), R(60, 200), R(0.015, 0.045), '70,74,80');
    for (let i = 0; i < 120; i++) {
      const j = (rnd() * 4) | 0;
      luntur(g, rnd() * w, j * b * 2 + 3, R(2, 8), R(24, 170), R(0.02, 0.075), rnd() < 0.3 ? '120,98,78' : '66,68,72');
    }
    for (let j = 0; j < 8; j++) {
      const k = j % 2 ? 0.24 : 0.62;
      g.fillStyle = `rgba(62,66,72,${k})`;
      g.fillRect(0, j * b, w, 2.2);
      g.fillStyle = `rgba(80,82,86,${k * 0.22})`;
      g.fillRect(0, j * b + 2.2, w, 3);
      g.fillStyle = 'rgba(255,255,255,.28)';
      g.fillRect(0, j * b - 2, w, 1.6);
    }
    for (let i = 0; i < 8; i++) {
      g.fillStyle = 'rgba(74,78,84,.40)';
      g.fillRect(i * a, 0, 2, h);
      g.fillStyle = 'rgba(90,92,96,.10)';
      g.fillRect(i * a + 2, 0, 4, h);
    }
  });
  // gelang podium, dua baris: atas (v .5-1) bersih bernoda samar, bawah (v 0-.5) bernoda air dan kapur; 8 panel tegak
  const tRing = cv(1024, 256, (g, w, h) => {
    const a = w / 8,
      H = h / 2;
    for (let i = 0; i < 8; i++)
      for (const y of [0, H]) {
        const v = y ? R(217, 229) : R(227, 236);
        g.fillStyle = css(v - 1, v, v + 3);
        g.fillRect(i * a, y, a + 1, H);
      }
    g.save();
    g.beginPath();
    g.rect(0, 0, w, H);
    g.clip();
    tabur(g, w, h, kA, 512, 256, 0.1);
    for (let i = 0; i < 110; i++)
      luntur(g, rnd() * w, 0, R(2, 9), R(16, 90), R(0.01, 0.055), rnd() < 0.5 ? '118,92,84' : '64,66,70');
    for (let i = 0; i < 16; i++) luntur(g, rnd() * w, 0, R(20, 60), R(20, 70), R(0.01, 0.03));
    g.restore();
    g.save();
    g.beginPath();
    g.rect(0, H, w, H);
    g.clip();
    tabur(g, w, h, kA, 512, 256, 0.14);
    for (let i = 0; i < 130; i++) {
      const x = rnd() * w,
        W = R(3, 22),
        L = R(16, 104),
        k = R(0.02, 0.11);
      for (const [e, f] of [
        [-1.5, 0.35],
        [0, 1],
        [1.5, 0.35],
      ])
        luntur(g, x + e * 2, H, W, L * (1 - Math.abs(e) * 0.1), k * f, rnd() < 0.25 ? '96,84,66' : '62,64,66');
    }
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w,
        L = R(18, 56),
        q = g.createLinearGradient(0, h - L, 0, h);
      q.addColorStop(0, 'rgba(255,255,255,0)');
      q.addColorStop(1, `rgba(252,252,252,${R(0.12, 0.42)})`);
      g.fillStyle = q;
      g.fillRect(x, h - L, R(8, 40), L);
    }
    g.fillStyle = 'rgba(70,70,68,.30)';
    g.fillRect(0, H, w, 3);
    g.restore();
    for (let i = 0; i < 8; i++) {
      g.fillStyle = 'rgba(58,60,64,.52)';
      g.fillRect(i * a, 0, 2.4, H);
      g.fillStyle = 'rgba(60,62,66,.12)';
      g.fillRect(i * a - 3, 0, 9, H);
      g.fillStyle = 'rgba(48,50,54,.70)';
      g.fillRect(i * a, H, 2.8, H);
      g.fillStyle = 'rgba(56,58,60,.16)';
      g.fillRect(i * a - 4, H, 12, H);
    }
  });
  const RB = { v0: 0.515, v1: 0.985 },
    RK = { v0: 0.015, v1: 0.485 }; // baris bersih, baris kotor
  // kaca: 16 lembar x 2 lantai. Warna = pantulan logam bertint; alfa menyimpan "seberapa logam": .6 rangka, .86 pita terang, 1 kaca gelap
  const tKaca = cv(1024, 512, (g, w, h, c) => {
    const a = w / 16,
      f = h / 2,
      L = f * 0.325;
    for (let j = 0; j < 2; j++) {
      const y = j * f,
        H = f - L;
      g.fillStyle = css(42, 76, 90);
      g.fillRect(0, y, w, H + 1);
      g.fillStyle = css(92, 158, 146);
      g.fillRect(0, y + H, w, L + 1);
      for (let i = 0; i < 16; i++) {
        const k = R(-0.16, 0.12) * (ringkas ? 1 : 0.3);
        g.fillStyle = k < 0 ? `rgba(0,0,0,${-k})` : `rgba(255,255,255,${k * 0.6})`;
        g.fillRect(i * a, y, a, H);
        const m = R(-0.12, 0.08) * (ringkas ? 1 : 0.35);
        /* beda antar lembar datang dari pantulannya, bukan dari petak warna */ g.fillStyle =
          m < 0 ? `rgba(0,0,0,${-m})` : `rgba(255,255,255,${m})`;
        g.fillRect(i * a, y + H, a, L);
      }
      for (let i = 0; i < 9; i++) {
        g.fillStyle = `rgba(${rnd() < 0.5 ? '150,170,164' : '16,26,26'},${R(0.03, 0.09)})`;
        g.fillRect(((rnd() * 16) | 0) * a, y + R(0, 60), a, R(30, 110));
      }
      g.fillStyle = 'rgba(140,160,156,.24)';
      g.fillRect(0, y + H * 0.52, w, 1.6);
      g.fillStyle = 'rgba(24,36,35,.62)';
      g.fillRect(0, y + H - 1.3, w, 2.6);
      g.fillRect(0, y - 1.2, w, 2.4);
      g.fillRect(0, y + f - 1.2, w, 2.4);
    }
    tabur(g, w, h, kA, 512, 512, 0.07);
    for (let i = 0; i < 7; i++) {
      const x = rnd() * w * 0.94,
        y = ((rnd() * 2) | 0) * f + R(24, 120);
      g.save();
      g.translate(x, y);
      g.rotate(-0.06);
      g.fillStyle = `rgba(232,240,236,${R(0.35, 0.8) * (ringkas ? 1 : 0.25)})`;
      g.fillRect(0, 0, R(16, 34), 3);
      g.restore();
    } // lampu langit-langit di dalam
    for (let i = 0; i < 16; i++) {
      g.fillStyle = 'rgba(28,42,40,.78)';
      g.fillRect(i * a - 1.3, 0, 2.7, h);
    }
    alfa(g, c, (u, v) => {
      const x = (u * 16) % 1,
        y = (v * 2) % 1;
      return x < 0.026 || x > 0.98 ? 0.72 : y > 0.675 ? 0.86 : 1;
    });
  });
  // kemiringan tiap lembar kaca + gelombang halus; x,y disimpan 16 kali lipat
  const tKacaN = (() => {
    const w = Math.round(512 * QT),
      h = Math.round(256 * QT),
      d = new Uint8Array(w * h * 4),
      nx = 16,
      ny = 8,
      aS = derau(NN, 5, 2),
      S = Array.from({ length: nx * ny }, () => [
        R(-0.0045, 0.0045),
        R(-0.004, 0.004),
        R(-0.003, 0.003),
        R(-0.003, 0.003),
      ]);
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const u = (x / w) * nx,
          v = (y / h) * ny,
          s = S[(v | 0) * nx + (u | 0)],
          du = (u % 1) - 0.5,
          dv = (v % 1) - 0.5,
          e = 0.004,
          U = x / w,
          V = y / h,
          gx = (ambil(aS, U + e, V) - ambil(aS, U - e, V)) * 0.055,
          gy = (ambil(aS, U, V + e) - ambil(aS, U, V - e)) * 0.05;
        d[i] = 127.5 + 127.5 * klem((s[0] + s[2] * du * 2 + gx) * 16, -1, 1);
        d[i + 1] = 127.5 + 127.5 * klem((s[1] + s[3] * dv * 2 + gy) * 16, -1, 1);
        d[i + 2] = 255;
        d[i + 3] = 255;
      }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = Math.min(4, aniso);
    t.repeat.set(1, 0.5);
    t.needsUpdate = true;
    return t;
  })();
  // jendela pita: kaca cokelat gelap, tiang putih ramping tiap 1 m; 6 jendela = 6 m
  const tPita = cv(512, 256, (g, w, h, c) => {
    const a = w / 6;
    g.fillStyle = css(30, 25, 24);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const k = R(-0.1, 0.1);
      g.fillStyle = k < 0 ? `rgba(0,0,0,${-k})` : `rgba(255,240,226,${k * 0.6})`;
      g.fillRect(i * a, 0, a, h);
      if (rnd() < 0.4) {
        const H = R(24, 90);
        g.fillStyle = `rgba(${rnd() < 0.5 ? '150,142,130' : '24,24,28'},${R(0.06, 0.18)})`;
        g.fillRect(i * a + 4, h - H - 6, a - 8, H);
      }
    }
    for (let i = 0; i < 3; i++) {
      g.fillStyle = `rgba(236,240,240,${R(0.15, 0.45)})`;
      g.fillRect(rnd() * w * 0.9, R(20, 80), R(14, 30), 2);
    }
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) g.fillRect(i * a - 4.4, 0, 8.8, h);
    g.fillRect(w - 4.4, 0, 5, h);
    g.fillRect(0, h - 6, w, 6);
    g.fillStyle = 'rgba(30,30,30,.5)';
    for (let i = 0; i < 6; i++) g.fillRect(i * a + 4.4, 0, 1.6, h - 6);
    alfa(g, c, (u, v) => {
      const x = (u * 6) % 1;
      return x < 0.055 || x > 0.945 || v > 0.975 ? 0.6 : 1;
    });
  });
  // pita segitiga: 4 modul = 4,6 m x 2,94 m; bawah 30% satu jendela tiap modul, atas segitiga berkisi datar berbingkai putih
  const tKisi = cv(1024, 512, (g, w, h) => {
    const n = 4,
      a = w / n,
      Y = v => h * (1 - v),
      q = g.createLinearGradient(0, 0, 0, Y(0.3));
    q.addColorStop(0, '#3a3f40');
    q.addColorStop(0.35, '#565c5d');
    q.addColorStop(1, '#5d6261');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    const q2 = g.createLinearGradient(0, Y(0.3), 0, h);
    q2.addColorStop(0, '#2c2d2d');
    q2.addColorStop(1, '#4c4a46');
    g.fillStyle = q2;
    g.fillRect(0, Y(0.3), w, h);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = `rgba(${rnd() < 0.5 ? '14,16,16' : '150,158,154'},${R(0.05, 0.16)})`;
      g.fillRect(rnd() * w, rnd() < 0.5 ? 0 : Y(0.28), R(20, 90), h * R(0.1, 0.26));
    }
    for (let i = 0; i < n; i++) {
      const x = i * a,
        mid = x + a / 2,
        t = Y(0.985),
        b = Y(0.3),
        tri = m => {
          g.beginPath();
          g.moveTo(mid, t + m * 2.6);
          g.lineTo(x + a - m, b);
          g.lineTo(x + m, b);
          g.closePath();
        };
      g.save();
      tri(6);
      g.clip();
      g.fillStyle = '#e6e7e6';
      g.fillRect(x, t, a, b - t);
      for (let y = t; y < b; y += 17) {
        g.fillStyle = 'rgba(58,60,62,.62)';
        g.fillRect(x, y, a, 6.5);
        g.fillStyle = 'rgba(120,122,124,.35)';
        g.fillRect(x, y + 6.5, a, 3);
      }
      g.restore();
      tri(6);
      g.lineJoin = 'miter';
      g.lineWidth = 19;
      g.strokeStyle = 'rgba(24,27,28,.42)';
      g.stroke();
      g.lineWidth = 14;
      g.strokeStyle = '#f1f2f1';
      g.stroke();
    }
    g.fillStyle = 'rgba(24,27,28,.55)';
    g.fillRect(0, Y(0.285), w, 12);
    g.fillStyle = '#eff0ef';
    g.fillRect(0, Y(0.315), w, h * 0.034);
    for (let i = 0; i <= n; i++) {
      g.fillStyle = 'rgba(16,18,18,.45)';
      g.fillRect(i * a - 8, Y(0.3), 23, h * 0.3);
      g.fillStyle = '#ecedec';
      g.fillRect(i * a - 10, Y(0.3), 20, h * 0.3);
    }
    g.fillStyle = '#dfe0de';
    g.fillRect(0, h - 5, w, 5);
    tabur(g, w, h, kH, 256, 256, 0.07);
  });
  // kusam halus untuk semua permukaan polos (dikali warna simpul)
  const tKusam = cv(512, 512, (g, w, h) => {
    g.fillStyle = '#ececea';
    g.fillRect(0, 0, w, h);
    tabur(g, w, h, kA, 512, 512, 0.3);
    tabur(g, w, h, kH, 256, 256, 0.16);
    for (let i = 0; i < 170; i++) luntur(g, rnd() * w, rnd() * h * 0.7, R(1, 5), R(20, 150), R(0.03, 0.13));
  });

  // ---------- lembar aneka 4 x 2 petak: 0 papan gubuk, 1 seng abu, 2 seng karat, 3 tembok panel, 4 plester mentah, 5 dak lapuk, 6 bambu, 7 puing
  const tAneka = cv(
    1024,
    512,
    g => {
      const S = 256,
        kotak = (i, f) => {
          g.save();
          g.beginPath();
          g.rect((i % 4) * S, (i >> 2) * S, S, S);
          g.clip();
          g.translate((i % 4) * S, (i >> 2) * S);
          f();
          g.restore();
        };
      kotak(0, () => {
        for (let i = 0; i < 4; i++) {
          const k = R(0.9, 1.08);
          g.fillStyle = css(168 * k, 159 * k, 150 * k);
          g.fillRect(i * 64, 0, 64, S);
        }
        tabur(g, S, S, kA, 256, 256, 0.4);
        tabur(g, S, S, kV, 256, 256, 0.3);
        for (let x = 0; x < S; x += 6.4) {
          g.fillStyle = 'rgba(50,46,42,.16)';
          g.fillRect(x, 0, 2, S);
          g.fillStyle = 'rgba(255,255,255,.10)';
          g.fillRect(x + 3, 0, 1.6, S);
        }
        for (let i = 0; i < 80; i++)
          luntur(g, rnd() * S, rnd() * 60, R(2, 12), R(60, 200), R(0.03, 0.1), rnd() < 0.35 ? '104,74,54' : '50,48,46');
        for (let i = 0; i < 26; i++) {
          g.fillStyle = `rgba(86,72,60,${R(0.05, 0.16)})`;
          g.fillRect(rnd() * S, S - R(10, 70), R(8, 40), 80);
        }
        g.fillStyle = 'rgba(60,46,36,.6)';
        for (let i = 1; i < 4; i++) g.fillRect(i * 64 - 1, 0, 2, S);
        g.fillStyle = 'rgba(90,60,40,.35)';
        g.fillRect(0, 118, S, 2);
      });
      kotak(1, () => {
        g.fillStyle = '#c9cac8';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.5);
        tabur(g, S, S, kV, 256, 512, 0.35);
        for (let i = 0; i < 26; i++)
          luntur(g, rnd() * S, rnd() * S * 0.8, R(4, 26), R(20, 120), R(0.05, 0.2), '104,84,62');
      });
      kotak(2, () => {
        g.fillStyle = '#7d5a4a';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.8);
        for (let i = 0; i < 30; i++)
          luntur(
            g,
            rnd() * S,
            rnd() * S * 0.8,
            R(6, 40),
            R(20, 140),
            R(0.06, 0.3),
            rnd() < 0.5 ? '150,140,130' : '60,26,14',
          );
      });
      kotak(3, () => {
        for (let j = 0; j < 5; j++) {
          const k = R(0.88, 1.08);
          g.fillStyle = css(178 * k, 162 * k, 136 * k);
          g.fillRect(0, j * 51.2, S, 52);
        }
        tabur(g, S, S, kA, 256, 256, 0.6);
        tabur(g, S, S, kV, 256, 256, 0.4);
        for (let i = 0; i < 70; i++) luntur(g, rnd() * S, 0, R(3, 16), R(40, 256), R(0.05, 0.2), '70,60,46');
        g.fillStyle = 'rgba(56,46,34,.6)';
        for (let j = 1; j < 5; j++) g.fillRect(0, j * 51.2 - 1.4, S, 2.8);
        g.fillStyle = '#c9c2b2';
        g.fillRect(0, 0, S, 12);
        g.fillRect(0, 0, 15, S);
        g.fillStyle = 'rgba(60,50,40,.45)';
        g.fillRect(15, 12, 3, S);
        g.fillRect(15, 12, S, 3);
      });
      kotak(4, () => {
        g.fillStyle = '#c2c0ba';
        g.fillRect(0, 0, S, S);
        for (let j = 0; j < 13; j++)
          for (let i = -1; i < 9; i++)
            if (rnd() < 0.5) {
              g.fillStyle = `rgba(${rnd() < 0.5 ? '90,86,80' : '240,240,236'},${R(0.04, 0.16)})`;
              g.fillRect(i * 32 + (j & 1) * 16, j * 20, 31, 19);
            }
        tabur(g, S, S, kA, 256, 256, 0.7);
        tabur(g, S, S, kV, 256, 256, 0.5);
        for (let i = 0; i < 60; i++) luntur(g, rnd() * S, rnd() * S * 0.6, R(2, 14), R(30, 160), R(0.05, 0.2));
      });
      kotak(5, () => {
        g.fillStyle = '#a39a90';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.22);
        tabur(g, S, S, kH, 128, 128, 0.3);
        for (let i = 0; i < 220; i++) {
          g.fillStyle = `rgba(${rnd() < 0.6 ? '60,56,50' : '206,202,196'},${R(0.04, 0.16)})`;
          g.beginPath();
          g.ellipse(rnd() * S, rnd() * S, R(1, 9), R(1, 5), R(0, 3), 0, 7);
          g.fill();
        }
      });
      kotak(6, () => {
        g.fillStyle = '#4e3c2a';
        g.fillRect(0, 0, S, S);
        for (let i = 0; i < 150; i++) {
          const k = R(0.7, 1.15);
          g.strokeStyle = css(196 * k, 160 * k, 112 * k);
          g.lineWidth = R(3, 6);
          g.beginPath();
          const y = R(-20, S + 20),
            t = R(-26, 26);
          g.moveTo(R(-40, 60), y);
          g.lineTo(R(180, 300), y + t);
          g.stroke();
          g.strokeStyle = 'rgba(40,24,12,.5)';
          g.lineWidth = 1.4;
          g.stroke();
        }
      });
      kotak(7, () => {
        g.fillStyle = '#b3a497';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.6);
        for (let i = 0; i < 900; i++) {
          const x = rnd() * S,
            y = rnd() * S,
            r = R(1.5, 9) * (rnd() < 0.2 ? 1.6 : 1),
            t = [
              [214, 206, 198],
              [190, 170, 156],
              [168, 128, 108],
              [232, 230, 226],
              [140, 130, 120],
            ][(rnd() * 5) | 0],
            k = R(0.82, 1.1);
          g.fillStyle = 'rgba(60,44,34,.45)';
          g.fillRect(x + 1.5, y + 1.5, r, r * 0.7);
          g.save();
          g.translate(x, y);
          g.rotate(rnd() * 3);
          g.fillStyle = css(t[0] * k, t[1] * k, t[2] * k);
          g.fillRect(-r / 2, -r / 2, r, r * R(0.4, 0.9));
          g.restore();
        }
      });
    },
    { ulang: false },
  );
  const sA = i => (u, v) => [((i % 4) * 256 + 3 + 250 * u) / 1024, 1 - ((i >> 2) * 256 + 253 - 250 * v) / 512];
  const boxA = (i, x, y, z, w, h, d, r, c = W1, skip = 'b', kb = 0.7) =>
    box(B.aneka, x, y, z, w, h, d, r, c, skip, kb, sA(i));

  // jaring pagar: hitam kusam, lipatan tegak, jahitan mendatar, celah tembus cahaya (alfa); 1 ubin = 6 x 2,2 m
  const tJaring = cv(1024, 256, (g, w, h, c) => {
    g.fillStyle = '#1f1d1f';
    g.fillRect(0, 0, w, h);
    tabur(g, w, h, kV, 1024, 512, 0.5);
    tabur(g, w, h, kA, 512, 256, 0.35);
    tabur(g, w, h, kH, 128, 128, 0.2);
    for (let i = 0; i < 34; i++) {
      const x = rnd() * w,
        W = R(8, 46),
        q = g.createLinearGradient(x, 0, x + W, 0),
        k = R(0.5, 1);
      q.addColorStop(0, `rgba(6,6,7,${0.5 * k})`);
      q.addColorStop(0.35, `rgba(78,74,76,${0.3 * k})`);
      q.addColorStop(0.6, `rgba(58,55,57,${0.18 * k})`);
      q.addColorStop(1, 'rgba(8,8,9,0)');
      g.fillStyle = q;
      g.save();
      g.transform(1, 0, R(-0.12, 0.12), 1, 0, 0);
      g.fillRect(x, 0, W, h);
      g.restore();
    }
    for (let i = 0; i < 16; i++) {
      const x = rnd() * w,
        y = R(0, h * 0.7),
        q = g.createRadialGradient(x, y, 0, x, y, R(30, 90));
      q.addColorStop(0, 'rgba(84,80,82,.22)');
      q.addColorStop(1, 'rgba(84,80,82,0)');
      g.fillStyle = q;
      g.fillRect(x - 90, y - 90, 180, 180);
    }
    for (const y of [0, 126]) {
      g.fillStyle = 'rgba(8,7,8,.55)';
      g.fillRect(0, y, w, 4);
      g.fillStyle = 'rgba(96,92,92,.20)';
      g.fillRect(0, y + 4, w, 1.6);
    }
    for (let x = 0; x < w; x += w / 5) {
      g.fillStyle = 'rgba(8,7,8,.5)';
      g.fillRect(x, 0, 3, h);
    }
    alfa(g, c, (u, v) =>
      (v * 256) % 126 < 5 || (u * 5) % 1 < 0.02
        ? 1
        : klem(0.97 - halus(0.5, 0.95, ambil(aV, u, v * 0.4) * 0.6 + ambil(aW, u, v) * 0.4) * 0.14),
    );
  });

  // ================= MENARA (letak dan ukuran dari hitungan kamera, jangan digeser) =================
  const O = [53.9, -67.4],
    ax = [0.9965, -0.083],
    az = [0.083, 0.9965],
    W = (x, z) => [O[0] + x * ax[0] + z * az[0], O[1] + x * ax[1] + z * az[1]],
    RY = Math.atan2(0.083, 0.9965);
  const KEY = [
    [0, 28.9],
    [40, 32.8],
    [68, 35.5],
    [80, 36],
    [90, 36.2],
    [100, 35.8],
    [110, 34.9],
    [123, 33.4],
    [133, 32.5],
    [143, 32],
    [152, 31.6],
    [165, 31],
    [180, 30.7],
  ];
  const r0 = t => {
    t = Math.abs(((((t + 180) % 360) + 360) % 360) - 180);
    let i = 1;
    while (KEY[i][0] < t) i++;
    const a = KEY[i - 1],
      b = KEY[i],
      s = (t - a[0]) / (b[0] - a[0]),
      h = s * s * (3 - 2 * s);
    return a[1] + (b[1] - a[1]) * (s * 0.6 + h * 0.4);
  };
  const jr = (o, t) => (typeof o === 'function' ? o(t) : o),
    geser = (o, d) => (typeof o === 'function' ? t => o(t) + d : o + d);
  const pol = (t, o = 0) => {
    const r = r0(t) + jr(o, t),
      a = (t * PI) / 180;
    return W(r * Math.cos(a), r * Math.sin(a));
  };
  const arc = (a, b, o = 0, st = 3) => {
    const n = Math.max(1, Math.round(Math.abs(b - a) / st));
    return Array.from({ length: n + 1 }, (_, i) => pol(a + ((b - a) * i) / n, o));
  };
  const FL = 4.225,
    Y0 = 16.5,
    YK = Y0 + 16 * FL,
    YA = 86.7,
    Y2 = 69.3,
    A1 = 127.2;
  const s1 = [-20, 26.4],
    s3 = [-10, 31],
    si = [-1.8, 19.8],
    t5 = [3.6, 22.1],
    t6 = [10, 32],
    wt = { tu: 10.4, tv: 2 * FL, ref: Y0 },
    KA = A1,
    KB = 360 - A1;
  const cBawah = C('#a9a9a7'),
    cTeras = C('#a3947c'),
    abu = (k, h = '#d6d7d8') => C(h, k);
  // cincin mendatar antara dua offset
  const ringFlat = (a, b, o0, o1, y, c, up = 1, st = 3, c2 = c, q0 = P) => {
    const A = arc(a, b, o0, st),
      D = arc(a, b, o1, st);
    for (let i = 0; i < A.length - 1; i++) {
      const q = [
        [A[i][0], y, A[i][1]],
        [A[i + 1][0], y, A[i + 1][1]],
        [D[i + 1][0], y, D[i + 1][1]],
        [D[i][0], y, D[i][1]],
      ];
      quad(
        q0,
        q,
        [0, up, 0],
        q.map(v => [v[0] / GR, v[2] / GR]),
        [c, c, c2, c2],
      );
    }
  };
  // seperti ringFlat, tetapi berubin (sambungan melintang tiap panel) memakai baris bersih tekstur gelang
  const ringUbin = (a, b, o0, o1, y, c, { st = 2, tu = 9.1, up = 1, c2 = c } = {}) => {
    const A = arc(a, b, o0, st),
      D = arc(a, b, o1, st);
    let s = 0;
    for (let i = 0; i < A.length - 1; i++) {
      const L = Math.hypot(D[i + 1][0] - D[i][0], D[i + 1][1] - D[i][1]),
        u = s / tu,
        v = (s + L) / tu;
      quad(
        B.gelang,
        [
          [A[i][0], y, A[i][1]],
          [A[i + 1][0], y, A[i + 1][1]],
          [D[i + 1][0], y, D[i + 1][1]],
          [D[i][0], y, D[i][1]],
        ],
        [0, up, 0],
        [
          [u, 0.6],
          [v, 0.6],
          [v, 0.72],
          [u, 0.72],
        ],
        [c, c, c2, c2],
      );
      s += L;
    }
  };
  // birai: ubin menonjol di kaki gelang, muka tegak tipis, bawahnya gelap
  const birai = (a, b, o0, o1, y0, y1, st = 2, tu = 9.1) => {
    ringUbin(a, b, o0, o1, y1, abu(1.0), { st, tu, c2: abu(1.08) });
    wall(P, arc(a, b, o1, st), y0, y1, { tv: GR, c: abu(0.98) });
  };
  const muka = (a, b, o, y0, y1, baris, { tu = 9.1, st = 2, kb = 0.86, c = W1 } = {}) =>
    wall(B.gelang, arc(a, b, o, st), y0, y1, { tu, ...baris, c, ...teduh(y0, y1, kb, 0.3) });
  const wg = { tu: 9.1, ...RB };
  // kaca utama
  wall(B.kaca, arc(KA, KB, 0, 2), Y0, YK, {
    tu: 16 * 0.96,
    tv: 2 * FL,
    ref: Y0,
    ...teduh(Y0, YK, 0.85, 0.5, 0.35, 0.8),
  });
  // mahkota kaca: gelang ganda di puncak
  ringFlat(KA, KB, -0.05, 0.22, YK - 0.05, cBawah, -1);
  wall(B.gelang, arc(KA, KB, 0.22, 2.5), YK - 0.05, YK + 1.55, wg);
  ringFlat(KA, KB, -0.9, 0.22, YK + 1.55, C('#b3b0a8'));
  wall(B.gelang, arc(KA, KB, -0.9, 2.5), YK + 1.5, YA, { ...wg, ...teduh(YK + 1.5, YA, 0.6, 0.4) });
  ringFlat(KA, KB, -1.3, -0.9, YA, abu(0.95));
  wall(P, arc(KA, KB, -1.3, 4), YK + 1.2, YA, { inv: -1, tv: GR, c: abu(0.8), ...teduh(YK + 1.2, YA, 0.5, 0.6) });
  // gelang putih di kaki kaca + birai berubin, lalu pita jendela gelap (tinggi dan jarak: hitungan bersama tiga rekaman)
  muka(KA, KB, 0.43, 14.64, Y0 + 0.02, RB, { tu: 7.84 });
  ringUbin(KA, KB, -0.02, 0.43, Y0 + 0.02, abu(0.86), { tu: 7.84 });
  birai(KA, KB, 0.43, 0.82, 14.48, 14.64, 2, 7.84);
  ringFlat(
    KA,
    KB,
    -0.02,
    0.82,
    14.48,
    cBawah.map(v => v * 0.32),
    -1,
    2,
    cBawah.map(v => v * 0.75),
  );
  wall(B.pita, arc(KA, KB, 0, 2), 11.68, 14.48, { tu: 6, ...teduh(11.68, 14.48, 0.85, 0.4, 0.4, 0.6) });
  wall(P, arc(KA, KB, 0.07, 2), 11.55, 11.7, { tv: GR, c: abu(1.06) });
  ringFlat(KA, KB, 0, 0.07, 11.7, abu(1.08), 1, 2);
  // tembok samping beserta mahkota: kedua sisi dicerminkan
  // lingkar sisi timur dan barat: tembok teras mundur, pagar atap melengkung lebih ke dalam (hasil ukur)
  const lk = K => t => {
      t = Math.abs(((((t + 180) % 360) + 360) % 360) - 180);
      let i = 1;
      while (i < K.length - 1 && K[i][0] < t) i++;
      const a = K[i - 1],
        b = K[i],
        f = klem((t - a[0]) / (b[0] - a[0]));
      return camp(a[1], b[1], f * f * (3 - 2 * f) * 0.5 + f * 0.5);
    },
    oU = lk([
      [0, -1.1],
      [70, -1.2],
      [90, -1.3],
      [98, -1.2],
      [112, -0.62],
      [127, -0.1],
    ]),
    oW = lk([
      [0, -1.8],
      [70, -1.8],
      [96, -1.9],
      [105, -1.8],
      [113, -1.35],
      [122, -1.0],
      [127, -0.9],
    ]);
  const lp = (a, m) => W(a[0], a[1] * m),
    back = [si, [-4.6, 15.8], [-7.6, 11.4], [-9.4, 6]],
    CR = [0, -1.2],
    cr = 10.4;
  for (const m of [1, -1]) {
    const F = (p, y0, y1, o = {}) =>
      wall(
        B.putih,
        p.map(q => lp(q, m)),
        y0,
        y1,
        { ...wt, smooth: false, inv: -m, ...o },
      );
    F([s1, s3, si], 11.5, YA, { u0: 1.1, ...teduh(15.7, YA, 0.72, 1.6) });
    F(back, Y2, YA, { smooth: true, ...teduh(Y2, YA, 0.6, 2) });
    wall(
      B.pita,
      back.map(q => lp(q, m)),
      15.6,
      Y2,
      { tu: 6.6, tv: FL, ref: Y0 - 1, inv: -m, c: [0.62, 0.62, 0.62] },
    );
    // sirip tegak di tepi kaca: tumpukan panel putih selebar 1 m
    {
      const c = pol(m * (KA + 0.1), 0.25),
        r = -m * 0.35 + RY,
        cs = Math.cos(r),
        sn = Math.sin(r),
        f = (a, e) => [c[0] + a * cs + e * sn, c[1] - a * sn + e * cs];
      wall(B.putih, [f(-0.5, -0.4), f(-0.5, 0.4), f(0.5, 0.4), f(0.5, -0.4), f(-0.5, -0.4)], 11.5, YA - 0.4, {
        ...wt,
        tu: 7.6,
        smooth: false,
        inv: -1,
        u0: 0.1,
      });
      const t = [f(-0.5, -0.4), f(-0.5, 0.4), f(0.5, 0.4), f(0.5, -0.4)];
      quad(
        P,
        t.map(p => [p[0], YA - 0.4, p[1]]),
        [0, 1, 0],
        t.map(p => [p[0] / GR, p[1] / GR]),
        abu(0.9),
      );
    }
    // jendela kecil: tiga pasang kaca, pelipit merah tipis di atas dan kanan, lubang angin kecil di atasnya
    const A = lp(s1, m),
      Bq = lp(s3, m),
      L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]),
      t = [(Bq[0] - A[0]) / L, (Bq[1] - A[1]) / L],
      n = [t[1] * -m, -t[0] * -m];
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
    for (let k = 0; k < 16; k++) gugus(20.4 + k * FL, 0.75);
    {
      const a = pol(m * 126.2, oW),
        b = pol(m * 116, oW),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      gugus(14.62, 0.25, a, u, [u[1] * -m, u[0] * m], 1.36, 1);
    }
    {
      const a = pol(m * 125.6, -0.05),
        b = pol(m * 116, -0.05),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      if (m > 0) gugus(3.85, 0.35, a, u, [-u[1], u[0]], 1.36, 1);
    }
    // menara kedua
    F([t5, t6], 15.6, Y2, teduh(15.6, Y2, 0.7, 1.6));
    const ar2 = [t6, [14.5, 29.2], [18.5, 25], [22, 20], [24.6, 14.5], [26.2, 8.5], [26.8, 3], [26.9, 0]];
    F(ar2, 11.5, Y2 - 0.5, { smooth: true });
    F([t5, [6.4, 17], [9.4, 12], [10.4, 7]], Y2 - 1.2, Y2, { inv: m });
    wall(
      B.pita,
      [t5, [6.4, 17], [9.4, 12], [10.4, 7]].map(q => lp(q, m)),
      15.6,
      Y2 - 1.2,
      { tu: 6.6, tv: FL, ref: Y0 - 1, inv: m, c: [0.5, 0.5, 0.5] },
    );
    // celah tengah: lantai mundur, pagar putih, tiang merah
    const c0 = lp([-4.4, 16.4], m),
      c1 = lp([7, 16.4], m);
    wall(B.pita, [c0, c1].slice()[m > 0 ? 'reverse' : 'slice'](), 15.6, Y2 - 0.6, {
      tu: 6.6,
      tv: FL,
      ref: Y0 - 1,
      smooth: false,
      c: [0.42, 0.42, 0.42],
    });
    const a = lp([-2.4, 20], m),
      b = lp([3.7, 21.8], m),
      mid = lp([0.6, 20.2], m),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
      cx = (a[0] + b[0]) / 2,
      cz = (a[1] + b[1]) / 2,
      dk = lp([1, 18.6], m);
    for (let k = 1; k < 13; k++) {
      const y = Y0 - 1 + k * FL;
      if (y > Y2 - 1) break;
      box(P, dk[0], y - 0.3, dk[1], 6.6, 0.3, 4.4, RY, C('#8b8b88'));
      box(P, cx, y, cz, l, 0.32, 0.16, ry, abu(0.96));
      box(P, cx, y + 0.92, cz, l, 0.2, 0.18, ry, abu(1));
      box(P, cx, y + 0.56, cz, l, 0.1, 0.1, ry, abu(1), 'b');
      for (let j = 0; j < 5; j++) {
        const s = (j + 0.5) / 5;
        box(P, a[0] + (b[0] - a[0]) * s, y + 0.3, a[1] + (b[1] - a[1]) * s, 0.14, 0.65, 0.14, ry, abu(0.96), 'bt');
      }
    }
    if (m < 0) cyl(P, mid[0], 15.6, Y2 - 0.5, mid[1], 0.8, cMerah, 14, false);
    box(P, cx, Y2 - 1.2, cz, l + 1, 1.7, 0.5, ry, abu(1));
  }
  // atap utama, atap kedua, teras
  poly(
    P,
    [
      ...arc(KA, KB, -1, 5),
      lp(s3, -1),
      lp(si, -1),
      ...back.slice(1).map(p => lp(p, -1)),
      ...back
        .slice(1)
        .reverse()
        .map(p => lp(p, 1)),
      lp(si, 1),
      lp(s3, 1),
    ],
    YA - 1.15,
    C('#83766a'),
  );
  {
    const h = [
      t6,
      [20, 26.5],
      ...[48, 40, 32, 24, 16, 8].map(t => {
        const r = r0(t) - 0.9,
          a = (t * PI) / 180;
        return [r * Math.cos(a), r * Math.sin(a)];
      }),
    ];
    poly(
      P,
      [[5, 19.6], t5, ...h, ...h.map(p => [p[0], -p[1]]).reverse(), [t5[0], -t5[1]], [5, -19.6], [5, -7], [5, 7]].map(
        p => W(...p),
      ),
      Y2 - 1.1,
      C('#857a6e'),
    );
    const pr = [t5, ...h, [28, 0], ...h.map(p => [p[0], -p[1]]).reverse(), [t5[0], -t5[1]]];
    for (let i = 0; i < pr.length - 1; i++) {
      const a = W(...pr[i]),
        b = W(...pr[i + 1]),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      box(
        P,
        (a[0] + b[0]) / 2,
        Y2 - 1,
        (a[1] + b[1]) / 2,
        l,
        1.08,
        0.3,
        Math.atan2(a[1] - b[1], b[0] - a[0]),
        abu(0.92),
        'b',
      );
    }
    const pq = [s1, s3, si, ...back.slice(1)];
    for (const m of [1, -1])
      for (let i = 0; i < pq.length - 1; i++) {
        const a = lp(pq[i], m),
          b = lp(pq[i + 1], m),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        box(
          P,
          (a[0] + b[0]) / 2,
          YA - 1,
          (a[1] + b[1]) / 2,
          l,
          1.05,
          0.3,
          Math.atan2(a[1] - b[1], b[0] - a[0]),
          abu(0.92),
          'b',
        );
      }
  }
  {
    // lantai atap podium: dak semen kecokelatan bernoda, lembar aneka 5 dipasang per petak
    const tp = t => {
        t = Math.abs(((((t + 180) % 360) + 360) % 360) - 180);
        return t < KA ? oU(t) - 0.3 : -0.9;
      },
      u = sA(5),
      n = 40,
      rr = [0, 0.42, 0.72, 1],
      lt = (t, f) => {
        const p = pol(t, tp);
        return [O[0] + (p[0] - O[0]) * f, 15.65, O[1] + (p[1] - O[1]) * f];
      };
    for (let i = 0; i < n; i++)
      for (let j = 1; j < rr.length; j++) {
        const a = i * 9,
          b = a + 9,
          k = R(0.92, 1.06),
          c = C('#ffffff', 1).map((v, q) => v * k * [1.1, 0.98, 0.8][q]),
          e = j === 3 ? c.map(v => v * 0.72) : c,
          m = i & 1;
        quad(
          B.aneka,
          [lt(a, rr[j - 1]), lt(b, rr[j - 1]), lt(b, rr[j]), lt(a, rr[j])],
          [0, 1, 0],
          m ? [u(0, 0), u(1, 0), u(1, 1), u(0, 1)] : [u(1, 1), u(0, 1), u(0, 0), u(1, 0)],
          [c, c, e, e],
        );
      }
  }
  // mahkota silinder miring: panel putih di luar, papan berkarat di dalam
  {
    const c = W(...CR),
      n = 44,
      rim = x => 97.1 + 0.47 * (x - c[0]),
      pt = r =>
        Array.from({ length: n + 1 }, (_, i) => [
          c[0] + r * Math.cos((i / n) * 2 * PI),
          c[1] + r * Math.sin((i / n) * 2 * PI),
        ]),
      o = pt(cr),
      q = pt(cr - 0.55);
    wall(B.putih, o, Y2 - 2, x => rim(x), { ...wt, ref: 70, ys: [YA - 1, YA + 1], k: y => (y < YA - 0.5 ? 0.7 : 1) });
    for (let i = 0; i < n; i++) {
      const k = [0.62, 0.5, 0.74, 0.56, 0.42][(i * 7) % 5],
        cw = i % 3 ? C('#7d6550', k * 1.5) : C('#6a3a28', k * 1.5),
        A = q[i],
        D = q[i + 1];
      const top = x => rim(c[0] + ((x - c[0]) * cr) / (cr - 0.55));
      quad(
        P,
        [
          [A[0], YA - 1, A[1]],
          [D[0], YA - 1, D[1]],
          [D[0], top(D[0]), D[1]],
          [A[0], top(A[0]), A[1]],
        ],
        norm([c[0] - (A[0] + D[0]) / 2, 0, c[1] - (A[1] + D[1]) / 2]),
        [
          [i, 0],
          [i + 0.3, 0],
          [i + 0.3, 2],
          [i, 2],
        ],
        [cw.map(v => v * 0.5), cw.map(v => v * 0.5), cw, cw],
      );
    }
    for (let i = 0; i < n; i++) {
      const A = o[i],
        D = o[i + 1],
        E = q[i + 1],
        F = q[i];
      face(
        P,
        [
          [A[0], rim(A[0]), A[1]],
          [D[0], rim(D[0]), D[1]],
          [E[0], rim(D[0]), E[1]],
          [F[0], rim(A[0]), F[1]],
        ],
        abu(0.95),
        [0, 1, 0],
      );
      const a0 = ((i + 0.5) / n) * 2 * PI;
      if (Math.cos(a0) > -0.9)
        box(
          P,
          c[0] + Math.cos(a0) * (cr + 0.3),
          90.6,
          c[1] + Math.sin(a0) * (cr + 0.3),
          0.5,
          0.12,
          1.52,
          -a0,
          C('#55534e'),
        );
    }
    cyl(P, c[0], YA - 2, YA - 0.8, c[1], cr - 0.5, C('#5a4b3e'), 24);
  }
  // peralatan atap
  {
    const ac = (x, z, y, r, n) => {
      for (let i = 0; i < n; i++) {
        const p = W(x + Math.sin(r) * i * 1.75, z + Math.cos(r) * i * 1.75);
        box(P, p[0], y, p[1], 1.0, 1.75, 1.55, r + RY, C('#cfcfca', R(0.85, 1.05)), 'b', 0.6);
        box(P, p[0], y + 0.25, p[1], 1.04, 1.1, 1.0, r + RY, C('#3a3c3d'), 'b');
      }
    };
    ac(-15, 15, YA - 1.1, 0.15, 8);
    ac(-13, 15, YA - 1.1, 0.15, 8);
    for (let i = 0; i < 3; i++) ac(-25 + i * 2.2, -3, YA - 1.1, 0, 4);
    ac(-21, -20, YA - 1.1, -0.3, 5);
    for (let i = 0; i < 4; i++) ac(12 + i * 2.6, 6, Y2 - 1, 0, 7);
    const tk = (x, z, y) => {
      const p = W(x, z);
      box(P, p[0], y, p[1], 2.3, 2.3, 2.3, RY, C('#3f87a4'), 'b');
    };
    tk(-9, 23, YA - 1.1);
    tk(-22, -9, YA - 1.1);
    tk(12, 21, Y2 - 1);
    const r1 = W(-24, -11),
      r2 = W(14, 22);
    box(P, r1[0], YA - 1.1, r1[1], 4, 4, 4, RY, C('#b9b6ae'));
    box(P, r2[0], Y2 - 1, r2[1], 4.2, 3.6, 3.6, RY, C('#cbc9c2'));
    const cn = W(-24, 6);
    box(P, cn[0], YA - 1, cn[1], 1.6, 1.8, 1.6, 0.4, C('#4d4b48'));
    beam(P, [cn[0] - 1.6, YA + 0.7, cn[1] + 0.9], [cn[0] + 2.6, YA + 2.3, cn[1] - 1.4], 0.34, C('#4d4b48'));
    beam(P, [cn[0] + 2.6, YA + 2.3, cn[1] - 1.4], [cn[0] + 4.2, YA + 1.7, cn[1] - 2.2], 0.2, C('#4d4b48'));
    const an = W(-3, 6);
    cyl(P, an[0], YA - 1, YA + 13, an[1], 0.06, C('#777777'), 5, false);
  }

  // muka utara (rekaman 31 Juli 2026): kaca hijau dua belas lantai di antara dua tembok putih berjendela kecil, tulisan nama kampus di atasnya.
  // Mesh sendiri, supaya bayangan panggang bagian menara yang lain tetap cocok
  const utara = { putih: mk(), kaca: mk(), gelang: mk(), pita: mk() },
    KC = 52.8,
    YU = Y0 + 12 * FL,
    YB = 70.5;
  let tulisan;
  {
    const asli = { ...B },
      benih = seed;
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
    seed = benih;
  }

  // ---- podium (tinggi garis dan jarak dari poros dihitung bersama dari tiga rekaman; selisih rata-rata 2-3 piksel)
  const E0 = 171.5,
    E1 = 186.5,
    sA0 = -180 + (E1 - 180),
    sB0 = E0,
    cUbin = C('#cdc3b4'),
    cUbin2 = C('#b9ad9b'); // bukaan pintu di ujung tangga (sudut)
  // sisi timur dan barat: tembok putih mundur, jendela, teras berubin, pagar atap
  muka(-KA, KA, oW, 11.5, 15.6, RB, { st: 3, kb: 0.7 });
  for (const [a, b] of [
    [108.2, 98.6],
    [96.9, 89.6],
    [88, 85.2],
    [79.8, 67.7],
    [65, 52],
    [49, 30],
    [27, 6],
  ])
    for (const m of [1, -1])
      wall(B.pita, m > 0 ? arc(b, a, geser(oW, 0.06), 1.6) : arc(-a, -b, geser(oW, 0.06), 1.6), 11.72, 14.35, {
        tu: 5.8,
        ...teduh(11.72, 14.35, 0.9, 0.3, 0.55, 0.5),
      });
  muka(-KA + 0.8, KA - 0.8, oU, 15.43, 18.18, RB, { tu: 10, st: 3 });
  ringUbin(-KA + 0.8, KA - 0.8, geser(oU, -0.4), oU, 18.18, abu(1.04), { tu: 10, st: 3 });
  wall(P, arc(-KA + 0.8, KA - 0.8, geser(oU, -0.4), 3), 15.6, 18.18, {
    inv: -1,
    tv: GR,
    c: abu(0.98),
    ...teduh(15.6, 18.18, 0.6, 0.6),
  });
  ringFlat(
    -KA + 0.8,
    KA - 0.8,
    geser(oW, -0.05),
    oU,
    15.43,
    cBawah.map(v => v * 0.42),
    -1,
    3,
    cBawah.map(v => v * 0.8),
  );
  ringUbin(
    -KA,
    KA,
    oW,
    0.72,
    11.55,
    cUbin2.map(v => v * 0.8),
    { st: 3, tu: 4.6, c2: cUbin },
  );
  wall(P, arc(-KA, KA, 0.72, 3), 11.55, 11.86, { inv: -1, tv: GR, c: abu(0.8) });
  ringUbin(-KA, KA, 0.72, 1.05, 11.86, abu(1.04), { st: 3 });
  muka(-KA, KA, 1.05, 10.1, 11.86, RK);
  // sisi parkiran: teras berubin krem langsung di kaki jendela, rata dengan bibir gelang kedua
  ringUbin(
    KA,
    KB,
    0.07,
    1.05,
    11.58,
    cUbin.map(v => v * 0.92),
    { c2: cUbin },
  );
  muka(KA, KB, 1.05, 10.1, 11.58, RK);
  birai(-180, 180, 1.05, 1.52, 9.86, 10.1);
  ringFlat(
    -180,
    180,
    0.98,
    1.52,
    9.86,
    cBawah.map(v => v * 0.4),
    -1,
    2.5,
    cBawah.map(v => v * 0.8),
  );
  wall(B.kisi, arc(sA0, sB0, 1.0, 1.5), 6.92, 9.86, { tu: 4.6, ...teduh(6.92, 9.86, 0.82, 0.35, 0.5, 0.7) }); // melingkar lewat timur
  // gelang terbawah: rak datar, muka licin, garis sambungan, muka berpanel
  ringUbin(sA0, sB0, 1.0, 2.0, 6.92, abu(0.8), { c2: abu(1.02) });
  wall(P, arc(sA0, sB0, 2.0, 2), 6.0, 6.92, { tv: GR, c: abu(1.02), ...teduh(6.0, 6.92, 0.92, 0.2) });
  wall(P, arc(sA0, sB0, 1.97, 2), 5.94, 6.01, { tv: GR, c: C('#55575a') });
  muka(sA0, sB0, 2.02, 4.74, 5.95, RK);
  ringFlat(
    sA0,
    sB0,
    -0.2,
    2.02,
    4.74,
    cBawah.map(v => v * 0.45),
    -1,
    2.5,
    cBawah.map(v => v * 0.85),
  );
  ringFlat(
    sA0,
    sB0,
    -6,
    -0.2,
    4.74,
    cBawah.map(v => v * 0.26),
    -1,
    3,
    cBawah.map(v => v * 0.45),
  );
  wall(P, arc(E0, E1, -2.5, 3), 5.5, 9.9, { tv: GR, c: C('#3a3631'), ...teduh(5.5, 9.9, 0.8, 1, 0.4, 1) });
  ringFlat(E0 - 3, E1 + 3, -2.6, 2.02, 5.6, C('#c2bfb8'));
  ringFlat(
    E0 - 3,
    E1 + 3,
    -2.6,
    2.02,
    5.3,
    cBawah.map(v => v * 0.5),
    -1,
  );
  for (const t of [E0, E1]) {
    const a = pol(t, -2.6),
      b = pol(t, 1.5);
    for (const w of [
      [a, b],
      [b, a],
    ])
      wall(P, w, 5.5, 9.9, { tv: GR, c: abu(0.95), smooth: false, ...teduh(5.5, 9.9, 0.8, 1, 0.55, 0.9) });
  }
  // lantai dasar: teras rendah bertingkat putih, kaca gelap mundur, ambang kelabu di atasnya
  wall(B.pita, arc(-180, 180, -2.4, 3), 0.95, 3.6, {
    tu: 6.72,
    c: [0.8, 0.8, 0.8],
    ...teduh(0.95, 3.6, 0.8, 0.5, 0.6, 0.6),
  });
  wall(P, arc(-180, 180, -2.36, 3), 3.6, 4.74, { tv: GR, c: abu(0.72), ...teduh(3.6, 4.74, 1, 1, 0.5, 0.8) });
  wall(P, arc(-180, 180, 0.05, 3), 0, 0.13, { tv: GR, c: C('#4b4e52') });
  wall(P, arc(-180, 180, 0.07, 3), 0.13, 0.52, { tv: GR, c: abu(0.98), ...teduh(0.13, 0.52, 0.7, 0.12) });
  ringFlat(-180, 180, -0.3, 0.07, 0.52, abu(0.6), 1, 3, abu(0.95));
  wall(P, arc(-180, 180, -0.24, 3), 0.52, 0.6, { tv: GR, c: C('#3c3e40') });
  wall(P, arc(-180, 180, -0.2, 3), 0.6, 0.95, { tv: GR, c: abu(1.0) });
  ringFlat(-180, 180, -0.55, -0.2, 0.95, abu(1.0), 1, 3);
  ringFlat(-180, 180, -2.4, -0.55, 0.94, C('#55524e'), 1, 3, C('#8d8983'));
  for (const [a, b] of [
    [109.3, 126.8],
    [-126.8, -109.3],
  ]) {
    const td = teduh(0, 4.74, 0.62, 0.5, 0.55, 0.7);
    wall(B.gelang, arc(a, b, -0.08, 2), 0, 4.74, { tu: 9.1, ...RB, ...td });
    wall(P, arc(a, b, -0.03, 2), 0, 0.34, { tv: GR, c: C('#5b5f64') });
    for (const t of [a, b]) {
      const p = pol(t, -0.08),
        q = pol(t, -4);
      wall(B.gelang, t === b ? [p, q] : [q, p], 0, 4.74, { tu: 9.1, ...RB, smooth: false, ...td });
    }
  }
  for (const [x, z] of [100.5, 88, 141.5, 157, 172, -100.5, -88, -141.5, -157, -172, 68, 45, 22, 0, -22, -45, -68].map(
    t => pol(t, 0),
  )) {
    cyl(P, x, 0, 1.35, z, 0.56, C('#d4d4d0'), 16, true, teduh(0, 1.35, 0.6, 0.35));
    cyl(P, x, 1.35, 4.74, z, 0.62, cMerah, 18, false, teduh(1.35, 4.74, 1, 1, 0.5, 0.7));
  }
  // tangga samping kecil ke teras lantai dasar + dinding rendah putih
  {
    const A = [23.7, -60.0],
      D2 = [24.8, -54.3],
      u = [0.965, 0.26];
    for (let i = 0; i < 5; i++) {
      const y = i * 0.19,
        p = k => [
          [A[0] + u[0] * 0.33 * k, A[1] + u[1] * 0.33 * k],
          [D2[0] + u[0] * 0.33 * k, D2[1] + u[1] * 0.33 * k],
        ],
        [a, b] = p(i),
        [c, d] = p(i === 4 ? 9 : i + 1);
      face(
        P,
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [b[0], y + 0.19, b[1]],
          [a[0], y + 0.19, a[1]],
        ],
        C('#8f897f'),
        [-1, 0, 0],
      );
      face(
        P,
        [
          [a[0], y + 0.19, a[1]],
          [b[0], y + 0.19, b[1]],
          [d[0], y + 0.19, d[1]],
          [c[0], y + 0.19, c[1]],
        ],
        C('#c9c2b6'),
        [0, 1, 0],
      );
    }
    const r = Math.atan2(0.7, 3.1);
    box(P, 25.1, 0, -53.55, 3.3, 1.25, 0.3, r, abu(1.02), 'b', 0.75);
    box(P, 23.55, 0, -53.25, 0.5, 1.3, 0.9, r, abu(1.0), 'b', 0.75);
  }
  // kanopi cakram: beton krem berpelat, tepi lebih terang, garis jari-jari dari pangkal; tiga batang penahan
  {
    const n = 40,
      c = [22.4, -62.9],
      rr = (i, k) => [c[0] + 6.1 * k * Math.cos((i / n) * 2 * PI), c[1] + 6.4 * k * Math.sin((i / n) * 2 * PI)],
      q = Array.from({ length: n + 1 }, (_, i) => rr(i, 1)),
      ck = C('#777267'),
      cl = C('#8c867a');
    wall(P, q, 9.3, 9.65, { tv: GR, c: C('#a8a399') });
    poly(P, q.slice(0, n), 9.3, C('#b4b3ab'), -1);
    for (let i = 0; i < n; i++) {
      const [a, b] = [rr(i, 1), rr(i + 1, 1)],
        [d, e] = [rr(i, 0.925), rr(i + 1, 0.925)],
        k = R(0.95, 1.05);
      face(
        P,
        [
          [a[0], 9.65, a[1]],
          [b[0], 9.65, b[1]],
          [e[0], 9.65, e[1]],
          [d[0], 9.65, d[1]],
        ],
        cl,
        [0, 1, 0],
      );
      face(
        P,
        [
          [d[0], 9.65, d[1]],
          [e[0], 9.65, e[1]],
          [c[0], 9.65, c[1]],
          [c[0], 9.65, c[1]],
        ],
        ck.map(v => v * k),
        [0, 1, 0],
      );
    }
    for (let i = 0; i < 12; i++) {
      const t = PI * (0.52 + (0.96 * i) / 11),
        a = [c[0] + 4.5, c[1]],
        b = [c[0] + 5.6 * Math.cos(t), c[1] + 5.9 * Math.sin(t)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        x = (-(b[1] - a[1]) / l) * 0.035,
        z = ((b[0] - a[0]) / l) * 0.035;
      face(
        P,
        [
          [a[0] + x, 9.665, a[1] + z],
          [b[0] + x, 9.665, b[1] + z],
          [b[0] - x, 9.665, b[1] - z],
          [a[0] - x, 9.665, a[1] - z],
        ],
        C('#99938a'),
        [0, 1, 0],
      );
    }
    for (const [a, b] of [
      [
        [19, -59],
        [22.9, -59.2],
      ],
      [
        [18.4, -62.6],
        [22.2, -62.9],
      ],
      [
        [18.2, -66.2],
        [22.1, -66.7],
      ],
    ])
      beam(P, [a[0], 9.72, a[1]], [b[0], 11.1, b[1]], 0.2, abu(1.05));
  }

  // tangga lengkung, nama fakultas, dan rangka kanopi: lihat plaza.js

  // ================= PAGAR JARING, PEKARANGAN, BANGUNAN SEKITAR =================
  const jalur = (pts, st) => {
    const o = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / st));
      for (let k = 1; k <= n; k++) o.push([camp(a[0], b[0], k / n), camp(a[1], b[1], k / n)]);
    }
    return o;
  };
  const arahK = (p, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const X1 = (...p) => {
    const o = [];
    for (let i = 0; i < p.length; i += 2) o.push([p[i] / 32 - 22, p[i + 1] / 32 - 24]);
    return o;
  };
  const wr = (
      selatan
        ? [
            ...X1(1590, 325, 1530, 650),
            [24.45, 3.2],
            [23.35, 8.6],
            [22.7, 12.1],
            [21.9, 15.2],
            [21.35, 17.8],
            [20.65, 20.4],
            [19.9, 24],
            [19.3, 26.8],
            [18.62, 30.4],
            [17.9, 32.2],
            [16.7, 32.5],
            [16.16, 36.2],
            [15.59, 39.15],
            [15, 42.9],
            [14.5, 45.7],
            [13.4, 48.2],
          ]
        : [...X1(1590, 325, 1530, 650, 1480, 960, 1440, 1250, 1400, 1500, 1365, 1680, 1335, 1790), [21.4, 45]]
    ).map(p => [p[0] + 0.15, p[1]]),
    wb = [wr[0], [36.9, -14.5], [59.5, -19.3], [69.5, -21.8]];
  // jaring: lembar bergelombang, tepi atas melendut di antara tiang
  const jaring = (pts, h) => {
    const p = jalur(pts, 0.62),
      Z = [0, 0.5, 1],
      K = [];
    let s = 0;
    p.forEach((q, i) => {
      if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      const t = arahK(p, i),
        n = [t[1], -t[0]],
        f = (s / 2.5) % 1,
        H = h - 0.07 * Math.sin(f * PI) + (ambil(aW, s / 41, 0.3) - 0.5) * 0.16,
        d = k => (ambil(aW, s / 9, 0.1 + k * 0.2) - 0.5) * 0.2 * (k === 1 ? 1.5 : 0.6) - 0.04;
      K.push({ s, v: Z.map((z, k) => [q[0] + n[0] * d(k), 0.03 + z * H, q[1] + n[1] * d(k)]), n });
    });
    for (let i = 0; i < K.length - 1; i++)
      for (let j = 0; j < 2; j++) {
        const a = K[i],
          b = K[i + 1],
          P4 = [a.v[j], b.v[j], b.v[j + 1], a.v[j + 1]],
          n = norm(cross(vsub(P4[1], P4[0]), vsub(P4[3], P4[0]))),
          sg = n[0] * a.n[0] + n[2] * a.n[1] < 0 ? -1 : 1,
          kk = j ? 1 : 0.75;
        quad(
          B.jaring,
          P4,
          n.map(v => v * sg),
          [
            [a.s / 6, Z[j]],
            [b.s / 6, Z[j]],
            [b.s / 6, Z[j + 1]],
            [a.s / 6, Z[j + 1]],
          ],
          [[kk, kk, kk], [kk, kk, kk], W1, W1],
        );
      }
    for (let q = 0, i = 0; i < p.length; i++)
      if (K[i].s >= q) {
        q += 2.5;
        const n = K[i].n;
        box(P, p[i][0] - n[0] * 0.1, 0, p[i][1] - n[1] * 0.1, 0.07, h + R(-0.02, 0.1), 0.07, 0, C('#4c4038'), 'b');
      }
  };
  jaring(wr, 2.25);
  jaring(wb, 2.25);
  // tembok panel beton: satu petak lembar aneka per bentang
  const tembok = (pts, h, bent, c = W1, cp = C('#d2ccbe'), sel = 3, hp = 0.16) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(l / bent)),
        ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n,
          q = R(0.9, 1.08),
          x = camp(a[0], b[0], t),
          z = camp(a[1], b[1], t);
        boxA(
          sel,
          x,
          0,
          z,
          l / n,
          h,
          0.09,
          ry,
          c.map(v => v * q),
          'b',
          0.6,
        );
        box(P, camp(a[0], b[0], k / n), 0, camp(a[1], b[1], k / n), 0.2, h + hp, 0.2, ry, cp, 'b', 0.7);
      }
    }
  };
  tembok(
    [
      [86, -1.6],
      [54.2, 6.4],
      [30.4, 12.4],
      [25.2, 14],
    ],
    2.35,
    4.2,
    C('#d4cdc6'),
    C('#c4c0b6'),
  );
  tembok(
    selatan
      ? [
          [13.4, 48.4],
          [12.9, 50.4],
          [12.5, 61.1],
          [11.28, 65.9],
          [8.92, 74.2],
          [6.11, 86.3],
          [3.4, 102.4],
          [0.4, 118],
          [-4, 140],
          [-10, 165],
        ]
      : [
          [21.4, 45],
          [25.5, 75],
          [30, 105],
          [34, 135],
          [38, 165],
        ],
    2.3,
    4,
    C('#d9cfc4'),
  );
  tembok(
    [
      [84, -127],
      [24.3, -115],
      [-10.9, -108.5],
      [-24, -106],
    ],
    1.95,
    3.6,
    C('#c9c2b8'),
    C('#b5b0a6'),
  );
  tembok(
    [
      [24.3, -115],
      [22.1, -147],
      [19.5, -190],
      [14.6, -224],
      [7, -286],
    ],
    1.95,
    4.2,
    C('#c4beb4'),
    C('#b0aba2'),
  );
  tembok(
    [
      [8, -284],
      [-60, -282],
      [-104, -276],
    ],
    1.1,
    6,
    C('#a8a296'),
    C('#9a958a'),
  );
  {
    const p = wb.map(q => [q[0] + 0.1, q[1] + 0.42]);
    tembok(p, 1.75, 3.1, C('#c0a89c'), C('#dcdad4'), 2, 0.55);
  } // sisi pekarangan: seng cokelat bertiang putih
  box(P, -14.4, 0, 31.2, 17, 0.5, 0.2, -0.01, cBeton, 'b');

  // gudang papan tinggi di balik pagar (hasil triangulasi dua rekaman): 2,7 x 8,5 m, atap miring 6,0 -> 5,2 m
  {
    const c = [27.65, -3.3],
      r = -0.15,
      cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, y, e) => [c[0] + a * cs + e * sn, y, c[1] - a * sn + e * cs],
      w = 1.35,
      d = 4.25,
      H = e => 5.6 - (e / d) * 0.4,
      s0 = sA(0),
      dr = (a, e) => [a * cs + e * sn, 0, -a * sn + e * cs];
    const sisi = (A, E, N, n) => {
      for (let i = 0; i < n; i++) {
        const p = i / n,
          q = (i + 1) / n,
          a0 = camp(A[0], E[0], p),
          e0 = camp(A[1], E[1], p),
          a1 = camp(A[0], E[0], q),
          e1 = camp(A[1], E[1], q),
          t = R(0.94, 1.04),
          k = [0.93, 0.87, 0.82].map(v => v * t),
          b = k.map(v => v * 0.62);
        quad(
          B.aneka,
          [f(a0, 0, e0), f(a1, 0, e1), f(a1, H(e1), e1), f(a0, H(e0), e0)],
          N,
          [s0(0, 0), s0(1, 0), s0(1, 1), s0(0, 1)],
          [b, b, k, k],
        );
      }
    };
    sisi([-w, -d], [-w, d], dr(-1, 0), 3);
    sisi([w, d], [w, -d], dr(1, 0), 3);
    sisi([w, -d], [-w, -d], dr(0, -1), 1);
    sisi([-w, d], [w, d], dr(0, 1), 1);
    const o = 0.42,
      t = [
        f(-w - o, H(-d - o) + 0.06, -d - o),
        f(w + o, H(-d - o) + 0.06, -d - o),
        f(w + o, H(d + o) + 0.06, d + o),
        f(-w - o, H(d + o) + 0.06, d + o),
      ],
      s1a = sA(1);
    quad(B.aneka, t, norm([0, 1, 0.09]), [s1a(0, 0), s1a(1, 0), s1a(1, 1), s1a(0, 1)], C('#ffffff', 1.12));
    face(
      P,
      t.map(v => [v[0], v[1] - 0.06, v[2]]),
      C('#5b5650'),
      [0, -1, 0],
    );
    for (let i = 0; i < 4; i++) {
      const a = t[i],
        b = t[(i + 1) % 4];
      face(P, [a, b, [b[0], b[1] - 0.07, b[2]], [a[0], a[1] - 0.07, a[2]]], C('#8d8a84'), [
        (a[0] + b[0]) / 2 - c[0],
        0,
        (a[2] + b[2]) / 2 - c[1],
      ]);
    }
    for (const [e, y] of [
      [-2.2, 3.55],
      [0.6, 3.3],
    ]) {
      const p = f(-w - 0.012, y, e);
      box(P, p[0], y, p[2], 0.03, 0.26, 0.26, r, C('#0c0c0c'), 'b');
    }
  }
  // gudang atap satu arah: hd = tinggi tepi x-, hb = tinggi tepi x+
  const GUDANG = [],
    shed = (x, z, w, d, hd, hb, r, cw, sel, ca = W1, buka = 0) => {
      GUDANG.push([x, z, w, d, hd, hb, r, buka, sel]);
      const cs = Math.cos(r),
        sn = Math.sin(r),
        f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
        o = 0.32,
        A = w / 2 + o,
        D = d / 2 + o,
        hh = Math.min(hd, hb) - 0.06,
        u = sA(sel),
        n = Math.max(1, Math.round(d / 4.2));
      if (buka) {
        box(P, x, 0.02, z, w - 0.3, hh - 0.1, d - 0.3, r, C('#2a2724'), 'bt');
        for (const a of [-1, 1])
          for (let i = 0; i <= n; i++) {
            const p = f(a * (w / 2 - 0.1), 0, -d / 2 + (d * i) / n);
            box(P, p[0], 0, p[2], 0.1, a < 0 ? hd : hb, 0.1, r, C('#8a8278'), 'bt');
          }
      } else
        for (let i = 0; i < n; i++) {
          const p = f(0, 0, -d / 2 + (d * (i + 0.5)) / n);
          boxA(sel === 2 ? 0 : 4, p[0], 0, p[2], w, hh, d / n, r, cw, 'bt', 0.6);
        }
      for (let i = 0; i < n; i++) {
        const e0 = -D + (2 * D * i) / n,
          e1 = -D + (2 * D * (i + 1)) / n,
          q = [f(-A, hd, e0), f(A, hb, e0), f(A, hb, e1), f(-A, hd, e1)],
          k = R(0.9, 1.08);
        quad(
          B.aneka,
          q,
          norm([((hd - hb) / (2 * A)) * cs, 1, (-(hd - hb) / (2 * A)) * sn]),
          [u(0, 1), u(0, 0), u(1, 0), u(1, 1)],
          ca.map(v => v * k),
        );
        face(
          P,
          q.map(v => [v[0], v[1] - 0.05, v[2]]),
          C('#4a4844'),
          [0, -1, 0],
        );
      }
    };
  shed(26.0, 6.7, 3.1, 9, 2.75, 4.0, -0.236, C('#a39b90'), 1, C('#a7a7a4'), 1);
  shed(26.3, 1.15, 2.8, 1.5, 2.7, 2.9, -0.2, C('#c9c4ba'), 1, C('#ffffff'));
  shed(31, -9.2, 3.6, 2.2, 1.95, 1.75, -0.15, C('#9a9186'), 1, C('#f4f4f0'));
  // gudang di balik tembok timur pekarangan
  shed(24.2, 18.8, 5.4, 4.4, 2.6, 2.9, -0.05, C('#a89f92'), 1, C('#a8a5a0'));
  shed(23.3, 22.2, 5.2, 2.6, 2.6, 2.8, -0.08, C('#8f877b'), 2, C('#c9b8ae'));
  shed(21.9, 27.4, 5.2, 6, 2.6, 3, -0.12, C('#8f877b'), 2, C('#b98f7c'));
  seed = -178657990;
  shed(83.6, 30.2, 8.6, 15, 2.9, 2.5, 0.6, C('#9a9288'), 1, C('#d8d8d4'));
  shed(67.4, 32.6, 8, 15.6, 2.6, 3.0, 0.5, C('#8f877c'), 1, C('#b9b4ae'));
  shed(74.6, 37, 7.6, 15.6, 2.5, 2.9, 0.5, C('#8f877c'), 1, C('#ecebe6'));
  shed(96.4, 22, 9, 11, 3.4, 2.7, 0.3, C('#8a8076'), 2, C('#b08c88'));
  shed(19.5, 37.2, 4.8, 6.6, 2.5, 2.8, -0.12, C('#8f877b'), 2, C('#c4a090'));
  {
    // lembar seng dan terpal di sepanjang tembok: satu baris atap rendah aneka warna
    const wn = ['#9fc0a4', '#c9c8c2', '#d9dad6', '#b7b9b4', '#e2ddd0', '#c3cc9a', '#a7b9a8'];
    for (let i = 0; i < 7; i++) {
      const t = i / 7,
        x = camp(28.4, 37.4, t) + 0.6,
        z = camp(11.2, 9.6, t);
      boxA(1, x, 1.7 + R(-0.15, 0.2), z, 1.42, 0.05, 2.7, 0.18 + R(-0.05, 0.05), C(wn[i], R(0.85, 1.05)), '', 1);
      if (i % 2 === 0) box(P, x, 0, z + 0.9, 1.2, 1.6, 0.1, 0.2, C('#4a4038'), 'b');
    }
    box(P, 40, 1.5, 9.1, 3.3, 0.06, 2.1, 0.3, C('#2f4fa8'));
    box(P, 40, 0, 9.1, 2.6, 1.45, 1.4, 0.3, C('#3a352f'), 'b');
    box(P, 45.5, 0.1, 7.7, 3.2, 1.9, 0.08, 0.2, C('#4aa06a'), 'b');
  }
  {
    // atap genteng limas kecil di balik tembok
    const x = 30.4,
      z = 17.2,
      w = 4.1,
      d = 2.7,
      h = 2.7;
    boxA(4, x, 0, z, w * 2 - 0.8, h, d * 2 - 0.8, 0.22, C('#b9ad9c'), 'bt', 0.6);
    const cs = Math.cos(0.22),
      sn = Math.sin(0.22),
      f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
      q = [f(-w, h, -d), f(w, h, -d), f(w, h, d), f(-w, h, d)],
      a = f(-1.4, h + 1.4, 0),
      b = f(1.4, h + 1.4, 0),
      cg = C('#a55e40'),
      cg2 = C('#8a4a34');
    face(P, [q[0], q[1], b, a], cg, [0, 1, 0]);
    face(P, [q[2], q[3], a, b], cg2, [0, 1, 0]);
    face(P, [q[1], q[2], b, b], cg, [0, 1, 0]);
    face(P, [q[3], q[0], a, a], cg2, [0, 1, 0]);
  }
  // papan putih polos di atas pagar
  {
    const r = -0.14;
    for (const e of [-0.7, 0.7])
      box(P, 22.9 + e * Math.sin(r), 0, 12.5 + e * Math.cos(r), 0.07, 4.6, 0.07, r, C('#8d9092'), 'b');
    box(P, 22.9, 2.05, 12.5, 0.06, 2.65, 1.75, r, C('#eceeee'));
  }
  // puing: gundukan landai + pecahan
  {
    const gk = (x, z, r, h, c) => {
      const n = 11,
        rg = t =>
          Array.from({ length: n + 1 }, (_, i) => {
            const a = (i / n) * 2 * PI,
              k = 0.8 + 0.45 * ambil(aW, (i % n) / n, x * 0.13 + t);
            return [
              x + Math.cos(a) * r * t * k,
              t > 0.9 ? 0 : h * (1 - t * t) * (0.7 + 0.6 * ambil(aW, ((i % n) / n) * 0.5, z * 0.1 + t)),
              z + Math.sin(a) * r * t * k,
            ];
          }),
        A = [rg(1), rg(0.62), rg(0.28)],
        u = v => sA(7)(klem((v[0] - x) / r / 2.6 + 0.5), klem((v[2] - z) / r / 2.6 + 0.5));
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < n; i++) {
          const p = [A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i]];
          face(B.aneka, p, c, [0, 1, 0], p.map(u));
        }
      for (let i = 0; i < n; i++) {
        const p = [A[2][i], A[2][i + 1], [x, h * 1.05, z], [x, h * 1.05, z]];
        face(B.aneka, p, c, [0, 1, 0], p.map(u));
      }
    };
    for (const [x, z, r, h, c] of [
      [34.2, -8.8, 2.8, 0.9, '#f0e2d6'],
      [36.6, -6, 2, 0.9, '#ffffff'],
      [33.4, -5, 2.6, 0.7, '#ecdccf'],
      [35.4, -2.2, 2.4, 0.6, '#f4e8de'],
      [33, 0.4, 2.6, 0.8, '#eadacc'],
      [36.6, 0.8, 2.4, 0.7, '#f0e4da'],
      [39.6, 2.8, 2.6, 0.8, '#ecdfd4'],
      [35.6, 4, 2.4, 0.6, '#e4cdbd'],
      [41.6, 4.4, 2, 0.5, '#e8dcd2'],
    ])
      gk(x, z, r, h, C(c));
    for (let i = 0; i < 95; i++) {
      const t = rnd(),
        x = camp(32.6, 41, t * rnd()) + R(-1, 1),
        z = camp(-9.5, 5, rnd());
      boxA(
        rnd() < 0.5 ? 7 : 4,
        x,
        R(0, 0.35),
        z,
        R(0.2, 1.1),
        R(0.08, 0.35),
        R(0.2, 0.8),
        R(0, 3),
        C(rnd() < 0.5 ? '#f4efe8' : '#dcbfae', R(0.8, 1.05)),
        'b',
        0.8,
      );
    }
    for (let i = 0; i < 12; i++) {
      const z = R(-3, 3);
      beam(P, [R(33, 37), R(0.3, 0.9), z], [R(35, 42), R(0.1, 0.6), z + R(-3, 3)], 0.09, C('#cfc6ba'));
    }
  }
  // mobil parkir sederhana di pekarangan: badan + kabin + kaca + roda
  {
    const mobil = (x, z, r, c, l = 4.3, w = 1.72) => {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
          ck = C('#1c2226'),
          W = w / 2,
          S = l / 2,
          prof = [
            [-S, 0.32],
            [-S, 0.82],
            [-S + 0.15, 0.95],
            [-S * 0.55, 1.02],
            [-S * 0.16, 1.5],
            [S * 0.52, 1.52],
            [S * 0.88, 1.02],
            [S, 0.9],
            [S, 0.32],
          ],
          kc = [0, 0, 0, 1, 0, 1, 0, 0];
        for (let i = 0; i < prof.length - 1; i++) {
          const [e0, y0] = prof[i],
            [e1, y1] = prof[i + 1],
            t0 = y0 > 1.1 ? 0.8 : 1,
            t1 = y1 > 1.1 ? 0.8 : 1;
          face(P, [f(-W * t0, y0, e0), f(W * t0, y0, e0), f(W * t1, y1, e1), f(-W * t1, y1, e1)], kc[i] ? ck : c, [
            ((e0 + e1) / 2) * sn,
            (y0 + y1) / 2 - 0.5,
            ((e0 + e1) / 2) * cs,
          ]);
        }
        for (const s of [-1, 1]) {
          face(P, [f(s * W, 0.3, -S), f(s * W, 0.3, S), f(s * W, 0.95, S), f(s * W, 0.95, -S)], c, [
            s * cs,
            0,
            -s * sn,
          ]);
          face(
            P,
            [
              f(s * W, 0.95, -S * 0.6),
              f(s * W, 0.95, S * 0.9),
              f(s * W * 0.8, 1.5, S * 0.5),
              f(s * W * 0.8, 1.5, -S * 0.18),
            ],
            ck,
            [s * cs, 0.3, -s * sn],
          );
          for (const e of [-S * 0.62, S * 0.6]) {
            const p = f(s * W, 0, e);
            cylX(p, r, 0.31, s);
          }
        }
      },
      cylX = (p, r, rr, s) => {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          pt = Array.from({ length: 9 }, (_, i) => {
            const a = (i / 8) * 2 * PI,
              y = 0.31 + Math.sin(a) * rr,
              e = Math.cos(a) * rr;
            return [p[0] + e * sn + s * 0.02 * cs, y, p[2] + e * cs - s * 0.02 * sn];
          });
        for (let i = 0; i < 8; i += 2)
          face(
            P,
            [[p[0] + s * 0.02 * cs, 0.31, p[2] - s * 0.02 * sn], pt[i], pt[i + 1], pt[i + 2] || pt[0]],
            C('#15151a'),
            [s * cs, 0, -s * sn],
          );
      };
    const n0 = P.p?.length;
    mobil(51.4, -2.6, 0.3, C('#b9c0c4'));
    for (const s of [0]) {
      const c = C('#b4bcc0');
      box(P, 51.4, 0.95, -2.5, 1.5, 0.55, 2.6, 0.3, c, 'b');
    }
    if (!KENDARAAN) for (let i = n0; i < P.p.length; i++) P.p[i] = P.p[n0 + (i % 3)];
    // tumpukan bambu, papan pembatas, tembok rendah
    for (const [x, z, w, h, d, r] of [
      [54.6, -11.6, 3, 1.1, 6, 0.5],
      [56.4, -13.4, 2.4, 0.7, 4.6, 0.4],
    ])
      boxA(6, x, 0, z, w, h, d, r, W1, 'b', 0.7);
    tembok(
      [
        [50.4, -16.6],
        [52.1, -7.6],
        [53.5, -0.6],
      ],
      1.15,
      2.6,
      C('#c8c2b8'),
      C('#a8a298'),
      4,
      0,
    );
    for (const [a, b] of [
      [
        [37.9, -12.6],
        [39.9, -6],
      ],
      [
        [39.9, -6],
        [41.8, 0],
      ],
    ])
      beam(P, [a[0], 0.5, a[1]], [b[0], 0.5, b[1]], 0.08, C('#a48a6c'), 0.7);
  }

  // tiga gedung di timur laut dan motor di parkiran motor: lihat timur.js
  seed = -559889081;

  // pos jaga segi enam: alas marun, dinding krem, tiang marun, kaca gelap berkusen putih, lisplang tinggi, atap putih kusam
  {
    const x = 1.2,
      z = 27.9,
      hex = (r, a0 = PI / 6) =>
        Array.from({ length: 7 }, (_, i) => [x + r * Math.cos(a0 + (i * PI) / 3), z + r * Math.sin(a0 + (i * PI) / 3)]),
      W6 = (r, a, b, c, o = {}) => wall(P, hex(r), a, b, { smooth: false, tv: GR, c, ...o }),
      cap = (r, y, c, up = 1) => poly(P, hex(r).slice(0, 6), y, c, up),
      kr = C('#b7a07c'),
      kr2 = C('#c3ae8b');
    W6(3.05, 0, 0.22, C('#7c1a26'));
    cap(3.05, 0.22, C('#93504c'));
    W6(1.92, 0.22, 1.22, kr, teduh(0.22, 1.22, 0.6, 0.25));
    W6(1.98, 1.18, 1.25, abu(1));
    cap(1.98, 1.25, abu(0.95));
    wall(B.pita, hex(1.82), 1.24, 2.42, { tu: 5.46, smooth: false, ...teduh(1.24, 2.42, 0.9, 0.2, 0.5, 0.4) });
    W6(1.92, 2.42, 3.14, kr2, teduh(2.42, 3.14, 1, 1, 0.55, 0.3));
    for (const p of hex(1.93).slice(0, 6)) box(P, p[0], 0.22, p[1], 0.19, 2.92, 0.19, 0, C('#8a1a28'), 'bt', 0.8);
    W6(2.32, 2.44, 2.5, abu(1.02));
    cap(2.32, 2.5, abu(1.0));
    cap(2.32, 2.44, C('#8d8a82', 0.7), -1); // tudung putih tipis di atas jendela
    W6(2.72, 3.14, 3.27, C('#c4baa2'));
    cap(2.72, 3.14, C('#8d897c', 0.7), -1);
    const a = hex(2.72),
      b = hex(1.0);
    for (let i = 0; i < 6; i++)
      face(
        P,
        [
          [a[i][0], 3.27, a[i][1]],
          [a[i + 1][0], 3.27, a[i + 1][1]],
          [b[i + 1][0], 3.52, b[i + 1][1]],
          [b[i][0], 3.52, b[i][1]],
        ],
        C('#c9c0aa', [1, 0.97, 1.02, 0.98, 1.01, 0.96][i]),
        [0, 1, 0],
      );
    W6(1.0, 3.5, 3.66, C('#b5ac96'));
    cap(1.0, 3.66, C('#cdc5b0'));
    {
      const h = hex(1.96),
        o = hex(2.34);
      for (const i of [2, 3, 4]) {
        const m = (p, q, t) => [camp(p[0], q[0], t), camp(p[1], q[1], t)],
          p0 = m(h[i], h[i + 1], 0.14),
          p1 = m(h[i], h[i + 1], 0.86),
          q0 = m(o[i], o[i + 1], 0.14),
          q1 = m(o[i], o[i + 1], 0.86);
        face(
          P,
          [
            [p0[0], 1.27, p0[1]],
            [p1[0], 1.27, p1[1]],
            [q1[0], 1.08, q1[1]],
            [q0[0], 1.08, q0[1]],
          ],
          abu(1.05),
          [0, 1, 0],
        );
        face(
          P,
          [
            [p0[0], 1.24, p0[1]],
            [p1[0], 1.24, p1[1]],
            [q1[0], 1.05, q1[1]],
            [q0[0], 1.05, q0[1]],
          ],
          abu(0.5),
          [0, -1, 0],
        );
      }
    } // papan lipat putih di bawah jendela
    {
      const p = hex(2.35),
        q = [(p[3][0] + p[4][0]) / 2, (p[3][1] + p[4][1]) / 2],
        r = PI / 3;
      box(P, q[0], 0.6, q[1], 1.3, 0.06, 0.34, r - (PI / 6) * 3, C('#6b4a34'));
      for (const e of [-0.5, 0.5])
        box(
          P,
          q[0] + e * Math.cos(r - PI / 2),
          0.22,
          q[1] - e * Math.sin(r - PI / 2),
          0.07,
          0.4,
          0.3,
          r - PI / 2,
          C('#5a3e2c'),
          'b',
        );
    }
  }
  // gedung rendah panjang: dinding krem bersekat tiang, sedikit jendela kisi, lisplang merah muda pudar, atap dak lapuk
  {
    const r = 0.04,
      x = -19.3,
      z = 35.6,
      cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, e) => [x + a * cs + e * sn, z - a * sn + e * cs],
      kr = C('#c6c0b0'),
      td = teduh(0, 3.75, 0.66, 0.6, 0.52, 0.45),
      k4 = (h, w) => [f(-w, -h), f(-w, h), f(w, h), f(w, -h), f(-w, -h)];
    wall(P, k4(3.7, 11.8), 0, 3.75, { smooth: false, inv: -1, tv: GR, c: kr, ...td });
    wall(P, k4(3.72, 11.82), 0, 0.34, { smooth: false, inv: -1, tv: GR, c: C('#80735c'), ...teduh(0, 0.34, 0.7, 0.2) });
    wall(P, k4(4.15, 12.25), 3.75, 4.02, { smooth: false, inv: -1, tv: GR, c: C('#a89f90') });
    {
      const o = k4(4.15, 12.25),
        i4 = k4(3.7, 11.8);
      for (let i = 0; i < 4; i++)
        face(
          P,
          [
            [o[i][0], 3.75, o[i][1]],
            [o[i + 1][0], 3.75, o[i + 1][1]],
            [i4[i + 1][0], 3.75, i4[i + 1][1]],
            [i4[i][0], 3.75, i4[i][1]],
          ],
          C('#6d5a50', 0.7),
          [0, -1, 0],
        );
    }
    for (let i = 0; i < 3; i++) {
      const p = f(-8.17 + i * 8.17, 0);
      boxA(5, p[0], 3.96, p[1], 8.17, 0.07, 8.3, r, C('#e9e8e2', R(0.96, 1.05)), 'b', 1);
    }
    for (let i = 0; i <= 9; i++)
      for (const e of [-1, 1]) {
        const p = f(-11.65 + i * 2.59, e * 3.76);
        box(
          P,
          p[0],
          0,
          p[1],
          0.26,
          3.75,
          0.12,
          r,
          kr.map(v => v * 1.06),
          'b',
          0.7,
        );
      }
    for (const [a, e] of [
      [-5.6, -1],
      [7.3, -1],
      [1.5, 1],
    ]) {
      const p = f(a, e * 3.84);
      box(P, p[0], 0, p[1], 0.09, 3.75, 0.09, r, C('#c9bb9d'), 'b', 0.8);
    }
    const jk = (a, e, w = 1.75, y = 2.1, h = 0.92) => {
      const p = f(a, e * 3.72);
      box(P, p[0], y - 0.07, p[1], w + 0.16, h + 0.14, 0.1, r, C('#c2b291'), 'b');
      box(P, p[0], y, p[1], w, h, 0.13, r, C('#3b3a36'), 'b');
      for (let j = 0; j < 7; j++) {
        const q = f(a, e * 3.8);
        box(P, q[0], y + 0.03 + (j * h) / 7, q[1], w - 0.06, 0.05, 0.06, r, C('#8d877a'), 'b');
      }
    };
    for (const [a, e] of [
      [3.3, -1],
      [-9.0, -1],
    ])
      jk(a, e);
    for (const [a, e] of [
      [6.2, 1],
      [-1.6, 1],
      [-6.8, 1],
    ])
      jk(a, e, 2.1, 2.86, 0.5);
    for (const [a, e] of [
      [-3.9, 1],
      [-11, 1],
    ]) {
      const p = f(a, e * 3.75);
      box(P, p[0], 0.06, p[1], 1.0, 2.1, 0.08, r, C('#5b4636'), 'b');
    }
    const w = f(-15.4, 0.4);
    shed(w[0], w[1], 6, 6, 2.9, 3.2, r, C('#b8a78a'), 2, C('#c4a496'));
    const e = f(14.7, 2.2);
    for (const a of [-2.2, 2.2])
      for (const b of [-2.4, 2.4]) box(P, e[0] + a, 0, e[1] + b, 0.1, 2.9, 0.1, 0, C('#c4c4c0'), 'bt');
    box(P, e[0], 2.9, e[1], 5.2, 0.14, 5.6, r, C('#eceded'));
  }
  shed(-35.4, 43.6, 18, 5.6, 2.7, 3, 0.04, C('#a08c78'), 2, C('#c08c7a'));
  {
    for (let i = 0; i < 5; i++) box(P, -59.6 + i * 1.95, 0.02, 26.4, 0.32, 0.42, 5.2, 0.05, C('#d8d5cd'), 'b');
    box(P, -55.8, 0.02, 23.9, 8.4, 0.5, 0.3, 0.05, C('#d8d5cd'), 'b');
    box(P, -55.8, 0.02, 28.9, 8.4, 0.5, 0.3, 0.05, C('#d8d5cd'), 'b');
    box(P, -55.8, 0.02, 26.4, 7.8, 0.05, 4.8, 0.05, C('#2c2b26'), 'b');
  }
  seed = -2022960312;
  // gedung utilitas barat: lihat plaza.js
  seed = -958688863;

  // ================= ASRAMA: satu geometri dipakai delapan kali, satu lembar tekstur untuk muka gedung =================
  // petak lembar (piksel di 1024 x 512); muka gedung 12,6 m = 512 px
  const SR = {
    teluk: [0, 0, 100, 512],
    lajur: [104, 0, 212, 512],
    blok: [216, 0, 516, 512],
    samping: [520, 0, 560, 512],
    putih: [564, 0, 764, 250],
    abu: [564, 254, 764, 374],
    merah: [768, 0, 832, 512],
    kisi: [836, 0, 884, 512],
    pintu: [888, 0, 1024, 128],
    beton: [888, 132, 1024, 260],
    seng: [888, 264, 1024, 384],
    gelap: [888, 388, 948, 448],
    bersih: [952, 388, 1020, 448],
    dak: [564, 378, 764, 512],
    terakota: [888, 452, 1020, 512],
  };
  const tAsrama = cv(
    1024,
    512,
    g => {
      g.fillStyle = '#b9b6b2';
      g.fillRect(0, 0, 1024, 512);
      const fl = (3.12 / 12.6) * 512,
        di = (n, f) => {
          const s = SR[n],
            w = s[2] - s[0],
            h = s[3] - s[1];
          g.save();
          g.beginPath();
          g.rect(s[0] - 2, s[1] - 2, w + 4, h + 4);
          g.clip();
          g.translate(s[0], s[1]);
          f(w, h);
          g.restore();
        };
      const dasar = (w, h, dua = 1) => {
        g.fillStyle = '#f2f3f3';
        g.fillRect(-2, -2, w + 4, h + 4);
        if (dua) {
          g.fillStyle = '#84888b';
          g.fillRect(-2, h - (3 / 12.6) * 512, w + 4, 999);
          g.fillStyle = 'rgba(40,42,44,.5)';
          g.fillRect(-2, h - (3 / 12.6) * 512, w + 4, 1.5);
        }
        tabur(g, w, h, kA, 256, 256, 0.2);
        tabur(g, w, h, kV, 128, 512, 0.16);
        for (let i = 0; i < w * 0.5; i++)
          luntur(
            g,
            rnd() * w,
            rnd() * h * 0.85,
            R(1, 5),
            R(12, 90),
            R(0.03, 0.12),
            rnd() < 0.3 ? '104,92,76' : '66,68,72',
          );
      };
      // jendela: bayangan tudung di atas, kaca gelap, kusen aluminium, kadang bertirai
      const jen = (cx, yb, W, H) => {
        const x = cx - W / 2,
          y = yb - H;
        g.fillStyle = 'rgba(40,40,42,.30)';
        g.fillRect(x - 4, y - 5, W + 8, H + 6);
        const q = g.createLinearGradient(0, y, 0, yb);
        q.addColorStop(0, '#0f1214');
        q.addColorStop(0.4, '#20262a');
        q.addColorStop(1, '#343c40');
        g.fillStyle = q;
        g.fillRect(x, y, W, H);
        if (rnd() < 0.5) {
          g.fillStyle = `rgba(${
            [
              [150, 142, 122],
              [110, 122, 130],
              [160, 140, 128],
            ][(rnd() * 3) | 0]
          },${R(0.25, 0.55)})`;
          const s = rnd() < 0.5;
          g.fillRect(s ? x + 2 : cx, y + 6, W / 2 - 2, H - 8);
        }
        g.strokeStyle = '#b4b4b0';
        g.lineWidth = 2;
        g.strokeRect(x, y, W, H);
        g.fillStyle = '#b4b4b0';
        g.fillRect(cx - 0.9, y, 1.8, H);
        g.fillRect(x, y + H * 0.26, W, 1.4);
        g.fillStyle = 'rgba(255,255,255,.5)';
        g.fillRect(x - 4, yb, W + 8, 2.4);
        for (let i = 0; i < 3; i++) luntur(g, x + rnd() * W, yb + 3, R(2, 6), R(14, 44), R(0.08, 0.22));
      };
      di('teluk', (w, h) => {
        dasar(w, h);
        for (let k = 0; k < 4; k++) jen(w * 0.5, h - k * fl - 38, 42, 52);
      });
      di('lajur', (w, h) => {
        dasar(w, h);
        for (let k = 0; k < 4; k++) jen(w * 0.5, h - k * fl - 38, 44, 52);
      });
      di('blok', (w, h) => {
        dasar(w, h);
        for (let k = 0; k < 4; k++)
          for (const x of [0.27, 0.73]) {
            jen(w * x - 28, h - k * fl - 36, 54, 54);
            jen(w * x + 28, h - k * fl - 36, 54, 54);
          }
      });
      di('samping', (w, h) => dasar(w, h));
      di('putih', (w, h) => dasar(w, h, 0));
      di('abu', (w, h) => {
        g.fillStyle = '#84888b';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 256, 256, 0.4);
        for (let i = 0; i < 60; i++) luntur(g, rnd() * w, 0, R(2, 7), R(10, 90), R(0.05, 0.16));
      });
      di('merah', (w, h) => {
        g.fillStyle = '#761b2a';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 256, 256, 0.22);
        tabur(g, w, h, kV, 128, 512, 0.16);
        for (let i = 0; i < 40; i++) luntur(g, rnd() * w, rnd() * h, R(2, 8), R(20, 120), R(0.05, 0.2), '40,6,12');
      });
      di('kisi', (w, h) => {
        g.fillStyle = '#7c4440';
        g.fillRect(-2, -2, w + 4, h + 4);
        for (let y = 0; y < h; y += 14) {
          g.fillStyle = 'rgba(36,14,12,.60)';
          g.fillRect(-2, y, w + 4, 6);
          g.fillStyle = 'rgba(255,214,196,.16)';
          g.fillRect(-2, y + 7, w + 4, 3);
        }
        tabur(g, w, h, kA, 256, 256, 0.4);
      });
      di('pintu', (w, h) => {
        g.fillStyle = '#94202d';
        g.fillRect(-2, -2, w + 4, h + 4);
        g.fillStyle = '#d9d8d4';
        g.fillRect(w * 0.22, h * 0.22, w * 0.56, h);
        g.fillStyle = '#14181b';
        g.fillRect(w * 0.28, h * 0.28, w * 0.2, h * 0.72);
        g.fillStyle = '#262d31';
        g.fillRect(w * 0.51, h * 0.28, w * 0.21, h * 0.42);
        g.fillStyle = '#6d6c68';
        g.fillRect(w * 0.51, h * 0.72, w * 0.21, h * 0.28);
      });
      di('beton', (w, h) => {
        g.fillStyle = '#a9a59c';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 128, 128, 0.34);
        tabur(g, w, h, kH, 128, 128, 0.3);
        for (let i = 1; i < 4; i++) {
          g.fillStyle = 'rgba(60,58,54,.4)';
          g.fillRect((i * w) / 4, -2, 1.2, h + 4);
        }
      });
      di('seng', (w, h) => {
        g.fillStyle = '#7b5d55';
        g.fillRect(-2, -2, w + 4, h + 4);
        for (let x = 0; x < w; x += 5) {
          g.fillStyle = 'rgba(30,16,14,.4)';
          g.fillRect(x, -2, 2, h + 4);
        }
        tabur(g, w, h, kA, 256, 256, 0.5);
      });
      di('gelap', (w, h) => {
        g.fillStyle = '#23282d';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 64, 64, 0.4);
      });
      di('bersih', (w, h) => {
        g.fillStyle = '#e9e9e7';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 128, 128, 0.25);
      });
      di('terakota', (w, h) => {
        g.fillStyle = '#7c4a42';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 128, 128, 0.4);
      });
      di('dak', (w, h) => {
        g.fillStyle = '#eceae6';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 256, 256, 0.7);
        for (let i = 0; i < 40; i++) {
          g.fillStyle = `rgba(120,108,96,${R(0.05, 0.25)})`;
          g.beginPath();
          g.ellipse(rnd() * w, rnd() * h, R(3, 22), R(2, 9), R(0, 3), 0, 7);
          g.fill();
        }
      });
    },
    { ulang: false, q: HP ? QT : 2 },
  );
  // genteng metal merah muda berdebu: 12 m sepanjang bubungan x 10 m kemiringan (9 lajur)
  const tAtap = cv(1024, 512, (g, w, h) => {
    const ny = 9,
      b = h / ny;
    for (let j = 0; j < ny; j++) {
      let x = R(-60, 0);
      while (x < w) {
        const L = R(50, 230),
          k = R(0.93, 1.05),
          m = j / ny;
        g.fillStyle = css((176 - 14 * m) * k, (143 - 15 * m) * k, (135 - 15 * m) * k);
        g.fillRect(x, j * b, L + 1, b + 1);
        x += L;
      }
    }
    for (let i = 0; i < 7; i++) {
      const j = (rnd() * ny) | 0,
        x = rnd() * w,
        L = R(14, 60);
      g.fillStyle = `rgba(${rnd() < 0.6 ? '132,84,68' : '122,92,84'},${R(0.25, 0.6)})`;
      g.fillRect(x, j * b, L, b);
      g.fillRect(x - w, j * b, L, b);
    }
    for (let i = 0; i < 2; i++) {
      const x0 = R(60, w - 260),
        L = R(110, 200);
      for (let j = ny - 3; j < ny - (i ? 1 : 0); j++)
        for (let x = 0; x < L; x += 9.14) {
          const e = Math.min(x, L - x) / 30 + 0.35;
          if (rnd() > e * 0.9) continue;
          g.fillStyle = `rgba(${rnd() < 0.7 ? '136,86,70' : '112,64,50'},${R(0.45, 0.85)})`;
          g.fillRect(x0 + x, j * b + (rnd() < 0.3 ? b * 0.4 : 0), 9.2, b * (rnd() < 0.3 ? 0.6 : 1));
        }
    }
    tabur(g, w, h, kA, 512, 512, 0.2);
    tabur(g, w, h, kH, 256, 256, 0.14);
  });
  const uR = (n, u, v) => {
      const s = SR[n];
      return [(s[0] + 1 + u * (s[2] - s[0] - 2)) / 1024, 1 - (s[3] - 1 - v * (s[3] - s[1] - 2)) / 512];
    },
    sR = n => (u, v) => uR(n, u, v);
  const D = { p: mk(), r: mk() };
  {
    const q = D.p,
      w = 7.45,
      L = 24,
      M = 5.4,
      EV = 12.6,
      RG = 16.9,
      PP = 6.2,
      mj = 0.95,
      ov = 1.25,
      kS = (RG - EV) / w,
      yR = x => RG - kS * Math.abs(x);
    const pl = (P4, N, n, su = [0, 0, 1, 1], c = W1) =>
        quad(q, P4, N, [uR(n, su[0], su[1]), uR(n, su[2], su[1]), uR(n, su[2], su[3]), uR(n, su[0], su[3])], c),
      bx = (n, x, y, z, a, b, d, c = W1, sk = 'b', kb = 1) => box(q, x, y, z, a, b, d, 0, c, sk, kb, sR(n)),
      kk = v => [v, v, v];
    // dinding tegak dari A ke B (denah), baris terang: kaki gelap, bawah tritisan gelap
    const tg = (
      A,
      Bq,
      N,
      n,
      y0 = 0,
      y1 = EV,
      R0 = [
        [0, 0.6],
        [1.1, 1],
        [10.9, 1],
        [12.6, 0.52],
      ],
      u0 = 0,
      u1 = 1,
    ) => {
      for (let i = 0; i < R0.length - 1; i++) {
        const a = Math.max(y0, R0[i][0]),
          b = Math.min(y1, R0[i + 1][0]);
        if (b <= a) continue;
        pl(
          [
            [A[0], a, A[1]],
            [Bq[0], a, Bq[1]],
            [Bq[0], b, Bq[1]],
            [A[0], b, A[1]],
          ],
          N,
          n,
          [u0, a / 12.6, u1, b / 12.6],
          [kk(R0[i][1]), kk(R0[i][1]), kk(R0[i + 1][1]), kk(R0[i + 1][1])],
        );
      }
    };
    // sumbu memanjang z, puncak atap di x=0; blok tengah |z|<M; tiap 6,2 m: teluk menonjol, sirip kisi cokelat, lajur jendela, sirip merah
    for (const s of [-1, 1])
      for (const h of [-1, 1]) {
        const X = s * w,
          X2 = s * (w + mj);
        for (let i = 0; i < 3; i++) {
          const z = a => h * (M + PP * i + a);
          tg([X2, z(0.1)], [X2, z(2.5)], [s, 0, 0], 'teluk');
          for (const [a, n] of [
            [0.1, -h],
            [2.5, h],
          ])
            tg([X, z(a)], [X2, z(a)], [0, 0, n], 'samping', 0, EV, [
              [0, 0.5],
              [2, 0.82],
              [10.9, 0.86],
              [12.6, 0.5],
            ]);
          pl(
            [
              [X, EV, z(0.1)],
              [X2, EV, z(0.1)],
              [X2, EV, z(2.5)],
              [X, EV, z(2.5)],
            ],
            [0, 1, 0],
            'bersih',
          );
          tg(
            [X, z(2.5)],
            [X, z(6.2)],
            [s, 0, 0],
            'lajur',
            0,
            EV,
            [
              [0, 0.5],
              [1.4, 0.84],
              [10.6, 0.84],
              [12.4, 0.42],
            ],
            -0.18,
            1.19,
          );
          for (let k = 0; k < 4; k++)
            bx('kisi', s * (w + 0.56), k * 3.12 + (k ? 0.3 : 0.95), z(2.8), 1.12, k ? 2.42 : 1.77, 0.13, W1, 'b');
          bx('merah', s * (w + 0.16), 0.75, z(5.92), 0.34, yR(w + 0.3) - 0.85, 0.34, W1, 'b');
          for (let k = 0; k < 4; k++) {
            const y = k * 3.12 + 2.28;
            bx('bersih', s * (w + mj + 0.38), y, z(1.3), 0.78, 0.13, 1.18, kk(0.97), '');
            bx('bersih', s * (w + 0.42), y, z(4.35), 0.84, 0.13, 1.24, kk(0.95), '');
            if ((i * 3 + k * 5 + (h > 0)) % 4 === 1)
              bx('bersih', s * (w + 0.3), k * 3.12 + 0.35, z(5.05), 0.4, 0.62, 0.8, kk(0.8), 'b');
          }
        }
      }
    // blok tengah: mahkota merah marun, tudung lebar putih, sirip merah
    const bw = w + 0.55,
      tp = 15.1;
    for (const s of [-1, 1]) {
      tg([s * bw, -3.95], [s * bw, 3.95], [s, 0, 0], 'blok', 0, 12.5, [
        [0, 0.6],
        [1.1, 0.95],
        [11, 0.95],
        [12.6, 0.55],
      ]);
      for (const h of [-1, 1]) {
        tg([s * bw, h * 3.95], [s * bw, h * M], [s, 0, 0], 'samping', 0, 12.5);
        bx('merah', s * (bw + 0.22), 0.75, h * 4.05, 0.46, 11.7, 0.3);
        for (let k = 0; k < 4; k++)
          bx('bersih', s * (bw + 0.48), k * 3.12 + 2.42, h * 1.94, 0.96, 0.2, 3.6, kk(0.98), '');
      }
      pl(
        [
          [s * (bw + 0.06), 12.4, -M],
          [s * (bw + 0.06), 12.4, M],
          [s * (bw + 0.06), tp, M],
          [s * (bw + 0.06), tp, -M],
        ],
        [s, 0, 0],
        'merah',
        [0, 0.1, 1, 0.32],
      );
      face(
        q,
        [
          [s * (bw + 0.06), 12.4, -M],
          [s * (bw + 0.06), 12.4, M],
          [s * (bw - 0.3), 12.4, M],
          [s * (bw - 0.3), 12.4, -M],
        ],
        C('#5a1420'),
        [0, -1, 0],
        [0, 1, 2, 3].map(() => uR('bersih', 0.5, 0.5)),
      );
      pl(
        [
          [-bw, EV - 1.6, s * M],
          [bw, EV - 1.6, s * M],
          [bw, tp, s * M],
          [-bw, tp, s * M],
        ],
        [0, 0, s],
        'merah',
        [0, 0.5, 1, 0.8],
      );
      pl(
        [
          [-bw, 13.7, s * (M - 0.25)],
          [bw, 13.7, s * (M - 0.25)],
          [bw, tp, s * (M - 0.25)],
          [-bw, tp, s * (M - 0.25)],
        ],
        [0, 0, -s],
        'putih',
        [0, 0.1, 1, 0.3],
      );
      pl(
        [
          [s * (bw - 0.25), 13.7, -M],
          [s * (bw - 0.25), 13.7, M],
          [s * (bw - 0.25), tp, M],
          [s * (bw - 0.25), tp, -M],
        ],
        [-s, 0, 0],
        'putih',
        [0, 0.1, 1, 0.3],
      );
      bx('bersih', 0, tp, s * M, 2 * bw + 0.3, 0.2, 0.46);
      bx('bersih', s * bw, tp, 0, 0.46, 0.2, 2 * M);
    }
    pl(
      [
        [-bw, 13.7, -M],
        [bw, 13.7, -M],
        [bw, 13.7, M],
        [-bw, 13.7, M],
      ],
      [0, 1, 0],
      'seng',
    );
    bx('dak', 3.5, 13.7, 0, 7.2, 1.62, 4.9, W1, 'b');
    for (const [x, z] of [
      [-3, -0.9],
      [-5.4, -0.9],
      [-4.2, 1.2],
    ]) {
      const o0 = q.u.length / 2;
      cyl(q, x, 13.7, 15.2, z, 0.92, W1, 10, true, { r1: 0.8 });
      for (let i = o0; i < q.u.length / 2; i++) {
        const t = uR('gelap', 0.5, 0.5);
        q.u[i * 2] = t[0];
        q.u[i * 2 + 1] = t[1];
      }
    }
    // sisi pelana: putih di atas kaki abu, sudut merah, lajur merah dengan empat balkon, tangga besi merah berkelok
    for (const h of [-1, 1]) {
      const zg = h * L,
        N = [0, 0, h],
        F = (p, n, su, c, o = 0) =>
          pl(
            p.map(v => [v[0], v[1], zg + h * o]),
            N,
            n,
            su,
            c,
          );
      F(
        [
          [-w, 0],
          [w, 0],
          [w, 1],
          [-w, 1],
        ],
        'abu',
        [0, 0, 1, 0.33],
        [kk(0.6), kk(0.6), kk(1), kk(1)],
      );
      F(
        [
          [-w, 1],
          [w, 1],
          [w, 3],
          [-w, 3],
        ],
        'abu',
        [0, 0.33, 1, 1],
      );
      F(
        [
          [-w, 3],
          [w, 3],
          [w, EV],
          [-w, EV],
        ],
        'putih',
        [0, 0, 1, 0.72],
      );
      F(
        [
          [-w, EV],
          [w, EV],
          [0, RG],
          [0, RG],
        ],
        'putih',
        [0, 0.72, 1, 1],
      );
      for (const s of [-1, 1]) {
        F(
          [
            [s * (w + 0.02), 0],
            [s * (w - 0.72), 0],
            [s * (w - 0.72), yR(w - 0.72) - 0.1],
            [s * (w + 0.02), yR(w) - 0.1],
          ],
          'merah',
          [0, 0, 1, 1],
          W1,
          0.07,
        );
        pl(
          [
            [s * (w - 0.72), 0, zg],
            [s * (w - 0.72), 0, zg + h * 0.07],
            [s * (w - 0.72), 12.9, zg + h * 0.07],
            [s * (w - 0.72), 12.9, zg],
          ],
          [-s, 0, 0],
          'merah',
          [0, 0, 0.1, 1],
          kk(0.8),
        );
      }
      F(
        [
          [-1.4, 0],
          [1.4, 0],
          [1.4, RG - 0.85],
          [-1.4, RG - 0.85],
        ],
        'merah',
        [0, 0, 1, 1],
        W1,
        0.06,
      );
      F(
        [
          [-1.4, RG - 0.85],
          [1.4, RG - 0.85],
          [0, RG - 0.02],
          [0, RG - 0.02],
        ],
        'merah',
        [0, 0.9, 1, 1],
        W1,
        0.06,
      );
      for (let k = 0; k < 4; k++) {
        const y = k * 3.12;
        F(
          [
            [-1.36, y + 0.05],
            [1.36, y + 0.05],
            [1.36, y + 2.9],
            [-1.36, y + 2.9],
          ],
          'pintu',
          [0, 0, 1, 1],
          kk(0.8),
          0.08,
        );
        if (k) {
          const z = zg + h * 0.78;
          bx('terakota', -0.1, y - 0.16, z, 2.7, 0.16, 1.45, kk(0.72), '');
          bx('bersih', -0.1, y - 0.3, zg + h * 1.5, 2.8, 0.72, 0.09, W1, '');
          for (const s of [-1.42, 1.22]) bx('bersih', s, y - 0.3, z, 0.09, 0.72, 1.45, kk(0.96), '');
          bx('merah', -0.1, y + 0.86, zg + h * 1.5, 2.8, 0.05, 0.05, W1, 'b');
          for (const s of [-1.45, -0.1, 1.25]) bx('merah', s, y + 0.42, zg + h * 1.5, 0.05, 0.46, 0.05, W1, 'bt');
        }
      }
      bx('beton', -0.1, 11.75, zg + h * 0.75, 2.95, 0.32, 1.5, kk(0.72), '');
      for (let k = 0; k < 3; k++) {
        const y = k * 3.12,
          um = [0, 1, 2, 3].map(() => uR('merah', 0.5, 0.5)),
          T0 = (a, b, z, wd) => {
            const e = wd / 2,
              r4 = (d0, d1, zz) => [
                [a[0], a[1] + d0, zz],
                [b[0], b[1] + d0, zz],
                [b[0], b[1] + d1, zz],
                [a[0], a[1] + d1, zz],
              ];
            face(
              q,
              [
                [a[0], a[1] + 0.1, z - e],
                [b[0], b[1] + 0.1, z - e],
                [b[0], b[1] + 0.1, z + e],
                [a[0], a[1] + 0.1, z + e],
              ],
              kk(0.42),
              [0, 1, 0],
              um,
            );
            face(
              q,
              [
                [a[0], a[1] - 0.1, z - e],
                [b[0], b[1] - 0.1, z - e],
                [b[0], b[1] - 0.1, z + e],
                [a[0], a[1] - 0.1, z + e],
              ],
              kk(0.22),
              [0, -1, 0],
              um,
            );
            for (const o of [-e, e])
              for (const n of [N, N.map(v => -v)]) {
                face(q, r4(-0.14, 0.16, z + o), kk(0.46), n, um);
                face(q, r4(0.86, 0.94, z + o), kk(0.5), n, um);
                face(q, r4(0.48, 0.53, z + o), kk(0.5), n, um);
              }
          };
        T0([1.5, y], [4.1, y + 1.5], zg + h * 1.35, 0.75);
        T0([4.1, y + 1.55], [1.5, y + 3.05], zg + h * 0.5, 0.75);
        const m = kk(0.46);
        bx('merah', 4.65, y + 1.46, zg + h * 0.92, 1.1, 0.08, 1.7, m, '');
        bx('merah', 5.18, y + 2.36, zg + h * 0.92, 0.05, 0.07, 1.7, m, '');
        bx('merah', 5.18, y + 1.54, zg + h * 0.92, 0.03, 0.44, 1.7, m, '');
      }
      for (const [a, z] of [
        [1.42, 1.78],
        [5.15, 1.78],
        [5.15, 0.1],
      ])
        bx('merah', a, 0, zg + h * z, 0.09, z > 1 ? 10.2 : 8.8, 0.09, kk(0.7), 'b');
      for (let i = 0; i < 3; i++) bx('beton', (i - 1) * 6.2, 0, h * (L + 0.8), 6.2, 0.13, 1.7, kk(R(0.5, 0.56)), 'b');
      // atap: tepi bergerigi, pendek di atas teluk, panjang di atas lajur
      const zz = [M - 0.05];
      for (let i = 0; i < 3; i++) zz.push(M + PP * i + 2.62, i === 2 ? L + 0.7 : M + PP * (i + 1));
      const nR = s => norm([s * kS, 1, 0]),
        u0 = rnd(),
        le = x => Math.hypot(x, kS * x) / 10.04;
      for (const s of [-1, 1]) {
        const us = rnd();
        for (let i = 0; i < zz.length - 1; i++) {
          const a = h * zz[i],
            b = h * zz[i + 1],
            e = i % 2 ? w + ov : w + 0.18,
            E = s * e,
            y = yR(e) + 0.1,
            U = z => z / 12 + us + u0,
            kt = kk(R(0.95, 1.04)),
            kb = kt.map(v => v * 0.92);
          quad(
            D.r,
            [
              [0, RG + 0.1, a],
              [0, RG + 0.1, b],
              [E, y, b],
              [E, y, a],
            ],
            nR(s),
            [
              [U(a), 1],
              [U(b), 1],
              [U(b), 1 - le(e)],
              [U(a), 1 - le(e)],
            ],
            [kt, kt, kb, kb],
          );
          const T1 = [0, 1, 2, 3].map(() => uR('terakota', 0.5, 0.5));
          face(
            q,
            [
              [E, y, a],
              [E, y, b],
              [E, y - 0.2, b],
              [E, y - 0.2, a],
            ],
            kk(0.95),
            [s, 0, 0],
            T1,
          );
          if (i % 2) {
            face(
              q,
              [
                [s * (w - 0.1), yR(w - 0.1) - 0.1, a],
                [s * (w - 0.1), yR(w - 0.1) - 0.1, b],
                [E, y - 0.2, b],
                [E, y - 0.2, a],
              ],
              kk(0.5),
              [0, -1, 0],
              T1,
            );
            for (const c of [a, b])
              face(
                q,
                [
                  [s * w, yR(w) + 0.1, c],
                  [E, y, c],
                  [E, y - 0.2, c],
                  [s * w, yR(w) - 0.1, c],
                ],
                kk(0.8),
                [0, 0, c === a ? -h : h],
                T1,
              );
          }
        }
        const zu = h * (L + 0.7),
          T1 = [0, 1, 2, 3].map(() => uR('terakota', 0.5, 0.5)),
          e = w + ov;
        face(
          q,
          [
            [0, RG + 0.12, zu],
            [s * e, yR(e) + 0.12, zu],
            [s * e, yR(e) - 0.16, zu],
            [0, RG - 0.16, zu],
          ],
          kk(1.05),
          N,
          T1,
        );
        face(
          q,
          [
            [0, RG - 0.12, h * L],
            [0, RG - 0.12, zu],
            [s * e, yR(e) - 0.14, zu],
            [s * e, yR(e) - 0.14, h * L],
          ],
          kk(0.55),
          [0, -1, 0],
          T1,
        );
      }
      bx('bersih', 0, RG + 0.03, (h * (M + L + 0.7)) / 2, 0.34, 0.14, L + 0.7 - M, [0.56, 0.4, 0.37]);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 8; i++) bx('beton', s * (w + 1.25), 0, (i - 3.5) * 6, 2.5, 0.13, 6, kk(R(0.5, 0.57)), 'b');
    // teras masuk beratap di sisi x-
    bx('beton', -w - 3.4, 3.0, 0, 5, 0.36, 6.2, kk(0.8), '');
    for (const e of [-2.7, 2.7])
      for (const x of [-w - 5.5, -w - 2.6]) bx('merah', x, 0, e, 0.42, 3.0, 0.42, W1, 'bt', 0.7);
    bx('beton', -w - 3.5, 0, 0, 5.6, 0.3, 6.6, W1, 'b');
    bx('beton', -w - 6.5, 0, 0, 0.5, 0.15, 6.6, W1, 'b');
  }
  const DORM = [...GEDUNG, ...PUTRI];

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
  const uvL = (x, z) => [(x - LX) / LW, 1 - (z - LZ) / LD],
    TL = mk(),
    KIRI = [
      [-17.2, -75],
      [-17.6, -60],
      [-17.8, -52.1],
      [-18.4, -30.4],
      [-18.7, -20],
      [-18.9, -13.7],
      [-19.2, -4],
      [-19.4, 6],
      [-19.5, 14.75],
    ].map(p => [p[0] - 5.36, p[1]]);
  {
    const kisi = (x0, x1, z0, z1, y) => {
      const nx = Math.ceil((x1 - x0) / 40),
        nz = Math.ceil((z1 - z0) / 40);
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const a = camp(x0, x1, i / nx),
            b = camp(x0, x1, (i + 1) / nx),
            c = camp(z0, z1, j / nz),
            d = camp(z0, z1, (j + 1) / nz),
            p = [
              [a, c],
              [b, c],
              [b, d],
              [a, d],
            ];
          quad(
            TL,
            p.map(v => [v[0], y, v[1]]),
            [0, 1, 0],
            p.map(v => uvL(...v)),
          );
        }
    };
    {
      // alas dasar 14 cm di bawah lahan parkir, dilubangi tepat di bawahnya (garis luar mesh 'lahan' dikurangi 0,9 m)
      // supaya tidak berebut kedalaman dari jauh
      const LB = selatan
        ? [
            [-119.13, -95.88],
            [-23.63, -95.88],
            [-23.38, -75.38],
            [-22.13, -74.13],
            [-19.63, -74.13],
            [-18.38, -75.38],
            [-18.63, -95.88],
            [45.63, -95.88],
            [74.13, -39.88],
            [74.13, -22.13],
            [70.88, -21.88],
            [62.13, -19.63],
            [56.63, -19.63],
            [29.63, -13.88],
            [28.88, -13.88],
            [28.88, -15.63],
            [27.63, -16.88],
            [26.38, -15.63],
            [26.38, -11.63],
            [25.13, -2.88],
            [22.13, 12.13],
            [19.88, 20.63],
            [18.13, 30.38],
            [15.88, 33.13],
            [14.38, 43.38],
            [13.38, 46.63],
            [12.13, 50.88],
            [11.63, 62.13],
            [8.88, 71.38],
            [8.4, 73.6],
            [2.5, 73.6],
            [3.13, 70.38],
            [7.88, 42.63],
            [7.38, 31.63],
            [5.38, 29.13],
            [-18.38, 29.13],
            [-18.38, 25.38],
            [-19.63, 24.13],
            [-28.63, 24.38],
            [-28.63, 22.63],
            [-29.88, 21.38],
            [-77.13, 21.13],
            [-77.13, 17.13],
            [-71.38, 16.88],
            [-70.13, 15.63],
            [-70.63, 14.88],
            [-70.13, 14.38],
            [-70.13, 11.63],
            [-71.38, 10.38],
            [-119.13, 10.63],
          ]
        : [
            [-18.63, -95.6],
            [45.5, -95.6],
            [74.0, -39.9],
            [74.0, -22.2],
            [67.9, -21.4],
            [60.9, -19.4],
            [28.9, -13.9],
            [27.4, -13.4],
            [25.9, -11.9],
            [21.1, 21.9],
            [18.9, 31.4],
            [20.6, 46.6],
            [24.5, 73.8],
            [16.4, 73.8],
            [12.4, 46.9],
            [9.1, 34.4],
            [7.9, 31.1],
            [6.6, 29.9],
            [5.6, 30.9],
            [-19.1, 30.9],
            [-19.1, 24.4],
            [-20.4, 23.1],
            [-40.4, 23.4],
            [-41.1, 22.4],
            [-41.1, 15.9],
            [-42.4, 14.6],
            [-45.1, 14.6],
            [-45.1, 11.6],
            [-24.4, 11.2],
            [-24.0, -4],
            [-23.5, -20],
            [-22.7, -52],
            [-22.3, -74.0],
            [-19.9, -74.1],
            [-18.63, -75.4],
          ];
      const LR = [
          [LX, LZ],
          [LX + LW, LZ],
          [LX + LW, LZ + LD],
          [LX, LZ + LD],
        ],
        V2 = q => q.map(p => new T.Vector2(p[0], p[1])),
        tr = T.ShapeUtils.triangulateShape(V2(LR), [V2(LB)]),
        A = [...LR, ...LB],
        o = TL.p.length / 3;
      for (const [x, z] of A) {
        TL.p.push(x, -0.14, z);
        TL.n.push(0, 1, 0);
        TL.u.push(...uvL(x, z));
        TL.c.push(1, 1, 1);
      }
      for (const [a, b, d] of tr) {
        const w = (A[b][0] - A[a][0]) * (A[d][1] - A[a][1]) - (A[b][1] - A[a][1]) * (A[d][0] - A[a][0]);
        w < 0 ? TL.i.push(o + a, o + b, o + d) : TL.i.push(o + a, o + d, o + b);
      }
    }
    if (selatan) kisi(LX, -119.6, LZ, 11.05, -0.06);
    else {
      kisi(LX, -24.9, LZ, -75, 0.07);
      for (let i = 0; i < KIRI.length - 1; i++) {
        const [a, b] = [KIRI[i], KIRI[i + 1]],
          z1 = Math.min(b[1], 11.05),
          x1 = b[1] > 11.05 ? camp(a[0], b[0], (11.05 - a[1]) / (b[1] - a[1])) : b[0],
          p = [
            [-24.9, a[1]],
            [a[0], a[1]],
            [x1, z1],
            [-24.9, z1],
          ];
        quad(
          TL,
          p.map(v => [v[0], 0.07, v[1]]),
          [0, 1, 0],
          p.map(v => uvL(...v)),
        );
      }
      {
        const p = [
          [-24.9, -97.3],
          [-22.7, -97.3],
          [KIRI[0][0], -75],
          [-24.9, -75],
        ];
        quad(
          TL,
          p.map(v => [v[0], 0.07, v[1]]),
          [0, 1, 0],
          p.map(v => uvL(...v)),
        );
      }
      kisi(LX, -24.9, -75, 11.05, 0.07);
    }
  }
  // kanstin halaman asrama: hitam putih di jalan tengah, pucat di jalan silang
  {
    const kst = (a, b, hp = 1, h = 0.2, w = 0.15) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = hp ? Math.round(L / 1.1) : Math.round(L / 9),
        ry = Math.atan2(a[1] - b[1], b[0] - a[0]),
        t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      for (let i = 0; i < n; i++) {
        const s = ((i + 0.5) / n) * L,
          c = hp ? (i & 1 ? C('#d3d1cb', R(0.85, 1.05)) : C('#2c2c2e')) : C('#c6c0b4', R(0.9, 1.05));
        const x = a[0] + t[0] * s,
          z = a[1] + t[1] * s,
          H = L / n / 2,
          N = [(-t[1] * w) / 2, (t[0] * w) / 2],
          e = (u, v, y) => [x + t[0] * H * u + N[0] * v, y, z + t[1] * H * u + N[1] * v],
          cg = c.map(v => v * 0.55);
        face(P, [e(-1, -1, h), e(1, -1, h), e(1, 1, h), e(-1, 1, h)], c, [0, 1, 0]);
        for (const v of [-1, 1])
          face(P, [e(-1, v, 0), e(1, v, 0), e(1, v, h), e(-1, v, h)], [cg, cg, c, c], [N[0] * v, 0, N[1] * v]);
      }
    };
    const cr0 = [
      [-104, -88.4],
      [-78.1, -48.8],
      [-46.4, -24.8],
      [-14.5, 11],
    ];
    for (const [a, b] of cr0) for (const x of [-59.2, -56.6]) kst([x, a], [x, b]);
    for (const x of [-93.3, -90.7]) kst([x, -104], [x, 11], 0);
    for (const z of [-48.8, -46.4])
      for (const [a, b] of [
        [-56.5, -24.6],
        [-90.6, -59.3],
      ])
        kst([a, z], [b, z], 0);
    for (const z of [-19.6, -85])
      for (const [x, e] of [
        [-62.6, 5],
        [-52.2, 5],
      ])
        for (const s of [-1, 1]) kst([x + (x < -58 ? 0 : 0), z + s * e], [x < -58 ? -59.3 : -56.5, z + s * e], 0);
    // lampu taman bola putih
    for (const [x, z] of [
      [-34, 9.6],
      [-48.2, 9.1],
      [-28.6, -6],
      [-28.8, -25.5],
      [-28.2, -44.6],
      [-27.8, -58],
      [-27.4, -76],
      [-27, -95],
      [-54.8, -5.8],
      [-49.1, -14],
      [-63.6, -31.5],
      [-51.6, -34],
      [-69.5, -65.2],
      [-51.4, -70],
      [-59.9, -72.9 - 22],
      [-64.2, -100],
      [-87.4, -10],
      [-87.4, -38],
      [-87.4, -70],
    ]) {
      cyl(P, x, 0.05, 0.25, z, 0.11, C('#2d2f30'), 6);
      cyl(P, x, 0.25, 2.45, z, 0.035, C('#2d2f30'), 5, false);
      for (const [y0, y1, a, b] of [
        [2.44, 2.54, 0.07, 0.16],
        [2.54, 2.68, 0.16, 0.16],
        [2.68, 2.78, 0.16, 0.06],
      ])
        cyl(P, x, y0, y1, z, a, C('#f1f0ec'), 8, y1 > 2.7, { r1: b });
    }
    // gazebo beratap terakota, bangku merah, carport abu
    {
      const x = -61.6,
        z = 2.1,
        f = (r, y) =>
          [
            [-r, -r],
            [r, -r],
            [r, r],
            [-r, r],
          ].map(p => [x + p[0], y, z + p[1]]),
        a = f(1.9, 2.3);
      for (let i = 0; i < 4; i++)
        face(P, [a[i], a[(i + 1) % 4], [x, 3.5, z], [x, 3.5, z]], C('#a35a42', [1, 0.85, 0.8, 0.95][i]), [0, 1, 0]);
      face(P, a, C('#5a3a30'), [0, -1, 0]);
      for (const p of f(1.45, 0)) box(P, p[0], 0, p[2], 0.16, 2.35, 0.16, 0, C('#8e1626'), 'bt');
      box(P, x, 0, z, 3.4, 0.18, 3.4, 0, C('#b4aca0'), 'b');
    }
    for (const [x, z] of [
      [-29.6, 1.4],
      [-31.2, 0.8],
      [-30.4, -52.6],
      [-31.6, -53.4],
      [-47.6, 7.6],
      [-46.4, 8.4],
      [-65.6, -41],
      [-64.6, -42],
    ])
      box(P, x, 0, z, 1.1, 0.42, 0.5, R(-0.4, 0.4), C('#a3282c'), 'b');
    bangunanLingkar({ tembok, C });
    bangunanAsrama({ shed, box, polos: P, C, RM });
  }

  // ================= LAHAN JAUH: cakram kutub (sudut x log jarak) supaya tajam di dekat dan sampai kabut =================
  const JC = [-25, -30],
    J0 = 88,
    J1 = 3300,
    JL = Math.log(J1 / J0);
  const LAP = [
      [60, 268],
      [87, 446],
      [178, 437],
      [146, 241],
    ],
    JS = [
      [4.2, 73],
      [0.2, 95],
      [-3.2, 115],
      [-8.5, 144],
      [-20, 205],
      [-34, 290],
      [-52, 420],
    ],
    xJ = z => {
      let i = 0;
      while (i < JS.length - 2 && JS[i + 1][1] < z) i++;
      const a = JS[i],
        b = JS[i + 1];
      return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
    },
    JALAN = [
      selatan
        ? [5.8, JS]
        : [
            8,
            [
              [15.5, 75],
              [10, 100],
              [-4, 163],
              [-14, 240],
              [-20, 420],
            ],
          ],
      [
        6,
        [
          [22, 59],
          [31, 116],
          [39, 186],
          [55, 287],
          [88, 485],
          [130, 800],
        ],
      ],
      [
        7,
        [
          [-180, 18],
          [-300, 14],
          [-520, 40],
        ],
      ],
      [
        7,
        [
          [106.5, -160],
          [98, -300],
          [80, -430],
        ],
      ],
      [
        3.6,
        [
          [-104, -270],
          [-60, -277],
          [6, -279],
        ],
      ],
      [
        4,
        [
          [397, -262],
          [398, -164],
          [311, -152],
          [294, -66],
        ],
      ],
      [
        5,
        [
          [-52, -300],
          [30, -330],
          [150, -345],
          [330, -350],
        ],
      ],
      [
        6,
        [
          [40, -330],
          [70, -480],
          [60, -760],
        ],
      ],
      [
        14,
        [
          [700, -700],
          [955, 495],
          [1025, 1033],
          [1216, 2276],
        ],
      ],
      [
        16,
        [
          [-900, -600],
          [-300, -760],
          [300, -640],
          [900, -620],
        ],
      ],
    ];
  const dalam = (x, z, p) => {
    let k = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
        k = !k;
    return k;
  };
  const diJalan = (x, z, sela) =>
    JALAN.some(([wd, p]) =>
      p.some((a, i) => {
        if (!i) return false;
        const b = p[i - 1],
          X = a[0] - b[0],
          Z = a[1] - b[1],
          t = Math.max(0, Math.min(1, ((x - b[0]) * X + (z - b[1]) * Z) / (X * X + Z * Z || 1)));
        return Math.hypot(x - b[0] - X * t, z - b[1] - Z * t) < wd / 2 + sela;
      }),
    );
  // peta guna lahan: 0 ladang/semak, 1 sawah hijau, 2 kampung, 3 tegalan kering, 4 lapangan bola, 5 pohon, 6 puing
  const guna = (x, z) => {
    if (dalam(x, z, LAP)) return 4;
    if (x > 200 && x < 305 && z > -6 && z < 60) return 6;
    if (x > 96 && x < 420 && z < 34 && z > -330) return 1;
    if (x > 46 && x < 200 && z > 8 && z < 240) return z > 128 ? 0 : 5;
    if (x > 118 && x < 330 && z > 120 && z < 540) return 0;
    if (x < -36 && x > -150 && z > 24 && z < 150) return 3;
    if (x < -60 && z > 150 && z < 330 && x > -230) return 5;
    if (x > -104 && x < 24 && z < -108 && z > -284) return x < -50 && z > -205 ? 2 : 3;
    if (x >= 14 && x < 70 && z < -108 && z > -206) return 5;
    if (x > -150 && x <= -102 && z < -236 && z > -284) return 6;
    if (x > -190 && x < 46 && z <= -284 && z > -322) return 5;
    if (x > -360 && x < -48 && z <= -318) {
      if (z > -470) return 1;
      if (z > -780) return ambil(aW, x / 420, z / 420 + 0.3) < 0.5 ? 3 : 6;
    }
    if (x > -60 && x < 480 && z <= -290 && z > -1100) return ambil(aW, x / 380 + 0.1, z / 380) < 0.34 ? 5 : 2;
    if (x > 46 && x < 100 && z < -118 && z > -170) return 0;
    if (x < -150 && x > -210 && z < 150) return 5;
    if (Math.hypot(x, z) > 900 && ambil(aW, x / 5200, z / 5200) < 0.42) return 1;
    return ambil(aW, x / 1300 + 0.2, z / 1300 + 0.1) < 0.4 ? 0 : 2;
  };
  const tJauh = cv(
    2048,
    512,
    (g, w, h, c) => {
      const W0 = c.width,
        H0 = c.height,
        im = g.createImageData(W0, H0),
        d = im.data,
        WN = [
          [104, 106, 60],
          [98, 124, 58],
          [142, 126, 108],
          [132, 112, 74],
          [92, 132, 78],
          [74, 84, 50],
          [206, 192, 178],
        ].map(v => nL(...v)),
        Hk = nL(80, 90, 48),
        Cq = nL(150, 126, 92);
      for (let j = 0, p = 0; j < H0; j++) {
        const r = J0 * Math.exp(((j + 0.5) / H0) * JL);
        for (let i = 0; i < W0; i++, p += 4) {
          const a = ((i + 0.5) / W0) * 2 * PI,
            x = JC[0] + Math.cos(a) * r,
            z = JC[1] + Math.sin(a) * r,
            k = guna(x + (ambil(aW, x / 160, z / 160) - 0.5) * 26, z + (ambil(aW, z / 160, x / 160 + 0.5) - 0.5) * 26),
            n1 = ambil(aW, x / 240, z / 240),
            n2 = ambil(aH, x / 300, z / 300),
            v = WN[k];
          let t = [v[0], v[1], v[2]];
          if (k === 1) {
            const X = x * 0.996 + z * 0.087,
              Z = z * 0.996 - x * 0.087,
              cx = Math.floor(X / 58),
              cz = Math.floor(Z / 44),
              q = ambil(aH, cx * 0.173, cz * 0.291),
              e = Math.min(X / 58 - cx, 1 - X / 58 + cx) * 58,
              f = Math.min(Z / 44 - cz, 1 - Z / 44 + cz) * 44;
            t = t.map(s => s * (0.74 + 0.56 * q));
            if (q > 0.72) t = [0, 1, 2].map(s => camp(t[s], Cq[s], 0.5));
            if (Math.min(e, f) < Math.max(0.8, r * 0.0022)) t = [0, 1, 2].map(s => camp(t[s], Cq[s], 0.55) * 0.7);
          } else if (k === 3 && x > -108 && x < 26 && z < -106) {
            const a1 = ambil(aW, x / 74 + 0.3, z / 74),
              a2 = ambil(aW, x / 21, z / 27 + 0.4),
              a3 = ambil(aH, x / 90, z / 120),
              a4 = ambil(aH, x / 34 + 0.5, z / 34),
              q =
                a1 * 0.4 + a2 * 0.34 + a3 * 0.14 + a4 * 0.12 + 0.15 * halus(-205, -140, z) - 0.2 * halus(-246, -262, z),
              m = halus(0.4, 0.62, q),
              hj = nL(110, 114, 62),
              ck = nL(150, 131, 98),
              pc = nL(166, 150, 120);
            t = [0, 1, 2].map(s => camp(ck[s], hj[s], m));
            if (q < 0.34) t = [0, 1, 2].map(s => camp(t[s], pc[s], halus(0.34, 0.2, q)));
            const e = Math.abs(ambil(aH, z / 60, 0.37) - 0.5);
            if (e < 0.05) t = t.map(v => v * 0.9);
          } else if (k !== 4 && k !== 6) {
            const m = halus(0.22, 0.82, n1 * 0.5 + n2 * 0.22 + ambil(aH, x / 92, z / 92 + 0.3) * 0.28);
            t = [0, 1, 2].map(s => camp(camp(t[s], Hk[s], k === 2 ? 0.35 : 0.5), camp(t[s], Cq[s], 0.5), m));
          }
          const q = 0.72 + 0.56 * n2;
          d[p] = klem(L2S(klem(t[0] * q)), 0, 255);
          d[p + 1] = klem(L2S(klem(t[1] * q)), 0, 255);
          d[p + 2] = klem(L2S(klem(t[2] * q)), 0, 255);
          d[p + 3] = k === 1 ? 128 : k === 6 || (k === 2 && n1 > 0.52) ? 235 : 192;
        }
      }
      g.putImageData(im, 0, 0);
      const uv = (x, z) => {
          const a = Math.atan2(z - JC[1], x - JC[0]),
            r = Math.hypot(x - JC[0], z - JC[1]);
          return [((a / (2 * PI) + 1) % 1) * w, (Math.log(Math.max(J0, r) / J0) / JL) * h];
        },
        bg = (cl, p) => {
          const q = p.map(v => uv(...v)),
            lo = Math.min(...q.map(v => v[0])),
            hi = Math.max(...q.map(v => v[0]));
          if (hi - lo > w / 2) return;
          g.fillStyle = cl;
          g.beginPath();
          q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
          g.fill();
        };
      for (const [wd, p] of JALAN)
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i],
            b = p[i + 1],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = Math.ceil(L / 12),
            N = [((-(b[1] - a[1]) / L) * wd) / 2, (((b[0] - a[0]) / L) * wd) / 2];
          for (let k = 0; k < n; k++) {
            const q = t => [camp(a[0], b[0], t), camp(a[1], b[1], t)],
              s = q(k / n),
              e = q((k + 1.1) / n);
            if (Math.hypot(s[0] - JC[0], s[1] - JC[1]) < J0) continue;
            bg(ny(158, 150, 142), [
              [s[0] + N[0], s[1] + N[1]],
              [e[0] + N[0], e[1] + N[1]],
              [e[0] - N[0], e[1] - N[1]],
              [s[0] - N[0], s[1] - N[1]],
            ]);
          }
        }
      // lajur roda dan galian di ladang barat
      {
        const gr = (p, wd, cl, a) => {
            g.globalAlpha = a;
            for (let i = 0; i < p.length - 1; i++) {
              const A = p[i],
                Bq = p[i + 1],
                L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]),
                N = [-(Bq[1] - A[1]) / L, (Bq[0] - A[0]) / L],
                n = Math.ceil(L / 2.5);
              for (let k = 0; k < n; k++) {
                const f = q => [camp(A[0], Bq[0], q) + (ambil(aW, (q * L) / 40, wd) - 0.5) * 3, camp(A[1], Bq[1], q)],
                  s = f(k / n),
                  e = f((k + 1.15) / n),
                  w2 = (wd * R(0.5, 1.15)) / 2;
                bg(cl, [
                  [s[0] + N[0] * w2, s[1] + N[1] * w2],
                  [e[0] + N[0] * w2, e[1] + N[1] * w2],
                  [e[0] - N[0] * w2, e[1] - N[1] * w2],
                  [s[0] - N[0] * w2, s[1] - N[1] * w2],
                ]);
              }
            }
            g.globalAlpha = 1;
          },
          tn = ny(172, 152, 122),
          gl2 = ny(92, 88, 54);
        gr(
          [
            [-10, -280],
            [-6.2, -256],
            [-1.4, -206],
            [1.2, -177],
            [3.4, -146],
            [4.6, -127],
          ],
          3.4,
          tn,
          0.55,
        );
        gr(
          [
            [-37, -278],
            [-37, -250],
            [-32, -211],
            [-29, -182],
            [-27, -150],
          ],
          2.2,
          tn,
          0.5,
        );
        gr(
          [
            [-68, -270],
            [-66, -220],
            [-62, -188],
          ],
          2,
          tn,
          0.45,
        );
        gr(
          [
            [-4, -278],
            [-2, -219],
            [5.4, -173],
            [12, -140],
          ],
          1.4,
          tn,
          0.35,
        );
        gr(
          [
            [-70, -178],
            [-20, -178.3],
            [6, -177],
          ],
          1.3,
          gl2,
          0.5,
        );
        gr(
          [
            [-60, -214],
            [4, -212],
          ],
          1.1,
          gl2,
          0.4,
        );
        gr(
          [
            [-80, -243],
            [0, -246],
          ],
          1.1,
          tn,
          0.4,
        );
        gr(
          [
            [17, -190],
            [20, -150],
            [22, -124],
          ],
          3,
          ny(118, 128, 62),
          0.5,
        );
        for (const [x, z, a] of [
          [3.6, -222, 5],
          [6, -204, 4],
          [9, -131, 4],
          [-22, -230, 3],
          [-41, -196, 4],
        ]) {
          g.globalAlpha = 0.5;
          bg(ny(96, 90, 62), [
            [x - a, z - a * 0.4],
            [x - a * 0.3, z - a * 0.8],
            [x + a * 0.8, z - a * 0.5],
            [x + a, z + a * 0.3],
            [x + a * 0.2, z + a * 0.7],
            [x - a * 0.8, z + a * 0.4],
          ]);
          g.globalAlpha = 1;
        }
      }
      // kolam dan atap plastik di barat daya
      for (const [x, z, a, d, r, c] of [
        [-119, -262, 34, 26, -0.15, [196, 176, 160]],
        [-211, -555, 50, 22, 0.3, [214, 214, 210]],
        [-190, -600, 60, 24, 0.3, [206, 204, 198]],
        [-150, -640, 60, 12, 0.3, [198, 192, 182]],
        [-260, -590, 44, 26, 0.3, [204, 200, 192]],
      ]) {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          f = (u, v) => [x + u * cs - v * sn, z + u * sn + v * cs],
          n = 6;
        for (let i = 0; i < n; i++)
          bg(ny(...c, R(0.86, 1.05)), [
            f(camp(-a / 2, a / 2, i / n), -d / 2),
            f(camp(-a / 2, a / 2, (i + 1) / n), -d / 2),
            f(camp(-a / 2, a / 2, (i + 1) / n), d / 2),
            f(camp(-a / 2, a / 2, i / n), d / 2),
          ]);
      }
      // atap kampung dan tajuk pohon yang dilukis
      const at = [
        [176, 150, 140],
        [160, 122, 106],
        [196, 190, 184],
        [150, 146, 144],
        [214, 210, 204],
        [128, 96, 84],
        [120, 118, 120],
      ];
      for (let i = 0; i < 12000; i++) {
        const a = rnd() * 2 * PI,
          r = 260 * Math.exp(rnd() * 2.1),
          x = JC[0] + Math.cos(a) * r,
          z = JC[1] + Math.sin(a) * r,
          k = guna(x, z),
          dkt = r < 900;
        if (k !== 2) {
          if (k !== 1 && k !== 4 && rnd() < 0.5) {
            /* dekat kampus pohonnya sungguhan: yang dilukis cuma semak kecil sewarna rumput, bukan tajuk gelap tanpa pohon */ const s =
              R(3, 8) * (1 + r / 700) * (dkt ? 0.34 : 1);
            bg(dkt ? ny(96, 98, 58, R(0.88, 1.1)) : ny(66, 74, 40, R(0.8, 1.2)), [
              [x - s, z - s * 0.6],
              [x, z - s],
              [x + s, z - s * 0.4],
              [x + s * 0.8, z + s * 0.7],
              [x - s * 0.4, z + s],
            ]);
          }
          continue;
        }
        if (rnd() < 0.26) {
          const s = R(3, 7) * (1 + r / 600) * (dkt ? 0.5 : 1);
          bg(ny(...(dkt ? [92, 92, 58] : [70, 78, 44]), R(0.8, 1.2)), [
            [x - s, z - s * 0.6],
            [x, z - s],
            [x + s, z - s * 0.4],
            [x + s * 0.8, z + s * 0.7],
            [x - s * 0.4, z + s],
          ]);
          continue;
        }
        const t = ambil(aW, x / 700, z / 700) * 3,
          cs = Math.cos(t),
          sn = Math.sin(t),
          W2 = R(3, 6.5) * (1 + r / 900),
          D2 = R(3, 6) * (1 + r / 900),
          q = at[(rnd() * 7) | 0],
          f = (u, v) => [x + u * cs - v * sn, z + u * sn + v * cs],
          k2 = R(0.8, 1.12);
        if (dkt) {
          bg(ny(134, 116, 94, k2), [f(-W2, -D2), f(W2, -D2), f(W2, D2), f(-W2, D2)]);
          continue;
        }
        /* halaman tanah; atapnya rumah sungguhan */ bg(ny(...q, k2), [f(-W2, -D2), f(W2, -D2), f(W2, 0), f(-W2, 0)]);
        bg(ny(...q, k2 * 0.76), [f(-W2, 0), f(W2, 0), f(W2, D2), f(-W2, D2)]);
      }
      const gl = (p, wd, cl) => {
        for (let i = 0; i < p.length; i++) {
          const a = p[i],
            b = p[(i + 1) % p.length],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]),
            N = [(-(b[1] - a[1]) / L) * wd, ((b[0] - a[0]) / L) * wd],
            n = Math.ceil(L / 20);
          for (let k = 0; k < n; k++) {
            const s = k / n,
              e = (k + 1) / n,
              q = t => [camp(a[0], b[0], t), camp(a[1], b[1], t)],
              S0 = q(s),
              E0 = q(e);
            bg(cl, [S0, E0, [E0[0] + N[0], E0[1] + N[1]], [S0[0] + N[0], S0[1] + N[1]]]);
          }
        }
      };
      gl(LAP, -3, ny(214, 206, 196));
    },
    { q: QT },
  );
  tJauh.wrapT = T.ClampToEdgeWrapping;
  const TJ = mk();
  {
    const n = 72,
      m = 16,
      pt = (i, j) => {
        const a = (i / n) * 2 * PI,
          r = J0 * Math.exp((j / m) * JL);
        return [
          [JC[0] + Math.cos(a) * r, -0.35, JC[1] + Math.sin(a) * r],
          [i / n, 1 - j / m],
        ];
      };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
        quad(
          TJ,
          q.map(v => v[0]),
          [0, 1, 0],
          q.map(v => v[1]),
        );
      }
  }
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
      if (diKompleks(x, z) || (!HP && blokPadat(x, z, guna))) return;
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
      [-700, 260, 70, 40, 12],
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
  // ---------- pohon jauh: papan bersilang + tajuk datar; empat gambar dalam satu lembar
  // gambarnya di gambar/pohon.webp (4 x 2 petak): empat pohon dari samping, dua tajuk dari atas, semak, dan pisang
  const POHON = [],
    SEMAK = [],
    PISANG = [],
    GP = mk(),
    GP2 = mk(),
    GP3 = mk(),
    GP4 = mk(),
    GS = mk(),
    GB = mk(),
    GD = HP ? [] : [mk(), mk(), mk(), mk()];
  {
    const s2 = (i, j) => (u, v) => [(i * 256 + 3 + 250 * u) / 1024, 1 - (j * 256 + 253 - 250 * v) / 512],
      pap = (Q, a, uv, mir) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        quad(
          Q,
          [
            [-c, 0, -s],
            [c, 0, s],
            [c, 2, s],
            [-c, 2, -s],
          ],
          [
            [-c * 0.45, 0.6, -s * 0.45],
            [c * 0.45, 0.6, s * 0.45],
            [c * 0.35, 0.95, s * 0.35],
            [-c * 0.35, 0.95, -s * 0.35],
          ].map(norm),
          (mir
            ? [
                [1, 0],
                [0, 0],
                [0, 1],
                [1, 1],
              ]
            : [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ]
          ).map(v => uv(...v)),
          [[0.62, 0.62, 0.62], [0.62, 0.62, 0.62], W1, W1],
        );
      };
    // empat macam: rimbun, tinggi, kekuningan, dan bertajuk payung
    for (const [Q, sm, at, ty, r] of [
      [GP, s2(0, 0), s2(0, 1), 1.22, 0.86],
      [GP2, s2(1, 0), s2(0, 1), 1.25, 0.52],
      [GP3, s2(2, 0), s2(1, 1), 1.3, 0.84],
      [GP4, s2(2, 1), s2(1, 1), 1.42, 0.92],
    ]) {
      pap(Q, 0.2, sm);
      pap(Q, 1.25, sm, 1);
      pap(Q, 2.3, sm);
      for (const [y, k] of [
        [ty, 1],
        [ty + 0.36, 0.68],
      ])
        quad(
          Q,
          [
            [-r * k, y, -r * k],
            [r * k, y - 0.08, -r * k],
            [r * k, y + 0.06, r * k],
            [-r * k, y, r * k],
          ],
          [0, 1, 0],
          [at(0, 0), at(1, 0), at(1, 1), at(0, 1)],
          kkP(y),
        );
    }
    // Tinggi: tajuk dari gumpalan daun yang menghadap ke segala arah, jadi berisi dan bersisi teduh, bukan papan bersilang
    if (!HP)
      for (const [Q, at, sm, cy, rx, ry, n, i0] of [
        [GD[0], s2(0, 1), s2(0, 0), 1.28, 0.8, 0.66, 24, 0],
        [GD[1], s2(0, 1), s2(0, 0), 1.3, 0.6, 0.7, 20, 3],
        [GD[2], s2(1, 1), s2(2, 0), 1.3, 0.86, 0.58, 24, 7],
        [GD[3], s2(1, 1), s2(2, 1), 1.46, 0.98, 0.44, 25, 11],
      ]) {
        const h = (i, j) => {
          const v = Math.sin((i + i0) * 12.9898 + j * 78.233) * 43758.5453;
          return v - Math.floor(v);
        };
        for (let k = 0; k < 2; k++) {
          const a = (k * PI) / 2 + 0.3,
            c = Math.cos(a) * 0.62,
            s = Math.sin(a) * 0.62,
            U = (u, v) => sm(0.5 + (u - 0.5) * 0.4, v * 0.4);
          quad(
            Q,
            [
              [-c, 0, -s],
              [c, 0, s],
              [c, 0.95, s],
              [-c, 0.95, -s],
            ],
            [0, 0.6, 0.8],
            [U(0, 0), U(1, 0), U(1, 1), U(0, 1)],
            [0.85, 0.85, 0.85],
          );
        }
        for (let i = 0; i < n; i++) {
          const y = 1 - (1.72 * (i + 0.5)) / n,
            a = i * 2.39996 + h(i, 1) * 0.7,
            q = Math.sqrt(Math.max(0, 1 - y * y)),
            N = norm([
              Math.cos(a) * q * 0.7 + (h(i, 2) - 0.5) * 1.9,
              y * 0.7 + 0.35 + (h(i, 8) - 0.5) * 0.7,
              Math.sin(a) * q * 0.7 + (h(i, 3) - 0.5) * 1.9,
            ]),
            g = 0.66 + 0.42 * h(i, 4),
            O = [Math.cos(a) * q * rx * g * 0.82, cy + y * ry * g, Math.sin(a) * q * rx * g * 0.82],
            t = norm(cross(Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)),
            b = cross(N, t),
            w = 0.28 + 0.26 * h(i, 5),
            R0 = h(i, 6) * 6.28,
            cs = Math.cos(R0),
            sn = Math.sin(R0);
          const V = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([u, v]) => {
            const U = (u * cs - v * sn) * w,
              W = (u * sn + v * cs) * w;
            return [O[0] + t[0] * U + b[0] * W, O[1] + t[1] * U + b[1] * W, O[2] + t[2] * U + b[2] * W];
          });
          quad(
            Q,
            V,
            V.map(p => norm([p[0] / rx, (p[1] - cy) / ry + 0.25, p[2] / rx])),
            [at(0, 0), at(1, 0), at(1, 1), at(0, 1)],
            V.map(p => {
              const k = camp(0.84, 1.42, halus(cy - ry, cy + ry * 0.9, p[1])) * (0.8 + 0.36 * h(i, 7));
              return [k * 1.05, k * 0.96, k * 0.86];
            }),
          );
        }
      }
    {
      const pp = (Q, a, j, mir, r = 1, dx = 0, h = 1.5) => {
        const c = Math.cos(a) * r,
          s = Math.sin(a) * r,
          uv = s2(3, j);
        quad(
          Q,
          [
            [-c + dx, 0, -s],
            [c + dx, 0, s],
            [c + dx, h, s],
            [-c + dx, h, -s],
          ],
          [
            [-c * 0.5, 0.6, -s * 0.5],
            [c * 0.5, 0.6, s * 0.5],
            [c * 0.3, 0.95, s * 0.3],
            [-c * 0.3, 0.95, -s * 0.3],
          ].map(norm),
          (mir
            ? [
                [1, 0],
                [0, 0],
                [0, 1],
                [1, 1],
              ]
            : [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ]
          ).map(v => uv(...v)),
          [[0.55, 0.55, 0.55], [0.55, 0.55, 0.55], W1, W1],
        );
      };
      pp(GS, 0.1, 0, 0);
      pp(GS, 1.15, 0, 1);
      pp(GS, 2.2, 0, 0);
      quad(
        GS,
        [
          [-0.95, 0.82, -0.95],
          [0.95, 0.76, -0.95],
          [0.95, 0.86, 0.95],
          [-0.95, 0.8, 0.95],
        ],
        [0, 1, 0],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ].map(v => s2(1, 1)(...v)),
        kkP(1),
      );
      pp(GB, 0.2, 1, 0, 1, 0, 2);
      pp(GB, 1.7, 1, 1, 1, 0.2, 2);
      pp(GB, 2.7, 1, 0, 1, -0.2, 2);
    }
    {
      const sm = (x, z, s, h = 1) => {
          const k = R(0.8, 1.3),
            t = rnd();
          s *= 0.5 + 0.7 * ((t * 7.3) % 1);
          /* ada yang kecil, ada yang besar */ SEMAK.push([
            x,
            z,
            R(0, 6),
            [s * R(0.9, 1.3), s * h * R(0.8, 1.2), s * R(0.9, 1.3)],
            [k * camp(0.95, 1.2, t), k * 1.06, k * camp(1.02, 0.74, t)],
            -0.16,
          ]);
        },
        bs = (n, x0, x1, z0, z1, a, b) => {
          for (let i = 0; i < n; i++) sm(R(x0, x1), R(z0, z1), R(a, b));
        };
      bs(120, 24, 58, -198, -158, 1.7, 3.2);
      bs(26, 26, 60, -156, -122, 1.0, 1.8);
      for (let i = 0; i < 40; i++) sm(camp(22, 8, i / 40) - R(1, 5), camp(-150, -274, i / 40), R(0.7, 1.3), 0.7);
      bs(36, 34, 62, 18, 54, 0.8, 1.7);
      bs(16, 66, 96, 10, 22, 1, 2);
      bs(22, 60, 100, 46, 54, 1.2, 2.2);
      bs(14, 24, 32, 32, 58, 0.8, 1.6);
      bs(20, 108, 126, -30, 40, 1.2, 2.6);
      bs(24, 45, 100, -124, -117, 0.8, 1.6);
      bs(16, -40, 4, 76, 90, 0.9, 1.8);
      bs(26, -134, -122, -100, 8, 1.2, 2.4);
      for (const [x, z, n] of [
        [111, 29, 5],
        [95, 19, 6],
        [92, 25, 5],
        [72, 23, 4],
        [71, 29.5, 5],
        [68, 28, 3],
        [40, 24, 2],
        [105, 36, 4],
        [26, 66, 4],
        [23.5, 128, 6],
        [24.5, 140, 6],
        [18, 134, 4],
      ])
        for (let i = 0; i < n; i++)
          PISANG.push([
            x + R(-2.4, 2.4),
            z + R(-2.4, 2.4),
            R(0, 6),
            [R(1.4, 2.1), R(1.5, 2.3), R(1.4, 2.1)],
            [1, 1, 1].map(v => v * R(0.85, 1.2)),
            -0.16,
          ]);
    }
    const put = (x, z, s) => {
        const k = R(0.62, 1.12),
          t = rnd();
        POHON.push([
          x,
          z,
          R(0, 6),
          [s * R(0.9, 1.35), s * R(0.85, 1.25), s * R(0.9, 1.35)],
          [k * camp(0.9, 1.16, t), k, k * camp(1.06, 0.8, t)],
          -0.1 * s,
        ]);
      },
      baris = (n, p, lb, a, b) => {
        for (let i = 0; i < n; i++) {
          const t = rnd() * (p.length - 1),
            j = Math.min(p.length - 2, t | 0),
            f = t - j;
          put(camp(p[j][0], p[j + 1][0], f) + R(-lb, lb), camp(p[j][1], p[j + 1][1], f) + R(-lb, lb), R(a, b));
        }
      };
    baris(
      110,
      [
        [-170, -300],
        [-60, -300],
        [10, -286],
        [44, -262],
      ],
      9,
      3.6,
      7,
    );
    baris(
      110,
      [
        [-166, -190],
        [-170, 0],
        [-160, 150],
      ],
      14,
      3.6,
      7,
    );
    baris(
      90,
      [
        [-150, 172],
        [-70, 190],
        [-50, 230],
      ],
      26,
      3.6,
      7,
    );
    baris(
      46,
      [
        [48, 66],
        [90, 60],
        [120, 70],
      ],
      9,
      2.6,
      5,
    );
    baris(
      9,
      [
        [76, 14],
        [100, 10],
      ],
      4,
      2,
      3.4,
    );
    baris(
      20,
      [
        [64, 50],
        [100, 46],
        [112, 40],
      ],
      5,
      3,
      5.2,
    );
    baris(
      24,
      [
        [96, -8],
        [112, 40],
      ],
      5,
      2.2,
      4.2,
    );
    baris(
      16,
      [
        [-130, 26],
        [-120, 60],
      ],
      9,
      2.6,
      5,
    );
    baris(
      12,
      [
        [-34, 78],
        [-10, 76],
      ],
      3,
      1.6,
      3.2,
    );
    put(-7.8, 105.7, 3.6);
    put(-20.5, 74, 2.8);
    put(-25, 74.6, 2.2);
    put(-16.2, 51.9, 1.5);
    put(-20.9, 50.7, 1.7);
    baris(
      40,
      [
        [110, -128],
        [140, -30],
        [150, 60],
      ],
      8,
      1.8,
      3.4,
    );
    baris(
      8,
      [
        [-22, -110],
        [8, -113],
      ],
      2,
      1.4,
      2.4,
    );
    baris(
      26,
      [
        [56, -124],
        [64, -200],
      ],
      5,
      2.4,
      4.4,
    );
    baris(
      30,
      [
        [118, 130],
        [150, 360],
      ],
      24,
      2,
      4,
    );
    for (let i = 0, n = 0; n < (HP ? 90 : 170) && i < 2000; i++) {
      const x = R(-60, 360),
        z = -292 - 420 * Math.pow(rnd(), 1.3),
        k = guna(x, z);
      if (k === 2 && rnd() < 0.55) continue;
      put(x, z, R(3, 6.5));
      n++;
    }
    baris(
      40,
      [
        [-350, -462],
        [-190, -470],
        [-50, -462],
      ],
      8,
      3,
      5.5,
    );
    // jalur pohon gelap di antara tembok kampus dan perumahan barat laut (ada di rekaman drone); undiannya sendiri
    if (!ringkas && !HP)
      for (let i = 0; i < 46; i++) {
        const h = j => {
            const v = Math.sin(i * 12.9898 + j * 78.233 + 4.1) * 43758.5453;
            return v - Math.floor(v);
          },
          a = i < 26,
          x = a ? 23 + 47 * h(1) : -46 + 62 * h(1),
          z = a ? -131 - 7 * h(2) : -196 - 14 * h(2),
          s = (a ? 1.7 : 2.6) + 1.5 * h(3),
          k = 0.62 + 0.34 * h(4);
        POHON.push([
          x,
          z,
          6 * h(5),
          [s * (0.95 + 0.5 * h(6)), s * (0.8 + 0.4 * h(7)), s * (0.95 + 0.5 * h(8))],
          [k, k, k * 0.92],
          -0.1 * s,
        ]);
      }
    for (let i = 0, n = 0; n < (HP ? 300 : 520) && i < 6000; i++) {
      const a = rnd() * 2 * PI,
        r = R(185, 620),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        k = guna(x, z);
      if (k === 1 || k === 4 || k === 6 || (k === 3 && rnd() < 0.85) || (k === 0 && rnd() < 0.5)) continue;
      put(x, z, R(3, 7) * (r > 420 ? 1.3 : 1));
      n++;
    }
  }
  function kkP(y) {
    const v = y > 1.4 ? 1.12 : 0.85;
    return [v, v, v];
  }
  // ---------- cakrawala: dua lapis siluet pepohonan dan atap (dekat 760 m, jauh 1700 m); kabut mewarnainya
  const tCakra = cv(
    2048,
    128,
    (g, w, h, c) => {
      g.clearRect(0, 0, w, h);
      for (let l = 0; l < 2; l++) {
        const y0 = l * 64,
          b = y0 + 64,
          f = x => {
            const u = x / w,
              a = halus(0.34, 0.72, ambil(aW, u * 5, 0.1 + l * 0.5));
            return (
              5 +
              (l ? 9 : 24) * a * (0.55 + 0.75 * ambil(aW, u * 18, 0.3 + l * 0.3)) +
              (l ? 5 : 9) * ambil(aH, u * 9, 0.7) * (0.4 + a)
            );
          };
        g.save();
        g.beginPath();
        g.rect(0, y0, w, 64);
        g.clip();
        for (let i = 0; i < (l ? 230 : 150); i++) {
          const x = rnd() * w,
            bw = l ? R(4, 22) : R(8, 30),
            bh = l ? 5 + (rnd() < 0.1 ? R(8, 22) : R(1, 8)) : 5 + R(2, 13),
            v = R(0.14, 0.55);
          g.fillStyle = css(L2S(v), L2S(v * 0.96), L2S(v * 0.92));
          for (const dx of [0, -w]) g.fillRect(x + dx, b - bh, bw, bh);
          if (!l && rnd() < 0.5) {
            g.fillStyle = css(120, 86, 74);
            g.beginPath();
            g.moveTo(x - 2, b - bh);
            g.lineTo(x + bw / 2, b - bh - 5);
            g.lineTo(x + bw + 2, b - bh);
            g.fill();
          }
        }
        for (let x = 0; x < w; x += 1.5) {
          const H = f(x) * R(0.72, 1),
            k = R(0.7, 1.25);
          for (let y = 0; y < H; y += 4) {
            const q = k * (0.55 + (0.7 * y) / H);
            g.fillStyle = css(80 * q, 87 * q, 62 * q);
            g.fillRect(x - 1.5, b - y - 5, R(2, 5), 5.5);
          }
        }
        g.restore();
      }
    },
    { q: Math.max(QT, 0.5) },
  );
  tCakra.wrapT = T.ClampToEdgeWrapping;

  // ================= PANTULAN KACA: langit berawan + lahan, asrama dan parkiran dilihat dari muka menara =================
  // satuan terang sama dengan langit di cahaya.js; dihitung sekali di prosesor
  const petaPantul = (() => {
    const w = HP ? 512 : 1024,
      h = w / 2,
      d = new Uint16Array(w * h * 4),
      E = [27, 33, -58],
      hf = T.DataUtils.toHalfFloat,
      BR = [SURYA[0], SURYA[2]];
    const langit = (x, y, z, o) => {
      const q = Math.max(1e-4, Math.hypot(x, z)),
        k = ((x * BR[0] + z * BR[1]) / q + 1) / 2,
        s = halus(0.1, 0.95, k),
        u = x / (y + 0.28),
        v = z / (y + 0.28),
        aw = 1 + 0.22 * (ambil(aW, u * 0.16, v * 0.16) * 0.7 + ambil(aW, u * 0.43 + 0.3, v * 0.43) * 0.3 - 0.5),
        lt = camp(0.86 + 0.39 * halus(0.18, 0.62, y), 1, s * 0.8);
      langitDunia(x, y, z, o);
      for (let i = 0; i < 3; i++) o[i] *= aw * lt;
    }; // sisi seberang matahari lebih gelap di dekat cakrawala
    const KT = GEDUNG.map(([x, z]) => [x - 8.4, x + 8.4, z - 24, z + 24]),
      o = [0, 0, 0],
      kena = (dx, dy, dz) => {
        // sinar ke lahan dan kotak asrama
        let t = -E[1] / dy,
          j = -1,
          sisi = 0;
        if (dy > -0.002) t = 900;
        for (let i = 0; i < 4; i++) {
          const b = KT[i],
            hb = 13.6;
          let a0 = 0,
            a1 = t,
            ax2 = 0;
          for (const [e, v, lo, hi, id] of [
            [E[0], dx, b[0], b[1], 1],
            [E[2], dz, b[2], b[3], 2],
            [E[1], dy, -1, hb, 3],
          ]) {
            const p = (lo - e) / v,
              q = (hi - e) / v,
              n = Math.min(p, q),
              f = Math.max(p, q);
            if (n > a0) {
              a0 = n;
              ax2 = id;
            }
            a1 = Math.min(a1, f);
          }
          if (a0 < a1 && a0 < t && a0 > 0) {
            t = a0;
            j = i;
            sisi = ax2;
          }
        }
        const X = E[0] + dx * t,
          Y = E[1] + dy * t,
          Z = E[2] + dz * t;
        if (j >= 0) {
          if (sisi === 3) {
            const k = 0.8 + 0.4 * ambil(aH, X / 30, Z / 9);
            return [0.5 * k, 0.37 * k, 0.35 * k];
          }
          const s = (((sisi === 1 ? Z : X) % 6.2) + 6.2) % 6.2,
            fl = (Y % 3.12) / 3.12;
          if (sisi === 2)
            return Math.abs(X - (KT[j][0] + KT[j][1]) / 2) < 1.4 ? [0.24, 0.02, 0.04] : [0.62, 0.62, 0.62];
          if (Math.abs(Z - (KT[j][2] + KT[j][3]) / 2) < 5.4 && Y > 11.5) return [0.26, 0.02, 0.045];
          if (s < 0.5) return [0.26, 0.02, 0.045];
          if (s > 3 && s < 3.45) return [0.16, 0.055, 0.045];
          if (fl > 0.3 && fl < 0.72 && ((s > 0.9 && s < 2.1) || (s > 3.9 && s < 5.2))) return [0.025, 0.03, 0.035];
          return Y < 3 ? [0.2, 0.21, 0.22] : [0.62, 0.62, 0.62];
        }
        const n = ambil(aW, X / 60, Z / 60),
          m = ambil(aH, X / 60, Z / 60);
        if (X > -19 && X < 24 && Z > -80 && Z < 24) {
          const k = 0.85 + 0.3 * n;
          return m > 0.66 ? [0.09, 0.11, 0.04] : [0.225 * k, 0.195 * k, 0.17 * k];
        }
        const g = n * 0.6 + m * 0.4;
        return g > 0.52 ? [0.07, 0.08, 0.055] : g > 0.4 ? [0.135, 0.135, 0.085] : [0.21, 0.18, 0.145];
      };
    for (let j = 0, p = 0; j < h; j++)
      for (let i = 0; i < w; i++, p += 4) {
        const a = ((i + 0.5) / w - 0.5) * 2 * PI,
          e = ((j + 0.5) / h - 0.5) * PI,
          c = Math.cos(e),
          x = c * Math.cos(a),
          y = Math.sin(e),
          z = c * Math.sin(a);
        let q;
        if (y > 0) {
          langit(x, y, z, o);
          q = o;
        } else {
          q = kena(x, y, z);
          const f = halus(0.075, 0.0, -y);
          if (f > 0) {
            langit(x, 0, z, o);
            q = [0, 1, 2].map(k => camp(q[k], o[k] * 0.92, f));
          }
        }
        d[p] = hf(q[0]);
        d[p + 1] = hf(q[1]);
        d[p + 2] = hf(q[2]);
        d[p + 3] = hf(1);
      }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType);
    t.mapping = T.EquirectangularReflectionMapping;
    t.minFilter = t.magFilter = T.LinearFilter;
    t.wrapS = T.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  })();

  // ================= BAHAN DAN MESH =================
  const std = o => new T.MeshStandardMaterial(o),
    beri = (m, nama, f) => {
      const l = m.onBeforeCompile;
      m.onBeforeCompile = (s, r) => {
        l?.call(m, s, r);
        f(s);
      };
      const k = m.customProgramCacheKey?.bind(m);
      m.customProgramCacheKey = () => nama;
      return m;
    };
  // tiap lembar kaca menara: miring sedikit, rona sendiri, beberapa bertirai gulung. Lembar dikenali dari uv yang
  // tidak berulang (16 lembar x 2 lantai)
  const KACALEMBAR = `vec4 lembarIsi() {
      vec2 u = vMapUv * vec2( 16.0, 2.0 ), i = floor( u ), f = u - i;
      float b = f.y < .325 ? 2.0 : f.y < .66 ? 1.0 : 0.0, h = fract( sin( dot( vec3( i, b ), vec3( 12.9898, 78.233,
        37.719 ) ) ) * 43758.5453 );
      return vec4( h, fract( h * 57.31 ), fract( h * 193.7 ), b );
    }
    vec3 lembarMiring( vec3 n ) {
      vec4 h = lembarIsi();
      vec3 up = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz, tg = normalize( cross( up, n ) );
      vec2 f = fract( vMapUv.x * 16.0 ) * vec2( 1.0, 0.0 ) + vec2( - .5, 0.0 );
      return normalize( n + tg * ( ( h.x - .5 ) * .009 + f.x * ( h.z - .5 ) * .008 ) + up * ( ( h.y - .5 ) * .010 ) );
    }
    void lembarWarna( inout vec3 c, float a ) {
      if ( a < .8 ) return;
      vec4 h = lembarIsi();
      vec2 f = fract( vMapUv * vec2( 16.0, 2.0 ) );
      float px = fwidth( vMapUv.x * 16.0 ), kasar = 1.0 - smoothstep( .25, .9, px );
      float tb = min( f.x, 1.0 - f.x ), rk = ( 1.0 - smoothstep( .022, .022 + px * 1.2,
        tb ) ) * ( 1.0 - smoothstep( .5, 1.4, px ) ), fy = fwidth( vMapUv.y * 2.0 ), lt = ( 1.0 - smoothstep( .004,
        .004 + fy * 1.2, abs( f.y - .665 ) ) ) * ( 1.0 - smoothstep( .02, .06, fy ) );
      if ( h.w > 1.5 ) {
        c *= vec3( 2.20, 1.55, 1.32 ) * ( .93 + .14 * h.x * kasar ) * ( 1.0 - .55 * rk );
        return;
        /* pita di muka pelat lantai: hijau pucat keabuan */
      }
      c *= .94 + .13 * h.y * kasar;
      c = mix( c, c * vec3( .92, .98, 1.05 ), h.z );
      float gd = step( .955, h.x ) * step( .33 + .5 * h.y, f.y ) * kasar;
      c = mix( c, vec3( .075, .125, .125 ), gd * .12 );
      c = mix( c, vec3( .10, .15, .15 ), rk * .45 );
      c = mix( c, vec3( .15, .26, .28 ), lt * .75 );
    }
`;
  // alfa peta warna = seberapa logam (.6 rangka .. 1 kaca)
  const kacaS = o => {
    const m = std({ vertexColors: true, metalness: 1, envMap: petaPantul, ...o });
    m.userData.pantul = true;
    return beri(m, 'tultkaca10' + o.roughness + (ringkas ? 'r' : ''), s => {
      // kaca dilihat dari bawah memantulkan langit di atas asrama: pita gelap jadi biru kehijauan (f2); dilihat datar ke barat lebih gelap (b24)
      if (o.roughness < 0.05)
        s.fragmentShader = s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
#ifdef USE_FOG
            {
              float nk = smoothstep( .02, .30, normalize( vFogArah ).y ), gk = 1.0 - smoothstep( .03, .16,
                diffuseColor.g );
              diffuseColor.rgb = diffuseColor.rgb * mix( vec3( .84, .80, .78 ), mix( vec3( .56, .54, .52 ), vec3( .74,
                .86, .78 ), gk ), nk ) + ( vec3( .004, .008, .006 ) * nk + vec3( .003, .010,
                .007 ) * ( 1.0 - nk ) ) * gk;
            }
#endif`,
        );
      if (!ringkas && o.roughness < 0.05)
        s.fragmentShader = s.fragmentShader
          .replace('void main() {', KACALEMBAR + 'void main() {')
          .replace(
            '#include <color_fragment>',
            '#include <color_fragment>\n\tlembarWarna( diffuseColor.rgb, sampledDiffuseColor.a );',
          )
          .replace(
            '#include <normal_fragment_maps>',
            '#include <normal_fragment_maps>\n\tnormal = lembarMiring( normal );',
          );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
            float kacaA = clamp( ( sampledDiffuseColor.a - .6 ) * 2.5, 0.0, 1.0 );
            float roughnessFactor = mix( .6, roughness, smoothstep( .1, .5, kacaA ) );`,
        )
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * kacaA;');
      // pantulan: awan yang sama dengan langit di layar, garis cakrawala berpohon, dan kampus di bawahnya dari peta
      // pantul. Lembar yang miring mematahkannya
      if (!ringkas)
        s.fragmentShader = s.fragmentShader
          .replace('void main() {', `#ifdef USE_FOG${GLSL_SEBERANG}\n#endif\nvoid main() {`)
          .replace(
            '#include <lights_physical_fragment>',
            `#include <lights_physical_fragment>\n\tmaterial.specularColor = max( material.specularColor, vec3( ${o.roughness < 0.05 ? '.030, .074, .080' : '.045, .050, .052'} ) * step( .5, kacaA ) );`,
          )
          .replace(
            '#include <lights_fragment_maps>',
            `#include <lights_fragment_maps>
#if defined( USE_FOG ) && defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
              {
                vec3 kR = inverseTransformDirection( reflect( - geometryViewDir, normal ), viewMatrix ),
                  kP = cameraPosition + vFogArah;
                vec3 lg = gfAmbilLangit( normalize( vec3( kR.x, max( kR.y, .015 ), kR.z ) ), 1.6 );
                float dt = dot( lg, vec3( .3, .6, .1 ) );
                lg = ${o.roughness < 0.05 ? 'mix( lg, vec3( dt ) * vec3( .62, 1.02, 1.42 ), .55 ) * 1.12 * mix( .82, 1.48, smoothstep( .60, .96, lg.r / max( lg.b, 1e-3 ) ) )' : 'mix( lg, vec3( dt ), .7 ) * .30'}; // kaca menara berlapis: birunya lebih pekat dari langit dan awannya samar; jendela kakinya gelap kelabu, seperti di rekaman
                vec3 jh = gfSeberang( kP, kR, lg, ${o.roughness < 0.05 ? '95.0, 1.0' : '34.0, 1.0'} );
                radiance = ${o.roughness < 0.05 ? 'mix( radiance, jh, smoothstep( -.10, -.02, kR.y ) )' : 'jh'};
              }
#endif`,
          );
    });
  };
  // dinding lantai dasar menara mundur 2 m di bawah gelang: teduh, makin gelap ke langit-langit
  const teduhS = (m, nama) =>
    beri(m, nama, s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTd;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTd = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTd;').replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
          {
            float tD = ( 1.0 - smoothstep( 34.9, 35.2, distance( vTd.xz, vec2( ${O[0]}, ${O[1]} ) ) ) ) * step( vTd.y, 4.76 ) * step( 27.0, distance( vTd.xz, vec2( ${O[0]}, ${O[1]} ) ) );
            float tK = mix( 1.0, mix( .66, .40, smoothstep( .3, 4.6, vTd.y ) ), tD );
            reflectedLight.indirectDiffuse *= tK;
            reflectedLight.directDiffuse *= tK;
            reflectedLight.indirectSpecular *= tK;
            reflectedLight.directSpecular *= tK;
          }`,
      );
    });
  // rincian tanah dari gambar/tanah.jpg (semak, tanah kering, sawah), tiga ukuran supaya ulangannya tidak terbaca
  const TANAH = `uniform sampler2D tTanah;
    varying vec2 vLh;
    vec3 tnh( vec2 p ) {
      vec3 a = texture2D( tTanah, p / 23.0 ).rgb, b = texture2D( tTanah, vec2( p.y * .83 + p.x * .56,
        p.y * .56 - p.x * .83 ) / 61.0 ).rgb, c = texture2D( tTanah, vec2( p.x * .94 - p.y * .34,
        p.x * .34 + p.y * .94 ) / 190.0 ).rgb;
      return clamp( .5 + ( a - .5 ) * .85 + ( b - .5 ) * .75 + ( c - .5 ) * .6, 0.0, 1.0 );
    }
    // c = warna dari peta, hj = seberapa hijau, k = kekuatan rincian
    vec3 semakin( vec3 c, vec3 t, float hj, float k ) {
      float a = mix( t.g, t.r, hj );
      vec3 gelap = mix( vec3( .52, .50, .50 ), vec3( .34, .44, .40 ), hj ), terang = mix( vec3( 1.46, 1.42, 1.36 ),
        vec3( 1.95, 1.72, 1.30 ), hj );
      return c * mix( vec3( 1.0 ), mix( gelap, terang, a ), k );
    }`;
  const tanahS = (m, nama, isi) =>
    beri(m, nama, s => {
      s.uniforms.tTanah = { value: gambar.tanah };
      s.uniforms.tRinci = { value: tRinci };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vLh;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLh = position.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tRinci;\n' + TANAH)
        .replace('#include <map_fragment>', isi);
    });
  const lahanS = m =>
    tanahS(
      m,
      'tultlahan5',
      `#include <map_fragment>
        {
          float rJ = clamp( ( sampledDiffuseColor.a - .4 ) / .6, 0.0, 1.0 );
          vec4 rA = texture2D( tRinci, vLh / 1.9 ), rB = texture2D( tRinci, vec2( vLh.y, - vLh.x ) / 8.3 ),
            rC = texture2D( tRinci, vLh / 31.0 );
          vec3 tn = tnh( vLh );
          float rH = mix( .45 + 1.1 * mix( rA.g, rB.g, .35 ), .62 + .76 * rA.r, rJ );
          diffuseColor.rgb *= rH * ( .80 + .40 * rB.b );
          diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 1.04, .99, .87 ), vec3( .88, 1.0, .80 ), smoothstep( .36,
            .62, rC.b * .55 + rB.b * .45 ) ), rJ * .55 );
          diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 1.06, 1.12, .64 ), rJ );
          diffuseColor.rgb = semakin( diffuseColor.rgb, tn, smoothstep( -.10, .22,
            ( diffuseColor.g - diffuseColor.r ) / max( diffuseColor.g, .01 ) ), mix( .30, .92, rJ ) );
          // rumput kering itu cokelat kusam, bukan jingga
          {
            float cL = dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) );
            diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.04, 1.0, .86 ) * cL, .5 * smoothstep( -.04, .22,
              ( diffuseColor.r - diffuseColor.g ) / max( diffuseColor.r, .01 ) ) );
          }
          diffuseColor.a = 1.0;
        }`,
    );
  // peta lahan jauh kasar, jadi tepinya digoyang sedikit; alfa: .5 sawah, .75 semak dan tanah, 1 jalan dan atap
  const jauhS = m =>
    tanahS(
      m,
      'tultjauh3',
      `{
          vec3 tn = tnh( vLh ), tk = texture2D( tTanah, vLh / 7.0 ).rgb;
          vec4 rC = texture2D( tRinci, vLh / 43.0 );
          float dk = clamp( 260.0 / max( 90.0, length( vLh - vec2( -25.0, -30.0 ) ) ), 0.0, 1.0 );
          vec4 sampledDiffuseColor = texture2D( map, vMapUv + ( tk.rg - .5 ) * vec2( .0045, .007 ) * dk );
          diffuseColor.rgb *= sampledDiffuseColor.rgb;
          float al = sampledDiffuseColor.a, sw = 1.0 - smoothstep( .54, .68, al ), kr = smoothstep( .80, .95, al ),
            hj = smoothstep( -.12, .20, ( diffuseColor.g - diffuseColor.r ) / max( diffuseColor.g, .01 ) );
          vec3 sm = semakin( diffuseColor.rgb, tn, hj, .95 ), sa = diffuseColor.rgb * mix( vec3( .62, .72, .60 ),
            vec3( 1.42, 1.28, 1.20 ), texture2D( tTanah, vec2( vLh.x * .996 + vLh.y * .087,
            vLh.y * .996 - vLh.x * .087 ) / 17.0 ).b * .7 + rC.b * .3 ), kd = diffuseColor.rgb * ( .66 + .68 * tn.g );
          {
            float hz = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ), hs = smoothstep( .30, .56, tn.g * .6 + rC.b * .4 );
            sm = mix( sm, hz * vec3( .78, .95, .42 ) * mix( .50, 1.35, tn.r ), ( 1.0 - hj ) * hs * .8 );
          }
          diffuseColor.rgb = mix( mix( sm, sa, sw ) * mix( vec3( 1.0 ), vec3( 1.12, .97, .95 ), hj ), kd,
            kr ) * ( .80 + .40 * rC.b );
          diffuseColor.a = 1.0;
        }`,
    );
  const mats = {
    putih: teduhS(std({ map: tPanel, vertexColors: true, roughness: 0.55 }), 'tultputih'),
    gelang: teduhS(std({ map: tRing, vertexColors: true, roughness: 0.62 }), 'tultgelang'),
    kaca: kacaS({ map: tKaca, normalMap: tKacaN, normalScale: new T.Vector2(0.0625, 0.0625), roughness: 0.03 }),
    pita: kacaS({ map: tPita, roughness: 0.1, metalness: 0.4 }),
    kisi: std({ map: tKisi, vertexColors: true, roughness: 0.6 }),
    polos: teduhS(std({ map: tKusam, vertexColors: true, roughness: 0.82 }), 'tultpolos'),
    aneka: std({ map: tAneka, vertexColors: true, roughness: 0.85 }),
    jaring: std({ map: tJaring, vertexColors: true, roughness: 0.95, transparent: true, side: T.DoubleSide }),
    asrama: std({ map: tAsrama, color: new T.Color(0.8, 0.785, 0.765), vertexColors: true, roughness: 0.78 }),
    genteng: std({ map: tAtap, vertexColors: true, roughness: 0.8 }),
    lahan: lahanS(std({ map: tLahan, roughness: 0.97 })),
    jauh: jauhS(std({ map: tJauh, roughness: 1, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 })),
  };
  const geo = q => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3));
    g.setAttribute(
      'normal',
      new T.Int8BufferAttribute(
        q.n.map(v => Math.round(v * 127)),
        3,
        true,
      ),
    );
    g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3));
    g.setIndex(q.i);
    return g;
  };
  const pasang = (q, m, nama, { lempar = true, terima = true } = {}) => {
    if (!q.i.length) return;
    const o = new T.Mesh(geo(q), m);
    o.name = nama;
    o.castShadow = lempar;
    o.receiveShadow = terima;
    G.add(o);
    return o;
  };
  for (const k in B) pasang(B[k], mats[k], k, { terima: k === 'polos' || k === 'aneka' });
  G.getObjectByName('jaring').renderOrder = 1;
  for (const k in utara) pasang(utara[k], mats[k], k, { terima: false });
  pasang(
    tulisan[0],
    std({ map: tulisan[1], vertexColors: true, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.6 }),
    'tulisan',
    { terima: false },
  );
  for (const k of ['lahan']) {
    const o = pasang(TL, mats.lahan, 'lahandekat', { lempar: false });
    o.userData.gelap = true;
  }
  pasang(TJ, mats.jauh, 'lahanjauh', { lempar: false, terima: false });
  const mx = new T.Matrix4(),
    qt = new T.Quaternion(),
    UP = new T.Vector3(0, 1, 0),
    v3 = (x, y, z) => new T.Vector3(x, y, z),
    inst = (g, m, L, nama, cast = true) => {
      const I = new T.InstancedMesh(g, m, L.length);
      L.forEach((l, i) => {
        I.setMatrixAt(
          i,
          mx.compose(v3(l[0], l[5] || 0, l[1]), qt.setFromAxisAngle(UP, l[2]), l[3] ? v3(...l[3]) : v3(1, 1, 1)),
        );
        if (l[4]) I.setColorAt(i, cc.setRGB(...l[4]));
      });
      I.name = nama;
      I.castShadow = cast;
      I.receiveShadow = cast;
      I.computeBoundingSphere();
      G.add(I);
      return I;
    };
  {
    const L = DORM.map(([x, z, r, f], i) => {
      const k = [1, 0.97, 1.02, 0.96, 0.98, 1.03, 0.97, 1][i % 8];
      return [x, z, r + (f ? PI : 0), null, [k, k * (0.985 + 0.02 * (i % 3)), k * (0.98 + 0.02 * (i % 2))]];
    });
    const lama = inst(
        geo(D.p),
        mats.asrama,
        L.map(l => l.slice(0, 3)),
        'asrama',
      ),
      atap = inst(geo(D.r), mats.genteng, L, 'atapasrama');
    if (!ringkas) {
      // muka dan atap menurut rekaman. Yang lama dipotong sesudah cahaya panggangnya terpasang (dipanggil nyata.js), jadi datanya tetap cocok
      const Q = mukaAsrama(T, uR),
        mm = beri(
          std({ map: tAsrama, color: new T.Color(0.8, 0.785, 0.765), vertexColors: true, roughness: 0.8 }),
          'asramamuka5',
          shaderMuka,
        );
      mm.userData.muka = true;
      inst(
        Q.muka,
        mm,
        L.map(l => l.slice(0, 3)),
        'asrama',
      ).receiveShadow = true;
      const at = inst(Q.atap, mats.genteng, L, 'atapasrama');
      {
        const bh = std({ vertexColors: true, roughness: 0.85 });
        halamanAsrama(T, DORM, GUDANG).forEach((g, i) => {
          inst(g, bh, [[0, 0, 0]], 'halamanasrama', !i).receiveShadow = true;
        });
      }
      {
        const o = new T.Mesh(
          mukaApartemen(T, h => C(h)),
          std({ vertexColors: true, roughness: 0.85 }),
        );
        o.name = 'apartemen';
        o.castShadow = false;
        G.add(o);
      } // satu buah saja, jadi tidak dipecah per petak
      lama.userData.sesudahPanggang = () => {
        const g = lama.geometry,
          P = g.attributes.position,
          I = g.index,
          o = [];
        for (let i = 0; i < I.count; i += 6) {
          const v = [...new Set([0, 1, 2, 3, 4, 5].map(k => I.getX(i + k)))];
          if (!mukaLama(v.map(k => [P.getX(k), P.getY(k), P.getZ(k)])))
            for (let k = 0; k < 6; k++) o.push(I.getX(i + k));
        }
        g.setIndex(o);
      };
      atap.userData.sesudahPanggang = () => atap.removeFromParent();
    }
  }
  // normal tidak dibalik di sisi belakang papan: kedua sisi terkena langit
  let papan;
  {
    const o = new T.Mesh(RM.geo(), bahanSekitar(T, gambar));
    o.name = 'sekitar';
    o.castShadow = o.receiveShadow = false;
    G.add(o);
  }
  // rincian daun untuk pohon jauh: derau tiga ukuran di letak dunianya, melubangi tepi dan memecah permukaan yang mulus
  const DAUNAN = HP
    ? ''
    : `#define DAUNAN
      float acakDaun( vec3 p ) {
        p = fract( p * .3183099 + .1 );
        p *= 17.0;
        return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
      }
      float bintikDaun( vec3 x ) {
        vec3 i = floor( x ), f = fract( x );
        f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( mix( acakDaun( i ), acakDaun( i + vec3( 1, 0, 0 ) ), f.x ), mix( acakDaun( i + vec3( 0, 1,
          0 ) ), acakDaun( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( acakDaun( i + vec3( 0, 0, 1 ) ),
          acakDaun( i + vec3( 1, 0, 1 ) ), f.x ), mix( acakDaun( i + vec3( 0, 1, 1 ) ), acakDaun( i + vec3( 1, 1,
          1 ) ), f.x ), f.y ), f.z );
      }
`;
  {
    const mp = beri(
      std({
        color: new T.Color(0.8, 0.8, 0.72),
        map: gambar.pohon,
        vertexColors: true,
        alphaTest: 0.42,
        side: T.DoubleSide,
        roughness: 1,
      }),
      'tultpapan5',
      s => {
        s.fragmentShader = s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
              #include <map_fragment>
#if defined( USE_FOG ) && defined( DAUNAN )
              {
                vec3 wd = cameraPosition + vFogArah;
                float jd = length( vFogArah ), ad = ( 1.0 - smoothstep( 240.0, 620.0, jd ) ) * max( step( vMapUv.y,
                  .497 ), smoothstep( -.004, .012, diffuseColor.g - diffuseColor.r ) ), b1 = bintikDaun( wd * 1.35 ),
                  b2 = bintikDaun( wd * 3.4 + 7.0 ), b3 = bintikDaun( wd * mix( 9.0, 3.9, smoothstep( 40.0, 170.0,
                  jd ) ) + 3.0 ), bd = clamp( ( b1 * .24 + b2 * .28 + b3 * .48 - .5 ) * 1.7 + .5, 0.0, 1.0 );
                float b0 = .5;
#ifndef GF_HEMAT
                vec3 w0 = wd * 1.6;
                w0 += 1.7 * sin( w0.zxy * .61 );
                b0 += dot( sin( w0 ), vec3( .17 ) );
#endif
                vec2 lp = abs( fract( vMapUv * vec2( 4.0, 2.0 ) ) - .5 ) * 2.0;
                float tp = length( lp );
                if ( diffuseColor.a < .42 + .56 * ad * smoothstep( .40, .62,
                  bd ) || ad * tp > .62 + .75 * ( b0 * .45 + bd * .55 - .28 ) ) discard;
                /* tepinya digerogoti: tiap gumpal bertepi daun,
                  tidak lagi bulat rapi */ float ht = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) );
                vec3 dd = mix( vec3( .054, .081, .028 ), vec3( .078, .104, .034 ), clamp( vColor.r * 1.4 - .45, 0.0,
                  1.0 ) ) * ( .45 + .75 * vColor.g ) * ( .82 + .55 * min( ht, .5 ) );
                diffuseColor.rgb = mix( diffuseColor.rgb, dd * mix( .30, 1.62, smoothstep( .24, .74, bd ) ) * mix( .66,
                  1.20, smoothstep( .25, .72, b0 ) ), ad );
              }
#endif
              {
                vec3 gn = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
                if ( abs( dot( gn, normalize( vViewPosition ) ) ) < .09 ) discard;
                float lm = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) );
                diffuseColor.rgb = mix( vec3( lm ), diffuseColor.rgb, 1.05 ) * vec3( .82, .89, .58 ) * mix( .74, 1.0,
                  smoothstep( 50.0, 260.0, length( vViewPosition ) ) );
                /* yang dekat segelap tajuk sungguhan di sebelahnya */
#ifdef USE_FOG
                // dari jauh sela gelap antar daun ikut terbaur, hijaunya kusam
                diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .80, .82, .62 ) * lm, .62 * smoothstep( 160.0, 420.0,
                  length( vFogArah ) ) );
#endif
                /* zaitun berdebu, sama dengan tajuk dekat */
              }`,
          )
          .replace(
            '#include <normal_fragment_begin>',
            'vec3 normal = normalize( vNormal );\n\tvec3 nonPerturbedNormal = normal;',
          )
          .replace('void main() {', DAUNAN + 'void main() {');
      },
    );
    const jenis = (x, z) => {
        const q = Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1;
        return q < 0.4 ? 0 : q < 0.76 ? 2 : 3; /* gambar 1 bentuknya seperti sehelai daun, tidak dipakai */
      },
      berisi = (x, z) => !HP && Math.hypot(Math.max(0, -520 - x, x - 20), Math.max(0, -140 - z, z - 560)) < 230,
      bagi = (L, w) =>
        [GP, GP2, GP3, GP4, ...GD]
          .map((Q, k) => {
            const l = L.filter(q => jenis(q[0], q[1]) === k % 4 && berisi(q[0], q[1]) === k > 3);
            return l.length ? inst(geo(Q), mp, l, w, false) : null;
          })
          .filter(Boolean);
    // gambar pohon pipih hanya untuk yang jauh: yang bisa didekati pejalan kaki ditanam sungguhan di tengah.js dan plaza.js
    const diTechno = (x, z) => !HP && x > -112 && x < -48 && z > 240 && z < 306; // di sini pohon sungguhan dari tengah.js
    const BJ = jelajah.batas.map(([x, z]) => [x + 11.85, z + 4.6]),
      jauhJalan = (l, t = 0) => {
        const [x, z] = l;
        if (dalam(x, z, BJ) || diTechno(x, z) || adaRumah.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]))
          return false;
        return (
          !t ||
          BJ.every((a, i) => {
            const b = BJ[(i + 1) % BJ.length],
              X = b[0] - a[0],
              Z = b[1] - a[1],
              u = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z || 1)));
            return Math.hypot(x - a[0] - X * u, z - a[1] - Z * u) > t;
          })
        );
      };
    bagi(
      POHON.filter(l => !diKompleks(l[0], l[1]) && jauhJalan(l, 13)),
      'pohonjauh',
    );
    inst(
      geo(GS),
      mp,
      SEMAK.filter(l => !diKompleks(l[0], l[1]) && jauhJalan(l)),
      'semakjauh',
      false,
    );
    inst(
      geo(GB),
      mp,
      PISANG.filter(l => !diKompleks(l[0], l[1])),
      'pisang',
      false,
    );
    // pohon jauh untuk siluet daerah lain: [x, z, lebar, tinggi]
    papan = daftar => {
      const g = new T.Group();
      for (const m of bagi(
        daftar
          .filter(q => !diTechno(q[0], q[1]))
          .map(([x, z, w, h, y = -0.1], i) => {
            w = Math.max(w, h * 0.92);
            /* gambar yang digencet terlihat seperti sehelai daun */ const k = 0.46 + 0.3 * ((i * 0.618) % 1);
            return [x, z, i * 2.4, [w, h, w], [k, k * 1.02, k * 0.95], y];
          }),
        'pohonjauh',
      ))
        g.add(m);
      return g;
    };
  }
  {
    const g = new T.BufferGeometry(),
      p = [],
      u = [],
      ix = [];
    for (const [r, H, l, n] of [
      [760, 15, 0, 48],
      [1700, 36, 1, 48],
    ]) {
      const o = p.length / 3;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * 2 * PI;
        for (const y of [0, 1]) {
          p.push(JC[0] + Math.cos(a) * r, y ? H : -1.5, JC[1] + Math.sin(a) * r);
          u.push((i / n) * (l ? 3 : 4), 1 - (l * 0.5 + (y ? 0.008 : 0.492)));
        }
        if (i) ix.push(o + i * 2 - 2, o + i * 2, o + i * 2 - 1, o + i * 2, o + i * 2 + 1, o + i * 2 - 1);
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    const m = new T.Mesh(
      g,
      beri(
        new T.MeshBasicMaterial({ map: tCakra, alphaTest: 0.5, side: T.DoubleSide, color: 0xffffff }),
        'tultcakrawala',
        s => {
          // lapis dekat memotong ladang di gerbang depan: hilang kalau kurang dari 520 m, di situ kotanya sungguhan
          s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying float vJk;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvJk = length( mvPosition.xyz );');
          s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying float vJk;')
            .replace('#include <map_fragment>', '#include <map_fragment>\n\tif ( vJk < 520.0 ) discard;');
        },
      ),
    );
    m.name = 'cakrawala';
    G.add(m);
  }
  guna.jalan = diJalan;
  G.userData = {
    papan,
    guna,
    menara: { pusat: O, radius: [30.7, 36.2], atap: YA, puncak: 102, podium: 18.2, lantai: FL },
  };
  return G;
}
