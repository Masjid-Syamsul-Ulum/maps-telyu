// Kompleks asrama di selatan parkiran TULT: 12 gedung, Asrama Park, kantin, dan Dormitory Hall.
// Berkas ini pintu masuknya; isinya di folder asrama/. Dipakai: import { tanahAsrama, GEDUNG } from './asrama.js'

// letak dan ukuran tapak
export { GEDUNG, PUTRI, diKompleks, KANTIN, MART, AULA, KOMPOS, TAMAN, KIOS, BANGUNAN } from './asrama/tapak.js';
// tanah, bangunan, dan pohon di semua mutu
export { tanahAsrama } from './asrama/tanah.js';
export { bangunanAsrama } from './asrama/bangunan.js';
export { pohonAsrama, rimbunAsrama, gundulAsrama } from './asrama/pohon.js';
// rincian untuk Tinggi dan Ultra
export { mukaAsrama } from './asrama/muka.js';
export { mukaLama } from './asrama/muka-ukuran.js';
export { shaderMuka } from './asrama/muka-shader.js';
export { halamanAsrama } from './asrama/halaman.js';
export { mukaApartemen } from './asrama/apartemen.js';
