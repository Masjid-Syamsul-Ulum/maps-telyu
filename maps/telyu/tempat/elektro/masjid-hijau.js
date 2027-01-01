// Lantai hijau di bawah atap lengkung Masjid Syamsul Ulum, untuk Tinggi dan Ultra: cat epoksi tua yang aus di jalur orang lewat.
//   bahanHijau(T, K, foto)   bahan 'lantaihijau' (ramp dan jalur selatan) dan 'lantaiaula' (lantai aula)
// Kilap aula dihitung dari atapnya sendiri: pantulan langit biasa membuat lantai di bawah atap jadi kebiruan. Arah pantul
// tiap titik dicari jatuhnya: lembar tembus cahaya di tengah, seng gelap di kiri kanannya, atau bukaan terang di tepi.
import { DALAM } from '../../tampilan/grafis/dalam.js';

const GLSL = `
float aulaAcak( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
float aulaDerau( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( aulaAcak( i ), aulaAcak( i + vec2( 1.0, 0.0 ) ), f.x ), mix( aulaAcak( i + vec2( 0.0, 1.0 ) ), aulaAcak( i + 1.0 ), f.x ), f.y );
}
vec2 aulaLetak( vec2 w ) { return vec2( dot( w, vec2( ${DALAM.U} ) ), dot( w, vec2( ${DALAM.T} ) ) ); }
// bekas orang lewat, 0..1: dari tepi timur ke tangga masjid, dan dari tangga ke tempat wudu di utara
float aulaJalur( vec2 p, float goyang ) {
  float a = abs( p.x + 2.5 + 1.6 * sin( p.y * .21 ) + goyang * 3.0 ), b = abs( p.y - 22.4 - .12 * p.x + goyang * 2.4 );
  float c = abs( p.x - 8.6 + goyang * 2.0 );
  return max( max( 1.0 - smoothstep( .3, 3.4, a ), .9 - .9 * smoothstep( .2, 2.3, b ) ), .6 - .6 * smoothstep( .2, 1.7, c ) );
}
// terang yang datang dari arah pantul r di titik p; lebar = kaburnya pantulan
vec3 aulaPantul( vec2 p, vec3 r, float lebar ) {
  float n = max( r.y, .015 );
  vec2 atas = p + r.xz * ( 7.4 / n ), tepi = p + r.xz * ( 3.5 / n );
  float l = lebar * ( .9 + .13 * 7.4 / n );
  float luar = max( max( smoothstep( 13.9 - l, 13.9 + l, abs( tepi.x ) ), smoothstep( 42.5 - l, 42.5 + l, tepi.y ) ), 0.0 );
  float masjid = 1.0 - smoothstep( 18.6 - l * 1.5, 18.6 + l * 1.5, atas.y );
  float lembar = smoothstep( -l, l, 4.2 - abs( atas.x ) );
  vec3 atap = mix( vec3( .075, .07, .062 ), vec3( .95, .9, .84 ), lembar );
  // di luar: pohon di dekat cakrawala, langit di atasnya
  vec3 sana = mix( vec3( .26, .3, .2 ), vec3( .95, 1.0, 1.05 ), smoothstep( .02, .2, r.y ) );
  return mix( mix( atap, sana, luar ), vec3( .2, .17, .14 ), masjid );
}`;

export function bahanHijau(T, K, foto) {
  const baru = o =>
    new T.MeshStandardMaterial({
      vertexColors: true,
      map: foto(T, 'hijau.webp', [100, 113, 92]),
      roughness: 0.62,
      ...o,
    });
  K.BAHAN.lantaihijau = ['lantaihijau', baru(), 7];
  const m = baru({ roughness: 0.9, envMapIntensity: 0 });
  m.defines = { ...m.defines, GF_MULUS: '' };
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec3 aulaV = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
        vec2 aulaP = aulaLetak( ( cameraPosition + aulaV ).xz - vec2( ${DALAM.pusat.map(v => v.toFixed(1))} ) );
        // derau memanjang searah sapuan catnya, dari selebar ruangan sampai sejengkal, supaya tepi ausnya robek dan tidak mulus
        float aulaA = aulaDerau( aulaP * vec2( .19, .33 ) + 3.0 ) - .5, aulaB = aulaDerau( aulaP * vec2( .7, 1.9 ) ) - .5;
        float aulaC = aulaDerau( aulaP * vec2( 3.1, 9.0 ) ) - .5, aulaD = aulaDerau( aulaP * vec2( 9.0, 31.0 ) ) - .5;
        float aulaR = aulaB * .5 + ( aulaC * .5 + aulaD * .35 ) * exp( - length( aulaV ) * .06 );
        float aulaAus = smoothstep( .12, .95, aulaJalur( aulaP, aulaA ) * .72 + aulaA * .5 + aulaR * .8 );
        float aulaTerang = dot( diffuseColor.rgb, vec3( .33 ) );
        // ausnya memudar ke semen krem; yang jarang diinjak dan kena hujan di tepi timur tetap hijau kebiruan
        diffuseColor.rgb = mix( diffuseColor.rgb, aulaTerang * vec3( 1.5, 1.26, .9 ), aulaAus * .62 );
        diffuseColor.rgb *= 1.0 + aulaA * .16 + aulaR * .12;
        diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( .84, 1.12, 1.06 ), smoothstep( 37.0, 42.0, aulaP.y ) * ( 1.0 - aulaAus ) );`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 e = normalize( aulaV ), r = reflect( e, vec3( 0.0, 1.0, 0.0 ) );
          float butir = ( aulaR + aulaA * .3 ) * .05;
          r = normalize( r + vec3( butir, 0.0, - butir ) );
          r.xz = aulaLetak( r.xz );
          float f = .035 + .6 * pow( 1.0 - clamp( - e.y, 0.0, 1.0 ), 4.5 );
          totalEmissiveRadiance += aulaPantul( aulaP, r, .8 ) * f * mix( .55, .2, aulaAus ) * ( 1.0 + aulaR * .8 );
        }`,
      );
  };
  m.customProgramCacheKey = () => 'lantaiaula3';
  K.BAHAN.lantaiaula = ['lantaiaula', m, 7];
}
