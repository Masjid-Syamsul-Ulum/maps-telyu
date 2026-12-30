// Layar pilihan gambar: tampil sebelum map dan three.js diunduh, atau dari "Ubah gambar". Dipakai game dan peta.
//   await tanya({ judul, ingat, contoh: './aset/mutu/', lanjut: async mutu => {} })     kunjungan pertama
// utuh: true kalau halamannya tidak membatasi titik gambar di layar besar.
//   await tanya({ judul, ingat, contoh, ubah: true })                                   null kalau kembali tanpa mengubah
// Warna, huruf, dan sudutnya dari gaya masing-masing halaman lewat --t-* di .tanya
import { MUTU } from './mutu.js';
import { periksa } from './periksa.js';
import { GAYA } from './layar-gaya.js';

const ISI = {
  ringan: 'Paling lancar dan paling cepat dibuka.',
  tinggi: 'Bayangan halus, sinar matahari, dan rumput sungguhan.',
  ultra: 'Semua efek penuh. Perlu kartu grafis yang kuat.',
};
const KATA = {
  tunggu: 'Memeriksa perangkat ini sebentar…',
  berat: 'Di perangkat ini mungkin tersendat. Boleh dicoba, nanti bisa diubah.',
  turun: 'Kalau nanti tersendat, gambarnya diturunkan sendiri. Kamu diberi tahu dan bisa menolaknya.',
  buka: 'Sebentar, sedang dibuka…',
  gagal: 'Belum bisa dibuka. Periksa internetnya, lalu coba lagi.',
  ragu: {
    mutu: 'ringan',
    yakin: 'rendah',
    alasan: 'Perangkat ini belum bisa diperiksa, jadi dipilih yang paling ringan.',
  },
  buta: [
    'Gambar 3D tidak bisa dibuka',
    'Browser ini tidak mendukungnya, atau dukungannya sedang mati. Perbarui browsernya, atau coba lewat Chrome, Edge, Firefox, atau Safari terbaru.',
  ],
};
const el = (n, a = {}, ...anak) => {
  const e = document.createElement(n);
  for (const [k, v] of Object.entries(a)) k === 'class' ? (e.className = v) : e.setAttribute(k, v);
  e.append(...anak);
  return e;
};
const MB = b => [
  'Unduh sekitar ',
  el('b', {}, (b / 1e6).toLocaleString('id-ID', { maximumFractionDigits: b < 1e7 ? 1 : 0 }) + ' MB'),
];

