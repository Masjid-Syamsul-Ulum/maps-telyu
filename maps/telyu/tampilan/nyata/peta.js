// Peta letak lahan parkir: tajuk pohon, kaki kanstin, pangkal batang dan tiang, dan derau lebar.
// Dipanggil tampilan/nyata/ sekali; mengisi uniform tPt dan uPt.
import { rng } from './topeng.js';

// pohon dan ruas = daftar tajuk dan ruas kanstin, dipakai serasah.js
export function petaLetak(T, { tik, semua, lokal, v, vb, vc, uni }) {
  // ---------- peta letak 64 x 124 m: R tajuk pohon  G kaki kanstin  B pangkal batang dan tiang  A derau lebar tanpa
  // ulangan; tinggi permukaan untuk menaruh daun
  const X0 = -24,
    Z0 = -82,
    SX = 64,
    SZ = 124,
    PW = 256,
    PH = 496,
    pohon = [],
    ruas = [];
  const peta = tik('peta', () => {
    const R = rng(77),
      F = () => new Float32Array(PW * PH),
      taj = F(),
      kan = F(),
      pgk = F(),
      sx = PW / SX,
      sz = PH / SZ,
      mx = new T.Matrix4();
    for (const m of semua)
      if (m.isInstancedMesh && /^(ketapang|menjari|pohon|peneduh$|jarang)/.test(m.name) && !/jauh/.test(m.name)) {
        m.geometry.computeBoundingBox();
        const b = m.geometry.boundingBox,
          r = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 0.92;
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, mx);
          lokal(m, v.setFromMatrixPosition(mx));
          pohon.push({ x: v.x, z: v.z, y: v.y, r: r * Math.hypot(mx.elements[0], mx.elements[2]) });
        }
      }
    const cap = (o, x, z, r, f) => {
      const a = Math.max(0, Math.floor((x - r - X0) * sx)),
        b = Math.min(PW - 1, Math.ceil((x + r - X0) * sx)),
        c = Math.max(0, Math.floor((z - r - Z0) * sz)),
        d = Math.min(PH - 1, Math.ceil((z + r - Z0) * sz));
      for (let j = c; j <= d; j++)
        for (let i = a; i <= b; i++) {
          const q = Math.hypot(X0 + (i + 0.5) / sx - x, Z0 + (j + 0.5) / sz - z) / r;
          if (q < 1) {
            const w = f(q),
              k = j * PW + i;
            if (w > o[k]) o[k] = w;
          }
        }
    };
    for (const p of pohon) {
      if (p.r > 1.2)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4 + R(),
            d = p.r * (0.28 + 0.5 * R()) * (i ? 1 : 0);
          cap(taj, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, p.r * (0.5 + 0.3 * R()), q => (1 - q * q) * 0.95);
        }
      cap(pgk, p.x, p.z, 0.9, q => 1 - q);
    }
    // tepi bawah kanstin (sisi mana saja yang menyentuh lantai): bahan untuk pasir dan daun
    for (const m of semua)
      if (/^(kanstin|curb)$/.test(m.name)) {
        const P = m.geometry.attributes.position,
          I = m.geometry.index;
        for (let i = 0; i < I.count; i += 3) {
          const t = [v, vb, vc];
          t.forEach((q, k) => lokal(m, q.fromBufferAttribute(P, I.getX(i + k))));
          const lo = t.filter(q => q.y < 0.03);
          if (lo.length !== 2) continue;
          const [A, B] = lo,
            C = t.find(q => q.y >= 0.03),
            l = Math.hypot(B.x - A.x, B.z - A.z);
          if (l < 0.01 || A.x < X0 || A.x > X0 + SX || A.z < Z0 || A.z > Z0 + SZ) continue;
          const e1x = B.x - A.x,
            e1z = B.z - A.z,
            e2x = C.x - A.x,
            e2y = C.y - A.y,
            e2z = C.z - A.z; // tegak lurus mendatar, arah keluar = muka depan segitiga
          const ab = t.indexOf(B) === (t.indexOf(A) + 1) % 3 ? 1 : -1;
          let nx = -e1z * e2y * ab,
            nz = e1x * e2y * ab;
          const nl = Math.hypot(nx, nz) || 1;
          ruas.push([A.x, A.z, B.x, B.z, nx / nl, nz / nl, l, C.y]);
        }
      }
    for (const [ax, az, bx, bz, , , l] of ruas) {
      const n = Math.max(1, Math.ceil(l / 0.35));
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) / n;
        cap(kan, ax + (bx - ax) * f, az + (bz - az) * f, 1.0, q => (1 - q) * (1 - q));
      }
    }
    const nW = 9,
      nH = 17,
      g = new Float32Array(nW * nH).map(() => R()),
      g2 = new Float32Array(33 * 65).map(() => R()),
      amb = (G, w, h, x, y) => {
        const a = x * (w - 1),
          b = y * (h - 1),
          i = Math.min(w - 2, a | 0),
          j = Math.min(h - 2, b | 0),
          s = a - i,
          t = b - j,
          u = s * s * (3 - 2 * s),
          q = t * t * (3 - 2 * t),
          A = G[j * w + i],
          B = G[j * w + i + 1],
          C = G[(j + 1) * w + i],
          D = G[(j + 1) * w + i + 1];
        return A + (B - A) * u + (C + (D - C) * u - A - (B - A) * u) * q;
      };
    const d = new Uint8Array(PW * PH * 4);
    for (let j = 0, k = 0; j < PH; j++)
      for (let i = 0; i < PW; i++, k++) {
        d[k * 4] = taj[k] * 255;
        d[k * 4 + 1] = kan[k] * 255;
        d[k * 4 + 2] = pgk[k] * 255;
        d[k * 4 + 3] = (amb(g, nW, nH, i / PW, j / PH) * 0.6 + amb(g2, 33, 65, i / PW, j / PH) * 0.4) * 255;
      }
    const t = new T.DataTexture(d, PW, PH, T.RGBAFormat, T.UnsignedByteType);
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    const di = (o, x, z) => {
      const i = ((x - X0) * sx) | 0,
        j = ((z - Z0) * sz) | 0;
      return i < 0 || j < 0 || i >= PW || j >= PH ? 0 : o[j * PW + i];
    };
    return { t, taj: (x, z) => di(taj, x, z), kan: (x, z) => di(kan, x, z) };
  });
  Object.assign(uni, { tPt: { value: peta.t }, uPt: { value: new T.Vector4(X0, Z0, SX, SZ) } });

  return { ruas, SX, SZ, X0, Z0, peta, pohon };
}
