// Sisi timur TULT dan parkiran motor, dicocokkan dengan rekaman drone (Juli sampai November 2026) dan foto satelit:
// tiga gedung di timur laut, saung di kebun, bangunan putih kecil di gerbang, pos kedua, dan motor yang parkir.
// Koordinat denah: x utara, z timur, meter.
import { motorParkir, deretMotor } from './motor.js';
import { rimbunAsrama, gundulAsrama } from './asrama.js';
const PUTIH = '#e3e4e3', KACA = '#23292d';

// gedung putih empat lantai (selesai dibangun), rumah beratap pelana, dan kos beratap limas
const G1 = [[72.8, -2.6], [68.7, -20.2], [79.3, -22.8], [83.6, -5.9]], G2 = [[84.6, -5.7], [81, -21.4], [89.6, -23.4], [93, -8]], G3 = [[93.6, -8.7], [90.2, -24.3], [103.2, -27.4], [106.2, -12.3]];

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const G = await lantai(tanahTimur); await jeda(); G.add(...(await bangunanTimur(K)).children); await jeda(); G.add(motorParkir(K, T, await letakMotor(K)));
  if (!K.ringkas) { await jeda(); const { nodaLot, pohonLot } = await import('./lotselatan.js'), A = rimbunAsrama(); G.add(nodaLot(T, gundulAsrama()), tanam('peneduhasrama', 'peneduhjauh', [...A.besar, ...pohonLot()])); await jeda(); G.add(tanam('pohonasrama', 'pohonhalaman', A.kecil)); } return G;
}

