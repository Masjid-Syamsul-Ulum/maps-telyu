// Masjid Syamsul Ulum: ruang utama, serambi kisi, aula beratap lengkung, paviliun, menara, dan halamannya.
// Bentuknya dari foto 360 di sekeliling dan di dalam masjid (31 Desember 2026). Isi bangunan kecil cukup bentuk sederhana.
//   await masjid(K, D, F, T)          bangunan, dipanggil gedung.js
//   tanahMasjid({ datar, garis, kanstin })   halaman, dipanggil tanah.js
//   kebunMasjid(terpakai, hp)        pohon dan semak, dipanggil pohon.js
// Letak ditulis sebagai [u, t]: meter ke utara dan ke timur dari pusat masjid (lihat msu di denah.js).
import { ruangSalat, ruangTampak } from './masjid-dalam.js';
import { salat, bahanSalat } from './masjid-salat.js';
import { rincian } from './masjid-rincian.js';
import { undakanAula, wudu as isiWudu } from './masjid-wudu.js';
import { selasar as isiSelasar } from './masjid-selasar.js';
import { vip } from './masjid-vip.js';
import { teras } from './masjid-teras.js';
import { luar } from './masjid-luar.js';
import { jalanMasuk, tanahMasuk } from './masjid-jalan.js';
import { atap, DAK } from './masjid-atap.js';
import { msu, petakMsu as petak, SETAPAK_MSU } from './denah.js';
import { undi } from '../../perkakas/fasad.js';
import { pohonBarat } from './masjid-kebun.js';
const PUTAR = 0.3661,
  BATU = '#c9bfad',
  GADING = '#dcd6c8',
  BIRU = '#acb6b4',
  LIS = '#a3adb4',
  KAYU = '#8a563c',
  GELAP = '#1d2224';

// kisi bintang segi delapan, dilukis sendiri; lubangnya tembus pandang
function kisi(T, hp) {
  const n = hp ? 128 : 256,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  g.strokeStyle = '#fff';
  g.lineWidth = n * 0.034;
  const s = n / 2;
  for (let i = -1; i < 3; i++)
    for (let j = -1; j < 3; j++) {
      const x = (i + 0.5) * s,
        y = (j + 0.5) * s;
      for (const a of [0, Math.PI / 4]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.strokeRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6);
        g.restore();
      }
      for (let q = 0; q < 8; q++) {
        const a = (q * Math.PI) / 4;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42);
        g.lineTo(x + Math.cos(a) * s * (q % 2 ? 0.71 : 0.5), y + Math.sin(a) * s * (q % 2 ? 0.71 : 0.5));
        g.stroke();
      }
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = hp ? 2 : 8;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, alphaTest: 0.4, roughness: 0.8, side: T.DoubleSide });
}

// lantai kayu mengilap: bilah pendek berselang-seling, warnanya sedikit berbeda-beda
function parket(T, hp) {
  const n = 256,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d');
  for (let j = 0; j < 16; j++)
    for (let i = -1; i < 4; i++) {
      const v = 212 + 36 * undi(i & 3, j, 2);
      g.fillStyle = `rgb(${v | 0},${(v * 0.98) | 0},${(v * 0.95) | 0})`;
      g.fillRect(i * 64 + (j % 4) * 16, j * 16, 63.6, 15.7);
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = hp ? 2 : 8;
  return new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.38, envMapIntensity: 0.4 });
}

const BETON = '#a29f94';

