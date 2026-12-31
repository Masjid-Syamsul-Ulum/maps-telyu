// Tanah miring di gambar. Semua bentuk map dibangun di tanah datar, lalu sesudah selesai dinaikkan titik demi titik menurut lereng.js.
//
// Bidang lantai yang besar harus dipecah dulu, dan beberapa lapis tanah menempel di bidang yang sama (aspal, cat, noda). Karena itu permukaannya
// satu jaring segitiga bersama yang rapat di lengkungan dan renggang di tanah datar atau miring rata; setiap segitiga map dipotong tepat di garis jaring itu.
// Dua lapis yang dulu berimpit tetap berimpit, dan sambungan antar benda tidak renggang. Fisika memakai rumus halusnya; selisihnya paling besar TOL.
import * as T from 'three';
import { LERENG, KOTAK, tinggiLereng, landaiLereng } from '../perkakas/lereng.js';

const SUDUT = [0, 0, 1, 1, -1, 1, 1, -1, -1, -1];
const TOL = 0.018,
  TOL_HP = 0.045,
  NS = 4096,
  PETAK = NS / KOTAK.sisi; // jaring terhalus 1 m
export const LANTAI = new RegExp(
    '^(asphalt|road|lahan|lahandekat|lahanjauh|soil|lawn|rumput|dataran|kebun|herring|block|red|conc|walk|plaza|' +
      'green|paint|yellow|granit|curb|sekitar|cakrawala)$',
  ),
  KIRA = 0.05,
  KIRA_KANSTIN = 0.006;
