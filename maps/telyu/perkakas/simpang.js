// Persimpangan: kanstin tiap jalan dipotong di mulut jalan lain, lalu kedua ujungnya disambung dengan sudut membulat.
// Tanpa ini kanstin satu jalan melintang di atas jalan lain, dan kendaraan tersentak di tiap belokan.
// Koordinat denah: x utara, z timur, meter.
import { JALAN, JARINGAN } from '../tempat/kampus.js';
const beda = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const jarakGaris = (g, x, z) => {
  let d = 1e9;
  for (let i = 1; i < g.length; i++) {
    const [a, b] = g[i - 1],
      u = g[i][0] - a,
      v = g[i][1] - b,
      t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)));
    d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t));
  }
  return d;
};
// jawabannya persis jarakGaris(g, x, z) <= batas, tetapi hanya ruas yang kotaknya cukup dekat yang dihitung. Dipanggil ratusan ribu kali
// waktu daerah dimuat. g tidak boleh diubah sesudahnya
const PIPIH = new WeakMap(),
  pipih = g => {
    let q = PIPIH.get(g);
    if (q) return q;
    q = new Float64Array(4 + g.length * 2);
    q[0] = q[2] = 1e9;
    q[1] = q[3] = -1e9;
    g.forEach(([x, z], i) => {
      q[4 + i * 2] = x;
      q[5 + i * 2] = z;
      if (x < q[0]) q[0] = x;
      if (x > q[1]) q[1] = x;
      if (z < q[2]) q[2] = z;
      if (z > q[3]) q[3] = z;
    });
    PIPIH.set(g, q);
    return q;
  };
export const diDekat = (g, x, z, batas, pas = true) => {
  const q = PIPIH.get(g) || pipih(g),
    l = batas + 1e-6;
  if (x < q[0] - l || x > q[1] + l || z < q[2] - l || z > q[3] + l) return false;
  let a = q[4],
    b = q[5];
  for (let i = 6; i < q.length; i += 2) {
    const c = q[i],
      e = q[i + 1];
    if (
      (a < c ? x < a - l || x > c + l : x < c - l || x > a + l) ||
      (b < e ? z < b - l || z > e + l : z < e - l || z > b + l)
    ) {
      a = c;
      b = e;
      continue;
    }
    const u = c - a,
      v = e - b,
      t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))),
      d = Math.hypot(x - a - u * t, z - b - v * t);
    if (pas ? d <= batas : d < batas) return true;
    a = c;
    b = e;
  }
  return false;
};
const rapat = (g, s = 0.5) => {
  const o = [g[0]];
  for (let i = 1; i < g.length; i++) {
    const L = beda(g[i - 1], g[i]),
      n = Math.max(1, Math.ceil(L / s));
    for (let k = 1; k <= n; k++)
      o.push([g[i - 1][0] + ((g[i][0] - g[i - 1][0]) * k) / n, g[i - 1][1] + ((g[i][1] - g[i - 1][1]) * k) / n]);
  }
  return o;
};
// buang titik yang tidak mengubah bentuk
const jarang = (g, e = 0.012) => {
  if (g.length < 3) return g;
  let j = 0,
    m = 0;
  const [a, b] = [g[0], g.at(-1)];
  for (let i = 1; i < g.length - 1; i++) {
    const d = jarakGaris([a, b], ...g[i]);
    if (d > m) {
      m = d;
      j = i;
    }
  }
  return m <= e ? [a, b] : [...jarang(g.slice(0, j + 1), e).slice(0, -1), ...jarang(g.slice(j), e)];
};
export const geserGaris = (S, d) =>
  S.map((p, i) => {
    const a = S[Math.max(0, i - 1)],
      b = S[Math.min(S.length - 1, i + 1)],
      l = beda(a, b) || 1;
    return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d];
  });
// bagian garis yang memenuhi syarat, sebagai beberapa potong
const pilih = (g, ya) => {
  const o = [];
  let k = null;
  for (const p of g)
    if (ya(p)) (k ||= (o.push([]), o.at(-1))).push(p);
    else k = null;
  return o.filter(q => q.length > 1);
};

