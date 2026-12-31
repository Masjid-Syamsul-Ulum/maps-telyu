// Jalan barat kampus: dari ujung jalan asrama putri ke gerbang barat, jalan utama barat, parkiran utara di depan gedung auditorium, sampai jalan raya.
// Bentuk bangunan, rambu, dan pohonnya dicocokkan dengan foto 360 di atap mobil (30 Desember 2026, foto 97 sampai 139 dan 172 sampai 197);
// tapak dan jalan dari OpenStreetMap (© kontributor OpenStreetMap, ODbL).
// Yang masih perkiraan: letak tiap pohon, meja, motor, dan mobil, serta muka bangunan yang tidak kelihatan dari jalan.
// Koordinat denah: x utara, z timur, meter.
import {
  AUDITORIUM,
  GUDANG,
  TELKOMART,
  RIUNG,
  KANTIN,
  ATM,
  ASRAMA,
  UTILITAS,
  PUTRI,
  MUSHOLA,
  POS,
  kot,
  PROMENADE,
  SELASAR,
  sumbu,
  median,
  BAMBU,
  BERINGIN,
  PI,
} from './barat-denah.js';
import { motorParkir, deretMotor } from '../benda/motor.js';
import { bangunan } from './barat-gedung.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, luarJalan, geserGaris, diJalan } from '../perkakas/simpang.js';
import { susurPagar } from '../benda/tanaman/index.js';
const ALAS = [
  [-654, 26],
  [-580, 26],
  [-580, -4],
  [-499, -4],
  [-499, 161],
  [-541, 161],
  [-541, 243],
  [-599, 243],
  [-599, 400],
  [-639, 400.5],
  [-654, 402],
];

// parkiran utara: dua lengan mengapit pulau, bertemu di ujung
const PARKIR = [
    [-627, 200.6],
    [-621, 197],
    [-610, 195.4],
    [-598, 194.2],
    [-596, 192.6],
    [-547, 192.6],
    [-543.5, 197],
    [-542.4, 206],
    [-544, 213],
    [-548.5, 222.6],
    [-611, 223],
    [-621, 218.4],
    [-627, 214.4],
  ],
  PULAU = [
    [-618, 207.4],
    [-606, 206],
    [-553, 206],
    [-551.4, 207.6],
    [-553, 209.2],
    [-606, 209.2],
  ];
const TELUK = [
  [-594.6, 74.1],
  [-545, 72.2],
  [-545, 79.4],
  [-594.6, 81.3],
]; // petak parkir di timur jalan asrama
const HALAMAN = [
  [-584, 42],
  [-567, 42],
  [-567, 63.6],
  [-573, 63.6],
  [-573, 67.4],
  [-580, 67.4],
  [-580, 63.6],
  [-584, 63.6],
]; // halaman paving tempat motor
const TERPAKAI = [AUDITORIUM, GUDANG, TELKOMART, RIUNG, KANTIN, ATM, ASRAMA, UTILITAS, PUTRI, MUSHOLA, POS];

