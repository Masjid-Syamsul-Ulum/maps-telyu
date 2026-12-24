// Bagian kampus di selatan TULT yang sudah punya daerah sendiri. Kampung dan pohon latar tidak ditaruh di dalamnya.
// Koordinat denah: x utara, z timur, meter. Letak diukur dari foto satelit, bentuk dari rekaman drone (Juli sampai November 2026).
export const WILAYAH = [
  [[-24, 95], [-13, 95], [-13, 150], [-22, 205], [-36, 232], [-60, 243], [-95, 262], [-104, 300], [-128, 372], [-150, 400], [-200, 404], [-345, 396], [-345, 240], [-206, 230], [-206, 22], [-46, 30], [-46, 95]],
  [[-206, 236], [-206, 12], [-213, -48], [-300, -48], [-320, -20], [-500, -20], [-500, 240], [-345, 244]],
  [[-600, 160], [-500, 160], [-500, 238], [-344, 242], [-344, 392], [-400, 392], [-440, 412], [-452, 452], [-600, 452]],
];
const dalam = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const diKampus = (x, z) => WILAYAH.some(p => dalam(p, x, z));
// sumbu jalan yang dipakai lebih dari satu daerah: [titik, lebar]
export const JALAN = {
  selatan: [[[-4.6, 100], [-9, 140], [-15, 175], [-24, 204], [-37, 224], [-60, 235], [-84, 242], [-96, 254], [-103, 272], [-109, 287]], 8.5],
  // jalan di depan Convention Hall sampai gedung ekonomi, dan cabang ke pintu timur
  aula: [[[[-107, 279], [-124, 273.5], [-143, 265.5], [-158, 263.5], [-170, 272], [-186, 295], [-203, 321], [-216, 337], [-231, 350], [-243, 364], [-262, 392]], 8], [[[-204, 322], [-184, 331], [-160, 347], [-140, 358], [-126, 368]], 7]],
  // jalan di depan asrama putri, dan jalan dari tepi kolam ke depan GKU
  putri: [[[-205, 17.8], [-209, 31], [-215, 42], [-230, 49], [-262, 53], [-300, 55], [-345, 56], [-362, 62], [-378, 74], [-396, 82.5], [-420, 84.5], [-500, 85.5]], 8.4],
  gku: [[[-200, 226], [-216, 216], [-238, 210], [-252, 200], [-264, 189], [-280, 176], [-300, 171], [-344, 171], [-412, 172]], 7],
  // jalan utama dari gerbang depan sampai halaman rektorat
  utama: [[[-493, 236], [-493.5, 262], [-492, 290], [-490.5, 318], [-489, 343]], 10],
  kolam: [[[-200, 21], [-200, 120], [-200, 232]], 6],
};
