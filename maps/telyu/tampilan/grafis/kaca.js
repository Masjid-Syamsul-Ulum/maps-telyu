// Kaca gedung dengan ruangan di baliknya. Ruangannya tidak punya bentuk: tiap titik kaca menebak dinding, lantai, plafon,
// atau tirai mana yang terlihat menurut arah pandang, jadi isinya bergeser wajar waktu kamera berpindah.
// Kegelapan, tirai, dan lampu tiap ruangan diundi dari letaknya. Tidak meniru isi ruangan sungguhan.
import { keadaan } from './inti.js';
import { GLSL_LERENG, kerutLereng } from '../lereng-gambar.js';
// KAKI = lantai ruangan dihitung dari kaki gedungnya, juga di tanah yang lebih rendah
const RUANG_RINGAN = `
  {
    vec3 kN = inverseTransformDirection( normal, viewMatrix ), kV = normalize( vFogArah );
    float kD = - dot( kV, kN );
    vec3 kC = vec3( .03 );
    if ( abs( kN.y ) < .4 && kD > .02 ) {
      vec3 kT = normalize( vec3( - kN.z, 0.0, kN.x ) ), kP = cameraPosition + vFogArah;
      KAKI
      vec2 kU = vec2( dot( kP, kT ) / 3.7, ( kP.y - .15 ) / 3.45 ), kI = floor( kU ), kF = kU - kI;
      vec2 kR = vec2( dot( kV, kT ), kV.y ) / vec2( 3.7, 3.45 );
      float kH = fract( sin( dot( kI, vec2( 41.3, 289.1 ) ) + floor( dot( kN.xz, vec2( 3.1, 5.7 ) ) ) ) * 7531.7 ),
        kG = fract( kH * 57.3 ), kJ = fract( kH * 193.7 );
      vec2 kS = ( step( 0.0, kR ) - kF ) / ( abs( kR ) + 1e-4 ) * sign( kR + 1e-6 );
      kS = abs( kS );
      float kZ = ( 4.2 + 3.0 * kG ) / kD, kM = min( kZ, min( kS.x, kS.y ) ), kB = kM * kD;
      vec2 kQ = kF + kR * kM;
      vec3 kW = mix( vec3( .50, .47, .42 ), vec3( .42, .45, .47 ), kG );
      kC = kM == kS.y ? ( kR.y > 0.0 ? vec3( .52 ) : vec3( .17, .155, .14 ) ) : kM == kZ ? kW * ( .75 + .25 * step( .4,
        fract( kQ.x * 1.5 + kH ) ) * step( kQ.y, .62 ) ) : kW * .85;
      kC *= mix( .06, .30, kJ * kJ ) * exp( - kB * .22 ) + .012; // cahaya siang yang masuk dari jendela
      // lampu menyala: satu jalur panjang ke dalam ruangan, bukan kotak-kotak
      if ( kG > .72 ) kC += vec3( .09, .083, .07 ) + ( kM == kS.y && kR.y > 0.0 ? vec3( .52, .50,
        .45 ) * smoothstep( .10, .02, abs( kQ.x - .5 ) ) * smoothstep( .1, .5, kB ) : vec3( 0.0 ) );
      if ( kJ < .34 ) {
        float kL = fract( kU.x * 9.0 + .3 * sin( kU.x * 31.0 ) ), kO = step( .15 + .5 * kG, abs( kF.x - .5 ) * 2.0 );
        kC = mix( kC, mix( vec3( .27, .25, .21 ), vec3( .20, .23, .25 ), kH ) * ( .62 + .38 * kL ), kO * .85 );
      }
    }
    float kK = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) );
    vec3 kX = mix( vec3( 1.0 ), diffuseColor.rgb / max( kK, .002 ), .85 ) * clamp( kK * 9.0, .35, 1.0 );
    totalEmissiveRadiance += kC * kX * ( 1.0 - pow( 1.0 - max( kD, 0.0 ), 4.0 ) ) * .30;
    diffuseColor.rgb *= .45;
  }`;
