// Tiap bingkai: memilih tingkat tiap benda berulang dan jumlah segitiga tiap petak menurut letak kamera.
// Dibuat sesudah pasang(akar), karena daftar benda di tepi (tepi) dihitung sekali di sini.
export function ikutJarak(bekal) {
  const {
    T,
    lihat,
    slotMata,
    slotSek,
    tukarSlot,
    dorong,
    keadaanUmum,
    p0,
    a0,
    CICIL,
    kirim,
    jauhDaun,
    LEBIH,
    MIRING,
    SUSUL,
    potong,
  } = bekal;
  // ---------- tiap bingkai (slot terpisah untuk kamera utama vs cermin/air/kubus supaya tidak saling menimpa buffer GPU)
  const Fr = new T.Frustum(),
    M4 = new T.Matrix4(),
    arah = new T.Vector3();
  const tepi = lihat.map(([m, d]) => {
    m.computeBoundingSphere();
    return [m, d, m.boundingSphere.center.clone().applyMatrix4(m.matrixWorld), m.boundingSphere.radius];
  });
  function ikut(k, kasar = 1) {
    if (bekal.susunan) return bekal.susunan.ikut(k, kasar); // kasar > 1 = pakai bentuk yang lebih ringan (pantulan air), 4 = cermin kecil di HP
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
      naik = bekal.imp ? bekal.imp.naik(y) : 1;
    while (daftar.length && jatah > 0) {
      const e = daftar.pop(),
        { n, pusat, L, dari, buang, daun } = e,
        st = keadaanUmum(sl, e);
      jatah -= n;
      st.versi = e.versi;
      if (buang && bekal.tanpa) {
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
      const v = !bekal.tanpa && c.distanceTo(k.position) - R < d;
      sl.te.set(m, v);
      m.visible = v;
    }
  }

  return { tepi, ikut };
}
