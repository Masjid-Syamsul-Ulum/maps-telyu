// Dasar grafis yang dipakai bersama semua bahan: nada warna, udara, langit, dan bayangan bertingkat.
// Semuanya disisipkan ke potongan shader Three.js (r170), jadi bahan apa pun di adegan ikut memakainya tanpa diubah satu per satu.
//
// Seragam bersama (satu nilai untuk semua bahan) berupa Float32Array: UniformsUtils.clone() menyalin rujukannya, bukan isinya,
// jadi cukup mengubah angkanya di sini.
export const SURYA = [.448, 0, .894];        // arah matahari (mendatar), sama dengan letaknya di langit.jpg
export const KUNCI = [.393, .485, .781];     // arah cahaya matahari: 29 derajat di atas cakrawala
export const PUSAT = [.443, .141, .885];            // piringan matahari di langit.jpg

export const bersama = {
  gfWaktu: { value: new Float32Array([0, 0, 0, 1]) },            // x detik, y angin, z 1 = tulis warna asli saja (peta rumput), w kekasaran dekat
  gfUdara: { value: new Float32Array([.00034, .00075, 1 / 30, 0]) },  // x kabut rata, y kabut rendah, z laju menipis ke atas, w tinggi dasar
};

// ---------- lengkung nada: bahu dan kaki seperti film, rona dijaga supaya hijau dan merah tidak jadi neon
export const GLSL_NADA = `
vec3 gfFilm( vec3 x ) { return clamp( ( x * ( 2.51 * x + .03 ) ) / ( x * ( 2.43 * x + .59 ) + .14 ), 0.0, 1.0 ); }
vec3 gfNada( vec3 c ) {
	c = max( c, vec3( 0.0 ) ) * .62; float l = max( dot( c, vec3( .2126, .7152, .0722 ) ), 1e-5 ), t = gfFilm( vec3( l ) ).x;
	vec3 a = gfFilm( c ), b = c / l * t; b = mix( b, vec3( t ), smoothstep( .55, 1.0, t ) * .6 ); // yang sangat terang memutih, bukan menguning
	return clamp( mix( a, min( b, vec3( 1.0 ) ), .45 ), 0.0, 1.0 ); }
vec3 gfNadaBalik( vec3 y ) { y = min( y, vec3( .965 ) ); vec3 A = 2.51 - 2.43 * y, B = .03 - .59 * y; return ( - B + sqrt( max( B * B + 4.0 * A * .14 * y, 0.0 ) ) ) / ( 2.0 * A ) / .62; }`;

// ---------- langit dan udara
export const GLSL_LANGIT = `
uniform sampler2D gfLangit; uniform vec4 gfUdara;
const vec3 gfPusat = vec3( ${PUSAT.map(v => v.toFixed(3))} );
vec3 gfAmbilLangit( vec3 d, float halus ) { vec2 u = vec2( atan( d.z, d.x ) * .15915494 + .5, asin( clamp( d.y, -1.0, 1.0 ) ) * .31830989 + .5 ); vec3 c = textureLod( gfLangit, u, halus ).rgb;
	return ( - ( .03 - .59 * c ) + sqrt( ( .03 - .59 * c ) * ( .03 - .59 * c ) + .56 * ( 2.51 - 2.43 * min( c, vec3( .955 ) ) ) * c ) ) / ( 2.0 * ( 2.51 - 2.43 * min( c, vec3( .955 ) ) ) ) / .62; }
float gfSinar( vec3 d ) { return max( dot( d, gfPusat ), 0.0 ); }
// warna udara di satu arah = langit tepat di atas cakrawala arah itu, ditambah hamburan di sekitar matahari
vec3 gfWarnaUdara( vec3 d ) { float a = atan( d.z, d.x ), s = gfSinar( normalize( vec3( d.x, max( d.y, .02 ), d.z ) ) ); vec3 c = gfAmbilLangit( vec3( cos( a ), .075, sin( a ) ), 5.0 ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ) * vec3( 1.0, .99, .97 ), c, .5 ) / max( 1.0, l / 1.1 );
	return c * vec3( .86, .90, .95 ) + vec3( 1.0, .84, .64 ) * ( .07 * pow( s, 5.0 ) + .34 * pow( s, 32.0 ) ); }
// bagian cahaya yang hilang di udara antara kamera dan titik sejauh j; d.y = kemiringan pandangan
float gfPudar( vec3 d, float j, float y0 ) { float k = gfUdara.z, t = d.y * k * j, r = exp( - clamp( ( y0 - gfUdara.w ) * k, -1.0, 40.0 ) ) * ( abs( t ) > 1e-3 ? ( 1.0 - exp( - clamp( t, -40.0, 40.0 ) ) ) / t : 1.0 );
	j *= j / ( j + 45.0 ); // udara di dekat kamera tetap bening
	return 1.0 - exp( - j * ( gfUdara.x * ( 1.0 + j * .00062 ) + gfUdara.y * min( r, 3.0 ) ) ); }`;