// Pemandangan di seberang kaca: deretan pohon dan atap sejauh `jauh` meter, dihitung dari letak kaca dan arah pantul,
// jadi bergeser wajar waktu kamera berpindah.
// langit = warna langit di arah itu. Semuanya gelombang sinus, tanpa membaca gambar.
export const GLSL_SEBERANG = `
  // awan di kaca: yang lebih putih dari langit biru dinaikkan, birunya diturunkan, jadi bentuk awannya terbaca
  vec3 gfAwan( vec3 l, float k ) {
    float p = smoothstep( .62, .94, l.r / max( l.b, 1e-3 ) );
    return l * mix( 1.0, mix( .66, 1.42, p ), k );
  }
  vec3 gfSeberang( vec3 P, vec3 R, vec3 langit, float jauh, float tinggi ) { // tinggi = kali tinggi tajuk
    float h = max( length( R.xz ), .08 ), t = R.y / h;
    vec2 a = R.xz / h, q = P.xz + a * jauh;
    float y = P.y + t * jauh;
    float n1 = sin( q.x * .19 + 1.7 * sin( q.y * .11 ) ), n2 = sin( q.y * .23 + 1.4 * sin( q.x * .13 ) + 2.0 ),
      n3 = sin( q.x * .83 + q.y * .61 + 1.9 * n1 ), n4 = sin( q.y * 2.1 - q.x * 1.7 + 2.0 * n3 + y * 1.3 );
    float T = tinggi * ( 7.6 + 2.6 * n1 * n2 + 1.5 * n2 + .9 * n3 + .35 * n4 ), sr = .5 + .5 * dot( a, vec2( .448,
      .894 ) );
    // yang membelakangi matahari gelap
    vec3 daun = mix( vec3( .022, .034, .018 ), vec3( .105, .135, .052 ), smoothstep( -.7, 1.1,
      .8 * n3 * n2 + .5 * n4 + ( y / max( T, 1.0 ) - .55 ) * 1.6 ) ) * mix( 1.25, .55, sr );
    // sesekali tembok putih gedung di antara pohon
    float gd = smoothstep( .62, .70, n1 * .5 + .5 ) * smoothstep( .35, .5, n2 * .5 + .5 ),
      Tg = 10.5 + 2.0 * floor( n2 * 2.0 );
    vec3 dd = vec3( .50, .49, .46 ) * mix( 1.1, .45, sr ) * ( .62 + .38 * step( .42, fract( y / 3.4 ) ) );
    vec3 c = mix( langit, daun, smoothstep( T + .45, T - .45, y ) );
    c = mix( c, dd, gd * smoothstep( Tg + .15, Tg - .15, y ) * smoothstep( T * .45 - .6, T * .45 + .6, y ) );
    float d0 = P.y / max( - t, 1e-3 );
    vec2 g = P.xz + a * d0;
    vec3 tn = mix( vec3( .19, .175, .15 ), vec3( .085, .105, .045 ), smoothstep( -.2, .3,
      sin( g.x * .17 + 1.3 ) + sin( g.y * .21 ) ) );
    return mix( c, tn, smoothstep( .35, -.15, y ) );
  }`;
// tiap lembar kaca dipasang sedikit miring dan melendut, jadi garis pantulannya patah di tiap kusen. u = letak di bidang kaca (meter)
export const GLSL_LENDUT = `
  vec3 gfLendut( vec3 n, vec3 k, vec2 u, vec2 lembar ) {
    vec2 i = floor( u / lembar ), f = u / lembar - i - .5;
    float h = fract( sin( dot( i, vec2( 12.99, 78.23 ) ) + dot( floor( n.xz * 3.0 ), vec2( 3.7, 9.1 ) ) ) * 43758.5 ),
      g = fract( h * 57.31 ), j = fract( h * 193.7 );
    return normalize( n + k * ( ( h - .5 ) * .060 + f.x * ( g - .3 ) * .050 + .004 * sin( u.y * 3.1 + h * 6.0 ) )
      + vec3( 0.0, 1.0, 0.0 ) * ( ( g - .5 ) * .062 + f.y * ( j - .3 ) * .040 + .004 * sin( u.x * 2.7 + g * 6.0 ) ) );
  }`;
