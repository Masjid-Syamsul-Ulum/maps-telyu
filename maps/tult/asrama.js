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
