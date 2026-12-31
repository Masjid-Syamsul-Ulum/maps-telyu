// Menulis seluruh map ke satu berkas GLB yang bisa dibuka dan diedit di Blender, Unity, Unreal, Godot, dan lain-lain.
// Selalu memakai bentuk lengkap dan semua daerah.
//
//   npm i --no-save @napi-rs/canvas gl
//   node alat/glb.mjs tult             (di server tanpa layar: xvfb-run node alat/glb.mjs telyu)
//
// Yang disesuaikan supaya terbaca di luar halaman ini:
//   - motif lantai, noda, dan rumput dihitung shader, jadi di sini difoto tegak lurus lalu disimpan sebagai tekstur biasa;
//     hitam putih kanstin difoto lewat bentangan UV
//   - benda berulang (pohon, motor, asrama, mobil) = banyak node yang menunjuk mesh yang sama, tanpa ekstensi khusus
//   - daun dibuat lebih terang, karena bahan standar tidak punya cahaya yang menembus daun
//   - jaring besar dipecah jadi benda satu per satu, diberi nama, dan dikelompokkan per daerah lalu per jenis
// Yang tidak ikut: langit, cahaya, bayangan panggang, goyangan angin, noda di dinding, dan siluet cakrawala.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { AKAR } from './rumah.mjs';
import { buatGL } from './layar.mjs';
const nama = process.argv[2] || 'telyu',
  F = path.join(AKAR, 'maps', nama),
  url = f => pathToFileURL(path.join(F, f)).href;
const T = await import('three'),
  M = await import(url('index.js')),
  { diKompleks } = await import(url('tempat/asrama/index.js')),
  { DAERAH } = await import(url('tempat/daerah.js')),
  { ekspor = {} } = await import(url('perkakas/ekspor.js'));

// ---------- penggambar di belakang layar
const UK = 2048,
  gl = buatGL(16, 16);
const R = new T.WebGLRenderer({
  context: gl,
  canvas: { width: 16, height: 16, style: {}, addEventListener() {}, removeEventListener() {} },
});
console.warn = () => {};
const adegan = new T.Scene(),
  map = await M.muat({ scene: adegan, renderer: R, cahaya: false, rinci: true });
adegan.updateMatrixWorld(true);
const balik = map.akar.matrixWorld.clone().invert(),
  semua = [];
map.akar.traverse(o => {
  if (o.isMesh) semua.push(o);
});
const lokal = m => new T.Matrix4().copy(balik).multiply(m.matrixWorld);

// ---------- penulis GLB
const J = {
    asset: { version: '2.0', generator: 'maps-telyu alat/glb.mjs', copyright: ekspor.hak },
    scene: 0,
    scenes: [{ name: M.nama, nodes: [0] }],
    nodes: [],
    meshes: [],
    materials: [],
    textures: [],
    images: [],
    samplers: [
      { magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 },
      { magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 },
    ],
    accessors: [],
    bufferViews: [],
    buffers: [{ byteLength: 0 }],
  },
  BIN = [];
