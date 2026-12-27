// Rumput sungguhan di sekitar kamera. Letaknya tidak didata: lantai di sekitar kamera difoto dari atas ke satu gambar kecil
// (warna asli dan tinggi), lalu rumpun hanya tumbuh di tempat yang gambarnya hijau, dengan warna tanah di bawahnya.
//   const R = rumput(T, { renderer, scene, akar, jumlah, jauh, sembunyi });   R.ikut(kamera);  R.segarkan();
// Rumpunnya selalu itu-itu juga: yang tertinggal di belakang kamera dipindah ke depan, di tempat yang tetap di dunia.
import { bersama } from './inti.js';
const LANTAI = /^(lahan|lahandekat|soil|lawn|rumput|dataran|kebun|asphalt|road|herring|block|red|conc|walk|plaza|green|paint|yellow|kanstin|curb|air|granit)$/, ATAS = 1.3, DALAM = 3;
export function rumput(T, { renderer: r, scene, akar, jumlah, jauh, sembunyi = [] }) {
  const L = 2 * (jauh + 9), N = 512, dt = new T.DepthTexture(N, N, T.UnsignedIntType); dt.minFilter = dt.magFilter = T.NearestFilter;
  const rt = new T.WebGLRenderTarget(N, N, { type: T.HalfFloatType, depthTexture: dt, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }), kam = new T.OrthographicCamera(-L / 2, L / 2, L / 2, -L / 2, 0, DALAM); kam.up.set(0, 0, -1);
  const U = { gfPeta: { value: rt.texture }, gfTinggi: { value: dt }, gfKotak: { value: new T.Vector4(0, 0, 1 / L, 0) }, gfKam: { value: new T.Vector3() }, gfAsal: { value: akar.position } };
  // satu rumpun = lima helai, tiap helai tiga ruas yang melengkung ke luar
  let sd = 9; const q = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, P = [], I = [];
  for (let h = 0; h < 5; h++) { const a = q() * 6.283, j = Math.sqrt(q()) * .15, x = Math.cos(a) * j, z = Math.sin(a) * j, b = a + (q() - .5) * 2.2, t = .55 + .6 * q(), l = .25 + .6 * q(), o = P.length / 4; for (const [s, k] of [[0, -1], [0, 1], [.45, -1], [.45, 1], [.78, -.7], [.78, .7], [1, 0]]) P.push(x + Math.cos(b) * l * t * s * s, s * t, z + Math.sin(b) * l * t * s * s, k); for (const v of [[0, 1, 2], [1, 3, 2], [2, 3, 4], [3, 5, 4], [4, 5, 6]]) I.push(...v.map(w => w + o)); }
  const g = new T.InstancedBufferGeometry(), A = new T.InterleavedBuffer(new Float32Array(P), 4); g.setAttribute('position', new T.InterleavedBufferAttribute(A, 3, 0)); g.setAttribute('gfSisi', new T.InterleavedBufferAttribute(A, 1, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(P.length / 4 * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  const S = new Float32Array(jumlah * 4), petak = [Math.min(7, jauh * .3), jauh * .38, jauh]; for (let i = 0; i < jumlah; i++) S.set([q(), q(), q(), petak[i % 3]], i * 4); g.setAttribute('gfAcak', new T.InstancedBufferAttribute(S, 4)); g.instanceCount = jumlah;
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 }); m.name = 'rumputgf'; m.defines = { ...m.defines, GF_DAUN: '' };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { gfWaktuR: bersama.gfWaktu });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 gfAcak; attribute float gfSisi; uniform sampler2D gfPeta; uniform highp sampler2D gfTinggi; uniform vec4 gfKotak, gfWaktuR; uniform vec3 gfKam, gfAsal; varying vec3 gfWarna; varying float gfNaik;`).replace('#include <begin_vertex>', `
float gR = gfAcak.w; vec2 gP = gfKam.xz + mod( gfAcak.xy * gR * 2.0 - gfKam.xz + gR, gR * 2.0 ) - gR; float gJ = distance( gP, gfKam.xz );
vec2 gU = ( gP - gfKotak.xy ) * gfKotak.z + .5; gU.y = 1.0 - gU.y; vec3 gC = textureLod( gfPeta, gU, 0.0 ).rgb; float gH = ${ATAS} - textureLod( gfTinggi, gU, 0.0 ).r * ${DALAM.toFixed(1)};
float gB = ( gC.g - max( gC.r, gC.b ) ) / max( gC.g, .004 ), gK = smoothstep( -.09, .03, gB ) * step( .004, gC.g ) * ( 1.0 - smoothstep( .36, .46, gC.b / max( gC.g, .004 ) ) ) * ( 1.0 - smoothstep( .26, .36, gC.r ) ); // seberapa hijau tanahnya; hijau yang banyak birunya itu cat lantai
// tepi: sepertiga sampai setengah meter di sebelahnya (arahnya acak) bukan hijau, berarti jalan, kanstin, atau setapak. Mesin potong tidak sampai ke situ, jadi rumputnya lebih rapat dan panjang
float gAt = gfAcak.x * 611.0; vec2 gO = gU + vec2( cos( gAt ), sin( gAt ) ) * ( .28 + .22 * gfAcak.y ) * gfKotak.z; vec3 gCt = textureLod( gfPeta, gO, 0.0 ).rgb; float gTp = gK * ( 1.0 - smoothstep( -.06, .015, ( gCt.g - max( gCt.r, gCt.b ) ) / max( gCt.g, .004 ) ) );
float gN = sin( gP.x * .37 + 1.7 * sin( gP.y * .23 ) ) * sin( gP.y * .41 + 1.3 * sin( gP.x * .19 ) ) * .5 + .5;
// gerombol 7 m dan 1,5 m: rumput tinggi, rumput pendek, dan sela gundul
float gBs = .5 + .5 * sin( gP.x * .31 + 1.9 * sin( gP.y * .23 ) + .6 ) * sin( gP.y * .37 + 1.7 * sin( gP.x * .19 ) ), gBk = .5 + .5 * sin( gP.x * 1.9 + 2.0 * sin( gP.y * 1.1 ) ) * sin( gP.y * 2.3 + 1.5 * sin( gP.x * .9 ) );
float gG = clamp( .26 + .48 * gBs + .50 * ( gBk - .42 ) + .25 * ( gN - .5 ) + .32 * gTp, 0.0, 1.0 );
float gT = step( gfAcak.z, gK * mix( .85, 1.4, gG ) * ( 1.0 + gTp ) + .04 * step( .5, gK * 8.0 ) ) * ( 1.0 - smoothstep( gR * .72, gR * .98, gJ ) ); // tumbuh atau tidak
float gA = fract( gfAcak.z * 91.7 + gfAcak.x * 13.1 ) * 6.283, gM = fract( gfAcak.z * 37.3 ); mat2 gQ = mat2( cos( gA ), sin( gA ), - sin( gA ), cos( gA ) );
// kebun kosong di timur parkiran tidak pernah dipotong: ilalang bergerombol setinggi lutut sampai pinggang
vec2 gD = gP - gfAsal.xz; float gLi = smoothstep( 25.0, 29.0, gD.x ) * ( 1.0 - smoothstep( 120.0, 135.0, gD.x ) ) * smoothstep( 4.0, 10.0, gD.y ) * ( 1.0 - smoothstep( 120.0, 140.0, gD.y ) );
float gIl = gLi * smoothstep( .34, .92, .55 * gBs + .45 * gBk + .25 * ( gN - .5 ) );
float gL = ( .036 + .050 * gG * gG * gK + .040 * gM * gM + ( .06 * gLi + .30 * gIl ) * ( .45 + .8 * gM ) ) * gT * mix( .30, 1.0, gK * smoothstep( .0, .30, gG ) ); // tinggi rumpun, meter
vec3 transformed = position; float gS = position.y; transformed.xz = gQ * transformed.xz * ( .7 + .5 * gM ); transformed.xz *= ( 1.0 + 1.5 * smoothstep( 6.0, 30.0, gJ ) ) * mix( 1.0, .55 + gL * 4.0, smoothstep( 0.0, .3, gS ) ) * step( .001, gT ); transformed.y *= gL; // tebarannya melebar di kejauhan: helai menyebar rata, bukan jambul
vec2 gW = normalize( gfKam.xz - gP + .001 ); gW = vec2( - gW.y, gW.x );
vec2 angin = vec2( sin( gfWaktuR.x * 1.7 + gP.x * .6 + gP.y * .4 ), cos( gfWaktuR.x * 1.3 + gP.y * .5 ) ) * .35 + vec2( sin( gfWaktuR.x * 3.9 + gP.x * 2.3 ), 0.0 ) * .15;
transformed.xz += angin * gL * gS * gS;
transformed.xz += gW * gfSisi * ( .0030 + gJ * .00090 ) * step( .001, gT );
transformed += vec3( gP.x, gH - .012, gP.y );
gfNaik = clamp( gS, 0.0, 1.0 ); // pangkal sewarna tanah dan teduh, ujung terang; sebagian helai kering, lebih banyak di rumput pendek
float gKr = clamp( gM * gM * 1.1 + ( fract( float( gl_VertexID / 7 ) * .618 + gfAcak.z * 13.7 ) - .6 ) * .5 - .3 * gG + .45 * smoothstep( .52, .18, gG ), 0.0, 1.0 ) * ( 1.0 - .55 * gLi ); vec3 gHl = mix( gC * vec3( .98, 1.0, .82 ), vec3( dot( gC, vec3( .3, .6, .1 ) ) ) * vec3( 1.38, 1.18, .74 ), gKr );
gfWarna = mix( gC * 1.15, gHl * vec3( 2.30, 2.62, 1.66 ), smoothstep( 0.0, .9, gfNaik ) ) * ( .72 + .56 * fract( gfAcak.x * 57.3 ) );`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 gfWarna; varying float gfNaik;').replace('#include <color_fragment>', 'diffuseColor.rgb = gfWarna;')
      .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Direct_Helai( const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E, const in vec3 Nc, const in PhysicalMaterial m, inout ReflectedLight r ) { float d = saturate( dot( N, L.direction ) ), b = saturate( - dot( E, L.direction ) ); r.directDiffuse += L.color * RECIPROCAL_PI * m.diffuseColor * ( d * ( .75 + .5 * gfNaik ) + b * b * gfNaik * vec3( .85, .95, .38 ) ); }
#undef RE_Direct
#define RE_Direct RE_Direct_Helai`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= .4; material.specularF90 = .15;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix( .55, .90, gfNaik ); reflectedLight.indirectSpecular *= .35; // helai saling menutupi langit, seperti tanah di bawahnya'); };
  m.customProgramCacheKey = () => 'gfrumput18';
  const M = new T.Mesh(g, m); M.name = 'rumputgf'; M.frustumCulled = false; M.receiveShadow = true; M.castShadow = false; M.raycast = () => {}; scene.add(M);

  let px = 1e9, pz = 1e9, kotor = true, lalu = 0;
  function foto(x, z) { px = x; pz = z; kotor = false; kam.position.set(x, ATAS, z); kam.lookAt(x, -9, z); kam.updateMatrixWorld(); U.gfKotak.value.set(x, z, 1 / L, 0);
    const tutup = [M, ...sembunyi, ...scene.children.filter(o => o !== akar && !o.isLight && o !== M && !sembunyi.includes(o))].filter(o => o?.visible); /* yang difoto hanya lantai map, bukan benda milik pemakai */ akar.traverseVisible(o => { if (o.isMesh && !LANTAI.test(o.name) && !o.children.length) tutup.push(o); }); for (const o of tutup) o.visible = false;
    const rt0 = r.getRenderTarget(), cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha(), nada = r.toneMapping; r.toneMapping = T.NoToneMapping; bersama.gfWaktu.value[2] = 1; r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); r.render(scene, kam); r.setRenderTarget(rt0); r.setClearColor(cc, ca); r.toneMapping = nada; bersama.gfWaktu.value[2] = 0; for (const o of tutup) o.visible = true; }
  let mati = false; return { mesh: M, segarkan() { kotor = true; }, matikan(ya) { mati = ya; }, ikut(k) { const { x, y, z } = k.position; U.gfKam.value.copy(k.position); M.visible = !mati && y < jauh * .8; if (!M.visible) return; const t = performance.now(); if (Math.hypot(x - px, z - pz) > 7 || (kotor && t - lalu > 400)) { lalu = t; foto(x, z); } }, buang() { M.removeFromParent(); g.dispose(); m.dispose(); rt.dispose(); dt.dispose(); } };
}
