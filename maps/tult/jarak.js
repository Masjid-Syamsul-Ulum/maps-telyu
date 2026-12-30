// Detail menurut jarak. Dipasang paling akhir, sesudah semua bahan jadi:
//
//   const J = jarak(T, { akar, hp });
//   J.ikut(kamera);                    // tiap bingkai, sebelum menggambar
//   J.berulang, J.milik, J.batas       // bahan untuk peta bayangan (grafis/bayang.js)
//   J.geser(mesh, i, letak)            // satu benda berulang dipindah
//   J.sederhana(ya)                    // balapan: kendaraan parkir dan daun gugur tidak digambar, daun pohon lebih cepat berkurang
//   const lepas = J.pasang(grup);      // daerah yang dimuat belakangan; lepas() sebelum dibuang. J.cicil(grup) = sama, sedikit demi sedikit
//
// Tidak ada bentuk kedua yang dibuat tangan; versi ringannya diturunkan dari bentuk yang sama:
//   pohon      kartu daun berkurang sedikit demi sedikit dan yang tersisa membesar, dihitung di shader. Tingkat yang lebih
//              ringan hanya membuang kartu yang ukurannya memang sudah nol di jarak itu, jadi pergantiannya tidak terlihat.
//              Pohon yang kartunya sedikit dan besar (gugus.w >= 2) berkurang lebih lambat. penuh (mutu.js) = bagian kartu yang dipakai dari dekat.
// Pohon dan perdu yang tepat di depan mata memakai satu tingkat tambahan berisi helai satu per satu
// (geometry.userData.dekat, buatan plants.js), hanya Tinggi dan Ultra.
//   kendaraan  titik-titik yang berdekatan disatukan (selisihnya di bawah dua piksel di jarak gantinya).
//   gedung     dipecah per petak supaya yang di luar pandangan tidak digambar; dari jauh, bagian yang sangat kecil dilewati.
//
// irit (mutu ringan, lihat mutu.js) menambah:
//   batang pohon jauh bersisi sedikit, yang tertutup gedung dilewati (halang.js), kota dan pohon jauh digabung jadi beberapa gambar saja,
//   dan susunannya dicicil: tiap bingkai hanya benda yang paling basi dihitung lagi, dan hanya letak yang berubah yang dikirim.
import { halang } from './halang.js';
const acak = i => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

// titik yang jatuh di sel yang sama (dan menghadap arah serupa) disatukan. Hitungannya diingat menurut larik
// letaknya, jadi mobil dan motor di daerah berikutnya tidak dihitung lagi
const INGAT = new WeakMap(),
  satukan = (g, sel) => {
    const P = g.attributes.position,
      N = g.attributes.normal,
      I = g.index,
      n = I ? I.count : P.count,
      letak = new Map(),
      titik = new Map(),
      ambil = [],
      pos = [],
      ix = [],
      sel1 = v => Math.round(v / sel) + 4096,
      R = new Int32Array(P.count).fill(-1),
      Q = new Int32Array(P.count);
    const satu = v => {
      if (R[v] >= 0) return;
      const x = P.getX(v),
        y = P.getY(v),
        z = P.getZ(v),
        k = (sel1(x) * 8192 + sel1(y)) * 8192 + sel1(z);
      let q = letak.get(k);
      if (!q) letak.set(k, (q = [x, y, z, letak.size]));
      const nx = N.getX(v),
        ny = N.getY(v),
        nz = N.getZ(v),
        a = Math.abs(nx),
        b = Math.abs(ny),
        c = Math.abs(nz),
        m = b >= a && b >= c ? (ny > 0 ? 0 : 1) : a >= c ? (nx > 0 ? 2 : 3) : nz > 0 ? 4 : 5,
        kk = q[3] * 6 + m;
      let r = titik.get(kk);
      if (r === undefined) {
        titik.set(kk, (r = ambil.length));
        ambil.push(v);
        pos.push(q[0], q[1], q[2]);
      }
      R[v] = r;
      Q[v] = q[3];
    };
    for (let i = 0; i < n; i += 3) {
      const a = I ? I.getX(i) : i,
        b = I ? I.getX(i + 1) : i + 1,
        c = I ? I.getX(i + 2) : i + 2;
      satu(a);
      satu(b);
      satu(c);
      if (Q[a] === Q[b] || Q[b] === Q[c] || Q[a] === Q[c]) continue;
      ix.push(R[a], R[b], R[c]);
    }
    return { ambil, pos, ix };
  };
export function rapatkan(T, g, sel) {
  const P = g.attributes.position,
    simpan = INGAT.get(P.array) || new Map(),
    { ambil, pos, ix } = simpan.get(sel) || satukan(g, sel);
  if (!simpan.has(sel)) {
    simpan.set(sel, { ambil, pos, ix });
    INGAT.set(P.array, simpan);
  }
  const o = new T.BufferGeometry();
  for (const [nm, a] of Object.entries(g.attributes)) {
    if (a.isInstancedBufferAttribute) {
      o.setAttribute(nm, a);
      continue;
    }
    const s = a.itemSize,
      J = a.array.constructor,
      d = new J(ambil.length * s);
    ambil.forEach((v, i) => {
      for (let k = 0; k < s; k++)
        d[i * s + k] = a.isInterleavedBufferAttribute
          ? a.data.array[v * a.data.stride + a.offset + k]
          : a.array[v * s + k];
    });
    o.setAttribute(nm, new T.BufferAttribute(d, s, a.normalized));
  }
  o.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  o.setIndex(ix);
  return o;
}

// geometri yang memakai penyangga yang sama, dengan urutan segitiga baru dan batas gambar sendiri
const bagi = (T, g, ix, banyak = ix.count) => {
  const o = new T.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
  o.setIndex(ix);
  o.setDrawRange(0, banyak);
  return o;
};
const susunIndeks = (T, L, n) => new T.BufferAttribute(n > 65535 ? new Uint32Array(L) : new Uint16Array(L), 1);
const sisi = (P, a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));

export const MOBIL = [
  [26, 0.07],
  [75, 0.17],
]; // jarak ganti dan ukuran sel

