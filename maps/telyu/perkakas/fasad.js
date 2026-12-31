// Alat fasad dan benda khas kampus, dicocokkan dengan foto 360 dari atap mobil (30 Desember 2026). Dipakai ulang oleh semua daerah.
//
//   const F = fasad(T, D, K);                     // D = K.daerah(...)
//   for (const f of F.sisi(tapak)) F.jendela(f, 1, 4, 1, 2.8, { bagi: 4 });
//   ... const G = await D.jadi(); F.pasang(G);    // semua tulisan dan rambu satu daerah = satu gambar
//
// f = muka dinding dari D.muka: u meter dari kiri (dilihat dari depan), v meter dari tanah, N arah keluar.
// F.depan(A, B) = muka dengan A di kiri dan B di kanan menurut orang yang memandanginya. hadap = arah muka benda dalam radian: 0 = utara
// (+x), PI/2 = timur (+z).
// Tidak memakai R/rnd yang dipakai bersama: ragamnya dihitung dari letaknya, jadi menambah benda di sini tidak menggeser pohon.
const PI = Math.PI;
export const undi = (...a) => {
  let s = 0;
  a.forEach((v, i) => {
    s += Math.round(v * 100) * (12.9898 + 65.13 * i);
  });
  s = Math.sin(s) * 43758.5453;
  return s - Math.floor(s);
};