export function tanya({ judul, ingat, contoh, ubah = false, lanjut = null, utuh = false }) {
  if (!document.getElementById('gayaTanya')) document.head.append(el('style', { id: 'gayaTanya' }, GAYA));
  const kata = el('p', { class: 'kata', role: 'status' }),
    pakai = el('button', { type: 'submit' }, ubah ? 'Pakai' : 'Lanjut'),
    kartu = {},
    besar = {},
    radio = {};
  for (const [k, m] of Object.entries(MUTU)) {
    radio[k] = el('input', { type: 'radio', name: 'mutu', value: k, 'aria-describedby': `isi-${k}` });
    besar[k] = el('span', { class: 'unduh' });
    kartu[k] = el(
      'label',
      {},
      el('img', { src: `${contoh}${k}.webp`, alt: '', width: 480, height: 270, loading: 'lazy', decoding: 'async' }),
      el('span', { class: 'isi' }, el('b', {}, m.nama), el('span', { id: `isi-${k}` }, ISI[k] || ''), besar[k]),
      el('span', { class: 'cocok' }, 'Cocok untuk perangkat ini'),
      radio[k],
    );
  }
  for (const c of Object.values(kartu))
    c.firstChild.onerror = e => {
      e.target.style.visibility = 'hidden';
    }; // gambar contoh belum dibuat
  const batal = el('button', { type: 'button' }, 'Kembali'),
    form = el(
      'form',
      {},
      el(
        'header',
        {},
        el('h1', { id: 'judulTanya' }, judul),
        el('p', {}, ubah ? 'Pilih gambar yang mau dipakai.' : 'Pilih gambarnya dulu. Nanti bisa diubah kapan saja.'),
      ),
      el('fieldset', {}, el('legend', {}, 'Pilihan gambar'), ...Object.values(kartu)),
      el('footer', {}, kata, el('div', { class: 'aksi' }, ...(ubah ? [batal] : []), pakai)),
      el('p', { class: 'janji' }, KATA.turun),
    );
  const layar = el(
      'main',
      { class: 'tanya', 'aria-labelledby': 'judulTanya', ...(ubah && { role: 'dialog', 'aria-modal': 'true' }) },
      form,
    ),
    urut = Object.keys(MUTU);
  let saran = null,
    disentuh = false,
    sibuk = false,
    putus = false;
  const kini = () => urut.find(k => radio[k].checked) || null;
  const segar = () => {
    const k = kini();
    pakai.disabled = !k || sibuk;
    const t = putus
      ? KATA.gagal
      : sibuk
        ? KATA.buka
        : !saran
          ? KATA.tunggu
          : k && urut.indexOf(k) > urut.indexOf(saran.mutu)
            ? KATA.berat
            : !k || k === saran.mutu
              ? saran.alasan
              : '';
    if (kata.textContent !== t) kata.textContent = t;
  };
  const buta = () => {
    layar.replaceChildren(
      el('form', { role: 'alert' }, el('h1', { id: 'judulTanya' }, KATA.buta[0]), el('p', {}, KATA.buta[1])),
    );
  };
  // tandanya selalu boleh muncul (tempatnya sudah disediakan), pilihannya hanya diisi kalau orangnya belum memilih
  const tandai = s => {
    if (!s?.mutu) return;
    saran = s;
    kartu[s.mutu].classList.add('ada');
    if (!disentuh && !kini()) radio[s.mutu].checked = true;
    segar();
  };
  form.addEventListener('change', () => {
    disentuh = true;
    segar();
  });
  form.addEventListener('pointerdown', e => {
    if (e.target.closest('label')) disentuh = true;
  });
  // jari digeser atau diangkat tanpa memilih: sarannya boleh diisi lagi
  for (const n of ['pointercancel', 'pointerup'])
    layar.addEventListener(n, () =>
      setTimeout(() => {
        if (!kini()) {
          disentuh = false;
          if (saran) tandai(saran);
        }
      }, 350),
    );

  const dulu = ubah ? document.activeElement : null,
    lain = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName));
  lain.forEach(e => {
    e.inert = true;
  });
  document.body.append(layar);
  if (ubah && ingat.mutu) {
    radio[ingat.mutu].checked = true;
    disentuh = true;
    radio[ingat.mutu].focus({ preventScroll: true });
  }
  segar();
  fetch(`${contoh}ukuran.json`)
    .then(r => (r.ok ? r.json() : {}))
    .then(u => {
      for (const k of urut) if (u[k]) besar[k].replaceChildren(...MB(u[k]));
    })
    .catch(() => {});

  const janji = new Promise(selesai => {
    const tutup = v => {
      removeEventListener('keydown', tombol, true);
      lain.forEach(e => {
        e.inert = false;
      });
      layar.remove();
      dulu?.isConnected && dulu.focus?.({ preventScroll: true });
      selesai(v);
    };
    const tombol = e => {
      if (e.code === 'Escape' && ubah && !sibuk) {
        e.preventDefault();
        e.stopImmediatePropagation();
        tutup(null);
      }
    };
    addEventListener('keydown', tombol, true);
    batal.onclick = () => tutup(null);
    form.onsubmit = async e => {
      e.preventDefault();
      const v = kini();
      if (!v || sibuk) return;
      // sebagian browser mengingat berkas yang gagal, jadi mencoba lagi = memuat ulang. Pilihannya sudah disimpan
      if (putus) {
        ingat.pilih(v);
        const u = ingat.ulang();
        return u === location.href ? location.reload() : location.replace(u);
      }

      // memilih lagi yang sama di menu tidak mengubah apa-apa
      if (ubah && v === ingat.mutu) return tutup(null);
      sibuk = true;
      for (const r of Object.values(radio)) r.disabled = true;
      segar();
      ingat.pilih(v);
      try {
        await lanjut?.(v);
        tutup(v);
      } catch (g) {
        console.error(g);
        sibuk = false;
        putus = true;
        for (const r of Object.values(radio)) r.disabled = false;
        pakai.textContent = 'Coba lagi';
        segar();
      }
    };
  });
  // pemeriksaan jalan sendiri sesudah layarnya sempat tampil. Yang sudah pernah dan yakin tidak diulang, apalagi waktu map sedang terbuka
  (async () => {
    if (ubah && ingat.cocok) return tandai(ingat.cocok);
    await new Promise(f => {
      const t = setTimeout(f, 400);
      requestAnimationFrame(() =>
        setTimeout(() => {
          clearTimeout(t);
          f();
        }, 60),
      );
    });
    const selesai = () => sibuk || !layar.isConnected;
    if (selesai()) return;
    // paling lama 6 detik, dihitung hanya selama halamannya dilihat
    const macet = new Promise(f => {
      let n = 0;
      const j = setInterval(() => {
        if ((!document.hidden && ++n >= 12) || selesai()) {
          clearInterval(j);
          f(null);
        }
      }, 500);
    });
    let h = (await Promise.race([periksa({ utuh, batal: selesai }).catch(() => null), macet])) || KATA.ragu;
    if (selesai()) return;
    if (!h.mutu) {
      if (!ubah) return buta();
      h = KATA.ragu;
    }
    if (!ubah && h.mutu && h.yakin !== 'rendah') ingat.cocok = h;
    tandai(h);
  })();
  return janji;
}
// perlu ditanya? Tidak kalau sudah pernah memilih, kalau alamatnya menyebut ?mutu=, atau waktu diuji (?uji)
export const perlu = ingat => !ingat.mutu && !new URLSearchParams(location.search).has('uji');
