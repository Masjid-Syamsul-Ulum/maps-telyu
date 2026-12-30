// Berkas bentuk yang padat: JSON kecil berisi daftar mesh, diikuti isi penyangganya, lalu semuanya dimampatkan (deflate).
// Ditulis oleh alat/ringan.mjs, dibaca di browser. Dipakai untuk bentuk ringan mobil dan siluet daerah yang jauh.
const JENIS = { Float32Array, Int16Array, Uint16Array, Int8Array, Uint8Array, Uint32Array };

// daftar: [{ nama, atribut: { position: { d: TypedArray, n: ukuran, normal: bool }, … }, indeks: TypedArray }]
export function tulis(daftar, lain = {}) {
  const isi = [];
  let o = 0;
  const taruh = d => {
    const b = new Uint8Array(d.buffer, d.byteOffset, d.byteLength),
      r = [d.constructor.name, o, d.length];
    isi.push(b, new Uint8Array((4 - (b.length % 4)) % 4));
    o += Math.ceil(b.length / 4) * 4;
    return r;
  };
  const mesh = daftar.map(m => ({
    nama: m.nama,
    a: Object.fromEntries(Object.entries(m.atribut).map(([k, v]) => [k, [...taruh(v.d), v.n, v.normal ? 1 : 0]])),
    i: taruh(m.indeks),
  }));
  let j = new TextEncoder().encode(JSON.stringify({ ...lain, mesh }));
  const isian = (4 - (j.length % 4)) % 4;
  j = new Uint8Array([...j, ...new Uint8Array(isian).fill(32)]);
  const B = new Uint8Array(4 + j.length + o);
  new DataView(B.buffer).setUint32(0, j.length, true);
  B.set(j, 4);
  let p = 4 + j.length;
  for (const b of isi) {
    B.set(b, p);
    p += b.length;
  }
  return B;
}
export const mekarkan = async r =>
  new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
export async function baca(T, alamat) {
  const r = await fetch(alamat);
  if (!r.ok) throw new Error('berkas bentuk tidak ditemukan: ' + alamat);
  const B = await mekarkan(r),
    n = new DataView(B.buffer).getUint32(0, true),
    H = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + n))),
    o = 4 + n,
    ambil = ([J, p, k]) => new JENIS[J](B.buffer, o + p, k);
  return {
    ...H,
    mesh: H.mesh.map(m => {
      const g = new T.BufferGeometry();
      for (const k in m.a) g.setAttribute(k, new T.BufferAttribute(ambil(m.a[k]), m.a[k][3], !!m.a[k][4]));
      g.setIndex(new T.BufferAttribute(ambil(m.i), 1));
      return { nama: m.nama, g };
    }),
  };
}
