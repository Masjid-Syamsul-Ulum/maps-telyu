// Tingkat kualitas gambar. Isi bentuk map-nya sama di semua tingkat; yang berbeda cuma cara menggambarnya.
//   bayang    luas (setengah sisi, meter) dan ukuran tiap peta bayangan; geser = jarak kamera sebelum digambar ulang; rinci = bentuk yang dipakai
//   pasca     pengolahan akhir (teduh, pendar, sinar)   msaa = kehalusan tepi   teduh = 1 layar penuh, 2 setengah
//   rumput    jumlah rumpun dan jarak tampaknya        cermin = pantulan air sungguhan        rinciDekat = kuatnya butir permukaan di dekat kamera
//   gerak = ukuran peta bayangan benda bergerak (kendaraan pemain), dipakai hanya kalau muat() diberi bergerak: true
//   jarak = pengali jarak detail pohon dan kendaraan   daun = bagian kartu daun yang dipakai dari dekat (1 =
//     semua); sisanya dibuang dan yang tinggal sedikit membesar
// miring = penajaman foto tanah yang dilihat miring (anisotropi). Tanah menutup separuh layar dan membaca banyak
// foto, jadi angka ini besar biayanya
//   irit = cara hemat khusus HP lemah (tampilan/jarak/): geser (m) dan sudut (radian) sebelum susunan benda dihitung lagi, buah = paling banyak benda
//   yang dihitung lagi tiap bingkai, jauh = batas kota dan pohon jauh (m), petak = segitiga paling sedikit di satu potong gedung;
// bayang = segitiga (cicil) dan panggilan (banyak) peta bayangan tiap bingkai, satu peta paling lama sekitar kali
// bingkai; selGerak = kehalusan (m) bayangan kendaraan pemain
export const MUTU = {
  ringan: {
    nama: 'Ringan',
    gerak: 512,
    bayang: [
      { jari: 38, ukuran: 1024, geser: 9, rinci: 1 },
      { jari: 230, ukuran: 1024, geser: 60, rinci: 3, maju: 0.2 },
    ],
    pasca: false,
    rumput: 0,
    cermin: 0,
    rinciDekat: 0.6,
    jarak: 0.6,
    daun: 0.42,
    rasio: 1.5,
    miring: 4,
    irit: {
      geser: 1.2,
      sudut: 0.075,
      buah: 900,
      jauh: 1700,
      petak: 7000,
      bayang: { cicil: 12e3, banyak: 9, kali: 14 },
      selGerak: 0.07,
    },
  },
  tinggi: {
    nama: 'Tinggi',
    gerak: 1024,
    bayang: [
      { jari: 26, ukuran: 2048, geser: 9, rinci: 0 },
      { jari: 105, ukuran: 2048, geser: 28, rinci: 1 },
      { jari: 460, ukuran: 2048, geser: 115, rinci: 3 },
    ],
    pasca: true,
    msaa: 4,
    teduh: 2,
    teduhIris: 2,
    teduhLangkah: 5,
    sentuh: false,
    tajam: 0.5,
    berkas: true,
    rumput: 17000,
    jauhRumput: 38,
    cermin: 0.5,
    jarak: 1,
    daun: 0.6,
    rasio: 1.5,
    miring: 8,
  },
  ultra: {
    nama: 'Ultra',
    gerak: 2048,
    bayang: [
      { jari: 24, ukuran: 4096, geser: 8, rinci: 0 },
      { jari: 100, ukuran: 4096, geser: 24, rinci: 0 },
      { jari: 480, ukuran: 4096, geser: 110, rinci: 2 },
    ],
    pasca: true,
    msaa: 4,
    teduh: 1,
    teduhIris: 3,
    teduhLangkah: 7,
    sentuh: true,
    tajam: 0.6,
    berkas: true,
    rumput: 120000,
    jauhRumput: 64,
    cermin: 1,
    jarak: 1.9,
    daun: 1,
    rasio: 2,
    miring: 16,
  },
};
export const baku = hp => (hp ? 'ringan' : 'tinggi');
// Mutu "Super ringan" milik game (Nyetir). enteng = hitungan tiap titik layar diganti yang paling sederhana (super.js).
// MUTU.super bisa dipakai seperti yang lain, tetapi sengaja tidak ikut terhitung di Object.keys(MUTU): situs ini belum
// menawarkannya. Yang menawarkannya memakai urutan TINGKAT
Object.defineProperty(MUTU, 'super', {
  value: {
    nama: 'Super ringan',
    enteng: true,
    gerak: 512,
    bayang: [
      { jari: 34, ukuran: 1024, geser: 11, rinci: 2 },
      { jari: 200, ukuran: 512, geser: 70, rinci: 3, maju: 0.2 },
    ],
    pasca: false,
    rumput: 0,
    cermin: 0,
    rinciDekat: 0,
    jarak: 0.34,
    daun: 0.3,
    rasio: 1.25,
    miring: 2,
    irit: {
      geser: 2,
      sudut: 0.1,
      buah: 500,
      jauh: 850,
      petak: 7000,
      bayang: { cicil: 8e3, banyak: 6, kali: 20 },
      selGerak: 0.1,
    },
  },
});
export const TINGKAT = ['super', ...Object.keys(MUTU)]; // dari yang paling ringan
export const hematkah = mutu => !!MUTU[mutu]?.irit; // ringan dan super ringan
