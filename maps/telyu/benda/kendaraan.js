// Saklar mobil dan motor parkir. false = tidak ditampilkan dan tidak diunduh; bentuk dan letaknya tetap tersimpan
// di benda/mobil.js, motor.js, benda/detail/, dan tempat/tult/. Situs ini memakai false; game menyalakannya lewat
// muat({ kendaraan: true }), bukan dengan mengubah angka di sini.
// Nilainya ikut menentukan undian, siluet, dan jalur: yang memakai true menghitung keduanya sendiri dengan
// `node alat/ringan.mjs --kendaraan` dan `node alat/jalur.mjs --kendaraan`.
export let KENDARAAN = false;
// dipanggil muat() sebelum apa pun disusun; semua pemakainya membaca nilai ini di dalam fungsi
export const pakaiKendaraan = ya => {
  KENDARAAN = !!ya;
};
