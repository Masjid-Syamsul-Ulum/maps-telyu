// Pengolahan akhir gambar: teduh di sela benda, pendar cahaya terang, sinar matahari di udara, nada warna, dan ketajaman.
//   const P = pasca(T, { renderer, mutu });  P.gambar(adegan, kamera, pajanan, waktu, opsi);
//   P.skala = .8                 gambar 3D dibuat lebih kecil dari kanvas, lalu dibesarkan waktu tahap terakhir
//   P.bahanLayar(tekstur)        bahan untuk gambar kecil di atas layar (spion), dengan nada warna yang sama
//   opsi.gerak dan opsi.latar    kabur gerak dan latar lembut, lihat lensa.js. Tanpa opsi, tidak ada tahap tambahan
// Adegan digambar ke kanvas rentang terang penuh (16 bit) dengan tepi halus (MSAA), baru diolah di sini.
import { GLSL_NADA, KUNCI, PUSAT } from './inti.js';
import { lensa } from './lensa.js';
const VS = 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
// pajanan, mata, nada, lalu warna: dipakai gambar utama dan gambar kecil di atasnya
const WARNA = `${GLSL_NADA} uniform sampler2D tMata;
  uniform vec4 uAtur;
  float gfBuka() {
    return uAtur.x * clamp( pow( .32 / max( texture2D( tMata, vec2( .5 ) ).r, .01 ), .62 ), .82, 2.1 );
  }
  vec3 gfCahaya( vec3 c ) {
    return c * gfBuka();
  }
  vec3 gfWarnai( vec3 c ) {
    c = gfNada( c * vec3( 1.02, .978, 1.0 ) + vec3( .0052, .0041, .0039 ) );
    /* kamera: hijaunya sedikit ditahan,
      dan silau lensa mengangkat hitamnya. Diukur dari foto kampus per sudut */ float l = dot( c, vec3( .2126, .7152,
      .0722 ) );
    // pekat dan kontras, bawaannya netral
    c = mix( vec3( l ), c, uAtur.z );
    c = mix( c, c * c * ( 3.0 - 2.0 * c ), uAtur.w );
    return mix( c * 12.92, 1.055 * pow( max( c, vec3( 0.0031308 ) ), vec3( 1.0 / 2.4 ) ) - .055, step( .0031308, c ) );
  }`;
const DALAM = `uniform sampler2D tDalam;
  uniform vec4 uKam;
  uniform vec2 uTan;
  // near far
  float jauhnya( vec2 u ) {
    float z = textureLod( tDalam, u, 0.0 ).r;
    return uKam.x * uKam.y / ( uKam.y - z * ( uKam.y - uKam.x ) );
  }
  vec3 letak( vec2 u, float j ) {
    return vec3( ( u * 2.0 - 1.0 ) * uTan * j, - j );
  }
  float gradien( vec2 p ) {
    return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) );
  }`;

