// Bagian kampus di selatan TULT yang sudah punya daerah sendiri. Kampung dan pohon latar tidak ditaruh di dalamnya.
// Koordinat denah: x utara, z timur, meter. Letak diukur dari foto satelit, bentuk dari rekaman drone (Juli sampai November 2026).
export const WILAYAH = [
  [[-24, 95], [-13, 95], [-13, 150], [-22, 205], [-36, 232], [-60, 243], [-95, 262], [-104, 300], [-128, 372], [-150, 400], [-200, 404], [-345, 396], [-345, 240], [-206, 230], [-206, 22], [-46, 30], [-46, 95]],
  [[-206, 236], [-206, 12], [-213, -48], [-300, -48], [-320, -20], [-500, -20], [-500, 240], [-345, 244]],
  [[-654, 56], [-499, 56], [-499, 162], [-600, 162], [-600, 452], [-640, 452], [-654, 402]],
  [[-600, 160], [-500, 160], [-500, 238], [-344, 242], [-344, 392], [-400, 392], [-440, 412], [-452, 452], [-600, 452]],
  [[-640, 400], [-452, 440], [-400, 390], [-262, 386], [-200, 398], [-150, 400], [-132, 366], [-128, 372], [-150, 420], [-200, 480], [-262, 580], [-300, 640], [-640, 640]],
  [[49, 81], [69, 203], [83, 314], [100, 459], [102, 494], [115, 517], [122, 592], [118, 631], [79, 656], [29, 645], [-21, 627], [-101, 587], [-139, 572], [-214, 580], [-223, 521], [-131, 512], [-74, 534], [4, 572], [44, 587], [79, 596], [63, 606], [62, 594], [58, 535], [42, 501], [40, 462], [23, 322], [9, 212], [-10, 86]],
];
const dalam = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const diKampus = (x, z) => WILAYAH.some(p => dalam(p, x, z));
// sumbu jalan yang dipakai lebih dari satu daerah: [titik, lebar]
export const JALAN = {
  selatan: [[[-3.5, 100], [-5.9, 116], [-10, 140], [-16.3, 175], [-24.8, 204], [-37.4, 224], [-60, 235], [-84, 242], [-96, 254], [-103, 272], [-109, 287]], 8.5],
  // jalan di depan Convention Hall sampai gedung ekonomi, dan cabang ke pintu timur
  aula: [[[[-107, 279], [-124, 273.5], [-143, 265.5], [-158, 263.5], [-170, 272], [-186, 295], [-203, 321], [-216, 337], [-231, 350], [-243, 364], [-262, 392]], 8], [[[-204, 322], [-184, 331], [-160, 347], [-140, 358], [-126, 368]], 7]],
  // jalan di depan asrama putri, dan jalan dari tepi kolam ke depan GKU
  putri: [[[-205, 17.8], [-209, 31], [-215, 42], [-230, 49], [-262, 53], [-300, 55], [-345, 56], [-362, 62], [-378, 74], [-396, 82.5], [-420, 84.5], [-500, 85.5]], 8.4],
  gku: [[[-200, 226], [-216, 216], [-238, 210], [-252, 200], [-264, 189], [-280, 176], [-300, 171], [-344, 171], [-412, 172]], 7],
  // jalan utama dari gerbang depan sampai halaman rektorat
  utama: [[[-493, 236], [-493.5, 262], [-492, 290], [-490.5, 318], [-489, 343]], 10],
  // jalan raya di selatan kampus, jalan masuk gerbang tengah, dan jalan di belakang gedung ekonomi
  raya: [[[-640, 484], [-612, 473], [-582, 459], [-552, 451.5], [-520, 454], [-495, 460], [-470, 474], [-440, 498], [-410, 524], [-385, 547], [-360, 570], [-338, 594], [-322, 616], [-314, 640]], 9.5],
  masuk: [[[-388, 540], [-378, 522], [-364, 503], [-345, 480], [-325, 455], [-302, 426], [-278, 398], [-264, 384]], 7.5],
  belakang: [[[-322, 612], [-304, 598], [-286, 580], [-276, 560], [-262, 526], [-240, 492], [-216, 457], [-196, 426], [-176, 398], [-159, 373], [-147, 357]], 6.5],
  kolam: [[[-200, 21], [-200, 120], [-200, 229]], 6],
  // sambungan jalan belakang: dari ujung jalan selatan ke belakang gedung ekonomi, dan dari ujung jalan kolam ke depan Convention Hall
  // (letaknya dari OpenStreetMap, © kontributor OpenStreetMap, ODbL)
  timur: [[[-108, 284], [-117, 303], [-131, 328], [-147, 357]], 7.5],
  // sisi barat: dari ujung jalan asrama putri sampai jalan raya, menurut OpenStreetMap
  barat: [[[-500, 85.5], [-506, 84.6], [-511, 82], [-515, 78.2], [-519.5, 74.6], [-525, 72.6], [-531, 72], [-560, 72.6], [-622, 74.3], [-627, 74.9], [-631.4, 77], [-634.6, 80.6], [-636.6, 85.4], [-637, 91], [-636, 200], [-633, 300], [-630.6, 356], [-628.6, 372], [-625.4, 386], [-620, 398], [-612, 409], [-594, 428.4], [-582, 440.4], [-576.6, 447.4], [-573, 455]], 6.6],
  // Jl. Sukapura di timur kampus, dari kebun TULT sampai jalan belakang, menurut OpenStreetMap
  sukapura: [[[20.8, 74.2], [19.6, 83.6], [23.9, 111.6], [38.9, 207.6], [48.9, 283.6], [52.9, 317.6], [69.8, 441.6], [70.5, 460.6], [71.8, 486.6], [72.1, 497.6], [74.5, 506.6], [82.8, 518.6], [86.2, 525.6], [87.8, 534.6], [89.8, 547.6], [91.8, 592.6], [92, 610.6], [90.4, 618.6], [85.8, 624.2], [78.8, 626], [69.8, 624.1], [36.9, 615.6], [14.8, 609.6], [-8.2, 599.6], [-27.1, 590.6], [-43.1, 582.6], [-87.2, 560.6], [-97.2, 555.6], [-110.2, 548.6], [-122.2, 544.6], [-135.2, 542.2], [-151.2, 541], [-164.2, 542.6], [-218.2, 550.8], [-238.1, 553.9], [-250.1, 555.7], [-264.1, 557.8], [-276.1, 559.6]], 6.8],
  sambung: [[[-200, 229], [-196.5, 237], [-187, 244], [-174, 251.5], [-158, 263.5]], 6.4],
};
// Semua jalan yang saling bertemu, dipakai simpang.js untuk memotong kanstin di mulut jalan dan membulatkan sudutnya.
//   daerah  berkas yang menggambarnya     titik, lebar  kalau tidak diambil dari JALAN     pakai(p)  bagian yang berkanstin
//   polos   digambar tanpa kanstin        tanpa         sudah digambar di tempat lain, hanya memotong kanstin jalan lain
//   sisi    [1] atau [-1] = kanstin di satu sisi saja
export const JARINGAN = [
  { nama: 'asrama', titik: [[-206, 17.7], [-60, 17.7]], lebar: 6.2, tanpa: true },
  { nama: 'selatan', daerah: 'tengah' }, { nama: 'kolam', daerah: 'tengah' }, { nama: 'timur', daerah: 'aula' }, { nama: 'sambung', daerah: 'aula' },
  { nama: 'aula', titik: JALAN.aula[0][0], lebar: 8, daerah: 'aula', pakai: p => p[1] < 338 }, { nama: 'aula2', titik: JALAN.aula[1][0], lebar: 7, daerah: 'aula' },
  { nama: 'putri', daerah: 'gku' }, { nama: 'gku', daerah: 'gku' }, { nama: 'samping', titik: [[-420, 85], [-420, 172]], lebar: 5.5, y: .014, daerah: 'gku', polos: true },
  ...[[-263, 6.5, 53, 84], [-248, 5.5, 53, 84], [-229.5, 5.5, 49, 84], [-213, 7.5, 40, 84], [-213, 7.5, 198, 214], [-307, 7.5, 55, 171], [-326, 7.5, 72, 171]].map(([x, lebar, a, b], i) => ({ nama: 'lorong' + i, titik: [[x, a], [x, b]], lebar, tanpa: true })),
  { nama: 'danaugku', titik: [[-462, 204], [-452, 192], [-446, 180], [-434, 174], [-410, 172]], lebar: 5.4, tanpa: true },
  { nama: 'utama', daerah: 'danau', y: .024, pakai: p => p[1] > 262 }, { nama: 'gerbang', titik: [[-489, 352], [-489, 461]], lebar: 15.2, y: .024, daerah: 'danau' },
  { nama: 'putaran', titik: Array.from({ length: 33 }, (_, i) => [-489 + 6 * Math.sin(i / 16 * Math.PI), 343 - 6 * Math.cos(i / 16 * Math.PI)]), lebar: 12, y: .026, daerah: 'danau', sisi: [-1] },
  { nama: 'lapangan', titik: [[-495, 343], [-520, 349], [-560, 350], [-596, 351], [-631, 352]], lebar: 6.5, y: .016, daerah: 'selatan', polos: true },
  { nama: 'barat', daerah: 'barat' }, { nama: 'sukapura', daerah: 'sukapura', y: .0287, polos: true }, { nama: 'raya', daerah: 'selatan', y: .0291 }, { nama: 'masuk', daerah: 'selatan', y: .0293, pakai: p => p[1] > 398 }, { nama: 'belakang', daerah: 'selatan', y: .0295 },
  // mulut parkiran mobil di kedua sisi jalan masuk
  { nama: 'parkir1', titik: [[-368, 508], [-377, 501]], lebar: 6, y: .021, daerah: 'selatan', polos: true }, { nama: 'parkir2', titik: [[-352, 489], [-336, 500], [-327, 508]], lebar: 6, y: .021, daerah: 'selatan', polos: true },
];
