// Pengundi acak, warna, kanvas gambar, dan derau yang dipakai semua bagian TULT.
// Cara pakai: siapkanAlat(bersama), dipanggil berurutan oleh ../buildings.js.
// Dipanggil paling awal. Pengundinya satu dan berurutan: acak.seed boleh diganti, tapi jangan menambah panggilan rnd() di tengah.
import { kumpulan, pudar } from '../sekitar.js';

export function siapkanAlat(bersama) {
  const { T, aniso, max } = bersama;

  const RM = kumpulan(T); // rumah dan gedung pengisi, satu mesh satu lembar gambar
  const G = new T.Group();
  G.name = 'gedung';
  const acak = { seed: 11 };
  const rnd = () => {
    acak.seed = (acak.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(acak.seed ^ (acak.seed >>> 15), 1 | acak.seed);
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
  // warna terukur di rekaman (pajanan c67/a121) -> warna bahan untuk bidang mendatar: kebalikan lengkung nada di tampilan/cahaya.js,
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

  Object.assign(bersama, {
    W1,
    PI,
    camp,
    C,
    cv,
    R,
    css,
    tabur,
    kA,
    kV,
    kH,
    luntur,
    rnd,
    alfa,
    QT,
    derau,
    NN,
    ambil,
    klem,
    halus,
    aV,
    aW,
    acak,
    HP,
    ny,
    nL,
    aH,
    S2L,
    RM,
    L2S,
    G,
    cc,
  });
}
