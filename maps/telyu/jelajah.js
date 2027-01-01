// Data untuk menjelajahi map TULT. Koordinat dunia: titik nol = petak parkir kosong, [x, z] dalam meter.
// Setelah mengubah batas, titik mulai, atau bentuk map, jalankan: node alat/jalur.mjs telyu
import { bawah } from './tempat/basemen/denah.js';
import { msu } from './tempat/elektro/denah.js';
const JARI = 0.28,
  KELILING = Array.from({ length: 8 }, (_, i) => [
    Math.cos((i * Math.PI) / 4) * JARI,
    Math.sin((i * Math.PI) / 4) * JARI,
  ]);
// letak di masjid: u = meter ke utara, t = meter ke timur dari pusatnya; -11,85 dan -4,6 menggeser ke titik nol dunia
const DI = (u, t) => msu(u, t).map((v, i) => v - [11.85, 4.6][i]),
  DARI_ATAS = [DI(-4, 78)[0], 30, DI(-4, 78)[1]];
export const jelajah = {
  // tepi daerah yang sudah dipetakan dan enak dilihat dari dekat. Tambah titiknya kalau map meluas.
  batas: [
    [-216, -209],
    [-103, -210],
    [-37, -131],
    [-31, -108],
    [4, -108],
    [4, -118],
    [72, -134],
    [90, -134],
    [92, -75],
    [96, -75],
    [96, -67],
    [92, -67],
    [93, -32],
    [58, -25.5],
    [30, -19],
    [20, 8],
    [10, 30],
    [6, 48],
    [34, 56],
    [30, 74],
    [31, 77],
    [50, 200],
    [64, 310],
    [82, 455],
    [83, 490],
    [96, 514],
    [103, 587],
    [100, 624],
    [67, 644],
    [19, 633],
    [-29, 616],
    [-109, 577],
    [-176, 560],
    [-262, 574],
    [-300, 584],
    [-326, 604],
    [-346, 594],
    [-394, 548],
    [-450, 498],
    [-482, 472],
    [-530, 451],
    [-592, 448],
    [-638, 396],
    [-652, 428],
    [-672, 460],
    [-722, 457],
    [-760, 440],
    [-790, 440],
    [-866, 420],
    [-900, 335],
    [-900, 58],
    [-662, 56],
    [-512, 56],
    [-510, -22],
    [-300, -22],
    [-216, -14],
  ],
  mulai: [[0, 0]],
  // atap yang bisa dicapai lewat tangga petugas, bukan tempat jalan-jalan: [x0, z0, x1, z1, y], di atas y tidak bisa
  // dipijak. Isinya tangga atap Gedung H
  tutup: [[-844, 185, -751, 244, 5]],
  // lantai di bawah tanah tidak muat di data jalur (data/jalur/ hanya sampai -0,48 m), jadi dibaca langsung dari denah
  // basemennya. undefined = pakai data jalur, null = tertutup
  bawahTanah: (x, z, y) => {
    if (y > -0.3) return undefined;
    const X = x + 11.85,
      Z = z + 4.6,
      h = bawah(X, Z);
    return h === undefined || h === null || KELILING.some(([a, b]) => bawah(X + a, Z + b) === null)
      ? h === undefined
        ? undefined
        : null
      : h;
  },
  // daerah terbang boleh lebih luas, karena dari atas benda di sekitarnya sudah pantas dilihat
  batasDrone: [
    [-235, -220],
    [-40, -220],
    [100, -150],
    [100, -20],
    [76, 0],
    [76, 98],
    [20, 280],
    [-90, 420],
    [-370, 470],
    [-905, 470],
    [-905, 50],
    [-530, 50],
    [-530, -50],
    [-235, -50],
  ],
  tinggiDrone: 125,
  // pintu yang dipakai kamera waktu berpindah tempat (lintasan.js): dari dalam daerah ini ia keluar lewat titik-titiknya.
  // Tempat lain mencari sendiri jalan terdekat ke langit terbuka
  lewat: [
    {
      dalam: (x, z) => {
        const [a, b] = DI(0, 0),
          u = (x - a) * 0.934 + (z - b) * 0.358,
          t = (b - z) * -0.935 - (x - a) * 0.355;
        return Math.abs(u) < 18 && t > -17 && t < 44;
      },
      titik: [DI(-1, 20), DI(-1, 51)], // pintu timur, lalu ujung plaza
    },
  ],
  // jalan = berdiri di sini (tinggi = ambil lantai atas kalau ada dua lantai); drone = posisi terbang; arah = derajat
  // kompas (0 utara, 90 timur, 180 selatan, 270 barat)
  tempat: [
    { nama: 'Masjid Syamsul Ulum', jalan: DI(0, -3.8), arah: 291, drone: DARI_ATAS, arahDrone: 291, tunduk: -18 },
    { nama: 'Parkiran', jalan: [0, 0], arah: 285, drone: [30, 26, 20], arahDrone: 223, tunduk: -26 },
    { nama: 'Plaza TULT', jalan: [-17, -62], arah: 5, drone: [-40, 16, -20], arahDrone: 325, tunduk: 6 },
    { nama: 'Tangga TULT', jalan: [9.4, -67.4], tinggi: 7, arah: 200, drone: [-26, 9, -50], arahDrone: 38, tunduk: 4 },
    { nama: 'Basemen TULT', jalan: [50.2, -29], arah: 265, drone: [40.9, 12, -13.7], arahDrone: 298, tunduk: -27 },
    { nama: 'Belakang TULT', jalan: [79.5, -62], arah: 180, drone: [124, 62, -66], arahDrone: 184, tunduk: -4 },
    { nama: 'Asrama', jalan: [-69, -46], arah: 90, drone: [-12, 22, -6], arahDrone: 220, tunduk: -16 },
    { nama: 'Asrama Park', jalan: [-119, -100], arah: 90, drone: [-150, 30, -60], arahDrone: 311, tunduk: -28 },
    { nama: 'Kantin asrama', jalan: [-86, -131], arah: 306, drone: [-108, 27, -186], arahDrone: 41, tunduk: -28 },
    { nama: 'Lapangan bola', jalan: [-108, 50], arah: 10, drone: [-150, 22, 75], arahDrone: 60, tunduk: -8 },
    { nama: 'Techno Park', jalan: [-125, 214], arah: 20, drone: [-190, 42, 205], arahDrone: 55, tunduk: -20 },
    { nama: 'Kolam', jalan: [-180, 137], arah: 135, drone: [-222, 26, 112], arahDrone: 125, tunduk: -8 },
    { nama: 'Convention Hall', jalan: [-179, 292], arah: 237, drone: [-140, 30, 330], arahDrone: 308, tunduk: -16 },
    { nama: 'GKU', jalan: [-338, 166.5], arah: 283, drone: [-300, 45, 215], arahDrone: 300, tunduk: -12 },
    { nama: 'Asrama putri', jalan: [-330, 50.5], arah: 292, drone: [-480, 50, 60], arahDrone: 60, tunduk: -16 },
    { nama: 'Parkir motor GKU', jalan: [-225, 100], arah: 200, drone: [-240, 62, 10], arahDrone: 232, tunduk: -18 },
    { nama: 'Rektorat', jalan: [-505, 262], arah: 278, drone: [-470, 34, 285], arahDrone: 245, tunduk: -20 },
    { nama: 'Danau', jalan: [-410, 307], arah: 70, drone: [-350, 26, 385], arahDrone: 240, tunduk: -14 },
    { nama: 'Jalan utama', jalan: [-487.4, 420], arah: 270, drone: [-430, 60, 440], arahDrone: 255, tunduk: -16 },
    { nama: 'Gerbang depan', jalan: [-496, 452], arah: 268, drone: [-470, 34, 500], arahDrone: 245, tunduk: -16 },
    { nama: 'Jl. Sukapura', jalan: [34, 262], arah: 84, drone: [110, 48, 330], arahDrone: 40, tunduk: -16 },
    { nama: 'Jalan barat', jalan: [-641.5, 210], arah: 90, drone: [-600, 40, 130], arahDrone: 235, tunduk: -16 },
    { nama: 'Fakultas Elektro', jalan: [-745, 355.2], arah: 180, drone: [-650, 60, 400], arahDrone: 235, tunduk: -18 },
    { nama: 'Lapangan rumput', jalan: [-552, 430], arah: 300, drone: [-540, 20, 470], arahDrone: 275, tunduk: -14 },
    { nama: 'Gedung FIT', jalan: [-360, 478], arah: 230, drone: [-318, 34, 520], arahDrone: 235, tunduk: -14 },
    { nama: 'Bundaran Tel-U', jalan: [-330, 556], arah: 100, drone: [-335, 34, 640], arahDrone: 272, tunduk: -18 },
    { nama: 'Gerbang', jalan: [-45, 13], arah: 0, drone: [-62, 24, 32], arahDrone: 320, tunduk: -14 },
    { nama: 'Jalan selatan', jalan: [-3, 34], arah: 280, drone: [-8, 20, 80], arahDrone: 280, tunduk: -14 },
  ],
};

