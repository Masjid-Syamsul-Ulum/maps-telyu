// Bagian dalam Masjid Syamsul Ulum untuk Tinggi dan Ultra: cahaya ruang yang rapat, lantai mengilap, dan pajanan kamera.
//   bahanDalam(T, bahan, { lantai })   dipanggil masjid-salat.js untuk tiap bahan di dalam masjid
//   const D = dalam(T, { renderer, scene, akar, besar, sembunyi })   dipanggil tampilan/cahaya.js
//   D.ikut(kamera, J)   memuat cahayanya waktu kamera mendekat, dan menggambar pantulan lantai kalau kamera di dalam
//   D.terang(kamera)    0 di luar, 1 di tengah ruang: kamera di dalam ruang membuka pajanannya, dan luar jendelanya diredupkan pasca.js
// Kisi umum (tampilan/panggang/ruang.js) selnya 2 meter, terlalu kasar untuk satu ruangan. Di sini selnya 1/3 meter, dan
// tiap sel menyimpan enam arah berwarna: langit-langit ikut jingga oleh lantai, dinding ikut terang oleh jendela.
// Isinya dihitung alat/cahaya/dalam.cpp, disimpan di data/panggang/dalam-0..5.webp (+u -u +t -t atas bawah).
import { bersama } from './inti.js';
import { tinggiLereng } from '../../perkakas/lereng.js';
// kotak di sumbu masjid: u ke utara, t ke timur (lihat msu di tempat/elektro/denah.js), y dari tanah datar
export const DALAM = {
  pusat: [-675.8, 409.5],
  U: [0.934, 0.358],
  T: [-0.355, 0.935],
  u: [-17, 30],
  t: [-19.5, 17.5],
  y: [0, 9.24],
};
export const SEL = { u: 141, t: 111, y: 28, batas: 3 };
const LANTAI = 1.012, // tinggi muka lantai kayu, sama dengan masjid-salat.js
  SERAMBI = 0.06; // dan ubin krem serambi, sama dengan masjid-teras.js

bersama.gfDalamL = { value: new Float32Array(4) }; // letak pusat di dunia (x, tinggi tanah, z) dan 1 kalau sudah termuat
// gambarnya harus sudah ada sebelum bahan pertama disusun, karena tiap bahan menyimpan rujukannya; isinya diganti sesudah terunduh
export function siapDalam(T) {
  const t = new T.Data3DTexture(new Uint8Array(24), 1, 1, 6);
  t.format = T.RGBAFormat;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  t.clone = function () {
    return this;
  };
  bersama.gfDalamT = { value: t };
  return GLSL_DALAM;
}
const f = v => v.toFixed(4),
  skala = k => f(1 / (DALAM[k][1] - DALAM[k][0]));
const GLSL_DALAM = `
#ifdef GF_DALAM
  uniform highp sampler3D gfDalamT;
  uniform vec4 gfDalamL;
  vec3 gfDalamAmbil( vec3 q, float s ) {
    vec3 c = textureLod( gfDalamT, vec3( q.x, q.z, ( s * ${f(SEL.y)} + clamp( q.y * ${f(SEL.y)}, .5, ${f(SEL.y - 0.5)} ) ) * ${f(1 / SEL.y / 6)} ), 0.0 ).rgb;
    return c * c * ${f(SEL.batas)};
  }
  vec3 gfDalamArah( vec3 q, vec3 n ) {
    vec3 k = n * n;
    return gfDalamAmbil( q, n.x > 0.0 ? 0.0 : 1.0 ) * k.x + gfDalamAmbil( q, n.z > 0.0 ? 2.0 : 3.0 ) * k.z
      + gfDalamAmbil( q, n.y > 0.0 ? 4.0 : 5.0 ) * k.y;
  }
  vec3 gfDalamPutar( vec3 v ) {
    return vec3( dot( v.xz, vec2( ${DALAM.U} ) ), v.y, dot( v.xz, vec2( ${DALAM.T} ) ) );
  }
  void gfDalam( vec3 w, vec3 n, vec3 r, inout vec3 difus, inout float kilap ) {
    if ( gfDalamL.w < .5 ) return;
    vec3 N = gfDalamPutar( n ), q = gfDalamPutar( w - gfDalamL.xyz ) + N * .2;
    q = ( q - vec3( ${f(DALAM.u[0])}, ${f(DALAM.y[0])}, ${f(DALAM.t[0])} ) ) * vec3( ${skala('u')}, ${skala('y')}, ${skala('t')} );
    difus = gfDalamArah( q, N );
    kilap = min( dot( gfDalamArah( q, gfDalamPutar( r ) ), vec3( .2126, .7152, .0722 ) ), 1.2 );
  }
#endif`;

