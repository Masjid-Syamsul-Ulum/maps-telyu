# Maps Tel-U

Map 3D kampus Telkom University untuk Three.js. Bisa dijelajahi langsung di browser, atau dimuat dari proyek lain. Folder `maps/` isinya cuma tempat dan benda-bendanya, terpisah dari kode penjelajahannya.

**Buka:** https://masjid-syamsul-ulum.github.io/maps-telyu/

Map yang sudah ada:

| Folder | Isi |
| --- | --- |
| `maps/tult` | Hampir seluruh kampus: TULT dan parkirannya, asrama putra dan putri, Techno Park, Convention Hall, GKU, Rektorat dan danau, gedung FIT, gerbang depan, sampai bundaran Tel-U |

## Menjelajah

| | Komputer | Telepon |
| --- | --- | --- |
| Bergerak | `W` `A` `S` `D` atau panah atas dan bawah | Geser di kiri layar |
| Menoleh | Klik layar lalu gerakkan mouse (`Esc` untuk melepas), atau panah kiri dan kanan | Geser di kanan layar |
| Lebih cepat | `Shift` | Dorong penuh |
| Naik dan turun (drone) | `E` dan `Q` | Tombol Naik dan Turun |

Tombol **Jalan** dan **Drone** mengganti cara bergerak, dan **Menu** memindahkanmu ke lokasi lain. **Kualitas gambar** ada di Menu: Ringan, Tinggi, atau Ultra. Kalau belum dipilih, telepon memakai Ringan dan komputer memakai Tinggi. Pilihannya disimpan di browser.

Gerak dibatasi ke daerah yang map-nya sudah ada. Kecepatannya ada di `LAJU` di `jelajah.js`.

## Membuka di komputer sendiri

Butuh server lokal, karena browser menolak memuat modul dari `file://`. Dari folder repo ini:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Tidak ada yang perlu di-install atau di-build.

## GitHub Pages

Semua alamat file relatif, jadi repo ini bisa langsung dipasang: **Settings > Pages > Deploy from a branch**, pilih `main` dan `/ (root)`.

## Memuat dari proyek lain

Salin folder `maps/tult` ke proyekmu. Map ini dibuat dan dicek dengan Three.js r170, dan proyekmu harus mengenal nama `three` dan `three/addons/`, misalnya lewat import map:

```html
<script type="importmap">
{ "imports": { "three": "./lib/three.module.min.js", "three/addons/": "./lib/addons/" } }
</script>
```

```js
import * as THREE from 'three';
import { muat } from './maps/tult/index.js';

const map = await muat({ scene, renderer });

renderer.setAnimationLoop(() => {
  map.ikut(camera, dt);          // bayangan, pajanan, dan detail menurut letak kamera
  map.gambar(scene, camera);     // menggantikan renderer.render(), sekalian pengolahan akhirnya
});
```

Pilihan untuk `muat()`:

| Nama | Bawaan | Arti |
| --- | --- | --- |
| `hp` | `false` | Versi ringan untuk telepon |
| `mutu` | menurut `hp` | `'ringan'`, `'tinggi'`, atau `'ultra'`. Isinya di `grafis/mutu.js` |
| `posisi` | `[0, 0]` | Letak titik nol map di dunia, `[x, z]` |
| `cahaya` | `true` | `false` = langit, kabut, lampu, dan tone mapping tidak dipasang, kamu atur sendiri |
| `rinci` | `false` | `true` = semua bentuk lengkap dan semua daerah langsung dimuat |
| `tahap` | kosong | Fungsi yang menerima teks kemajuan muat |

Yang dikembalikan:

| Nama | Isi |
| --- | --- |
| `akar` | `THREE.Group` berisi seluruh map |
| `benda` | Grup per jenis: `tanah`, `detail`, `gedung`, `tanaman`, `mobil`, `daerah`. Sembunyikan dengan `map.benda.mobil.visible = false` |
| `hambat` | Lingkaran penghalang benda kecil: `{ x, z, r }` |
| `mobilParkir` | Kotak 19 mobil parkir: `{ x, z, sudut, panjang, lebar }` |
| `terang(x, z)` | Terang langit di satu titik lantai, untuk meredupkan benda yang lewat di bawah pohon |
| `cahaya` | Matahari, langit, dan bayangan. `map.cahaya.segarkan()` menggambar ulang bayangan |
| `gambar(scene, camera)` | Menggambar satu bingkai lengkap dengan pengolahan akhir. Buat renderer dengan `antialias: false` di mutu Tinggi dan Ultra |
| `siap(x, z)` | Promise yang selesai waktu daerah di sekitar titik itu sudah dimuat |
| `jauh` | Nilai `camera.far` yang disarankan |

Perlu diingat:

