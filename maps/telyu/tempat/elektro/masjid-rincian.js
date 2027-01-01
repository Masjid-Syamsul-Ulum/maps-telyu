// Rincian Masjid Syamsul Ulum dari foto 360: lantai batu dan plafon bilah di selasar, sekat dan pintu kayu berkisi, lampu bola,
// loker, kaligrafi, papan waktu salat, undakan serambi, kantor di ujung selasar, serta sekat dan lampu di aula.
//   const R = rincian({ hp, T, K, D, F, LT, C, muka, petak, kotak, titik3, undi });   sesudah alat gambar masjid.js siap
//   R.sekatKayu(f, a, b, v0, v1)   dinding bingkai kayu berkaca bening dan berkisi, terlihat dari dua sisi; juga dipakai masjid-dalam.js
//   R.selasar(), R.serambi(), R.aula(), R.ruang(q), R.balkon(), R.tangga(lembar)
import { bahanDalam } from '../../tampilan/grafis/dalam.js';
const COKLAT = '#6b3b28',
  KUSEN = '#83492f';

// kisi wajik dari bilah kayu bersilang; lubangnya tembus pandang
function anyam(T) {
  const n = 128,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  g.strokeStyle = '#fff';
  g.lineWidth = n * 0.1;
  for (let i = -2; i <= 4; i++)
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo((i * n) / 2, 0);
      g.lineTo((i * n) / 2 + s * n, n);
      g.stroke();
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, alphaTest: 0.4, roughness: 0.6, side: T.DoubleSide });
}

// ubin batu hitam mengilap (foto 930 dan 940): lajur 30 cm berisi ubin 30, 45, dan 60 cm, natnya nyaris tak kelihatan. Rona tiap ubin
// berlainan halus, uratnya pendek dan pudar berkelompok, dan di sebagian nat ada garis krem tipis
function batuHitam(T, undi) {
  const n = 1024,
    H = n / 8,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  g.fillStyle = '#262423';
  g.fillRect(0, 0, n, n);
  for (let j = 0; j < 8; j++) {
    // panjang ubin satu lajur, jumlahnya pas selebar gambar
    const P = [];
    for (let sisa = 16, q = 0; sisa > 0; q++) {
      const p = Math.min(sisa, [2, 3, 4, 4][Math.floor(4 * undi(q, j, 41))]);
      P.push(sisa - p === 1 ? sisa : p);
      sisa -= P[q];
    }
    let mulai = Math.floor(undi(j, 3, 42) * 4) * (n / 16);
    P.forEach((p, i) => {
      const L = (p * n) / 16,
        m = (a, b = 0) => undi(i + 9 * b, j, a),
        v = 58 + 58 * m(4) ** 1.3,
        y = j * H;
      for (const x of mulai + L > n ? [mulai, mulai - n] : [mulai]) {
        g.save();
        g.beginPath();
        g.rect(x + 0.6, y + 0.6, L - 1.2, H - 1.2);
        g.clip();
        g.fillStyle = `rgb(${v | 0},${(v * (0.93 + 0.06 * m(5))) | 0},${(v * (0.93 + 0.12 * m(6))) | 0})`;
        g.fillRect(x, y, L, H);
        // kusam tidak merata
        for (let q = 0; q < 22; q++) {
          const r = 10 + 50 * m(14, q),
            [a, b] = [x + L * m(15, q), y + H * m(16, q)],
            w = g.createRadialGradient(a, b, 0, a, b, r);
          w.addColorStop(0, m(17, q) > 0.5 ? 'rgba(214,204,196,.07)' : 'rgba(16,13,14,.16)');
          w.addColorStop(1, 'rgba(120,115,110,0)');
          g.fillStyle = w;
          g.fillRect(a - r, b - r, 2 * r, 2 * r);
        }
        // butiran batu
        for (let q = 0; q < 90 * p; q++) {
          g.fillStyle = m(26, q) > 0.5 ? 'rgba(236,226,214,.1)' : 'rgba(10,8,10,.18)';
          g.fillRect(x + L * m(27, q), y + H * m(28, q), 1 + 2 * m(29, q), 1.3);
        }
        // urat pendek berkelompok, searah dalam satu ubin; banyak ubin yang polos
        const arah = 6.28 * m(23),
          pusat = [x + L * m(20), y + H * m(21)];
        for (let q = 0; q < (m(18) > 0.45 ? 3 + 9 * m(19) : 0); q++) {
          let a = arah + 0.9 * (m(30, q) - 0.5),
            [e, f] = [pusat[0] + 90 * (m(31, q) - 0.5), pusat[1] + 70 * (m(32, q) - 0.5)];
          g.strokeStyle = `rgba(240,230,218,${(0.22 + 0.5 * m(33, q) ** 2).toFixed(3)})`;
          g.lineWidth = 1 + 1.6 * m(34, q);
          g.beginPath();
          g.moveTo(e, f);
          for (let s = 0; s < 2 + 4 * m(35, q); s++) {
            a += 1.1 * (undi(s, q + 40 * i, j + 36) - 0.5);
            g.lineTo((e += 9 * Math.cos(a)), (f += 9 * Math.sin(a)));
          }
          g.stroke();
        }
        if (m(11) > 0.76) {
          const w = L * (0.45 + 0.4 * m(13)),
            t = x + (L - w) * m(12);
          g.fillStyle = 'rgba(214,196,156,.85)';
          g.beginPath();
          g.moveTo(t, y + H - 3);
          g.lineTo(t + w * 0.4, y + H - 5 - 3 * m(10));
          g.lineTo(t + w, y + H - 2.5);
          g.lineTo(t + w, y + H);
          g.lineTo(t, y + H);
          g.fill();
        }
        g.strokeStyle = 'rgba(196,190,184,.13)';
        g.lineWidth = 1.6;
        g.strokeRect(x, y, L, H);
        g.restore();
      }
      mulai = (mulai + L) % n;
    });
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  const m = new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.3 });
  return bahanDalam(T, m, { lantai: 1, kasar: 0.014 });
}

