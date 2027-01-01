// Dinding luar Masjid Syamsul Ulum seperti di foto: catnya rata dan bersih, menaranya berubin batu krem kecil.
// Bahan 'tembok' biasa otomatis diberi noda oleh tampilan/nyata/kotori.js; dinding masjid aslinya tidak bernoda, jadi bahannya dipisah.
// Lumut hanya digambar di tempat yang memang berlumut di foto: kaki menara dan kaki dinding kiblat.
//   const C = catMasjid(T, K, D);  C.dinding();  C.menara();  C.selesai();   komputer saja
import { undi } from '../../perkakas/fasad.js';

const gambar = (T, n, lukis) => {
  const k = document.createElement('canvas');
  k.width = k.height = n;
  lukis(k.getContext('2d'), n);
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// butiran halus plesteran atau batu, tanpa bercak
const butir = (g, n, jumlah, kuat, z) => {
  for (let i = 0; i < jumlah; i++) {
    g.fillStyle = `rgba(${undi(i, z) < 0.5 ? '70,66,58' : '255,255,255'},${(kuat * undi(i, z, 1)).toFixed(3)})`;
    g.fillRect(n * undi(i, z, 2), n * undi(i, z, 3), 1 + 1.6 * undi(i, z, 4), 1 + 1.2 * undi(i, z, 5));
  }
};

export function catMasjid(T, K, D) {
  const std = (map, roughness) => new T.MeshStandardMaterial({ vertexColors: true, map, roughness });
  // butir semen kasar untuk dinding kampus dimatikan: dari dekat cat masjid rata dan halus (foto 950)
  const halus = (map, roughness) => {
    const m = std(map, roughness);
    m.defines = { ...m.defines, GF_MULUS: '' };
    return m;
  };
  K.BAHAN.catmasjid ||= [
    'catmasjid',
    halus(
      gambar(T, 512, (g, n) => {
        g.fillStyle = '#eeeeec';
        g.fillRect(0, 0, n, n);
        butir(g, n, 9000, 0.07, 1);
      }),
      0.88,
    ),
    3,
  ];
  // ubin 30 x 60 cm, satu gambar 3,6 m: nada tiap ubin beda tipis, natnya halus
  K.BAHAN.batumenara ||= [
    'batumenara',
    std(
      gambar(T, 1024, (g, n) => {
        const [w, h] = [n / 6, n / 12];
        for (let j = 0; j < 12; j++)
          for (let i = 0; i < 6; i++) {
            const v = 226 + 15 * (undi(i, j, 11) - 0.5) + 7 * (undi(i, j, 12) - 0.5),
              a = 5 * (undi(i, j, 13) - 0.5);
            g.fillStyle = `rgb(${(v + a) | 0},${v | 0},${(v - 3 - a) | 0})`;
            g.fillRect(i * w, j * h, w, h);
          }
        butir(g, n, 26000, 0.12, 2);
        g.fillStyle = 'rgba(96,86,68,.3)';
        for (let j = 0; j < 12; j++) g.fillRect(0, j * h, n, 1.6);
        g.fillStyle = 'rgba(96,86,68,.22)';
        for (let i = 0; i < 6; i++) g.fillRect(i * w, 0, 1.6, n);
      }),
      0.85,
    ),
    3.6,
  ];
  // langit-langit kanopi dan tritisan: papan kayu cokelat kemerahan selebar 15 cm yang dipernis
  K.BAHAN.plafonluar ||= [
    'plafonluar',
    std(
      gambar(T, 1024, (g, n) => {
        const h = n / 16;
        for (let j = 0; j < 16; j++) {
          const geser = undi(j, 21);
          for (let i = 0; i < 2; i++) {
            const v = 0.86 + 0.26 * undi(i, j, 22);
            g.fillStyle = `rgb(${(176 * v) | 0},${(101 * v) | 0},${(68 * v) | 0})`;
            for (const o of [0, -n]) g.fillRect((i / 2 + geser) * n + o, j * h, n / 2, h);
          }
          for (let i = 0; i < 46; i++) {
            g.fillStyle = `rgba(${undi(i, j, 23) < 0.6 ? '74,32,18' : '226,150,104'},${(0.16 * undi(i, j, 24)).toFixed(3)})`;
            g.fillRect(
              n * (undi(i, j, 25) - 0.2),
              (j + undi(i, j, 26)) * h,
              n * (0.1 + 0.4 * undi(i, j, 27)),
              1 + 2 * undi(i, j, 28),
            );
          }
          g.fillStyle = 'rgba(48,20,12,.7)';
          g.fillRect(0, j * h, n, 3);
        }
      }),
      0.5,
    ),
    2.4,
  ];
  const pakai = m => D.sulih((D.sulihDasar = m));
  return {
    dinding: () => pakai({ tembok: 'catmasjid' }),
    menara: () => pakai({ tembok: 'batumenara' }),
    selesai: () => pakai({}),
  };
}
