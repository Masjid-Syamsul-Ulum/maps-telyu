// Mencatat mobil parkir di sisi selatan. Dipakai: mobil(parkir, x, z, r) menambah satu mobil ke daftar parkir;
// jenis dan warnanya mengikuti urutan di daftar itu

const JENIS = [
  ['mpv', 'putih'],
  ['suv', 'hitam'],
  ['mpv', 'perak'],
  ['hatch', 'putih'],
  ['sedan', 'abu'],
  ['hatch', 'marun'],
  ['mpv', 'perakmuda'],
  ['suv', 'putih'],
];
let parkir = []; // mobil parkir memakai bentuk yang sama dengan parkiran TULT; r = arah moncong dari +x ke +z
function mobil(parkir, x, z, r) {
  const [type, warna] = JENIS[(parkir.length * 5) % 8],
    a = Math.abs(Math.sin(x * 12.9 + z * 78.2));
  parkir.push({
    x,
    z,
    y: 0,
    angle: Math.atan2(Math.cos(r), Math.sin(r)),
    length: 4.3,
    width: 1.72,
    type,
    warna,
    debu: 0.15 + 0.6 * a,
  });
}

export { mobil };
