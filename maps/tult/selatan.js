// Sisi selatan kampus: gerbang depan dan lapangan rumput, gedung FIT, gedung "Creating the Future", perpustakaan, gerbang tengah,
// bundaran bertugu, jalan raya dengan deretan warung, sungai, kampung, dan apartemen yang belum jadi.
// Letak dan ukuran dari foto satelit, bentuk dan warna dari rekaman 20 Juli, 13 dan 18 Agustus, dan 14 September 2026.
// Yang masih perkiraan: tiap rumah di kampung, letak tepat dan tinggi apartemen, muka perpustakaan, dan letak tiap pohon dan mobil.
// Berkas ini pintu masuknya: bangun() dipanggil daerah.js, isinya di folder selatan/. Urutan pemanggilannya menentukan undian acak.
import { tanah } from './selatan/tanah.js';
import { geserGaris, KALI, CTF, TUGU, BATA, PI } from './selatan/denah.js';
import { gedung } from './selatan/gedung.js';
import { depan } from './selatan/depan.js';
import { luar } from './selatan/luar.js';
import { JALAN } from './kampus.js';
import { motorParkir } from './motor.js';
import { pohon } from './selatan/pohon.js';

export async function bangun({ T, K, lantai, tanam, hp, jeda, mobil: mobilParkir }) {
  const parkir = []; // diisi depan(), dijadikan mobil di akhir
  const g = await lantai(tanah);
  await jeda();
  {
    const a = geserGaris(KALI, 4),
      b = geserGaris(KALI, -4),
      L = [];
    for (let i = 0; i < KALI.length - 1; i++) L.push([a[i], a[i + 1], b[i + 1], b[i]]);
    {
      const kali = K.air(L, -0.03, '#3f4436');
      kali.userData.tanpaCermin = true;
      g.add(kali);
    }
  }
  g.add(...(await gedung(K)).children);
  await jeda();
  g.add(...(await depan(K, parkir)).children);
  await jeda();
  g.add(...(await luar(K)).children);
  await jeda();
  {
    const n = [-0.572, 0.82],
      c = [(CTF[0][0] + CTF[3][0]) / 2, (CTF[0][1] + CTF[3][1]) / 2];
    g.add(
      K.tulisan('Creating the Future', {
        w: 27,
        h: 2.6,
        x: c[0] + n[0] * 0.62 + 3.6,
        y: 12.9,
        z: c[1] + n[1] * 0.62 + 2.6,
        arah: Math.atan2(n[0], n[1]),
        warna: '#96525a',
        tebal: 700,
      }),
    );
  }
  for (const [t, u, w] of [
    ['Telkom', -1, 7],
    ['University', 1, 9.4],
  ]) {
    const a = u * 0.22,
      r = 25;
    g.add(
      K.tulisan(t, {
        w,
        h: 1.7,
        x: TUGU[0] + Math.sin(a) * r,
        y: 2.3,
        z: TUGU[1] + Math.cos(a) * r - 1.4,
        arah: a,
        warna: '#e6e7e6',
        tebal: 700,
      }),
    );
  }
  {
    const { R, rnd } = K,
      L = [];
    for (let k = 0; k < 6; k++)
      for (let i = 0; i < 26; i++) {
        const x = -345 + i * 1.62,
          z = 449 - i * 1.78 + 0,
          u = (k - 2.5) * 2.7;
        const X = x + u * 0.72,
          Z = z + u * 0.69;
        if (K.dalam(BATA, X, Z) && rnd() < 0.55) L.push([X, Z, R(-0.1, 0.1) + (k % 2 ? 0 : PI) + 0.8]);
      }
    const S = JALAN.raya[0];
    for (let i = 3; i < S.length - 3; i++)
      for (let k = 0; k < 14; k++)
        if (rnd() < 0.5) {
          const t = k / 14,
            a = S[i],
            b = S[i + 1],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
          L.push([
            a[0] + (b[0] - a[0]) * t + n[0] * 5.6,
            a[1] + (b[1] - a[1]) * t + n[1] * 5.6,
            Math.atan2(n[0], n[1]) + R(-0.15, 0.15),
          ]);
        }
    g.add(motorParkir(K, T, L));
  }
  g.add(...(await pohon(K, tanam)));
  if (mobilParkir) g.add(await mobilParkir(parkir.filter((_, i) => i % 6 < 2)));
  /* sepertiganya saja, berdua-dua: mobil parkir yang banyak membuat gambar berat */ return g;
}
