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
  // ubin batu 20 x 40 cm, satu gambar 2,4 m (foto 661, 665, dan 804): nada tiap ubin beda tipis, permukaannya berpori kecil,
  // natnya rapat. Sebagian nat lebih gelap karena celahnya terbuka
  K.BAHAN.batumenara ||= [
    'batumenara',
    halus(
      gambar(T, 1024, (g, n) => {
        const [w, h] = [n / 6, n / 12];
        for (let j = 0; j < 12; j++)
          for (let i = 0; i < 6; i++) {
            const v = 224 + 13 * (undi(i, j, 11) - 0.5) + 6 * (undi(i, j, 12) - 0.5),
              a = 6 * (undi(i, j, 13) - 0.5);
            g.fillStyle = `rgb(${(v + a) | 0},${v | 0},${(v - 3 - a) | 0})`;
            g.fillRect(i * w, j * h, w, h);
          }
        butir(g, n, 26000, 0.1, 2);
        for (let i = 0; i < 620; i++) {
          // pori batu kapur
          g.fillStyle = `rgba(84,74,58,${(0.16 + 0.3 * undi(i, 41)).toFixed(2)})`;
          const r = 0.7 + 1.9 * undi(i, 42) ** 3;
          g.beginPath();
          g.ellipse(n * undi(i, 43), n * undi(i, 44), r * (1 + undi(i, 45)), r, 0, 0, 7);
          g.fill();
        }
        for (let j = 0; j < 12; j++)
          for (let i = 0; i < 6; i++) {
            g.fillStyle = `rgba(92,82,64,${(0.2 + 0.4 * undi(i, j, 46) ** 2).toFixed(2)})`;
            g.fillRect(i * w, j * h, w, 2);
            g.fillStyle = `rgba(92,82,64,${(0.16 + 0.34 * undi(i, j, 47) ** 2).toFixed(2)})`;
            g.fillRect(i * w, j * h, 2, h);
          }
      }),
      0.85,
    ),
    2.4,
  ];
  // atap kamar kecil di selatan: seng gelombang putih kusam, karatnya turun memanjang di alurnya (foto 842 dan 850)
  K.BAHAN.sengkarat ||= [
    'sengkarat',
    std(
      gambar(T, 1024, (g, n) => {
        const m = n / 24;
        for (let i = 0; i < 24; i++) {
          const w = g.createLinearGradient(i * m, 0, (i + 1) * m, 0),
            v = 0.94 + 0.1 * undi(i, 51);
          for (const [a, c] of [
            [0, 150],
            [0.45, 226],
            [0.6, 214],
            [1, 150],
          ])
            w.addColorStop(a, `rgb(${(c * v) | 0},${(c * v * 0.98) | 0},${(c * v * 0.95) | 0})`);
          g.fillStyle = w;
          g.fillRect(i * m, 0, m + 1, n);
        }
        for (let i = 0; i < 150; i++) {
          const [x, l] = [
              ((undi(i, 52) * 24) | 0) * m + m * (0.5 * undi(i, 53) - 0.25),
              m * (0.25 + 0.6 * undi(i, 54)),
            ],
            [y, t, a] = [n * undi(i, 55), n * (0.08 + 0.4 * undi(i, 56) ** 2), 0.12 + 0.4 * undi(i, 57) ** 2];
          for (const o of [0, -n]) {
            const w = g.createLinearGradient(0, y + o, 0, y + t + o);
            w.addColorStop(0, 'rgba(140,80,44,0)');
            w.addColorStop(0.3, `rgba(140,80,44,${a.toFixed(2)})`);
            w.addColorStop(1, 'rgba(150,96,60,0)');
            g.fillStyle = w;
            g.fillRect(x, y + o, l, t);
          }
        }
      }),
      0.7,
    ),
    1.8,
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
