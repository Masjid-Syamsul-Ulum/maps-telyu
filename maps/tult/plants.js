// Vegetasi parkiran TULT. Satuan meter; X kanan, Z ke bawah peta, Y ke atas.
// Semua tanaman memakai satu atlas foto dan satu material (daunfoto.js).
// hemat: true = untuk telepon, helai rumput pendek dikurangi (tajuk dan tikar jerami tetap)
// Berkas ini hanya merangkai; isinya di tanaman/. Semua bagian berbagi satu objek bekal, dan urutannya tidak boleh ditukar
// karena undian acaknya berurutan.
import { siapkan } from './daunfoto.js';
import { alatTanaman } from './tanaman/alat.js';
import { perakit } from './tanaman/rakit.js';
import { bentukKetapang } from './tanaman/ketapang.js';
import { bentukMenjari } from './tanaman/menjari.js';
import { bentukPerdu } from './tanaman/perdu.js';
import { bentukPeneduh } from './tanaman/peneduh.js';
import { bentukHias } from './tanaman/hias.js';
import { penanam } from './tanaman/tanam.js';
import { letakPohon } from './tanaman/letak-pohon.js';
import { letakTepi } from './tanaman/letak-tepi.js';
import { tanamanSatuan } from './tanaman/satuan.js';
import { pulauData } from './tanaman/pulau-data.js';
import { rumputPulau } from './tanaman/pulau.js';
import { tanamanTambahan } from './tanaman/tambahan.js';
import { untukDaerah } from './tanaman/daerah.js';

export function plants(T, { aniso = 8, hemat = false } = {}) {
  const G = new T.Group();
  G.name = 'tanaman';
  const bekal = { T, G, aniso, hemat };
  const tambah = bagian => Object.assign(bekal, bagian(bekal));
  tambah(alatTanaman);
  tambah(perakit);

  // bentuk
  tambah(bentukKetapang);
  tambah(bentukMenjari);
  tambah(bentukPerdu);
  tambah(bentukPeneduh);
  tambah(bentukHias);

  // letak
  tambah(penanam);
  tambah(letakPohon);
  tambah(letakTepi);
  tambah(tanamanSatuan);
  tambah(pulauData);
  tambah(rumputPulau);
  tambah(tanamanTambahan);
  tambah(untukDaerah);
  return G;
}
plants.siapkan = siapkan; // memuat gambar daun; tunggu sebelum plants() dipanggil
