// Penjaga kelancaran, dipakai game dan peta: gambar diturunkan sampai dapat 60 bingkai per detik, dan dinaikkan lagi
// pelan-pelan kalau kartu grafisnya longgar.
// Isinya hitungan saja, tanpa three.js. Halaman yang mengubah ketajaman dan mutunya.
//   const G = penjaga({ mutu, kunci, hp, ingat: 'kunci-localStorage' });
//   if (G.bingkai(dt)) pakai(G.kini.mutu, G.kini.skala);      tiap bingkai; true = tingkatnya berganti
//   G.bingkai(dt, sasaran)                                    sasaran = iramanya dikunci sejauh itu (milidetik): cukup
//                                                             dijaga supaya tidak terlambat, tidak dinaikkan
//   G.kartu(ms)                                               waktu kartu grafis, kalau browsernya bisa mengukur (pengukur() di bawah)
// permainan = boleh turun sampai "Super ringan" (game)
// kunci = mutunya tidak boleh berganti, hanya ketajamannya. hp = cukup 30 bingkai per detik
import { hematkah } from './mutu.js';

// [mutu, ketajaman, perkiraan beban, detail yang jauh (map.longgar; hanya mutu ringan)]. Titik gambar yang mengecil
// tidak menolong kalau yang berat banyaknya bentuk, jadi di ujung bawah detail jauhnya ikut dikurangi
export const TANGGA = [
  ['ultra', 1, 1.7],
  ['ultra', 0.85, 1.32],
  ['tinggi', 1, 1],
  ['tinggi', 0.86, 0.79],
  ['tinggi', 0.74, 0.63],
  ['tinggi', 0.62, 0.49],
  ['ringan', 1, 0.4],
  ['ringan', 0.86, 0.32],
  ['ringan', 0.72, 0.25, 0.85],
  ['ringan', 0.62, 0.21, 0.7],
  ['ringan', 0.62, 0.19, 0.5],
  ['ringan', 0.54, 0.175, 0.4],
  ['super', 1, 0.17],
  ['super', 0.8, 0.12],
  ['super', 0.64, 0.08],
];
const tengah = a => [...a].sort((x, y) => x - y)[a.length >> 1];
// rata-rata tanpa beberapa bingkai terlama: sentakan sekali-sekali (daerah baru dimuat) bukan tanda gambarnya kebesaran.
// Bukan nilai tengah, karena di batas 60 bingkainya berselang 17 dan 33 milidetik dan nilai tengahnya tetap kelihatan bagus
const rata = a => {
  const b = [...a].sort((x, y) => x - y).slice(0, Math.ceil(a.length * 0.92));
  return b.reduce((x, y) => x + y, 0) / b.length;
};

