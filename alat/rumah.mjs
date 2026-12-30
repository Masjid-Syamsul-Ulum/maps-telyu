// Menjalankan modul map di Node: pemuat alamat 'three' dan pengganti kecil untuk benda-benda yang biasanya disediakan browser.
// Dipakai alat lain di folder ini. Butuh: npm i --no-save @napi-rs/canvas
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createCanvas, loadImage, Canvas, DOMMatrix, Path2D, ImageData } from '@napi-rs/canvas';

export const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
registerHooks({
  resolve(s, c, n) {
    const u =
      s === 'three' ? 'lib/three.module.min.js' : s.startsWith('three/addons/') ? 'lib/addons/' + s.slice(13) : null;
    if (u) return { url: pathToFileURL(path.join(AKAR, u)).href, format: 'module', shortCircuit: true };
    const r = n(s, c);
    return r.url.startsWith('file:') && !r.url.includes('node_modules') ? { ...r, format: 'module' } : r;
  },
});
class Gambar {
  constructor() {
    this.L = {};
  }
  addEventListener(t, f) {
    this.L[t] = f;
  }
  removeEventListener() {}
  set src(u) {
    loadImage(u.startsWith('file:') ? fileURLToPath(u) : u).then(
      i => {
        this.asli = i;
        this.width = i.width;
        this.height = i.height;
        this.L.load?.call(this);
      },
      e => this.L.error?.(e),
    );
  }
}
const G = globalThis,
  elemen = t => (t === 'canvas' ? createCanvas(1, 1) : new Gambar()),
  unduh = G.fetch;
Object.assign(G, {
  DOMMatrix,
  Path2D,
  ImageData,
  window: G,
  self: G,
  Image: Gambar,
  HTMLCanvasElement: Canvas,
  HTMLImageElement: Gambar,
  document: { createElement: elemen, createElementNS: (_, t) => elemen(t) },
});
G.ProgressEvent = class {
  constructor(t, o) {
    Object.assign(this, o);
  }
};
G.Request = class {
  constructor(u) {
    this.url = String(u);
  }
};
G.fetch = async (u, o) => {
  u = u.url || String(u);
  return u.startsWith('file:') ? new Response(fs.readFileSync(fileURLToPath(u))) : unduh(u, o);
};
G.createImageBitmap = async b => {
  const i = await loadImage(Buffer.from(await b.arrayBuffer())),
    c = createCanvas(i.width, i.height);
  c.getContext('2d').drawImage(i, 0, 0);
  return c;
};