const RUANG = `
  {
    vec3 kN = inverseTransformDirection( normal, viewMatrix ), kV = normalize( vFogArah );
    float kD = - dot( kV, kN );
    vec3 kC = vec3( .03 );
    if ( abs( kN.y ) < .4 && kD > .02 ) {
      vec3 kT = normalize( vec3( - kN.z, 0.0, kN.x ) ), kP = cameraPosition + vFogArah;
      KAKI
      vec2 kU = vec2( dot( kP, kT ) / 4.3, ( kP.y - .15 ) / 3.45 );
      kU.x += .37 * floor( kU.y ) + .16 * sin( floor( kU.x ) * 2.4 );
      vec2 kI = floor( kU ), kF = kU - kI, kR = vec2( dot( kV, kT ), kV.y ) / vec2( 4.3, 3.45 );
      float kH = fract( sin( dot( kI, vec2( 41.3, 289.1 ) ) + floor( dot( kN.xz, vec2( 3.1, 5.7 ) ) ) ) * 7531.7 ),
        kG = fract( kH * 57.3 ), kJ = fract( kH * 193.7 ), kE = fract( kH * 911.3 );
      vec2 kS = ( step( 0.0, kR ) - kF ) / ( abs( kR ) + 1e-4 ) * sign( kR + 1e-6 );
      kS = abs( kS );
      float kZ = ( 4.2 + 3.0 * kG ) / kD, kM = min( kZ, min( kS.x, kS.y ) ), kB = kM * kD;
      vec2 kQ = kF + kR * kM;
      vec3 kW = mix( vec3( .50, .47, .42 ), vec3( .42, .45, .47 ), kG );
      kC = kM == kS.y ? ( kR.y > 0.0 ? vec3( .52 ) : vec3( .17, .155, .14 ) ) : kM == kZ ? kW * ( .75 + .25 * step( .4,
        fract( kQ.x * 1.5 + kH ) ) * step( kQ.y, .62 ) ) : kW * .85;
      kC *= mix( .05, .30, kJ * kJ ) * exp( - kB * .22 ) + .010;
      if ( kG > .80 ) kC += vec3( .09, .083, .07 ) + ( kM == kS.y && kR.y > 0.0 ? vec3( .52, .50,
        .45 ) * smoothstep( .10, .02, abs( kQ.x - .5 ) ) * smoothstep( .1, .5, kB ) : vec3( 0.0 ) );
      // tirai: sebagian kamar saja, tiap kamar beda. Kerai gulung berhenti di tinggi sembarang; tirai kain terkumpul di satu sisi, lipatannya tidak sama lebar
      if ( kJ < .46 ) {
        vec3 kL = kE < .28 ? vec3( .46, .43, .36 ) : kE < .5 ? vec3( .50, .50, .47 ) : kE < .62 ? vec3( .30, .16,
          .12 ) : kE < .76 ? vec3( .19, .25, .29 ) : kE < .86 ? vec3( .27, .29, .19 ) : vec3( .42, .37, .28 );
        kL *= .65 + .6 * fract( kH * 37.7 );
        float kO, kY;
        if ( kE < .5 ) {
          kO = smoothstep( -.006, .006, kF.y - ( .22 + .62 * kG ) );
          kY = .74 + .20 * kF.y;
          kY *= 1.0 - .38 * step( .28, kE ) * smoothstep( .28, .5,
            abs( fract( kF.y * 62.0 ) - .5 ) ) * ( 1.0 - smoothstep( .15, .5, fwidth( kF.y ) * 62.0 ) );
        }
        else {
          float kX = kH < .5 ? kF.x : 1.0 - kF.x, lb = .16 + .55 * kG;
          kO = smoothstep( .01, -.01, kX - lb - .03 * sin( kF.y * 5.0 + kH * 9.0 ) );
          float ft = kF.x * ( 5.0 + 5.0 * kE );
          kY = .72 + .16 * sin( ft * 6.283 + 2.1 * sin( ft * 2.3 + kH * 40.0 ) ) + .10 * sin( ft * 2.7 + kE * 20.0 );
        }
        kC = mix( kC, kL * kY * ( .55 + .35 * kF.y ), kO * .88 );
      }
      // lembar kaca: tebal debunya sendiri-sendiri, menumpuk di bibir bawah
      {
        vec2 kl = vec2( dot( kP, kT ), kP.y ) / vec2( 1.3, 1.55 );
        float kd = fract( sin( dot( floor( kl ), vec2( 12.99, 78.23 ) ) ) * 43758.5 );
        kC += vec3( .070, .072, .070 ) * ( .10 + .9 * kd * kd * kd );
      }
    }
    float kK = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) );
    vec3 kX = mix( vec3( 1.0 ), diffuseColor.rgb / max( kK, .002 ), .85 ) * clamp( kK * 9.0, .35, 1.0 );
    totalEmissiveRadiance += kC * kX * ( 1.0 - pow( 1.0 - max( kD, 0.0 ), 4.0 ) ) * .26;
    diffuseColor.rgb *= .35;
  }`;
