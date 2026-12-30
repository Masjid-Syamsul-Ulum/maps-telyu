// Plaza TULT dari rekaman drone: 938 ribu percikan (Gaussian splat), bukan bentuk buatan kode. Diunduh hanya kalau dibuka.
//   const R = await buka({ T, renderer, maju: persen => {}, batal: AbortSignal });
//   R.batasi(S);           // menjaga letak dan arah kamera di daerah yang terekam; true = tertahan di tepi
//   R.gambar(kamera);      // tiap bingkai. Digambar ulang hanya kalau ada yang berubah
//   R.tutup();             // semua ingatan dilepas
// Letaknya dicocokkan ke denah lewat 10 titik: sudut tembok plaza, belokan pagar tangga, dan sudut kanstin jalur tanam
// (skala 1,057, putar 32,3 derajat, sisa selisih rata-rata 0,33 m, paling jauh 0,57 m).
const NOL = [11.85, 4.6],
  SKALA = 1.057,
  PUTAR = (32.297 * Math.PI) / 180,
  GESER = [-0.027 - NOL[0], 0.06, -58.474 - NOL[1]],
  c = Math.cos(PUTAR) * SKALA,
  s = Math.sin(PUTAR) * SKALA;
// berkas: x, y mendatar dan z ke atas, meter. Dunia: x utara, y atas, z timur
const M = [s, c, 0, 0, 0, SKALA, c, -s, 0];
const keDunia = (x, y, z) => [0, 1, 2].map(a => M[a * 3] * x + M[a * 3 + 1] * y + M[a * 3 + 2] * z + GESER[a]);
const keBerkas = (X, Y, Z) => {
  const a = X - GESER[0],
    b = Z - GESER[2],
    k = SKALA * SKALA;
  return [(a * s + b * c) / k, (a * c - b * s) / k, (Y - GESER[1]) / SKALA];
};

// daerah kamera yang hasilnya bagus, dalam meter berkas: lingkaran di sekitar plaza, dipotong menara di utara dan asrama di selatan
const PUSAT = [-2, 1],
  JARI = 34,
  UTARA = 11,
  SELATAN = -24,
  RENDAH = 9.5,
  TINGGI = 31,
  RAD = Math.PI / 180;
