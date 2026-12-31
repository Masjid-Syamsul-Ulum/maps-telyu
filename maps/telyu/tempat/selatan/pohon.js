// Pohon, perdu, dan pagar tanaman sisi selatan. Dipanggil index.js sesudah semua bangunan.
import { kot, FIT, BUNDAR, BATA, LAP, PARKIR, KALI, geserGaris, SHELTER } from './denah.js';
import { JALAN } from '../kampus.js';
import { diJalan } from '../../perkakas/simpang.js';
import { BADAN as FKS, HALAMAN as HALAMANFKS } from '../fks.js';
import { susurPagar } from '../../benda/tanaman/index.js';
const FEB2 = [
  [-201.4, 362.7],
  [-186.9, 384.6],
  [-180.3, 389.5],
  [-199.8, 416.4],
  [-226.3, 397],
];
const D4 = (x, z, s) => kot(x - s, z - s, x + s, z + s);

export async function pohon(K, tanam) {
  // dicocokkan dengan foto 0 sampai 34 dan 530 sampai 683: kebunnya rapat dan teduh, trembesi menyatu di parkiran, peneduh tinggi di kedua trotoar jalan masuk
  const { R, tebar, keGaris, dalam } = K,
    lama = K.benih(530683),
    G = [
      FIT,
      ...FKS,
      FEB2,
      BATA,
      BUNDAR,
      LAP,
      ...PARKIR,
      kot(-566, 372, -553, 381),
      kot(-496, 340, -471, 458),
      kot(-372, 551, -280, 560),
      kot(-574, 356, -565, 366),
      D4(-352.6, 514.8, 6.5),
      D4(-585, 427.4, 3),
    ],
    J = ['raya', 'masuk', 'belakang'];
  await K.jeda();
  const dasar = (x, z, s) =>
      Math.hypot(x + 347, z - 464) < 9 ||
      diJalan(x, z, 1.8) ||
      G.some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < s) ||
      J.some(k => keGaris(JALAN[k][0], x, z) < JALAN[k][1] / 2 + 2.4) ||
      SHELTER.some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < 2.4) ||
      Math.hypot(x + 387, z - 534) < 5 ||
      keGaris(
        [
          [-363, 518.4],
          [-369.5, 525.2],
          [-373.6, 530.6],
        ],
        x,
        z,
      ) < 2 ||
      dalam(
        [
          [-357, 509],
          [-370, 520],
          [-378, 530],
          [-372, 534],
          [-361, 522],
        ],
        x,
        z,
      ) ||
      keGaris(
        [
          [-331.6, 507.2],
          [-286, 543.7],
          [-271.4, 526.4],
        ],
        x,
        z,
      ) < 1.8 ||
      keGaris(geserGaris(JALAN.raya[0], -8.6), x, z) < 1.6 ||
      Math.hypot(x + 361, z - 456) < 13 ||
      (Math.abs(x + 498.4) < 5 && Math.abs(z - 442) < 5) ||
      dalam(HALAMANFKS, x, z) ||
      dalam(
        [
          [-374.6, 463],
          [-369, 474],
          [-405, 511],
          [-410, 500],
          [-401, 493],
          [-388, 484],
        ],
        x,
        z,
      ),
    no = (x, z) => dasar(x, z, 3.2);
  const hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.88, 1.12), k, k * R(0.72, 0.94)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  await K.jeda();
  const A1 = [
      [-600, 352],
      [-500, 352],
      [-500, 452],
      [-600, 452],
    ],
    A2 = [
      [-476, 448],
      [-440, 412],
      [-400, 392],
      [-262, 392],
      [-258, 398],
      [-330, 480],
      [-300, 470],
      [-262, 520],
      [-274, 556],
      [-386, 548],
      [-440, 492],
      [-476, 464],
    ],
    A3 = [
      [-264, 520],
      [-206, 450],
      [-150, 366],
      [-140, 362],
      [-178, 396],
      [-206, 428],
      [-258, 500],
    ],
    bebas = ([x, z]) => x > -240 || true;
  const hutan = [await K.tebarAlon(A1, 7, no), await K.tebarAlon(A2, 7, no), await K.tebarAlon(A3, 6.6, no)]
    .flat()
    .filter(bebas);
  await K.jeda();
  const bawah = [
    await K.tebarAlon(A1, 5.6, (x, z) => dasar(x, z, 1.6)),
    await K.tebarAlon(A2, 5.4, (x, z) => dasar(x, z, 1.6)),
    await K.tebarAlon(A3, 6, (x, z) => dasar(x, z, 1.6)),
  ]
    .flat()
    .filter(bebas);
  // kedua trotoar jalan masuk, jalur pohon parkiran FKS, sisi luar parkiran mobil besar
  await K.jeda();
  const susur = (S, j, mulai = j / 2) => {
      const o = [];
      let sisa = mulai;
      for (let i = 0; i < S.length - 1; i++) {
        const [a, b] = [S[i], S[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (; sisa < l; sisa += j) o.push([a[0] + ((b[0] - a[0]) * sisa) / l, a[1] + ((b[1] - a[1]) * sisa) / l]);
        sisa -= l;
      }
      return o;
    },
    boleh = p =>
      !diJalan(...p, 1.5) &&
      ![BATA, FIT, ...FKS, D4(-352.6, 514.8, 5)].some(q => dalam(q, ...p) || keGaris([...q, q[0]], ...p) < 1.4) &&
      Math.hypot(p[0] + 343, p[1] - 466) > 5 &&
      Math.hypot(p[0] + 376, p[1] - 533) > 5 &&
      keGaris(
        [
          [-363, 518.4],
          [-369.5, 525.2],
          [-373.6, 530.6],
        ],
        ...p,
      ) > 1.2;
  const timur = susur(geserGaris(JALAN.masuk[0], 7.8), 6.4).filter(boleh),
    barat = susur(geserGaris(JALAN.masuk[0], -7.4), 7.4).filter(boleh),
    pulau = [];
  for (let k = 1; k < 9; k++) pulau.push([-320.5 + 4.1 * k, 499 + 3.3 * k]);
  const kaki = susur(
    [
      [-316.5, 485.2],
      [-270.5, 521.6],
    ],
    7,
  )
    .filter(p => boleh(p) || true)
    .filter(p => !diJalan(...p, 1));
  const median = susur(
      geserGaris(
        [
          [-369.4, 473.9],
          [-380.5, 485.6],
          [-392, 497.7],
          [-405, 511.4],
        ],
        -5,
      ),
      6.5,
    ).filter(p => !diJalan(...p, 0.9)),
    kali = [];
  for (const e of [-7, 7.4]) for (const p of susur(geserGaris(KALI, e).slice(1), 7)) if (R(0, 1) < 0.8) kali.push(p);
  const belakangwarung = susur(geserGaris(JALAN.raya[0], 14.4).slice(2, -3), 7.5).filter(
    p => !diJalan(...p, 2) && keGaris(KALI, ...p) > 5.5,
  );
  await K.jeda();
  const vas = [];
  for (const [x, z0, z1] of [
    [-589.2, 369, 408],
    [-608.2, 369, 394],
  ])
    for (let z = z0; z < z1; z += 9.4) vas.push([x, z + R(-0.6, 0.6)]);
  for (const z of [372, 384, 396, 408, 418]) vas.push([-571.4, z]);
  const luarnya = susur(
    [
      [-627.4, 366],
      [-622.4, 379],
      [-617.4, 392],
      [-611.5, 401.6],
      [-603, 409.4],
      [-592.5, 416.6],
      [-584, 422.6],
    ],
    5.4,
  ).filter(p => !diJalan(...p, 1));
  const lampau = [
    await tanam('peneduhselatan', 'peneduhtinggi', [
      ...W(hutan, 0.72, 1.15, 0.16, 0.27),
      ...W([...timur, ...pulau, ...luarnya], 0.72, 1, 0.18, 0.3),
      ...W([...kali, ...belakangwarung], 0.55, 0.85, 0.2, 0.32),
    ]),
    await tanam('trembesiselatan', 'trembesi', W(vas, 0.84, 1.02, 0.24, 0.36)),
    await tanam('pohonselatan', 'pohonhalaman', [
      ...W(kaki, 0.95, 1.25, 0.26, 0.38),
      ...W(median, 0.85, 1.15, 0.24, 0.36),
      [-359.8, 453.2, [0.42, 0.36, 0.42], 0.4, [0.5, 0.56, 0.5], 0.3],
    ]),
    await tanam('perdubelukarselatan', 'belukar', W(bawah, 0.55, 1.1, 0.17, 0.3)),
    /* pojok keluar: palem kipas dan agave (foto 570 sampai 573) */ await tanam('kipasselatan', 'palempendek', [
      [-310, 461.6, 0.26, 1, [0.5, 0.56, 0.3], 0],
      [-309.6, 462.6, 0.22, 3, [0.52, 0.58, 0.32], 0],
    ]),
    await tanam(
      'palemselatan',
      'palemraja',
      barat.map(([x, z]) => [x, z, [0.8, R(0.42, 0.5), 0.8], R(0, 6.28), [0.5, 0.58, 0.42], 0]),
    ),
  ];
  await K.jeda();
  lampau.push(
    await tanam('perdupagarselatan', 'pagartanaman', [
      ...susurPagar([
        [-501.6, 442.4],
        [-495, 442.4],
      ]),
    ]),
  );
  K.benih(lama);
  return lampau;
}