export function buatJaring({ hp = false, L = LERENG } = {}) {
  if (!L.aktif) return null;
  const tol = hp ? TOL_HP : TOL,
    S = NS + 1,
    bit = new Uint32Array(((S * S) / 32 + 1) | 0),
    ada = (x, z) => {
      const k = z * S + x;
      return (bit[k >> 5] >>> (k & 31)) & 1;
    },
    H = new Map(),
    X = x => KOTAK.x + x / PETAK,
    Z = z => KOTAK.z + z / PETAK,
    h = (x, z) => {
      const k = z * S + x;
      let v = H.get(k);
      if (v === undefined) H.set(k, (v = L.tinggi(X(x), Z(z))));
      return v;
    },
    titik = (x, z) => L.tinggi(X(x), Z(z));
  // titik tengah sisi miring dipakai: puncak kedua segitiga di sampingnya juga harus ada, supaya jaringnya tidak bercelah
  const pakai = (x, z) => {
    if (x < 0 || z < 0 || x > NS || z > NS) return;
    const k = z * S + x;
    if ((!(x % NS) && !(z % NS)) || (bit[k >> 5] >>> (k & 31)) & 1) return;
    bit[k >> 5] |= 1 << (k & 31);
    const s = (x | z) & -(x | z);
    if (x & s && z & s) {
      if (((x - s) / (2 * s) + (z - s) / (2 * s)) & 1) {
        pakai(x - s, z - s);
        pakai(x + s, z + s);
      } else {
        pakai(x + s, z - s);
        pakai(x - s, z + s);
      }
    } else if (x & s) {
      pakai(x, z - s);
      pakai(x, z + s);
    } else {
      pakai(x - s, z);
      pakai(x + s, z);
    }
  };
  // perlu dipecah? Dinilai dari selisih rumus dengan jaringnya di beberapa titik. Dekat tapak datar titiknya lebih rapat supaya pinggirnya
  // yang sempit tidak terlewat
  const cukup = new Set(),
    dekatTapak = (x, z, r) => {
      for (let k = 0; k < 5; k++) {
        const Q = L.dekat(X(x + SUDUT[k * 2] * r), Z(z + SUDUT[k * 2 + 1] * r));
        if (Q)
          for (const q of Q)
            if (q.beda > tol / 2 && X(x) > q.x0 - r && X(x) < q.x1 + r && Z(z) > q.z0 - r && Z(z) < q.z1 + r)
              return true;
      }
      return false;
    };
  const perlu = (ax, az, bx, bz, cx, cz) => {
    const mx = (ax + bx) / 2,
      mz = (az + bz) / 2,
      dx = ax + bx - cx,
      dz = az + bz - cz,
      p = Math.hypot(ax - bx, az - bz),
      k = mz * S + mx;
    if (cukup.has(k)) return false;
    const diDalam = X(mx) > -1100 && X(mx) < 250 && Z(mz) > -260 && Z(mz) < 700;
    const t = diDalam ? tol : tol * 5,
      jarak = !diDalam ? 60 : dekatTapak(mx, mz, p / 2) ? 3 : 11;
    const A = h(ax, az),
      B = h(bx, bz),
      C = h(cx, cz),
      D = dx < 0 || dz < 0 || dx > NS || dz > NS ? null : h(dx, dz);
    let e = Math.abs(titik(mx, mz) - (A + B) / 2);
    for (let i = 0; i < 2 && e < t; i++) {
      const qx = i ? dx : cx,
        qz = i ? dz : cz,
        Q = i ? D : C;
      if (Q !== null)
        e = Math.max(
          e,
          Math.abs(titik((mx + qx) / 2, (mz + qz) / 2) - (A + B + 2 * Q) / 4),
          Math.abs(titik((ax + qx) / 2, (az + qz) / 2) - (A + Q) / 2),
          Math.abs(titik((bx + qx) / 2, (bz + qz) / 2) - (B + Q) / 2),
        );
    }
    if (e >= t) return true;
    // segitiga besar: diperiksa juga di titik-titik yang lebih rapat di dalam belah ketupatnya
    const n = Math.ceil(p / jarak);
    if (n > 2)
      for (let i = 1; i < n; i++)
        for (let j = 1; j < n; j++) {
          const u = i / n,
            v = j / n,
            atas = u + v > 1,
            Q = atas ? D : C;
          if (Q === null) continue;
          /* A dan B ujung sisi miring; C + u(A-C) + v(B-C), dicerminkan untuk separuh lainnya */ const a = atas
              ? 1 - v
              : u,
            b = atas ? 1 - u : v,
            c = 1 - a - b,
            x = a * ax + b * bx + c * (atas ? dx : cx),
            z = a * az + b * bz + c * (atas ? dz : cz);
          if (Math.abs(titik(x, z) - a * A - b * B - c * Q) > t) return true;
        }
    cukup.add(k);
    return false;
  };
  let lagi = true;
  const turun = (ax, az, bx, bz, cx, cz) => {
    if (Math.abs(ax - cx) + Math.abs(az - cz) <= 1) return;
    const mx = (ax + bx) / 2,
      mz = (az + bz) / 2;
    if (!ada(mx, mz)) {
      if (!perlu(ax, az, bx, bz, cx, cz)) return;
      pakai(mx, mz);
      lagi = true;
    }
    turun(cx, cz, ax, az, mx, mz);
    turun(bx, bz, cx, cz, mx, mz);
  };
  while (lagi) {
    lagi = false;
    turun(0, 0, NS, NS, NS, 0);
    turun(NS, NS, 0, 0, 0, NS);
  }
  // pohonnya: cabang yang ternyata satu bidang rata digabung lagi, jadi tanah datar dan lereng yang lurus tidak menambah segitiga
  // susun() mengembalikan nomor simpul; satu = seluruh isinya satu bidang
  const anak = [],
    kanan = [],
    garis = [],
    bidang = [],
    RATA = 2e-5;
  let satu = false;
  const susun = (ax, az, bx, bz, cx, cz) => {
    const n = anak.length,
      g = n * 3;
    anak.push(0);
    kanan.push(0);
    garis.push(0, 0, 0);
    const mx = (ax + bx) / 2,
      mz = (az + bz) / 2,
      A = h(ax, az),
      B = h(bx, bz),
      C = h(cx, cz),
      d = (ax - cx) * (bz - cz) - (bx - cx) * (az - cz),
      gx = ((A - C) * (bz - cz) - (B - C) * (az - cz)) / d,
      gz = ((B - C) * (ax - cx) - (A - C) * (bx - cx)) / d;
    bidang.push(gx, gz, C - gx * cx - gz * cz);
    if (Math.abs(ax - cx) + Math.abs(az - cz) <= 1 || !ada(mx, mz)) {
      satu = true;
      return n;
    }
    const p = susun(cx, cz, ax, az, mx, mz),
      u = satu,
      q = susun(bx, bz, cx, cz, mx, mz);
    if (u && satu && Math.abs(h(mx, mz) - (A + B) / 2) < RATA) {
      anak.length = kanan.length = n + 1;
      garis.length = bidang.length = g + 3;
      anak[n] = kanan[n] = 0;
      return n;
    }
    satu = false;
    let u1 = mz - cz,
      u2 = cx - mx;
    const l = Math.hypot(u1, u2);
    u1 /= l;
    u2 /= l;
    let o = -(u1 * cx + u2 * cz);
    if (u1 * ax + u2 * az + o < 0) {
      u1 = -u1;
      u2 = -u2;
      o = -o;
    }
    garis[g] = u1;
    garis[g + 1] = u2;
    garis[g + 2] = o;
    anak[n] = p;
    kanan[n] = q;
    return n;
  };
  const a1 = susun(0, 0, NS, NS, NS, 0),
    a2 = susun(NS, NS, 0, 0, 0, NS);
  H.clear();
  return {
    anak: Int32Array.from(anak),
    kanan: Int32Array.from(kanan),
    garis: Float64Array.from(garis),
    bidang: Float64Array.from(bidang),
    akar: [a1, a2],
  };
}