const U = {
  gfLantaiT: { value: null },
  gfLantaiZ: { value: null },
  gfLantaiM: { value: null },
  gfLantaiV: { value: null },
  gfLantaiY: { value: 0 }, // tinggi lantai yang sedang dicerminkan; lantai di tinggi lain memakai pantulan biasa
  gfLantaiB: { value: new Float32Array(4) }, // baris kedalaman kamera cermin, untuk mendapat jarak benda yang terpantul
  gfLantaiS: { value: new Float32Array(4) }, // ukuran cermin (x, y), jumlah tingkat, dan 1 kalau ada isinya
};
// cat tembok: bekas rol yang sangat halus, warna yang tidak rata benar, dan kusam di dekat lantai
function tembokCat(m) {
  const lama = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    lama?.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_physical_fragment>',
      `#ifdef USE_FOG
      {
        vec3 cW = cameraPosition + vFogArah - gfDalamL.xyz, cN = gfDalamPutar( inverseTransformDirection( normal, viewMatrix ) );
        vec3 cQ = gfDalamPutar( cW );
        bool cT = abs( cN.x ) < abs( cN.z );
        vec2 cU = abs( cN.y ) > .7 ? cQ.xz : vec2( cT ? cQ.x : cQ.z, cQ.y );
        float cJ = exp( - length( vFogArah ) * .16 );
        vec4 a = texture2D( gfDerau, cU * vec2( .16, .11 ) + .3 ), b = texture2D( gfDerau, cU * vec2( .53, .21 ) + .7 );
        vec4 c = texture2D( gfDerau, cU * 3.7 );
        float kusam = exp( - max( cQ.y - 1.0, 0.0 ) * 1.7 ) * step( .9, cQ.y );
        diffuseColor.rgb *= 1.0 + ( a.z - .5 ) * .045 + ( b.z - .5 ) * .03 + ( c.z - .5 ) * .06 * cJ;
        diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( .9, .87, .8 ), kusam * smoothstep( .3, .75, b.z + a.z * .4 ) );
        vec3 miring = vec3( c.x - .5, c.y - .5, c.x - c.y ) * .07 * cJ + vec3( b.x - .5, 0.0, b.y - .5 ) * .03;
        normal = normalize( normal + ( viewMatrix * vec4( miring, 0.0 ) ).xyz );
      }
#endif
#include <lights_physical_fragment>`,
    );
  };
  const k = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => k() + '|gfcat2';
  return m;
}
// lantai: pantulannya tajam di dekat kaki benda dan makin kabur untuk yang tinggi, seperti kayu berpernis yang sudah lama dipakai
// game tidak masuk ke masjid: bahannya jadi bahan biasa, tanpa cermin dan cahaya ruang
let biasa = false;
export const tanpaRuang = v => (biasa = v);

