// Rincian basemen TULT yang dicocokkan dengan foto: median dan trotoar ramp, tiang bermahkota merah di mulutnya, balok melingkar,
// tiang di tembok luar, tutup got, lobi tangga berpintu besi, dan tanda EXIT.
// Dipanggil gambar.js: rincian({ D, L, bidang, ... }) menambah bidang ke bentuk yang sama, jadi bahan dan cahayanya ikut.
// Semua letaknya memakai koordinat setempat [p, y, q] dari denah.js.
import {
  DALAM,
  ATAS,
  MASUK,
  KELUAR,
  PLAFON,
  PUSAT,
  INTI,
  JALUR,
  TEPI,
  LUAR,
  HIDUNG,
  PI2,
  BAGI,
  MEDIAN,
  TROTOAR,
  NAIK,
  TIANGMULUT,
  TERAS,
  KOTAKPADAT,
  KAKIMEDIAN,
  kutub,
  tepiDi,
  lantai,
  keDenah,
} from './denah.js';
import { JENIS as J } from './bahan.js';

const TENGAH = (MASUK[1] + KELUAR[0]) / 2,
  // letak tiang tanda EXIT, di ujung atas median
  QTANDA = 36.6;

export function rincian({ D, L, bidang, kotak, cincin, hp, SELA, masuk, W }) {
  const { BETON, LANTAI, DINDING, PUTIH, CELAH, HITAM, KRIM, BAJA, PIPA, kali, warna } = W,
    KANSTIN = warna('#a5a196'),
    MERAH = warna('#8a1d24'),
    PELAT = warna('#55585a');
  // balok yang mengikuti turunan ramp, dari q0 (bawah) sampai q1 (atas): muka atas dan dua sampingnya
  const susur = (a, b, q0, q1, tinggi, w, jenis = J.TEMBOK) => {
    const R = [q1];
    for (let q = Math.floor(q1 - 0.05); q > q0 + 0.05; q--) R.push(q);
    if (q0 < SELA && q1 > SELA) R.push(SELA);
    R.push(q0);
    R.sort((x, y) => y - x);
    for (let i = 0; i < R.length - 1; i++) {
      const [u, v] = [R[i], R[i + 1]],
        B = v >= SELA ? L : D,
        o = { jenis, peta: 'lantai', gelap: B === L ? masuk : null },
        y0 = lantai(u),
        y1 = lantai(v),
        P = (p, h, q, y) => [p, y + h, q];
      bidang(B, [P(a, tinggi, u, y0), P(b, tinggi, u, y0), P(b, tinggi, v, y1), P(a, tinggi, v, y1)], w, {
        ...o,
        n: [0, 1, 0],
      });
      for (const [p, n] of [
        [a, -1],
        [b, 1],
      ])
        bidang(B, [P(p, 0, u, y0), P(p, 0, v, y1), P(p, tinggi, v, y1), P(p, tinggi, u, y0)], kali(w, 0.8), {
          ...o,
          n: [n, 0, 0],
          tinggi: [0.5, 0.5 + tinggi],
        });
    }
    // muka kedua ujungnya; yang atas diteruskan ke bawah tanah
    for (const [B, q, n, turun] of [
      [D, q0, -1, 0],
      [L, q1, 1, 0.3],
    ])
      bidang(
        B,
        [
          [a, lantai(q) - turun, q],
          [b, lantai(q) - turun, q],
          [b, lantai(q) + tinggi, q],
          [a, lantai(q) + tinggi, q],
        ],
        kali(w, 0.85),
        { jenis, peta: 'lantai', n: [0, 0, n], tinggi: [0.5, 0.5 + tinggi] },
      );
  };
  susur(MASUK[1], KELUAR[0], HIDUNG, ATAS, MEDIAN, KANSTIN);
  for (const [tepi, arah] of [
    [MASUK[0], 1],
    [KELUAR[1], -1],
  ]) {
    const urut = (x, y) => (arah > 0 ? [tepi + x, tepi + y] : [tepi - y, tepi - x]),
      q0 = tepiDi(tepi) - 0.05;
    susur(...urut(0, TROTOAR - 0.16), q0, ATAS, NAIK - 0.03, LANTAI);
    susur(...urut(TROTOAR - 0.16, TROTOAR), q0, ATAS, NAIK, KANSTIN);
    // tembok sandaran rendah di sisi trotoar, dan celah gelap ke ruang di sebelahnya
    susur(...urut(0, 0.13), q0, TIANGMULUT[1], 0.95, kali(DINDING, 0.72));
    const x = tepi + arah * 0.006,
      h = q => Math.max(-0.95, lantai(q) + 0.97);
    for (let q = q0; q < 28.4; q += 1)
      bidang(
        D,
        [
          [x, h(q), q],
          [x, h(q + 1), q + 1],
          [x, Math.max(h(q + 1), -0.62), q + 1],
          [x, Math.max(h(q), -0.62), q],
        ],
        CELAH,
        { jenis: J.HALUS, n: [arah, 0, 0], peta: 'plafon' },
      );
    // tiang di mulut ramp: putih, bagian atasnya merah
    const [t, qa, qb] = TIANGMULUT,
      [a, b] = urut(0, t),
      dasar = lantai(qa) - 0.05,
      sisi = (y0, y1, w) => {
        for (const [A, B, n] of [
          [
            [a, qa],
            [b, qa],
            [0, 0, -1],
          ],
          [
            [a, qb],
            [b, qb],
            [0, 0, 1],
          ],
          [
            [arah > 0 ? b : a, qa],
            [arah > 0 ? b : a, qb],
            [arah, 0, 0],
          ],
        ])
          bidang(
            L,
            [
              [A[0], y0, A[1]],
              [B[0], y0, B[1]],
              [B[0], y1, B[1]],
              [A[0], y1, A[1]],
            ],
            w,
            { jenis: J.TIANG, n, gelap: n[2] < 0 ? () => 0.42 : masuk },
          );
      };
    sisi(dasar, 1.62, DINDING);
    sisi(1.62, 2.4, MERAH);
  }

  // balok melingkar di atas dua lingkaran tiang, bertemu dengan balok jari-jari
  const M = hp ? 40 : 80;
  for (const r of [JALUR[0] - 0.45, JALUR[1] + 0.45])
    for (let i = 0; i < M; i++) {
      const a = (i * PI2) / M,
        b = ((i + 1) * PI2) / M,
        c = (a + b) / 2,
        n = [Math.sin(c), 0, Math.cos(c)],
        y0 = PLAFON - 0.298,
        P = (R, t, y) => {
          const [p, q] = kutub(R, t);
          return [p, y, q];
        },
        o = { jenis: J.BETON, uv: [a * r, b * r], peta: 'plafon' };
      bidang(D, [P(r - 0.16, a, y0), P(r - 0.16, b, y0), P(r + 0.16, b, y0), P(r + 0.16, a, y0)], PUTIH, {
        ...o,
        n: [0, -1, 0],
      });
      for (const e of [-1, 1])
        bidang(
          D,
          [P(r + 0.16 * e, a, y0), P(r + 0.16 * e, b, y0), P(r + 0.16 * e, b, PLAFON), P(r + 0.16 * e, a, PLAFON)],
          PUTIH,
          { ...o, n: n.map(v => v * e), tinggi: [0, 0.3] },
        );
    }
  // pipa pemadam utama: dari inti sampai ke ramp, dengan batang gantungan
  {
    const [p0, q0, p1, q1] = [2.2, 7.2, 7.6, 25.6],
      l = Math.hypot(p1 - p0, q1 - q0),
      a = Math.atan2(-(q1 - q0), p1 - p0),
      y = PLAFON - 0.4,
      S = hp ? 6 : 10,
      T = u => [p0 + (p1 - p0) * u, q0 + (q1 - q0) * u],
      [nx, nz] = [(q1 - q0) / l, -(p1 - p0) / l];
    for (let k = 0; k < S; k++) {
      const P = (u, h) => {
          const [p, q] = T(u),
            m = (h * PI2) / S;
          return [p + nx * 0.055 * Math.cos(m), y + 0.055 * Math.sin(m), q + nz * 0.055 * Math.cos(m)];
        },
        m = ((k + 0.5) * PI2) / S;
      bidang(D, [P(0, k), P(1, k), P(1, k + 1), P(0, k + 1)], PIPA, {
        nu: 12,
        jenis: J.HALUS,
        uv: [0, l],
        n: [nx * Math.cos(m), Math.sin(m), nz * Math.cos(m)],
      });
    }
    for (let i = 0; i < 7; i++) {
      const [p, q] = T((i + 0.5) / 7);
      if (q < 23) kotak(p, PLAFON - 0.18, q, a, [0.012, 0.36, 0.012], BAJA, { tanpa: 'ab' });
      kotak(p, y, q, a, [0.03, 0.13, 0.13], BAJA);
      if (i % 2) kotak(p, y + 0.12, q, a, [0.03, 0.2, 0.03], PIPA);
    }
  }
  // tiang putih polos yang separuhnya menempel di tembok luar
  for (let i = 0; i < BAGI; i++) {
    const s = ((i + 0.5) * PI2) / BAGI,
      [p, q] = kutub(TEPI, s),
      S = hp ? 6 : 10;
    if (q > 14 && p > -0.8 && p < 15) continue;
    for (let k = 0; k < S; k++) {
      const t = u => s + Math.PI / 2 + (u * Math.PI) / S,
        P = (u, y) => [p + 0.36 * Math.sin(t(u)), y, q + 0.36 * Math.cos(t(u))],
        m = t(k + 0.5);
      bidang(D, [P(k, -DALAM), P(k + 1, -DALAM), P(k + 1, PLAFON), P(k, PLAFON)], PUTIH, {
        nv: 3,
        jenis: J.TIANG,
        n: [Math.sin(m), 0, Math.cos(m)],
        uv: [k * 0.11 + i * 3, (k + 1) * 0.11 + i * 3],
      });
    }
  }

  // tutup got: pelat-pelat gelap yang mengikuti tepi jalur
  const rg = JALUR[1] - 0.62,
    n = 84;
  for (let i = 0; i < n; i++) {
    const a = (i * PI2) / n,
      b = ((i + 1) * PI2) / n - 0.05 / rg,
      [p, q] = kutub(rg, (a + b) / 2);
    if (q > 13 && p > 0.5 && p < 14) continue;
    const g = ((i * 37) % 11) / 11;
    cincin(rg - 0.24, rg + 0.24, -DALAM + 0.007, kali(HITAM, 0.6), 1, {
      a0: a,
      a1: b + 0.05 / rg,
      m: 2,
      peta: 'lantai',
    });
    cincin(rg - 0.2, rg + 0.2, -DALAM + 0.013, kali(PELAT, 0.85 + g * 0.3), 1, {
      a0: a,
      a1: b,
      m: 2,
      jenis: J.SENG,
      peta: 'lantai',
    });
  }

  // lobi tangga yang menghadap ramp: teras satu undakan, dinding putih, pintu besi abu kebiruan yang terbuka
  {
    const y = -DALAM,
      qd = PUSAT + INTI + 0.09,
      t = TERAS.p,
      yt = y + TERAS.naik,
      COKLAT = warna('#9a8468'),
      PINTU = warna('#5d666b'),
      muka = (p0, p1, y0, y1, maju, w, o = {}) =>
        bidang(
          D,
          [
            [p0, y0, qd + maju],
            [p1, y0, qd + maju],
            [p1, y1, qd + maju],
            [p0, y1, qd + maju],
          ],
          w,
          { jenis: J.HALUS, n: [0, 0, 1], nu: 2, nv: 3, ...o },
        );
    bidang(
      D,
      [
        [-t, yt, PUSAT + 9.8],
        [t, yt, PUSAT + 9.8],
        [t, yt, TERAS.q],
        [-t, yt, TERAS.q],
      ],
      KRIM,
      { jenis: J.LANTAI, n: [0, 1, 0], nu: 4, peta: 'lantai' },
    );
    muka(-t, t, y, yt, TERAS.q - qd, COKLAT, { nu: 6 });
    for (const e of [-1, 1])
      bidang(
        D,
        [
          [t * e, y, PUSAT + 9.8],
          [t * e, y, TERAS.q],
          [t * e, yt, TERAS.q],
          [t * e, yt, PUSAT + 9.8],
        ],
        COKLAT,
        { jenis: J.HALUS, n: [e, 0, 0] },
      );
    muka(-t, t, yt, PLAFON, 0, DINDING, { nu: 8, nv: 6, jenis: J.TEMBOK });
    // pintu putih kecil di kiri, lubang pintu yang terang, dan daun pintu besi yang terbuka
    muka(-2.35, -1.5, yt, yt + 2.05, 0.02, kali(DINDING, 0.72));
    muka(-2.3, -1.55, yt, yt + 2, 0.03, kali(DINDING, 0.95));
    kotak(-1.62, yt + 1, qd + 0.05, 0, [0.03, 0.12, 0.04], BAJA);
    muka(0.18, 1.32, yt, yt + 2.13, 0.02, kali(PINTU, 0.55));
    muka(0.25, 1.25, yt, yt + 2.06, 0.03, [1.25, 1.25, 1.2]);
    muka(0.25, 1.25, yt, yt + 0.02, 0.04, COKLAT);
    muka(0.66, 0.7, yt, yt + 2.06, 0.04, [0.8, 0.8, 0.77]);
    kotak(-0.33, yt + 1.03, qd + 0.09, 0.05, [1.02, 2.06, 0.05], PINTU, { nv: 4 });
    kotak(-0.6, yt + 1.55, qd + 0.12, 0.05, [0.16, 0.62, 0.012], [1.1, 1.12, 1.1]);
    kotak(-0.74, yt + 1, qd + 0.14, 0.05, [0.04, 0.14, 0.05], BAJA);
    kotak(0.7, yt + 2.4, qd + 0.03, 0, [0.5, 0.18, 0.03], warna('#1f6a4a'));
    // tiang persegi putih, dua tabung pemadam di sampingnya, dan tong sampah hijau
    const [[a, b, c, d], [e, f, g, h]] = KOTAKPADAT;
    kotak((a + b) / 2, (y + PLAFON) / 2, (c + d) / 2, 0, [b - a, PLAFON - y, d - c], DINDING, {
      jenis: J.TEMBOK,
      nv: 6,
      nu: 2,
    });
    for (const [q, r, y0, t1] of [
      [d - 0.22, 0.09, 0.3, 0.72],
      [d - 0.46, 0.065, 0.55, 0.46],
    ]) {
      const S = hp ? 8 : 14,
        P = (i, R, Y) => [b + 0.1 + R * Math.sin((i * PI2) / S), y + Y, q + R * Math.cos((i * PI2) / S)];
      for (let i = 0; i < S; i++) {
        const m = ((i + 0.5) * PI2) / S,
          nn = [Math.sin(m), 0, Math.cos(m)],
          o = { jenis: J.HALUS, n: nn };
        bidang(D, [P(i, r, y0), P(i + 1, r, y0), P(i + 1, r, y0 + t1), P(i, r, y0 + t1)], PIPA, { ...o, nv: 2 });
        bidang(
          D,
          [P(i, r, y0 + t1), P(i + 1, r, y0 + t1), P(i + 1, r * 0.35, y0 + t1 + 0.07), P(i, r * 0.35, y0 + t1 + 0.07)],
          PIPA,
          { ...o, n: [nn[0], 0.6, nn[2]] },
        );
      }
      kotak(b + 0.1, y + y0 + t1 + 0.1, q, 0, [0.05, 0.08, 0.12], HITAM);
      kotak(b + 0.1 + r, y + y0 + t1 * 0.45, q, 0, [0.006, t1 * 0.35, r], [0.7, 0.69, 0.64]);
    }
    const HIJAU = warna('#1f6b45');
    kotak((e + f) / 2, y + 0.42, (g + h) / 2, 0, [f - e - 0.06, 0.84, h - g - 0.06], HIJAU, { nv: 2 });
    kotak((e + f) / 2, y + 0.88, (g + h) / 2, 0, [f - e, 0.08, h - g], kali(HIJAU, 1.2));
  }

  // tiang tanda EXIT di ujung atas median
  {
    const y = lantai(QTANDA) + MEDIAN,
      o = { jenis: J.HALUS, gelap: () => 1 },
      r = 0.03;
    for (const [n, A, B] of [
      [
        [0, 0, -1],
        [-r, -r],
        [r, -r],
      ],
      [
        [0, 0, 1],
        [-r, r],
        [r, r],
      ],
      [
        [1, 0, 0],
        [r, -r],
        [r, r],
      ],
      [
        [-1, 0, 0],
        [-r, -r],
        [-r, r],
      ],
    ])
      bidang(
        L,
        [
          [TENGAH + A[0], y, QTANDA + A[1]],
          [TENGAH + B[0], y, QTANDA + B[1]],
          [TENGAH + B[0], y + 1.72, QTANDA + B[1]],
          [TENGAH + A[0], y + 1.72, QTANDA + A[1]],
        ],
        BETON,
        { ...o, n },
      );
  }
}