export function buatPengangkat({ hp = false } = {}) {
  const J = buatJaring({ hp });
  if (!J) return null;
  const { anak, kanan, garis, bidang, akar } = J,
    EPS = 2e-4,
    jepit = v => Math.min(NS, Math.max(0, v)),
    PX = x => (x - KOTAK.x) * PETAK,
    PZ = z => (z - KOTAK.z) * PETAK;
  // tinggi jaring di satu titik denah: sama persis dengan yang digambar
  const tinggi = (x, z) => {
    const u = jepit(PX(x)),
      v = jepit(PZ(z));
    let n = v <= u ? akar[0] : akar[1];
    while (anak[n]) n = garis[n * 3] * u + garis[n * 3 + 1] * v + garis[n * 3 + 2] >= 0 ? anak[n] : kanan[n];
    return bidang[n * 3] * u + bidang[n * 3 + 1] * v + bidang[n * 3 + 2];
  };
  // seluruh kotak ini di tanah nol: tidak ada yang perlu diubah
  const nol = (x0, z0, x1, z1) => {
    const a = jepit(PX(x0)),
      b = jepit(PZ(z0)),
      c = jepit(PX(x1)),
      d = jepit(PZ(z1)),
      lihat = (n, ax, az, bx, bz, cx, cz) => {
        if (
          Math.max(ax, bx, cx) < a ||
          Math.min(ax, bx, cx) > c ||
          Math.max(az, bz, cz) < b ||
          Math.min(az, bz, cz) > d
        )
          return true;
        const g = n * 3;
        if (!anak[n])
          return [
            [ax, az],
            [bx, bz],
            [cx, cz],
          ].every(([u, v]) => Math.abs(bidang[g] * u + bidang[g + 1] * v + bidang[g + 2]) < 1e-6);
        const mx = (ax + bx) / 2,
          mz = (az + bz) / 2;
        return lihat(anak[n], cx, cz, ax, az, mx, mz) && lihat(kanan[n], bx, bz, cx, cz, mx, mz);
      };
    return lihat(akar[0], 0, 0, NS, NS, NS, 0) && lihat(akar[1], NS, NS, 0, 0, 0, NS);
  };

  // bentuk baru yang sudah dipotong dan dinaikkan; null kalau semuanya di tanah nol. Generator: halaman memberi jeda di antaranya. Antara
  // dua yield kerjanya harus di bawah 1 ms di komputer (sekitar 3 ms di HP)
  function* angkat(g, kira = 0, dasar = 0.35) {
    const P = g.attributes.position,
      n = P.count,
      I = g.index,
      m = I ? I.count : n;
    if (!g.boundingBox) g.computeBoundingBox();
    const K = g.boundingBox;
    if (!n || nol(K.min.x, K.min.z, K.max.x, K.max.z)) return null;
    const nama = Object.keys(g.attributes),
      A = nama.map(k => {
        const a = g.attributes[k];
        if (!a.isInterleavedBufferAttribute) return { a, d: a.array, s: a.itemSize, o: 0, l: a.itemSize, baru: [] };
        return { a, d: a.data.array, s: a.data.stride, o: a.offset, l: a.itemSize, baru: [] };
      }),
      ip = nama.indexOf('position'),
      pos = A[ip];
    const kuantum = !(pos.d instanceof Float32Array);
    const U = new Float64Array(n),
      V = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      U[i] = jepit(PX(P.getX(i)));
      V[i] = jepit(PZ(P.getZ(i)));
      if (!((i + 1) & 8191)) yield;
    }
    const u2 = [],
      v2 = [],
      uD = i => (i < n ? U[i] : u2[i - n]),
      vD = i => (i < n ? V[i] : v2[i - n]),
      sisi = new Map(),
      y2 = [],
      x2 = [],
      z2 = [];
    const ambil = (q, i, k) => (i < n ? q.d[i * q.s + q.o + k] : q.baru[(i - n) * q.l + k]);
    const belah = (i, j, t) => {
      if (i > j) {
        const k = i;
        i = j;
        j = k;
        t = 1 - t;
      }
      const kunci = i * 67108864 + j;
      let k = sisi.get(kunci);
      if (k !== undefined) return k;
      k = n + u2.length;
      u2.push(uD(i) + (uD(j) - uD(i)) * t);
      v2.push(vD(i) + (vD(j) - vD(i)) * t);
      for (const q of A)
        for (let c = 0; c < q.l; c++) {
          const a = ambil(q, i, c);
          q.baru.push(a + (ambil(q, j, c) - a) * t);
        }
      sisi.set(kunci, k);
      return k;
    };
    const hasil = [],
      grup = [];
    let potong = false;
    const jalan = (n, F) => {
      while (anak[n]) {
        const a = garis[n * 3],
          b = garis[n * 3 + 1],
          c = garis[n * 3 + 2],
          D = [];
        let pos = false,
          neg = false;
        for (let i = 0; i < F.length; i++) {
          const d = a * uD(F[i]) + b * vD(F[i]) + c;
          D.push(d);
          if (d > EPS) pos = true;
          else if (d < -EPS) neg = true;
        }
        if (!neg) {
          n = anak[n];
          continue;
        }
        if (!pos) {
          n = kanan[n];
          continue;
        }
        const K = [],
          R = [];
        for (let i = 0; i < F.length; i++) {
          const j = (i + 1) % F.length,
            d = D[i],
            e = D[j];
          if (d >= -EPS) K.push(F[i]);
          if (d <= EPS) R.push(F[i]);
          if ((d > EPS && e < -EPS) || (d < -EPS && e > EPS)) {
            const k = belah(F[i], F[j], d / (d - e));
            K.push(k);
            R.push(k);
          }
        }
        potong = true;
        jalan(anak[n], K);
        n = kanan[n];
        F = R;
      }
      for (let i = 2; i < F.length; i++) hasil.push(F[0], F[i - 1], F[i]);
    };
    // benda yang bukan lantai boleh meleset sedikit (kira meter): segitiga yang sudah cukup lurus tidak dipotong, cukup titiknya yang naik.
    // Lantai dan lempeng tipis di atasnya selalu dipotong tepat, karena lapisannya berimpit
    const L = kira ? new Float64Array(n).fill(NaN) : null,
      tj = (u, v) => tinggi(KOTAK.x + u / PETAK, KOTAK.z + v / PETAK),
      tv = i => {
        const h = L[i];
        return h === h ? h : (L[i] = tj(U[i], V[i]));
      },
      sisiLurus = (i, j) => {
        const d = Math.hypot(U[i] - U[j], V[i] - V[j]);
        if (d < 1.2) return true;
        const k = Math.min(24, Math.ceil(d / 4) + 1);
        for (let q = 1; q < k; q++) {
          const t = q / k;
          if (Math.abs(tj(U[i] + (U[j] - U[i]) * t, V[i] + (V[j] - V[i]) * t) - tv(i) - (tv(j) - tv(i)) * t) > kira)
            return false;
        }
        return true;
      },
      lurus = F => sisiLurus(F[0], F[1]) && sisiLurus(F[1], F[2]) && sisiLurus(F[2], F[0]);
    const bagian = g.groups.length ? g.groups : [{ start: 0, count: m, materialIndex: 0 }];
    let ke = 0;
    for (const q of bagian) {
      const awal = hasil.length,
        akhir = Math.min(m, q.start + q.count);
      for (let i = q.start; i + 2 < akhir; i += 3) {
        const F = I ? [I.getX(i), I.getX(i + 1), I.getX(i + 2)] : [i, i + 1, i + 2],
          a = V[F[0]] - U[F[0]],
          b = V[F[1]] - U[F[1]],
          c = V[F[2]] - U[F[2]];
        if (kira && (kira === KIRA_KANSTIN || Math.max(P.getY(F[0]), P.getY(F[1]), P.getY(F[2])) > dasar) && lurus(F))
          hasil.push(F[0], F[1], F[2]);
        else if (a <= EPS && b <= EPS && c <= EPS) jalan(akar[0], F);
        else if (a >= -EPS && b >= -EPS && c >= -EPS) jalan(akar[1], F);
        else {
          const D = [a, b, c],
            K = [],
            R = [];
          for (let k = 0; k < 3; k++) {
            const j = (k + 1) % 3,
              d = D[k],
              e = D[j];
            if (d >= -EPS) K.push(F[k]);
            if (d <= EPS) R.push(F[k]);
            if ((d > EPS && e < -EPS) || (d < -EPS && e > EPS)) {
              const t = belah(F[k], F[j], d / (d - e));
              K.push(t);
              R.push(t);
            }
          }
          potong = true;
          jalan(akar[1], K);
          jalan(akar[0], R);
        }
        if (!(++ke & 127)) yield;
      }
      grup.push([awal, hasil.length - awal, q.materialIndex]);
    }
    yield;
    const w = n + u2.length,
      o = new T.BufferGeometry();
    for (const [i, q] of A.entries()) {
      const { a } = q;
      yield;
      if (i === ip) {
        const d = new Float32Array(w * 3);
        for (let v = 0; v < w; v++) {
          if (v < n) {
            d[v * 3] = P.getX(v);
            d[v * 3 + 1] = P.getY(v);
            d[v * 3 + 2] = P.getZ(v);
          } else
            for (let c = 0; c < 3; c++) {
              const r = q.baru[(v - n) * q.l + c];
              d[v * 3 + c] = kuantum && a.normalized ? T.MathUtils.denormalize(r, q.d) : r;
            }
          d[v * 3 + 1] += tinggi(d[v * 3], d[v * 3 + 2]);
          if (!((v + 1) & 1023)) yield;
        }
        o.setAttribute('position', new T.BufferAttribute(d, 3));
        continue;
      }
      const bulat = !(q.d instanceof Float32Array),
        d = new q.d.constructor(w * q.l);
      if (q.s === q.l && !q.o) d.set(q.d.subarray(0, n * q.l));
      else
        for (let v = 0; v < n; v++) {
          for (let c = 0; c < q.l; c++) d[v * q.l + c] = q.d[v * q.s + q.o + c];
          if (!((v + 1) & 8191)) yield;
        }
      for (let v = 0; v < q.baru.length; v++) d[n * q.l + v] = bulat ? Math.round(q.baru[v]) : q.baru[v];
      const b = new T.BufferAttribute(d, q.l, a.normalized);
      b.gpuType = a.gpuType;
      o.setAttribute(nama[i], b);
    }
    yield;
    if (potong) {
      o.setIndex(new T.BufferAttribute(w > 65535 ? Uint32Array.from(hasil) : Uint16Array.from(hasil), 1));
      if (g.groups.length) for (const q of grup) o.addGroup(...q);
    } else {
      if (I) o.setIndex(I);
      for (const q of g.groups) o.addGroup(q.start, q.count, q.materialIndex);
    }
    o.attributes.position.tegak = K.max.y - K.min.y;
    o.name = g.name;
    o.userData = g.userData;
    yield;
    o.computeBoundingBox();
    yield;
    o.computeBoundingSphere();
    return o;
  }

  const mx = new T.Matrix4(),
    balik = new T.Matrix4(),
    miring = new T.Matrix4(),
    v = new T.Vector3(),
    sudah = new WeakMap(),
    selesai = new WeakSet();
  // satu mesh yang sudah berada di dalam akar (koordinat denah = koordinat akar)
  function* mesh(m, dunia) {
    if (selesai.has(m)) return;
    selesai.add(m);
    m.updateWorldMatrix(true, false);
    mx.copy(dunia).multiply(m.matrixWorld);
    const polos = mx.elements.every((e, i) => Math.abs(e - (i % 5 ? 0 : 1)) < 1e-9);
    if (m.isInstancedMesh) {
      // benda berulang: tiap benda dinaikkan di titik alasnya dan dicondongkan mengikuti tanahnya, tetapi tetap tegak ke atas
      if (!polos) balik.copy(mx).invert();
      let ubah = false;
      const M = new T.Matrix4();
      for (let i = 0; i < m.count; i++) {
        M.fromArray(m.instanceMatrix.array, i * 16);
        if (!polos) M.premultiply(mx);
        const x = M.elements[12],
          z = M.elements[14],
          h = tinggi(x, z),
          [a, b] = landaiLereng(x, z, 1.2);
        if (!h && !a && !b) continue;
        ubah = true;
        miring.set(1, 0, 0, 0, a, 1, b, h - a * x - b * z, 0, 0, 1, 0, 0, 0, 0, 1);
        M.premultiply(miring);
        if (!polos) M.premultiply(balik);
        M.toArray(m.instanceMatrix.array, i * 16);
        if (!(i & 63)) yield;
      }
      if (ubah) {
        m.instanceMatrix.needsUpdate = true;
        m.boundingBox = null;
        m.computeBoundingSphere();
      }
      return;
    }
    if (!m.geometry?.attributes.position) return;
    if (polos && m.name !== 'air') {
      const lama = m.geometry;
      let g = sudah.get(lama);
      if (g === undefined)
        sudah.set(
          lama,
          (g = yield* angkat(lama, LANTAI.test(m.name) ? 0 : m.name === 'kanstin' ? KIRA_KANSTIN : KIRA)),
        );
      if (g) m.geometry = g;
      return;
    }
    // papan tulisan dan muka air: bergeser utuh, tidak ikut miring
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    m.geometry.boundingBox.getCenter(v).applyMatrix4(mx);
    const h = m.name === 'air' ? airnya(m, mx) : tinggi(v.x, v.z);
    if (h) {
      m.position.y += h;
      m.updateMatrix();
      m.updateMatrixWorld(true);
    }
  }
  // muka air setinggi tanah terendah di bawahnya, supaya tidak menyembul di pinggir kolam
  const airnya = (m, M) => {
    const P = m.geometry.attributes.position;
    let h = 1e9;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      h = Math.min(h, tinggi(v.x, v.z));
    }
    return h < 1e9 ? h : 0;
  };
  function* semua(o, akar) {
    akar.updateWorldMatrix(true, false);
    const dunia = new T.Matrix4().copy(akar.matrixWorld).invert(),
      L = [];
    o.traverse(m => {
      if (m.isMesh) L.push(m);
    });
    for (const m of L) {
      yield* mesh(m, dunia);
      yield;
    }
  }
  // siluet kejauhan: letak titiknya dimampatkan memakai skala dan geser mesh; diluruskan dulu ke meter
  // HP: tanahnya juga boleh meleset sampai kira meter, jadi segitiganya jauh lebih sedikit; gantinya siluet diangkat setinggi itu,
  // supaya jalannya tidak tenggelam di bidang tanah jauh di bawahnya. Dari 150 m lebih tidak kelihatan
  function* siluet(q) {
    const P = q.geometry.attributes.position,
      kira = 0.15,
      d = new Float32Array(P.count * 3);
    q.updateMatrix();
    for (let i = 0; i < P.count; i++)
      v.fromBufferAttribute(P, i)
        .applyMatrix4(q.matrix)
        .toArray(d, i * 3);
    if (hp) for (let i = 1; i < d.length; i += 3) d[i] += kira;
    const g = new T.BufferGeometry();
    for (const [k, a] of Object.entries(q.geometry.attributes))
      g.setAttribute(k, k === 'position' ? new T.BufferAttribute(d, 3) : a);
    if (q.geometry.index) g.setIndex(q.geometry.index);
    for (const u of q.geometry.groups) g.addGroup(u.start, u.count, u.materialIndex);
    q.geometry = g;
    q.position.set(0, 0, 0);
    q.scale.setScalar(1);
    q.updateMatrix();
    const h = yield* angkat(g, kira, hp ? -1e9 : undefined);
    if (h) q.geometry = h;
    else {
      g.computeBoundingBox();
      g.computeBoundingSphere();
    }
    selesai.add(q);
  }
  const habis = G => {
    let r;
    do r = G.next();
    while (!r.done);
    return r.value;
  };
  return { J, tinggi, nol, angkat, semua, siluet, mesh, habis };
}

