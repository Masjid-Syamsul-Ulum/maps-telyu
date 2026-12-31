// Pemanasan: shader disusun, tekstur dan bentuk diunggah SEBELUM bendanya tampak, jadi tidak ada yang jatuh mendadak waktu menyetir.
//   const P = panas(T, { renderer, scene, L });   // L = hasil cahaya()
//   await P.siapkan(objek, jeda);                 // objek boleh sedang disembunyikan; jeda() = napas di antara potongan, lihat cicil()
//   const C = cicil();  await C.jeda();           // berhenti hanya kalau jatah waktunya habis; C.buru(+1) selagi
//     layar muat menutup, C.buru(-1) sesudahnya
// Shader disusun bersamaan di latar (KHR_parallel_shader_compile), ditunggu tanpa membekukan halaman, lalu tiap benda digambar
// tiga titik ke kanvas 4 x 4 lewat lapis kamera 30 (31 milik tampilan/gabung.js: petak yang sudah tampil tidak ikut digambar
// lagi). Itu yang benar-benar menyelesaikan kerja susulan di kartu grafis HP.
const LAPIS = 30,
  POTONG = 4,
  POTONG_MUAT = 45,
  KB = 350e3,
  KB_MUAT = 12e6,
  GAMBAR = ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'emissiveMap'];

// C.pakai() = { ms, kb } kerja memuat daerah sejak dipanggil terakhir, C.tahap(teks) = sedang apa, C.saat = fungsi yang
// dikabari tahapnya. Untuk perekam di halaman pemakai (map.muatan)
export function cicil() {
  let aktif = false,
    ms = 0,
    kb = 0,
    tahap = null,
    saat = null;
  const tutup = () => {
    if (aktif) {
      ms += performance.now() - sejak;
      aktif = false;
    }
  };
  let sejak = performance.now(),
    buru = 0,
    jatah = POTONG,
    // di perangkat yang satu bingkainya lama, 4 ms cuma beberapa persen waktu dan daerahnya telat jadi: jatahnya 14%
    // dari panjang bingkai, paling banyak 11 ms
    layar = 0;
  const tunggu = () =>
    new Promise(f => {
      const maju = () => {
          clearTimeout(t);
          sejak = performance.now();
          aktif = true;
          const d = sejak - layar;
          layar = sejak;
          if (d < 400) jatah += (Math.min(11, Math.max(POTONG, d * 0.14)) - jatah) * 0.2;
          f();
        },
        t = setTimeout(maju, buru ? 0 : 150);
      tutup();
      if (!buru) requestAnimationFrame(maju);
    });
  return {
    jeda: () => (performance.now() - sejak < (buru ? POTONG_MUAT : jatah) ? undefined : tunggu()),
    napas: tunggu,
    buru(n) {
      buru += n;
    },
    get terburu() {
      return buru > 0;
    },
    kirim(n) {
      kb += n / 1e3;
    },
    selesai: tutup,
    tahap(t) {
      tahap = t;
      saat?.(t);
    },
    get kini() {
      return tahap;
    },
    set saat(f) {
      saat = f;
    },
    pakai() {
      const q = { ms, kb: Math.round(kb) };
      ms = kb = 0;
      // dipanggil dari gambar halaman: potongan daerahnya pasti sudah berhenti, yang belum ditutup sedang menunggu unduhan
      aktif = false;
      return q;
    },
  };
}

