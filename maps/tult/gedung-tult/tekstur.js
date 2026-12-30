// Gambar panel putih, gelang, kaca, pita jendela, kisi, bidang kusam, lembar aneka, dan jaring.
// Cara pakai: buatTekstur(bersama), dipanggil berurutan oleh ../buildings.js.
// Semuanya dilukis di kanvas, tanpa mengunduh.

export function buatTekstur(bersama) {
  const {
    cv,
    R,
    css,
    tabur,
    kA,
    kV,
    kH,
    luntur,
    rnd,
    ringkas,
    alfa,
    QT,
    derau,
    NN,
    ambil,
    klem,
    T,
    aniso,
    W1,
    box,
    B,
    halus,
    aV,
    aW,
  } = bersama;

  // ---------- tekstur menara
  // panel putih: 8 kolom x 8 baris = 10,4 x 8,45 m (dua lantai); sambungan mendatar kuat dan samar bergantian, noda air tipis
  const tPanel = cv(1024, 512, (g, w, h) => {
    const a = w / 8,
      b = h / 8;
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const v = R(229, 238),
          t = R(-1.5, 1.5);
        g.fillStyle = css(v - 2 + t, v, v + 3);
        g.fillRect(i * a, j * b, a + 1, b + 1);
      }
    tabur(g, w, h, kA, 512, 512, 0.1);
    tabur(g, w, h, kV, 512, 1024, 0.07);
    tabur(g, w, h, kH, 256, 256, 0.05);
    for (let i = 0; i < 34; i++)
      luntur(g, rnd() * w, ((rnd() * 4) | 0) * b * 2 + 2, R(18, 70), R(60, 200), R(0.015, 0.045), '70,74,80');
    for (let i = 0; i < 120; i++) {
      const j = (rnd() * 4) | 0;
      luntur(g, rnd() * w, j * b * 2 + 3, R(2, 8), R(24, 170), R(0.02, 0.075), rnd() < 0.3 ? '120,98,78' : '66,68,72');
    }
    for (let j = 0; j < 8; j++) {
      const k = j % 2 ? 0.24 : 0.62;
      g.fillStyle = `rgba(62,66,72,${k})`;
      g.fillRect(0, j * b, w, 2.2);
      g.fillStyle = `rgba(80,82,86,${k * 0.22})`;
      g.fillRect(0, j * b + 2.2, w, 3);
      g.fillStyle = 'rgba(255,255,255,.28)';
      g.fillRect(0, j * b - 2, w, 1.6);
    }
    for (let i = 0; i < 8; i++) {
      g.fillStyle = 'rgba(74,78,84,.40)';
      g.fillRect(i * a, 0, 2, h);
      g.fillStyle = 'rgba(90,92,96,.10)';
      g.fillRect(i * a + 2, 0, 4, h);
    }
  });
  // gelang podium, dua baris: atas (v .5-1) bersih bernoda samar, bawah (v 0-.5) bernoda air dan kapur; 8 panel tegak
  const tRing = cv(1024, 256, (g, w, h) => {
    const a = w / 8,
      H = h / 2;
    for (let i = 0; i < 8; i++)
      for (const y of [0, H]) {
        const v = y ? R(217, 229) : R(227, 236);
        g.fillStyle = css(v - 1, v, v + 3);
        g.fillRect(i * a, y, a + 1, H);
      }
    g.save();
    g.beginPath();
    g.rect(0, 0, w, H);
    g.clip();
    tabur(g, w, h, kA, 512, 256, 0.1);
    for (let i = 0; i < 110; i++)
      luntur(g, rnd() * w, 0, R(2, 9), R(16, 90), R(0.01, 0.055), rnd() < 0.5 ? '118,92,84' : '64,66,70');
    for (let i = 0; i < 16; i++) luntur(g, rnd() * w, 0, R(20, 60), R(20, 70), R(0.01, 0.03));
    g.restore();
    g.save();
    g.beginPath();
    g.rect(0, H, w, H);
    g.clip();
    tabur(g, w, h, kA, 512, 256, 0.14);
    for (let i = 0; i < 130; i++) {
      const x = rnd() * w,
        W = R(3, 22),
        L = R(16, 104),
        k = R(0.02, 0.11);
      for (const [e, f] of [
        [-1.5, 0.35],
        [0, 1],
        [1.5, 0.35],
      ])
        luntur(g, x + e * 2, H, W, L * (1 - Math.abs(e) * 0.1), k * f, rnd() < 0.25 ? '96,84,66' : '62,64,66');
    }
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w,
        L = R(18, 56),
        q = g.createLinearGradient(0, h - L, 0, h);
      q.addColorStop(0, 'rgba(255,255,255,0)');
      q.addColorStop(1, `rgba(252,252,252,${R(0.12, 0.42)})`);
      g.fillStyle = q;
      g.fillRect(x, h - L, R(8, 40), L);
    }
    g.fillStyle = 'rgba(70,70,68,.30)';
    g.fillRect(0, H, w, 3);
    g.restore();
    for (let i = 0; i < 8; i++) {
      g.fillStyle = 'rgba(58,60,64,.52)';
      g.fillRect(i * a, 0, 2.4, H);
      g.fillStyle = 'rgba(60,62,66,.12)';
      g.fillRect(i * a - 3, 0, 9, H);
      g.fillStyle = 'rgba(48,50,54,.70)';
      g.fillRect(i * a, H, 2.8, H);
      g.fillStyle = 'rgba(56,58,60,.16)';
      g.fillRect(i * a - 4, H, 12, H);
    }
  });
  const RB = { v0: 0.515, v1: 0.985 },
    RK = { v0: 0.015, v1: 0.485 }; // baris bersih, baris kotor
  // kaca: 16 lembar x 2 lantai. Warna = pantulan logam bertint; alfa menyimpan "seberapa logam": .6 rangka, .86 pita terang, 1 kaca gelap
  const tKaca = cv(1024, 512, (g, w, h, c) => {
    const a = w / 16,
      f = h / 2,
      L = f * 0.325;
    for (let j = 0; j < 2; j++) {
      const y = j * f,
        H = f - L;
      g.fillStyle = css(42, 76, 90);
      g.fillRect(0, y, w, H + 1);
      g.fillStyle = css(92, 158, 146);
      g.fillRect(0, y + H, w, L + 1);
      for (let i = 0; i < 16; i++) {
        const k = R(-0.16, 0.12) * (ringkas ? 1 : 0.3);
        g.fillStyle = k < 0 ? `rgba(0,0,0,${-k})` : `rgba(255,255,255,${k * 0.6})`;
        g.fillRect(i * a, y, a, H);
        const m = R(-0.12, 0.08) * (ringkas ? 1 : 0.35);
        /* beda antar lembar datang dari pantulannya, bukan dari petak warna */ g.fillStyle =
          m < 0 ? `rgba(0,0,0,${-m})` : `rgba(255,255,255,${m})`;
        g.fillRect(i * a, y + H, a, L);
      }
      for (let i = 0; i < 9; i++) {
        g.fillStyle = `rgba(${rnd() < 0.5 ? '150,170,164' : '16,26,26'},${R(0.03, 0.09)})`;
        g.fillRect(((rnd() * 16) | 0) * a, y + R(0, 60), a, R(30, 110));
      }
      g.fillStyle = 'rgba(140,160,156,.24)';
      g.fillRect(0, y + H * 0.52, w, 1.6);
      g.fillStyle = 'rgba(24,36,35,.62)';
      g.fillRect(0, y + H - 1.3, w, 2.6);
      g.fillRect(0, y - 1.2, w, 2.4);
      g.fillRect(0, y + f - 1.2, w, 2.4);
    }
    tabur(g, w, h, kA, 512, 512, 0.07);
    for (let i = 0; i < 7; i++) {
      const x = rnd() * w * 0.94,
        y = ((rnd() * 2) | 0) * f + R(24, 120);
      g.save();
      g.translate(x, y);
      g.rotate(-0.06);
      g.fillStyle = `rgba(232,240,236,${R(0.35, 0.8) * (ringkas ? 1 : 0.25)})`;
      g.fillRect(0, 0, R(16, 34), 3);
      g.restore();
    } // lampu langit-langit di dalam
    for (let i = 0; i < 16; i++) {
      g.fillStyle = 'rgba(28,42,40,.78)';
      g.fillRect(i * a - 1.3, 0, 2.7, h);
    }
    alfa(g, c, (u, v) => {
      const x = (u * 16) % 1,
        y = (v * 2) % 1;
      return x < 0.026 || x > 0.98 ? 0.72 : y > 0.675 ? 0.86 : 1;
    });
  });
  // kemiringan tiap lembar kaca + gelombang halus; x,y disimpan 16 kali lipat
  const tKacaN = (() => {
    const w = Math.round(512 * QT),
      h = Math.round(256 * QT),
      d = new Uint8Array(w * h * 4),
      nx = 16,
      ny = 8,
      aS = derau(NN, 5, 2),
      S = Array.from({ length: nx * ny }, () => [
        R(-0.0045, 0.0045),
        R(-0.004, 0.004),
        R(-0.003, 0.003),
        R(-0.003, 0.003),
      ]);
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const u = (x / w) * nx,
          v = (y / h) * ny,
          s = S[(v | 0) * nx + (u | 0)],
          du = (u % 1) - 0.5,
          dv = (v % 1) - 0.5,
          e = 0.004,
          U = x / w,
          V = y / h,
          gx = (ambil(aS, U + e, V) - ambil(aS, U - e, V)) * 0.055,
          gy = (ambil(aS, U, V + e) - ambil(aS, U, V - e)) * 0.05;
        d[i] = 127.5 + 127.5 * klem((s[0] + s[2] * du * 2 + gx) * 16, -1, 1);
        d[i + 1] = 127.5 + 127.5 * klem((s[1] + s[3] * dv * 2 + gy) * 16, -1, 1);
        d[i + 2] = 255;
        d[i + 3] = 255;
      }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = Math.min(4, aniso);
    t.repeat.set(1, 0.5);
    t.needsUpdate = true;
    return t;
  })();
  // jendela pita: kaca cokelat gelap, tiang putih ramping tiap 1 m; 6 jendela = 6 m
  const tPita = cv(512, 256, (g, w, h, c) => {
    const a = w / 6;
    g.fillStyle = css(30, 25, 24);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const k = R(-0.1, 0.1);
      g.fillStyle = k < 0 ? `rgba(0,0,0,${-k})` : `rgba(255,240,226,${k * 0.6})`;
      g.fillRect(i * a, 0, a, h);
      if (rnd() < 0.4) {
        const H = R(24, 90);
        g.fillStyle = `rgba(${rnd() < 0.5 ? '150,142,130' : '24,24,28'},${R(0.06, 0.18)})`;
        g.fillRect(i * a + 4, h - H - 6, a - 8, H);
      }
    }
    for (let i = 0; i < 3; i++) {
      g.fillStyle = `rgba(236,240,240,${R(0.15, 0.45)})`;
      g.fillRect(rnd() * w * 0.9, R(20, 80), R(14, 30), 2);
    }
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) g.fillRect(i * a - 4.4, 0, 8.8, h);
    g.fillRect(w - 4.4, 0, 5, h);
    g.fillRect(0, h - 6, w, 6);
    g.fillStyle = 'rgba(30,30,30,.5)';
    for (let i = 0; i < 6; i++) g.fillRect(i * a + 4.4, 0, 1.6, h - 6);
    alfa(g, c, (u, v) => {
      const x = (u * 6) % 1;
      return x < 0.055 || x > 0.945 || v > 0.975 ? 0.6 : 1;
    });
  });
  // pita segitiga: 4 modul = 4,6 m x 2,94 m; bawah 30% satu jendela tiap modul, atas segitiga berkisi datar berbingkai putih
  const tKisi = cv(1024, 512, (g, w, h) => {
    const n = 4,
      a = w / n,
      Y = v => h * (1 - v),
      q = g.createLinearGradient(0, 0, 0, Y(0.3));
    q.addColorStop(0, '#3a3f40');
    q.addColorStop(0.35, '#565c5d');
    q.addColorStop(1, '#5d6261');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    const q2 = g.createLinearGradient(0, Y(0.3), 0, h);
    q2.addColorStop(0, '#2c2d2d');
    q2.addColorStop(1, '#4c4a46');
    g.fillStyle = q2;
    g.fillRect(0, Y(0.3), w, h);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = `rgba(${rnd() < 0.5 ? '14,16,16' : '150,158,154'},${R(0.05, 0.16)})`;
      g.fillRect(rnd() * w, rnd() < 0.5 ? 0 : Y(0.28), R(20, 90), h * R(0.1, 0.26));
    }
    for (let i = 0; i < n; i++) {
      const x = i * a,
        mid = x + a / 2,
        t = Y(0.985),
        b = Y(0.3),
        tri = m => {
          g.beginPath();
          g.moveTo(mid, t + m * 2.6);
          g.lineTo(x + a - m, b);
          g.lineTo(x + m, b);
          g.closePath();
        };
      g.save();
      tri(6);
      g.clip();
      g.fillStyle = '#e6e7e6';
      g.fillRect(x, t, a, b - t);
      for (let y = t; y < b; y += 17) {
        g.fillStyle = 'rgba(58,60,62,.62)';
        g.fillRect(x, y, a, 6.5);
        g.fillStyle = 'rgba(120,122,124,.35)';
        g.fillRect(x, y + 6.5, a, 3);
      }
      g.restore();
      tri(6);
      g.lineJoin = 'miter';
      g.lineWidth = 19;
      g.strokeStyle = 'rgba(24,27,28,.42)';
      g.stroke();
      g.lineWidth = 14;
      g.strokeStyle = '#f1f2f1';
      g.stroke();
    }
    g.fillStyle = 'rgba(24,27,28,.55)';
    g.fillRect(0, Y(0.285), w, 12);
    g.fillStyle = '#eff0ef';
    g.fillRect(0, Y(0.315), w, h * 0.034);
    for (let i = 0; i <= n; i++) {
      g.fillStyle = 'rgba(16,18,18,.45)';
      g.fillRect(i * a - 8, Y(0.3), 23, h * 0.3);
      g.fillStyle = '#ecedec';
      g.fillRect(i * a - 10, Y(0.3), 20, h * 0.3);
    }
    g.fillStyle = '#dfe0de';
    g.fillRect(0, h - 5, w, 5);
    tabur(g, w, h, kH, 256, 256, 0.07);
  });
  // kusam halus untuk semua permukaan polos (dikali warna simpul)
  const tKusam = cv(512, 512, (g, w, h) => {
    g.fillStyle = '#ececea';
    g.fillRect(0, 0, w, h);
    tabur(g, w, h, kA, 512, 512, 0.3);
    tabur(g, w, h, kH, 256, 256, 0.16);
    for (let i = 0; i < 170; i++) luntur(g, rnd() * w, rnd() * h * 0.7, R(1, 5), R(20, 150), R(0.03, 0.13));
  });

  // ---------- lembar aneka 4 x 2 petak: 0 papan gubuk, 1 seng abu, 2 seng karat, 3 tembok panel, 4 plester mentah, 5 dak lapuk, 6 bambu, 7 puing
  const tAneka = cv(
    1024,
    512,
    g => {
      const S = 256,
        kotak = (i, f) => {
          g.save();
          g.beginPath();
          g.rect((i % 4) * S, (i >> 2) * S, S, S);
          g.clip();
          g.translate((i % 4) * S, (i >> 2) * S);
          f();
          g.restore();
        };
      kotak(0, () => {
        for (let i = 0; i < 4; i++) {
          const k = R(0.9, 1.08);
          g.fillStyle = css(168 * k, 159 * k, 150 * k);
          g.fillRect(i * 64, 0, 64, S);
        }
        tabur(g, S, S, kA, 256, 256, 0.4);
        tabur(g, S, S, kV, 256, 256, 0.3);
        for (let x = 0; x < S; x += 6.4) {
          g.fillStyle = 'rgba(50,46,42,.16)';
          g.fillRect(x, 0, 2, S);
          g.fillStyle = 'rgba(255,255,255,.10)';
          g.fillRect(x + 3, 0, 1.6, S);
        }
        for (let i = 0; i < 80; i++)
          luntur(g, rnd() * S, rnd() * 60, R(2, 12), R(60, 200), R(0.03, 0.1), rnd() < 0.35 ? '104,74,54' : '50,48,46');
        for (let i = 0; i < 26; i++) {
          g.fillStyle = `rgba(86,72,60,${R(0.05, 0.16)})`;
          g.fillRect(rnd() * S, S - R(10, 70), R(8, 40), 80);
        }
        g.fillStyle = 'rgba(60,46,36,.6)';
        for (let i = 1; i < 4; i++) g.fillRect(i * 64 - 1, 0, 2, S);
        g.fillStyle = 'rgba(90,60,40,.35)';
        g.fillRect(0, 118, S, 2);
      });
      kotak(1, () => {
        g.fillStyle = '#c9cac8';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.5);
        tabur(g, S, S, kV, 256, 512, 0.35);
        for (let i = 0; i < 26; i++)
          luntur(g, rnd() * S, rnd() * S * 0.8, R(4, 26), R(20, 120), R(0.05, 0.2), '104,84,62');
      });
      kotak(2, () => {
        g.fillStyle = '#7d5a4a';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.8);
        for (let i = 0; i < 30; i++)
          luntur(
            g,
            rnd() * S,
            rnd() * S * 0.8,
            R(6, 40),
            R(20, 140),
            R(0.06, 0.3),
            rnd() < 0.5 ? '150,140,130' : '60,26,14',
          );
      });
      kotak(3, () => {
        for (let j = 0; j < 5; j++) {
          const k = R(0.88, 1.08);
          g.fillStyle = css(178 * k, 162 * k, 136 * k);
          g.fillRect(0, j * 51.2, S, 52);
        }
        tabur(g, S, S, kA, 256, 256, 0.6);
        tabur(g, S, S, kV, 256, 256, 0.4);
        for (let i = 0; i < 70; i++) luntur(g, rnd() * S, 0, R(3, 16), R(40, 256), R(0.05, 0.2), '70,60,46');
        g.fillStyle = 'rgba(56,46,34,.6)';
        for (let j = 1; j < 5; j++) g.fillRect(0, j * 51.2 - 1.4, S, 2.8);
        g.fillStyle = '#c9c2b2';
        g.fillRect(0, 0, S, 12);
        g.fillRect(0, 0, 15, S);
        g.fillStyle = 'rgba(60,50,40,.45)';
        g.fillRect(15, 12, 3, S);
        g.fillRect(15, 12, S, 3);
      });
      kotak(4, () => {
        g.fillStyle = '#c2c0ba';
        g.fillRect(0, 0, S, S);
        for (let j = 0; j < 13; j++)
          for (let i = -1; i < 9; i++)
            if (rnd() < 0.5) {
              g.fillStyle = `rgba(${rnd() < 0.5 ? '90,86,80' : '240,240,236'},${R(0.04, 0.16)})`;
              g.fillRect(i * 32 + (j & 1) * 16, j * 20, 31, 19);
            }
        tabur(g, S, S, kA, 256, 256, 0.7);
        tabur(g, S, S, kV, 256, 256, 0.5);
        for (let i = 0; i < 60; i++) luntur(g, rnd() * S, rnd() * S * 0.6, R(2, 14), R(30, 160), R(0.05, 0.2));
      });
      kotak(5, () => {
        g.fillStyle = '#a39a90';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.22);
        tabur(g, S, S, kH, 128, 128, 0.3);
        for (let i = 0; i < 220; i++) {
          g.fillStyle = `rgba(${rnd() < 0.6 ? '60,56,50' : '206,202,196'},${R(0.04, 0.16)})`;
          g.beginPath();
          g.ellipse(rnd() * S, rnd() * S, R(1, 9), R(1, 5), R(0, 3), 0, 7);
          g.fill();
        }
      });
      kotak(6, () => {
        g.fillStyle = '#4e3c2a';
        g.fillRect(0, 0, S, S);
        for (let i = 0; i < 150; i++) {
          const k = R(0.7, 1.15);
          g.strokeStyle = css(196 * k, 160 * k, 112 * k);
          g.lineWidth = R(3, 6);
          g.beginPath();
          const y = R(-20, S + 20),
            t = R(-26, 26);
          g.moveTo(R(-40, 60), y);
          g.lineTo(R(180, 300), y + t);
          g.stroke();
          g.strokeStyle = 'rgba(40,24,12,.5)';
          g.lineWidth = 1.4;
          g.stroke();
        }
      });
      kotak(7, () => {
        g.fillStyle = '#b3a497';
        g.fillRect(0, 0, S, S);
        tabur(g, S, S, kA, 256, 256, 0.6);
        for (let i = 0; i < 900; i++) {
          const x = rnd() * S,
            y = rnd() * S,
            r = R(1.5, 9) * (rnd() < 0.2 ? 1.6 : 1),
            t = [
              [214, 206, 198],
              [190, 170, 156],
              [168, 128, 108],
              [232, 230, 226],
              [140, 130, 120],
            ][(rnd() * 5) | 0],
            k = R(0.82, 1.1);
          g.fillStyle = 'rgba(60,44,34,.45)';
          g.fillRect(x + 1.5, y + 1.5, r, r * 0.7);
          g.save();
          g.translate(x, y);
          g.rotate(rnd() * 3);
          g.fillStyle = css(t[0] * k, t[1] * k, t[2] * k);
          g.fillRect(-r / 2, -r / 2, r, r * R(0.4, 0.9));
          g.restore();
        }
      });
    },
    { ulang: false },
  );
  const sA = i => (u, v) => [((i % 4) * 256 + 3 + 250 * u) / 1024, 1 - ((i >> 2) * 256 + 253 - 250 * v) / 512];
  const boxA = (i, x, y, z, w, h, d, r, c = W1, skip = 'b', kb = 0.7) =>
    box(B.aneka, x, y, z, w, h, d, r, c, skip, kb, sA(i));

  // jaring pagar: hitam kusam, lipatan tegak, jahitan mendatar, celah tembus cahaya (alfa); 1 ubin = 6 x 2,2 m
  const tJaring = cv(1024, 256, (g, w, h, c) => {
    g.fillStyle = '#1f1d1f';
    g.fillRect(0, 0, w, h);
    tabur(g, w, h, kV, 1024, 512, 0.5);
    tabur(g, w, h, kA, 512, 256, 0.35);
    tabur(g, w, h, kH, 128, 128, 0.2);
    for (let i = 0; i < 34; i++) {
      const x = rnd() * w,
        W = R(8, 46),
        q = g.createLinearGradient(x, 0, x + W, 0),
        k = R(0.5, 1);
      q.addColorStop(0, `rgba(6,6,7,${0.5 * k})`);
      q.addColorStop(0.35, `rgba(78,74,76,${0.3 * k})`);
      q.addColorStop(0.6, `rgba(58,55,57,${0.18 * k})`);
      q.addColorStop(1, 'rgba(8,8,9,0)');
      g.fillStyle = q;
      g.save();
      g.transform(1, 0, R(-0.12, 0.12), 1, 0, 0);
      g.fillRect(x, 0, W, h);
      g.restore();
    }
    for (let i = 0; i < 16; i++) {
      const x = rnd() * w,
        y = R(0, h * 0.7),
        q = g.createRadialGradient(x, y, 0, x, y, R(30, 90));
      q.addColorStop(0, 'rgba(84,80,82,.22)');
      q.addColorStop(1, 'rgba(84,80,82,0)');
      g.fillStyle = q;
      g.fillRect(x - 90, y - 90, 180, 180);
    }
    for (const y of [0, 126]) {
      g.fillStyle = 'rgba(8,7,8,.55)';
      g.fillRect(0, y, w, 4);
      g.fillStyle = 'rgba(96,92,92,.20)';
      g.fillRect(0, y + 4, w, 1.6);
    }
    for (let x = 0; x < w; x += w / 5) {
      g.fillStyle = 'rgba(8,7,8,.5)';
      g.fillRect(x, 0, 3, h);
    }
    alfa(g, c, (u, v) =>
      (v * 256) % 126 < 5 || (u * 5) % 1 < 0.02
        ? 1
        : klem(0.97 - halus(0.5, 0.95, ambil(aV, u, v * 0.4) * 0.6 + ambil(aW, u, v) * 0.4) * 0.14),
    );
  });

  Object.assign(bersama, { RB, sA, RK, boxA, tPanel, tRing, tKaca, tKacaN, tPita, tKisi, tKusam, tAneka, tJaring });
}
