// Permukaan air: riak yang bergerak, warna keruh dari dalam, dan pantulan pepohonan di tepinya.
//   const A = air(T, { renderer, scene, besar });  A.tambah(mesh);  A.ikut(kamera, J);
// besar = ukuran cermin terhadap layar (0 = tanpa cermin, pantulannya cuma langit). Cermin digambar hanya kalau airnya kelihatan.
import { KUNCI } from './inti.js';
// tepi danau utara lalu selatan di koordinat dunia (tempat/danau.js dikurangi titik nol), untuk air dangkal, lumut, dan serasah di dekat bibirnya
const TEPI = `#if ! defined( GF_HEMAT ) && ! defined( GF_HP )
  const vec2 AIRT[31] = vec2[31](vec2(-409.85,276.40),vec2(-405.85,268.90),vec2(-398.85,264.40),vec2(-390.85,262.40),
    vec2(-381.85,263.40),vec2(-375.35,268.90),vec2(-372.85,276.40),vec2(-373.85,284.40),vec2(-376.85,291.90),
    vec2(-392.35,291.90),vec2(-401.85,289.90),vec2(-407.85,284.40),vec2(-409.85,276.40),vec2(-392.35,309.90),
    vec2(-375.85,309.90),vec2(-368.85,316.40),vec2(-362.65,326.40),vec2(-360.85,337.40),vec2(-362.45,349.40),
    vec2(-366.85,359.40),vec2(-374.25,367.40),vec2(-383.85,371.80),vec2(-393.85,371.80),vec2(-403.85,367.80),
    vec2(-411.85,360.00),vec2(-416.45,349.40),vec2(-417.25,337.40),vec2(-414.25,326.40),vec2(-407.85,317.40),
    vec2(-399.85,311.80),vec2(-392.35,309.90));
  float airTepi( vec2 p ) {
    float d = 40.0;
    for ( int i = 0; i < 30; i ++ ) {
      if ( i == 12 ) continue;
      vec2 a = AIRT[ i ], l = AIRT[ i + 1 ] - a, q = p - a;
      q -= l * clamp( dot( q, l ) / dot( l, l ), 0.0, 1.0 );
      d = min( d, dot( q, q ) );
    }
    return min( sqrt( d ), 40.0 );
  }
#endif`;
const JAUH = 320; // pohon yang lebih jauh dari ini tidak ikut dicerminkan
export function air(T, { renderer: r, scene, besar = 0, sembunyi = () => [] }) {
  const L = new Set(),
    kendaraan = new Set(),
    U = { gfCermin: { value: null }, gfCerminM: { value: new T.Matrix4() }, gfCerminAda: { value: 0 } },
    bahan = new WeakSet(),
    uk = new T.Vector2();
  let rt = null,
    hitung = 0,
    giliran = 0;
  const vk = new T.PerspectiveCamera(),
    Fr = new T.Frustum(),
    M4 = new T.Matrix4(),
    bola = new T.Sphere(),
    p = new T.Vector3(),
    t = new T.Vector3(),
    bid = new T.Plane(),
    v4 = new T.Vector4(),
    q4 = new T.Vector4(),
    a0 = new T.Vector3(1e9),
    b0 = new T.Vector3();
  const pasangBahan = m => {
    if (bahan.has(m)) return;
    bahan.add(m);
    m.roughness = 1;
    m.metalness = 0;
    m.envMapIntensity = 0.7;
    const lama = m.onBeforeCompile;
    m.onBeforeCompile = (s, x) => {
      lama?.call(m, s, x);
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vAir;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvAir = ( modelMatrix * vec4( position, 1.0 ) ).xyz;',
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vAir; uniform sampler2D gfCermin; uniform mat4 gfCerminM; uniform float gfCerminAda;\n' +
            TEPI,
        )
        // riak: tiga lapis dengan arah dan ukuran berbeda, melandai di kejauhan supaya tidak berkerlip
        .replace(
          '#include <normal_fragment_maps>',
          `vec3 aP = vAir - cameraPosition;
            float aJ = length( aP ), aT = gfWaktu.x;
            mat2 aO = mat2( .966, .259, - .259, .966 );
            vec2 aW = vAir.xz + ( texture2D( gfDerau, vAir.xz / 47.0 ).xy - .5 ) * 2.6;
            vec2 aR = ( ( texture2D( gfDerau, aO * aW / 6.7 + aT * vec2( .017, .011 ),
              2.2 ).xy - .5 ) + ( texture2D( gfDerau, vec2( aW.y, - aW.x ) / 2.9 + aT * vec2( - .026, .021 ),
              2.2 ).xy - .5 ) * .8 + ( texture2D( gfDerau, aO * aW.yx / 1.13 + aT * vec2( .04, - .05 ),
              .3 ).xy - .5 ) * .6 * exp( - aJ * .02 ) ) * .34;
                // riak angin selebar telapak sampai lengan, bergerombol di petak yang kena angin; petak lain hampir tenang
#if ! defined( GF_HEMAT ) && ! defined( GF_HP )
            float aAn = smoothstep( .36, .64, texture2D( gfDerau, vAir.xz / 53.0 + aT * vec2( .003,
              .002 ) ).z * .6 + texture2D( gfDerau, vAir.zx / 17.0 - aT * .004 ).z * .4 );
            {
              vec2 q = aO * vAir.xz * vec2( 1.0, .55 );
              aR += ( ( texture2D( gfDerau, q / 11.0 + aT * vec2( .021, .009 ),
                - .6 ).xy - .5 ) * .30 + ( texture2D( gfDerau, q.yx / 5.3 - aT * vec2( .012, .03 ),
                - .6 ).xy - .5 ) * .22 ) * ( .25 + .75 * aAn );
            }
#endif
            aR *= .55 + .9 * texture2D( gfDerau, vAir.xz / 71.0 + aT * .002 ).z;
            aR *= .35 + .65 * exp( - aJ * .012 );
            // air mancur danau: gelang riak dan buih
            float aBuih = 0.0;
            {
              vec3 aQ[4];
              aQ[0] = vec3( -389.85, 339.4, 1.0 );
              aQ[1] = vec3( -390.85, 274.4, 1.0 );
              aQ[2] = vec3( -378.85, 354.4, .45 );
              aQ[3] = vec3( -394.85, 283.4, .45 );
              // buih berupa gumpal dan alur yang hanyut keluar, berlubang-lubang, bukan bundaran halus
              for ( int i = 0; i < 4; i ++ ) {
                vec2 aD = vAir.xz - aQ[ i ].xy;
                float aL2 = length( aD ), aG = exp( - aL2 * .24 ) * aQ[ i ].z;
                float aW1 = 1.7 * sin( aD.x * .9 + aD.y * .5 ) + 1.3 * sin( aD.y * 1.3 - aD.x * .7 + aT * .4 );
                if ( aL2 < 22.0 ) {
                  aR += aD / max( aL2, .1 ) * aG * smoothstep( .5, .12,
                    fwidth( aL2 ) ) * ( .055 * sin( aL2 * 4.1 - aT * 4.6 + aW1 ) + .035 * sin( aL2 * 7.3 - aT * 6.1 + aD.x * .8 - aW1 * 1.6 ) );
                  if ( aL2 < 9.0 ) {
                    vec2 aA = aD / max( aL2, .1 );
                    float n1 = texture2D( gfDerau, vAir.xz / 5.3 - aA * aT * .02 ).x, n2 = texture2D( gfDerau,
                      vAir.zx / 1.9 - aA.yx * aT * .04 + n1 * .3 ).x, n3 = texture2D( gfDerau,
                      vAir.xz / 9.7 + aT * .008 ).x,
                      aRg = aL2 * ( 2.5 - 1.5 * aQ[ i ].z ) - 2.2 * ( n1 - .5 ) - 1.6 * ( n3 - .5 );
                    float aPd = smoothstep( 2.9, .1, aRg ), aGp = smoothstep( .40, .62,
                      n1 * .35 + n2 * .65 - .30 + aPd * .48 ) * step( .001, aPd ), aAl = smoothstep( .055, .0,
                      abs( n1 - .5 + .25 * ( n2 - .5 ) ) ) * smoothstep( 4.6, 1.2, aRg ) * .20;
                    aBuih = max( aBuih, max( aGp * ( .45 + .55 * n2 ), aAl ) );
                  }
                }
              }
#if ! defined( GF_HEMAT ) && ! defined( GF_HP ) // gelang yang merambat lebih jauh, terputus-putus oleh angin
              for ( int i = 0; i < 4; i ++ ) {
                vec2 aD = vAir.xz - aQ[ i ].xy;
                float l = length( aD );
                if ( l < 26.0 ) {
                  float w = 2.4 * ( texture2D( gfDerau, vAir.xz / 13.0 ).x - .5 );
                  aR += aD / max( l, .1 ) * aQ[ i ].z * exp( - l * .11 ) * smoothstep( .8, .2,
                    fwidth( l ) ) * .13 * sin( l * 2.7 - aT * 3.1 + w * 3.0 ) * smoothstep( .25, .6,
                    texture2D( gfDerau, vAir.zx / 7.0 ).z );
                }
              }
#endif
            }
            vec3 aN = normalize( vec3( aR.x, 1.0, aR.y ) );
            normal = normalize( ( viewMatrix * vec4( aN, 0.0 ) ).xyz );`,
        )
        .replace(
          '#include <opaque_fragment>',
          `{
              vec3 aE = - aP / aJ;
              float aF = .02 + .98 * pow( 1.0 - max( dot( aE, aN ), 0.0 ), 5.0 );
              vec3 aK = reflect( - aE, aN );
              aK.y = abs( aK.y ) + .01;
              vec3 aL = gfAmbilLangit( normalize( aK ), 2.0 );
              vec4 aC = gfCerminM * vec4( vAir.x, vAir.y, vAir.z, 1.0 );
              vec2 aU = aC.xy / aC.w + aR * vec2( .55, .9 ) * ( .35 + .65 / ( 1.0 + aJ * .03 ) );
              if ( gfCerminAda > .5 ) {
                aU = clamp( aU, .003, .997 );
                vec4 aS = texture2D( gfCermin, aU );
                // muka air yang beriak memantulkan sederet tempat di atas dan di bawah titik cerminnya: pantulannya memanjang tegak dan pecah
#if ! defined( GF_HEMAT ) && ! defined( GF_HP )
                {
                  float aLb = ( .007 + .017 * aAn ) * ( 1.0 + 6.0 * abs( aR.y ) );
                  aS *= .22;
                  for ( int i = 1; i < 4; i ++ ) {
                    float s = float( i );
                    vec2 g = vec2( aR.x * .06 * s, aLb * s * ( .75 + .5 * fract( s * .618 + aR.x * 40.0 ) ) );
                    aS += ( texture2D( gfCermin, clamp( aU + g, .003, .997 ) ) + texture2D( gfCermin,
                      clamp( aU - g.yx * vec2( .12, 0.0 ) - vec2( 0.0, g.y ), .003, .997 ) ) ) * ( .20 - .035 * s );
                  }
                }
#endif
                aL = mix( aL, aS.rgb, aS.a );
              }
              float aH = pow( max( dot( reflect( - aE, normalize( vec3( aR.x * 1.6, 1.0, aR.y * 1.6 ) ) ), vec3( ${KUNCI.join()} ) ), 0.0 ), 420.0 );
                // air kolam penuh ganggang: hijau zaitun dari dalam, dan permukaan yang beriak halus dari atas
                // memantulkan langit lebih lemah daripada cermin; dari tepi kolam tetap mengilap
#if ! defined( GF_HEMAT ) && ! defined( GF_HP )
              aF *= mix( 1.0, .62, smoothstep( .10, .34, aE.y ) );
              const vec3 aW0 = vec3( .335, .335, .150 );
#else
              const vec3 aW0 = vec3( .43, .40, .27 );
#endif
              outgoingLight = totalDiffuse * aW0 * ( 1.0 - aF ) + aL * aF + vec3( 1.0, .93, .80 ) * aH * 6.0;
#if ! defined( GF_HEMAT ) && ! defined( GF_HP )
              {
                float px = length( fwidth( vAir.xz ) ) * .7, n1 = texture2D( gfDerau, vAir.xz / 41.0 + aT * .0008 ).z,
                  n2 = texture2D( gfDerau, vAir.zx / 9.7 + .3 ).z, n3 = texture2D( gfDerau, vAir.xz / 2.1 ).z,
                  dt = airTepi( vAir.xz ), dg = smoothstep( 3.4, .1, dt + ( n2 - .5 ) * 3.0 + ( n3 - .5 ) * .8 );
                // keruh yang tidak rata: ganggang bergerombol, lumpur dangkal di bibir, garis lumut
                vec3 aB = totalDiffuse * aW0 * ( 1.0 - aF );
                outgoingLight += aB * ( mix( vec3( .86, .89, .94 ), vec3( 1.13, 1.09, .94 ), smoothstep( .30, .70,
                  n1 * .65 + n2 * .35 ) ) * ( 1.0 + dot( aR, vec2( -1.1, 1.5 ) ) ) - 1.0 );
                outgoingLight = mix( outgoingLight, outgoingLight * vec3( 1.55, 1.22,
                  .92 ) + totalDiffuse * vec3( .035, .018, .004 ), dg * .75 );
                outgoingLight *= 1.0 - .45 * smoothstep( .45, .0, dt );
                // daun dan ranting terapung: jarang di tengah, mengumpul di bibir dan di garis hanyutan
                float hn = smoothstep( .10, .0, abs( n1 - .52 + ( n2 - .5 ) * .22 ) ),
                  rp = .025 + .10 * hn + .50 * smoothstep( 2.2, .3, dt + ( n2 - .5 ) * 2.4 );
                vec2 z = ( vAir.xz + aR * .06 ) / .34, o = floor( z );
                vec4 h = fract( sin( vec4( dot( o, vec2( 12.99, 78.23 ) ), dot( o, vec2( 39.35, 11.14 ) ), dot( o,
                  vec2( 73.16, 52.24 ) ), dot( o, vec2( 26.65, 94.67 ) ) ) ) * 43758.5 );
                if ( h.x < rp ) {
                  float a = h.y * 6.283, r = .035 + .055 * h.w;
                  vec2 e = ( fract( z ) - .5 - ( h.zw - .5 ) * .5 ) * .34;
                  e = mat2( cos( a ), sin( a ), - sin( a ), cos( a ) ) * e;
                  float d = length( e * vec2( 1.0, 2.1 ) ) - r;
                  vec3 w = h.z < .5 ? vec3( .34, .25, .11 ) : h.z < .8 ? vec3( .18, .125, .06 ) : vec3( .26, .31, .09 );
                  outgoingLight = mix( outgoingLight, w * totalDiffuse / vec3( .06, .13, .02 ) * .30,
                    ( 1.0 - smoothstep( - px * .5, px * .5 + .002, d ) ) * min( 1.0, .14 / max( px, .01 ) ) * .9 );
                }
              }
#endif
              outgoingLight = mix( outgoingLight, vec3( .60, .64, .61 ), min( aBuih, 1.0 ) * .80 );
              if ( gfWaktu.z > .5 ) diffuseColor.rgb = vec3( 0.0 );
            }
#include <opaque_fragment>`,
        );
    };
    const k = m.customProgramCacheKey.bind(m);
    m.customProgramCacheKey = () => k() + '|gfair11';
    m.needsUpdate = true;
  };
  function cermin(k, y, J) {
    r.getDrawingBufferSize(uk);
    const w = Math.max(64, Math.round(uk.x * besar)),
      h = Math.max(64, Math.round(uk.y * besar));
    if (!rt || rt.width !== w || rt.height !== h) {
      rt?.dispose();
      rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, generateMipmaps: false });
      U.gfCermin.value = rt.texture;
    }
    // kamera yang sama dilihat dari bawah permukaan
    k.getWorldPosition(p);
    k.getWorldDirection(t).add(p);
    vk.position.set(p.x, 2 * y - p.y, p.z);
    vk.up.set(0, 1, 0).applyQuaternion(k.quaternion);
    vk.up.y *= -1;
    vk.lookAt(t.x, 2 * y - t.y, t.z);
    vk.near = k.near;
    vk.far = k.far;
    vk.projectionMatrix.copy(k.projectionMatrix);
    vk.updateMatrixWorld();
    vk.projectionMatrixInverse.copy(vk.projectionMatrix).invert();
    // yang di bawah permukaan dipotong: bidang dekat kamera dimiringkan sejajar air
    U.gfCerminM.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(vk.projectionMatrix)
      .multiply(vk.matrixWorldInverse);
    vk.far = Math.min(k.far, JAUH);
    J?.ikut(vk, 2.6);
    vk.far = k.far;
    bid.setFromNormalAndCoplanarPoint(t.set(0, 1, 0), p.set(0, y - 0.02, 0)).applyMatrix4(vk.matrixWorldInverse);
    v4.set(bid.normal.x, bid.normal.y, bid.normal.z, bid.constant);
    const P = vk.projectionMatrix,
      e = P.elements;
    q4.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    v4.multiplyScalar(2 / v4.dot(q4));
    e[2] = v4.x;
    e[6] = v4.y;
    e[10] = v4.z + 1;
    e[14] = v4.w;
    const tutup = [...L, ...sembunyi(), ...[...kendaraan].filter(o => o.visible && !terpantul(o, k))].filter(
      o => o?.visible,
    );
    for (const o of tutup) o.visible = false;
    const rt0 = r.getRenderTarget(),
      nada = r.toneMapping,
      cc = r.getClearColor(new T.Color()),
      ca = r.getClearAlpha();
    r.toneMapping = T.NoToneMapping;
    r.setClearColor(0, 1);
    r.setRenderTarget(rt);
    r.clear();
    r.render(scene, vk);
    r.setRenderTarget(rt0);
    r.setClearColor(cc, ca);
    r.toneMapping = nada;
    for (const o of tutup) o.visible = true;
    U.gfCerminAda.value = 1;
  }
  // kendaraan hanya ikut dicerminkan kalau airnya memang ada di antara mata dan kendaraan itu; mobil di jalan tepi
  // danau tidak, padahal bentuknya berat
  function terpantul(o, k) {
    o.getWorldPosition(p);
    const batas = 5 + 0.45 * p.distanceTo(k.position);
    for (const m of L) {
      if (!m.parent) continue;
      m.getWorldPosition(t);
      const V = m.geometry.attributes.position;
      for (let i = 0; i < V.count; i++)
        if (Math.hypot(V.getX(i) + t.x - p.x, V.getZ(i) + t.z - p.z) < batas) return true;
    }
    return false;
  }
  return {
    kendaraan,
    tahan: false, // tahan = true: bingkai ini sudah ada kerja tambahan lain (spion, pantulan mobil), cerminnya menunggu satu giliran
    tambah(m) {
      pasangBahan(m.material);
      L.add(m);
    },
    lepas(m) {
      L.delete(m);
    },
    ikut(k, J) {
      if (!besar || !L.size) return;
      k.updateMatrixWorld();
      Fr.setFromProjectionMatrix(M4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
      let y = null,
        dekat = 1e9; // dari tanah, air yang jauh tertutup pohon
      for (const m of L) {
        if (!m.parent) {
          L.delete(m);
          continue;
        }
        m.geometry.boundingSphere || m.geometry.computeBoundingSphere();
        bola.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
        if (m.userData.tanpaCermin || !Fr.intersectsSphere(bola)) continue;
        m.getWorldPosition(p);
        const V = m.geometry.attributes.position;
        let d = 1e9;
        for (let i = 0; i < V.count; i++)
          d = Math.min(d, Math.hypot(V.getX(i) + p.x - k.position.x, V.getZ(i) + p.z - k.position.z));
        if (d < dekat && d < 34 + Math.max(0, k.position.y - V.getY(0) - p.y) * 3.2) {
          dekat = d;
          y = V.getY(0) + p.y;
        }
      }
      if (y === null || k.position.y < y) {
        U.gfCerminAda.value = 0;
        return;
      }
      if (U.gfCerminAda.value && (++giliran < 2 || (this.tahan && giliran < 4))) return;
      giliran = 0;
      k.getWorldDirection(t);
      if (a0.distanceTo(k.position) < 0.002 && b0.distanceTo(t) < 0.0005 && ++hitung % 4) return;
      a0.copy(k.position);
      b0.copy(t);
      cermin(k, y, J);
    },
    matikan() {
      besar = 0;
      U.gfCerminAda.value = 0;
      rt?.dispose();
      rt = null;
    },
    buang() {
      rt?.dispose();
    },
  };
}
