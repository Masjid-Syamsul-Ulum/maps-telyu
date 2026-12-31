// Foto bahan (CC0, Poly Haven) untuk tanah dan dinding: satu susunan tekstur dipakai bersama supaya cukup satu unit tekstur.
// Lapisan 0 = derau hitungan (dari benda/tanah/). Tiap foto memakai dua lapisan:
//   n      rgb = warna dibagi rata-ratanya, akar(nisbah/4); a = tinggi
//   n + 1  rg = kemiringan (x 1,2), b = kasar, a = naungan celah
// Ukuran 512 dimuat bersama map; di komputer ukuran 1024 menyusul sesudah gambar pertama. Berkasnya dibuat alat/bahan/bahan.py.
export const NAMA = ['batako', 'blok', 'jerami', 'rumput', 'aspal', 'beton', 'hijau', 'plester', 'seng', 'genteng'];
export const L = Object.fromEntries(NAMA.map((n, i) => [n, 1 + i * 2]));
// foto tanah tambahan, satu lapisan tiap foto (warna saja), hanya untuk ukuran penuh: Tinggi dan Ultra di komputer
// (alat/bahan/tanah.py). Sebelum termuat isinya kelabu rata
export const TAMBAH = ['petak', 'gulma', 'helai', 'kersik', 'aspaludara', 'cor', 'nodabeton', 'layu'];
export const LT = Object.fromEntries(TAMBAH.map((n, i) => [n, (1 + NAMA.length * 2 + i).toFixed(1)]));
export const kredit = [
  ['Herringbone Pavement 03', 'Rob Tuytel', 'herringbone_pavement_03'],
  ['Interlocking Concrete Pavers', 'Amal Kumar', 'interlocking_concrete_pavers'],
  ['Forest Ground 03', 'Rob Tuytel', 'forrest_ground_03'],
  ['Grass Ground', 'Charlotte Baglioni', 'grass_ground'],
  ['Asphalt Pit Lane', 'Dimitrios Savva', 'asphalt_pit_lane'],
  ['Brushed Concrete 2', 'Dario Barresi, Dimitrios Savva', 'brushed_concrete_2'],
  ['Painted Concrete', 'Dario Barresi, Dimitrios Savva', 'painted_concrete'],
  ['Painted Plaster Wall', 'Amal Kumar', 'painted_plaster_wall'],
  ['Corrugated Iron 02', 'Jenelle van Heerden, Sergej Majboroda', 'corrugated_iron_02'],
  ['Clay Roof Tiles 03', 'Amal Kumar', 'clay_roof_tiles_03'],
  ['Grass Path 2', 'Rob Tuytel', 'grass_path_2'],
  ['Aerial Asphalt 01', 'Rob Tuytel', 'aerial_asphalt_01'],
  ['Dirty Concrete', 'Rob Tuytel', 'dirty_concrete'],
  ['Damaged Concrete Floor', 'Rob Tuytel', 'damaged_concrete_floor'],
  ['Withered Grass', 'Charlotte Baglioni', 'withered_grass'],
].map(([judul, oleh, id]) => ({ judul, oleh, alamat: 'https://polyhaven.com/a/' + id }));

// potongan GLSL: nb = warna nisbah (rata-rata 1), lr = kemiringan
export const GLSL = `vec3 nb(vec4 t){return 4.*t.rgb*t.rgb;}vec4 ft(float l,vec2 p,vec2 a,vec2 b){return textureGrad(tS,vec3(p,l),a,b);}`;

