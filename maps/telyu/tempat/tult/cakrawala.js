// Gambar siluet pepohonan dan atap di cakrawala.
// Cara pakai: lukisCakrawala(bersama), dipanggil berurutan oleh ../buildings.js.
// Dipasang sebagai dua lapis di pasang.js.

export function lukisCakrawala(bersama) {
  const { cv, halus, ambil, aW, aH, rnd, R, css, L2S, QT, T } = bersama;

  // ---------- cakrawala: dua lapis siluet pepohonan dan atap (dekat 1060 m, di luar lingkar elektro; jauh 1700 m); kabut mewarnainya
  const tCakra = cv(
    2048,
    128,
    (g, w, h, c) => {
      g.clearRect(0, 0, w, h);
      for (let l = 0; l < 2; l++) {
        const y0 = l * 64,
          b = y0 + 64,
          f = x => {
            const u = x / w,
              a = halus(0.34, 0.72, ambil(aW, u * 5, 0.1 + l * 0.5));
            return (
              5 +
              (l ? 9 : 24) * a * (0.55 + 0.75 * ambil(aW, u * 18, 0.3 + l * 0.3)) +
              (l ? 5 : 9) * ambil(aH, u * 9, 0.7) * (0.4 + a)
            );
          };
        g.save();
        g.beginPath();
        g.rect(0, y0, w, 64);
        g.clip();
        for (let i = 0; i < (l ? 230 : 150); i++) {
          const x = rnd() * w,
            bw = l ? R(4, 22) : R(8, 30),
            bh = l ? 5 + (rnd() < 0.1 ? R(8, 22) : R(1, 8)) : 5 + R(2, 13),
            v = R(0.14, 0.55);
          g.fillStyle = css(L2S(v), L2S(v * 0.96), L2S(v * 0.92));
          for (const dx of [0, -w]) g.fillRect(x + dx, b - bh, bw, bh);
          if (!l && rnd() < 0.5) {
            g.fillStyle = css(120, 86, 74);
            g.beginPath();
            g.moveTo(x - 2, b - bh);
            g.lineTo(x + bw / 2, b - bh - 5);
            g.lineTo(x + bw + 2, b - bh);
            g.fill();
          }
        }
        for (let x = 0; x < w; x += 1.5) {
          const H = f(x) * R(0.72, 1),
            k = R(0.7, 1.25);
          for (let y = 0; y < H; y += 4) {
            const q = k * (0.55 + (0.7 * y) / H);
            g.fillStyle = css(80 * q, 87 * q, 62 * q);
            g.fillRect(x - 1.5, b - y - 5, R(2, 5), 5.5);
          }
        }
        g.restore();
      }
    },
    { q: Math.max(QT, 0.5) },
  );
  tCakra.wrapT = T.ClampToEdgeWrapping;

  Object.assign(bersama, { tCakra });
}
