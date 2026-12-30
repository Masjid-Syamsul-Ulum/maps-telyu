// Bangunan dan lahan sekitar parkiran TULT. Satuan meter; X utara (kanan peta), Z timur (ke bawah peta), Y ke atas, tanah y=0.
// Letak dan ukuran dari pose kamera drone yang dihitung dari rekaman. Tekstur menara dan asrama dilukis di sini;
// rumah, pohon jauh, dan rincian tanah memakai data/gambar/ (lihat tempat/sekitar.js).
// Satu bahan = satu draw call. Bahan bertanda userData.pantul memakai peta pantul sendiri (disetel terangnya oleh tampilan/cahaya.js).
// selatan: true = pakai bersama ground(T, { selatan: true }) (jalan selatan dan pagar hasil ukur ulang, halaman asrama dari benda/tanah/)
//
// Berkas ini hanya pintu masuk; isinya di tempat/tult/. Tiap bagian mengambil yang diperlukan dari "bersama"
// dan menaruh hasilnya di sana untuk bagian sesudahnya. Urutannya jangan diubah: pengundi acaknya satu dan dipakai bergiliran.
import { siapkanAlat } from './alat.js';
import { siapkanPengumpul } from './pengumpul.js';
import { buatTekstur } from './tekstur.js';
import { bangunMenara } from './menara.js';
import { bangunMukaUtara } from './muka-utara.js';
import { bangunPodium } from './podium.js';
import { bangunPagar } from './pagar.js';
import { bangunSekitar } from './sekitar-tult.js';
import { buatTeksturAsrama } from './asrama-tekstur.js';
import { bangunAsrama } from './asrama-bentuk.js';
import { buatTeksturLahan } from './lahan-tekstur.js';
import { bangunLahan } from './lahan.js';
import { bangunLahanJauh } from './lahan-jauh.js';
import { bangunRumah } from './rumah.js';
import { tanamPohonJauh } from './pohon-jauh.js';
import { lukisCakrawala } from './cakrawala.js';
import { buatPantulan } from './pantulan.js';
import { buatBahan } from './bahan.js';
import { pasangSemua } from './pasang.js';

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
