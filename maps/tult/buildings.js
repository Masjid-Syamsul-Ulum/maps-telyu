// Bangunan dan lahan sekitar parkiran TULT. Satuan meter; X utara (kanan peta), Z timur (ke bawah peta), Y ke atas, tanah y=0.
// Letak dan ukuran dari pose kamera drone yang dihitung dari rekaman. Tekstur menara dan asrama dilukis di sini;
// rumah, pohon jauh, dan rincian tanah memakai gambar/ (lihat sekitar.js).
// Satu bahan = satu draw call. Bahan bertanda userData.pantul memakai peta pantul sendiri (disetel terangnya oleh cahaya.js).
// selatan: true = pakai bersama ground(T, { selatan: true }) (jalan selatan dan pagar hasil ukur ulang, halaman asrama dari ground.js)
//
// Berkas ini hanya pintu masuk; isinya di gedung-tult/. Tiap bagian mengambil yang diperlukan dari "bersama"
// dan menaruh hasilnya di sana untuk bagian sesudahnya. Urutannya jangan diubah: pengundi acaknya satu dan dipakai bergiliran.
import { siapkanAlat } from './gedung-tult/alat.js';
import { siapkanPengumpul } from './gedung-tult/pengumpul.js';
import { buatTekstur } from './gedung-tult/tekstur.js';
import { bangunMenara } from './gedung-tult/menara.js';
import { bangunMukaUtara } from './gedung-tult/muka-utara.js';
import { bangunPodium } from './gedung-tult/podium.js';
import { bangunPagar } from './gedung-tult/pagar.js';
import { bangunSekitar } from './gedung-tult/sekitar-tult.js';
import { buatTeksturAsrama } from './gedung-tult/asrama-tekstur.js';
import { bangunAsrama } from './gedung-tult/asrama-bentuk.js';
import { buatTeksturLahan } from './gedung-tult/lahan-tekstur.js';
import { bangunLahan } from './gedung-tult/lahan.js';
import { bangunLahanJauh } from './gedung-tult/lahan-jauh.js';
import { bangunRumah } from './gedung-tult/rumah.js';
import { tanamPohonJauh } from './gedung-tult/pohon-jauh.js';
import { lukisCakrawala } from './gedung-tult/cakrawala.js';
import { buatPantulan } from './gedung-tult/pantulan.js';
import { buatBahan } from './gedung-tult/bahan.js';
import { pasangSemua } from './gedung-tult/pasang.js';

export function buildings(T, { aniso = 8, ringkas = aniso < 8, max = 1024, selatan = false, gambar } = {}) {
  const bersama = { T, aniso, ringkas, max, selatan, gambar };
  siapkanAlat(bersama);
  siapkanPengumpul(bersama);
  buatTekstur(bersama);
  bangunMenara(bersama);
  bangunMukaUtara(bersama);
  bangunPodium(bersama);
  bangunPagar(bersama);
  bangunSekitar(bersama);
  buatTeksturAsrama(bersama);
  bangunAsrama(bersama);
  buatTeksturLahan(bersama);
  bangunLahan(bersama);
  bangunLahanJauh(bersama);
  bangunRumah(bersama);
  tanamPohonJauh(bersama);
  lukisCakrawala(bersama);
  buatPantulan(bersama);
  buatBahan(bersama);
  pasangSemua(bersama);
  return bersama.G;
}
