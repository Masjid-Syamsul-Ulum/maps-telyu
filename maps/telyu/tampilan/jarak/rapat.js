// Hitungan pada bentuk, tanpa bekal: acak (undian dari nomor), rapatkan (titik berdekatan disatukan), bagi (geometri
// kedua di penyangga yang sama), susunIndeks, sisi, dan MOBIL (jarak ganti mobil). Dipakai bagian lain di folder ini;
// rapatkan dan MOBIL juga diekspor lagi oleh tampilan/jarak/.

export const acak = i => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

// titik yang jatuh di sel yang sama (dan menghadap arah serupa) disatukan. Hitungannya diingat menurut larik
// letaknya, jadi mobil dan motor di daerah berikutnya tidak dihitung lagi
const INGAT = new WeakMap(),
  satukan = (g, sel) => {
    const P = g.attributes.position,
      N = g.attributes.normal,
      I = g.index,
      n = I ? I.count : P.count,
      letak = new Map(),
      titik = new Map(),
      ambil = [],
      pos = [],
      ix = [],
      sel1 = v => Math.round(v / sel) + 4096,
      R = new Int32Array(P.count).fill(-1),
      Q = new Int32Array(P.count);
    const satu = v => {
      if (R[v] >= 0) return;
      const x = P.getX(v),
        y = P.getY(v),
        z = P.getZ(v),
        k = (sel1(x) * 8192 + sel1(y)) * 8192 + sel1(z);
      let q = letak.get(k);
      if (!q) letak.set(k, (q = [x, y, z, letak.size]));
      const nx = N.getX(v),
        ny = N.getY(v),
        nz = N.getZ(v),
        a = Math.abs(nx),
        b = Math.abs(ny),
        c = Math.abs(nz),
        m = b >= a && b >= c ? (ny > 0 ? 0 : 1) : a >= c ? (nx > 0 ? 2 : 3) : nz > 0 ? 4 : 5,
        kk = q[3] * 6 + m;
      let r = titik.get(kk);
      if (r === undefined) {
        titik.set(kk, (r = ambil.length));
        ambil.push(v);
        pos.push(q[0], q[1], q[2]);
      }
      R[v] = r;
      Q[v] = q[3];
    };
    for (let i = 0; i < n; i += 3) {
      const a = I ? I.getX(i) : i,
        b = I ? I.getX(i + 1) : i + 1,
        c = I ? I.getX(i + 2) : i + 2;
      satu(a);
      satu(b);
      satu(c);
      if (Q[a] === Q[b] || Q[b] === Q[c] || Q[a] === Q[c]) continue;
      ix.push(R[a], R[b], R[c]);
    }
    return { ambil, pos, ix };
  };
export function rapatkan(T, g, sel) {
  const P = g.attributes.position,
    simpan = INGAT.get(P.array) || new Map(),
    { ambil, pos, ix } = simpan.get(sel) || satukan(g, sel);
  if (!simpan.has(sel)) {
    simpan.set(sel, { ambil, pos, ix });
    INGAT.set(P.array, simpan);
  }
  const o = new T.BufferGeometry();
  for (const [nm, a] of Object.entries(g.attributes)) {
    if (a.isInstancedBufferAttribute) {
      o.setAttribute(nm, a);
      continue;
    }
    const s = a.itemSize,
      J = a.array.constructor,
      d = new J(ambil.length * s);
    ambil.forEach((v, i) => {
      for (let k = 0; k < s; k++)
        d[i * s + k] = a.isInterleavedBufferAttribute
          ? a.data.array[v * a.data.stride + a.offset + k]
          : a.array[v * s + k];
    });
    o.setAttribute(nm, new T.BufferAttribute(d, s, a.normalized));
  }
  o.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  o.setIndex(ix);
  return o;
}

// geometri yang memakai penyangga yang sama, dengan urutan segitiga baru dan batas gambar sendiri
export const bagi = (T, g, ix, banyak = ix.count) => {
  const o = new T.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
  o.setIndex(ix);
  o.setDrawRange(0, banyak);
  return o;
};
export const susunIndeks = (T, L, n) => new T.BufferAttribute(n > 65535 ? new Uint32Array(L) : new Uint16Array(L), 1);
export const sisi = (P, a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));

export const MOBIL = [
  [26, 0.07],
  [75, 0.17],
]; // jarak ganti dan ukuran sel
