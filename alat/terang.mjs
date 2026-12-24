// Memperluas peta terang langit (maps/tult/panggang/luas.webp) ke kompleks asrama.
// alat/luas-awal.webp = hasil hitungan lama untuk daerah di sekitar parkiran. Di sana gedung asrama sudah berbayang,
// jadi bayangan satu gedung dipakai sebagai cap untuk gedung lain. Bangunan rendah dan pohon memakai perkiraan.
//   npm i --no-save @napi-rs/canvas && node alat/terang.mjs
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { GEDUNG, BANGUNAN, diKompleks, pohonAsrama } from '../maps/tult/asrama.js';

const di = p => new URL('../' + p, import.meta.url), S = 768 / 288, AWAL = [-180, -136], KOTAK = [-219, -214, 327, 298.5]; // x, z, lebar, panjang (meter)
const im = await loadImage(fs.readFileSync(di('alat/luas-awal.webp'))), ca = createCanvas(im.width, im.height), ga = ca.getContext('2d'); ga.drawImage(im, 0, 0);
const A = ga.getImageData(0, 0, im.width, im.height).data, lama = (x, z) => { const i = Math.round((x - AWAL[0]) * S - .5), j = Math.round((z - AWAL[1]) * S - .5); return i < 0 || j < 0 || i >= im.width || j >= im.height ? null : A[(j * im.width + i) * 4]; };
const W = Math.round(KOTAK[2] * S), H = Math.round(KOTAK[3] * S), TERANG = 214, o = new Float32Array(W * H), X = i => KOTAK[0] + (i + .5) / S, Z = j => KOTAK[1] + (j + .5) / S;
const baru = (x, z) => (x < -88 || z < -57 && x < -22 || z > 32.4 && x < -47.6) && diKompleks(x, z); // daerah yang disusun ulang
const lembut = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const cap = (dx, dz) => { const v = lama(-109 + dx, -18.5 + dz) ?? TERANG, tepi = Math.max(lembut(13, 17, Math.abs(dx)), lembut(27.5, 31, Math.abs(dz))); return Math.min(1, v / TERANG * (1 - tepi) + tepi); };
const { kecil, besar } = pohonAsrama(), pohon = [...kecil.map(([x, z, s]) => [x, z, 2.7 * s, .30]), ...besar.map(([x, z, s]) => [x, z, 5.4 * s, .45])];
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = X(i), z = Z(j); let v = lama(x, z) ?? TERANG;
  if (baru(x, z)) v = TERANG; else if (diKompleks(x, z) && z > 11.8 && z < 17 && x < -76) v = TERANG;
  if (baru(x, z)) for (const [gx, gz, , e] of GEDUNG) if (Math.abs(x - gx) < 17 && Math.abs(z - gz) < 37) v *= cap(e ? gx - x : x - gx, z - gz);
  if (diKompleks(x, z)) {
    for (const [bx, bz, w, d, r] of BANGUNAN) { const a = x - bx, b = z - bz, c = Math.cos(r), s = Math.sin(r), u = Math.abs(a * c - b * s) - w / 2, t = Math.abs(a * s + b * c) - d / 2, k = Math.hypot(Math.max(0, u), Math.max(0, t)); v *= u < 0 && t < 0 ? .12 : 1 - .42 * Math.exp(-k / 1.7); }
    if (baru(x, z)) for (const [px, pz, r, g] of pohon) { const k = Math.hypot(x - px, z - pz) / r; if (k < 1.3) v *= 1 - g * (1 - lembut(.35, 1.3, k)); }
  }
  o[j * W + i] = v;
}
const c = createCanvas(W, H), g = c.getContext('2d'), d = g.createImageData(W, H); for (let k = 0; k < W * H; k++) { d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = o[k]; d.data[k * 4 + 3] = 255; } g.putImageData(d, 0, 0);
fs.writeFileSync(di('maps/tult/panggang/luas.webp'), c.toBuffer('image/webp', 88));
const J = JSON.parse(fs.readFileSync(di('maps/tult/panggang/panggang.json'))); J.kotak.luas = [KOTAK[0], KOTAK[1], W / S, H / S]; fs.writeFileSync(di('maps/tult/panggang/panggang.json'), JSON.stringify(J));
console.log('luas.webp', W, 'x', H, J.kotak.luas);
