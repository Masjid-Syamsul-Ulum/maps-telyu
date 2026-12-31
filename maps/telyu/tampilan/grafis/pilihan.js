// Ingatan pilihan gambar, dipakai game dan peta. Tanpa three.js.
//   <kunci>         mutu yang dipilih orangnya
//   <kunci>-turun   'ultra>tinggi' = pernah tersendat, jadi dipakai yang lebih ringan
//   <kunci>-tetap   'ultra' = orangnya minta tetap di mutu itu walaupun tersendat
//   <kunci>-cocok   hasil pemeriksaan perangkat
// ?mutu=... di alamat mengalahkan semuanya dan tidak disimpan.
import { MUTU, TINGKAT } from './mutu.js';
export const sah = v => (v === 'sedang' ? 'tinggi' : Object.hasOwn(MUTU, v || '') ? v : null); // 'sedang' = nama lama
export function ingatan(kunci, { gudang, alamat } = {}) {
  const cadangan = {},
    G = () => (gudang === undefined ? globalThis.localStorage : gudang); // penyimpanan ditutup: diingat selama halaman terbuka
  const baca = k => {
    if (k in cadangan) return cadangan[k];
    try {
      return G()?.getItem(kunci + k) ?? null;
    } catch {
      return null;
    }
  };
  const tulis = (k, v) => {
    try {
      v == null ? G().removeItem(kunci + k) : G().setItem(kunci + k, v);
      if (v == null || G().getItem(kunci + k) === v) {
        delete cadangan[k];
        return;
      }
    } catch {
      /* mode privat */
    }
    cadangan[k] = v;
  };
  const cari = alamat ?? globalThis.location?.search ?? '';
  let paksa = sah(new URLSearchParams(cari).get('mutu'));
  const urut = TINGKAT;
  const pilihan = () => sah(baca('')),
    turun = () => {
      const [a, b] = (baca('-turun') || '').split('>'),
        p = pilihan();
      return a === p && sah(b) && urut.indexOf(b) < urut.indexOf(p) ? b : null;
    };
  return {
    get paksa() {
      return paksa;
    },
    get pilihan() {
      return paksa || pilihan();
    },
    get diturunkan() {
      return paksa ? null : turun();
    },
    get mutu() {
      return paksa || turun() || pilihan();
    }, // null = belum pernah memilih
    get tetap() {
      return !!paksa || (!!pilihan() && baca('-tetap') === pilihan());
    },
    pilih(v) {
      if (!sah(v)) return;
      paksa = null;
      tulis('-turun', null);
      tulis('-tetap', null);
      tulis('', sah(v));
    },
    turunkan(v) {
      const p = pilihan();
      if (!paksa && p) tulis('-turun', v && v !== p ? p + '>' + v : null);
    },
    tetapkan() {
      const p = pilihan();
      tulis('-turun', null);
      if (p) tulis('-tetap', p);
      return p;
    },
    get cocok() {
      try {
        const c = JSON.parse(baca('-cocok'));
        return sah(c?.mutu) ? c : null;
      } catch {
        return null;
      }
    },
    set cocok(c) {
      tulis('-cocok', c && JSON.stringify({ mutu: c.mutu, alasan: c.alasan }));
    },
    // alamat untuk memuat ulang sesudah memilih; pilihan yang tidak bisa disimpan dibawa lewat ?mutu=
    ulang(kini = location.href) {
      const u = new URL(kini);
      u.searchParams.delete('mutu');
      if (cadangan['']) u.searchParams.set('mutu', cadangan['']);
      return u.href;
    },
  };
}
// kalimat pemberitahuan waktu gambarnya turun sendiri; sama di game dan peta
export const kabarTurun = (pakai, pilih) => [
  `Gambar diturunkan ke ${MUTU[pakai].nama} karena tersendat.` +
    (pakai === 'super' ? ' Paling ringannya mulai waktu dibuka lagi.' : ''),
  `Tetap ${MUTU[pilih].nama}`,
];
