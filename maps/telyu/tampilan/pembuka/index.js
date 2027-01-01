// Adegan pembuka: kampus digambar dari garis selama map dimuat, lalu warnanya menyebar dari Masjid
// Syamsul Ulum dan kamera maju dari jalan, lewat plaza dan
// pintu, sampai shaf paling depan. Perangkat yang berat langsung sampai.
//   const P = pembuka({ hp, langsung });      sebelum three.js diunduh. langsung = habis memuat ulang, tidak usah upacara
//   P.tahap('Menanam pohon…');                tiap tahap pemuatan
//   P.siap(kamera, { K, tujuan });            map selesai, kamera sudah di tempat mulai. K dari pindah.js, tujuan = tempatnya
//   P.langkah();                              tiap bingkai selama P.aktif, menggantikan gerak pejalan kaki
//   await P.usai;                             kameranya sudah kembali di tempat mulai dan lapisannya hilang
// Garisnya digambar di pekerja.js. Browser yang tidak bisa memakai jalur dasar di halaman ini, dan kalau itu pun gagal
// tinggal latar polos dan bilah kemajuan. Kunjungan berikutnya lebih singkat: langsung turun tanpa menunggu tombol.
import { sudut } from './sudut.js';

const TAHAP = [0.03, 0.1, 0.18, 0.26, 0.38, 0.48, 0.54, 0.66, 0.8], // kira-kira bagian waktu tiap tahap
  KUNCI = 'maps-pembuka',
  halus = t => t * t * t * (t * (t * 6 - 15) + 10);

const buat = (n, sifat = {}, ...anak) => {
  const e = Object.assign(document.createElement(n), sifat);
  e.append(...anak);
  return e;
};

