// Jl. Sukapura di timur kampus: dari sudut kebun TULT ke timur, berbelok, lalu bertemu jalan belakang di dekat bundaran.
// Letak jalannya dari OpenStreetMap (© kontributor OpenStreetMap, ODbL). Rumah, warung, tiang listrik, dan kebunnya
// perkiraan: diundi dengan gaya kampung di sekitar kampus, tidak meniru rumah tertentu.
// Koordinat denah: x utara, z timur, meter.
import { JALAN } from './kampus.js';
import { jalanDaerah, diJalan, geserGaris } from '../perkakas/simpang.js';
const S = JALAN.sukapura[0],
  LEBAR = 21;
const alas = (a, b) => [...geserGaris(S, LEBAR).slice(a, b), ...geserGaris(S, -LEBAR).slice(a, b).reverse()];

export async function bangun({ K, lantai, tanam, jeda }) {
  const g = await lantai(tanah);
  await jeda();
  const { G, isi } = await rumah(K);
  g.add(...G.children);
  await jeda();
  g.add(...(await pohon(K, tanam, isi)));
  return g;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  // alas menyusuri jalan; ujung utaranya bertumpu di lahan TULT yang 14 cm lebih rendah, jadi jalannya melandai di sana
  const T = smooth(S, false).filter(p => p[1] > 77 && p[0] > -255);
  garis(5, 6, T, LEBAR * 2, -0.012, { sd: 16 });
  garis(4, 5, T, 11.5, 0.004, { sd: 9 });
  await jeda();
  const [a, b] = [S[0], S[1]],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    P = s => [a[0] + u[0] * s, a[1] + u[1] * s];
  for (let i = 0; i < 8; i++) {
    garis(6, 3, [P(i * 0.6 - 0.5), P(i * 0.6 + 0.62)], 7, -0.12 + i * 0.0175);
  }
  datar(
    5,
    6,
    [
      [7.4, 73.6],
      [37, 73.6],
      [39, 86],
      [5, 90],
    ],
    -0.05,
    { sd: 16 },
  ); // rumput di kiri kanan tanjakan
  await jeda();
  jalanDaerah('sukapura', { datar, garis, kanstin, smooth });
  garis(11, 1, T, 0.12, 0.034);
}

// titik tiap jarak s menyusuri jalan: letak, arah, dan panjang yang sudah ditempuh
async function susuri(jeda, langkah, f) {
  // jeda() di antara tiap titik
  let sisa = 0,
    t = 0;
  for (let i = 1; i < S.length; i++) {
    const [a, b] = [S[i - 1], S[i]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let s = sisa; s < L; s += langkah) {
      f(a[0] + u[0] * s, a[1] + u[1] * s, u, t + s);
      await jeda();
    }
    sisa = (sisa - L) % langkah;
    if (sisa < 0) sisa += langkah;
    t += L;
  }
}

async function rumah(K) {
  const D = K.daerah('sukapura'),
    RM = K.rumah(41),
    { R } = K,
    isi = [];
  // rumah dan warung di kedua sisi; di sisi timur bagian tengah masih kebun, jadi jarang
  for (const e of [1, -1])
    await susuri(K.jeda, 10.6, (x0, z0, u, t) => {
      const n = [-u[1] * e, u[0] * e],
        w = R(7.2, 9.4),
        d = R(7.4, 9),
        h = R(0, 1) < 0.38 ? R(5.8, 7) : R(3, 3.8),
        m = R(9.8, 11.4),
        tb = R(1.3, 2.1),
        jadi = R(0, 1),
        x = x0 + n[0] * m,
        z = z0 + n[1] * m,
        r = Math.atan2(-u[1], u[0]);
      const kebun = z0 > 215 && z0 < 500 && (e > 0 ? jadi > 0.3 : jadi > 0.18);
      if (t < 14 || kebun || jadi > 0.93 || diJalan(x, z, 5.4) || isi.some(q => Math.hypot(q[0] - x, q[1] - z) < 10))
        return;
      isi.push([x, z]);
      RM.rumah({ x, z, w, d, h, r, tb });
    });
  // tiang listrik beton, kabelnya melendut, lampu jalan di tiap tiang kedua
  let lalu = null,
    k = 0;
  await susuri(K.jeda, 34, (x0, z0, u) => {
    const n = [u[1], -u[0]],
      x = x0 + n[0] * 4.7,
      z = z0 + n[1] * 4.7;
    if (diJalan(x, z, 0.6)) {
      lalu = null;
      return;
    }
    D.tabung(x, z, 0.16, -0.2, 8.6, '#a9a59b', { n: 8, r1: 0.1 });
    D.balok([x - n[0] * 0.9, 8, z - n[1] * 0.9], [x + n[0] * 0.9, 8, z + n[1] * 0.9], 0.1, '#6f6a60');
    if (k++ % 2) {
      D.balok([x, 6.6, z], [x - n[0] * 1.9, 7.1, z - n[1] * 1.9], 0.07, '#8d9092');
      D.kotak(x - n[0] * 2.1, z - n[1] * 2.1, 0.5, 0.22, 7.02, 7.14, Math.atan2(n[1], n[0]), '#c9cac6', {
        bawah: true,
      });
    }
    if (lalu)
      for (const c of K.hp ? [0] : [-0.8, 0, 0.8]) {
        const f = q => {
          const s = c * (1 - q),
            v = c * q;
          return [
            lalu.x + lalu.n[0] * s + (x - lalu.x) * q + n[0] * v,
            8.1 - 2.6 * q * (1 - q),
            lalu.z + lalu.n[1] * s + (z - lalu.z) * q + n[1] * v,
          ];
        };
        for (let i = 0; i < 6; i++) D.balok(f(i / 6), f((i + 1) / 6), 0.035, '#2a2a2a');
      }
    lalu = { x, z, n };
  });
  await K.jeda();
  const G = await D.jadi();
  await K.jeda();
  G.add(K.jadiRumah(RM));
  return { G, isi };
}

async function pohon(K, tanam, isi) {
  const { R } = K,
    hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.92, 1.2), k, k * R(0.72, 0.95)];
    },
    besar = [],
    kecil = [],
    bebas = (x, z, s) => !diJalan(x, z, 2.4) && !isi.some(q => Math.hypot(q[0] - x, q[1] - z) < s);
  for (const e of [1, -1])
    await susuri(K.jeda, 6.5, (x0, z0, u, t) => {
      const m = R(6.4, 18.5),
        a = R(-2, 2),
        q = R(0, 1),
        x = x0 - u[1] * e * m + u[0] * a,
        z = z0 + u[0] * e * m + u[1] * a;
      if (t < 16 || !bebas(x, z, 7.6)) return;
      if (q < 0.34) besar.push([x, z, R(0.7, 1.15), R(0, 6.28), hijau(0.22, 0.4), 0]);
      else if (q < 0.8) kecil.push([x, z, R(0.8, 1.3), R(0, 6.28), hijau(0.32, 0.52), 0]);
    });
  return [await tanam('peneduhsukapura', 'peneduhjauh', besar), await tanam('pohonsukapura', 'pohonhalaman', kecil)];
}
