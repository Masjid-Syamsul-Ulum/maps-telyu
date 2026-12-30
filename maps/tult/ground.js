// Lahan parkir TULT: titik-titiknya dijiplak dari rekaman drone (meter; x kanan, z ke bawah peta, y atas)
const a = (...p) => pair(p, (x, y) => [x / 32 - 22, y / 32 - 24]),
  b = (...p) => pair(p, (x, y) => [x / 28 - 22, y / 28 - 75]);
function pair(p, f) {
  const o = [];
  for (let i = 0; i < p.length; i += 2) o.push(f(p[i], p[i + 1]));
  return o;
}
import { tanahAsrama } from './asrama.js';
import { tanahLingkar } from './lingkar.js';
import { bahan, GLSL } from './bahan.js';
import { rumpunLiar } from './sekitar.js';
import { gulmaTepi } from './tepi.js';
import { LT } from './bahan.js';
import { GLSL_RUMPUT } from './grafis/rumputdekat.js';
export const ROWS = {
  A: [
    ...b(285, 1322, 255, 1335, 238, 1360, 228, 1400, 226, 1470),
    ...a(258, 100, 262, 160, 280, 190, 338, 208, 330, 130, 323, 62, 530, 42, 700, 27),
    ...b(725, 1440, 900, 1418, 1095, 1397, 1105, 1470),
    ...a(1270, 110, 1300, 92, 1325, 60, 1338, 20),
    ...b(
      1172,
      1380,
      1165,
      1310,
      1158,
      1260,
      1145,
      1240,
      1120,
      1232,
      1085,
      1230,
      1095,
      1290,
      1105,
      1355,
      900,
      1385,
      760,
      1395,
      600,
      1415,
      300,
      1447,
      290,
      1380,
    ),
  ],
  B: a(
    315,
    375,
    280,
    385,
    262,
    410,
    252,
    440,
    248,
    480,
    250,
    600,
    255,
    670,
    270,
    700,
    300,
    722,
    330,
    738,
    318,
    650,
    314,
    573,
    545,
    548,
    688,
    535,
    850,
    517,
    1183,
    482,
    1195,
    560,
    1206,
    635,
    1240,
    630,
    1270,
    612,
    1290,
    585,
    1302,
    520,
    1322,
    400,
    1328,
    350,
    1320,
    310,
    1300,
    288,
    1265,
    282,
    1180,
    288,
    1192,
    370,
    1203,
    436,
    1050,
    455,
    960,
    463,
    775,
    483,
    545,
    505,
    322,
    528,
    319,
    450,
  ),
  C: a(
    305,
    915,
    275,
    920,
    255,
    940,
    245,
    965,
    242,
    1010,
    244,
    1060,
    252,
    1110,
    270,
    1160,
    300,
    1210,
    340,
    1248,
    400,
    1270,
    440,
    1276,
    488,
    1272,
    481,
    1190,
    475,
    1103,
    640,
    1084,
    780,
    1067,
    1035,
    1038,
    1048,
    1120,
    1060,
    1200,
    1100,
    1192,
    1145,
    1170,
    1180,
    1135,
    1200,
    1090,
    1215,
    1000,
    1232,
    890,
    1235,
    870,
    1225,
    845,
    1195,
    822,
    1160,
    816,
    1108,
    818,
    1118,
    890,
    1130,
    985,
    1020,
    995,
    850,
    1017,
    640,
    1040,
    470,
    1060,
    318,
    1077,
    312,
    990,
  ),
  D: b(
    345,
    885,
    310,
    905,
    280,
    930,
    255,
    960,
    238,
    1000,
    235,
    1060,
    235,
    1130,
    245,
    1160,
    270,
    1178,
    300,
    1183,
    338,
    1180,
    332,
    1110,
    330,
    1055,
    480,
    1040,
    620,
    1023,
    760,
    1005,
    920,
    990,
    990,
    982,
    998,
    1050,
    1003,
    1103,
    1030,
    1093,
    1048,
    1075,
    1057,
    1045,
    1055,
    1010,
    1040,
    965,
    1015,
    920,
    985,
    885,
    940,
    857,
    890,
    843,
    822,
    845,
    826,
    900,
    832,
    965,
    720,
    975,
    600,
    988,
    450,
    1003,
    372,
    1017,
    362,
    950,
  ),
};
const MED = b(
  1020,
  420,
  1045,
  540,
  1080,
  680,
  1120,
  800,
  1170,
  920,
  1190,
  985,
  1215,
  1040,
  1250,
  1075,
  1290,
  1083,
  1330,
  1065,
  1355,
  1030,
  1355,
  1000,
  1330,
  940,
  1290,
  870,
  1230,
  790,
  1180,
  690,
  1130,
  580,
  1095,
  470,
);
const LEFT = [...b(135, 0, 118, 640, 100, 1250, 92, 1540), ...a(98, 330, 90, 640, 80, 1240)];
const GATE = [[-78, 16.95], ...a(-620, 1282, 0, 1268, 68, 1262), [-19.55, 15.32], [-19.5, 14.8]],
  GATE2 = [
    [-78, 23.4],
    ...a(-620, 1500, 0, 1492, 840, 1487, 890, 1500, 915, 1535, 928, 1590, 945, 1700, 968, 1856),
    [11, 45],
    [15.5, 75],
    [20, 105],
  ];
const RIGHT = [
  ...b(1960, 1500, 1860, 1460, 1750, 1395, 1660, 1345, 1600, 1335, 1520, 1345, 1445, 1372, 1400, 1420),
  ...a(
    1590,
    0,
    1550,
    60,
    1520,
    200,
    1500,
    360,
    1465,
    560,
    1430,
    800,
    1390,
    1100,
    1350,
    1370,
    1325,
    1520,
    1300,
    1590,
    1240,
    1670,
    1190,
    1740,
    1178,
    1800,
    1176,
    1856,
  ),
  [18.4, 45],
  [22.5, 75],
  [27, 105],
];
const WALLR = [
  ...a(1625, 40, 1600, 130, 1570, 330, 1530, 650, 1480, 960, 1440, 1250, 1400, 1500, 1365, 1680, 1335, 1790),
  [21.4, 45],
  [25.5, 75],
  [30, 105],
];
// ukuran ulang sisi kanan, gerbang barat, dan jalan selatan dari dua pose kamera (dipakai hanya kalau selatan:true)
const UK = {
  kiri: [...b(135, 0, 118, 640, 100, 1250, 92, 1540), [-18.72, -13], [-18.83, -4.3], [-18.95, 9.2], [-19.02, 13.7]],
  gerbang: [
    [-78, 14.6],
    [-41.4, 14.76],
    [-33.6, 14.93],
    [-27.2, 14.9],
    [-21, 14.6],
    [-19.25, 14.55],
    [-19.07, 14.4],
    [-19.02, 13.75],
  ],
  pos: [
    [-78, 20.75],
    [-41.4, 20.88],
    [-28.4, 21],
    [-19, 20.77],
    [-10, 20.85],
    [3.5, 20.88],
    [5, 21.3],
    [5.75, 22.3],
    [6.08, 23.9],
    [6.28, 26.2],
    [6.5, 28.6],
    [6.75, 30.4],
    [6.9, 32],
    [7.05, 38.86],
  ],
  kanan: [
    ...RIGHT.filter(p => p[1] < -10 && p[0] < 60),
    [23.72, -6.5],
    [23.15, -4.3],
    [21.95, 1.1],
    [20.7, 7],
    [20.05, 10.2],
    [19.5, 12.6],
    [18.95, 15.3],
    [18.4, 18.2],
    [17.75, 21.6],
    [17.2, 23.2],
    [16.65, 24.1],
    [15.8, 25.1],
    [14.2, 26.9],
    [13.05, 28.8],
    [12.7, 30.6],
    [12.55, 32.6],
    [12.2, 35.84],
    [12.05, 39.1],
    [11.72, 44.28],
    [10.89, 50.44],
    [9.29, 56.81],
    [6.52, 70.5],
    [3.75, 85.72],
    [0.41, 102.37],
  ],
  tepi: [
    [18.95, 22],
    [18.5, 24.1],
    [17.75, 26.45],
    [17.15, 28.7],
    [16.7, 30.1],
    [15.75, 31.7],
    [14.99, 35.85],
    [14.24, 41.22],
    [13.48, 46.37],
    [12.3, 52],
    [11.27, 56.13],
    [9.3, 66],
    [7.6, 75.07],
    [5.7, 88.03],
    [2.7, 102.4],
  ],
  talang: [
    [19.1, 24.1],
    [18.6, 26.4],
    [18.04, 28.8],
    [17.72, 30.3],
  ],
  pagar: [
    ...WALLR.filter(p => p[1] < -3),
    [24.45, 3.2],
    [23.35, 8.6],
    [22.7, 12.1],
    [21.9, 15.2],
    [21.35, 17.8],
    [20.65, 20.4],
    [19.9, 24],
    [19.3, 26.8],
    [18.62, 30.4],
    [17.9, 32.2],
    [16.7, 32.4],
    [16.16, 36.2],
    [15.59, 39.15],
    [15, 42.9],
    [14.5, 45.7],
    [13.4, 48.2],
    [12.9, 50.4],
    [12.55, 55],
    [12.4, 61.1],
    [11.28, 65.9],
    [10.26, 69.1],
    [8.92, 74.2],
    [7.7, 79.5],
    [6.11, 86.3],
    [3.4, 102.4],
  ],
};
const TOWERK = b(
  1255,
  590,
  1300,
  690,
  1375,
  800,
  1440,
  900,
  1475,
  1000,
  1500,
  1080,
  1560,
  1130,
  1640,
  1185,
  1730,
  1235,
  1830,
  1280,
  1960,
  1325,
);
// deret petak: [ujung kiri di kanstin, ujung kanan, arah (1 = turun, -1 = naik)]
export const BAYS = [
  [a(314, 573)[0], a(1183, 482)[0], 1],
  [a(322, 528)[0], a(1192, 437)[0], -1],
  [a(475, 1103)[0], a(1035, 1038)[0], 1],
  [a(318, 1077)[0], a(1130, 985)[0], -1],
  [a(323, 62)[0], b(1095, 1397)[0], 1],
  [b(300, 1447)[0], b(1105, 1355)[0], -1],
  [b(330, 1055)[0], b(990, 982)[0], 1],
  [b(372, 1017)[0], b(832, 965)[0], -1],
];
const PITCH = 2.48,
  DEPTH = 4.95;
function rng(s) {
  return () => (
    (s = Math.imul(s ^ (s >>> 15), 1 | s)),
    (s ^= s + Math.imul(s ^ (s >>> 7), 61 | s)),
    ((s ^ (s >>> 14)) >>> 0) / 4294967296
  );
}
function smooth(p, closed, step = 0.65) {
  // Catmull-Rom di lengkungan, sudut tajam dibiarkan tajam
  const n = p.length,
    out = [],
    sharp = i => {
      if (!closed && (i === 0 || i === n - 1)) return true;
      const A = p[(i - 1 + n) % n],
        B = p[i],
        C = p[(i + 1) % n],
        u = [B[0] - A[0], B[1] - A[1]],
        v = [C[0] - B[0], C[1] - B[1]];
      return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > 0.85;
    };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const P = p[i],
      Q = p[(i + 1) % n],
      L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      O = sharp(i) ? P : p[(i - 1 + n) % n],
      R = sharp((i + 1) % n) ? Q : p[(i + 2) % n],
      k = L > 5 ? 1 : Math.max(1, Math.round(L / 0.22)),
      d1 = Math.max(0.01, Math.hypot(P[0] - O[0], P[1] - O[1])),
      d3 = Math.max(0.01, Math.hypot(R[0] - Q[0], R[1] - Q[1])),
      m1 = [0, 1].map(j => (O === P ? Q[j] - P[j] : (((P[j] - O[j]) / d1 + (Q[j] - P[j]) / L) / 2) * L)),
      m2 = [0, 1].map(j => (R === Q ? Q[j] - P[j] : (((Q[j] - P[j]) / L + (R[j] - Q[j]) / d3) / 2) * L));
    for (let j = 0; j < k; j++) {
      const t = j / k,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1].map(
          c => (2 * t3 - 3 * t2 + 1) * P[c] + (t3 - 2 * t2 + t) * m1[c] + (-2 * t3 + 3 * t2) * Q[c] + (t3 - t2) * m2[c],
        ),
      );
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}
// ---------- alat bikin tekstur (semua digambar sendiri di sini, tanpa berkas gambar)
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};
const acak = (n, s) => {
  const r = rng(s),
    o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = r();
  return o;
};
function kabur(s, w, h, r, wrap = true) {
  // rata-rata kotak; wrap = tepi tersambung
  r = Math.max(1, Math.round(r));
  const t = new Float32Array(w * h),
    o = new Float32Array(w * h),
    k = 1 / (2 * r + 1),
    X = x => (wrap ? ((x % w) + w) % w : x < 0 ? 0 : x >= w ? w - 1 : x),
    Y = y => (wrap ? ((y % h) + h) % h : y < 0 ? 0 : y >= h ? h - 1 : y);
  for (let y = 0; y < h; y++) {
    const b = y * w;
    let a = 0;
    for (let x = -r; x <= r; x++) a += s[b + X(x)];
    for (let x = 0; x < w; x++) {
      t[b + x] = a * k;
      a += s[b + (x + r + 1 < w ? x + r + 1 : X(x + r + 1))] - s[b + (x - r >= 0 ? x - r : X(x - r))];
    }
  }
  const ac = new Float32Array(w);
  for (let y = -r; y <= r; y++) {
    const b = Y(y) * w;
    for (let x = 0; x < w; x++) ac[x] += t[b + x];
  }
  for (let y = 0; y < h; y++) {
    const b = y * w,
      p = Y(y + r + 1) * w,
      q = Y(y - r) * w;
    for (let x = 0; x < w; x++) {
      o[b + x] = ac[x] * k;
      ac[x] += t[p + x] - t[q + x];
    }
  }
  return o;
}
function baku(a) {
  let m = 0,
    v = 0;
  const n = a.length;
  for (let i = 0; i < n; i++) m += a[i];
  m /= n;
  for (let i = 0; i < n; i++) v += (a[i] - m) * (a[i] - m);
  v = 1 / Math.sqrt(v / n || 1);
  for (let i = 0; i < n; i++) a[i] = (a[i] - m) * v;
  return a;
} // rata 0, simpangan 1
const SL = 1.2; // kemiringan terbesar yang disimpan di tekstur
// Butiran halus 1,1 m, lapisan 0 susunan tekstur (lapisan lain = foto, lihat bahan.js). R,G = kemiringan, B = akar(terang/2), A = topeng bercak
function butir(N) {
  const M = N * N,
    o = new Uint8Array(M * 4),
    z = N / 1024,
    w0 = acak(M, 3),
    n0 = baku(Float32Array.from(w0)),
    n1 = baku(kabur(w0, N, N, 1)),
    lem = (s, r) => baku(kabur(kabur(acak(M, s), N, N, r * z), N, N, r * z)),
    n2 = lem(5, 3),
    n3 = lem(7, 12),
    n4 = lem(9, 46),
    H = new Float32Array(M),
    k = 127.5 / SL / ((2 * 1.1) / N);
  for (let i = 0; i < M; i++) H[i] = (n1[i] * 0.55 + n2[i] * 0.5) * 0.0011 + n0[i] * 0.0001;
  for (let y = 0, i = 0; y < N; y++) {
    const u = ((y + N - 1) % N) * N,
      d = ((y + 1) % N) * N,
      c = y * N;
    for (let x = 0; x < N; x++, i++) {
      const s = n1[i] * 0.55 + n2[i] * 0.5,
        l = Math.min(2, Math.max(0, 0.96 + 0.17 * s + 0.09 * n0[i] + (s > 1.25 ? 0.34 : 0) - (s < -1.15 ? 0.26 : 0))),
        a = 0.5 + 0.075 * n1[i] + 0.055 * n2[i] + 0.095 * n3[i] + 0.035 * n4[i] - (n1[i] < -2.25 ? 0.2 : 0),
        j = v => (v < 0 ? 0 : v > 255 ? 255 : v);
      o[i * 4] = j(127.5 + (H[c + ((x + 1) % N)] - H[c + ((x + N - 1) % N)]) * k);
      o[i * 4 + 1] = j(127.5 + (H[d + x] - H[u + x]) * k);
      o[i * 4 + 2] = Math.sqrt(l / 2) * 255;
      o[i * 4 + 3] = j(a * 255);
    }
  }
  return o;
}
// ---------- satu bahan untuk semua permukaan datar: jenisnya dipilih per segitiga, tekstur dari satu susunan
// jenis: 0 jalan (tulang ikan tertutup lapisan debu dan karet ban) 1 lajur 2 petak grass-block 3 bata merah 4 tanah
// jerami 5 rumput 6 aspal 7 beton 8 setapak 9 plaza 10 lantai hijau 11 cat putih 12 cat kuning 13 selokan 14 tutup
// saluran
const VERT_DEK = `#include <common>
attribute vec4 aS,aT;flat varying vec2 vK;varying vec4 vU;varying vec2 vW;varying vec3 vTg,vBt;`;
const VERT_ISI = `#include <project_vertex>
  gl_Position.z+=aS.w*4.8e-7*gl_Position.w;
  vK=aS.zz;
  vU=vec4(aS.xy,aT.zw);
  vW=position.xz;
  {
    float K=floor(aS.z+.001);
    vK=vec2(K,floor((aS.z-K)*64.+.5));
    float c=cos(aT.x),s=sin(aT.x);
    vTg=normalMatrix*vec3(c,0.,s);
    vBt=normalMatrix*vec3(-s*aT.y,0.,c*aT.y);
  }`;