export function panas(T, { renderer: r, scene, L, C }) {
  const kam = new T.PerspectiveCamera(50, 1, 0.1, 10),
    sudah = new WeakMap(),
    jenis = new Set(),
    periksa = new WeakMap(),
    naik = new WeakSet(),
    gelap = new T.Scene(),
    layar = new Map();
  kam.layers.set(LAPIS);
  gelap.matrixWorldAutoUpdate = false;
  const kanvas = nama => {
    let t = layar.get(nama);
    if (!t) {
      layar.set(
        nama,
        (t = new T.WebGLRenderTarget(4, 4, {
          type: nama === 'layar' ? T.UnsignedByteType : T.HalfFloatType,
          samples: nama === 'dalam' ? 0 : 4,
          generateMipmaps: false,
        })),
      );
      r.initRenderTarget(t);
    }
    return t;
  };
  // f() dijalankan dengan keluaran yang sama dengan gambar utama: langsung ke layar, atau ke kanvas pengolahan akhir (linear)
  const keLayar = f => {
    const rt0 = r.getRenderTarget(),
      nada = r.toneMapping;
    if (L.pasca) {
      r.toneMapping = T.NoToneMapping;
      r.setRenderTarget(kanvas('linear'));
      f();
    } else {
      const t = kanvas('layar');
      r.setRenderTarget(t);
      t.isXRRenderTarget = true;
      t.texture.colorSpace = r.outputColorSpace;
      f();
      t.isXRRenderTarget = false;
      t.texture.colorSpace = '';
    }
    r.setRenderTarget(rt0);
    r.toneMapping = nada;
  };
  const kePeta = f => {
    const rt0 = r.getRenderTarget();
    r.setRenderTarget(kanvas('dalam'));
    f();
    r.setRenderTarget(rt0);
  };
  const tanda = (m, b) => {
    const A = m.geometry.attributes;
    return [
      L.pasca ? 1 : 0,
      b.uuid,
      b.version,
      m.isInstancedMesh ? 1 : 0,
      m.instanceColor ? 1 : 0,
      A.color?.itemSize,
      A.tangent ? 1 : 0,
      A.uv1 ? 1 : 0,
      A.normal ? 1 : 0,
    ].join();
  };
  const berat = m => {
    let n = 0;
    const g = m.geometry;
    for (const a of [...Object.values(g.attributes), g.index, m.instanceMatrix, m.instanceColor]) {
      const q = a?.data || a;
      if (q && !naik.has(q)) {
        naik.add(q);
        n += q.array?.byteLength || 0;
      }
    }
    for (const b of [].concat(m.material))
      for (const k of GAMBAR) {
        const t = b[k],
          i = t?.image;
        if (t && !naik.has(t)) {
          naik.add(t);
          if (r.properties.get(t).__version !== t.version) n += (i?.width * i?.height || 0) * 4;
        }
      }
    return n;
  };
  // sementara: hanya benda di daftar yang tampak di lapis 30, tiga titik saja, tidak peduli letak dan keadaannya
  function gambar(D, adegan) {
    const pulih = [],
      ubah = (o, k, v) => {
        const l = o[k],
          sendiri = Object.hasOwn(o, k);
        if (l === v) return;
        pulih.push(() => {
          if (sendiri) o[k] = l;
          else delete o[k];
        });
        o[k] = v;
      },
      diam = () => {};
    for (const m of D) {
      const g = m.geometry,
        d = { ...g.drawRange };
      pulih.push(() => {
        g.drawRange.start = d.start;
        g.drawRange.count = d.count;
      });
      g.setDrawRange(0, 3);
      const lapis = m.layers.mask;
      pulih.push(() => {
        m.layers.mask = lapis;
      });
      m.layers.enable(LAPIS);
      ubah(m, 'frustumCulled', false);
      ubah(m, 'onBeforeRender', diam);
      ubah(m, 'onAfterRender', diam);
      if (m.isInstancedMesh) ubah(m, 'count', 1);
      for (let o = m; o && o !== adegan; o = o.parent) ubah(o, 'visible', true);
    }
    ubah(adegan, 'matrixWorldAutoUpdate', false);
    try {
      r.render(adegan, kam);
    } finally {
      while (pulih.length) pulih.pop()();
    }
  }
  async function kerja(objek, jeda) {
    const M = [],
      B = [],
      W = [];
    scene.traverse(o => {
      if (o.isLight) o.layers.enable(LAPIS);
    });
    objek.updateWorldMatrix(true, true);
    objek.traverse(o => {
      if (
        (o.isMesh || o.isPoints || o.isLine) &&
        (o.layers.mask & 1 || !o.layers.mask) &&
        sudah.get(o) !== o.geometry &&
        o.geometry.attributes.position &&
        !(o.isInstancedMesh && !o.instanceMatrix.count)
      )
        M.push(o);
    });
    // 1. susun: tiap bahan sekali per jenis pemakaiannya
    for (const m of M)
      for (const b of [].concat(m.material)) {
        const k = tanda(m, b);
        if (jenis.has(k)) continue;
        jenis.add(k);
        await jeda();
        keLayar(() => r.compile(m, kam, scene));
        B.push(m);
        if (!m.castShadow || b.transparent || m.userData.tanpaBayangan) continue;
        const d = L.bayang.dalam(b),
          kd = tanda(m, d);
        if (jenis.has(kd)) continue;
        jenis.add(kd);
        const q = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, d, 1) : new T.Mesh(m.geometry, d);
        q.visible = false;
        gelap.add(q);
        W.push(q);
        kePeta(() => r.compile(q, kam, gelap));
      }
    // 2. tunggu kartu grafis selesai menyusun
    for (
      let t0 = performance.now();
      performance.now() - t0 < 20000 && !r.getContext().isContextLost() && r.info.programs.some(p => !p.isReady());
    )
      await C.napas();
    // 2b. shader yang ditolak kartu grafisnya: bendanya tidak tergambar sama sekali dan tanpa pesan apa pun.
    // Bahannya diganti versi polos, dan namanya ditulis di konsol
    {
      const G = r.getContext(),
        rusak = b => {
          const p = r.properties.get(b).currentProgram;
          if (!p || (!periksa.has(p) && !p.isReady())) return false;
          // tiap shader cukup ditanya sekali
          if (!periksa.has(p)) periksa.set(p, !G.getProgramParameter(p.program, G.LINK_STATUS) && !G.isContextLost());
          return periksa.get(p);
        },
        U = new Set();
      for (const m of M)
        for (const b of [].concat(m.material))
          if (!b.isShaderMaterial && !U.has(b) && rusak(b)) {
            U.add(b);
            b.onBeforeCompile = () => {};
            b.customProgramCacheKey = () => 'polos';
            b.needsUpdate = true;
            keLayar(() => r.compile(m, kam, scene));
          }
      if (U.size) {
        (r.userData ||= {}).gagal ||= new Set(); // dibaca halaman pemakai
        for (const b of U) r.userData.gagal.add(b.name || b.type);
        console.warn('shader ditolak kartu grafis, diganti versi polos:', [...U].map(b => b.name || b.type).join(', '));
        for (let t0 = performance.now(); performance.now() - t0 < 8000 && r.info.programs.some(p => !p.isReady());)
          await C.napas();
      }
    }
    // 3. pemakaian pertama dan unggahan, dicicil menurut besarnya. Shader yang baru satu per satu
    const baru = new Set(B);
    let D = [],
      n = 0,
      kini = 0;
    const kirim = async () => {
      if (!D.length) return;
      keLayar(() => gambar(D, scene));
      C.kirim(n);
      kini += n;
      D = [];
      n = 0;
      if (C.terburu) return jeda();
      // jatah waktu saja tidak cukup: perintahnya cepat dikirim, tapi kartu grafis HP baru mengerjakannya sesudah itu.
      // Jadi banyaknya per gambar juga dibatasi
      if (kini >= KB) {
        kini = 0;
        await C.napas();
      } else await jeda();
    };
    for (const q of W) {
      await jeda();
      kePeta(() => gambar([q], gelap));
      q.removeFromParent();
    }
    for (const m of M) {
      if (sudah.get(m) === m.geometry) continue;
      const b = berat(m);
      if (n && n + b > (C.terburu ? KB_MUAT : KB)) await kirim();
      D.push(m);
      n += b;
      sudah.set(m, m.geometry);
      if (baru.has(m) || D.length > 24) await kirim();
    }
    await kirim();
  }
  let antre = Promise.resolve();
  return {
    siapkan: (objek = scene, jeda = C.jeda) => (antre = antre.catch(() => {}).then(() => kerja(objek, jeda))),
    buang() {
      for (const t of layar.values()) t.dispose();
    },
  };
}
