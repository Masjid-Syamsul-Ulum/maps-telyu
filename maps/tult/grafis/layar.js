// Layar pilihan gambar: tampil sebelum map dan three.js diunduh, atau dari "Ubah gambar". Dipakai game dan peta.
//   await tanya({ judul, ingat, contoh: './aset/mutu/', lanjut: async mutu => {} })     kunjungan pertama
// utuh: true kalau halamannya tidak membatasi titik gambar di layar besar.
//   await tanya({ judul, ingat, contoh, ubah: true })                                   null kalau kembali tanpa mengubah
// Warna, huruf, dan sudutnya dari gaya masing-masing halaman lewat --t-* di .tanya
import { MUTU } from './mutu.js';
import { periksa } from './periksa.js';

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
const GAYA = `.tanya{position:fixed;inset:0;z-index:20;overflow:auto;background:var(--t-latar);color:var(--t-teks);font:500 16px/1.45 var(--t-huruf);display:grid;padding:max(24px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));user-select:none;-webkit-user-select:none}
.tanya *{box-sizing:border-box}.tanya form{width:min(max(1000px,46vw),100%);margin:auto;display:grid;gap:18px}.tanya :is(h1,h2,p,fieldset){margin:0;padding:0;border:0;min-width:0}
.tanya h1{font:800 clamp(28px,4vw,40px)/1.1 var(--t-judul)}.tanya header{all:unset;display:block}.tanya header p{margin-top:8px;font-size:17px;color:var(--t-isi)}
.tanya fieldset{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.tanya legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.tanya label{position:relative;display:flex;flex-direction:column;border-radius:var(--t-sudut);background:var(--t-kartu);box-shadow:0 0 0 1px var(--t-garis);cursor:pointer;touch-action:manipulation}
.tanya label:has(:checked){box-shadow:0 0 0 3px var(--t-pilih)}.tanya label:has(:focus-visible){outline:3px solid var(--t-fokus);outline-offset:4px}
.tanya input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.tanya img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:var(--t-sudut) var(--t-sudut) 0 0;background:var(--t-garis)}
.tanya .isi{display:grid;gap:3px;padding:12px 16px 14px;grid-template-rows:auto 1fr auto;flex:1}.tanya .isi>b{font:800 21px/1.25 var(--t-judul)}.tanya .isi span{font-size:15px;color:var(--t-isi)}
.tanya .cocok{position:absolute;top:-13px;left:12px;font:700 14px/1.5 var(--t-judul);color:var(--t-cocok)!important;background:var(--t-cocok-latar);border-radius:6px;padding:2px 10px;box-shadow:0 0 0 2px var(--t-latar);white-space:nowrap;visibility:hidden}.tanya .ada .cocok{visibility:visible}.tanya .unduh{margin-top:5px;font-size:14px!important;min-height:21px}.tanya .unduh b{font:500 14px/1.4 var(--t-angka);white-space:nowrap}
.tanya footer{display:grid;grid-template-columns:1fr auto;gap:12px 20px;align-items:center}.tanya footer p{font-size:15px;color:var(--t-isi)}.tanya .kata{min-height:2.9em;display:flex;align-items:center;color:var(--t-teks)!important}
.tanya .aksi{display:flex;gap:10px}.tanya button{min-height:48px;min-width:132px;padding:8px 22px;border-radius:var(--t-sudut);border:1px solid var(--t-garis);background:var(--t-kartu);color:var(--t-teks);font:800 17px/1.25 var(--t-judul);cursor:pointer}.tanya button[type=submit]{background:var(--t-tombol);color:var(--t-tombol-teks);border-color:var(--t-tombol)}.tanya button:disabled{opacity:.45;cursor:default}.tanya button:focus-visible{outline:3px solid var(--t-fokus);outline-offset:3px}
.tanya .janji{font-size:14px;color:var(--t-isi);margin-top:-6px}
@media(max-width:559px),(max-width:699px) and (min-height:521px){.tanya{scroll-padding:24px 0 130px;padding-bottom:0;padding-top:max(20px,env(safe-area-inset-top))}.tanya form{gap:14px;margin:0 auto;padding-bottom:max(20px,env(safe-area-inset-bottom))}.tanya fieldset{grid-template-columns:1fr;gap:18px;padding-top:6px}.tanya label{flex-direction:row}.tanya img{width:34%;max-width:150px;aspect-ratio:auto;flex:none;align-self:stretch;height:auto;min-height:0;border-radius:var(--t-sudut) 0 0 var(--t-sudut)}.tanya .isi{padding:16px 14px 11px}.tanya .cocok{top:-14px}.tanya label .isi>b{font-size:19px}.tanya .isi span{line-height:1.35}.tanya footer{position:sticky;bottom:0;z-index:1;background:var(--t-latar);margin:0 -8px;padding:2px 8px 10px;grid-template-columns:1fr;gap:4px}.tanya .aksi button{flex:1}}
@media(min-width:560px) and (max-height:520px){.tanya{padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(10px,env(safe-area-inset-bottom))}.tanya form{gap:9px}.tanya header{display:flex;gap:16px;align-items:baseline}.tanya h1{font-size:24px}.tanya header p{margin:0;font-size:15px}.tanya fieldset{gap:12px;padding-top:9px}.tanya img{aspect-ratio:auto;height:clamp(40px,calc(100dvh - 281px),130px)}.tanya .isi{padding:6px 12px 8px;gap:1px}.tanya .isi>b{font-size:18px}.tanya .isi span{font-size:14px;line-height:1.3}.tanya .unduh{margin-top:2px}.tanya footer{gap:2px 16px}.tanya .kata{min-height:44px}.tanya button{min-height:44px}.tanya .janji{font-size:13px}}
@media(min-width:560px) and (max-width:699px) and (max-height:520px){.tanya .cocok{left:4px;padding:2px 7px;font-size:12.5px}.tanya .unduh,.tanya .unduh b{font-size:13px!important}}
@media(max-width:559px) and (max-height:420px){.tanya footer{position:static}}`;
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
