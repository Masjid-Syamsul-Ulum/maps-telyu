// Pohon, palem, semak, dan air mancur di danau dan halaman rektorat. Dipanggil danau.js sesudah bangunannya.
import { undi } from '../perkakas/fasad.js';
import { susurPagar } from '../benda/tanaman/index.js';
import { JALAN } from './kampus.js';
import { diJalan } from '../perkakas/simpang.js';
import {
  PI,
  elips,
  kot,
  UTARA,
  SELATAN,
  GELADAK,
  MURAL,
  RM,
  PUTAR,
  tepiB,
  WIYATA,
  SELASAR,
  sumbu,
  JALUR,
  SAWIT,
  tinggiSawit,
  BONSAI,
} from './danau-denah.js';

export async function pohon(K, tanam) {
  const { R, keGaris, dalam, ringkas: hp } = K,
    dekat = (p, x, z, d) => dalam(p, x, z) || keGaris([...p, p[0]], x, z) < d;
  const U = JALAN.utama[0],
    LAPANGAN = [
      [-506, 341],
      [-527, 342],
      [-549, 343],
      [-571, 344.6],
      [-592, 346.4],
      [-613, 348],
    ];
  await K.jeda();
  const no = (x, z) =>
    diJalan(x, z, 1.8) ||
    Math.hypot((x + 493) / 36, (z - 216) / 27) < 1 ||
    Math.hypot((x + 493) / 25, (z - 236) / 29) < 1 ||
    dekat(UTARA, x, z, 4.6) ||
    dekat(SELATAN, x, z, 4.8) ||
    dekat(GELADAK, x, z, 5) ||
    Math.hypot(x - MURAL[0], z - MURAL[1]) < RM + 3 ||
    keGaris(U, x, z) < 10.4 ||
    Math.hypot(x - PUTAR[0], z - PUTAR[1]) < 15 ||
    (x > -499 && x < -473.6 && z > 343) ||
    WIYATA.some(p => dekat(p, x, z, 2.6)) ||
    Math.hypot(x + 445, z - 335) < 8 ||
    dekat(kot(-468, 354, -456.6, 364), x, z, 3) ||
    dekat(kot(-482, 312, -462, 356), x, z, 1.5) ||
    keGaris(
      [
        [-462, 204],
        [-455, 195],
        [-444, 189.6],
        [-430, 187.6],
        [-415.6, 187.3],
      ],
      x,
      z,
    ) < 4.5 ||
    keGaris(
      [
        [-411, 309],
        [-428, 318],
        [-450, 334],
        [-476.4, 336],
      ],
      x,
      z,
    ) < 2.4 ||
    (x > -368 && x < -346 && Math.abs(z - 305) < 3.5) ||
    (x > -500 && z < 242) ||
    (x < -536 && z < 243) ||
    keGaris(SELASAR, x, z) < 3 ||
    keGaris(LAPANGAN, x, z) < 3.2 ||
    (x < -502 && z > 341) ||
    (x > -541 && x < -527 && z > 305 && z < 342);
  await K.jeda();
  const gerbang = ([x, z]) => !(x > -510 && x < -474 && z > 430); // tajuknya menembus tiang gerbang
  const hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.86, 1.08), k, k * R(0.72, 0.92)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  await K.jeda();
  const hutan = await K.tebarAlon(
      [
        [-560, 170],
        [-500, 170],
        [-500, 240],
        [-344, 244],
        [-344, 390],
        [-400, 390],
        [-438, 410],
        [-448, 446],
        [-505, 446],
        [-508, 380],
        [-508, 340],
        [-600, 344],
        [-600, 244],
        [-560, 240],
      ],
      7,
      no,
    ),
    tepi = [...elips(-377, 345, 34.6, 37.2, -40, 210, 22), ...elips(-380, 282, 25, 21, -210, 10, 14)].filter(
      ([x, z]) => !(x > -382 && x < -346 && z > 293 && z < 318) && Math.hypot(x - MURAL[0], z - MURAL[1]) > RM + 4,
    );
  await K.jeda();
  const pot = [118, 162, 205, 248].map(a => elips(...MURAL, RM - 2, RM - 2, a, a, 1)[0]),
    isi = hutan.filter(gerbang),
    besar = isi.filter(([x, z]) => undi(x, z) > 0.22),
    payung = isi.filter(([x, z]) => undi(x, z) <= 0.22);
  // dinding pohon rapat di belakang pagar tanaman boulevard, dan pohon di petak trotoar jalan lapangan
  for (let z = 358; z < 430; z += 5.2)
    for (const e of [-1, 1]) {
      const x = tepiB(z, e < 0 ? 1 : 4) + e * (8.2 + 2.4 * undi(z, e + 2));
      if (!diJalan(x, z, 2)) besar.push([x, z + undi(e + 3, z)]);
    }
  for (let z = 360; z < 430; z += 6)
    for (const e of [-1, 1]) {
      const x = tepiB(z, e < 0 ? 1 : 4) + e * (13.6 + 2 * undi(e + 4, z));
      if (!diJalan(x, z, 2) && !dekat(SELATAN, x, z, 4.8) && !dekat(UTARA, x, z, 4.6) && !(x > -482 && z < 367))
        besar.push([x, z]);
    }
  for (const p of [
    [-514.6, 252],
    [-511.4, 260],
    [-513.2, 267],
    [-509, 272],
    [-467.6, 246],
    [-468.4, 254.6],
    [-471.6, 264],
    [-464, 239],
  ])
    if (!diJalan(...p, 1.6) && !WIYATA.some(q => dekat(q, ...p, 2.6))) besar.push(p);
  const jalur = JALUR.filter(([x], i) => !(x < -531 && x > -536.4) && i !== 5 && i);
  for (const [i, [x, z]] of JALUR.entries())
    if (i && i !== 3 && !diJalan(x - 3.4, z + 0.3, 0.9)) besar.push([x - 3.4, z - 3.6 - 1.5 * undi(i, 12)]);
  // pagar tanaman: rendah berbunga ungu di tepi jalan utama, kotak tebal di boulevard, dan perdu pangkas di belakangnya
  await K.jeda();
  const isiTaman = [],
    pagar = [];
  for (const e of [-1, 1]) {
    const g = [];
    for (let z = 262; z <= (e < 0 ? 334 : 309); z += 6) g.push([sumbu(z) + e * 9.3, z]);
    pagar.push(
      ...susurPagar(g, {
        tinggi: 0.5,
        tebal: 1.1,
        warna: [0.44, 0.47, 0.42],
        hindar: (x, z) => Math.abs(z - 287.4) < 1.6 || diJalan(x, z, 0.5),
      }),
    );
    const b = [];
    for (let z = 357; z <= 440; z += 7) b.push([tepiB(z, e < 0 ? 1 : 4) + e * 3.4, z]);
    pagar.push(
      ...susurPagar(b, { tinggi: 0.85, tebal: 1.7, warna: [0.3, 0.4, 0.22], hindar: (x, z) => diJalan(x, z, 0.8) }),
    );
    for (let z = 359; z < 436; z += 4.6) {
      const x = tepiB(z, e < 0 ? 1 : 4) + e * 5.6,
        t = undi(z, e + 5);
      if (!diJalan(x, z, 1))
        pagar.push([
          x,
          z,
          [0.72 + 0.25 * t, 2 + 1.1 * t, 1.35],
          0,
          t > 0.8 ? [0.36, 0.26, 0.16] : [0.26, 0.33, 0.18],
          0,
        ]);
    }
  }
  for (let i = 0; i < 46; i++) {
    const t = undi(i, 4) * 13,
      x = -503.4 - t;
    isiTaman.push([
      x,
      338.4 + 0.8 * undi(4, i) - 2.4 * undi(i, 6) * (t < 5 ? 1 : 0.4) + t * 0.07,
      [0.8, 0.55, 0.8],
      i,
      i % 3 ? [0.95, 1.05, 0.32] : [0.5, 0.62, 0.3],
      0.03,
    ]);
  }
  const semak = Array.from({ length: 22 }, (_, i) => {
    const x = -499.4 + i * 0.62,
      m = Math.abs(x + 493);
    return [
      x,
      244 + 0.8 * undi(i, 7),
      [0.75, m > 4 ? 0.9 : 1.7, 0.75],
      i,
      m > 4 ? [0.95, 0.95, 0.3] : i % 3 ? [0.8, 0.4, 0.36] : [0.5, 0.55, 0.3],
      0.5,
    ];
  }).concat(isiTaman);
  for (let z = 359; z < 437; z += 1.9) {
    const t = undi(z, 1),
      x = (tepiB(z, 2) + tepiB(z, 3)) / 2 + (t - 0.5) * 0.9;
    semak.push([x, z, 0.5 + 0.35 * t, t * 6, t > 0.72 ? [0.85, 0.45, 0.35] : [0.5, 0.62, 0.36], 0.13]);
  } // rumpun di median
  for (let i = 0; i < 60; i++) {
    const a = ((-32 + i * 1.5) * PI) / 180,
      x = -493 + 24 * Math.cos(a),
      z = 238 + 28 * Math.sin(a) * (a < 0 ? 0.3 : 1);
    if (a > 0 && !diJalan(x, z, 1) && Math.hypot(x + 478, z - 257) > 5)
      semak.push([x, z, 0.9, i, i % 9 > 6 ? [0.8, 0.42, 0.4] : [0.45, 0.58, 0.3], 0]);
  }
  for (const [x, z] of [
    [-470.2, 238.6],
    [-471.4, 241.6],
    [-469, 240],
  ])
    semak.push([x, z, 0.9, x, [0.7, 0.75, 0.35], 0.02]);
  for (let i = 0; i < 90; i++) {
    const x = -500.5 - undi(i, 1) * 9,
      z = 248 + undi(i, 2) * 86;
    if (
      keGaris(U, x, z) > 10.5 &&
      Math.abs(z - 287.4) > 2 &&
      Math.hypot((x + 493) / 24, (z - 236) / 28) > 1 &&
      undi(i, 9) < 0.45
    )
      semak.push([x, z, 0.7 + 0.5 * undi(i, 3), i, [0.42, 0.52, 0.3], 0]);
  }
  const belukar = isi
    .filter(
      ([x, z]) =>
        (x > -480 && x < -440 && z > 358 && undi(z, x) < 0.6) ||
        (x < -536 && z < 243) ||
        (x > -466 && z < 334 && undi(z, x) < 0.45) ||
        (x < -500 && x > -513 && z > 248 && z < 322 && undi(z, x) < 0.5),
    )
    .map(([x, z]) => [x + 2.4, z + 2, 0.55 + 0.4 * undi(x, z, 2), x, [0.34, 0.42, 0.24], 0])
    .filter(([x, z]) => !no(x, z));
  const jarum = BONSAI.flatMap(([x, z], q) =>
    [
      [-1.7, 1.55, 1.9, 0.5],
      [1.8, 1.8, 1.7, 0.5],
      [0.1, 2.15, 2.4, 0.55],
      [-0.6, 2.8, 2, 0.6],
      [0.4, 3.4, 1.5, 0.6],
    ].map(([a, y, l, t], i) => [
      x + a * (q ? -1 : 1),
      z + (i % 2 ? 0.4 : -0.4),
      [l * 1.5, t * 1.7, l * 1.5],
      i,
      [0.36, 0.5, 0.28],
      y - 0.3,
    ]),
  );
  // tajuk sawit: serumpun pelepah panjang yang melengkung jatuh, dua lapis; pakis menumpang di batangnya
  const sawit = SAWIT.flatMap(([z, e]) =>
      [
        [2, 2.7, 2.7],
        [1, 3.4, 2],
        [0, 3.3, 0.9],
      ].map(([q, l, t]) => [
        sumbu(z) + e * 5.9,
        z,
        [l, t, l],
        undi(z, e + 4) * 6 + q,
        [0.27, 0.34, 0.22],
        tinggiSawit(z, e) - [0.35, 0.9, 1][q],
      ]),
    ),
    pakis = SAWIT.filter(([z, e]) => undi(e + 3, z) < 0.7).flatMap(([z, e]) =>
      [1.15, 1.9, 2.5].map((y, i) => [
        sumbu(z) + e * 5.9,
        z,
        [1.05 - i * 0.15, 1.6, 1.05 - i * 0.15],
        i * 2,
        [0.36, 0.52, 0.26],
        y,
      ]),
    );
  await K.jeda();
  return [
    await tanam('peneduhdanau', 'peneduhtinggi', W(besar, 0.85, 1.18, 0.2, 0.34)),
    await tanam('trembesidanau', 'trembesi', W([...payung, ...jalur, [-533.7, 336.8]], 0.75, 1, 0.26, 0.38)),
    await tanam('pohondanau', 'pohonhalaman', W(tepi, 0.9, 1.4, 0.34, 0.52)),
    await tanam('palemsawitdanau', 'palempendek', sawit),
    await tanam('semakpakisdanau', 'semakrendah', pakis),
    await tanam('perdupagardanau', 'pagartanaman', pagar),
    await tanam('perdubelukardanau', 'belukar', belukar),
    await tanam('semakjarumdanau', 'perdu', jarum),
    await tanam(
      'dadapdanau',
      'dadapkuning',
      [0, 1, 2, 3, 4].map(i => {
        const z = 366.8 + i * 14;
        return [(tepiB(z, 2) + tepiB(z, 3)) / 2, z, 0.34 + 0.1 * undi(i, 8), i, [0.6, 0.68, 0.7], 0.1];
      }),
    ),
    await tanam(
      'ketapangdanau',
      'ketapang3',
      pot.map(([x, z], i) => [x, z, 0.62 + 0.06 * i, i * 1.7, [0.62, 0.66, 0.36], 0.9]),
    ),
    await tanam('semakdanau', 'semakrendah', hp ? semak.filter((_, i) => i % 2) : semak),
  ]; // semak paling akhir: jumlahnya beda di HP
}

