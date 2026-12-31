// Gambar dan bahan semua tanaman: atlas foto daun (maps/telyu/data/daun, dibuat alat/tanaman/atlas.py) dan shadernya.
//   daun-*.webp   warna + alfa          rinci-*.webp   normal (merah, hijau) dan seberapa mudah cahaya menembus (biru)
// Gambar 2048 dimuat sebelum gambar pertama; yang 4096 menyusul kalau bukan versi ringan. Di Node tidak ada yang dimuat.
const alamat = f => new URL('../data/daun/' + f + '.webp', import.meta.url).href,
  dom = typeof Image !== 'undefined' && typeof fetch !== 'undefined' && typeof WebGL2RenderingContext !== 'undefined';
// lebar = diperkecil sampai selebar itu
const muat = async (f, lebar) => {
  const b = await (await fetch(alamat(f))).blob();
  try {
    const g = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    if (!lebar || g.width <= lebar) return g;
    const k = await createImageBitmap(g, {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
      resizeWidth: lebar,
      resizeHeight: Math.round((g.height * lebar) / g.width),
      resizeQuality: 'medium',
    });
    g.close();
    return k;
  } catch {
    const i = new Image();
    i.src = URL.createObjectURL(b);
    await i.decode();
    return i;
  }
};
let awal = null;
const pasangan = u => Promise.all([muat('daun-' + u), muat('rinci-' + u)]);
// enteng = mutu "Super ringan": satu gambar kecil, tanpa gambar rincinya
export const siapkan = async (enteng = false) => {
  if (dom)
    try {
      awal = enteng ? [await muat('daun-2k', 1024)] : await pasangan('2k');
    } catch (e) {
      console.warn('gambar daun gagal dimuat:', e);
    }
};

const RANTINGAN = `
  /* ranting berdaun dihitung, bukan dibaca dari gambar: ranting utama, ranting samping berselang-seling,
    helai di kiri kanannya. Ukuran helai tetap di dunia, tepinya setajam helai,
    dan tiap helai punya undian serta kemiringan sendiri */
  float acD(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  bool gPro = false;
  float gHl = .5, gSela = 0., gTebal = 0.;
  vec3 gHn = vec3(0.);
  vec4 gHl2 = vec4(0.);
  // p meter di kartu, S panjang kartu, A2 setengah lebarnya, P jarak antar helai, px meter per titik layar. Hasil:
  // cakupan, undian helai, letak sepanjang helai, sisi helai
  vec4 rantingan(vec2 p, float S, float A2, float P, float px, float b, out vec2 n) {
    p.y += .14 * A2 * sin(p.x * 5. / S + b * 6.3);
    float sy = p.y < 0. ? -1. : 1., ay = abs(p.y), kt = step(A2, S * .4), W = P * mix(3.9, 3.1, kt),
      m = .55 + .65 * fract(b * 7.7), len = sqrt(1. + m * m), g = .25 * sy + b * 3., xb = p.x - ay * m, u = xb / W + g,
      i = floor(u), hs = acD(vec2(i * 1.7 + sy * 3.1, b * 91.)), xc = (i + .5 - g) * W;
    float c = (fract(u) - .5) * W / len, t = ay * len + m * c,
      L = min(min(S * mix((.24 + .56 * hs) * (1.1 - .5 * xc / S), 1., kt),
      (A2 - P * .15 * kt - P * .4 * (1. - kt)) * len), (S - xc - P) * len / m), sc = c < 0. ? -1. : 1., ac = abs(c),
      kS = .75 + .6 * fract(hs * 17.3), sk = sqrt(1. + kS * kS);
    float v = (t - ac * kS) / P + .25 * sc, j = floor(v), h = acD(vec2(j + sc * .37, i * 7.3 + sy + b * 57.)),
      f = (fract(v) - .5 + (h - .5) * .22) * P / sk,
      z = (ac * sk + kS * f - .04 * P) / (W * .5 / len * sk * (.72 + .26 * fract(h * 7.9)));
    float ya = step(0., xc) * step(P * .2, (j + .5) * P) * step((j + .5) * P, L) * step(.07, fract(h * 23.7)),
      lb = P * .5 / sk * (.70 + .30 * fract(h * 3.3)), pr = z > 0. && z < 1. ? (1. - z) * sqrt(z) * 2.6 : -1.,
      s = abs(f) - lb * pr;
    float kayu = max(step(0., xc) * step(t, L) * clamp(.5 - (ac - .0035) / px, 0., 1.), step(p.x,
      S * .9) * clamp(.5 - (ay - .006) / px, 0., 1.)) * smoothstep(.02, .006, px),
      cak = ya * clamp(.5 - (s - gTebal) / px, 0., 1.);
    vec2 T = vec2(m, sy) / len, C = vec2(1., -m * sy) / len, A = (T * kS + C * sc) / sk;
    float w = clamp(f / lb, -1., 1.);
    n = vec2(-A.y, A.x) * w * .55 + A * (z - .35) * .7 + (vec2(fract(h * 11.3), fract(h * 41.9)) - .5) * 1.25;
    return kayu > cak ? vec4(kayu, -1., 0., 0.) : vec4(cak, h, z, w);
  }
        `;
