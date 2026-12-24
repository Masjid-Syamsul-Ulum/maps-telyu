// Detail menurut jarak. Dipasang paling akhir, sesudah semua bahan jadi:
//
//   const J = jarak(T, { akar, hp });
//   J.ikut(kamera);                    // tiap bingkai, sebelum menggambar
//   J.untukBayang(kameraBayang, rinci) // isi untuk satu peta bayangan (grafis/bayang.js); panggil ikut() lagi sesudahnya
//   const lepas = J.pasang(grup);      // daerah yang dimuat belakangan; lepas() sebelum dibuang
//
// Tidak ada bentuk kedua yang dibuat tangan; versi ringannya diturunkan dari bentuk yang sama:
//   pohon      kartu daun berkurang sedikit demi sedikit dan yang tersisa membesar, dihitung di shader. Tingkat yang lebih
//              ringan hanya membuang kartu yang ukurannya memang sudah nol di jarak itu, jadi pergantiannya tidak terlihat.
//              Pohon yang kartunya sedikit dan besar (gugus.w >= 2) berkurang lebih lambat.
//   kendaraan  titik-titik yang berdekatan disatukan (selisihnya di bawah dua piksel di jarak gantinya).
//   gedung     dipecah per petak supaya yang di luar pandangan tidak digambar; dari jauh, bagian yang sangat kecil dilewati.
const acak = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// titik yang jatuh di sel yang sama (dan menghadap arah serupa) disatukan
export function rapatkan(T, g, sel) {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index, n = I ? I.count : P.count, letak = new Map(), titik = new Map(), ambil = [], pos = [], ix = [];
  const satu = v => { const x = P.getX(v), y = P.getY(v), z = P.getZ(v), k = Math.round(x / sel) + ',' + Math.round(y / sel) + ',' + Math.round(z / sel); let q = letak.get(k); if (!q) letak.set(k, q = [x, y, z, letak.size]); const nx = N.getX(v), ny = N.getY(v), nz = N.getZ(v), a = Math.abs(nx), b = Math.abs(ny), c = Math.abs(nz), m = b >= a && b >= c ? (ny > 0 ? 0 : 1) : a >= c ? (nx > 0 ? 2 : 3) : nz > 0 ? 4 : 5, kk = q[3] * 6 + m; let r = titik.get(kk); if (r === undefined) { titik.set(kk, r = ambil.length); ambil.push(v); pos.push(q[0], q[1], q[2]); } return [r, q[3]]; };
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map(k => satu(I ? I.getX(i + k) : i + k)); if (a[1] === b[1] || b[1] === c[1] || a[1] === c[1]) continue; ix.push(a[0], b[0], c[0]); }
  const o = new T.BufferGeometry(); for (const [nm, a] of Object.entries(g.attributes)) { if (a.isInstancedBufferAttribute) { o.setAttribute(nm, a); continue; } const s = a.itemSize, J = a.array.constructor, d = new J(ambil.length * s); ambil.forEach((v, i) => { for (let k = 0; k < s; k++) d[i * s + k] = a.isInterleavedBufferAttribute ? a.data.array[v * a.data.stride + a.offset + k] : a.array[v * s + k]; }); o.setAttribute(nm, new T.BufferAttribute(d, s, a.normalized)); }
  o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(ix); return o;
}

// geometri yang memakai penyangga yang sama, dengan urutan segitiga baru dan batas gambar sendiri
const bagi = (T, g, ix, banyak = ix.count) => { const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(ix); o.setDrawRange(0, banyak); return o; };
const susunIndeks = (T, L, n) => new T.BufferAttribute(n > 65535 ? new Uint32Array(L) : new Uint16Array(L), 1);
const sisi = (P, a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));

export const MOBIL = [[26, .07], [75, .17]]; // jarak ganti dan ukuran sel

