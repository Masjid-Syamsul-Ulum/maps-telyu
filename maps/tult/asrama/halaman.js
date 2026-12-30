// Isi halaman asrama yang tidak berulang. Dipakai: const [besar, kecil] = halamanAsrama(T, DORM, GUDANG); yang kecil tanpa bayangan.
// Urutan bagiannya jangan diubah: semuanya menarik dari satu deret acak R.
import { alatHalaman, alatLembaran } from './halaman-alat.js';
import { alatBak, pelatDak } from './halaman-bak.js';
import { halamanGedung } from './halaman-gedung.js';
import { badanGudang, atapGudang } from './halaman-gudang.js';
import { rumahLimas, saungKebun } from './halaman-rumah.js';
import { tempelanGedung, isiBalkon } from './halaman-tempelan.js';

// ---------- isi halaman asrama yang tidak berulang: kabel antar gedung, tiang jemuran, pot, drum, tumpukan barang, dan gulma di kaki dinding.
// Satu jaring di koordinat denah; undiannya sendiri, jadi letak pohon dan benda lain tidak bergeser
export function halamanAsrama(T, DORM, GUDANG = []) {
  const { sg, kotak, tali, R, tabung, rumpun, HIJAU, KAIN, p, ix, n, c } = alatHalaman();
  const { bakAtap, piring, isiBak } = alatBak({ kotak, R, sg, tabung, tali });
  halamanGedung({ bakAtap, DORM, HIJAU, KAIN, kotak, piring, R, rumpun, sg, tabung, tali });
  badanGudang({ GUDANG, HIJAU, KAIN, kotak, R, rumpun, sg, tabung });
  // ---- rincian tambahan: memakai sisa deret acak sendiri, jadi yang di atas tidak bergeser. Dikirim sebagai bentuk kedua tanpa bayangan
  const v0 = p.length / 3,
    i0 = ix.length;
  const { TUA, lembaran, bilah, KARAT, sgw } = alatLembaran({ c, ix, n, p, R, sg });
  atapGudang({ bilah, GUDANG, KARAT, lembaran, R, sg, tabung, TUA });
  rumahLimas({ bilah, R, sg });
  saungKebun({ lembaran });
  tempelanGedung({ bilah, DORM, HIJAU, KAIN, kotak, R, rumpun, sg, sgw, tabung, tali });
  pelatDak({ DORM, isiBak, kotak, sg, sgw });
  isiBalkon({ DORM, sg });
  const jadi = (a, b, i, j) => {
    const g = new T.BufferGeometry(),
      F = T.Float32BufferAttribute;
    g.setAttribute('position', new F(p.slice(a * 3, b * 3), 3));
    g.setAttribute('normal', new F(n.slice(a * 3, b * 3), 3));
    g.setAttribute('color', new F(c.slice(a * 3, b * 3), 3));
    g.setIndex(ix.slice(i, j).map(v => v - a));
    return g;
  };
  return [jadi(0, v0, 0, i0), jadi(v0, p.length / 3, i0, ix.length)];
}
