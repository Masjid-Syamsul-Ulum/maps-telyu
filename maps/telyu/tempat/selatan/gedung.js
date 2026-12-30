// Semua gedung di sisi selatan: FIT (fit.js, fit-atap.js), "Creating the Future", gedung putih, dan perpustakaan.
// Dipakai tempat/selatan/: await gedung(K)
import { badanFit } from './fit.js';
import { atapFit, kanopiFit } from './fit-atap.js';
import { CTF, KOM, FEB2, PUSTAKA } from './denah.js';
import { atapLengkung, gedungPutih } from '../../perkakas/gedung.js';

export async function gedung(K) {
  const D = K.daerah('gedungselatan'),
    { C } = K,
    ABU = '#84898d',
    HIJAU = '#3f8a3a',
    TL = 3.9,
    H = 5 * TL;
  await badanFit({ ABU, D, H, HIJAU, K, TL });
  await atapFit({ C, D, H, HIJAU, K });
  await kanopiFit({ C, D, K });
  // gedung bertulisan "Creating the Future": muka panjang putih, dua sirip merah, lis merah di bawah jendela atas, atap miring bertepi biru
  await K.jeda();
  {
    const p = CTF,
      h = 15.2,
      W = '#e7e7e4';
    D.dinding(p, 0, h, W);
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i),
        L = f.L,
        muka = i === 3;
      for (let u = muka ? 2.6 : 2; u < L - (muka ? 16 : 4); u += muka ? 9 : 5)
        for (let j = 0; j < 3; j++) {
          const w = muka ? 6 : 3.2,
            y = 0.8 + j * 3.7;
          f(u, u + w, y + 0.6, y + 2.4, '#232a2f', { b: 'kaca' });
          for (let k = 1; k < 4; k++)
            f(u + (w * k) / 4 - 0.06, u + (w * k) / 4 + 0.06, y + 0.6, y + 2.4, W, { maju: 0.06 });
          f.kotak(u - 0.15, u + w + 0.15, y - 0.2, y + 0.5, 0.5, '#96655c');
        }
      f.kotak(0, L, h - 1, h - 0.5, 0.2, '#b23a42');
      if (muka) for (const u of [L - 6.2, L - 10.6]) f.kotak(u, u + 2.2, 1, h - 1, 0.3, '#a83a3e');
    }
    const y1 = h + 3.4,
      t = D.geser(p, -0.3);
    D.dinding(t, h - 0.5, y1, '#d8d8d4', { kaki: 1 });
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(t, i, h);
      for (let u = 0.8; u < f.L - 1.4; u += 2) f(u, u + 1.5, 0.3, 2.9, '#20262a', { b: 'kaca' });
    }
    atapLengkung(D, K, [p[1], p[2], p[3], p[0]], y1, 1.4, {
      tepi: '#2a5c96',
      tebal: 1.1,
      lebih: 1.4,
      warna: K.ringkas ? '#9a958c' : '#aeb3b5',
    });
  }
  await K.jeda();
  gedungPutih(D, K, KOM, { tinggi: 2 });
  gedungPutih(D, K, FEB2, { atap: 'miring', tinggi: -1.6, tanam: '#8e3f38' });
  await K.jeda();
  {
    const p = PUSTAKA;
    D.dinding(p, 0, 17, '#dddcd6');
    D.plat(p, 17, '#b9ad9c');
    D.bibir(p, 16.8, 18, 0.4, '#2a5c96');
    for (let i = 0; i < p.length; i++) {
      const f = D.mukaKe(p, i),
        n = Math.round(f.L / 5);
      if (f.L < 9) continue;
      for (let j = 0; j < 4; j++) {
        D.deret(f, n, 3.4, 1.1 + j * 4.1, 1.9, { kaca: '#242b30', bagi: 2 });
      }
      for (let k = 0; k <= n; k++)
        f.kotak(Math.max(0, (f.L * k) / n - 0.3), Math.min(f.L, (f.L * k) / n + 0.3), 0, 16.8, 0.4, '#e6e5df');
    }
    D.kotak(-232, 424, 16, 12, 17, 20, 0.6, '#c6bfb2');
  }
  return D.jadi();
}
