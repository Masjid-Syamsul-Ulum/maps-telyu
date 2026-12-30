// Pohon ketapang, dan bagian yang dipakai pohon lain: rantai, kakiPohon, tajukN.
export function bentukKetapang(bekal) {
  const { T, pipa, R, rnd, PI, cos, sin, V, kartu, rig, UP, hemat, pada, jepit, jalur, tuju, geo, teduh } = bekal;
  // ---------- helai satu per satu untuk pohon yang tepat di depan mata (hanya Tinggi dan Ultra): ranting kecil,
  // helai terlipat di tulangnya dan melengkung, tiap helai menghadap ke arahnya sendiri
  const rantai = (h, b, d, up, L, n, pj, k, nf, lob) => {
    const T0 = new T.Vector3().crossVectors(d, up).normalize(),
      v0 = h.p.length / 3;
    h.lob = lob;
    pipa(
      h,
      [
        b,
        b
          .clone()
          .addScaledVector(d, L * 0.5)
          .addScaledVector(up, L * 0.05),
        b.clone().addScaledVector(d, L),
      ],
      Math.max(pj * 0.035, 0.003),
      Math.max(pj * 0.014, 0.0018),
      3,
      'kulit1',
      [0.8, 0.85, 0.7],
      0.02,
    );
    while (h.v.length < (h.p.length / 3) * 3) h.v.push(b.x, b.y, b.z);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / n,
        s = i % 2 ? 1 : -1,
        q = b
          .clone()
          .addScaledVector(d, L * t)
          .addScaledVector(up, L * 0.2 * t * (1 - t)),
        ujung = i > n - 2,
        e = d
          .clone()
          .multiplyScalar(ujung ? 1 : R(0.35, 0.8))
          .addScaledVector(T0, s * (ujung ? 0.15 : R(0.5, 0.95)))
          .addScaledVector(up, R(-0.25, 0.45))
          .normalize(),
        pl = pj * R(0.7, 1.2),
        lb = pl * R(0.17, 0.24),
        w = new T.Vector3().crossVectors(e, up).normalize().applyAxisAngle(e, R(-0.7, 0.7)),
        at = new T.Vector3().crossVectors(w, e).normalize(),
        m = nf(q.x, q.y, q.z),
        kk = R(0.72, 1.25),
        q0 = h.p.length / 3,
        un = 1 + rnd() * 0.98,
        turun = R(0.1, 0.42);
      for (let j = 0; j < 3; j++) {
        const a = j / 2,
          c = q
            .clone()
            .addScaledVector(e, pl * a)
            .addScaledVector(at, -pl * turun * a * a);
        for (const x of [-1, 0, 1]) {
          const g = c
              .clone()
              .addScaledVector(w, x * lb)
              .addScaledVector(at, Math.abs(x) * lb * 0.45),
            nn = m
              .clone()
              .multiplyScalar(0.7)
              .addScaledVector(at, 0.8)
              .addScaledVector(w, -x * 0.35)
              .addScaledVector(e, 0.5 * (a - 0.4))
              .normalize();
          h.p.push(g.x, g.y, g.z);
          h.n.push(nn.x, nn.y, nn.z);
          h.u.push(2 + a, 2 + (x + 1) / 2);
          h.c.push(k[0] * kk, k[1] * kk, k[2] * kk);
          h.a.push(un, 0.02 + 0.012 * a);
          h.v.push(q.x, q.y, q.z);
          h.l.push(...lob, 0);
        }
      }
      for (let j = 0; j < 2; j++)
        for (let x = 0; x < 2; x++) {
          const c = q0 + j * 3 + x;
          h.i.push(c, c + 3, c + 1, c + 1, c + 3, c + 4);
        }
    }
  };
  // kaki pohon: tanah teduh berserasah (lingkaran datar, gambarnya dihitung di tampilan/daun-foto.js) dan gulma yang tumbuh di sekitarnya
  const kakiPohon = (o, r, n, H = 0.34) => {
    const b = o.p.length / 3,
      lob = [0, 0, 0, 1];
    o.lob = lob;
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * PI * 2,
        x = i ? cos(a) * r : 0,
        z = i ? sin(a) * r : 0;
      o.p.push(x, i ? 0.012 : 0.05, z);
      o.n.push(0, 1, 0);
      o.u.push(-4 + (x / r) * 0.4, 0.412 + ((z / r) * 1.6) / 200);
      o.c.push(1, 1, 1);
      o.a.push(0, 0);
      o.l.push(...lob, 0);
      if (i) o.i.push(b, b + i, b + (i % 14) + 1);
    }
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + R(-0.6, 0.6),
        d = r * R(0.16, 0.95),
        s = H * R(0.4, 1.25),
        f = V(R(-0.3, 0.3) * s, s, R(-0.3, 0.3) * s),
        t = R(0, 6.3),
        g = ['gulma', 'gulma', 'pita', 'heli', 'gulma', 'tunas'][i % 6],
        k = R(1.5, 2.5);
      kartu(
        o,
        V(cos(a) * d, -0.02, sin(a) * d),
        f,
        V(cos(t) * s * 0.55, 0, sin(t) * s * 0.55),
        g,
        tajukN(0, -0.6, 0, 0.9, 0.4),
        g === 'heli' ? [k * 0.7, k * 0.66, k * 0.7] : [k * 1.05, k, k * 0.8],
        { sisi: g === 'tunas' ? 'T' : 'B', goyang: 0.02, kb: 0.45, isi: 0.1 },
      );
    }
  };
  // normal tajuk: keluar dari pusat dan condong ke atas, dengan sedikit acak per kartu
  const tajukN = (cx, cy, cz, naik, jt) => {
    const a = R(-jt, jt),
      b = R(-jt, jt),
      c = R(-jt, jt);
    return (x, y, z) => {
      const n = V(x - cx, (y - cy) * 0.8, z - cz).normalize();
      n.x += a;
      n.y += naik + b;
      n.z += c;
      return n.normalize();
    };
  };

  // ---------- ketapang kencana: batang lurus ramping, lengan panjang nyaris lurus naik ke luar dan meruncing seperti bulu.
  // Ranting pendek berselang-seling ke samping dan tunas tegak di atas lengan; langit terlihat di antara lengan.
  const ketapang = ({
    fork,
    arms,
    rb = 0.07,
    puncak = 0,
    jarak = 0.19,
    L = 0.5,
    tabung = true,
    sek = 0.17,
    lean = 0.03,
    lebar = 0.38,
    awal = 0.08,
    pekat = 0.34,
    dasar = 0.28,
    liuk = 0.045,
    lurus = 0,
  }) => {
    const o = rig(),
      lx = R(-1, 1) * lean * fork,
      lz = R(-1, 1) * lean * fork,
      atas = puncak || Math.max(0.3, ...arms.map(a => a[0])),
      B = [
        V(0, -0.04, 0),
        V(lx * 0.15 + 0.01, fork * 0.3, lz * 0.15),
        V(lx * 0.5 - 0.015, fork * 0.65, lz * 0.5 + 0.012),
        V(lx, fork, lz),
        V(lx * 1.25, fork + atas + 0.02, lz * 1.25),
      ];
    pipa(o, B, rb, rb * 0.5, 8);
    const N = tajukN(lx, fork - 0.4, lz, 1.05, 0.34),
      kipas = (p, d, l, rebah, k0 = 1) => {
        const u = UP.clone()
            .addScaledVector(d, -d.y)
            .normalize()
            .applyAxisAngle(d, R(-0.5, 0.5) + (rebah === 2 ? 1.4 : rebah ? (rnd() < 0.5 ? 1 : -1) * 1.4 : 0)),
          k = R(0.82, 1.16) * k0;
        const j = (rnd() * 8) | 0,
          w = [k * R(0.94, 1.06), k, k * R(0.9, 1.04)];
        if (hemat) return kartu(o, p, d.multiplyScalar(l), u.multiplyScalar(-l * 0.35), 'ket' + j, N, w);
        // satu ranting = dua gugus kecil berselang-seling, supaya helainya seukuran daun ketapang kencana yang asli
        for (const [m, t, s] of [
          [0, 0.3, 0.68],
          [0.4, -0.34, 0.64],
        ]) {
          const e = d.clone().applyAxisAngle(u, j & 1 ? t : -t),
            g = u.clone().applyAxisAngle(d, t);
          kartu(
            o,
            p.clone().addScaledVector(d, l * m),
            e.multiplyScalar(l * s * 1.16),
            g.multiplyScalar(-l * s * 0.31),
            'ket' + (m ? (j + 3) & 7 : j),
            N,
            w,
          );
        }
      };
    for (const [dh, yaw, el, LL] of arms) {
      const p0 = dh < 0 ? pada(B.slice(0, 4), jepit(1 + dh / fork, 0, 0.99)) : V(lx, fork + dh, lz),
        P = jalur(p0, yaw, (el > 0.6 ? 0.6 + (el - 0.6) * 0.42 : el) - 0.02, LL, 7, 0.12, liuk);
      pipa(o, P, rb * 0.36 * Math.sqrt(LL / 3) + 0.005, 0.004, 5, 'kulit1', [1, 1, 1], 0.006);
      let j = (rnd() * 6) | 0;
      for (let d = LL * awal + 0.08; d < LL * 0.96; d += sek * R(0.8, 1.2) * (1 - (0.25 * d) / LL), j++) {
        const t = d / LL,
          q = pada(P, t),
          D = tuju(P, t),
          lb = V(-D.z, 0, D.x).normalize(),
          tegak = j % 5 < 2,
          s = j % 2 ? 1 : -1,
          kecil = 1 - 0.36 * t,
          E = D.clone();
        let l2;
        if (tegak) {
          l2 = R(0.24, 0.74) * Math.pow(1 - t, 0.6) + 0.08;
          E.multiplyScalar(R(0.5, 1)).addScaledVector(lb, R(-0.45, 0.45));
          E.y += R(0.23, 0.39);
        } else {
          l2 = LL * lebar * Math.pow(1 - t, 0.6) * Math.min(1, 0.4 + t * 1.7) * R(0.55, 1.25) + 0.04;
          const sud = R(0.6, 1.05);
          E.multiplyScalar(cos(sud)).addScaledVector(lb, s * sin(sud));
          E.y += R(-0.06, 0.28);
        }
        E.normalize();
        if (tabung && l2 > 0.6)
          pipa(
            o,
            [q, q.clone().addScaledVector(E, l2)],
            0.004 + 0.006 * l2,
            0.003,
            3,
            'kulit1',
            [0.95, 0.95, 0.95],
            0.008,
          );
        for (let a = 0.02, i = j; a < l2 - 0.08; a += jarak * R(0.8, 1.2), i++) {
          const z = i % 2 ? 1 : -1,
            le = V(-E.z, 0, E.x).normalize(),
            f = E.clone()
              .multiplyScalar(R(0.75, 1))
              .addScaledVector(le, z * R(0.25, 0.75));
          f.y += R(-0.06, 0.3);
          kipas(
            q.clone().addScaledVector(E, a),
            f.normalize(),
            L * R(0.76, 1.06) * kecil,
            tegak ? i % 3 === 0 || (i % 3 === 1 && 2) : i % 6 > 0,
            0.92,
          );
        }
        kipas(
          q.clone().addScaledVector(E, Math.max(0, l2 - 0.1)),
          E.clone(),
          L * R(0.7, 0.96) * kecil,
          !tegak && j % 4 > 0,
          1.06,
        );
      }
      // ujung lengan makin tipis
      for (let d = LL * 0.62, i = 0; d < LL; d += 0.15 * R(0.8, 1.2), i++) {
        const t = d / LL,
          D = tuju(P, t),
          le = V(-D.z, 0, D.x).normalize(),
          f = D.clone().addScaledVector(le, (i % 2 ? 1 : -1) * R(0.05, 0.4));
        f.y += R(0, 0.25);
        kipas(pada(P, Math.min(t, 0.985)), f.normalize(), L * R(0.6, 0.8) * (1.25 - 0.9 * t), i % 2 === 0, 1.05);
      }
      kipas(pada(P, 0.97), tuju(P, 1), L * 0.34, false, 1.1);
    }
    return geo(teduh(o, 0.3, pekat, dasar));
  };
  // lengan yang letaknya diukur dari satu bingkai: [tinggi dari cabang, sudut di bidang gambar (0 kanan, 90 ke arah kamera), elevasi, panjang]
  const ukuran = (yaw0, A) => A.map(([h, f, e, l]) => [h, ((yaw0 + f) * PI) / 180, e, l]);
  // lapisan lengan: [tinggi dari cabang, jumlah, elevasi, panjang]
  const lengan = (lap, y0 = R(0, 6.3)) => {
    const A = [];
    for (const [h, n, el, l] of lap) {
      for (let i = 0; i < n; i++)
        A.push([h + R(-0.06, 0.1), y0 + (i * 2 * PI) / n + R(-0.24, 0.24), el + R(-0.09, 0.09), l * R(0.86, 1.12)]);
      y0 += PI / n + R(-0.3, 0.3);
    }
    return A;
  };

  return { tajukN, rantai, kakiPohon, ketapang, ukuran, lengan };
}
