// Benda besar yang menutupi benda di belakangnya, dipakai tampilan/jarak/ di mutu ringan: yang seluruhnya di balik gedung tidak digambar.
//   const H = halang(akar, SUSUT);  H.mulai(x, y, z);  H.tutup(x0, x1, y1, z0, z1)   true = kotak itu (atasnya y1)
//     tidak mungkin terlihat dari titik mata
// Penutupnya balok pejal di dalam badan gedung, sengaja lebih kecil daripada gedungnya. SUSUT = sejauh apa mata boleh bergeser sebelum dihitung lagi.
import { tinggiLereng } from '../perkakas/lereng.js';
import { GEDUNG, PUTRI } from '../tempat/asrama/index.js';
const persegi = (x, z, w, d, r) => {
  const c = Math.cos(r),
    s = Math.sin(r);
  return [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([a, e]) => [x + a * c + e * s, z - a * s + e * c]);
};
const bulat = (x, z, r, n = 10) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * 2 * Math.PI;
    return [x + Math.cos(t) * r, z + Math.sin(t) * r];
  });
// [titik keliling, tinggi]: badan asrama sampai bibir atapnya, dan badan menara TULT di dalam deretan kacanya
const BADAN = [
  ...[...GEDUNG, ...PUTRI].map(([x, z, r]) => [persegi(x, z, 7.3, 23.9, r), 12.3]),
  [bulat(53.9, -67.4, 26), 80],
];

export function halang(akar, susut) {
  const L = BADAN.map(([P, h]) => {
    const cx = P.reduce((s, p) => s + p[0], 0) / P.length,
      cz = P.reduce((s, p) => s + p[1], 0) / P.length,
      S = [];
    P.forEach((a, i) => {
      const b = P[(i + 1) % P.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let nx = (b[1] - a[1]) / l,
        nz = -(b[0] - a[0]) / l,
        c = nx * a[0] + nz * a[1];
      if (nx * cx + nz * cz > c) {
        nx = -nx;
        nz = -nz;
        c = -c;
      }
      S.push(nx, nz, c + nx * akar.position.x + nz * akar.position.z - susut);
    });
    return {
      S,
      e: new Float64Array(P.length),
      h: h - 0.3 + tinggiLereng(cx, cz),
      x: cx + akar.position.x,
      z: cz + akar.position.z,
      pakai: false,
    };
  });
  let mx = 0,
    my = 0,
    mz = 0,
    aktif = [],
    tadi = null;
  // garis dari mata ke satu titik menembus baloknya
  const tembus = (q, x, y, z) => {
    const S = q.S,
      E = q.e,
      dx = x - mx,
      dy = y - my,
      dz = z - mz;
    let a = 0,
      b = 1;
    for (let i = 0, j = 0; i < E.length; i++, j += 3) {
      const n = S[j] * dx + S[j + 1] * dz,
        c = E[i];
      if (n > 1e-9) b = Math.min(b, c / n);
      else if (n < -1e-9) a = Math.max(a, c / n);
      else if (c < 0) return false;
      if (a >= b) return false;
    }
    if (dy > 1e-9) b = Math.min(b, (q.h - my) / dy);
    else if (dy < -1e-9) a = Math.max(a, (q.h - my) / dy);
    else if (my > q.h) return false;
    return a < b;
  };
  return {
    mulai(x, y, z) {
      mx = x;
      my = y;
      mz = z;
      aktif = L.filter(q => {
        let dalam = true;
        for (let i = 0; i < q.e.length; i++) {
          q.e[i] = q.S[i * 3 + 2] - q.S[i * 3] * x - q.S[i * 3 + 1] * z;
          if (q.e[i] < -susut) dalam = false;
        }
        return !dalam && Math.hypot(q.x - x, q.z - z) < 420;
      }).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      tadi = aktif[0];
    },
    tutup(x0, x1, y1, z0, z1) {
      if (!tadi) return false;
      if (tembus(tadi, x0, y1, z0) && tembus(tadi, x1, y1, z1) && tembus(tadi, x0, y1, z1) && tembus(tadi, x1, y1, z0))
        return true;
      for (const q of aktif)
        if (
          q !== tadi &&
          tembus(q, x0, y1, z0) &&
          tembus(q, x1, y1, z1) &&
          tembus(q, x0, y1, z1) &&
          tembus(q, x1, y1, z0)
        ) {
          tadi = q;
          return true;
        }
      return false;
    },
  };
}
