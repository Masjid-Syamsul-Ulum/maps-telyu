// Taman di halaman Masjid Syamsul Ulum untuk Tinggi dan Ultra: hamparan daun rapat, pakis, pakis sarang burung, dan puring merah.
//   bahanTaman(T, K, foto)   bahan daunnya; dipanggil bahanTeras di masjid-teras.js
//   const E = taman({ D, msu, titik3, undi });  E.barat();  E.plaza();  E.hamparan(b, u0, u1, t0, t1, y, tinggi)
// Jenis dan letaknya dari foto halaman. Daunnya foto CC0, lihat alat/bahan/taman.py. HP dan Ringan tidak memuatnya.
// daun di foto hijau segar, lebih terang daripada foto sumbernya
const SEGAR = [1.3, 1.36, 1.2];
export function bahanTaman(T, K, foto) {
  // tanpa kilap: hamparan daun sungguhan tidak memutih waktu dilihat rata melawan matahari
  const std = o =>
    new T.MeshPhysicalMaterial({
      vertexColors: true,
      specularIntensity: 0,
      roughness: 1,
      envMapIntensity: 0,
      color: new T.Color(...SEGAR),
      ...o,
    });
  K.BAHAN.helaian = [
    'helaian',
    std({ map: foto(T, 'helaian.webp', [84, 122, 52]), alphaTest: 0.4, side: T.DoubleSide, roughness: 0.85 }),
    1,
  ];
  K.BAHAN.rimbun = ['rimbun', std({ map: foto(T, 'rimbun.webp', [66, 104, 36]) }), 1.5];
  K.BAHAN.serasah = ['serasah', std({ map: foto(T, 'serasah.webp', [96, 74, 54]), color: 0xffffff }), 2.3];
  K.BAHAN.tanahmerah = ['tanahmerah', std({ map: foto(T, 'tanahmerah.webp', [118, 88, 69]), color: 0xffffff }), 2.6];
  K.BAHAN.kerikil = ['kerikil', std({ map: foto(T, 'kerikil.webp', [112, 108, 100]), color: 0xffffff }), 1.5];
  K.BAHAN.rumpun = ['rumpun', std({ map: foto(T, 'rumpun.webp', [48, 76, 34]) }), 1.3];
}

