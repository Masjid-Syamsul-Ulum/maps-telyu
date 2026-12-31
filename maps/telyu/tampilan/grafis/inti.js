// Dasar grafis yang dipakai bersama semua bahan: nada warna, udara, langit, dan bayangan bertingkat.
// Semuanya disisipkan ke potongan shader Three.js (r170), jadi bahan apa pun di adegan ikut memakainya tanpa diubah satu per satu.
//
// Seragam bersama (satu nilai untuk semua bahan) berupa Float32Array: UniformsUtils.clone() menyalin rujukannya, bukan isinya,
// jadi cukup mengubah angkanya di sini.
import { KISI } from '../panggang/ruang.js';
import { petaLereng, letakLereng } from '../lereng-gambar.js';
import { BAYANG_SUPER, UDARA_SUPER, pasangSuper } from './super.js';
export const SURYA = [0.448, 0, 0.894]; // arah matahari (mendatar)
export const KUNCI = [0.393, 0.485, 0.781]; // arah cahaya matahari: 29 derajat di atas cakrawala
export const PUSAT = [0.393, 0.485, 0.781]; // piringan matahari di gambar langit, sama dengan arah cahayanya

// diisi cahaya(): modul pemandangan (tempat/kota.js) tahu perlu menambah benda atau tidak. dekat = [mesh, jarak]: benda
// kecil yang disembunyikan tampilan/cahaya.js bila kamera jauh
export const keadaan = { hemat: false, hp: false, enteng: false, dekat: [] };
export const bersama = {
  gfWaktu: { value: new Float32Array([0, 0, 0, 1]) }, // x detik, y angin, z 1 = tulis warna asli saja (peta rumput), w kekasaran dekat
  gfUdara: { value: new Float32Array([0.00042, 0.0006, 1 / 45, 0]) }, // x kabut rata, y kabut rendah, z laju menipis ke atas, w tinggi dasar
};

// bayangan benda bergerak (gerak.js); hanya masuk ke shader kalau siapkan() diberi gerak: true
const GERAK = `
  uniform highp sampler2DShadow gfGerakPeta;
  uniform highp mat4 gfGerakM;
#if defined( USE_FOG ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
#define GF_GERAK( n ) gfGerak( n )
  float gfGerak( vec3 n ) {
    if ( gfGerakM[ 3 ][ 3 ] < .5 ) return 1.0;
    vec3 w = n * mat3( viewMatrix );
    float l = clamp( dot( w, vec3( ${KUNCI.join()} ) ), 0.0, 1.0 );
    vec3 p = ( gfGerakM * vec4( cameraPosition + vFogArah + w * .03 * ( 1.5 - l ), 1.0 ) ).xyz;
    if ( any( greaterThan( abs( p - .5 ), vec3( .495 ) ) ) ) return 1.0;
    return gfPcf( gfGerakPeta, vec3( p.xy, p.z - .00025 ), GF_GERAK_UKURAN );
  }
#endif`;

// ---------- lengkung nada seperti kamera biasa: lurus di tengah, bahu panjang yang lembut, teduh pekat turun sedikit. Tanpa warna tambahan.
// Pajanan 1 = paving kena matahari jatuh di sekitar L 60, dinding putih L 85, dan langit dekat matahari terbakar putih.
export const GLSL_NADA = `
  vec3 gfFilm( vec3 x ) {
    x = x * ( x + .004 ) / ( x + .014 );
    return mix( x, .30 + .70 * ( 1.0 - exp( - ( x - .30 ) / .70 ) ), step( .30, x ) );
  }
  vec3 gfNada( vec3 c ) {
    c = max( c, vec3( 0.0 ) );
    float l = max( dot( c, vec3( .2126, .7152, .0722 ) ), 1e-5 ), t = gfFilm( vec3( l ) ).x;
    // yang sangat terang memutih, bukan menguning
    vec3 a = gfFilm( c ), b = c / l * t;
    b = mix( b, vec3( t ), smoothstep( .60, 1.0, t ) * .7 );
    return clamp( mix( a, min( b, vec3( 1.0 ) ), .5 ), 0.0, 1.0 );
  }`;

