// Gambar untuk kios di Jalan Sukabirus: isi kios yang terlihat dari mulutnya dan papan nama yang sudah pudar. Dilukis di kanvas, jadi
// tidak ada yang diunduh. Tulisan papannya tidak terbaca di foto, jadi hanya baris-baris seperti huruf, tanpa kata.
//   gambarKios(T, K)            memasang bahan 'kiosisi' dan 'kiospapan' (komputer saja)
//   petakIsi(i), petakPapan(i)  uv empat sudut [kiri bawah, kanan bawah, kanan atas, kiri atas]
import { undi } from '../../perkakas/fasad.js';
const ISI = [4, 2],
  PAPAN = [2, 8];
const petak =
  ([m, n]) =>
  i => {
    const a = (i % m) / m,
      b = 1 - (Math.floor(i / m) % n) / n,
      e = 0.004;
    return [[a + e, b - 1 / n + e], [a + 1 / m - e, b - 1 / n + e], [a + 1 / m - e, b - e], [a + e, b - e]]; // prettier-ignore
  };
export const petakIsi = petak(ISI),
  petakPapan = petak(PAPAN);

const rgb = (w, k = 1) => `rgb(${w.map(v => Math.round(v * k)).join()})`,
  BARANG = [[168, 52, 40], [196, 158, 62], [58, 96, 132], [214, 206, 190], [74, 112, 70], [176, 104, 48], [122, 72, 92], [88, 84, 78]]; // prettier-ignore

// rak berisi barang kecil, makin ke dalam makin gelap, dengan satu lampu di langit-langit
function isi(g, x0, y0, n, b) {
  const q = (...a) => undi(b, ...a);
  g.fillStyle = '#231f1b';
  g.fillRect(x0, y0, n, n);
  const c = g.createRadialGradient(x0 + n * (0.3 + 0.4 * q(1)), y0 + n * 0.12, 4, x0 + n * 0.5, y0 + n * 0.3, n * 0.75);
  c.addColorStop(0, 'rgba(214,202,170,.85)');
  c.addColorStop(0.25, 'rgba(128,116,96,.6)');
  c.addColorStop(1, 'rgba(20,17,15,0)');
  g.fillStyle = c;
  g.fillRect(x0, y0, n, n);
  for (let r = 0; r < 5; r++) {
    const y = y0 + n * (0.26 + r * 0.145);
    for (let x = n * 0.06; x < n * 0.94;) {
      const w = n * (0.016 + 0.035 * q(r, x)),
        h = n * (0.045 + 0.075 * q(x, r, 2));
      if (q(x, r, 3) < 0.84) {
        g.fillStyle = rgb(
          BARANG[Math.floor(q(Math.floor(x / 26), r, 4) * 8)],
          (0.3 + 0.5 * q(x, r, 5)) * (1 - r * 0.09),
        );
        g.fillRect(x0 + x, y - h, w * 0.9, h);
        g.fillStyle = `rgba(235,225,205,${0.05 + 0.2 * q(x, 6)})`;
        g.fillRect(x0 + x, y - h * 0.66, w * 0.9, h * 0.22);
      }
      x += w;
    }
    g.fillStyle = '#4a4036';
    g.fillRect(x0 + n * 0.05, y, n * 0.9, n * 0.012);
  }
  // etalase dan meja di muka
  if (q(7) < 0.7) {
    const a = n * (0.05 + 0.3 * q(8)),
      w = n * 0.56;
    g.fillStyle = rgb(BARANG[Math.floor(q(9) * 8)], 0.55);
    g.fillRect(x0 + a, y0 + n * 0.78, w, n * 0.22);
    g.fillStyle = 'rgba(150,166,166,.5)';
    g.fillRect(x0 + a, y0 + n * 0.62, w, n * 0.16);
    g.fillStyle = 'rgba(230,236,232,.45)';
    g.fillRect(x0 + a, y0 + n * 0.62, w, n * 0.01);
  }
  // barang gantung di dekat mulut kios
  for (let i = 0; i < 9; i++) {
    g.fillStyle = rgb(BARANG[Math.floor(q(i, 11) * 8)], 0.5 + 0.4 * q(i, 12));
    g.fillRect(x0 + n * (0.08 + 0.1 * i), y0 + n * 0.02, n * 0.045, n * (0.06 + 0.11 * q(i, 13)));
  }
}

function papan(g, x0, y0, w, h, i) {
  const [dasar, huruf] = [
    ['#8c3a30', '#ded4bb'], ['#c3bca8', '#7c2f28'], ['#3f6076', '#d9d8cc'], ['#b0924c', '#4a2f24'],
    ['#4d6b50', '#dcd8c4'], ['#b9b4a5', '#35506a'], ['#6e4038', '#d6c68c'], ['#555a5c', '#d8d3c5'],
  ][(i * 3 + (i >> 3)) % 8]; // prettier-ignore
  g.fillStyle = dasar;
  g.fillRect(x0, y0, w, h);
  g.fillStyle = huruf;
  // bentuk mirip huruf dari satu tegak dan satu atau dua datar, dikelompokkan seperti kata
  for (let k = 0, x = w * 0.1; x < w * (0.72 + 0.16 * undi(i, 6)); k++) {
    if (k && undi(i, k, 7) < 0.16) x += h * 0.24;
    const a = x0 + x,
      b = y0 + h * 0.2,
      t = h * 0.46,
      l = h * (0.2 + 0.1 * undi(i, k, 8)),
      c = h * 0.085;
    g.fillRect(a, b, c, t);
    if (undi(i, k, 9) < 0.6) g.fillRect(a + l - c, b, c, t);
    for (const [q, v] of [[0.55, 0], [0.5, t / 2 - c / 2], [0.5, t - c]]) if (undi(i, k, v) < q) g.fillRect(a, b + v, l, c); // prettier-ignore
    x += l + h * 0.1;
  }
  g.fillRect(x0 + w * 0.16, y0 + h * 0.8, w * (0.4 + 0.28 * undi(i, 1)), h * 0.07);
  // luntur, debu, dan lelehan air dari tepi atas
  for (let k = 0; k < 46; k++) {
    const x = x0 + w * undi(i, k, 2),
      t = h * (0.2 + 0.8 * undi(i, k, 3));
    g.fillStyle = k & 1 ? `rgba(40,36,30,${0.1 * undi(k, i, 4)})` : `rgba(206,200,186,${0.16 * undi(k, i, 4)})`;
    g.fillRect(x, y0, 2 + 12 * undi(k, i, 5), t);
  }
}

export function gambarKios(T, K) {
  const buat = (w, h, lukis) => {
    const k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    lukis(k.getContext('2d'));
    const t = new T.CanvasTexture(k);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.8 });
  };
  K.BAHAN.kiosisi ||= [
    'kiosisi',
    buat(1024, 512, g => {
      for (let i = 0; i < 8; i++) isi(g, (i % 4) * 256, (i >> 2) * 256, 256, i);
    }),
    1,
  ];
  K.BAHAN.kiospapan ||= [
    'kiospapan',
    buat(1024, 1024, g => {
      for (let i = 0; i < 16; i++) papan(g, (i % 2) * 512, (i >> 1) * 128, 512, 128, i);
    }),
    1,
  ];
}
