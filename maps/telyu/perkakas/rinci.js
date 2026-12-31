// Rincian bangunan kecil: pintu, jendela, pintu gulung, talang, AC, teras, meja, tong sampah.
// Ditempelkan di atas kotak bangunan yang sudah ada, memakai alat kit.js, jadi bentuk aslinya tidak berubah.
// Letak pintu dan jendela kantin, TJ Mart, Dormitory Hall, dan kios asrama belum terekam kamera: masih perkiraan.
import { diJalan } from './simpang.js';
import { KANTIN, MART, AULA, KOMPOS, TAMAN, KIOS } from '../tempat/asrama/index.js';
const acak = (...a) => {
  let s = 0;
  a.forEach((v, i) => {
    s += Math.round(v * 100) * (12.9898 + 65.13 * i);
  });
  s = Math.sin(s) * 43758.5453;
  return s - Math.floor(s);
};
export function rinci(D0, K) {
  // di Ringan semua rincian masuk ke satu bahan tembok dan tanpa papan nama, supaya jumlah gambarnya tidak bertambah
  const ganti = b => (b === 'kaca' ? b : 'tembok'),
    D = !K.hp
      ? D0
      : {
          ...D0,
          bidang: (b, ...a) => D0.bidang(ganti(b), ...a),
          muka: (...a) => bungkus(D0.muka(...a)),
          mukaKe: (...a) => bungkus(D0.mukaKe(...a)),
        },
    bungkus = f => {
      const g = (u0, u1, v0, v1, w, o = {}) => f(u0, u1, v0, v1, w, { ...o, b: ganti(o.b || 'hias') });
      g.kotak = (u0, u1, v0, v1, d, w, o = {}) => f.kotak(u0, u1, v0, v1, d, w, { ...o, b: ganti(o.b || 'tembok') });
      g.L = f.L;
      g.N = f.N;
      g.titik = f.titik;
      return g;
    };
  const { C, hp } = K,
    A = {},
    G = [];
  // satu sel dinding selebar w yang berpusat di u
  const SEL = {
    J(f, u, w, h, o) {
      const l = Math.min(1.9, w - 0.9),
        y = 1,
        t = Math.min(1.35, h - 1.7),
        k = o.kusen;
      f.kotak(u - l / 2 - 0.07, u + l / 2 + 0.07, y - 0.07, y + t + 0.07, 0.05, k);
      f(u - l / 2, u + l / 2, y, y + t, '#252c31', { b: 'kaca', maju: 0.06, k: 0.75 + 0.6 * acak(u, f.L, h) });
      for (const q of hp ? [0] : [-0.25, 0, 0.25]) f(u + q * l - 0.022, u + q * l + 0.022, y, y + t, k, { maju: 0.07 });
      f(u - l / 2, u + l / 2, y + t * 0.72, y + t * 0.72 + 0.045, k, { maju: 0.07 });
      f.kotak(u - l / 2 - 0.16, u + l / 2 + 0.16, y - 0.15, y - 0.07, 0.13, '#b3b0a8');
      f.kotak(u - l / 2 - 0.2, u + l / 2 + 0.2, y + t + 0.16, y + t + 0.25, 0.5, '#cbc9c1');
    },
    P(f, u, w, h, o) {
      const l = Math.min(1.7, w - 0.8),
        t = 2.2,
        p = o.pintu;
      f.kotak(u - l / 2 - 0.08, u + l / 2 + 0.08, 0, t + 0.08, 0.05, '#8b8a85');
      f(u - l / 2, u + l / 2, 0.02, t, p, { maju: 0.06, k: 0.9 });
      f(u - 0.015, u + 0.015, 0.02, t, '#3a3936', { maju: 0.07 });
      if (!hp)
        for (const e of [-1, 1]) {
          f(u + (e * l) / 4 - l / 6, u + (e * l) / 4 + l / 6, 1.15, 1.95, '#2b3236', { b: 'kaca', maju: 0.07 });
          f(u + (e * l) / 4 - l / 6, u + (e * l) / 4 + l / 6, 0.25, 0.95, p, { maju: 0.068, k: 0.72 });
          f.kotak(u + e * 0.09 - 0.02, u + e * 0.09 + 0.02, 0.95, 1.15, 0.07, '#a9acad', { b: 'logam' });
        }
      f.kotak(u - l / 2 - 0.3, u + l / 2 + 0.3, -0.2, 0.12, 0.75, '#9b988f');
      f.kotak(u - l / 2 - 0.35, u + l / 2 + 0.35, t + 0.2, t + 0.3, 0.95, '#cbc9c1');
    },
    R(f, u, w, h, o) {
      const l = w - 0.7,
        t = Math.min(2.75, h - 0.55),
        c = o.gulung[Math.floor(acak(u, f.L) * o.gulung.length)],
        buka = o.buka && acak(f.L, u, 3) < o.buka;
      f(u - l / 2, u + l / 2, 0.02, t, buka ? '#1d1b19' : c, { b: buka ? 'hias' : 'bilah', maju: 0.03 });
      f.kotak(u - l / 2 - 0.08, u + l / 2 + 0.08, t - 0.02, t + 0.34, 0.3, c);
      for (const e of [-1, 1]) f.kotak(u + (e * l) / 2 - 0.05, u + (e * l) / 2 + 0.05, 0, t, 0.08, '#77797a');
      if (!buka) f.kotak(u - l / 2, u + l / 2, 0.02, 0.12, 0.07, '#6b6c6c');
      else {
        f(u - l / 2, u + l / 2, t - 0.55, t, c, { b: 'bilah', maju: 0.05 });
        f.kotak(u - l / 2 + 0.1, u + l / 2 - 0.5, 0, 0.95, 0.34, o.meja[Math.floor(acak(u, 7) * o.meja.length)]);
        f.kotak(u - l / 2 + 0.05, u + l / 2 - 0.45, 0.95, 1, 0.4, '#c9c5bb');
        if (!hp) {
          for (let j = 0; j < 2; j++) {
            const y = 1.3 + j * 0.5;
            f(u - l / 2 + 0.15, u + l / 2 - 0.15, y - 0.03, y, '#8d8578', { maju: 0.045 });
            for (let q = u - l / 2 + 0.2; q < u + l / 2 - 0.3;) {
              const m = acak(q, j, u),
                b = m < 0.3 ? 0.34 : 0.11 + 0.12 * m,
                g = m < 0.3 ? 0.2 : 0.1 + 0.2 * acak(j, q);
              f(
                q,
                q + b,
                y,
                y + g,
                ['#a9a294', '#b39a5c', '#6d7d86', '#d9d4c8', '#8c8a7c', '#9a5a44'][Math.floor(acak(q, u, j) * 6)],
                { maju: 0.05, k: 0.55 },
              );
              q += b + 0.07 + 0.3 * acak(q, j) ** 2;
            }
          }
          f.kotak(u - 0.5, u - 0.1, 1, 1.28, 0.3, '#cfd3d2');
        }
      }
    },
    V(f, u, w, h) {
      const l = Math.min(1.8, w - 0.8),
        y = h - 1.15;
      f.kotak(u - l / 2 - 0.06, u + l / 2 + 0.06, y - 0.06, y + 0.66, 0.05, '#bdbab1');
      f(u - l / 2, u + l / 2, y, y + 0.6, '#2a2927', { maju: 0.06 });
      for (let i = 0; i < (hp ? 3 : 6); i++)
        f(u - l / 2, u + l / 2, y + 0.02 + i * 0.1, y + 0.075 + i * 0.1, '#a5a29a', { maju: 0.075 });
    },
    K(f, u, w, h, o) {
      const l = w - 0.5,
        t = Math.min(2.6, h - 0.7);
      f(u - l / 2, u + l / 2, 0.3, t, '#232a2e', { b: 'kaca', maju: 0.045, k: 0.8 + 0.5 * acak(u, h) });
      for (let q = 0; q <= 4; q++) {
        const v = u - l / 2 + (l * q) / 4;
        f.kotak(v - 0.035, v + 0.035, 0.22, t, 0.09, o.kusen);
      }
      for (const y of [0.22, 2.05, t]) f.kotak(u - l / 2, u + l / 2, y - 0.035, y + 0.035, 0.085, o.kusen);
    },
    '-'() {},
  };
  // rincian empat (atau lebih) sisi bangunan. pola[i] = huruf sel untuk sisi ke-i, diulang; datar = sisi yang beratap tritis
  A.fasad = (
    P,
    h,
    {
      pola = ['J'],
      sel = 4.4,
      kusen = '#d5d6d3',
      pintu = '#6d4a38',
      gulung = ['#8f9496', '#7d8b93', '#a39d91'],
      meja = ['#9c4a42', '#4f6a7a', '#b59a5a'],
      buka = 0,
      tiang = '#d8d5cb',
      kaki = '#7a7771',
      talang = [],
      ac = 0,
      tanpaAc = [],
      lewat = [],
    } = {},
  ) =>
    P.map((_, i) => {
      const f = D.mukaKe(P, i),
        L = f.L,
        p = pola[i % pola.length],
        n = Math.max(1, Math.round(L / sel)),
        w = L / n;
      if (lewat.includes(i)) return f;
      f.kotak(0, L, -0.2, 0.42, 0.045, kaki);
      f.kotak(-0.05, L + 0.05, h - 0.32, h - 0.06, 0.11, tiang);
      for (let k = 0; k <= n; k++) {
        const u = Math.min(L - 0.15, Math.max(0.15, k * w));
        f.kotak(u - 0.15, u + 0.15, 0, h - 0.3, 0.1, tiang);
      }
      for (let k = 0; k < n; k++) SEL[p[k % p.length]]?.(f, (k + 0.5) * w, w, h, { kusen, pintu, gulung, meja, buka });
      if (talang.includes(i)) {
        f.kotak(-0.3, L + 0.3, h - 0.1, h + 0.05, 0.17, '#a9aaa7', { mulai: 0.32 });
        for (let u = 0.35; u < L; u += Math.max(8, L / 3 - 0.2)) {
          const [x, z] = f.titik(u, 0.2);
          D.tabung(x, z, 0.05, 0, h - 0.35, '#b4b5b2', { n: 6, tutup: false });
          D.balok([x, h - 0.37, z], [...(q => [q[0], h - 0.08, q[1]])(f.titik(u, 0.4))], 0.09, '#b4b5b2');
        }
      }
      if (ac && !tanpaAc.includes(i))
        for (let k = 0; k < ac; k++) A.ac(f, (Math.floor(acak(i, k, L) * n) + 0.02) * w + 0.75, h - 1.05);
      return f;
    });
  // pendingin ruangan bagian luar
  A.ac = (f, u, y) => {
    if (hp) return f.kotak(u - 0.42, u + 0.42, y, y + 0.56, 0.3, '#c4c4bf', { mulai: 0.08 });
    f.kotak(u - 0.42, u + 0.42, y, y + 0.56, 0.3, '#d6d6d1', { mulai: 0.08 });
    f(u - 0.3, u + 0.16, y + 0.06, y + 0.5, '#55585a', { maju: 0.39 });
    if (!hp) {
      for (let i = 0; i < 5; i++)
        f(u - 0.3, u + 0.16, y + 0.1 + i * 0.085, y + 0.125 + i * 0.085, '#b9bab6', { maju: 0.4 });
      f(u - 0.025 + 0.3, u + 0.3 + 0.02, y - 1.2, y, '#c9c7c0', { maju: 0.04 });
    }
    f.kotak(u - 0.36, u - 0.31, y - 0.06, y, 0.34, '#6f7072');
    f.kotak(u + 0.31, u + 0.36, y - 0.06, y, 0.34, '#6f7072');
  };
  // teras: lantai, tiang besi, dan atap seng miring di depan dinding
  A.teras = (f, u0, u1, dalam, h, { warna = '#9aa0a2', tepi = '#a13a3a', lantai = '#a7a49b', jarak = 3.6 } = {}) => {
    const q = (u, d, y) => {
        const [x, z] = f.titik(u, d);
        return [x, y, z];
      },
      n = Math.max(1, Math.round((u1 - u0) / jarak));
    D.bidang(
      hp ? 'tembok' : 'genteng',
      [
        q(u0 - 0.2, 0.05, h),
        q(u1 + 0.2, 0.05, h),
        q(u1 + 0.2, dalam + 0.4, h - 0.42),
        q(u0 - 0.2, dalam + 0.4, h - 0.42),
      ],
      [0, 1, 0],
      C(warna),
    );
    if (lantai) f.kotak(u0 - 0.1, u1 + 0.1, -0.2, 0.1, dalam + 0.1, lantai);
    const y = h - 0.5;
    D.balok(q(u0 - 0.2, dalam + 0.42, h - 0.47), q(u1 + 0.2, dalam + 0.42, h - 0.47), 0.05, tepi, { h: 0.2 });
    D.balok(q(u0, dalam, y), q(u1, dalam, y), 0.08, '#7b7f81');
    for (let k = 0; k <= n; k++) {
      const u = u0 + ((u1 - u0) * k) / n,
        [x, z] = f.titik(u, dalam);
      D.tabung(x, z, 0.05, 0, y, '#7b7f81', { n: 6, tutup: false });
      D.balok(q(u, 0.05, h - 0.06), q(u, dalam + 0.3, h - 0.48), 0.06, '#7b7f81');
    }
  };
  // meja makan dengan dua bangku panjang
  A.meja = (x, z, r, w = '#8a6a4c') => {
    const c = Math.cos(r),
      s = Math.sin(r),
      q = (a, e) => [x + a * c - e * s, z + a * s + e * c];
    D.kotak(x, z, 1.8, 0.75, 0.7, 0.76, r, w, { bawah: true });
    for (const e of [-1, 1]) {
      D.kotak(...q(e * 0.72, 0), 0.07, 0.6, 0, 0.7, r, '#54575a', { atap: false });
      D.kotak(...q(0, e * 0.66), 1.7, 0.3, 0.4, 0.46, r, w, { bawah: true });
      if (!hp)
        for (const a of [-0.7, 0.7]) D.kotak(...q(a, e * 0.66), 0.06, 0.24, 0, 0.4, r, '#54575a', { atap: false });
    }
    if (!hp && acak(x, z) < 0.6) {
      D.tabung(...q(0.2, 0.05), 0.045, 0.76, 0.95, '#a8433a', { n: 6 });
      D.kotak(...q(-0.15, 0), 0.16, 0.1, 0.76, 0.86, r, '#ddd9cf');
    }
  };
  // bangku taman
  A.bangku = (x, z, r, w = '#7c5c42') => {
    const c = Math.cos(r),
      s = Math.sin(r),
      q = (a, e) => [x + a * c - e * s, z + a * s + e * c];
    for (const e of [-0.15, 0, 0.15]) D.kotak(...q(0, e), 1.6, 0.11, 0.43, 0.47, r, w, { bawah: true });
    for (const y of [0.62, 0.78]) D.kotak(...q(0, 0.26), 1.6, 0.04, y, y + 0.1, r, w, { bawah: true });
    for (const a of [-0.65, 0.65]) {
      D.kotak(...q(a, 0), 0.06, 0.4, 0, 0.43, r, '#3e4143', { atap: false });
      D.kotak(...q(a, 0.23), 0.06, 0.05, 0.4, 0.88, r, '#3e4143');
    }
  };
  // tiga tong sampah terpilah
  A.tong = (x, z, r) => {
    if (hp && acak(x, z) < 0.5) return;
    const c = Math.cos(r),
      s = Math.sin(r);
    ['#4a6f4c', '#b0933f', '#94423b'].forEach((w, i) => {
      const a = (i - 1) * 0.52,
        X = x + a * c,
        Z = z + a * s;
      D.tabung(X, Z, 0.19, 0.12, 0.78, w, { n: 9, r1: 0.22 });
      D.tabung(X, Z, 0.235, 0.78, 0.86, w, { n: 9, r1: 0.2 });
    });
    if (!hp)
      for (const e of [-1, 1])
        D.balok([x + e * 0.8 * c, 0, z + e * 0.8 * s], [x + e * 0.8 * c, 0.95, z + e * 0.8 * s], 0.04, '#5a5d5f');
  };
  // kotak dan karung barang
  A.barang = (x, z, r, n = 4) => {
    if (hp) return;
    for (let i = 0; i < n; i++) {
      const a = acak(x, i) * 1.8 - 0.9,
        e = acak(z, i, 2) * 0.7 - 0.35,
        h = 0.22 + 0.3 * acak(i, x, z),
        b = 0.3 + 0.25 * acak(x, z, i);
      D.kotak(
        x + a * Math.cos(r) - e * Math.sin(r),
        z + a * Math.sin(r) + e * Math.cos(r),
        b,
        b * 0.8,
        0,
        h,
        r + acak(i, z) * 0.6,
        ['#a98b62', '#8c7350', '#5d7385', '#9a4d44', '#c7c1b3'][Math.floor(acak(i, x, 5) * 5)],
      );
    }
  };
  // lampu tempel, kotak meteran, keran: benda kecil di dinding
  A.kecil = (f, h) => {
    if (hp) return;
    f.kotak(1.1, 1.45, 1.5, 1.95, 0.14, '#6d7274');
    f(1.15, 1.4, 1.68, 1.9, '#c9cfd1', { maju: 0.15 });
    if (!hp) f(1.25, 1.29, 1.95, h - 0.3, '#b9b7b0', { maju: 0.04 });
    f.kotak(f.L * 0.22 - 0.12, f.L * 0.22 + 0.12, h - 0.62, h - 0.5, 0.22, '#e6e3d6');
  };
  A.nama = (
    f,
    teks,
    { u = f.L / 2, y, h = 0.7, w = teks.length * h * 0.72, warna = '#e8e6df', latar = '#8e2f36', maju = 0.16 } = {},
  ) => {
    const [x, z] = f.titik(u, maju);
    f.kotak(u - w / 2 - 0.12, u + w / 2 + 0.12, y - h / 2 - 0.1, y + h / 2 + 0.1, 0.08, latar, { mulai: maju - 0.09 });
    if (hp) return;
    G.push(K.tulisan(teks, { w, h, x, y, z, arah: Math.atan2(f.N[0], f.N[2]), warna }));
    const m = G[G.length - 1];
    m.position.x += f.N[0] * 0.02;
    m.position.z += f.N[2] * 0.02;
  };
  // lampu jalan, rambu, tempat tanaman, dan perabot yang berbaris di sepanjang jalan (tidak dipasang di Ringan)
  A.lampu = (x, z, r, h = 6.2) => {
    const c = Math.cos(r),
      s = Math.sin(r);
    D.tabung(x, z, 0.16, -0.1, 0.5, '#8f9290', { n: 8 });
    D.tabung(x, z, 0.065, 0.5, h, '#a3a7a7', { n: 7, r1: 0.045, tutup: false });
    D.balok([x, h - 0.05, z], [x + c * 1.5, h + 0.28, z + s * 1.5], 0.055, '#a3a7a7');
    D.kotak(x + c * 1.7, z + s * 1.7, 0.62, 0.2, h + 0.24, h + 0.34, r, '#d3d5d2', { bawah: true });
  };
  A.rambu = (x, z, r, w = '#2c5a8c') => {
    D.tabung(x, z, 0.032, 0, 2.5, '#8b8f90', { n: 6, tutup: false });
    D.kotak(x, z, 0.05, 0.5, 1.95, 2.45, r, w, { bawah: true });
    D.kotak(x, z, 0.058, 0.4, 2.16, 2.24, r, '#e4e4de');
  };
  A.pot = (x, z, w = '#a9a59a') => {
    D.tabung(x, z, 0.3, 0, 0.48, w, { n: 10, r1: 0.4, tutup: false });
    D.tabung(x, z, 0.36, 0.42, 0.43, '#4b3a2b', { n: 10 });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = 0.12 + 0.2 * acak(x, i);
      D.balok(
        [x, 0.43, z],
        [x + Math.cos(a) * q * 1.7, 0.75 + 0.35 * acak(z, i), z + Math.sin(a) * q * 1.7],
        0.13,
        ['#4e5f34', '#5f6b38', '#40542f'][i % 3],
        { h: 0.025 },
      );
    }
  };
  A.sepanjang = (garis, lebar, { jarak = 26, geser = 1.3, mulai = 9, hindar = () => false } = {}) => {
    if (hp) return;
    let s = 0,
      n = 0,
      t = mulai;
    for (let i = 0; i < garis.length - 1; i++) {
      const [a, b] = [garis[i], garis[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        N = [-u[1], u[0]];
      for (; t < s + L; t += jarak / 2, n++) {
        const q = t - s,
          e = n % 4 < 2 ? 1 : -1,
          d = lebar / 2 + geser,
          p = (m, o = 0) => [a[0] + u[0] * (q + o) + N[0] * m * e, a[1] + u[1] * (q + o) + N[1] * m * e],
          [x, z] = p(d);
        if (hindar(x, z) || diJalan(x, z, Math.min(1, geser - 0.2))) continue;
        const kd = Math.atan2(-N[1] * e, -N[0] * e);
        if (n % 2 === 0) A.lampu(x, z, kd);
        else if (n % 8 === 1) {
          A.bangku(...p(d + 0.5), kd + Math.PI / 2 + Math.PI);
          A.tong(...p(d + 0.4, 2), Math.atan2(u[1], u[0]));
        } else if (n % 8 === 3) A.rambu(x, z, Math.atan2(u[1], u[0]), n % 16 === 3 ? '#2c5a8c' : '#a8363a');
        else if (n % 8 === 5) {
          D.kotak(...p(d), 0.55, 0.4, 0, 1.15, Math.atan2(u[1], u[0]), '#8b9591');
          D.kotak(...p(d), 0.62, 0.46, 1.15, 1.21, Math.atan2(u[1], u[0]), '#747c79');
        } else {
          const [X, Z] = p(d);
          D.tabung(X, Z, 0.11, 0, 0.62, '#9c2f2c', { n: 8 });
          D.tabung(X, Z, 0.07, 0.62, 0.74, '#9c2f2c', { n: 8 });
          D.balok([X - 0.2, 0.45, Z], [X + 0.2, 0.45, Z], 0.1, '#8b2a28');
        }
      }
      s += L;
    }
  };
  A.D = D;
  A.jadi = async () => {
    const g = await D0.jadi();
    for (const m of G) g.add(m);
    return g;
  };
  return A;
}

// rincian kantin, TJ Mart, Dormitory Hall, dan kios asrama; badannya ada di tempat/asrama/
// D = kelompok bangunan yang ditumpangi, bagian = 'asrama' (tempat/plaza.js) | 'aula' (tempat/gku.js) | 'kios' (tempat/tengah.js), supaya ikut daerah terdekat
export async function asramaKecil(D0, K, bagian) {
  const A = rinci(D0, K),
    D = A.D,
    hp = K.hp,
    benih = K.benih(5150),
    P = ([x, z, w, d, r], e = 0) => D.sudut(x, z, w + e, d + e, -r),
    PI = Math.PI;
  // sudut(): sisi 0 dan 2 selebar w (ujung segitiga atap), sisi 1 dan 3 sepanjang d (tritis)
  const arah = f => Math.atan2(f.N[0], f.N[2]);
  if (bagian === 'asrama') {
    {
      const f = A.fasad(P(KANTIN), 4.2, {
        pola: ['PJJJ', 'RRRK', 'JVPV', 'RRKR'],
        buka: 0.7,
        talang: [1, 3],
        ac: 1,
        tanpaAc: [0, 2],
        sel: 4.6,
      });
      for (const i of [1, 3]) {
        A.teras(f[i], 1, f[i].L - 1, 4.2, 3.55, { warna: i > 1 ? '#8b7a6b' : '#83736a' });
        for (let u = 3; u < f[i].L - 2; u += hp ? 10.2 : 3.4)
          for (const d of [1.5, 3.2])
            A.meja(...f[i].titik(u + (d > 2 ? 0.5 : 0), d), -arah(f[i]), u % 2 > 1 ? '#8a6a4c' : '#a7a39a');
        A.tong(...f[i].titik(0.2, 3.4), -arah(f[i]));
        A.barang(...f[i].titik(f[i].L - 0.4, 0.8), -arah(f[i]), 5);
      }
      for (const i of [0, 2]) {
        A.kecil(f[i], 4.2);
        A.barang(...f[i].titik(f[i].L - 3, 0.8), -arah(f[i]), 6);
        f[i].kotak(f[i].L / 2 - 1.4, f[i].L / 2 + 1.4, 4.55, 5.2, 0.06, '#8f8c84');
        for (let j = 0; j < 6; j++)
          f[i](f[i].L / 2 - 1.3, f[i].L / 2 + 1.3, 4.6 + j * 0.1, 4.65 + j * 0.1, '#4d4b47', { maju: 0.07 });
        A.nama(f[i], 'KANTIN ASRAMA', { y: 3.45, h: 0.62 });
      }
    }
    await K.jeda();
    {
      const f = A.fasad(P(MART), 3.6, {
        pola: ['KPK', 'KRJJV', 'JP', 'VJRK'],
        buka: 0.6,
        talang: [1, 3],
        ac: 1,
        tanpaAc: [0],
        sel: 4,
      });
      A.teras(f[0], 0.6, f[0].L - 0.6, 2.4, 3.05, { warna: '#8a4038' });
      A.nama(f[0], 'TJ MART', { y: 3.75, h: 0.7, maju: 0.2 });
      A.tong(...f[0].titik(0.4, 1.6), -arah(f[0]));
      A.barang(...f[0].titik(f[0].L - 1.4, 0.7), -arah(f[0]), 5);
      A.teras(f[1], 1, 13, 2.2, 3, {});
      for (const u of [3, 7, 11]) A.meja(...f[1].titik(u, 1.4), -arah(f[1]));
      A.kecil(f[2], 3.6);
      A.kecil(f[3], 3.6);
      A.barang(...f[3].titik(9, 0.7), -arah(f[3]), 6);
    }
    await K.jeda();
    {
      const f = A.fasad(P(KOMPOS), 3.2, { pola: ['RRV', 'V', 'JP', 'J'], sel: 4.4, buka: 0.5 });
      for (const u of [2, 7, 11]) A.barang(...f[0].titik(u, 1), -arah(f[0]), 6);
      A.tong(...f[2].titik(3, 0.8), -arah(f[2]));
      A.kecil(f[2], 3.2);
    }
    for (const [k, t] of TAMAN.entries()) {
      await K.jeda();
      const f = A.fasad(P(t), k ? 3.2 : 3.6, {
        pola: [
          ['RRK', 'RK', 'RPR', 'JP'],
          ['RR', 'V', 'JV', 'V'],
          ['JV', 'RR', 'V', 'JP'],
        ][k],
        sel: 3.7,
        buka: 0.75,
        ac: 1,
        tiang: '#cfcfc9',
      });
      [[0, 2], [0], [1]][k].forEach(i => {
        A.teras(f[i], 0.3, f[i].L - 0.3, k ? 2 : 2.6, 3, { warna: ['#8c4a42', '#7f8b8f', '#a59a86'][k] });
        if (!k) for (let u = 2.4; u < f[i].L - 1.5; u += 3.3) A.meja(...f[i].titik(u, 1.6), -arah(f[i]), '#9a7b58');
      });
      A.kecil(f[3], 3.2);
    }
    A.tong(-117.5, -83.4, 0.2);
    A.bangku(-121.6, -97, 1.4);
    A.bangku(-109.5, -97.4, -1.3);
    A.bangku(-101.6, -105, 2.4);
  }
  if (bagian === 'aula') {
    const f = A.fasad(P(AULA), 4.2, {
      pola: ['KPK', 'JJPJJV', 'JPJ', 'JJVJJP'],
      talang: [1, 3],
      ac: 3,
      tanpaAc: [0],
      sel: 4.2,
    });
    A.teras(f[0], 2, f[0].L - 2, 3, 3.4, { warna: '#8f979a' });
    A.nama(f[0], 'DORMITORY HALL', { y: 3.85, h: 0.5, maju: 0.2 });
    for (const i of [1, 3]) {
      A.kecil(f[i], 4.2);
      for (let u = 9; u < f[i].L; u += 17) A.bangku(...f[i].titik(u, 0.8), PI - arah(f[i]));
      A.tong(...f[i].titik(5, 0.7), -arah(f[i]));
    }
  }
  // deret kios beratap: sekat, meja dagangan, rak, dan spanduk kain di tiap petak
  if (bagian === 'kios' && hp)
    for (const [x, z, w, d] of KIOS)
      for (let i = 0; i <= 8; i++) D.kotak(x - d / 2 + (i * d) / 8, z, 0.1, w - 0.6, 0, 2.5, 0, '#a9a498');
  if (bagian === 'kios' && !hp)
    KIOS.forEach(([x, z, w, d], q) => {
      const n = Math.round(d / 3.7),
        s = d / n;
      for (let i = 0; i <= n; i++) {
        const X = x - d / 2 + i * s;
        D.kotak(X, z, 0.1, w - 1.2, 0, 2.3, 0, '#b8b3a7');
        for (const e of [-1, 1]) D.kotak(X, z + e * (w / 2 - 0.25), 0.1, 0.1, 0, 2.75, 0, '#7d8082', { atap: false });
        if (i === n) break;
        const c = X + s / 2,
          v = (i * 7 + q * 3) % 5,
          W = ['#8e3f3a', '#4c6a80', '#b3974f', '#5d7a55', '#8a8478'][v];
        D.kotak(c, z, s - 0.1, 0.1, 0, 2.3, 0, '#c4bfb2');
        if ((i * 5 + q) % 7 === 3) {
          for (const e of [-1, 1]) {
            const f = D.muka([c - s / 2 + 0.1, z + e * 1.6], [c + s / 2 - 0.1, z + e * 1.6], 0, -e);
            f(0, f.L, 0, 2.2, '#8b9092', { b: 'bilah' });
          }
          continue;
        }
        for (const e of [-1, 1]) {
          D.kotak(c - 0.25, z + e * (w / 2 - 0.9), s - 1, 0.55, 0, 0.92, 0, W);
          D.kotak(c - 0.25, z + e * (w / 2 - 0.9), s - 0.9, 0.65, 0.92, 0.97, 0, '#c9c5ba');
          const f = D.muka([c - s / 2 + 0.1, z + e * 0.06], [c + s / 2 - 0.1, z + e * 0.06], 0, -e);
          if (!K.hp)
            for (let j = 0; j < 3; j++) {
              f.kotak(0.1, f.L - 0.1, 1.12 + j * 0.4, 1.15 + j * 0.4, 0.26, '#8a8174');
              for (let u = 0.15, m = i * 3 + j; u < f.L - 0.4; m++) {
                const b = 0.12 + 0.07 * ((m * 7) % 4);
                f.kotak(
                  u,
                  u + b,
                  1.15 + j * 0.4,
                  1.29 + j * 0.4 + 0.03 * ((m * 5) % 4),
                  0.18,
                  ['#a9a294', '#b39a5c', '#6d7d86', '#d9d4c8', '#8c8a7c', '#9a5a44'][(m * 11) % 6],
                );
                u += b + 0.06 + 0.09 * ((m * 3) % 4);
              }
            }
          D.kotak(c, z + e * (w / 2 - 0.2), s - 0.2, 0.03, 2.18, 2.62, 0, W, { bawah: true });
          if ((i + (e > 0)) % 3 === 0) A.meja(c, z + e * (w / 2 + 1.1), 0);
          else if ((i + (e > 0)) % 3 === 1) A.barang(c + 0.9, z + e * (w / 2 - 0.3), 0, 3);
        }
      }
    });
  K.benih(benih);
  return A.jadi();
}
