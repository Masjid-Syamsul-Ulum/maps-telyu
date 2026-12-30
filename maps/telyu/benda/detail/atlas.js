// Gambar kecil 512 x 512 di satu kanvas: muka rambu, pelat lapuk, kembang ban, garis merah putih, beton.
// Dipanggil pertama oleh benda/detail/; hasilnya at (tekstur) dan UV (petak tiap gambar).
export function atlasGambar(bekal) {
  const { T, aniso } = bekal;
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

  return { at, UV, R };
}
