// Bahan dan shader untuk menara, lahan, dan bidang jauh (mats).
// Cara pakai: buatBahan(bersama), dipanggil berurutan oleh ../buildings.js.
// Mengubah isi shader harus menaikkan kunci di beri().
import { GLSL_SEBERANG } from '../../tampilan/grafis/kaca.js';

export function buatBahan(bersama) {
  const {
    T,
    petaPantul,
    ringkas,
    O,
    gambar,
    tRinci,
    tPanel,
    tRing,
    tKaca,
    tKacaN,
    tPita,
    tKisi,
    tKusam,
    tAneka,
    tJaring,
    tAsrama,
    tAtap,
    tLahan,
    tJauh,
  } = bersama;

  // ================= BAHAN DAN MESH =================
  const std = o => new T.MeshStandardMaterial(o),
    beri = (m, nama, f) => {
      const l = m.onBeforeCompile;
      m.onBeforeCompile = (s, r) => {
        l?.call(m, s, r);
        f(s);
      };
      const k = m.customProgramCacheKey?.bind(m);
      m.customProgramCacheKey = () => nama;
      return m;
    };
  // tiap lembar kaca menara: miring sedikit, rona sendiri, beberapa bertirai gulung. Lembar dikenali dari uv yang
  // tidak berulang (16 lembar x 2 lantai)
  const KACALEMBAR = `vec4 lembarIsi() {
      vec2 u = vMapUv * vec2( 16.0, 2.0 ), i = floor( u ), f = u - i;
      float b = f.y < .325 ? 2.0 : f.y < .66 ? 1.0 : 0.0, h = fract( sin( dot( vec3( i, b ), vec3( 12.9898, 78.233,
        37.719 ) ) ) * 43758.5453 );
      return vec4( h, fract( h * 57.31 ), fract( h * 193.7 ), b );
    }
    vec3 lembarMiring( vec3 n ) {
      vec4 h = lembarIsi();
      vec3 up = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz, tg = normalize( cross( up, n ) );
      vec2 f = fract( vMapUv.x * 16.0 ) * vec2( 1.0, 0.0 ) + vec2( - .5, 0.0 );
      return normalize( n + tg * ( ( h.x - .5 ) * .009 + f.x * ( h.z - .5 ) * .008 ) + up * ( ( h.y - .5 ) * .010 ) );
    }
    void lembarWarna( inout vec3 c, float a ) {
      if ( a < .8 ) return;
      vec4 h = lembarIsi();
      vec2 f = fract( vMapUv * vec2( 16.0, 2.0 ) );
      float px = fwidth( vMapUv.x * 16.0 ), kasar = 1.0 - smoothstep( .25, .9, px );
      float tb = min( f.x, 1.0 - f.x ), rk = ( 1.0 - smoothstep( .022, .022 + px * 1.2,
        tb ) ) * ( 1.0 - smoothstep( .5, 1.4, px ) ), fy = fwidth( vMapUv.y * 2.0 ), lt = ( 1.0 - smoothstep( .004,
        .004 + fy * 1.2, abs( f.y - .665 ) ) ) * ( 1.0 - smoothstep( .02, .06, fy ) );
      if ( h.w > 1.5 ) {
        c *= vec3( 2.20, 1.55, 1.32 ) * ( .93 + .14 * h.x * kasar ) * ( 1.0 - .55 * rk );
        return;
        /* pita di muka pelat lantai: hijau pucat keabuan */
      }
      c *= .94 + .13 * h.y * kasar;
      c = mix( c, c * vec3( .92, .98, 1.05 ), h.z );
      float gd = step( .955, h.x ) * step( .33 + .5 * h.y, f.y ) * kasar;
      c = mix( c, vec3( .075, .125, .125 ), gd * .12 );
      c = mix( c, vec3( .10, .15, .15 ), rk * .45 );
      c = mix( c, vec3( .15, .26, .28 ), lt * .75 );
    }
`;
  // alfa peta warna = seberapa logam (.6 rangka .. 1 kaca)
  const kacaS = o => {
    const m = std({ vertexColors: true, metalness: 1, envMap: petaPantul, ...o });
    m.userData.pantul = true;
    return beri(m, 'tultkaca10' + o.roughness + (ringkas ? 'r' : ''), s => {
      // kaca dilihat dari bawah memantulkan langit di atas asrama: pita gelap jadi biru kehijauan (f2); dilihat datar ke barat lebih gelap (b24)
      if (o.roughness < 0.05)
        s.fragmentShader = s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
#ifdef USE_FOG
            {
              float nk = smoothstep( .02, .30, normalize( vFogArah ).y ), gk = 1.0 - smoothstep( .03, .16,
                diffuseColor.g );
              diffuseColor.rgb = diffuseColor.rgb * mix( vec3( .84, .80, .78 ), mix( vec3( .56, .54, .52 ), vec3( .74,
                .86, .78 ), gk ), nk ) + ( vec3( .004, .008, .006 ) * nk + vec3( .003, .010,
                .007 ) * ( 1.0 - nk ) ) * gk;
            }
#endif`,
        );
      if (!ringkas && o.roughness < 0.05)
        s.fragmentShader = s.fragmentShader
          .replace('void main() {', KACALEMBAR + 'void main() {')
          .replace(
            '#include <color_fragment>',
            '#include <color_fragment>\n\tlembarWarna( diffuseColor.rgb, sampledDiffuseColor.a );',
          )
          .replace(
            '#include <normal_fragment_maps>',
            '#include <normal_fragment_maps>\n\tnormal = lembarMiring( normal );',
          );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
            float kacaA = clamp( ( sampledDiffuseColor.a - .6 ) * 2.5, 0.0, 1.0 );
            float roughnessFactor = mix( .6, roughness, smoothstep( .1, .5, kacaA ) );`,
        )
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * kacaA;');
      // pantulan: awan yang sama dengan langit di layar, garis cakrawala berpohon, dan kampus di bawahnya dari peta
      // pantul. Lembar yang miring mematahkannya
      // kaca menara berlapis: birunya lebih pekat dari langit dan awannya samar; jendela kakinya gelap kelabu, seperti di rekaman
      const kilap = o.roughness < 0.05 ? '.030, .074, .080' : '.045, .050, .052',
        ronaLangit =
          o.roughness < 0.05
            ? `mix( lg, vec3( dt ) * vec3( .62, 1.02, 1.42 ), .55 ) * 1.12
                  * mix( .82, 1.48, smoothstep( .60, .96, lg.r / max( lg.b, 1e-3 ) ) )`
            : 'mix( lg, vec3( dt ), .7 ) * .30';
      if (!ringkas)
        s.fragmentShader = s.fragmentShader
          .replace('void main() {', `#ifdef USE_FOG${GLSL_SEBERANG}\n#endif\nvoid main() {`)
          .replace(
            '#include <lights_physical_fragment>',
            `#include <lights_physical_fragment>
              material.specularColor = max( material.specularColor, vec3( ${kilap} ) * step( .5, kacaA ) );`,
          )
          .replace(
            '#include <lights_fragment_maps>',
            `#include <lights_fragment_maps>
#if defined( USE_FOG ) && defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
              {
                vec3 kR = inverseTransformDirection( reflect( - geometryViewDir, normal ), viewMatrix ),
                  kP = cameraPosition + vFogArah;
                vec3 lg = gfAmbilLangit( normalize( vec3( kR.x, max( kR.y, .015 ), kR.z ) ), 1.6 );
                float dt = dot( lg, vec3( .3, .6, .1 ) );
                lg = ${ronaLangit};
                vec3 jh = gfSeberang( kP, kR, lg, ${o.roughness < 0.05 ? '95.0, 1.0' : '34.0, 1.0'} );
                radiance = ${o.roughness < 0.05 ? 'mix( radiance, jh, smoothstep( -.10, -.02, kR.y ) )' : 'jh'};
              }
#endif`,
          );
    });
  };
  // dinding lantai dasar menara mundur 2 m di bawah gelang: teduh, makin gelap ke langit-langit
  const teduhS = (m, nama) =>
    beri(m, nama, s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTd;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTd = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTd;').replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
          {
            float tD = ( 1.0 - smoothstep( 34.9, 35.2, distance( vTd.xz, vec2( ${O[0]}, ${O[1]} ) ) ) )
              * step( vTd.y, 4.76 ) * step( 27.0, distance( vTd.xz, vec2( ${O[0]}, ${O[1]} ) ) );
            float tK = mix( 1.0, mix( .66, .40, smoothstep( .3, 4.6, vTd.y ) ), tD );
            reflectedLight.indirectDiffuse *= tK;
            reflectedLight.directDiffuse *= tK;
            reflectedLight.indirectSpecular *= tK;
            reflectedLight.directSpecular *= tK;
          }`,
      );
    });
  // rincian tanah dari data/gambar/tanah.jpg (semak, tanah kering, sawah), tiga ukuran supaya ulangannya tidak terbaca
  const TANAH = `uniform sampler2D tTanah;
    varying vec2 vLh;
    vec3 tnh( vec2 p ) {
      vec3 a = texture2D( tTanah, p / 23.0 ).rgb, b = texture2D( tTanah, vec2( p.y * .83 + p.x * .56,
        p.y * .56 - p.x * .83 ) / 61.0 ).rgb, c = texture2D( tTanah, vec2( p.x * .94 - p.y * .34,
        p.x * .34 + p.y * .94 ) / 190.0 ).rgb;
      return clamp( .5 + ( a - .5 ) * .85 + ( b - .5 ) * .75 + ( c - .5 ) * .6, 0.0, 1.0 );
    }
    // c = warna dari peta, hj = seberapa hijau, k = kekuatan rincian
    vec3 semakin( vec3 c, vec3 t, float hj, float k ) {
      float a = mix( t.g, t.r, hj );
      vec3 gelap = mix( vec3( .52, .50, .50 ), vec3( .34, .44, .40 ), hj ), terang = mix( vec3( 1.46, 1.42, 1.36 ),
        vec3( 1.95, 1.72, 1.30 ), hj );
      return c * mix( vec3( 1.0 ), mix( gelap, terang, a ), k );
    }`;
  const tanahS = (m, nama, isi) =>
    beri(m, nama, s => {
      s.uniforms.tTanah = { value: gambar.tanah };
      s.uniforms.tRinci = { value: tRinci };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vLh;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLh = position.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tRinci;\n' + TANAH)
        .replace('#include <map_fragment>', isi);
    });
  const lahanS = m =>
    tanahS(
      m,
      'tultlahan5',
      `#include <map_fragment>
        {
          float rJ = clamp( ( sampledDiffuseColor.a - .4 ) / .6, 0.0, 1.0 );
          vec4 rA = texture2D( tRinci, vLh / 1.9 ), rB = texture2D( tRinci, vec2( vLh.y, - vLh.x ) / 8.3 ),
            rC = texture2D( tRinci, vLh / 31.0 );
          vec3 tn = tnh( vLh );
          float rH = mix( .45 + 1.1 * mix( rA.g, rB.g, .35 ), .62 + .76 * rA.r, rJ );
          diffuseColor.rgb *= rH * ( .80 + .40 * rB.b );
          diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 1.04, .99, .87 ), vec3( .88, 1.0, .80 ), smoothstep( .36,
            .62, rC.b * .55 + rB.b * .45 ) ), rJ * .55 );
          diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 1.06, 1.12, .64 ), rJ );
          diffuseColor.rgb = semakin( diffuseColor.rgb, tn, smoothstep( -.10, .22,
            ( diffuseColor.g - diffuseColor.r ) / max( diffuseColor.g, .01 ) ), mix( .30, .92, rJ ) );
          // rumput kering itu cokelat kusam, bukan jingga
          {
            float cL = dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) );
            diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.04, 1.0, .86 ) * cL, .5 * smoothstep( -.04, .22,
              ( diffuseColor.r - diffuseColor.g ) / max( diffuseColor.r, .01 ) ) );
          }
          diffuseColor.a = 1.0;
        }`,
    );
  // peta lahan jauh kasar, jadi tepinya digoyang sedikit; alfa: .5 sawah, .75 semak dan tanah, 1 jalan dan atap
  const jauhS = m =>
    tanahS(
      m,
      'tultjauh3',
      `{
          vec3 tn = tnh( vLh ), tk = texture2D( tTanah, vLh / 7.0 ).rgb;
          vec4 rC = texture2D( tRinci, vLh / 43.0 );
          float dk = clamp( 260.0 / max( 90.0, length( vLh - vec2( -25.0, -30.0 ) ) ), 0.0, 1.0 );
          vec4 sampledDiffuseColor = texture2D( map, vMapUv + ( tk.rg - .5 ) * vec2( .0045, .007 ) * dk );
          diffuseColor.rgb *= sampledDiffuseColor.rgb;
          float al = sampledDiffuseColor.a, sw = 1.0 - smoothstep( .54, .68, al ), kr = smoothstep( .80, .95, al ),
            hj = smoothstep( -.12, .20, ( diffuseColor.g - diffuseColor.r ) / max( diffuseColor.g, .01 ) );
          vec3 sm = semakin( diffuseColor.rgb, tn, hj, .95 ), sa = diffuseColor.rgb * mix( vec3( .62, .72, .60 ),
            vec3( 1.42, 1.28, 1.20 ), texture2D( tTanah, vec2( vLh.x * .996 + vLh.y * .087,
            vLh.y * .996 - vLh.x * .087 ) / 17.0 ).b * .7 + rC.b * .3 ), kd = diffuseColor.rgb * ( .66 + .68 * tn.g );
          {
            float hz = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ), hs = smoothstep( .30, .56, tn.g * .6 + rC.b * .4 );
            sm = mix( sm, hz * vec3( .78, .95, .42 ) * mix( .50, 1.35, tn.r ), ( 1.0 - hj ) * hs * .8 );
          }
          diffuseColor.rgb = mix( mix( sm, sa, sw ) * mix( vec3( 1.0 ), vec3( 1.12, .97, .95 ), hj ), kd,
            kr ) * ( .80 + .40 * rC.b );
          diffuseColor.a = 1.0;
        }`,
    );
  const mats = {
    putih: teduhS(std({ map: tPanel, vertexColors: true, roughness: 0.55 }), 'tultputih'),
    gelang: teduhS(std({ map: tRing, vertexColors: true, roughness: 0.62 }), 'tultgelang'),
    kaca: kacaS({ map: tKaca, normalMap: tKacaN, normalScale: new T.Vector2(0.0625, 0.0625), roughness: 0.03 }),
    pita: kacaS({ map: tPita, roughness: 0.1, metalness: 0.4 }),
    kisi: std({ map: tKisi, vertexColors: true, roughness: 0.6 }),
    polos: teduhS(std({ map: tKusam, vertexColors: true, roughness: 0.82 }), 'tultpolos'),
    aneka: std({ map: tAneka, vertexColors: true, roughness: 0.85 }),
    jaring: std({ map: tJaring, vertexColors: true, roughness: 0.95, transparent: true, side: T.DoubleSide }),
    asrama: std({ map: tAsrama, color: new T.Color(0.8, 0.785, 0.765), vertexColors: true, roughness: 0.78 }),
    genteng: std({ map: tAtap, vertexColors: true, roughness: 0.8 }),
    lahan: lahanS(std({ map: tLahan, roughness: 0.97 })),
    jauh: jauhS(std({ map: tJauh, roughness: 1, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 })),
  };

  Object.assign(bersama, { mats, std, beri });
}