export function jarak(T, { akar, hp = false, kali = 1, penuh = 1, irit = null }) {
  let imp = null;
  const p0 = new T.Vector3().setScalar(1e9),
    a0 = new T.Vector3(),
    dariNama = new Map(),
    milik = new Set(),
    batasnya = new Map();
  const LAMBAT = irit ? 1.45 : 1.9,
    D0 = (hp ? 17 : 26) * kali,
    dorong = [],
    potong = [],
    lihat = [],
    pangkat = 1.25,
    sisa = 0.055,
    F = d => Math.min(penuh, Math.max(sisa, Math.pow(D0 / d, pangkat))),
    diUjung = f => D0 * Math.pow(f, -1 / pangkat);

  // balapan: benda yang disembunyikan (dan tidak menjatuhkan bayangan), dan jarak daun yang dihitung sekian kali lebih jauh
  const PARKIR = /^(skuter$|mobil_)/,
    polos = new Set(),
    jauhDaun = { value: 1 };
  let tanpa = false;

  // ---------- daun
  const bahanDaun = new Set(),
    daun = g => {
      const P = g.attributes.position,
        A = g.attributes.aux,
        I = g.index,
        nv = P.count,
        induk = Int32Array.from({ length: nv }, (_, i) => i),
        cari = i => {
          while (induk[i] !== i) i = induk[i] = induk[induk[i]];
          return i;
        };
      for (let i = 0; i < I.count; i += 3) {
        const a = cari(I.getX(i));
        induk[cari(I.getX(i + 1))] = a;
        induk[cari(I.getX(i + 2))] = a;
      }
      const K = new Map();
      for (let i = 0; i < nv; i++) {
        const r = cari(i);
        let k = K.get(r);
        if (!k) K.set(r, (k = { n: 0, daun: A.getX(i) > 0.5, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }));
        k.n++;
        const p = [P.getX(i), P.getY(i), P.getZ(i)];
        for (let e = 0; e < 3; e++) {
          k.a[e] = Math.min(k.a[e], p[e]);
          k.b[e] = Math.max(k.b[e], p[e]);
        }
      }
      let no = 0;
      const lambat = [...K.values()].filter(k => k.daun && k.n <= 8).length < 340 ? 2 : 0;
      for (const k of K.values()) {
        const L = Math.hypot(k.b[0] - k.a[0], k.b[1] - k.a[1], k.b[2] - k.a[2]);
        k.r = k.daun ? (k.n <= 8 ? acak(no) * 0.994 : 1) : L < 1.5 && k.a[1] > 0.5 ? 0.25 + acak(no) * 0.744 : 1;
        no++;
      }
      const q = new Float32Array(nv * 4);
      for (let i = 0; i < nv; i++) {
        const k = K.get(cari(i));
        for (let e = 0; e < 3; e++) q[i * 4 + e] = (k.a[e] + k.b[e]) / 2;
        q[i * 4 + 3] = k.r < 1 ? k.r + lambat : 1;
      }
      g.setAttribute('gugus', new T.BufferAttribute(q, 4));
      const t = bertingkat(g, K, cari, q, lambat);
      if (!irit && !hp && g.userData.dekat) t.push(helaian(g, g.userData.dekat));
      return t;
    };
  // tingkat terdekat: kartu yang lama ditambah helai satu per satu. Bentuknya dirakit sekali, dipakai bersama semua daerah
  const helaian = (g, h) => {
    const kunci = 'jadi' + penuh;
    if (h[kunci]) return { dekat: h.jauh, g: bagi(T, h[kunci], h[kunci].index) };
    const o = new T.BufferGeometry(),
      P = g.attributes.position.count,
      m = h.p.length / 3,
      I = g.index.array.subarray(0, g.drawRange.count),
      ix = new Uint32Array(I.length + h.i.length);
    ix.set(I);
    h.i.forEach((v, i) => {
      ix[I.length + i] = v + P;
    });
    const lob = new Float32Array(m * 4),
      gg = new Float32Array(m * 4);
    for (let i = 0; i < m; i++) {
      for (let e = 0; e < 4; e++) lob[i * 4 + e] = h.l[i * 5 + e];
      for (let e = 0; e < 3; e++) gg[i * 4 + e] = h.v[i * 3 + e];
      gg[i * 4 + 3] = 5 + h.jauh;
    }
    for (const [k, a] of Object.entries(g.attributes)) {
      const n = { position: h.p, normal: h.n, uv: h.u, color: h.c, aux: h.a, lob, gugus: gg }[k],
        d = new a.array.constructor((P + m) * a.itemSize);
      if (a.isInstancedBufferAttribute) continue;
      d.set(a.array);
      if (n) d.set(n, P * a.itemSize);
      else for (let i = P * a.itemSize; i < d.length; i++) d[i] = a.array[i % a.itemSize];
      /* cahaya cadangan (pakai.js) sama di semua titik */ o.setAttribute(
        k,
        new T.BufferAttribute(d, a.itemSize, a.normalized),
      );
    }
    o.setIndex(new T.BufferAttribute(ix, 1));
    h[kunci] = o;
    return { dekat: h.jauh, g: bagi(T, o, o.index) };
  };
  // kartu daunnya diurutkan menurut hilangnya, dan batang dan cabang (jaring melingkar buatan plants.js, r titik tiap
  // lingkar) memakai titik yang lebih sedikit menurut
  // lebarnya di layar. Titiknya tetap yang lama, jadi letak dan warnanya tidak berubah; cabang yang lebih tipis dari sepertiga titik layar dilewati
  const bertingkat = (g, K, cari, q, lambat) => {
    const P = g.attributes.position,
      I = g.index,
      C = new Map(),
      kartu = [];
    for (let i = 0; i < I.count; i += 3) {
      const a = I.getX(i);
      if (q[a * 4 + 3] !== 1) {
        kartu.push([q[a * 4 + 3] - lambat, i]);
        continue;
      }
      const r = cari(a);
      (C.get(r) || C.set(r, []).get(r)).push(i);
    }
    kartu.sort((a, b) => a[0] - b[0]); // dari dekat: batang utuh dulu, lalu kartunya menurut urutan hilangnya
    {
      const ix = [];
      for (let i = 0; i < I.count; i += 3)
        if (q[I.getX(i) * 4 + 3] === 1) ix.push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
      let n = ix.length;
      for (const [r, i] of kartu) {
        ix.push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
        if (r < penuh * 1.2) n = ix.length;
      }
      g.setIndex(susunIndeks(T, ix, P.count));
      g.setDrawRange(0, n);
    }
    const titik = irit ? 627 : 1500; // satu meter di jarak satu meter: HP 844 x 390 dengan 1,5 titik per piksel, atau layar laptop 1080 titik
    const jaring = (L, d) => {
      const a = I.getX(L[0]),
        s = I.getX(L[0] + 1) - a,
        n = L.length / 2 / (s - 1) + 1,
        o = [];
      let tertata = s > 3 && Number.isInteger(n) && n > 1;
      if (tertata)
        for (let k = 0; k < L.length && tertata; k += 2) {
          const j = a + ((k / 2 / (s - 1)) | 0) * s + ((k / 2) % (s - 1));
          tertata = I.getX(L[k]) === j && I.getX(L[k] + 1) === j + s && I.getX(L[k] + 2) === j + 1;
        }
      if (!tertata) return L.flatMap(i => [I.getX(i), I.getX(i + 1), I.getX(i + 2)]);
      let tebal = 0,
        panjang = 0;
      for (let j = 0; j < n; j++) {
        tebal = Math.max(tebal, sisi(P, a + j * s, a + j * s + ((s - 1) >> 1)));
        if (j) panjang += sisi(P, a + j * s, a + j * s - s);
      }
      const px = (tebal * titik) / d;
      if (px < (d > 90 ? 0.85 : 0.34)) return o;
      const m = Math.min(s - 1, px > 90 ? 99 : px > 30 ? 9 : px > 9 ? 6 : px > 4.5 ? 5 : px > 2.2 ? 4 : 3),
        t = Math.min(
          n - 1,
          Math.max(1, Math.round(tebal > panjang * 0.3 ? Math.sqrt(px) * 0.75 : (panjang * titik) / d / 34)),
        ),
        U = (j, k) => a + Math.round((j / t) * (n - 1)) * s + Math.round((k / m) * (s - 1));
      for (let j = 0; j < t; j++)
        for (let k = 0; k < m; k++)
          o.push(U(j, k), U(j + 1, k), U(j, k + 1), U(j, k + 1), U(j + 1, k), U(j + 1, k + 1));
      return o;
    };
    return [
      [0.42, 1],
      [0.17, 1],
      [sisa * 1.02, 1],
      ...(irit ? (lambat ? [[sisa * 1.02, 1.3]] : []) : [[sisa * 1.02, 1.8]]),
    ].map(([f, kali]) => {
      const mulai = diUjung(f) * 1.03 * (lambat ? LAMBAT : 1) * kali,
        ix = [];
      for (const [r, i] of kartu) {
        if (r >= f * 1.2) break;
        ix.push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
      }
      for (const L of C.values()) for (const v of jaring(L, mulai)) ix.push(v);
      const x = susunIndeks(T, ix, P.count);
      return { mulai, g: bagi(T, g, x) };
    });
  };
  const pasangDaun = b => {
    if (bahanDaun.has(b)) return;
    bahanDaun.add(b);
    const l = b.onBeforeCompile,
      k0 = b.customProgramCacheKey.bind(b),
      kunci = k0() + '|jarak' + D0 + ',' + penuh;
    b.onBeforeCompile = (s, r) => {
      l.call(b, s, r);
      s.uniforms.gfJauhDaun = jauhDaun;
      s.vertexShader =
        'attribute vec4 gugus;uniform float gfJauhDaun;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `#ifdef USE_INSTANCING
            if(gugus.w>4.)transformed=gugus.xyz+(transformed-gugus.xyz)*(1.-smoothstep(.62,.98,distance(cameraPosition,
              (modelMatrix*instanceMatrix*vec4(gugus.xyz,1.)).xyz)*gfJauhDaun/((gugus.w-5.)*max(1.,
              length(instanceMatrix[1].xyz)))));
            else if(gugus.w!=1.){
              float jl=step(1.5,gugus.w),jr=gugus.w-2.*jl,jd=distance(cameraPosition,
                (modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz)*gfJauhDaun/max(1.,length(instanceMatrix[1].xyz))
                /(1.+jl*${(LAMBAT - 1).toFixed(2)}),jf=clamp(pow(${D0.toFixed(1)}/max(jd,.01),${pangkat}),${sisa},${penuh.toFixed(2)});
              transformed=gugus.xyz+(transformed-gugus.xyz)*(1.-smoothstep(jf*.996,jf*1.2,jr))*min(pow(jf,-.44),3.4);
              gSkala=min(pow(jf,-.44),3.4);
            }
#endif
#include <project_vertex>`,
        );
    };
    b.customProgramCacheKey = () => kunci;
    b.needsUpdate = true;
  };

  // ---------- benda berulang: tiap buah masuk ke tingkat menurut jaraknya, yang di luar pandangan dilewati
  const ulang = (m, tingkat, { skala = false } = {}) => {
    const n = m.count,
      G = m.geometry,
      sb = Object.entries(G.attributes).filter(([, a]) => a.isInstancedBufferAttribute),
      asal = {
        m: m.instanceMatrix.array.slice(),
        c: m.instanceColor?.array.slice(),
        x: sb.map(([, a]) => a.array.slice()),
      },
      L = [{ mulai: 0, m }];
    G.computeBoundingSphere();
    const bs = G.boundingSphere,
      mx = new T.Matrix4(),
      v = new T.Vector3(),
      W = m.matrixWorld,
      pusat = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) {
      mx.fromArray(asal.m, i * 16).premultiply(W);
      v.copy(bs.center).applyMatrix4(mx);
      const e = asal.m;
      pusat.set(
        [
          v.x,
          v.y,
          v.z,
          bs.radius * mx.getMaxScaleOnAxis(),
          skala ? Math.max(1, Math.hypot(e[i * 16 + 4], e[i * 16 + 5], e[i * 16 + 6])) : 1,
        ],
        i * 5,
      );
    }
    for (const t of tingkat) {
      const g = t.g;
      for (const [nm, a] of sb)
        g.setAttribute(nm, new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized));
      const q = new T.InstancedMesh(g, m.material, n);
      if (asal.c) q.instanceColor = new T.InstancedBufferAttribute(asal.c.slice(), 3);
      q.name = m.name;
      q.castShadow = m.castShadow;
      q.receiveShadow = m.receiveShadow;
      q.renderOrder = m.renderOrder;
      q.onBeforeRender = m.onBeforeRender;
      q.onAfterRender = m.onAfterRender;
      q.count = 0;
      q.visible = false;
      m.parent.add(q);
      L.push({ mulai: t.mulai ?? 1e9, m: q });
      if (t.dekat) L.dekat = t.dekat;
    } // helai dekat selalu paling belakang: bayang.js memakai urutan yang di depan
    for (const t of L) {
      t.m.frustumCulled = false;
      t.isi = [t.m.instanceMatrix, t.m.instanceColor, ...sb.map(([nm]) => t.m.geometry.attributes[nm])];
      t.isi.forEach(a => a?.setUsage?.(T.DynamicDrawUsage));
    }
    dorong.push({ n, pusat, L, dari: [asal.m, asal.c, ...asal.x], versi: 1 });
    dariNama.set(m, dorong.at(-1));
    dorong.at(-1).sb = sb;
    for (const t of L) milik.add(t.m);
  };
  // pohon bergumpal diganti pohon utuh (impostor.js): dari jauh satu lembar per pohon, di dekat kamera daun satu per
  // satu. Bayangannya dari lembar yang sama.
  // Dari pohon lama tinggal serasah dan gulma di kakinya, sampai 40 m. Jenis, undian, dan ukuran pohon dititipkan di
  // baris keempat matriksnya (baris itu selalu 0 0 0 1)
  const siapImpor = e => {
    const { m } = e.L[0],
      g = m.geometry,
      B = g.attributes.lob;
    if (e.kaki) return null;
    const lain = imp.asal(m.name);
    if (lain >= 0) return siapLain(e, m, g, lain);
    if (!B || !e.daun) return null;
    let jn = -1;
    for (let i = 0; i < B.count && jn < 0; i++) {
      const w = B.getW(i);
      if (w < 0) jn = Math.floor((-w - 1) / 64);
    }
    if (jn < 0) return null;
    const [H, Rm] = imp.K[jn],
      R = Math.hypot(H / 2, Rm),
      { n, dari } = e,
      P = new Float32Array(n * 5),
      A4 = dari[0].slice(),
      jenis = new Uint8Array(n),
      M = new T.Matrix4(),
      v = new T.Vector3(),
      W = m.matrixWorld;
    for (let i = 0; i < n; i++) {
      const [j, u] = imp.pilih(dari[0][i * 16 + 12], dari[0][i * 16 + 14], jn);
      condong(A4, i * 16, u, 0.06);
      M.fromArray(A4, i * 16).premultiply(W);
      v.set(0, H / 2, 0)
        .applyMatrix4(M)
        .toArray(P, i * 5);
      P[i * 5 + 3] = R * M.getMaxScaleOnAxis();
      P[i * 5 + 4] = imp.jenis[j].n;
      /* harus sama dengan iF di shader, kalau tidak pohonnya hilang di antara dua wujud */ jenis[i] = j;
      A4[i * 16 + 3] = j;
      A4[i * 16 + 7] = u;
      A4[i * 16 + 11] = jn;
    }
    const I = g.index,
      A = g.attributes.aux,
      U = g.attributes.uv,
      ix = [];
    for (let i = 0; i < I.count; i += 3) {
      const a = I.getX(i);
      if (B.getW(a) === 1 && (A.getX(a) > 0.5 || U.getX(a) < -1)) ix.push(a, I.getX(i + 1), I.getX(i + 2));
    }
    const gk = bagi(T, g, susunIndeks(T, ix, B.count));
    for (const [nm, a] of e.sb)
      gk.setAttribute(nm, new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized));
    const kaki = new T.InstancedMesh(gk, m.material, n);
    for (const k of ['name', 'renderOrder', 'receiveShadow', 'onBeforeRender', 'onAfterRender']) kaki[k] = m[k];
    if (m.instanceColor) kaki.instanceColor = new T.InstancedBufferAttribute(dari[1].slice(), 3);
    kaki.frustumCulled = false;
    kaki.count = 0;
    kaki.visible = false;
    m.parent.add(kaki);
    kaki.updateMatrixWorld(true);
    milik.add(kaki);
    const isi = [kaki.instanceMatrix, kaki.instanceColor, ...e.sb.map(([nm]) => gk.attributes[nm])];
    for (const a of isi) a?.setUsage(T.DynamicDrawUsage);
    for (const t of e.L) {
      t.m.castShadow = false;
      t.m.count = 0;
      t.m.visible = false;
    }
    e.L = [{ mulai: 0, m: kaki, isi }];
    e.kaki = true;
    return { e, m, n, P, A4, jenis };
  };
  // ketapang, perdu, belukar, dan rumput tinggi: seluruh bentuk lamanya diganti. Tinggi dan lebarnya mengikuti bentuk lama, arahnya tetap
  // Tiap buah memilih salah satu bentuk jenisnya, lalu dicerminkan, dicondongkan, dan dibesarkecilkan menurut undian
  // letaknya, jadi dua tetangga tidak pernah sama
  const siapLain = (e, m, g, j0) => {
    const A = g.attributes.position,
      X = g.attributes.aux,
      rj = [],
      S = new Map(),
      perdu = /^perdu/.test(m.name);
    let H = 0;
    for (let i = 0; i < A.count; i++)
      if (!X || X.getX(i) > 0.5) {
        H = Math.max(H, A.getY(i));
        rj.push(Math.hypot(A.getX(i), A.getZ(i)));
      }
    rj.sort((a, b) => a - b);
    const Rj = rj[(rj.length * 0.96) | 0],
      { n, dari } = e,
      P = new Float32Array(n * 5),
      A4 = new Float32Array(n * 16),
      jenis = new Uint8Array(n),
      c = dari[1],
      rapi = /^(ketapang|menjari)/.test(m.name);
    const ukuran = j => {
      if (!S.has(j)) {
        const J = imp.jenis[j],
          h = H / J.H,
          w =
            Math.min(
              j === imp.no('ilalang') ? 0.95 : perdu ? 1.24 : 1.35,
              Math.max(perdu ? 1.08 : 0.75, Rj / J.Rm / h),
            ) * h;
        /* perdu plaza bulat telur di atas batang pendek, tidak dilebarkan sampai gepeng */ S.set(j, [w, h, w]);
      }
      return S.get(j);
    };
    for (let i = 0; i < n; i++) {
      const o = i * 16,
        a = Math.abs(Math.sin(dari[0][o + 12] * 12.99 + dari[0][o + 14] * 78.23) * 43758.5) % 1,
        semak = e.liar && a > 0.84,
        q = e.liar ? 0.8 : 1;
      /* rumpun liar di lapangan: seperenamnya belukar yang sedikit lebih tinggi daripada rumputnya, sisanya rumput rendah */ const s =
          ukuran(j0),
        j = (jenis[i] = imp.ragam(semak ? imp.no('belukar') : j0, a)),
        t = semak ? s : ukuran(j),
        b = [(a * 7.3) % 1, (a * 17.9) % 1];
      for (let k = 0; k < 16; k++)
        A4[o + k] =
          dari[0][o + k] *
          (k < 12
            ? q *
              t[k >> 2] *
              (perdu
                ? [0.76 + 0.5 * a, 0.74 + 0.48 * b[0], 0.76 + 0.5 * b[1]]
                : rapi
                  ? !irit && !hp && /^menjari/.test(m.name)
                    ? [0.78 + 0.46 * a, 0.74 + 0.5 * b[0], 0.78 + 0.46 * b[1]]
                    : [0.9 + 0.22 * a, 0.86 + 0.26 * b[0], 0.9 + 0.22 * b[1]]
                  : [0.82 + 0.38 * a, 0.84 + 0.34 * b[0], 0.82 + 0.38 * b[1]])[k >> 2]
            : 1);
      condong(A4, o, a, rapi ? 0.1 : perdu ? 0.2 : 0.13);
      titip(P, A4, i, j, c && perdu ? (c[i * 3] > c[i * 3 + 1] ? 0.62 + 0.38 * a : a * 0.7) : a, m.matrixWorld);
    }
    for (const t of e.L) {
      t.m.castShadow = false;
      t.m.count = 0;
      t.m.visible = false;
    }
    e.kaki = true;
    e.n = 0;
    return { e, m, n, P, A4, jenis };
  };
  // separuh tanaman dicerminkan, semuanya sedikit condong ke arah yang berbeda; pangkalnya tidak bergeser
  const condong = (A, o, u, k) => {
    if ((u * 31.7) % 1 > 0.5) for (let i = 0; i < 3; i++) A[o + i] *= -1;
    const l = Math.hypot(A[o + 4], A[o + 5], A[o + 6]) * k * ((u * 53.1) % 1),
      y = ((u * 211.3) % 1) * 6.2832;
    A[o + 4] += Math.cos(y) * l;
    A[o + 6] += Math.sin(y) * l;
  };
  const Mt = new T.Matrix4(),
    vt = new T.Vector3(),
    titip = (P, A4, i, j, u, W) => {
      const { H, Rm, n } = imp.jenis[j];
      Mt.fromArray(A4, i * 16).premultiply(W);
      vt.set(0, H / 2, 0)
        .applyMatrix4(Mt)
        .toArray(P, i * 5);
      P[i * 5 + 3] = Math.hypot(H / 2, Rm) * Mt.getMaxScaleOnAxis();
      P[i * 5 + 4] = n;
      A4[i * 16 + 3] = j;
      A4[i * 16 + 7] = u;
      A4[i * 16 + 11] = 4;
    };
  // tanaman satuan yang menempel di jaring 'lain' (plants.js): titiknya dibuang dari jaringnya, gantinya berdiri di tempat yang sama
  const siapSatuan = () => {
    const q = akar.getObjectByName('tanaman')?.userData.ganti;
    if (!q || q.sudah) return [];
    q.sudah = true;
    const buang = v => q.titik.some(([a, b]) => v >= a && v < b),
      induk = akar.getObjectByName('tanaman'),
      L = [];
    induk.traverse(m => {
      if (m.name !== 'lain' || !m.isMesh) return;
      const g = m.geometry,
        I = g.index,
        ix = [],
        habis = [0];
      for (let i = 0; i < I.count; i += 3) {
        if (!buang(I.getX(i))) ix.push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
        habis.push(ix.length);
      }
      const kini = g.drawRange.count;
      g.setIndex(susunIndeks(T, ix, g.attributes.position.count));
      g.setDrawRange(0, habis[Math.min(kini, I.count) / 3]);
      for (const b of batasnya.get(g) || []) b[1] = habis[b[1] / 3];
      L.push(m);
    });
    if (!L.length) return [];
    const n = q.daftar.length,
      P = new Float32Array(n * 5),
      A4 = new Float32Array(n * 16),
      jenis = new Uint8Array(n),
      M = new T.Matrix4(),
      Q = new T.Quaternion(),
      Y = new T.Vector3(0, 1, 0);
    q.daftar.forEach(([nama, x, y, z, sx, sy, yaw, u], i) => {
      const j = imp.no(nama);
      jenis[i] = j;
      M.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(Y, yaw), new T.Vector3(sx, sy, sx)).toArray(A4, i * 16);
      titip(P, A4, i, j, u, induk.matrixWorld);
    });
    return [{ e: {}, m: L[0], n, P, A4, jenis }];
  };
  // semua ukuran pohon dalam satu daerah digambar sekaligus, supaya gambarnya sedikit
  const pasangImpor = daftar => {
    const S = new Map(),
      satuan = siapSatuan();
    for (const q of satuan) S.set(q.m.parent, [q]);
    for (const e of daftar) {
      const q = (e.daun || e.liar) && siapImpor(e);
      if (q) (S.get(q.m.parent) || S.set(q.m.parent, []).get(q.m.parent)).push(q);
    }
    for (const L of S.values()) {
      const { m, e } = L[0],
        n = L.reduce((a, q) => a + q.n, 0),
        P = new Float32Array(n * 5),
        A4 = new Float32Array(n * 16),
        jenis = new Uint8Array(n);
      let o = 0;
      for (const q of L) {
        P.set(q.P, o * 5);
        A4.set(q.A4, o * 16);
        jenis.set(q.jenis, o);
        o += q.n;
      }
      const lembar = (bentuk, bahan, nama) => {
        const q = new T.InstancedMesh(bentuk, bahan, n);
        q.name = nama;
        q.instanceMatrix.array.set(A4);
        q.instanceMatrix.setUsage(T.DynamicDrawUsage);
        q.receiveShadow = true;
        q.frustumCulled = false;
        q.count = 0;
        q.visible = false;
        q.onBeforeRender = m.onBeforeRender;
        q.onAfterRender = m.onAfterRender;
        q.raycast = () => {};
        m.parent.add(q);
        q.updateMatrixWorld(true);
        milik.add(q);
        return { mulai: 0, m: q, isi: [q.instanceMatrix] };
      };
      const jauh = lembar(imp.lembar, imp.mat, 'impostor'),
        ada = [...new Set(jenis)],
        ke = new Uint8Array(32),
        dekat = ada.flatMap((j, i) => {
          ke[j] = i;
          const q = imp.dekat[j];
          return [lembar(q.penuh, q.mat, 'pohondekat'), lembar(q.sedang, q.mat, 'pohondekat')];
        }),
        sama = { n, pusat: P, dari: [A4], versi: 1, sb: [], pohon: e };
      jauh.m.castShadow = true;
      e.ganti = [
        { ...sama, L: [jauh], dariJauh: imp.MULAI },
        {
          ...sama,
          L: dekat,
          sampai: imp.MULAI + imp.LEBAR,
          jenis: jenis.map(j => ke[j]),
          penuh: Float32Array.from(jenis, j => imp.dekat[j].sampaiPenuh),
        },
      ];
      dorong.push(...e.ganti);
    }
  };
  const impostor = q => {
    if (irit || hp) return;
    imp = q;
    {
      const c = dorong.find(e => e.daun)?.L[0].m;
      akar.traverse(m => {
        if (m.isInstancedMesh && m.name === 'pohonjauh') {
          q.pohonJauh(m);
          m.onBeforeRender = c.onBeforeRender;
          m.onAfterRender = c.onAfterRender;
        }
      });
    }
    tukarSlot(slotMata);
    const lama = [...dorong];
    pasangImpor(lama);
    for (const e of lama)
      if (e.daun || e.liar) {
        for (const s of [slotMata, slotSek]) s.E.delete(e);
      }
    slotAktif = null;
    resetSlot();
  };
  // buang segitiga kecil dari jauh: segitiga diurutkan dari yang terbesar
  const urutBesar = (g, pilih) => {
    const P = g.attributes.position,
      I = g.index,
      n = pilih ? pilih.length : I.count / 3,
      S = new Float64Array(n),
      U = new Uint32Array(n),
      L = new (P.count > 65535 ? Uint32Array : Uint16Array)(n * 3),
      mulai = k => (pilih ? pilih[k] : k * 3);
    for (let k = 0; k < n; k++) {
      const i = mulai(k),
        a = I.getX(i),
        b = I.getX(i + 1),
        c = I.getX(i + 2);
      U[k] = k;
      S[k] = Math.max(sisi(P, a, b), sisi(P, b, c), sisi(P, a, c));
    }
    U.sort((a, b) => S[b] - S[a] || a - b);
    for (let k = 0; k < n; k++) {
      const i = mulai(U[k]);
      for (let e = 0; e < 3; e++) L[k * 3 + e] = I.getX(i + e);
    }
    return {
      ix: new T.BufferAttribute(L, 1),
      banyak: u => {
        let k = 0;
        while (k < n && S[U[k]] >= u) k++;
        return k * 3;
      },
    };
  };

  // segitiga yang panjangnya sekurangnya a dan tebalnya sekurangnya b
  const tebal = (g, a, b, pilih) => {
    const P = g.attributes.position,
      I = g.index,
      o = [];
    for (const i of pilih || Array.from({ length: I.count / 3 }, (_, k) => k * 3)) {
      const [x, y, z] = [0, 1, 2].map(k => I.getX(i + k)),
        e = [sisi(P, x, y), sisi(P, y, z), sisi(P, x, z)],
        L = Math.max(...e),
        s = (e[0] + e[1] + e[2]) / 2;
      if (L >= a && (2 * Math.sqrt(Math.max(0, s * (s - e[0]) * (s - e[1]) * (s - e[2])))) / L >= b) o.push(x, y, z);
    }
    return susunIndeks(T, o, P.count);
  };

  // seperti urutBesar, tetapi menurut panjang dan tebal sekaligus: buang = [[jarak, panjang, tebal], ...], makin jauh makin sedikit
  const lapisan = (g, pilih, buang) => {
    const P = g.attributes.position,
      I = g.index,
      S = pilih
        .map(i => {
          const [x, y, z] = [0, 1, 2].map(k => I.getX(i + k)),
            e = [sisi(P, x, y), sisi(P, y, z), sisi(P, x, z)],
            L = Math.max(...e),
            s = (e[0] + e[1] + e[2]) / 2,
            t = (2 * Math.sqrt(Math.max(0, s * (s - e[0]) * (s - e[1]) * (s - e[2])))) / (L || 1);
          let k = 0;
          while (k < buang.length && L >= buang[k][1] && (t >= buang[k][2] || (L > 1 && L > 5 * buang[k][1]))) k++;
          /* tiang dan pagar yang kurus panjang tetap ada */ return [k, x, y, z];
        })
        .sort((a, b) => b[0] - a[0]);
    return {
      ix: susunIndeks(
        T,
        S.flatMap(s => [s[1], s[2], s[3]]),
        P.count,
      ),
      banyak: (_, i) => S.filter(s => s[0] > i).length * 3,
    };
  };

  // ---------- jaring besar dipecah per petak
  function* pecah(m, sel, buang = []) {
    const g = m.geometry,
      P = g.attributes.position;
    if (!g.index)
      g.setIndex(
        susunIndeks(
          T,
          Array.from({ length: P.count }, (_, i) => i),
          P.count,
        ),
      );
    const I = g.index,
      K = new Map(),
      r = m.renderOrder;
    for (let i = 0; i < I.count; i += 3) {
      const a = I.getX(i),
        b = I.getX(i + 1),
        c = I.getX(i + 2),
        x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3,
        z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3,
        d = Math.max(Math.abs(x), Math.abs(z)),
        s = d > 300 && !irit ? sel * 8 : sel,
        k = s + ':' + Math.floor(x / s) + ',' + Math.floor(z / s);
      (K.get(k) || K.set(k, []).get(k)).push(i);
    }
    const setara = irit && buang.some(b => b.length > 2),
      petak = irit
        ? irit.petak *
          ({ siluet: 1.7, sekitar: 1.7, kanstin: 0.55, kecildekat: 0.55, keciljauh: 0.8, tikar: 0.8 }[m.name] || 1)
        : 0,
      tinggi = irit && I.count / 3 > petak * 0.6 && !/^(siluet|sekitar)$/.test(m.name) ? 21 : 1e9;
    const menara = [];
    if (irit) {
      // petak yang isinya sedikit disatukan lagi dengan tetangganya, supaya tidak jadi banyak gambar kecil
      if (tinggi < 1e9)
        for (const [k, isi] of [...K]) {
          const atas = isi.filter(
            i => Math.min(P.getY(I.getX(i)), P.getY(I.getX(i + 1)), P.getY(I.getX(i + 2))) >= tinggi,
          );
          if (atas.length > 60) {
            const A = new Set(atas);
            K.set(
              k,
              isi.filter(i => !A.has(i)),
            );
            menara.push(atas);
          }
        } // yang tinggi di atas mata hampir selalu di luar layar
      const L = [...K]
        .filter(([, isi]) => isi.length)
        .map(([k, isi]) => {
          const [s, p] = k.split(':'),
            [a, b] = p.split(',').map(Number);
          return { isi, s: +s, a, b };
        });
      K.clear();
      const satu = (L, s) => {
        const n = L.reduce((q, e) => q + e.isi.length, 0);
        if (n > petak && L.length > 1 && s > sel) {
          const B = [[], [], [], []];
          for (const e of L)
            B[
              (Math.floor(((e.a + 0.5) * e.s) / (s / 2)) & 1) + 2 * (Math.floor(((e.b + 0.5) * e.s) / (s / 2)) & 1)
            ].push(e);
          for (const b of B) if (b.length) satu(b, s / 2);
        } else
          K.set(
            K.size,
            L.flatMap(e => e.isi),
          );
      };
      const akarPetak = new Map();
      for (const e of L) {
        const s = sel * 8,
          k = Math.floor(((e.a + 0.5) * e.s) / s + 0.5) + ',' + Math.floor(((e.b + 0.5) * e.s) / s + 0.5);
        (akarPetak.get(k) || akarPetak.set(k, []).get(k)).push(e);
      }
      if (I.count / 3 <= petak * 0.6) satu(L, sel);
      else for (const b of akarPetak.values()) satu(b, sel * 8);
      for (const isi of menara) K.set(K.size, isi);
      // yang masih kecil ikut potongan terdekat: satu gambar lebih mahal daripada beberapa ratus segitiga
      const tengah = isi => {
          let x = 0,
            z = 0;
          for (const i of isi) {
            x += P.getX(I.getX(i));
            z += P.getZ(I.getX(i));
          }
          return [x / isi.length, z / isi.length];
        },
        G = [...K.values()].sort((a, b) => b.length - a.length),
        besar = G.filter((q, i) => !i || q.length >= petak * 0.12),
        C = besar.map(tengah);
      for (const q of G.slice(besar.length)) {
        const [x, z] = tengah(q);
        let u = 0;
        C.forEach((c, i) => {
          if (Math.hypot(c[0] - x, c[1] - z) < Math.hypot(C[u][0] - x, C[u][1] - z)) u = i;
        });
        for (const i of q) besar[u].push(i);
      }
      K.clear();
      besar.forEach((q, i) => K.set(i, q));
    }
    const v = new T.Vector3();
    for (const L of K.values()) {
      yield;
      const { ix, banyak } = setara ? lapisan(g, L, buang) : urutBesar(g, L),
        o = bagi(T, g, ix),
        kotak = new T.Box3();
      for (let i = 0; i < ix.count; i++) kotak.expandByPoint(v.fromBufferAttribute(P, ix.getX(i)));
      o.boundingBox = kotak;
      o.boundingSphere = kotak.getBoundingSphere(new T.Sphere());
      const q = new T.Mesh(o, m.material);
      q.name = m.name;
      q.castShadow = m.castShadow;
      q.receiveShadow = m.receiveShadow;
      q.renderOrder = r;
      q.userData = m.userData;
      q.onBeforeRender = m.onBeforeRender;
      q.onAfterRender = m.onAfterRender;
      m.parent.add(q);
      if (buang.length) {
        potong.push({
          g: o,
          pusat: o.boundingSphere.center.clone().applyMatrix4(m.parent.matrixWorld),
          r: o.boundingSphere.radius,
          batas: [[0, ix.count], ...buang.map((b, i) => [b[0], banyak(b[1], i)])],
          m: q,
        });
        batasnya.set(o, potong.at(-1).batas);
      }
    }
    m.removeFromParent();
  }

  // jaring berskala (siluet) ditulis ulang dalam meter supaya bisa dipecah seperti yang lain
  const datarkan = m => {
    m.updateMatrix();
    const g = m.geometry,
      P = g.attributes.position,
      v = new T.Vector3(),
      a = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++)
      v.fromBufferAttribute(P, i)
        .applyMatrix4(m.matrix)
        .toArray(a, i * 3);
    g.setAttribute('position', new T.BufferAttribute(a, 3));
    g.boundingBox = g.boundingSphere = null;
    m.position.set(0, 0, 0);
    m.scale.setScalar(1);
    m.updateMatrix();
    m.updateMatrixWorld(true);
  };
  const gabung = [],
    kunciBentuk = m => {
      const g = m.geometry,
        u = g.attributes.uv,
        P = g.attributes.position,
        n = P.count - 1;
      return [m.name, m.material.uuid, n, u.getX(0), u.getY(0), u.getX(n), P.getY(n)].join();
    };
  // beberapa benda berulang yang bentuk dan bahannya sama jadi satu gambar. Kelompok asalnya diingat, karena siluet daerah bisa disembunyikan
  const jadiSatu = (L, induk, nama = L[0].name) => {
    const m = L[0],
      n = L.reduce((s, q) => s + q.count, 0),
      g = new T.BufferGeometry(),
      a4 = new T.Matrix4(),
      w = new T.Color(),
      balik = induk.matrixWorld.clone().invert(),
      asalnya = [],
      A = Object.entries(m.geometry.attributes),
      sb = A.filter(([, a]) => a.isInstancedBufferAttribute);
    g.setIndex(m.geometry.index);
    for (const [k, a] of A)
      g.setAttribute(
        k,
        a.isInstancedBufferAttribute
          ? new T.InstancedBufferAttribute(new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized)
          : a,
      );
    const q = new T.InstancedMesh(g, m.material, n),
      warna = L.some(s => s.instanceColor);
    let i = 0;
    for (const s of L) {
      s.updateWorldMatrix(true, false);
      for (let j = 0; j < s.count; j++, i++) {
        s.getMatrixAt(j, a4);
        q.setMatrixAt(i, a4.premultiply(s.matrixWorld).premultiply(balik));
        if (warna) {
          if (s.instanceColor) s.getColorAt(j, w);
          else w.setRGB(1, 1, 1);
          q.setColorAt(i, w);
        }
        for (const [k, a] of sb)
          for (let e = 0; e < a.itemSize; e++)
            g.attributes[k].array[i * a.itemSize + e] = s.geometry.attributes[k]?.array[j * a.itemSize + e] ?? 170;
        asalnya.push(s.parent);
      }
    }
    q.name = nama;
    for (const k of ['castShadow', 'receiveShadow', 'renderOrder', 'onBeforeRender', 'onAfterRender']) q[k] = m[k];
    induk.add(q);
    q.updateMatrixWorld();
    for (const s of L) s.removeFromParent();
    return [q, asalnya];
  };
  const lebur = semua => {
    const K = new Map();
    for (const m of semua)
      if (m.isInstancedMesh && m.geometry.attributes.aux) {
        const k = [m.geometry.uuid, m.material.uuid, m.parent.uuid].join();
        (K.get(k) || K.set(k, []).get(k)).push(m);
      }
    for (const L of K.values())
      if (L.length > 1) {
        const [q] = jadiSatu(L, L[0].parent);
        for (const m of L) semua.splice(semua.indexOf(m), 1);
        semua.push(q);
      }
  };
  // jaring diam yang sebahan dan sekelompok jadi satu gambar
  const leburDiam = semua => {
    const K = new Map(),
      satu = new T.Matrix4();
    for (const m of semua) {
      if (m.isInstancedMesh || Array.isArray(m.material) || m.name === 'tulisan' || m.children.length) continue;
      if (m.name === 'siluet') datarkan(m);
      m.updateMatrix();
      if (!m.matrix.equals(satu) || m.geometry.drawRange.count !== Infinity || m.geometry.drawRange.start) continue;
      const k = [
        m.parent.uuid,
        m.material.uuid,
        m.name,
        m.castShadow,
        m.receiveShadow,
        m.renderOrder,
        m.visible,
        m.frustumCulled,
        m.onBeforeRender === T.Object3D.prototype.onBeforeRender || m.uuid,
        ...Object.entries(m.geometry.attributes).map(
          ([nm, a]) => nm + a.itemSize + a.array?.constructor.name + a.normalized,
        ),
      ].join();
      (K.get(k) || K.set(k, []).get(k)).push(m);
    }
    for (const L of K.values()) {
      if (L.length < 2) continue;
      const g = new T.BufferGeometry(),
        A = L.map(m => m.geometry),
        ix = [];
      let v = 0;
      for (const o of A) {
        const n = o.attributes.position.count,
          I = o.index;
        for (let i = 0; i < (I ? I.count : n); i++) ix.push((I ? I.getX(i) : i) + v);
        v += n;
      }
      for (const [nm, a] of Object.entries(A[0].attributes)) {
        const d = new a.array.constructor(v * a.itemSize);
        let o = 0;
        for (const q of A) {
          d.set(q.attributes[nm].array, o);
          o += q.attributes[nm].array.length;
        }
        g.setAttribute(nm, new T.BufferAttribute(d, a.itemSize, a.normalized));
      }
      g.setIndex(susunIndeks(T, ix, v));
      L[0].geometry = g;
      for (const m of L.slice(1)) {
        m.removeFromParent();
        semua.splice(semua.indexOf(m), 1);
      }
    }
  };
  // pasang() sekaligus; cicil() = langkah-langkahnya, supaya halaman bisa memberi jeda. Hasil akhirnya sama: pelepasnya
  const pasang = grup => {
    const G = cicil(grup);
    let q;
    do q = G.next();
    while (!q.done);
    return q.value;
  };
  function* cicil(grup) {
    const semua = [],
      n0 = [dorong.length, potong.length];
    grup.updateWorldMatrix(true, true);
    /* induk daerah yang baru dimuat belum tentu sudah di letaknya */ grup.traverse(o => {
      if (o.isMesh) semua.push(o);
    });
    if (irit) {
      lebur(semua);
      leburDiam(semua);
    }
    for (const m of semua) {
      const g = m.geometry,
        n = (g.index ? g.index.count : g.attributes.position.count) / 3,
        nm = m.name;
      if (m.isInstancedMesh) {
        if (nm === 'serasah' && irit) {
          ulang(m, []);
          dorong.at(-1).batas = 18;
          dorong.at(-1).buang = true;
          continue;
        } // dari 17 m daunnya sudah mengecil sampai hilang (nyata.js)
        if (PARKIR.test(nm) && n <= 200) {
          polos.add(m);
          m.visible = !tanpa;
        }
        if (/^ilalang$/.test(nm) && !g.attributes.aux) {
          if (!irit && !hp) {
            ulang(m, []);
            dorong.at(-1).liar = true;
          }
          continue;
        }
        if (nm === 'serasah') {
          lihat.push([m, hp ? 24 : 42]);
          continue;
        }
        if (g.attributes.aux) {
          if (n < 60) continue;
          pasangDaun(m.material);
          ulang(m, daun(g), { skala: true });
          dorong.at(-1).daun = true;
        } else if (/^mobil_(?!bayangan)/.test(nm)) {
          if (n > 200)
            ulang(
              m,
              irit
                ? [
                    ...MOBIL.map(([mulai, sel]) => ({ mulai: mulai * 0.55, g: rapatkan(T, g, sel) })),
                    { mulai: 85, g: rapatkan(T, g, 0.32) },
                  ]
                : MOBIL.map(([mulai, sel]) => ({ mulai, g: rapatkan(T, g, sel) })),
            );
          if (irit && n > 200)
            dorong.at(-1).penuh = true; /* bentuknya berat, jadi tiap mobil memakai tingkatnya sendiri */
        } else if (nm === 'skuter')
          ulang(
            m,
            n > 600
              ? [
                  { mulai: hp ? 9 : 16, g: rapatkan(T, g, 0.06) },
                  { mulai: hp ? 26 : 42, g: rapatkan(T, g, 0.15) },
                  { mulai: hp ? 70 : 110, g: rapatkan(T, g, 0.3) },
                  ...(irit ? [{ mulai: 115, g: rapatkan(T, g, 0.42) }] : []),
                ]
              : [
                  { mulai: 45, g: rapatkan(T, g, 0.15) },
                  { mulai: 120, g: rapatkan(T, g, 0.26) },
                ],
          );
        else if (nm === 'asrama' && irit) {
          // muka barat dan timurnya tidak pernah terlihat bersamaan dari tanah: yang membelakangi mata dilewati
          const P = g.attributes.position,
            I = g.index,
            D = [
              [0, 0, 0],
              [55, 0.45, 0.08],
              [105, 0.9, 0.15],
            ],
            di = (i, e) =>
              [0, 1, 2].every(k => {
                const v = I.getX(i + k),
                  x = P.getX(v) * e;
                return x > 7.3 && x < 8.7 && Math.abs(P.getZ(v)) < 21 && P.getY(v) < 12.4;
              }),
            semua = Array.from({ length: I.count / 3 }, (_, k) => k * 3),
            S = [-1, 1].map(e => semua.filter(i => !di(i, e)));
          ulang(m, [
            ...D.slice(1).map(([mulai, a, b]) => ({ mulai, g: bagi(T, g, tebal(g, a, b)) })),
            ...S.flatMap(p => D.map(([mulai, a, b]) => ({ mulai: 1e9, g: bagi(T, g, tebal(g, a, b, p)) }))),
          ]);
          dorong.at(-1).belah = D.length;
        } else if (irit && /^kota(dekat|jauh)$|^pohonjauh$/.test(nm)) gabung.push(m);
        else if (nm === 'asrama') {
          const { ix, banyak } = urutBesar(g);
          g.setIndex(ix);
          ulang(m, [
            { mulai: 70, g: bagi(T, g, ix, banyak(0.45)) },
            { mulai: 150, g: bagi(T, g, ix, banyak(1.1)) },
          ]);
        }
        if (PARKIR.test(nm) && dariNama.has(m)) dariNama.get(m).buang = true;
        continue;
      }
      if (irit && (nm === 'tikar' || nm === 'siluet')) {
        yield* pecah(
          m,
          nm === 'tikar' ? 40 : 480,
          nm === 'tikar'
            ? [
                [30, 0.4, 0.1],
                [80, 1e9, 0],
              ]
            : [[400, 4, 2]],
        );
        continue;
      }
      if (
        n < 1500 ||
        /^(lahan|lahandekat|lahanjauh|cakrawala|putih|kaca|pita|gelang|kisi|helaian|tikar|bendera)$/.test(nm)
      )
        continue;
      if (/^kecil/.test(nm)) {
        yield* pecah(
          m,
          irit ? 60 : 30,
          irit
            ? [
                [25, 0.06, 0.02],
                [50, 0.12, 0.05],
                [110, 0.4, 0.1],
              ]
            : [
                [60, 0.12],
                [140, 0.4],
              ],
        );
        continue;
      }
      yield* pecah(
        m,
        80,
        irit
          ? nm === 'kanstin'
            ? [
                [18, 0.1, 0.05],
                [60, 0.1, 0.1],
              ]
            : nm === 'lampu'
              ? [
                  [14, 0.1, 0],
                  [40, 0.2, 0],
                  [110, 0.5, 0],
                ]
              : [
                  [30, 0.15, 0.04],
                  [60, 0.25, 0.08],
                  [125, 0.6, 0.15],
                  [240, 1.2, 0.3],
                ]
          : nm === 'kanstin'
            ? []
            : nm === 'lampu'
              ? [
                  [60, 0.2],
                  [150, 0.5],
                ]
              : [
                  [70, 0.22],
                  [150, 0.6],
                ],
      );
    }
    if (imp) pasangImpor(dorong.slice(n0[0]));
    const a = dorong.slice(n0[0]),
      b = potong.slice(n0[1]);
    resetSlot();
    return () => {
      for (const [L, x] of [
        [dorong, a.filter(q => !q.pohon).flatMap(q => [q, ...(q.ganti || [])])],
        [potong, b],
      ])
        for (const q of x) {
          L.splice(L.indexOf(q), 1);
          batasnya.delete(q.g);
          q.L?.forEach(t => milik.delete(t.m));
          if (q.L) dariNama.delete(q.L[0].m);
        }
      for (const m of semua) polos.delete(m);
    };
  }

  const buatSlotUmum = asli => ({
      asli,
      k: null,
      p: new T.Vector3().setScalar(1e9),
      a: new T.Vector3(),
      pr: 0,
      E: new WeakMap(),
      dr: new WeakMap(),
      te: new WeakMap(),
      antre: [],
    }),
    CICIL = 4,
    LEBIH = 3.2,
    MIRING = 0.2,
    // bingkai per putaran; meter dan kemiringan yang dilebihkan di tepi pandangan; meter yang dilebihkan di jarak
    // ganti pohon, karena daftarnya baru disusun lagi sesudah kamera bergeser
    SUSUL = 1.3;
  const slotMata = buatSlotUmum(true),
    slotSek = buatSlotUmum(false);
  let slotAktif = null;
  const resetSlot = () => {
    slotMata.antre.length = slotSek.antre.length = 0;
    p0.setScalar(1e9);
    slotMata.p.setScalar(1e9);
    slotSek.p.setScalar(1e9);
  };
  pasang(akar);
  const S = irit && susunIrit();

  // ---------- tiap bingkai (slot terpisah untuk kamera utama vs cermin/air/kubus supaya tidak saling menimpa buffer GPU)
  const Fr = new T.Frustum(),
    M4 = new T.Matrix4(),
    arah = new T.Vector3();
  const salinAtribut = a => {
    if (!a) return a;
    const b = new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized);
    b.setUsage(T.DynamicDrawUsage);
    return b;
  };
  const keadaanUmum = (sl, e) => {
    let st = sl.E.get(e);
    if (!st) {
      st = { versi: 0, t: e.L.map(t => ({ n: 0, isi: sl.asli ? t.isi : t.isi.map(salinAtribut) })) };
      sl.E.set(e, st);
    }
    return st;
  };
  const tukarSlot = sl => {
    if (slotAktif === sl) return;
    slotAktif = sl;
    for (const e of dorong) {
      const st = keadaanUmum(sl, e);
      e.L.forEach((t, j) => {
        const q = st.t[j];
        t.m.instanceMatrix = q.isi[0];
        if (q.isi[1]) t.m.instanceColor = q.isi[1];
        e.sb.forEach(([nm], i) => t.m.geometry.setAttribute(nm, q.isi[i + 2]));
        t.m.count = q.n;
        t.m.visible = q.n > 0;
      });
    }
    for (const p of potong) {
      const c = sl.dr.get(p.g);
      if (c !== undefined) p.g.setDrawRange(0, c);
    }
    for (const [m] of tepi) {
      const v = sl.te.get(m);
      if (v !== undefined) m.visible = v;
    }
  };
  const tepi = lihat.map(([m, d]) => {
    m.computeBoundingSphere();
    return [m, d, m.boundingSphere.center.clone().applyMatrix4(m.matrixWorld), m.boundingSphere.radius];
  });
  const kirim = (t, isiArr, stT, n) => {
    stT.n = n;
    t.m.count = n;
    t.m.visible = n > 0;
    if (n)
      for (const a of isiArr)
        if (a) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, n * a.itemSize);
          a.needsUpdate = true;
        }
  };
  function ikut(k, kasar = 1) {
    if (S) return S.ikut(k, kasar); // kasar > 1 = pakai bentuk yang lebih ringan (pantulan air), 4 = cermin kecil di HP
    k.updateMatrixWorld();
    k.getWorldDirection(arah);
    const pr = k.projectionMatrix.elements[0] + k.projectionMatrix.elements[5],
      sl = kasar === 1 ? slotMata : slotSek;
    tukarSlot(sl);
    const geser2 = k.position.distanceToSquared(sl.p),
      putar = arah.dot(sl.a),
      sama = sl.k === k && Math.abs(pr - sl.pr) < 0.01,
      diam = sama && geser2 < 1 && putar > 0.9945;
    let mulaiLagi = false,
      daftar = sl.antre; // geser 1 m atau menoleh 6 derajat
    if (diam) {
      if (!daftar.length) {
        daftar = dorong.filter(e => keadaanUmum(sl, e).versi !== e.versi);
        if (!daftar.length) return;
      }
    } else if (!sl.asli || !sama || geser2 > 9 || putar < 0.981) {
      daftar = [...dorong];
      sl.antre.length = 0;
      mulaiLagi = true;
    } // kamera meloncat atau kamera pantulan: sekaligus
    else if (!daftar.length) {
      daftar = sl.antre = [...dorong];
      mulaiLagi = true;
    } // mata yang melaju: dicicil beberapa bingkai supaya kerjanya rata; tepi pandangannya dilebihkan (lebih)
    if (mulaiLagi) {
      sl.k = k;
      sl.p.copy(k.position);
      sl.a.copy(arah);
      sl.pr = pr;
      if (sl.asli) {
        p0.copy(k.position);
        a0.copy(arah);
      }
    }
    let jatah = daftar === sl.antre ? dorong.reduce((n, e) => n + e.n, 0) / CICIL : Infinity;
    Fr.setFromProjectionMatrix(M4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
    const B = Fr.planes,
      { x, y, z } = k.position,
      naik = imp ? imp.naik(y) : 1;
    while (daftar.length && jatah > 0) {
      const e = daftar.pop(),
        { n, pusat, L, dari, buang, daun } = e,
        st = keadaanUmum(sl, e);
      jatah -= n;
      st.versi = e.versi;
      if (buang && tanpa) {
        L.forEach((t, j) => kirim(t, st.t[j].isi, st.t[j], 0));
        continue;
      }
      const kali = daun ? kasar * jauhDaun.value : kasar,
        isi = L.map(() => 0);
      for (let i = 0; i < n; i++) {
        const X = pusat[i * 5],
          Y = pusat[i * 5 + 1],
          Z = pusat[i * 5 + 2],
          R = pusat[i * 5 + 3],
          d = Math.hypot(X - x, Y - y, Z - z),
          de = (d * kali) / pusat[i * 5 + 4],
          lebih = R + LEBIH + d * MIRING;
        let luar = d - R > k.far;
        /* kamera spion pandangannya pendek */ for (let j = 0; j < 4; j++)
          if (B[j].normal.x * X + B[j].normal.y * Y + B[j].normal.z * Z + B[j].constant < -lebih) {
            luar = true;
            break;
          }
        if (luar) continue;
        if (
          (e.dariJauh && d < R * e.dariJauh * naik * pusat[i * 5 + 4] - SUSUL) ||
          (e.sampai && d >= R * e.sampai * naik * pusat[i * 5 + 4] + SUSUL) ||
          (e.kaki && d > 40)
        )
          continue;
        let t = L.length - (L.dekat ? 2 : 1);
        if (L.dekat && de < L.dekat + R) t++;
        else while (t && de < L[t].mulai) t--;
        if (e.jenis) t = e.jenis[i] * 2 + (d > R * e.penuh[i] * naik * pusat[i * 5 + 4] + SUSUL ? 1 : 0);
        const q = isi[t]++,
          dst = st.t[t].isi;
        for (let c = 0; c < dari.length; c++) {
          const a = dst[c];
          if (!a) continue;
          const s = a.itemSize,
            A = a.array,
            S = dari[c];
          for (let w = 0, u = q * s, o = i * s; w < s; w++) A[u + w] = S[o + w];
        }
      }
      L.forEach((t, j) => kirim(t, st.t[j].isi, st.t[j], isi[j]));
    }
    if (!mulaiLagi) return;
    for (const { g, pusat, r: R, batas } of potong) {
      const d = (pusat.distanceTo(k.position) - R) * (kasar > 3 ? 2 : 1);
      let n = batas[0][1];
      for (const [b, m] of batas) if (d >= b) n = m;
      sl.dr.set(g, n);
      g.setDrawRange(0, n);
    }
    for (const [m, d, c, R] of tepi) {
      const v = !tanpa && c.distanceTo(k.position) - R < d;
      sl.te.set(m, v);
      m.visible = v;
    }
  }
  // bentuk baru untuk benda berulang yang sudah terpasang (mobil: bentuk lengkapnya datang belakangan)
  const ganti = (m, bentuk) => {
    const q = dariNama.get(m);
    if (!q) return;
    const baru = bentuk[0].attributes;
    q.sb.forEach(([nm], i) => {
      if (baru[nm]) q.dari[i + 2] = baru[nm].array.slice();
    });
    q.L.forEach((t, j) => {
      const g = bentuk[j];
      if (!g) return;
      q.sb.forEach(([nm], i) => g.setAttribute(nm, (slotAktif ? keadaanUmum(slotAktif, q).t[j].isi : t.isi)[i + 2]));
      t.m.geometry = g;
    });
    q.versi++;
    /* atribut yang terus diisi ikut(), bukan yang kebetulan menempel di bentuknya */ resetSlot();
  };
  // satu benda berulang dipindah (mobil parkir yang terdorong); false kalau bendanya tidak diatur di sini
  const v1 = new T.Vector3(),
    geser = (m, i, letak) => {
      const q = dariNama.get(m);
      if (!q) return false;
      letak.toArray(q.dari[0], i * 16);
      v1.setFromMatrixPosition(letak)
        .applyMatrix4(m.matrixWorld)
        .toArray(q.pusat, i * 5);
      q.pusat[i * 5 + 1] += 0.7;
      q.pusat[i * 5 + 3] = 3;
      q.versi++;
      resetSlot();
      return true;
    };

  const sederhana = ya => {
    if (tanpa === ya) return;
    tanpa = ya;
    jauhDaun.value = ya ? 1.7 : 1;
    for (const m of polos) m.visible = !ya;
    for (const e of dorong) if (e.buang || e.daun) e.versi++;
    resetSlot();
  };

  // ---------- irit: susunan yang dicicil
  function susunIrit() {
    const { geser: GESER, sudut: SUDUT, buah: BUAH, jauh: JAUHNYA } = irit,
      H = halang(akar, GESER * 1.35),
      Fr = new T.Frustum(),
      M4 = new T.Matrix4(),
      arah = new T.Vector3(),
      tegak = new T.Vector3(),
      kotak = new T.Box3(),
      siap = new WeakSet();
    /* lemah: daerah yang dibuang tidak ikut tertahan */ let slot = null,
      tadi = '',
      pr = 0;
    // kota dan pohon jauh: semua yang bentuk dan bahannya sama jadi satu gambar
    const satukan = () => {
      for (const m of akar.getObjectByName('daerah')?.children || []) if (/^siluet-/.test(m.name)) pasang(m);
      const K = new Map();
      for (const m of gabung) {
        const k = m.name[0] === 'k' ? m.geometry.uuid : kunciBentuk(m);
        (K.get(k) || K.set(k, []).get(k)).push(m);
      }
      gabung.length = 0;
      for (const L of K.values()) {
        const [q, induk] = jadiSatu(L, akar);
        ulang(q, []);
        dorong.at(-1).induk = induk;
      }
    };
    // jaring diam: yang tertutup gedung dipindah ke lapis yang tidak dilihat kamera mana pun; bayangannya tetap (bayang.js tidak melihat lapis)
    const diam = [];
    // isi jaring yang melebar dibungkus beberapa kotak kecil, jadi yang tersisa di balik gedung ikut ketahuan.
    // Dihitung satu jaring tiap bingkai
    let baru = true;
    const rapat = new WeakMap(),
      bungkus = m => {
        const g = m.geometry,
          ada = rapat.get(g);
        if (ada) return ada;
        const P = g.attributes.position,
          I = g.index,
          n = I ? I.count : P.count,
          K = new Map(),
          v = new T.Vector3(),
          W = m.matrixWorld;
        for (let i = 0; i < n; i += 3) {
          let q = null;
          for (let k = 0; k < 3; k++) {
            v.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(W);
            if (!k) {
              const c = Math.floor(v.x / 32) * 4096 + Math.floor(v.z / 32);
              q = K.get(c);
              if (!q) K.set(c, (q = [1e9, -1e9, -1e9, 1e9, -1e9, 1e9]));
            }
            if (v.x < q[0]) q[0] = v.x;
            if (v.x > q[1]) q[1] = v.x;
            if (v.y > q[2]) q[2] = v.y;
            if (v.z < q[3]) q[3] = v.z;
            if (v.z > q[4]) q[4] = v.z;
            if (v.y < q[5]) q[5] = v.y;
          }
        }
        const L = K.size > 40 ? [] : [...K.values()];
        rapat.set(g, L);
        return L;
      };
    const kumpulkan = () => {
      for (const { m, asal } of diam) m.layers.mask = asal;
      diam.length = 0;
      const punya = new Map(potong.map(p => [p.m, p]));
      akar.traverse(m => {
        if (
          !m.isMesh ||
          m.isInstancedMesh ||
          m.gabungan ||
          milik.has(m) ||
          (m.layers.mask !== 1 && !m.layers.isEnabled(31) && !siap.has(m))
        )
          return;
        siap.add(m);
        const asal = m.layers.mask;
        /* lapis 31 = petak yang digambar sekali jalan oleh gabung.js */ const g = m.geometry;
        g.boundingBox || g.computeBoundingBox();
        const b = kotak.copy(g.boundingBox).applyMatrix4(m.matrixWorld),
          p = punya.get(m);
        diam.push({
          m,
          asal,
          p,
          b: rapat.get(g)?.length ? rapat.get(g) : [[b.min.x, b.max.x, b.max.y, b.min.z, b.max.z, b.min.y]],
          pas: rapat.has(g),
          lebar: Math.max(b.max.x - b.min.x, b.max.z - b.min.z),
          tulisan: m.name === 'tulisan' ? new T.Vector3(0, 0, 1).transformDirection(m.matrixWorld) : null,
        });
      });
      for (const s of slots.values()) {
        s.lapis = new Uint8Array(diam.length).fill(1);
        s.no = 0;
      }
    };
    const basi = (q, k) =>
      Math.max(
        q.p.distanceTo(k.position) / GESER,
        q.a.distanceTo(arah) / SUDUT,
        q.b.distanceTo(tegak) / SUDUT,
        /* menunduk tegak lurus, putaran kamera cuma terbaca dari sisi atasnya */ Math.abs(q.pr - pr) / 0.08,
      );
    const tampak = g => {
      for (; g && g !== akar; g = g.parent) if (!g.visible) return false;
      return true;
    };
    // satu benda berulang: daftar buah tiap tingkat dibandingkan dengan yang sudah terpasang, dan yang dikirim mulai dari yang pertama berbeda
    function satu(e, st, k, kasar) {
      if (e.daun) kasar *= jauhDaun.value;
      if (e.buang && tanpa) {
        st.p.copy(k.position);
        st.a.copy(arah);
        st.b.copy(tegak);
        st.pr = pr;
        st.versi = e.versi;
        st.t.forEach((q, t) => {
          q.n = 0;
          e.L[t].m.count = 0;
          e.L[t].m.visible = false;
        });
        return;
      }
      const sedikit = e.n <= 12 && !e.belah && !e.penuh && e.L.length > 2;
      let paling = 1;
      if (sedikit) {
        let d = 1e9;
        for (let i = 0, o = 0; i < e.n; i++, o += 5) {
          const u =
            (Math.hypot(e.pusat[o] - k.position.x, e.pusat[o + 1] - k.position.y, e.pusat[o + 2] - k.position.z) *
              kasar) /
            e.pusat[o + 4];
          if (u >= e.L[1].mulai && u < d) d = u;
        }
        paling = e.L.length - 1;
        while (paling > 1 && d < e.L[paling].mulai) paling--;
      } // jenis yang buahnya sedikit: paling banyak dua gambar
      const { n, pusat, L, dari, induk, belah } = e,
        ujung = e.batas ? e.batas + GESER * 1.35 : JAUHNYA,
        jauhK = k.far + GESER * 1.35,
        /* kamera spion pandangannya pendek */ { x: ox, z: oz } = akar.position,
        B = Fr.planes,
        { x, y, z } = k.position,
        s = st.t,
        mulai = s.map(() => -1),
        isi = s.map(() => 0),
        paksa = st.versi !== e.versi;
      st.p.copy(k.position);
      st.a.copy(arah);
      st.b.copy(tegak);
      st.pr = pr;
      st.versi = e.versi;
      let lihat = null,
        ya = true;
      for (let i = 0, o = 0; i < n; i++, o += 5) {
        if (induk && induk[i] !== lihat) {
          lihat = induk[i];
          ya = tampak(lihat);
        }
        if (!ya) continue;
        const X = pusat[o],
          Y = pusat[o + 1],
          Z = pusat[o + 2],
          R = pusat[o + 3],
          d = Math.hypot(X - x, Y - y, Z - z),
          lebih = R + GESER * 1.35 + d * SUDUT * 1.25;
        if (d > ujung || d - R > jauhK) continue;
        let luar = false;
        for (let j = 0; j < 4 && !luar; j++) {
          const q = B[j];
          luar = q.normal.x * X + q.normal.y * Y + q.normal.z * Z + q.constant < -lebih;
        }
        if (luar || (d > 20 && H.tutup(X - R, X + R, Y + R, Z - R, Z + R))) continue;
        const de = (d * kasar) / pusat[o + 4];
        let t = L.length - 1;
        while (t && de < L[t].mulai) t--;
        if (sedikit && t) t = paling;
        if (belah && y < 11) {
          const M = dari[0],
            a = i * 16,
            dx = x - M[a + 12] - ox,
            dz = z - M[a + 14] - oz,
            lx = dx * M[a] + dz * M[a + 2],
            lz = Math.abs(dx * M[a + 8] + dz * M[a + 10]);
          if (Math.abs(lx) > 10 && lz < 19 + 3 * Math.abs(lx)) t += lx > 0 ? belah : belah * 2;
        }
        const u = isi[t]++,
          q = s[t];
        if (paksa || q.no[u] !== i) {
          q.no[u] = i;
          if (mulai[t] < 0) mulai[t] = u;
        }
        if (mulai[t] >= 0)
          for (let c = 0; c < dari.length; c++) {
            const a = q.isi[c];
            if (!a) continue;
            const w = a.itemSize,
              A = a.array,
              S = dari[c];
            for (let v = 0, g = u * w, r = i * w; v < w; v++) A[g + v] = S[r + v];
          }
      }
      s.forEach((q, t) => {
        q.n = isi[t];
        L[t].m.count = isi[t];
        L[t].m.visible = isi[t] > 0;
        if (mulai[t] >= 0 && mulai[t] < isi[t])
          for (const a of q.isi)
            if (a) {
              let a0 = mulai[t] * a.itemSize,
                a1 = isi[t] * a.itemSize;
              for (const r of a.updateRanges) {
                a0 = Math.min(a0, r.start);
                a1 = Math.max(a1, r.start + r.count);
              }
              a.clearUpdateRanges();
              a.addUpdateRange(a0, a1 - a0);
              a.needsUpdate = true;
            }
      });
    }
    const tampakKotak = (q, k) => {
      const { x, z } = k.position,
        d = Math.hypot(Math.max(q[0] - x, 0, x - q[1]), Math.max(q[3] - z, 0, z - q[4])),
        lebih = GESER * 1.35 + (d + Math.hypot(q[1] - q[0], q[4] - q[3])) * SUDUT * 1.25;
      if (d > k.far + GESER * 1.35) return false;
      for (let j = 0; j < 4; j++) {
        const { normal: n, constant: c } = Fr.planes[j];
        if (n.x * (n.x > 0 ? q[1] : q[0]) + n.y * (n.y > 0 ? q[2] : q[5]) + n.z * (n.z > 0 ? q[4] : q[3]) + c < -lebih)
          return false;
      }
      return true;
    };
    const diamnya = (k, sl, dariNo, banyak) => {
      const mata = sl.asli;
      let n0 = 1;
      for (let i = dariNo; i < Math.min(diam.length, dariNo + banyak); i++) {
        const { m, asal, p, b, tulisan } = diam[i];
        if (n0 && !diam[i].pas && diam[i].lebar > 40) {
          n0--;
          const q = bungkus(m);
          diam[i].pas = true;
          if (q.length) {
            diam[i].b = q;
            continue;
          }
        }
        const { x, y, z } = k.position;
        let tutup = true;
        for (const q of b)
          if (tampakKotak(q, k) && !H.tutup(q[0], q[1], q[2], q[3], q[4])) {
            tutup = false;
            break;
          }
        if (!tutup && tulisan) {
          const q = b[0];
          tutup =
            Math.hypot(q[0] - x, q[3] - z) > 170 ||
            (x - (q[0] + q[1]) / 2) * tulisan.x + (z - (q[3] + q[4]) / 2) * tulisan.z < -3;
        }
        sl.lapis[i] = tutup ? 0 : 1;
        m.layers.mask = tutup ? 0 : asal;
        if (p && mata) {
          const d = p.pusat.distanceTo(k.position) - p.r;
          let n = p.batas[0][1];
          for (const [q, v] of p.batas) if (d >= q) n = v;
          p.g.setDrawRange(0, n);
        }
      }
      if (!dariNo && mata) for (const [m, d, c, R] of tepi) m.visible = !tanpa && c.distanceTo(k.position) - R < d;
    };
    // tiap kamera yang tetap (mata, dua spion truk) punya susunannya sendiri, jadi bergantian kamera tidak menyusun semuanya dari awal
    const slots = new Map(),
      buatSlot = asli => ({
        E: new WeakMap(),
        asli,
        lapis: new Uint8Array(diam.length).fill(1),
        no: 0,
        d: { p: new T.Vector3(1e9), a: new T.Vector3(), b: new T.Vector3(), pr: 0 },
        p: new T.Vector3(1e9),
        a: new T.Vector3(),
        b: new T.Vector3(),
      });
    const keadaan = (sl, e) => {
      let st = sl.E.get(e);
      if (st) return st;
      const salin = a => {
        if (!a) return a;
        const b = new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized);
        b.setUsage(T.DynamicDrawUsage);
        return b;
      };
      st = {
        p: new T.Vector3(1e9),
        a: new T.Vector3(),
        b: new T.Vector3(),
        pr: 0,
        versi: 0,
        t: e.L.map(t => ({ no: new Int32Array(e.n).fill(-1), n: 0, isi: sl.asli ? t.isi : t.isi.map(salin) })),
      };
      sl.E.set(e, st);
      return st;
    };
    const tukar = sl => {
      if (slot === sl) return;
      slot = sl;
      for (const e of dorong) {
        const st = keadaan(sl, e);
        e.L.forEach((t, j) => {
          const q = st.t[j];
          t.m.instanceMatrix = q.isi[0];
          if (q.isi[1]) t.m.instanceColor = q.isi[1];
          e.sb.forEach(([nm], i) => t.m.geometry.setAttribute(nm, q.isi[i + 2]));
          t.m.count = q.n;
          t.m.visible = q.n > 0;
        });
      }
      diam.forEach((q, i) => {
        q.m.layers.mask = sl.lapis[i] ? q.asal : 0;
      });
    };
    function ikut(k, kasar) {
      if (baru) {
        satukan();
        baru = false;
      }
      k.updateMatrixWorld();
      k.getWorldDirection(arah);
      tegak.setFromMatrixColumn(k.matrixWorld, 1);
      pr = k.projectionMatrix.elements[0] + k.projectionMatrix.elements[5];
      const lain = kasar === 3,
        jenis = kasar === 1 ? 'mata' : lain ? 'lain' : k.uuid;
      let sl = slots.get(jenis);
      if (!sl) slots.set(jenis, (sl = buatSlot(kasar === 1)));
      tukar(sl);
      let t = dorong.length + '/' + potong.length;
      for (const g of akar.children) t += '/' + g.children.length;
      for (const e of dorong) if (e.induk) for (const g of (e.kel ||= [...new Set(e.induk)])) t += tampak(g) ? 1 : 0;
      if (t !== tadi) {
        tadi = t;
        kumpulkan();
        for (const e of dorong) if (e.induk) for (const s of slots.values()) s.E.get(e)?.p.setScalar(1e9);
      }
      const loncat =
        lain || sl.p.distanceToSquared(k.position) > 6 || sl.a.distanceTo(arah) > 0.16 || sl.b.distanceTo(tegak) > 0.16;
      sl.p.copy(k.position);
      sl.a.copy(arah);
      sl.b.copy(tegak);
      let jatah = loncat ? 1e9 : BUAH;
      const antre = [];
      for (const e of dorong) {
        const st = keadaan(sl, e),
          b = loncat || st.versi !== e.versi ? 9 : basi(st, k);
        if (b > 0.45) antre.push([b, e, st]);
      }
      if (loncat || (sl.no >= diam.length && basi(sl.d, k) > 0.5)) {
        sl.d.p.copy(k.position);
        sl.d.a.copy(arah);
        sl.d.b.copy(tegak);
        sl.d.pr = pr;
        sl.no = 0;
      }
      if (!antre.length && sl.no >= diam.length) return;
      antre.sort((a, b) => b[0] - a[0]);
      Fr.setFromProjectionMatrix(M4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
      H.mulai(k.position.x, k.position.y, k.position.z);
      for (const [b, e, st] of antre) {
        if (b < 0.92 && jatah <= 0) break;
        satu(e, st, k, kasar);
        jatah -= e.batas ? e.n / 6 : e.n;
      }
      if (sl.no < diam.length) {
        const n = loncat ? 1e9 : 60;
        diamnya(k, sl, sl.no, n);
        sl.no += n;
      }
    }
    return { ikut };
  }
  return {
    ikut,
    impostor,
    pasang,
    cicil,
    ganti,
    geser,
    sederhana,
    penuh,
    get tanpa() {
      return tanpa;
    },
    berulang: dorong,
    milik,
    batas: batasnya,
    info: () => ({ berulang: dorong.length, potongan: potong.length }),
  };
}
