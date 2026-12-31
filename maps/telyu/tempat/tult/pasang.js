// Mengubah semua bentuk yang terkumpul menjadi mesh di grup gedung.
// Cara pakai: pasangSemua(bersama), dipanggil berurutan oleh ../buildings.js.
// Dipanggil paling akhir. Nama dan urutan mesh dipakai berkas lain, jangan diubah.
import {
  mukaAsrama,
  shaderMuka,
  halamanAsrama,
  mukaApartemen,
  mukaLama,
  diKompleks as diAsrama,
} from '../asrama/index.js';
import { bahanSekitar } from '../sekitar.js';
import { jelajah } from '../../jelajah.js';
import { diKampus } from '../kampus.js';
const diKompleks = (x, z) => diAsrama(x, z) || diKampus(x, z);

export function pasangSemua(bersama) {
  const {
    T,
    G,
    B,
    mats,
    utara,
    tulisan,
    std,
    TL,
    TJ,
    cc,
    DORM,
    PI,
    D,
    ringkas,
    uR,
    beri,
    tAsrama,
    GUDANG,
    C,
    RM,
    gambar,
    HP,
    GP,
    GP2,
    GP3,
    GP4,
    GD,
    dalam,
    adaRumah,
    POHON,
    GS,
    SEMAK,
    GB,
    PISANG,
    JC,
    tCakra,
    guna,
    diJalan,
    O,
    YA,
    FL,
  } = bersama;

  const geo = q => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3));
    g.setAttribute(
      'normal',
      new T.Int8BufferAttribute(
        q.n.map(v => Math.round(v * 127)),
        3,
        true,
      ),
    );
    g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3));
    g.setIndex(q.i);
    return g;
  };
  const pasang = (q, m, nama, { lempar = true, terima = true } = {}) => {
    if (!q.i.length) return;
    const o = new T.Mesh(geo(q), m);
    o.name = nama;
    o.castShadow = lempar;
    o.receiveShadow = terima;
    G.add(o);
    return o;
  };
  for (const k in B) pasang(B[k], mats[k], k, { terima: k === 'polos' || k === 'aneka' });
  G.getObjectByName('jaring').renderOrder = 1;
  for (const k in utara) pasang(utara[k], mats[k], k, { terima: false });
  pasang(
    tulisan[0],
    std({ map: tulisan[1], vertexColors: true, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.6 }),
    'tulisan',
    { terima: false },
  );
  for (const k of ['lahan']) {
    const o = pasang(TL, mats.lahan, 'lahandekat', { lempar: false });
    o.userData.gelap = true;
  }
  pasang(TJ, mats.jauh, 'lahanjauh', { lempar: false, terima: false });
  const mx = new T.Matrix4(),
    qt = new T.Quaternion(),
    UP = new T.Vector3(0, 1, 0),
    v3 = (x, y, z) => new T.Vector3(x, y, z),
    inst = (g, m, L, nama, cast = true) => {
      const I = new T.InstancedMesh(g, m, L.length);
      L.forEach((l, i) => {
        I.setMatrixAt(
          i,
          mx.compose(v3(l[0], l[5] || 0, l[1]), qt.setFromAxisAngle(UP, l[2]), l[3] ? v3(...l[3]) : v3(1, 1, 1)),
        );
        if (l[4]) I.setColorAt(i, cc.setRGB(...l[4]));
      });
      I.name = nama;
      I.castShadow = cast;
      I.receiveShadow = cast;
      I.computeBoundingSphere();
      G.add(I);
      return I;
    };
  {
    const L = DORM.map(([x, z, r, f], i) => {
      const k = [1, 0.97, 1.02, 0.96, 0.98, 1.03, 0.97, 1][i % 8];
      return [x, z, r + (f ? PI : 0), null, [k, k * (0.985 + 0.02 * (i % 3)), k * (0.98 + 0.02 * (i % 2))]];
    });
    const lama = inst(
        geo(D.p),
        mats.asrama,
        L.map(l => l.slice(0, 3)),
        'asrama',
      ),
      atap = inst(geo(D.r), mats.genteng, L, 'atapasrama');
    if (!ringkas) {
      // muka dan atap menurut rekaman. Yang lama dipotong sesudah cahaya panggangnya terpasang (dipanggil tampilan/nyata/), jadi datanya tetap cocok
      const Q = mukaAsrama(T, uR),
        mm = beri(
          std({ map: tAsrama, color: new T.Color(0.8, 0.785, 0.765), vertexColors: true, roughness: 0.8 }),
          'asramamuka5',
          shaderMuka,
        );
      mm.userData.muka = true;
      inst(
        Q.muka,
        mm,
        L.map(l => l.slice(0, 3)),
        'asrama',
      ).receiveShadow = true;
      const at = inst(Q.atap, mats.genteng, L, 'atapasrama');
      {
        const bh = std({ vertexColors: true, roughness: 0.85 });
        halamanAsrama(T, DORM, GUDANG).forEach((g, i) => {
          inst(g, bh, [[0, 0, 0]], 'halamanasrama', !i).receiveShadow = true;
        });
      }
      {
        const o = new T.Mesh(
          mukaApartemen(T, h => C(h)),
          std({ vertexColors: true, roughness: 0.85 }),
        );
        o.name = 'apartemen';
        o.castShadow = false;
        G.add(o);
      } // satu buah saja, jadi tidak dipecah per petak
      lama.userData.sesudahPanggang = () => {
        const g = lama.geometry,
          P = g.attributes.position,
          I = g.index,
          o = [];
        for (let i = 0; i < I.count; i += 6) {
          const v = [...new Set([0, 1, 2, 3, 4, 5].map(k => I.getX(i + k)))];
          if (!mukaLama(v.map(k => [P.getX(k), P.getY(k), P.getZ(k)])))
            for (let k = 0; k < 6; k++) o.push(I.getX(i + k));
        }
        g.setIndex(o);
      };
      atap.userData.sesudahPanggang = () => atap.removeFromParent();
    }
  }
  // normal tidak dibalik di sisi belakang papan: kedua sisi terkena langit
  let papan;
  {
    const o = new T.Mesh(RM.geo(), bahanSekitar(T, gambar));
    o.name = 'sekitar';
    o.castShadow = o.receiveShadow = false;
    G.add(o);
  }
  // rincian daun untuk pohon jauh: derau tiga ukuran di letak dunianya, melubangi tepi dan memecah permukaan yang mulus
  const DAUNAN = HP
    ? ''
    : `#define DAUNAN
      float acakDaun( vec3 p ) {
        p = fract( p * .3183099 + .1 );
        p *= 17.0;
        return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
      }
      float bintikDaun( vec3 x ) {
        vec3 i = floor( x ), f = fract( x );
        f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( mix( acakDaun( i ), acakDaun( i + vec3( 1, 0, 0 ) ), f.x ), mix( acakDaun( i + vec3( 0, 1,
          0 ) ), acakDaun( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( acakDaun( i + vec3( 0, 0, 1 ) ),
          acakDaun( i + vec3( 1, 0, 1 ) ), f.x ), mix( acakDaun( i + vec3( 0, 1, 1 ) ), acakDaun( i + vec3( 1, 1,
          1 ) ), f.x ), f.y ), f.z );
      }
`;
  {
    const mp = beri(
      std({
        color: new T.Color(0.8, 0.8, 0.72),
        map: gambar.pohon,
        vertexColors: true,
        alphaTest: 0.42,
        side: T.DoubleSide,
        roughness: 1,
      }),
      'tultpapan5',
      s => {
        s.fragmentShader = s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
              #include <map_fragment>
#if defined( USE_FOG ) && defined( DAUNAN )
              {
                vec3 wd = cameraPosition + vFogArah;
                float jd = length( vFogArah ), ad = ( 1.0 - smoothstep( 240.0, 620.0, jd ) ) * max( step( vMapUv.y,
                  .497 ), smoothstep( -.004, .012, diffuseColor.g - diffuseColor.r ) ), b1 = bintikDaun( wd * 1.35 ),
                  b2 = bintikDaun( wd * 3.4 + 7.0 ), b3 = bintikDaun( wd * mix( 9.0, 3.9, smoothstep( 40.0, 170.0,
                  jd ) ) + 3.0 ), bd = clamp( ( b1 * .24 + b2 * .28 + b3 * .48 - .5 ) * 1.7 + .5, 0.0, 1.0 );
                float b0 = .5;
#ifndef GF_HEMAT
                vec3 w0 = wd * 1.6;
                w0 += 1.7 * sin( w0.zxy * .61 );
                b0 += dot( sin( w0 ), vec3( .17 ) );
#endif
                vec2 lp = abs( fract( vMapUv * vec2( 4.0, 2.0 ) ) - .5 ) * 2.0;
                float tp = length( lp );
                if ( diffuseColor.a < .42 + .56 * ad * smoothstep( .40, .62,
                  bd ) || ad * tp > .62 + .75 * ( b0 * .45 + bd * .55 - .28 ) ) discard;
                /* tepinya digerogoti: tiap gumpal bertepi daun,
                  tidak lagi bulat rapi */ float ht = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) );
                vec3 dd = mix( vec3( .054, .081, .028 ), vec3( .078, .104, .034 ), clamp( vColor.r * 1.4 - .45, 0.0,
                  1.0 ) ) * ( .45 + .75 * vColor.g ) * ( .82 + .55 * min( ht, .5 ) );
                diffuseColor.rgb = mix( diffuseColor.rgb, dd * mix( .30, 1.62, smoothstep( .24, .74, bd ) ) * mix( .66,
                  1.20, smoothstep( .25, .72, b0 ) ), ad );
              }
#endif
              {
                vec3 gn = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
                if ( abs( dot( gn, normalize( vViewPosition ) ) ) < .09 ) discard;
                float lm = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) );
                diffuseColor.rgb = mix( vec3( lm ), diffuseColor.rgb, 1.05 ) * vec3( .82, .89, .58 ) * mix( .74, 1.0,
                  smoothstep( 50.0, 260.0, length( vViewPosition ) ) );
                /* yang dekat segelap tajuk sungguhan di sebelahnya */
