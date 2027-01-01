// Pindah tempat: tombol Pindah membuka tawaran "Mau ke mana?", lalu kameranya dibawa ke sana.
//   const K = buatPindah({ T, kamera, J, map, info, kabar, paksa });
//   K.tawarkan();                 tawarannya dibuka; hilang sendiri begitu orangnya mulai jalan
//   await K.kunjungi(tempat);     perangkat yang lancar: seperti film (lintasan.js). Yang berat: layar meredup lalu sampai
//   K.catat(detik);               tiap bingkai: lamanya bingkai terakhir, untuk menilai kelancaran
//   if (K.langkah(dt)) …          true selama kameranya dibawa; J.langkah jangan dipanggil
//   K.pusat                       daerah yang dimuat selama perjalanan, atau undefined
// paksa = true/false memaksa caranya (?sinema=1 atau 0 di alamat), selain itu menurut perangkatnya
import { lintasan } from './lintasan.js';

const el = id => document.getElementById(id),
  UTAMA = ['Plaza TULT', 'Asrama', 'Danau', 'Gerbang depan'],
  LANCAR = 1 / 28, // detik per bingkai
  BERAT = 1 / 13;

export function buatPindah({ T, kamera, J, map, info, kabar, paksa = null }) {
  const L = lintasan({ T, kamera, J, info, tajuk: map.tajuk }),
    tenang = matchMedia('(prefers-reduced-motion: reduce)').matches,
    tirai = el('tirai'),
    jeda = ms => new Promise(f => setTimeout(f, ms));
  let rata = 1 / 20, // dimulai dari ragu-ragu: naik kelas sesudah terbukti lancar
    jalan = null,
    pesanan = 0;

  const mampu = () => !tenang && (paksa ?? rata < LANCAR);
  const redup = async (kerja = () => {}) => {
    tirai.classList.add('tutup');
    await jeda(190);
    try {
      await kerja();
    } finally {
      await jeda(60);
      tirai.classList.remove('tutup');
    }
  };

  // ---------- tawaran
  let sejak = null;
  const tutup = () => {
    el('tawaran').hidden = true;
    el('tawaran').classList.remove('semua');
    el('bukaPindah').setAttribute('aria-expanded', false);
    document.body.classList.remove('memilih');
    sejak = null;
  };
  const tawarkan = () => {
    if (J.mode === 'jalan') sejak = [J.keadaan.x, J.keadaan.z];
    el('tawaran').hidden = false;
    el('bukaPindah').setAttribute('aria-expanded', true);
    document.body.classList.add('memilih');
  };
  const tombol = t => {
    const b = document.createElement('button');
    b.textContent = t.nama;
    b.onclick = () => {
      b.blur();
      return kunjungi(t);
    };
    return b;
  };
  el('tempat').append(...info.tempat.map(tombol));
  const semua = document.createElement('button');
  semua.textContent = 'Semua tempat';
  semua.className = 'lain';
  semua.onclick = () => el('tawaran').classList.add('semua');
  const utama = info.tempat.filter(t => UTAMA.includes(t.nama));
  el('pilihan').append(...(utama.length ? utama : info.tempat.slice(0, 4)).map(tombol), semua);
  el('bukaPindah').onclick = () => {
    el('bukaPindah').blur();
    el('bukaPindah').classList.remove('sorot');
    el('tawaran').hidden ? tawarkan() : tutup();
  };

  // ---------- perjalanan
  const selesai = () => {
    const q = jalan;
    jalan = null;
    document.body.classList.remove('dibawa');
    q?.usai();
  };
  const potong = () => {
    const q = jalan;
    if (!q || q.dipotong) return;
    q.dipotong = true;
    redup(async () => {
      await q.siap;
      if (jalan !== q) return;
      await J.pindah(q.t);
      selesai();
    });
  };
  const kunjungi = async t => {
    const ini = ++pesanan,
      p = J.mode === 'drone' ? [t.drone[0], t.drone[2]] : t.jalan,
      tunda = setTimeout(() => kabar(`Memuat ${t.nama}…`, 20), 400);
    tutup();
    if (jalan) return;
    try {
      const siap = map.siap(...p);
      siap.catch(() => {});
      let R = null;
      if (mampu()) {
        await J.sekitar(...p, 90);
        if (ini !== pesanan || jalan) return;
        try {
          R = L.rute({ tujuan: t });
        } catch (e) {
          console.warn('rute perpindahan:', e);
        }
      }
      if (!R) {
        // tujuannya ditunggu dulu supaya tidak mendarat di map yang belum lengkap
        await siap;
        if (ini === pesanan) await redup(() => J.pindah(t));
        return;
      }
      clearTimeout(tunda);
      document.body.classList.add('dibawa');
      await new Promise(usai => {
        const q = (jalan = { R, t, detik: 0, laju: 1, tunggu: 0, sendat: 0, tiba: false, siap, usai });
        const beres = () => (q.tiba = true);
        siap.then(beres, beres);
        kabar(`Menuju ${t.nama}. Ketuk layar untuk langsung sampai.`, 4);
      });
    } finally {
      clearTimeout(tunda);
      if (/^(Memuat|Menuju)/.test(el('kabar').textContent)) el('kabar').classList.remove('tampil');
    }
  };
  addEventListener('keydown', e => {
    if (jalan && /^(Escape|Space|Enter|Key[WASD]|Arrow)/.test(e.code)) potong();
  });

  return {
    tawarkan,
    tutup,
    kunjungi,
    potong,
    mampu,
    redup,
    rute: L.rute,
    get aktif() {
      return !!jalan;
    },
    get pusat() {
      if (!jalan || jalan.detik < jalan.R.lama * 0.45) return undefined;
      const [x, z] = J.mode === 'drone' ? [jalan.t.drone[0], jalan.t.drone[2]] : jalan.t.jalan;
      return { x, z };
    },
    catat(d) {
      if (d > 0 && d < 1) rata += (Math.min(d, 0.25) - rata) * Math.min(0.2, d * 1.5);
    },
    langkah(dt) {
      if (!jalan) {
        // mulai jalan sendiri: tawarannya menyingkir
        const S = J.keadaan;
        if (sejak && Math.hypot(S.x - sejak[0], S.z - sejak[1]) > 1.5) tutup();
        return false;
      }
      const q = jalan,
        { R } = q;
      // tujuannya belum termuat: melambat di atas, paling lama 12 detik
      const tahan = !q.tiba && q.tunggu < 12 && q.detik > R.turun - 1;
      if (tahan) q.tunggu += dt;
      q.laju += ((tahan ? 0.02 : 1) - q.laju) * (1 - Math.exp(-dt * 4));
      q.detik += dt * q.laju;
      q.sendat = dt > BERAT ? q.sendat + dt : Math.max(0, q.sendat - dt);
      if (q.sendat > 1.5 && paksa === null) potong(); // ternyata berat: langsung sampai saja
      dekatkan(kamera, R.pasang(q.detik));
      if (q.detik >= R.lama && !q.dipotong) {
        q.dipotong = true;
        J.pindah(q.t).then(selesai);
      }
      return true;
    },
  };
}

/** Dari atas, jarak dekat 15 cm membuat bidang yang berimpit berkedip. */
export function dekatkan(kamera, tinggi) {
  const n = 0.15 + 0.85 * Math.min(1, Math.max(0, (tinggi - 3) / 15));
  if (Math.abs(n - kamera.near) < 0.01 && n !== 0.15) return;
  kamera.near = n;
  kamera.updateProjectionMatrix();
}