let besar = 0;
const tampung = (B, target) => {
  const b = Buffer.from(B.buffer, B.byteOffset, B.byteLength),
    isi = (4 - (b.length % 4)) % 4;
  J.bufferViews.push({ buffer: 0, byteOffset: besar, byteLength: b.length, ...(target ? { target } : {}) });
  BIN.push(b, Buffer.alloc(isi));
  besar += b.length + isi;
  return J.bufferViews.length - 1;
};
const aksesor = (d, n, { indeks = false, normal = false, batas = false } = {}) => {
  const a = {
    bufferView: tampung(d, indeks ? 34963 : 34962),
    componentType: { Float32Array: 5126, Uint32Array: 5125, Uint16Array: 5123, Uint8Array: 5121 }[d.constructor.name],
    count: d.length / n,
    type: { 1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4' }[n],
  };
  if (normal) a.normalized = true;
  if (batas) {
    a.min = [1e9, 1e9, 1e9];
    a.max = [-1e9, -1e9, -1e9];
    for (let i = 0; i < d.length; i++) {
      const k = i % 3;
      if (d[i] < a.min[k]) a.min[k] = d[i];
      if (d[i] > a.max[k]) a.max[k] = d[i];
    }
  }
  J.accessors.push(a);
  return J.accessors.length - 1;
};
const gambar = (nm, B, jenis, jepit = 0) => {
  J.images.push({ name: nm, mimeType: jenis, bufferView: tampung(B) });
  J.textures.push({ name: nm, sampler: jepit, source: J.images.length - 1 });
  return J.textures.length - 1;
};
const kanvasDari = im => {
  if (im.getContext) return im;
  const c = createCanvas(im.width, im.height),
    g = c.getContext('2d');
  if (im.asli) {
    g.drawImage(im.asli, 0, 0);
    return c;
  }
  const I = g.createImageData(im.width, im.height);
  I.data.set(im.data.subarray ? im.data.subarray(0, I.data.length) : im.data);
  g.putImageData(I, 0, 0);
  return c;
};
const tekstur = new Map(),
  dariTekstur = (t, nm, { alfa = false, mutu = 88 } = {}) => {
    const k = t.uuid + alfa;
    if (tekstur.has(k)) return tekstur.get(k);
    let c = kanvasDari(t.image);
    if (!alfa) {
      const g0 = c.getContext('2d'),
        I = g0.getImageData(0, 0, c.width, c.height);
      for (let i = 3; i < I.data.length; i += 4) I.data[i] = 255;
      const b = createCanvas(c.width, c.height);
      b.getContext('2d').putImageData(I, 0, 0);
      c = b;
    }
    const r = gambar(
      nm,
      alfa ? c.toBuffer('image/png') : c.toBuffer('image/jpeg', mutu),
      alfa ? 'image/png' : 'image/jpeg',
      t.wrapS === T.ClampToEdgeWrapping ? 1 : 0,
    );
    tekstur.set(k, r);
    return r;
  };
const bahan = new Map(),
  buatBahan = (kunci, f) => {
    if (!bahan.has(kunci)) {
      J.materials.push(f());
      bahan.set(kunci, J.materials.length - 1);
    }
    return bahan.get(kunci);
  };
const pbr = (nm, { tex, warna, kasar = 0.85, logam = 0, mr, dua = false, alfa, potong, normal } = {}) => ({
  name: nm,
  pbrMetallicRoughness: {
    ...(tex !== undefined ? { baseColorTexture: { index: tex } } : {}),
    ...(warna ? { baseColorFactor: [...warna.map(v => +Math.min(1, v).toFixed(4)), 1].slice(0, 4) } : {}),
    metallicFactor: logam,
    roughnessFactor: kasar,
    ...(mr !== undefined ? { metallicRoughnessTexture: { index: mr } } : {}),
  },
  ...(normal ? { normalTexture: normal } : {}),
  ...(dua ? { doubleSided: true } : {}),
  ...(alfa ? { alphaMode: alfa, ...(potong ? { alphaCutoff: potong } : {}) } : {}),
});
const node = (nm, lain = {}, induk) => {
  J.nodes.push({ name: nm, ...lain });
  const i = J.nodes.length - 1;
  if (induk !== undefined) (J.nodes[induk].children ||= []).push(i);
  return i;
};
const akar = node(ekspor.nama || M.nama, { extras: ekspor.keterangan || {} }),
  rak = new Map(),
  folder = (daerah, jenis) => {
    let d = rak.get(daerah);
    if (!d) rak.set(daerah, (d = { n: node(daerah, {}, akar), j: new Map() }));
    if (!d.j.has(jenis)) d.j.set(jenis, node(`${jenis} (${daerah})`, {}, d.n));
    return d.j.get(jenis);
  };
const namaKali = new Map(),
  unik = s => {
    const n = (namaKali.get(s) || 0) + 1;
    namaKali.set(s, n);
    return n;
  };

// sebagian segitiga sebuah geometri -> primitif. titik diambil seperlunya; W = matriks letak, geser = titik asal benda
const v3 = new T.Vector3(),
  n3 = new T.Matrix3();
function primitif(g, tri, mat, { W, geser = [0, 0, 0], uv, warna, flipV = true, terang } = {}) {
  const P = g.attributes.position,
    N = g.attributes.normal,
    U = g.attributes.uv,
    C = g.attributes.color,
    I = g.index,
    peta = new Map(),
    L = [],
    ix = [];
  if (W) n3.getNormalMatrix(W);
  for (const t of tri)
    for (let k = 0; k < 3; k++) {
      const v = I ? I.getX(t * 3 + k) : t * 3 + k;
      let q = peta.get(v);
      if (q === undefined) {
        peta.set(v, (q = L.length));
        L.push(v);
      }
      ix.push(q);
    }
  const p = new Float32Array(L.length * 3),
    n = new Float32Array(L.length * 3),
    u = uv === null || (!uv && !U) ? null : new Float32Array(L.length * 2),
    ada = warna === null ? false : warna || C,
    w = ada ? new Uint8Array(L.length * 4) : null,
    aux = g.attributes.aux;
  L.forEach((v, i) => {
    v3.fromBufferAttribute(P, v);
    if (W) v3.applyMatrix4(W);
    const x = v3.x,
      y = v3.y,
      z = v3.z;
    p.set([x - geser[0], y - geser[1], z - geser[2]], i * 3);
    v3.fromBufferAttribute(N, v);
    if (W) v3.applyMatrix3(n3);
    if (v3.lengthSq() < 1e-8) v3.set(0, 1, 0);
    v3.normalize();
    n.set([v3.x, v3.y, v3.z], i * 3);
    if (u) u.set(uv ? uv(v, x, y, z) : [U.getX(v), flipV ? 1 - U.getY(v) : U.getY(v)], i * 2);
    if (w) {
      const c = warna ? warna(v) : [C.getX(v), C.getY(v), C.getZ(v), 1];
      if (aux) {
        const k = terang || (aux.getX(v) > 0.5 ? 1.75 : 1.3);
        for (let e = 0; e < 3; e++) c[e] *= k;
      }
      for (let k = 0; k < 4; k++) w[i * 4 + k] = Math.round(Math.min(1, Math.max(0, c[k] ?? 1)) * 255);
    }
  });
  const a = { POSITION: aksesor(p, 3, { batas: true }), NORMAL: aksesor(n, 3) };
  if (u) a.TEXCOORD_0 = aksesor(u, 2);
  if (w) a.COLOR_0 = aksesor(w, 4, { normal: true });
  return {
    attributes: a,
    indices: aksesor(L.length > 65535 ? Uint32Array.from(ix) : Uint16Array.from(ix), 1, { indeks: true }),
    material: mat,
  };
}
const jaring = (nm, prim) => {
  J.meshes.push({ name: nm, primitives: prim });
  return J.meshes.length - 1;
};
const banyakTri = g => (g.index ? g.index.count : g.attributes.position.count) / 3,
  deret = n => Array.from({ length: n }, (_, i) => i);
const uraikan = mx => {
  const p = new T.Vector3(),
    q = new T.Quaternion(),
    s = new T.Vector3();
  mx.decompose(p, q, s);
  const o = { translation: p.toArray().map(v => +v.toFixed(4)) };
  if (Math.abs(q.w) < 0.99999) o.rotation = q.toArray().map(v => +v.toFixed(6));
  if (Math.abs(s.x - 1) + Math.abs(s.y - 1) + Math.abs(s.z - 1) > 1e-4) o.scale = s.toArray().map(v => +v.toFixed(4));
  return o;
};

// ---------- lantai: difoto dari atas per ubin
const ALBEDO = `{
    vec3 k=max(diffuseColor.rgb,0.);
    gl_FragColor=vec4(mix(1.055*pow(k,vec3(1./2.4))-.055,k*12.92,vec3(lessThanEqual(k,vec3(.0031308)))),1.);
  }`;
const fotokan = (m, titik = '') => {
  const l = m.onBeforeCompile,
    k = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => {
    l.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <dithering_fragment>',
      '#include <dithering_fragment>\n' + ALBEDO,
    );
    if (titik) {
      s.vertexShader = 'attribute vec2 aAt;\n' + s.vertexShader;
      const i = s.vertexShader.lastIndexOf('}');
      s.vertexShader = s.vertexShader.slice(0, i) + titik + '}';
    }
  };
  m.customProgramCacheKey = () => k() + '|foto' + titik.length;
  m.needsUpdate = true;
};
const ambil = (cam, w, h) => {
  const rt = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType, generateMipmaps: false });
  R.setRenderTarget(rt);
  R.setClearColor(0x6b6a55, 1);
  R.clear();
  R.render(adegan, cam);
  const d = new Uint8Array(w * h * 4);
  R.readRenderTargetPixels(rt, 0, 0, w, h, d);
  R.setRenderTarget(null);
  rt.dispose();
  const c = createCanvas(w, h),
    g = c.getContext('2d'),
    I = g.createImageData(w, h);
  for (let y = 0; y < h; y++) I.data.set(d.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  g.putImageData(I, 0, 0);
  return c;
};
const hanya = L => {
  const s = semua.map(m => m.visible);
  semua.forEach(m => {
    m.visible = L.includes(m);
  });
  return () =>
    semua.forEach((m, i) => {
      m.visible = s[i];
    });
};
const lantai = semua.filter(m => /^(lahan|lahandekat)$/.test(m.name)),
  SEL = 51.2;
{
  for (const b of new Set(lantai.map(m => m.material))) fotokan(b);
  const ubin = new Map();
  for (const m of lantai) {
    const g = m.geometry,
      P = g.attributes.position,
      W = lokal(m),
      I = g.index; // segitiga besar dipotong di batas ubin
    const pot = (Q, k, v, s) => {
      const o = [];
      for (let i = 0; i < Q.length; i++) {
        const a = Q[i],
          b = Q[(i + 1) % Q.length],
          da = (a[k] - v) * s,
          db = (b[k] - v) * s;
        if (da >= 0) o.push(a);
        if (da * db < 0) {
          const t = da / (da - db);
          o.push([0, 1, 2].map(e => a[e] + (b[e] - a[e]) * t));
        }
      }
      return o;
    };
    for (let t = 0; t < banyakTri(g); t++) {
      const Q = [0, 1, 2].map(k => {
          v3.fromBufferAttribute(P, I ? I.getX(t * 3 + k) : t * 3 + k).applyMatrix4(W);
          return v3.toArray();
        }),
        a = [0, 2].map(k => Math.floor(Math.min(...Q.map(q => q[k])) / SEL)),
        b = [0, 2].map(k => Math.floor((Math.max(...Q.map(q => q[k])) - 1e-6) / SEL));
      for (let i = a[0]; i <= b[0]; i++)
        for (let j = a[1]; j <= b[1]; j++) {
          const C = pot(pot(pot(pot(Q, 0, i * SEL, 1), 0, (i + 1) * SEL, -1), 2, j * SEL, 1), 2, (j + 1) * SEL, -1);
          if (C.length < 3) continue;
          const k = i + ',' + j,
            u = ubin.get(k) || ubin.set(k, { i, j, p: [], ix: [], halus: 0 }).get(k),
            o = u.p.length / 3;
          for (const c of C) u.p.push(...c);
          if (m.name === 'lahan') u.halus++;
          for (let e = 1; e < C.length - 1; e++) {
            const [x, y, z] = [C[0], C[e], C[e + 1]],
              s = (y[2] - x[2]) * (z[0] - x[0]) - (y[0] - x[0]) * (z[2] - x[2]);
            Math.abs(s) > 1e-6 && (s > 0 ? u.ix.push(o, o + e, o + e + 1) : u.ix.push(o, o + e + 1, o + e));
          }
        }
    }
  }
  const pulih = hanya(lantai),
    cam = new T.OrthographicCamera(-SEL / 2, SEL / 2, SEL / 2, -SEL / 2, 1, 60),
    A = map.akar.position;
  cam.up.set(0, 0, -1);
  for (const u of ubin.values()) {
    const cx = (u.i + 0.5) * SEL,
      cz = (u.j + 0.5) * SEL;
    cam.position.set(cx + A.x, 30, cz + A.z);
    cam.lookAt(cx + A.x, 0, cz + A.z);
    cam.updateMatrixWorld();
    const n = ekspor.tajam?.(cx, cz) ? UK * 2 : u.halus > 40 ? UK : u.halus ? 1024 : 512,
      nm = `Lantai ${u.i}_${u.j}`,
      tex = gambar(nm, ambil(cam, n, n).toBuffer('image/jpeg', n >= UK ? 78 : 84), 'image/jpeg', 1);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(u.p, 3));
    g.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        u.p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    );
    g.setIndex(u.ix);
    const pr = primitif(
      g,
      deret(u.ix.length / 3),
      buatBahan(nm, () => pbr(nm, { tex, kasar: 0.95 })),
      { geser: [cx, 0, cz], uv: (v, x, y, z) => [(x - u.i * SEL) / SEL, (z - u.j * SEL) / SEL] },
    );
    node(
      nm,
      { mesh: jaring(nm, [pr]), translation: [cx, 0, cz] },
      folder(ekspor.daerahDi(cx, cz, diKompleks), 'Lantai'),
    );
  }
  pulih();
  console.log('lantai', ubin.size, 'ubin');
}

