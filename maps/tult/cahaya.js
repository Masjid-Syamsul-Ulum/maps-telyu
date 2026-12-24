// Langit, cahaya, kabut dan bayangan lembut (pagi cerah berawan tipis, matahari rendah di timur laut).
// Arah dunia: -Z barat, +Z timur, +X utara, -X selatan, Y ke atas.
// Gambar langit: tult/langit.jpg, dibuat dari rekaman drone sendiri di atas TULT, 23 Juli 2026 pukul 06:35: 26 gambar disambung
// keliling, gedung dan gunungnya dibuang, lalu warna dan awannya diteruskan sampai ke atas kepala. Letak matahari sesuai aslinya.
// Pakai:
//   const L = await cahaya(T, { scene, renderer, hp });      // sebelum modul lain digambar pertama kali
//   ... scene.add(parkiran) ...
//   L.update({ kecuali: [benda] });                          // sekali, setelah semua benda diam terpasang
//   L.bayangBenda(benda);                                    // bayangan sentuh yang ikut benda bergerak (1 draw)
//   L.ikut(camera, dt);                                      // tiap bingkai: pajanan otomatis seperti kamera asli
// ikut(): kamera drone menggelapkan lahan bila langit terang masuk bingkai (rekaman f2: aspal 71, c67: 143). Hanya mengubah satu angka.
// update() memanggang "seberapa banyak langit terlihat" ke satu tekstur (satu kali, tidak tiap bingkai) lalu memakainya
// di tanah, dan menggambar ulang peta bayangan. Panggil lagi hanya kalau benda diam berubah.

const SKALA = 1.42;                       // penguat seluruh cahaya; ubah satu angka ini untuk lebih terang / gelap
export const SURYA = [.448, 0, .894];     // arah matahari (mendatar), sama dengan letaknya di langit.jpg
const PUSAT = [.443, .141, .885];         // pusat terang, 8 derajat di atas cakrawala
const KUNCI = [.393, .485, .781];         // arah lampu utama (dinaikkan ke 29 derajat supaya bayangan tidak menutupi seluruh parkiran)
const PETA = { x: -180, z: -136, w: 288, d: 208, px: 1536, py: 1110 }; // daerah bayangan panggang, meter

const halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// terang langit (linear) per arah; bagian bawah = pantulan tanah
export function langit(x, y, z, o = [0, 0, 0]) {
  const h = Math.max(1e-4, Math.hypot(x, z)), k = ((x * SURYA[0] + z * SURYA[2]) / h + 1) / 2, a = Math.acos(Math.max(-1, Math.min(1, x * PUSAT[0] + y * PUSAT[1] + z * PUSAT[2]))) * 57.2958;
  const up = Math.max(0, y), t = halus(0, .75, up), s = halus(.1, .95, k), g1 = 2.5 * Math.exp(-((a / 24) ** 2)), g2 = .95 * Math.exp(-((a / 62) ** 2));
  const T0 = [.52, .62, .78], B0 = [1.12, .99, .80], Z0 = [.70, .85, 1.04];
  for (let i = 0; i < 3; i++) { const c = T0[i] + (B0[i] - T0[i]) * s; o[i] = c + (Z0[i] - c) * t + g1 * [1, .86, .62][i] + g2 * [1, .91, .75][i]; }
  if (y < 0) { const r = [.262, .236, .206], j = halus(0, .12, -y); for (let i = 0; i < 3; i++) o[i] = (o[i] * .62) * (1 - j) + r[i] * (.86 + .28 * s) * j; }
  return o;
}

