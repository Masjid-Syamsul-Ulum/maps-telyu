// Tempat wudu Masjid Syamsul Ulum untuk Tinggi dan Ultra: dua ruang granit abu mengilap dengan roster bata yang benar-benar tembus,
// keran di papan kayu, rak siku besi, bangku kotak, dan dinding aula berkeran. HP dan Ringan memakai yang sederhana di masjid-luar.js.
//   bahanWudu(T, K)   granit, kayu terang, bata, dan kaca; dipanggil bahanTeras di masjid-teras.js
//   undakanAula({ F, S, LT })   bibir, pipi, dan lajur teraso undakan timur
//   wudu({ D, F, S, kotak, petak, undi, semai, titik3, BATU, KAYU, LIS })   S = alat gambar dari salat(…), kotak = kotak masjid.js
// Bentuknya dari foto 904, 906, 908, dan 910 (dalam) serta 813 dan 815 (luar). Ruang barat belum terfoto, jadi mengikuti yang timur
// tanpa roster, sesuai jendelanya di foto luar.
import { ubin } from './masjid-vip.js';
import { undi as acak } from '../../perkakas/fasad.js';

export function bahanWudu(T, K) {
  // butir semen luar ruang terlalu kasar untuk batu poles dan kayu
  const std = o => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, ...o });
    m.defines = { ...m.defines, GF_MULUS: '' };
    return m;
  };
  K.BAHAN.granitwudu = [
    'granitwudu',
    std({ map: ubin(T, 2, [222, 222, 224], 'rgba(150,150,154,.5)', 0.014, false, 0.07), roughness: 0.2 }),
    1.2,
  ];
  K.BAHAN.papanterang = [
    'papanterang',
    std({ map: ubin(T, 1, [226, 206, 186], 'rgba(120,80,50,.05)', 0.06, true), roughness: 0.42 }),
    1.6,
  ];
  K.BAHAN.batawudu = [
    'batawudu',
    std({ map: ubin(T, 5, [225, 214, 206], 'rgba(0,0,0,0)', 0.07), roughness: 0.85 }),
    1.1,
  ];
  // teraso: butir batu kecil beraneka warna di semen merah muda
  const k = document.createElement('canvas');
  k.width = k.height = 512;
  const g = k.getContext('2d');
  g.fillStyle = '#d8c4b8';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = ['#8d6a5c', '#f6ece2', '#b48a78', '#5f4a42', '#e9d3c4'][Math.floor(5 * acak(i, 431))];
    const r = 2 + 4 * acak(i, 432);
    g.fillRect(506 * acak(i, 433), 506 * acak(i, 434), r, r * (0.6 + 0.6 * acak(i, 435)));
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  K.BAHAN.terasomerah = ['terasomerah', std({ map: t, roughness: 0.45 }), 0.5];
  K.BAHAN.catwudu = ['catwudu', std({ roughness: 0.6 }), 1];
  K.BAHAN.kacawudu = ['kacawudu', std({ roughness: 0.12 }), 1];
  // kaca buram dari dalam: langit terang dengan bayangan pohon di luar yang kabur. Tetap bertanda nyala supaya ikut menerangi ruangannya
  const w = document.createElement('canvas');
  w.width = 256;
  w.height = 64;
  const c = w.getContext('2d'),
    terang = c.createLinearGradient(0, 0, 0, 64);
  terang.addColorStop(0, '#ffffff');
  terang.addColorStop(0.55, '#eef4f0');
  terang.addColorStop(1, '#b9c6b6');
  c.fillStyle = terang;
  c.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 90; i++) {
    const r = 6 + 15 * acak(i, 441),
      x = 256 * acak(i, 442),
      y = 64 * (0.25 + 0.85 * Math.sqrt(acak(i, 443))),
      gelap = 0.05 + 0.13 * acak(i, 444);
    // digambar tiga kali supaya tepi kiri dan kanannya bersambung
    for (const d of [-256, 0, 256]) {
      const o = c.createRadialGradient(x + d, y, 0, x + d, y, r);
      o.addColorStop(0, `rgba(70,98,64,${gelap})`);
      o.addColorStop(1, 'rgba(70,98,64,0)');
      c.fillStyle = o;
      c.fillRect(x + d - r, y - r, 2 * r, 2 * r);
    }
  }
  const buram = new T.CanvasTexture(w);
  buram.wrapS = T.RepeatWrapping;
  buram.colorSpace = T.SRGBColorSpace;
  const kaca = new T.MeshBasicMaterial({ vertexColors: true, map: buram });
  kaca.userData.nyala = true;
  K.BAHAN.nyalaburam = ['nyalaburam', kaca, 1];
}