- Dengan `cahaya: true`, map ini mengubah tone mapping, bayangan, dan rumus kabut milik renderer dan Three.js, jadi berlaku juga untuk benda lain di halaman yang sama.
- Bayangan matahari digambar ulang hanya waktu kamera berpindah cukup jauh. Kalau ada benda yang kamu pindahkan atau sembunyikan, panggil `map.cahaya.segarkan()`.
- Cahaya dan bayangannya disisipkan ke shader Three.js r170. Versi lain bisa gagal dengan pesan `grafis: versi Three.js tidak cocok`.
- `ikut()` juga mengatur detail menurut jarak dan memuat daerah di sekitar kamera, jadi panggil tiap bingkai.
- `hambat` cuma berisi benda kecil. Tembok, tangga, mobil, dan pohon ada di folder `jalur/`, dan dibaca oleh `jelajah.js` di folder utama.

## Satuan dan arah

Satu satuan = satu meter. Y ke atas, lantai parkir di `y = 0`.

| Sumbu | Arah |
| --- | --- |
| `+X` | Utara |
| `-X` | Selatan |
| `+Z` | Timur |
| `-Z` | Barat |

Titik nol adalah satu petak parkir yang sengaja dikosongkan.

## Isi map TULT

| File | Benda |
| --- | --- |
| `ground.js` | Aspal, paving, garis parkir, kanstin, lampu jalan |
| `buildings.js` | Menara TULT, asrama, bangunan dan lahan di sekitarnya |
| `plants.js` | Pohon, semak, rumput, jerami |
| `detail.js` | Rak sepeda, sepeda, motor, rambu, kerucut, pembatas, pagar |
| `cars.js`, `cars.glb` | 19 mobil parkir |
| `lingkar.js` | Jalan lingkar di belakang menara, tembok batas, dan Jl. Sukapura |
| `asrama.js` | Kompleks asrama: letak 12 gedung, kantin, Asrama Park, lapangan bola |
| `cahaya.js`, `langit.jpg` | Langit, matahari, udara |
| `grafis/` | Cara menggambar: `mutu.js` (tingkat kualitas), `inti.js` (udara dan nada warna), `bayang.js` (bayangan matahari yang ikut kamera), `pasca.js` (teduh, pendar, sinar, ketajaman), `rumput.js` (rumput 3D di sekitar kamera), `air.js` (riak dan pantulan), `kaca.js` (ruangan di balik kaca) |
| `sekitar.js`, `gambar/` | Rumah kampung, gudang, dan pohon jauh yang diundi, dengan gambar genteng, tembok, daun, dan tanah hasil olahan dari footage |
| `kota.js` | Kota dan pohon di kejauhan sampai cakrawala, diundi. Hanya pemandangan, tidak ikut ke berkas GLB |
| `nyata.js` | Debu, noda, lumut, daun kering |
| `panggang/` | Bayangan lembut yang sudah dihitung |
| `jelajah.js` | Daftar tempat, batas penjelajahan, dan benda mana yang menghalangi |
| `jalur/` | Lantai yang bisa dipijak, dihitung oleh `alat/jalur.mjs`. Dipotong per ubin 51 m, diambil waktu pemain mendekat |
| `daerah.js` | Daftar daerah yang dimuat saat dibutuhkan, dan cara menambahnya |
| `plaza.js` | Daerah: plaza, tangga, mulut gedung TULT, parkiran kecil dan gedung utilitas di baratnya |
| `tengah.js` | Daerah: lapangan bola, Bandung Techno Park, gedung bundar bertugu, kebun, dan kolam |
| `aula.js` | Daerah: Convention Hall dan gedung kuliah putih di sekitarnya |
| `gedung.js` | Bentuk gedung kampus yang dipakai beberapa daerah |
| `danau.js` | Daerah: Gedung Bangkit (rektorat), jalan utama, dua danau, dan pelataran mural |
| `selatan.js` | Daerah: gerbang depan, lapangan rumput, gedung FIT, bundaran, dan sekitarnya |
| `gku.js` | Daerah: GKU, asrama putri, gelanggang olahraga, Gedung L, dan parkiran di bawah pohon |
| `motor.js` | Motor parkir yang dipakai beberapa daerah |
| `kampus.js` | Batas daerah kampus dan jalan yang dipakai bersama |
| `timur.js` | Daerah: gedung di timur laut TULT dan parkiran motor |
| `kit.js` | Perkakas membuat gedung dari denah: dinding, jendela, atap, pagar |
| `jarak.js` | Detail menurut jarak untuk pohon, mobil, motor, dan gedung |
| `siluet/`, `mobil-ringan.bin`, `cars.bin` | Dibuat oleh `alat/ringan.mjs`: bentuk daerah dari jauh, mobil ringan untuk pembukaan, dan `cars.glb` yang dimampatkan |
| `index.js` | Menyusun semuanya |

Hampir semua bentuk dan gambarnya dibuat oleh kode. Pengecualiannya langit dan isi folder `gambar/`, yang diolah dari footage drone. Rumah warga cuma mirip gayanya, tidak meniru rumah tertentu. Bayangan di `panggang/` dicocokkan ke benda lewat nama dan bentuknya. Sebagian pohon, kanstin, dan bagian gedung sudah berubah sejak bayangannya dihitung, jadi memakai perkiraan. Itu sebabnya ada peringatan `panggang:` di console. 

