// Menghitung cahaya basemen TULT: sinar dari tiap lampu TL dan cahaya langit di mulut ramp, dengan bayangan tiang dan
// balok, lalu tiga kali pantulan antar tembok, lantai, dan plafon.
// Hasil: maps/telyu/data/panggang/basemen.webp (akar terang; letaknya di maps/telyu/tempat/basemen/peta.js). Jalankan ulang kalau
// denah atau lampunya berubah: node alat/basemen.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import * as B from '../maps/telyu/tempat/basemen/denah.js';
import { LEBAR, TINGGI, MAKS, KUAT, DATAR, RUPA } from '../maps/telyu/tempat/basemen/peta.js';
const {
    PUSAT,
    INTI,
    TEPI,
    PLAFON,
    DALAM,
    BAGI,
    PI2,
    TIANG,
    RT,
    LAMPU,
    MASUK,
    KELUAR,
    HIDUNG,
    muka,
    lantai,
    plafon,
    tepiDi,
  } = B,
  Y0 = -DALAM,
  NT = TIANG.length,
  TP = Float64Array.from(TIANG.map(t => t[0])),
  TQ = Float64Array.from(TIANG.map(t => t[1])),
  BK = Array.from({ length: BAGI }, (_, i) => {
    const a = ((i + 0.5) * PI2) / BAGI;
    return [Math.sin(a), Math.cos(a)];
  });
const LORONG = [MASUK, KELUAR],
  MULUT = LORONG.map(([a, b]) => muka((a + b) / 2) - 0.35),
  YB = PLAFON - 0.3,
  LB = 0.18;

