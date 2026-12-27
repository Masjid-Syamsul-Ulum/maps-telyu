// Pohon dari foto keliling (impostor): lima pohon utuh dipotret dari 9 x 9 arah (alat/tanaman/potret-pohon.cpp), lalu tiap pohon kampus yang tidak tepat di depan mata
// digambar sebagai satu lembar yang mencampur tiga arah terdekat, digeser menurut kedalamannya, dan disinari ulang oleh matahari, langit, kabut, dan peta bayangan map ini.
//   const I = await impostor(T, { uniform, kulit, terunduh });   J.impostor(I)   (jarak.js) hanya Tinggi dan Ultra di laptop; sebelum selesai dimuat pohon lama yang tampil
//   I.lembar, I.mat   impostornya      I.dekat[jenis], I.matDekat   pohon yang sama dengan daun satu per satu (alat/tanaman/dekat-pohon.py) untuk yang tepat di depan mata
//   I.pilih(x, z, jn) jenis dan undian satu pohon; jn = ukuran pohon asalnya (0 peneduh, 1 pohon halaman, 2 jarang; K di daunfoto.js)
// Gambar: alfa dan halus (2880, dua saluran: siluet, terang gelap tiap helai), warna (1440, akar kuadrat dari linear), rinci (1440: arah x, arah y, kedalaman, langit yang terlihat).
export const JENIS = { payung: { H: 7.741, Rm: 5.051, R: 6.169, y0: 3.989 }, bulat: { H: 7.691, Rm: 3.7, R: 5.361, y0: 4.251 }, lobus: { H: 7.996, Rm: 3.583, R: 5.386, y0: 4.119 }, tinggi: { H: 9.715, Rm: 3.087, R: 5.464, y0: 5.117 }, kerucut: { H: 7.83, Rm: 2.662, R: 4.057, y0: 4.002 } };
const N = 9, A = 2880, S = A / 2, NAMA = Object.keys(JENIS), n3 = v => v.toFixed(3), larik = f => `vec4[5](${NAMA.map(k => `vec4(${f(JENIS[k]).map(n3)})`)})`;
export const K = [[9.2, 5.5], [5, 2.7], [10.6, 6.2], [1.9, .9]]; // tinggi dan jari-jari tajuk pohon asal; 3 = pohon jauh, ukurannya di skala matriksnya
export const MULAI = 3.6, LEBAR = .3; // jarak ganti, dalam kali jari-jari bola pohon
// dari ketinggian drone pohon yang di bawah kamera tidak saling menutupi dan fotonya terlihat lembut, jadi jarak gantinya lebih jauh. y = tinggi kamera; rumus yang sama ada di iJauh()
export const NAIK = .4, naik = y => { const t = Math.min(1, Math.max(0, (y - 10) / 16)); return 1 + NAIK * t * t * (3 - 2 * t); };

// dibuka di pekerja supaya halaman tidak tersendat
const kerja = `onmessage = async e => { try { const { alamat, A, S } = e.data, buka = async u => { const b = await createImageBitmap(u, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), k = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true }); k.drawImage(b, 0, 0); b.close(); return k.getImageData(0, 0, k.canvas.width, k.canvas.height).data; };
	const alfa = new Uint8Array(A * A * 2); for (const k of [0, 1]) { const a = await buka(alamat[k ? 3 : 0]); for (let i = 0; i < A * A; i++) alfa[i * 2 + k] = a[i * 4]; } const w = new Uint8Array((await buka(alamat[1])).buffer), r = await buka(alamat[2]), c = new Uint8Array(S * S * 4);
	for (let y = 0, o = 0; y < S; y++) for (let x = 0; x < S; x++, o += 4) { const i = (y * A + x) * 4, j = ((y + S) * A + x) * 4; c[o] = r[i]; c[o + 1] = r[i + S * 4]; c[o + 2] = r[j]; c[o + 3] = r[j + S * 4]; } postMessage({ alfa, w, c }, [alfa.buffer, w.buffer, c.buffer]); } catch (x) { postMessage({ galat: String(x) }); } };`;

