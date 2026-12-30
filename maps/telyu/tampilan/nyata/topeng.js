// Topeng ubin untuk kotoran: derau, butiran, garis air, dan daun gugur dalam satu tekstur, digambar sekali.
// Dipakai tampilan/nyata/ (topeng) serta peta.js dan serasah.js (rng).

export function rng(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- topeng ubin (dibuat sekali, dipakai bersama)
// R derau lembut (rata 0..1)   G butiran halus   B garis air tegak   A daun gugur (tiap helai satu nilai acak, 0 = kosong)
let TOPENG = null;
export function topeng(T, hp, aniso) {
  if (TOPENG) return TOPENG;
  const N = hp ? 256 : 512,
    n2 = N * N,
    r = rng(41),
    H = x => x * x * (3 - 2 * x);
  const derau = (cx, cy, okt, sd, turun = 0.56) => {
    const o = new Float32Array(n2),
      q = rng(sd);
    let am = 1;
    for (let k = 0; k < okt; k++) {
      const a = cx << k,
        b = cy << k,
        g = new Float32Array(a * b).map(() => q()),
        X0 = new Int32Array(N),
        X1 = new Int32Array(N),
        SX = new Float32Array(N);
      for (let x = 0; x < N; x++) {
        const f = (x / N) * a;
        X0[x] = f | 0;
        X1[x] = (X0[x] + 1) % a;
        SX[x] = H(f - X0[x]);
      }
      for (let y = 0, i = 0; y < N; y++) {
        const f = (y / N) * b,
          y0 = f | 0,
          y1 = ((y0 + 1) % b) * a,
          sy = H(f - y0),
          ya = y0 * a;
        for (let x = 0; x < N; x++, i++) {
          const u = SX[x],
            A = g[ya + X0[x]],
            B = g[ya + X1[x]],
            C = g[y1 + X0[x]],
            D = g[y1 + X1[x]];
          o[i] += am * (A + (B - A) * u + (C + (D - C) * u - A - (B - A) * u) * sy);
        }
      }
      am *= turun;
    }
    return o;
  };
  const rata = o => {
    let a = 1e9,
      b = -1e9;
    for (const v of o) {
      if (v < a) a = v;
      if (v > b) b = v;
    }
    const K = 2048,
      h = new Float32Array(K + 1),
      k = (K - 1) / (b - a || 1);
    for (let i = 0; i < o.length; i++) h[(((o[i] - a) * k) | 0) + 1]++;
    for (let i = 1; i <= K; i++) h[i] += h[i - 1];
    for (let i = 0; i < o.length; i++) o[i] = h[(((o[i] - a) * k) | 0) + 1] / o.length;
    return o;
  };
  const R = rata(derau(4, 4, 5, 3)),
    G = derau(64, 64, 2, 9),
    G2 = new Float32Array(n2).map(() => r()),
    G3 = rata(G.map((v, i) => v * 0.55 + (G2[i] + G2[(i + 1) % n2] + G2[(i + N) % n2]) * 0.15));
  // garis air: banyak alur tegak dengan pangkal, panjang dan lebar acak
  const B = new Float32Array(n2),
    lw = N / 256;
  for (let k = 0; k < 330; k++) {
    const x0 = r() * N,
      y0 = r() * N,
      L = N * (0.1 + 0.55 * r() * r()),
      w = (0.7 + 2.6 * r() * r()) * lw,
      s = 0.35 + 0.65 * r(),
      g = (r() - 0.5) * 3 * lw;
    for (let t = 0; t < L; t++) {
      const e = Math.min(1, t / (L * 0.06)) * Math.pow(1 - t / L, 0.8) * s,
        cx = x0 + g * Math.sin((t / N) * 9 + k),
        y = ((((y0 - t) | 0) % N) + N) % N,
        a = Math.ceil(w * 2);
      for (let d = -a; d <= a; d++) {
        const X = (((Math.round(cx) + d) % N) + N) % N,
          j = Math.round(cx) + d - cx;
        B[y * N + X] += e * Math.exp((-j * j) / (w * w));
      }
    }
  }
  const BH = derau(48, 6, 3, 17);
  for (let i = 0; i < n2; i++) B[i] = B[i] * 0.8 + BH[i] * 0.55;
  rata(B);
  // daun gugur: helai lonjong bertumpuk, tiap helai satu nilai acak supaya kepadatannya bisa diatur di shader
  const A = new Float32Array(n2);
  for (let k = 0; k < 1150; k++) {
    const x0 = r() * N,
      y0 = r() * N,
      a = (3.2 + 3.4 * r()) * lw,
      b = a * (0.34 + 0.22 * r()),
      q = r() * 6.283,
      c = Math.cos(q),
      z = Math.sin(q),
      id = 0.12 + 0.88 * r(),
      bk = (r() - 0.5) * 0.5,
      e = Math.ceil(a);
    for (let dy = -e; dy <= e; dy++)
      for (let dx = -e; dx <= e; dx++) {
        const u = (dx * c + dy * z) / a;
        if (u < -1 || u > 1) continue;
        const w = (-dx * z + dy * c) / b + bk * (1 - u * u),
          l = (1 - u * u) * (1 - 0.35 * u);
        if (Math.abs(w) < l) A[(((((y0 + dy) | 0) % N) + N) % N) * N + (((((x0 + dx) | 0) % N) + N) % N)] = id;
      }
  }
  const d = new Uint8Array(n2 * 4);
  for (let i = 0, p = 0; i < n2; i++, p += 4) {
    d[p] = R[i] * 255;
    d[p + 1] = G3[i] * 255;
    d[p + 2] = B[i] * 255;
    d[p + 3] = A[i] * 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = Math.min(aniso, hp ? 2 : 4);
  t.needsUpdate = true;
  return (TOPENG = t);
}
