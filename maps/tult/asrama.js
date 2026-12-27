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
  if (dekat < 7.34 || !(X.every(v => v > 0) || X.every(v => v < 0)) || atas < .25 || Math.min(...Z) > PJG + .01) return false;
  return !(X[0] < -8.3 && dekat > 8.3 && atas < 3.5 && Math.max(...Z) < 3.45); // teras masuk tetap
};
export function mukaAsrama(T, uv) {
  const buat = () => ({ p: [], n: [], u: [], c: [], j: [], a: [], i: [] }), M = buat(), A = buat(), U0 = uv('bersih', .5, .5), nol = [0, 0, 0, 0];
  const quad = (q, P, N, c, { j = nol, uj, a = nol, g } = {}) => { const o = q.p.length / 3, e = [0, 1, 2].map(k => P[1][k] - P[0][k]), f = [0, 1, 2].map(k => P[2][k] - P[0][k]), s = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2]; P.forEach((v, k) => { const t = g ? g[k] : 1; q.p.push(...v); q.n.push(...N); q.u.push(...U0); q.c.push(c[0] * t, c[1] * t, c[2] * t); q.j.push(j[0], j[1], uj ? uj[k][0] : j[2], uj ? uj[k][1] : j[3]); q.a.push(...(Array.isArray(a[0]) ? a[k] : a)); }); s > 0 ? q.i.push(o, o + 1, o + 2, o, o + 2, o + 3) : q.i.push(o, o + 2, o + 1, o, o + 3, o + 2); };
  const PUTIH = [.80, .80, .79], AMBANG = [.62, .61, .58], MERAH = [.36, .040, .055], KISI = [.150, .058, .046], GELAP = [.030, .026, .024], PIPA = [.60, .60, .57];
  // muka tegak menghadap s di x tetap; TB = dinding bercat pita (jenis 8 di shader)
  const TB = { j: [8, 0, 0, 0] }, tegak = (s, x, z0, z1, y0, y1, c, o) => y1 - y0 > .01 && quad(M, [[s * x, y0, z0], [s * x, y0, z1], [s * x, y1, z1], [s * x, y1, z0]], [s, 0, 0], c, o);
  const kotak = (s, x0, x1, y0, y1, z0, z1, c, { bawah = true, atas = true, o } = {}) => { tegak(s, x1, z0, z1, y0, y1, c, o); for (const [z, n] of [[z0, -1], [z1, 1]]) quad(M, [[s * x0, y0, z], [s * x1, y0, z], [s * x1, y1, z], [s * x0, y1, z]], [0, 0, n], c, o); if (atas) quad(M, [[s * x0, y1, z0], [s * x1, y1, z0], [s * x1, y1, z1], [s * x0, y1, z1]], [0, 1, 0], c, o); if (bawah) quad(M, [[s * x0, y0, z0], [s * x1, y0, z0], [s * x1, y0, z1], [s * x0, y0, z1]], [0, -1, 0], c.map(v => v * .6), o); };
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
        for (let k = 0; k < 4; k++) { ac(s, LB, k * LT + (k ? .12 : .18), z(.87), k ? .10 : .34); ac(s, X2, k * LT + .14, z(.31), k ? .05 : .16); if (k) for (const [f, x] of [[.345, X2], [.655, X2], [.13, LB]]) for (const e of [-1, 1]) { const y = k * LT + .82, c = z(f) + e * .17, w = .14, x1 = s * (x + .05); kain([[x1 + s * .03, y - .58, c - w], [x1 + s * .03, y - .58, c + w], [x1, y, c + w], [x1, y, c - w]], [s, 0, 0], .035, [x1, y, c]); } } }
      kotak(s, LB, LB + .34, .3, 15.95, h * SIRIP0 - .23, h * SIRIP0 + .23, MERAH, {}); }
    // mahkota merah: lebih tinggi dari badan lamanya, ambang bawahnya di atas jendela lantai empat
    { const x0 = 7.6, x1 = X2 + .10, y0 = 12.02, y1 = 15.85; kotak(s, x0, x1, y0, y1, -TGH - .04, TGH + .04, MERAH.map(v => v * .80)); tegak(-s, -x0, -TGH, TGH, 13.7, y1, PUTIH.map(v => v * .8)); for (const e of [-1, 1]) { kotak(s, x1, x1 + .16, y0, y1 + .08, e * SIRIP0 - .24, e * SIRIP0 + .24, MERAH); kotak(s, x1, x1 + .16, y0, y1 + .08, e * (TGH - .78) - .66, e * (TGH - .78) + .66, MERAH); } kotak(s, x0 - .04, x1 + .06, y1, y1 + .07, -TGH - .08, TGH + .08, [.40, .30, .28]); }
    // atap: tepi panjang menaungi teluk, tepi pendek di atas sirip
    for (const h of [-1, 1]) { const Z = [[TGH - .05, SIRIP0 + KALA * .88, 1]]; for (let i = 0; i < 3; i++) { if (i) Z.push([SIRIP0 + KALA * (i + .12), SIRIP0 + KALA * (i + .88), 1]); Z.push([SIRIP0 + KALA * (i + .88), i < 2 ? SIRIP0 + KALA * (i + 1.12) : PJG + .7, 0]); }
      const N = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })([s * MRG, 1, 0]), LIS = [.20, .035, .038];
      for (const [z0, z1, p] of Z) { const e = LB + (p ? 1.22 : .52), a = h * z0, b = h * z1, y = atapY(e) + .1; quad(A, [[0, BUB + .1, a], [0, BUB + .1, b], [s * e, y, b], [s * e, y, a]], N, [1, 1, 1], { g: [1.02, 1.02, .93, .93] });
        tegak(s, e, Math.min(a, b), Math.max(a, b), y - .2, y, LIS); quad(M, [[s * (LB - .1), atapY(LB - .1) - .1, a], [s * (LB - .1), atapY(LB - .1) - .1, b], [s * e, y - .2, b], [s * e, y - .2, a]], [0, -1, 0], [.20, .17, .15]); if (p) for (const c of [a, b]) for (const n of [-1, 1]) quad(M, [[s * LB, atapY(LB) + .1, c], [s * e, y, c], [s * e, y - .2, c], [s * LB, atapY(LB) - .1, c]], [0, 0, n], LIS); }
      const zu = h * (PJG + .7), e = LB + .52; quad(M, [[0, BUB + .12, zu], [s * e, atapY(e) + .12, zu], [s * e, atapY(e) - .16, zu], [0, BUB - .16, zu]], [0, 0, h], LIS); quad(M, [[0, BUB - .12, h * PJG], [0, BUB - .12, zu], [s * e, atapY(e) - .14, zu], [s * e, atapY(e) - .14, h * PJG]], [0, -1, 0], [.26, .23, .21]); } }
  // balkon tangga di kedua ujung: jemuran dan AC
  for (const h of [-1, 1]) for (let k = 1; k < 4; k++) for (let i = 0; i < 5; i++) { const x = -1.2 + i * .46, y = k * LT + 1.0, z = h * (PJG + 1.42), w = .17; kain([[x - w, y - .72, z], [x + w, y - .72, z], [x + w, y, z], [x - w, y, z]], [0, 0, h], .30, [x, y, z]); }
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
	float jH = fract( sin( dot( vec3( jO, jm.y ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ), jU = fract( sin( dot( jO, vec2( 41.37, 17.93 ) ) ) * 9271.31 ), jA = jm.x == 2.0 && jH < .10 + .16 * jU ? .22 + .5 * fract( jH * 311.7 ) : 0.0;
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
		vec3 r = vec3( .0105, .0100, .0098 ) * ( .7 + .9 * smoothstep( - .5, .5, - vJu.y / z.y ) ); float ty = vJk.z * .34 + .20, lp = .5 + .5 * sin( vJu.x * 78.0 + j2 * 9.0 + 2.2 * sin( vJu.x * 21.0 + j3 * 6.0 ) );
		if ( j1 < ty ) { vec3 t = j2 < .34 ? vec3( .17, .150, .115 ) : j2 < .52 ? vec3( .13, .135, .135 ) : j2 < .66 ? vec3( .125, .078, .062 ) : j2 < .80 ? vec3( .062, .085, .098 ) : j2 < .9 ? vec3( .085, .095, .062 ) : vec3( .22, .215, .20 ); float tp = j3 < .45 ? 1.0 : j3 < .75 ? step( ( j2 - .5 ) * z.x * .5, vJu.x * ( j2 > .5 ? 1.0 : - 1.0 ) + z.x * .02 ) : step( z.y * ( j2 - .55 ), vJu.y ); r = mix( r, t * ( .30 + .42 * lp ), tp * .85 ); }
		if ( ! bs && j3 > .90 && vJu.y < - z.y * .24 ) r = mix( r, vec3( .10, .09, .08 ) * ( .4 + j2 ), step( abs( vJu.x - ( j1 - .5 ) * .3 ), .10 + .09 * j2 ) * .8 ); // barang di ambang
		diffuseColor.rgb = mix( r, vec3( .030, .026, .024 ), bk ); jKaca = 1.0 - bk * .8; }
	else if ( vJk.x == 4.0 ) { diffuseColor.rgb *= .72 + .34 * j1; if ( abs( vJu.x ) < 1.0 ) { float d = length( vJu - vec2( - .08, 0.0 ) ), kp = 1.0 - smoothstep( .215, .215 + jw, d ), rg = smoothstep( .3, .7, abs( fract( d * 26.0 ) - .5 ) * 2.0 ); rg = mix( rg, .5, smoothstep( .012, .03, jw ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .045, .047, .05 ) * ( .6 + 1.5 * rg ), kp ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .20, .13, .08 ), .28 * j2 * smoothstep( .1, - .28, vJu.y ) ); } }
	else if ( vJk.x == 5.0 ) { vec3 k = j1 < .2 ? vec3( .58, .57, .54 ) : j1 < .36 ? vec3( .045, .060, .11 ) : j1 < .50 ? vec3( .035, .035, .038 ) : j1 < .62 ? vec3( .30, .055, .05 ) : j1 < .74 ? vec3( .13, .20, .24 ) : j1 < .86 ? vec3( .27, .24, .17 ) : vec3( .10, .15, .09 ); diffuseColor.rgb *= k * ( .78 + .30 * sin( vJu.x * 14.0 + j2 * 6.0 ) * sin( vJu.x * 5.0 + j3 * 6.0 ) ); if ( vJu.y < ( j2 - .35 ) * .5 || abs( vJu.x - .5 ) > .5 - .10 * step( vJu.y, .62 ) ) discard; }
	else if ( vJk.x > 7.5 ) { // cat dinding berpita: putih, abu muda, putih kusam, abu di kaki; tiap gedung umurnya beda
		float y = vJp.y, w = fwidth( y ), a = smoothstep( 9.02 - w, 9.02 + w, y ), b = smoothstep( 5.92 - w, 5.92 + w, y ), c = smoothstep( 2.98 - w, 2.98 + w, y ), d = smoothstep( .34 - w, .34 + w, y ); vec3 k = mix( mix( mix( vec3( .33, .345, .36 ), vec3( .90, .895, .875 ), c ), vec3( .715, .735, .745 ), b ), vec3( .98, .975, .955 ), a ); k = mix( vec3( .14, .14, .14 ), k, d );
		diffuseColor.rgb *= k * mix( vec3( 1.0 ), vec3( .90, .885, .85 ), vJk.z ); float g = min( min( abs( y - 9.02 ), abs( y - 5.92 ) ), abs( y - 2.98 ) ); diffuseColor.rgb *= 1.0 - .22 * ( 1.0 - smoothstep( .012, .03 + w, g ) ) * ( 1.0 - smoothstep( .06, .2, w ) );
		diffuseColor.rgb *= 1.0 - .30 * smoothstep( .9, .0, 12.4 - y ) - .12 * smoothstep( 1.2, .2, y ); } }`);
}