// air mancur menurut rekaman: empat dudukan pipa, tiap dudukan lima semburan tipis yang melebar dan pecah sesudah puncaknya; di tengah tiang air
// dari belasan untai yang jatuh kembali sebagai kabut, dan buih putih di permukaan. Airnya pita tembus pandang yang
// selalu menghadap kamera, satu jaring
export function airMancur(D, T) {
  let sd = 4417;
  const Ra = (a = 0, b = 1) => {
      sd = (sd * 16807) % 2147483647;
      return a + ((b - a) * sd) / 2147483647;
    },
    G = 9.8,
    PIPA = '#a9aca6',
    p = [],
    ps = [],
    ar = [],
    uv = [],
    ap = [],
    ix = [];
  // pita dari n ruas: f(t) letak, lebar(t), pekat(t); pecah = seberapa terurai jadi butir di ujungnya
  const pita = (f, t0, t1, n, lebar, pekat, pecah) => {
    const o = p.length / 3,
      bn = Ra(0, 90);
    let jr = 0,
      q0 = f(t0);
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n,
        q = f(t),
        a = f(t - 0.004),
        b = f(t + 0.004),
        l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1,
        d = [0, 1, 2].map(k => (b[k] - a[k]) / l),
        w = lebar(t),
        h = Math.hypot(d[0], d[2]),
        s = h > 0.05 ? [-d[2] / h, 0, d[0] / h] : [1, 0, 0];
      jr += Math.hypot(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]);
      q0 = q;
      for (const e of [-1, 1]) {
        p.push(q[0] + s[0] * w * e, q[1], q[2] + s[2] * w * e);
        ps.push(...q);
        ar.push(...d.map(v => v * w));
        uv.push(e, jr + bn);
        ap.push(pekat(t), pecah(t));
      }
      if (i) ix.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2, o + i * 2, o + i * 2 - 1, o + i * 2 + 1);
    }
  };
  // gumpal: kabut (tegak, menghadap kamera) atau buih (rebah di air)
  const gumpal = (x, y, z, w, h, a, c, rebah) => {
    const o = p.length / 3,
      bn = Ra(0, 90);
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.push(x + i * w, y + (rebah ? 0 : j * h), z + (rebah ? j * h : 0));
      if (rebah) ps.push(x + i * w, y, z + j * h);
      else ps.push(x, y + j * h, z);
      ar.push(0, rebah ? 0 : rebah === 0 ? 0 : w, 0);
      uv.push(i, j + (bn | 0) * 8 + 4);
      ap.push(a, c + (rebah ? 4 : 2));
    }
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  const semburan = (P, V, l0, l1, a0, n, tu) => {
    const W = (V[1] + Math.sqrt(V[1] ** 2 + 2 * G * P[1])) / G,
      f = t => [P[0] + V[0] * t, P[1] + V[1] * t - (G * t * t) / 2, P[2] + V[2] * t];
    pita(
      f,
      0,
      W,
      n,
      t => l0 + (l1 - l0) * (t / W) ** 1.4,
      t => a0 * (1 - (0.55 * t) / W),
      t => Math.max(0, (t / W - tu) / (1 - tu)),
    );
    return f(W);
  };
  for (const [x, z, h, s] of [
    [-378, 344, 5.6, 1],
    [-379, 279, 5.2, 1],
    [-367, 359, 1.8, 0],
    [-383, 288, 1.4, 0],
  ]) {
    if (s)
      for (const [k4, a] of [0.4, 0.4 + PI / 2, 0.4 + PI, 0.4 + 1.5 * PI].entries()) {
        const mati = k4 === (z > 300 ? 1 : 2),
          tk = [1.06, 1, 0.74, 0.92][k4];
        /* di rekaman satu dudukan tidak menyembur dan tekanannya tidak sama */ const c = Math.cos(a),
          d = Math.sin(a),
          X = x + c * 4,
          Z = z + d * 4;
        for (const e of [-0.34, 0.34])
          D.balok([x + c * 0.3 - d * e, 0.3, z + d * 0.3 + c * e], [X - d * e, 0.3, Z + c * e], 0.06, PIPA);
        for (const y of [0.42, 0.72])
          D.balok([X - d * 0.95, y, Z + c * 0.95], [X + d * 0.95, y, Z - c * 0.95], y > 0.6 ? 0.085 : 0.05, PIPA);
        for (const e of [-0.62, 0.62])
          for (const m of [-0.16, 0.16]) {
            const A = [X - d * e + c * m, Z + c * e + d * m];
            D.balok(
              [A[0] + c * m * 0.5, -0.05, A[1] + d * m * 0.5],
              [A[0] - c * m, 0.72, A[1] - d * m],
              0.05,
              [0.27, 0.25, 0.21],
            );
          }
        if (!mati)
          for (let j = 0; j < 5; j++) {
            const u = (j - 2) * 0.36,
              vy = (7.2 + 0.3 * j + Ra(-0.4, 0.4)) * tk,
              W = (2 * vy) / G,
              vr = Ra(2.2, 3.2) / W,
              E = semburan(
                [X - d * u, 0.76, Z + c * u],
                [-c * vr - d * u * 0.12, vy, -d * vr + c * u * 0.12],
                0.013,
                0.075 + 0.012 * j,
                0.4,
                9,
                Ra(0.1, 0.24),
              );
            gumpal(E[0], 0.03, E[2], Ra(0.34, 0.62), Ra(0.28, 0.5), 0.8, 0.35, true);
            gumpal(E[0], 0.16, E[2], Ra(0.2, 0.34), Ra(0.12, 0.24), 0.34, 0.35);
          }
      }
    // butir yang lepas dari busurnya, jatuh berserak di sekitar
    if (s)
      for (let i = 0; i < 26; i++) {
        const a = Ra(0, 6.28),
          l = Ra(0.6, 3.4),
          y = Ra(0.2, 2.2) * (1 - l / 5);
        gumpal(x + Math.cos(a) * l, y, z + Math.sin(a) * l, Ra(0.05, 0.13), Ra(0.14, 0.4), 0.26, 0.3);
        if (i % 2)
          gumpal(x + Math.cos(a) * l, 0.024, z + Math.sin(a) * l, Ra(0.1, 0.26), Ra(0.08, 0.2), 0.4, 0.3, true);
      }
    // tiang tengah: untai rapat di pangkal, terurai di puncak, lalu jatuh sebagai kabut
    const vy = Math.sqrt(2 * G * h),
      nU = s ? 11 : 10;
    D.tabung(x, z, s ? 0.3 : 0.22, -0.05, 0.16, '#4a5052', { n: 9 });
    for (let i = 0; i < nU; i++) {
      const a = i * 2.4 + Ra(0, 0.5),
        k = s ? Ra(0.03, 0.24) : Ra(0.45, 1.05),
        q = s ? 1 - 0.5 * (i / nU) ** 1.6 : Ra(0.7, 1.02);
      semburan(
        [x + Math.cos(a) * 0.05, 0.16, z + Math.sin(a) * 0.05],
        [Math.cos(a) * k, vy * q, Math.sin(a) * k],
        s ? 0.032 : 0.014,
        s ? 0.12 : 0.06,
        s ? 0.42 : 0.55,
        s ? 9 : 5,
        s ? Ra(0.18, 0.34) : 0.35,
      );
    }
    if (s) {
      for (let i = 0; i < 12; i++)
        gumpal(
          x + Ra(-0.2, 0.2),
          h * (1 - 0.075 * i) - 0.1,
          z + Ra(-0.2, 0.2),
          0.22 + 0.05 * i,
          0.6,
          0.34 - 0.016 * i,
          0.35,
        );
      for (let i = 0; i < 6; i++)
        gumpal(
          x + Ra(-0.9, 0.9) + 0.5,
          0.35 + 0.32 * i,
          z + Ra(-0.9, 0.9) - 0.3,
          1.0 + 0.1 * i,
          0.55,
          0.1 - 0.01 * i,
          0.35,
        );
    } // tirai air jatuh, lalu kabut tipis yang hanyut
    // percik rendah dan buih yang menyebar tidak rata
    for (let i = 0; i < (s ? 12 : 7); i++) {
      const a = Ra(0, 6.28),
        l = (s ? 1.0 : 0.55) * Math.sqrt(Ra());
      gumpal(x + Math.cos(a) * l, 0.13, z + Math.sin(a) * l, Ra(0.16, 0.34), Ra(0.12, 0.22), 0.45, 0.4);
    }
    for (let i = 0; i < (s ? 12 : 6); i++) {
      const a = Ra(0, 6.28),
        l = (s ? 1.25 : 0.6) * Math.sqrt(Ra()),
        w = Ra(0.35, 0.85) * (s ? 1 : 0.6);
      gumpal(
        x + Math.cos(a) * l,
        0.022 + i * 0.001,
        z + Math.sin(a) * l,
        w,
        w * Ra(0.6, 1),
        Ra(0.45, 0.8) * (1 - 0.3 * l),
        0.3,
        true,
      );
    }
  }
  const g = new T.BufferGeometry(),
    F = T.Float32BufferAttribute;
  g.setAttribute('position', new F(p, 3));
  g.setAttribute(
    'normal',
    new F(
      p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setAttribute('uv', new F(uv, 2));
  g.setAttribute('pusat', new F(ps, 3));
  g.setAttribute('arah', new F(ar, 3));
  g.setAttribute('pekat', new F(ap, 2));
  g.setIndex(ix);
  const m = new T.MeshStandardMaterial({
    color: new T.Color(0.8, 0.84, 0.85),
    roughness: 0.9,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  m.name = 'semburan';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 pusat; attribute vec3 arah; attribute vec2 pekat; varying vec2 vPu; varying vec2 vPk;',
      )
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed = pusat;
          vPu = uv;
          vPk = pekat;
          {
            float w = length( arah ), w0 = w;
            vec3 k = ( inverse( modelMatrix ) * vec4( cameraPosition, 1.0 ) ).xyz - pusat;
            if ( uv.y < 2000.0 && pekat.y < 1.5 ) {
              w = max( w, length( k ) * .00125 );
              vPk.x *= pow( w0 / w, .85 );
            }
            /* lebih tipis dari satu piksel: dilebarkan lalu dipudarkan,
              bukan putus-putus */ if ( w > 1e-4 ) transformed += normalize( cross( arah / w0,
              normalize( k ) ) + 1e-5 ) * w * uv.x;
          }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
          varying vec2 vPu;
          varying vec2 vPk;
          float amA( vec2 p ) {
            return fract( sin( dot( p, vec2( 12.99, 78.23 ) ) ) * 43758.5 );
          }
          float amD( vec2 p ) {
            vec2 i = floor( p ), f = p - i;
            f = f * f * ( 3.0 - 2.0 * f );
            return mix( mix( amA( i ), amA( i + vec2( 1, 0 ) ), f.x ), mix( amA( i + vec2( 0, 1 ) ), amA( i + vec2( 1,
              1 ) ), f.x ), f.y );
          }`,
      )
      .replace(
        '#include <map_fragment>',
        `float aA, aU;
          if ( vPk.y > 1.5 ) {
            bool rb = vPk.y > 3.5;
            vec2 q = vec2( vPu.x, mod( vPu.y, 8.0 ) - 4.0 );
            float bn = floor( vPu.y / 8.0 ), r = length( q ),
              n = amD( q * ( rb ? 2.6 : 2.2 ) + bn ) * .55 + amD( q * ( rb ? 8.0 : 6.0 ) + bn * 3.1 ) * .45;
            aA = vPk.x * smoothstep( 1.0, .15, r + ( n - .5 ) * .7 ) * mix( .35, 1.0, smoothstep( .30, .68, n ) );
          }
          else {
            aU = 1.0 - vPu.x * vPu.x;
            float pc = vPk.y, n = amD( vec2( vPu.x * mix( 1.2, 3.0, pc ) + vPu.y * .7, vPu.y * mix( 2.2, 6.0,
              pc ) ) ) * .6 + amD( vec2( vPu.x * 5.0, vPu.y * 23.0 ) ) * .4;
            aA = vPk.x * aU * mix( 1.0, smoothstep( .28 + .16 * pc, .62 + .10 * pc, n ), min( 1.0, .30 + pc * 1.1 ) );
          }
          diffuseColor.a *= clamp( aA, 0.0, 1.0 );`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        'vec3 normal = normalize( ( viewMatrix * vec4( .25, .9, .35, 0.0 ) ).xyz );\n\tvec3 nonPerturbedNormal = normal;',
      );
  };
  m.customProgramCacheKey = () => 'semburan5';
  const o = new T.Mesh(g, m);
  o.name = 'semburan';
  o.castShadow = false;
  o.receiveShadow = true;
  o.renderOrder = 2;
  return o;
}