// ---------- kanstin: dibentangkan ke satu gambar
{
  const L = semua.filter(m => m.name === 'kanstin'),
    W0 = 4096,
    H0 = 2048,
    bagian = [];
  let PM = 52; // piksel per meter, diturunkan kalau kanstinnya terlalu panjang
  for (const m of L) {
    const g = m.geometry,
      I = g.index,
      U = g.attributes.uv,
      n = g.attributes.position.count,
      induk = Int32Array.from({ length: n }, (_, i) => i),
      cari = i => {
        while (induk[i] !== i) i = induk[i] = induk[induk[i]];
        return i;
      };
    for (let i = 0; i < I.count; i += 3) {
      const a = cari(I.getX(i));
      induk[cari(I.getX(i + 1))] = a;
      induk[cari(I.getX(i + 2))] = a;
    }
    const K = new Map();
    for (let t = 0; t < I.count / 3; t++) {
      const r = cari(I.getX(t * 3));
      (K.get(r) || K.set(r, []).get(r)).push(t);
    }
    for (const T0 of K.values()) {
      const u = t => [0, 1, 2].map(k => U.getX(I.getX(t * 3 + k)));
      T0.sort((a, b) => Math.min(...u(a)) - Math.min(...u(b)));
      let p = null;
      for (const t of T0) {
        const a = Math.min(...u(t)),
          b = Math.max(...u(t));
        if (!p || (b - p.a > W0 / PM - 0.2 && p.t.length)) bagian.push((p = { m, a, b, t: [], v0: 1e9, v1: -1e9 }));
        p.b = Math.max(p.b, b);
        p.t.push(t);
        for (let k = 0; k < 3; k++) {
          const v = U.getY(I.getX(t * 3 + k));
          p.v0 = Math.min(p.v0, v);
          p.v1 = Math.max(p.v1, v);
        }
      }
    }
  }
  bagian.sort((a, b) => b.v1 - b.v0 - (a.v1 - a.v0));
  for (; ; PM -= 3) {
    let x = 2,
      y = 2,
      hb = 0;
    for (const p of bagian) {
      p.s = Math.min(PM, (W0 - 6) / (p.b - p.a));
      const w = Math.ceil((p.b - p.a) * p.s) + 3,
        h = Math.ceil((p.v1 - p.v0) * PM) + 3;
      if (x + w > W0) {
        x = 2;
        y += hb;
        hb = 0;
      }
      p.x = x;
      p.y = y;
      x += w;
      hb = Math.max(hb, h);
    }
    if (y + hb <= H0) break;
    if (PM < 12) throw Error('lembar kanstin kurang tinggi');
  }
  const uvDi = (p, v) => {
      const U = p.m.geometry.attributes.uv;
      return [(p.x + (U.getX(v) - p.a) * p.s) / W0, (p.y + (U.getY(v) - p.v0) * PM) / H0];
    },
    asal = L.map(m => m.geometry),
    foto = [];
  for (const m of new Set(bagian.map(p => p.m))) {
    const g = m.geometry,
      o = new T.BufferGeometry(),
      kunci = Object.keys(g.attributes),
      A = Object.fromEntries(kunci.map(k => [k, []])),
      at = [];
    for (const p of bagian)
      if (p.m === m)
        for (const t of p.t)
          for (let k = 0; k < 3; k++) {
            const v = g.index.getX(t * 3 + k);
            for (const q of kunci) {
              const a = g.attributes[q];
              for (let e = 0; e < a.itemSize; e++) A[q].push(a.array[v * a.itemSize + e]);
            }
            const w = uvDi(p, v);
            at.push(w[0], 1 - w[1]);
          }
    for (const q of kunci) {
      const a = g.attributes[q];
      o.setAttribute(q, new T.BufferAttribute(new a.array.constructor(A[q]), a.itemSize, a.normalized));
    }
    o.setAttribute('aAt', new T.Float32BufferAttribute(at, 2));
    foto.push([m, o]);
  }
  for (const b of new Set(L.map(m => m.material))) {
    fotokan(b, 'gl_Position=vec4(aAt*2.-1.,0.,1.);');
    b.side = T.DoubleSide;
  }
  for (const [m, o] of foto) {
    m.geometry = o;
    m.frustumCulled = false;
  }
  const pulih = hanya(L),
    c0 = new T.PerspectiveCamera(60, 2, 0.1, 100);
  c0.position.set(0, 5, 0);
  c0.updateMatrixWorld();
  let c = ambil(c0, W0, H0);
  pulih();
  L.forEach((m, i) => {
    m.geometry = asal[i];
  });
  const tex = gambar('Kanstin', c.toBuffer('image/jpeg', 84), 'image/jpeg', 1),
    mat = buatBahan('Kanstin', () => pbr('Kanstin', { tex, kasar: 0.9 })),
    per = new Map();
  for (const p of bagian) {
    const g = p.m.geometry,
      d = new T.Vector3().fromBufferAttribute(g.attributes.position, g.index.getX(p.t[0] * 3)),
      nm = ekspor.daerahDi(d.x, d.z, diKompleks),
      l = per.get(nm) || per.set(nm, []).get(nm);
    l.push(p);
  }
  for (const [d, l] of per) {
    const o = { attributes: {} },
      G = new T.BufferGeometry(),
      P = [],
      N = [],
      U = [],
      ix = [];
    for (const p of l) {
      const g = p.m.geometry,
        peta = new Map(),
        W = lokal(p.m);
      for (const t of p.t)
        for (let k = 0; k < 3; k++) {
          const v = g.index.getX(t * 3 + k);
          let q = peta.get(v);
          if (q === undefined) {
            peta.set(v, (q = P.length / 3));
            v3.fromBufferAttribute(g.attributes.position, v).applyMatrix4(W);
            P.push(...v3.toArray());
            v3.fromBufferAttribute(g.attributes.normal, v);
            N.push(...v3.toArray());
            U.push(...uvDi(p, v));
          }
          ix.push(q);
        }
    }
    G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    G.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    G.setIndex(ix);
    node(
      'Kanstin ' + d,
      { mesh: jaring('Kanstin ' + d, [primitif(G, deret(ix.length / 3), mat, { flipV: false })]) },
      folder(d, 'Lantai'),
    );
  }
  console.log('kanstin', bagian.length, 'bagian');
}