// ---------- kabut yang warnanya ikut arah pandang: keemasan ke matahari, kebiruan ke seberangnya
function kabut(T) {
  const S = T.ShaderChunk; if (S.__tult) return; S.__tult = true;
  S.fog_pars_vertex = S.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;');
  S.fog_vertex = S.fog_vertex.replace('vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\n\tvFogArah = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;');
  S.fog_pars_fragment = S.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogArah;');
  S.fog_fragment = S.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
	float fogSurya = dot( normalize( vFogArah.xz + vec2( 1e-4 ) ), vec2( ${SURYA[0]}, ${SURYA[2]} ) );
	vec3 fogWarna = fogColor * mix( mix( vec3( .715, .80, .915 ), vec3( .985, .985, .98 ), smoothstep( -.75, .45, fogSurya ) ), vec3( 1.045, 1.015, .945 ), smoothstep( .45, .95, fogSurya ) );
	fogFactor = 1.0 - exp( - vFogDepth * fogDensity * ( 1.0 + vFogDepth * .0011 ) ); // udara pagi berkabut tipis: di atas 1 km hampir putih
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogWarna, fogFactor );`);
}

// ---------- lengkung nada seperti kamera: titik tengah .18 tetap, gelap sedikit lebih dalam, terang melandai.
// Pengganti NeutralToneMapping, yang mengurangi angka sama dari ketiga kanal sehingga hijau dan cokelat jadi terlalu pekat (kesan kartun).
function nada(T, r) {
  const S = T.ShaderChunk; S.tonemapping_pars_fragment = S.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
	vec3 y = max( color * toneMappingExposure, vec3( 0.0 ) ); float t = dot( y, vec3( .2126, .7152, .0722 ) ); // kontras naik saat pajanan turun, rona tetap
	vec3 x = pow( y * pow( clamp( t / .305, .06, 2.0 ), .62 * clamp( 1.0 - toneMappingExposure, 0.0, .6 ) ), vec3( 1.25 ) );
	return clamp( x / ( pow( x, vec3( .98 ) ) * 1.0121 + .5275 ) + .016 * max( 0.0, 1.0 - toneMappingExposure ), 0.0, 1.0 ); }`);
  r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1;
}

