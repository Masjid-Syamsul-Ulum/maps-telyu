// Sekat kayu berkaca Masjid Syamsul Ulum untuk Tinggi dan Ultra: di garis tiang antara ruang salat dan selasar, dan di tepi balkon.
//   bahanSekat(T, K)   kaca bening dan anyaman kisi; dipanggil bahanSalat di masjid-salat.js
//   const Z = sekat({ F, LT, R, sisi, kotakS, bidang, rona });  Z.bawah('U' | 'S' | 'T'), Z.atas('U' | 'S')
// Susunan petaknya disalin per bentang dari foto: P 930 dan 940, A 968, B 966, ATAS 956, 996, dan 1004. Bentang yang tidak terfoto dari
// dekat memakai susunan P, yang di foto 956 dan 960 terlihat berulang.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';

// anyaman kayu berlubang segi delapan: dua arah miring di atas dua arah tegak lurus
function anyaman(T) {
  const n = 256,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d'),
    garis = (a, b, c, d, w, l) => {
      g.strokeStyle = w;
      g.lineWidth = l;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    };
  for (const [w, l, o] of [
    ['#8f8480', 21, 0],
    ['#d8cdc6', 11, -3],
  ])
    for (const p of [0, n / 2, n]) {
      garis(p + o, 0, p + o, n, w, l);
      garis(0, p + o, n, p + o, w, l);
    }
  for (const [w, l, o] of [
    ['#a3958f', 25, 0],
    ['#fff4ec', 14, -4],
  ])
    for (const p of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) {
      garis(p * n + n / 4 + o, 0, (p + 1) * n + n / 4 + o, n, w, l);
      garis(p * n + n / 4 + o, n, (p + 1) * n + n / 4 + o, 0, w, l);
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

export function bahanSekat(T, K) {
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...o });
  K.BAHAN.kisikayu = ['kisikayu', bahanDalam(T, std({ map: anyaman(T), alphaTest: 0.45, roughness: 0.5 })), 0.22];
  // alat/cahaya.mjs melewatkan mesh ini, karena cahaya menembusnya
  K.BAHAN.kacabening = [
    'kacabening',
    bahanDalam(T, std({ roughness: 0.04, transparent: true, opacity: 0.13, depthWrite: false })),
    1,
  ];
}

// lebar petak, lalu isinya dari bawah ke atas: [sampai tinggi, k kaca | w kisi | p papan]. pintu = pintu geser ganda di petak itu
const P = [
    [0.75, [0.5, 'p'], [0.92, 'w'], [2.3, 'k'], [9, 'k']],
    [1.9, 'pintu', [2.62, 'w'], [9, 'k']],
    [0.8, [0.55, 'p'], [0.95, 'w'], [1.95, 'k'], [2.5, 'w'], [9, 'k']],
    [0.95, [1.15, 'p'], [2.42, 'k'], [9, 'k']],
    [0.68, [1.15, 'p'], [9, 'k']],
  ],
  A = [
    [0.8, [0.75, 'k'], [1.15, 'w'], [2.1, 'k'], [2.55, 'w'], [9, 'k']],
    [1.7, [0.95, 'k'], [2.1, 'k'], [9, 'k']],
    [1.6, [0.7, 'k'], [1.8, 'k'], [2.25, 'w'], [9, 'k']],
    [0.95, [0.42, 'w'], [1.6, 'k'], [2.2, 'w'], [9, 'k']],
  ],
  B = [
    [0.75, [2.15, 'k'], [9, 'k']],
    [1.0, [1.2, 'k'], [2.25, 'w'], [9, 'k']],
    [0.6, [1.5, 'k'], [9, 'k']],
    [1.9, 'pintu', [2.62, 'w'], [9, 'k']],
    [0.83, [0.42, 'w'], [2.0, 'k'], [2.45, 'w'], [9, 'k']],
  ],
  ATAS = [
    [0.75, [0.55, 'k'], [1.45, 'k'], [9, 'k']],
    [0.7, [0.55, 'k'], [1.55, 'k'], [1.98, 'w'], [9, 'k']],
    [0.95, [1.0, 'k'], [2.15, 'k'], [9, 'k']],
    [0.75, [0.55, 'k'], [1.3, 'k'], [1.72, 'w'], [9, 'k']],
    [0.7, [1.0, 'k'], [1.9, 'k'], [9, 'k']],
    [0.75, [0.42, 'w'], [1.5, 'k'], [9, 'k']],
    [0.5, [0.8, 'k'], [2.05, 'k'], [9, 'k']],
  ],
  KUSEN = [0.72, 0.56, 0.52];