// undakan timur ke aula (foto 892): batu gelap berbibir pucat, pipi miring di kedua ujungnya, dan lajur teraso bertulisan SUCI
export function undakanAula({ F, S, LT }) {
  const cat = F.cat,
    N = 5,
    turun = (LT - 0.14) / N,
    [u0, u1] = [-7.8, 7.8],
    T0 = 16.8,
    PUCAT = cat('#958b80'),
    BATU = cat('#5a5250');
  for (let i = 0; i < N; i++) {
    const t = T0 + 0.32 * i,
      y = LT - turun * i;
    S.kotak(u0, u1, t - 0.032, t + 0.006, y - 0.03, y + 0.005, PUCAT, { b: 'catwudu' });
  }
  for (const [a, b] of [
    [u0 - 0.3, u0],
    [u1, u1 + 0.3],
  ]) {
    const [t, e] = [T0 - 0.05, T0 + 0.32 * N + 0.25],
      [p, q] = [LT + 0.2, 0.34];
    for (const [u, s] of [
      [a, -1],
      [b, 1],
    ])
      S.bidang([[u, t, 0], [u, e, 0], [u, e, q], [u, t, p]], [s, 0, 0], BATU, 'granitwudu', [[0, 0], [1.6, 0], [1.6, 0.3], [0, 1]]); // prettier-ignore
    S.bidang([[a, e, 0], [b, e, 0], [b, e, q], [a, e, q]], [0, 0, 1], BATU, 'granitwudu', [[0, 0], [0.25, 0], [0.25, 0.3], [0, 0.3]]); // prettier-ignore
    S.batang(
      [(a + b) / 2, t, p + 0.02],
      [(a + b) / 2, e + 0.04, q + 0.02],
      0.38,
      cat('#7d7370'),
      'granitwudu',
      0.014,
      false,
      0.07,
    );
  }
  const P = [
    [u0, 18.09],
    [u1, 18.09],
    [u1, 18.72],
    [u0, 18.72],
  ];
  S.bidang(P.map(p => [...p, 0.1605]), [0, 1, 0], cat('#c4a08d'), 'terasomerah', P.map(([u, t]) => [u / 0.5, t / 0.5])); // prettier-ignore
}

