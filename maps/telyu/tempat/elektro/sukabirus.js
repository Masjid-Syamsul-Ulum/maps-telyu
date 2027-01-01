// Jalan Sukabirus di belakang Masjid Syamsul Ulum: jalannya, trotoar dan pagar kampus, gerbang keluar motor, dan deret kios di
// seberangnya. Dari sini orang luar melihat kampus. Dicocokkan dengan foto 1072 sampai 1112; garis jalan dan tapak rumah dari
// OpenStreetMap (© kontributor OpenStreetMap, ODbL). Perkiraan: lebar jalan, muka tiap kios, tinggi rumah, dan letak tiap pohon.
//   tanahSukabirus({ datar, garis, kanstin })   dipanggil tanah.js
//   sukabirus(K, D, F, RM, T)                     bangunannya, dipanggil gedung.js
//   pohonSukabirus(), semakSukabirus(hp)        pohon dan semak di balik pagar, dipanggil pohon.js
// Batasnya yang terlihat di foto: kira-kira 60 m ke utara dan ke selatan dari gerbang. Lewat dari itu hanya badan jalannya.
// Letak [u, t]: meter ke utara dan ke timur dari pusat masjid. s = meter di sepanjang jalan dari utara, e = meter ke arah masjid.
import { msu } from './denah.js';
import { lengkung } from './masjid-jalan.js';
import { gambarKios, petakIsi, petakPapan } from './sukabirus-gambar.js';
import { undi } from '../../perkakas/fasad.js';
// prettier-ignore
const AS = [[66.6, 77.1], [61.3, 85.3], [56.5, 88.9], [47.9, 91.1], [36.2, 94.8], [18.4, 99.8], [-1.4, 105.2], [-12.5, 107.5],
  [-39, 113.1], [-57.8, 115.1], [-85, 115.5], [-115.9, 114.2]];
const { di, garisan, panjang } = lengkung(AS),
  LEBAR = 6.4,
  // s tempat jalan gerbang bertemu jalan raya
  GERBANG = (() => {
    let b = 0;
    for (let s = 0; s < panjang; s += 0.5) if (Math.abs(di(s, 0)[0] + 2) < Math.abs(di(b, 0)[0] + 2)) b = s;
    return b;
  })(),
  // ujung selatan yang masih terlihat di foto
  UJUNG = GERBANG + 60;
// jalan keluar motor dari parkiran: l = meter dari parkiran, k = meter ke kiri (utara)
const jalur = (l, k) => [-17.9 + 0.407 * l + 0.913 * k, 66.6 + 0.913 * l - 0.407 * k],
  PANJANG = 38;
// tapak rumah di belakang kios: [u, t, lebar, dalam, putar]
// prettier-ignore
const RUMAH = [
  [58.0, 132.4, 19.9, 11.9, -1.49], [58.7, 117.8, 10.8, 8.5, 0.19], [58.4, 109.7, 13.6, 6.0, -3.02],
  [38.4, 137.7, 15.4, 10.1, 3.11], [23.3, 122.0, 18.2, 18.7, -0.04], [-0.1, 140.9, 18.0, 9.6, -1.85],
];

const petak = (l0, l1, k0, k1) => [jalur(l0, k0), jalur(l1, k0), jalur(l1, k1), jalur(l0, k1)].map(q => msu(...q));

