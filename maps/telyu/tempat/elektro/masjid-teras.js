// Teras Masjid Syamsul Ulum untuk Tinggi dan Ultra: serambi ubin krem berplafon kayu, plaza batu andesit dengan bak dan pot tanaman,
// bangku besi, kisi bintang yang halus, serta lantai dan gording aula. HP dan Ringan memakai bentuk sederhana di masjid.js.
//   bahanTeras(T, K, foto)       bahan lantai, daun, dan kisi; dipanggil bahanSalat di masjid-salat.js
//   const E = teras({ D, F, msu, titik3, undi, S });   S = salat(…) dari masjid-salat.js, dipakai alat gambarnya
//   E.serambi(), E.plaza(), E.aula(y), E.semak(u, t, y, r, n), E.pot(u, t, y, jenis)
// Bentuk dan warnanya dari foto 360. Letak pot dan daun kira-kira. Gambar lantainya dibuat alat/bahan/teras.py.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';

// Kisi bintang: susunan segi dua belas, segi enam, dan persegi. Dari tengah tiap sisi keluar dua garis yang bertemu garis sisi
// sebelahnya, sehingga terbentuk bintang berujung dua belas, enam, dan empat seperti di kisi aslinya.
function kisiBintang(T) {
  const L = 512,
    H = Math.round(L * Math.sqrt(3)),
    s = L / (3 + Math.sqrt(3)),
    k = document.createElement('canvas');
  k.width = L;
  k.height = H;
  const g = k.getContext('2d');
  g.strokeStyle = '#fff';
  g.lineWidth = L * 0.034;
  g.lineJoin = 'round';
  const bintang = (x, y, n, a0, sudut) => {
    const r = s / 2 / Math.tan(Math.PI / n), // jarak tengah sisi
      b = Math.PI / n,
      // garis dari tengah sisi menyerong sebesar sudut dari sisinya, dan bertemu garis sebelahnya di garis bagi
      dalam = (r * Math.sin(Math.PI / 2 - sudut)) / Math.sin(Math.PI / 2 + sudut - b);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = a0 + 2 * b * i;
      g[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a));
      g.lineTo(x + dalam * Math.cos(a + b), y + dalam * Math.sin(a + b));
    }
    g.closePath();
    g.stroke();
  };
  const P = Math.PI;
  for (let i = -1; i <= 2; i++)
    for (let j = -1; j <= 2; j++)
      for (const [ox, oy] of [
        [0, 0],
        [L / 2, H / 2],
      ]) {
        const x = i * L + ox,
          y = j * H + oy;
        bintang(x, y, 12, 0, 1.02);
        // garis lurus dari ujung dalam bintang besar ke bintang kecil di tengahnya
        g.beginPath();
        for (let q = 0; q <= 24; q++) {
          const a = (q * P) / 12,
            r = s * (q % 2 ? 0.86 : 0.5);
          g[q ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a));
        }
        g.stroke();
        for (const a of [0, P / 3, (2 * P) / 3])
          bintang(x + (L / 2) * Math.cos(a), y + (L / 2) * Math.sin(a), 4, a, 0.95);
        for (const a of [P / 6, P / 2])
          bintang(x + (L / Math.sqrt(3)) * Math.cos(a), y + (L / Math.sqrt(3)) * Math.sin(a), 6, a + P, 0.95);
      }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return new T.MeshStandardMaterial({
    map: t,
    vertexColors: true,
    alphaTest: 0.42,
    roughness: 0.6,
    side: T.DoubleSide,
  });
}

export function bahanTeras(T, K, foto) {
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  K.BAHAN.kisi = ['kisi', kisiBintang(T), 0.4];
  K.BAHAN.andesit = ['andesit', std({ map: foto(T, 'andesit.webp', [104, 101, 96]), roughness: 0.86 }), 3.6];
  K.BAHAN.batupecah = ['batupecah', std({ map: foto(T, 'pecah.webp', [104, 101, 90]), roughness: 0.92 }), 3];
  K.BAHAN.lantaihijau = ['lantaihijau', std({ map: foto(T, 'hijau.webp', [72, 114, 89]), roughness: 0.64 }), 7];
  K.BAHAN.ubinkrem = [
    'ubinkrem',
    bahanDalam(T, std({ map: foto(T, 'krem.webp', [188, 183, 174]), roughness: 0.25 }), { lantai: 1, kasar: 0.009 }),
    3.9,
  ];
  K.BAHAN.dauntaman = [
    'dauntaman',
    std({ map: K.BAHAN.daundalam[1].map, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.95, envMapIntensity: 0.5 }),
    1,
  ];
}

