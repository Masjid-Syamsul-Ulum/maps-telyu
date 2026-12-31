// Undian berurutan (bekal.seed, rnd, R), hitungan kecil, letak gambar daun (REG), dan bahan daun.
// Undiannya dipakai berurutan oleh semua bagian: jangan menambah panggilan di tengah.
import { bahanDaun } from '../../tampilan/daun-foto.js';

export function alatTanaman(bekal) {
  const { T, aniso, hemat, enteng } = bekal;
  bekal.seed = -1538871920; // menyambung dari versi yang masih menggambar atlasnya sendiri, supaya letak semua pohon (dan peta tabrakan) tidak bergeser
  const rnd = () => {
    bekal.seed = (bekal.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(bekal.seed ^ (bekal.seed >>> 15), 1 | bekal.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = (a, b) => a + (b - a) * rnd(),
    jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const V = (x, y, z) => new T.Vector3(x, y, z),
    UP = V(0, 1, 0),
    { sin, cos, PI } = Math;
  const acak = (i, j) => {
    let t = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0;
    t = Math.imul(t ^ (t >>> 13), 1274126177);
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
  };
  const derau = (x, z) => {
    const i = Math.floor(x),
      j = Math.floor(z),
      s = t => t * t * (3 - 2 * t),
      u = s(x - i),
      v = s(z - j),
      a = acak(i, j),
      b = acak(i + 1, j),
      c = acak(i, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + acak(i + 1, j + 1)) * u * v;
  };

  // ---------- letak gambar di atlas foto, dalam ukuran nalar 2048 x 1024 (sama dengan REG di alat/tanaman/atlas.py)
  const AW = 2048,
    AH = 1024;
  const REG = {
    halus: [1024, 256, 256, 256],
    lebar: [1280, 256, 256, 256],
    mangga: [1536, 256, 256, 256],
    ungu: [1792, 256, 256, 256],
    tikar: [0, 512, 512, 512],
    tunas: [1792, 896, 128, 128],
    bunga: [1920, 896, 128, 128],
    jr0: [512, 512, 512, 192],
    jr1: [512, 704, 512, 192],
    kulit1: [512, 896, 512, 128],
    perdu: [1024, 512, 256, 256],
    pita: [1280, 512, 256, 256],
    heli: [1536, 512, 256, 256],
    tiang: [1792, 512, 256, 256],
    pisang: [1024, 768, 128, 256],
    palem: [1152, 768, 128, 256],
    gulma: [1280, 768, 256, 256],
    kulit2: [1536, 768, 512, 128],
    runcing: [1536, 896, 256, 128],
  };
  for (let i = 0; i < 8; i++) {
    REG['ket' + i] = [(i % 4) * 256, (i >> 2) * 208, 256, 208];
    REG['gugur' + i] = [i * 128, 416, 128, 96];
    if (i < 4) REG['jari' + i] = [1024 + i * 256, 0, 256, 256];
  }
  const { mat, sebelum, sesudah, uniform } = bahanDaun(T, { aniso, hemat, enteng });

  return { V, cos, sin, REG, AW, AH, jepit, UP, PI, R, rnd, sebelum, sesudah, mat, acak, derau, uniform };
}