const susunan = (T, n, aniso, derau, lebih) => {
  const dasar = NAMA.length * 2 + 1,
    lapis = dasar + (lebih ? TAMBAH.length : 0),
    m = n * n * 4,
    d = new Uint8Array(m * lapis);
  d.set(derau);
  for (let k = 1; k < lapis; k++)
    new Uint32Array(d.buffer, m * k, n * n).fill(k >= dasar ? 0xff808080 : k % 2 ? 0x99808080 : 0xffdd8080);
  const t = new T.DataArrayTexture(d, n, n, lapis);
  t.format = T.RGBAFormat;
  t.type = T.UnsignedByteType;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
};
const piksel = async (alamat, signal = null) => {
  const r = await fetch(alamat, { signal });
  if (!r.ok) throw new Error(alamat + ' ' + r.status);
  const b = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }),
    c = document.createElement('canvas');
  c.width = b.width;
  c.height = b.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(b, 0, 0);
  b.close?.();
  return g.getImageData(0, 0, c.width, c.height).data;
};
async function isi(t, map, signal = null) {
  const n = t.image.width,
    m = n * n,
    d = t.image.data,
    h = n / 2,
    satu = async (nama, k) => {
      const [w, r] = await Promise.all([
        piksel(new URL(`../data/bahan/${map}/${nama}.webp`, import.meta.url), signal),
        piksel(new URL(`../data/bahan/${map}/${nama}-r.webp`, import.meta.url), signal),
      ]);
      const A = m * 4 * (1 + k * 2),
        B = A + m * 4;
      for (let i = 0, p = 0; i < m; i++, p += 4) {
        d[A + p] = w[p];
        d[A + p + 1] = w[p + 1];
        d[A + p + 2] = w[p + 2];
        d[A + p + 3] = r[p];
        const q = 3 * m + (((i / n) | 0) >> 1) * n + ((i % n) >> 1);
        d[B + p] = r[(m + i) * 4];
        d[B + p + 1] = r[(2 * m + i) * 4];
        d[B + p + 2] = r[q * 4];
        d[B + p + 3] = r[(q + h) * 4];
      }
    };
  if (n <= 512) await Promise.all(NAMA.map(satu));
  else for (let k = 0; k < NAMA.length; k += 2) await Promise.all([k, k + 1].map(i => satu(NAMA[i], i))); // dua per dua: gambar mentahnya besar
  if (n > 512)
    for (let k = 0; k < TAMBAH.length; k++) {
      const w = await piksel(new URL(`../data/bahan/${map}/${TAMBAH[k]}.webp`, import.meta.url), signal);
      d.set(w, m * 4 * (NAMA.length * 2 + 1 + k));
    }
  t.needsUpdate = true;
}
// derau: lapisan 0 berukuran max x max. Hasil: { tS: seragam bersama, siap: janji ukuran 512 selesai, susulkan() }
export function bahan(T, { aniso = 8, max = 1024, derau }) {
  const n = Math.min(512, max),
    kecil = max > n ? perkecil(derau, max) : derau,
    tS = { value: susunan(T, n, aniso, kecil, max > n) },
    bisa = typeof createImageBitmap === 'function' && typeof fetch === 'function';
  const siap = bisa
    ? isi(tS.value, '512').catch(e => console.warn('foto bahan gagal dimuat:', e.message))
    : Promise.resolve();
  let janji = null;
  const penuh = async signal => {
    try {
      await siap;
      const t = susunan(T, max, tS.value.anisotropy, derau, true);
      await isi(t, '1k', signal);
      const lama = tS.value;
      tS.value = t;
      lama.dispose();
    } catch (e) {
      if (signal?.aborted)
        janji = null; // dihentikan, boleh dicoba lagi
      else console.warn('foto bahan ukuran penuh gagal dimuat:', e.message);
    }
  };
  const susulkan = signal => (janji ||= max > n && bisa ? penuh(signal) : siap);
  // ketajaman foto di bidang miring diganti tanpa mengunggah ulang gambarnya
  const miring = (r, n) => {
    const t = tS.value,
      w = r.properties.get(t).__webglTexture,
      e = r.extensions.get('EXT_texture_filter_anisotropic'),
      g = r.getContext();
    if (t.anisotropy === n) return;
    t.anisotropy = n;
    if (!w || !e) return;
    r.state.bindTexture(g.TEXTURE_2D_ARRAY, w);
    g.texParameterf(g.TEXTURE_2D_ARRAY, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(n, r.capabilities.getMaxAnisotropy()));
  };
  return { tS, siap, susulkan, miring };
}
const perkecil = (d, n) => {
  const h = n / 2,
    o = new Uint8Array(h * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < h; x++)
      for (let c = 0; c < 4; c++) {
        const p = (y * 2 * n + x * 2) * 4 + c;
        o[(y * h + x) * 4 + c] = (d[p] + d[p + 4] + d[p + n * 4] + d[p + n * 4 + 4]) / 4;
      }
  return o;
};
