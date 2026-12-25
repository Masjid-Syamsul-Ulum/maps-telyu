// Pengisi di sekitar kampus: rumah kampung, gudang, gedung jauh, pohon jauh, dan rincian tanah.
// Tiga gambar dipakai bersama supaya ringan, semuanya dibuat dari rekaman drone sendiri:
//   gambar/sekitar.jpg  20 petak: genteng, seng, dak, muka rumah, tembok samping, gedung (warna dan noda diukur dari atap di rekaman)
//   gambar/pohon.webp   tajuk pohon dari rekaman, batang digambar
//   gambar/tanah.jpg    R semak, G tanah kering, B sawah (gelap terangnya saja)
// Rumah warga hanya mirip gayanya: tiap rumah diundi, tidak ada yang meniru rumah tertentu.
const PI = Math.PI, KOL = 4, BAR = 5, TEPI = 5 / 256;
export const PETAK = { genteng: 0, gentengtua: 1, gentengabu: 2, gentengmerah: 3, sengkarat: 4, sengterang: 5, asbes: 6, dak: 7, muka: 8, jendela: 9, balkon: 10, warung: 11, plester: 12, samping: 13, terkelupas: 14, bata: 15, kantor: 16, pabrik: 17, menara: 18, spandek: 19 };
const uvP = (s, u, v) => [(s % KOL + TEPI + (1 - 2 * TEPI) * u) / KOL, 1 - ((s / KOL | 0) + TEPI + (1 - 2 * TEPI) * (1 - v)) / BAR];

let janji = null;
export function muatGambar(T, { aniso = 8 } = {}) {
  return janji ||= Promise.all([['sekitar.jpg', 1, 0], ['pohon.webp', 1, 0], ['tanah.jpg', 0, 1]].map(async ([f, warna, ulang]) => {
    const t = await new T.TextureLoader().loadAsync(new URL('./gambar/' + f, import.meta.url).href); if (warna) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = ulang ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = aniso; t.name = f; return t;
  })).then(([atlas, pohon, tanah]) => ({ atlas, pohon, tanah }), e => { janji = null; throw e; });
}
let bahan = null;
export const bahanSekitar = (T, gambar) => bahan ||= Object.assign(new T.MeshStandardMaterial({ map: gambar.atlas, vertexColors: true, roughness: .9 }), { name: 'sekitar' });

const lin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
const kali = (a, k) => a.map(v => v * k), DASAR = lin('#cbc6bb'), cat = h => lin(h).map((v, i) => v / DASAR[i]);
// cat tembok: kebanyakan putih kusam, krem, dan abu semen; sesekali hijau, biru, atau oranye pudar seperti di kampung selatan
const CAT = [['#bdb8ae', 9], ['#aaa59b', 8], ['#b9ab93', 7], ['#97938c', 7], ['#a8957e', 5], ['#8c867d', 4], ['#9fa79c', 2], ['#93a0a6', 2], ['#a5816a', 2], ['#8a9c90', 1], ['#8296a0', 1], ['#ad8d68', 1]].map(([h, n]) => [cat(h), n]);
const ATAP = [[0, 10], [1, 9], [3, 7], [2, 5], [4, 4], [6, 4], [5, 2]];
const undi = (L, q) => { let s = 0; for (const [, n] of L) s += n; q *= s; for (const [v, n] of L) if ((q -= n) < 0) return v; return L[0][0]; };