const ACAK = `float hs(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hs2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 lr(vec4 t){return(t.rg*2.-1.)*1.2;}float tr(float b){return 2.*b*b;}
${GLSL}`;
const FRAG_DEK = `#include <common>
  uniform highp sampler2DArray tS;
  uniform sampler2D tM;
  uniform vec4 uM;
  uniform vec2 uG;
  flat varying vec2 vK;
  varying vec4 vU;
  varying vec2 vW;
  varying vec3 vTg,vBt;${ACAK}
#ifndef HEMAT
  ${GLSL_RUMPUT}float tajam1(float v,float k){
    return clamp(1.+(v-1.)*k,.35,1.9);
  }
#endif
  // tanah gundul di mulut gawang
  const vec3 GAWANG[8]=vec3[8](vec3(-539.,387.,3.2),vec3(-560.,388.,1.8),vec3(-522.,388.,1.8),vec3(-515.,398.,1.7),
    vec3(-515.,424.,1.7),vec3(-564.,402.,1.7),vec3(-548.,436.,1.7),vec3(-528.,436.,1.7));
  // batas kebun kolam, sama dengan tengah.js
  const vec2 KEBUN[12]=vec2[12](vec2(-168.0,101.0),vec2(-137.0,82.6),vec2(-137.0,100.0),vec2(-134.0,126.0),vec2(-104.0,
    128.0),vec2(-104.0,136.0),vec2(-122.0,146.0),vec2(-137.0,160.0),vec2(-156.0,152.0),vec2(-166.0,141.0),vec2(-190.0,
    141.0),vec2(-190.0,104.0));
  float bh(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);
  }
  vec4 ub(vec2 p,vec2 a,vec2 b){
    return textureGrad(tS,vec3(p,0.),a,b);
  }
  // gF = seberapa jauh: 0 dekat, 1 kemiringan foto sudah rata di dalam satu titik layar, jadi cukup dibaca rata-ratanya. gM = lebar titik layar di tanah (m)
  float gF=0.,gM=0.;
  vec4 rt(float l,vec2 p,vec2 a,vec2 b){
    vec4 q=vec4(.5,.5,.5,1.);
    if(gF>0.)q=textureLod(tS,vec3(.5,.5,l),12.);
    if(gF<1.){
      vec4 t=ft(l,p,a,b);
      q=gF>0.?mix(t,q,gF):t;
    }
    return q;
  }
  // corak lebar: tidak perlu penajaman miring
  vec4 ul(float l,vec2 p,float s){
    return textureGrad(tS,vec3(p,l),vec2(gM/s,0.),vec2(0.,gM/s));
  }
  // butir foto dipertajam: makin jauh fotonya makin rata dirata-ratakan kartu grafis, jadi selisih yang tersisa dikuatkan lagi. Yang dikuatkan sudah disaring, jadi tidak berkerlip; lewat belasan meter kembali seperti semula supaya ulangannya tidak terbaca
  // kira-kira f pangkat gN, tanpa pow
  float gN=1.;
  vec3 tajam(vec3 f){
    return f*max(1.+(gN-1.)*(f-1.),.12);
  }
  // tulang ikan 21 x 10,5 cm: foto 24 x 24 sel. o = nomor bata; tiap gugus bata mengambil tempat lain di foto (geseran yang menjaga pola), jadi tidak ada ulangan
  void tulang(vec2 P,vec2 dX,vec2 dY,out vec2 o,out vec4 t,out vec4 r){
    vec2 g=P/.105;
    o=floor(g);
    float m=mod(o.x-o.y,4.);
    if(m>.5&&m<1.5)o.x-=1.;
    else if(m>1.5&&m<2.5)o.y-=1.;
    vec2 c=hs2(floor((o+hs2(o+3.)*5.)/11.)+17.);
    float k=floor(c.y*24.);
    vec2 u=(g+vec2(k+4.*floor(c.x*6.),k))/24.;
    t=ft(1.,u,dX/2.52,dY/2.52);
    r=rt(2.,u,dX/2.52,dY/2.52);
  }
  // grass-block: foto 16 x 16 setengah petak, gugus acak per keping
  void keping(vec2 P,vec2 dX,vec2 dY,float sd,out vec2 id,out vec4 t,out vec4 r){
    vec2 z=vec2(1.4,1.3256),u=P/z;
    id=floor(u*4.);
    vec2 h=hs2(id+sd*vec2(37.,91.)+5.);
    u+=vec2(floor(h.x*8.)/8.,floor(h.y*4.)/4.);
    t=ft(3.,u,dX/z,dY/z);
    r=rt(4.,u,dX/z,dY/z);
  }
  // dua contoh foto yang digeser acak lalu dicampur menurut tinggi: untuk tanah, rumput, aspal, beton
  void acakf(float l,vec2 p,vec2 a,vec2 b,float k,out vec4 t,out vec4 r){
#ifdef HEMAT
    t=ft(l,p,a,b);
    r=rt(l+1.,p,a,b);
#else
    float i=floor(k),f=k-i;
    vec2 q=sin(vec2(3.,7.)*i),w=sin(vec2(3.,7.)*(i+1.));
    vec4 x=ft(l,p+q,a,b),y=ft(l,p+w,a,b);
    f=smoothstep(.3,.7,f+.35*(y.a-x.a));
    t=mix(x,y,f);
    r=gF==1.||f<.02?rt(l+1.,p+q,a,b):f>.98?rt(l+1.,p+w,a,b):mix(rt(l+1.,p+q,a,b),rt(l+1.,p+w,a,b),f);
#endif
  }
  // selapis daun gugur: satu daun acak per sel, bentuk lonjong runcing, tulang tengah, bayangan tipis di bawahnya
  vec4 daun(vec2 w,float s,float ds,float px,inout vec2 nr){
    vec2 o=floor(w/s),f=w-(o+.5)*s,h=hs2(o+s*777.),k=hs2(o.yx*1.7+s*333.);
    if(h.x>ds)return vec4(0.);
    float u=fract(h.x*97.1+k.x*13.7),a=.0095+.017*u*u+.005*k.y,b=a*(.26+.38*fract(k.y*31.3)),q=h.y*6.2832,c=cos(q),
      n=sin(q);
    f-=(k-.5)*max(0.,s-2.1*a);
    vec2 l=vec2(f.x*c+f.y*n,-f.x*n+f.y*c);
    l.y+=(l.x*l.x/a-.4*a)*(k.x-.5)*.9;
    float t=l.x/a,m=b*(1.-t*t)*(1.+.4*t),e=abs(l.y)-m,by=abs(t)<1.?smoothstep(px*.6+.0004,-px*.6-.0004,e):0.,
      t2=(l.x-.003)/a,by2=abs(t2)<1.12?smoothstep(.004,-.003,abs(l.y-.003)-b*1.1*(1.05-t2*t2*.8)):0.;
    vec3 C=u<.34?vec3(.44,.285,.125):u<.54?vec3(.54,.36,.075):u<.80?vec3(.200,.108,.048):vec3(.46,.34,.19);
    C*=(.62+.62*k.y)*(l.y>0.?1.08:.80)*(1.-.35*smoothstep(.0012,.0004,abs(l.y))*step(abs(t),1.));
    nr=mix(nr,vec2(-n,c)*(l.y>0.?.38:-.38),by);
    return vec4(mix(vec3(0.),C,by),max(by,by2*.42));
  }
  float grs(float d,float w,float px){
    return min(1.,(2.*w+.002)/px)*(1.-smoothstep(w-px*.6,w+px*.6+.0012,d));
  }`;
