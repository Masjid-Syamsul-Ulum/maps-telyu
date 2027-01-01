// Ruang salat Masjid Syamsul Ulum yang rinci, untuk Tinggi dan Ultra di komputer (HP dan Ringan memakai masjid-dalam.js).
//   bahanSalat(T, K)              bahan bagian dalam: kayu, parket, cat, dan yang menyala
//   const S = salat({ T, D, F, LT, msu, titik3, undi });  S.ruang();  S.sekat(sisi);  S.pasangCahaya(D)
// Bentuk dan warnanya dari foto 360 di dalam masjid. Cahayanya dihitung alat/cahaya/dalam.cpp dan dibaca tampilan/grafis/dalam.js:
// bahan bernama "nyala" memancarkan cahaya di hitungan itu, dan jendela runcing di sini benar-benar berlubang.
// Letak: [u, t] di sumbu masjid, u ke utara dan t ke timur.
import { bahanDalam, tanpaRuang } from '../../tampilan/grafis/dalam.js';
import { bahanSekat, sekat } from './masjid-sekat.js';
import { perabot } from './masjid-perabot.js';
import { bahanMihrab, mihrab, RELUNG } from './masjid-mihrab.js';
import { bahanTeras, papanPlafon } from './masjid-teras.js';
const alamat = f => new URL('../../data/dalam/' + f, import.meta.url).href;

// yang hanya tampak di dalam ruang salat, tidak diunduh untuk game
const lewati = new Set();

// foto kayu menyusul sesudah map terbuka; sebelum itu (dan di alat/) warnanya rata-rata foto yang sama
function foto(T, nama, rata, srgb = true) {
  const k = document.createElement('canvas');
  k.width = k.height = 4;
  const g = k.getContext('2d');
  g.fillStyle = `rgb(${rata})`;
  g.fillRect(0, 0, 4, 4);
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  if (!lewati.has(nama) && typeof createImageBitmap === 'function' && typeof Image === 'function')
    new T.TextureLoader()
      .loadAsync(alamat(nama))
      .then(b => {
        t.dispose();
        t.image = b.image;
        t.needsUpdate = true;
      })
      .catch(() => console.warn('foto kayu masjid gagal dimuat: ' + nama));
  return t;
}

export function bahanSalat(T, K) {
  if (K.BAHAN.catdalam) return;
  tanpaRuang(!!K.luarSaja);
  if (K.luarSaja) for (const f of ['rambat', 'rumput', 'sajadah']) lewati.add(f + '.webp');
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o }),
    kayu = foto(T, 'kayu.webp', [109, 50, 16]);
  K.BAHAN.catdalam = ['catdalam', bahanDalam(T, std({ roughness: 0.7 }), { cat: 1 }), 1];
  K.BAHAN.besidalam = ['besidalam', bahanDalam(T, std({ roughness: 0.42, metalness: 0.3 })), 1];
  K.BAHAN.kayudalam = ['kayudalam', bahanDalam(T, std({ map: kayu, roughness: 0.42 })), 2.4];
  K.BAHAN.kayupernis = ['kayupernis', bahanDalam(T, std({ map: kayu, roughness: 0.2 })), 2.4];
  if (!K.luarSaja)
    K.BAHAN.lantaikayu = [
      'lantaikayu',
      bahanDalam(
        T,
        std({
          map: foto(T, 'parket.webp', [164, 102, 54]),
          normalMap: foto(T, 'parket-n.webp', [128, 128, 255], false),
          normalScale: new T.Vector2(0.35, 0.35),
          roughness: 0.3,
        }),
        { lantai: 1, kasar: 0.008 },
      ),
      2.36,
    ];
  // plafon ruang salat: pernisnya sudah pudar, jadi sisi baloknya tidak memantulkan langit
  K.BAHAN.kayuplafon = [
    'kayuplafon',
    bahanDalam(
      T,
      new T.MeshPhysicalMaterial({ vertexColors: true, map: kayu, roughness: 0.6, specularIntensity: 0.2 }),
    ),
    2.4,
  ];
  // plafon selasar dan serambi
  K.BAHAN.bilahdalam = ['bilahdalam', bahanDalam(T, std({ map: papanPlafon(T), roughness: 0.36 })), 1.2];
  bahanMihrab(T, K, foto);
  bahanSekat(T, K);
  bahanTeras(T, K, foto);
  // terangnya di warna titik, boleh lebih dari 1; alat/cahaya.mjs mengenalinya dari tanda ini
  const nyala = new T.MeshBasicMaterial({ vertexColors: true });
  nyala.userData.nyala = true;
  K.BAHAN.nyala = ['nyala', nyala, 1];
}