// ---------- langit dan udara
export const GLSL_LANGIT = `
  uniform sampler2D gfLangit;
  uniform vec4 gfUdara;
  const vec3 gfPusat = vec3( ${PUSAT.map(v => v.toFixed(3))} );
  vec3 gfBukaLangit( vec3 c ) {
    vec3 b = .03 - .59 * c, a = 2.51 - 2.43 * min( c, vec3( .955 ) );
    return ( - b + sqrt( b * b + .56 * a * c ) ) / ( 2.0 * a ) / .62;
  }
  float gfSinar( vec3 d ) {
    return max( dot( d, gfPusat ), 0.0 );
  }
  // cahaya yang dihamburkan debu dan uap kemarau: abu sejuk kalau membelakangi matahari, krem lalu putih ke arahnya.
  // Tepat di cakrawala lebih redup, karena di situ udaranya paling tebal
  vec3 gfHambur( vec3 d ) {
    float s = gfSinar( d ), m = .5 + .5 * dot( normalize( d.xz + 1e-5 ), normalize( gfPusat.xz ) ),
      k = smoothstep( - .01, .09, d.y );
    return mix( mix( vec3( .46, .52, .60 ), vec3( .56, .64, .74 ), k ), mix( vec3( .92, .885, .83 ), vec3( .85, .855,
      .84 ), smoothstep( .02, .55, d.y ) ) * mix( .80, 1.10, k ), m * m ) + vec3( 1.0, .95, .86 ) * ( .30 * pow( s,
      5.0 ) + .55 * pow( s, 22.0 ) );
  }
  // langit terlihat menembus lapisan itu: makin dekat cakrawala makin tertutup, awannya tinggal samar
  vec3 gfLangitKemarau( vec3 d, vec3 c ) {
    float l = dot( c, vec3( .2126, .7152, .0722 ) );
    c = mix( vec3( l ) * vec3( 1.02, 1.0, .97 ), c, mix( .12, .30, smoothstep( .15, .75,
      d.y ) ) ) * ( .98 / max( .55 + .45 * l, .5 ) );
    float t = .66 * ( 1.0 - exp( - max( d.y, 0.0 ) * 3.2 ) ), m = .5 + .5 * dot( normalize( d.xz + 1e-5 ),
      normalize( gfPusat.xz ) );
    c *= mix( mix( .80, 1.0, m * m ), 1.0, d.y * d.y );
    return mix( gfHambur( d ), c, t );
  }
  // langit cerah berkabut: birunya dari hitungan, awannya dari foto (yang putih di foto = awan), dekat cakrawala ditelan debu
  vec3 gfLangitCerah( vec3 d, vec3 c ) {
    float y = max( d.y, 0.0 ), l = dot( c, vec3( .2126, .7152, .0722 ) ), s = gfSinar( d ),
      m = .5 + .5 * dot( normalize( d.xz + 1e-5 ), normalize( gfPusat.xz ) );
    vec3 b = mix( vec3( .47, .60, .77 ), vec3( .235, .37, .60 ), smoothstep( .02, .85, y ) ) * mix( .94, 1.10,
      m ) + vec3( 1.0, .96, .88 ) * ( .22 * pow( s, 6.0 ) + .5 * pow( s, 26.0 ) );
    float aw = smoothstep( .46, .90, c.r / max( c.b, .01 ) ) * smoothstep( .03, .22, y );
    vec3 a = vec3( 1.0, .985, .965 ) * mix( .66, 1.06, smoothstep( .45, 1.9, l ) ) * mix( .90, 1.12, m );
    return mix( gfHambur( d ) * mix( vec3( 1.0 ), vec3( .93, .97, 1.03 ), smoothstep( .02, .3, y ) ), mix( b, a,
      aw * .78 ), .95 * ( 1.0 - exp( - y * 6.5 ) ) );
  }
  vec3 gfAmbilLangit( vec3 d, float halus ) {
    return gfLangitCerah( d, gfBukaLangit( textureLod( gfLangit, vec2( atan( d.z, d.x ) * .15915494 + .5,
      asin( clamp( d.y, -1.0, 1.0 ) ) * .31830989 + .5 ), halus ).rgb ) );
  }
  // warna udara di satu arah: yang tebal sama dengan langit tepat di cakrawala arah itu, yang tipis lebih redup karena cahayanya belum dipantulkan berulang
  vec3 gfWarnaUdara( vec3 d, float t ) {
    return gfHambur( normalize( vec3( d.x, 0.0, d.z ) ) ) * mix( .64, 1.0, smoothstep( .1, 2.2, t ) );
  }
  // tebal udara antara kamera dan titik sejauh j; d.y = kemiringan pandangan
  // lewat 420 m menebal cepat: kampung di cakrawala larut seperti di foto, yang dekat tetap jernih. Kabut rendah
  // mulai pelan: puluhan meter pertama tetap jernih, teduh di bawah pohon tidak memutih
  float gfTebal( vec3 d, float j, float y0 ) {
    float k = gfUdara.z, t = d.y * k * j, r = exp( - clamp( ( y0 - gfUdara.w ) * k, -1.0,
      40.0 ) ) * ( abs( t ) > 1e-3 ? ( 1.0 - exp( - clamp( t, -40.0, 40.0 ) ) ) / t : 1.0 );
    j *= j / ( j + 45.0 ); // udara di dekat kamera tetap bening
    float q = max( j - 450.0, 0.0 ) * .001;
    return j * ( gfUdara.x * ( 1.0 + j * .00062 ) + gfUdara.y * min( r, 3.0 ) * j / ( j + 60.0 ) ) + .9 * q * q;
  }`;