async function bangunanTimur(K) {
  const D = K.daerah('timur'), { R } = K;
  await K.jeda(); { // gedung putih: muka selatan berjendela tegak dan celah mendatar, lantai dasar sebagian terbuka
    const H = 14.2, tl = 3.45; D.dinding(G1, 0, H, [PUTIH, '#8b8e92', PUTIH, PUTIH]); D.bibir(G1, H - .7, H, .25, PUTIH); D.plat(G1, H - .55, '#3b3a3b');
    if (K.ringkas) {
    const s = D.mukaKe(G1, 0), k = s.L; for (let i = 0; i < 4; i++) { const y = i * tl + (i ? .15 : 0), h = i ? 2.75 : 2.6, tegak = u => s(u - .62, u + .62, y, y + h, '#1f2326', { b: 'kaca' }), celah = (a, b) => s(a, b, y + 1.45, y + 1.95, '#1f2326', { b: 'kaca' });
      // dihitung dari ujung timur (u = 0) ke barat
      if (i) { for (const u of [.055, .40, .60, .93]) tegak(k * (1 - [.93, .60, .40, .055][[.055, .40, .60, .93].indexOf(u)])); celah(k * .10, k * .19); celah(k * .21, k * .32); celah(k * .66, k * .76); celah(k * .78, k * .88); } else { s(k * .07, k * .36, 0, 2.9, '#2b2a29', { b: 'hias' }); s.kotak(k * .19, k * .215, 0, 2.9, .06, PUTIH); tegak(k * .43); tegak(k * .60); tegak(k * .93); celah(k * .68, k * .84); } }
    for (const y of [tl, tl * 2, tl * 3]) for (let i = 0; i < 4; i++) { const f = D.mukaKe(G1, i); f(0, f.L, y - .02, y + .03, '#a9aaa9'); }
    const t = D.mukaKe(G1, 3); for (let i = 1; i < 4; i++) { const y = i * tl + .15; t(t.L - 2.4, t.L - .8, y, y + 2.75, KACA, { b: 'kaca' }); t(t.L * .42, t.L * .42 + .3, y + .4, y + 2.2, KACA, { b: 'kaca' }); t(.5, 1.7, y, y + 2.75, KACA, { b: 'kaca' }); } t(.8, 3.4, 0, 2.7, '#2b2a29');
    const u = D.mukaKe(G1, 2); for (let i = 1; i < 4; i++) D.deret(u, 5, 1.1, i * tl + .3, 2.4, { kusen: null });
    } else gedungPutih(D, G1, H, tl, () => R(.75, 1.25));
    D.kotak(77.2, -12.4, 4.4, 4, H - .6, H + 2.5, .24, PUTIH); D.tabung(74.6, -8.4, .55, H - .5, H + 1, '#2c4f86'); }
  await K.jeda(); { // rumah pelana tiga lantai di atas parkir: muka timur berornamen kelabu
    const y0 = 2.8, H = 10.4; D.dinding(G2, y0, H, '#dcdddb'); D.plat(G2, y0, '#7c7a76', { turun: true }); D.limas(G2, H, 2.6, '#4b403c', { pelana: true, ujung: '#dcdddb', lebih: .35, sejajar: 0 });
    const g = D.geser(G2, -.5); for (const p of [...g, [(g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2], [(g[2][0] + g[3][0]) / 2, (g[2][1] + g[3][1]) / 2]]) D.kotak(...p, .4, .4, -.3, y0, .24, '#c9cac8', { atap: false }); D.dinding(D.geser(G2, -1.2), 0, y0, '#8d8a85', { lewat: [3] });
    const f = D.mukaKe(G2, 3), k = f.L; f(k * .30, k * .70, y0 + .4, H - .1, '#5f5b58'); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) f(k * .30 + (i + .5 + (j % 2 ? .12 : -.12)) * k * .1 - .22, k * .30 + (i + .5 + (j % 2 ? .12 : -.12)) * k * .1 + .22, y0 + .7 + j * .78, y0 + 1.15 + j * .78, '#a7a29c', { maju: .05 });
    for (let i = 0; i < 2; i++) for (const u of [.14, .86]) { f(k * u - .55, k * u + .55, y0 + .9 + i * 3.5, y0 + 3 + i * 3.5, KACA, { b: 'kaca' }); f.kotak(k * u - .7, k * u + .7, y0 + .75 + i * 3.5, y0 + .85 + i * 3.5, .5, '#cfd0ce'); }
    for (const i of [0, 2]) { const s = D.mukaKe(G2, i); for (let j = 0; j < 2; j++) D.deret(s, 4, 1.1, y0 + 1 + j * 3.5, 1.5, { kaca: KACA }); } D.deret(D.mukaKe(G2, 1), 3, 1.2, y0 + 1, 1.5, { kaca: KACA }); }
  await K.jeda(); { // kos: panel cokelat bermotif di muka timur, kisi abu di utara, atap limas di balik tembok
    const H = 11.2; D.dinding(G3, 0, H + .9, '#d6d7d5'); D.dinding(D.geser(G3, -.3), H - 1.2, H + .9, '#c4c5c3', { dalam: true }); D.plat(D.geser(G3, -.3), H - 1.2, '#8c8a86'); D.limas(D.geser(G3, -1.6), H - .6, 3.2, '#463c39', { lebih: .3 });
    const f = D.mukaKe(G3, 3), k = f.L; f.kotak(k * .22, k * .97, 2.9, H - .4, .35, '#5d4a42'); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const u = k * .22 + (i + .5) * k * .75 / 9, v = 3.3 + j * .84, d = .16 + .10 * ((i + j) % 3); f(u - d, u + d, v, v + .42, '#8a7468', { maju: .40 }); } f(k * .3, k * .9, 0, 2.7, '#33302e');
    const u = D.mukaKe(G3, 2); for (let j = 0; j < 8; j++) u.kotak(.6, u.L - .6, 2.2 + j * 1.12, 2.85 + j * 1.12, .16, j % 2 ? '#aeb4b8' : '#c3c8cb'); for (const i of [0, 1]) { const s = D.mukaKe(G3, i); for (let j = 0; j < 3; j++) D.deret(s, 5, 1.1, 1.2 + j * 3.4, 1.5, { kaca: KACA }); } }
  await K.jeda(); { // saung lapuk di kebun: tiang beton, atap pelana papan
    const p = D.sudut(51.4, 13.7, 13.6, 5.6, -.06); for (let i = 0; i <= 4; i++) for (const e of [-1, 1]) { const q = [51.4 + (-6.4 + i * 3.2), 13.7 + e * 2.5 + (6.4 - i * 3.2) * .06]; D.kotak(...q, .24, .24, -.3, 2.6, 0, '#8f897e', { atap: false }); } D.limas(p, 2.5, 2.9, '#8d7f74', { b: 'seng', pelana: true, ujung: '#5e554c', lebih: .6 }); D.kotak(47.6, 13.9, 4.6, 4.4, -.3, 2.4, -.06, '#77706a', { atap: false }); }
  await K.jeda(); { // bangunan putih di sebelah gerbang barat: atap datar, teras kecil, sayap bergenteng
    D.gedung(D.sudut(-24.6, 28.4, 6.4, 5.2, .04), 0, 3.5, '#e4e4e0', { atap: '#5b5550' }); D.kotak(-24.6, 28.4, 7, 5.8, 3.5, 3.72, .04, '#dadad5'); const f = D.mukaKe(D.sudut(-24.6, 28.4, 6.4, 5.2, .04), 0); f(.9, 2, 0, 2.2, '#7b2430'); f(3.1, 5.4, .9, 2.2, KACA, { b: 'kaca' }); f.kotak(.3, 2.8, 2.5, 2.65, 1.3, '#e4e4e0'); f.kotak(0, 6.4, 0, .16, 1.4, '#7f2a30');
    const q = D.sudut(-33.4, 29.4, 10, 6, .04); D.dinding(q, 0, 2.9, '#dcdcd6'); D.limas(q, 2.9, 1.9, '#7a4638', { lebih: .6 }); D.deret(D.mukaKe(q, 0), 3, 1.3, 1, 1.1, { kaca: KACA }); for (const x of [-30.6, -28.6]) { D.kotak(x, 33.4, 1.4, 1.4, 2.9, 3.9, 0, '#8d8a85'); D.tabung(x, 33.4, .62, 3.9, 5.2, '#a4452f'); } }
  await K.jeda(); { // pos kedua di mulut jalan selatan: badan merah, jendela lebar, atap limas putih
    const p = D.sudut(-1.2, 77.8, 2.6, 2.4, .12); D.dinding(p, 0, 1.15, '#a3242c'); D.dinding(D.geser(p, -.08), 1.15, 2.4, '#d9dad8'); for (let i = 0; i < 4; i++) D.deret(D.mukaKe(D.geser(p, -.08), i), 1, 1.7, 1.25, .95, { kaca: KACA }); D.limas(p, 2.4, 1, '#d5d6d3', { b: 'seng', lebih: .5 });
    for (const [x, z, r] of [[-2.6, 80.4, .1], [-4.2, 80.6, 0], [-6.4, 80.9, .1], [-10.2, 81.2, -.1], [-3.6, 83.2, 1.3]]) { D.kotak(x, z, 1.25, .42, -.1, .5, r, '#c2371f'); D.kotak(x, z, 1.1, .26, .5, .82, r, '#c2371f'); } }
  if (!K.ringkas) { await K.jeda(); isiTimur(D); await K.jeda(); (await import('./lotselatan.js')).selatanLot(D); }
  // lampu sorot kecil dan kerucut jalan di parkiran motor
  await K.jeda(); D.tabung(-14.2, 47.2, .05, -.2, 4.6, '#3a3c3e', { n: 6 }); D.kotak(-14.2, 47.2, .9, .3, 4.5, 4.8, 0, '#26282a', { bawah: true });
  await K.jeda(); for (let i = 0; i < 7; i++) D.tabung(-17 + i * 1.7, 48 + (i % 2) * .5, .17, 0, .62, '#c8431f', { n: 6, r1: .03 });
  return D.jadi();
}

