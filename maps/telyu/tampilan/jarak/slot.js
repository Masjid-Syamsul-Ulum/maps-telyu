// Susunan terpisah untuk kamera utama dan kamera pantulan, supaya tidak saling menimpa isi penyangga.
export function slotJarak(bekal) {
  const { T, p0, dorong, potong } = bekal;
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
  const resetSlot = () => {
    slotMata.antre.length = slotSek.antre.length = 0;
    p0.setScalar(1e9);
    slotMata.p.setScalar(1e9);
    slotSek.p.setScalar(1e9);
  };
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
    if (bekal.slotAktif === sl) return;
    bekal.slotAktif = sl;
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
    for (const [m] of bekal.tepi) {
      const v = sl.te.get(m);
      if (v !== undefined) m.visible = v;
    }
  };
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

  return { tukarSlot, slotMata, slotSek, resetSlot, keadaanUmum, CICIL, kirim, LEBIH, MIRING, SUSUL };
}
