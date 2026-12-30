// Benda-benda kecil di parkiran TULT: rak sepeda, sepeda, rambu, kerucut, pembatas, skuter, pagar geser, lampu taman.
// Letaknya dibaca dari rekaman (meter, kerangka yang sama dengan ground.js); semua bentuk dan gambarnya dibuat di sini.
// Tanpa merek, tanpa nomor polisi, tanpa tulisan. Satu bahan untuk semuanya: warna, kasar, dan logam disimpan per titik sudut.
// selatan:true = letak benda di ujung selatan mengikuti ukuran ulang (pasangannya: ground(T,{selatan:true})).
// Berkas ini hanya merangkai; isinya di detail/. Semua bagian berbagi satu objek bekal, dan urutannya tidak boleh ditukar
// karena undian acaknya berurutan.
import { KENDARAAN } from './kendaraan.js';
import { atlasGambar } from './detail/atlas.js';
import { alatBentuk } from './detail/alat.js';
import { bentukSkuter } from './detail/skuter.js';
import { rakSepeda } from './detail/sepeda.js';
import { papanBerdiri } from './detail/papan.js';
import { pagarPilar } from './detail/pagar.js';
import { rambuKerucut } from './detail/rambu.js';
import { perabotTaman } from './detail/taman.js';
import { parkirSkuter } from './detail/parkir-skuter.js';

export function detail(T, { aniso = 8, pita = true, selatan = false } = {}) {
  const G = new T.Group(),
    PI = Math.PI,
    cos = Math.cos,
    sin = Math.sin;
  G.name = 'detail';
  const bekal = { T, G, PI, cos, sin, aniso, pita, selatan };
  const tambah = bagian => Object.assign(bekal, bagian(bekal));
  tambah(atlasGambar);
  tambah(alatBentuk);
  tambah(bentukSkuter);
  tambah(rakSepeda);
  tambah(papanBerdiri);
  tambah(pagarPilar);
  tambah(rambuKerucut);
  tambah(perabotTaman);
  tambah(parkirSkuter);

  // motor di lahan selatan sekarang ditaruh oleh timur.js
  // lingkaran penghalang sederhana untuk main: [x, z, jari-jari]
  G.userData.hambat = [
    ...bekal.DIRI.map(q => [q[0], q[1], 0.35]),
    ...(KENDARAAN ? bekal.S1 : []).map(q => [q[0], q[1], 0.8]),
    [24.7, -36.6, 0.1],
    [20.35, 18.3, 0.1],
    [32.2, -36.1, 0.1],
    [8.75, 33.9, 0.1],
    [-14.4, 11.6, 0.1],
    [11.9, -52.2, 0.2],
    [8.95, 30.9, 0.2],
    [9.35, 32.4, 0.2],
    [8.75, 32.9, 0.2],
    [-18.75, 14.85, 0.9],
    [19.35, 20.6, 0.95],
    [8.5, 9.3, 0.9],
    [6.3, 9.6, 1],
    [4.7, 9.8, 1],
  ];
  return G;
}
