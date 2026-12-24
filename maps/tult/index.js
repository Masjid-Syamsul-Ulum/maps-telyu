// Map TULT dan kompleks asrama, Telkom University. Isinya cuma tempat dan benda-bendanya, tanpa kode game.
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
import { kit } from './kit.js';
import { buatDaerah } from './daerah.js';
import { baca, mekarkan } from './jaring.js';
import { cars, PARKED } from './cars.js';
import { cahaya as pasangCahaya } from './cahaya.js';
import { pakai } from './panggang/pakai.js';
import { muatGambar } from './sekitar.js';
import { nyata } from './nyata.js';
import { jarak, rapatkan, MOBIL } from './jarak.js';

export { jelajah, padat } from './jelajah.js';

export const nama = 'Telkom University';
export const kredit = 'Denah: rekaman drone sendiri dan © kontributor OpenStreetMap · Langit: rekaman drone sendiri, 23 Juli 2026';

// letak petak kosong itu di koordinat denah (koordinat yang dipakai semua modul di folder ini)
const NOL = [11.85, 4.6];

// opsi:
//   hp       true = versi ringan untuk telepon (gambar lebih kecil, rumput dan daun lebih sedikit)
//   posisi   [x, z] letak titik nol map di dunia
//   cahaya   false = jangan pasang langit, kabut, lampu, dan tone mapping; pencahayaan diurus pemakai
//   rinci    true = semua bentuk selalu lengkap (dipakai alat/), false = benda jauh memakai bentuk ringan
//   tahap    fungsi(teks), dipanggil tiap ganti langkah
export async function muat({ scene, renderer, hp = false, posisi = [0, 0], cahaya = true, rinci = false, siluet = true, tahap = () => {} }) {
  const langkah = async teks => { tahap(teks); await new Promise(f => setTimeout(f, 30)); };
  const aniso = hp ? 4 : 8, maks = hp ? 512 : 1024;

  await langkah('Menyiapkan langit…');
  const janjiGambar = muatGambar(T, { aniso }); janjiGambar.catch(() => {});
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
  await langkah('Menyusun gedung…'); const gambar = await janjiGambar;
  pasang('gedung', buildings(T, { aniso, max: hp ? 512 : 720, selatan: true, gambar }));
  await langkah('Menanam pohon…');
  pasang('tanaman', plants(T, { aniso, hemat: hp }));
  await langkah('Memarkir mobil…');
  // bentuk ringan dulu supaya map cepat terbuka; bentuk lengkap (cars.bin = cars.glb yang dimampatkan) menyusul
  const alamat = f => new URL(f, import.meta.url).href;
  const mobilLengkap = async () => new GLTFLoader().parseAsync((await mekarkan(await fetch(alamat('./cars.bin')))).buffer, '');
  const mobilRingan = async () => { const s = new T.Group(); for (const m of (await baca(T, alamat('./mobil-ringan.bin'))).mesh) { const q = new T.Mesh(m.g); q.name = m.nama; s.add(q); } return { scene: s }; };
  pasang('mobil', cars(T, { aniso, gltf: await (rinci ? mobilLengkap() : mobilRingan()) }));

  await langkah('Mengatur cahaya…');
  const panggang = await pakai(T, { scene: akar, dunia: akar, hp });
  const kotor = nyata(T, { scene: akar, root: akar, hp });
  const D = rinci ? null : jarak(T, { akar, hp });

  // daerah lain: siluetnya langsung ada, isinya dimuat waktu kamera mendekat
  await langkah('Menyiapkan daerah lain…');
  const W = await buatDaerah({
    T, akar, hp, rinci, siluet,
    bekal: { gambar, K: kit(T, { aniso, hp, gambar }), lantai: benda.tanah.userData.lantai, tanam: benda.tanaman.userData.tanam, papan: benda.gedung.userData.papan, catat: g => panggang.tambah(g) },
    pasang: g => { panggang.tambah(g); kotor.tambah(g); const lepas = D?.pasang(g); renderer.shadowMap.needsUpdate = true; return lepas; },
  });
  benda.daerah = W.grup;
  renderer.shadowMap.needsUpdate = true;
  // diambil sesudah gambar pertama tampil
  let menyusul = rinci; const susulkan = async () => { try { for (const [m, g] of benda.mobil.userData.lengkapi(await mobilLengkap())) { m.geometry = g; panggang.segarkan(m); D.ganti(m, [g, ...MOBIL.map(([, sel]) => rapatkan(T, g, sel))]); await new Promise(f => setTimeout(f, 0)); } } catch (e) { console.warn('bentuk lengkap mobil gagal dimuat, memakai yang ringan:', e); } };

  return {
    akar,                                       // THREE.Group berisi seluruh map
    benda,                                      // { tanah, detail, gedung, tanaman, mobil, daerah }, masing-masing Group
    cahaya: L,                                  // null kalau cahaya: false
    jauh: 3200,                                 // camera.far yang disarankan
    hambat: benda.detail.userData.hambat.map(([x, z, r]) => ({ x: x + akar.position.x, z: z + akar.position.z, r })),
    mobilParkir: PARKED.map(m => ({ x: m.x + akar.position.x, z: m.z + akar.position.z, sudut: m.angle, panjang: m.length, lebar: m.width })),
    terang: (x, z) => panggang.terang(x - akar.position.x, z - akar.position.z),
    ikut: (kamera, dt = 0, kuat = .55) => {
      L?.ikut(kamera, dt, kuat); D?.ikut(kamera, renderer);
      if (!menyusul) { menyusul = true; setTimeout(susulkan, 300); }
      W.ikut(kamera.position.x - akar.position.x, kamera.position.z - akar.position.z);
    },
    siap: (x, z) => W.siap(x - akar.position.x, z - akar.position.z), // tunggu daerah di sekitar titik ini selesai dimuat,
  };
}