// bayangan awan di hamparan luar kampus, dan kabut yang bergumpal: dua hal yang membuat kejauhan tidak rata
const AWAN = `
#define GF_AWAN
  float gfAwan() {
    vec2 w = ( cameraPosition + vFogArah ).xz;
    float k = smoothstep( 1.0, 1.4, length( ( w - vec2( -200.0, 190.0 ) ) / vec2( 540.0, 500.0 ) ) ),
      a = textureLod( gfDerau, w / 5200.0 + .13, 1.0 ).b * .68 + textureLod( gfDerau, w / 1500.0 + .4, 1.0 ).b * .32;
    return 1.0 - .74 * k * smoothstep( .47, .60, a );
  }
  float gfGumpal( float j ) {
    vec2 w = ( cameraPosition + vFogArah ).xz;
    float b = textureLod( gfDerau, w / 3300.0 + .07, 1.0 ).b * .6 + textureLod( gfDerau, w.yx / 1050.0 + .31,
      1.0 ).b * .4;
    return mix( 1.0, .50 + 1.05 * smoothstep( .28, .74, b ), smoothstep( 160.0, 650.0, j ) );
  }`;
const KABUT_V = [
  ['fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;'],
  [
    'fog_vertex',
    'vFogDepth = - mvPosition.z;',
    'vFogDepth = - mvPosition.z;\n\tvFogArah = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;',
  ],
  [
    'fog_pars_fragment',
    'varying float vFogDepth;',
    'varying float vFogDepth;\n\tvarying vec3 vFogArah;\n\tuniform vec4 gfWaktu; uniform sampler2D gfDerau;\n' +
      GLSL_LANGIT,
  ],
];
// segitiga yang lebih tipis dari satu piksel: dengan tepi halus (MSAA) warnanya dihitung di tengah piksel, yang bisa
// jatuh jauh di luar segitiganya. Nilai titiknya lalu terbawa keluar batas
// (warna minus, arah permukaan yang salah) dan muncul sebagai garis putus-putus menyala di nat bodi mobil. centroid =
// selalu dihitung di dalam segitiga
const DI_DALAM = [
  ['color_pars_vertex', /varying vec/g],
  ['color_pars_fragment', /varying vec/g],
  ['normal_pars_vertex', 'varying vec3 vNormal'],
  ['normal_pars_fragment', 'varying vec3 vNormal'],
];
// lipatan bodi yang lebih kecil dari piksel (nat panel, tepi kaca): kilapnya melebar ke segala arah, padahal
// separuhnya terhalang bibir di seberangnya. Bidang yang mulus tidak berubah
const LIPATAN = `
#ifdef STANDARD
  float gfBatas = 5.0;
#endif
#if defined( STANDARD ) && ( defined( GF_MULUS ) || defined( USE_CLEARCOAT ) )
  {
    float gfQ = smoothstep( .15, .6, geometryRoughness );
    gfBatas = mix( 5.0, 1.4, gfQ );
    gfQ = 1.0 - .6 * gfQ;
    reflectedLight.directSpecular *= gfQ;
    reflectedLight.indirectSpecular *= gfQ;
#ifdef USE_CLEARCOAT
    clearcoatSpecularDirect *= gfQ;
    clearcoatSpecularIndirect *= gfQ;
#endif
  }
#endif`;
// udara dicampur sebelum nada warna, jadi hasilnya sama di layar langsung maupun lewat pengolahan akhir
const UDARA = `
  // segitiga tanpa arah menghasilkan bukan-angka, dan satu titiknya cukup untuk merusak pendar dan pantulan
  if ( ! ( gl_FragColor.r + gl_FragColor.g + gl_FragColor.b >= 0.0 ) ) gl_FragColor.rgb = vec3( 0.0 );
  gl_FragColor.rgb = max( gl_FragColor.rgb, vec3( 0.0 ) );
#ifndef STANDARD
  float gfBatas = 5.0;
#endif
  // 5 sudah putih penuh; lebih dari itu satu contoh MSAA saja cukup untuk memutihkan seluruh pikselnya. Di lipatan
  // mobil batasnya 1,4 (terang, belum putih): segitiganya cuma mengisi sebagian piksel
  gl_FragColor.rgb *= min( 1.0, gfBatas / max( max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ), 1e-4 ) );
#ifdef USE_FOG
  {
    float gfJ = length( vFogArah );
    vec3 gfD = vFogArah / max( gfJ, 1e-4 );
    float gfT = gfTebal( gfD, gfJ, cameraPosition.y );
#ifdef GF_AWAN
    gfT *= gfGumpal( gfJ );
#endif
    // biru lebih cepat terhambur
    gl_FragColor.rgb = mix( gfWarnaUdara( gfD, gfT ), gl_FragColor.rgb, exp( - gfT * vec3( .88, 1.0, 1.16 ) ) );
    if ( gfWaktu.z > .5 ) gl_FragColor.rgb = diffuseColor.rgb;
  }
#endif`;

