// Sisi timur TULT dan parkiran motor, dicocokkan dengan rekaman drone (Juli sampai November 2026) dan foto satelit:
// tiga gedung di timur laut, saung di kebun, bangunan putih kecil di gerbang, pos kedua, dan motor yang parkir.
// Koordinat denah: x utara, z timur, meter.
const PUTIH = '#e3e4e3', KACA = '#23292d';

// gedung putih empat lantai (selesai dibangun), rumah beratap pelana, dan kos beratap limas
const G1 = [[72.8, -2.6], [68.7, -20.2], [79.3, -22.8], [83.6, -5.9]], G2 = [[84.6, -5.7], [81, -21.4], [89.6, -23.4], [93, -8]], G3 = [[93.6, -8.7], [90.2, -24.3], [103.2, -27.4], [106.2, -12.3]];

export async function bangun({ T, K, lantai, hp }) {
  const G = lantai(tanahTimur); G.add(...bangunanTimur(K).children, motorParkir(K, { T, hemat: hp })); return G;
}

function bangunanTimur(K) {
  const D = K.daerah('timur'), { R } = K;
  { // gedung putih: muka selatan berjendela tegak dan celah mendatar, lantai dasar sebagian terbuka
    const H = 14.2, tl = 3.45; D.dinding(G1, 0, H, [PUTIH, '#8b8e92', PUTIH, PUTIH]); D.bibir(G1, H - .7, H, .25, PUTIH); D.plat(G1, H - .55, '#3b3a3b');
    const s = D.mukaKe(G1, 0), k = s.L; for (let i = 0; i < 4; i++) { const y = i * tl + (i ? .15 : 0), h = i ? 2.75 : 2.6, tegak = u => s(u - .62, u + .62, y, y + h, '#1f2326', { b: 'kaca' }), celah = (a, b) => s(a, b, y + 1.45, y + 1.95, '#1f2326', { b: 'kaca' });
      // dihitung dari ujung timur (u = 0) ke barat
      if (i) { for (const u of [.055, .40, .60, .93]) tegak(k * (1 - [.93, .60, .40, .055][[.055, .40, .60, .93].indexOf(u)])); celah(k * .10, k * .19); celah(k * .21, k * .32); celah(k * .66, k * .76); celah(k * .78, k * .88); } else { s(k * .07, k * .36, 0, 2.9, '#2b2a29', { b: 'hias' }); s.kotak(k * .19, k * .215, 0, 2.9, .06, PUTIH); tegak(k * .43); tegak(k * .60); tegak(k * .93); celah(k * .68, k * .84); } }
    for (const y of [tl, tl * 2, tl * 3]) for (let i = 0; i < 4; i++) { const f = D.mukaKe(G1, i); f(0, f.L, y - .02, y + .03, '#a9aaa9'); }
    const t = D.mukaKe(G1, 3); for (let i = 1; i < 4; i++) { const y = i * tl + .15; t(t.L - 2.4, t.L - .8, y, y + 2.75, KACA, { b: 'kaca' }); t(t.L * .42, t.L * .42 + .3, y + .4, y + 2.2, KACA, { b: 'kaca' }); t(.5, 1.7, y, y + 2.75, KACA, { b: 'kaca' }); } t(.8, 3.4, 0, 2.7, '#2b2a29');
    const u = D.mukaKe(G1, 2); for (let i = 1; i < 4; i++) D.deret(u, 5, 1.1, i * tl + .3, 2.4, { kusen: null });
    D.kotak(77.2, -12.4, 4.4, 4, H - .6, H + 2.5, .24, PUTIH); D.tabung(74.6, -8.4, .55, H - .5, H + 1, '#2c4f86'); }
  { // rumah pelana tiga lantai di atas parkir: muka timur berornamen kelabu
    const y0 = 2.8, H = 10.4; D.dinding(G2, y0, H, '#dcdddb'); D.plat(G2, y0, '#7c7a76', { turun: true }); D.limas(G2, H, 2.6, '#4b403c', { pelana: true, ujung: '#dcdddb', lebih: .35, sejajar: 0 });
    const g = D.geser(G2, -.5); for (const p of [...g, [(g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2], [(g[2][0] + g[3][0]) / 2, (g[2][1] + g[3][1]) / 2]]) D.kotak(...p, .4, .4, -.3, y0, .24, '#c9cac8', { atap: false }); D.dinding(D.geser(G2, -1.2), 0, y0, '#8d8a85', { lewat: [3] });
    const f = D.mukaKe(G2, 3), k = f.L; f(k * .30, k * .70, y0 + .4, H - .1, '#5f5b58'); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) f(k * .30 + (i + .5 + (j % 2 ? .12 : -.12)) * k * .1 - .22, k * .30 + (i + .5 + (j % 2 ? .12 : -.12)) * k * .1 + .22, y0 + .7 + j * .78, y0 + 1.15 + j * .78, '#a7a29c', { maju: .05 });
    for (let i = 0; i < 2; i++) for (const u of [.14, .86]) { f(k * u - .55, k * u + .55, y0 + .9 + i * 3.5, y0 + 3 + i * 3.5, KACA, { b: 'kaca' }); f.kotak(k * u - .7, k * u + .7, y0 + .75 + i * 3.5, y0 + .85 + i * 3.5, .5, '#cfd0ce'); }
    for (const i of [0, 2]) { const s = D.mukaKe(G2, i); for (let j = 0; j < 2; j++) D.deret(s, 4, 1.1, y0 + 1 + j * 3.5, 1.5, { kaca: KACA }); } D.deret(D.mukaKe(G2, 1), 3, 1.2, y0 + 1, 1.5, { kaca: KACA }); }
  { // kos: panel cokelat bermotif di muka timur, kisi abu di utara, atap limas di balik tembok
    const H = 11.2; D.dinding(G3, 0, H + .9, '#d6d7d5'); D.dinding(D.geser(G3, -.3), H - 1.2, H + .9, '#c4c5c3', { dalam: true }); D.plat(D.geser(G3, -.3), H - 1.2, '#8c8a86'); D.limas(D.geser(G3, -1.6), H - .6, 3.2, '#463c39', { lebih: .3 });
    const f = D.mukaKe(G3, 3), k = f.L; f.kotak(k * .22, k * .97, 2.9, H - .4, .35, '#5d4a42'); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const u = k * .22 + (i + .5) * k * .75 / 9, v = 3.3 + j * .84, d = .16 + .10 * ((i + j) % 3); f(u - d, u + d, v, v + .42, '#8a7468', { maju: .40 }); } f(k * .3, k * .9, 0, 2.7, '#33302e');
    const u = D.mukaKe(G3, 2); for (let j = 0; j < 8; j++) u.kotak(.6, u.L - .6, 2.2 + j * 1.12, 2.85 + j * 1.12, .16, j % 2 ? '#aeb4b8' : '#c3c8cb'); for (const i of [0, 1]) { const s = D.mukaKe(G3, i); for (let j = 0; j < 3; j++) D.deret(s, 5, 1.1, 1.2 + j * 3.4, 1.5, { kaca: KACA }); } }
  { // saung lapuk di kebun: tiang beton, atap pelana papan
    const p = D.sudut(51.4, 13.7, 13.6, 5.6, -.06); for (let i = 0; i <= 4; i++) for (const e of [-1, 1]) { const q = [51.4 + (-6.4 + i * 3.2), 13.7 + e * 2.5 + (6.4 - i * 3.2) * .06]; D.kotak(...q, .24, .24, -.3, 2.6, 0, '#8f897e', { atap: false }); } D.limas(p, 2.5, 2.9, '#8d7f74', { b: 'seng', pelana: true, ujung: '#5e554c', lebih: .6 }); D.kotak(47.6, 13.9, 4.6, 4.4, -.3, 2.4, -.06, '#77706a', { atap: false }); }
  { // bangunan putih di sebelah gerbang barat: atap datar, teras kecil, sayap bergenteng
    D.gedung(D.sudut(-24.6, 28.4, 6.4, 5.2, .04), 0, 3.5, '#e4e4e0', { atap: '#5b5550' }); D.kotak(-24.6, 28.4, 7, 5.8, 3.5, 3.72, .04, '#dadad5'); const f = D.mukaKe(D.sudut(-24.6, 28.4, 6.4, 5.2, .04), 0); f(.9, 2, 0, 2.2, '#7b2430'); f(3.1, 5.4, .9, 2.2, KACA, { b: 'kaca' }); f.kotak(.3, 2.8, 2.5, 2.65, 1.3, '#e4e4e0'); f.kotak(0, 6.4, 0, .16, 1.4, '#7f2a30');
    const q = D.sudut(-33.4, 29.4, 10, 6, .04); D.dinding(q, 0, 2.9, '#dcdcd6'); D.limas(q, 2.9, 1.9, '#7a4638', { lebih: .6 }); D.deret(D.mukaKe(q, 0), 3, 1.3, 1, 1.1, { kaca: KACA }); for (const x of [-30.6, -28.6]) { D.kotak(x, 33.4, 1.4, 1.4, 2.9, 3.9, 0, '#8d8a85'); D.tabung(x, 33.4, .62, 3.9, 5.2, '#a4452f'); } }
  { // pos kedua di mulut jalan selatan: badan merah, jendela lebar, atap limas putih
    const p = D.sudut(-1.2, 77.8, 2.6, 2.4, .12); D.dinding(p, 0, 1.15, '#a3242c'); D.dinding(D.geser(p, -.08), 1.15, 2.4, '#d9dad8'); for (let i = 0; i < 4; i++) D.deret(D.mukaKe(D.geser(p, -.08), i), 1, 1.7, 1.25, .95, { kaca: KACA }); D.limas(p, 2.4, 1, '#d5d6d3', { b: 'seng', lebih: .5 });
    for (const [x, z, r] of [[1.9, 76, .3], [-4.2, 80.6, 0], [-6.4, 80.9, .1], [-10.2, 81.2, -.1], [1.4, 82.4, 1.3]]) { D.kotak(x, z, 1.25, .42, -.1, .5, r, '#c2371f'); D.kotak(x, z, 1.1, .26, .5, .82, r, '#c2371f'); } }
  // lampu sorot kecil dan kerucut jalan di parkiran motor
  D.tabung(-14.2, 47.2, .05, -.2, 4.6, '#3a3c3e', { n: 6 }); D.kotak(-14.2, 47.2, .9, .3, 4.5, 4.8, 0, '#26282a', { bawah: true });
  for (let i = 0; i < 7; i++) D.tabung(-17 + i * 1.7, 48 + (i % 2) * .5, .17, 0, .62, '#c8431f', { n: 6, r1: .03 });
  return D.jadi();
}