// Penajaman tepi dimatikan: foto drone kampus lebih lembut dari gambar ini di tiap jarak, dan penajaman memberi garis putih bergerigi di tepi atap
const TAJAMKAN = 0;
// bukaan untuk halaman yang dilihat dari dalam ruang: setara bukaan waktu berdiri di luar, berapa pun terang ruangannya
const SILAU = 1.75;
export function pasca(T, { renderer: r, mutu }) {
  const kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    segi = new T.Mesh(new T.PlaneGeometry(2, 2));
  segi.frustumCulled = false;
  const layar = new T.Scene();
  layar.add(segi);
  layar.matrixWorldAutoUpdate = false;
  const U = {
      tDalam: { value: null },
      uKam: { value: new T.Vector4(0.1, 3000, 0, 0) },
      uTan: { value: new T.Vector2(1, 1) },
    },
    px = () => ({ value: new T.Vector2() });
  const bahan = (f, u, o = {}) =>
    new T.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: f,
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      ...o,
    });
  const lukis = (m, t) => {
    segi.material = m;
    r.setRenderTarget(t);
    r.render(layar, kam);
  };
  const wadah = (w, h, o = {}) =>
    new T.WebGLRenderTarget(w, h, {
      type: T.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: false,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      ...o,
    });

  // teduh: dari tiap titik dicari seberapa tinggi permukaan di sekitarnya menutup langit (dua irisan, berbobot jarak)
  const mTeduh = bahan(
    `${DALAM} varying vec2 v;
      uniform vec2 px;
      // di setengah ukuran layar titiknya jatuh persis di batas piksel, dan kedalaman yang terbaca bisa dari kiri atau kanannya:
      // dinding miring jadi bergaris atau hitam. Karena itu selalu dibaca dari tengah piksel
      vec2 tengah( vec2 u ) {
        return ( floor( u / px + .01 ) + .5 ) * px;
      }
      uniform vec3 uSurya;
      uniform mat4 uProy;
      void main() {
        vec2 v0 = tengah( v );
        float j = jauhnya( v0 );
        if ( j > 420.0 ) {
          gl_FragColor = vec4( 1.0, 1.0, j, 1.0 );
          return;
        }
        vec3 p = letak( v0, j ), a = letak( v0 + vec2( px.x, 0.0 ), jauhnya( v0 + vec2( px.x, 0.0 ) ) ) - p,
          a2 = p - letak( v0 - vec2( px.x, 0.0 ), jauhnya( v0 - vec2( px.x, 0.0 ) ) ), b = letak( v0 + vec2( 0.0, px.y ),
          jauhnya( v0 + vec2( 0.0, px.y ) ) ) - p, b2 = p - letak( v0 - vec2( 0.0, px.y ), jauhnya( v0 - vec2( 0.0,
          px.y ) ) );
        vec3 n = normalize( cross( abs( a.z ) < abs( a2.z ) ? a : a2, abs( b.z ) < abs( b2.z ) ? b : b2 ) );
        float g = gradien( gl_FragCoord.xy ), g2 = gradien( gl_FragCoord.yx + 17.0 ), s = 0.0;
        float R = min( .45 + j * .024, 4.2 ), Rp = min( R / ( j * uTan.y * 2.0 ), .16 );
        for ( int i = 0; i < IRIS; i ++ ) {
          float q = ( float( i ) + g ) * 3.14159265 / float( IRIS );
          vec2 e = vec2( cos( q ) * uTan.y / uTan.x, sin( q ) ) * Rp;
          for ( int k = 0; k < 2; k ++ ) {
            float h = 0.0;
            for ( int l = 0; l < LANGKAH; l ++ ) {
              float t = ( float( l ) + g2 ) / float( LANGKAH );
              t = t * t + .02;
              vec2 u = tengah( v0 + e * t );
              if ( u == v0 ) continue;
              if ( u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ) break;
              vec3 d = letak( u, jauhnya( u ) ) - p;
              float w = length( d );
              h = max( h, ( dot( d / w, n ) - .05 - .0008 * j ) * ( 1.0 - smoothstep( .4, 1.0, w / R ) ) );
            }
            s += h;
            e = - e;
          }
        }
        float o = 1.0 - clamp( s / float( IRIS * 2 ) * 1.35, 0.0, .92 ), t = 1.0;
#ifdef SENTUH // bayangan sentuh: celah kecil yang tidak tertangkap peta bayangan
        if ( j < 60.0 && dot( n, uSurya ) > .05 ) {
          float pj = .05 + j * .022;
          for ( int l = 1; l <= 10; l ++ ) {
            vec3 q = p + n * .004 * j * .1 + uSurya * pj * ( float( l ) - .5 + g ) / 10.0;
            vec4 c = uProy * vec4( q, 1.0 );
            vec2 u = c.xy / c.w * .5 + .5;
            float d = - q.z - jauhnya( u );
            if ( d > .002 * j && d < pj * .7 ) {
              t = float( l ) / 14.0;
              break;
            }
          }
          t = mix( t, 1.0, smoothstep( 35.0, 60.0, j ) );
        }
#endif
        gl_FragColor = vec4( mix( o, 1.0, smoothstep( 180.0, 420.0, j ) ), t, j, 1.0 );
      }`,
    { ...U, px: px(), uSurya: { value: new T.Vector3() }, uProy: { value: new T.Matrix4() } },
    { defines: { IRIS: mutu.teduhIris, LANGKAH: mutu.teduhLangkah, ...(mutu.sentuh ? { SENTUH: 1 } : {}) } },
  );
  // dihaluskan sepanjang bidangnya: kedalaman tetangga ditebak dari kemiringan, supaya lantai yang landai ikut rata
  const mHalus = bahan(
    `uniform sampler2D a;
      uniform vec2 px;
      varying vec2 v;
      void main() {
        vec4 c = texture2D( a, v );
        float p = texture2D( a, v + px ).b - c.b, m = c.b - texture2D( a, v - px ).b, g = abs( p ) < abs( m ) ? p : m;
        vec3 s = vec3( c.rg, 1.0 );
        for ( int i = - 4; i <= 4; i ++ ) {
          if ( i == 0 ) continue;
          vec3 q = texture2D( a, v + px * float( i ) ).rgb;
          float w = exp( - abs( q.b - c.b - g * float( i ) ) / ( .012 * c.b + .02 ) - float( i * i ) * .07 );
          s += vec3( q.rg, 1.0 ) * w;
        }
        gl_FragColor = vec4( s.rg / s.b, c.b, 1.0 );
      }`,
    { a: { value: null }, px: px() },
  );
  // mata yang menyesuaikan diri: rata-rata terang layar disimpan di satu piksel dan bergeser pelan ke nilai baru
  const mMata = bahan(
    `uniform sampler2D a;
      uniform float uPelan;
      void main() {
        float s = 0.0, W = 0.0;
        for ( int y = 0; y < 8; y ++ ) for ( int x = 0; x < 12; x ++ ) {
          vec2 u = ( vec2( float( x ), float( y ) ) + .5 ) / vec2( 12.0, 8.0 );
          vec3 c = textureLod( a, u, 0.0 ).rgb;
          float w = ( 1.3 - length( u - .5 ) ) * mix( 1.35, .60, u.y );
          /* lahannya lebih menentukan daripada langitnya */ s += w * log( clamp( dot( c, vec3( .2126, .7152,
            .0722 ) ), .01, 6.0 ) );
          W += w;
        }
        gl_FragColor = vec4( exp( s / W ), 0.0, 0.0, uPelan );
      }`,
    { a: { value: null }, uPelan: { value: 1 } },
    { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, transparent: true },
  );
  const mata = wadah(1, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  let mataSiap = false,
    waktuLalu = 0;
  // pendar: gambar dikecilkan berulang lalu dibesarkan lagi sambil dijumlah
  const TURUN = `uniform sampler2D a;
    uniform vec2 px;
    uniform float awal;
    varying vec2 v;
    vec3 A( float x, float y ) {
      vec3 c = min( texture2D( a, v + px * vec2( x, y ) ).rgb, vec3( 60.0 ) );
      return awal > .5 ? c / ( 1.0 + .25 * max( c.r, max( c.g, c.b ) ) ) : c;
    }
    void main() {
      vec3 c = A( 0.0, 0.0 ) * .125 + ( A( - 2.0, 2.0 ) + A( 2.0, 2.0 ) + A( - 2.0, - 2.0 ) + A( 2.0,
        - 2.0 ) ) * .03125 + ( A( 0.0, 2.0 ) + A( - 2.0, 0.0 ) + A( 2.0, 0.0 ) + A( 0.0,
        - 2.0 ) ) * .0625 + ( A( - 1.0, 1.0 ) + A( 1.0, 1.0 ) + A( - 1.0, - 1.0 ) + A( 1.0, - 1.0 ) ) * .125;
      if ( awal > .5 ) c *= smoothstep( .95, 2.6, dot( c, vec3( .2126, .7152, .0722 ) ) );
      gl_FragColor = vec4( c, 1.0 );
    }`;
  const mTurun = bahan(TURUN, { a: { value: null }, px: px(), awal: { value: 0 } });
  const mNaik = bahan(
    `uniform sampler2D a;
      uniform vec2 px;
      varying vec2 v;
      void main() {
        vec3 c = texture2D( a, v ).rgb * 4.0;
        c += ( texture2D( a, v + px * vec2( 1.0, 0.0 ) ).rgb + texture2D( a, v - px * vec2( 1.0,
          0.0 ) ).rgb + texture2D( a, v + px * vec2( 0.0, 1.0 ) ).rgb + texture2D( a, v - px * vec2( 0.0,
          1.0 ) ).rgb ) * 2.0;
        c += texture2D( a, v + px ).rgb + texture2D( a, v - px ).rgb + texture2D( a, v + px * vec2( 1.0,
          - 1.0 ) ).rgb + texture2D( a, v + px * vec2( - 1.0, 1.0 ) ).rgb;
        gl_FragColor = vec4( c / 16.0 * .82, 1.0 );
      }`,
    { a: { value: null }, px: px() },
    { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true },
  );
  // berkas sinar: langit yang terlihat di sekitar matahari dijulurkan menjauhinya, terhalang gedung dan daun
  const mBerkas = bahan(
    `${DALAM} uniform sampler2D a;
      uniform vec3 uTitik;
      varying vec2 v;
      void main() {
        vec2 e = ( uTitik.xy - v ) / 28.0 * .85;
        vec2 u = v + e * gradien( gl_FragCoord.xy );
        float s = 0.0, w = 1.0, W = 0.0;
        for ( int i = 0; i < 28; i ++ ) {
          float l = step( 900.0, jauhnya( u ) );
          vec2 q = ( u - uTitik.xy ) * vec2( uTan.x / uTan.y, 1.0 );
          s += w * l * exp( - dot( q, q ) * 5.0 );
          W += w;
          w *= .955;
          u += e;
        }
        gl_FragColor = vec4( vec3( s / W * uTitik.z ), 1.0 );
      }`,
    { ...U, a: { value: null }, uTitik: { value: new T.Vector3() } },
  );
  const mAkhir = bahan(
    `${WARNA} ${DALAM} uniform sampler2D a, tTeduh, tPendar, tBerkas;
      uniform vec2 px;
      uniform float uBerkas, uWaktu, uLuar;
      uniform mat4 uRuang;
      varying vec2 v;
      // 1 = di luar bangunan tempat kamera berada. Kotaknya: ruang salat dengan selasarnya, dan serambi utara
      float diLuar( vec2 u ) {
        vec3 p = ( uRuang * vec4( letak( u, jauhnya( u ) ), 1.0 ) ).xyz;
        vec2 a = max( vec2( - 16.1, - 20.5 ) - p.xz, p.xz - vec2( 16.1, 16.1 ) ), b = abs( p.xz - vec2( 22.5, 0.0 ) ) - vec2( 6.0, 11.6 );
        // langit di balik jendela atas menempel di luar dindingnya
        float atas = min( p.y - 8.28, max( abs( p.x ) - 13.64, max( p.z - 13.64, - 11.34 - p.z ) ) ) * 40.0;
        return smoothstep( 0.0, .5, max( max( min( max( a.x, a.y ), max( b.x, b.y ) ), p.y - 9.3 ), atas ) );
      }
      void main() {
        vec3 c = texture2D( a, v ).rgb;
        float j = jauhnya( v );
        vec2 t = vec2( 1.0 );
#ifdef TEDUH
        {
          vec3 q;
          float W = 0.0;
          vec2 s = vec2( 0.0 ), p2 = px * TEDUH;
          for ( int y = 0; y < 2; y ++ ) for ( int x = 0; x < 2; x ++ ) {
            q = texture2D( tTeduh, v + ( vec2( float( x ), float( y ) ) - .5 ) * p2 ).rgb;
            float w = 1.0 / ( .002 + abs( q.b - j ) / j );
            s += q.rg * w;
            W += w;
          }
          t = s / W;
        }
#endif
#ifdef TAJAM
        // menajamkan di ruang nada supaya tepi terang tidak berpendar
        vec3 c0 = c, n = texture2D( a, v + vec2( 0.0, px.y ) ).rgb, s = texture2D( a, v - vec2( 0.0, px.y ) ).rgb,
          e = texture2D( a, v + vec2( px.x, 0.0 ) ).rgb, w = texture2D( a, v - vec2( px.x, 0.0 ) ).rgb;
        // tidak melewati tetangganya: tanpa batas ini titik di samping kilap jadi hitam atau berwarna
        vec3 k = gfNada( c ), lo = min( k, min( min( gfNada( n ), gfNada( s ) ), min( gfNada( e ), gfNada( w ) ) ) ),
          hi = max( k, max( max( gfNada( n ), gfNada( s ) ), max( gfNada( e ), gfNada( w ) ) ) );
        vec3 am = sqrt( clamp( min( lo, 1.0 - hi ) / max( hi, vec3( .001 ) ), 0.0, 1.0 ) ) * - .125 * TAJAM;
        c = clamp( ( c + ( n + s + e + w ) * am ) / ( 1.0 + 4.0 * am ), min( c0, min( min( n, s ), min( e,
          w ) ) ) * .85, max( c0, max( max( n, s ), max( e, w ) ) ) );
#endif
        float ao = pow( t.x, mix( 1.75, 1.25, smoothstep( 20.0, 110.0, j ) ) ), l = dot( c, vec3( .2126, .7152,
          .0722 ) );
        c *= mix( ao, 1.0, smoothstep( .8, 3.5, l ) * .55 ) * mix( vec3( 1.0 ), vec3( 1.03, 1.0, .97 ),
          ( 1.0 - ao ) * .5 );
        c *= mix( .62, 1.0, t.y );
        // mata menyesuaikan diri ke tiap bagian: halaman yang terlihat dari dalam ruang tidak ikut diterangkan bersama ruangannya.
        // Lima titik, supaya tepi kusen dan daun tidak bergerigi
        if ( uLuar > 0.0 ) {
          float q = diLuar( v ) * 2.0 + diLuar( v + vec2( px.x, 0.0 ) ) + diLuar( v - vec2( px.x, 0.0 ) )
            + diLuar( v + vec2( 0.0, px.y ) ) + diLuar( v - vec2( 0.0, px.y ) );
          c *= mix( 1.0, min( 1.0, SILAU / gfBuka() ), uLuar * q / 6.0 );
        }
        // makin tebal udaranya makin kelihatan
        c += texture2D( tPendar, v ).rgb * uAtur.y;
        c += vec3( 1.0, .93, .82 ) * texture2D( tBerkas, v ).r * uBerkas * ( 1.0 - exp( - j / 420.0 ) );
        vec2 q = ( v - .5 ) * vec2( 1.0, .85 );
        c = gfWarnai( gfCahaya( c ) * ( 1.0 - dot( q, q ) * .22 ) );
        l = dot( c, vec3( .2126, .7152, .0722 ) );
        l *= l;
        c += ( gradien( gl_FragCoord.xy + fract( uWaktu ) * 61.0 ) - .5 ) * ( .012 * ( 1.0 - l ) + .004 );
        gl_FragColor = vec4( clamp( c, 0.0, 1.0 ), 1.0 );
      }`,
    {
      ...U,
      a: { value: null },
      tTeduh: { value: null },
      tPendar: { value: null },
      tBerkas: { value: null },
      tMata: { value: mata.texture },
      px: px(),
      uAtur: { value: new T.Vector4(1, 0.07, 1.11, 0.2) },
      uBerkas: { value: 0 },
      uLuar: { value: 0 },
      uRuang: { value: new T.Matrix4() },
      uWaktu: { value: 0 },
    },
    {
      defines: {
        SILAU: SILAU.toFixed(2),
        ...(mutu.teduh ? { TEDUH: mutu.teduh.toFixed(1) } : {}),
        ...(mutu.tajam * TAJAMKAN ? { TAJAM: (mutu.tajam * TAJAMKAN).toFixed(2) } : {}),
      },
    },
  );

  const L = lensa(T, { bahan, lukis, wadah, U, DALAM }),
    ua = mAkhir.uniforms;
  const bahanLayar = map =>
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `${WARNA} uniform sampler2D map;
        varying vec2 v;
        void main() {
          gl_FragColor = vec4( clamp( gfWarnai( gfCahaya( texture2D( map, v ).rgb ) ), 0.0, 1.0 ), 1.0 );
        }`,
      uniforms: { map: { value: map }, tMata: ua.tMata, uAtur: ua.uAtur },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
  let skala = 1,
    W = 0,
    H = 0,
    utama,
    teduh = [],
    pendar = [],
    berkas;
  const uk = new T.Vector2(),
    S = new T.Vector3(),
    M = new T.Matrix4();
  function ukur() {
    r.getDrawingBufferSize(uk).multiplyScalar(skala).round();
    if (uk.x === W && uk.y === H) return;
    buang();
    W = uk.x;
    H = uk.y;
    const dt = new T.DepthTexture(W, H, T.UnsignedIntType);
    dt.minFilter = dt.magFilter = T.NearestFilter;
    utama = wadah(W, H, { depthBuffer: true, depthTexture: dt, samples: mutu.msaa });
    if (mutu.teduh) {
      const w = Math.ceil(W / mutu.teduh),
        h = Math.ceil(H / mutu.teduh);
      teduh = [wadah(w, h), wadah(w, h)];
    }
    let w = W,
      h = H;
    for (let i = 0; i < 6 && Math.min(w, h) > 12; i++) {
      w = Math.max(1, w >> 1);
      h = Math.max(1, h >> 1);
      pendar.push(wadah(w, h));
    }
    berkas = wadah(Math.max(1, W >> 2), Math.max(1, H >> 2), { type: T.UnsignedByteType });
  }
  function buang() {
    L.lepas();
    for (const t of [utama, ...teduh, ...pendar, berkas]) {
      t?.depthTexture?.dispose();
      t?.dispose();
    }
    teduh = [];
    pendar = [];
    utama = berkas = null;
    W = H = 0;
  }
  function gambar(adegan, k, pajanan = 1, waktu = 0, opsi = null) {
    ukur();
    const nada = r.toneMapping,
      ar = r.info.autoReset;
    r.toneMapping = T.NoToneMapping;
    r.setRenderTarget(utama);
    r.render(adegan, k);
    r.info.autoReset = false;
    U.tDalam.value = utama.depthTexture;
    U.uKam.value.set(k.near, k.far, 0, 0);
    U.uTan.value.set(1 / k.projectionMatrix.elements[0], 1 / k.projectionMatrix.elements[5]);
    if (mutu.teduh) {
      mTeduh.uniforms.px.value.set(1 / W, 1 / H);
      mTeduh.uniforms.uSurya.value.set(...KUNCI).transformDirection(k.matrixWorldInverse);
      mTeduh.uniforms.uProy.value.copy(k.projectionMatrix);
      lukis(mTeduh, teduh[0]);
      const { width: w, height: h } = teduh[0];
      mHalus.uniforms.a.value = teduh[0].texture;
      mHalus.uniforms.px.value.set(1 / w, 0);
      lukis(mHalus, teduh[1]);
      mHalus.uniforms.a.value = teduh[1].texture;
      mHalus.uniforms.px.value.set(0, 1 / h);
      lukis(mHalus, teduh[0]);
    }
    const jadi = opsi ? L.gambar(utama.texture, k, W, H, opsi) : utama.texture;
    let a = utama;
    pendar.forEach((t, i) => {
      mTurun.uniforms.a.value = a.texture;
      mTurun.uniforms.px.value.set(1 / a.width, 1 / a.height);
      mTurun.uniforms.awal.value = i ? 0 : 1;
      lukis(mTurun, t);
      a = t;
    });
    const ac = r.autoClear;
    r.autoClear = false;
    for (let i = pendar.length - 1; i; i--) {
      mNaik.uniforms.a.value = pendar[i].texture;
      mNaik.uniforms.px.value.set(1 / pendar[i].width, 1 / pendar[i].height);
      lukis(mNaik, pendar[i - 1]);
    }
    r.autoClear = ac;
    mMata.uniforms.a.value = utama.texture;
    mMata.uniforms.uPelan.value = mataSiap ? 1 - Math.exp(-Math.min(0.2, Math.max(0, waktu - waktuLalu)) * 1.6) : 1;
    mataSiap = true;
    waktuLalu = waktu;
    {
      const q = r.autoClear;
      r.autoClear = false;
      lukis(mMata, mata);
      r.autoClear = q;
    }
    // letak matahari di layar
    S.set(...PUSAT)
      .multiplyScalar(1000)
      .add(k.position);
    S.applyMatrix4(k.matrixWorldInverse);
    const depan = -S.z / 1000;
    S.applyMatrix4(k.projectionMatrix);
    const kuat =
      mutu.berkas && depan > 0.05
        ? Math.min(1, depan * 2) * Math.max(0, 1 - Math.max(0, Math.max(Math.abs(S.x), Math.abs(S.y)) - 1) / 0.9)
        : 0;
    if (kuat > 0) {
      mBerkas.uniforms.uTitik.value.set(S.x * 0.5 + 0.5, S.y * 0.5 + 0.5, 1);
      lukis(mBerkas, berkas);
    }
    const u = mAkhir.uniforms;
    u.a.value = jadi;
    u.tTeduh.value = teduh[0]?.texture;
    u.tPendar.value = pendar[0].texture;
    u.tBerkas.value = berkas.texture;
    u.px.value.set(1 / W, 1 / H);
    u.uAtur.value.x = pajanan;
    u.uBerkas.value = kuat * 0.16;
    u.uWaktu.value = waktu;
    lukis(mAkhir, null);
    r.toneMapping = nada;
    r.info.autoReset = ar;
  }
  return {
    gambar,
    bahanLayar,
    get skala() {
      return skala;
    },
    set skala(v) {
      skala = Math.min(1, Math.max(0.3, v));
    },
    ukuran: () => [W, H],
    buang() {
      buang();
      L.buang();
      mata.dispose();
    },
    kagetkan() {
      mataSiap = false;
    },
    atur: mAkhir.uniforms.uAtur.value,
    // seberapa penuh yang di luar bangunan memakai bukaan halaman (0 = tidak diubah); m = dari ruang kamera ke sumbu bangunan, lihat dalam.js
    luar(penuh, m) {
      mAkhir.uniforms.uLuar.value = penuh;
      if (m) mAkhir.uniforms.uRuang.value.copy(m);
    },
    get wadah() {
      return utama;
    },
  };
}