const FRAG_ISI = `
  vec3 C=vec3(.3);
  vec2 nr=vec2(0.);
  float rg=.93,ao=1.;
  {
    // 0 di halaman TULT: batakonya seragam dan sering disapu
    float tl=1.-smoothstep(-22.,-19.,vW.x)*smoothstep(33.,29.,vW.x)*smoothstep(-80.,-76.,vW.y)*smoothstep(24.,20.,vW.y);
    int K=int(vK.x+.5);
    float sd=vK.y;
    vec2 P=vU.xy,E=vU.zw,dX=dFdx(P),dY=dFdy(P),wX=dFdx(vW),wY=dFdy(vW);
    float px=max(length(dX),length(dY)),dkt=1.-smoothstep(.02,.075,px),jh=smoothstep(.014,.05,px);
    gM=sqrt(length(dX)*length(dY));
    gF=smoothstep(.07,.13,gM);
    gN=1.+(.65+1.*smoothstep(.002,.013,gM))*(1.-smoothstep(.030,.095,gM));
    vec2 mu=(vW-uM.xy)/uM.zw,te=smoothstep(vec2(.499),vec2(.44,.45),abs(mu-.5));
    vec4 mc=mix(vec4(1.,K==0?.36:.5,K==4?.24:K==0?.9:.5,.5),texture2D(tM,clamp(mu,.002,.998)),
      K==0?te.x*te.y:step(.0001,te.x*te.y));
    float dk=mc.r*1.25,rl=mc.g*2.,fm=mc.b;
    float k8=mc.a*9.+vW.x*.021+vW.y*.013;
    vec4 t,r;
    vec4 d=ul(0.,P/6.1,6.1),e=ul(0.,P*mat2(.8,.6,-.6,.8)/2.3+.37,2.3);
    d.a=mix(d.a,.5,jh);
    e.a=mix(e.a,.5,jh*.8);
    if(K<=1||K==11||K==12){ // batako tulang ikan; cat = lapisan aus di atasnya
      vec2 o;
      tulang(P,dX,dY,o,t,r);
      vec2 h=hs2(o+7.),k=hs2(o.yx+91.);
      float lp=K==0||sd>.5?mix(.30,.90,fm):fm*.45;
      nr=lr(r)*(1.35-.65*lp)+(k-.5)*.045*dkt*(1.-.6*lp);
      float v=((h.x-.5)*.26+(h.y>.93?.15:0.)-(h.y<.06?.16:0.))*(.55+.45*tl);
      vec3 w=mix(vec3(.205,.187,.152),vec3(.222,.186,.146),k.x);
      w=mix(w,vec3(.228,.176,.142),step(.955,k.y));
      vec3 f=nb(t);
      f=tajam(mix(vec3(dot(f,vec3(.33))),f,.75));
      f=mix(mix(vec3(1.02),f,mix(.75,.24,smoothstep(.22,.44,t.a))),f,tl);
      nr*=.45+.55*tl;
      w=mix(w*vec3(1.16,1.07,.96),w,tl);
      C=w*.60*(1.+v*mix(.35,1.,dkt)*(1.-.5*lp))*mix(f,sqrt(max(f,vec3(.02))),lp*.55);
      // pasir mengisi celah di jalan yang ramai
      float cl=1.-smoothstep(.26,.50,t.a);
      C=mix(C,vec3(.205,.165,.115)*(.5+.6*d.a),cl*lp*.45*dkt);
      C=mix(vec3(dot(C,vec3(.33))),C,.66)*vec3(1.035,.995,.97);
      C*=mix(1.,.62+.76*e.a,(.30+.35*lp)*(.45+.55*tl));
      C=mix(C,vec3(dot(C,vec3(.33)))*mix(vec3(1.06,1.,.90),vec3(1.03,1.,.965),tl),mix(.62,.30*lp,tl));
      rg=mix(r.b,.80,lp*.35);
      ao=mix(1.,r.a,dkt);
#ifndef HEMAT
      {
        vec2 q=o*.105;
        float br=bh(q/1.7+40.)*.60+bh(q/.62+3.)*.40,ba=smoothstep(.70,.705,br),tu=smoothstep(.325,.32,br),
          lm=cl*smoothstep(1.5,.15,dk)*smoothstep(.34,.56,bh(vW/1.1+63.));
        // batako pengganti lebih muda warnanya; lumut dan rumput di celah dekat kanstin
        C=mix(C,vec3(dot(C,vec3(.33)))*vec3(1.13,1.10,1.05),ba*.60*(.4+.6*tl));
        C*=1.-.20*tu*(.4+.6*tl);
        C=mix(C,mix(vec3(.062,.074,.026),vec3(.100,.096,.044),k.y)*(.6+.8*t.a),lm*.92*dkt);
        nr+=(vec2(bh(vW/1.9+5.),bh(vW.yx/1.9+27.))-.5)*.16*(1.-gF);
        float sp=smoothstep(.54,.70,bh(vW/.9+81.)*.6+bh(vW/.23+7.)*.4)*smoothstep(.42,.66,bh(vW/7.7+19.)
          +.35*smoothstep(1.6,.2,dk));
        C=mix(C,vec3(.215,.180,.130)*(.7+.5*d.a),sp*.62*(.25+.75*tl));
        // tetesan oli di petak parkir // pasir tersapu angin
        {
          float ol=bh(vW/.62+140.)*.62+bh(vW/.17+9.)*.38,oz=smoothstep(.45,.62,bh(vW/5.2+71.));
          C*=1.-.52*smoothstep(.69,.735,ol)*oz*(.4+.6*tl);
          rg-=.16*smoothstep(.70,.75,ol)*oz;
        }
      }
#endif
      if(K>=11){
        vec4 q=ft(13.,P/2.1,dX/2.1,dY/2.1);
        float w2=K==11?.80:sd>.5?.38:.5,cv=smoothstep(.30,.60,w2*.62+(e.a-.5)*1.3+(t.a-.55)*.55-smoothstep(1.2,2.4,
          nb(q).r)*.45*dkt-hs(o+3.)*.12*dkt)*grs(abs(E.x),E.y,px);
        vec3 ct=K==11?vec3(.62,.605,.56):vec3(.46,.335,.10);
        C=mix(C,ct*(.45+.55*f),cv*(K==11?.93:sd>.5?.50:.66));
        rg=mix(rg,.62,cv);
      }
    // grass-block
    }
    else if(K==2){
      vec2 id;
      keping(P,dX,dY,sd,id,t,r);
      vec2 h=hs2(id+sd*vec2(37.,91.)),k=hs2(id.yx+sd*13.+5.);
      nr=lr(r)*1.15+(k-.5)*.035*dkt;
      vec3 w=mix(vec3(.243,.198,.150),vec3(.252,.214,.168),k.x);
      float v=(h.x-.5)*.24;
      if(h.y<.006||(sd==4.&&all(equal(id,uG)))){
        w=vec3(.095,.085,.072);
        v=0.;
      }
      float hl=1.-smoothstep(.34,.56,t.a);
      vec3 f=nb(t);
      f=tajam(mix(vec3(dot(f,vec3(.33))),f,.7));
      C=w*(1.+v*mix(.4,1.,dkt))*f*.60*(.66+.68*e.a);
      float ms=smoothstep(.46,.70,d.a+.22*(k.y-.5));
      vec3 so=mix(vec3(.128,.086,.056),vec3(.074,.088,.030),ms*.85)*f*1.45;
      C=mix(C,so,hl*mix(.7,1.,dkt));
      C=mix(C,C*vec3(.74,.78,.60),ms*.45*(1.-hl));
      C=mix(C,vec3(.110,.082,.054)*(.5+.6*f),fm*.42);
      rg=mix(r.b,.97,hl);
      ao=mix(1.,r.a,dkt);
      float bt=E.x-.215;
      if(bt<0.){
        vec4 q=ft(11.,P/1.9,dX/1.9,dY/1.9);
        float b=smoothstep(.004+px*.5,-.004-px*.5,bt);
        C=mix(C,vec3(.175,.140,.105)*nb(q)*(.5+e.a),b);
        nr=mix(nr,lr(d)*.3,b);
      }
      C*=1.-.55*grs(E.y,.004,px);
      C=mix(vec3(dot(C,vec3(.33))),C,.80)*mix(vec3(.88,.86,.80),vec3(1.0,.99,.96),jh);
    // bata merah berdiri melintang
    }
    else if(K==3){
      float i=floor(P.y/.1055),fy=(P.y/.1055-i),b=min(min(fy,1.-fy)*.1055,.1075-abs(P.x));
      vec2 h=hs2(vec2(i,sd*9.+3.));
      t=ft(11.,P/.9+h,dX/.9,dY/.9);
      r=rt(12.,P/.9+h,dX/.9,dY/.9);
      vec4 u=ub(P/1.1+h,dX/1.1,dY/1.1);
      float j=grs(b+(u.a-.5)*.005,.0021,px),bv=smoothstep(.009,.002,b+(u.a-.5)*.006);
      nr=lr(r)*1.2+lr(u)*.22;
      if(min(fy,1.-fy)*.1055<.1075-abs(P.x))nr.y+=(fy<.5?1.:-1.)*bv*.40*dkt;
      else nr.x-=sign(P.x)*bv*.40*dkt;
      nr+=(h-.5)*.05*dkt;
      C=mix(vec3(.158,.066,.052),vec3(.124,.058,.048),h.x)*(.80+.40*h.y)*nb(t)*mix(1.,tr(u.b),.35);
      C=mix(C,vec3(.20,.135,.108)*nb(t),smoothstep(.55,.75,u.a)*.45);
      C=mix(C,vec3(.135,.100,.070)*(.6+.8*u.a),smoothstep(.50,.72,d.a)*.42+fm*.4);
      C=mix(C,vec3(.055,.038,.027),j*.85);
      C=mix(C,vec3(.150,.112,.086),.45*jh);
    // tanah berserasah jerami, atau rumput
    }
    else if(K==4||K==5){
      float tk=0.;
      vec3 gP=vec3(1.);
      float z=K==4?1.7:2.5,gm,n;
      acakf(K==4?5.:7.,P/z,dX/z,dY/z,k8,t,r);
      gm=(d.a-.5)*1.1+(e.a-.5)*1.5;
      vec3 f=nb(t)*mix(vec3(1.),nb(ul(K==4?5.:7.,P.yx/(z*5.3)+.2,z*5.3)),K==4?.75:.40)*(1.+gm*(K==5?.40:.60)
        *(1.-.3*jh));
      nr=lr(r)*(K==4?.75:.9);
      n=(mc.a*2.-1.)*.95+(d.a*2.-1.+gm*.5)*.75*(1.-jh);
      if(K==4){
        float w=clamp(fm*1.2-.10+n*.40,0.,1.),gl=smoothstep(2.,5.,sd),tp=smoothstep(.62-.40*w,.30-.30*w,
          t.a+.30*(e.a-.5));
        vec3 js=mix(mix(mix(vec3(.275,.160,.082),vec3(.335,.228,.125),gl),vec3(.42,.292,.165),smoothstep(0.,.5,w)),
          vec3(.54,.405,.250),smoothstep(.5,1.,w)),so=mix(mix(vec3(.118,.062,.034),vec3(.175,.112,.062),gl),vec3(.34,
          .232,.142),w);
        C=mix(js,so,tp*.8)*f*max(.34,.86-.36*smoothstep(3.,9.,sd)-.035*max(0.,sd-9.))*mix(vec3(1.),vec3(1.,1.05,.76),
          smoothstep(6.,9.,sd));
        float hj=smoothstep(.10,.55,n*.9*min(1.,sd/8.)+sd/32.-.35);
        if(hj>.01){
          vec4 q=ft(7.,P/2.1,dX/2.1,dY/2.1);
          C=mix(C,vec3(.120,.128,.046)*nb(q),hj*.75);
        }
        C=mix(C,vec3(dot(C,vec3(.34)))*vec3(1.14,1.,.82),.25*jh);
        C=mix(C,vec3(.090,.066,.042)*f,smoothstep(.56,.74,e.a*.55+d.a*.45)*.65);
        C=mix(vec3(dot(C,vec3(.34))),C,.84)*vec3(.77,.765,.74);
        if(sd<9.)C=mix(C,vec3(.250,.168,.092)*(.75+.5*e.a),.55*(1.-tl));
#ifndef HEMAT
        {
          vec3 u=fk(${LT.layu},vW,wX,wY,1.6,1.5,gM),v=fk(${LT.gulma},vW+4.,wX,wY,1.7,1.4,gM),q=fk(${LT.kersik},vW,wX,wY,1.3,1.4,gM);
          float ls=dot(C,vec3(.3,.6,.1)),k2=bh(vW/2.1+7.)*.55+bh(vW/.6+2.)*.30+(v.g-v.r)*.5,
            tn=sobek(tp*.55+.35*bh(vW/1.4+50.)-.08,v); // rumput kering rebah, tanah berkerikil di sela, gulma hijau bergerombol
          vec3 k4=mix(rdW(u,vec3(.430,.309,.205),ls*1.25,vec3(1.,1.04,.88)),rdW(q,vec3(.287,.235,.139),ls*.95,
            vec3(1.02,1.,.92)),tn);
          k4=mix(k4,rdW(v,vec3(.240,.223,.081),ls,vec3(.88,1.04,.80)),smoothstep(.52,.66,k2)*(sd<9.?.40+.35*tl:.75));
          C=mix(C,k4,sd==7.?.6:.85);
        }
        if(sd==9.){
          float dt=9.;
          for(int i=0;i<12;i++){
            vec2 a9=KEBUN[i],l9=KEBUN[(i+1)%12]-a9,q9=vW-a9;
            dt=min(dt,length(q9-l9*clamp(dot(q9,l9)/dot(l9,l9),0.,1.)));
          }
          float g9=smoothstep(.54,.72,bh(vW/6.7+3.)*.42+bh(vW/2.3+31.)*.30+bh(vW/.8)*.14+(e.a-.5)
            *.25+.62*(1.-smoothstep(0.,7.,dt))+.02);
          vec3 v9=fk(${LT.gulma},vW+4.,wX,wY,1.7,2.2,gM);
          C=mix(C*vec3(1.95,1.66,1.32),rdW(v9,vec3(.240,.223,.081),.115,vec3(.88,1.04,.80)),sobek(g9*.85,v9));
        } // kebun kolam: tanah kering terang, rumput menjalar masuk dari tepinya
#endif
      }
      else{
#ifndef HEMAT
        // butirnya dari foto rumput di bawah
        gP=petakRumput(vW,wX,wY,gM);
        f=mix(f,vec3(1.),.65);
#define SOBEK(t) sobek(t,gP)
#else
#define SOBEK(t) (t)
#endif
        C=mix(vec3(.098,.112,.040),vec3(.185,.178,.078),smoothstep(-.3,.5,n))*f;
        if(sd==13.){
          vec2 q=(vW-vec2(-80.,60.))/vec2(30.,15.);
          float gs=exp(-dot(q,q))*.95+bh(mat2(.8,.6,-.6,.8)*vW/11.)*.34+bh(vW/3.7+7.)*.26+bh(vW/1.3)*.14+gm*.22-.24;
          tk=SOBEK(smoothstep(.02,.74,gs)*.86);
          C=mix(C*vec3(1.10,1.16,.92),vec3(.330,.232,.128)*f,tk);
          C*=.86+.30*bh(vW/19.+3.);
        }
        else{
          tk=SOBEK(smoothstep(.22,.95,n+sd/16.-.45)*.8);
          C=mix(C,vec3(.235,.182,.112)*f,tk);
        }
        C*=1.+.28*smoothstep(8.,14.,sd);
        C*=sd==13.?vec3(.70,.76,.54):vec3(.84,.91,.62);
        if(sd>14.){
          vec2 q=vW+vec2(9.,4.);
          float a1=bh(q/7.3)*.6+bh(q/2.7+3.)*.27+bh(q/.9)*.13,lh=step(21.,vW.y)*step(vW.x,-43.),
            tn=smoothstep(.47-.05*lh,.60+.10*lh,a1-.13*smoothstep(-34.,-29.,vW.x)+.05-.13*lh+gm*.10*lh+.12*(e.a-.5));
#ifndef HEMAT
          if(sd==17.){
            float dg=99.;
            for(int i=0;i<8;i++)dg=min(dg,length((vW-GAWANG[i].xy)*vec2(1.,.8))/GAWANG[i].z);
            tn=clamp(.42*smoothstep(.56,.80,a1+.03)+.98*smoothstep(2.3,.75,dg+(bh(q/1.1)-.5)*.9+(bh(q/.3)-.5)*.4),0.,
              1.);
          }
          // jalan pintas terinjak
          else{
            float ks=dot(vW,vec2(.041,.063))+1.4*sin(vW.y*.041+.7)+1.2*sin(vW.x*.053+vW.y*.017+2.),
              js=abs(fract(ks/3.1416)-.5)*3.1416/.09;
            tn=max(tn,(1.-smoothstep(.25,1.1,js+(bh(q/1.3)-.5)*.9))*smoothstep(.40,.56,bh(q/17.+5.))*.75);
          }
          tn=SOBEK(tn);
#endif
          // halaman asrama: rumput tipis dan tanah cokelat berselang-seling
          vec4 u=ft(5.,P/2.3,dX/2.3,dY/2.3);
          vec3 tt=mix(vec3(.140,.112,.076),vec3(.205,.172,.122),bh(q/1.7+9.))*mix(vec3(1.),nb(u),.8);
          tk=tn;
          C=mix(C*mix(vec3(.58,.72,.50),vec3(1.0,1.02,.70),bh(q/3.9+20.)),tt*1.10,tn*.92)*mix(vec3(1.),vec3(.66,.68,
            .50),smoothstep(-34.,-29.,vW.x));
        }
      }
      if(K==5&&sd>14.)C*=mix(vec3(.92,.96,.58),vec3(.96,.83,.62),tk);
#ifndef HEMAT
      // lapangan: hijau menerus, belangnya kecil-kecil
      if(sd==17.){
        float w1=smoothstep(.35,.65,bh(vW/9.3+8.)*.6+bh(vW/3.1+4.)*.4),h1=bh(vW/.55+3.)*.45+bh(vW/.21+8.)
          *.35+bh(vW/1.6)*.2;
        vec3 g1=mix(vec3(.138,.158,.046),mix(vec3(.106,.152,.030),vec3(.074,.122,.024),bh(vW/2.2+60.)),w1);
        C=mix(C,g1*mix(vec3(1.),f,.45),.90*(1.-tk));
        C*=.80+.40*h1;
      }
#endif
      if(K==5)C=mix(vec3(dot(C,vec3(.3,.6,.1))),C,.80-.06*tk);
      // cokelatnya diredam supaya tidak jingga di sinar sore
      if(K==5)C=mix(C,dot(C,vec3(.3,.6,.1))*vec3(.90,1.12,.42),(sd==17.?.25:.58)*(1.-.75*tk))*(.92+(sd==17.?.12:.30)
        *(e.a-.5)+(sd==17.?.08:.18)*(d.a-.5));
#ifndef HEMAT
      if(K==5){
        vec3 vd=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
        vec3 c0=C;
        rumputDekat(C,vW,wX,wY,vd,gM,clamp(tk*1.1,0.,1.),gP);
        if(sd==17.)C=mix(C,c0,.38*smoothstep(.012,.05,gM))*vec3(.88,1.04,.86);
        nr*=.35;
        // halaman gedung konvensi: grass-block cokelat berdebu, rumput tipis layu dan hijau tumbuh dari tiap selanya, tidak pernah jadi gerumbul besar
        if(sd==5.){
          vec2 o5;
          vec4 t5,r5;
          keping(P.yx,dX.yx,dY.yx,1.,o5,t5,r5);
          float a5=bh(vW/7.3+4.),b5=bh(vW/1.9+8.),c5=bh(vW/.43),d5=bh(vW/.15+3.),cl=1.-smoothstep(.34,.58,t5.a);
          vec3 u5=fk(${LT.layu},vW,wX,wY,1.6,1.8,gM),v5=fk(${LT.gulma},vW+4.,wX,wY,1.7,1.8,gM),q5=fk(${LT.kersik},vW,wX,wY,1.3,1.6,gM);
          vec3 bt=mix(vec3(.150,.122,.100),vec3(.108,.090,.076),hs(o5+9.))*mix(vec3(1.),nb(t5),.8)*mix(1.,rdL(q5),.5)
            *mix(1.,.45,cl*dkt),kr=mix(rdW(q5,vec3(.287,.235,.139),.120,vec3(1.10,1.,.86)),rdW(u5,vec3(.430,.309,.205),
            .165,vec3(1.,1.02,.82)),smoothstep(.36,.60,b5*.6+c5*.4))*vec3(.70,.645,.70),hj=rdW(v5,vec3(.240,.223,.081),
            .098,vec3(1.,1.,.62));
          hj.g=min(hj.g,hj.r*1.10);
          float tb=.42*a5+.30*b5+.55*c5+.45*d5+.34*cl;
          C=mix(bt,kr,smoothstep(.80,1.20,tb+.18*(b5-.5)));
          C=mix(C,hj,smoothstep(.80,1.14,.55*(1.-a5)+.25*b5+.50*bh(vW/.37+61.)+.40*bh(vW/.13+17.)+.26*cl)*.82);
          C*=.86+.28*bh(vW/11.+2.);
          // daun gugur: lancip dan melengkung, tulangnya gelap, separuh terlipat, bayangannya jatuh ke batu
          vec2 z=vW/.31,o=floor(z),h=hs2(o+13.),k=hs2(o.yx+71.);
          if(h.x<.05+.20*smoothstep(.5,.75,bh(vW/4.3+9.))){
            vec2 g=(fract(z)-.5-(k-.5)*.6)*.31;
            float a=h.y*6.28,r=.016+.044*k.x*k.x,e=.5+.5*fract(h.x*173.);
            mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
            vec2 s=m*(g+r*vec2(.22,.30));
            g=m*g;
            g.y+=g.x*g.x/r*(k.y-.5)*1.3;
            C*=1.-.5*(1.-smoothstep(-gM*.6,gM*.6,abs(s.y)-r*.62*e*max(0.,1.-s.x*s.x/(r*r))))*step(abs(s.x),r)*min(1.,
              r*1.2/gM);
            float w=r*.62*e*max(0.,1.-g.x*g.x/(r*r));
            vec3 dl=k.y<.3?vec3(.115,.070,.038):k.y<.6?vec3(.20,.115,.055):k.y<.85?vec3(.27,.185,.085):vec3(.33,.275,
              .17);
            // lapangan yang rajin dipotong lebih rata dan lebih hijau dari halaman lain
            C=mix(C,dl*(g.y>0.?1.18:.72)*(.75+.5*bh(vW/.011))*mix(.6,1.,smoothstep(.0,.0025+gM*.3,abs(g.y))),
              (1.-smoothstep(-gM*.4,gM*.6,abs(g.y)-w))*step(abs(g.x),r)*min(1.,r*1.6/gM));
          }
        }
        // daun kering besar dan sampah kertas tercecer // rumpun, helai, semanggi, dan bunga kecil (grafis/rumputdekat.js)
        if(sd>14.){
          vec2 z=vW/2.3,o=floor(z),h=hs2(o+13.),k=hs2(o.yx+71.);
          if(h.x<(sd==17.?.42:.16)){
            vec2 g=(fract(z)-.5-(k-.5)*.8)*2.3;
            float a=h.y*6.28,r=.035+.085*k.x*k.x;
            g=mat2(cos(a),sin(a),-sin(a),cos(a))*g;
            g.y*=1.4+k.y;
            float m=1.-smoothstep(r-gM*.5,r+gM*.6,length(g));
            C=mix(C,h.x*41.-floor(h.x*41.)<.45?vec3(.52,.51,.47):vec3(.27,.205,.105),m*min(1.,r*2.2/gM)*.9);
          }
        }
      }
#endif
      rg=r.b*1.05;
      ao=mix(1.,r.a,dkt*(K==5?.6:1.));
    }
    else{
      if(K==6){
        acakf(9.,P/1.9,dX/1.9,dY/1.9,k8*1.3,t,r);
        vec3 f=nb(t);
        f=tajam(mix(vec3(dot(f,vec3(.33))),f,.45));
        C=vec3(.105,.100,.094)*(1.-.17*sd)*f*(.66+.68*d.a)*(.80+.40*e.a);
        /* sd 1 = jalan selatan: di rekaman abu gelap yang rata */ nr=lr(r)*(1.05+.45*gN);
        rg=r.b*.98;
        ao=mix(1.,r.a,dkt);
#ifndef HEMAT
        // tepi yang tertimbun tanah, tambalan yang lebih gelap, dan retak halus
        {
          vec3 au=fk(9.,vW,wX,wY,1.9,3.2,gM),ud=nb(ft(${LT.aspaludara},vW/23.,wX/23.,wY/23.)),ue=nb(ft(${LT.aspaludara},vW.yx/14.3+.37,wX.yx/14.3,wY.yx/14.3));
          float gd=rdL(ud)*.6+rdL(ue)*.4;
          // butir batu, bekas ban, retak, dan belang aspal dari udara
          C*=mix(1.,rdL(au),.28*jh)*mix(1.,tajam1(gd,1.),.45);
          C=mix(C,vec3(.150,.140,.126)*rdL(au),.35*smoothstep(1.02,1.35,gd));
          // jalur roda licin dan pucat, tetesan oli di tengah lajur
          if(abs(E.x)<1.){
            float al=abs(E.x),wl=min(abs(al-.27),abs(al-.70));
            C*=1.+.13*(1.-smoothstep(.03,.13,wl+(bh(vW/2.7+8.)-.5)*.05))-.12*(1.-smoothstep(.02,.10,abs(al-.49)));
            rg-=.07*(1.-smoothstep(.03,.12,wl));
          }
        }
        float n1=bh(vW/3.4+11.),n2=bh(vW/.9+5.)*.6+bh(vW/.31)*.4,ts=smoothstep(.80,1.02,abs(E.x)+(n1-.5)*.26+(n2-.5)
          *.24);
        C*=1.-.10*smoothstep(.62,.80,bh(vW/5.3+31.)+(n2-.5)*.05);
        float rt=abs(bh(vW/2.3+n2*.12+50.)-.5),lr2=smoothstep(.45,.62,bh(vW/9.7+71.));
        C*=1.-.36*lr2*(1.-smoothstep(.004+px*.4,.012+px*.9,rt))*(1.-.8*jh);
        {
          vec3 kr=fk(${LT.kersik},vW,wX,wY,1.3,1.4,gM);
          float tz=sobek(ts*.85,kr);
          C=mix(C,mix(vec3(.150,.116,.080),vec3(.092,.106,.040),smoothstep(.5,.68,bh(vW/1.3+21.)*.7+n2*.3))*(.55+.6*n2)
            *kr,tz*.9);
          rg=mix(rg,.97,tz);
        }
#endif
      }
      else if(K==10){
        t=ft(13.,P/3.1+.13*sin(P.yx*.9),dX/3.1,dY/3.1);
        r=rt(14.,P/3.1+.13*sin(P.yx*.9),dX/3.1,dY/3.1);
        vec3 f=nb(t);
        float ch=smoothstep(1.5,3.2,f.r)*smoothstep(.62,.76,d.a+.30*(e.a-.5));
        f=mix(f,vec3(dot(f,vec3(.3,.6,.1))),.45);
        C=mix(vec3(.098,.128,.076),vec3(.132,.160,.098),e.a)*mix(clamp(f,.3,1.7),vec3(1.),.60)*(.84+.32*d.a);
        C=mix(C,vec3(.30,.285,.24)*(.5+.5*min(f.g,1.6)),ch*.8);
        C=mix(C,vec3(.150,.122,.088)*(.5+.5*min(f.g,1.6)),.55*smoothstep(.45,.75,bh(vW/2.6+3.)*.65+e.a*.35));
        nr=lr(r)*1.3+lr(e)*.12;
        rg=mix(.66,.92,ch);
      }
      // plaza: petak 2,96 x 3,125 m berselang-seling tulang ikan dan grass-block, pita beton sikat kemerahan
      else if(K==9){
        vec2 q=vec2(-P.x/2.96,P.y/3.125),id=floor(q),f=(q-id)*vec2(2.96,3.125),w=min(f,vec2(2.96,3.125)-f);
        float pt=P.x>0.?-1.:min(w.x,w.y)-.105,bs=smoothstep(px*.6+.003,-px*.6-.003,pt);
        vec2 h9=hs2(id+vec2(7.,3.)),h8=hs2(id.yx+vec2(21.,9.));
#ifndef HEMAT
        // pita sambungan aus: tepinya gompal, sebagian tertutup tanah
        float n9=bh(vW/1.3+31.)*.62+bh(vW/.36+5.)*.38,m9=bh(vW/2.7+12.);
        if(P.x<=0.){
          pt+=(bh(vW/.8+3.)-.5)*.016+(bh(vW/.21)-.5)*.010;
          bs=smoothstep(px*.6+.012,-px*.6-.012,pt)*mix(.72,1.,smoothstep(.30,.46,n9*.7+m9*.3));
        }
#endif
        vec3 cp=vec3(0.);
        vec2 np=vec2(0.),o;
        float rp=.9;
        if(bs<1.){
          if(hs(id+vec2(31.,5.))<.68){
            tulang(P,dX,dY,o,t,r);
            vec2 h=hs2(o+7.);
            np=lr(r);
            cp=mix(vec3(.142,.135,.120),vec3(.158,.140,.119),h.y)*(1.+(h.x-.5)*.30*mix(.4,1.,dkt))*tajam(nb(t));
          }
          else{
            keping(P.yx,dX.yx,dY.yx,1.,o,t,r);
            np=lr(r).yx;
            float gr=smoothstep(.40,.66,e.a*.55+d.a*.55),hl=1.-smoothstep(.34,.56,t.a);
            cp=vec3(.156,.143,.119)*nb(t)*.92*(.88+.24*hs(o+9.));
            cp=mix(cp,mix(vec3(.074,.060,.042),vec3(.070,.076,.038),gr)*nb(t)*1.4,hl*.72);
            cp=mix(cp,vec3(.104,.104,.066),gr*.14);
          }
          rp=r.b;
          // tiap petak umur dan lumutnya sendiri
          cp*=.76+.34*h9.x;
          cp=mix(cp,cp*mix(vec3(.97,1.03,.90),vec3(1.05,.98,.93),h9.y),.8);
#ifndef HEMAT
          cp=mix(cp,vec3(.088,.098,.044)*nb(t),smoothstep(.62,.86,bh(vW/3.3+50.)*.5+n9*.3+h8.x*.35-.08)*.24);
          cp=mix(cp,vec3(.170,.142,.108)*(.7+.6*e.a),smoothstep(.56,.76,bh(vW/2.1+90.)*.6+n9*.4)*.16);
          cp*=1.-.14*smoothstep(.55,.72,bh(vW/1.7+17.)*.6+bh(vW/.5+2.)*.4)*step(.35,h8.y);
#endif
        }
        vec4 u=ft(11.,P/2.5,dX/2.5,dY/2.5);
        vec3 cb=mix(vec3(.212,.160,.142),vec3(.275,.222,.200),e.a)*(P.x>0.?vec3(1.):vec3(1.,1.06,1.05))*mix(vec3(1.),
          nb(u),.7)*(.90+.20*d.a)*(P.x>0.?1.:.84+.34*bh(vW/.9+7.));
        if(P.x>.125){
          vec2 g=abs(fract(P/vec2(6.,3.125))-.5)*vec2(6.,3.125);
          cb*=1.-.45*grs(min(3.-g.x,1.5625-g.y),.006,px);
        }
        cb*=mix(1.,.72,smoothstep(.55,.8,d.a*.6+e.a*.4)*step(0.,P.x));
#ifndef HEMAT
        {
          vec3 co=fk(${LT.cor},vW,wX,wY,2.6,1.3,gM),nd=nb(ft(${LT.nodabeton},vW/6.1,wX/6.1,wY/6.1));
          cb*=mix(1.,rdL(co),.40)*mix(1.,tajam1(rdL(nd),1.6),.30);
          cp*=mix(1.,rdL(nd),.28);
        }
#endif
        C=mix(cp*(.86+.28*d.a),cb,bs);
        nr=mix(np*.9,lr(e)*.25,bs);
        C=mix(C,vec3(.07,.055,.04),grs(abs(pt),.004,px)*.6*step(P.x,0.));
        rg=mix(rp,.84,bs);
      }
      else{
        acakf(11.,P/2.3,dX/2.3,dY/2.3,k8,t,r);
        vec3 f=tajam(nb(t));
        vec4 b=ub(P/1.1,dX/1.1,dY/1.1);
        float l=tr(b.b);
        nr=lr(r)*1.6+lr(b)*.22;
        rg=r.b;
        if(K==7){
#ifndef HEMAT
          // beton siram rata: gambar batunya hanya tinggal bekas
          f=mix(vec3(1.),vec3(dot(f,vec3(.333)))*.55+f*.45,.42);
          l=mix(1.,l,.5);
#endif
          C=mix(vec3(.168,.152,.128),vec3(.204,.188,.161),d.a)*(1.+.3*sd)*f*(.62+.76*e.a)*mix(1.,l,.35);
          if(E.x>0.){
            vec2 g=abs(fract(P/E.xy)-.5)*E.xy,j=E.xy*.5-g;
            float s=min(j.x,j.y);
#ifdef HEMAT
            C*=1.-.62*grs(s+(b.a-.5)*.004,.005,px);
#else
            // sela pelat: ada yang terisi rata, ada yang menganga
            C*=1.-.66*mix(.12,1.,smoothstep(.34,.66,bh(vW/1.9+13.)))*grs(s+(b.a-.5)*.012,.004+.008*bh(vW/.7),px);
#endif
            C*=1.-.16*smoothstep(.12,.0,s)*bh(vW/1.3+40.)*2.;
#ifndef HEMAT
            // tiap pelat dicor di hari lain; beberapa dicor ulang
            vec2 n=floor(P/E.xy),h7=hs2(n+vec2(3.,8.)),k7=hs2(n.yx+vec2(51.,17.));
            C*=.91+.15*h7.x;
            C=mix(C,C*mix(vec3(1.05,1.,.93),vec3(.96,1.,1.03),h7.y),.5);
            if(k7.x>.96)C=mix(C,vec3(.215,.206,.186)*f*(.8+.4*e.a),.6);
            // retak melintang di sebagian pelat
            if(k7.x<.30){
              vec2 q7=(fract(P/E.xy)-.5)*E.xy;
              float a7=k7.y*6.2832,g7=dot(q7,vec2(cos(a7),sin(a7)))+(bh(vW/.55)-.5)*.55+(bh(vW/.13)-.5)*.07;
              C*=1.-.60*(1.-smoothstep(.003,.009+px*.6,abs(g7)))*min(1.,.012/px)*smoothstep(.25,.45,bh(vW/.9+66.));
            }
            // rumput dan tanah mengisi sela pelat
            float rj=smoothstep(.42,.60,bh(vW/1.7+77.))*(1.-smoothstep(.008,.022+.060*bh(vW/.13),s+px*.3));
            C=mix(C,mix(vec3(.060,.076,.026),vec3(.135,.115,.060),bh(vW/.4+3.))*(.55+.9*bh(vW/.045)),rj*.9);
            nr*=1.-rj;
#endif
          }
#ifndef HEMAT
          {
            float q1=bh(vW/5.3+21.)*.56+bh(vW/1.9+4.)*.27+bh(vW/.5)*.17,q2=bh(vW/8.1+60.)*.56+bh(vW/2.3+33.)
              *.28+bh(vW/.6+8.)*.16,n1=smoothstep(.55,.72,q1),n2=smoothstep(.57,.70,q2);
            C=mix(C,C*vec3(1.26,1.25,1.22),n2*.8);
            C*=1.-.30*n1*(.6+.8*bh(vW/.9+70.));
            C*=1.-.16*smoothstep(.035,.0,abs(q1-.60))*(.4+bh(vW/.4));
            rg-=.06*n1;
            {
              vec3 co=fk(${LT.cor},vW,wX,wY,2.6,1.3,gM),nd=nb(ft(${LT.nodabeton},vW/7.3,wX/7.3,wY/7.3)),ne=nb(ft(${LT.nodabeton},vW.yx/12.7+.4,wX.yx/12.7,wY.yx/12.7));
              float cl=rdL(co),nl=rdL(nd)*.55+rdL(ne)*.45;
              // butir pasir, serasah kering, noda lembap bertepi tajam, dan bercak kapur dari foto beton lapuk
              C*=mix(1.,cl,.42)*mix(1.,tajam1(nl,1.15),.45)*1.06;
              C=mix(C,vec3(.118,.100,.070)*l*co,smoothstep(.76,.58,cl)*.30);
              C*=1.-.24*smoothstep(.86,.70,nl+(cl-1.)*.25);
              C=mix(C,vec3(.36,.345,.31)*cl,smoothstep(1.10,1.40,nl)*.22);
            }
            // bekas genangan: sedikit lebih gelap, tepinya lembut; kapur pucat di bagian lain
            C=mix(C,vec3(.205,.150,.095)*l,smoothstep(.62,.78,bh(vW/3.3+44.)*.6+bh(vW/.8+2.)*.4)*.30); // lumpur kering
          }
#endif
        }
        else if(K==8){
          vec2 g=P/vec2(.21,.105);
          g.x+=mod(floor(g.y),2.)*.5;
          vec2 o=floor(g),q=fract(g),j=min(q,1.-q)*vec2(.21,.105),h=hs2(o+sd*7.);
          t=ft(11.,P/1.3+h,dX/1.3,dY/1.3);
          float s=min(j.x,j.y)+(b.a-.5)*.004,bv=smoothstep(.010,.002,s)*dkt;
          C=mix(vec3(.134,.122,.103),vec3(.152,.132,.108),h.y)*(1.+(h.x-.5)*.30*mix(.35,1.,dkt))*(.62+.76*d.a)
            *mix(tajam(nb(t)),vec3(1.),.35*jh)*mix(1.,l,.6*(1.-jh))*(.75+.5*mix(e.a,.5,smoothstep(.006,.028,px)))
            *(.88+.24*bh(P/4.3));
          nr=lr(b)*.45*(1.-.7*jh)+(h-.5)*.05*dkt+(j.x<j.y?vec2(q.x<.5?1.:-1.,0.):vec2(0.,q.y<.5?1.:-1.))*bv*.45;
          C=mix(C,mix(vec3(.07,.06,.045),vec3(.060,.072,.026),smoothstep(.45,.62,d.a)),grs(s,.0024,px)*.8);
          if(sd==6.)C*=vec3(1.32,.90,.78);
          rg=.90;
#ifndef HEMAT
          // tepi setapak: tanah dan rumput merambat ke atas ubin, batasnya tidak rata. E.x = -1..1 melintang, jadi jaraknya ke tepi (m) dari P.x
          if(abs(E.x)>.5){
            float tp=(1./abs(E.x)-1.)*abs(P.x),n2=bh(vW/.42+3.)*.65+bh(vW/.13)*.35,ts=1.-smoothstep(.0,.05+px*.5,
              tp-.01-.13*n2*n2*(.3+1.3*bh(vW/2.9+15.))-.05*(e.a-.5));
            vec3 tm=mix(vec3(.150,.116,.074),vec3(.106,.113,.050),smoothstep(.42,.66,bh(vW/.8+40.)+(e.a-.5)*.5))
              *(.35+1.1*n2)*f*(.6+.8*b.a);
            C=mix(C,tm,ts*.92);
            nr=mix(nr,lr(r)*1.2,ts);
            rg=mix(rg,.97,ts);
          }
#endif
        }
        else if(K==13){
          float u=abs(E.x);
          C=vec3(.034,.029,.022)*(.5+b.a)*f*mix(.35,1.3,smoothstep(.2,.95,u));
          C=mix(C,vec3(.10,.075,.045)*l,smoothstep(.56,.7,e.a)*.35);
          rg=.45;
          ao=.55;
        }
        else{
          vec2 g=abs(fract(P/vec2(.045,.30))-.5)*vec2(.045,.30);
          float q=grs(.0225-g.x,.007,px)*step(g.y,.13);
          C=mix(vec3(.155,.148,.138)*(.5+b.a)*f,vec3(.012),q)*(.6+.8*d.a);
          rg=.62;
        }
      }
    }
#ifndef HEMAT
    if(K==6||K==7){ // tambalan dan retak
      vec2 c=floor(vW/vec2(13.,9.)),q=(vW-(c+.5)*vec2(13.,9.)),h=hs2(c+3.),k=hs2(c.yx+61.);
      q-=(h-.5)*vec2(6.,4.);
      float a=(k.x-.5)*.5;
      q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
      vec2 z=vec2(.7+1.9*h.y,.6+1.1*k.y);
      float g=max(abs(q.x)-z.x,abs(q.y)-z.y)+(e.a-.5)*.10+(bh(vW*1.3)-.5)*.5+(bh(vW*4.1)-.5)*.16,tb=K==7?0.:step(.80,
        k.x)*smoothstep(px+.05,-px-.05,g)*(.55+.45*d.a);
      C*=1.-.17*tb;
      C=mix(C,vec3(.03),grs(abs(g),.012,px)*step(.80,k.x)*(K==7?0.:.3));
      rg-=.08*tb;
      float gr=abs(bh(vW*.55+7.)*.62+bh(vW*1.9)*.27+bh(vW*7.)*.11-.5),zn=smoothstep(.52,.66,bh(vW/6.3+30.))
        *smoothstep(.36,.52,bh(vW/1.7+11.));
      if(K==7){
        tb=0.;
        zn*=.8;
      }
      float rt=(1.-smoothstep(.0025,.0065+px*.5,gr))*zn*(1.-tb)*min(1.,.009/px);
      C*=1.-.62*rt;
      // jalur roda gelap, debu di antaranya
      if(K==6){
        float al=abs(E.x)<1.5?E.x:0.,jr=smoothstep(.16,.04,abs(abs(al)-.42))*step(.01,abs(al));
        C*=1.-.10*jr;
        C=mix(C,vec3(.165,.140,.108)*(.6+.8*e.a),.30*smoothstep(.50,.72,bh(vW/4.4+17.)*.6+bh(vW/1.1+3.)*.4));
      }
    }
    if(K==0||K==7){ // lembap dan sisa air di cekungan (aspal kering dan rata)
      float pn=bh(vW/4.9+90.)*.52+bh(vW/1.25+15.)*.30+bh(vW/.31)*.18,gz=K==7?0.:smoothstep(.705,.718,pn),
        lb3=K==7?.35*smoothstep(.60,.76,pn):smoothstep(.63,.70,pn);
      gz*=tl;
      lb3*=.25+.75*tl;
      C*=1.-.34*lb3;
      C=mix(C,vec3(.040,.036,.028),gz*.80);
      rg=mix(rg-.10*lb3,.05,gz);
      nr*=1.-gz;
      ao=mix(ao,1.,gz);
    }
#endif
    if(K<=2||K==6||K==7||K==8){
      float lb=bh(vW/11.)*.6+bh(vW/3.1+9.)*.4;
      C*=1.+(lb-.5)*.28*(.4+.6*tl);
      rg+=(.5-lb)*.14;
    }
    if(K!=4&&K!=5&&K!=13){
      {
        float r2=K<=1||K==6?mix(1.,rl,.55):rl;
        C*=r2;
        if(K<=2||K==6)rg=max(rg-.12*smoothstep(.97,.62,rl),.78);
      }
      float kt=smoothstep(.34,.10,dk);
      C=mix(C,vec3(.115,.082,.052)*.7,kt*.42);
      ao*=mix(1.,.66,smoothstep(.30,.06,dk));
    }
    else if(K!=13)ao*=mix(1.,.80,smoothstep(.26,.05,dk));
    {
      float ld=K==2?(sd>4.5?.12:sd<2.5?.26:.52):K==3?.34:K==1?.045:K==0||K==6?.012:K==4?.36:K==8?.06:0.;
      if(ld>0.){
        float jl=1.-smoothstep(.010,.030,px);
        if(K!=4&&K!=5)ld=ld*(.35+1.3*mc.a)+1.25*smoothstep(.34,.08,dk)*(K==0||K==6?.35:1.);
        if(jl>0.&&ld>.004){
          vec2 n2=nr;
#ifdef HEMAT
          vec4 q=daun(vW,.135,min(1.,ld*1.7),px,n2); // satu lapis daun gugur, lebih rapat
#else
          vec4 q=daun(vW,.118,ld,px,n2);
          C=C*(1.-q.a*jl)+q.rgb*jl;
          q=daun(mat2(.82,-.57,.57,.82)*vW+3.3,.165,ld*.9,px,n2);
#endif
          C=C*(1.-q.a*jl)+q.rgb*jl;
          nr=mix(nr,n2,jl);
        }
        C=mix(C,vec3(.36,.25,.13),min(.12,ld*.10)*(1.-jl));
      }
    }
    // dari udara kemiringan foto cuma jadi kotak-kotak berulang
    C*=1.12;
    nr*=1.-.85*smoothstep(.03,.08,min(length(dX),length(dY)));
  }
  diffuseColor.rgb=C;`;