export function tanahSukabirus({ datar, garis, kanstin }) {
  const peta = L => L.map(q => msu(...q));
  // kebun di balik pagar dan tanah kampung di seberang jalan
  // prettier-ignore
  const KEBUN = [[-115.9, 60], [-60, 79], [-18, 60], [20, 46], [40, 30], [64, 50]],
    KAMPUNG = [[-116, 124], [-64, 126], [-62, 150], [64, 150], [68, 92]];
  datar(4, 6, peta([...garisan(0, panjang, 3, 4), ...KEBUN]), 0.004, { sd: 43 });
  datar(4, 6, peta([...garisan(0, panjang, -3, 4), ...KAMPUNG]), 0.004, { sd: 44 });
  garis(6, 3, peta([[74.6, 56], [70, 68.5], di(1, 0)]), 7.6, 0.029); // sambungan ke jalan raya selatan
  garis(6, 3, peta(garisan(0, panjang, 0, 2)), LEBAR, 0.03);
  garis(7, 3, peta(garisan(0, UJUNG, -4.1, 2)), 1.7, 0.05, { sd: 1 });
  for (const [a, b] of [
    [2, GERBANG - 5],
    [GERBANG + 5.5, UJUNG],
  ]) {
    garis(7, 3, peta(garisan(a, b, 4.2, 2)), 1.8, 0.08, { sd: 1 });
    kanstin(peta(garisan(a, b, 3.2, 2)), false, { sd: 41, h: 0.13, w: 0.16, bl: 0.6, jenis: 1, sisi: -1 });
  }
  // dua lajur paving di gerbang, berubah jadi beton di dekat jalan
  datar(0, 3, petak(0, 24, 0.1, 2.8), 0.036);
  datar(0, 3, petak(0, 24, -3.9, -0.6), 0.036);
  datar(0, 3, petak(24, PANJANG + 1.6, -4.6, 3), 0.028);
}

export function pohonSukabirus() {
  const L = [];
  // dua baris rapat di balik pagar, dan yang besar di tepi jalur gerbang
  for (let b = 0; b < 3; b++)
    for (let s = 3 + b * 2.4; s < panjang - 4; s += b ? 7.6 : 6.6) {
      const e = [6.3, 11.4, 17.4][b] + 2 * undi(s, b, 21),
        [u, t] = di(s + 2 * undi(s, b, 22), e),
        [a, c] = [u + 17.9, t - 66.6],
        k = 0.913 * a - 0.407 * c;
      // jalur gerbang, pos jaga, dan lahan terbuka di selatannya dibiarkan kosong; lebih ke selatan sudah gedung lain
      if ((k < 5 && k > -24) || u < -44 || t < 62) continue;
      const g = 0.15 + 0.09 * undi(s, b, 23);
      L.push([...msu(u, t), 0.78 + 0.32 * undi(s, b, 24), 6.28 * undi(s, b, 25), [g * 0.95, g, g * 0.84], 0]);
    }
  return L;
}

export function semakSukabirus(hp) {
  const L = [];
  for (let i = 0; i < (hp ? 0 : 70); i++) {
    const s = 3 + (panjang - 60) * undi(i, 111),
      [u, t] = di(s, 6 + 5 * undi(i, 112) ** 2),
      g = 0.3 + 0.25 * undi(i, 113),
      r = 0.5 + 0.7 * undi(i, 114);
    if (Math.abs(s - GERBANG) < 12 || u < -44) continue;
    L.push([...msu(u, t), r, 6.28 * undi(i, 115), [g * 0.9, g, g * 0.75], 0]);
  }
  return L;
}

