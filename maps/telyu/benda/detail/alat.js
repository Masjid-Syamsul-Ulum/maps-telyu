// Alat perakit benda kecil: bahan, penampung titik (bekal.o), kisi, pipa, badan, balok, cakram, lempeng.
// jadi(nama) menutup penampung menjadi satu mesh, lalu bekal.o diganti penampung baru yang kosong.
export function alatBentuk(bekal) {
  const { T, at, UV, PI, cos, sin, G } = bekal;
  // ---------- bahan: aR = (seberapa kuat warna per buah dipakai, kasar, logam)
  const mat = new T.MeshStandardMaterial({
    map: at,
    vertexColors: true,
    roughness: 1,
    metalness: 1,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = s => {
    s.vertexShader =
      'attribute vec3 aR;varying vec2 vR;\n' +
      s.vertexShader.replace(
        '#include <color_vertex>',
        `vColor=color;vR=aR.yz;
#ifdef USE_INSTANCING_COLOR
vColor*=mix(vec3(1.),instanceColor.xyz,aR.x);
#endif`,
      );
    s.fragmentShader =
      'varying vec2 vR;\n' +
      s.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vR.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vR.y;');
  };
  // ---------- alat bangun: semua bentuk masuk ke satu kumpulan o lewat matriks M
  const baru = () => ({ p: [], n: [], u: [], c: [], r: [], i: [] });
  bekal.o = baru();
  const M = new T.Matrix4(),
    v = new T.Vector3(),
    tumpuk = [];
  const letak = (x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0) =>
      new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z),
    dalam = (m, f) => {
      tumpuk.push(M.clone());
      M.multiply(m);
      f();
      M.copy(tumpuk.pop());
    };
  const HTM = [0.018, 0.018, 0.02],
    BESI = [0.4, 0.41, 0.42],
    titik = (p, n, u, w, q) => {
      v.set(...p).applyMatrix4(M);
      bekal.o.p.push(v.x, v.y, v.z);
      v.set(...n).transformDirection(M);
      bekal.o.n.push(v.x, v.y, v.z);
      const r = UV[q.uv || 'rata'];
      bekal.o.u.push(r[0] + (r[2] - r[0]) * u[0], r[1] + (r[3] - r[1]) * u[1]);
      bekal.o.c.push(...w);
      bekal.o.r.push(q.m || 0, q.g ?? 0.55, q.l || 0);
      return bekal.o.p.length / 3 - 1;
    };
  // kisi cincin: R[i][j] titik; cincin tertutup; normal halus; tutup di ujung kalau diminta
  function kisi(P, q = {}) {
    const a = P.length,
      b = P[0].length,
      ul = q.ulang,
      N = [];
    let tanda = 0;
    const s = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]];
    for (let i = 0; i < a; i++) {
      const m = [0, 0, 0];
      for (const t of P[i]) for (let k = 0; k < 3; k++) m[k] += t[k] / b;
      for (let j = 0; j < b; j++) {
        const i0 = ul ? (i + a - 1) % a : Math.max(0, i - 1),
          i1 = ul ? (i + 1) % a : Math.min(a - 1, i + 1),
          A = s(P[i1][j], P[i0][j]),
          kel = e => s(P[e][(j + 1) % b], P[e][(j + b - 1) % b]);
        let B = kel(i);
        if (Math.hypot(...B) < 1e-6) B = kel(i < a - 1 ? i1 : i0);
        /* cincin yang menguncup jadi satu titik memakai arah tetangganya */ let n = [
          A[1] * B[2] - A[2] * B[1],
          A[2] * B[0] - A[0] * B[2],
          A[0] * B[1] - A[1] * B[0],
        ];
        const l = Math.hypot(...n) || 1;
        n = n.map(t => t / l);
        N.push(n);
        const d = s(P[i][j], m);
        tanda += n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
      }
    }
    const f = tanda < 0 ? -1 : 1,
      w = q.c || HTM,
      d0 = bekal.o.p.length / 3,
      lap = (x, y) => {
        const e = x + 1 < a ? x + 1 : 0,
          k = y + 1 < b ? y + 1 : 0,
          A = d0 + x * b + y,
          B = d0 + x * b + k,
          C = d0 + e * b + y,
          D = d0 + e * b + k;
        f > 0 ? bekal.o.i.push(A, C, B, B, C, D) : bekal.o.i.push(A, B, C, B, D, C);
      };
    for (let i = 0; i < a; i++)
      for (let j = 0; j < b; j++) {
        const n = N[i * b + j];
        titik(
          P[i][j],
          [n[0] * f, n[1] * f, n[2] * f],
          q.uv
            ? [q.uv === 'ban' ? i % 2 : i / (a - 1), q.uv === 'ban' ? j / (b - 1) : Math.abs(1 - (2 * j) / b)]
            : [0, 0],
          (q.w2 && q.w2(i, j)) || w,
          q,
        );
      }
    for (let i = 0; i < (ul ? a : a - 1); i++) for (let j = 0; j < b; j++) lap(i, j);
    if (q.tutup)
      for (const i of [0, a - 1]) {
        const A = s(P[i][1], P[i][0]),
          B = s(P[i][2 % b], P[i][0]);
        let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
        const l = Math.hypot(...n) || 1,
          luar = s(P[i][0], P[i ? a - 2 : 1][0]),
          t = n[0] * luar[0] + n[1] * luar[1] + n[2] * luar[2] < 0 ? -1 : 1;
        n = n.map(k => (k / l) * t);
        const e = P[i].map(p => titik(p, n, [0, 0], (q.w2 && q.w2(i, 0)) || w, q));
        for (let j = 1; j < b - 1; j++)
          t > 0 ? bekal.o.i.push(e[0], e[j], e[j + 1]) : bekal.o.i.push(e[0], e[j + 1], e[j]);
      }
  }
  // pipa sepanjang titik-titik; r boleh berubah
  function pipa(p, r, k = 6, q = {}) {
    const a = p.length,
      ul = q.ulang,
      P = [];
    let N = null;
    const s = (x, y) => {
        const d = [x[0] - y[0], x[1] - y[1], x[2] - y[2]],
          l = Math.hypot(...d) || 1;
        return d.map(t => t / l);
      },
      X = (A, B) => [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
    for (let i = 0; i < a; i++) {
      const t = s(p[ul ? (i + 1) % a : Math.min(a - 1, i + 1)], p[ul ? (i + a - 1) % a : Math.max(0, i - 1)]);
      if (!N) N = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const d = N[0] * t[0] + N[1] * t[1] + N[2] * t[2];
      N = [N[0] - t[0] * d, N[1] - t[1] * d, N[2] - t[2] * d];
      const l = Math.hypot(...N);
      N = N.map(e => e / l);
      const B = X(t, N),
        e = Array.isArray(r) ? r[i] : r,
        cin = [];
      for (let j = 0; j < k; j++) {
        const w = (j / k) * 2 * PI + (q.putar || 0),
          C = cos(w) * e,
          S = sin(w) * e * (q.pipih || 1);
        cin.push([p[i][0] + N[0] * C + B[0] * S, p[i][1] + N[1] * C + B[1] * S, p[i][2] + N[2] * C + B[2] * S]);
      }
      P.push(cin);
    }
    kisi(P, q);
  }
  // badan cangkang di bidang x-y: [x,y,lebar,tinggi]; penampang elips pejal
  function badan(p, k = 10, q = {}) {
    const e = 2 / (q.e || 2.6),
      P = p.map((s, i) => {
        const A = p[Math.max(0, i - 1)],
          B = p[Math.min(p.length - 1, i + 1)],
          l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1,
          t = [(B[0] - A[0]) / l, (B[1] - A[1]) / l],
          r = [];
        for (let j = 0; j < k; j++) {
          const w = ((j + 0.5) / k) * 2 * PI,
            C = cos(w),
            S = sin(w),
            z = (s[2] / 2) * Math.sign(C) * Math.abs(C) ** e,
            h = (s[3] / 2) * Math.sign(S) * Math.abs(S) ** e;
          r.push([s[0] - t[1] * h, s[1] + t[0] * h, z + (s[4] || 0)]);
        }
        return r;
      });
    kisi(P, { tutup: true, ...q });
  }
  // putaran pada sumbu y: [jari, y]
  const putar = (p, k = 12, q = {}) =>
    kisi(
      p.map(([r, y]) => Array.from({ length: k }, (_, j) => [cos((j / k) * 2 * PI) * r, y, sin((j / k) * 2 * PI) * r])),
      q,
    );
  function balok(x, y, z, w, h, d, q = {}) {
    const W = w / 2,
      H = h / 2,
      D = d / 2;
    for (const [n, a, b] of [
      [
        [1, 0, 0],
        [0, 0, -1],
        [0, 1, 0],
      ],
      [
        [-1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, -1],
      ],
      [
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1],
      ],
      [
        [0, 0, 1],
        [1, 0, 0],
        [0, 1, 0],
      ],
      [
        [0, 0, -1],
        [-1, 0, 0],
        [0, 1, 0],
      ],
    ]) {
      const e = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([s, t], i) =>
        titik(
          [
            x + (n[0] + a[0] * s + b[0] * t) * W,
            y + (n[1] + a[1] * s + b[1] * t) * H,
            z + (n[2] + a[2] * s + b[2] * t) * D,
          ],
          n,
          [(s + 1) / 2, (1 - t) / 2],
          q.c || HTM,
          q,
        ),
      );
      bekal.o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    }
  }
  // cakram menghadap +z, muka bergambar dan punggung polos
  function cakram(r, q = {}, k = 24, punggung) {
    for (const s of punggung ? [1, -1] : [1]) {
      const p = s > 0 ? q : { ...punggung },
        e = [titik([0, 0, 0.004 * s], [0, 0, s], [0.5, 0.5], p.c || [1, 1, 1], p)];
      for (let j = 0; j <= k; j++) {
        const w = (j / k) * 2 * PI;
        e.push(
          titik(
            [cos(w) * r, sin(w) * r, 0.004 * s],
            [0, 0, s],
            [0.5 + cos(w) * 0.49, 0.5 - sin(w) * 0.49],
            p.c || [1, 1, 1],
            p,
          ),
        );
      }
      for (let j = 1; j <= k; j++) s > 0 ? bekal.o.i.push(e[0], e[j], e[j + 1]) : bekal.o.i.push(e[0], e[j + 1], e[j]);
    }
  }
  const lempeng = (w, h, q, z = 0, s = 1) => {
    const e = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) =>
      titik([((a * w) / 2) * s, (b * h) / 2, z], [0, 0, s], [(a + 1) / 2, (1 - b) / 2], q.c || [1, 1, 1], q),
    );
    bekal.o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
  };
  const jadi = (nama, jumlah) => {
    const b = new T.BufferGeometry(),
      F = (a, n) => new T.Float32BufferAttribute(a, n);
    b.setAttribute('position', F(bekal.o.p, 3));
    b.setAttribute('normal', F(bekal.o.n, 3));
    b.setAttribute('uv', F(bekal.o.u, 2));
    b.setAttribute('color', F(bekal.o.c, 3));
    b.setAttribute('aR', F(bekal.o.r, 3));
    b.setIndex(bekal.o.i);
    const m = jumlah ? new T.InstancedMesh(b, mat, jumlah) : new T.Mesh(b, mat);
    m.name = nama;
    m.castShadow = m.receiveShadow = true;
    G.add(m);
    bekal.o = baru();
    return m;
  };
  const lingkar = (x, y, r, n, z = 0) =>
    Array.from({ length: n }, (_, i) => [x + cos((i / n) * 2 * PI) * r, y + sin((i / n) * 2 * PI) * r, z]);
  const KARET = [0.022, 0.022, 0.023],
    PLASTIK = { c: [0.024, 0.024, 0.026], g: 0.6 },
    CAT = { c: HTM, g: 0.42 };

  return {
    kisi,
    pipa,
    lingkar,
    KARET,
    dalam,
    letak,
    balok,
    badan,
    HTM,
    cakram,
    BESI,
    titik,
    PLASTIK,
    CAT,
    putar,
    M,
    lempeng,
    jadi,
  };
}
