// WebGL di Node untuk alat yang perlu menggambar. Butuh paket gl dan layar (misalnya lewat xvfb-run).
import { createRequire } from 'node:module';
import { createCanvas } from '@napi-rs/canvas';
const kanvas = im => {
  const c = createCanvas(im.width, im.height);
  c.getContext('2d').drawImage(im.asli, 0, 0);
  return c;
}; // gambar yang dimuat lewat rumah.mjs
export function buatGL(w, h) {
  const gl = createRequire(import.meta.url)('gl')(
    w,
    h,
    { createWebGL2Context: true, antialias: false, alpha: true, preserveDrawingBuffer: true },
    { contextType: 'webgl2' },
  );
  if (!gl) throw Error('WebGL tidak bisa dibuka; jalankan lewat xvfb-run');
  // paket gl belum menerima kanvas sebagai sumber tekstur, jadi pikselnya disalin dulu
  {
    let flip = false;
    const ps = gl.pixelStorei.bind(gl),
      t2 = gl.texImage2D.bind(gl),
      s2 = gl.texSubImage2D.bind(gl);
    gl.pixelStorei = (k, v) => {
      if (k === 0x9240) flip = !!v;
      else if (k !== 0x9241 && k !== 0x9243) ps(k, v);
    };
    const px = (im, f) => {
      const w = im.width,
        h = im.height,
        c = im.asli ? kanvas(im) : im,
        d = c.getContext ? c.getContext('2d').getImageData(0, 0, w, h).data : c.data,
        n = { [gl.RGBA]: 4, [gl.RGB]: 3, 0x8227: 2, 0x1903: 1 }[f],
        o = new Uint8Array(w * h * n);
      for (let y = 0; y < h; y++) {
        const q = (flip ? h - 1 - y : y) * w;
        for (let x = 0; x < w; x++) for (let k = 0; k < n; k++) o[(y * w + x) * n + k] = d[(q + x) * 4 + k];
      }
      return [w, h, o];
    };
    gl.texImage2D = (...a) =>
      a.length === 6 ? t2(a[0], a[1], a[2], ...px(a[5], a[3]).slice(0, 2), 0, a[3], a[4], px(a[5], a[3])[2]) : t2(...a);
    gl.texSubImage2D = (...a) => {
      if (a.length !== 7) return s2(...a);
      const [w, h, o] = px(a[6], a[4]);
      return s2(a[0], a[1], a[2], a[3], w, h, a[4], a[5], o);
    };
    gl.getContextAttributes ||= () => ({});
  }
  return gl;
}