export async function masjid(K, D, F, T, luaran = null) {
  const hp = K.ringkas; // K.luarSaja = game: isi ruang salat tidak dibuat dan cerminnya tidak dimuat, yang tampak dari luar sama
  K.BAHAN.kisi ||= ['kisi', kisi(T, hp), 0.95];
  K.BAHAN.parket ||= ['parket', parket(T, hp), 1.2];
  if (!hp) bahanSalat(T, K);
  // kotak di koordinat setempat, dan mukanya: B barat, U utara, T timur, S selatan
  const kotak = (u0, u1, t0, t1, y0, y1, w, o) =>
      D.kotak(...msu((u0 + u1) / 2, (t0 + t1) / 2), u1 - u0, t1 - t0, y0, y1, PUTAR, w, o),
    muka = (u0, u1, t0, t1) => {
      const [B, U, Tm, S] = [
        [msu(u1, t0), msu(u0, t0)],
        [msu(u1, t1), msu(u1, t0)],
        [msu(u0, t1), msu(u1, t1)],
        [msu(u0, t0), msu(u0, t1)],
      ].map(q => {
        // F.depan melihat dari luar: kanan muka barat adalah selatan
        return F.depan(...q);
      });
      return { B, U, T: Tm, S };
    },
    titik3 = (u, t, y) => {
      const [x, z] = msu(u, t);
      return [x, y, z];
    },
    arah = (u, y, t) => [0.934 * u - 0.355 * t, y, 0.358 * u + 0.935 * t],
    C = K.C,
    // lembar atap: bahan seng tampak dari dua sisi; di mode ringkas dibuat dua muka dari bahan tembok yang sudah ada
    lembar = (P, N, w, b = 'seng') => {
      D.bidang(hp ? 'tembok' : b, P, N, C(w));
      if (hp)
        D.bidang(
          'tembok',
          P.map(([x, y, z]) => [x, y - 0.04, z]),
          N.map(v => -v),
          C(w, 0.6),
        );
    };
  // bingkai runcing khas masjid: v0 kaki, vb bahu, vp puncak
  const runcing = (f, u, w, v0, vb, vp, { warna = '#e6e2d6', tebal = 0.12, tonjol = 0.12, kaca = '#2b3336' } = {}) => {
    const q = [
      [u - w / 2, v0],
      [u + w / 2, v0],
      [u + w / 2, vb],
      [u, vp],
      [u - w / 2, vb],
    ];
    if (kaca)
      D.bidang(
        'kacarata',
        q.map(([a, v]) => F.L3(f, a, 0.04, v)),
        f.N,
        C(kaca, 0.7 + 0.6 * undi(u, v0, f.L)),
      );
    // tepi luar dan dalam lis bertemu di garis bagi sudutnya, jadi bahu dan puncaknya rapat dan sejajar dinding
    const tepian = r =>
        q.map((p, i) => {
          const [e, g] = [q[(i + 4) % 5], q[(i + 1) % 5]].map((o, k) => {
            const [x, y] = k ? [o[0] - p[0], o[1] - p[1]] : [p[0] - o[0], p[1] - o[1]],
              l = Math.hypot(x, y);
            return [y / l, -x / l];
          });
          const k = r / (1 + e[0] * g[0] + e[1] * g[1]);
          return [p[0] + (e[0] + g[0]) * k, p[1] + (e[1] + g[1]) * k];
        }),
      [L, I] = [tepian(tebal / 2), tepian(-tebal / 2)],
      d = tonjol + 0.02,
      w3 = C(warna),
      balik = f.N.map(v => -v),
      muka4 = (P, N) =>
        D.bidang(
          'tembok',
          P.map(([p, m]) => F.L3(f, p[0], m, p[1])),
          N,
          w3,
        );
    for (let i = hp || kaca ? 1 : 0; i < 5; i++) {
      const j = (i + 1) % 5,
        [x0, , z0] = F.L3(f, 0, 0, 0),
        [x1, , z1] = F.L3(f, 1, 0, 0),
        [a, b] = [q[j][0] - q[i][0], q[j][1] - q[i][1]],
        N = [(x1 - x0) * b, -a, (z1 - z0) * b];
      muka4([[L[i], d], [L[j], d], [I[j], d], [I[i], d]], f.N); // prettier-ignore
      muka4([[L[i], -0.02], [L[j], -0.02], [L[j], d], [L[i], d]], N); // prettier-ignore
      muka4([[I[i], -0.02], [I[j], -0.02], [I[j], d], [I[i], d]], N.map(v => -v)); // prettier-ignore
      if (!kaca) muka4([[L[i], -0.02], [L[j], -0.02], [I[j], -0.02], [I[i], -0.02]], balik); // prettier-ignore
    }
  };
  const jendelakecil = (f, u, V) => {
    for (const v of V) {
      if (!hp) {
        // batu di sekeliling jendela dipotong persegi, tepinya garis gelap tipis (foto 665 dan 804)
        f(u - 0.5, u + 0.5, v - 0.5, v + 0.5, '#7d725c', { maju: 0.026 });
        f(u - 0.485, u + 0.485, v - 0.485, v + 0.485, BATU, { maju: 0.032 });
      }
      f.kotak(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 0.07, hp ? '#dcd6c6' : '#c3bba8');
      f(u - 0.23, u + 0.23, v - 0.23, v + 0.23, GELAP, { maju: 0.085 });
    }
  };

  // ---------- ruang utama: empat sudut batu krem, di antaranya dinding biru abu berjendela runcing dan serambi terbuka ----------
  const HS = 10.7,
    LT = 1; // tinggi menara sudut dan lantai (enam anak tangga dari serambi)
  const PLAFON = luaran ? ['#ffffff', { b: 'plafonluar', turun: true }] : [KAYU, { b: 'tembok', turun: true }];
  const rinci = hp ? null : salat({ T, D, F, LT, msu, titik3, undi }),
    halamannya = rinci && teras({ D, F, msu, titik3, undi, S: rinci }),
    kiblat = rinci && vip({ D, F, S: rinci, C, titik3, undi });
  const isi = rincian({ hp, T, K, D, F, LT, C, muka, petak, kotak, titik3, undi, tanam: halamannya?.semai }),
    tepi = luar({ hp, D, F, C, muka, petak, kotak, titik3, undi, semai: isi.semai }),
    genting = atap({ hp, D, F, C, petak, kotak, titik3, undi, msu, LIS, BATU, luaran });
  for (const [u0, t0] of [
    [11, -18],
    [11, 11],
    [-18, -18],
    [-18, 11],
  ]) {
    const m = muka(u0, u0 + 7, t0, t0 + 7);
    luaran?.menara();
    // sisi yang menghadap ruang salat dibuka: di sana dindingnya digambar bersama ruangnya, di garis 13,6 m
    D.dinding(petak(u0, u0 + 7, t0, t0 + 7), 0, DAK, BATU, { lewat: [t0 > 0 ? 0 : 2, u0 > 0 ? 3 : 1] });
    {
      const f = t0 > 0 ? m.B : m.T,
        ujung = Math.abs(f.titik(0)[0] - msu(u0 > 0 ? 18 : -18, t0 > 0 ? 11 : -11)[0]) < 0.01;
      // yang rinci sudah menutup ujung selasarnya sendiri sampai 16,6 m (balkon di masjid-salat.js)
      const l = rinci && !K.luarSaja ? 1.42 : 4.4;
      f(ujung ? 0 : 7 - l, ujung ? l : 7, 0, DAK, BATU, { b: 'tembok' });
      // sisi yang menghadap utara dan selatan juga: dari dinding ruang sampai sudut menaranya. Tanpa ini bagian dalam menara terbuka
      const g = u0 > 0 ? m.S : m.U,
        lg = t0 > 0 ? l : 1.02;
      if (u0 > 0 === t0 > 0) g(7 - lg, 7, 0, DAK, BATU, { b: 'tembok' });
      else g(0, lg, 0, DAK, BATU, { b: 'tembok' });
    }
    luaran?.dinding();
    D.plat(petak(u0, u0 + 7, t0, t0 + 7), DAK, BETON);
    genting.tepiMenara(u0, t0, HS);
    for (const n of ['B', 'U', 'T', 'S']) {
      const luar = { B: t0 < 0, T: t0 > 0, U: u0 > 0, S: u0 < 0 }[n],
        f = m[n];
      if (!luar) {
        if (n === 'B' || n === 'T') jendelakecil(f, 3.5, [8.9]);
        continue;
      }
      if (!hp) {
        // kaki dinding lembap dan berlumut
        kiblat.kaki(f, 0, f.L, 1.5, '#6f674c', 0.02);
      }
      // kaki dinding batu dengan jendela kecil berderet, di bawah lantai ruang
      if (t0 > 0) {
        f(0, f.L, 0, LT, '#6f6d67', { b: hp ? 'tembok' : 'batukali', maju: 0.05 });
        f(0, f.L, LT, LT + 0.08, '#a9a59a', { maju: 0.06 });
        for (let u = 0.8; u < f.L - 0.6; u += 1.35) {
          f(u - 0.06, u + 0.66, 0.32, 0.88, '#c3c1b9', { maju: 0.06 });
          f(u, u + 0.6, 0.38, 0.82, GELAP, { maju: 0.07 });
        }
      }
      // jendelanya dekat ke sisi yang bersambung dengan dinding tengah
      const kanan = { B: u0 > 0, U: t0 > 0, T: u0 < 0, S: t0 < 0 }[n];
      jendelakecil(f, kanan ? 5.3 : 1.7, n === 'U' ? [5.6, 7.4, 9.2] : [1.5, 3.7, 5.9, 8.1]);
    }
    if (t0 > 0) {
      // celah gelap tegak di sudut timur
      const f = u0 > 0 ? m.U : m.S;
      for (const e of [0.7, 1.5, 2.3])
        f(u0 > 0 ? e - 0.09 : f.L - e - 0.09, u0 > 0 ? e + 0.09 : f.L - e + 0.09, 0.4, HS - 0.2, '#3d3a34');
    }
  }
  await K.jeda();
  // badan: lantai bawah menjorok ke dalam, lantai atas maju; sisi barat menerus sampai atas
  kotak(-16.8, 16.8, -17, 16.8, 0, LT, '#a9a59a');
  D.dinding(petak(-16.6, 16.6, -17, 16.6), 4.1, 8.9, BIRU, { lewat: [0] });
  for (const q of [
    [13.7, 16.6, -11, 11],
    [-16.6, -13.7, -11, 11],
    [-11, 11, 13.7, 16.6],
  ])
    D.plat(petak(...q), 4.1, ...PLAFON);
  const badan = muka(-16.6, 16.6, -17, 16.6),
    dalam = muka(-13.6, 13.6, -17, 13.6),
    pinggir = muka(-16.8, 16.8, -17, 16.8);
  for (const n of ['U', 'T', 'S']) {
    const f = badan[n],
      g = dalam[n],
      p = pinggir[n],
      c = f.L / 2,
      cp = p.L / 2,
      cg = n === 'U' ? 13.6 : n === 'S' ? 17 : g.L / 2; // sumbu pintu: sisi U dan S lebih panjang ke barat
    // empat kelompok jendela: satu lebar tinggi diapit dua yang ramping
    for (let i = 0; i < 4; i++) {
      const m = c - 8.25 + i * 5.5;
      runcing(f, m, 1.35, 5.1, 6.6, 7.6);
      for (const e of [-1.45, 1.45]) runcing(f, m + e, 0.8, 5.1, 6.1, 6.8);
      if (hp) continue;
      tepi.jendela(f, m, 1.35, 5.1, 6.6, 7.6, 4.42);
      for (const e of [-1.45, 1.45]) tepi.jendela(f, m + e, 0.8, 5.1, 6.1, 6.8, 4.75);
    }
    F.kolom(
      f,
      [-10.8, -5.5, 0, 5.5, 10.8].map(e => c + e),
      4.1,
      8.7,
      { lebar: 0.42, tonjol: 0.35, warna: GADING },
    );
    F.kolom(
      p,
      [-10.8, -5.5, 0, 5.5, 10.8].map(e => cp + e),
      LT,
      4.1,
      { lebar: 0.5, tonjol: 0.12, warna: GADING },
    );
    // tiang dan sandaran juga dilihat dari dalam selasar, jadi muka belakangnya dibuat di sini
    const pb = F.depan(p.titik(p.L), p.titik(0));
    for (const e of [-10.8, -5.5, 0, 5.5, 10.8])
      pb(cp + e - 0.25, cp + e + 0.25, LT, 4.1, hp ? GADING : '#66717a', { maju: 0 });
    F.balok(f, [4.25], c - 11, c + 11, { tinggi: 0.45, tonjol: 0.3, warna: GADING });
    // pintu kayu berkaca di antara selasar dan ruang salat, terbuka di tengah; dilihat dari luar dan dari dalam
    for (const [a, b] of [
      [-10.95, -1.7],
      [1.7, 10.95],
    ])
      if (!rinci) isi.sekatKayu(g, cg + a, cg + b, LT + 0.02, 4.05);
    if (rinci) rinci.sekat(n);
    else g.kotak(cg - 1.7, cg + 1.7, LT + 2.5, 4.05, 0.05, '#6b3b28', { mulai: -0.05 });
    // f.kotak tidak bermuka belakang: sisi yang menghadap ruang salat dibuat sendiri
    if (!rinci)
      F.depan(g.titik(g.L), g.titik(0))(g.L - cg - 1.7, g.L - cg + 1.7, LT + 2.5, 4.05, '#6b3b28', { maju: 0.05 });
    // tembok sandaran berlubang kotak, terbuka di tengah untuk tangga
    // di utara tangganya hanya satu petak kolom, tepat di timur sumbu pintu serambi (dihitung dari foto 780)
    for (const [a, b] of {
      U: [
        [-10.6, -5.7],
        [0.2, 5.3],
        [5.7, 10.6],
      ],
      T: [
        [-10.6, -8],
        [8, 10.6],
      ],
      S: [
        [-10.6, -2.8],
        [2.8, 10.6],
      ],
    }[n]) {
      // prettier-ignore
      p.kotak(cp + a, cp + b, LT, LT + 0.95, 0.14, '#e4ded0', { mulai: -0.12 });
      pb(cp - b, cp - a, LT, LT + 0.95, '#e4ded0', { maju: 0.12 });
      if (!hp)
        for (let u = cp + a + 0.35; u < cp + b - 0.2; u += 0.5) {
          p(u - 0.1, u + 0.1, LT + 0.6, LT + 0.8, GELAP, { maju: 0.03 });
        }
    }
    // undakan: enam anak tangga di utara, lima yang lebar di timur; yang selatan ada di isi.tangga
    if (n === 'S') continue;
    const N = n === 'U' ? 6 : 5,
      dasar = n === 'U' ? 0.05 : 0.14,
      [e0, e1] = n === 'U' ? [-5.25, -0.25] : [-7.8, 7.8];
    for (let i = 1; i < N; i++)
      p.kotak(
        cp + e0,
        cp + e1,
        0,
        LT - ((LT - dasar) / N) * i,
        0.32 * i,
        n === 'U' ? '#d6ccba' : i % 2 ? '#5d5552' : '#4d4644',
        { mulai: 0 },
      );
  }
  await K.jeda();
  if (rinci) rinci.alih(isi.selasar);
  else isi.selasar();
  if (rinci && K.luarSaja) ruangTampak({ D, F, LT, msu, petak });
  else if (rinci) rinci.ruang();
  else ruangSalat({ hp, D, F, LT, C, rinci: isi, msu, petak, kotak, titik3, runcing, undi });
  await K.jeda();
  // tritisan lebar berlangit-langit kayu di antara menara sudut
  const EV = 8.15,
    TV = 0.75;
  for (const [a, b] of [
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    const q = (s, d, y) => titik3(a * d + (b ? s : 0), b * d + (a ? s : 0), y),
      N = y => arah(a, y, b);
    for (const [d0, d1, y0, y1, w, bh, ny] of [
      [16.6, 20.4, EV + 0.45, EV, PLAFON[0], PLAFON[1].b, -9],
      // atasnya dak beton datar, lalu bibir miring yang dicat
      [16.6, 19.2, DAK, DAK, BETON, 'tembok', 9],
      [19.2, 20.4, DAK, EV + TV, LIS, 'tembok', 2],
    ])
      D.bidang(bh, [q(-12.6, d0, y0), q(12.6, d0, y0), q(12.6, d1, y1), q(-12.6, d1, y1)], N(ny), C(w));
    D.bidang(
      'tembok',
      [q(-12.6, 20.4, EV), q(12.6, 20.4, EV), q(12.6, 20.4, EV + TV), q(-12.6, 20.4, EV + TV)],
      N(0),
      C(LIS),
    );
    for (const s of [-12.6, 12.6])
      D.bidang(
        'tembok',
        [q(s, 16.6, EV + 0.45), q(s, 20.4, EV), q(s, 20.4, EV + TV), q(s, 19.2, DAK), q(s, 16.6, DAK)],
        arah(b ? Math.sign(s) : 0, 0, a ? Math.sign(s) : 0),
        C(LIS),
      );
    if (!hp)
      for (let s = -10; s <= 10; s += 4)
        D.kotak(
          ...msu(a * 18.6 + (b ? s : 0), b * 18.6 + (a ? s : 0)),
          0.22,
          0.22,
          EV + 0.16,
          EV + 0.24,
          PUTAR,
          '#e9e4d6',
          { bawah: true },
        );
  }
  // atap tengah bertingkat, puncaknya bertiang kecil
  D.dinding(petak(-16.8, 16.8, -17, 16.8), 8.9, DAK, BATU);
  D.plat(petak(-16.8, 16.8, -17, 16.8), DAK, BETON);
  genting.tengah();
  genting.kiblat();
  genting.tandon();
  if (!hp) D.tabung(...msu(16.2, 16.2), 0.62, DAK, DAK + 1.6, '#b7462f', { n: 12 }); // tandon jingga di sudut timur laut

  // ---------- dinding kiblat: tiga panel biru abu dipisah celah gelap, dan pintu VIP berkanopi lengkung ----------
  await K.jeda();
  const wb = muka(-11, 11, -17, 0).B;
  // ruang imam dan pintunya menembus dinding ini (tertutup gerbang VIP dari luar), jadi di Tinggi dan Ultra diberi lubang
  const LB = [7.34, 13.16, LT, 3.98],
    potong = (a, b, y1) =>
      rinci && a < LB[0] && b > LB[1]
        ? [
            [a, LB[0], 0, y1],
            [LB[1], b, 0, y1],
            [LB[0], LB[1], 0, LB[2]],
            [LB[0], LB[1], LB[3], y1],
          ]
        : [[a, b, 0, y1]];
  for (const q of potong(0, 22, 10.2)) wb(...q, '#30363a', { b: 'tembok', maju: 0.02 });
  D.plat(petak(-11, 11, -17.7, -16.8), 10.25, BIRU);
  for (const [a, b] of [
    [0.75, 6.4],
    [7.2, 14.8],
    [15.6, 21.25],
  ]) {
    for (const q of potong(a, b, 10.25)) wb.kotak(...q, 0.75, BIRU);
    if (kiblat)
      for (const [x, y] of a < LB[0] && b > LB[1] ? [[a, 8.3], [12.5, b]] : [[a, b]]) kiblat.dinding(wb, x, y, 0.76); // prettier-ignore
    else if (!hp)
      for (let u = a; u < b - 0.1; u += 0.94) {
        const h = undi(u, 7);
        wb(u, Math.min(b, u + 0.95), 0, 0.2 + 0.55 * h, '#a1937a', { maju: 0.765 });
        if (h > 0.6 && !(rinci && u > LB[0] - 0.8 && u < LB[1] && 5 * h < 3))
          wb(u + 0.2, u + 0.3 + 0.4 * h, 1 + 5 * h, 1.2 + 5.6 * h, '#c3cbcb', { maju: 0.765 }); // cat mengelupas
      }
  }
  if (!hp)
    for (const u of [0.1, 6.5, 14.9, 21.35])
      for (const v of [2.2, 4.6, 7]) wb.kotak(u, u + 0.6, v, v + 0.7, 0.2, '#98a5a9');
  {
    const depan = [];
    for (let i = 0; i <= (hp ? 6 : 14); i++) {
      const a = -1 + (2 * i) / (hp ? 6 : 14);
      depan.push([5.2 * a, -19.6 - 3.3 * Math.sqrt(Math.max(0, 1 - a * a * 0.82))]);
    }
    const kan = [[5.2, -17.6], [-5.2, -17.6], ...depan].map(q => msu(...q)); // prettier-ignore
    if (rinci) kiblat.gerbang(depan);
    else kotak(-3.7, 3.7, -20.4, -17.4, 0, 3.6, '#c9cdca', { atap: false });
    // kanopinya diberi ceruk di Tinggi dan Ultra, supaya tidak menembus ruang imam
    const ceruk = rinci
      ? [[5.2, -17.6], [2.3, -17.6], [2.3, -19.05], [-2.3, -19.05], [-2.3, -17.6], [-5.2, -17.6]].map(q => msu(...q)) // prettier-ignore
      : kan.slice(0, 2);
    const bawah = [...ceruk, ...(rinci ? depan.map(([u, t]) => msu(u * 0.9, t < -21 ? t + 0.62 : t)) : kan.slice(2))]; // tepi miringnya digambar masjid-vip.js
    D.plat(bawah, 3.55, rinci ? '#dedfd9' : '#c9c6bd', { turun: true });
    D.dinding(bawah, 3.55, 4, '#d9d5c9');
    D.plat(kan, 4, '#b5b1a6');
    kotak(-4.6, 4.6, -23, -17.6, 0, 0.6, '#8f8983');
    for (let i = 0; i < (rinci ? 0 : 4); i++)
      kotak(-4.6 - 0.02 * i, 4.6 + 0.02 * i, -23 - 0.36 * (i + 1), -22, 0, 0.6 - 0.14 * (i + 1) + 0.02, '#99958e');
    if (!rinci) {
      for (const u of [-3.3, 3.3])
        kotak(u - 0.32, u + 0.32, -22.6, -21.96, 0.6, 3.55, F.cat('#a98263'), { atap: false });
      const f = F.depan(msu(3.7, -20.4), msu(-3.7, -20.4)),
        c = f.L / 2;
      f.kotak(c - 1.25, c + 1.25, 0.6, 3.05, 0.12, '#3a2f2a');
      F.dindingkaca(f, c - 1.02, c + 1.02, 0.65, 2.85, {
        kolom: 2,
        baris: 1,
        kaca: '#46504e',
        rangka: '#9a9c98',
        maju: 0.14,
      });
      F.tulis(f, c - 0.9, c + 0.9, 3.08, 3.42, { teks: ['VIP GATE'], warna: '#1f8a4d' });
      const g = F.depan(msu(4, -22.75), msu(-4, -22.75));
      F.tulis(g, 0.3, g.L - 0.3, 4, 4.85, { teks: ['SYAMSUL ULUM'], warna: '#12a35a', tebal: 800 }, { titik: 110 });
    }
    kiblat?.pipa();
    const h = muka(11, 18, 11, 18).T;
    F.tulis(h, 1.4, 6.4, 7.2, 8, { teks: ["SYAMSUL 'ULUM"], warna: '#2a8d72', tebal: 800 }, { titik: 110 });
  }

  // ---------- serambi utara: dinding kisi bintang berlubang runcing di bawah atap datar berlangit-langit kayu ----------
  await K.jeda();
  kotak(17, 28, -11, 11, 0, 0.05, '#b9b4a8');
  D.plat(petak(16.9, 29.8, -13, 13), 3.85, ...PLAFON);
  D.dinding(petak(16.9, 29.8, -13, 13), 3.85, 4.6, LIS);
  D.plat(petak(16.9, 29.8, -13, 13), 4.6, '#8f9290');
  halamannya?.serambi();
  halamannya?.pipi();
  halamannya?.tiang();
  if (rinci) undakanAula({ F, S: rinci, LT });
  if (rinci) isiSelasar({ F, S: rinci, undi, LT });
  if (rinci) rinci.alih(isi.serambi);
  else isi.serambi();
  const SK = hp ? 0.95 : 0.4; // satu pola kisi, meter
  const panel = (f, a, b) => {
    // satu petak: kisi di sekeliling lubang runcing, bingkai putih, ambang di bawah
    const m = (a + b) / 2,
      w = Math.min(1.15, (b - a) * 0.5),
      [v0, vb, vp, v1] = [0.55, 2.2, 2.8, 3.5],
      N = f.N,
      c = C(hp ? '#d3d6d6' : '#b3bbc7'),
      s = q =>
        D.bidang(
          'kisi',
          q.map(([u, v]) => F.L3(f, u, -0.1, v)),
          N,
          c,
          { uv: q.map(([u, v]) => [(u - m) / SK, v / (hp ? 0.95 : SK * Math.sqrt(3))]) },
        );
    s([
      [a, v0],
      [m - w / 2, v0],
      [m - w / 2, vb],
      [a, vb],
    ]);
    s([
      [m + w / 2, v0],
      [b, v0],
      [b, vb],
      [m + w / 2, vb],
    ]);
    s([
      [a, vb],
      [m - w / 2, vb],
      [m, vp],
      [m, v1],
      [a, v1],
    ]);
    s([
      [m + w / 2, vb],
      [b, vb],
      [b, v1],
      [m, v1],
      [m, vp],
    ]);
    runcing(f, m, w, v0, vb, vp, { warna: '#eceae3', tebal: 0.1, tonjol: 0.1, kaca: null });
    f.kotak(a, b, 0, v0, 0.22, GADING, { mulai: -0.2 });
    f.kotak(a, b, v1, 3.85, 0.22, GADING, { mulai: -0.2 });
  };
  const ser = muka(17, 28, -11, 11);
  for (const [f, U] of [
    [ser.U, [0.2, 2.45, 4.7, 6.95, 9.2, null, 12.8, 15.05, 17.3, 19.55, 21.8]],
    [ser.B, [0.2, 2.75, 5.3, 7.85, 10.4]],
    [ser.T, [0.6, 3.15, 5.7, 8.25, 10.8]],
  ]) {
    U.forEach((u, i) => {
      if (u === null) return;
      if (U[i + 1]) panel(f, u + 0.17, U[i + 1] - 0.17);
      f.kotak(u - 0.17, u + 0.17, 0, 3.85, 0.42, GADING, { mulai: -0.25 });
    });
  }
  if (!hp)
    for (let t = -9; t <= 9; t += 3.6) {
      kotak(28.81, 28.99, t - 0.09, t + 0.09, 3.79, 3.83, '#f0ead9', { bawah: true }); // lampu di bawah tritisan
    }

  // ---------- aula timur: atap lengkung rangka baja, tengahnya lembar tembus cahaya kejinggaan ----------
  await K.jeda();
  {
    const [t0, t1] = [18.6, 42.5],
      n = hp ? 6 : 12,
      R = 12.4,
      y = i => 4.3 + 4.4 * Math.sin((Math.PI * i) / n),
      e = i => -R + (2 * R * i) / n;
    kotak(-14, 14, 17.8, 43, 0, 0.14, '#4f7a63');
    tepi.batasSuci();
    // bagian yang selalu di bawah atapnya memakai bahan teduh; lembar atapnya sendiri kena matahari
    const teduh = () => !hp && D.sulih({ ...D.sulihDasar, tembok: 'tembokteduh', catmasjid: 'tembokteduh' });
    teduh();
    isi.aula();
    halamannya?.aula(y);
    for (let i = 0; i < n; i++) {
      const tengah = Math.abs(i + 0.5 - n / 2) < n / 6,
        q = [
          titik3(e(i), t0, y(i)),
          titik3(e(i + 1), t0, y(i + 1)),
          titik3(e(i + 1), t1, y(i + 1)),
          titik3(e(i), t1, y(i)),
        ],
        N = arah(-Math.cos((Math.PI * (i + 0.5)) / n) * 0.6, 1, 0);
      lembar(q, N, tengah ? '#d99a74' : hp ? '#66696a' : '#86898a', tengah ? 'tenda' : 'seng');
      for (let t = t0; t <= t1 + 0.1; t += (t1 - t0) / (hp ? 2 : 5)) {
        const a = titik3(e(i), t, y(i) - 0.1),
          b = titik3(e(i + 1), t, y(i + 1) - 0.1);
        D.balok(a, b, 0.09, hp ? '#54585a' : '#78746b');
        if (hp) continue;
        const c = titik3(e(i), t, y(i) - 0.65),
          d = titik3(e(i + 1), t, y(i + 1) - 0.65);
        D.balok(c, d, 0.07, hp ? '#54585a' : '#78746b');
        // anyaman kuda-kuda: siku-siku kecil rapat di antara batang atas dan bawah (foto 890)
        const p = (P, Q, r) => P.map((v, k) => v + (Q[k] - v) * r);
        for (let r = 0; r < 4; r++) {
          D.balok(p(c, d, r / 4), p(a, b, (r + 0.5) / 4), 0.035, '#716a5f');
          D.balok(p(a, b, (r + 0.5) / 4), p(c, d, (r + 1) / 4), 0.035, '#716a5f');
        }
      }
    }
    // tritisan landai di kedua sisi panjang, talangnya, dan tiang beton
    for (const s of [-1, 1]) {
      lembar(
        [titik3(s * 11.9, t0, 4.5), titik3(s * 11.9, t1, 4.5), titik3(s * 14.9, t1, 3.5), titik3(s * 14.9, t0, 3.5)],
        arah(s * 0.3, 1, 0),
        '#8f8f8a',
      );
      D.balok(titik3(s * 14.95, t0, 3.45), titik3(s * 14.95, t1, 3.45), 0.12, '#b9bbb6');
      for (let i = 0; i < 6; i++) {
        const t = 19.4 + i * 4.4;
        // tiang baja ramping di atas umpak hitam
        const [B1, B2] = hp ? [0.17, 0.12] : [0.1, 0.075],
          BAJA = hp ? '#85888a' : '#8d857c';
        kotak(s * 11.7 - B1, s * 11.7 + B1, t - B1, t + B1, 0, 4.4, BAJA, { atap: false });
        kotak(s * 13.7 - B2, s * 13.7 + B2, t - B2, t + B2, 0, 3.9, BAJA, { atap: false });
        if (!hp) {
          kotak(s * 11.7 - 0.2, s * 11.7 + 0.2, t - 0.2, t + 0.2, 0, 0.52, '#232527');
          kotak(s * 13.7 - 0.16, s * 13.7 + 0.16, t - 0.16, t + 0.16, 0, 0.42, '#232527');
          D.balok(titik3(s * 11.7, t, 3.1), titik3(s * 13, t, 4.1), 0.07, BAJA); // sokong miring ke tritisan
          D.balok(titik3(s * 13.7, t, 2.9), titik3(s * 14.7, t, 3.5), 0.07, '#a5a8a6');
        }
      }
    }
    if (!hp) D.sulih(D.sulihDasar);
  }

  // ---------- tempat wudu di timur laut: ujungnya batu krem, sisi panjangnya hijau abu dengan kaca blok dan roster bata ----------
  await K.jeda();
  if (rinci) isiWudu({ D, F, S: rinci, kotak, petak, undi, semai: isi.semai, titik3, BATU, KAYU, LIS });
  else tepi.wudu({ BATU, KAYU, LIS });

  // ---------- paviliun di barat daya: atap datar bertepi abu, tiang miring ke luar, meja panjang berhias roster ----------
  await K.jeda();
  {
    const [u0, u1, t0, t1] = [-29.6, -19.6, -22, -12],
      m = muka(u0, u1, t0, t1),
      w = hp ? '#b9bdb8' : '#9ea4a3',
      H = 3.35;
    kotak(u0, u1, t0 - 0.2, t1, 0, 0.32, '#6e5447');
    kotak(u0, u0 + 0.2, t0, t1, 0, H, w, { atap: false });
    kotak(u1 - 0.2, u1, t0 + 3, t1, 0, H, w, { atap: false });
    kotak(u0, u1, t1 - 0.2, t1, 0, H, '#3b3f40', { atap: false });
    kotak(u0, u1, t1, t1 + 0.05, 0, H, hp ? '#bfc4c1' : '#9fa6a6', { atap: false }); // sisi luarnya panel abu bersambungan
    if (!hp) for (let u = 1.3; u < 9.5; u += 1.3) m.T(u - 0.012, u + 0.012, 0, H, '#7d8381', { maju: 0.06 });
    m.S(1, 4.2, 1.1, 2.4, GELAP, { maju: 0.04 });
    for (let i = 0; i < (hp ? 1 : 4); i++) m.S(1, 4.2, 2.45 + i * 0.2, 2.6 + i * 0.2, KAYU, { maju: 0.05 });
    for (const u of [u0 + 0.25, -26.4, -23, u1 - 0.25])
      D.balok(titik3(u, t0 + 0.3, 0.3), titik3(u, t0 - 0.35, H), 0.34, w, { h: 0.5 });
    if (rinci) {
      // foto 681 dan 701: dalamnya teduh dan gelap, di antara tiang tergantung bilah kayu, dan di muka tiangnya ada saklar
      const teduh = '#5d605d';
      kotak(u0 + 0.2, u0 + 0.22, t0, t1, 0.32, H, teduh, { atap: false });
      kotak(u1 - 0.22, u1 - 0.2, t0 + 3, t1, 0.32, H, teduh, { atap: false });
      const tiang = [u0 + 0.25, -26.4, -23, u1 - 0.25];
      for (let i = 0; i < 3; i++) {
        const [a, b] = [tiang[i] + 0.2, tiang[i + 1] - 0.2];
        for (let y = 2.42, k = 0; y < H - 0.06; y += 0.115, k++) {
          const t = t0 + 0.3 - (0.65 * (y - 0.3)) / (H - 0.3);
          kotak(a, b, t - 0.02, t + 0.02, y, y + 0.085, ['#6b4230', '#5c3829', '#754a35'][(k * 7 + i) % 3], {
            bawah: true,
          });
        }
        kotak(a, b, t0 - 0.06, t0 + 0.0, 2.34, 2.4, '#3f4443', { bawah: true });
        kotak(tiang[i + 1] - 0.05, tiang[i + 1] + 0.05, t0 - 0.28, t0 - 0.17, 1.68, 1.8, '#26292a');
      }
      // lis tepi lantai yang lebih terang, dan nat panel dinding selatan sampai ke kusen jendelanya
      kotak(u0, u1, t0 - 0.24, t0 - 0.2, 0.24, 0.335, '#a39a8d');
      m.S(0.9, 1.0, 0.95, 3.25, '#c3c8c4', { maju: 0.07 });
      m.S(4.3, 4.4, 0.95, 3.25, '#c3c8c4', { maju: 0.07 });
      m.S(0.9, 4.4, 0.95, 1.05, '#c3c8c4', { maju: 0.07 });
    }
    const o = petak(u0 - 1.2, u1 + 1.2, t0 - 1.8, t1 + 0.6);
    D.plat(o, H, KAYU, { turun: true });
    D.dinding(o, H, H + 0.75, '#a3adb0');
    D.plat(o, H + 0.75, '#8b8e8d');
    genting.seng(lembar, u0 - 0.9, u1 + 1.1, t0 - 1.4, t1 + 0.35, H + 0.75);
    kotak(-28.4, -21.4, -15.6, -14.9, 0.32, 1.35, F.cat('#855640'));
    kotak(-28.5, -21.3, -15.7, -14.8, 1.35, 1.43, '#c9c4b6');
  }
  // pagar kawat putih: di antara jalur orang dan parkiran motor, dan di batas utara halaman
  for (const p of [
    [
      [-717.05, 367],
      [-717.05, 412],
      [-717.05, 459],
    ],
    [msu(39, -13), msu(39.5, 16), msu(38, 45)],
  ])
    F.pagarkawat(p, 1.75, { jarak: 2.4, warna: '#c3c3bb', kawat: '#dcdfd9', palang: [0.05, 0.98], t: 0.055 });
  // tangga selatan berkanopi seng, dan kamar kecil beratap seng berkarat
  {
    isi.tangga(lembar);
    const p = petak(-32.5, -28.4, 5.5, 15),
      m = muka(-32.5, -28.4, 5.5, 15);
    luaran?.dinding();
    D.dinding(p, 0, 2.7, hp ? '#d8c69c' : '#c2b89e');
    if (!hp) for (const f of Object.values(m)) kiblat.kaki(f, 0, f.L, 0.8, '#7d7358', 0.012);
    D.limas(p, 2.7, 1.15, hp ? '#a07f6b' : '#dcd6cc', { b: hp ? 'tembok' : 'sengkarat', lebih: 0.8 });
    for (const [f, a] of [
      [m.B, 1],
      [m.S, 2],
      [m.S, 5],
    ])
      f(a, a + 0.95, 0.05, 2.1, '#3b3530', { maju: 0.04 });
    for (let u = 1; u < 9; u += 1.7) F.jendela(m.U, u, u + 0.8, 2, 2.4, { bagi: 1, kusen: '#8c7a5a', tirai: 0 });
  }

  // ---------- menara: empat tiang putih di atas bilik abu bertiang merah ----------
  await K.jeda();
  {
    const [u, t] = [13.7, -41],
      MR = F.cat('#b3271f'),
      q = (r, y0, y1, w, o) => kotak(u - r, u + r, t - r, t + r, y0, y1, w, o),
      m = muka(u - 2, u + 2, t - 2, t + 2);
    q(3.6, 0, 0.35, '#a9a698');
    q(2, 0.35, 3, '#9a9c9b', { atap: false });
    for (const f of [m.B, m.U, m.T, m.S]) for (const a of [0.2, 3.8]) f.kotak(a - 0.17, a + 0.17, 0.35, 3, 0.16, MR);
    for (const f of [m.B, m.T]) f(1.2, 2.8, 0.4, 2.6, MR, { maju: 0.04 });
    q(2.75, 3, 3.42, MR, { bawah: true });
    let y = 3.42;
    for (const [r, h] of [
      [1.25, 5],
      [1.08, 4.4],
      [0.9, 3.4],
    ]) {
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        kotak(u + a * r - 0.23, u + a * r + 0.23, t + b * r - 0.23, t + b * r + 0.23, y, y + h, '#e6e8e8', {
          atap: false,
        });
      q(r + 0.3, y + h - 0.1, y + h + 0.35, '#dfe2e2', { bawah: true });
      if (!hp && y < 4)
        for (const v of [0.45, 0.9])
          for (const s of [-1, 1]) {
            D.balok(titik3(u - r, t + s * r, y + v), titik3(u + r, t + s * r, y + v), 0.05, '#3d86b8');
            D.balok(titik3(u + s * r, t - r, y + v), titik3(u + s * r, t + r, y + v), 0.05, '#3d86b8');
          }
      y += h + 0.25;
    }
    q(0.75, y, y + 1.2, '#4d565b');
    D.limas(petak(u - 0.95, u + 0.95, t - 0.95, t + 0.95), y + 1.2, 1, '#e3e5e4', { b: 'tembok', lebih: 0.1 });
  }

  // ---------- halaman: lampu batu berbola, bangku, tembok rendah, bak tanaman, tempat sampah, dan lorong beratap seng ----------
  for (let i = 0; i < 9; i++) {
    const [u, t] = [14 - i * 6.6, -27.1];
    kotak(u - 0.27, u + 0.27, t - 0.27, t + 0.27, 0, 0.85, '#bdb7a3');
    kotak(u - 0.33, u + 0.33, t - 0.33, t + 0.33, 0.85, 0.94, hp ? '#7f8d9a' : '#6d756f');
    if (!hp)
      for (const f of Object.values(muka(u - 0.27, u + 0.27, t - 0.27, t + 0.27))) f(0.09, 0.45, 0.12, 0.7, '#4b4a45');
    for (const [r, a, b, r1] of hp
      ? [[0.18, 0.94, 1.25, 0.12]]
      : [0, 1, 2, 3, 4, 5, 6].map(j => {
          const q = k => 0.22 * Math.sin((k * Math.PI) / 7) + 0.004,
            y = k => 1.15 - 0.21 * Math.cos((k * Math.PI) / 7);
          return [q(j), y(j), y(j + 1), q(j + 1)];
        }))
      D.tabung(...msu(u, t), r, a, b, '#efe6cc', { n: hp ? 6 : 16, r1 });
  }
  kotak(20, 20.25, -27, -21, 0, 0.75, '#c4c0b2'); // tembok rendah di tepi plaza
  // HP dan Ringan: bangku dan bak dari kotak saja; yang rinci di masjid-teras.js
  halamannya?.plaza();
  jalanMasuk({ T, K, D, F, msu, titik3, undi, hp, S: rinci, teras: halamannya });
  if (hp) kotak(18.3, 22.6, -17.9, -12.8, 0, 0.55, '#5f6a48');
  for (const [u, t] of hp
    ? [
        [20.9, -25],
        [20.9, -22.6],
        [27, -20],
      ]
    : []) {
    // prettier-ignore
    kotak(u - 0.2, u + 0.2, t - 0.8, t + 0.8, 0.42, 0.48, '#26402f', { bawah: true });
    const b = u > 24 ? 0.22 : -0.22;
    kotak(u + b - 0.03, u + b + 0.03, t - 0.8, t + 0.8, 0.5, 0.92, '#26402f');
    for (const e of [-0.7, 0.7])
      kotak(u - 0.2, u + 0.2, t + e - 0.03, t + e + 0.03, 0, 0.42, '#1f2a24', { atap: false });
  }
  F.tong(...msu(19.1, -11.9), F.cat('#c9a227'));
  F.tong(...msu(19.9, -11.9), F.MR);
  // bak tanaman berdinding batu di kaki dinding kiblat
  for (const [a, b] of [
    [6, 17.6],
    [-18, -6],
  ]) {
    if (rinci && a < 0) continue; // di selatan gerbang tanamannya menerus sampai tepi jalan, tanpa bak
    kotak(a, b, -24, -23.75, 0, 0.32, '#b9b5a6');
    for (const u of [a, b - 0.25]) kotak(u, u + 0.25, -24, -18, 0, 0.32, '#b9b5a6');
  }
  kotak(21.4, 21.65, 18.4, 26, 0, 0.4, '#aaa698');
  // pagar tanaman pendek di kedua sisi aula, dalam bak rendah
  for (const [a, b, c, d] of [
    [16.2, 17.3, 18.8, 26],
    [-16.8, -15.8, 20.4, 27.4],
    [-16.8, -15.8, 29, 37.6],
  ]) {
    kotak(a - 0.18, b + 0.18, c - 0.18, d + 0.18, 0, 0.24, '#9c988c');
    if (hp) kotak(a, b, c, d, 0.2, 0.95, '#3f5f2a');
    else halamannya.pagar(a, b, c, d, 0.24, 0.95);
  }
  F.lengkung(-715.4, 378.5, 0, {
    panjang: 31,
    dalam: 3.1,
    h: 2.55,
    naik: 0.6,
    n: hp ? 4 : 8,
    warna: '#8b7f76',
    rangka: '#a5a39c',
  });
}

// halaman: jalan setapak barat berkanstin, plaza batu, pelataran beton di sekitar aula, bak tanaman, dan setapak keliling
export function tanahMasjid({ datar, garis, kanstin }) {
  const beton = { e: () => [3, 3], sd: 1 };
  datar(4, 3, [...petak(-34, 34, -28, 46)], 0.004, { sd: 43 });
  // depan serambi utara: tanah berserasah, bukan rumput lapangan
  datar(4, 3, [msu(27, -30), msu(34, -27), msu(41, -10), msu(41, 24), msu(27, 24)], 0.031, { sd: 43 });
  datar(7, 3, petak(-18, 21.5, 17.8, 47), 0.03, beton);
  // halaman selatan di kiri kanan tanjakan: rumput pendek, dengan tanah terbuka di kaki dinding
  datar(5, 2, petak(-36, -18.6, -13.5, -1.6), 0.026, { sd: 16 });
  datar(5, 2, petak(-27.9, -18.6, 3, 18), 0.026, { sd: 16 });
  datar(7, 3, petak(-29.6, -19.6, -24.8, -22), 0.03, beton);
  datar(7, 3, petak(-4.6, 4.6, -25, -23), 0.03, beton);
  datar(7, 3, petak(-41.4, -37, -1.3, 2.6), 0.033, beton);
  // plaza: paving abu dan bedeng hijau. Komputer menutupinya dengan batu andesit dan tanaman (masjid-teras.js, masjid-taman.js)
  datar(5, 3, petak(28, 33.6, -26.5, -13), 0.034, { sd: 16 });
  datar(0, 3, petak(20.2, 28, -29, -11), 0.034, { a: 0.366, o: msu(20.2, -29) });
  datar(0, 3, petak(28, 30.4, -13, 13), 0.034, { a: 0.366, o: msu(20.2, -29) });
  for (const [a, b] of [
    [6, 17.6],
    [-18, -6],
  ])
    datar(5, 2, petak(a, b, -24, -17.6), 0.05, { sd: 16 });
  tanahMasuk({ datar, garis, msu });
  const S = [
    [20, -26],
    [0, -26],
    [-20, -26],
    [-34, -26],
    [-51.3, -26],
  ].map(q => msu(...q));
  // jalur orang, bukan jalan kendaraan: beton coklat sempit berpembatas pendek
  datar(7, 3, petak(-51.3, 20, -26.55, -25.45), 0.04, { a: 0.366, o: msu(-43, -28), e: () => [3, 3], sd: 1 });
  for (const s of [-1, 1])
    kanstin(
      S.map((_, i) => msu([20, 0, -20, -34, -50.4][i], -26 + s * 0.62)),
      false,
      { sd: 41, h: 0.07, w: 0.13, bl: 0.45, jenis: 1, sisi: s },
    );
  // pelataran aspal di timur aula, berpembatas beton pendek (foto 822 sampai 834)
  datar(6, 3, [msu(20.5, 49.6), msu(16, 57.5), msu(-14, 59.5), msu(-14.5, 49.6)], 0.032, { sd: 3 });
  kanstin([msu(20.5, 49.6), msu(16, 57.5), msu(-14, 59.5)], false, {
    sd: 41,
    h: 0.12,
    w: 0.16,
    bl: 0.6,
    jenis: 1,
    sisi: 1,
  });
  garis(8, 2, SETAPAK_MSU, 2.2, 0.036, { sd: 3 });
  garis(
    8,
    2,
    [
      [-715.4, 446],
      [-715.4, 394],
      [-715.4, 362.5],
    ],
    2.4,
    0.038,
    { sd: 3 },
  );
}

// pohon halaman, dengan undian dari letaknya: di barat jalan setapak rapat dan ramping seperti di foto, di sisi lain jarang
export function kebunMasjid(terpakai, hp) {
  // foto 661 dan 677: daunnya hijau tembus cahaya, bukan gelap. HP dan Ringan tetap
  const terang = hp ? 1 : 1.7;
  const barat = (x, z) => {
      const u = (x + 675.8) * 0.934 + (z - 409.5) * 0.358,
        t = (x + 675.8) * -0.355 + (z - 409.5) * 0.935;
      return t < -24 && u > -40 && u < 20;
    },
    // pelataran aspal di timur aula dan tepinya: pohonnya diletakkan sendiri di bawah
    timur = (x, z) => {
      const u = (x + 675.8) * 0.934 + (z - 409.5) * 0.358,
        t = (x + 675.8) * -0.355 + (z - 409.5) * 0.935;
      return t > 44 && u > -22;
    },
    peneduh = [],
    semak = [];
  for (const { x, z, i, j, besar } of pohonBarat()) {
    if (terpakai(x, z)) continue;
    const k = (0.17 + 0.09 * undi(i, j, 9)) * terang;
    peneduh.push([x, z, besar, 6.28 * undi(i, j, 8), [k * 0.96, k, k * 0.84], 0]);
  }
  // pohon ramping di dalam bedeng dan di muka dinding kiblat (foto 665 sampai 677)
  if (!hp)
    for (const [u, t] of [
      [14.2, -23.2],
      [8.3, -22.6],
      [-7, -22.4],
      [-10.6, -23.3],
      [-14.8, -23.8],
    ]) {
      const [x, z] = msu(u, t),
        k = (0.24 + 0.08 * undi(u, t)) * terang;
      peneduh.push([x, z, 0.56 + 0.16 * undi(t, u), 6.28 * undi(u, t, 1), [k * 0.96, k, k * 0.84], 0]);
    }
  // sisi utara: beringin dan peneduh di sekitar plaza sampai depan serambi
  for (const [u, t] of [
    [33.5, -21],
    [35, -12.5],
    [34, -3],
    [36.5, 5],
    [33.5, 12],
    [37, 19],
    [30.5, 25],
    [27.5, 35],
    [25.5, 42.5],
  ]) {
    const [x, z] = msu(u, t),
      k = (0.27 + 0.1 * undi(u, t)) * terang;
    if (!terpakai(x, z))
      peneduh.push([x, z, 0.7 + 0.25 * undi(t, u), 6.28 * undi(u, t, 1), [k * 0.95, k, k * 0.84], 0]);
  }
  // foto 766 sampai 786: di sela yang besar berdiri banyak pohon ramping, sampai lapangannya hampir tertutup
  if (!hp)
    for (let i = 0; i < 20; i++) {
      const [x, z] = msu(33.2 + 4.6 * undi(i, 71) + (i % 2), -25 + i * 3.5 + 2 * undi(i, 72)),
        k = (0.25 + 0.12 * undi(i, 73)) * terang;
      if (!terpakai(x, z) && peneduh.every(p => Math.hypot(p[0] - x, p[1] - z) > 2.2))
        peneduh.push([x, z, 0.5 + 0.3 * undi(i, 74), 6.28 * undi(i, 75), [k * 0.95, k, k * 0.84], 0]);
    }
  // HP dan Ringan tidak memakai helai daun, jadi bedeng plazanya diisi beberapa semak
  if (hp)
    for (let i = 0; i < 16; i++) {
      const [x, z] = msu(28.9 + 3.6 * undi(i, 81), -25.8 + i * 0.78),
        k = 0.42 + 0.2 * undi(i, 82);
      semak.push([x, z, 0.5 + 0.35 * undi(i, 83), 6.28 * undi(i, 84), [k * 0.86, k, k * 0.72], 0]);
    }
  // timur aula: pohon lebar dan rapat di keliling pelataran aspal, bersemak di kakinya (foto 822 sampai 834)
  const pelataran = [
    [24, 50.5],
    [26, 58],
    [19, 60.5],
    [12, 63.5],
    [5, 61.5],
    [8.5, 70],
    [-2, 64.5],
    [-9.5, 62.5],
    [-5, 71.5],
    [-16.5, 65],
    [-19.5, 57],
    [-20, 71.5],
  ].map(([u, t]) => {
    const [x, z] = msu(u, t),
      k = (0.23 + 0.1 * undi(u, t)) * terang;
    return [x, z, 0.72 + 0.26 * undi(t, u), 6.28 * undi(u, t, 1), [k * 0.95, k, k * 0.84], 0];
  });
  for (let i = 0; i < (hp ? 8 : 34); i++) {
    const u = 25 - (i * 46) / (hp ? 8 : 34),
      k = 0.4 + 0.25 * undi(i, 61),
      [x, z] = msu(u, 61.4 + 3.4 * undi(i, 62) + (u > 17 ? -3 : 0));
    semak.push([x, z, 0.7 + 0.8 * undi(i, 63), 6.28 * undi(i, 64), [k * 0.86, k, k * 0.8], 0]);
  }
  for (const [a, b] of [
    [6.8, 17],
    [-17.4, -6.6],
  ])
    for (let u = a; u < b; u += hp ? 3 : 1.25)
      for (const t of hp ? [-20.8] : [-19.2, -21, -22.8]) {
        const k = 0.44 + 0.25 * undi(u, t),
          [x, z] = msu(u + undi(t, u) - 0.5, t);
        semak.push([x, z, 0.55 + 0.5 * undi(u, t, 2), 6.28 * undi(u, t, 4), [k * 0.86, k, k * 0.8], 0]);
      }
  return {
    peneduh,
    semak,
    trembesi: L => L.filter(([x, z]) => !terpakai(x, z) && !barat(x, z) && !timur(x, z)).concat(pelataran),
  };
}