// ---------- bayangan bertingkat: beberapa peta dengan luas berbeda, dipilih yang paling tajam yang memuat titiknya.
// Tiap ambilan sudah disaring 2 x 2 oleh kartu grafis (sampler2DShadow), jadi 9 ambilan memberi tepi yang lembut.
// gfPcf untuk peta kendaraan (gerak.js), gfPcfLebar untuk peta bertingkat.
const BAYANG_PARS = `
#ifdef GF_DAUN // tajuk menerima matahari sampai sekitar 45 cm ke dalam: gumpalnya tetap terbaca, sela rantingnya gelap
#ifdef GF_HEMAT
#define GF_MUNDUR .00065
#else
#define GF_MUNDUR .0010 // titik yang menerima kini ikut dilekuk, jadi perlu mundur sedikit lebih jauh
#endif
#else
#define GF_MUNDUR 0.0
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
#ifdef GF_HEMAT
  float gfPcf( sampler2DShadow m, vec3 c, float n ) {
    vec2 uv = c.xy * n + .5, b = floor( uv ), f = uv - b, w0 = 3.0 - 2.0 * f, w1 = 1.0 + 2.0 * f;
    b -= .5;
    vec2 a = ( b + ( 2.0 - f ) / w0 - 1.0 ) / n, d = ( b + f / w1 + 1.0 ) / n;
    return ( w0.y * ( w0.x * texture( m, vec3( a, c.z ) ) + w1.x * texture( m, vec3( d.x, a.y,
      c.z ) ) ) + w1.y * ( w0.x * texture( m, vec3( a.x, d.y, c.z ) ) + w1.x * texture( m, vec3( d, c.z ) ) ) ) / 16.0;
  }
  float gfPcfLebar( sampler2DShadow m, vec3 c, vec2 r ) {
    vec2 a = vec2( .9487, .3162 ) * 1.8 * r, b = vec2( - .3162, .9487 ) * 1.8 * r;
    return texture( m, c ) * .32 + ( texture( m, vec3( c.xy + a, c.z ) ) + texture( m, vec3( c.xy - a,
      c.z ) ) + texture( m, vec3( c.xy + b, c.z ) ) + texture( m, vec3( c.xy - b, c.z ) ) ) * .17;
  }
#else
  float gfPcf( sampler2DShadow m, vec3 c, float n ) {
    vec2 uv = c.xy * n + .5, b = floor( uv ), f = uv - b;
    b = ( b - .5 ) / n;
    float p = 1.0 / n;
    vec2 w0 = 4.0 - 3.0 * f, w1 = vec2( 7.0 ), w2 = 1.0 + 3.0 * f, o0 = ( 3.0 - 2.0 * f ) / w0 - 2.0,
      o1 = ( 3.0 + f ) / w1, o2 = f / w2 + 2.0;
#define GF_A( X, Y ) texture( m, vec3( b + vec2( X, Y ) * p, c.z ) )
    return ( w0.y * ( w0.x * GF_A( o0.x, o0.y ) + w1.x * GF_A( o1.x, o0.y ) + w2.x * GF_A( o2.x, o0.y ) )
    + w1.y * ( w0.x * GF_A( o0.x, o1.y ) + w1.x * GF_A( o1.x, o1.y ) + w2.x * GF_A( o2.x, o1.y ) )
    + w2.y * ( w0.x * GF_A( o0.x, o2.y ) + w1.x * GF_A( o1.x, o2.y ) + w2.x * GF_A( o2.x, o2.y ) ) ) / 144.0;
  }
  // tepi yang dilebarkan r titik peta. Rumus di atas cuma bersambung kalau jaraknya tepat satu titik; dilebarkan,
  // bayangan daun di bodi mobil pecah jadi kotak-kotak.
  // Di sini 9 ambilannya ikut bergeser bersama titiknya, dan kisinya dimiringkan (1 banding 3) supaya tepi yang lurus tetap luntur rata. Lebarnya sama
  float gfPcfLebar( sampler2DShadow m, vec3 c, vec2 r ) {
    vec2 a = vec2( .9487, .3162 ) * 1.7 * r, b = vec2( - .3162, .9487 ) * 1.7 * r;
#define GF_B( G ) texture( m, vec3( c.xy + ( G ), c.z ) )
    return texture( m, c ) * .34 + ( GF_B( a ) + GF_B( - a ) + GF_B( b ) + GF_B( - b ) ) * .1215 + ( GF_B( a + b )
      + GF_B( a - b ) + GF_B( b - a ) + GF_B( - a - b ) ) * .0435;
  }
#endif
#if ! defined( GF_HEMAT ) && ! defined( GF_HP ) && NUM_DIR_LIGHT_SHADOWS > 1
#define GF_JAUH
#define GF_AKHIR ( NUM_DIR_LIGHT_SHADOWS - 1 )
  // penghalang lebih dari 24 m di arah matahari (menara, gedung tinggi): piringan matahari dan silau debunya membuat
  // tepi bayangannya luntur semeter lebih, bukan segaris.
  // Dibaca dari peta terluas saja: satu titik petanya sudah selebar seperempat meter, jadi luntur rata tanpa undakan
  const float GF_DZ = .0353;
  float gfJauhan() {
    vec3 c = vDirectionalShadowCoord[ GF_AKHIR ].xyz;
    vec2 e = abs( c.xy - .5 );
    if ( max( e.x, e.y ) > .49 || c.z >= 1.0 || c.z <= GF_DZ ) return 1.0;
    vec2 r = vec2( 1.15 * directionalLightShadows[ GF_AKHIR ].shadowIntensity );
    c.z -= GF_DZ;
    float a = gfPcfLebar( directionalShadowMap[ GF_AKHIR ], c, r );
    // hanya di tepinya: ambilan di sela, supaya lunturnya tidak berundak
    if ( a > .002 && a < .998 ) a = a * .4 + .33 * gfPcfLebar( directionalShadowMap[ GF_AKHIR ], c,
      r * .74 ) + .27 * gfPcfLebar( directionalShadowMap[ GF_AKHIR ], c, r * .43 );
    return a;
  }
#endif
  float gfTepi( vec3 c ) {
    vec2 e = abs( c.xy - .5 ) * 2.0;
    return max( max( e.x, e.y ), step( 1.0, c.z ) + step( c.z, 0.0 ) );
  }
  float gfBayang() {
    float s = 1.0, w = 1.0, e, lebar = 1.0, jh = 1.0;
    vec3 c;
#ifdef GF_JAUH
    // lunturnya ke sisi luar saja: di sisi dalam peta yang tajam tetap berkuasa, jadi penghalang dekat di balik
    // menara tidak bocor. Mulai .74 karena titik di dinding digeser menurut normalnya, lebih jauh di peta terluas
    jh = smoothstep( .74, 1.0, gfJauhan() );
    if ( jh < .004 ) return 0.0;
#endif
#ifdef USE_FOG
    // dari jauh tepinya melebar: mataharinya terselubung debu, dan sela daun tidak lagi jadi bintik
    lebar += 2.0 * smoothstep( 35.0, 130.0, length( vFogArah ) );
#endif
#pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
      c = vDirectionalShadowCoord[ i ].xyz;
      e = gfTepi( c );
      if ( w > 0.0 && e < 1.0 ) {
        e = 1.0 - smoothstep( .86, .99, e );
        vec2 r = directionalLightShadows[ i ].shadowRadius * lebar / directionalLightShadows[ i ].shadowMapSize;
        c.z -= directionalLightShadows[ i ].shadowBias + GF_MUNDUR + ( lebar - 1.0 ) * .0002;
        float g = gfPcfLebar( directionalShadowMap[ i ], c, r );
        s -= w * e * ( 1.0 - g );
        w *= 1.0 - e;
      }
    }
#pragma unroll_loop_end
    return s * jh;
  }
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
		#if defined( USE_FOG ) && defined( GF_AWAN )
		directLight.color *= gfAwan();
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#endif
	}
	#pragma unroll_loop_end
#endif`;

