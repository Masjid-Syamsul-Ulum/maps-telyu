// Masjid Syamsul Ulum: ruang utama, serambi kisi, aula beratap lengkung, paviliun, menara, dan halamannya.
// Bentuknya dari foto 360 di sekeliling dan di dalam masjid (31 Desember 2026). Isi balkon dan bangunan kecil cukup bentuk sederhana.
//   await masjid(K, D, F, T)          bangunan, dipanggil gedung.js
//   tanahMasjid({ datar, garis, kanstin })   halaman, dipanggil tanah.js
//   kebunMasjid(terpakai, hp)        pohon dan semak, dipanggil pohon.js
// Letak ditulis sebagai [u, t]: meter ke utara dan ke timur dari pusat masjid (lihat msu di denah.js).
import { msu, petakMsu as petak } from './denah.js';
import { undi } from '../../perkakas/fasad.js';
const PUTAR = 0.3661,
  BATU = '#c9bfad',
  GADING = '#dcd6c8',
  BIRU = '#a9b7bb',
  LIS = '#8d99a1',
  KAYU = '#8a563c',
  GELAP = '#1d2224';

// kisi bintang segi delapan, dilukis sendiri; lubangnya tembus pandang
function kisi(T, hp) {
  const n = hp ? 128 : 256,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  g.strokeStyle = '#fff';
  g.lineWidth = n * 0.034;
  const s = n / 2;
  for (let i = -1; i < 3; i++)
    for (let j = -1; j < 3; j++) {
      const x = (i + 0.5) * s,
        y = (j + 0.5) * s;
      for (const a of [0, Math.PI / 4]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.strokeRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6);
        g.restore();
      }
      for (let q = 0; q < 8; q++) {
        const a = (q * Math.PI) / 4;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42);
        g.lineTo(x + Math.cos(a) * s * (q % 2 ? 0.71 : 0.5), y + Math.sin(a) * s * (q % 2 ? 0.71 : 0.5));
        g.stroke();
      }
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = hp ? 2 : 8;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, alphaTest: 0.4, roughness: 0.8, side: T.DoubleSide });
}

// lantai kayu mengilap: bilah pendek berselang-seling, warnanya sedikit berbeda-beda
function parket(T, hp) {
  const n = 256,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  for (let j = 0; j < 16; j++)
    for (let i = -1; i < 4; i++) {
      const v = 212 + 36 * undi(i & 3, j, 2);
      g.fillStyle = `rgb(${v | 0},${(v * 0.98) | 0},${(v * 0.95) | 0})`;
      g.fillRect(i * 64 + (j % 4) * 16, j * 16, 63.6, 15.7);
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = hp ? 2 : 8;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.38, envMapIntensity: 0.4 });
}