// ---------- bahan umum dari bahan three
const NM = {
  putih: 'Panel putih menara',
  gelang: 'Gelang podium',
  kaca: 'Kaca menara',
  pita: 'Kaca pita podium',
  kisi: 'Kisi',
  polos: 'Tembok',
  sekitar: 'Rumah dan gedung sekitar',
  aneka: 'Seng, papan, dan beton lapuk',
  jaring: 'Jaring hitam',
  asrama: 'Dinding asrama',
  atapasrama: 'Atap asrama',
  lampu: 'Besi galvanis',
  lahanjauh: 'Lahan jauh',
  hias: 'Hiasan dinding',
  genteng: 'Genteng',
  seng: 'Seng',
  kacagedung: 'Kaca gedung',
  bendera: 'Bendera',
  skuter: 'Motor',
  daun: 'Daun dan batang',
  pohonjauh: 'Pohon jauh',
  semakjauh: 'Pohon jauh',
  pisang: 'Pohon jauh',
  serasah: 'Daun gugur',
};
const mrDariAlfa = t => {
  const k = t.uuid + 'mr';
  if (tekstur.has(k)) return tekstur.get(k);
  const c0 = kanvasDari(t.image),
    I = c0.getContext('2d').getImageData(0, 0, c0.width, c0.height),
    d = I.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = Math.min(1, Math.max(0, (d[i + 3] / 255 - 0.6) * 2.5));
    d[i] = 0;
    d[i + 1] = (a > 0.5 ? 0.12 : 0.6) * 255;
    d[i + 2] = a * 255;
    d[i + 3] = 255;
  }
  const c = createCanvas(c0.width, c0.height);
  c.getContext('2d').putImageData(I, 0, 0);
  const r = gambar('Kilap ' + tekstur.size, c.toBuffer('image/png'), 'image/png');
  tekstur.set(k, r);
  return r;
};
function bahanDari(m, faktor) {
  const b = m.material,
    nm = NM[b.name] || NM[m.name] || m.name,
    f = b.color.toArray().map((v, i) => v * (faktor ? faktor[i] : 1)),
    polos = f.every(v => Math.abs(v - 1) < 0.002),
    kunci = b.uuid + (polos ? '' : f.map(v => v.toFixed(3)).join());
  return buatBahan(kunci, () => {
    const n = unik('bahan ' + nm),
      t = b.map,
      alfa = b.alphaTest > 0 ? 'MASK' : b.transparent ? 'BLEND' : undefined,
      kaca = b.userData.pantul;
    return pbr(n > 1 ? `${nm} ${n}` : nm, {
      tex: t ? dariTekstur(t, nm, { alfa: !!alfa }) : undefined,
      warna: polos ? null : f,
      kasar: kaca ? 1 : b.roughness,
      logam: kaca ? 1 : b.metalness,
      mr: kaca ? mrDariAlfa(t) : undefined,
      dua: b.side === T.DoubleSide,
      alfa,
      potong: b.alphaTest || undefined,
    });
  });
}
const flip = m => (m.material.map ? m.material.map.flipY : true);

