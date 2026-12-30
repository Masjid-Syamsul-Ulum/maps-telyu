// Pohon berdaun menjari, bentuk halus dan kasar.
export function bentukMenjari(bekal) {
  const { hemat, rig, V, T, R, sin, pipa, UP, arah, rnd, kartu, tajukN, teduh, geo } = bekal;
  // ---------- pohon berdaun menjari: batang bengkok bergabus, daun panjang merunduk rapat di ujung-ujung cabang
  // batang: [[titik x,y,z ...], jari awal, jari akhir]; pucuk: [x, y, z, panjang gerombol] (ranting dicari sendiri ke batang terdekat)
  const menjariRig = (batang, pucuk, n = 25) => {
    const lama = menjariKasar(batang, pucuk, n);
    if (hemat) return lama;
    const s1 = bekal.seed;
    bekal.seed = 5151 + pucuk.length * 17;
    const o = menjariHalus(batang, pucuk, n);
    bekal.seed = s1;
    return o;
  }; // yang kasar tetap dirakit supaya undian sesudahnya tidak bergeser
  // tiap gerombol dipecah jadi beberapa pucuk kecil di ujung ranting bercabang; helainya sempit, melengkung, bertangkai, sebagian menguning
  const menjariHalus = (batang, pucuk, n) => {
    const o = rig(),
      titik = [];
    for (const [P, a, b] of batang) {
      const p = P.map(q => V(...q)),
        c = new T.CatmullRomCurve3(p),
        m = p.length * 5,
        q = c
          .getPoints(m)
          .map((v, i) => (i && i < m ? v.add(V(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(a * 0.16)) : v));
      q.jari = q.map(
        (_, i) =>
          (a + ((b - a) * i) / m) *
          (1 +
            0.1 * sin(i * 2.1) +
            R(-0.05, 0.09) +
            (P[0][1] < 0.02 ? 0.55 * Math.exp(-i * 0.9) : 0.25 * Math.exp(-i * 1.4))),
      );
      pipa(o, q, a, b, a > 0.04 ? 11 : 7, 'kulit2', [1.12, 1.06, 0.98], 0, [0, 0]);
      q.forEach((v, i) => titik.push([v, a + ((b - a) * i) / m]));
    }
    for (const [x, y, z, tp = 0.6] of pucuk) {
      const e = V(x, y, z);
      let bd = 1e9,
        asal = null,
        ra = 0.02;
      for (const [v, w] of titik) {
        const d = v.distanceTo(e) + Math.max(0, v.y - y + 0.25) * 3;
        if (d < bd) {
          bd = d;
          asal = v;
          ra = w;
        }
      }
      const tengah = asal.clone().lerp(e, 0.55);
      tengah.y -= 0.1 * asal.distanceTo(e);
      pipa(o, [asal.clone(), tengah, e], Math.min(ra * 0.7, 0.02), 0.008, 6, 'kulit2');
      const ar = e.clone().sub(tengah).normalize().addScaledVector(UP, 0.4).normalize();
      for (let j = 0; j < 4; j++) {
        const d = ar
            .clone()
            .addScaledVector(arah(j * 2.1 + R(-0.5, 0.5), R(-0.2, 0.5)), j ? R(0.7, 1.2) : 0.1)
            .normalize(),
          u = (j ? tengah.clone().lerp(e, R(0.5, 1)) : e).clone().addScaledVector(d, tp * R(0.35, 0.62));
        pipa(
          o,
          [j ? tengah.clone().lerp(e, 0.6) : e, u.clone().lerp(e, 0.45), u],
          0.007,
          0.0035,
          4,
          'kulit2',
          [1, 1, 0.9],
          0.01,
        );
        // helai panjang sempit satu per satu, tersusun roset: yang muda tegak dan pucat, yang tua merunduk dan gelap
        const banyak = (n * 2) | 0,
          kg = R(0.86, 1.12);
        for (let i = 0; i < banyak; i++) {
          const t = i / banyak,
            a = i * 2.4 + R(-0.35, 0.35),
            f = arah(a, 1.2 - 1.9 * t + R(-0.25, 0.25))
              .addScaledVector(d, 0.4 * (1 - t))
              .normalize(),
            l = V(-f.z, 0, f.x).normalize().applyAxisAngle(f, R(-0.6, 0.6)),
            s = R(0.17, 0.29) * (0.7 + 0.45 * t),
            k = kg * R(0.78, 1.2) * (1.3 - 0.55 * t),
            kn = rnd() < 0.03 ? 1 : 0;
          kartu(
            o,
            u.clone().addScaledVector(d, 0.02 - tp * 0.42 * t),
            f.multiplyScalar(s),
            l.multiplyScalar(s * R(0.34, 0.54)),
            'gugur' + ((rnd() * 4) | 0),
            tajukN(x, y - 0.3, z, 0.8, 0.42),
            kn ? [k * 0.5, k * 0.5, k * 0.36] : [k * 0.215, k * 0.33, k * 0.24],
            { lentur: R(0.15, 0.55), ruas: 3, goyang: 0.024, isi: 0.12 },
          );
        }
      }
    }
    return teduh(o, 0.2, 0.3, 0.3);
  };
  const menjariKasar = (batang, pucuk, n = 25) => {
      const o = rig(),
        titik = [];
      for (const [P, a, b] of batang) {
        const p = P.map(q => V(...q)),
          c = new T.CatmullRomCurve3(p),
          m = p.length * 4,
          q = c
            .getPoints(m)
            .map((v, i) => (i && i < m ? v.add(V(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(a * 0.13)) : v));
        pipa(o, q, a, b, a > 0.04 ? 9 : 6, 'kulit2');
        q.forEach((v, i) => titik.push([v, a + ((b - a) * i) / m]));
      }
      for (const [x, y, z, tp = 0.6] of pucuk) {
        const e = V(x, y, z);
        let bd = 1e9,
          asal = null,
          ra = 0.02;
        for (const [v, w] of titik) {
          const d = v.distanceTo(e) + Math.max(0, v.y - y + 0.25) * 3;
          if (d < bd) {
            bd = d;
            asal = v;
            ra = w;
          }
        }
        const tengah = asal.clone().lerp(e, 0.55);
        tengah.y -= 0.1 * asal.distanceTo(e);
        const P = [asal.clone(), tengah, e];
        pipa(o, P, Math.min(ra * 0.7, 0.022), 0.008, 5, 'kulit2');
        const d = e.clone().sub(tengah).normalize().addScaledVector(UP, 0.5).normalize(),
          k0 = R(0.88, 1.1);
        for (let i = 0; i < n; i++) {
          const t = i / n,
            a = i * 2.4 + R(-0.35, 0.35),
            f = arah(a, 0.95 - 1.95 * t + R(-0.25, 0.25))
              .addScaledVector(d, 0.3 * (1 - t))
              .normalize(),
            l = V(-f.z, 0, f.x).normalize().applyAxisAngle(f, R(-0.6, 0.6)),
            s = R(0.36, 0.5),
            k = k0 * R(0.82, 1.16) * (1.16 - 0.34 * t);
          kartu(
            o,
            e.clone().addScaledVector(d, 0.04 - tp * t),
            f.multiplyScalar(s),
            l.multiplyScalar(s * 0.5),
            'jari' + ((rnd() * 4) | 0),
            tajukN(x, y - 0.3, z, 0.8, 0.3),
            [k * 0.62, k * 0.59, k * R(0.44, 0.51)],
            { lentur: R(1, 2), goyang: 0.02, isi: 0.3 },
          );
        }
      }
      return teduh(o, 0.22, 0.34, 0.3);
    },
    menjari = (...a) => geo(menjariRig(...a));

  return { menjari, menjariRig };
}
