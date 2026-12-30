// Benda-benda kecil di parkiran TULT: rak sepeda, sepeda, rambu, kerucut, pembatas, skuter, pagar geser, lampu taman.
// Letaknya dibaca dari rekaman (meter, kerangka yang sama dengan ground.js); semua bentuk dan gambarnya dibuat di sini.
// Tanpa merek, tanpa nomor polisi, tanpa tulisan. Satu bahan untuk semuanya: warna, kasar, dan logam disimpan per titik sudut.
// selatan:true = letak benda di ujung selatan mengikuti ukuran ulang (pasangannya: ground(T,{selatan:true})).
import { KENDARAAN } from './kendaraan.js';
export function detail(T, { aniso = 8, pita = true, selatan = false } = {}) {
  const G = new T.Group(),
    PI = Math.PI,
    cos = Math.cos,
    sin = Math.sin;
  G.name = 'detail';
  let sd = 5;
  const R = (a = 0, b = 1) => {
    sd = Math.imul(sd ^ (sd >>> 15), 1 | sd);
    sd ^= sd + Math.imul(sd ^ (sd >>> 7), 61 | sd);
    return a + (b - a) * (((sd ^ (sd >>> 14)) >>> 0) / 4294967296);
  };
  // ---------- gambar kecil 512 x 512: muka rambu, pelat lapuk, kembang ban, garis merah putih
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d', { willReadFrequently: true }),
    K = (x, y, w, h, f) => {
      g.fillStyle = f;
      g.fillRect(x, y, w, h);
    };
  K(0, 0, 512, 512, '#fff');
  const lapuk = (x, y, w, h, n, kuat) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = R() < 0.6 ? `rgba(70,62,50,${R(0.02, 0.1) * kuat})` : `rgba(255,255,255,${R(0.03, 0.1) * kuat})`;
      g.beginPath();
      g.ellipse(x + R(0, w), y + R(0, h), R(1, 9), R(1, 14), R(0, 3), 0, 7);
      g.fill();
    }
    for (let i = 0; i < n / 7; i++) {
      g.fillStyle = `rgba(60,48,34,${R(0.05, 0.18) * kuat})`;
      const X = x + R(0, w),
        Y = y + R(0, h * 0.6);
      g.fillRect(X, Y, R(0.6, 2), R(6, h * 0.4));
    }
  };
  const di = (x, y, w, h, f) => {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    f();
    g.restore();
  };
  // kembang ban
  di(64, 0, 64, 64, () => {
    K(64, 0, 64, 64, '#5b5b5b');
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        K(64 + i * 16 + (j % 2) * 7 - 3, j * 16 + 2, 11, 12, j === 1 || j === 2 ? '#a9a9a9' : '#8d8d8d');
  });
  // dilarang masuk (cakram), dilarang masuk di pelat putih, panah biru
  di(128, 0, 128, 128, () => {
    K(128, 0, 128, 128, '#c4101f');
    K(148, 52, 88, 24, '#f1efec');
    g.strokeStyle = '#eceae6';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(192, 64, 60, 0, 7);
    g.stroke();
    lapuk(128, 0, 128, 128, 60, 0.7);
  });
  di(256, 0, 128, 128, () => {
    K(256, 0, 128, 128, '#eceae4');
    g.fillStyle = '#c01020';
    g.beginPath();
    g.arc(320, 64, 54, 0, 7);
    g.fill();
    K(283, 53, 74, 22, '#f1efec');
    lapuk(256, 0, 128, 128, 50, 0.8);
  });
  di(384, 0, 128, 128, () => {
    K(384, 0, 128, 128, '#1667b0');
    g.fillStyle = '#f2f4f5';
    g.beginPath();
    for (const [x, y] of [
      [-42, -9],
      [8, -9],
      [8, -30],
      [45, 0],
      [8, 30],
      [8, 9],
      [-42, 9],
    ])
      g.lineTo(448 + x, 64 + y);
    g.fill();
    g.strokeStyle = '#e8edf0';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(448, 64, 60, 0, 7);
    g.stroke();
    lapuk(384, 0, 128, 128, 50, 0.7);
  });
  // pelat putih abu lapuk (papan berdiri), garis serong merah putih, papan larangan bergambar saja
  di(0, 64, 96, 160, () => {
    K(0, 64, 96, 160, '#cfd0ca');
    lapuk(0, 64, 96, 160, 60, 0.35);
  });
  // pita pembatas kuning hitam
  di(96, 164, 160, 16, () => {
    K(96, 164, 160, 16, '#d9ab12');
    g.fillStyle = '#26241c';
    for (let i = -1; i < 11; i++) {
      g.beginPath();
      g.moveTo(96 + i * 16, 180);
      g.lineTo(103 + i * 16, 180);
      g.lineTo(111 + i * 16, 164);
      g.lineTo(104 + i * 16, 164);
      g.fill();
    }
  });
  di(96, 128, 160, 32, () => {
    K(96, 128, 160, 32, '#e9e6df');
    g.fillStyle = '#bb1a1c';
    for (let i = -1; i < 6; i++) {
      g.beginPath();
      g.moveTo(96 + i * 32, 160);
      g.lineTo(112 + i * 32, 160);
      g.lineTo(128 + i * 32, 128);
      g.lineTo(112 + i * 32, 128);
      g.fill();
    }
    lapuk(96, 128, 160, 32, 50, 1);
  });
  di(256, 128, 256, 192, () => {
    K(256, 128, 256, 192, '#e8e2dc');
    K(262, 134, 244, 48, '#c98d92');
    K(262, 282, 244, 30, '#a9a39c');
    for (let i = 0; i < 4; i++) {
      const x = 292 + i * 61;
      g.strokeStyle = '#5b5552';
      g.lineWidth = 7;
      g.beginPath();
      if (i === 0) {
        g.moveTo(x - 13, 236);
        g.lineTo(x + 13, 236);
      } else if (i === 1) {
        g.moveTo(x, 222);
        g.lineTo(x, 250);
      } else if (i === 2) g.arc(x, 236, 9, 0, 5);
      else {
        g.moveTo(x - 9, 246);
        g.lineTo(x + 9, 226);
      }
      g.stroke();
      g.strokeStyle = '#b03a40';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, 236, 24, 0, 7);
      g.moveTo(x - 17, 219);
      g.lineTo(x + 17, 253);
      g.stroke();
    }
    lapuk(256, 128, 256, 192, 60, 0.8);
  });
  // beton kasar, cat luntur untuk plastik
  di(0, 256, 128, 128, () => {
    K(0, 256, 128, 128, '#cfcac0');
    lapuk(0, 256, 128, 128, 420, 1.5);
  });
  const at = new T.CanvasTexture(c);
  at.flipY = false;
  at.colorSpace = T.SRGBColorSpace;
  at.anisotropy = Math.min(4, aniso);
  const UV = {
    rata: [32, 32, 32, 32],
    ban: [64, 0, 128, 64],
    masuk: [128, 0, 256, 128],
    masuk2: [256, 0, 384, 128],
    biru: [384, 0, 512, 128],
    pelat: [2, 66, 94, 222],
    loreng: [98, 130, 254, 158],
    papan: [257, 129, 511, 319],
    pita: [98, 165, 254, 179],
    beton: [2, 258, 126, 382],
  };
  for (const k in UV) UV[k] = UV[k].map(v => v / 512);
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
  let o = baru();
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
      o.p.push(v.x, v.y, v.z);
      v.set(...n).transformDirection(M);
      o.n.push(v.x, v.y, v.z);
      const r = UV[q.uv || 'rata'];
      o.u.push(r[0] + (r[2] - r[0]) * u[0], r[1] + (r[3] - r[1]) * u[1]);
      o.c.push(...w);
      o.r.push(q.m || 0, q.g ?? 0.55, q.l || 0);
      return o.p.length / 3 - 1;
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
      d0 = o.p.length / 3,
      lap = (x, y) => {
        const e = x + 1 < a ? x + 1 : 0,
          k = y + 1 < b ? y + 1 : 0,
          A = d0 + x * b + y,
          B = d0 + x * b + k,
          C = d0 + e * b + y,
          D = d0 + e * b + k;
        f > 0 ? o.i.push(A, C, B, B, C, D) : o.i.push(A, B, C, B, D, C);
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
        for (let j = 1; j < b - 1; j++) t > 0 ? o.i.push(e[0], e[j], e[j + 1]) : o.i.push(e[0], e[j + 1], e[j]);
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
      o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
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
      for (let j = 1; j <= k; j++) s > 0 ? o.i.push(e[0], e[j], e[j + 1]) : o.i.push(e[0], e[j + 1], e[j]);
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
    o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
  };
  const jadi = (nama, jumlah) => {
    const b = new T.BufferGeometry(),
      F = (a, n) => new T.Float32BufferAttribute(a, n);
    b.setAttribute('position', F(o.p, 3));
    b.setAttribute('normal', F(o.n, 3));
    b.setAttribute('uv', F(o.u, 2));
    b.setAttribute('color', F(o.c, 3));
    b.setAttribute('aR', F(o.r, 3));
    b.setIndex(o.i);
    const m = jumlah ? new T.InstancedMesh(b, mat, jumlah) : new T.Mesh(b, mat);
    m.name = nama;
    m.castShadow = m.receiveShadow = true;
    G.add(m);
    o = baru();
    return m;
  };
  const lingkar = (x, y, r, n, z = 0) =>
    Array.from({ length: n }, (_, i) => [x + cos((i / n) * 2 * PI) * r, y + sin((i / n) * 2 * PI) * r, z]);
  const KARET = [0.022, 0.022, 0.023],
    PLASTIK = { c: [0.024, 0.024, 0.026], g: 0.6 },
    CAT = { c: HTM, g: 0.42 };
  // ---------- sepeda gunung: x maju, y atas, titik nol di tanah tengah antara dua roda
  function sepeda({ rangka, aksen, velg = [0.03, 0.03, 0.032], garpu = HTM, belok = 0 }) {
    const B = [-0.1, 0.305],
      kr = { c: rangka, g: 0.34, l: 0.15 },
      A = [-0.545, 0.348],
      D = [0.555, 0.348];
    const roda = (x, y, depan) => {
      pipa(lingkar(x, y, 0.322, 24), 0.026, 6, { ulang: true, c: [0.1, 0.1, 0.1], g: 0.92, uv: 'ban', pipih: 0.92 });
      pipa(lingkar(x, y, 0.287, 24), 0.012, 4, {
        ulang: true,
        c: velg,
        g: 0.4,
        l: 0.3,
        w2: i => (i % 12 < 2 ? aksen : null),
      });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * 2 * PI + 0.05,
          b = a + (i % 2 ? 0.42 : -0.42),
          z = (i & 2 ? 1 : -1) * 0.026,
          P = [x + cos(b) * 0.022, y + sin(b) * 0.022, z],
          Q = [x + cos(a) * 0.28, y + sin(a) * 0.28, 0],
          n = [-sin(a) * 0.0013, cos(a) * 0.0013];
        const e = [
          [P, 1],
          [P, -1],
          [Q, -1],
          [Q, 1],
        ].map(([p, s]) =>
          titik([p[0] + n[0] * s, p[1] + n[1] * s, p[2]], [0, 0, 1], [0, 0], [0.2, 0.2, 0.21], { g: 0.35, l: 0.8 }),
        );
        o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
      }
      pipa(
        [
          [x, y, -0.052],
          [x, y, 0.052],
        ],
        0.02,
        7,
        { tutup: true, c: HTM, g: 0.4 },
      );
      kisi(
        [
          [0.052, 0],
          [0.078, 0],
          [0.078, 0.0025],
          [0.052, 0.0025],
        ].map(([r, z]) =>
          Array.from({ length: 18 }, (_, j) => [x + cos((j / 9) * PI) * r, y + sin((j / 9) * PI) * r, -0.036 + z]),
        ),
        { ulang: true, c: [0.3, 0.31, 0.32], g: 0.35, l: 0.85 },
      );
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * PI) / 5;
        pipa(
          [
            [x, y, -0.034],
            [x + cos(a + 0.5) * 0.056, y + sin(a + 0.5) * 0.056, -0.035],
          ],
          0.0035,
          3,
          { c: HTM, g: 0.5 },
        );
      }
      if (!depan)
        dalam(letak(x, y, 0.03, 0), () => {
          for (const [r, z] of [
            [0.058, 0],
            [0.047, 0.007],
            [0.035, 0.014],
            [0.024, 0.021],
          ])
            dalam(letak(0, 0, z), () =>
              cakram(r, { c: [0.3, 0.3, 0.31], g: 0.35, l: 0.9 }, 12, { c: [0.2, 0.2, 0.2], g: 0.5, l: 0.6 }),
            );
        });
    };
    roda(A[0], A[1]);
    const st = [-0.255, 0.79],
      hb = [0.385, 0.735],
      ha = [0.345, 0.875];
    pipa(
      [
        [B[0], B[1], 0],
        [st[0], st[1], 0],
      ],
      [0.021, 0.017],
      7,
      kr,
    );
    pipa(
      [
        [B[0] + 0.01, B[1] + 0.01, 0],
        [0.13, 0.52, 0],
        [hb[0] - 0.012, hb[1] + 0.015, 0],
      ],
      [0.031, 0.034, 0.029],
      8,
      { ...kr, pipih: 0.85 },
    );
    pipa(
      [
        [st[0] + 0.012, st[1] - 0.075, 0],
        [0.05, 0.8, 0],
        [ha[0] - 0.004, ha[1] - 0.012, 0],
      ],
      [0.019, 0.022, 0.024],
      7,
      kr,
    );
    pipa(
      [
        [hb[0] + 0.006, hb[1] - 0.016, 0],
        [ha[0] - 0.004, ha[1] + 0.012, 0],
      ],
      0.027,
      8,
      { ...kr, tutup: true },
    );
    pipa(
      [
        [B[0] + 0.02, B[1] - 0.004, -0.052],
        [B[0] + 0.02, B[1] - 0.004, 0.052],
      ],
      0.026,
      8,
      { c: HTM, g: 0.4, tutup: true },
    );
    for (const s of [-1, 1]) {
      pipa(
        [
          [st[0] + 0.012, st[1] - 0.09, s * 0.018],
          [-0.36, 0.62, s * 0.045],
          [A[0] + 0.01, A[1] + 0.018, s * 0.064],
        ],
        [0.009, 0.0085, 0.008],
        5,
        kr,
      );
      pipa(
        [
          [B[0] - 0.02, B[1], s * 0.032],
          [-0.24, 0.312, s * 0.05],
          [A[0] + 0.006, A[1] - 0.004, s * 0.066],
        ],
        [0.011, 0.01, 0.009],
        5,
        kr,
      );
    }
    pipa(
      [
        [0.07, 0.47, 0.026],
        [0.2, 0.585, 0.0285],
      ],
      0.014,
      5,
      { c: aksen, g: 0.4, tutup: true, pipih: 0.5 },
    );
    pipa(
      [
        [0.07, 0.47, -0.026],
        [0.2, 0.585, -0.0285],
      ],
      0.014,
      5,
      { c: aksen, g: 0.4, tutup: true, pipih: 0.5 },
    );
    // engkol, rantai, pemindah gigi
    dalam(letak(B[0], B[1], 0.044), () => {
      cakram(0.082, { c: [0.05, 0.05, 0.052], g: 0.35, l: 0.6 }, 20, { c: HTM });
      cakram(0.045, { c: [0.012, 0.012, 0.012], g: 0.8 }, 12);
    });
    for (const s of [-1, 1]) {
      pipa(
        [
          [B[0], B[1], s * 0.066],
          [B[0] + s * 0.118, B[1] - s * 0.122, s * 0.075],
        ],
        [0.013, 0.01],
        5,
        { c: HTM, g: 0.35, l: 0.3, tutup: true },
      );
      balok(B[0] + s * 0.118, B[1] - s * 0.122, s * 0.128, 0.095, 0.02, 0.085, PLASTIK);
    }
    for (const y of [0.076, -0.076])
      pipa(
        [
          [B[0], B[1] + y, 0.046],
          [A[0], A[1] + y * 0.62, 0.046],
        ],
        0.005,
        3,
        { c: [0.1, 0.095, 0.085], g: 0.5, l: 0.7 },
      );
    pipa(
      [
        [A[0] + 0.01, A[1] - 0.03, 0.052],
        [A[0] + 0.02, A[1] - 0.1, 0.056],
        [A[0] + 0.055, A[1] - 0.165, 0.05],
      ],
      [0.013, 0.012, 0.016],
      5,
      { c: HTM, g: 0.4, l: 0.4, tutup: true },
    );
    // tiang sadel dan sadel
    pipa(
      [
        [st[0], st[1] - 0.01, 0],
        [-0.292, 0.925, 0],
      ],
      0.0135,
      7,
      { c: HTM, g: 0.35, l: 0.3 },
    );
    pipa(
      [
        [st[0] - 0.002, st[1] - 0.014, 0],
        [st[0] - 0.006, st[1] + 0.012, 0],
      ],
      0.023,
      8,
      { c: HTM, g: 0.35, tutup: true },
    );
    badan(
      [
        [-0.435, 0.955, 0.1, 0.03],
        [-0.4, 0.965, 0.148, 0.046],
        [-0.335, 0.962, 0.14, 0.048],
        [-0.27, 0.955, 0.075, 0.042],
        [-0.2, 0.957, 0.042, 0.034],
        [-0.155, 0.955, 0.03, 0.022],
      ],
      9,
      { c: [0.02, 0.02, 0.022], g: 0.5, e: 2.2 },
    );
    // kemudi, garpu, dan roda depan berputar pada sumbu kepala
    const sb = letak(hb[0], hb[1], 0, 0, Math.atan2(ha[0] - hb[0], ha[1] - hb[1]) * -1),
      mb = new T.Matrix4().makeRotationY(belok).premultiply(sb).multiply(sb.clone().invert());
    dalam(mb, () => {
      roda(D[0], D[1], true);
      const T1 = [0.405, 0.665],
        e = [D[0] - T1[0] - 0.02, D[1] - T1[1]];
      pipa(
        [
          [hb[0] + 0.01, hb[1] - 0.02, 0],
          [T1[0], T1[1] + 0.005, 0],
        ],
        0.022,
        6,
        { c: garpu, g: 0.4 },
      );
      balok(T1[0] + 0.004, T1[1] + 0.004, 0, 0.05, 0.045, 0.155, { c: garpu, g: 0.4 });
      for (const s of [-1, 1]) {
        pipa(
          [
            [T1[0], T1[1], s * 0.062],
            [T1[0] + e[0] * 0.45, T1[1] + e[1] * 0.45, s * 0.062],
          ],
          0.014,
          6,
          { c: [0.34, 0.35, 0.36], g: 0.2, l: 0.9 },
        );
        pipa(
          [
            [T1[0] + e[0] * 0.36, T1[1] + e[1] * 0.36, s * 0.062],
            [T1[0] + e[0], T1[1] + e[1], s * 0.062],
            [D[0], D[1], s * 0.058],
          ],
          [0.02, 0.018, 0.013],
          7,
          { c: garpu, g: 0.4, tutup: true },
        );
        pipa(
          [
            [T1[0] + e[0] * 0.6, T1[1] + e[1] * 0.6, s * 0.0625],
            [T1[0] + e[0] * 0.86, T1[1] + e[1] * 0.86, s * 0.0625],
          ],
          0.0195,
          7,
          { c: aksen, g: 0.4 },
        );
      }
      pipa(
        [
          [T1[0] + e[0] * 0.4, T1[1] + e[1] * 0.4 + 0.02, -0.06],
          [T1[0] + e[0] * 0.4 + 0.045, T1[1] + e[1] * 0.4 + 0.045, 0],
          [T1[0] + e[0] * 0.4, T1[1] + e[1] * 0.4 + 0.02, 0.06],
        ],
        0.012,
        4,
        { c: garpu, g: 0.4 },
      );
      pipa(
        [
          [ha[0] - 0.004, ha[1] + 0.012, 0],
          [ha[0] - 0.014, ha[1] + 0.055, 0],
        ],
        0.019,
        7,
        { c: HTM, g: 0.4, tutup: true },
      );
      pipa(
        [
          [ha[0] - 0.012, ha[1] + 0.038, 0],
          [0.415, 0.965, 0],
        ],
        [0.02, 0.019],
        6,
        { c: HTM, g: 0.35, tutup: true },
      );
      pipa(
        [
          [0.375, 0.985, -0.355],
          [0.392, 0.982, -0.2],
          [0.415, 0.966, -0.05],
          [0.415, 0.966, 0.05],
          [0.392, 0.982, 0.2],
          [0.375, 0.985, 0.355],
        ],
        [0.0112, 0.0125, 0.0158, 0.0158, 0.0125, 0.0112],
        6,
        { c: [0.026, 0.026, 0.028], g: 0.35, l: 0.2, tutup: true },
      );
      for (const s of [-1, 1]) {
        pipa(
          [
            [0.387, 0.983, s * 0.225],
            [0.376, 0.985, s * 0.35],
          ],
          0.0165,
          7,
          { c: KARET, g: 0.85, tutup: true },
        );
        balok(0.41, 0.968, s * 0.185, 0.04, 0.024, 0.045, CAT);
        pipa(
          [
            [0.425, 0.966, s * 0.19],
            [0.452, 0.952, s * 0.225],
            [0.44, 0.95, s * 0.3],
          ],
          [0.007, 0.006, 0.005],
          4,
          { c: HTM, g: 0.35, l: 0.4 },
        );
        pipa(
          [
            [0.43, 0.966, s * 0.17],
            [0.53, 0.93, s * 0.08],
            [0.525, 0.84, s * 0.02],
            [0.42, 0.74, s * 0.03],
          ],
          0.0028,
          3,
          CAT,
        );
      }
      dalam(letak(0.385, 0.995, -0.115, 0, 0.3), () =>
        putar(
          [
            [0.0, 0.045],
            [0.02, 0.04],
            [0.028, 0.02],
            [0.026, 0],
          ],
          9,
          { c: [0.012, 0.012, 0.013], g: 0.25 },
        ),
      );
    });
    // standar samping
    pipa(
      [
        [-0.2, 0.29, -0.05],
        [-0.235, 0.015, -0.19],
      ],
      0.0085,
      5,
      { c: HTM, g: 0.4, tutup: true },
    );
  }
  // ---------- skuter listrik pendek yang berjajar di menara: sepatbor pucat, kotak badan ungu, jok tebal hitam, rak belakang
  const sepatbor = (x, y, r, a0, a1, b, w, q, n = 9) =>
    kisi(
      Array.from({ length: n }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / (n - 1);
        return Array.from({ length: 8 }, (_, j) => {
          const t = (j / 7 - 0.5) * 2.6,
            e = r - 0.04 * (1 - cos(t));
          return [x + cos(a) * e, y + sin(a) * e, (sin(t) * w) / 1.93];
        });
      }),
      q,
    );
  function skuter() {
    const U = { m: 1, c: [1, 1, 1], g: 0.34, l: 0.05, e: 5 },
      L = { c: [0.54, 0.5, 0.62], g: 0.42 },
      A = { c: [0.36, 0.385, 0.41], g: 0.5 },
      H = { c: [0.017, 0.017, 0.019], g: 0.55 },
      Y = 0.165;
    for (const x of [-0.54, 0.54]) {
      pipa(lingkar(x, Y, 0.12, 18), 0.045, 7, { ulang: true, c: KARET, g: 0.88 });
      pipa(lingkar(x, Y, 0.08, 16), 0.013, 4, { ulang: true, c: [0.42, 0.42, 0.44], g: 0.4, l: 0.5, pipih: 1.7 });
      pipa(
        [
          [x, Y, -0.052],
          [x, Y, 0.052],
        ],
        x < 0 ? 0.066 : 0.03,
        9,
        { tutup: true, c: [0.3, 0.3, 0.32], g: 0.42, l: 0.6 },
      );
      for (let i = 0; i < 5; i++)
        dalam(letak(x, Y, 0, 0, (i * 2 * PI) / 5 + 0.3), () =>
          balok(0.052, 0, 0, 0.066, 0.028, 0.03, { c: [0.4, 0.4, 0.42], g: 0.4, l: 0.5 }),
        );
    }
    sepatbor(0.54, Y, 0.212, -0.3, 2.75, 1, 0.066, L, 11);
    sepatbor(-0.54, Y, 0.205, 0.35, 3.05, 1, 0.064, H, 8);
    for (const e of [-1, 1]) {
      pipa(
        [
          [0.54, Y, e * 0.076],
          [0.478, 0.42, e * 0.07],
        ],
        [0.017, 0.021],
        6,
        L,
      );
      balok(0.1, 0.175, e * 0.128, 0.5, 0.095, 0.014, A);
      pipa(
        [
          [-0.54, 0.17, e * 0.092],
          [-0.45, 0.4, e * 0.115],
        ],
        0.015,
        5,
        { c: [0.05, 0.05, 0.052], g: 0.45, l: 0.4 },
      );
    }
    badan(
      [
        [0.488, 0.375, 0.16, 0.05],
        [0.48, 0.44, 0.21, 0.09],
        [0.455, 0.55, 0.23, 0.115],
        [0.425, 0.65, 0.2, 0.1],
        [0.405, 0.715, 0.13, 0.05],
      ],
      10,
      { ...L, e: 3, w2: (i, j) => (j < 5 ? H.c : i > 1 ? [0.36, 0.29, 0.55] : null) },
    );
    pipa(
      [
        [0.478, 0.565, 0],
        [0.527, 0.572, 0],
      ],
      [0.052, 0.046],
      12,
      { c: HTM, g: 0.35, tutup: true },
    );
    dalam(letak(0.531, 0.5725, 0, PI / 2), () => cakram(0.04, { c: [0.9, 0.92, 0.95], g: 0.12 }, 14));
    pipa(
      [
        [0.425, 0.66, 0],
        [0.345, 0.905, 0],
      ],
      [0.03, 0.024],
      7,
      H,
    );
    badan(
      [
        [0.372, 0.865, 0.09, 0.05],
        [0.345, 0.915, 0.15, 0.075],
        [0.318, 0.952, 0.12, 0.035],
      ],
      8,
      H,
    );
    pipa(
      [
        [0.268, 0.945, -0.315],
        [0.318, 0.945, -0.17],
        [0.338, 0.93, 0],
        [0.318, 0.945, 0.17],
        [0.268, 0.945, 0.315],
      ],
      0.0105,
      6,
      { c: HTM, g: 0.35 },
    );
    for (const e of [-1, 1]) {
      pipa(
        [
          [0.306, 0.945, e * 0.2],
          [0.267, 0.945, e * 0.325],
        ],
        0.0165,
        6,
        { c: KARET, g: 0.85, tutup: true },
      );
      pipa(
        [
          [0.338, 0.938, e * 0.15],
          [0.362, 0.932, e * 0.2],
          [0.322, 0.932, e * 0.305],
        ],
        0.005,
        4,
        { c: BESI, g: 0.3, l: 0.8 },
      );
    }
    badan(
      [
        [0.335, 0.215, 0.23, 0.04],
        [0.392, 0.3, 0.25, 0.06],
        [0.415, 0.45, 0.23, 0.055],
        [0.405, 0.62, 0.17, 0.05],
      ],
      8,
      H,
    );
    badan(
      [
        [0.37, 0.205, 0.2, 0.04],
        [0.24, 0.203, 0.255, 0.05],
        [0.0, 0.203, 0.255, 0.055],
        [-0.1, 0.215, 0.23, 0.055],
      ],
      8,
      { ...H, e: 4 },
    );
    badan(
      [
        [-0.055, 0.26, 0.21, 0.1],
        [-0.12, 0.3, 0.255, 0.23],
        [-0.3, 0.325, 0.27, 0.27],
        [-0.46, 0.37, 0.24, 0.19],
        [-0.58, 0.41, 0.18, 0.09],
      ],
      10,
      H,
    );
    badan(
      [
        [-0.085, 0.505, 0.2, 0.1],
        [-0.115, 0.51, 0.262, 0.185],
        [-0.3, 0.518, 0.272, 0.195],
        [-0.45, 0.53, 0.245, 0.165],
        [-0.495, 0.535, 0.19, 0.09],
      ],
      12,
      U,
    );
    for (const e of [-1, 1]) balok(-0.29, 0.548, e * 0.136, 0.17, 0.03, 0.004, { c: [0.46, 0.44, 0.55], g: 0.5 });
    badan(
      [
        [-0.045, 0.64, 0.16, 0.045],
        [-0.075, 0.648, 0.235, 0.085],
        [-0.27, 0.652, 0.258, 0.095],
        [-0.44, 0.66, 0.248, 0.092],
        [-0.505, 0.662, 0.17, 0.05],
      ],
      10,
      { ...H, e: 4.2, g: 0.62 },
    );
    pipa(
      [
        [-0.44, 0.468, 0.118],
        [-0.7, 0.488, 0.112],
        [-0.765, 0.492, 0.06],
        [-0.765, 0.492, -0.06],
        [-0.7, 0.488, -0.112],
        [-0.44, 0.468, -0.118],
      ],
      0.0115,
      5,
      { c: [0.03, 0.03, 0.032], g: 0.4, l: 0.3 },
    );
    balok(-0.6, 0.482, 0, 0.26, 0.01, 0.2, H);
    balok(-0.778, 0.462, 0, 0.018, 0.04, 0.12, { c: [0.42, 0.012, 0.015], g: 0.22 });
    pipa(
      [
        [-0.08, 0.18, 0.085],
        [-0.13, 0.015, 0.205],
      ],
      0.0095,
      5,
      { c: HTM, g: 0.5 },
    );
  }
  // ---------- sepeda motor bebek sederhana untuk lahan motor di selatan (hanya dilihat dari jauh)
  function motor() {
    const cat = { m: 1, c: [1, 1, 1], g: 0.32, l: 0.05 },
      k = 6;
    for (const x of [-0.62, 0.62]) {
      pipa(lingkar(x, 0.27, 0.225, 10), 0.045, 4, { ulang: true, c: KARET, g: 0.9 });
      pipa(
        [
          [x, 0.27, -0.02],
          [x, 0.27, 0.02],
        ],
        0.17,
        8,
        { tutup: true, c: [0.12, 0.12, 0.13], g: 0.5, l: 0.4 },
      );
    }
    for (const e of [-1, 1])
      pipa(
        [
          [0.62, 0.27, e * 0.072],
          [0.5, 0.6, e * 0.066],
        ],
        0.019,
        3,
        { c: [0.1, 0.1, 0.11], g: 0.4, l: 0.4 },
      );
    badan(
      [
        [0.3, 0.33, 0.26, 0.05],
        [0.4, 0.45, 0.34, 0.1],
        [0.44, 0.62, 0.36, 0.13],
        [0.4, 0.8, 0.28, 0.12],
        [0.36, 0.92, 0.19, 0.1],
      ],
      k,
      cat,
    );
    balok(0.46, 0.8, 0, 0.1, 0.13, 0.17, { c: [0.72, 0.74, 0.78], g: 0.2 });
    pipa(
      [
        [0.26, 1.04, -0.34],
        [0.32, 1.02, 0],
        [0.26, 1.04, 0.34],
      ],
      0.014,
      3,
      { c: HTM, g: 0.35 },
    );
    badan(
      [
        [0.33, 0.3, 0.22, 0.05],
        [0.0, 0.3, 0.3, 0.08],
        [-0.16, 0.32, 0.26, 0.08],
      ],
      5,
      { ...PLASTIK, e: 4 },
    );
    badan(
      [
        [-0.08, 0.4, 0.2, 0.12],
        [-0.2, 0.52, 0.3, 0.34],
        [-0.5, 0.62, 0.28, 0.24],
        [-0.84, 0.72, 0.13, 0.09],
      ],
      k,
      cat,
    );
    badan(
      [
        [-0.02, 0.755, 0.16, 0.05],
        [-0.24, 0.775, 0.28, 0.1],
        [-0.56, 0.82, 0.27, 0.1],
        [-0.8, 0.84, 0.15, 0.05],
      ],
      k,
      { c: [0.017, 0.017, 0.018], g: 0.55 },
    );
    balok(-0.36, 0.33, 0.02, 0.34, 0.17, 0.18, { c: [0.035, 0.035, 0.038], g: 0.6 });
    pipa(
      [
        [-0.16, 0.24, -0.1],
        [-0.7, 0.32, -0.13],
      ],
      0.045,
      5,
      { c: [0.09, 0.09, 0.095], g: 0.4, l: 0.5, tutup: true },
    );
  }
  // ---------- rak sepeda: pasangan pipa bengkok hitam tegak lurus kanstin, dua rel di tanah
  const RA = [475 / 32 - 22, 1103 / 32 - 24],
    RB = [1035 / 32 - 22, 1038 / 32 - 24],
    RL = Math.hypot(RB[0] - RA[0], RB[1] - RA[1]),
    ru = [(RB[0] - RA[0]) / RL, (RB[1] - RA[1]) / RL],
    RY = Math.atan2(-ru[1], ru[0]),
    rk = letak(RA[0], 0, RA[1], RY); // x = sepanjang kanstin, z = ke arah petak
  M.identity();
  dalam(rk, () => {
    for (const [a, b] of [
      [14.75, 17.28],
      [10.95, 14.25],
    ]) {
      for (const z of [0.13, 0.8])
        pipa(
          [
            [a - 0.06, 0.016, z],
            [b + 0.06, 0.016, z],
          ],
          0.0135,
          5,
          { ...CAT, tutup: true },
        );
      for (let f = a; f < b + 0.01; f += 0.316)
        for (const e of [-0.038, 0.038]) {
          const m = R(-0.012, 0.012),
            x = f + e + R(-0.004, 0.004),
            t = 0.455 + R(-0.008, 0.008);
          pipa(
            [
              [x, 0.0, 0.13],
              [x + m * 0.6, 0.3, 0.13],
              [x + m, 0.385, 0.15],
              [x + m, t - 0.018, 0.2],
              [x + m, t, 0.275],
              [x + m, t + 0.006, 0.46],
              [x + m, t, 0.655],
              [x + m, t - 0.018, 0.73],
              [x + m * 0.8, 0.385, 0.78],
              [x + m * 0.5, 0.3, 0.8],
              [x, 0.0, 0.8],
            ],
            0.0112,
            5,
            { c: HTM, g: 0.42 },
          );
        }
    }
  });
  const parkirSepeda = (f, d, ry, miring, q) =>
    dalam(rk, () => dalam(letak(f, 0, d, PI / 2 + ry, 0), () => dalam(letak(0, 0, 0, 0, 0, miring), () => sepeda(q))));
  parkirSepeda(14.1, 1.02, 0.1, 0.07, {
    rangka: [0.012, 0.026, 0.029],
    aksen: [0.36, 0.04, 0.022],
    velg: [0.028, 0.028, 0.03],
    belok: 0.28,
  });
  parkirSepeda(13.42, 1.0, -0.05, 0.08, {
    rangka: [0.58, 0.58, 0.56],
    aksen: [0.5, 0.155, 0.03],
    velg: [0.05, 0.05, 0.052],
    garpu: [0.03, 0.03, 0.032],
    belok: -0.32,
  });
  parkirSepeda(16.68, 0.98, 0.16, 0.07, { rangka: [0.022, 0.022, 0.024], aksen: [0.3, 0.085, 0.04], belok: 0.42 });
  // ---------- papan berdiri: tiang hitam, dua pelat abu putih, kaki H dengan pemberat beton, pita kuning di antaranya
  const batu = (x, y, z, w, h, d, r, c = [0.5, 0.485, 0.45]) =>
    dalam(letak(x, y, z, r, R(-0.06, 0.06), R(-0.06, 0.06)), () => {
      const J = () => R(-0.1, 0.1),
        P = [-1, 1].flatMap(a =>
          [0, 1].flatMap(b =>
            [-1, 1].map(e => [((a + J()) * w) / 2, (b + (b ? J() * 0.7 : 0)) * h, ((e + J()) * d) / 2]),
          ),
        ),
        q = { uv: 'beton', g: 0.95, c: c.map(v => v * R(0.9, 1.08)) };
      for (const f of [
        [0, 1, 3, 2],
        [4, 6, 7, 5],
        [2, 3, 7, 6],
        [1, 5, 7, 3],
        [0, 2, 6, 4],
      ]) {
        const [A, B, C] = f.map(k => P[k]),
          e1 = B.map((v, k) => v - A[k]),
          e2 = C.map((v, k) => v - A[k]);
        let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        const l = Math.hypot(...n) || 1,
          m = f.reduce((t, k) => t.map((v, i) => v + P[k][i] / 4), [0, -h / 2, 0]),
          t = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? -1 : 1;
        n = n.map(v => (v / l) * t);
        const e = f.map((k, i) =>
          titik(
            P[k],
            n,
            [
              [0.02, 0.02],
              [0.6, 0.02],
              [0.6, 0.5],
              [0.02, 0.5],
            ][i],
            q.c,
            q,
          ),
        );
        t > 0 ? o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]) : o.i.push(e[0], e[2], e[1], e[0], e[3], e[2]);
      }
    });
  const papan = (x, z, ry, lilit) =>
    dalam(letak(x, 0, z, ry), () => {
      balok(0, 0.98, 0, 0.045, 1.82, 0.045, CAT);
      for (const s of [-1, 1]) {
        balok(s * 0.17, 0.085, 0, 0.05, 0.045, 0.52, CAT);
        for (const e of [-1, 1]) balok(s * 0.17, 0.034, e * 0.235, 0.055, 0.068, 0.05, CAT);
        dalam(letak(s * 0.147, 1.36, 0), () => {
          lempeng(0.244, 0.94, { uv: 'pelat', g: 0.7 }, 0.008);
          lempeng(0.244, 0.94, { uv: 'pelat', g: 0.7 }, -0.008, -1);
        });
        balok(s * 0.281, 1.36, 0, 0.026, 0.98, 0.03, CAT);
      }
      for (const y of [0.875, 1.845]) balok(0, y, 0, 0.588, 0.026, 0.03, CAT);
      balok(0, 0.085, 0, 0.36, 0.045, 0.05, CAT);
      if (lilit) {
        batu(0.0, 0.105, 0.0, 0.42, 0.19, 0.31, 0.06, [0.44, 0.46, 0.41]);
        dalam(letak(0.03, 0.36, 0.01, 0.3, 0.05), () =>
          badan(
            [
              [-0.15, 0, 0.12, 0.07],
              [-0.125, 0.004, 0.19, 0.125],
              [-0.03, 0.008, 0.225, 0.15],
              [0.08, 0.004, 0.215, 0.14],
              [0.135, -0.002, 0.15, 0.095],
              [0.155, -0.004, 0.08, 0.05],
            ],
            9,
            { c: [0.62, 0.57, 0.47], g: 0.95, uv: 'beton', e: 2.5 },
          ),
        );
      } else {
        batu(-0.11, 0.105, 0.05, 0.21, 0.145, 0.24, 0.25, [0.36, 0.32, 0.28]);
        batu(0.12, 0.105, -0.03, 0.22, 0.125, 0.24, -0.3);
        batu(0.02, 0.24, 0.04, 0.25, 0.135, 0.2, 0.5, [0.58, 0.56, 0.51]);
      }
      // tali pita yang diikat di tiang: gulungan, simpul, dan ujung yang menjuntai
      const K = { uv: 'pita', c: [1, 1, 1], g: 0.5 },
        tali = (p, r = 0.0075) =>
          pipa(p, r, 4, { c: [0.6, 0.44, 0.035], g: 0.55, pipih: 0.45, w2: i => (i % 2 ? [0.05, 0.046, 0.03] : null) });
      for (let i = 0; i < 3; i++) {
        const y = 0.775 + i * 0.022,
          e = R(-0.01, 0.01);
        pipa(
          [
            [0.03, y, 0.03],
            [-0.03, y + e, 0.031],
            [-0.031, y - e, -0.03],
            [0.031, y + e, -0.031],
          ],
          0.0125,
          4,
          { ulang: true, c: [0.66, 0.5, 0.04], g: 0.55 },
        );
      }
      tali(
        [
          [0.0, 0.8, 0.036],
          [0.045, 0.815, 0.06],
          [0.085, 0.835, 0.055],
          [0.06, 0.8, 0.052],
          [0.01, 0.79, 0.04],
        ],
        0.01,
      );
      tali([
        [0.01, 0.79, 0.036],
        [0.045, 0.74, 0.05],
        [0.052, 0.66, 0.046],
        [0.04, 0.59, 0.045],
        [0.048, 0.55, 0.044],
      ]);
      tali([
        [-0.01, 0.79, 0.036],
        [-0.045, 0.755, 0.05],
        [-0.04, 0.7, 0.047],
        [-0.055, 0.665, 0.045],
      ]);
      if (lilit) {
        tali(
          [
            [-0.028, 1.71, 0.03],
            [-0.075, 1.74, 0.03],
            [-0.085, 1.7, 0.03],
            [-0.05, 1.665, 0.032],
            [-0.03, 1.69, 0.034],
          ],
          0.012,
        );
        tali([
          [-0.075, 1.68, 0.024],
          [-0.085, 1.62, 0.022],
          [-0.055, 1.55, 0.024],
          [-0.045, 1.45, 0.024],
          [-0.04, 1.36, 0.026],
        ]);
        tali([
          [0.03, 1.66, 0.03],
          [0.052, 1.6, 0.026],
          [0.07, 1.5, 0.022],
          [0.066, 1.38, 0.022],
          [0.075, 1.26, 0.022],
        ]);
      }
    });
  const DIRI = [
    [7.85, 12.75, 2.45, 1],
    [2.25, 13.3, 2.9],
    [12.8, -52.5, -0.25],
  ];
  DIRI.forEach(q => papan(...q));
  // pita kuning hitam terentang hampir lurus di antara dua papan, terpuntir pelan
  if (pita) {
    const A = DIRI[0],
      B = DIRI[1],
      P = [],
      n = 30;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = A[0] + (B[0] - A[0]) * t,
        z = A[1] + (B[1] - A[1]) * t,
        y = 0.8 - 0.11 * 4 * t * (1 - t),
        w = t * 15 + 0.6 * sin(t * 9);
      P.push([
        [x, y + cos(w) * 0.017, z + sin(w) * 0.017],
        [x, y - cos(w) * 0.017, z - sin(w) * 0.017],
      ]);
    }
    for (let i = 0; i < n; i++) {
      const e = [P[i][0], P[i][1], P[i + 1][1], P[i + 1][0]].map((p, k) =>
        titik(p, [0, 0.6, -0.8], [k < 2 ? 0 : 0.92, k === 0 || k === 3 ? 0 : 1], [1, 1, 1], { uv: 'pita', g: 0.5 }),
      );
      o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    }
  }
  // ---------- pagar geser pipa putih (dua rel, kaki melintang), pengeras suara dan kamera di tiang lampu
  const PTH = { c: [0.74, 0.74, 0.72], g: 0.5 },
    pagar = (x, z, ry, L, c = PTH) =>
      dalam(letak(x, 0, z, ry), () => {
        for (const s of [-1, 1]) {
          pipa(
            [
              [(s * L) / 2, 0.03, 0],
              [(s * L) / 2, 0.97, 0],
            ],
            0.024,
            7,
            { ...c, tutup: true },
          );
          pipa(
            [
              [(s * L) / 2, 0.028, -0.36],
              [(s * L) / 2, 0.028, 0.36],
            ],
            0.024,
            7,
            { ...c, tutup: true },
          );
          for (const e of [-1, 1])
            pipa(
              [
                [(s * L) / 2, 0.26, 0],
                [(s * L) / 2, 0.035, e * 0.22],
              ],
              0.014,
              5,
              c,
            );
        }
        for (const y of [0.95, 0.63, 0.31])
          pipa(
            [
              [-L / 2, y, 0],
              [L / 2, y, 0],
            ],
            0.021,
            7,
            c,
          );
        for (const s of [-1, 1])
          pipa(
            [
              [s * L * 0.21, 0.31, 0],
              [s * L * 0.21, 0.95, 0],
            ],
            0.012,
            5,
            c,
          );
        balok(0, 0.63, 0, L * 0.42, 0.27, 0.012, { uv: 'pelat', c: [1, 1, 0.98], g: 0.6 });
      });
  pagar(-18.5, 15.35, -0.48, 1.75);
  selatan ? pagar(17.72, 19.35, PI / 2 + 0.1, 1.82) : pagar(19.4, 20.35, PI / 2 + 0.16, 1.82);
  // tiang gerbang barat: pilar gelap dengan lampu kotak di atasnya; pilar selatan memasang rambu dilarang masuk ke arah parkiran
  const pilar = (x, z) =>
    dalam(letak(x, 0, z, 0.02), () => {
      const c = { c: [0.04, 0.036, 0.034], g: 0.7 };
      balok(0, 0.05, 0, 0.6, 0.1, 0.6, { c: [0.1, 0.095, 0.085], g: 0.9 });
      balok(0, 0.8, 0, 0.52, 1.42, 0.52, c);
      balok(0, 1.525, 0, 0.58, 0.05, 0.58, c);
      balok(0, 1.7, 0, 0.34, 0.3, 0.34, { c: [0.92, 0.88, 0.74], g: 0.35 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) balok(a * 0.172, 1.7, b * 0.172, 0.028, 0.3, 0.028, c);
      for (const k of [0, 1])
        dalam(letak(0, 1.7, 0, (k * PI) / 2), () => {
          for (const s of [-1, 1]) balok(0, 0, s * 0.173, 0.022, 0.3, 0.01, c);
        });
      balok(0, 1.875, 0, 0.46, 0.05, 0.46, { c: [0.72, 0.71, 0.67], g: 0.6 });
      balok(0, 1.915, 0, 0.3, 0.04, 0.3, { c: [0.72, 0.71, 0.67], g: 0.6 });
    });
  pilar(-20.05, 15.2);
  pilar(-20.15, selatan ? 21.15 : 23.1);
  dalam(letak(-20.15 + 0.265, 0, selatan ? 21.15 : 23.1, PI / 2 + 0.02), () => {
    dalam(letak(0, 1.315, 0), () => lempeng(0.4, 0.38, { uv: 'masuk2', g: 0.45 }, 0.008));
    balok(0, 1.02, 0, 0.4, 0.2, 0.014, { c: [0.44, 0.022, 0.036], g: 0.45 });
    for (const y of [1.05, 0.99]) balok(0, y, 0.008, 0.3, 0.026, 0.002, { c: [0.7, 0.68, 0.66], g: 0.5 });
  });
  pipa(
    [
      [-19.3, 0, selatan ? 20.45 : 22.45],
      [-19.27, 1.55, selatan ? 20.42 : 22.42],
    ],
    0.022,
    6,
    { ...CAT, tutup: true },
  );
  const corong = (x, z, ry, h) =>
    dalam(letak(x, h, z, ry), () => {
      const q = { c: [0.78, 0.78, 0.74], g: 0.45 };
      dalam(letak(0.13, 0, 0, 0, -PI / 2), () => {
        putar(
          [
            [0.045, -0.02],
            [0.052, 0.03],
            [0.062, 0.1],
            [0.085, 0.17],
            [0.128, 0.225],
            [0.165, 0.25],
          ],
          14,
          q,
        );
        putar(
          [
            [0.16, 0.249],
            [0.118, 0.215],
            [0.075, 0.15],
            [0.05, 0.08],
            [0.0, 0.05],
          ],
          14,
          { c: [0.42, 0.42, 0.4], g: 0.6 },
        );
        putar(
          [
            [0.0, -0.125],
            [0.058, -0.12],
            [0.064, -0.09],
            [0.064, -0.02],
            [0.045, -0.015],
          ],
          10,
          q,
        );
      });
      pipa(
        [
          [0.02, -0.02, 0],
          [0.1, -0.07, 0],
          [0.17, -0.07, 0],
        ],
        0.011,
        5,
        CAT,
      );
      balok(0, -0.02, 0, 0.03, 0.12, 0.15, { c: [0.1, 0.1, 0.105], g: 0.5, l: 0.4 });
      balok(0.075, -0.27, 0, 0.05, 0.05, 0.05, CAT);
      dalam(letak(0.1, -0.315, 0), () =>
        putar(
          [
            [0.0, -0.045],
            [0.032, -0.032],
            [0.045, 0],
            [0.045, 0.03],
            [0.0, 0.032],
          ],
          10,
          { c: [0.02, 0.02, 0.022], g: 0.15 },
        ),
      );
    });
  corong(17.8, -9.3, PI - 0.25, 3.75);
  corong(1197 / 32 - 22, 968 / 32 - 24, PI / 2 + 0.5, 3.75);
  jadi('kecildekat');
  // ---------- rambu tetap: cakram pada tiang, menghadap arah ry (0 = selatan)
  const rambu = (x, z, ry, jenis, h = 2.35, tiang = HTM, r = 0.3) =>
    dalam(letak(x, 0, z, ry), () => {
      pipa(
        [
          [0, 0, -0.03],
          [0, h - 0.02, -0.03],
        ],
        0.024,
        7,
        { c: tiang, g: 0.45, l: 0.2 },
      );
      dalam(letak(0, h - r, 0), () => cakram(r, { uv: jenis, g: 0.45 }, 26, { c: [0.33, 0.34, 0.35], g: 0.5, l: 0.5 }));
      pipa(lingkar(0, h - r, r, 26), 0.006, 4, { ulang: true, c: [0.5, 0.5, 0.5], g: 0.5, l: 0.4 });
    });
  rambu(24.7, -36.6, 0.12, 'biru', 2.3, [0.62, 0.62, 0.6]);
  selatan ? rambu(18.85, 17.15, 2.9, 'biru', 2.2) : rambu(20.35, 18.3, 2.9, 'biru', 2.2);
  rambu(32.2, -36.1, 0.42, 'masuk', 2.33);
  rambu(38.4, -24.2, 2.6, 'biru', 2.0);
  const GS = selatan ? [6.75, 38.7] : [7.95, 34.3];
  rambu(...GS, 2.62, 'biru', 2.15);
  dalam(letak(GS[0], 1.3, GS[1], 2.62), () => {
    balok(0, 0, 0, 0.4, 0.46, 0.012, { c: [0.035, 0.17, 0.42], g: 0.45 });
    dalam(letak(0, 0.05, 0.008), () => cakram(0.09, { c: [0.75, 0.8, 0.82], g: 0.5 }, 10));
    balok(0, -0.1, 0.008, 0.22, 0.05, 0.002, { c: [0.7, 0.76, 0.8], g: 0.5 });
  });
  // papan larangan bergambar di depan gedung listrik, bangku kayu pos jaga
  dalam(letak(-11.4, 0, 23.25, PI + 0.1), () => {
    for (const s of [-1, 1])
      pipa(
        [
          [s * 0.86, 0, -0.03],
          [s * 0.86, 2.65, -0.03],
        ],
        0.028,
        7,
        { ...PTH, tutup: true },
      );
    for (const s of [1, -1])
      dalam(letak(0, 1.98, 0), () =>
        lempeng(1.66, 1.25, s > 0 ? { uv: 'papan', g: 0.55 } : { c: [0.45, 0.44, 0.42], g: 0.6 }, 0.006 * s, s),
      );
  });
  // ---------- kerucut (pembatas airnya di pembatasair.js)
  const kerucut = (x, z, r = 0, h = 0.68) =>
    dalam(letak(x, 0, z, r).scale(new T.Vector3(h / 0.72, h / 0.72, h / 0.72)), () => {
      const w = [0.56, 0.052, 0.022],
        q = { g: 0.55 },
        P = [0.7, 0.62, 0.56],
        kk = [0.1, 0.035, 0.022];
      balok(0, 0.016, 0, 0.36, 0.032, 0.36, { c: kk, g: 0.8 });
      for (const [a, b, k] of [
        [[0.128, 0.03], [0.072, 0.45], w],
        [[0.0715, 0.45], [0.054, 0.55], P],
        [[0.0535, 0.55], [0.026, 0.71], w],
      ])
        putar([a, b], 12, { ...q, c: k });
      putar(
        [
          [0.026, 0.71],
          [0.0, 0.706],
        ],
        12,
        { ...q, c: [0.05, 0.012, 0.01] },
      );
    });
  [
    [28.2, -36.35, 0.3, 0.62],
    [26.75, -33.6, 0.9, 0.56],
    [11.9, -52.2, 0.2, 0.62],
    ...(selatan
      ? [
          [6.95, 33.1, 0.5],
          [7.15, 34.5, 1.1],
          [7.3, 36.6, 0.2],
        ]
      : [
          [8.05, 30.3, 0.5],
          [8.75, 32.4, 1.1],
          [8.95, 33.4, 0.2],
        ]),
  ].forEach(q => kerucut(...q));
  // sembilan pembatas lama di jalan masuk basemen sudah tidak ada; angka acaknya tetap diambil supaya benda
  // sesudahnya tidak berubah
  for (let i = 0; i < 9; i++) R(0.86, 1.1);
  pagar(selatan ? 0.95 : 15.9, 76.6, 1.2, 1.5, { c: [0.62, 0.1, 0.1], g: 0.5 });
  // portal pipa hitam di mulut jalan selatan, kakinya loreng merah putih
  dalam(selatan ? letak(7.25, 0, 39.9, PI - 0.3) : letak(8.9, 0, 35.6, PI - 0.12), () => {
    for (const x of [0, 2.6, 5.2, 7.8, 10.4])
      pipa(
        [
          [x, 0, 0],
          [x, 1.13, 0],
        ],
        0.022,
        6,
        CAT,
      );
    for (const y of [1.12, 0.62])
      pipa(
        [
          [-0.05, y, 0],
          [10.4, y, 0],
        ],
        0.02,
        6,
        CAT,
      );
    for (const e of [-1, 1]) {
      pipa(
        [
          [-0.02, 1.12, 0],
          [-0.16, 0.1, e * 0.3],
        ],
        0.022,
        6,
        CAT,
      );
      dalam(letak(-0.155, 0.14, e * 0.295, 0, -0.13), () =>
        balok(0, 0, 0, 0.055, 0.26, 0.055, { uv: 'loreng', c: [1, 1, 1], g: 0.6 }),
      );
    }
    pipa(
      [
        [0.02, 1.05, 0.02],
        [0.62, 0.03, 0.26],
      ],
      0.03,
      6,
      { c: [0.62, 0.2, 0.18], g: 0.6 },
    );
    dalam(letak(0.62, 0.05, 0.26), () => balok(0, 0, 0, 0.3, 0.09, 0.12, { c: [0.7, 0.68, 0.64], g: 0.7 }));
  });
  // ---------- asrama: lampu taman bulat, kotak hidran merah, bangku merah, meja bundar; bak sampah biru di plaza
  const taman = (x, z, h = 2.6) =>
    dalam(letak(x, 0, z), () => {
      balok(0, 0.1, 0, 0.3, 0.22, 0.3, { uv: 'beton', c: [0.62, 0.6, 0.56], g: 0.95 });
      putar(
        [
          [0.045, 0.2],
          [0.045, 0.55],
          [0.028, 0.62],
          [0.024, h - 0.24],
        ],
        8,
        { c: [0.022, 0.028, 0.026], g: 0.45 },
      );
      putar(
        [
          [0.024, h - 0.24],
          [0.085, h - 0.21],
          [0.085, h - 0.18],
          [0.05, h - 0.17],
        ],
        10,
        { c: HTM, g: 0.45 },
      );
      putar(
        [
          [0.05, h - 0.17],
          [0.125, h - 0.1],
          [0.15, h],
          [0.125, h + 0.1],
          [0.06, h + 0.155],
          [0.0, h + 0.165],
        ],
        14,
        { c: [0.86, 0.85, 0.8], g: 0.25 },
      );
    });
  [
    [-49.6, 8.7],
    [-34.6, 9.0],
    [-27.3, -30.9],
    [-26.8, -48.6],
    [-27.0, -3.2],
  ].forEach(q => taman(...q));
  const hidran = (x, z, r) =>
    dalam(letak(x, 0, z, r), () => {
      const m = [0.265, 0.046, 0.042];
      balok(0, 0.08, 0, 0.86, 0.16, 0.44, { uv: 'beton', c: [0.6, 0.57, 0.52], g: 0.95 });
      balok(0, 0.66, 0, 0.78, 1.0, 0.3, { c: m, g: 0.4 });
      balok(0, 1.175, 0, 0.84, 0.05, 0.38, { c: [0.29, 0.095, 0.085], g: 0.6 });
      balok(0, 0.68, 0.152, 0.66, 0.84, 0.012, { c: m.map(q => q * 0.72), g: 0.4 });
      balok(0.25, 0.68, 0.165, 0.03, 0.12, 0.02, { c: BESI, g: 0.3, l: 0.8 });
      dalam(letak(0, 0.74, 0.16), () => cakram(0.13, { c: [0.03, 0.03, 0.035], g: 0.1 }, 14));
      pipa(
        [
          [0.62, 0, 0],
          [0.62, 0.62, 0],
        ],
        0.065,
        9,
        { c: m, g: 0.4 },
      );
      dalam(letak(0.62, 0.62, 0), () =>
        putar(
          [
            [0.09, 0],
            [0.095, 0.03],
            [0.07, 0.1],
            [0.0, 0.14],
          ],
          10,
          { c: m, g: 0.4 },
        ),
      );
      for (const s of [-1, 1])
        pipa(
          [
            [0.62, 0.46, 0],
            [0.62, 0.46, s * 0.14],
          ],
          0.036,
          8,
          { c: [0.5, 0.36, 0.12], g: 0.35, l: 0.8, tutup: true },
        );
    });
  hidran(-42.8, 10, PI);
  hidran(-40.6, 10, PI);
  hidran(33.6, -19.75, 0.35);
  hidran(-25.4, -46.3, -1.5);
  dalam(letak(-25.6, 0, -47.6, 0.06), () => {
    balok(0, 0.43, 0, 1.5, 0.06, 0.44, { c: [0.4, 0.075, 0.065], g: 0.6 });
    for (const s of [-1, 1]) balok(s * 0.56, 0.2, 0, 0.09, 0.4, 0.4, { uv: 'beton', c: [0.6, 0.58, 0.54], g: 0.95 });
    balok(-0.46, 0.62, 0, 0.05, 0.38, 0.44, { c: [0.3, 0.05, 0.045], g: 0.6 });
  });
  dalam(letak(-46, 0, 13.2), () => {
    const b = { uv: 'beton', c: [0.8, 0.79, 0.75], g: 0.8 };
    putar(
      [
        [0.0, 0.0],
        [0.3, 0.0],
        [0.16, 0.1],
        [0.13, 0.62],
        [0.3, 0.68],
      ],
      12,
      b,
    );
    putar(
      [
        [0.3, 0.68],
        [0.6, 0.69],
        [0.62, 0.72],
        [0.6, 0.75],
        [0.0, 0.755],
      ],
      20,
      b,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.4;
      dalam(letak(cos(a) * 1.0, 0, sin(a) * 1.0), () =>
        putar(
          [
            [0.17, 0.0],
            [0.15, 0.05],
            [0.13, 0.36],
            [0.19, 0.39],
            [0.19, 0.44],
            [0.0, 0.445],
          ],
          10,
          b,
        ),
      );
    }
  });
  dalam(letak(-13.25, 0, -47.4, 0.05), () => {
    const b = [0.035, 0.1, 0.21];
    badan(
      [
        [-0.86, 0.55, 0.8, 0.72],
        [-0.9, 0.62, 1.05, 0.9],
        [0.9, 0.62, 1.05, 0.9],
        [0.86, 0.55, 0.8, 0.72],
      ],
      12,
      { c: b, g: 0.55, e: 7 },
    );
    for (const s of [-1, 1]) balok(s * 0.45, 1.1, 0, 0.86, 0.05, 1.1, { c: b.map(q => q * 0.8), g: 0.5 });
    for (const X of [-0.72, 0.72])
      for (const z of [-0.4, 0.4])
        dalam(letak(X, 0.09, z, 0, 0, PI / 2), () =>
          putar(
            [
              [0.085, -0.03],
              [0.085, 0.03],
              [0.0, 0.03],
            ],
            10,
            { c: KARET, g: 0.8 },
          ),
        );
    for (const s of [-1, 1])
      pipa(
        [
          [s * 0.99, 0.86, -0.3],
          [s * 1.02, 0.86, 0],
          [s * 0.99, 0.86, 0.3],
        ],
        0.018,
        5,
        CAT,
      );
  });
  // lampu satu lengan di halaman asrama, bangku kayu di pos jaga
  dalam(letak(-24.8, 0, -19.8), () => {
    balok(0, 0.12, 0, 0.36, 0.26, 0.36, { uv: 'beton', c: [0.62, 0.6, 0.56], g: 0.95 });
    putar(
      [
        [0.055, 0.24],
        [0.04, 4.6],
      ],
      8,
      { c: [0.44, 0.46, 0.47], g: 0.5, l: 0.4 },
    );
    pipa(
      [
        [0, 4.6, 0],
        [-0.08, 5.0, 0],
        [-0.45, 5.3, 0],
        [-1.0, 5.38, 0],
      ],
      0.026,
      6,
      { c: [0.44, 0.46, 0.47], g: 0.5, l: 0.4 },
    );
    dalam(letak(-1.22, 5.38, 0).scale(new T.Vector3(2.4, 1, 1)), () =>
      putar(
        [
          [0.0, -0.03],
          [0.1, -0.028],
          [0.085, 0.03],
          [0.0, 0.035],
        ],
        10,
        { c: [0.62, 0.63, 0.62], g: 0.4 },
      ),
    );
  });
  dalam(letak(-1.9, 0, 24.6, PI - 0.1), () => {
    const k = { c: [0.16, 0.085, 0.045], g: 0.75 };
    for (const z of [-0.1, 0.02, 0.14]) balok(0, 0.45, z, 1.35, 0.03, 0.105, k);
    for (const s of [-1, 1]) for (const z of [-0.1, 0.14]) balok(s * 0.56, 0.215, z, 0.055, 0.43, 0.055, k);
    balok(0, 0.3, 0.02, 1.12, 0.05, 0.035, k);
  });
  jadi('keciljauh');
  // ---------- skuter: berjajar di kanstin menara (roda depan ke kanstin), satu di pos jaga, sisanya di lahan motor selatan
  const S1 = [
      [29.25, -40.42, 0.42],
      [29.46, -39.83, 0.36],
      [29.68, -39.24, 0.4],
      [29.84, -38.64, 0.2],
      [29.05, -42.26, 0.28],
      [26.65, -46.3, 0.64],
      [23.93, -51.27, 0.44],
      [-0.9, 22.0, 0.06],
    ]
      .map((q, i) => [...q, i % 4])
      .filter((_, i) => i < 3),
    UNGU = [
      [0.078, 0.052, 0.255],
      [0.066, 0.046, 0.215],
      [0.09, 0.06, 0.29],
      [0.058, 0.044, 0.18],
    ];
  const pasangSkuter = (nama, list) => {
    const m = jadi(nama, list.length),
      q = new T.Matrix4(),
      w = new T.Color();
    list.forEach(([x, z, r, c], i) => {
      m.setMatrixAt(i, q.copy(letak(x, 0, z, r, 0, -0.02)));
      m.setColorAt(i, w.setRGB(...c));
    });
    m.computeBoundingSphere();
    return m;
  };
  skuter();
  {
    const m = pasangSkuter(
      'skuter',
      S1.map(([x, z, r, w]) => [x, z, r, UNGU[w]]),
    );
    if (!KENDARAAN) {
      m.removeFromParent();
      m.dispose();
    }
  }
  const S2 = [],
    W2 = [
      [0.03, 0.03, 0.032],
      [0.55, 0.55, 0.54],
      [0.3, 0.03, 0.03],
      [0.05, 0.1, 0.26],
      [0.2, 0.42, 0.55],
      [0.035, 0.035, 0.04],
      [0.06, 0.05, 0.16],
    ];
  for (const [x, z, n, d] of [
    [5.2, 53.6, 1, 0],
    [1.6, 52.4, 2, 0.8],
    [-1.4, 55.6, 2, 0.8],
    [-3.2, 52.2, 2, 0.9],
    [-6.2, 52.0, 4, 0.75],
    [-10.6, 53.4, 1, 0],
    [-12.2, 50.8, 1, 0],
    [-14.6, 51.4, 3, 0.8],
    [-13.4, 56.0, 1, 0],
    [-17.2, 52.2, 3, 0.8],
    [-20.6, 57.8, 1, 0],
    [-28.5, 56.4, 1, 0],
  ])
    for (let i = 0; i < n; i++)
      S2.push([
        x - i * d + R(-0.1, 0.1),
        z + R(-0.25, 0.25),
        PI / 2 + R(-0.25, 0.25) + (R() < 0.3 ? PI : 0),
        W2[R(0, 7) | 0],
      ]);
  // motor di lahan selatan sekarang ditaruh oleh timur.js
  // lingkaran penghalang sederhana untuk main: [x, z, jari-jari]
  G.userData.hambat = [
    ...DIRI.map(q => [q[0], q[1], 0.35]),
    ...(KENDARAAN ? S1 : []).map(q => [q[0], q[1], 0.8]),
    [24.7, -36.6, 0.1],
    [20.35, 18.3, 0.1],
    [32.2, -36.1, 0.1],
    [8.75, 33.9, 0.1],
    [-14.4, 11.6, 0.1],
    [11.9, -52.2, 0.2],
    [8.95, 30.9, 0.2],
    [9.35, 32.4, 0.2],
    [8.75, 32.9, 0.2],
    [-18.75, 14.85, 0.9],
    [19.35, 20.6, 0.95],
    [8.5, 9.3, 0.9],
    [6.3, 9.6, 1],
    [4.7, 9.8, 1],
  ];
  return G;
}
