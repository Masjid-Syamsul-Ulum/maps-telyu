# Maps Tel-U

Map 3D kampus Telkom University untuk Three.js. Bisa dijelajahi langsung di browser, atau dimuat dari proyek lain. Folder `maps/` isinya cuma tempat dan benda-bendanya, terpisah dari kode penjelajahannya.

**Buka:** https://masjid-syamsul-ulum.github.io/maps-telyu/

Map yang sudah ada:

| Folder | Isi |
| --- | --- |
| `maps/telyu` | Hampir seluruh kampus: TULT dan parkirannya, asrama putra dan putri, Techno Park, Convention Hall, GKU, Rektorat dan danau, FEB, FKS, FIT, lingkar Fakultas Elektro, Gedung H, gerbang depan, sampai bundaran Tel-U |

## Menjelajah

| | Komputer | Telepon |
| --- | --- | --- |
| Bergerak | `W` `A` `S` `D` atau panah atas dan bawah | Geser di kiri layar |
| Menoleh | Klik layar lalu gerakkan mouse (`Esc` untuk melepas), atau panah kiri dan kanan | Geser di kanan layar |
| Lebih cepat | `Shift` | Dorong penuh |
| Naik dan turun (drone) | `E` dan `Q` | Tombol Naik dan Turun |

Tombol **Jalan** dan **Drone** mengganti cara bergerak, dan **Pindah** membawamu ke lokasi lain: kameranya keluar lewat pintu, melintas di atas kampus, lalu turun di tujuan. Ketuk layar untuk langsung sampai. Di perangkat yang berat pindahnya selalu langsung.

Waktu pertama dibuka, situs bertanya dulu gambar mana yang mau dipakai: Ringan, Tinggi, atau Ultra. Map baru diunduh sesudah itu. Perangkatmu diuji kira-kira satu detik, lalu pilihan yang cocok diberi tanda; hasilnya tidak dikirim ke mana pun. Pilihannya disimpan di browser dan bisa diganti lewat **Ubah gambar** di Menu. Kalau tersendat, ketajamannya diturunkan sendiri sampai lancar. Kalau masih kurang, mutunya diturunkan dengan pemberitahuan, dan kamu bisa menolaknya. `?mutu=ultra` di alamat melewati pertanyaan itu.

Di mutu Tinggi dan Ultra di laptop, Menu punya **Plaza dari footage**: plaza dan tangga TULT yang disusun langsung dari rekaman drone, bukan dibuat dengan kode. Berkasnya (10 MB) baru diunduh kalau dibuka, map biasa berhenti digambar selama itu, dan **Kembali ke map** membawamu ke tempat semula.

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

Salin folder `maps/telyu` ke proyekmu. Map ini dibuat dan dicek dengan Three.js r170, dan proyekmu harus mengenal nama `three` dan `three/addons/`, misalnya lewat import map:

```html
<script type="importmap">
{ "imports": { "three": "./lib/three.module.min.js", "three/addons/": "./lib/addons/" } }
</script>
```

