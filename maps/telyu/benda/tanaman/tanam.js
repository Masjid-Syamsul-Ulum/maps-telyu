// Menanam: tanam(...) membuat InstancedMesh dari satu bentuk dan daftar letak, jaring(...) membuat satu mesh biasa.
export function penanam(bekal) {
  const { T, sebelum, sesudah, G, mat, V, UP, R, geo } = bekal;
  const M = new T.Matrix4(),
    Qt = new T.Quaternion(),
    C = new T.Color(),
    SOIL = 0.1;
  const pasang = (m, bayang) => {
    m.castShadow = bayang;
    m.receiveShadow = true;
    m.onBeforeRender = sebelum;
    m.onAfterRender = sesudah;
    G.add(m);
    return m;
  };
  // tajuk rimbun di foto hijau hangat (L 33-46), bukan kebiruan: warna tiap pohon diangkat, yang gelap lebih banyak
  const hangat = (k, tua) => {
    const l = (k[0] + k[1] + k[2]) / 3,
      f = ((0.16 + 0.85 * l) / l) * (tua ? 0.84 : 1),
      g = Math.max(k[0], k[1]) * f;
    return [Math.max(k[0], k[1] * 0.97) * f * (tua ? 1.07 : 1), (k[1] * f + g) / 2, Math.min(k[2] * f, g * 0.8)];
  };
  const tanam = (nama, geom, list, jenis = nama) => {
    // [x, z, skala | [sx,sy,sz], putar, warna, y]
    const m = new T.InstancedMesh(geom, mat, list.length);
    m.name = nama;
    list.forEach(([x, z, s = 1, r, col, y = SOIL], i) => {
      const S = Array.isArray(s) ? V(...s) : V(s, s, s);
      M.compose(V(x, y, z), Qt.setFromAxisAngle(UP, r ?? R(0, 6.28)), S);
      m.setMatrixAt(i, M);
      const k = col
        ? /^(pohon|peneduh|jarang|trembesi)/.test(jenis)
          ? hangat(col, jenis[1] !== 'o')
          : col
        : [R(0.92, 1.08), R(0.95, 1.05), R(0.9, 1.06)];
      m.setColorAt(i, C.setRGB(k[0], k[1], k[2]));
    });
    m.computeBoundingSphere();
    return pasang(m, true);
  };
  const jaring = (nama, o, bayang) => {
    const m = new T.Mesh(geo(o), mat);
    m.name = nama;
    return pasang(m, bayang);
  };

  return { tanam, SOIL, jaring, C };
}
