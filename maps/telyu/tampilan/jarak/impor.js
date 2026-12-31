// Pohon lama diganti pohon utuh dari tampilan/impostor.js, hanya Tinggi dan Ultra. impostor(I) dipanggil index.js saat pohonnya
// selesai dimuat; pasangImpor(daftar) dipakai lagi untuk daerah yang datang belakangan.
import { bagi, susunIndeks } from './rapat.js';

export function imporJarak(bekal) {
  const { T, milik, irit, hp, akar, batasnya, dorong } = bekal;
  // pohon bergumpal diganti pohon utuh (tampilan/impostor.js): dari jauh satu lembar per pohon, di dekat kamera daun satu per
  // satu. Bayangannya dari lembar yang sama.
  // Dari pohon lama tinggal serasah dan gulma di kakinya, sampai 40 m. Jenis, undian, dan ukuran pohon dititipkan di
  // baris keempat matriksnya (baris itu selalu 0 0 0 1)
  const siapImpor = e => {
    const { m } = e.L[0],
      g = m.geometry,
      B = g.attributes.lob;
    if (e.kaki) return null;
    const lain = bekal.imp.asal(m.name);
    if (lain >= 0) return siapLain(e, m, g, lain);
    if (!B || !e.daun) return null;
    let jn = -1;
    for (let i = 0; i < B.count && jn < 0; i++) {
      const w = B.getW(i);
      if (w < 0) jn = Math.floor((-w - 1) / 64);
    }
    if (jn < 0) return null;
    const [H, Rm] = bekal.imp.K[jn],
      R = Math.hypot(H / 2, Rm),
      { n, dari } = e,
      P = new Float32Array(n * 5),
      A4 = dari[0].slice(),
      jenis = new Uint8Array(n),
      M = new T.Matrix4(),
      v = new T.Vector3(),
      W = m.matrixWorld;
    for (let i = 0; i < n; i++) {
      const [j, u] = bekal.imp.pilih(dari[0][i * 16 + 12], dari[0][i * 16 + 14], jn);
      condong(A4, i * 16, u, 0.06);
      M.fromArray(A4, i * 16).premultiply(W);
      v.set(0, H / 2, 0)
        .applyMatrix4(M)
        .toArray(P, i * 5);
      P[i * 5 + 3] = R * M.getMaxScaleOnAxis();
      P[i * 5 + 4] = bekal.imp.jenis[j].n;
      /* harus sama dengan iF di shader, kalau tidak pohonnya hilang di antara dua wujud */ jenis[i] = j;
      A4[i * 16 + 3] = j;
      A4[i * 16 + 7] = u;
      A4[i * 16 + 11] = jn;
    }
    const I = g.index,
      A = g.attributes.aux,
      U = g.attributes.uv,
      ix = [];
    for (let i = 0; i < I.count; i += 3) {
      const a = I.getX(i);
      if (B.getW(a) === 1 && (A.getX(a) > 0.5 || U.getX(a) < -1)) ix.push(a, I.getX(i + 1), I.getX(i + 2));
    }
    const gk = bagi(T, g, susunIndeks(T, ix, B.count));
    for (const [nm, a] of e.sb)
      gk.setAttribute(nm, new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized));
    const kaki = new T.InstancedMesh(gk, m.material, n);
    for (const k of ['name', 'renderOrder', 'receiveShadow', 'onBeforeRender', 'onAfterRender']) kaki[k] = m[k];
    if (m.instanceColor) kaki.instanceColor = new T.InstancedBufferAttribute(dari[1].slice(), 3);
    kaki.frustumCulled = false;
    kaki.count = 0;
    kaki.visible = false;
    m.parent.add(kaki);
    kaki.updateMatrixWorld(true);
    milik.add(kaki);
    const isi = [kaki.instanceMatrix, kaki.instanceColor, ...e.sb.map(([nm]) => gk.attributes[nm])];
    for (const a of isi) a?.setUsage(T.DynamicDrawUsage);
    for (const t of e.L) {
      t.m.castShadow = false;
      t.m.count = 0;
      t.m.visible = false;
    }
    e.L = [{ mulai: 0, m: kaki, isi }];
    e.kaki = true;
    return { e, m, n, P, A4, jenis };
  };
  // ketapang, perdu, belukar, dan rumput tinggi: seluruh bentuk lamanya diganti. Tinggi dan lebarnya mengikuti bentuk lama, arahnya tetap
  // Tiap buah memilih salah satu bentuk jenisnya, lalu dicerminkan, dicondongkan, dan dibesarkecilkan menurut undian
  // letaknya, jadi dua tetangga tidak pernah sama
  const siapLain = (e, m, g, j0) => {
    const A = g.attributes.position,
      X = g.attributes.aux,
      rj = [],
      S = new Map(),
      perdu = /^perdu/.test(m.name);
    let H = 0;
    for (let i = 0; i < A.count; i++)
      if (!X || X.getX(i) > 0.5) {
        H = Math.max(H, A.getY(i));
        rj.push(Math.hypot(A.getX(i), A.getZ(i)));
      }
    rj.sort((a, b) => a - b);
    const Rj = rj[(rj.length * 0.96) | 0],
      { n, dari } = e,
      P = new Float32Array(n * 5),
      A4 = new Float32Array(n * 16),
      jenis = new Uint8Array(n),
      c = dari[1],
      rapi = /^(ketapang|menjari)/.test(m.name);
    const ukuran = j => {
      if (!S.has(j)) {
        const J = bekal.imp.jenis[j],
          h = H / J.H,
          w =
            Math.min(
              j === bekal.imp.no('ilalang') ? 0.95 : perdu ? 1.24 : 1.35,
              Math.max(perdu ? 1.08 : 0.75, Rj / J.Rm / h),
            ) * h;
        /* perdu plaza bulat telur di atas batang pendek, tidak dilebarkan sampai gepeng */ S.set(j, [w, h, w]);
      }
      return S.get(j);
    };
    for (let i = 0; i < n; i++) {
      const o = i * 16,
        a = Math.abs(Math.sin(dari[0][o + 12] * 12.99 + dari[0][o + 14] * 78.23) * 43758.5) % 1,
        semak = e.liar && a > 0.84,
        q = e.liar ? 0.8 : 1;
      /* rumpun liar di lapangan: seperenamnya belukar yang sedikit lebih tinggi daripada rumputnya, sisanya rumput rendah */ const s =
          ukuran(j0),
        j = (jenis[i] = bekal.imp.ragam(semak ? bekal.imp.no('belukar') : j0, a)),
        t = semak ? s : ukuran(j),
        b = [(a * 7.3) % 1, (a * 17.9) % 1];
      for (let k = 0; k < 16; k++)
        A4[o + k] =
          dari[0][o + k] *
          (k < 12
            ? q *
              t[k >> 2] *
              (perdu
                ? [0.76 + 0.5 * a, 0.74 + 0.48 * b[0], 0.76 + 0.5 * b[1]]
                : rapi
                  ? !irit && !hp && /^menjari/.test(m.name)
                    ? [0.78 + 0.46 * a, 0.74 + 0.5 * b[0], 0.78 + 0.46 * b[1]]
                    : [0.9 + 0.22 * a, 0.86 + 0.26 * b[0], 0.9 + 0.22 * b[1]]
                  : [0.82 + 0.38 * a, 0.84 + 0.34 * b[0], 0.82 + 0.38 * b[1]])[k >> 2]
            : 1);
      condong(A4, o, a, rapi ? 0.1 : perdu ? 0.2 : 0.13);
      titip(P, A4, i, j, c && perdu ? (c[i * 3] > c[i * 3 + 1] ? 0.62 + 0.38 * a : a * 0.7) : a, m.matrixWorld);
    }
    for (const t of e.L) {
      t.m.castShadow = false;
      t.m.count = 0;
      t.m.visible = false;
    }
    e.kaki = true;
    e.n = 0;
    return { e, m, n, P, A4, jenis };
  };
  // separuh tanaman dicerminkan, semuanya sedikit condong ke arah yang berbeda; pangkalnya tidak bergeser
  const condong = (A, o, u, k) => {
    if ((u * 31.7) % 1 > 0.5) for (let i = 0; i < 3; i++) A[o + i] *= -1;
    const l = Math.hypot(A[o + 4], A[o + 5], A[o + 6]) * k * ((u * 53.1) % 1),
      y = ((u * 211.3) % 1) * 6.2832;
    A[o + 4] += Math.cos(y) * l;
    A[o + 6] += Math.sin(y) * l;
  };
  const Mt = new T.Matrix4(),
    vt = new T.Vector3(),
    titip = (P, A4, i, j, u, W) => {
      const { H, Rm, n } = bekal.imp.jenis[j];
      Mt.fromArray(A4, i * 16).premultiply(W);
      vt.set(0, H / 2, 0)
        .applyMatrix4(Mt)
        .toArray(P, i * 5);
      P[i * 5 + 3] = Math.hypot(H / 2, Rm) * Mt.getMaxScaleOnAxis();
      P[i * 5 + 4] = n;
      A4[i * 16 + 3] = j;
      A4[i * 16 + 7] = u;
      A4[i * 16 + 11] = 4;
    };
  // tanaman satuan yang menempel di jaring 'lain' (benda/tanaman/): titiknya dibuang dari jaringnya, gantinya berdiri di tempat yang sama
  const siapSatuan = () => {
    const q = akar.getObjectByName('tanaman')?.userData.ganti;
    if (!q || q.sudah) return [];
    q.sudah = true;
    const buang = v => q.titik.some(([a, b]) => v >= a && v < b),
      induk = akar.getObjectByName('tanaman'),
      L = [];
    induk.traverse(m => {
      if (m.name !== 'lain' || !m.isMesh) return;
      const g = m.geometry,
        I = g.index,
        ix = [],
        habis = [0];
      for (let i = 0; i < I.count; i += 3) {
        if (!buang(I.getX(i))) ix.push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
        habis.push(ix.length);
      }
      const kini = g.drawRange.count;
      g.setIndex(susunIndeks(T, ix, g.attributes.position.count));
      g.setDrawRange(0, habis[Math.min(kini, I.count) / 3]);
      for (const b of batasnya.get(g) || []) b[1] = habis[b[1] / 3];
      L.push(m);
    });
    if (!L.length) return [];
    const n = q.daftar.length,
      P = new Float32Array(n * 5),
      A4 = new Float32Array(n * 16),
      jenis = new Uint8Array(n),
      M = new T.Matrix4(),
      Q = new T.Quaternion(),
      Y = new T.Vector3(0, 1, 0);
    q.daftar.forEach(([nama, x, y, z, sx, sy, yaw, u], i) => {
      const j = bekal.imp.no(nama);
      jenis[i] = j;
      M.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(Y, yaw), new T.Vector3(sx, sy, sx)).toArray(A4, i * 16);
      titip(P, A4, i, j, u, induk.matrixWorld);
    });
    return [{ e: {}, m: L[0], n, P, A4, jenis }];
  };
  // semua ukuran pohon dalam satu daerah digambar sekaligus, supaya gambarnya sedikit
  const pasangImpor = daftar => {
    const S = new Map(),
      satuan = siapSatuan();
    for (const q of satuan) S.set(q.m.parent, [q]);
    for (const e of daftar) {
      const q = (e.daun || e.liar) && siapImpor(e);
      if (q) (S.get(q.m.parent) || S.set(q.m.parent, []).get(q.m.parent)).push(q);
    }
    for (const L of S.values()) {
      const { m, e } = L[0],
        n = L.reduce((a, q) => a + q.n, 0);
      if (!n) continue; // jenis yang daftar letaknya kosong: tidak ada yang diganti
      const P = new Float32Array(n * 5),
        A4 = new Float32Array(n * 16),
        jenis = new Uint8Array(n);
      let o = 0;
      for (const q of L) {
        P.set(q.P, o * 5);
        A4.set(q.A4, o * 16);
        jenis.set(q.jenis, o);
        o += q.n;
      }
      const lembar = (bentuk, bahan, nama) => {
        const q = new T.InstancedMesh(bentuk, bahan, n);
        q.name = nama;
        q.instanceMatrix.array.set(A4);
        q.instanceMatrix.setUsage(T.DynamicDrawUsage);
        q.receiveShadow = true;
        q.frustumCulled = false;
        q.count = 0;
        q.visible = false;
        q.onBeforeRender = m.onBeforeRender;
        q.onAfterRender = m.onAfterRender;
        q.raycast = () => {};
        m.parent.add(q);
        q.updateMatrixWorld(true);
        milik.add(q);
        return { mulai: 0, m: q, isi: [q.instanceMatrix] };
      };
      const jauh = lembar(bekal.imp.lembar, bekal.imp.mat, 'impostor'),
        ada = [...new Set(jenis)],
        ke = new Uint8Array(32),
        dekat = ada.flatMap((j, i) => {
          ke[j] = i;
          const q = bekal.imp.dekat[j];
          return [lembar(q.penuh, q.mat, 'pohondekat'), lembar(q.sedang, q.mat, 'pohondekat')];
        }),
        sama = { n, pusat: P, dari: [A4], versi: 1, sb: [], pohon: e };
      jauh.m.castShadow = true;
      e.ganti = [
        { ...sama, L: [jauh], dariJauh: bekal.imp.MULAI },
        {
          ...sama,
          L: dekat,
          sampai: bekal.imp.MULAI + bekal.imp.LEBAR,
          jenis: jenis.map(j => ke[j]),
          penuh: Float32Array.from(jenis, j => bekal.imp.dekat[j].sampaiPenuh),
        },
      ];
      dorong.push(...e.ganti);
    }
  };
  const impostor = q => {
    if (irit || hp) return;
    bekal.imp = q;
    {
      const c = dorong.find(e => e.daun)?.L[0].m;
      akar.traverse(m => {
        if (m.isInstancedMesh && m.name === 'pohonjauh') {
          q.pohonJauh(m);
          m.onBeforeRender = c.onBeforeRender;
          m.onAfterRender = c.onAfterRender;
        }
      });
    }
    bekal.tukarSlot(bekal.slotMata);
    // daerah yang sedang dicicil mengurus pohonnya sendiri begitu selesai (cicil.js)
    const lama = dorong.filter(e => !bekal.dulu || bekal.dulu.has(e));
    pasangImpor(lama);
    for (const e of lama)
      if (e.daun || e.liar) {
        for (const s of [bekal.slotMata, bekal.slotSek]) s.E.delete(e);
      }
    bekal.slotAktif = null;
    bekal.resetSlot();
  };

  return { pasangImpor, impostor };
}
