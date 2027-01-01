// Map kampus Telkom University: menara TULT, plaza, asrama, danau, dan semua tempat lain dalam satu dunia yang menyambung. Tanpa kode game.
//
//   import { muat } from './maps/telyu/index.js';
//   const map = await muat({ scene, renderer });
//   map.ikut(camera, dt);            // tiap bingkai
//   map.gambar(scene, camera);       // menggantikan renderer.render(scene, camera)
//
// Satuan meter, Y ke atas. +X utara, -X selatan, +Z timur, -Z barat, lantai parkir di y = 0.
// Titik nol dunia = satu petak parkir yang kosong, jadi enak dipakai sebagai titik mulai.
import { KENDARAAN, pakaiKendaraan } from './benda/kendaraan.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ground } from './benda/tanah/index.js';
import { detail } from './benda/detail/index.js';
import { buildings } from './tempat/tult/index.js';
import { plants } from './benda/tanaman/index.js';
import { kit } from './perkakas/kit.js';
import { buatDaerah } from './tempat/daerah.js';
import { baca, mekarkan } from './perkakas/jaring.js';
import { cars, PARKED } from './benda/mobil.js';
import { cahaya as pasangCahaya } from './tampilan/cahaya.js';
import { MUTU, baku, hematkah } from './tampilan/grafis/mutu.js';
import { kacaBerisi } from './tampilan/grafis/kaca.js';
import { pakai } from './tampilan/panggang/pakai.js';
import { muatGambar } from './tempat/sekitar.js';
import { nyata } from './tampilan/nyata/index.js';
import { jeramiPucat } from './benda/tepi.js';
import { kota } from './tempat/kota.js';
import { lubangi } from './perkakas/lubang.js';
import { LUBANG, diMulut, luarTampak, tepiRamp } from './tempat/basemen/denah.js';
import { basemen, muatCahaya, pembatasBasemen } from './tempat/basemen/gambar.js';
import { jarak, rapatkan, MOBIL } from './tampilan/jarak/index.js';
import { cicil, panas } from './tampilan/grafis/panas.js';
import { gabung } from './tampilan/gabung.js';
import { buatPengangkat } from './tampilan/lereng-gambar.js';
import { tinggiLereng } from './perkakas/lereng.js';

export { jelajah, padat } from './jelajah.js';
export { MUTU, baku } from './tampilan/grafis/mutu.js';

export const nama = 'Telkom University';
export const kredit =
  'Denah: rekaman drone sendiri dan © kontributor OpenStreetMap · ' +
  'Tinggi tanah: foto sendiri dan Copernicus DEM GLO-30 (© DLR, Airbus, disediakan Uni Eropa dan ESA) · ' +
  'Langit: Sunflowers (Pure Sky), Sergej Majboroda dan Jarod Guest, Poly Haven, CC0 · ' +
  'Pohon, foto daun, kulit pohon, tanah, tembok, dan atap: Poly Haven dan ambientCG, CC0';

// tempat yang juga bisa dilihat langsung dari rekaman drone. Modul dan berkasnya diambil hanya waktu dibuka
export const rekaman = { nama: 'Plaza dari footage', isi: '10 MB', muat: () => import('./tempat/rekaman/plaza.js') };

// letak petak kosong itu di koordinat denah (koordinat yang dipakai semua modul di folder ini)
const NOL = [11.85, 4.6];

