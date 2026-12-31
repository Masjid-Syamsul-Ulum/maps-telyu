// Gambar noda halaman Gedung H (oli, tambalan, retak), dilukis di kanvas. Dipakai belakang.js.
import { undi } from '../../perkakas/fasad.js';
import { POT } from './denah.js';

// Kotoran yang ada sebabnya, satu gambar tembus pandang untuk seluruh halaman: lantai teduh berlumut, serasah, dan bayangan kaki benda
// (kiri), noda tembok (kanan).
// Dilukis di sini, 50 titik per meter (HP 25); letak = [x0, z0] sudut halaman
export const NODA = { x0: -839.1, z0: 201.7, w: 580, h: 2010 };
// Dicicil: sekali jalan ia menahan HP lebih dari sepersepuluh detik
async function lukisNoda(T, hp, jeda) {
  const s = hp ? 0.5 : 1,
    c = document.createElement('canvas');
  c.width = 1024 * s;
  c.height = 2048 * s;
  const g = c.getContext('2d');
  g.scale(s, s);
  const u = (i, k, a, b) => a + (b - a) * undi(i * 0.37 + 1, k),
    X = x => (x - NODA.x0) * 50,
    Y = z => (z - NODA.z0) * 50;
  const awan = (x, y, r, w, a) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${w},${a})`);
    q.addColorStop(0.55, `rgba(${w},${a * 0.55})`);
    q.addColorStop(1, `rgba(${w},0)`);
    g.fillStyle = q;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const gerombol = (x, y, r, w, a, i, n = 9) => {
    for (let k = 0; k < n; k++)
      awan(x + u(i, k * 3 + 1, -r, r), y + u(i, k * 3 + 2, -r, r), r * u(i, k * 3 + 3, 0.3, 0.85), w, a);
  };
  g.save();
  g.beginPath();
  g.rect(0, 0, NODA.w, NODA.h);
  g.clip();
  {
    const q = g.createLinearGradient(0, 0, 0, NODA.h);
    q.addColorStop(0, 'rgba(66,50,28,.78)');
    q.addColorStop(0.3, 'rgba(70,54,32,.72)');
    q.addColorStop(0.42, 'rgba(84,72,50,.56)');
    q.addColorStop(0.62, 'rgba(74,62,42,.62)');
    q.addColorStop(1, 'rgba(66,60,46,.6)');
    g.fillStyle = q;
    g.fillRect(0, 0, NODA.w, NODA.h);
  } // teduh dan kusam sepanjang hari, paling gelap di sekitar payung
  for (let i = 0; i < 46; i++) {
    await jeda();
    gerombol(
      u(i, 201, 0, NODA.w),
      u(i, 202, 0, NODA.h),
      u(i, 203, 25, 85),
      i % 3 ? '40,40,28' : '150,138,112',
      i % 3 ? 0.26 : 0.13,
      i + 300,
      7,
    );
  }
  for (let i = 0; i < 40; i++)
    awan(u(i, 401, 170, 360), u(i, 402, 60, NODA.h - 60), u(i, 403, 26, 70), '156,142,114', 0.18); // jalur yang sering diinjak tetap terang
  // lumut dan kerak hitam: bercak bertepi tegas yang lebat di tempat teduh (payung, pot, kaki teras), bukan awan rata
  const bercak = (x, y, r, w, i) => {
    for (let k = 0; k < 26; k++) {
      const a = u(i, k + 410, 0, 6.3),
        d = r * undi(i, k, 7) ** 0.8,
        q = r * u(k, i + 440, 0.06, 0.3);
      g.fillStyle = `rgba(${w},${u(k, i + 470, 0.26, 0.6)})`;
      g.beginPath();
      for (let j = 0; j < 9; j++) {
        const b = j * 0.7,
          m = q * (0.6 + 0.7 * undi(i, k, j));
        g.lineTo(x + Math.cos(a) * d * 1.3 + Math.cos(b) * m * 1.3, y + Math.sin(a) * d + Math.sin(b) * m);
      }
      g.fill();
    }
  };
  for (let i = 0; i < 44; i++) {
    const [x, z] =
      i < 16
        ? [-830.6 + 3 * (undi(i, 480) - 0.5), 203 + 12 * undi(i, 481)]
        : i < 37
          ? POT[i % 7].map((v, j) => v + 2.6 * (undi(i, 482 + j) - 0.5))
          : [-827.6 + 0.8 * undi(i, 484), 203 + 37 * undi(i, 485)];
    bercak(X(x), Y(z), u(i, 486, 22, 62), i % 3 ? '44,48,20' : '30,27,17', i);
    await jeda();
  }
  for (const [i, [x, z]] of POT.entries()) {
    gerombol(X(x), Y(z), 100, '44,56,20', 0.24, i, 14);
    awan(X(x), Y(z), 78, '18,16,11', 0.75);
  }
  await jeda();
  for (let i = 0; i < 26; i++)
    gerombol(NODA.w - u(i, 205, 0, 60), u(i, 206, 0, NODA.h), 34, '38,46,22', 0.2, i + 60, 6); // lumut di kaki teras
  {
    const q = g.createLinearGradient(NODA.w - 46, 0, NODA.w - 8, 0);
    q.addColorStop(0, 'rgba(14,12,9,0)');
    q.addColorStop(1, 'rgba(14,12,9,.6)');
    g.fillStyle = q;
    g.fillRect(NODA.w - 46, 0, 46, NODA.h);
  }
  for (let i = 0; i < 34; i++) gerombol(u(i, 207, 8, 44), u(i, 208, 0, NODA.h), 24, '30,30,20', 0.22, i + 90, 5); // lembap di sepanjang saluran
  for (const [x, z] of [
    [-830.3, 204.3],
    [-829.4, 210.2],
    [-829.6, 213],
  ])
    awan(X(x), Y(z), 70, '20,18,13', 0.4);
  await jeda();
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    let x = u(i, 211, 60, 520),
      y = u(i, 212, 0, NODA.h),
      a = u(i, 213, 0, 6.3);
    g.strokeStyle = 'rgba(22,20,14,.5)';
    g.lineWidth = u(i, 214, 0.7, 1.7);
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 13; k++) {
      a += u(i, 220 + k, -0.55, 0.55);
      x += Math.cos(a) * 14;
      y += Math.sin(a) * 14;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const helai = (x, y, i) => {
    const w = ['118,88,46', '86,60,34', '142,120,52', '66,48,30', '104,100,44'][i % 5];
    g.save();
    g.translate(x, y);
    g.rotate(u(i, 231, 0, 6.3));
    g.fillStyle = `rgba(${w},.95)`;
    g.beginPath();
    g.ellipse(0, 0, u(i, 232, 2, 4.6), u(i, 233, 0.8, 1.9), 0, 0, 7);
    g.fill();
    g.restore();
  };
  for (let i = 0; i < 620; i++) {
    if (i % 40 === 0) await jeda();
    const [x, z] = POT[i % POT.length],
      a = u(i, 235, 0, 6.3),
      r = 55 + 190 * undi(i, 236) ** 1.6;
    helai(X(x) + Math.cos(a) * r, Y(z) + Math.sin(a) * r * 1.2, i);
  }
  for (let i = 0; i < 260; i++) {
    if (i % 40 === 0) await jeda();
    helai(i % 2 ? u(i, 237, 10, 46) : NODA.w - u(i, 237, 4, 34), u(i, 238, 0, NODA.h), i + 700);
  }
  g.globalCompositeOperation = 'destination-out';
  for (const [a, b] of [
    [0, 70],
    [NODA.h, NODA.h - 70],
  ])
    for (let i = 0; i < 24; i++) {
      const x = i * 25,
        h = (b - a) * u(i + a, 488, 0.5, 1),
        q = g.createLinearGradient(0, a, 0, a + h);
      q.addColorStop(0, 'rgba(0,0,0,1)');
      q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.fillRect(x, Math.min(a, a + h), 25, Math.abs(h));
    } // ujungnya memudar, tidak berhenti sebagai garis
  g.restore();
  // kotak kanan: 0 bekas air di bawah ambang jendela, 1 percikan tanah di kaki tembok, 2 debu di pertemuan genteng, 3 lambang kursi roda
  await jeda();
  g.save();
  g.beginPath();
  g.rect(600, 0, 420, 500);
  g.clip();
  for (let i = 0; i < 90; i++) {
    const x = u(i, 241, 606, 1010),
      h = 500 * u(i, 242, 0.12, 1) ** 1.5,
      w = u(i, 243, 1.5, 9),
      q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, `rgba(58,52,42,${u(i, 244, 0.08, 0.34)})`);
    q.addColorStop(1, 'rgba(58,52,42,0)');
    g.fillStyle = q;
    g.fillRect(x, 0, w, h);
  }
  g.restore();
  await jeda();
  g.save();
  g.beginPath();
  g.rect(600, 520, 420, 300);
  g.clip();
  {
    const q = g.createLinearGradient(0, 820, 0, 560);
    q.addColorStop(0, 'rgba(66,56,40,.62)');
    q.addColorStop(0.3, 'rgba(76,66,48,.26)');
    q.addColorStop(1, 'rgba(76,66,48,0)');
    g.fillStyle = q;
    g.fillRect(600, 520, 420, 300);
  }
  for (let i = 0; i < 60; i++)
    awan(u(i, 251, 600, 1020), 820 - 170 * undi(i, 252) ** 2, u(i, 253, 8, 38), i % 3 ? '62,52,36' : '52,60,30', 0.24);
  g.restore();
  g.save();
  g.beginPath();
  g.rect(600, 840, 420, 120);
  g.clip();
  {
    const q = g.createLinearGradient(0, 960, 0, 850);
    q.addColorStop(0, 'rgba(44,40,32,.75)');
    q.addColorStop(1, 'rgba(60,54,44,0)');
    g.fillStyle = q;
    g.fillRect(600, 840, 420, 120);
  }
  g.restore();
  g.strokeStyle = 'rgba(226,230,222,.9)';
  g.fillStyle = 'rgba(226,230,222,.9)';
  g.lineWidth = 11;
  g.beginPath();
  g.arc(690, 1090, 38, 0.1, 4.2);
  g.stroke();
  g.beginPath();
  g.moveTo(690, 1010);
  g.lineTo(694, 1064);
  g.lineTo(736, 1068);
  g.lineTo(756, 1112);
  g.stroke();
  g.beginPath();
  g.arc(688, 990, 12, 0, 7);
  g.fill();
  // genteng tua atap rok, tiga corak setinggi enam baris: tiap keping berbeda warna, bibirnya jatuh gelap, lumut dan kerak kapur bergerombol
  g.fillStyle = '#4d362a';
  g.fillRect(594, 1168, 430, 412); // sela antar corak ikut dicat supaya dari jauh tidak tembus pandang
  for (let b = 0; b < 3; b++) {
    const y0 = 1176 + b * 134;
    g.save();
    g.beginPath();
    g.rect(598, y0, 424, 128);
    g.clip();
    g.fillStyle = '#2a1a13';
    g.fillRect(598, y0, 424, 128);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 26; i++) {
        if (i % 13 === 0) await jeda();
        const k = b * 1000 + j * 40 + i,
          x = 594 + i * 17 + (j % 2) * 8.5 + u(k, 281, -0.8, 0.8),
          y = y0 + j * 21.3 - 21 + u(k, 282, -1.2, 1.2),
          q = undi(k, 283),
          tua = undi(((i / 5) | 0) + b * 9, j >> 1, 284),
          w = q > 0.93 ? [156, 100, 68] : tua > 0.62 ? [86, 66, 53] : q < 0.14 ? [100, 79, 63] : [124, 80, 58],
          m = 0.8 + 0.36 * undi(k, 285),
          l = g.createLinearGradient(x, 0, x + 17, 0),
          W = f => `rgb(${w.map(v => Math.min(255, v * m * f) | 0)})`;
        l.addColorStop(0, W(0.62));
        l.addColorStop(0.42, W(1.16));
        l.addColorStop(0.7, W(0.98));
        l.addColorStop(1, W(0.5));
        g.fillStyle = 'rgba(18,11,8,.7)';
        g.beginPath();
        g.ellipse(x + 8.5, y + 23, 8.6, 5.5, 0, 0, 7);
        g.fill();
        g.fillStyle = l;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 17, y);
        g.lineTo(x + 17, y + 19);
        g.quadraticCurveTo(x + 8.5, y + 25, x, y + 19);
        g.fill();
        g.fillStyle = 'rgba(20,12,8,.34)';
        g.fillRect(x, y, 17, 5);
      }
    await jeda();
    for (let i = 0; i < 26; i++)
      gerombol(
        u(i, 291 + b, 600, 1020),
        y0 + u(i, 294, 0, 128),
        15,
        i % 3 ? '44,40,26' : '34,26,20',
        0.24,
        i + b * 30,
        5,
      );
    for (let i = 0; i < 70; i++) {
      const a = u(i >> 3, 297 + b, 610, 1010) + u(i, 301, -16, 16);
      g.fillStyle = `rgba(176,170,150,${u(i, 302, 0.1, 0.45)})`;
      g.beginPath();
      g.ellipse(a, y0 + u(i, 303, 6, 120), u(i, 304, 0.8, 3), u(i, 305, 0.7, 2), 0, 0, 7);
      g.fill();
    }
    g.restore();
  }
  // cat tembok krem yang masih bersih, hanya beda terang yang lebar: nodanya ditempel terpisah di tempat yang ada sebabnya
  await jeda();
  g.save();
  g.beginPath();
  g.rect(596, 1590, 428, 458);
  g.clip();
  g.fillStyle = '#e2dccf';
  g.fillRect(596, 1590, 428, 458);
  for (let i = 0; i < 60; i++)
    awan(u(i, 261, 600, 1020), u(i, 262, 1590, 2048), u(i, 263, 30, 110), i % 2 ? '255,252,244' : '176,166,148', 0.16);
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(120,110,92,${u(i, 266, 0.03, 0.09)})`;
    g.fillRect(u(i, 267, 600, 1016), u(i, 268, 1590, 1950), u(i, 269, 1, 2.4), u(i, 270, 20, 100));
  }
  g.restore();
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = hp ? 2 : 8;
  return new T.MeshStandardMaterial({
    map: t,
    vertexColors: true,
    transparent: true,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: 0,
    polygonOffsetUnits: -1,
  }); // sisi depan saja, jadi lantainya tidak ikut membuat bayangan
}

