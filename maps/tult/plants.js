// Vegetasi parkiran TULT. Satuan meter; X kanan, Z ke bawah peta, Y ke atas.
// Semua tanaman memakai satu atlas foto dan satu material (daunfoto.js).
// hemat: true = untuk telepon, helai rumput pendek dikurangi (tajuk dan tikar jerami tetap)
import { pohonAsrama, diKompleks as diAsrama } from './asrama.js';
import { diKampus } from './kampus.js';
import { diJalan } from './simpang.js';
const diKompleks = (x, z) => diAsrama(x, z) || diKampus(x, z);
import { bahanDaun, siapkan } from './daunfoto.js';
import { SEMAK_LINGKAR, POHON_LINGKAR } from './lingkar.js';
export function plants(T, { aniso = 8, hemat = false } = {}) {
  let seed = -1538871920; // menyambung dari versi yang masih menggambar atlasnya sendiri, supaya letak semua pohon (dan peta tabrakan) tidak bergeser
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = (a, b) => a + (b - a) * rnd(), jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), { sin, cos, PI } = Math;
  const acak = (i, j) => { let t = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const derau = (x, z) => { const i = Math.floor(x), j = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(z - j), a = acak(i, j), b = acak(i + 1, j), c = acak(i, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + acak(i + 1, j + 1)) * u * v; };

  // ---------- letak gambar di atlas foto, dalam ukuran nalar 2048 x 1024 (sama dengan REG di alat/tanaman/atlas.py)
  const AW = 2048, AH = 1024;
  const REG = { halus: [1024, 256, 256, 256], lebar: [1280, 256, 256, 256], mangga: [1536, 256, 256, 256], ungu: [1792, 256, 256, 256], tikar: [0, 512, 512, 512], tunas: [1792, 896, 128, 128], bunga: [1920, 896, 128, 128], jr0: [512, 512, 512, 192], jr1: [512, 704, 512, 192], kulit1: [512, 896, 512, 128],
    perdu: [1024, 512, 256, 256], pita: [1280, 512, 256, 256], heli: [1536, 512, 256, 256], tiang: [1792, 512, 256, 256], pisang: [1024, 768, 128, 256], palem: [1152, 768, 128, 256], gulma: [1280, 768, 256, 256], kulit2: [1536, 768, 512, 128], runcing: [1536, 896, 256, 128] };
  for (let i = 0; i < 8; i++) { REG['ket' + i] = [i % 4 * 256, (i >> 2) * 208, 256, 208]; REG['gugur' + i] = [i * 128, 416, 128, 96]; if (i < 4) REG['jari' + i] = [1024 + i * 256, 0, 256, 256]; }
  const { mat, sebelum, sesudah, uniform } = bahanDaun(T, { aniso, hemat });

  // ---------- perakit bentuk: p titik, n normal, u uv, c warna, a (daun?, goyang), i indeks, s gumpal daun untuk hitungan teduh
  const rig = () => ({ p: [], n: [], u: [], c: [], a: [], i: [], s: [], l: [], lob: null }); // lob: gumpal yang sedang dirakit (lihat atribut lob di daunfoto.js)
  const arah = (yaw, el) => V(cos(yaw) * cos(el), sin(el), sin(yaw) * cos(el));
  // kartu daun: b pangkal, e vektor panjang, l setengah lebar (ke sisi bawah gambar), sisi = letak pangkal di gambar
  const kartu = (o, b, e, l, reg, nf, k, { sisi = 'L', lentur = 0, goyang = .012, u0 = 0, u1 = 1, isi = .45, kb = 1, helaiDaun = 1, ruas = 0 } = {}) => {
    const [x, y, w, h] = REG[reg], m = ruas || (lentur ? 2 : 1), q0 = o.p.length / 3, P = b.clone(), L = e.length(), d = e.clone().divideScalar(L);
    for (let j = 0; j <= m; j++) {
      const s = j / m; for (const t of [-1, 1]) {
        const X = P.x + l.x * t, Y = P.y + l.y * t, Z = P.z + l.z * t, n = nf(X, Y, Z), W = (t + 1) / 2, q = s ? 1 : kb; let U = s, S = W; if (sisi === 'B') { U = u0 + (u1 - u0) * W; S = 1 - s; } else if (sisi === 'T') { U = W; S = s; }
        o.p.push(X, Y, Z); o.n.push(n.x, n.y, n.z); o.u.push((x + 3 + U * (w - 6)) / AW, (y + 3 + S * (h - 6)) / AH); o.c.push(k[0] * q, k[1] * q, k[2] * q); o.a.push(helaiDaun, goyang * (.4 + .6 * s)); if (o.lob) o.l.push(...o.lob, 0);
      }
      if (j === 0) o.s.push([b.x + e.x * .5, b.y + e.y * .5, b.z + e.z * .5, L * 2 * l.length() * isi]);
      if (j < m) { P.addScaledVector(d, L / m); d.y -= lentur; d.normalize(); }
    }
    for (let j = 0; j < m; j++) { const q = q0 + j * 2; o.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  };
  // kaki pohon melebar dan berakar papan, dan batangnya tidak bulat sempurna; hanya ruas yang berpangkal di tanah
  const lekuk = (y, a, r0, f) => { const k = Math.exp(-Math.max(0, y) / (r0 * 1.7 + .03)); return 1 + k * (.32 + .34 * Math.pow(Math.max(0, cos(a * 2.5 + f)), 2) + .22 * sin(a * 3 + f * 2)) + .07 * sin(a * 2 + y * 2.3 + f) + .05 * sin(a * 3 - y * 4.1); };
  const pipa = (o, P, r0, r1, sisi, reg = 'kulit1', k = [1, 1, 1], goyang = 0, dahan = null) => {
    const kaki = !hemat && !dahan && r0 > .03 && P[0].y < .05; if (kaki) { const Q = [P[0].clone()], N0 = P.length, L0 = P[0].distanceTo(P[1]), A0 = P[0]; for (const t of [.12, .3, .6]) Q.push(P[0].clone().lerp(P[1], jepit(t * r0 * 9 / P[0].distanceTo(P[1]), 0, .3 * t + .5 * t * t))); Q.push(...P.slice(1)); const rr = i => r0 + (r1 - r0) * (i < 4 ? Q[i].distanceTo(A0) / L0 : i - 3) / (N0 - 1); P = Q; P.jari = P.map((_, i) => rr(i)); sisi += 3; }
    const [x, y, w, h] = REG[reg], b = o.p.length / 3, n = P.length, ulangan = jepit(25 * r0, .5, 2.4); let s = null, len = 0;
    for (let i = 0; i < n; i++) {
      const d = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); if (i) len += P[i].distanceTo(P[i - 1]);
      s = s ? s.addScaledVector(d, -s.dot(d)).normalize() : d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : UP).normalize(); const t = s.clone().cross(d), r = P.jari ? P.jari[i] : r0 + (r1 - r0) * i / (n - 1), z = len / ulangan % 2, U = z > 1 ? 2 - z : z;
      for (let j = 0; j <= sisi; j++) { const a = j / sisi * PI * 2, c = cos(a), e = sin(a), nx = s.x * c + t.x * e, ny = s.y * c + t.y * e, nz = s.z * c + t.z * e, rk = kaki ? r * lekuk(P[i].y - P[0].y, a, r0, r0 * 91) : r; if (o.lob) o.l.push(...o.lob, dahan ? dahan[0] + (dahan[1] - dahan[0]) * i / (n - 1) : 0); o.p.push(P[i].x + nx * rk, P[i].y + ny * rk, P[i].z + nz * rk); o.n.push(nx, ny, nz); o.u.push((x + 4 + (w - 8) * U) / AW, (y + 6 + (h - 12) * j / sisi) / AH); o.c.push(k[0] * .58, k[1] * .64, k[2] * .80); /* foto kulitnya terlalu jingga: di kampus cokelat abu gelap */ o.a.push(0, goyang * i / n); }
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
  const geo = o => { const G = new T.BufferGeometry(); for (const [k, a, s] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3], ['aux', o.a, 2]]) G.setAttribute(k, new T.Float32BufferAttribute(a, s)); if (o.rimba) { const n = o.p.length / 3, L = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const k = o.l[i * 5 + 3], t = o.l[i * 5 + 4]; L.set([o.l[i * 5], o.l[i * 5 + 1], o.l[i * 5 + 2], k === 1 ? 1 : k < 0 ? k : k + jepit(t, 0, .999) * .96], i * 4); } G.setAttribute('lob', new T.BufferAttribute(L, 4)); } G.setIndex(o.i); return G; };
  // normal tajuk: keluar dari pusat dan condong ke atas, dengan sedikit acak per kartu
  const tajukN = (cx, cy, cz, naik, jt) => { const a = R(-jt, jt), b = R(-jt, jt), c = R(-jt, jt); return (x, y, z) => { const n = V(x - cx, (y - cy) * .8, z - cz).normalize(); n.x += a; n.y += naik + b; n.z += c; return n.normalize(); }; };

  // ---------- ketapang kencana: batang lurus ramping, lengan panjang nyaris lurus naik ke luar dan meruncing seperti bulu.
  // Ranting pendek berselang-seling ke samping dan tunas tegak di atas lengan; langit terlihat di antara lengan.
  const ketapang = ({ fork, arms, rb = .07, puncak = 0, jarak = .19, L = .5, tabung = true, sek = .17, lean = .03, lebar = .38, awal = .08, pekat = .34, dasar = .28, liuk = .045, lurus = 0 }) => {
    const o = rig(), lx = R(-1, 1) * lean * fork, lz = R(-1, 1) * lean * fork, atas = puncak || Math.max(.3, ...arms.map(a => a[0])), B = [V(0, -.04, 0), V(lx * .15 + .01, fork * .3, lz * .15), V(lx * .5 - .015, fork * .65, lz * .5 + .012), V(lx, fork, lz), V(lx * 1.25, fork + atas + .02, lz * 1.25)];
    pipa(o, B, rb, rb * .5, 8);
    const N = tajukN(lx, fork - .4, lz, 1.05, .34), kipas = (p, d, l, rebah, k0 = 1) => { const u = UP.clone().addScaledVector(d, -d.y).normalize().applyAxisAngle(d, R(-.5, .5) + (rebah === 2 ? 1.4 : rebah ? (rnd() < .5 ? 1 : -1) * 1.4 : 0)), k = R(.82, 1.16) * k0; const j = rnd() * 8 | 0, w = [k * R(.94, 1.06), k, k * R(.9, 1.04)]; if (hemat) return kartu(o, p, d.multiplyScalar(l), u.multiplyScalar(-l * .35), 'ket' + j, N, w);
      // satu ranting = dua gugus kecil berselang-seling, supaya helainya seukuran daun ketapang kencana yang asli
      for (const [m, t, s] of [[0, .30, .68], [.40, -.34, .64]]) { const e = d.clone().applyAxisAngle(u, j & 1 ? t : -t), g = u.clone().applyAxisAngle(d, t); kartu(o, p.clone().addScaledVector(d, l * m), e.multiplyScalar(l * s * 1.16), g.multiplyScalar(-l * s * .31), 'ket' + (m ? j + 3 & 7 : j), N, w); } };
    for (const [dh, yaw, el, LL] of arms) {
      const p0 = dh < 0 ? pada(B.slice(0, 4), jepit(1 + dh / fork, 0, .99)) : V(lx, fork + dh, lz), P = jalur(p0, yaw, (el > .6 ? .6 + (el - .6) * .42 : el) - .02, LL, 7, .12, liuk); pipa(o, P, rb * .36 * Math.sqrt(LL / 3) + .005, .004, 5, 'kulit1', [1, 1, 1], .006);
      let j = rnd() * 6 | 0; for (let d = LL * awal + .08; d < LL * .96; d += sek * R(.8, 1.2) * (1 - .25 * d / LL), j++) {
        const t = d / LL, q = pada(P, t), D = tuju(P, t), lb = V(-D.z, 0, D.x).normalize(), tegak = j % 5 < 2, s = j % 2 ? 1 : -1, kecil = 1 - .36 * t, E = D.clone(); let l2;
        if (tegak) { l2 = R(.24, .74) * Math.pow(1 - t, .6) + .08; E.multiplyScalar(R(.5, 1)).addScaledVector(lb, R(-.45, .45)); E.y += R(.23, .39); }
        else { l2 = LL * lebar * Math.pow(1 - t, .6) * Math.min(1, .4 + t * 1.7) * R(.55, 1.25) + .04; const sud = R(.6, 1.05); E.multiplyScalar(cos(sud)).addScaledVector(lb, s * sin(sud)); E.y += R(-.06, .28); }
        E.normalize(); if (tabung && l2 > .6) pipa(o, [q, q.clone().addScaledVector(E, l2)], .004 + .006 * l2, .003, 3, 'kulit1', [.95, .95, .95], .008);
        for (let a = .02, i = j; a < l2 - .08; a += jarak * R(.8, 1.2), i++) { const z = i % 2 ? 1 : -1, le = V(-E.z, 0, E.x).normalize(), f = E.clone().multiplyScalar(R(.75, 1)).addScaledVector(le, z * R(.25, .75)); f.y += R(-.06, .3); kipas(q.clone().addScaledVector(E, a), f.normalize(), L * R(.76, 1.06) * kecil, tegak ? i % 3 === 0 || (i % 3 === 1 && 2) : i % 6 > 0, .92); }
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
  const menjariRig = (batang, pucuk, n = 25) => { const lama = menjariKasar(batang, pucuk, n); if (hemat) return lama; const s1 = seed; seed = 5151 + pucuk.length * 17; const o = menjariHalus(batang, pucuk, n); seed = s1; return o; }; // yang kasar tetap dirakit supaya undian sesudahnya tidak bergeser
  // tiap gerombol dipecah jadi beberapa pucuk kecil di ujung ranting bercabang; helainya sempit, melengkung, bertangkai, sebagian menguning
  const menjariHalus = (batang, pucuk, n) => {
    const o = rig(), titik = []; for (const [P, a, b] of batang) { const p = P.map(q => V(...q)), c = new T.CatmullRomCurve3(p), m = p.length * 5, q = c.getPoints(m).map((v, i) => i && i < m ? v.add(V(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(a * .16)) : v); q.jari = q.map((_, i) => (a + (b - a) * i / m) * (1 + .10 * sin(i * 2.1) + R(-.05, .09) + (P[0][1] < .02 ? .55 * Math.exp(-i * .9) : .25 * Math.exp(-i * 1.4)))); pipa(o, q, a, b, a > .04 ? 11 : 7, 'kulit2', [1.12, 1.06, .98], 0, [0, 0]); q.forEach((v, i) => titik.push([v, a + (b - a) * i / m])); }
    for (const [x, y, z, tp = .6] of pucuk) {
      const e = V(x, y, z); let bd = 1e9, asal = null, ra = .02; for (const [v, w] of titik) { const d = v.distanceTo(e) + Math.max(0, v.y - y + .25) * 3; if (d < bd) { bd = d; asal = v; ra = w; } }
      const tengah = asal.clone().lerp(e, .55); tengah.y -= .1 * asal.distanceTo(e); pipa(o, [asal.clone(), tengah, e], Math.min(ra * .7, .02), .008, 6, 'kulit2'); const ar = e.clone().sub(tengah).normalize().addScaledVector(UP, .4).normalize();
      for (let j = 0; j < 4; j++) { const d = ar.clone().addScaledVector(arah(j * 2.1 + R(-.5, .5), R(-.2, .5)), j ? R(.7, 1.2) : .1).normalize(), u = (j ? tengah.clone().lerp(e, R(.5, 1)) : e).clone().addScaledVector(d, tp * R(.35, .62)); pipa(o, [j ? tengah.clone().lerp(e, .6) : e, u.clone().lerp(e, .45), u], .007, .0035, 4, 'kulit2', [1, 1, .9], .01);
        // helai panjang sempit satu per satu, tersusun roset: yang muda tegak dan pucat, yang tua merunduk dan gelap
        const banyak = n * 1.6 | 0, kg = R(.86, 1.12); for (let i = 0; i < banyak; i++) { const t = i / banyak, a = i * 2.4 + R(-.35, .35), f = arah(a, 1.2 - 1.9 * t + R(-.25, .25)).addScaledVector(d, .4 * (1 - t)).normalize(), l = V(-f.z, 0, f.x).normalize().applyAxisAngle(f, R(-.6, .6)), s = R(.17, .29) * (.70 + .45 * t), k = kg * R(.78, 1.2) * (1.30 - .55 * t), kn = rnd() < .03 ? 1 : 0; kartu(o, u.clone().addScaledVector(d, .02 - tp * .42 * t), f.multiplyScalar(s), l.multiplyScalar(s * R(.50, .74)), 'gugur' + (rnd() * 4 | 0), tajukN(x, y - .3, z, .8, .42), kn ? [k * .50, k * .50, k * .36] : [k * .185, k * .305, k * .25], { lentur: R(.25, .75), ruas: 2, goyang: .024, isi: .12 }); } }
    }
    return teduh(o, .2, .30, .3);
  };
  const menjariKasar = (batang, pucuk, n = 25) => {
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
    if (!hemat) { const s1 = seed; seed = 881; for (let i = 0; i < 85; i++) { const t = Math.pow(rnd(), .6), a = R(0, 6.3), r = jari(t) * R(.92, 1.06), m = N(a, t), e = m.clone().addScaledVector(UP, R(.3, 1.3)).addScaledVector(V(R(-1, 1), 0, R(-1, 1)), .4).normalize(), s = R(.10, .22) * (.7 + .5 * t), l = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(e).normalize(), k = R(.7, 1.25) * (.55 + .5 * t), md = t > .55 && rnd() < .5 ? R(.3, 1) : 0; kartu(o, V(cos(a) * r, .02 + t * .93, sin(a) * r).addScaledVector(e, -s * .35), e.multiplyScalar(s), l.multiplyScalar(s * R(.28, .5)), 'perdu', () => m, [k * (1 + .7 * md), k * (1 - .1 * md), k * (1 - .35 * md)], { goyang: .008, isi: .3 }); } seed = s1; } // tunas liar yang belum dipangkas; daun dan tunas dijaga di bawah 340 kartu supaya tetap berkurang lambat (jarak.js)
    return geo(o);
  };

  // ---------- tajuk bergumpal: gugus daun di permukaan beberapa bola
  const gumpal = ({ H, Rm, kaki, reg, n, besar, lobus = 8, pipih = .8, rb = .1, kulit = 'kulit1', sel = .5, pekat = .5, dasar = .3, sebar = .56, k0 = 1, rl = [.4, .54], isian = [.62, 1.04], acakan = 0, cabang = 99, rimba = -1 }) => {
    if (rimba >= 0 && !hemat) return tajukRimba({ H, Rm, kaki, reg, n, besar, rb, kulit, sel, pekat, dasar, k0, acakan, rimba });
    const s0 = seed; // acakan: berapa angka acak yang dihabiskan. Jumlah kartu beda tiap mutu, tetapi letak pohon sesudahnya (dan peta tabrakan) harus sama
    const o = rig(), hy = (H - kaki) / 2, cy = kaki + hy, B = [V(0, -.05, 0), V(R(-.06, .06), kaki * .5, R(-.06, .06)), V(0, kaki, 0), V(0, cy, 0)], L = []; pipa(o, B, rb, rb * .5, 7, kulit);
    for (let i = 0; i < lobus; i++) { const a = i * 2.4 + R(-.2, .2), r = i ? Rm * sebar * R(.72, 1.12) : Rm * .1, c = V(cos(a) * r, cy + hy * (i ? R(-.3, .34) : .4), sin(a) * r); L.push([c, Rm * R(...rl)]); if (i && i < cabang) { const q = V(0, kaki * R(.85, 1.1), 0); pipa(o, [q, V(q.x + (c.x - q.x) * .34, q.y + (c.y - q.y) * R(.5, .68) + .02 * H, q.z + (c.z - q.z) * .34), V(q.x + (c.x - q.x) * .74, q.y + (c.y - q.y) * .92, q.z + (c.z - q.z) * .74), c], rb * .5, .015, 4, kulit); } }
    for (let i = 0; i < n; i++) { const [c, r] = L[i % lobus], d = arah(R(0, 6.3), Math.asin(R(-.62, 1))), q = c.clone().add(V(d.x * r, d.y * r * pipih, d.z * r).multiplyScalar(R(...isian))), u = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(d).normalize(), v = d.clone().cross(u).normalize(), tl = R(-.8, .8), e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)), s = besar * R(.75, 1.2), m = d.clone().addScaledVector(q.clone().sub(V(0, cy, 0)).normalize(), .7); m.y += .45; m.x += R(-.25, .25); m.z += R(-.25, .25); m.normalize(); const k = k0 * R(.86, 1.12); kartu(o, q.addScaledVector(e, -s / 2), e.multiplyScalar(s), v.multiplyScalar(s / 2), reg, () => m, [k * R(.94, 1.06), k, k * R(.9, 1.05)], { goyang: .02, isi: .5 }); }
    if (acakan) seed = (s0 + Math.imul(acakan, 0x6D2B79F5)) | 0;
    return geo(teduh(o, sel, pekat, dasar));
  };

  // pohon bergumpal yang gumpalnya bisa disusun ulang tiap pohon (daunfoto.js): dahan bercabang dua kali, ranting halus di dalam gumpal, daun di kulitnya. rimba = nomor ukuran di shader
  const tajukRimba = ({ H, Rm, kaki, reg, n, besar, rb, kulit, sel, pekat, dasar, k0, acakan, rimba }) => {
    const s0 = seed; seed = 7001 + rimba * 131; const o = rig(), J = 26, bebas = [0, 0, 0, 1]; o.rimba = true; o.lob = bebas; const cy = (kaki + H) / 2, hy = (H - kaki) / 2;
    const B = [V(0, -.05, 0), V(R(-.05, .05) * Rm * .3, kaki * .45, R(-.05, .05) * Rm * .3), V(R(-.04, .04) * Rm, kaki, R(-.04, .04) * Rm), V(R(-.05, .05) * Rm, cy, R(-.05, .05) * Rm), V(0, kaki + hy * 1.45, 0)]; pipa(o, B, rb * 1.12, rb * .22, 8, kulit);
    const L = []; for (let i = 0; i < J; i++) { const t = (i + .5) / J, a = i * 2.39996 + R(-.25, .25), y = -.78 + 1.6 * t, r = i === J - 1 ? .08 : Math.sqrt(Math.max(.05, 1 - y * y * .9)) * R(.45, .80); L.push([V(cos(a) * r * Rm, cy + hy * y * .86, sin(a) * r * Rm), Rm * R(.23, .34) * (1.08 - .22 * t)]); }
    L.forEach(([c, r], i) => { const kd = rimba * 64 + i, dari = pada(B, jepit(.42 + .42 * (c.y - kaki) / (H - kaki) + R(-.05, .05), .44, .95)), tg = dari.clone().lerp(c, .5); tg.y -= .10 * dari.distanceTo(c) - R(0, .05) * H; tg.x += R(-.05, .05) * Rm; tg.z += R(-.05, .05) * Rm;
      o.lob = [c.x, c.y, c.z, 2 + kd]; const q = [dari, tg, tg.clone().lerp(c, .55), c]; pipa(o, q, rb * .40 * R(.7, 1.1), rb * .07, 3, kulit, [1, 1, 1], 0, [0, 1]);
      o.lob = [c.x, c.y, c.z, -1 - kd]; for (let j = 0; j < 3; j++) { const d = arah(j * 2.09 + R(-.5, .5), R(-.1, 1.1)); pipa(o, [c.clone().addScaledVector(d, -.05 * r), c.clone().addScaledVector(d, r * R(.65, .78))], rb * .07 + .004, .004, 3, kulit, [.9, .9, .9], .01, [1, 1]); } });
    const bobot = L.map(l => l[1] ** 2), jml = bobot.reduce((a, b) => a + b); L.forEach(([c, r], i) => { o.lob = [c.x, c.y, c.z, -1 - rimba * 64 - i]; const m0 = Math.round(n * bobot[i] / jml);
      for (let j = 0; j < m0; j++) { const d = arah(j * 2.39996 + R(-.5, .5), Math.asin(jepit(1 - 1.62 * (j + rnd()) / m0, -1, 1))), q = c.clone().add(V(d.x * r, d.y * r * .85, d.z * r).multiplyScalar(Math.min(1, R(.48, 1.08)))), u = V(R(-1, 1), R(-.45, .45), R(-1, 1)).cross(d).normalize(), v = d.clone().cross(u).normalize(), tl = R(-1.05, 1.05), e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)), s = besar * R(.62, 1.22), m = d.clone().addScaledVector(q.clone().sub(V(0, cy, 0)).normalize(), .55); m.y += .45; m.x += R(-.3, .3); m.y += R(-.2, .2); m.z += R(-.3, .3); m.normalize(); const k = k0 * R(.84, 1.14); kartu(o, q.addScaledVector(e, -s / 2), e.multiplyScalar(s), v.multiplyScalar(s / 2), reg, () => m, [k * R(.94, 1.06), k, k * R(.9, 1.05)], { goyang: .02, isi: .5 }); } });
    seed = acakan ? (s0 + Math.imul(acakan, 0x6D2B79F5)) | 0 : s0; return geo(teduh(o, sel, pekat * .8, dasar + .06));
  };

  // pohon peneduh kampus: tajuk lebar bergumpal dari banyak ranting kecil. Undiannya terpisah, supaya letak tanaman lain tidak bergeser
  const peneduhHalus = () => { const s0 = seed; seed = 20261; const o = gumpal({ H: 9.2, Rm: 5.5, kaki: 2.7, reg: 'lebar', n: hemat ? 260 : 900, besar: hemat ? 1.7 : .94, lobus: 19, pipih: .68, rb: .2, kulit: 'kulit2', sel: .62, pekat: .36, dasar: .24, sebar: .68, rl: [.30, .46], isian: [.55, 1.05], rimba: 0 }); seed = s0; return o; };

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
  // tajuk rimbun di foto hijau hangat (L 33-46), bukan kebiruan: warna tiap pohon diangkat, yang gelap lebih banyak
  const hangat = (k, tua) => { const l = (k[0] + k[1] + k[2]) / 3, f = (.16 + .85 * l) / l * (tua ? .84 : 1), g = Math.max(k[0], k[1]) * f; return [Math.max(k[0], k[1] * .97) * f * (tua ? 1.07 : 1), (k[1] * f + g) / 2, Math.min(k[2] * f, g * .8)]; };
  const tanam = (nama, geom, list, jenis = nama) => { // [x, z, skala | [sx,sy,sz], putar, warna, y]
    const m = new T.InstancedMesh(geom, mat, list.length); m.name = nama;
    list.forEach(([x, z, s = 1, r, col, y = SOIL], i) => { const S = Array.isArray(s) ? V(...s) : V(s, s, s); M.compose(V(x, y, z), Qt.setFromAxisAngle(UP, r ?? R(0, 6.28)), S); m.setMatrixAt(i, M); const k = col ? /^(pohon|peneduh|jarang)/.test(jenis) ? hangat(col, jenis[1] !== 'o') : col : [R(.92, 1.08), R(.95, 1.05), R(.9, 1.06)]; m.setColorAt(i, C.setRGB(k[0], k[1], k[2])); });
    m.computeBoundingSphere(); return pasang(m, true);
  };
  const jaring = (nama, o, bayang) => { const m = new T.Mesh(geo(o), mat); m.name = nama; return pasang(m, bayang); };

  // ketapang: letak pangkal batang dari foto yang diluruskan ke bidang tanah
  const terang = [1.12, 1.1, .95], redup = [.8, .85, .84];
  tanam('ketapang1', ketapang({ fork: 2.7, puncak: .7, arms: ukuran(-144.3, [[0, 178, .48, 3.3], [.3, 188, .86, 2.9], [.5, 164, 1.02, 3.2], [.65, 95, 1.28, 2.7], [.1, 4, .9, 3.7], [0, -14, .42, 1.7], [.05, 122, .36, 3.1], [.12, 62, .46, 3.2], [.15, 238, .4, 3.2], [.2, 298, .5, 3.3], [.4, 332, .8, 2.8], [.3, 213, .64, 2.7], [.35, 35, .72, 2.5], [-1, 270, .5, .7]]) }), [[2.85, 8.75, 1, 0], [7.7, 8.1, .95, -1.39], [.4, -8.1, [1.14, 1, 1.14], , [.9, .92, .88]], [.3, -24, .88], [5.3, -24.5, 1.05], [13.15, -41.1, .95, , terang]]);
  tanam('ketapang2', ketapang({ fork: 3, puncak: .35, arms: ukuran(13.9, [[0, 180, .52, 4.8], [0, 1, .33, 4.4], [.1, 13, .42, 3.9], [0, 163, .4, 3.4], [.2, 80, 1.1, 1.7], [.3, 205, 1.15, 1.7], [.25, 320, 1.0, 1.6], [0, 74, .32, 3.7], [.05, 120, .28, 3.4], [.05, -70, .38, 3.7], [0, -118, .34, 3.5], [.1, -34, .44, 3.1], [.1, 45, .5, 2.7], [.1, 222, .5, 2.8], [-1.2, 182, .5, .7]]) }), [[14.9, -10, 1, 0], [-2.6, 9.3, [.88, .9, .88], -.344], [-9.65, -22.75, .74, , terang], [14.3, -25.7, .84, , redup]]);
  tanam('ketapang6', ketapang({ fork: 2.75, puncak: 1.1, arms: ukuran(13.9, [[-1, 5, .42, 1.1], [.25, 180, .5, 4.4], [-.05, 189, .42, 4.4], [.5, 170, .76, 3.7], [.95, 30, 1.15, 2.1], [.2, -3, .42, 2.9], [-.35, 8, .3, 2.1], [-.3, 205, .12, 2], [0, 90, .3, 3.2], [.3, 65, .5, 2.9], [.4, 125, .52, 3.1], [.1, 270, .35, 3.3], [.35, 240, .5, 3.2], [.2, 305, .42, 3.1], [.8, 140, .95, 2.4], [.75, 320, .92, 2.3]]) }), [[9.7, -9.1, 1, 0, [.95, .92, .92]]]);
  tanam('ketapang3', ketapang({ fork: 2.5, rb: .12, arms: lengan([[0, 5, .16, 4.7], [.35, 5, .36, 4.8], [.9, 5, .62, 4.2], [1.5, 4, 1.0, 3.0]]), sek: .19, L: .58, jarak: .23, lebar: .3, awal: .05, pekat: .34, dasar: .28 }), [[-12.9, 10.8, [1.12, 1.17, 1.12], , [.88, .87, .74]], [-8.85, 10.3, [.7, 1.16, .7], , [.88, .87, .72]], [-9, -7.7, [.9, .84, .9], , [1.06, 1.04, .94]], [35.5, -20.2, .88, , [.78, .78, .7]], [42.2, -22, .8, , [.8, .77, .7]]]);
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
  tanam('pohonhalaman', gumpal({ H: 5, Rm: 2.7, kaki: 1.15, reg: 'lebar', n: hemat ? 420 : 780, besar: hemat ? .8 : .57, lobus: 17, pipih: .82, rb: .09, sel: .4, dasar: .2, sebar: .54, rl: [.27, .5], cabang: 12, acakan: 5660, rimba: 1 }), [
    [-27.7, 4.3, 1.12, [.43, .44, .23]], [-27.7, -5.1, 1.1, [.42, .39, .2]], [-27.4, -13.2, 1, [.54, .44, .24]], [-27.1, -29.4, .72, [.64, .51, .24]], [-27.4, -43, .8, [.7, .6, .45]], [-24.8, -61.9, [1.2, 1.55, 1.2], [.5, .45, .5], -1.7], [-24.7, -74.8, .56, [.44, .4, .42], -.4], [-25.9, -80.7, [1.05, 1.3, 1.05], [.38, .36, .42], -1.1], [-24.6, -95, [1.2, 1.6, 1.2], [.42, .4, .46], -1.6], [-29.5, -117, [1.35, 1.6, 1.35], [.36, .34, .42], -1.4], [-25, -114.5, [1.25, 1.5, 1.25], [.42, .4, .46], -1.3], [-27, -57.4, .3, [.8, .8, .7]],
    [-55.5, 12.7, [.95, 1.45, .95], [.46, .42, .5]], [-53, 13.1, [.8, 1.3, .8], [.43, .4, .55]], [-50.7, 12.6, [.95, 1.4, .95], [.48, .45, .5]], [-48.4, 13, [.85, 1.25, .85], [.48, .42, .52]], [-35.4, 12.6, [.76, 1.35, .76], [.54, .51, .43]], [-24.4, 13.2, [.7, 1.4, .7], [.82, .68, .72]],
    [-62.2, 6.9, 1.2, [.25, .19, .3]], [-62.2, -3.1, 1.05, [.36, .33, .48]], [-60.9, -10.5, .95, [.39, .35, .48]], [-55.3, -1.7, .82, [.25, .25, .46]], [-60.8, -23.5, 1, [.45, .41, .52]], [-60.6, -35.8, 1, [.46, .43, .66]], [-60.9, -48.1, 1.3, [.55, .48, .58]], [-55.6, -11.9, .6, [.25, .23, .48]], [-55.6, -22.1, .78, [.44, .38, .55]], [24.9, 14.4, [1.25, 1.5, 1.25], [.48, .41, .48]],
  ].map(([x, z, s, c, y = .02]) => [x, z, s, , c, y]).concat(PA.kecil.map(([x, z, s, c, r]) => [x, z, s, r, c, .02])).concat([[19, -23.5, .56, , [1.06, .9, 1]], [17.9, -26.3, .55, , [.92, .79, .9]], [-3, 31.5, [.42, .92, .42], , [.36, .42, .38]]]));
  // pohon peneduh besar: barat daya dan latar jauh
  const jauh = [[-74.9, 11.6, [1.3, .85, 1.3], [.24, .23, .2]], [-63.6, 23.3, .78, [.18, .18, .2]], [-31.2, 25, .6, [.35, .32, .29]], [-45.7, 35.5, .72, [.34, .32, .38]], [-66.4, 23.4, .62, [.29, .28, .23]], [-70, 31, .8, [.3, .27, .26]], [-35, 37, .7, [.3, .28, .3]], [-38, 27.4, .4, [.15, .15, .16]], [79, 44.6, 1.25, [.19, .19, .27]], [71, 51, 1.4, [.23, .23, .31]], [60.7, 45.5, 1.1, [.2, .18, .28]], [22.6, 54.3, .95, [.42, .46, .5]]];
  const latar = [[59.4, 59.5, 1.25], [51, 61, .7], [34.3, 70, 1.05], [91, 26, .85], [90, 15, .9]]; for (let i = 0; i < 24; i++) { const a = R(1.2, 3), d = R(84, 130); latar.push([cos(a) * d - 8, sin(a) * d + 6, R(.85, 1.35)]); }
  for (let i = 0; i < 6; i++) latar.push([R(-80, -72), -64 + i * 13 + R(-3, 3), R(.6, .85)]);
  tanam('peneduh', gumpal({ H: 9, Rm: 5.4, kaki: 2.8, reg: 'halus', n: hemat ? 345 : 620, besar: hemat ? 1.6 : 1.2, lobus: 21, pipih: .62, rb: .2, sel: .8, pekat: .45, sebar: .68, rl: [.24, .48], cabang: 15, acakan: 4378 }), jauh.map(([x, z, s, c]) => [x, z, s, , c, 0]));
  tanam('peneduhjauh', gumpal({ H: 9, Rm: 5.4, kaki: 2.8, reg: 'halus', n: hemat ? 200 : 380, besar: hemat ? 2.1 : 1.5, lobus: 14, pipih: .62, rb: .2, sel: .8, pekat: .45, sebar: .68, rl: [.28, .52], cabang: 9, acakan: 2002 }), latar.filter(q => !((q[0] < -88 || q[1] > 24) && diKompleks(q[0], q[1])) && !diJalan(q[0], q[1], .8)).map(q => { const k = R(.8, 1.5); return [...q, , [.36 * k * R(.9, 1.1), .36 * k, .36 * k], 0]; }).concat(PA.besar.map(([x, z, s, c, r]) => [x, z, s, r, c, 0])));
  // pohon besar berdaun halus yang jarang: cabang kelabu terlihat di sela daun
  tanam('jarang', gumpal({ H: 11, Rm: 6.4, kaki: 4, reg: 'halus', n: 480, besar: 1.05, lobus: 16, pipih: .62, rb: .17, kulit: 'kulit2', sel: .9, pekat: .3, dasar: .35, sebar: .66, rl: [.32, .48], isian: [.3, .98] }), [[-42.6, 26.6, 1.1, , [.6, .53, .6], 0], [-37.4, 25.4, .95, , [.58, .51, .6], 0], [-57.4, 22.3, .55, , [.46, .43, .42], 0], [-52.8, 22.3, .46, , [.5, .46, .5], 0], [-73, 24, .8, , [.47, .39, .38], 0], [-41, 33, .9, , [.52, .45, .48], 0]]);

  // tanaman satuan
  const lain = rig();
  tempel(lain, menjariBesar, 13.05, SOIL, 8.85, 1, -PI / 6);
  for (const [x, z, h, n] of [[-4, 25.8, 3.3], [-7.5, 26.8, 3.6], [-10.9, 27.6, 5.1], [-11.8, 25.3, 3.6], [-15.1, 26.4, 5.5, 14], [-12.6, 32, 4.2], [6.6, 35.6, 5.2]]) tempel(lain, glodokan(h, n || 8), x, 0, z, 1, R(0, 6));
  tempel(lain, kolomRimbun(6.5, .34, 2.4), 1, 0, 37.8);
  const pisang = pelepah('pisang', 11, 1.75, .28, .8, .5, 1.25), palem = pelepah('palem', 15, 1.9, .36, 1.5, .1, 1.15), hanjuang = perduUngu(1.5, 6);
  for (const [x, z, s] of [[22.7, 33.5, 1.4], [31.5, 36, 1.4], [33.2, 38, 1.2], [-61, 27, 2.1], [-63, 28.2, 1.9], [-60.4, 29, 1.7], [-63.8, 26.4, 1.6]]) tempel(lain, pisang, x, 0, z, s, R(0, 6), x < 0 ? [.2, .2, .15] : [.42, .40, .32]);
  for (const [x, z, s] of [[5.8, 38.6, 1.1], [3.2, 41.5, 1.25], [-1, 40, 1], [7.4, 42, [.85, 2.15, .85]]]) tempel(lain, palem, x, 0, z, s, R(0, 6), [.25, .22, .37]);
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
  for (let z = -84; z < 5; z += R(.6, 1.5)) { if (derau(z * .23, 5) < .4) continue; const x = -20.15 + R(-.14, .14), Z = z + R(-.25, .25), k = R(.62, .95), H = R(.95, 1.5), a = R(0, 6.3); for (let i = 0; i < 3; i++) { const b = a + i * 1.05; kartu(lain, V(x, -.05, Z), V(R(-.2, .2), H, R(-.2, .2)), V(cos(b) * .62, 0, sin(b) * .62), 'heli', tajukN(x, -.4, Z, 1, .3), [k * .74, k * .70, k * .80], { sisi: 'B', goyang: .025, kb: .42 }); } }
  // gulma dan perdu ungu di kaki pagar hitam
  const WR = [[28.78, -22.75], [28, -19.94], [27.06, -13.69], [25.81, -3.69], [24.25, 6], [23, 15.06], [21.75, 22.9]], ungu = perduUngu(3.6, 8);
  for (let i = 0; i < WR.length - 1; i++) { const [a, b] = [WR[i], WR[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let s = 0; s < L; s += R(.22, .6)) { const o = R(.1, .42), x = a[0] + dx * s - dz * o, z = a[1] + dz * s + dx * o, H = R(.14, .42), t = R(0, 3), k = R(.8, 1.15); kartu(lain, V(x, .1, z), V(R(-.05, .05), H, R(-.05, .05)), V(cos(t) * H * .55, 0, sin(t) * H * .55), 'gulma', tajukN(x, -.5, z, 1, .3), [k * 1.02, k, k], { sisi: 'B', goyang: .01, kb: .5 }); } }
  for (const [x, z, s] of [[27.5, -17, .9], [27.2, -15.4, 1.05], [26.8, -13.8, 1.12], [26.55, -12.2, 1.0], [26.3, -10.4, 1.1], [26.1, -8.8, .85]]) tempel(lain, ungu, x, .1, z, s, R(0, 6), [.95, .95, 1]);
  // runcing (agave) di median, palem kecil di ujung pulau, tanaman berduri berbunga merah di pulau dekat mobil
  const agave = semak('runcing', 5, .62, .03, [1, 1, 1], .7), kecil = pelepah('palem', 9, .85, .16, .35, .3, 1.2, .03);
  tempel(lain, agave, 16.75, .1, -55.7, 1.2, 0); tempel(lain, agave, 23.6, .1, -44.9, .65, 1); tempel(lain, kecil, 10.9, .1, -44.2, 1.2, 0); tempel(lain, kecil, 23.2, .1, -39.4, 1.1, 2);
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
  // warna jerami: pucat di tepi, coklat merah di tengah yang gundul, berumput zaitun berselang-seling di pulau yang jauh dari tempat mulai
  const rindang = [[11.5, 8.8, 1.9, 1], [7.7, 8.2, 1.7, .8], [2.85, 8.8, 1.9, .7], [-2.6, 9.3, 1.9, .6], [-12.6, 10.8, 2.6, .8], [13.05, 8.85, .9, .7], [14.6, 2.9, 1.1, .7], [9.7, -9.1, 1.6, .7], [14.85, -9.7, 1.5, .6], [.4, -8.1, 1.6, .7], [-9, -7.7, 1.7, .6], [16.9, -6.2, .8, .6]];
  const warna = (x, z, d) => {
    const a = derau(x * .5 + 3, z * .5), b = derau(x * 1.9, z * 1.9 + 7), h = jepit((derau(x * .8 + 40, z * .8) - .45) * 2.2) * jepit((Math.hypot(x - MX, z - MZ) - 6) / 8); let m = .55 * jepit((a - .3) * 2.2); for (const [X, Z, r, w] of rindang) m = Math.max(m, w * (.75 + .5 * b) * Math.exp(-((x - X) ** 2 + (z - Z) ** 2) / (r * r)));
    m = jepit(m) * jepit(.35 + d); const k = 2.06 * (.82 + .36 * b); return [k * (1 - .42 * m) * (.80 - .34 * h), k * (1 - .49 * m) * (.88 - .06 * h), k * (1 - .54 * m) * (1.06 - .50 * h)]; };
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
  { const s0 = seed; seed = 4711; const m = G.getObjectByName('jarang'), g = gumpal({ H: 10.6, Rm: 6.2, kaki: 4, reg: 'lebar', n: hemat ? 480 : 1000, besar: hemat ? 1.2 : .8, lobus: 20, pipih: .6, rb: .17, kulit: 'kulit2', sel: .62, pekat: .34, dasar: .26, sebar: .66, rl: [.26, .42], isian: [.5, 1.04], cabang: 12, rimba: 2 }); seed = s0; m.geometry.dispose(); m.geometry = g; m.computeBoundingSphere(); }
  // kebun kosong di timur parkiran: rumpun ilalang dan belukar liar, bergerombol, tingginya dari mata kaki sampai dada. Undiannya sendiri
  if (!hemat) { const s0 = seed; seed = 90217;
    const rumpun = () => { const o = rig(); for (let i = 0; i < 26; i++) { const a = i * 2.4 + R(-.4, .4), d = .62 * Math.sqrt(rnd()), H = R(.35, 1) * (1.1 - .5 * d), kr = rnd() < .16, reg = kr ? (rnd() < .5 ? 'jr0' : 'jr1') : rnd() < .6 ? 'gulma' : 'pita', b = R(0, 6.3), k = R(.75, 1.25), l = kr ? .34 : .34, u0 = R(0, .55); kartu(o, V(cos(a) * d, -.05, sin(a) * d), V(cos(a) * R(0, .35) * H, H, sin(a) * R(0, .35) * H), V(cos(b) * l * H, 0, sin(b) * l * H), reg, tajukN(0, -.6, 0, 1.1, .35), kr ? [k * .62, k * .84, k * .92] : [k * 1.2, k * 1.25, k * .8], { sisi: 'B', lentur: R(.1, .5), goyang: .05, kb: .45, u0: kr ? u0 : 0, u1: kr ? u0 + .42 : 1 }); } return geo(teduh(o, .2, .3, .45)); };
    const belukar = () => { const o = rig(); for (let j = 0; j < 9; j++) { const a = j * 2.4 + R(-.5, .5), H = R(.6, 1.75), P = jalur(V(cos(a) * R(.05, .5), -.05, sin(a) * R(.05, .5)), a, R(.75, 1.45), H, 4, -.25, .16); pipa(o, P, .014, .005, 3, 'kulit1', [1, 1, 1], .01, [0, 0]); const m = 9 + H * 7 | 0; for (let i = 0; i < m; i++) { const t = R(.18, 1), p = pada(P, t), b = R(0, 6.3), s = R(.30, .62) * (1.15 - .45 * t), f = arah(b, R(-.3, 1.2)), k = R(.7, 1.2) * (.75 + .4 * t); kartu(o, p.clone().addScaledVector(f, -.1 * s), f.multiplyScalar(s), V(-sin(b), R(-.7, .7), cos(b)).normalize().multiplyScalar(s * .5), i % 7 < 5 ? 'lebar' : 'tunas', tajukN(0, .1, 0, .8, .4), [k, k, k * .9], i % 7 < 5 ? { goyang: .02 } : { sisi: 'T', goyang: .02 }); } } return geo(teduh(o, .22, .4, .32)); };
    const rumah = [[20, 35.5, 8, 47], [57, 95, 18, 48], [43, 59, 7, 20.5], [89, 104, 14, 30], [94, 112, 58, 72]], A = [], B = []; for (let i = 0; i < 9000 && A.length < 430; i++) { const x = R(27, 128), z = R(9, 73), g = .6 * derau(x / 9 + 50, z / 9) + .4 * derau(x / 3.1, z / 3.1 + 20), dk = Math.exp(-Math.pow((x - 62) / 60, 2)); if (g < R(.40, .66) || rnd() > dk || rumah.some(q => x > q[0] && x < q[1] && z > q[2] && z < q[3]) || diJalan(x, z, 1.5) || diKampus(x, z)) continue; const h = R(.45, 1.25) * (.6 + .8 * g), k = R(.75, 1.2), kr = rnd() < .3 ? R(.1, .4) : 0; if (B.length < 90 && g > .56 && rnd() < .35) B.push([x, z, [h * R(.9, 1.5), h * R(.8, 1.3), h * R(.9, 1.5)], R(0, 6.3), [k * (.85 + kr), k * .95, k * .75], 0]); else A.push([x, z, [h * R(.8, 1.7), h, h * R(.8, 1.7)], R(0, 6.3), [k * (1 + kr), k, k * (.9 - kr)], 0]); }
    tanam('ilalang', rumpun(), A); tanam('belukar', belukar(), B); seed = s0; }
  const bentuk = n => G.getObjectByName(n).geometry.clone();
  tanam('perdulingkar', bentuk('perdu'), SEMAK_LINGKAR.map(([x, z, w, h]) => [x, z, [w / .82, h, w / .82], , [.95, 1, .9], .03]));
  tanam('pohonlingkar', bentuk('pohonhalaman'), POHON_LINGKAR.map(([x, z, s]) => [x, z, s, , [.42, .4, .4], .02]));
  // untuk daerah lain: bentuk yang sudah ada, ditanam di kelompoknya sendiri. daftar: [x, z, skala, putar, warna, y]
  // hutan kampus di rekaman tidak seragam: ada yang hijau muda, kekuningan, dan gelap, tingginya juga berbeda
  const ragam = m => { const A = m.instanceMatrix.array, W = [[1, 1, 1], [1.12, 1.1, .95], [1.42, 1.26, .95], [.74, .82, .92], [1.75, 1.45, .9], [1.35, 1.05, .8], [.88, 1.08, 1.05], [1.1, 1.3, .8]]; for (let i = 0; i < m.count; i++) { const a = acak(A[i * 16 + 12] * 7 | 0, A[i * 16 + 14] * 7 | 0), b = acak(A[i * 16 + 14] * 11 | 0, A[i * 16 + 12] * 5 | 0), w = W[a * W.length | 0], h = .72 + .62 * b * b + (b > .93 ? .22 : 0); m.getColorAt(i, C); m.setColorAt(i, C.setRGB(C.r * w[0], C.g * w[1], C.b * w[2])); for (const k of [4, 5, 6]) A[i * 16 + k] *= h; } };
  G.userData.tanam = (nama, jenis, daftar) => { const m = tanam(nama, bentuk(jenis), daftar, jenis); if (jenis === 'peneduhjauh') ragam(m); G.remove(m); return m; };
  // daun yang memudar di antara kamera dan kendaraan. kamera dan kendaraan: letak di dunia
  G.userData.ikut = (kamera, kendaraan) => { uniform.pKam.value.copy(kamera.position); if (kendaraan) uniform.pMobil.value.copy(kendaraan).setY(kendaraan.y + .9); else uniform.pMobil.value.set(0, -1e4, 0); };
  return G;
}
plants.siapkan = siapkan; // memuat gambar daun; tunggu sebelum plants() dipanggil