const TAJUK = [[-26, -22, 11, 15.5]]; // pohon besar di barat daya: terbang di atasnya
const jepit = (v, a, b) => Math.min(b, Math.max(a, v)),
  halus = (a, b, v) => {
    const t = jepit((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const mulai = [
  [-16.5, -1.7, 14],
  [4.4, 11, 2.8],
];

function batasi(S) {
  let [x, y, z] = keBerkas(S.x, S.y, S.z);
  const x0 = x,
    y0 = y,
    z0 = z;
  y = jepit(y, SELATAN, UTARA);
  {
    const dx = x - PUSAT[0],
      dy = y - PUSAT[1],
      r = Math.hypot(dx, dy);
    if (r > JARI) {
      x = PUSAT[0] + (dx / r) * JARI;
      y = PUSAT[1] + (dy / r) * JARI;
    }
  }
  let bawah = RENDAH;
  for (const [a, b, r, h] of TAJUK)
    bawah = Math.max(bawah, RENDAH + (h - RENDAH) * (1 - halus(r, r + 7, Math.hypot(x - a, y - b))));
  z = jepit(z, bawah, TINGGI);
  const kena = Math.hypot(x - x0, y - y0, z - z0) > 1e-4;
  if (kena) {
    const [X, Y, Z] = keDunia(x, y, z);
    S.x = X;
    S.z = Z;
    S.y = S.tinggi = Y;
  }
  // makin ke tepi, makin harus menghadap ke plaza; langit dan cakrawala tidak terekam
  const p = keDunia(...PUSAT, 0),
    r = Math.hypot(x - PUSAT[0], y - PUSAT[1]),
    tuju = Math.atan2(p[2] - S.z, p[0] - S.x),
    beda = Math.atan2(Math.sin(S.arah - tuju), Math.cos(S.arah - tuju)),
    luas = (180 - 125 * halus(11, 24, r)) * RAD;
  const putar = jepit(beda, -luas, luas);
  if (putar !== beda) S.arah += putar - beda;
  S.tunduk = jepit(S.tunduk, -89 * RAD, -17 * RAD);
  return kena;
}

const VERT = /* glsl */ `
  precision highp float;
  precision highp int;
  precision highp usampler2D;
  uniform usampler2D tData;
  uniform mat4 viewMatrix, projectionMatrix;
  uniform vec2 uLayar;
  in vec3 position;
  in uint urut;
  out vec2 vQ;
  out vec4 vW;
  void main() {
    gl_Position = vec4( 0., 0., 2., 1. );
    vQ = vec2( 0. );
    vW = vec4( 0. );
    ivec2 t = ivec2( int( urut & 1023u ) * 2, int( urut >> 10 ) );
    uvec4 a = texelFetch( tData, t, 0 );
    vec4 k = viewMatrix * vec4( uintBitsToFloat( a.xyz ), 1. );
    float d = - k.z;
    if ( d < .3 ) return;
    vec2 f = vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 1 ] ) * uLayar * .5, o = f * k.xy / d;
    if ( any( greaterThan( abs( o ), uLayar ) ) ) return;
    uvec4 b = texelFetch( tData, t + ivec2( 1, 0 ), 0 );
    vec2 p = unpackHalf2x16( b.x ), q = unpackHalf2x16( b.y ), r = unpackHalf2x16( b.z );
    mat3 W = mat3( viewMatrix );
    mat3 C = W * mat3( p.x, p.y, q.x, p.y, q.y, r.x, q.x, r.x, r.y ) * transpose( W ) * .25;
    vec3 ju = vec3( f.x, 0., o.x ) / d, jv = vec3( 0., f.y, o.y ) / d, cu = C * ju;
    // .3 = pelembut yang sama dengan waktu dilatih
    float A = dot( ju, cu ) + .3, B = dot( jv, cu ), D = dot( jv, C * jv ) + .3;
    float m = ( A + D ) * .5, g = length( vec2( ( A - D ) * .5, B ) ), l1 = m + g, l2 = max( m - g, .1 );
    if ( l1 > uLayar.x * uLayar.x ) return;
    vec2 u = abs( B ) < 1e-4 ? ( A >= D ? vec2( 1., 0. ) : vec2( 0., 1. ) ) : normalize( vec2( B, l1 - A ) );
    vQ = position.xy * 2.9;
    vW = vec4( uvec4( a.w, a.w >> 8, a.w >> 16, a.w >> 24 ) & 255u ) / 255.;
    gl_Position = vec4( ( o + u * vQ.x * sqrt( l1 ) + vec2( - u.y, u.x ) * vQ.y * sqrt( l2 ) ) / uLayar * 2., 0., 1. );
  }`;
const FRAG = /* glsl */ `
  precision highp float;
  in vec2 vQ;
  in vec4 vW;
  out vec4 keluar;
  void main() {
    float r = dot( vQ, vQ );
    if ( r > 8.41 ) discard;
    float a = vW.a * exp( - .5 * r );
    if ( a < .002 ) discard;
    keluar = vec4( vW.rgb * a, a );
  }`;
// latar pengganti langit, karena langitnya tidak ikut di berkas
const LANGIT = [
  /* glsl */ `
    precision highp float;
    uniform mat4 projectionMatrix, viewMatrix;
    in vec3 position;
    out vec3 vA;
    void main() {
      vA = transpose( mat3( viewMatrix ) ) * vec3( position.x / projectionMatrix[ 0 ][ 0 ],
        position.y / projectionMatrix[ 1 ][ 1 ], - 1. );
      gl_Position = vec4( position.xy, 1., 1. );
    }`,
  /* glsl */ `
    precision highp float;
    in vec3 vA;
    out vec4 keluar;
    void main() {
      keluar = vec4( mix( vec3( .855, .886, .910 ), vec3( .675, .745, .804 ), smoothstep( 0., .55,
        normalize( vA ).y ) ), 1. );
    }`,
];

export async function buka({ T, renderer, maju = () => {}, batal }) {
  const W = new Worker(new URL('./urut.js', import.meta.url), { type: 'module' });
  let gagal, terima;
  const jawab = () =>
    new Promise((ya, tidak) => {
      terima = ya;
      gagal = tidak;
    });
  W.onmessage = ({ data: d }) => {
    if (d.maju !== undefined) maju(d.maju);
    else if (d.galat) gagal(new Error(d.galat));
    else terima(d);
  };
  W.onerror = e => gagal(new Error(e.message || 'pekerja gagal dimuat'));
  const henti = () => gagal(new DOMException('dibatalkan', 'AbortError'));
  let G, bahan, lapis, tekstur, langit;
  const tutup = () => {
    W.terminate();
    batal?.removeEventListener('abort', henti);
    for (const q of [G, bahan, tekstur, langit?.geometry, langit?.material]) q?.dispose();
  };
  try {
    let j = jawab();
    batal?.addEventListener('abort', henti);
    if (batal?.aborted) henti();
    W.postMessage({ buka: new URL('../../data/rekaman/plaza.plz', import.meta.url).href, M, geser: GESER });
    const D = await j;
    tekstur = new T.DataTexture(D.data, D.lebar, D.tinggi, T.RGBAIntegerFormat, T.UnsignedIntType);
    tekstur.internalFormat = 'RGBA32UI';
    tekstur.needsUpdate = true;
    G = new T.InstancedBufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    G.setIndex([0, 1, 2, 0, 2, 3]);
    const urut = new T.InstancedBufferAttribute(new Uint32Array(D.n), 1);
    urut.setUsage(T.DynamicDrawUsage);
    G.setAttribute('urut', urut);
    G.instanceCount = 0;
    bahan = new T.RawShaderMaterial({
      glslVersion: T.GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { tData: { value: tekstur }, uLayar: { value: new T.Vector2() } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    });
    lapis = new T.Mesh(G, bahan);
    lapis.frustumCulled = false;
    lapis.renderOrder = 1;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    langit = new T.Mesh(
      g,
      new T.RawShaderMaterial({
        glslVersion: T.GLSL3,
        vertexShader: LANGIT[0],
        fragmentShader: LANGIT[1],
        depthTest: false,
        depthWrite: false,
      }),
    );
    langit.frustumCulled = false;
    const adegan = new T.Scene();
    adegan.matrixWorldAutoUpdate = false;
    adegan.add(langit, lapis);

    // urutan dihitung ulang di pekerja waktu kamera bergeser atau menoleh; satu permintaan sekali jalan
    let sibuk = false,
      wadah = null,
      baru = true,
      mati = false;
    const mata = new T.Vector3(1e9, 0, 0),
      arah = new T.Vector3(),
      a = new T.Vector3(),
      layar = new T.Vector2(),
      dulu = new T.Matrix4(),
      kini = new T.Matrix4();
    const minta = async kamera => {
      kamera.getWorldDirection(a);
      if (sibuk || (a.dot(arah) > 0.99995 && mata.distanceToSquared(kamera.position) < 0.0025)) return;
      sibuk = true;
      arah.copy(a);
      mata.copy(kamera.position);
      const t = jawab();
      W.postMessage({ arah: a.toArray(), mata: mata.toArray(), wadah }, wadah ? [wadah.buffer] : []);
      let h;
      try {
        h = await t;
      } catch (e) {
        sibuk = false;
        if (!mati) console.error(e);
        return;
      }
      if (mati) return;
      wadah = urut.array;
      urut.array = h.urutan;
      urut.clearUpdateRanges();
      urut.addUpdateRange(0, h.banyak);
      urut.needsUpdate = true;
      G.instanceCount = h.banyak;
      sibuk = false;
      baru = true;
    };
    // ketajaman diturunkan kalau tersendat; dihitung dari bingkai yang benar-benar digambar berturut-turut
    let skala = 1,
      lalu = 0,
      B = [];
    const jaga = () => {
      const t = performance.now(),
        d = t - lalu;
      lalu = t;
      if (d > 400) return;
      B.push(d);
      if (B.length < 40) return;
      const f = B.sort((x, y) => x - y)[24];
      B = [];
      if (f > 24 && skala > 0.5) {
        skala = Math.max(0.5, skala * 0.85);
        R.saatUkur?.();
      }
    };
    batal?.removeEventListener('abort', henti);
    const R = {
      batasi,
      minta,
      saatUkur: null,
      get skala() {
        return skala;
      },
      kotor: () => {
        baru = true;
      },
      mulai: (() => {
        const [p, t] = mulai.map(q => keDunia(...q)),
          d = t.map((v, i) => v - p[i]);
        return {
          drone: p,
          arahDrone: Math.atan2(d[2], d[0]) / RAD,
          tunduk: Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD,
        };
      })(),
      dekat: S => {
        const [x, y, z] = keBerkas(S.x, S.y, S.z);
        return Math.hypot(x - PUSAT[0], y - PUSAT[1]) < JARI && y < UTARA && y > SELATAN && z > 6 && z < 45;
      },
      gambar(kamera) {
        kamera.updateMatrixWorld();
        minta(kamera);
        kini.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse);
        if (!baru && kini.equals(dulu)) {
          lalu = 0;
          return false;
        }
        dulu.copy(kini);
        baru = false;
        renderer.getDrawingBufferSize(layar);
        bahan.uniforms.uLayar.value.copy(layar);
        renderer.setRenderTarget(null);
        renderer.render(adegan, kamera);
        jaga();
        return true;
      },
      tutup() {
        mati = true;
        tutup();
      },
    };
    return R;
  } catch (e) {
    tutup();
    throw e;
  }
}
