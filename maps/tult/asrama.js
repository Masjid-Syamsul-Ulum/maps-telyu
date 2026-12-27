import { GLSL_SEBERANG } from './grafis/kaca.js';
// Kompleks asrama di selatan parkiran TULT: 12 gedung, Asrama Park, kantin, dan Dormitory Hall.
// Letak dan ukuran tapak dari OpenStreetMap (© kontributor OpenStreetMap, ODbL), diputar 2,5 derajat ke arah denah
// parkiran dan dicocokkan dengan gedung yang sudah terukur dari rekaman. Arah teras dilihat di foto satelit.
// Pohon di x < -88 dan bentuk bangunan selain asrama masih perkiraan, menunggu rekaman.
// Koordinat denah: x utara, z timur, meter.

// [x, z, putar, teras]: teras 0 = di sisi selatan, 1 = di sisi utara
export const GEDUNG = [
  [-39.8, -18.2, .037, 0],  // 12 (putri)
  [-39.3, -85, .008, 0],    // 10
  [-74.1, -20.2, .008, 1],  // 11
  [-73.7, -85, 0, 1],       // 9
  [-109, -18.5, 0, 1],      // 3
  [-108.8, -151, 0, 1],     // 8
  [-143, -18.5, 0, 0],      // 2
  [-143, -85, 0, 0],        // 5
  [-143, -151, 0, 0],       // 7
  [-177.5, -18.5, 0, 1],    // 1
  [-177.5, -85, 0, 1],      // 4
  [-177.5, -151, 0, 1],     // 6
];

// asrama putri di selatan kompleks: bentuk gedungnya sama, letak dari foto satelit
export const PUTRI = [[-297, 15, 0, 0], [-341.6, 15, 0, 1], [-385.6, 24.5, 0, 0], [-428.6, 29.6, 0, 0], [-470.6, 30, 0, 1]];

const TEPI = [[-22, 24], [-46, 30], [-46, 82], [-143, 82], [-143, 30], [-213, 30], [-213, -207], [-91, -208], [-24.5, -127], [-20, -97]];
export const diKompleks = (x, z) => { let c = false; for (let i = 0, j = TEPI.length - 1; i < TEPI.length; j = i++) if ((TEPI[i][1] > z) !== (TEPI[j][1] > z) && x < (TEPI[j][0] - TEPI[i][0]) * (z - TEPI[i][1]) / (TEPI[j][1] - TEPI[i][1]) + TEPI[i][0]) c = !c; return c; };

// Lapangan bola di timur jalan asrama
const LAPANGAN = [-143, 32.4, -47.6, 81.8];

// bangunan selain asrama: [x, z, lebar, panjang, putar]; panjang searah z sebelum diputar
const Q = Math.PI / 4, KANTIN = [-58, -147.7, 23.8, 33.7, Q], MART = [-83.5, -185, 11.3, 39.8, Q], AULA = [-204.2, -22.5, 12.6, 58.9, 0], KOMPOS = [-190, -196.5, 13.8, 7.5, 0];
export { KANTIN, MART, AULA, KOMPOS, TAMAN, KIOS };
const TAMAN = [[-106.4, -65, 30, 9, 0], [-96, -73.3, 10, 7.4, 0], [-117, -75, 8, 11, 0]], KIOS = [[-124.5, 26.8, 5.6, 59, Math.PI / 2], [-169.5, 26.8, 5.6, 29, Math.PI / 2]];
export const BANGUNAN = [KANTIN, MART, AULA, KOMPOS, ...TAMAN, ...KIOS]; // dipakai juga oleh alat/terang.mjs

const GANG = [-92, -126, -160, -194], LORONG = [-50, -118, -184.5]; // jalan setapak: x tetap (timur-barat), z tetap (utara-selatan)

// dipanggil dari ground.js; datar, garis, dan kanstin sama dengan yang dipakai parkiran
export function tanahAsrama({ datar, garis, kanstin }) {
  datar(5, 1, [[-120, 11.6], [-205, 11.6], [-205, -205], [-91, -206], [-24.5, -125], [-22.6, -97], [-120, -97]], .04, { sd: 16 });
  for (const x of GANG) { garis(8, 0, [[x, 11.6], [x, -75], [x, x === -92 ? -168 : -184.5]], 3.4, .055, { sd: 4 }); datar(8, 0, [[x - 1.7, 11.6], [x + 1.7, 11.6], [x + 2.4, 15], [x - 2.4, 15]], .1, { sd: 4 }); }
  for (const z of LORONG) garis(8, 0, [[z === -118 ? -89 : -93.2, z], [-140, z], [-194, z]], 3.4, .058, { sd: 5 });
  // jalan utama di timur asrama diteruskan ke selatan
  datar(6, 6, [[-78, 14.9], [-78, 20.9], [-140, 20.9], [-205, 20.9], [-205, 14.9], [-140, 14.9]], 0);
  // kanstinnya terbuka di mulut gang asrama dan di mulut jalan kolam
  { const G = [...GANG].sort((a, b) => a - b); for (let i = 0; i <= G.length; i++) kanstin([[i ? G[i - 1] + 2.4 : -205, 14.6], [G[i] === undefined ? -78 : G[i] - 2.4, 14.6]], false, { sisi: 1, sd: 9 }); }
  kanstin([[-194.5, 20.75], [-140, 20.75], [-78, 20.75]], false, { sisi: -1, sd: 9 }); datar(6, 5, [[-207, 20.7], [-194.6, 20.7], [-196.8, 23], [-203.2, 23], [-207, 21.4]], .002);
  datar(8, 0, [[-194.4, 20.8], [-78, 20.8], [-78, 22.1], [-195.4, 22.1]], .11, { sd: 2 });
  datar(5, 1, [[-205, 11.5], [-78, 11.5], [-78, 14.5], [-205, 14.5]], .09, { sd: 16 });
  datar(7, 1, [[-187, 22.1], [-94, 22.1], [-94, 30.6], [-187, 30.6]], .02, { sd: 1 });
  // parkir di depan kantin
  datar(6, 0, [[-87, -172], [-76, -160], [-43, -139.4], [-32, -125.7], [-42, -121.8], [-87, -121.8]], .06, { sd: 1 });
  { const [x0, z0, x1, z1] = LAPANGAN; datar(5, 1, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], .03, { sd: 13 }); }
  // pelat di sekitar bangunan Asrama Park, Dormitory Hall
  datar(7, 0, [[-90, -80], [-90, -59], [-123, -59], [-123, -82], [-111, -82], [-111, -70], [-103, -70], [-103, -80]], .062, { e: () => [2.4, 2.4] });
  datar(7, 0, [[-196.8, 8], [-196.8, -53], [-205, -53], [-205, 8]], .062, { e: () => [2.4, 2.4] });
}

// dipanggil dari buildings.js; shed = bangunan beratap miring satu arah
export function bangunanAsrama({ shed, box, polos, C, RM }) {
  // dinding plester kusam tanpa jendela: bentuk mukanya belum terekam, jadi tidak dikarang
  const f = ([x, z, , , r], a, y, e) => [x + a * Math.cos(r) + e * Math.sin(r), y, z - a * Math.sin(r) + e * Math.cos(r)], n = ([, , , , r], a, h, e) => { const l = Math.hypot(a, h, e); return [(a * Math.cos(r) + e * Math.sin(r)) / l, h / l, (-a * Math.sin(r) + e * Math.cos(r)) / l]; };
  const tembok = (B, tinggi, c) => { const [, , w, d] = B, W = w / 2, D = d / 2, k = c.map(v => v * 1.5), b = k.map(v => v * .72), pt = (L, N) => { const [p, q] = L, m = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 7)); RM.ubin([f(B, p[0], -.2, p[1]), f(B, q[0], -.2, q[1]), f(B, q[0], tinggi, q[1]), f(B, p[0], tinggi, p[1])], N, 12, k, m, 1, b); }; for (const s of [-1, 1]) { pt([[-W * s, s * D], [W * s, s * D]], n(B, 0, 0, s)); pt([[s * W, s * D], [s * W, -s * D]], n(B, s, 0, 0)); } };
  // atap pelana memanjang searah d: dua atap miring yang bertemu di tengah
  const pelana = (B, rendah, puncak, c, sel, atap) => {
    const [x, z, w, d, r] = B, a = Math.cos(r) * w / 4, b = -Math.sin(r) * w / 4; tembok(B, rendah, c);
    shed(x - a, z - b, w / 2, d, rendah, puncak, r, c, sel, atap, 1); shed(x + a, z + b, w / 2, d, puncak, rendah, r, c, sel, atap, 1);
    for (const e of [-1, 1]) { const q = e * (d / 2 - .02); RM.bidang([f(B, -w / 2, rendah, q), f(B, w / 2, rendah, q), f(B, 0, puncak, q)], n(B, 0, 0, e), 12, c.map(v => v * 1.5), [0, 1, .4, .9]); }
  };
  const miring = (B, hd, hb, c, sel, atap) => { tembok(B, Math.min(hd, hb), c); shed(B[0], B[1], B[2], B[3], hd, hb, B[4], c, sel, atap, 1); };
  const terbuka = (B, hd, hb, sel, atap) => shed(B[0], B[1], B[2], B[3], hd, hb, B[4], putih, sel, atap, 1);
  const krem = C('#c6bba8'), putih = C('#d9d8d3');
  pelana(KANTIN, 4.2, 6.4, krem, 1, C('#b9a893')); pelana(MART, 3.6, 5, putih, 1, C('#a9a49b'));
  pelana(AULA, 4.2, 6, krem, 1, C('#cfc4b2')); miring(KOMPOS, 3.2, 3.8, putih, 1, C('#d8d5cd')); // Dormitory Hall dan TJ Mart; pengelolaan kompos
  pelana(TAMAN[0], 3.6, 3.6, putih, 1, C('#b3b3b0')); miring(TAMAN[1], 3.2, 3.6, putih, 1, C('#a9a9a6')); miring(TAMAN[2], 3.2, 3.6, putih, 1, C('#bdbcb8'));
  terbuka(KIOS[0], 2.8, 3.2, 1, C('#cdc2b0')); terbuka(KIOS[1], 2.8, 3.2, 2, C('#a9817c'));
  // gawang dan pagar lapangan bola: lihat tengah.js
  // bangku di sepanjang lorong
  for (const [x, z, r] of [[-101, -53, 0], [-116, -53, 0], [-134, -115, 0], [-151, -121, 0], [-168, -53, 0], [-103, -115, 0]]) box(polos, x, 0, z, 1.1, .42, .5, r, C('#a3282c'), 'b');
}