const KABUT_V = [
  ['fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;'],
  ['fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\n\tvFogArah = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;'],
  ['fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;\n\tuniform vec4 gfWaktu; uniform sampler2D gfDerau;\n' + GLSL_LANGIT],
];
// udara dicampur sebelum nada warna, jadi hasilnya sama di layar langsung maupun lewat pengolahan akhir
const UDARA = `
#ifdef USE_FOG
	{ float gfJ = length( vFogArah ); vec3 gfD = vFogArah / max( gfJ, 1e-4 ); gl_FragColor.rgb = mix( gl_FragColor.rgb, gfWarnaUdara( gfD ), gfPudar( gfD, gfJ, cameraPosition.y ) );
	if ( gfWaktu.z > .5 ) gl_FragColor.rgb = diffuseColor.rgb; }
#endif`;

// ---------- bayangan bertingkat: beberapa peta dengan luas berbeda, dipilih yang paling tajam yang memuat titiknya.
// Tiap ambilan sudah disaring 2 x 2 oleh kartu grafis (sampler2DShadow), jadi 9 ambilan memberi tepi yang lembut.
const BAYANG_PARS = `
#ifdef GF_DAUN // tajuk menerima matahari sampai semeter ke dalam, jadi terangnya rata mengikuti bentuk gumpalnya
	#define GF_MUNDUR .00135
#else
	#define GF_MUNDUR 0.0
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	float gfPcf( sampler2DShadow m, vec3 c, float n ) {
		vec2 uv = c.xy * n + .5, b = floor( uv ), f = uv - b; b = ( b - .5 ) / n; float p = 1.0 / n;
		vec2 w0 = 4.0 - 3.0 * f, w1 = vec2( 7.0 ), w2 = 1.0 + 3.0 * f, o0 = ( 3.0 - 2.0 * f ) / w0 - 2.0, o1 = ( 3.0 + f ) / w1, o2 = f / w2 + 2.0;
		#define GF_A( X, Y ) texture( m, vec3( b + vec2( X, Y ) * p, c.z ) )
		return ( w0.y * ( w0.x * GF_A( o0.x, o0.y ) + w1.x * GF_A( o1.x, o0.y ) + w2.x * GF_A( o2.x, o0.y ) )
			+ w1.y * ( w0.x * GF_A( o0.x, o1.y ) + w1.x * GF_A( o1.x, o1.y ) + w2.x * GF_A( o2.x, o1.y ) )
			+ w2.y * ( w0.x * GF_A( o0.x, o2.y ) + w1.x * GF_A( o1.x, o2.y ) + w2.x * GF_A( o2.x, o2.y ) ) ) / 144.0; }
	float gfTepi( vec3 c ) { vec2 e = abs( c.xy - .5 ) * 2.0; return max( max( e.x, e.y ), step( 1.0, c.z ) + step( c.z, 0.0 ) ); }
	float gfBayang() {
		float s = 1.0, w = 1.0, e; vec3 c;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			c = vDirectionalShadowCoord[ i ].xyz; e = gfTepi( c );
			if ( w > 0.0 && e < 1.0 ) { e = 1.0 - smoothstep( .86, .99, e ); s -= w * e * ( 1.0 - gfPcf( directionalShadowMap[ i ], vec3( c.xy, c.z - directionalLightShadows[ i ].shadowBias - GF_MUNDUR ), directionalLightShadows[ i ].shadowMapSize.x ) ); w *= 1.0 - e; }
		}
		#pragma unroll_loop_end
		return s; }
#endif`;
const LAMPU = `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		#if UNROLLED_LOOP_INDEX == 0 || ! defined( USE_SHADOWMAP ) || UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 0
		directLight.color *= receiveShadow ? gfBayang() : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#endif
	}
	#pragma unroll_loop_end
#endif`;