export async function masjid(K, D, F, T) {
  const hp = K.ringkas;
  K.BAHAN.kisi ||= ['kisi', kisi(T, hp), 0.95];
  K.BAHAN.parket ||= ['parket', parket(T, hp), 1.2];
  // kotak di koordinat setempat, dan mukanya: B barat, U utara, T timur, S selatan
  const kotak = (u0, u1, t0, t1, y0, y1, w, o) =>
      D.kotak(...msu((u0 + u1) / 2, (t0 + t1) / 2), u1 - u0, t1 - t0, y0, y1, PUTAR, w, o),
    muka = (u0, u1, t0, t1) => {
      const [B, U, Tm, S] = [
        [msu(u1, t0), msu(u0, t0)],
        [msu(u1, t1), msu(u1, t0)],
        [msu(u0, t1), msu(u1, t1)],
        [msu(u0, t0), msu(u0, t1)],
      ].map(q => {
        // F.depan melihat dari luar: kanan muka barat adalah selatan
        return F.depan(...q);
      });
      return { B, U, T: Tm, S };
    },
    titik3 = (u, t, y) => {
      const [x, z] = msu(u, t);
      return [x, y, z];
    },
    arah = (u, y, t) => [0.934 * u - 0.355 * t, y, 0.358 * u + 0.935 * t],
    C = K.C,
    // lembar atap: bahan seng tampak dari dua sisi; di mode ringkas dibuat dua muka dari bahan tembok yang sudah ada
    lembar = (P, N, w, b = 'seng') => {
      D.bidang(hp ? 'tembok' : b, P, N, C(w));
      if (hp)
        D.bidang(
          'tembok',
          P.map(([x, y, z]) => [x, y - 0.04, z]),
          N.map(v => -v),
          C(w, 0.6),
        );
    };
  // bingkai runcing khas masjid: v0 kaki, vb bahu, vp puncak
  const runcing = (f, u, w, v0, vb, vp, { warna = '#e6e2d6', tebal = 0.12, tonjol = 0.12, kaca = '#2b3336' } = {}) => {
    const q = [
      [u - w / 2, v0],
      [u + w / 2, v0],
      [u + w / 2, vb],
      [u, vp],
      [u - w / 2, vb],
    ];
    if (kaca)
      D.bidang(
        'kacarata',
        q.map(([a, v]) => F.L3(f, a, 0.04, v)),
        f.N,
        C(kaca, 0.7 + 0.6 * undi(u, v0, f.L)),
      );
    q.forEach((a, i) => {
      const b = q[(i + 1) % 5];
      if (hp && !i) return;
      D.balok(F.L3(f, a[0], tonjol / 2, a[1]), F.L3(f, b[0], tonjol / 2, b[1]), tebal, warna, { h: tonjol + 0.04 });
    });
  };
  const jendelakecil = (f, u, V) => {
    for (const v of V) {
      if (!hp) f(u - 0.48, u + 0.48, v - 0.48, v + 0.48, '#c2b18f', { maju: 0.03 });
      f.kotak(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 0.07, '#dcd6c6');
      f(u - 0.23, u + 0.23, v - 0.23, v + 0.23, GELAP, { maju: 0.085 });
    }
  };

  // ---------- ruang utama: empat sudut batu krem, di antaranya dinding biru abu berjendela runcing dan serambi terbuka ----------
  const HS = 10.7,
    LT = 0.75; // tinggi menara sudut dan lantai
  for (const [u0, t0] of [
    [11, -18],
    [11, 11],
    [-18, -18],
    [-18, 11],
  ]) {
    const m = muka(u0, u0 + 7, t0, t0 + 7);
    kotak(u0, u0 + 7, t0, t0 + 7, 0, HS, BATU);
    kotak(u0 + 0.35, u0 + 6.65, t0 + 0.35, t0 + 6.65, HS, HS + 0.02, '#8b8983');
    for (const n of ['B', 'U', 'T', 'S']) {
      const luar = { B: t0 < 0, T: t0 > 0, U: u0 > 0, S: u0 < 0 }[n],
        f = m[n];
      if (!luar) {
        jendelakecil(f, n === 'B' || n === 'T' ? 3.5 : 3.5, [8.9]);
        continue;
      }
      if (!hp) {
        // sambungan batu tempel 60 x 120 cm
        for (let v = 0.6; v < HS - 0.1; v += 0.6) f(0, f.L, v - 0.01, v + 0.01, '#b3a37f', { maju: 0.012 });
        for (let u = 1.2; u < f.L - 0.3; u += 1.2) f(u - 0.01, u + 0.01, 0.6, HS, '#b5a583', { maju: 0.012 });
        // kaki dinding lembap dan berlumut
        for (let i = 0; i < 7; i++) f(i, i + 1, 0, 0.25 + 0.7 * undi(i, u0, t0, f.N[0]), '#a08d69', { maju: 0.02 });
      }
      // jendelanya dekat ke sisi yang bersambung dengan dinding tengah
      const kanan = { B: u0 > 0, U: t0 > 0, T: u0 < 0, S: t0 < 0 }[n];
      jendelakecil(f, kanan ? 5.3 : 1.7, n === 'U' ? [5.6, 7.4, 9.2] : [1.5, 3.7, 5.9, 8.1]);
    }
    if (t0 > 0) {
      // celah gelap tegak di sudut timur
      const f = u0 > 0 ? m.U : m.S;
      for (const e of [0.7, 1.5, 2.3])
        f(u0 > 0 ? e - 0.09 : f.L - e - 0.09, u0 > 0 ? e + 0.09 : f.L - e + 0.09, 0.4, HS - 0.2, '#3d3a34');
    }
  }
  await K.jeda();
  // badan: lantai bawah menjorok ke dalam, lantai atas maju; sisi barat menerus sampai atas
  kotak(-16.8, 16.8, -17, 16.8, 0, LT, '#a9a59a');
  D.dinding(petak(-16.6, 16.6, -17, 16.6), 4.1, 8.9, BIRU, { lewat: [0] });
  for (const q of [
    [11, 16.6, -11, 11],
    [-16.6, -11, -11, 11],
    [-11, 11, 11, 16.6],
  ])
    D.plat(petak(...q), 4.1, KAYU, { turun: true });
  const badan = muka(-16.6, 16.6, -17, 16.6),
    dalam = muka(-13.6, 13.6, -17, 13.6),
    pinggir = muka(-16.8, 16.8, -17, 16.8);
  for (const n of ['U', 'T', 'S']) {
    const f = badan[n],
      g = dalam[n],
      p = pinggir[n],
      c = f.L / 2,
      cp = p.L / 2;
    // empat kelompok jendela: satu lebar tinggi diapit dua yang ramping
    for (let i = 0; i < 4; i++) {
      const m = c - 8.25 + i * 5.5;
      runcing(f, m, 1.35, 5.1, 6.6, 7.6);
      for (const e of [-1.45, 1.45]) runcing(f, m + e, 0.8, 5.1, 6.1, 6.8);
    }
    F.kolom(
      f,
      [-10.8, -5.5, 0, 5.5, 10.8].map(e => c + e),
      4.1,
      8.7,
      { lebar: 0.42, tonjol: 0.35, warna: GADING },
    );
    F.kolom(
      p,
      [-10.8, -5.5, 0, 5.5, 10.8].map(e => cp + e),
      LT,
      4.1,
      { lebar: 0.5, tonjol: 0.12, warna: GADING },
    );
    F.balok(f, [4.25], c - 11, c + 11, { tinggi: 0.45, tonjol: 0.3, warna: GADING });
    // pintu kayu berkaca di antara selasar dan ruang salat, terbuka di tengah; dilihat dari luar dan dari dalam
    for (const h of [g, F.depan(g.titik(g.L), g.titik(0))])
      for (const [a, b, k] of [
        [-10.9, -1.7, 6],
        [1.7, 10.9, 6],
      ])
        F.dindingkaca(h, h.L / 2 + a, h.L / 2 + b, LT + 0.08, 4, {
          kolom: k,
          baris: 3,
          kaca: '#56605f',
          rangka: '#6b3f2b',
          tebal: 0.12,
          tonjol: 0.05,
        });
    // tembok sandaran berlubang kotak, terbuka di tengah untuk tangga
    for (const [a, b] of [
      [-10.6, n === 'T' ? -8 : -2.8],
      [n === 'T' ? 8 : 2.8, 10.6],
    ]) {
      p.kotak(cp + a, cp + b, LT, LT + 0.95, 0.14, '#e4ded0', { mulai: -0.12 });
      if (!hp)
        for (let u = cp + a + 0.35; u < cp + b - 0.2; u += 0.5) {
          p(u - 0.1, u + 0.1, LT + 0.6, LT + 0.8, GELAP, { maju: 0.03 });
        }
    }
    // undakan: di utara dan timur selebar serambi, di selatan sempit
    const w = n === 'S' ? 2.6 : n === 'T' ? 7.8 : 2.8;
    for (let i = 0; i < 4; i++)
      p.kotak(cp - w, cp + w, 0, LT - 0.15 * (i + 1), 0.34 * (i + 1), i % 2 ? '#a89d8d' : '#b3a897', { mulai: 0 });
  }
  await K.jeda();
  // ruang salat: lantai kayu mengilap, tiang abu, dinding kiblat putih dengan mihrab hijau, balkon berkaca kayu di tiga sisi
  {
    const R = 11.05,
      B = -16.55,
      PL = 9,
      dari = (u0, t0, u1, t1) => F.depan(msu(u0, t0), msu(u1, t1)),
      ABU = '#7d8990',
      PUTIH = '#d3d6d4';
    D.plat(petak(-R, R, B, R), LT + 0.012, '#9c5c30', { b: 'parket' });
    for (const q of [
      [R, 13.6, -11, 11],
      [-13.6, -R, -11, 11],
      [-R, R, R, 13.6],
    ])
      D.plat(petak(...q), LT + 0.012, '#9c5c30', { b: 'parket' });
    D.plat(petak(-R, R, B, R), PL, '#74392a', { turun: true });
    if (!hp) {
      for (let u = -10; u <= 10; u += 2) D.balok(titik3(u, B, PL - 0.1), titik3(u, R, PL - 0.1), 0.16, '#5c2b20');
      for (let t = -15; t <= 10; t += 2) D.balok(titik3(-R, t, PL - 0.12), titik3(R, t, PL - 0.12), 0.16, '#5c2b20');
    }
    for (const u of [-7, 0, 7])
      for (const t of [-11, -3, 5])
        kotak(u - 0.25, u + 0.25, t - 0.25, t + 0.25, PL - 0.24, PL - 0.2, '#fffdf2', { bawah: true });
    const q = dari(-R, B, R, B),
      c = q.L / 2,
      polos = (f, a, b, v0, v1, w, maju = 0) => f(a, b, v0, v1, w, { b: 'tembok', maju });
    polos(q, 0, c - 2, LT, 8.3, PUTIH);
    polos(q, c + 2, q.L, LT, 8.3, PUTIH);
    polos(q, c - 2, c + 2, 7.6, 8.3, PUTIH);
    q.kotak(c - 2.3, c + 2.3, 3.5, 7.7, 0.3, '#dfe1de');
    polos(q, c - 2, c + 2, LT, 3.5, '#2f5a2a', -0.2);
    if (!hp)
      for (let i = 0; i < 60; i++) {
        const a = c - 1.9 + 3.6 * undi(i, 1),
          v = LT + 2.6 * undi(i, 2),
          k = 0.5 + undi(i, 3);
        q(a, a + 0.24, v, v + 0.2, [0.05 * k, 0.16 * k, 0.035 * k], { maju: -0.17 + 0.0015 * i });
      }
    // panel putih melengkung ke dalam ruang, bertiang abu
    for (const [a, b] of [
      [0.3, 4.3],
      [4.9, 8.6],
      [q.L - 8.6, q.L - 4.9],
      [q.L - 4.3, q.L - 0.3],
    ]) {
      const n = hp ? 3 : 8,
        e = i => 0.12 + 0.5 * Math.sin((Math.PI * i) / n),
        u = i => a + ((b - a) * i) / n;
      for (let i = 0; i < n; i++)
        D.bidang(
          'tembok',
          [
            F.L3(q, u(i), e(i), LT),
            F.L3(q, u(i + 1), e(i + 1), LT),
            F.L3(q, u(i + 1), e(i + 1), 7.5),
            F.L3(q, u(i), e(i), 7.5),
          ],
          q.N,
          C(PUTIH, 0.94 + 0.06 * Math.sin((Math.PI * (i + 0.5)) / n)),
        );
      D.plat(
        Array.from({ length: n + 1 }, (_, i) => q.titik(u(i), e(i))),
        7.5,
        PUTIH,
      );
    }
    F.kolom(q, [0.15, 4.6, 8.9, q.L - 8.9, q.L - 4.6, q.L - 0.15], LT, 8.3, { lebar: 0.42, tonjol: 0.4, warna: ABU });
    // sisi dalam menara sudut di kiri kanan dinding kiblat sudah batu; balkon mulai dari situ
    for (const f of [dari(R, -11, R, R), dari(-R, R, -R, -11), dari(R, R, -R, R)]) {
      const L = f.L;
      polos(f, 0, L, 4.05, 4.75, '#d9d4c6', 0.05);
      F.dindingkaca(f, 0.1, L - 0.1, 4.8, 7.4, {
        kolom: 16,
        baris: 2,
        kaca: '#7c8580',
        rangka: '#6b3527',
        tebal: 0.1,
        tonjol: 0.04,
      });
      polos(f, 0, L, 7.45, 8.3, '#dcd8cb', 0.05);
      F.kolom(
        f,
        [0.25, L * 0.27, L * 0.5 - (L * 0.23) / 2 + 0.6, L * 0.73, L - 0.25].filter((_, i) => i !== 2),
        LT,
        8.4,
        { lebar: 0.42, tonjol: 0.3, warna: ABU },
      );
    }
    // jendela atas tepat di bawah langit-langit: garis terang keliling
    for (const f of [q, dari(R, B, R, R), dari(-R, R, -R, B), dari(R, R, -R, R)]) {
      f(0, f.L, 8.3, PL, '#f3f1e8', { maju: 0.02 });
      if (!hp) for (let u = 0.6; u < f.L; u += 0.9) f(u - 0.05, u + 0.05, 8.3, PL, '#8c8b84', { maju: 0.03 });
    }
    // pembatas kayu saf wanita di sudut tenggara
    kotak(-10.8, -3.2, 5.9, 6, LT, LT + 1.25, '#5c3324');
    kotak(-3.3, -3.2, 6, 10.8, LT, LT + 1.25, '#5c3324');
  }
  await K.jeda();
  // tritisan lebar berlangit-langit kayu di antara menara sudut
  const EV = 8.15,
    TV = 0.75;
  for (const [a, b] of [
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    const q = (s, d, y) => titik3(a * d + (b ? s : 0), b * d + (a ? s : 0), y),
      N = y => arah(a, y, b);
    for (const [d0, d1, y0, y1, w, bh, ny] of [
      [16.6, 20.4, EV + 0.45, EV, KAYU, 'tembok', -9],
      [12, 20.4, 10.4, EV + TV, '#77493c', 'genteng', 2],
    ])
      D.bidang(bh, [q(-12.6, d0, y0), q(12.6, d0, y0), q(12.6, d1, y1), q(-12.6, d1, y1)], N(ny), C(w));
    D.bidang(
      'tembok',
      [q(-12.6, 20.4, EV), q(12.6, 20.4, EV), q(12.6, 20.4, EV + TV), q(-12.6, 20.4, EV + TV)],
      N(0),
      C(LIS),
    );
    for (const s of [-12.6, 12.6])
      D.bidang(
        'tembok',
        [q(s, 16.6, EV + 0.45), q(s, 20.4, EV), q(s, 20.4, EV + TV), q(s, 16.6, 9.8)],
        arah(b ? Math.sign(s) : 0, 0, a ? Math.sign(s) : 0),
        C(LIS),
      );
    if (!hp)
      for (let s = -10; s <= 10; s += 4)
        D.kotak(
          ...msu(a * 18.6 + (b ? s : 0), b * 18.6 + (a ? s : 0)),
          0.22,
          0.22,
          EV + 0.16,
          EV + 0.24,
          PUTAR,
          '#e9e4d6',
          { bawah: true },
        );
  }
  // atap tengah bertingkat, puncaknya bertiang kecil
  D.dinding(petak(-16.8, 16.8, -17, 16.8), 8.9, 9.7, BATU);
  D.plat(petak(-16.8, 16.8, -17, 16.8), 9.7, '#7c7a75');
  kotak(-12, 12, -12, 12, 9.7, 11, GADING, { atap: false });
  D.limas(petak(-12, 12, -12, 12), 11, 4.6, '#7d4738', { lebih: 1.5, bawah: KAYU });
  D.tabung(...msu(0, 0), 0.09, 15.4, 18, '#b9b4a4', { n: 6, r1: 0.03 });
  if (!hp) D.tabung(...msu(14.5, 14.5), 0.62, HS, HS + 1.35, '#b7462f', { n: 12 }); // tandon jingga di sudut timur laut

  // ---------- dinding kiblat: tiga panel biru abu dipisah celah gelap, dan pintu VIP berkanopi lengkung ----------
  await K.jeda();
  const wb = muka(-11, 11, -17, 0).B;
  wb(0, 22, 0, 10.2, '#30363a', { b: 'tembok', maju: 0.02 });
  D.plat(petak(-11, 11, -17.7, -16.8), 10.25, BIRU);
  for (const [a, b] of [
    [0.75, 6.4],
    [7.2, 14.8],
    [15.6, 21.25],
  ]) {
    wb.kotak(a, b, 0, 10.25, 0.75, BIRU);
    if (!hp)
      for (let u = a; u < b - 0.1; u += 0.94) {
        const h = undi(u, 7);
        wb(u, Math.min(b, u + 0.95), 0, 0.2 + 0.55 * h, '#a1937a', { maju: 0.765 });
        if (h > 0.6) wb(u + 0.2, u + 0.3 + 0.4 * h, 1 + 5 * h, 1.2 + 5.6 * h, '#c3cbcb', { maju: 0.765 }); // cat mengelupas
      }
  }
  if (!hp)
    for (const u of [0.1, 6.5, 14.9, 21.35])
      for (const v of [2.2, 4.6, 7]) wb.kotak(u, u + 0.6, v, v + 0.7, 0.2, '#98a5a9');
  {
    const depan = [];
    for (let i = 0; i <= (hp ? 6 : 14); i++) {
      const a = -1 + (2 * i) / (hp ? 6 : 14);
      depan.push(msu(5.2 * a, -19.6 - 3.3 * Math.sqrt(Math.max(0, 1 - a * a * 0.82))));
    }
    const kan = [msu(5.2, -17.6), msu(-5.2, -17.6), ...depan];
    kotak(-3.7, 3.7, -20.4, -17.4, 0, 3.6, '#c9cdca', { atap: false });
    D.plat(kan, 3.55, '#c9c6bd', { turun: true });
    D.dinding(kan, 3.55, 4, '#d9d5c9');
    D.plat(kan, 4, '#b5b1a6');
    kotak(-4.6, 4.6, -23, -17.6, 0, 0.6, '#8f8983');
    for (let i = 0; i < 4; i++)
      kotak(-4.6 - 0.02 * i, 4.6 + 0.02 * i, -23 - 0.36 * (i + 1), -22, 0, 0.6 - 0.14 * (i + 1) + 0.02, '#99958e');
    for (const u of [-3.3, 3.3]) kotak(u - 0.32, u + 0.32, -22.6, -21.96, 0.6, 3.55, F.cat('#a98263'), { atap: false });
    const f = F.depan(msu(3.7, -20.4), msu(-3.7, -20.4)),
      c = f.L / 2;
    f.kotak(c - 1.25, c + 1.25, 0.6, 3.05, 0.12, '#3a2f2a');
    F.dindingkaca(f, c - 1.02, c + 1.02, 0.65, 2.85, {
      kolom: 2,
      baris: 1,
      kaca: '#46504e',
      rangka: '#9a9c98',
      maju: 0.14,
    });
    F.tulis(f, c - 0.9, c + 0.9, 3.08, 3.42, { teks: ['VIP GATE'], warna: '#1f8a4d' });
    const g = F.depan(msu(4, -22.75), msu(-4, -22.75));
    F.tulis(g, 0.3, g.L - 0.3, 4, 4.85, { teks: ['SYAMSUL ULUM'], warna: '#12a35a', tebal: 800 }, { titik: 110 });
    const h = muka(11, 18, 11, 18).T;
    F.tulis(h, 1.4, 6.4, 7.2, 8, { teks: ["SYAMSUL 'ULUM"], warna: '#2a8d72', tebal: 800 }, { titik: 110 });
  }

  // ---------- serambi utara: dinding kisi bintang berlubang runcing di bawah atap datar berlangit-langit kayu ----------
  await K.jeda();
  kotak(17, 28, -11, 11, 0, 0.14, '#b9b4a8');
  D.plat(petak(16.9, 29.8, -13, 13), 3.85, KAYU, { turun: true });
  D.dinding(petak(16.9, 29.8, -13, 13), 3.85, 4.6, LIS);
  D.plat(petak(16.9, 29.8, -13, 13), 4.6, '#8f9290');
  const panel = (f, a, b) => {
    // satu petak: kisi di sekeliling lubang runcing, bingkai putih, ambang di bawah
    const m = (a + b) / 2,
      w = Math.min(1.15, (b - a) * 0.5),
      [v0, vb, vp, v1] = [0.55, 2.2, 2.8, 3.5],
      N = f.N,
      c = C('#d3d6d6'),
      s = q =>
        D.bidang(
          'kisi',
          q.map(([u, v]) => F.L3(f, u, -0.1, v)),
          N,
          c,
          { uv: q.map(([u, v]) => [(u - m) / 0.95, v / 0.95]) },
        );
    s([
      [a, v0],
      [m - w / 2, v0],
      [m - w / 2, vb],
      [a, vb],
    ]);
    s([
      [m + w / 2, v0],
      [b, v0],
      [b, vb],
      [m + w / 2, vb],
    ]);
    s([
      [a, vb],
      [m - w / 2, vb],
      [m, vp],
      [m, v1],
      [a, v1],
    ]);
    s([
      [m + w / 2, vb],
      [b, vb],
      [b, v1],
      [m, v1],
      [m, vp],
    ]);
    runcing(f, m, w, v0, vb, vp, { warna: '#eceae3', tebal: 0.1, tonjol: 0.1, kaca: null });
    f.kotak(a, b, 0.1, v0, 0.22, GADING, { mulai: -0.2 });
    f.kotak(a, b, v1, 3.85, 0.22, GADING, { mulai: -0.2 });
  };
  const ser = muka(17, 28, -11, 11);
  for (const [f, U] of [
    [ser.U, [0.2, 2.45, 4.7, 6.95, 9.2, null, 12.8, 15.05, 17.3, 19.55, 21.8]],
    [ser.B, [0.2, 2.75, 5.3, 7.85, 10.4]],
    [ser.T, [0.6, 3.15, 5.7, 8.25, 10.8]],
  ]) {
    U.forEach((u, i) => {
      if (u === null) return;
      if (U[i + 1]) panel(f, u + 0.17, U[i + 1] - 0.17);
      f.kotak(u - 0.17, u + 0.17, 0, 3.85, 0.42, GADING, { mulai: -0.25 });
    });
  }
  if (!hp)
    for (let t = -9; t <= 9; t += 3.6) {
      for (const u of [23, 28.9]) D.tabung(...msu(u, t), 0.1, 3.82, 3.86, '#f0ead9', { n: 8 });
    }

  // ---------- aula timur: atap lengkung rangka baja, tengahnya lembar tembus cahaya kejinggaan ----------
  await K.jeda();
  {
    const [t0, t1] = [18.6, 42.5],
      n = hp ? 6 : 12,
      R = 12.4,
      y = i => 4.3 + 4.4 * Math.sin((Math.PI * i) / n),
      e = i => -R + (2 * R * i) / n;
    kotak(-14, 14, 17.8, 43, 0, 0.14, '#4f7a63');
    kotak(-8, 8, 19.2, 19.7, 0.13, 0.15, '#b98a5c');
    for (const u of [-6, 6]) kotak(u - 0.25, u + 0.25, 24, 27, 0.14, 1.9, '#a9aeb0'); // loker
    for (let i = 0; i < n; i++) {
      const tengah = Math.abs(i + 0.5 - n / 2) < n / 6,
        q = [
          titik3(e(i), t0, y(i)),
          titik3(e(i + 1), t0, y(i + 1)),
          titik3(e(i + 1), t1, y(i + 1)),
          titik3(e(i), t1, y(i)),
        ],
        N = arah(-Math.cos((Math.PI * (i + 0.5)) / n) * 0.6, 1, 0);
      lembar(q, N, tengah ? '#d99a74' : '#66696a', tengah ? 'tenda' : 'seng');
      for (let t = t0; t <= t1 + 0.1; t += (t1 - t0) / (hp ? 2 : 5)) {
        const a = titik3(e(i), t, y(i) - 0.1),
          b = titik3(e(i + 1), t, y(i + 1) - 0.1);
        D.balok(a, b, 0.09, '#54585a');
        if (hp) continue;
        const c = titik3(e(i), t, y(i) - 0.65),
          d = titik3(e(i + 1), t, y(i + 1) - 0.65);
        D.balok(c, d, 0.07, '#54585a');
        D.balok(i % 2 ? a : c, i % 2 ? d : b, 0.05, '#54585a');
      }
    }
    // tritisan landai di kedua sisi panjang, talangnya, dan tiang beton
    for (const s of [-1, 1]) {
      lembar(
        [titik3(s * 11.9, t0, 4.5), titik3(s * 11.9, t1, 4.5), titik3(s * 14.9, t1, 3.5), titik3(s * 14.9, t0, 3.5)],
        arah(s * 0.3, 1, 0),
        '#8f8f8a',
      );
      D.balok(titik3(s * 14.95, t0, 3.45), titik3(s * 14.95, t1, 3.45), 0.12, '#b9bbb6');
      for (let i = 0; i < 6; i++) {
        const t = 19.4 + i * 4.4;
        kotak(s * 11.7 - 0.17, s * 11.7 + 0.17, t - 0.17, t + 0.17, 0, 4.4, '#85888a', { atap: false });
        kotak(s * 13.7 - 0.12, s * 13.7 + 0.12, t - 0.12, t + 0.12, 0, 3.9, '#85888a', { atap: false });
        if (!hp) {
          kotak(s * 11.7 - 0.3, s * 11.7 + 0.3, t - 0.3, t + 0.3, 0, 0.5, '#2f3233');
          D.balok(titik3(s * 13.7, t, 2.9), titik3(s * 14.7, t, 3.5), 0.07, '#a5a8a6');
        }
      }
    }
  }

  // ---------- tempat wudu di timur laut: ujungnya batu krem, sisi panjangnya hijau abu dengan kaca blok dan roster bata ----------
  await K.jeda();
  {
    const p = petak(15.6, 20.6, 27, 42.5),
      m = muka(15.6, 20.6, 27, 42.5);
    kotak(15.6, 20.6, 27, 42.5, 0, 3.7, '#a5b1a8', { atap: false });
    for (const f of [m.B, m.T]) f(0, f.L, 0, 3.7, BATU, { b: 'tembok', maju: 0.04 });
    const f = m.U;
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
      f.kotak(u + 2.45, u + 2.75, 0, 3.7, 0.12, '#b6c0b8');
      if (i < 2) {
        f(u, u + 2.2, 0.35, 1.6, F.cat('#b5653a'), { maju: 0.03 });
        if (!hp)
          for (let a = 0; a < 8; a++)
            for (let b = 0; b < 5; b++)
              f(u + 0.1 + a * 0.27, u + 0.22 + a * 0.27, 0.42 + b * 0.24, 0.55 + b * 0.24, '#4b2a1c', { maju: 0.045 });
      }
    }
    // atapnya miring ke utara, tebal di tepi
    const o = D.geser(p, 1.3);
    D.plat(o, 3.7, KAYU, { turun: true });
    D.dinding(o, 3.7, 4.3, LIS);
    D.plat(o, 4.3, '#8f9290');
    const g = m.S;
    for (const u of [3, 7.6, 12]) g(u - 0.5, u + 0.5, 0.1, 2.2, '#6d4a34', { maju: 0.05 });
  }

  // ---------- paviliun di barat daya: atap datar bertepi abu, tiang miring ke luar, meja panjang berhias roster ----------
  await K.jeda();
  {
    const [u0, u1, t0, t1] = [-29.6, -19.6, -22, -12],
      m = muka(u0, u1, t0, t1),
      w = '#b9bdb8',
      H = 3.35;
    kotak(u0, u1, t0 - 0.2, t1, 0, 0.32, '#6e5447');
    kotak(u0, u0 + 0.2, t0, t1, 0, H, w, { atap: false });
    kotak(u1 - 0.2, u1, t0 + 3, t1, 0, H, w, { atap: false });
    kotak(u0, u1, t1 - 0.2, t1, 0, H, '#3b3f40', { atap: false });
    m.S(1, 4.2, 1.1, 2.4, GELAP, { maju: 0.04 });
    for (let i = 0; i < (hp ? 1 : 4); i++) m.S(1, 4.2, 2.45 + i * 0.2, 2.6 + i * 0.2, KAYU, { maju: 0.05 });
    for (const u of [u0 + 0.25, -26.4, -23, u1 - 0.25])
      D.balok(titik3(u, t0 + 0.3, 0.3), titik3(u, t0 - 0.35, H), 0.34, w, { h: 0.5 });
    const o = petak(u0 - 1.2, u1 + 1.2, t0 - 1.8, t1 + 0.6);
    D.plat(o, H, KAYU, { turun: true });
    D.dinding(o, H, H + 0.75, '#a3adb0');
    D.plat(o, H + 0.75, '#8b8e8d');
    kotak(-28.4, -21.4, -15.6, -14.9, 0.32, 1.35, F.cat('#855640'));
    kotak(-28.5, -21.3, -15.7, -14.8, 1.35, 1.43, '#c9c4b6');
  }
  // tangga selatan berkanopi seng, dan kamar kecil beratap seng berkarat
  {
    lembar(
      [titik3(-20.4, -2.2, 3.5), titik3(-20.4, 2.2, 3.5), titik3(-27, 2.2, 2.7), titik3(-27, -2.2, 2.7)],
      [0, 1, 0],
      '#8d8f8b',
    );
    for (const u of [-21, -26.6])
      for (const t of [-1.9, 1.9])
        D.tabung(...msu(u, t), 0.06, 0, u > -22 ? 3.4 : 2.75, '#e2e2dd', { n: 6, tutup: false });
    const p = petak(-32.5, -28.4, 5.5, 15),
      m = muka(-32.5, -28.4, 5.5, 15);
    D.dinding(p, 0, 2.7, '#d8c69c');
    D.limas(p, 2.7, 1.15, '#a07f6b', { b: hp ? 'tembok' : 'seng', lebih: 0.8 });
    for (const [f, a] of [
      [m.B, 1],
      [m.S, 2],
      [m.S, 5],
    ])
      f(a, a + 0.95, 0.05, 2.1, '#3b3530', { maju: 0.04 });
    for (let u = 1; u < 9; u += 1.7) F.jendela(m.U, u, u + 0.8, 2, 2.4, { bagi: 1, kusen: '#8c7a5a', tirai: 0 });
  }

  // ---------- menara: empat tiang putih di atas bilik abu bertiang merah ----------
  await K.jeda();
  {
    const [u, t] = [13.7, -41],
      MR = F.cat('#b3271f'),
      q = (r, y0, y1, w, o) => kotak(u - r, u + r, t - r, t + r, y0, y1, w, o),
      m = muka(u - 2, u + 2, t - 2, t + 2);
    q(3.6, 0, 0.35, '#a9a698');
    q(2, 0.35, 3, '#9a9c9b', { atap: false });
    for (const f of [m.B, m.U, m.T, m.S]) for (const a of [0.2, 3.8]) f.kotak(a - 0.17, a + 0.17, 0.35, 3, 0.16, MR);
    for (const f of [m.B, m.T]) f(1.2, 2.8, 0.4, 2.6, MR, { maju: 0.04 });
    q(2.75, 3, 3.42, MR, { bawah: true });
    let y = 3.42;
    for (const [r, h] of [
      [1.25, 5],
      [1.08, 4.4],
      [0.9, 3.4],
    ]) {
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        kotak(u + a * r - 0.23, u + a * r + 0.23, t + b * r - 0.23, t + b * r + 0.23, y, y + h, '#e6e8e8', {
          atap: false,
        });
      q(r + 0.3, y + h - 0.1, y + h + 0.35, '#dfe2e2', { bawah: true });
      if (!hp && y < 4)
        for (const v of [0.45, 0.9])
          for (const s of [-1, 1]) {
            D.balok(titik3(u - r, t + s * r, y + v), titik3(u + r, t + s * r, y + v), 0.05, '#3d86b8');
            D.balok(titik3(u + s * r, t - r, y + v), titik3(u + s * r, t + r, y + v), 0.05, '#3d86b8');
          }
      y += h + 0.25;
    }
    q(0.75, y, y + 1.2, '#4d565b');
    D.limas(petak(u - 0.95, u + 0.95, t - 0.95, t + 0.95), y + 1.2, 1, '#e3e5e4', { b: 'tembok', lebih: 0.1 });
  }

  // ---------- halaman: lampu batu berbola, bangku, tembok rendah, bak tanaman, tempat sampah, dan lorong beratap seng ----------
  for (let i = 0; i < 9; i++) {
    const [u, t] = [14 - i * 6.6, -27.1];
    kotak(u - 0.27, u + 0.27, t - 0.27, t + 0.27, 0, 0.85, '#bdb7a3');
    kotak(u - 0.33, u + 0.33, t - 0.33, t + 0.33, 0.85, 0.94, '#7f8d9a');
    if (!hp)
      for (const f of Object.values(muka(u - 0.27, u + 0.27, t - 0.27, t + 0.27))) f(0.09, 0.45, 0.12, 0.7, '#4b4a45');
    for (const [r, a, b, r1] of hp
      ? [[0.18, 0.94, 1.25, 0.12]]
      : [
          [0.09, 0.94, 1.03, 0.2],
          [0.2, 1.03, 1.17, 0.2],
          [0.2, 1.17, 1.32, 0.07],
        ])
      D.tabung(...msu(u, t), r, a, b, '#efe6cc', { n: hp ? 6 : 10, r1 });
  }
  kotak(20, 20.25, -27, -21, 0, 0.75, '#c4c0b2'); // tembok rendah di tepi plaza
  for (const [u, t] of [
    [20.9, -25],
    [20.9, -22.6],
    [27, -20],
  ]) {
    kotak(u - 0.2, u + 0.2, t - 0.8, t + 0.8, 0.42, 0.48, '#26402f', { bawah: true });
    const b = u > 24 ? 0.22 : -0.22;
    kotak(u + b - 0.03, u + b + 0.03, t - 0.8, t + 0.8, 0.5, 0.92, '#26402f');
    for (const e of [-0.7, 0.7])
      kotak(u - 0.2, u + 0.2, t + e - 0.03, t + e + 0.03, 0, 0.42, '#1f2a24', { atap: false });
  }
  F.tong(...msu(18.9, -15.5), F.cat('#c9a227'));
  F.tong(...msu(18.9, -14.7), F.MR);
  // bak tanaman berdinding batu di kaki dinding kiblat
  for (const [a, b] of [
    [6, 17.6],
    [-18, -6],
  ]) {
    kotak(a, b, -24, -23.75, 0, 0.32, '#b9b5a6');
    for (const u of [a, b - 0.25]) kotak(u, u + 0.25, -24, -18, 0, 0.32, '#b9b5a6');
  }
  kotak(21.4, 21.65, 18.4, 26, 0, 0.4, '#aaa698');
  if (!hp) kotak(16.2, 17.3, 18.8, 26, 0, 0.95, '#3f5f2a', { b: 'rumput' }); // pagar tanaman pendek di depan aula
  F.lengkung(-715.4, 378.5, 0, {
    panjang: 31,
    dalam: 3.1,
    h: 2.55,
    naik: 0.6,
    n: hp ? 4 : 8,
    warna: '#8b7f76',
    rangka: '#a5a39c',
  });
}