// tanda EXIT merah: melukis hurufnya di gambar papan, lalu memasang yang di ujung median. EXIT.uv dipakai juga papan gantungnya
export function EXIT(k, huruf, papan) {
  k.globalCompositeOperation = 'source-over';
  k.fillStyle = '#a11f22';
  k.fillRect(0, 896, 256, 88);
  k.strokeStyle = '#e4e3dc';
  k.lineWidth = 5;
  k.strokeRect(6, 902, 244, 76);
  huruf('EXIT', 128, 943, 64);
  const y = lantai(QTANDA) + MEDIAN + 1.42;
  papan(TENGAH + 0.36, TENGAH - 0.36, y, y + 0.27, QTANDA - 0.04, QTANDA - 0.04, EXIT.uv, 0.6);
}
EXIT.uv = [0, 896, 256, 984];

// barikade plastik merah: satu di kaki median, tiga berderet di ujung atasnya
export const barikade = () =>
  [
    [KAKIMEDIAN.q, KAKIMEDIAN.geser, KAKIMEDIAN.l],
    [37.6, 0, 0.95],
    [38.65, 0.03, 0.95],
    [39.7, -0.03, 0.95],
  ].map(([q, geser, l], i) => {
    const [x, z] = keDenah(TENGAH + geser, q),
      y = i ? lantai(q) + MEDIAN - 0.02 : -DALAM,
      [a, b] = keDenah(TENGAH, q + 1),
      [c, d] = keDenah(TENGAH, q);
    return { x, y, z, arah: Math.atan2(d - b, a - c) + (i ? geser : KAKIMEDIAN.putar), k: 0, l };
  });