export async function bangun({ T, K, lantai, tanam, jeda, mobil: mobilParkir }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(...(await bangunan(K, T)).children);
  await jeda();
  g.add(
    motorParkir(
      K,
      T,
      deretMotor(K, [
        [-603.4, -599.6, 62, 0.9],
        [-611, -605, 60.4, 0.7],
        [-570.6, -567.6, 57, 0.9],
        [-570.6, -567.6, 54.4, 0.7],
        [-581.6, -578.6, 60.6, 0.8],
      ]),
    ),
  );
  g.add(...(await pohon(K, tanam)));
  await jeda();
  if (mobilParkir) g.add(await mobilParkir(mobil(K)));
  return g;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  datar(4, 6, ALAS, -0.012, { sd: 43 });
  await jeda();
  jalanDaerah('barat', { datar, garis, kanstin, smooth });
  await jeda();
  datar(0, 3, PARKIR, 0.017);
  for (const q of luarJalan(PARKIR, smooth, { tutup: true })) kanstin(q, false, { sd: 44 });
  datar(4, 2, PULAU, 0.05, { sd: 52 });
  kanstin(PULAU, true, { sd: 45 });
  datar(0, 3, TELUK, 0.014);
  await jeda();
  garis(8, 2, PROMENADE, 3.8, 0.05, { sd: 3 });
  for (const e of [-1.9, 1.9]) kanstin(geserGaris(PROMENADE, e), false, { sd: 46 });
  for (const q of SELASAR) garis(8, 2, q, 2.4, 0.04, { sd: 3 });
  datar(7, 3, kot(-615, 152, -572, 186), 0.012, { e: () => [3, 3], sd: 1 });
  datar(
    7,
    2,
    [
      [-602.9, 184],
      [-596, 184],
      [-596, 194.4],
      [-602.9, 194.8],
    ],
    0.03,
    { sd: 1 },
  );
  garis(
    0,
    3,
    [
      [-637, 146],
      [-627, 146.3],
    ],
    4.4,
    0.0195,
  );
  garis(
    0,
    3,
    [
      [-637, 187.5],
      [-617, 187.5],
    ],
    4,
    0.0195,
  );
  // rumput di tepi kanstin, setapak paving di belakangnya, dan median
  const U = JALAN.baratutara[0].slice(2, 9),
    Z = JALAN.baratselatan[0].slice(2, 9),
    T = JALAN.barattimur[0].slice(1, 5);
  await jeda();
  for (const [g, e] of [
    [U, -3.55],
    [Z, 3.55],
  ])
    for (const q of luarJalan(geserGaris(g, e), smooth, { sela: 0.7 })) garis(5, 2, q, 1.5, 0.03, { sd: 16 });
  garis(8, 2, geserGaris(U, -5.3), 1.8, 0.05, { sd: 3 });
  garis(8, 2, geserGaris(Z, 5.3), 1.8, 0.05, { sd: 3 });
  garis(7, 2, geserGaris(U, -6.35), 0.3, 0.1, { sd: 1 });
  garis(8, 2, geserGaris(T, -4.1), 1.7, 0.05, { sd: 3 });
  garis(5, 2, geserGaris(T, -2.7), 0.8, 0.03, { sd: 16 });
  datar(
    5,
    2,
    [
      [-645.8, 85.4],
      [-642.6, 85.8],
      [-641.8, 98],
      [-647, 98],
    ].map(([x, z]) => [x + (x < -644 ? 1 : -1) * 0.6, z]),
    0.04,
    { sd: 16 },
  );
  // tepi jalan asrama: beton di atas saluran, halaman motor, halaman kantin, taman, dan rumput di depan asrama
  await jeda();
  const B = JALAN.asramabarat[0].slice(2);
  garis(7, 2, geserGaris(B.slice(0, 7), -4.1), 1.4, 0.04, { sd: 1 });
  garis(7, 2, geserGaris(B.slice(0, 5), 4), 1.2, 0.04, { sd: 1 });
  garis(9, 2, geserGaris(B.slice(4, 9), 4.5), 2.2, 0.06, { sd: 1 });
  datar(0, 3, HALAMAN, 0.014);
  datar(7, 3, kot(-566.4, 48, -532, 65.2), 0.02, { sd: 1 });
  datar(0, 3, kot(-627, 60.4, -604, 66.8), 0.013);
  datar(7, 3, kot(-532, 6, -529.6, 64), 0.02, { sd: 1 });
  datar(
    5,
    4,
    [
      [-529.4, -3],
      [-499.5, -3],
      [-499.5, 77],
      [-508, 73.4],
      [-519, 66.6],
      [-529.4, 65.8],
    ],
    0.004,
    { sd: 16 },
  );
  datar(
    5,
    4,
    [
      [-628.6, 78.6],
      [-609, 75.6],
      [-609, 80.6],
      [-628.6, 84],
    ],
    0.004,
    { sd: 16 },
  );
  datar(
    5,
    4,
    [
      [-652, 202],
      [-644, 208],
      [-643, 220],
      [-652, 222],
    ],
    0.004,
    { sd: 16 },
  );
  datar(
    5,
    4,
    [
      [-540, 75],
      [-530, 72.6],
      [-519, 73.6],
      [-511, 77.4],
      [-508, 86],
      [-545, 79],
    ],
    0.004,
    { sd: 16 },
  );
  datar(
    7,
    3,
    [
      [-528, 0],
      [-507.4, 0],
      [-507.4, 53.4],
      [-528, 53.4],
    ],
    0.03,
    { sd: 1 },
  );
  datar(8, 3, kot(-556.4, 82, -509, 97), 0.02, { sd: 3 });
  datar(5, 4, kot(-571, 150, -544, 183), 0.004, { sd: 16 });
  datar(
    5,
    4,
    [
      [-616, 187],
      [-603.4, 187],
      [-603.4, 193.6],
      [-614, 194.6],
    ],
    0.02,
    { sd: 16 },
  );
  datar(5, 4, kot(-595.4, 188.6, -544, 192), 0.02, { sd: 16 });
  // lajur motor beraspal di balik pagar kawat, dari sisi lingkar elektro ke gerbang keluar
  garis(
    6,
    4,
    [
      [-662, 66.6],
      [-652, 65.4],
      [-646, 63.6],
      [-640, 60],
      [-632, 52.6],
    ],
    3,
    0.012,
  );
}

