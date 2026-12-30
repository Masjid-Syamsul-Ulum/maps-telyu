// Gudang dan bedeng di sekitar menara asrama. Dipakai halaman.js: badanGudang(alat) untuk dinding dan barangnya,
// atapGudang(alat) untuk atap lembar dan rincian yang tanpa bayangan

export function badanGudang({ GUDANG, HIJAU, KAIN, kotak, R, rumpun, sg, tabung }) {
  // gudang dan bedeng di sekitar menara: jendela berkusen, pintu, tritisan, talang, tambalan seng, ban dan bata penindih, barang di kaki dinding
  for (const [x, z, w, d, hd, hb, r, buka] of GUDANG) {
    if (w * d < 8) continue;
    const cs = Math.cos(r),
      sn = Math.sin(r),
      P = (u, y, v) => [x + u * cs + v * sn, y, z - u * sn + v * cs],
      hh = Math.min(hd, hb) - 0.06,
      KY = [
        [0.17, 0.11, 0.07],
        [0.21, 0.2, 0.175],
        [0.1, 0.14, 0.17],
        [0.24, 0.075, 0.05],
      ];
    if (!buka)
      for (const [ax, s, L, o] of [
        [0, 1, d, w / 2],
        [0, -1, d, w / 2],
        [1, 1, w, d / 2],
        [1, -1, w, d / 2],
      ]) {
        const Q = (q, y, e) => (ax ? P(q, y, s * (o + e)) : P(s * (o + e), y, q)),
          N = ax ? [s * sn, 0, s * cs] : [s * cs, 0, -s * sn],
          M = ax ? [cs, 0, -sn] : [sn, 0, cs],
          muka = (a, b, y0, y1, e, k, g) => sg([Q(a, y0, e), Q(b, y0, e), Q(b, y1, e), Q(a, y1, e)], N, k, g),
          kot = (a, b, y0, y1, e0, e1, k) => {
            muka(a, b, y0, y1, e1, k);
            sg([Q(a, y1, e0), Q(b, y1, e0), Q(b, y1, e1), Q(a, y1, e1)], [0, 1, 0], k);
            sg(
              [Q(a, y0, e0), Q(b, y0, e0), Q(b, y0, e1), Q(a, y0, e1)],
              [0, -1, 0],
              k.map(v => v * 0.5),
            );
            for (const [q, t] of [
              [a, -1],
              [b, 1],
            ])
              sg(
                [Q(q, y0, e0), Q(q, y0, e1), Q(q, y1, e1), Q(q, y1, e0)],
                M.map(v => v * t),
                k.map(v => v * 0.85),
              );
          };
        muka(-L / 2, L / 2, 0, 0.28 + R(0, 0.2), 0.012, [0.13, 0.12, 0.1]);
        for (let q = -L / 2 + R(0.5, 1.2); q < L / 2 - 1.3;) {
          const h = R(),
            K = KY[Math.floor(R(0, 4))];
          if (h < 0.42) {
            const b = q + R(0.75, 1.3),
              y0 = R(0.85, 1.1),
              y1 = Math.min(hh - 0.25, y0 + R(0.8, 1.05));
            muka(q, b, y0, y1, 0.015, [0.018, 0.021, 0.024]);
            if (R() < 0.5)
              muka(
                q + 0.04,
                q + (b - q) * R(0.3, 0.8),
                y0,
                y1,
                0.02,
                KAIN[Math.floor(R(0, 8))].map(v => v * 0.5),
              );
            for (const [a0, a1, c0, c1] of [
              [q - 0.07, b + 0.07, y1, y1 + 0.07],
              [q - 0.07, b + 0.07, y0 - 0.07, y0],
              [q - 0.07, q, y0, y1],
              [b, b + 0.07, y0, y1],
              [(q + b) / 2 - 0.025, (q + b) / 2 + 0.025, y0, y1],
            ])
              kot(a0, a1, c0, c1, 0, 0.09, K);
            if (R() < 0.55) {
              const e = R(0.35, 0.6);
              sg(
                [
                  Q(q - 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.12, e),
                  Q(q - 0.2, y1 + 0.12, e),
                ],
                [0, 1, 0],
                [0.26, 0.2, 0.17],
              );
              sg(
                [
                  Q(q - 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.12, e),
                  Q(q - 0.2, y1 + 0.12, e),
                ],
                [0, -1, 0],
                [0.09, 0.08, 0.07],
              );
            }
            muka(q + 0.03, q + 0.12, y0 - R(0.3, 0.75), y0 - 0.07, 0.013, [0.17, 0.155, 0.13]);
            q = b + R(0.6, 2);
          } else if (h < 0.6) {
            muka(
              q,
              q + 0.85,
              0.02,
              2.02,
              0.02,
              K.map(v => v * 0.8),
            );
            muka(
              q + 0.1,
              q + 0.75,
              1.1,
              1.85,
              0.028,
              K.map(v => v * 0.6),
            );
            for (const [a0, a1, c0, c1] of [
              [q - 0.07, q, 0, 2.02],
              [q + 0.85, q + 0.92, 0, 2.02],
              [q - 0.07, q + 0.92, 2.02, 2.1],
            ])
              kot(a0, a1, c0, c1, 0, 0.08, [0.3, 0.27, 0.22]);
            q += R(1.5, 2.6);
          } else if (h < 0.74) {
            kot(q, q + 0.08, 0, hh, 0.01, 0.09, [0.36, 0.36, 0.34]);
            q += R(0.4, 1.2);
          } else if (h < 0.88) {
            const g = R(0.16, 0.4);
            muka(q, q + R(0.4, 1.1), R(0.1, 0.9), R(1.3, hh - 0.1), 0.01, [g, g * 0.96, g * 0.86]);
            q += R(0.8, 1.6);
          } else {
            const [X, , Z] = Q(q, 0, R(0.4, 0.8));
            R() < 0.5
              ? tabung(
                  X,
                  Z,
                  0.28,
                  0,
                  0.85,
                  [
                    [0.045, 0.09, 0.17],
                    [0.23, 0.075, 0.035],
                    [0.1, 0.1, 0.1],
                  ][Math.floor(R(0, 3))],
                )
              : kotak(X, Z, R(0.4, 1.1), R(0.3, 0.6), 0, R(0.2, 0.9), r + R(-0.3, 0.3), KY[Math.floor(R(0, 4))]);
            q += R(0.8, 2);
          }
        }
        for (let q = -L / 2; q < L / 2; q += R(0.5, 1.9)) {
          const [X, , Z] = Q(q, 0, R(0.12, 0.35));
          rumpun(X, Z, 0, R(0.15, 0.5), 6, HIJAU[Math.floor(R(0, 3))]);
        }
      }
    // atap miring dari hd ke hb: lembar tambalan, penindih, talang
    const Y = u => hd + ((hb - hd) * (u + w / 2 + 0.32)) / (w + 0.64);
    for (let i = 0, m = 2 + Math.floor((w * d) / 16); i < m; i++) {
      const lb = R(0.75, 0.9),
        pj = R(1.1, 2.4),
        u = R(-w / 2 + pj / 2, w / 2 - pj / 2),
        v = R(-d / 2 + 0.5, d / 2 - 0.5),
        q = R(-0.05, 0.05),
        K = [
          [0.2, 0.095, 0.06],
          [0.36, 0.36, 0.35],
          [0.27, 0.19, 0.15],
          [0.15, 0.13, 0.12],
          [0.42, 0.43, 0.43],
        ][Math.floor(R(0, 5))],
        e = (a, b) => {
          const U = u + (a * pj) / 2,
            V = v + (b * lb) / 2 + q * a;
          const p = P(U, Y(U) + 0.045 + i * 0.002, V);
          return p;
        };
      sg([e(-1, -1), e(1, -1), e(1, 1), e(-1, 1)], [0, 1, 0], K, [1, 0.8, 0.9, 1.1]);
      const h2 = R();
      if (h2 < 0.45) {
        const [X, y, Z] = P(
          u + (h2 - 0.22) * pj * 0.7,
          Y(u + (h2 - 0.22) * pj * 0.7) + 0.04,
          v + (R() - 0.5) * lb * 0.6,
        );
        R() < 0.5
          ? kotak(X, Z, 0.2, 0.1, y, y + 0.12, R(0, 3), [0.28, 0.11, 0.07])
          : kotak(X, Z, R(0.7, 1.6), 0.07, y, y + 0.1, r + 1.57 + R(-0.2, 0.2), [0.22, 0.16, 0.1]);
      }
    }
  }
}

