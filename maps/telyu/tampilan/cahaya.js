// Langit, matahari, udara, bayangan, dan pengolahan akhir (pagi kemarau berkabut tipis, matahari di timur laut).
// Warnanya dicocokkan dengan rekaman drone dan kamera mobil di kampus: langit abu sejuk yang memutih ke arah
// matahari, teduh tetap hangat, kejauhan pelan-pelan larut di udara.
// Arah dunia: -Z barat, +Z timur, +X utara, -X selatan, Y ke atas.
// Gambar langit: data/langit/awan-*.webp dari "Sunflowers (Pure Sky)" (Sergej Majboroda, Jarod Guest, Poly Haven, CC0), disiapkan alat/langit/langit.py.
// Mataharinya diputar tepat ke arah cahaya map, lalu ditutup kabut kemarau (gfLangitKemarau, inti.js). Cahaya, udara,
// dan pantulan membaca gambar yang sama.
//   const L = await cahaya(T, { scene, renderer, akar, mutu, hp });   // sebelum modul lain digambar pertama kali
//   L.ikut(camera, dt, J);        // tiap bingkai: bayangan dan pajanan (J = hasil jarak(), boleh kosong)
//   L.gambar(scene, camera);      // menggantikan renderer.render(): sekalian teduh, pendar, sinar, dan nada warna
//   L.segarkan();                 // sesudah benda diam berpindah
//   kaya: true = cahaya ruang (Tinggi dan Ultra di laptop). polos: true = kaca dan kota sederhana
//   permainan: true = cahaya ruang dibuka sedikit demi sedikit, dan HP yang memilih Tinggi tidak membayar bayangan awan
//   gerak: true menambah peta bayangan untuk benda bergerak (tampilan/grafis/gerak.js), dipakai lewat L.gerak
// Bagian dalamnya ada di folder tampilan/grafis/.
import { SURYA, KUNCI, PUSAT, siapkan, bersama, GLSL_LANGIT, keadaan } from './grafis/inti.js';
import { bayang } from './grafis/bayang.js';
import { gerak as pasangGerak } from './grafis/gerak.js';
import { pasca } from './grafis/pasca.js';
import { rumput } from './grafis/rumput.js';
import { air } from './grafis/air.js';
import { dalam, siapDalam } from './grafis/dalam.js';
import { ruang as muatRuang } from './panggang/ruang.js';
import { tinggiLereng } from '../perkakas/lereng.js';
export { SURYA };
export const SKALA = { matahari: 5.3, langit: 1.15 }; // terang matahari dan cahaya langit; perbandingannya menentukan sedalam apa teduhnya

// di dalam masjid kamera membuka pajanannya sekian kali lebih banyak. Mata di pasca.js masih menambah sampai 2,1 kali,
// jadi kalau angka ini besar ruangannya lebih terang daripada halaman
const BUKA = 2;
const halus = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// terang langit (linear) per arah, rumus yang sama dengan gfHambur di inti.js, dipakai peta pantul gedung; bagian bawah = pantulan tanah
export function langit(x, y, z, o = [0, 0, 0]) {
  const h = Math.max(1e-4, Math.hypot(x, z)),
    m = ((x * SURYA[0] + z * SURYA[2]) / h + 1) / 2,
    s = Math.max(0, x * PUSAT[0] + y * PUSAT[1] + z * PUSAT[2]),
    t = halus(0.02, 0.55, y),
    n = halus(-0.01, 0.09, y),
    k = 0.8 + 0.3 * n,
    g = 0.3 * s ** 5 + 0.55 * s ** 22;
  for (let i = 0; i < 3; i++) {
    const a = [0.92, 0.885, 0.83][i],
      b = [0.46, 0.52, 0.6][i],
      c = b + ([0.56, 0.64, 0.74][i] - b) * n;
    o[i] = c + ((a + ([0.85, 0.855, 0.84][i] - a) * t) * k - c) * m * m + [1, 0.95, 0.86][i] * g;
  }
  if (y < 0) {
    const r = [0.225, 0.205, 0.178],
      j = halus(0, 0.12, -y);
    for (let i = 0; i < 3; i++) o[i] = o[i] * 0.62 * (1 - j) + r[i] * (0.86 + 0.28 * m) * j;
  }
  return o;
}

