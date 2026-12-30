// Pekerja (Web Worker) untuk plaza.js: mengunduh dan membuka plaza.plz, lalu mengurutkan percikannya dari yang terjauh.
//   terima { buka: alamat, M, geser }        M = matriks 3 x 3 (baris) dari koordinat berkas ke dunia, sudah dikali skala
//   kirim  { maju }, { n, lebar, data }      data = 2 titik gambar RGBA32UI per percikan
//   terima { arah: [x, y, z], mata, wadah }  kirim { urutan, banyak }
let P = null,
  n = 0,
  kunci,
  hitung;

// float ke setengah presisi, dua angka dalam satu uint32 (dibaca unpackHalf2x16)
const f32 = new Float32Array(1),
  u32 = new Uint32Array(f32.buffer);
const separuh = v => {
  f32[0] = v;
  const x = u32[0],
    s = (x >>> 16) & 0x8000,
    e = ((x >>> 23) & 255) - 112,
    m = x & 0x7fffff;
  return e >= 31 ? s | 0x7bff : e > 0 ? s | (e << 10) | (m >>> 13) : e < -10 ? s : s | ((m | 0x800000) >>> (14 - e));
};
const dua = (a, b) => (separuh(a) | (separuh(b) << 16)) >>> 0;

async function unduh(alamat) {
  const r = await fetch(alamat);
  if (!r.ok) throw new Error('rekaman tidak ditemukan (' + r.status + ')');
  const penuh = +r.headers.get('content-length') || 10266434;
  let ada = 0,
    lalu = -1;
  const lapor = new TransformStream({
    transform(b, k) {
      ada += b.length;
      const p = Math.min(99, Math.round((ada / penuh) * 100));
      if (p >= lalu + 4) postMessage({ maju: (lalu = p) });
      k.enqueue(b);
    },
  });
  return new Uint8Array(
    await new Response(r.body.pipeThrough(lapor).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  );
}

// PLZ2: jumlah, kotak batas, lalu larik per sifat: letak (selisih zigzag 16 bit), ukuran, putaran, warna, kepekatan
function uraikan(b, M, geser) {
  const V = new DataView(b.buffer);
  if (String.fromCharCode(...b.subarray(0, 4)) !== 'PLZ2') throw new Error('isi rekaman tidak dikenal');
  n = V.getUint32(4, true);
  const lo = [0, 1, 2].map(a => V.getFloat32(8 + a * 4, true)),
    hi = [0, 1, 2].map(a => V.getFloat32(20 + a * 4, true));
  let p = 32;
  const X = [0, 1, 2].map(a => {
    const o = new Float32Array(n),
      k = (hi[a] - lo[a]) / 65535;
    let j = 0;
    for (let i = 0; i < n; i++) {
      const z = b[p + i] | (b[p + n + i] << 8);
      j = (j + ((z >> 1) ^ -(z & 1))) & 65535;
      o[i] = j * k + lo[a];
    }
    p += 2 * n;
    return o;
  });
  const uk = p,
    besar = uk + 3 * n,
    tiga = besar + ((n + 3) >> 2),
    warna = tiga + 3 * n,
    pekat = warna + 3 * n;
  if (pekat + n !== b.length) throw new Error('rekaman terpotong');
  const lebar = 2048,
    tinggi = Math.ceil(n / 1024),
    D = new Uint32Array(lebar * tinggi * 4),
    F = new Float32Array(D.buffer),
    S = Float32Array.from({ length: 256 }, (_, v) => Math.exp((v / 255) * 9 - 7) ** 2),
    q = [0, 0, 0, 0],
    A = new Float64Array(9);
  P = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    const x = X[0][i],
      y = X[1][i],
      z = X[2][i],
      o = i * 8;
    for (let a = 0; a < 3; a++) F[o + a] = P[3 * i + a] = M[a * 3] * x + M[a * 3 + 1] * y + M[a * 3 + 2] * z + geser[a];
    D[o + 3] = (b[warna + i] | (b[warna + n + i] << 8) | (b[warna + 2 * n + i] << 16) | (b[pekat + i] << 24)) >>> 0;
    const m = (b[besar + (i >> 2)] >> ((i & 3) * 2)) & 3;
    let j = 0,
      c = 0;
    for (let k = 0; k < 4; k++)
      if (k !== m) {
        const v = (b[tiga + j++ * n + i] / 127.5 - 1) * Math.SQRT1_2;
        q[k] = v;
        c += v * v;
      }
    q[m] = Math.sqrt(Math.max(0, 1 - c));
    const [w, e, f, g] = q,
      R = [
        1 - 2 * (f * f + g * g),
        2 * (e * f - w * g),
        2 * (e * g + w * f),
        2 * (e * f + w * g),
        1 - 2 * (e * e + g * g),
        2 * (f * g - w * e),
        2 * (e * g - w * f),
        2 * (f * g + w * e),
        1 - 2 * (e * e + f * f),
      ];
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 3; k++) A[r * 3 + k] = M[r * 3] * R[k] + M[r * 3 + 1] * R[3 + k] + M[r * 3 + 2] * R[6 + k];
    const s0 = S[b[uk + i]],
      s1 = S[b[uk + n + i]],
      s2 = S[b[uk + 2 * n + i]],
      K = (r, k) =>
        4 * (A[r * 3] * A[k * 3] * s0 + A[r * 3 + 1] * A[k * 3 + 1] * s1 + A[r * 3 + 2] * A[k * 3 + 2] * s2); // kovarians x 4
    D[o + 4] = dua(K(0, 0), K(0, 1));
    D[o + 5] = dua(K(0, 2), K(1, 1));
    D[o + 6] = dua(K(1, 2), K(2, 2));
  }
  kunci = new Uint16Array(n);
  hitung = new Uint32Array(65537);
  return { n, lebar, tinggi, data: D };
}

// urutan hitung 16 bit menurut jarak ke depan kamera; yang di belakang kamera tidak ikut
function urutkan([ax, ay, az], [mx, my, mz], wadah) {
  const urutan = wadah || new Uint32Array(n),
    g = ax * mx + ay * my + az * mz;
  let jauh = 1;
  for (let i = 0, j = 0; i < n; i++, j += 3) {
    const d = P[j] * ax + P[j + 1] * ay + P[j + 2] * az - g;
    if (d > jauh) jauh = d;
  }
  const k = 65534 / jauh;
  hitung.fill(0);
  let banyak = 0;
  for (let i = 0, j = 0; i < n; i++, j += 3) {
    const d = P[j] * ax + P[j + 1] * ay + P[j + 2] * az - g;
    if (d < 0.1) {
      kunci[i] = 65535;
      continue;
    }
    hitung[(kunci[i] = 65534 - ((d * k) | 0))]++;
    banyak++;
  }
  for (let i = 0, t = 0; i < 65535; i++) {
    const c = hitung[i];
    hitung[i] = t;
    t += c;
  }
  for (let i = 0; i < n; i++) if (kunci[i] !== 65535) urutan[hitung[kunci[i]]++] = i;
  return { urutan, banyak };
}

onmessage = async ({ data: d }) => {
  try {
    if (d.buka) {
      const h = uraikan(await unduh(d.buka), d.M, d.geser);
      postMessage(h, [h.data.buffer]);
      return;
    }
    const h = urutkan(d.arah, d.mata, d.wadah);
    postMessage(h, [h.urutan.buffer]);
  } catch (e) {
    postMessage({ galat: e.message });
  }
};
