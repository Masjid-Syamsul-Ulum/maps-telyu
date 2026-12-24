// Map parkiran TULT, Telkom University. Isinya cuma tempat dan benda-bendanya, tanpa kode game.
//
//   import { muat } from './maps/tult/index.js';
//   const map = await muat({ scene, renderer });
//   map.ikut(camera, dt);            // tiap bingkai, sebelum renderer.render()
//
// Satuan meter, Y ke atas. +X utara, -X selatan, +Z timur, -Z barat, lantai parkir di y = 0.
// Titik nol dunia = satu petak parkir yang kosong, jadi enak dipakai sebagai titik mulai.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ground } from './ground.js';
import { detail } from './detail.js';
import { buildings } from './buildings.js';
import { plants } from './plants.js';
import { cars, PARKED } from './cars.js';
import { cahaya as pasangCahaya } from './cahaya.js';
import { pakai } from './panggang/pakai.js';
import { nyata } from './nyata.js';

export const nama = 'Parkiran TULT';
export const kredit = 'Denah: rekaman drone sendiri · Langit: Poly Haven, CC0';

// letak petak kosong itu di koordinat denah (koordinat yang dipakai semua modul di folder ini)
const NOL = [11.85, 4.6];

// sudut pandang siap pakai: posisi kamera dan titik yang dilihat, relatif ke titik nol map
export const pandangan = {
  parkiran: { nama: 'Parkiran', dari: [30, 26, 20], ke: [-6, 0, -14] },
  menara: { nama: 'Menara', dari: [-40, 14, 44], ke: [22, 30, -50] },
  asrama: { nama: 'Asrama', dari: [4, 9, -2], ke: [-40, 6, -26] },
  lantai: { nama: 'Dari bawah', dari: [3, 1.6, -4], ke: [-12, 1.2, -24] },
};

// opsi:
//   hp       true = versi ringan untuk telepon (gambar lebih kecil, rumput dan daun lebih sedikit)
//   posisi   [x, z] letak titik nol map di dunia
//   cahaya   false = jangan pasang langit, kabut, lampu, dan tone mapping; pencahayaan diurus pemakai
//   tahap    fungsi(teks), dipanggil tiap ganti langkah
export async function muat({ scene, renderer, hp = false, posisi = [0, 0], cahaya = true, tahap = () => {} }) {
  const langkah = async teks => { tahap(teks); await new Promise(f => setTimeout(f, 30)); };
  const aniso = hp ? 4 : 8, maks = hp ? 512 : 1024;

  await langkah('Menyiapkan langit…');
  const L = cahaya ? await pasangCahaya(T, { scene, renderer, hp }) : null;
  if (L) for (const o of [L.sun, L.sun.target]) { o.position.x += posisi[0]; o.position.z += posisi[1]; }

  const akar = new T.Group(), benda = {};
  akar.name = 'tult';
  akar.position.set(posisi[0] - NOL[0], 0, posisi[1] - NOL[1]);
  scene.add(akar);
  const pasang = (nm, grup) => { grup.name = nm; akar.add(grup); benda[nm] = grup; };

  // urutan ini jangan diubah: data bayangan panggang mencocokkan mesh lewat nama dan urutannya
  await langkah('Menyusun parkiran…');
  pasang('tanah', ground(T, { aniso, max: maks, selatan: true }));
  pasang('detail', detail(T, { aniso, selatan: true }));
  await langkah('Menyusun gedung…');
  pasang('gedung', buildings(T, { aniso, max: hp ? 512 : 720, selatan: true }));
  await langkah('Menanam pohon…');
  pasang('tanaman', plants(T, { aniso, hemat: hp }));
  await langkah('Memarkir mobil…');
  pasang('mobil', cars(T, { aniso, gltf: await new GLTFLoader().loadAsync(new URL('./cars.glb', import.meta.url).href) }));

  await langkah('Mengatur cahaya…');
  const panggang = await pakai(T, { scene: akar, dunia: akar, hp });
  nyata(T, { scene: akar, root: akar, hp });
  renderer.shadowMap.needsUpdate = true;

  return {
    akar,                                       // THREE.Group berisi seluruh map
    benda,                                      // { tanah, detail, gedung, tanaman, mobil }, masing-masing Group
    cahaya: L,                                  // null kalau cahaya: false
    jauh: 3200,                                 // camera.far yang disarankan
    hambat: benda.detail.userData.hambat.map(([x, z, r]) => ({ x: x + akar.position.x, z: z + akar.position.z, r })),
    mobilParkir: PARKED.map(m => ({ x: m.x + akar.position.x, z: m.z + akar.position.z, sudut: m.angle, panjang: m.length, lebar: m.width })),
    terang: (x, z) => panggang.terang(x - akar.position.x, z - akar.position.z),
    ikut: (kamera, dt = 0, kuat = .55) => { L?.ikut(kamera, dt, kuat); },
  };
}
