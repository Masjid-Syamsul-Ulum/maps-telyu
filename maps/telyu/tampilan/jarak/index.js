// Detail menurut jarak. Dipasang paling akhir, sesudah semua bahan jadi:
//
//   const J = jarak(T, { akar, hp });
//   J.ikut(kamera);                    // tiap bingkai, sebelum menggambar
//   J.berulang, J.milik, J.batas       // bahan untuk peta bayangan (tampilan/grafis/bayang.js)
//   J.geser(mesh, i, letak)            // satu benda berulang dipindah
//   J.longgar(v)                       // hanya mutu ringan: v di bawah 1 = benda jauh lebih cepat disederhanakan
//   J.sederhana(ya)                    // balapan: kendaraan parkir dan daun gugur tidak digambar, daun pohon lebih cepat berkurang
//   const lepas = J.pasang(grup);      // daerah yang dimuat belakangan; lepas() sebelum dibuang. J.cicil(...mesh) = sama, sedikit demi sedikit
//
// Tidak ada bentuk kedua yang dibuat tangan; versi ringannya diturunkan dari bentuk yang sama:
//   pohon      kartu daun berkurang sedikit demi sedikit dan yang tersisa membesar, dihitung di shader. Tingkat yang lebih
//              ringan hanya membuang kartu yang ukurannya memang sudah nol di jarak itu, jadi pergantiannya tidak terlihat.
//              Pohon yang kartunya sedikit dan besar (gugus.w >= 2) berkurang lebih lambat. penuh (mutu.js) = bagian kartu yang dipakai dari dekat.
// Pohon dan perdu yang tepat di depan mata memakai satu tingkat tambahan berisi helai satu per satu
// (geometry.userData.dekat, buatan benda/tanaman/), hanya Tinggi dan Ultra.
//   kendaraan  titik-titik yang berdekatan disatukan (selisihnya di bawah dua piksel di jarak gantinya).
//   gedung     dipecah per petak supaya yang di luar pandangan tidak digambar; dari jauh, bagian yang sangat kecil dilewati.
//
// irit (mutu ringan, lihat mutu.js) menambah:
//   batang pohon jauh bersisi sedikit, yang tertutup gedung dilewati (tampilan/halang.js), kota dan pohon jauh digabung jadi beberapa gambar saja,
//   dan susunannya dicicil: tiap bingkai hanya benda yang paling basi dihitung lagi, dan hanya letak yang berubah yang dikirim.
//
// Berkas ini hanya merangkai; isinya di tampilan/jarak/. Semua bagian berbagi satu objek bekal: hasil tiap bagian ditambahkan ke sana.
import { daunJarak } from './daun.js';
import { ulangJarak } from './ulang.js';
import { imporJarak } from './impor.js';
import { petakJarak } from './petak.js';
import { leburJarak } from './lebur.js';
import { cicilJarak } from './cicil.js';
import { slotJarak } from './slot.js';
import { susunIrit } from './irit.js';
import { ikutJarak } from './ikut.js';
import { ubahJarak } from './ubah.js';
export { rapatkan, MOBIL } from './rapat.js';

export function jarak(T, { akar, hp = false, kali = 1, penuh = 1, irit = null }) {
  const p0 = new T.Vector3().setScalar(1e9),
    a0 = new T.Vector3(),
    dariNama = new Map(),
    milik = new Set(),
    batasnya = new Map();
  const LAMBAT = irit ? 1.45 : 1.9,
    D0 = (hp ? 17 : 26) * kali,
    dorong = [],
    potong = [],
    lihat = [],
    pangkat = 1.25,
    sisa = 0.055,
    diUjung = f => D0 * Math.pow(f, -1 / pangkat);

  // balapan: benda yang disembunyikan (dan tidak menjatuhkan bayangan), dan jarak daun yang dihitung sekian kali lebih jauh
  const PARKIR = /^(skuter$|mobil_)/,
    polos = new Set(),
    jauhDaun = { value: 1 };

  const bekal = {
    T,
    akar,
    hp,
    penuh,
    irit,
    p0,
    a0,
    dariNama,
    milik,
    batasnya,
    LAMBAT,
    D0,
    dorong,
    potong,
    lihat,
    pangkat,
    sisa,
    diUjung,
    PARKIR,
    polos,
    jauhDaun,
    // yang berubah selama jalan, selalu dibaca lewat bekal
    imp: null, // pohon utuh (tampilan/impostor.js), datang belakangan
    slotAktif: null,
    tanpa: false, // balapan
  };
  const tambah = bagian => Object.assign(bekal, bagian(bekal));
  tambah(daunJarak);
  tambah(ulangJarak);
  tambah(imporJarak);
  tambah(petakJarak);
  tambah(leburJarak);
  tambah(cicilJarak);
  tambah(slotJarak);
  bekal.pasang(akar);
  bekal.susunan = irit && susunIrit(bekal);
  tambah(ikutJarak);
  tambah(ubahJarak);

  const { ikut, impostor, pasang, cicil, ganti, geser, sederhana } = bekal;
  return {
    ikut,
    impostor,
    pasang,
    cicil,
    ganti,
    geser,
    sederhana,
    longgar: v => bekal.susunan?.longgar(v),
    penuh,
    get tanpa() {
      return bekal.tanpa;
    },
    berulang: dorong,
    milik,
    batas: batasnya,
    info: () => ({ berulang: dorong.length, potongan: potong.length }),
  };
}