// Dipanggil tempat/daerah.js sebelum daerahnya disusun (belakang.js memakai K.BAHAN.noda). Gambarnya disimpan, jadi sekali saja
export const siapkanNoda = async (K, T) => {
  K.BAHAN.noda ||= ['nodahalaman', await lukisNoda(T, K.ringkas, K.jeda), 1];
};

// huruf tebal bulat: tiap goresan = garis patah dalam kotak 1 x 1,3
export const GORES = (() => {
  const l = (cx, cy, rx, ry, a, b, n) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const q = ((a + ((b - a) * i) / n) * Math.PI) / 180;
        return [cx + Math.cos(q) * rx, cy + Math.sin(q) * ry];
      }),
    P = [[0.08, 0], [0.08, 1.3], [0.5, 1.3], ...l(0.52, 0.96, 0.36, 0.34, 90, -90, 8), [0.08, 0.62]];
  return {
    S: [[...l(0.46, 0.95, 0.36, 0.35, 25, 250, 8), ...l(0.46, 0.35, 0.38, 0.35, 70, -155, 8)]],
    T: [
      [
        [0, 1.3],
        [0.92, 1.3],
      ],
      [
        [0.46, 1.3],
        [0.46, 0],
      ],
    ],
    U: [[[0.06, 1.3], ...l(0.46, 0.4, 0.4, 0.4, 180, 360, 7), [0.86, 1.3]]],
    D: [[[0.08, 0], [0.08, 1.3], [0.4, 1.3], ...l(0.42, 0.65, 0.44, 0.65, 75, -75, 8), [0.4, 0], [0.08, 0]]],
    E: [
      [
        [0.84, 1.3],
        [0.1, 1.3],
        [0.1, 0],
        [0.84, 0],
      ],
      [
        [0.1, 0.66],
        [0.74, 0.66],
      ],
    ],
    N: [
      [
        [0.06, 0],
        [0.06, 1.3],
        [0.86, 0],
        [0.86, 1.3],
      ],
    ],
    A: [
      [
        [0, 0],
        [0.46, 1.3],
        [0.92, 0],
      ],
      [
        [0.17, 0.42],
        [0.75, 0.42],
      ],
    ],
    F: [
      [
        [0.1, 0],
        [0.1, 1.3],
        [0.86, 1.3],
      ],
      [
        [0.1, 0.68],
        [0.74, 0.68],
      ],
    ],
    I: [
      [
        [0.46, 0],
        [0.46, 1.3],
      ],
    ],
    R: [
      P,
      [
        [0.46, 0.62],
        [0.9, 0],
      ],
    ],
  };
})();