// ---------- kekasaran dekat: butir pasir, pori semen, dan gelombang halus di semua permukaan kasar yang dekat kamera.
// Letaknya dihitung dari titik dunia, jadi tidak butuh gambar per benda. Memudar di 20 meter supaya tidak berkerlip.
const RINCI = `
#if defined( STANDARD ) && defined( USE_FOG ) && ! defined( GF_DAUN )
	{ float gJ = length( vFogArah ), gK = exp( - gJ * .085 ) * smoothstep( .38, .62, roughnessFactor ) * gfWaktu.w; if ( gK > .02 ) {
		vec3 gW = cameraPosition + vFogArah, gN = inverseTransformDirection( normal, viewMatrix ), gA = abs( gN ), gT, gB; vec2 gU;
		if ( gA.y > max( gA.x, gA.z ) ) { gU = gW.xz; gT = vec3( 1.0, 0.0, 0.0 ); gB = vec3( 0.0, 0.0, 1.0 ); } else { gT = normalize( vec3( - gN.z, 0.0, gN.x ) + 1e-5 ); gU = vec2( dot( gW, gT ), gW.y ); gB = vec3( 0.0, 1.0, 0.0 ); }
		vec4 gC = texture2D( gfDerau, gU * .93 ), gD = texture2D( gfDerau, vec2( gU.y, - gU.x ) * .213 + .37 ); vec2 gS = ( gC.xy - .5 ) * 1.15 + vec2( - gD.y + .5, gD.x - .5 ) * .75;
		normal = normalize( normal - ( viewMatrix * vec4( gT * gS.x + gB * gS.y, 0.0 ) ).xyz * gK * .85 );
		diffuseColor.rgb *= 1.0 + ( ( gC.z - .5 ) * .42 + ( gD.z - .5 ) * .34 ) * gK; roughnessFactor = clamp( roughnessFactor * ( 1.0 - ( gC.z - .5 ) * .35 * gK ), .05, 1.0 ); } }
#endif`;
// gambar derau berulang: R G kemiringan, B tinggi
function derau(T, N = 512) {
  let sd = 77; const q = () => { sd = (sd * 48271) % 2147483647; return sd / 2147483647; }, h = new Float32Array(N * N), halus = t => t * t * (3 - 2 * t);
  for (const [f, a] of [[8, .9], [16, .7], [32, .6], [64, .55], [128, .5], [256, .42]]) { const g = new Float32Array(f * f).map(q); for (let y = 0, i = 0; y < N; y++) { const v = y / N * f, j = v | 0, t = halus(v - j), J = (j + 1) % f; for (let x = 0; x < N; x++, i++) { const u = x / N * f, k = u | 0, s = halus(u - k), K = (k + 1) % f, A = g[j * f + k], B = g[j * f + K], C = g[J * f + k], D = g[J * f + K]; h[i] += a * (A + (B - A) * s + (C - A + (A - B - C + D) * s) * t); } } }
  let lo = 1e9, hi = -1e9; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const d = new Uint8Array(N * N * 4); for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const k = 90 / (hi - lo) * 3.4, gx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], gy = h[(y + 1) % N * N + x] - h[(y + N - 1) % N * N + x]; d[i * 4] = Math.max(0, Math.min(255, 127.5 + gx * k)); d[i * 4 + 1] = Math.max(0, Math.min(255, 127.5 + gy * k)); d[i * 4 + 2] = (h[i] - lo) / (hi - lo) * 255; d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.clone = function () { return this; }; return t;
}

const ganti = (S, k, a, b) => { if (!S[k].includes(a)) throw new Error(`grafis: versi Three.js tidak cocok (${k})`); S[k] = S[k].replace(a, () => b); };
export function siapkan(T, gambarLangit) {
  const S = T.ShaderChunk, gfDerau = { value: derau(T) };
  gambarLangit.clone = function () { return this; }; // satu gambar untuk semua bahan, jangan diunggah berulang
  for (const l of Object.values(T.ShaderLib)) if (l.uniforms?.fogDensity) Object.assign(l.uniforms, bersama, { gfLangit: { value: gambarLangit }, gfDerau });
  if (S.__grafis) return; S.__grafis = true;
  for (const [k, a, b] of KABUT_V) ganti(S, k, a, b);
  S.fog_fragment = ''; S.normal_fragment_maps += RINCI; S.opaque_fragment += UDARA;
  ganti(S, 'tonemapping_pars_fragment', 'vec3 CustomToneMapping( vec3 color ) { return color; }', GLSL_NADA + '\nvec3 CustomToneMapping( vec3 color ) { return gfNada( color * toneMappingExposure ); }');
  ganti(S, 'shadowmap_pars_fragment', 'uniform sampler2D directionalShadowMap[', 'uniform highp sampler2DShadow directionalShadowMap[');
  S.shadowmap_pars_fragment += BAYANG_PARS;
  const L = S.lights_fragment_begin, i = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), j = L.indexOf('#pragma unroll_loop_end', i), k = L.indexOf('#endif', j) + 6;
  if (i < 0 || j < 0) throw new Error('grafis: versi Three.js tidak cocok (lampu)');
  S.lights_fragment_begin = L.slice(0, i) + LAMPU + L.slice(k);
}