export async function cahaya(
  T,
  { scene, renderer: r, akar = scene, mutu, hp = false, gerak = false, kaya = false, polos = false, permainan = false },
) {
  const muatLangit = f => new T.TextureLoader().loadAsync(new URL('../data/langit/' + f, import.meta.url).href),
    sky = await muatLangit('awan-2k.webp');
  sky.colorSpace = T.SRGBColorSpace;
  sky.wrapS = T.RepeatWrapping;
  sky.minFilter = T.LinearMipmapLinearFilter;
  sky.generateMipmaps = true;
  // cahaya ruang: diunduh bersamaan dengan yang lain, ditunggu pakai() di tampilan/panggang/pakai.js
  let mulaiRuang = null;
  const tunda = permainan ? new Promise(f => (mulaiRuang = f)) : null, // game: baru diunduh waktu map.perkaya() dipanggil
    Ru = kaya ? muatRuang(T, { cicil: permainan, tunda }) : null;
  siapkan(T, sky, {
    ruang: Ru,
    dalam: Ru && !permainan ? siapDalam(T) : '',
    gerak: gerak ? mutu.gerak || 1024 : 0,
    hemat: !!mutu.irit,
    hp,
    awan: !mutu.irit && !(permainan && hp),
    enteng: !!mutu.enteng,
  });
  keadaan.hemat = !!mutu.irit || polos; // kaca dan kota ikut sederhana kalau rincian gedungnya dimatikan
  keadaan.hp = hp;
  keadaan.enteng = !!mutu.enteng;
  bersama.gfWaktu.value[3] = mutu.rinciDekat ?? 1;
  r.toneMapping = T.CustomToneMapping;
  r.toneMappingExposure = 1;
  scene.fog = new T.FogExp2(0xffffff, 0.0004); // angkanya tidak dipakai, cuma menyalakan udara di shader (inti.js)

  // ---------- kubah langit: fotonya diberi rentang terang penuh dan piringan matahari
  const kubah = env => {
    const m = new T.Mesh(
      new T.SphereGeometry(1, 48, 32),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        depthTest: !env,
        fog: false,
        uniforms: {
          gfTajam: { value: sky },
          gfPotong: { value: 0 },
          gfLangit: { value: sky },
          gfUdara: bersama.gfUdara,
          gfWaktu: bersama.gfWaktu,
          gfDerau: T.ShaderLib.physical.uniforms.gfDerau,
        },
        vertexShader: `varying vec3 vA; void main() { vA = position; ${
          env
            ? `
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position * 50.0, 1.0 );`
            : `
          gl_Position = ( projectionMatrix * vec4( mat3( modelViewMatrix ) * position, 0.0 ) );
          gl_Position.z = gl_Position.w * .9999999;`
        } }`,
        fragmentShader: `${GLSL_LANGIT} varying vec3 vA;
          uniform sampler2D gfTajam, gfDerau;
          uniform float gfPotong;
          void main() {
            vec3 d = normalize( vA );
            vec3 c, d0 = vec3( d.x, max( d.y, .012 ), d.z ); ${
              env
                ? `
              vec3 c1 = gfBukaLangit( textureLod( gfLangit, vec2( atan( d0.z, d0.x ) * .15915494 + .5, asin( d0.y ) * .31830989 + .5 ), 0.0 ).rgb );
              c = mix( gfLangitKemarau( d0, c1 ), gfLangitCerah( d0, c1 ), .45 );`
                : `
              float a0 = atan( d0.z, d0.x ) * .15915494 + .5, e0 = asin( d0.y );
              c = gfBukaLangit( textureLod( gfTajam, vec2( a0, mix( e0 * .31830989 + .5,
                ( e0 * 57.29578 + 4.0 ) / 94.0, gfPotong ) ), 0.0 ).rgb );` +
                  (mutu.irit
                    ? ''
                    : `
                  {
                    /* warna di webp disimpan per petak: warnanya dilembutkan 9 cuplikan,
                      tepi awan dirobek derau halus */ vec2 q = vec2( a0, e0 * .31830989 + .5 ),
                      n = ( textureLod( gfDerau, q * vec2( 34.0, 17.0 ), 0.0 ).xy + textureLod( gfDerau,
                      q.yx * vec2( 41.0, 83.0 ), 0.0 ).xy - 1.0 );
                    vec3 b = vec3( 0.0 );
                    for ( int i = 0; i < 9; i ++ ) {
                      float t = float( i ) * 2.4, j = sqrt( float( i ) / 8.0 ) * .0021;
                      b += textureLod( gfLangit, q + n * .0022 + vec2( cos( t ), 2.0 * sin( t ) ) * j, 0.0 ).rgb;
                    }
                    b = gfBukaLangit( b / 9.0 );
                    vec3 w = vec3( .2126, .7152, .0722 );
                    c = b * mix( 1.0, dot( c, w ) / max( dot( b, w ), .01 ), .7 );
                    c.r *= 1.0 + .22 * ( textureLod( gfDerau, q * vec2( 90.0, 60.0 ),
                      0.0 ).b * .5 + textureLod( gfDerau, q * vec2( 24.0, 16.0 ), 0.0 ).b * .5 - .5 );
                  }`)
            } float s = gfSinar( d );
            c = ${env ? 'c' : 'gfLangitCerah( d0, c )'} + vec3( 1.0, .90, .74 ) * ( .5 * pow( s, 260.0 ) + 2.0 * pow( s, 1400.0 ) );
            ${
              env
                ? '' +
                  (kaya
                    ? `
  c *= vec3( 1.06, 1.0, .90 );
  /* di foto kampus teduhnya hampir netral,
    sedikit hangat. Sama dengan alat/cahaya/langit.bin: diubah = ulangi alat/cahaya.mjs */`
                    : `
  c *= vec3( 1.075, 1.0, .875 );
  /* teduhnya hangat: sebagian cahayanya pantulan paving, tanah, dan debu */`) +
                  `
  c = mix( c, vec3( .225, .205, .178 ), smoothstep( .01, - .10, d.y ) );`
                : `
  c += vec3( 1.0, .92, .78 ) * 9.0 * smoothstep( .99985, .99997, s );
  c = mix( gfWarnaUdara( d, 9.0 ), c, smoothstep( - .005, .03, d.y ) );`
            }
            ${
              env
                ? ''
                : `{ // gunung di sekeliling cekungan Bandung, samar di balik udara: lebih tinggi di selatan, lebih rendah di utara
          float a = atan( d.z, d.x ), h = .030 + .034 * smoothstep( -.2, .9, - d.x ) + .012 * smoothstep( .3, 1.0,
            d.x ), g = h * ( .52 + .30 * sin( a * 3.0 + 1.1 ) * sin( a * 5.0 + .4 ) + .16 * sin( a * 11.0
              + 2.0 * sin( a * 4.0 ) ) + .06 * sin( a * 37.0 + 3.0 * sin( a * 9.0 ) )
              + .02 * sin( a * 131.0 ) ), g2 = h * .62 * ( .5 + .34 * sin( a * 4.0 + 2.6 ) + .18 * sin( a * 13.0
              + .8 ) + .05 * sin( a * 53.0 ) );
          vec3 u = gfWarnaUdara( d, 9.0 );
          c = mix( c, u * vec3( .80, .84, .90 ), .42 * smoothstep( -.004, .026, d.y ) * smoothstep( .0007, - .0007,
            d.y - g ) );
          c = mix( c, u * vec3( .74, .79, .86 ), .42 * smoothstep( -.004, .022, d.y ) * smoothstep( .0007, - .0007,
            d.y - g2 ) );
        }`
            }
            gl_FragColor = vec4( c, 1.0 );
#include <tonemapping_fragment>
#include <colorspace_fragment>
          }`,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 5;
    m.name = 'langit';
    m.castShadow = m.receiveShadow = false;
    m.raycast = () => {};
    return m;
  };
  scene.background = null;
  const langitnya = kubah(false);
  scene.add(langitnya);
  // awan yang tajam menyusul sesudah gambar pertama, hanya untuk langit yang terlihat
  let susul = hp || !mutu.pasca;
  const tajamkan = async () => {
    susul = true;
    await new Promise(f => setTimeout(f, 3500));
    try {
      const t = await muatLangit('awan-6k.webp');
      t.colorSpace = T.SRGBColorSpace;
      t.generateMipmaps = false;
      t.minFilter = T.LinearFilter;
      t.wrapS = T.RepeatWrapping;
      r.initTexture(t);
      langitnya.material.uniforms.gfTajam.value = t;
      langitnya.material.uniforms.gfPotong.value = 1;
    } catch (e) {
      console.warn('langit tajam gagal dimuat, memakai yang kecil:', e);
    }
  };
  const pm = new T.PMREMGenerator(r),
    ruang = new T.Scene();
  ruang.add(kubah(true));
  const env = pm.fromScene(ruang, 0, 1, 100).texture;
  pm.dispose();
  scene.environment = env;
  scene.environmentIntensity = SKALA.langit;

  const B = bayang(T, { renderer: r, akar, arah: KUNCI, tingkat: mutu.bayang, hemat: mutu.irit?.bayang });
  B.pasang(scene, 0xfff7ec, SKALA.matahari);
  const Gr = gerak
    ? pasangGerak(T, { renderer: r, arah: KUNCI, dalam: B.dalam, ukuran: mutu.gerak || 1024, sel: mutu.irit?.selGerak })
    : null;
  const bisa = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'),
    buat = q => (q?.pasca && bisa ? pasca(T, { renderer: r, mutu: q }) : null);
  const PERAS = { msaa: 0, teduh: 0, teduhIris: 1, teduhLangkah: 1, sentuh: false, tajam: 0, berkas: false };
  let P = buat(mutu),
    ringkas = false;

  const G = mutu.rumput
    ? rumput(T, { renderer: r, scene, akar, jumlah: mutu.rumput, jauh: mutu.jauhRumput, sembunyi: [langitnya] })
    : null;
  const A = air(T, { renderer: r, scene, besar: mutu.cermin, sembunyi: () => [G?.mesh, akar.getObjectByName('kota')] });

  // bagian dalam masjid, hanya kalau cahaya ruangnya juga dipakai (Tinggi dan Ultra di komputer). Game tidak masuk ke sana
  const Dl =
    Ru && !permainan
      ? dalam(T, {
          renderer: r,
          scene,
          akar,
          besar: mutu.cermin,
          sembunyi: () => [G?.mesh, akar.getObjectByName('kota')],
        })
      : null;

  // pajanan otomatis: makin banyak langit (dan makin ke matahari) makin gelap lahannya, seperti kamera drone di
  // rekaman. Dari ketinggian langitnya lebih luas, jadi turun lagi; tanpa pasca tidak ada mata, turunnya lebih banyak
  const vd = new T.Vector3();
  let pj = 1,
    awal = true;
  function ikut(cam, dt = 0, J = null) {
    if (!susul) tajamkan();
    const tanah = tinggiLereng(cam.position.x - akar.position.x, cam.position.z - akar.position.z);
    bersama.gfUdara.value[3] = tanah; // kabut rendah dan pajanan dihitung dari tanah di bawah kamera
    bersama.gfWaktu.value[0] = (performance.now() / 1000) % 4000;
    B.ikut(cam, J);
    Gr?.ikut();
    G?.ikut(cam);
    for (const [m, j] of keadaan.dekat) {
      const b = m.boundingSphere,
        p = cam.position,
        lihat = m.visible;
      m.visible =
        !b ||
        Math.hypot(
          p.x - b.center.x - m.matrixWorld.elements[12],
          p.y * 1.6,
          p.z - b.center.z - m.matrixWorld.elements[14],
        ) <
          b.radius + j;
      if (m.castShadow && m.visible !== lihat) B.lupakan();
    }
    if (G && cam.position.y > 13) G.mesh.visible = false;
    /* dari udara helainya lebih kecil dari satu piksel dan cuma jadi bintik kuning; rumpunnya digambar bahan tanah (nyata.js) */ A.ikut(
      cam,
      J,
    );
    Dl?.ikut(cam, J);
    cam.getWorldDirection(vd);
    const h = Math.max(1e-4, Math.hypot(vd.x, vd.z)),
      brt = halus(0.1, 0.95, (vd.x * SURYA[0] + vd.z * SURYA[2]) / h),
      lgt = halus(-0.62, -0.05, vd.y);
    const setinggi = cam.position.y - tanah;
    const didalam = Dl?.terang(cam) || 0;
    if (P) {
      const aula = Dl?.aula(cam) || 0;
      P.atur.y = 0.07 + 0.02 * didalam + 0.3 * aula; // jendela yang terang memendar tipis di lensa
      // pajanan ruang dibatalkan untuk yang di luar; di aula tidak, karena aulanya sendiri di luar kotak ruang salat
      const luar = Math.max(0, didalam - 0.42 * aula);
      P.luar(Math.min(1, 1.5 * luar), luar && Dl.sumbu(cam));
    }
    const tuju =
      (1 + BUKA * didalam) *
      (P
        ? 1.3 -
          lgt *
            (0.12 +
              0.03 * brt +
              0.05 *
                halus(
                  12,
                  45,
                  setinggi,
                )) /* foto drone yang melawan matahari tetap terang lahannya, langitnya yang memutih */
        : 1.3 - lgt * (0.14 + 0.16 * brt + 0.24 * halus(12, 45, setinggi)));
    pj = awal || !dt ? tuju : pj + (tuju - pj) * (1 - Math.exp(-dt * (didalam ? 1.3 : 2.2))); // masuk ruang: pelan, supaya tidak terasa melonjak
    awal = false;
    r.toneMappingExposure = pj;
    return pj;
  }
  const gambar = (adegan, kamera, opsi) =>
    P
      ? P.gambar(adegan, kamera, pj, bersama.gfWaktu.value[0], opsi)
      : (r.setRenderTarget(null), r.render(adegan, kamera));
  // gambar tambahan (pantulan, spion) ke target rt. Tanpa pasca, bahan di layar memakai nada warna dan sRGB sedangkan
  // target biasa linear, jadi tiap shader
  // harus disusun dua kali. Di sini targetnya memakai shader layar yang sama, dan nada warnanya dilewati: hasilnya tetap linear
  const senada = (rt, f) => {
    if (P) return f();
    const pajan = r.toneMappingExposure,
      w = rt.texture.colorSpace,
      nada = r.toneMapping;
    rt.isXRRenderTarget = true;
    rt.texture.colorSpace = r.outputColorSpace;
    r.toneMapping = T.CustomToneMapping;
    r.toneMappingExposure = -1;
    try {
      f();
    } finally {
      rt.isXRRenderTarget = false;
      rt.texture.colorSpace = w;
      r.toneMapping = nada;
      r.toneMappingExposure = pajan;
    }
  };
  return {
    matahari: B.lampu[0],
    ruang: Ru,
    mulaiRuang,
    senada,
    ikut,
    gambar,
    segarkan() {
      B.segarkan();
      G?.segarkan();
    },
    rumput: G,
    air: A,
    dalam: Dl,
    sky,
    env,
    langit: langitnya,
    get pasca() {
      return P;
    },
    // turun ke ringan di tengah jalan: pengolahannya diperas, bukan dibuang. Tanpa kanvas linear semua bahan harus
    // disusun ulang sekaligus, dan gambarnya membeku berdetik-detik
    get ringkas() {
      return ringkas;
    },
    hemat() {
      if (!P) return false;
      const s = P.skala;
      P.buang();
      P = pasca(T, { renderer: r, mutu: PERAS });
      P.skala = s;
      ringkas = true;
      A.matikan();
      Dl?.matikan();
      return true;
    },
    olah(q) {
      P?.buang();
      P = buat(q);
      ringkas = false;
      return !!P;
    } /* pengolahan akhir diganti ke tingkat mutu lain */,
    bayang: B,
    gerak: Gr,
    jauh: 3200,
    buang() {
      B.buang();
      Gr?.buang();
      P?.buang();
      G?.buang();
      A.buang();
      Dl?.buang();
    },
  };
}
