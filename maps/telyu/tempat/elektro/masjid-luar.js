// Bagian luar Masjid Syamsul Ulum yang dirinci dari foto 360: tempat wudu yang bisa dimasuki, kaki dan kisi jendela runcing,
// serta tulisan batas suci di lantai aula.
//   const L = luar({ hp, D, F, C, muka, petak, kotak, titik3, undi, semai });   semai dari masjid-rincian.js
//   L.jendela(f, u, w, v0, vb, vp, kaki)   tambahan untuk satu jendela runcing; kaki = ujung bawah lis tegaknya
//   L.batasSuci(), L.wudu({ BATU, KAYU, LIS })
export function luar({ hp, D, F, C, muka, petak, kotak, titik3, undi, semai }) {
  // lis tegak jendela turun melewati ambangnya; di dalam kaca ada kusen coklat dan kisi kayu di puncaknya
  function jendela(f, u, w, v0, vb, vp, kaki) {
    for (const s of [-1, 1]) f.kotak(u + s * (w / 2) - 0.06, u + s * (w / 2) + 0.06, kaki, v0, 0.14, '#e6e2d6');
    // kepala lis lebih tebal sampai sedikit di bawah bahu, lalu mengecil
    for (const s of [-1, 1])
      f.kotak(u + s * (w / 2 + 0.03) - 0.08, u + s * (w / 2 + 0.03) + 0.08, vb - 0.5, vb, 0.2, '#e6e2d6');
    const v = vb - 0.22,
      e = w / 2 - 0.05,
      q = [
        [u - e, v],
        [u + e, v],
        [u + e, vb],
        [u, vp - 0.06],
        [u - e, vb],
      ];
    D.bidang(
      'anyam',
      q.map(([a, y]) => F.L3(f, a, 0.055, y)),
      f.N,
      C('#8a4a2c'),
      { uv: q.map(([a, y]) => [(a - u) / 0.2, (y - v) / 0.2]) },
    );
    const palang = (a, b) => D.balok(F.L3(f, ...a), F.L3(f, ...b), 0.06, '#7c3f27');
    palang([u - e, 0.06, v], [u + e, 0.06, v]);
    palang([u - e, 0.06, v0 + 0.08], [u + e, 0.06, v0 + 0.08]);
    for (const a of w > 1 ? [-e, -w * 0.17, w * 0.17, e] : [-e, e])
      f.kotak(u + a - 0.03, u + a + 0.03, v0 + 0.05, v, 0.09, '#7c3f27');
  }

  // SUCI ditulis di lantai, terbaca dari arah luar tempat suci
  const lantai = (u, t, arah, warna, y, l = 1.5, h = 0.42) => {
    // arah: 1 dibaca dari timur, 2 dari utara, 3 dari selatan
    const [a, b] = { 1: [[1, 0], [0, 1]], 2: [[0, -1], [1, 0]], 3: [[0, 1], [-1, 0]] }[arah], // prettier-ignore
      P = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([p, q]) => titik3(u + (a[0] * p * l + b[0] * q * h) / 2, t + (a[1] * p * l + b[1] * q * h) / 2, y));
    F.tulis(null, 0, l, 0, h, { teks: ['SUCI'], warna, tebal: 700 }, { titik: 110, P, N: [0, 1, 0] });
  };
  function batasSuci() {
    // lajur teraso merah muda di kaki undakan timur
    if (hp) kotak(-7.8, 7.8, 18.42, 18.95, 0.13, 0.158, '#b8968a');
    if (hp) return;
    for (const u of [-5.4, 0, 5.4]) lantai(u, 18.4, 1, '#4a3c38', 0.166, 0.95, 0.34);
    for (const u of [-10, -3.4, 3.4, 10]) lantai(u, 42.05, 1, '#cfd6c9', 0.145);
    for (const t of [26, 34.8, 39.2]) lantai(-13.2, t, 3, '#cfd6c9', 0.145);
  }

  // tempat wudu untuk HP dan Ringan (yang rinci di masjid-wudu.js): dinding luar, dua ruang di balik panel kayu, dan lajur depan yang menghadap aula
  function wudu({ BATU, KAYU, LIS }) {
    const [u0, u1, t0, t1] = [15.6, 20.6, 27, 42.5],
      [a, b] = [32.4, 38.2], // bukaan ke aula
      m = (a + b) / 2,
      H = 3.7,
      Y = 0.16,
      p = petak(u0, u1, t0, t1),
      HIJAU = '#a5b1a8',
      PUTIH = '#dfe3df',
      UBIN = '#6d7073',
      tembok = (q, y0, y1, w) => kotak(...q, y0, y1, w, { atap: false }),
      lapis = (f, x0, x1, y0, y1, w, maju = 0.02) => f(x0, x1, y0, y1, w, { b: 'tembok', maju });
    // lantai dan dinding tebal 0,2 m
    kotak(u0 - 0.9, u1, t0, t1, 0, Y, '#a3a5a4');
    tembok([u1 - 0.2, u1, t0, t1], 0, H, HIJAU);
    tembok([u0, u1 - 0.2, t0, t0 + 0.2], 0, H, BATU);
    tembok([u0, u1 - 0.2, t1 - 0.2, t1], 0, H, BATU);
    tembok([u0, u0 + 0.2, t0 + 0.2, a], 0, H, PUTIH);
    tembok([u0, u0 + 0.2, b, t1 - 0.2], 0, H, PUTIH);
    // sekat ruang kiri dan kanan, dan panel kayu yang menutup pandangan dari aula
    tembok([u0 + 1.7, u1 - 0.2, m - 0.1, m + 0.1], Y, H, UBIN);
    tembok([u0 + 1.55, u0 + 1.7, m - 1.55, m + 1.55], Y, H, '#c08850');
    const luarnya = muka(u0, u1, t0, t1);
    // ujung utara: jendela kaca kotak, dan roster bata di dua petak paling timur
    const f = luarnya.U;
    for (let i = 0; i < 5; i++) {
      const u = 0.6 + i * 3;
      F.jendela(f, u, u + 2.2, 1.9, 3.1, {
        bagi: 4,
        baris: [1, 1],
        kusen: '#d2d7d3',
        kaca: '#7d8788',
        tirai: 0,
        sela: 0.07,
      });
      f.kotak(u + 2.45, u + 2.75, 0, H, 0.12, '#b6c0b8');
      if (i < 2) {
        f(u, u + 2.2, 0.35, 1.6, '#a85a34', { maju: 0.03 });
        if (!hp)
          for (let x = 0; x < 8; x++)
            for (let y = 0; y < 5; y++)
              f(u + 0.1 + x * 0.27, u + 0.22 + x * 0.27, 0.42 + y * 0.24, 0.55 + y * 0.24, '#4b2a1c', { maju: 0.045 });
      }
    }
    // sisi dalam: ubin abu, dengan jendela terang di atas roster
    const g = muka(u1 - 0.2, u1, t0 + 0.2, t1 - 0.2).S;
    lapis(g, 0, g.L, Y, H, UBIN, 0.05); // dinding sepanjang ini bergeser 2 cm dari mukanya, jadi harus lebih maju
    for (const c of [2.6, 5.4, 9.7, 12.5]) {
      lapis(g, c - 1.1, c + 1.1, 1.95, 3.15, '#eef3f0', 0.065);
      lapis(g, c - 1.1, c + 1.1, 0.75, 1.75, '#9c5530', 0.065);
      if (hp) continue;
      for (const v of [1.92, 2.55, 3.18]) g.kotak(c - 1.13, c + 1.13, v - 0.03, v + 0.03, 0.1, '#c4ccd0');
      for (let i = 0; i < 5; i++) g.kotak(c - 1.13 + i * 0.55, c - 1.07 + i * 0.55, 1.92, 3.18, 0.1, '#c4ccd0');
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 4; j++) {
          const x = c - 0.98 + i * 0.3 + (j % 2) * 0.08;
          lapis(g, x, x + 0.13, 0.82 + j * 0.24, 0.95 + j * 0.24, '#e7c9a0', 0.08);
        }
    }
    // dinding ujung dan sekat tengah, juga abu dengan beberapa ubin lebih terang
    const samping = [
      muka(u0, u1 - 0.2, t0, t0 + 0.2).T,
      muka(u0, u1 - 0.2, t1 - 0.2, t1).B,
      muka(u0 + 1.7, u1 - 0.2, m - 0.1, m + 0.1).T,
      muka(u0 + 1.7, u1 - 0.2, m - 0.1, m + 0.1).B,
    ];
    for (const [k, s] of samping.entries()) {
      lapis(s, 0, s.L, Y, H, UBIN);
      if (hp) continue;
      for (let i = 0; i < 7; i++) {
        const x = 0.3 + undi(i, k, 31) * (s.L - 1.1),
          y = 1.75 + 0.45 * Math.floor(undi(k, i, 32) * 4);
        lapis(s, x, x + 0.6, y, y + 0.28, '#a9adb0', 0.03);
      }
      // panel kayu setinggi pinggang tempat keran, dan rak siku hitam di atasnya
      if (k > 1) continue;
      s.kotak(0.4, s.L - 0.4, Y + 0.35, 1.15, 0.06, '#a8713f');
      for (let i = 0; i < 4; i++) {
        s.kotak(0.75 + i, 0.81 + i, 0.92, 0.98, 0.2, '#c9ced0');
        gantungan(s, 0.85 + i, 1.5);
      }
    }
    for (const t of [t0 + 1.3, t0 + 2.3, t1 - 2.3, t1 - 1.3])
      kotak(18.4, 18.8, t - 0.2, t + 0.2, Y, Y + 0.38, '#85888b');
    // sisi aula: gantungan segitiga hitam di dinding putih, lajur keran bercat jingga pudar di bawahnya
    const d = luarnya.S;
    for (const [x0, x1] of [
      [0.3, a - t0 - 0.3],
      [b - t0 + 0.3, d.L - 0.3],
    ]) {
      d.kotak(x0, x1, Y, 0.95, 0.12, '#b9a595');
      d.kotak(x0, x1, 0.95, 1.02, 0.2, '#c98a55');
      if (hp) continue;
      for (let x = x0 + 0.35; x < x1; x += 0.62) d.kotak(x - 0.02, x + 0.02, 0.72, 0.76, 0.24, '#d0d4d6');
      for (let x = x0 + 0.5; x < x1 - 0.2; x += 0.95) gantungan(d, x, 1.72);
    }
    const papan = muka(u0 + 1.55, u0 + 1.7, m - 1.55, m + 1.55).S;
    if (!hp) for (const x of [1.95, 2.5]) lapis(papan, x - 0.16, x + 0.16, 1.7, 2.02, '#1f2224', 0.02);
    // lajur ubin jingga dan alas karet di antara aula dan tempat wudu
    kotak(14.1, 14.65, a - 0.2, b + 0.2, 0.02, 0.15, '#a8694a');
    if (!hp) for (let i = 0; i < 3; i++) kotak(13.1, 14, 28.4 + i * 1.35, 29.7 + i * 1.35, 0.14, 0.16, '#26282a');
    // atapnya miring, tebal di tepi, berlangit-langit kayu berlampu
    const o = D.geser(p, 1.3);
    D.plat(o, H, KAYU, { turun: true, b: hp ? 'tembok' : 'bilah' });
    D.dinding(o, H, 4.3, LIS);
    D.plat(o, 4.3, '#8f9290');
    for (const t of hp ? [31, 39.5] : [28.7, 31.2, 33.8, 36.8, 39.4, 41.2])
      for (const u of hp ? [18.2] : [16.6, 18.9])
        kotak(u - 0.12, u + 0.12, t - 0.12, t + 0.12, H - 0.04, H, '#fffaf0', { bawah: true });
    // bedeng tanaman berpembatas batu di kaki dinding utara
    kotak(u1 + 1.15, u1 + 1.3, t0, t1 - 1, 0, 0.2, '#97928a');
    kotak(u1, u1 + 1.15, t0, t1 - 1, 0, 0.08, '#4a3a2c');
    if (hp) return;
    for (let i = 0; i < 25; i++) {
      const [x, , z] = titik3(u1 + 0.5 + 0.3 * undi(i, 41), t0 + 0.6 + i * 0.56, 0);
      semai(x, z, 0.08, 9, 0.5 + 0.2 * undi(i, 42));
    }
  }
  // gantungan siku dari besi hitam, dilihat dari depan seperti segitiga
  const gantungan = (f, x, v) => {
    const q = (u, d, y) => F.L3(f, u, d, y);
    for (const e of [-0.2, 0.2]) {
      D.balok(q(x + e, 0.02, v), q(x + e, 0.24, v), 0.03, '#1d1f20');
      D.balok(q(x + e, 0.24, v), q(x + e, 0.02, v - 0.24), 0.03, '#1d1f20');
    }
    D.balok(q(x - 0.2, 0.24, v), q(x + 0.2, 0.24, v), 0.03, '#1d1f20');
  };
  return { jendela, batasSuci, wudu };
}
