// Membuang bagian mesh yang berada di dalam sebuah prisma tegak, sesudah cahaya panggang dan noda dipasang.
// Bentuk aslinya sengaja tidak diubah di berkas pembuatnya: data panggang mencocokkan mesh lewat titik-titiknya, jadi kalau
// dipotong lebih dulu bayangan satu gedung penuh ikut hilang. Titik baru di garis potong mewarisi semua atribut tetangganya.
//   lubangi(T, akar, [{ denah: [[x, z], ...] cembung, y0, y1, nama: /mesh yang boleh dipotong/ }])
const luas = p =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);
// bidang pembatas: a x + b y + c z + d > 0 = di luar
const bidang = ({ denah, y0, y1 }) => {
  const p = luas(denah) > 0 ? denah : [...denah].reverse(),
    o = p.map((a, i) => {
      const b = p[(i + 1) % p.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = (b[1] - a[1]) / l,
        v = -(b[0] - a[0]) / l;
      return [u, 0, v, -(u * a[0] + v * a[1])];
    });
  return [...o, [0, 1, 0, -y1], [0, -1, 0, y0]];
};

function potong(T, m, P) {
  const g = m.geometry,
    A = g.attributes,
    pos = A.position,
    nama = Object.keys(A).filter(k => !A[k].isInstancedBufferAttribute);
  if (nama.some(k => A[k].isInterleavedBufferAttribute)) return 0;
  const ix = g.index ? g.index.array : Uint32Array.from({ length: pos.count }, (_, i) => i),
    jadi = [],
    baru = [];
  let kena = 0; // baru = titik tambahan: [i, j, t] dari dua titik yang sudah ada
  const letak = [];
  const L = i => (i < pos.count ? [pos.getX(i), pos.getY(i), pos.getZ(i)] : letak[i - pos.count]),
    B = P.map(p => ({
      b: bidang(p),
      k: [
        Math.min(...p.denah.map(q => q[0])),
        Math.max(...p.denah.map(q => q[0])),
        p.y0,
        p.y1,
        Math.min(...p.denah.map(q => q[1])),
        Math.max(...p.denah.map(q => q[1])),
      ],
    }));
  for (let t = 0; t < ix.length; t += 3) {
    let sisa = [[ix[t], ix[t + 1], ix[t + 2]]];
    for (const { b, k } of B) {
      const lagi = [];
      for (const s of sisa) {
        const v = s.map(L);
        if (
          [0, 1, 2].some(
            e => Math.max(...v.map(q => q[e])) <= k[e * 2] || Math.min(...v.map(q => q[e])) >= k[e * 2 + 1],
          )
        ) {
          lagi.push(s);
          continue;
        }
        // sisi demi sisi: yang di luar disimpan, yang di dalam diteruskan ke sisi berikutnya
        let isi = s;
        const keluar = [];
        for (const q of b) {
          if (!isi.length) break;
          const d = isi.map(i => {
            const p = L(i);
            return q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3];
          });
          if (d.every(v => v <= 1e-5)) continue;
          if (d.every(v => v >= -1e-5)) {
            keluar.push(isi);
            isi = [];
            break;
          }
          const l = [],
            n = [];
          for (let i = 0; i < isi.length; i++) {
            const j = (i + 1) % isi.length,
              a = isi[i],
              c = isi[j];
            if (d[i] >= 0) l.push(a);
            if (d[i] <= 0) n.push(a);
            if (d[i] * d[j] < 0) {
              const t = d[i] / (d[i] - d[j]),
                x = L(a),
                y = L(c),
                no = pos.count + letak.length;
              letak.push(x.map((v, e) => v + (y[e] - v) * t));
              baru.push([a, c, t]);
              l.push(no);
              n.push(no);
            }
          }
          keluar.push(l);
          isi = n;
        }
        if (!isi.length) {
          lagi.push(s);
          continue;
        } // tidak ada bagian yang di dalam: segitiganya tetap utuh
        kena++;
        for (const q of keluar) for (let i = 1; i < q.length - 1; i++) lagi.push([q[0], q[i], q[i + 1]]);
      }
      sisa = lagi;
    }
    for (const s of sisa) jadi.push(...s);
  }
  if (!kena) return 0;
  const n = pos.count + baru.length;
  for (const k of nama) {
    const a = A[k],
      s = a.itemSize,
      d = new a.array.constructor(n * s);
    d.set(a.array.subarray(0, pos.count * s));
    baru.forEach(([i, j, t], e) => {
      for (let c = 0; c < s; c++) d[(pos.count + e) * s + c] = d[i * s + c] + (d[j * s + c] - d[i * s + c]) * t;
    });
    const q = new T.BufferAttribute(d, s, a.normalized);
    q.gpuType = a.gpuType;
    g.setAttribute(k, q);
  }
  g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(jadi) : new Uint16Array(jadi), 1));
  g.boundingBox = g.boundingSphere = null;
  return kena;
}
const dalam = (p, x, z) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
      c = !c;
  return c;
};
// akar = grup yang isinya di koordinat denah. Hasil: { nama mesh: banyak segitiga yang kena }
export function lubangi(T, akar, prisma) {
  const hasil = {},
    M = new T.Matrix4(),
    v = new T.Vector3();
  akar.traverse(m => {
    if (!m.isMesh) return;
    const P = prisma.filter(p => !p.nama || p.nama.test(m.name));
    if (!P.length) return;
    let n = 0;
    if (m.isInstancedMesh) {
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M);
        v.setFromMatrixPosition(M);
        if (P.some(p => dalam(p.denah, v.x, v.z))) {
          v.y -= 0.7;
          M.makeScale(0, 0, 0).setPosition(v);
          m.setMatrixAt(i, M);
          n++;
        }
      }
      if (n) {
        m.instanceMatrix.needsUpdate = true;
        m.boundingSphere = m.boundingBox = null;
      }
    } // benda berulang dibuang seutuhnya; titik sisanya ditaruh di bawah tanah supaya tidak terbaca sebagai benda di peta tabrakan
    else if (m.matrix.equals(M.identity())) n = potong(T, m, P);
    if (n) hasil[m.name] = (hasil[m.name] || 0) + n;
  });
  return hasil;
}
