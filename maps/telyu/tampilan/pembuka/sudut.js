// Letak kamera adegan pembuka: berdiri di jalan depan plaza, memandang Masjid Syamsul Ulum di baliknya.
// Tanah di sana 2,27 m di bawah titik nol, jadi y -0,55 itu setinggi mata orang.
// Dipakai penggambar garis (tanpa three.js), kamera map, dan alat/pembuka.mjs, supaya garis dan map jatuh di titik yang sama.
export const POROS = [-687.7, 404.9]; // tengah masjid, tempat garis dan warna mulai menyebar

export function sudut(aspek) {
  const t = Math.min(1, Math.max(0, (aspek - 0.7) / 0.8)),
    antara = (a, b) => a + (b - a) * t;
  return {
    dari: [-721.1, -0.55, 456.4],
    ke: [antara(-690, -692), antara(1.8, 2.8), antara(415, 419.3)],
    fov: antara(74, 62),
  };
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