export function pembuka({ hp = false, langsung = false } = {}) {
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pernah = false;
  try {
    pernah = !!localStorage.getItem(KUNCI);
  } catch {
    /* mode privat */
  }
  const teks = buat('p', { className: 'tahap' }),
    persen = buat('span'),
    bilah = buat('i'),
    muat = buat('div', { className: 'muat' }, teks, buat('div', { className: 'bilah' }, bilah), persen),
    mulai = buat('button', { type: 'button', textContent: 'Mulai jelajah', hidden: true }),
    lewati = buat('button', { type: 'button', textContent: 'Lewati', className: 'lewati' }),
    lapis = buat(
      'section',
      { id: 'pembuka', ariaLabel: 'Pembuka' },
      buat('div', { className: 'isi' }, buat('p', { className: 'judul', textContent: 'Maps Tel-U' }), muat, mulai),
      lewati,
    );
  teks.setAttribute('role', 'status');
  document.body.append(lapis);
  document.body.classList.add('dibuka');

  // ---------- penggambar garis: di jalur terpisah, atau di sini kalau tidak bisa
  let kirim = () => {},
    penuh = false,
    terbuka = false,
    kanvas = null,
    adaGaris = true;
  const ukuran = () => [innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2)],
    pasangKanvas = () => {
      kanvas?.remove();
      kanvas = buat('canvas', { ariaHidden: 'true' });
      lapis.prepend(kanvas);
      return kanvas;
    },
    tanpaGaris = () => {
      kanvas?.remove();
      adaGaris = false;
      penuh = true;
      kirim = () => {};
    };
  let kemajuan = 0;
  async function diHalaman() {
    try {
      const { buatGaris } = await import('./garis.js'),
        g = await buatGaris(pasangKanvas(), { hp, tenang });
      g.ukur(...ukuran());
      g.maju(kemajuan);
      g.janji.catch(() => (penuh = true));
      let hidup = true;
      kirim = (perintah, ...isi) => (perintah === 'tutup' ? (hidup = false) : g[perintah](...isi));
      const bingkai = ms => {
        if (!hidup) return;
        g.langkah(ms);
        penuh ||= g.penuh;
        terbuka = g.terbuka;
        if (!terbuka) requestAnimationFrame(bingkai);
      };
      requestAnimationFrame(bingkai);
    } catch (e) {
      console.warn('garis pembuka:', e.message);
      tanpaGaris();
    }
  }
  try {
    const W = new Worker(new URL('./pekerja.js', import.meta.url), { type: 'module' }),
      k = pasangKanvas().transferControlToOffscreen();
    W.onmessage = ({ data }) => {
      if (data === 'penuh' || data === 'tanpagaris') penuh = true;
      else if (data === 'terbuka') terbuka = true;
      else if (data === 'gagal') {
        W.terminate();
        diHalaman();
      }
    };
    W.onerror = e => {
      e.preventDefault();
      W.terminate();
      diHalaman();
    };
    W.postMessage({ kanvas: k, hp, tenang, ukuran: ukuran() }, [k]);
    kirim = (...isi) => W.postMessage(isi);
  } catch {
    diHalaman();
  }
  const ukur = () => kirim('ukur', ...ukuran());
  addEventListener('resize', ukur);

  const catat = t => {
    kemajuan = t;
    kirim('maju', t);
    bilah.style.transform = `scaleX(${t})`;
    persen.textContent = Math.round(t * 100) + '%';
  };

  // ---------- urutan: muat, tunggu (map digambar di balik garis), buka, diam (menunggu tombol), terbang, usai
  let keadaan = 'muat',
    ke = 0,
    kam = null,
    akhir = null,
    lama = 0,
    lalu = 0,
    bingkai = 0,
    cepat = langsung,
    K = null, // perpindahan kamera (pindah.js)
    tujuan = null,
    rute = null,
    ditekan = false,
    menyerah = false,
    terisi = false, // daerah tujuannya sudah termuat
    selesai;
  const usai = new Promise(f => (selesai = f));
  const pindah = k => {
    keadaan = k;
    lama = 0;
    bingkai = 0;
  };
  lewati.onclick = () => {
    cepat = true;
    lewati.hidden = true;
    if (keadaan === 'muat') return;
    tamat();
  };
  mulai.onclick = () => {
    mulai.disabled = true;
    mulai.textContent = 'Sebentar…';
    ditekan = true;
    lewati.hidden = false;
  };
  function berangkat() {
    lapis.classList.add('pergi');
    try {
      const dari = { letak: kam.position.clone(), arah: kam.quaternion.clone() };
      rute = K?.mampu() ? K.rute({ tujuan, dari, maks: pernah ? 6 : 11 }) : null;
    } catch (e) {
      console.warn('rute pembuka:', e);
    }
    lewati.hidden = !rute;
    pindah('terbang');
    if (!rute) K ? K.redup(tamat) : tamat();
  }
  function pasangAwal(ayun = 0) {
    const { dari, ke: tuju, fov } = sudut(kam.aspect);
    kam.position.set(dari[0] + ayun * 0.77, dari[1], dari[2] + ayun * 0.64);
    kam.fov = fov;
    kam.near = 1; // dari atas, jarak dekat 15 cm membuat bidang yang berimpit berkedip di HP
    kam.updateProjectionMatrix();
    kam.lookAt(...tuju);
  }
  function pulang() {
    kam.position.copy(akhir.letak);
    kam.quaternion.copy(akhir.arah);
    kam.fov = akhir.fov;
    kam.near = akhir.near;
    kam.updateProjectionMatrix();
  }
  function tamat() {
    if (keadaan === 'usai') return;
    pulang();
    pindah('usai');
    kirim('tutup');
    removeEventListener('resize', ukur);
    document.body.classList.remove('dibuka');
    lapis.classList.add('hilang');
    lapis.inert = true;
    setTimeout(() => lapis.remove(), 700);
    try {
      localStorage.setItem(KUNCI, '1');
    } catch {
      /* mode privat */
    }
    selesai();
  }

  return {
    usai,
    get aktif() {
      return !!kam && keadaan !== 'usai';
    },
    /** Tempat mulai: daerah di sekitarnya yang dimuat, bukan di sekitar kamera pembuka. */
    get pusat() {
      return akhir.letak;
    },
    tahap(t) {
      teks.textContent = t;
      catat(TAHAP[Math.min(ke++, TAHAP.length - 1)]);
    },
    siap(kamera, isi = {}) {
      ({ K = null, tujuan = null } = isi);
      // belum selesai sesudah 45 detik: tidak usah diputar, karena dindingnya masih bentuk ringan
      Promise.resolve(isi.tunggu).then(() => (terisi = true));
      setTimeout(() => (menyerah = true), 45000);
      kam = kamera;
      akhir = { letak: kamera.position.clone(), arah: kamera.quaternion.clone(), fov: kamera.fov, near: kamera.near };
      kirim('cepat');
      catat(1);
      pindah('tunggu');
    },
    langkah() {
      // waktunya sendiri. Waktu turun, satu bingkai yang tersendat tidak boleh membuat kameranya melompat
      const kini = performance.now();
      lama += Math.min(keadaan === 'terbang' ? 0.1 : 1.5, (kini - (lalu || kini)) / 1000);
      lalu = kini;
      bingkai++;
      if (keadaan === 'tunggu') {
        // beberapa gambar pertama paling berat (bayangan dan rincian menyusul), jadi disembunyikan di balik garisnya
        if (cepat) {
          pulang();
          if (bingkai > 1) tamat();
          return;
        }
        pasangAwal();
        if (!((bingkai > 3 && penuh && lama > 0.4) || lama > 3)) return;
        muat.classList.add('hilang');
        lapis.classList.add('terang');
        if (tenang || !adaGaris) kanvas?.classList.add('hilang');
        else kirim('buka', pernah ? 1.5 : 2.4);
        pindah('buka');
      } else if (keadaan === 'buka') {
        pasangAwal();
        if (!(terbuka || lama > (tenang || !adaGaris ? 0.6 : 4))) return;
        kanvas?.remove();
        ditekan = pernah && !tenang;
        mulai.hidden = ditekan;
        lewati.hidden = !ditekan;
        mulai.focus({ preventScroll: true });
        pindah('diam');
      } else if (keadaan === 'diam') {
        // mengayun pelan ke samping, mulai dari diam
        pasangAwal(tenang ? 0 : 0.5 * (1 - Math.cos(lama * 0.4)));
        if (ditekan && (terisi || menyerah)) tenang || !terisi ? tamat() : berangkat();
      } else if (keadaan === 'terbang' && rute) {
        const t = Math.min(rute.lama, lama),
          y = rute.pasang(t),
          s = halus(Math.min(1, t / rute.lama / 0.7));
        kam.fov = sudut(kam.aspect).fov * (1 - s) + akhir.fov * s;
        kam.near = akhir.near + (1 - akhir.near) * Math.min(1, Math.max(0, (y - 3) / 15));
        kam.updateProjectionMatrix();
        if (t >= rute.lama) tamat();
      }
    },
  };
}