// [x, z, skala, warna, putar]; letaknya diacak tetap supaya sama di setiap perangkat
export function pohonAsrama() {
  let s = 77; const R = (a, b) => { s = Math.imul(s ^ s >>> 15, 1 | s); s ^= s + Math.imul(s ^ s >>> 7, 61 | s); return a + (b - a) * (((s ^ s >>> 14) >>> 0) / 4294967296); };
  const kecil = [], besar = [], hijau = () => { const k = R(.34, .56); return [k * R(.95, 1.1), k * .95, k * R(.9, 1.15)]; };
  const dekatBangunan = (x, z) => GEDUNG.some(g => Math.abs(x - g[0]) < 11.6 && Math.abs(z - g[1]) < 27.4) || GEDUNG.some(g => { const e = g[3] ? 1 : -1; return Math.abs(x - g[0] - e * 13) < 5 && Math.abs(z - g[1]) < 6; });
  const bersih = (x, z) => !dekatBangunan(x, z) && GANG.every(g => Math.abs(x - g) > 1.9) && LORONG.every(l => Math.abs(z - l) > 1.9) && !(x > -124 && x < -89 && z > -83 && z < -57);
  // rapat di gang antar punggung gedung, jarang di halaman yang berhadapan teras
  for (const [x, jarak] of [[-92, 13], [-126, 9.5], [-160, 17], [-194, 11]]) for (const e of [-1, 1]) for (let z = 7 + e * 2; z > -182; z -= jarak * R(.8, 1.25)) { const X = x + e * R(2.6, 4), Z = z + R(-1, 1); if (x === -92 && Z < -112) continue; if (x === -194 && e < 0 && Z > -54) continue; if (bersih(X, Z)) kecil.push([X, Z, R(1.1, 1.75), hijau(), R(0, 6.28)]); }
  for (const z of [-118, -184.5]) for (const e of [-1, 1]) for (let x = -98; x > -192; x -= 11 * R(.8, 1.3)) { const X = x, Z = z + e * R(2.6, 4.4); if (bersih(X, Z)) kecil.push([X, Z, R(1.1, 1.8), hijau(), R(0, 6.28)]); }
  // Asrama Park: pohon besar yang rimbun
  for (const [x, z] of [[-98, -88], [-99, -99], [-110, -90], [-108, -104], [-119, -95], [-118, -107], [-104, -112]]) besar.push([x, z, R(.55, .8), hijau().map(v => v * .7), R(0, 6.28)]);
  for (let i = 0; i < 9; i++) besar.push([R(-203, -198), -62 - i * 14 + R(-3, 3), R(.55, .8), hijau().map(v => v * .7), R(0, 6.28)]);
  return { kecil, besar };
}

