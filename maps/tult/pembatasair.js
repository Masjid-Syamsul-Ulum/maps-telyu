// Pembatas jalan plastik berisi air, satu bentuk untuk semua tempat: mulut basemen (map), pinggir lintasan balapan
// (js/lawan.js), dan ujung jalan (js/pembatas.js).
// Selang-seling merah bata pudar dan putih kusam. Panahnya menunjuk ke +x benda itu. Panjang 2,14 m, lebar 0,5 m, tinggi 0,86 m.
export const PANJANG = 2.14,
  TINGGI = 0.86;
// penampang [z, y, v di gambar]: kaki lebar, bahu miring, badan tegak, bibir membulat
const S = [
  [0.25, 0, 0.02],
  [0.25, 0.15, 0.17],
  [0.235, 0.175, 0.2],
  [0.15, 0.37, 0.42],
  [0.118, 0.6, 0.68],
  [0.105, 0.8, 0.92],
  [0.075, 0.85, 0.985],
  [-0.075, 0.85, 0.985],
];
const acakan = n => {
  let s = n;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
// dua gambar: warna (atas = merah, bawah = putih) dan tinggi permukaan untuk lekuk cetakannya
function lukis() {
  const W = 1024,
    H = 256,
    buat = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H * 2;
      return c;
    },
    A = buat(),
    B = buat(),
    a = A.getContext('2d'),
    b = B.getContext('2d'),
    r = acakan(41);
  b.fillStyle = '#909090';
  b.fillRect(0, 0, W, H * 2);
  for (let k = 0; k < 2; k++) {
    const y0 = k * H,
      Y = v => y0 + H * (1 - v),
      merah = !k;
    a.save();
    a.beginPath();
    a.rect(0, y0, W, H);
    a.clip();
    a.fillStyle = merah ? '#7c2f25' : '#cfccc1';
    a.fillRect(0, y0, W, H);
    // plastik yang pudar kena matahari di atas, belang cetakan yang samar
    {
      const g = a.createLinearGradient(0, y0, 0, y0 + H * 0.5);
      g.addColorStop(0, merah ? 'rgba(206,128,108,.42)' : 'rgba(236,232,218,.5)');
      g.addColorStop(1, 'rgba(200,150,130,0)');
      a.fillStyle = g;
      a.fillRect(0, y0, W, H * 0.5);
    }
    for (let i = 0; i < 240; i++) {
      const s = 10 + r() * 60;
      a.fillStyle = `rgba(${r() < 0.5 ? '40,26,22' : '240,220,205'},${0.012 + r() * 0.028})`;
      a.beginPath();
      a.ellipse(r() * W, y0 + r() * H, s, s * 0.5, 0, 0, 7);
      a.fill();
    }
    // lekuk cetakan: dua panel cekung, rusuk di antaranya, garis sambungan cetakan, dua lubang garpu forklift di kaki
    const lekuk = (x, v0, v1, w, dalam, R = 16) => {
      for (const [g, c, i] of [
        [b, dalam, 0],
        [b, dalam, 4],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(x + i, Y(v1) + i, w - i * 2, (v1 - v0) * H - i * 2, R);
        g.fill();
      }
      a.strokeStyle = 'rgba(25,14,10,.30)';
      a.lineWidth = 3;
      a.beginPath();
      a.roundRect(x, Y(v1), w, (v1 - v0) * H, R);
      a.stroke();
      a.strokeStyle = 'rgba(255,240,225,.16)';
      a.lineWidth = 2;
      a.beginPath();
      a.moveTo(x + R, Y(v0) + 3);
      a.lineTo(x + w - R, Y(v0) + 3);
      a.stroke();
    };
    lekuk(70, 0.46, 0.9, 408, '#5c5c5c');
    lekuk(W - 478, 0.46, 0.9, 408, '#5c5c5c');
    for (const x of [250, W - 390]) {
      a.fillStyle = '#15100e';
      a.beginPath();
      a.roundRect(x, Y(0.13), 140, 0.115 * H, 6);
      a.fill();
      const g = a.createLinearGradient(0, Y(0.13), 0, Y(0.02));
      g.addColorStop(0, 'rgba(0,0,0,.7)');
      g.addColorStop(1, 'rgba(120,80,66,.35)');
      a.fillStyle = g;
      a.fillRect(x + 4, Y(0.13) + 4, 132, 0.1 * H);
      b.fillStyle = '#1c1c1c';
      b.beginPath();
      b.roundRect(x, Y(0.13), 140, 0.115 * H, 6);
      b.fill();
    }
    b.fillStyle = '#a8a8a8';
    b.fillRect(0, Y(0.435), W, 3);
    for (const x of [30, W - 38]) {
      b.fillStyle = '#b8b8b8';
      b.fillRect(x, y0, 8, H);
      a.fillStyle = 'rgba(30,18,14,.16)';
      a.fillRect(x + 8, y0, 2, H);
    }
    // stiker panah pemantul di kedua panel
    for (const x of [92, W - 456]) {
      a.fillStyle = merah ? '#d8d5ca' : '#7c2f25';
      for (let i = 0; i < 4; i++) {
        const u = x + 14 + i * 90,
          h = 0.3 * H,
          y = Y(0.83);
        a.beginPath();
        a.moveTo(u, y);
        a.lineTo(u + 34, y);
        a.lineTo(u + 74, y + h / 2);
        a.lineTo(u + 34, y + h);
        a.lineTo(u, y + h);
        a.lineTo(u + 40, y + h / 2);
        a.fill();
      }
    }
    // pemakaian: debu naik dari kaki, tetesan dari tutup pengisi, lecet ban dan goresan
    {
      const g = a.createLinearGradient(0, Y(0), 0, Y(0.5));
      g.addColorStop(0, 'rgba(58,49,38,.72)');
      g.addColorStop(0.35, 'rgba(74,64,50,.34)');
      g.addColorStop(1, 'rgba(80,70,55,0)');
      a.fillStyle = g;
      a.fillRect(0, Y(0.5), W, H * 0.5);
    }
    for (let i = 0; i < 70; i++) {
      const x = r() * W,
        l = 20 + r() * 130,
        g = a.createLinearGradient(0, y0, 0, y0 + l);
      g.addColorStop(0, `rgba(52,42,32,${0.05 + r() * 0.16})`);
      g.addColorStop(1, 'rgba(52,42,32,0)');
      a.fillStyle = g;
      a.fillRect(x, y0, 1 + r() * 7, l);
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * W,
        y = Y(0.1 + r() * 0.45),
        l = 20 + r() * 150;
      a.strokeStyle = r() < 0.6 ? `rgba(18,15,13,${0.16 + r() * 0.32})` : 'rgba(235,222,208,.34)';
      a.lineWidth = 1 + r() * (r() < 0.25 ? 9 : 2.5);
      a.beginPath();
      a.moveTo(x, y);
      a.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 16, x + l, y + (r() - 0.5) * 20);
      a.stroke();
    }
    a.restore();
  }
  return [A, B];
}
let simpan = null;
// satu bahan dan dua bentuk (0 merah, 1 putih) dipakai bersama. T = three
export function pembatasAir(T, aniso = 4) {
  if (simpan?.T === T) return simpan;
  const [w, h] = lukis().map((c, i) => {
      const t = new T.CanvasTexture(c);
      if (!i) t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = aniso;
      return t;
    }),
    bahan = new T.MeshStandardMaterial({ map: w, bumpMap: h, bumpScale: 1.6, roughness: 0.58 });
  bahan.name = 'pembatasair';
  const bentuk = [0, 1].map(k => {
    const p = [],
      u = [],
      x = [],
      n = [],
      l = PANJANG / 2,
      V = v => 1 - (k + 1 - v) / 2;
    const sisi = (P, U, N) => {
      const o = p.length / 3;
      p.push(...P.flat());
      u.push(...U.flat());
      for (let i = 0; i < 4; i++) n.push(...(Array.isArray(N[0]) ? N[i] : N));
      x.push(o, o + 1, o + 2, o, o + 2, o + 3);
    };
    const arah = S.slice(0, -1).map((s, i) => {
        const q = S[i + 1],
          d = Math.hypot(q[0] - s[0], q[1] - s[1]);
        return [(q[1] - s[1]) / d, (s[0] - q[0]) / d];
      }),
      rata = (i, j) => {
        const a = arah[Math.max(0, i)],
          b = arah[Math.min(arah.length - 1, j)],
          d = Math.hypot(a[0] + b[0], a[1] + b[1]);
        return [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
      };
    for (const s of [1, -1])
      for (let i = 0; i < S.length - 2; i++) {
        const [a, b] = [S[i], S[i + 1]],
          m = rata(i - 1, i),
          q = rata(i, i + 1),
          A = [
            [-l, a[1], a[0] * s],
            [l, a[1], a[0] * s],
            [l, b[1], b[0] * s],
            [-l, b[1], b[0] * s],
          ],
          U = [
            [0, V(a[2])],
            [1, V(a[2])],
            [1, V(b[2])],
            [0, V(b[2])],
          ],
          N = [
            [0, m[1], m[0] * s],
            [0, m[1], m[0] * s],
            [0, q[1], q[0] * s],
            [0, q[1], q[0] * s],
          ];
        if (s < 0) {
          A.reverse();
          U.reverse();
          N.reverse();
        }
        sisi(A, U, N);
      }
    {
      const a = S[6];
      sisi(
        [
          [-l, a[1], a[0]],
          [l, a[1], a[0]],
          [l, a[1], -a[0]],
          [-l, a[1], -a[0]],
        ],
        [
          [0, V(0.95)],
          [1, V(0.95)],
          [1, V(0.99)],
          [0, V(0.99)],
        ],
        [0, 1, 0],
      );
    }
    for (const s of [1, -1])
      for (let i = 0; i < 6; i++) {
        const a = S[i],
          b = S[i + 1],
          A = [
            [l * s, a[1], a[0]],
            [l * s, a[1], -a[0]],
            [l * s, b[1], -b[0]],
            [l * s, b[1], b[0]],
          ],
          U = [
            [0.0, V(a[2])],
            [0.028, V(a[2])],
            [0.028, V(b[2])],
            [0, V(b[2])],
          ];
        if (s < 0) {
          A.reverse();
          U.reverse();
        }
        sisi(A, U, [s, 0, 0]);
      }
    {
      const R = 0.045,
        y = 0.85;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          b = a + Math.PI / 3,
          P = (t, h) => [R * Math.sin(t), y + h, R * Math.cos(t)];
        sisi([P(a, 0), P(b, 0), P(b, 0.02), P(a, 0.02)], Array(4).fill([0.27, V(0.07)]), [
          Math.sin(a + 0.5),
          0,
          Math.cos(a + 0.5),
        ]);
        sisi([P(a, 0.02), P(b, 0.02), [0, y + 0.02, 0], [0, y + 0.02, 0]], Array(4).fill([0.27, V(0.07)]), [0, 1, 0]);
      }
    } // tutup lubang pengisi
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(x);
    return g;
  });
  return (simpan = { T, bahan, bentuk });
}
// beberapa pembatas yang diam jadi satu mesh. daftar: { x, y, z, arah (putaran), k (0 merah, 1 putih), l (panjang) }
export function jejerkan(T, daftar, aniso) {
  const { bahan, bentuk } = pembatasAir(T, aniso),
    p = [],
    n = [],
    u = [],
    x = [],
    M = new T.Matrix4(),
    v = new T.Vector3();
  for (const d of daftar) {
    const g = bentuk[d.k ? 1 : 0],
      o = p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal;
    M.makeRotationY(d.arah).setPosition(d.x, d.y || 0, d.z);
    const s = (d.l || PANJANG) / PANJANG;
    for (let i = 0; i < P.count; i++) {
      v.set(P.getX(i) * s, P.getY(i), P.getZ(i)).applyMatrix4(M);
      p.push(v.x, v.y, v.z);
      v.set(N.getX(i), N.getY(i), N.getZ(i)).transformDirection(M);
      n.push(v.x, v.y, v.z);
    }
    u.push(...g.attributes.uv.array);
    for (const i of g.index.array) x.push(i + o);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(x);
  const m = new T.Mesh(g, bahan);
  m.name = 'pembatasair';
  m.castShadow = m.receiveShadow = true;
  return m;
}
