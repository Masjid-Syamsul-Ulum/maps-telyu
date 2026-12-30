// Gambar basemen TULT dari denah di tempat/basemen/denah.js. Cahayanya sudah dihitung alat/basemen.mjs (data/panggang/basemen.webp),
// permukaannya memakai foto bahan yang sama dengan tanah (tempat/basemen/bahan.js).
import {
  AX,
  AZ,
  keDenah,
  DALAM,
  ATAS,
  BAWAH,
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
  kutub,
  tepiDi,
  muka,
  lantai,
  plafon,
  TIANG,
  RT,
  BATAS,
  jari,
  dasar,
  LAMPU,
  tinggiLantai,
} from './denah.js';
import { RUPA, KUAT, diPeta, datar as diDatar } from './peta.js';
import { buatBahan, kenaCahaya, JENIS as J } from './bahan.js';
import { jejerkan } from './pembatas-air.js';
const FONT = '"Trebuchet MS","Segoe UI",Roboto,Arial,sans-serif';

export async function muatCahaya(T) {
  const r = await fetch(new URL('../../data/panggang/basemen.webp', import.meta.url)),
    im = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }),
    t = new T.Texture(im);
  t.flipY = false;
  t.colorSpace = T.NoColorSpace;
  t.generateMipmaps = false;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function basemen(T3, { aniso = 8, hp = false, tS = null, cahaya = null } = {}) {
  const warna = h => new T3.Color(h).toArray(),
    kali = (c, k) => c.map(v => v * k),
    g = new T3.Group();
  g.name = 'basemen';
  const PUTIHPETA = diPeta(RUPA.putih, 0.5, 0.5);
  // cahaya untuk benda kecil yang tidak punya tempat di peta cahaya: lampu terdekat tanpa bayangan, satuannya sama dengan petanya
  const terang = (p, y, q, n) => {
    let e = n[1] < -0.5 ? 0.1 : 0.15;
    const diR = q > 21 && p > 1.5 && p < 13;
    for (const l of LAMPU) {
      if (l.ramp ? !diR && q < 17 : diR && q > 26) continue;
      const a = l.p - p,
        b = l.y - 0.04 - y,
        c = l.q - q,
        d2 = a * a + b * b + c * c + 0.35;
      if (d2 > 170) continue;
      const d = Math.sqrt(d2),
        k = (a * n[0] + b * n[1] + c * n[2]) / d,
        f = b < 0 ? Math.max(0, 0.42 * (1 + (b / d) * 2.2)) : 1;
      if (k > 0) e += (KUAT * k * f * 0.85) / d2;
    }
    if (diR) e += 0.9 * Math.exp((q - 33.5) / 3.4);
    return Math.min(e, 2.4);
  };
  const D = { p: [], u: [], c: [], b: [], i: [] },
    L = { p: [], n: [], u: [], c: [], b: [], i: [] };
  // bidang segi empat a b c d (setempat [p, y, q]), dipecah nu x nv. D = di dalam, terangnya dari peta cahaya; L = kena matahari dan bayangan map
  //   jenis permukaannya (tempat/basemen/bahan.js)   peta: 'lantai', 'plafon', { rupa, u: [awal, akhir], v: [bawah, atas]
  //     }, atau kosong = terang() per titik   uv: [awal, akhir] meter sepanjang bidang yang
  //     melengkung
  const bidang = (
    B,
    [a, b, c, d],
    w,
    { nu = 1, nv = 1, n = null, gelap = null, jenis = J.TEMBOK, peta = null, uv = null, tinggi = null } = {},
  ) => {
    const V = (u, v) => [0, 1, 2].map(e => (a[e] * (1 - u) + b[e] * u) * (1 - v) + (d[e] * (1 - u) + c[e] * u) * v),
      s = [0, 1, 2].map(e => c[e] - a[e]),
      t = [0, 1, 2].map(e => d[e] - b[e]);
    let N = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
    const l = Math.hypot(...N) || 1;
    N = N.map(v => v / l);
    const balik = n && N[0] * n[0] + N[1] * n[1] + N[2] * n[2] < 0;
    if (balik) N = N.map(v => -v);
    const o = B.p.length / 3,
      NN = [N[0] * AX[0] + N[2] * AZ[0], N[1], N[0] * AX[1] + N[2] * AZ[1]],
      rebah = Math.abs(N[1]) > 0.5;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu,
          fv = j / nv,
          [p, y, q] = V(fu, fv),
          [x, z] = keDenah(p, q);
        B.p.push(x, y, z);
        if (B.n) B.n.push(...NN);
        B.u.push(
          uv ? uv[0] + (uv[1] - uv[0]) * fu : rebah ? p : Math.abs(N[0]) > 0.5 ? q : p,
          tinggi ? tinggi[0] + (tinggi[1] - tinggi[0]) * fv : rebah ? q : y - dasar(p, q),
        );
        const P =
          B === L
            ? PUTIHPETA
            : peta === 'lantai'
              ? diDatar(p, q, 0)
              : peta === 'plafon'
                ? diDatar(p, q, 1)
                : peta
                  ? diPeta(
                      peta.rupa,
                      peta.u[0] + (peta.u[1] - peta.u[0]) * fu,
                      peta.v[0] + (peta.v[1] - peta.v[0]) * fv,
                    )
                  : PUTIHPETA;
        B.b.push(P[0], P[1], jenis);
        let k = B === D && !peta ? terang(p, y, q, N) : 1;
        if (gelap) k *= gelap(p, y, q);
        const e = typeof w === 'function' ? w(p, y, q) : w;
        B.c.push(e[0] * k, e[1] * k, e[2] * k);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const A = o + j * (nu + 1) + i,
          C = A + nu + 1;
        if (balik) B.i.push(A, C, A + 1, A + 1, C, C + 1);
        else B.i.push(A, A + 1, C, A + 1, C + 1, C);
      }
  };
  // balok kecil di dalam: pusat [p, y, q], arah memanjang a (sudut lingkaran), ukuran sepanjang, tinggi, dalam
  const kotak = (p, y, q, a, [l, t, d], w, o = {}) => {
    const s = Math.sin(a),
      c = Math.cos(a),
      P = (u, v, m) => [p + (c * u * l) / 2 + (s * m * d) / 2, y + (v * t) / 2, q - (s * u * l) / 2 + (c * m * d) / 2];
    for (const [A, n] of [
      [
        [
          [-1, -1, 1],
          [1, -1, 1],
          [1, 1, 1],
          [-1, 1, 1],
        ],
        [s, 0, c],
      ],
      [
        [
          [-1, -1, -1],
          [1, -1, -1],
          [1, 1, -1],
          [-1, 1, -1],
        ],
        [-s, 0, -c],
      ],
      [
        [
          [1, -1, -1],
          [1, -1, 1],
          [1, 1, 1],
          [1, 1, -1],
        ],
        [c, 0, -s],
      ],
      [
        [
          [-1, -1, -1],
          [-1, -1, 1],
          [-1, 1, 1],
          [-1, 1, -1],
        ],
        [-c, 0, s],
      ],
      [
        [
          [-1, 1, -1],
          [1, 1, -1],
          [1, 1, 1],
          [-1, 1, 1],
        ],
        [0, 1, 0],
      ],
      [
        [
          [-1, -1, -1],
          [1, -1, -1],
          [1, -1, 1],
          [-1, -1, 1],
        ],
        [0, -1, 0],
      ],
    ])
      if (!(o.tanpa || '').includes(n[1] > 0.5 ? 'a' : n[1] < -0.5 ? 'b' : '-'))
        bidang(
          D,
          A.map(v => P(...v)),
          w,
          { jenis: J.HALUS, ...o, n },
        );
  };
  const BETON = warna('#8d8a83'),
    LANTAI = warna('#85837d'),
    DINDING = warna('#c4c1b7'),
    BAWAHNYA = warna('#4a4d4e'),
    LIS = warna('#5a262b'),
    KUNING = warna('#a07f34'),
    HITAM = warna('#232322'),
    GARIS = warna('#cbc9c0'),
    RANGKA = warna('#303234'),
    BAJA = warna('#8f9497'),
    KRIM = warna('#aaa496'),
    PIPA = warna('#5f2822'),
    SENG = warna('#8b9093'),
    CAT = warna('#b9b6ac');
  // gelap menuju mulut, untuk bagian yang masih kena cahaya langit
  const masuk = (p, y, q) => {
    const m = muka(p);
    return q > m + 2.2 ? 1 : 0.3 + 0.7 * Math.max(0, Math.min(1, (q - m + 3) / 5.2)) ** 1.3;
  };

  // ---------- ramp: dua lajur, dari jalan lingkar sampai tembok ruang melingkar
  const SELA = 33.5,
    Q = [ATAS, SELA];
  for (let q = Math.floor(ATAS); q > 20; q -= 1) Q.push(q);
  Q.sort((a, b) => b - a); // di SELA bahan luar berganti bahan dalam
  const baris = (dari, ...tambah) =>
    [...Q.filter(q => q > dari + 0.05), ...tambah, dari]
      .sort((a, b) => b - a)
      .filter((q, i, A) => !i || A[i - 1] - q > 1e-6);
  for (const [a, b] of [MASUK, KELUAR])
    for (let k = 0; k < 4; k++) {
      const c = a + ((b - a) * k) / 4,
        e = a + ((b - a) * (k + 1)) / 4,
        akhir = Math.min(BAWAH - 0.2, tepiDi(c) - 0.1, tepiDi(e) - 0.1),
        R = baris(akhir);
      for (let i = 0; i < R.length - 1; i++) {
        const [u, v] = [R[i], R[i + 1]],
          luar = v >= SELA,
          y = q => lantai(q, c) + (q < BAWAH + 1 ? 0.004 : 0),
          y2 = q => lantai(q, e) + (q < BAWAH + 1 ? 0.004 : 0);
        bidang(
          luar ? L : D,
          [
            [c, y(u), u],
            [e, y2(u), u],
            [e, y2(v), v],
            [c, y(v), v],
          ],
          LANTAI,
          { n: [0, 1, 0], jenis: J.LANTAI, peta: 'lantai', gelap: luar ? masuk : null },
        );
      }
    }
  // tembok ramp: di luar setinggi lutut, di dalam sampai plafon. Bagian bawahnya dicat gelap, ada lis merah
  const lapisan = (h0, h1, f) => {
      const T = [h0, 0.92, 0.925, 1.035, 1.04, h1].filter((v, i, A) => v >= h0 && v <= h1 && A.indexOf(v) === i);
      for (let i = 0; i < T.length - 1; i++) f(T[i], T[i + 1]);
    },
    cat = h1 => (h1 <= 0.921 ? BAWAHNYA : h1 <= 1.036 ? LIS : DINDING);
  for (const [no, [p, n]] of [
    [MASUK[0], 1],
    [MASUK[1], -1],
    [KELUAR[0], 1],
    [KELUAR[1], -1],
  ].entries()) {
    const m = muka(p) - 0.35,
      R = baris(p === MASUK[1] || p === KELUAR[0] ? HIDUNG : tepiDi(p), m),
      rupa = RUPA.ramp[no],
      fu = q => (q - rupa.q0) / (rupa.q1 - rupa.q0);
    for (let i = 0; i < R.length - 1; i++) {
      const [u, v] = [R[i], R[i + 1]];
      if (v >= m - 1e-6) {
        bidang(
          L,
          [
            [p, lantai(u), u],
            [p, lantai(v), v],
            [p, 0.45, v],
            [p, 0.45, u],
          ],
          BETON,
          { n: [n, 0, 0], gelap: masuk },
        );
        continue;
      }
      const B = v >= SELA ? L : D,
        H0 = plafon(u) - lantai(u),
        H1 = plafon(v) - lantai(v),
        H = Math.max(H0, H1),
        P = h => [
          [p, lantai(u) + (h >= H ? H0 : Math.min(h, H0)), u],
          [p, lantai(v) + (h >= H ? H1 : Math.min(h, H1)), v],
        ];
      lapisan(0, H, (h0, h1) => {
        const [a, b] = P(h0),
          [d, c] = P(h1);
        bidang(B, [a, b, c, d], cat(h1), {
          n: [n, 0, 0],
          nv: h1 > 1.1 ? 2 : 1,
          gelap: B === L ? masuk : null,
          tinggi: [h0, h1],
          peta: { rupa, u: [fu(u), fu(v)], v: [h0 / H, h1 / H] },
        });
      });
    }
  }
  // ujung tembok tengah di dalam, dan sudut tembok luar di lingkaran
  for (let k = 0; k < 9; k++)
    bidang(
      D,
      [
        [MASUK[1], -DALAM + k * 0.3, HIDUNG],
        [KELUAR[0], -DALAM + k * 0.3, HIDUNG],
        [KELUAR[0], -DALAM + (k + 1) * 0.3, HIDUNG],
        [MASUK[1], -DALAM + (k + 1) * 0.3, HIDUNG],
      ],
      k > 3 ? CAT : k % 2 ? HITAM : KUNING,
      { n: [0, 0, -1], jenis: J.TIANG, peta: { rupa: RUPA.hidung, u: [0, 1], v: [k / 9, (k + 1) / 9] } },
    );
  for (const [e, [a, b]] of [
    [LUAR[0], MASUK[0]],
    [KELUAR[1], LUAR[1]],
  ].entries())
    lapisan(0, DALAM + PLAFON, (h0, h1) =>
      bidang(
        D,
        [
          [a, h0 - DALAM, tepiDi(a)],
          [b, h0 - DALAM, tepiDi(b)],
          [b, h1 - DALAM, tepiDi(b)],
          [a, h1 - DALAM, tepiDi(a)],
        ],
        cat(h1),
        { n: [0, 0, -1], peta: { rupa: e ? RUPA.luar0 : RUPA.luar1, u: e ? [0, 0] : [1, 1], v: [h0 / 2.7, h1 / 2.7] } },
      ),
    );
  // bibir tembok luar, muka luarnya, dan hidung loreng di ujungnya
  for (const [a, b] of [
    [LUAR[0], MASUK[0]],
    [MASUK[1], KELUAR[0]],
    [KELUAR[1], LUAR[1]],
  ]) {
    const m = Math.min(muka(a), muka(b)) - 0.4;
    for (let q = ATAS, i = 0; q > m; q -= 0.5, i++) {
      const v = Math.max(m, q - 0.5);
      bidang(
        L,
        [
          [a, 0.45, q],
          [b, 0.45, q],
          [b, 0.45, v],
          [a, 0.45, v],
        ],
        i % 2 ? HITAM : KUNING,
        { n: [0, 1, 0], jenis: J.TIANG, gelap: (p, y, r) => masuk(p, y, r) * 1.2 },
      );
    }
    bidang(
      L,
      [
        [a, -0.1, ATAS],
        [b, -0.1, ATAS],
        [b, 0.45, ATAS],
        [a, 0.45, ATAS],
      ],
      KUNING,
      { n: [0, 0, 1], jenis: J.TIANG },
    );
  }
  for (const [p, n] of [
    [LUAR[0], -1],
    [LUAR[1], 1],
  ])
    for (let q = ATAS; q > muka(p) - 0.4; q -= 1) {
      const v = Math.max(muka(p) - 0.4, q - 1);
      bidang(
        L,
        [
          [p, -0.1, q],
          [p, -0.1, v],
          [p, 0.45, v],
          [p, 0.45, q],
        ],
        BETON,
        { n: [n, 0, 0], gelap: masuk },
      );
    }
  // ambang di atas mulut: panel putih mengikuti lengkung menara, dan sisi bukaan di kiri kanannya
  const TITIK = [LUAR[0], 3.7, 5.3, MASUK[1], KELUAR[0], 9, 10.6, LUAR[1]];
  for (let i = 0; i < TITIK.length - 1; i++) {
    const [a, b] = [TITIK[i], TITIK[i + 1]],
      u = muka(a) - 0.35,
      v = muka(b) - 0.35,
      S = [
        [2.4, 2.62, RANGKA],
        [2.62, 4.45, DINDING],
        [4.45, 4.75, kali(DINDING, 0.6)],
      ];
    for (const [y0, y1, w] of S)
      bidang(
        L,
        [
          [a, y0, u],
          [b, y0, v],
          [b, y1, v],
          [a, y1, u],
        ],
        w,
        { n: [0, 0, 1], jenis: J.HALUS, gelap: () => 0.62 },
      );
    bidang(
      L,
      [
        [a, 2.4, u],
        [b, 2.4, v],
        [b, 2.4, 32],
        [a, 2.4, 32],
      ],
      DINDING,
      { n: [0, -1, 0], nv: 3, jenis: J.BETON, gelap: (p, y, q) => 0.28 + 0.3 * Math.max(0, (q - 32) / 4) },
    );
  }
  for (const [p, n] of [
    [LUAR[0], -1],
    [LUAR[1], 1],
  ])
    bidang(
      L,
      [
        [p, 0, muka(p) - 0.35],
        [p, 0, muka(p) - 2.7],
        [p, 4.75, muka(p) - 2.7],
        [p, 4.75, muka(p) - 0.35],
      ],
      DINDING,
      { n: [n, 0, 0], nv: 3, gelap: () => 0.5 },
    );
  for (const [a, b] of [
    [LUAR[0], MASUK[0]],
    [MASUK[1], KELUAR[0]],
    [KELUAR[1], LUAR[1]],
  ])
    for (let k = 0; k < 6; k++)
      bidang(
        L,
        [
          [a, 0.45 + k * 0.325, muka(a) - 0.35],
          [b, 0.45 + k * 0.325, muka(b) - 0.35],
          [b, 0.775 + k * 0.325, muka(b) - 0.35],
          [a, 0.775 + k * 0.325, muka(a) - 0.35],
        ],
        k % 2 ? HITAM : KUNING,
        { n: [0, 0, 1], jenis: J.TIANG, gelap: () => 0.7 },
      );
  // plafon miring di atas ramp
  for (const [a, b] of [MASUK, KELUAR]) {
    const R = [32, 30, 28, 26, 24.5, Math.min(tepiDi(a), tepiDi(b)) - 0.1];
    for (let i = 0; i < R.length - 1; i++)
      bidang(
        D,
        [
          [a, plafon(R[i]), R[i]],
          [b, plafon(R[i]), R[i]],
          [b, plafon(R[i + 1]) + 0.002, R[i + 1]],
          [a, plafon(R[i + 1]) + 0.002, R[i + 1]],
        ],
        BETON,
        { n: [0, -1, 0], jenis: J.BETON, peta: 'plafon' },
      );
  }

  // ---------- ruang melingkar: lantai, plafon, tembok luar, dan inti lift di tengah
  const N = hp ? 64 : 96,
    cincin = (r0, r1, y, w, n, o = {}) => {
      const m = o.m || N;
      for (let i = 0; i < m; i++) {
        const a = (o.a0 || 0) + (((o.a1 ?? PI2) - (o.a0 || 0)) * i) / m,
          b = (o.a0 || 0) + (((o.a1 ?? PI2) - (o.a0 || 0)) * (i + 1)) / m,
          P = (r, s) => {
            const [p, q] = kutub(r, s);
            return [p, y, q];
          };
        bidang(D, [P(r0, a), P(r0, b), P(r1, b), P(r1, a)], w, { ...o, n: [0, n, 0] });
      }
    };
  cincin(INTI, INTI + 1.2, -DALAM, KRIM, 1, { jenis: J.LANTAI, peta: 'lantai' });
  cincin(INTI + 1.2, TEPI + 0.05, -DALAM, LANTAI, 1, { jenis: J.LANTAI, peta: 'lantai' });
  cincin(INTI, TEPI + 0.05, PLAFON, BETON, -1, { jenis: J.BETON, peta: 'plafon' });
  const lengkung = (rupa, m) => {
    const { a0, a1, r, arah } = rupa;
    for (let i = 0; i < m; i++) {
      const u = i / m,
        v = (i + 1) / m,
        a = a0 + (a1 - a0) * u,
        b = a0 + (a1 - a0) * v,
        [p, q] = kutub(r, a),
        [s, t] = kutub(r, b),
        c = (a + b) / 2;
      lapisan(0, DALAM + PLAFON, (h0, h1) =>
        bidang(
          D,
          [
            [p, h0 - DALAM, q],
            [s, h0 - DALAM, t],
            [s, h1 - DALAM, t],
            [p, h1 - DALAM, q],
          ],
          cat(h1),
          {
            n: [Math.sin(c) * arah, 0, Math.cos(c) * arah],
            uv: [a * r, b * r],
            tinggi: [h0, h1],
            peta: { rupa, u: [u, v], v: [h0 / 2.7, h1 / 2.7] },
          },
        ),
      );
    }
  };
  lengkung(RUPA.luar0, N / 2);
  lengkung(RUPA.luar1, N / 2);
  lengkung(RUPA.inti, N / 2);
  // tiang bundar loreng dan balok jari-jari di atasnya
  TIANG.forEach(([p, q], no) => {
    const S = hp ? 12 : 16,
      tabung = (y0, y1, w) => {
        for (let i = 0; i < S; i++) {
          const a = (i * PI2) / S,
            b = ((i + 1) * PI2) / S,
            c = (a + b) / 2,
            P = (t, y) => [p + RT * Math.sin(t), y, q + RT * Math.cos(t)];
          bidang(D, [P(a, y0), P(b, y0), P(b, y1), P(a, y1)], w, {
            n: [Math.sin(c), 0, Math.cos(c)],
            jenis: J.TIANG,
            uv: [a * RT + no * 3.1, b * RT + no * 3.1],
            peta: { rupa: RUPA.tiang[no], u: [i / S, (i + 1) / S], v: [(y0 + DALAM) / 2.7, (y1 + DALAM) / 2.7] },
          });
        }
      };
    tabung(-DALAM + 1.15, PLAFON, CAT);
    for (let k = 0; k < 5; k++) tabung(-DALAM + k * 0.23, -DALAM + (k + 1) * 0.23, k % 2 ? HITAM : KUNING);
  });
  for (let i = 0; i < BAGI; i++) {
    const a = ((i + 0.5) * PI2) / BAGI,
      c = Math.cos(a),
      s = Math.sin(a),
      y0 = PLAFON - 0.3,
      P = (r, w, y) => {
        const [p, q] = kutub(r, a);
        return [p + c * w, y, q - s * w];
      };
    for (const e of [-1, 1])
      bidang(
        D,
        [P(INTI, 0.18 * e, y0), P(TEPI, 0.18 * e, y0), P(TEPI, 0.18 * e, PLAFON), P(INTI, 0.18 * e, PLAFON)],
        BETON,
        {
          nu: 4,
          n: [c * e, 0, -s * e],
          jenis: J.BETON,
          uv: [INTI + i * 7.3, TEPI + i * 7.3],
          tinggi: [0, 0.3],
          peta: { rupa: RUPA.balok[i * 2 + (e > 0 ? 1 : 0)], u: [0, 1], v: [0, 1] },
        },
      );
    bidang(D, [P(INTI, -0.18, y0), P(TEPI, -0.18, y0), P(TEPI, 0.18, y0), P(INTI, 0.18, y0)], BETON, {
      nu: 4,
      n: [0, -1, 0],
      jenis: J.BETON,
      peta: 'plafon',
    });
  }

  // ---------- yang menggantung di plafon: pipa pemadam dan cabangnya, saluran udara, rak kabel, dan pipa listrik lampu
  const M = hp ? 40 : 64,
    gelang = (r0, r1, y0, y1, w, jenis, atas = false) => {
      for (let i = 0; i < M; i++) {
        const a = (i * PI2) / M,
          b = ((i + 1) * PI2) / M,
          P = (r, t, y) => {
            const [p, q] = kutub(r, t);
            return [p, y, q];
          },
          c = (a + b) / 2,
          n = [Math.sin(c), 0, Math.cos(c)],
          o = { jenis, uv: [a * r1, b * r1] };
        bidang(D, [P(r0, a, y0), P(r0, b, y0), P(r1, b, y0), P(r1, a, y0)], w, { ...o, n: [0, -1, 0] });
        bidang(D, [P(r0, a, y0), P(r0, b, y0), P(r0, b, y1), P(r0, a, y1)], w, { ...o, n: n.map(v => -v) });
        bidang(D, [P(r1, a, y0), P(r1, b, y0), P(r1, b, y1), P(r1, a, y1)], w, { ...o, n });
        if (atas) bidang(D, [P(r0, a, y1), P(r0, b, y1), P(r1, b, y1), P(r1, a, y1)], w, { ...o, n: [0, 1, 0] });
      }
    };
  // pipa melingkar bersegi enam: r jari-jari lingkarannya, t jari-jari pipanya
  const pipa = (r, y, t, w) => {
    for (let i = 0; i < M; i++) {
      const a = (i * PI2) / M,
        b = ((i + 1) * PI2) / M,
        c = (a + b) / 2;
      for (let k = 0; k < 6; k++) {
        const e = (k * Math.PI) / 3,
          f = e + Math.PI / 3,
          m = (e + f) / 2,
          P = (s, h) => {
            const [p, q] = kutub(r + t * Math.cos(h), s);
            return [p, y + t * Math.sin(h), q];
          };
        bidang(D, [P(a, e), P(b, e), P(b, f), P(a, f)], w, {
          jenis: J.HALUS,
          uv: [a * r, b * r],
          n: [Math.sin(c) * Math.cos(m), Math.sin(m), Math.cos(c) * Math.cos(m)],
        });
      }
    }
  };
  pipa(24.65, PLAFON - 0.2, 0.055, PIPA);
  pipa(JALUR[1] - 2.9, PLAFON - 0.03, 0.014, SENG);
  gelang(13.1, 14, PLAFON - 0.36, PLAFON - 0.05, SENG, J.SENG);
  gelang(15.25, 15.6, PLAFON - 0.21, PLAFON - 0.13, kali(SENG, 0.7), J.SENG);
  for (let i = 0; i < BAGI; i++) {
    const a = ((i + 0.22) * PI2) / BAGI,
      [p, q] = kutub(20.3, a),
      y = PLAFON - 0.1;
    kotak(p, y, q, a + Math.PI / 2, [14.2, 0.036, 0.036], PIPA, { nu: 6, tanpa: 'a' });
    for (const r of [14.6, 18.2, 22, 26.6]) {
      const [s, t] = kutub(r, a);
      kotak(s, y - 0.07, t, a, [0.016, 0.12, 0.016], BAJA, { tanpa: 'ab' });
      kotak(s, y - 0.135, t, a, [0.05, 0.012, 0.05], BAJA);
    }
    for (const r of [13.55, 24.65])
      for (const e of r > 20 ? [0] : [-0.42, 0.42]) {
        const [s, t] = kutub(r + e, a + 0.06);
        kotak(s, PLAFON - 0.09, t, a, [0.012, 0.18, 0.012], BAJA, { tanpa: 'ab' });
      }
  }

  // ---------- inti: empat lobi lift menghadap empat arah. Dua pintu baja, kusen gelap, dan cahaya hangat di atasnya
  const diInti = (a, u0, u1, y0, y1, w, maju, o = {}) => {
    const s = Math.sin(a),
      c = Math.cos(a),
      r = INTI * Math.cos(PI2 / N) + maju,
      P = (u, y) => [r * s + u * c, y, PUSAT + r * c - u * s];
    bidang(D, [P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1)], w, { jenis: J.HALUS, n: [s, 0, c], ...o });
  };
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      y = -DALAM,
      s = Math.sin(a),
      c = Math.cos(a),
      r = INTI * Math.cos(PI2 / N);
    diInti(a, -2.5, 2.5, y, y + 2.55, RANGKA, 0.1, { nu: 4, nv: 2 });
    for (const e of [-1, 1]) {
      diInti(a, e * 1.2 - 0.95, e * 1.2 + 0.95, y, y + 2.15, KRIM, 0.13, { nv: 2 });
      for (const f of [-1, 1])
        diInti(a, e * 1.2 + (f < 0 ? -0.72 : 0.01), e * 1.2 + (f < 0 ? -0.01 : 0.72), y + 0.02, y + 2.05, BAJA, 0.16, {
          nv: 4,
          nu: 2,
        });
      diInti(a, e * 1.2 - 0.16, e * 1.2 + 0.16, y + 2.2, y + 2.32, [0.9, 0.28, 0.1], 0.13);
    }
    diInti(a, -0.05, 0.05, y + 1.02, y + 1.24, BAJA, 0.15);
    for (const e of [-1, 1]) {
      const P = (m, y1) => [(r + m) * s + 2.5 * e * c, y1, PUSAT + (r + m) * c - 2.5 * e * s];
      bidang(D, [P(-0.3, y), P(0.1, y), P(0.1, y + 2.55), P(-0.3, y + 2.55)], RANGKA, {
        jenis: J.HALUS,
        n: [c * e, 0, -s * e],
      });
    }
  }
  // kotak hidran dan tabung pemadam di tembok luar, ganjalan roda di petak parkir, saluran air di kaki ramp
  const HIDRAN = [1.77, 3.34, 4.91];
  for (const a of HIDRAN) {
    const [p, q] = kutub(TEPI - 0.12, a);
    kotak(p, -DALAM + 0.95, q, a, [0.75, 1.1, 0.2], PIPA, { nv: 3 });
    const [s, t] = kutub(TEPI - 0.225, a);
    kotak(s, -DALAM + 0.95, t, a, [0.66, 1, 0.012], kali(PIPA, 1.25), { nv: 3 });
    const [m, n] = kutub(TEPI - 0.14, a + 0.026);
    for (let i = 0; i < 6; i++) {
      const e = (i * PI2) / 6,
        f = e + PI2 / 6,
        P = (h, y) => [m + 0.075 * Math.sin(h), y, n + 0.075 * Math.cos(h)];
      bidang(D, [P(e, -DALAM + 0.45), P(f, -DALAM + 0.45), P(f, -DALAM + 0.98), P(e, -DALAM + 0.98)], PIPA, {
        jenis: J.HALUS,
        n: [Math.sin((e + f) / 2), 0, Math.cos((e + f) / 2)],
      });
    }
    kotak(m, -DALAM + 1.02, n, a, [0.05, 0.09, 0.05], HITAM);
  }
  const y = -DALAM + 0.012,
    busur = (r, a0, a1) =>
      cincin(r - 0.05, r + 0.05, y, GARIS, 1, {
        a0,
        a1,
        m: Math.ceil((a1 - a0) / 0.07),
        jenis: J.GARIS,
        peta: 'lantai',
      }),
    A0 = Math.asin(13.4 / JALUR[1]),
    A1 = PI2 - Math.asin(-1.2 / -JALUR[1]) - 0.02;
  for (let i = 0; i < BAGI * 3; i++) {
    const a = ((i + 1) * PI2) / BAGI / 3;
    if (a > A0 + 0.05 && a < A1 - 0.05) {
      const [p, q] = kutub(TEPI - 0.72, a);
      for (let k = -2; k <= 2; k++)
        kotak(
          p + Math.cos(a) * k * 0.34,
          -DALAM + 0.055,
          q - Math.sin(a) * k * 0.34,
          a,
          [0.34, 0.11, 0.15],
          k % 2 ? KUNING : HITAM,
          { tanpa: 'b' },
        );
    }
  }
  for (const [a, b] of [MASUK, KELUAR]) {
    const q = 22.05,
      f = -DALAM + 0.006;
    bidang(
      D,
      [
        [a + 0.1, f, q - 0.15],
        [b - 0.1, f, q - 0.15],
        [b - 0.1, f, q + 0.15],
        [a + 0.1, f, q + 0.15],
      ],
      [0.012, 0.012, 0.013],
      { n: [0, 1, 0], jenis: J.HALUS },
    );
    for (let p = a + 0.12; p < b - 0.12; p += 0.055)
      bidang(
        D,
        [
          [p, f + 0.006, q - 0.14],
          [p + 0.026, f + 0.006, q - 0.14],
          [p + 0.026, f + 0.006, q + 0.14],
          [p, f + 0.006, q + 0.14],
        ],
        kali(SENG, 0.55),
        { n: [0, 1, 0], jenis: J.HALUS },
      );
    for (const e of [-0.165, 0.165])
      bidang(
        D,
        [
          [a + 0.08, f + 0.007, q + e - 0.02],
          [b - 0.08, f + 0.007, q + e - 0.02],
          [b - 0.08, f + 0.007, q + e + 0.02],
          [a + 0.08, f + 0.007, q + e + 0.02],
        ],
        kali(SENG, 0.6),
        { n: [0, 1, 0], jenis: J.HALUS, nu: 4 },
      );
  }
  // garis petak, garis tepi jalur, dan panah. Lalu lintasnya searah: masuk belok kiri, memutar searah jarum jam, keluar belok kiri
  busur(JALUR[0], 0.0, PI2);
  busur(JALUR[1], A0, A1);
  const garis = (a, r0, r1) => {
    const [p, q] = kutub(r0, a),
      [s, t] = kutub(r1, a),
      c = Math.cos(a) * 0.05,
      d = -Math.sin(a) * 0.05;
    bidang(
      D,
      [
        [p - c, y, q - d],
        [s - c, y, t - d],
        [s + c, y, t + d],
        [p + c, y, q + d],
      ],
      GARIS,
      { n: [0, 1, 0], jenis: J.GARIS, peta: 'lantai' },
    );
  };
  for (let i = 0; i < BAGI * 3; i++) {
    const a = ((i + 0.5 * 3) * PI2) / BAGI / 3;
    if (a > A0 && a < A1) garis(a, JALUR[1], TEPI);
  }
  for (let i = 0; i < BAGI * 2; i++) garis(((i + 1) * PI2) / BAGI / 2, INTI + 1.2, JALUR[0]);
  const panah = (p, q, dp, dq, yy = null) => {
    const f = (s, t) => {
        const P = p + dp * s - dq * t,
          R = q + dq * s + dp * t;
        return [P, (yy === null ? -DALAM : lantai(R, P)) + 0.016, R];
      },
      B = yy === null ? D : L,
      o = { n: [0, 1, 0], jenis: J.GARIS, peta: 'lantai' };
    bidang(B, [f(-1.5, -0.09), f(0.2, -0.09), f(0.2, 0.09), f(-1.5, 0.09)], GARIS, o);
    bidang(B, [f(0.2, -0.42), f(1.3, 0), f(1.3, 0), f(0.2, 0.42)], GARIS, o);
  };
  for (const a of [-0.55, -1.35, -2.2, -3.1, -4, -4.9])
    panah(...kutub((JALUR[0] + JALUR[1]) / 2, a), -Math.cos(a), Math.sin(a));
  panah(4.6, 38, 0, -1, 1);
  panah(9.8, 38, 0, 1, 1);

  // kulit luar gelap di belakang tembok, di bawah lantai, dan di atas plafon: sambungan antar bidang tidak menembuskan langit
  {
    const K = kali(BETON, 0.1),
      sisi = (u, n) => bidang(D, u, K, { n, peta: { rupa: RUPA.putih, u: [0.5, 0.5], v: [0.5, 0.5] } }),
      a0 = Math.asin((LUAR[1] - 0.1) / TEPI),
      a1 = PI2 + Math.asin((LUAR[0] + 0.1) / TEPI),
      c = -DALAM - 0.12,
      d = PLAFON + 0.12;
    for (let i = 0; i < 48; i++) {
      const a = a0 + ((a1 - a0) * i) / 48,
        b = a0 + ((a1 - a0) * (i + 1)) / 48,
        [p, q] = kutub(TEPI + 0.15, a),
        [s, t] = kutub(TEPI + 0.15, b),
        m = (a + b) / 2;
      sisi(
        [
          [p, c, q],
          [s, c, t],
          [s, d, t],
          [p, d, q],
        ],
        [Math.sin(m), 0, Math.cos(m)],
      );
    }
    for (const [y, n] of [
      [c, -1],
      [d, 1],
    ])
      for (let i = 0; i < 48; i++) {
        const [p, q] = kutub(TEPI + 0.15, (i * PI2) / 48),
          [s, t] = kutub(TEPI + 0.15, ((i + 1) * PI2) / 48);
        sisi(
          [
            [0, y, PUSAT],
            [p, y, q],
            [s, y, t],
            [0, y, PUSAT],
          ],
          [0, n, 0],
        );
      }
    const R = [33, 30, 28, 26, 24, 22];
    for (let i = 0; i < R.length - 1; i++) {
      const [u, v] = [R[i], R[i + 1]],
        [y0, y1, z0, z1] = [lantai(u) - 0.14, lantai(v) - 0.14, plafon(u) + 0.12, plafon(v) + 0.12];
      for (const [x, n, habis] of [
        [LUAR[0] + 0.1, -1, tepiDi(LUAR[0]) + 0.1],
        [LUAR[1] - 0.1, 1, 22],
        [7.2, 1, 22],
      ]) {
        const w = Math.max(v, habis),
          f = (u - w) / (u - v);
        if (w < u)
          sisi(
            [
              [x, y0, u],
              [x, y0 + (y1 - y0) * f, w],
              [x, z0 + (z1 - z0) * f, w],
              [x, z0, u],
            ],
            [n, 0, 0],
          );
      }
      sisi(
        [
          [LUAR[0], y0, u],
          [LUAR[1], y0, u],
          [LUAR[1], y1, v],
          [LUAR[0], y1, v],
        ],
        [0, -1, 0],
      );
      sisi(
        [
          [LUAR[0], z0, u],
          [LUAR[1], z0, u],
          [LUAR[1], z1, v],
          [LUAR[0], z1, v],
        ],
        [0, 1, 0],
      );
    }
  }

  // ---------- mesh
  const bahan = buatBahan(T3, { tS, cahaya }),
    mesh = (B, m, nama) => {
      const q = new T3.BufferGeometry();
      q.setAttribute('position', new T3.Float32BufferAttribute(B.p, 3));
      if (B.n) q.setAttribute('normal', new T3.Float32BufferAttribute(B.n, 3));
      if (B.b) {
        q.setAttribute('aU', new T3.Float32BufferAttribute(B.u, 2));
        q.setAttribute('aB', new T3.Float32BufferAttribute(B.b, 3));
      } else q.setAttribute('uv', new T3.Float32BufferAttribute(B.u, 2));
      q.setAttribute('color', new T3.Float32BufferAttribute(B.c, 3));
      q.setIndex(B.i);
      const o = new T3.Mesh(q, m);
      o.name = nama;
      g.add(o);
      return o;
    };
  const luar = mesh(L, bahan.luar, 'basemenluar');
  luar.receiveShadow = true;
  mesh(D, bahan.dalam, 'basemendalam');
  {
    // lampu TL: rumah lampu yang ikut terang, dan tabungnya yang jauh lebih terang dari sekitarnya
    const B = { p: [], u: [], c: [], i: [] };
    for (const l of LAMPU) {
      const [c, s] = l.d,
        e = l.ramp ? (plafon(l.q + 0.75) - plafon(l.q - 0.75)) / 2 : 0;
      for (const [lu, lv, h0, h1, w] of [
        [0.75, 0.075, 0.03, 0.1, [0.78, 0.78, 0.75]],
        [0.71, 0.019, -0.012, 0.03, [7, 6.9, 6.5]],
      ]) {
        const o = B.p.length / 3;
        for (const h of [h0, h1])
          for (const [u, v] of [
            [-lu, -lv],
            [lu, -lv],
            [lu, lv],
            [-lu, lv],
          ]) {
            const [x, z] = keDenah(l.p + c * u - s * v, l.q + s * u + c * v);
            B.p.push(x, l.y + h + (u / 0.75) * e, z);
            B.u.push(0, 0);
            const k = h === h1 && w[0] < 1 ? 0.45 : 1;
            B.c.push(...w.map(q => q * k));
          }
        for (const [m, n, r, t] of [
          [0, 1, 2, 3],
          [0, 1, 5, 4],
          [1, 2, 6, 5],
          [2, 3, 7, 6],
          [3, 0, 4, 7],
        ])
          B.i.push(o + m, o + n, o + r, o + m, o + r, o + t);
      }
    }
    mesh(B, new T3.MeshBasicMaterial({ vertexColors: true, fog: false, side: T3.DoubleSide }), 'basemenlampu');
  }
  {
    // tulisan: satu gambar untuk semua papan, dan nomor yang dicat di tiang
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const k = c.getContext('2d'),
      huruf = (t, x, y, px, w = '#e4e3dc', rata = 'center') => {
        k.fillStyle = w;
        k.textAlign = rata;
        k.textBaseline = 'middle';
        k.font = `800 ${px}px ${FONT}`;
        k.fillText(t, x, y);
      },
      panahKe = (x, y, putar, s = 1) => {
        k.save();
        k.translate(x, y);
        k.rotate(putar);
        k.scale(s, s);
        k.fillStyle = '#e4e3dc';
        k.beginPath();
        k.moveTo(0, -42);
        k.lineTo(50, 8);
        k.lineTo(18, 8);
        k.lineTo(18, 42);
        k.lineTo(-18, 42);
        k.lineTo(-18, 8);
        k.lineTo(-50, 8);
        k.fill();
        k.restore();
      };
    k.fillStyle = '#23282b';
    k.fillRect(0, 0, 512, 128);
    huruf('BASEMEN TULT', 256, 68, 60);
    k.fillStyle = '#1f5a45';
    k.fillRect(512, 0, 512, 128);
    huruf('KELUAR', 700, 68, 72);
    panahKe(930, 64, 0);
    k.fillStyle = '#1c3f73';
    k.fillRect(0, 128, 512, 128);
    huruf('MASUK', 190, 196, 72);
    panahKe(420, 192, Math.PI);
    k.fillStyle = '#b98a22';
    k.fillRect(512, 128, 512, 64);
    huruf('TINGGI MAKS. 2,1 M', 768, 162, 42, '#1b1b1c');
    k.fillStyle = '#e4e3dc';
    k.fillRect(0, 256, 256, 256);
    k.fillStyle = '#9c2027';
    k.beginPath();
    k.arc(128, 384, 116, 0, 7);
    k.fill();
    k.fillStyle = '#e4e3dc';
    k.fillRect(48, 362, 160, 44);
    k.fillStyle = '#1c3f73';
    k.fillRect(256, 256, 512, 128);
    panahKe(330, 320, -Math.PI / 2);
    huruf('LEWAT BASEMEN', 580, 322, 42);
    k.fillStyle = '#23282b';
    k.fillRect(256, 384, 512, 128);
    huruf('LIFT & TANGGA', 512, 450, 60);
    k.fillStyle = '#1f5a45';
    k.fillRect(768, 256, 256, 256);
    huruf('B1', 896, 392, 150);
    TIANG.forEach((_, i) =>
      huruf((i & 1 ? 'B' : 'A') + ((i >> 1) + 1), 64 + (i % 8) * 128, 548 + (i >> 3) * 64, 44, '#2b2c2c'),
    );
    k.fillStyle = '#74201b';
    k.fillRect(0, 768, 256, 64);
    huruf('HIDRAN', 128, 802, 44);
    k.fillStyle = '#1f5a45';
    k.fillRect(256, 768, 512, 96);
    huruf('JALUR EVAKUASI', 560, 820, 44);
    panahKe(312, 816, -Math.PI / 2, 0.7);
    // papan yang sudah lama terpasang: debu dan goresan tipis
    {
      let s = 5;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      k.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 900; i++) {
        k.fillStyle = `rgba(${r() < 0.5 ? '20,18,15' : '225,220,205'},${r() * 0.1})`;
        k.fillRect(r() * 1024, r() * 1024, 2 + r() * 34, 1 + r() * 5);
      }
    }
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    t.anisotropy = aniso;
    const B = { p: [], u: [], c: [], i: [] },
      papan = (a, b, y0, y1, qa, qb, [u0, v0, u1, v1], w = null) => {
        const o = B.p.length / 3,
          n = (() => {
            const x = b - a,
              z = qb - qa,
              l = Math.hypot(x, z) || 1;
            return [-z / l, 0, x / l];
          })();
        for (const [p, y, q, u, v] of [
          [a, y0, qa, u0, v1],
          [b, y0, qb, u1, v1],
          [b, y1, qb, u1, v0],
          [a, y1, qa, u0, v0],
        ]) {
          const [x, z] = keDenah(p, q),
            e =
              w ??
              Math.max(
                terang(p, y, q, n),
                terang(
                  p,
                  y,
                  q,
                  n.map(v => -v),
                ) * 0.7,
              );
          B.p.push(x, y, z);
          B.u.push(u / 1024, 1 - v / 1024);
          B.c.push(e, e, e);
        }
        B.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      };
    // dari jalan lingkar utara ada di kanan, jadi tulisannya dibaca dari p kecil ke p besar
    const F = p => muka(p) - 0.31,
      K = [512, 0, 1024, 128];
    papan(3.1, 6.1, 2.8, 3.55, F(3.1), F(6.1), [0, 128, 512, 256], 0.42);
    papan(8.3, 11.3, 2.8, 3.55, F(8.3), F(11.3), K, 0.42);
    papan(5.4, 7.2, 3.68, 4.4, F(5.4) + 0.02, F(7.2) + 0.02, [0, 0, 256, 128], 0.42);
    papan(7.2, 9, 3.68, 4.4, F(7.2) + 0.02, F(9) + 0.02, [256, 0, 512, 128], 0.42);
    papan(2.5, 6.7, 2.12, 2.36, F(2.5) + 0.3, F(6.7) + 0.3, [512, 128, 1024, 192], 0.42);
    papan(11.5, 12.05, 1.55, 2.1, F(11.5) + 0.1, F(12.05) + 0.1, [0, 256, 256, 512], 0.42);
    // di dalam: petunjuk keluar menggantung melintang jalur, nama lobi lift, nomor lantai di inti, nomor tiang, dan papan di tembok
    for (const a of [0.95, 2.4, -1.9]) {
      const [p, q] = kutub(20.45, a),
        [s, t] = kutub(19.15, a);
      papan(p, s, -0.9, -0.58, q, t, K);
    }
    /* di bawah balok, dan mobil setinggi 2,1 m masih lewat */ {
      const [p, q] = kutub(TEPI - 0.2, 0.62),
        [s, t] = kutub(TEPI - 0.2, 0.5);
      papan(p, s, -1.02, -0.46, q, t, K);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        s = Math.sin(a),
        c = Math.cos(a),
        r = INTI + 0.16,
        P = u => [r * s + u * c, PUSAT + r * c - u * s];
      {
        const [p, q] = P(-1.15),
          [m, n] = P(1.15);
        papan(p, m, -0.8, -0.4, q, n, [256, 384, 768, 512], 1);
      }
      const b = a + Math.PI / 4,
        S = Math.sin(b),
        C = Math.cos(b),
        Z = u => [(INTI + 0.03) * S + u * C, PUSAT + (INTI + 0.03) * C - u * S],
        [p, q] = Z(-0.6),
        [m, n] = Z(0.6);
      papan(p, m, -1.85, -0.65, q, n, [768, 256, 1024, 512]);
    }
    TIANG.forEach(([p, q], i) => {
      const x = 128 * (i % 8),
        v = 516 + (i >> 3) * 64,
        a = Math.atan2(p, q - PUSAT) + (jari(p, q) > 20 ? Math.PI : 0);
      for (const e of [0, 2.09, -2.09]) {
        const r = RT + 0.012;
        for (const [f, g0, g1] of [
          [-1, 0, 0.5],
          [1, 0.5, 1],
        ]) {
          const w = b => {
              const h = b * 0.5,
                S = Math.sin(a + e + h),
                C = Math.cos(a + e + h);
              return [p + r * S, q + r * C];
            },
            [A, Z] = f < 0 ? [w(-1), w(0)] : [w(0), w(1)];
          papan(A[0], Z[0], -DALAM + 1.42, -DALAM + 1.62, A[1], Z[1], [
            x + 14 + 100 * g0,
            v,
            x + 14 + 100 * g1,
            v + 64,
          ]);
        }
      }
    });
    for (const a of HIDRAN) {
      const w = (r, h) => kutub(r, a + h),
        [p, q] = w(TEPI - 0.24, 0.0095),
        [s, t] = w(TEPI - 0.24, -0.0095);
      papan(p, s, -DALAM + 1.12, -DALAM + 1.24, q, t, [0, 768, 256, 832]);
      const [m, n] = w(TEPI - 0.06, 0.24),
        [u, v] = w(TEPI - 0.06, 0.19);
      papan(m, u, -DALAM + 1.72, -DALAM + 1.98, n, v, [256, 768, 768, 864]);
    }
    // papan di atas pembatas jalan lingkar, dibaca dari arah parkiran (datang dari selatan)
    {
      const [[a, b], [c, d]] = BATAS,
        m = f => [a + (c - a) * f - 0.2, b + (d - b) * f],
        [p, q] = m(0.3),
        [s, t] = m(0.72);
      papan(p, s, 0.98, 1.65, q, t, [256, 256, 768, 384], 0.42);
    }
    mesh(
      B,
      new T3.MeshBasicMaterial({
        vertexColors: true,
        map: t,
        transparent: true,
        alphaTest: 0.03,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
      }),
      'basementulisan',
    );
  }
  // isinya hanya digambar kalau kameranya cukup dekat dengan mulutnya
  const [mx, mz] = keDenah(7.2, 34);
  g.userData.ikut = (x, y, z) => {
    const d = Math.hypot(x - mx, z - mz),
      dalam = tinggiLantai(x, z) !== undefined,
      ya = dalam || d < 45;
    for (const m of g.children)
      m.visible = m === luar ? d < 260 || dalam : m.name === 'basementulisan' ? d < 120 || dalam : ya;
    bahan.uni.bmNyala.value = ya ? 1 : 0;
  };
  g.userData.kena = (m, o) => {
    if (cahaya) kenaCahaya(bahan.uni, m, o);
  };
  g.userData.nol = bahan.uni.bmNol.value;
  return g;
}

// pembatas di jalan lingkar atas, dari ujung tembok tengah sampai kanstin: panahnya menunjuk ke mulut masuk
export const pembatasMulut = () => {
  const [[a, b], [c, d]] = BATAS,
    l = Math.hypot(c - a, d - b),
    n = 3,
    [X0, Z0] = keDenah(a, b),
    [X1, Z1] = keDenah(c, d),
    arah = Math.atan2(Z1 - Z0, X0 - X1);
  return Array.from({ length: n }, (_, i) => {
    const f = (i + 0.5) / n;
    return { x: X0 + (X1 - X0) * f, z: Z0 + (Z1 - Z0) * f, arah, k: i & 1, l: l / n - 0.03 };
  });
};
export const pembatasBasemen = (T, aniso) => jejerkan(T, pembatasMulut(), aniso);