let jadi = null;
function susun(smooth) {
  if (jadi) return jadi;
  const R = JARINGAN.map(r => ({
    ...r,
    S: smooth(r.titik || JALAN[r.nama][0], false),
    w: r.lebar || JALAN[r.nama][1],
  }));
  const L = [];
  R.forEach((r, i) => {
    if (r.tanpa || r.polos) return;
    const lain = R.filter((_, j) => j !== i);
    for (const e of r.sisi || [-1, 1]) {
      const g = rapat(geserGaris(r.S, (e * r.w) / 2));
      if (e > 0) g.reverse(); /* jalannya selalu di sisi normal */
      for (const p of pilih(g, p => (!r.pakai || r.pakai(p)) && lain.every(q => !diDekat(q.S, p[0], p[1], q.w / 2))))
        L.push({ r, g: p });
    }
  });
  // ujung satu potong bertemu pangkal potong lain = sudut persimpangan
  const sudut = [],
    potong = (g, t) => {
      let s = 0;
      for (let i = 1; i < g.length; i++) {
        s += beda(g[i - 1], g[i]);
        if (s >= t) return i;
      }
      return g.length - 1;
    },
    panjang = g => g.reduce((s, p, i) => (i ? s + beda(p, g[i - 1]) : 0), 0);
  for (const a of L) {
    let b = null,
      d = 1.6;
    for (const c of L)
      if (c !== a && c.r !== a.r && !c.pangkal) {
        const k = beda(a.g.at(-1), c.g[0]);
        if (k < d) {
          d = k;
          b = c;
        }
      }
    if (!b) continue;
    b.pangkal = a;
    a.ujung = b;
  }
  for (const a of L)
    if (a.ujung) {
      const b = a.ujung,
        P = [(a.g.at(-1)[0] + b.g[0][0]) / 2, (a.g.at(-1)[1] + b.g[0][1]) / 2],
        t = Math.min(6, panjang(a.g) * 0.4, panjang(b.g) * 0.4),
        A = a.g[Math.max(0, a.g.length - 1 - potong([...a.g].reverse(), t))],
        B = b.g[potong(b.g, t)];
      a.akhir = t;
      b.awal = t;
      a.busur = Array.from({ length: 9 }, (_, i) => {
        const u = (i + 1) / 10,
          v = 1 - u;
        return [v * v * A[0] + 2 * v * u * P[0] + u * u * B[0], v * v * A[1] + 2 * v * u * P[1] + u * u * B[1]];
      });
      sudut.push({ d: a.r.daerah, p: [P, A, ...a.busur, B] });
    }
  // rangkai menjadi garis kanstin utuh
  const badan = a => {
    const i = a.awal ? potong(a.g, a.awal) : 0,
      j = a.akhir ? a.g.length - 1 - potong([...a.g].reverse(), a.akhir) : a.g.length - 1;
    return a.g.slice(i, Math.max(i, j) + 1);
  };
  const garis = [],
    sudah = new Set();
  for (const mulai of [...L.filter(a => !a.pangkal), ...L]) {
    if (sudah.has(mulai)) continue;
    let o = [],
      d = null;
    for (let a = mulai; a && !sudah.has(a); a = a.ujung) {
      sudah.add(a);
      if (d && a.r.daerah !== d) {
        garis.push({ d, g: o });
        o = [o.at(-1)];
      }
      d = a.r.daerah;
      o.push(...badan(a), ...(a.busur || []));
    }
    garis.push({ d, g: o });
  }
  return (jadi = {
    R,
    garis: garis.map(q => ({ d: q.d, g: jarang(q.g) })).filter(q => q.g.length > 1 && panjang(q.g) > 0.8),
    sudut,
  });
}
// aspal, sudut, dan kanstin semua jalan milik satu daerah
export function jalanDaerah(nama, { datar, garis, kanstin, smooth }) {
  const { R, garis: G, sudut } = susun(smooth);
  for (const r of R) if (r.daerah === nama && !r.tanpa) garis(...(r.bahan || [6, 3]), r.S, r.w, r.y ?? 0.02);
  for (const s of sudut) if (s.d === nama) datar(6, 3, s.p, 0.019);
  G.forEach((q, i) => {
    if (q.d === nama) kanstin(q.g, false, { sisi: 1, sd: 9 + (i % 50) });
  });
}
// potongan sebuah garis (setapak, kanstin lain) yang tidak berada di atas jalan. kecuali = nama jalan yang tidak dihitung
export function luarJalan(g, smooth, { sela = 0, kecuali = [], tutup = false } = {}) {
  const { R } = susun(smooth),
    q = R.filter(r => !kecuali.includes(r.nama)),
    G = rapat(tutup ? [...g, g[0]] : g),
    L = pilih(G, p => q.every(r => !diDekat(r.S, p[0], p[1], r.w / 2 + sela)));
  if (tutup && L.length > 1 && beda(L[0][0], L.at(-1).at(-1)) < 0.01) L[0] = [...L.pop(), ...L[0].slice(1)];
  return L.map(p => jarang(p));
}
export const diJalan = (x, z, sela = 0) =>
  JARINGAN.some(r => diDekat(r.titik || JALAN[r.nama][0], x, z, (r.lebar || JALAN[r.nama][1]) / 2 + sela, false));
