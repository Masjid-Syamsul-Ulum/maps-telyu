// Bahan khusus gedung H (GSG): genteng tanah liat tua, tembok cat krem yang terawat, dan lisplang merah yang sudah pudar (foto 72 sampai 82
// dan 151 sampai 159).
// Pasangannya ada di tampilan/nyata/isi-tua.js (jenis 'gentengtua' dan 'temboktua'). Tidak memakai R/rnd bersama, jadi bangunan lain tidak bergeser.
//   const T2 = tua(T, D, K);  T2.pakai();  gedungH(D, F, K);  T2.selesai();   // di antaranya semua 'genteng' dan 'tembok' milik D dialihkan ke bahan ini
import { undi } from '../../perkakas/fasad.js';
import { KEPING } from '../../tampilan/nyata/isi-tua.js';

function bahanTua(T, K) {
  const B = K.BAHAN;
  if (B.gentengtua) return;
  const asal = B.genteng[1],
    aniso = asal.map.anisotropy;
  // gambar untuk mutu paling ringan dan HP: 32 x 24 keping (7,2 m), bayangannya sudah dilukis. Kanvas +y = ke arah puncak atap
  const c = document.createElement('canvas'),
    N = (c.width = c.height = 512),
    g = c.getContext('2d'),
    a = N / 32,
    b = N / 24;
  for (let j = 0; j < 24; j++)
    for (let i = 0; i < 32; i++) {
      const u = undi(i, j + 700),
        v = 178 + 62 * (u - 0.5) + 26 * (undi(i >> 2, (j >> 1) + 740) - 0.5),
        x = i * a,
        y = j * b,
        l = g.createLinearGradient(x, 0, x + a, 0),
        q = (k, h = 0) => `rgb(${(v * k + h) | 0},${(v * k) | 0},${(v * k - h) | 0})`,
        h = 10 * (undi(i, j + 780) - 0.5);
      l.addColorStop(0, q(0.8));
      l.addColorStop(0.3, q(1, h));
      l.addColorStop(0.6, q(1.08, h));
      l.addColorStop(1, q(0.78));
      g.fillStyle = l;
      g.fillRect(x, y, a + 0.5, b + 0.5);
      g.fillStyle = 'rgba(20,14,10,.42)';
      g.fillRect(x, y + b - 3.4 - 1.4 * u, a, 2.6);
      g.fillStyle = 'rgba(255,240,220,.13)';
      g.fillRect(x + 2, y, a - 4, 2.4);
    }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = aniso;
  t.colorSpace = T.SRGBColorSpace;
  B.gentengtua = [
    'gentengtua',
    new T.MeshStandardMaterial({ vertexColors: true, map: t, roughness: 0.92, side: T.DoubleSide }),
    7.2,
  ];
  B.temboktua = [
    'temboktua',
    new T.MeshStandardMaterial({ vertexColors: true, map: B.tembok[1].map, roughness: 0.86 }),
    6,
  ];
}

export function tua(T, D, K) {
  bahanTua(T, K);
  const atap = [],
    catat = (b, P, n, w) => {
      if (b === 'gentengtua') atap.push({ P, n: n[1] < 0 ? n.map(v => -v) : n, w });
    };
  return {
    pakai: (tembok = true) => D.sulih({ genteng: 'gentengtua', ...(tembok ? { tembok: 'temboktua' } : {}) }, catat),
    selesai() {
      D.sulih();
      if (!K.ringkas) rapikan(D, atap);
      atap.length = 0;
    },
  };
}