export async function sukabirus(K, D, F, RM, T) {
  const hp = K.ringkas,
    cat = F.cat,
    di3 = (s, e, y) => {
      const [x, z] = msu(...di(s, e));
      return [x, y, z];
    },
    j3 = (l, k, y) => {
      const [x, z] = msu(...jalur(l, k));
      return [x, y, z];
    },
    pilih = (L, a) => L[Math.floor(a * L.length)];

  // ---------- kampung di belakang kios: tapak yang besar sebenarnya beberapa rumah berimpit, jadi dibagi ----------
  for (const [u, t, w, d, r] of RUMAH) {
    const nw = Math.max(1, Math.round(w / 9.5)),
      nd = Math.max(1, Math.round(d / 10.5));
    for (let i = 0; i < nw; i++)
      for (let j = 0; j < nd; j++) {
        const a = ((i + 0.5) / nw - 0.5) * w,
          b = ((j + 0.5) / nd - 0.5) * d,
          [x, z] = msu(u + a * Math.cos(r) - b * Math.sin(r), t + a * Math.sin(r) + b * Math.cos(r)),
          q = undi(u, t, i + j * 5);
        const h = q < 0.4 ? 3.3 : q < 0.85 ? 6.2 : 9,
          tb = (q * 7) % 1 < 0.3 ? 0.1 : 1.6;
        RM.rumah({ x, z, w: w / nw - 0.3, d: d / nd - 0.3, h, r: -(r + 0.3661), tb, dekat: !hp && t < 150 });
      }
  }
  await K.jeda();
  if (!hp) gambarKios(T, K);

  // ---------- lantai beton di mulut gerbang, tambal sulam dan berbercak, dan daun gugur di balik pagar ----------
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const [a, b] = [24 + i * 1.72, -3.9 + j * 2.23],
        v = 0.8 + 0.3 * undi(i >> 1, j, 101);
      D.bidang(
        'tembok',
        [j3(a, b, 0.045), j3(a + 1.72, b, 0.045), j3(a + 1.72, b + 2.23, 0.045), j3(a, b + 2.23, 0.045)],
        [0, 1, 0],
        cat('#7c7a72').map(c => c * v),
        { gelap: [0, 1, 2, 3].map(k => 0.84 + 0.3 * undi(i + (k === 1 || k === 2), j + (k > 1), 102)) },
      );
    }
  if (K.BAHAN.serasah && !hp)
    for (const [a, b] of [
      [4, GERBANG - 6],
      [GERBANG + 15, GERBANG + 44],
    ])
      for (let s = a; s < b; s += 1.6)
        for (let e = 5.3; e < 16; e += 1.8) {
          const P = [[s, e], [s + 1.6, e], [s + 1.6, e + 1.8], [s, e + 1.8]], // prettier-ignore
            lk = (p, q) =>
              0.5 + 0.28 * Math.sin(p * 0.37 + 2 * Math.sin(q * 0.21)) + 0.22 * Math.sin(q * 0.53 + p * 0.19);
          D.bidang('serasah', P.map(q => di3(...q, 0.03)), [0, 1, 0], [0.9, 0.9, 0.9], {
            uv: P.map(([p, q]) => [(p + 0.4 * lk(q, p)) / 2.3, (q + 0.4 * lk(p, q)) / 2.3]),
            gelap: P.map(q => 0.55 + 0.4 * lk(...q)),
          }); // prettier-ignore
        }

  // ---------- deret kios dan ruko rapat di seberang: pintu gulung atau mulut gelap, papan nama, atap seng pendek ----------
  const DINDING = ['#bdb6a7', '#c6c1b5', '#a3aaa6', '#b0a088', '#bdb698', '#94989a', '#ab9280'],
    PAPAN = ['#7a3a33', '#98804a', '#47606f', '#54705a', '#b3aea0', '#6f4a4f', '#44484b'],
    TERPAL = ['#3d6788', '#8a443b', '#4c6e57', '#a08c52'];
  let n = 0;
  for (let s = 4; s < UJUNG; n++) {
    const w = 3.4 + 2.2 * undi(n, 41),
      f = F.depan(msu(...di(s, -5.1)), msu(...di(s + w, -5.1))),
      tingkat = undi(n, 42) < 0.52 ? 2 : 1,
      H = tingkat === 2 ? 6.1 + 0.7 * undi(n, 43) : 3.1 + 0.5 * undi(n, 43),
      c = pilih(DINDING, undi(n, 44)),
      titik = (u, e, y) => {
        const [x, z] = f.titik(u, e);
        return [x, y, z];
      },
      buka = undi(n, 45) < 0.62,
      gambar = (b, u0, u1, v0, v1, e, uv, w) =>
        D.bidang(b, [titik(u0, e, v0), titik(u1, e, v0), titik(u1, e, v1), titik(u0, e, v1)], f.N, w, { uv }),
      L = f.L;
    s += w + (undi(n, 46) < 0.12 ? 2.4 : 0.02);
    if (n % 6 === 5) await K.jeda();
    f.kotak(0, L, 0, H, 6, c, { mulai: -6 });
    // mulut kios: gelap dengan etalase, atau pintu gulung yang tertutup
    if (buka) {
      f(0.18, L - 0.18, 0.08, 2.5, '#1b1815', { maju: 0.03, b: 'tembok' });
      if (!hp) {
        gambar('kiosisi', 0.2, L - 0.2, 0.08, 2.48, 0.05, petakIsi(Math.floor(undi(n, 48) * 8)), [0.9, 0.88, 0.85]);
        if (undi(n, 49) < 0.45) f.kotak(0.35, L * 0.55, 0.08, 0.82, 0.5, pilih(PAPAN, undi(n, 47)), { mulai: 0.06 });
      }
    } else
      f(0.2, L - 0.2, 0.08, 2.5, pilih(['#8b9294', '#7d8f9c', '#a39c8c', '#6f7f74'], undi(n, 50)), {
        maju: 0.04,
        b: 'bilah',
      });
    f.kotak(0.1, L - 0.1, 2.62, 3.12 + 0.2 * undi(n, 51), 0.12, pilih(PAPAN, undi(n, 52)), { mulai: 0.02 });
    if (!hp)
      gambar(
        'kiospapan',
        0.12,
        L - 0.12,
        2.64,
        3.12,
        0.15,
        petakPapan(Math.floor(undi(n, 62) * 16)),
        [0.86, 0.84, 0.8],
      );
    // atap seng atau terpal yang menjorok ke trotoar
    const j = 1.1 + 0.9 * undi(n, 53),
      wa = undi(n, 54) < 0.35 ? pilih(TERPAL, undi(n, 55)) : pilih(['#7b726a', '#8b6a58', '#9a958c'], undi(n, 55));
    D.bidang(
      hp ? 'tembok' : 'seng',
      [titik(0, j, 2.3), titik(L, j, 2.3), titik(L, 0, 2.66), titik(0, 0, 2.66)],
      [0, 1, 0],
      cat(wa),
    );
    D.bidang(
      'tembok',
      [titik(0, j, 2.28), titik(L, j, 2.28), titik(L, 0, 2.64), titik(0, 0, 2.64)],
      [0, -1, 0],
      cat('#3b3631'),
    );
    if (tingkat === 2) {
      const m = L > 4.4 ? 2 : 1;
      for (let i = 0; i < m; i++) {
        const u = (L * (i + 0.5)) / m;
        F.jendela(f, u - 0.6, u + 0.6, 3.75, 5.15, {
          bagi: 2,
          kusen: pilih(['#e4e1d8', '#6a4a36', '#8d9294'], undi(n, 56)),
        });
      }
      if (undi(n, 57) < 0.5 && !hp) {
        f.kotak(0.05, L - 0.05, 3.32, 3.44, 0.85, '#bdb7a9');
        for (let u = 0.1; u < L; u += 0.22) f.kotak(u, u + 0.025, 3.44, 4.3, 0.025, '#3c4043', { mulai: 0.8 });
        f.kotak(0.05, L - 0.05, 4.3, 4.35, 0.05, '#3c4043', { mulai: 0.79 });
      }
    }
    // tutupnya: genteng miring ke jalan, atau dak berbibir
    if (undi(n, 58) < 0.5) {
      const g = undi(n, 59) < 0.6 ? '#8a5644' : '#77706a',
        y = H + 1.2;
      for (const [e, v, a] of [
        [0.5, H - 0.12, 1],
        [-6.3, H, -1],
      ]) {
        const Q = [titik(-0.1, e, v), titik(L + 0.1, e, v), titik(L + 0.1, -3, y), titik(-0.1, -3, y)];
        D.bidang('genteng', Q, [a * f.N[0], 2, a * f.N[2]], cat(g));
      }
      for (const u of [0, L])
        D.bidang('tembok', [titik(u, 0, H), titik(u, -6, H), titik(u, -3, y - 0.04)], [0, 0.2, 0], cat(c));
    } else {
      f.kotak(0, L, H, H + 0.7, 0.14, c, { mulai: -0.14 });
      if (undi(n, 60) < 0.4)
        D.tabung(...f.titik(L * 0.6, -3.5), 0.5, H, H + 1.3, pilih(['#b4572e', '#2f5f8c'], undi(n, 61)), {
          n: hp ? 6 : 12,
        });
    }
  }
  await K.jeda();

  // gerobak berpayung di tepi trotoar
  for (let i = 0; i < (hp ? 4 : 11); i++) {
    const s = 9 + i * 14 + 6 * undi(i, 71);
    if (s > UJUNG) break;
    const f = F.depan(msu(...di(s, -3.5)), msu(...di(s + 1.5, -3.5))),
      w = pilih(['#a8322b', '#2f6fa8', '#d0cbbb', '#c08a2e'], undi(i, 72)),
      [x, z] = f.titik(0.75, 0.1);
    f.kotak(0, 1.5, 0.35, 0.95, 0.75, w, { mulai: -0.75, bawah: true });
    f.kotak(0.05, 1.45, 0.95, 1.55, 0.6, '#9fb0b5', { mulai: -0.68 });
    f.kotak(-0.1, 1.6, 1.85, 1.92, 0.95, w, { mulai: -0.85, bawah: true });
    for (const u of [0.02, 1.44]) f.kotak(u, u + 0.04, 0.95, 1.85, 0.04, '#55585a', { mulai: -0.06 });
    if (undi(i, 73) < 0.6) {
      D.tabung(x, z, 0.02, 0, 2.35, '#8f9294', { n: 5, tutup: false });
      D.tabung(x, z, 1.15, 2.02, 2.42, pilih(TERPAL, undi(i, 74)), { n: 8, r1: 0.03 });
    }
  }
  // tiang listrik miring dengan gulungan kabel yang kusut
  const tiang = [];
  for (let s = 8; s < UJUNG; s += 27) {
    const p = di3(s, -3.55, 0);
    D.tabung(p[0], p[2], 0.14, 0, 8.3, '#8d8b85', { n: hp ? 5 : 9, r1: 0.1, tutup: false });
    D.balok([p[0] - 0.7, 7.7, p[2]], [p[0] + 0.7, 7.7, p[2]], 0.1, '#706d68');
    tiang.push(p);
  }
  for (let i = 1; i < tiang.length; i++)
    for (let j = 0; j < (hp ? 2 : 7); j++) {
      const [a, b] = [tiang[i - 1], tiang[i]],
        y = 7.7 - j * 0.28,
        lendut = 0.5 + 0.9 * undi(i, j, 81),
        g = 0.5 * (undi(j, 82) - 0.5),
        ruas = hp ? 2 : 6,
        P = k => [a[0] + (b[0] - a[0]) * k + g, y - 4 * lendut * k * (1 - k), a[2] + (b[2] - a[2]) * k + g];
      for (let k = 0; k < ruas; k++) D.balok(P(k / ruas), P((k + 1) / ruas), 0.022, '#1f2122');
    }
  await K.jeda();

  // ---------- pagar kampus di belakang trotoar, dan pagar di kiri kanan jalur gerbang ----------
  const KAWAT = { jarak: 2.4, warna: '#8f918a', kawat: '#8d928c', palang: [0.05, 0.98], t: 0.06 };
  for (const [a, b] of [
    [2, GERBANG - 4],
    [GERBANG + 6, Math.min(panjang, GERBANG + 42)],
  ])
    F.pagarkawat(garisan(a, b, 5.5, 4).map(q => msu(...q)), 1.9, KAWAT); // prettier-ignore
  const kiri = [0, 9, 18, 27, 34].map(l => msu(...jalur(l, 4.1)));
  F.pagarkawat(kiri, 1.9, KAWAT);
  F.pagarpipa(
    [0, 11, 22, 33].map(l => msu(...jalur(l, 3.1))),
    { h: 0.85, baris: 2, jarak: 2.6, warna: '#c4c4bb' },
  );
  F.pagarkawat([2, 10, 19].map(l => msu(...jalur(l, -4.4))), 1.9, KAWAT); // prettier-ignore
  // daun gerbang kawat yang terbuka ke luar
  F.pagarkawat([msu(...jalur(35, 3.9)), msu(...jalur(37.6, 6.4))], 1.9, KAWAT); // prettier-ignore
  for (let i = 0; i < 3; i++) {
    // pembatas jalan plastik jingga
    const [x, z] = msu(...jalur(37.2 + i * 0.5, 3.1 - i * 1.15));
    D.kotak(x, z, 1.05, 0.34, 0, 0.7, 0.5 + i * 0.16, '#a8442f');
  }
  // papan hijau di tiang, tulisannya tidak terbaca di foto jadi hanya dua baris putih
  {
    const a = jalur(37, 4.6),
      f = F.depan(msu(a[0] + 0.75, a[1]), msu(a[0] - 0.75, a[1]));
    D.tabung(...msu(a[0], a[1] - 0.06), 0.045, 0, 3.9, '#9fa3a2', { n: 8, tutup: false });
    f.kotak(0, 1.5, 2.9, 3.9, 0.05, '#1f8a5c');
    for (const [p, q, v] of [[0.25, 1.25, 3.5], [0.4, 1.1, 3.15]]) f(p, q, v, v + 0.16, '#e9efe9', { maju: 0.06 }); // prettier-ignore
  }

  // pos jaga beratap genteng di selatan jalur, dan pos lama kuning bertiang hijau di utaranya
  {
    const p = petak(25.5, 32.5, -11.6, -4.6);
    D.dinding(p, 0, 2.9, '#a89f86');
    D.dinding(D.geser(p, 0.02), 0, 0.45, '#736d5e');
    D.limas(p, 2.9, 1.7, '#9a5f48', { b: 'genteng', lebih: 0.9 });
    const f = F.depan(p[3], p[2]);
    const g = f.N[0] * (p[0][0] - p[3][0]) + f.N[2] * (p[0][1] - p[3][1]) > 0 ? F.depan(p[2], p[3]) : f;
    g(0.7, 1.6, 0.05, 2.1, '#4b3a2c', { maju: 0.03 });
    for (const u of [2.3, 4.6]) F.jendela(g, u, u + 1.3, 1, 2.1, { bagi: 2, kusen: '#5a4231' });
  }
  {
    const p = petak(29, 32.2, 5.6, 8.8),
      o = D.geser(p, 0.8);
    D.dinding(p, 0, 0.9, '#b98b2f');
    D.dinding(D.geser(p, -0.25), 0.9, 2.5, '#2b2a25');
    for (const q of p) D.kotak(...q, 0.28, 0.28, 0, 2.6, 0.78, '#2f6a4a');
    D.plat(o, 2.6, '#8f8666', { turun: true });
    D.dinding(o, 2.6, 2.95, '#c69a3a');
    D.plat(o, 2.95, '#8d8468');
  }
  // pintu parkir: kanopi lengkung, mesin karcis merah, palang, dan pos merah putih
  {
    const [x, z] = msu(...jalur(4, -0.4));
    F.lengkung(x, z, Math.atan2(0.747, 0.665), {
      panjang: 8,
      dalam: 7.2,
      h: 2.9,
      naik: 0.9,
      n: hp ? 2 : 4,
      warna: '#9a948a',
      rangka: '#8f8d86',
    });
    for (const k of [-0.25, 2.95]) {
      const [a, b] = msu(...jalur(6, k));
      D.kotak(a, b, 0.42, 0.34, 0.1, 1.25, 1.52, '#b3221d');
      D.kotak(a, b, 0.6, 0.5, 0, 0.12, 1.52, '#a9a69c');
      D.balok(j3(6.1, k, 0.95), j3(6.1, k - 2.3, 0.95), 0.07, k < 0 ? '#e5e4de' : '#b3221d');
    }
    const p = petak(1, 4, -8.4, -5.6);
    D.dinding(p, 0, 2.5, '#9e211d');
    D.plat(p, 2.5, '#8a8782');
    D.dinding(D.geser(p, 0.02), 1.5, 1.72, '#e6e3dc');
  }
  if (hp) return;
  // baris tanaman di antara dua lajur
  for (let l = 8; l < 24; l += 0.45)
    for (let i = 0; i < 5; i++) {
      const a = 6.28 * undi(l, i, 91),
        h = 0.35 + 0.4 * undi(i, l, 92),
        [p, q] = [
          jalur(l, -0.25 + 0.35 * (undi(l, i, 93) - 0.5)),
          jalur(l + 0.35 * Math.cos(a), -0.25 + 0.35 * Math.sin(a)),
        ],
        v = 0.7 + 0.6 * undi(l, i, 94);
      const A = msu(...p),
        B = msu(...q);
      D.balok([A[0], 0, A[1]], [B[0], h, B[1]], 0.05, cat('#4c6a34').map(c => c * v)); // prettier-ignore
    }
}