// deret motor di foto satelit: [x awal, x akhir, z, isi 0..1]; motor menghadap sumbu z
const DERET = [[-18.5, -8.5, 43.6, .8], [-18.5, -8.5, 47, .7], [-29.5, -23, 51, .8], [-14, 4.6, 50.6, .8], [-30, 3.6, 54.4, .7], [-30, 3, 59.4, .75], [-30, 2.6, 61.8, .7], [-19, 2, 65.6, .8], [-30, -21, 65.6, .6], [-30, 1.4, 69.6, .7], [-16, .6, 73.8, .75], [-15, -3.4, 76.4, .6], [-46, -3, 84.4, .55], [-47, -4, 88.6, .6], [-46, -5, 92.6, .45]];
function motorParkir(K, { T, hemat = false }) {
  const { R, rnd } = K, p = [], c = [], ix = [], sudut = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  const tri = (a, b, d, w) => { const o = p.length / 3; for (const v of [a, b, d]) { p.push(...v); c.push(...w); } ix.push(o, o + 1, o + 2); };
  const badan = (rusuk, w) => { // potongan melintang berurutan dari ekor ke depan: [z, yBawah, yAtas, setengahLebar]
    for (let i = 0; i < rusuk.length - 1; i++) { const [z0, a0, b0, h0] = rusuk[i], [z1, a1, b1, h1] = rusuk[i + 1], A = [[-h0, a0, z0], [h0, a0, z0], [h0 * .8, b0, z0], [-h0 * .8, b0, z0]], B = [[-h1, a1, z1], [h1, a1, z1], [h1 * .8, b1, z1], [-h1 * .8, b1, z1]]; for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; tri(A[k], B[m], A[m], w); tri(A[k], B[k], B[m], w); } } const f = (r, s) => { const [z, a, b, h] = r, q = [[-h, a, z], [h, a, z], [h * .8, b, z], [-h * .8, b, z]]; s > 0 ? (tri(q[0], q[1], q[2], w), tri(q[0], q[2], q[3], w)) : (tri(q[0], q[2], q[1], w), tri(q[0], q[3], q[2], w)); }; f(rusuk[0], -1); f(rusuk.at(-1), 1); };
  const CAT = [1, 1, 1], HITAM = [.03, .03, .034];
  for (const z of [-.62, .62]) for (const s of [-1, 1]) for (let i = 1; i < 7; i++) { const q = j => [s * .055, .28 + sudut[j][1] * .28, z + sudut[j][0] * .28]; s > 0 ? tri(q(0), q(i + 1), q(i), HITAM) : tri(q(0), q(i), q(i + 1), HITAM); }
  for (const z of [-.62, .62]) for (let i = 0; i < 8; i++) { const a = sudut[i], b = sudut[(i + 1) % 8], q = (e, s) => [s * .055, .28 + e[1] * .28, z + e[0] * .28]; tri(q(a, -1), q(b, 1), q(b, -1), HITAM); tri(q(a, -1), q(a, 1), q(b, 1), HITAM); }
  badan([[-.82, .52, .70, .07], [-.55, .38, .74, .14], [-.12, .32, .70, .15], [.02, .30, .42, .14], [.30, .30, .42, .14], [.36, .30, .84, .17], [.52, .52, .98, .13], [.60, .74, .94, .06]], CAT);
  badan([[-.76, .72, .80, .11], [-.40, .73, .82, .13], [-.06, .69, .76, .10]], HITAM); badan([[.36, .98, 1.02, .30], [.42, .98, 1.03, .30]], HITAM);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  const letak = []; for (const [a, b, z, isi] of DERET) for (let x = a; x <= b; x += .78) if (rnd() < isi * (hemat ? .6 : 1)) letak.push([x + R(-.08, .08), z + R(-.18, .18), (rnd() < .5 ? 0 : Math.PI) + R(-.12, .12)]);
  for (let i = 0; i < 24; i++) if (rnd() < .8) letak.push([-39.2 + R(-.4, .4), 53 + i * 1.02, Math.PI / 2 + R(-.12, .12)]);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .1 }), letak.length), o = new T.Object3D(), w = new T.Color(), WN = ['#1b1d20', '#202327', '#2a2d31', '#8f9499', '#b9bcbd', '#6e1a20', '#7f1c22', '#1c2c48', '#3b4148', '#15171a', '#a7aaa9'];
  letak.forEach(([x, z, r], i) => { o.position.set(x, .02, z); o.rotation.set(0, r, .10); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, w.set(WN[rnd() * WN.length | 0])); }); m.name = 'skuter'; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}