const PROSEDUR = `
  // ---------- helai hitungan: kartu daun lebar dan halus, helai tunggal yang berbentuk (uv >= 2), serasah di kaki pohon (uv < -1)
  vec2 qK = fract(vMapUv * vec2(8., 4.));
  vec2 pS = vec2(vMapUv.x * 4. + 16., (vMapUv.y - .412) * 200.);
  if (vMapUv.x < -1.) {
    gPro = true;
    float r = length(pS) / 1.6, d1 = gumpalan(vLain.xyz * 2.3), d2 = gumpalan(vLain.zxy * 9.1 + 2.),
      hi = acD(floor(pS * 90.)), tb = vHl.y;
    float d3 = gumpalan(vLain.zyx * .9 + 5.),
      a = (1. - r) * 1.7 - 1.02 + tb * .72 + .85 * d1 * (1. - .5 * r) + .55 * d3 + .50 * d2;
    vec3 tnh = mix(vec3(.056, .043, .027), vec3(.105, .084, .053), .5 + .5 * d2) * (.8 + .4 * hi) * mix(.42, 1.,
      smoothstep(.06, .42, length(pS)));
    for (int k = 0; k < 2; k++) {
      float K = float(k);
      vec2 q = pS / (.105 - .03 * K) + K * 7.7, o = floor(q);
      float h = acD(o + vLain.w * 31.), an = h * 41., cn = cos(an), sn = sin(an);
      vec2 l = fract(q) - .5 - (vec2(fract(h * 7.3), fract(h * 13.1)) - .5) * .3;
      l = mat2(cn, sn, -sn, cn) * l;
      float s = abs(l.y) - .15 * (1. - l.x * l.x * 7.5), e = max(length(fwidth(q)) * .6, .02), ya = step(h,
        .20 + .34 * tb * (1. - r) - r * .10), cv = ya * clamp(.5 - s / e, 0., 1.);
      vec3 w = h * 9.7 - floor(h * 9.7) < .45 ? vec3(.125, .084, .046) : fract(h * 9.7) < .75 ? vec3(.21, .165,
        .095) : vec3(.11, .125, .045);
      tnh = mix(tnh, w * (.6 + .8 * fract(h * 29.)) * (1. + l.y * 1.6), cv);
      a = max(a, cv * smoothstep(1., .6, r + .3 * d1));
    }
    gHl2 = vec4(tnh, clamp(a * 1.5, 0., 1.) * smoothstep(1., .75, r));
  }
  else if (vMapUv.x > 1.5) {
    gPro = true;
    float z = vMapUv.x - 2., w = (vMapUv.y - 2.) * 2. - 1., e = fwidth(w) + .02;
    gHl = vHl.z;
    gHl2 = vec4(clamp(.5 - (abs(w) - (1. - z) * sqrt(max(z, 0.)) * 2.6) / e, 0., 1.), gHl, z, w);
  }
  // di dalam tajuk daunnya bertumpuk, jadi langit tidak mengintip lewat lubang jarum; dari jauh sela antar helai menutup supaya tajuk tetap rimbun
  else if (vHl.x > .01 && (vMapUv.x > .5 || sqrt(length(dxD) * length(dyD)) * vHl.x * 5.8 < .030)) {
    gPro = true;
    float S = vHl.x, asp = vMapUv.x < .5 ? .267 : .5, skY = vMapUv.x < .5 ? 4.923 : 4.,
      px = max(sqrt(length(dxD * vec2(8., skY * asp * 2.)) * length(dyD * vec2(8., skY * asp * 2.))) * S, 1e-4),
      P0 = (vMapUv.x < .5 ? .034 : vMapUv.x < .625 ? .036 : vTaj.z < -.5 ? .034 : .050) * (.85
        + .4 * fract(vLain.w * 17.7)), P = P0 * exp2(max(0., floor(log2(px * 1.7 / P0) + 1.)));
    gSela = smoothstep(.02, .10, px);
    gTebal = P * (.13 * (1. - smoothstep(.45, .85, vHl.y)) + .20 * gSela);
    vec2 p = vec2(qK.x, vMapUv.x < .5 ? (fract(vMapUv.y * 4.923) - .5) * asp * 2. : qK.y - .5) * S, n1, n2;
    vec4 a = rantingan(p, S, S * asp, P, px, vHl.z, n1);
    gHn = vec3(n1, 1.);
    if (a.x < .6) {
      vec2 o = p - vec2(S * .5, 0.);
      o = (asp < .4 ? mat2(-.978, .208, -.208, -.978) : mat2(-.47, .883, -.883, -.47)) * o;
      vec4 b = rantingan(o + vec2(S * .5, 0.), S, S * asp, P * 1.08, px, fract(vHl.z + .37), n2);
      if (b.x > a.x) {
        a = b;
        gHn = vec3(n2, .74);
      }
    }
    gHl2 = a;
    gHl = a.y;
    gBunga = acD(floor(p / .16) + vHl.z * 57.);
  }
  gTingkat = 0.;
        `;