// ---------- satu sinar. H = [jenis, p, y, q, nomor]; jenis: 0 langit 1 lantai 2 plafon 3 tembok luar 4 inti 5 tiang
// 6 balok samping 7 balok bawah 8 tembok ramp 9 ujung tembok tengah 10 lantai atau tembok ramp yang kena langit
const H = [0, 0, 0, 0, 0];
const catat = (k, p, y, q, n) => {
  H[0] = k;
  H[1] = p;
  H[2] = y;
  H[3] = q;
  H[4] = n;
};
function sinar(p, y, q, dp, dy, dq, jauh = 1e9) {
  let lor = -1,
    sisa = jauh;
  if (Math.hypot(p, q - PUSAT) > TEPI - 1e-6 && q > 0) lor = p < 7.2 ? 0 : 1;
  for (let putar = 0; putar < 5; putar++) {
    if (lor < 0) {
      let t = sisa,
        k = -1,
        n = 0;
      const A = dp * dp + dq * dq + 1e-12,
        x = q - PUSAT,
        S = p * dp + x * dq,
        C = p * p + x * x;
      let u = (-S + Math.sqrt(Math.max(0, S * S - A * (C - TEPI * TEPI)))) / A;
      if (u < t) {
        t = u;
        k = 3;
      }
      if (dy < 0) {
        u = (Y0 - y) / dy;
        if (u < t) {
          t = u;
          k = 1;
        }
      } else if (dy > 0) {
        u = (PLAFON - y) / dy;
        if (u < t) {
          t = u;
          k = 2;
        }
      }
      if (S < 0) {
        const g = S * S - A * (C - INTI * INTI);
        if (g > 0) {
          u = (-S - Math.sqrt(g)) / A;
          if (u > -1e-6 && u < t) {
            t = u;
            k = 4;
          }
        }
      }
      for (let i = 0; i < NT; i++) {
        const a = p - TP[i],
          b = q - TQ[i],
          s = a * dp + b * dq;
        if (s >= 0) continue;
        const g = s * s - A * (a * a + b * b - RT * RT);
        if (g <= 0) continue;
        u = (-s - Math.sqrt(g)) / A;
        if (u > 1e-5 && u < t) {
          t = u;
          k = 5;
          n = i;
        }
      }
      if (dq !== 0) {
        u = (HIDUNG - q) / dq;
        if (u > 1e-5 && u < t && dq > 0) {
          const a = p + dp * u;
          if (a > MASUK[1] && a < KELUAR[0]) {
            t = u;
            k = 9;
          }
        }
      }
      if (dp !== 0)
        for (const w of [MASUK[1], KELUAR[0]]) {
          u = (w - p) / dp;
          if (u > 1e-5 && u < t && q + dq * u > HIDUNG) {
            t = u;
            k = 8;
            n = w === MASUK[1] ? 1 : 2;
          }
        }
      if (y > YB || y + dy * t > YB)
        for (let i = 0; i < BAGI; i++) {
          const [s, c] = BK[i],
            a = p * s + x * c,
            l = p * c - x * s,
            da = dp * s + dq * c,
            dl = dp * c - dq * s; // a = sepanjang balok, l = melintang
          if (Math.abs(l) > LB && l * dl < 0) {
            const w = l > 0 ? LB : -LB;
            u = (w - l) / dl;
            const r = a + da * u;
            if (u > 1e-5 && u < t && r > INTI && y + dy * u > YB) {
              t = u;
              k = 6;
              n = i * 2 + (l > 0 ? 1 : 0);
            }
          }
          if (dy > 0 && y < YB) {
            u = (YB - y) / dy;
            if (u > 1e-5 && u < t && Math.abs(l + dl * u) < LB && a + da * u > INTI) {
              t = u;
              k = 7;
            }
          }
        }
      const P = p + dp * t,
        Y = y + dy * t,
        Q = q + dq * t;
      if (k < 0) return -1;
      if (k === 3 && Q > 0) {
        const m = LORONG.findIndex(([a, b]) => P > a && P < b);
        if (m >= 0) {
          sisa -= t;
          p = P;
          y = Y;
          q = Q;
          lor = m;
          continue;
        }
      }
      catat(k, P, Y, Q, n);
      return t;
    }
    const [a, b] = LORONG[lor];
    let t = sisa,
      k = -1,
      n = 0,
      u;
    if (dp > 1e-9) {
      u = (b - p) / dp;
      if (u < t) {
        t = Math.max(0, u);
        k = 8;
        n = lor * 2 + 1;
      }
    } else if (dp < -1e-9) {
      u = (a - p) / dp;
      if (u < t) {
        t = Math.max(0, u);
        k = 8;
        n = lor * 2;
      }
    }
    if (dq < 0) {
      u = (tepiDi(p) - q) / dq;
      for (let i = 0; i < 3; i++) u = (tepiDi(p + dp * Math.max(0, u)) - q) / dq;
      if (u < t) {
        t = Math.max(0, u);
        k = 20;
      }
    }
    const m = MULUT[lor];
    if (dq > 0) {
      u = (m - q) / dq;
      if (u < t) {
        t = Math.max(0, u);
        k = 21;
      }
    }
    if (q > m) {
      k = 21;
      t = 0;
    }
    {
      const L = 10;
      let s0 = 0;
      for (let i = 1; i <= L; i++) {
        const s = (t * i) / L,
          Q = q + dq * s,
          Y = y + dy * s,
          f = lantai(Q),
          c = plafon(Q);
        if (Y < f - 1e-6 || Y > c + 1e-6) {
          const bwh = Y < f;
          let lo = s0,
            hi = s;
          for (let j = 0; j < 9; j++) {
            const z = (lo + hi) / 2,
              r = q + dq * z,
              v = y + dy * z;
            if (bwh ? v < lantai(r) : v > plafon(r)) hi = z;
            else lo = z;
          }
          t = lo;
          k = bwh ? 1 : 2;
          break;
        }
        s0 = s;
      }
    }
    const P = p + dp * t,
      Y = y + dy * t,
      Q = q + dq * t;
    if (k < 0) return -1;
    if (k === 20) {
      sisa -= t;
      p = P;
      y = Y;
      q = Q - 1e-5;
      lor = -1;
      continue;
    }
    if (k === 21) {
      let hit = 0;
      if (dy < 0 || Y < 0.45) {
        for (let s = 0.3; s < 8; s += 0.3) {
          const Q2 = Q + dq * s,
            Y2 = Y + dy * s,
            P2 = P + dp * s;
          if (Q2 > B.ATAS) {
            hit = Y2 < 0 ? 1 : 0;
            break;
          }
          if (Y2 < lantai(Q2) || ((P2 < a || P2 > b) && Y2 < 0.45)) {
            hit = 1;
            break;
          }
        }
      }
      catat(hit ? 10 : 0, P, Y, Q, 0);
      return t;
    }
    catat(k, P, Y, Q, n);
    return t;
  }
  catat(1, p, y, q, 0);
  return sisa;
}
const halang = (p, y, q, a, b, c) => {
  const l = Math.hypot(a - p, b - y, c - q),
    k = 1 / l;
  const t = sinar(p, y, q, (a - p) * k, (b - y) * k, (c - q) * k, l - 0.02);
  return t >= 0;
};

