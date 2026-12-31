// Daerah map yang dimuat saat dibutuhkan. Menambah daerah = satu berkas dan satu baris di DAERAH.
//
// Berkas daerah mengekspor:  bangun({ T, K, lantai, tanam, hp, jeda }) -> THREE.Group (koordinat denah)
//   K       perkakas gedung (perkakas/kit.js)          lantai(isi)  permukaan tanah dan kanstin, bahan sama dengan parkiran
//   tanam   await tanam(nama, bentuk, letak): pohon dan semak yang sudah ada
//   jeda()  beri napas di antara langkah berat supaya layar tidak tersendat
// Sesudah mengubah daerah: node alat/ringan.mjs telyu (membuat siluetnya), lalu node alat/jalur.mjs telyu.
//
// Dari jauh yang tampak hanya siluet: satu mesh kecil hasil alat/ringan.mjs. Bentuk lengkapnya diambil waktu kamera
// mendekat dan dibuang lagi waktu sudah jauh.
import { diPelengkap } from './pelengkap.js';
import { baca } from '../perkakas/jaring.js';
export const DAERAH = [
  { nama: 'plaza', benih: -470520693, judul: 'Plaza dan sisi barat TULT', ambil: () => import('./plaza.js') },
  { nama: 'aula', benih: -790226678, judul: 'Convention Hall', ambil: () => import('./aula.js') },
  { nama: 'gku', benih: 1784075187, judul: 'GKU, asrama putri, dan parkir hutan', ambil: () => import('./gku.js') },
  { nama: 'danau', benih: -506642156, judul: 'Rektorat dan danau', ambil: () => import('./danau.js') },
  {
    nama: 'selatan',
    benih: -578487680,
    judul: 'Gerbang depan, bundaran, dan gedung selatan',
    ambil: () => import('./selatan/index.js'),
  },
  { nama: 'tengah', benih: -505796825, judul: 'Kampus tengah', ambil: () => import('./tengah.js') },
  { nama: 'timur', benih: -697033737, judul: 'Timur TULT', ambil: () => import('./timur.js') },
  { nama: 'barat', benih: 1290467713, judul: 'Jalan barat kampus', ambil: () => import('./barat.js') },
  {
    nama: 'elektro',
    benih: 912604377,
    judul: 'Lingkar Fakultas Elektro',
    ambil: () => import('./elektro/index.js'),
    siapkan: async (K, T) => (await import('./gsg/noda.js')).siapkanNoda(K, T), // gambar yang berat, dilukis dicicil
  },
  { nama: 'sukapura', benih: 1733902145, judul: 'Jl. Sukapura', ambil: () => import('./sukapura.js') },
];
const DEKAT = [150, 260],
  JAUH = [230, 420],
  DEPAN = 9,
  // meter (HP, komputer), meter, detik, detik. Komputer memorinya cukup: digantinya lebih jauh dan daerah yang baru
  // dilewati tidak dimuat ulang
  PALING_AWAL = 28;

