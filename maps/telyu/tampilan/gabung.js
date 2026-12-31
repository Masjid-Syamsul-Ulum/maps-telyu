// Potongan jaring yang bahannya sama digambar sekali jalan. tampilan/jarak/ memecah gedung dan jalan per petak supaya yang di luar pandangan dilewati, tapi
// tiap petak lalu jadi satu benda yang harus disiapkan sendiri-sendiri (bahan, matriks, penyangga) tiap bingkai. Di sini penyiapannya cuma sekali.
//   const G = gabung(T, { scene, akar });   const lepas = G.pasang(grup);   lepas() sebelum grupnya dibuang
//   G.berulang();                           sekali, sesudah semua siluet daerah terpasang: rumah dan pohon di kejauhan
// Gambarnya sama persis: petaknya tetap disaring, dan jumlah segitiga tiap petak tetap menurut tampilan/jarak/ (drawRange aslinya yang dibaca).
// Petak aslinya tetap di tempatnya untuk peta bayangan, hanya dipindah ke LAPIS yang tidak dilihat kamera.
const LAPIS = 31,
  SEDIKIT = 2;
export function gabung(T, { scene, akar }) {
  const semua = new Set(),
    Fr = new T.Frustum(),
    M = new T.Matrix4(),
    mata = new T.Vector3(),
    nomor = new WeakMap(),
    biasa = T.Object3D.prototype;
  let no = 0;
  const id = o => nomor.get(o) ?? (nomor.set(o, ++no), no);
  // petak yang kelihatan, dari yang terdekat supaya yang tertutup tidak dihitung warnanya
  function saring(G) {
    const { petak: P, urut } = G,
      B = Fr.planes;
    let n = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        b = p.m.geometry.drawRange.count;
      if (!b || !p.m.visible || !p.m.layers.mask) continue;
      /* lapis 0 = tertutup gedung (tampilan/jarak/) */ let luar = false;
      for (let j = 0; j < 6; j++) {
        const q = B[j].normal;
        if (q.x * p.x + q.y * p.y + q.z * p.z + B[j].constant < -p.r) {
          luar = true;
          break;
        }
      }
      if (luar) continue;
      p.d = (p.x - mata.x) ** 2 + (p.y - mata.y) ** 2 + (p.z - mata.z) ** 2 - p.r * p.r;
      let k = n++;
      while (k && urut[k - 1].d > p.d) {
        urut[k] = urut[k - 1];
        k--;
      }
      urut[k] = p;
    }
    G.n = n;
    G.q.visible = n > 0;
    if (n) G.q.geometry.setDrawRange(urut[0].awal, Math.min(urut[0].isi, urut[0].m.geometry.drawRange.count));
  }
  // rumah dan pohon di kejauhan: kelompok yang bentuknya sama ditumpuk ke satu penyangga. Isinya disalin lagi hanya
  // kalau kelompok yang kelihatan berganti
  const kelompok = [],
    leluhur = o => {
      for (; o; o = o.parent) if (!o.visible) return false;
      return true;
    };
  function saringUlang(G) {
    let tanda = '';
    for (const p of G.isi) {
      let ya = leluhur(p.m);
      if (ya && !G.ringan)
        for (const q of Fr.planes)
          if (q.distanceToPoint(p.bola.center) < -p.bola.radius * 1.1) {
            ya = false;
            break;
          }
      p.ya = ya;
      tanda += ya ? 1 : 0;
    }
    if (tanda === G.tanda) {
      G.q.visible = G.q.count > 0;
      return;
    }
    let n = 0,
      lebih = !G.tanda;
    for (let i = 0; i < G.isi.length && !lebih; i++)
      if (G.isi[i].ya) {
        n += G.isi[i].m.count;
        lebih = G.tanda[i] !== '1' || !G.isi[i].ada;
      }
    if (!lebih && n && G.isi.every(p => !p.ada || leluhur(p.m)) && G.q.count <= n * 1.5 + 40) {
      G.q.visible = true;
      return;
    }
    /* yang terpasang sudah mencakup semuanya: tidak disalin lagi tiap kali kamera spion dan mata bergantian */ G.tanda =
      tanda;
    n = 0;
    for (const p of G.isi) p.ada = p.ya;
    for (const p of G.isi)
      if (p.ya) {
        G.tujuan.forEach((a, k) => a.array.set(p.sumber[k].array.subarray(0, p.m.count * a.itemSize), n * a.itemSize));
        n += p.m.count;
      }
    G.q.count = n;
    G.q.visible = n > 0;
    if (n)
      for (const a of G.tujuan) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, n * a.itemSize);
        a.needsUpdate = true;
      }
  }
  function berulang() {
    const K = new Map(),
      sama = (a, b) => {
        const A = Object.keys(a.attributes),
          B = b.attributes;
        if (
          A.length !== Object.keys(B).length ||
          !a.index !== !b.index ||
          (a.index && !rata(a.index.array, b.index.array))
        )
          return false;
        return A.every(
          n =>
            B[n] &&
            (a.attributes[n].isInstancedBufferAttribute
              ? B[n].isInstancedBufferAttribute
              : rata(a.attributes[n].array, B[n].array)),
        );
      },
      rata = (a, b) => a === b || (a.length === b.length && a.every((v, i) => v === b[i]));
    akar.updateMatrixWorld(true);
    const M0 = akar.matrixWorld.clone().invert();
    akar.traverse(m => {
      if (
        !m.isInstancedMesh ||
        m.castShadow ||
        !m.frustumCulled ||
        !/^(pohonjauh|semakjauh|kotadekat|kotajauh)$/.test(m.name) ||
        !M.multiplyMatrices(M0, m.matrixWorld).elements.every((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) < 1e-6)
      )
        return;
      const k = id(m.material) + ',' + !!m.instanceColor + m.renderOrder + m.receiveShadow;
      const L = K.get(k) || K.set(k, []).get(k);
      (L.find(g => sama(g[0].geometry, m.geometry)) || L[L.push([]) - 1]).push(m);
    });
    for (const L of [...K.values()].flat()) {
      if (L.length < 2) continue;
      const a = L[0],
        g = new T.BufferGeometry(),
        n = L.reduce((s, m) => s + m.count, 0),
        nama = Object.keys(a.geometry.attributes).filter(k => a.geometry.attributes[k].isInstancedBufferAttribute),
        baru = s => {
          const t = new T.InstancedBufferAttribute(new s.array.constructor(n * s.itemSize), s.itemSize, s.normalized);
          t.setUsage(T.DynamicDrawUsage);
          return t;
        };
      for (const k in a.geometry.attributes)
        g.setAttribute(k, nama.includes(k) ? baru(a.geometry.attributes[k]) : a.geometry.attributes[k]);
      g.setIndex(a.geometry.index);
      const q = new T.InstancedMesh(g, a.material, n),
        sumber = m => [
          m.instanceMatrix,
          ...(m.instanceColor ? [m.instanceColor] : []),
          ...nama.map(k => m.geometry.attributes[k]),
        ];
      q.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (a.instanceColor) q.instanceColor = baru(a.instanceColor);
      q.name = a.name;
      q.renderOrder = a.renderOrder;
      q.receiveShadow = a.receiveShadow;
      q.castShadow = false;
      q.frustumCulled = false;
      q.raycast = () => {};
      q.matrixAutoUpdate = false;
      akar.add(q);
      q.updateMatrixWorld(true);
      kelompok.push({
        q,
        tujuan: sumber(q),
        tanda: null,
        ringan: (g.index ? g.index.count : g.attributes.position.count) < 100,
        isi: L.map(m => {
          m.boundingSphere || m.computeBoundingSphere();
          m.layers.set(LAPIS);
          return { m, sumber: sumber(m), ya: false, bola: m.boundingSphere.clone().applyMatrix4(m.matrixWorld) };
        }),
      });
    }
  }
  const lama = scene.onBeforeRender;
  scene.onBeforeRender = function (r, s, k, rt) {
    lama.call(this, r, s, k, rt);
    if (!(k.layers.mask & 1)) return;
    /* pemanasan (panas.js) tidak melihat petak */ Fr.setFromProjectionMatrix(
      M.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse),
    );
    mata.setFromMatrixPosition(k.matrixWorld);
    for (const G of semua) saring(G);
    for (const G of kelompok) saringUlang(G);
  };
  // petak pertama digambar Three.js, sisanya menyusul dengan keadaan yang sama
  const sisanya = G => r => {
    const g = r.getContext(),
      { urut, n, lebar } = G,
      jenis = lebar === 4 ? g.UNSIGNED_INT : g.UNSIGNED_SHORT;
    for (let i = 1; i < n; i++) {
      const p = urut[i],
        b = Math.min(p.isi, p.m.geometry.drawRange.count);
      g.drawElements(g.TRIANGLES, b, jenis, p.awal * lebar);
      r.info.update(b, g.TRIANGLES, 1);
    }
  };
  // pasang() sekaligus; cicil() = langkah-langkahnya, selagi grupnya masih tersembunyi
  const pasang = grup => {
    const G = cicil(grup);
    let q;
    do q = G.next();
    while (!q.done);
    return q.value;
  };
  function* cicil(grup) {
    grup.updateMatrixWorld(true);
    const K = new Map(),
      jadi = [];
    grup.traverse(o => {
      o.matrixAutoUpdate = false;
      const g = o.geometry,
        b = o.material; // benda map diam: matriksnya cukup dihitung sekali
      if (
        !o.isMesh ||
        o.isInstancedMesh ||
        o.isSkinnedMesh ||
        !o.frustumCulled ||
        !g.index ||
        Array.isArray(b) ||
        b.transparent ||
        o.children.length ||
        o.onBeforeRender !== biasa.onBeforeRender ||
        o.onAfterRender !== biasa.onAfterRender ||
        g.drawRange.start ||
        Object.keys(g.morphAttributes).length
      )
        return;
      const k = [
        id(b),
        o.renderOrder,
        +o.receiveShadow,
        id(o.parent),
        id(g.index.array.constructor),
        ...Object.entries(g.attributes).map(([n, a]) => n + id(a)),
        ...o.matrix.elements,
      ].join();
      (K.get(k) || K.set(k, []).get(k)).push(o);
    });
    for (const L of K.values()) {
      if (L.length < SEDIKIT) continue;
      yield;
      const a = L[0],
        J = a.geometry.index.array.constructor,
        ix = new J(L.reduce((n, m) => n + m.geometry.index.count, 0)),
        g = new T.BufferGeometry();
      let awal = 0;
      const bola = new T.Sphere();
      const petak = L.map(m => {
        const h = m.geometry;
        h.boundingSphere || h.computeBoundingSphere();
        bola.copy(h.boundingSphere).applyMatrix4(m.matrixWorld);
        ix.set(h.index.array.subarray(0, h.index.count), awal);
        const p = {
          m,
          awal,
          isi: h.index.count,
          x: bola.center.x,
          y: bola.center.y,
          z: bola.center.z,
          r: bola.radius,
          d: 0,
        };
        awal += p.isi;
        return p;
      });
      for (const n in a.geometry.attributes) g.setAttribute(n, a.geometry.attributes[n]);
      g.setIndex(new T.BufferAttribute(ix, 1));
      g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
      const q = new T.Mesh(g, a.material),
        G = { q, petak, urut: new Array(petak.length), n: 0, lebar: J.BYTES_PER_ELEMENT };
      q.gabungan = true;
      q.name = a.name;
      q.userData = a.userData;
      q.renderOrder = a.renderOrder;
      q.receiveShadow = a.receiveShadow;
      q.frustumCulled = false;
      q.visible = false;
      q.raycast = () => {};
      q.onAfterRender = sisanya(G);
      q.matrixAutoUpdate = false;
      q.matrix.copy(a.matrix);
      q.matrixWorld.copy(a.matrixWorld);
      a.parent.add(q);
      for (const m of L) m.layers.set(LAPIS);
      semua.add(G);
      jadi.push(G);
    }
    return () => {
      for (const G of jadi) {
        semua.delete(G);
        G.q.removeFromParent();
        for (const n in G.q.geometry.attributes) G.q.geometry.deleteAttribute(n);
        // titiknya milik petak aslinya. Indeksnya milik sendiri: harus masih terpasang waktu dibuang, kalau tidak memorinya di kartu grafis
        // tertinggal
        G.q.geometry.dispose();
      }
    };
  }
  // isinya diam, jadi tidak perlu ditelusuri lagi tiap bingkai
  const diamkan = g => {
    const u = g.updateMatrixWorld;
    g.updateMatrixWorld = function (paksa) {
      if (paksa || this.matrixWorldNeedsUpdate) u.call(this, paksa);
    };
  };
  pasang(akar);
  for (const g of akar.children) diamkan(g);
  return {
    pasang: g => {
      diamkan(g);
      return pasang(g);
    },
    cicil: g => {
      diamkan(g);
      return cicil(g);
    },
    berulang,
    info: () => [
      ...[...semua].map(G => [G.q.name, G.petak.length, G.n]),
      ...kelompok.map(G => [G.q.name, G.isi.length, G.q.count]),
    ],
  };
}