// lantai: beton parkiran motor bersudut bulat, jalur paving di sekelilingnya, tanah kerikil di selatan, dan depan tiga gedung
function tanahTimur({ datar, kanstin }) {
  const lot = [[-6.4, 40.8], [6.1, 41.2], [5.4, 47.6], [3.6, 56.8], [1.5, 70.3], [.4, 76.6], [-26, 77.4], [-29.4, 75.9], [-31, 73], [-31, 49], [-24.6, 48.8], [-24.6, 41]];
  datar(4, 2, [[-49, 79], [-33, 80.5], [-1, 81.5], [-4.2, 97.5], [-49, 97.5]], .0, { sd: 27 }); datar(0, 2, [[1, 73], [-.3, 81.4], [-30, 81.6], [-34.4, 79], [-36, 74.6], [-36, 48.4], [-30.6, 48.6], [-30.6, 73], [-26, 77]], .012, { sd: 9 });
  datar(7, 0, lot, .024, { e: () => [3, 3], sd: 1 }); kanstin([[-31.1, 49.2], [-31.1, 73], [-29.5, 76], [-26, 77.5], [-4.4, 77]], false, { jenis: 1, h: .12, w: .14, bl: 1.2, sisi: 1, sd: 21 });
  datar(7, 0, [[24.8, 13.2], [40, 9.8], [60, 5], [80, -.4], [104.6, -6.2], [106.6, -12], [93.4, -8.4], [84.4, -5.4], [73, -2.2], [60, 0], [44, 4]], .02, { e: () => [3, 3], sd: 1 });
}
