// Pengumpul bentuk lahan: datar (permukaan), garis (pita sepanjang garis), dan kanstin.
// Semuanya hanya menambah titik ke wadah; mesh baru dibuat di susun.js. Dipakai juga oleh lantai daerah lain.

// R = pengundi bersama, dipakai untuk nomor warna kanstin yang tidak disebut
export function siapkanPengumpul(T, { R }) {
  // ---------- kumpulan segitiga datar; lapisan kecil = paling atas, digambar lebih dulu supaya yang tertutup tidak ikut dihitung
  // datar = segitiga permukaan, kanstin = titik kanstin; ditukar sementara waktu lantai daerah lain dikumpulkan
  const wadah = { datar: [], kanstin: { p: [], n: [], u: [], k: [], i: [] } };
  function datar(jenis, lp, pts, y = 0, { a = 0, o = [0, 0], m = 1, e, sd = 0, lubang = [] } = {}) {
    const V2 = q => new T.Vector2(q[0], -q[1]);
    let P = pts.filter((q, i) => {
      const r = pts[(i + 1) % pts.length];
      return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-4;
    });
    if (T.ShapeUtils.isClockWise(P.map(V2))) P = [...P].reverse();
    const Hh = lubang.map(h => (T.ShapeUtils.isClockWise(h.map(V2)) ? h : [...h].reverse())),
      f = T.ShapeUtils.triangulateShape(
        P.map(V2),
        Hh.map(h => h.map(V2)),
      ),
      all = [P, ...Hh].flat(),
      c = Math.cos(a),
      s = Math.sin(a);
    wadah.datar.push({
      lp,
      f,
      v: all.map(([x, z]) => {
        const X = x - o[0],
          Z = z - o[1],
          E = e ? e(x, z) : [0, 0];
        return [x, y, z, X * c + Z * s, (-X * s + Z * c) * m, jenis + sd / 64, lp, a, m, E[0], E[1]];
      }),
    });
  }
  // pita sepanjang garis: u melintang, v sepanjang; pola batako tetap memakai koordinat lajur
  function garis(jenis, lp, p, w, y = 0, { pola, sd = 0, bilas = 1 } = {}) {
    const v = [],
      f = [];
    let s = 0;
    for (let i = 0; i < p.length; i++) {
      const A = p[Math.max(0, i - 1)],
        C = p[Math.min(p.length - 1, i + 1)],
        L = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1,
        t = [(C[0] - A[0]) / L, (C[1] - A[1]) / L],
        n = [-t[1], t[0]];
      if (i) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      for (const e of [-1, 1]) {
        const x = p[i][0] + (n[0] * e * w) / 2,
          z = p[i][1] + (n[1] * e * w) / 2;
        if (pola) {
          const c = Math.cos(pola.a),
            q = Math.sin(pola.a),
            X = x - pola.o[0],
            Z = z - pola.o[1];
          v.push([
            x,
            y,
            z,
            X * c + Z * q,
            (-X * q + Z * c) * pola.m,
            jenis + sd / 64,
            lp,
            pola.a,
            pola.m,
            (e * w) / 2,
            w / 2 - 0.004,
          ]);
        } else v.push([x, y, z, (e * w) / 2, s, jenis + sd / 64, lp, Math.atan2(n[1], n[0]), -1, e * bilas, s]);
      }
      if (i) {
        const o = i * 2;
        // di tikungan tajam jalurnya terlipat; segitiganya dibalik supaya semua tetap menghadap ke atas (pengangkat lereng mengandalkannya)
        for (const k of [
          [o - 2, o - 1, o],
          [o - 1, o + 1, o],
        ]) {
          const [A, B, C] = k.map(q => v[q]);
          f.push((B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]) > 0 ? [k[0], k[2], k[1]] : k);
        }
      }
    }
    wadah.datar.push({ lp, f, v });
  }
  // ---------- kanstin: satu badan menerus, balok dan sambungan dari shader
  function kanstin(p, closed, { h = 0.15, w = 0.17, jenis = 0, y = 0, sisi = 0, bl = 0.62, sd = (R() * 60) | 0 } = {}) {
    const P = closed ? [...p, p[0]] : p,
      L = [0];
    (wadah.kanstin.g ||= []).push([P, closed, sisi, h, w, y, jenis]);
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[L.length - 1],
      nb = Math.max(1, Math.round(tot / bl / 2)) * 2,
      q = wadah.kanstin;
    let ls = 0;
    if (closed)
      for (let i = 0; i < p.length; i++) {
        const r = p[(i + 1) % p.length];
        ls += p[i][0] * r[1] - r[0] * p[i][1];
      }
    const sg = sisi || (ls > 0 ? -1 : 1); // sg: arah sisi jalan pada normal kiri
    // penampang: kaki jalan miring, rusuk tumpul, muka atas, rusuk kebun, kaki kebun
    const c = 0.018,
      m = jenis ? 0.006 : 0.024,
      pr = [
        [w / 2 + m, 0, 1, m / h],
        [w / 2 - 0.002, h - c, 1, m / h],
        [w / 2 - c, h, 0.0, 1],
        [-w / 2 + c, h, 0, 1],
        [-w / 2 + 0.002, h - c, -1, 0.02],
        [-w / 2, 0, -1, 0.02],
      ],
      np = pr.length;
    let kel = [0];
    for (let i = 1; i < np; i++) kel.push(kel[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1]));
    const cut = [];
    for (let i = 0; i < P.length; i++) {
      const A = closed && i === 0 ? P[P.length - 2] : P[Math.max(0, i - 1)],
        B = P[i],
        C = closed && i === P.length - 1 ? P[1] : P[Math.min(P.length - 1, i + 1)];
      let t1 = [B[0] - A[0], B[1] - A[1]],
        t2 = [C[0] - B[0], C[1] - B[1]];
      const l1 = Math.hypot(...t1),
        l2 = Math.hypot(...t2);
      t1 = l1 ? t1.map(v => v / l1) : t2.map(v => v / l2);
      t2 = l2 ? t2.map(v => v / l2) : t1;
      const cs = t1[0] * t2[0] + t1[1] * t2[1];
      if (cs < 0.8) {
        const bx = [t1[0] + t2[0], t1[1] + t2[1]],
          lb = Math.hypot(...bx) || 1,
          k = 1 / Math.max(0.45, Math.sqrt((1 + cs) / 2));
        for (const t of [t1, t2])
          cut.push({ q: B, n: [(-bx[1] / lb) * k, (bx[0] / lb) * k], m: [-t[1], t[0]], s: L[i] });
      } else {
        const bx = [t1[0] + t2[0], t1[1] + t2[1]],
          lb = Math.hypot(...bx),
          n = [-bx[1] / lb, bx[0] / lb];
        cut.push({ q: B, n, m: n, s: L[i] });
      }
    }
    cut.forEach((C, i) => {
      const o = q.p.length / 3;
      for (let j = 0; j < np; j++) {
        const [r, yy, nx, ny] = pr[j],
          l = Math.hypot(nx, ny);
        q.p.push(C.q[0] + C.n[0] * r * sg, y + yy, C.q[1] + C.n[1] * r * sg);
        q.n.push((C.m[0] * sg * nx) / l, ny / l, (C.m[1] * sg * nx) / l);
        q.u.push(C.s, kel[j] + sd * 0.37);
        q.k.push((C.s / tot) * nb, r / (w / 2), yy - h, jenis + sd / 64);
      }
      if (i)
        for (let j = 0; j < np - 1; j++) {
          const A = o - np + j,
            B = o + j;
          sg > 0 ? q.i.push(A, B, A + 1, B, B + 1, A + 1) : q.i.push(A, A + 1, B, B, A + 1, B + 1);
        }
    });
    if (!closed)
      for (const [i, C] of [
        [0, cut[0]],
        [1, cut[cut.length - 1]],
      ]) {
        const o = q.p.length / 3,
          t = [C.m[1] * (i ? 1 : -1), -C.m[0] * (i ? 1 : -1)];
        for (const [r, yy] of pr) {
          q.p.push(C.q[0] + C.n[0] * r * sg, y + yy, C.q[1] + C.n[1] * r * sg);
          q.n.push(t[0], 0, t[1]);
          q.u.push(r, yy);
          q.k.push((C.s / tot) * nb - (i ? 0.02 : -0.02), r / (w / 2), yy - h, jenis + sd / 64);
        }
        for (let j = 1; j < np - 1; j++) sg > 0 === !i ? q.i.push(o, o + j, o + j + 1) : q.i.push(o, o + j + 1, o + j);
      }
  }
  return { datar, garis, kanstin, wadah };
}