export function salat({ T, D, F, LT, msu, titik3, undi }) {
  const cat = F.cat,
    R = 13.6, // garis tiang, sekat, dan tepi balkon; lebarnya dihitung dari foto 882: lima bentang di dinding kiblat
    B = -11.3, // dinding kiblat: di foto 962 sekatnya mulai tepat di sebelahnya
    PL = 9,
    W = 16.45,
    ABU = cat('#606b77'),
    PUTIH = cat('#e9e8e2'),
    KREM = cat('#d5cfc0'),
    arah = (u, y, t) => [0.934 * u - 0.355 * t, y, 0.358 * u + 0.935 * t],
    kali = (w, k) => w.map(v => v * k),
    // rona kayu yang berbeda-beda tiap lembar
    rona = (a, b, c = 0, k = 1) => {
      const x = k * (0.78 + 0.46 * undi(a, b, c)),
        y = undi(b, a, c + 3);
      return [x, x * (0.9 + 0.2 * y), x * (0.7 + 0.25 * y)];
    };
  // kotak di sumbu masjid. serat = sumbu arah serat kayunya; muka = sisi yang dibuat (u-t = -u, dst.), bawaannya semua
  const kotak = (u0, u1, t0, t1, y0, y1, w, { b = 'catdalam', serat = 'y', muka = 'uUtTyY', m = 2.4 } = {}) => {
    const Q = [u0, t0, y0].map((v, i) => undi(v, i, u1 + t1) * 7),
      titik = { u: [u0, u1], t: [t0, t1], y: [y0, y1] };
    for (const [h, s, ex, a, c] of [
      ['u', 'u', 0, 't', 'y'],
      ['U', 'u', 1, 't', 'y'],
      ['t', 't', 0, 'u', 'y'],
      ['T', 't', 1, 'u', 'y'],
      ['y', 'y', 0, 'u', 't'],
      ['Y', 'y', 1, 'u', 't'],
    ]) {
      if (!muka.includes(h)) continue;
      const P = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ].map(([i, j]) => ({ [s]: titik[s][ex], [a]: titik[a][i], [c]: titik[c][j] })),
        g = serat === a ? a : c,
        l = g === a ? c : a,
        n = { u: 0, t: 0, y: 0, [s]: ex ? 1 : -1 };
      D.bidang(
        b,
        P.map(p => titik3(p.u, p.t, p.y)),
        arah(n.u, n.y, n.t),
        w,
        { uv: P.map(p => [(p[l] + Q[0]) / m, (p[g] + Q[1]) / m]) },
      );
    }
  };
  // batang dari a sampai b (keduanya [u, t, y])
  const batang = (a, b, tebal, w, bahan = 'besidalam', h = tebal) =>
    D.balok(titik3(...a), titik3(...b), tebal, w, { b: bahan, h });
  // bidang datar bebas: titik [u, t, y], arah [u, y, t]
  const bidang = (P, N, w, b = 'catdalam', uv) =>
    D.bidang(
      b,
      P.map(p => titik3(...p)),
      arah(...N),
      w,
      uv ? { uv } : {},
    );
  const lampu = (u, t, y, r = 0.15, k = 34) => {
    const [x, , z] = titik3(u, t, 0),
      n = 14,
      ling = (q, v) =>
        Array.from({ length: n }, (_, i) => {
          const a = (2 * Math.PI * i) / n;
          return [x + q * Math.cos(a), v, z + q * Math.sin(a)];
        });
    D.tabung(x, z, r * 1.25, y - 0.05, y, cat('#c9c9c4'), { b: 'besidalam', n });
    D.bidang('besidalam', ling(r * 1.25, y - 0.05), [0, -1, 0], cat('#b9b9b4'));
    D.bidang('nyala', ling(r, y - 0.055), [0, -1, 0], [k * 0.96, k, k * 1.03]);
  };

  // lampu benam yang mati: cincin logam dengan lubang gelap dan mata lampu miring di dalamnya (foto 930)
  const lampuMati = (u, t, y, r) => {
    const [x, , z] = titik3(u, t, 0),
      n = 18,
      ling = (q, v, dx = 0) =>
        Array.from({ length: n }, (_, i) => {
          const a = (2 * Math.PI * i) / n;
          return [x + dx + q * Math.cos(a), v, z + q * Math.sin(a)];
        });
    D.tabung(x, z, r * 1.3, y - 0.014, y, cat('#c4bfb4'), { b: 'besidalam', n });
    D.bidang('besidalam', ling(r * 1.3, y - 0.014), [0, -1, 0], cat('#bdb8ac'));
    D.bidang('besidalam', ling(r, y - 0.016), [0, -1, 0], [0.012, 0.011, 0.01]);
    D.bidang('besidalam', ling(r * 0.62, y - 0.018, r * 0.26), [0, -1, 0], [0.09, 0.085, 0.08]);
  };

  // ---------- lantai ----------
  function lantai() {
    const c = Math.cos(0.665),
      s = Math.sin(0.665);
    for (const [a, b, d, e] of [
      [-R, 0, B, 0],
      [0, R, B, 0],
      [-R, 0, 0, R],
      [0, R, 0, R],
    ]) {
      const P = [
        [a, d],
        [b, d],
        [b, e],
        [a, e],
      ];
      // bilahnya miring 38 derajat di fotonya; diputar supaya searah dengan dinding
      bidang(
        P.map(p => [...p, LT + 0.012]),
        [0, 1, 0],
        [0.62, 0.48, 0.5],
        'lantaikayu',
        P.map(([u, t]) => [(u * c - t * s) / 2.36, (u * s + t * c) / 2.36]),
      );
    }
    // lis kaki dinding
    for (const s of [-1, 1])
      kotak(s > 0 ? 2.4 : -R, s > 0 ? R : -2.4, B, B + 0.03, LT, LT + 0.14, cat('#3a3f42'), { muka: 'TY' });
  }

  // ---------- langit-langit: papan lebar bersilang dua lapis, di antaranya panel kotak dengan serat berganti arah ----------
  function langit() {
    const nu = 20,
      nt = 18,
      du = (2 * R) / nu,
      dt = (R - B) / nt,
      l = 0.2;
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nt; j++) {
        const u = -R + i * du,
          t = B + j * dt;
        kotak(u, u + du, t, t + dt, PL, PL + 0.02, rona(i, j, 1, 1.5), {
          b: 'kayuplafon',
          muka: 'y',
          serat: (i + j) % 2 ? 'u' : 't',
        });
      }
    // balok dua arah sejajar rata; di tiap persilangan empat papan saling mengunci dan menyisakan lubang kotak gelap
    const h = 0.055,
      Y = PL - 0.17,
      papan = (u0, u1, t0, t1, y, w, serat, muka) => {
        const [a, b, c, d] = [Math.max(u0, -R), Math.min(u1, R), Math.max(t0, B), Math.min(t1, R)];
        if (b - a > 0.01 && d - c > 0.01) kotak(a, b, c, d, y, PL, w, { b: 'kayuplafon', serat, muka });
      };
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nt; j++) {
        const u = -R + i * du,
          t = B + j * dt,
          w = k => rona(i, j, k, 1.4);
        if (i < nu) papan(u + l, u + du - l, t - l, t + l, Y + 0.012, w(9), 'u', 'tTy');
        if (j < nt) papan(u - l, u + l, t + l, t + dt - l, Y + 0.012, w(5), 't', 'uUy');
        papan(u - l, u + h, t - l, t - h, Y, w(11), 'u', 'uUtTy');
        papan(u + h, u + l, t - l, t + h, Y, w(12), 't', 'uUtTy');
        papan(u - h, u + l, t + h, t + l, Y, w(13), 'u', 'uUtTy');
        papan(u - l, u - h, t - h, t + l, Y, w(14), 't', 'uUtTy');
        papan(u - h, u + h, t - h, t + h, PL - 0.03, [0.1, 0.07, 0.06], 'u', 'y');
        // lis tipis gelap di pertemuan panel dan balok
        if (i === nu || j === nt) continue;
        const g = [0.55, 0.42, 0.4],
          m = 0.035,
          [p, q, r, s] = [u + l, u + du - l, t + l, t + dt - l];
        papan(p, q, r, r + m, PL - 0.035, g, 'u', 'Ty');
        papan(p, q, s - m, s, PL - 0.035, g, 'u', 'ty');
        papan(p, p + m, r, s, PL - 0.035, g, 't', 'Uy');
        papan(q - m, q, r, s, PL - 0.035, g, 't', 'uy');
      }
    for (const u of [-8.2, 0, 8.2])
      for (const t of [-8.1, -2.6, 2.9, 8.4]) lampu(u, t, PL - 0.17, u ? 0.15 : 0.19, u ? 30 : 44);
  }
  // plafon rendah: lembar kayu panjang bersambung, sambungannya bercelah tipis
  const plafon = (u0, u1, t0, t1, y, searah) => {
    const pj = searah === 'u' ? [u0, u1, t0, t1] : [t0, t1, u0, u1],
      n = Math.round((pj[1] - pj[0]) / 1.2),
      m = Math.max(1, Math.round((pj[3] - pj[2]) / 2.4));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = pj[0] + ((pj[1] - pj[0]) * i) / n,
          b = pj[0] + ((pj[1] - pj[0]) * (i + 1)) / n - 0.012,
          c = pj[2] + ((pj[3] - pj[2]) * j) / m,
          d = pj[2] + ((pj[3] - pj[2]) * (j + 1)) / m - 0.012,
          q = searah === 'u' ? [a, b, c, d] : [c, d, a, b];
        kotak(...q, y, y + 0.02, rona(i, j, y, 1.45), { b: 'kayudalam', muka: 'y', serat: searah === 'u' ? 't' : 'u' });
      }
    bidang(
      [
        [u0, t0, y + 0.03],
        [u1, t0, y + 0.03],
        [u1, t1, y + 0.03],
        [u0, t1, y + 0.03],
      ],
      [0, -1, 0],
      [0.01, 0.006, 0.004],
    );
  };

  // ---------- dinding kiblat: panel cembung putih di antara tiang abu, dan relung mihrab bertanaman ----------
  function kiblat() {
    const Z = B,
      { L: M, AT } = RELUNG;
    for (const s of [-1, 1]) {
      kotak(s < 0 ? -R : M, s < 0 ? -M : R, Z - 0.02, Z, LT, 8.3, PUTIH, { muka: 'T' });
      for (const [a, b] of [
        [2.45, 7.75],
        [8.55, 13.2],
      ]) {
        const n = 20,
          e = i => 0.1 + 0.62 * Math.sin((Math.PI * i) / n) ** 0.8,
          u = i => s * (a + ((b - a) * i) / n);
        for (let i = 0; i < n; i++) {
          // arah muka tiap sudut, supaya lengkungnya halus
          const N = j => {
            const q = e(Math.min(n, j + 1)) - e(Math.max(0, j - 1)),
              p = ((b - a) / n) * (Math.min(n, j + 1) - Math.max(0, j - 1)),
              k = Math.hypot(q, p);
            return arah((-s * q) / k, 0, p / k);
          };
          const [n0, n1] = [N(i), N(i + 1)];
          D.bidang(
            'catdalam',
            [
              titik3(u(i), Z + e(i), LT),
              titik3(u(i + 1), Z + e(i + 1), LT),
              titik3(u(i + 1), Z + e(i + 1), 7.45),
              titik3(u(i), Z + e(i), 7.45),
            ],
            n0,
            PUTIH,
            { arah: [n0, n1, n1, n0] },
          );
          // lis kaki abu mengikuti lengkung panelnya
          D.bidang(
            'catdalam',
            [
              titik3(u(i), Z + e(i) + 0.012, LT),
              titik3(u(i + 1), Z + e(i + 1) + 0.012, LT),
              titik3(u(i + 1), Z + e(i + 1) + 0.012, LT + 0.12),
              titik3(u(i), Z + e(i) + 0.012, LT + 0.12),
            ],
            n0,
            ABU,
            { arah: [n0, n1, n1, n0] },
          );
          bidang(
            [
              [u(i), Z, 7.45],
              [u(i + 1), Z, 7.45],
              [u(i + 1), Z + e(i + 1), 7.45],
              [u(i), Z + e(i), 7.45],
            ],
            [0, 1, 0],
            PUTIH,
          );
        }
        kotak(...(s > 0 ? [a, b] : [-b, -a]), Z, Z + 0.105, LT, 7.45, PUTIH, { muka: 'uU' });
      }
      for (const c of [8.15, 13.42])
        kotak(...(s > 0 ? [c - 0.2, c + 0.2] : [-c - 0.2, -c + 0.2]), Z, Z + 0.62, LT, 8.3, ABU, { muka: 'uUT' });
    }
    kotak(-M, M, Z - 0.02, Z, AT, 8.3, PUTIH, { muka: 'T' });
    // ruang imam digambar dengan letak lamanya (dinding kiblat di t -16,55), lalu digeser bersama dindingnya
    const g = B + 16.55,
      p = ([u, t, y]) => [u, t + g, y];
    mihrab({
      D,
      LT,
      B: B - g,
      kotak: (u0, u1, t0, t1, ...o) => kotak(u0, u1, t0 + g, t1 + g, ...o),
      batang: (a, b, ...o) => batang(p(a), p(b), ...o),
      bidang: (P, ...o) => bidang(P.map(p), ...o),
      lampu: (u, t, ...o) => lampu(u, t + g, ...o),
      titik3: (u, t, y) => titik3(u, t + g, y),
      undi,
      cat,
      rona,
      arah,
      PUTIH,
    });
    // dinding menara yang masif di empat sudut ruang
    for (const s of [-1, 1]) {
      const u = s * (R - 0.02);
      bidang([[u, 11, LT], [u, R, LT], [u, R, 8.3], [u, 11, 8.3]], [-s, 0, 0], PUTIH); // prettier-ignore
      bidang(
        [
          [s * 11, R - 0.02, LT],
          [u, R - 0.02, LT],
          [u, R - 0.02, 8.3],
          [s * 11, R - 0.02, 8.3],
        ],
        [0, 0, -1],
        PUTIH,
      );
    }
  }

  // ---------- dinding luar balkon: jendela runcing yang benar-benar terbuka, jadi pohon di luar kelihatan ----------
  const JENDELA = [-8.25, -2.75, 2.75, 8.25].flatMap(m => [
    [m, 1.35, 5.1, 6.6, 7.6],
    [m - 1.45, 0.8, 5.1, 6.1, 6.8],
    [m + 1.45, 0.8, 5.1, 6.1, 6.8],
  ]);
  // p(s, d, y): s menyusuri dinding, d jarak dari tengah ruang ke luar
  const sisi = {
    U: { p: (s, d, y) => [d, s, y], n: (s, d, y) => [d, y, s] },
    S: { p: (s, d, y) => [-d, s, y], n: (s, d, y) => [-d, y, s] },
    T: { p: (s, d, y) => [s, d, y], n: (s, d, y) => [s, y, d] },
  };
  const kotakS = (q, s0, s1, d0, d1, y0, y1, w, o = {}) => {
    const [a, b] = [q.p(s0, d0, 0), q.p(s1, d1, 0)];
    kotak(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), y0, y1, w, {
      ...o,
      serat: o.serat === 's' ? (q === sisi.T ? 'u' : 't') : o.serat || 'y',
    });
  };
  function dindingBalkon(q) {
    const muka = (P, w = PUTIH) =>
        bidang(
          P.map(([s, y]) => q.p(s, W, y)),
          q.n(0, -1, 0),
          w,
        ),
      urut = [...JENDELA].sort((a, b) => a[0] - b[0]);
    let kiri = -11;
    for (const [m, l, v0, vb, vp] of urut) {
      const a = m - l / 2,
        b = m + l / 2;
      muka([[kiri, 4.8], [a, 4.8], [a, 7.9], [kiri, 7.9]]); // prettier-ignore
      muka([[a, 4.8], [b, 4.8], [b, v0], [a, v0]]); // prettier-ignore
      muka([[a, vb], [m, vp], [m, 7.9], [a, 7.9]]); // prettier-ignore
      muka([[m, vp], [b, vb], [b, 7.9], [m, 7.9]]); // prettier-ignore
      kiri = b;
      // tebal dinding di sekeliling lubang, dan kusen kayunya
      const g = [[a, v0], [b, v0], [b, vb], [m, vp], [a, vb]]; // prettier-ignore
      for (let i = 0; i < 5; i++) {
        const [c, d] = [g[i], g[(i + 1) % 5]],
          n = [-(d[1] - c[1]), d[0] - c[0]];
        bidang(
          [q.p(c[0], W, c[1]), q.p(d[0], W, d[1]), q.p(d[0], W + 0.17, d[1]), q.p(c[0], W + 0.17, c[1])],
          q.n(n[0], 0, n[1]),
          PUTIH,
        );
        batang(q.p(c[0], W + 0.1, c[1]), q.p(d[0], W + 0.1, d[1]), 0.075, [0.62, 0.5, 0.5], 'kayudalam');
      }
      if (l > 1)
        for (const s of [-0.22, 0.22])
          batang(q.p(m + s, W + 0.1, v0), q.p(m + s, W + 0.1, vb + 0.6), 0.04, [0.6, 0.5, 0.5], 'kayudalam');
      for (const y of l > 1 ? [5.75, 6.5] : [5.7])
        batang(q.p(a, W + 0.1, y), q.p(b, W + 0.1, y), 0.035, [0.6, 0.5, 0.5], 'kayudalam');
    }
    muka([[kiri, 4.8], [11, 4.8], [11, 7.9], [kiri, 7.9]]); // prettier-ignore
  }

  // ---------- balkon tiga sisi ----------
  function balkon() {
    for (const n of ['U', 'S', 'T']) {
      const q = sisi[n],
        s0 = n === 'T' ? -11 : B;
      dindingBalkon(q);
      // ujung balkon dan selasar: dinding menara sudut
      for (const s of [-1, 1])
        kotakS(q, s > 0 ? 10.97 : -11.03, s > 0 ? 11.03 : -10.97, R + 0.24, W + 0.15, LT, 8, KREM);
      // lantai balkon, plafon di bawahnya, dan langit-langitnya
      kotakS(q, -11, 11, R, W, 4.78, 4.8, [0.74, 0.62, 0.66], { b: 'lantaikayu', muka: 'Y' });
      const pl = (d0, d1, y) => {
        const [a, b] = [q.p(-11, d0, 0), q.p(11, d1, 0)];
        plafon(
          Math.min(a[0], b[0]),
          Math.max(a[0], b[0]),
          Math.min(a[1], b[1]),
          Math.max(a[1], b[1]),
          y,
          n === 'T' ? 'u' : 't',
        );
      };
      pl(R + 0.24, W, 7.86);
      // balok muka balkon: dua bidang putih dengan lekuk tipis, dan balok di bawah jendela atas
      kotakS(q, s0, 11, R - 0.06, R + 0.24, 4.05, 4.46, PUTIH);
      kotakS(q, s0, 11, R - 0.02, R + 0.24, 4.46, 4.8, PUTIH);
      kotakS(q, s0, 11, R - 0.06, R + 0.24, 7.42, 7.86, PUTIH);
      kotakS(q, s0, 11, R - 0.02, R + 0.24, 7.86, 8.3, PUTIH);
      // tiang beton abu kebiruan menerus sampai balok atas
      // di tengah hanya utara yang menerus (foto 956); di timur dan selatan berhenti di bawah balkon (foto 960)
      for (const s of [-11, -5.5, 0, 5.5, 11])
        kotakS(q, s - 0.21, s + 0.21, R - 0.3, R + 0.12, LT, s || n === 'U' ? 8.34 : 4.06, ABU);
      if (n !== 'T') isiSekat.atas(n);
      // pagar
      if (n === 'T') {
        kotakS(q, -11, 11, R - 0.05, R + 0.03, 4.8, 5.28, [0.5, 0.4, 0.4], { b: 'kayudalam', serat: 's' });
        for (let s = -10.9; s < 10.9; s += 0.62)
          kotakS(q, s, s + 0.55, R - 0.075, R - 0.05, 4.86, 5.22, rona(s, 3, 1, 0.55), { b: 'kayudalam' });
        // kain kuning berlipit yang dijepit di balik pegangan
        for (let s = -11, i = 0; s < 10.98; s += 0.055, i++) {
          const g = x =>
              R - 0.03 - 0.028 * Math.sin(x * 34 + 3 * Math.sin(x * 3.1)) - 0.02 * undi(Math.round(x * 3), 8),
            w = 0.8 + 0.4 * undi(i, 6);
          bidang(
            [
              q.p(s, g(s), 5.26),
              q.p(s + 0.056, g(s + 0.056), 5.26),
              q.p(s + 0.056, g(s + 0.056) + 0.02, 5.8),
              q.p(s, g(s) + 0.02, 5.8),
            ],
            q.n(0.6 * Math.cos(s * 34 + 3 * Math.sin(s * 3.1)), -1, 0),
            [0.62 * w, 0.4 * w, 0.045 * w],
          );
        }
        kotakS(q, -11, 11, R - 0.07, R + 0.03, 5.8, 5.88, [0.55, 0.42, 0.42], { b: 'kayudalam', serat: 's' });
      } else {
        for (const y of [5.02, 5.22, 5.42, 5.62])
          batang(q.p(s0, R + 0.02, y), q.p(11, R + 0.02, y), 0.025, cat('#3d4346'));
        batang(q.p(s0, R + 0.02, 5.84), q.p(11, R + 0.02, 5.84), 0.055, cat('#343a3d'));
        for (let s = s0 + 0.05; s < 11.1; s += 1.105)
          batang(q.p(s, R + 0.02, 4.8), q.p(s, R + 0.02, 5.84), 0.035, cat('#3d4346'));
      }
      // lampu sorot kecil di langit-langit balkon dan di bawahnya
      for (let s = -9.4; s < 10; s += 2.35) {
        lampu(...q.p(s, 15.1, 0).slice(0, 2), 7.86, 0.07, 46);
      }
    }
  }

  // balkon utara: dua sekat melintang dari kaca buram berbingkai hitam (foto 992, 1000, dan 1004); letaknya kira-kira
  function kacaBuram() {
    const [u0, u1, y0, y1] = [R + 0.25, W, 4.8, 7.86],
      h = cat('#17191a');
    for (const t of [-10.9, -3.75]) {
      for (const s of [-1, 1])
        bidang(
          [
            [u0, t + s * 0.005, y0],
            [u1, t + s * 0.005, y0],
            [u1, t + s * 0.005, y1],
            [u0, t + s * 0.005, y1],
          ],
          [0, 0, s],
          cat('#8fa3a3'),
        );
      for (let i = 0; i <= 3; i++) {
        const u = u0 + 0.03 + ((u1 - u0 - 0.06) * i) / 3;
        kotak(u - 0.03, u + 0.03, t - 0.04, t + 0.04, y0, y1, h, { b: 'besidalam' });
      }
      for (const y of [y0 + 0.04, 6.05, 7.05, y1 - 0.04])
        kotak(u0, u1, t - 0.035, t + 0.035, y - 0.03, y + 0.03, h, { b: 'besidalam' });
    }
  }

  // jendela pendek berderet tepat di bawah langit-langit: kusen tidak sama lebar, kacanya menyilaukan
  function jendelaAtas() {
    const deret = (p, n, s0, s1) => {
      const pj = (a, b, y0, y1, d) => [p(a, d, y0), p(b, d, y0), p(b, d, y1), p(a, d, y1)];
      for (let s = s0, i = 0; s < s1 - 0.05; i++) {
        const l = Math.min(s1 - s, i % 5 === 2 ? 0.42 : 0.86 + 0.16 * undi(i, s0, 4)),
          k = 1.5 + 1.5 * undi(i, s0, 9),
          daun = undi(i, s1, 5);
        bidang(pj(s, s + l, 8.3, PL, 0.1), n, [k * (0.94 - 0.12 * daun), k, k * (0.97 - 0.2 * daun)], 'nyala');
        batang(p(s, 0.03, 8.3), p(s, 0.03, PL), 0.09, cat('#6d6558'), 'catdalam', 0.14);
        if (undi(i, s0, 2) > 0.45) batang(p(s, 0.05, 8.64), p(s + l, 0.05, 8.64), 0.04, cat('#8d877a'), 'catdalam');
        s += l;
      }
    };
    deret((s, d, y) => [s, B - d, y], [0, 0, 1], -R, R);
    deret((s, d, y) => [R + d, s, y], [-1, 0, 0], B, R);
    deret((s, d, y) => [-R - d, s, y], [1, 0, 0], B, R);
    deret((s, d, y) => [s, R + d, y], [0, 0, -1], -R, R);
  }

  const isiSekat = sekat({ LT, R, sisi, kotakS, bidang, rona });
  function ruang() {
    lantai();
    langit();
    kiblat();
    balkon();
    kacaBuram();
    jendelaAtas();
    // lampu benam di plafon selasar; lampu serambi ada di masjid-teras.js
    for (let i = 0; i < 6; i++) {
      const s = -9.2 + i * 3.7;
      for (const [u, t] of [
        [15.1, s],
        [-15.1, s],
        [s, 15.1],
      ])
        // di selasar timur hanya yang dekat ujungnya menyala
        if (t > 15 && i > 0 && i < 4) lampuMati(u, t, 4.05, 0.11);
        else lampu(u, t, 4.06, 0.11, u < -15 ? 0.6 : 26); // yang selatan mati: foto 968
    }
    perabot({ T, D, F, LT, R, B, kotak, batang, bidang, lampu, titik3, undi, cat, kali, rona, arah });
  }
  // bagian lama yang digambar masjid-rincian.js: dialihkan ke bahan bagian dalam
  const alih = f => {
    D.sulih({ tembok: 'catdalam', hias: 'catdalam', bilah: 'bilahdalam' });
    f();
    D.sulih(D.sulihDasar);
  };
  return { alih, arah, titik: titik3, ruang, sekat: isiSekat.bawah, kotak, batang, bidang, plafon, lampu };
}