// ---------- muka gedung asrama (Tinggi dan Ultra). Susunannya dari rekaman 16 dan 23 Juli 2026: di antara dua sirip merah ada
// jendela - teluk berisi dua jendela dan tangga kisi cokelat - jendela; tiap jendela sempit dan tegak, berambang tipis di atasnya.
// Bentuk ini menumpang di atas badan yang cahayanya sudah dipanggang; mukaLama() memilih segi empat lama yang digantikan.
// Tiap gedung beda isinya: tirai, daun jendela yang terbuka, AC, dan jemuran diundi di shader dari letak gedung dan nomor jendelanya.
const LB = 7.45, PJG = 24, TGH = 5.4, BUB = 16.9, MRG = 4.3 / LB, SIRIP0 = 1.75, KALA = (23.72 - SIRIP0) / 3, MAJU = .72, LT = 3.12, atapY = x => BUB - MRG * Math.abs(x);
export const mukaLama = P => { // P = empat titik [x, y, z]
  const X = P.map(v => v[0]), Y = P.map(v => v[1]), Z = P.map(v => Math.abs(v[2])), dekat = Math.min(...X.map(Math.abs)), atas = Math.max(...Y);
  if (Math.max(...Z) > PJG + .65 && atas > BUB - .3) return true; // lis tepi atap di kedua ujung
  if (dekat < 7.2 && Math.max(...X.map(Math.abs)) < 7.2 && Math.max(...Z) < 2.6 && atas < 15.4 && Math.min(...Y) > 13.69) return true; // tandon dan ruang di bak atap: tiap gedung dapat susunannya sendiri di halamanAsrama()
  if (dekat < 7.34 || !(X.every(v => v > 0) || X.every(v => v < 0)) || atas < .25 || Math.min(...Z) > PJG + .01) return false;
  return !(X[0] < -8.3 && dekat > 8.3 && atas < 3.5 && Math.max(...Z) < 3.45); // teras masuk tetap
};
export function mukaAsrama(T, uv) {
  const buat = () => ({ p: [], n: [], u: [], c: [], j: [], a: [], i: [] }), M = buat(), A = buat(), U0 = uv('bersih', .5, .5), nol = [0, 0, 0, 0];
  const quad = (q, P, N, c, { j = nol, uj, a = nol, g } = {}) => { const o = q.p.length / 3, e = [0, 1, 2].map(k => P[1][k] - P[0][k]), f = [0, 1, 2].map(k => P[2][k] - P[0][k]), s = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2]; P.forEach((v, k) => { const t = g ? g[k] : 1; q.p.push(...v); q.n.push(...N); q.u.push(...U0); q.c.push(c[0] * t, c[1] * t, c[2] * t); q.j.push(j[0], j[1], uj ? uj[k][0] : j[2], uj ? uj[k][1] : j[3]); q.a.push(...(Array.isArray(a[0]) ? a[k] : a)); }); s > 0 ? q.i.push(o, o + 1, o + 2, o, o + 2, o + 3) : q.i.push(o, o + 2, o + 1, o, o + 3, o + 2); };
  const PUTIH = [.80, .80, .79], AMBANG = [.62, .61, .58], MERAH = [.36, .040, .055], KISI = [.150, .058, .046], GELAP = [.030, .026, .024], PIPA = [.60, .60, .57];
  // muka tegak menghadap s di x tetap; TB = dinding bercat pita (jenis 8 di shader)
  const TB = { j: [8, 0, 0, 0] }, tegak = (s, x, z0, z1, y0, y1, c, o) => y1 - y0 > .01 && quad(M, [[s * x, y0, z0], [s * x, y0, z1], [s * x, y1, z1], [s * x, y1, z0]], [s, 0, 0], c, o);
  const kotak = (s, x0, x1, y0, y1, z0, z1, c, { bawah = true, atas = true, o } = {}) => { if (c === MERAH && y1 - y0 > 3) { const r = .045, q = .72, L = (a, b, na, nb) => { quad(M, [[s * x1, y0, a], [s * x1, y0, b], [s * x1, y1, b], [s * x1, y1, a]], [s, 0, 0], c, { ...o, g: [1.06, 1.06, 1.06, 1.06] }); [na, nb, nb, na].forEach((v, k) => { const i = M.n.length - 12 + k * 3; M.n[i] = s * Math.sqrt(1 - v * v); M.n[i + 2] = v; }); }; L(z0, z0 + r, -q, 0); L(z1 - r, z1, 0, q); tegak(s, x1, z0 + r, z1 - r, y0, y1, c, o); } else tegak(s, x1, z0, z1, y0, y1, c, o); for (const [z, n] of [[z0, -1], [z1, 1]]) quad(M, [[s * x0, y0, z], [s * x1, y0, z], [s * x1, y1, z], [s * x0, y1, z]], [0, 0, n], c, o); if (atas) quad(M, [[s * x0, y1, z0], [s * x1, y1, z0], [s * x1, y1, z1], [s * x0, y1, z1]], [0, 1, 0], c, o); if (bawah) quad(M, [[s * x0, y0, z0], [s * x1, y0, z0], [s * x1, y0, z1], [s * x0, y0, z1]], [0, -1, 0], c.map(v => v * .6), o); };
  let no = 1;
  // satu lubang jendela selebar w setinggi h, kaca mundur 16 cm; daun jendelanya digantung di atas
  const jendela = (s, x, z, y, w, h) => { const d = .16, a = z - w / 2, b = z + w / 2, X = x - d, id = no++, k = [.62, .61, .60];
    quad(M, [[s * X, y, a], [s * X, y, b], [s * X, y + h, b], [s * X, y + h, a]], [s, 0, 0], [1, 1, 1], { j: [1, id, 0, 0], uj: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], a: [w, h, 0, 0] });
    for (const [e, n] of [[a, 1], [b, -1]]) quad(M, [[s * X, y, e], [s * x, y, e], [s * x, y + h, e], [s * X, y + h, e]], [0, 0, n], k); quad(M, [[s * X, y + h, a], [s * x, y + h, a], [s * x, y + h, b], [s * X, y + h, b]], [0, -1, 0], k.map(v => v * .6)); quad(M, [[s * X, y, a], [s * x, y, a], [s * x, y, b], [s * X, y, b]], [0, 1, 0], k);
    if (w < 1) { const W = w - .05, H = h * .60, t = y + h - .02, x1 = x - .045; quad(M, [[s * x1, t - H, z - W / 2], [s * x1, t - H, z + W / 2], [s * x1, t, z + W / 2], [s * x1, t, z - W / 2]], [s, 0, 0], [1, 1, 1], { j: [2, id, 0, 0], uj: [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], a: [s * x1, t, z, 0] }); }
    kotak(s, x, x + .52, y + h + .07, y + h + .16, z - w / 2 - .22, z + w / 2 + .22, AMBANG); };
  // lajur dinding dari z0 ke z1 dengan satu kolom jendela
  const lajur = (s, x, z0, z1, zc, w, tinggi, buka) => { const a = zc - w / 2, b = zc + w / 2, g = { ...TB }; tegak(s, x, z0, a, 0, tinggi, PUTIH, g); tegak(s, x, b, z1, 0, tinggi, PUTIH, g); let y = 0; for (const [v, h] of buka) { tegak(s, x, a, b, y, v, PUTIH, g); jendela(s, x, zc, v, w, h); y = v + h; } tegak(s, x, a, b, y, tinggi, PUTIH, g); };
  // benda pilihan: di letak aslinya menciut jadi satu titik, dibesarkan shader kalau undiannya kena (peluang p)
  const pilihan = (jenis, p, c0, isi) => { const id = no++; isi((P, N, c, uj) => { const o = P.map(v => [v[0] - c0[0], v[1] - c0[1], v[2] - c0[2], p]); const q = M, k = q.p.length; quad(q, P, N, c, { j: [jenis, id, 0, 0], uj, a: o }); for (let i = k; i < q.p.length; i += 3) { q.p[i] = c0[0]; q.p[i + 1] = c0[1]; q.p[i + 2] = c0[2]; } }); };
  const ac = (s, x, y, z, p) => pilihan(4, p, [s * x, y, z], f => { const a = z - .40, b = z + .40, X0 = s * (x + .08), X1 = s * (x + .38), t = y + .56, c = [.62, .62, .59]; f([[X1, y, a], [X1, y, b], [X1, t, b], [X1, t, a]], [s, 0, 0], c, [[-.4, -.28], [.4, -.28], [.4, .28], [-.4, .28]]); f([[X0, t, a], [X1, t, a], [X1, t, b], [X0, t, b]], [0, 1, 0], c, [9, 9, 9, 9].map(v => [v, v])); f([[X0, y, a], [X1, y, a], [X1, y, b], [X0, y, b]], [0, -1, 0], c.map(v => v * .4), [9, 9, 9, 9].map(v => [v, v])); for (const [e, n] of [[a, -1], [b, 1]]) f([[X0, y, e], [X1, y, e], [X1, t, e], [X0, t, e]], [0, 0, n], c.map(v => v * .9), [9, 9, 9, 9].map(v => [v, v])); });
  const NOLU = [0, 1, 2, 3].map(() => [0, 0]);
  // rangka atap melendut di antara tumpuannya, paling dalam di tengah bentang; tepi yang bertemu tembok dan lis ujung tetap
  const lendut = (x, z) => { const t = Math.min(1, Math.max(0, (Math.abs(z) - TGH) / (PJG - .2 - TGH))), k = Math.sin(t * Math.PI); return -k * (.045 + .040 * Math.sin(t * 7.3 + (z > 0 ? 1.2 : 3.9)) + .018 * Math.sin(t * 19 + z)) * (1 - .45 * Math.abs(x) / LB); };
  const kain = (P, N, p, c0) => pilihan(5, p, c0, f => { f(P, N, [1, 1, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]); f(P, N.map(v => -v), [.8, .8, .8], [[0, 0], [1, 0], [1, 1], [0, 1]]); });

  const LANTAI = k => [k * LT + .80, 1.34];
  for (const s of [-1, 1]) {
    const buka = [0, 1, 2, 3].map(LANTAI), X2 = LB + MAJU, at = 12.5, tb = atapY(X2) - .02;
    // tengah: satu jendela besar tiap lantai, pintu masuk di lantai dasar
    lajur(s, LB, -SIRIP0, SIRIP0, 0, 2.3, at, [[.12, 2.35], ...[1, 2, 3].map(k => [k * LT + .42, 2.02])]);
    for (const h of [-1, 1]) {
      for (let i = 0; i < 3; i++) { const z = f => h * (SIRIP0 + KALA * (i + f)), L = (x, a, b, c, t) => { const [p, q] = [z(a), z(b)].sort((m, n) => m - n); lajur(s, x, p, q, z(c), .68, t, buka); };
        L(LB, 0, .23, .13, at); L(LB, .77, 1, .87, at); L(X2, .23, .455, .345, tb); L(X2, .545, .77, .655, tb);
        for (const [f, n] of [[.23, -h], [.77, h]]) quad(M, [[s * LB, 0, z(f)], [s * X2, 0, z(f)], [s * X2, tb, z(f)], [s * LB, at, z(f)]], [0, 0, n], PUTIH, TB);
        // celah gelap di belakang tangga kisi, dan kisinya sendiri
        { const [a, b] = [z(.455), z(.545)].sort((m, n) => m - n); tegak(s, X2 - .5, a, b, 0, tb + .2, GELAP); for (const [e, n] of [[a, 1], [b, -1]]) quad(M, [[s * (X2 - .5), 0, e], [s * X2, 0, e], [s * X2, tb, e], [s * (X2 - .5), tb, e]], [0, 0, n], PUTIH.map(v => v * .45), TB);
          const c = (a + b) / 2, l = .37; for (const e of [-1, 1]) for (const x of [X2 - .02, X2 + .34]) kotak(s, x, x + .05, .35, tb - .12, c + e * l - .025, c + e * l + .025, KISI, { bawah: false, atas: false }); for (let y = .45; y < tb - .15; y += .165) { tegak(s, X2 + .36, c - l, c + l, y, y + .062, KISI); quad(M, [[s * (X2 - .02), y + .062, c - l], [s * (X2 + .36), y + .062, c - l], [s * (X2 + .36), y + .062, c + l], [s * (X2 - .02), y + .062, c + l]], [0, 1, 0], KISI); } }
        // sirip merah, talang, AC, jemuran
        const zs = z(1); if (i < 2) kotak(s, LB, LB + .34, .3, atapY(LB + .34) - .02, zs - .23, zs + .23, MERAH, { atas: false }); else kotak(s, LB, LB + .34, 0, atapY(LB + .34) - .02, h > 0 ? 23.45 : -24.02, h > 0 ? 24.02 : -23.45, MERAH, { atas: false });
        kotak(s, LB, LB + .10, .15, 12, z(.055) - .05, z(.055) + .05, PIPA, { bawah: false, atas: false });
        for (let k = 0; k < 4; k++) { ac(s, LB, k * LT + (k ? .12 : .18), z(.87), k ? .20 : .40); ac(s, X2, k * LT + .14, z(.31), k ? .11 : .20); if (k) for (const [f, x] of [[.345, X2], [.655, X2], [.13, LB]]) for (const e of [-1, 1]) { const y = k * LT + .82, c = z(f) + e * .17, w = .14, x1 = s * (x + .05); kain([[x1 + s * .03, y - .58, c - w], [x1 + s * .03, y - .58, c + w], [x1, y, c + w], [x1, y, c - w]], [s, 0, 0], .075, [x1, y, c]); } } }
      kotak(s, LB, LB + .34, .3, 15.95, h * SIRIP0 - .23, h * SIRIP0 + .23, MERAH, {}); }
    // mahkota merah: lebih tinggi dari badan lamanya, ambang bawahnya di atas jendela lantai empat
    { const x0 = 7.6, x1 = X2 + .10, y0 = 12.02, y1 = 15.85; kotak(s, x0, x1, y0, y1, -TGH - .04, TGH + .04, MERAH.map(v => v * .80)); tegak(-s, -x0, -TGH, TGH, 13.7, y1, PUTIH.map(v => v * .8)); for (const e of [-1, 1]) { kotak(s, x1, x1 + .16, y0, y1 + .08, e * SIRIP0 - .24, e * SIRIP0 + .24, MERAH); kotak(s, x1, x1 + .16, y0, y1 + .08, e * (TGH - .78) - .66, e * (TGH - .78) + .66, MERAH); } kotak(s, x0 - .04, x1 + .06, y1, y1 + .07, -TGH - .08, TGH + .08, [.40, .30, .28]); }
    // atap: tepi panjang menaungi teluk, tepi pendek di atas sirip
    for (const h of [-1, 1]) { const Z = [[TGH - .05, SIRIP0 + KALA * .88, 1]]; for (let i = 0; i < 3; i++) { if (i) Z.push([SIRIP0 + KALA * (i + .12), SIRIP0 + KALA * (i + .88), 1]); Z.push([SIRIP0 + KALA * (i + .88), i < 2 ? SIRIP0 + KALA * (i + 1.12) : PJG + .7, 0]); }
      const N = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })([s * MRG, 1, 0]), LIS = [.20, .035, .038];
      for (const [z0, z1, p] of Z) { const e = LB + (p ? 1.22 : .52), a = h * z0, b = h * z1, y = atapY(e) + .1, nz = Math.max(1, Math.round((z1 - z0) / 1.5));
        for (let k = 0; k < nz; k++) { const c = a + (b - a) * k / nz, d = a + (b - a) * (k + 1) / nz, X = [0, 2.6, 5.4, e]; for (let i = 0; i < 3; i++) { const g0 = 1.02 - .03 * i, P = (x, z) => [s * x, atapY(x) + .1 + lendut(x, z), z]; quad(A, [P(X[i], c), P(X[i], d), P(X[i + 1], d), P(X[i + 1], c)], N, [1, 1, 1], { g: [g0, g0, g0 - .03, g0 - .03] }); }
          const yc = y + lendut(e, c), yd = y + lendut(e, d); quad(M, [[s * e, yc - .2, c], [s * e, yd - .2, d], [s * e, yd, d], [s * e, yc, c]], [s, 0, 0], LIS); } quad(M, [[s * (LB - .1), atapY(LB - .1) - .1, a], [s * (LB - .1), atapY(LB - .1) - .1, b], [s * e, y - .2, b], [s * e, y - .2, a]], [0, -1, 0], [.20, .17, .15]); if (p) for (const c of [a, b]) for (const n of [-1, 1]) quad(M, [[s * LB, atapY(LB) + .1, c], [s * e, y, c], [s * e, y - .2, c], [s * LB, atapY(LB) - .1, c]], [0, 0, n], LIS); }
      const zu = h * (PJG + .7), e = LB + .52; quad(M, [[0, BUB + .12, zu], [s * e, atapY(e) + .12, zu], [s * e, atapY(e) - .16, zu], [0, BUB - .16, zu]], [0, 0, h], LIS); quad(M, [[0, BUB - .12, h * PJG], [0, BUB - .12, zu], [s * e, atapY(e) - .14, zu], [s * e, atapY(e) - .14, h * PJG]], [0, -1, 0], [.26, .23, .21]); } }
  // bubungan: genteng penutup satu-satu, saling tindih, tidak persis segaris; adukan semennya terlihat di beberapa sela. Tepi miring di kedua ujung bergenteng juga
  { const no0 = no; no = 5001; /* nomor sendiri: undian antena, pemanas air, AC, dan jemuran sesudahnya tidak bergeser */ let r = 20926; const Ra = (a = 0, b = 1) => { r = r * 16807 % 2147483647; return a + (b - a) * r / 2147483647; }, GT = [[.150, .072, .054], [.115, .056, .044], [.180, .092, .070], [.135, .078, .062], [.092, .050, .042]], warna = () => { const c = GT[Math.floor(Ra(0, 5))], k = Ra(.85, 1.15); return c.map(v => v * k); };
    for (const h of [-1, 1]) { for (let z = TGH + .02, k = 0; z < PJG + .62; z += .43, k++) { const c = warna(), x = Ra(-.016, .016), y = BUB + .1 + lendut(0, h * z), t = Ra(-.007, .010), g = Ra(-.012, .012), w0 = .175, w1 = .150, z0 = h * z, z1 = h * (z + .47), a = y + .075 + t + (Ra() < .05 ? .03 : 0), b = y + .045 + t; for (const s of [-1, 1]) { quad(M, [[x, a, z0], [x + g, b, z1], [x + g + s * w1, b - .105, z1], [x + s * w0, a - .118, z0]], [s * .55, .83, 0], c); quad(M, [[x, a, z0], [x + s * w0, a - .118, z0], [x + s * w0, a - .150, z0], [x, a - .040, z0]], [0, 0, -h], c.map(v => v * .45)); if (Ra() < .30) { const m = Ra(.20, .34); quad(M, [[s * w1 * .9, y - .070, z0], [s * w1 * .9, y - .070, z1], [s * (w0 + Ra(.02, .06)), y - .100, z1], [s * (w0 + Ra(.02, .06)), y - .100, z0]], [s * .5, .86, 0], [m, m * .97, m * .92]); } } }
      for (const s of [-1, 1]) { for (let x = .2, k = 0; x < LB + .45; x += .40) { const c = warna(), x1 = x + .45, z0 = h * (PJG + .74 + Ra(-.008, .008)), z1 = h * (PJG + .53), q = Ra(.03, .045), y = v => atapY(v) + .1; quad(M, [[s * x, y(x) + q - .012, z0], [s * x1, y(x1) + q + .018, z0], [s * x1, y(x1) + q + .018, z1], [s * x, y(x) + q - .012, z1]], [s * .5, .86, 0], c); quad(M, [[s * x, y(x) - .07, z0], [s * x1, y(x1) - .05, z0], [s * x1, y(x1) + q + .018, z0], [s * x, y(x) + q - .012, z0]], [0, 0, h], c.map(v => v * .8)); }
        // talang lembah seng di pertemuan atap dengan bak merah
        { const z0 = h * (TGH + .05), z1 = h * (TGH + .27), P = (x, z, d) => [s * x, atapY(x) + .1 + d, z]; for (let i = 0; i < 4; i++) { const a = .1 + i * (LB + .9) / 4, b = .1 + (i + 1) * (LB + .9) / 4, g = .16 + .05 * ((i * 7 + (s > 0) * 3) % 4) / 3; quad(M, [P(a, z0, .025), P(b, z0, .025), P(b, z1, .03), P(a, z1, .03)], [s * .5, .86, 0], i % 3 === 2 ? [.17, .095, .065] : [g, g, g * .97]); } }
        // keping melorot, terangkat, atau pernah diganti: tiap gedung kena di tempat lain
        for (let i = 0; i < 12; i++) { const z = h * Ra(TGH + 1, PJG - .4), x = Ra(.6, LB - .3), mi = Ra(-.10, .10), pj = Ra(.26, .5), c = Ra() < .35 ? [.190, .096, .069].map(v => v * Ra(.8, 1.1)) : Ra() < .5 ? [.082, .050, .041] : warna(), y = atapY(x) + .1 + lendut(x, z); pilihan(7, .34, [s * x, y, z], f => { const P = (u, v) => { const X = x + u * .40 * .88 - v * mi, Z = z + v * pj + u * mi; return [s * X, atapY(X) + .1 + lendut(X, Z) + .018 + .028 * (u > 0), Z]; }; f([P(0, 0), P(0, 1), P(1, 1), P(1, 0)], [s * .5, .86, 0], c, NOLU); const a = P(1, 0), b = P(1, 1); f([a, b, [b[0], b[1] - .05, b[2]], [a[0], a[1] - .05, a[2]]], [s, 0, 0], [.045, .032, .028], NOLU); }); } } } no = no0; }
  // balkon tangga di kedua ujung: jemuran dan AC
  for (const h of [-1, 1]) for (let k = 1; k < 4; k++) for (let i = 0; i < 5; i++) { const x = -1.2 + i * .46, y = k * LT + 1.0, z = h * (PJG + 1.42), w = .17 + .05 * ((i * 5 + k) % 3) / 2, t = .55 + .1 * ((i * 7 + k * 3) % 5); kain([[x - w, y - t, z], [x + w, y - t, z], [x + w, y, z], [x - w, y, z]], [0, 0, h], .44, [x, y, z]); }
  // pipa air tempel, rak jemur besi di luar jendela, dan pemanas air di genteng
  const balokP = (f, x0, x1, y0, y1, z0, z1, c, bawah) => { f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c, NOLU); f([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], c, NOLU); f([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], c, NOLU); f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], c, NOLU); f([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], c.map(v => v * 1.05), NOLU); if (bawah) f([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], c.map(v => v * .5), NOLU); };
  for (const s of [-1, 1]) for (const h of [-1, 1]) for (let i = 0; i < 3; i++) { const z0 = h * (SIRIP0 + KALA * (i + .905)), z1 = h * (SIRIP0 + KALA * (i + .50)); // pipa air bersih tambahan dan kotak panel
    pilihan(7, .40, [s * (LB + .05), 0, z0], f => { const a = s * (LB + .02), b = s * (LB + .075), c = [[.42, .42, .40], [.10, .16, .24], [.30, .29, .26]][(i + (h > 0)) % 3]; balokP(f, Math.min(a, b), Math.max(a, b), .2, 11.6 - i * 3.1, z0 - .028, z0 + .028, c); });
    pilihan(7, .22, [s * (LB + MAJU + .25), (1 + i) * LT + .7, z1 + 1.5], f => { const y = (1 + i) * LT + .62, z = z1 + 1.5, x0 = s * (LB + MAJU + .02), x1 = s * (LB + MAJU + .62), c = [.21, .20, .19]; for (const e of [-.55, .55]) balokP(f, Math.min(x0, x1), Math.max(x0, x1), y, y + .03, z + e - .015, z + e + .015, c); for (const q of [.2, .4, .6]) { const X = s * (LB + MAJU + q); balokP(f, X - .012, X + .012, y + .01, y + .035, z - .56, z + .56, c); } });
    if (i) for (let q = 0; q < 3; q++) { const y = (1 + i) * LT + .63, X = s * (LB + MAJU + .2 + .2 * q), z = z1 + 1.15 + q * .3; kain([[X, y - .62, z - .17], [X, y - .62, z + .17], [X, y, z + .17], [X, y, z - .17]], [s, 0, 0], .13, [X, y, z]); } }
  for (const [s, z] of [[1, 9.5], [-1, -13]]) pilihan(6, .28, [s * 3, atapY(3) + .2, z], f => { const P = (x, z, d) => [s * x, atapY(x) + d, z], k = [.07, .085, .11]; f([P(1.9, z - 1, .24), P(1.9, z + 1, .24), P(3.7, z + 1, .24), P(3.7, z - 1, .24)], [s * .5, .86, 0], k, NOLU); f([P(3.7, z - 1, .1), P(3.7, z + 1, .1), P(3.7, z + 1, .24), P(3.7, z - 1, .24)], [s, 0, 0], [.3, .3, .3], NOLU); balokP(f, Math.min(s * 1.4, s * 1.85), Math.max(s * 1.4, s * 1.85), atapY(1.6) + .2, atapY(1.6) + .62, z - 1.05, z + 1.05, [.42, .42, .41]); });
  // antena televisi dan pipa buang di atap
  for (const [x, z, t] of [[.2, -11, 2.6], [-.3, 15.5, 2.1], [3.2, 2.2, 3.4]]) { const y = x > 2 ? 15.3 : BUB; pilihan(6, .42, [x, y, z], f => { const c = [.30, .30, .30], b = (x0, x1, y0, y1, z0, z1) => { f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c); f([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], c); f([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], c); f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], c); }; b(x - .03, x + .03, y, y + t, z - .03, z + .03); b(x - .02, x + .02, y + t - .1, y + t - .05, z - .1, z + 1.3); for (let i = 0; i < 6; i++) b(x - .42 + i * .03, x + .42 - i * .03, y + t - .09, y + t - .06, z + i * .22, z + .025 + i * .22); }); }

  const geo = q => { const g = new T.BufferGeometry(), F = T.Float32BufferAttribute; g.setAttribute('position', new F(q.p, 3)); g.setAttribute('normal', new F(q.n, 3)); g.setAttribute('uv', new F(q.u, 2)); g.setAttribute('color', new F(q.c, 3)); if (q === M) { g.setAttribute('jm', new F(q.j, 4)); g.setAttribute('gs', new F(q.a, 4)); } g.setIndex(q.i); return g; };
  return { muka: geo(M), atap: geo(A) };
}
// jm = jenis, nomor, letak di bidang (m); gs = ukuran kaca | engsel | geseran dan peluang
export function shaderMuka(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 jm; attribute vec4 gs; varying vec2 vJu; varying vec3 vJp; flat varying vec4 vJk; flat varying vec2 vJs;`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
	vec2 jO = vec2( 0.0 );
	#ifdef USE_INSTANCING
	jO = floor( instanceMatrix[3].xz * 3.0 );
	#endif
	float jH = fract( sin( dot( vec3( jO, jm.y ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ), jU = fract( sin( dot( jO, vec2( 41.37, 17.93 ) ) ) * 9271.31 ), jA = jm.x == 2.0 && jH < .14 + .26 * jU ? .16 + .75 * fract( jH * 311.7 ) : 0.0;
	if ( jA > 0.0 ) objectNormal = vec3( objectNormal.x * cos( jA ), - sin( jA ), 0.0 );
	vJk = vec4( jm.x, jH, jU, jA ); vJu = jm.zw; vJs = gs.xy;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
	if ( jA > 0.0 ) { vec2 d = transformed.xy - gs.xy; float e = sign( gs.x ); transformed.xy = gs.xy + vec2( d.x * cos( jA ) - e * d.y * sin( jA ), d.y * cos( jA ) + e * d.x * sin( jA ) ); }
	else if ( jm.x > 3.5 && jm.x < 7.5 ) transformed += gs.xyz * step( jH, gs.w * ( .45 + 1.1 * jU ) );
	vJp = transformed;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vJu; varying vec3 vJp; flat varying vec4 vJk; flat varying vec2 vJs;').replace('#include <color_fragment>', `#include <color_fragment>
	float jKaca = 0.0; { float j1 = fract( vJk.y * 57.31 ), j2 = fract( vJk.y * 193.7 ), j3 = fract( vJk.y * 711.1 ), jw = fwidth( vJu.x ) + fwidth( vJu.y );
	if ( vJk.x > .5 && vJk.x < 2.5 ) { bool bs = vJk.x > 1.5; vec2 z = bs ? vec2( .63, .804 ) : vJs, q = z * .5 - abs( vJu ); float lk = min( q.x, q.y ), bk = 1.0 - smoothstep( .038, .038 + jw, lk );
		if ( ! bs ) { if ( z.x > 1.5 ) { bk = max( bk, 1.0 - smoothstep( .028, .028 + jw, abs( abs( vJu.x ) - .385 ) ) ); bk = max( bk, 1.0 - smoothstep( .028, .028 + jw, abs( vJu.y - z.y * .20 ) ) ); } else bk = max( bk, 1.0 - smoothstep( .022, .022 + jw, abs( vJu.y + z.y * .10 ) ) ); }
		// kamar gelap; sebagian bertirai, dari balik kaca warnanya redup
		vec3 r = vec3( .0105, .0100, .0098 ) * ( .7 + .9 * smoothstep( - .5, .5, - vJu.y / z.y ) ); float ty = vJk.z * .38 + .34, lp = .5 + .5 * sin( vJu.x * 78.0 + j2 * 9.0 + 2.2 * sin( vJu.x * 21.0 + j3 * 6.0 ) );
		if ( j1 > .955 ) r = vec3( .30, .255, .17 ) * ( .55 + .6 * smoothstep( - .5, .5, vJu.y / z.y ) ) * ( .7 + .3 * step( - .1, vJu.x * ( j2 - .5 ) * 9.0 ) ); // lampu kamar menyala
		if ( j1 < ty ) { vec3 t = j2 < .34 ? vec3( .17, .150, .115 ) : j2 < .52 ? vec3( .13, .135, .135 ) : j2 < .66 ? vec3( .125, .078, .062 ) : j2 < .80 ? vec3( .062, .085, .098 ) : j2 < .9 ? vec3( .085, .095, .062 ) : vec3( .22, .215, .20 ); float tp = j3 < .45 ? 1.0 : j3 < .75 ? step( ( j2 - .5 ) * z.x * .5, vJu.x * ( j2 > .5 ? 1.0 : - 1.0 ) + z.x * .02 ) : step( z.y * ( j2 - .55 ), vJu.y ); t *= .70 + .75 * j3; float mb = j2 < .30 ? 1.0 - .55 * smoothstep( .30, .5, abs( fract( vJu.y * 15.0 ) - .5 ) ) * ( 1.0 - smoothstep( .10, .35, jw * 15.0 ) ) : .42 + .62 * lp; r = mix( r, t * mb * ( .62 + .5 * smoothstep( - .5, .5, vJu.y / z.y ) ), tp * .9 ); }
		if ( bs ) r += .010 + .030 * j2 * j2; // daun yang terbuka lebih berdebu
		r += vec3( .020, .021, .021 ) * j3 * j3 + .035 * smoothstep( .10, .0, q.y ) * j2; // debu di kaca, tebal di bibir bawah
		if ( ! bs && j3 > .90 && vJu.y < - z.y * .24 ) r = mix( r, vec3( .10, .09, .08 ) * ( .4 + j2 ), step( abs( vJu.x - ( j1 - .5 ) * .3 ), .10 + .09 * j2 ) * .8 ); // barang di ambang
		{ vec3 ks = mix( vec3( .034, .029, .026 ), vec3( .085, .080, .074 ), smoothstep( .0, .035, bk > .5 ? .038 - lk : 0.0 ) * .7 ); r *= 1.0 - .55 * smoothstep( .16, .038, ( z.y * .5 - vJu.y ) ) * float( ! bs ); diffuseColor.rgb = mix( r, ks, bk ); } /* bibir kusen kena cahaya, ambang atas menaungi kaca */ jKaca = 1.0 - bk * .8; }
	else if ( vJk.x == 4.0 ) { diffuseColor.rgb *= .72 + .34 * j1; if ( abs( vJu.x ) < 1.0 ) { float d = length( vJu - vec2( - .08, 0.0 ) ), kp = 1.0 - smoothstep( .215, .215 + jw, d ), rg = smoothstep( .3, .7, abs( fract( d * 26.0 ) - .5 ) * 2.0 ); rg = mix( rg, .5, smoothstep( .012, .03, jw ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .045, .047, .05 ) * ( .6 + 1.5 * rg ), kp ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .20, .13, .08 ), .28 * j2 * smoothstep( .1, - .28, vJu.y ) ); } }
	else if ( vJk.x == 5.0 ) { vec3 k = j1 < .2 ? vec3( .58, .57, .54 ) : j1 < .36 ? vec3( .045, .060, .11 ) : j1 < .50 ? vec3( .035, .035, .038 ) : j1 < .62 ? vec3( .30, .055, .05 ) : j1 < .74 ? vec3( .13, .20, .24 ) : j1 < .86 ? vec3( .27, .24, .17 ) : vec3( .10, .15, .09 ); diffuseColor.rgb *= k * ( .78 + .30 * sin( vJu.x * 14.0 + j2 * 6.0 ) * sin( vJu.x * 5.0 + j3 * 6.0 ) ); if ( vJu.y < ( j2 - .35 ) * .5 || abs( vJu.x - .5 ) > .5 - .10 * step( vJu.y, .62 ) ) discard; }
	else if ( vJk.x > 7.5 ) { // cat dinding berpita: putih, abu muda, putih kusam, abu di kaki; tiap gedung umurnya beda
		float y = vJp.y, w = fwidth( y ), a = smoothstep( 9.02 - w, 9.02 + w, y ), b = smoothstep( 5.92 - w, 5.92 + w, y ), c = smoothstep( 2.98 - w, 2.98 + w, y ), d = smoothstep( .34 - w, .34 + w, y ); vec3 k = mix( mix( mix( vec3( .33, .345, .36 ), vec3( .90, .895, .875 ), c ), vec3( .715, .735, .745 ), b ), vec3( .98, .975, .955 ), a ); k = mix( vec3( .14, .14, .14 ), k, d );
		diffuseColor.rgb *= k * mix( vec3( 1.0 ), vec3( .90, .885, .85 ), vJk.z ); float g = min( min( abs( y - 9.02 ), abs( y - 5.92 ) ), abs( y - 2.98 ) ); diffuseColor.rgb *= 1.0 - .12 * ( 1.0 - smoothstep( .008, .018 + w, g ) ) * ( 1.0 - smoothstep( .06, .2, w ) );
		// petak yang pernah dicat ulang, sapuan cat lama, dan kabel hitam tempel: tiap gedung dan tiap lajur beda
		float bz = floor( vJp.z / 1.17 + 40.0 ), lt = floor( y / 3.12 ), r1 = fract( sin( dot( vec3( bz, lt, vJk.z * 91.0 + sign( vJp.x ) ), vec3( 12.99, 78.23, 37.7 ) ) ) * 43758.5 ), r2 = fract( r1 * 57.31 ), r3 = fract( sin( bz * 7.13 + vJk.z * 311.0 + sign( vJp.x ) * 3.7 ) * 4375.5 ), wz = fwidth( vJp.z ) + .002;
		float ptk = step( r1, .03 + .10 * vJk.z ) * smoothstep( 0.0, .03 + w, y - lt * 3.12 - .35 * r2 ) * smoothstep( 0.0, .03 + w, lt * 3.12 + 1.2 + 1.8 * r2 - y ); diffuseColor.rgb = mix( diffuseColor.rgb, dot( diffuseColor.rgb, vec3( .333 ) ) * mix( vec3( .80, .82, .83 ), vec3( 1.16, 1.14, 1.08 ), r2 ), ptk * .60 );
		diffuseColor.rgb *= 1.0 + .035 * ( r3 - .5 );
		float kb = step( r3, .12 ), zk = ( fract( vJp.z / 1.17 + 40.0 ) - .12 - .5 * r2 * 0.0 ) * 1.17 + .012 * sin( y * 1.9 + r3 * 40.0 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .03 ), kb * step( y, 4.0 + 8.0 * fract( r3 * 31.0 ) ) * ( 1.0 - smoothstep( .009, .009 + wz, abs( zk ) ) ) * min( 1.0, .03 / wz ) * .85 );
		diffuseColor.rgb *= 1.0 - .05 * smoothstep( .5, .0, 12.4 - y ); } }`);
  // kaca kamar memantulkan langit, pohon, atau gedung di seberangnya; tiap lembar duduknya sedikit lain, jadi yang satu terang dan yang lain gelap
  s.fragmentShader = s.fragmentShader.replace('void main() {', `#ifdef USE_FOG${GLSL_SEBERANG}\n#endif\nvoid main() {`).replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
	if ( jKaca > .5 ) material.specularColor = max( material.specularColor, vec3( .070, .074, .078 ) );`).replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
	#if defined( USE_FOG ) && defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	if ( jKaca > .5 ) { float j2 = fract( vJk.y * 91.7 ), j3 = fract( vJk.y * 377.3 ); vec3 kN = normalize( inverseTransformDirection( geometryNormal, viewMatrix ) + vec3( ( j2 - .5 ) * .10 + vJu.x * ( j3 - .4 ) * .10, ( j3 - .42 ) * .16 + vJu.y * ( j2 - .4 ) * .06, ( j2 - .5 ) * .10 + vJu.x * ( j3 - .4 ) * .10 ) ), kR = reflect( normalize( vFogArah ), kN );
		radiance = gfSeberang( cameraPosition + vFogArah, kR, gfAmbilLangit( normalize( vec3( kR.x, max( kR.y, .02 ), kR.z ) ), 3.0 ), 24.0 ); }
	#endif`);
}

