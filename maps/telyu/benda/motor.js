// Motor matik parkir. Satu bentuk digambar berulang; bentuk jauhnya diturunkan otomatis oleh tampilan/jarak/.
// Badannya disusun dari penampang lonjong berurutan, dan sengaja tanpa merek dan pelat nomor.
function bentuk(T) {
  const p = [],
    n = [],
    c = [],
    ix = [],
    CAT = [1, 1, 1],
    HITAM = [0.034, 0.034, 0.035],
    KULIT = [0.03, 0.029, 0.028],
    ABU = [0.16, 0.165, 0.17],
    KROM = [0.52, 0.53, 0.54],
    MERAH = [0.55, 0.02, 0.015],
    LAMPU = [0.62, 0.64, 0.63],
    SEIN = [0.75, 0.25, 0.03];
  const titik = (v, m, w) => {
      p.push(...v);
      n.push(...m);
      c.push(...w);
      return p.length / 3 - 1;
    },
    sat = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(q => q / l);
    };
  // penampang: [z, y, setengah lebar, setengah tinggi, lancip atas]; superelips supaya sisinya agak datar
  const badan = (R, w, { s = 12, pangkat = 2.6 } = {}) => {
    const A = R.map(([z, y, a, b, l = 1], i) => {
      const q = R[Math.max(0, i - 1)],
        r = R[Math.min(R.length - 1, i + 1)],
        dz = r[0] - q[0] || 0.01,
        da = (r[2] - q[2]) / dz,
        db = (r[3] - q[3]) / dz,
        dy = (r[1] - q[1]) / dz;
      return Array.from({ length: s }, (_, k) => {
        const t = (k / s) * 2 * Math.PI,
          C = Math.cos(t),
          S = Math.sin(t),
          e = 2 / pangkat,
          X = Math.sign(C) * Math.abs(C) ** e,
          Y = Math.sign(S) * Math.abs(S) ** e,
          m = Y > 0 ? 1 + (l - 1) * Y : 1,
          N = sat([(Math.sign(C) * Math.abs(C) ** (2 - e)) / a, (Math.sign(S) * Math.abs(S) ** (2 - e)) / b, 0]);
        return titik([X * a * m, y + Y * b, z], sat([N[0], N[1], -(N[0] * da * X + N[1] * (db * Y + dy))]), w);
      });
    });
    for (let i = 0; i < A.length - 1; i++)
      for (let k = 0; k < s; k++) {
        const m = (k + 1) % s;
        ix.push(A[i][k], A[i][m], A[i + 1][m], A[i][k], A[i + 1][m], A[i + 1][k]);
      }
    for (const [i, d] of [
      [0, -1],
      [A.length - 1, 1],
    ]) {
      const [z, y, a, b, l = 1] = R[i],
        o = titik([0, y, z], [0, 0, d], w),
        K = A[i].map(j => titik([p[j * 3], p[j * 3 + 1], p[j * 3 + 2]], [0, 0, d], w));
      K.forEach((j, k) => (d > 0 ? ix.push(o, j, K[(k + 1) % s]) : ix.push(o, K[(k + 1) % s], j)));
    }
  };
  const pipa = (a, b, r, w, s = 6) => {
    const d = sat(b.map((v, i) => v - a[i])),
      u = sat(Math.abs(d[1]) < 0.9 ? [-d[2], 0, d[0]] : [1, 0, 0]),
      v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]],
      L = [a, b].map(q =>
        Array.from({ length: s }, (_, k) => {
          const t = (k / s) * 2 * Math.PI,
            m = u.map((x, i) => x * Math.cos(t) + v[i] * Math.sin(t));
          return titik(
            q.map((x, i) => x + m[i] * r),
            m,
            w,
          );
        }),
      );
    for (let k = 0; k < s; k++) {
      const m = (k + 1) % s;
      ix.push(L[0][k], L[0][m], L[1][m], L[0][k], L[1][m], L[1][k]);
    }
  };
  const roda = z => {
    const R = 0.205,
      r = 0.052,
      S = 18,
      s = 6,
      y = R + r,
      A = [];
    for (let i = 0; i < S; i++) {
      const t = (i / S) * 2 * Math.PI,
        C = Math.cos(t),
        D = Math.sin(t);
      A.push(
        Array.from({ length: s }, (_, k) => {
          const q = (k / s) * 2 * Math.PI,
            m = Math.cos(q);
          return titik(
            [Math.sin(q) * r * 0.95, y + D * (R + m * r), z + C * (R + m * r)],
            [Math.sin(q), D * m, C * m],
            HITAM,
          );
        }),
      );
    }
    for (let i = 0; i < S; i++)
      for (let k = 0; k < s; k++) {
        const a = A[i],
          b = A[(i + 1) % S],
          m = (k + 1) % s;
        ix.push(a[k], b[m], a[m], a[k], b[k], b[m]);
      }
    pipa([-0.05, y, z], [0.05, y, z], 0.045, ABU, 8);
    for (let i = 0; i < 5; i++) {
      const t = (i / 5) * 2 * Math.PI + 0.3;
      pipa([0, y, z], [0, y + Math.sin(t) * R, z + Math.cos(t) * R], 0.014, ABU, 4);
    }
    pipa([0.03, y, z], [0.036, y, z], 0.1, KROM, 12);
  };
  roda(-0.62);
  roda(0.63);
  badan(
    [
      [-0.93, 0.7, 0.03, 0.035],
      [-0.84, 0.69, 0.085, 0.06],
      [-0.62, 0.63, 0.135, 0.115, 0.92],
      [-0.38, 0.57, 0.15, 0.155, 0.9],
      [-0.16, 0.53, 0.145, 0.16, 0.9],
      [-0.06, 0.5, 0.12, 0.13, 0.9],
    ],
    CAT,
  ); // badan belakang
  badan(
    [
      [-0.8, 0.775, 0.09, 0.03],
      [-0.6, 0.785, 0.135, 0.042],
      [-0.34, 0.765, 0.15, 0.045],
      [-0.1, 0.735, 0.125, 0.045],
      [0.02, 0.7, 0.06, 0.035],
    ],
    KULIT,
  ); // jok
  badan(
    [
      [-0.1, 0.345, 0.13, 0.055],
      [0.1, 0.335, 0.15, 0.045],
      [0.3, 0.345, 0.14, 0.05],
      [0.36, 0.4, 0.11, 0.07],
    ],
    ABU,
  ); // pijakan
  badan(
    [
      [0.27, 0.6, 0.165, 0.26, 0.82],
      [0.335, 0.62, 0.2, 0.29, 0.74],
      [0.4, 0.63, 0.17, 0.29, 0.72],
      [0.455, 0.62, 0.09, 0.22, 0.7],
    ],
    CAT,
  ); // tameng depan
  badan(
    [
      [0.3, 0.92, 0.07, 0.07],
      [0.36, 0.945, 0.115, 0.085],
      [0.44, 0.94, 0.1, 0.075],
      [0.5, 0.925, 0.05, 0.05],
    ],
    CAT,
  );
  badan(
    [
      [0.455, 0.93, 0.07, 0.042],
      [0.512, 0.925, 0.045, 0.03],
    ],
    LAMPU,
  ); // batok dan lampu
  badan(
    [
      [0.36, 0.56, 0.035, 0.03],
      [0.5, 0.585, 0.062, 0.035],
      [0.63, 0.6, 0.066, 0.03],
      [0.8, 0.545, 0.055, 0.025],
      [0.9, 0.47, 0.03, 0.02],
    ],
    CAT,
    { s: 8 },
  ); // sepatbor depan
  badan(
    [
      [-0.955, 0.665, 0.055, 0.028],
      [-0.92, 0.67, 0.075, 0.034],
    ],
    MERAH,
    { s: 8 },
  );
  for (const s of [-1, 1]) {
    pipa([s * 0.1, 0.665, -0.9], [s * 0.135, 0.665, -0.93], 0.02, SEIN, 5);
  }
  for (const s of [-1, 1]) {
    pipa([s * 0.062, 0.26, 0.63], [s * 0.062, 0.62, 0.5], 0.02, ABU);
    pipa([s * 0.05, 0.97, 0.4], [s * 0.3, 1.0, 0.33], 0.016, HITAM);
    pipa([s * 0.235, 0.994, 0.348], [s * 0.335, 1.0, 0.318], 0.024, KULIT, 7);
    pipa([s * 0.2, 1.0, 0.36], [s * 0.27, 1.15, 0.36], 0.007, HITAM, 4);
    badan(
      [
        [0.352, 1.19, 0.05, 0.034],
        [0.366, 1.19, 0.058, 0.04],
        [0.378, 1.19, 0.05, 0.034],
      ].map(q => q),
      HITAM,
      { s: 8 },
    );
    for (let i = p.length / 3 - (8 * 3 + 2 * 9); i < p.length / 3; i++) p[i * 3] += s * 0.29;
  }
  badan(
    [
      [-0.72, 0.3, 0.045, 0.06],
      [-0.42, 0.29, 0.06, 0.07],
      [-0.18, 0.3, 0.065, 0.08],
      [0.02, 0.32, 0.05, 0.05],
    ],
    ABU,
    { s: 8 },
  ); // mesin
  for (let i0 = p.length / 3, k = 0; k < 1; k++) {
    badan(
      [
        [-0.98, 0.37, 0.035, 0.035],
        [-0.94, 0.37, 0.052, 0.055],
        [-0.6, 0.315, 0.05, 0.052],
        [-0.48, 0.29, 0.03, 0.03],
      ],
      HITAM,
      { s: 9 },
    );
    for (let i = i0; i < p.length / 3; i++) p[i * 3] += 0.135;
  } // knalpot
  badan(
    [
      [-0.9, 0.47, 0.06, 0.02],
      [-0.72, 0.56, 0.07, 0.02],
      [-0.5, 0.53, 0.06, 0.02],
    ],
    HITAM,
    { s: 6 },
  );
  pipa([-0.09, 0.3, -0.12], [-0.2, 0.02, -0.04], 0.012, ABU, 5); // sepatbor belakang, standar samping
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  return g;
}
import { KENDARAAN } from './kendaraan.js';
const WARNA = [
    ['#0d0e10', 9],
    ['#16181b', 5],
    ['#b3b6b8', 4],
    ['#5f1d22', 4],
    ['#5a5f64', 3],
    ['#1b2940', 2],
    ['#32455f', 1],
    ['#bebfbb', 2],
    ['#4b1418', 1],
    ['#1f3b34', 1],
  ],
  UNDI = WARNA.flatMap(([w, k]) => Array(k).fill(w));
