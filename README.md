# Maps Tel-U

Map 3D kampus Telkom University untuk Three.js. Isinya cuma tempat dan benda-bendanya, tanpa kode game, jadi bisa dilihat langsung di browser atau dimuat dari proyek lain.

Map yang sudah ada:

| Folder | Isi |
| --- | --- |
| `maps/tult` | Parkiran TULT dan bangunan di sekitarnya |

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
  map.ikut(camera, dt);          // menyesuaikan terang gambar dengan arah kamera
  renderer.render(scene, camera);
});
```

Pilihan untuk `muat()`:

| Nama | Bawaan | Arti |
| --- | --- | --- |
| `hp` | `false` | Versi ringan untuk telepon |
| `posisi` | `[0, 0]` | Letak titik nol map di dunia, `[x, z]` |
| `cahaya` | `true` | `false` = langit, kabut, lampu, dan tone mapping tidak dipasang, kamu atur sendiri |
| `tahap` | kosong | Fungsi yang menerima teks kemajuan muat |

Yang dikembalikan:

| Nama | Isi |
| --- | --- |
| `akar` | `THREE.Group` berisi seluruh map |
| `benda` | Grup per jenis: `tanah`, `detail`, `gedung`, `tanaman`, `mobil`. Sembunyikan dengan `map.benda.mobil.visible = false` |
| `hambat` | Lingkaran penghalang benda kecil: `{ x, z, r }` |
| `mobilParkir` | Kotak 19 mobil parkir: `{ x, z, sudut, panjang, lebar }` |
| `terang(x, z)` | Terang langit di satu titik lantai, untuk meredupkan benda yang lewat di bawah pohon |
| `cahaya` | Lampu dan langit. `map.cahaya.bayangBenda(obj)` memberi bayangan di bawah benda bergerak |
| `jauh` | Nilai `camera.far` yang disarankan |

Perlu diingat:

- Dengan `cahaya: true`, map ini mengubah tone mapping, bayangan, dan rumus kabut milik renderer dan Three.js, jadi berlaku juga untuk benda lain di halaman yang sama.
- Bayangan matahari digambar sekali saja supaya ringan. Kalau ada benda yang kamu pindahkan atau sembunyikan, panggil `renderer.shadowMap.needsUpdate = true`.
- `hambat` belum mencakup tembok, kanstin, dan pohon.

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
| `cahaya.js`, `langit.jpg` | Langit, matahari, kabut |
| `nyata.js` | Debu, noda, lumut, daun kering |
| `panggang/` | Bayangan lembut yang sudah dihitung |
| `index.js` | Menyusun semuanya |

Hampir semua bentuk dan gambarnya dibuat oleh kode. Bayangan di `panggang/` dicocokkan ke benda lewat nama dan bentuknya. Sebagian pohon, kanstin, dan bagian gedung sudah berubah sejak bayangannya dihitung, jadi memakai perkiraan. Itu sebabnya ada peringatan `panggang:` di console. Tampilannya sama dengan versi di Nyetir.

## Menambah map baru

Buat folder `maps/nama-map` dengan `index.js` yang mengekspor `nama`, `kredit`, `pandangan`, dan `muat()`. Map itu bisa dibuka di `?map=nama-map`.

## Kredit

- Denah parkiran TULT: rekaman drone sendiri, oleh Tio Haidar. Asalnya dari repo [nyetir](https://github.com/atiohaidar/nyetir).
- Langit: motif awan dari "Kloofendal Overcast (Pure Sky)", Poly Haven, CC0.
- Three.js r170, lisensi MIT (`lib/LICENSE-three.txt`).