async function pohon(K, tanam) {
  const { R, tebarAlon: tebar, dalam, keGaris } = K,
    dekat = (p, x, z, d) => dalam(p, x, z) || keGaris([...p, p[0]], x, z) < d,
    hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.84, 1.06), k, k * R(0.74, 0.94)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  const no = (x, z, d = 2.6) =>
    diJalan(x, z, 1.3) ||
    TERPAKAI.some(p => dekat(p, x, z, d)) ||
    dekat(PARKIR, x, z, 0.9) ||
    dekat(TELUK, x, z, 1) ||
    dalam(HALAMAN, x, z) ||
    keGaris(PROMENADE, x, z) < 3 ||
    SELASAR.some(q => keGaris(q, x, z) < 2.1) ||
    dalam(kot(-615, 184, -595, 195.4), x, z) ||
    Math.hypot(x - BERINGIN[0], z - BERINGIN[1]) < 5 ||
    dalam(
      [
        [-654, 74],
        [-632, 78],
        [-600, 66],
        [-630, 48],
        [-654, 60],
      ],
      x,
      z,
    ) ||
    (Math.abs(z - 146.2) < 3 && x < -627) ||
    (Math.abs(z - 187.5) < 2.8 && x < -616);
  const deret = (n, e, jarak, z0, z1, d = 1.2, g = 0.3) => {
    const q = geserGaris(JALAN[n][0], e),
      o = [];
    let sisa = jarak / 2;
    for (let i = 1; i < q.length; i++) {
      const [a, b] = [q[i - 1], q[i]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; sisa < L; sisa += jarak) {
        const p = [a[0] + ((b[0] - a[0]) * sisa) / L + R(-0.12, 0.12), a[1] + ((b[1] - a[1]) * sisa) / L + R(-g, g)];
        if (p[1] > z0 && p[1] < z1 && !diJalan(...p, 0.7) && !TERPAKAI.some(t => dekat(t, ...p, d))) o.push(p);
      }
      sisa -= L;
    }
    return o;
  };
  // palem raja berbaris di kedua tepi jalan utama dan di petak bunga promenade
  await K.jeda();
  const palem = [
    ...deret('baratutara', -3.9, 8.2, 79, 199),
    ...deret('baratselatan', 3.9, 8.2, 112, 201),
    ...deret('barattimur', -3, 8.4, 222, 340),
  ]
    .filter(([x, z]) => Math.abs(z - 146.2) > 2.8 || x < -642)
    .filter(([x, z]) => Math.abs(z - 187.5) > 2.6 || x < -640);
  for (let z = 222; z < 336; z += 8.4) palem.push([-641.7 + (z - 218) * 0.0402 - 3.6, z + R(-0.4, 0.4)]);
  // pinus muda berbatang telanjang di median dan di petak antara jalan dan promenade
  const pinus = [];
  for (let z = 87.4; z < 197; z += z < 98 ? 6.4 : 4.3)
    if (Math.abs(z - 133) > 2.4 && !diJalan(median(z), z, 0.8))
      pinus.push([median(z) + R(-0.5, 0.5), z + R(-0.7, 0.7)]);
  for (let z = 224; z < 332; z += 9) {
    const x = (sumbu('barattimur', z) - 2.1 - 641.7 + (z - 218) * 0.0402 + 1.9) / 2;
    if (!diJalan(x, z, 0.3)) pinus.push([x, z]);
  }
  // kebun gelap di utara jalan utama, sekeliling auditorium, dan kedua sisi parkiran
  await K.jeda();
  const jauh = (L, d) => (x, z) => L.every(p => Math.hypot(p[0] - x, p[1] - z) > d),
    bebasPalem = jauh(palem, 3.2);
  const hutan = await tebar(
    [
      [-628, 79.6],
      [-597.6, 77.4],
      [-596, 84],
      [-558, 100],
      [-508, 100],
      [-506, 158],
      [-583, 160],
      [-628, 150],
    ],
    7.2,
    (x, z) => no(x, z) || !bebasPalem(x, z),
  );
  const taman = [
    ...(await tebar(kot(-583, 146, -544, 184), 8, no)),
    ...(await tebar(
      [
        [-630.6, 188],
        [-616, 188],
        [-616, 150],
        [-631.6, 150],
      ],
      7,
      (x, z) => no(x, z) || !bebasPalem(x, z),
    )),
    ...(await tebar(
      [
        [-546, 224],
        [-611, 225.4],
        [-624, 222],
        [-629, 214.6],
        [-631, 238],
        [-630, 347],
        [-612, 347],
        [-614, 250],
        [-545, 246],
      ],
      6.6,
      (x, z) => no(x, z, 3.6) || (x > -614 && z > 246) || !bebasPalem(x, z),
    )),
  ];
  const dekatParkir = [
    [-617.4, 193.6],
    [-606.6, 191.3],
    [-593.6, 191.2],
    [-578, 190.8],
    [-569, 191.1],
    [-556, 190.6],
    [-548, 190.8],
    [-541.4, 198.6],
    [-541, 211],
    [-556, 226.2],
    [-568, 226],
    [-579, 226.4],
    [-590.4, 226.2],
    [-602, 226.6],
  ].filter(([x, z]) => !SELASAR.some(q => keGaris(q, x, z) < 1.7));
  const selatan = await tebar(
    [
      [-653, 204],
      [-645.8, 206],
      [-644.8, 218],
      [-640.6, 340],
      [-653, 340],
    ],
    6.4,
    (x, z) => no(x, z, 1) || diJalan(x, z, 2.6) || z < 219 || !bebasPalem(x, z),
  );
  // sisi jalan asrama: deret peneduh di balik tembok kebun dan di tepi rimba, pohon buah di halaman asrama
  await K.jeda();
  const asrama = [
      [-602, 62.6],
      [-600.6, 52],
      [-591, 62.8],
      [-583.4, 62.4],
      [-568.4, 61.8],
      [-571, 48],
      [-613, 58],
      [-607, 57],
      [-627.6, 58 - 6],
      [-530.6, 58],
      [-524.6, 60.6],
      [-516, 58.6],
      [-503.6, 62],
      [-501.6, 50],
      [-530.4, 44],
      [-503, 38],
      [-513, 56],
      [-506.4, 56],
      [-528, 66 - 4],
    ].filter(([x, z]) => !diJalan(x, z, 1)),
    rindang = [
      ...[-606, -599, -591.4, -584, -577, -569.6, -562, -540.6, -533].map((x, i) => [x, 83.6 + (i % 2) * 1.6]),
      [-521, 76.6],
      [-514.6, 79.6],
      [-507, 86.6],
      [-505.6, 93],
      [-541.6, 78],
      [-535.4, 78.6],
      [-525.6, 78.8],
    ].filter(([x, z]) => !diJalan(x, z, 1) && !TERPAKAI.some(p => dekat(p, x, z, 1)));
  const latar = [
    ...(await tebar(
      [
        [-616, 40],
        [-568, 36],
        [-568, 28],
        [-622, 28],
      ],
      6.6,
      (x, z) => no(x, z, 2.4),
    )),
    ...(await tebar(
      [
        [-632, 44],
        [-606, 42],
        [-606, 54],
        [-616, 54],
        [-626, 60],
      ],
      6,
      (x, z) => no(x, z, 2.2) || diJalan(x, z, 2.4),
    )),
  ].filter(([x, z]) => Math.hypot(x + 589, z - 45) > 7);
  const lain = await tebar(
      [
        [-624, 360],
        [-604, 360],
        [-604, 380],
        [-622, 380],
      ],
      9,
      no,
    ),
    raya = deret('barat', -5.4, 10.5, 340, 425).concat(deret('barat', 5.4, 10.5, 340, 425));
  // pulau tengah parkiran: pohon ramping bercabang rendah, rapat
  const pulau = [];
  for (let x = -604, i = 0; x < -554; x += 3.3, i++) pulau.push([x + R(-0.4, 0.4), 207.5 + (i % 2 ? 0.7 : -0.7)]);
  await K.jeda();
  const belukar = [
    ...(await tebar(
      [
        [-630, 84],
        [-600, 87],
        [-558, 102],
        [-510, 102],
        [-508, 156],
        [-583, 158],
        [-626, 143],
      ],
      6,
      (x, z) => no(x, z, 1.6),
    )),
    ...(await tebar(
      [
        [-652.6, 222],
        [-646.6, 222],
        [-642.4, 340],
        [-652.6, 340],
      ],
      5,
      (x, z) => no(x, z, 1) || diJalan(x, z, 2.6),
    )),
    ...rindang.map(([x, z]) => [x + 3, z + 2.4]).filter(([x, z]) => !no(x, z, 1.4)),
  ];
  const dinding = [];
  {
    const G = [
      [-742, 63.8],
      [-706, 61.6],
      [-650, 57.8],
      [-642, 53.6],
      [-632, 45],
      [-628, 40],
    ];
    for (let i = 1; i < G.length; i++) {
      const [a, b] = [G[i - 1], G[i]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let u = 1; u < l; u += 3.8)
        if (R(0, 1) < 0.75)
          dinding.push([a[0] + ((b[0] - a[0]) * u) / l + R(-1, 1), a[1] + ((b[1] - a[1]) * u) / l + R(-0.8, 0.8)]);
    }
  }
  // pagar tanaman: setinggi dada di belakang setapak utara, rendah di sekeliling mulut parkiran
  const U = JALAN.baratutara[0],
    celah = (x, z) =>
      diJalan(x, z, 1) ||
      Math.abs(z - 133) < 2.2 ||
      Math.abs(z - 146.2) < 3.4 ||
      Math.abs(z - 187.5) < 3 ||
      z < 82 ||
      z > 197 ||
      dekat(PARKIR, x, z, 0.5),
    pagar = [
      ...susurPagar(geserGaris(U.slice(1), -8.1), { tinggi: 1.45, tebal: 1, warna: [0.17, 0.25, 0.14], hindar: celah }),
      ...susurPagar(
        [
          [-627.6, 198.6],
          [-621.4, 195.4],
          [-618, 194.8],
        ],
        { tinggi: 0.9, warna: [0.2, 0.28, 0.16], hindar: (x, z) => diJalan(x, z, 0.6) },
      ),
      ...susurPagar(
        [
          [-647.4, 226],
          [-648, 215.6],
          [-652.4, 215.6],
          [-652.4, 226],
        ],
        { tinggi: 1, warna: [0.26, 0.36, 0.18], hindar: (x, z) => diJalan(x, z, 0.6) },
      ),
    ];
  await K.jeda();
  const jadi = [
    await tanam('perdubelukarbarat', 'belukar', [
      ...W(belukar, 0.7, 1.25, 0.16, 0.28),
      ...dinding.map(([x, z]) => [x, z, [R(1.1, 1.6), R(1.4, 1.95), R(1.1, 1.5)], R(0, 6.28), hijau(0.26, 0.42), 0]),
      ...BAMBU.flatMap(([x, z]) =>
        [0, 1, 2, 3, 4].map(i => [
          x + Math.cos(i * 1.3) * 1.5,
          z + Math.sin(i * 1.3) * 1.5,
          [1.7, 1.5, 1.7],
          i,
          [0.27, 0.33, 0.14],
          3.6 + (i % 3) * 1.1,
        ]),
      ),
      [-608, 187.4, 0.45, 1, [0.4, 0.5, 0.3], 0],
      [-610.6, 190, 0.4, 2, [0.45, 0.55, 0.3], 0],
      [-588, 189.6, 0.7, 3, [0.24, 0.34, 0.18], 0],
      [-606, 63.6, 1.2, 1, [0.35, 0.45, 0.24], 0],
    ]),
    await tanam('peneduhbarat', 'peneduhtinggi', [
      ...W(hutan, 0.82, 1.18, 0.14, 0.23),
      ...W(taman, 0.72, 1.02, 0.18, 0.29),
      ...W(selatan, 0.78, 1.05, 0.15, 0.25),
      ...W(rindang, 0.75, 1.05, 0.16, 0.25),
      ...W(asrama, 0.72, 0.98, 0.17, 0.26),
      ...W(latar, 0.72, 1, 0.16, 0.27),
      ...W(pulau, 0.5, 0.62, 0.27, 0.4),
      ...W(lain, 0.8, 1.1, 0.18, 0.28),
    ]),
    await tanam('trembesibarat', 'trembesi', [
      ...W(dekatParkir, 0.6, 0.8, 0.22, 0.34),
      [BERINGIN[0], BERINGIN[1], [1.05, 1.3, 1.05], 1, [0.17, 0.22, 0.14], 0],
      [-612.6, 56, 0.9, 2, [0.36, 0.42, 0.24], 0],
      [-630.6, 137.6, 0.95, 4, [0.2, 0.27, 0.16], 0],
    ]),
    await tanam(
      'palembarat',
      'palemraja',
      palem.map(([x, z]) => [x, z, R(0.98, 1.2), R(0, 6.28), [0.72, 0.78, 0.62], 0]),
    ),
    await tanam(
      'peneduhmudabarat',
      'peneduhtinggi',
      pinus.map(([x, z]) => [x, z, [R(0.26, 0.36), R(0.4, 0.54), R(0.26, 0.36)], R(0, 6.28), [0.17, 0.22, 0.14], 0]),
    ),
    await tanam('pohonbarat', 'pohonhalaman', [
      ...W(raya, 0.9, 1.3, 0.34, 0.52),
      [-627.2, 65.6, [0.92, 0.7, 0.92], 1, [0.2, 0.28, 0.15], 0],
      [-624.4, 67.4, [0.8, 0.66, 0.8], 3, [0.22, 0.3, 0.16], 0],
      [-519.4, 60.4, 0.72, 2, [0.26, 0.36, 0.18], 0],
      [-512, 63, 0.7, 4, [0.26, 0.36, 0.18], 0],
      [-525, 77.4, 0.7, 1, [0.36, 0.46, 0.22], 0],
    ]),
    await tanam('dadapbarat', 'dadapkuning', [
      [-517.6, 80.4, [1.15, 0.85, 1.15], 1, [0.6, 0.56, 0.46], 0],
      [-538.6, 77.6, 0.8, 2, [0.6, 0.56, 0.46], 0],
    ]),
    await tanam('perdupagarbarat', 'pagartanaman', pagar),
  ];
  // penutup tanah: semak ungu yang rimbun di median, petak bunga promenade, pulau, dan kaki pohon
  const tutup = [],
    S = K.ringkas ? 2.4 : 1;
  for (let z = 99; z < 197; z += S)
    for (const e of K.ringkas ? [0] : [-0.62, 0.62]) {
      if (Math.abs(z - 133) < 2.4 || diJalan(median(z) + e, z, 0.3)) continue;
      const kuning = Math.abs(z - 133) < 9;
      tutup.push([
        median(z) + e + R(-0.12, 0.12),
        z + R(-0.3, 0.3),
        kuning ? [1, 1.1, 1] : [1.15, R(1.15, 1.5), 1.15],
        R(0, 6.28),
        kuning ? [0.62, 0.62, 0.3] : [0.24, 0.33, 0.21],
        0,
      ]);
    }
  for (let z = 219; z < 336; z += S * 1.3) {
    const x = -641.7 + (z - 218) * 0.0402,
      q = (sumbu('barattimur', z) - 2.1 + x + 1.9) / 2;
    if (!diJalan(q, z, 0.3)) tutup.push([q, z, [1, 1.3, 1.1], R(0, 6.28), [0.4, 0.52, 0.26], 0]);
    tutup.push([x - 3.3, z, [1, 0.9, 1], R(0, 6.28), Math.floor(z / 5) % 3 ? [0.34, 0.44, 0.24] : [0.5, 0.2, 0.17], 0]);
    const t = sumbu('barattimur', z) + 2.75;
    if (z > 226) tutup.push([t, z, 0.7, R(0, 6.28), [0.5, 0.62, 0.28], 0]);
  }
  for (let x = -605; x < -553; x += S * 1.5)
    for (const e of [-0.8, 0.9])
      tutup.push([x + R(-0.4, 0.4), 207.6 + e, R(0.8, 1.2), R(0, 6.28), hijau(0.36, 0.58), 0]);
  for (let i = 0; i < (K.ringkas ? 20 : 60); i++) {
    const x = R(-546, -612),
      z = i % 2 ? R(188.8, 191.8) : R(223.8, 231);
    if (!no(x, z, 1)) tutup.push([x, z, R(0.9, 1.5), R(0, 6.28), hijau(0.34, 0.55), 0]);
  }
  for (let i = 0; i < (K.ringkas ? 8 : 24); i++) {
    const x = R(-541, -511),
      z = R(75.4, 79.6);
    if (!diJalan(x, z, 3.2) && !TERPAKAI.some(p => dekat(p, x, z, 0.8)))
      tutup.push([x, z, R(0.8, 1.4), R(0, 6.28), hijau(0.4, 0.66), 0]);
  }
  jadi.push(await tanam('semakbarat', 'semakrendah', tutup));
  return jadi;
}