// ---------- benda berulang: satu mesh, banyak node
function mobil(m) {
  // cat, atap, dan bagian lain dipisah jadi tiga bahan
  const g = m.geometry,
    W = g.attributes._warna,
    S = g.attributes._sifat,
    kaca = /_kaca$/.test(m.name),
    jenis = m.name.replace(/^mobil_|_kaca$/g, ''),
    kel = { cat: [], atap: [], rel: [], lain: [], logam: [] };
  for (let t = 0; t < banyakTri(g); t++) {
    const v = g.index.getX(t * 3),
      a = W.getW(v);
    kel[
      kaca
        ? 'lain'
        : a > 0.9
          ? 'cat'
          : a > 0.6
            ? 'atap'
            : a > 0.2 && a <= 0.4
              ? 'rel'
              : S.getY(v) > 0.5
                ? 'logam'
                : 'lain'
    ].push(t);
  }
  const sendiri = v => [W.getX(v) ** 2.2, W.getY(v) ** 2.2, W.getZ(v) ** 2.2, kaca ? W.getW(v) : 1],
    P = {};
  for (const k in kel)
    if (kel[k].length) P[k] = primitif(g, kel[k], 0, { uv: null, warna: k === 'cat' || k === 'atap' ? null : sendiri });
  const c = g.attributes.cat,
    c2 = g.attributes.cat2,
    c3 = g.attributes.cat3,
    sudah = new Map(),
    warnaBahan = (r, k, l) =>
      buatBahan('cat' + r.map(v => v.toFixed(3)) + k, () =>
        pbr('Cat mobil ' + unik('cat mobil'), { warna: r, kasar: k, logam: l }),
      );
  return i => {
    const w = [c.getX(i), c.getY(i), c.getZ(i)],
      a = [c3.getX(i), c3.getY(i), c3.getZ(i)],
      rel = c3.getW(i) > 0.5,
      kk = kaca ? 'k' : w + '|' + a + rel;
    if (!sudah.has(kk)) {
      const pr = kaca
        ? [
            {
              ...P.lain,
              material: buatBahan('kacamobil', () => pbr('Kaca mobil', { kasar: 0.05, alfa: 'BLEND', dua: true })),
            },
          ]
        : Object.entries(P)
            .filter(([k]) => k !== 'rel' || rel)
            .map(([k, p]) => ({
              ...p,
              material:
                k === 'cat'
                  ? warnaBahan(w, c2.getY(i), c2.getX(i))
                  : k === 'atap'
                    ? warnaBahan(a, c2.getY(i), c2.getX(i))
                    : k === 'logam'
                      ? buatBahan('velg', () => pbr('Logam mobil', { kasar: 0.35, logam: 0.9 }))
                      : buatBahan('trimmobil', () => pbr('Plastik, ban, dan lampu mobil', { kasar: 0.6 })),
            }));
      sudah.set(kk, jaring(`Mobil ${jenis}${kaca ? ' kaca' : ''} ${unik('mobil' + jenis + kaca)}`, pr));
    }
    return sudah.get(kk);
  };
}
const JUDUL = {
    mobil: 'Mobil',
    skuter: 'Motor',
    asrama: 'Asrama',
    atapasrama: 'Atap asrama',
    pohonjauh: 'Pohon jauh',
    semakjauh: 'Semak jauh',
    pisang: 'Pisang',
    perdu: 'Perdu',
    perdulingkar: 'Perdu lingkar',
  },
  GOLONG = nm => (/^(mobil|skuter)/.test(nm) ? 'Kendaraan' : /asrama/.test(nm) ? 'Bangunan' : 'Tanaman');