## Yang sudah dan belum dicocokkan

Dicocokkan dengan OpenStreetMap dan foto satelit pada 24 Desember 2026:

- Letak menara TULT, plaza, parkiran, pos jaga, gedung utilitas, dan jalan: cocok, selisihnya paling jauh sekitar 5 meter.
- Ukuran podium TULT: sekitar 64 x 75 meter, cocok dengan foto satelit.
- Muka utara TULT: sebelumnya putih polos, sekarang kaca hijau dua belas lantai dengan tulisan nama kampus di atasnya, sesuai rekaman 31 Juli 2026. Lambang di mahkota sengaja dikosongkan.
- Jalan lingkar utara TULT: digeser 11 meter mendekati menara, dan Jl. Sukapura ditambahkan.
- Plaza TULT: dibentuk ulang dari footage drone, 7 x 5 petak berselang-seling batako dan grass-block. Panjangnya 3 meter lebih dari versi lama.
- Kompleks asrama: disusun ulang menjadi 12 gedung sesuai peta, lengkap dengan nomor gedungnya.
- Kampus tengah: letak dari foto satelit, bentuk dari footage 23 Juli sampai 18 Agustus 2026. Letak tiap pohon dan muka gedung yang tertutup pohon masih perkiraan.
- Arah `+X` di map ini melenceng sekitar 2,5 derajat dari utara sebenarnya.

Masih perkiraan: muka kantin, Asrama Park, Dormitory Hall, kios, letak pohon di selatan, dan semua yang di luar batas jelajah.

Bayangan lembut di tanah (`panggang/luas.webp` dan `panggang/lot.webp`) dihitung oleh `alat/langit.mjs`. Jalankan ulang kalau gedung atau pohon berpindah.

## Menambah map baru

Buat folder `maps/nama-map` dengan `index.js` yang mengekspor `nama`, `kredit`, `muat()`, serta `jelajah` dan `padat` (contohnya `maps/tult/jelajah.js`). Map itu bisa dibuka di `?map=nama-map`.

Setiap kali bentuk atau batas map berubah, hitung ulang lantai yang bisa dipijak:

```bash
npm i --no-save @napi-rs/canvas
node alat/ringan.mjs nama-map   # bentuk ringan mobil dan siluet daerah
node alat/jalur.mjs nama-map    # lantai yang bisa dipijak
```

Bayangan lembut di tanah perlu paket `gl` dan layar (misalnya `xvfb-run`):

```bash
npm i --no-save @napi-rs/canvas gl
node alat/langit.mjs nama-map luas
node alat/langit.mjs nama-map lot
```

Perlu Node 22.15 ke atas. Kalau ada tempat di daftar yang tertulis `BUNTU`, tempat itu tidak bisa didatangi dari titik mulai.

## Berkas GLB

Tombol **Unduh GLB** di Menu memberi satu berkas berisi semua area dengan detail lengkap. Berkas itu sudah dicoba di Blender (File > Import > glTF 2.0). Formatnya standar, jadi bisa juga dipakai di Godot, Unreal, dan Unity (lewat paket glTFast).

- Skala 1 satuan = 1 meter, sumbu Y ke atas, utara ke arah -Z.
- Objek dikelompokkan per area, lalu per jenis: Bangunan, Tanaman, Kendaraan, Lampu, Benda kecil, Lantai.
- Benda yang sama, misalnya 340 motor, dibuat dari sedikit mesh bersama (13 untuk motor). Edit satu, yang memakai mesh itu ikut berubah.
- Corak lantai dan kanstin sudah dipanggang menjadi tekstur biasa.
- Yang tidak ikut: langit, cakrawala, pengaturan cahaya, bayangan, gerak angin, dan noda halus di tembok.

Berkasnya disimpan di cabang `unduh`, supaya cabang `main` tetap ringan. Cara membuat ulang setelah map berubah (perlu paket `gl` dan layar, misalnya `xvfb-run`):

```bash
npm i --no-save @napi-rs/canvas gl
node alat/glb.mjs tult          # hasilnya di maps/tult/unduh/
```

Kalau dipakai di tempat lain, cantumkan kredit di bawah ini. Data OpenStreetMap di dalamnya berlisensi ODbL.

## Kredit

- Model mobil, motor, gedung, dan tanaman: buatan sendiri, dibuat lewat kode.

- Denah parkiran TULT: rekaman drone sendiri, oleh Tio Haidar. Asalnya dari repo [nyetir](https://github.com/atiohaidar/nyetir).
- Letak kompleks asrama dan Jl. Sukapura: © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL.
- Langit: buatan sendiri dari rekaman drone di atas TULT, 23 Juli 2026 pukul 06:35. Gambarnya disambung keliling, gedung dan gunungnya dibuang, dan bagian di atas kepala diteruskan dari awan yang sama.
- Three.js r170, lisensi MIT (`lib/LICENSE-three.txt`).