```js
import * as THREE from 'three';
import { muat } from './maps/telyu/index.js';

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
| `mutu` | menurut `hp` | `'ringan'`, `'tinggi'`, atau `'ultra'`. Isinya di `tampilan/grafis/mutu.js` |
| `posisi` | `[0, 0]` | Letak titik nol map di dunia, `[x, z]` |
| `cahaya` | `true` | `false` = langit, kabut, lampu, dan tone mapping tidak dipasang, kamu atur sendiri |
| `bergerak` | `false` | `true` = kendaraan milikmu yang berjalan punya bayangan sendiri, lewat `map.bayangan.bergerak()` |
| `kendaraan`, `rincian`, `siluet`, `permainan` | bawaan situs | Untuk game, lihat **Dipakai Nyetir** di bawah |
| `rinci` | `false` | `true` = semua bentuk lengkap dan semua daerah langsung dimuat |
| `tahap` | kosong | Fungsi yang menerima teks kemajuan muat |

Yang dikembalikan:

| Nama | Isi |
| --- | --- |
| `akar` | `THREE.Group` berisi seluruh map |
| `benda` | Grup per jenis: `tanah`, `detail`, `gedung`, `tanaman`, `mobil`, `daerah`. Sembunyikan dengan `map.benda.mobil.visible = false` |
| `hambat` | Lingkaran penghalang benda kecil: `{ x, z, r }` |
| `mobilParkir` | Kotak 7 mobil parkir: `{ x, z, sudut, panjang, lebar }`. Kosong selama kendaraan dimatikan |
| `terang(x, z)` | Terang langit di satu titik lantai, untuk meredupkan benda yang lewat di bawah pohon |
| `cahaya` | Matahari, langit, dan bayangan. `map.cahaya.segarkan()` menggambar ulang bayangan |
| `ikut(camera, dt, benda)` | Panggil tiap bingkai. `benda` boleh kosong, atau letak kendaraan yang diikuti kamera: daun yang menghalanginya memudar. Argumen kelima `{ x, z }` = pusat daerah yang dimuat, kalau bukan letak kamera |
| `gambar(scene, camera, opsi)` | Menggambar satu bingkai lengkap dengan pengolahan akhir. Buat renderer dengan `antialias: false` di mutu Tinggi dan Ultra. `opsi` untuk kabur gerak dan latar lembut, lihat `tampilan/grafis/lensa.js` |
| `bayangan` | Bayangan untuk benda milikmu: `tambah(grup)`, `bergerak(objek)`, `sentuh(objek)`, `goyang()`, `kotor()`. `null` kalau `cahaya: false` |
| `geser(mesh, i, matriks)` | Memindahkan satu benda berulang, misalnya mobil parkir |
| `susun(camera, kasar)` | Memilih bentuk jauh dan dekat menurut kamera lain, misalnya kamera spion |
| `olah(mutu)`, `hemat()` | Mengganti atau mematikan pengolahan akhir tanpa memuat ulang |
| `tinggi(x, z)` | Tinggi tanah di titik itu karena tanjakan dan turunan, meter terhadap lantai parkir TULT. Tambahkan ke benda milikmu yang berdiri di tanah |
| `tajuk()` | Tajuk pohon yang sedang termuat, `[x, puncak, z, jari-jari]`. Untuk kamera yang melintas di udara |
| `longgar(k)` | `k` di bawah 1 = benda jauh lebih cepat disederhanakan. Hanya berlaku di mutu Ringan |
| `siap(x, z)` | Promise yang selesai waktu daerah di sekitar titik itu sudah dimuat |
| `jauh` | Nilai `camera.far` yang disarankan |

Perlu diingat:

- Dengan `cahaya: true`, map ini mengubah tone mapping, bayangan, dan rumus kabut milik renderer dan Three.js, jadi berlaku juga untuk benda lain di halaman yang sama.
- Bayangan matahari digambar ulang hanya waktu kamera berpindah cukup jauh. Kalau ada benda yang kamu pindahkan atau sembunyikan, panggil `map.cahaya.segarkan()`.
- Cahaya dan bayangannya disisipkan ke shader Three.js r170. Versi lain bisa gagal dengan pesan `grafis: versi Three.js tidak cocok`.
- Foto bahan dan daun ukuran besar, dan langit yang tajam, baru diunduh sesudah gambar pertama tampil. Di mutu Ringan tidak diunduh sama sekali.
- `ikut()` juga mengatur detail menurut jarak dan memuat daerah di sekitar kamera, jadi panggil tiap bingkai.
- Tanah kampus naik turun sekitar 3,5 meter. Data di `data/jalur/` tetap dihitung di tanah datar: tinggi sebenarnya = nilai itu + `map.tinggi(x, z)`. Dengan `rinci: true` map-nya sengaja datar, supaya alat hitungnya cocok.
- `hambat` cuma berisi benda kecil. Tembok, tangga, mobil, dan pohon ada di folder `data/jalur/`, dan dibaca oleh `jelajah.js` di folder utama.

## Dipakai Nyetir

Game Nyetir menyalin `maps/telyu/` dari sini apa adanya. Bentuk, warna, dan letak benda diperbaiki di sini, bukan di sana. Yang khusus game dipilih lewat `muat()`:

| Nama | Bawaan | Arti |
| --- | --- | --- |
| `mutu: 'super'` | - | Super ringan untuk HP lemah: hitungan tiap titik layar diganti yang paling sederhana (`tampilan/grafis/super.js`, `benda/tanah/shader-enteng.js`, `tampilan/panggang/enteng.js`). Situs ini belum menawarkannya |
| `permainan` | `false` | `true` = foto tanah 1k, cahaya ruang, dan pohon foto tidak diunduh sendiri. Halamannya yang memintanya lewat `map.perkaya()`, satu bagian tiap panggilan. `map.perkaya(false)` menghentikan unduhan yang sedang berjalan, dan `map.sisaBerat` berisi nama yang belum. Isi ruang salat masjid, cermin lantainya, dan cahaya ruang rapatnya juga tidak dibuat atau diunduh: hanya yang kelihatan lewat pintu dari halaman (`ruangTampak` di `tempat/elektro/masjid-dalam.js`). Di HP dan Ringan lantai basemen memakai noda yang lebih murah |
| `kendaraan` | `false` | `true` = mobil dan motor parkir tampil. Ikut menentukan undian dan jalur |
| `siluet` | `true` | Boleh diisi alamat folder siluet milik game (dengan garis miring di ujung), hasil `node alat/ringan.mjs telyu --kendaraan`. Per 31 Desember 2026 hasilnya sama persis dengan yang bawaan, jadi belum perlu diisi |
| `rincian` | `true` | Yang berat di Tinggi dan Ultra laptop. `false` = mati semua, atau per bagian: `gedung` (bentuk dan kaca rinci), `tanah` (foto 1k, rumput dekat, gulma), `ruang` (cahaya ruang 2,5 MB), `pohon` (pohon foto 17 MB) |

HP, Ringan, dan Super tidak pernah mengunduh atau membangun isi `rincian`, apa pun nilainya. Satu perkecualian: `rincian: { gedung: 'selalu' }` membuat bentuk gedung di Ringan laptop sama dengan Tinggi.

Map punya tiga susunan benda, dibaca dari `map.susunan`: `'lengkap'`, `'ringkas'` (Ringan laptop, atau `gedung: false`), dan `'hp'`. Yang bisa ditabrak sedikit berbeda, jadi peta tabrakan game harus cocok dengan susunan yang dipakai. `rinci: true` dengan `hp`, `mutu`, `kendaraan`, dan `rincian` yang sama menghasilkan map untuk menghitungnya.

`map.muatan` berisi `pakai()`, `kini`, `saat`, dan `saatGagal` untuk perekam game, dan bahan yang shadernya gagal tercatat di `renderer.userData.gagal`. Penjaga kelancaran dan pemeriksa perangkat baru mengenal `super` kalau diberi `permainan: true`: `penjaga({ mutu, permainan: true })` dan `nilai(d, { permainan: true })`. `G.bingkai(dt, sasaran)` mengunci irama di `sasaran` milidetik.

Layar pilihan mutu game milik game sendiri, bukan `tampilan/grafis/layar.js`. Daftar mutunya diambil dari `TINGKAT`, karena `super` tidak ikut di `Object.keys(MUTU)`.

Yang dibaca game langsung, jadi jangan diganti nama atau dipindah tanpa mengubah game juga:

- `index.js`: `muat`, `MUTU`, `baku`, dan semua isi yang dikembalikan `muat()`. Grup akarnya bernama `tult`.
- `tampilan/grafis/`: `MUTU`, `TINGKAT`, `baku`, `hematkah` (`mutu.js`); `penjaga`, `pengukur`, `TANGGA` (`lancar.js`); `ingatan`, `kabarTurun` (`pilihan.js`); `ukur`, `nilai` (`periksa.js`).
- `benda/mobil.js`: `cars`, `PARKED`. `perkakas/jaring.js`: `mekarkan`, `baca`. `tampilan/jarak/index.js`: `rapatkan`. `tampilan/lereng-gambar.js`: `buatPengangkat`.
- `perkakas/lereng.js`: `tinggiLereng`, `landaiLereng`, `LERENG`. `tempat/basemen/denah.js` seluruhnya (`bawah(x, z, true)` = dengan benda yang menonjol dari tembok, `tinggiLantai(x, z, true)` dan `naikDi` = jalan dan undakannya dipisah), `tempat/basemen/pembatas-air.js`: `pembatasAir`, `PANJANG`.
- Nama mesh `kota`, `skuter`, `siluet*`, `mobil_*`, dan `mobil_bayangan`.

## Satuan dan arah

Satu satuan = satu meter. Y ke atas, lantai parkir TULT di `y = 0`.

| Sumbu | Arah |
| --- | --- |
| `+X` | Utara |
| `-X` | Selatan |
| `+Z` | Timur |
| `-Z` | Barat |

Titik nol adalah satu petak parkir yang sengaja dikosongkan.

## Isi map kampus (`maps/telyu/`)

Satu map berisi seluruh kampus, karena semua tempatnya menyambung. Menara TULT hanya salah satu tempatnya. Kampus lain yang benar-benar terpisah dibuat sebagai folder baru di `maps/`.

```
maps/telyu/
├── index.js      menyusun semuanya
├── jelajah.js    daftar tempat dan batas jalan
├── tempat/       tult, plaza, danau, asrama, selatan, …
├── benda/        tanah, tanaman, benda kecil, kendaraan
├── tampilan/     cahaya, bayangan, bahan, noda, detail menurut jarak
├── perkakas/     alat bantu bersama
└── data/         foto, bentuk, jalur pijak, cahaya
```

| Berkas | Isi |
| --- | --- |
| `jelajah.js` | Daftar tempat, batas penjelajahan, dan benda mana yang menghalangi |
| `index.js` | Menyusun semuanya |

### `tempat/`

Tempat di kampus dan sekitarnya. Satu tempat satu berkas, atau satu folder kalau isinya banyak.

| Berkas | Isi |
| --- | --- |
| `tempat/tult/index.js` | Pintu masuk bangunan TULT: memanggil bagian di `tempat/tult/` berurutan. Urutannya jangan diubah |
| `tempat/tult/alat.js` | Pengundi acak, warna, kanvas gambar, dan derau yang dipakai semua bagian TULT |
| `tempat/tult/pengumpul.js` | Pengumpul segitiga: bidang, kotak, tabung, dinding, dan balok, digabung per bahan |
| `tempat/tult/tekstur.js` | Gambar panel putih, gelang, kaca, pita jendela, kisi, lembar aneka, dan jaring |
| `tempat/tult/menara.js` | Menara TULT: dinding lengkung, sirip, mahkota, atap, dan alat pendingin |
| `tempat/tult/muka-utara.js` | Muka utara menara: kaca hijau, tembok berjendela kecil, dan tulisan nama kampus |
| `tempat/tult/podium.js` | Podium menara: pita jendela, gelang, teras, lantai dasar, tangga samping, dan kanopi cakram |
| `tempat/tult/pagar.js` | Pagar jaring di tepi parkiran dan tembok panel di sekelilingnya |
| `tempat/tult/sekitar-tult.js` | Bangunan kecil di sekitar TULT: gudang, atap seng, pekarangan, dan pos jaga |
| `tempat/tult/asrama-tekstur.js` | Lembar gambar muka asrama dan genteng metalnya |
| `tempat/tult/asrama-bentuk.js` | Bentuk satu gedung asrama, dan daftar letak semua gedungnya |
| `tempat/tult/lahan-tekstur.js` | Peta warna lahan dekat dan rinciannya (rumput, kerikil, bercak) |
| `tempat/tult/lahan.js` | Bidang lahan dekat, kanstin, dan halaman asrama |
| `tempat/tult/lahan-jauh.js` | Lahan jauh berbentuk cakram, jalannya, dan peta guna lahan |
| `tempat/tult/rumah.js` | Rumah dan gedung pengisi di kampung sekitar |
| `tempat/tult/pohon-jauh.js` | Letak dan papan gambar pohon jauh, semak, dan pisang |
| `tempat/tult/cakrawala.js` | Gambar siluet pepohonan dan atap di cakrawala |
| `tempat/tult/pantulan.js` | Peta pantulan kaca menara |
| `tempat/tult/bahan.js` | Bahan dan shader untuk menara, lahan, dan bidang jauh |
| `tempat/tult/pasang.js` | Mengubah semua bentuk yang terkumpul menjadi mesh. Nama dan urutannya jangan diubah |
| `tempat/lingkar.js` | Jalan lingkar di belakang menara, tembok batas, dan Jl. Sukapura |
| `tempat/asrama/index.js` | Pintu masuk kompleks asrama, isinya di `tempat/asrama/` |
| `tempat/asrama/tapak.js` | Letak dan ukuran 12 gedung, asrama putri, kantin, Asrama Park, lapangan, dan gang |
| `tempat/asrama/tanah.js`, `tempat/asrama/bangunan.js`, `tempat/asrama/pohon.js` | Tanah, bangunan selain gedung asrama, serta letak pohon dan tanah gundul |
| `tempat/asrama/muka.js`, `tempat/asrama/muka-*.js` | Muka rinci gedung asrama (Tinggi dan Ultra): ukuran, alat, dinding, atap, tempelan, dan shadernya |
| `tempat/asrama/halaman.js`, `tempat/asrama/halaman-*.js` | Isi halaman asrama: alat, bak atap, benda di sekitar gedung, gudang, rumah kecil, dan tempelan |
| `tempat/asrama/apartemen.js` | Muka rinci empat menara apartemen di selatan |
| `tempat/asrama-depan.js` | Tepi jalan asrama dan Dormitory Hall: pagar, gerbang, taman, hidran, tanjakan ke Asrama 10. Dimuat bersama `tempat/plaza.js` |
| `tempat/sekitar.js`, `data/gambar/` | Rumah kampung, gudang, dan pohon jauh yang diundi, dengan gambar genteng, tembok, daun, dan tanah hasil olahan dari footage |
| `tempat/kota.js` | Kota dan pohon di kejauhan sampai cakrawala, diundi. Hanya pemandangan, tidak ikut ke berkas GLB |
| `tempat/basemen/denah.js` | Basemen TULT: denahnya dipakai bersama oleh gambar dan jalan kaki (`bawahTanah` di `jelajah.js`) |
| `tempat/basemen/gambar.js`, `tempat/basemen/bahan.js`, `tempat/basemen/peta.js` | Bentuk basemen, bahannya, dan susunan peta cahayanya. Cahaya lampunya dihitung `node alat/basemen.mjs` ke `data/panggang/basemen.webp` |
| `tempat/basemen/rincian.js` | Rincian basemen dari foto: median dan trotoar ramp, tiang bermahkota merah, balok melingkar, tutup got, lobi tangga, tanda EXIT |
| `tempat/basemen/pembatas-air.js` | Pembatas jalan plastik merah putih di mulut basemen |
| `tempat/daerah.js` | Daftar daerah yang dimuat saat dibutuhkan, dan cara menambahnya |
| `tempat/plaza.js` | Daerah: plaza, tangga, mulut gedung TULT, parkiran kecil dan gedung utilitas di baratnya |
| `tempat/tengah.js`, `tempat/tengah-*.js` | Daerah: lapangan bola, Bandung Techno Park, gedung bundar bertugu, kebun, dan kolam |
| `tempat/aula.js`, `tempat/aula-*.js` | Daerah: Convention Hall, Fakultas Industri Kreatif, dan blok Fakultas Ekonomi dan Bisnis |
| `tempat/feb.js` | Halaman Fakultas Ekonomi dan Bisnis, kebun pohon di sampingnya, dan lapangan olahraga di seberangnya. Dipanggil `tempat/aula.js` |
| `tempat/danau.js`, `tempat/danau-*.js` | Daerah: Gedung Bangkit (rektorat), jalan utama, dua danau, dan deret Wiyata |
| `tempat/selatan/index.js` | Pintu masuk daerah selatan, isinya di `tempat/selatan/` |
| `tempat/selatan/denah.js`, `tempat/selatan/tanah.js` | Letak dan ukuran tapak, serta permukaan tanah sisi selatan |
| `tempat/selatan/gedung.js` | Gedung FIT, kanopi, lorong berkaki V, dan isi atapnya |
| `tempat/selatan/depan.js` | Gerbang depan, pos jaga, pagar, lapangan rumput, teduh motor, gerbang tengah, dan bundaran bertugu |
| `tempat/fks.js` | Fakultas Komunikasi dan Ilmu Sosial, dari muka berkanopi sampai sayap "Creating the Future". Dipanggil `tempat/selatan/` |
| `tempat/selatan/luar.js` | Di luar pagar: warung, turap sungai, kampung, ruko, dan apartemen |
| `tempat/selatan/mobil.js`, `tempat/selatan/pohon.js` | Daftar mobil parkir dan letak pohon sisi selatan |
| `tempat/gku.js` | Daerah: GKU, asrama putri, gelanggang olahraga, Gedung L, dan parkiran di bawah pohon |
| `tempat/gku-badan.js`, `tempat/gku-luar.js` | Badan GKU dari luar, dan bangunan di sekitarnya |
| `tempat/gku-lorong.js`, `tempat/gku-atap.js` | Rincian selasar dan atap GKU untuk Tinggi dan Ultra |
| `tempat/pelengkap.js` | Bangunan kecil di tepi jalan: pos jaga, paviliun toko, ATM, kanopi, papan nama |
| `tempat/kampus.js` | Batas daerah kampus dan jalan yang dipakai bersama |
| `tempat/timur.js` | Daerah: gedung di timur laut TULT dan parkiran motor |
| `tempat/barat.js`, `tempat/barat-*.js` | Daerah: jalan barat kampus, dari ujung jalan asrama putri sampai jalan raya |
| `tempat/elektro/index.js` | Daerah: lingkar Fakultas Elektro dan masjid, isinya di `tempat/elektro/` (`denah.js`, `tanah.js`, `gedung.js`, `pohon.js`) |
| `tempat/elektro/masjid.js` | Masjid Syamsul Ulum: ruang salat, serambi kisi, aula beratap lengkung, paviliun, menara, jalur orang, dan kebunnya |
| `tempat/elektro/masjid-dalam.js` | Bagian dalam ruang salat: lantai kayu, dinding kiblat, dan balkon lantai dua |
| `tempat/elektro/masjid-salat.js` | Ruang salat yang rinci untuk Tinggi dan Ultra di komputer: parket, langit-langit papan, balkon, jendela, sekat (HP dan Ringan memakai `masjid-dalam.js`) |
| `tempat/elektro/masjid-mihrab.js` | Ruang imam: dinding daun berkaligrafi, rumput sintetis, sajadah, mimbar |
| `tempat/elektro/masjid-lafaz.js` | Lafaz Allah dan Muhammad di dinding kiblat, dijiplak dari foto |
| `tempat/elektro/masjid-perabot.js` | Barang di ruang salat: kipas dinding, lampu bola, pengeras suara, rak mushaf, sekat saf |
| `tempat/elektro/masjid-teras.js` | Teras masjid untuk Tinggi dan Ultra: lantai dan plafon serambi, plaza batu andesit, bak dan pot tanaman, bangku besi, kisi bintang, lantai aula |
| `tempat/elektro/masjid-hijau.js` | Lantai hijau di bawah atap lengkung masjid: cat aus di jalur orang, kilapnya dihitung dari atap dan bukaannya |
| `tempat/elektro/masjid-lobi.js` | Lobi di balik pintu kaca gerbang VIP, dihitung di dalam kaca supaya berkedalaman dari luar |
| `tempat/elektro/masjid-kebun.js` | Kebun barat masjid: letak pohonnya, tanah merah, akar yang menjalar, daun kering, dan jalur orang berkanstin krem |
| `tempat/elektro/masjid-taman.js` | Taman masjid untuk Tinggi dan Ultra: hamparan daun rapat, pakis, pakis sarang burung, dan puring merah di plaza dan kaki dinding kiblat |
| `tempat/elektro/masjid-sekat.js` | Sekat kayu berkaca di antara ruang salat dan selasar dan di tepi balkon: susunan petak per bentang dari foto, pintu geser, dan kisi |
| `tempat/elektro/masjid-selasar.js` | Isi selasar masjid untuk Tinggi dan Ultra: muka kantor berkaca hitam, loker, papan pengumuman, dan lemari kayu |
| `tempat/elektro/masjid-wudu.js` | Tempat wudu untuk Tinggi dan Ultra: granit mengilap, roster bata tembus, papan berkeran, rak siku, dan alas karet |
| `tempat/elektro/masjid-vip.js` | Gerbang VIP dan dinding kiblat dari luar untuk Tinggi dan Ultra: sayap melengkung, tiang marmer jingga, ubin teras, dan cat mengelupas |
| `tempat/elektro/masjid-rincian.js` | Rincian masjid: sekat kayu berkisi, lantai batu dan plafon selasar, loker, undakan serambi, lampu dan sekat aula |
| `tempat/elektro/masjid-cat.js` | Cat dinding luar dan ubin batu menara masjid: bersih seperti di foto, tidak ikut noda dinding kampus |
| `tempat/elektro/masjid-jalan.js` | Jalan masuk masjid dari jalan kampus: paving bermotif merah, trotoar, selokan, rangka baliho, dan hamparan batu sampai plaza |
| `tempat/elektro/sukabirus.js` | Jalan Sukabirus di timur masjid: gerbang keluar motor, pagar dan pohon kampus, pos jaga, dan deret kios di seberangnya. Hanya sejauh yang terlihat di foto |
| `tempat/elektro/sukabirus-gambar.js` | Gambar isi kios dan papan namanya, dilukis di kanvas |
| `tempat/elektro/masjid-luar.js` | Bagian luar masjid: tempat wudu yang bisa dimasuki, kaki dan kisi jendela runcing, tulisan batas suci |
| `tempat/elektro/masjid-atap.js` | Atap masjid dari foto udara: genteng dua tingkat yang belang, dak beton, kaca limas, tandon |
| `tempat/gsg/index.js` | Pintu masuk Gedung H (Gedung Serba Guna) dan halamannya, isinya di `tempat/gsg/` (`denah.js`, `depan.js`, `belakang.js`, `noda.js`, `tanaman.js`, `bahan.js`) |
| `tempat/sukapura.js` | Daerah: Jl. Sukapura di timur kampus, dengan rumah, warung, tiang listrik, dan kebunnya |
| `tempat/rekaman/`, `data/rekaman/` | Plaza dari footage: `plaza.js` (gambar dan batas kamera), `urut.js` (mengunduh, membuka, dan mengurutkan di Web Worker), `plaza.plz` (isinya) |
| `tempat/lot-selatan.js` | Rincian lapangan beton selatan dan halaman asrama 12 dan 10: pagar kawat, gudang krem, kios, pagar pipa |

### `benda/`

Benda yang dipakai di banyak tempat.

| Berkas | Isi |
| --- | --- |
| `benda/tanah/index.js` | Aspal, paving, garis parkir, kanstin, lampu jalan: menyusun bagian di `benda/tanah/` secara berurutan |
| `benda/tanah/denah.js` | Titik jiplakan lahan parkir: pulau, kanstin, deret petak, letak lampu |
| `benda/tanah/alat.js` | Pengundi, garis halus, kanvas, derau, dan butiran untuk tanah |
| `benda/tanah/garis.js` | Garis dasar yang dihaluskan, dan alat menggeser atau memotongnya |
| `benda/tanah/peta.js` | Peta besar lahan: jarak ke kanstin, jejak roda, noda, debu |
| `benda/tanah/kumpul.js` | Pengumpul bentuk: `datar`, `garis`, `kanstin` |
| `benda/tanah/permukaan.js` | Jalan, petak, pulau, setapak, dan tepi lahan parkir |
| `benda/tanah/marka.js` | Garis putih, panah kuning, pelat, dan sambungan ke tanah asrama dan jalan lingkar |
| `benda/tanah/lampu.js` | Lampu jalan galvanis, tiang bendera, pagar kawat asrama |
| `benda/tanah/susun.js` | Bahan permukaan dan kanstin, dan penyusun mesh |
| `benda/tanah/liar.js` | Tanah, jerami, dan rumput liar yang tumpah ke kaki kanstin |
| `benda/tanah/shader-datar.js` | Shader permukaan datar |
| `benda/tanah/shader-kanstin.js` | Shader kanstin dan beton cor |
| `benda/tanaman/index.js` | Pohon, semak, rumput, jerami: merangkai isi `benda/tanaman/` menurut urutannya |
| `benda/tanaman/alat.js` | Undian acak berurutan, hitungan kecil, letak gambar daun, bahan daun |
| `benda/tanaman/rakit.js` | Perakit bentuk: kartu daun, pipa batang, jalur, teduh, geometri |
| `benda/tanaman/ketapang.js` | Bentuk ketapang, kaki pohon, normal tajuk |
| `benda/tanaman/menjari.js` | Bentuk pohon berdaun menjari |
| `benda/tanaman/perdu.js` | Bentuk perdu bulat telur dan perdu liar |
| `benda/tanaman/peneduh.js` | Bentuk pohon peneduh bergumpal dan pohon rimba |
| `benda/tanaman/hias.js` | Bentuk glodokan, pelepah, semak, perdu ungu, mangga, kolom rimbun |
| `benda/tanaman/tanam.js` | Menanam satu bentuk di daftar letak |
| `benda/tanaman/letak-pohon.js` | Letak ketapang dan pohon menjari |
| `benda/tanaman/letak-tepi.js` | Letak perdu dan pohon peneduh di tepi dan latar |
| `benda/tanaman/satuan.js` | Tanaman yang hanya beberapa batang, digabung ke satu mesh |
| `benda/tanaman/pulau-data.js` | Garis tepi pulau parkir (data saja) |
| `benda/tanaman/pulau.js` | Tikar jerami, helai rumput, daun gugur di pulau |
| `benda/tanaman/tambahan.js` | Pohon dan belukar tambahan dengan undian sendiri |
| `benda/tanaman/daerah.js` | Tepi jalan lingkar, dan fungsi menanam untuk daerah lain |
| `benda/detail/index.js` | Benda kecil di parkiran: merangkai isi `benda/detail/` menurut urutannya |
| `benda/detail/atlas.js` | Gambar kecil di kanvas: muka rambu, pelat, kembang ban, beton |
| `benda/detail/alat.js` | Perakit bentuk: pipa, balok, badan, cakram, dan penutup mesh |
| `benda/detail/skuter.js` | Bentuk skuter listrik |
| `benda/detail/sepeda.js` | Rak sepeda dan sepeda |
| `benda/detail/papan.js` | Papan berdiri, batu pemberat, pita kuning hitam |
| `benda/detail/pagar.js` | Pagar geser, pilar gerbang, pengeras suara |
| `benda/detail/rambu.js` | Rambu, papan larangan, kerucut |
| `benda/detail/taman.js` | Portal pipa, lampu taman, hidran, bangku, bak sampah |
| `benda/detail/parkir-skuter.js` | Letak dan warna skuter parkir |
| `benda/kendaraan.js` | Saklar mobil dan motor parkir. Sekarang mati: kodenya tetap ada, tidak ditampilkan |
| `benda/mobil.js`, `data/mobil/mobil.glb` | 7 mobil parkir |
| `benda/motor.js` | Motor parkir yang dipakai beberapa daerah |
| `benda/tepi.js` | Rumput dan gulma di sepanjang kanstin dan kaki tembok rendah |

### `tampilan/`

Cara semuanya digambar.

| Berkas | Isi |
| --- | --- |
| `tampilan/cahaya.js`, `data/langit/` | Langit, matahari, udara. Terang matahari dan langit diatur di `SKALA` |
| `tampilan/bahan.js`, `data/bahan/` | Foto paving, aspal, beton, rumput, tembok, dan atap, dalam ukuran 512 dan 1024 piksel |
| `tampilan/lereng-gambar.js` | Menaikkan semua bentuk mengikuti tanjakan sesudah map tersusun di tanah datar, dan gambar tinggi tanah untuk shader |
| `tampilan/daun-foto.js`, `data/daun/` | Foto daun, ranting, dan kulit pohon |
| `tampilan/impostor.js`, `data/pohon/` | Pohon asli untuk Tinggi dan Ultra di laptop: dari jauh satu lembar per pohon yang dipotret dari 81 arah, di dekat kamera daunnya satu per satu. Ketapang, perdu plaza, tanaman selokan, belukar, dan rumput tinggi ikut di sini (`kecil*`, `lain.*`). Diunduh belakangan (17 MB); pohon lama tampil dulu. Ringan dan HP tidak mengunduhnya |
| `tampilan/pembuka/`, `data/pembuka/garis.bin` | Adegan pembuka selama memuat: kampus digambar garis demi garis, lalu warnanya menyebar dari Masjid Syamsul Ulum dan kamera maju dari jalan, lewat plaza dan pintu, sampai shaf paling depan (gerak kameranya dari `lintasan.js`). `index.js` urutannya, `garis.js` penggambarnya, `pekerja.js` jalur terpisahnya supaya tidak tersendat, `sudut.js` letak kameranya |
| `tampilan/grafis/` | Cara menggambar: `mutu.js` (tingkat kualitas), `panas.js` (menyiapkan bahan sebelum dipakai, supaya tidak tersendat waktu jalan), `inti.js` (udara dan nada warna), `bayang.js` (bayangan matahari yang ikut kamera), `pasca.js` (teduh, pendar, sinar, ketajaman), `lensa.js` (kabur gerak dan latar lembut, hanya kalau diminta), `gerak.js` (bayangan benda yang berjalan), `rumput.js` (rumput 3D di sekitar kamera), `air.js` (riak dan pantulan), `kaca.js` (ruangan di balik kaca), `dalam.js` (cahaya rapat dan lantai mengilap di dalam masjid), `lancar.js` (menurunkan gambar sampai dapat 60 bingkai per detik), `periksa.js` (menebak mutu yang cocok; batasnya masih perkiraan), `layar.js` dan `pilihan.js` (layar pilihan gambar dan ingatannya) |
| `tampilan/nyata/index.js` | Debu, noda, lumut, daun kering: menyusun bagian di `tampilan/nyata/` secara berurutan |
| `tampilan/nyata/topeng.js` | Topeng ubin: derau, butiran, garis air, daun gugur |
| `tampilan/nyata/rantai.js` | Alat menumpuk lapisan di shader yang sudah ada, dan kepala shader bersama |
| `tampilan/nyata/isi.js` | Gabungan isi shader kotoran menurut jenis |
| `tampilan/nyata/isi-tanah.js` | Isi shader kotoran tanah, kanstin, beton cor, dan lahan jauh |
| `tampilan/nyata/isi-gedung.js` | Isi shader kotoran tiang, dinding, atap, dan kaca |
| `tampilan/nyata/isi-benda.js` | Isi shader kotoran daun, benda kecil, motor, dan mobil |
| `tampilan/nyata/isi-tua.js` | Isi shader kotoran genteng dan tembok tua Gedung H |
| `tampilan/nyata/peta.js` | Peta letak tajuk pohon, kaki kanstin, dan tiang |
| `tampilan/nyata/tetes.js` | Peta tetes air di dinding menara dan asrama |
| `tampilan/nyata/pasang.js` | Memasang satu jenis kotoran ke bahan sebuah mesh |
| `tampilan/nyata/kotori.js` | Memilih jenis kotoran tiap mesh menurut namanya |
| `tampilan/nyata/serasah.js` | Daun kering, ranting, dan kerikil |
| `tampilan/jarak/index.js` | Detail menurut jarak untuk pohon, mobil, motor, dan gedung: merangkai isi `tampilan/jarak/` |
| `tampilan/jarak/rapat.js` | Hitungan bentuk: menyatukan titik berdekatan, berbagi penyangga, jarak ganti mobil |
| `tampilan/jarak/daun.js` | Tingkat daun pohon dan shader pengurangnya |
| `tampilan/jarak/ulang.js` | Pendaftaran benda berulang dan tingkat bentuknya |
| `tampilan/jarak/impor.js` | Pohon lama diganti pohon utuh dari `tampilan/impostor.js` |
| `tampilan/jarak/petak.js` | Jaring besar dipecah per petak, segitiga kecil dibuang dari jauh |
| `tampilan/jarak/lebur.js` | Mode irit: penggabungan benda yang sama |
| `tampilan/jarak/cicil.js` | Memilah mesh satu daerah menurut nama, dan pelepasnya |
| `tampilan/jarak/slot.js` | Susunan terpisah untuk kamera utama dan pantulan |
| `tampilan/jarak/irit.js` | Susunan yang dicicil untuk Ringan dan HP |
| `tampilan/jarak/ikut.js` | Pemilihan tingkat tiap bingkai menurut kamera |
| `tampilan/jarak/ubah.js` | Ganti bentuk, geser benda, sederhana (balapan) |
| `tampilan/halang.js` | Mutu Ringan: benda yang seluruhnya di balik gedung tidak digambar |
| `tampilan/gabung.js` | Menggabung benda kecil yang diam per petak, supaya lebih sedikit panggilan gambar |

### `perkakas/`

Alat bantu yang dipakai bersama.

| Berkas | Isi |
| --- | --- |
| `perkakas/gedung.js` | Bentuk gedung kampus yang dipakai beberapa daerah |
| `perkakas/simpang.js` | Persimpangan: memotong kanstin di mulut jalan, membulatkan sudutnya, dan menjaga pohon serta perabot tidak berdiri di badan jalan |
| `perkakas/lereng.js`, `data/lereng/bantalan.js` | Tinggi tanah: garis jalan yang menanjak dan tapak gedung yang datar. `tinggiLereng(x, z)` dipakai gambar, pejalan kaki, dan drone |
| `perkakas/fasad.js` | Alat fasad dan benda khas kampus: jendela berderet, kanopi, pagar, tiang, payung, papan nama |
| `perkakas/kit.js` | Perkakas membuat gedung dari denah: dinding, jendela, atap, pagar |
| `perkakas/rinci.js` | Rincian bangunan kecil: pintu, jendela, pintu gulung, teras, AC, meja, tong sampah. Letak pintu dan jendela kantin, TJ Mart, Dormitory Hall, dan kios asrama masih perkiraan |
| `perkakas/lubang.js` | Membuang bagian mesh di dalam sebuah prisma tegak, misalnya mulut basemen |
| `perkakas/jaring.js` | Membaca dan menulis berkas bentuk yang padat (`.bin`) |
| `perkakas/ekspor.js` | Keterangan untuk berkas unduhan GLB |

### `data/`

Berkas yang dimuat map: foto, bentuk, dan hasil hitungan `alat/`.

| Berkas | Isi |
| --- | --- |
| `data/panggang/`, `tampilan/panggang/ruang.js`, `tampilan/panggang/pakai.js` | Cahaya langit dan pantulannya yang sudah dihitung. `tampilan/panggang/ruang.js` (kisi 3D) untuk Tinggi dan Ultra, `tampilan/panggang/pakai.js` untuk lantai dan Ringan |
| `data/jalur/` | Lantai yang bisa dipijak, dihitung oleh `alat/jalur.mjs`. Dipotong per ubin 51 m, diambil waktu pemain mendekat |
| `data/siluet/`, `data/mobil/` | Dibuat oleh `alat/ringan.mjs`: bentuk daerah dari jauh, mobil ringan untuk pembukaan, dan `data/mobil/mobil.glb` yang dimampatkan |
| `data/bahan/`, `data/daun/`, `data/pohon/`, `data/gambar/`, `data/langit/` | Foto permukaan, daun, pohon, kampung, dan langit. Yang memuatnya ada di `tampilan/` dan `tempat/sekitar.js` |
| `data/unduh/` | Keterangan berkas GLB yang bisa diunduh |

Semua bentuknya dibuat oleh kode, kecuali `tempat/rekaman/`. Gambar di `data/gambar/` diolah dari footage drone, sedangkan langit, daun, dan permukaan memakai foto CC0 (lihat Kredit). Rumah warga cuma mirip gayanya, tidak meniru rumah tertentu. Di Tinggi dan Ultra, cahaya di `data/panggang/` dibaca menurut letaknya di dunia, jadi berlaku untuk semua benda. Di Ringan dan HP, bayangan lembut dicocokkan ke benda lewat nama dan bentuknya. Kalau ada yang tidak cocok, muncul peringatan `panggang:` di console dan benda itu memakai perkiraan.

## Warna dan cahaya

Warnanya mengikuti rekaman di kampus aslinya pada hari kemarau yang berkabut tipis: langit abu sejuk yang memutih ke arah matahari, jalan abu hangat sampai ke tempat teduh, hijau zaitun yang berdebu, cat yang memudar, dan kejauhan yang pelan-pelan larut di udara. Yang diatur sumbernya, bukan lapisan warna di atas gambar: terang matahari dan langit di `SKALA` (`tampilan/cahaya.js`), warna udara di `gfHambur` dan lengkung nadanya di `gfNada` (`tampilan/grafis/inti.js`), warna lantai di `benda/tanah/`, dan cat gedung di `pudar` (`tempat/sekitar.js`).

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

Dicocokkan dengan foto 360 dari atap mobil pada 30 Desember 2026 (fotonya tidak disimpan di repo ini):

- Jalan di semua kawasan: lebar, tikungan, trotoar, marka, dan mulut simpangnya.
- Muka Gedung H, FEB, FIK, FKS, FIT, GKU, rektorat, Techno Park, Dormitory Hall, dan lingkar Fakultas Elektro, sejauh kelihatan dari jalan.
- Tanjakan dan turunan jalan: dari kemiringan mobil di foto, sebagian ditahan model tinggi Copernicus. Selisih tinggi terbesarnya sekitar 3,5 meter. Kawasan TULT, basemen, dan halaman Gedung H tetap rata.

Masih perkiraan: muka gedung yang tidak kelihatan dari jalan, muka kantin, Asrama Park, letak tiap pohon di selatan, dan semua yang di luar batas jelajah.

Cahaya di `data/panggang/` dihitung oleh `alat/cahaya.mjs`: cahaya langit yang sampai ke tiap tempat, ditambah pantulan matahari yang berwarna dari tanah, rumput, dan tembok. Jalankan ulang kalau gedung atau pohon berpindah: `npm i --no-save @napi-rs/canvas`, lalu `node alat/cahaya.mjs telyu` (perlu `g++`, sekitar 10 menit di 2 inti). Bagian tertentu saja bisa dipilih lewat `TAHAP`, misalnya `TAHAP=kemas`. Yang belum punya alat pembuat cuma `bangunan.webp`, bayangan lembut di tembok gedung untuk Ringan.

## Plaza dari footage

`data/rekaman/plaza.plz` berisi 936.967 percikan Gaussian (letak, ukuran, putaran, warna, kepekatan). Tidak ada bingkai rekaman di dalamnya.

- Dicocokkan ke denah lewat 10 titik: sudut tembok plaza, belokan pagar tangga, dan sudut kanstin parkiran barat. Selisihnya rata-rata 0,33 m, paling jauh 0,57 m. Angkanya ada di awal `tempat/rekaman/plaza.js`.
- Orang, kendaraan, dan bendera dihapus. Yang diperkirakan, bukan terekam: sebagian sisi timur tangga (cerminan sisi barat), rumput di tepi kanstin, tiang bendera, kanstin hitam putih, dan aspal bekas tempat kendaraan. Langitnya warna polos.
- Kamera dibatasi 10 sampai 33 meter di atas plaza dan paling jauh sekitar 36 meter dari tengahnya, karena di luar itu gambarnya kabur.
- Kecepatannya di kartu grafis laptop belum diukur. Kalau tersendat, ketajamannya turun sendiri.

## Mengubah kode

Panduan singkatnya di `CLAUDE.md` (untuk orang maupun AI), yang belum beres di `SERAH-TERIMA.md`, dan ujinya di `uji/README.md`. Halamannya sendiri: `index.html`, `gaya.css`, `aplikasi.js`, `jelajah.js`, `pindah.js` (tawaran "Mau ke mana?" dan perpindahannya), dan `lintasan.js` (rute kameranya: keluar lewat pintu, melintas, lalu masuk). Di perangkat yang berat, pindahnya langsung sampai. `?sinema=1` atau `?sinema=0` di alamat memaksa caranya.

```bash
npm install && npx playwright install chromium   # sekali saja, hanya untuk pengembangan
npm run rapi                                      # merapikan tulisan
npm run uji                                       # memeriksa tidak ada yang rusak
```

## Menambah map baru

Buat folder `maps/nama-map` dengan `index.js` yang mengekspor `nama`, `kredit`, `muat()`, serta `jelajah` dan `padat` (contohnya `maps/telyu/jelajah.js`). Map itu bisa dibuka di `?map=nama-map`.

Setiap kali bentuk atau batas map berubah, hitung ulang lantai yang bisa dipijak:

```bash
npm i --no-save @napi-rs/canvas
node alat/ringan.mjs nama-map   # bentuk ringan mobil dan siluet daerah
node alat/pembuka.mjs           # garis adegan pembuka, lagi kalau masjid, plaza, atau sekitarnya berubah
node alat/jalur.mjs nama-map    # lantai yang bisa dipijak
```

Gambar contoh dan besar unduhan di layar pilihan (`aset/mutu/`) dibuat ulang tiap warna atau isi map berubah, perlu `playwright`:

```bash
node alat/pratinjau.mjs
```

Bayangan lembut di tanah perlu paket `gl` dan layar (misalnya `xvfb-run`):

```bash
npm i --no-save @napi-rs/canvas gl@10.0.0-rc.3
node alat/langit.mjs nama-map luas
node alat/langit.mjs nama-map lot
```

Gambar yang diolah dari foto CC0 dibuat ulang dengan Python (`pillow` dan `numpy`). Perintah lengkapnya ada di awal tiap berkas:

| Skrip | Hasil |
| --- | --- |
| `alat/bahan/bahan.py` | `data/bahan/`, sumbernya diunduh sendiri dari Poly Haven |
| `alat/bahan/taman.py` | helai daun, hamparan daun rapat, dan tanah berserasah dan tanah merah taman masjid di `data/dalam/`; dari foto Poly Haven yang diunduh dulu. Kerikilnya digambar dari hitungan |
| `alat/bahan/teras.py` | gambar batu andesit, batu pecah, dan ubin krem teras masjid di `data/dalam/`; digambar dari hitungan, tanpa foto |
| `alat/bahan/hijau.py` | gambar cat lantai hijau aula masjid di `data/dalam/`; digambar dari hitungan, tanpa foto |
| `alat/bahan/masjid.py` | daun, rumput sintetis, dan sajadah ruang imam di `data/dalam/`; daunnya diunduh sendiri dari ambientCG |
| `alat/bahan/tanah.py` | delapan foto tanah di `data/bahan/1k/` (rumput, gulma, tanah, aspal, beton), sumbernya diunduh sendiri dari ambientCG dan Poly Haven |
| `alat/tanaman/atlas.py` | `data/daun/`, sumbernya diunduh dulu dari Poly Haven dan ambientCG |
| `alat/tanaman/susun-pohon.py`, `potret-pohon.cpp`, `kemas-pohon.py`, `dekat-pohon.py` | `data/pohon/`, termasuk daun pohon dekat `data/pohon/dekat*`; sumbernya diunduh dulu dari Poly Haven |
| `alat/tanaman/tanaman-lain.py` | `data/pohon/kecil*` dan `data/pohon/lain.*`: rangka ketapang, perdu, dan rumput disusun menurut rekaman, daunnya dari foto Poly Haven |
| `alat/tanaman/ranting_daun.py` | dipakai dua skrip di atas: merangkai foto helai daun jadi ranting berdaun dan peta arah daunnya (`*-arah.webp`) |
| `alat/langit/langit.py` | `data/langit/`, dari berkas HDR 8k di Poly Haven |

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
npm i --no-save @napi-rs/canvas gl@10.0.0-rc.3
node alat/glb.mjs telyu          # hasilnya di maps/telyu/unduh/
```

