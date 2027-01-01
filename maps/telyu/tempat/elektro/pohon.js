// Pohon dan mobil parkir lingkar Fakultas Elektro. Dipanggil index.js sesudah semua bangunan.
import {
  kot,
  GEDUNG,
  LORONG,
  LOS,
  MASJID,
  PENDOPO,
  PUSAT,
  TENIS,
  PI,
  S,
  PARKIR,
  PMOTOR,
  PANAHAN,
  TOKO,
  TAPAK_MSU,
  SETAPAK_MSU,
} from './denah.js';
import { kebunMasjid } from './masjid.js';
import { pohonSukabirus, semakSukabirus } from './sukabirus.js';
import { diJalan, geserGaris } from '../../perkakas/simpang.js';
import { susurPagar } from '../../benda/tanaman/index.js';
import { tanaman, LARANG, JALANMASUK, HALAMAN, tanamanBelakang, kulitPohon } from '../gsg/index.js';
const TERPAKAI = [
  ...GEDUNG.map(q => q.p),
  ...LOS,
  MASJID,
  PENDOPO,
  PUSAT,
  TENIS,
  kot(-872, 144, -862, 153),
  kot(-866, 74, -850, 96),
  kot(-789, 344, -775, 351),
  kot(-716, 347, -705, 351),
  kot(-829, 296, -824, 302),
  kot(-833.6, 101.2, -828, 111.2),
  kot(-861, 103, -850, 137),
  ...LORONG.flatMap(p =>
    p.slice(1).map((b, i) => {
      const a = p[i],
        x = Math.abs(b[0] - a[0]) > 20 ? 0 : 1.4,
        z = 1.4 - x;
      return [
        [a[0] - x, a[1] - z],
        [b[0] - x, b[1] - z],
        [b[0] + x, b[1] + z],
        [a[0] + x, a[1] + z],
      ];
    }),
  ),
];