// asal = letak map di dunia
export function kacaBerisi(m, asal = { x: 0, z: 0 }) {
  if (m.userData.kaca) return;
  m.userData.kaca = true;
  const polos = keadaan.enteng; // mutu "Super ringan": tanpa ruangan di baliknya
  const ringan = keadaan.hemat || keadaan.hp;
  m.metalness = 0.12;
  m.roughness = 0.05;
  m.envMapIntensity = 1.1;
  const lama = m.onBeforeCompile,
    k = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => {
    lama?.call(m, s, r);
    if (polos) {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * .05;
          diffuseColor.rgb *= .45;`,
      );
      return;
    }
    const miring = kerutLereng(s),
      kaki = miring ? `kP.y -= lereng( kP.xz - vec2( ${asal.x.toFixed(3)}, ${asal.z.toFixed(3)} ) );` : '',
      ruang = (ringan ? RUANG_RINGAN : RUANG).replace('KAKI', kaki);
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n#ifdef USE_FOG' + ruang + '\n#endif',
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
          material.specularColor = max( material.specularColor, vec3( ${ringan ? '.062, .066, .07' : '.088, .092, .096'} ) );`,
      ) // dua muka kaca memantul, jadi lebih dari 4%
      .replace(
        '#include <lights_fragment_maps>',
        ringan
          ? `#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
            {
              float kY = inverseTransformDirection( reflect( - geometryViewDir, geometryNormal ), viewMatrix ).y;
              float kL = dot( radiance, vec3( .3, .6, .1 ) ), kM = smoothstep( .04, .42, kY );
              radiance = mix( mix( vec3( kL ) * vec3( .82, 1.04, .94 ), radiance, .25 ) * .14, radiance, kM );
            }
#endif`
          : `#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && defined( USE_FOG )
            {
              vec3 kN = inverseTransformDirection( geometryNormal, viewMatrix ), kP = cameraPosition + vFogArah,
                kT = normalize( vec3( - kN.z, 0.0, kN.x ) + 1e-5 );
              if ( abs( kN.y ) < .5 ) kN = gfLendut( kN, kT, vec2( dot( kP, kT ), kP.y ), vec2( 1.3, 1.55 ) );
              vec3 kR = reflect( normalize( vFogArah ), kN );
              radiance = gfSeberang( kP, kR, gfAwan( gfAmbilLangit( normalize( vec3( kR.x, max( kR.y, .02 ), kR.z ) ),
                1.0 ), 1.0 ), 30.0, 1.9 );
              radiance = mix( radiance, vec3( dot( radiance, vec3( .3, .6, .1 ) ) ), .22 );
#ifdef KACAFILM // film gelap: pantulannya redup dan hampir tanpa garis siluet, seperti di rekaman gedung konvensi
              radiance = mix( radiance, vec3( .24, .27, .32 ), .55 ) * .34;
#endif
            }
#endif`,
      );
    if (!ringan)
      s.fragmentShader = s.fragmentShader.replace(
        'void main() {',
        `#ifdef USE_FOG${GLSL_SEBERANG}${GLSL_LENDUT}\n#endif\nvoid main() {`,
      );
    if (miring) s.fragmentShader = GLSL_LERENG() + s.fragmentShader;
  };
  m.customProgramCacheKey = () => k() + (polos ? '|gfkacapolos' : ringan ? '|gfkaca4' : '|gfkaca10');
  m.needsUpdate = true;
}