// jenis bergerombol seperti di kampus: bulat gelap paling banyak, payung lebar, yang tinggi dan yang meruncing menyela
export const pilih = (x, z, jn) => { const { sin, floor } = Math, pc = v => v - floor(v), u = pc(sin(floor(x * 3) * 12.99 + floor(z * 3) * 78.23) * 43758.5), rumpun = .5 + .5 * sin(x * .047 + 1.7 * sin(z * .029)) * sin(z * .041 + 1.3 * sin(x * .023) + 1), g = pc(rumpun * .72 + u * .62), B = !(jn % 3) ? [.16, .52, .70, .86, 9] : jn === 1 ? [.22, .54, .80, .90, 9] : [.6, .6, 9]; return [B.findIndex(b => g < b), u]; };

const UKURAN = `
	uniform float jam; mat4 iM; float iJ, iU; vec4 iUk; vec2 iS, iK; // iM: matriks pohon tanpa titipan, iUk: H Rm R y0 jenisnya, iS: skala mendatar dan tegak
	void iSiap() { const vec4 IJ[5] = ${larik(j => [j.H, j.Rm, j.R, j.y0])}; const vec2 IK[4] = vec2[4](${K.map(k => `vec2(${k.map(n3)})`)}); iM = instanceMatrix; iJ = iM[0][3]; iU = iM[1][3]; iK = IK[int(iM[2][3] + .5)]; iM[0][3] = iM[1][3] = iM[2][3] = 0.; iUk = IJ[int(iJ + .5)]; iS.y = iK.x / iUk.x; iS.x = iK.x < 2.2 ? iK.y / iUk.y : clamp(iK.y / iUk.y, .8 * iS.y, 1.38 * iS.y); }
	float iJauh() { vec2 h = vec2(iK.x * .5, iK.y); mat4 M = modelMatrix * iM; return isOrthographic || iK.x < 2.2 ? 99. : distance(cameraPosition, (M * vec4(0., h.x, 0., 1.)).xyz) / ((1. + ${NAIK.toFixed(2)} * smoothstep(10., 26., cameraPosition.y)) * length(h) * sqrt(max(dot(M[0].xyz, M[0].xyz), max(dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz))))); }`;
const TITIK = UKURAN + `
	varying vec3 iP, iRd; flat varying vec3 iA0, iA1, iA2, iB, iW; flat varying vec4 iG; flat varying vec4 iC; // iC: petak ketiga, jenis, undian
	vec3 iTitik() { iSiap(); mat4 M = modelMatrix * iM; float j = iJ, u = iU, sx = iS.x, sy = iS.y; vec2 k = iK;
		vec4 J = iUk; vec3 s = vec3(sx, sy, sx) * J.z;
		mat3 L = mat3(M); iA0 = L[0] * s.x; iA1 = L[1] * s.y; iA2 = L[2] * s.z; iB = (M * vec4(0., J.w * sy, 0., 1.)).xyz; mat3 B = inverse(mat3(iA0, iA1, iA2));
		vec3 c = B * (cameraPosition - iB), d; if (isOrthographic) c = B * vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); d = normalize(c);
		vec3 r = d.x * d.x + d.z * d.z > 1e-5 ? normalize(vec3(d.z, 0., -d.x)) : vec3(1., 0., 0.), y = cross(d, r); float f = isOrthographic ? 1. : clamp(inversesqrt(max(1. - 1. / dot(c, c), .1)), 1., 1.4);
		iP = (r * position.x + y * position.y) * f; iRd = isOrthographic ? -d : iP - c;
		vec3 n = vec3(d.x, max(d.y, .0), d.z); n /= abs(n.x) + abs(n.y) + abs(n.z); vec2 e = (vec2(n.x + n.z, n.x - n.z) * .5 + .5) * ${(N - 1).toFixed(1)}, o = clamp(floor(e), 0., ${(N - 2).toFixed(1)}), t = e - o;
		iG = vec4(o, o + 1.); iC = vec4(o + (t.x > t.y ? vec2(1., 0.) : vec2(0., 1.)), j, u); iW = vec3(1. - max(t.x, t.y), min(t.x, t.y), abs(t.x - t.y)); iW *= iW * iW; iW *= iW; iW /= iW.x + iW.y + iW.z;
		iW.z = clamp((iJauh() - ${MULAI.toFixed(2)}) / ${(LEBAR / 2).toFixed(3)}, 0., 1.); // bobot ketiga = 1 - dua yang lain, tempatnya dipakai untuk pudar
		if (iW.z <= 0.) return vec3(0.); vec3 P = iP * J.z; return vec3(P.x * sx, (P.y + J.w) * sy, P.z * sx); } // yang belum muncul tidak digambar
`;
const PETAK = `
	varying vec3 iP, iRd; flat varying vec3 iA0, iA1, iA2, iB, iW; flat varying vec4 iG; flat varying vec4 iC; uniform highp sampler2DArray iAlfa, iRinci; uniform mat4 projectionMatrix;
	void iArah(vec2 g, out vec3 d, out vec3 r, out vec3 y) { vec2 e = g * ${(2 / (N - 1)).toFixed(4)} - 1.; d = vec3((e.x + e.y) * .5, 0., (e.x - e.y) * .5); d.y = 1. - abs(d.x) - abs(d.z); d = normalize(d); r = d.x * d.x + d.z * d.z > 1e-5 ? normalize(vec3(d.z, 0., -d.x)) : vec3(1., 0., 0.); y = cross(d, r); }
	vec2 iPetak(vec2 g, vec3 p, vec3 r, vec3 y, out float luar) { vec2 q = abs(vec2(dot(p, r), dot(p, y))); luar = step(max(q.x, q.y), .985); return (g + clamp(vec2(dot(p, r) * .5 + .5, .5 - dot(p, y) * .5), .004, .996)) / ${N.toFixed(1)}; }`;
