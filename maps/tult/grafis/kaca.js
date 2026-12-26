// Kaca gedung dengan ruangan di baliknya. Ruangannya tidak punya bentuk: tiap titik kaca menebak dinding, lantai, plafon,
// atau tirai mana yang terlihat menurut arah pandang, jadi isinya bergeser wajar waktu kamera berpindah.
// Kegelapan, tirai, dan lampu tiap ruangan diundi dari letaknya. Tidak meniru isi ruangan sungguhan.
const RUANG = `
{ vec3 kN = inverseTransformDirection( normal, viewMatrix ), kV = normalize( vFogArah ); float kD = - dot( kV, kN ); vec3 kC = vec3( .03 );
if ( abs( kN.y ) < .4 && kD > .02 ) { vec3 kT = normalize( vec3( - kN.z, 0.0, kN.x ) ), kP = cameraPosition + vFogArah; vec2 kU = vec2( dot( kP, kT ) / 3.7, ( kP.y - .15 ) / 3.45 ), kI = floor( kU ), kF = kU - kI; vec2 kR = vec2( dot( kV, kT ), kV.y ) / vec2( 3.7, 3.45 );
	float kH = fract( sin( dot( kI, vec2( 41.3, 289.1 ) ) + floor( dot( kN.xz, vec2( 3.1, 5.7 ) ) ) ) * 7531.7 ), kG = fract( kH * 57.3 ), kJ = fract( kH * 193.7 );
	vec2 kS = ( step( 0.0, kR ) - kF ) / ( abs( kR ) + 1e-4 ) * sign( kR + 1e-6 ); kS = abs( kS ); float kZ = ( 4.2 + 3.0 * kG ) / kD, kM = min( kZ, min( kS.x, kS.y ) ), kB = kM * kD; vec2 kQ = kF + kR * kM;
	vec3 kW = mix( vec3( .50, .47, .42 ), vec3( .42, .45, .47 ), kG ); kC = kM == kS.y ? ( kR.y > 0.0 ? vec3( .52 ) : vec3( .17, .155, .14 ) ) : kM == kZ ? kW * ( .75 + .25 * step( .4, fract( kQ.x * 1.5 + kH ) ) * step( kQ.y, .62 ) ) : kW * .85;
	kC *= mix( .06, .30, kJ * kJ ) * exp( - kB * .22 ) + .012;                                                                          // cahaya siang yang masuk dari jendela
	if ( kG > .72 ) kC += vec3( .09, .083, .07 ) + ( kM == kS.y && kR.y > 0.0 ? vec3( .52, .50, .45 ) * smoothstep( .10, .02, abs( kQ.x - .5 ) ) * smoothstep( .1, .5, kB ) : vec3( 0.0 ) ); // lampu menyala: satu jalur panjang ke dalam ruangan, bukan kotak-kotak
	if ( kJ < .34 ) { float kL = fract( kU.x * 9.0 + .3 * sin( kU.x * 31.0 ) ), kO = step( .15 + .5 * kG, abs( kF.x - .5 ) * 2.0 ); kC = mix( kC, mix( vec3( .27, .25, .21 ), vec3( .20, .23, .25 ), kH ) * ( .62 + .38 * kL ), kO * .85 ); } }
float kK = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ); vec3 kX = mix( vec3( 1.0 ), diffuseColor.rgb / max( kK, .002 ), .85 ) * clamp( kK * 9.0, .35, 1.0 ); totalEmissiveRadiance += kC * kX * ( 1.0 - pow( 1.0 - max( kD, 0.0 ), 4.0 ) ) * .30; diffuseColor.rgb *= .45; }`;
export function kacaBerisi(m) {
  if (m.userData.kaca) return; m.userData.kaca = true; m.metalness = .12; m.roughness = .05; m.envMapIntensity = 1.1; const lama = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => { lama?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_FOG' + RUANG + '\n#endif')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = max( material.specularColor, vec3( .062, .066, .07 ) );')
    // pantulan mendatar mengenai pohon dan gedung seberang, bukan langit
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
{ float kY = inverseTransformDirection( reflect( - geometryViewDir, geometryNormal ), viewMatrix ).y; float kL = dot( radiance, vec3( .3, .6, .1 ) ), kM = smoothstep( .04, .42, kY ); radiance = mix( mix( vec3( kL ) * vec3( .82, 1.04, .94 ), radiance, .25 ) * .14, radiance, kM ); }
#endif`); };
  m.customProgramCacheKey = () => k() + '|gfkaca3'; m.needsUpdate = true;
}
