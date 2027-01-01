// Kota di sekeliling kampus sampai cakrawala. Beberapa blok kampung dibuat sekali, lalu digambar berulang per juring
// supaya yang di belakang kamera dilewati. Letak dan bentuk tiap rumah diundi: tidak meniru kampung tertentu.
//   akar.add(kota(T, { gambar, guna, papan, hp }));     guna(x, z) = peta guna lahan di tempat/tult/
import { kumpulan, bahanSekitar, ragamAtap, jalanSelatan } from './sekitar.js';
import { keadaan } from '../tampilan/grafis/inti.js';
import { diKampus, diSukabirus } from './kampus.js';
const PUSAT = [-25, -30],
  PI = Math.PI,
  SEL = 62;
// kampung sampai 440 m dari kampus: petak 62 m yang seluruhnya lahan kampung diisi blok rumah berjajar di gang, seperti aslinya.
// tempat/tult/ memakai fungsi yang sama supaya rumah lepasnya tidak ditaruh di petak itu. Tidak dipakai di telepon.
const simpanPetak = new Map();
export function blokPadat(x, z, guna) {
  const i = Math.floor(x / SEL),
    j = Math.floor(z / SEL),
    k = i + '_' + j;
  if (simpanPetak.has(k)) return simpanPetak.get(k);
  const X = (i + 0.5) * SEL,
    Z = (j + 0.5) * SEL,
    r = Math.hypot(X - PUSAT[0], Z - PUSAT[1]);
  let ya = r < 440 && !(X > -200 && X < 170 && Z > -180 && Z < 130),
    n = 0;
  if (ya)
    for (const a of [-30, 0, 30])
      for (const b of [-30, 0, 30]) {
        if (diKampus(X + a, Z + b) || guna.jalan?.(X + a, Z + b, 4)) ya = false;
        if (guna(X + a, Z + b) === 2) n++;
      }
  ya &&= n >= 7;
  simpanPetak.set(k, ya);
  return ya;
}
const pengacak = s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// ---------- yang besar dan yang tinggi di antara kampung: gudang, ruko, masjid, jalan layang, menara listrik, dan
// kebun pohon yang rapat (tidak di Ringan)
function kejauhan(T, { gambar, guna, bahan }) {
  const G = new T.Group(),
    q = pengacak(31337),
    R = (a, b) => a + (b - a) * q(),
    K = kumpulan(T, 919),
    letak = [],
    bebas = (x, z, r) =>
      !letak.some(([a, b, c]) => Math.hypot(x - a, z - b) < r + c) &&
      ![
        [0, 0],
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
      ].some(([a, b]) => diKampus(x + a, z + b));
  const cari = (r0, r1, r, pilih = () => true) => {
    for (let i = 0; i < 60; i++) {
      const a = R(0, 2 * PI),
        d = Math.sqrt(R(r0 * r0, r1 * r1)),
        x = PUSAT[0] + Math.cos(a) * d,
        z = PUSAT[1] + Math.sin(a) * d;
      if (bebas(x, z, r) && pilih(x, z)) {
        letak.push([x, z, r]);
        return [x, z, d];
      }
    }
    return null;
  };
  // gudang bergerombol: atap seng putih, abu, biru pudar, dan karat, beberapa bentang berjajar
  for (let k = 0; k < 26; k++) {
    const p = cari(560, 2500, 95, (x, z) => guna(x, z) !== 1 || q() < 0.3);
    if (!p) continue;
    const r = R(-0.5, 0.5),
      n = 1 + ((q() * 4) | 0),
      w = R(46, 120),
      d = R(18, 34),
      h = R(6, 10),
      c = [
        [1.18, 1.18, 1.16],
        [0.95, 0.97, 0.98],
        [0.72, 0.84, 1.0],
        [0.86, 0.72, 0.62],
        [1.1, 1.08, 1.0],
      ][(q() * 5) | 0];
    for (let i = 0; i < n; i++) {
      const e = (i - (n - 1) / 2) * (d + 0.4),
        t = R(0.9, 1.06),
        W = w * R(0.8, 1);
      K.kotak(p[0] + e * Math.sin(r), p[1] + e * Math.cos(r), W, h, d, r, 17, 22, 9, {
        a: q() < 0.25 ? 4 : q() < 0.6 ? 5 : 19,
        pelana: d * R(0.07, 0.13),
        warna: [0.95, 0.95, 0.93].map(v => v * t),
        atap: c.map(v => v * t),
      });
    }
  }
  // ruko dan kantor bertingkat, hotel dan apartemen beberapa buah
  for (let k = 0; k < 46; k++) {
    const p = cari(480, 2300, 26, (x, z) => guna(x, z) === 2);
    if (!p) continue;
    const u = q(),
      tinggi = u > 0.93,
      h = tinggi ? R(34, 62) : u > 0.6 ? R(14, 24) : R(9, 13.5),
      w = tinggi ? R(20, 34) : R(14, 46),
      d = R(12, 20),
      r = R(-0.5, 0.5) + (q() < 0.5 ? PI / 2 : 0),
      t = R(0.78, 1.12),
      c = [
        [1, 1, 0.98],
        [1, 0.94, 0.84],
        [0.84, 0.92, 0.98],
        [0.96, 0.82, 0.72],
      ][(q() * 4) | 0].map(v => v * t);
    K.kotak(p[0], p[1], w, h, d, r, tinggi ? 18 : 16, tinggi ? 11 : 7.5, tinggi ? 15 : 7, { warna: c });
    K.kotak(p[0] + R(-0.25, 0.25) * w, p[1] + R(-2, 2), w * 0.22, h + 3.2, d * 0.4, r, 12, 6, 30, {
      warna: c,
      y: h - 0.4,
    });
    for (let i = 0; i < 2; i++) K.tandon([p[0] + R(-4, 4), 0, p[1] + R(-4, 4)], h);
  }
  // masjid kampung: badan putih, kubah, satu menara
  for (let k = 0; k < 11; k++) {
    const p = cari(330, 1900, 20, (x, z) => guna(x, z) === 2);
    if (!p) continue;
    const [x, z] = p,
      c = [1.12, 1.12, 1.08],
      kb = [
        [0.42, 0.62, 0.5],
        [0.92, 0.94, 0.95],
        [0.8, 0.68, 0.3],
        [0.36, 0.5, 0.66],
      ][(q() * 4) | 0],
      r = 4.2,
      y = 7.4;
    K.kotak(x, z, 16, 6.6, 15, 0.3, 8, 5, 6.6, { warna: c, atap: c });
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 12; i++) {
        const f = (a, b) => {
            const A = (a / 12) * 2 * PI,
              B = ((b / 4) * PI) / 2,
              s = r * Math.cos(B) * (1 + 0.1 * Math.sin(B * 2));
            return [x + Math.cos(A) * s, y - 0.9 + r * 1.12 * Math.sin(B), z + Math.sin(A) * s];
          },
          n = [
            Math.cos(((i + 0.5) / 12) * 2 * PI) * Math.cos((((j + 0.5) / 4) * PI) / 2),
            Math.sin((((j + 0.5) / 4) * PI) / 2),
            Math.sin(((i + 0.5) / 12) * 2 * PI) * Math.cos((((j + 0.5) / 4) * PI) / 2),
          ];
        K.bidang([f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], n, 12, kb, [0.3, 0.4, 0.5, 0.7]);
      }
    const X = x + 10,
      Z = z + 6,
      H = R(19, 27);
    K.kotak(X, Z, 2.2, H, 2.2, 0.3, 12, 3, 9, { warna: c, atap: c });
    K.kotak(X, Z, 3.2, H - 4, 3.2, 0.3, 12, 3, 2, { warna: c, atap: c, y: H - 5 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI,
        b = ((i + 1) / 8) * 2 * PI;
      K.bidang(
        [
          [X + Math.cos(a) * 1.5, H, Z + Math.sin(a) * 1.5],
          [X + Math.cos(b) * 1.5, H, Z + Math.sin(b) * 1.5],
          [X, H + 4.4, Z],
        ],
        [Math.cos((a + b) / 2), 0.4, Math.sin((a + b) / 2)],
        12,
        kb,
        [0.3, 0.4, 0.5, 0.7],
      );
    }
  }
  // jalan tol layang di timur dan selatan: dek panjang di atas tiang, terlihat sebagai garis gelap di cakrawala
  {
    const S = [
        [-1900, 1010],
        [-1300, 905],
        [-760, 850],
        [-240, 842],
        [260, 800],
        [700, 690],
        [1120, 505],
        [1500, 260],
        [1900, -80],
      ],
      L = [];
    for (let i = 1; i < S.length; i++) {
      const a = S[i - 1],
        b = S[i],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        m = Math.round(l / 40);
      for (let j = 0; j < m; j++) L.push([a[0] + ((b[0] - a[0]) * j) / m, a[1] + ((b[1] - a[1]) * j) / m]);
    }
    const c = [0.8, 0.79, 0.76],
      gl = [0.4, 0.4, 0.39],
      y = 9.5;
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1],
        b = L[i],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
        p = (q, e, h) => [q[0] + n[0] * e, h, q[1] + n[1] * e];
      for (const g of [-1, 1])
        K.bidang(
          [p(a, g * 12, y - 1.9), p(b, g * 12, y - 1.9), p(b, g * 12, y + 1), p(a, g * 12, y + 1)],
          [n[0] * g, 0, n[1] * g],
          7,
          c,
          [0, 1, 0.3, 0.5],
          gl,
        );
      K.bidang([p(a, -12, y), p(b, -12, y), p(b, 12, y), p(a, 12, y)], [0, 1, 0], 7, gl, [0, 1, 0, 0.4]);
      K.bidang([p(a, -12, y - 1.9), p(b, -12, y - 1.9), p(b, 12, y - 1.9), p(a, 12, y - 1.9)], [0, -1, 0], 7, gl);
      for (const e of [-6, 6])
        K.kotak(a[0] + n[0] * e, a[1] + n[1] * e, 1.9, y - 1.8, 2.2, Math.atan2(n[0], n[1]), 7, 4, 12, {
          warna: [0.72, 0.71, 0.68],
        });
      letak.push([a[0], a[1], 26]);
    }
  }
  // menara listrik tegangan tinggi: dua jalur melintasi sawah, rangka besi dan kabel yang melendut
  // (bilahnya ikut jaring kotabesar, dua muka)
  {
    const garis = (G.userData.kabel = []),
      besi = [0.36, 0.37, 0.385],
      bilah = (a, b, w) => {
        const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          l = Math.hypot(d[0], d[2]) || 1;
        for (const s of [[-d[2] / l, 0, d[0] / l], l > 1 ? [0, 1, 0] : [d[0] / l || 1, 0, d[2] / l]]) {
          const c = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]],
            n = Math.hypot(...c) || 1;
          for (const g of [1, -1])
            K.bidang(
              [
                [a, -1],
                [a, 1],
                [b, 1],
                [b, -1],
              ].map(([k, e]) => [k[0] + s[0] * w * e, k[1] + s[1] * w * e, k[2] + s[2] * w * e]),
              c.map(v => (v / n) * g),
              12,
              besi,
              [0.4, 0.42, 0.4, 0.6],
            );
        }
      };
    for (const [S, H] of [
      [
        [
          [-1500, -905],
          [-1180, -860],
          [-860, -812],
          [-540, -764],
          [-220, -716],
          [100, -668],
          [420, -620],
          [740, -572],
          [1060, -524],
          [1380, -476],
        ],
        44,
      ],
      [
        [
          [1010, -900],
          [905, -600],
          [800, -300],
          [700, 0],
          [640, 290],
          [600, 590],
          [560, 890],
          [520, 1190],
          [480, 1500],
        ],
        40,
      ],
    ]) {
      const J = S.map(([x, z], i) => {
        const a = S[Math.max(0, i - 1)],
          b = S[Math.min(S.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
          m = [n[1], -n[0]],
          p = (e, h, g = 0) => [x + n[0] * e + m[0] * g, h, z + n[1] * e + m[1] * g],
          lb = t => 3.9 * (1 - t) ** 1.3 + 0.55;
        letak.push([x, z, 12]);
        for (let k = 0; k < 7; k++) {
          const t0 = k / 7,
            t1 = (k + 1) / 7,
            a = lb(t0),
            b = lb(t1),
            h0 = H * t0,
            h1 = H * t1;
          for (const [e, g] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ])
            bilah(p(e * a, h0, g * a), p(e * b, h1, g * b), 0.13);
          for (const g of [-1, 1]) {
            bilah(p(-a, h0, g * a), p(b, h1, g * b), 0.075);
            bilah(p(a, h0, g * a), p(-b, h1, g * b), 0.075);
            bilah(p(g * a, h0, -a), p(g * b, h1, b), 0.075);
          }
        }
        for (const [y, w] of [
          [0.7, 7.2],
          [0.82, 6.2],
          [0.94, 5.2],
        ])
          for (const g of [-1, 1]) {
            bilah(p(0, H * y, 0), p(g * w, H * y + 0.2, 0), 0.16);
            bilah(p(0, H * y + 1.9, 0), p(g * w, H * y + 0.25, 0), 0.1);
            bilah(p(g * w, H * y, 0), p(g * w, H * y - 2.2, 0), 0.1);
          }
        return p;
      });
      for (let i = 1; i < J.length; i++)
        for (const [y, w] of [
          [0.7, 7.2],
          [0.82, 6.2],
          [0.94, 5.2],
        ])
          for (const g of [-1, 1]) {
            const a = J[i - 1](g * w, H * y - 2.2),
              b = J[i](g * w, H * y - 2.2);
            let l = null;
            for (let k = 0; k <= 12; k++) {
              const t = k / 12,
                c = [a[0] + (b[0] - a[0]) * t, a[1] - 34 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
              if (l) garis.push(...l, ...c);
              l = c;
            }
          }
    }
    const mb = new T.Mesh(K.geo(), bahan);
    mb.name = 'kotabesar';
    mb.castShadow = mb.receiveShadow = false;
    G.add(mb);
  }
  // kebun dan sempadan sungai: gerombol tajuk rapat sebagai satu permukaan berbukit-bukit, bukan pohon satu-satu
  {
    const bentuk = (benih, nx, nz, L, D, H) => {
      const u = pengacak(benih),
        tj = Array.from({ length: Math.round((L * D) / 26) }, () => [
          (u() - 0.5) * L,
          (u() - 0.5) * D,
          2.6 + 3.4 * u() * u(),
          0.55 + 0.6 * u(),
          0.7 + 0.6 * u(),
          u(),
        ]),
        P = [],
        C = [],
        I = [];
      for (let j = 0; j <= nz; j++)
        for (let i = 0; i <= nx; i++) {
          const x = (i / nx - 0.5) * L * 1.06 + (u() - 0.5) * 0.8,
            z = (j / nz - 0.5) * D * 1.06 + (u() - 0.5) * 0.8,
            e = 1 - Math.pow(Math.min(1, Math.hypot((x / L) * 2, (z / D) * 2)), 6);
          let y = 0,
            w = 1,
            s = 0.5;
          for (const [a, b, r, t, k, h] of tj) {
            const d = Math.hypot(x - a, z - b) / r;
            if (d < 1.15) {
              const v = H * t * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - (d * d) / 1.33)));
              if (v > y) {
                y = v;
                w = k * (1.05 - 0.5 * d * d);
                s = h;
              }
            }
          }
          y = Math.max(y, H * 0.3) * (e > 0.02 ? 1 : 0) - 0.6;
          P.push(x, y, z);
          const kr = s > 0.82;
          C.push(w * (kr ? 0.15 : 0.062 + 0.035 * s), w * (kr ? 0.14 : 0.088 + 0.03 * s), w * (kr ? 0.055 : 0.034));
          if (i && j) {
            const o = j * (nx + 1) + i;
            I.push(o - nx - 2, o - 1, o - nx - 1, o - nx - 1, o - 1, o);
          }
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      return g;
    };
    const dekat = [bentuk(11, 14, 8, 50, 28, 9.5)],
      jauh = [bentuk(37, 10, 5, 104, 44, 11)],
      b = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    b.name = 'rimba';
    b.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRb;')
        .replace(
          '#include <fog_vertex>',
          '#include <fog_vertex>\nvRb = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;',
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRb;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
            {
              vec2 q = vRb.xz + vRb.y * vec2( .53, .41 );
              float a = texture2D( gfDerau, q / 21.0 ).b, c = texture2D( gfDerau, q.yx / 7.3 + .3 ).b,
                e = texture2D( gfDerau, q / 190.0 ).b;
              diffuseColor.rgb *= ( .35 + 1.3 * smoothstep( .28, .72, a * .55 + c * .45 ) ) * mix( .72, 1.3, e );
              diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.35, 1.08, .70 ), smoothstep( .5, .7,
                e ) * .6 );
            }`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
            {
              vec2 q = vRb.xz + vRb.y * vec2( .53, .41 );
              vec2 k = ( texture2D( gfDerau, q / 21.0 ).xy + texture2D( gfDerau, q / 7.3 ).xy - 1.0 ) * 1.5;
              normal = normalize( normal - ( viewMatrix * vec4( k.x, 0.0, k.y, 0.0 ) ).xyz );
            }`,
        );
    };
    b.customProgramCacheKey = () => 'tultrimba1';
    const D = [[], []],
      sungai = [
        [
          [-1500, 420],
          [-900, 560],
          [-500, 700],
          [0, 700],
          [420, 560],
          [900, 640],
          [1500, 900],
        ],
        [
          [-1400, -560],
          [-800, -520],
          [-300, -540],
          [120, -520],
          [520, -700],
          [1000, -820],
        ],
        [
          [330, -900],
          [360, -500],
          [420, 0],
          [430, 420],
          [330, 900],
        ],
      ];
    const taruh = (x, z, r, a) => {
      if (!bebas(x, z, r < 1100 ? 22 : 40) || blokPadat(x, z, guna) || guna.jalan?.(x, z, 16) || r < 330) return;
      D[r < 1050 ? 0 : 1].push([x, z, a + (q() < 0.5 ? PI : 0), R(0.75, 1.3), R(0.6, 1.25), R(0.72, 1.35)]);
    };
    for (const S of sungai)
      for (let i = 1; i < S.length; i++) {
        const [a, c] = [S[i - 1], S[i]],
          l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        for (let s = 0; s < l; s += 34) {
          if (q() < 0.22) continue;
          const t = s / l,
            x = a[0] + (c[0] - a[0]) * t + R(-14, 14),
            z = a[1] + (c[1] - a[1]) * t + R(-14, 14);
          taruh(x, z, Math.hypot(x - PUSAT[0], z - PUSAT[1]), -Math.atan2(c[1] - a[1], c[0] - a[0]) + R(-0.25, 0.25));
        }
      }
    for (let i = 0; i < 1500; i++) {
      const a = R(0, 2 * PI),
        r = 340 + 2300 * Math.pow(q(), 0.85),
        x = PUSAT[0] + Math.cos(a) * r,
        z = PUSAT[1] + Math.sin(a) * r,
        g = guna(x, z);
      if (g === 4 || (g === 1 && q() < 0.85) || (g === 2 && q() < 0.62)) continue;
      taruh(x, z, r, R(0, PI));
    }
    const o = new T.Object3D();
    [...dekat, ...jauh].forEach((g, k) => {
      const L = D[k];
      if (!L.length) return;
      const m = new T.InstancedMesh(g, b, L.length);
      L.forEach(([x, z, a, s, t, e], i) => {
        o.position.set(x, -0.2, z);
        o.rotation.y = a;
        o.scale.set(s * e, t, s / e);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.name = 'rimba';
      m.castShadow = m.receiveShadow = false;
      m.computeBoundingSphere();
      G.add(m);
    });
  }
  // rumpun pohon di sela rumah kampung: pekarangan, tepi gang, dan sudut kebun yang tidak dibangun. Undian sendiri supaya letak yang lain tetap
  {
    const u = pengacak(60606),
      P = [],
      C = [],
      I = [],
      nx = 6,
      nz = 4;
    const tj = Array.from({ length: 7 }, () => [
      (u() - 0.5) * 0.8,
      (u() - 0.5) * 0.7,
      0.2 + 0.18 * u(),
      0.55 + 0.45 * u(),
      0.72 + 0.5 * u(),
    ]);
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = i / nx - 0.5 + (u() - 0.5) * 0.07,
          z = j / nz - 0.5 + (u() - 0.5) * 0.09,
          luar = Math.hypot(x * 2, z * 2) > 0.98;
        let y = 0.22,
          w = 0.7;
        for (const [a, b, r, t, k] of tj) {
          const d = Math.hypot(x - a, z - b) / r;
          if (d < 1.1) {
            const v = t * Math.sqrt(Math.max(0, 1 - (d * d) / 1.3));
            if (v > y) {
              y = v;
              w = k;
            }
          }
        }
        P.push(x, luar ? -0.12 : y, z);
        C.push(w * 0.074, w * 0.098, w * 0.036);
        if (i && j) {
          const o = j * (nx + 1) + i;
          I.push(o - nx - 2, o - 1, o - nx - 1, o - nx - 1, o - 1, o);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    const b = G.children.find(m => m.name === 'rimba')?.material,
      L = [];
    for (let i = 0; i < 9000 && L.length < 1500; i++) {
      const a = u() * 2 * PI,
        r = 400 + 1900 * Math.pow(u(), 0.8),
        x = PUSAT[0] + Math.cos(a) * r,
        z = PUSAT[1] + Math.sin(a) * r,
        k = guna(x, z),
        pilih = u();
      if (
        k === 4 ||
        (k === 1 && pilih < 0.8) ||
        Math.sin(x / 71 + 2 * Math.sin(z / 97)) * Math.sin(z / 63 + x / 210) < -0.25 + 0.5 * pilih ||
        !bebas(x, z, 14) ||
        guna.jalan?.(x, z, 9)
      )
        continue;
      L.push([x, z, u() * PI, 16 + 32 * u() * u(), 11 + 15 * u(), 7 + 6.5 * u()]);
    }
    if (b && L.length) {
      const m = new T.InstancedMesh(g, b, L.length),
        o = new T.Object3D(),
        w = new T.Color();
      L.forEach(([x, z, a, s, d, h], i) => {
        o.position.set(x, 0, z);
        o.rotation.set(0, a, 0);
        o.scale.set(s, h, d);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.name = 'rimba';
      m.castShadow = m.receiveShadow = false;
      m.computeBoundingSphere();
      G.add(m);
    }
  }
  G.userData.letak = letak;
  return G;
}
export function kota(T, { gambar, guna, papan, hp = false }) {
  const polosan = hp || keadaan.hemat;
  const G = new T.Group();
  G.name = 'kota';
  let sd = 90210;
  const q = () => {
      sd = (sd + 0x6d2b79f5) | 0;
      let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    R = (a, b) => a + (b - a) * q();
  const kisi = (i, j) => {
      const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      return s - Math.floor(s);
    },
    halus = t => t * t * (3 - 2 * t),
    derau = (x, z) => {
      const i = Math.floor(x),
        j = Math.floor(z),
        u = halus(x - i),
        v = halus(z - j);
      return (
        (kisi(i, j) * (1 - u) + kisi(i + 1, j) * u) * (1 - v) + (kisi(i, j + 1) * (1 - u) + kisi(i + 1, j + 1) * u) * v
      );
    };
  // satu rumah = dua bidang atap dan empat dinding (jauh: dua dinding). Blok = rumah berjajar di kedua sisi gang
  // sisi: 1 = lengkap, 0 = tanpa dinding samping, 2 = dindingnya cuma di deret paling luar (dari jauh yang di dalam tertutup deret
  // depannya). Undiannya sama, jadi rumahnya persis sama
  const blok = (benih, luas, baris, w0, d0, sisi) => {
    const K = kumpulan(T, benih),
      b = luas / baris,
      AT = [0, 0, 1, 1, 3, 3, 2, 4, 6, 5];
    const ub = pengacak(benih * 977 + 5),
      S1 = (a, b) => a + (b - a) * ub(),
      CAT = [
        [1, 1, 1],
        [1, 0.97, 0.9],
        [0.93, 0.98, 0.95],
        [0.9, 0.95, 1.02],
        [1.02, 0.9, 0.8],
        [0.98, 0.93, 0.78],
        [0.82, 0.92, 0.8],
      ];
    // ragam bentuk memakai pengacak sendiri: limasan, dak beton dengan tandon, seng miring, teras, gudang samping, antena
    const ragam = (x, z, w, d, h, r) => {
      const c = Math.cos(r),
        s = Math.sin(r),
        f = (a, y, e) => [x + a * c + e * s, y, z - a * s + e * c],
        n = (a, y, e) => {
          const l = Math.hypot(a, y, e) || 1;
          return [(a * c + e * s) / l, y / l, (-a * s + e * c) / l];
        },
        W = w / 2,
        D = d / 2,
        u = ub(),
        t = S1(1.2, 2.7),
        [cb, ca, cm] = ragamAtap(S1(0.5, 1.05)),
        at = AT[(ub() * 10) | 0],
        ct = S1(0.7, 1.3),
        CT = CAT[(ub() * ub() * 7) | 0],
        cd = CT.map(k => k * ct),
        kaki = cd.map(k => k * 0.68),
        two = h > 4.4 ? 10 : ub() < 0.5 ? 9 : 8;
      if (u > 0.9) h *= 1.45;
      const kotak = (a0, a1, e0, e1, y0, y1, cc, atas = null, pt = 12) => {
        for (const g of [-1, 1]) {
          const E = g > 0 ? e1 : e0,
            A = g > 0 ? a1 : a0;
          K.bidang(
            [f(a0, y0, E), f(a1, y0, E), f(a1, y1, E), f(a0, y1, E)],
            n(0, 0, g),
            pt,
            cc,
            [0, 1, 0, 1],
            cc.map(k => k * 0.72),
          );
          K.bidang(
            [f(A, y0, e0), f(A, y0, e1), f(A, y1, e1), f(A, y1, e0)],
            n(g, 0, 0),
            12,
            cc,
            [0, 1, 0, 0.6],
            cc.map(k => k * 0.72),
          );
        }
        if (atas) K.bidang([f(a0, y1, e1), f(a1, y1, e1), f(a1, y1, e0), f(a0, y1, e0)], [0, 1, 0], atas[0], atas[1]);
      };
      for (const g of [-1, 1]) {
        K.bidang(
          [f(-W * g, 0, g * D), f(W * g, 0, g * D), f(W * g, h, g * D), f(-W * g, h, g * D)],
          n(0, 0, g),
          two,
          cd,
          ub() < 0.5 ? [0, 1, 0, 1] : [1, 0, 0, 1],
          kaki,
        );
        K.bidang(
          [f(g * W, 0, g * D), f(g * W, 0, -g * D), f(g * W, h, -g * D), f(g * W, h, g * D)],
          n(g, 0, 0),
          ub() < 0.3 ? 14 : 12,
          cd,
          [0, 1, 0, 0.6],
          kaki,
        );
      }
      if (u > 0.74) {
        // dak beton berbibir, tandon, ruang tangga atau jemuran
        const e = 0.7;
        for (const g of [-1, 1]) {
          K.bidang(
            [f(-W, h, g * D), f(W, h, g * D), f(W, h + e, g * D), f(-W, h + e, g * D)],
            n(0, 0, g),
            12,
            cd,
            [0, 1, 0.5, 0.62],
          );
          K.bidang(
            [f(g * W, h, -D), f(g * W, h, D), f(g * W, h + e, D), f(g * W, h + e, -D)],
            n(g, 0, 0),
            12,
            cd,
            [0, 1, 0.5, 0.62],
          );
        }
        K.bidang([f(-W, h + 0.15, D), f(W, h + 0.15, D), f(W, h + 0.15, -D), f(-W, h + 0.15, -D)], [0, 1, 0], 7, cm);
        const a = W * S1(-0.6, 0.1),
          b = D * S1(-0.5, 0.5);
        if (sisi && ub() < 0.6) kotak(a, a + W * 0.6, b - 1.4, b + 1.4, h, h + 2.4, cd, [ub() < 0.5 ? 4 : 7, ca]);
        if (sisi || ub() < 0.4) K.tandon(f(W * 0.6, 0, -D * 0.45), h + (ub() < 0.4 ? 1.6 : 0.1));
      } else if (u > 0.6) {
        const g = ub() < 0.5 ? 1 : -1,
          t1 = S1(0.8, 1.7),
          a2 = [4, 5, 6, 4][(ub() * 4) | 0];
        K.bidang(
          [
            f(-(W + 0.5) * g, h - 0.1, g * (D + 0.6)),
            f((W + 0.5) * g, h - 0.1, g * (D + 0.6)),
            f((W + 0.5) * g, h + t1, -g * (D + 0.3)),
            f(-(W + 0.5) * g, h + t1, -g * (D + 0.3)),
          ],
          n(0, d, g * t1),
          a2,
          ca,
          [0, 1, 0, 1],
          cb,
        );
        K.bidang(
          [f(-W * g, h, -g * D), f(W * g, h, -g * D), f(W * g, h + t1, -g * D), f(-W * g, h + t1, -g * D)],
          n(0, 0, -g),
          12,
          cd,
          [0, 1, 0.4, 0.8],
        );
        for (const j of [-1, 1])
          K.bidang(
            [f(j * W, h, g * D), f(j * W, h, -g * D), f(j * W, h + t1, -g * D)],
            n(j, 0, 0),
            12,
            cd,
            [0, 1, 0.4, 0.8],
          );
      } else {
        const L = Math.max(0.3, W - D * 0.9);
        for (const g of [-1, 1]) {
          K.bidang(
            [
              f(-(W + 0.6) * g, h - 0.25, g * (D + 0.6)),
              f((W + 0.6) * g, h - 0.25, g * (D + 0.6)),
              f(L * g, h + t, 0),
              f(-L * g, h + t, 0),
            ],
            n(0, D, g * t),
            at,
            ca,
            [0, 1, 0, 1],
            cb,
          );
          K.bidang(
            [f(g * (W + 0.6), h - 0.25, g * (D + 0.6)), f(g * (W + 0.6), h - 0.25, -g * (D + 0.6)), f(g * L, h + t, 0)],
            n(g * t, W - L + 0.01, 0),
            at,
            ca.map(k => k * 0.93),
            [0, 1, 0, 1],
            cb,
          );
        }
      }
      if (sisi && ub() < 0.42) {
        const g = ub() < 0.5 ? 1 : -1,
          b = S1(1.6, 3),
          a = W * S1(0.2, 0.8),
          y = Math.min(h - 0.4, 2.7);
        K.bidang(
          [f(-W * g, y - 0.4, g * (D + b)), f(a * g, y - 0.4, g * (D + b)), f(a * g, y, g * D), f(-W * g, y, g * D)],
          n(0, b, g * 0.4),
          [4, 5, 6][(ub() * 3) | 0],
          ca,
          [0, 1, 0, 0.35],
          cb,
        );
      } // teras seng
      if (sisi && ub() < 0.4) {
        const X = W * S1(-0.7, 0.7),
          Z = D * S1(-0.3, 0.3),
          y1 = h + t + S1(1.2, 3.4),
          gb = [0.35, 0.35, 0.36];
        for (const [a, b] of [
          [0.035, 0],
          [0, 0.035],
        ])
          K.bidang(
            [f(X - a, h, Z - b), f(X + a, h, Z + b), f(X + a, y1, Z + b), f(X - a, y1, Z - b)],
            n(b, 0, a),
            12,
            gb,
          );
        for (let j = 0; j < 3; j++)
          K.bidang(
            [
              f(X - 0.5 + j * 0.1, y1 - 0.2 - j * 0.16, Z),
              f(X + 0.5 - j * 0.1, y1 - 0.2 - j * 0.16, Z),
              f(X + 0.5 - j * 0.1, y1 - 0.15 - j * 0.16, Z),
              f(X - 0.5 + j * 0.1, y1 - 0.15 - j * 0.16, Z),
            ],
            [0, 1, 0],
            12,
            gb,
          );
      }
    };
    const satu = (x, z, w, d, h, r, tembok = true) => {
      if (!polosan && ub() < (sisi ? 0.54 : 0.3)) {
        for (let i = 0; i < 6; i++) q();
        /* sebanyak undian rumah biasa di bawah, supaya rumah sesudahnya tidak bergeser */ return ragam(
          x,
          z,
          w * S1(0.78, 1.02),
          d * S1(0.82, 1.1),
          h * S1(0.92, 1.14),
          r + S1(-0.06, 0.06),
        );
      }
      const c = Math.cos(r),
        s = Math.sin(r),
        f = (a, y, e) => [x + a * c + e * s, y, z - a * s + e * c],
        n = (a, y, e) => {
          const l = Math.hypot(a, y, e);
          return [(a * c + e * s) / l, y / l, (-a * s + e * c) / l];
        },
        W = w / 2,
        D = d / 2,
        t = R(1.3, 2.5),
        v = R(0.55, 1),
        at = AT[(q() * 10) | 0],
        [cb, ca] = ragamAtap(v),
        ct = R(0.72, 1.28),
        cd = [ct * R(0.97, 1.05), ct, ct * R(0.88, 1.02)],
        kaki = cd.map(k => k * 0.7),
        two = h > 4.4 ? 10 : 9;
      for (const g of [-1, 1]) {
        K.bidang(
          [
            f(-(W + 0.5) * g, h - 0.2, g * (D + 0.6)),
            f((W + 0.5) * g, h - 0.2, g * (D + 0.6)),
            f((W + 0.5) * g, h + t, 0),
            f(-(W + 0.5) * g, h + t, 0),
          ],
          n(0, D, g * t),
          at,
          ca,
          [0, 1, 0, 1],
          cb,
        );
        if (tembok)
          K.bidang(
            [f(-W * g, 0, g * D), f(W * g, 0, g * D), f(W * g, h, g * D), f(-W * g, h, g * D)],
            n(0, 0, g),
            two,
            cd,
            [0, 1, 0, 1],
            kaki,
          );
        if (sisi === 1) {
          K.bidang(
            [f(g * W, 0, g * D), f(g * W, 0, -g * D), f(g * W, h, -g * D), f(g * W, h, g * D)],
            n(g, 0, 0),
            12,
            cd,
            [0, 1, 0, 0.6],
            kaki,
          );
          K.bidang(
            [f(g * W, h, g * D), f(g * W, h, -g * D), f(g * W, h + t, 0)],
            n(g, 0, 0),
            12,
            cd,
            [0, 1, 0.6, 1],
            cd,
          );
        }
      }
    };
    for (let j = 0; j < baris; j++) {
      let x = -luas / 2;
      while (x < luas / 2 - w0 * 0.6) {
        const w = R(w0 * 0.75, w0 * 1.35),
          d = R(d0 * 0.8, d0 * 1.1);
        if (q() < 0.9)
          satu(
            x + w / 2,
            -luas / 2 + (j + 0.5) * b + (j % 2 ? -1 : 1) * b * 0.12 + R(-0.6, 0.6),
            w * 0.95,
            d,
            q() < 0.34 ? R(5.4, 7.2) : R(2.9, 4),
            R(-0.05, 0.05) + (q() < 0.12 ? PI / 2 : 0),
            sisi !== 2 || j === 0 || j === baris - 1,
          );
        x += w + (q() < 0.15 ? R(2, 6) : 0.2);
      }
    }
    // isian gang: pagar tembok, bedeng seng menempel, tandon di menara besi, jemuran, kandang. Pengacaknya sendiri, rumah di atas tidak bergeser
    if (sisi && !polosan) {
      const u = pengacak(benih * 311 + 9),
        S = (a, b) => a + (b - a) * u(),
        M = luas / 2,
        tegak = (x0, z0, x1, z1, y0, y1, c, p = 12) => {
          const l = Math.hypot(x1 - x0, z1 - z0) || 1,
            n = [-(z1 - z0) / l, 0, (x1 - x0) / l];
          for (const g of [-1, 1])
            K.bidang(
              [
                [x0, y0, z0],
                [x1, y0, z1],
                [x1, y1, z1],
                [x0, y1, z0],
              ],
              [n[0] * g, 0, n[2] * g],
              p,
              c,
              [0, 1, 0, 0.4],
              c.map(k => k * 0.62),
            );
        };
      for (let j = 0; j < baris; j++) {
        const z = -M + (j + 1) * b;
        for (let x = -M; x < M - 3;) {
          const l = S(4, 11),
            h = S(1.1, 2.3),
            c = [
              [0.86, 0.84, 0.78],
              [1, 1, 0.98],
              [0.62, 0.6, 0.55],
              [0.95, 0.82, 0.66],
            ][(u() * 4) | 0].map(k => k * S(0.75, 1.1)),
            p = [12, 14, 15, 12][(u() * 4) | 0],
            t = z + S(-0.5, 0.5);
          if (u() < 0.5) {
            tegak(x, t, Math.min(M, x + l), t + S(-0.3, 0.3), 0, h, c, p);
            if (u() < 0.45) tegak(x, t, x + S(-0.2, 0.2), t + (u() < 0.5 ? -1 : 1) * S(1.5, 3.2), 0, h, c, p);
          }
          x += l + S(0, 2.5);
        }
        for (let k = 0; k < 3; k++) {
          const x = S(-M + 3, M - 3),
            g = u() < 0.5 ? -1 : 1,
            w = S(1.6, 4),
            d = S(1.4, 2.8),
            h = S(2, 2.8),
            t = z + S(-1.4, 1.4),
            v = S(0.55, 1.05),
            c = [
              [1, 0.98, 0.95],
              [0.95, 0.72, 0.6],
              [0.8, 0.84, 0.9],
            ][(u() * 3) | 0].map(e => e * v);
          K.bidang(
            [
              [x - w, h - 0.35, t + g * d],
              [x + w, h - 0.35, t + g * d],
              [x + w, h, t - g * d],
              [x - w, h, t - g * d],
            ],
            [0, 0.98, g * 0.12],
            [4, 5, 6, 4][(u() * 4) | 0],
            c,
            [0, 1, 0, 0.6],
            c.map(e => e * 0.85),
          );
          tegak(
            x - w * 0.9,
            t,
            x + w * 0.9,
            t,
            0,
            h - 0.2,
            c.map(e => e * 0.7),
            13,
          );
        }
        if (u() < 0.7) {
          const x = S(-M + 3, M - 3),
            t = z + S(-1, 1),
            h = S(3.2, 5.6),
            e = 0.55;
          for (const [a, c] of [
            [-e, -e],
            [e, e],
          ])
            tegak(x + a - 0.05, t + c, x + a + 0.05, t + c, 0, h, [0.4, 0.4, 0.4]);
          K.bidang(
            [
              [x - 0.8, h, t + 0.8],
              [x + 0.8, h, t + 0.8],
              [x + 0.8, h, t - 0.8],
              [x - 0.8, h, t - 0.8],
            ],
            [0, 1, 0],
            7,
            [0.6, 0.6, 0.58],
          );
          K.tandon([x, 0, t], h - 0.6);
        }
        if (u() < 0.8) {
          const x = S(-M + 4, M - 8),
            t = z + S(-0.8, 0.8),
            n = (3 + u() * 4) | 0;
          for (let i = 0; i < n; i++) {
            const a = x + i * 0.85,
              c = [
                [0.92, 0.92, 0.9],
                [0.3, 0.38, 0.55],
                [0.62, 0.22, 0.2],
                [0.75, 0.7, 0.52],
                [0.28, 0.3, 0.32],
              ][(u() * 5) | 0];
            tegak(a, t, a + S(0.45, 0.78), t + 0.04, 1.85 - S(0.5, 1.05), 1.85, c);
          }
        }
      }
    }
    return K.geo();
  };
  const DEKAT = [blok(3, 62, 5, 8.5, 9, 1), blok(4, 62, 5, 9.5, 8.6, 1), blok(5, 62, 4, 11, 10, 1)],
    JAUH = [blok(6, 124, 6, 15, 14), blok(7, 124, 6, 17, 13)],
    bahan = bahanSekitar(T, gambar);
  const besar = polosan ? null : kejauhan(T, { gambar, guna, bahan }),
    kena = (x, z, r) => besar?.userData.letak.some(([a, b, c]) => c > 20 && Math.hypot(x - a, z - b) < r + c * 0.7);
  if (besar) {
    G.add(besar);
    G.add(jalanSelatan(T, besar.userData.kabel));
  }
  // bentuk dari jauh, dipakai mode ringan dan HP (tampilan/jarak/): [mulai dari sekian meter, bentuknya]
  [
    [3, 62, 5, 8.5, 9],
    [4, 62, 5, 9.5, 8.6],
    [5, 62, 4, 11, 10],
  ].forEach((a, i) => {
    DEKAT[i].userData.jauh = () => [
      [300, blok(...a, 0)],
      [620, blok(...a, 2)],
    ];
  });
  [
    [6, 124, 6, 15, 14],
    [7, 124, 6, 17, 13],
  ].forEach((a, i) => {
    JAUH[i].userData.jauh = () => [[800, blok(...a, 2)]];
  });
  const muat = (r, x, z, k) => {
    for (const [a, b] of [
      [0, 0],
      [45, 0],
      [-45, 0],
      [0, 45],
      [0, -45],
    ])
      if (diKampus(x + a, z + b)) return false;
    if (x > -190 && x < 150 && z > -170 && z < 110) return false;
    const n = derau(x / 340 + 7, z / 340 + 3);
    if (!hp && r < 1700)
      return k === 2
        ? n > 0.08
        : k === 1
          ? r > 1150 && n > 0.36
          : k === 5
            ? r > 560 && n > 0.36
            : k !== 4 && n > (r < 700 ? 0.13 : 0.08);
    return k === 2
      ? n > 0.12
      : k === 1
        ? r > 1500 && n > 0.42
        : k === 5
          ? r > 700 && n > 0.5
          : r > (x > 0 ? 820 : 560) && n > 0.3;
  };
  let lewat = 0; // papan pohon yang tidak jadi dipasang, tetap dihitung di batasnya supaya undiannya sama
  const pohon = [],
    isi = (L, B, r0, r1, jur, nama) => {
      const S = Array.from({ length: jur }, () => B.map(() => []));
      for (let x = -r1; x < r1; x += L)
        for (let z = -r1; z < r1; z += L) {
          const X = PUSAT[0] + x + R(-6, 6),
            Z = PUSAT[1] + z + R(-6, 6),
            r = Math.hypot(x, z);
          if (r < r0 || r > r1 || !muat(r, X, Z, guna(X, Z))) {
            if (
              r < r1 &&
              r > r0 &&
              q() < (hp ? 0.5 : 0.4) &&
              pohon.length + lewat < (hp ? 500 : 1700) &&
              !diKampus(X, Z)
            )
              pohon.push([X, Z, R(3, 5.6), R(3.6, 6.4)]);
            continue;
          }
          const bentrok = kena(X, Z, L * 0.35) || diSukabirus(X, Z, L * 0.45),
            taruh = p => {
              if (bentrok) lewat++;
              else pohon.push(p);
            },
            wadah = S[Math.floor(((Math.atan2(z, x) / (2 * PI) + 1) % 1) * jur)][(q() * B.length) | 0],
            letak = [X, Z, Math.round(derau(X / 600, Z / 600) * 6) * 0.35 + (q() < 0.5 ? 0 : PI)];
          if (!bentrok) wadah.push(letak);
          // papannya setinggi 2 satuan, jadi pohon kampung 5-8 m: satu sampai satu setengah rumah
          if (q() < (hp ? 0.8 : 0.45)) taruh([X + R(-L, L) / 2, Z + R(-L, L) / 2, R(1.8, 3.2), R(2.6, 4.2)]);
          if (!hp && r < 1700)
            for (let i = r < 900 ? 2 : 1; i--;) taruh([X + R(-L, L) / 2, Z + R(-L, L) / 2, R(1.2, 2.3), R(1.6, 2.8)]);
        }
      const o = new T.Object3D();
      for (const s of S)
        s.forEach((D, k) => {
          if (!D.length) return;
          const m = new T.InstancedMesh(B[k], bahan, D.length);
          D.forEach(([x, z, a], i) => {
            o.position.set(x, 0, z);
            o.rotation.y = a;
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
          });
          m.name = nama;
          m.castShadow = m.receiveShadow = false;
          m.computeBoundingSphere();
          G.add(m);
        });
    };
  if (!hp) {
    const S = DEKAT.map(() => []);
    for (let i = -9; i < 9; i++)
      for (let j = -9; j < 9; j++) {
        const X = (i + 0.5) * SEL,
          Z = (j + 0.5) * SEL;
        if (!blokPadat(X, Z, guna)) continue;
        const u = kisi(i, j);
        S[(u * 3) | 0].push([X, Z, (u * 6) % 1 < 0.5 ? 0 : PI]);
        for (let k = 0; k < 7; k++)
          pohon.push([
            X + (kisi(i + k * 3.1, j) - 0.5) * SEL,
            Z + (kisi(i, j + k * 2.7) - 0.5) * SEL,
            1.3 + 1.7 * kisi(k, i + j),
            2 + 1.9 * kisi(k + 9, i - j),
          ]);
      }
    const o = new T.Object3D();
    S.forEach((D, k) => {
      if (!D.length) return;
      const m = new T.InstancedMesh(DEKAT[k], bahan, D.length);
      D.forEach(([x, z, a], i) => {
        o.position.set(x, 0, z);
        o.rotation.y = a;
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.name = 'kotadekat';
      m.castShadow = m.receiveShadow = false;
      m.computeBoundingSphere();
      G.add(m);
    });
  }
  isi(62, hp ? DEKAT.slice(0, 2) : DEKAT, 450, hp ? 900 : 1250, hp ? 14 : 28, 'kotadekat');
  isi(124, hp ? JAUH.slice(0, 1) : JAUH, hp ? 900 : 1250, hp ? 1600 : 2900, hp ? 14 : 28, 'kotajauh');
  // semak bergerombol di ladang dan tegalan dekat kampus: tajuk pohon kecil yang batangnya terbenam
  const semak = [];
  for (let i = 0; i < 40000 && semak.length < (hp ? 260 : 900); i++) {
    const a = R(0, 2 * PI),
      r = Math.sqrt(R(90 * 90, 620 * 620)),
      x = PUSAT[0] + Math.cos(a) * r,
      z = PUSAT[1] + Math.sin(a) * r,
      g = guna(x, z);
    if (
      (g !== 0 && g !== 3 && g !== 5) ||
      derau(x / 38, z / 38) < 0.52 ||
      diKampus(x, z) ||
      (x > -190 && x < 46 && z > -170 && z < 240) ||
      guna.jalan?.(x, z, 3)
    )
      continue;
    const h = R(1.3, 4.6);
    semak.push([x, z, h * R(1.1, 1.6), h, -h * R(0.38, 0.5)]);
  }
  if (papan) {
    const p = papan(pohon);
    if (!hp)
      p.traverse(m => {
        if (m.instanceColor) {
          const a = m.instanceColor.array;
          for (let i = 0; i < a.length; i += 3) {
            const k = 1.05 + 0.55 * kisi(i, 7),
              h = kisi(i, 13);
            a[i] *= k * (0.92 + 0.22 * h);
            a[i + 1] *= k * 1.04;
            a[i + 2] *= k * (1.12 - 0.2 * h);
          }
        }
      });
    G.add(p);
    G.add(papan(semak));
  }
  return G;
}