const DALAM = p => `{ vec4 q = projectionMatrix * viewMatrix * vec4(${p}, 1.); gl_FragDepth = clamp(q.z / q.w * .5 + .5, 0., 1.); }`;

const ACAK = 'float iGumpal(vec3 p) { return dot(sin(p + 1.9 * sin(p.yzx * .73 + 1.3)), vec3(1.)) / 3.; } float iAcak(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } vec3 iBunga(vec3 c, vec3 w, vec3 pohon, float u);';

export async function impostor(T, { uniform, kulit, terunduh = () => {} }) {
  const ambil = async f => { const r = await fetch(new URL('./pohon/' + f, import.meta.url)); if (!r.ok) throw new Error(r.url); return r; };
  const foto = await Promise.all(NAMA.map(n => Promise.all(['alfa', 'warna-s', 'rinci', 'halus'].map(async f => (await ambil(`${n}-${f}.webp`)).blob()))).concat((async () => [await (await ambil('dekat.bin')).arrayBuffer(), await createImageBitmap(await (await ambil('dekat.webp')).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })])())); terunduh(); const [bin, daun] = foto.pop();
  const b = URL.createObjectURL(new Blob([kerja], { type: 'text/javascript' })), W = [new Worker(b), new Worker(b)];
  const larikTex = (px, sal) => { const t = new T.DataArrayTexture(new Uint8Array(px * px * 5 * sal), px, px, 5); t.format = sal === 2 ? T.RGFormat : T.RGBAFormat; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; return t; };
  const alfa = larikTex(A, 2), warna = larikTex(S, 4), rinci = larikTex(S, 4);
  let no = 0; const kerjakan = async w => { for (let i; (i = no++) < 5;) { const h = await new Promise((ya, tidak) => { w.onmessage = e => e.data.galat ? tidak(new Error(e.data.galat)) : ya(e.data); w.onerror = tidak; w.postMessage({ alamat: foto[i], A, S }); }); alfa.image.data.set(h.alfa, i * A * A * 2); warna.image.data.set(h.w, i * S * S * 4); rinci.image.data.set(h.c, i * S * S * 4); } };
  try { await Promise.all(W.map(kerjakan)); } finally { for (const w of W) w.terminate(); URL.revokeObjectURL(b); }
  for (const t of [alfa, warna, rinci]) { t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; } // sesudah diunggah salinannya dilepas
  const u = { iAlfa: { value: alfa }, iWarna: { value: warna }, iRinci: { value: rinci }, jam: uniform.jam, pKam: uniform.pKam, pMobil: uniform.pMobil };

  // yang sama untuk lembar dan pohon dekat: warna jenis, cahaya matahari yang menembus tajuk, langit, dan daun yang memudar di antara kamera dan kendaraan
  const bersama = f => f.replace('void main() {', `
	vec3 iRona(vec3 c, float j, float u) { float u2 = fract(u * 57.3), u3 = fract(u * 191.9);
		c *= j < .5 ? vec3(.50, .60, .62) : j < 1.5 ? vec3(.33, .44, .50) : j < 2.5 ? vec3(.68, .62, .48) : j < 3.5 ? vec3(.36, .46, .50) : vec3(.37, .69, .50);
		c *= mix(vec3(.90, 1., 1.06), vec3(1.16, 1.04, .84), u2 * u2) * (.74 + .52 * u3); return mix(vec3(dot(c, vec3(.3, .6, .1))), c, .80); }
	// kecrutan di sekitar danau: bunga jingga merah berkumpul di pucuk ranting luar, hanya di sebagian pohon
	vec3 iBunga(vec3 c, vec3 w, vec3 pohon, float u) { if (distance(pohon.xz, vec2(-385., 312.)) > 130. || fract(u * 13.7) < .75) return c; vec3 g = w / 1.05, o = floor(g); float h = iAcak(o), h2 = fract(h * 91.7), h3 = fract(h * 337.1); vec3 e = g - o - .5 - (vec3(h2, h3, fract(h * 53.9)) - .5) * .5; float pt = iGumpal(w * 23.), k = step(h, .46) * (1. - smoothstep(.21, .31, length(e * vec3(1., 1.35, 1.)) + .07 * pt)) * smoothstep(.45, .7, iLangit); return mix(c, mix(vec3(.42, .035, .012), vec3(.70, .13, .025), clamp(.5 + .6 * pt + .8 * e.y, 0., 1.)), k * .9); }
	float iButir() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
	void iPudar(vec3 w, inout float a) { vec3 ab = pMobil - pKam; float q = dot(w - pKam, ab) / max(dot(ab, ab), .01), t = clamp(q, 0., 1.), r = mix(.7, 2., t), v = max(smoothstep(r * .85, r * 1.1, distance(w, pKam + ab * t)), smoothstep(.92, 1.12, q)); if (v < .995) { float k = floor(v * 4. + iButir()) * .25; if (k < .2) discard; a *= k; } }
void main() {`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
	void RE_Direct_Pohon(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E, const in vec3 Nc, const in PhysicalMaterial m, inout ReflectedLight r) {
		float d = dot(N, L.direction), depan = saturate((d + .35) / 1.35), searah = saturate(-dot(E, L.direction)), buka = mix(.58, 1., smoothstep(.05, .6, iLangit));
		r.directDiffuse += L.color * RECIPROCAL_PI * m.diffuseColor * buka * (depan * (.55 + .45 * depan) + saturate((.45 - d) / 1.45) * (.22 + 1.6 * searah * searah) * vec3(.62, .66, .25));
		if (d > 0.) r.directSpecular += d * L.color * BRDF_GGX(L.direction, E, N, m) * .3 * buka; }
	#undef RE_Direct
	#define RE_Direct RE_Direct_Pohon`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = .3;')
      .replace('#include <lights_fragment_maps>', `
	#if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix(.46, 1.25, iLangit);\n#include <aomap_fragment>');
  const polosM = v => ['project_vertex', 'worldpos_vertex'].reduce((v, k) => v.replace(`#include <${k}>`, T.ShaderChunk[k].replace(/instanceMatrix/g, 'iM')), v); // matriks pohon tanpa titipan
  const mat = new T.MeshStandardMaterial({ alphaToCoverage: true, side: T.DoubleSide, roughness: .8, metalness: 0 }); mat.name = 'pohonimpostor'; mat.defines = { ...mat.defines, GF_DAUN: '' };
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, u); const C = T.ShaderChunk;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + TITIK).replace('#include <begin_vertex>', 'vec3 transformed = iTitik();');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PETAK + `
	uniform sampler2DArray iWarna; uniform vec3 pKam, pMobil; float iButir(); vec3 iRona(vec3 c, float j, float u); void iPudar(vec3 w, inout float a); vec3 iDunia, iN; float iLangit = 1.; ${ACAK}`)
      .replace('#include <shadowmap_pars_fragment>', C.shadowmap_pars_fragment.replace(/varying vec4 vDirectionalShadowCoord\[\s*NUM_DIR_LIGHT_SHADOWS\s*\];/, 'uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ]; vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];'))
      .replace('#include <map_fragment>', `
	{ vec4 w = vec4(0.), c = vec4(0.); vec3 nn = vec3(0.); vec2 qD = vec2(0.); float bD = 0., al = 0., hh = 0., hl = 0., L = iC.z;
		for (int i = 0; i < 3; i++) { vec2 g = i == 0 ? iG.xy : i == 1 ? iG.zw : iC.xy; float b = i == 2 ? 1. - iW.x - iW.y : iW[i]; vec3 d, r, y; iArah(g, d, r, y); float t = 1. / min(dot(iRd, d), -.05), h = 0., h0 = -dot(iP, d); float ada; vec2 v = iPetak(g, iP + iRd * h0 * t, r, y, ada), dx = dFdx(v), dy = dFdy(v); if (b < .003) continue;
			for (int k = 0; k < 2; k++) { h = textureLod(iRinci, vec3(v, L), 4.6).z * 2. - 1.; v = iPetak(g, iP + iRd * (h + h0) * t, r, y, ada); } // kedalaman yang dihaluskan: tajuk bergeser per gumpal, daunnya tidak tertarik
			if (b > bD) { bD = b; qD = (v * ${N.toFixed(1)} - g) * 2.; } vec2 ah = textureGrad(iAlfa, vec3(v, L), dx * .8, dy * .8).rg; float a = ah.r * ada, ab = b * (a + .002); hl += (ah.g * 2. - 1.) * ab; vec4 q = textureGrad(iRinci, vec3(v, L), dx, dy); vec3 k = textureGrad(iWarna, vec3(v, L), dx, dy).rgb; vec2 e = q.xy * 2. - 1.;
			al += a * b; c.rgb += k * k * ab; c.a += q.w * ab; h = q.z * 2. - 1.; hh += (h + h0) * t * ab; nn += (r * e.x + y * e.y + d * sqrt(max(.02, 1. - dot(e, e)))) * ab; w.x += ab; }
		if (al < .03) discard; c /= w.x; hh /= w.x; hl /= w.x; vec3 p = iP + iRd * hh; iDunia = iA0 * p.x + iA1 * p.y + iA2 * p.z + iB; iLangit = c.a; nn = normalize(nn); iN = normalize(iA0 * nn.x / dot(iA0, iA0) + iA1 * nn.y / dot(iA1, iA1) + iA2 * nn.z / dot(iA2, iA2));
		float px = .7 * length(fwidth(iP)) * ${(A / N / 2).toFixed(1)}; // titik gambar per titik layar
		float dk = 1. - smoothstep(.40, .85, px); vec2 hd = vec2(.5, 1.); if (dk > 0.) { hd = iHelai(qD * vec2(length(iA0), length(iA1))); al = mix(al, al + (hd.x - .55) * .75 * smoothstep(.02, .3, al) * (1. - smoothstep(.75, 1., al)), dk); hl = mix(hl, hl * .8 + (hd.y - .8) * 1.1, dk); }
		diffuseColor.a = saturate((al - .5) * mix(2.4, 1., smoothstep(.4, 1.4, px)) + .5);
		if (iW.z < .995) { float k = floor(iW.z * 4. + iButir()) * .25; if (k < .2) discard; diffuseColor.a *= k; } // muncul dulu, baru pohon dekatnya memudar
		diffuseColor.rgb = iRona(c.rgb, iC.z, iC.w) * (1. + .92 * hl); diffuseColor.rgb = iBunga(diffuseColor.rgb, iDunia, iB, iC.w); iLangit *= 1. + .35 * hl; iPudar(iDunia, diffuseColor.a); ${DALAM('iDunia')} }`)
      .replace('void main() {', `
	// helai yang lebih kecil dari satu titik gambar, hanya untuk pohon yang tampil lebih besar daripada fotonya: q meter di bidang pandang. Hasil: tertutup helai, terang helai
	vec2 iHelai(vec2 q) { vec2 a = q / .105, o = floor(a), f = a - o, z = vec2(0., .32); float atas = -1.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 e = vec2(float(x), float(y)); float h = iAcak(vec3(o + e, 1.)), h2 = fract(h * 57.31), h3 = fract(h * 313.7), w = h * 6.283; vec2 l = f - e - vec2(h2, h3); l = mat2(cos(w), -sin(w), sin(w), cos(w)) * l; float lb = .30 * (1. - l.x * l.x * 2.2), d = abs(l.y) - lb; if (d < .03 && h3 > atas) { atas = h3; z = vec2(1., .42 + .75 * h3 + .9 * l.y * (h2 - .35) - .25 * smoothstep(.05, .0, abs(l.y))); } } return z; }
void main() {`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(iN, 0.)).xyz);')
      .replace('#include <lights_fragment_begin>', `
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	{ vec4 q; 
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) { q = directionalShadowMatrix[ i ] * vec4( iDunia + iN * directionalLightShadows[ i ].shadowNormalBias, 1. ); vDirectionalShadowCoord[ i ] = q; }
	#pragma unroll_loop_end
	}
	#endif
	#include <lights_fragment_begin>`);
    s.vertexShader = polosM(s.vertexShader); s.fragmentShader = bersama(s.fragmentShader);
  };
  mat.customProgramCacheKey = () => 'tult-impostor11';
  // peta bayangan: lembar yang sama dilihat dari matahari
  mat.userData.bahanBayang = new T.ShaderMaterial({ uniforms: { iAlfa: u.iAlfa, iRinci: u.iRinci, jam: u.jam }, side: T.DoubleSide, colorWrite: false, vertexShader: TITIK + '\nvoid main() { vec4 p = vec4(iTitik(), 1.); gl_Position = projectionMatrix * modelViewMatrix * iM * p; }',
    fragmentShader: PETAK + `\nvoid main() { float al = 0., hh = 0., s = 0.; for (int i = 0; i < 3; i++) { vec2 g = i == 0 ? iG.xy : i == 1 ? iG.zw : iC.xy; float b = i == 2 ? 1. - iW.x - iW.y : iW[i]; vec3 d, r, y; iArah(g, d, r, y); float t = 1. / min(dot(iRd, d), -.05), h, h0 = -dot(iP, d); float ada; vec2 v = iPetak(g, iP + iRd * h0 * t, r, y, ada), dx = dFdx(v), dy = dFdy(v); if (b < .02) continue;
		for (int k = 0; k < 2; k++) { h = textureLod(iRinci, vec3(v, iC.z), 4.).z * 2. - 1.; v = iPetak(g, iP + iRd * (h + h0) * t, r, y, ada); } float a = textureGrad(iAlfa, vec3(v, iC.z), dx, dy).r * b * ada; al += a; hh += (h + h0) * t * a; s += a; }
		if (al < .42) discard; vec3 p = iP + iRd * hh / s; ${DALAM('iA0 * p.x + iA1 * p.y + iA2 * p.z + iB')} gl_FragColor = vec4(1.); }` });
  // ---------- pohon dekat
  const tDaun = new T.Texture(daun); tDaun.flipY = false; tDaun.premultiplyAlpha = false; tDaun.colorSpace = T.SRGBColorSpace; tDaun.anisotropy = 8; tDaun.needsUpdate = true;
  const matDekat = new T.MeshStandardMaterial({ map: tDaun, alphaToCoverage: true, side: T.DoubleSide, roughness: .7, metalness: 0 }); matDekat.name = 'pohondekat'; matDekat.defines = { ...matDekat.defines, GF_DAUN: '' };
  matDekat.onBeforeCompile = s => { Object.assign(s.uniforms, { jam: u.jam, pKam: u.pKam, pMobil: u.pMobil, iKulit: { value: kulit } });
    s.vertexShader = polosM(s.vertexShader.replace('#include <common>', '#include <common>\n' + UKURAN + '\nattribute vec4 tajuk; varying vec3 iNt, iDn; varying float iLg; flat varying vec3 iD, iB;'))
      .replace('#include <beginnormal_vertex>', 'iSiap(); vec3 objectNormal = normalize(normal / iS.xyx); { mat3 q = mat3(modelMatrix * iM); vec3 l = 1. / vec3(dot(q[0], q[0]), dot(q[1], q[1]), dot(q[2], q[2])); iNt = normalize(q * (tajuk.xyz / iS.xyx * l)); } iLg = tajuk.w; iB = (modelMatrix * vec4(iM[3].xyz, 1.)).xyz; iD = vec3(iJ, iU, clamp((' + (MULAI + LEBAR).toFixed(2) + ' - iJauh()) / ' + (LEBAR / 2).toFixed(3) + ', 0., 1.));')
      .replace('#include <begin_vertex>', 'vec3 transformed = (position * iUk.z + vec3(0., iUk.w, 0.)) * iS.xyx; { float f = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .9; transformed += .012 * step(uv.x, 1.5) * vec3(sin(jam * 1.7 + f + position.y * 9. + position.x * 7.), sin(jam * 2.3 + position.x * 11. + f), cos(jam * 1.4 + position.z * 9. + f)); if (iD.z <= 0.) transformed = vec3(0.); } iDn = (modelMatrix * iM * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = bersama(s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 iNt, iDn; varying float iLg; flat varying vec3 iD, iB; uniform vec3 pKam, pMobil; float iLangit = 1.; float iButir(); vec3 iRona(vec3 c, float j, float u); void iPudar(vec3 w, inout float a); uniform sampler2D iKulit; ' + ACAK + '\nvec3 iBatang(vec2 q) { q /= vec2(1.7, .42); vec2 k = vec2(.2425, .117), x = dFdx(q) * k, y = dFdy(q) * k; vec3 c = textureGrad(iKulit, vec2(.25375 + abs(fract(q.x * .5) * 2. - 1.) * k.x, .879 + abs(fract(q.y * .5) * 2. - 1.) * k.y), x, y).rgb; float l = dot(c, vec3(.3, .6, .1)); return mix(vec3(1.06, 1., .90), c / max(l, .01), .22) * .058 * pow(l / .085, 1.9); }')
      .replace('#include <map_fragment>', `{ iLangit = iLg; if (vMapUv.x > 1.5) { vec3 b = abs(normalize(vNormal * mat3(viewMatrix))); b.xz = pow(b.xz, vec2(3.)); diffuseColor.rgb = mix(iBatang(iDn.yx + iB.x), iBatang(iDn.yz + iB.z), b.x / (b.x + b.z + .001)) * mix(.75, 1.25, iAcak(floor(iB * 3.))); }
		else { vec4 c = texture2D(map, vMapUv); vec2 k = vec2(textureSize(map, 0)), x = dFdx(vMapUv) * k, y = dFdy(vMapUv) * k; float l = max(0., .5 * log2(max(dot(x, x), dot(y, y)))); c.a *= 1. + .22 * l; diffuseColor.rgb = iBunga(iRona(c.rgb, iD.x, iD.y), iDn, iB, iD.y); diffuseColor.a = saturate((c.a - .45) / max(fwidth(c.a), .001) + .5); if (diffuseColor.a < .06) discard; }
		if (iD.z < .995) { float k = floor(iD.z * 4. + iButir()) * .25; if (k < .2) discard; diffuseColor.a *= k; } iPudar(iDn, diffuseColor.a); }`)
      .replace('#include <normal_fragment_maps>', 'if (vMapUv.x < 1.5) { normal = normalize(normal * .55 + (viewMatrix * vec4(iNt, 0.)).xyz); float d = dot(normal, normalize(vViewPosition)); if (d < .05) normal = normalize(normal + normalize(vViewPosition) * (.05 - d)); }')); };
  matDekat.customProgramCacheKey = () => 'tult-pohondekat11';
  // dekat.bin (alat/tanaman/dekat-pohon.py) dimekarkan: tiap daun jadi satu bidang
  const dekat = (() => { const np = new Uint32Array(bin, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, np))), D = new DataView(bin); let o = 4 + np;
    return NAMA.map(nm => { const { daun: n, titik: m, segitiga: t, maks } = h.jenis[nm], V = n * 4 + m, P = new Float32Array(V * 3), Nr = new Int8Array(V * 4), U = new Float32Array(V * 2), C = new Int8Array(V * 4), I = new Uint32Array(n * 6 + t * 3); let v = 0;
      for (let i = 0; i < n; i++, o += 15) { const x = D.getInt16(o, true) / 32767, y = D.getInt16(o + 2, true) / 32767, z = D.getInt16(o + 4, true) / 32767; let a = D.getInt8(o + 6), b = D.getInt8(o + 7), c = D.getInt8(o + 8), d = D.getInt8(o + 9); const l = Math.hypot(a, b, c, d) || 1; a /= l; b /= l; c /= l; d /= l; const s = D.getUint8(o + 10) / 255 * maks, [g, u0, v0, u1, v1, r] = h.petak[D.getUint8(o + 11)], lg = D.getUint8(o + 12) / 2, gx = D.getInt8(o + 13) / 127, gz = D.getInt8(o + 14) / 127;
        const X = [1 - 2 * (b * b + c * c), 2 * (a * b + c * d), 2 * (a * c - b * d)], Y = [2 * (a * b - c * d), 1 - 2 * (a * a + c * c), 2 * (b * c + a * d)], Z = [2 * (a * c + b * d), 2 * (b * c - a * d), 1 - 2 * (a * a + b * b)]; let G = [gx, 1 - Math.abs(gx) - Math.abs(gz), gz]; if (G[1] < 0) G = [(1 - Math.abs(gz)) * (gx < 0 ? -1 : 1), G[1], (1 - Math.abs(gx)) * (gz < 0 ? -1 : 1)]; const gl = Math.hypot(...G) || 1;
        for (let k = 0; k < 4; k++, v++) { const e = k === 1 || k === 2 ? 1 : -1, f = k > 1 ? 1 : -1; P[v * 3] = x + (X[0] * e + Y[0] * f * r) * s; P[v * 3 + 1] = y + (X[1] * e + Y[1] * f * r) * s; P[v * 3 + 2] = z + (X[2] * e + Y[2] * f * r) * s; for (let q = 0; q < 3; q++) { Nr[v * 4 + q] = Z[q] * 127; C[v * 4 + q] = G[q] / gl * 127; } C[v * 4 + 3] = lg; U[v * 2] = (g % 2 + (e > 0 ? u1 : u0)) / 2; U[v * 2 + 1] = ((g >> 1) + (f > 0 ? v1 : v0)) / 2; } const q = i * 4; I.set([q, q + 1, q + 2, q, q + 2, q + 3], i * 6); }
      for (let i = 0; i < m; i++, v++, o += 11) { for (let q = 0; q < 3; q++) { P[v * 3 + q] = D.getInt16(o + q * 2, true) / 32767; Nr[v * 4 + q] = C[v * 4 + q] = D.getInt8(o + 6 + q); } C[v * 4 + 3] = D.getUint8(o + 9) / 2; U[v * 2] = 2; U[v * 2 + 1] = Math.atan2(P[v * 3 + 2], P[v * 3]) / 6.283; }
      for (let i = 0; i < t * 3; i++, o += 2) I[n * 6 + i] = n * 4 + D.getUint16(o, true);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nr, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('tajuk', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 20); return g; }); })();
  const lembar = new T.BufferGeometry(); lembar.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); lembar.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); lembar.setIndex([0, 1, 2, 0, 2, 3]); lembar.boundingSphere = new T.Sphere(new T.Vector3(), 20);
  for (const g of [lembar, ...dekat]) g.dispose = () => {}; // dipakai bersama semua daerah: tidak ikut dibuang waktu satu daerah dilepas (daerah.js)
  // pohon jauh (papan pipih, buildings.js) memakai lembar yang sama: tinggi dan lebarnya tetap, lebarnya dijepit supaya daunnya tidak melar
  const pohonJauh = m => { m.boundingSphere || m.computeBoundingSphere(); /* sebelum matriksnya dititipi */ const A = m.instanceMatrix.array, L = new T.Vector3(); for (let i = 0; i < A.length; i += 16) { if (A[i + 11] || !A[i + 5]) continue; const [j, u] = pilih(A[i + 12], A[i + 14], 3), J = JENIS[NAMA[j]], w = L.set(A[i], A[i + 1], A[i + 2]).length(), h = Math.hypot(A[i + 4], A[i + 5], A[i + 6]), a = K[3][0] / J.H * J.Rm / K[3][1] * h, f = Math.min(1.38 * a, Math.max(.8 * a, w)) / w; for (const k of [0, 1, 2, 8, 9, 10]) A[i + k] *= f; A[i + 3] = j; A[i + 7] = u; A[i + 11] = 3; } m.instanceMatrix.needsUpdate = true; m.instanceColor = null; m.geometry = lembar; m.material = mat; };
  return { pohonJauh, mat, matDekat, K, MULAI, LEBAR, naik, pilih, lembar, dekat, tekstur: [alfa, warna, rinci, tDaun] };
}