export function sekat({ LT, R, sisi, kotakS, bidang, rona }) {
  // satu bentang dari s = a sampai b. balik = susunannya dibaca dari kanan
  function bentang(q, a, b, pola, { y0, y1, d, balik, buka, benih = 0 }) {
    const kayu = { b: 'kayudalam' },
      total = pola.reduce((v, p) => v + p[0], 0),
      L = (b - a) / total,
      isi = (s0, s1, v0, v1, jenis, D0 = d) => {
        if (v1 - v0 < 0.03) return;
        if (jenis === 'p')
          return kotakS(q, s0, s1, D0 - 0.014, D0 + 0.014, v0, v1, rona(s0 + benih, v0, d, 0.95), kayu);
        // warna kaca dikali terang kayu; dua lapis kisi supaya ada tebalnya
        for (const e of jenis === 'w' ? [-0.009, 0.009] : [0]) {
          const Q = [[s0, v0], [s1, v0], [s1, v1], [s0, v1]]; // prettier-ignore
          bidang(
            Q.map(([s, v]) => q.p(s, D0 + e, v)),
            q.n(0, e > 0 ? 1 : -1, 0),
            jenis === 'w' ? [0.36, 0.17, 0.105] : [0.3, 0.33, 0.32],
            jenis === 'w' ? 'kisikayu' : 'kacabening',
            Q.map(([s, v]) => [s / 0.22, v / 0.22]),
          );
        }
      },
      tegak = (s, v0, v1, l = 0.03, t = 0.055) => kotakS(q, s - l, s + l, d - t, d + t, v0, v1, KUSEN, kayu),
      datar = (s0, s1, v, h = 0.028, t = 0.045) =>
        kotakS(q, s0, s1, d - t, d + t, v - h, v + h, KUSEN, { ...kayu, serat: 's' }),
      // daun pintu geser: kisi di bawah, kaca di atas, di depan garis sekat
      daun = (s0, s1, e) => {
        const D0 = d + e,
          v1 = y0 + 2.16,
          bingkai = (a0, a1, b0, b1) => kotakS(q, a0, a1, D0 - 0.022, D0 + 0.022, b0, b1, [0.66, 0.5, 0.46], kayu);
        for (const s of [s0 + 0.045, s1 - 0.045]) bingkai(s - 0.045, s + 0.045, y0 + 0.02, v1);
        for (const [v, h] of [
          [0.08, 0.06],
          [0.8, 0.045],
          [2.1, 0.06],
        ])
          bingkai(s0 + 0.09, s1 - 0.09, y0 + v - h, y0 + v + h);
        isi(s0 + 0.09, s1 - 0.09, y0 + 0.14, y0 + 0.755, 'w', D0);
        isi(s0 + 0.09, s1 - 0.09, y0 + 0.845, y0 + 2.04, 'k', D0);
      };
    datar(a, b, y1 - 0.04, 0.04, 0.055);
    let s = a;
    tegak(a + 0.02, y0, y1);
    for (const p of balik ? [...pola].reverse() : pola) {
      const e = s + p[0] * L,
        [s0, s1] = [s + 0.03, e - 0.03];
      tegak(e - (e > b - 0.01 ? 0.02 : 0), y0, y1);
      let v = y0 + 0.05;
      if (p[1] === 'pintu') {
        const m = (s0 + s1) / 2,
          l = m - s0,
          g = buka ? l * 0.92 : 0;
        daun(s0 - g, m - g, g ? 0.075 : -0.02);
        daun(m + g, s1 + g, g ? 0.075 : 0.02);
        v = y0 + 2.2;
        datar(s0, s1, v);
        // papan tebal penutup rel di sisi ruang salat, lebih lebar dari pintunya
        kotakS(q, s0 - 0.75, s1 + 0.75, d - 0.17, d - 0.06, y0 + 2.12, y0 + 2.42, [1.05, 0.72, 0.6], { ...kayu, serat: 's' }); // prettier-ignore
      } else datar(s0, s1, y0 + 0.02, 0.04); // rapat ke lantai, supaya cermin lantai tidak mengintip lewat bawahnya
      for (const [t, jenis] of p.slice(p[1] === 'pintu' ? 2 : 1)) {
        const z = Math.min(y0 + t, y1 - 0.08);
        isi(s0, s1, v + 0.02, z - 0.02, jenis);
        if (z < y1 - 0.1) datar(s0, s1, z);
        v = z;
      }
      s = e;
    }
  }
  const tiang = 0.2;
  return {
    bawah(n) {
      const q = sisi[n],
        // dari s kecil ke besar; di utara fotonya melihat ke barat, jadi susunannya terbalik
        pola = { U: [P, P, P, P], S: [A, B, P, P], T: [P, P, P, P] }[n],
        terbuka = { U: [2], S: [1, 2], T: [1] }[n];
      pola.forEach((p, i) => {
        const a = -11 + 5.5 * i;
        bentang(q, a + tiang, a + 5.5 - tiang, p, {
          y0: LT + 0.02,
          y1: 4.06,
          d: R,
          balik: n === 'U' || (n === 'S' && i === 3),
          buka: terbuka.includes(i),
          benih: i * 7,
        });
      });
    },
    atas(n) {
      for (let i = 0; i < 4; i++) {
        const a = -11 + 5.5 * i;
        bentang(sisi[n], a + tiang, a + 5.5 - tiang, ATAS, {
          y0: 4.8,
          y1: 7.44,
          d: R + 0.15,
          balik: i % 2 > 0,
          benih: i * 5 + 40,
        });
      }
    },
  };
}