const ditulis = new Set();
let asli = 0,
  tertulis = 0;
const daerahMesh = m => {
  for (let g = m.parent; g; g = g.parent)
    if (g.parent?.name === 'daerah') return DAERAH.find(d => d.nama === g.name)?.judul || g.name;
  return null;
};
for (const m of semua) {
  if (!m.isInstancedMesh || m.name === 'mobil_bayangan' || m.name === 'serasah') continue;
  ditulis.add(m);
  const g = m.geometry,
    n = m.count,
    W = lokal(m),
    mx = new T.Matrix4(),
    tetap = daerahMesh(m),
    c = new T.Color(),
    judul =
      JUDUL[m.name] ||
      (/^mobil_/.test(m.name)
        ? 'Mobil ' + m.name.slice(6).replace('_kaca', ' kaca')
        : m.name
            .replace(/^./, x => x.toUpperCase())
            .replace(/(\d)$/, ' $1')
            .replace('halaman', ' halaman')
            .replace('lingkar', ' lingkar')
            .replace('Peneduhjauh', 'Peneduh jauh'));
  let pilih;
  if (/^mobil_/.test(m.name)) pilih = mobil(m);
  else {
    // warna per buah dikelompokkan jadi paling banyak empat (motor: dua belas) supaya mesh dan bahannya dipakai bersama
    const K = [],
      maks = m.name === 'skuter' ? 12 : 4,
      jrk = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
      W0 = m.instanceColor
        ? deret(n).map(i => {
            m.getColorAt(i, c);
            c.b = Math.abs(c.b); // negatif cuma tanda (benda/tanaman/daerah.js)
            return c.toArray();
          })
        : null;
    let ke = () => 0;
    if (W0) {
      K.push(W0[0]);
      while (K.length < Math.min(maks, n)) {
        let b = 0,
          d = 0.03;
        W0.forEach((w, i) => {
          const e = Math.min(...K.map(k => jrk(k, w)));
          if (e > d) {
            d = e;
            b = i;
          }
        });
        if (d === 0.03) break;
        K.push(W0[b]);
      }
      ke = i => K.reduce((b, k, j) => (jrk(k, W0[i]) < jrk(K[b], W0[i]) ? j : b), 0);
    } else K.push(null);
    const P = primitif(g, deret(banyakTri(g)), 0, { flipV: flip(m) }),
      J0 = K.map((k, j) =>
        jaring(judul + (K.length > 1 ? ' warna ' + (j + 1) : ''), [{ ...P, material: bahanDari(m, k) }]),
      );
    pilih = i => J0[ke(i)];
  }
  for (let i = 0; i < n; i++) {
    m.getMatrixAt(i, mx);
    mx.premultiply(W);
    const e = mx.elements,
      d = tetap || ekspor.daerahDi(e[12], e[14], diKompleks);
    node(
      `${judul} ${String(unik(judul)).padStart(3, '0')}`,
      { mesh: pilih(i), ...uraikan(mx) },
      folder(d, GOLONG(m.name)),
    );
  }
  tertulis += n * banyakTri(g);
}

// ---------- daun gugur jadi satu mesh
{
  const m = semua.find(o => o.name === 'serasah');
  if (m) {
    ditulis.add(m);
    const g = m.geometry,
      P = g.attributes.position,
      C = g.attributes.color,
      mx = new T.Matrix4(),
      c = new T.Color(),
      W = lokal(m),
      p = [],
      w = [],
      n = [],
      ix = [],
      un = new Map(),
      idx = [];
    for (let v = 0; v < P.count; v++) {
      const k = [P.getX(v), P.getY(v), P.getZ(v)].map(q => q.toFixed(4)).join();
      if (!un.has(k)) un.set(k, [un.size, v]);
      idx.push(un.get(k)[0]);
    }
    const V = [...un.values()].map(q => q[1]);
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, mx);
      mx.premultiply(W);
      m.getColorAt(i, c);
      c.b = Math.abs(c.b); // negatif cuma tanda (benda/tanaman/daerah.js)
      const o = p.length / 3;
      for (const v of V) {
        v3.fromBufferAttribute(P, v).applyMatrix4(mx);
        p.push(v3.x, v3.y, v3.z);
        n.push(0, 1, 0);
        w.push(c.r * C.getX(v), c.g * C.getY(v), c.b * C.getZ(v));
      }
      for (const q of idx) ix.push(o + q);
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    G.setAttribute('color', new T.Float32BufferAttribute(w, 3));
    G.setIndex(ix);
    node(
      'Daun gugur',
      {
        mesh: jaring('Daun gugur', [
          primitif(
            G,
            deret(ix.length / 3),
            buatBahan('gugur', () => pbr('Daun gugur', { kasar: 0.9, dua: true })),
            {},
          ),
        ]),
      },
      folder(ekspor.daerahDi(0, 0, diKompleks), 'Tanaman'),
    );
    tertulis += ix.length / 3;
  }
}

