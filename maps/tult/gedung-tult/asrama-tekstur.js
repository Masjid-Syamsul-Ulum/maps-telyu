// Lembar gambar muka asrama dan genteng metalnya, dengan letak petaknya.
// Cara pakai: buatTeksturAsrama(bersama), dipanggil berurutan oleh ../buildings.js.
// uR dan sR mengubah nama petak menjadi letak di lembar.

export function buatTeksturAsrama(bersama) {
  const { cv, tabur, kA, kV, luntur, rnd, R, kH, HP, QT, css } = bersama;

  // ================= ASRAMA: satu geometri dipakai delapan kali, satu lembar tekstur untuk muka gedung =================
  // petak lembar (piksel di 1024 x 512); muka gedung 12,6 m = 512 px
  const SR = {
    teluk: [0, 0, 100, 512],
    lajur: [104, 0, 212, 512],
    blok: [216, 0, 516, 512],
    samping: [520, 0, 560, 512],
    putih: [564, 0, 764, 250],
    abu: [564, 254, 764, 374],
    merah: [768, 0, 832, 512],
    kisi: [836, 0, 884, 512],
    pintu: [888, 0, 1024, 128],
    beton: [888, 132, 1024, 260],
    seng: [888, 264, 1024, 384],
    gelap: [888, 388, 948, 448],
    bersih: [952, 388, 1020, 448],
    dak: [564, 378, 764, 512],
    terakota: [888, 452, 1020, 512],
  };
  const tAsrama = cv(
    1024,
    512,
    g => {
      g.fillStyle = '#b9b6b2';
      g.fillRect(0, 0, 1024, 512);
      const fl = (3.12 / 12.6) * 512,
        di = (n, f) => {
          const s = SR[n],
            w = s[2] - s[0],
            h = s[3] - s[1];
          g.save();
          g.beginPath();
          g.rect(s[0] - 2, s[1] - 2, w + 4, h + 4);
          g.clip();
          g.translate(s[0], s[1]);
          f(w, h);
          g.restore();
        };
      const dasar = (w, h, dua = 1) => {
        g.fillStyle = '#f2f3f3';
        g.fillRect(-2, -2, w + 4, h + 4);
        if (dua) {
          g.fillStyle = '#84888b';
          g.fillRect(-2, h - (3 / 12.6) * 512, w + 4, 999);
          g.fillStyle = 'rgba(40,42,44,.5)';
          g.fillRect(-2, h - (3 / 12.6) * 512, w + 4, 1.5);
        }
        tabur(g, w, h, kA, 256, 256, 0.2);
        tabur(g, w, h, kV, 128, 512, 0.16);
        for (let i = 0; i < w * 0.5; i++)
          luntur(
            g,
            rnd() * w,
            rnd() * h * 0.85,
            R(1, 5),
            R(12, 90),
            R(0.03, 0.12),
            rnd() < 0.3 ? '104,92,76' : '66,68,72',
          );
      };
      // jendela: bayangan tudung di atas, kaca gelap, kusen aluminium, kadang bertirai
      const jen = (cx, yb, W, H) => {
        const x = cx - W / 2,
          y = yb - H;
        g.fillStyle = 'rgba(40,40,42,.30)';
        g.fillRect(x - 4, y - 5, W + 8, H + 6);
        const q = g.createLinearGradient(0, y, 0, yb);
        q.addColorStop(0, '#0f1214');
        q.addColorStop(0.4, '#20262a');
        q.addColorStop(1, '#343c40');
        g.fillStyle = q;
        g.fillRect(x, y, W, H);
        if (rnd() < 0.5) {
          g.fillStyle = `rgba(${
            [
              [150, 142, 122],
              [110, 122, 130],
              [160, 140, 128],
            ][(rnd() * 3) | 0]
          },${R(0.25, 0.55)})`;
          const s = rnd() < 0.5;
          g.fillRect(s ? x + 2 : cx, y + 6, W / 2 - 2, H - 8);
        }
        g.strokeStyle = '#b4b4b0';
        g.lineWidth = 2;
        g.strokeRect(x, y, W, H);
        g.fillStyle = '#b4b4b0';
        g.fillRect(cx - 0.9, y, 1.8, H);
        g.fillRect(x, y + H * 0.26, W, 1.4);
        g.fillStyle = 'rgba(255,255,255,.5)';
        g.fillRect(x - 4, yb, W + 8, 2.4);
        for (let i = 0; i < 3; i++) luntur(g, x + rnd() * W, yb + 3, R(2, 6), R(14, 44), R(0.08, 0.22));
      };
      di('teluk', (w, h) => {
        dasar(w, h);
        for (let k = 0; k < 4; k++) jen(w * 0.5, h - k * fl - 38, 42, 52);
      });
      di('lajur', (w, h) => {
        dasar(w, h);
        for (let k = 0; k < 4; k++) jen(w * 0.5, h - k * fl - 38, 44, 52);
      });
      di('blok', (w, h) => {
        dasar(w, h);
        for (let k = 0; k < 4; k++)
          for (const x of [0.27, 0.73]) {
            jen(w * x - 28, h - k * fl - 36, 54, 54);
            jen(w * x + 28, h - k * fl - 36, 54, 54);
          }
      });
      di('samping', (w, h) => dasar(w, h));
      di('putih', (w, h) => dasar(w, h, 0));
      di('abu', (w, h) => {
        g.fillStyle = '#84888b';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 256, 256, 0.4);
        for (let i = 0; i < 60; i++) luntur(g, rnd() * w, 0, R(2, 7), R(10, 90), R(0.05, 0.16));
      });
      di('merah', (w, h) => {
        g.fillStyle = '#761b2a';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 256, 256, 0.22);
        tabur(g, w, h, kV, 128, 512, 0.16);
        for (let i = 0; i < 40; i++) luntur(g, rnd() * w, rnd() * h, R(2, 8), R(20, 120), R(0.05, 0.2), '40,6,12');
      });
      di('kisi', (w, h) => {
        g.fillStyle = '#7c4440';
        g.fillRect(-2, -2, w + 4, h + 4);
        for (let y = 0; y < h; y += 14) {
          g.fillStyle = 'rgba(36,14,12,.60)';
          g.fillRect(-2, y, w + 4, 6);
          g.fillStyle = 'rgba(255,214,196,.16)';
          g.fillRect(-2, y + 7, w + 4, 3);
        }
        tabur(g, w, h, kA, 256, 256, 0.4);
      });
      di('pintu', (w, h) => {
        g.fillStyle = '#94202d';
        g.fillRect(-2, -2, w + 4, h + 4);
        g.fillStyle = '#d9d8d4';
        g.fillRect(w * 0.22, h * 0.22, w * 0.56, h);
        g.fillStyle = '#14181b';
        g.fillRect(w * 0.28, h * 0.28, w * 0.2, h * 0.72);
        g.fillStyle = '#262d31';
        g.fillRect(w * 0.51, h * 0.28, w * 0.21, h * 0.42);
        g.fillStyle = '#6d6c68';
        g.fillRect(w * 0.51, h * 0.72, w * 0.21, h * 0.28);
      });
      di('beton', (w, h) => {
        g.fillStyle = '#a9a59c';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 128, 128, 0.34);
        tabur(g, w, h, kH, 128, 128, 0.3);
        for (let i = 1; i < 4; i++) {
          g.fillStyle = 'rgba(60,58,54,.4)';
          g.fillRect((i * w) / 4, -2, 1.2, h + 4);
        }
      });
      di('seng', (w, h) => {
        g.fillStyle = '#7b5d55';
        g.fillRect(-2, -2, w + 4, h + 4);
        for (let x = 0; x < w; x += 5) {
          g.fillStyle = 'rgba(30,16,14,.4)';
          g.fillRect(x, -2, 2, h + 4);
        }
        tabur(g, w, h, kA, 256, 256, 0.5);
      });
      di('gelap', (w, h) => {
        g.fillStyle = '#23282d';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 64, 64, 0.4);
      });
      di('bersih', (w, h) => {
        g.fillStyle = '#e9e9e7';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 128, 128, 0.25);
      });
      di('terakota', (w, h) => {
        g.fillStyle = '#7c4a42';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 128, 128, 0.4);
      });
      di('dak', (w, h) => {
        g.fillStyle = '#eceae6';
        g.fillRect(-2, -2, w + 4, h + 4);
        tabur(g, w, h, kA, 256, 256, 0.7);
        for (let i = 0; i < 40; i++) {
          g.fillStyle = `rgba(120,108,96,${R(0.05, 0.25)})`;
          g.beginPath();
          g.ellipse(rnd() * w, rnd() * h, R(3, 22), R(2, 9), R(0, 3), 0, 7);
          g.fill();
        }
      });
    },
    { ulang: false, q: HP ? QT : 2 },
  );
  // genteng metal merah muda berdebu: 12 m sepanjang bubungan x 10 m kemiringan (9 lajur)
  const tAtap = cv(1024, 512, (g, w, h) => {
    const ny = 9,
      b = h / ny;
    for (let j = 0; j < ny; j++) {
      let x = R(-60, 0);
      while (x < w) {
        const L = R(50, 230),
          k = R(0.93, 1.05),
          m = j / ny;
        g.fillStyle = css((176 - 14 * m) * k, (143 - 15 * m) * k, (135 - 15 * m) * k);
        g.fillRect(x, j * b, L + 1, b + 1);
        x += L;
      }
    }
    for (let i = 0; i < 7; i++) {
      const j = (rnd() * ny) | 0,
        x = rnd() * w,
        L = R(14, 60);
      g.fillStyle = `rgba(${rnd() < 0.6 ? '132,84,68' : '122,92,84'},${R(0.25, 0.6)})`;
      g.fillRect(x, j * b, L, b);
      g.fillRect(x - w, j * b, L, b);
    }
    for (let i = 0; i < 2; i++) {
      const x0 = R(60, w - 260),
        L = R(110, 200);
      for (let j = ny - 3; j < ny - (i ? 1 : 0); j++)
        for (let x = 0; x < L; x += 9.14) {
          const e = Math.min(x, L - x) / 30 + 0.35;
          if (rnd() > e * 0.9) continue;
          g.fillStyle = `rgba(${rnd() < 0.7 ? '136,86,70' : '112,64,50'},${R(0.45, 0.85)})`;
          g.fillRect(x0 + x, j * b + (rnd() < 0.3 ? b * 0.4 : 0), 9.2, b * (rnd() < 0.3 ? 0.6 : 1));
        }
    }
    tabur(g, w, h, kA, 512, 512, 0.2);
    tabur(g, w, h, kH, 256, 256, 0.14);
  });
  const uR = (n, u, v) => {
      const s = SR[n];
      return [(s[0] + 1 + u * (s[2] - s[0] - 2)) / 1024, 1 - (s[3] - 1 - v * (s[3] - s[1] - 2)) / 512];
    },
    sR = n => (u, v) => uR(n, u, v);

  Object.assign(bersama, { uR, sR, tAsrama, tAtap });
}