// ---------- kekasaran dekat: butir pasir, pori semen, dan gelombang halus di semua permukaan kasar yang dekat kamera.
// Letaknya dihitung dari titik dunia, jadi tidak butuh gambar per benda. Memudar di 20 meter supaya tidak berkerlip.
const RINCI = `
#if defined( STANDARD ) && defined( USE_FOG ) && ! defined( GF_DAUN ) && ! defined( GF_MULUS )
  {
    float gJ = length( vFogArah ), gK = exp( - gJ * .085 ) * smoothstep( .38, .62, roughnessFactor ) * gfWaktu.w;
    if ( gK > .02 ) {
      vec3 gW = cameraPosition + vFogArah, gN = inverseTransformDirection( normal, viewMatrix ), gA = abs( gN ), gT, gB;
      vec2 gU;
      if ( gA.y > max( gA.x, gA.z ) ) {
        gU = gW.xz;
        gT = vec3( 1.0, 0.0, 0.0 );
        gB = vec3( 0.0, 0.0, 1.0 );
      }
      else {
        gT = normalize( vec3( - gN.z, 0.0, gN.x ) + 1e-5 );
        gU = vec2( dot( gW, gT ), gW.y );
        gB = vec3( 0.0, 1.0, 0.0 );
      }
      vec4 gC = texture2D( gfDerau, gU * .93 ), gD = texture2D( gfDerau, vec2( gU.y, - gU.x ) * .213 + .37 );
      vec2 gS = ( gC.xy - .5 ) * 1.15 + vec2( - gD.y + .5, gD.x - .5 ) * .75;
      normal = normalize( normal - ( viewMatrix * vec4( gT * gS.x + gB * gS.y, 0.0 ) ).xyz * gK * .85 );
      diffuseColor.rgb *= 1.0 + ( ( gC.z - .5 ) * .42 + ( gD.z - .5 ) * .34 ) * gK;
      roughnessFactor = clamp( roughnessFactor * ( 1.0 - ( gC.z - .5 ) * .35 * gK ), .05, 1.0 );
    }
  }
#endif`;
// gambar derau berulang: R G kemiringan, B tinggi
function derau(T, N = 512) {
  let sd = 77;
  const q = () => {
      sd = (sd * 48271) % 2147483647;
      return sd / 2147483647;
    },
    h = new Float32Array(N * N),
    halus = t => t * t * (3 - 2 * t);
  for (const [f, a] of [
    [8, 0.9],
    [16, 0.7],
    [32, 0.6],
    [64, 0.55],
    [128, 0.5],
    [256, 0.42],
  ].filter(([f]) => f < N)) {
    const g = new Float32Array(f * f).map(q);
    for (let y = 0, i = 0; y < N; y++) {
      const v = (y / N) * f,
        j = v | 0,
        t = halus(v - j),
        J = (j + 1) % f;
      for (let x = 0; x < N; x++, i++) {
        const u = (x / N) * f,
          k = u | 0,
          s = halus(u - k),
          K = (k + 1) % f,
          A = g[j * f + k],
          B = g[j * f + K],
          C = g[J * f + k],
          D = g[J * f + K];
        h[i] += a * (A + (B - A) * s + (C - A + (A - B - C + D) * s) * t);
      }
    }
  }
  let lo = 1e9,
    hi = -1e9;
  for (const v of h) {
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const d = new Uint8Array(N * N * 4);
  for (let y = 0, i = 0; y < N; y++)
    for (let x = 0; x < N; x++, i++) {
      const k = (90 / (hi - lo)) * 3.4,
        gx = h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)],
        gy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
      d[i * 4] = Math.max(0, Math.min(255, 127.5 + gx * k));
      d[i * 4 + 1] = Math.max(0, Math.min(255, 127.5 + gy * k));
      d[i * 4 + 2] = ((h[i] - lo) / (hi - lo)) * 255;
      d[i * 4 + 3] = 255;
    }
  const t = new T.DataTexture(d, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  t.clone = function () {
    return this;
  };
  return t;
}