export function bahanDalam(T, m, { lantai = 0, kasar = 0.05, cat = 0 } = {}) {
  // butir semen luar ruang (GF_MULUS mematikannya) terlalu kasar untuk cat dan kayu yang dilihat dari dekat
  m.defines = { ...m.defines, GF_DALAM: '', GF_MULUS: '' };
  if (biasa) {
    delete m.defines.GF_DALAM;
    return m;
  }
  if (cat) return tembokCat(m);
  if (!lantai) return m;
  U.gfLantaiM.value ||= new T.Matrix4();
  U.gfLantaiV.value ||= new T.Matrix4();
  m.defines.GF_LANTAI = '';
  const lama = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    lama?.call(m, s, r);
    Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
          uniform sampler2D gfLantaiT, gfLantaiZ;
          uniform mat4 gfLantaiM, gfLantaiV;
          uniform vec4 gfLantaiB, gfLantaiS;
          uniform float gfLantaiY;
          // seberapa jauh benda di titik cermin u dari lantainya: 0 menempel, 1 jauh sekali
          float gfLantaiJauh( vec2 u, float d ) {
            u = clamp( u, .002, .998 );
            vec2 t = ( u * 2.0 - 1.0 ) / gfLantaiB.zw;
            float n = texture2D( gfLantaiZ, u ).r * 2.0 - 1.0 - gfLantaiB.x * t.y - gfLantaiB.y, z = gfLantaiS.z / ( abs( n ) < 1e-6 ? 1e-6 : n );
            if ( z < 0.0 || z > 200.0 ) z = 200.0;
            return clamp( 1.0 - max( d, .01 ) / z, .01, 1.0 );
          }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `#ifdef USE_FOG
        if ( gfLantaiS.w > .5 && abs( cameraPosition.y + vFogArah.y - gfLantaiY ) < .3 ) {
          vec3 lP = cameraPosition + vFogArah, lE = - normalize( vFogArah );
          vec3 lN = inverseTransformDirection( normal, viewMatrix );
          // diambil sedikit di atas lantai, makin jauh makin tinggi: di garis kaki dinding satu titik cermin
          // memuat dinding sekaligus penutupnya, dan tepinya jadi bergerigi
          vec4 lC = gfLantaiM * vec4( lP + vec3( 0.0, .01 + .005 * length( vFogArah ), 0.0 ), 1.0 );
          vec2 lU = lC.xy / lC.w * .5 + .5;
          float lZ = - ( gfLantaiV * vec4( lP, 1.0 ) ).z;
          // papan yang dipasang tangan tidak pernah rata benar: pantulannya bergelombang pelan dan patah di tiap bilah
          vec2 lG = ( texture2D( gfDerau, lP.xz / 3.1 ).xy - .5 ) * .016 + ( texture2D( gfDerau, lP.zx / .83 ).xy - .5 ) * .006 + lN.xz * .12;
          vec2 lB = lG * vec2( .55, 1.5 );
          // jarak benda yang terpantul, dibaca dari kedalaman cermin di beberapa titik lalu dirata-rata: kalau hanya satu titik, tepi
          // pantulannya bergerigi di batas benda dekat dan jauh
          float lK = .5;
          for ( int j = 0; j < 2; j ++ ) {
            float n = 0.0;
            for ( int i = 0; i < 9; i ++ ) {
              float a = float( i ) * 2.3999632, q = sqrt( float( i ) / 9.0 ) * KASAR * lK * 1.4;
              n += gfLantaiJauh( lU + lB * lK + vec2( cos( a ), sin( a ) * 3.6 ) * q, lZ );
            }
            lK = n / 9.0;
          }
          // yang tinggi dan jauh (jendela atas) nyaris lebur di pernis yang kusam; kaki sekat dan pintu tetap terbaca
          vec3 lQ = gfDalamPutar( lP - gfDalamL.xyz ), lD = gfDalamPutar( vec3( - lE.x, lE.y, - lE.z ) );
          vec2 lT = ( vec2( lD.x > 0.0 ? 13.6 : -13.6, lD.z > 0.0 ? 13.6 : -11.3 ) - lQ.xz ) / ( sign( lD.xz ) * ( abs( lD.xz ) + 1e-4 ) );
          // tinggi titik di dinding ruang salat yang terpantul di sini
          float lY = max( abs( lQ.x ), lQ.z ) < 13.6 && lQ.z > -11.3 ? lD.y * min( lT.x, lT.y ) : 0.0, lH = smoothstep( 4.5, 7.0, lY );
          float lJ = lK * ( 1.0 + 3.2 * lH );
          float lR = KASAR * lJ * gfLantaiS.y;
          vec2 lA = lU + lB * lK;
          // tanpa undian per titik layar: bintiknya kelihatan. Celah antar ambilan ditutup tingkat gambar yang lebih kecil
          float lL = max( log2( lR * 1.9 ), 0.0 );
          // dijumlah sesudah diredam, supaya tepi jendela yang menyilaukan tetap lembut
          vec3 lS = vec3( 0.0 );
          float lW = 0.0;
          for ( int i = 0; i < 28; i ++ ) {
            float e = ( float( i ) + .5 ) / 28.0, a = float( i ) * 2.3999632, q = sqrt( e ), w = exp( - e * 2.2 );
            vec2 u = clamp( lA + vec2( cos( a ) * 2.0, sin( a ) * 4.2 ) * q * KASAR * lJ, .002, .998 );
            vec3 c = textureLod( gfLantaiT, u, lL ).rgb;
            lS += c / ( 1.0 + dot( c, vec3( .3 ) ) ) * w;
            lW += w;
          }
          lS /= lW;
          lS /= max( 1.0 - dot( lS, vec3( .3 ) ), .03 );
          // jendela dan langit yang terpantul diredam: lapisan pernisnya sudah kusam, di foto 960 hanya samar
          float lM = dot( lS, vec3( .3, .5, .2 ) );
          // halaman yang terik mentok sedikit di atas terang dinding: matanya sudah terbiasa dengan ruangan
          float lSilau = max( lM - .05, 0.0 );
          lS *= mix( 1.0, .4, lH ) * ( min( lM, .05 ) + lSilau / ( 1.0 + lSilau / .05 ) ) / max( lM, 1e-4 );
          float lF = .045 + .955 * pow( 1.0 - max( lE.y, 0.0 ), 5.0 );
          lF *= mix( 1.0, .55, smoothstep( .02, .5, lF ) ) * LAPIS;
          outgoingLight = totalDiffuse * ( 1.0 - lF ) + lS * lF + reflectedLight.directSpecular;
        }
#endif
#include <opaque_fragment>`,
      )
      .replaceAll('KASAR', kasar.toFixed(3))
      .replaceAll('LAPIS', lantai.toFixed(2));
  };
  const k = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => k() + '|gflantai14' + lantai + kasar;
  return m;
}

