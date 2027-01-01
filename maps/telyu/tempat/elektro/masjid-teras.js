// Teras Masjid Syamsul Ulum untuk Tinggi dan Ultra: serambi ubin krem berplafon kayu, plaza batu andesit dengan bak dan pot tanaman,
// bangku besi, kisi bintang yang halus, serta lantai dan gording aula. HP dan Ringan memakai bentuk sederhana di masjid.js.
//   bahanTeras(T, K, foto)       bahan lantai, daun, dan kisi; dipanggil bahanSalat di masjid-salat.js
//   const E = teras({ D, F, msu, titik3, undi, S });   S = salat(…) dari masjid-salat.js, dipakai alat gambarnya
//   E.serambi(), E.pipi(), E.tiang(), E.plaza(), E.aula(y), E.pagar(u0, u1, t0, t1, y0, y1), E.semak(u, t, y, r, n), E.pot(u, t, y, jenis)
// Bentuk dan warnanya dari foto 360. Letak pot dan daun kira-kira. Gambar lantainya dibuat alat/bahan/teras.py dan hijau.py.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';
import { bahanVip } from './masjid-vip.js';
import { bahanHijau } from './masjid-hijau.js';
import { bahanWudu } from './masjid-wudu.js';
import { bahanTaman, taman } from './masjid-taman.js';
import { undi as acak } from '../../perkakas/fasad.js';