// ---------- cahaya ruang (tampilan/panggang/ruang.js): tiap permukaan menerima langit sebanyak yang memang terlihat dari tempatnya, ditambah pantulan
// dinding, atap, dan tanah di sekitarnya. gfRuang( letak, arah ) = nisbah terhadap langit terbuka. Dekat tanah memakai peta tanah yang lebih rinci
const ambilLereng = letakLereng(KISI.kotak);
const petaNol = T => {
  const t = new T.DataTexture(new Uint8Array(4), 1, 1);
  t.needsUpdate = true;
  return t;
};
const RUANG_PARS = `
  uniform highp sampler3D gfRuangT;
  uniform sampler2D gfTanahT;
  uniform vec4 gfRuangK;
  uniform sampler2D gfLerengT;
#if defined( STANDARD ) && defined( USE_FOG )
  float gfArah( vec4 a, vec2 b, vec3 n ) {
    vec3 q = n * n;
    return ( n.x > 0.0 ? a.x : a.y ) * q.x + ( n.z > 0.0 ? a.z : a.w ) * q.z + ( n.y > 0.0 ? b.x : b.y ) * q.y;
  }
  void gfCahayaRuang( vec3 w, vec3 n, vec3 r, out vec3 difus, out float kilap ) {
    vec3 w0 = w;
    // cahayanya dihitung alat/cahaya.mjs di tanah datar, jadi letaknya diturunkan dulu ke tanah datar itu
    w.y -= texture2D( gfLerengT, ( w.xz - gfRuangK.xy + vec2( ${ambilLereng.geser} ) ) * vec2( ${ambilLereng.skala} ) ).r;
    vec3 p = w + n * vec3( 1.25, .8, 1.25 );
    vec2 u = ( p.xz - gfRuangK.xy ) * gfRuangK.zw, e = min( u, 1.0 - u );
    float s = clamp( log( max( p.y, .05 ) * ${(1 / KISI.dasar).toFixed(4)}
      + 1.0 ) * ${(1 / Math.log(KISI.laju)).toFixed(4)}, .5, ${(KISI.y - 0.5).toFixed(1)} )
      * ${(1 / KISI.y / 2).toFixed(6)};
    // pantulan ketiga dan seterusnya: tembok putih yang teduh di antara gedung asrama tidak pernah segelap hitungan dua pantulan
    vec4 a = textureLod( gfRuangT, vec3( u, s ), 0.0 ), b = textureLod( gfRuangT, vec3( u, s + .5 ), 0.0 );
    a *= a * 2.0;
    b.xy *= b.xy * 2.0;
    b.y = sqrt( b.y * b.y + .13 );
    /* pelacaknya cuma menghitung dua pantulan,
      padahal sisi bawah atap dan kanopi hanya diterangi pantulan: di foto tangga TULT tetap abu-abu terang,
      tidak hitam */ float l = gfArah( a, b.xy, n );
    l += .22 * max( 1.0 - l, 0.0 );
    vec3 t = vec3( b.z, 0.0, b.w ) * 2.0;
    t.g = ( 1.0 - t.r * .2126 - t.b * .0722 ) / .7152;
    t = mix( t, vec3( 1.0 ), .6 * max( n.y, 0.0 ) );
    difus = t * l;
    kilap = min( gfArah( a, b.xy, r ), 1.15 );
    // kaki dinding, tiang, kanstin, helai rumput: rinciannya dari peta tanah
    float dk = smoothstep( 1.2, .2, w.y ) * step( - .6, w.y ), da = smoothstep( .58, .40, w.y ) * step( - .6, w.y );
    vec2 v = ( w.xz + n.xz * .30 - gfRuangK.xy ) * gfRuangK.zw, vx = dFdx( v ), vy = dFdy( v );
    if ( dk > 0.0 ) {
      vec3 g = textureGrad( gfTanahT, v, vx, vy ).rgb;
      g *= g * 1.3;
      float y = dot( g, vec3( .2126, .7152, .0722 ) ), k = max( n.y, 0.0 );
      difus = mix( mix( difus, difus * clamp( y / max( b.x, .04 ), .35, 1.05 ), dk * .8 ), g, da * k * k );
    }
    float luar = smoothstep( 0.0, .03, min( e.x, e.y ) ) * step( - 1.2, w.y );
    difus = mix( vec3( 1.0 ), difus, luar );
    kilap = mix( 1.0, kilap, luar );
#ifdef GF_DALAM
    gfDalam( w0, n, r, difus, kilap );
#endif
  }
#endif`;
const RUANG = `
#if defined( STANDARD ) && defined( USE_FOG ) && ! defined( GF_TANAH )
  {
    vec3 gfN = inverseTransformDirection( geometryNormal, viewMatrix ), gfC;
    float gfS;
    gfCahayaRuang( cameraPosition + vFogArah, gfN, inverseTransformDirection( reflect( - geometryViewDir,
      geometryNormal ), viewMatrix ), gfC, gfS );
#ifdef GF_DAUN // tajuk sudah punya teduhnya sendiri di dalam gambarnya
    gfC = mix( vec3( 1.06 ), gfC, .42 );
    gfS = mix( 1.0, gfS, .6 );
#endif
    reflectedLight.indirectDiffuse *= gfC;
    reflectedLight.indirectSpecular *= gfS;
#ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect *= gfS;
#endif
  }
#endif`;

