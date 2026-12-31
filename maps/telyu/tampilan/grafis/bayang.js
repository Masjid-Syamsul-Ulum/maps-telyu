// Bayangan matahari yang ikut kamera, dalam beberapa tingkat luas: yang dekat tajam, yang jauh mencakup seluruh kampus.
//   const B = bayang(T, { renderer, akar, arah, tingkat });
//   B.pasang(adegan, warna, terang);  B.ikut(kamera, J)   tiap bingkai, sebelum menggambar
//   B.segarkan()                                          sesudah benda diam berubah; B.goyang() kalau cuma benda kecil di dekat kamera
//   const lepas = B.tambah(grup)                          benda diam di luar akar yang juga menjatuhkan bayangan
// Peta digambar ulang hanya saat kamera bergeser cukup jauh. Yang baru dicicil di peta cadangan selama beberapa bingkai, lalu ditukar,
// jadi kamera yang melaju tidak tersendat. Kamera yang meloncat jauh langsung mendapat peta lengkap.
// Tiap benda punya wakil di adegan bayangan, jadi susunan untuk mata pemain (tampilan/jarak/) tidak terganggu.
// hemat = { cicil, banyak, kali } (HP lemah, dari mutu.js): tiap tingkat dicicil di peta cadangannya sendiri dengan
// jatah kecil, yang dekat didahulukan,
// dan tidak ada yang dipaksa selesai dalam satu bingkai kecuali kameranya benar-benar pindah tempat.
// Lampu kedua dan seterusnya cuma pembawa peta bayangan; cahayanya dihitung sekali (lihat LAMPU di inti.js).
import { tinggiLereng } from '../../perkakas/lereng.js';
const SISA = `if(gugus.w!=1.&&gfSisa<1.){
    float jr=gugus.w-2.*step(1.5,gugus.w);
    transformed=gugus.xyz+(transformed-gugus.xyz)*(1.-smoothstep(gfSisa*.996,gfSisa*1.2,jr))*min(pow(gfSisa,-.44),3.4);
  }
#include <project_vertex>`;
const CICIL = 65e3,
  BANYAK = 40,
  KALI = 18; // segitiga dan panggilan gambar per bingkai; satu peta paling lama KALI bingkai