export function bahanDaun(T, { aniso = 8, hemat = false, enteng = false } = {}) {
  const buat = (i, warna) => {
    let t;
    if (awal?.[i]) {
      t = new T.Texture(awal[i]);
      t.needsUpdate = true;
      t.generateMipmaps = true;
    } else {
      t = new T.DataTexture(new Uint8Array(warna), 1, 1, T.RGBAFormat);
      t.needsUpdate = true;
    }
    t.flipY = false;
    t.premultiplyAlpha = false;
    t.minFilter = awal?.[i] ? T.LinearMipmapLinearFilter : T.LinearFilter;
    t.magFilter = T.LinearFilter;
    t.anisotropy = aniso;
    if (!i) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const tex = buat(0, [90, 100, 55, 255]),
    rinci = buat(1, [128, 128, 120, 255]);
  let diminta = hemat || !awal;
  const susul = async () => {
    diminta = true;
    await new Promise(f => setTimeout(f, 2500));
    try {
      const b = await pasangan('4k');
      [tex, rinci].forEach((t, i) => {
        t.dispose();
        t.image = b[i];
        t.needsUpdate = true;
      });
    } catch (e) {
      console.warn('gambar daun tajam gagal dimuat, memakai yang kecil:', e);
    }
  };

  const u = {
    jam: { value: 0 },
    rinci: { value: rinci },
    pKam: { value: new T.Vector3() },
    pMobil: { value: new T.Vector3(0, -1e4, 0) },
  };
  const mat = new T.MeshStandardMaterial({
    map: tex,
    vertexColors: true,
    alphaTest: 0.42,
    alphaToCoverage: true,
    side: T.DoubleSide,
    roughness: 0.62,
    metalness: 0,
  });
  mat.name = 'daun';
  mat.userData.uniform = u;
  mat.defines = { ...mat.defines, GF_DAUN: '' }; // tajuk menerima matahari lebih dalam (tampilan/grafis/inti.js)
  const angin = !(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 1 : 0;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    // aux: x = 0 batang atau jerami, 1 daun; y = goyang
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `
          #include <common>
          attribute vec2 aux;
          varying float vDaun;
          varying float vPudar;
          varying vec4 vLain;
          uniform float jam;
          uniform vec3 pKam;
          uniform vec3 pMobil;
          varying vec4 vTaj;
          float gSkala = 1.;` +
          (hemat
            ? ''
            : `
              // kartu ranting: x sisi kartu di dunia, y seberapa di luar tajuk (serasah: seberapa tebal), z undian kartu, w 1 = bagian tajuk
              flat varying vec4 vHl;
              // batang tidak pernah lurus benar
              vec3 lengkung(vec3 p, float u) {
                return vec3(cos(u * 9.), 0.,
                  sin(u * 9.)) * (.030 * p.y + .11 * sin(p.y * 1.05 + u * 23.) * smoothstep(0., 1.6,
                  p.y)) + vec3(-sin(u * 9.), 0., cos(u * 9.)) * .08 * sin(p.y * 1.9 + u * 31.) * smoothstep(0., 1.6,
                  p.y);
              }
              // gumpal daun tempat titik ini: pusat xyz, w < 0 daun dan ranting halus, w >= 2 dahan (pecahannya =
              // seberapa dekat ke gumpal), 1 = bukan pohon bergumpal
              attribute vec4 lob;
              vec3 acakL(float a, float b) {
                return fract(sin(vec3(a * 12.99 + b * 78.23, a * 39.35 + b * 11.14, a * 73.16 + b * 52.23)) * 43758.5);
              }`),
      )
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
#if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
          // biru negatif cuma tanda (benda/tanaman/daerah.js), warnanya tetap
          vec3 warnaBuah = abs( instanceColor );
          vColor.xyz = abs( vColor.xyz );
          // warna tajuk tidak ikut mewarnai batang
          if ( aux.x < .5 && position.y > .5 ) vColor.xyz = color.xyz * mix( warnaBuah, vec3( dot( warnaBuah,
            vec3( .3, .6, .1 ) ) ), .85 );
#endif`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
          vDaun = clamp(aux.x, 0., 1.); // aux.x -1 dan di atas 50 = batang dan daun yang tetap lurus (palem, cemara)
#ifdef USE_INSTANCING
          vec2 letak = instanceMatrix[3].xz;
#else
          vec2 letak = position.xz;
#endif
#ifdef USE_INSTANCING
          if (${hemat ? '' : 'lob.w == 1. && '}aux.x > -.5 && aux.x < 50.) { // tajuk tiap pohon dilekuk sendiri, jadi pohon sejenis tidak kembar
            float u = fract(sin(dot(floor(letak * 3.), vec2(12.99, 78.23))) * 43758.5) * 6.28, k = smoothstep(1.6, 4.2,
              position.y);
            transformed.y += k * (position.y - 1.6) * (.30 * fract(u * 3.7) - .02) ;
            transformed.xz *= 1. - k * .22 * fract(u * 5.3);
            transformed += k * vec3(sin(position.y * .9 + u * 3. + position.z * .45),
              .75 * sin(position.x * .62 + u * 5.) + .5 * sin(position.z * .8 + u * 2.),
              sin(position.y * .8 + u * 7. + position.x * .5)) * .55;
            // perdu pangkas: tidak bulat sempurna, ada ranting yang mencuat. Ranting halus ikut bergeser bersama daunnya, dan helai tunggal tidak dipelintir
            float s = ${hemat ? 'step(.5, aux.x)' : 'max(step(.5, aux.x), step(.0005, aux.y))'} * (1.
              - smoothstep(1.05, 1.3, position.y)) * smoothstep(.05, .5, position.y);
            ${
              hemat
                ? ''
                : `transformed.xz *= 1. + s * (.10 * sin(atan(position.z, position.x + 1e-4) * 2. + u * 7. + position.y * 2.5)
                    + .05 * sin(position.y * 5. + u * 11.));
              transformed.xz += s * position.y * .10 * vec2(sin(u * 5.), cos(u * 5.));
              transformed += position.y > 0. && uv.x > -1. ? lengkung(transformed, u / 6.28) : vec3(0.);`
            }
            transformed += s * (vec3(sin(position.y * 5. + u * 3.),
              sin(position.x * 7. + u * 5.) * .7 + sin(position.z * 8. + u) * .6,
              sin(position.y * 6. + u * 7.)) * .055 + normal * ${
                hemat ? '.05' : '(aux.x < .5 || uv.x > 1.5 ? 0. : .05)'
              } * sin(dot(position, vec3(31., 23., 37.)) + u));
          }
#endif
          { // letak titik di dunia, dan undian warna tiap pohon
            vec4 w = vec4(transformed, 1.);
#ifdef USE_INSTANCING
            w = instanceMatrix * w;
#endif
            vLain = vec4((modelMatrix * w).xyz, fract(sin(dot(floor(letak * 3.), vec2(12.99, 78.23))) * 43758.5));
          }
          float fase = letak.x * .7 + letak.y * .9,
            embus = .55 + .45 * sin(jam * .37 + letak.x * .05 + letak.y * .04) + .5 * max(0.,
            sin(jam * .83 - letak.x * .11));
          transformed += aux.y * embus * vec3(sin(jam * 1.3 + fase + position.y * .8 + position.x * .9)
            + .4 * sin(jam * 4.1 + position.y * 5. + fase), .5 * sin(jam * 2.1 + position.x * 2.3
            + position.z * 1.9), cos(jam * 1.1 + fase + position.z * 1.1) + .4 * cos(jam * 3.7 + position.x * 5.));`,
      )
      // pohon bergumpal: tiap pohon menyusun gumpalnya sendiri menurut jenisnya. Letak untuk bayangan tetap yang
      // lama, jadi teduh tiap gumpal ikut pindah bersamanya
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vTaj = vec4(0., .5, -1., 0.);
#if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
        if (instanceColor.b < 0.) vTaj.z = -2.; // pohon besar kampus barat: warnanya dicocokkan sendiri dengan foto
#endif
        ${
          hemat
            ? ''
            : `vHl = vec4(max(aux.x - (aux.x > 50. ? 101. : 1.), 0.) * gSkala, 1., fract(aux.x * 977.3 + vLain.w * 5.3), 0.);
#ifdef USE_INSTANCING
              vHl.x *= length(instanceMatrix[1].xyz);
#endif
              // serasah selalu di atas tanahnya
              if (uv.x < -1.) {
                vHl.y = fract(vLain.w * 43.7);
                mvPosition.xyz *= .9965;
                gl_Position = projectionMatrix * mvPosition;
              }`
        }
        ${
          hemat
            ? ''
            : `#ifdef USE_INSTANCING
              if (lob.w != 1.) {
                float kd = lob.w < 0. ? -lob.w - 1. : floor(lob.w) - 2., jn = floor(kd / 64.), no = kd - jn * 64.,
                  ut = vLain.w, t = lob.w < 0. ? 1. : fract(lob.w) / .96;
                // kaki, tinggi, jari-jari
                vec3 K = jn < .5 ? vec3(2.7, 9.2, 5.5) : jn < 1.5 ? vec3(1.15, 5., 2.7) : vec3(4., 10.6, 6.2),
                  C = lob.xyz, P = transformed, h = acakL(no + 1., ut), g = acakL(no + 7., ut * 1.7 + .3), D;
                // jenis bergerombol: 0 lonjong tinggi gelap, 1 payung berlapis hijau segar, 2 jarang berdahan terlihat, 3 bulat padat
                float js = floor(clamp(.5 + .62 * sin(letak.x * .047 + 1.7 * sin(letak.y * .029)) * sin(letak.y
                  * .041 + 1.3 * sin(letak.x * .023) + 1.) + (ut - .5) * .95, 0., .999) * 4.);
                if (jn > .5 && js == 1.) js = 3.;
                float tg = (C.y - K.x) / (K.y - K.x), s, pp = .85, bg = 0.;
                vec2 cs = C.xz / K.z;
                if (js < .5) {
                  D = vec3(C.xz * mix(.86, .50, tg * tg) * (.8 + .3 * h.x), 0.).xzy;
                  D.y = K.x * .9 + (K.y - K.x) * (tg * 1.22 + (h.y - .5) * .30);
                  s = .88 + .42 * h.z;
                  pp = 1.;
                  bg = step(.93, g.x);
                }
                else if (js < 1.5) {
                  D = vec3(C.xz * (1.10 + .22 * (h.x - .5)), 0.).xzy;
                  float lp = floor(h.y * 3.) / 3.;
                  D.y = K.x + (K.y - K.x) * (.86 - .34 * dot(cs, cs) - .30 * lp);
                  s = 1.02 + .46 * h.z;
                  pp = .50;
                  bg = step(.95, g.x);
                }
                else if (js < 2.5) {
                  D = C + (h - .5) * vec3(.42, .30, .42) * K.z;
                  D.y += .5 * (K.y - K.x) * .2;
                  s = .58 + .52 * h.z;
                  pp = .68;
                  bg = step(.87, g.x);
                }
                else {
                  D = C + (h - .5) * vec3(.34, .30, .34) * K.z;
                  s = .84 + .55 * h.z * h.z;
                  pp = .9;
                  bg = step(.90, g.x);
                }
                D += .10 * K.z * vec3(sin(ut * 40.), 0., cos(ut * 40.)) * tg; // condong sedikit
                D.y = max(D.y, K.x + .30 * K.z * s * pp); // perut gumpal tidak turun melewati percabangan
                if (lob.w < 0.) {
                  vec3 q = P - C;
                  vTaj.x = q.y / (K.z * .30);
                  if (aux.x > .5) s *= 1. - bg;
                  q *= min(1., .42 * K.z / max(length(q), .01));
                  mat2 pt = mat2(cos(g.y * 6.28), sin(g.y * 6.28), -sin(g.y * 6.28), cos(g.y * 6.28));
                  q.xz = pt * q.xz;
                  P = D + q * s * vec3(1., pp, 1.);
#if defined( STANDARD ) && ! defined( FLAT_SHADED )
                  // normal daun = arah dari gumpal (ikut berputar) + arah dari tengah tajuk (tetap)
                  vec3 kr = .4 * normalize(C - vec3(0., .5 * (K.x + K.y), 0.)), nd = normalize(objectNormal) - kr;
                  nd.xz = pt * nd.xz;
                  nd += kr;
                  mat3 im = mat3(instanceMatrix);
                  vNormal = normalize(normalMatrix * (im * (nd / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2],
                    im[2])))));
#endif
                }
                else P += (D - C) * t * t * (3. - 2. * t);
                vHl.x *= lob.w < 0. ? s : 1.;
                vHl.w = 1.;
                {
                  vec3 pt = (P - vec3(0., mix(K.x, K.y, .55), 0.)) / vec3(K.z, (K.y - K.x) * .60, K.z);
                  vHl.y = length(pt);
                }
                P += lengkung(P, ut);
                vTaj.yzw = vec3(g.z, js, tg);
                mvPosition = instanceMatrix * vec4(P, 1.);
                vLain.xyz = (modelMatrix * mvPosition).xyz;
                mvPosition = modelViewMatrix * mvPosition;
                gl_Position = projectionMatrix * mvPosition;
              }
