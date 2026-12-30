// Perubahan sesudah terpasang: ganti bentuk, geser satu benda, dan sederhana (balapan).
export function ubahJarak(bekal) {
  const { dariNama, keadaanUmum, resetSlot, T, jauhDaun, polos, dorong } = bekal;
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
      q.sb.forEach(([nm], i) =>
        g.setAttribute(nm, (bekal.slotAktif ? keadaanUmum(bekal.slotAktif, q).t[j].isi : t.isi)[i + 2]),
      );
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
    if (bekal.tanpa === ya) return;
    bekal.tanpa = ya;
    jauhDaun.value = ya ? 1.7 : 1;
    for (const m of polos) m.visible = !ya;
    for (const e of dorong) if (e.buang || e.daun) e.versi++;
    resetSlot();
  };

  return { ganti, geser, sederhana };
}
