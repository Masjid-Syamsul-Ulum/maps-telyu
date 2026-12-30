// Perdu: yang dipangkas bulat telur dan yang tumbuh liar.
export function bentukPerdu(bekal) {
  const { hemat, rig, sin, PI, jepit, pipa, jalur, V, R, cos, REG, AW, AH, rnd, arah, rantai, UP, kartu, teduh, geo } =
    bekal;
  // ---------- perdu pangkas bulat telur; tinggi 1, jari-jari .42
  const telur = n => {
    const lama = telurBulat(n);
    if (hemat) return lama;
    const s1 = bekal.seed;
    bekal.seed = 60611;
    const o = perduLiar();
    bekal.seed = s1;
    return o;
  }; // yang bulat tetap dirakit supaya undian sesudahnya tidak bergeser
  // perdu sungguhan di plaza: pohon kecil berbatang banyak, kakinya kelihatan, tajuk lonjong tidak rata dengan
  // ranting yang mencuat dan pucuk kemerahan
  const perduLiar = () => {
    const o = rig(),
      h = rig(),
      L = [];
    h.v = [];
    const jari = t => 0.42 * Math.pow(sin(PI * Math.pow(jepit(0.1 + 0.87 * t), 0.76)), 0.56),
      bebas = [0, 0, 0, 1];
    o.lob = null;
    for (let i = 0; i < 5; i++)
      pipa(
        o,
        jalur(
          V(R(-0.05, 0.05), -0.03, R(-0.05, 0.05)),
          i * 1.26 + R(-0.4, 0.4),
          i ? R(1.05, 1.38) : 1.5,
          R(0.55, 0.85),
          5,
          -0.05,
          0.22,
        ),
        i ? 0.013 : 0.022,
        0.004,
        i ? 4 : 6,
        'kulit1',
        [0.9, 0.9, 0.9],
        0,
        [0, 0],
      );
    const v0 = o.p.length / 3;
    for (let i = 0; i < 30; i++) {
      const t = i === 29 ? 0.93 : 0.23 + 0.66 * Math.pow((i * 0.618) % 1, 0.8),
        a = i * 2.4 + R(-0.4, 0.4),
        r = i === 29 ? 0.02 : jari(t) * R(0.6, 0.8);
      L.push([V(cos(a) * r, t, sin(a) * r), R(0.115, 0.155) * (i % 5 ? 1 : 1.15)]);
    }
    {
      const [x, y, w, H] = REG.perdu;
      for (let i = 0; i <= 5; i++)
        for (let j = 0; j <= 9; j++) {
          const t = i / 5,
            a = (j / 9) * 2 * PI,
            r = jari(0.22 + 0.66 * t) * (0.42 + 0.34 * sin(PI * jepit(0.12 + 0.8 * t))),
            m = V(cos(a), (t - 0.4) * 1.5, sin(a)).normalize();
          o.p.push(cos(a) * r, 0.26 + t * 0.58, sin(a) * r);
          o.n.push(m.x, m.y, m.z);
          o.u.push((x + 70 + 116 * (j & 1)) / AW, (y + 70 + 116 * (i & 1)) / AH);
          o.c.push(0.3, 0.32, 0.26);
          o.a.push(1, 0);
          if (i < 5 && j < 9) {
            const q = i * 10 + j + v0;
            o.i.push(q, q + 10, q + 1, q + 1, q + 10, q + 11);
          }
        }
    } // isi dalam yang gelap
    L.forEach(([c, r], j) => {
      pipa(
        o,
        [V(c.x * 0.1, 0.16 + 0.4 * c.y, c.z * 0.1), V(c.x * 0.55, c.y * 0.8, c.z * 0.55), c],
        0.009,
        0.003,
        3,
        'kulit1',
        [0.9, 0.9, 0.9],
        0,
        [0, 0],
      );
      const merah = rnd() < 0.6 ? R(0.4, 1) : 0,
        kl = R(0.8, 1.15),
        m0 = 20;
      for (let i = 0; i < m0; i++) {
        const d = arah(i * 2.4 + R(-0.4, 0.4), Math.asin(jepit(1 - (1.7 * (i + rnd())) / m0, -1, 1))),
          q = c.clone().addScaledVector(d, r * R(0.45, 1.12)),
          u = V(R(-1, 1), R(-0.5, 0.5), R(-1, 1)).cross(d).normalize(),
          v = d.clone().cross(u).normalize(),
          tl = R(-0.9, 1.1),
          e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)),
          s = R(0.17, 0.25),
          m = d.clone().addScaledVector(
            q
              .clone()
              .sub(V(0, 0.45, 0))
              .normalize(),
            0.8,
          );
        m.y += 0.35;
        m.x += R(-0.25, 0.25);
        m.z += R(-0.25, 0.25);
        m.normalize();
        const k = kl * R(0.8, 1.2) * 1.75,
          md = merah * jepit(d.y + 0.75) * R(0.45, 1.2),
          w = [k * (1.1 + 0.9 * md), k * (0.98 - 0.42 * md), k * (0.9 - 0.25 * md)];
        if (i % 3 === 0)
          rantai(
            h,
            q.clone(),
            d.clone().addScaledVector(UP, 0.5).normalize(),
            UP.clone().addScaledVector(d, 0.3).normalize(),
            R(0.07, 0.14),
            7,
            0.036,
            w,
            () => m,
            bebas,
          );
        kartu(o, q.addScaledVector(e, -s / 2), e.multiplyScalar(s), v.multiplyScalar(s / 2), 'lebar', () => m, w, {
          goyang: 0.004,
          isi: 0.5,
        });
      }
    });
    teduh(o, 0.09, 0.3, 0.26);
    h.s = o.s;
    teduh(h, 0.09, 0.3, 0.26);
    h.p.forEach((_, i) => {
      if (i % 3 === 0) {
        h.a[(i / 3) * 2 + 1] *= 0.25;
      }
    });
    const dekat = { ...h, jauh: 9 };
    o.dekat = dekat;
    return geo(o);
  };
  const telurBulat = n => {
    const o = rig(),
      [x, y, w, h] = REG.perdu,
      S = 14,
      K = 9,
      jari = t => 0.42 * Math.pow(sin(PI * Math.pow(0.07 + 0.925 * t, 0.8)), 0.62),
      N = (a, t) => V(cos(a), (t - 0.4) * 1.9, sin(a)).normalize();
    for (let i = 0; i <= K; i++)
      for (let j = 0; j <= S; j++) {
        const t = i / K,
          a = (j / S) * 2 * PI,
          r = jari(t) * 0.88,
          m = N(a, t);
        o.p.push(cos(a) * r, 0.02 + t * 0.93, sin(a) * r);
        o.n.push(m.x, m.y, m.z);
        o.u.push((x + 70 + 116 * (j & 1)) / AW, (y + 70 + 116 * (i & 1)) / AH);
        o.c.push(0.55, 0.55, 0.5);
        o.a.push(1, 0);
      }
    for (let i = 0; i < K; i++)
      for (let j = 0; j < S; j++) {
        const q = i * (S + 1) + j;
        o.i.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2);
      }
    for (let i = 0; i < n; i++) {
      const t = Math.pow((i + rnd()) / n, 0.92),
        a = i * 2.39996,
        r = jari(t) * R(0.84, 1),
        m = N(a, t),
        q = V(cos(a) * r, 0.02 + t * 0.95, sin(a) * r),
        u = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(m).normalize(),
        v = m.clone().cross(u),
        tl = R(-1.1, 1.1),
        e = u.multiplyScalar(cos(tl)).addScaledVector(m, sin(tl)),
        s = R(0.13, 0.2),
        k = R(0.8, 1.14),
        muda = rnd() < 0.04 + 0.42 * t * t * t ? R(0.3, 0.9) : 0;
      m.x += R(-0.3, 0.3);
      m.y += R(-0.3, 0.3);
      m.z += R(-0.3, 0.3);
      m.normalize();
      kartu(
        o,
        q.addScaledVector(e, -s / 2),
        e.multiplyScalar(s),
        v.multiplyScalar(s / 2),
        'perdu',
        () => m,
        [k * (1 + 0.5 * muda), k * (1 - 0.2 * muda), k * R(0.85, 1.05) * (1 - 0.25 * muda)],
        { goyang: 0.003, isi: 0.6 },
      );
    }
    for (let v = 0; v < o.p.length / 3; v++) {
      const t = o.p[v * 3 + 1],
        k = 0.42 + 0.62 * Math.pow(jepit(t), 0.7);
      for (let c = 0; c < 3; c++) o.c[v * 3 + c] *= k;
    }
    if (!hemat) {
      const s1 = bekal.seed;
      bekal.seed = 881;
      for (let i = 0; i < 85; i++) {
        const t = Math.pow(rnd(), 0.6),
          a = R(0, 6.3),
          r = jari(t) * R(0.92, 1.06),
          m = N(a, t),
          e = m
            .clone()
            .addScaledVector(UP, R(0.3, 1.3))
            .addScaledVector(V(R(-1, 1), 0, R(-1, 1)), 0.4)
            .normalize(),
          s = R(0.1, 0.22) * (0.7 + 0.5 * t),
          l = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(e).normalize(),
          k = R(0.7, 1.25) * (0.55 + 0.5 * t),
          md = t > 0.55 && rnd() < 0.5 ? R(0.3, 1) : 0;
        kartu(
          o,
          V(cos(a) * r, 0.02 + t * 0.93, sin(a) * r).addScaledVector(e, -s * 0.35),
          e.multiplyScalar(s),
          l.multiplyScalar(s * R(0.28, 0.5)),
          'perdu',
          () => m,
          [k * (1 + 0.7 * md), k * (1 - 0.1 * md), k * (1 - 0.35 * md)],
          { goyang: 0.008, isi: 0.3 },
        );
      }
      bekal.seed = s1;
    } // tunas liar yang belum dipangkas; daun dan tunas dijaga di bawah 340 kartu supaya tetap berkurang lambat (tampilan/jarak/)
    return geo(o);
  };

  return { telur };
}