// cat di luar ruang: yang pekat dipudarkan matahari dan debu (linear, terangnya tetap)
export const pudar = c => { const a = Math.max(...c), s = a > 0 ? (a - Math.min(...c)) / a : 0, t = Math.min(1, Math.max(0, (s - .5) / .35)), k = 1 - .32 * t * t * (3 - 2 * t), l = c[0] * .2126 + c[1] * .7152 + c[2] * .0722; return c.map(v => l + (v - l) * k); };
// atap tiap rumah: umur dan ronanya sendiri (0..1 dari terangnya, tanpa undian baru), tepi bawah gelap, bubungan terang
export const ragamAtap = k => { const t = k * 977.3 % 1, l = k * 3571.7 % 1, g = k * (l > .80 ? 1.45 : .78 + .32 * l), a = [g * (.95 + .15 * t), g * (.98 - .05 * t), g * (.99 - .17 * t)]; return [a.map(v => v * .70), a.map(v => Math.min(1.3, v * 1.10)), a]; };
export function kumpulan(T, benih = 5) {
  const Q = { p: [], n: [], u: [], c: [], i: [] }; let sd = benih;
  const acak = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, R = (a, b) => a + (b - a) * acak();
  // P empat (atau tiga) titik keliling mulai dari kiri bawah; c = [warna bawah, warna atas]; petak s dipotong u0..u1, v0..v1
  const bidang = (P, N, s, c, [u0, u1, v0, v1] = [0, 1, 0, 1], b = c) => { const o = Q.p.length / 3, U = P.length === 3 ? [[u0, v0], [u1, v0], [(u0 + u1) / 2, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], a = P[0], e = P[1], g = P[2], x = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], y = [g[0] - a[0], g[1] - a[1], g[2] - a[2]], k = (x[1] * y[2] - x[2] * y[1]) * N[0] + (x[2] * y[0] - x[0] * y[2]) * N[1] + (x[0] * y[1] - x[1] * y[0]) * N[2];
    P.forEach((v, j) => { Q.p.push(...v); Q.n.push(...N); Q.u.push(...uvP(s, ...U[j])); Q.c.push(...(j < 2 ? b : c)); }); const t = P.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]; for (let j = 0; j < t.length; j += 3) k > 0 ? Q.i.push(o + t[j], o + t[j + 1], o + t[j + 2]) : Q.i.push(o + t[j], o + t[j + 2], o + t[j + 1]); };
  const lp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // bidang lebar dibagi beberapa petak supaya ukuran genteng dan jendela tetap wajar
  const ubin = (P, N, s, c, nu, nv = 1, b = c, pilih) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const f = (u, v) => lp(lp(P[0], P[1], u), lp(P[3], P[2], u), v), m = acak() < .5 && !pilih; bidang([f(i / nu, j / nv), f((i + 1) / nu, j / nv), f((i + 1) / nu, (j + 1) / nv), f(i / nu, (j + 1) / nv)], N, pilih ? pilih(i, j) : s, c, m ? [1, 0, 0, 1] : [0, 1, 0, 1], j ? c : b); } };
  const letak = (x, y, z, r) => { const cs = Math.cos(r), sn = Math.sin(r); return [(a, h, e) => [x + a * cs + e * sn, y + h, z - a * sn + e * cs], (a, h, e) => { const l = Math.hypot(a, h, e); return [(a * cs + e * sn) / l, h / l, (-a * sn + e * cs) / l]; }]; };

  // w sejajar nok, d melintang; tb tinggi atap; dekat = tambah tritisan, kanopi, dan tandon
  const rumah = ({ x, z, w, d, h, r = 0, tb = 1.8, dekat = true, y = -.3 }) => {
    const [f, n] = letak(x, y, z, r), W = w / 2, D = d / 2, H = h - y, lt = Math.max(1, Math.round(h / 3.1)), c = kali(undi(CAT, acak()), R(.86, 1.1)), cb = kali(c, .74), depan = acak() < .5 ? 1 : -1, toko = acak() < .13, bt = acak(), sp = bt < .12 ? 15 : bt < .26 ? 14 : 12;
    const kr = kali([1, .97, .93], R(.8, 1.05));
    for (const s of [-1, 1]) {
      const nu = Math.max(1, Math.round(w / 6.4)), P = [f(-W * s, 0, s * D), f(W * s, 0, s * D), f(W * s, H, s * D), f(-W * s, H, s * D)], ats = acak() < .45 ? 10 : 9;
      ubin(P, n(0, 0, s), 0, c, nu, lt, cb, (i, j) => s === depan ? (j ? ats : toko ? 11 : i % 2 ? 9 : 8) : j || acak() < .4 ? 13 : sp);
      const nd = Math.max(1, Math.round(d / 7)), wr = sp === 15 ? kr : c; ubin([f(s * W, 0, s * D), f(s * W, 0, -s * D), f(s * W, H, -s * D), f(s * W, H, s * D)], n(s, 0, 0), sp, wr, nd, lt, kali(wr, .74), (i, j) => sp === 12 && acak() < .4 ? 13 : sp);
    }
    const q = tb <= .15 ? 9 : acak(), at = undi(ATAP, acak()), [cb0, ca, cm] = ragamAtap(R(.6, 1)), o = .55, ns = Math.max(1, Math.round(w / 8)), lis = kali(c, .5);
    if (q > .90) { // dak beton berbibir, tandon air di atasnya
      const e = .8; bidang([f(-W, H + .05, D), f(W, H + .05, D), f(W, H + .05, -D), f(-W, H + .05, -D)], [0, 1, 0], 7, cm); for (const s of [-1, 1]) for (const [a, b, m] of [[[-W * s, s * D], [W * s, s * D], [0, s]], [[s * W, s * D], [s * W, -s * D], [s, 0]]]) for (const t of [1, -1]) bidang([f(a[0] - (t < 0 ? m[0] * .14 : 0), H - .02, a[1] - (t < 0 ? m[1] * .14 : 0)), f(b[0] - (t < 0 ? m[0] * .14 : 0), H - .02, b[1] - (t < 0 ? m[1] * .14 : 0)), f(b[0] - (t < 0 ? m[0] * .14 : 0), H + e, b[1] - (t < 0 ? m[1] * .14 : 0)), f(a[0] - (t < 0 ? m[0] * .14 : 0), H + e, a[1] - (t < 0 ? m[1] * .14 : 0))], n(m[0] * t, 0, m[1] * t), 12, kali(c, .9), [0, 1, .5, .62]);
      if (dekat || acak() < .5) tandon(f(W * R(-.5, .5), 0, D * R(-.5, .5)), y + H); return; }
    if (q > .78) { // seng miring satu arah
      const a = undi([[4, 3], [6, 3], [5, 2]], acak()), s = depan, t = Math.min(tb, d * .16), e = o; bidang([f(-W * s, H, -s * D), f(W * s, H, -s * D), f(W * s, H + t, -s * D), f(-W * s, H + t, -s * D)], n(0, 0, -s), 12, c, [0, 1, .4, .8]);
      ubin([f(-W - e, H + .06 - t * e / d, s * (D + e)), f(W + e, H + .06 - t * e / d, s * (D + e)), f(W + e, H + .06 + t, -s * (D + .2)), f(-W - e, H + .06 + t, -s * (D + .2))], n(0, d, s * t), a, ca, ns, 1, cb0); for (const g of [-1, 1]) bidang([f(g * W, H, s * D), f(g * W, H, -s * D), f(g * W, H + t, -s * D)], n(g, 0, 0), 12, c, [0, 1, .4, .8]); }
    else { const li = q > .52 && w > d * .9, k = li ? Math.max(.4, W - D * .92) : W, y0 = H + .06 - o * tb / D; // limasan atau pelana
      for (const s of [-1, 1]) { const Z = s * (D + o), N = n(0, D, s * tb); if (li) { bidang([f(-(W + o) * s, y0, Z), f((W + o) * s, y0, Z), f(k * s, H + tb, 0), f(-k * s, H + tb, 0)], N, at, ca, [0, 1, 0, 1], cb0); bidang([f(s * (W + o), y0, s * (D + o)), f(s * (W + o), y0, -s * (D + o)), f(s * k, H + tb, 0)], n(tb, W - k + .01, 0).map((v, i) => i === 1 ? v : v * s), at, kali(ca, .95), [0, 1, 0, 1], cb0); }
        else { ubin([f(-(W + o) * s, y0, Z), f((W + o) * s, y0, Z), f((W + o) * s, H + tb + .06, 0), f(-(W + o) * s, H + tb + .06, 0)], N, at, ca, ns, 1, cb0); bidang([f(s * W, H, s * D), f(s * W, H, -s * D), f(s * W, H + tb, 0)], n(s, 0, 0), sp === 15 ? 15 : 12, sp === 15 ? kr : c, [0, 1, .45, .85]); }
        if (dekat) bidang([f(-(W + o) * s, y0 - .16, Z), f((W + o) * s, y0 - .16, Z), f((W + o) * s, y0, Z), f(-(W + o) * s, y0, Z)], n(0, 0, s), 12, lis, [.1, .9, .5, .53]); } }
    if (dekat && acak() < .6) { const s = depan, m = undi([[4, 3], [5, 2], [6, 3]], acak()), a = W * R(.55, 1), t = R(1.2, 2.2), yk = 2.75 - y; bidang([f(-a * s, yk - .35, s * (D + t)), f(a * s, yk - .35, s * (D + t)), f(a * s, yk, s * D), f(-a * s, yk, s * D)], n(0, t, s * .35), m, ca, [0, a / 4, 0, .3]); bidang([f(-a * s, yk - .37, s * (D + t)), f(a * s, yk - .37, s * (D + t)), f(a * s, yk - .02, s * D), f(-a * s, yk - .02, s * D)], n(0, -t, -s * .35), m, kali(ca, .35), [0, a / 4, 0, .3]); }
  };
  const tandon = ([x, , z], y) => { const c = acak() < .68 ? cat('#c05a3c') : cat('#4a6d9c'), g = cat('#77736b'), n = 7; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, t = (q, h, r = .55) => [x + Math.cos(q) * r, y + h, z + Math.sin(q) * r], m = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)]; bidang([t(a, .7), t(b, .7), t(b, 1.75), t(a, 1.75)], m, 12, c, [.3, .4, .5, .7], kali(c, .7)); bidang([t(a, 1.75), t(b, 1.75), [x, y + 2, z]], [m[0] * .3, .95, m[2] * .3], 12, c, [.3, .4, .6, .7]); } for (const [a, b] of [[-.4, -.4], [.4, .4], [.4, -.4], [-.4, .4]]) bidang([[x + a - .06, y, z + b], [x + a + .06, y, z + b], [x + a + .06, y + .7, z + b], [x + a - .06, y + .7, z + b]], [0, 0, 1], 12, g, [.4, .42, .4, .6]); };
  // gedung kotak: s = petak dinding (lebar mU x tinggi mV meter), a = petak atap
  const kotak = (x, z, w, h, d, r, s, mU, mV, { a = 7, warna = [1, 1, 1], atap = [.9, .9, .9], pelana = 0, y = -.3 } = {}) => { const [f, n] = letak(x, y, z, r), W = w / 2, D = d / 2, H = h - y, nv = Math.max(1, Math.round(h / mV)), b = kali(warna, .8); for (const q of [-1, 1]) { ubin([f(-W * q, 0, q * D), f(W * q, 0, q * D), f(W * q, H, q * D), f(-W * q, H, q * D)], n(0, 0, q), s, warna, Math.max(1, Math.round(w / mU)), nv, b); ubin([f(q * W, 0, q * D), f(q * W, 0, -q * D), f(q * W, H, -q * D), f(q * W, H, q * D)], n(q, 0, 0), s, warna, Math.max(1, Math.round(d / mU)), nv, b);
      if (pelana) { ubin([f(-(W + .6) * q, H - .15, q * (D + .6)), f((W + .6) * q, H - .15, q * (D + .6)), f((W + .6) * q, H + pelana, 0), f(-(W + .6) * q, H + pelana, 0)], n(0, D, q * pelana), a, atap, Math.max(1, Math.round(w / 9)), Math.max(1, Math.round(D / 8))); bidang([f(q * W, H, q * D), f(q * W, H, -q * D), f(q * W, H + pelana, 0)], n(q, 0, 0), 19, warna, [0, 1, 0, .4]); } }
    if (!pelana) ubin([f(-W, H, D), f(W, H, D), f(W, H, -D), f(-W, H, -D)], [0, 1, 0], a, atap, Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(d / 12))); };
  const geo = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q.p, 3)); g.setAttribute('normal', new T.Int8BufferAttribute(Q.n.map(v => Math.round(v * 127)), 3, true)); g.setAttribute('uv', new T.Float32BufferAttribute(Q.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(Q.c, 3)); g.setIndex(Q.i); g.computeBoundingSphere(); return g; };
  return { rumah, kotak, bidang, ubin, tandon, R, acak, geo, Q };
}