export function jarak(T, { akar, hp = false, kali = 1 }) {
  const p0 = new T.Vector3().setScalar(1e9), a0 = new T.Vector3(), dariNama = new Map();
  const LAMBAT = 1.9, D0 = (hp ? 17 : 26) * kali, dorong = [], potong = [], lihat = [], pangkat = 1.25, sisa = .055, F = d => Math.min(1, Math.max(sisa, Math.pow(D0 / d, pangkat))), diUjung = f => D0 * Math.pow(f, -1 / pangkat);

  // ---------- daun
  const bahanDaun = new Set(), daun = g => {
    const P = g.attributes.position, A = g.attributes.aux, I = g.index, nv = P.count, induk = Int32Array.from({ length: nv }, (_, i) => i), cari = i => { while (induk[i] !== i) i = induk[i] = induk[induk[i]]; return i; };
    for (let i = 0; i < I.count; i += 3) { const a = cari(I.getX(i)); induk[cari(I.getX(i + 1))] = a; induk[cari(I.getX(i + 2))] = a; }
    const K = new Map(); for (let i = 0; i < nv; i++) { const r = cari(i); let k = K.get(r); if (!k) K.set(r, k = { n: 0, daun: A.getX(i) > .5, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }); k.n++; const p = [P.getX(i), P.getY(i), P.getZ(i)]; for (let e = 0; e < 3; e++) { k.a[e] = Math.min(k.a[e], p[e]); k.b[e] = Math.max(k.b[e], p[e]); } }
    let no = 0; const lambat = [...K.values()].filter(k => k.daun && k.n <= 8).length < 340 ? 2 : 0; for (const k of K.values()) { const L = Math.hypot(k.b[0] - k.a[0], k.b[1] - k.a[1], k.b[2] - k.a[2]); k.r = k.daun ? (k.n <= 8 ? acak(no) * .994 : 1) : L < 1.5 && k.a[1] > .5 ? .25 + acak(no) * .744 : 1; no++; }
    const q = new Float32Array(nv * 4); for (let i = 0; i < nv; i++) { const k = K.get(cari(i)); for (let e = 0; e < 3; e++) q[i * 4 + e] = (k.a[e] + k.b[e]) / 2; q[i * 4 + 3] = k.r < 1 ? k.r + lambat : 1; } g.setAttribute('gugus', new T.BufferAttribute(q, 4));
    const S = []; for (let i = 0; i < I.count; i += 3) { const r = q[I.getX(i) * 4 + 3]; S.push([r === 1 ? -1 : r - lambat, i]); } S.sort((a, b) => a[0] - b[0]); const ix = susunIndeks(T, S.flatMap(([, i]) => [I.getX(i), I.getX(i + 1), I.getX(i + 2)]), nv), banyak = f => { let n = 0; while (n < S.length && S[n][0] < f * 1.2) n++; return n * 3; };
    g.setIndex(ix); return [.42, .17, sisa * 1.02].map(f => ({ mulai: diUjung(f) * 1.03 * (lambat ? LAMBAT : 1), g: bagi(T, g, ix, banyak(f)) }));
  };
  const pasangDaun = b => { if (bahanDaun.has(b)) return; bahanDaun.add(b); const l = b.onBeforeCompile, k0 = b.customProgramCacheKey.bind(b), kunci = k0() + '|jarak' + D0; b.onBeforeCompile = (s, r) => { l.call(b, s, r); s.vertexShader = 'attribute vec4 gugus;\n' + s.vertexShader.replace('#include <project_vertex>', `#ifdef USE_INSTANCING
	if(gugus.w!=1.){float jl=step(1.5,gugus.w),jr=gugus.w-2.*jl,jd=distance(cameraPosition,(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz)/max(1.,length(instanceMatrix[1].xyz))/(1.+jl*${(LAMBAT - 1).toFixed(2)}),jf=clamp(pow(${D0.toFixed(1)}/max(jd,.01),${pangkat}),${sisa},1.);transformed=gugus.xyz+(transformed-gugus.xyz)*(1.-smoothstep(jf*.996,jf*1.2,jr))*min(pow(jf,-.44),3.4);}
#endif
	#include <project_vertex>`); }; b.customProgramCacheKey = () => kunci; b.needsUpdate = true; };

  // ---------- benda berulang: tiap buah masuk ke tingkat menurut jaraknya, yang di luar pandangan dilewati
  const ulang = (m, tingkat, { skala = false } = {}) => {
    const n = m.count, G = m.geometry, sb = Object.entries(G.attributes).filter(([, a]) => a.isInstancedBufferAttribute), asal = { m: m.instanceMatrix.array.slice(), c: m.instanceColor?.array.slice(), x: sb.map(([, a]) => a.array.slice()) }, L = [{ mulai: 0, m }];
    G.computeBoundingSphere(); const bs = G.boundingSphere, mx = new T.Matrix4(), v = new T.Vector3(), W = m.matrixWorld, pusat = new Float32Array(n * 5); for (let i = 0; i < n; i++) { mx.fromArray(asal.m, i * 16).premultiply(W); v.copy(bs.center).applyMatrix4(mx); const e = asal.m; pusat.set([v.x, v.y, v.z, bs.radius * mx.getMaxScaleOnAxis(), skala ? Math.max(1, Math.hypot(e[i * 16 + 4], e[i * 16 + 5], e[i * 16 + 6])) : 1], i * 5); }
    for (const t of tingkat) { const g = t.g; for (const [nm, a] of sb) g.setAttribute(nm, new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized)); const q = new T.InstancedMesh(g, m.material, n); if (asal.c) q.instanceColor = new T.InstancedBufferAttribute(asal.c.slice(), 3); q.name = m.name; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.onBeforeRender = m.onBeforeRender; q.onAfterRender = m.onAfterRender; q.count = 0; q.visible = false; m.parent.add(q); L.push({ mulai: t.mulai, m: q }); }
    for (const t of L) { t.m.frustumCulled = false; t.isi = [t.m.instanceMatrix, t.m.instanceColor, ...sb.map(([nm]) => t.m.geometry.attributes[nm])]; t.isi.forEach(a => a?.setUsage?.(T.DynamicDrawUsage)); }
    dorong.push({ n, pusat, L, dari: [asal.m, asal.c, ...asal.x] }); dariNama.set(m, dorong.at(-1)); dorong.at(-1).sb = sb;
  };
  // buang segitiga kecil dari jauh: segitiga diurutkan dari yang terbesar
  const urutBesar = (g, pilih) => { const P = g.attributes.position, I = g.index, S = []; for (const i of pilih || Array.from({ length: I.count / 3 }, (_, k) => k * 3)) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); S.push([Math.max(sisi(P, a, b), sisi(P, b, c), sisi(P, a, c)), a, b, c]); } S.sort((a, b) => b[0] - a[0]); return { ix: susunIndeks(T, S.flatMap(s => [s[1], s[2], s[3]]), P.count), banyak: u => { let n = 0; while (n < S.length && S[n][0] >= u) n++; return n * 3; } }; };

  // ---------- jaring besar dipecah per petak
  const pecah = (m, sel, buang = []) => {
    const g = m.geometry, P = g.attributes.position; if (!g.index) g.setIndex(susunIndeks(T, Array.from({ length: P.count }, (_, i) => i), P.count)); const I = g.index, K = new Map(), r = m.renderOrder;
    for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2), x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, d = Math.max(Math.abs(x), Math.abs(z)), s = d > 300 ? sel * 8 : sel, k = s + ':' + Math.floor(x / s) + ',' + Math.floor(z / s); (K.get(k) || K.set(k, []).get(k)).push(i); }
    const v = new T.Vector3(); for (const L of K.values()) { const { ix, banyak } = urutBesar(g, L), o = bagi(T, g, ix), kotak = new T.Box3(); for (let i = 0; i < ix.count; i++) kotak.expandByPoint(v.fromBufferAttribute(P, ix.getX(i))); o.boundingBox = kotak; o.boundingSphere = kotak.getBoundingSphere(new T.Sphere()); const q = new T.Mesh(o, m.material); q.name = m.name; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = r; q.userData = m.userData; q.onBeforeRender = m.onBeforeRender; q.onAfterRender = m.onAfterRender; m.parent.add(q);
      if (buang.length) potong.push({ g: o, pusat: o.boundingSphere.center.clone().applyMatrix4(m.parent.matrixWorld), r: o.boundingSphere.radius, batas: [[0, ix.count], ...buang.map(([d, u]) => [d, banyak(u)])] }); }
    m.removeFromParent();
  };

  function pasang(grup) {
  const semua = [], n0 = [dorong.length, potong.length]; grup.updateMatrixWorld(true); grup.traverse(o => { if (o.isMesh) semua.push(o); });
  for (const m of semua) {
    const g = m.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3, nm = m.name;
    if (m.isInstancedMesh) {
      if (nm === 'serasah') { lihat.push([m, hp ? 24 : 42]); continue; }
      if (g.attributes.aux) { if (n < 60) continue; pasangDaun(m.material); ulang(m, daun(g), { skala: true }); }
      else if (/^mobil_(?!bayangan)/.test(nm)) { if (n > 200) ulang(m, MOBIL.map(([mulai, sel]) => ({ mulai, g: rapatkan(T, g, sel) }))); }
      else if (nm === 'skuter') ulang(m, n > 600 ? [{ mulai: hp ? 9 : 16, g: rapatkan(T, g, .06) }, { mulai: hp ? 26 : 42, g: rapatkan(T, g, .15) }, { mulai: hp ? 70 : 110, g: rapatkan(T, g, .3) }] : [{ mulai: 45, g: rapatkan(T, g, .15) }, { mulai: 120, g: rapatkan(T, g, .26) }]);
      else if (nm === 'asrama') { const { ix, banyak } = urutBesar(g); g.setIndex(ix); ulang(m, [{ mulai: 70, g: bagi(T, g, ix, banyak(.45)) }, { mulai: 150, g: bagi(T, g, ix, banyak(1.1)) }]); }
      continue;
    }
    if (n < 1500 || /^(lahan|lahandekat|lahanjauh|cakrawala|putih|kaca|pita|gelang|kisi|helaian|tikar|bendera)$/.test(nm)) continue;
    if (/^kecil/.test(nm)) { pecah(m, 30, [[60, .12], [140, .4]]); continue; }
    pecah(m, 80, nm === 'kanstin' ? [] : nm === 'lampu' ? [[60, .2], [150, .5]] : [[70, .22], [150, .6]]);
  }
  const a = dorong.slice(n0[0]), b = potong.slice(n0[1]); p0.setScalar(1e9);
  return () => { for (const [L, x] of [[dorong, a], [potong, b]]) for (const q of x) L.splice(L.indexOf(q), 1); };
  }

  pasang(akar);

  // ---------- tiap bingkai
  const Fr = new T.Frustum(), M4 = new T.Matrix4(), arah = new T.Vector3(); let proyeksi = 0;
  const tepi = lihat.map(([m, d]) => { m.computeBoundingSphere(); return [m, d, m.boundingSphere.center.clone().applyMatrix4(m.matrixWorld), m.boundingSphere.radius]; });
  const kirim = (t, n) => { t.m.count = n; t.m.visible = n > 0; if (n) for (const a of t.isi) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } };
  // isi untuk peta bayangan: semua benda di dalam kotak kamera k, juga yang di luar pandangan pemain. rinci 0 = lengkap, 1 = ringan, 2 = paling ringan
  function untukBayang(k, rinci) {
    p0.setScalar(1e9); Fr.setFromProjectionMatrix(M4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); const B = Fr.planes;
    for (const { n, pusat, L, dari } of dorong) { const isi = L.map(() => 0), t = Math.min(rinci, L.length - 1);
      for (let i = 0; i < n; i++) { let luar = false; for (let j = 0; j < 4; j++) if (B[j].normal.x * pusat[i * 5] + B[j].normal.y * pusat[i * 5 + 1] + B[j].normal.z * pusat[i * 5 + 2] + B[j].constant < -pusat[i * 5 + 3]) { luar = true; break; } if (luar) continue; const q = isi[t]++; for (let e = 0; e < dari.length; e++) { const a = L[t].isi[e]; if (!a) continue; const s = a.itemSize, A = a.array, S = dari[e]; for (let w = 0, u = q * s, o = i * s; w < s; w++) A[u + w] = S[o + w]; } }
      L.forEach((t, j) => kirim(t, isi[j])); }
    for (const { g, batas } of potong) g.setDrawRange(0, batas[Math.min(rinci, batas.length - 1)][1]);
    return rinci ? [1, .42, .17][rinci] : 1;
  }
  function ikut(k, kasar = 1) { // kasar > 1 = pakai bentuk yang lebih ringan (pantulan air)
    k.updateMatrixWorld(); k.getWorldDirection(arah); const pr = k.projectionMatrix.elements[0] + k.projectionMatrix.elements[5];
    if (k.position.distanceToSquared(p0) < 1 && arah.dot(a0) > .9945 && Math.abs(pr - proyeksi) < .01) return; p0.copy(k.position); a0.copy(arah); proyeksi = pr; // geser 1 m atau menoleh 6 derajat
    Fr.setFromProjectionMatrix(M4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); const B = Fr.planes, { x, y, z } = k.position;
    for (const { n, pusat, L, dari } of dorong) {
      const isi = L.map(() => 0);
      for (let i = 0; i < n; i++) { const X = pusat[i * 5], Y = pusat[i * 5 + 1], Z = pusat[i * 5 + 2], R = pusat[i * 5 + 3], d = Math.hypot(X - x, Y - y, Z - z), de = d * kasar / pusat[i * 5 + 4], lebih = R + 1.5 + d * .13; let luar = false; for (let j = 0; j < 4; j++) if (B[j].normal.x * X + B[j].normal.y * Y + B[j].normal.z * Z + B[j].constant < -lebih) { luar = true; break; } if (luar) continue;
        let t = L.length - 1; while (t && de < L[t].mulai) t--; const q = isi[t]++; for (let e = 0; e < dari.length; e++) { const a = L[t].isi[e]; if (!a) continue; const s = a.itemSize, A = a.array, S = dari[e]; for (let w = 0, u = q * s, o = i * s; w < s; w++) A[u + w] = S[o + w]; } }
      L.forEach((t, j) => kirim(t, isi[j]));
    }
    for (const { g, pusat, r: R, batas } of potong) { const d = pusat.distanceTo(k.position) - R; let n = batas[0][1]; for (const [b, m] of batas) if (d >= b) n = m; g.setDrawRange(0, n); }
    for (const [m, d, c, R] of tepi) m.visible = c.distanceTo(k.position) - R < d;
  }
  // bentuk baru untuk benda berulang yang sudah terpasang (mobil: bentuk lengkapnya datang belakangan)
  const ganti = (m, bentuk) => { const q = dariNama.get(m); if (!q) return; const baru = bentuk[0].attributes; q.sb.forEach(([nm], i) => { if (baru[nm]) q.dari[i + 2] = baru[nm].array.slice(); }); q.L.forEach((t, j) => { const g = bentuk[j], lama = t.m.geometry; for (const [nm] of q.sb) g.setAttribute(nm, lama.attributes[nm]); t.m.geometry = g; }); p0.setScalar(1e9); };
  return { ikut, pasang, ganti, untukBayang, info: () => ({ berulang: dorong.length, potongan: potong.length }) };
}