export function dalam(T, { renderer: r, scene, akar, besar = 0, sembunyi = () => [] }) {
  const vk = new T.PerspectiveCamera(),
    uk = new T.Vector2(),
    p = new T.Vector3(),
    t = new T.Vector3(),
    bid = new T.Plane(),
    mS = new T.Matrix4(),
    v4 = new T.Vector4(),
    q4 = new T.Vector4(),
    letak = bersama.gfDalamL.value;
  let rt = null,
    muat = null,
    tex = null;
  letak.fill(0);
  U.gfLantaiS.value[3] = 0;
  // penutup di sekeliling lantai, hanya untuk cermin. Kamera cermin ada di bawah lantai, jadi tanpa ini ia mengintip lewat bawah
  // kaki dinding, dan langit di sana ikut terpantul jadi garis putih. Bentuk lubangnya sama dengan lantai() di masjid-salat.js
  const lubangi = P => {
    const s = new T.Shape([[-150, -150], [150, -150], [150, 150], [-150, 150]].map(v => new T.Vector2(...v))); // prettier-ignore
    s.holes.push(new T.Path(P.map(v => new T.Vector2(...v))));
    return new T.ShapeGeometry(s);
  };
  const R = 13.6,
    S = 16.75; // selasar batu hitam di balik sekat ikut memantul
  // kaki panel cembung di dinding kiblat (lengkungnya sama dengan kiblat() di masjid-salat.js): lantai di baliknya ikut ditutup
  const kiblat = [[-13.2, -8.55], [-7.75, -2.45], [2.45, 7.75], [8.55, 13.2]].flatMap(([a, b]) =>
    [...Array(11).keys()].map(i => [a + ((b - a) * i) / 10, -11.27 + 0.1 + 0.62 * Math.sin((Math.PI * i) / 10) ** 0.8]),
  ); // prettier-ignore
  const bentuk = {
    // prettier-ignore
    ruang: lubangi([
      [-R + 0.05, -11.25], ...kiblat, [R - 0.05, -11.25], [R - 0.05, -11], [S, -11], [S, 11], [R - 0.05, 11], [R - 0.05, R - 0.05],
      [11, R - 0.05], [11, S], [-11, S], [-11, R - 0.05], [-R + 0.05, R - 0.05], [-R + 0.05, 11], [-S, 11], [-S, -11], [-R + 0.05, -11],
    ]),
    serambi: lubangi([[18.1, -11.1], [28.1, -11.1], [28.1, 11.1], [18.1, 11.1]]), // prettier-ignore
  };
  const penutup = new T.Mesh(
    bentuk.ruang,
    new T.MeshBasicMaterial({ color: '#6b5a4c', side: T.DoubleSide, fog: false }),
  );
  penutup.name = 'penutupcermin';
  penutup.visible = penutup.matrixAutoUpdate = false;
  scene.add(penutup);
  // letak kamera di sumbu masjid
  const setempat = k => {
    const x = k.position.x - akar.position.x - DALAM.pusat[0],
      z = k.position.z - akar.position.z - DALAM.pusat[1];
    return [x * DALAM.U[0] + z * DALAM.U[1], x * DALAM.T[0] + z * DALAM.T[1]];
  };
  const tanah = () => tinggiLereng(...DALAM.pusat);
  const unduh = async () => {
    const { u, t: v, y } = SEL,
      d = new Uint8Array(u * v * y * 6 * 4);
    await Promise.all(
      [0, 1, 2, 3, 4, 5].map(async e => {
        const j = await fetch(new URL(`../../data/panggang/dalam-${e}.webp`, import.meta.url));
        if (!j.ok) throw new Error('dalam-' + e + ' ' + j.status);
        const b = await createImageBitmap(await j.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }),
          c = document.createElement('canvas');
        c.width = b.width;
        c.height = b.height;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(b, 0, 0);
        b.close?.();
        for (let k = 0; k < y; k++)
          d.set(g.getImageData((k % 7) * u, ((k / 7) | 0) * v, u, v).data, (e * y + k) * u * v * 4);
      }),
    );
    tex = bersama.gfDalamT.value;
    tex.dispose();
    tex.image = { data: d, width: u, height: v, depth: y * 6 };
    tex.needsUpdate = true;
    letak.set([DALAM.pusat[0] + akar.position.x, tanah(), DALAM.pusat[1] + akar.position.z, 1]);
  };
  function cermin(k, y, J, g) {
    penutup.geometry = g;
    U.gfLantaiY.value = y;
    r.getDrawingBufferSize(uk);
    const w = Math.max(64, Math.round(uk.x * besar)),
      h = Math.max(64, Math.round(uk.y * besar));
    if (!rt || rt.width !== w || rt.height !== h) {
      rt?.depthTexture?.dispose();
      rt?.dispose();
      const z = new T.DepthTexture(w, h, T.UnsignedIntType);
      z.minFilter = z.magFilter = T.NearestFilter;
      rt = new T.WebGLRenderTarget(w, h, {
        type: T.HalfFloatType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
        depthTexture: z,
      });
      U.gfLantaiT.value = rt.texture;
      U.gfLantaiZ.value = z;
    }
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
    U.gfLantaiM.value.copy(vk.projectionMatrix).multiply(vk.matrixWorldInverse);
    U.gfLantaiV.value.copy(vk.matrixWorldInverse);
    vk.far = Math.min(k.far, 120);
    J?.ikut(vk, 2.6);
    vk.far = k.far;
    // yang di bawah lantai dipotong: bidang dekat kamera dimiringkan sejajar lantai
    bid.setFromNormalAndCoplanarPoint(t.set(0, 1, 0), p.set(0, y - 0.01, 0)).applyMatrix4(vk.matrixWorldInverse);
    v4.set(bid.normal.x, bid.normal.y, bid.normal.z, bid.constant);
    const e = vk.projectionMatrix.elements;
    q4.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    v4.multiplyScalar(2 / v4.dot(q4));
    e[2] = v4.x;
    e[6] = v4.y;
    e[10] = v4.z + 1;
    e[14] = v4.w;
    U.gfLantaiB.value.set([e[6], -e[10], e[0], e[5]]);
    U.gfLantaiS.value.set([w, h, e[14], 1]);
    // yang terpantul lewat pintu dan jendela cukup halamannya: kota, danau, dan TULT tidak ikut dicerminkan
    const jauh = [],
      pilah = o => {
        for (const c of o.children)
          if (c.name === 'elektro' || /^(lahan|cakrawala|siluet)/.test(c.name)) continue;
          else if (c.isMesh) jauh.push(c);
          else pilah(c);
      };
    pilah(akar);
    const tutup = [...sembunyi(), ...jauh].filter(o => o?.visible);
    for (const o of tutup) o.visible = false;
    const [ax, az] = [akar.position.x + DALAM.pusat[0], akar.position.z + DALAM.pusat[1]];
    penutup.matrix.set(DALAM.U[0], DALAM.T[0], 0, ax, 0, 0, 1, y + 0.004, DALAM.U[1], DALAM.T[1], 0, az, 0, 0, 0, 1);
    penutup.matrixWorldNeedsUpdate = penutup.visible = true;
    const rt0 = r.getRenderTarget(),
      nada = r.toneMapping,
      cc = r.getClearColor(new T.Color()),
      ca = r.getClearAlpha();
    r.toneMapping = T.NoToneMapping;
    r.setClearColor(0, 1);
    // lantai yang sedang dicerminkan tidak boleh membaca cerminnya sendiri
    U.gfLantaiS.value[3] = 0;
    const [a, b] = [U.gfLantaiT.value, U.gfLantaiZ.value];
    U.gfLantaiT.value = U.gfLantaiZ.value = null;
    r.setRenderTarget(rt);
    r.clear();
    r.render(scene, vk);
    r.setRenderTarget(rt0);
    U.gfLantaiT.value = a;
    U.gfLantaiZ.value = b;
    U.gfLantaiS.value[3] = 1;
    r.setClearColor(cc, ca);
    r.toneMapping = nada;
    for (const o of tutup) o.visible = true;
    penutup.visible = false;
  }
  return {
    ikut(k, J) {
      const [u, v] = setempat(k),
        d = Math.hypot(Math.max(0, Math.abs(u) - 17), Math.max(0, Math.abs(v) - 17)),
        y = tanah() + LANTAI;
      if (d < 70 && !muat) muat = unduh().catch(e => console.warn('cahaya dalam masjid gagal dimuat:', e));
      // bahan lantainya baru ada sesudah daerah masjid termuat; sebelum itu belum ada yang memantul
      const dekat = besar && U.gfLantaiV.value && d < 14 && k.position.y > y && k.position.y < y + 9;
      if (!dekat) {
        U.gfLantaiS.value[3] = 0;
        return;
      }
      k.updateMatrixWorld();
      // satu cermin untuk satu tinggi lantai: di serambi (dan dari plaza yang melihat ke dalamnya) yang dicerminkan ubin kremnya
      const rendah = u > 17.4 && Math.abs(v) < 16 && k.position.y < y + 3;
      if (rendah) cermin(k, tanah() + SERAMBI, J, bentuk.serambi);
      else cermin(k, y, J, bentuk.ruang);
    },
    // matriks dari ruang kamera ke sumbu masjid (u, tinggi, t), untuk memilah mana yang di luar bangunan (pasca.js)
    sumbu(k) {
      const [x, z] = [akar.position.x + DALAM.pusat[0], akar.position.z + DALAM.pusat[1]],
        [a, b, c, d] = [...DALAM.U, ...DALAM.T];
      k.updateMatrixWorld();
      return mS
        .set(a, 0, b, -a * x - b * z, 0, 1, 0, -tanah(), c, 0, d, -c * x - d * z, 0, 0, 0, 1)
        .multiply(k.matrixWorld);
    },
    // 0..1: kamera di bawah atap lengkung aula
    aula(k) {
      const [u, v] = setempat(k),
        a = Math.min(1, Math.max(0, Math.min(14.5 - Math.abs(u), v - 16.5, 43 - v) / 2.5));
      return k.position.y - tanah() < 4.5 ? a * a * (3 - 2 * a) : 0;
    },
    terang(k) {
      const [u, v] = setempat(k),
        y = k.position.y - tanah();
      if (y < 0.8 || y > 9) return 0;
      const s = Math.max(Math.abs(u), Math.abs(v)),
        q = Math.min(1, Math.max(0, (18.6 - s) / 3.5));
      // di dalam ruang imam mata menyesuaikan lagi, seperti kamera ponsel; berhenti di pintu gerbang VIP
      const imam = Math.abs(u) < 2.2 && v < -8.35 ? Math.min(1, (-8.35 - v) / 2, Math.max(0, (v + 20.4) / 1.4)) : 0;
      // serambi beratap rendah: terbuka pelan sepanjang 7 m dari kisinya, supaya terangnya tidak melonjak waktu melangkah masuk
      const e =
        Math.min(1, Math.max(0, Math.min((28 - u) / 7, (u - 14) / 2.5, (11 - Math.abs(v)) / 2.5))) *
        (y < 3.8 ? 0.85 : 0);
      // di bawah atap aula yang teduh bukaannya separuh jalan: halaman di luarnya menyilaukan (foto 895 dan 910)
      const a = this.aula(k);
      return Math.max(q * q * (3 - 2 * q), e * e * (3 - 2 * e), imam, 0.42 * a) * (1 + 0.45 * imam);
    },
    get siap() {
      return muat;
    },
    matikan() {
      besar = 0;
      U.gfLantaiS.value[3] = 0;
      scene.remove(penutup);
      rt?.depthTexture?.dispose();
      rt?.dispose();
      rt = null;
    },
    buang() {
      this.matikan();
      tex?.dispose();
      letak[3] = 0;
    },
  };
}
