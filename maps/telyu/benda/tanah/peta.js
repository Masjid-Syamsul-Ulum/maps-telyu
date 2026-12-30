// Peta besar lahan parkir 64 x 124 m: jarak ke kanstin, jejak roda, noda, debu, dan warna jerami, dilukis di kanvas.
// Dipanggil benda/tanah/ sekali; memakai pengundi R bersama, jadi harus sebelum permukaan.js.
import { PITCH, DEPTH, ROWS } from './denah.js';
import { cv, kabur, smooth, baku, acak } from './alat.js';

// tM = tekstur petanya; X0, Z0, SX, SZ = letak dan ukurannya di lahan
export function lukisPeta(T, { smoothR, med, left, right, g2, gt, tk, DR, geser, R, aniso }) {
  // ---------- peta besar 64 x 124 m: R jarak ke kanstin, G terang nisbi, B lapisan debu/karet (di tanah: warna jerami), A derau lebar
  const X0 = -24,
    Z0 = -82,
    SX = 64,
    SZ = 124,
    PM = 12,
    mw = SX * PM,
    mh = SZ * PM,
    [mc, mg] = cv(mw, mh),
    px = p => [(p[0] - X0) * PM, (p[1] - Z0) * PM];
  const jalur = (p, closed) => {
      mg.beginPath();
      p.forEach((q, i) => mg[i ? 'lineTo' : 'moveTo'](...px(q)));
      closed && mg.closePath();
    },
    isi = (p, v) => {
      mg.fillStyle = `rgb(${v},${v},${v})`;
      jalur(p, true);
      mg.fill();
    },
    gores = (p, v, w, al = 1, cl) => {
      mg.globalAlpha = al;
      mg.strokeStyle = `rgb(${v},${v},${v})`;
      mg.lineWidth = w * PM;
      jalur(p, cl);
      mg.stroke();
      mg.globalAlpha = 1;
    },
    bintik = (x, z, rx, rz, q, v, al) => {
      mg.globalAlpha = al;
      mg.fillStyle = `rgb(${v},${v},${v})`;
      mg.beginPath();
      mg.ellipse((x - X0) * PM, (z - Z0) * PM, rx * PM, rz * PM, q, 0, 7);
      mg.fill();
      mg.globalAlpha = 1;
    };
  const ambil = r => {
    const d = mg.getImageData(0, 0, mw, mh).data,
      o = new Float32Array(mw * mh);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255;
    return r ? kabur(kabur(o, mw, mh, r, false), mw, mh, r, false) : o;
  };
  const bersih = v => {
    mg.fillStyle = `rgb(${v},${v},${v})`;
    mg.fillRect(0, 0, mw, mh);
  };
  mg.lineJoin = mg.lineCap = 'round';
  bersih(255);
  for (let w = 1.25; w > 0; w -= 0.0625) {
    const v = Math.round((w / 1.25) * 255);
    for (const k in smoothR) gores(smoothR[k], v, w * 2, 1, true);
    gores(med, v, w * 2, 1, true);
    for (const p of [left, right, g2, gt, tk]) gores(p, v, w * 2);
  }
  const jarak = ambil(0);
  // terang nisbi: 128 = 1
  const JK = [
      [-19.6, -97],
      [-13, -97],
      [-13.6, -49],
      [-13.1, -20],
      [-12.4, 3],
      [-12.8, 13.5],
      [-19.6, 15],
    ],
    JR = [
      [16.5, 17],
      [19.5, 3],
      [21, -14],
      [24.5, -30],
      [30, -40],
      [62, -40],
      [62, -19],
      [26, -19],
      [21, 18],
    ],
    JB = [
      [-20, 14.2],
      [-7, 15.4],
      [11, 13.4],
      [20, 11],
      [20, 24],
      [-20, 24],
    ],
    JU = [
      [-12, -56],
      [14, -60],
      [24, -52],
      [17.5, -39],
      [8, -41],
      [-9.5, -39.5],
    ];
  bersih(128);
  isi(JK, 124);
  isi(
    [
      [-19.6, -97],
      [-13, -97],
      [-13.6, -49],
      [-13.1, -20],
      [-19.6, -20],
    ],
    130,
  );
  isi(JB, 90);
  isi(JU, 98);
  isi(
    [
      [5, -56],
      [24, -52],
      [17.5, -39],
      [8, -41],
    ],
    80,
  );
  isi(
    [
      [16.5, 17],
      [19.5, 3],
      [21, -14],
      [24.5, -28],
      [31, -31],
      [40, -29],
      [40, -19],
      [26, -19],
      [21, 18],
    ],
    84,
  );
  isi(
    [
      [16.8, -29],
      [20.5, -29],
      [24, -24],
      [42, -24],
      [42, -32],
      [33, -41],
      [18.5, -56],
      [15.5, -44],
    ],
    74,
  );
  isi(
    [
      [17, 17],
      [19.5, 2],
      [22.8, 2],
      [21, 18],
    ],
    106,
  );
  {
    const p = (i, j) => [DR[i].A, DR[i].B, DR[j].B, DR[j].A];
    isi(p(4, 1), 98);
    isi(p(0, 3), 128);
    isi(p(6, 5), 126);
    isi(
      [
        [11.5, -37],
        [17, -37.5],
        [17, -28.5],
        [11.5, -28.5],
      ],
      96,
    );
  }
  const terang = ambil(9);
  bersih(128);
  gores(geser(left, -0.25), 222, 0.6, 0.85);
  gores(geser(left, -0.85), 198, 0.9, 0.7); // debu di tepi barat
  for (let i = 0; i < 150; i++)
    bintik(
      X0 + R() * SX,
      Z0 + R() * SZ,
      0.5 + R() * 2.6,
      0.6 + R() * 3.6,
      R() * 3,
      R() < 0.55 ? 108 : 146,
      0.08 + R() * 0.12,
    );
  const roda = (p, al = 0.24) => {
    for (const o of [-0.78, 0.78]) gores(geser(p, o), 70, 0.3, al);
    gores(p, 88, 0.42, al * 0.55);
  };
  for (const p of [
    [
      [-16.6, -90],
      [-16.1, -30],
      [-16.4, 12],
    ],
    [
      [-15, -60],
      [-15, 10],
    ],
    [
      [21, 16],
      [23, -12],
      [26, -27],
    ],
    [
      [19.6, 12],
      [22, -14],
      [23.6, -27],
    ],
    [
      [25, -30],
      [27, -34],
      [38, -31],
      [58, -24],
    ],
    [
      [-18, 18.4],
      [12, 18.8],
    ],
    [
      [-14, 20.6],
      [6, 20.4],
      [13, 24],
    ],
    [
      [-11, -16.8],
      [17, -19.6],
    ],
    [
      [-12, 1.8],
      [18, -1.4],
    ],
    [
      [-9, -31],
      [16, -34],
    ],
  ])
    roda(smooth(p, false));
  for (const d of DR)
    for (let k = 0; (k + 0.5) * PITCH < d.L; k++)
      for (const o of [-0.62, 0.62])
        if (R() < 0.75)
          gores(
            [d.pt((k + 0.5) * PITCH + o, 0.9), d.pt((k + 0.5) * PITCH + o + (R() - 0.5) * 0.2, 4.9)],
            84,
            0.24,
            0.13,
          );
  const jejak = ambil(2);
  bersih(128);
  for (const d of DR)
    for (let k = 0; (k + 0.5) * PITCH < d.L; k++) {
      if (R() < 0.8) {
        const p = d.pt((k + 0.5) * PITCH + (R() - 0.5) * 0.5, 1.1 + R() * 0.9);
        bintik(...p, 0.12 + R() * 0.3, 0.12 + R() * 0.34, R() * 3, 44, 0.35 + R() * 0.45);
        if (R() < 0.5) bintik(p[0] + R() - 0.5, p[1] + R() - 0.5, 0.06 + R() * 0.1, 0.06 + R() * 0.1, 0, 40, 0.5);
      }
      if (R() < 0.35) {
        const p = d.pt((k + 0.5) * PITCH + (R() - 0.5) * 1.8, 0.6 + R() * 4);
        bintik(...p, 0.2 + R() * 0.5, 0.15 + R() * 0.4, R() * 3, R() < 0.6 ? 88 : 170, 0.3);
      }
    }
  for (let i = 0; i < 90; i++)
    bintik(
      -19 + R() * 44,
      -70 + R() * 92,
      0.06 + R() * 0.2,
      0.06 + R() * 0.24,
      R() * 3,
      R() < 0.8 ? 84 : 160,
      0.22 + R() * 0.26,
    );
  // tetes oli di tengah jalur dan bekas rem melengkung di tikungan
  for (const p of [
    [
      [-16.4, -88],
      [-16.3, -30],
      [-16.4, 10],
    ],
    [
      [22, 14],
      [23.4, -12],
      [25, -27],
    ],
    [
      [-18, 18.6],
      [11, 19],
    ],
    [
      [-11, -16.8],
      [17, -19.6],
    ],
    [
      [-12, 1.8],
      [18, -1.4],
    ],
  ]) {
    const q = smooth(p, false);
    for (let i = 0; i < 70; i++) {
      const k = (R() * (q.length - 1)) | 0,
        t = R(),
        A = q[k],
        B = q[k + 1],
        r = 0.03 + 0.1 * R() * R();
      bintik(
        A[0] + (B[0] - A[0]) * t + (R() - 0.5) * 0.5,
        A[1] + (B[1] - A[1]) * t + (R() - 0.5) * 0.5,
        r,
        r * (0.7 + R() * 1.2),
        R() * 3,
        46,
        0.25 + R() * 0.5,
      );
    }
  }
  for (const [x, z, r, a, b] of [
    [-11.5, -22, 5.2, 2.2, 3.3],
    [-10.5, 7, 5.4, 2.6, 3.7],
    [17, -25, 5.6, -0.6, 0.4],
    [-12, 14, 4.8, 3.4, 4.5],
    [15, 12, 5.2, 0.2, 1.2],
  ])
    for (const o of [0, 1.5]) {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const t = a + ((b - a) * i) / 14;
        p.push([x + Math.cos(t) * (r + o), z + Math.sin(t) * (r + o)]);
      }
      gores(p, 40, 0.17, 0.42);
    }
  const noda = ambil(1);
  // lapisan di celah batako: jalan tertutup, lajur bersih; tanah: 0 coklat gelap .. 255 keemasan
  bersih(206);
  isi(JK, 196);
  isi(JR, 190);
  isi(JB, 200);
  {
    const p = (i, j) => [DR[i].pt(0, 2), DR[i].pt(DR[i].L, 2), DR[j].pt(DR[j].L, 2), DR[j].pt(0, 2)];
    isi(p(4, 1), 92);
    isi(p(0, 3), 44);
    isi(p(6, 5), 110);
    for (const d of DR)
      isi([d.pt(0, 0), d.pt(d.L, 0), d.pt(d.L, DEPTH), d.pt(0, DEPTH)], d === DR[3] || d === DR[2] ? 46 : 70);
  }
  const TN = { A: 118, B: 146, C: 150, D: 108 };
  for (const k in smoothR) isi(smoothR[k], TN[k]);
  isi(med, 104);
  isi(
    [
      [-21, 20],
      [6, 20],
      [6, 33],
      [-21, 33],
    ],
    96,
  );
  {
    const s = (x, z, rx, rz, v, al) => bintik(x, z, rx, rz, 0.1, v, al);
    s(12.1, 8.75, 1.75, 1.65, 0, 0.95);
    s(12.5, 9.2, 1.6, 1.2, 0, 0.85);
    s(14.6, 8.2, 1.4, 1.6, 70, 0.5);
    s(11.2, 8.2, 1.8, 0.5, 190, 0.8);
    s(15.2, 6.2, 1.1, 2.4, 215, 0.7);
    s(13.9, 2.4, 0.8, 2.2, 215, 0.7);
    s(8.5, 8.0, 2.2, 0.5, 205, 0.7);
    s(4.5, 8.3, 2.5, 0.5, 165, 0.6);
    s(-14.2, 9.2, 1.2, 3.5, 120, 0.5);
    s(16.4, -7.2, 2, 2.2, 150, 0.6);
  }
  for (const k in smoothR)
    for (let i = 0; i < 46; i++) {
      const p = ROWS[k][(R() * ROWS[k].length) | 0];
      bintik(
        p[0] + (R() - 0.5) * 3,
        p[1] + (R() - 0.5) * 3,
        0.3 + R() * 1.1,
        0.3 + R() * 0.9,
        R() * 3,
        R() < 0.5 ? 36 : 206,
        0.16 + R() * 0.24,
      );
    }
  const lapis = ambil(3),
    halus = baku(kabur(acak(mw * mh, 31), mw, mh, 1, false)),
    sedang = baku(kabur(kabur(acak(mw * mh, 32), mw, mh, 3, false), mw, mh, 3, false)),
    lebar = baku(kabur(kabur(acak(mw * mh, 77), mw, mh, 9, false), mw, mh, 9, false)),
    dm = new Uint8Array(mw * mh * 4),
    jp = v => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (let i = 0, p = 0; i < mw * mh; i++, p += 4) {
    dm[p] = jp(jarak[i] * 255);
    dm[p + 1] = jp(
      terang[i] * jejak[i] * noda[i] * (1 + 0.028 * halus[i] + 0.02 * sedang[i] + 0.018 * lebar[i]) * 4 * 255,
    );
    dm[p + 2] = jp(lapis[i] * 255);
    dm[p + 3] = jp(127.5 + lebar[i] * 38);
  }
  const tM = new T.DataTexture(dm, mw, mh, T.RGBAFormat);
  tM.magFilter = T.LinearFilter;
  tM.minFilter = T.LinearMipmapLinearFilter;
  tM.generateMipmaps = true;
  tM.anisotropy = Math.min(4, aniso);
  tM.needsUpdate = true;
  return { tM, X0, Z0, SX, SZ };
}