// pasangan batu kali: bongkah beda ukuran dan nada, permukaannya berbintik, selanya sempit dan berlumut
function batuKali(T, undi) {
  const n = 512,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  g.fillStyle = '#77756a';
  g.fillRect(0, 0, n, n);
  const baris = [0, 58, 126, 186, 262, 318, 392, 452, 512];
  for (let j = 0; j < 8; j++) {
    const [y0, y1] = [baris[j], baris[j + 1]],
      x = [0];
    while (x.at(-1) < n - 60) x.push(x.at(-1) + 62 + 74 * undi(x.length, j, 20));
    x[x.length - 1] = n;
    const geser = 90 * undi(j, 21);
    for (let i = 0; i < x.length - 1; i++) {
      const v = 150 + 85 * undi(i, j, 1),
        o = m => 7 * undi(i, j, m);
      for (const s of [0, -n]) {
        const [a, b] = [x[i] + geser + s, x[i + 1] + geser + s];
        g.save();
        g.beginPath();
        g.moveTo(a + 2 + o(2), y0 + 2 + o(3) * 0.6);
        g.lineTo(b - 2 - o(4) * 0.5, y0 + 2 + o(5) * 0.6);
        g.lineTo(b - 2 - o(6) * 0.5, y1 - 2 - o(7) * 0.6);
        g.lineTo(a + 2 + o(8) * 0.5, y1 - 2 - o(9) * 0.6);
        g.closePath();
        g.fillStyle = `rgb(${v | 0},${(v * (0.96 + 0.04 * undi(i, j, 22))) | 0},${(v * (0.88 + 0.08 * undi(i, j, 23))) | 0})`;
        g.fill();
        g.clip();
        for (let q = 0; q < 130; q++) {
          g.fillStyle = undi(q, i, j) > 0.5 ? 'rgba(255,250,235,.1)' : 'rgba(20,20,14,.13)';
          const r = 1 + 7 * undi(q, j, i + 30) ** 3;
          g.fillRect(a + (b - a) * undi(q, i, 31), y0 + (y1 - y0) * undi(q, j, 32), r * 1.7, r);
        }
        g.fillStyle = 'rgba(255,250,235,.16)';
        g.fillRect(a, y0 + 3, b - a, 3);
        g.fillStyle = 'rgba(16,18,10,.3)';
        g.fillRect(a, y1 - 8, b - a, 8);
        g.restore();
      }
    }
  }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.95 });
}