// deret motor di foto satelit: [x awal, x akhir, z, isi 0..1]; motor menghadap sumbu z
const DERET = [[-18.5, -8.5, 43.6, .8], [-18.5, -8.5, 47, .7], [-29.5, -23, 51, .8], [-14, 4.6, 50.6, .8], [-30, 3.6, 54.4, .7], [-30, 3, 59.4, .75], [-30, 2.6, 61.8, .7], [-19, 2, 65.6, .8], [-30, -21, 65.6, .6], [-30, 1.4, 69.6, .7], [-16, .6, 73.8, .75], [-15, -3.4, 76.4, .6], [-46, -3, 84.4, .55], [-47, -4, 88.6, .6], [-46, -5, 92.6, .45]];
async function letakMotor(K) {
  const { R, rnd } = K, letak = deretMotor(K, DERET);
  await K.jeda(); for (let i = 0; i < 24; i++) if (rnd() < .8) letak.push([-39.2 + R(-.4, .4), 53 + i * 1.02, Math.PI / 2 + R(-.12, .12)]);
  await K.jeda(); return letak;
}

// lantai: beton parkiran motor bersudut bulat, jalur paving di sekelilingnya, tanah kerikil di selatan, dan depan tiga gedung
async function tanahTimur({ datar, kanstin, jeda }) {
  const lot = [[-6.4, 40.8], [6.1, 41.2], [5.4, 47.6], [3.6, 56.8], [1.5, 70.3], [.4, 76.6], [-26, 77.4], [-29.4, 75.9], [-31, 73], [-31, 49], [-24.6, 48.8], [-24.6, 41]];
  await jeda(); datar(4, 2, [[-49, 79], [-33, 80.5], [-1, 81.5], [-4.2, 97.5], [-49, 97.5]], .0, { sd: 27 }); datar(0, 2, [[1, 73], [-.3, 81.4], [-30, 81.6], [-34.4, 79], [-36, 74.6], [-36, 48.4], [-30.6, 48.6], [-30.6, 73], [-26, 77]], .012, { sd: 9 });
  await jeda(); datar(7, 0, lot, .024, { e: () => [3, 3], sd: 1 }); kanstin([[-31.1, 49.2], [-31.1, 73], [-29.5, 76], [-26, 77.5], [-4.4, 77]], false, { jenis: 1, h: .12, w: .14, bl: 1.2, sisi: 1, sd: 21 });
  await jeda(); datar(7, 0, [[24.8, 13.2], [40, 9.8], [60, 5], [80, -.4], [104.6, -6.2], [106.6, -12], [93.4, -8.4], [84.4, -5.4], [73, -2.2], [60, 0], [44, 4]], .02, { e: () => [3, 3], sd: 1 });
}

