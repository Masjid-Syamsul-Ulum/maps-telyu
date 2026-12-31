// Pohon dari foto keliling (impostor): lima pohon utuh dipotret dari 9 x 9 arah (alat/tanaman/potret-pohon.cpp), lalu
// tiap pohon kampus yang tidak tepat di depan mata
// digambar sebagai satu lembar yang mencampur tiga arah terdekat, digeser menurut kedalamannya, dan disinari ulang
// oleh matahari, langit, kabut, dan peta bayangan map ini.
//   const I = await impostor(T, { uniform, kulit, terunduh });   J.impostor(I)   (tampilan/jarak/) hanya Tinggi dan Ultra
//     di laptop; sebelum selesai dimuat pohon lama yang tampil
//   I.lembar, I.mat   impostornya      I.dekat[jenis] = { penuh, sedang, mat }   pohon yang sama dengan daun satu
//     per satu (alat/tanaman/dekat-pohon.py) untuk yang tepat di depan
//     mata
//   I.asal(nama)      jenis pengganti untuk tanaman lama bernama itu (ketapang, perdu, ilalang, ...), -1 kalau tidak diganti
//   I.pilih(x, z, jn) jenis dan undian satu pohon; jn = ukuran pohon asalnya (0 peneduh, 1 pohon halaman, 2 jarang; K di tampilan/daun-foto.js)
// Gambar: alfa dan halus (2880, dua saluran: siluet, terang gelap tiap helai), warna (1440, akar kuadrat dari
// linear), rinci (1440: arah x, arah y, kedalaman, langit yang terlihat).
export const JENIS = {
  payung: { H: 7.741, Rm: 5.051, R: 6.169, y0: 3.989 },
  bulat: { H: 7.691, Rm: 3.7, R: 5.361, y0: 4.251 },
  lobus: { H: 7.996, Rm: 3.583, R: 5.386, y0: 4.119 },
  tinggi: { H: 9.715, Rm: 3.087, R: 5.464, y0: 5.117 },
  kerucut: { H: 7.83, Rm: 2.662, R: 4.057, y0: 4.002 },
};
// tanaman yang lebih kecil (alat/tanaman/tanaman-lain.py): empat jenis per lembar; yang berakhiran 'dua' bentuk lain
// dari jenis yang sama. n = kali jarak gantinya, karena fotonya lebih kecil. Ukurannya mengikuti tanaman lama yang
// digantinya
const LAIN = {
  ketapang: { H: 5.863, Rm: 2.66, R: 3.752, y0: 3.026, n: 2.7 },
  ketapanglebat: { H: 6.404, Rm: 4.176, R: 5.367, y0: 3.318, n: 1.8 },
  ketapangmuda: { H: 3.122, Rm: 1.359, R: 1.932, y0: 1.569, n: 2.2 },
  jari: { H: 2.963, Rm: 1.123, R: 1.721, y0: 1.523, n: 3 },
  perdu: { H: 2.527, Rm: 0.762, R: 1.474, y0: 1.403, n: 4.2 },
  selokan: { H: 0.991, Rm: 0.58, R: 0.898, y0: 0.504, n: 4 },
  belukar: { H: 1.727, Rm: 1.219, R: 1.83, y0: 0.955, n: 2.6 },
  ilalang: { H: 0.744, Rm: 0.754, R: 1.139, y0: 0.414, n: 4 },
  ketapangdua: { H: 5.701, Rm: 3.064, R: 4.153, y0: 2.931, n: 2.7 },
  perdudua: { H: 2.768, Rm: 0.674, R: 1.599, y0: 1.529, n: 4.2 },
  jaridua: { H: 3.313, Rm: 0.869, R: 1.783, y0: 1.683, n: 3 },
  belukardua: { H: 2.226, Rm: 0.769, R: 1.322, y0: 1.141, n: 2.4 },
};
Object.keys(JENIS).forEach((k, i) => {
  JENIS[k].L = [i, 0, 0, 1];
  JENIS[k].n = 1.06;
});
Object.keys(LAIN).forEach((k, i) => {
  JENIS[k] = { ...LAIN[k], L: [5 + (i >> 2), (i & 1) / 2, ((i >> 1) & 1) / 2, 0.5] };
});
const N = 9,
  A = 2880,
  S = A / 2,
  NAMA = Object.keys(JENIS),
  n3 = v => v.toFixed(3),
  larik = f => `vec4[${NAMA.length}](${NAMA.map(k => `vec4(${f(JENIS[k]).map(n3)})`)})`,
  LEMBAR = ['payung', 'bulat', 'lobus', 'tinggi', 'kerucut', 'kecil1', 'kecil2', 'kecil3'];
export const K = [
  [9.2, 5.5],
  [5, 2.7],
  [10.6, 6.2],
  [1.9, 0.9],
]; // tinggi dan jari-jari tajuk pohon asal; 3 = pohon jauh, ukurannya di skala matriksnya
export const MULAI = 4,
  LEBAR = 0.3; // jarak ganti, dalam kali jari-jari bola pohon
// dari ketinggian drone pohon yang di bawah kamera tidak saling menutupi dan fotonya terlihat lembut, jadi jarak
// gantinya lebih jauh. y = tinggi kamera; rumus yang sama ada di iJauh()
export const NAIK = 0.4,
  naik = y => {
    const t = Math.min(1, Math.max(0, (y - 10) / 16));
    return 1 + NAIK * t * t * (3 - 2 * t);
  };

// daun pohon dekat berkurang dan yang tersisa membesar sedikit demi sedikit mulai jarak PENUH; dari jarak SEDANG
// bentuk yang digambar hanya SISA bagian daunnya. Satuannya sama dengan MULAI
// pohon besar (0): tiap bidangnya seranting penuh daun, jadi yang tersisa banyak dan hanya membesar sedikit supaya
// helainya tetap sekecil aslinya; tanaman kecil (1) seperti semula
const PENUH = 0.8,
  SISA = [0.55, 0.3],
  TURUN = [0.8, 1.25],
  SEDANG = [0, 1].map(i => PENUH * (SISA[i] / 1.12) ** (-1 / TURUN[i]));

// dibuka di pekerja supaya halaman tidak tersendat
const kerja = `
  onmessage = async e => {
    try {
      const { alamat, A, S } = e.data,
        buka = async u => {
          const b = await createImageBitmap(u, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }),
            k = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true });
          k.drawImage(b, 0, 0);
          b.close();
          return k.getImageData(0, 0, k.canvas.width, k.canvas.height).data;
        };
      const alfa = new Uint8Array(A * A * 2);
      for (const k of [0, 1]) {
        const a = await buka(alamat[k ? 3 : 0]);
        for (let i = 0; i < A * A; i++) alfa[i * 2 + k] = a[i * 4];
      }
      const w = new Uint8Array((await buka(alamat[1])).buffer),
        r = await buka(alamat[2]),
        c = new Uint8Array(S * S * 4);
      for (let y = 0, o = 0; y < S; y++)
        for (let x = 0; x < S; x++, o += 4) {
          const i = (y * A + x) * 4,
            j = ((y + S) * A + x) * 4;
          c[o] = r[i];
          c[o + 1] = r[i + S * 4];
          c[o + 2] = r[j];
          c[o + 3] = r[j + S * 4];
        }
      postMessage({ alfa, w, c }, [alfa.buffer, w.buffer, c.buffer]);
    } catch (x) {
      postMessage({ galat: String(x) });
    }
  };`;

