// Daun pohon menurut jarak: kartunya diurutkan menurut hilangnya, tingkat ringannya diturunkan, dan shadernya
// mengecilkan kartu sedikit demi sedikit. daun(g) memberi daftar tingkat, pasangDaun(bahan) memasang shadernya.
import { acak, bagi, susunIndeks, sisi } from './rapat.js';

export function daunJarak(bekal) {
  const { T, irit, hp, penuh, sisa, diUjung, LAMBAT, D0, jauhDaun, pangkat } = bekal;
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
  // kartu daunnya diurutkan menurut hilangnya, dan batang dan cabang (jaring melingkar buatan benda/tanaman/, r titik tiap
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

  return { pasangDaun, daun };
}