// letak mobil parkir: petak di kedua sisi lajur parkiran, dan yang sejajar di depan kantin
export function mobil(K) {
  const { R } = K,
    L = [],
    JENIS = [
      ['mpv', 'putih'],
      ['hatch', 'perak'],
      ['mpv', 'hitam'],
      ['suv', 'putih'],
      ['sedan', 'abu'],
      ['hatch', 'marun'],
      ['mpv', 'perakmuda'],
      ['suv', 'hitam'],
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
  taruh(-714.5, 231.6, PI / 2);
  // halaman GSG hampir kosong di foto 140 sampai 172: satu mobil di dekat tiang bendera. Tempat ini dipakai latihan drift, manuver, dan
  // slalom motor
  L[0].warna = 'hitam';
  for (let i = 0; i < 12; i++)
    if (R(0, 1) < 0.4) taruh(-855.5, 128 + i * 2.6 > 157 ? 156 : 126 + i * 2.7, R(-0.04, 0.04));
  return L.filter(q => q.x > -850 || q.z > 143); // pelataran depan Student Center kosong (foto 88)
}

export async function pohon(K, tanam) {
  // dicocokkan dengan foto 20 sampai 186: kebunnya teduh dan gelap, pohon tinggi ramping rapat di tepi jalan, trembesi di halaman masjid,
  // palem raja di sisi utara, cemara di belakang parkiran, pagar tanaman kotak di sepanjang trotoar
  const { R, tebarAlon, dalam, keGaris } = K,
    benihLama = K.benih(730211),
    dekat = (p, x, z, d) => dalam(p, x, z) || keGaris([...p, p[0]], x, z) < d,
    hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.84, 1.06), k, k * R(0.74, 0.94)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  const sela = (x, z, d) =>
    diJalan(x, z, 1.2) ||
    TERPAKAI.some(p => dekat(p, x, z, d)) ||
    [PARKIR, TOKO, PMOTOR, PANAHAN].some(p => dekat(p, x, z, 1)) ||
    keGaris(
      [
        [-650, 61.5],
        [-815, 71.6],
        [-910, 78],
      ],
      x,
      z,
    ) < 2.5 ||
    Math.hypot(x + 706, z - 398) < 5;
  // sepanjang garis sejajar jalan lingkar: e = jarak dari as jalan, j = jarak antarpohon
  const susur = (e, j, d, ya = () => true) => {
    const g = geserGaris(S, e),
      o = [];
    let sisa = j / 2;
    for (let i = 0; i < g.length - 1; i++) {
      const [a, b] = [g[i], g[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; sisa < l; sisa += j) {
        const x = a[0] + ((b[0] - a[0]) * sisa) / l + R(-0.3, 0.3),
          z = a[1] + ((b[1] - a[1]) * sisa) / l + R(-0.3, 0.3);
        if (ya(x, z) && !sela(x, z, d) && z > 68) o.push([x, z]);
      }
      sisa -= l;
    }
    return o;
  };
  await K.jeda();
  const tepi = [
    ...susur(-5.1, 7.2, 1.2, (x, z) => z > 104),
    ...susur(5.2, 7, 1.2),
    ...susur(-9.6, 5.6, 1.2, (x, z) => x < -770 && z > 250),
  ];
  await K.jeda();
  const jauhTepi = (x, z) => tepi.every(p => Math.hypot(p[0] - x, p[1] - z) > 4.5),
    kebun = await tebarAlon(
      [
        [-645, 366],
        [-712, 366],
        [-712, 465],
        [-655, 465],
      ],
      10.5,
      (x, z) => sela(x, z, 4),
    ),
    dalamnya = await tebarAlon(
      [
        [-655, 80],
        [-838, 84],
        [-838, 352],
        [-647.5, 350],
        [-647.5, 233],
        [-655, 232],
      ],
      7.4,
      (x, z) => sela(x, z, 2.6) || diJalan(x, z, 3) || !jauhTepi(x, z),
    ),
    luar = await tebarAlon(
      [
        [-790, 372],
        [-850, 335],
        [-908, 335],
        [-908, 84],
        [-850, 84],
        [-850, 100],
        [-908, 100],
        [-908, 436],
        [-790, 464],
      ],
      9.5,
      (x, z) => sela(x, z, 3.6) || diJalan(x, z, 3.6) || !jauhTepi(x, z) || (z > 350 && R(0, 1) < 0.5),
    );
  await K.jeda();
  const palem = [];
  for (let z = 90; z < 202; z += 8.4) {
    const x = -649.4;
    if (!diJalan(x, z, 0.8) && !TERPAKAI.some(p => dekat(p, x, z, 0.8))) palem.push([x, z]);
  }
  const cemara = [
      [-660.4, 234.4],
      [-656.6, 233.6],
      [-650.2, 236],
      [-654, 240.5],
      [-662.5, 240],
    ],
    kuning = [
      [-668.5, 236.4],
      [-735.4, 226],
    ],
    GSG = tanaman(),
    GSB = tanamanBelakang(K),
    sepi = L => L.filter(([x, z]) => ![...LARANG, HALAMAN].some(p => dalam(p, x, z))),
    bebas = L =>
      L.filter(
        ([x, z]) =>
          cemara.every(p => Math.hypot(p[0] - x, p[1] - z) > 5) &&
          palem.every(p => Math.hypot(p[0] - x, p[1] - z) > 3.4) &&
          kuning.every(p => Math.hypot(p[0] - x, p[1] - z) > 7),
      );
  // pagar tanaman: keliling parkiran depan aula, dan di belakang trotoar sisi gedung
  await K.jeda();
  const hindar = (x, z) => diJalan(x, z, 1.5) || TERPAKAI.some(p => dekat(p, x, z, 1)),
    pagar = [
      ...susurPagar(
        [
          [-655.6, 231.3],
          [-732.7, 237.3],
        ],
        { hindar, warna: [0.36, 0.5, 0.2] },
      ),
      ...susurPagar(
        [
          [-657.5, 194.1],
          [-733.1, 196.7],
        ],
        { hindar, warna: [0.32, 0.45, 0.19] },
      ),
      ...susurPagar(geserGaris(S, 6.1), {
        hindar: (x, z) =>
          hindar(x, z) ||
          z < 78 ||
          [PARKIR, TOKO, PMOTOR].some(p => dekat(p, x, z, 0.6)) ||
          Math.floor(x / 23 + z / 31) % 4 === 0,
      }).filter(([x, z]) => !(x < -800 && z > 202 && z < 243)) /* di depan Student Affairs terbuka */,
    ];
  const belukar = [
    ...(await tebarAlon(
      [
        [-655, 84],
        [-834, 88],
        [-834, 350],
        [-647.5, 350],
        [-647.5, 233],
        [-655, 232],
      ],
      5.4,
      (x, z) =>
        sela(x, z, 2) ||
        diJalan(x, z, 4.6) ||
        (dalam(
          [
            [-655, 80],
            [-838, 84],
            [-838, 130],
            [-655, 130],
          ],
          x,
          z,
        ) &&
          R(0, 1) < 0.3),
    )),
    ...susur(-10.5, 3.6, 1.6, (x, z) => x < -770 && z > 250),
  ];
  const MSU = kebunMasjid(
    (x, z) => TAPAK_MSU.some(p => dalam(p, x, z)) || K.keGaris(SETAPAK_MSU, x, z) < 1.7,
    K.ringkas,
  );
  await K.jeda();
  const jadi = [
    await tanam('perdubelukarelektro', 'belukar', [...sepi(W(bebas(belukar), 0.6, 1.2, 0.18, 0.32)), ...GSG.belukar]),
    await tanam('peneduhelektro', 'peneduhtinggi', [
      ...sepi(W(bebas(tepi), 0.94, 1.22, 0.17, 0.27)),
      ...sepi(W(bebas(dalamnya), 0.8, 1.2, 0.15, 0.25)),
      ...W(luar, 0.78, 1.12, 0.17, 0.28),
      ...GSG.peneduh,
      ...MSU.peneduh,
      ...pohonSukabirus(),
    ]),
    kulitPohon(await tanam('peneduhgsb', 'peneduhtinggi', GSB.peneduh), K.ringkas),
    await tanam('trembesielektro', 'trembesi', MSU.trembesi(W(kebun, 0.85, 1.12, 0.24, 0.36))),
    await tanam(
      'palemelektro',
      'palemraja',
      palem.map(([x, z]) => [x, z, R(0.95, 1.2), R(0, 6.28), [0.72, 0.78, 0.62], 0]).concat(GSG.rumpun),
    ),
    await tanam(
      'cemaraelektro',
      'cemara',
      cemara.map(([x, z], i) => [x, z, [1.15, [1.3, 1.12, 0.95, 1.4, 1.2][i], 1.15], R(0, 6.28), [0.2, 0.26, 0.2], 0]),
    ),
    await tanam(
      'dadapelektro',
      'dadapkuning',
      kuning.map((_, i) => {
        const [x, z, s] = GSG.kuning[i];
        return [x, z, [s * R(0.95, 1.1), s * 0.84, s], R(0, 6.28), [0.84, 0.84, 0.6], 0];
      }),
    ),
    await tanam('perdupagarelektro', 'pagartanaman', pagar),
  ];
  // semak rendah paling akhir: di HP jumlahnya lebih sedikit, dan yang di atasnya harus sama persis di semua mutu (peta tabrakan)
  await K.jeda();
  const semak = (
    await tebarAlon(
      [
        [-645, 80],
        [-838, 84],
        [-838, 352],
        [-645, 350],
      ],
      K.ringkas ? 11 : 6.5,
      (x, z) => sela(x, z, 1.2) || diJalan(x, z, 3.2),
    )
  ).concat(susur(-5.9, K.ringkas ? 5 : 2.6, 1, (x, z) => x < -797 && z > 250));
  jadi.push(
    await tanam(
      'semakelektro',
      'semakrendah',
      semak
        .map(([x, z]) => {
          const k = R(0.4, 0.68);
          return [x, z, R(0.8, 1.5), R(0, 6.28), [k * R(0.8, 1), k, k * R(0.72, 0.9)], 0];
        })
        .filter(([x, z]) => !dalam(JALANMASUK, x, z) && !dalam(HALAMAN, x, z))
        .map(
          q =>
            dalam(LARANG[0], q[0], q[1])
              ? [...q.slice(0, 4), q[4].map(v => v * 0.5), q[5]]
              : q /* di balik lorong gedung H teduh */,
        )
        .concat(GSG.semak, GSB.semak, MSU.semak, semakSukabirus(K.ringkas)),
    ),
    await tanam('palemgsg', 'palempendek', GSG.palem.concat(GSB.palem)),
  );
  K.benih(benihLama);
  return jadi;
}