export function penjaga({ mutu, kunci = false, hp = false, ingat = null, permainan = false }) {
  const ujung = TANGGA.findLastIndex(a => a[0] === (permainan || mutu === 'super' ? 'super' : 'ringan')) + 1;
  const B = [],
    K = [],
    simpan = () => {
      try {
        localStorage.setItem(ingat, JSON.stringify({ mutu, i, kapan: Date.now() }));
      } catch {
        /* mode privat */
      }
    },
    dulu = () => {
      try {
        const q = JSON.parse(localStorage.getItem(ingat));
        return q.mutu === mutu && Date.now() - q.kapan < 6 * 3600e3 && TANGGA[q.i]?.[0] === mutu ? q.i : -1;
      } catch {
        return -1;
      }
    };
  let atas = TANGGA.findIndex(a => a[0] === mutu),
    i = atas,
    detik = 0,
    tahan = 15,
    tenang = 0,
    tunggu = 12,
    naikPada = -1e9,
    curiga = false,
    tolong = false,
    asal = null,
    diam = 0,
    jeda = 120,
    lantai = 0,
    tadi = 0;
  if (ingat) i = Math.max(i, dulu());
  // tidak naik melewati mutu waktu dimuat, dan tidak kembali dari ringan ke tinggi di tengah jalan karena semua bahannya harus disusun ulang
  const boleh = k =>
    k >= atas &&
    k < ujung &&
    (!kunci || TANGGA[k][0] === TANGGA[i][0]) &&
    !(k < i && hematkah(TANGGA[i][0]) && TANGGA[k][0] !== TANGGA[i][0]);
  const pindah = k => {
    if (k === i) return false;
    const ganti = TANGGA[k][0] !== TANGGA[i][0];
    if (k < i) {
      naikPada = detik;
      tolong = false;
    }
    i = k;
    tahan = ganti ? 30 : 12;
    tenang = 0;
    if (ingat && TANGGA[k][0] === mutu) simpan();
    return true;
  };
  function bingkai(dt, sasaran = 0) {
    if (!sasaran !== !tadi) {
      B.length = K.length = 0;
      asal = null;
      tolong = curiga = false;
      tenang = 0;
    }
    tadi = sasaran;
    detik += dt;
    if (tahan > 0) {
      tahan--;
      B.length = K.length = 0;
      return false;
    }
    B.push(dt * 1000);
    if (B.length < 40 && !(B.length >= 16 && tengah(B) > 45)) return false;
    const n = B.length,
      f = rata(B),
      ms = K.length >= 8 ? tengah(K) : null,
      kerja = ms ?? f,
      beban = k => TANGGA[k][2] / TANGGA[i][2],
      baruNaik = detik - naikPada < 12;
    B.length = K.length = 0;
    const lambat = f > Math.max(hp ? 37 : 18.6, sasaran * 1.12, detik < diam ? lantai : 0);
    if (lambat && !curiga && f < 24) {
      curiga = true;
      return false;
    }
    curiga = false; // sedikit di bawah 60: dilihat sekali lagi
    if (asal && f < asal.f * 0.92) {
      asal = null;
      tolong = true;
    } // ringannya menolong, jadi boleh diteruskan
    // sudah jauh diringankan tapi bingkainya tidak bertambah: yang lambat bukan kartu grafisnya, atau layarnya memang segitu. Gambarnya dikembalikan
    const kembali = () => {
      let k = asal.i;
      while (k < i && !boleh(k)) k++;
      asal = null;
      tolong = false;
      lantai = f * 1.12;
      diam = detik + jeda;
      jeda = Math.min(900, jeda * 2);
      return pindah(k);
    };
    if (lambat && asal && beban(asal.i) > 1.9) return kembali();
    // ms belum termasuk spion, pantulan, dan peta bayangan, jadi 11 pun sudah patut dicurigai
    if (lambat && (hp || ms === null || ms > Math.max(11, sasaran * 0.66) || asal || tolong || baruNaik)) {
      let k = i;
      do {
        let j = k + 1;
        while (j < ujung && !boleh(j)) j++;
        if (j >= ujung) break;
        k = j;
      } while (
        kerja * beban(k) >
        (hp ? 32 : sasaran > 20 ? sasaran * 0.9 : TANGGA[k + 1]?.[0] !== TANGGA[k][0] ? 16.5 : 15)
      ); // sebelum mutunya berganti boleh sedikit lebih mepet
      // turun ke ringan tidak bisa kembali: hanya kalau kartu grafisnya terukur berat, atau (tanpa pengukur) sesudah ketajamannya habis
      const ini = TANGGA[i][0];
      if (TANGGA[k][0] !== ini && (ms !== null ? ms < 13 : TANGGA[i + 1][0] === ini)) {
        k = i;
        while (TANGGA[k + 1][0] === ini) k++;
      }
      if (baruNaik && boleh(i + 1)) {
        k = i + 1;
        tunggu = Math.min(600, tunggu * 2);
      } // baru saja naik dan ternyata tidak kuat: kembali ke yang tadi lancar, dan menunggu dua kali lebih lama
      if (k === i) return asal ? kembali() : false;
      asal ||= { i, f };
      return pindah(k);
    }
    asal = null;
    if (sasaran) {
      tenang = 0;
      return false;
    }
    if (f < Math.max(17.6, lantai) && (ms === null || ms < 10)) tenang += (f * n) / 1000;
    else tenang = 0;
    let j = i - 1;
    while (j >= 0 && !boleh(j)) j--;
    if (j < 0 || tenang < tunggu) return false;
    if (ms !== null && ms * beban(j) > 13) {
      tenang = 0;
      return false;
    }
    return pindah(j);
  }
  return {
    bingkai,
    kartu: ms => {
      K.push(ms);
    },
    get kini() {
      return { mutu: TANGGA[i][0], skala: TANGGA[i][1], rinci: TANGGA[i][3] || 1 };
    },
    get i() {
      return i;
    },
    // mutu dipilih orangnya di tengah jalan. false = lebih berat dari waktu dimuat, jadi menunggu muat ulang
    pilih(v, tetap = false) {
      const k = TANGGA.findIndex(a => a[0] === v);
      kunci = tetap;
      B.length = K.length = 0;
      tenang = 0;
      tunggu = 12;
      curiga = false;
      tahan = 15;
      asal = null;
      diam = 0;
      if (k < atas) return false;
      i = k;
      return true;
    },
  };
}

// waktu kartu grafis satu gambar; hasilnya datang beberapa bingkai kemudian. Browser yang tidak bisa mengukur: tidak pernah memanggil hasil()
export function pengukur(g, hasil) {
  const e = g.getExtension('EXT_disjoint_timer_query_webgl2'),
    antre = [];
  let berjalan = null;
  return {
    mulai() {
      if (!e || antre.length > 3) return;
      berjalan = g.createQuery();
      g.beginQuery(e.TIME_ELAPSED_EXT, berjalan);
    },
    selesai() {
      if (berjalan) {
        g.endQuery(e.TIME_ELAPSED_EXT);
        antre.push(berjalan);
        berjalan = null;
      }
      while (antre.length && g.getQueryParameter(antre[0], g.QUERY_RESULT_AVAILABLE)) {
        const q = antre.shift();
        if (!g.getParameter(e.GPU_DISJOINT_EXT)) {
          const ms = g.getQueryParameter(q, g.QUERY_RESULT) / 1e6;
          if (ms > 0) hasil(ms);
        }
        g.deleteQuery(q);
      }
    },
  };
}
