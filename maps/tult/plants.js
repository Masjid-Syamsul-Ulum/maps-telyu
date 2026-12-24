// Vegetasi parkiran TULT. Satuan meter; X kanan, Z ke bawah peta, Y ke atas.
// Semua tanaman memakai satu atlas yang digambar di sini (bukan foto) dan satu material.
// hemat: true = untuk telepon, helai rumput pendek dikurangi (tajuk dan tikar jerami tetap)
import { pohonAsrama, diKompleks as diAsrama } from './asrama.js';
import { diKampus } from './kampus.js';
const diKompleks = (x, z) => diAsrama(x, z) || diKampus(x, z);
import { SEMAK_LINGKAR, POHON_LINGKAR } from './lingkar.js';
export function plants(T, { aniso = 8, hemat = false } = {}) {
  let seed = 7;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)], jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), { sin, cos, PI } = Math;
  const acak = (i, j) => { let t = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const derau = (x, z) => { const i = Math.floor(x), j = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(z - j), a = acak(i, j), b = acak(i + 1, j), c = acak(i, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + acak(i + 1, j + 1)) * u * v; };

  // ---------- atlas 2048 x 1024 (di HP setengahnya)
  const AW = 2048, AH = 1024, Q = aniso <= 4 ? .5 : 1, cv = document.createElement('canvas'); cv.width = AW * Q; cv.height = AH * Q;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(Q, Q); g.lineCap = g.lineJoin = 'round';
  const REG = { halus: [1024, 256, 256, 256], lebar: [1280, 256, 256, 256], mangga: [1536, 256, 256, 256], ungu: [1792, 256, 256, 256], tikar: [0, 512, 512, 512], tunas: [1792, 896, 128, 128], bunga: [1920, 896, 128, 128], jr0: [512, 512, 512, 192], jr1: [512, 704, 512, 192], kulit1: [512, 896, 512, 128],
    perdu: [1024, 512, 256, 256], pita: [1280, 512, 256, 256], heli: [1536, 512, 256, 256], tiang: [1792, 512, 256, 256], pisang: [1024, 768, 128, 256], palem: [1152, 768, 128, 256], gulma: [1280, 768, 256, 256], kulit2: [1536, 768, 512, 128], runcing: [1536, 896, 256, 128] };
  for (let i = 0; i < 8; i++) { REG['ket' + i] = [i % 4 * 256, (i >> 2) * 208, 256, 208]; REG['gugur' + i] = [i * 128, 416, 128, 96]; if (i < 4) REG['jari' + i] = [1024 + i * 256, 0, 256, 256]; }
  const rgb = (c, k = 1) => `rgb(${c.map(v => jepit(v * k, 0, 255) | 0).join()})`;
  const ke = (r, f, tepi = 3) => { const [x, y, w, h] = REG[r]; g.save(); g.beginPath(); g.rect(x + tepi, y + tepi, w - 2 * tepi, h - 2 * tepi); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
  // sehelai daun: a arah, L panjang, w setengah lebar, m letak bagian terlebar, q tumpulnya ujung, b lengkung
  const daun = (x, y, a, L, w, c, k = 1, m = .5, q = .75, b = 0) => {
    const n = L > 60 ? 12 : L > 24 ? 8 : 6, p = Math.log(.5) / Math.log(m), C = [], s = rnd() < .5 ? 1 : -1;
    for (let i = 0; i <= n; i++) { const t = i / n, d = a + b * t, e = w * Math.pow(Math.max(0, sin(PI * Math.pow(t, p))), q); C.push([x, y, -sin(d) * e, cos(d) * e]); x += cos(d) * L / n; y += sin(d) * L / n; }
    for (const h of [1, -1]) { g.fillStyle = rgb(c, k * (h === s ? 1.12 : .84)); g.beginPath(); C.forEach((r, i) => i ? g.lineTo(r[0] + r[2] * h, r[1] + r[3] * h) : g.moveTo(r[0], r[1])); for (let i = n; i >= 0; i--) g.lineTo(C[i][0] - C[i][2] * h * .08, C[i][1] - C[i][3] * h * .08); g.fill(); }
    g.strokeStyle = rgb(c.map(v => v * .72 + 66), k); g.lineWidth = Math.max(.8, w * .13); g.beginPath(); C.forEach((r, i) => i === n ? 0 : i ? g.lineTo(r[0], r[1]) : g.moveTo(r[0], r[1])); g.stroke();
    if (L > 60) { g.globalAlpha = .3; g.lineWidth = .9; g.beginPath(); for (let i = 1; i < n - 1; i++) for (const h of [.86, -.86]) { g.moveTo(C[i][0], C[i][1]); g.lineTo(C[i + 1][0] + C[i + 1][2] * h, C[i + 1][1] + C[i + 1][3] * h); } g.stroke(); g.globalAlpha = 1; }
  };
  const garis = (P, w0, w1, c) => { g.strokeStyle = c; for (let i = 1; i < P.length; i++) { g.lineWidth = w0 + (w1 - w0) * i / P.length; g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); } };
  // ketapang kencana: ranting bersiku, daun kecil berbentuk sendok berdiri satu-satu di sepanjang ranting dan mengumpul di ujungnya
  const TUA = [[74, 87, 55], [65, 77, 48], [83, 97, 60], [92, 105, 65], [55, 67, 43]], MUDA = [[112, 126, 74], [124, 137, 86], [102, 117, 68]];
  for (let v = 0; v < 8; v++) ke('ket' + v, (w, h) => {
    let x = 2, y = h * .57, a = R(-.12, .04); const n = 8, P = [[x, y]], D = [], tangkai = [];
    for (let i = 1; i <= n; i++) { a = a * .6 + (i % 2 ? 1 : -1) * R(.05, .22) - .015; x += cos(a) * (w - 60) / n; y += sin(a) * (w - 60) / n; P.push([x, y, a]); }
    const daunan = (X, Y, b, l, t) => { for (let d = 9, s = rnd() < .5 ? 1 : -1; d < l; d += R(13, 21), s = -s) D.push([X + cos(b) * d, Y + sin(b) * d, b + s * R(.45, 1.15), t]); const m = t > .55 ? 3 : 4; for (let i = 0; i < m; i++) D.push([X + cos(b) * l, Y + sin(b) * l, b + (i - (m - 1) / 2) * R(.42, .75), t + .25]); };
    P.forEach((p, i) => { if (!i) return; for (const s of [-1, 1]) { if (rnd() < .2) continue; const b = p[2] * .5 + s * R(.62, 1.15), l = Math.min((s < 0 ? R(26, 98) : R(20, 82)) * (1 - .6 * Math.pow(i / n, 1.7)), ((s < 0 ? p[1] : h - p[1]) - 32) / Math.abs(sin(b))); tangkai.push([p[0], p[1], p[0] + cos(b) * l, p[1] + sin(b) * l]); daunan(p[0], p[1], b, l, i / n); } if (i < n) for (const s of [-1, 1]) D.push([p[0], p[1], p[2] + s * R(.5, 1.2), i / n]); });
    daunan(P[n][0] - 14, P[n][1], a, 14, 1);
    for (const [q, e, X, Y] of tangkai) garis([[q, e], [X, Y]], 1.7, 1, '#4a3d2b'); garis(P.map(p => [p[0], p[1]]), 3.2, 1.4, '#40342a'); D.sort(() => rnd() - .5);
    D.forEach(([X, Y, b, t], i) => { const L = R(29, 46); daun(X, Y, b + R(-.25, .25) - .1, L, L * R(.115, .15), rnd() < .012 ? [124, 88, 56] : pick(rnd() < .05 + .3 * t * t ? MUDA : TUA), (.46 + .68 * i / D.length) * R(.86, 1.14), .69, .6, R(-.3, .3)); });
  });
  // pohon berdaun menjari: 5-7 anak daun panjang sempit di ujung tangkai
  for (let v = 0; v < 4; v++) ke('jari' + v, (w, h) => {
    const n = [7, 5, 6, 7][v], X = 62, Y = h / 2 + R(-8, 8), I = [...Array(n).keys()].sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2)), G = [[92, 101, 80], [80, 91, 68], [106, 114, 92], [70, 82, 60], [122, 128, 104]];
    garis([[2, h / 2], [X, Y]], 3.4, 2.6, '#8c8a5a');
    for (const i of I) { const t = (i / (n - 1) - .5) * 2, L = (182 - 44 * t * t) * R(.86, 1.04), W = L * R(.066, .086); daun(X, Y, t * 1.12 + R(-.08, .08), L, W, v === 2 && i === 1 ? [122, 110, 78] : pick(G), R(.84, 1.1), .54, .5, t * R(-.1, .5)); }
  });
  // daun halus majemuk (trembesi dan pohon latar)
  ke('halus', (w, h) => { const G = [[63, 80, 42], [75, 92, 48], [53, 70, 36], [89, 105, 54], [44, 60, 32]]; for (let i = 0; i < 78; i++) { const a = R(0, 6.3), d = Math.sqrt(rnd()) * w * .34, L = R(40, 66), k = .66 + .5 * i / 78, c = pick(G), b = a + R(-.9, .9); let x = w / 2 + cos(a) * d - cos(b) * 18, y = h / 2 + sin(a) * d - sin(b) * 18; garis([[x, y], [x + cos(b) * L, y + sin(b) * L]], 1.1, .7, rgb([92, 80, 52], k)); for (let j = 0; j < L; j += 4.6) for (const s of [-1, 1]) { const e = b + s * 1.15, l = R(7, 10.5) * (1 - .35 * j / L); g.fillStyle = rgb(c, k * R(.86, 1.16)); g.beginPath(); g.ellipse(x + cos(b) * j + cos(e) * l * .5, y + sin(b) * j + sin(e) * l * .5, l * .56, 2.3, e, 0, 7); g.fill(); } } });
  // digambar ulang lebih rapat dan lebih kecil; undiannya terpisah supaya bentuk tanaman lain tidak berubah
  { const s0 = seed, [x0, y0, w0, h0] = REG.halus; seed = 5150; g.clearRect(x0, y0, w0, h0); ke('halus', (w, h) => { const G = [[60, 78, 41], [73, 90, 47], [50, 68, 35], [88, 103, 54], [42, 58, 31], [66, 82, 40]]; for (let i = 0; i < 190; i++) { const a = R(0, 6.3), d = Math.sqrt(rnd()) * w * .4, L = R(22, 40), k = .52 + .62 * i / 190, c = pick(G), b = a + R(-1.1, 1.1); let x = w / 2 + cos(a) * d - cos(b) * 13, y = h / 2 + sin(a) * d - sin(b) * 13; garis([[x, y], [x + cos(b) * L, y + sin(b) * L]], .9, .5, rgb([84, 76, 50], k)); for (let j = 0; j < L; j += 3.7) for (const s of [-1, 1]) { const e = b + s * R(.85, 1.25), l = R(5.5, 9) * (1 - .4 * j / L); g.fillStyle = rgb(c, k * R(.82, 1.2)); g.beginPath(); g.ellipse(x + cos(b) * j + cos(e) * l * .5, y + sin(b) * j + sin(e) * l * .5, l * .56, 1.75, e, 0, 7); g.fill(); } } }); seed = s0; }
  const gugus = (r, n, G, L, W, m, q, sebar) => ke(r, (w, h) => { for (let i = 0; i < n; i++) { const a = R(0, 6.3), d = Math.sqrt(rnd()) * w * sebar, l = R(...L), b = a + R(-1, 1); daun(w / 2 + cos(a) * d - cos(b) * l * .4, h / 2 + sin(a) * d - sin(b) * l * .4, b, l, l * W, pick(G), .62 + .5 * i / n, m, q, R(-.3, .3)); } });
  gugus('lebar', 130, [[70, 90, 46], [82, 102, 52], [58, 76, 40], [98, 118, 58], [48, 64, 36]], [30, 46], .2, .48, .8, .37);
  gugus('perdu', 400, [[88, 94, 70], [102, 108, 80], [74, 80, 58], [118, 122, 90]], [20, 34], .2, .5, .85, .4);
  // mangga: gerombol daun lanset menggantung dari ranting di atas
  ke('mangga', (w, h) => { const G = [[56, 76, 38], [47, 66, 33], [68, 88, 43], [40, 57, 29]]; garis([[w / 2, 2], [w / 2, 40]], 4, 3, '#5a4c36'); for (let j = 0; j < 3; j++) { const cx = [w * .5, w * .3, w * .7][j], cy = [30, 62, 58][j]; garis([[w / 2, 22], [cx, cy]], 3, 2, '#5a4c36'); for (let i = 0; i < 13; i++) { const t = i / 12 * 2 - 1, L = R(82, 128); daun(cx, cy, PI / 2 + t * 1.75 + R(-.1, .1), L, L * .125, rnd() < .1 ? [104, 120, 60] : pick(G), R(.76, 1.16), .45, .8, -t * R(.1, .7)); } } });
  // perdu ungu: ranting tipis, daun bulat telur sungsang sebesar 8-10 cm yang menggantung jarang
  ke('ungu', (w, h) => { const G = [[52, 27, 38], [66, 33, 42], [42, 23, 34], [84, 46, 46], [62, 54, 42]], U = []; for (let i = 0; i < 6; i++) { let a = -PI / 2 + (i / 5 - .5) * 1.1 + R(-.12, .12), x = w / 2 + (i - 2.5) * 5, y = h - 2; const P = [[x, y]]; for (let j = 0; j < 6; j++) { a += R(-.2, .2); x += cos(a) * R(24, 38); y += sin(a) * R(24, 38); P.push([x, y]); if (j > 1) U.push([x, y, a]); } garis(P, 2.4, 1, '#54413a'); } for (const [x, y, a] of U.sort(() => rnd() - .5)) for (let i = 0; i < 4; i++) { const L = R(20, 38), b = a + R(-1.9, 1.9); daun(x, y, b + (sin(b) < 0 ? .5 * Math.sign(cos(b)) : 0), L, L * R(.24, .3), pick(G), R(.66, 1.2), .6, .8); } });
  // tanaman berduri berbunga merah: beberapa daun menggantung dari satu ruas, dan sekuntum bunga
  ke('tunas', (w, h) => { const G = [[70, 88, 42], [58, 76, 38], [92, 106, 52], [112, 118, 58]]; for (const [x, a, L] of [[42, 2, 78], [66, 1.45, 104], [88, 1.05, 86], [54, 2.7, 46], [80, .3, 42]]) { garis([[64, 3], [x, 14]], 2, 1.4, '#5a4334'); daun(x, 13, a, L, L * .23, pick(G), R(.8, 1.12), .42, .72, R(-.25, .25)); } });
  ke('bunga', (w, h) => { for (const a of [2.5, .7, 1.5]) daun(62, 60, a, R(44, 58), 12, pick([[78, 96, 46], [96, 110, 52]]), R(.8, 1.1), .45, .7); for (let j = 0; j < 11; j++) daun(62 + R(-9, 9), 50 + R(-8, 8), j * 1.15 + R(-.2, .2), R(26, 40), R(10, 14), pick([[196, 30, 40], [214, 42, 50], [168, 22, 34]]), .72 + .4 * j / 11, .6, .8); });
  ke('pita', (w, h) => { const G = [[50, 66, 38], [60, 78, 44], [40, 56, 33], [74, 92, 50]]; for (let i = 0; i < 34; i++) { const s = R(-1, 1), L = R(140, 236); daun(w / 2 + s * 46, h - 2, -PI / 2 + s * .42, L, R(5, 7.5), pick(G), .62 + .5 * i / 34, .42, .5, s * R(.3, 1.3)); } });
  ke('heli', (w, h) => { const G = [[110, 122, 60], [94, 108, 53], [126, 136, 70], [78, 94, 46]]; for (let i = 0; i < 6; i++) { const s = (i / 5 - .5) * 2, x0 = w / 2 + s * 34, a = -PI / 2 + s * .5, H = R(150, 215); garis([[x0, h], [x0 + cos(a) * H, h + sin(a) * H]], 4, 2, '#8f9a4e'); for (let j = 2; j < 9; j++) { const t = j / 8.5, L = R(62, 98); daun(x0 + cos(a) * H * t, h + sin(a) * H * t, a + (j % 2 ? 1 : -1) * R(.5, .95), L, L * .15, pick(G), R(.7, 1.14), .42, .75, (j % 2 ? 1 : -1) * .3); } } });
  ke('tiang', (w, h) => { const G = [[56, 74, 42], [46, 63, 36], [68, 86, 49], [82, 96, 56]]; garis([[w / 2, 2], [w / 2, h * .5]], 3, 2, '#5a4c36'); for (const s of [-1, 1]) garis([[w / 2, 6], [w / 2 + s * 44, 50], [w / 2 + s * 66, 104]], 2.2, 1.2, '#5a4c36'); for (let i = 0; i < 32; i++) { const L = R(60, 102), x = R(-1, 1), y = rnd(); daun(w / 2 + x * (26 + 62 * y), 8 + y * (h - 122), PI / 2 - x * .8 + R(-.3, .3), L, L * .092, pick(G), .62 + .5 * i / 32, .42, .85, R(-.4, .4)); } });
  ke('pisang', (w, h) => { daun(w / 2, h - 2, -PI / 2, h * .97, 48, [112, 142, 56], 1, .5, .55); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 15; i++) { const y = R(24, h - 40), s = i % 2 ? 1 : -1; g.lineWidth = R(1.4, 5); g.beginPath(); g.moveTo(w / 2 + s * R(10, 26), y); g.lineTo(w / 2 + s * 64, y - R(14, 34)); g.stroke(); } g.globalCompositeOperation = 'source-over'; garis([[w / 2, h], [w / 2, 22]], 4.5, 2, '#b4c076'); });
  ke('palem', (w, h) => { garis([[w / 2, h], [w / 2, 10]], 4.5, 1.6, '#7f8a48'); for (let y = h - 34; y > 8; y -= 4.6) for (const s of [-1, 1]) { const L = 62 * sin(PI * Math.min(1, (h - y) / h * .82 + .14)) + 8; daun(w / 2, y, -PI / 2 + s * R(.8, 1.05), L, 2.6, pick([[92, 120, 50], [106, 132, 56], [78, 106, 44]]), R(.78, 1.1), .4, .7, s * .4); } });
  ke('gulma', (w, h) => { for (let i = 0; i < 120; i++) { const s = R(-1, 1), L = R(50, 226) * (1 - .4 * Math.abs(s)); daun(w / 2 + s * 88, h - 1, -PI / 2 + s * .5 + R(-.2, .2), L, R(2, 3.6), pick([[74, 92, 46], [62, 80, 40], [92, 108, 56], [118, 120, 70], [52, 68, 36]]), .6 + .5 * i / 120, .35, .6, s * R(0, 1.2)); } });
  ke('runcing', (w, h) => { for (let i = 0; i < 24; i++) { const s = R(-1, 1); daun(w / 2 + s * 14, h - 1, -PI / 2 + s * 1.15, R(84, 118), 5.4, pick([[124, 142, 96], [108, 128, 84], [140, 154, 108]]), .7 + .4 * i / 24, .4, .9, 0); } });
  // jerami: helai rumput kering yang rebah dan keriting
  const JR = [[208, 174, 132], [192, 154, 111], [174, 134, 93], [222, 193, 154], [154, 113, 76], [132, 94, 62]];
  const helai = (x, y, a, L, b, w, c, k) => { const q = [x + cos(a) * L * .5, y + sin(a) * L * .5, x + cos(a) * L * .5 + cos(a + b) * L * .5, y + sin(a) * L * .5 + sin(a + b) * L * .5]; g.strokeStyle = 'rgba(46,32,22,.5)'; g.lineWidth = w + 1.1; g.beginPath(); g.moveTo(x + .8, y + 1.2); g.quadraticCurveTo(q[0] + .8, q[1] + 1.2, q[2] + .8, q[3] + 1.2); g.stroke(); g.strokeStyle = rgb(c, k); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(...q); g.stroke(); };
  ke('tikar', (w, h) => { for (let i = 0; i < 240; i++) { const a = R(0, 6.3), d = Math.sqrt(rnd()) * w * .37; g.fillStyle = rgb([92, 66, 46], R(.7, 1.2)); g.beginPath(); g.ellipse(w / 2 + cos(a) * d, h / 2 + sin(a) * d, R(12, 34), R(8, 24), R(0, 3), 0, 7); g.fill(); } for (let i = 0; i < 3700; i++) { const a = R(0, 6.3), d = Math.sqrt(rnd()) * w * .42, t = i / 3700; helai(w / 2 + cos(a) * d, h / 2 + sin(a) * d, R(0, 6.3), R(18, 62), R(-1.8, 1.8), rnd() < .08 ? R(1.8, 3) : R(.8, 1.75), pick(JR), .5 + .54 * t + R(-.1, .1)); } });
  for (const r of ['jr0', 'jr1']) ke(r, (w, h) => { for (let i = 0; i < 760; i++) { const t = i / 760, L = R(34, 150) * (1.1 - .3 * t); helai(R(-10, w + 10), h + R(-6, 4), -PI / 2 + R(-1.15, 1.15), L, R(-1.7, 1.7), rnd() < .1 ? R(2, 3) : R(1, 2.1), pick(JR), .46 + .58 * t + R(-.1, .1)); } });
  // daun gugur: 0-3 panjang pucat, 4-7 daun ketapang coklat
  for (let i = 0; i < 8; i++) ke('gugur' + i, (w, h) => i < 4 ? daun(5, h / 2, R(-.05, .05), 116, [11, 13, 9, 12][i], [[204, 174, 128], [184, 148, 102], [196, 170, 134], [160, 122, 82]][i], 1, .52, .55, R(-.2, .2)) : daun(14, h / 2, 0, 98, [25, 22, 27, 24][i - 4], [[150, 98, 54], [126, 80, 50], [178, 134, 66], [108, 74, 52]][i - 4], 1, .66, .62));
  const kulit = (r, c, gelap, terang, n, lumut) => ke(r, (w, h) => {
    const ulang = f => { for (const o of [-h, 0, h]) { g.save(); g.translate(0, o); f(); g.restore(); } }, elips = (x, y, a, b, q, c) => ulang(() => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); });
    g.fillStyle = rgb(c); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) elips(R(0, w), R(0, h), R(8, 40), R(5, 17), R(-.6, .6), `rgba(${rnd() < .5 ? gelap : terang},${R(.04, .15)})`);
    for (let i = 0; i < n; i++) { const x = R(0, w), y = R(0, h), L = R(7, 34), k = R(-6, 6), d = rnd() < .6; ulang(() => { g.strokeStyle = `rgba(${d ? gelap : terang},${R(.16, .5)})`; g.lineWidth = d ? R(.8, 2.6) : R(1, 3.4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L * .5, y + k, x + L, y + k * R(-.4, 1.4)); g.stroke(); }); }
    for (let i = 0; i < n * .5; i++) { const x = R(0, w), y = R(0, h), L = R(3, 10); ulang(() => { g.strokeStyle = `rgba(${gelap},${R(.16, .4)})`; g.lineWidth = R(.7, 1.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-3, 3), y + L); g.stroke(); }); }
    for (let i = 0; i < n * .5; i++) elips(R(0, w), R(0, h), R(.8, 3), R(.7, 2), 0, `rgba(${terang},${R(.2, .6)})`);
    for (let i = 0; i < lumut; i++) { const x = R(0, w), y = R(0, h); for (let j = 0; j < 7; j++) elips(x + R(-9, 9), y + R(-6, 6), R(2, 7), R(1.5, 5), R(0, 3), `rgba(150,152,136,${R(.08, .26)})`); }
  }, 0);
  kulit('kulit1', [88, 70, 58], '36,26,21', '138,118,102', 1100, 14); kulit('kulit2', [112, 99, 88], '50,39,32', '166,154,140', 1300, 46);

  // mipmap sendiri: warna ditarik keluar dari tepi daun, kerapatan alfa dijaga di tiap tingkat;
  // di tingkat yang sangat kecil (dilihat dari udara) celah antardaun dirapatkan, seperti tajuk asli dari jauh
  const tex = (() => {
    let w = cv.width, h = cv.height; const s = g.getImageData(0, 0, w, h).data, c0 = new Float32Array(w * h * 4), lv = [[w, h, c0]];
    for (let i = 0; i < s.length; i += 4) { const a = s[i + 3] / 255; c0[i] = s[i] * a; c0[i + 1] = s[i + 1] * a; c0[i + 2] = s[i + 2] * a; c0[i + 3] = a; }
    for (let c = c0; w > 1 || h > 1;) { const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), d = new Float32Array(W * H * 4), dx = w > 1 ? 4 : 0, dy = h > 1 ? w * 4 : 0; for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = ((h > 1 ? y * 2 : 0) * w + (w > 1 ? x * 2 : 0)) * 4; for (let k = 0; k < 4; k++, o++) d[o] = (c[p + k] + c[p + k + dx] + c[p + k + dy] + c[p + k + dx + dy]) / 4; } lv.push([W, H, d]); w = W; h = H; c = d; }
    const daerah = Object.values(REG), rimbun = Object.keys(REG).map(k => /^(ket|jari)/.test(k) ? .3 : /^(halus|lebar|tiang)$/.test(k) ? .08 : 0), hist = (l, [x, y, a, b]) => { const [W, H, c] = lv[l], f = Q / 2 ** l, x0 = x * f | 0, y0 = y * f | 0, x1 = Math.max(x0 + 1, (x + a) * f | 0), y1 = Math.max(y0 + 1, (y + b) * f | 0), n = new Uint32Array(256); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) n[jepit(c[(j * W + i) * 4 + 3], 0, 1) * 255 | 0]++; return [n, x0, y0, x1, y1]; };
    const asal = daerah.map(d => { const [n, a, b, c, e] = hist(0, d); let q = 0; for (let i = 128; i < 256; i++) q += n[i]; return q / ((c - a) * (e - b)); });
    let atas = null; const mips = [];
    for (let l = lv.length - 1; l >= 0; l--) {
      const [W, H, c] = lv[l], o = new Uint8Array(W * H * 4);
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const a = c[i + 3]; if (a > .004) { o[i] = c[i] / a; o[i + 1] = c[i + 1] / a; o[i + 2] = c[i + 2] / a; } else if (atas) { const p = (Math.min(atas[1] - 1, y >> 1) * atas[0] + Math.min(atas[0] - 1, x >> 1)) * 4; o[i] = atas[2][p]; o[i + 1] = atas[2][p + 1]; o[i + 2] = atas[2][p + 2]; } o[i + 3] = a * 255; }
      if (l && W >= 32) daerah.forEach((d, r) => { if (asal[r] > .985) return; const [n, x0, y0, x1, y1] = hist(l, d), mau = asal[r] * (1 + rimbun[r] * jepit(l - (Q < 1 ? 2 : 3), 0, 3)) * (x1 - x0) * (y1 - y0); let q = 0, t = 255; while (t > 8 && (q += n[t]) < mau) t--; const f = jepit(128 / t, .7, 5); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4 + 3; o[i] = Math.min(255, c[i] * 255 * f); } });
      mips.unshift({ data: o, width: W, height: H }); atas = [W, H, o];
    }
    const t = new T.DataTexture(mips[0].data, mips[0].width, mips[0].height, T.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t;
  })();
  if (plants.debug) plants.atlas = cv;

  // ---------- material: cahaya membungkus dan tembus daun, tanpa kilap langit
  const mat = new T.MeshStandardMaterial({ map: tex, vertexColors: true, alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide, roughness: .85, metalness: 0 }), jam = { value: 0 }; mat.name = 'daun'; mat.defines = { ...mat.defines, GF_DAUN: '' };
  const angin = !(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 1 : 0;
  mat.onBeforeCompile = (s, r) => {
    const netral = r && r.toneMapping === T.NeutralToneMapping;
    s.uniforms.jam = jam;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying float vDaun; uniform float jam;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vDaun = aux.x;
        #ifdef USE_INSTANCING
          float fase = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .9;
        #else
          float fase = position.x * .7 + position.z * .9;
        #endif
        transformed += aux.y * vec3(sin(jam * 1.3 + fase + position.y * .8 + position.x * .9), .5 * sin(jam * 2.1 + position.x * 2.3 + position.z * 1.9), cos(jam * 1.1 + fase + position.z * 1.1));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDaun;')
      .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
        void RE_Direct_Daun(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E, const in vec3 Nc, const in PhysicalMaterial m, inout ReflectedLight r) {
          float d = dot(N, L.direction), depan = saturate((d + .3) / 1.3), belakang = saturate((.35 - d) / 1.35) * vDaun;
          r.directDiffuse += L.color * RECIPROCAL_PI * m.diffuseColor * (depan * (.2 + .42 * depan) + belakang * vec3(.44, .74, .13));
          float h = saturate(dot(N, normalize(L.direction + E))); h *= h; h *= h; h *= h;
          r.directSpecular += L.color * h * h * .005 * depan * vDaun;
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_Daun`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= .3; material.specularF90 = .2;')
      .replace('#include <lights_fragment_maps>', `
        #if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
          iblIrradiance += getIBLIrradiance( geometryNormal );
        #endif`)
      // NeutralToneMapping membuat warna gelap jadi jenuh; kakinya dibatalkan di sini supaya daun tetap keabu-abuan (tone mapping lain tidak diubah)
      .replace('#include <tonemapping_fragment>', `
        #if defined( TONE_MAPPING )
          ${netral ? `float kaki = min(gl_FragColor.r, min(gl_FragColor.g, gl_FragColor.b));
          gl_FragColor.rgb += (kaki < .04 ? sqrt(max(kaki, 0.) * .16) - kaki : .04) / max(toneMappingExposure, .01);` : ''}
          gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
        #endif`)
      // sisi atas daun jauh lebih terang daripada sisi bawah yang terlihat dari tanah
      .replace('#include <color_fragment>', `#include <color_fragment>
        float atasnya = dot(normalize(vViewPosition), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
        diffuseColor.rgb *= mix(vec3(1.), mix(mix(vec3(.88, .88, .82), vec3(1.28, 1.27, 1.1), smoothstep(-.18, .1, atasnya)), vec3(1.12, 1.12, .98), smoothstep(.08, .6, atasnya)) * 1.5, vDaun);`)
      // cakupan di sekitar ambang (bukan di atasnya saja), supaya tajuk yang jauh tidak menipis
      .replace('#include <alphatest_fragment>', `
        { vec3 mk = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); diffuseColor.a *= mix(1., smoothstep(.09, .32, abs(dot(mk, normalize(vViewPosition)))), step(.5, vDaun)); } // lembar daun yang dilihat dari sampingnya tidak boleh jadi goresan
        #ifdef ALPHA_TO_COVERAGE
          diffuseColor.a = saturate((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), .001) + .5); if (diffuseColor.a < .06) discard;
        #else
          if (diffuseColor.a < alphaTest) discard;
        #endif`);
  };
  mat.customProgramCacheKey = () => 'tult-daun5';
  // alfa hanya dipakai untuk cakupan MSAA, jangan sampai tertulis ke kanvas halaman
  const sebelum = r => { jam.value = angin * (performance.now() / 1000 % 4000); r.getContext().colorMask(true, true, true, false); }, sesudah = r => r.getContext().colorMask(true, true, true, true);

  // ---------- perakit bentuk: p titik, n normal, u uv, c warna, a (daun?, goyang), i indeks, s gumpal daun untuk hitungan teduh
  const rig = () => ({ p: [], n: [], u: [], c: [], a: [], i: [], s: [] });
  const arah = (yaw, el) => V(cos(yaw) * cos(el), sin(el), sin(yaw) * cos(el));
  // kartu daun: b pangkal, e vektor panjang, l setengah lebar (ke sisi bawah gambar), sisi = letak pangkal di gambar
  const kartu = (o, b, e, l, reg, nf, k, { sisi = 'L', lentur = 0, goyang = .012, u0 = 0, u1 = 1, isi = .45, kb = 1, helaiDaun = 1, ruas = 0 } = {}) => {
    const [x, y, w, h] = REG[reg], m = ruas || (lentur ? 2 : 1), q0 = o.p.length / 3, P = b.clone(), L = e.length(), d = e.clone().divideScalar(L);
    for (let j = 0; j <= m; j++) {
      const s = j / m; for (const t of [-1, 1]) {
        const X = P.x + l.x * t, Y = P.y + l.y * t, Z = P.z + l.z * t, n = nf(X, Y, Z), W = (t + 1) / 2, q = s ? 1 : kb; let U = s, S = W; if (sisi === 'B') { U = u0 + (u1 - u0) * W; S = 1 - s; } else if (sisi === 'T') { U = W; S = s; }
        o.p.push(X, Y, Z); o.n.push(n.x, n.y, n.z); o.u.push((x + 3 + U * (w - 6)) / AW, (y + 3 + S * (h - 6)) / AH); o.c.push(k[0] * q, k[1] * q, k[2] * q); o.a.push(helaiDaun, goyang * (.4 + .6 * s));
      }
      if (j === 0) o.s.push([b.x + e.x * .5, b.y + e.y * .5, b.z + e.z * .5, L * 2 * l.length() * isi]);
      if (j < m) { P.addScaledVector(d, L / m); d.y -= lentur; d.normalize(); }
    }
    for (let j = 0; j < m; j++) { const q = q0 + j * 2; o.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  };
  const pipa = (o, P, r0, r1, sisi, reg = 'kulit1', k = [1, 1, 1], goyang = 0) => {
    const [x, y, w, h] = REG[reg], b = o.p.length / 3, n = P.length, ulangan = jepit(25 * r0, .5, 2.4); let s = null, len = 0;
    for (let i = 0; i < n; i++) {
      const d = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); if (i) len += P[i].distanceTo(P[i - 1]);
      s = s ? s.addScaledVector(d, -s.dot(d)).normalize() : d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : UP).normalize(); const t = s.clone().cross(d), r = r0 + (r1 - r0) * i / (n - 1), z = len / ulangan % 2, U = z > 1 ? 2 - z : z;
      for (let j = 0; j <= sisi; j++) { const a = j / sisi * PI * 2, c = cos(a), e = sin(a), nx = s.x * c + t.x * e, ny = s.y * c + t.y * e, nz = s.z * c + t.z * e; o.p.push(P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r); o.n.push(nx, ny, nz); o.u.push((x + 4 + (w - 8) * U) / AW, (y + 2 + (h - 4) * j / sisi) / AH); o.c.push(...k); o.a.push(0, goyang * i / n); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sisi; j++) { const q = b + i * (sisi + 1) + j; o.i.push(q, q + sisi + 1, q + 1, q + 1, q + sisi + 1, q + sisi + 2); }
  };
  const jalur = (p, yaw, el, L, n, naik = 0, liuk = .06) => { const o = [p.clone()], q = p.clone(); for (let i = 0; i < n; i++) { q.addScaledVector(arah(yaw, el), L / n); o.push(q.clone()); yaw += R(-liuk, liuk); el += naik / n + R(-liuk, liuk) * .7; } return o; };
  const pada = (P, t) => { const f = Math.min(P.length - 1.0001, t * (P.length - 1)), i = f | 0; return P[i].clone().lerp(P[i + 1], f - i); }, tuju = (P, t) => { const i = Math.min(P.length - 2, t * (P.length - 1) | 0); return P[i + 1].clone().sub(P[i]).normalize(); };
  // teduh: berapa banyak langit yang terlihat dari tiap titik, dihitung dari kerapatan daun di sekitarnya
  const teduh = (o, sel = .3, pekat = .55, dasar = .3, hangat = 1) => {
    const N = 72, G = new Float32Array(N * N * N), id = (x, y, z) => { const i = x / sel + N / 2 | 0, j = y / sel + 2 | 0, k = z / sel + N / 2 | 0; return i < 0 || j < 0 || k < 0 || i >= N || j >= N || k >= N ? -1 : (j * N + k) * N + i; };
    for (const [x, y, z, a] of o.s) { const i = id(x, y, z); if (i >= 0) G[i] += a / (sel * sel); }
    const D = [[0, 1, 0, .24]]; for (let i = 0; i < 6; i++) { const a = i * PI / 3; D.push([cos(a) * .6, .8, sin(a) * .6, .085]); D.push([cos(a + .5) * .92, .38, sin(a + .5) * .92, .042]); }
    for (let v = 0; v < o.p.length / 3; v++) { const q = v * 3, X = o.p[q] + o.n[q] * sel * .5, Y = o.p[q + 1] + o.n[q + 1] * sel * .5, Z = o.p[q + 2] + o.n[q + 2] * sel * .5; let s = 0; for (const d of D) { let t = 0; for (let j = 1; j < 9; j++) { const i = id(X + d[0] * sel * j, Y + d[1] * sel * j, Z + d[2] * sel * j); if (i >= 0) t += G[i]; } s += d[3] * Math.exp(-pekat * t); }
      const k = 1.38 * (dasar + (1 - dasar) * Math.pow(s, 1.2)); o.c[q] *= k * (.93 + .12 * s * hangat); o.c[q + 1] *= k * (.96 + .06 * s); o.c[q + 2] *= k * (1.06 - .2 * s * hangat); }
    return o;
  };
  const geo = o => { const G = new T.BufferGeometry(); for (const [k, a, s] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3], ['aux', o.a, 2]]) G.setAttribute(k, new T.Float32BufferAttribute(a, s)); G.setIndex(o.i); return G; };
  // normal tajuk: keluar dari pusat dan condong ke atas, dengan sedikit acak per kartu
  const tajukN = (cx, cy, cz, naik, jt) => { const a = R(-jt, jt), b = R(-jt, jt), c = R(-jt, jt); return (x, y, z) => { const n = V(x - cx, (y - cy) * .8, z - cz).normalize(); n.x += a; n.y += naik + b; n.z += c; return n.normalize(); }; };

  // ---------- ketapang kencana: batang lurus ramping, lengan panjang nyaris lurus naik ke luar dan meruncing seperti bulu.
  // Ranting pendek berselang-seling ke samping dan tunas tegak di atas lengan; langit terlihat di antara lengan.
  const ketapang = ({ fork, arms, rb = .07, puncak = 0, jarak = .19, L = .5, tabung = true, sek = .17, lean = .03, lebar = .38, awal = .08, pekat = .6, dasar = .08, liuk = .045, lurus = 0 }) => {
    const o = rig(), lx = R(-1, 1) * lean * fork, lz = R(-1, 1) * lean * fork, atas = puncak || Math.max(.3, ...arms.map(a => a[0])), B = [V(0, -.04, 0), V(lx * .15 + .01, fork * .3, lz * .15), V(lx * .5 - .015, fork * .65, lz * .5 + .012), V(lx, fork, lz), V(lx * 1.25, fork + atas + .02, lz * 1.25)];
    pipa(o, B, rb, rb * .5, 8);
    const N = tajukN(lx, fork - .4, lz, 1.05, .34), kipas = (p, d, l, rebah, k0 = 1) => { const u = UP.clone().addScaledVector(d, -d.y).normalize().applyAxisAngle(d, R(-.5, .5) + (rebah ? (rnd() < .5 ? 1 : -1) * 1.4 : 0)), k = R(.82, 1.16) * k0; kartu(o, p, d.multiplyScalar(l), u.multiplyScalar(-l * .405), 'ket' + (rnd() * 8 | 0), N, [k * R(.94, 1.06), k, k * R(.9, 1.04)]); };
    for (const [dh, yaw, el, LL] of arms) {
      const p0 = dh < 0 ? pada(B.slice(0, 4), jepit(1 + dh / fork, 0, .99)) : V(lx, fork + dh, lz), P = jalur(p0, yaw, el - .02, LL, 7, .12, liuk); pipa(o, P, rb * .36 * Math.sqrt(LL / 3) + .005, .004, 5, 'kulit1', [1, 1, 1], .006);
      let j = rnd() * 6 | 0; for (let d = LL * awal + .08; d < LL * .96; d += sek * R(.8, 1.2) * (1 - .25 * d / LL), j++) {
        const t = d / LL, q = pada(P, t), D = tuju(P, t), lb = V(-D.z, 0, D.x).normalize(), tegak = j % 5 < 2, s = j % 2 ? 1 : -1, kecil = 1 - .36 * t, E = D.clone(); let l2;
        if (tegak) { l2 = R(.24, .74) * Math.pow(1 - t, .6) + .08; E.multiplyScalar(R(.5, 1)).addScaledVector(lb, R(-.45, .45)); E.y += R(.75, 1.3); }
        else { l2 = LL * lebar * Math.pow(1 - t, .6) * Math.min(1, .4 + t * 1.7) * R(.55, 1.25) + .04; const sud = R(.6, 1.05); E.multiplyScalar(cos(sud)).addScaledVector(lb, s * sin(sud)); E.y += R(-.06, .28); }
        E.normalize(); if (tabung && l2 > .6) pipa(o, [q, q.clone().addScaledVector(E, l2)], .004 + .006 * l2, .003, 3, 'kulit1', [.95, .95, .95], .008);
        for (let a = .02, i = j; a < l2 - .08; a += jarak * R(.8, 1.2), i++) { const z = i % 2 ? 1 : -1, le = V(-E.z, 0, E.x).normalize(), f = E.clone().multiplyScalar(R(.75, 1)).addScaledVector(le, z * R(.25, .75)); f.y += R(-.06, .3); kipas(q.clone().addScaledVector(E, a), f.normalize(), L * R(.76, 1.06) * kecil, tegak ? i % 3 === 0 : i % 6 > 0, .92); }
        kipas(q.clone().addScaledVector(E, Math.max(0, l2 - .1)), E.clone(), L * R(.7, .96) * kecil, !tegak && j % 4 > 0, 1.06);
      }
      // ujung lengan makin tipis
      for (let d = LL * .62, i = 0; d < LL; d += .15 * R(.8, 1.2), i++) { const t = d / LL, D = tuju(P, t), le = V(-D.z, 0, D.x).normalize(), f = D.clone().addScaledVector(le, (i % 2 ? 1 : -1) * R(.05, .4)); f.y += R(0, .25); kipas(pada(P, Math.min(t, .985)), f.normalize(), L * R(.6, .8) * (1.25 - .9 * t), i % 2 === 0, 1.05); }
      kipas(pada(P, .97), tuju(P, 1), L * .34, false, 1.1);
    }
    return geo(teduh(o, .3, pekat, dasar));
  };
  // lengan yang letaknya diukur dari satu bingkai: [tinggi dari cabang, sudut di bidang gambar (0 kanan, 90 ke arah kamera), elevasi, panjang]
  const ukuran = (yaw0, A) => A.map(([h, f, e, l]) => [h, (yaw0 + f) * PI / 180, e, l]);
  // lapisan lengan: [tinggi dari cabang, jumlah, elevasi, panjang]
  const lengan = (lap, y0 = R(0, 6.3)) => { const A = []; for (const [h, n, el, l] of lap) { for (let i = 0; i < n; i++) A.push([h + R(-.06, .1), y0 + i * 2 * PI / n + R(-.24, .24), el + R(-.09, .09), l * R(.86, 1.12)]); y0 += PI / n + R(-.3, .3); } return A; };

  // ---------- pohon berdaun menjari: batang bengkok bergabus, daun panjang merunduk rapat di ujung-ujung cabang
  // batang: [[titik x,y,z ...], jari awal, jari akhir]; pucuk: [x, y, z, panjang gerombol] (ranting dicari sendiri ke batang terdekat)
  const menjariRig = (batang, pucuk, n = 25) => {
    const o = rig(), titik = []; for (const [P, a, b] of batang) { const p = P.map(q => V(...q)), c = new T.CatmullRomCurve3(p), m = p.length * 4, q = c.getPoints(m).map((v, i) => i && i < m ? v.add(V(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(a * .13)) : v); pipa(o, q, a, b, a > .04 ? 9 : 6, 'kulit2'); q.forEach((v, i) => titik.push([v, a + (b - a) * i / m])); }
    for (const [x, y, z, tp = .6] of pucuk) {
      const e = V(x, y, z); let bd = 1e9, asal = null, ra = .02; for (const [v, w] of titik) { const d = v.distanceTo(e) + Math.max(0, v.y - y + .25) * 3; if (d < bd) { bd = d; asal = v; ra = w; } }
      const tengah = asal.clone().lerp(e, .55); tengah.y -= .1 * asal.distanceTo(e); const P = [asal.clone(), tengah, e]; pipa(o, P, Math.min(ra * .7, .022), .008, 5, 'kulit2'); const d = e.clone().sub(tengah).normalize().addScaledVector(UP, .5).normalize(), k0 = R(.88, 1.1);
      for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.4 + R(-.35, .35), f = arah(a, .95 - 1.95 * t + R(-.25, .25)).addScaledVector(d, .3 * (1 - t)).normalize(), l = V(-f.z, 0, f.x).normalize().applyAxisAngle(f, R(-.6, .6)), s = R(.36, .5), k = k0 * R(.82, 1.16) * (1.16 - .34 * t); kartu(o, e.clone().addScaledVector(d, .04 - tp * t), f.multiplyScalar(s), l.multiplyScalar(s * .5), 'jari' + (rnd() * 4 | 0), tajukN(x, y - .3, z, .8, .3), [k * .62, k * .59, k * R(.44, .51)], { lentur: R(1, 2), goyang: .02, isi: .3 }); }
    }
    return teduh(o, .22, .34, .3);
  }, menjari = (...a) => geo(menjariRig(...a));

  // ---------- perdu pangkas bulat telur; tinggi 1, jari-jari .42
  const telur = n => {
    const o = rig(), [x, y, w, h] = REG.perdu, S = 14, K = 9, jari = t => .42 * Math.pow(sin(PI * Math.pow(.07 + .925 * t, .8)), .62), N = (a, t) => V(cos(a), (t - .4) * 1.9, sin(a)).normalize();
    for (let i = 0; i <= K; i++) for (let j = 0; j <= S; j++) { const t = i / K, a = j / S * 2 * PI, r = jari(t) * .88, m = N(a, t); o.p.push(cos(a) * r, .02 + t * .93, sin(a) * r); o.n.push(m.x, m.y, m.z); o.u.push((x + 70 + 116 * (j & 1)) / AW, (y + 70 + 116 * (i & 1)) / AH); o.c.push(.55, .55, .5); o.a.push(1, 0); }
    for (let i = 0; i < K; i++) for (let j = 0; j < S; j++) { const q = i * (S + 1) + j; o.i.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); }
    for (let i = 0; i < n; i++) { const t = Math.pow((i + rnd()) / n, .92), a = i * 2.39996, r = jari(t) * R(.84, 1), m = N(a, t), q = V(cos(a) * r, .02 + t * .95, sin(a) * r), u = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(m).normalize(), v = m.clone().cross(u), tl = R(-1.1, 1.1), e = u.multiplyScalar(cos(tl)).addScaledVector(m, sin(tl)), s = R(.13, .2), k = R(.8, 1.14), muda = rnd() < .04 + .42 * t * t * t ? R(.3, .9) : 0; m.x += R(-.3, .3); m.y += R(-.3, .3); m.z += R(-.3, .3); m.normalize(); kartu(o, q.addScaledVector(e, -s / 2), e.multiplyScalar(s), v.multiplyScalar(s / 2), 'perdu', () => m, [k * (1 + .5 * muda), k * (1 - .2 * muda), k * R(.85, 1.05) * (1 - .25 * muda)], { goyang: .003, isi: .6 }); }
    for (let v = 0; v < o.p.length / 3; v++) { const t = o.p[v * 3 + 1], k = .42 + .62 * Math.pow(jepit(t), .7); for (let c = 0; c < 3; c++) o.c[v * 3 + c] *= k; }
    return geo(o);
  };

  // ---------- tajuk bergumpal: gugus daun di permukaan beberapa bola
  const gumpal = ({ H, Rm, kaki, reg, n, besar, lobus = 8, pipih = .8, rb = .1, kulit = 'kulit1', sel = .5, pekat = .5, dasar = .3, sebar = .56, k0 = 1, rl = [.4, .54], isian = [.62, 1.04] }) => {
    const o = rig(), hy = (H - kaki) / 2, cy = kaki + hy, B = [V(0, -.05, 0), V(R(-.06, .06), kaki * .5, R(-.06, .06)), V(0, kaki, 0), V(0, cy, 0)], L = []; pipa(o, B, rb, rb * .5, 7, kulit);
    for (let i = 0; i < lobus; i++) { const a = i * 2.4 + R(-.2, .2), r = i ? Rm * sebar * R(.72, 1.12) : Rm * .1, c = V(cos(a) * r, cy + hy * (i ? R(-.3, .34) : .4), sin(a) * r); L.push([c, Rm * R(...rl)]); if (i) { const q = V(0, kaki * R(.85, 1.1), 0); pipa(o, [q, V(q.x + (c.x - q.x) * .34, q.y + (c.y - q.y) * R(.5, .68) + .02 * H, q.z + (c.z - q.z) * .34), V(q.x + (c.x - q.x) * .74, q.y + (c.y - q.y) * .92, q.z + (c.z - q.z) * .74), c], rb * .5, .015, 4, kulit); } }
    for (let i = 0; i < n; i++) { const [c, r] = L[i % lobus], d = arah(R(0, 6.3), Math.asin(R(-.62, 1))), q = c.clone().add(V(d.x * r, d.y * r * pipih, d.z * r).multiplyScalar(R(...isian))), u = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(d).normalize(), v = d.clone().cross(u).normalize(), tl = R(-.8, .8), e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)), s = besar * R(.75, 1.2), m = d.clone().addScaledVector(q.clone().sub(V(0, cy, 0)).normalize(), .7); m.y += .45; m.x += R(-.25, .25); m.z += R(-.25, .25); m.normalize(); const k = k0 * R(.86, 1.12); kartu(o, q.addScaledVector(e, -s / 2), e.multiplyScalar(s), v.multiplyScalar(s / 2), reg, () => m, [k * R(.94, 1.06), k, k * R(.9, 1.05)], { goyang: .02, isi: .5 }); }
    return geo(teduh(o, sel, pekat, dasar));
  };

  // pohon peneduh kampus: tajuk lebar bergumpal dari banyak ranting kecil. Undiannya terpisah, supaya letak tanaman lain tidak bergeser
  const peneduhHalus = () => { const s0 = seed; seed = 20261; const o = gumpal({ H: 9.2, Rm: 5.5, kaki: 2.7, reg: 'halus', n: hemat ? 260 : 660, besar: hemat ? 1.8 : 1.26, lobus: 19, pipih: .68, rb: .2, kulit: 'kulit2', sel: .62, pekat: .36, dasar: .24, sebar: .68, rl: [.30, .46], isian: [.55, 1.05] }); seed = s0; return o; };

  // ---------- tanaman lain yang hanya beberapa batang, disatukan ke satu jaring
  const tempel = (o, r, x, y, z, s = 1, putar = 0, w = [1, 1, 1]) => { const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s], c = cos(putar), e = sin(putar), b = o.p.length / 3; for (let i = 0; i < r.p.length; i += 3) { const X = r.p[i] * sx, Z = r.p[i + 2] * sz, nx = r.n[i], nz = r.n[i + 2]; o.p.push(x + X * c + Z * e, y + r.p[i + 1] * sy, z - X * e + Z * c); o.n.push(nx * c + nz * e, r.n[i + 1], -nx * e + nz * c); o.c.push(r.c[i] * w[0], r.c[i + 1] * w[1], r.c[i + 2] * w[2]); } for (const v of r.u) o.u.push(v); for (const v of r.a) o.a.push(v); for (const v of r.i) o.i.push(v + b); };
  // glodokan tiang: kolom ramping, daun menggantung
  const glodokan = (H, rapat = 8) => {
    const o = rig(), n = rapat * H * .5 | 0, P = jalur(V(0, 0, 0), R(0, 6), 1.5, H * .98, 6, 0, .04); pipa(o, P, .034, .009, 6, 'kulit2');
    for (let i = 0; i < n; i++) { const t = (i + R(-.4, .4)) / n, y = jepit(.36 + .64 * t), a = R(0, 6.3), p = pada(P, y), r = (.14 + .34 * sin(PI * jepit(.12 + .8 * t))) * R(.4, 1.3), q = p.clone().addScaledVector(arah(a, R(.1, .9)), r); pipa(o, [p, q], .008, .004, 3, 'kulit2'); for (let j = 0; j < 2; j++) { const b = a + (j ? 1.6 : 0) + R(-.6, .6), e = arah(b, R(-1.45, -.35)).multiplyScalar(R(.32, .6)), k = R(.62, 1.12); kartu(o, q, e, V(-sin(b), R(-.35, .35), cos(b)).multiplyScalar(R(.17, .27)), 'tiang', tajukN(0, H * y - .3, 0, .3, .4), [k, k, k], { sisi: 'T', goyang: .02, lentur: R(0, .5) }); } }
    return teduh(o, .2, .35, .3);
  };
  const pelepah = (reg, n, L, W, batang, e0, e1, sr = .09) => { const o = rig(); if (batang) pipa(o, [V(0, 0, 0), V(.03, batang * .5, 0), V(0, batang, 0)], sr, sr * .66, 7, 'kulit2'); for (let i = 0; i < n; i++) { const a = i * 2.4 + R(-.2, .2), l = V(-sin(a), 0, cos(a)), k = R(.78, 1.08), P = jalur(V(0, batang, 0), a, R(e0, e1), L * R(.75, 1.1), 4, 0, 0); let e = R(e0, e1); const q = V(0, batang, 0), [x, y, w, h] = REG[reg], b = o.p.length / 3, s = L * R(.75, 1.1) / 4; for (let j = 0; j <= 4; j++) { const m = arah(a, e + 1.57).addScaledVector(UP, .5).normalize(); for (const t of [-1, 1]) { o.p.push(q.x + l.x * W * t, q.y - (j ? .18 * W : 0), q.z + l.z * W * t); o.n.push(m.x, m.y, m.z); o.u.push((x + 3 + (t + 1) / 2 * (w - 6)) / AW, (y + h - 3 - j / 4 * (h - 6)) / AH); o.c.push(k, k, k); o.a.push(1, .012 * j); } q.addScaledVector(arah(a, e), s); e -= .33; } for (let j = 0; j < 4; j++) { const c = b + j * 2; o.i.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); } } return o; };
  const semak = (reg, n, L, sebar, w = [1, 1, 1], tegak = .9) => { const o = rig(); for (let i = 0; i < n; i++) { const a = i * 2.4 + R(-.3, .3), d = Math.sqrt(rnd()) * sebar, s = L * R(.7, 1.12), e = arah(a, R(tegak, 1.5)).multiplyScalar(s), k = R(.8, 1.12), b = a + R(-.8, .8); kartu(o, V(cos(a) * d, -.03, sin(a) * d), e, V(-sin(b), 0, cos(b)).multiplyScalar(s * .5), reg, tajukN(0, -.4, 0, .5, .3), [k * w[0], k * w[1], k * w[2]], { sisi: 'B', goyang: .02, kb: .5 }); } return o; };
  const perduUngu = (H, m = 6, w = [1, 1, 1]) => { const o = rig(); for (let i = 0; i < 5; i++) { const P = jalur(V(R(-.1, .1), -.05, R(-.1, .1)), i * 1.26 + R(-.3, .3), R(1.1, 1.45), H * R(.7, 1), 5, -.15, .1); pipa(o, P, .009 + .003 * H, .004, 4, 'kulit1'); for (let j = 0; j < m; j++) { const t = R(.4, 1), p = pada(P, t), a = R(0, 6.3), s = R(.5, .8) * (.62 + .1 * H), k = R(.68, 1.15), hj = rnd() < .16; kartu(o, p, arah(a, R(.1, 1.2)).multiplyScalar(s), V(-sin(a), R(-.6, .6), cos(a)).normalize().multiplyScalar(s * .5), 'ungu', tajukN(0, H * .4, 0, .5, .4), hj ? [k * .8 * w[0], k * 1.3 * w[1], k * .8 * w[2]] : [k * w[0], k * w[1], k * w[2]], { sisi: 'B', goyang: .03 }); } } return teduh(o, .3, .35, .4); };
  // mangga di samping pos: tajuk rendah, daun panjang merunduk berlapis, pucuk muda kuning-hijau di atas
  const manggaan = () => { const o = rig(); pipa(o, [V(0, -.05, 0), V(.04, .5, .03), V(-.02, 1.05, 0), V(.03, 2.3, 0)], .06, .022, 7, 'kulit1'); for (let i = 0; i < 9; i++) pipa(o, jalur(V(0, R(.9, 1.5), 0), i * 2.4, R(.15, .8), R(1.1, 1.6), 3), .024, .008, 4, 'kulit1'); for (let i = 0; i < 270; i++) { const a = i * 2.4, t = Math.sqrt((i + .5) / 270), r = 1.85 * t, y = .95 + 2.45 * Math.sqrt(1 - .84 * t * t) * Math.pow(R(.05, 1), .6), f = arah(a + R(-.4, .4), R(-.9, -.05)), m = rnd() < .16 && y > 1.9, k = R(.72, 1.1); kartu(o, V(cos(a) * r * .84, y, sin(a) * r * .84), f.multiplyScalar(R(.4, .58)), V(-sin(a), R(-.3, .3), cos(a)).multiplyScalar(R(.23, .29)), 'mangga', tajukN(0, .8, 0, .7, .3), m ? [k * 2.4, k * 2.1, k * 1.3] : [k, k, k], { sisi: 'T', lentur: .3 }); } return teduh(o, .26, .5, .16); };
  // kolom rimbun terlilit tanaman rambat
  const kolomRimbun = (H, r0, y0) => { const o = rig(); pipa(o, [V(0, 0, 0), V(.05, H * .5, 0), V(0, H, .03)], .12, .06, 6, 'kulit2'); const n = (H - y0) * 34 | 0; for (let i = 0; i < n; i++) { const t = (i + rnd()) / n, a = i * 2.4 + R(-.4, .4), rr = r0 * (.72 + .28 * sin(PI * Math.min(1, t * 1.2 + .1))) * R(.8, 1.1), p = V(cos(a) * rr, y0 + (H - y0) * t, sin(a) * rr), e = arah(a, R(-1.3, -.8)).multiplyScalar(.5), k = R(.6, 1.05); kartu(o, p.addScaledVector(e, -.5), e, V(-sin(a), R(-.2, .2), cos(a)).multiplyScalar(.25), 'lebar', tajukN(0, p.y - .2, 0, .3, .3), [k, k, k], { sisi: 'T', goyang: .008 }); } return teduh(o, .2, .5, .25); };

  // ---------- penempatan
  const G = new T.Group(); G.name = 'tanaman';
  const M = new T.Matrix4(), Qt = new T.Quaternion(), C = new T.Color(), SOIL = .1;
  const pasang = (m, bayang) => { m.castShadow = bayang; m.receiveShadow = true; m.onBeforeRender = sebelum; m.onAfterRender = sesudah; G.add(m); return m; };
  const tanam = (nama, geom, list) => { // [x, z, skala | [sx,sy,sz], putar, warna, y]
    const m = new T.InstancedMesh(geom, mat, list.length); m.name = nama;
    list.forEach(([x, z, s = 1, r, col, y = SOIL], i) => { const S = Array.isArray(s) ? V(...s) : V(s, s, s); M.compose(V(x, y, z), Qt.setFromAxisAngle(UP, r ?? R(0, 6.28)), S); m.setMatrixAt(i, M); const k = col || [R(.92, 1.08), R(.95, 1.05), R(.9, 1.06)]; m.setColorAt(i, C.setRGB(k[0], k[1], k[2])); });
    m.computeBoundingSphere(); return pasang(m, true);
  };
  const jaring = (nama, o, bayang) => { const m = new T.Mesh(geo(o), mat); m.name = nama; return pasang(m, bayang); };

  // ketapang: letak pangkal batang dari foto yang diluruskan ke bidang tanah
  const terang = [1.12, 1.1, .95], redup = [.8, .85, .84];
  tanam('ketapang1', ketapang({ fork: 2.7, puncak: .7, arms: ukuran(-144.3, [[0, 178, .48, 3.3], [.3, 188, .86, 2.9], [.5, 164, 1.02, 3.2], [.65, 95, 1.28, 2.7], [.1, 4, .9, 3.7], [0, -14, .42, 1.7], [.05, 122, .36, 3.1], [.12, 62, .46, 3.2], [.15, 238, .4, 3.2], [.2, 298, .5, 3.3], [.4, 332, .8, 2.8], [.3, 213, .64, 2.7], [.35, 35, .72, 2.5], [-1, 270, .5, .7]]) }), [[2.85, 8.75, 1, 0], [7.7, 8.1, .95, -1.39], [.4, -8.1, [1.14, 1, 1.14], , [.9, .92, .88]], [.3, -24, .88], [5.3, -24.5, 1.05], [13.15, -41.1, .95, , terang]]);
  tanam('ketapang2', ketapang({ fork: 3, puncak: .35, arms: ukuran(13.9, [[0, 180, .52, 4.8], [0, 1, .33, 4.4], [.1, 13, .42, 3.9], [0, 163, .4, 3.4], [.2, 80, 1.1, 1.7], [.3, 205, 1.15, 1.7], [.25, 320, 1.0, 1.6], [0, 74, .32, 3.7], [.05, 120, .28, 3.4], [.05, -70, .38, 3.7], [0, -118, .34, 3.5], [.1, -34, .44, 3.1], [.1, 45, .5, 2.7], [.1, 222, .5, 2.8], [-1.2, 182, .5, .7]]) }), [[14.9, -10, 1, 0], [-2.6, 9.3, [.88, .9, .88], -.344], [-9.65, -22.75, .74, , terang], [14.3, -25.7, .84, , redup]]);
  tanam('ketapang6', ketapang({ fork: 2.75, puncak: 1.1, arms: ukuran(13.9, [[-1, 5, .42, 1.1], [.25, 180, .5, 4.4], [-.05, 189, .42, 4.4], [.5, 170, .76, 3.7], [.95, 30, 1.15, 2.1], [.2, -3, .42, 2.9], [-.35, 8, .3, 2.1], [-.3, 205, .12, 2], [0, 90, .3, 3.2], [.3, 65, .5, 2.9], [.4, 125, .52, 3.1], [.1, 270, .35, 3.3], [.35, 240, .5, 3.2], [.2, 305, .42, 3.1], [.8, 140, .95, 2.4], [.75, 320, .92, 2.3]]) }), [[9.7, -9.1, 1, 0, [.95, .92, .92]]]);
  tanam('ketapang3', ketapang({ fork: 2.5, rb: .12, arms: lengan([[0, 5, .16, 4.7], [.35, 5, .36, 4.8], [.9, 5, .62, 4.2], [1.5, 4, 1.0, 3.0]]), sek: .19, L: .58, jarak: .23, lebar: .3, awal: .05, pekat: .6, dasar: .08 }), [[-12.9, 10.8, [1.12, 1.17, 1.12], , [.7, .68, .6]], [-8.85, 10.3, [.7, 1.16, .7], , [.7, .69, .56]], [-9, -7.7, [.9, .84, .9], , [1.06, 1.04, .94]], [35.5, -20.2, .88, , [.44, .44, .44]], [42.2, -22, .8, , [.46, .43, .46]]]);
  tanam('ketapang4', ketapang({ fork: 1.35, rb: .04, arms: lengan([[0, 4, .5, 1.45], [.25, 4, .8, 1.35], [.6, 3, 1.1, 1.2]]), sek: .2, L: .42, jarak: .18, tabung: false, awal: .05, lebar: .42 }), [[-12.7, -11, .95], [-12.8, -3.4, .95], [-12.75, -25.8, 1.05], [-12.3, -18.9, 1.05], [-10, -38.3, 1.15, , redup], [-.7, -39, 1.12], [8.35, -40.1, 1.05, , terang], [-11.8, -34.7, .95]]);
  tanam('ketapang5', ketapang({ fork: 2.1, rb: .045, arms: lengan([[0, 3, .4, 2.3], [.5, 3, .7, 2.1], [1, 2, 1.1, 1.6]]), sek: .25, L: .45, jarak: .2, tabung: false, lebar: .27 }), [[-4.6, -23.7, 1.1], [9.8, -25, .9], [-5.6, -38.35, 1], [-4.6, -7.9, .85], [5.2, -8.6, .8], [4.1, -39.6, .6], [-11.8, 13.3, .62]]);
  tanam('menjari1', menjari([[[[0, -.05, 0], [.01, .3, .01], [.02, .66, 0]], .058, .05], [[[.02, .62, 0], [-.16, 1.2, .06], [-.33, 1.85, .1], [-.55, 2.4, .05]], .036, .022], [[[.02, .62, 0], [.17, 1.05, -.05], [.22, 1.6, -.08], [.17, 2.27, -.05], [.15, 2.75, 0], [.12, 3.1, .05]], .036, .02], [[[.18, 2.2, -.05], [.37, 2.6, -.16], [.6, 2.75, -.2]], .022, .014], [[[-.02, .16, 0], [-.15, .55, .1], [-.42, .78, .2]], .012, .008]],
    [[-.12, 3.52, .1, .6], [.37, 3.62, -.1, .55], [.18, 3.1, .3, .4], [-.8, 3.15, .05, .5], [-.68, 2.62, .15, .5], [-.1, 2.45, .25, .4], [.62, 2.95, -.25, .4], [1.08, 2.9, -.3, .4], [.55, 2.1, -.3, .4], [1.08, 1.78, -.1, .4], [.0, 3.0, -.4, .4], [-.52, .82, .22, .25]]), [[14.63, 2.83, 1, -PI / 6], [-9.1, 15.2, .88, 2.315], [22.3, -42.6, 1, 1.1]]);
  const menjariBesar = menjariRig([[[[-.03, -.06, 0], [0, .6, .02], [.05, 1.15, 0], [.14, 1.8, .02], [.19, 2.5, 0], [.2, 2.78, 0]], .088, .068], [[[.2, 2.72, 0], [.3, 3.02, .03], [.24, 3.28, .02], [.18, 3.45, 0], [.21, 3.9, .02], [.3, 4.4, .05]], .056, .022], [[[.2, 2.72, 0], [.32, 2.92, -.05], [.4, 3.18, -.1], [.55, 3.4, -.1], [.8, 3.58, -.12]], .046, .02], [[[.19, 3.42, 0], [-.05, 3.58, .1], [-.3, 3.6, .2]], .03, .016], [[[.34, 2.95, -.05], [.6, 3.12, .1], [.88, 3.26, .15]], .018, .01], [[[.19, 2.6, 0], [0, 2.85, .3], [-.15, 3.0, .5]], .03, .015]],
    [[-.45, 3.72, .25, .5], [-.65, 3.45, .4, .45], [-.42, 3.95, 0, .5], [-.38, 3.18, .6, .5], [-.55, 3.05, .15, .45], [-.72, 3.75, -.15, .5], [-.3, 2.98, -.3, .45], [.78, 3.95, .35, .5], [.88, 3.8, .1, .5], [1.12, 3.72, -.2, .5], [1.32, 3.5, .1, .45], [.72, 3.6, -.5, .5], [1.02, 3.32, .18, .4], [1.5, 3.7, -.1, .45], [.2, 4.45, .1, .5], [.55, 4.6, 0, .5], [-.12, 4.3, -.2, .5], [.9, 4.4, .3, .5], [.35, 4.9, -.1, .5], [.65, 4.2, -.5, .5], [-.35, 4.55, .2, .45], [.4, 3.6, -.75, .45]]);
  tanam('menjari3', menjari([[[[0, -.05, 0], [.04, .35, .02], [.1, .7, 0], [.16, .95, .02]], .05, .036], [[[.14, .85, 0], [0, 1.2, .08], [-.2, 1.45, .1]], .026, .014], [[[.15, .9, 0], [.4, 1.05, -.05], [.75, 1.15, -.05]], .024, .012]],
    [[-.37, 1.76, .12, .5], [-.15, 1.4, .35, .4], [.12, 1.98, 0, .55], [.42, 1.6, -.25, .5], [.72, 1.32, .15, .45], [1.12, 1.4, -.1, .45], [.1, 1.3, -.4, .4], [-.3, 1.3, -.2, .4]], 22), [[16.9, -6.2, 1, -.24, [1.1, 1.05, 1.08]], [23.6, -40.4, .8], [21.2, -51.6, 1.0]]);

  // perdu pangkas di tepi plaza dan di kaki menara
  const hijau = [.38, .48, .33], merah = [.5, .45, .35], E = [[-10.75, -48.1, 2.3, 2.9], [-7.6, -48.4, 1.9, 2.4, 1], [-4.6, -48.7, 1.9, 2.3, 1], [-1.75, -49, 2, 2.6], [1.4, -49.2, 1.9, 2.5], [4.2, -49.6, 2, 2.5], [7.4, -50.6, 1.8, 2.4], [9.8, -51.2, 2.3, 2.8], [-14, -52, 2.8, 3.4], [-8.7, -71.9, 2, 2.6], [-5.8, -72.2, 2, 2.8, 1], [-2.7, -72.5, 1.9, 2.3], [.3, -72.8, 1.8, 2.4], [3.1, -73.2, 2, 2.6], [-11.7, -71.2, 2, 2.4], [6.6, -73.2, 2.6, 3.2], [-14.3, -67.4, 2.2, 2.7], [-13.8, -69.6, 2.4, 3],
    [35.1, -34, 2.1, 2.2, 0, .7], [39, -31.6, 2.4, 2.1, 1, .58], [43.4, -29.7, 2.3, 2.2, 1, .58], [47.3, -28.4, 2.3, 2, 0, .75], [51.3, -27.9, 2.2, 2.1, 0, .7], [18.4, -53.6, 1.7, 1.7], [16, -72.4, 1.7, 2]];
  tanam('perdu', telur(250), E.map(([x, z, w, h, m, gelap = .95]) => { const k = R(.88, 1.12) * gelap; return [x, z, [w / .82, h, w / .82], , (m ? merah : hijau).map(v => v * k * R(.96, 1.04)), .02]; }));
  // halaman asrama
  const PA = pohonAsrama();
  tanam('pohonhalaman', gumpal({ H: 5, Rm: 2.7, kaki: 1.15, reg: 'lebar', n: 430, besar: .8, lobus: 12, pipih: .9, rb: .09, sel: .4, dasar: .14, sebar: .54, rl: [.4, .54] }), [
    [-27.7, 4.3, 1.12, [.43, .44, .23]], [-27.7, -5.1, 1.1, [.42, .39, .2]], [-27.4, -13.2, 1, [.54, .44, .24]], [-27.1, -29.4, .72, [.64, .51, .24]], [-27.4, -43, .8, [.7, .6, .45]], [-24.8, -61.9, [1.2, 1.55, 1.2], [.5, .45, .5], -1.7], [-24.7, -74.8, .56, [.44, .4, .42], -.4], [-25.9, -80.7, [1.05, 1.3, 1.05], [.38, .36, .42], -1.1], [-24.6, -95, [1.2, 1.6, 1.2], [.42, .4, .46], -1.6], [-29.5, -117, [1.35, 1.6, 1.35], [.36, .34, .42], -1.4], [-25, -114.5, [1.25, 1.5, 1.25], [.42, .4, .46], -1.3], [-27, -57.4, .3, [.8, .8, .7]],
    [-55.5, 12.7, [.95, 1.45, .95], [.46, .42, .5]], [-53, 13.1, [.8, 1.3, .8], [.43, .4, .55]], [-50.7, 12.6, [.95, 1.4, .95], [.48, .45, .5]], [-48.4, 13, [.85, 1.25, .85], [.48, .42, .52]], [-35.4, 12.6, [.76, 1.35, .76], [.54, .51, .43]], [-24.4, 13.2, [.7, 1.4, .7], [.82, .68, .72]],
    [-62.2, 6.9, 1.2, [.25, .19, .3]], [-62.2, -3.1, 1.05, [.36, .33, .48]], [-60.9, -10.5, .95, [.39, .35, .48]], [-55.3, -1.7, .82, [.25, .25, .46]], [-60.8, -23.5, 1, [.45, .41, .52]], [-60.6, -35.8, 1, [.46, .43, .66]], [-60.9, -48.1, 1.3, [.55, .48, .58]], [-55.6, -11.9, .6, [.25, .23, .48]], [-55.6, -22.1, .78, [.44, .38, .55]], [24.9, 14.4, [1.25, 1.5, 1.25], [.48, .41, .48]],
  ].map(([x, z, s, c, y = .02]) => [x, z, s, , c, y]).concat(PA.kecil.map(([x, z, s, c, r]) => [x, z, s, r, c, .02])).concat([[19, -23.5, .56, , [1.06, .9, 1]], [17.9, -26.3, .55, , [.92, .79, .9]], [-3, 31.5, [.42, .92, .42], , [.36, .42, .38]]]));
  // pohon peneduh besar: barat daya dan latar jauh
  const jauh = [[-74.9, 11.6, [1.3, .85, 1.3], [.24, .23, .2]], [-63.6, 23.3, .78, [.18, .18, .2]], [-31.2, 25, .6, [.35, .32, .29]], [-45.7, 35.5, .72, [.34, .32, .38]], [-64.8, 20.4, .62, [.29, .28, .23]], [-70, 31, .8, [.3, .27, .26]], [-35, 37, .7, [.3, .28, .3]], [-38, 27.4, .4, [.15, .15, .16]], [79, 44.6, 1.25, [.19, .19, .27]], [71, 51, 1.4, [.23, .23, .31]], [60.7, 45.5, 1.1, [.2, .18, .28]], [22.6, 54.3, .95, [.42, .46, .5]]];
  const latar = [[59.4, 59.5, 1.25], [51, 61, .7], [34.3, 70, 1.05], [91, 26, .85], [90, 15, .9]]; for (let i = 0; i < 24; i++) { const a = R(1.2, 3), d = R(84, 130); latar.push([cos(a) * d - 8, sin(a) * d + 6, R(.85, 1.35)]); }
  for (let i = 0; i < 6; i++) latar.push([R(-80, -72), -64 + i * 13 + R(-3, 3), R(.6, .85)]);
  tanam('peneduh', gumpal({ H: 9, Rm: 5.4, kaki: 2.8, reg: 'halus', n: 330, besar: 1.75, lobus: 15, pipih: .62, rb: .2, sel: .8, pekat: .45, sebar: .66, rl: [.32, .5] }), jauh.map(([x, z, s, c]) => [x, z, s, , c, 0]));
  tanam('peneduhjauh', gumpal({ H: 9, Rm: 5.4, kaki: 2.8, reg: 'halus', n: 150, besar: 2.5, lobus: 9, pipih: .62, rb: .2, sel: .8, pekat: .45, sebar: .66, rl: [.38, .54] }), latar.filter(q => !((q[0] < -88 || q[1] > 24) && diKompleks(q[0], q[1]))).map(q => { const k = R(.8, 1.5); return [...q, , [.23 * k * R(.9, 1.1), .23 * k, .29 * k], 0]; }).concat(PA.besar.map(([x, z, s, c, r]) => [x, z, s, r, c, 0])));
  // pohon besar berdaun halus yang jarang: cabang kelabu terlihat di sela daun
  tanam('jarang', gumpal({ H: 11, Rm: 6.4, kaki: 4, reg: 'halus', n: 480, besar: 1.05, lobus: 16, pipih: .62, rb: .17, kulit: 'kulit2', sel: .9, pekat: .3, dasar: .35, sebar: .66, rl: [.32, .48], isian: [.3, .98] }), [[-42.6, 26.6, 1.1, , [.6, .53, .6], 0], [-37.4, 25.4, .95, , [.58, .51, .6], 0], [-57.4, 22.3, .55, , [.46, .43, .42], 0], [-52.8, 22.3, .46, , [.5, .46, .5], 0], [-73, 24, .8, , [.47, .39, .38], 0], [-41, 33, .9, , [.52, .45, .48], 0]]);

  // tanaman satuan
  const lain = rig();
  tempel(lain, menjariBesar, 13.05, SOIL, 8.85, 1, -PI / 6);
  for (const [x, z, h, n] of [[-4, 25.8, 3.3], [-7.5, 26.8, 3.6], [-10.9, 27.6, 5.1], [-11.8, 25.3, 3.6], [-15.1, 26.4, 5.5, 14], [-12.6, 32, 4.2], [6.6, 35.6, 5.2]]) tempel(lain, glodokan(h, n || 8), x, 0, z, 1, R(0, 6));
  tempel(lain, kolomRimbun(6.5, .34, 2.4), 1, 0, 37.8);
  const pisang = pelepah('pisang', 11, 1.75, .28, .8, .5, 1.25), palem = pelepah('palem', 15, 1.9, .36, 1.5, .1, 1.15), hanjuang = perduUngu(1.5, 6);
  for (const [x, z, s] of [[22.7, 33.5, 1.4], [31.5, 36, 1.4], [33.2, 38, 1.2], [-61, 27, 2.1], [-63, 28.2, 1.9], [-60.4, 29, 1.7], [-63.8, 26.4, 1.6]]) tempel(lain, pisang, x, 0, z, s, R(0, 6), x < 0 ? [.085, .085, .105] : [.36, .3, .45]);
  for (const [x, z, s] of [[5.8, 38.6, 1.1], [3.2, 41.5, 1.25], [-1, 40, 1], [7.4, 42, .95]]) tempel(lain, palem, x, 0, z, s, R(0, 6), [.25, .22, .37]);
  for (const [x, z, s] of [[-18.4, 24.6, 1.25], [-1.6, 24, 1.3], [-18.6, 26.7, 1.3], [-18.3, 28.4, 1.4], [-12.6, 32.1, .8], [-7.2, 31.7, .8], [-16.5, 31.9, .8], [-20.8, 30, 1.3], [-17, 29.6, 1.1], [-10.3, 29.4, .62], [-11.3, 29.1, .74]]) tempel(lain, hanjuang, x, 0, z, s, R(0, 6));
  tempel(lain, manggaan(), 3.9, 0, 26, 1, 0, [.5, .5, .5]);
  // anakan pohon berdaun panjang di ujung pulau kiri, dan tanaman berduri berbunga merah di pulau dekat mobil
  tempel(lain, menjariRig([[[[0, -.05, 0], [.03, .8, 0], [-.02, 1.5, .02], [.04, 2.3, 0]], .022, .01]], [[-.22, 1.72, .05, .45], [.06, 2.42, 0, .4]], 13), -9.95, .1, 14.5, 1, 2.3);
  const juntai = (yaw, k, P, dari, bunga) => { const X = 14.17, Z = 8.45, J = P.map(([s, y]) => V(X + cos(yaw) * s * k, .1 + y * k, Z + sin(yaw) * s * k)), n = P.at(-1)[0] * k * 12 + 2 | 0; pipa(lain, J, .008, .0025, 4, 'kulit1', [.8, .66, .6], .02); for (let i = 0; i < n; i++) { const t = dari + (1 - dari) * (i + R(-.3, .3)) / n, a = R(0, 6.3), L = R(.09, .14), c = R(.55, .82), q = R(1, 1.35); kartu(lain, pada(J, jepit(t, 0, .999)), arah(a, R(-1.5, -.6)).multiplyScalar(L), V(-sin(a), R(-.3, .3), cos(a)).multiplyScalar(L * .5), 'tunas', tajukN(X, -.2, Z, 1, .4), [c * q, c * (1 + (q - 1) * .7), c], { sisi: 'T', goyang: .03 }); } for (let i = 0; i < bunga; i++) { const a = R(0, 6.3), L = R(.07, .1); kartu(lain, J.at(-1).clone().add(V(R(-.05, .05), R(-.02, .06), R(-.05, .05))), arah(a, R(-.9, -.2)).multiplyScalar(L), V(-sin(a), R(-.4, .4), cos(a)).multiplyScalar(L * .5), 'bunga', tajukN(X, .2, Z, .8, .3), [1, 1, 1], { sisi: 'T', goyang: .03 }); } };
  const lengkung = [[0, 0], [.1, .29], [.18, .54], [.25, .65], [.37, .78], [.54, .88], [.78, 1.0], [1.01, 1.04], [1.37, .98], [1.6, .86]]; juntai(.52, 1, lengkung, .22, 0); juntai(3.3, .72, lengkung, .2, 1); juntai(-1.2, .85, lengkung, .25, 0);
  for (const [a, k] of [[3.7, .8], [3.3, .66], [.5, .85], [1.9, .6], [-.6, .7], [5.2, .9]]) juntai(a, k, [[0, 0], [.03, .3], [.12, .55], [.3, .7]], .3, 2);
  tempel(lain, menjariRig([[[[0, -.05, 0], [.05, .35, 0], [.02, .8, .04]], .02, .012], [[[.05, 0, .05], [.2, .4, .1], [.32, .75, .12]], .016, .01], [[[-.05, 0, 0], [-.22, .38, -.06], [-.3, .62, -.1]], .016, .01]], [[.02, 1.02, .04, .4], [.38, .95, .14, .36], [-.36, .84, -.12, .34]], 14), 17.3, .1, -24, 1.1, 1);
  // dua jalur tanaman di sepanjang selokan asrama: daun pita gelap, lalu pacing kuning-hijau
  for (let z = -84; z < 10; z += .58) { const x = -21.3 + R(-.16, .16), a = R(0, 6.3), k = R(.72, 1.1), H = R(.62, .95); for (let i = 0; i < 2; i++) { const b = a + i * 1.5; kartu(lain, V(x, -.05, z), V(R(-.12, .12), H, R(-.12, .12)), V(cos(b) * .46, 0, sin(b) * .46), 'pita', tajukN(x, -.6, z, .9, .3), [k, k, k], { sisi: 'B', goyang: .02, kb: .4 }); } }
  for (let z = -84; z < 5; z += R(.6, 1.5)) { if (derau(z * .23, 5) < .4) continue; const x = -20.15 + R(-.14, .14), Z = z + R(-.25, .25), k = R(.62, .95), H = R(.95, 1.5), a = R(0, 6.3); for (let i = 0; i < 3; i++) { const b = a + i * 1.05; kartu(lain, V(x, -.05, Z), V(R(-.2, .2), H, R(-.2, .2)), V(cos(b) * .62, 0, sin(b) * .62), 'heli', tajukN(x, -.4, Z, 1, .3), [k, k, k * .95], { sisi: 'B', goyang: .025, kb: .42 }); } }
  // gulma dan perdu ungu di kaki pagar hitam
  const WR = [[28.78, -22.75], [28, -19.94], [27.06, -13.69], [25.81, -3.69], [24.25, 6], [23, 15.06], [21.75, 22.9]], ungu = perduUngu(3.6, 8);
  for (let i = 0; i < WR.length - 1; i++) { const [a, b] = [WR[i], WR[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let s = 0; s < L; s += R(.22, .6)) { const o = R(.1, .42), x = a[0] + dx * s - dz * o, z = a[1] + dz * s + dx * o, H = R(.14, .42), t = R(0, 3), k = R(.8, 1.15); kartu(lain, V(x, .1, z), V(R(-.05, .05), H, R(-.05, .05)), V(cos(t) * H * .55, 0, sin(t) * H * .55), 'gulma', tajukN(x, -.5, z, 1, .3), [k * 1.02, k, k], { sisi: 'B', goyang: .01, kb: .5 }); } }
  for (const [x, z, s] of [[27.5, -17, .9], [27.2, -15.4, 1.05], [26.8, -13.8, 1.12], [26.55, -12.2, 1.0], [26.3, -10.4, 1.1], [26.1, -8.8, .85]]) tempel(lain, ungu, x, .1, z, s, R(0, 6), [.95, .95, 1]);
  // runcing (agave) di median, palem kecil di ujung pulau, tanaman berduri berbunga merah di pulau dekat mobil
  const agave = semak('runcing', 5, .62, .03, [1, 1, 1], .7), kecil = pelepah('palem', 9, .85, .16, .35, .3, 1.2, .03);
  tempel(lain, agave, 16.75, .1, -55.7, 1.2, 0); tempel(lain, agave, 23.6, .1, -44.9, 1.3, 1); tempel(lain, kecil, 10.9, .1, -44.2, 1.2, 0); tempel(lain, kecil, 23.2, .1, -39.4, 1.1, 2);
  jaring('lain', lain, true);

  // ---------- rumput kering di pulau: tikar jerami rebah + helai pendek keriting + daun gugur
  const pa = (...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i] / 32 - 22, p[i + 1] / 32 - 24]); return o; }, pb = (...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i] / 28 - 22, p[i + 1] / 28 - 75]); return o; };
  const PULAU = [
    pa(305, 915, 275, 920, 255, 940, 245, 965, 242, 1010, 244, 1060, 252, 1110, 270, 1160, 300, 1210, 340, 1248, 400, 1270, 440, 1276, 488, 1272, 481, 1190, 475, 1103, 640, 1084, 780, 1067, 1035, 1038, 1048, 1120, 1060, 1200, 1100, 1192, 1145, 1170, 1180, 1135, 1200, 1090, 1215, 1000, 1232, 890, 1235, 870, 1225, 845, 1195, 822, 1160, 816, 1108, 818, 1118, 890, 1130, 985, 1020, 995, 850, 1017, 640, 1040, 470, 1060, 318, 1077, 312, 990),
    pa(315, 375, 280, 385, 262, 410, 252, 440, 248, 480, 250, 600, 255, 670, 270, 700, 300, 722, 330, 738, 318, 650, 314, 573, 545, 548, 688, 535, 850, 517, 1183, 482, 1195, 560, 1206, 635, 1240, 630, 1270, 612, 1290, 585, 1302, 520, 1322, 400, 1328, 350, 1320, 310, 1300, 288, 1265, 282, 1180, 288, 1192, 370, 1203, 436, 1050, 455, 960, 463, 775, 483, 545, 505, 322, 528, 319, 450),
    [...pb(285, 1322, 255, 1335, 238, 1360, 228, 1400, 226, 1470), ...pa(258, 100, 262, 160, 280, 190, 338, 208, 330, 130, 323, 62, 530, 42, 700, 27), ...pb(725, 1440, 900, 1418, 1095, 1397, 1105, 1470), ...pa(1270, 110, 1300, 92, 1325, 60, 1338, 20), ...pb(1172, 1380, 1165, 1310, 1158, 1260, 1145, 1240, 1120, 1232, 1085, 1230, 1095, 1290, 1105, 1355, 900, 1385, 760, 1395, 600, 1415, 300, 1447, 290, 1380)],
    pb(345, 885, 310, 905, 280, 930, 255, 960, 238, 1000, 235, 1060, 235, 1130, 245, 1160, 270, 1178, 300, 1183, 338, 1180, 332, 1110, 330, 1055, 480, 1040, 620, 1023, 760, 1005, 920, 990, 990, 982, 998, 1050, 1003, 1103, 1030, 1093, 1048, 1075, 1057, 1045, 1055, 1010, 1040, 965, 1015, 920, 985, 885, 940, 857, 890, 843, 822, 845, 826, 900, 832, 965, 720, 975, 600, 988, 450, 1003, 372, 1017, 362, 950),
    pb(1020, 420, 1045, 540, 1080, 680, 1120, 800, 1170, 920, 1190, 985, 1215, 1040, 1250, 1075, 1290, 1083, 1330, 1065, 1355, 1030, 1355, 1000, 1330, 940, 1290, 870, 1230, 790, 1180, 690, 1130, 580, 1095, 470)];
  const dalam = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const tepi = (p, x, z) => { let m = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ax = p[j][0], az = p[j][1], dx = p[i][0] - ax, dz = p[i][1] - az, t = jepit(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return m; };
  const tikar = rig(), helaian = rig(), MX = 11.85, MZ = 4.6, keAtas = () => { const a = R(-.22, .22), b = R(-.22, .22), n = V(a, 1, b).normalize(); return () => n; };
  // warna jerami: pucat di tepi, coklat merah di tengah yang gundul, kehijauan di pulau sisi kiri dan di kaki pohon
  const rindang = [[11.5, 8.8, 1.9, 1], [7.7, 8.2, 1.7, .8], [2.85, 8.8, 1.9, .7], [-2.6, 9.3, 1.9, .6], [-12.6, 10.8, 2.6, .8], [13.05, 8.85, .9, .7], [14.6, 2.9, 1.1, .7], [9.7, -9.1, 1.6, .7], [14.85, -9.7, 1.5, .6], [.4, -8.1, 1.6, .7], [-9, -7.7, 1.7, .6], [16.9, -6.2, .8, .6]];
  const warna = (x, z, d) => {
    const a = derau(x * .5 + 3, z * .5), b = derau(x * 1.9, z * 1.9 + 7), h = jepit((derau(x * .8 + 40, z * .8) - .45) * 2.2) * jepit((-4 - x) / 9); let m = .55 * jepit((a - .3) * 2.2); for (const [X, Z, r, w] of rindang) m = Math.max(m, w * (.75 + .5 * b) * Math.exp(-((x - X) ** 2 + (z - Z) ** 2) / (r * r)));
    m = jepit(m) * jepit(.35 + d); const k = 2.06 * (.82 + .36 * b); return [k * (1 - .42 * m) * (1.03 - .16 * h), k * (1 - .49 * m) * (1.05 + .02 * h), k * (1 - .54 * m) * (1.1 - .24 * h)]; };
  let nh = 0;
  for (const p of PULAU) {
    const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const alas = (X, Z, s) => { const w = warna(X, Z, tepi(p, X, Z)), k = R(.92, 1.08), a = R(0, 6.3), t = R(-.02, .02), u = V(cos(a) * s, t * s, sin(a) * s), v = V(-sin(a) * s, R(-.02, .02) * s, cos(a) * s); kartu(tikar, V(X - u.x, .102 + R(0, .02) - u.y, Z - u.z), u.multiplyScalar(2), v, 'tikar', keAtas(), w.map(c => c * k), { goyang: 0, helaiDaun: 0 }); };
    for (const [st, a, b, hal] of [[.27, .2, .34, 1], [.42, .36, .56, 0]]) for (let x = x0; x < x1; x += st) for (let z = z0; z < z1; z += st) {
      if ((Math.hypot(x - MX, z - MZ) < 7.5) !== !!hal) continue; const X = x + R(-.5, .5) * st, Z = z + R(-.5, .5) * st; if (!dalam(p, X, Z)) continue; const s = Math.min(R(a, b), tepi(p, X, Z) + .05); if (s > .13) alas(X, Z, s);
    }
    // sepanjang kanstin ditutup rapat supaya tanah di bawahnya tidak mengintip
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const L = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]), dx = (p[i][0] - p[j][0]) / L, dz = (p[i][1] - p[j][1]) / L; for (let q = R(0, .3); q < L; q += .34) { const x = p[j][0] + dx * q, z = p[j][1] + dz * q; if (Math.hypot(x - MX, z - MZ) > 16) continue; const g = dalam(p, x - dz * .2, z + dx * .2) ? 1 : -1; alas(x - dz * .2 * g, z + dx * .2 * g, .23); } }
    const S = .3; for (let x = x0; x < x1; x += S) for (let z = z0; z < z1; z += S) {
      const J = Math.hypot(x - MX, z - MZ), padat = 105 * Math.exp(-((J / 7.5) ** 2)) + 26 * Math.exp(-((J / 20) ** 2)) + 3.5; for (let i = (hemat ? .45 : 1) * padat * S * S + rnd() | 0; i > 0; i--) {
        const X = x + R(0, S), Z = z + R(0, S); if (!dalam(p, X, Z)) continue; const d = tepi(p, X, Z); if (d < .1) continue;
        const a = R(0, 6.3), el = R(.12, .85), H = R(.1, .17), f = arah(a, el).multiplyScalar(H), l = R(.12, .21), hl = rnd() < .5, u0 = R(0, .2), w = warna(X, Z, d), k = R(.86, 1.12); if (!dalam(p, X + f.x * 1.2, Z + f.z * 1.2)) f.multiplyScalar(.35);
        kartu(helaian, V(X, .1, Z), f, V(-sin(a) * l, R(-.03, .03), cos(a) * l), rnd() < .5 ? 'jr0' : 'jr1', keAtas(), w.map(c => c * k), { sisi: 'B', u0: hl ? u0 : 1 - u0, u1: hl ? u0 + .78 : .22 - u0, kb: .66, goyang: 0, helaiDaun: 0 }); nh++;
      }
    }
  }
  // daun gugur: di atas jerami, di kaki kanstin, dan di sela paving
  const gugur = (x, y, z, r, L) => { const a = R(0, 6.3), e = arah(a, R(-.05, .3)).multiplyScalar(L), l = V(-sin(a), R(-.35, .35), cos(a)).multiplyScalar(L * .375), k = R(.72, 1.15); kartu(tikar, V(x, y, z), e, l, 'gugur' + r, keAtas(), [k, k, k], { goyang: 0, lentur: R(-.5, .5), helaiDaun: 0 }); };
  const diPulau = (x, z) => PULAU.some(p => dalam(p, x, z) && tepi(p, x, z) > .1), tinggi = (x, z) => diPulau(x, z) ? .128 + rnd() * .02 : .013;
  const sebar = (cx, cz, rr, n, jenis, L) => { for (let i = 0; i < n; i++) { const a = R(0, 6.3), d = rr * Math.pow(rnd(), .62), x = cx + cos(a) * d, z = cz + sin(a) * d; if (PULAU.some(p => tepi(p, x, z) < .1)) continue; const y = tinggi(x, z); if (y < .1 && rnd() < .55) continue; gugur(x, y, z, jenis(), R(...L)); } };
  const pucat = () => rnd() * 4 | 0, coklat = () => 4 + (rnd() * 4 | 0);
  sebar(14.63, 2.83, 3, 190, pucat, [.07, .125]); sebar(13.05, 8.85, 3.4, 260, pucat, [.07, .13]); sebar(16.9, -6.2, 2.5, 60, pucat, [.07, .12]);
  for (const [x, z, n] of [[7.7, 8.1, 150], [2.85, 8.75, 100], [-2.6, 9.3, 70], [-8.85, 10.3, 60], [-12.9, 10.8, 90], [9.7, -9.1, 80], [14.9, -10, 50], [.4, -8.1, 60], [-9, -7.7, 60]]) sebar(x, z, 3.6, n, coklat, [.035, .06]);
  for (const p of PULAU.slice(0, 2)) for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const L = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]); for (let s = 0; s < L; s += R(.03, .3)) { const x = p[j][0] + (p[i][0] - p[j][0]) * s / L, z = p[j][1] + (p[i][1] - p[j][1]) * s / L; if (Math.hypot(x - MX, z - MZ) > 11 + rnd() * 9) continue; const nx = (p[i][1] - p[j][1]) / L, nz = -(p[i][0] - p[j][0]) / L, sg = dalam(p, x + nx * .2, z + nz * .2) ? -1 : 1, o = .1 + .16 * rnd() * rnd(); gugur(x + nx * sg * o, .012, z + nz * sg * o, rnd() < .35 ? pucat() : coklat(), R(.03, .065)); } }
  jaring('tikar', tikar, false);
  // helai pendek hanya digambar kalau kamera cukup dekat
  { const I = helaian.i, n = I.length / 6, U = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[U[i], U[j]] = [U[j], U[i]]; } helaian.i = U.flatMap(q => I.slice(q * 6, q * 6 + 6)); const m = jaring('helaian', helaian, false), P = V(0, 0, 0); m.onBeforeRender = (r, s, cam) => { sebelum(r); P.set(MX, 0, MZ).applyMatrix4(m.matrixWorld); const d = cam.position.distanceTo(P); m.geometry.setDrawRange(0, (n * jepit(1.7 - d / 24, .12) | 0) * 6); }; }
  G.userData.trunks = [[7.7, 8.1], [2.85, 8.75], [-2.6, 9.3], [-8.85, 10.3], [-12.9, 10.8], [-9, -7.7], [.4, -8.1], [9.7, -9.1], [14.9, -10], [14.63, 2.83], [13.05, 8.85], [16.9, -6.2]];
  // tepi jalan lingkar menara: bentuk pohon dan semak yang sama, ditanam terakhir supaya acakan di atas tidak bergeser
  { const h = peneduhHalus(); for (const n of ['peneduh', 'peneduhjauh']) { const m = G.getObjectByName(n); m.geometry.dispose(); m.geometry = h.clone(); m.computeBoundingSphere(); } }
  const bentuk = n => G.getObjectByName(n).geometry.clone();
  tanam('perdulingkar', bentuk('perdu'), SEMAK_LINGKAR.map(([x, z, w, h]) => [x, z, [w / .82, h, w / .82], , [.95, 1, .9], .03]));
  tanam('pohonlingkar', bentuk('pohonhalaman'), POHON_LINGKAR.map(([x, z, s]) => [x, z, s, , [.42, .4, .4], .02]));
  // untuk daerah lain: bentuk yang sudah ada, ditanam di kelompoknya sendiri. daftar: [x, z, skala, putar, warna, y]
  // hutan kampus di rekaman tidak seragam: ada yang hijau muda, kekuningan, dan gelap, tingginya juga berbeda
  const ragam = m => { const A = m.instanceMatrix.array, W = [[1, 1, 1], [1, 1, 1], [1.28, 1.16, .95], [.8, .86, .95], [1.5, 1.28, .92], [1.2, 1.0, .85], [.92, 1.04, 1.04]]; for (let i = 0; i < m.count; i++) { const a = acak(A[i * 16 + 12] * 7 | 0, A[i * 16 + 14] * 7 | 0), b = acak(A[i * 16 + 14] * 11 | 0, A[i * 16 + 12] * 5 | 0), w = W[a * W.length | 0], h = .84 + .34 * b; m.getColorAt(i, C); m.setColorAt(i, C.setRGB(C.r * w[0], C.g * w[1], C.b * w[2])); for (const k of [4, 5, 6]) A[i * 16 + k] *= h; } };
  G.userData.tanam = (nama, jenis, daftar) => { const m = tanam(nama, bentuk(jenis), daftar); if (jenis === 'peneduhjauh') ragam(m); G.remove(m); return m; };
  return G;
}