// Mesh mana yang menghalangi jalan. null = bisa ditembus (rumput, daun gugur, benda jauh, bayangan).
//   saring  pilih segitiga tertentu saja
//   maks    abaikan segitiga yang seluruhnya di atas ketinggian ini
//   drone   ikut menghalangi drone
//   benam   air dan kain tenda: tidak bisa dipijak dari sisi mana pun
const kulit = (g, I) => {
  const u = g.attributes.uv,
    x = u.getX(I[0]) * 2048,
    y = u.getY(I[0]) * 1024;
  return (x > 512 && x < 1024 && y > 896) || (x > 1536 && y > 768 && y < 896);
}; // batang, bukan daun
const daerahnya = m => {
  for (let g = m.parent; g; g = g.parent) if (g.name === 'daerah') return true;
  return false;
};
export function padat(mesh) {
  const grup = mesh.parent.name,
    n = mesh.name;
  if (grup === 'tanah') return n === 'bendera' ? null : {};
  if (grup === 'basemen') return /^basemen(luar|dalam)$/.test(n) ? {} : null;
  if (grup === 'detail' || grup === 'pembatas') return {};
  if (grup === 'mobil') return /bayangan|kaca/.test(n) ? null : {};
  if (grup === 'gedung') return /jauh$|pisang|cakrawala/.test(n) ? null : { drone: n !== 'lahandekat' };
  if (n === 'air') return { benam: true };
  if (n === 'tenda') return { benam: true, drone: true }; // kain tenda jangan bisa dipanjat
  if (daerahnya(mesh))
    return /^(siluet|tulisan|tulisandaerah)$|tikar/.test(n)
      ? null
      : mesh.geometry.attributes.aux
        ? { saring: kulit, maks: 0.9 }
        : { drone: true };
  if (grup === 'tanaman') return /tikar|helaian/.test(n) ? null : /^perdu/.test(n) ? {} : { saring: kulit, maks: 0.9 };
  return null;
}
