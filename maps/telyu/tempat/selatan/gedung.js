// Gedung FIT dengan kanopi, lorong berkaki V, dan isi atapnya. FKS ada di ../fks.js. Dipanggil index.js.
import { fasad, undi } from '../../perkakas/fasad.js';
import { FIT, geserGaris, BAK } from './denah.js';

// lorong beratap seng di atas kaki baja berbentuk V, menyusuri garis p
function lorongV(D, K, p, { lebar = 2.6, h = 2.75, jarak = 4.6 } = {}) {
  const { C } = K;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i],
      b = p[i + 1],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      q = (u, e, y) => [a[0] + t[0] * u - t[1] * e, y, a[1] + t[1] * u + t[0] * e],
      w = lebar / 2,
      n = Math.max(1, Math.round(L / jarak));
    D.bidang('seng', [q(0, -w, h), q(L, -w, h), q(L, w, h + 0.55), q(0, w, h + 0.55)], [0, 1, 0], C('#1f1f21'));
    D.bidang(
      'tembok',
      [q(0, -w, h - 0.05), q(L, -w, h - 0.05), q(L, w, h + 0.5), q(0, w, h + 0.5)],
      [0, -1, 0],
      C('#1d1f20'),
    );
    for (const [e, y] of [
      [-w, h],
      [w, h + 0.55],
    ])
      D.balok(q(0, e, y - 0.08), q(L, e, y - 0.08), 0.06, '#1b1d1e', { h: 0.28 });
    for (let k = 0; k < n; k++) {
      const u = (L * (k + 0.5)) / n;
      for (const s of [-1, 1]) D.balok(q(u, 0, 0), q(u + s * 0.9, s * w * 0.75, h + 0.2 + s * 0.2), 0.1, '#4c5154');
    }
  }
}
export async function gedung(K, T) {
  const D = K.daerah('gedungselatan'),
    F = fasad(T, D, K),
    { C, ringkas: hp } = K,
    ABU = '#7b8086',
    HIJAU = F.cat('#3f9a34'),
    TL = 3.8,
    H = 5 * TL;
  F.hp = hp;
  // FIT: panel logam abu, muka timur laut melengkung berpita kaca biru dengan lis merah, lantai dasar kaca gelap, lis hijau di atap
  await K.jeda();
  D.dinding(K.ringkas ? FIT : D.geser(FIT, -0.4), 0, H, ABU);
  D.plat(FIT, H, '#8a8d8d');
  {
    const M = F.sisi(FIT),
      PITA = [8, 9, 10],
      DASAR = [7, 11];
    for (let i = 0; i < M.length; i++) {
      await K.jeda();
      const f = M[i],
        l = f.L,
        pintu = i === 12 || i === 13,
        belakang = i > 15 || i === 0;
      F.panel(f, 0, l, 0, H, { w: 1.9, h: TL / 2, warna: ABU, alur: '#7f8487' });
      f.kotak(-0.03, l + 0.03, H, H + 1.1, 0.16, (i > 9 && i < 17) || (i > 2 && i < 8) ? HIJAU : '#8f9497', {
        mulai: -0.12,
      });
      if (PITA.includes(i)) {
        f(0, l, 0.2, 3.1, '#15191b', { b: 'kaca', maju: 0.05 });
        for (let u = 1.6; u < l; u += 1.6) f(u - 0.04, u + 0.04, 0.2, 3.1, '#4a4f52', { maju: 0.07 });
        for (let j = 1; j < 5; j++) {
          const y = j * TL;
          F.jendela(f, 0, l, y + 0.95, y + 2.75, {
            bagi: Math.round(l / 1.35),
            lebar: 0,
            sela: 0.07,
            kaca: undi(i, j) < 0.7 ? '#2b5470' : '#20303a',
            tirai: 0.12,
            kain: '#7f9aa8',
            maju: 0.05,
          });
          for (const v of [0.72, 2.85]) f.kotak(0, l, y + v, y + v + 0.16, 0.22, F.cat('#6f201b'));
        }
      } else if (belakang)
        for (let j = 0; j < 5; j++) {
          const y = j * TL;
          F.jendela(f, 0.6, l - 0.6, y + 1, y + 2.6, { bagi: Math.max(2, Math.round(l / 1.5)), kaca: '#263239' });
          if (j) f.kotak(0.4, l - 0.4, y + 0.72, y + 0.88, 0.2, F.cat('#6f201b'));
        }
      else if (pintu) {
        F.dindingkaca(f, 0.3, l - 0.3, 0.15, 4.2, {
          kolom: Math.round(l / 1.5),
          baris: 2,
          rangka: '#8d9294',
          kaca: '#171c1f',
        });
        f.kotak(0, l, 4.6, 5.1, 0.3, '#c5c8c9');
        for (const y of [9, 13]) F.jendela(f, 1, l - 1, y, y + 1.9, { bagi: Math.round(l / 1.5), kaca: '#263239' });
      }
      if (DASAR.includes(i)) f(0, l, 0.2, 3, '#1a1f22', { b: 'kaca', maju: 0.05 });
    }
    // tulang hijau tegak di menara sudut tenggara
    M[7].kotak(-0.1, M[7].L + 0.1, 0, H, 0.12, HIJAU);
  }
  // undakan marmer, kanopi abu runcing, dinding siripnya, tulisan, dan bak lonjong berlis hijau
  await K.jeda();
  {
    const q = [
        [-373.8, 460.8],
        [-361.6, 451.4],
        [-351.2, 443.4],
        [-357.6, 439.6],
        [-366.4, 444.2],
      ],
      P = D.geser(
        [
          [-374.2, 463],
          [-370.5, 454],
          [-366.2, 444.6],
          [-358.6, 440.2],
        ],
        0,
      );
    D.dinding(q, 5, 6, '#c2c5c6', { kaki: 1 });
    D.plat(q, 6, '#d3d4d2');
    D.plat(q, 5, '#9da1a3', { turun: true });
    for (const [i, f] of F.sisi(q).entries()) {
      f(0, f.L, 5.46, 5.5, '#8b8f91');
      if (i === 1) F.tulis(f, 1, f.L - 1, 5.18, 5.9, { teks: ['FAKULTAS ILMU TERAPAN'], warna: '#2f8f3a' });
    }
    for (const [x, z, r] of [
      [-357.4, 441.1, -0.7],
      [-372.4, 460.8, 1.1],
    ])
      D.kotak(x, z, 0.5, 1.7, 0, 5, r, '#b1b5b7', { atap: false });
    for (const [a, b, m] of [
      [P[1], P[2], 1.1],
      [P[2], P[3], 1.1],
    ]) {
      const f = F.depan(b, a),
        g = f.N[0] + f.N[2] > 0 ? f : F.depan(a, b);
      for (let k = 0; k < 2; k++)
        g.kotak(0.6, g.L - 0.6, 0, 0.3 - k * 0.15, (m / 2) * (k + 1), k ? '#8a7466' : '#9b8576');
    }
    const B = BAK();
    D.dinding(B, 0, 0.5, '#9b9d9c');
    D.bibir(B, 0.5, 0.68, 0.22, HIJAU);
  }
  await K.jeda();
  {
    const S = geserGaris(
      [
        [-364, 468.6],
        [-369.4, 473.9],
        [-380.5, 485.6],
        [-392, 497.7],
        [-398.5, 504.5],
      ],
      5.5,
    );
    lorongV(D, K, S);
    lorongV(
      D,
      K,
      [
        [-401.4, 496.6],
        [-411.6, 489.8],
        [-420.6, 482.4],
      ],
      { lebar: 2.4 },
    );
    if (!hp)
      for (let k = 0; k < 6; k++)
        F.ac(F.depan([-379.5 - k * 2.2, 475 + k * 2], [-380.5 - k * 2.2, 476 + k * 2]), 0.5, 0.1);
  }
  // atap FIT: badan tengah bertingkat, atap seng cokelat mengikuti lengkung, ruang hijau muda, rangka hijau di menara, AC dan tandon
  await K.jeda();
  {
    const p = [
      [-416, 432],
      [-384, 428],
      [-380, 452],
      [-396, 476],
      [-419, 466],
    ];
    D.gedung(p, H, H + 4, ABU, { atap: '#8c7565' });
    for (const f of F.sisi(p)) f.kotak(0, f.L, H + 3.6, H + 4.1, 0.5, '#8c7565');
    const g = [
      [-402, 482],
      [-388, 471],
      [-380, 456],
      [-372, 452],
      [-378, 468],
      [-389.5, 481],
      [-398, 487],
    ];
    D.dinding(g, H, H + 2.7, '#a7c9b6', { kaki: 1 });
    D.plat(g, H + 2.7, '#8c7565', { b: 'tembok' });
    for (const f of F.sisi(g))
      if (f.L > 8) {
        F.jajar(f, Math.round(f.L / 2.6), 1.3, H + 0.9, H + 2, { bagi: 2, kusen: '#dfe5e0' });
        f.kotak(0, f.L, H + 2.6, H + 2.85, 0.5, HIJAU);
      }
    D.gedung(
      [
        [-411, 484],
        [-405, 489.4],
        [-401, 485],
        [-407, 479.6],
      ],
      H,
      H + 3.4,
      '#b1b5b7',
      { atap: '#a4a7a5' },
    );
    for (let k = 0; k < 4; k++)
      D.balok([-414.5 + k * 1.2, H + 2.4, 481.5 - k * 1.2], [-409.5 + k * 1.2, H + 2.4, 486 - k * 1.2], 0.25, HIJAU);
    for (const [x, z] of [
      [-412, 481.4],
      [-410, 479.6],
      [-374, 446],
    ])
      D.tabung(x, z, 0.7, H, H + 1.7, '#c4572f', { n: 9 });
    D.kotak(-366, 432, 12, 9, H, H + 3, 0.7, '#a4a9ab');
    if (!hp)
      for (let k = 0; k < 9; k++)
        F.ac(D.muka([-396 + k * 1.3, 489.4 - k * 1.2], [-395 + k * 1.3, 488.4 - k * 1.2], H), 0.5, 0.05);
  }
  return F.pasang(await D.jadi());
}