// untuk shader yang butuh tinggi di atas tanah (noda kaki tembok, bayangan panggang): gambar kecil berisi tinggi lereng tiap 4 m, dibaca di vertex shader
const KG = { x: -1200, z: -412, s: 4, w: 384, h: 288 };
let peta = null;
export const petaLereng = () => {
  if (!LERENG.aktif) return null;
  if (peta?.L === LERENG) return peta.t;
  const d = new Uint16Array(KG.w * KG.h);
  for (let j = 0; j < KG.h; j++)
    for (let i = 0; i < KG.w; i++)
      d[j * KG.w + i] = T.DataUtils.toHalfFloat(tinggiLereng(KG.x + i * KG.s, KG.z + j * KG.s));
  const t = new T.DataTexture(d, KG.w, KG.h, T.RedFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  t.clone = () => t; // satu gambar untuk semua bahan
  peta = { L: LERENG, t };
  return t;
};
export const kerutLereng = s => {
  const t = petaLereng();
  if (!t) return false;
  s.uniforms.tLereng = { value: t };
  return true;
};
export const GLSL_LERENG = () =>
  LERENG.aktif
    ? `
#ifndef GF_LERENG
#define GF_LERENG
uniform sampler2D tLereng;
float lereng( vec2 d ) { return texture2D( tLereng, ( d + vec2( ${letakLereng([0, 0]).geser} ) ) * vec2( ${letakLereng([0, 0]).skala} ) ).r; }
#endif
`
    : '';
// untuk shader yang letaknya dihitung dari sudut kotak lain: (letak - sudut + geser) * skala = letak di gambar tinggi
export const letakLereng = ([x, z]) => ({
  geser: `${(x - KG.x + KG.s / 2).toFixed(1)}, ${(z - KG.z + KG.s / 2).toFixed(1)}`,
  skala: `${(1 / (KG.w * KG.s)).toFixed(9)}, ${(1 / (KG.h * KG.s)).toFixed(9)}`,
});