#endif`
        }`,
      )
      // daun di antara kamera dan mobil pemain memudar: sejauh mana titik ini dari garis kamera ke mobil
      .replace(
        '#include <fog_vertex>',
        `#include <fog_vertex>
          {
            vec3 w = cameraPosition + (vec4(mvPosition.xyz, 0.) * viewMatrix).xyz, ab = pMobil - pKam;
            float q = dot(w - pKam, ab) / max(dot(ab, ab), .01), t = clamp(q, 0., 1.), r = mix(.7, 2., t);
            vPudar = aux.x > .5 || aux.y > 0. || position.y > 2.6 ? max(smoothstep(r * .85, r * 1.1, distance(w,
              pKam + ab * t)), smoothstep(.92, 1.12, q)) : 1.;
          }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec4 vLain; varying vec4 vTaj; float gBunga = 0.;
        ${hemat ? '' : 'flat varying vec4 vHl;'}
        float gumpalan(vec3 p) {
          return dot(sin(p + 1.9 * sin(p.yzx * .73 + 1.3)), vec3(1.)) / 3.;
        }
`.concat(
          'varying float vDaun; varying float vPudar; uniform sampler2D rinci; float gTembus = 0., gTingkat = 0.; vec2 uvD, dxD, dyD;' +
            (hemat ? '' : RANTINGAN),
        ),
      )
      // hijau daun sungguhan (foto drone kampus): tiap pohon beda, bergumpal terang di luar dan gelap di sela, bintik antar kartu diredam
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
          ${hemat ? '' : 'if (vMapUv.x < -1.) diffuseColor.rgb = gHl2.rgb;\n        '}if (vDaun > .5) {
            vec3 c = diffuseColor.rgb; ${
              enteng
                ? ''
                : `${hemat ? '' : 'if (!gPro) '}{
              vec3 rata = textureLod(map, uvD, 4.5).rgb;
              c *= mix(1., clamp(dot(rata, vec3(.33)) / max(dot(sampledDiffuseColor.rgb, vec3(.33)), .02), .5, 1.8),
                .38);
            }`
            }
            vec3 hj = ${
              hemat
                ? 'mix(vec3(.62, 1.12, .36), vec3(1.0, 1.08, .34), vLain.w * vLain.w)'
                : 'mix(vec3(.86, 1.16, .54), vec3(1.10, 1.15, .52), vLain.w) * (vTaj.z < -.5 && vMapUv.x > .5 ? vec3(.92, .86, .84) : vec3(1.))'
            };
            ${hemat ? '' : 'if (vTaj.z < -1.5) hj = mix(vec3(.62, 1.12, .36), vec3(1.0, 1.08, .34), vLain.w * vLain.w);'}
            float hijau = smoothstep(.80, .96, diffuseColor.g / max(diffuseColor.r, 1e-3));
            c = mix(c, mix(c, hj * dot(c, vec3(.25, .65, .1)), .72), hijau);
            float n = gumpalan(vLain.xyz * 2.1) * .55 + gumpalan(vLain.zxy * 4.9 + 3.) * .45;
            c *= 1. + ${hemat ? '.55' : '(vTaj.z < -.5 ? .55 : .30)'} * n;
            ${
              hemat
                ? ''
                : `if (vTaj.z > -.5) { // gumpal: puncaknya kena langit, perutnya gelap; tiap jenis dan tiap gumpal warnanya sendiri
                  c *= mix(.76, 1.12, smoothstep(-.85, .80, vTaj.x + .35 * n)) * mix(.84, 1.12, smoothstep(.30, .92,
                    vHl.y + .12 * n)) * (.88 + .24 * vTaj.y) * mix(.84, 1.06, clamp(vTaj.w, 0., 1.));
                  c *= vTaj.z < .5 ? vec3(.86, 1.08, .92) : vTaj.z < 1.5 ? vec3(1.00, 1.36,
                    .74) : vTaj.z < 2.5 ? vec3(1.12, 1.26, .92) : vec3(.98, 1.22, .88);
                  // cabang yang daunnya menua kecokelatan
                  float ck = smoothstep(.18, .75, gumpalan(vLain.xyz * .83 + vLain.w * 40.) + .35 * n);
                  c = mix(c, vec3(1.34, 1.02, .62) * dot(c, vec3(.3, .6, .1)), ck * .13);
                  // beberapa pohon sedang meranggas
                  float kr = step(.975, fract(vLain.w * 29.3)) * step(.45, vTaj.y);
                  c = mix(c, vec3(1.45, 1.08, .56) * dot(c, vec3(.3, .6, .1)), kr * .8);
                }
                // kecrutan di sekitar danau: bunganya mangkuk jingga merah seukuran kepalan, berkumpul jadi payung 40 cm di pucuk ranting luar
                {
                  float jd = distance(vLain.xz, vec2(-385., 312.)), bg = step(.78, fract(vLain.w * 13.7)) * step(jd,
                    130.) * step(5., vLain.y) * smoothstep(.60, .78, vHl.y);
                  if (bg > 0.) {
                    vec3 g = vLain.xyz / .95, o = floor(g);
                    float h = acD(o.xy + o.z * 17.3), h2 = fract(h * 91.7), h3 = fract(h * 337.1);
                    vec3 e = g - o - .5 - (vec3(h2, h3, fract(h * 53.9)) - .5) * .5;
                    float d = length(e * vec3(1., 1.35, 1.)), pt = gumpalan(vLain.xyz * 23.);
                    float k = step(h, .38 + .45 * smoothstep(-.3, .5,
                      gumpalan(vLain.xyz * .7 + vLain.w * 50.))) * (1. - smoothstep(.22, .31,
                      d + .08 * pt)) * smoothstep(-.3, .2, vTaj.x);
                    c = mix(c, mix(vec3(.50, .030, .010), vec3(.80, .115, .018), clamp(.5 + .6 * pt + .8 * e.y, 0.,
                      1.)), k * bg * .96);
                  }
                }`
            }
            ${
              hemat
                ? ''
                : `if (gPro) {
                  if (gHl2.y < 0.) c = vec3(.075, .058, .040) * (.6 + .5 * vHl.y);
                  else { // tiap helai: terang, tua, dan kuningnya sendiri; tulang daun pucat; susunan di belakang lebih gelap
                    float h = gHl2.y, h2 = fract(h * 5.7), ld = 1. - .45 * gSela;
                    c *= mix(1., .60 + .80 * h2, ld) * (gHn.z > 0. && gHn.z < .9 ? .72 : 1.);
                    float lm = dot(c, vec3(.3, .6, .1)), md = smoothstep(.72, 1., h) * smoothstep(-.2, .7, vTaj.x);
                    c = mix(c, vec3(1.22, 1.18, .42) * lm * 1.35, md * .75);
                    c = mix(c, h2 < .5 ? vec3(1.75, 1.02, .42) * lm : vec3(1.7, 1.35, .40) * lm * 1.3,
                      step(fract(h * 31.3), .035));
                    c *= 1. + .35 * (1. - smoothstep(.0, .12, abs(gHl2.w))) * (1. - gSela);
                  }
                }`
            }
            diffuseColor.rgb = c;
          }
          ${
            hemat
              ? ''
              : `else if (vDaun < .2 && (abs(vMapUv.y - .9375) < .062 && abs(vMapUv.x - .375) < .124 || abs(vMapUv.y - .8125) < .062 && vMapUv.x > .751)) {
                  // kulit kayu saja, bukan jerami
                  vec3 w = vLain.xyz;
                  float a = gumpalan(w * vec3(9., 3.1, 9.)), b = gumpalan(w.zxy * vec3(23., 23., 9.) + 4.),
                    ck = gumpalan(vec3(w.x * 38., w.y * 9., w.z * 38.) + 2. * a);
                  float kr = smoothstep(.22, .55, a + .35 * b);
                  diffuseColor.rgb *= 1. + .30 * a + .22 * b;
                  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.33))) * vec3(1.75, 1.82,
                    1.62), kr * .55);
                  diffuseColor.rgb *= mix(.50, 1., smoothstep(-.55, -.20, ck)) * mix(.62, 1., smoothstep(.0, .55, w.y));
                }`
          }`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'),
      )
      // normal tiap helai dari gambar, dicampur ke normal tajuk yang lembut; makin jauh makin ke tajuk
      .replace(
        '#include <normal_fragment_maps>',
        enteng
          ? 'gTembus = .42 * vDaun; normal = normalize(normal);'
          : `{
            vec3 P = -vViewPosition, a = dFdx(P), b = dFdy(P), F = normalize(cross(a, b)), bp = cross(b, F),
              ap = cross(F, a);
            vec2 s0 = dxD, s1 = dyD;
            vec3 tx = bp * s0.x + ap * s1.x, ty = bp * s0.y + ap * s1.y;
            float sk = inversesqrt(max(max(dot(tx, tx), dot(ty, ty)), 1e-20));
            tx *= sk;
            ty *= sk;
            vec3 q = ${
              hemat
                ? ''
                : `gPro ? vMapUv.x < -1. ? vec3(.5, .5, 0.)
              : vec3(clamp(gHn.xy * .5 * (1. - .5 * gSela) + .5, 0., 1.), gHl2.y < 0. ? 0. : .62
              + .45 * fract(gHl2.y * 9.1)) : `
            }textureGrad(rinci, uvD, dxD, dyD).xyz;
            q.xy = q.xy * 2. - 1.;
            gTembus = q.z * vDaun;${
              hemat
                ? ''
                : `
            if (!gPro && vDaun > .5 && vMapUv.x < .25 && vMapUv.y > .406 && vMapUv.y < .5) q.xy += vec2(0., clamp((vMapUv.y - .4537) * 90., -1., 1.) * .5);
            /* helai sempit terlipat di tulangnya */`
            } float lembut = 1. - smoothstep(1.5, 4.5, gTingkat);
            if (vDaun > .5) {
              vec3 h = normalize(tx * q.x + ty * q.y + F * sqrt(max(.03, 1. - dot(q.xy, q.xy))));
              normal = normalize(normal * ${hemat ? 'mix(1.7, .85, lembut)' : '(vTaj.z > -.5 ? mix(3.4, 1.9, lembut) : mix(1.7, .85, lembut))'} + h);
            }
            ${hemat ? '' : 'else if (vMapUv.x < -1.) {}\n          '}else normal = normalize(normal + (tx * q.x + ty * q.y) * 1.1 * lembut);
          }`,
      )
      .replace(
        '#include <lights_physical_pars_fragment>',
        `#include <lights_physical_pars_fragment>
          // ringan tanpa bayangan halus dan teduh layar, jadi tajuknya sudah lebih terang
          void RE_Direct_Daun(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E,
            const in vec3 Nc, const in PhysicalMaterial m, inout ReflectedLight r) {
            float d = dot(N, L.direction), depan = mix(saturate(d), saturate((d + .3) / 1.3), vDaun),
              searah = saturate(-dot(E, L.direction));
            searah *= searah;
            // cahaya yang menembus helai: hijau kekuningan, paling terang kalau melihat ke arah matahari
            float balik = saturate((.35 - d) / 1.35) * gTembus * (.85 + ${hemat ? '1.3' : '3.6'} * searah);
            r.directDiffuse += L.color * RECIPROCAL_PI * m.diffuseColor * (depan * mix(1., ${
              hemat ? '.26 + .44' : '.44 + .48'
            } * depan, vDaun) + balik * vec3(${hemat ? '.42, .44, .17' : '.46, .49, .27'}));
${
  enteng
    ? ''
    : `
            // helai yang dilihat hampir dari samping tidak memutih
            if (d > 0.) r.directSpecular += d * L.color * BRDF_GGX(L.direction, E, N, m) * mix(.35,
              .30 * smoothstep(.02, .45, dot(N, E)), vDaun);`
}
          }
#undef RE_Direct
#define RE_Direct RE_Direct_Daun`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>\n material.roughness = mix(.9, mix(.46, .85, smoothstep(0., 4., gTingkat)), vDaun);${
          hemat
            ? ''
            : `
          if (gPro && vDaun > .5) material.roughness = mix(.34 + .36 * fract(gHl2.y * 13.7), .74, gSela);`
        } material.specularF90 = .3;`,
      )
      .replace(
        '#include <lights_fragment_maps>',
        `
        #if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
          iblIrradiance += getIBLIrradiance( geometryNormal );
        #endif`,
      )
      // cahaya langit yang memantul antar helai mengisi sela gelap di dalam tajuk
      .replace(
        '#include <aomap_fragment>',
        `${hemat ? '' : 'reflectedLight.indirectDiffuse *= 1. + .42 * vDaun;\n'}#include <aomap_fragment>`,
      )
      // sisi atas daun jauh lebih terang daripada sisi bawah yang terlihat dari tanah
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
          float atasnya = dot(normalize(vViewPosition), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
          diffuseColor.rgb *= mix(vec3(1.), mix(mix(vec3(.88, .88, .82), vec3(1.10, 1.10, .98), smoothstep(-.18, .1,
            atasnya)), vec3(1.32, 1.32, 1.12), smoothstep(.08, .6, atasnya)) * 1.24, vDaun);
          // zaitun berdebu (sisi bawah helai lebih pucat), dicocokkan dengan warna tajuk di rekaman
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))),
            diffuseColor.rgb, ${hemat ? 'mix(.58, .60, smoothstep(.1, .5, atasnya))' : '.69'}) * ${
              hemat ? 'vec3(1.09, 1.03, .92)' : '(vTaj.z < -1.5 ? vec3(1.09, 1.03, .92) : vec3(1.19, .96, 1.00))'
            }, vDaun);`,
      )
      // makin jauh, alfa rata-rata sebuah titik turun; dinaikkan lagi supaya tajuk tidak menipis
      // satu kartu berisi 2 x 2 (daun halus 3 x 3) ranting kecil yang dibolak-balik: daunnya seukuran daun sungguhan tanpa menambah kartu
      .replace(
        '#include <map_fragment>',
        `uvD = vMapUv;
          dxD = dFdx(vMapUv);
          dyD = dFdy(vMapUv);
          ${
            hemat
              ? ''
              : PROSEDUR +
                `
                // ranting kecil berukuran tetap di dunia (kartu yang membesar di kejauhan berisi lebih banyak
                // ranting), pojok kartu dikosongkan acak supaya tepinya tidak kotak
                float gBuang = 1.;
                {
                  vec2 q = vMapUv * vec2(8., 4.);
                  if (!gPro && vDaun > .5 && q.y > 1. && q.y < 2. && q.x > 4. && q.x < 6.) {
                    vec2 S = vec2(8., 4.), qx = dxD * S, qy = dyD * S;
                    float besar = sqrt(length(cross(dFdx(vLain.xyz),
                      dFdy(vLain.xyz))) / max(abs(qx.x * qy.y - qx.y * qy.x), 1e-9)),
                      k = clamp(floor(besar / (q.x < 5. ? .46 : .34) + .5), 1., 7.), h = floor(vLain.w * 7.),
                      kx = k > 1. ? k + .6 : 1.;
                    // dua susunan yang bergeser setengah petak: yang kedua mengisi sela yang pertama, jadi kisinya tidak terbaca
                    vec2 o = floor(q);
                    bool dapat = false;
                    for (int lp = 0; lp < 2 && !dapat; lp++) {
                      float sl = float(lp);
                      vec2 l = fract(q);
                      if (lp == 1) l = mat2(.819, .574, -.574, .819) * (l - .5) + .5;
                      l *= vec2(kx, k);
                      l.y += .5 * sl * step(1.5, k);
                      float br = floor(l.y), gs = k > 1. ? fract(sin(br * 57.3 + h + sl * 5.) * 437.5) * .6 : 0.;
                      l.x -= gs;
                      vec2 i = vec2(floor(l.x), br);
                      l = fract(l) - .5;
                      float r0 = fract(sin(dot(i + o * 3. + sl * 11., vec2(12.99, 78.23)) + h) * 437.58),
                        w = r0 * 6.283;
                      mat2 m = mat2(cos(w), sin(w), -sin(w), cos(w)), mr = lp == 1 ? m * mat2(kx, 0., 0.,
                        k) * mat2(.819, .574, -.574, .819) : m * mat2(kx, 0., 0., k);
                      vec2 pj = (vec2((i.x + .5 + gs) / kx, (i.y + .5 - .5 * sl) / k) - .5) * 2.,
                        uvB = (o + clamp(m * l * 1.04 + .5, .015, .985)) / S;
                      bool ada = k < 1.5 || i.x >= 0. && i.x < k && i.y >= 0. && i.y < k && length(pj) < .74 + .50 * fract(r0 * 91.7);
                      vec2 xB = mr * qx * 1.04 / S, yB = mr * qy * 1.04 / S;
                      if (lp == 0 || ada && textureGrad(map, uvB, xB * .7, yB * .7).a > .3) {
                        uvD = uvB;
                        dxD = xB;
                        dyD = yB;
                        gBuang = ada ? 1. : 0.;
                        gBunga = fract(r0 * 17.3 + vLain.w * 7.1 + floor(vTaj.y * 31.) * .37);
                      }
                      dapat = k < 1.5 || lp == 0 && ada && textureGrad(map, uvB, xB * .7, yB * .7).a > .42;
                    }
                  }
                }`
          }
          {
            vec2 k = vec2(textureSize(map, 0)), x = dxD * k, y = dyD * k;
            gTingkat = max(0., .5 * log2(max(dot(x, x), dot(y, y))));
          }${hemat ? '' : ' if (gPro) gTingkat = gSela * 2.;'}
          ${T.ShaderChunk.map_fragment.replace(
            'texture2D( map, vMapUv )',
            hemat
              ? 'texture2D( map, vMapUv )'
              : 'gPro ? vec4( .056, .088, .020, 1. ) : textureGrad( map, uvD, dxD * .7, dyD * .7 )',
          )}
          diffuseColor.a *= (1. + .11 * gTingkat)${hemat ? '' : ' * gBuang'};
          ${
            hemat
              ? ''
              : `if (gPro) diffuseColor.a = vMapUv.x < -1. ? gHl2.w : gHl2.x;
              else if (vDaun > .5) { // helai terpisah dari tetangganya: beda terang di dalam satu ranting dikuatkan, tepi helai yang jauh digelapkan
                float rt = dot(textureLod(map, uvD, gTingkat + 3.).rgb, vec3(.3, .6, .1)), ht = dot(diffuseColor.rgb,
                  vec3(.3, .6, .1));
                diffuseColor.rgb *= clamp(pow(ht / max(rt, .004), mix(.7, .15, smoothstep(1., 3., gTingkat))), .5,
                  1.6) * mix(1., mix(.75, 1.08, smoothstep(.42, .95, sampledDiffuseColor.a)), smoothstep(.5, 2.5,
                  gTingkat));
              }`
          }
          if (vDaun > .5) {
            vec3 F = cross(dFdx(vViewPosition), dFdy(vViewPosition));
            ${hemat ? '' : 'if (vMapUv.x < 1.5) '}diffuseColor.a *= smoothstep(${
              hemat ? '.09, .32' : 'vTaj.z > -.5 ? .16 : .09, vTaj.z > -.5 ? .40 : .32'
            }, abs(dot(normalize(F), normalize(vViewPosition))));
          } // kartu yang terlihat dari sisi tipisnya dihilangkan`,
      )
      // cakupan di sekitar ambang (bukan di atasnya saja); tajuk jauh tepinya lunak dan tembus pandang, dan daun yang menutupi mobil dibuang berbutir
      .replace(
        '#include <alphatest_fragment>',
        `
#ifdef ALPHA_TO_COVERAGE
          ${hemat ? '' : 'if (!gPro) '}diffuseColor.a = saturate((diffuseColor.a
            - alphaTest) / max(fwidth(diffuseColor.a), .45 * smoothstep(1.2, 3.2, gTingkat) + .001) + .5);
          if (diffuseColor.a < .06) discard;
#else
          if (diffuseColor.a < alphaTest) discard;
#endif
          if (vPudar < .995) {
            float bt = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
#ifdef ALPHA_TO_COVERAGE
            // empat tingkat cakupan MSAA dan butiran, jauh lebih halus daripada butiran saja
            float k = floor(vPudar * 4. + bt) * .25;
            if (k < .2) discard;
            diffuseColor.a *= k;
#else
            if (bt > vPudar) discard;
#endif
          }`,
      );
  };
  mat.customProgramCacheKey = () => 'tult-daunfoto44' + (hemat ? 'h' : '') + (enteng ? 'e' : '');
  // alfa hanya dipakai untuk cakupan MSAA, jangan sampai tertulis ke kanvas halaman
  const sebelum = r => {
      u.jam.value = angin * ((performance.now() / 1000) % 4000);
      if (!diminta) susul();
      r.getContext().colorMask(true, true, true, false);
    },
    sesudah = r => r.getContext().colorMask(true, true, true, true);
  return { mat, tex, uniform: u, sebelum, sesudah };
}