export function bayang(T, { renderer: r, akar, arah, tingkat, hemat = null }) {
  const kosong = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
    D = new T.Vector3(...arah).normalize(),
    kiri = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), D).normalize(),
    atas = new T.Vector3().crossVectors(D, kiri),
    TINGGI = 340;
  const bahan = new Map(),
    pusat = new T.Vector3(),
    pandang = new T.Vector3(),
    sisa = { value: 1 };
  // bahan kedalaman: hanya bentuk dan lubang daunnya
  const dalam = m => {
    if (m.userData.bahanBayang) return m.userData.bahanBayang;
    /* pohon impostor (impostor.js) punya kedalaman sendiri */ const k =
      (m.userData.bayang ||= `${m.side === T.DoubleSide ? 2 : 0}|${m.alphaTest > 0 && m.map ? m.map.uuid : ''}|${m.name === 'daun' ? 1 : 0}`);
    let b = bahan.get(k);
    if (b) return b;
    b = new T.MeshBasicMaterial({
      side: T.DoubleSide,
      fog: false,
      toneMapped: false,
      colorWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: 1.6,
      polygonOffsetUnits: 2,
    });
    if (m.alphaTest > 0 && m.map) {
      b.map = m.map;
      b.alphaTest = m.alphaTest * 0.9;
    }
    if (m.name === 'daun' && !hemat) {
      // kedalaman memakai shader titik bahan aslinya, jadi bayangan di tanah sama bentuknya dengan tajuk yang dilekuk (atribut lob, tampilan/daun-foto.js)
      b.onBeforeCompile = (s, g) => {
        const f = s.fragmentShader,
          P = T.ShaderLib.physical;
        s.vertexShader = P.vertexShader;
        s.fragmentShader = P.fragmentShader;
        m.onBeforeCompile.call(m, s, g);
        s.fragmentShader = f;
        s.uniforms.jam = { value: 0 };
        s.uniforms.gfSisa = sisa;
        const v = s.vertexShader.replace(
          /#ifdef USE_INSTANCING\s+if\(gugus\.w[^\n]*\n#endif\s+(?=#include <project_vertex>)/,
          '',
        ); // pengurangan daun menurut jarak kamera (tampilan/jarak/) diganti sisa per tingkat
        s.vertexShader =
          (/attribute vec4 gugus/.test(v) ? '' : 'attribute vec4 gugus;') +
          'uniform float gfSisa;\n' +
          v.replace('#include <project_vertex>', SISA);
      };
      b.customProgramCacheKey = () => 'gfbayangdaun2' + m.customProgramCacheKey();
    } else if (m.name === 'daun') {
      b.onBeforeCompile = s => {
        s.uniforms.gfSisa = sisa;
        s.vertexShader =
          'attribute vec4 gugus;uniform float gfSisa;\n' + s.vertexShader.replace('#include <project_vertex>', SISA);
      };
      b.customProgramCacheKey = () => 'gfbayangdaun';
    }
    bahan.set(k, b);
    return b;
  };
  const peta = ukuran => {
    const dt = new T.DepthTexture(ukuran, ukuran, T.UnsignedIntType);
    dt.compareFunction = T.LessEqualCompare;
    dt.minFilter = dt.magFilter = T.LinearFilter;
    return new T.WebGLRenderTarget(ukuran, ukuran, {
      format: T.RedFormat,
      type: T.UnsignedByteType,
      depthTexture: dt,
      generateMipmaps: false,
    });
  };
  const cadangan = new Map(tingkat.map(t => [t.ukuran, null])); // satu peta cadangan per ukuran, dipakai bergantian
  const L = tingkat.map(({ jari, ukuran, geser, rinci, maju = 0.55 }, i) => {
    const lampu = new T.DirectionalLight(0xffffff, 0);
    lampu.castShadow = true;
    lampu.position.copy(D);
    lampu.name = 'surya' + i;
    const rt = peta(ukuran),
      k = new T.OrthographicCamera(-jari, jari, jari, -jari, 1, TINGGI * 2),
      s = lampu.shadow;
    s.autoUpdate = false;
    s.needsUpdate = false;
    s.map = { texture: rt.depthTexture, dispose() {} };
    s.mapSize.set(ukuran, ukuran);
    s.radius = Math.min(2.2, Math.max(1, (0.046 * ukuran) / (jari * 2)));
    /* tepi bayangan melembut karena udaranya berkabut */ s.normalBias =
      ((jari * 2) / ukuran) * 1.1 * s.radius ** 0.6 + 0.006;
    s.bias = 0;
    s.intensity = 0.5 / jari;
    /* titipan untuk inti.js: lebar peta per meter */ s.matrix = new T.Matrix4().makeScale(0, 0, 0);
    return {
      lampu,
      rt,
      k,
      s,
      jari,
      ukuran,
      geser,
      rinci,
      maju,
      kerja: null,
      p: new T.Vector3(1e9, 0, 0),
      kotor: true,
      siap: false,
    };
  });

  // ---------- wakil tiap benda yang menjatuhkan bayangan
  const adegan = new T.Scene(),
    lain = new Set(),
    lalu = new T.Vector3(1e9, 0, 0),
    st = { panggil: 0, segitiga: 0, peta: 0 };
  adegan.matrixWorldAutoUpdate = false;
  let diam = new Map(),
    ulang = new Map(),
    daftarLama = true,
    Jkini = null,
    kerja = null,
    giliran = 0;
  const tampak = o => {
      for (; o; o = o.parent) if (!o.visible) return false;
      return true;
    },
    satu = m => (Array.isArray(m) ? m[0] : m);
  const siapkan = q => {
    q.matrixAutoUpdate = q.matrixWorldAutoUpdate = q.frustumCulled = q.visible = false;
    adegan.add(q);
    return q;
  };
  function kumpulkan(J) {
    const d0 = diam,
      u0 = ulang;
    diam = new Map();
    ulang = new Map();
    daftarLama = false;
    Jkini = J;
    kerja = null;
    if (hemat)
      for (const t of L)
        if (t.kerja) {
          t.kerja = null;
          t.kotor = true;
        }
    const milik = J?.milik || new Set();
    for (const g of [akar, ...lain]) {
      if (!tampak(g)) continue;
      g.updateMatrixWorld();
      g.traverseVisible(m => {
        if (!m.isMesh || !m.castShadow || milik.has(m) || diam.has(m) || satu(m.material).transparent) return;
        let q = d0.get(m);
        if (!q) {
          q = siapkan(
            m.isInstancedMesh
              ? new T.InstancedMesh(m.geometry, dalam(satu(m.material)), 0)
              : new T.Mesh(m.geometry, dalam(satu(m.material))),
          );
          q.matrixWorld = m.matrixWorld;
        }
        diam.set(m, q);
      });
    }
    for (const e of J?.berulang || []) {
      const m = e.L[0].m;
      if ((e.buang && J.tanpa) || !m.castShadow || !m.parent || !tampak(m.parent) || satu(m.material).transparent)
        continue;
      let q = u0.get(e);
      if (!q) {
        q = siapkan(new T.InstancedMesh(m.geometry, dalam(satu(m.material)), e.n));
        q.instanceMatrix.setUsage(T.DynamicDrawUsage);
        q.matrixWorld = m.matrixWorld;
      }
      ulang.set(e, q);
    }
    for (const [m, q] of d0) if (!diam.has(m)) q.removeFromParent();
    for (const [e, q] of u0)
      if (!ulang.has(e)) {
        q.removeFromParent();
        q.dispose();
      }
  }
  const tegak = new WeakMap(),
    tinggi = g => {
      const P = g.attributes.position;
      let h = tegak.get(P) ?? P.tegak;
      /* tanah miring: tinggi bendanya sendiri, dihitung lereng-gambar.js sebelum dinaikkan */ if (h === undefined) {
        let a = 1e9,
          b = -1e9;
        for (let i = 0; i < P.count; i++) {
          const y = P.getY(i);
          if (y < a) a = y;
          if (y > b) b = y;
        }
        tegak.set(P, (h = b - a));
      }
      return h;
    }; // potongan satu jaring memakai titik yang sama, jadi cukup dihitung sekali
  const banyak = g => Math.min(g.drawRange.count, g.index ? g.index.count : g.attributes.position.count) / 3,
    Fr = new T.Frustum(),
    M4 = new T.Matrix4(),
    bola = new T.Sphere();
  // menyiapkan satu peta: letak kamera matahari dan daftar benda di dalam kotaknya
  function mulai(t, J, x, z) {
    const px = (t.jari * 2) / t.ukuran;
    pusat.set(x, 6 + tinggiLereng(x - akar.position.x, z - akar.position.z), z);
    t.p.copy(pusat);
    t.kotor = false;
    const a = Math.round(pusat.dot(kiri) / px) * px,
      b = Math.round(pusat.dot(atas) / px) * px,
      c = pusat.dot(D); // dikunci ke kisi supaya tepinya tidak merayap
    t.k.position
      .copy(D)
      .multiplyScalar(c + TINGGI)
      .addScaledVector(kiri, a)
      .addScaledVector(atas, b);
    t.k.up.copy(atas);
    t.k.lookAt(pandang.copy(t.k.position).sub(D));
    t.k.updateMatrixWorld();
    t.k.updateProjectionMatrix();
    Fr.setFromProjectionMatrix(M4.multiplyMatrices(t.k.projectionMatrix, t.k.matrixWorldInverse));
    const B = Fr.planes.slice(0, 4).map(p => p.clone()),
      antre = [];
    let jumlah = 0;
    for (const g of lain) g.updateMatrixWorld();
    for (const [m, q] of diam) {
      const g = m.geometry;
      q.geometry = g;
      if (m.isInstancedMesh) {
        q.instanceMatrix = m.instanceMatrix;
        q.count = m.count;
        m.boundingSphere || m.computeBoundingSphere();
        bola.copy(m.boundingSphere);
      } else {
        g.boundingSphere || g.computeBoundingSphere();
        bola.copy(g.boundingSphere);
      }
      bola.applyMatrix4(m.matrixWorld);
      if (B.some(p => p.distanceToPoint(bola.center) < -bola.radius)) continue;
      const n = J?.batas.get(g);
      if (n && !n[Math.min(t.rinci, n.length - 1)][1]) continue;
      const s = (n ? n[Math.min(t.rinci, n.length - 1)][1] / 3 : banyak(g)) * (m.isInstancedMesh ? m.count : 1);
      jumlah += s;
      // lebih rendah dari satu titik peta: bayangannya tidak kelihatan
      if (tinggi(g) * m.matrixWorld.getMaxScaleOnAxis() < px * (hemat ? 0.8 : 0.75)) continue;
      if (hemat && !m.isInstancedMesh && s > hemat.cicil) {
        const o = g.drawRange.start,
          u = o + s * 3,
          l = Math.ceil(hemat.cicil / 3) * 9;
        for (let w = o; w < u; w += l) antre.push({ q, s: Math.min(l, u - w) / 3, n: Math.min(l, u - w), o: w });
        continue;
      } // jaring yang besar digambar sepotong-sepotong
      antre.push({ q, s, n: n ? n[Math.min(t.rinci, n.length - 1)][1] : null });
    }
    for (const [e, q] of ulang) antre.push({ q, e, i: 0 });
    t.kerja = kerja = {
      t,
      B,
      antre,
      i: 0,
      jumlah,
      cicil: 0,
      sisa: J ? Math.min(J.penuh, [1, 0.42, 0.17, 0.056][t.rinci] ?? 1) : 1,
    };
  }
  // benda berulang: hanya buah yang bayangannya bisa masuk kotak, paling banyak sejatah segitiga; sisanya di bingkai berikut
  function isi(b, { t, B }, jatah) {
    const { q, e } = b,
      {
        n,
        pusat: P,
        L: Q,
        dari: [S],
      } = e,
      A = q.instanceMatrix.array;
    q.geometry = Q[Math.min(t.rinci, Q.length - 1)].m.geometry;
    const g = banyak(q.geometry);
    let k = 0,
      i = b.i;
    for (; i < n && (!k || (k + 1) * g <= jatah); i++) {
      const X = P[i * 5],
        Y = P[i * 5 + 1],
        Z = P[i * 5 + 2],
        R = P[i * 5 + 3];
      let luar = false;
      for (let j = 0; j < 4; j++) {
        const p = B[j];
        if (p.normal.x * X + p.normal.y * Y + p.normal.z * Z + p.constant < -R) {
          luar = true;
          break;
        }
      }
      if (luar) continue;
      for (let w = 0, u = k * 16, o = i * 16; w < 16; w++) A[u + w] = S[o + w];
      k++;
    }
    b.i = i;
    q.count = k;
    if (k) {
      q.instanceMatrix.clearUpdateRanges();
      q.instanceMatrix.addUpdateRange(0, k * 16);
      q.instanceMatrix.needsUpdate = true;
    }
    return k * g;
  }
  function cicil(jatah) {
    const K = kerja,
      { t, antre } = K,
      kunci = hemat ? t : t.ukuran,
      cad = cadangan.get(kunci) || cadangan.set(kunci, peta(t.ukuran)).get(kunci),
      paling = hemat ? Math.max(hemat.banyak, Math.ceil(antre.length / hemat.kali)) : BANYAK,
      pakai = [];
    let n = 0;
    while (K.i < antre.length && n < jatah && (pakai.length < paling || jatah === Infinity)) {
      const a = antre[K.i];
      if (a.o !== undefined && pakai.length && (jatah === Infinity ? pakai.at(-1).q === a.q : n + a.s > jatah)) break;
      const s = a.e ? isi(a, K, jatah - n) : a.s,
        putus = a.e && a.i < a.e.n;
      if (!putus) K.i++;
      if (!s) continue;
      n += s;
      a.q.visible = true;
      if (a.n !== null && !a.e) {
        a.lama = a.q.geometry.drawRange.count;
        a.awal = a.q.geometry.drawRange.start;
        a.q.geometry.setDrawRange(a.o ?? 0, a.n);
      }
      pakai.push(a);
      if (putus) break;
    }
    const rt0 = r.getRenderTarget(),
      ac = r.autoClear;
    sisa.value = K.sisa;
    r.autoClear = false;
    r.setRenderTarget(cad);
    if (!K.cicil++) r.clear(true, true, false);
    if (pakai.length) {
      r.render(adegan, t.k);
      st.panggil += r.info.render.calls;
    }
    st.segitiga += n;
    r.setRenderTarget(rt0);
    r.autoClear = ac;
    for (const a of pakai) {
      a.q.visible = false;
      if (a.lama !== undefined) a.q.geometry.setDrawRange(a.awal, a.lama);
    }
    if (K.i < antre.length) return;
    cadangan.set(kunci, t.rt);
    t.rt = cad;
    t.s.map.texture = cad.depthTexture;
    t.s.matrix.copy(kosong).multiply(t.k.projectionMatrix).multiply(t.k.matrixWorldInverse);
    t.siap = true;
    t.kerja = kerja = null;
    st.peta++;
  }
  return {
    lampu: L.map(t => t.lampu),
    dalam,
    biaya: () => ({ ...st }),
    pasang(adegan, warna, terang) {
      r.shadowMap.enabled = true;
      r.shadowMap.autoUpdate = false;
      L[0].lampu.color.set(warna);
      L[0].lampu.intensity = terang;
      for (const t of L) adegan.add(t.lampu, t.lampu.target);
    },
    segarkan() {
      daftarLama = true;
      for (const t of L) t.kotor = true;
    },
    goyang() {
      for (const t of L.slice(0, hemat ? 1 : 2)) t.kotor = true;
    },
    tambah(g) {
      lain.add(g);
      this.segarkan();
      return () => {
        lain.delete(g);
        this.segarkan();
      };
    },
    lupakan() {
      daftarLama = true;
    }, // daftar benda disusun lagi tanpa menggambar ulang petanya
    ikut(kam, J) {
      st.panggil = st.segitiga = 0;
      if (daftarLama || J !== Jkini) kumpulkan(J);
      kam.getWorldDirection(pandang);
      const h = Math.hypot(pandang.x, pandang.z) || 1,
        ax = pandang.x / h,
        az = pandang.z / h,
        loncat = lalu.distanceTo(kam.position) > 6;
      lalu.copy(kam.position);
      let pilih = null,
        k = 1;
      for (const t of L) {
        const maju = t.jari * t.maju * Math.min(1, h * 1.2);
        t.x = kam.position.x + ax * maju;
        t.z = kam.position.z + az * maju;
        const d = Math.hypot(t.x - t.p.x, t.z - t.p.z),
          u = d / t.geser;
        if (hemat) {
          if (!t.siap || (loncat && d > t.jari * 0.6)) {
            mulai(t, J, t.x, t.z);
            do cicil(Infinity);
            while (t.kerja);
          } else if (!t.kerja && (u >= 1 || t.kotor)) mulai(t, J, t.x, t.z);
          continue;
        }
        if (!t.siap || (loncat && u >= 1)) {
          mulai(t, J, t.x, t.z);
          cicil(Infinity);
        } else if (kerja?.t === t) {
          if (d > t.jari * 0.52) cicil(Infinity);
        } else if (Math.max(u, t.kotor ? 1.2 : 0) >= k) {
          k = Math.max(u, 1.2);
          pilih = t;
        }
      }
      if (hemat) {
        const K = L.filter(t => t.kerja);
        if (K.length) {
          kerja = K[K.length > 1 && ++giliran % 4 === 0 ? 1 : 0].kerja;
          cicil(Math.max(hemat.cicil, kerja.jumlah / hemat.kali));
        }
        return st.segitiga > 0;
      }
      if (!kerja && pilih) mulai(pilih, J, pilih.x, pilih.z);
      if (kerja) cicil(Math.max(CICIL, kerja.jumlah / KALI));
      return st.segitiga > 0;
    },
    buang() {
      for (const t of L) {
        t.lampu.removeFromParent();
        t.lampu.target.removeFromParent();
      }
      for (const rt of [...L.map(t => t.rt), ...cadangan.values()]) {
        rt?.depthTexture.dispose();
        rt?.dispose();
      }
      for (const b of bahan.values()) b.dispose();
      bahan.clear();
      for (const q of ulang.values()) q.dispose();
    },
  };
}