export function atapGudang({ bilah, GUDANG, KARAT, lembaran, R, sg, tabung, TUA }) {
  GUDANG.forEach(([x, z, w, d, hd, hb, r, buka, sel], no) => {
    if (w * d < 8) return;
    const pucat = buka && sel === 1 && x < 0; // atap seng di antara asrama masih kelabu, karatnya sedikit (foto drone)
    const cs = Math.cos(r),
      sn = Math.sin(r),
      P = (u, y, v) => [x + u * cs + v * sn, y, z - u * sn + v * cs],
      o = 0.34,
      tg = hd > hb ? 1 : -1,
      L = w + 2 * o,
      turun = Math.abs(hd - hb) / L,
      dasar = TUA[(no * 3 + 1) % 4],
      hh = Math.min(hd, hb) - 0.06;
    lembaran(
      (u, v, t) => P(tg * (u - w / 2 - o), Math.max(hd, hb) + 0.075 - turun * u + t, v - d / 2 - o),
      L,
      d + 2 * o,
      pucat ? [0.3, 0.3, 0.285] : dasar,
      pucat ? 0.03 : [0.1, 0.42, 0.22, 0.62][no % 4],
      pucat ? 0.3 : 1,
      pucat,
    );
    // kasau kayu menjulur di bawah tepi rendah
    for (let v = -d / 2; v <= d / 2 + 0.1; v += d / Math.max(2, Math.round(d / 1.3)))
      bilah(
        P(tg * (w / 2 - 0.1), Math.min(hd, hb) - 0.05 + turun * 0.4, v),
        P(tg * (w / 2 + o + 0.05), Math.min(hd, hb) - 0.06, v),
        0.06,
        [0.13, 0.095, 0.065],
      );
    if (buka) return;
    for (const [ax, s2] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
    ]) {
      const Ls = ax ? w : d,
        o2 = ax ? d / 2 : w / 2,
        Q = (q, y, e) => (ax ? P(q, y, s2 * (o2 + e)) : P(s2 * (o2 + e), y, q)),
        N = ax ? [s2 * sn, 0, s2 * cs] : [s2 * cs, 0, -s2 * sn],
        M = ax ? [cs, 0, -sn] : [sn, 0, cs],
        bid = (a, b, y0, y1, e, k, g) => sg([Q(a, y0, e), Q(b, y0, e), Q(b, y1, e), Q(a, y1, e)], N, k, g);
      if (no % 3 === 1) {
        // bata telanjang berangka beton: baris bata belang, siar tebal, kolom dan ring balok semen
        for (let y = 0; y < hh; y += 0.16)
          for (let q = -Ls / 2; q < Ls / 2 - 0.01;) {
            const b = Math.min(Ls / 2, q + R(0.4, 1.9)),
              k = R(0.72, 1.2);
            bid(q, b, y, Math.min(hh, y + 0.148), 0.0135, [0.108 * k, 0.064 * k, 0.049 * k]);
            q = b;
          }
        bid(-Ls / 2, Ls / 2, 0, hh, 0.0115, [0.115, 0.092, 0.076]);
        for (let q = -Ls / 2, m = Math.max(1, Math.round(Ls / 2.7)), i = 0; i <= m; i++) {
          const u = q + (Ls * i) / m,
            k = R(0.17, 0.23);
          bid(
            Math.max(-Ls / 2, u - 0.11),
            Math.min(Ls / 2, u + 0.11),
            0,
            hh,
            0.02,
            [k, k * 0.98, k * 0.93],
            [0.7, 0.7, 1, 1],
          );
        }
        bid(-Ls / 2, Ls / 2, hh - 0.22, hh, 0.022, [0.2, 0.197, 0.187]);
      }
      if (R() < 0.62) {
        // ambang pintu terbuka: ruang gelap, kusen, daun pintu yang berhenti di sudut sembarang
        const a = R(-Ls / 2 + 0.4, Ls / 2 - 1.5),
          b = a + R(0.82, 1.05),
          t = Math.min(2.02, hh - 0.12),
          k = [
            [0.15, 0.1, 0.065],
            [0.1, 0.15, 0.18],
            [0.21, 0.19, 0.16],
            [0.075, 0.11, 0.085],
          ][Math.floor(R(0, 4))];
        bid(a, b, 0.02, t, 0.055, [0.012, 0.011, 0.01], [2.6, 2.2, 0.6, 0.6]);
        for (const u of [a - 0.035, b + 0.035]) bilah(Q(u, 0, 0.06), Q(u, t, 0.06), 0.07, k);
        bilah(Q(a - 0.07, t, 0.06), Q(b + 0.07, t, 0.06), 0.07, k);
        const th = R(0.7, 2.3),
          l = b - a - 0.03,
          E = (f, y) => {
            const g = Q(a + Math.cos(th) * l * f, y, 0.07 + Math.sin(th) * l * f);
            return g;
          },
          Nd = [0, 1, 2].map(i => N[i] * Math.cos(th) - M[i] * Math.sin(th));
        for (const e of [1, -1]) {
          sg(
            [E(0, 0.04), E(1, 0.02), E(1, t - 0.03), E(0, t - 0.02)],
            Nd.map(v => v * e),
            k,
            [0.65, 0.65, 1, 1],
          );
        }
      }
      for (let m = 0, nm = Math.floor(R(0, 3.4)); m < nm; m++) {
        const u = R(-Ls / 2 + 0.4, Ls / 2 - 0.6),
          h = R(),
          e = R(0.35, 0.75),
          t = Math.min(hh - 0.1, R(1.5, 2.5));
        if (h < 0.42)
          for (let i = 0, ni = 2 + Math.floor(R(0, 4)); i < ni; i++) {
            const g = u + i * R(0.07, 0.22),
              y = t * R(0.72, 1.1),
              k = R(0.7, 1.2);
            bilah(
              Q(g, 0, e + R(-0.1, 0.1)),
              Q(g + R(-0.25, 0.25), y, 0.06),
              R(0.05, 0.14),
              [0.2 * k, 0.15 * k, 0.095 * k],
              0.03,
            );
          } // papan dan bambu
        else if (h < 0.66) {
          const w2 = R(0.7, 0.9),
            k = R() < 0.5 ? KARAT[0] : TUA[2];
          for (let i = 0; i < 8; i++) {
            const a = u + (w2 * i) / 8,
              b = u + (w2 * (i + 1)) / 8,
              up = i % 2;
            sg(
              [
                Q(a, 0, e + (up ? 0.04 : 0)),
                Q(b, 0, e + (up ? 0 : 0.04)),
                Q(b, t, 0.05 + (up ? 0 : 0.04)),
                Q(a, t, 0.05 + (up ? 0.04 : 0)),
              ],
              N.map((v, z) => v * 0.8 + M[z] * (up ? -0.5 : 0.5)),
              k,
              [0.7, 0.7, 1.1, 1.1],
            );
          }
        } // lembar seng
        else if (h < 0.84) {
          for (const g of [0, 0.42]) bilah(Q(u + g, 0, e), Q(u + g, t + 0.3, 0.05), 0.05, [0.24, 0.185, 0.11]);
          for (let y = 0.3; y < t; y += 0.33)
            bilah(
              Q(u, y, e - ((e - 0.05) * y) / (t + 0.3)),
              Q(u + 0.42, y, e - ((e - 0.05) * y) / (t + 0.3)),
              0.035,
              [0.22, 0.17, 0.1],
            );
        } // tangga bambu
        else {
          const [X, , Z] = Q(u, 0, 0.4);
          for (let i = 0; i < 4; i++)
            tabung(
              X,
              Z,
              0.3,
              i * 0.17,
              i * 0.17 + 0.15,
              [0.028, 0.028, 0.029].map(v => v * R(0.8, 1.7)),
              0.3,
              10,
            );
        }
      }
    }
  });
}
