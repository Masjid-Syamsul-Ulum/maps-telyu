// Garis denah sisi tengah kampus yang dipakai bersama tengah.js, tengah-gedung.js, dan tengah-benda.js.
export const NOMOR = [12, 10, 11, 9, 3, 8, 2, 5, 7, 1, 4, 6],
  PI = Math.PI;
// gedung bundar: bulat telur; t = 0 ke utara, seperempat putaran ke timur
const PB = [-102.2, 179.5],
  bulat =
    (a, b, m, c = PB) =>
    t => {
      const x = a * Math.cos(t),
        z = b * Math.sin(t),
        k = Math.cos(m),
        s = Math.sin(m);
      return [c[0] + x * k - z * s, c[1] + x * s + z * k];
    };
export const LUAR = bulat(12.3, 13.6, 0.3),
  DALAM = bulat(5.2, 8, 0.3, [-106.6, 180.5]),
  LANTAI = 5.4;
export const KANAL = [
  [-193.6, 47],
  [-180.6, 47],
  [-181.5, 62],
  [-184, 72],
  [-184.6, 90],
  [-181, 99],
  [-184, 101.4],
  [-193.6, 101],
];
export const lingkar = (c, r, a, b, n = 24) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * PI) / 180;
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  });
export const PT = [-106, 183.5]; // pusat bukit gedung bundar; sudut 90 = timur
// tangga lebar dari parkiran ke pelataran gedung bundar (foto 400-406): arahnya 125 derajat, puncaknya 18,9 m dan kakinya 29,4 m dari PT
export const TG = 125,
  TGr = (TG * PI) / 180,
  TGa = [18.9, 29.4],
  TGw = 10,
  keTangga = (m, e) => [PT[0] + Math.cos(TGr) * m - Math.sin(TGr) * e, PT[1] + Math.sin(TGr) * m + Math.cos(TGr) * e];
export { PB };