// undian tetap dari letak, supaya deret acak bersama tidak bergeser
const h1 = (...q) => { const v = Math.sin(q.reduce((t, a, i) => t + a * (12.99 + 47.1 * i), 3.7)) * 43758.5; return v - Math.floor(v); };

// gedung putih: dinding tebal berlubang, kaca masuk 20 cm, ambang, tritisan, AC, talang, dan isi atap
function gedungPutih(D, p, H, tl, buang) {
  for (let i = 0; i < 15; i++) buang(); // jumlah undian jendela lama
  const T = .22, W = [['#dfe0de'], ['#8f9295'], ['#d9dad7'], ['#dddedc']].map(q => q[0]), F = [0, 1, 2, 3].map(i => D.mukaKe(p, i)), [s, u, b, t] = F, isi = [[], [], [], []], tambah = (i, a, z, v0, v1, o = {}) => isi[i].push([[a, z, v0, v1], o]);
  { const k = s.L; for (let i = 0; i < 4; i++) { const y = i * tl + (i ? .15 : 0), tegak = q => tambah(0, k * q - .62, k * q + .62, y + (i ? .12 : .02), y + 2.62, { palang: .72, bagi: 2 }), celah = (a, z) => tambah(0, k * a, k * z, y + 1.45, y + 1.98, { bagi: 3 }); if (i) { for (const q of [.07, .40, .60, .93]) tegak(q); celah(.13, .21); celah(.235, .34); celah(.66, .76); celah(.78, .88); } else { tambah(0, k * .07, k * .19, 0, 2.7, { gelap: 1 }); tambah(0, k * .215, k * .36, 0, 2.7, { gelap: 1 }); tegak(.43); tegak(.60); tegak(.93); celah(.68, .84); } } }
  for (let i = 1; i < 4; i++) { const y = i * tl + .15; for (const [a, z, o] of [[.5, 1.7, { palang: .7, bagi: 2 }], [t.L * .42, t.L * .42 + .5, { palang: .5 }], [t.L - 2.6, t.L - .9, { palang: .7, bagi: 2 }]]) tambah(3, a, z, y + .45, y + 2.6, o); for (let j = 0; j < 5; j++) { const c = b.L * (j + .5) / 5; if (h1(i, j, 7) > .12) tambah(2, c - .58, c + .58, y + .55, y + 2.45, { palang: .74, bagi: 2 }); } for (let j = 0; j < 4; j++) { const c = u.L * (j + .5) / 4; tambah(1, c - .4, c + .4, y + 1.1, y + 2.1, { bagi: 2 }); } }
  tambah(3, .8, 3.4, 0, 2.7, { gelap: 1 }); tambah(3, t.L * .5, t.L * .5 + 1, 0, 2.15, { pintu: 1 }); for (let j = 0; j < 4; j++) { const c = b.L * (j + .5) / 4; tambah(2, c - .5, c + .5, .9, 2.2, { bagi: 2 }); }
  F.forEach((f, i) => { D.kulit(f, isi[i].map(q => q[0]), 0, H, T, W[i]); f.kotak(-T, f.L + T, H, H + .09, T + .05, '#8f9090', { mulai: -.03 }); f(-T, f.L + T, 0, .42, '#77787a', { maju: T + .008 });
    isi[i].forEach(([q, o], j) => { const h = h1(i, j, 3); if (o.gelap) { f(q[0], q[1], q[2], q[3], '#1c1b1a', { maju: .015 }); for (let v = .2; v < 2.5; v += .16) if (i === 3) f(q[0], q[1], v, v + .02, '#3d3b38', { maju: .03 }); return; } if (o.pintu) { f(q[0], q[1], q[2], q[3], '#6a5240', { maju: .02 }); f.kotak(q[0] + .8, q[0] + .86, 1, 1.1, .05, '#b8b4a8', { mulai: .02 }); return; } D.jendela(f, q, T, { ...o, h });
      if (q[1] - q[0] < 1.5 && q[2] > 3 && (i > 1 || h < .5)) f.kotak(q[0] - .14, q[1] + .14, q[3] + .06, q[3] + .13, .42, '#b9bab6', { mulai: T }); if (h1(j, i, 9) < .24 && q[2] > 3 && q[1] - q[0] < 1.5) { const a = q[1] + .16, kena = (l, r) => isi[i].map(o => o[0]).filter(o => o[0] < r && o[1] > l), kaki = Math.max(.4, ...kena(a + .66, a + .78).filter(o => o[3] < q[2]).map(o => o[3] + .16)); if (a + .9 < f.L && !kena(a - .04, a + .86).some(o => o[2] < q[2] + .24 && o[3] > q[2] - .39)) { /* tidak menutup jendela sebelah, pipanya berhenti di atas jendela bawah */ f.kotak(a, a + .82, q[2] - .35, q[2] + .2, .3, '#b9bab4', { mulai: T + .06 }); f(a + .08, a + .52, q[2] - .28, q[2] + .13, '#45484a', { maju: T + .366 }); f.kotak(a + .7, a + .74, kaki, q[2] - .35, .04, '#c9c7be', { mulai: T }); } } });
    // sambungan lantai, talang, dan kabel yang ditempel
    for (let j = 1; j < 4; j++) f(-T, f.L + T, j * tl - .012, j * tl + .012, '#9b9c9a', { maju: T + .006 }); for (const q of i % 2 ? [.25, f.L - .35] : [f.L * (i ? .43 : .5), f.L - .3]) { f.kotak(q, q + .1, .1, H - .2, .1, i === 1 ? '#7d7f80' : '#c5c6c2', { mulai: T }); for (let y = 1; y < H; y += 2.1) f.kotak(q - .03, q + .13, y, y + .04, .12, '#85868a', { mulai: T }); } });
  // atap: ruang tangga berpintu, tandon di dudukan, pipa, AC, besi sisa cor, tali jemuran, noda genangan
  const y = H - .55; for (const [x, z, c, r] of [[74.8, -7.2, '#2c4f86', .62], [73.4, -8.2, '#b05a2c', .62], [79, -19, '#c9cac6', .55]]) { D.kotak(x, z, 1.4, 1.4, y, y + .8, .24, '#8e8c86'); D.tabung(x, z, r, y + .8, y + 2.3, c, { n: 14, r1: r * .94 }); D.tabung(x, z, r * .35, y + 2.3, y + 2.42, c, { n: 8 }); }
  const pt = D.mukaKe(D.sudut(77.2, -12.4, 4.4, 4, .24), 0, y); pt(1.2, 2.1, .1, 2.1, '#5c4a3c'); pt.kotak(1, 2.3, 2.2, 2.28, .7, '#a9aaa6'); D.kotak(77.2, -12.4, 5, 4.6, H + 2.5, H + 2.64, .24, '#b4b5b1', { bawah: true });
  for (const [a, z] of [[[71.6, -9], [76, -14.6]], [[74, -18.4], [80, -17]], [[80.6, -9.6], [77.6, -10.4]]]) D.balok([a[0], y + .1, a[1]], [z[0], y + .1, z[1]], .07, '#b9bab5'); for (let i = 0; i < 6; i++) { const x = 71.2 + i * 1.05, z = -17.6 - i * .28; D.kotak(x, z, .84, .34, y + .1, y + .72, .24, i % 3 ? '#b5b6b0' : '#8f918e'); }
  for (let i = 0; i < 14; i++) { const [x, z] = [73 + 9 * h1(i, 1), -21 + 15 * h1(i, 2)], q = .5 + 1.6 * h1(i, 3); D.plat(Array.from({ length: 7 }, (_, j) => [x + Math.cos(j * .9) * q * (.6 + .5 * h1(i, j)), z + Math.sin(j * .9) * q * (.6 + .5 * h1(j, i))]), y + .012 + i * .001, h1(i, 5) < .5 ? '#2b2a2a' : '#57544f'); }
  for (const f of [s, t]) for (let q = .6; q < f.L; q += 2.6) { const [x, z] = f.titik(q, -.1); for (const e of [-.06, .06]) D.balok([x + e, H, z], [x + e * 1.6 + .05 * (h1(q, e) - .5), H + .35 + .35 * h1(q, 4), z], .018, '#6b4030'); }
}

