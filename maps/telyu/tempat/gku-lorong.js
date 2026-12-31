// Tanda dipakai di selasar GKU untuk mode Tinggi dan Ultra: jemuran, sprei di pagar, kursi, ember, tirai penutup, dan rembesan di bawah
// pelat. Dicocokkan dengan rekaman drone 18 Agustus. Undiannya dari letak petaknya, jadi tidak menggeser undian bersama.
// Pakai: isiPetak(f, p, w, y): f = muka gedung (D.muka), p = tepi kiri petak, w = lebarnya, y = tinggi lantainya.
const PAGAR = 1.25,
  KAIN = [
    [0.52, 0.51, 0.47],
    [0.05, 0.07, 0.13],
    [0.3, 0.055, 0.05],
    [0.14, 0.2, 0.25],
    [0.31, 0.26, 0.16],
    [0.045, 0.045, 0.05],
    [0.36, 0.26, 0.28],
    [0.1, 0.16, 0.11],
  ],
  KURSI = [
    [0.34, 0.05, 0.045],
    [0.06, 0.13, 0.26],
    [0.4, 0.39, 0.36],
    [0.05, 0.2, 0.12],
  ],
  WADAH = [
    [0.05, 0.12, 0.24],
    [0.32, 0.06, 0.04],
    [0.3, 0.22, 0.13],
    [0.38, 0.37, 0.34],
    [0.06, 0.06, 0.065],
  ],
  PAPAN = [
    [0.24, 0.2, 0.14],
    [0.1, 0.15, 0.2],
    [0.33, 0.32, 0.29],
  ];

export function isiPetak(f, p, w, y) {
  const undi = (...q) => {
      const v =
        Math.sin(q.reduce((t, a, i) => t + a * (12.9898 + 31.7 * i), f.L * 3.1 + p * 1.7 + y * 7.3)) * 43758.5453;
      return v - Math.floor(v);
    },
    pilih = (D, h) => D[Math.floor(h * D.length)],
    // u = 0 sampai 1 di dalam petak, disisakan ruang untuk kolom di tepinya
    di = (u, l) => p + 0.3 + u * Math.max(0, w - 0.6 - l);
  // baju di pagar, lalu sprei
  if (undi(1) < 0.08) {
    const n = 2 + Math.floor(undi(2) * 4),
      a = di(undi(3), n * 0.5);
    for (let q = 0; q < n; q++) {
      const t = 0.45 + 0.35 * undi(q, 4);
      f.kotak(a + q * 0.5, a + q * 0.5 + 0.4, y + 1.08 - t, y + 1.08, 0.02, pilih(KAIN, undi(q, 5)), {
        mulai: PAGAR + 0.02,
      });
    }
  } else if (undi(6) < 0.06) {
    const l = Math.min(0.55 + 0.9 * undi(7), w - 0.8),
      a = di(undi(8), l),
      t = 0.5 + 0.45 * undi(9),
      c = pilih(KAIN, undi(10));
    for (let q = 0; q < 3; q++)
      f.kotak(
        a + (l * q) / 3,
        a + (l * (q + 1)) / 3,
        y + 1.05 - t * (1 - 0.06 * q),
        y + 1.08,
        0.03,
        c.map(v => v * (q % 2 ? 0.8 : 1)),
        { mulai: PAGAR + 0.01 },
      );
  } else if (undi(11) < 0.025)
    f.kotak(p + 0.4, p + w - 0.4, y + 0.06, y + 0.94, 0.02, pilih(PAPAN, undi(12)), { mulai: PAGAR - 0.05 }); // pagar ditutup papan atau terpal
  if (undi(13) < 0.14) {
    const a = di(undi(14), 0.42),
      c = pilih(KURSI, undi(15));
    f.kotak(a, a + 0.42, y + 0.4, y + 0.45, 0.4, c, { mulai: 0.62 });
    f.kotak(a, a + 0.42, y + 0.45, y + 0.84, 0.04, c, { mulai: 0.6 });
    for (const e of [0.02, 0.36])
      for (const d of [0.64, 0.97]) f.kotak(a + e, a + e + 0.04, y + 0.04, y + 0.4, 0.04, c, { mulai: d });
  }
  for (let q = 0; q < 2; q++)
    if (undi(q, 16) < 0.13) {
      const h = 0.16 + 0.34 * undi(q, 17),
        l = 0.2 + h * 0.5,
        a = di(undi(q, 18), l);
      f.kotak(a, a + l, y + 0.04, y + 0.04 + h, 0.26, pilih(WADAH, undi(q, 19)), { mulai: 0.85 });
    }
  // rembesan di muka pelat lantai
  for (let q = 0; q < 3; q++) {
    const h = undi(q, 20);
    if (h >= 0.5) continue;
    const a = p + h * 2 * (w - 0.4),
      t = 0.1 + 0.08 + 0.2 * undi(q, 21);
    f(a, a + 0.06 + 0.22 * undi(q, 22), y - 0.38, y - 0.38 + t, [0.21, 0.205, 0.19], { maju: 1.306 });
  }
}
