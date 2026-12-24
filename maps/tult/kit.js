// Perkakas untuk membangun gedung dari garis denahnya: dinding, jendela, atap, plat, pagar.
// Dipakai semua daerah baru (timur.js dan seterusnya). Satu daerah = beberapa mesh saja, jadi yang di luar pandangan tidak digambar.
//
//   const K = kit(T, { aniso });
//   const D = K.daerah('timur');            // pengumpul geometri
//   D.gedung(titik, y0, y1, warna);         // dinding keliling; titik = [[x, z], …] denah, arah putar bebas
//   D.muka(A, B, y0, luar) -> f(u0, u1, v0, v1, warna, { bahan, maju })   // kotak di muka dinding, meter dari A
//   scene.add(D.jadi());
//
// Semua warna diberi sebagai '#rrggbb'. Tekstur dilukis di sini, tidak ada piksel rekaman.
export function kit(T, { aniso = 8, hp = false } = {}) {
  let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = (a, b) => a + (b - a) * rnd(), PI = Math.PI, cc = new T.Color(), simpan = {}, C = (h, k = 1) => { const q = Array.isArray(h) ? h : simpan[h] ||= cc.set(h).toArray(); return k === 1 ? q : q.map(v => v * k); };
  const kanvas = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const bintik = (g, w, h, n, a, r0, r1) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(70,68,64,${R(a / 3, a)})` : `rgba(255,255,255,${R(a / 3, a)})`; const x = rnd() * w, y = rnd() * h, r = R(r0, r1); for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * R(.5, 1), 0, 0, 7); g.fill(); } } };
  // tembok cat: hampir polos, sedikit noda turun
  const tTembok = kanvas(256, 256, (g, w, h) => { g.fillStyle = '#f0f0ee'; g.fillRect(0, 0, w, h); bintik(g, w, h, 160, .035, 8, 44); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(86,82,74,${R(.015, .06)})`; g.fillRect(rnd() * w, rnd() * h, R(1, 4), R(20, 110)); } });
  // genteng: 1 ubin = 2,4 x 2,4 m, delapan baris
  const tGenteng = kanvas(256, 256, (g, w, h) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 10; i++) { const v = 214 + R(-26, 26) | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 8})`; g.fillRect(i * 25.6, j * 32, 26, 32); g.fillStyle = 'rgba(30,24,20,.34)'; g.fillRect(i * 25.6, j * 32, 4, 32); } for (let j = 0; j < 8; j++) { g.fillStyle = 'rgba(24,18,16,.5)'; g.fillRect(0, j * 32 + 27, w, 5); g.fillStyle = 'rgba(255,250,240,.16)'; g.fillRect(0, j * 32, w, 3); } bintik(g, w, h, 90, .10, 4, 30); });
  // seng gelombang: 1 ubin = 2 x 2 m
  const tSeng = kanvas(128, 128, (g, w, h) => { g.fillStyle = '#dededc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(40,40,42,.30)'; g.fillRect(i * 8, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(i * 8 + 4, 0, 2, h); } bintik(g, w, h, 60, .13, 3, 22); });
  // granit abu: 1 ubin tekstur = 1,2 x 1,2 m, empat pelat 60 cm
  const tGranit = kanvas(256, 256, (g, w, h) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const v = 226 + R(-9, 9) | 0; g.fillStyle = `rgb(${v},${v},${v - 2})`; g.fillRect(i * 128, j * 128, 128, 128); } bintik(g, w, h, 90, .06, 6, 34); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < .5 ? 'rgba(60,60,62,.10)' : 'rgba(255,255,255,.14)'; g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); } g.fillStyle = 'rgba(66,64,60,.55)'; for (const q of [0, 128]) { g.fillRect(q, 0, 1.6, h); g.fillRect(0, q, w, 1.6); } });
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  // nama mesh menentukan kotoran yang ditambahkan nyata.js: polos = dinding, genteng = atap
  const BAHAN = { tembok: ['polos', std({ map: tTembok, roughness: .84 }), 6], hias: ['hias', std({ map: tTembok, roughness: .8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), 6], genteng: ['genteng', std({ map: tGenteng, roughness: .85, side: T.DoubleSide }), 2.4], seng: ['seng', std({ map: tSeng, roughness: .6, side: T.DoubleSide }), 2], kaca: ['kacagedung', std({ roughness: .12, metalness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 1],
    granit: ['granit', std({ map: tGranit, roughness: .62 }), 1.2], logam: ['logam', std({ roughness: .34, metalness: .75 }), 1] };
  const kur = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sil = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sat = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };

  const daerah = (nama, { jauh = 0 } = {}) => {
    const B = {}, ambil = b => B[b] ||= { p: [], n: [], u: [], c: [], i: [] };
    // bidang segi-n cembung; luar = arah normal yang diinginkan. atas = kaki dinding lebih gelap
    const bidang = (b, P, luar, w, { uv, gelap } = {}) => {
      const q = ambil(b), o = q.p.length / 3, m = BAHAN[b][2]; let n = sat(sil(kur(P[1], P[0]), kur(P[2], P[0]))); if (P[3] && Math.hypot(...sil(kur(P[1], P[0]), kur(P[2], P[0]))) < 1e-6) n = sat(sil(kur(P[2], P[0]), kur(P[3], P[0])));
      const balik = n[0] * luar[0] + n[1] * luar[1] + n[2] * luar[2] < 0; if (balik) n = n.map(v => -v);
      const datar = Math.abs(n[1]) > .3, t = datar ? sat([n[1], -n[0], 0]) : sat([-n[2], 0, n[0]]), s = datar ? sat(sil(n, t)) : [0, 1, 0]; // sumbu tekstur
      const ar = datar && Math.hypot(n[0], n[2]) > .05 ? [sat([-n[2], 0, n[0]]), sat(sil(n, sat([-n[2], 0, n[0]])))] : [t, s];
      P.forEach((v, k) => { q.p.push(...v); q.n.push(...n); const U = uv ? uv[k] : ar.map(a => (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) / m); q.u.push(U[0], U[1]); const g = gelap && gelap[k] || 1; q.c.push(w[0] * g, w[1] * g, w[2] * g); });
      for (let k = 1; k < P.length - 1; k++) balik ? q.i.push(o, o + k + 1, o + k) : q.i.push(o, o + k, o + k + 1);
    };
    const luas = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), arah = p => luas(p) > 0 ? 1 : -1;
    const luarnya = (p, i, s = arah(p)) => { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * s, 0, -(b[0] - a[0]) / l * s]; };
    // poligon mendatar, boleh cekung
    const plat = (p, y, w, { b = 'tembok', turun = false, tepi = 0 } = {}) => { const q = ambil(b), o = q.p.length / 3, m = BAHAN[b][2], c = C(w), tr = T.ShapeUtils.triangulateShape(p.map(v => new T.Vector2(v[0], v[1])), []); for (const v of p) { q.p.push(v[0], y, v[1]); q.n.push(0, turun ? -1 : 1, 0); q.u.push(v[0] / m, v[1] / m); q.c.push(...c); }
      for (const [i, j, k] of tr) { const A = p[i], E = p[j], D = p[k], s = (E[0] - A[0]) * (D[1] - A[1]) - (E[1] - A[1]) * (D[0] - A[0]); (s < 0) !== turun ? q.i.push(o + i, o + j, o + k) : q.i.push(o + i, o + k, o + j); } if (tepi) dinding(p, y - tepi, y, w); };
    // dinding keliling (tutup) atau menyusuri garis
    const dinding = (p, y0, y1, w, { b = 'tembok', tutup = true, dalam = false, kaki = .72, sisi = 0, lewat = [] } = {}) => { const s = sisi || arah(p), n = tutup ? p.length : p.length - 1; for (let i = 0; i < n; i++) { if (lewat.includes(i)) continue; const a = p[i], e = p[(i + 1) % p.length], N = luarnya(p, i, dalam ? -s : s), c = C(Array.isArray(w) && typeof w[0] === 'string' ? w[i % w.length] : w), h = y0 < .3 && y1 - y0 > 1.6 ? y0 + 1.1 : 0, f = (l, r, g0) => bidang(b, [[a[0], l, a[1]], [e[0], l, e[1]], [e[0], r, e[1]], [a[0], r, a[1]]], N, c, { gelap: [g0, g0, 1, 1] }); const y = y0 === 0 ? -.4 : y0; if (h) { f(y, h, kaki); f(h, y1, 1); } else f(y, y1, 1); } };
    const gedung = (p, y0, y1, w, o = {}) => { dinding(p, y0, y1, w, o); if (o.atap !== null) plat(p, y1, o.atap || '#8f8c86'); };
    // bibir atap datar: tembok pendek dua muka dengan topi
    const bibir = (p, y0, y1, t, w) => { const g = geser(p, -t); dinding(p, y0, y1, w); dinding(g, y0, y1, w, { dalam: true }); p.forEach((a, i) => { const j = (i + 1) % p.length; bidang('tembok', [[a[0], y1, a[1]], [p[j][0], y1, p[j][1]], [g[j][0], y1, g[j][1]], [g[i][0], y1, g[i][1]]], [0, 1, 0], C(w)); }); };
    // poligon digeser keluar (d > 0) atau ke dalam (d < 0)
    const geser = (p, d) => p.map((q, i) => { const n = p.length, a = luarnya(p, (i + n - 1) % n), b = luarnya(p, i), k = 1 + a[0] * b[0] + a[2] * b[2]; return [q[0] + (a[0] + b[0]) / Math.max(.3, k) * d, q[1] + (a[2] + b[2]) / Math.max(.3, k) * d]; });
    // alat tempel di muka dinding dari A ke B; luar = +1/-1 sisi normal (dz, -dx)
    const muka = (A, E, y0 = 0, s = 1) => { const L = Math.hypot(E[0] - A[0], E[1] - A[1]), t = [(E[0] - A[0]) / L, (E[1] - A[1]) / L], N = [t[1] * s, 0, -t[0] * s]; const f = (u0, u1, v0, v1, w, { b = 'hias', maju = .03, k = 1 } = {}) => { const P = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [A[0] + t[0] * u + N[0] * maju, y0 + v, A[1] + t[1] * u + N[2] * maju]); bidang(b, P, N, C(w, k)); };
      // kotak menonjol sejauh d dari dinding
      f.kotak = (u0, u1, v0, v1, d, w, { b = 'tembok', mulai = 0 } = {}) => { const q = (u, v, e) => [A[0] + t[0] * u + N[0] * e, y0 + v, A[1] + t[1] * u + N[2] * e], c = C(w), T3 = [t[0], 0, t[1]], neg = v => v.map(x => -x), e0 = mulai, e1 = mulai + d; bidang(b, [q(u0, v0, e1), q(u1, v0, e1), q(u1, v1, e1), q(u0, v1, e1)], N, c); bidang(b, [q(u0, v1, e0), q(u1, v1, e0), q(u1, v1, e1), q(u0, v1, e1)], [0, 1, 0], c); bidang(b, [q(u0, v0, e0), q(u1, v0, e0), q(u1, v0, e1), q(u0, v0, e1)], [0, -1, 0], c.map(v => v * .7)); bidang(b, [q(u0, v0, e0), q(u0, v0, e1), q(u0, v1, e1), q(u0, v1, e0)], neg(T3), c); bidang(b, [q(u1, v0, e0), q(u1, v0, e1), q(u1, v1, e1), q(u1, v1, e0)], T3, c); };
      f.L = L; f.N = N; f.titik = (u, d = 0) => [A[0] + t[0] * u + N[0] * d, A[1] + t[1] * u + N[2] * d]; return f; };
    const mukaKe = (p, i, y0 = 0) => muka(p[i], p[(i + 1) % p.length], y0, arah(p));
    // jendela berderet: n buah selebar w setinggi h di ketinggian v
    const deret = (f, n, w, v, h, { a = 0, z = f.L, kaca = '#2a3238', kusen = '#c9cac8', bagi = 1, tebal = .06 } = {}) => { for (let i = 0; i < n; i++) { const u = a + (z - a) * (i + .5) / n; if (kusen) f(u - w / 2 - tebal, u + w / 2 + tebal, v - tebal, v + h + tebal, kusen); f(u - w / 2, u + w / 2, v, v + h, kaca, { b: 'kaca', maju: .045, k: R(.75, 1.25) }); for (let k = 1; k < bagi; k++) { const q = u - w / 2 + w * k / bagi; f(q - .025, q + .025, v, v + h, kusen || '#8d8f90', { maju: .06 }); } } };
    // kotak berputar: x, z pusat; w sepanjang sumbu setempat a, d sepanjang e; r = putaran
    const sudut = (x, z, w, d, r = 0) => { const c = Math.cos(r), s = Math.sin(r); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, e]) => [x + a * c - e * s, z + a * s + e * c]); };
    const kotak = (x, z, w, d, y0, y1, r, warna, { b = 'tembok', atap = true, bawah = false } = {}) => { const p = sudut(x, z, w, d, r); dinding(p, y0, y1, warna, { b }); if (atap) plat(p, y1, warna, { b }); if (bawah || y0 > .5) plat(p, y0, C(warna, .6), { b, turun: true }); };
    // atap limas dan pelana di atas segi empat p; bubungan sejajar sisi panjang (atau paksa dengan sejajar = 0 | 1)
    const limas = (p, y, tinggi, w, { b = 'genteng', lebih = .7, sejajar, pelana = false, ujung = w, bawah = '#5b5048' } = {}) => { const g = geser(p, lebih), L = i => Math.hypot(g[(i + 1) % 4][0] - g[i][0], g[(i + 1) % 4][1] - g[i][1]), s = sejajar ?? (L(0) >= L(1) ? 0 : 1), q = [0, 1, 2, 3].map(i => g[(i + s) % 4]), D = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), P = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), k = pelana ? 0 : Math.min(.5, D / 2 / P), m = (a, e, t) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t], a0 = m(q[0], q[3], .5), a1 = m(q[1], q[2], .5), r0 = m(a0, a1, k), r1 = m(a0, a1, 1 - k), v = (a, h) => [a[0], h, a[1]], y1 = y + tinggi, c = C(w);
      bidang(b, [v(q[0], y), v(q[1], y), v(r1, y1), v(r0, y1)], [0, 1, 0], c); bidang(b, [v(q[2], y), v(q[3], y), v(r0, y1), v(r1, y1)], [0, 1, 0], c.map(x => x * .94));
      for (const [a, e, r, f] of [[q[1], q[2], r1, a0], [q[3], q[0], r0, a1]]) pelana ? bidang('tembok', [v(a, y), v(e, y), v(r, y1 - .12)], [r[0] - f[0], 0, r[1] - f[1]], C(ujung)) : bidang(b, [v(a, y), v(e, y), v(r, y1)], [r[0] - f[0], 2, r[1] - f[1]], c.map(x => x * .97));
      plat(g, y - .02, bawah, { turun: true }); };
    const tabung = (x, z, r, y0, y1, w, { b = 'tembok', n = 12, r1 = r, tutup = true } = {}) => { const c = C(w), f = (i, q, y) => [x + Math.cos(i / n * 2 * PI) * q, y, z + Math.sin(i / n * 2 * PI) * q], o = ambil(b), m = BAHAN[b][2]; for (let i = 0; i < n; i++) { const a = o.p.length / 3; for (const [j, q, y] of [[i, r, y0], [i + 1, r, y0], [i + 1, r1, y1], [i, r1, y1]]) { o.p.push(...f(j, q, y)); o.n.push(Math.cos(j / n * 2 * PI), 0, Math.sin(j / n * 2 * PI)); o.u.push(j / n * 2 * PI * r / m, y / m); o.c.push(...c); } o.i.push(a, a + 2, a + 1, a, a + 3, a + 2); } if (tutup) plat(Array.from({ length: n }, (_, i) => { const q = f(i, r1, 0); return [q[0], q[2]]; }), y1, w, { b }); };
    const balok = (a, e, t, w, { b = 'tembok', h = t } = {}) => { const d = sat(kur(e, a)), s = sat(sil(d, Math.abs(d[1]) > .97 ? [1, 0, 0] : [0, 1, 0])), u = sil(s, d), k = (p, i, j) => [0, 1, 2].map(n => p[n] + s[n] * i * t / 2 + u[n] * j * h / 2), c = C(w); for (const [i, j, x, y, n] of [[-1, 1, 1, 1, u], [-1, -1, 1, -1, u.map(v => -v)], [1, -1, 1, 1, s], [-1, -1, -1, 1, s.map(v => -v)]]) bidang(b, [k(a, i, j), k(a, x, y), k(e, x, y), k(e, i, j)], n, c); };
    // pagar panel beton menyusuri garis
    const pagar = (p, h, w, tiang, { jarak = 3.6, t = .1 } = {}) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], e = p[i + 1], L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(1, Math.round(L / jarak)), r = Math.atan2(e[1] - a[1], e[0] - a[0]); for (let k = 0; k < n; k++) { const f = q => [a[0] + (e[0] - a[0]) * q, a[1] + (e[1] - a[1]) * q], c = f((k + .5) / n), d = f(k / n); kotak(...c, L / n, t, -.3, h, r, C(w, R(.92, 1.06))); if (tiang) kotak(...d, .2, .2, -.3, h + .14, r, tiang); } } };
    const jadi = () => { const G = new T.Group(); G.name = nama; for (const b in B) { const q = B[b], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3)); g.setIndex(q.i); g.computeBoundingSphere(); const m = new T.Mesh(g, BAHAN[b][1]); m.name = BAHAN[b][0]; m.castShadow = b !== 'hias' && b !== 'kaca'; m.receiveShadow = true; G.add(m); } return G; };
    return { bidang, plat, dinding, gedung, bibir, geser, muka, mukaKe, deret, sudut, kotak, limas, tabung, balok, pagar, jadi };
  };
  return { daerah, C, R, rnd, BAHAN, hp };
}
