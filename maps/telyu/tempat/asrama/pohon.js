// Letak pohon dan tanah gundul di kompleks asrama. Tiap fungsi mengembalikan daftar letak dengan undian tetapnya sendiri.
// Dipakai: pohonAsrama(), rimbunAsrama(), gundulAsrama()
import { GEDUNG, GANG, LORONG } from './tapak.js';

// [x, z, skala, warna, putar]; letaknya diacak tetap supaya sama di setiap perangkat
export function pohonAsrama() {
  let s = 77;
  const R = (a, b) => {
    s = Math.imul(s ^ (s >>> 15), 1 | s);
    s ^= s + Math.imul(s ^ (s >>> 7), 61 | s);
    return a + (b - a) * (((s ^ (s >>> 14)) >>> 0) / 4294967296);
  };
  const kecil = [],
    besar = [],
    hijau = () => {
      const k = R(0.34, 0.56);
      return [k * R(0.95, 1.1), k * 0.95, k * R(0.9, 1.15)];
    };
  const dekatBangunan = (x, z) =>
    GEDUNG.some(g => Math.abs(x - g[0]) < 11.6 && Math.abs(z - g[1]) < 27.4) ||
    GEDUNG.some(g => {
      const e = g[3] ? 1 : -1;
      return Math.abs(x - g[0] - e * 13) < 5 && Math.abs(z - g[1]) < 6;
    });
  const bersih = (x, z) =>
    !dekatBangunan(x, z) &&
    GANG.every(g => Math.abs(x - g) > 1.9) &&
    LORONG.every(l => Math.abs(z - l) > 1.9) &&
    !(x > -124 && x < -89 && z > -83 && z < -57);
  // rapat di gang antar punggung gedung, jarang di halaman yang berhadapan teras
  for (const [x, jarak] of [
    [-92, 13],
    [-126, 9.5],
    [-160, 17],
    [-194, 11],
  ])
    for (const e of [-1, 1])
      for (let z = 7 + e * 2; z > -182; z -= jarak * R(0.8, 1.25)) {
        const X = x + e * R(2.6, 4),
          Z = z + R(-1, 1);
        if (x === -92 && Z < -112) continue;
        if (x === -194 && e < 0 && Z > -54) continue;
        if (bersih(X, Z)) kecil.push([X, Z, R(1.1, 1.75), hijau(), R(0, 6.28)]);
      }
  for (const z of [-118, -184.5])
    for (const e of [-1, 1])
      for (let x = -98; x > -192; x -= 11 * R(0.8, 1.3)) {
        const X = x,
          Z = z + e * R(2.6, 4.4);
        if (bersih(X, Z)) kecil.push([X, Z, R(1.1, 1.8), hijau(), R(0, 6.28)]);
      }
  // Asrama Park: pohon besar yang rimbun
  for (const [x, z] of [
    [-98, -88],
    [-99, -99],
    [-110, -90],
    [-108, -104],
    [-119, -95],
    [-118, -107],
    [-104, -112],
  ])
    besar.push([x, z, R(0.55, 0.8), hijau().map(v => v * 0.7), R(0, 6.28)]);
  for (let i = 0; i < 9; i++)
    besar.push([R(-203, -198), -62 - i * 14 + R(-3, 3), R(0.55, 0.8), hijau().map(v => v * 0.7), R(0, 6.28)]);
  return { kecil, besar };
}

// pohon yang di foto drone menutup sela gedung dan Asrama Park, ditambahkan di antara pohon lama (Tinggi dan Ultra, ditanam tempat/timur.js)
export function rimbunAsrama() {
  let s = 4099;
  const R = (a = 0, b = 1) => {
      s = (s * 16807) % 2147483647;
      return a + ((b - a) * s) / 2147483647;
    },
    P = pohonAsrama(),
    ada = [...P.kecil, ...P.besar].map(([x, z]) => [x, z]),
    besar = [],
    kecil = [];
  const boleh = (x, z, j) =>
    GEDUNG.every(g => Math.abs(x - g[0]) > 10.6 || Math.abs(z - g[1]) > 27) &&
    GEDUNG.every(g => {
      const e = g[3] ? 1 : -1;
      return Math.abs(x - g[0] - e * 13) > 6 || Math.abs(z - g[1]) > 6;
    }) &&
    GANG.every(g => Math.abs(x - g) > 2) &&
    LORONG.every(l => Math.abs(z - l) > 2) &&
    !(x > -124 && x < -89 && z > -84 && z < -56) &&
    ada.every(q => Math.hypot(q[0] - x, q[1] - z) > j);
  const warna = () => {
    const k = R(0.2, 0.34),
      t = R();
    return [k * (t < 0.2 ? 1.25 : 1), k * (t < 0.2 ? 1.12 : 1), k * R(0.75, 1)];
  };
  for (let i = 0; i < 900 && besar.length < 34; i++) {
    const [x0, x1, z0, z1] = i % 3 ? [-124, -90, -126, -84] : [-196, -90, -181, -50],
      x = R(x0, x1),
      z = R(z0, z1);
    if (!boleh(x, z, 4.4)) continue;
    ada.push([x, z]);
    besar.push([x, z, R(0.52, 0.92), R(0, 6.28), warna(), 0]);
  }
  for (let i = 0; i < 2600 && kecil.length < 96; i++) {
    const x = R(-199, -52),
      z = R(-184, 9);
    if (!boleh(x, z, 3.1) || (x > -88 && z < -112)) continue;
    ada.push([x, z]);
    kecil.push([x, z, R(0.8, 1.75), R(0, 6.28), warna().map(v => v * 1.45), 0.02]);
  }
  return { besar, kecil };
}
// tanah gundul, bekas injakan, dan rumput yang lebih lebat di halaman asrama: [x, z, jari-jari, lonjong, arah, jenis]
export function gundulAsrama() {
  let s = 90217;
  const R = (a = 0, b = 1) => {
      s = (s * 16807) % 2147483647;
      return a + ((b - a) * s) / 2147483647;
    },
    S = [];
  const kosong = (x, z, e = 0) =>
    GEDUNG.every(g => Math.abs(x - g[0]) > 10.9 + e || Math.abs(z - g[1]) > 26.4 + e) &&
    GEDUNG.every(g => {
      const k = g[3] ? 1 : -1;
      return Math.abs(x - g[0] - k * 11) > 5.5 || Math.abs(z - g[1]) > 4.5;
    }) &&
    GANG.every(g => Math.abs(x - g) > 1.9 + e) &&
    LORONG.every(l => Math.abs(z - l) > 1.9 + e) &&
    !(x > -29 && Math.abs(z + 18.7) < 4);
  for (let i = 0; i < 400 && S.length < 60; i++) {
    const x = R(-90, -26.6),
      z = R(-88, 9);
    if (kosong(x, z, 0.8)) S.push([x, z, R(0.4, 1.9), R(0.3, 0.8), R(0, 3.1), R()]);
  }
  return S;
}