// jenis bergerombol seperti di kampus: bulat gelap paling banyak, payung lebar, yang tinggi dan yang meruncing menyela
export const pilih = (x, z, jn) => {
  const { sin, floor } = Math,
    pc = v => v - floor(v),
    u = pc(sin(floor(x * 3) * 12.99 + floor(z * 3) * 78.23) * 43758.5),
    rumpun = 0.5 + 0.5 * sin(x * 0.047 + 1.7 * sin(z * 0.029)) * sin(z * 0.041 + 1.3 * sin(x * 0.023) + 1),
    g = pc(rumpun * 0.72 + u * 0.62),
    B = !(jn % 3) ? [0.16, 0.52, 0.7, 0.86, 9] : jn === 1 ? [0.22, 0.54, 0.8, 0.9, 9] : [0.6, 0.6, 9];
  return [B.findIndex(b => g < b), u];
};

const UKURAN = `
  // iM: matriks pohon tanpa titipan, iUk: H Rm R y0 jenisnya, iS: skala mendatar dan tegak
  uniform float jam;
  mat4 iM;
  float iJ, iU, iF;
  vec4 iUk;
  vec2 iS, iK;
  bool iPj;
  float iJd;
  void iSiap() {
    const vec4 IJ[${NAMA.length}] = ${larik(j => [j.H, j.Rm, j.R, j.y0])};
    const float IF[${NAMA.length}] = float[${NAMA.length}](${NAMA.map(k => n3(JENIS[k].n))});
    const vec2 IK[4] = vec2[4](${K.map(k => `vec2(${k.map(n3)})`)});
    iM = instanceMatrix;
    iJ = iM[0][3];
    iU = iM[1][3];
    int jn = int(iM[2][3] + .5);
    iPj = jn == 3;
    iK = IK[min(jn, 3)];
    iM[0][3] = iM[1][3] = iM[2][3] = 0.;
    iUk = IJ[int(iJ + .5)];
    iF = IF[int(iJ + .5)];
    iJd = iJ < 12.5 ? iJ : iJ < 13.5 ? 5. : iJ < 14.5 ? 9. : iJ < 15.5 ? 8. : 11.;
    /* bentuk kedua memakai warna jenis pertamanya */ if (jn > 3) iK = iUk.xy;
    iS.y = iK.x / iUk.x;
    iS.x = iPj || jn > 3 ? iK.y / iUk.y : clamp(iK.y / iUk.y, .8 * iS.y, 1.38 * iS.y);
  }
  float iJauh() {
    vec2 h = vec2(iK.x * .5, iK.y);
    mat4 M = modelMatrix * iM;
    return isOrthographic || iPj ? 99. : distance(cameraPosition, (M * vec4(0., h.x, 0., 1.)).xyz) / (iF * (1.
      + ${NAIK.toFixed(2)} * smoothstep(10., 26., cameraPosition.y)) * length(h) * sqrt(max(dot(M[0].xyz, M[0].xyz),
      max(dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz)))));
  }`;
const TITIK =
  UKURAN +
  `
    // iC: petak ketiga, jenis, undian; iL: lembar, sudut, dan ukuran jenis itu di gambarnya
    varying vec3 iP, iRd;
    flat varying vec3 iA0, iA1, iA2, iB, iW;
    flat varying vec4 iG;
    flat varying vec4 iC;
    flat varying vec4 iL;
    flat varying float iRm;
    vec3 iTitik() {
      iSiap();
      const vec4 IL[${NAMA.length}] = ${larik(j => j.L)};
      iL = IL[int(iJ + .5)];
      iRm = iUk.y / iUk.z;
      mat4 M = modelMatrix * iM;
      float j = iJd, u = iU, sx = iS.x, sy = iS.y;
      vec2 k = iK;
      vec4 J = iUk;
      vec3 s = vec3(sx, sy, sx) * J.z;
      mat3 L = mat3(M);
      iA0 = L[0] * s.x;
      iA1 = L[1] * s.y;
      iA2 = L[2] * s.z;
      iB = (M * vec4(0., J.w * sy, 0., 1.)).xyz;
      mat3 B = inverse(mat3(iA0, iA1, iA2));
      vec3 c = B * (cameraPosition - iB), d;
      if (isOrthographic) c = B * vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
      d = normalize(c);
      vec3 r = d.x * d.x + d.z * d.z > 1e-5 ? normalize(vec3(d.z, 0., -d.x)) : vec3(1., 0., 0.), y = cross(d, r);
      float f = isOrthographic ? 1. : clamp(inversesqrt(max(1. - 1. / dot(c, c), .1)), 1., 1.4);
      iP = (r * position.x + y * position.y) * f;
      iRd = isOrthographic ? -d : iP - c;
      vec3 n = vec3(d.x, max(d.y, .0), d.z);
      n /= abs(n.x) + abs(n.y) + abs(n.z);
      vec2 e = (vec2(n.x + n.z, n.x - n.z) * .5 + .5) * ${(N - 1).toFixed(1)}, o = clamp(floor(e), 0., ${(N - 2).toFixed(1)}), t = e - o;
      iG = vec4(o, o + 1.);
      iC = vec4(o + (t.x > t.y ? vec2(1., 0.) : vec2(0., 1.)), j, u);
      iW = vec3(1. - max(t.x, t.y), min(t.x, t.y), abs(t.x - t.y));
      iW *= iW * iW;
      iW *= iW;
      iW /= iW.x + iW.y + iW.z;
      iW.z = clamp((iJauh() - ${MULAI.toFixed(2)}) / ${(LEBAR / 2).toFixed(3)}, 0., 1.); // bobot ketiga = 1 - dua yang lain, tempatnya dipakai untuk pudar
      // yang belum muncul tidak digambar
      if (iW.z <= 0.) return vec3(0.);
      vec3 P = iP * J.z;
      return vec3(P.x * sx, (P.y + J.w) * sy, P.z * sx);
    }
`;
// tiap tanaman dipangkas sendiri menurut undiannya: beberapa sisi tajuk terpotong tidak rata dan ada celah di
// kulitnya. Dipakai lembar, bayangan, dan bentuk dekatnya. q dalam satuan bola tanaman, rm = jari-jari tajuk, k =
// kuatnya
const PANGKAS = `
  float iGel(vec3 p) {
    return dot(sin(p + 1.9 * sin(p.yzx * .73 + 1.3)), vec3(1.)) / 3.;
  }
  float iSisi(vec3 e, float k, float u) {
    float m = -1.;
    for (int i = 0; i < 3; i++) {
      float a = fract(u * (17.3 + 29.7 * float(i))) * 6.2832, b = fract(u * (91.1 + 13.9 * float(i)));
      m = max(m, dot(e, vec3(cos(a), .62 * b - .12, sin(a))) - mix(1.12, 1.18 - .52 * b, k));
    }
    return m;
  }
  float iKuat(float j) {
    return j < 4.5 ? 1. : j < 7.5 ? .22 : j < 8.5 ? .3 : j < 9.5 ? .35 : j < 10.5 || j > 11.5 ? 0. : .9;
  }
  bool iPangkas(vec3 q, float rm, float j, float u) {
    float k = iKuat(j);
    if (k == 0.) return false;
    vec3 e = q / vec3(rm, 1., rm);
    float rh = length(e.xz);
    if (rh < .22) return false;
    float kasar = .10 * iGel(q * 11. + u * 37.) + .05 * iGel(q * 41.);
    return iSisi(e, k, u) + kasar > 0. || iGel(e * vec3(3.1, 4.6, 3.1) + u * 61.) + kasar > mix(1.3, .60,
      k) && rh + max(0., e.y) > .5;
  }
  // untuk lembar: hanya garis luarnya yang dipangkas (q titik di bidang tengah), tepinya sekasar daun; lubang di
  // tengah tajuk akan tembus ke tanah, jadi tidak dibuat
  float iTepi(vec3 q, float rm, float j, float u) {
    float k = iKuat(j);
    if (k == 0.) return 1.;
    vec3 e = q / vec3(rm, 1., rm);
    return 1. - smoothstep(-.05, .05, mix(-.06, iSisi(e, k,
      u) + .10 * iGel(q * 11. + u * 37.) + .09 * iGel(q * 43.) + .07 * iGel(q * 97.), smoothstep(.15, .4,
      length(e.xz))));
  }`;