// ---------- lampu dan warna permukaan
const PIJAR = [1.03, 1, 0.93],
  LANGIT = [1.5, 1.72, 2.0],
  SILAU = [0.62, 0.66, 0.68];
const LN = LAMPU.map(l => ({ ...l, b: l.ramp ? (plafon(l.q + 0.75) - plafon(l.q - 0.75)) / 1.5 : 0 }));
function langsung(p, y, q, n) {
  let e = 0;
  const diR = q > 20 && p > 1.5 && p < 13 && Math.hypot(p, q - PUSAT) > TEPI - 0.2;
  for (const l of LN) {
    const a = l.p - p,
      b = l.y - 0.04 - y,
      c = l.q - q,
      d2 = a * a + b * b + c * c;
    if (d2 > 620 || a * n[0] + b * n[1] + c * n[2] < -0.8) continue;
    if (diR && !l.ramp && l.q < 5) continue;
    const m = d2 < 9 ? 10 : d2 < 45 ? 6 : d2 < 150 ? 3 : 2;
    for (let i = 0; i < m; i++) {
      const s = ((i + 0.5) / m - 0.5) * 1.5,
        P = l.p + l.d[0] * s,
        Y = l.y - 0.04 + l.b * s,
        Q = l.q + l.d[1] * s,
        u = P - p,
        v = Y - y,
        w = Q - q,
        dd = u * u + v * v + w * w + 1e-4,
        d = Math.sqrt(dd),
        k = (u * n[0] + v * n[1] + w * n[2]) / d;
      if (k <= 0) continue;
      const x = (u * l.d[0] + w * l.d[1]) / d,
        up = -v / d /* arah sinar keluar lampu: positif = ke atas */,
        f = up > 0 ? Math.max(0, 0.42 * (1 - up * 2.2)) : 1;
      if (!f) continue;
      if (halang(p, y, q, P, Y, Q)) continue;
      e += (f * Math.sqrt(1 - Math.min(1, x * x)) * k) / dd / m;
    }
  }
  return e * KUAT;
}
const tembokKe = y => (y < 0.92 ? 0.11 : y < 1.04 ? 0.1 : 0.52);