// mobil di petak tegak lurus kedua lengan parkiran dan di timur jalan asrama
function mobil(K) {
  const { R } = K,
    L = [],
    JENIS = [
      ['mpv', 'putih'],
      ['suv', 'hitam'],
      ['mpv', 'perak'],
      ['hatch', 'putih'],
      ['sedan', 'abu'],
      ['hatch', 'marun'],
      ['mpv', 'perakmuda'],
      ['suv', 'putih'],
    ],
    taruh = (x, z, r) => {
      const [type, warna] = JENIS[(L.length * 5) % 8];
      L.push({
        x,
        z,
        y: 0,
        angle: Math.atan2(Math.cos(r), Math.sin(r)),
        length: 4.3,
        width: 1.72,
        type,
        warna,
        debu: R(0.15, 0.7),
      });
    };
  for (const [z, x0, n] of [
    [195.4, -593, 18],
    [220.2, -607, 22],
  ])
    for (let i = 0; i < n; i++)
      if (R(0, 1) < 0.36) taruh(x0 + i * 2.5, z, PI / 2 + (R(0, 1) < 0.5 ? PI : 0) + R(-0.04, 0.04));
  for (let i = 0; i < 17; i++) if (R(0, 1) < 0.42) taruh(-592 + i * 2.6, 77.9 - i * 0.1, PI / 2 + R(-0.05, 0.05));
  return L;
}
