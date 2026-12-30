// Benda yang bergerak di map (kendaraan pemain dan gandengannya): bayangannya punya peta kecil sendiri yang mengikuti bendanya,
// jadi bayangan benda diam tidak perlu digambar ulang tiap bingkai. Dipasang kalau muat() diberi bergerak: true.
//   const G = gerak(T, { renderer, arah, dalam, ukuran });
//   G.bergerak(objek);  G.bergerak(objek, false);   G.ikut();         tiap bingkai, sesudah bendanya dipindah
//   G.sentuh(objek);                                                  gelap di celah antara benda dan lantai (1 gambar)
// Bagian benda dengan userData.tanpaBayangan dan yang tembus pandang dilewati. Benda yang lebih dari JAUH meter dari benda pertama tidak ikut.
import { bersama } from './inti.js';
const JAUH = 30,
  DALAM = 90;
// bentuk kasar untuk peta bayangan di HP lemah: titik disatukan per kotak selebar sel meter, segitiga yang gepeng atau kembar dibuang
const kasar = new WeakMap(),
  kasarkan = (T, g, sel) => {
    let o = kasar.get(g);
    if (o) return o;
    const P = g.attributes.position,
      I = g.index,
      n = I ? I.count : P.count,
      K = new Map(),
      pos = [],
      ada = new Set(),
      ix = [],
      ke = new Int32Array(P.count).fill(-1);
    const satu = v => {
      if (ke[v] >= 0) return ke[v];
      const x = P.getX(v),
        y = P.getY(v),
        z = P.getZ(v),
        k = Math.round(x / sel) + ',' + Math.round(y / sel) + ',' + Math.round(z / sel);
      let q = K.get(k);
      if (!q) (K.set(k, (q = [pos.length, 0, 0, 0, 0])), pos.push(q));
      q[1] += x;
      q[2] += y;
      q[3] += z;
      q[4]++;
      return (ke[v] = q[0]);
    };
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => satu(I ? I.getX(i + k) : i + k));
      if (a === b || b === c || a === c) continue;
      const k = [a, b, c].sort((u, w) => u - w).join();
      if (ada.has(k)) continue;
      ada.add(k);
      ix.push(a, b, c);
    }
    o = new T.BufferGeometry();
    o.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        pos.flatMap(q => [q[1] / q[4], q[2] / q[4], q[3] / q[4]]),
        3,
      ),
    );
    o.setIndex(ix);
    kasar.set(g, o);
    return o;
  };
