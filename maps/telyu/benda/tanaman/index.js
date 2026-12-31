// Vegetasi parkiran TULT. Satuan meter; X kanan, Z ke bawah peta, Y ke atas.
// Semua tanaman memakai satu atlas foto dan satu material (tampilan/daun-foto.js).
// hemat: true = untuk telepon, helai rumput pendek dikurangi (tajuk dan tikar jerami tetap)
// enteng: true = shader daun yang paling sederhana (mutu "Super ringan")
// Berkas ini hanya merangkai; isinya di benda/tanaman/. Semua bagian berbagi satu objek bekal, dan urutannya tidak boleh ditukar
// karena undian acaknya berurutan.
import { siapkan } from '../../tampilan/daun-foto.js';
import { alatTanaman } from './alat.js';
import { perakit } from './rakit.js';
import { bentukKetapang } from './ketapang.js';
import { bentukMenjari } from './menjari.js';
import { bentukPerdu } from './perdu.js';
import { bentukPeneduh } from './peneduh.js';
import { bentukHias } from './hias.js';
import { bentukBarat } from './barat.js';
import { penanam } from './tanam.js';
import { letakPohon } from './letak-pohon.js';
import { letakTepi } from './letak-tepi.js';
import { tanamanSatuan } from './satuan.js';
import { pulauData } from './pulau-data.js';
import { rumputPulau } from './pulau.js';
import { tanamanTambahan } from './tambahan.js';
import { untukDaerah } from './daerah.js';

export { susurPagar } from './barat.js';

export function plants(T, { aniso = 8, hemat = false, enteng = false } = {}) {
  const G = new T.Group();
  G.name = 'tanaman';
  const bekal = { T, G, aniso, hemat, enteng };
  const tambah = bagian => Object.assign(bekal, bagian(bekal));
  tambah(alatTanaman);
  tambah(perakit);

  // bentuk
  tambah(bentukKetapang);
  tambah(bentukMenjari);
  tambah(bentukPerdu);
  tambah(bentukPeneduh);
  tambah(bentukHias);
  tambah(bentukBarat);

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
