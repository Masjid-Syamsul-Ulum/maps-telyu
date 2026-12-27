// Rumput dan gulma yang tumbuh di sepanjang kanstin dan kaki tembok rendah: di sela kaki jalan, dan lebih tinggi di sisi kebun, menutup garis lurus
// antara tanah dan beton. Letaknya dari garis kanstin (ground.js) dengan undian sendiri. Hanya Tinggi dan Ultra di komputer.
import { keadaan } from './grafis/inti.js';
import { rumpunLiar } from './sekitar.js';
const acak = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
const HIJAU = [.085, .118, .032], MUDA = [.135, .160, .045], KERING = [.400, .320, .195], TUA = [.175, .150, .068], PALING = 2300;
// garis = [titik, tertutup, sisi, tinggi, lebar, dasar, jenis]; lain = 0 halaman parkir TULT (pulaunya berumput kering), 1 daerah lain
export function gulmaTepi(T, garis, lain) {
  const R = acak(90011 + garis.length * 17), D = [];
  for (const [P, tutup, sisi, h, w, y, jenis] of garis) {
    let luas = 0; if (tutup) for (let i = 0; i < P.length - 1; i++) luas += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1];
    const sg = sisi || (luas > 0 ? -1 : 1), kering = !lain && tutup && !jenis;
    for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (l < .02) continue; const nx = -(bz - az) / l * sg, nz = (bx - ax) / l * sg;
      const taruh = (t, d, yy, H, c) => D.push({ x: ax + (bx - ax) * t + nx * d, z: az + (bz - az) * t + nz * d, y: y + yy, h: H, r: R() * 6.28, c });
      const n = l * (kering ? 11 : 5); for (let k = Math.floor(n) + (R() < n % 1 ? 1 : 0); k > 0; k--) { const t = R(), x = ax + (bx - ax) * t, z = az + (bz - az) * t, g = .5 + .5 * Math.sin(x * .83 + 2.1 * Math.sin(z * .57)) * Math.sin(z * 1.07 + 1.7 * Math.sin(x * .39)), u = R();
        // kaki sisi jalan: jarang dan bergerombol; sisi kebun: lebih rapat, sebagian rebah melewati bibir kanstin
        if (u < .22) { if (g > .60) taruh(t, w / 2 + .015 + .03 * R(), 0, .035 + .085 * R() * R(), R() < (kering ? .15 : .7) ? HIJAU : kering ? KERING : TUA); }
        else if (g > (kering ? .12 : .34) * (.5 + R())) { const q = R(); taruh(t, -w / 2 - .02 - .10 * R() * R(), h > .3 ? .02 : h * .62, (kering ? .10 : .07) + .13 * R() * R(), kering ? (q < .80 ? KERING : q < .985 ? TUA : HIJAU) : q < .5 ? HIJAU : q < .8 ? MUDA : TUA); } } } }
  if (!D.length) return null; for (let i = D.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [D[i], D[j]] = [D[j], D[i]]; }
  const M = rumpunLiar(T, D.slice(0, lain ? 420 : PALING), { helai: lain ? 6 : 8, lebar: .046, tebar: .30, benih: 21, nama: 'gulma' });
  keadaan.dekat[keadaan.dekat.length - 1][1] = lain ? 28 : 50; return M; // sependek ini tidak terbaca lagi dari jauh
}
// tikar jerami di pulau parkir (plants.js) terlalu cokelat merah: di rekaman rumput keringnya krem pucat dengan bercak hijau. Hanya warnanya yang diganti
export function jeramiPucat(tanaman) {
  for (const n of ['tikar', 'helaian']) { const m = tanaman.getObjectByName(n), a = m?.geometry.attributes.color, p = m?.geometry.attributes.position; if (!a) continue;
    if (n === 'helaian') { for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > .1) p.setY(i, .1 + (y - .1) * .42); } p.needsUpdate = true; } // sudah lama terinjak: rebah rapat, bukan tumpukan jerami
    for (let i = 0; i < a.count; i++) { const x = p.getX(i), z = p.getZ(i), g = .5 + .5 * Math.sin(x * 1.3 + 1.9 * Math.sin(z * .9)) * Math.sin(z * 1.7 + 1.4 * Math.sin(x * .7)), h = Math.max(0, (g - .62) / .38) * .45, r = a.getX(i), y = a.getY(i), b = a.getZ(i), l = 1.15 + (r * .35 + y * .65 - 1.15) * .5; a.setXYZ(i, l * (1.16 - .34 * h), l * (1.25 + .06 * h), l * (1.42 - .28 * h)); } a.needsUpdate = true; }
}