// C = cicil() dari tampilan/grafis/panas.js: jeda() cuma berhenti kalau jatah waktu potongannya habis. siapkan(grup) menyusun
// shader dan mengunggah isinya selagi masih tersembunyi.
export async function buatDaerah({
  T,
  akar,
  bekal,
  pasang,
  siapkan = null,
  C,
  hp = false,
  rinci = false,
  siluet = true,
  naik = null,
  gagal = null,
}) {
  const grup = new T.Group(),
    jeda = C.jeda,
    L = [];
  grup.name = 'daerah';
  akar.add(grup);
  bekal.K.jeda = jeda;
  const lantai = isi => bekal.lantai(isi, jeda);
  // angka acaknya dipakai bersama, jadi daerah dibangun bergiliran dan masing-masing mulai dari benihnya sendiri:
  // letak pohonnya selalu sama dengan siluet dan peta jalurnya, tidak peduli daerah mana yang didatangi dulu
  let antre = Promise.resolve();
  const bangun = async d => {
    const M = await d.ambil(),
      g = await (antre = antre
        .catch(() => {})
        .then(async () => {
          await C.napas();
          bekal.K.benih(d.benih);
          C.tahap(d.nama + ': menyusun');
          await d.siapkan?.(bekal.K, T);
          return M.bangun({
            T,
            hp,
            jeda,
            ...bekal,
            lantai,
            tanam: async (nama, bentuk, L, ...r) => {
              await jeda();
              return bekal.tanam(
                nama,
                bentuk,
                L.filter(p => !diPelengkap(p[0], p[1])),
                ...r,
              );
            },
          });
        }));
    g.name = d.nama;
    return g;
  };
  if (rinci) {
    for (const d of DAERAH) {
      const g = await bangun(d);
      grup.add(g);
      await pasang(g);
    }
    return { grup, depan: DEPAN, ikut() {}, siap: async () => {} };
  }

  const bahan = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide });
  bahan.name = 'siluet';
  // noda, genteng, dan rumput samar supaya bentuk sederhana dari jauh tidak tampak seperti plastik
  if (bekal.gambar) {
    bahan.onBeforeCompile = s => {
      s.uniforms.tTanah = { value: bekal.gambar.tanah };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSl; varying vec3 vSn;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvSl = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vSn = normal;',
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D tTanah; varying vec3 vSl; varying vec3 vSn;',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
            {
              float dt = step( .35, abs( vSn.y ) );
              vec3 c = diffuseColor.rgb, a = texture2D( tTanah, vSl.xz / 23.0 ).rgb, b = texture2D( tTanah,
                vec2( vSl.z, - vSl.x ) / 71.0 ).rgb;
              float hj = smoothstep( .02, .25, ( c.g - max( c.r, c.b ) ) / max( c.g, .01 ) ) * dt,
                u = abs( vSn.x ) > abs( vSn.z ) ? vSl.z : vSl.x;
              float n = mix( texture2D( tTanah, vec2( u / 9.0, vSl.y / 46.0 ) ).b * .6 + b.g * .4, mix( a.g, a.r,
                hj ) * .55 + mix( b.g, b.r, hj ) * .45, dt );
              diffuseColor.rgb = c * mix( vec3( 1.0 ), mix( vec3( .52, .53, .54 ), vec3( 1.42, 1.38, 1.30 ), n ),
                mix( .45, 1.0, max( hj, dt * .6 ) ) );
            }`,
        );
    };
    bahan.customProgramCacheKey = () => 'siluet2';
  }
  const folderSiluet = typeof siluet === 'string' ? siluet : new URL('../data/siluet/', import.meta.url).href;
  if (siluet)
    await Promise.all(
      DAERAH.map(async d => {
        const S = await baca(T, new URL(d.nama + '.bin', folderSiluet).href),
          g = new T.Group();
        g.name = 'siluet-' + d.nama;
        for (const m of S.mesh) {
          const q = new T.Mesh(m.g, bahan);
          q.name = 'siluet';
          q.scale.setScalar(S.skala);
          q.position.set(...S.pusat);
          g.add(q);
          if (naik) for (const _ of naik.siluet(q)) await jeda();
        }
        if (S.pohon.length && bekal.papan) {
          const q = bekal.papan(S.pohon);
          g.add(q);
          bekal.catat?.(q);
        }
        grup.add(g);
        if (naik) for (const _ of naik.semua(g, akar)) await jeda();
        L.push({ d, S, g, isi: null, janji: null });
      }),
    );
  const jarakKe = (q, x, z) => {
    const [a, b, c, e] = q.S.kotak;
    return Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - e));
  };
  // siluetnya tetap tampil sampai semua isinya siap digambar. lama = detik yang paling lama dipakai satu daerah, dari
  // diminta sampai tampil: di perangkat lambat daerah berikutnya diminta lebih awal
  let lama = 0;
  const awalnya = () => Math.min(PALING_AWAL, Math.max(DEPAN, lama * 1.5 + 4));
  const muat = q =>
    (q.janji ||= ((q.sejak = performance.now()), bangun(q.d))
      .then(
        g =>
          (antre = antre
            .catch(() => {})
            .then(async () => {
              g.visible = false;
              grup.add(g);
              q.g.userData.baru = g;
              C.tahap(q.d.nama + ': memasang');
              const p = await pasang(g);
              q.lepas = p.lepas;
              C.tahap(q.d.nama + ': mengirim ke kartu grafis');
              await siapkan?.(g);
              await C.napas();
              C.tahap(q.d.nama + ': menampilkan');
              q.isi = { g, lepas: p.lepas };
              q.lepas = null;
              q.kali = 0;
              g.visible = true;
              q.g.visible = false;
              p.tampil();
              C.selesai();
              C.tahap(null);
              if (!C.terburu) lama = Math.max(lama, (performance.now() - q.sejak) / 1000);
            })),
      )
      .catch(e => {
        console.warn('daerah gagal dimuat:', q.d.nama, e);
        C.tahap(null);
        gagal?.(q.d.nama, e);
        const g = q.g.userData.baru;
        try {
          q.lepas?.();
        } catch {
          /* setengah terpasang */
        }
        if (g) {
          g.removeFromParent();
          g.traverse(m => {
            m.geometry?.dispose();
            m.isInstancedMesh && m.dispose();
          });
        }
        q.g.visible = true;
        q.g.userData.baru = q.isi = q.lepas = q.janji = null;
        q.gagal = performance.now();
        q.kali = (q.kali || 0) + 1;
      }));
  const buang = q => {
    q.g.visible = true;
    q.isi.lepas();
    q.isi.g.removeFromParent();
    q.isi.g.traverse(m => {
      m.geometry?.dispose();
      m.isInstancedMesh && m.dispose();
      if (/^(tulisan|tulisandaerah|mobil_bayangan)$/.test(m.name))
        m.material.map?.dispose(); /* dua gambar ini dibuat baru tiap daerahnya dimuat; bahan yang lain dipakai bersama, jadi tetap */
    });
    q.g.userData.baru = q.isi = q.janji = null;
  };
  // x, z di koordinat denah. Yang dilihat bukan cuma letak kamera, juga letaknya beberapa detik lagi (awalnya())
  // kalau lajunya tetap: naik mobil, daerah di depan mulai dimuat lebih awal
  let hitung = 0,
    lalu = null;
  const laju = [0, 0];
  const ikut = (x, z, tuju = null) => {
    // tuju = [[x, z], ...] yang sebentar lagi didatangi, kalau rutenya sudah diketahui
    if (hitung++ % 12) return;
    const w = performance.now(),
      dt = lalu && (w - lalu[2]) / 1000;
    if (dt > 0.02) {
      const a = (x - lalu[0]) / dt,
        c = (z - lalu[1]) / dt,
        k = Math.min(1, dt * 2),
        wajar = Math.hypot(a, c) < 60 && dt < 2;
      laju[0] = wajar ? laju[0] + (a - laju[0]) * k : 0;
      laju[1] = wajar ? laju[1] + (c - laju[1]) * k : 0;
    }
    if (!lalu || dt > 0.02) lalu = [x, z, w];
    const D = awalnya(),
      jauh = Math.hypot(...laju) * D,
      k = jauh > 40 ? Math.min(1, (220 * D) / DEPAN / jauh) * D : 0,
      T = tuju || (k ? [0.5, 1].map(f => [x + laju[0] * k * f, z + laju[1] * k * f]) : []),
      ingin = [];
    for (const q of L) {
      let d = jarakKe(q, x, z);
      for (const t of T) d = Math.min(d, jarakKe(q, ...t) + 60);
      if (d < DEKAT[+!hp]) {
        if (!q.janji && !(w - q.gagal < Math.min(60e3, 5000 * 2 ** (q.kali - 1)))) ingin.push([d, q]);
      } else if (d > JAUH[+!hp] && q.isi) buang(q);
    }
    if (ingin.length) ingin.sort((a, b) => a[0] - b[0]).forEach(([, q]) => muat(q)); // yang terdekat dulu
  };
  // radius 60 m = yang pasti terlihat dekat; DEKAT = semua yang toh akan dimuat ikut() begitu mulai jalan
  const siap = (x, z, radius = 60) =>
    Promise.all(
      L.map(q => [jarakKe(q, x, z), q])
        .filter(([d]) => d < radius)
        .sort((a, b) => a[0] - b[0])
        .map(([, q]) => muat(q)),
    ); // yang terdekat dulu
  return {
    grup,
    ikut,
    siap,
    get depan() {
      return awalnya();
    },
    get dimuat() {
      return L.filter(q => q.isi).map(q => q.d.nama);
    },
  };
}