// ---------- kanstin dan beton cor: cat, gompal di tepi, sambungan, dan tanah di kaki dihitung di shader
const KV_DEK = `#include <common>
attribute vec4 aK;varying vec4 vP;flat varying float vJ;varying vec2 vQ;varying vec3 vW;`;
const KV_ISI = `#include <project_vertex>
{vJ=floor(aK.w+.001);vP=vec4(aK.xyz,floor((aK.w-vJ)*64.+.5));vQ=uv;vW=position;}`;
const KF_DEK = `#include <common>
  uniform highp sampler2DArray tS;
  uniform sampler2D tM;
  uniform vec4 uM;
  flat varying float vJ;
  varying vec4 vP;
  varying vec2 vQ;
  varying vec3 vW;${ACAK}`;
const KF_ISI = `
  vec3 C;
  vec2 nr=vec2(0.);
  float rg=.8,ao=1.;
  {
    vec4 t=texture(tS,vec3(vQ/.62,0.)),d=texture(tS,vec3(vQ/2.3+.31,0.)),e=texture(tS,vec3(vQ/5.9+.7,0.));
    float b=floor(vP.x),fr=vP.x-b,ej=min(fr,1.-fr)*.62,h=hs(vec2(b,vP.w*5.+1.)),h2=hs(vec2(b+40.,vP.w*3.+2.)),ht=-vP.z,
      px=length(fwidth(vQ))*.7;
    float ed=length(vec2((1.-abs(vP.y))*.085,ht)); // jarak ke rusuk atas
    vec2 dA=dFdx(vQ),dB=dFdy(vQ),gs=vec2(h,h2)*7.;
    vec4 bn=ft(11.,vQ/.95+gs,dA/.95,dB/.95),br=ft(12.,vQ/.95+gs,dA/.95,dB/.95);
    vec3 fb=nb(bn);
    nr=lr(t)*.38+lr(br)*1.6;
    rg=br.b;
    if(vJ<.5){
      float pt=mod(b,2.),au=d.a*.62+t.a*.38; // aus
      // kelupasan cat dari foto
      vec4 ck=ft(13.,vQ/1.15+gs.yx,dA/1.15,dB/1.15),cr=ft(14.,vQ/1.15+gs.yx,dA/1.15,dB/1.15);
      float kp=smoothstep(1.3,2.6,nb(ck).r);
      float gp=smoothstep(.007,-.004,min(ed,ej+.004)-(au-.50)*.13); // gompal di rusuk dan ujung
      float sk=clamp(kp*smoothstep(.36,.60,e.a*.55+d.a*.45+(h-.5)*.35),0.,1.),lk=max(gp*.35,sk*.16);
      vec3 pu=mix(vec3(.80,.79,.765),vec3(.60,.575,.52),smoothstep(.42,.74,d.a*.7+e.a*.3+(h-.5)*.30))*(.62+.38*fb),
        hi=mix(vec3(.013,.013,.014),vec3(.040,.040,.041),smoothstep(.40,.66,e.a*.6+d.a*.4+(h-.5)*.2))*(.4+.6*fb);
      vec3 bt=vec3(.285,.262,.225)*fb*tr(t.b);
      C=mix(pt>.5?pu:hi,pt>.5?bt:mix(bt,vec3(.45,.44,.42)*fb,.35),lk);
      nr*=.6;
      nr=mix(nr*.7,nr+lr(cr)*1.5,lk);
      rg=mix(.62,br.b,lk);
      C*=.90+.20*t.a;
    // dinding rendah talang asrama dicat merah bata
    }
    else{
      C=mix(vec3(.36,.318,.258),vec3(.48,.438,.366),d.a)*fb*(.62+.76*e.a)*(.90+.20*h)*mix(1.,tr(t.b),.45);
      C=mix(C,C*vec3(.42,.46,.34),smoothstep(.50,.72,e.a*.6+d.a*.4)*.35);
      if(vJ<1.5&&vW.x<-18.2&&vW.x>-23.4&&vW.z<5.2&&vW.z>-99.&&vP.w>-1.&&vW.y>.02)C=mix(C,vec3(.190,.036,.034)
        *fb*(.75+.5*d.a),smoothstep(.17,.20,vP.z<0.?vW.y-vP.z:vW.y)*.9);
    }
    float ld=smoothstep(.046,.0,vW.y+(d.a-.5)*.10); // tanah menempel di kaki
    C=mix(C,vec3(.105,.080,.056)*(.55+.9*t.a),ld*.72);
    C=mix(C,vec3(.20,.165,.125)*(.6+.8*t.a),smoothstep(.52,.70,e.a*.5+t.a*.5)*.30*smoothstep(.03,.0,ht));
    float gj=1.-smoothstep(.0018+.003*t.a,.0045+.003*t.a+px,ej);
    if(vJ<1.5){
      C=mix(C,vec3(.075,.066,.054)*(.5+t.a),gj*.85);
      nr.x+=(fr<.5?1.:-1.)*smoothstep(.020,.004,ej)*.55*(1.-smoothstep(.004,.02,px));
      nr+=(vec2(h,h2)-.5)*vec2(.05,.10);
    }
    ao=mix(1.,.55,smoothstep(.06,.0,vW.y));
  }
  diffuseColor.rgb=C;`;
