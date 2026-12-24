// Langit, matahari, udara, bayangan, dan pengolahan akhir (pagi cerah berawan tipis, matahari rendah di timur laut).
// Arah dunia: -Z barat, +Z timur, +X utara, -X selatan, Y ke atas.
// Gambar langit: tult/langit.jpg, dibuat dari rekaman drone sendiri di atas TULT, 23 Juli 2026 pukul 06:35: 26 gambar disambung
// keliling, gedung dan gunungnya dibuang, lalu warna dan awannya diteruskan sampai ke atas kepala. Letak matahari sesuai aslinya.
//   const L = await cahaya(T, { scene, renderer, akar, mutu, hp });   // sebelum modul lain digambar pertama kali
//   L.ikut(camera, dt, J);        // tiap bingkai: bayangan dan pajanan (J = hasil jarak(), boleh kosong)
//   L.gambar(scene, camera);      // menggantikan renderer.render(): sekalian teduh, pendar, sinar, dan nada warna
//   L.segarkan();                 // sesudah benda diam berpindah
// Bagian dalamnya ada di folder grafis/.
import { SURYA, KUNCI, PUSAT, siapkan, bersama, GLSL_LANGIT } from './grafis/inti.js';
import { bayang } from './grafis/bayang.js';
import { pasca } from './grafis/pasca.js';
import { rumput } from './grafis/rumput.js';
import { air } from './grafis/air.js';
export { SURYA };
export const SKALA = { matahari: 7.2, langit: 1.0 }; // terang matahari dan cahaya langit; perbandingannya menentukan sedalam apa teduhnya

const halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// terang langit (linear) per arah menurut rumus, dipakai peta pantul gedung; bagian bawah = pantulan tanah
export function langit(x, y, z, o = [0, 0, 0]) {
  const h = Math.max(1e-4, Math.hypot(x, z)), k = ((x * SURYA[0] + z * SURYA[2]) / h + 1) / 2, a = Math.acos(Math.max(-1, Math.min(1, x * PUSAT[0] + y * PUSAT[1] + z * PUSAT[2]))) * 57.2958;
  const up = Math.max(0, y), t = halus(0, .75, up), s = halus(.1, .95, k), g1 = 2.5 * Math.exp(-((a / 24) ** 2)), g2 = .95 * Math.exp(-((a / 62) ** 2));
  const T0 = [.52, .62, .78], B0 = [1.12, .99, .80], Z0 = [.70, .85, 1.04];
  for (let i = 0; i < 3; i++) { const c = T0[i] + (B0[i] - T0[i]) * s; o[i] = c + (Z0[i] - c) * t + g1 * [1, .86, .62][i] + g2 * [1, .91, .75][i]; }
  if (y < 0) { const r = [.262, .236, .206], j = halus(0, .12, -y); for (let i = 0; i < 3; i++) o[i] = (o[i] * .62) * (1 - j) + r[i] * (.86 + .28 * s) * j; }
  return o;
}