// opsi:
//   hp       true = versi ringan untuk telepon (gambar lebih kecil, rumput dan daun lebih sedikit)
//   mutu     'super', 'ringan', 'tinggi', atau 'ultra': bayangan, pantulan, rumput, dan pengolahan akhir (tampilan/grafis/mutu.js). Bawaannya menurut hp
//   posisi   [x, z] letak titik nol map di dunia
//   cahaya   false = jangan pasang langit, kabut, lampu, dan tone mapping; pencahayaan diurus pemakai
//   bergerak true = benda milikmu yang berjalan (kendaraan) punya bayangan sendiri lewat map.bayangan.bergerak()
//   rinci    true = semua bentuk selalu lengkap (dipakai alat/), false = benda jauh memakai bentuk ringan
//   kendaraan true = mobil dan motor parkir tampil (benda/kendaraan.js). Ikut menentukan undian dan jalur
//   siluet   false = tanpa siluet, atau alamat folder siluet milik halaman (dihitung dengan kendaraan menyala)
//   rincian  yang berat di Tinggi dan Ultra laptop, bawaannya menyala semua. false = mati semua, atau per bagian:
//            { gedung, tanah, ruang, pohon }: bentuk dan kaca rinci, foto tanah 1k dengan rumput dekat dan gulma,
//            cahaya ruang (2,5 MB), pohon dari foto keliling (17 MB). HP, Ringan, dan Super tidak pernah memakainya.
//            gedung: 'selalu' = bentuk gedungnya juga lengkap di Ringan laptop, supaya letak dan bentuk benda yang bisa
//            ditabrak sama dengan Tinggi. Kaca dan shadernya tetap yang ringan
//   permainan true = halaman bergerak sejak awal (game): foto tanah 1k, cahaya ruang, dan pohon foto tidak diunduh
//            sendiri. Halamannya yang meminta lewat map.perkaya(), satu bagian tiap panggilan
//   tahap    fungsi(teks), dipanggil tiap ganti langkah
// pembatas air merah yang dulu menutup jalan lingkar TULT dan jalan keluarnya: jalannya sekarang terbuka
const DIBUANG = [
  {
    denah: [
      [55.95, -29.3],
      [57.45, -29.55],
      [58.95, -20.1],
      [57.5, -19.85],
    ],
    y0: -0.4,
    y1: 1.3,
    nama: /^kecil/,
  },
  {
    denah: [
      [2.2, 75.2],
      [-0.5, 75.2],
      [-3.2, 95.7],
      [-1.2, 95.7],
    ],
    y0: -0.4,
    y1: 1.6,
    nama: /^kecil/,
  },
  // dua kerucut dan satu tanaman di tengah aspal depan lobi TULT
  ...[
    [28.2, -36.35, /^kecil/],
    [26.75, -33.6, /^kecil/],
    [21.2, -51.6, /^menjari3$/],
  ].map(([x, z, nama]) => ({
    denah: [
      [x - 0.4, z - 0.4],
      [x + 0.4, z - 0.4],
      [x + 0.4, z + 0.4],
      [x - 0.4, z + 0.4],
    ],
    y0: -0.2,
    y1: 1.2,
    nama,
  })),
];

