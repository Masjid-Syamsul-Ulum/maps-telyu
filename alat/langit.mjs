// Menghitung peta terang langit di permukaan tanah: seberapa banyak langit yang terlihat dari tiap titik lantai.
//   node alat/langit.mjs telyu luas      seluruh peta, 2,67 piksel per meter
//   node alat/langit.mjs telyu lot       sekitar parkiran TULT, 16 piksel per meter
// Caranya: map lengkap diberi bayangan dari banyak arah langit, lalu bayangannya dirata-ratakan.
// Perlu paket gl dan @napi-rs/canvas, dan layar (misalnya xvfb-run). Jalankan ulang kalau gedung atau pohon berpindah.
import fs from 'node:fs';
import path from 'node:path';
import { AKAR } from './rumah.mjs';
import { buatGL } from './layar.mjs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [nama = 'telyu', peta = 'lot'] = process.argv.slice(2),
  N = +(process.env.ARAH || 64),
  dir = path.join(AKAR, 'maps', nama, 'data/panggang');
const T = await import('three'),
  M = await import(path.join(AKAR, 'maps', nama, 'index.js'));
const J = JSON.parse(fs.readFileSync(path.join(dir, 'panggang.json')));
// KOTAK="x0,z0,lebar,panjang" dan PX (piksel per meter) mengganti daerah yang dihitung; tanpa itu ukurannya tetap
const [X0, Z0, LX, LZ] = process.env.KOTAK ? (J.kotak[peta] = process.env.KOTAK.split(',').map(Number)) : J.kotak[peta],
  lama = process.env.KOTAK
    ? { width: Math.round(LX * +(process.env.PX || 2)), height: Math.round(LZ * +(process.env.PX || 2)) }
    : await loadImage(fs.readFileSync(path.join(dir, peta + '.webp'))),
  W = lama.width,
  H = lama.height;
// layar dibagi ubin supaya muat di kanvas GL
const U = 1024,
  gl = buatGL(U, U),
  r = new T.WebGLRenderer({
    context: gl,
    canvas: { width: U, height: U, style: {}, addEventListener() {}, removeEventListener() {} },
  });
r.setSize(U, U, false);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFShadowMap;
r.shadowMap.autoUpdate = false;
const s = new T.Scene(),
  log = console.warn;
console.warn = () => {};
const map = await M.muat({ scene: s, renderer: r, cahaya: false, rinci: true });
console.warn = log;
const A = map.akar.position;
r.toneMapping = T.NoToneMapping;
r.outputColorSpace = T.LinearSRGBColorSpace;
r.shadowMap.enabled = true;
r.shadowMap.autoUpdate = false;
s.fog = null;
s.background = null;
s.environment = null;
map.akar.traverse(m => {
  if (!m.isMesh) return;
  if (
    /^(lahan|lahandekat|dataran|kanstin|cakrawala|skuter|mobil_|tikar|helaian|serasah|rumput|jaring|tulisan|air)/.test(
      m.name,
    ) ||
    /lahanjauh/.test(m.name)
  )
    m.visible = false;
  else m.castShadow = true;
});
// tajuk tidak pernah rapat betul: di sepertiga arah pohon dianggap tembus, supaya tanah di kebun tidak jadi hitam
const pohon = [];
map.akar.traverse(m => {
  if (m.isMesh && m.visible && /^(ketapang|menjari|perdu|pohon|peneduh|jarang|semak|pisang|kotapohon)/.test(m.name))
    pohon.push(m);
});
const y = 0.15,
  bidang = new T.Mesh(new T.PlaneGeometry(LX, LZ).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 1 }));
bidang.position.set(X0 + LX / 2 + A.x, y, Z0 + LZ / 2 + A.z);
bidang.receiveShadow = true;
s.add(bidang);
const L = new T.DirectionalLight(0xffffff, 1),
  R = Math.hypot(LX, LZ) / 2 + 12;
L.castShadow = true;
L.shadow.mapSize.set(4096, 4096);
L.shadow.bias = -0.0008;
L.shadow.radius = 1.5;
Object.assign(L.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 1500 });
L.shadow.camera.updateProjectionMatrix();
L.target.position.copy(bidang.position);
s.add(L, L.target);
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 0.04),
  o = new Float32Array(W * H),
  buf = new Uint8Array(U * U * 4),
  t0 = Date.now();
r.setClearColor(0xffffff, 0);
for (let k = 0; k < N; k++) {
  // arah berbobot kosinus: titik merata di cakram
  const q = Math.sqrt((k + 0.5) / N) * 0.985,
    a = k * 2.399963,
    d = [Math.cos(a) * q, Math.sqrt(1 - q * q), Math.sin(a) * q];
  L.position.set(bidang.position.x + d[0] * 750, y + d[1] * 750, bidang.position.z + d[2] * 750);
  if (peta !== 'lot') for (const m of pohon) m.visible = k % 3 !== 0;
  L.updateMatrixWorld();
  L.target.updateMatrixWorld();
  r.shadowMap.needsUpdate = true;
  for (let v = 0; v < H; v += U)
    for (let u = 0; u < W; u += U) {
      const w = Math.min(U, W - u),
        h = Math.min(U, H - v),
        sx = LX / W,
        sz = LZ / H,
        cx = X0 + (u + U / 2) * sx + A.x,
        cz = Z0 + (v + U / 2) * sz + A.z;
      cam.left = (-U / 2) * sx;
      cam.right = (U / 2) * sx;
      cam.top = (U / 2) * sz;
      cam.bottom = (-U / 2) * sz;
      cam.updateProjectionMatrix();
      cam.position.set(cx, y + 0.02, cz);
      cam.up.set(0, 0, -1);
      cam.lookAt(cx, 0, cz);
      cam.updateMatrixWorld();
      r.render(s, cam);
      gl.readPixels(0, 0, U, U, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) o[(v + j) * W + u + i] += buf[((U - 1 - j) * U + i) * 4 + 3];
    }
  if (k % 16 === 15) console.log(peta, k + 1, 'arah', ((Date.now() - t0) / 1000).toFixed(0) + ' dtk');
}
const c = createCanvas(W, H),
  g = c.getContext('2d'),
  d = g.createImageData(W, H);
for (let k = 0; k < W * H; k++) {
  const buka = 1 - o[k] / N / 255,
    v = Math.min(255, Math.round(214 * Math.sqrt(buka + 0.05 * (1 - buka))));
  d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = v;
  d.data[k * 4 + 3] = 255;
}
g.putImageData(d, 0, 0);
const keluar = process.env.KELUAR || path.join(dir, peta + '.webp');
if (process.env.KOTAK && !process.env.KELUAR) fs.writeFileSync(path.join(dir, 'panggang.json'), JSON.stringify(J));
fs.writeFileSync(keluar, keluar.endsWith('.png') ? c.toBuffer('image/png') : c.toBuffer('image/webp', 88));
console.log(keluar, W, 'x', H);
process.exit(0);