// plafon kayu: sepuluh papan selebar 12 cm bersela tipis, ronanya berlainan tiap papan; satu gambar 1,2 m
export function papanPlafon(T) {
  const N = 512,
    k = document.createElement('canvas');
  k.width = k.height = N;
  const g = k.getContext('2d'),
    h = N / 10;
  for (let j = 0; j < 10; j++) {
    const v = 0.76 + 0.24 * acak(j, 3, 90),
      m = 0.94 + 0.12 * acak(j, 5, 90);
    g.fillStyle = `rgb(${(250 * v) | 0},${(236 * v * m) | 0},${(222 * v * m) | 0})`;
    g.fillRect(0, j * h, N, h);
    for (let i = 0; i < 26; i++) {
      // serat memanjang
      g.fillStyle = `rgba(${acak(i, j, 91) > 0.4 ? '60,25,10' : '255,230,200'},${0.03 + 0.07 * acak(j, i, 92)})`;
      g.fillRect(0, (j + 0.04 + 0.9 * acak(i, j, 93)) * h, N, 1 + 2.5 * acak(i, j, 94));
    }
    g.fillStyle = 'rgba(28,14,8,.82)';
    g.fillRect(0, (j + 1) * h - 2.6, N, 2.6);
    g.fillStyle = 'rgba(255,225,190,.16)';
    g.fillRect(0, j * h, N, 1.6);
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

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
  g.lineWidth = L * 0.06; // bilahnya selebar di foto 774: yang padat lebih luas daripada lubangnya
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

// sisi bawah atap aula (foto 910 dan 920): lembar krem abu berusuk tiap 25 cm, rusuknya bergaris kotor dan ada karat di beberapa tempat.
// Satu gambar 2 m searah rusuk-rusuknya berjajar dan 4 m sepanjang rusuk
function bawahAtap(T) {
  const N = 1024,
    k = document.createElement('canvas');
  k.width = k.height = N;
  const g = k.getContext('2d'),
    M = N / 8;
  for (let i = 0; i < 8; i++) {
    const v = 0.94 + 0.12 * acak(i, 2, 140);
    g.fillStyle = `rgb(${(176 * v) | 0},${(172 * v) | 0},${(156 * v) | 0})`;
    g.fillRect(i * M, 0, M, N);
  }
  // kusam bercak lebar, diulang di tepi supaya sambungannya tidak tampak
  for (let i = 0; i < 90; i++) {
    const [a, b, r] = [N * acak(i, 1, 141), N * acak(i, 2, 141), 50 + 130 * acak(i, 3, 141)];
    for (const x of [a, a - N, a + N])
      for (const y of [b, b - N, b + N]) {
        const w = g.createRadialGradient(x, y, 0, x, y, r);
        w.addColorStop(0, acak(i, 4, 141) > 0.4 ? 'rgba(92,84,70,.12)' : 'rgba(226,224,212,.12)');
        w.addColorStop(1, 'rgba(130,125,110,0)');
        g.fillStyle = w;
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
  }
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * M;
    for (let j = 0; j < 32; j++) {
      // jelaga di samping rusuk, tebalnya berubah sepanjang lembar
      const l = 5 + 15 * acak(i, j >> 1, 142) * acak(j >> 2, i, 143),
        w = g.createLinearGradient(x - l, 0, x + l, 0);
      w.addColorStop(0, 'rgba(66,58,48,0)');
      w.addColorStop(0.5, `rgba(66,58,48,${(0.3 + 0.4 * acak(i, j >> 1, 144)).toFixed(2)})`);
      w.addColorStop(1, 'rgba(66,58,48,0)');
      g.fillStyle = w;
      g.fillRect(x - l, (j * N) / 32, 2 * l, N / 32 + 1);
    }
    g.fillStyle = 'rgba(58,52,45,.75)';
    g.fillRect(x - 2.5, 0, 5, N);
    g.fillStyle = 'rgba(232,229,216,.5)';
    g.fillRect(x + 3, 0, 3, N);
    if (acak(i, 9, 145) > 0.55) {
      const y = N * 0.8 * acak(i, 5, 145);
      g.fillStyle = 'rgba(134,82,38,.5)';
      g.fillRect(x - 5, y, 9, 30 + 80 * acak(i, 6, 145));
    }
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return new T.MeshStandardMaterial({
    map: t,
    vertexColors: true,
    roughness: 0.6,
    color: new T.Color(0.27, 0.27, 0.285),
  });
}

export function bahanTeras(T, K, foto) {
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  K.BAHAN.kisi = ['kisimasjid', kisiBintang(T), 0.4];
  K.BAHAN.andesit = ['andesit', std({ map: foto(T, 'andesit.webp', [104, 101, 96]), roughness: 0.86 }), 3.6];
  K.BAHAN.batupecah = ['batupecah', std({ map: foto(T, 'pecah.webp', [104, 101, 90]), roughness: 0.92 }), 3];
  bahanHijau(T, K, foto);
  K.BAHAN.bawahatap = ['bawahatap', bawahAtap(T), 2];
  K.BAHAN.ubinkrem = [
    'ubinkrem',
    bahanDalam(T, std({ map: foto(T, 'krem.webp', [188, 183, 174]), roughness: 0.25 }), { lantai: 1, kasar: 0.009 }),
    3.9,
  ];
  K.BAHAN.dauntaman = [
    'dauntaman',
    std({
      color: new T.Color(1.15, 1, 1.7),
      map: K.BAHAN.daundalam[1].map,
      alphaTest: 0.45,
      side: T.DoubleSide,
      roughness: 0.95,
      envMapIntensity: 0.5,
    }),
    1,
  ];
  bahanTaman(T, K, foto);
  bahanVip(T, K);
  bahanWudu(T, K);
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
  // pagar tanaman yang dipangkas: inti gelap, di luarnya daun kecil rapat
  const pagar = (a, b, c, d, y0, y1) => {
    S.kotak(a + 0.09, b - 0.09, c + 0.09, d - 0.09, y0, y1 - 0.1, cat('#22301a'), { b: 'tembok', muka: 'uUtTY' });
    const [A, B, H] = [b - a, d - c, y1 - y0],
      luas = [B * H, B * H, A * H, A * H, A * B],
      N = Math.round(330 * luas.reduce((x, v) => x + v));
    for (let i = 0; i < N; i++) {
      let q = undi(i, a, 100) * luas.reduce((x, v) => x + v),
        s = 0;
      while (q > luas[s] && s < 4) q -= luas[s++];
      const [x, v, w] = [undi(i, c, 101), undi(i, d, 102), 0.09 * undi(i, b, 103)],
        gel = 0.05 * Math.sin(v * 9 + x * 5),
        P = [
          [a + w + gel, c + B * x, y0 + H * v],
          [b - w - gel, c + B * x, y0 + H * v],
          [a + A * x, c + w, y0 + H * v],
          [a + A * x, d - w, y0 + H * v],
          [a + A * x, c + B * v, y1 - w + gel],
        ][s],
        k = (0.55 + 0.75 * undi(i, 104, a)) * (s === 4 ? 1.25 : 0.6 + 0.6 * v) * (1.25 - 4 * w),
        r = [Math.PI, 0, -Math.PI / 2, Math.PI / 2, 6.28 * undi(i, 105, a)][s] + 1.8 * (undi(i, 106, c) - 0.5),
        l = 0.055 + 0.035 * undi(i, 107, d);
      helai(P, r, s === 4 ? 0.35 : 0.5 * undi(i, 108, a) - 0.25, l, l * 0.36, 4 + (i % 4), [1.05 * k, 1.3 * k, 0.7 * k], 0.4); // prettier-ignore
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
        tegak ? 4 : 5,
        tegak ? 0.7 : 0.45,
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

  const hijau = taman({ D, titik3, undi });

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
          Q.map(([u, t]) => [(u - 18.2) / m, -(t + 0.88) / m]),
        );
      }
    // plafon kayu 3,68 m, tiga petak di antara balok krem; di tengah tiap petak ada bidang yang naik, berlis kayu lebih terang
    const [U0, U1, Y, N] = [17.05, 27.8, 3.68, 3.8],
      KREM = cat('#ddd6c6'),
      BALOK = KREM.map(v => v * 1.5), // secerah kayu di sebelahnya, yang warnanya juga dikalikan
      kayu = [1.2, 0.62, 0.4],
      papan = (u0, u1, t0, t1, y, k) =>
        S.kotak(u0, u1, t0, t1, y, y + 0.02, kayu.map(v => v * k), { b: 'bilahdalam', serat: 'u', muka: 'y', m: 1.2 }); // prettier-ignore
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
    for (const t of [-3.65, 3.65, -10.9, 10.9]) S.kotak(U0, U1, t - 0.11, t + 0.11, Y - 0.16, Y + 0.05, BALOK);
    S.kotak(U0 - 0.05, U0, -11, 11, Y - 0.1, 3.84, BALOK);
  }

  // pipi batu gelap bertutup krem di kedua sisi tangga utara
  function pipi() {
    const GELAP = cat('#454b44'),
      KREM = cat('#ddd6c6'),
      atas = d => 1.14 - 0.42 * d;
    for (const [t0, t1] of [
      [5.17, 5.42],
      [-0.1, 0.15],
    ]) {
      const [a, b] = [16.8, 18.75],
        uv = [[0, 0], [0.5, 0], [0.5, 0.7], [0, 0.7]]; // prettier-ignore
      for (const [t, s] of [
        [t0, -1],
        [t1, 1],
      ])
        S.bidang(
          [
            [a, t, 0],
            [b, t, 0],
            [b, t, atas(b - a)],
            [a, t, atas(0)],
          ],
          [0, 0, s],
          GELAP,
          'batukali',
          [
            [0, 0],
            [3.6, 0],
            [3.6, 0.7],
            [0, 2.4],
          ],
        );
      S.bidang([[b, t0, 0], [b, t1, 0], [b, t1, atas(b - a)], [b, t0, atas(b - a)]], [1, 0, 0], GELAP, 'batukali', uv); // prettier-ignore
      S.batang(
        [a, (t0 + t1) / 2, atas(0) + 0.03],
        [b + 0.05, (t0 + t1) / 2, atas(b - a) + 0.01],
        0.33,
        KREM,
        'catdalam',
        0.07,
      );
    }
  }
  // tiang abu di garis sekat, berkepala kayu, dengan lampu bola menghadap selasar
  function tiang() {
    const ABU = cat('#868d95'),
      KAYU = [1.9, 1.15, 0.8],
      LIS = [1.7, 0.92, 0.58];
    // lantai batu hitam: ubinnya melintang lorong dan sejajar dinding
    for (const [u0, u1, t0, t1, melintang] of [
      [13.6, 16.75, -11, 11, 1],
      [-16.75, -13.6, -11, 11, 1],
      [-11, 11, 13.6, 16.75, 0],
    ]) {
      const P = [[u0, t0], [u1, t0], [u1, t1], [u0, t1]]; // prettier-ignore
      S.bidang(
        P.map(([u, t]) => [u, t, 1.014]),
        [0, 1, 0],
        cat('#8a807d'),
        'batuhitam',
        P.map(([u, t]) => (melintang ? [u / 2.4, t / 2.4] : [t / 2.4 + 0.37, u / 2.4 + 0.21])),
      );
    }
    // plafon papan selasar searah lorongnya, tiap jalur beda rona, dan lis kayu berprofil di atas sekat
    const f = { u: (s, d) => [d, s], t: (s, d) => [s, d], v: (s, d) => [-d, s] };
    for (const [n, p] of Object.entries(f))
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 6; j++) {
          const [A, B] = [p(-11 + j * (22 / 6), 13.6 + i * 0.79), p(-11 + (j + 1) * (22 / 6), 13.6 + (i + 1) * 0.79)],
            k = 0.88 + 0.26 * undi(i, j, n === 'u' ? 1 : n === 't' ? 2 : 3);
          S.kotak(
            Math.min(A[0], B[0]),
            Math.max(A[0], B[0]),
            Math.min(A[1], B[1]),
            Math.max(A[1], B[1]),
            4.05,
            4.058,
            [1.5 * k, 1.2 * k, 0.9 * k],
            { b: 'bilahdalam', serat: n === 't' ? 't' : 'u', muka: 'y', m: 1.2 },
          );
        }
    for (const p of Object.values(f))
      for (const [d0, d1, y0, y1] of [
        [13.64, 13.76, 3.94, 4.05],
        [13.64, 13.71, 3.87, 3.94],
        [16.62, 16.76, 3.98, 4.05],
      ]) {
        const [A, B] = [p(-11, d0), p(11, d1)];
        S.kotak(Math.min(A[0], B[0]), Math.max(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[1], B[1]), y0, y1, LIS, {
          b: 'kayudalam',
          serat: p === f.t ? 'u' : 't',
        });
      }
    // tiang luar selasar: krem, bagian bawahnya bercat abu (foto 930), muka yang menghadap selasar biru abu
    for (const e of [-10.8, -5.5, 0, 5.5, 10.8])
      for (const p of Object.values(f)) {
        const [A, B] = [p(e - 0.252, 16.5), p(e + 0.252, 16.78)],
          [u0, u1, t0, t1] = [Math.min(A[0], B[0]), Math.max(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[1], B[1])],
          dalam = p === f.t ? 't' : p === f.u ? 'u' : 'U',
          sisi = p === f.t ? 'uU' : 'tT';
        S.kotak(u0, u1, t0, t1, 1.95, 4.05, cat('#ddd6c6'), { muka: sisi });
        S.kotak(u0, u1, t0, t1, 1, 1.95, cat('#747b80'), { muka: sisi });
        S.kotak(u0, u1, t0, t1, 1, 4.05, cat('#66717a'), { muka: dalam });
      }
    for (const e of [-5.5, 0, 5.5])
      for (const f of [(s, d) => [d, s], (s, d) => [s, d], (s, d) => [-d, s]]) {
        const blok = (r, d0, d1, y0, y1, w, o) => {
            const [A, B] = [f(e - r, d0), f(e + r, d1)],
              urut = (x, z) => [Math.min(x, z), Math.max(x, z)];
            S.kotak(...urut(A[0], B[0]), ...urut(A[1], B[1]), y0, y1, w, o);
          },
          kepala = { b: 'kayudalam', serat: 'y' };
        blok(0.2, 13.38, 13.86, 1, 3.72, ABU);
        blok(0.23, 13.34, 13.92, 3.6, 3.76, KAYU, kepala);
        blok(0.29, 13.28, 14.02, 3.76, 4.06, KAYU, kepala);
        const [x, , z] = titik3(...f(e, 14.02), 0);
        S.batang([...f(e, 13.84), 3.12], [...f(e, 14.02), 3.12], 0.04, cat('#5a5f62'));
        const m = 8,
          k = f => -1.2 + (2.75 * f) / m; // bola yang bawahnya terpotong dudukan
        for (let i = 0; i < m; i++)
          D.tabung(
            x,
            z,
            0.14 * Math.cos(k(i)),
            3.14 + 0.14 * Math.sin(k(i)),
            3.14 + 0.14 * Math.sin(k(i + 1)),
            '#f7f4ea',
            { n: 18, r1: 0.14 * Math.cos(k(i + 1)), b: 'catdalam', tutup: false },
          );
      }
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
    hampar('kerikil', 20.4, 25.1, -18.6, -12.6, 0.06, 1.5, { w: [1.5, 1.46, 1.38] });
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
    hijau.plaza(H - 0.12);
    hijau.barat();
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
    hampar('lantaiaula', -13.98, 13.98, 18.96, 42.4, 0.146, 7, { w: [0.86, 0.66, 0.6] });
    // sisi bawah lembar atap yang tidak tembus cahaya, dan kedua tritisannya
    const n = 12,
      lembar = (a, b, ya, yb, l) => {
        // tiap lembar selebar empat rusuk kusamnya sendiri, sebagian lebih cokelat (foto 895 dan 910)
        for (let j = 0; j < 24; j++) {
          const [c, d] = [18.6 + j, Math.min(42.5, 19.6 + j)],
            P = [[a, c, ya], [b, c, yb], [b, d, yb], [a, d, ya]], // prettier-ignore
            k = 0.74 + 0.42 * undi(j, a > 0 ? 1 : 2, 341) + 0.1 * undi(j, a, 342),
            m = 0.14 * undi(j, a > 0 ? 3 : 4, 343) ** 2;
          S.bidang(
            P.map(([u, t, h]) => [u, t, h - 0.03]),
            [(yb - ya) / (b - a), -1, 0],
            [k, k * (1 - m * 0.6), k * (1 - m)],
            'bawahatap',
            [[c / 2, l], [c / 2, l + Math.hypot(b - a, yb - ya) / 4], [d / 2, l + Math.hypot(b - a, yb - ya) / 4], [d / 2, l]], // prettier-ignore
          );
        }
      };
    for (let i = 0; i < n; i++)
      if (Math.abs(i + 0.5 - n / 2) >= n / 6)
        lembar(-12.4 + (24.8 * i) / n, -12.4 + (24.8 * (i + 1)) / n, y(i), y(i + 1), i * 0.6);
    lembar(-14.9, -11.9, 3.5, 4.5, 0.3);
    lembar(11.9, 14.9, 4.5, 3.5, 0.8);
    for (let i = 0; i <= 24; i++) {
      const u = -12.4 + (24.8 * i) / 24,
        h = i % 2 ? (y((i - 1) / 2) + y((i + 1) / 2)) / 2 : y(i / 2);
      D.balok(titik3(u, 18.6, h - 0.05), titik3(u, 42.5, h - 0.05), 0.05, '#8b867b', { h: 0.08 });
    }
    // layar besar yang tergantung di balok muka, menutup separuh jendela petak kedua dari selatan
    S.kotak(-5, -0.8, 17.02, 17.3, 4.42, 7, cat('#35303a'), { b: 'tembok' });
    S.kotak(-5.05, -0.75, 17.3, 17.33, 4.37, 4.43, cat('#1c1b1e'), { b: 'tembok' });
    for (const u of [-5.03, -0.77])
      S.kotak(u - 0.03, u + 0.03, 17.28, 17.33, 4.4, 7.03, cat('#1c1b1e'), { b: 'tembok' });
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
          [0.72 * k, 0.66 * k, 0.62 * k],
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
  return { hijau, hampar, semai, pagar, pipi, tiang, serambi, plaza, aula, semak, roset, pot };
}
