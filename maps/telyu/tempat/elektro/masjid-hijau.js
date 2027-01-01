// Lantai hijau di bawah atap lengkung Masjid Syamsul Ulum, untuk Tinggi dan Ultra: cat epoksi tua yang aus di jalur orang lewat.
//   bahanHijau(T, K, foto)   bahan 'lantaihijau' (ramp dan jalur selatan) dan 'lantaiaula' (lantai aula)
// Kilap aula dihitung dari atapnya sendiri: pantulan langit biasa membuat lantai di bawah atap jadi kebiruan. Arah pantul
// tiap titik dicari jatuhnya: lembar tembus cahaya di tengah, seng gelap di kiri kanannya, atau bukaan terang di tepi.
import { undi as acak } from '../../perkakas/fasad.js';
import { bersama } from '../../tampilan/grafis/inti.js';
import { DALAM } from '../../tampilan/grafis/dalam.js';

const GLSL = `
uniform vec4 aulaPusat; // pusat masjid di dunia; petanya sendiri bisa bergeser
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
float aulaKotak( vec2 p, vec2 r ) { vec2 d = abs( p ) - r; return length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ); }
// gelap di kaki tiang, papan sekat, dan loker: 0 di tempat bersentuhan, 1 jauh darinya. Letaknya sama dengan masjid.js dan masjid-rincian.js
float aulaKaki( vec2 p ) {
  vec2 a = vec2( abs( p.x ), mod( p.y - 17.2, 4.4 ) - 2.2 );
  float tiang = min( aulaKotak( a - vec2( 11.7, 0.0 ), vec2( .2 ) ), aulaKotak( a - vec2( 13.7, 0.0 ), vec2( .16 ) ) );
  float papan = p.y > 21.6 && p.y < 30.4 ? aulaKotak( a - vec2( 11.2, 0.0 ), vec2( .05, 1.42 ) ) : 9.0;
  float loker = aulaKotak( vec2( p.x - 11.7, abs( p.y - 26.0 ) - 6.6 ), vec2( .2, 1.34 ) );
  return ( 1.0 - .62 * exp( - max( tiang, 0.0 ) * 5.0 ) ) * ( 1.0 - .6 * exp( - max( papan, 0.0 ) * 3.2 ) ) * ( 1.0 - .7 * exp( - max( loker, 0.0 ) * 1.9 ) );
}
// terang yang datang dari arah pantul r di titik p; lebar = kaburnya pantulan
vec3 aulaPantul( vec2 p, vec3 r, float lebar ) {
  float n = max( r.y, .015 );
  vec2 atas = p + r.xz * ( 7.4 / n ), tepi = p + r.xz * ( 3.5 / n );
  float l = lebar * ( .9 + .13 * 7.4 / n );
  float luar = max( max( smoothstep( 13.9 - l, 13.9 + l, abs( tepi.x ) ), smoothstep( 42.5 - l, 42.5 + l, tepi.y ) ), 0.0 );
  float masjid = 1.0 - smoothstep( 18.6 - l * 1.5, 18.6 + l * 1.5, atas.y );
  float lembar = smoothstep( -l, l, 4.2 - abs( atas.x ) );
  vec3 atap = mix( vec3( .075, .07, .062 ), vec3( .3, .28, .26 ), lembar );
  // di luar: pohon di dekat cakrawala, langit di atasnya
  vec3 sana = mix( vec3( .3, .4, .3 ), vec3( .66, .76, .8 ), smoothstep( .0, .16, r.y ) );
  return mix( mix( atap, sana, luar ), vec3( .2, .17, .14 ), masjid );
}`;

