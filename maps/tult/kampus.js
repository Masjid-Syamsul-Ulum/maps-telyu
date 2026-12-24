// Bagian kampus di selatan TULT yang sudah punya daerah sendiri. Kampung dan pohon latar tidak ditaruh di dalamnya.
// Koordinat denah: x utara, z timur, meter. Letak diukur dari foto satelit, bentuk dari rekaman drone (Juli sampai November 2026).
export const WILAYAH = [
  [[-24, 95], [-13, 95], [-13, 150], [-22, 205], [-36, 232], [-60, 243], [-95, 262], [-104, 300], [-120, 300], [-128, 262], [-150, 240], [-206, 236], [-206, 22], [-46, 30], [-46, 95]],
];
const dalam = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const diKampus = (x, z) => WILAYAH.some(p => dalam(p, x, z));
// sumbu jalan yang dipakai lebih dari satu daerah: [titik, lebar]
export const JALAN = {
  selatan: [[[-4.6, 100], [-9, 140], [-15, 175], [-24, 204], [-37, 224], [-60, 235], [-84, 242], [-96, 254], [-103, 272], [-109, 287]], 8.5],
  kolam: [[[-200, 21], [-200, 120], [-200, 232]], 6],
};