export function gerak(T, { renderer: r, arah, dalam, ukuran = 1024, sel = 0 }) {
  const dt = bersama.gfGerakPeta.value,
    rt = new T.WebGLRenderTarget(ukuran, ukuran, {
      format: T.RedFormat,
      type: T.UnsignedByteType,
      depthTexture: dt,
      generateMipmaps: false,
    }),
    M = bersama.gfGerakM.value,
    S = new T.Scene(),
    k = new T.OrthographicCamera(-1, 1, 1, -1, 0, DALAM);
  S.matrixWorldAutoUpdate = false;
  const D = new T.Vector3(...arah).normalize(),
    kiri = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), D).normalize(),
    atas = new T.Vector3().crossVectors(D, kiri),
    GESER = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
    m4 = new T.Matrix4(),
    v = new T.Vector3(),
    semua = new T.Box3(),
    satu = new T.Box3(),
    hidup = new Map(),
    pertama = new T.Vector3(),
    st = { panggil: 0 };
  let tanda = NaN,
    sisi = 0;
  k.up.copy(atas);
  {
    const rt0 = r.getRenderTarget();
    r.setRenderTarget(rt);
    r.clear(true, true, false);
    r.setRenderTarget(rt0);
  } // petanya harus sudah ada di kartu grafis sebelum bahan pertama membacanya
  const kotakSendiri = o => {
    o.updateMatrixWorld(true);
    const inv = o.matrixWorld.clone().invert(),
      b = new T.Box3();
    o.traverse(m => {
      if (!m.isMesh || !m.visible || m.name === 'gelapsentuh') return;
      m.geometry.boundingBox || m.geometry.computeBoundingBox();
      b.union(satu.copy(m.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld)));
    });
    return b;
  };
  function bergerak(o, ya = true) {
    const lama = hidup.get(o);
    if (!ya) {
      lama?.wakil.forEach(q => q.removeFromParent());
      hidup.delete(o);
      tanda = NaN;
      if (!hidup.size) M[15] = 0;
      return;
    }
    if (lama) return;
    const kotak = kotakSendiri(o),
      wakil = [];
    o.traverse(m => {
      if (!m.isMesh) return;
      for (const b of [].concat(m.material))
        if (b.isMeshStandardMaterial && !('GF_MULUS' in b.defines)) {
          b.defines.GF_MULUS = '';
          b.needsUpdate = true;
        } // butir permukaan menempel di dunia, jadi jangan dipakai di benda yang berjalan
      const b = [].concat(m.material)[0];
      if (b.transparent || m.userData.tanpaBayangan || m.name === 'gelapsentuh') return;
      const q = new T.Mesh(sel && !b.alphaTest ? kasarkan(T, m.geometry, sel) : m.geometry, dalam(b));
      q.matrixAutoUpdate = q.matrixWorldAutoUpdate = q.frustumCulled = false;
      q.matrixWorld = m.matrixWorld;
      q.userData.m = m;
      S.add(q);
      wakil.push(q);
    });
    hidup.set(o, { kotak, wakil });
    tanda = NaN;
  }
  function ikut() {
    st.panggil = 0;
    if (!hidup.size) return;
    let t = 0,
      n = 1;
    semua.makeEmpty();
    let ada = false;
    for (const [o, h] of hidup) {
      o.updateMatrixWorld();
      satu.copy(h.kotak).applyMatrix4(o.matrixWorld);
      satu.getCenter(v);
      if (!ada) {
        ada = true;
        pertama.copy(v);
      }
      h.masuk = o.visible && v.distanceTo(pertama) < JAUH;
      if (h.masuk) semua.union(satu);
      for (const q of h.wakil) {
        const m = q.userData.m,
          e = m.matrixWorld.elements;
        q.visible = h.masuk && m.visible;
        n += 0.37;
        t +=
          (e[12] +
            e[13] * 3.1 +
            e[14] * 7.7 +
            e[0] * 1.3 +
            e[1] * 2.9 +
            e[2] * 5.3 +
            e[4] * 0.7 +
            e[5] * 1.9 +
            e[6] * 3.7) *
            n +
          (q.visible ? n : 0);
      }
    }
    if (Math.abs(t - tanda) < 1e-4) return;
    tanda = t;
    if (semua.isEmpty()) {
      M[15] = 0;
      return;
    } // yang diam tidak digambar ulang
    // luas petanya hanya berubah per dua meter, dan letaknya dikunci ke kisi, supaya tepi bayangan tidak bergetar
    semua.getSize(v);
    const s = v.length() + 0.4;
    if (s > sisi || s < sisi - 5) sisi = Math.ceil(s / 2) * 2;
    const px = sisi / ukuran;
    semua.getCenter(v);
    const a = Math.round(v.dot(kiri) / px) * px,
      b = Math.round(v.dot(atas) / px) * px,
      c = v.dot(D);
    k.position
      .copy(D)
      .multiplyScalar(c + DALAM * 0.6)
      .addScaledVector(kiri, a)
      .addScaledVector(atas, b);
    k.left = k.bottom = -sisi / 2;
    k.right = k.top = sisi / 2;
    k.updateProjectionMatrix();
    k.lookAt(v.copy(k.position).sub(D));
    k.updateMatrixWorld();
    m4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse).premultiply(GESER).toArray(M);
    const rt0 = r.getRenderTarget(),
      ac = r.autoClear;
    r.autoClear = false;
    r.setRenderTarget(rt);
    r.clear(true, true, false);
    r.render(S, k);
    st.panggil = r.info.render.calls;
    r.setRenderTarget(rt0);
    r.autoClear = ac;
  }
  // gelap di bawah benda: hanya celah yang tidak terlihat langit, bukan pengganti bayangan matahari
  function sentuh(o, { gelap = 0.8, tinggi = 0.018 } = {}) {
    const b = kotakSendiri(o),
      u = b.getSize(new T.Vector3()),
      c = b.getCenter(new T.Vector3()),
      L = 0.6,
      g = new T.PlaneGeometry(u.x + 2 * L, u.z + 2 * L).rotateX(-Math.PI / 2);
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        toneMapped: false,
        uniforms: { s: { value: new T.Vector2(u.x / 2, u.z / 2) }, k: { value: gelap } },
        vertexShader:
          'varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
        fragmentShader: `uniform vec2 s;
          uniform float k;
          varying vec2 v;
          float kotakS( vec2 p, vec2 h, float r ) {
            vec2 q = abs( p ) - h + r;
            return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - r;
          }
          void main() {
            float d = kotakS( v, s * ${u.x > u.z ? 'vec2( .97, .90 )' : 'vec2( .90, .97 )'}, .35 );
            gl_FragColor = vec4( .004, .004, .005, k * max( 1.0 - smoothstep( -.55, .06, d ), ( 1.0 - smoothstep( -.25,
              .5, d ) ) * .42 ) );
          }`,
      }),
    );
    m.position.set(c.x, b.min.y + tinggi, c.z);
    m.renderOrder = 2;
    m.name = 'gelapsentuh';
    m.castShadow = m.receiveShadow = false;
    m.raycast = () => {};
    o.add(m);
    return m;
  }
  return {
    bergerak,
    ikut,
    sentuh,
    biaya: () => ({ ...st }),
    buang() {
      M[15] = 0;
      rt.dispose();
    },
  };
}