export function taman({ D, titik3, undi }) {
  const arah = (u, y, t) => [0.934 * u - 0.355 * t, y, 0.358 * u + 0.935 * t],
    TAU = Math.PI * 2;
  // helai yang melengkung. kol: 0 dan 7 pakis, 1 sarang burung, 2 pita, 3 pita bertepi pucat, 4 lonjong, 5 bergerigi, 6 jelatang
  const helai = (p, a, n, l, b, kol, w, jatuh = 0.5, seg = 3, lipat = 0) => {
    const [c, s] = [Math.cos(a), Math.sin(a)],
      d = Math.sqrt(Math.max(0, 1 - n * n)),
      q = e => [p[0] + c * d * l * e, p[1] + s * d * l * e, p[2] + n * l * e - jatuh * l * e * e];
    for (let i = 0; i < seg; i++) {
      const e = [i / seg, (i + 1) / seg],
        [A, B] = e.map(q),
        turun = Math.max(-0.9, Math.min(0.9, n - 2 * jatuh * e[0]));
      // daun pot yang dilihat dekat: dua belah yang menekuk di tulang tengahnya, menyempit di pangkal dan ujung
      if (lipat) {
        const L = e.map(v => b * (0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, v * 1.5 + 0.1)))),
          gelap = e.map(v => 0.45 + 0.55 * Math.min(1, v * 1.7));
        for (const k of [-1, 1])
          D.bidang(
            'helaian',
            [
              [...A.slice(0, 2), A[2] - lipat * b],
              [A[0] + k * s * L[0], A[1] - k * c * L[0], A[2]],
              [B[0] + k * s * L[1], B[1] - k * c * L[1], B[2]],
              [...B.slice(0, 2), B[2] - lipat * b],
            ].map(v => titik3(...v)),
            arah(-c * turun * 0.7 - k * s * lipat, 1, -s * turun * 0.7 + k * c * lipat),
            w,
            {
              uv: [
                [0.5, e[0]],
                [0.5 + k / 2, e[0]],
                [0.5 + k / 2, e[1]],
                [0.5, e[1]],
              ].map(([x, y]) => [(kol + 0.01 + 0.98 * x) / 8, 0.004 + 0.992 * y]),
              gelap: [gelap[0] * 0.8, gelap[0], gelap[1], gelap[1] * 0.8],
            },
          );
        continue;
      }
      D.bidang(
        'helaian',
        [
          [A[0] - s * b, A[1] + c * b, A[2]],
          [A[0] + s * b, A[1] - c * b, A[2]],
          [B[0] + s * b, B[1] - c * b, B[2]],
          [B[0] - s * b, B[1] + c * b, B[2]],
        ].map(v => titik3(...v)),
        arah(-c * turun * 0.7, 1, -s * turun * 0.7),
        w,
        {
          uv: [
            [0, e[0]],
            [1, e[0]],
            [1, e[1]],
            [0, e[1]],
          ].map(([x, y]) => [(kol + 0.01 + 0.98 * x) / 8, 0.004 + 0.992 * y]),
          gelap: [e[0], e[0], e[1], e[1]].map(v => 0.42 + 0.58 * Math.min(1, v * 1.7)),
        },
      );
    }
  };
  const gelombang = (u, t) =>
    0.5 +
    0.22 * Math.sin(u * 2.3 + 1.7 * Math.sin(t * 1.1)) +
    0.18 * Math.sin(t * 3.1 + u * 0.9) +
    0.1 * Math.sin(u * 5.7 - t * 4.3);
  // satu rumpun kecil. Jenisnya: pita = ruellia, belang = lili paris, lonjong dan gerigi = penutup tanah berdaun kecil
  const serumpun = (u, t, y, jenis, l, w) => {
    const daunan = jenis === 'lonjong' || jenis === 'gerigi',
      n = daunan ? 15 : jenis === 'belang' ? 13 : 9;
    for (let i = 0; i < n; i++) {
      const q = undi(i, u, 206),
        a = i * 2.39996 + TAU * undi(u, t, 204),
        k = 0.62 + 0.62 * undi(i, t, 203),
        W = [w[0] * k * (0.92 + 0.3 * undi(t, i, 205)), w[1] * k, w[2] * k];
      if (daunan) {
        // daun kecil di tangkai yang menyebar: makin ke tengah makin tinggi
        const e = Math.sqrt((i + 0.5) / n),
          r = 0.17 * e + 0.05 * q;
        helai([u + r * Math.cos(a), t + r * Math.sin(a), y + l * (1.05 - 0.75 * e * e) * (0.7 + 0.5 * q)], a + q - 0.5, 0.5 - 0.6 * e + 0.3 * q,
          0.085 + 0.055 * undi(i, t, 207), jenis === 'gerigi' ? 0.036 : 0.021, jenis === 'gerigi' ? 5 + (i & 1) : 4, W, 0.35, 1); // prettier-ignore
      } else
        helai([u + 0.05 * Math.cos(a), t + 0.05 * Math.sin(a), y], a, jenis === 'belang' ? 0.35 + 0.5 * q : 0.5 + 0.48 * q,
          l * (0.75 + 0.6 * undi(i, t, 207)), jenis === 'belang' ? 0.013 : 0.019,
          jenis === 'belang' ? 3 : 2, W, jenis === 'belang' ? 0.75 : 0.5, 2); // prettier-ignore
    }
  };
  // bedeng yang tumbuhnya tidak rata: daun rapat hanya di gerumbul, di sela-selanya tanah berserasah tampak.
  // penuh 0..1 = berapa banyak tanahnya yang tertutup; tiap jenis mengelompok sendiri-sendiri
  const hamparan = (
    b,
    u0,
    u1,
    t0,
    t1,
    y,
    tinggi,
    { w = [1, 1, 1], rapat = 13, penuh = 0.8, jenis = ['lonjong', 'gerigi'] } = {},
  ) => {
    const m = b === 'rimbun' ? 1.1 : 1.2,
      nu = Math.ceil((u1 - u0) / 0.28),
      nt = Math.ceil((t1 - t0) / 0.28),
      // 0 = tanah terbuka, 1 = tengah gerumbul; habis tak beraturan di tepi bedeng
      lebat = (u, t) => {
        const g = 0.45 * gelombang(u * 1.7 + 3, t * 1.7),
          e = Math.min(u - u0, u1 - u, t - t0, t1 - t) - g;
        return Math.min(
          1,
          e / 0.35 + 0.35,
          (gelombang(u * 0.8, t * 0.8) + 0.35 * gelombang(u * 2.9, t * 3.3) - 1.2 + penuh) * 3.2,
        );
      },
      P = (i, j) => {
        const u = u0 + ((u1 - u0) * i) / nu,
          t = t0 + ((t1 - t0) * j) / nt,
          f = lebat(u, t);
        return [u, t, f <= 0 ? -0.06 : tinggi * 0.5 * f * (0.45 + gelombang(u * 2, t * 2)), f];
      };
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nt; j++) {
        const Q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
        if (Q.every(q => q[3] <= 0)) continue;
        const du = Q[0][2] + Q[3][2] - Q[1][2] - Q[2][2],
          dt = Q[0][2] + Q[1][2] - Q[2][2] - Q[3][2];
        D.bidang(
          b,
          Q.map(([u, t, z]) => titik3(u, t, y + z)),
          arah(du / 2.6, 1, dt / 2.6),
          w.map(v => v * 0.8),
          { uv: Q.map(([u, t]) => [u / m, t / m]), gelap: Q.map(q => 0.3 + 0.55 * Math.min(1, Math.max(0, q[3]))) },
        );
      }
    const N = Math.round((u1 - u0) * (t1 - t0) * rapat);
    for (let i = 0; i < N; i++) {
      const u = u0 + (u1 - u0) * undi(i, u0, 201),
        t = t0 + (t1 - t0) * undi(i, t0, 202),
        f = lebat(u, t) + 0.25 * undi(i, u1, 208); // satu dua tumbuh lepas di luar gerumbulnya
      if (f < 0.12) continue;
      const z = Math.max(0, f) * tinggi * 0.5 * (0.45 + gelombang(u * 2, t * 2)),
        j =
          jenis[
            Math.floor(
              Math.min(
                0.999,
                Math.max(0, gelombang(u * 0.45 + 9, t * 0.5) * 1.5 - 0.25 + 0.3 * (undi(i, t1, 209) - 0.5)),
              ) * jenis.length,
            )
          ];
      serumpun(
        u,
        t,
        y + Math.max(-0.02, z - 0.08),
        j,
        tinggi * (0.55 + 0.55 * undi(i, u0, 210)) * (0.6 + 0.4 * Math.min(1, f)),
        w,
      );
    }
  };
  // pakis: pelepah menyirip yang memancar lalu merunduk
  const pakis = (u, t, y, n, l) => {
    for (let i = 0; i < n; i++) {
      const k = 0.85 + 0.6 * undi(i, u, 211);
      helai(
        [u, t, y],
        i * 2.39996 + TAU * undi(u, t),
        0.55 + 0.4 * undi(i, t, 212),
        l * (0.7 + 0.45 * undi(t, i, 213)),
        l * 0.13,
        0,
        [1.15 * k, 1.2 * k, 0.8 * k],
        0.62,
        5,
      );
    }
  };
  // pakis sarang burung: daun lebar mengilap yang tegak melingkar
  const sarang = (u, t, y, n, l) => {
    for (let i = 0; i < n; i++) {
      const e = (i + 0.5) / n,
        k = 0.8 + 0.4 * undi(i, u, 221);
      helai(
        [u, t, y],
        i * 2.39996 + TAU * undi(u, t),
        0.92 - 0.5 * e,
        l * (0.75 + 0.35 * undi(i, t, 222)),
        l * 0.085,
        1,
        [k * (e > 0.92 ? 1.6 : 1), k, 0.85 * k],
        0.42,
        6,
      );
    }
  };
  // puring dan hanjuang: roset daun merah muda sampai merah tua di atas batang pendek
  const puring = (u, t, y, H, n, l, w) => {
    D.balok(titik3(u, t, y), titik3(u + 0.04, t, y + H), 0.03, '#5d4c3a');
    for (let i = 0; i < n; i++) {
      const k = 0.65 + 0.7 * undi(i, u, 231);
      helai(
        [u + 0.03, t, y + H - 0.12 + 0.16 * undi(i, 232, t)],
        i * 2.39996,
        0.25 + 0.65 * undi(i, t, 233),
        l * (0.7 + 0.4 * undi(t, i, 234)),
        l * 0.12,
        2,
        w.map(v => v * k),
        0.55,
        4,
      );
    }
  };
  // letak merata di petak, dengan undian dari letaknya
  const sebar = (u0, u1, t0, t1, n, f) => {
    for (let i = 0; i < n; i++)
      f(u0 + (u1 - u0) * ((i * 0.7548777 + undi(u0, t0, 241)) % 1), t0 + (t1 - t0) * ((i * 0.5698403 + 0.31) % 1), i);
  };

  // bedeng di kaki dinding kiblat: penutup tanah lebat, pakis di tepi jalan, puring di kaki menara barat daya
  function barat() {
    hamparan('rimbun', 5.9, 17.5, -23.8, -18, 0.05, 0.3, { penuh: 0.9 });
    hamparan('rimbun', -18.2, -5.1, -25.3, -18, 0.04, 0.42, { penuh: 0.95 });
    sebar(-17.6, -5.6, -24.9, -20.4, 34, (u, t) => pakis(u, t, 0.4, 24, 0.7 + 0.22 * undi(u, t, 242)));
    sebar(6.6, 16.8, -22.9, -19.2, 16, (u, t) => pakis(u, t, 0.32, 22, 0.6 + 0.2 * undi(u, t, 242)));
    // lili paris bertepi pucat di dekat undakan
    sebar(-7.6, -5.2, -25, -23.4, 9, (u, t) => {
      for (let i = 0; i < 16; i++)
        helai([u, t, 0.2], i * 2.4 + u, 0.5 + 0.4 * undi(i, u, 245), 0.36, 0.022, 3, [1.3, 1.3, 1.2], 0.6, 4);
    });
    for (const [u, t, l] of [
      [-6.4, -22.9, 1.05],
      [6.5, -22.8, 0.9],
      [17, -23.2, 0.85],
    ])
      sarang(u, t, 0.24, 22, l);
    sebar(-17.2, -11.2, -20.6, -18.6, 24, (u, t, i) =>
      puring(u, t, 0.25, 0.45 + 0.5 * undi(u, t, 243), 40, 0.62, i % 3 ? [3.1, 0.85, 1.6] : [2.1, 1.05, 1.1]),
    );
    // kelompok hanjuang tinggi berdaun sempit cokelat muda di sudut
    sebar(-17.4, -14.6, -19.4, -18.1, 6, (u, t) =>
      puring(u, t, 0.2, 0.9 + 0.6 * undi(u, t, 244), 70, 0.55, [2.6, 1.35, 1.5]),
    );
  }

  // tanah merah berserasah; terangnya berubah pelan supaya ulangan gambarnya tidak terbaca
  const alas = (u0, u1, t0, t1, y = 0.038) => {
    const nu = Math.ceil((u1 - u0) / 1.1),
      nt = Math.ceil((t1 - t0) / 1.1);
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nt; j++) {
        const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [u0 + ((u1 - u0) * a) / nu, t0 + ((t1 - t0) * b) / nt]); // prettier-ignore
        D.bidang(
          'serasah',
          Q.map(([u, t]) => titik3(u, t, y)),
          [0, 1, 0],
          [1, 1, 1],
          {
            uv: Q.map(([u, t]) => [(u + 0.5 * gelombang(t, u)) / 2.3, (t + 0.5 * gelombang(u * 0.7, t * 0.6)) / 2.3]),
            gelap: Q.map(([u, t]) => 0.62 + 0.42 * gelombang(u * 0.55, t * 0.5)),
          },
        );
      }
  };
  // kebun barat (foto 665 sampai 701): tanah merah terbuka di bawah pohon, hijau tipis hanya di beberapa tempat.
  // Batas baratnya sejajar jalan lingkar; jalur orang di tengahnya beton halus yang berlumut
  const kebun = () => {
    const tepi = u => (364.6 + 0.9 * gelombang(u * 0.9, 3) - 409.5 - 0.358 * u) / 0.935,
      lantai = (b, P, y, m, w, g) =>
        D.bidang(
          b,
          P.map(([u, t]) => titik3(u, t, y)),
          [0, 1, 0],
          w,
          {
            uv: P.map(([u, t]) => [(u + 0.5 * gelombang(t, u)) / m, (t + 0.5 * gelombang(u * 0.7, t * 0.6)) / m]),
            gelap: P.map(g),
          },
        );
    for (let u = -48; u < 20; u += 1)
      for (const [atas, bawah] of [
        [tepi, () => -26.68],
        [() => -25.32, () => (u < -30.8 ? -12 : u >= 4 && u < 6 ? -18 : -24)],
      ]) {
        const n = Math.ceil((bawah(u) - atas(u)) / 1.2);
        for (let j = 0; j < n; j++) {
          const di = (a, f) => [a, atas(a) + ((bawah(a) - atas(a)) * f) / n];
          lantai(
            'tanahmerah',
            [di(u, j), di(u + 1, j), di(u + 1, j + 1), di(u, j + 1)],
            0.036,
            2.6,
            [1, 1, 1],
            ([a, t]) => 0.74 + 0.36 * gelombang(a * 0.45, t * 0.4),
          );
        }
      }
    for (let u = -50; u < 20; u += 1)
      for (const [a, b] of [
        [-26.55, -26],
        [-26, -25.45],
      ])
        lantai(
          'kerikil',
          [
            [u, a],
            [u + 1, a],
            [u + 1, b],
            [u, b],
          ],
          0.046,
          0.7,
          [1.05, 0.96, 0.74],
          ([p, t]) => 0.72 + 0.3 * gelombang(p * 0.5, t * 2),
        );
  };
  // kiri jalur plaza sampai depan serambi, balik tembok rendah, dan bak segi enam di kaki menara
  function plaza(yBak) {
    alas(28, 39, -29.5, -13);
    alas(30.4, 39, -13, 24);
    alas(25.5, 38, 24, 46);
    alas(18.1, 20, -28.5, -18.2);
    kebun();
    hamparan('rumpun', 28.1, 33.4, -26.4, -13.2, 0.03, 0.36, {
      penuh: 0.72,
      jenis: ['pita', 'pita', 'lonjong', 'belang', 'pita', 'gerigi'],
    });
    hamparan('rumpun', 30.5, 32.6, -12, -4.5, 0.03, 0.3, { penuh: 0.6, jenis: ['pita', 'lonjong', 'pita'] });
    hamparan('rumpun', 30.5, 33.4, 3, 13, 0.03, 0.34, { penuh: 0.5, jenis: ['gerigi', 'pita', 'lonjong'] });
    hamparan('rumpun', 18.1, 20, -28, -18.6, 0.03, 0.3, { penuh: 0.7, jenis: ['gerigi', 'pita', 'lonjong'] });
    sebar(28.6, 31.6, -25.2, -14, 6, (u, t) => pakis(u, t, 0.2, 15, 0.55));
    hamparan('rimbun', 18.4, 21.7, -17.7, -13, yBak, 0.3, { penuh: 1.05, rapat: 16 });
    hamparan('rimbun', 21.4, 22.6, -16.6, -14, yBak, 0.24, { penuh: 1.05, rapat: 16 });
    sebar(19, 22, -17.2, -13.5, 12, (u, t) => pakis(u, t, yBak + 0.14, 20, 0.6 + 0.15 * undi(u, t, 242)));
    // yang merambat turun di dinding baknya
    for (const [u, t] of [
      [22.85, -15.9],
      [22.85, -14.6],
      [20.1, -18],
      [21.4, -18],
    ])
      pakis(u, t, yBak - 0.02, 12, 0.42);
    beringin(33.5, -21);
    beringin(25.5, 42.5, 1.3, 140);
    selatan();
    sarang(19.2, -24.6, 0.1, 20, 0.85);
  }
  // batang bulat bengkok sepanjang jalur p(f), jari-jari r(f); tiap sisi beda terang seperti kulit kayu beralur
  const bulat = (p, r, w, benih, seg = 9, sisi = 7) => {
    const cincin = f => {
      const [u, t, y] = p(f),
        k = r(f);
      return Array.from({ length: sisi }, (_, i) => {
        const a = (TAU * i) / sisi + benih,
          q = k * (0.8 + 0.4 * undi(i, benih, 271));
        return [u + q * Math.cos(a), t + q * Math.sin(a), y];
      });
    };
    let A = cincin(0);
    for (let j = 1; j <= seg; j++) {
      const B = cincin(j / seg);
      for (let i = 0; i < sisi; i++) {
        const n = (i + 1) % sisi,
          a = (TAU * (i + 0.5)) / sisi + benih,
          v = 0.88 + 0.24 * undi(i, j >> 1, benih);
        D.bidang('tembok', [A[i], A[n], B[n], B[i]].map(q => titik3(...q)), arah(Math.cos(a), 0, Math.sin(a)), w.map(x => x * v)); // prettier-ignore
      }
      A = B;
    }
  };
  // beringin: akar gantung yang sudah menjadi tiang di sekeliling batang, dan yang masih menjuntai
  const beringin = (u, t, r = 1.1, n = 120) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        q = undi(i, u, 251),
        d = r * (0.3 + 0.9 * Math.sqrt((i + 0.5) / n)),
        gantung = i % 5 === 4,
        atas = 3.8 + 2.4 * undi(i, t, 252),
        kaki = gantung ? 0.9 + 2 * q : -0.08,
        w = [0.115, 0.094, 0.076].map(v => v * (0.45 + 0.95 * undi(t, i, 253))),
        L = gantung ? 0.009 : 0.014 + 0.058 * q ** 5,
        [x, z, g] = [254, 255, 256].map(m => 6.28 * undi(i, m, u)),
        p = f => {
          const e = d * (0.5 + (gantung ? 0.3 : 0.55) * f ** 1.5),
            b = a + 0.45 * (1 - f) * Math.sin(g) + 0.1 * Math.sin(5 * f + x);
          return [
            u + e * Math.cos(b) + 0.07 * Math.sin(7 * f + z),
            t + e * Math.sin(b) + 0.07 * Math.sin(8 * f + g),
            atas + (kaki - atas) * f,
          ];
        };
      bulat(p, f => L * (gantung ? 1 - 0.6 * f : 0.85 + 0.9 * f ** 6), w, i + u);
      // akar banir merayap keluar di tanah
      if (gantung || i % 3) continue;
      const l = 0.6 + 1.7 * undi(i, 256, u),
        o = p(1),
        c = a + 0.6 * (undi(i, 257, t) - 0.5);
      bulat(
        f => [o[0] + l * f * Math.cos(c + 0.5 * f), o[1] + l * f * Math.sin(c + 0.5 * f), 0.05 - 0.11 * f],
        f => Math.max(0.02, L * 1.5) * (1 - 0.6 * f),
        w,
        i + t,
        4,
        5,
      );
    }
  };

  // halaman rumput selatan: tunggul pohon yang ditebang rendah, lampu bola di tiang, dan pakis di kaki dinding tangga
  function selatan() {
    for (const [u, t, r] of [
      [-27.6, -5.6, 0.2],
      [-26.2, -8.3, 0.14],
      [-25.7, -3.6, 0.12],
      [-29.4, -8.8, 0.22],
      [-30.8, -4.4, 0.16],
      [-24.6, 7.4, 0.17],
    ]) {
      const [x, , z] = titik3(u, t, 0),
        h = 0.16 + 0.16 * undi(u, t, 261);
      D.tabung(x, z, r * 1.25, -0.05, h, '#4d4034', { n: 9, r1: r, tutup: false });
      D.tabung(x, z, r, h, h + 0.01, '#7b6a52', { n: 9 });
    }
    for (const [u, t] of [
      [-25.2, -6.4],
      [-26.3, 5.2],
    ]) {
      const [x, , z] = titik3(u, t, 0);
      D.tabung(x, z, 0.03, 0, 2.05, '#c9cac5', { n: 8, tutup: false });
      for (let j = 0; j < 7; j++) {
        const q = k => 0.19 * Math.sin((k * Math.PI) / 7) + 0.004,
          y = k => 2.22 - 0.19 * Math.cos((k * Math.PI) / 7);
        D.tabung(x, z, q(j), y(j), y(j + 1), '#ece3c8', { n: 14, r1: q(j + 1) });
      }
    }
    hamparan('rimbun', -24.4, -19.2, -2.75, -1.55, 0.02, 0.34, { penuh: 0.85 });
    sebar(-24, -19.8, -2.5, -1.8, 9, (u, t) => pakis(u, t, 0.16, 20, 0.62));
    hamparan('rimbun', -26.2, -25, -10.4, -3.2, 0.02, 0.26, { penuh: 0.85 });
    sebar(-25.9, -25.2, -10, -3.6, 8, (u, t) => pakis(u, t, 0.12, 18, 0.6));
  }
  return { alas, serumpun, beringin, selatan, helai, hamparan, pakis, sarang, puring, barat, plaza };
}
