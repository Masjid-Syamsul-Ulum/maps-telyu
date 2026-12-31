// Jaring besar dipecah per petak supaya yang di luar pandangan dilewati, dan segitiga kecilnya dibuang dari jauh.
import { sisi, susunIndeks, bagi } from './rapat.js';

export function petakJarak(bekal) {
  const { T, irit, potong, batasnya } = bekal;
  // buang segitiga kecil dari jauh: segitiga diurutkan dari yang terbesar
  const urutBesar = (g, pilih) => {
    const P = g.attributes.position,
      I = g.index,
      n = pilih ? pilih.length : I.count / 3,
      S = new Float64Array(n),
      U = new Uint32Array(n),
      L = new (P.count > 65535 ? Uint32Array : Uint16Array)(n * 3),
      mulai = k => (pilih ? pilih[k] : k * 3);
    for (let k = 0; k < n; k++) {
      const i = mulai(k),
        a = I.getX(i),
        b = I.getX(i + 1),
        c = I.getX(i + 2);
      U[k] = k;
      S[k] = Math.max(sisi(P, a, b), sisi(P, b, c), sisi(P, a, c));
    }
    U.sort((a, b) => S[b] - S[a] || a - b);
    for (let k = 0; k < n; k++) {
      const i = mulai(U[k]);
      for (let e = 0; e < 3; e++) L[k * 3 + e] = I.getX(i + e);
    }
    return {
      ix: new T.BufferAttribute(L, 1),
      banyak: u => {
        let k = 0;
        while (k < n && S[U[k]] >= u) k++;
        return k * 3;
      },
    };
  };

  // segitiga yang panjangnya sekurangnya a dan tebalnya sekurangnya b
  const tebal = (g, a, b, pilih) => {
    const P = g.attributes.position,
      I = g.index,
      o = [];
    for (const i of pilih || Array.from({ length: I.count / 3 }, (_, k) => k * 3)) {
      const [x, y, z] = [0, 1, 2].map(k => I.getX(i + k)),
        e = [sisi(P, x, y), sisi(P, y, z), sisi(P, x, z)],
        L = Math.max(...e),
        s = (e[0] + e[1] + e[2]) / 2;
      if (L >= a && (2 * Math.sqrt(Math.max(0, s * (s - e[0]) * (s - e[1]) * (s - e[2])))) / L >= b) o.push(x, y, z);
    }
    return susunIndeks(T, o, P.count);
  };

  // seperti urutBesar, tetapi menurut panjang dan tebal sekaligus: buang = [[jarak, panjang, tebal], ...], makin jauh makin sedikit
  function* lapisan(g, pilih, buang) {
    const P = g.attributes.position,
      I = g.index,
      n = pilih.length,
      B = Array.from({ length: buang.length + 1 }, () => []);
    for (let q = 0; q < n; q++) {
      const i = pilih[q],
        x = I.getX(i),
        y = I.getX(i + 1),
        z = I.getX(i + 2),
        e0 = sisi(P, x, y),
        e1 = sisi(P, y, z),
        e2 = sisi(P, x, z),
        L = Math.max(e0, e1, e2),
        s = (e0 + e1 + e2) / 2,
        t = (2 * Math.sqrt(Math.max(0, s * (s - e0) * (s - e1) * (s - e2)))) / (L || 1);
      let k = 0;
      // tiang dan pagar yang kurus panjang tetap ada
      while (k < buang.length && L >= buang[k][1] && (t >= buang[k][2] || (L > 1 && L > 5 * buang[k][1]))) k++;
      B[k].push(x, y, z);
      if (!((q + 1) & 1023)) yield;
    }
    const L = new (P.count > 65535 ? Uint32Array : Uint16Array)(n * 3),
      sampai = [];
    let o = 0;
    // yang paling lama bertahan di depan, urutan asalnya tetap
    for (let k = buang.length; k >= 0; k--) {
      L.set(B[k], o);
      o += B[k].length;
      sampai[k] = o;
    }
    return { ix: new T.BufferAttribute(L, 1), banyak: (_, i) => sampai[i + 1] };
  }

  // ---------- jaring besar dipecah per petak. Tiap yield = boleh beri napas; bentuknya baru dipasang sesudah potongannya jadi
  function* pecah(m, sel, buang = []) {
    const g = m.geometry,
      P = g.attributes.position;
    if (!g.index)
      g.setIndex(
        susunIndeks(
          T,
          Array.from({ length: P.count }, (_, i) => i),
          P.count,
        ),
      );
    const I = g.index,
      K = new Map(),
      r = m.renderOrder;
    for (let i = 0; i < I.count; i += 3) {
      if (!((i / 3 + 1) & 2047)) yield;
      const a = I.getX(i),
        b = I.getX(i + 1),
        c = I.getX(i + 2),
        x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3,
        z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3,
        d = Math.max(Math.abs(x), Math.abs(z)),
        s = d > 300 && !irit ? sel * 8 : sel,
        k = s + ':' + Math.floor(x / s) + ',' + Math.floor(z / s);
      (K.get(k) || K.set(k, []).get(k)).push(i);
    }
    const setara = irit && buang.some(b => b.length > 2),
      petak = irit
        ? irit.petak *
          ({ siluet: 1.7, sekitar: 1.7, kanstin: 0.55, kecildekat: 0.55, keciljauh: 0.8, tikar: 0.8 }[m.name] || 1)
        : 0,
      tinggi = irit && I.count / 3 > petak * 0.6 && !/^(siluet|sekitar)$/.test(m.name) ? 21 : 1e9;
    const menara = [];
    if (irit) {
      // petak yang isinya sedikit disatukan lagi dengan tetangganya, supaya tidak jadi banyak gambar kecil
      if (tinggi < 1e9)
        for (const [k, isi] of [...K]) {
          yield;
          const atas = isi.filter(
            i => Math.min(P.getY(I.getX(i)), P.getY(I.getX(i + 1)), P.getY(I.getX(i + 2))) >= tinggi,
          );
          if (atas.length > 60) {
            const A = new Set(atas);
            K.set(
              k,
              isi.filter(i => !A.has(i)),
            );
            menara.push(atas);
          }
        } // yang tinggi di atas mata hampir selalu di luar layar
      const L = [...K]
        .filter(([, isi]) => isi.length)
        .map(([k, isi]) => {
          const [s, p] = k.split(':'),
            [a, b] = p.split(',').map(Number);
          return { isi, s: +s, a, b };
        });
      K.clear();
      const satu = (L, s) => {
        const n = L.reduce((q, e) => q + e.isi.length, 0);
        if (n > petak && L.length > 1 && s > sel) {
          const B = [[], [], [], []];
          for (const e of L)
            B[
              (Math.floor(((e.a + 0.5) * e.s) / (s / 2)) & 1) + 2 * (Math.floor(((e.b + 0.5) * e.s) / (s / 2)) & 1)
            ].push(e);
          for (const b of B) if (b.length) satu(b, s / 2);
        } else
          K.set(
            K.size,
            L.flatMap(e => e.isi),
          );
      };
      const akarPetak = new Map();
      for (const e of L) {
        const s = sel * 8,
          k = Math.floor(((e.a + 0.5) * e.s) / s + 0.5) + ',' + Math.floor(((e.b + 0.5) * e.s) / s + 0.5);
        (akarPetak.get(k) || akarPetak.set(k, []).get(k)).push(e);
      }
      if (I.count / 3 <= petak * 0.6) satu(L, sel);
      else for (const b of akarPetak.values()) satu(b, sel * 8);
      for (const isi of menara) K.set(K.size, isi);
      // yang masih kecil ikut potongan terdekat: satu gambar lebih mahal daripada beberapa ratus segitiga
      const tengah = isi => {
          let x = 0,
            z = 0;
          for (const i of isi) {
            x += P.getX(I.getX(i));
            z += P.getZ(I.getX(i));
          }
          return [x / isi.length, z / isi.length];
        },
        G = [...K.values()].sort((a, b) => b.length - a.length),
        besar = G.filter((q, i) => !i || q.length >= petak * 0.12),
        C = besar.map(tengah);
      for (const q of G.slice(besar.length)) {
        const [x, z] = tengah(q);
        let u = 0;
        C.forEach((c, i) => {
          if (Math.hypot(c[0] - x, c[1] - z) < Math.hypot(C[u][0] - x, C[u][1] - z)) u = i;
        });
        for (const i of q) besar[u].push(i);
      }
      K.clear();
      besar.forEach((q, i) => K.set(i, q));
    }
    const v = new T.Vector3();
    for (const L of K.values()) {
      yield;
      const { ix, banyak } = setara ? yield* lapisan(g, L, buang) : urutBesar(g, L),
        o = bagi(T, g, ix),
        kotak = new T.Box3();
      yield;
      for (let i = 0; i < ix.count; i++) kotak.expandByPoint(v.fromBufferAttribute(P, ix.getX(i)));
      o.boundingBox = kotak;
      o.boundingSphere = kotak.getBoundingSphere(new T.Sphere());
      const q = new T.Mesh(o, m.material);
      q.name = m.name;
      q.castShadow = m.castShadow;
      q.receiveShadow = m.receiveShadow;
      q.renderOrder = r;
      q.userData = m.userData;
      q.onBeforeRender = m.onBeforeRender;
      q.onAfterRender = m.onAfterRender;
      m.parent.add(q);
      if (buang.length) {
        potong.push({
          g: o,
          pusat: o.boundingSphere.center.clone().applyMatrix4(m.parent.matrixWorld),
          r: o.boundingSphere.radius,
          batas: [[0, ix.count], ...buang.map((b, i) => [b[0], banyak(b[1], i)])],
          m: q,
        });
        batasnya.set(o, potong.at(-1).batas);
      }
    }
    m.removeFromParent();
  }

  return { tebal, urutBesar, pecah };
}