export async function cahaya(T, { scene, renderer: r, akar = scene, mutu, hp = false }) {
  const sky = await new T.TextureLoader().loadAsync(new URL('./langit.jpg', import.meta.url).href);
  sky.colorSpace = T.SRGBColorSpace; sky.wrapS = T.RepeatWrapping; sky.minFilter = T.LinearMipmapLinearFilter; sky.generateMipmaps = true;
  siapkan(T, sky); bersama.gfWaktu.value[3] = mutu.rinciDekat ?? 1; r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1;
  scene.fog = new T.FogExp2(0xffffff, .0004); // angkanya tidak dipakai, cuma menyalakan udara di shader (inti.js)

  // ---------- kubah langit: gambar dari rekaman, diberi rentang terang penuh dan piringan matahari
  const kubah = env => { const m = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: !env, fog: false, uniforms: { gfLangit: { value: sky }, gfUdara: bersama.gfUdara, gfWaktu: bersama.gfWaktu, gfDerau: T.ShaderLib.physical.uniforms.gfDerau },
    vertexShader: `varying vec3 vA; void main() { vA = position; ${env ? 'gl_Position = projectionMatrix * modelViewMatrix * vec4( position * 50.0, 1.0 );' : 'gl_Position = ( projectionMatrix * vec4( mat3( modelViewMatrix ) * position, 0.0 ) ); gl_Position.z = gl_Position.w * .9999999;'} }`,
    fragmentShader: `${GLSL_LANGIT} varying vec3 vA; uniform vec4 gfWaktu; uniform sampler2D gfDerau; void main() { vec3 d = normalize( vA ); vec3 c, d0 = vec3( d.x, max( d.y, .012 ), d.z ); ${env ? 'c = gfAmbilLangit( d0, 0.0 );' : 'float h = 1.0 + 2.6 * smoothstep( .02, .25, d.y ); vec3 kn = normalize( vec3( - d.z, 0.0, d.x ) ) * .011 * h, at = vec3( 0.0, .008 * h, 0.0 ); c = ( gfAmbilLangit( d0, h ) * 2.0 + gfAmbilLangit( normalize( d0 + kn + at * .4 ), h ) + gfAmbilLangit( normalize( d0 - kn - at * .4 ), h ) + gfAmbilLangit( normalize( d0 + at - kn * .4 ), h ) + gfAmbilLangit( normalize( d0 - at + kn * .4 ), h ) ) / 6.0; /* gambarnya kecil, jadi kotak-kotaknya dihaluskan */'} float s = gfSinar( d );
	float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ), c, ${env ? '.72' : '1.22'} ) * vec3( ${env ? '1.0, .985, .985' : '.92, .97, 1.06'} );
	c += vec3( 1.0, .78, .48 ) * ( .16 * pow( s, 8.0 ) + .7 * pow( s, 90.0 ) + 3.0 * pow( s, 900.0 ) );
	${env ? 'c = mix( c, vec3( .235, .215, .17 ), smoothstep( .01, - .10, d.y ) );' : 'c += vec3( 1.0, .86, .62 ) * 26.0 * smoothstep( .99987, .99996, s ); c = mix( gfWarnaUdara( d ), c, smoothstep( - .005, .10, d.y ) );'}
	${env ? '' : `{ // awan tipis berserat di atas gambar, supaya langit tetap tajam waktu dilihat dekat; melayang pelan
		vec2 p = d.xz / ( max( d.y, 0.0 ) + .20 ) * .030 + gfWaktu.x * .00006; p = mat2( .83, .56, -.56, .83 ) * p; vec2 w = vec2( texture2D( gfDerau, p * .9 ).z, texture2D( gfDerau, p.yx * .9 + .4 ).z ) - .5, q = vec2( p.x * .62, p.y * 1.5 ) + w * .11;
		float a = texture2D( gfDerau, q ).z * .52 + texture2D( gfDerau, q * 2.7 + .31 ).z * .27 + texture2D( gfDerau, q * 7.3 + .77 ).z * .21, t = smoothstep( .37, .68, a + ( texture2D( gfDerau, p * .35 + .5 ).z - .5 ) * .5 ); t = t * smoothstep( .02, .16, d.y );
		float l2 = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( c, mix( vec3( l2 * 1.22 + .10 ) * vec3( 1.0, .985, .965 ), vec3( 1.0, .84, .62 ) * ( l2 * 1.25 + .25 ), clamp( pow( s, 6.0 ), 0.0, 1.0 ) ), t * .68 ); }
	{ // gunung di sekeliling cekungan Bandung, samar di balik udara: lebih tinggi di selatan, lebih rendah di utara
		float a = atan( d.z, d.x ), h = .030 + .034 * smoothstep( -.2, .9, - d.x ) + .012 * smoothstep( .3, 1.0, d.x ), g = h * ( .52 + .30 * sin( a * 3.0 + 1.1 ) * sin( a * 5.0 + .4 ) + .16 * sin( a * 11.0 + 2.0 * sin( a * 4.0 ) ) + .06 * sin( a * 37.0 + 3.0 * sin( a * 9.0 ) ) + .02 * sin( a * 131.0 ) ), g2 = h * .62 * ( .5 + .34 * sin( a * 4.0 + 2.6 ) + .18 * sin( a * 13.0 + .8 ) + .05 * sin( a * 53.0 ) );
		vec3 u = gfWarnaUdara( d ); c = mix( c, u * vec3( .80, .86, .95 ), .62 * smoothstep( .0007, - .0007, d.y - g ) ); c = mix( c, u * vec3( .70, .77, .85 ), .55 * smoothstep( .0007, - .0007, d.y - g2 ) ); }`}
	gl_FragColor = vec4( c, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	}` })); m.frustumCulled = false; m.renderOrder = 5; m.name = 'langit'; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; return m; };
  scene.background = null; const langitnya = kubah(false); scene.add(langitnya);
  const pm = new T.PMREMGenerator(r), ruang = new T.Scene(); ruang.add(kubah(true)); const env = pm.fromScene(ruang, 0, 1, 100).texture; pm.dispose();
  scene.environment = env; scene.environmentIntensity = SKALA.langit;

  const B = bayang(T, { renderer: r, akar, arah: KUNCI, tingkat: mutu.bayang }); B.pasang(scene, 0xffdcb4, SKALA.matahari);
  let P = mutu.pasca && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float')) ? pasca(T, { renderer: r, mutu }) : null;

  const G = mutu.rumput ? rumput(T, { renderer: r, scene, akar, jumlah: mutu.rumput, jauh: mutu.jauhRumput, sembunyi: [langitnya] }) : null;
  const A = air(T, { renderer: r, scene, besar: mutu.cermin, sembunyi: () => [G?.mesh, akar.getObjectByName('kota')] });

  // pajanan otomatis: makin banyak langit (dan makin ke matahari) makin gelap lahannya, seperti kamera drone di rekaman
  const vd = new T.Vector3(); let pj = 1, awal = true;
  function ikut(cam, dt = 0, J = null) {
    bersama.gfWaktu.value[0] = performance.now() / 1000 % 4000; B.ikut(cam, J); G?.ikut(cam); A.ikut(cam, J);
    cam.getWorldDirection(vd); const h = Math.max(1e-4, Math.hypot(vd.x, vd.z)), brt = halus(.1, .95, (vd.x * SURYA[0] + vd.z * SURYA[2]) / h), lgt = halus(-.62, -.05, vd.y);
    const tuju = 1.26 - lgt * (.08 + .24 * brt); pj = awal || !dt ? tuju : pj + (tuju - pj) * (1 - Math.exp(-dt * 2.2)); awal = false; r.toneMappingExposure = pj; return pj;
  }
  const gambar = (adegan, kamera) => P ? P.gambar(adegan, kamera, pj, bersama.gfWaktu.value[0]) : (r.setRenderTarget(null), r.render(adegan, kamera));
  return { matahari: B.lampu[0], ikut, gambar, segarkan() { B.segarkan(); G?.segarkan(); }, rumput: G, air: A, sky, env, langit: langitnya, get pasca() { return P; }, hemat() { if (!P) return false; P.buang(); P = null; A.matikan(); return true; }, bayang: B, jauh: 3200, buang() { B.buang(); P?.buang(); G?.buang(); A.buang(); } };
}