// ---------- isi halaman asrama yang tidak berulang: kabel antar gedung, tiang jemuran, pot, drum, tumpukan barang, dan gulma di kaki dinding.
// Satu jaring di koordinat denah; undiannya sendiri, jadi letak pohon dan benda lain tidak bergeser
export function halamanAsrama(T, DORM, GUDANG = []) {
  const p = [], n = [], c = [], ix = []; let s = 90210; const R = (a = 0, b = 1) => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); };
  const sg = (P, N, w, g = [1, 1, 1, 1]) => { const o = p.length / 3, e = [0, 1, 2].map(k => P[1][k] - P[0][k]), f = [0, 1, 2].map(k => P[2][k] - P[0][k]), m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2]; P.forEach((v, k) => { p.push(...v); n.push(...N); c.push(w[0] * g[k], w[1] * g[k], w[2] * g[k]); }); const runcing = P[2].every((v, k) => Math.abs(v - P[3][k]) < 1e-6); m > 0 ? ix.push(o, o + 1, o + 2) : ix.push(o, o + 2, o + 1); if (!runcing) m > 0 ? ix.push(o, o + 2, o + 3) : ix.push(o, o + 3, o + 2); };
  const kotak = (x, z, w, d, y0, y1, r, k) => { const a = Math.cos(r), b = Math.sin(r), f = (u, v, y) => [x + u * a - v * b, y, z + u * b + v * a], W = w / 2, D = d / 2; for (const [u0, v0, u1, v1, N] of [[-W, D, W, D, [-b, 0, a]], [W, -D, -W, -D, [b, 0, -a]], [W, D, W, -D, [a, 0, b]], [-W, -D, -W, D, [-a, 0, -b]]]) sg([f(u0, v0, y0), f(u1, v1, y0), f(u1, v1, y1), f(u0, v0, y1)], N, k, [.7, .7, 1, 1]); sg([f(-W, -D, y1), f(W, -D, y1), f(W, D, y1), f(-W, D, y1)], [0, 1, 0], k); };
  const tali = (A, B, turun, t, k, m = 9) => { const f = i => { const u = i / m; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - turun * 4 * u * (1 - u), A[2] + (B[2] - A[2]) * u]; }, L = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1, N = [-(B[2] - A[2]) / L, 0, (B[0] - A[0]) / L]; for (let i = 0; i < m; i++) { const a = f(i), b = f(i + 1), u = (q, d) => [q[0], q[1] + d, q[2]], v = (q, d) => [q[0] + N[0] * d, q[1], q[2] + N[2] * d]; for (const e of [1, -1]) sg([u(a, -t), u(b, -t), u(b, t), u(a, t)], N.map(q => q * e), k); sg([v(a, -t), v(b, -t), v(b, t), v(a, t)], [0, 1, 0], k); } };
  const tabung = (x, z, r, y0, y1, k, r1 = r, m = 9) => { for (let i = 0; i < m; i++) { const a = i / m * 6.2832, b = (i + 1) / m * 6.2832, q = (a + b) / 2; sg([[x + Math.cos(a) * r, y0, z + Math.sin(a) * r], [x + Math.cos(b) * r, y0, z + Math.sin(b) * r], [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1]], [Math.cos(q), 0, Math.sin(q)], k, [.7, .7, 1, 1]); sg([[x, y1, z], [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1]], [0, 1, 0], k.map(v => v * .5)); } };
  // rumpun daun tipis: helai melengkung dua ruas
  const rumpun = (x, z, y, t, m, W) => { for (let i = 0; i < m; i++) { const a = R(0, 6.28), h = t * R(.55, 1.1), l = t * R(.25, .75), w = t * R(.035, .075), C = Math.cos(a), S = Math.sin(a), k = W.map(v => v * R(.65, 1.25)), A = [x + C * .04, y, z + S * .04], B = [x + C * l * .45, y + h * .72, z + S * l * .45], E = [x + C * l, y + h * R(.75, 1), z + S * l], o = (q, d) => [q[0] - S * d, q[1], q[2] + C * d], N = [C * .4, .85, S * .4]; for (const e of [1, -1]) { const M = N.map(v => v * e); sg([o(A, -w), o(A, w), o(B, w), o(B, -w)], M, k, [.45, .45, 1, 1]); sg([o(B, -w), o(B, w), E, E], M, k); } } };
  const KAIN = [[.55, .54, .51], [.05, .07, .13], [.045, .045, .05], [.32, .06, .05], [.14, .21, .26], [.30, .27, .19], [.42, .30, .32], [.11, .17, .10]], HIJAU = [[.055, .085, .022], [.075, .10, .03], [.10, .105, .035]];
  const piring = (x, y, z, r, a, w, t) => { const d = [Math.cos(a) * .77, .64, Math.sin(a) * .77], k = [-Math.sin(a), 0, Math.cos(a)], m = [d[1] * k[2] - d[2] * k[1], d[2] * k[0] - d[0] * k[2], d[0] * k[1] - d[1] * k[0]], o = [x, y + t, z], P = (i, q, e) => { const b = i / 10 * 6.2832; return [0, 1, 2].map(j => o[j] + d[j] * r * e + (k[j] * Math.cos(b) + m[j] * Math.sin(b)) * r * q); }; for (let i = 0; i < 10; i++) for (const [q0, e0, q1, e1] of [[0, 0, .6, .09], [.6, .09, 1, .28]]) for (const n of [1, -1]) sg([P(i, q1, e1), P(i + 1, q1, e1), P(i + 1, q0, e0), P(i, q0, e0)], d.map(v => v * n), w.map(v => v * (n > 0 ? .9 : .5))); kotak(x, z, .05, .05, y - .3, y + t, 0, [.20, .20, .19]); const f = [0, 1, 2].map(j => o[j] + d[j] * r * .9); tali(P(7, 1, .28), f, 0, .010, [.18, .18, .18], 1); kotak(f[0], f[2], .07, .07, f[1] - .05, f[1] + .05, 0, [.12, .12, .12]); };
  // bak di tengah atap: ruang tangga, tandon, kanopi seng, pipa, AC, dan barang simpanan. Susunannya lain di tiap gedung
  const bakAtap = (i, L, r) => { const Y = 13.7, K = (u, v, w, d, h, c, y = Y) => kotak(...L(u, v), w, d, y, y + h, -r, c), g0 = R(.32, .56), balik = R() < .5 ? -1 : 1;
    { const m = 4 + Math.floor(R(0, 3)); for (let k = 0; k < m; k++) { const u0 = -7.6 + 15.2 * k / m, u1 = -7.6 + 15.2 * (k + 1) / m, q = (i % 3 === 0 ? .08 : i % 3 === 1 ? .13 : .19) * R(.75, 1.2); sg([[u0, -5.1], [u1, -5.1], [u1, 5.1], [u0, 5.1]].map(([u, v]) => { const [X, Z] = L(u, v); return [X, Y + .02, Z]; }), [0, 1, 0], [q, q * .97, q * .92], [R(.7, 1), R(.8, 1.1), R(.8, 1.1), R(.7, 1)]); } }
    const rw = R(2.4, 6.4), rd = R(2.8, 6.2), rh = R(1.1, 2.3), ru = balik * R(1.6, 4.2), rv = R(-1.6, 1.6), rc = [g0, g0 * .985, g0 * .95]; if (i % 5 !== 2) { K(ru, rv, rw, rd, rh, rc); K(ru, rv, rw + .5, rd + .5, .12, rc.map(v => v * .8), Y + rh); K(ru - balik * (rw / 2 + .01), rv + R(-.6, .6), .05, .85, Math.min(1.9, rh - .1), [.13, .08, .06]); if (R() < .5) K(ru + R(-.8, .8), rv + R(-.8, .8), R(.7, 1.6), R(.7, 1.4), R(.3, .8), [.30, .29, .27], Y + rh + .12); }
    const tk = [[.028, .029, .032], [.30, .095, .035], [.045, .10, .20], [.42, .42, .41], [.20, .17, .10]][Math.floor(R(0, 5))], nt = 1 + Math.floor(R(0, 4)), tr = R(.5, .78), tu = -balik * R(3, 5.4), tv = R(-2.6, 1.6), tb = R() < .5 ? R(.4, 1.3) : 0; for (let k = 0; k < nt; k++) { const u = tu + (k % 2) * (tr * 2.2), v = tv + Math.floor(k / 2) * tr * 2.3, [X, Z] = L(u, v), w = k && R() < .25 ? [.30, .095, .035] : tk; if (tb) K(u, v, tr * 2, tr * 2, tb, [.25, .24, .22]); tabung(X, Z, tr, Y + tb, Y + tb + tr * R(1.7, 2.3), w, tr * .94, 12); tabung(X, Z, tr * .32, Y + tb + tr * 2, Y + tb + tr * 2.35, w, tr * .3, 8); }
    if (R() < .55) { const u0 = -balik * R(5.6, 7.2), u1 = u0 + balik * R(2.6, 4.6), v0 = R(-4.8, -1), n = 3 + Math.floor(R(0, 4)), y0 = Y + R(1.9, 2.5), y1 = y0 - R(.2, .5); for (let k = 0; k < n; k++) { const h = R(), w = h < .4 ? [.17, .085, .055] : h < .7 ? [.27, .16, .11] : [.33, .33, .32], v = v0 + k * .82, q = R(-.03, .03), P = [[u0, v, y0 + q], [u1 + R(-.2, .3), v, y1 + q], [u1 + R(-.2, .3), v + .88, y1 + q], [u0, v + .88, y0 + q]].map(([u, v, y]) => { const [X, Z] = L(u, v); return [X, y, Z]; }); sg(P, [0, 1, 0], w, [1, .8, .85, 1.05]); sg(P, [0, -1, 0], w.map(v => v * .4)); } for (const u of [u0, u1]) for (const v of [v0 + .1, v0 + n * .82 - .1]) K(u, v, .08, .08, 1.8, [.2, .2, .19]); }
    for (let k = 0, m = Math.floor(R(0, 4)); k < m; k++) K(balik * R(-1, 6.6), 4.55, .8, .34, .58, [.42, .42, .39].map(v => v * R(.8, 1.1)), Y + .1); for (let k = 0, m = Math.floor(R(1, 6)); k < m; k++) K(R(-6.6, 6.6), R(-4.4, 4.4), R(.3, 1.8), R(.2, .7), R(.08, .5), [[.22, .15, .09], [.30, .29, .27], [.09, .13, .19], [.24, .10, .07]][Math.floor(R(0, 4))]);
    { const v = R(3.4, 4.5) * balik, [X, Z] = L(-6.8, v), [X2, Z2] = L(6.8, v + R(-.4, .4)); tali([X, Y + .22, Z], [X2, Y + .22, Z2], 0, .045, [.36, .36, .34], 3); } };
  DORM.forEach(([x, z, r, sisi], i) => {
    const e = sisi ? 1 : -1, a = Math.cos(r), b = Math.sin(r), L = (u, v) => [x + u * a + v * b, z - u * b + v * a]; // u = arah teras, v = memanjang gedung
    // kabel: dari ujung bubungan ke gedung terdekat yang searah, bergelantungan tidak sama
    for (const [X, Z, r2] of DORM) { const dx = X - x, dz = Z - z, d = Math.hypot(dx, dz); if (dx < 5 || Math.abs(dz) > 14 || d > 50) continue; const m = 2 + Math.floor(R(0, 3)); for (let k = 0; k < m; k++) { const v = (R() < .5 ? -1 : 1) * R(4, 22), y0 = R(10.2, 11.6), y1 = y0 + R(-1.4, .6), A = L(8.1, v), B = [X - 8.1, Z + v + R(-3, 3)]; tali([A[0], y0, A[1]], [B[0], y1, B[1]], R(.4, 1.5), R(.015, .026), [.030, .030, .032]); } }
    bakAtap(i, L, r);
    // parabola di mahkota dan di genteng
    for (let k = 0, m = Math.floor(R(0, 2.3)); k < m; k++) { const s = R() < .5 ? -1 : 1, q = R(), [X, Z] = q < .6 ? L(s * 7.95, R(-4.6, 4.6)) : L(R(-1, 1), (R() < .5 ? -1 : 1) * R(8, 20)); piring(X, q < .6 ? 15.92 : 16.7, Z, R(.32, .62), R(2.2, 3.9), [[.46, .46, .44], [.27, .28, .29], [.50, .47, .41], [.33, .22, .16]][Math.floor(R(0, 4))], R(.3, .7)); }
    // gulma dan pot di kaki dinding, bergerombol
    for (const s of [-1, 1]) for (let v = -23, k = 0; v < 23; v += R(.5, 2.6), k++) { if (Math.abs(v) < 2.6) continue; const q = R(), [X, Z] = L(s * (8.36 + R(0, .45)), v); if (q < .52) rumpun(X, Z, .02, R(.18, .55), 7, HIJAU[Math.floor(R(0, 3))]); else if (q < .64) { const w = [[.24, .10, .06], [.32, .31, .28], [.05, .05, .05], [.42, .42, .40]][Math.floor(R(0, 4))], h = R(.24, .42), t = R(.13, .22); tabung(X, Z, t * .8, 0, h, w, t); rumpun(X, Z, h * .9, R(.35, .95), 11, HIJAU[Math.floor(R(0, 3))]); } }
    // barang di samping gedung: drum, ember, papan, bata
    for (let k = 0; k < 5; k++) { const s = R() < .5 ? -1 : 1, v = (R() < .5 ? -1 : 1) * R(5, 23), [X, Z] = L(s * R(8.6, 9.3), v), q = R(); if (q < .3) tabung(X, Z, .29, 0, .86, [[.045, .09, .17], [.23, .075, .035], [.10, .10, .10]][Math.floor(R(0, 3))]); else if (q < .55) for (let j = 0; j < 3; j++) kotak(X + R(-.3, .3), Z + R(-.3, .3), R(.3, .6), R(.25, .5), 0, R(.15, .5), R(0, 3), [[.30, .21, .12], [.26, .11, .07], [.33, .32, .29]][j]); else if (q < .75) kotak(X, Z, .12, R(.9, 1.5), 0, R(1.1, 1.9), r + R(-.2, .2), [.24, .18, .12]); else tabung(X, Z, .17, 0, .3, [.12, .20, .27], .2); }
    // tiang jemuran di halaman sebelah teras
    for (let k = 0; k < 4; k++) { const v = (k % 2 ? -1 : 1) * R(6, 19), u = (k < 2 ? e : -e) * R(10, 11.6), P = R(3.2, 5), A = L(u, v - P / 2), B = L(u + R(-.3, .3), v + P / 2); if (R() < .4) continue; for (const q of [A, B]) { kotak(...q, .045, .045, 0, 1.75, R(0, 1), [.20, .17, .145]); kotak(...q, .7, .035, 1.68, 1.72, r, [.20, .17, .145]); } for (const g of [-.28, .28]) { const X = g * a, Z = -g * b, A1 = [A[0] + X, 1.72, A[1] + Z], B1 = [B[0] + X, 1.72, B[1] + Z]; tali(A1, B1, .07, .005, [.25, .25, .25], 5); for (let t = R(.05, .2); t < .93;) { const w = R(.28, .95), h = R(.4, 1.1), f = w / P; if (t + f > .97) break; if (R() < .72) { const K = KAIN[Math.floor(R(0, 8))].map(q => q * R(.75, 1.15)), m = 3, j = R(0, 6), y = q => 1.70 - .28 * q * (1 - q), T0 = q => { const d = .035 * Math.sin(q * 9 + j); return [A1[0] + (B1[0] - A1[0]) * (t + f * q), A1[2] + (B1[2] - A1[2]) * (t + f * q), d]; }; for (let q = 0; q < m; q++) { const [xa, za, da] = T0(q / m), [xb, zb, db] = T0((q + 1) / m), N = [a, 0, -b]; for (const g2 of [1, -1]) sg([[xa + da, y(t) - h, za], [xb + db, y(t) - h + R(-.02, .02), zb], [xb, y(t), zb], [xa, y(t), za]], N.map(v => v * g2), K.map(v => v * (.88 + .14 * (q % 2))), [.9, .9, 1, 1]); } } t += f + R(.01, .12); } } }
  });
  // gudang dan bedeng di sekitar menara: jendela berkusen, pintu, tritisan, talang, tambalan seng, ban dan bata penindih, barang di kaki dinding
  for (const [x, z, w, d, hd, hb, r, buka] of GUDANG) { if (w * d < 8) continue; const cs = Math.cos(r), sn = Math.sin(r), P = (u, y, v) => [x + u * cs + v * sn, y, z - u * sn + v * cs], hh = Math.min(hd, hb) - .06, KY = [[.17, .11, .07], [.21, .20, .175], [.10, .14, .17], [.24, .075, .05]];
    if (!buka) for (const [ax, s, L, o] of [[0, 1, d, w / 2], [0, -1, d, w / 2], [1, 1, w, d / 2], [1, -1, w, d / 2]]) { const Q = (q, y, e) => ax ? P(q, y, s * (o + e)) : P(s * (o + e), y, q), N = ax ? [s * sn, 0, s * cs] : [s * cs, 0, -s * sn], M = ax ? [cs, 0, -sn] : [sn, 0, cs], muka = (a, b, y0, y1, e, k, g) => sg([Q(a, y0, e), Q(b, y0, e), Q(b, y1, e), Q(a, y1, e)], N, k, g), kot = (a, b, y0, y1, e0, e1, k) => { muka(a, b, y0, y1, e1, k); sg([Q(a, y1, e0), Q(b, y1, e0), Q(b, y1, e1), Q(a, y1, e1)], [0, 1, 0], k); sg([Q(a, y0, e0), Q(b, y0, e0), Q(b, y0, e1), Q(a, y0, e1)], [0, -1, 0], k.map(v => v * .5)); for (const [q, t] of [[a, -1], [b, 1]]) sg([Q(q, y0, e0), Q(q, y0, e1), Q(q, y1, e1), Q(q, y1, e0)], M.map(v => v * t), k.map(v => v * .85)); };
      muka(-L / 2, L / 2, 0, .28 + R(0, .2), .012, [.13, .12, .10]); for (let q = -L / 2 + R(.5, 1.2); q < L / 2 - 1.3;) { const h = R(), K = KY[Math.floor(R(0, 4))]; if (h < .42) { const b = q + R(.75, 1.3), y0 = R(.85, 1.1), y1 = Math.min(hh - .25, y0 + R(.8, 1.05)); muka(q, b, y0, y1, .015, [.018, .021, .024]); if (R() < .5) muka(q + .04, q + (b - q) * R(.3, .8), y0, y1, .02, KAIN[Math.floor(R(0, 8))].map(v => v * .5)); for (const [a0, a1, c0, c1] of [[q - .07, b + .07, y1, y1 + .07], [q - .07, b + .07, y0 - .07, y0], [q - .07, q, y0, y1], [b, b + .07, y0, y1], [(q + b) / 2 - .025, (q + b) / 2 + .025, y0, y1]]) kot(a0, a1, c0, c1, 0, .09, K); if (R() < .55) { const e = R(.35, .6); sg([Q(q - .2, y1 + .26, 0), Q(b + .2, y1 + .26, 0), Q(b + .2, y1 + .12, e), Q(q - .2, y1 + .12, e)], [0, 1, 0], [.26, .20, .17]); sg([Q(q - .2, y1 + .26, 0), Q(b + .2, y1 + .26, 0), Q(b + .2, y1 + .12, e), Q(q - .2, y1 + .12, e)], [0, -1, 0], [.09, .08, .07]); } muka(q + .03, q + .12, y0 - R(.3, .75), y0 - .07, .013, [.17, .155, .13]); q = b + R(.6, 2); }
        else if (h < .60) { muka(q, q + .85, .02, 2.02, .02, K.map(v => v * .8)); muka(q + .1, q + .75, 1.1, 1.85, .028, K.map(v => v * .6)); for (const [a0, a1, c0, c1] of [[q - .07, q, 0, 2.02], [q + .85, q + .92, 0, 2.02], [q - .07, q + .92, 2.02, 2.1]]) kot(a0, a1, c0, c1, 0, .08, [.30, .27, .22]); q += R(1.5, 2.6); }
        else if (h < .74) { kot(q, q + .08, 0, hh, .01, .09, [.36, .36, .34]); q += R(.4, 1.2); } else if (h < .88) { const g = R(.16, .40); muka(q, q + R(.4, 1.1), R(.1, .9), R(1.3, hh - .1), .010, [g, g * .96, g * .86]); q += R(.8, 1.6); } else { const [X, , Z] = Q(q, 0, R(.4, .8)); R() < .5 ? tabung(X, Z, .28, 0, .85, [[.045, .09, .17], [.23, .075, .035], [.10, .10, .10]][Math.floor(R(0, 3))]) : kotak(X, Z, R(.4, 1.1), R(.3, .6), 0, R(.2, .9), r + R(-.3, .3), KY[Math.floor(R(0, 4))]); q += R(.8, 2); } }
      for (let q = -L / 2; q < L / 2; q += R(.5, 1.9)) { const [X, , Z] = Q(q, 0, R(.12, .35)); rumpun(X, Z, 0, R(.15, .5), 6, HIJAU[Math.floor(R(0, 3))]); } }
    // atap miring dari hd ke hb: lembar tambalan, penindih, talang
    const Y = u => hd + (hb - hd) * (u + w / 2 + .32) / (w + .64); for (let i = 0, m = 2 + Math.floor(w * d / 16); i < m; i++) { const lb = R(.75, .9), pj = R(1.1, 2.4), u = R(-w / 2 + pj / 2, w / 2 - pj / 2), v = R(-d / 2 + .5, d / 2 - .5), q = R(-.05, .05), K = [[.20, .095, .06], [.36, .36, .35], [.27, .19, .15], [.15, .13, .12], [.42, .43, .43]][Math.floor(R(0, 5))], e = (a, b) => { const U = u + a * pj / 2, V = v + b * lb / 2 + q * a; const p = P(U, Y(U) + .045 + i * .002, V); return p; }; sg([e(-1, -1), e(1, -1), e(1, 1), e(-1, 1)], [0, 1, 0], K, [1, .8, .9, 1.1]); const h2 = R(); if (h2 < .45) { const [X, y, Z] = P(u + (h2 - .22) * pj * .7, Y(u + (h2 - .22) * pj * .7) + .04, v + (R() - .5) * lb * .6); R() < .5 ? kotak(X, Z, .2, .1, y, y + .12, R(0, 3), [.28, .11, .07]) : kotak(X, Z, R(.7, 1.6), .07, y, y + .1, r + 1.57 + R(-.2, .2), [.22, .16, .10]); } } }
  const g = new T.BufferGeometry(), F = T.Float32BufferAttribute; g.setAttribute('position', new F(p, 3)); g.setAttribute('normal', new F(n, 3)); g.setAttribute('color', new F(c, 3)); g.setIndex(ix); return g;
}