// halaman: jalan setapak barat berkanstin, plaza batu, pelataran beton di sekitar aula, bak tanaman, dan setapak keliling
export function tanahMasjid({ datar, garis, kanstin }) {
  const beton = { e: () => [3, 3], sd: 1 };
  datar(4, 3, [...petak(-34, 34, -28, 46)], 0.004, { sd: 43 });
  // depan serambi utara: tanah berserasah, bukan rumput lapangan
  datar(4, 3, [msu(27, -30), msu(34, -27), msu(41, -10), msu(41, 24), msu(27, 24)], 0.031, { sd: 43 });
  datar(7, 3, petak(-18, 21.5, 17.8, 47), 0.03, beton);
  datar(7, 3, petak(-20, -17, -14, 18), 0.026, beton);
  datar(7, 3, petak(-29.6, -19.6, -24.8, -22), 0.03, beton);
  datar(7, 3, petak(-4.6, 4.6, -25, -23), 0.03, beton);
  datar(9, 3, petak(20.2, 28, -29, -11), 0.034, { a: 0.366, o: msu(20.2, -29) });
  datar(9, 3, petak(28, 30.4, -13, 13), 0.034, { a: 0.366, o: msu(20.2, -29) });
  for (const [a, b] of [
    [6, 17.6],
    [-18, -6],
  ])
    datar(5, 2, petak(a, b, -24, -17.6), 0.05, { sd: 16 });
  const S = [
    [20, -26],
    [0, -26],
    [-20, -26],
    [-34, -26],
    [-43, -26],
  ].map(q => msu(...q));
  // jalur orang, bukan jalan kendaraan: beton coklat sempit berpembatas pendek
  datar(7, 3, petak(-43, 20, -26.55, -25.45), 0.04, { a: 0.366, o: msu(-43, -28), e: () => [3, 3], sd: 1 });
  for (const s of [-1, 1])
    kanstin(
      S.map((_, i) => msu([20, 0, -20, -34, -43][i], -26 + s * 0.62)),
      false,
      { sd: 41, h: 0.07, w: 0.13, bl: 0.45, jenis: 1, sisi: s },
    );
  garis(
    8,
    2,
    [msu(29.2, 13), msu(28, 19), msu(24.5, 26), msu(23.4, 44), msu(18, 48.5), msu(-14, 48.5), [-715.4, 446]],
    2.2,
    0.036,
    { sd: 3 },
  );
  garis(
    8,
    2,
    [
      [-715.4, 446],
      [-715.4, 394],
      [-715.4, 362.5],
    ],
    2.4,
    0.038,
    { sd: 3 },
  );
}

