// Jalan masuk Masjid Syamsul Ulum dari jalan kampus (foto 649, 653, dan 742 sampai 762): jalan paving bermotif merah, trotoar
// berlumut, selokan terbuka, bak tanah berbibir beton dengan rangka baliho, dan hamparan batu pecah yang menyambung ke plaza.
//   tanahMasuk({ datar, garis, msu })                            jalan dan trotoarnya, dipanggil tanahMasjid di masjid.js
//   jalanMasuk({ T, K, D, F, msu, titik3, undi, hp, S, teras })  sisanya. HP dan Ringan hanya mendapat bibir bak dan rangka balihonya
// Letak [u, t] seperti di masjid.js. s = meter di sepanjang as jalan dari simpang, e = meter dari as jalan ke arah masjid.
import { undi as acak } from '../../perkakas/fasad.js';
// garis lengkung lewat titik-titik, dibagi tiap 0,5 m. di(s, e) = titik s meter dari awal dan e meter ke arah masjid
export function lengkung(AS) {
  const halus = [],
    TITIK = [];
  for (let i = 0; i < AS.length - 1; i++) {
    const [a, b, c, d] = [AS[i - 1] || AS[i], AS[i], AS[i + 1], AS[i + 2] || AS[i + 1]];
    for (let j = 0; j < 30; j++) {
      const f = j / 30,
        cr = k => {
          const [p, q, r] = [c[k] - a[k], 2 * a[k] - 5 * b[k] + 4 * c[k] - d[k], 3 * b[k] - a[k] - 3 * c[k] + d[k]];
          return b[k] + 0.5 * (p * f + q * f * f + r * f ** 3);
        };
      halus.push([cr(0), cr(1)]);
    }
  }
  let sisa = 0;
  for (let i = 1; i < halus.length; i++) {
    const [p, q] = [halus[i - 1], halus[i]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (; sisa < l; sisa += 0.5)
      TITIK.push([0, 1].map(k => p[k] + ((q[k] - p[k]) * sisa) / l).concat((q[0] - p[0]) / l, (q[1] - p[1]) / l));
    sisa -= l;
  }
  const di = (s, e) => {
      const q = Math.min(TITIK.length - 1.001, Math.max(0, s * 2)),
        [A, B] = [TITIK[q | 0], TITIK[(q | 0) + 1]],
        f = q % 1,
        [u, t, a, b] = A.map((v, k) => v + (B[k] - v) * f);
      return [u - b * e, t + a * e];
    },
    garisan = (s0, s1, e, d = 1) => {
      const n = Math.ceil((s1 - s0) / d);
      return Array.from({ length: n + 1 }, (_, i) => di(s0 + ((s1 - s0) * i) / n, e));
    };
  return { di, garisan, panjang: TITIK.length / 2 - 0.5 };
}
const { di, garisan } = lengkung([
  [20.8, -66.6],
  [23.6, -59.9],
  [27.5, -50.6],
  [33.2, -39.9],
  [39.3, -32],
  [56.6, -22.1],
]);
const MULAI = 5.5, // sesudah tikungan simpang
  PLAZA = [26.5, 34.5], // hamparan batu bertemu trotoar di antara dua jarak ini
  HABIS = 42;
// hamparan batu pecah dari ujung plaza sampai trotoar, melebar miring
const BATU = [[20.25, -29], [28, -29], di(PLAZA[1], 4.85), di(PLAZA[0], 4.85)]; // prettier-ignore

export function tanahMasuk({ datar, garis, msu }) {
  garis(0, 3, garisan(3, 46, 0).map(q => msu(...q)), 5.2, 0.024); // prettier-ignore
  garis(7, 3, garisan(MULAI, HABIS, 3.8).map(q => msu(...q)), 2, 0.06, { sd: 1 }); // prettier-ignore
  datar(9, 3, BATU.map(q => msu(...q)), 0.033); // prettier-ignore
  datar(4, 3, [di(MULAI, 5), di(14, 5), di(PLAZA[0], 5), [20, -29], [18, -31], [17.4, -46]].map(q => msu(...q)), 0.03, { sd: 43 }); // prettier-ignore
}

// paving jalannya: petak abu dan merah bata bersilang, tiap petak dari bata kecil yang beda terangnya
function pavingMerah(T) {
  const n = 512,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  g.fillStyle = '#4d4a42';
  g.fillRect(0, 0, n, n);
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 32; j++) {
      const merah =
          ((i >> 2) + (j >> 3)) % 4 === 0 ||
          ((i >> 2) % 2 === 1 && (j >> 3) % 2 === 1 && acak(i >> 2, j >> 3, 5) > 0.5),
        v = 0.84 + 0.3 * acak(i, j, 6);
      g.fillStyle = `rgb(${(merah ? [120, 86, 77] : [146, 139, 126]).map(c => (c * v) | 0)})`;
      g.fillRect(((i * 32 + (j % 2) * 16) % n) + 1, j * 16 + 1, 30, 14);
    }
  // kotoran halus
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = acak(i, 1) > 0.5 ? 'rgba(40,38,30,.16)' : 'rgba(205,200,186,.1)';
    const r = 1 + 5 * acak(i, 2) ** 3;
    g.fillRect(n * acak(i, 3), n * acak(i, 4), r, r);
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.88 });
}

