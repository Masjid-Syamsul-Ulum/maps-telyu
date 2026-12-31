// Mode irit: benda dan jaring yang bentuk atau bahannya sama digabung jadi satu gambar.
import { susunIndeks } from './rapat.js';

export function leburJarak(bekal) {
  const { T } = bekal;
  // jaring berskala (siluet) ditulis ulang dalam meter supaya bisa dipecah seperti yang lain
  const datarkan = m => {
    m.updateMatrix();
    const g = m.geometry,
      P = g.attributes.position,
      v = new T.Vector3(),
      a = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++)
      v.fromBufferAttribute(P, i)
        .applyMatrix4(m.matrix)
        .toArray(a, i * 3);
    g.setAttribute('position', new T.BufferAttribute(a, 3));
    g.boundingBox = g.boundingSphere = null;
    m.position.set(0, 0, 0);
    m.scale.setScalar(1);
    m.updateMatrix();
    m.updateMatrixWorld(true);
  };
  const gabung = [],
    kunciBentuk = m => {
      const g = m.geometry,
        u = g.attributes.uv,
        P = g.attributes.position,
        n = P.count - 1;
      return [m.name, m.material.uuid, n, u.getX(0), u.getY(0), u.getX(n), P.getY(n)].join();
    };
  // beberapa benda berulang yang bentuk dan bahannya sama jadi satu gambar. Kelompok asalnya diingat, karena siluet daerah bisa disembunyikan
  const jadiSatu = (L, induk, nama = L[0].name) => {
    const m = L[0],
      n = L.reduce((s, q) => s + q.count, 0),
      g = new T.BufferGeometry(),
      a4 = new T.Matrix4(),
      w = new T.Color(),
      balik = induk.matrixWorld.clone().invert(),
      asalnya = [],
      A = Object.entries(m.geometry.attributes),
      sb = A.filter(([, a]) => a.isInstancedBufferAttribute);
    g.setIndex(m.geometry.index);
    for (const [k, a] of A)
      g.setAttribute(
        k,
        a.isInstancedBufferAttribute
          ? new T.InstancedBufferAttribute(new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized)
          : a,
      );
    const q = new T.InstancedMesh(g, m.material, n),
      warna = L.some(s => s.instanceColor);
    let i = 0;
    for (const s of L) {
      s.updateWorldMatrix(true, false);
      for (let j = 0; j < s.count; j++, i++) {
        s.getMatrixAt(j, a4);
        q.setMatrixAt(i, a4.premultiply(s.matrixWorld).premultiply(balik));
        if (warna) {
          if (s.instanceColor) s.getColorAt(j, w);
          else w.setRGB(1, 1, 1);
          q.setColorAt(i, w);
        }
        for (const [k, a] of sb)
          for (let e = 0; e < a.itemSize; e++)
            g.attributes[k].array[i * a.itemSize + e] = s.geometry.attributes[k]?.array[j * a.itemSize + e] ?? 170;
        asalnya.push(s.parent);
      }
    }
    q.name = nama;
    for (const k of ['castShadow', 'receiveShadow', 'renderOrder', 'onBeforeRender', 'onAfterRender']) q[k] = m[k];
    induk.add(q);
    q.updateMatrixWorld();
    for (const s of L) s.removeFromParent();
    return [q, asalnya];
  };
  const lebur = semua => {
    const K = new Map();
    for (const m of semua)
      if (m.isInstancedMesh && m.geometry.attributes.aux) {
        const k = [m.geometry.uuid, m.material.uuid, m.parent.uuid].join();
        (K.get(k) || K.set(k, []).get(k)).push(m);
      }
    for (const L of K.values())
      if (L.length > 1) {
        const [q] = jadiSatu(L, L[0].parent);
        for (const m of L) semua.splice(semua.indexOf(m), 1);
        semua.push(q);
      }
  };
  // jaring diam yang sebahan dan sekelompok jadi satu gambar
  const leburDiam = semua => {
    const K = new Map(),
      satu = new T.Matrix4();
    for (const m of semua) {
      if (m.isInstancedMesh || Array.isArray(m.material) || m.name === 'tulisan' || m.children.length) continue;
      if (m.name === 'siluet') datarkan(m);
      m.updateMatrix();
      if (!m.matrix.equals(satu) || m.geometry.drawRange.count !== Infinity || m.geometry.drawRange.start) continue;
      const k = [
        m.parent.uuid,
        m.material.uuid,
        m.name,
        m.castShadow,
        m.receiveShadow,
        m.renderOrder,
        m.visible,
        m.frustumCulled,
        m.onBeforeRender === T.Object3D.prototype.onBeforeRender || m.uuid,
        ...Object.entries(m.geometry.attributes).map(
          ([nm, a]) => nm + a.itemSize + a.array?.constructor.name + a.normalized,
        ),
      ].join();
      (K.get(k) || K.set(k, []).get(k)).push(m);
    }
    for (const L of K.values()) {
      if (L.length < 2) continue;
      const g = new T.BufferGeometry(),
        A = L.map(m => m.geometry),
        ix = [];
      let v = 0;
      for (const o of A) {
        const n = o.attributes.position.count,
          I = o.index;
        for (let i = 0; i < (I ? I.count : n); i++) ix.push((I ? I.getX(i) : i) + v);
        v += n;
      }
      for (const [nm, a] of Object.entries(A[0].attributes)) {
        const d = new a.array.constructor(v * a.itemSize);
        let o = 0;
        for (const q of A) {
          d.set(q.attributes[nm].array, o);
          o += q.attributes[nm].array.length;
        }
        g.setAttribute(nm, new T.BufferAttribute(d, a.itemSize, a.normalized));
      }
      const tg = A.map(o => o.attributes.position.tegak); // tanah miring: tinggi bendanya sendiri, dibaca bayang.js
      if (tg.every(h => h !== undefined)) g.attributes.position.tegak = Math.max(...tg);
      g.setIndex(susunIndeks(T, ix, v));
      L[0].geometry = g;
      for (const m of L.slice(1)) {
        m.removeFromParent();
        semua.splice(semua.indexOf(m), 1);
      }
    }
  };

  return { lebur, leburDiam, gabung, kunciBentuk, jadiSatu };
}