// ---------- petak-petak peta: letak(u, v 0..1) -> [p, y, q, np, ny, nq]
const kutub = (r, a) => [r * Math.sin(a), PUSAT + r * Math.cos(a)],
  dorong = (p, q) => {
    let r = Math.hypot(p, q - PUSAT);
    if (r > TEPI - 0.03 && !(q > 0 && ((p > MASUK[0] && p < MASUK[1]) || (p > KELUAR[0] && p < KELUAR[1])))) {
      if (q > 14 && p > 1.4 && p < 13) {
        // dekat ramp: geser ke lorong terdekat
        const D = [MASUK[0] + 0.03, MASUK[1] - 0.03, KELUAR[0] + 0.03, KELUAR[1] - 0.03],
          m = D.reduce((x, y) => (Math.abs(y - p) < Math.abs(x - p) ? y : x));
        return [m, q];
      }
      const k = (TEPI - 0.03) / r;
      p *= k;
      q = PUSAT + (q - PUSAT) * k;
    } else if (r < INTI + 0.03) {
      const k = (INTI + 0.03) / (r || 1);
      p *= k;
      q = PUSAT + (q - PUSAT) * k;
    }
    if (q > HIDUNG - 0.02 && p > MASUK[1] - 0.03 && p < KELUAR[0] + 0.03) {
      if (q < HIDUNG + 0.12 && Math.abs(p - 7.2) < 0.2) q = HIDUNG - 0.03;
      else p = p < 7.2 ? MASUK[1] - 0.03 : KELUAR[0] + 0.03;
    }
    for (let i = 0; i < NT; i++) {
      const a = p - TP[i],
        b = q - TQ[i],
        d = Math.hypot(a, b);
      if (d < RT + 0.02) {
        const k = (RT + 0.02) / (d || 1);
        p = TP[i] + a * k;
        q = TQ[i] + b * k;
      }
    }
    return [p, q];
  };
const diLorong = (p, q) => Math.hypot(p, q - PUSAT) > TEPI - 0.02 && q > 0,
  kosong = (p, q) => {
    const r = Math.hypot(p, q - PUSAT);
    return (r > TEPI + 0.5 && !(p > 1.8 && p < 12.6 && q > 20)) || r < INTI - 0.5;
  };
const PETAK = [];
PETAK.push({
  kotak: [0, 0, 512, DATAR.h],
  kasar: [128, 168],
  halus: 2,
  letak: (u, v) => {
    const p0 = -DATAR.p + u * DATAR.lp,
      q0 = -DATAR.q + v * DATAR.lq;
    if (kosong(p0, q0)) return null;
    const [p, q] = dorong(p0, q0),
      l = diLorong(p, q);
    return [p, (l ? lantai(q) : Y0) + 0.012, q, 0, 1, 0];
  },
  albedo: () => 0.2,
});
PETAK.push({
  kotak: [512, 0, 512, DATAR.h],
  kasar: [128, 168],
  halus: 2,
  letak: (u, v) => {
    const p0 = -DATAR.p + u * DATAR.lp,
      q0 = -DATAR.q + v * DATAR.lq;
    if (kosong(p0, q0) || q0 > 36) return null;
    const [p, q] = dorong(p0, q0),
      l = diLorong(p, q);
    let y = l ? plafon(q) : PLAFON;
    if (!l)
      for (const [s, c] of BK) {
        const x = q - PUSAT;
        if (p * s + x * c > INTI && Math.abs(p * c - x * s) < LB) y = YB;
      }
    return [p, y - 0.012, q, 0, -1, 0];
  },
  albedo: () => 0.32,
});
for (const g of ['luar0', 'luar1', 'inti']) {
  const { kotak, a0, a1, r, arah } = RUPA[g];
  PETAK.push({
    kotak,
    kasar: [g === 'inti' ? 96 : 192, 6],
    halus: 2,
    letak: (u, v) => {
      const a = a0 + (a1 - a0) * u,
        [p, q] = kutub(r - 0.015 * -arah, a);
      return [p, Y0 + 0.02 + v * (DALAM + PLAFON - 0.04), q, Math.sin(a) * arah, 0, Math.cos(a) * arah];
    },
    albedo: v => tembokKe(v * 2.7),
  });
}
RUPA.ramp.forEach(({ kotak, p, n, q0, q1 }) =>
  PETAK.push({
    kotak,
    kasar: [40, 6],
    halus: 2,
    letak: (u, v) => {
      const q = q0 + (q1 - q0) * u,
        a = lantai(q),
        b = Math.min(plafon(q), 2.4);
      return [p + n * 0.015, a + 0.02 + (b - a - 0.04) * v, q, n, 0, 0];
    },
    albedo: v => tembokKe(v * 2.7),
  }),
);
RUPA.tiang.forEach(({ kotak }, i) =>
  PETAK.push({
    kotak,
    kasar: [9, 5],
    halus: 2,
    letak: (u, v) => {
      const a = u * PI2,
        s = Math.sin(a),
        c = Math.cos(a);
      return [TP[i] + (RT + 0.012) * s, Y0 + 0.02 + v * (DALAM + PLAFON - 0.04), TQ[i] + (RT + 0.012) * c, s, 0, c];
    },
    albedo: () => 0.3,
  }),
);
RUPA.balok.forEach(({ kotak }, i) =>
  PETAK.push({
    kotak,
    kasar: [24, 2],
    halus: 1,
    letak: (u, v) => {
      const [s, c] = BK[i >> 1],
        e = i & 1 ? 1 : -1,
        r = INTI + 0.05 + u * (TEPI - INTI - 0.1),
        w = (LB + 0.012) * e;
      return [r * s + w * c, YB + 0.02 + v * 0.26, PUSAT + r * c - w * s, c * e, 0, -s * e];
    },
    albedo: () => 0.32,
  }),
);
PETAK.push({
  kotak: RUPA.hidung.kotak,
  kasar: [3, 6],
  halus: 2,
  letak: (u, v) => [MASUK[1] + 0.02 + u * 0.56, Y0 + 0.02 + v * 2.64, HIDUNG - 0.015, 0, 0, -1],
  albedo: () => 0.3,
});
const NL = PETAK.length,
  iLuar = 2,
  iInti = 4,
  iRamp = 5,
  iTiang = 9,
  iBalok = 9 + NT,
  iHidung = NL - 1;