export function fasad(T, D, K) {
  // cat yang warnanya dipakai apa adanya. K.C() menggelapkan merah dan bata jadi marun; di foto kampus bagian ini bata jingga dan merah terang
  const F = {},
    cat = (F.cat = h => new T.Color(h).toArray());
  Object.assign(F, {
    MR: cat('#96241d'),
    LM: cat('#7e271e'),
    WB: cat('#8a492c'),
    GB: cat('#744031'),
    GT: cat('#985c3c'),
    JG: cat('#cf421f'),
  }); // merah tiang, merah lisplang, bata, bata tua, genteng, jingga gedung N dan Deli
  const { C, ringkas: hp } = K,
    BATA = (F.BATA = hp ? 'tembok' : 'bata'),
    SENG = hp ? 'tembok' : 'seng',
    TULIS = [];
  const L3 = (F.L3 = (f, u, d, v) => {
    const [x, z] = f.titik(u, d);
    return [x, v, z];
  });
  F.depan = (A, B, y0 = 0) => D.muka(A, B, y0, -1);
  // semua sisi tapak, u berjalan ke kanan dilihat dari luar; urutannya sama dengan urutan titik tapak
  F.sisi = p => {
    const s =
      p.reduce((s, a, i) => {
        const b = p[(i + 1) % p.length];
        return s + a[0] * b[1] - b[0] * a[1];
      }, 0) > 0;
    return p.map((a, i) => {
      const b = p[(i + 1) % p.length];
      return s ? F.depan(b, a) : F.depan(a, b);
    });
  };
  // sumbu setempat sebuah benda: q(maju, kanan) -> [x, z]. kanan = kanan orang yang memandang mukanya
  const lokal = (x, z, r) => {
    const c = Math.cos(r),
      s = Math.sin(r);
    return (a, e) => [x + a * c + e * s, z + a * s - e * c];
  };
  const bidang = (b, P, N, w, k = 1) => D.bidang(b, P, N, C(w, k)),
    tiang = (x, z, y0, y1, t, w) => D.balok([x, y0, z], [x, y1, z], t, w);
  const gelang = (x, z, r, y0, y1, w, n = 8, r1 = r) => D.tabung(x, z, r, y0, y1, w, { n: hp ? 5 : n, r1, tutup: !hp });

  // ---------- jendela dan kaca ----------
  // jendela berkisi: satu bidang kusen, kacanya satu-satu di depannya. baris = tinggi tiap baris dari bawah (perbandingan); tirai = bagian kaca yang bertirai
  F.jendela = (
    f,
    u0,
    u1,
    v0,
    v1,
    {
      bagi = 3,
      baris = [1],
      kusen = '#2b2d2e',
      lebar = 0.06,
      sela = 0.05,
      kaca = '#20292d',
      tirai = 0.3,
      kain = '#8d9490',
      maju = 0.03,
    } = {},
  ) => {
    if (lebar) f(u0 - lebar, u1 + lebar, v0 - lebar, v1 + lebar, kusen, { maju });
    if (hp) return f(u0, u1, v0, v1, kaca, { b: 'kaca', maju: maju + 0.015, k: 0.8 + 0.5 * undi(u0, v0, f.L) });
    const n = bagi,
      J = baris.reduce((a, b) => a + b, 0),
      w = (u1 - u0 + sela) / n;
    let y = v0;
    baris.forEach((t, j) => {
      const h = ((v1 - v0) * t) / J;
      for (let i = 0; i < n; i++) {
        const a = u0 + i * w,
          q = undi(a, y, f.L),
          kena = undi(Math.floor((u0 + i * w) / 2.4), v0, f.L + 1) < tirai && q < 0.85;
        f(a, a + w - sela, y, y + h - (j < baris.length - 1 ? sela : 0), kena ? kain : kaca, {
          b: 'kaca',
          maju: maju + 0.015,
          k: kena ? 0.32 + 0.22 * q : 0.65 + 0.8 * q,
        });
      }
      y += h;
    });
  };
  // n jendela berjajar rata di antara u0 dan u1, masing-masing selebar w
  F.jajar = (f, n, w, v0, v1, { a = 0, z = f.L, ...o } = {}) => {
    for (let i = 0; i < n; i++) {
      const u = a + ((z - a) * (i + 0.5)) / n;
      F.jendela(f, u - w / 2, u + w / 2, v0, v1, o);
    }
  };
  // dinding kaca berkisi besar: kaca, rangka datar, dan tiang rangka yang menonjol
  F.dindingkaca = (
    f,
    u0,
    u1,
    v0,
    v1,
    {
      kolom = 6,
      baris = 4,
      rangka = '#c9cdcd',
      kaca = '#262f34',
      tebal = 0.06,
      tonjol = 0.08,
      maju = 0.03,
      tirai = 0,
    } = {},
  ) => {
    F.jendela(f, u0, u1, v0, v1, {
      bagi: kolom,
      baris: Array(baris).fill(1),
      kusen: rangka,
      sela: tebal,
      lebar: tebal,
      kaca,
      tirai,
      maju,
    });
    if (tonjol && !hp)
      for (let i = 0; i <= kolom; i++) {
        const u = u0 + ((u1 - u0) * i) / kolom;
        f.kotak(u - tebal / 2, u + tebal / 2, v0, v1, tonjol, rangka, { b: 'hias', mulai: maju });
      }
  };
  // pelat logam bersekat: sambungannya garis tipis
  F.panel = (f, u0, u1, v0, v1, { w = 1.2, h = 1.2, warna = '#b9bdbf', alur = '#7f8487', maju = 0.03 } = {}) => {
    f(u0, u1, v0, v1, warna, { maju });
    if (hp) return;
    const n = Math.max(1, Math.round((u1 - u0) / w)),
      m = Math.max(1, Math.round((v1 - v0) / h));
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      f(u - 0.02, u + 0.02, v0, v1, alur, { maju: maju + 0.012 });
    }
    for (let j = 1; j < m; j++) {
      const v = v0 + ((v1 - v0) * j) / m;
      f(u0, u1, v - 0.02, v + 0.02, alur, { maju: maju + 0.012 });
    }
  };
  // bilah tegak rapat (muka toko)
  F.bilah = (f, u0, u1, v0, v1, { jarak = 0.3, warna = '#9b3a33', dasar = '#5e2622', maju = 0.05 } = {}) => {
    f(u0, u1, v0, v1, hp ? warna : dasar, { maju });
    if (!hp)
      for (let u = u0 + jarak / 2; u < u1; u += jarak)
        f(u - jarak * 0.32, u + jarak * 0.32, v0, v1, warna, { maju: maju + 0.04, k: 0.9 + 0.2 * undi(u, f.L) });
  };

  // ---------- rangka gedung ----------
  F.kolom = (f, U, v0, v1, { lebar = 0.4, tonjol = 0.35, warna = '#8f9391', b } = {}) => {
    for (const u of U) f.kotak(Math.max(0, u - lebar / 2), Math.min(f.L, u + lebar / 2), v0, v1, tonjol, warna, { b });
  };
  F.balok = (f, V, u0, u1, { tinggi = 0.35, tonjol = 0.2, warna = F.JG } = {}) => {
    for (const v of V) f.kotak(u0, u1, v - tinggi / 2, v + tinggi / 2, tonjol, warna);
  };
  // titik kolom yang rata: n petak antara u0 dan u1
  F.petak = (u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n);
  // unit luar AC: kotak, kisi bundar, dan pipanya
  F.ac = (f, u, v, { maju = 0.05, warna = '#cfcfc9' } = {}) => {
    if (hp) return;
    f.kotak(u - 0.4, u + 0.4, v, v + 0.56, 0.3, warna, { mulai: maju });
    bidang(
      'hias',
      Array.from({ length: 8 }, (_, i) =>
        L3(f, u - 0.1 + Math.cos((i * PI) / 4) * 0.21, maju + 0.32, v + 0.28 + Math.sin((i * PI) / 4) * 0.21),
      ),
      f.N,
      '#4b4f51',
    );
  };
  // tritisan genteng yang menempel di dinding, dengan lisplang dan plafon
  F.tritis = (
    f,
    u0,
    u1,
    v,
    { dalam = 1.2, naik = 0.5, warna = F.GT, lis = F.LM, tinggi = 0.16, mulai = 0, plafon = '#8d877a' } = {},
  ) => {
    const e = mulai + dalam;
    bidang(
      'genteng',
      [L3(f, u0, mulai, v + naik), L3(f, u1, mulai, v + naik), L3(f, u1, e, v), L3(f, u0, e, v)],
      [f.N[0], 2, f.N[2]],
      warna,
    );
    f(u0, u1, v - tinggi, v + 0.02, lis, { maju: e, b: 'tembok' });
    bidang(
      'tembok',
      [L3(f, u0, mulai, v - tinggi), L3(f, u1, mulai, v - tinggi), L3(f, u1, e, v - tinggi), L3(f, u0, e, v - tinggi)],
      [0, -1, 0],
      plafon,
    );
    if (!hp)
      for (const [u, s] of [
        [u0, -1],
        [u1, 1],
      ])
        bidang(
          'tembok',
          [L3(f, u, mulai, v - tinggi), L3(f, u, e, v - tinggi), L3(f, u, e, v), L3(f, u, mulai, v + naik)],
          [f.N[2] * s, 0, -f.N[0] * s],
          lis,
        );
  };
  // lantai bertingkat dengan tembok sandaran putih, jendela pita, tritisan genteng, AC, dan tiang merah: muka panjang gedung bata dan gedung sejenis
  F.teras = (
    f,
    u0,
    u1,
    L,
    {
      TL = 3.7,
      petak = 7.6,
      tembok = '#e4e1d8',
      tiang = F.MR,
      kusen = '#25282a',
      genteng = F.GT,
      lis = F.LM,
      maju = 1.1,
      ac = 0.5,
      tirai = 0.15,
      atas = false,
    } = {},
  ) => {
    const n = Math.max(1, Math.round((u1 - u0) / petak)),
      w = (u1 - u0) / n;
    f(u0, u1, 0, L * TL, '#cfcabd', { maju: 0.015 });
    for (let j = 0; j < L; j++) {
      const y = j * TL;
      f.kotak(u0, u1, y + (j ? -0.12 : 0), y + 1.02, 0.22, tembok);
      for (let i = 0; i < n; i++)
        for (const e of [0, 1]) {
          const a = u0 + w * (i + e / 2),
            b = a + w / 2;
          F.jendela(f, a + 0.22, b - 0.22, y + 1.08, y + 2.95, { bagi: 4, baris: [1, 3], kusen, tirai });
          if (undi(a, y, f.L) < ac) F.ac(f, a + w * (0.12 + 0.2 * undi(y, a)), y + 0.2, { maju: 0.24 });
          if (!hp && !e) f.kotak(b - 0.09, b + 0.09, y + 1, y + 3.1, 0.2, tembok);
        }
      if (j < L - 1 || atas) F.tritis(f, u0, u1, y + TL - 0.68, { dalam: maju + 0.3, naik: 0.72, warna: genteng, lis });
    }
    F.kolom(f, F.petak(u0, u1, n), 0, L * TL, { lebar: 0.42, tonjol: maju, warna: tiang });
  };
  // ujung gedung bata: hampir polos, garis lantai cekung, celah tegak di tepi, ceruk jendela di tengah, pintu berkanopi putih
  F.ujungbata = (f, L, { TL = 3.7, pintu = true, tengah = f.L / 2, tepi = 1.6, huruf } = {}) => {
    const g = '#4c2a20',
      H = L * TL;
    if (!hp) for (const u of [tepi, f.L - tepi]) f(u - 0.16, u + 0.16, 0.4, H - 0.3, g);
    for (let j = 1; j < L; j++) {
      const y = j * TL;
      for (const [a, b] of [
        [tepi + 1.1, tengah - 1.5],
        [tengah + 1.5, f.L - tepi - 1.1],
      ])
        if (b > a) f(a, b, y - 0.32, y - 0.2, g);
      f(tengah - 0.72, tengah + 0.72, y + 0.5, y + 2.9, g);
      F.jendela(f, tengah - 0.55, tengah + 0.55, y + 1, y + 2.75, { bagi: 2, baris: [2, 1] });
      f.kotak(tengah - 0.85, tengah + 0.85, y + 0.3, y + 0.85, 0.16, '#e2dfd6');
    }
    f(0, f.L, 0, 0.22, '#c9c5ba', { maju: 0.05 });
    if (pintu) {
      F.pintu(f, tengah, { lebar: 1.7, bingkai: '#7a3f2c' });
      f.kotak(tengah - 1.35, tengah + 1.35, 2.75, 3.25, 0.95, '#e2dfd6');
      f.kotak(tengah - 1.6, tengah + 1.6, -0.1, 0.18, 1.5, '#a5a198');
    }
    if (huruf) F.tulis(f, tengah + 2.2, tengah + 4, H - 2.6, H - 0.8, { teks: [huruf], warna: '#27408c' });
  };
  // selasar terbuka: lantai menonjol, dinding belakang teduh, tiang, dan pagar besi atau tembok sandaran
  F.selasar = (
    f,
    u0,
    u1,
    v,
    {
      dalam = 1.8,
      tinggi = 3.2,
      jarak = 4,
      tiang: wt = '#dcd8cd',
      pagar = 'besi',
      warna = '#cfcbc0',
      belakang = '#8f8b80',
    } = {},
  ) => {
    const n = Math.max(1, Math.round((u1 - u0) / jarak));
    f(u0, u1, v, v + tinggi, belakang, { maju: 0.02 });
    if (v > 0.5) f.kotak(u0, u1, v - 0.22, v, dalam, warna);
    f.kotak(u0, u1, v + tinggi - 0.1, v + tinggi + 0.12, dalam, warna);
    for (const u of F.petak(u0, u1, n)) {
      const [x, z] = f.titik(Math.min(u1 - 0.15, Math.max(u0 + 0.15, u)), dalam - 0.15);
      tiang(x, z, v, v + tinggi, 0.26, wt);
    }
    if (pagar === 'tembok') f.kotak(u0, u1, v, v + 0.95, 0.1, warna, { mulai: dalam - 0.1 });
    else if (pagar) {
      for (const y of hp ? [0.95] : [0.35, 0.65, 0.95])
        D.balok(
          L3(f, u0, dalam - 0.15, v + y),
          L3(f, u1, dalam - 0.15, v + y),
          0.045,
          pagar === 'besi' ? '#8b9092' : pagar,
        );
    }
  };
  // kanopi datar di depan pintu atau sepanjang muka, tiang = jumlah tiang; lubang = deret celah di lisplang (serambi gedung N)
  F.kanopi = (
    f,
    u0,
    u1,
    v,
    dalam,
    {
      tebal = 0.3,
      warna = '#c9cccb',
      bawah = '#6b5548',
      n = 2,
      tiang: wt = '#dfe1df',
      t = 0.2,
      lubang = false,
      mulai = 0,
    } = {},
  ) => {
    f.kotak(u0, u1, v, v + tebal, dalam, warna, { mulai });
    bidang(
      'tembok',
      [
        L3(f, u0, mulai, v - 0.02),
        L3(f, u1, mulai, v - 0.02),
        L3(f, u1, mulai + dalam, v - 0.02),
        L3(f, u0, mulai + dalam, v - 0.02),
      ],
      [0, -1, 0],
      bawah,
    );
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? u0 + 0.3 + ((u1 - u0 - 0.6) * i) / (n - 1) : (u0 + u1) / 2,
        [x, z] = f.titik(u, mulai + dalam - 0.35);
      tiang(x, z, 0, v, t, wt);
      if (lubang && !hp)
        for (const e of [-1, 1])
          D.balok(L3(f, u, mulai + dalam - 0.35, v - 0.9), L3(f, u + e * 0.7, mulai + dalam - 0.35, v), 0.09, wt);
    }
    if (lubang && !hp)
      for (let u = u0 + 2; u < u1 - 1; u += 3.2)
        for (let k = 0; k < 5; k++)
          f(u + k * 0.22, u + k * 0.22 + 0.1, v + 0.08, v + tebal - 0.08, '#4a4d4e', { maju: mulai + dalam + 0.01 });
  };
  F.pintu = (
    f,
    u,
    { lebar = 1.8, tinggi = 2.3, bingkai = '#c4c7c6', kaca = '#1d2427', v = 0.15, maju = 0.05 } = {},
  ) => {
    f(u - lebar / 2 - 0.14, u + lebar / 2 + 0.14, v, v + tinggi + 0.14, bingkai, { maju });
    for (const e of [-1, 1])
      f(u + (e < 0 ? -lebar / 2 : 0.03), u + (e < 0 ? -0.03 : lebar / 2), v + 0.06, v + tinggi, kaca, {
        b: 'kaca',
        maju: maju + 0.015,
      });
  };
  // dinding miring yang melebar ke bawah (sudut gedung Deli), dengan rusuk merah
  F.miring = (
    f,
    u0,
    u1,
    h,
    { kaki = 1.5, atas = 0.12, warna = '#dbd3be', rusuk = [], merah = F.MR, lebar = 0.34, tapak = '#8d8f8f' } = {},
  ) => {
    const N = f.N,
      S = [N[2], 0, -N[0]],
      g = (u, k) => [L3(f, u, kaki, 0), L3(f, u, atas, h)][k];
    bidang('tembok', [g(u0, 0), g(u1, 0), g(u1, 1), g(u0, 1)], [N[0], 0.1, N[2]], warna);
    for (const [u, s] of [
      [u0, -1],
      [u1, 1],
    ])
      bidang(
        'tembok',
        [L3(f, u, 0, 0), g(u, 0), g(u, 1), L3(f, u, 0, h)],
        S.map(v => v * s),
        warna,
        0.94,
      );
    f.kotak(u0 - 0.1, u1 + 0.1, -0.2, 0.7, kaki + 0.12, tapak);
    for (const [i, u] of rusuk.entries()) {
      const p = (a, y) => L3(f, a, kaki + ((atas - kaki) * y) / h + 0.1, y);
      bidang(
        'tembok',
        [p(u - lebar / 2, 0.7), p(u + lebar / 2, 0.7), p(u + lebar / 2, h), p(u - lebar / 2, h)],
        [N[0], 0.1, N[2]],
        merah,
      );
      if (!hp)
        for (const s of [-1, 1])
          bidang(
            'tembok',
            [
              p(u + (s * lebar) / 2, 0.7),
              p(u + (s * lebar) / 2, h),
              L3(f, u + (s * lebar) / 2, atas, h),
              L3(f, u + (s * lebar) / 2, kaki, 0.7),
            ],
            S.map(v => v * s),
            merah,
            0.8,
          );
      if (!hp && i && rusuk[i] - rusuk[i - 1] < 2.4) {
        const c = (u + rusuk[i - 1]) / 2;
        for (const y of [2.2, 6.2, 10.2])
          if (y < h - 1) f.kotak(c - 0.38, c + 0.38, y, y + 0.5, kaki + ((atas - kaki) * y) / h + 0.2, '#6c6a64');
      }
    }
  };
  // tangga luar baja: dua ibu tangga, anak tangga, pegangan. dari (u0, v0) naik ke (u1, v1), d = jarak dari dinding
  F.tangga = (f, u0, v0, u1, v1, { d = 1.4, lebar = 1.2, warna = F.MR } = {}) => {
    const g = (t, e, y = 0) => L3(f, u0 + (u1 - u0) * t, d + (e * lebar) / 2, v0 + (v1 - v0) * t + y);
    for (const e of [-1, 1]) {
      D.balok(g(0, e), g(1, e), 0.08, warna, { h: 0.26 });
      for (const y of hp ? [0.95] : [0.35, 0.65, 0.95]) D.balok(g(0, e, y), g(1, e, y), 0.05, warna);
      if (!hp) for (const t of [0, 0.33, 0.67, 1]) D.balok(g(t, e), g(t, e, 0.95), 0.05, warna);
    }
    const n = Math.round((v1 - v0) / (hp ? 0.6 : 0.3));
    for (let i = 1; i < n; i++) D.balok(g(i / n, -1), g(i / n, 1), 0.26, warna, { h: 0.04 });
  };

  // ---------- tulisan ----------
  // semua tulisan, rambu, dan spanduk satu daerah dilukis di satu gambar 1024 titik. isi = 'teks' | { teks: [baris], warna, latar, rata,
  // tebal } | (g, w, h) => lukis sendiri
  F.tulis = (f, u0, u1, v0, v1, isi, { maju = 0.08, titik = 56, P = null, N = f.N } = {}) => {
    const o = typeof isi === 'string' ? { teks: [isi] } : isi;
    if (hp) return o.latar && f(u0, u1, v0, v1, o.latar, { maju });
    const h = Math.max(24, Math.min(256, Math.round((v1 - v0) * titik))),
      w = Math.max(24, Math.min(1000, Math.round((h * (u1 - u0)) / (v1 - v0))));
    TULIS.push({
      /* P dan N diisi sendiri untuk tulisan di lantai: kiri bawah, kanan bawah, kanan atas, kiri atas */
      P:
        P ||
        [
          [u0, v0],
          [u1, v0],
          [u1, v1],
          [u0, v1],
        ].map(([u, v]) => L3(f, u, maju, v)),
      N,
      w,
      h,
      o,
    });
  };
  const lukis = ({ w, h, o }, g) => {
    if (typeof o === 'function') return o(g, w, h);
    if (o.latar) {
      g.fillStyle = o.latar;
      g.fillRect(0, 0, w, h);
    }
    const n = o.teks.length;
    g.textBaseline = 'middle';
    g.textAlign = o.rata || 'center';
    o.teks.forEach((s, i) => {
      const besar = o.ukuran?.[i] ?? 1;
      g.fillStyle = Array.isArray(o.warna) ? o.warna[i] : o.warna || '#e9e7e0';
      g.font = `${o.tebal || 700} ${((h / n) * 0.8 * besar) | 0}px ${o.huruf || '"Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif'}`;
      g.fillText(s, o.rata === 'left' ? w * 0.04 : w / 2, (h * (i + 0.55)) / n, w * 0.94);
    });
  };
  F.jumlahTulis = () => TULIS.length;
  F.pasang = G => {
    if (!TULIS.length) return G;
    const c = document.createElement('canvas'),
      S = 1024;
    let x = 0,
      y = 0,
      t = 0;
    const L = [...TULIS].sort((a, b) => b.h - a.h || b.w - a.w);
    for (const q of L) {
      if (x + q.w + 4 > S) {
        x = 0;
        y += t;
        t = 0;
      }
      q.x = x + 2;
      q.y = y + 2;
      x += q.w + 4;
      t = Math.max(t, q.h + 4);
    }
    let H = 64;
    while (H < y + t) H *= 2;
    if (H > 2048) console.warn('fasad: tulisan terlalu banyak untuk satu gambar', y + t);
    c.width = S;
    c.height = H;
    const g = c.getContext('2d');
    for (const q of L) {
      g.save();
      g.translate(q.x, q.y);
      g.beginPath();
      g.rect(0, 0, q.w, q.h);
      g.clip();
      lukis(q, g);
      g.restore();
    }
    const p = [],
      n = [],
      u = [],
      ix = [];
    for (const q of L) {
      const o = p.length / 3;
      q.P.forEach((v, i) => {
        p.push(...v);
        n.push(...q.N);
        u.push((q.x + (i % 3 ? q.w : 0)) / S, 1 - (q.y + (i < 2 ? q.h : 0)) / H);
      });
      const [a, b, d] = q.P,
        s = [
          (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]),
          (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]),
          (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]),
        ],
        maju = s[0] * q.N[0] + s[1] * q.N[1] + s[2] * q.N[2] > 0;
      ix.push(...(maju ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2]));
    }
    const m = new T.CanvasTexture(c);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 8;
    const e = new T.BufferGeometry();
    e.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    e.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    e.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    e.setIndex(ix);
    e.computeBoundingSphere();
    const q = new T.Mesh(
      e,
      new T.MeshStandardMaterial({
        map: m,
        alphaTest: 0.4,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -6,
      }),
    );
    q.name = 'tulisandaerah';
    /* bukan 'tulisan': tampilan/jarak/ menganggap itu selalu menghadap satu arah */ q.receiveShadow = true;
    G.add(q);
    TULIS.length = 0;
    return G;
  };
  // papan dengan pelat di belakangnya
  F.papan = (f, u0, u1, v0, v1, isi, { tebal = 0.1, mulai = 0.02, warna = '#d9d9d4', titik } = {}) => {
    f.kotak(u0, u1, v0, v1, tebal, warna, { mulai });
    F.tulis(f, u0 + 0.03, u1 - 0.03, v0 + 0.03, v1 - 0.03, isi, { maju: mulai + tebal + 0.01, titik });
  };

  // ---------- rambu ----------
  const panah = (g, w, h, a, k = 0.36) => {
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(a);
    const s = Math.min(w, h) * k;
    g.beginPath();
    for (const [x, y] of [
      [0, -1.05],
      [0.85, -0.1],
      [0.32, -0.1],
      [0.32, 1.05],
      [-0.32, 1.05],
      [-0.32, -0.1],
      [-0.85, -0.1],
    ])
      g.lineTo(x * s, y * s);
    g.fill();
    g.restore();
  };
  const bundar = (g, w, h, w1, w2, t) => {
    g.fillStyle = w1;
    g.beginPath();
    g.arc(w / 2, h / 2, w / 2 - 1, 0, 7);
    g.fill();
    if (w2) {
      g.fillStyle = w2;
      g.beginPath();
      g.arc(w / 2, h / 2, w / 2 - t * w, 0, 7);
      g.fill();
    }
  };
  const RAMBU = {
    lurus: (g, w, h) => {
      g.fillStyle = '#1f58a8';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#eef0f0';
      panah(g, w, h, 0);
    },
    parkir: (g, w, h) => {
      g.fillStyle = '#1f58a8';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#eef0f0';
      g.font = `800 ${(h * 0.8) | 0}px Arial`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('P', w / 2, h * 0.55);
    },
    serong: (g, w, h) => {
      bundar(g, w, h, '#1f58a8');
      g.fillStyle = '#eef0f0';
      panah(g, w, h, -PI * 0.75, 0.3);
    },
    masuk: (g, w, h) => {
      bundar(g, w, h, '#c1322b');
      g.fillStyle = '#f0f0ee';
      g.fillRect(w * 0.16, h * 0.4, w * 0.68, h * 0.2);
    },
    larangparkir: (g, w, h) => {
      bundar(g, w, h, '#c1322b', '#eeeeea', 0.11);
      g.fillStyle = '#26282a';
      g.font = `800 ${(h * 0.58) | 0}px Arial`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('P', w / 2, h * 0.54);
      g.strokeStyle = '#c1322b';
      g.lineWidth = w * 0.09;
      g.beginPath();
      g.moveTo(w * 0.2, h * 0.2);
      g.lineTo(w * 0.8, h * 0.8);
      g.stroke();
    },
  };
  F.rambu = (
    x,
    z,
    hadap,
    jenis = 'larangparkir',
    { h = 2.5, s = 0.6, tiang: wt = '#b9bcbb', tanpaTiang = false } = {},
  ) => {
    const q = lokal(x, z, hadap),
      f = F.depan(q(0.05, -s / 2), q(0.05, s / 2)),
      b = lokal(x, z, hadap + PI);
    if (!tanpaTiang) tiang(x, z, 0, h - 0.1, 0.07, wt);
    const kotak = /lurus|parkir$/.test(jenis) && jenis !== 'larangparkir',
      w = kotak ? '#1f58a8' : jenis === 'serong' ? '#1f58a8' : '#c1322b';
    if (kotak || hp) {
      f(0, s, h - s, h, w, { maju: 0, b: 'tembok' });
      F.depan(b(0, -s / 2), b(0, s / 2))(0, s, h - s, h, '#8f9394', { maju: 0, b: 'tembok' });
    } else
      bidang(
        'tembok',
        Array.from({ length: 10 }, (_, i) => {
          const p = q(0, (Math.cos((i * PI) / 5) * s) / 2);
          return [p[0], h - s / 2 + (Math.sin((i * PI) / 5) * s) / 2, p[1]];
        }),
        [-Math.cos(hadap), 0, -Math.sin(hadap)],
        '#8f9394',
      );
    if (!hp) F.tulis(f, 0, s, h - s, h, RAMBU[jenis], { maju: 0.02, titik: 110 });
  };
  // papan penunjuk arah bertingkat (foto 40). kiri dan kanan = [teks | [teks, warna]], dari atas ke bawah
  F.penunjuk = (x, z, hadap, kiri = [], kanan = [], { h = 3.3, lebar = 1.35, tinggi = 0.4 } = {}) => {
    const q = lokal(x, z, hadap);
    tiang(x, z, 0, h + 0.1, 0.12, '#d3d4cf');
    if (!hp) gelang(x, z, 0.07, h + 0.1, h + 0.22, F.MR, 6, 0.02);
    for (const [L, s] of [
      [kiri, -1],
      [kanan, 1],
    ])
      L.forEach((o, i) => {
        const [t, w = '#a83a2a'] = [].concat(o),
          y1 = h - i * (tinggi + 0.08),
          y0 = y1 - tinggi;
        for (const balik of hp ? [0] : [0, 1]) {
          const r = balik ? lokal(x, z, hadap + PI) : q,
            e = balik ? -s : s,
            f = F.depan(r(0.07, e > 0 ? 0.08 : -0.08 - lebar), r(0.07, e > 0 ? 0.08 + lebar : -0.08)); // ujungnya runcing ke arah yang ditunjuk
          f(0, lebar, y0, y1, w, { b: 'tembok', maju: 0 });
          if (!hp) {
            const u = e > 0 ? lebar : 0,
              d = e * 0.17;
            bidang(
              'tembok',
              [
                L3(f, u, 0, y0),
                L3(f, u + d, 0, y0 + tinggi * 0.3),
                L3(f, u + d, 0, y1 - tinggi * 0.3),
                L3(f, u, 0, y1),
              ],
              f.N,
              w,
            );
          }
          F.tulis(
            f,
            0.08,
            lebar - 0.06,
            y0 + 0.06,
            y1 - 0.06,
            { teks: [].concat(t), latar: '#e6e2da', warna: w, tebal: 600 },
            { maju: 0.012, titik: 90 },
          );
        }
      });
  };
  // cermin cembung, kerucut, tong, bola lampu, penunjuk evakuasi
  F.cermin = (x, z, hadap, h = 2.4) => {
    tiang(x, z, 0, h, 0.09, '#d0d0ca');
    const q = lokal(x, z, hadap),
      O = r =>
        Array.from({ length: 12 }, (_, i) => {
          const p = q(0.08, Math.cos((i * PI) / 6) * r);
          return [p[0], h + 0.1 + Math.sin((i * PI) / 6) * r, p[1]];
        }),
      N = [Math.cos(hadap), 0, Math.sin(hadap)];
    bidang('tembok', O(0.52), N, '#b5622f');
    bidang(
      'tembok',
      O(0.52),
      N.map(v => -v),
      '#8c4b26',
    );
    bidang(
      'kaca',
      O(0.44).map(v => [v[0] + N[0] * 0.02, v[1], v[2] + N[2] * 0.02]),
      N,
      '#79868c',
    );
  };
  F.kerucut = (x, z) => {
    D.kotak(x, z, 0.38, 0.38, 0, 0.04, 0, '#26282a');
    D.tabung(x, z, 0.15, 0.04, 0.72, '#d4552a', { n: hp ? 5 : 9, r1: 0.03, tutup: false });
    if (!hp) D.tabung(x, z, 0.115, 0.33, 0.47, '#e6e4dc', { n: 9, r1: 0.085, tutup: false });
  };
  F.tong = (x, z, w = F.MR) => {
    gelang(x, z, 0.24, 0, 0.78, w, 9, 0.27);
    gelang(x, z, 0.29, 0.78, 0.92, w, 9, 0.2);
    if (!hp) D.kotak(x, z, 0.3, 0.56, 0.8, 0.87, 0, '#26282a');
  };
  F.bola = (x, z, h = 2.3) => {
    gelang(x, z, 0.05, 0, h, '#d7d8d4', 6);
    const B = [
      [0.07, 0],
      [0.2, 0.1],
      [0.22, 0.22],
      [0.14, 0.38],
      [0.02, 0.42],
    ];
    for (let i = 0; i < (hp ? 0 : 4); i++)
      D.tabung(x, z, B[i][0], h + B[i][1], h + B[i + 1][1], '#f2f2ee', { n: 8, r1: B[i + 1][0], tutup: false });
    if (hp) D.kotak(x, z, 0.34, 0.34, h, h + 0.36, 0, '#f2f2ee');
  };
  // pot berisi palem atau agave: daunnya bilah melengkung dua ruas
  F.potpalem = (x, z, { warna = '#a8452f', tinggi = 1.5, daun = 11 } = {}) => {
    gelang(x, z, 0.22, 0, 0.46, warna, 9, 0.32);
    if (hp) daun = 5;
    for (let i = 0; i < daun; i++) {
      const a = i * 2.4 + undi(x, z) * 6,
        r = tinggi * (0.35 + 0.25 * undi(x, i, z)),
        y = 0.45 + tinggi * (0.45 + 0.4 * undi(z, i)),
        c = Math.cos(a),
        s = Math.sin(a),
        w = ['#4e6a34', '#5f7a3b', '#6b7f45'][i % 3],
        m = [x + c * r * 0.5, y, z + s * r * 0.5];
      D.balok([x, 0.42, z], m, 0.1, w, { h: 0.02 });
      D.balok(m, [x + c * r * 1.25, y - 0.18, z + s * r * 1.25], 0.09, w, { h: 0.015 });
    }
  };
  // tiang bendera di atas umpak beton (foto 150); benderanya menggantung layu
  F.bendera = (x, z, { h = 12, umpak = [3.4, 2.4] } = {}) => {
    D.kotak(x, z, umpak[0], umpak[1], 0, 0.24, 0, '#b1aea6');
    D.kotak(x, z, 0.5, 0.5, 0.24, 0.5, 0, '#c9c6be');
    D.tabung(x, z, 0.09, 0.5, h, '#d9dad6', { n: hp ? 5 : 8, r1: 0.05, tutup: false });
    gelang(x, z, 0.1, h, h + 0.14, '#c9b26a', 6);
    const p = (a, y) => [x + 0.06 + a * 0.5, y, z + Math.sin(a * 7) * 0.12 + a * 0.16];
    for (const [y1, y0, w] of [
      [h - 0.15, h - 1.35, '#b3231f'],
      [h - 1.35, h - 2.6, '#e6e4dd'],
    ])
      for (let i = 0; i < (hp ? 1 : 3); i++) {
        const n = hp ? 1 : 3,
          a = i / n,
          b = (i + 1) / n;
        for (const s of [-1, 1])
          bidang(
            'tembok',
            [p(a, y0 - a * 0.5), p(b, y0 - b * 0.5), p(b, y1 - b * 0.5), p(a, y1 - a * 0.5)],
            [0, 0, s],
            w,
          );
      }
  };

  // ---------- pagar ----------
  // pagar kawat menyusuri garis p: tiang pipa, pipa mendatar, dan jala tembus pandang. jaring = tinggi jaring gelap yang menutup bagian bawahnya
  F.pagarkawat = (
    p,
    h,
    {
      jarak = 3,
      warna = '#9aa3a0',
      kawat = '#7c9a8a',
      jaring = 0,
      wj = '#2a2829',
      palang = [0.08, 0.5, 1],
      t = 0.07,
      tapak = 0,
    } = {},
  ) => {
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i],
        b = p[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(L / (hp ? jarak * 2 : jarak))),
        A = [a[0], a[1]],
        N = [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L],
        q = (v, y) => [v[0], y, v[1]];
      for (let k = 0; k < n + (i === p.length - 2); k++)
        tiang(A[0] + ((b[0] - a[0]) * k) / n, A[1] + ((b[1] - a[1]) * k) / n, 0, h, t, warna);
      for (const y of palang) D.balok(q(a, y * h), q(b, y * h), t * 0.7, warna);
      if (!hp && jaring < h) bidang('jala', [q(a, jaring), q(b, jaring), q(b, h), q(a, h)], N, kawat);
      if (jaring)
        for (const s of [-1, 1])
          bidang(
            'tembok',
            [q(a, 0.12), q(b, 0.12), q(b, jaring), q(a, jaring)],
            N.map(v => v * s),
            wj,
          );
      if (tapak) D.balok(q(a, tapak / 2), q(b, tapak / 2), 0.16, '#a8a59c', { h: tapak });
    }
  };
  // pagar pipa rendah bersusun (parkiran motor) atau pembatas besi
  F.pagarpipa = (p, { h = 0.8, warna = '#dedfdb', jarak = 2.4, baris = 2, t = 0.055 } = {}) => {
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i],
        b = p[i + 1],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (hp ? jarak * 2 : jarak)));
      for (let k = 0; k <= n; k++)
        tiang(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, 0, h, t, warna);
      for (let j = 0; j < baris; j++) {
        const y = h * (1 - (j / baris) * 0.9);
        D.balok([a[0], y, a[1]], [b[0], y, b[1]], t, warna);
      }
    }
  };

  // ---------- kanopi lepas ----------
  // lorong beratap genteng di atas setapak: tiang kayu tua berkaki putih
  F.lorong = (p, { lebar = 2.8, h = 2.45, naik = 0.75, jarak = 3.4, warna = F.GT, kayu = '#4b3a31' } = {}) => {
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i],
        b = p[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        q = (u, e, y) => [a[0] + t[0] * u - t[1] * e, y, a[1] + t[1] * u + t[0] * e],
        w = lebar / 2;
      for (const s of [-1, 1]) {
        bidang(
          'genteng',
          [q(-0.3, s * w, h), q(L + 0.3, s * w, h), q(L + 0.3, 0, h + naik), q(-0.3, 0, h + naik)],
          [-t[1] * s, 2, t[0] * s],
          warna,
          s > 0 ? 1 : 0.95,
        );
        D.balok(q(-0.3, s * w, h - 0.07), q(L + 0.3, s * w, h - 0.07), 0.06, kayu, { h: 0.16 });
        const n = Math.max(1, Math.round(L / (hp ? jarak * 2 : jarak)));
        for (let k = 0; k <= n; k++) {
          const u = Math.min(L - 0.2, Math.max(0.2, (L * k) / n)),
            e = s * (w - 0.42);
          D.balok(q(u, e, 0.7), q(u, e, h), 0.15, kayu);
          D.balok(q(u, e, 0), q(u, e, 0.72), 0.2, '#d9d5ca');
          if (!hp && s > 0) D.balok(q(u, -w + 0.42, h - 0.1), q(u, w - 0.42, h - 0.1), 0.1, kayu);
        }
      }
      if (!hp)
        for (const u of [-0.3, L + 0.3])
          bidang(
            'tembok',
            [q(u, -w, h), q(u, w, h), q(u, 0, h + naik)],
            [t[0] * Math.sign(u), 0, t[1] * Math.sign(u)],
            kayu,
          );
    }
  };
  // kanopi motor terbuka (foto 300): dari A ke B, tiang satu baris di belakang, atap seng miring naik ke depan. depan = kanan orang yang berjalan dari A ke B
  F.kanopimotor = (
    A,
    B,
    { dalam = 3.4, h = 2.5, naik = 0.5, jarak = 4.4, tiang: wt = '#8a3b2c', atap = '#3f4448', pagar = true } = {},
  ) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      q = (u, d, y) => [A[0] + t[0] * u - t[1] * d, y, A[1] + t[1] * u + t[0] * d],
      n = Math.max(1, Math.round(L / jarak));
    bidang(
      SENG,
      [q(-0.3, -0.5, h), q(L + 0.3, -0.5, h), q(L + 0.3, dalam, h + naik), q(-0.3, dalam, h + naik)],
      [t[1] * 0.15, 1, -t[0] * 0.15],
      atap,
    );
    if (hp)
      bidang(
        'tembok',
        [
          q(-0.3, -0.5, h - 0.03),
          q(L + 0.3, -0.5, h - 0.03),
          q(L + 0.3, dalam, h + naik - 0.03),
          q(-0.3, dalam, h + naik - 0.03),
        ],
        [0, -1, 0],
        atap,
        0.6,
      );
    D.balok(q(-0.3, dalam, h + naik - 0.06), q(L + 0.3, dalam, h + naik - 0.06), 0.05, '#2f3335', { h: 0.14 });
    for (let k = 0; k <= n; k++) {
      const u = (L * k) / n;
      D.balok(q(u, 0, 0), q(u, 0, h), 0.11, wt);
      D.balok(q(u, -0.4, h - 0.02), q(u, dalam - 0.1, h + naik - 0.1), 0.09, wt);
      if (!hp) D.balok(q(u, 0, h - 0.9), q(u, 1.2, h + 0.08), 0.07, wt);
    }
    if (pagar)
      F.pagarpipa(
        [q(0, 0.5, 0), q(L, 0.5, 0)].map(v => [v[0], v[2]]),
        { h: 0.5, baris: 2, warna: '#c3c6c4', jarak: 2.2 },
      );
  };
  // kanopi tenda kain (foto 60): n petak selebar w, tiang melengkung di satu sisi, kainnya melandai di antara rusuk dan naik ke depan
  F.tenda = (
    x,
    z,
    hadap,
    { n = 3, w = 5, dalam = 5.6, h = 2.7, naik = 1, kain = '#d9d9d2', rangka = '#e2e3e0' } = {},
  ) => {
    const q = lokal(x, z, hadap),
      W = n * w,
      y = (e, a) => h + naik * a - (1 - a * 0.4) * 0.28 * Math.sin(PI * ((e / w) % 1)),
      m = hp ? 1 : 3,
      v = (e, a) => {
        const p = q((a - 0.5) * dalam, e - W / 2);
        return [p[0], y(e, a), p[1]];
      };
    for (let i = 0; i < n; i++)
      for (let k = 0; k < m; k++) {
        const a = (i + k / m) * w,
          b = (i + (k + 1) / m) * w;
        for (const [s, r] of [
          [0, 0.5],
          [0.5, 1],
        ])
          bidang('tenda', [v(a, s), v(b, s), v(b, r), v(a, r)], [0, 1, 0], kain, undi(a, s) * 0.06 + 0.95);
      }
    for (let i = 0; i <= n; i++) {
      const e = i * w - W / 2,
        P = [
          [-0.36, 0],
          [-0.42, 1.7],
          [-0.3, h - 0.1],
          [0, h + naik * 0.5 - 0.08],
          [0.5, h + naik - 0.06],
        ].map(([a, y]) => {
          const p = q(a * dalam, e);
          return [p[0], y, p[1]];
        });
      for (let k = 0; k < 4; k++) D.balok(P[k], P[k + 1], k < 2 ? 0.16 : 0.1, rangka);
      if (!hp) {
        const p = q(0.1 * dalam, e);
        D.balok(P[1], [p[0], h + naik * 0.6 - 0.1, p[1]], 0.07, rangka);
      }
    }
    for (const a of [-0.5, 0, 0.5]) {
      const A = q(a * dalam, -W / 2),
        B = q(a * dalam, W / 2),
        Y = h + naik * (a + 0.5) - 0.05;
      D.balok([A[0], Y, A[1]], [B[0], Y, B[1]], 0.06, rangka);
    }
  };
  // atap seng lengkung dengan tiang putih (tempat duduk di depan Pascasarjana, lapangan panahan, penyeberangan). a = arah memanjang ke kanan
  F.lengkung = (
    x,
    z,
    hadap,
    {
      panjang = 8,
      dalam = 3,
      h = 2.6,
      naik = 0.55,
      n = 3,
      warna = '#8d8a84',
      rangka = '#dfe0dc',
      sisi = [-1, 1],
      umpak = true,
    } = {},
  ) => {
    const q = lokal(x, z, hadap),
      m = hp ? 2 : 5,
      v = (e, t) => {
        const p = q((t - 0.5) * dalam, e);
        return [p[0], h + naik * Math.sin(PI * t), p[1]];
      };
    for (let k = 0; k < m; k++) {
      const N = q(k / m + 0.5 / m - 0.5, 0);
      bidang(
        SENG,
        [v(-panjang / 2, k / m), v(panjang / 2, k / m), v(panjang / 2, (k + 1) / m), v(-panjang / 2, (k + 1) / m)],
        [N[0] - x, 1, N[1] - z],
        warna,
      );
      if (!hp) for (const e of [-panjang / 2, panjang / 2]) D.balok(v(e, k / m), v(e, (k + 1) / m), 0.07, rangka);
    }
    for (let i = 0; i < n; i++) {
      const e = n > 1 ? -panjang / 2 + 0.4 + ((panjang - 0.8) * i) / (n - 1) : 0;
      for (const s of sisi) {
        const p = q(s * (dalam / 2 - 0.3), e);
        tiang(p[0], p[1], 0, h + 0.1, 0.11, rangka);
        if (umpak) D.kotak(p[0], p[1], 0.4, 0.4, 0, 0.35, hadap, '#aaa79e');
      }
      const A = q(-dalam / 2, e),
        B = q(dalam / 2, e);
      D.balok([A[0], h, A[1]], [B[0], h, B[1]], 0.07, rangka);
    }
  };
  // payung besar dengan meja dan kursi putih (halaman Student Affairs)
  F.payung = (x, z, { warna = '#a7a49c', r = 1.5, kursi = true } = {}) => {
    gelang(x, z, 0.035, 0, 2.5, '#d5d6d2', 6);
    const n = hp ? 6 : 8,
      p = (i, q, y) => [x + Math.cos((i / n) * 2 * PI) * q, y, z + Math.sin((i / n) * 2 * PI) * q];
    for (let i = 0; i < n; i++) {
      const N = p(i + 0.5, 1, 0);
      bidang(
        'tenda',
        [p(i, r, 2.05), p(i + 1, r, 2.05), p(i + 1, r * 0.55, 2.42), p(i, r * 0.55, 2.42)],
        [N[0] - x, 1.4, N[2] - z],
        warna,
        i % 2 ? 0.94 : 1,
      );
      bidang('tenda', [p(i, r * 0.55, 2.42), p(i + 1, r * 0.55, 2.42), [x, 2.6, z]], [N[0] - x, 4, N[2] - z], warna);
    }
    if (!kursi) return;
    D.tabung(x, z, 0.5, 0.7, 0.74, '#dcdcd6', { n: hp ? 5 : 10 });
    if (!hp)
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + undi(x, z),
          X = x + Math.cos(a) * 1.05,
          Z = z + Math.sin(a) * 1.05;
        D.kotak(X, Z, 0.42, 0.42, 0.4, 0.45, a, '#dcdcd6');
        D.kotak(X + Math.cos(a) * 0.22, Z + Math.sin(a) * 0.22, 0.04, 0.42, 0.45, 0.88, a, '#dcdcd6');
        for (const e of [-0.17, 0.17]) tiang(X + e * Math.cos(a), Z + e * Math.sin(a), 0, 0.4, 0.04, '#c9c9c3');
      }
  };

  // ---------- benda di jalan ----------
  // penutup saluran jeruji (foto 120): bingkai beton, lubang gelap, jeruji besi. y = tinggi permukaan di situ
  F.jeruji = (
    x,
    z,
    r,
    panjang = 1.7,
    lebar = 1,
    { y = 0.045, bingkai = 0.16, jarak = 0.16, beton = '#a9a69d' } = {},
  ) => {
    D.plat(D.sudut(x, z, panjang + bingkai * 2, lebar + bingkai * 2, r), y, beton);
    D.plat(D.sudut(x, z, panjang, lebar, r), y + 0.006, '#1c1d1d', { b: 'hias' });
    if (hp) return;
    const c = Math.cos(r),
      s = Math.sin(r),
      n = Math.round(lebar / jarak);
    for (let i = 1; i < n; i++) {
      const e = -lebar / 2 + (lebar * i) / n;
      D.plat(D.sudut(x - e * s, z + e * c, panjang, 0.035, r), y + 0.012, '#6b6e6e', { b: 'kaca' });
    }
  };
  // pos jaga (foto 120): dinding krem, kaki merah, jendela lebar bingkai gelap di empat sisi, atap limas berlisplang merah, di atas pulau berkanstin
  F.pos = (x, z, hadap, { s = 2.9, h = 2.75, nama = 'POS', pulau = true, rambu = true } = {}) => {
    const p = D.sudut(x, z, s, s, hadap);
    if (pulau) {
      const P = D.sudut(x, z, s + 1.5, s + 1.3, hadap);
      D.dinding(P, 0, 0.16, '#3a3b3b', { kaki: 1 });
      D.plat(P, 0.16, '#8b8577');
      if (!hp)
        P.forEach((a, i) => {
          const f = D.mukaKe(P, i);
          for (let u = 0.05; u < f.L; u += 1) f(u, Math.min(f.L, u + 0.5), 0.01, 0.16, '#dcdad3');
        });
    }
    D.dinding(p, 0.1, h, '#e3d9bf');
    const muka = F.sisi(p);
    muka.forEach((f, i) => {
      f.kotak(0, f.L, 0.1, 0.78, 0.06, F.MR);
      if (undi(i, 1) < 2)
        F.jendela(f, 0.32, f.L - 0.32, 1.22, 2.35, {
          bagi: 2,
          kusen: '#2a2725',
          lebar: 0.09,
          sela: 0.07,
          kaca: '#30383b',
          tirai: 0,
        });
      if (i === 0 && !hp) f.kotak(0.2, f.L - 0.2, 1.06, 1.13, 0.1, '#cfc6ae');
    });
    const g = D.geser(p, 0.95);
    D.dinding(g, h - 0.06, h + 0.24, F.MR);
    D.plat(g, h - 0.06, '#c9c2ae', { turun: true });
    D.limas(p, h + 0.22, 1.35, '#6d4a3d', { lebih: 1.05, bawah: F.MR });
    const q = lokal(x, z, hadap),
      f = F.depan(q(s / 2, -s / 2), q(s / 2, s / 2));
    if (nama)
      F.tulis(
        f,
        s * 0.3,
        s * 0.3 + 0.5,
        1.6,
        2.15,
        { teks: nama.split(' '), latar: '#3c7d80', warna: '#e9efec' },
        { maju: 0.09, titik: 110 },
      );
    if (rambu)
      for (const [e, j] of [
        [s * 0.12, 'serong'],
        [s * 0.12 + 0.72, 'masuk'],
      ]) {
        const v = q(s / 2 + 0.35, e);
        F.rambu(v[0], v[1], hadap, j, { h: 1.2, s: 0.66 });
      }
  };
  // gapura di atas jalan (foto 70): dua kaki krem, balok, dan atap genteng rendah. hadap = arah jalan
  F.portal = (
    x,
    z,
    hadap,
    { lebar = 8, h = 4.1, tebal = 1.1, warna = '#ddd5c2', atap = '#8a5a48', kaki = [0.55, 0.9] } = {},
  ) => {
    const q = lokal(x, z, hadap);
    for (const e of [-1, 1]) D.kotak(...q(0, (e * lebar) / 2), kaki[1], kaki[0], 0, h, hadap, warna, { atap: false });
    D.kotak(x, z, tebal, lebar + 1, h, h + 0.5, hadap, warna, { bawah: true });
    D.limas(D.sudut(x, z, tebal, lebar + 1, hadap), h + 0.5, 0.75, atap, { lebih: 0.45 });
  };
  // tiang palang parkir (palang merah putih); ke = kiri (-1) atau kanan (1)
  F.palang = (x, z, hadap, ke = 1, L = 3.2) => {
    const q = lokal(x, z, hadap);
    D.kotak(x, z, 0.32, 0.42, 0, 1.05, hadap, '#c9a02f');
    const n = hp ? 1 : 6;
    for (let i = 0; i < n; i++) {
      const a = q(0.24, (ke * L * i) / n),
        b = q(0.24, (ke * L * (i + 1)) / n);
      D.balok([a[0], 0.92, a[1]], [b[0], 0.92, b[1]], 0.05, i % 2 ? '#e8e6df' : F.MR, { h: 0.1 });
    }
  };
  // menara rangka baja di latar: empat kaki mengecil ke atas dengan silangan
  F.menara = (x, z, { h = 40, a = 4.5, b = 0.8, ruas = 9, warna = '#a9a5a0', t = 0.13 } = {}) => {
    if (hp) ruas = 4;
    const p = (i, k) => {
      const s = (a + ((b - a) * i) / ruas) / 2;
      return [x + [-s, s, s, -s][k % 4], (h * i) / ruas, z + [-s, -s, s, s][k % 4]];
    };
    for (let i = 0; i < ruas; i++)
      for (let k = 0; k < 4; k++) {
        D.balok(p(i, k), p(i + 1, k), t, warna);
        D.balok(p(i, k), p(i + 1, k + 1), t * 0.6, warna);
        if (!hp) {
          D.balok(p(i, k + 1), p(i + 1, k), t * 0.6, warna);
          D.balok(p(i + 1, k), p(i + 1, k + 1), t * 0.6, warna);
        }
      }
  };
  return F;
}
