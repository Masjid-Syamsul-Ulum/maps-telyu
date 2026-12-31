// Lingkar Fakultas Elektro di selatan jalan lapangan: gedung C sampai G, N, O, P, Student Center, kantin, parkiran motor, dan masjid.
// Jalannya dicocokkan dengan foto 360 dari atap mobil (30 Desember 2026). Tapak gedung dan jalan dari OpenStreetMap (© kontributor OpenStreetMap, ODbL),
// jumlah lantai dan warnanya dari foto. Yang masih perkiraan: tinggi, pembagian jendela, letak tiap pohon dan mobil, dan muka gedung yang
// tidak kelihatan dari jalan.
// Koordinat denah: x utara, z timur, meter.
import { motorParkir, deretMotor } from '../../benda/motor.js';
import { LOS } from './denah.js';
import { tanah } from './tanah.js';
import { bangunan } from './gedung.js';
import { mobil, pohon } from './pohon.js';

export async function bangun({ T, K, lantai, tanam, jeda, mobil: mobilParkir }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(...(await bangunan(K, T)).children);
  await jeda();
  const m = [];
  for (const [a, b, c] of LOS.slice(0, 6)) {
    const z0 = Math.min(a[1], c[1]),
      z1 = Math.max(a[1], c[1]),
      x0 = Math.min(a[0], b[0], c[0]),
      x1 = Math.max(a[0], b[0], c[0]);
    for (let z = z0 + 1.4; z < z1 - 0.8; z += 2.9) m.push([x0 + 1.5, x1 - 1.5, z, 0.5]);
  }
  g.add(motorParkir(K, T, deretMotor(K, m)));
  g.add(...(await pohon(K, tanam)));
  if (mobilParkir) g.add(await mobilParkir(mobil(K)));
  return g;
}
