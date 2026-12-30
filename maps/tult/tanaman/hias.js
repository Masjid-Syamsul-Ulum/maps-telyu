// Tanaman hias: glodokan, pelepah (pisang, palem, agave), semak, perdu ungu, manggaan, kolom rimbun.
export function bentukHias(bekal) {
  const { cos, sin, rig, jalur, V, R, pipa, jepit, pada, PI, arah, kartu, tajukN, teduh, REG, UP, AW, AH, rnd } = bekal;
  // ---------- tanaman lain yang hanya beberapa batang, disatukan ke satu jaring
  const tempel = (o, r, x, y, z, s = 1, putar = 0, w = [1, 1, 1]) => {
    const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s],
      c = cos(putar),
      e = sin(putar),
      b = o.p.length / 3;
    for (let i = 0; i < r.p.length; i += 3) {
      const X = r.p[i] * sx,
        Z = r.p[i + 2] * sz,
        nx = r.n[i],
        nz = r.n[i + 2];
      o.p.push(x + X * c + Z * e, y + r.p[i + 1] * sy, z - X * e + Z * c);
      o.n.push(nx * c + nz * e, r.n[i + 1], -nx * e + nz * c);
      o.c.push(r.c[i] * w[0], r.c[i + 1] * w[1], r.c[i + 2] * w[2]);
    }
    for (const v of r.u) o.u.push(v);
    for (const v of r.a) o.a.push(v);
    for (const v of r.i) o.i.push(v + b);
  };
  // glodokan tiang: kolom ramping, daun menggantung
  const glodokan = (H, rapat = 8) => {
    const o = rig(),
      n = (rapat * H * 0.5) | 0,
      P = jalur(V(0, 0, 0), R(0, 6), 1.5, H * 0.98, 6, 0, 0.04);
    pipa(o, P, 0.034, 0.009, 6, 'kulit2');
    for (let i = 0; i < n; i++) {
      const t = (i + R(-0.4, 0.4)) / n,
        y = jepit(0.36 + 0.64 * t),
        a = R(0, 6.3),
        p = pada(P, y),
        r = (0.14 + 0.34 * sin(PI * jepit(0.12 + 0.8 * t))) * R(0.4, 1.3),
        q = p.clone().addScaledVector(arah(a, R(0.1, 0.9)), r);
      pipa(o, [p, q], 0.008, 0.004, 3, 'kulit2');
      for (let j = 0; j < 2; j++) {
        const b = a + (j ? 1.6 : 0) + R(-0.6, 0.6),
          e = arah(b, R(-1.45, -0.35)).multiplyScalar(R(0.32, 0.6)),
          k = R(0.62, 1.12);
        kartu(
          o,
          q,
          e,
          V(-sin(b), R(-0.35, 0.35), cos(b)).multiplyScalar(R(0.17, 0.27)),
          'tiang',
          tajukN(0, H * y - 0.3, 0, 0.3, 0.4),
          [k, k, k],
          { sisi: 'T', goyang: 0.02, lentur: R(0, 0.5) },
        );
      }
    }
    return teduh(o, 0.2, 0.35, 0.3);
  };
  const pelepah = (reg, n, L, W, batang, e0, e1, sr = 0.09) => {
    const o = rig();
    if (batang) pipa(o, [V(0, 0, 0), V(0.03, batang * 0.5, 0), V(0, batang, 0)], sr, sr * 0.66, 7, 'kulit2');
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + R(-0.2, 0.2),
        l = V(-sin(a), 0, cos(a)),
        k = R(0.78, 1.08),
        P = jalur(V(0, batang, 0), a, R(e0, e1), L * R(0.75, 1.1), 4, 0, 0);
      let e = R(e0, e1);
      const q = V(0, batang, 0),
        [x, y, w, h] = REG[reg],
        b = o.p.length / 3,
        s = (L * R(0.75, 1.1)) / 4;
      for (let j = 0; j <= 4; j++) {
        const m = arah(a, e + 1.57)
          .addScaledVector(UP, 0.5)
          .normalize();
        for (const t of [-1, 1]) {
          o.p.push(q.x + l.x * W * t, q.y - (j ? 0.18 * W : 0), q.z + l.z * W * t);
          o.n.push(m.x, m.y, m.z);
          o.u.push((x + 3 + ((t + 1) / 2) * (w - 6)) / AW, (y + h - 3 - (j / 4) * (h - 6)) / AH);
          o.c.push(k, k, k);
          o.a.push(1, 0.012 * j);
        }
        q.addScaledVector(arah(a, e), s);
        e -= 0.33;
      }
      for (let j = 0; j < 4; j++) {
        const c = b + j * 2;
        o.i.push(c, c + 1, c + 2, c + 1, c + 3, c + 2);
      }
    }
    return o;
  };
  const semak = (reg, n, L, sebar, w = [1, 1, 1], tegak = 0.9) => {
    const o = rig();
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + R(-0.3, 0.3),
        d = Math.sqrt(rnd()) * sebar,
        s = L * R(0.7, 1.12),
        e = arah(a, R(tegak, 1.5)).multiplyScalar(s),
        k = R(0.8, 1.12),
        b = a + R(-0.8, 0.8);
      kartu(
        o,
        V(cos(a) * d, -0.03, sin(a) * d),
        e,
        V(-sin(b), 0, cos(b)).multiplyScalar(s * 0.5),
        reg,
        tajukN(0, -0.4, 0, 0.5, 0.3),
        [k * w[0], k * w[1], k * w[2]],
        { sisi: 'B', goyang: 0.02, kb: 0.5 },
      );
    }
    return o;
  };
  const perduUngu = (H, m = 6, w = [1, 1, 1]) => {
    const o = rig();
    for (let i = 0; i < 5; i++) {
      const P = jalur(
        V(R(-0.1, 0.1), -0.05, R(-0.1, 0.1)),
        i * 1.26 + R(-0.3, 0.3),
        R(1.1, 1.45),
        H * R(0.7, 1),
        5,
        -0.15,
        0.1,
      );
      pipa(o, P, 0.009 + 0.003 * H, 0.004, 4, 'kulit1');
      for (let j = 0; j < m; j++) {
        const t = R(0.4, 1),
          p = pada(P, t),
          a = R(0, 6.3),
          s = R(0.5, 0.8) * (0.62 + 0.1 * H),
          k = R(0.68, 1.15),
          hj = rnd() < 0.16;
        kartu(
          o,
          p,
          arah(a, R(0.1, 1.2)).multiplyScalar(s),
          V(-sin(a), R(-0.6, 0.6), cos(a))
            .normalize()
            .multiplyScalar(s * 0.5),
          'ungu',
          tajukN(0, H * 0.4, 0, 0.5, 0.4),
          hj ? [k * 0.8 * w[0], k * 1.3 * w[1], k * 0.8 * w[2]] : [k * w[0], k * w[1], k * w[2]],
          { sisi: 'B', goyang: 0.03 },
        );
      }
    }
    return teduh(o, 0.3, 0.35, 0.4);
  };
  // mangga di samping pos: tajuk rendah, daun panjang merunduk berlapis, pucuk muda kuning-hijau di atas
  const manggaan = () => {
    const o = rig();
    pipa(o, [V(0, -0.05, 0), V(0.04, 0.5, 0.03), V(-0.02, 1.05, 0), V(0.03, 2.3, 0)], 0.06, 0.022, 7, 'kulit1');
    for (let i = 0; i < 9; i++)
      pipa(o, jalur(V(0, R(0.9, 1.5), 0), i * 2.4, R(0.15, 0.8), R(1.1, 1.6), 3), 0.024, 0.008, 4, 'kulit1');
    for (let i = 0; i < 270; i++) {
      const a = i * 2.4,
        t = Math.sqrt((i + 0.5) / 270),
        r = 1.85 * t,
        y = 0.95 + 2.45 * Math.sqrt(1 - 0.84 * t * t) * Math.pow(R(0.05, 1), 0.6),
        f = arah(a + R(-0.4, 0.4), R(-0.9, -0.05)),
        m = rnd() < 0.16 && y > 1.9,
        k = R(0.72, 1.1);
      kartu(
        o,
        V(cos(a) * r * 0.84, y, sin(a) * r * 0.84),
        f.multiplyScalar(R(0.4, 0.58)),
        V(-sin(a), R(-0.3, 0.3), cos(a)).multiplyScalar(R(0.23, 0.29)),
        'mangga',
        tajukN(0, 0.8, 0, 0.7, 0.3),
        m ? [k * 2.4, k * 2.1, k * 1.3] : [k, k, k],
        { sisi: 'T', lentur: 0.3 },
      );
    }
    return teduh(o, 0.26, 0.5, 0.16);
  };
  // kolom rimbun terlilit tanaman rambat
  const kolomRimbun = (H, r0, y0) => {
    const o = rig();
    pipa(o, [V(0, 0, 0), V(0.05, H * 0.5, 0), V(0, H, 0.03)], 0.12, 0.06, 6, 'kulit2');
    const n = ((H - y0) * 34) | 0;
    for (let i = 0; i < n; i++) {
      const t = (i + rnd()) / n,
        a = i * 2.4 + R(-0.4, 0.4),
        rr = r0 * (0.72 + 0.28 * sin(PI * Math.min(1, t * 1.2 + 0.1))) * R(0.8, 1.1),
        p = V(cos(a) * rr, y0 + (H - y0) * t, sin(a) * rr),
        e = arah(a, R(-1.3, -0.8)).multiplyScalar(0.5),
        k = R(0.6, 1.05);
      kartu(
        o,
        p.addScaledVector(e, -0.5),
        e,
        V(-sin(a), R(-0.2, 0.2), cos(a)).multiplyScalar(0.25),
        'lebar',
        tajukN(0, p.y - 0.2, 0, 0.3, 0.3),
        [k, k, k],
        { sisi: 'T', goyang: 0.008 },
      );
    }
    return teduh(o, 0.2, 0.5, 0.25);
  };

  return { tempel, glodokan, kolomRimbun, pelepah, perduUngu, manggaan, semak };
}