// perabot kecil di rumah, kos, saung, dan bangunan gerbang: talang, AC, tandon, jemuran, dan barang di kaki dinding
function isiTimur(D) {
  for (const [P, y0, H, n] of [[G2, 2.8, 10.4, 1], [G3, 0, 11.2, 2]]) for (const i of [0, 1, 2]) { const f = D.mukaKe(P, i); for (const q of [.18, f.L - .3]) { f.kotak(q, q + .09, y0, H - .1, .09, i === 1 ? '#8c8d8b' : '#bfc0bb', { mulai: .02 }); for (let y = y0 + 1; y < H; y += 1.9) f.kotak(q - .03, q + .12, y, y + .04, .11, '#77787a', { mulai: .02 }); }
    for (let j = 0; j < 4; j++) { const u = 1.2 + (f.L - 3) * h1(i, j, n), y = y0 + 3.05 + 3.4 * (j % 2); if (h1(j, n, i) < .6) { f.kotak(u, u + .8, y - .4, y + .14, .3, '#b4b5ae', { mulai: .08 }); f(u + .08, u + .5, y - .34, y + .08, '#45484a', { maju: .386 }); f.kotak(u + .68, u + .72, y0, y - .4, .035, '#c9c7be', { mulai: .02 }); } } for (const y of [y0 + 3.3, y0 + 6.8]) if (y < H) f.kotak(0, f.L, y, y + .09, .07, '#a9aaa6', { mulai: 0 }); f(0, f.L, H - .7 - .3 * h1(i, n), H - .02, '#a8a8a1', { maju: .012 }); }
  for (const [x, z, c] of [[98.5, -13, '#2f6da3'], [100.2, -12.7, '#b05a2c']]) { D.kotak(x, z, 1.3, 1.3, 10, 12.6, .24, '#8d8b86'); D.tabung(x, z, .6, 12.6, 14.1, c, { n: 12, r1: .56 }); }
  // lantai kolong rumah pelana: motor tidak ada, jadi hanya barang: papan, drum, tangga bambu
  for (let i = 0; i < 9; i++) { const x = 84.6 + 6 * h1(i, 2), z = -19 + 10 * h1(i, 4), q = h1(i, 6); q < .4 ? D.tabung(x, z, .28, -.1, .85, ['#2c4f7a', '#7d3a22', '#3b3d3e'][i % 3], { n: 9 }) : D.kotak(x, z, .5 + q, .4 + .4 * h1(i, 8), -.1, .3 + .5 * h1(i, 9), q * 3, ['#7c5b3c', '#8f8b82', '#5d3a2c'][i % 3]); }
  // saung: palang, papan yang copot, tumpukan genteng
  for (let i = 0; i < 4; i++) for (const e of [-1, 1]) D.balok([45 + i * 3.2, 2.35, 13.7 + e * 2.5 + (6.4 - i * 3.2) * .06], [48.2 + i * 3.2, 2.35, 13.7 + e * 2.5 + (3.2 - i * 3.2) * .06], .12, '#5d4a3b'); for (let i = 0; i < 7; i++) D.kotak(52 + 5 * h1(i, 3), 12.4 + 3 * h1(i, 5), .3 + h1(i, 7), .3, -.2, .1 + .5 * h1(i, 8), h1(i, 9) * 3, i % 2 ? '#7d3f2c' : '#6f6257');
  { const f = D.mukaKe(D.sudut(-24.6, 28.4, 6.4, 5.2, .04), 0); f.kotak(2.9, 5.6, 2.3, 2.38, .5, '#8f8c85'); f.kotak(6.1, 6.2, .1, 3.4, .1, '#b9bab5'); f.kotak(.2, .75, 1.4, 1.95, .16, '#a7a8a2'); for (const u of [3.08, 3.85, 4.62, 5.36]) f.kotak(u, u + .05, .9, 2.2, .09, '#d5d5cf', { mulai: .02 }); }
}
