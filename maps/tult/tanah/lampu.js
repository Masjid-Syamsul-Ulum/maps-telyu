// Lampu jalan galvanis, tiang bendera, dan pagar kawat asrama di lahan parkir.
// siapkanLampu mengumpulkan titiknya dan menggambar bercak seng; pasangLampu membuat meshnya di urutan terakhir.
import { LAMPS } from './denah.js';
import { cv, baku, kabur, acak, rng } from './alat.js';

// LM = titik semua lampu, galv = tekstur bercak kristal seng
export function siapkanLampu(T, { wadah, G, max, aniso, geser, barat }) {
  // ---------- lampu galvanis: tapak beton, pelat baut, tiang segi delapan, lengan melengkung
  const LM = { p: [], n: [], u: [], c: [], i: [] },
    m4 = new T.Matrix4(),
    tr = (x, y, z, r = 0) => new T.Matrix4().makeRotationY(r).setPosition(x, y, z);
  function tambah(g, mx, c, uv = 1, rata) {
    if (rata) {
      g = g.toNonIndexed();
      g.computeVertexNormals();
    }
    g.applyMatrix4(mx);
    const q = LM,
      o = q.p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      q.p.push(P.getX(i), P.getY(i), P.getZ(i));
      q.n.push(N.getX(i), N.getY(i), N.getZ(i));
      q.u.push(U.getX(i) * (uv[0] || uv), U.getY(i) * (uv[1] || uv * 4));
      q.c.push(...c);
    }
    if (g.index) for (const i of g.index.array) q.i.push(o + i);
    else for (let i = 0; i < P.count; i++) q.i.push(o + i);
  }
  function tapak(x, z, w, h, r, y0 = 0) {
    const c = 0.022,
      q = wadah.kanstin,
      cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, y, b) => [x + a * cs + b * sn, y0 + y, z - a * sn + b * cs],
      F = (v, n, uv, ht) => {
        const o = q.p.length / 3;
        v.forEach((k, i) => {
          const P = f(...k);
          q.p.push(...P);
          q.n.push(n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs);
          q.u.push(...uv[i]);
          q.k.push(0.5, 1 - ht[i][0] / 0.085, ht[i][1], 1 + 7 / 64);
        });
        q.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      },
      s = w / 2,
      t = s - c;
    F(
      [
        [-t, h, t],
        [t, h, t],
        [t, h, -t],
        [-t, h, -t],
      ],
      [0, 1, 0],
      [
        [0, 0],
        [w, 0],
        [w, w],
        [0, w],
      ],
      [
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ],
    );
    for (const [nx, nz] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const p = (a, y, b) => [a * nz + b * nx, y, -a * nx + b * nz];
      F(
        [p(-s, 0, s), p(s, 0, s), p(s, h - c, s), p(-s, h - c, s)],
        [nx, 0, nz],
        [
          [0, 0],
          [w, 0],
          [w, h],
          [0, h],
        ],
        [
          [0, -h],
          [0, -h],
          [0, -c],
          [0, -c],
        ],
      );
      F(
        [p(-s, h - c, s), p(s, h - c, s), p(t, h, t), p(-t, h, t)],
        [nx * 0.7, 0.7, nz * 0.7],
        [
          [0, h],
          [w, h],
          [w - c, h + c],
          [c, h + c],
        ],
        [
          [0, -c],
          [0, -c],
          [0, 0],
          [0, 0],
        ],
      );
    }
  }
  const ABU = [0.47, 0.485, 0.48],
    GELAP = [0.5, 0.51, 0.5],
    PUTIH = [0.66, 0.67, 0.66],
    KARAT = [0.105, 0.066, 0.045],
    lengan = (titik, rr) => new T.TubeGeometry(new T.CatmullRomCurve3(titik.map(v => new T.Vector3(...v))), 9, rr, 6);
  const TAMBAHAN = [
    [[29.5, -19.3], [2.5]],
    [[40.2, -23.2], [1.5]],
    [[43, -28.9], [-1.9]],
    [[8.2, -74], [1.2]],
    [
      [-1.6, -83.9],
      [-Math.PI / 2 + 0.1, Math.PI / 2 + 0.1],
    ],
    [
      [-11.7, -83],
      [-Math.PI / 2 + 0.1, Math.PI / 2 + 0.1],
    ],
    [[15.8, -83.2], [0]],
  ]; // tiang di rumput segitiga, sisi menara, dan parkiran barat
  [...LAMPS(), ...TAMBAHAN].forEach(([[x, z], arms], i) => {
    const r0 = 0.1 + ((i % 3) - 1) * 0.05,
      hb = 0.385,
      atas = arms.length > 1 ? 8.2 : 7;
    tapak(x, z, 0.5, hb, r0);
    tambah(new T.BoxGeometry(0.36, 0.022, 0.36), tr(x, hb + 0.011, z, r0), [0.4, 0.41, 0.42]);
    for (let k = 0; k < 4; k++) {
      const g = new T.BufferGeometry();
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0.08, 0, 0, 0.172, 0, 0, 0.08, 0.17, 0, 0.08, 0, 0, 0.08, 0.17, 0, 0.172, 0, 0],
          3,
        ),
      );
      g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0.1, 0, 0, 0.2, 0, 0, 0, 0.2, 0.1, 0], 2));
      g.computeVertexNormals();
      tambah(g, tr(x, hb + 0.022, z, r0 + (k * Math.PI) / 2), [0.42, 0.43, 0.44]);
      const a = r0 + Math.PI / 4 + (k * Math.PI) / 2;
      tambah(
        new T.CylinderGeometry(0.012, 0.012, 0.05, 5),
        tr(x + Math.cos(a) * 0.195, hb + 0.045, z + Math.sin(a) * 0.195),
        KARAT,
      );
      tambah(
        new T.CylinderGeometry(0.024, 0.024, 0.02, 6),
        tr(x + Math.cos(a) * 0.195, hb + 0.034, z + Math.sin(a) * 0.195),
        KARAT,
      );
    }
    tambah(
      new T.CylinderGeometry(0.056, 0.094, atas - hb, 8, 1, true),
      tr(x, (atas + hb) / 2 + 0.01, z, r0),
      ABU,
      [1, 17],
      true,
    );
    if (arms.length > 1) {
      const utara = i < 6 ? 1 : 0; // baris B dan C: lampu sorot ke utara; baris A dan D: ke selatan
      const rs = arms[utara],
        rr = arms[1 - utara];
      tambah(
        lengan(
          [
            [0, 8.1, 0],
            [0.1, 8.8, 0],
            [0.36, 9.6, 0],
            [0.8, 10.2, 0],
            [1.12, 10.42, 0],
          ],
          0.036,
        ),
        tr(x, 0, z, rs),
        ABU,
      );
      tambah(
        new T.BoxGeometry(0.44, 0.07, 0.38),
        new T.Matrix4()
          .makeRotationZ(-0.16)
          .premultiply(tr(0, 10.47, 0))
          .premultiply(tr(x, 0, z, rs))
          .multiply(tr(1.28, 0.2, 0)),
        GELAP,
      );
      tambah(
        lengan(
          [
            [0, 8.0, 0],
            [0.12, 8.6, 0],
            [0.42, 9.05, 0],
            [0.85, 9.27, 0],
            [1.1, 9.3, 0],
          ],
          0.03,
        ),
        tr(x, 0, z, rr),
        ABU,
      );
      const h = new T.CylinderGeometry(0.1, 0.13, 0.055, 8);
      h.scale(2.5, 1, 1);
      h.translate(1.36, 9.31, 0);
      tambah(h, tr(x, 0, z, rr), PUTIH);
    } else {
      tambah(
        lengan(
          [
            [0, 6.95, 0],
            [0.1, 7.6, 0],
            [0.42, 8.2, 0],
            [1.0, 8.55, 0],
            [1.62, 8.62, 0],
          ],
          0.036,
        ),
        tr(x, 0, z, arms[0]),
        ABU,
      );
      const h = new T.CylinderGeometry(0.1, 0.135, 0.065, 8);
      h.scale(2.7, 1, 1);
      h.translate(1.95, 8.62, 0);
      tambah(h, tr(x, 0, z, arms[0]), PUTIH);
    }
  });
  tambah(new T.CylinderGeometry(0.035, 0.055, 10, 10, 1, true), tr(-9.7, 5.2, -59.2), [0.6, 0.6, 0.6]);
  tambah(new T.SphereGeometry(0.07, 8, 6), tr(-9.7, 10.24, -59.2), [0.62, 0.5, 0.2]);
  {
    const g = new T.CylinderGeometry(0.42, 0.5, 0.3, 20),
      q = wadah.kanstin,
      o = q.p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      q.p.push(P.getX(i) - 9.7, P.getY(i) + 0.27, P.getZ(i) - 59.2);
      q.n.push(N.getX(i), N.getY(i), N.getZ(i));
      q.u.push(U.getX(i) * 2, U.getY(i) * 0.4);
      q.k.push(0.5, 0.2, P.getY(i) - 0.15, 1 + 9 / 64);
    }
    for (const i of g.index.array) q.i.push(o + i);
  }
  {
    const f = new T.PlaneGeometry(1.8, 1.2, 18, 10);
    f.translate(0.9, 0, 0);
    const P = f.attributes.position,
      c = [];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i);
      {
        const u = x / 1.8,
          v = y / 1.2 + 0.5,
          k = Math.pow(u, 0.7);
        P.setXYZ(
          i,
          0.02 + k * (0.34 + 0.44 * v) + 0.05 * Math.sin(u * 9 + v * 3) * u,
          0.6 - (1 - v) * 1.8 * (1 - 0.18 * u) - 2.25 * u * (1 - 0.12 * v),
          Math.sin(u * 11 + v * 4.2) * 0.15 * Math.min(1, u * 3),
        );
      }
      /* kain 1,8 x 2,7 m tanpa angin: jatuh berlipat di sisi tiang, ujungnya kira-kira 4 m di bawah pucuk seperti di rekaman */ c.push(
        ...(y > 0 ? [0.62, 0.02, 0.03] : [0.8, 0.8, 0.78]),
      );
    }
    f.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    f.computeVertexNormals();
    const m = new T.Mesh(f, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 }));
    m.position.set(-9.65, 9.4, -59.2);
    m.castShadow = true;
    m.name = 'bendera';
    G.add(m);
  }
  if (max >= 1024) {
    // pagar kawat las asrama di atas dinding talang: tiang tiap 2,4 m, jeruji tegak rapat, empat batang mendatar bertekuk
    const [c, g] = cv(512, 256);
    g.fillStyle = 'rgba(205,208,204,.0)';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(206,209,205,.62)';
    for (let i = 0; i < 24; i++) g.fillRect(i * 21.33 + 8, 14, 2.2, 242);
    g.fillStyle = 'rgba(214,217,213,.95)';
    for (const y of [22, 30, 96, 104, 170, 178, 236, 244]) g.fillRect(0, y, 512, 2.6);
    g.fillStyle = '#c9ccc8';
    g.fillRect(0, 0, 6, 256);
    g.fillRect(506, 0, 6, 256);
    const t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    const p = geser(barat, 1.68),
      P = [],
      U = [],
      I = [];
    let s = 0;
    p.forEach((q, i) => {
      if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      P.push(q[0], 0.4, q[1], q[0], 1.92, q[1]);
      U.push(s / 2.4, 0, s / 2.4, 1);
      if (i) {
        const o = i * 2;
        I.push(o - 2, o - 1, o, o - 1, o + 1, o);
      }
    });
    const f = new T.BufferGeometry();
    f.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    f.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    f.setIndex(I);
    f.computeVertexNormals();
    const m = new T.Mesh(
      f,
      new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, roughness: 0.6 }),
    );
    m.name = 'kawatasrama';
    m.receiveShadow = true;
    G.add(m);
  }
  // ---------- galvanis: bercak kristal seng
  const galv = (() => {
    const w = 256,
      h = 256,
      [c, g] = cv(w, h),
      im = g.createImageData(w, h),
      q = (sd, r) => baku(kabur(kabur(acak(w * h, sd), w, h, r), w, h, r)),
      a1 = q(8, 2),
      a2 = q(21, 3),
      a3 = q(5, 1),
      a4 = q(33, 14),
      r = rng(19),
      S = Array.from({ length: 230 }, () => {
        const k = r();
        return [r() * w, r() * h, k < 0.3 ? 0.1 + r() * 0.1 : k < 0.42 ? -0.07 - r() * 0.05 : (r() - 0.5) * 0.035];
      });
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i++) {
        const X = x + a1[i] * 2.6,
          Y = y + a2[i] * 3.2;
        let b = 1e9,
          v = 0;
        for (const s of S) {
          let dx = Math.abs(X - s[0]),
            dy = Math.abs(Y - s[1]);
          if (dx > w / 2) dx = w - dx;
          if (dy > h / 2) dy = h - dy;
          const d = dx * dx + dy * dy * 0.8;
          if (d < b) {
            b = d;
            v = s[2];
          }
        }
        v = 186 * (1 + v * 0.24 * (1 + 0.35 * a4[i]) + 0.04 * a4[i] + 0.022 * a3[i]);
        im.data[i * 4] = v * 0.97;
        im.data[i * 4 + 1] = v;
        im.data[i * 4 + 2] = v * 1.015;
        im.data[i * 4 + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  })();
  return { LM, galv };
}

// mesh 'lampu', ditambahkan sesudah permukaan dan rumput liar
export function pasangLampu(T, { F32, LM, galv, G }) {
  {
    const g = new T.BufferGeometry();
    g.setAttribute('position', F32(LM.p, 3));
    g.setAttribute('normal', F32(LM.n, 3));
    g.setAttribute('uv', F32(LM.u, 2));
    g.setAttribute('color', F32(LM.c, 3));
    g.setIndex(LM.i);
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        map: galv,
        vertexColors: true,
        metalness: 0.35,
        roughness: 0.6,
        side: T.DoubleSide,
      }),
    );
    m.name = 'lampu';
    m.castShadow = m.receiveShadow = true;
    G.add(m);
  }
}
