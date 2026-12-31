// Mutu "Super ringan", untuk HP yang kartu grafisnya paling kecil (dipakai game Nyetir, situs ini belum menawarkannya).
// Yang paling mahal di sana hitungan tiap titik layar, jadi hitungannya diganti, bukan cuma ketajamannya diturunkan.
// Dipasang inti.js kalau enteng: true. Cahaya langit ke enam arah dihitung dari gambar langit yang sama dan sudah
// diratakan: menggantikan dua bacaan peta pantul yang masing-masing dua ambilan. Langitnya diubah = angkanya ikut
// (peta pantul di cahaya.js dibaca textureCubeUV pada kekasaran 1, urutan +x -x +y -y +z -z)
const KUBUS = `
	vec3 gfKubus( vec3 n ) {
		vec3 q = n * n;
		return q.x * ( n.x > 0.0 ? vec3( .548, .539, .509 ) : vec3( .417, .429, .429 ) )
			+ q.y * ( n.y > 0.0 ? vec3( .619, .664, .703 ) : vec3( .237, .217, .190 ) )
			+ q.z * ( n.z > 0.0 ? vec3( .657, .629, .571 ) : vec3( .406, .420, .424 ) );
	}`;
// satu ambilan bayangan (2 x 2, disaring kartu grafis) dari satu peta saja
export const BAYANG_SUPER = `
#ifdef GF_DAUN
	#define GF_MUNDUR .00065
#else
	#define GF_MUNDUR 0.0
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	float gfPcf( sampler2DShadow m, vec3 c, float n ) { return texture( m, c ); }
	float gfBayang() {
		vec3 c; vec2 e; float d;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			c = vDirectionalShadowCoord[ i ].xyz; e = abs( c.xy - .5 ); d = max( e.x, e.y );
			if ( d < .49 && c.z > 0.0 && c.z < 1.0 ) {
  d = textureLod( directionalShadowMap[ i ], vec3( c.xy, c.z - directionalLightShadows[ i ].shadowBias - GF_MUNDUR ), 0.0 ); return d; }
		}
		#pragma unroll_loop_end
		return 1.0; }
#endif`;
// udara: rumusnya sama, tanpa pangkat dan tanpa pendar matahari yang sempit
export const UDARA_SUPER = `
gl_FragColor.rgb = clamp( gl_FragColor.rgb, 0.0, 5.0 );
#ifdef USE_FOG
	{ float gfJ = length( vFogArah ); if ( gfJ > 25.0 ) { vec3 gfD = vFogArah / gfJ;
  float gfT = gfTebal( gfD, gfJ, cameraPosition.y ), m = .5 + .5 * dot( normalize( gfD.xz + 1e-5 ), normalize( gfPusat.xz ) );
		gl_FragColor.rgb = mix( mix( vec3( .47, .53, .61 ), vec3( .95, .90, .82 ), m * m ) * mix( .64, 1.0, smoothstep( .1, 2.2, gfT ) ),
  gl_FragColor.rgb, exp( - gfT ) ); } }
#endif`;
// ganti = fungsi pengganti potongan shader dari inti.js
export function pasangSuper(S, ganti) {
  const PANTUL = 'envmap_physical_pars_fragment',
    CAHAYA = 'lights_physical_pars_fragment';
  ganti(
    S,
    PANTUL,
    'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );',
    'vec3 envMapColor = gfKubus( worldNormal );',
  );
  // yang mengilap (cat mobil, kaca) tetap membaca peta pantul, sisanya cukup arah pantulnya
  ganti(
    S,
    PANTUL,
    'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
    `vec3 envMapColor;
			if ( roughness < .32 ) envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness ).rgb;
			else envMapColor = gfKubus( reflectVec );`,
  );
  ganti(S, PANTUL, '#ifdef USE_ENVMAP', '#ifdef USE_ENVMAP' + KUBUS);
  const kilap =
    'reflectedLight.directSpecular += irradiance * ' +
    'BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );';
  ganti(S, CAHAYA, kilap, 'if ( material.roughness < .55 ) ' + kilap);
  const hambur = 'vec3 singleScattering = vec3( 0.0 );\n\tvec3 multiScattering = vec3( 0.0 );';
  ganti(
    S,
    CAHAYA,
    hambur,
    `if ( material.roughness >= .55 ) {
		reflectedLight.indirectSpecular += radiance * material.specularColor * .8;
		reflectedLight.indirectDiffuse += material.diffuseColor * irradiance * RECIPROCAL_PI;
		return;
	}
	` + hambur,
  );
}