export function rincian({ hp, T, K, D, F, LT, C, muka, petak, kotak, titik3, undi, tanam }) {
  // HP memakai bahan yang sudah ada saja, supaya tidak menambah panggilan gambar
  if (!hp) {
    K.BAHAN.anyam ||= ['anyam', anyam(T), 0.16];
    K.BAHAN.batukali ||= ['batukali', batuKali(T, undi), 1.2];
    K.BAHAN.batuhitam ||= ['batuhitam', batuHitam(T, undi), 2.4];
  }
  const KISI = hp ? 'kisi' : 'anyam',
    skala = hp ? 0.5 : 0.16;

  const sekatKayu = (f, a, b, v0, v1, { petakan = 1.15 } = {}) => {
    const balik = f.N.map(x => -x),
      n = Math.max(1, Math.round((b - a) / (hp ? petakan * 2 : petakan))),
      l = (b - a) / n,
      T1 = v0 + (v1 - v0) * 0.3,
      T2 = v0 + (v1 - v0) * 0.7,
      T3 = v0 + (v1 - v0) * 0.84,
      bidang = (u0, u1, y0, y1, bahan, warna) => {
        const q = [
            [u0, y0],
            [u1, y0],
            [u1, y1],
            [u0, y1],
          ],
          p = q.map(([u, v]) => F.L3(f, u, 0, v));
        if (bahan === KISI)
          return D.bidang(KISI, p, f.N, C(warna), { uv: q.map(([u, v]) => [(u - u0) / skala, (v - y0) / skala]) });
        D.bidang('tembok', p, f.N, C(warna));
        D.bidang('tembok', p, balik, C(warna));
      },
      datar = (u0, u1, v, h = 0.09) => D.balok(F.L3(f, u0, 0, v), F.L3(f, u1, 0, v), 0.09, KUSEN, { h });
    for (let i = 0; i <= n; i++) {
      const u = a + i * l;
      D.balok(F.L3(f, u, 0, v0), F.L3(f, u, 0, v1), 0.1, KUSEN);
    }
    datar(a, b, v0 + 0.06, 0.12);
    datar(a, b, v1 - 0.05, 0.1);
    datar(a, b, T1);
    if (!hp) for (const v of [T2, T3]) datar(a, b, v, 0.07);
    for (let i = 0; i < n; i++) {
      const u0 = a + i * l + 0.05,
        u1 = u0 + l - 0.1,
        sel = i % 3;
      // bawah: papan kayu, tiap tiga petak satu berkisi. Tengah kaca bening, jadi dibiarkan kosong. Atas: pita kisi berselang
      bidang(u0, u1, v0 + 0.1, T1 - 0.04, sel === 1 && !hp ? KISI : 'papan', sel === 1 ? COKLAT : '#7a4630');
      if (!hp && sel !== 2) bidang(u0, u1, T2 + 0.03, T3 - 0.03, KISI, COKLAT);
      if (!hp && sel === 2) datar(u0, u1, (T1 + T2) / 2, 0.06);
    }
  };

  // lampu bola putih di tiang
  const bola = (u, t, y, r = 0.17) => {
    const [x, , z] = titik3(u, t, 0);
    for (const [r0, y0, y1, r1] of hp
      ? [[r, y - r, y + r, r]]
      : [
          [r * 0.55, y - r, y - r * 0.55, r * 0.95],
          [r * 0.95, y - r * 0.55, y + r * 0.35, r],
          [r, y + r * 0.35, y + r, r * 0.4],
        ])
      D.tabung(x, z, r0, y0, y1, '#fbf8ee', { n: hp ? 6 : 10, r1 });
  };

  // loker putih: kotak berpintu kecil-kecil, sebagian lubangnya gelap
  const loker = (f, a, b, v0, v1, dalam, putih = false) => {
    f.kotak(a, b, v0, v1, dalam, putih ? '#8f9492' : '#8a5a3a', { mulai: 0 });
    if (hp) return f(a + 0.04, b - 0.04, v0 + 0.05, v1 - 0.05, '#e4e6e6', { maju: dalam + 0.01 });
    const n = Math.round((b - a) / 0.34),
      m = Math.round((v1 - v0) / 0.3);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = a + 0.03 + (i * (b - a - 0.06)) / n,
          v = v0 + 0.03 + (j * (v1 - v0 - 0.06)) / m,
          l = (b - a - 0.06) / n - 0.025,
          h = (v1 - v0 - 0.06) / m - 0.025,
          buka = undi(i, j, f.N[0] + a) > 0.78,
          k = 0.78 + 0.22 * undi(i, j, f.N[2] + 2), // tiap pintu kusamnya sendiri
          kn = 0.05 * undi(j, i, f.N[0] + 3);
        f(u, u + l, v, v + h, buka ? '#1d1b19' : [0.79 * k, (0.8 - kn) * k, (0.79 - 2 * kn) * k], {
          maju: dalam + 0.01,
        });
        // pintu yang terbuka berayun keluar di engselnya
        if (buka && undi(j, i, f.N[2] + 4) > 0.35) {
          const b = 0.35 + 1.1 * undi(i, j, 5),
            P = (x, y) => F.L3(f, u + l * x * Math.cos(b), dalam + 0.012 + l * x * Math.sin(b), y);
          for (const s of [1, -1])
            D.bidang('tembok', [P(0, v), P(1, v), P(1, v + h), P(0, v + h)], f.N.map(n => n * s), [0.66 * k, 0.66 * k, 0.64 * k]); // prettier-ignore
        }
        if (!buka) f(u + l * 0.7, u + l * 0.82, v + h * 0.45, v + h * 0.75, '#4a4d50', { maju: dalam + 0.016 });
      }
  };

  function selasar() {
    // lantai batu hitam keliling, dan plafon bilah kayu berlampu benam
    for (const q of [
      [13.6, 16.75, -11, 11],
      [-16.75, -13.6, -11, 11],
      [-11, 11, 13.6, 16.75],
    ]) {
      // yang rinci di masjid-teras.js
      if (!hp) continue;
      D.plat(petak(...q), LT + 0.014, '#35312f', { b: 'tembok' });
      D.plat(petak(...q), 4.06, '#7b4029', { turun: true, b: 'tembok' });
    }
    if (!hp) return; // selebihnya di masjid-selasar.js
    const utara = muka(-13.6, 13.6, -17, 13.6).U,
      timur = muka(-13.6, 13.6, -17, 13.6).T;
    loker(utara, utara.L - 8, utara.L - 6.2, LT, LT + 1.55, 0.38);
    // rak sepatu kayu dan meja kecil di samping pintu timur
    timur.kotak(timur.L / 2 + 2.2, timur.L / 2 + 3.2, LT, LT + 0.75, 0.42, '#9a6a44', { mulai: 0.06 });
    // kantor di ujung barat selasar selatan: kaca gelap berbingkai hitam, papan nama putih di atasnya
    const k = muka(-18, -11, -18, -11).T,
      [a, b] = [k.L - 5.6, k.L - 2.7];
    F.dindingkaca(k, a, b, LT + 0.05, 3.1, {
      kolom: 4,
      baris: 2,
      kaca: '#2a3436',
      rangka: '#1b1e20',
      tebal: 0.08,
      tonjol: 0.05,
    });
    k(a, b, 3.1, 4.05, '#eceee9', { maju: 0.05 });
  }

  function serambi() {
    // undakan lebar krem dengan garis hitam di tengah pijakan, naik dari serambi ke selasar
    const p = muka(-16.8, 16.8, -17, 16.8).U,
      c = p.L / 2;
    if (!hp)
      for (let i = 1; i < 6; i++) {
        const v = LT - ((LT - 0.05) / 6) * i,
          d = 0.32 * i;
        // pijakannya cokelat abu, bibirnya tetap krem (foto 950)
        kotak(16.8 + d - 0.32, 16.8 + d - 0.045, 0.25, 5.25, v, v + 0.006, '#a99d8e');
        // garis hitam menyambung dengan garis lantai di t 5,05, 3,10, dan 1,15
        for (const e of [-5.15, -3.2, -1.25]) p.kotak(c + e - 0.085, c + e + 0.085, 0, v + 0.01, d + 0.004, '#26221f');
        // tiga alur tipis penahan licin di bibir pijakan
        for (const o of [0.075, 0.1, 0.125])
          p.kotak(c - 5.25, c - 0.25, v - 0.01, v + 0.009, 0.008, '#5b5047', { mulai: d - o });
      }
    // tepi atap di luar kisi; plafon dan lantai yang rinci digambar masjid-teras.js
    D.plat(petak(17, 29.7, -12.9, 12.9), 3.83, '#9a5f3f', { turun: true, b: hp ? 'tembok' : 'bilah' });
    if (hp) D.plat(petak(18.2, 28, -11, 11), 0.056, '#cfcac0');
  }

  function aula() {
    // loker dan papan sekat di kaki tiang, lampu gantung, alas karet, dan tulisan batas suci
    for (const s of [-1, 1]) {
      // papan partisi sepasang di dua kaki tiang tiap sisi: bata, atau merah muda pucat (foto 892 dan 895)
      const [BT, PC] = ['#b06a48', hp ? '#c9a596' : '#d9beb2'];
      for (const [i, w, v] of s > 0
        ? [
            [1, PC, PC],
            [2, BT, PC],
          ]
        : [
            [1, BT, BT],
            [2, BT, PC],
          ]) {
        const t = 19.4 + i * 4.4,
          u = s * 11.2;
        for (const [k, c] of [
          [-1, w],
          [1, v],
        ]) {
          const [p, q] = [t + k * 0.25, t + k * 1.42].sort((x, y) => x - y),
            e = !hp && i === 2 && k < 0 ? 0.17 : 0.05; // yang dekat wudu berupa kotak tebal
          if (hp) {
            kotak(u - e, u + e, p, q, 0.17, 1.42, c);
            continue;
          }
          // papannya dipindah-pindah orang, jadi berdirinya tidak sejajar; lisnya tepi tripleks yang terkelupas
          const [x, , z] = titik3(u + 0.1 * (undi(t, k, 351) - 0.5), (p + q) / 2, 0),
            r = 0.3661 + 0.11 * (undi(k, t, 352) - 0.5) * (i === 1 ? 1.6 : 1),
            [l, m] = [2 * e, q - p];
          D.kotak(x, z, l, m, 0.17, 1.42, r, c, { b: 'catmasjid' });
          if (e > 0.1) continue; // kotak tebalnya terakota polos sampai ke ujung
          D.kotak(x, z, l + 0.006, m + 0.012, 0.155, 0.19, r, '#7d675c');
          D.kotak(x, z, l + 0.006, m + 0.012, 1.405, 1.43, r, '#a08a7d');
          for (const o of [-1, 1]) {
            const w = (o * (m - 0.014)) / 2;
            D.kotak(x - 0.355 * w, z + 0.935 * w, l + 0.01, 0.022, 0.17, 1.42, r, '#957f72');
          }
        }
      }
    }
    // loker logam putih: dua tumpuk mengapit tiang sisi utara, pintunya menghadap tempat wudu (foto 910). Tiang yang mana kira-kira
    for (const t of [19.4, 32.6])
      for (const k of [-1, 1]) {
        const [a, b] = [t + k * 0.24, t + k * 1.34].sort((x, y) => x - y),
          [u0, u1] = [11.5, 11.9],
          H = k > 0 ? 1.96 : 1.66;
        kotak(u0, u1, a, b, 0.14, H, hp ? '#dfe2e1' : '#a8adab');
        if (!hp) for (const f of Object.values(muka(u0, u1, a, b))) f(0.015, f.L - 0.015, 0.16, H - 0.015, '#cfd3d0', { maju: 0.004 }); // prettier-ignore
        loker(muka(u0, u1, a, b).U, 0.01, b - a - 0.01, 0.16, H, 0.01, true);
      }
    if (hp) return;
    for (const u of [-7, 0, 7])
      for (const t of [23.8, 30.5, 37.2]) {
        const [x, , z] = titik3(u, t, 0),
          y = 5.6 + (u ? 0 : 1.5);
        D.tabung(x, z, 0.02, y + 0.2, y + (u ? 1.4 : 1.6), '#4c4f50', { n: 5, tutup: false });
        D.tabung(x, z, 0.36, y, y + 0.22, '#cfd2cf', { n: 12, r1: 0.1 });
        D.tabung(x, z, 0.12, y - 0.1, y + 0.02, '#fdf8e6', { n: 8 });
      }
    // garis ubin krem di tepi timur, di luar garis ini alas kaki dipakai
    kotak(-13.6, 13.6, 42.4, 42.7, 0.14, 0.152, '#d8cfb8');
  }

  // ruang salat: kaligrafi bundar di dua panel yang mengapit mihrab, papan waktu salat, lampu bola, dan kipas
  function ruang(q) {
    const c = q.L / 2;
    for (const s of [-1, 1]) {
      const u = c + s * 5.3,
        n = hp ? 8 : 20,
        d = 0.66;
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map(j => (2 * Math.PI * j) / n),
          P = w => F.L3(q, u + 0.52 * Math.cos(w), d, 6.35 + 0.52 * Math.sin(w));
        D.balok(P(a), P(b), 0.06, '#5b5b57');
      }
      if (hp) continue;
      // cincin dalam saja: tulisannya belum ada foto dekatnya, jadi tidak dikarang
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map(j => (2 * Math.PI * j) / n),
          P = w => F.L3(q, u + 0.4 * Math.cos(w), d, 6.35 + 0.4 * Math.sin(w));
        D.balok(P(a), P(b), 0.025, '#77766f');
      }
      // pengeras suara kecil di bawahnya
      q.kotak(u - 0.12, u + 0.12, 3.6, 3.95, 0.26, '#9b9d9b', { mulai: 0.6 });
    }
    // papan waktu salat menyala merah di balok selatan
    kotak(-13.55, -13.47, -1.1, 1.1, 4.25, 4.6, '#1a1210');
    kotak(-13.47, -13.455, -1, 1, 4.33, 4.52, '#ff2a1c');
    for (const s of [-1, 1]) for (const t of [-5.1, 5.1]) bola(s * 13.1, t, 3.75);
    for (const u of [-5.1, 5.1]) bola(u, 13.1, 3.75);
  }

  // balkon utara: dua sekat kaca buram berbingkai hitam melintang, lampu benam, dan papan tulis di antaranya
  function balkon() {
    for (const t of [-10.9, -3.75])
      for (const s of [-1, 1]) {
        const f = F.depan(...[13.8, 16.4].map(u => titik3(u, t, 0)).map(([x, , z]) => [x, z])),
          g = s > 0 ? f : F.depan(f.titik(f.L), f.titik(0));
        F.dindingkaca(g, 0.02, g.L - 0.02, 4.82, 7.9, {
          kolom: hp ? 2 : 4,
          baris: 3,
          kaca: '#a9b4b4',
          rangka: '#1d2123',
          tebal: 0.08,
          tonjol: 0.04,
        });
      }
    if (hp) return;
    for (const t of [-9, -5.6, -1.5, 2.6, 6.7]) {
      kotak(15, 15.28, t - 0.14, t + 0.14, 7.84, 7.9, '#fdf9ea', { bawah: true });
    }
  }

  // sisi selatan: tangga, ramp hijau di sampingnya, kanopi seng melengkung di atas ramp, dan taman duduk di baratnya
  function tangga(lembar) {
    // tingginya bertingkat: jalan bata di selatan, naik ke jalur hijau, lalu ramp atau tangga ke lantai masjid
    const [t0, t1] = [0.55, 2.5],
      JH = 0.3,
      atas = -18.4,
      bawah = -27.5,
      ujung = -36.4,
      HIJAU = hp ? '#4c7a62' : '#f0dcd0', // pengali gambar lantai hijau di Tinggi dan Ultra
      CAT = hp ? 'tembok' : 'lantaihijau',
      TEPI = '#b5b9b4',
      q = (u, t, y) => titik3(u, t, y),
      landai = (u0, u1, y0, y1) => {
        D.bidang(CAT, [q(u0, t0, y0), q(u1, t0, y1), q(u1, t1, y1), q(u0, t1, y0)], [0, 1, 0], C(HIJAU));
        for (const t of [t0, t1])
          for (const s of [-1, 1])
            D.bidang(
              'tembok',
              [q(u0, t, 0), q(u1, t, 0), q(u1, t, y1 + 0.1), q(u0, t, y0 + 0.1)],
              arahTimur(s),
              C(TEPI),
            );
        for (const t of [t0, t1]) D.balok(q(u0, t, y0 + 0.06), q(u1, t, y1 + 0.06), 0.12, TEPI, { h: 0.12 });
        if (hp) return;
        for (let u = u0 + 0.4; u < u1 - 0.35; u += 0.6) {
          // alur panah penahan licin
          const y = y0 + ((u - u0) / (u1 - u0)) * (y1 - y0) + 0.012,
            n = y + (0.3 / (u1 - u0)) * (y1 - y0);
          D.balok(q(u, t0 + 0.12, y), q(u + 0.3, 1.52, n), 0.03, '#3a6350', { h: 0.012 });
          D.balok(q(u + 0.3, 1.52, n), q(u, t1 - 0.12, y), 0.03, '#3a6350', { h: 0.012 });
        }
      };
    kotak(atas, -16.8, -2.6, 2.6, 0, LT, '#a9a59a'); // bordes di depan pintu
    kotak(ujung, atas, -1.3, t0 - 0.06, 0, JH, HIJAU, { b: CAT });
    kotak(ujung, bawah, t0 - 0.06, 2.62, 0, JH, HIJAU, { b: CAT });
    kotak(ujung, atas, -1.42, -1.3, 0, JH + 0.06, TEPI);
    kotak(ujung, bawah, 2.62, 2.74, 0, JH + 0.06, TEPI);
    landai(bawah, atas, JH, LT);
    landai(ujung - 2.6, ujung, 0.04, JH);
    // empat anak tangga ke bordes, dan dua dari jalan bata ke jalur hijau
    for (let i = 1; i < 4; i++)
      kotak(atas - 0.34 * i, atas, -2.6, t0 - 0.06, 0, LT - ((LT - JH) / 4) * i, i % 2 ? '#a19a90' : '#aea79c');
    // di barat jalur hijau tangganya turun terus sampai tanah
    for (let i = 4; i < 6; i++)
      kotak(
        atas - 0.34 * i,
        atas - 0.34 * (i - 1),
        -2.6,
        -1.42,
        0,
        LT - ((LT - JH) / 4) * i,
        i % 2 ? '#a19a90' : '#aea79c',
      );
    kotak(ujung - 0.36, ujung, -1.3, t0 - 0.06, 0, JH / 2, HIJAU, { b: CAT });
    // pegangan pipa di antara tangga dan ramp
    const Y0 = u => JH + ((u - bawah) / (atas - bawah)) * (LT - JH);
    for (const h of hp ? [0.85] : [0.45, 0.85])
      D.balok(q(-23.6, t0, Y0(-23.6) + h), q(atas, t0, LT + h), 0.045, '#d5d8d6');
    for (const u of [-23.6, -21, atas]) D.balok(q(u, t0, Y0(u)), q(u, t0, Y0(u) + 0.85), 0.045, '#d5d8d6');
    // tangga samping berdinding batu, turun dari bordes ke taman duduk
    for (let i = 0; i < 4; i++)
      kotak(atas, atas + 1.35, -2.6 - 0.32 * (i + 1), -2.6, 0, LT - 0.19 * (i + 1), i % 2 ? '#c4b9ae' : '#b9aea3');
    for (const u of [atas - 0.2, atas + 1.35]) {
      const lebar = 0.2,
        P = (e, t, y) => q(u + e, t, y);
      for (const [e, s] of [
        [0, -1],
        [lebar, 1],
      ])
        D.bidang(
          hp ? 'tembok' : 'batukali',
          [P(e, -4.5, 0), P(e, -2.6, 0), P(e, -2.6, LT + 0.75), P(e, -4.5, 0.75)],
          [0.934 * s, 0, 0.358 * s],
          C('#77746d'),
        );
      // kedua ujungnya ditutup supaya dinding tidak tembus pandang
      for (const [t, h, s] of [
        [-4.5, 0.75, -1],
        [-2.6, LT + 0.75, 1],
      ])
        D.bidang(
          hp ? 'tembok' : 'batukali',
          [P(0, t, 0), P(lebar, t, 0), P(lebar, t, h), P(0, t, h)],
          arahTimur(s),
          C('#77746d'),
        );
      D.balok(P(0.1, -4.55, 0.76), P(0.1, -2.6, LT + 0.76), 0.28, '#8c908d', { h: 0.1 });
    }
    // kanopi melengkung
    const n = hp ? 3 : 6,
      T = i => -1.6 + (4.6 * i) / n,
      Y = i => 3.1 + 0.75 * Math.sin((Math.PI * i) / n);
    for (let i = 0; i < n; i++) {
      const w = -Math.cos((Math.PI * (i + 0.5)) / n) * 0.45;
      lembar(
        [q(-20.4, T(i), Y(i)), q(-20.4, T(i + 1), Y(i + 1)), q(-37, T(i + 1), Y(i + 1)), q(-37, T(i), Y(i))],
        [-0.355 * w, 1, 0.935 * w],
        '#a9aaa2',
      );
    }
    for (let k = 0; k < (hp ? 3 : 5); k++) {
      const u = -20.6 - (k * 16.2) / (hp ? 2 : 4);
      for (let i = 0; i < n; i++) D.balok(q(u, T(i), Y(i) - 0.06), q(u, T(i + 1), Y(i + 1) - 0.06), 0.06, '#d3d4cc');
      for (const i of [0, n]) {
        const [x, , z] = q(u, T(i), 0);
        D.tabung(x, z, 0.055, 0, 3.1, '#dfe0da', { n: 6, tutup: false });
        if (!hp) kotak(u - 0.16, u + 0.16, T(i) - 0.16, T(i) + 0.16, 0, 0.62, '#a4a8a4');
      }
    }
    // taman duduk: lantai teraso, dua bak segi enam berbangku, patok batu, dan pakis
    kotak(-24.4, -16.9, -10.9, -2.7, 0, 0.05, '#bdb3a6');
    for (const [u, t] of [
      [-20.4, -8.6],
      [-22.3, -5.5],
    ]) {
      const [x, , z] = q(u, t, 0);
      // badan batu bertutup beton, pot bundar bergelang gelap di atasnya
      D.tabung(x, z, 1.05, 0, 0.5, hp ? '#7c7a74' : '#8b8880', { n: 6, b: hp ? 'tembok' : 'batukali' });
      D.tabung(x, z, 1.18, 0.5, 0.6, '#9aa09e', { n: 6 });
      D.tabung(x, z, 0.36, 0.6, 1, '#a3a8a6', { n: hp ? 6 : 12, r1: 0.46 });
      if (hp) continue;
      D.tabung(x, z, 0.475, 0.9, 1.02, '#5f6463', { n: 12, tutup: false });
      D.tabung(x, z, 0.43, 0.98, 1.01, '#4a3f30', { n: 12 });
      semai(x, z, 1, 14, 0.8);
      semai(x + 0.12, z - 0.1, 1, 9, 0.55);
    }
    for (let i = 0; i < 6; i++) {
      const t = -10.2 + i * 1.25;
      kotak(-24.55, -24.3, t - 0.13, t + 0.13, 0, 0.72, '#4b4d4a');
      kotak(-24.6, -24.25, t - 0.18, t + 0.18, 0.72, 0.8, '#8d9492');
      if (hp) continue;
      const [x, , z] = q(-24.9, t + 0.6, 0);
      semai(x, z, 0, 8, 0.6);
    }
    // alas karet di dekat tangga
    if (!hp) kotak(-18.2, -17.2, -5.8, -4.7, 0.05, 0.065, '#2d2f30');
  }
  // arah timur (1) atau barat (-1) masjid
  const arahTimur = s => [-0.355 * s, 0, 0.935 * s];
  // rumpun daun melengkung, tinggi r dari alas y
  const semai = (x, z, y, daun, r) => {
    if (tanam) return tanam(x, z, y, daun, r);
    for (let i = 0; i < daun; i++) {
      const a = i * 2.4 + 6 * undi(x, z),
        k = r * (0.6 + 0.5 * undi(x, i, z)),
        c = Math.cos(a),
        s = Math.sin(a),
        w = ['#5b7a34', '#6f8f3c', '#4a6a2e'][i % 3],
        m = [x + c * k * 0.35, y + k * 0.75, z + s * k * 0.35];
      D.balok([x, y, z], m, 0.09, w, { h: 0.02 });
      D.balok(m, [x + c * k * 0.85, y + k * 0.6, z + s * k * 0.85], 0.08, w, { h: 0.015 });
    }
  };
  return { sekatKayu, selasar, serambi, aula, ruang, balkon, tangga, semai };
}
