// Penutup tanah di pulau: tikar rumput, helaian, dan daun gugur.
export function rumputPulau(bekal) {
  const { jepit, rig, R, V, derau, PULAU, cos, sin, kartu, hemat, rnd, arah, jaring, sebelum, G } = bekal;
  const dalam = (p, x, z) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
        c = !c;
    return c;
  };
  const tepi = (p, x, z) => {
    let m = 1e9;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const ax = p[j][0],
        az = p[j][1],
        dx = p[i][0] - ax,
        dz = p[i][1] - az,
        t = jepit(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
      m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z));
    }
    return m;
  };
  const tikar = rig(),
    helaian = rig(),
    MX = 11.85,
    MZ = 4.6,
    keAtas = () => {
      const a = R(-0.22, 0.22),
        b = R(-0.22, 0.22),
        n = V(a, 1, b).normalize();
      return () => n;
    };
  // warna jerami: pucat di tepi, coklat merah di tengah yang gundul, berumput zaitun berselang-seling di pulau yang jauh dari tempat mulai
  const rindang = [
    [11.5, 8.8, 1.9, 1],
    [7.7, 8.2, 1.7, 0.8],
    [2.85, 8.8, 1.9, 0.7],
    [-2.6, 9.3, 1.9, 0.6],
    [-12.6, 10.8, 2.6, 0.8],
    [13.05, 8.85, 0.9, 0.7],
    [14.6, 2.9, 1.1, 0.7],
    [9.7, -9.1, 1.6, 0.7],
    [14.85, -9.7, 1.5, 0.6],
    [0.4, -8.1, 1.6, 0.7],
    [-9, -7.7, 1.7, 0.6],
    [16.9, -6.2, 0.8, 0.6],
  ];
  const warna = (x, z, d) => {
    const a = derau(x * 0.5 + 3, z * 0.5),
      b = derau(x * 1.9, z * 1.9 + 7),
      h = jepit((derau(x * 0.8 + 40, z * 0.8) - 0.45) * 2.2) * jepit((Math.hypot(x - MX, z - MZ) - 6) / 8);
    let m = 0.55 * jepit((a - 0.3) * 2.2);
    for (const [X, Z, r, w] of rindang)
      m = Math.max(m, w * (0.75 + 0.5 * b) * Math.exp(-((x - X) ** 2 + (z - Z) ** 2) / (r * r)));
    m = jepit(m) * jepit(0.35 + d);
    const k = 2.06 * (0.82 + 0.36 * b);
    return [
      k * (1 - 0.42 * m) * (0.8 - 0.34 * h),
      k * (1 - 0.49 * m) * (0.88 - 0.06 * h),
      k * (1 - 0.54 * m) * (1.06 - 0.5 * h),
    ];
  };
  let nh = 0;
  for (const p of PULAU) {
    const xs = p.map(q => q[0]),
      zs = p.map(q => q[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      z0 = Math.min(...zs),
      z1 = Math.max(...zs);
    const alas = (X, Z, s) => {
      const w = warna(X, Z, tepi(p, X, Z)),
        k = R(0.92, 1.08),
        a = R(0, 6.3),
        t = R(-0.02, 0.02),
        u = V(cos(a) * s, t * s, sin(a) * s),
        v = V(-sin(a) * s, R(-0.02, 0.02) * s, cos(a) * s);
      kartu(
        tikar,
        V(X - u.x, 0.102 + R(0, 0.02) - u.y, Z - u.z),
        u.multiplyScalar(2),
        v,
        'tikar',
        keAtas(),
        w.map(c => c * k),
        { goyang: 0, helaiDaun: 0 },
      );
    };
    for (const [st, a, b, hal] of [
      [0.27, 0.2, 0.34, 1],
      [0.42, 0.36, 0.56, 0],
    ])
      for (let x = x0; x < x1; x += st)
        for (let z = z0; z < z1; z += st) {
          if (Math.hypot(x - MX, z - MZ) < 7.5 !== !!hal) continue;
          const X = x + R(-0.5, 0.5) * st,
            Z = z + R(-0.5, 0.5) * st;
          if (!dalam(p, X, Z)) continue;
          const s = Math.min(R(a, b), tepi(p, X, Z) + 0.05);
          if (s > 0.13) alas(X, Z, s);
        }
    // sepanjang kanstin ditutup rapat supaya tanah di bawahnya tidak mengintip
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const L = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]),
        dx = (p[i][0] - p[j][0]) / L,
        dz = (p[i][1] - p[j][1]) / L;
      for (let q = R(0, 0.3); q < L; q += 0.34) {
        const x = p[j][0] + dx * q,
          z = p[j][1] + dz * q;
        if (Math.hypot(x - MX, z - MZ) > 16) continue;
        const g = dalam(p, x - dz * 0.2, z + dx * 0.2) ? 1 : -1;
        alas(x - dz * 0.2 * g, z + dx * 0.2 * g, 0.23);
      }
    }
    const S = 0.3;
    for (let x = x0; x < x1; x += S)
      for (let z = z0; z < z1; z += S) {
        const J = Math.hypot(x - MX, z - MZ),
          padat = 105 * Math.exp(-((J / 7.5) ** 2)) + 26 * Math.exp(-((J / 20) ** 2)) + 3.5;
        for (let i = ((hemat ? 0.45 : 1) * padat * S * S + rnd()) | 0; i > 0; i--) {
          const X = x + R(0, S),
            Z = z + R(0, S);
          if (!dalam(p, X, Z)) continue;
          const d = tepi(p, X, Z);
          if (d < 0.1) continue;
          const a = R(0, 6.3),
            el = R(0.12, 0.85),
            H = R(0.1, 0.17),
            f = arah(a, el).multiplyScalar(H),
            l = R(0.12, 0.21),
            hl = rnd() < 0.5,
            u0 = R(0, 0.2),
            w = warna(X, Z, d),
            k = R(0.86, 1.12);
          if (!dalam(p, X + f.x * 1.2, Z + f.z * 1.2)) f.multiplyScalar(0.35);
          kartu(
            helaian,
            V(X, 0.1, Z),
            f,
            V(-sin(a) * l, R(-0.03, 0.03), cos(a) * l),
            rnd() < 0.5 ? 'jr0' : 'jr1',
            keAtas(),
            w.map(c => c * k),
            { sisi: 'B', u0: hl ? u0 : 1 - u0, u1: hl ? u0 + 0.78 : 0.22 - u0, kb: 0.66, goyang: 0, helaiDaun: 0 },
          );
          nh++;
        }
      }
  }
  // daun gugur: di atas jerami, di kaki kanstin, dan di sela paving
  const gugur = (x, y, z, r, L) => {
    const a = R(0, 6.3),
      e = arah(a, R(-0.05, 0.3)).multiplyScalar(L),
      l = V(-sin(a), R(-0.35, 0.35), cos(a)).multiplyScalar(L * 0.375),
      k = R(0.72, 1.15);
    kartu(tikar, V(x, y, z), e, l, 'gugur' + r, keAtas(), [k, k, k], { goyang: 0, lentur: R(-0.5, 0.5), helaiDaun: 0 });
  };
  const diPulau = (x, z) => PULAU.some(p => dalam(p, x, z) && tepi(p, x, z) > 0.1),
    tinggi = (x, z) => (diPulau(x, z) ? 0.128 + rnd() * 0.02 : 0.013);
  const sebar = (cx, cz, rr, n, jenis, L) => {
    for (let i = 0; i < n; i++) {
      const a = R(0, 6.3),
        d = rr * Math.pow(rnd(), 0.62),
        x = cx + cos(a) * d,
        z = cz + sin(a) * d;
      if (PULAU.some(p => tepi(p, x, z) < 0.1)) continue;
      const y = tinggi(x, z);
      if (y < 0.1 && rnd() < 0.55) continue;
      gugur(x, y, z, jenis(), R(...L));
    }
  };
  const pucat = () => (rnd() * 4) | 0,
    coklat = () => 4 + ((rnd() * 4) | 0);
  sebar(14.63, 2.83, 3, 190, pucat, [0.07, 0.125]);
  sebar(13.05, 8.85, 3.4, 260, pucat, [0.07, 0.13]);
  sebar(16.9, -6.2, 2.5, 60, pucat, [0.07, 0.12]);
  for (const [x, z, n] of [
    [7.7, 8.1, 150],
    [2.85, 8.75, 100],
    [-2.6, 9.3, 70],
    [-8.85, 10.3, 60],
    [-12.9, 10.8, 90],
    [9.7, -9.1, 80],
    [14.9, -10, 50],
    [0.4, -8.1, 60],
    [-9, -7.7, 60],
  ])
    sebar(x, z, 3.6, n, coklat, [0.035, 0.06]);
  for (const p of PULAU.slice(0, 2))
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const L = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
      for (let s = 0; s < L; s += R(0.03, 0.3)) {
        const x = p[j][0] + ((p[i][0] - p[j][0]) * s) / L,
          z = p[j][1] + ((p[i][1] - p[j][1]) * s) / L;
        if (Math.hypot(x - MX, z - MZ) > 11 + rnd() * 9) continue;
        const nx = (p[i][1] - p[j][1]) / L,
          nz = -(p[i][0] - p[j][0]) / L,
          sg = dalam(p, x + nx * 0.2, z + nz * 0.2) ? -1 : 1,
          o = 0.1 + 0.16 * rnd() * rnd();
        gugur(x + nx * sg * o, 0.012, z + nz * sg * o, rnd() < 0.35 ? pucat() : coklat(), R(0.03, 0.065));
      }
    }
  jaring('tikar', tikar, false);
  // helai pendek hanya digambar kalau kamera cukup dekat
  {
    const I = helaian.i,
      n = I.length / 6,
      U = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      [U[i], U[j]] = [U[j], U[i]];
    }
    helaian.i = U.flatMap(q => I.slice(q * 6, q * 6 + 6));
    const m = jaring('helaian', helaian, false),
      P = V(0, 0, 0);
    m.onBeforeRender = (r, s, cam) => {
      sebelum(r);
      P.set(MX, 0, MZ).applyMatrix4(m.matrixWorld);
      const d = cam.position.distanceTo(P);
      m.geometry.setDrawRange(0, ((n * jepit(1.7 - d / 24, 0.12)) | 0) * 6);
    };
  }
  G.userData.trunks = [
    [7.7, 8.1],
    [2.85, 8.75],
    [-2.6, 9.3],
    [-8.85, 10.3],
    [-12.9, 10.8],
    [-9, -7.7],
    [0.4, -8.1],
    [9.7, -9.1],
    [14.9, -10],
    [14.63, 2.83],
    [13.05, 8.85],
    [16.9, -6.2],
  ];
}