export function teras({ D, F, msu, titik3, undi, S }) {
  const cat = F.cat,
    arah = (u, y, t) => [0.934 * u - 0.355 * t, y, 0.358 * u + 0.935 * t],
    LANTAI = 0.07, // muka plaza, sedikit di atas tanah
    // lantai datar dibagi petak 2 m supaya ikut melengkung bersama tanjakan
    hampar = (b, u0, u1, t0, t1, y, m, { putar = 0, w = [0.8, 0.79, 0.76], o = [0, 0] } = {}) => {
      const nu = Math.max(1, Math.round((u1 - u0) / 2)),
        nt = Math.max(1, Math.round((t1 - t0) / 2));
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nt; j++) {
          const [a, c] = [i, i + 1].map(v => u0 + ((u1 - u0) * v) / nu),
            [d, e] = [j, j + 1].map(v => t0 + ((t1 - t0) * v) / nt),
            Q = [
              [a, d],
              [c, d],
              [c, e],
              [a, e],
            ];
          S.bidang(
            Q.map(q => [...q, y]),
            [0, 1, 0],
            w,
            b,
            Q.map(([u, t]) => (putar ? [(t - o[1]) / m, (u - o[0]) / m] : [(u - o[0]) / m, (t - o[1]) / m])),
          );
        }
    },
    tepi = (u0, u1, t0, t1, y0, y1, w) => D.dinding([msu(u0, t0), msu(u1, t0), msu(u1, t1), msu(u0, t1)], y0, y1, w);

  // ---------- daun ----------
  // satu helai melengkung: pangkal p [u, t, y], arah mendatar a, naik n (0..1), panjang l, lebar b, gambar daun ke-sel
  const helai = (p, a, n, l, b, sel, w, jatuh = 0.5) => {
    const [c, s] = [Math.cos(a), Math.sin(a)],
      k = sel % 4,
      v0 = 3 - Math.floor(sel / 4),
      d = Math.sqrt(1 - n * n),
      titik = e => {
        const r = l * e;
        return [p[0] + c * d * r, p[1] + s * d * r, p[2] + n * r - jatuh * l * e * e];
      };
    for (const [e0, e1] of [
      [0, 0.5],
      [0.5, 1],
    ]) {
      const [A, B] = [titik(e0), titik(e1)],
        g = e => 0.55 + 0.45 * e;
      D.bidang(
        'dauntaman',
        [
          [A[0] - s * b, A[1] + c * b, A[2]],
          [A[0] + s * b, A[1] - c * b, A[2]],
          [B[0] + s * b, B[1] - c * b, B[2]],
          [B[0] - s * b, B[1] + c * b, B[2]],
        ].map(q => titik3(...q)),
        arah(c * 0.45, 1, s * 0.45),
        w,
        {
          uv: [
            [0, e0],
            [1, e0],
            [1, e1],
            [0, e1],
          ].map(([x, y]) => [(k + 0.03 + 0.94 * x) / 4, (v0 + 0.02 + 0.96 * y) / 4]),
          gelap: [g(e0), g(e0), g(e1), g(e1)],
        },
      );
    }
  };
  // rumpun bundar dari daun kecil: n helai di permukaan gundukan berjari-jari r
  const semak = (u, t, y, r, n, { tinggi = 0.8, besar = 0.13, w = [1, 1.05, 0.9], jenis = [4, 5, 6, 7] } = {}) => {
    for (let i = 0; i < n; i++) {
      const q = undi(i, u, t),
        a = i * 2.39996 + 5 * undi(t, u),
        e = Math.sqrt((i + 0.5) / n), // 0 puncak, 1 kaki
        x = e * r * (0.8 + 0.35 * q),
        h = y + r * tinggi * Math.sqrt(Math.max(0, 1 - e * e)) * (0.75 + 0.45 * undi(u, i, t)),
        k = (0.62 + 0.6 * undi(i, t, u)) * (1.15 - 0.45 * e),
        l = besar * (0.7 + 0.7 * undi(t, i, 4));
      helai(
        [u + x * Math.cos(a), t + x * Math.sin(a), h],
        a + 1.6 * (undi(i, 7, u) - 0.5),
        // daunnya menindih seperti sisik: di puncak menengadah, di sisi gundukan menggantung ke luar
        0.62 - 1.15 * e + 0.5 * (undi(i, 8, t) - 0.5),
        l,
        l * 0.42,
        jenis[Math.floor(undi(i, 9, u + t) * jenis.length)],
        [w[0] * k * (0.85 + 0.35 * undi(i, 10, u)), w[1] * k, w[2] * k],
        0.25,
      );
    }
  };
  // penutup tanah: daun rapat setinggi mata kaki sampai betis di petak [u0, u1] x [t0, t1]
  const kebun = (u0, u1, t0, t1, y, rapat = 9, o = {}) => {
    const m = Math.round((u1 - u0) * (t1 - t0) * 1.7);
    for (let i = 0; i < m; i++) {
      const u = u0 + (u1 - u0) * ((i * 0.7548777 + undi(u0, t0)) % 1),
        t = t0 + (t1 - t0) * ((i * 0.56984 + undi(t0, u0)) % 1),
        k = 0.55 + 0.4 * undi(i, u0, 21);
      semak(u, t, y, 0.4 + 0.25 * undi(i, t0, 20), rapat * 5, {
        tinggi: 0.75 + 0.6 * undi(i, 22, u0),
        besar: 0.16,
        w: [0.95 * k, 1.05 * k, 0.8 * k],
        ...o,
      });
    }
  };
  // roset daun panjang seperti sansevieria (tegak) atau dracaena (melengkung)
  const roset = (u, t, y, n, l, b, w, tegak) => {
    for (let i = 0; i < n; i++) {
      const k = 0.7 + 0.5 * undi(i, u, 31);
      helai(
        [u + 0.03 * Math.cos(i), t + 0.03 * Math.sin(i), y],
        i * 2.39996 + undi(u, t) * 6,
        tegak ? 0.9 + 0.08 * undi(i, t, 32) : 0.45 + 0.5 * undi(i, t, 32),
        l * (0.65 + 0.45 * undi(t, i, 33)),
        b,
        6,
        w.map(v => v * k),
        tegak ? 0.08 : 0.62,
      );
    }
  };
  const pot = (u, t, y, jenis, r = 0.2) => {
    const [x, , z] = titik3(u, t, 0),
      kotor = 0.86 + 0.14 * undi(u, t, 40),
      w = cat('#e4e3dc').map(v => v * kotor);
    D.tabung(x, z, r * 1.12, y, y + 0.035, w, { n: 14 }); // alas penampung air
    D.tabung(x, z, r * 0.74, y + 0.03, y + r * 1.62, w, { n: 14, r1: r, tutup: false });
    D.tabung(x, z, r * 1.08, y + r * 1.5, y + r * 1.7, w, { n: 14 });
    D.tabung(x, z, r * 0.92, y + r * 1.7, y + r * 1.71, '#3a2e22', { n: 12 });
    const h = y + r * 1.65;
    if (jenis === 0) roset(u, t, h, 15, 0.75, 0.035, [1, 1.35, 1.05], true);
    if (jenis === 1) {
      // dracaena: beberapa batang, tajuk di ujungnya
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7 + 6 * undi(u, t, 41),
          H = 0.45 + 0.5 * undi(i, u, 42),
          e = 0.12 + 0.1 * undi(i, t, 43);
        D.balok(titik3(u, t, h), titik3(u + e * Math.cos(a), t + e * Math.sin(a), h + H), 0.03, '#6d5c44');
        roset(u + e * Math.cos(a), t + e * Math.sin(a), h + H, 26, 0.42, 0.028, [0.95, 1.15, 0.8], false);
      }
    }
    if (jenis === 2) {
      roset(u, t, h + 0.12, 34, 0.42, 0.034, [2.6, 2.3, 0.9], false); // daun kuning belang
      roset(u, t, h, 16, 0.35, 0.034, [1.2, 1.5, 0.8], false);
    }
    if (jenis === 3) semak(u, t, h, 0.3, 90, { tinggi: 1.5, besar: 0.2, w: [1.5, 1.6, 0.8], jenis: [6, 7] });
  };

  // ---------- bangku besi hitam: rangka melengkung dan bilah memanjang ----------
  const bangku = (u, t, y, arahnya) => {
    const w = '#17191a',
      P = (d, s, h) => titik3(u + d * arahnya, t + s, y + h),
      sisi = [
        [0.3, 0.4],
        [0.12, 0.42],
        [-0.12, 0.42],
        [-0.24, 0.6],
        [-0.3, 0.86],
      ];
    for (const s of [-0.75, 0, 0.75]) {
      for (let i = 0; i < 4; i++) D.balok(P(sisi[i][0], s, sisi[i][1]), P(sisi[i + 1][0], s, sisi[i + 1][1]), 0.03, w);
      D.balok(P(0.26, s, 0.41), P(0.3, s, 0), 0.03, w);
      D.balok(P(-0.12, s, 0.42), P(-0.26, s, 0), 0.03, w);
    }
    for (let i = 0; i < 4; i++)
      for (const e of i === 3 ? [0, 0.33, 0.66, 1] : [0, 0.33, 0.66]) {
        const [d, h] = [0, 1].map(k => sisi[i][k] + (sisi[i + 1][k] - sisi[i][k]) * e);
        D.balok(P(d, -0.77, h + 0.015), P(d, 0.77, h + 0.015), 0.035, w, { h: 0.012 });
      }
    for (const s of [-0.75, 0.75]) D.balok(P(0.28, s, 0.62), P(-0.24, s, 0.64), 0.03, w);
    for (const s of [-0.75, 0.75]) D.balok(P(0.28, s, 0.62), P(0.27, s, 0.41), 0.03, w);
  };

  // ---------- serambi ----------
  function serambi() {
    const m = 3.9;
    // garis hitam di gambar ada di awal tiap 1,95 m; digeser supaya menyambung dengan garis di undakan
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 11; j++) {
        const Q = [
          [18.2 + i * 1.96, -11 + j * 2],
          [18.2 + (i + 1) * 1.96, -11 + j * 2],
          [18.2 + (i + 1) * 1.96, -9 + j * 2],
          [18.2 + i * 1.96, -9 + j * 2],
        ];
        S.bidang(
          Q.map(q => [...q, 0.06]),
          [0, 1, 0],
          [1.12, 1.11, 1.08],
          'ubinkrem',
          Q.map(([u, t]) => [(u - 18.2) / m, -(t + 0.18) / m]),
        );
      }
    // plafon kayu 3,68 m, tiga petak di antara balok krem; di tengah tiap petak ada bidang yang naik, berlis kayu lebih terang
    const [U0, U1, Y, N] = [17.05, 27.8, 3.68, 3.8],
      KREM = cat('#ddd6c6'),
      kayu = [1.2, 0.62, 0.4],
      papan = (u0, u1, t0, t1, y, k) =>
        S.kotak(u0, u1, t0, t1, y, y + 0.02, kayu.map(v => v * k), { b: 'bilahdalam', serat: 'u', muka: 'y', m: 1.6 }); // prettier-ignore
    for (const [i, c] of [-7.3, 0, 7.3].entries()) {
      const [t0, t1] = [c - 3.65, c + 3.65],
        [a, b, d, e] = [19.6, 25.4, c - 2.1, c + 2.1],
        k = 0.95 + 0.1 * undi(i, 50);
      papan(U0, a, t0, t1, Y, k);
      papan(b, U1, t0, t1, Y, k);
      papan(a, b, t0, d, Y, k);
      papan(a, b, e, t1, Y, k);
      papan(a, b, d, e, N, k * 1.06);
      const lis = { b: 'kayudalam', serat: 't' },
        w = [1.75, 1.15, 0.9];
      S.kotak(a - 0.05, a, d - 0.05, e + 0.05, Y - 0.02, N, w, lis);
      S.kotak(b, b + 0.05, d - 0.05, e + 0.05, Y - 0.02, N, w, lis);
      S.kotak(a, b, d - 0.05, d, Y - 0.02, N, w, { ...lis, serat: 'u' });
      S.kotak(a, b, e, e + 0.05, Y - 0.02, N, w, { ...lis, serat: 'u' });
      for (const u of [21, 24]) S.lampu(u, c, N, 0.1, 34);
      for (const u of [18.4, 26.6]) S.lampu(u, c + 1.2 * (undi(i, u) - 0.5), Y, 0.09, 30);
    }
    for (const t of [-3.65, 3.65, -10.9, 10.9]) S.kotak(U0, U1, t - 0.11, t + 0.11, Y - 0.16, Y + 0.05, KREM);
    S.kotak(U0 - 0.05, U0, -11, 11, Y - 0.1, 3.84, KREM);
  }

  // ---------- plaza ----------
  function plaza() {
    const BIBIR = '#6f6b64';
    // hamparan batu pecah lebih rendah di ujung barat, panggung papan andesit satu undakan di atasnya, lalu jalur ke serambi
    hampar('batupecah', 20.25, 28, -29, -26.6, LANTAI, 3);
    hampar('batupecah', 20.25, 28, -26.6, -26.1, LANTAI + 0.1, 3, { o: [1.1, 0.4] });
    tepi(20.25, 28, -26.6, -26.1, 0, LANTAI + 0.1, BIBIR);
    hampar('andesit', 20.25, 28, -26.1, -18.6, LANTAI + 0.17, 3.6, { putar: 1 });
    tepi(20.25, 28, -26.1, -18.6, 0, LANTAI + 0.17, BIBIR);
    hampar('andesit', 25.1, 28, -18.6, -11.2, LANTAI, 3.6, { o: [0.7, 0.3] });
    hampar('andesit', 28, 30.4, -13, 13, LANTAI, 3.6, { o: [0.2, 1.1] });
    hampar('andesit', 20.4, 25.1, -12.6, -11.2, LANTAI, 3.6, { putar: 1, o: [0.4, 0.9] });
    tepi(20.4, 28, -18.6, -11.2, 0, LANTAI, BIBIR);
    tepi(28, 30.4, -13, 13, 0, LANTAI, BIBIR);
    // kerikil di antara jalur dan bak tanaman
    S.kotak(20.4, 25.1, -18.6, -12.6, 0, 0.055, cat('#777268'), { b: 'tembok', muka: 'Y' });
    for (let i = 0; i < 5200; i++) {
      const u = 20.5 + 4.55 * undi(i, 61),
        t = -18.5 + 5.8 * undi(i, 62),
        r = 0.02 + 0.026 * undi(i, 63),
        a = 6.28 * undi(i, 64),
        v = 0.42 + 0.34 * undi(i, 65),
        q = [0, 1, 2, 3].map(j => {
          const e = a + j * 1.5708,
            k = r * (0.8 + 0.4 * undi(i, j, 66));
          return [u + k * Math.cos(e), t + k * Math.sin(e), 0.052 + (j % 2 ? 0.012 : 0.03)];
        });
      if (u < 22.95 && t > -17.95) continue; // di situ bak tanaman
      S.bidang(q, [0.25 * Math.cos(a), 1, 0.25 * Math.sin(a)], [0.52 * v, 0.49 * v, 0.44 * v], 'tembok');
    }
    // bak tanaman segi enam berdinding batu kali dan bertutup beton di kaki menara sudut
    const bak = [
        [18.3, -17.9],
        [21.9, -17.9],
        [22.8, -16.6],
        [22.8, -13.9],
        [21.6, -12.8],
        [18.3, -12.8],
      ],
      H = 0.55;
    for (let i = 0; i < 5; i++) {
      const [A, B] = [bak[i], bak[i + 1]],
        l = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l],
        ubin = [[0, 0], [l / 1.2, 0], [l / 1.2, H / 1.2], [0, H / 1.2]], // prettier-ignore
        dlm = p => [p[0] - n[0] * 0.18, p[1] - n[1] * 0.18];
      S.bidang([[...A, 0], [...B, 0], [...B, H], [...A, H]], [n[0], 0, n[1]], cat('#8a857b'), 'batukali', ubin); // prettier-ignore
      S.bidang([[...dlm(B), 0], [...dlm(A), 0], [...dlm(A), H], [...dlm(B), H]], [-n[0], 0, -n[1]], cat('#5d5a53'), 'tembok'); // prettier-ignore
      const C = dlm(A).map((v, k) => (v + A[k]) / 2),
        E = dlm(B).map((v, k) => (v + B[k]) / 2);
      S.batang([...C, H + 0.03], [...E, H + 0.03], 0.27, cat('#a9a69a'), 'tembok', 0.08);
    }
    S.bidang(bak.map(p => [...p, H - 0.12]), [0, 1, 0], cat('#4a3a2c'), 'tembok'); // prettier-ignore
    kebun(18.6, 22.3, -17.5, -13.2, H - 0.1, 16);
    // tanaman rapat di kiri jalur, dari panggung sampai depan serambi, dan di balik tembok rendah
    kebun(28.5, 31.6, -25.5, -14, 0.03, 13);
    kebun(18.6, 19.9, -26.5, -19.4, 0.03, 13);
    for (const [u, t, n] of [
      [29.6, -15.6, 40],
      [30.6, -19.8, 34],
      [28.9, -23.7, 30],
      [19.2, -21.7, 34],
    ])
      roset(u, t, 0.05, n, 0.95, 0.03, [1.5, 1.35, 0.85], false);
    for (const [u, t, j, r] of [
      [24.75, -13.1, 1, 0.22],
      [24.7, -15.3, 1, 0.2],
      [24.8, -17.7, 2, 0.21],
      [20.75, -25.5, 0, 0.23],
      [20.8, -19.2, 3, 0.2],
      [21.3, -18.95, 2, 0.17],
      [27.6, -19, 3, 0.2],
    ])
      pot(u, t, t < -18.6 ? LANTAI + 0.17 : t > -12.6 ? LANTAI : 0.055, j, r);
    bangku(20.85, -23.4, LANTAI + 0.17, 1);
    bangku(20.85, -21.4, LANTAI + 0.17, 1);
    bangku(27.45, -23, LANTAI + 0.17, -1);
  }

  // ---------- aula: lantai epoksi hijau yang sudah tergores, gording memanjang, dan lembar tembus cahaya dilihat dari bawah ----------
  function aula(y) {
    hampar('lantaihijau', -13.98, 13.98, 18.96, 42.4, 0.146, 7, { w: [0.82, 0.68, 0.6] });
    for (let i = 0; i <= 24; i++) {
      const u = -12.4 + (24.8 * i) / 24,
        h = i % 2 ? (y((i - 1) / 2) + y((i + 1) / 2)) / 2 : y(i / 2);
      D.balok(titik3(u, 18.6, h - 0.05), titik3(u, 42.5, h - 0.05), 0.05, '#676b6b', { h: 0.08 });
    }
    // langit yang menembus lembar plastiknya jauh lebih terang daripada ruangnya
    for (let i = 4; i < 8; i++)
      for (let j = 0; j < 12; j++) {
        const [a, b] = [i, i + 1].map(v => -12.4 + (24.8 * v) / 12),
          [c, d] = [j, j + 1].map(v => 18.65 + (23.8 * v) / 12),
          k = 0.86 + 0.2 * undi(i, j, 70);
        S.bidang(
          [
            [a + 0.03, c + 0.012, y(i) - 0.012],
            [b - 0.03, c + 0.012, y(i + 1) - 0.012],
            [b - 0.03, d - 0.012, y(i + 1) - 0.012],
            [a + 0.03, d - 0.012, y(i) - 0.012],
          ],
          [0, -1, 0],
          [1.5 * k, 1.36 * k, 1.2 * k],
          'nyala',
        );
      }
  }
  // pengganti rumpun sederhana masjid-rincian.js: pakis menjuntai dan perdu berdaun lebar di pot. Letaknya di denah kampus
  const semai = (x, z, y, daun, r) => {
    const [a, b] = [x + 675.8, z - 409.5],
      [u, t] = [a * 0.934 + b * 0.358, b * 0.935 - a * 0.355];
    if (y > 0.5) return semak(u, t, y + 0.1, r * 0.75, daun * 9, { tinggi: 1.15, besar: 0.27, w: [1.35, 1.4, 0.75], jenis: [6, 6, 7, 4] }); // prettier-ignore
    roset(u, t, y, daun * 4, r * 1.15, 0.045, [1.25, 1.45, 0.8], false);
    semak(u, t, y, r * 0.5, daun * 4, { tinggi: 0.8, besar: 0.15, w: [1.1, 1.25, 0.8] });
  };
  return { semai, serambi, plaza, aula, semak, kebun, roset, pot };
}
