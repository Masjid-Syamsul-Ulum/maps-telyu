// Atap Masjid Syamsul Ulum dari foto udara: genteng dua tingkat yang belang karena diganti sebagian demi sebagian, dak beton di
// sekelilingnya, tembok tepi, kaca limas di atas dinding kiblat, dan tandon air. Tingginya dihitung dari dua foto dengan menyamakan
// letak kameranya: dak 9,5 m, tepi genteng 11 m, patahan 14,4 m, puncak 22 m.
//   const A = atap({ hp, D, F, C, petak, kotak, titik3, undi, msu, LIS, BATU, luaran });   sesudah alat gambar masjid.js siap
//   A.tengah(), A.kiblat(), A.tandon(), A.seng(lembar)      DAK = tinggi dak, dipakai menara sudut dan tritisan
export const DAK = 9.5;

export function atap({ hp, D, F, C, petak, kotak, titik3, undi, msu, LIS, BATU, luaran }) {
  const cat = F.cat,
    MARUN = cat('#6f3a3a'),
    MERAH = cat('#b3262d'),
    MUDA = cat('#bd4f51'),
    PUCAT = cat('#b98479'),
    ABU = cat('#55524f'),
    KARAT = cat('#b0683c');

  // satu sisi atap: a = arah (0 selatan, 1 barat, 2 utara, 3 timur), x ke kanan dilihat dari luar
  const letak = (a, x, d, y) =>
      titik3(...[[-d, x], [-x, -d], [d, -x], [x, d]][a], y), // prettier-ignore
    arahnya = (a, y) => {
      const p = titik3(0, 0, 0),
        q = letak(a, 0, 1, 0);
      return [q[0] - p[0], y, q[2] - p[2]];
    };
  // warna tambalan. Sisi selatan dan sudut barat daya mengikuti foto, sisi lain diundi dari letaknya dengan pola yang sama
  const lajur = (a, t, x) => {
    const h = undi(Math.floor(x / 1.7), a, t, 3);
    return h < 0.42 ? MUDA : h < 0.9 ? MERAH : MARUN;
  };
  function bawah(a, x, k, n) {
    if (a === 0) {
      if (x < -2.6) return k >= n - 1 && x > -7 ? KARAT : MARUN;
      return x > 9 + k * 0.25 ? MARUN : lajur(a, 1, x);
    }
    const kiri = [0, 3, -5, 2][a],
      lebar = [0, 7, 8, 9][a],
      s = x + (a === 1 ? -0.8 * k : 0);
    if (a === 1 && x > 7.5) return MARUN;
    return s > kiri && s < kiri + lebar ? lajur(a, 1, x) : a === 1 && s < -6 ? lajur(a, 2, x) : MARUN;
  }
  function atas(a, x, k, n) {
    const h = undi(Math.floor(x / 1.5), Math.floor(k / 1.6), a, 9);
    if (a === 0) {
      if (k === 0 && (x < -4.6 || (x > 2.4 && x < 5.4 && h > 0.35))) return KARAT;
      if (x > 2 && x < 5.4 && k > 0 && k < 6) return ABU;
      if (k > n - 5 && x < -0.4) return MARUN;
      if (x > 5.4) return h < 0.4 ? PUCAT : MARUN;
    } else if (k === 0 && h > 0.7) return KARAT;
    else if (a > 1 && x > -3 && x < 1 && k > 2 && k < 7) return ABU;
    return h < 0.22 ? PUCAT : h < 0.42 ? MUDA : h < 0.86 ? MERAH : MARUN;
  }
  function tingkat(R0, y0, R1, y1, n, warna, polos) {
    const ny = (R0 - R1) / (y1 - y0);
    for (let a = 0; a < 4; a++) {
      const N = arahnya(a, ny),
        P = (x, v) => {
          const r = R0 + (R1 - R0) * v;
          return letak(a, Math.max(-r, Math.min(r, x)), r, y0 + (y1 - y0) * v);
        };
      if (hp) {
        const q = [P(-R0, 0), P(R0, 0), P(R0, 1)];
        D.bidang('genteng', R1 ? [...q, P(-R0, 1)] : q, N, polos[a]);
        continue;
      }
      // petak yang ujungnya dijepit ke garis jurai, jadi antarpetak selalu rapat. Tiap baris sewarna disatukan
      const s = 0.85,
        m = Math.ceil(R0 / s);
      for (let k = 0; k < n; k++) {
        const r = R0 + ((R1 - R0) * k) / n;
        let i0 = -m;
        for (let i = -m; i < m; i++) {
          const w = warna(a, (i + 0.5) * s, k, n);
          if (i + 1 < m && warna(a, (i + 1.5) * s, k, n) === w) continue;
          const [x0, x1] = [i0 * s, (i + 1) * s];
          i0 = i + 1;
          if (x1 <= -r || x0 >= r) continue;
          const g = 0.93 + 0.14 * undi(k, i, a, 5),
            q = [P(x0, k / n), P(x1, k / n), P(x1, (k + 1) / n), P(x0, (k + 1) / n)].filter(
              (p, j, L) => Math.hypot(...p.map((v, o) => v - L[(j + 3) % 4][o])) > 1e-4,
            );
          if (q.length > 2)
            D.bidang(
              'genteng',
              q,
              N,
              w.map(v => v * g),
            );
        }
      }
      // jurai di sudut kiri sisi ini: bubungan marun, yang di barat daya tinggal adukan semennya
      const jurai = (v0, v1, w) => {
        const e = v => letak(a, -(R0 + (R1 - R0) * v), R0 + (R1 - R0) * v, y0 + (y1 - y0) * v + 0.03);
        D.balok(e(v0), e(v1), 0.2, w, { h: 0.14 });
      };
      if (a === 0 && R1 > 1) {
        jurai(0, 0.62, '#aaa396');
        jurai(0.62, 1, MERAH);
      } else jurai(0, 1, a % 2 ? MARUN : MERAH);
    }
  }

  function tengah() {
    const [E, PATAH, Y1] = [14.5, 7.72, 14.42];
    // ruang antara dak dan genteng: balok bawah, pilar pendek, dan celah gelap di belakangnya
    kotak(-12.5, 12.5, -12.5, 12.5, DAK, 11, '#3a3633', { atap: false });
    kotak(-12.7, 12.7, -12.7, 12.7, DAK, DAK + 0.42, '#9aa3a1');
    for (const e of [-12.7, -7.62, -2.54, 2.54, 7.62, 12.7])
      for (const s of hp ? [] : [-1, 1])
        for (const [u, t] of Math.abs(e) > 12
          ? [[e, s * 12.7]]
          : [
              [e, s * 12.7],
              [s * 12.7, e],
            ])
          // prettier-ignore
          kotak(u - 0.27, u + 0.27, t - 0.27, t + 0.27, DAK, 10.95, '#a3aba8', { atap: false });
    D.plat(petak(-E + 0.05, E - 0.05, -E + 0.05, E - 0.05), 10.86, '#5a3126', { turun: true });
    D.dinding(petak(-E + 0.04, E - 0.04, -E + 0.04, E - 0.04), 10.86, 11, '#8f2226');
    tingkat(E, 11, PATAH, Y1, 9, bawah, [MERAH, MERAH, MARUN, MARUN]);
    tingkat(8.04, 14.62, 0, 22, 12, atas, [MERAH, MERAH, MERAH, MARUN]);
    D.dinding(petak(-8.02, 8.02, -8.02, 8.02), 14.4, 14.63, MARUN);
    D.tabung(...msu(0, 0), 0.07, 21.9, 23.6, '#b9b4a4', { n: 6, r1: 0.03 });
  }

  // tembok tepi barat berundak ke dalam, dengan dua lekuk bundar; di balik tiap lekuk ada limas kaca di atas dinding kiblat
  function kiblat() {
    const sisi = s => {
      const g = [
        [11, -17.6],
        [9.4, -17.6],
        [9.4, -17.1],
        [6.6, -17.1],
        [6.6, -16.55],
        [6.1, -16.55],
      ];
      for (let i = 1, n = hp ? 4 : 10; i < n; i++)
        g.push([4.25 + 1.85 * Math.cos((Math.PI * i) / n), -16.55 - 0.95 * Math.sin((Math.PI * i) / n)]);
      g.push([2.4, -16.55], [1.9, -16.55], [1.9, -16.8], [0, -16.8]);
      return g.map(([u, t]) => [s * u, t]);
    };
    for (const s of [-1, 1]) {
      const g = sisi(s);
      for (let i = 0; i + 1 < g.length; i++)
        D.balok(titik3(...g[i], DAK + 0.4), titik3(...g[i + 1], DAK + 0.4), 0.18, '#a9b0af', { h: 0.8 });
      // limas kaca berangka putih
      const [u, t, r] = [s * 4.25, -15.25, 0.75],
        [y0, y1] = [DAK + 0.3, DAK + 1.25],
        p = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => titik3(u + a, t + b, y0)), // prettier-ignore
        o = titik3(u, t, y1);
      kotak(u - r, u + r, t - r, t + r, DAK, y0, '#c9cdca', { atap: false });
      p.forEach((a, i) => {
        const b = p[(i + 1) % 4],
          m = [(a[0] + b[0]) / 2 - o[0], 0.7, (a[2] + b[2]) / 2 - o[2]];
        D.bidang('kacarata', [a, b, o], m, C('#8fa3a0'));
        if (hp) return;
        D.balok(a, b, 0.07, '#dfe2e0');
        D.balok(a, o, 0.07, '#dfe2e0');
      });
    }
  }

  // dua tandon biru dan tabung saringan air di pojok barat daya
  function tandon() {
    for (const [u, t] of [
      [-17, -16.85],
      [-15.6, -16.75],
    ]) {
      const [x, z] = msu(u, t),
        n = hp ? 8 : 16,
        b = cat('#24478a');
      D.tabung(x, z, 0.6, DAK, DAK + 1.15, b, { n });
      D.tabung(x, z, 0.6, DAK + 1.15, DAK + 1.4, b, { n, r1: 0.34 });
      if (hp) continue;
      for (const y of [0.35, 0.75]) D.tabung(x, z, 0.625, DAK + y, DAK + y + 0.07, cat('#1f3d78'), { n });
      D.tabung(x, z, 0.24, DAK + 1.4, DAK + 1.46, '#20242a', { n: 12 });
    }
    if (hp) return;
    for (const t of [-15.8, -14.95]) {
      const [x, z] = msu(-17.4, t);
      D.tabung(x, z, 0.16, DAK, DAK + 0.95, '#d9dad5', { n: 10 });
      D.tabung(x, z, 0.16, DAK + 0.95, DAK + 1.05, '#d9dad5', { n: 10, r1: 0.05 });
    }
    D.balok(titik3(-17, -16.85, DAK + 1.5), titik3(-15.6, -16.75, DAK + 1.5), 0.05, '#dfe2e0');
  }

  // tembok tepi menara sudut, hanya di dua sisi luarnya
  function tepiMenara(u0, t0, HS) {
    const s = u0 > 0 ? u0 + 7 - 0.25 : u0,
      e = t0 > 0 ? t0 + 7 - 0.25 : t0;
    luaran?.menara();
    kotak(s, s + 0.25, t0, t0 + 7, DAK, HS, BATU);
    kotak(u0 > 0 ? u0 : u0 + 0.25, u0 > 0 ? u0 + 6.75 : u0 + 7, e, e + 0.25, DAK, HS, BATU);
    luaran?.dinding();
  }

  // paviliun: lembar seng gelombang miring di balik lisplang, dan dinding panelnya
  function seng(lembar, u0, u1, t0, t1, y) {
    lembar(
      [titik3(u0, t0, y + 0.62), titik3(u1, t0, y + 0.62), titik3(u1, t1, y + 0.2), titik3(u0, t1, y + 0.2)],
      [0, 1, 0],
      '#c9cac5',
    );
    D.dinding(petak(u0 + 0.1, u1 - 0.1, t0 + 0.1, t1 - 0.25), y, y + 0.2, '#3a3836');
    for (const u of [u0 + 0.05, u1 - 0.05])
      D.bidang(
        'tembok',
        [titik3(u, t0, y), titik3(u, t1, y), titik3(u, t1, y + 0.19), titik3(u, t0, y + 0.6)],
        letak(u === u0 + 0.05 ? 0 : 2, 0, 1, 0).map((v, i) => (i === 1 ? 0 : v - titik3(0, 0, 0)[i])),
        C(LIS),
      );
  }
  return { tengah, kiblat, tandon, tepiMenara, seng };
}