// warna tiap motor hanya untuk bagian yang dicat (warna titiknya putih); ban, jok, velg, krom, dan lampu tetap
// warnanya sendiri. Cat mengilap, karet dan jok kusam
function bahan(T) {
  const b = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.05, envMapIntensity: 1.25 });
  b.onBeforeCompile = s => {
    s.vertexShader =
      'varying float vCat;\n' +
      s.vertexShader.replace(
        '#include <color_vertex>',
        `#include <color_vertex>
	vCat = step( .99, color.g );
	#ifdef USE_INSTANCING_COLOR
	if ( vCat < .5 ) vColor.rgb = color.rgb;
	#endif`,
      );
    s.fragmentShader =
      'varying float vCat;\n' +
      s.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix( mix( .78, .32, smoothstep( .1, .4, vColor.g ) ), roughnessFactor, vCat );',
      );
  };
  b.customProgramCacheKey = () => 'motor';
  return b;
}
let bersama = null; // satu bentuk untuk semua daerah; lariknya dipakai bersama supaya rapatkan() di tampilan/jarak/ tidak menghitungnya lagi
const salin = (T, g) => {
  const o = new T.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, new T.BufferAttribute(g.attributes[k].array, 3));
  return o.setIndex(new T.BufferAttribute(g.index.array, 1));
};
// letak = [[x, z, putar], …] di koordinat denah. Yang dipasang hanya seperlimanya, berkelompok tiga-tiga: ratusan
// motor membuat gambar berat. Acakannya tetap ditarik untuk semua, supaya isi daerah sesudahnya tidak berubah
const TERPAKAI = i => i % 15 < 3;
export function motorParkir(K, T, letak) {
  const { rnd } = K,
    m = new T.InstancedMesh(salin(T, (bersama ||= bentuk(T))), bahan(T), letak.filter((_, i) => TERPAKAI(i)).length),
    o = new T.Object3D(),
    w = new T.Color();
  let n = 0;
  letak.forEach(([x, z, r], i) => {
    w.set(UNDI[(rnd() * UNDI.length) | 0]);
    if (!TERPAKAI(i)) return;
    o.position.set(x, 0.02, z);
    o.rotation.set(0, r, 0.1);
    o.updateMatrix();
    m.setMatrixAt(n, o.matrix);
    m.setColorAt(n++, w);
  });
  m.name = 'skuter';
  m.castShadow = m.receiveShadow = true;
  m.computeBoundingSphere();
  if (!KENDARAAN) {
    m.dispose();
    return new T.Group();
  }
  return m; // acakannya tetap ditarik
}

// deret motor: [x awal, x akhir, z, isi 0..1], motor menghadap sumbu z; tegak = true menukar x dan z
export const deretMotor = (K, daftar, { tegak = false } = {}) => {
  const { R, rnd } = K,
    L = [];
  for (const [a, b, z, isi] of daftar)
    for (let x = a; x <= b; x += 0.78)
      if (rnd() < isi) {
        const u = x + R(-0.08, 0.08),
          v = z + R(-0.18, 0.18),
          r = (rnd() < 0.5 ? 0 : Math.PI) + R(-0.12, 0.12);
        L.push(tegak ? [v, u, r + Math.PI / 2] : [u, v, r]);
      }
  return L;
};