const PETAK =
  `
    varying vec3 iP, iRd;
    flat varying vec3 iA0, iA1, iA2, iB, iW;
    flat varying vec4 iG;
    flat varying vec4 iC;
    flat varying vec4 iL;
    flat varying float iRm;
    uniform highp sampler2DArray iAlfa, iRinci;
    uniform mat4 projectionMatrix;` +
  PANGKAS +
  `
    vec3 iV(vec2 v) {
      return vec3(v * iL.w + iL.yz, iL.x);
    }
    void iArah(vec2 g, out vec3 d, out vec3 r, out vec3 y) {
      vec2 e = g * ${(2 / (N - 1)).toFixed(4)} - 1.;
      d = vec3((e.x + e.y) * .5, 0., (e.x - e.y) * .5);
      d.y = 1. - abs(d.x) - abs(d.z);
      d = normalize(d);
      r = d.x * d.x + d.z * d.z > 1e-5 ? normalize(vec3(d.z, 0., -d.x)) : vec3(1., 0., 0.);
      y = cross(d, r);
    }
    vec2 iPetak(vec2 g, vec3 p, vec3 r, vec3 y, out float luar) {
      vec2 q = abs(vec2(dot(p, r), dot(p, y)));
      luar = step(max(q.x, q.y), .985);
      return (g + clamp(vec2(dot(p, r) * .5 + .5, .5 - dot(p, y) * .5), .004, .996)) / ${N.toFixed(1)};
    }`;
const DALAM = p =>
  `{ vec4 q = projectionMatrix * viewMatrix * vec4(${p}, 1.); gl_FragDepth = clamp(q.z / q.w * .5 + .5, 0., 1.); }`;

const ACAK = `
    float iGumpal(vec3 p) {
      return dot(sin(p + 1.9 * sin(p.yzx * .73 + 1.3)), vec3(1.)) / 3.;
    }
    float iAcak(vec3 p) {
      return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
    }
    vec3 iBunga(vec3 c, vec3 w, vec3 b, vec3 pohon, float u);
    vec3 iPucuk(vec3 c, vec3 w, float j, float u);`;