// debu, bercak tangan, dan goresan pendek ke segala arah; satu gambar 1,6 m
function debu(T) {
  const N = 512,
    k = document.createElement('canvas');
  k.width = k.height = N;
  const g = k.getContext('2d');
  g.fillStyle = '#ecebe7';
  g.fillRect(0, 0, N, N);
  for (let i = 0; i < 130; i++) {
    const [a, b, r] = [N * acak(i, 1, 331), N * acak(i, 2, 331), 14 + 90 * acak(i, 3, 331) ** 2];
    for (const x of [a, a - N, a + N])
      for (const y of [b, b - N, b + N]) {
        const w = g.createRadialGradient(x, y, 0, x, y, r);
        w.addColorStop(0, acak(i, 4, 331) > 0.35 ? 'rgba(104,92,74,.13)' : 'rgba(255,255,255,.16)');
        w.addColorStop(1, 'rgba(160,150,130,0)');
        g.fillStyle = w;
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
  }
  for (let i = 0; i < 240; i++) {
    const [x, y, a, l] = [
      N * acak(i, 5, 331),
      N * acak(i, 6, 331),
      6.3 * acak(i, 7, 331),
      3 + 26 * acak(i, 8, 331) ** 3,
    ];
    g.strokeStyle = `rgba(${acak(i, 9, 331) > 0.4 ? '70,60,48' : '255,255,255'},${(0.1 + 0.3 * acak(i, 10, 331)).toFixed(2)})`;
    g.lineWidth = 0.6 + 0.9 * acak(i, 11, 331);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a));
    g.stroke();
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function bahanHijau(T, K, foto) {
  const baru = o =>
    new T.MeshStandardMaterial({
      vertexColors: true,
      map: foto(T, 'hijau.webp', [92, 105, 76]),
      roughness: 0.62,
      ...o,
    });
  K.BAHAN.lantaihijau = ['lantaihijau', baru(), 7];
  const m = baru({ roughness: 0.9, envMapIntensity: 0, color: new T.Color(0.43, 0.43, 0.43) });
  m.defines = { ...m.defines, GF_MULUS: '' };
  m.onBeforeCompile = s => {
    s.uniforms.aulaPusat = bersama.gfDalamL;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec3 aulaV = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
        vec2 aulaP = aulaLetak( ( cameraPosition + aulaV ).xz - aulaPusat.xz );
        // derau ke segala arah, dari selebar ruangan sampai sejengkal, supaya tepi ausnya robek dan tidak mulus
        float aulaA = aulaDerau( aulaP * .23 + 3.0 ) - .5, aulaB = aulaDerau( aulaP * vec2( .9, 1.2 ) ) - .5;
        float aulaC = aulaDerau( aulaP.yx * 4.3 + 7.0 ) - .5, aulaD = aulaDerau( aulaP * 17.0 ) - .5;
        float aulaR = aulaB * .5 + ( aulaC * .5 + aulaD * .35 ) * exp( - length( aulaV ) * .06 );
        float aulaAus = smoothstep( .12, .95, aulaJalur( aulaP, aulaA ) * .72 + aulaA * .5 + aulaR * .8 );
        float aulaTerang = dot( diffuseColor.rgb, vec3( .33 ) );
        // ausnya memudar ke semen krem; yang jarang diinjak dan kena hujan di tepi timur tetap hijau kebiruan
        diffuseColor.rgb = mix( diffuseColor.rgb, aulaTerang * vec3( 1.5, 1.26, .9 ), aulaAus * .62 );
        diffuseColor.rgb *= ( 1.0 + aulaA * .3 + aulaR * .16 ) * aulaKaki( aulaP );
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
          float f = .02 + .5 * pow( 1.0 - clamp( - e.y, 0.0, 1.0 ), 5.0 );
          totalEmissiveRadiance += aulaPantul( aulaP, r, .8 ) * f * mix( .26, .08, aulaAus ) * ( 1.0 + aulaR * 1.8 ) * aulaKaki( aulaP );
        }`,
      );
  };
  m.customProgramCacheKey = () => 'lantaiaula6';
  K.BAHAN.lantaiaula = ['lantaiaula', m, 7];
  // besi, papan, dan loker di bawah atap aula: berdebu dan bergores, lebih gelap karena kamera di sana membuka pajanannya (dalam.js)
  const t = new T.MeshStandardMaterial({
    vertexColors: true,
    map: debu(T),
    roughness: 0.8,
    color: new T.Color(0.43, 0.43, 0.43),
  });
  t.defines = { ...t.defines, GF_MULUS: '' };
  K.BAHAN.tembokteduh = ['tembokteduh', t, 1.6];
}
