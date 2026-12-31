// Mode irit (Ringan dan HP): susunan benda dicicil, yang tertutup gedung dilewati. Memberi { ikut, longgar }; ikut
// menggantikan ikut.js.
import { halang } from '../halang.js';

export function susunIrit(bekal) {
  const { irit, akar, T, pasang, gabung, kunciBentuk, jadiSatu, ulang, dorong, potong, milik, jauhDaun } = bekal;
  const { geser: GESER, sudut: SUDUT, buah: BUAH } = irit,
    H = halang(akar, GESER * 1.35),
    Fr = new T.Frustum(),
    M4 = new T.Matrix4(),
    arah = new T.Vector3(),
    tegak = new T.Vector3(),
    kotak = new T.Box3(),
    siap = new WeakSet();
  /* lemah: daerah yang dibuang tidak ikut tertahan */ let slot = null,
    tadi = '',
    jumlahTadi = '',
    tunda = 0,
    pr = 0,
    JAUHNYA = irit.jauh,
    dekatkan = 1;
  // bentuk jauh dibuat sesudah cahaya dipasang, jadi belum punya data cahaya (aPg) dan akan tergambar hitam:
  // semua titiknya memakai nilai titik pertama bentuk lengkapnya (kota tidak dipanggang, nilainya sama semua)
  const terangi = (g, asal) => {
    const a = asal.attributes.aPg;
    if (!a || g.attributes.aPg) return g;
    const n = g.attributes.position.count,
      d = new a.array.constructor(n * a.itemSize);
    for (let i = 0; i < d.length; i++) d[i] = a.array[i % a.itemSize];
    g.setAttribute('aPg', new T.BufferAttribute(d, a.itemSize, a.normalized));
    return g;
  };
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
      ulang(
        q,
        (L[0].geometry.userData.jauh?.() || []).map(([mulai, g]) => ({ mulai, g: terangi(g, L[0].geometry) })),
      );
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
    kasar *= dekatkan;
    if (e.daun) kasar *= jauhDaun.value;
    if (e.buang && bekal.tanpa) {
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
        const d = (p.pusat.distanceTo(k.position) - p.r) * dekatkan;
        let n = p.batas[0][1];
        for (const [q, v] of p.batas) if (d >= q) n = v;
        p.g.setDrawRange(0, n);
      }
    }
    if (!dariNo && mata)
      for (const [m, d, c, R] of bekal.tepi) m.visible = !bekal.tanpa && c.distanceTo(k.position) - R < d;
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
    let t = '';
    for (const g of akar.children) t += '/' + g.children.length;
    for (const e of dorong) if (e.induk) for (const g of (e.kel ||= [...new Set(e.induk)])) t += tampak(g) ? 1 : 0;
    // selama daerah dipasang jumlahnya berubah hampir tiap bingkai: dikumpulkan paling sering tiap 30 bingkai, sebab
    // mengumpulkan ulang membuka lagi semua yang tertutup gedung
    const jumlah = dorong.length + '/' + potong.length;
    if (t !== tadi || (jumlah !== jumlahTadi && ++tunda > 30)) {
      tadi = t;
      jumlahTadi = jumlah;
      tunda = 0;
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
  // HP yang masih tersendat: v di bawah 1 = bentuk yang lebih ringan dipakai lebih dekat, dan kota di kejauhan berhenti
  // lebih awal (rinci di tampilan/grafis/lancar.js)
  const longgar = v => {
    const b = 1 / v;
    if (b === dekatkan) return;
    dekatkan = b;
    JAUHNYA = irit.jauh * (0.4 + 0.6 * v);
    for (const e of dorong) e.versi++;
    for (const s of slots.values()) {
      s.no = 0;
      s.d.p.setScalar(1e9);
    }
  };
  return { ikut, longgar };
}