// ---------- muka empat menara apartemen di selatan, menumpang di depan bentuk jauh dan bentuk lengkapnya (selatan.js).
// Tiap unit lain: jendela, tirai, lampu, balkon berpagar atau sudah ditutup kaca, AC, jemuran, dan luntur di bawah pelat
export function mukaApartemen(T, C) {
  const p = [], n = [], c = [], ix = [], u = [.94, .34], v = [-.34, .94], pusat = [-452, 588], K = 1 / Math.hypot(...u);
  const q = (P, N, w, g = 1) => { const o = p.length / 3, e = [0, 1, 2].map(k => P[1][k] - P[0][k]), f = [0, 1, 2].map(k => P[2][k] - P[0][k]), m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2]; for (const t of P) { p.push(...t); n.push(...N); c.push(w[0] * g, w[1] * g, w[2] * g); } m > 0 ? ix.push(o, o + 1, o + 2, o, o + 2, o + 3) : ix.push(o, o + 2, o + 1, o, o + 3, o + 2); };
  [[-26, 15, '#e0ddd4', 1], [-8.6, 15, '#b9a688', 0], [9, 15, '#dcd3c2', 1], [26, 14, '#c4b498', 0]].forEach(([a, lebar, warna, m], no) => {
    const X = pusat[0] + u[0] * a + v[0] * 3, Z = pusat[1] + u[1] * a + v[1] * 3, y0 = 18, hh = 56 + a * .06, W = C(warna), U = [u[0] * K, u[1] * K], V = [-U[1], U[0]], PH = 3.1;
    for (let i = 0; i < 4; i++) { const N = i === 0 ? V.map(k => -k) : i === 1 ? U : i === 2 ? V : U.map(k => -k), S = [-N[1], N[0]], L = i % 2 ? 19 : lebar, D = (i % 2 ? lebar : 19) / 2, N3 = [N[0], 0, N[1]], h = (...r) => { const t = Math.sin(r.reduce((s, x, j) => s + x * (12.99 + 31.7 * j), no * 5.7 + i * 7.1)) * 43758.5; return t - Math.floor(t); };
      const P = (s, y, d) => [X + N[0] * (D + d) + S[0] * (s - L / 2), y0 + y, Z + N[1] * (D + d) + S[1] * (s - L / 2)], muka = (a, b, y, z, w, d) => q([P(a, y, d), P(b, y, d), P(b, z, d), P(a, z, d)], N3, w), kotak = (a, b, y, z, d0, d1, w, r = 0) => { muka(a, b, y, z, w, d1); if (r > 1) return; q([P(a, z, d0), P(b, z, d0), P(b, z, d1), P(a, z, d1)], [0, 1, 0], w); if (r) return; q([P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1)], [0, -1, 0], w, .45); for (const [t, e] of [[a, -1], [b, 1]]) q([P(t, y, d0), P(t, y, d1), P(t, z, d1), P(t, z, d0)], [S[0] * e, 0, S[1] * e], w, .9); };
      const d = .32, k0 = Math.round(L / 3.1), w = L / k0, pita = W.map(t => t * .84), J = Math.floor(hh / PH); muka(-d, L + d, 0, hh, W, d); kotak(-d - .1, L + d + .1, hh - .2, hh + 1.2, d - .5, d + .2, i % 2 ? W : pita);
      for (let k = 0; k < k0; k++) { const s = k * w, balkon = (k + i + no) % 2 === 0; if (m && k % 2 === 1) kotak(s - .2, s + .55, 0, hh + 1.3, d, d + .45, [.33, .045, .070]);
        for (let j = 0; j < J; j++) { const y = j * PH + .15, r = h(j, k), r2 = h(k, j, 5), g = r < .16 ? [.17, .16, .135] : r < .24 ? [.10, .075, .055] : r < .28 ? [.36, .29, .17] : [.030 + .05 * r2, .036 + .055 * r2, .042 + .060 * r2];
          if (i === 2) { muka(s + .7, s + w - .5, y + .85, y + 2.3, g, d + .03); continue; } // sisi selatan membelakangi kampus
          if (balkon) { muka(s + .7, s + w - .2, y + .1, y + 2.4, g, d + .03); if (r2 < .4) muka(s + .7, s + .7 + (w - .9) * (.25 + r2), y + .1, y + 2.35, [.19, .17, .14], d + .06); kotak(s + .45, s + w - .05, y - .15, y, d, d + 1.05, W.map(t => t * .92), 1); kotak(s + .45, s + w - .05, y, y + .95, d + .97, d + 1.05, h(j, 9, k) < .14 ? [.20, .19, .17] : pita, 2); if (r2 > .86) muka(s + .45, s + w - .05, y + .95, y + 2.8, [.10, .12, .13], d + 1.0); if (h(k, 3, j) < .45) kotak(s + .8, s + 1.6, y + .02, y + .62, d, d + .35, [.42, .42, .40], 2); if (h(3, k, j) < .22) muka(s + .8, s + 1.4 + r, y + .9, y + 1.8, [[.30, .06, .05], [.07, .10, .20], [.42, .41, .38], [.12, .20, .22]][Math.floor(r2 * 4)], d + .8); }
          else { const t = s + w / 2 + .1, l = i % 2 ? .80 : 1.0; muka(t - l, t + l, y + .85, y + 2.3, g, d + .03); muka(t - .04, t + .04, y + .85, y + 2.3, W.map(t => t * .7), d + .05); kotak(t - l - .1, t + l + .1, y + 2.3, y + 2.42, d, d + .38, W.map(t => t * .92), 1); if (h(j, k, 7) < .42) kotak(t - l + .1, t - l + .95, y + .05, y + .62, d, d + .36, [.44, .44, .42], 1); if (h(k, j, 8) < .12) muka(t + l - .3, t + l + .05, y + .74 - .4 - 1.6 * r2, y + .74, W.map(t => t * .80), d + .02); } } }
      for (let j = 1; j <= J; j++) muka(-d, L + d, j * PH - .05, j * PH + .05, W.map(t => t * .72), d + .015); } });
  const g = new T.BufferGeometry(), F = T.Float32BufferAttribute; g.setAttribute('position', new F(p, 3)); g.setAttribute('normal', new F(n, 3)); g.setAttribute('color', new F(c, 3)); g.setIndex(ix); return g;
}