Kalau dipakai di tempat lain, cantumkan kredit di bawah ini. Data OpenStreetMap di dalamnya berlisensi ODbL.

## Kredit

- Model mobil, motor, gedung, dan bentuk tanaman: buatan sendiri, dibuat lewat kode.
- Plaza dari footage di `tempat/rekaman/`: disusun dari rekaman drone sendiri. Penggambarnya ditulis sendiri, dengan cara dari makalah *3D Gaussian Splatting* (Kerbl dkk., 2023), tanpa pustaka tambahan.
- Gambar rumah kampung dan pohon jauh di `data/gambar/`: diolah dari rekaman drone sendiri.
- Denah parkiran TULT: rekaman drone sendiri, oleh Tio Haidar. Asalnya dari repo [nyetir](https://github.com/atiohaidar/nyetir).
- Letak kompleks asrama, Jl. Sukapura, dan tapak gedung serta jalan kampus lain: © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL.
- Tinggi tanah di `perkakas/lereng.js`: dibaca dari foto sendiri, sebagian ditahan Copernicus DEM GLO-30: © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
- Langit dan cahayanya: ["Sunflowers (Pure Sky)"](https://polyhaven.com/a/sunflowers_puresky), Sergej Majboroda dan Jarod Guest, Poly Haven, [CC0](https://polyhaven.com/license). Disiapkan dengan `alat/langit/langit.py`.
- Foto daun, rumput, dan kulit pohon, semuanya CC0, disusun jadi satu atlas dengan `alat/tanaman/atlas.py`: Poly Haven [Pachira Aquatica 01](https://polyhaven.com/a/pachira_aquatica_01) (Rob Tuytel dan Rico Cilliers), [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) (Rob Tuytel dan Rico Cilliers), [Island Tree 01](https://polyhaven.com/a/island_tree_01) (Rob Tuytel dan Rico Cilliers), [Anthurium Botany 01](https://polyhaven.com/a/anthurium_botany_01) (Rob Tuytel dan Rico Cilliers), [Fern 02](https://polyhaven.com/a/fern_02) (Rob Tuytel dan Rico Cilliers), [Searsia Lucida](https://polyhaven.com/a/searsia_lucida) (James Ray Cock dan Jenelle van Heerden), [Grass Medium 02](https://polyhaven.com/a/grass_medium_02) (Rico Cilliers), [Periwinkle Plant](https://polyhaven.com/a/periwinkle_plant) (Amal Kumar), [Japanese Camphor Bark](https://polyhaven.com/a/japanese_camphor_bark) (Charlotte Baglioni), [Tree Bark 03](https://polyhaven.com/a/tree_bark_03) (Rob Tuytel); ambientCG (Lennart Demes) [LeafSet002](https://ambientcg.com/view?id=LeafSet002), [LeafSet011](https://ambientcg.com/view?id=LeafSet011), [LeafSet013](https://ambientcg.com/view?id=LeafSet013), [LeafSet018](https://ambientcg.com/view?id=LeafSet018), [LeafSet022](https://ambientcg.com/view?id=LeafSet022), [Foliage001](https://ambientcg.com/view?id=Foliage001), [Foliage005](https://ambientcg.com/view?id=Foliage005), [Foliage008](https://ambientcg.com/view?id=Foliage008).
- Pohon utuh di `maps/telyu/data/pohon/`, semuanya CC0 dari Poly Haven, disusun dan dipotret dengan skrip di `alat/tanaman/`: [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) (Rob Tuytel dan Rico Cilliers), [Island Tree 01](https://polyhaven.com/a/island_tree_01) (Rob Tuytel dan Rico Cilliers), [Island Tree 02](https://polyhaven.com/a/island_tree_02) (Rob Tuytel dan Rico Cilliers), [Tree Small 02](https://polyhaven.com/a/tree_small_02) (Rico Cilliers), [Searsia Burchellii](https://polyhaven.com/a/searsia_burchellii) (James Ray Cock dan Jenelle van Heerden).
- Daun ketapang, perdu, pohon berdaun menjari, belukar, tanaman selokan, dan rumput tinggi di folder yang sama, semuanya CC0 dari Poly Haven, disusun dengan `alat/tanaman/tanaman-lain.py`: [Shrub 01](https://polyhaven.com/a/shrub_01) (Rico Cilliers), [Shrub 02](https://polyhaven.com/a/shrub_02) (Rico Cilliers), [Shrub 04](https://polyhaven.com/a/shrub_04) (Rico Cilliers), [Searsia Lucida](https://polyhaven.com/a/searsia_lucida) (James Ray Cock dan Jenelle van Heerden), [Weed Plant 02](https://polyhaven.com/a/weed_plant_02) (Rob Tuytel dan Rico Cilliers), [Nettle Plant](https://polyhaven.com/a/nettle_plant) (Rob Tuytel dan Rico Cilliers), [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) (Rob Tuytel dan Rico Cilliers).
- Foto aspal, paving, rumput, tembok, dan atap, semuanya CC0 dari Poly Haven, disiapkan dengan `alat/bahan/bahan.py`: [Herringbone Pavement 03](https://polyhaven.com/a/herringbone_pavement_03) (Rob Tuytel), [Interlocking Concrete Pavers](https://polyhaven.com/a/interlocking_concrete_pavers) (Amal Kumar), [Forest Ground 03](https://polyhaven.com/a/forrest_ground_03) (Rob Tuytel), [Grass Ground](https://polyhaven.com/a/grass_ground) (Charlotte Baglioni), [Asphalt Pit Lane](https://polyhaven.com/a/asphalt_pit_lane) (Dimitrios Savva), [Brushed Concrete 2](https://polyhaven.com/a/brushed_concrete_2) (Dario Barresi, Dimitrios Savva), [Painted Concrete](https://polyhaven.com/a/painted_concrete) (Dario Barresi, Dimitrios Savva), [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) (Amal Kumar), [Corrugated Iron 02](https://polyhaven.com/a/corrugated_iron_02) (Jenelle van Heerden, Sergej Majboroda), [Clay Roof Tiles 03](https://polyhaven.com/a/clay_roof_tiles_03) (Amal Kumar).
- Foto rumput, gulma, tanah, aspal, dan beton untuk rincian tanah di mutu Tinggi dan Ultra, semuanya CC0, disiapkan dengan `alat/bahan/tanah.py`: ambientCG [Ground037](https://ambientcg.com/a/Ground037), [Ground003](https://ambientcg.com/a/Ground003), [Grass004](https://ambientcg.com/a/Grass004) (Lennart Demes, [lisensi](https://docs.ambientcg.com/license/)); Poly Haven [Grass Path 2](https://polyhaven.com/a/grass_path_2), [Aerial Asphalt 01](https://polyhaven.com/a/aerial_asphalt_01), [Dirty Concrete](https://polyhaven.com/a/dirty_concrete), [Damaged Concrete Floor](https://polyhaven.com/a/damaged_concrete_floor) (Rob Tuytel), dan [Withered Grass](https://polyhaven.com/a/withered_grass) (Charlotte Baglioni).
- Bagian dalam Masjid Syamsul Ulum di `maps/telyu/data/dalam/`, semuanya CC0: kayu dari Poly Haven [Diagonal Parquet](https://polyhaven.com/a/diagonal_parquet) (Jenelle van Heerden, Sergej Majboroda) dan [Rosewood Veneer 1](https://polyhaven.com/a/rosewood_veneer1) (Jenelle van Heerden); daun dari ambientCG (Lennart Demes) [LeafSet004](https://ambientcg.com/a/LeafSet004), [LeafSet010](https://ambientcg.com/a/LeafSet010), [LeafSet014](https://ambientcg.com/a/LeafSet014), [LeafSet015](https://ambientcg.com/a/LeafSet015), [LeafSet018](https://ambientcg.com/a/LeafSet018), [LeafSet023](https://ambientcg.com/a/LeafSet023). Gambar rumput sintetis, sajadah, lantai teras, dan kerikilnya buatan sendiri.
- Daun dan tanah berserasah taman masjid di folder yang sama, semuanya CC0 dari Poly Haven, disiapkan dengan `alat/bahan/taman.py`: [Fern 02](https://polyhaven.com/a/fern_02) (Rob Tuytel dan Rico Cilliers), [Anthurium Botany 01](https://polyhaven.com/a/anthurium_botany_01) (Rob Tuytel dan Rico Cilliers), [Shrub 01](https://polyhaven.com/a/shrub_01) (Rico Cilliers), [Shrub 02](https://polyhaven.com/a/shrub_02) (Rico Cilliers), [Nettle Plant](https://polyhaven.com/a/nettle_plant) (Rob Tuytel dan Rico Cilliers), [Periwinkle Plant](https://polyhaven.com/a/periwinkle_plant) (Amal Kumar), [Forest Leaves 04](https://polyhaven.com/a/forest_leaves_04) (Rob Tuytel), [Brown Mud Leaves 01](https://polyhaven.com/a/brown_mud_leaves_01) (Rob Tuytel), [Dry Decay Leaves](https://polyhaven.com/a/dry_decay_leaves) (Amal Kumar).
- Three.js r170, lisensi MIT (`lib/LICENSE-three.txt`).