const NORMAL_KANSTIN = `#include <normal_fragment_maps>
  {
    vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
    vec2 s0=dFdx(vQ),s1=dFdy(vQ);
    vec3 bp=cross(b,normal),ap=cross(normal,a),Tt=bp*s0.x+ap*s1.x,Bb=bp*s0.y+ap*s1.y;
    float dt=max(dot(Tt,Tt),dot(Bb,Bb));
    if(dt>0.)normal=normalize(normal-(Tt*nr.x+Bb*nr.y)*inversesqrt(dt));
  }`;
const AO_ISI = `#include <aomap_fragment>
reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;`;
const pasang = (m, vd, vi, fd, fi, nm, uni, key, hemat) => {
  if (hemat) m.defines.HEMAT = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', vd).replace('#include <project_vertex>', vi);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', fd)
      .replace('#include <map_fragment>', fi)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*rg;')
      .replace('#include <normal_fragment_maps>', nm)
      .replace('#include <aomap_fragment>', AO_ISI);
  };
  m.customProgramCacheKey = () => key;
  return m;
};
export function ground(T, { aniso = 8, miring = aniso, max = 1024, selatan = false } = {}) {
  const G = new T.Group(),
    R = rng(7),
    FB = bahan(T, { aniso: miring, max, derau: butir(max) });
  G.userData.bahan = FB;
  const smoothR = {};
  for (const k in ROWS) smoothR[k] = smooth(ROWS[k], true);
  const med = smooth(MED, true),
    SL = selatan ? UK : { kiri: LEFT, gerbang: GATE, pos: GATE2, kanan: RIGHT, pagar: WALLR },
    left = smooth(SL.kiri, false),
    right = smooth([[70, -22.6], [62, -20.9], [54.5, -20.6], ...SL.kanan], false),
    g2 = smooth(SL.pos, false),
    gt = smooth(SL.gerbang, false),
    tk = smooth(TOWERK, false);
  // deret petak: titik (f sepanjang kanstin, d menjauhi kanstin)
  const DR = BAYS.map(([A, B, s]) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      n = [-u[1] * s, u[0] * s];
    return {
      A,
      B,
      s,
      L,
      u,
      n,
      a: Math.atan2(u[1], u[0]),
      pt: (f, d) => [A[0] + u[0] * f + n[0] * d, A[1] + u[1] * f + n[1] * d],
    };
  });
  // garis yang digeser sejajar (untuk selokan, setapak, tembok rendah)
  const geser = (p, j) =>
    p.map((q, i) => {
      const d = typeof j === 'function' ? j(q) : j,
        A = p[Math.max(0, i - 1)],
        C = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1;
      return [q[0] - ((C[1] - A[1]) / l) * d, q[1] + ((C[0] - A[0]) / l) * d];
    });
  // potong garis pada rentang z
  const iris = (p, z0, z1) => {
    const o = [];
    for (let i = 0; i < p.length; i++) {
      const A = p[i],
        B = p[i + 1];
      if (A[1] >= z0 && A[1] <= z1) o.push(A);
      if (!B) break;
      for (const z of A[1] < B[1] ? [z0, z1] : [z1, z0])
        if ((A[1] - z) * (B[1] - z) < 0) {
          const t = (z - A[1]) / (B[1] - A[1]);
          o.push([A[0] + (B[0] - A[0]) * t, z]);
        }
    }
    return o;
  };
  const pita = (p, d0, d1) => [...geser(p, d0), ...geser(p, d1).reverse()];
  // ---------- peta besar 64 x 124 m: R jarak ke kanstin, G terang nisbi, B lapisan debu/karet (di tanah: warna jerami), A derau lebar
  const X0 = -24,
    Z0 = -82,
    SX = 64,
    SZ = 124,
    PM = 12,
    mw = SX * PM,
    mh = SZ * PM,
    [mc, mg] = cv(mw, mh),
    px = p => [(p[0] - X0) * PM, (p[1] - Z0) * PM];
  const jalur = (p, closed) => {
      mg.beginPath();
      p.forEach((q, i) => mg[i ? 'lineTo' : 'moveTo'](...px(q)));
      closed && mg.closePath();
    },
    isi = (p, v) => {
      mg.fillStyle = `rgb(${v},${v},${v})`;
      jalur(p, true);
      mg.fill();
    },
    gores = (p, v, w, al = 1, cl) => {
      mg.globalAlpha = al;
      mg.strokeStyle = `rgb(${v},${v},${v})`;
      mg.lineWidth = w * PM;
      jalur(p, cl);
      mg.stroke();
      mg.globalAlpha = 1;
    },
    bintik = (x, z, rx, rz, q, v, al) => {
      mg.globalAlpha = al;
      mg.fillStyle = `rgb(${v},${v},${v})`;
      mg.beginPath();
      mg.ellipse((x - X0) * PM, (z - Z0) * PM, rx * PM, rz * PM, q, 0, 7);
      mg.fill();
      mg.globalAlpha = 1;
    };
  const ambil = r => {
    const d = mg.getImageData(0, 0, mw, mh).data,
      o = new Float32Array(mw * mh);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255;
    return r ? kabur(kabur(o, mw, mh, r, false), mw, mh, r, false) : o;
  };
  const bersih = v => {
    mg.fillStyle = `rgb(${v},${v},${v})`;
    mg.fillRect(0, 0, mw, mh);
  };
  mg.lineJoin = mg.lineCap = 'round';
  bersih(255);
  for (let w = 1.25; w > 0; w -= 0.0625) {
    const v = Math.round((w / 1.25) * 255);
    for (const k in smoothR) gores(smoothR[k], v, w * 2, 1, true);
    gores(med, v, w * 2, 1, true);
    for (const p of [left, right, g2, gt, tk]) gores(p, v, w * 2);
  }
  const jarak = ambil(0);
  // terang nisbi: 128 = 1
  const JK = [
      [-19.6, -97],
      [-13, -97],
      [-13.6, -49],
      [-13.1, -20],
      [-12.4, 3],
      [-12.8, 13.5],
      [-19.6, 15],
    ],
    JR = [
      [16.5, 17],
      [19.5, 3],
      [21, -14],
      [24.5, -30],
      [30, -40],
      [62, -40],
      [62, -19],
      [26, -19],
      [21, 18],
    ],
    JB = [
      [-20, 14.2],
      [-7, 15.4],
      [11, 13.4],
      [20, 11],
      [20, 24],
      [-20, 24],
    ],
    JU = [
      [-12, -56],
      [14, -60],
      [24, -52],
      [17.5, -39],
      [8, -41],
      [-9.5, -39.5],
    ];
  bersih(128);
  isi(JK, 124);
  isi(
    [
      [-19.6, -97],
      [-13, -97],
      [-13.6, -49],
      [-13.1, -20],
      [-19.6, -20],
    ],
    130,
  );
  isi(JB, 90);
  isi(JU, 98);
  isi(
    [
      [5, -56],
      [24, -52],
      [17.5, -39],
      [8, -41],
    ],
    80,
  );
  isi(
    [
      [16.5, 17],
      [19.5, 3],
      [21, -14],
      [24.5, -28],
      [31, -31],
      [40, -29],
      [40, -19],
      [26, -19],
      [21, 18],
    ],
    84,
  );
  isi(
    [
      [16.8, -29],
      [20.5, -29],
      [24, -24],
      [42, -24],
      [42, -32],
      [33, -41],
      [18.5, -56],
      [15.5, -44],
    ],
    74,
  );
  isi(
    [
      [17, 17],
      [19.5, 2],
      [22.8, 2],
      [21, 18],
    ],
    106,
  );
  {
    const p = (i, j) => [DR[i].A, DR[i].B, DR[j].B, DR[j].A];
    isi(p(4, 1), 98);
    isi(p(0, 3), 128);
    isi(p(6, 5), 126);
    isi(
      [
        [11.5, -37],
        [17, -37.5],
        [17, -28.5],
        [11.5, -28.5],
      ],
      96,
    );
  }
  const terang = ambil(9);
  bersih(128);
  gores(geser(left, -0.25), 222, 0.6, 0.85);
  gores(geser(left, -0.85), 198, 0.9, 0.7); // debu di tepi barat
  for (let i = 0; i < 150; i++)
    bintik(
      X0 + R() * SX,
      Z0 + R() * SZ,
      0.5 + R() * 2.6,
      0.6 + R() * 3.6,
      R() * 3,
      R() < 0.55 ? 108 : 146,
      0.08 + R() * 0.12,
    );
  const roda = (p, al = 0.24) => {
    for (const o of [-0.78, 0.78]) gores(geser(p, o), 70, 0.3, al);
    gores(p, 88, 0.42, al * 0.55);
  };
  for (const p of [
    [
      [-16.6, -90],
      [-16.1, -30],
      [-16.4, 12],
    ],
    [
      [-15, -60],
      [-15, 10],
    ],
    [
      [21, 16],
      [23, -12],
      [26, -27],
    ],
    [
      [19.6, 12],
      [22, -14],
      [23.6, -27],
    ],
    [
      [25, -30],
      [27, -34],
      [38, -31],
      [58, -24],
    ],
    [
      [-18, 18.4],
      [12, 18.8],
    ],
    [
      [-14, 20.6],
      [6, 20.4],
      [13, 24],
    ],
    [
      [-11, -16.8],
      [17, -19.6],
    ],
    [
      [-12, 1.8],
      [18, -1.4],
    ],
    [
      [-9, -31],
      [16, -34],
    ],
  ])
    roda(smooth(p, false));
  for (const d of DR)
    for (let k = 0; (k + 0.5) * PITCH < d.L; k++)
      for (const o of [-0.62, 0.62])
        if (R() < 0.75)
          gores(
            [d.pt((k + 0.5) * PITCH + o, 0.9), d.pt((k + 0.5) * PITCH + o + (R() - 0.5) * 0.2, 4.9)],
            84,
            0.24,
            0.13,
          );
  const jejak = ambil(2);
  bersih(128);
  for (const d of DR)
    for (let k = 0; (k + 0.5) * PITCH < d.L; k++) {
      if (R() < 0.8) {
        const p = d.pt((k + 0.5) * PITCH + (R() - 0.5) * 0.5, 1.1 + R() * 0.9);
        bintik(...p, 0.12 + R() * 0.3, 0.12 + R() * 0.34, R() * 3, 44, 0.35 + R() * 0.45);
        if (R() < 0.5) bintik(p[0] + R() - 0.5, p[1] + R() - 0.5, 0.06 + R() * 0.1, 0.06 + R() * 0.1, 0, 40, 0.5);
      }
      if (R() < 0.35) {
        const p = d.pt((k + 0.5) * PITCH + (R() - 0.5) * 1.8, 0.6 + R() * 4);
        bintik(...p, 0.2 + R() * 0.5, 0.15 + R() * 0.4, R() * 3, R() < 0.6 ? 88 : 170, 0.3);
      }
    }
  for (let i = 0; i < 90; i++)
    bintik(
      -19 + R() * 44,
      -70 + R() * 92,
      0.06 + R() * 0.2,
      0.06 + R() * 0.24,
      R() * 3,
      R() < 0.8 ? 84 : 160,
      0.22 + R() * 0.26,
    );
  // tetes oli di tengah jalur dan bekas rem melengkung di tikungan
  for (const p of [
    [
      [-16.4, -88],
      [-16.3, -30],
      [-16.4, 10],
    ],
    [
      [22, 14],
      [23.4, -12],
      [25, -27],
    ],
    [
      [-18, 18.6],
      [11, 19],
    ],
    [
      [-11, -16.8],
      [17, -19.6],
    ],
    [
      [-12, 1.8],
      [18, -1.4],
    ],
  ]) {
    const q = smooth(p, false);
    for (let i = 0; i < 70; i++) {
      const k = (R() * (q.length - 1)) | 0,
        t = R(),
        A = q[k],
        B = q[k + 1],
        r = 0.03 + 0.1 * R() * R();
      bintik(
        A[0] + (B[0] - A[0]) * t + (R() - 0.5) * 0.5,
        A[1] + (B[1] - A[1]) * t + (R() - 0.5) * 0.5,
        r,
        r * (0.7 + R() * 1.2),
        R() * 3,
        46,
        0.25 + R() * 0.5,
      );
    }
  }
  for (const [x, z, r, a, b] of [
    [-11.5, -22, 5.2, 2.2, 3.3],
    [-10.5, 7, 5.4, 2.6, 3.7],
    [17, -25, 5.6, -0.6, 0.4],
    [-12, 14, 4.8, 3.4, 4.5],
    [15, 12, 5.2, 0.2, 1.2],
  ])
    for (const o of [0, 1.5]) {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const t = a + ((b - a) * i) / 14;
        p.push([x + Math.cos(t) * (r + o), z + Math.sin(t) * (r + o)]);
      }
      gores(p, 40, 0.17, 0.42);
    }
  const noda = ambil(1);
  // lapisan di celah batako: jalan tertutup, lajur bersih; tanah: 0 coklat gelap .. 255 keemasan
  bersih(206);
  isi(JK, 196);
  isi(JR, 190);
  isi(JB, 200);
  {
    const p = (i, j) => [DR[i].pt(0, 2), DR[i].pt(DR[i].L, 2), DR[j].pt(DR[j].L, 2), DR[j].pt(0, 2)];
    isi(p(4, 1), 92);
    isi(p(0, 3), 44);
    isi(p(6, 5), 110);
    for (const d of DR)
      isi([d.pt(0, 0), d.pt(d.L, 0), d.pt(d.L, DEPTH), d.pt(0, DEPTH)], d === DR[3] || d === DR[2] ? 46 : 70);
  }
  const TN = { A: 118, B: 146, C: 150, D: 108 };
  for (const k in smoothR) isi(smoothR[k], TN[k]);
  isi(med, 104);
  isi(
    [
      [-21, 20],
      [6, 20],
      [6, 33],
      [-21, 33],
    ],
    96,
  );
  {
    const s = (x, z, rx, rz, v, al) => bintik(x, z, rx, rz, 0.1, v, al);
    s(12.1, 8.75, 1.75, 1.65, 0, 0.95);
    s(12.5, 9.2, 1.6, 1.2, 0, 0.85);
    s(14.6, 8.2, 1.4, 1.6, 70, 0.5);
    s(11.2, 8.2, 1.8, 0.5, 190, 0.8);
    s(15.2, 6.2, 1.1, 2.4, 215, 0.7);
    s(13.9, 2.4, 0.8, 2.2, 215, 0.7);
    s(8.5, 8.0, 2.2, 0.5, 205, 0.7);
    s(4.5, 8.3, 2.5, 0.5, 165, 0.6);
    s(-14.2, 9.2, 1.2, 3.5, 120, 0.5);
    s(16.4, -7.2, 2, 2.2, 150, 0.6);
  }
  for (const k in smoothR)
    for (let i = 0; i < 46; i++) {
      const p = ROWS[k][(R() * ROWS[k].length) | 0];
      bintik(
        p[0] + (R() - 0.5) * 3,
        p[1] + (R() - 0.5) * 3,
        0.3 + R() * 1.1,
        0.3 + R() * 0.9,
        R() * 3,
        R() < 0.5 ? 36 : 206,
        0.16 + R() * 0.24,
      );
    }
  const lapis = ambil(3),
    halus = baku(kabur(acak(mw * mh, 31), mw, mh, 1, false)),
    sedang = baku(kabur(kabur(acak(mw * mh, 32), mw, mh, 3, false), mw, mh, 3, false)),
    lebar = baku(kabur(kabur(acak(mw * mh, 77), mw, mh, 9, false), mw, mh, 9, false)),
    dm = new Uint8Array(mw * mh * 4),
    jp = v => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (let i = 0, p = 0; i < mw * mh; i++, p += 4) {
    dm[p] = jp(jarak[i] * 255);
    dm[p + 1] = jp(
      terang[i] * jejak[i] * noda[i] * (1 + 0.028 * halus[i] + 0.02 * sedang[i] + 0.018 * lebar[i]) * 4 * 255,
    );
    dm[p + 2] = jp(lapis[i] * 255);
    dm[p + 3] = jp(127.5 + lebar[i] * 38);
  }
  const tM = new T.DataTexture(dm, mw, mh, T.RGBAFormat);
  tM.magFilter = T.LinearFilter;
  tM.minFilter = T.LinearMipmapLinearFilter;
  tM.generateMipmaps = true;
  tM.anisotropy = Math.min(4, aniso);
  tM.needsUpdate = true;
  // ---------- kumpulan segitiga datar; lapisan kecil = paling atas, digambar lebih dulu supaya yang tertutup tidak ikut dihitung
  let DT = [];
  function datar(jenis, lp, pts, y = 0, { a = 0, o = [0, 0], m = 1, e, sd = 0, lubang = [] } = {}) {
    const V2 = q => new T.Vector2(q[0], -q[1]);
    let P = pts.filter((q, i) => {
      const r = pts[(i + 1) % pts.length];
      return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-4;
    });
    if (T.ShapeUtils.isClockWise(P.map(V2))) P = [...P].reverse();
    const Hh = lubang.map(h => (T.ShapeUtils.isClockWise(h.map(V2)) ? h : [...h].reverse())),
      f = T.ShapeUtils.triangulateShape(
        P.map(V2),
        Hh.map(h => h.map(V2)),
      ),
      all = [P, ...Hh].flat(),
      c = Math.cos(a),
      s = Math.sin(a);
    DT.push({
      lp,
      f,
      v: all.map(([x, z]) => {
        const X = x - o[0],
          Z = z - o[1],
          E = e ? e(x, z) : [0, 0];
        return [x, y, z, X * c + Z * s, (-X * s + Z * c) * m, jenis + sd / 64, lp, a, m, E[0], E[1]];
      }),
    });
  }
  // pita sepanjang garis: u melintang, v sepanjang; pola batako tetap memakai koordinat lajur
  function garis(jenis, lp, p, w, y = 0, { pola, sd = 0, bilas = 1 } = {}) {
    const v = [],
      f = [];
    let s = 0;
    for (let i = 0; i < p.length; i++) {
      const A = p[Math.max(0, i - 1)],
        C = p[Math.min(p.length - 1, i + 1)],
        L = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1,
        t = [(C[0] - A[0]) / L, (C[1] - A[1]) / L],
        n = [-t[1], t[0]];
      if (i) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      for (const e of [-1, 1]) {
        const x = p[i][0] + (n[0] * e * w) / 2,
          z = p[i][1] + (n[1] * e * w) / 2;
        if (pola) {
          const c = Math.cos(pola.a),
            q = Math.sin(pola.a),
            X = x - pola.o[0],
            Z = z - pola.o[1];
          v.push([
            x,
            y,
            z,
            X * c + Z * q,
            (-X * q + Z * c) * pola.m,
            jenis + sd / 64,
            lp,
            pola.a,
            pola.m,
            (e * w) / 2,
            w / 2 - 0.004,
          ]);
        } else v.push([x, y, z, (e * w) / 2, s, jenis + sd / 64, lp, Math.atan2(n[1], n[0]), -1, e * bilas, s]);
      }
      if (i) {
        const o = i * 2;
        f.push([o - 2, o - 1, o], [o - 1, o + 1, o]);
      }
    }
    DT.push({ lp, f, v });
  }
  // ---------- kanstin: satu badan menerus, balok dan sambungan dari shader
  let KT = { p: [], n: [], u: [], k: [], i: [] };
  function kanstin(p, closed, { h = 0.15, w = 0.17, jenis = 0, y = 0, sisi = 0, bl = 0.62, sd = (R() * 60) | 0 } = {}) {
    const P = closed ? [...p, p[0]] : p,
      L = [0];
    (KT.g ||= []).push([P, closed, sisi, h, w, y, jenis]);
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[L.length - 1],
      nb = Math.max(1, Math.round(tot / bl / 2)) * 2,
      q = KT;
    let ls = 0;
    if (closed)
      for (let i = 0; i < p.length; i++) {
        const r = p[(i + 1) % p.length];
        ls += p[i][0] * r[1] - r[0] * p[i][1];
      }
    const sg = sisi || (ls > 0 ? -1 : 1); // sg: arah sisi jalan pada normal kiri
    // penampang: kaki jalan miring, rusuk tumpul, muka atas, rusuk kebun, kaki kebun
    const c = 0.018,
      m = jenis ? 0.006 : 0.024,
      pr = [
        [w / 2 + m, 0, 1, m / h],
        [w / 2 - 0.002, h - c, 1, m / h],
        [w / 2 - c, h, 0.0, 1],
        [-w / 2 + c, h, 0, 1],
        [-w / 2 + 0.002, h - c, -1, 0.02],
        [-w / 2, 0, -1, 0.02],
      ],
      np = pr.length;
    let kel = [0];
    for (let i = 1; i < np; i++) kel.push(kel[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1]));
    const cut = [];
    for (let i = 0; i < P.length; i++) {
      const A = closed && i === 0 ? P[P.length - 2] : P[Math.max(0, i - 1)],
        B = P[i],
        C = closed && i === P.length - 1 ? P[1] : P[Math.min(P.length - 1, i + 1)];
      let t1 = [B[0] - A[0], B[1] - A[1]],
        t2 = [C[0] - B[0], C[1] - B[1]];
      const l1 = Math.hypot(...t1),
        l2 = Math.hypot(...t2);
      t1 = l1 ? t1.map(v => v / l1) : t2.map(v => v / l2);
      t2 = l2 ? t2.map(v => v / l2) : t1;
      const cs = t1[0] * t2[0] + t1[1] * t2[1];
      if (cs < 0.8) {
        const bx = [t1[0] + t2[0], t1[1] + t2[1]],
          lb = Math.hypot(...bx) || 1,
          k = 1 / Math.max(0.45, Math.sqrt((1 + cs) / 2));
        for (const t of [t1, t2])
          cut.push({ q: B, n: [(-bx[1] / lb) * k, (bx[0] / lb) * k], m: [-t[1], t[0]], s: L[i] });
      } else {
        const bx = [t1[0] + t2[0], t1[1] + t2[1]],
          lb = Math.hypot(...bx),
          n = [-bx[1] / lb, bx[0] / lb];
        cut.push({ q: B, n, m: n, s: L[i] });
      }
    }
    cut.forEach((C, i) => {
      const o = q.p.length / 3;
      for (let j = 0; j < np; j++) {
        const [r, yy, nx, ny] = pr[j],
          l = Math.hypot(nx, ny);
        q.p.push(C.q[0] + C.n[0] * r * sg, y + yy, C.q[1] + C.n[1] * r * sg);
        q.n.push((C.m[0] * sg * nx) / l, ny / l, (C.m[1] * sg * nx) / l);
        q.u.push(C.s, kel[j] + sd * 0.37);
        q.k.push((C.s / tot) * nb, r / (w / 2), yy - h, jenis + sd / 64);
      }
      if (i)
        for (let j = 0; j < np - 1; j++) {
          const A = o - np + j,
            B = o + j;
          sg > 0 ? q.i.push(A, B, A + 1, B, B + 1, A + 1) : q.i.push(A, A + 1, B, B, A + 1, B + 1);
        }
    });
    if (!closed)
      for (const [i, C] of [
        [0, cut[0]],
        [1, cut[cut.length - 1]],
      ]) {
        const o = q.p.length / 3,
          t = [C.m[1] * (i ? 1 : -1), -C.m[0] * (i ? 1 : -1)];
        for (const [r, yy] of pr) {
          q.p.push(C.q[0] + C.n[0] * r * sg, y + yy, C.q[1] + C.n[1] * r * sg);
          q.n.push(t[0], 0, t[1]);
          q.u.push(r, yy);
          q.k.push((C.s / tot) * nb - (i ? 0.02 : -0.02), r / (w / 2), yy - h, jenis + sd / 64);
        }
        for (let j = 1; j < np - 1; j++) sg > 0 === !i ? q.i.push(o, o + j, o + j + 1) : q.i.push(o, o + j + 1, o + j);
      }
  }
  // ---------- permukaan (beda tinggi beberapa milimeter + geseran kedalaman supaya lapisan tidak berkedip)
  const TG = [0.007, 0.0065, 0.005, 0.003, 0.002, 0, -0.002];
  const H = 0.1,
    sa = DR[3].a,
    pj = (a, o = [0, 0]) => ({ a, o, m: 1 }),
    barat = iris(left, -99, 5.0),
    selat = iris(left, 5.0, 14.8);
  // batas batako dan aspal di mulut jalan selatan; aspal hanya di jalan selatan dan jalan barat
  const AS = selatan
      ? [
          [15.6, 26.7],
          [13.97, 26.48],
          [11.16, 26.14],
          [8.15, 25.65],
          [6.1, 25.55],
        ]
      : [
          [19.6, 27.6],
          [6.6, 27.6],
        ],
    jauhS = iris(right, selatan ? 26.8 : 27.8, 102.3),
    S2 = selatan
      ? [
          [-8.2, 102.3],
          [-7.35, 98],
          [-5.5, 92.5],
          [-3, 86.5],
          [-0.9, 81.2],
          [0.5, 77.6],
          [1.4, 73.8],
          [2.5, 68.5],
          [4.2, 57],
          [5.95, 47.7],
          [6.9, 42.5],
          [7, 38.9],
          [6.7, 32],
        ]
      : [
          [19.6, 102.3],
          [15.4, 75],
          [10.8, 45],
          [8.1, 34],
          [7.3, 30.4],
        ],
    zg = selatan ? 14.9 : 15.75,
    zs = selatan ? 20.9 : 22.7;
  datar(
    0,
    5,
    [
      [-19.5, -97],
      [46, -97],
      [75, -40],
      [75, -21.4],
      [62, -19.5],
      [54, -19.4],
      [44, -21.5],
      [37, -25.5],
      [32, -25.5],
      [28.5, -22],
      [26, -14],
      [24, -4],
      [22, 9],
      ...(selatan
        ? [
            [19.4, 17],
            [18.2, 23],
          ]
        : [[20.6, 17]]),
      ...AS,
      ...(selatan
        ? [
            [5.6, 22],
            [4.5, 20.9],
            [-19.2, 20.8],
          ]
        : [
            [6.5, 25],
            [5, 22.5],
            [-19.7, 22.6],
          ]),
    ],
    0,
    pj(sa),
  );
  datar(6, 6, [...AS, ...[...S2].reverse(), ...[...jauhS].reverse()], 0, { sd: 1 });
  datar(
    6,
    6,
    selatan
      ? [
          [-78, 14.55],
          [-41.4, 14.72],
          [-33.6, 14.88],
          [-27.88, 14.88],
          [-27.85, zg + 2],
          [-28.05, zs - 2.4],
          [-28.1, zs],
          [-41, zs + 0.2],
          [-78, zs + 0.9],
        ]
      : [
          [-78, zg + 1.2],
          [-41, zg + 0.3],
          [-27.88, zg],
          [-27.85, zg + 2],
          [-28.05, zs - 2.4],
          [-28.1, zs],
          [-41, zs + 0.2],
          [-78, zs + 0.9],
        ],
  );
  if (selatan) {
    datar(6, 6, [
      [-205, 14.55],
      [-78, 14.55],
      [-78, 15],
      [-205, 15],
    ]);
    datar(
      7,
      6,
      [
        [-30, -97],
        [30, -97],
        [30, 30],
        [-30, 30],
      ],
      -0.16,
    );
  } // alas: menutup sela kecil di antara lapisan
  datar(
    7,
    4,
    [
      [-28, zg - 0.1],
      [-19.1, zg - 0.35],
      [-19.1, zs],
      [-28.2, zs + 0.05],
      [-28.05, zs - 2.4],
      [-27.85, zg + 2],
    ],
    0,
    { e: () => [3, 3.6] },
  );
  {
    const g = iris;
    for (const [k, d] of [
      [gt, 0.24],
      [g2, -0.24],
    ])
      garis(
        7,
        3,
        geser(
          k.filter(p => p[0] < -28),
          d,
        ),
        0.26,
        0,
        { sd: 1 },
      );
  }
  {
    const L = (p, i) => datar(1, 4, p, 0, pj(DR[i].a, DR[i].A));
    L([...a(298, 200), DR[4].A, DR[4].B, ...a(1270, 112, 1297, 288), DR[1].B, DR[1].A, ...a(315, 372)], 1);
    L([...a(282, 738), DR[0].A, DR[0].B, ...a(1206, 640, 1235, 862), DR[3].B, DR[3].A, ...a(305, 915)], 3);
    L([...b(238, 1180), DR[6].A, DR[6].B, ...b(1055, 1045, 1165, 1310), DR[5].B, DR[5].A, ...b(245, 1330)], 5);
  }
  datar(7, 3, b(538, 1148, 1000, 1118, 1022, 1250, 556, 1303), 0, pj(DR[6].a));
  // petak: koordinat u sepanjang kanstin, v dari tepi lajur ke kanstin (10 keping), sisa di kaki kanstin = adukan semen
  DR.forEach((d, i) => {
    const P = [d.pt(0, 0), d.pt(d.L, 0), d.pt(d.L, DEPTH), d.pt(0, DEPTH)];
    datar(2, 2, P, 0, {
      a: d.a,
      o: d.pt(0, DEPTH),
      m: -d.s,
      sd: i + 1,
      e: (x, z) => {
        const q = (x - d.A[0]) * d.n[0] + (z - d.A[1]) * d.n[1];
        return [q, DEPTH - q];
      },
    });
    const tot = i === 3 ? 9 : 99;
    for (let k = 1; k <= tot && k * PITCH < d.L - 0.6; k++)
      garis(3, 1, [d.pt(k * PITCH, 0.3), d.pt(k * PITCH, DEPTH)], 0.215, 0, { sd: i * 8 + (k % 8) });
  });
  // nilai z garis pada x tertentu
  const di = (p, x) => {
    for (let i = 1; i < p.length; i++) {
      const A = p[i - 1],
        B = p[i];
      if ((A[0] - x) * (B[0] - x) <= 0 && A[0] !== B[0]) return A[1] + ((B[1] - A[1]) * (x - A[0])) / (B[0] - A[0]);
    }
    return p[0][1];
  };
  // jalur menyeberang: pita lurus yang dipotong tepat di tepi dalam poligon
  const potong = (p, A, B, w) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      n = [-u[1], u[0]],
      M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
      kena = (o, s) => {
        let m = 9;
        for (let i = 0; i < p.length; i++) {
          const C = p[i],
            D = p[(i + 1) % p.length],
            ex = D[0] - C[0],
            ez = D[1] - C[1],
            k = s * (u[0] * ez - u[1] * ex);
          if (Math.abs(k) < 1e-9) continue;
          const cx = C[0] - o[0],
            cz = C[1] - o[1],
            t = (cx * ez - cz * ex) / k,
            q = ((cx * u[1] - cz * u[0]) / (u[0] * ez - u[1] * ex)) * 1;
          if (t > 0 && q >= 0 && q <= 1 && t < m) m = t;
        }
        return [o[0] + u[0] * s * (m - 0.06), o[1] + u[1] * s * (m - 0.06)];
      },
      r = [-1, -0.5, 0, 0.5, 1].map(v => [M[0] + (n[0] * v * w) / 2, M[1] + (n[1] * v * w) / 2]);
    return [...r.map(o => kena(o, 1)), ...r.map(o => kena(o, -1)).reverse()];
  };
  const pulau = { A: 8, B: 5, C: 1, D: 11 };
  for (const k in ROWS) {
    datar(4, 0, smoothR[k], H, { sd: pulau[k] });
    kanstin(smoothR[k], true);
  }
  datar(4, 1, med, H, { sd: 12 });
  datar(8, 0, potong(med, [20.75, -51.62], [17.45, -49.05], 1.05), H + 0.026, { sd: 6 });
  kanstin(med, true);
  kanstin(left, false, { sisi: -1 });
  kanstin(right, false, { sisi: 1 });
  kanstin(gt, false, { sisi: 1 });
  kanstin(g2, false, { sisi: -1 });
  kanstin(tk, false, { sisi: 1 });
  // sisi kanan, penampang dari rekaman: setapak 1,36 m, pelat pucat ,56, selokan terbuka ,25, bibir pucat ,4, lalu tanah sampai pagar hitam
  const sk = q => (selatan ? 1 : 1 - 0.12 * Math.min(1, Math.max(0, (q[1] + 17) / 9))),
    zu = selatan ? 21.6 : 30.6,
    rU = iris(right, -99, zu),
    rS = iris(right, zu, 103),
    sisi = d => [...geser(rU, q => -d * sk(q)), ...(selatan ? geser(UK.talang, 2.045 - d) : [])],
    dekat = p => p.filter(q => q[0] < 38),
    TE = selatan ? smooth(UK.tepi, false) : geser(rS, -2.7),
    PG = [...SL.pagar].reverse().map(p => [p[0] + 0.3, p[1]]);
  datar(8, 0, [...geser(rU, -0.08), ...sisi(1.38).reverse()], 0.12, { sd: 1 });
  datar(
    8,
    0,
    pita(
      right.filter(p => p[0] > 37),
      -1.3,
      -2.25,
    ),
    0.12,
    { sd: 1 },
  );
  datar(7, 0, [...geser(rS, -0.08), ...[...TE].reverse()], 0.12, { e: () => [2.4, 1.2] });
  datar(7, 0, [...dekat(sisi(1.36)), ...dekat(sisi(1.92)).reverse()], 0.128, { sd: 2 });
  garis(13, 0, dekat(sisi(2.045)), 0.3, 0.05);
  kanstin(sisi(2.37), false, { jenis: 1, h: 0.17, w: 0.4, bl: 1.2, sisi: 1 });
  datar(4, 0, [...iris(sisi(2.5), -13.4, 99), ...TE.slice(selatan ? 6 : 0), ...PG.filter(p => p[1] > -14.5)], 0.11, {
    sd: 6,
  });
  datar(
    5,
    0,
    [...sisi(2.5).filter(p => p[1] < -12.4 || p[0] > 38), [27.9, -12.7], [36.9, -14.4], [59.5, -19.2], [63, -19.9]],
    0.11,
    { sd: 4 },
  );
  if (selatan) {
    garis(
      7,
      0,
      [
        [17.72, 21.6],
        [18.95, 21.95],
      ],
      0.12,
      0.127,
      { sd: 2 },
    );
    const k = [
      [15.46, 30.5],
      [16.55, 30.2],
      [17.3, 30.35],
      [17.35, 31.7],
      [16.45, 32.3],
      [15.35, 31.85],
    ];
    kanstin(k, true, { jenis: 1, h: 0.2, w: 0.32, bl: 1.2 });
    datar(13, 0, k, 0.135);
  }
  // kebun pos jaga di selatan: setapak batako, bidang tanam berbingkai beton pucat, pelat beton di mulut gerbang, tembok putih rendah
  {
    const o = selatan
        ? [
            [-19.35, 22.12],
            [2.9, 22],
            [4.1, 22.5],
            [4.8, 23.5],
            [4.95, 25.5],
            [5.2, 26.8],
            [5.5, 30.1],
          ]
        : [...a(60, 1540, 820, 1530, 890, 1560, 905, 1700, 910, 1790)],
      zb = selatan ? 30.1 : 31.1,
      zl = zs + 4.2,
      k = g2.filter(p => p[1] < (selatan ? 39 : 38)),
      ujung = k[k.length - 1];
    datar(
      8,
      0,
      [
        [-19.45, di(k, -19.45)],
        ...k.filter(p => p[0] > -19.45),
        ...(selatan
          ? [
              [6.5, 38.8],
              [6.3, 31.2],
            ]
          : [
              [8.3, 37.9],
              [7.75, 34],
              [6.9, 32],
            ]),
        ...[...o].reverse(),
      ],
      0.11,
      { sd: 2 },
    );
    datar(
      7,
      0,
      [
        [-29.5, di(k, -29.5)],
        [-19.38, di(k, -19.38)],
        [-19.38, zl],
        [-29.5, zl + 0.3],
      ],
      0.11,
      { e: () => [0.8, 9] },
    );
    datar(
      8,
      0,
      [
        [-78, di(k, -77.9)],
        [-29.5, di(k, -29.5)],
        [-29.5, di(k, -29.5) + 1.3],
        [-78, di(k, -77.9) + 1.3],
      ],
      0.11,
      { sd: 2 },
    );
    datar(4, 0, [...o, [o[0][0], zb]], 0.12, { sd: 6 });
    kanstin([...o, [o[0][0], zb]], true, { jenis: 1, h: 0.15, w: 0.11, bl: 1.2 });
    kanstin(
      selatan
        ? [
            [6.25, 30.95],
            [-6, 30.2],
          ]
        : [
            [7.6, 32.2],
            [-5.9, 31.25],
          ],
      false,
      { jenis: 1, h: 0.55, w: 0.22, bl: 2.4, sisi: 1 },
    );
  }
  datar(4, 0, [...tk, [56, -33], [52, -42], [40, -52], [26, -58]], H, { sd: 11 });
  garis(
    13,
    0,
    geser(
      tk.filter(p => p[0] > 39.5 && p[0] < 50),
      -1.05,
    ),
    0.42,
    0.11,
  );
  for (const o of [-0.78, -1.32])
    kanstin(
      geser(
        tk.filter(p => p[0] > 39.5 && p[0] < 50),
        o,
      ),
      false,
      { jenis: 1, h: 0.17, w: 0.12, bl: 1.2, sisi: 1 },
    );
  garis(
    7,
    2,
    [
      [39.95, -31.5],
      [37.95, -27.3],
    ],
    0.24,
    0,
  );
  // sisi asrama: pelat, selokan hitam, tanaman, tembok rendah, setapak, talang, halaman
  datar(7, 0, pita(barat, 0.08, 0.28), 0.13, { sd: 1 });
  garis(13, 0, geser(barat, 0.5), 0.46, 0.05);
  datar(4, 0, pita(barat, 0.72, 1.55), H, { sd: 27 });
  kanstin(geser(barat, 1.68), false, { jenis: 1, h: 0.42, w: 0.32, bl: 2.4, sisi: -1 });
  datar(4, 0, pita(barat, 1.84, 2.6), H, { sd: 29 });
  kanstin(geser(barat, 2.62), false, { jenis: 1, h: 0.15, w: 0.11, bl: 1.2, sisi: -1 });
  datar(8, 0, pita(barat, 2.66, 4.4), 0.06, { sd: 3 });
  kanstin(geser(barat, 4.44), false, { jenis: 1, h: 0.15, w: 0.11, bl: 1.2, sisi: -1 });
  datar(4, 0, pita(barat, 4.48, 5.24), 0.05, { sd: 26 });
  kanstin(geser(barat, 5.3), false, { jenis: 1, h: 0.18, w: 0.14, bl: 1.2, sisi: -1 });
  datar(7, 0, pita(selat, 0.08, 4.5), 0.13, { e: () => [2.4, 2.4] });
  datar(5, 1, [...geser(barat, 5.3), [-23.4, 5], [-23.4, 12], [-120, 11.6], [-120, -97], [-22.6, -97]], 0.04, {
    sd: 16,
  });
  // lantai hijau di tepi jalan barat dan gang antar asrama; tepinya berhenti di kanstin
  const tg = (x, t) => (selatan ? di(gt, x) - 0.05 : zg + t);
  datar(
    10,
    0,
    [
      [-57.1, 10.4],
      [-24.6, 11.1],
      [-24.2, zg - 0.05],
      ...[...gt].filter(p => p[0] < -24.2 && p[0] > -57).reverse(),
      [-57.1, tg(-57.1, 0.3)],
    ],
    0.1,
  );
  datar(
    10,
    0,
    [
      [-71, 10.2],
      [-60, 10.4],
      [-60, tg(-60, 0.4)],
      [-71, tg(-71, 0.75)],
    ],
    0.1,
  );
  datar(
    8,
    0,
    [
      [-60, tg(-60, 0.45)],
      [-57.2, tg(-57.2, 0.35)],
      [-57.1, 10.4],
      [-60, 10.4],
    ],
    0.1,
    { sd: 4 },
  );
  datar(
    7,
    0,
    [
      [-24.25, 13.6],
      [left[left.length - 1][0] - 0.02, 13.6],
      [-19.42, zg - 0.6],
      [-19.5, zg - 0.3],
      [-24.25, zg - 0.06],
    ],
    0.13,
    { e: () => [2.4, 2.4] },
  );
  // halaman upacara dan parkiran kecil di baratnya: lihat plaza.js
  // garis putih dan panah kuning yang sudah aus; batako di bawahnya tetap terlihat
  [
    a(298, 200, 315, 372),
    a(282, 738, 305, 915),
    a(487, 1278, 506, 1486),
    a(1270, 112, 1297, 288),
    a(1206, 640, 1235, 862),
    b(1310, 1090, 1445, 1372),
    b(890, 692, 1075, 680),
  ].forEach(l => garis(11, 0, l, 0.11, 0, { pola: pj(sa), sd: 1 }));
  const panah = (x, z, r, lj, rupa = 0) => {
    const c = Math.cos(r),
      s = Math.sin(r),
      f = p => p.map(([p, q]) => [x + p * c - q * s, z + p * s + q * c]),
      o = { ...pj(DR[lj].a, DR[lj].A), e: () => [0, 1], sd: rupa ? 1 : 0 };
    if (!rupa) {
      datar(
        12,
        0,
        f([
          [-0.1, -0.14],
          [0.6, -0.14],
          [0.6, 0.14],
          [-0.1, 0.14],
        ]),
        0,
        o,
      );
      datar(
        12,
        0,
        f([
          [-0.58, 0],
          [-0.1, -0.28],
          [-0.1, 0.28],
        ]),
        0,
        o,
      );
    } else {
      datar(
        12,
        0,
        f([
          [-0.2, -0.13],
          [1.5, -0.13],
          [1.5, 0.13],
          [-0.2, 0.13],
        ]),
        0,
        o,
      );
      datar(
        12,
        0,
        f([
          [-0.75, 0],
          [-0.2, -0.34],
          [-0.2, 0.34],
        ]),
        0,
        o,
      );
      if (rupa > 1) {
        datar(
          12,
          0,
          f([
            [0.45, 0.13],
            [0.75, 0.13],
            [0.35, 0.85],
            [0.1, 0.72],
          ]),
          0,
          o,
        );
        datar(
          12,
          0,
          f([
            [-0.12, 0.62],
            [0.56, 0.98],
            [-0.02, 1.3],
          ]),
          0,
          o,
        );
      }
    }
  };
  panah(3.3, -16.4, 0, 1);
  panah(0.8, 0.3, 0, 3);
  panah(19.2, -1.2, 1.35, 3, 2);
  panah(21.8, -15.4, 1.75, 3, 2);
  panah(-16.1, -14.4, -1.5, 3, 2);
  panah(14.6, 16.2, 2.6, 3, 1);
  panah(3.6, 17.7, 0.05, 3, 1);
  panah(24.1, -26.4, 2.0, 3, 2);
  panah(53.4, -25.3, -0.25, 3, 1);
  panah(-16.4, -37, -1.55, 3, 1);
  // pelat gelap di halaman asrama
  const kotak = (x, z, w, h, r) => {
    const c = Math.cos(r),
      s = Math.sin(r);
    return [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ].map(([p, q]) => [x + (p * c - q * s) / 2, z + (p * s + q * c) / 2]);
  };
  datar(8, 0, kotak(-26.6, -18.7, 1.3, 5.7, 0.05), 0.075, { sd: 5 });
  if (selatan) {
    tanahAsrama({ datar, garis, kanstin });
    tanahLingkar({ datar, kanstin });
  }
  // ---------- lampu galvanis: tapak beton, pelat baut, tiang segi delapan, lengan melengkung
  const LM = { p: [], n: [], u: [], c: [], i: [] },
    m4 = new T.Matrix4(),
    tr = (x, y, z, r = 0) => new T.Matrix4().makeRotationY(r).setPosition(x, y, z);
  function tambah(g, mx, c, uv = 1, rata) {
    if (rata) {
      g = g.toNonIndexed();
      g.computeVertexNormals();
    }
    g.applyMatrix4(mx);
    const q = LM,
      o = q.p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      q.p.push(P.getX(i), P.getY(i), P.getZ(i));
      q.n.push(N.getX(i), N.getY(i), N.getZ(i));
      q.u.push(U.getX(i) * (uv[0] || uv), U.getY(i) * (uv[1] || uv * 4));
      q.c.push(...c);
    }
    if (g.index) for (const i of g.index.array) q.i.push(o + i);
    else for (let i = 0; i < P.count; i++) q.i.push(o + i);
  }
  function tapak(x, z, w, h, r, y0 = 0) {
    const c = 0.022,
      q = KT,
      cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, y, b) => [x + a * cs + b * sn, y0 + y, z - a * sn + b * cs],
      F = (v, n, uv, ht) => {
        const o = q.p.length / 3;
        v.forEach((k, i) => {
          const P = f(...k);
          q.p.push(...P);
          q.n.push(n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs);
          q.u.push(...uv[i]);
          q.k.push(0.5, 1 - ht[i][0] / 0.085, ht[i][1], 1 + 7 / 64);
        });
        q.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      },
      s = w / 2,
      t = s - c;
    F(
      [
        [-t, h, t],
        [t, h, t],
        [t, h, -t],
        [-t, h, -t],
      ],
      [0, 1, 0],
      [
        [0, 0],
        [w, 0],
        [w, w],
        [0, w],
      ],
      [
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ],
    );
    for (const [nx, nz] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const p = (a, y, b) => [a * nz + b * nx, y, -a * nx + b * nz];
      F(
        [p(-s, 0, s), p(s, 0, s), p(s, h - c, s), p(-s, h - c, s)],
        [nx, 0, nz],
        [
          [0, 0],
          [w, 0],
          [w, h],
          [0, h],
        ],
        [
          [0, -h],
          [0, -h],
          [0, -c],
          [0, -c],
        ],
      );
      F(
        [p(-s, h - c, s), p(s, h - c, s), p(t, h, t), p(-t, h, t)],
        [nx * 0.7, 0.7, nz * 0.7],
        [
          [0, h],
          [w, h],
          [w - c, h + c],
          [c, h + c],
        ],
        [
          [0, -c],
          [0, -c],
          [0, 0],
          [0, 0],
        ],
      );
    }
  }
  const ABU = [0.47, 0.485, 0.48],
    GELAP = [0.5, 0.51, 0.5],
    PUTIH = [0.66, 0.67, 0.66],
    KARAT = [0.105, 0.066, 0.045],
    lengan = (titik, rr) => new T.TubeGeometry(new T.CatmullRomCurve3(titik.map(v => new T.Vector3(...v))), 9, rr, 6);
  const TAMBAHAN = [
    [[29.5, -19.3], [2.5]],
    [[40.2, -23.2], [1.5]],
    [[43, -28.9], [-1.9]],
    [[8.2, -74], [1.2]],
    [
      [-1.6, -83.9],
      [-Math.PI / 2 + 0.1, Math.PI / 2 + 0.1],
    ],
    [
      [-11.7, -83],
      [-Math.PI / 2 + 0.1, Math.PI / 2 + 0.1],
    ],
    [[15.8, -83.2], [0]],
  ]; // tiang di rumput segitiga, sisi menara, dan parkiran barat
  [...LAMPS(), ...TAMBAHAN].forEach(([[x, z], arms], i) => {
    const r0 = 0.1 + ((i % 3) - 1) * 0.05,
      hb = 0.385,
      atas = arms.length > 1 ? 8.2 : 7;
    tapak(x, z, 0.5, hb, r0);
    tambah(new T.BoxGeometry(0.36, 0.022, 0.36), tr(x, hb + 0.011, z, r0), [0.4, 0.41, 0.42]);
    for (let k = 0; k < 4; k++) {
      const g = new T.BufferGeometry();
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0.08, 0, 0, 0.172, 0, 0, 0.08, 0.17, 0, 0.08, 0, 0, 0.08, 0.17, 0, 0.172, 0, 0],
          3,
        ),
      );
      g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0.1, 0, 0, 0.2, 0, 0, 0, 0.2, 0.1, 0], 2));
      g.computeVertexNormals();
      tambah(g, tr(x, hb + 0.022, z, r0 + (k * Math.PI) / 2), [0.42, 0.43, 0.44]);
      const a = r0 + Math.PI / 4 + (k * Math.PI) / 2;
      tambah(
        new T.CylinderGeometry(0.012, 0.012, 0.05, 5),
        tr(x + Math.cos(a) * 0.195, hb + 0.045, z + Math.sin(a) * 0.195),
        KARAT,
      );
      tambah(
        new T.CylinderGeometry(0.024, 0.024, 0.02, 6),
        tr(x + Math.cos(a) * 0.195, hb + 0.034, z + Math.sin(a) * 0.195),
        KARAT,
      );
    }
    tambah(
      new T.CylinderGeometry(0.056, 0.094, atas - hb, 8, 1, true),
      tr(x, (atas + hb) / 2 + 0.01, z, r0),
      ABU,
      [1, 17],
      true,
    );
    if (arms.length > 1) {
      const utara = i < 6 ? 1 : 0; // baris B dan C: lampu sorot ke utara; baris A dan D: ke selatan
      const rs = arms[utara],
        rr = arms[1 - utara];
      tambah(
        lengan(
          [
            [0, 8.1, 0],
            [0.1, 8.8, 0],
            [0.36, 9.6, 0],
            [0.8, 10.2, 0],
            [1.12, 10.42, 0],
          ],
          0.036,
        ),
        tr(x, 0, z, rs),
        ABU,
      );
      tambah(
        new T.BoxGeometry(0.44, 0.07, 0.38),
        new T.Matrix4()
          .makeRotationZ(-0.16)
          .premultiply(tr(0, 10.47, 0))
          .premultiply(tr(x, 0, z, rs))
          .multiply(tr(1.28, 0.2, 0)),
        GELAP,
      );
      tambah(
        lengan(
          [
            [0, 8.0, 0],
            [0.12, 8.6, 0],
            [0.42, 9.05, 0],
            [0.85, 9.27, 0],
            [1.1, 9.3, 0],
          ],
          0.03,
        ),
        tr(x, 0, z, rr),
        ABU,
      );
      const h = new T.CylinderGeometry(0.1, 0.13, 0.055, 8);
      h.scale(2.5, 1, 1);
      h.translate(1.36, 9.31, 0);
      tambah(h, tr(x, 0, z, rr), PUTIH);
    } else {
      tambah(
        lengan(
          [
            [0, 6.95, 0],
            [0.1, 7.6, 0],
            [0.42, 8.2, 0],
            [1.0, 8.55, 0],
            [1.62, 8.62, 0],
          ],
          0.036,
        ),
        tr(x, 0, z, arms[0]),
        ABU,
      );
      const h = new T.CylinderGeometry(0.1, 0.135, 0.065, 8);
      h.scale(2.7, 1, 1);
      h.translate(1.95, 8.62, 0);
      tambah(h, tr(x, 0, z, arms[0]), PUTIH);
    }
  });
  tambah(new T.CylinderGeometry(0.035, 0.055, 10, 10, 1, true), tr(-9.7, 5.2, -59.2), [0.6, 0.6, 0.6]);
  tambah(new T.SphereGeometry(0.07, 8, 6), tr(-9.7, 10.24, -59.2), [0.62, 0.5, 0.2]);
  {
    const g = new T.CylinderGeometry(0.42, 0.5, 0.3, 20),
      q = KT,
      o = q.p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      q.p.push(P.getX(i) - 9.7, P.getY(i) + 0.27, P.getZ(i) - 59.2);
      q.n.push(N.getX(i), N.getY(i), N.getZ(i));
      q.u.push(U.getX(i) * 2, U.getY(i) * 0.4);
      q.k.push(0.5, 0.2, P.getY(i) - 0.15, 1 + 9 / 64);
    }
    for (const i of g.index.array) q.i.push(o + i);
  }
  {
    const f = new T.PlaneGeometry(1.8, 1.2, 18, 10);
    f.translate(0.9, 0, 0);
    const P = f.attributes.position,
      c = [];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i);
      {
        const u = x / 1.8,
          v = y / 1.2 + 0.5,
          k = Math.pow(u, 0.7);
        P.setXYZ(
          i,
          0.02 + k * (0.34 + 0.44 * v) + 0.05 * Math.sin(u * 9 + v * 3) * u,
          0.6 - (1 - v) * 1.8 * (1 - 0.18 * u) - 2.25 * u * (1 - 0.12 * v),
          Math.sin(u * 11 + v * 4.2) * 0.15 * Math.min(1, u * 3),
        );
      }
      /* kain 1,8 x 2,7 m tanpa angin: jatuh berlipat di sisi tiang, ujungnya kira-kira 4 m di bawah pucuk seperti di rekaman */ c.push(
        ...(y > 0 ? [0.62, 0.02, 0.03] : [0.8, 0.8, 0.78]),
      );
    }
    f.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    f.computeVertexNormals();
    const m = new T.Mesh(f, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 }));
    m.position.set(-9.65, 9.4, -59.2);
    m.castShadow = true;
    m.name = 'bendera';
    G.add(m);
  }
  if (max >= 1024) {
    // pagar kawat las asrama di atas dinding talang: tiang tiap 2,4 m, jeruji tegak rapat, empat batang mendatar bertekuk
    const [c, g] = cv(512, 256);
    g.fillStyle = 'rgba(205,208,204,.0)';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(206,209,205,.62)';
    for (let i = 0; i < 24; i++) g.fillRect(i * 21.33 + 8, 14, 2.2, 242);
    g.fillStyle = 'rgba(214,217,213,.95)';
    for (const y of [22, 30, 96, 104, 170, 178, 236, 244]) g.fillRect(0, y, 512, 2.6);
    g.fillStyle = '#c9ccc8';
    g.fillRect(0, 0, 6, 256);
    g.fillRect(506, 0, 6, 256);
    const t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    const p = geser(barat, 1.68),
      P = [],
      U = [],
      I = [];
    let s = 0;
    p.forEach((q, i) => {
      if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      P.push(q[0], 0.4, q[1], q[0], 1.92, q[1]);
      U.push(s / 2.4, 0, s / 2.4, 1);
      if (i) {
        const o = i * 2;
        I.push(o - 2, o - 1, o, o - 1, o + 1, o);
      }
    });
    const f = new T.BufferGeometry();
    f.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    f.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    f.setIndex(I);
    f.computeVertexNormals();
    const m = new T.Mesh(
      f,
      new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, roughness: 0.6 }),
    );
    m.name = 'kawatasrama';
    m.receiveShadow = true;
    G.add(m);
  }
  // ---------- galvanis: bercak kristal seng
  const galv = (() => {
    const w = 256,
      h = 256,
      [c, g] = cv(w, h),
      im = g.createImageData(w, h),
      q = (sd, r) => baku(kabur(kabur(acak(w * h, sd), w, h, r), w, h, r)),
      a1 = q(8, 2),
      a2 = q(21, 3),
      a3 = q(5, 1),
      a4 = q(33, 14),
      r = rng(19),
      S = Array.from({ length: 230 }, () => {
        const k = r();
        return [r() * w, r() * h, k < 0.3 ? 0.1 + r() * 0.1 : k < 0.42 ? -0.07 - r() * 0.05 : (r() - 0.5) * 0.035];
      });
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i++) {
        const X = x + a1[i] * 2.6,
          Y = y + a2[i] * 3.2;
        let b = 1e9,
          v = 0;
        for (const s of S) {
          let dx = Math.abs(X - s[0]),
            dy = Math.abs(Y - s[1]);
          if (dx > w / 2) dx = w - dx;
          if (dy > h / 2) dy = h - dy;
          const d = dx * dx + dy * dy * 0.8;
          if (d < b) {
            b = d;
            v = s[2];
          }
        }
        v = 186 * (1 + v * 0.24 * (1 + 0.35 * a4[i]) + 0.04 * a4[i] + 0.022 * a3[i]);
        im.data[i * 4] = v * 0.97;
        im.data[i * 4 + 1] = v;
        im.data[i * 4 + 2] = v * 1.015;
        im.data[i * 4 + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  })();
  // ---------- bahan dan mesh
  const uni = {
      tS: FB.tS,
      tM: { value: tM },
      uM: { value: new T.Vector4(X0, Z0, SX, SZ) },
      uG: { value: new T.Vector2(Math.floor(21.75 / 0.35), 3) },
    },
    F32 = (a, n) => new T.Float32BufferAttribute(a, n);
  const BL = pasang(
      new T.MeshStandardMaterial({ roughness: 1, metalness: 0, side: T.DoubleSide }),
      VERT_DEK,
      VERT_ISI,
      FRAG_DEK,
      FRAG_ISI,
      '#include <normal_fragment_maps>\nnormal=normalize(normal-vTg*nr.x-vBt*nr.y);',
      uni,
      'tultlahan16',
      max < 1024,
    ),
    BK = pasang(
      new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
      KV_DEK,
      KV_ISI,
      KF_DEK,
      KF_ISI,
      NORMAL_KANSTIN,
      uni,
      'tultkanstin3',
    );
  G.userData.hemat = ya => {
    ya ||= max < 1024;
    if (ya === !!BL.defines.HEMAT) return;
    if (ya) BL.defines.HEMAT = 1;
    else delete BL.defines.HEMAT;
    BL.needsUpdate = true;
  }; // hitungan yang lebih sedikit, dipakai kalau mutunya turun ke ringan
  BL.onBeforeRender = () => {
    BL.onBeforeRender = () => {};
    setTimeout(FB.susulkan, 2500);
  }; // foto ukuran penuh menyusul sesudah gambar pertama
  const susun = H => {
    {
      DT.sort((p, q) => p.lp - q.lp);
      const pos = [],
        nor = [],
        s = [],
        t = [],
        ix = [];
      for (const d of DT) {
        const o = pos.length / 3;
        for (const v of d.v) {
          pos.push(v[0], v[1] || TG[d.lp], v[2]);
          nor.push(v[11] || 0, v[12] || 1, v[13] || 0);
          s.push(v[3], v[4], v[5], v[6]);
          t.push(v[7], v[8], v[9], v[10]);
        }
        for (const f of d.f) ix.push(o + f[0], o + f[1], o + f[2]);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', F32(pos, 3));
      g.setAttribute('normal', F32(nor, 3));
      g.setAttribute('aS', F32(s, 4));
      g.setAttribute('aT', F32(t, 4));
      g.setIndex(ix);
      const m = new T.Mesh(g, BL);
      m.name = 'lahan';
      m.receiveShadow = true;
      m.renderOrder = 1; // digambar sesudah benda lain: hitungannya paling banyak, dan yang tertutup mobil, tanaman, atau gedung jadi dilewati
      m.userData.tex = [tM];
      H.add(m);
    }
    if (KT.i.length) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', F32(KT.p, 3));
      g.setAttribute('normal', F32(KT.n, 3));
      g.setAttribute('uv', F32(KT.u, 2));
      g.setAttribute('aK', F32(KT.k, 4));
      g.setIndex(KT.i);
      const m = new T.Mesh(g, BK);
      m.name = 'kanstin';
      m.castShadow = m.receiveShadow = true;
      H.add(m);
      if (max >= 1024 && KT.g) {
        const q = gulmaTepi(T, KT.g, H === G ? 0 : 1);
        if (q) H.add(q);
      }
    }
    return H;
  };
  susun(G);
  // ---------- tanah, jerami, dan rumput liar yang tumpah dari pulau ke kaki kanstin: tidak rata, terputus-putus (tidak di Ringan)
  if (max >= 1024) {
    const Rg = rng(4711),
      liar = [];
    DT = [];
    KT = { p: [], n: [], u: [], k: [], i: [] };
    const tumpah = (p, closed, sisi, rapat, batas = () => true) => {
      const P = closed ? [...p, p[0]] : p,
        L = [0];
      for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      let ls = 0;
      if (closed)
        for (let i = 0; i < p.length; i++) {
          const r = p[(i + 1) % p.length];
          ls += p[i][0] * r[1] - r[0] * p[i][1];
        }
      const sg = sisi || (ls > 0 ? -1 : 1),
        tot = L[L.length - 1];
      let k = 1;
      const di = s => {
        while (k < L.length - 1 && L[k] < s) k++;
        while (k > 1 && L[k - 1] > s) k--;
        const t = (s - L[k - 1]) / (L[k] - L[k - 1] || 1),
          A = P[k - 1],
          B = P[k],
          l = L[k] - L[k - 1] || 1;
        return [
          A[0] + (B[0] - A[0]) * t,
          A[1] + (B[1] - A[1]) * t,
          (-(B[1] - A[1]) / l) * sg,
          ((B[0] - A[0]) / l) * sg,
        ];
      };
      for (let s = Rg() * 3; s < tot - 0.6;) {
        const pj = 0.5 + 3.6 * Rg() * Rg(),
          n = Math.max(4, Math.round(pj / 0.13)),
          lb = 0.05 + 0.24 * Rg() * Rg(),
          tg = 0.01 + 0.026 * Rg();
        if (Rg() < rapat && s + pj < tot && batas(di(s + pj / 2))) {
          const v = [],
            f = [];
          for (let i = 0; i <= n; i++) {
            const t = i / n,
              a = Math.sqrt(Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + 1e-4),
              [x, z, nx, nz] = di(s + pj * t),
              w = 0.012 + lb * a * (0.45 + 0.95 * Rg()),
              h = 0.004 + tg * a * (0.6 + 0.7 * Rg());
            for (const [d, y, ny] of [
              [0.08, h, 0.35],
              [0.092 + w * 0.42, h * 0.55, 0.22],
              [0.095 + w, 0.0045, 0.12],
            ]) {
              const X = x + nx * d,
                Z = z + nz * d,
                q = Math.hypot(ny, 1);
              v.push([
                X,
                y,
                Z,
                X,
                Z,
                4 + (((i >> 2) % 3) + 2) / 64,
                0,
                0,
                1,
                0,
                0,
                (nx * ny) / q,
                1 / q,
                (nz * ny) / q,
              ]);
            }
            if (i) {
              const o = i * 3;
              f.push([o - 3, o - 2, o], [o - 2, o + 1, o], [o - 2, o - 1, o + 1], [o - 1, o + 2, o + 1]);
            }
            if (Rg() < 0.16)
              liar.push([
                x + nx * (0.09 + w * 0.4 * Rg()),
                z + nz * (0.09 + w * 0.4 * Rg()),
                0.05 + 0.13 * Rg() * Rg(),
                Rg(),
              ]);
          }
          DT.push({ lp: 0, f, v });
        } else if (Rg() < 0.5)
          for (let i = 0; i < 3; i++) {
            const [x, z, nx, nz] = di(s + Rg() * Math.min(pj, tot - s - 0.1));
            liar.push([x + nx * 0.1, z + nz * 0.1, 0.04 + 0.08 * Rg(), Rg()]);
          }
        s += pj * (0.8 + 0.7 * Rg());
      }
    };
    for (const k in smoothR) tumpah(smoothR[k], true, 0, 0.62);
    tumpah(med, true, 0, 0.6);
    tumpah(left, false, -1, 0.55);
    tumpah(iris(right, -60, 102), false, 1, 0.5);
    tumpah(tk, false, 1, 0.4);
    tumpah(
      gt.filter(p => p[0] > -60),
      false,
      1,
      0.45,
    );
    tumpah(
      g2.filter(p => p[0] > -60 && p[1] < 38),
      false,
      -1,
      0.45,
    );
    if (selatan)
      garis(
        7,
        0,
        [
          [2.78, 66.9],
          [6.98, 67.75],
        ],
        0.15,
        0,
        { sd: 4, bilas: 0 },
      ); // garis putih melintang di jalan selatan, dekat ujung lapangan beton
    susun(G);
    if (liar.length)
      G.add(
        rumpunLiar(
          T,
          liar.map(([x, z, h, q]) => ({
            x,
            z,
            y: 0,
            h,
            r: q * 6.28,
            c: q < 0.45 ? [0.105, 0.118, 0.04] : q < 0.75 ? [0.15, 0.138, 0.06] : [0.23, 0.185, 0.1],
          })),
          { helai: 9, lebar: 0.055, benih: 3, nama: 'gulma' },
        ),
      );
  }
  // lantai daerah lain: bahan yang sama, jaring sendiri. isi({datar,garis,kanstin,smooth,jeda}) boleh dicicil; dipanggil satu per satu
  G.userData.lantai = async (isi, jeda = () => {}) => {
    const a = DT,
      b = KT;
    DT = [];
    KT = { p: [], n: [], u: [], k: [], i: [] };
    try {
      await isi({ datar, garis, kanstin, smooth, jeda });
      await jeda();
      return susun(new T.Group());
    } finally {
      DT = a;
      KT = b;
    }
  };
  {
    const g = new T.BufferGeometry();
    g.setAttribute('position', F32(LM.p, 3));
    g.setAttribute('normal', F32(LM.n, 3));
    g.setAttribute('uv', F32(LM.u, 2));
    g.setAttribute('color', F32(LM.c, 3));
    g.setIndex(LM.i);
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        map: galv,
        vertexColors: true,
        metalness: 0.35,
        roughness: 0.6,
        side: T.DoubleSide,
      }),
    );
    m.name = 'lampu';
    m.castShadow = m.receiveShadow = true;
    G.add(m);
  }
  return G;
}
export const LAMPS = () => {
  const D = -Math.PI / 2 + 0.1,
    U = Math.PI / 2 + 0.1;
  return [
    [
      [-7.2, -7.4],
      [D, U],
    ],
    [
      [2.3, -8.5],
      [D, U],
    ],
    [
      [11.7, -9.6],
      [D, U],
    ],
    [
      [-7.1, 9.75],
      [D, U],
    ],
    [
      [1.85, 8.75],
      [D, U],
    ],
    [
      [9.9, 7.9],
      [D, U],
    ],
    [a(1197, 968)[0], [0]],
    [[17.8, -9.3], [0]],
    [a(275, 560)[0], [Math.PI]],
    [a(275, 1066)[0], [Math.PI]],
    [b(424, 1028)[0], [D, U]],
    [b(650, 998)[0], [D, U]],
    [b(900, 975)[0], [D, U]],
    [b(430, 1450)[0], [D, U]],
    [b(705, 1422)[0], [D, U]],
    [b(985, 1392)[0], [D, U]],
    [b(255, 1035)[0], [Math.PI]],
    [b(248, 1470)[0], [Math.PI]],
    [b(1140, 1330)[0], [0]],
    [b(1035, 985)[0], [0]],
    [b(1285, 1060)[0], [-0.6]],
    [b(1165, 890)[0], [2.6]],
  ];
};
