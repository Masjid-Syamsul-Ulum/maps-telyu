// Sisi depan kampus: gerbang, tembok nama, lapangan, tempat teduh motor, gerbang tengah, toko, parkiran, tugu, dan bundaran.
// Dipanggil index.js.
import { pelengkap } from '../pelengkap.js';
import { rinci } from '../../perkakas/rinci.js';
import { JALAN } from '../kampus.js';
import { diJalan } from '../../perkakas/simpang.js';
import { fasad, undi } from '../../perkakas/fasad.js';
import { PI, kot, BUNDAR, TUGU, geserGaris, SHELTER } from './denah.js';
import { mobil } from './mobil.js';
const AIR = (D, F, x, z, r) => {
  D.kotak(x, z, 1.4, 0.4, 0, 0.4, r, F.cat('#d8641f'));
  D.kotak(x, z, 1.4, 0.24, 0.4, 0.85, r, F.cat('#d8641f'));
}; // pembatas air jingga
export async function depan(K, T) {
  const D = K.daerah('gerbangdepan'),
    { R, C } = K,
    PUTIH = '#e8e8e4',
    F = fasad(T, D, K),
    hp = K.ringkas;
  // gerbang depan: pilar papan kayu bergaris lampu di antara kedua jalur, dua sayap kanopi abu yang melengkung keluar dari puncaknya, tiang
  // hitam ramping di ujungnya
  await K.jeda();
  {
    const X = -482.35,
      z0 = 436.2,
      z1 = 444.2,
      G = '#b4b8ba';
    const p = kot(X - 0.85, 437, X + 0.85, 443.4);
    D.dinding(p, 0, 4.9, '#8b9093');
    for (const f of F.sisi(p)) {
      const l = f.L;
      if (l > 3) {
        f(0.5, l - 0.5, 0.3, 4.2, '#5e382c', { maju: 0.02 });
        for (let v = 0.35, k = 0; v < 4; v += hp ? 0.8 : 0.4, k++)
          f.kotak(0.55, l - 0.55, v, v + (hp ? 0.7 : 0.33), 0.06, F.cat(k % 3 ? '#7a4a3c' : '#6d4034'));
        for (const v of [1.05, 2.25, 3.45]) f(0.6, l - 0.6, v, v + 0.06, '#f4f2ea', { maju: 0.075 });
        f.kotak(l * 0.72 - 0.5, l * 0.72 + 0.5, 1.2, 2.5, 0.3, '#d6d8d7');
        f(l * 0.72 - 0.38, l * 0.72 + 0.38, 1.32, 2.38, '#20282c', { b: 'kaca', maju: 0.32 });
        f(l * 0.42 - 0.55, l * 0.42 + 0.55, 0.2, 2.5, '#d6d8d7', { maju: 0.085 });
        f(l * 0.42 - 0.42, l * 0.42 + 0.42, 0.2, 2.38, '#2b2e2d', { maju: 0.1 });
      } else {
        F.jendela(f, 0.25, l - 0.25, 1, 3.1, { bagi: 2, kusen: '#3a3e41', tirai: 0 });
        f(l / 2 - 0.28, l / 2 + 0.28, 3.6, 4.2, F.cat('#b3372c'), { maju: 0.04 });
        f(l / 2 - 0.18, l / 2 + 0.18, 3.72, 4.08, '#e8e8e4', { maju: 0.05 });
      }
      f.kotak(0, l, 0, 0.22, 0.08, '#7d8184');
    }
    for (const [e, jauh] of [
      [-1, 8.9],
      [1, 6.1],
    ]) {
      const Q = [
        [0.86, 3.5],
        [0.95, 4.25],
        [1.3, 4.8],
        [2, 5.1],
        [jauh * 0.6, 5.45],
        [jauh, 5.85],
      ];
      for (let i = 0; i < Q.length - 1; i++) {
        const [a, y] = Q[i],
          [b, v] = Q[i + 1],
          n = [y - v, b - a];
        for (const [s, w] of [
          [1, G],
          [-1, '#c6c9ca'],
        ]) {
          const o = s > 0 ? 0.34 : 0;
          D.bidang(
            'tembok',
            [
              [X + e * a, y + o, z0],
              [X + e * b, v + o, z0],
              [X + e * b, v + o, z1],
              [X + e * a, y + o, z1],
            ],
            [n[0] * e * s, n[1] * s, 0],
            C(w),
          );
        }
        for (const [z, d] of [
          [z0, -1],
          [z1, 1],
        ])
          D.bidang(
            'tembok',
            [
              [X + e * a, y, z],
              [X + e * b, v, z],
              [X + e * b, v + 0.34, z],
              [X + e * a, y + 0.34, z],
            ],
            [0, 0, d],
            C('#8f9497'),
          );
      }
      D.bidang(
        'tembok',
        [
          [X + e * jauh, 5.85, z0],
          [X + e * jauh, 5.85, z1],
          [X + e * jauh, 6.19, z1],
          [X + e * jauh, 6.19, z0],
        ],
        [e, 0, 0],
        C('#8f9497'),
      );
      for (const z of [z0 + 0.7, z1 - 0.7])
        for (const d of [-0.8, 0.8])
          D.balok([X + e * (jauh + 0.35), 0, z], [X + e * (jauh - 0.5), 5.8, z + d], 0.1, '#25282a');
    }
    // palang belang, mesin tiket, pembatas air jingga
    for (const [x, ke, l] of [
      [X - 1, -1, 5.2],
      [X + 1, 1, 3.6],
    ]) {
      const e = ke;
      D.kotak(x, 445.2, 0.34, 0.42, 0, 1.1, 0, '#c9a02f');
      const P = t => [x + e * t * 0.6, 1 + t * 0.8, 445.2];
      for (let k = 0; k < 6; k++) D.balok(P((k * l) / 6), P(((k + 1) * l) / 6), 0.1, k % 2 ? '#e6e4de' : F.MR);
      D.kotak(x, 446.4, 0.36, 0.36, 0, 1.35, 0, '#2b2e30');
    }
    for (const [x, z] of [
      [-491.6, 450.6],
      [-491.6, 452.2],
      [-475.8, 451],
    ])
      AIR(D, F, x, z, 1.57);
  }
  // tembok nama putih di pojok, papan reklame kanvas di tepi boulevard
  await K.jeda();
  {
    const f = F.depan([-501.4, 441.2], [-495.2, 441.2]),
      n = Math.round(f.L);
    f.kotak(-0.4, f.L + 0.4, 0, 0.4, 1, '#8b8e8f', { mulai: -0.5 });
    f.kotak(0, f.L, 0.4, 2, 0.4, '#e9e9e5', { mulai: -0.2 });
    F.tulis(f, 0.4, f.L - 0.4, 0.7, 1.7, { teks: ['Telkom University'], warna: '#4a4d50' }, { maju: 0.22 });
    f.kotak(-0.5, f.L * 0.7, 0.4, 2.35, 0.16, F.MR, { mulai: -0.5 });
    void n;
    for (const [A, B] of [
      [
        [-500.8, 428.1],
        [-491.6, 428.1],
      ],
      [
        [-491.6, 427.9],
        [-500.8, 427.9],
      ],
    ]) {
      const g = F.depan(A, B);
      F.tulis(
        g,
        0.1,
        g.L - 0.1,
        3.3,
        7,
        hp
          ? { teks: [''], latar: '#d9782c' }
          : (c, w, h) => {
              c.fillStyle = '#eceae4';
              c.fillRect(0, 0, w, h);
              c.fillStyle = '#e07a22';
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(w * 0.56, 0);
              c.lineTo(w * 0.42, h);
              c.lineTo(0, h);
              c.fill();
              c.fillStyle = '#c3d0d8';
              c.fillRect(w * 0.6, h * 0.14, w * 0.34, h * 0.5);
              c.fillStyle = '#8fa39a';
              c.fillRect(w * 0.6, h * 0.42, w * 0.34, h * 0.22);
              c.fillStyle = '#ffffff';
              c.font = `800 ${(h * 0.2) | 0}px Arial`;
              c.textBaseline = 'middle';
              c.fillText('Telkom', w * 0.05, h * 0.26);
              c.fillText('University', w * 0.05, h * 0.48);
              c.fillRect(w * 0.05, h * 0.68, w * 0.3, h * 0.04);
              c.fillRect(w * 0.05, h * 0.77, w * 0.24, h * 0.04);
              c.fillStyle = '#b3372c';
              c.fillRect(w * 0.6, h * 0.74, w * 0.34, h * 0.1);
            },
        { maju: 0.2 },
      );
    }
  }
  // tembok putih berpilar dengan panel bilah merah di tepi jalan raya
  await K.jeda();
  {
    const S = geserGaris(JALAN.raya[0], -8.6),
      MB = F.cat('#a3322b');
    for (let i = 0; i < S.length - 1; i++) {
      await K.jeda();
      const [A, B] = [S[i], S[i + 1]];
      if (A[0] < -620 || A[0] > -402) continue;
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.max(1, Math.round(L / 3.4));
      for (let k = 0; k < n; k++) {
        const P = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t],
          a = P(k / n),
          b = P((k + 1) / n),
          m = P((k + 0.5) / n);
        if ((m[0] > -504 && m[0] < -472) || diJalan(...m, 2.4) || diJalan(...a, 1.4)) continue;
        const f = F.depan(a, b),
          l = f.L;
        f.kotak(-0.4, 0.4, 0, 1.85, 0.4, '#e6e4dd', { mulai: -0.2 });
        if (!hp) {
          f.kotak(-0.46, 0.46, 1.85, 1.95, 0.52, '#d8d6cf', { mulai: -0.26 });
          for (const e of [0.21, -0.21])
            for (const v of [1.15, 1.45]) f(-0.1, 0.1, v, v + 0.16, '#3a3c3d', { maju: e });
        }
        f.kotak(0.4, l - 0.4, 0, 0.55, 0.22, '#dedcd5', { mulai: -0.11 });
        if (hp) f.kotak(0.4, l - 0.4, 0.6, 1.6, 0.06, MB, { mulai: -0.03 });
        else {
          for (const v of [0.62, 1.55]) f.kotak(0.4, l - 0.4, v, v + 0.08, 0.07, MB, { mulai: -0.035 });
          for (let j = 0; j < 9; j++) {
            const u = 0.5 + ((l - 1) * (j + 0.5)) / 9;
            f.kotak(u - 0.07, u + 0.07, 0.66, 1.58, 0.04, MB, { mulai: -0.02 });
          }
        }
      }
    }
    for (const [x, z, r] of [
      [-560, 444.2, 0],
      [-548, 443.6, 0],
      [-463, 471, 0.7],
      [-438, 493.5, 0.7],
    ])
      AIR(D, F, x, z, r);
  }
  // lapangan rumput: gawang kecil, gawang besar, dan palang besi putih
  await K.jeda();
  {
    const gw = (x, z, r, w, h, d) => {
      const c = Math.cos(r),
        s = Math.sin(r),
        f = (u, v, y) => [x + c * u - s * v, y, z + s * u + c * v];
      for (const e of [-w / 2, w / 2]) {
        D.balok(f(e, 0, 0), f(e, 0, h), 0.08, PUTIH);
        D.balok(f(e, 0, h), f(e, d, 0.05), 0.05, PUTIH);
      }
      D.balok(f(-w / 2, 0, h), f(w / 2, 0, h), 0.09, PUTIH);
    };
    gw(-539, 386, PI, 5.6, 2.2, 1.6);
    for (const [x, z, r] of [
      [-560, 387, PI],
      [-522, 387, PI],
      [-514, 398, -PI / 2],
      [-514, 424, -PI / 2],
      [-565, 402, PI / 2],
      [-548, 437, 0],
      [-528, 437, 0],
    ])
      gw(x, z, r, 2.6, 1, 0.8);
    for (let i = 0; i < 4; i++)
      for (const z of [430, 432]) {
        D.tabung(-565 + i * 1.8, z, 0.05, 0, 2.4, PUTIH, { n: 6 });
        if (i < 3) D.balok([-565 + i * 1.8, 2.4, z], [-563.2 + i * 1.8, 2.4, z], 0.06, PUTIH);
        if (z < 431) D.balok([-565 + i * 1.8, 2.4, 430], [-565 + i * 1.8, 2.4, 432], 0.06, PUTIH);
      }
  }
  // tempat teduh motor: atap seng di atas tiang besi
  await K.jeda();
  for (const p of SHELTER) {
    await K.jeda();
    D.limas(p, 2.7, 0.5, '#8d8a84', { b: 'seng', lebih: 0.3 });
    const [a, b, c, d] = p,
      n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4));
    for (let k = 0; k <= n; k++)
      for (const [u, v] of [
        [a, d],
        [b, c],
      ])
        D.kotak(u[0] + ((v[0] - u[0]) * k) / n, u[1] + ((v[1] - u[1]) * k) / n, 0.1, 0.1, 0, 2.7, 0, '#8a3b2c', {
          atap: false,
        });
  }
  // gerbang tengah: pos krem berkaki merah, pagar geser putih, papan penunjuk, tembok nama merah, dan pagar proyek
  await K.jeda();
  {
    const pos = (x, z, w, d, r, h, lebih) => {
      const p = D.sudut(x, z, w, d, r);
      D.kotak(x, z, w + 0.5, d + 0.5, 0, 0.16, r, '#b1ada2');
      D.dinding(p, 0.1, h, '#e0d6bd');
      for (const f of F.sisi(p)) {
        f.kotak(0, f.L, 0.16, 0.85, 0.05, F.LM);
        F.jendela(f, 0.28, f.L - 0.28, 1.15, 2.2, {
          bagi: Math.max(2, Math.round(f.L / 1.1)),
          kusen: '#22282a',
          lebar: 0.07,
          kaca: '#30383b',
          tirai: 0,
        });
      }
      const g = D.geser(p, lebih);
      D.dinding(g, h, h + 0.5, F.LM, { kaki: 1 });
      D.plat(g, h, '#cfc7b3', { turun: true });
      D.plat(g, h + 0.5, '#7d4a40');
      return p;
    };
    const g2 = pos(-387.5, 533.4, 2.1, 3, 0.72, 2.6, 0.55);
    D.kotak(-387.5, 533.4, 0.16, 1.5, 3.35, 4.05, 0.72 + PI / 2, F.cat('#2f9a6a'));
    D.kotak(-387.5, 533.4, 1.5, 0.16, 3.35, 4.05, 0.72, F.cat('#2f9a6a'));
    for (const p of [D.sudut(-387.5, 533.4, 1.5, 0.16, 0.72), D.sudut(-387.5, 533.4, 0.16, 1.5, 0.72)])
      for (const f of F.sisi(p))
        if (f.L > 1) F.tulis(f, 0.08, 1.42, 3.42, 4, { teks: ['GATE 2'], warna: '#eef2ee' }, { maju: 0.02 });
    pos(-345.2, 465.8, 1.7, 4.6, 0.86, 2.6, 0.8);
    D.limas(D.sudut(-345.2, 465.8, 2.8, 5.6, 0.86), 3.1, 0.7, '#7d3a30', { b: 'tembok', lebih: 0.3 });
    // palem kipas di pojok keluar: batang ramping, daunnya kipas bersirip yang melengkung turun
    for (const [x, z, h, r] of [
      [-311.8, 461.4, 2.6, 2],
      [-312.8, 466.4, 3.3, 2.1],
    ]) {
      D.tabung(x, z, 0.1, 0, h, '#3f372e', { n: 6 });
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          naik = 1.1 - (i / 18) * 1.75,
          p = (d, s) => {
            const j = a + s,
              y = h + Math.sin(naik) * d - 0.16 * d * d;
            return [x + Math.cos(j) * Math.cos(naik) * d, y, z + Math.sin(j) * Math.cos(naik) * d];
          },
          w = ['#33552b', '#3d6331', '#486d37', '#566a38'][i % 4];
        for (let k = -4; k <= 4; k++) {
          const s = k * 0.13,
            u = r * (1 - Math.abs(k) * 0.05);
          D.bidang('genteng', [p(0.45, 0), p(u * 0.75, s - 0.05), p(u, s), p(u * 0.75, s + 0.05)], [0, 1, 0], C(w));
        }
      }
    }
    {
      const g = F.depan([-308.75, 463.9], [-309.4, 463.2]);
      D.tabung(-309.1, 463.58, 0.035, 0, 1.4, '#3a4046', { n: 6 });
      g.kotak(0, g.L, 1.05, 2.3, 0.04, '#2166b4');
      for (const maju of [0.03])
        F.tulis(g, 0.05, g.L - 0.05, 1.12, 1.55, { teks: ['KELUAR', 'EXIT'], warna: '#f4f6f8' }, { maju });
      F.tulis(g, 0.15, g.L - 0.15, 1.6, 2.24, { teks: ['→'], warna: '#f4f6f8' }, { maju: 0.03 });
    }
    {
      const f = F.depan([-337.6, 468.4], [-339, 466.6]);
      f.kotak(-0.1, f.L + 0.1, 0, 0.35, 0.5, '#8b8e8f', { mulai: -0.25 });
      f.kotak(0, f.L, 0.35, 1.7, 0.3, '#e8e8e4', { mulai: -0.15 });
      F.tulis(
        f,
        0.1,
        f.L - 0.1,
        0.6,
        1.5,
        { teks: ['Telkom Applied', 'Science School'], warna: ['#3a3d40', '#d0682a'] },
        { maju: 0.17 },
      );
    }
    for (const [x, z] of [
      [-391, 525.4],
      [-377.4, 534.4],
    ]) {
      D.kotak(x, z, 0.3, 0.3, 0, 1.3, 0.7, '#2b2e30');
      D.kotak(x, z, 0.5, 0.34, 1.3, 1.36, 0.7, '#c9a02f');
    }
    for (const [A, B] of [
      [
        [-374.6, 536.6],
        [-379.4, 543.6],
      ],
      [
        [-392.4, 524.6],
        [-398, 529],
      ],
    ]) {
      F.pagarpipa([A, B], { h: 1.7, baris: 4, jarak: 0.8, warna: '#dedfdb', t: 0.06 });
      for (const p of [A, B]) D.kotak(...p, 0.5, 0.5, 0, 2, 0.7, '#e6e4dd');
    }
    // papan penunjuk putih tinggi: nama kampus dan lima fakultas dengan kotak panah berwarna
    {
      const f = F.depan([-375.2, 531.2], [-377.4, 529.2]),
        W = ['#26282a', '#2f5fa8', '#2c8f8a', '#3f8f42', '#d9782c'];
      void f;
      const g = F.depan([-391.2, 536.6], [-389.6, 538.2]);
      for (const [s, k] of [[g.N[2] > 0 ? g : F.depan([-389.6, 538.2], [-391.2, 536.6]), 1]]) {
        s.kotak(0, s.L, 0, 3.6, 0.22, '#e9e9e5', { mulai: -0.11 });
        if (!hp) {
          F.tulis(s, 0.15, s.L - 0.15, 2.85, 3.45, { teks: ['Telkom University'], warna: '#a3322b' }, { maju: 0.13 });
          [
            'University Center',
            'Telkom Engineering School',
            'Business School',
            'Applied Science School',
            'Creative Industries School',
          ].forEach((t, i) => {
            const v = 2.35 - i * 0.42;
            s(0.15, 0.5, v, v + 0.34, W[i], { maju: 0.13, b: 'tembok' });
            F.tulis(s, 0.58, s.L - 0.12, v, v + 0.34, { teks: [t], warna: '#33373a', rata: 'left' }, { maju: 0.13 });
          });
        }
      }
    }
    // tembok nama merah di barat pertemuan dengan jalan raya
    {
      const f = F.depan([-408.4, 519.6], [-403.6, 524.2]);
      f.kotak(0, f.L, 0, 1.9, 0.4, F.cat('#a8332c'), { mulai: -0.2 });
      f.kotak(-0.3, f.L + 0.3, 0, 0.4, 0.8, '#8b8e8f', { mulai: -0.4 });
      F.tulis(f, 0.4, f.L - 0.4, 0.75, 1.55, { teks: ['Telkom University'], warna: '#efede6' }, { maju: 0.22 });
    }
    for (const [x, z, r] of [
      [-372.4, 531, -0.8],
      [-371.2, 529.8, -0.8],
      [-393.5, 526.4, 0.7],
    ])
      AIR(D, F, x, z, r);
    // dinding panel bergambar di sisi luar parkiran FKS
    for (const [A, B] of [
      [
        [-331.6, 507.2],
        [-286, 543.7],
      ],
    ]) {
      const f0 = F.depan(A, B),
        f = f0.N[A[0] < -300 ? 0 : 2] * (A[0] < -300 ? 1 : -1) > 0 ? f0 : F.depan(B, A),
        n = Math.round(f0.L / 4.2),
        l = f.L / n;
      f.kotak(0, f.L, 0.1, 2.3, 0.08, '#dfe1e0', { mulai: -0.04 });
      for (let k = 0; k < n; k++) {
        const u = k * l,
          q = undi(k, 5);
        f(u + 0.08, u + l - 0.08, 0.75, 2.2, ['#9aa9b5', '#aeb9c0', '#8797a3'][k % 3], { maju: 0.05 });
        f(u + 0.08, u + l - 0.08, 0.75, 1.15 + 0.3 * q, '#6d7a83', { maju: 0.055 });
        if (k % 2) f(u + l * 0.3, u + l * 0.7, 1, 1.7 + 0.3 * q, '#d5d9da', { maju: 0.06 });
        f(u, u + l, 0.3, 0.7, k % 4 ? '#3f5f8c' : F.cat('#a8332c'), { maju: 0.05 });
      }
    }
    // pagar proyek setinggi dua meter
    const H = [
      [-363, 518.4],
      [-369.5, 525.2],
      [-373.6, 530.6],
    ];
    for (let i = 0; i < H.length - 1; i++) {
      const f = F.depan(H[i + 1], H[i]),
        n = Math.round(f.L / 2.4),
        b = F.depan(H[i], H[i + 1]);
      f.kotak(0, f.L, 0.05, 2.1, 0.06, '#d3d5d5', { mulai: -0.03 });
      for (let k = 0; k <= n; k++)
        f.kotak((f.L * k) / n - 0.05, (f.L * k) / n + 0.05, 0, 2.2, 0.1, '#8b9092', { mulai: -0.05 });
      for (const s of [f, b]) {
        s(0, s.L, 0.05, 0.45, '#6d7579', { maju: 0.045 });
        if (s.N[0] - s.N[2] < 0 || i % 2)
          F.tulis(
            s,
            0.5,
            Math.min(s.L - 0.3, 6.4),
            0.6,
            1.9,
            {
              teks: [
                'MOHON MAAF AKTIVITAS ANDA TERGANGGU',
                'SEDANG ADA PEKERJAAN PEMBANGUNAN',
                'AREA PARKIR MOTOR GATE 1',
              ],
              warna: '#4a5054',
            },
            { maju: 0.05 },
          );
      }
    }
  }
  // paviliun toko: kaca penuh berbingkai putih di atas undakan batu gelap, atap datar abu, parabola di atapnya
  await K.jeda();
  {
    const x = -352.6,
      z = 514.8,
      r = 0.79,
      w = 12.5,
      d = 6,
      p = D.sudut(x, z, w, d, r);
    for (let k = 0; k < 3; k++)
      D.kotak(x, z, w + 2.6 - k * 0.7, d + 2.6 - k * 0.7, k * 0.2, 0.2 + k * 0.2, r, k % 2 ? '#55585a' : '#4a4d4f');
    D.dinding(p, 0.6, 3.7, '#dfe0dc', { kaki: 1 });
    for (const f of F.sisi(p))
      F.dindingkaca(f, 0.25, f.L - 0.25, 0.7, 3.3, {
        kolom: Math.round(f.L / 1.6),
        baris: 1,
        rangka: '#e4e5e2',
        kaca: '#2c3539',
      });
    D.kotak(x, z, w + 1.6, d + 1.6, 3.7, 4.2, r, '#a4a8aa', { bawah: true });
    D.tabung(x - 2, z + 1, 0.07, 4.2, 5.2, '#8b8f91', { n: 6 });
    D.tabung(x - 2, z + 1, 0.25, 5, 5.5, '#cfd1cf', { n: hp ? 8 : 14, r1: 1.3, tutup: false });
    D.tabung(x - 2, z + 1, 0.25, 5.02, 5.48, '#b9bcba', { n: hp ? 8 : 14, r1: 1.24, tutup: true });
  }
  // tiga tiang bendera, papan petunjuk masuk, lampu bola di median
  await K.jeda();
  {
    for (const [x, z] of [
      [-354.6, 471.6],
      [-353.6, 472.6],
      [-352.6, 473.6],
    ]) {
      D.tabung(x, z, 0.06, 0, 9, '#dcddda', { n: hp ? 5 : 8, r1: 0.04, tutup: false });
      D.kotak(x, z, 0.5, 0.5, 0, 0.3, 0.7, '#b1ada2');
    }
    {
      const f = F.depan([-339.6, 469], [-340.4, 468]);
      D.tabung(-340, 468.5, 0.04, 0, 2.2, '#b9bcbb', { n: 5 });
      F.papan(f, 0, f.L, 1.5, 2.1, { teks: ['MASUK'], latar: '#1f58a8', warna: '#eef0f0' });
    }
  }
  // parkiran mobil besar: bak beton, tong kuning, papan peringatan, kontainer; tempat teduh motor di samping pintu masuk
  await K.jeda();
  {
    D.kotak(-603.6, 404, 3, 2, 0, 1, 0.7, '#a5a39b');
    D.plat(D.sudut(-603.6, 404, 2.6, 1.6, 0.7), 1.01, '#4a4a40');
    for (const [x, z] of [
      [-589.3, 366],
      [-589.4, 407.6],
      [-608, 367],
      [-608, 393.6],
    ])
      F.tong(x, z, F.cat('#c9a22c'));
    {
      const f = F.depan([-606.6, 382.4], [-608.4, 382.4]),
        b = F.depan([-608.4, 382.6], [-606.6, 382.6]);
      for (const u of [0.1, 1.7]) D.kotak(-606.6 - u, 382.5, 0.07, 0.07, 0, 2.1, 0, '#b9bcbb');
      for (const s of [f, b])
        F.tulis(
          s,
          0,
          1.8,
          1,
          2.1,
          {
            teks: ['PERHATIAN', 'KUNCI KENDARAAN', 'ANDA'],
            latar: '#ecebe6',
            warna: ['#c1322b', '#33373a', '#33373a'],
          },
          { maju: 0.06 },
        );
    }
    D.kotak(-585, 427.4, 6, 2.4, 0.1, 2.6, 0.78, '#8b9195', { b: 'bilah' });
    for (const [x, z] of [
      [-589.3, 386],
      [-608, 380.6],
    ]) {
      D.tabung(x, z, 0.07, 0, 5.6, '#2b2e30', { n: 6, tutup: false });
      D.balok([x - 0.9, 5.6, z], [x + 0.9, 5.6, z], 0.1, '#2b2e30');
    }
    F.kanopimotor([-565.8, 361.6], [-573, 361.6], { dalam: 3.2 });
  }
  // mobil parkir
  await K.jeda();
  {
    for (const [x0, z0, dx, dz, n, r] of [
      [-316.5, 497.2, 1.95, 1.57, 16, 2.25],
      [-321.5, 503.4, 1.95, 1.57, 16, 2.25],
      [-358.6, 488.4, -1.8, 1.73, 13, 0.81],
      [-364.7, 482, -1.8, 1.73, 13, 0.81],
      [-232, 383, -2, 2.1, 6, 0.8],
      [-577, 369, 0, 2.6, 17, 0],
      [-593.2, 367, 0.02, 2.6, 15, 0],
      [-603.7, 367, 0, 2.6, 11, 0],
      [-612.6, 367, 0, 2.6, 9, 0],
    ])
      for (let i = 0; i < n; i++) {
        const [x, z] = [x0 + dx * i, z0 + dz * i];
        if (R(0, 1) < 0.78 && !diJalan(x, z, 0.6) && !(x > -272 && x < -210 && z > 356 && z < 440))
          mobil(x, z, r + R(-0.04, 0.04) + (R(0, 1) < 0.5 ? PI : 0));
      }
  }
  // tugu dua bilah: satu kelabu, satu cokelat, di atas alas merah putih
  await K.jeda();
  {
    const [x, z] = TUGU;
    D.tabung(x, z, 1.5, 0, 1.1, '#b23a42', { n: 18 });
    D.tabung(x, z, 1.35, 1.1, 2.2, '#e8e8e4', { n: 18 });
    D.tabung(x, z, 2.6, 0, 0.35, '#8d8f90', { n: 22 });
    const bil = (s, w, h) => {
      const n = 12,
        f = i => {
          const t = i / n;
          return [s * (0.15 + 1.35 * Math.sin(PI * t) ** 0.8), 2.2 + t * h];
        };
      for (const e of [-0.22, 0.22])
        for (let i = 0; i < n; i++) {
          const [a, ya] = f(i),
            [b, yb] = f(i + 1);
          D.bidang(
            'logam',
            [
              [x + s * 0.12, ya, z + e],
              [x + a, ya, z + e * 0.4],
              [x + b, yb, z + e * 0.4],
              [x + s * 0.12, yb, z + e],
            ],
            [0, 0, e],
            C(w),
          );
        }
      for (let i = 0; i < n; i++) {
        const [a, ya] = f(i),
          [b, yb] = f(i + 1);
        D.bidang(
          'logam',
          [
            [x + a, ya, z - 0.09],
            [x + a, ya, z + 0.09],
            [x + b, yb, z + 0.09],
            [x + b, yb, z - 0.09],
          ],
          [s, 0, 0],
          C(w, 0.85),
        );
        D.bidang(
          'logam',
          [
            [x + s * 0.12, ya, z - 0.22],
            [x + s * 0.12, ya, z + 0.22],
            [x + s * 0.12, yb, z + 0.22],
            [x + s * 0.12, yb, z - 0.22],
          ],
          [-s, 0, 0],
          C(w, 0.7),
        );
      }
    };
    bil(-1, '#84716a', 9.6);
    bil(1, '#aab1b6', 8.4);
    D.tabung(x, z, 0.5, 6.2, 7.2, '#cfd2d4', { n: 10 });
    // sambungan pelat di kedua bilah, alas berlapis granit, lampu sorot, dan semen melingkar di kakinya
    for (const [s, h, w] of [
      [-1, 9.6, '#4d403b'],
      [1, 8.4, '#6d7378'],
    ])
      for (let k = 1; k < 9; k++) {
        const t = k / 9,
          r = 0.15 + 1.35 * Math.sin(PI * t) ** 0.8,
          y = 2.2 + t * h;
        for (const e of [-1, 1])
          D.balok([x + s * 0.12, y, z + e * 0.212], [x + s * (r - 0.02), y, z + e * 0.095], 0.022, w);
      }
    for (const e of [-1, 1]) D.balok([x, 2.1, z + e * 0.2], [x, 11.6, z + e * 0.12], 0.16, '#b9bcbe');
    for (const [r, a, b, w] of [
      [1.53, 0.36, 0.5, '#7d2b30'],
      [1.55, 1.02, 1.12, '#c8c8c4'],
      [1.4, 2.12, 2.24, '#bcbdba'],
      [2.64, 0.24, 0.36, '#aaa89f'],
      [3.5, -0.05, 0.12, '#a19d93'],
    ])
      D.tabung(x, z, r, a, b, w, { n: 28, b: r > 2 ? 'granit' : 'tembok' });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * PI;
      D.kotak(x + Math.cos(a) * 1.51, z + Math.sin(a) * 1.51, 0.03, 0.03, 0.5, 1.03, a, '#7a2a2f');
      D.kotak(x + Math.cos(a) * 1.36, z + Math.sin(a) * 1.36, 0.025, 0.025, 1.12, 2.12, a, '#aaaba7');
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI + 0.3;
      D.kotak(x + Math.cos(a) * 3.1, z + Math.sin(a) * 3.1, 0.3, 0.22, 0.12, 0.36, a, '#303335');
      D.kotak(x + Math.cos(a) * 2.98, z + Math.sin(a) * 2.98, 0.03, 0.18, 0.16, 0.33, a, '#dfe3e2');
    }
  }
  // tembok nama kampus melengkung dan pagar keliling bundaran
  await K.jeda();
  {
    const m = 16;
    for (let i = 0; i < m; i++) {
      const f = k => {
          const a = -0.42 + (0.84 * k) / m;
          return [TUGU[0] + Math.sin(a) * 25, TUGU[1] + Math.cos(a) * 25 - 1.9];
        },
        A = f(i),
        B = f(i + 1);
      D.kotak(
        (A[0] + B[0]) / 2,
        (A[1] + B[1]) / 2,
        Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.05,
        0.6,
        0,
        1.45,
        Math.atan2(B[1] - A[1], B[0] - A[0]),
        '#77797a',
      );
    }
    for (let i = 1; i < BUNDAR.length; i++) {
      const [A, B] = [BUNDAR[i], BUNDAR[(i + 1) % BUNDAR.length]],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 2.8);
      for (let k = 0; k < n; k++) {
        const p = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t],
          a = p(k / n),
          b = p((k + 1) / n);
        D.kotak(...a, 0.22, 0.22, 0, 1.5, 0, k % 2 ? '#e2e2de' : '#c9c7c0');
        for (const y of [0.6, 1.25]) D.balok([a[0], y, a[1]], [b[0], y, b[1]], 0.06, '#a6605a');
      }
    }
  }
  // kios seng di utara bundaran
  await K.jeda();
  const A2 = rinci(D, K);
  for (let i = 0; i < 23; i++) {
    await K.jeda();
    const x = -368 + i * 3.7,
      h = R(2.4, 2.9);
    if (i === 13 || diJalan(x, 558, 2.2)) continue;
    D.kotak(x, 555.4, 3.4, 3.2, 0, h, 0, ['#b9b4a8', '#8d9aa0', '#a3473f', '#c4bfb4', '#6f7f74'][(i * 7) % 5]);
    D.bidang(
      'seng',
      [
        [x - 1.9, h + 0.55, 553.4],
        [x + 1.9, h + 0.55, 553.4],
        [x + 1.9, h - 0.15, 558.6],
        [x - 1.9, h - 0.15, 558.6],
      ],
      [0, 1, 0],
      C(['#8c5a4c', '#a9a7a0', '#7a5a50', '#b5b2aa'][(i * 5) % 4]),
    );
    D.kotak(x, 557.1, 2.8, 0.16, 0.9, 2.1, 0, '#2a2624');
    // kerai kain, meja dagangan, rak, dan tiang bambu di mulut kios
    const v = (i * 11) % 6,
      W = ['#8d3c38', '#4f6d82', '#b0924c', '#5f7a56', '#9b958a', '#7c4d3d'][v],
      f = D.muka([x - 1.7, 557], [x + 1.7, 557], 0, -1);
    if (v === 4) {
      f(0.25, 3.15, 0.05, 2.15, '#8f9597', { b: 'bilah', maju: 0.2 });
    } else {
      f.kotak(0.3, 3.1, 0, 0.92, 0.5, W, { mulai: 0.15 });
      f.kotak(0.25, 3.15, 0.92, 0.98, 0.6, '#b9b2a3', { mulai: 0.12 });
      if (!K.ringkas)
        for (let j = 0; j < 2; j++) {
          f(0.4, 3, 1.3 + j * 0.4, 1.33 + j * 0.4, '#8d8476', { maju: 0.25 });
          for (let k = 0; k < 9; k++)
            f(
              0.45 + k * 0.28,
              0.65 + k * 0.28,
              1.33 + j * 0.4,
              1.5 + j * 0.4 + (0.1 * ((k * 5 + i) % 3)) / 2,
              ['#8b3a34', '#c2a24e', '#4d6d86', '#d9d4c8', '#5c7a50'][(k * 3 + i + j) % 5],
              { maju: 0.26 },
            );
        }
    }
    D.bidang(
      'seng',
      [
        [x - 1.75, h - 0.2, 558.5],
        [x + 1.75, h - 0.2, 558.5],
        [x + 1.75, h - 0.62, 559.9],
        [x - 1.75, h - 0.62, 559.9],
      ],
      [0, 1, 0],
      C(W),
    );
    for (const e of [-1.6, 1.6]) D.tabung(x + e, 559.7, 0.035, 0, h - 0.58, '#7d6a4e', { n: 5, tutup: false });
    if (i % 4 === 1) A2.meja(x, 561, 0);
    else if (i % 4 === 3) A2.barang(x + 0.8, 559.2, 0, 4);
    if (i % 9 === 2) A2.tong(x - 1.7, 560.4, 0);
  }
  A2.sepanjang(...JALAN.masuk);
  A2.sepanjang(...JALAN.belakang, { geser: 0.5 });
  if (!K.ringkas) {
    for (const [x, z, r] of [[-373.4, 510.2, -0.7]]) A2.bangku(x, z, r);
  }
  await pelengkap(D, K, 'selatan');
  return F.pasang(await D.jadi());
}