// bubungan dan tepi bawah atap dari bidang-bidang yang tercatat: rusuk yang dipakai dua bidang = bubungan, rusuk mendatar paling bawah = deretan ujung genteng
function rapikan(D, atap) {
  const G = 'gentengtua',
    kunci = p => p.map(v => v.toFixed(2)).join(),
    rusuk = new Map(),
    tambah = (p, d, k) => p.map((v, i) => v + d[i] * k),
    sil = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    antara = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let no = 0;
  for (const q of atap) {
    if (q.n[1] < 0.3) continue;
    const { P, n } = q,
      bawah = Math.min(...P.map(p => p[1])),
      pusat = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length);
    P.forEach((a, i) => {
      const e = P[(i + 1) % P.length],
        L = Math.hypot(...a.map((v, k) => v - e[k]));
      if (L < 0.5) return;
      const A = kunci(a),
        E = kunci(e),
        k = A < E ? A + '|' + E : E + '|' + A;
      (rusuk.get(k) || rusuk.set(k, []).get(k)).push({ a, e, L, n, w: q.w, pusat });
      if (Math.abs(a[1] - bawah) < 0.01 && Math.abs(e[1] - bawah) < 0.01) ujung(a, e, n, q.w);
    });
  }
  // ujung genteng: lidah membulat yang menjorok beberapa senti dan tidak sama panjang. Hanya selasar depan dan tritisan belakang, yang terlihat dari dekat
  function ujung(a, e, n, w) {
    const l = Math.hypot(n[0], n[2]) || 1,
      h = [n[0] / l, n[2] / l],
      depan = a[0] > -744 && a[1] < 4 && h[0] > 0.8,
      belakang = a[0] < -815 && h[0] < -0.8;
    if (!depan && !belakang) return;
    const x = p => -p[0] * h[1] + p[2] * h[0],
      turun = [h[0] * n[1], -l, h[1] * n[1]],
      x0 = x(a),
      x1 = x(e),
      k0 = Math.ceil(Math.min(x0, x1) / KEPING[0]),
      k1 = Math.floor(Math.max(x0, x1) / KEPING[0]);
    for (let k = k0; k < k1; k++) {
      const p = s => antara(a, e, ((k + s) * KEPING[0] - x0) / (x1 - x0)),
        d = 0.07 + 0.06 * undi(k, 811),
        y = 0.045 + 0.02 * undi(k, 812),
        q = (s, j, t) => tambah(tambah(p(s), turun, j), n, t);
      D.bidang(
        G,
        [q(0.04, -0.05, y), q(0.96, -0.05, y), q(0.88, d * 0.7, y), q(0.5, d, y + 0.03), q(0.12, d * 0.7, y)],
        n,
        w,
      );
    }
  }
  for (const R of rusuk.values()) {
    if (R.length !== 2) continue;
    const [p, q] = R,
      { a, e, L } = p,
      d = e.map((v, i) => (v - a[i]) / L),
      tengah = antara(a, e, 0.5),
      sisi = R.map(r => {
        let s = sil(r.n, d);
        if (
          dot(
            s,
            r.pusat.map((v, i) => v - tengah[i]),
          ) < 0
        )
          s = s.map(v => -v);
        return s;
      });
    if (sisi[0][1] > 0 || sisi[1][1] > 0.01) continue; // cekung: talang, bukan bubungan
    const atas = p.n.map((v, i) => (v + q.n[i]) / 2),
      rendah = a[1] <= e[1] ? a : e,
      tinggi = rendah === a ? e : a,
      n = Math.max(1, Math.round(L / 0.42));
    no++;
    for (let k = 0; k < n; k++) {
      const u = undi(k, 830 + no),
        A = antara(rendah, tinggi, Math.max(0, k / n - 0.012)),
        E = antara(rendah, tinggi, (k + 1) / n),
        t = 0.085 + 0.02 * u,
        abu = 0.058 + 0.024 * undi(k, 860 + no),
        c = [abu * 1.12, abu * 0.86, abu * 0.72]; // topi bubungan ditutup adukan, sedikit lebih pucat daripada gentengnya
      R.forEach((r, i) => {
        const s = sisi[i],
          w = 0.15 + 0.02 * u;
        D.bidang(
          G,
          [
            tambah(tambah(A, s, w), r.n, 0.03),
            tambah(A, atas, t),
            tambah(E, atas, t - 0.03),
            tambah(tambah(E, s, w - 0.03), r.n, 0.02),
          ],
          r.n,
          c,
        );
      });
    }
  }
}
