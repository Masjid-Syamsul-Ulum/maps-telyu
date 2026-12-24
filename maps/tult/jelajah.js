// Data untuk menjelajahi map TULT. Koordinat dunia: titik nol = petak parkir kosong, [x, z] dalam meter.
// Setelah mengubah batas, titik mulai, atau bentuk map, jalankan: node alat/jalur.mjs tult
export const jelajah = {
  // tepi daerah yang sudah dipetakan dan enak dilihat dari dekat. Tambah titiknya kalau map meluas.
  batas: [[-216, -209], [-103, -210], [-37, -131], [-31, -108], [4, -108], [4, -118], [72, -134], [90, -134], [92, -75], [96, -75], [96, -67], [92, -67], [93, -32], [58, -25.5], [30, -19], [20, 8], [10, 30], [5, 60], [-6, 95], [-17, 95], [-18, 92], [-60, 92], [-60, 74], [-141, 74], [-141, 27], [-216, 27]],
  mulai: [[0, 0]],
  // daerah terbang boleh lebih luas, karena dari atas benda di sekitarnya sudah pantas dilihat
  batasDrone: [[-228, -220], [-40, -220], [100, -150], [100, -20], [76, 0], [76, 98], [-228, 98]],
  tinggiDrone: 125,
  // jalan = berdiri di sini (tinggi = ambil lantai atas kalau ada dua lantai); drone = posisi terbang; arah = derajat kompas (0 utara, 90 timur, 180 selatan, 270 barat)
  tempat: [
    { nama: 'Parkiran', jalan: [0, 0], arah: 285, drone: [30, 26, 20], arahDrone: 223, tunduk: -26 },
    { nama: 'Plaza TULT', jalan: [-17, -62], arah: 5, drone: [-40, 16, -20], arahDrone: 325, tunduk: 6 },
    { nama: 'Tangga TULT', jalan: [9.4, -67.4], tinggi: 7, arah: 200, drone: [-26, 9, -50], arahDrone: 38, tunduk: 4 },
    { nama: 'Belakang TULT', jalan: [79.5, -62], arah: 180, drone: [128, 34, -98], arahDrone: 160, tunduk: -8 },
    { nama: 'Asrama', jalan: [-69, -46], arah: 90, drone: [-12, 22, -6], arahDrone: 220, tunduk: -16 },
    { nama: 'Asrama Park', jalan: [-119, -100], arah: 90, drone: [-150, 30, -60], arahDrone: 311, tunduk: -28 },
    { nama: 'Kantin asrama', jalan: [-86, -131], arah: 306, drone: [-108, 27, -186], arahDrone: 41, tunduk: -28 },
    { nama: 'Lapangan bola', jalan: [-102, 50], arah: 319, drone: [-64, 30, 92], arahDrone: 225, tunduk: -26 },
    { nama: 'Gerbang', jalan: [-45, 13], arah: 0, drone: [-62, 24, 32], arahDrone: 320, tunduk: -14 },
    { nama: 'Jalan selatan', jalan: [-3, 34], arah: 280, drone: [-8, 20, 80], arahDrone: 280, tunduk: -14 },
  ],
};

// Mesh mana yang menghalangi jalan. null = bisa ditembus (rumput, daun gugur, benda jauh, bayangan).
//   saring  pilih segitiga tertentu saja
//   maks    abaikan segitiga yang seluruhnya di atas ketinggian ini
//   drone   ikut menghalangi drone
const kulit = (g, I) => { const u = g.attributes.uv, x = u.getX(I[0]) * 2048, y = u.getY(I[0]) * 1024; return (x > 512 && x < 1024 && y > 896) || (x > 1536 && y > 768 && y < 896); }; // batang, bukan daun
const daerahnya = m => { for (let g = m.parent; g; g = g.parent) if (g.name === 'daerah') return true; return false; };
export function padat(mesh) {
  const grup = mesh.parent.name, n = mesh.name;
  if (grup === 'tanah') return n === 'bendera' ? null : {};
  if (grup === 'detail') return {};
  if (grup === 'mobil') return /bayangan|kaca/.test(n) ? null : {};
  if (grup === 'gedung') return /jauh$|pisang|cakrawala/.test(n) ? null : { drone: n !== 'lahandekat' };
  if (daerahnya(mesh)) return n === 'siluet' || /tikar/.test(n) ? null : mesh.geometry.attributes.aux ? { saring: kulit, maks: .9 } : {};
  if (grup === 'tanaman') return /tikar|helaian/.test(n) ? null : /^perdu/.test(n) ? {} : { saring: kulit, maks: .9 };
  return null;
}
