// Alat hitung lahan parkir: pengundi berurutan, garis yang dihaluskan, kanvas, derau, dan butiran halus untuk bahan tanah.
// Semua fungsi murni; undian ikut urutan panggilan pengundinya, jadi urutan memanggil rng() yang sama jangan diubah.

export function rng(s) {
  return () => (
    (s = Math.imul(s ^ (s >>> 15), 1 | s)),
    (s ^= s + Math.imul(s ^ (s >>> 7), 61 | s)),
    ((s ^ (s >>> 14)) >>> 0) / 4294967296
  );
}
export function smooth(p, closed, step = 0.65) {
  // Catmull-Rom di lengkungan, sudut tajam dibiarkan tajam
  const n = p.length,
    out = [],
    sharp = i => {
      if (!closed && (i === 0 || i === n - 1)) return true;
      const A = p[(i - 1 + n) % n],
        B = p[i],
        C = p[(i + 1) % n],
        u = [B[0] - A[0], B[1] - A[1]],
        v = [C[0] - B[0], C[1] - B[1]];
      return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > 0.85;
    };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const P = p[i],
      Q = p[(i + 1) % n],
      L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      O = sharp(i) ? P : p[(i - 1 + n) % n],
      R = sharp((i + 1) % n) ? Q : p[(i + 2) % n],
      k = L > 5 ? 1 : Math.max(1, Math.round(L / 0.22)),
      d1 = Math.max(0.01, Math.hypot(P[0] - O[0], P[1] - O[1])),
      d3 = Math.max(0.01, Math.hypot(R[0] - Q[0], R[1] - Q[1])),
      m1 = [0, 1].map(j => (O === P ? Q[j] - P[j] : (((P[j] - O[j]) / d1 + (Q[j] - P[j]) / L) / 2) * L)),
      m2 = [0, 1].map(j => (R === Q ? Q[j] - P[j] : (((Q[j] - P[j]) / L + (R[j] - Q[j]) / d3) / 2) * L));
    for (let j = 0; j < k; j++) {
      const t = j / k,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1].map(
          c => (2 * t3 - 3 * t2 + 1) * P[c] + (t3 - 2 * t2 + t) * m1[c] + (-2 * t3 + 3 * t2) * Q[c] + (t3 - t2) * m2[c],
        ),
      );
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}
// ---------- alat bikin tekstur (semua digambar sendiri di sini, tanpa berkas gambar)
export const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};
export const acak = (n, s) => {
  const r = rng(s),
    o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = r();
  return o;
};
export function kabur(s, w, h, r, wrap = true) {
  // rata-rata kotak; wrap = tepi tersambung
  r = Math.max(1, Math.round(r));
  const t = new Float32Array(w * h),
    o = new Float32Array(w * h),
    k = 1 / (2 * r + 1),
    X = x => (wrap ? ((x % w) + w) % w : x < 0 ? 0 : x >= w ? w - 1 : x),
    Y = y => (wrap ? ((y % h) + h) % h : y < 0 ? 0 : y >= h ? h - 1 : y);
  for (let y = 0; y < h; y++) {
    const b = y * w;
    let a = 0;
    for (let x = -r; x <= r; x++) a += s[b + X(x)];
    for (let x = 0; x < w; x++) {
      t[b + x] = a * k;
      a += s[b + (x + r + 1 < w ? x + r + 1 : X(x + r + 1))] - s[b + (x - r >= 0 ? x - r : X(x - r))];
    }
  }
  const ac = new Float32Array(w);
  for (let y = -r; y <= r; y++) {
    const b = Y(y) * w;
    for (let x = 0; x < w; x++) ac[x] += t[b + x];
  }
  for (let y = 0; y < h; y++) {
    const b = y * w,
      p = Y(y + r + 1) * w,
      q = Y(y - r) * w;
    for (let x = 0; x < w; x++) {
      o[b + x] = ac[x] * k;
      ac[x] += t[p + x] - t[q + x];
    }
  }
  return o;
}
export function baku(a) {
  let m = 0,
    v = 0;
  const n = a.length;
  for (let i = 0; i < n; i++) m += a[i];
  m /= n;
  for (let i = 0; i < n; i++) v += (a[i] - m) * (a[i] - m);
  v = 1 / Math.sqrt(v / n || 1);
  for (let i = 0; i < n; i++) a[i] = (a[i] - m) * v;
  return a;
} // rata 0, simpangan 1
const SL = 1.2; // kemiringan terbesar yang disimpan di tekstur
// Butiran halus 1,1 m, lapisan 0 susunan tekstur (lapisan lain = foto, lihat tampilan/bahan.js). R,G = kemiringan, B = akar(terang/2), A = topeng bercak
export function butir(N) {
  const M = N * N,
    o = new Uint8Array(M * 4),
    z = N / 1024,
    w0 = acak(M, 3),
    n0 = baku(Float32Array.from(w0)),
    n1 = baku(kabur(w0, N, N, 1)),
    lem = (s, r) => baku(kabur(kabur(acak(M, s), N, N, r * z), N, N, r * z)),
    n2 = lem(5, 3),
    n3 = lem(7, 12),
    n4 = lem(9, 46),
    H = new Float32Array(M),
    k = 127.5 / SL / ((2 * 1.1) / N);
  for (let i = 0; i < M; i++) H[i] = (n1[i] * 0.55 + n2[i] * 0.5) * 0.0011 + n0[i] * 0.0001;
  for (let y = 0, i = 0; y < N; y++) {
    const u = ((y + N - 1) % N) * N,
      d = ((y + 1) % N) * N,
      c = y * N;
    for (let x = 0; x < N; x++, i++) {
      const s = n1[i] * 0.55 + n2[i] * 0.5,
        l = Math.min(2, Math.max(0, 0.96 + 0.17 * s + 0.09 * n0[i] + (s > 1.25 ? 0.34 : 0) - (s < -1.15 ? 0.26 : 0))),
        a = 0.5 + 0.075 * n1[i] + 0.055 * n2[i] + 0.095 * n3[i] + 0.035 * n4[i] - (n1[i] < -2.25 ? 0.2 : 0),
        j = v => (v < 0 ? 0 : v > 255 ? 255 : v);
      o[i * 4] = j(127.5 + (H[c + ((x + 1) % N)] - H[c + ((x + N - 1) % N)]) * k);
      o[i * 4 + 1] = j(127.5 + (H[d + x] - H[u + x]) * k);
      o[i * 4 + 2] = Math.sqrt(l / 2) * 255;
      o[i * 4 + 3] = j(a * 255);
    }
  }
  return o;
}
