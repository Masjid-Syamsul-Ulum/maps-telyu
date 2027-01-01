# Panduan untuk AI dan pengembang

Map 3D kampus di browser: three.js r170, statis, tanpa proses build. Tayang dari cabang `main` lewat GitHub Pages.
Yang belum beres dan langkah berikutnya: `SERAH-TERIMA.md`. Baca itu dulu kalau melanjutkan pekerjaan masjid atau pembuka.
Bahasa di kode, komentar, dan pesan commit: Indonesia. Penjelasan lengkap ada di `README.md`, uji di `uji/README.md`.

## Alur kerja

1. Cari berkasnya di tabel "Isi map kampus" di `README.md`. Baca bagian yang perlu saja.
2. Ubah, lalu `npm run rapi`.
3. `npm run uji`. Kalau menyentuh shader, pohon, cahaya, atau `grafis/`, jalankan juga `npm run uji:lengkap`.
4. Tampilan memang sengaja berubah: periksa daftar perubahannya, lalu `npm run patokan`, dan ikutkan patokannya di commit yang sama.
5. Sesudah tayang: `node uji/halaman.mjs https://masjid-syamsul-ulum.github.io/maps-telyu/`

Waktu mencoba-coba tampilan, potret 1 atau 2 sudut dulu. Render di mesin tanpa kartu grafis adalah bagian yang paling lama.

## Susunan folder

`maps/telyu/` berisi seluruh kampus: `tempat/` (tult, plaza, danau, asrama, …), `benda/`, `tampilan/`, `perkakas/`, dan `data/`. Tempat baru ditaruh di `tempat/`; kampus lain yang terpisah jadi folder baru di `maps/`.

Folder yang punya `index.js` (`tempat/tult/`, `tempat/asrama/`, `tempat/selatan/`, `tempat/elektro/`, `tempat/gsg/`, `benda/tanah/`, `benda/tanaman/`, `benda/detail/`, `tampilan/nyata/`, `tampilan/jarak/`) dipanggil lewat `index.js` itu, yang menjalankan bagiannya berurutan dengan satu objek bersama. Urutannya jangan diubah, karena undian acaknya bersambung.

## Yang mudah merusak diam-diam

- **Undian acak berurutan.** Menambah satu panggilan acak di tengah menggeser semua pohon dan benda sesudahnya. Benda baru memakai pengundi sendiri atau undian dari letaknya.
- **Nama dan urutan mesh.** `tampilan/panggang/`, `tampilan/jarak/`, `tampilan/nyata/`, dan `jelajah.js` mencari mesh lewat nama. Urutan pemuatan di `index.js` jangan diubah.
- **Shader.** Mengubah isinya harus menaikkan nomor `customProgramCacheKey`. Teks yang dicari `.replace()` harus sama persis.
- **Pohon gagal dimuat.** Kalau `tampilan/impostor.js` galat, map diam-diam memakai pohon lama. Periksa peringatan di konsol.
- **Mode Ringan dan HP.** Tidak boleh ikut berat atau mengunduh lebih banyak. Rincian mahal dijaga `hp`, `hemat`, `irit`, atau `ringkas`.
- **Tanjakan.** Semua bentuk dan data dibangun di tanah datar, lalu dinaikkan `tampilan/lereng-gambar.js` sesudah noda dan cahaya dipasang. Jangan menambah tinggi lereng di berkas tempat. Shader yang butuh tinggi di atas tanah memakai `GLSL_LERENG`.
- **Bentuk atau letak yang berubah.** Hitung ulang jalur pijak (`alat/jalur.mjs`), dan kalau besar juga siluet (`alat/ringan.mjs`) dan cahaya (`alat/cahaya.mjs`). Masjid, plaza, atau sekitarnya berubah: garis pembuka juga (`node alat/pembuka.mjs`).

## Dipakai Nyetir

Game Nyetir memakai `maps/telyu/` apa adanya, jadi perbaikan peta dikerjakan di sini. Arti pilihannya dan nama yang tidak boleh diganti ada di README bagian **Dipakai Nyetir**.

- Bawaan `muat()` milik situs ini. Kebutuhan game ditambah sebagai pilihan (`permainan`, `kendaraan`, `rincian`, `siluet`), bukan dengan mengubah bawaannya.
- Fitur baru yang berat ditaruh di balik `rincian` dan tidak boleh ikut terunduh atau mengubah shader di HP, Ringan, dan Super.
- Warna atau shader yang juga tampil di HP diubah tanpa menambah bacaan gambar dan hitungan. Kalau warna langit diubah, angka `KUBUS` di `tampilan/grafis/super.js` ikut diperbarui.
- Shader tanah, kanstin, daun, dan kaca punya cabang Super. Kalau warna dasarnya diubah, cabang itu ikut.

## Aturan isi

- Aset hanya CC0 atau setara, dan dicatat di bagian Kredit `README.md`.
- Tidak ada wajah, pelat nomor, atau data pribadi. Foto dan footage acuan tidak dimasukkan ke repo ini.
- Kendaraan sengaja dimatikan lewat `maps/telyu/benda/kendaraan.js`.

## Gaya kode

- Satu berkas paling panjang 1.500 baris (usahakan di bawah 800), satu baris paling panjang 160 huruf. `uji/kode.mjs` memeriksanya.
- Berkas baru diawali komentar: isinya apa, dan cara memakainya.
- Komentar menjelaskan alasan, bukan mengulang kodenya.