export async function muat({
  scene,
  renderer,
  hp = false,
  mutu = baku(hp),
  posisi = [0, 0],
  cahaya = true,
  rinci = false,
  siluet = true,
  bergerak = false,
  kendaraan = false,
  rincian = true,
  permainan = false,
  tahap = () => {},
}) {
  const langkah = async teks => {
    tahap(teks);
    await new Promise(f => setTimeout(f, 30));
  };
  pakaiKendaraan(kendaraan);
  const rinciannya = nm => !!(typeof rincian === 'object' ? (rincian?.[nm] ?? true) : rincian);
  const aniso = hp ? 4 : 16,
    Q = MUTU[mutu] || MUTU[baku(hp)],
    hemat = hp || !Q.pasca,
    maks = hemat || !rinciannya('tanah') ? 512 : 1024,
    ringkas = hp || !rinciannya('gedung') || (!!Q.irit && rincian?.gedung !== 'selalu'),
    kaya = !hp && !Q.irit && !rinci && rinciannya('ruang'),
    /* bentuk gedung dan shader yang rinci hanya untuk Tinggi dan Ultra; beda dengan hp, yang juga menentukan jumlah pohon */ miring =
      q => Math.min(aniso, q.miring / (hp ? 2 : 1)); // titik layar HP jauh lebih rapat

  await langkah('Menyiapkan langit…');
  const janjiGambar = muatGambar(T, { aniso });
  janjiGambar.catch(() => {});
  const cahayaBasemen = muatCahaya(T);
  cahayaBasemen.catch(() => {});
  const akar = new T.Group(),
    benda = {};
  const L = cahaya
    ? await pasangCahaya(T, { scene, renderer, akar, mutu: Q, hp, gerak: bergerak, kaya, polos: ringkas, permainan })
    : null;

  akar.name = 'tult';
  akar.position.set(posisi[0] - NOL[0], 0, posisi[1] - NOL[1]);
  scene.add(akar);
  const pasang = (nm, grup) => {
    grup.name = nm;
    akar.add(grup);
    benda[nm] = grup;
  };

  // urutan ini jangan diubah: data bayangan panggang mencocokkan mesh lewat nama dan urutannya
  await langkah('Menyusun parkiran…');
  pasang(
    'tanah',
    ground(T, { aniso, miring: miring(Q), max: maks, selatan: true, enteng: Q.enteng, tunda: permainan }),
  );
  pasang('detail', detail(T, { aniso, selatan: true }));
  await langkah('Menyusun gedung…');
  const gambar = await janjiGambar;
  pasang('gedung', buildings(T, { aniso, ringkas, max: hp ? 512 : 720, selatan: true, gambar }));
  if (L) {
    const { guna, papan } = benda.gedung.userData;
    akar.add(kota(T, { gambar, guna, papan, hp }));
  } // hanya pemandangan, tidak ikut alat/ dan GLB
  await langkah('Menanam pohon…');
  await plants.siapkan(Q.enteng);
  pasang('tanaman', plants(T, { aniso, hemat, enteng: Q.enteng }));
  if (maks > 512) jeramiPucat(benda.tanaman);
  await langkah('Memarkir mobil…');
  // bentuk ringan dulu supaya map cepat terbuka; bentuk lengkap (data/mobil/mobil.bin = data/mobil/mobil.glb yang dimampatkan) menyusul
  const alamat = f => new URL(f, import.meta.url).href;
  let janjiMobil;
  const mobilLengkap = () =>
    (janjiMobil ||= (async () =>
      new GLTFLoader().parseAsync((await mekarkan(await fetch(alamat('./data/mobil/mobil.bin')))).buffer, ''))().catch(
      e => {
        janjiMobil = null;
        throw e;
      },
    ));
  const mobilRingan = async () => {
    const s = new T.Group();
    for (const m of (await baca(T, alamat('./data/mobil/mobil-ringan.bin'))).mesh) {
      const q = new T.Mesh(m.g);
      q.name = m.nama;
      s.add(q);
    }
    return { scene: s };
  };
  pasang('mobil', cars(T, { aniso, gltf: KENDARAAN && (await (rinci ? mobilLengkap() : mobilRingan())) }));

  await langkah('Mengatur cahaya…');
  const panggang = await pakai(T, {
    scene: akar,
    dunia: akar,
    hp,
    ruang: L?.ruang,
    tunggu: !permainan,
    enteng: Q.enteng,
    kuat: L ? 0.68 : 1,
  });
  // Super: tanpa lapisan noda, debu, dan serasah
  const kotor = Q.enteng ? { tambah() {} } : nyata(T, { scene: akar, root: akar, hp });
  lubangi(T, akar, [...DIBUANG, ...LUBANG]); // sesudah cahaya panggang dan noda, supaya datanya tetap cocok
  // tanjakan dan turunan: semua yang di atas dibangun di tanah datar, lalu dinaikkan di sini. Sebelum jarak(), supaya
  // potongan dan bola batasnya dihitung dari letak akhirnya. Alat (rinci) selalu memakai map yang datar
  const naik = rinci ? null : buatPengangkat({ hp });
  if (naik) {
    let t = performance.now();
    for (const _ of naik.semua(akar, akar))
      if (performance.now() - t > 40) {
        await new Promise(f => setTimeout(f, 0));
        t = performance.now();
      }
  }
  const D = rinci ? null : jarak(T, { akar, hp, kali: Q.jarak, penuh: Q.daun, irit: Q.irit }),
    GB = D ? gabung(T, { scene, akar }) : null;

  pasang(
    'basemen',
    basemen(T, {
      aniso: miring(Q),
      hp,
      hemat: permainan && (hp || !!Q.irit),
      tS: benda.tanah.userData.bahan.tS,
      cahaya: await cahayaBasemen,
    }),
  );
  {
    const g = new T.Group(),
      m = pembatasBasemen(T, miring(Q));
    g.add(m);
    pasang('pembatas', g);
    benda.basemen.userData.nol.set(akar.position.x, akar.position.z);
    benda.basemen.userData.kena(m.material);
  } // sesudah jarak() dan gabung(): cahayanya sudah dihitung sendiri

  // daerah lain: siluetnya langsung ada, isinya dimuat waktu kamera mendekat
  await langkah('Menyiapkan daerah lain…');
  const C = cicil(),
    P = L && !rinci ? panas(T, { renderer, scene, L, C }) : null;
  C.buru(1);
  // untuk perekam di halaman pemakai: kerja memuat, sedang apa, dan daerah yang gagal (tampilan/grafis/panas.js)
  const muatan = {
    pakai: C.pakai,
    get kini() {
      return C.kini;
    },
    set saat(f) {
      C.saat = f;
    },
    saatGagal: null,
  };
  const W = await buatDaerah({
    T,
    akar,
    hp,
    rinci,
    siluet,
    C,
    naik,
    gagal: (nm, e) => muatan.saatGagal?.(nm, e),
    siapkan: P && (g => jalan && P.siapkan(g)), // sebelum ikut() pertama peta bayangannya belum ada; panaskan() yang mengurusnya
    bekal: {
      gambar,
      mobil: async daftar => cars(T, { aniso, daftar, gltf: KENDARAAN && (await mobilLengkap()) }),
      K: kit(T, { aniso, hp, ringkas, gambar, luarSaja: permainan }),
      lantai: benda.tanah.userData.lantai,
      tanam: benda.tanaman.userData.tanam,
      papan: benda.gedung.userData.papan,
      catat: g => panggang.tambah(g),
    },
    // satu mesh sekali jalan, supaya bisa dicicil. tampil() dipanggil sesudah grupnya kelihatan
    pasang: async g => {
      const M = [],
        lepas = [];
      try {
        g.updateMatrixWorld(true);
        g.traverse(m => {
          if (m.isMesh) M.push(m);
        });
        for (const m of M) {
          await C.jeda();
          panggang.tambah(m);
          kotor.tambah(m);
          if (naik) for (const _ of naik.semua(m, akar)) await C.jeda();
          if (L) {
            if (m.name === 'air') {
              L.air.tambah(m);
              lepas.push(() => L.air.lepas(m));
            } else if (m.name === 'kacagedung') kacaBerisi(m.material, akar.position);
          }
        }
        const cicilkan = async G => {
          let q;
          try {
            do {
              await C.jeda();
              q = G.next();
            } while (!q.done);
          } finally {
            G.return();
          }
          return q.value;
        };
        if (D) lepas.push(await cicilkan(D.cicil(...M)));
        const pisah = GB && (await cicilkan(GB.cicil(g)));
        return {
          tampil: () => L?.segarkan(),
          lepas: () => {
            pisah?.();
            lepas.forEach(f => f());
            L?.bayang.lupakan();
          },
        };
      } catch (e) {
        // gagal di tengah jalan: yang sudah terpasang dilepas lagi, supaya percobaan berikutnya mulai dari kosong
        lepas.forEach(f => f());
        L?.bayang.lupakan();
        throw e;
      }
    },
  });
  let jalan = false;
  benda.daerah = W.grup;
  if (!Q.irit) GB?.berulang();
  C.buru(-1); // mode irit menggabung kota dan pohon jauhnya sendiri (tampilan/jarak/)
  L?.segarkan();
  // diambil sesudah gambar pertama tampil
  let menyusul = rinci,
    janjiSusul;
  const susulkan = () =>
    (janjiSusul ||= (async () => {
      try {
        for (const [m, g] of benda.mobil.userData.lengkapi(KENDARAAN && (await mobilLengkap()))) {
          m.geometry = g;
          panggang.segarkan(m);
          D.ganti(m, [g, ...MOBIL.map(([, sel]) => rapatkan(T, g, sel))]);
          await new Promise(f => setTimeout(f, 0));
        }
        L?.segarkan();
      } catch (e) {
        console.warn('bentuk lengkap mobil gagal dimuat, memakai yang ringan:', e);
      }
    })());

  // pohon utuh dari foto keliling (17 MB), hanya Tinggi dan Ultra di laptop
  let janjiPohon = null,
    henti = null,
    terunduh = false,
    ditunggu = false;
  const susulPohon = signal =>
    (janjiPohon ||= (async () => {
      if (!D) return;
      try {
        const { impostor } = await import('./tampilan/impostor.js'),
          { material: lama } = benda.tanaman.getObjectByName('peneduh'),
          I = await impostor(T, {
            uniform: lama.userData.uniform,
            kulit: lama.map,
            signal,
            terunduh: () => {
              terunduh = true;
            },
          });
        for (const t of I.tekstur) {
          await new Promise(f => setTimeout(f, 60));
          renderer.initTexture(t);
        }
        if (P) {
          const g = new T.Group();
          g.visible = false;
          for (const [b, m] of [
            [I.lembar, I.mat],
            ...I.dekat.flatMap(q => [
              [q.penuh, q.mat],
              [q.sedang, q.mat],
            ]),
          ]) {
            const q = new T.InstancedMesh(b, m, 1);
            q.receiveShadow = true;
            q.castShadow = m === I.mat;
            g.add(q);
          }
          akar.add(g);
          try {
            await P.siapkan(g);
          } finally {
            g.removeFromParent();
            g.children.forEach(q => q.dispose());
          }
        } // shader dan bentuknya siap dulu, baru pohonnya diganti
        D.impostor(I);
        await P?.siapkan(akar);
        L?.segarkan();
      } catch (e) {
        if (signal?.aborted)
          janjiPohon = null; // dihentikan, boleh dicoba lagi
        else console.warn('pohon impostor gagal dimuat, memakai yang lama:', e);
      }
    })());
  const berpohon = D && !hp && !Q.irit && rinciannya('pohon');
  if (berpohon && !permainan) setTimeout(() => susulPohon(), 0);
  // game: yang berat diminta halamannya, satu bagian tiap panggilan, dari yang paling terasa
  const berat =
    permainan && L && !rinci
      ? [
          maks > 512 && ['foto tanah', signal => benda.tanah.userData.bahan.susulkan(signal)],
          L.ruang && ['cahaya ruang', () => (L.mulaiRuang(), L.ruang.siap.catch(() => {}))],
          berpohon && ['pohon foto', susulPohon],
        ].filter(Boolean)
      : [];
  const perkaya = async (ya = true) => {
    if (!ya) {
      henti?.abort();
      return null;
    }
    if (henti || !berat.length) return null;
    const { signal } = (henti = new AbortController()),
      [nm, muatkan] = berat[0];
    try {
      await muatkan(signal);
      if (signal.aborted && nm !== 'cahaya ruang') return null;
      berat.shift();
      L.segarkan();
      return nm;
    } finally {
      henti = null;
    }
  };
  const tanah = nama => {
    const q = benda.tanah.userData;
    q.bahan.miring(renderer, miring(MUTU[nama]));
    q.hemat(hematkah(nama));
  }; // foto dan hitungan tanah menurut mutu yang sedang dipakai

  // kamera di dalam basemen dan mulut rampnya tidak masuk pandangan: seisi kampus di atasnya tidak ikut digambar.
  // Peta bayangan, jarak detail, dan daerah yang dimuat jalan terus, jadi waktu naik lagi semuanya sudah siap
  const pandang = new T.Frustum(),
    layarM = new T.Matrix4(),
    titik = tepiRamp.map(q => new T.Vector3(...q)),
    satuTitik = new T.Vector3();
  function diBawah(k) {
    const p = k.position,
      a = akar.position;
    if (p.y - a.y > Math.min(0, tinggiLereng(p.x - a.x, p.z - a.z)) || (k.parent && k.parent !== adeganUtama))
      return [];
    if (diMulut(p.x - a.x, p.z - a.z)) return [];
    if (luarTampak(p.x - a.x, p.y - a.y, p.z - a.z)) {
      k.updateMatrixWorld();
      pandang.setFromProjectionMatrix(layarM.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
      if (!pandang.planes.some((q, i) => i < 4 && titik.every(v => q.distanceToPoint(satuTitik.copy(v).add(a)) < 0)))
        return [];
    }
    return [
      ...akar.children.filter(o => !/^(basemen|pembatas|mobillatihan)$/.test(o.name)),
      L?.langit,
      L?.rumput?.mesh,
    ].filter(o => o?.visible);
  }
  const adeganUtama = scene;

  return {
    tinggi: (x, z) => tinggiLereng(x - akar.position.x, z - akar.position.z), // tinggi tanah karena tanjakan dan turunan, di dunia
    akar, // THREE.Group berisi seluruh map
    bentukMobil: mobilLengkap, // bentuk lengkap mobil parkir, untuk cars() milik halaman: sekali diunduh, dipakai bersama
    benda, // { tanah, detail, gedung, tanaman, mobil, daerah }, masing-masing Group
    cahaya: L, // null kalau cahaya: false
    jauh: 3200, // camera.far yang disarankan
    hambat: benda.detail.userData.hambat.map(([x, z, r]) => ({ x: x + akar.position.x, z: z + akar.position.z, r })),
    mobilParkir: (KENDARAAN ? PARKED : []).map(m => ({
      x: m.x + akar.position.x,
      z: m.z + akar.position.z,
      sudut: m.angle,
      panjang: m.length,
      lebar: m.width,
    })),
    get depan() {
      return W.depan;
    }, // berapa detik ke depan rutenya perlu diberikan ke ikut(tuju); bertambah kalau perangkatnya lambat memuat
    // bahan benda yang bisa lewat basemen (mobil): di sana cahayanya dari lampu basemen. Dipanggil sebelum pertama
    // digambar; { dalam: true } untuk isi kabin
    kenaBasemen: (m, o) => benda.basemen.userData.kena(m, o),
    terang: (x, z) => panggang.terang(x - akar.position.x, z - akar.position.z),
    // kendaraan = letak benda yang diikuti kamera, boleh dikosongkan: daun yang menghalanginya memudar
    // tuju = [[x, z], ...] yang sebentar lagi didatangi, boleh dikosongkan: daerahnya dimuat lebih awal
    // pusat = { x, z } yang daerahnya dimuat, kalau bukan letak kamera (adegan pembuka melihat dari jauh sebentar saja)
    ikut: (kamera, dt = 0, kendaraan = null, tuju = null, pusat = kamera.position) => {
      jalan = true;
      benda.tanaman.userData.ikut?.(kamera, kendaraan);
      {
        const p = kamera.position;
        benda.basemen.userData.ikut(p.x - akar.position.x, p.y, p.z - akar.position.z);
      }
      L?.ikut(kamera, dt, D);
      D?.ikut(kamera);
      if (!menyusul) {
        menyusul = true;
        setTimeout(susulkan, 300);
      }
      W.ikut(
        pusat.x - akar.position.x,
        pusat.z - akar.position.z,
        tuju?.map(([x, z]) => [x - akar.position.x, z - akar.position.z]),
      );
    },
    gambar: (adegan, kamera, opsi) => {
      const t = diBawah(kamera);
      for (const o of t) o.visible = false;
      try {
        return L ? L.gambar(adegan, kamera, opsi) : renderer.render(adegan, kamera);
      } finally {
        for (const o of t) o.visible = true;
      }
    }, // opsi: kabur gerak dan latar lembut (tampilan/grafis/lensa.js), boleh dikosongkan
    // susunan benda menurut kamera lain, misalnya kamera pantulan; kasar > 1 = bentuk lebih ringan
    susun: (kamera, kasar = 1) => D?.ikut(kamera, kasar),
    // satu benda berulang (mobil parkir) dipindah ke matriks letak; false kalau meshnya harus diubah sendiri lewat setMatrixAt
    berulang: () => D?.berulang || [], // benda berulang yang letaknya bisa dipindah lewat geser(): { n, dari: [matriks], L: [{ m }], daun }
    // tajuk pohon yang sedang termuat, di dunia: [x, puncaknya, z, jari-jari]. Untuk kamera yang melintas di udara (lintasan.js)
    tajuk: () => {
      const o = [];
      for (const { n, pusat: p, L: T } of D?.berulang || [])
        if (/pohon|peneduh|ketapang|trembesi|jarang|teduh|palem|cemara/.test(T[0].m.name))
          for (let i = 0; i < n * 5; i += 5)
            if (p[i + 3] > 2) o.push([p[i], p[i + 1] + p[i + 3] * 0.85, p[i + 2], p[i + 3] * 0.7]);
      return o;
    },
    geser: (m, i, letak) => {
      const ya = D?.geser(m, i, letak) || false;
      L?.bayang.goyang();
      return ya;
    },
    // sederhana(true) = lebih ringan untuk balapan: tanpa kendaraan parkir, daun gugur, dan rumput yang berdiri, dan
    // daun pohonnya lebih cepat berkurang
    sederhana: ya => {
      if (!D || D.tanpa === ya) return;
      D.sederhana(ya);
      L?.rumput?.matikan(ya);
      L?.segarkan();
    },
    // bayangan benda milikmu. tambah(grup) = benda diam, mengembalikan pelepasnya; goyang() = benda kecil bergeser; kotor() = benda diam lain berubah
    // bergerak(objek, ya) dan sentuh(objek) = kendaraan yang berjalan, perlu muat({ bergerak: true })
    bayangan: L && {
      tambah: g => L.bayang.tambah(g),
      goyang: () => L.bayang.goyang(),
      kotor: () => L.segarkan(),
      bergerak: (o, ya = true) => L.gerak?.bergerak(o, ya),
      sentuh: (o, opsi) => L.gerak?.sentuh(o, opsi),
      biaya: () => ({ ...L.bayang.biaya(), gerak: L.gerak?.biaya().panggil || 0 }),
    },
    mutu,
    susunan: hp ? 'hp' : ringkas ? 'ringkas' : 'lengkap', // letak dan bentuk bendanya beda sedikit di tiga susunan ini
    // hanya dengan permainan: true. Mengunduh dan memasang satu bagian berat berikutnya; hasilnya nama bagiannya, null
    // kalau tidak ada lagi, masih berjalan, atau dihentikan. perkaya(false) menghentikan unduhan yang sedang berjalan
    perkaya,
    get sisaBerat() {
      return berat.map(([nm]) => nm);
    },
    muatan, // { pakai(), kini, saat, saatGagal } untuk perekam
    longgar: v => D?.longgar(v), // v di bawah 1 = benda jauh lebih cepat disederhanakan; hanya mutu ringan
    olah: nama => {
      tanah(nama);
      return L?.olah(MUTU[nama]) || false;
    }, // ganti pengolahan akhir ke tingkat mutu lain tanpa memuat ulang; bayangan dan rumput tetap
    hemat: () => {
      tanah('ringan');
      return L?.hemat() || false;
    }, // matikan pengolahan akhir; dipanggil halaman kalau perangkatnya keberatan
    siap: async (x, z, radius) => {
      C.buru(1);
      try {
        if (janjiPohon && !permainan)
          for (const ms of [2500, 30000])
            if (ms < 3000 ? !ditunggu && (ditunggu = true) : terunduh)
              await Promise.race([janjiPohon, new Promise(f => setTimeout(f, ms))]);
        /* jaringan ditunggu sebentar saja, sekali; yang sudah terunduh tinggal dibuka */ await W.siap(
          x - akar.position.x,
          z - akar.position.z,
          radius,
        );
      } finally {
        C.buru(-1);
      }
    }, // tunggu daerah di sekitar titik ini selesai dimuat
    // selagi layar muat menutup, sesudah semua benda masuk ke adegan: shader disusun dan isinya diunggah, termasuk
    // yang sedang tidak tampak. Yang sudah dilewati
    panaskan: async (objek = scene) => {
      C.buru(1);
      try {
        await benda.tanah.userData.bahan?.siap;
        if (!rinci) await susulkan();
        await P?.siapkan(objek);
      } finally {
        C.buru(-1);
      }
    },
  };
}
