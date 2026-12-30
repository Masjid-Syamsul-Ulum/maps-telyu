// Peta pantulan kaca menara: langit berawan, lahan, asrama, dan parkiran.
// Cara pakai: buatPantulan(bersama), dipanggil berurutan oleh ../buildings.js.
// Dihitung sekali di prosesor, dipakai bahan.js.
import { SURYA, langit as langitDunia } from '../../tampilan/cahaya.js';
import { GEDUNG } from '../asrama/index.js';

export function buatPantulan(bersama) {
  const { HP, T, halus, ambil, aW, camp, aH, PI } = bersama;

  // ================= PANTULAN KACA: langit berawan + lahan, asrama dan parkiran dilihat dari muka menara =================
  // satuan terang sama dengan langit di tampilan/cahaya.js; dihitung sekali di prosesor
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

  Object.assign(bersama, { petaPantul });
}
