// Muka rinci gedung asrama. Dipakai: const { muka, atap } = mukaAsrama(T, uv), lalu bahannya diberi shaderMuka().
// Urutan bagiannya jangan diubah: nomor undian benda dan titik jaringnya berurutan.
import { alatMuka } from './muka-alat.js';
import { dindingMuka } from './muka-dinding.js';
import { bubunganAtap, bendaAtap } from './muka-atap.js';
import { tempelanMuka } from './muka-tempelan.js';

// ---------- muka gedung asrama (Tinggi dan Ultra). Susunannya dari rekaman 16 dan 23 Juli 2026: di antara dua sirip merah ada
// jendela - teluk berisi dua jendela dan tangga kisi cokelat - jendela; tiap jendela sempit dan tegak, berambang tipis di atasnya.
// Bentuk ini menumpang di atas badan yang cahayanya sudah dipanggang; mukaLama() memilih segi empat lama yang digantikan.
// Tiap gedung beda isinya: tirai, daun jendela yang terbuka, AC, dan jemuran diundi di shader dari letak gedung dan nomor jendelanya.
export function mukaAsrama(T, uv) {
  const {
    LANTAI,
    lajur,
    quad,
    M,
    PUTIH,
    TB,
    tegak,
    GELAP,
    kotak,
    KISI,
    MERAH,
    PIPA,
    ac,
    kain,
    lendut,
    A,
    nomor,
    pilihan,
    NOLU,
  } = alatMuka({ uv });
  dindingMuka({ A, ac, GELAP, kain, KISI, kotak, lajur, LANTAI, lendut, M, MERAH, PIPA, PUTIH, quad, TB, tegak });
  bubunganAtap({ lendut, M, NOLU, nomor, pilihan, quad });
  tempelanMuka({ kain, NOLU, pilihan });
  bendaAtap({ pilihan });

  const geo = q => {
    const g = new T.BufferGeometry(),
      F = T.Float32BufferAttribute;
    g.setAttribute('position', new F(q.p, 3));
    g.setAttribute('normal', new F(q.n, 3));
    g.setAttribute('uv', new F(q.u, 2));
    g.setAttribute('color', new F(q.c, 3));
    if (q === M) {
      g.setAttribute('jm', new F(q.j, 4));
      g.setAttribute('gs', new F(q.a, 4));
    }
    g.setIndex(q.i);
    return g;
  };
  return { muka: geo(M), atap: geo(A) };
}