export async function impostor(T, { uniform, kulit, terunduh = () => {}, signal = null }) {
  const ambil = async f => {
    const r = await fetch(new URL('../data/pohon/' + f, import.meta.url), { signal });
    if (!r.ok) throw new Error(r.url);
    return r;
  };
  const gambarnya = async f =>
      createImageBitmap(await (await ambil(f + '.webp')).blob(), {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      }),
    dekatnya = f => Promise.all([ambil(f + '.bin').then(r => r.arrayBuffer()), gambarnya(f), gambarnya(f + '-arah')]);
  const foto = await Promise.all(
    LEMBAR.map(n =>
      Promise.all(['alfa', 'warna-s', 'rinci', 'halus'].map(async f => (await ambil(`${n}-${f}.webp`)).blob())),
    ).concat(dekatnya('dekat'), dekatnya('lain')),
  );
  terunduh();
  const berkasDekat = foto.splice(LEMBAR.length);
  const b = URL.createObjectURL(new Blob([kerja], { type: 'text/javascript' })),
    W = [new Worker(b), new Worker(b)];
  const larikTex = (px, sal) => {
    const t = new T.DataArrayTexture(new Uint8Array(px * px * LEMBAR.length * sal), px, px, LEMBAR.length);
    t.format = sal === 2 ? T.RGFormat : T.RGBAFormat;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.magFilter = T.LinearFilter;
    t.generateMipmaps = true;
    t.unpackAlignment = 1;
    return t;
  };
  const alfa = larikTex(A, 2),
    warna = larikTex(S, 4),
    rinci = larikTex(S, 4);
  let no = 0;
  const kerjakan = async w => {
    for (let i; (i = no++) < LEMBAR.length;) {
      const h = await new Promise((ya, tidak) => {
        w.onmessage = e => (e.data.galat ? tidak(new Error(e.data.galat)) : ya(e.data));
        w.onerror = tidak;
        w.postMessage({ alamat: foto[i], A, S });
      });
      alfa.image.data.set(h.alfa, i * A * A * 2);
      warna.image.data.set(h.w, i * S * S * 4);
      rinci.image.data.set(h.c, i * S * S * 4);
    }
  };
  try {
    await Promise.all(W.map(kerjakan));
  } finally {
    for (const w of W) w.terminate();
    URL.revokeObjectURL(b);
  }
  for (const t of [alfa, warna, rinci]) {
    t.needsUpdate = true;
    t.onUpdate = () => {
      t.image.data = null;
      t.onUpdate = null;
    };
  } // sesudah diunggah salinannya dilepas
  const u = {
    iAlfa: { value: alfa },
    iWarna: { value: warna },
    iRinci: { value: rinci },
    jam: uniform.jam,
    pKam: uniform.pKam,
    pMobil: uniform.pMobil,
  };

  // yang sama untuk lembar dan pohon dekat: warna jenis, cahaya matahari yang menembus tajuk, langit, dan daun yang
  // memudar di antara kamera dan kendaraan
  const bersama = f =>
    f
      .replace(
        'void main() {',
        `
          // terang tiap jenis dicocokkan dengan rekaman; undiannya menggeser rona sedikit
          vec3 iRonaLain(vec3 c, float j, float u, float u2, float u3) {
            if (j > 7.5 && j < 8.5) c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .34);
            vec3 t = j < 7.5 ? vec3(1.68, 1.18, .78) : j < 8.5 ? vec3(1.98, 1.84, 1.30) : j < 9.5 ? vec3(1.92, .91,
              1.22) : j < 10.5 ? vec3(1.18, .78, .86) : j < 11.5 ? vec3(1.62, .94, .86) : mix(vec3(1.36, 1.0, .82),
              vec3(1.85, 1.28, 1.10), u2 * u2);
            return c * t * mix(vec3(.94, 1., 1.02), vec3(1.10, 1.02, .88), u2) * (.82 + .36 * u3);
          }
          // pucuk muda merah jingga di perdu plaza: sebagian tanaman (undian di atas .5) merahnya sampai separuh tajuk, sisanya hanya di beberapa ujung ranting
          vec3 iPucuk(vec3 c, vec3 w, float j, float u) {
            if (j < 8.5 || j > 9.5) return c;
            float m = max(0., u * 2. - 1.), n = .5 + .5 * iGumpal(w * 7.5 + u * 40.), h = iAcak(floor(w * 19.)),
              k = smoothstep(.63 - .33 * m, .98 - .30 * m, n * .75 + h * .25 + .16 * (iLangit - .5)) * smoothstep(.25,
              .55, iLangit);
            return mix(c, dot(c, vec3(.35, .6, .05)) * mix(vec3(1.8, .68, .34), vec3(2.3, .46, .30), h * .5 + .5 * m),
              k * .85);
          }
          vec3 iRona(vec3 c, float j, float u) {
            float u2 = fract(u * 57.3), u3 = fract(u * 191.9);
            c *= j < .5 ? vec3(.50, .60, .62) : j < 1.5 ? vec3(.33, .44, .50) : j < 2.5 ? vec3(.68, .62,
              .48) : j < 3.5 ? vec3(.36, .46, .50) : vec3(.37, .69, .50);
            if (j > 4.5) return iRonaLain(c, j, u, u2, u3);
            c *= mix(vec3(.90, 1., 1.06), vec3(1.04, 1.02, .90), u2 * u2) * (.74 + .52 * u3);
            c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .88);
            // rona tiap pohon menurut rekaman: hijau kekuningan yang kena matahari, hijau tua, dan yang meranggas cokelat zaitun di musim kemarau
            float u4 = fract(u * 419.3), l4 = dot(c, vec3(.3, .6, .1));
            vec3 w4 = u4 < .28 ? mix(vec3(.94, 1.34, .46), vec3(1.12, 1.44, .45), u3) * mix(1.02, 1.32,
              u3) : u4 < .55 ? vec3(.68, 1.0, .50) * .86 : u4 < .93 ? vec3(.86, 1.18, .50) : vec3(1.24, 1.08, .50);
            return mix(c, l4 * w4, u4 < .55 && u4 >= .28 ? .55 : .66);
          }
          // kecrutan di sekitar danau: bunga jingga merah. Hanya beberapa tajuk yang berbunga, bergerombol tidak rata
          // di pucuk yang kena matahari; b = letak rantingnya (dekat) atau titik itu sendiri (jauh)
          vec3 iBunga(vec3 c, vec3 w, vec3 b, vec3 pohon, float u) {
            if (distance(pohon.xz, vec2(-385., 312.)) > 130. || fract(u * 13.7) < .86) return c;
            float rumpun = iGumpal(b * vec3(.95, .8, .95) + u * 50.) + .35 * iGumpal(b * 2.9), buka = smoothstep(.50,
              .78, iLangit);
            if (rumpun < .20 || buka <= 0.) return c;
            vec3 g = b / .34, o = floor(g);
            float h = iAcak(o), h2 = fract(h * 91.7), h3 = fract(h * 337.1);
            vec3 e = g - o - .5 - (vec3(h2, h3, fract(h * 53.9)) - .5) * .45;
            float pt = iGumpal(w * 37.), k = step(h, .40 + 1.1 * (rumpun - .20)) * (1. - smoothstep(.34, .50,
              length(e) + .10 * pt)) * buka;
            return mix(c, mix(vec3(.26, .022, .012), vec3(.50, .085, .036), clamp(.5 + .7 * pt + .6 * (h3 - .5), 0.,
              1.)) * mix(.45, 1.15, smoothstep(.45, .85, iLangit)), k * .92);
          }
          float iButir() {
            return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
          }
          void iPudar(vec3 w, inout float a) {
            vec3 ab = pMobil - pKam;
            float q = dot(w - pKam, ab) / max(dot(ab, ab), .01), t = clamp(q, 0., 1.), r = mix(.7, 2., t),
              v = max(smoothstep(r * .85, r * 1.1, distance(w, pKam + ab * t)), smoothstep(.92, 1.12, q));
            if (v < .995) {
              float k = floor(v * 4. + iButir()) * .25;
              if (k < .2) discard;
              a *= k;
            }
          }
          void main() {`,
      )
      .replace(
        '#include <lights_physical_pars_fragment>',
        `#include <lights_physical_pars_fragment>
          void RE_Direct_Pohon(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E,
            const in vec3 Nc, const in PhysicalMaterial m, inout ReflectedLight r) {
            float d = dot(N, L.direction), depan = saturate((d + .35) / 1.35), searah = saturate(-dot(E, L.direction)),
              buka = mix(.30, 1.10, smoothstep(.08, .66, iLangit));
            r.directDiffuse += L.color * RECIPROCAL_PI * m.diffuseColor * buka * (depan * (.55 + .45 * depan)
              + saturate((.45 - d) / 1.45) * (.22 + 1.6 * searah * searah) * vec3(.62, .66, .25));
            if (d > 0.) r.directSpecular += d * L.color * BRDF_GGX(L.direction, E, N, m) * iKilap * buka;
          }
#undef RE_Direct
#define RE_Direct RE_Direct_Pohon`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        // daun pohon besar disinari per gumpal: kilap di sudut landai akan memutihkan segumpal sekaligus
        '#include <lights_physical_fragment>\n material.specularF90 = iKilap < .2 ? .10 : .3;',
      )
      .replace(
        '#include <lights_fragment_maps>',
        `
	#if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif`,
      )
      .replace(
        '#include <aomap_fragment>',
        'reflectedLight.indirectDiffuse *= mix(.26, 1.34, smoothstep(.02, .92, iLangit));\n#include <aomap_fragment>',
      );
  const polosM = v =>
    ['project_vertex', 'worldpos_vertex'].reduce(
      (v, k) => v.replace(`#include <${k}>`, T.ShaderChunk[k].replace(/instanceMatrix/g, 'iM')),
      v,
    ); // matriks pohon tanpa titipan
  const mat = new T.MeshStandardMaterial({ alphaToCoverage: true, side: T.DoubleSide, roughness: 0.8, metalness: 0 });
  mat.name = 'pohonimpostor';
  mat.defines = { ...mat.defines, GF_DAUN: '' };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    const C = T.ShaderChunk;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + TITIK)
      .replace('#include <begin_vertex>', 'vec3 transformed = iTitik();');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\n' +
          PETAK +
          `
            uniform sampler2DArray iWarna;
            uniform vec3 pKam, pMobil;
            float iButir();
            float iKilap = .3;
            vec3 iRona(vec3 c, float j, float u);
            void iPudar(vec3 w, inout float a);
            vec3 iDunia, iN;
            float iLangit = 1.; ${ACAK}`,
      )
      .replace(
        '#include <shadowmap_pars_fragment>',
        C.shadowmap_pars_fragment.replace(
          /varying vec4 vDirectionalShadowCoord\[\s*NUM_DIR_LIGHT_SHADOWS\s*\];/,
          'uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ]; vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];',
        ),
      )
      .replace(
        '#include <map_fragment>',
        `
          {
            vec3 bb = vec3(iW.x, iW.y, 1. - iW.x - iW.y);
            for (int i = 0; i < 3; i++) bb[i] *= exp(4.5 * iGumpal(iP * 15. + float(i) * 5.3));
            bb /= bb.x + bb.y + bb.z;
            /* tiap gumpal memilih satu arah foto, bukan mencampur ketiganya, jadi daunnya tidak berbayang ganda */
            vec4 w = vec4(0.), c = vec4(0.);
            vec3 nn = vec3(0.);
            vec2 qD = vec2(0.);
            float bD = 0., al = 0., hh = 0., hl = 0.;
            for (int i = 0; i < 3; i++) {
              vec2 g = i == 0 ? iG.xy : i == 1 ? iG.zw : iC.xy;
              float b = bb[i];
              vec3 d, r, y;
              iArah(g, d, r, y);
              float t = 1. / min(dot(iRd, d), -.05), h = 0., h0 = -dot(iP, d);
              float ada;
              vec2 v = iPetak(g, iP + iRd * h0 * t, r, y, ada), dx = dFdx(v) * iL.w, dy = dFdy(v) * iL.w;
              if (b < .003) continue;
              // kedalaman yang dihaluskan: tajuk bergeser per gumpal, daunnya tidak tertarik
              for (int k = 0; k < 2; k++) {
                h = textureLod(iRinci, iV(v), 2.6 + iL.w * 2.).z * 2. - 1.;
                v = iPetak(g, iP + iRd * (h + h0) * t, r, y, ada);
              }
              if (b > bD) {
                bD = b;
                qD = (v * ${N.toFixed(1)} - g) * 2.;
              }
              vec2 ah = textureGrad(iAlfa, iV(v), dx * .8, dy * .8).rg;
              float a = ah.r * ada, ab = b * (a + .002);
              hl += (ah.g * 2. - 1.) * ab;
              vec4 q = textureGrad(iRinci, iV(v), dx, dy);
              vec3 k = textureGrad(iWarna, iV(v), dx, dy).rgb;
              vec2 e = q.xy * 2. - 1.;
              al += a * b;
              c.rgb += k * k * ab;
              c.a += q.w * ab;
              h = q.z * 2. - 1.;
              hh += (h + h0) * t * ab;
              nn += (r * e.x + y * e.y + d * sqrt(max(.02, 1. - dot(e, e)))) * ab;
              w.x += ab;
            }
            if (iC.z > 11.5) al *= .70;
            /* helai rumput lebih sempit daripada titik gambarnya */ al *= iTepi(iP, iRm, iC.z, iC.w);
            if (al < .03) discard;
            c /= w.x;
            hh /= w.x;
            hl /= w.x;
            vec3 p = iP + iRd * hh;
            iDunia = iA0 * p.x + iA1 * p.y + iA2 * p.z + iB;
            iLangit = c.a;
            nn = normalize(nn);
            iN = normalize(iA0 * nn.x / dot(iA0, iA0) + iA1 * nn.y / dot(iA1, iA1) + iA2 * nn.z / dot(iA2, iA2));
            float px = .7 * length(fwidth(iP)) * ${(A / N / 2).toFixed(1)} * iL.w; // titik gambar per titik layar
            float dk = 1. - smoothstep(.55, 1.45, px);
            if (iC.z < .5) dk = max(dk, .8 * (1. - smoothstep(.9, 1.9, px)));
            // daun majemuk peneduh payung dipecah jadi helai kecil selama helainya masih lebih besar dari satu titik layar, sesudah itu berkerlip
            vec2 hd = vec2(.5, 1.);
            if (dk > 0. && iC.z < 11.5) {
              hd = iHelai(qD * vec2(length(iA0), length(iA1)) * (iC.z > 4.5 ? 1.8 : 1.));
              al = mix(al, al + (hd.x - .55) * .75 * smoothstep(.02, .3, al) * (1. - smoothstep(.75, 1., al)), dk);
              hl = mix(hl, hl * .8 + (hd.y - .8) * 1.1, dk);
            }
            diffuseColor.a = saturate((al - .5) * mix(2.4, 1., smoothstep(.4, 1.4, px)) + .5);
            // muncul dulu, baru pohon dekatnya memudar
            if (iW.z < .995) {
              float k = floor(iW.z * 4. + iButir()) * .25;
              if (k < .2) discard;
              diffuseColor.a *= k;
            }
            if (iC.z < 4.5) iKilap = .14;
            /* sama dengan pohon dekatnya, supaya tidak berubah kilap waktu berganti */ diffuseColor.rgb = iRona(c.rgb,
              iC.z, iC.w) * (1. + .92 * hl) * (iC.z > 7.5 && iC.z < 8.5 ? .45 : iC.z > 4.5 && iC.z < 7.5 ? .86 : 1.);
            diffuseColor.rgb = iBunga(diffuseColor.rgb, iDunia, iDunia, iB, iC.w);
            diffuseColor.rgb = iPucuk(diffuseColor.rgb, iDunia, iC.z, iC.w);
            iLangit *= 1. + .35 * hl;
            iPudar(iDunia, diffuseColor.a); ${DALAM('iDunia')} }`,
      )
      .replace(
        'void main() {',
        `
          // helai yang lebih kecil dari satu titik gambar, hanya untuk pohon yang tampil lebih besar daripada
          // fotonya: q meter di bidang pandang. Hasil: tertutup helai, terang helai
          vec2 iHelai(vec2 q) {
            vec2 a = q / .105, o = floor(a), f = a - o, z = vec2(0., .32);
            float atas = -1.;
            for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
              vec2 e = vec2(float(x), float(y));
              float h = iAcak(vec3(o + e, 1.)), h2 = fract(h * 57.31), h3 = fract(h * 313.7), w = h * 6.283;
              vec2 l = f - e - vec2(h2, h3);
              l = mat2(cos(w), -sin(w), sin(w), cos(w)) * l;
              float lb = .30 * (1. - l.x * l.x * 2.2), d = abs(l.y) - lb;
              if (d < .03 && h3 > atas) {
                atas = h3;
                z = vec2(1., .42 + .75 * h3 + .9 * l.y * (h2 - .35) - .25 * smoothstep(.05, .0, abs(l.y)));
              }
            }
            return z;
          }
          void main() {`,
      )
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(iN, 0.)).xyz);')
      .replace(
        '#include <lights_fragment_begin>',
        `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
          {
            vec4 q;
#pragma unroll_loop_start
            for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
              q = directionalShadowMatrix[ i ] * vec4( iDunia + iN * directionalLightShadows[ i ].shadowNormalBias,
                1. );
              vDirectionalShadowCoord[ i ] = q;
            }
#pragma unroll_loop_end
          }
#endif
#include <lights_fragment_begin>`,
      );
    s.vertexShader = polosM(s.vertexShader);
    s.fragmentShader = bersama(s.fragmentShader);
  };
  mat.customProgramCacheKey = () => 'tult-impostor20';
  // peta bayangan: lembar yang sama dilihat dari matahari
  mat.userData.bahanBayang = new T.ShaderMaterial({
    uniforms: { iAlfa: u.iAlfa, iRinci: u.iRinci, jam: u.jam },
    side: T.DoubleSide,
    colorWrite: false,
    vertexShader:
      TITIK +
      '\nvoid main() { vec4 p = vec4(iTitik(), 1.); gl_Position = projectionMatrix * modelViewMatrix * iM * p; }',
    fragmentShader:
      PETAK +
      `\nvoid main() {
          float al = 0., hh = 0., s = 0.;
          for (int i = 0; i < 3; i++) {
            vec2 g = i == 0 ? iG.xy : i == 1 ? iG.zw : iC.xy;
            float b = i == 2 ? 1. - iW.x - iW.y : iW[i];
            vec3 d, r, y;
            iArah(g, d, r, y);
            float t = 1. / min(dot(iRd, d), -.05), h, h0 = -dot(iP, d);
            float ada;
            vec2 v = iPetak(g, iP + iRd * h0 * t, r, y, ada), dx = dFdx(v) * iL.w, dy = dFdy(v) * iL.w;
            if (b < .02) continue;
            for (int k = 0; k < 2; k++) {
              h = textureLod(iRinci, iV(v), 2. + iL.w * 2.).z * 2. - 1.;
              v = iPetak(g, iP + iRd * (h + h0) * t, r, y, ada);
            }
            float a = textureGrad(iAlfa, iV(v), dx, dy).r * b * ada;
            al += a;
            hh += (h + h0) * t * a;
            s += a;
          }
          if (al * iTepi(iP, iRm, iC.z, iC.w) < .42) discard;
          vec3 p = iP + iRd * hh / s; ${DALAM('iA0 * p.x + iA1 * p.y + iA2 * p.z + iB')} gl_FragColor = vec4(1.);
        }`,
  });
  // ---------- pohon dekat
  const buatDekat = (daun, arah, kc) => {
    const ta = new T.Texture(arah);
    ta.flipY = false;
    ta.anisotropy = 4;
    ta.needsUpdate = true;
    const t = new T.Texture(daun);
    t.flipY = false;
    t.premultiplyAlpha = false;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    const matDekat = new T.MeshStandardMaterial({
      map: t,
      alphaToCoverage: true,
      side: T.DoubleSide,
      roughness: 0.52,
      metalness: 0,
    });
    matDekat.userData.arah = ta;
    matDekat.name = 'pohondekat';
    matDekat.defines = { ...matDekat.defines, GF_DAUN: '' };
    matDekat.onBeforeCompile = s => {
      Object.assign(s.uniforms, {
        jam: u.jam,
        pKam: u.pKam,
        pMobil: u.pMobil,
        iKulit: { value: kulit },
        iArahDaun: { value: ta },
      });
      s.vertexShader = polosM(
        s.vertexShader.replace(
          '#include <common>',
          '#include <common>\n' +
            UKURAN +
            PANGKAS +
            '\nattribute vec4 tajuk, pusat; varying vec3 iNt, iDn, iQ; varying float iLg; flat varying vec3 iD, iB, iG; flat varying float iRm;',
        ),
      )
        .replace(
          '#include <beginnormal_vertex>',
          `
            iSiap();
            vec3 objectNormal = normalize(normal / iS.xyx);
            {
              mat3 q = mat3(modelMatrix * iM);
              vec3 l = 1. / vec3(dot(q[0], q[0]), dot(q[1], q[1]), dot(q[2], q[2]));
              iNt = normalize(q * (tajuk.xyz / iS.xyx * l));
            }
            iLg = tajuk.w;
            iRm = iUk.y / iUk.z;
            iB = (modelMatrix * vec4(iM[3].xyz, 1.)).xyz;
            iD = vec3(iJd, iU, clamp((` +
            (MULAI + LEBAR).toFixed(2) +
            ' - iJauh()) / ' +
            (LEBAR / 2).toFixed(3) +
            ', 0., 1.));',
        )
        .replace(
          '#include <begin_vertex>',
          'vec3 letak = position; if (pusat.w >= 0.) { float f = clamp(pow(' +
            PENUH.toFixed(2) +
            ' / max(iJauh(), .01), ' +
            TURUN[kc].toFixed(2) +
            '), ' +
            (SISA[kc] * 0.82).toFixed(3) +
            `
              , 1.);
              letak = pusat.xyz + (position - pusat.xyz) * pow(f, -.46) * (1. - smoothstep(f * .92, f * 1.08, pusat.w));
              float iTp = 1. - smoothstep(` +
            (MULAI * 0.55).toFixed(2) +
            ', ' +
            MULAI.toFixed(2) +
            `
              , iJauh());
              /* bentuk khusus pohon dekat memudar sebelum berganti ke lembar,
                supaya tidak melompat */ if (iJd > 7.5 && iJd < 8.5) letak = pusat.xyz + (letak - pusat.xyz) * mix(1.,
                .68, iTp * smoothstep(1.1, 1.7, iS.y));
              /* pohon yang dibesarkan: helainya tidak ikut membesar */ if (iJd > 8.5 && iJd < 9.5) {
                vec3 q = pusat.xyz;
                letak = q + (letak - q) * mix(1., .70, iTp);
                // daunnya kecil-kecil, bukan gumpalan lebar
                letak.xz += iTp * q.xz * (.20 * sin(q.y * 5.3 + iU * 41.) + .17 * sin(atan(q.z, q.x) * 3. + q.y * 3.1
                  + iU * 73.) * smoothstep(.05, .25, length(q.xz)) + .10 * sin(atan(q.z, q.x) * 5. - q.y * 7.
                  + iU * 19.) * smoothstep(.05, .25, length(q.xz)));
                letak.y += iTp * q.y * .10 * sin(atan(q.z, q.x) * 2. + iU * 57.);
              }
              /* tiap perdu berpunuk dan berceruk sendiri, tidak ada yang bulat telur persis */ if (iPangkas(pusat.xyz,
                iRm, iJd, iU)) letak = pusat.xyz;
              }
              iQ = pusat.w < 0. ? position : vec3(0.);
              iG = ((modelMatrix * iM) * vec4((pusat.xyz * iUk.z + vec3(0., iUk.w, 0.)) * iS.xyx, 1.)).xyz;
              vec3 transformed = (letak * iUk.z + vec3(0., iUk.w, 0.)) * iS.xyx;
              {
              float f = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .9;
              transformed += .012 * step(uv.x, 1.5) * vec3(sin(jam * 1.7 + f + position.y * 9. + position.x * 7.),
                sin(jam * 2.3 + position.x * 11. + f), cos(jam * 1.4 + position.z * 9. + f));
              if (iD.z <= 0.) transformed = vec3(0.);
              }
              iDn = (modelMatrix * iM * vec4(transformed, 1.)).xyz;`,
        );
      s.fragmentShader = bersama(
        s.fragmentShader
          .replace(
            '#include <common>',
            '#include <common>\n' +
              PANGKAS +
              `
                varying vec3 iNt, iDn, iQ;
                varying float iLg;
                flat varying vec3 iD, iB, iG;
                flat varying float iRm;
                uniform sampler2D iArahDaun;
                vec3 iAr = vec3(0., 0., 1.);
                uniform vec3 pKam, pMobil;
                float iLangit = 1., iT0 = 0.;
                vec2 iTimbul = vec2(0.);
                float iButir();
                float iKilap =` +
              (kc ? '.4' : '.14') +
              '; vec3 iRona(vec3 c, float j, float u); void iPudar(vec3 w, inout float a); uniform sampler2D iKulit; ' +
              ACAK +
              `
                vec3 iBatang(vec2 q) {
                  q /= vec2(1.7, .42);
                  vec2 k = vec2(.2425, .117), x = dFdx(q) * k, y = dFdy(q) * k;
                  vec3 c = textureGrad(iKulit, vec2(.25375 + abs(fract(q.x * .5) * 2. - 1.) * k.x,
                    .879 + abs(fract(q.y * .5) * 2. - 1.) * k.y), x, y).rgb;
                  float l = dot(c, vec3(.3, .6, .1));
                  return mix(vec3(1.06, 1., .90), c / max(l, .01), .22) * .058 * pow(l / .085, 1.9);
                }
                vec3 iBatang3(vec3 w, vec3 b) {
                  b.xz = pow(b.xz, vec2(3.));
                  return mix(iBatang(w.yx), iBatang(w.yz), b.x / (b.x + b.z + .001));
                }`,
          )
          .replace(
            '#include <map_fragment>',
            `{
                iLangit = iLg;
                if (vMapUv.x > 1.5) {
                  iKilap = .2;
                  if (iPangkas(iQ, iRm, iD.x, iD.y)) discard;
                  vec3 b = abs(normalize(vNormal * mat3(viewMatrix))), w = iDn + iB.zyx * .37;
                  bool pucat = iD.x > 7.5 && iD.x < 8.5;
                  vec3 k = iBatang3(w * (iD.x > 4.5 ? 2.2 : 1.), b);
                  vec3 wx = dFdx(w), wy = dFdy(w);
                  iT0 = dot(k, vec3(4.));
                  iTimbul = clamp(vec2(dot(iBatang3((w + wx) * (iD.x > 4.5 ? 2.2 : 1.), b), vec3(4.)),
                    dot(iBatang3((w + wy) * (iD.x > 4.5 ? 2.2 : 1.), b), vec3(4.))) - iT0, -.6, .6); // bercak lumut kerak dan bekas dahan
                  float bc = iGumpal(w * vec3(9., 5., 9.)), lk = smoothstep(.25, .6, iGumpal(w * 21.));
                  k *= pucat ? vec3(1.75, 1.62, 1.42) * (.85 + .3 * bc) : iD.x > 4.5 ? vec3(1.15, 1.0, .88) : vec3(1.);
                  k = mix(k, vec3(dot(k, vec3(.33))) * vec3(1.45, 1.5, 1.35), lk * .35);
                  diffuseColor.rgb = k * mix(.75, 1.25, iAcak(floor(iB * 3.)));
                }
                else {
                  vec2 uD = vMapUv, gx = dFdx(vMapUv), gy = dFdy(vMapUv);
                  float sg = 1.; ${
                    kc
                      ? ''
                      : `if (iD.x < .5 || iD.x > 1.5 && iD.x < 2.5) {
    vec2 pt = vec2(.125, .2), o = floor(uD / pt);
    float n = iD.x > 1.5 ? 3. : 2.;
    vec2 f = (uD / pt - o) * n, s = min(floor(f), n - 1.);
    f -= s;
    if (mod(s.x + s.y, 2.) == 1.) {
      f.y = 1. - f.y;
      sg = -1.;
    }
    /* ranting yang dicerminkan: arah helainya ikut dicerminkan */ uD = (o + clamp(f, .012, .988)) * pt;
    gx *= n;
    gy *= n;
  }
  /* pohon besar: satu bidang memuat empat atau sembilan ranting kecil, supaya helainya sekecil aslinya */`
                  }vec4 c = textureGrad(map, uD, gx * .66, gy * .66);
                  vec3 q = textureGrad(iArahDaun, uD, gx, gy).xyz;
                  vec2 k = vec2(textureSize(map, 0)), x = gx * k, y = gy * k;
                  float l = max(0., .5 * log2(max(dot(x, x), dot(y, y))) - .6);
                  iAr.xy = q.xy * 2. - 1.;
                  iAr.y *= sg;
                  iAr.z = sqrt(max(.05, 1. - dot(iAr.xy, iAr.xy)));
                  // tiap helai dan tiap ranting sedikit beda
                  float h = fract(q.z * 1.7 + iAcak(floor(iG * 23.))), sela = iD.x > 8.5 ? .10 : .055;
                  c.a *= 1. + sela * l;
                  /* luas daunnya tetap sama di tingkat gambar yang kecil */ c.rgb *= mix(vec3(1.), mix(vec3(.82, .86,
                    .90), vec3(1.20, 1.13, 1.0),
                    iD.x < 4.5 ? .25 + .5 * h : h) * (iD.x < 4.5 ? .93 + .14 * iAcak(floor(iG * 23.) + 7.) : .86
                      + .28 * iAcak(floor(iG * 23.) + 7.)), iD.x > 8.5 && iD.x < 9.5 ? .55 : 1.);
                  diffuseColor.rgb = iPucuk(iBunga(iRona(c.rgb, iD.x, iD.y), iDn, iG, iB, iD.y), iG, iD.x, iD.y);
                  diffuseColor.a = saturate((c.a - .46) / max(1.35 * fwidth(c.a), .001) + .5);
                  if (diffuseColor.a < .06) discard;
                }
                if (iD.z < .995) {
                  float k = floor(iD.z * 4. + iButir()) * .25;
                  if (k < .2) discard;
                  diffuseColor.a *= k;
                }
                iPudar(iDn, diffuseColor.a);
              }`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `
              if (vMapUv.x < 1.5) {
                vec3 lihat = normalize(vViewPosition);
                normal *= dot(normal, lihat) < 0. ? -1. : 1.;
                float muka = dot(normal, vNormal) < 0. ? -1. : 1.;
                {
                  vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition);
                  vec2 p = dFdx(vMapUv), q = dFdy(vMapUv);
                  float dt = p.x * q.y - q.x * p.y;
                  if (abs(dt) > 1e-12) {
                    vec3 X = normalize((a * q.y - b * p.y) * sign(dt) + 1e-9),
                      Y = normalize((b * p.x - a * q.x) * sign(dt) + 1e-9);
                    normal = normalize(normal * iAr.z + (X * iAr.x + Y * iAr.y) * muka);
                  }
                }
                /* tiap helai di gambar punya kemiringan sendiri */ normal = normalize(normal *` +
              (kc ? '.85' : '.42') +
              ' + (viewMatrix * vec4(iNt, 0.)).xyz * ' +
              (kc ? '.75' : '.95') +
              `
                );
                /* pohon besar: cahayanya mengikuti gumpal tajuk, bukan tiap bidang daun */ float d = dot(normal,
                  normalize(vViewPosition));
                if (d < .05) normal = normalize(normal + normalize(vViewPosition) * (.05 - d));
                }
                else {
                normal *= dot(normal, vViewPosition) < 0. ? -1. : 1.;
                /* pohon yang dicerminkan terbalik putaran segitiganya,
                  kulit batangnya tetap menghadap keluar */ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition),
                  r1 = cross(py, normal), r2 = cross(normal, px);
                float dt = dot(px, r1);
                vec3 g = sign(dt) * (iTimbul.x * r1 + iTimbul.y * r2) * .008;
                normal = normalize(abs(dt) * normal - g);
                }`,
          ),
      );
    };
    matDekat.customProgramCacheKey = () => 'tult-pohondekat24' + kc;
    return matDekat;
  };
  // dekat.bin (alat/tanaman/dekat-pohon.py) dimekarkan: tiap daun jadi satu bidang
  // penuh dan sedang memakai titik yang sama; sedang hanya memakai daun dan ranting yang paling lama tampil
  const dekat = [];
  for (const [i, [bin, daun, arahDaun]] of berkasDekat.entries()) {
    const matDekat = buatDekat(daun, arahDaun, i),
      kol = 1,
      np = new Uint32Array(bin, 0, 1)[0],
      h = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, np))),
      D = new DataView(bin);
    let o = 4 + np;
    for (const nm of Object.keys(h.jenis)) {
      await new Promise(f => setTimeout(f, 0));
      const { daun: n, titik: m, segitiga: t, maks, ranting: k0 = 0, jari = 1, lipat = 0 } = h.jenis[nm],
        vd = lipat ? 6 : 4,
        V = n * vd + m + k0 * 6,
        P = new Float32Array(V * 3),
        Nr = new Int8Array(V * 4),
        U = new Float32Array(V * 2),
        C = new Int8Array(V * 4),
        B = new Int16Array(V * 4).fill(-32767),
        I = new Uint32Array((n * (lipat ? 4 : 2) + t + k0 * 6) * 3);
      const [lp, tk] = lipat === 2 ? [0.2, 0.2] : [0.45, 0.22];
      /* 2 = ranting daun yang cekung dan merunduk, 1 = helai tunggal terlipat */ let v = 0,
        c0 = 0;
      for (let i = 0; i < n; i++, o += 15) {
        const x = D.getInt16(o, true) / 32767,
          y = D.getInt16(o + 2, true) / 32767,
          z = D.getInt16(o + 4, true) / 32767;
        let a = D.getInt8(o + 6),
          b = D.getInt8(o + 7),
          c = D.getInt8(o + 8),
          d = D.getInt8(o + 9);
        const l = Math.hypot(a, b, c, d) || 1;
        a /= l;
        b /= l;
        c /= l;
        d /= l;
        const s = (D.getUint8(o + 10) / 255) * maks,
          [g, u0, v0, u1, v1, r] = h.petak[D.getUint8(o + 11)],
          lg = D.getUint8(o + 12) / 2,
          gx = D.getInt8(o + 13) / 127,
          gz = D.getInt8(o + 14) / 127;
        const X = [1 - 2 * (b * b + c * c), 2 * (a * b + c * d), 2 * (a * c - b * d)],
          Y = [2 * (a * b - c * d), 1 - 2 * (a * a + c * c), 2 * (b * c + a * d)],
          Z = [2 * (a * c + b * d), 2 * (b * c - a * d), 1 - 2 * (a * a + b * b)];
        let G = [gx, 1 - Math.abs(gx) - Math.abs(gz), gz];
        if (G[1] < 0) G = [(1 - Math.abs(gz)) * (gx < 0 ? -1 : 1), G[1], (1 - Math.abs(gx)) * (gz < 0 ? -1 : 1)];
        const gl = Math.hypot(...G) || 1,
          q = v;
        for (let k = 0; k < vd; k++, v++) {
          const e = lipat ? (k > 2 ? 1 : -1) : k === 1 || k === 2 ? 1 : -1,
            f = lipat ? (k % 3) - 1 : k > 1 ? 1 : -1,
            zt = lipat ? r * lp * Math.abs(f) - (e > 0 ? tk : 0) : 0,
            fn = lipat ? f * lp * 0.95 : 0;
          for (let w = 0; w < 3; w++) {
            P[v * 3 + w] = [x, y, z][w] + (X[w] * e + Y[w] * f * r + Z[w] * zt) * s;
            Nr[v * 4 + w] = ((Z[w] - Y[w] * fn) / Math.hypot(1, fn)) * 127;
            C[v * 4 + w] = (G[w] / gl) * 127;
            B[v * 4 + w] = [x, y, z][w] * 32767;
          }
          B[v * 4 + 3] = (i / n) * 32767;
          C[v * 4 + 3] = lg;
          U[v * 2] = ((g % 2) + u0 + ((u1 - u0) * (e + 1)) / 2) / kol;
          U[v * 2 + 1] = ((g >> 1) + v0 + ((v1 - v0) * (f + 1)) / 2) / kol;
        }
        for (const k of lipat ? [0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5] : [0, 1, 2, 0, 2, 3]) I[c0++] = q + k;
      }
      const c1 = c0,
        vk = v;
      for (let i = 0; i < m; i++, v++, o += 11) {
        for (let q = 0; q < 3; q++) {
          P[v * 3 + q] = D.getInt16(o + q * 2, true) / 32767;
          Nr[v * 4 + q] = C[v * 4 + q] = D.getInt8(o + 6 + q);
        }
        C[v * 4 + 3] = D.getUint8(o + 9) / 2;
        U[v * 2] = 2;
      }
      for (let i = 0; i < t * 3; i++, o += 2) I[c0++] = vk + D.getUint16(o, true);
      const c2 = c0;
      for (let i = 0; i < k0; i++, o += 15) {
        const p = [0, 1, 2, 3, 4, 5].map(q => D.getInt16(o + q * 2, true) / 32767),
          d = [p[3] - p[0], p[4] - p[1], p[5] - p[2]],
          l = Math.hypot(...d) || 1;
        for (let q = 0; q < 3; q++) d[q] /= l;
        const s = [d[1] * 0.93 - d[2] * 0.2, d[2] * 0.31 - d[0] * 0.93, d[0] * 0.2 - d[1] * 0.31],
          ls = Math.hypot(...s) || 1;
        for (let q = 0; q < 3; q++) s[q] /= ls;
        const w = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]],
          q0 = v;
        for (let e = 0; e < 2; e++)
          for (let k = 0; k < 3; k++, v++) {
            const a = k * 2.0944,
              r = (D.getUint8(o + 12 + e) / 255) * jari;
            for (let q = 0; q < 3; q++) {
              const n = s[q] * Math.cos(a) + w[q] * Math.sin(a);
              P[v * 3 + q] = p[e * 3 + q] + n * r;
              Nr[v * 4 + q] = C[v * 4 + q] = n * 127;
            }
            C[v * 4 + 3] = D.getUint8(o + 14) / 2;
            U[v * 2] = 2;
          }
        for (const k of [0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4, 2, 0, 5, 0, 3, 5]) I[c0++] = q0 + k;
      }
      const A = {
          position: new T.BufferAttribute(P, 3),
          normal: new T.BufferAttribute(Nr, 4, true),
          uv: new T.BufferAttribute(U, 2),
          tajuk: new T.BufferAttribute(C, 4, true),
          pusat: new T.BufferAttribute(B, 4, true),
        },
        ns = Math.floor(n * SISA[i]),
        datar = lipat === 2,
        nd = ns * (lipat === 1 ? 12 : 6),
        nr = Math.floor(k0 * 0.45) * 18,
        I2 = new Uint32Array(nd + c2 - c1 + nr);
      if (datar) for (let k = 0, q = 0; k < ns; k++) for (const w of [0, 3, 2, 2, 3, 5]) I2[q++] = k * 6 + w;
      else I2.set(I.subarray(0, nd));
      /* dari agak jauh ranting tidak perlu dilengkungkan */ I2.set(I.subarray(c1, c2 + nr), nd);
      const jadi = ix => {
        const g = new T.BufferGeometry();
        for (const k in A) g.setAttribute(k, A[k]);
        g.setIndex(new T.BufferAttribute(ix, 1));
        g.boundingSphere = new T.Sphere(new T.Vector3(), 20);
        return g;
      };
      dekat[NAMA.indexOf(nm)] = { penuh: jadi(I), sedang: jadi(I2), mat: matDekat, sampaiPenuh: SEDANG[i] };
    }
  }
  const lembar = new T.BufferGeometry();
  lembar.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  lembar.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  lembar.setIndex([0, 1, 2, 0, 2, 3]);
  lembar.boundingSphere = new T.Sphere(new T.Vector3(), 20);
  // dipakai bersama semua daerah: tidak ikut dibuang waktu satu daerah dilepas (tempat/daerah.js)
  for (const g of [lembar, ...dekat.flatMap(q => [q.penuh, q.sedang])]) g.dispose = () => {};
  // pohon jauh (papan pipih, tempat/tult/) memakai lembar yang sama: tinggi dan lebarnya tetap, lebarnya dijepit supaya daunnya tidak melar
  const pohonJauh = m => {
    m.boundingSphere || m.computeBoundingSphere();
    /* sebelum matriksnya dititipi */ const A = m.instanceMatrix.array,
      L = new T.Vector3();
    for (let i = 0; i < A.length; i += 16) {
      if (A[i + 11] || !A[i + 5]) continue;
      const [j, u] = pilih(A[i + 12], A[i + 14], 3),
        J = JENIS[NAMA[j]],
        w = L.set(A[i], A[i + 1], A[i + 2]).length(),
        h = Math.hypot(A[i + 4], A[i + 5], A[i + 6]),
        a = (((K[3][0] / J.H) * J.Rm) / K[3][1]) * h,
        f = Math.min(1.38 * a, Math.max(0.8 * a, w)) / w;
      for (const k of [0, 1, 2, 8, 9, 10]) A[i + k] *= f;
      A[i + 3] = j;
      A[i + 7] = u;
      A[i + 11] = 3;
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor = null;
    m.geometry = lembar;
    m.material = mat;
  };
  // tanaman lama yang diganti menurut nama meshnya: [jenis, putaran tambahan]. Ukurannya diambil dari bentuk lamanya
  const RAGAM = {
    ketapang: ['ketapang', 'ketapangdua', 'ketapang', 'ketapangdua', 'ketapanglebat'],
    ketapanglebat: ['ketapanglebat', 'ketapanglebat', 'ketapangdua', 'ketapang'],
    ketapangmuda: ['ketapangmuda', 'ketapangdua', 'ketapangmuda', 'ketapang'],
    jari: ['jari', 'jaridua'],
    perdu: ['perdu', 'perdudua', 'perdu', 'perdudua', 'perdu'],
    belukar: ['belukar', 'belukardua', 'belukar', 'belukardua', 'belukar'],
  }; // bentuk lain untuk jenis yang sama, dipilih menurut undian tiap tanaman
  const ragam = (j, u) => {
    const L = RAGAM[NAMA[j]];
    return L ? NAMA.indexOf(L[Math.floor(((u * 97.31) % 1) * L.length)]) : j;
  };
  const ASAL = [
      [/^ketapang[126]$/, 'ketapang'],
      [/^ketapang(3|baratbesar|danau)$/, 'ketapanglebat'],
      [/^ketapang(4|5|barat)$/, 'ketapangmuda'],
      [/^menjari/, 'jari'],
      [/^perdu/, 'perdu'],
      [/^belukar$/, 'belukar'],
      [/^ilalang$/, 'ilalang'],
    ],
    asal = nama => {
      const q = ASAL.find(([p]) => p.test(nama));
      return q ? NAMA.indexOf(q[1]) : -1;
    };
  return {
    pohonJauh,
    mat,
    K,
    MULAI,
    LEBAR,
    naik,
    pilih,
    asal,
    ragam,
    no: nama => NAMA.indexOf(nama),
    jenis: NAMA.map(k => JENIS[k]),
    lembar,
    dekat,
    tekstur: [alfa, warna, rinci, ...[0, 5].flatMap(i => [dekat[i].mat.map, dekat[i].mat.userData.arah])],
  };
}