export function wudu({ D, F, S, kotak, petak, undi, semai, titik3, BATU, KAYU, LIS }) {
  const cat = F.cat,
    K = S.kotak,
    [u0, u1, t0, t1] = [15.6, 20.6, 27, 42.5],
    [a, b] = [32.4, 38.2], // bukaan ke aula
    H = 3.7,
    Y = 0.16,
    tengah = 34.75, // dinding pemisah dua ruang, di antara jendela kedua dan ketiga
    GELAP = cat('#75767a'),
    TERANG = cat('#c6c8cc'),
    LANTAI = cat('#b9bac0'),
    BIRU = cat('#a7b4bf'),
    HIJAU = cat('#a5b1a8'),
    KAYUNYA = cat('#b98c5c'),
    BATA = cat('#b0683f'),
    HITAM = cat('#1b1d1f'),
    BESI = cat('#cfd4d6'),
    granit = (q, y0, y1, w = GELAP, muka) => K(...q, y0, y1, w, { b: 'granitwudu', m: 1.2, muka });

  // rak siku: dua segitiga besi hitam, rel depan belakang, dan anyaman kawat. [u, t] = ujung rak di dinding,
  // arah = 'u' atau 't' sejajar dinding, s = arah keluar dinding
  const rak = (u, t, arah, s, y, l = 0.62) => {
    const q = (p, k, v) => (arah === 't' ? [u + s * k, t + p, v] : [u + p, t + s * k, v]),
      d = 0.22;
    for (const p of [0, l]) {
      S.batang(q(p, 0.01, y), q(p, d, y), 0.028, HITAM);
      S.batang(q(p, d, y), q(p, 0.01, y - 0.24), 0.028, HITAM);
      S.batang(q(p, 0.012, y - 0.24), q(p, 0.012, y), 0.022, HITAM);
    }
    for (const k of [0.015, d]) S.batang(q(0, k, y), q(l, k, y), 0.024, HITAM);
    for (let i = 1; i < 6; i++) S.batang(q(0, (d * i) / 6, y), q(l, (d * i) / 6, y), 0.005, HITAM);
    for (let i = 1; i < 14; i++) S.batang(q((l * i) / 14, 0.01, y), q((l * i) / 14, d, y), 0.005, HITAM);
  };
  // keran pendek berpuncak putar
  const keran = (u, t, arah, s, y) => {
    const q = (k, v) => (arah === 't' ? [u + s * k, t, v] : [u, t + s * k, v]);
    S.batang(q(0, y), q(0.1, y), 0.026, BESI);
    S.batang(q(0.1, y + 0.005), q(0.115, y - 0.06), 0.022, BESI);
    S.batang(q(0.05, y), q(0.05, y + 0.05), 0.018, BESI);
    S.batang(q(0.025, y + 0.055), q(0.085, y + 0.055), 0.014, BESI);
  };
  // ubin putih yang menyebar di dinding granit: petak n x m, sebagian selebar satu ubin dan sebagian setengahnya
  const terang = (arah, tetap, s, p0, p1, benih) => {
    const n = Math.floor((p1 - p0) / 0.9);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 4; j++) {
        if (undi(i, j, benih) > 0.42) continue;
        const l = undi(j, i, benih + 1) > 0.45 ? 0.78 : 0.42,
          p = p0 + i * 0.9 + 0.06 + undi(i, benih, j) * (0.84 - l),
          y = 1.42 + j * 0.56,
          [c, d] = s > 0 ? [tetap, tetap + 0.004] : [tetap - 0.004, tetap],
          q = arah === 'u' ? [p, p + l, c, d] : [c, d, p, p + l];
        granit(q, y, y + 0.42, TERANG, arah === 'u' ? (s > 0 ? 'T' : 't') : s > 0 ? 'U' : 'u');
      }
  };

  // ---------- lantai ----------
  // dibagi supaya ikut melengkung bersama tanjakan
  for (let i = 0; i < 6; i++) {
    const [c, d] = [i, i + 1].map(v => t0 + ((t1 - t0) * v) / 6),
      P = [
        [14.42, c],
        [u1, c],
        [u1, d],
        [14.42, d],
      ];
    S.bidang(
      P.map(p => [...p, Y]),
      [0, 1, 0],
      LANTAI,
      'granitwudu',
      P.map(([u, t]) => [u / 1.2, t / 1.2]),
    );
  }
  // selokan kecil dan bibir kayu di batas aula
  K(14.24, 14.42, t0, t1, 0, 0.05, cat('#3a3b39'), { b: 'granitwudu', m: 1.2 });
  K(14.14, 14.24, t0, t1, 0, 0.17, cat('#8b6a4c'), { b: 'papanterang', serat: 't' });

  // ---------- dinding utara: empat petak berkusen biru abu; roster bata hanya di dua petak timur ----------
  const [d0, d1] = [u1 - 0.2, u1],
    [n0, n1] = [t0 + 0.2, t1 - 0.2],
    l = (n1 - n0) / 4,
    [R0, R1, J0, J1] = [0.34, 1.72, 1.94, 3.3];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [n0 + i * l + 0.17, n0 + (i + 1) * l - 0.17],
      roster = i > 1;
    // rangka: tiang, balok di antara roster dan jendela, dan balok atas; muka dalamnya biru abu, luarnya hijau abu
    for (const [c, d, y0, y1] of [
      [p - 0.34, p, 0, H],
      [p, q, R1, J0],
      [p, q, J1, H],
      ...(i === 3 ? [[q, q + 0.17, 0, H]] : []),
    ]) {
      K(d0 - 0.06, d1 + 0.05, Math.max(c, n0), d, y0, y1, BIRU, { b: 'catwudu', muka: 'utTyY' });
      K(d1, d1 + 0.05, Math.max(c, n0), d, y0, y1, HIJAU, { b: 'catwudu', muka: 'UyY' });
    }
    // jendela 4 x 2 kotak: dari dalam buram dan terang, dari luar gelap memantul
    const w = undi(i, 5, 411) * 0.15;
    const kaca = (u, s, w, b) =>
      S.bidang(
        [
          [u, p, J0],
          [u, q, J0],
          [u, q, J1],
          [u, p, J1],
        ],
        [s, 0, 0],
        w,
        b,
        [
          [i / 4, 0],
          [i / 4 + 0.25, 0],
          [i / 4 + 0.25, 1],
          [i / 4, 1],
        ],
      );
    kaca(d0 + 0.05, -1, [1.15 + w, 1.3 + w, 1.22 + w], 'nyalaburam');
    kaca(d1 - 0.04, 1, cat('#59646a'), 'kacawudu');
    for (let k = 0; k <= 4; k++) {
      const t = p + ((q - p) * k) / 4;
      K(d0 + 0.01, d1 + 0.01, t - 0.022, t + 0.022, J0, J1, BIRU, { b: 'catwudu', muka: 'uUtT' });
    }
    for (const y of [J0 + 0.02, (J0 + J1) / 2, J1 - 0.02])
      K(d0 + 0.01, d1 + 0.01, p, q, y - 0.022, y + 0.022, BIRU, { b: 'catwudu', muka: 'uUyY' });
    if (!roster) {
      granit([d0 - 0.02, d0 + 0.05, p, q], Y, R1, GELAP, 'u');
      K(d0 + 0.06, d1, p, q, 0, R1, HIJAU, { b: 'catwudu', muka: 'U' });
      continue;
    }
    // bata rebah bersela: lapis genap dan ganjil bergeser setengah, jadi lubangnya berselang-seling
    K(d0 - 0.02, d1, p, q, 0, R0, HIJAU, { b: 'catwudu' });
    const m = 17,
      h = (R1 - R0) / m,
      n = 11,
      c = (q - p) / n;
    for (let j = 0; j < m; j++)
      for (let k = 0; k <= n; k++) {
        const x = p + (k + (j % 2 ? 0 : 0.5) - 0.34) * c,
          [e, f] = [Math.max(p, x), Math.min(q, x + c * 0.68)],
          v = 0.8 + 0.4 * undi(j, k, 412 + i);
        if (f - e < 0.03) continue;
        K(
          d0 + 0.03 + 0.008 * undi(k, j, 413),
          d1 - 0.05,
          e,
          f,
          R0 + j * h,
          R0 + (j + 1) * h - 0.004,
          BATA.map(z => z * v),
          { b: 'batawudu', serat: 't', m: 1.1 },
        );
      }
  }
  // bibir batu hitam rendah di kaki dinding, wadah airnya menampung pot kecil
  for (const [c, d] of [
    [n0, tengah - 0.1],
    [tengah + 0.1, n1],
  ]) {
    K(19.98, 20.06, c, d, Y, Y + 0.15, HITAM, { b: 'granitwudu', m: 1.2 });
    K(20.06, d0, c, d, Y, Y + 0.03, cat('#3b3d3d'), { b: 'granitwudu', m: 1.2, muka: 'Y' });
  }
  // papan berkeran di depan roster
  for (let i = 0; i < 6; i++) {
    const t = tengah + 0.75 + i * 1.12;
    K(
      20.2,
      20.26,
      t,
      t + 0.42,
      Y + 0.05,
      1.18,
      KAYUNYA.map(v => v * (0.86 + 0.25 * undi(i, 414))),
      { b: 'papanterang', m: 1.6 },
    );
    keran(20.2, t + 0.21, 't', -1, 0.86);
  }
  for (const t of [tengah + 0.4, 37.6, 40.9, n1 - 0.25]) {
    const [x, , z] = titik3(20.2, t, 0);
    semai(x, z, Y + 0.03, 9, 0.28);
  }

  // ---------- dinding luar dan pemisah ----------
  const tembok = (q, w) => kotak(...q, 0, H, w, { atap: false });
  tembok([u0, u1, t0, t0 + 0.2], BATU);
  tembok([u0, u1, t1 - 0.2, t1], BATU);
  granit([u0 + 0.2, d0, n0, n0 + 0.012], Y, H, GELAP, 'T');
  granit([u0 + 0.2, d0, n1 - 0.012, n1], Y, H, GELAP, 't');
  granit([17.3, d0, tengah - 0.1, tengah + 0.1], Y, H, GELAP, 'utT');
  terang('u', n0 + 0.012, 1, 17.4, 20.1, 415);
  terang('u', n1 - 0.012, -1, 17.4, 20.1, 418);
  terang('u', tengah - 0.1, -1, 17.4, 20.1, 421);
  terang('u', tengah + 0.1, 1, 17.4, 20.1, 424);
  for (const [t, s, papan] of [
    [n0 + 0.012, 1, 1],
    [n1 - 0.012, -1, 1],
    [tengah - 0.1, -1, 0],
    [tengah + 0.1, 1, 0],
  ]) {
    const x = (p, q) => (s > 0 ? [t + p, t + q] : [t - q, t - p]);
    if (papan) {
      // papan tegak berkeran berselang dengan granit, dengan bibir hitam di kakinya
      for (let i = 0; i < 3; i++) {
        const u = 17.55 + i * 0.88;
        K(
          u,
          u + 0.4,
          ...x(0, 0.05),
          Y + 0.05,
          1.2,
          KAYUNYA.map(v => v * (0.86 + 0.25 * undi(i, t))),
          { b: 'papanterang', m: 1.6 },
        );
        keran(u + 0.2, t + s * 0.05, 'u', s, 0.86);
      }
      K(17.4, 19.98, ...x(0.36, 0.44), Y, Y + 0.15, HITAM, { b: 'granitwudu', m: 1.2 });
    } else {
      // papan kayu menerus setinggi pinggang dan bangku kotak granit
      K(17.45, 19.9, ...x(0, 0.05), Y + 0.12, 1.22, KAYUNYA, { b: 'papanterang', serat: 'u', m: 1.6 });
      for (let i = 0; i < 3; i++)
        granit([17.7 + i * 0.85, 18.08 + i * 0.85, ...x(0.62, 1)], Y, Y + 0.4, cat('#a3a4a8'));
    }
    for (const u of papan ? [17.5, 18.4, 19.25] : [17.9, 19]) rak(u, t, 'u', s, 1.52);
  }
  // papan kayu berpapan nama yang menutup pandangan dari aula; punggungnya granit, kakinya gelap
  const [p0, p1] = [33.75, 36.85];
  K(17.15, 17.3, p0, p1, 0.42, H, KAYUNYA, { b: 'papanterang', serat: 't', muka: 'utT', m: 1.6 });
  granit([17.15, 17.3, p0, p1], Y, 0.42, GELAP, 'utT');
  granit([17.28, 17.3, p0, p1], Y, H, GELAP, 'U');
  // dua papan nama hitam bergambar orang putih dan garis tulisannya (foto 910)
  for (const t of [34.45, 35.85]) {
    const putih = (a, b, y0, y1) =>
      K(17.132, 17.135, t + a, t + b, y0, y1, cat('#e6e6e2'), { b: 'catwudu', muka: 'u' });
    K(17.135, 17.15, t, t + 0.34, 1.78, 2.16, HITAM, { b: 'kacawudu' });
    putih(0.145, 0.195, 2.075, 2.125);
    putih(0.12, 0.22, 1.98, 2.065);
    putih(0.135, 0.165, 1.88, 1.98);
    putih(0.175, 0.205, 1.88, 1.98);
    putih(0.06, 0.28, 1.822, 1.842);
  }
  // ruas granit di kedua ujung lorong, dengan ambang biru abu di atas jalan masuknya
  for (const [c, d] of [
    [n0, n0 + 1.3],
    [n1 - 1.3, n1],
  ])
    granit([17.15, 17.3, c, d], Y, H);
  for (const [c, d] of [
    [n0 + 1.3, p0],
    [p1, n1 - 1.3],
  ])
    K(17.13, 17.32, c, d, 3.32, 3.6, BIRU, { b: 'catwudu' });

  // ---------- dinding aula ----------
  for (const [c, d] of [
    [t0 + 0.2, a],
    [b, t1 - 0.2],
  ]) {
    K(u0, u0 + 0.2, c, d, 0, H, cat('#dfe3e2'), { b: 'catwudu', muka: 'utT' });
    granit([u0 + 0.19, u0 + 0.2, c, d], Y, H, GELAP, 'U');
    // granit cokelat yang bernoda jingga di bawah keran, lis kelabu, dan saluran air
    const n = Math.round((d - c) / 0.6),
      e = (d - c) / n;
    for (let i = 0; i < n; i++) {
      const k = 0.5 * undi(i, c, 427) + 0.25,
        w = cat('#b7a596').map((v, z) => v * (1 - k) + cat('#c98a5a')[z] * k);
      granit([u0 - 0.03, u0, c + i * e, c + (i + 1) * e], Y, 1.02, w, 'utT');
      keran(u0 - 0.03, c + (i + 0.5) * e, 't', -1, 0.74);
    }
    K(u0 - 0.05, u0, c, d, 1.02, 1.07, cat('#8f8a84'), { b: 'granitwudu', m: 1.2 });
    K(u0 - 0.42, u0 - 0.34, c, d, Y, Y + 0.1, cat('#9b968f'), { b: 'granitwudu', m: 1.2 });
    K(u0 - 0.34, u0 - 0.03, c, d, Y, Y + 0.012, HITAM, { b: 'granitwudu', m: 1.2, muka: 'Y' });
    for (let t = c + 0.35; t < d - 0.7; t += 0.95) rak(u0, t, 't', -1, 1.75);
  }

  // ---------- jalur ubin jingga di depan bukaan, lalu alas karet berlubang ----------
  for (let i = 0; i < 4; i++)
    K(13.12, 14.06, a - 0.2 + i * 1.55, a - 0.2 + (i + 1) * 1.55, 0.1, 0.152, cat('#a8623f'), {
      b: 'granitwudu',
      m: 0.5,
    });
  for (let i = 0; i < 3; i++) {
    const [c, d] = [27.6 + i * 1.5, 29 + i * 1.5];
    K(13.14, 14.04, c, d, 0.1, 0.168, cat('#141515'), { b: 'catwudu', muka: 'uUtTY' });
    const bilah = (p, q) => S.batang([...p, 0.176], [...q, 0.176], 0.032, cat('#2c2d2d'), 'catwudu', 0.02);
    for (let j = 0; j <= 14; j++) bilah([13.14, c + j * 0.1], [14.04, c + j * 0.1]);
    for (let j = 0; j <= 9; j++) bilah([13.14 + j * 0.1, c], [13.14 + j * 0.1, d]);
  }

  // ---------- atap: tebal di tepi, berlangit-langit bilah kayu berlampu ----------
  const o = D.geser(petak(u0, u1, t0, t1), 1.3);
  D.plat(o, H, KAYU, { turun: true, b: 'bilah' });
  D.dinding(o, H, 4.3, LIS);
  D.plat(o, 4.3, '#8f9290');
  for (const t of [28.4, 30.4, 32.6, 34, 35.6, 37.4, 39.4, 41.2])
    for (const u of [16.5, 18.2, 19.5]) S.lampu(u, t, H - 0.01, 0.085, 9);
  // bedeng tanaman berpembatas batu di kaki dinding utara
  kotak(u1 + 1.15, u1 + 1.3, t0, t1 - 1, 0, 0.2, '#97928a');
  kotak(u1 + 0.05, u1 + 1.15, t0, t1 - 1, 0, 0.08, '#4a3a2c');
  for (let i = 0; i < 25; i++) {
    const [x, , z] = titik3(u1 + 0.5 + 0.3 * undi(i, 41), t0 + 0.6 + i * 0.56, 0);
    semai(x, z, 0.08, 9, 0.5 + 0.2 * undi(i, 42));
  }
}
