// Motor matik parkir. Satu bentuk digambar berulang; bentuk jauhnya diturunkan otomatis oleh jarak.js.
// Badannya disusun dari penampang lonjong berurutan, dan sengaja tanpa merek dan pelat nomor.
function bentuk(T) {
  const p = [], n = [], c = [], ix = [], CAT = [1, 1, 1], HITAM = [.034, .034, .035], KULIT = [.03, .029, .028], ABU = [.16, .165, .17], KROM = [.52, .53, .54], MERAH = [.55, .02, .015], LAMPU = [.62, .64, .63], SEIN = [.75, .25, .03];
  const titik = (v, m, w) => { p.push(...v); n.push(...m); c.push(...w); return p.length / 3 - 1; }, sat = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  // penampang: [z, y, setengah lebar, setengah tinggi, lancip atas]; superelips supaya sisinya agak datar
  const badan = (R, w, { s = 12, pangkat = 2.6 } = {}) => { const A = R.map(([z, y, a, b, l = 1], i) => { const q = R[Math.max(0, i - 1)], r = R[Math.min(R.length - 1, i + 1)], dz = r[0] - q[0] || .01, da = (r[2] - q[2]) / dz, db = (r[3] - q[3]) / dz, dy = (r[1] - q[1]) / dz; return Array.from({ length: s }, (_, k) => { const t = k / s * 2 * Math.PI, C = Math.cos(t), S = Math.sin(t), e = 2 / pangkat, X = Math.sign(C) * Math.abs(C) ** e, Y = Math.sign(S) * Math.abs(S) ** e, m = Y > 0 ? 1 + (l - 1) * Y : 1, N = sat([Math.sign(C) * Math.abs(C) ** (2 - e) / a, Math.sign(S) * Math.abs(S) ** (2 - e) / b, 0]); return titik([X * a * m, y + Y * b, z], sat([N[0], N[1], -(N[0] * da * X + N[1] * (db * Y + dy))]), w); }); });
    for (let i = 0; i < A.length - 1; i++) for (let k = 0; k < s; k++) { const m = (k + 1) % s; ix.push(A[i][k], A[i][m], A[i + 1][m], A[i][k], A[i + 1][m], A[i + 1][k]); }
    for (const [i, d] of [[0, -1], [A.length - 1, 1]]) { const [z, y, a, b, l = 1] = R[i], o = titik([0, y, z], [0, 0, d], w), K = A[i].map(j => titik([p[j * 3], p[j * 3 + 1], p[j * 3 + 2]], [0, 0, d], w)); K.forEach((j, k) => d > 0 ? ix.push(o, j, K[(k + 1) % s]) : ix.push(o, K[(k + 1) % s], j)); } };
  const pipa = (a, b, r, w, s = 6) => { const d = sat(b.map((v, i) => v - a[i])), u = sat(Math.abs(d[1]) < .9 ? [-d[2], 0, d[0]] : [1, 0, 0]), v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], L = [a, b].map(q => Array.from({ length: s }, (_, k) => { const t = k / s * 2 * Math.PI, m = u.map((x, i) => x * Math.cos(t) + v[i] * Math.sin(t)); return titik(q.map((x, i) => x + m[i] * r), m, w); })); for (let k = 0; k < s; k++) { const m = (k + 1) % s; ix.push(L[0][k], L[0][m], L[1][m], L[0][k], L[1][m], L[1][k]); } };
  const roda = z => { const R = .205, r = .052, S = 18, s = 6, y = R + r, A = []; for (let i = 0; i < S; i++) { const t = i / S * 2 * Math.PI, C = Math.cos(t), D = Math.sin(t); A.push(Array.from({ length: s }, (_, k) => { const q = k / s * 2 * Math.PI, m = Math.cos(q); return titik([Math.sin(q) * r * .95, y + D * (R + m * r), z + C * (R + m * r)], [Math.sin(q), D * m, C * m], HITAM); })); }
    for (let i = 0; i < S; i++) for (let k = 0; k < s; k++) { const a = A[i], b = A[(i + 1) % S], m = (k + 1) % s; ix.push(a[k], b[m], a[m], a[k], b[k], b[m]); }
    pipa([-.05, y, z], [.05, y, z], .045, ABU, 8); for (let i = 0; i < 5; i++) { const t = i / 5 * 2 * Math.PI + .3; pipa([0, y, z], [0, y + Math.sin(t) * R, z + Math.cos(t) * R], .014, ABU, 4); } pipa([.03, y, z], [.036, y, z], .1, KROM, 12); };
  roda(-.62); roda(.63);
  badan([[-.93, .70, .03, .035], [-.84, .69, .085, .06], [-.62, .63, .135, .115, .92], [-.38, .57, .15, .155, .9], [-.16, .53, .145, .16, .9], [-.06, .50, .12, .13, .9]], CAT);          // badan belakang
  badan([[-.80, .775, .09, .03], [-.60, .785, .135, .042], [-.34, .765, .15, .045], [-.10, .735, .125, .045], [.02, .70, .06, .035]], KULIT);                                   // jok
  badan([[-.10, .345, .13, .055], [.10, .335, .15, .045], [.30, .345, .14, .05], [.36, .40, .11, .07]], ABU);                                                                   // pijakan
  badan([[.27, .60, .165, .26, .82], [.335, .62, .20, .29, .74], [.40, .63, .17, .29, .72], [.455, .62, .09, .22, .7]], CAT);                                                   // tameng depan
  badan([[.30, .92, .07, .07], [.36, .945, .115, .085], [.44, .94, .10, .075], [.50, .925, .05, .05]], CAT); badan([[.455, .93, .07, .042], [.512, .925, .045, .03]], LAMPU);     // batok dan lampu
  badan([[.36, .56, .035, .03], [.50, .585, .062, .035], [.63, .60, .066, .03], [.80, .545, .055, .025], [.90, .47, .03, .02]], CAT, { s: 8 });                                // sepatbor depan
  badan([[-.955, .665, .055, .028], [-.92, .67, .075, .034]], MERAH, { s: 8 }); for (const s of [-1, 1]) { pipa([s * .1, .665, -.90], [s * .135, .665, -.93], .02, SEIN, 5); }
  for (const s of [-1, 1]) { pipa([s * .062, .26, .63], [s * .062, .62, .50], .02, ABU); pipa([s * .05, .97, .40], [s * .30, 1.0, .33], .016, HITAM); pipa([s * .235, .994, .348], [s * .335, 1.0, .318], .024, KULIT, 7); pipa([s * .2, 1.0, .36], [s * .27, 1.15, .36], .007, HITAM, 4); badan([[.352, 1.19, .05, .034], [.366, 1.19, .058, .04], [.378, 1.19, .05, .034]].map(q => q), HITAM, { s: 8 }); for (let i = p.length / 3 - (8 * 3 + 2 * 9); i < p.length / 3; i++) p[i * 3] += s * .29; }
  badan([[-.72, .30, .045, .06], [-.42, .29, .06, .07], [-.18, .30, .065, .08], [.02, .32, .05, .05]], ABU, { s: 8 });                                                          // mesin
  for (let i0 = p.length / 3, k = 0; k < 1; k++) { badan([[-.98, .37, .035, .035], [-.94, .37, .052, .055], [-.60, .315, .05, .052], [-.48, .29, .03, .03]], HITAM, { s: 9 }); for (let i = i0; i < p.length / 3; i++) p[i * 3] += .135; } // knalpot
  badan([[-.90, .47, .06, .02], [-.72, .56, .07, .02], [-.5, .53, .06, .02]], HITAM, { s: 6 }); pipa([-.09, .30, -.12], [-.2, .02, -.04], .012, ABU, 5);                       // sepatbor belakang, standar samping
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
import { KENDARAAN } from './kendaraan.js';
const WARNA = [['#0d0e10', 9], ['#16181b', 5], ['#b3b6b8', 4], ['#5f1d22', 4], ['#5a5f64', 3], ['#1b2940', 2], ['#32455f', 1], ['#bebfbb', 2], ['#4b1418', 1], ['#1f3b34', 1]], UNDI = WARNA.flatMap(([w, k]) => Array(k).fill(w));
// warna tiap motor hanya untuk bagian yang dicat (warna titiknya putih); ban, jok, velg, krom, dan lampu tetap warnanya sendiri. Cat mengilap, karet dan jok kusam
function bahan(T) {
  const b = new T.MeshStandardMaterial({ vertexColors: true, roughness: .30, metalness: .05, envMapIntensity: 1.25 });
  b.onBeforeCompile = s => {
    s.vertexShader = 'varying float vCat;\n' + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
	vCat = step( .99, color.g );
	#ifdef USE_INSTANCING_COLOR
	if ( vCat < .5 ) vColor.rgb = color.rgb;
	#endif`);
    s.fragmentShader = 'varying float vCat;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( mix( .78, .32, smoothstep( .1, .4, vColor.g ) ), roughnessFactor, vCat );');
  };
  b.customProgramCacheKey = () => 'motor'; return b;
}
let bersama = null; // satu bentuk untuk semua daerah; lariknya dipakai bersama supaya rapatkan() di jarak.js tidak menghitungnya lagi
const salin = (T, g) => { const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, new T.BufferAttribute(g.attributes[k].array, 3)); return o.setIndex(new T.BufferAttribute(g.index.array, 1)); };
// letak = [[x, z, putar], …] di koordinat denah. Yang dipasang hanya seperlimanya, berkelompok tiga-tiga: ratusan motor membuat gambar berat. Acakannya tetap ditarik untuk semua, supaya isi daerah sesudahnya tidak berubah
const TERPAKAI = i => i % 15 < 3;
export function motorParkir(K, T, letak) {
  const { rnd } = K, m = new T.InstancedMesh(salin(T, bersama ||= bentuk(T)), bahan(T), letak.filter((_, i) => TERPAKAI(i)).length), o = new T.Object3D(), w = new T.Color(); let n = 0;
  letak.forEach(([x, z, r], i) => { w.set(UNDI[rnd() * UNDI.length | 0]); if (!TERPAKAI(i)) return; o.position.set(x, .02, z); o.rotation.set(0, r, .10); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n++, w); }); m.name = 'skuter'; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); if (!KENDARAAN) { m.dispose(); return new T.Group(); } return m; // acakannya tetap ditarik
}

// deret motor: [x awal, x akhir, z, isi 0..1], motor menghadap sumbu z; tegak = true menukar x dan z
export const deretMotor = (K, daftar, { tegak = false } = {}) => { const { R, rnd } = K, L = []; for (const [a, b, z, isi] of daftar) for (let x = a; x <= b; x += .78) if (rnd() < isi) { const u = x + R(-.08, .08), v = z + R(-.18, .18), r = (rnd() < .5 ? 0 : Math.PI) + R(-.12, .12); L.push(tegak ? [v, u, r + Math.PI / 2] : [u, v, r]); } return L; };