#ifdef USE_FOG
                // dari jauh sela gelap antar daun ikut terbaur, hijaunya kusam
                diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .80, .82, .62 ) * lm, .62 * smoothstep( 160.0, 420.0,
                  length( vFogArah ) ) );
#endif
                /* zaitun berdebu, sama dengan tajuk dekat */
              }`,
          )
          .replace(
            '#include <normal_fragment_begin>',
            'vec3 normal = normalize( vNormal );\n\tvec3 nonPerturbedNormal = normal;',
          )
          .replace('void main() {', DAUNAN + 'void main() {');
      },
    );
    const jenis = (x, z) => {
        const q = Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1;
        return q < 0.4 ? 0 : q < 0.76 ? 2 : 3; /* gambar 1 bentuknya seperti sehelai daun, tidak dipakai */
      },
      berisi = (x, z) => !HP && Math.hypot(Math.max(0, -520 - x, x - 20), Math.max(0, -140 - z, z - 560)) < 230,
      bagi = (L, w) =>
        [GP, GP2, GP3, GP4, ...GD]
          .map((Q, k) => {
            const l = L.filter(q => jenis(q[0], q[1]) === k % 4 && berisi(q[0], q[1]) === k > 3);
            return l.length ? inst(geo(Q), mp, l, w, false) : null;
          })
          .filter(Boolean);
    // gambar pohon pipih hanya untuk yang jauh: yang bisa didekati pejalan kaki ditanam sungguhan di tempat/tengah.js dan tempat/plaza.js
    const diTechno = (x, z) => !HP && x > -112 && x < -48 && z > 240 && z < 306; // di sini pohon sungguhan dari tempat/tengah.js
    const BJ = jelajah.batas.map(([x, z]) => [x + 11.85, z + 4.6]),
      jauhJalan = (l, t = 0) => {
        const [x, z] = l;
        if (dalam(x, z, BJ) || diTechno(x, z) || adaRumah.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]))
          return false;
        return (
          !t ||
          BJ.every((a, i) => {
            const b = BJ[(i + 1) % BJ.length],
              X = b[0] - a[0],
              Z = b[1] - a[1],
              u = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z || 1)));
            return Math.hypot(x - a[0] - X * u, z - a[1] - Z * u) > t;
          })
        );
      };
    bagi(
      POHON.filter(l => !diKompleks(l[0], l[1]) && jauhJalan(l, 13)),
      'pohonjauh',
    );
    inst(
      geo(GS),
      mp,
      SEMAK.filter(l => !diKompleks(l[0], l[1]) && jauhJalan(l)),
      'semakjauh',
      false,
    );
    inst(
      geo(GB),
      mp,
      PISANG.filter(l => !diKompleks(l[0], l[1])),
      'pisang',
      false,
    );
    // pohon jauh untuk siluet daerah lain: [x, z, lebar, tinggi]
    papan = daftar => {
      const g = new T.Group();
      for (const m of bagi(
        daftar
          .filter(q => !diTechno(q[0], q[1]))
          .map(([x, z, w, h, y = -0.1], i) => {
            w = Math.max(w, h * 0.92);
            /* gambar yang digencet terlihat seperti sehelai daun */ const k = 0.46 + 0.3 * ((i * 0.618) % 1);
            return [x, z, i * 2.4, [w, h, w], [k, k * 1.02, k * 0.95], y];
          }),
        'pohonjauh',
      ))
        g.add(m);
      return g;
    };
  }
  {
    const g = new T.BufferGeometry(),
      p = [],
      u = [],
      ix = [];
    for (const [r, H, l, n] of [
      [1060, 21, 0, 48],
      [1700, 36, 1, 48],
    ]) {
      const o = p.length / 3;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * 2 * PI;
        for (const y of [0, 1]) {
          p.push(JC[0] + Math.cos(a) * r, y ? H : -1.5, JC[1] + Math.sin(a) * r);
          u.push((i / n) * (l ? 3 : 4), 1 - (l * 0.5 + (y ? 0.008 : 0.492)));
        }
        if (i) ix.push(o + i * 2 - 2, o + i * 2, o + i * 2 - 1, o + i * 2, o + i * 2 + 1, o + i * 2 - 1);
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    const m = new T.Mesh(
      g,
      beri(
        new T.MeshBasicMaterial({ map: tCakra, alphaTest: 0.5, side: T.DoubleSide, color: 0xffffff }),
        'tultcakrawala',
        s => {
          // lapis dekat memotong ladang di gerbang depan: hilang kalau kurang dari 520 m, di situ kotanya sungguhan
          s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying float vJk;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvJk = length( mvPosition.xyz );');
          s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying float vJk;')
            .replace('#include <map_fragment>', '#include <map_fragment>\n\tif ( vJk < 520.0 ) discard;');
        },
      ),
    );
    m.name = 'cakrawala';
    G.add(m);
  }
  guna.jalan = diJalan;
  G.userData = {
    papan,
    guna,
    menara: { pusat: O, radius: [30.7, 36.2], atap: YA, puncak: 102, podium: 18.2, lantai: FL },
  };
}
