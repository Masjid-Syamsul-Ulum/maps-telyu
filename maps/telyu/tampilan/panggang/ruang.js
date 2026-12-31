// Cahaya ruang untuk Tinggi dan Ultra di laptop: berapa cahaya langit dan pantulan berwarna yang sampai ke tiap tempat di kampus.
// Dihitung alat/cahaya.mjs dari bentuk map yang sekarang dan dibaca menurut letak, bukan per mesh: gedung, pohon,
// tiang, dan rumput yang baru ditambahkan ikut mendapatnya.
//   ruang-0..7.webp   kisi 398 x 440 x 12: nisbah terhadap langit terbuka ke arah +x -x +z -z atas bawah, lalu merah dan biru pantulannya
//   tanah.webp        permukaan tanah, 3 titik per meter, berwarna
// Dipakai lewat ruangGlsl di tampilan/grafis/inti.js. Ringan dan HP tidak mengunduhnya.
// tinggi lapis k = dasar * (laju^(k + .5) - 1) meter
export const KISI = { x: 398, z: 440, y: 12, dasar: 4, laju: 1.3, kotak: [-680, -214, 796, 880] };
// Sebelum datanya datang isinya satu titik yang nisbahnya kira-kira satu, jadi boleh dipakai menggambar tanpa menunggu siap.
// cicil = membukanya sambil memberi jeda, untuk halaman yang sudah bergerak (game)
// tunda = janji yang ditunggu sebelum mulai mengunduh; sampai itu isinya tetap satu titik tadi
export function ruang(T, { cicil = false, tunda = null } = {}) {
  const { x: X, z: Z, y: Y } = KISI,
    diam = t => {
      t.clone = function () {
        return this;
      };
      return t;
    };
  const isi = diam(new T.Data3DTexture(new Uint8Array([180, 180, 180, 180, 180, 180, 128, 128]), 1, 1, 2));
  isi.format = T.RGBAFormat;
  isi.minFilter = isi.magFilter = T.LinearFilter;
  isi.unpackAlignment = 1;
  isi.needsUpdate = true;
  const titik = document.createElement('canvas');
  titik.width = titik.height = 1;
  titik.getContext('2d').fillStyle = 'rgb(224,224,224)';
  titik.getContext('2d').fillRect(0, 0, 1, 1);
  const tanah = diam(new T.Texture(titik));
  tanah.flipY = false;
  tanah.colorSpace = T.NoColorSpace;
  tanah.minFilter = T.LinearMipmapLinearFilter;
  tanah.anisotropy = 8;
  tanah.needsUpdate = true;
  const gambar = async f => {
    const r = await fetch(new URL('../../data/panggang/' + f, import.meta.url));
    if (!r.ok) throw new Error(f + ' ' + r.status);
    return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  };
  // tiap berkas satu bidang: 12 lapis disusun 4 x 3. Bidang 0-3 masuk separuh pertama tekstur, 4-7 separuh kedua
  const siap = (async () => {
    await tunda;
    const d = new Uint8Array(X * Z * Y * 8),
      bidang = async k => {
        const b = await gambar(`ruang-${k}.webp`),
          c = document.createElement('canvas');
        c.width = X * 4;
        c.height = Z * 3;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(b, 0, 0);
        b.close?.();
        for (let y = 0; y < Y; y++) {
          if (cicil) await new Promise(f => setTimeout(f, 8));
          const p = g.getImageData((y % 4) * X, (y >> 2) * Z, X, Z).data;
          let o = ((k >> 2) * Y + y) * X * Z * 4 + (k & 3);
          for (let i = 0; i < p.length; i += 4, o += 4) d[o] = p[i];
        }
      };
    const [t] = await Promise.all([gambar('tanah.webp'), ...Array.from({ length: 8 }, (_, k) => bidang(k))]);
    isi.dispose();
    isi.image = { data: d, width: X, height: Z, depth: Y * 2 };
    isi.needsUpdate = true;
    isi.onUpdate = () => {
      isi.image.data = null;
      isi.onUpdate = null;
    };
    tanah.dispose();
    tanah.image = t;
    tanah.needsUpdate = true;
    return true;
  })();
  const [x0, z0, lx, lz] = KISI.kotak,
    letak = new Float32Array([x0, z0, 1 / lx, 1 / lz]); // digeser menurut letak map di dunia (pakai.js)
  siap.catch(() => {
    letak.fill(0);
  }); // gagal diunduh: nisbahnya jadi satu di mana-mana
  return { isi, tanah, siap, letak };
}