// ---------- jaring gabungan dipecah jadi benda
const sisa = semua.filter(
    m =>
      !m.isInstancedMesh &&
      !/^(lahan|lahandekat|kanstin|cakrawala|bayangsentuh)$/.test(m.name) &&
      !m.material.isMeshBasicMaterial,
  ),
  kelompok = new Map(); // dipisah per daerah asal supaya benda dua daerah tidak menyatu
for (const m of sisa) {
  const k =
    (daerahMesh(m) || '') +
    '|' +
    (m.parent.name === 'tanaman'
      ? 'Tanaman'
      : /^kecil/.test(m.name)
        ? 'Benda kecil'
        : m.name === 'lampu'
          ? 'Lampu'
          : m.name === 'lahanjauh'
            ? 'Lahan jauh'
            : 'Bangunan');
  (kelompok.get(k) || kelompok.set(k, []).get(k)).push(m);
  ditulis.add(m);
}
for (const [kunci, L] of kelompok) {
  const [tetap, jenis] = kunci.split('|'),
    S = [],
    titik = new Map(),
    induk = [],
    cari = i => {
      while (induk[i] !== i) i = induk[i] = induk[induk[i]];
      return i;
    },
    satu = (a, b) => {
      induk[cari(b)] = cari(a);
    };
  if (jenis === 'Lahan jauh' || /^(tikar|helaian)$/.test(L[0].name)) {
    for (const m of L)
      node(
        NM[m.name] || m.name,
        {
          mesh: jaring(NM[m.name] || m.name, [
            primitif(m.geometry, deret(banyakTri(m.geometry)), bahanDari(m), { W: lokal(m), flipV: flip(m) }),
          ]),
        },
        folder('Latar', 'Lantai'),
      );
    continue;
  }
  for (const m of L) {
    const g = m.geometry,
      P = g.attributes.position,
      W = lokal(m),
      utuh = /^(tikar|helaian)$/.test(m.name);
    let pertama = -1;
    for (let t = 0; t < banyakTri(g); t++) {
      const s = S.length;
      induk.push(s);
      const q = { m, t, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] };
      S.push(q);
      if (utuh) {
        if (pertama < 0) pertama = s;
        else satu(pertama, s);
      }
      for (let k = 0; k < 3; k++) {
        v3.fromBufferAttribute(P, g.index ? g.index.getX(t * 3 + k) : t * 3 + k).applyMatrix4(W);
        const e = v3.toArray(),
          h = e.map(v => Math.round(v * 50)).join();
        for (let i = 0; i < 3; i++) {
          q.a[i] = Math.min(q.a[i], e[i]);
          q.b[i] = Math.max(q.b[i], e[i]);
        }
        if (utuh) continue;
        const r = titik.get(h);
        if (r === undefined) titik.set(h, s);
        else satu(r, s);
      }
    }
  }
  let K = new Map();
  S.forEach((q, i) => {
    const r = cari(i);
    let k = K.get(r);
    if (!k) K.set(r, (k = { a: [...q.a], b: [...q.b], s: [], utuh: /^(tikar|helaian)$/.test(q.m.name) && q.m.name }));
    k.s.push(q);
    for (let e = 0; e < 3; e++) {
      k.a[e] = Math.min(k.a[e], q.a[e]);
      k.b[e] = Math.max(k.b[e], q.b[e]);
    }
  });
  // potongan yang bertumpuk disatukan: yang kecil ikut benda besar di sekitarnya, dua yang besar kalau alasnya saling menutupi
  let D = [...K.values()].sort((p, q) => luas(q) - luas(p));
  function luas(k) {
    return (k.b[0] - k.a[0] + 0.1) * (k.b[2] - k.a[2] + 0.1);
  }
  const kisi = new Map(),
    G0 = 12,
    masukkan = d => {
      for (let i = Math.floor((d.a[0] - 0.5) / G0); i <= Math.floor((d.b[0] + 0.5) / G0); i++)
        for (let j = Math.floor((d.a[2] - 0.5) / G0); j <= Math.floor((d.b[2] + 0.5) / G0); j++) {
          const k = i + ',' + j;
          (kisi.get(k) || kisi.set(k, []).get(k)).push(d);
        }
    },
    hasil = [];
  for (const d of D) {
    if (d.utuh) {
      hasil.push(d);
      continue;
    }
    const cx = (d.a[0] + d.b[0]) / 2,
      cz = (d.a[2] + d.b[2]) / 2,
      kecil = Math.hypot(d.b[0] - d.a[0], d.b[2] - d.a[2]) < 4.5,
      C = kisi.get(Math.floor(cx / G0) + ',' + Math.floor(cz / G0)) || [];
    let tuju = null,
      terb = 0;
    for (const e of C) {
      const ix = Math.min(d.b[0], e.b[0]) - Math.max(d.a[0], e.a[0]),
        iz = Math.min(d.b[2], e.b[2]) - Math.max(d.a[2], e.a[2]),
        iy = Math.min(d.b[1], e.b[1]) - Math.max(d.a[1], e.a[1]);
      if (iy < -0.5) continue;
      if (kecil || jenis === 'Lampu') {
        if (ix > -0.35 && iz > -0.35) {
          const s = 1 / (1 + luas(e)) + (iy > 0 ? 1 : 0);
          if (s > terb) {
            terb = s;
            tuju = e;
          }
        }
      } else if (ix > 0 && iz > 0) {
        const s = (ix * iz) / luas(d);
        if (s > 0.45 && s > terb) {
          terb = s;
          tuju = e;
        }
      }
    }
    if (tuju) {
      tuju.s.push(...d.s);
      const lama = [...tuju.a, ...tuju.b];
      for (let e = 0; e < 3; e++) {
        tuju.a[e] = Math.min(tuju.a[e], d.a[e]);
        tuju.b[e] = Math.max(tuju.b[e], d.b[e]);
      }
      if (lama.some((v, i) => Math.abs(v - [...tuju.a, ...tuju.b][i]) > 2)) masukkan(tuju);
    } else {
      hasil.push(d);
      masukkan(d);
    }
  }
  for (const d of hasil) {
    const cx = (d.a[0] + d.b[0]) / 2,
      cz = (d.a[2] + d.b[2]) / 2,
      w = d.b[0] - d.a[0],
      l = d.b[2] - d.a[2],
      t = d.b[1] - d.a[1],
      daerah = tetap || ekspor.daerahDi(cx, cz, diKompleks),
      kenal = d.utuh
        ? { tikar: 'Serasah di tanah', helaian: 'Rumput pulau parkir' }[d.utuh] || d.utuh
        : ekspor.namaDi?.(cx, cz, w, l, t, jenis),
      dasar =
        kenal ||
        (jenis !== 'Bangunan'
          ? { Tanaman: 'Tanaman', Lampu: 'Tiang lampu', 'Benda kecil': 'Benda' }[jenis]
          : Math.min(w, l) < 0.7 && Math.max(w, l) > 2 && t < 4
            ? 'Pagar'
            : t > 2.6 && w * l > 14
              ? 'Bangunan'
              : 'Benda'),
      nm = kenal && !unikSudah(kenal) ? kenal : `${dasar} ${String(unik(dasar)).padStart(3, '0')}`;
    const per = new Map();
    for (const q of d.s) (per.get(q.m) || per.set(q.m, []).get(q.m)).push(q.t);
    const y0 = Math.max(0, d.a[1]),
      geser = [cx, y0, cz],
      pr = [];
    for (const [m, tri] of per) {
      tertulis += tri.length;
      const g = m.geometry,
        A = g.attributes.aR;
      if (A)
        for (const lg of [0, 1]) {
          const T1 = tri.filter(t => (A.getZ(g.index.getX(t * 3)) > 0.5 ? 1 : 0) === lg);
          if (T1.length)
            pr.push(
              primitif(
                g,
                T1,
                buatBahan('kecil' + lg, () =>
                  pbr(lg ? 'Benda kecil logam' : 'Benda kecil', {
                    tex: dariTekstur(m.material.map, 'Benda kecil'),
                    kasar: lg ? 0.4 : 0.7,
                    logam: lg,
                    dua: true,
                  }),
                ),
                { W: lokal(m), geser, flipV: flip(m) },
              ),
            );
        }
      else pr.push(primitif(g, tri, bahanDari(m), { W: lokal(m), geser, flipV: flip(m), terang: d.utuh ? 2.3 : 0 }));
    }
    node(nm, { mesh: jaring(nm, pr), translation: geser.map(v => +v.toFixed(3)) }, folder(daerah, jenis));
  }
  console.log(kunci, 'potongan', D.length, '-> benda', hasil.length);
}
function unikSudah(n) {
  const k = 'sudah ' + n;
  if (namaKali.has(k)) return true;
  namaKali.set(k, 1);
  return false;
}

