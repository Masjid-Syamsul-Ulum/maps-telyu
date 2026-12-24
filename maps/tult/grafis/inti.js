// Dasar grafis yang dipakai bersama semua bahan: nada warna, udara, langit, dan bayangan bertingkat.
// Semuanya disisipkan ke potongan shader Three.js (r170), jadi bahan apa pun di adegan ikut memakainya tanpa diubah satu per satu.
//
// Seragam bersama (satu nilai untuk semua bahan) berupa Float32Array: UniformsUtils.clone() menyalin rujukannya, bukan isinya,
// jadi cukup mengubah angkanya di sini.
export const SURYA = [.448, 0, .894];        // arah matahari (mendatar), sama dengan letaknya di langit.jpg
export const KUNCI = [.393, .485, .781];     // arah cahaya matahari: 29 derajat di atas cakrawala
export const PUSAT = [.443, .141, .885];            // piringan matahari di langit.jpg

export const bersama = {
  gfWaktu: { value: new Float32Array([0, 0, 0, 0]) },            // x detik, y angin, z 1 = tulis warna asli saja (peta rumput), w detail dekat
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
vec3 gfWarnaUdara( vec3 d ) { float a = atan( d.z, d.x ), s = gfSinar( normalize( vec3( d.x, max( d.y, .02 ), d.z ) ) ); vec3 c = gfAmbilLangit( vec3( cos( a ), .075, sin( a ) ), 5.0 ); c *= 1.0 / max( 1.0, dot( c, vec3( .2126, .7152, .0722 ) ) / 1.25 );
	return c * vec3( .86, .90, .95 ) + vec3( 1.0, .74, .44 ) * ( .14 * pow( s, 5.0 ) + .45 * pow( s, 32.0 ) ); }
// bagian cahaya yang hilang di udara antara kamera dan titik sejauh j; d.y = kemiringan pandangan
float gfPudar( vec3 d, float j, float y0 ) { float k = gfUdara.z, t = d.y * k * j, r = exp( - clamp( ( y0 - gfUdara.w ) * k, -1.0, 40.0 ) ) * ( abs( t ) > 1e-3 ? ( 1.0 - exp( - clamp( t, -40.0, 40.0 ) ) ) / t : 1.0 );
	j *= j / ( j + 45.0 ); // udara di dekat kamera tetap bening
	return 1.0 - exp( - j * ( gfUdara.x * ( 1.0 + j * .00062 ) + gfUdara.y * min( r, 3.0 ) ) ); }`;

const KABUT_V = [
  ['fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;'],
  ['fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\n\tvFogArah = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;'],
  ['fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;\n\tuniform vec4 gfWaktu;\n' + GLSL_LANGIT],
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

const ganti = (S, k, a, b) => { if (!S[k].includes(a)) throw new Error(`grafis: versi Three.js tidak cocok (${k})`); S[k] = S[k].replace(a, () => b); };
export function siapkan(T, gambarLangit) {
  const S = T.ShaderChunk;
  gambarLangit.clone = function () { return this; }; // satu gambar untuk semua bahan, jangan diunggah berulang
  for (const l of Object.values(T.ShaderLib)) if (l.uniforms?.fogDensity) Object.assign(l.uniforms, bersama, { gfLangit: { value: gambarLangit } });
  if (S.__grafis) return; S.__grafis = true;
  for (const [k, a, b] of KABUT_V) ganti(S, k, a, b);
  S.fog_fragment = ''; S.opaque_fragment += UDARA;
  ganti(S, 'tonemapping_pars_fragment', 'vec3 CustomToneMapping( vec3 color ) { return color; }', GLSL_NADA + '\nvec3 CustomToneMapping( vec3 color ) { return gfNada( color * toneMappingExposure ); }');
  ganti(S, 'shadowmap_pars_fragment', 'uniform sampler2D directionalShadowMap[', 'uniform highp sampler2DShadow directionalShadowMap[');
  S.shadowmap_pars_fragment += BAYANG_PARS;
  const L = S.lights_fragment_begin, i = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), j = L.indexOf('#pragma unroll_loop_end', i), k = L.indexOf('#endif', j) + 6;
  if (i < 0 || j < 0) throw new Error('grafis: versi Three.js tidak cocok (lampu)');
  S.lights_fragment_begin = L.slice(0, i) + LAMPU + L.slice(k);
}