// pohon halaman, dengan undian dari letaknya: di barat jalan setapak rapat dan ramping seperti di foto, di sisi lain jarang
export function kebunMasjid(terpakai, hp) {
  const barat = (x, z) => {
      const u = (x + 675.8) * 0.934 + (z - 409.5) * 0.358,
        t = (x + 675.8) * -0.355 + (z - 409.5) * 0.935;
      return t < -24 && u > -40 && u < 20;
    },
    peneduh = [],
    semak = [];
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++) {
      const [x, z] = msu(
        16 - i * 4.7 + 2.6 * (undi(i, j, 3) - 0.5),
        -30.4 - j * 4.2 + 2.4 * (undi(i, j, 5) - 0.5) - (j % 2),
      );
      // di atas z 364 sudah jalur jalan lingkar dan pohon tepinya
      if (z < 366 || terpakai(x, z)) continue;
      const k = 0.17 + 0.09 * undi(i, j, 9);
      peneduh.push([x, z, 0.62 + 0.3 * undi(i, j, 7), 6.28 * undi(i, j, 8), [k * 0.96, k, k * 0.84], 0]);
    }
  // sisi utara: beringin dan peneduh di sekitar plaza sampai depan serambi
  for (const [u, t] of [
    [33.5, -21],
    [35, -12.5],
    [34, -3],
    [36.5, 5],
    [33.5, 12],
    [37, 19],
    [30.5, 25],
    [27.5, 35],
    [25.5, 42.5],
    [31.5, -28],
  ]) {
    const [x, z] = msu(u, t),
      k = 0.18 + 0.08 * undi(u, t);
    if (!terpakai(x, z))
      peneduh.push([x, z, 0.7 + 0.25 * undi(t, u), 6.28 * undi(u, t, 1), [k * 0.95, k, k * 0.84], 0]);
  }
  for (const [a, b] of [
    [6.8, 17],
    [-17.4, -6.6],
  ])
    for (let u = a; u < b; u += hp ? 3 : 1.25)
      for (const t of hp ? [-20.8] : [-19.2, -21, -22.8]) {
        const k = 0.44 + 0.25 * undi(u, t),
          [x, z] = msu(u + undi(t, u) - 0.5, t);
        semak.push([x, z, 0.55 + 0.5 * undi(u, t, 2), 6.28 * undi(u, t, 4), [k * 0.86, k, k * 0.8], 0]);
      }
  return { peneduh, semak, trembesi: L => L.filter(([x, z]) => !terpakai(x, z) && !barat(x, z)) };
}
