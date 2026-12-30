// Mendaftarkan satu benda berulang (InstancedMesh) beserta tingkat bentuknya ke dorong; disusun tiap bingkai oleh ikut.js.
export function ulangJarak(bekal) {
  const { T, dorong, dariNama, milik } = bekal;
  // ---------- benda berulang: tiap buah masuk ke tingkat menurut jaraknya, yang di luar pandangan dilewati
  const ulang = (m, tingkat, { skala = false } = {}) => {
    const n = m.count,
      G = m.geometry,
      sb = Object.entries(G.attributes).filter(([, a]) => a.isInstancedBufferAttribute),
      asal = {
        m: m.instanceMatrix.array.slice(),
        c: m.instanceColor?.array.slice(),
        x: sb.map(([, a]) => a.array.slice()),
      },
      L = [{ mulai: 0, m }];
    G.computeBoundingSphere();
    const bs = G.boundingSphere,
      mx = new T.Matrix4(),
      v = new T.Vector3(),
      W = m.matrixWorld,
      pusat = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) {
      mx.fromArray(asal.m, i * 16).premultiply(W);
      v.copy(bs.center).applyMatrix4(mx);
      const e = asal.m;
      pusat.set(
        [
          v.x,
          v.y,
          v.z,
          bs.radius * mx.getMaxScaleOnAxis(),
          skala ? Math.max(1, Math.hypot(e[i * 16 + 4], e[i * 16 + 5], e[i * 16 + 6])) : 1,
        ],
        i * 5,
      );
    }
    for (const t of tingkat) {
      const g = t.g;
      for (const [nm, a] of sb)
        g.setAttribute(nm, new T.InstancedBufferAttribute(a.array.slice(), a.itemSize, a.normalized));
      const q = new T.InstancedMesh(g, m.material, n);
      if (asal.c) q.instanceColor = new T.InstancedBufferAttribute(asal.c.slice(), 3);
      q.name = m.name;
      q.castShadow = m.castShadow;
      q.receiveShadow = m.receiveShadow;
      q.renderOrder = m.renderOrder;
      q.onBeforeRender = m.onBeforeRender;
      q.onAfterRender = m.onAfterRender;
      q.count = 0;
      q.visible = false;
      m.parent.add(q);
      L.push({ mulai: t.mulai ?? 1e9, m: q });
      if (t.dekat) L.dekat = t.dekat;
    } // helai dekat selalu paling belakang: bayang.js memakai urutan yang di depan
    for (const t of L) {
      t.m.frustumCulled = false;
      t.isi = [t.m.instanceMatrix, t.m.instanceColor, ...sb.map(([nm]) => t.m.geometry.attributes[nm])];
      t.isi.forEach(a => a?.setUsage?.(T.DynamicDrawUsage));
    }
    dorong.push({ n, pusat, L, dari: [asal.m, asal.c, ...asal.x], versi: 1 });
    dariNama.set(m, dorong.at(-1));
    dorong.at(-1).sb = sb;
    for (const t of L) milik.add(t.m);
  };

  return { ulang };
}