// letak di memori bersama: tiap petak punya peta kasar (3 kanal) dan peta halus (3 kanal)
let mk = 0,
  mh = 0;
for (const p of PETAK) {
  p.ok = mk;
  mk += p.kasar[0] * p.kasar[1] * 3;
  p.nh = [Math.max(2, Math.round(p.kotak[2] / p.halus)), Math.max(2, Math.round(p.kotak[3] / p.halus))];
  p.oh = mh;
  mh += p.nh[0] * p.nh[1] * 3;
}

function kerja({ K0, K1, HL, OUT, HD }) {
  const ambil = (A, p, u, v, o) => {
    const [w, h] = p.kasar,
      x = Math.max(0, Math.min(w - 1, u * w - 0.5)),
      y = Math.max(0, Math.min(h - 1, v * h - 0.5)),
      i = Math.min(w - 2, x | 0),
      j = Math.min(h - 2, y | 0),
      f = x - i,
      g = y - j,
      a = p.ok + (j * w + i) * 3,
      b = a + w * 3;
    for (let c = 0; c < 3; c++)
      o[c] = (A[a + c] * (1 - f) + A[a + 3 + c] * f) * (1 - g) + (A[b + c] * (1 - f) + A[b + 3 + c] * f) * g;
  };
  const o = [0, 0, 0];
  const pantul = A => {
    const [k, p, y, q, n] = H;
    if (k === 0) {
      o[0] = LANGIT[0];
      o[1] = LANGIT[1];
      o[2] = LANGIT[2];
      return;
    }
    if (k === 10) {
      o[0] = SILAU[0];
      o[1] = SILAU[1];
      o[2] = SILAU[2];
      return;
    }
    let i, u, v;
    const vy = (y - Y0) / (DALAM + PLAFON),
      sudut = () => {
        let a = Math.atan2(p, q - PUSAT);
        return a < 0 ? a + PI2 : a;
      };
    if (k === 1 || k === 2 || k === 7) {
      i = k === 1 ? 0 : 1;
      u = (p + DATAR.p) / DATAR.lp;
      v = (q + DATAR.q) / DATAR.lq;
    } else if (k === 3) {
      const { a0 } = RUPA.luar0,
        t = RUPA.luar1.a1;
      let a = sudut();
      if (a < a0) a += PI2;
      const f = Math.min(0.9999, Math.max(0, (a - a0) / (t - a0))) * 2;
      i = iLuar + (f | 0);
      u = f % 1;
      v = vy;
    } else if (k === 4) {
      i = iInti;
      u = sudut() / PI2;
      v = vy;
    } else if (k === 5) {
      i = iTiang + n;
      let a = Math.atan2(p - TP[n], q - TQ[n]);
      u = (a < 0 ? a + PI2 : a) / PI2;
      v = vy;
    } else if (k === 6) {
      i = iBalok + n;
      u = (Math.hypot(p, q - PUSAT) - INTI) / (TEPI - INTI);
      v = 0.5;
    } else if (k === 8) {
      const R = RUPA.ramp[n];
      i = iRamp + n;
      u = Math.max(0, Math.min(1, (q - R.q0) / (R.q1 - R.q0)));
      const a = lantai(q);
      v = (y - a) / (Math.min(2.4, plafon(q)) - a);
    } else {
      i = iHidung;
      u = 0.5;
      v = vy;
    }
    const P = PETAK[i],
      w = P.albedo(v);
    ambil(A, P, u, v, o);
    o[0] *= w;
    o[1] *= w * 0.985;
    o[2] *= w * 0.95;
  };
  let bibit = 1;
  const acak = () => {
    bibit = (bibit + 0x6d2b79f5) | 0;
    let t = Math.imul(bibit ^ (bibit >>> 15), 1 | bibit);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const kumpul = (A, x, banyak, hasil) => {
    const [p, y, q, a, b, c] = x;
    let tx, ty, tz;
    if (Math.abs(b) > 0.5) {
      tx = 1;
      ty = 0;
      tz = 0;
    } else {
      tx = c;
      ty = 0;
      tz = -a;
    }
    const bx = b * tz - c * ty,
      by = c * tx - a * tz,
      bz = a * ty - b * tx,
      g1 = acak(),
      g2 = acak();
    hasil[0] = hasil[1] = hasil[2] = 0;
    for (let i = 0; i < banyak; i++) {
      const r2 = ((i + g1) / banyak) % 1,
        f = ((i * 0.6180339887498949 + g2) % 1) * PI2,
        s = Math.sqrt(r2),
        z = Math.sqrt(1 - r2),
        u = s * Math.cos(f),
        v = s * Math.sin(f),
        dp = tx * u + bx * v + a * z,
        dy = ty * u + by * v + b * z,
        dq = tz * u + bz * v + c * z;
      if (sinar(p, y, q, dp, dy, dq) < 0) continue;
      pantul(A);
      hasil[0] += o[0];
      hasil[1] += o[1];
      hasil[2] += o[2];
    }
    for (let e = 0; e < 3; e++) hasil[e] /= banyak;
  };
  const h = [0, 0, 0];
  return {
    langsungKasar: i0 => {
      let n = 0;
      for (const p of PETAK) {
        const [w, H1] = p.kasar;
        for (let j = 0; j < H1; j++)
          for (let i = 0; i < w; i++, n++) {
            if (n % 4 !== i0) continue;
            const x = p.letak((i + 0.5) / w, (j + 0.5) / H1),
              a = p.ok + (j * w + i) * 3;
            if (!x) continue;
            const e = langsung(x[0], x[1], x[2], x.slice(3));
            for (let c = 0; c < 3; c++) HD[a + c] = K0[a + c] = e * PIJAR[c];
          }
      }
    },
    mantul: (i0, ke, banyak) => {
      const A = ke % 2 ? K1 : K0,
        C = ke % 2 ? K0 : K1;
      let n = 0;
      for (const p of PETAK) {
        const [w, H1] = p.kasar;
        for (let j = 0; j < H1; j++)
          for (let i = 0; i < w; i++, n++) {
            if (n % 4 !== i0) continue;
            const a = p.ok + (j * w + i) * 3,
              x = p.letak((i + 0.5) / w, (j + 0.5) / H1);
            if (!x) continue;
            bibit = n * 7919 + ke * 104729;
            kumpul(A, x, banyak, h);
            for (let c = 0; c < 3; c++) C[a + c] = HD[a + c] + h[c];
          }
      }
    },
    halus: (i0, ke, banyak) => {
      const A = ke % 2 ? K1 : K0;
      let n = 0;
      for (const p of PETAK) {
        const [w, H1] = p.nh;
        for (let j = 0; j < H1; j++)
          for (let i = 0; i < w; i++, n++) {
            if ((n >> 4) % 4 !== i0) continue;
            const a = p.oh + (j * w + i) * 3,
              x = p.letak((i + 0.5) / w, (j + 0.5) / H1);
            if (!x) {
              HL[a] = -1;
              continue;
            }
            bibit = n * 7919 + 13;
            kumpul(A, x, diLorong(x[0], x[2]) || (x[2] > 8 && Math.abs(x[0] - 7) < 9) ? banyak * 3 : banyak, h);
            HL[a] = h[0];
            HL[a + 1] = h[1];
            HL[a + 2] = h[2];
          }
      }
    },
    akhir: i0 => {
      let n = 0;
      for (const p of PETAK) {
        const [x0, y0, w, H1] = p.kotak,
          [sw, sh] = p.nh,
          tepi = p.kotak[1] >= DATAR.h;
        for (let j = 0; j < H1; j++)
          for (let i = 0; i < w; i++, n++) {
            if ((n >> 5) % 4 !== i0) continue;
            const u = tepi ? i / (w - 1) : (i + 0.5) / w,
              v = tepi ? j / (H1 - 1) : (j + 0.5) / H1,
              a = ((y0 + j) * LEBAR + x0 + i) * 3,
              x = p.letak(u, v);
            if (!x) {
              OUT[a] = -1;
              continue;
            }
            const e = langsung(x[0], x[1], x[2], x.slice(3));
            const X = Math.max(0, Math.min(sw - 1, u * sw - 0.5)),
              Y = Math.max(0, Math.min(sh - 1, v * sh - 0.5)),
              I = Math.min(sw - 2, X | 0),
              J = Math.min(sh - 2, Y | 0),
              f = X - I,
              g = Y - J;
            let bobot = 0;
            h[0] = h[1] = h[2] = 0;
            for (const [di, dj, W] of [
              [0, 0, (1 - f) * (1 - g)],
              [1, 0, f * (1 - g)],
              [0, 1, (1 - f) * g],
              [1, 1, f * g],
            ]) {
              const b = p.oh + ((J + dj) * sw + I + di) * 3;
              if (HL[b] < 0 || W <= 0) continue;
              bobot += W;
              for (let c = 0; c < 3; c++) h[c] += HL[b + c] * W;
            }
            bobot = bobot || 1;
            for (let c = 0; c < 3; c++) OUT[a + c] = e * PIJAR[c] + h[c] / bobot;
          }
      }
    },
  };
}

if (!isMainThread) {
  const W = kerja(workerData);
  parentPort.on('message', ([f, ...a]) => {
    if (f === 'tutup') process.exit(0);
    W[f](workerData.i0, ...a);
    parentPort.postMessage(0);
  });
} else {
  const { createCanvas } = await import('@napi-rs/canvas'),
    t0 = Date.now(),
    baru = n => new Float32Array(new SharedArrayBuffer(n * 4)),
    D = { K0: baru(mk), K1: baru(mk), HD: baru(mk), HL: baru(mh), OUT: baru(LEBAR * TINGGI * 3).fill(-1) },
    cepat = process.argv.includes('cepat'),
    W = Array.from({ length: 4 }, (_, i0) => new Worker(fileURLToPath(import.meta.url), { workerData: { ...D, i0 } }));
  const semua = (...a) =>
      Promise.all(
        W.map(
          w =>
            new Promise((ya, tidak) => {
              w.once('message', ya);
              w.once('error', tidak);
              w.postMessage(a);
            }),
        ),
      ),
    kata = s => console.log(s, ((Date.now() - t0) / 1000).toFixed(1) + ' d');
  await semua('langsungKasar');
  kata('langsung kasar');
  const n = cepat ? 48 : 256;
  for (let i = 0; i < 4; i++) await semua('mantul', i, n);
  kata('pantulan');
  // haluskan sedikit derau peta pantulan
  await semua('halus', 0, cepat ? 48 : 384);
  kata('pantulan halus');
  for (const p of PETAK) {
    const [w, h] = p.nh,
      S = D.HL.slice(p.oh, p.oh + w * h * 3);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const a = (j * w + i) * 3;
        if (S[a] < 0) continue;
        const r = [0, 0, 0];
        let b = 0;
        for (let y = -1; y <= 1; y++)
          for (let x = -1; x <= 1; x++) {
            const I = i + x,
              J = j + y;
            if (I < 0 || J < 0 || I >= w || J >= h) continue;
            const c = (J * w + I) * 3;
            if (S[c] < 0) continue;
            const k = (x ? 1 : 2) * (y ? 1 : 2) * Math.exp((-Math.abs(S[c] - S[a]) * 9) / (S[a] + 0.05));
            b += k;
            for (let e = 0; e < 3; e++) r[e] += S[c + e] * k;
          }
        for (let e = 0; e < 3; e++) D.HL[p.oh + a + e] = r[e] / b;
      }
  }
  await semua('akhir');
  kata('peta akhir');
  W.forEach(w => w.postMessage(['tutup']));
  {
    const P = RUPA.putih.kotak;
    for (let j = 0; j < P[3]; j++)
      for (let i = 0; i < P[2]; i++)
        D.OUT.fill(1, ((P[1] + j) * LEBAR + P[0] + i) * 3, ((P[1] + j) * LEBAR + P[0] + i) * 3 + 3);
  }
  // tepi yang kosong diisi dari tetangganya supaya penyaringan tekstur tidak mengambil hitam
  let O = D.OUT;
  for (let k = 0; k < 6; k++) {
    const S = O.slice();
    for (let j = 0; j < TINGGI; j++)
      for (let i = 0; i < LEBAR; i++) {
        const a = (j * LEBAR + i) * 3;
        if (S[a] >= 0) continue;
        let b = 0;
        const r = [0, 0, 0];
        for (const [x, y] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const I = i + x,
            J = j + y;
          if (I < 0 || J < 0 || I >= LEBAR || J >= TINGGI) continue;
          const c = (J * LEBAR + I) * 3;
          if (S[c] < 0) continue;
          b++;
          for (let e = 0; e < 3; e++) r[e] += S[c + e];
        }
        if (b) for (let e = 0; e < 3; e++) O[a + e] = r[e] / b;
      }
  }
  const c = createCanvas(LEBAR, TINGGI),
    g = c.getContext('2d'),
    I = g.createImageData(LEBAR, TINGGI);
  let maks = 0,
    jml = 0,
    nj = 0;
  for (let i = 0; i < LEBAR * TINGGI; i++) {
    const di = i % LEBAR < 512 && i < DATAR.h * LEBAR && O[i * 3] >= 0;
    if (di) {
      jml += O[i * 3 + 1];
      nj++;
    }
    maks = Math.max(maks, O[i * 3 + 1]);
    for (let e = 0; e < 3; e++)
      I.data[i * 4 + e] = Math.round(
        255 * Math.sqrt(Math.min(1, Math.max(0, O[i * 3 + e]) / MAKS)) +
          (((((i * 2654435761) >>> 0) / 4294967296 + e * 0.37) % 1) - 0.5) * 0.6,
      );
    I.data[i * 4 + 3] = 255;
  }
  g.putImageData(I, 0, 0);
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '../maps/telyu/data/panggang/basemen.webp'),
    b = c.toBuffer('image/webp', 90);
  fs.writeFileSync(f, b);
  if (process.env.GAMBAR) fs.writeFileSync(process.env.GAMBAR, c.toBuffer('image/png'));
  kata(
    `${LEBAR} x ${TINGGI}, ${(b.length / 1024).toFixed(0)} KB, lantai rata-rata ${(jml / nj).toFixed(2)}, paling terang ${maks.toFixed(2)};`,
  );
}
