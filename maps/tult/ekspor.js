// Keterangan untuk berkas unduhan GLB (dibuat oleh alat/glb.mjs). Koordinat denah: x utara, z timur.
const NAMA = [
  // [x, z, jari-jari, nama]: benda yang pusatnya di dalam lingkaran ini diberi nama
  [53.9, -67.4, 14, 'Menara TULT'],
  [-230, 268, 14, 'Convention Hall'],
  [-378, 125, 40, 'GKU'],
  [-395, 455, 30, 'Gedung FIT'],
  [-283, 494, 24, 'Gedung Creating the Future'],
  [-231, 422, 20, 'Perpustakaan'],
  [-320, 571, 4, 'Tugu bundaran'],
  [-452, 588, 30, 'Apartemen selatan'],
  [-487, 445, 9, 'Gerbang depan'],
  [-493, 215, 24, 'Gedung Bangkit'],
  [-372, 305, 12, 'Tenda danau'],
  [-445, 335, 6, 'Menara pemancar'],
  [-236, 14, 24, 'Gelanggang olahraga'],
  [-453, 124, 18, 'Gedung L'],
  [1.2, 27.9, 2.5, 'Pos jaga gerbang'],
  [-19.3, 35.6, 4, 'Gedung rendah parkiran motor'],
  [-5.3, -98.7, 5, 'Gedung utilitas'],
  [27.65, -3.3, 2, 'Gudang papan'],
  [22.9, 12.5, 1, 'Papan putih'],
  [-61.6, 2.1, 1.5, 'Gazebo asrama'],
  [76.2, -12.5, 3, 'Gedung putih empat lantai'],
  [87, -14.5, 3, 'Rumah pelana'],
  [98.3, -18, 3, 'Kos timur laut'],
  [51.4, 13.7, 3, 'Saung kebun'],
  [-24.6, 28.4, 2, 'Bangunan putih gerbang'],
  [-33.4, 29.4, 2.5, 'Sayap bergenteng gerbang'],
  [-1.2, 77.8, 1.5, 'Pos jalan selatan'],
  [-63.5, 116, 8, 'Techno Park gedung besar'],
  [-63.5, 155.5, 6, 'Techno Park gedung kecil'],
  [-104.2, 182.4, 6, 'Gedung bundar Techno Park'],
];
export const ekspor = {
  nama: 'Maps Tel-U',
  berkas: 'maps-telyu.glb',
  alamat: 'https://raw.githubusercontent.com/Masjid-Syamsul-Ulum/maps-telyu/unduh/maps-telyu.glb',
  hak: 'Maps Tel-U. Denah memakai data © kontributor OpenStreetMap (ODbL).',
  keterangan: {
    satuan: 'meter',
    sumbu: '+X utara, +Z timur, +Y atas',
    asal: 'https://github.com/Masjid-Syamsul-Ulum/maps-telyu',
    catatan: 'Motif lantai sudah dipanggang jadi tekstur. Langit, cahaya, bayangan, dan noda dinding tidak ikut.',
  },
  daerahDi: (x, z, diKompleks) =>
    Math.hypot(x - 53.9, z + 67.4) < 44
      ? 'TULT'
      : diKompleks(x, z)
        ? 'Asrama'
        : x > -40 && x < 78 && z > -112 && z < 42
          ? 'Parkiran TULT'
          : x > -230 && x < 125 && z > -230 && z < 105
            ? 'Sekitar kampus utara'
            : x > -640 && x < -100 && z > -50 && z < 640
              ? 'Kampus tengah dan selatan'
              : 'Latar',
  tajam: (x, z) => x > -28 && x < 52 && z > -52 && z < 52, // ubin lantai yang sering dilihat dari dekat: 1,25 cm per piksel
  namaDi: (x, z, w, l, t, jenis) => {
    if (jenis !== 'Bangunan' || t < 1.5) return null;
    let b = null,
      d = 1;
    for (const [X, Z, r, n] of NAMA) {
      const q = Math.hypot(x - X, z - Z) / r;
      if (q < d) {
        d = q;
        b = n;
      }
    }
    return b;
  },
};
