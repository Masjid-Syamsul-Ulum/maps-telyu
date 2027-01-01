// Letak kamera adegan pembuka: dari atas ujung timur plaza, memandang Masjid Syamsul Ulum ke arah kiblat.
// Dipakai penggambar garis (tanpa three.js), kamera map, dan alat/pembuka.mjs, supaya garis dan map jatuh di titik yang sama.
export const POROS = [-687.7, 404.9]; // tengah masjid, tempat garis dan warna mulai menyebar

export function sudut(aspek) {
  const t = Math.min(1, Math.max(0, (aspek - 0.7) / 0.8)),
    antara = (a, b) => a + (b - a) * t;
  return { dari: [-735, 44, 513], ke: [antara(-690, -682), antara(0, 10), antara(408, 400)], fov: antara(62, 50) };
}

// matriks proyeksi x pandangan, urutan kolom seperti WebGL. mundur = meter di belakang letaknya
export function matriks(aspek, mundur = 0) {
  const { dari, ke, fov } = sudut(aspek),
    satu = v => {
      const l = Math.hypot(...v);
      return v.map(q => q / l);
    },
    silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    z = satu(dari.map((v, i) => v - ke[i])),
    x = satu(silang([0, 1, 0], z)),
    y = silang(z, x),
    p = dari.map((v, i) => v + z[i] * mundur),
    f = 1 / Math.tan((fov * Math.PI) / 360),
    [n, j] = [1, 3200],
    a = (j + n) / (n - j),
    b = (2 * j * n) / (n - j),
    kolom = i => [(x[i] * f) / aspek, y[i] * f, z[i] * a, -z[i]];
  return new Float32Array([
    ...kolom(0),
    ...kolom(1),
    ...kolom(2),
    ...[(-titik(x, p) * f) / aspek, -titik(y, p) * f, -titik(z, p) * a + b, titik(z, p)],
  ]);
}