const belum = semua.filter(m => !ditulis.has(m) && !lantai.includes(m) && m.name !== 'kanstin').map(m => m.name);
console.log('tidak ikut:', belum.join(', ') || '-');
// ---------- tulis
J.buffers[0].byteLength = besar;
let js = Buffer.from(JSON.stringify(J));
js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]);
const kepala = Buffer.alloc(20),
  kb = Buffer.alloc(8);
kepala.writeUInt32LE(0x46546c67, 0);
kepala.writeUInt32LE(2, 4);
kepala.writeUInt32LE(28 + js.length + besar, 8);
kepala.writeUInt32LE(js.length, 12);
kepala.writeUInt32LE(0x4e4f534a, 16);
kb.writeUInt32LE(besar, 0);
kb.writeUInt32LE(0x004e4942, 4);
const keluar = path.join(F, 'data/unduh'),
  berkas = path.join(keluar, ekspor.berkas || `${nama}.glb`);
fs.mkdirSync(keluar, { recursive: true });
fs.writeFileSync(berkas, Buffer.concat([kepala, js, kb, ...BIN]));
const ukuran = fs.statSync(berkas).size;
fs.writeFileSync(
  path.join(keluar, 'info.json'),
  JSON.stringify({
    berkas: path.basename(berkas),
    alamat: ekspor.alamat,
    ukuran,
    tanggal: new Date().toISOString().slice(0, 10),
    daerah: [...rak.keys()],
  }),
);
console.log(
  path.basename(berkas),
  (ukuran / 1e6).toFixed(1),
  'MB | node',
  J.nodes.length,
  'mesh',
  J.meshes.length,
  'bahan',
  J.materials.length,
  'gambar',
  J.images.length,
  (J.images.reduce((s, i) => s + J.bufferViews[i.bufferView].byteLength, 0) / 1e6).toFixed(1) + ' MB',
  '| segitiga benda',
  tertulis | 0,
);
process.exit(0);