export function jalanMasuk({ T, K, D, F, msu, titik3, undi, hp, S, teras }) {
  const cat = F.cat,
    BETON = cat('#a8a28c'),
    LUMUT = cat('#6f7350');
  // dinding pendek mengikuti jalan: dua sisi dan atasnya. Kakinya lebih berlumut
  const bibir = (P, Q, y0, y1, w = BETON) => {
    for (let i = 1; i < P.length; i++) {
      const [a, b, c, d] = [P[i - 1], P[i], Q[i], Q[i - 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
        arah = (k, y) => [0.934 * n[0] * k - 0.355 * n[1] * k, y, 0.358 * n[0] * k + 0.935 * n[1] * k],
        v = 0.82 + 0.3 * undi(i, 7, y1);
      const W = w.map(x => x * v),
        g = { gelap: [0.5, 0.5, 1, 1] };
      D.bidang('tembok', [[...a, y0], [...b, y0], [...b, y1], [...a, y1]].map(q => titik3(...q)), arah(-1, 0), W, g); // prettier-ignore
      D.bidang('tembok', [[...c, y0], [...d, y0], [...d, y1], [...c, y1]].map(q => titik3(...q)), arah(1, 0), W, g); // prettier-ignore
      D.bidang('tembok', [a, b, c, d].map(q => titik3(...q, y1)), [0, 1, 0], i % 3 ? W : W.map((x, k) => (x + LUMUT[k]) / 2)); // prettier-ignore
    }
  };
  for (const [a, b] of [
    [MULAI, PLAZA[0]],
    [PLAZA[1], HABIS],
  ]) {
    bibir(garisan(a, b, 5.42), garisan(a, b, 5.6), 0, 0.34);
    if (hp) continue;
    // selokan: bibir di tepi trotoar, lalu dasar gelap yang basah
    bibir(garisan(a, b, 4.8), garisan(a, b, 4.9), 0, 0.085);
    const [A, B] = [garisan(a, b, 4.88), garisan(a, b, 5.44)];
    for (let i = 1; i < A.length; i++)
      D.bidang(
        'tembok',
        [A[i - 1], A[i], B[i], B[i - 1]].map(q => titik3(...q, 0.045)),
        [0, 1, 0],
        cat('#14150f').map(v => v * (0.7 + 0.6 * undi(i, 8))),
      );
  }

  // ---------- rangka baliho dari pipa putih: satu berisi gambar gedung, satu kosong, satu jingga ----------
  const baliho = (s0, s1, e, y0, y1, isi) => {
    const [a, b] = [di(s0, e), di(s1, e)],
      f = F.depan(msu(...b), msu(...a)),
      w = '#dcddd8',
      pipa = (p, q, r = 0.05) => D.balok(titik3(...p), titik3(...q), r, w);
    for (let i = 0; i <= 2; i++) {
      const p = [0, 1].map(k => a[k] + ((b[k] - a[k]) * i) / 2);
      pipa([...p, 0], [...p, y1 + 0.12], 0.09);
    }
    for (const y of [y0, (y0 * 2 + y1) / 3, (y0 + y1 * 2) / 3, y1]) pipa([...a, y], [...b, y]);
    if (isi)
      F.papan(f, f.L * isi[0], f.L * isi[1], y0 + 0.05, y1 - 0.05, isi[2], { warna: w, tebal: 0.03, mulai: 0.06 });
  };
  const gedungBiru = (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#9fc6dd');
    l.addColorStop(1, '#dfe9ee');
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
    for (const [x, y, a, b, c] of [
      [0.12, 0.34, 0.5, 0.3, '#eef0ee'],
      [0.44, 0.26, 0.44, 0.38, '#d9dddc'],
      [0.16, 0.42, 0.42, 0.045, '#5d7c8c'],
      [0.16, 0.52, 0.42, 0.045, '#5d7c8c'],
      [0.5, 0.36, 0.34, 0.05, '#6b8794'],
      [0.5, 0.47, 0.34, 0.05, '#6b8794'],
      [0, 0.64, 1, 0.1, '#8b9a78'],
      [0, 0.74, 1, 0.1, '#e6c637'],
      [0, 0.84, 1, 0.16, '#3c4a52'],
    ]) {
      g.fillStyle = c;
      g.fillRect(x * w, y * h, a * w, b * h);
    }
  };
  const jingga = (g, w, h) => {
    g.fillStyle = '#eef0ec';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e88a2c';
    g.fillRect(0, 0, w, h * 0.3);
    g.fillRect(0, h * 0.93, w, h * 0.07);
    g.fillStyle = '#a9b3b8';
    for (let i = 0; i < 9; i++) g.fillRect(w * 0.1, h * (0.37 + i * 0.058), w * (0.45 + 0.35 * undi(i, 3)), h * 0.018);
  };
  baliho(20.2, 25.4, 7.1, 1.3, 5, hp ? null : [0.02, 0.5, gedungBiru]);
  baliho(14.2, 19.2, 7.3, 1.3, 5);
  if (hp) return;
  baliho(9, 12.4, 7.4, 1.3, 4.6, [0.05, 0.95, jingga]);

  // ---------- jalan paving bermotif merah ----------
  K.BAHAN.pavingmerah ||= ['pavingmerah', pavingMerah(T), 3.2];
  const [L, R] = [garisan(8, 46, -2.48, 1.5), garisan(8, 46, 2.48, 1.5)];
  for (let i = 1; i < L.length; i++) {
    const n = 3,
      v = [(i - 1) * 1.5, i * 1.5].map(q => q / 3.2);
    for (let j = 0; j < n; j++) {
      const antara = (k, f) => [0, 1].map(m => L[k][m] + (R[k][m] - L[k][m]) * f),
        [f0, f1] = [j / n, (j + 1) / n],
        Q = [antara(i - 1, f0), antara(i - 1, f1), antara(i, f1), antara(i, f0)];
      D.bidang(
        'pavingmerah',
        Q.map(q => titik3(...q, 0.034)),
        [0, 1, 0],
        [0.86, 0.85, 0.82],
        {
          uv: [[f0, 0], [f1, 0], [f1, 1], [f0, 1]].map(([x, k]) => [(x * 4.96) / 3.2, v[k]]), // prettier-ignore
        },
      );
    }
  }

  // ---------- batu pecah sampai trotoar, tembok rendah putih di sisi selatannya, pagar tanaman, dan semak di bak tanah ----------
  const { hijau } = teras,
    sudut = (a, b) => {
      const [p, q] = [0, 1].map(k => BATU[k * 1 ? 1 : 0].map((v, m) => v + (BATU[k ? 2 : 3][m] - v) * b));
      return p.map((v, m) => v + (q[m] - v) * a);
    };
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 8; j++) {
      const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => sudut(a / 5, b / 8)); // prettier-ignore
      S.bidang(Q.map(q => [...q, 0.07]), [0, 1, 0], [0.8, 0.79, 0.76], 'batupecah', Q.map(([u, t]) => [(u - 20) / 3, t / 3])); // prettier-ignore
    }
  // tanah berserasah di utara hamparan batu, menyambung ke bawah pohon sampai bibir bak
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 5; j++) {
      const [a, b, c, d] = [[28, -29.4], [39.4, -29.4], di(HABIS, 5.6), di(PLAZA[1], 5)], // prettier-ignore
        Q = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ].map(([p, q]) =>
          // prettier-ignore
          [0, 1].map(m => {
            const x = a[m] + ((b[m] - a[m]) * p) / 8,
              y = d[m] + ((c[m] - d[m]) * p) / 8;
            return x + ((y - x) * q) / 5;
          }),
        );
      D.bidang('serasah', Q.map(q => titik3(...q, 0.05)), [0, 1, 0], [0.9, 0.9, 0.9], {
        uv: Q.map(([u, t]) => [(u + 0.3 * Math.sin(t)) / 2.3, (t + 0.3 * Math.sin(u)) / 2.3]),
        gelap: Q.map(([u, t]) => 0.72 + 0.2 * Math.sin(u * 0.7 + Math.sin(t * 0.6))),
      }); // prettier-ignore
    }
  const tembok = (a, b, h, l) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2),
      d = [b[1] - a[1], a[0] - b[0]].map(v => (v / Math.hypot(b[0] - a[0], b[1] - a[1])) * l),
      P = Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / n));
    bibir(P, P.map(p => p.map((v, k) => v - d[k])), 0, h, cat('#c9c7bb')); // prettier-ignore
  };
  tembok([20.25, -27], [20.25, -29], 0.75, 0.25);
  tembok([20.25, -29], BATU[3], 0.6, 0.24);
  // pagar tanaman yang dipangkas di belakang bibir bak, di muka baliho bergambar gedung
  for (let s = 19.4; s < 25.6; s += 0.2)
    for (let i = 0; i < 5; i++) {
      const [u, t] = di(s + 0.2 * undi(i, s), 5.75 + 0.65 * undi(s, i, 2));
      hijau.serumpun(u, t, 0.05 + 0.13 * i, i % 3 ? 'lonjong' : 'gerigi', 0.16, [0.95, 1, 0.9]);
    }
  for (let i = 0; i < 90; i++) {
    const s = MULAI + 1 + (HABIS - MULAI - 2) * undi(i, 91),
      e = s > PLAZA[0] - 1 && s < PLAZA[1] + 1 ? 0 : 5.8 + 4.5 * undi(i, 92) ** 1.6;
    if (e)
      hijau.serumpun(...di(s, e), 0.03, ['gerigi', 'pita', 'lonjong'][i % 3], 0.16 + 0.12 * undi(i, 93), [1, 1, 0.9]);
  }
  for (const [s, e, l] of [
    [25.2, 6.6, 0.9],
    [36.4, 6.4, 1],
    [39, 7.4, 0.8],
  ])
    hijau.pakis(...di(s, e), 0.1, 18, l);
}
