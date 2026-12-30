// Shader muka gedung asrama: tirai, lampu kamar, daun jendela, jemuran, dan pantulan kaca, diundi dari letak gedung.
// Dipakai di onBeforeCompile bahan muka: shaderMuka(s)
import { GLSL_SEBERANG } from '../../tampilan/grafis/kaca.js';

// jm = jenis, nomor, letak di bidang (m); gs = ukuran kaca | engsel | geseran dan peluang
export function shaderMuka(s) {
  s.vertexShader = s.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
attribute vec4 jm; attribute vec4 gs; varying vec2 vJu; varying vec3 vJp; flat varying vec4 vJk; flat varying vec2 vJs;`,
    )
    .replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
        vec2 jO = vec2( 0.0 );
#ifdef USE_INSTANCING
        jO = floor( instanceMatrix[3].xz * 3.0 );
#endif
        float jH = fract( sin( dot( vec3( jO, jm.y ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ),
          jU = fract( sin( dot( jO, vec2( 41.37, 17.93 ) ) ) * 9271.31 ),
          jA = jm.x == 2.0 && jH < .14 + .26 * jU ? .16 + .75 * fract( jH * 311.7 ) : 0.0;
        if ( jA > 0.0 ) objectNormal = vec3( objectNormal.x * cos( jA ), - sin( jA ), 0.0 );
        vJk = vec4( jm.x, jH, jU, jA );
        vJu = jm.zw;
        vJs = gs.xy;`,
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
        if ( jA > 0.0 ) {
          vec2 d = transformed.xy - gs.xy;
          float e = sign( gs.x );
          transformed.xy = gs.xy + vec2( d.x * cos( jA ) - e * d.y * sin( jA ), d.y * cos( jA ) + e * d.x * sin( jA ) );
        }
        else if ( jm.x > 3.5 && jm.x < 7.5 ) transformed += gs.xyz * step( jH, gs.w * ( .45 + 1.1 * jU ) );
        vJp = transformed;`,
    );
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec2 vJu; varying vec3 vJp; flat varying vec4 vJk; flat varying vec2 vJs;',
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
        float jKaca = 0.0;
        {
          float j1 = fract( vJk.y * 57.31 ), j2 = fract( vJk.y * 193.7 ), j3 = fract( vJk.y * 711.1 ),
            jw = fwidth( vJu.x ) + fwidth( vJu.y );
          if ( vJk.x > .5 && vJk.x < 2.5 ) {
            bool bs = vJk.x > 1.5;
            vec2 z = bs ? vec2( .63, .804 ) : vJs, q = z * .5 - abs( vJu );
            float lk = min( q.x, q.y ), bk = 1.0 - smoothstep( .038, .038 + jw, lk );
            if ( ! bs ) {
              if ( z.x > 1.5 ) {
                bk = max( bk, 1.0 - smoothstep( .028, .028 + jw, abs( abs( vJu.x ) - .385 ) ) );
                bk = max( bk, 1.0 - smoothstep( .028, .028 + jw, abs( vJu.y - z.y * .20 ) ) );
              }
              else bk = max( bk, 1.0 - smoothstep( .022, .022 + jw, abs( vJu.y + z.y * .10 ) ) );
            }
            // kamar gelap; sebagian bertirai, dari balik kaca warnanya redup
            vec3 r = vec3( .0105, .0100, .0098 ) * ( .7 + .9 * smoothstep( - .5, .5, - vJu.y / z.y ) );
            float ty = vJk.z * .38 + .34,
              lp = .5 + .5 * sin( vJu.x * 78.0 + j2 * 9.0 + 2.2 * sin( vJu.x * 21.0 + j3 * 6.0 ) );
            // lampu kamar menyala
            if ( j1 > .955 ) r = vec3( .30, .255, .17 ) * ( .55 + .6 * smoothstep( - .5, .5,
              vJu.y / z.y ) ) * ( .7 + .3 * step( - .1, vJu.x * ( j2 - .5 ) * 9.0 ) );
            if ( j1 < ty ) {
              vec3 t = j2 < .34 ? vec3( .17, .150, .115 ) : j2 < .52 ? vec3( .13, .135, .135 ) : j2 < .66 ? vec3( .125,
                .078, .062 ) : j2 < .80 ? vec3( .062, .085, .098 ) : j2 < .9 ? vec3( .085, .095, .062 ) : vec3( .22,
                .215, .20 );
              float tp = j3 < .45 ? 1.0 : j3 < .75 ? step( ( j2 - .5 ) * z.x * .5,
                vJu.x * ( j2 > .5 ? 1.0 : - 1.0 ) + z.x * .02 ) : step( z.y * ( j2 - .55 ), vJu.y );
              t *= .70 + 1.25 * j3 * j3;
              float mb = j2 < .30 ? 1.0 - .55 * smoothstep( .30, .5,
                abs( fract( vJu.y * 15.0 ) - .5 ) ) * ( 1.0 - smoothstep( .10, .35, jw * 15.0 ) ) : .42 + .62 * lp;
              r = mix( r, t * mb * ( .62 + .5 * smoothstep( - .5, .5, vJu.y / z.y ) ), tp * .9 );
            }
            if ( bs ) r += .010 + .030 * j2 * j2; // daun yang terbuka lebih berdebu
            // debu di kaca, tebal di bibir bawah
            r += vec3( .020, .021, .021 ) * j3 * j3 + .035 * smoothstep( .10, .0, q.y ) * j2;
            // barang di ambang
            if ( ! bs && j3 > .90 && vJu.y < - z.y * .24 ) r = mix( r, vec3( .10, .09, .08 ) * ( .4 + j2 ),
              step( abs( vJu.x - ( j1 - .5 ) * .3 ), .10 + .09 * j2 ) * .8 );
            {
              vec3 ks = mix( vec3( .034, .029, .026 ), vec3( .085, .080, .074 ), smoothstep( .0, .035,
                bk > .5 ? .038 - lk : 0.0 ) * .7 );
              r *= 1.0 - .55 * smoothstep( .16, .038, ( z.y * .5 - vJu.y ) ) * float( ! bs );
              diffuseColor.rgb = mix( r, ks, bk );
            }
            /* bibir kusen kena cahaya, ambang atas menaungi kaca */ jKaca = 1.0 - bk * .8;
          }
          else if ( vJk.x == 4.0 ) {
            diffuseColor.rgb *= .72 + .34 * j1;
            if ( abs( vJu.x ) < 1.0 ) {
              float d = length( vJu - vec2( - .08, 0.0 ) ), kp = 1.0 - smoothstep( .215, .215 + jw, d ),
                rg = smoothstep( .3, .7, abs( fract( d * 26.0 ) - .5 ) * 2.0 );
              rg = mix( rg, .5, smoothstep( .012, .03, jw ) );
              diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .045, .047, .05 ) * ( .6 + 1.5 * rg ), kp );
              diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .20, .13, .08 ), .28 * j2 * smoothstep( .1, - .28,
                vJu.y ) );
            }
          }
          else if ( vJk.x == 5.0 ) {
            vec3 k = j1 < .2 ? vec3( .58, .57, .54 ) : j1 < .36 ? vec3( .045, .060, .11 ) : j1 < .50 ? vec3( .035,
              .035, .038 ) : j1 < .62 ? vec3( .30, .055, .05 ) : j1 < .74 ? vec3( .13, .20,
              .24 ) : j1 < .86 ? vec3( .27, .24, .17 ) : vec3( .10, .15, .09 );
            diffuseColor.rgb *= k * ( .78 + .30 * sin( vJu.x * 14.0 + j2 * 6.0 ) * sin( vJu.x * 5.0 + j3 * 6.0 ) );
            if ( vJu.y < ( j2 - .35 ) * .5 || abs( vJu.x - .5 ) > .5 - .10 * step( vJu.y, .62 ) ) discard;
          }
          // cat dinding berpita: putih, abu muda, putih kusam, abu di kaki; tiap gedung umurnya beda
          else if ( vJk.x > 7.5 ) {
            float y = vJp.y, w = fwidth( y ), a = smoothstep( 9.02 - w, 9.02 + w, y ), b = smoothstep( 5.92 - w,
              5.92 + w, y ), c = smoothstep( 2.98 - w, 2.98 + w, y ), d = smoothstep( .34 - w, .34 + w, y );
            vec3 k = mix( mix( mix( vec3( .33, .345, .36 ), vec3( .90, .895, .875 ), c ), vec3( .715, .735, .745 ),
              b ), vec3( .98, .975, .955 ), a );
            k = mix( vec3( .14, .14, .14 ), k, d );
            diffuseColor.rgb *= k * mix( vec3( .99, 1.0, 1.02 ), vec3( .83, .82, .80 ), vJk.z );
            float g = min( min( abs( y - 9.02 ), abs( y - 5.92 ) ), abs( y - 2.98 ) );
            diffuseColor.rgb *= 1.0 - .12 * ( 1.0 - smoothstep( .008, .018 + w, g ) ) * ( 1.0 - smoothstep( .06, .2,
              w ) );
            // petak yang pernah dicat ulang, sapuan cat lama, dan kabel hitam tempel: tiap gedung dan tiap lajur beda
            float bz = floor( vJp.z / 1.17 + 40.0 ), lt = floor( y / 3.12 ), r1 = fract( sin( dot( vec3( bz, lt,
              vJk.z * 91.0 + sign( vJp.x ) ), vec3( 12.99, 78.23, 37.7 ) ) ) * 43758.5 ), r2 = fract( r1 * 57.31 ),
              r3 = fract( sin( bz * 7.13 + vJk.z * 311.0 + sign( vJp.x ) * 3.7 ) * 4375.5 ),
              wz = fwidth( vJp.z ) + .002;
            float ptk = step( r1, .05 + .20 * vJk.z ) * smoothstep( 0.0, .03 + w,
              y - lt * 3.12 - .35 * r2 ) * smoothstep( 0.0, .03 + w, lt * 3.12 + 1.2 + 1.8 * r2 - y );
            diffuseColor.rgb = mix( diffuseColor.rgb, dot( diffuseColor.rgb, vec3( .333 ) ) * mix( vec3( .80, .82,
              .83 ), vec3( 1.16, 1.14, 1.08 ), r2 ), ptk * .60 );
            diffuseColor.rgb *= 1.0 + .035 * ( r3 - .5 );
            float kb = step( r3, .12 ),
              zk = ( fract( vJp.z / 1.17 + 40.0 ) - .12 - .5 * r2 * 0.0 ) * 1.17 + .012 * sin( y * 1.9 + r3 * 40.0 );
            diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .03 ), kb * step( y,
              4.0 + 8.0 * fract( r3 * 31.0 ) ) * ( 1.0 - smoothstep( .009, .009 + wz, abs( zk ) ) ) * min( 1.0,
              .03 / wz ) * .85 );
            diffuseColor.rgb *= 1.0 - .05 * smoothstep( .5, .0, 12.4 - y );
          }
        }`,
    );
  // kaca kamar memantulkan langit, pohon, atau gedung di seberangnya; tiap lembar duduknya sedikit lain, jadi yang satu terang dan yang lain gelap
  s.fragmentShader = s.fragmentShader
    .replace('void main() {', `#ifdef USE_FOG${GLSL_SEBERANG}\n#endif\nvoid main() {`)
    .replace(
      '#include <lights_physical_fragment>',
      `#include <lights_physical_fragment>
	if ( jKaca > .5 ) material.specularColor = max( material.specularColor, vec3( .070, .074, .078 ) );`,
    )
    .replace(
      '#include <lights_fragment_maps>',
      `#include <lights_fragment_maps>
#if defined( USE_FOG ) && defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
        if ( jKaca > .5 ) {
          float j2 = fract( vJk.y * 91.7 ), j3 = fract( vJk.y * 377.3 );
          vec3 kN = normalize( inverseTransformDirection( geometryNormal,
            viewMatrix ) + vec3( ( j2 - .5 ) * .10 + vJu.x * ( j3 - .4 ) * .10,
            ( j3 - .42 ) * .16 + vJu.y * ( j2 - .4 ) * .06, ( j2 - .5 ) * .10 + vJu.x * ( j3 - .4 ) * .10 ) ),
            kR = reflect( normalize( vFogArah ), kN );
          radiance = gfSeberang( cameraPosition + vFogArah, kR, gfAmbilLangit( normalize( vec3( kR.x, max( kR.y, .02 ),
            kR.z ) ), 3.0 ), 24.0, 1.0 );
        }
#endif`,
    );
}