// ---------- bayangan panggang: dipasang ke bahan lewat onBeforeCompile
const U = { tGelap: { value: null }, gelapKotak: { value: null }, gelapKuat: { value: 1 } };
export function pasangGelap(m, { tinggi = 1 } = {}) { // m: MeshStandardMaterial; aman dipanggil berulang
  if (!m || m.userData.gelap || !m.isMeshStandardMaterial) return; m.userData.gelap = true;
  const lama = m.onBeforeCompile, kunci = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => { lama?.call(m, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDuniaG;').replace('#include <project_vertex>', `#include <project_vertex>
	{ vec4 pG = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		pG = instanceMatrix * pG;
	#endif
	vDuniaG = ( modelMatrix * pG ).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDuniaG;\nuniform sampler2D tGelap;\nuniform vec4 gelapKotak;\nuniform float gelapKuat;').replace('#include <aomap_fragment>', `#include <aomap_fragment>
	{ vec2 uG = ( vDuniaG.xz - gelapKotak.xy ) * gelapKotak.zw; vec2 tG = min( uG, 1.0 - uG );
	float gG = mix( 1.0, texture2D( tGelap, uG ).r, gelapKuat * smoothstep( 0.0, .02, min( tG.x, tG.y ) ) * ( 1.0 - smoothstep( .5, ${(2.6 * tinggi).toFixed(2)}, vDuniaG.y ) ) );
	reflectedLight.indirectDiffuse *= gG; reflectedLight.directDiffuse *= gG; reflectedLight.indirectSpecular *= gG; reflectedLight.directSpecular *= gG; }`); };
  m.customProgramCacheKey = () => (kunci ? kunci() : '') + '|gelap' + tinggi; m.needsUpdate = true;
}

export async function cahaya(T, { scene, renderer: r, hp = false } = {}) {
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  nada(T, r); kabut(T);
  // langit yang terlihat
  const sky = await new T.TextureLoader().loadAsync(new URL('./langit.jpg', import.meta.url).href);
  sky.colorSpace = T.SRGBColorSpace; sky.mapping = T.EquirectangularReflectionMapping; sky.generateMipmaps = false; sky.minFilter = T.LinearFilter; scene.background = sky;
  scene.fog = new T.FogExp2(0xe6e4df, .00058);
  // cahaya langit: rentang terang penuh, dihitung dari rumus
  const W = 256, H = 128, d = new Uint16Array(W * H * 4), hf = T.DataUtils.toHalfFloat, o = [0, 0, 0];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = ((i + .5) / W - .5) * 2 * Math.PI, e = ((j + .5) / H - .5) * Math.PI, c = Math.cos(e); langit(c * Math.cos(a), Math.sin(e), c * Math.sin(a), o); const q = (j * W + i) * 4; d[q] = hf(o[0]); d[q + 1] = hf(o[1]); d[q + 2] = hf(o[2]); d[q + 3] = hf(1); }
  const dt = new T.DataTexture(d, W, H, T.RGBAFormat, T.HalfFloatType); dt.mapping = T.EquirectangularReflectionMapping; dt.minFilter = dt.magFilter = T.LinearFilter; dt.wrapS = T.RepeatWrapping; dt.needsUpdate = true;
  const pm = new T.PMREMGenerator(r); const env = pm.fromEquirectangular(dt).texture; pm.dispose(); dt.dispose();
  scene.environment = env; scene.environmentIntensity = SKALA;
  // lampu utama: matahari pagi, bayangan sekali gambar
  const sun = new T.DirectionalLight(0xffdfb8, 1.75 * SKALA), P = [-8, 0, -22], n = hp ? 1024 : 2048;
  sun.target.position.set(...P); sun.position.set(P[0] + KUNCI[0] * 80, KUNCI[1] * 80, P[2] + KUNCI[2] * 80); sun.castShadow = true; sun.shadow.mapSize.set(n, n);
  Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 58, bottom: -58, near: 1, far: 190 }); sun.shadow.normalBias = .06; sun.shadow.bias = -.0005; sun.shadow.radius = 2.2; sun.shadow.intensity = .85;
  scene.add(sun, sun.target); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;

  // ---------- pemanggangan
  const rt = new T.WebGLRenderTarget(PETA.px, PETA.py, { format: T.RGBAFormat, type: T.UnsignedByteType, stencilBuffer: true, depthBuffer: true, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const jadi = new T.WebGLRenderTarget(PETA.px, PETA.py, { format: T.RGBAFormat, type: T.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, anisotropy: hp ? 2 : 8 });
  U.tGelap.value = jadi.texture;
  const arah = n => { // n arah berbobot terang langit x cos, disebar merata
    const A = [], M = 48, N = 192, w = []; let s = 0; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const y = Math.sqrt((j + .5) / M) * .985 + .012, a = (i + .5) / N * 2 * Math.PI, c = Math.sqrt(1 - y * y); langit(c * Math.cos(a), y, c * Math.sin(a), o); s += o[1]; w.push([s, c * Math.cos(a), y, c * Math.sin(a)]); }
    // kunci matahari ikut dihitung sebagai sumber lebar
    let q = 0; for (let i = 0; i < n; i++) { const t = (i + .5) / n * s; while (w[q][0] < t) q++; A.push(w[q].slice(1)); }
    return A; };
  const VS = `uniform vec2 geser; uniform vec4 kotak; varying vec2 vU; varying float vY;
	void main(){ vec4 p = vec4( position, 1.0 ); vU = uv;
	#ifdef USE_INSTANCING
		p = instanceMatrix * p;
	#endif
	p = modelMatrix * p; vY = p.y; vec2 q = p.xz - geser * p.y; q = ( q - kotak.xy ) * kotak.zw; gl_Position = vec4( q * 2.0 - 1.0, 0.0, 1.0 ); }`;
  const FS = `uniform float bobot; uniform float potong; uniform sampler2D peta; varying vec2 vU; varying float vY; void main(){ if( vY < .22 ) discard; if( potong > 0.0 && textureLod( peta, vU, 1.5 ).a < potong ) discard; gl_FragColor = vec4( bobot, bobot, bobot, 1.0 ); }`;
  function panggang(akar, kecuali, n) {
    const L = []; const diKecuali = m => { for (let p = m; p; p = p.parent) if (kecuali.includes(p)) return true; return false; };
    akar.updateMatrixWorld(true); akar.traverse(m => { if (m.isMesh && m.castShadow && m.visible && !m.userData.tanpaGelap && !diKecuali(m)) L.push(m); });
    const S2 = new T.Scene(), cam = new T.Camera(), bahan = new Map(), kotak = new T.Vector4(PETA.x, PETA.z, 1 / PETA.w, 1 / PETA.d), geser = { value: new T.Vector2() }, bobot = { value: 1 / n };
    U.gelapKotak.value = new T.Vector4(PETA.x, PETA.z, 1 / PETA.w, 1 / PETA.d);
    const buat = a => { const k = a.alphaTest > 0 && a.map ? a.map : null; if (bahan.has(k)) return bahan.get(k); const b = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { geser, kotak: { value: kotak }, bobot, potong: { value: k ? a.alphaTest : 0 }, peta: { value: k } }, side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: false, toneMapped: false, stencilWrite: true, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp, stencilFail: T.KeepStencilOp }); bahan.set(k, b); return b; };
    for (const m of L) { const a = Array.isArray(m.material) ? m.material[0] : m.material, b = buat(a); let c; if (m.isInstancedMesh) { c = new T.InstancedMesh(m.geometry, b, 1); c.instanceMatrix = m.instanceMatrix; c.count = m.count; } else c = new T.Mesh(m.geometry, b); c.matrixAutoUpdate = false; c.matrix.copy(m.matrixWorld); c.matrixWorld.copy(m.matrixWorld); c.matrixWorldAutoUpdate = false; c.frustumCulled = false; S2.add(c); }
    const st = { t: r.getRenderTarget(), ac: r.autoClear, cc: r.getClearColor(new T.Color()), ca: r.getClearAlpha(), au: r.shadowMap.autoUpdate, nu: r.shadowMap.needsUpdate }; r.shadowMap.needsUpdate = false; r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(true, true, true); r.autoClear = false;
    arah(n).forEach(([x, y, z], i) => { geser.value.set(x / y, z / y); for (const b of bahan.values()) b.stencilRef = i + 1; r.render(S2, cam); });
    // haluskan sedikit dan simpan sebagai terang (1 = langit terbuka); naungan daun meneruskan sebagian cahaya
    const Q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { a: { value: rt.texture }, px: { value: new T.Vector2(1 / PETA.px, 1 / PETA.py) } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: `uniform sampler2D a; uniform vec2 px; varying vec2 v; void main(){ float s = 0.0, w = 0.0; for( int i = -3; i <= 3; i ++ ) for( int j = -3; j <= 3; j ++ ){ float g = exp( - float( i * i + j * j ) / 7.0 ); s += g * texture2D( a, v + px * vec2( float( i ), float( j ) ) ).r; w += g; } float t = 1.0 - s / w; gl_FragColor = vec4( vec3( .13 + .87 * t ), 1.0 ); }`, depthTest: false, depthWrite: false, toneMapped: false }));
    Q.frustumCulled = false; const S3 = new T.Scene(); S3.add(Q); r.setRenderTarget(jadi); r.render(S3, cam);
    r.setRenderTarget(st.t); r.setClearColor(st.cc, st.ca); r.autoClear = st.ac; r.shadowMap.autoUpdate = st.au; r.shadowMap.needsUpdate = st.nu; Q.geometry.dispose(); Q.material.dispose(); for (const b of bahan.values()) b.dispose(); rt.dispose(); return L.length;
  }
  // tanah = benda yang memakai bayangan panggang (dan tidak perlu lagi membaca peta bayangan)
  function update({ akar = scene, tanah = null, kecuali = [], arah: n = hp ? 24 : 40 } = {}) {
    const T0 = tanah || akar.getObjectByName('tanah'); const G = T0 ? [T0] : [];
    if (!T0) akar.traverse(m => { if (m.isMesh && ['asphalt', 'herring', 'block', 'curb', 'lahan', 'kanstin'].includes(m.name) && !G.includes(m.parent)) G.push(m.parent); });
    for (const g of G) g.traverse(m => { if (m.isMesh) { pasangGelap(m.material); if (!m.castShadow) m.receiveShadow = false; } });
    akar.traverse(m => { if (!m.isMesh) return; if (m.userData.gelap) { pasangGelap(m.material); m.receiveShadow = false; } else if (m.material?.name === 'daun') pasangGelap(m.material); for (const b of [].concat(m.material || [])) if (b.userData?.pantul) b.envMapIntensity = SKALA; });
    let b = 0; try { b = panggang(akar, kecuali, n); } catch (e) { U.gelapKuat.value = 0; console.warn('bayangan panggang dilewati:', e.message); }
    r.shadowMap.needsUpdate = true; return b;
  }
  // pajanan otomatis: makin banyak langit (dan makin ke matahari) makin gelap lahannya; langit sendiri tetap putih
  const vd = new T.Vector3(); let pj = 1, awal = true;
  function ikut(cam, dt = 0, kuat = 1) {
    cam.getWorldDirection(vd); const h = Math.max(1e-4, Math.hypot(vd.x, vd.z)), brt = halus(.1, .95, (vd.x * SURYA[0] + vd.z * SURYA[2]) / h), lgt = halus(-.62, -.05, vd.y);
    const tuju = 1 - kuat * lgt * (.30 + .20 * brt); pj = awal || !dt ? tuju : pj + (tuju - pj) * (1 - Math.exp(-dt * 2.2)); awal = false; r.toneMappingExposure = pj; return pj;
  }
  // bayangan sentuh di bawah benda bergerak: kotak lembut, inti hampir hitam di bawah lantai mobil
  function bayangBenda(obj, { gelap = .86, tinggi = .018 } = {}) {
    obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(), b = new T.Box3(), q = new T.Box3(), mm = new T.Matrix4();
    obj.traverse(m => { if (!m.isMesh || !m.visible) return; m.geometry.boundingBox || m.geometry.computeBoundingBox(); b.union(q.copy(m.geometry.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, m.matrixWorld))); });
    const u = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), L = .7, g = new T.PlaneGeometry(u.x + 2 * L, u.z + 2 * L).rotateX(-Math.PI / 2), panjangX = u.x > u.z;
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false, uniforms: { s: { value: new T.Vector2(u.x / 2, u.z / 2) }, k: { value: gelap } },
      vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `uniform vec2 s; uniform float k; varying vec2 v;
	float kotakS( vec2 p, vec2 h, float r ){ vec2 q = abs( p ) - h + r; return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - r; }
	void main(){ float d = kotakS( v, s * ${panjangX ? 'vec2( .97, .90 )' : 'vec2( .90, .97 )'}, .35 ); float a = 1.0 - smoothstep( -.42, .10, d ), b = 1.0 - smoothstep( -.15, .62, d );
	vec2 w = abs( v ) - s * ${panjangX ? 'vec2( .60, .80 )' : 'vec2( .80, .60 )'}; float t = exp( - dot( w * w, ${panjangX ? 'vec2( 9.0, 22.0 )' : 'vec2( 22.0, 9.0 )'} ) );
	gl_FragColor = vec4( 0.01, 0.009, 0.008, k * max( max( a, b * .42 ), t * .9 ) ); }` }));
    m.position.set(c.x, b.min.y + tinggi, c.z); m.renderOrder = 2; m.name = 'bayangsentuh'; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; obj.add(m); return m;
  }
  return { sun, update, ikut, bayangBenda, sky, env, gelap: jadi, kuat: U.gelapKuat, jauh: 3200 };
}
