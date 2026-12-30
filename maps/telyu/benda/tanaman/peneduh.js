// Pohon peneduh bertajuk gumpal dan pohon rimba.
export function bentukPeneduh(bekal) {
  const { hemat, rig, V, R, pipa, cos, sin, arah, kartu, geo, teduh, pada, jepit, rnd, UP, rantai, kakiPohon } = bekal;
  // ---------- tajuk bergumpal: gugus daun di permukaan beberapa bola
  const gumpal = ({
    H,
    Rm,
    kaki,
    reg,
    n,
    besar,
    lobus = 8,
    pipih = 0.8,
    rb = 0.1,
    kulit = 'kulit1',
    sel = 0.5,
    pekat = 0.5,
    dasar = 0.3,
    sebar = 0.56,
    k0 = 1,
    rl = [0.4, 0.54],
    isian = [0.62, 1.04],
    acakan = 0,
    cabang = 99,
    rimba = -1,
  }) => {
    if (rimba >= 0 && !hemat)
      return tajukRimba({ H, Rm, kaki, reg, n, besar, rb, kulit, sel, pekat, dasar, k0, acakan, rimba });
    // acakan: berapa angka acak yang dihabiskan. Jumlah kartu beda tiap mutu, tetapi letak pohon sesudahnya (dan peta
    // tabrakan) harus sama
    const s0 = bekal.seed;
    const o = rig(),
      hy = (H - kaki) / 2,
      cy = kaki + hy,
      B = [V(0, -0.05, 0), V(R(-0.06, 0.06), kaki * 0.5, R(-0.06, 0.06)), V(0, kaki, 0), V(0, cy, 0)],
      L = [];
    pipa(o, B, rb, rb * 0.5, 7, kulit);
    for (let i = 0; i < lobus; i++) {
      const a = i * 2.4 + R(-0.2, 0.2),
        r = i ? Rm * sebar * R(0.72, 1.12) : Rm * 0.1,
        c = V(cos(a) * r, cy + hy * (i ? R(-0.3, 0.34) : 0.4), sin(a) * r);
      L.push([c, Rm * R(...rl)]);
      if (i && i < cabang) {
        const q = V(0, kaki * R(0.85, 1.1), 0);
        pipa(
          o,
          [
            q,
            V(q.x + (c.x - q.x) * 0.34, q.y + (c.y - q.y) * R(0.5, 0.68) + 0.02 * H, q.z + (c.z - q.z) * 0.34),
            V(q.x + (c.x - q.x) * 0.74, q.y + (c.y - q.y) * 0.92, q.z + (c.z - q.z) * 0.74),
            c,
          ],
          rb * 0.5,
          0.015,
          4,
          kulit,
        );
      }
    }
    for (let i = 0; i < n; i++) {
      const [c, r] = L[i % lobus],
        d = arah(R(0, 6.3), Math.asin(R(-0.62, 1))),
        q = c.clone().add(V(d.x * r, d.y * r * pipih, d.z * r).multiplyScalar(R(...isian))),
        u = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(d).normalize(),
        v = d.clone().cross(u).normalize(),
        tl = R(-0.8, 0.8),
        e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)),
        s = besar * R(0.75, 1.2),
        m = d.clone().addScaledVector(
          q
            .clone()
            .sub(V(0, cy, 0))
            .normalize(),
          0.7,
        );
      m.y += 0.45;
      m.x += R(-0.25, 0.25);
      m.z += R(-0.25, 0.25);
      m.normalize();
      const k = k0 * R(0.86, 1.12);
      kartu(
        o,
        q.addScaledVector(e, -s / 2),
        e.multiplyScalar(s),
        v.multiplyScalar(s / 2),
        reg,
        () => m,
        [k * R(0.94, 1.06), k, k * R(0.9, 1.05)],
        { goyang: 0.02, isi: 0.5 },
      );
    }
    if (acakan) bekal.seed = (s0 + Math.imul(acakan, 0x6d2b79f5)) | 0;
    return geo(teduh(o, sel, pekat, dasar));
  };

  // pohon bergumpal yang gumpalnya bisa disusun ulang tiap pohon (tampilan/daun-foto.js): dahan bercabang dua kali, ranting
  // halus di dalam gumpal, daun di kulitnya. rimba = nomor ukuran di shader
  const tajukRimba = ({ H, Rm, kaki, reg, n, besar, rb, kulit, sel, pekat, dasar, k0, acakan, rimba }) => {
    const s0 = bekal.seed;
    bekal.seed = 7001 + rimba * 131;
    const o = rig(),
      h = rig(),
      pj = reg === 'halus' ? 0.1 : 0.125;
    h.v = [];
    let hitung = 0;
    const J = 26,
      bebas = [0, 0, 0, 1];
    o.rimba = true;
    o.lob = bebas;
    const cy = (kaki + H) / 2,
      hy = (H - kaki) / 2;
    const B = [
      V(0, -0.05, 0),
      V(R(-0.05, 0.05) * Rm * 0.3, kaki * 0.45, R(-0.05, 0.05) * Rm * 0.3),
      V(R(-0.04, 0.04) * Rm, kaki, R(-0.04, 0.04) * Rm),
      V(R(-0.05, 0.05) * Rm, cy, R(-0.05, 0.05) * Rm),
      V(0, kaki + hy * 1.45, 0),
    ];
    pipa(o, B, rb * 1.12, rb * 0.22, 8, kulit);
    const L = [];
    for (let i = 0; i < J; i++) {
      const t = (i + 0.5) / J,
        a = i * 2.39996 + R(-0.25, 0.25),
        y = -0.78 + 1.6 * t,
        r = i === J - 1 ? 0.08 : Math.sqrt(Math.max(0.05, 1 - y * y * 0.9)) * R(0.45, 0.8);
      L.push([V(cos(a) * r * Rm, cy + hy * y * 0.86, sin(a) * r * Rm), Rm * R(0.23, 0.34) * (1.08 - 0.22 * t)]);
    }
    L.forEach(([c, r], i) => {
      const kd = rimba * 64 + i,
        dari = pada(B, jepit(0.42 + (0.42 * (c.y - kaki)) / (H - kaki) + R(-0.05, 0.05), 0.44, 0.95)),
        tg = dari.clone().lerp(c, 0.5);
      tg.y -= 0.1 * dari.distanceTo(c) - R(0, 0.05) * H;
      tg.x += R(-0.05, 0.05) * Rm;
      tg.z += R(-0.05, 0.05) * Rm;
      o.lob = [c.x, c.y, c.z, 2 + kd];
      const q = [dari, tg, tg.clone().lerp(c, 0.55), c];
      pipa(o, q, rb * 0.4 * R(0.7, 1.1), rb * 0.07, 3, kulit, [1, 1, 1], 0, [0, 1]);
      o.lob = [c.x, c.y, c.z, -1 - kd];
      for (let j = 0; j < 3; j++) {
        const d = arah(j * 2.09 + R(-0.5, 0.5), R(-0.1, 1.1));
        pipa(
          o,
          [c.clone().addScaledVector(d, -0.05 * r), c.clone().addScaledVector(d, r * R(0.65, 0.78))],
          rb * 0.07 + 0.004,
          0.004,
          3,
          kulit,
          [0.9, 0.9, 0.9],
          0.01,
          [1, 1],
        );
      }
    });
    const bobot = L.map(l => l[1] ** 2),
      jml = bobot.reduce((a, b) => a + b);
    L.forEach(([c, r], i) => {
      o.lob = [c.x, c.y, c.z, -1 - rimba * 64 - i];
      const m0 = Math.round((n * bobot[i]) / jml);
      for (let j = 0; j < m0; j++) {
        const d = arah(j * 2.39996 + R(-0.5, 0.5), Math.asin(jepit(1 - (1.62 * (j + rnd())) / m0, -1, 1))),
          q = c.clone().add(V(d.x * r, d.y * r * 0.85, d.z * r).multiplyScalar(Math.min(1, R(0.48, 1.08)))),
          u = V(R(-1, 1), R(-0.45, 0.45), R(-1, 1)).cross(d).normalize(),
          v = d.clone().cross(u).normalize(),
          tl = R(-1.05, 1.05),
          e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)),
          s = besar * R(0.62, 1.22),
          m = d.clone().addScaledVector(
            q
              .clone()
              .sub(V(0, cy, 0))
              .normalize(),
            0.55,
          );
        m.y += 0.45;
        m.x += R(-0.3, 0.3);
        m.y += R(-0.2, 0.2);
        m.z += R(-0.3, 0.3);
        m.normalize();
        const k = k0 * R(0.84, 1.14);
        if (d.y > -0.45 && hitung++ % 3 === 0) {
          const s1 = bekal.seed;
          bekal.seed = hitung * 7919 + rimba;
          const up = UP.clone().addScaledVector(d, 0.4).normalize(),
            ar = d.clone().addScaledVector(e, 0.9).addScaledVector(UP, 0.15).normalize();
          rantai(
            h,
            c.clone().add(V(d.x * r, d.y * r * 0.85, d.z * r).multiplyScalar(R(0.78, 1))),
            ar,
            up,
            R(0.32, 0.6),
            7,
            pj,
            [k, k, k],
            () => m,
            o.lob,
          );
          bekal.seed = s1;
        }
        kartu(
          o,
          q.addScaledVector(e, -s / 2),
          e.multiplyScalar(s),
          v.multiplyScalar(s / 2),
          reg,
          () => m,
          [k * R(0.94, 1.06), k, k * R(0.9, 1.05)],
          { goyang: 0.02, isi: 0.5 },
        );
      }
    });
    teduh(o, sel, pekat * 0.8, dasar + 0.06);
    h.s = o.s;
    teduh(h, sel, pekat * 0.8, dasar + 0.06);
    o.dekat = { ...h, jauh: 7 + 1.8 * Rm };
    bekal.seed = 331 + rimba;
    kakiPohon(o, rimba === 1 ? 1.15 : 1.9, rimba === 1 ? 9 : 15);
    bekal.seed = acakan ? (s0 + Math.imul(acakan, 0x6d2b79f5)) | 0 : s0;
    return geo(o);
  };

  // pohon peneduh kampus: tajuk lebar bergumpal dari banyak ranting kecil. Undiannya terpisah, supaya letak tanaman lain tidak bergeser
  const peneduhHalus = () => {
    const s0 = bekal.seed;
    bekal.seed = 20261;
    const o = gumpal({
      H: 9.2,
      Rm: 5.5,
      kaki: 2.7,
      reg: 'lebar',
      n: hemat ? 260 : 900,
      besar: hemat ? 1.7 : 0.94,
      lobus: 19,
      pipih: 0.68,
      rb: 0.2,
      kulit: 'kulit2',
      sel: 0.62,
      pekat: 0.36,
      dasar: 0.24,
      sebar: 0.68,
      rl: [0.3, 0.46],
      isian: [0.55, 1.05],
      rimba: 0,
    });
    bekal.seed = s0;
    return o;
  };

  return { gumpal, peneduhHalus };
}
