// Ukuran muka gedung asrama yang dipakai bersama berkas muka-*.js, dan pemilih segi empat lama yang digantikannya.
// Dipakai: mukaLama([titik x4]) mengembalikan true kalau segi empat itu diganti muka rinci

const LB = 7.45,
  PJG = 24,
  TGH = 5.4,
  BUB = 16.9,
  MRG = 4.3 / LB,
  SIRIP0 = 1.75,
  KALA = (23.72 - SIRIP0) / 3,
  MAJU = 0.72,
  UJ = PJG + 1.12,
  LT = 3.12,
  atapY = x => BUB - MRG * Math.abs(x);
export const mukaLama = P => {
  // P = empat titik [x, y, z]
  const X = P.map(v => v[0]),
    Y = P.map(v => v[1]),
    Z = P.map(v => Math.abs(v[2])),
    dekat = Math.min(...X.map(Math.abs)),
    atas = Math.max(...Y);
  if (Math.max(...Z) > PJG + 0.65 && atas > BUB - 0.3) return true; // lis tepi atap di kedua ujung
  if (
    dekat < 7.2 &&
    Math.max(...X.map(Math.abs)) < 7.2 &&
    Math.max(...Z) < 2.6 &&
    atas < 15.4 &&
    Math.min(...Y) > 13.69
  )
    return true; // tandon dan ruang di bak atap: tiap gedung dapat susunannya sendiri di halamanAsrama()
  if (dekat < 7.34 || !(X.every(v => v > 0) || X.every(v => v < 0)) || atas < 0.25 || Math.min(...Z) > PJG + 0.01)
    return false;
  return !(X[0] < -8.3 && dekat > 8.3 && atas < 3.5 && Math.max(...Z) < 3.45); // teras masuk tetap
};

export { TGH, PJG, LB, LT, MAJU, atapY, SIRIP0, KALA, UJ, MRG, BUB };