const ganti = (S, k, a, b) => {
  if (!S[k].includes(a)) throw new Error(`grafis: versi Three.js tidak cocok (${k})`);
  S[k] = S[k].replace(a, () => b);
};
// awan = bayangan awan dan kabut bergumpal di kejauhan. enteng = mutu "Super ringan" (super.js)
export function siapkan(
  T,
  gambarLangit,
  { gerak = 0, hemat = false, hp = false, ruang = null, dalam = '', awan = !hemat, enteng = false } = {},
) {
  const S = T.ShaderChunk,
    gfDerau = { value: derau(T, enteng ? 64 : 512) };
  gambarLangit.clone = function () {
    return this;
  }; // satu gambar untuk semua bahan, jangan diunggah berulang
  if (gerak) {
    const t = new T.DepthTexture(gerak, gerak, T.UnsignedIntType);
    t.compareFunction = T.LessEqualCompare;
    t.minFilter = t.magFilter = T.LinearFilter;
    t.clone = function () {
      return this;
    };
    bersama.gfGerakPeta = { value: t };
    bersama.gfGerakM = { value: new Float32Array(16) };
  }
  if (ruang) {
    bersama.gfRuangT = { value: ruang.isi };
    bersama.gfTanahT = { value: ruang.tanah };
    bersama.gfRuangK = { value: ruang.letak };
    bersama.gfLerengT = { value: petaLereng() || petaNol(T) };
  }
  for (const l of Object.values(T.ShaderLib))
    if (l.uniforms?.fogDensity) Object.assign(l.uniforms, bersama, { gfLangit: { value: gambarLangit }, gfDerau });
  if (S.__grafis) return;
  S.__grafis = true;
  for (const [k, a, b] of KABUT_V) ganti(S, k, a, b);
  if (awan) S.fog_pars_fragment = S.fog_pars_fragment.replace(GLSL_LANGIT, () => GLSL_LANGIT + AWAN);
  S.fog_fragment = '';
  if (enteng) {
    S.opaque_fragment += UDARA_SUPER;
    pasangSuper(S, ganti);
  } else {
    S.normal_fragment_maps += RINCI;
    S.opaque_fragment += UDARA;
    S.lights_fragment_end += (ruang ? RUANG : '') + LIPATAN;
  }
  for (const [k, a] of DI_DALAM) {
    if (S[k].search(a) < 0) throw new Error(`grafis: versi Three.js tidak cocok (${k})`);
    S[k] = S[k].replace(a, v => 'centroid ' + v);
  }
  ganti(
    S,
    'tonemapping_pars_fragment',
    'vec3 CustomToneMapping( vec3 color ) { return color; }',
    GLSL_NADA +
      `
        // tanpa pasca tidak ada mata: teduh diangkat sedikit di sini
        vec3 CustomToneMapping( vec3 color ) {
          if ( toneMappingExposure < 0.0 ) {
            vec3 s = max( color, vec3( 0.0 ) );
            return mix( pow( ( s + .055 ) / 1.055, vec3( 2.4 ) ), s / 12.92, vec3( lessThanEqual( s,
              vec3( .04045 ) ) ) );
          }
          /* pajanan negatif = kebalikan sRGB, jadi keluarannya linear (senada,
            cahaya.js) */ vec3 c = color * toneMappingExposure;
          return gfNada( c * ( 1.0 + .42 * exp( -9.0 * dot( c, vec3( .2126, .7152, .0722 ) ) ) ) );
        }`,
  );
  ganti(
    S,
    'shadowmap_pars_fragment',
    'uniform sampler2D directionalShadowMap[',
    'uniform highp sampler2DShadow directionalShadowMap[',
  );
  // tajuk dilekuk di shader (tampilan/daun-foto.js) dan bayang.js menggambar lekukan yang sama: titik yang menerima bayangan juga harus yang sudah dilekuk
  if (!hemat)
    S.worldpos_vertex += `
        #if defined( GF_DAUN ) && defined( USE_SHADOWMAP )
        worldPosition.xyz = cameraPosition + ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;
#endif`;
  // HP lemah: 5 dan 4 ambilan, bukan 9. Lebar tepinya hampir sama
  // HP yang memilih Tinggi tidak membayar ambilan tambahan untuk bayangan menara
  const PARS =
    (hemat ? '\n#define GF_HEMAT' : '') + (hp ? '\n#define GF_HP' : '') + (enteng ? BAYANG_SUPER : BAYANG_PARS);
  if (ruang) S.lights_physical_pars_fragment += dalam + RUANG_PARS;
  S.shadowmap_pars_fragment += PARS + (gerak ? GERAK.replace('GF_GERAK_UKURAN', gerak.toFixed(1)) : '');
  const L = S.lights_fragment_begin,
    i = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),
    j = L.indexOf('#pragma unroll_loop_end', i),
    k = L.indexOf('#endif', j) + 6;
  if (i < 0 || j < 0) throw new Error('grafis: versi Three.js tidak cocok (lampu)');
  S.lights_fragment_begin =
    L.slice(0, i) +
    (gerak
      ? LAMPU.replace(
          'gfBayang() : 1.0;',
          `gfBayang() : 1.0;
		#ifdef GF_GERAK
		if ( receiveShadow ) directLight.color *= GF_GERAK( geometryNormal );
		#endif`,
        )
      : LAMPU) +
    L.slice(k);
}
