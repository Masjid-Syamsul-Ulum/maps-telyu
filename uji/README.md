# Uji regresi

Memastikan perubahan tidak merusak bagian lain. Sekali saja di awal: `npm install && npx playwright install chromium`.

| Perintah | Yang diperiksa | Waktu di mesin 4 inti tanpa kartu grafis |
| --- | --- | --- |
| `npm run uji:kode` | tulisan rapi, import, sisa konflik git, kunci shader kembar, berkas dan baris yang kepanjangan, dan rute kamera antar tempat tidak menembus dinding | beberapa detik |
| `npm run uji:cepat` | map di mutu Ringan dan HP dibanding patokan | sekitar 1 menit |
| `npm run uji:halaman` | halaman situs dibuka di ukuran laptop dan HP, tombol dan pindah tempat | sekitar 1 menit |
| `npm run uji` | ketiganya | 2 sampai 3 menit |
| `npm run uji:lengkap` | semua mutu, termasuk Tinggi dan Ultra | 6 sampai 10 menit, butuh memori kosong sekitar 6 GB |

## Cara membaca hasil regresi

- `bentuk berubah: <sudut>: <grup>/<mesh>` titik, warna, atau letak mesh itu tidak sama lagi.
- `shader baru` dan `shader hilang` isi shadernya berubah. Spasi dan komentar tidak dihitung.
- `gambar berubah n%` lihat `uji/hasil/<mutu>-<sudut>-beda.png`, merah = titik yang berubah.
- `konsol baru` ada peringatan atau galat yang sebelumnya tidak ada.

Merapikan kode: hasilnya harus `sama dengan patokan`. Mengubah tampilan: periksa bahwa yang berubah memang yang dimaksud, lalu `npm run patokan` dan ikutkan `uji/patokan/` di commit yang sama.

Jumlah segitiga di mode Ringan dan HP boleh bergeser sampai 12%, karena benda di balik gedung dihitung bertahap menurut waktu.

## Isi folder

| Berkas | Guna |
| --- | --- |
| `kode.mjs`, `regresi.mjs`, `halaman.mjs` | ketiga ujinya |
| `rute.mjs` | perpindahan kamera dari dan ke tiap tempat di daftar, tanpa browser |
| `panggung.html`, `panggung.js` | halaman yang membuka map dan mencatat isinya, waktunya dibekukan supaya hasilnya tetap |
| `sudut.json` | tempat yang dipotret, dan di mutu apa saja |
| `boleh-panjang.json` | pengecualian batas panjang berkas. Sekarang kosong, sebaiknya tetap begitu |
| `patokan/` | keadaan yang dianggap benar. Gambarnya hasil render map ini, bukan foto |
