# Serah terima: yang belum beres

Untuk AI atau pengembang berikutnya. Hapus barisnya kalau sudah selesai. Keadaan per 1 Januari 2027.

## Pembuka dan pindah tempat

Berkas: `pindah.js`, `lintasan.js`, `maps/telyu/tampilan/pembuka/`. Uji cepatnya `node uji/rute.mjs`.

- **Belum dicoba di perangkat sungguhan.** Semua uji jalan di mesin tanpa kartu grafis. Perlu dicek: kelancaran kamera di laptop dan HP, dan apakah kecepatannya nyaman.
- **Ambang perangkat kuat itu perkiraan.** Kamera bergerak kalau rata-rata di atas 28 gambar per detik, selain itu langsung sampai (`LANCAR` di `pindah.js`). `?sinema=1` dan `?sinema=0` memaksa caranya.
- **Muat awal lebih lama daripada waktu mulai dari TULT.** Isi masjid sekarang ditunggu dulu. Di mesin uji, mutu Tinggi bertambah dari sekitar 45 ke 80 detik; di laptop biasa belum diukur. TULT masih ikut dimuat di awal walau jauh dari masjid. Menundanya akan banyak mempercepat, tapi urutan di `maps/telyu/index.js` tidak boleh diubah begitu saja.
- **Mihrab di HP dan Ringan hanya papan hijau polos**, padahal pembukanya berhenti tepat di depannya. Butuh tekstur ringan dari gambar yang sudah diunduh.
- **Siluet plaza berbercak merah muda.** Terlihat dari jauh sebelum isi masjid termuat (`alat/ringan.mjs`).
- Kamera bisa lewat sela daun kalau tempatnya rindang semua. `uji/rute.mjs` tidak memeriksa pohon.
- Belum ada: ingat tempat terakhir, dan tautan per tempat.

## Plaza hijau masjid

Tujuannya: orang yang melihat mengira foto. Juri buta terakhir: 0 dari 8 gambar dikira foto, tapi lantainya bukan lagi petunjuk utama. Perbaikan sesudahnya (silau meluber, tepi rangka, lembar atap, papan sekat) **belum dinilai ulang**.

- Petunjuk yang tersisa: daun dekat kamera seperti kartu, latar jauh seperti tempelan, dan papan, loker, pintu kayu oranye, serta ubin wudu yang terlalu polos dari dekat.
- Perkiraan, bukan dari foto: tiang tempat loker, atap kamar kecil selatan, isi ruang wudu barat, dan letak tangga lantai 2.
- Foto acuan tidak ada di repo ini dan tidak boleh dimasukkan. Mintalah ke pemilik repo.

## Mesin uji

- Jangan menjalankan dua uji browser bersamaan. Uji halaman bisa kehabisan waktu padahal situsnya baik.
- Tanah di sekitar masjid 2,27 m di bawah titik nol. Tinggi kamera di sana harus memperhitungkannya.
