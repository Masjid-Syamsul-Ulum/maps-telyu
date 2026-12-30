// Peta tetes: di mana air menetes di bawah ambang dan topi tembok, dibaca dari bidang datar gedung.
// Dipanggil tampilan/nyata/ sekali untuk menara dan asrama.

// tTm = tetes menara, tTa = tetes asrama, Mn = pusat menara
export function petaTetes(T, { M, tik, semua }) {
  // ---------- peta tetes: di mana air menetes di bawah ambang, topi tembok dan rangka jendela (dibaca dari bidang datar gedung)
  const tetes = (W, H, tinggi, pilih, meluruh) => {
    const o = new Float32Array(W * H * 4);
    pilih((k, u0, u1, y, w) => {
      const j = Math.min(H - 1, Math.floor((y / tinggi) * H));
      if (j < 1) return;
      for (let i = Math.max(0, Math.floor(u0 * W)); i <= Math.min(W - 1, Math.floor(u1 * W)); i++) {
        const p = (j * W + i) * 4 + k;
        if (w > o[p]) o[p] = w;
      }
    });
    for (let j = H - 2; j >= 0; j--)
      for (let i = 0; i < W * 4; i++) {
        const p = j * W * 4 + i,
          q = o[p + W * 4] * meluruh;
        if (q > o[p]) o[p] = q;
      }
    const d = new Uint8Array(W * H * 4).map((_, i) => Math.min(255, o[i] * 255)),
      t = new T.DataTexture(d, W, H, T.RGBAFormat, T.UnsignedByteType);
    t.wrapS = T.ClampToEdgeWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };
  const datarAtas = (m, f) => {
    const g = m.geometry,
      P = g.attributes.position,
      I = g.index,
      n = I ? I.count : P.count;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => (I ? I.getX(i + k) : i + k)),
        ay = P.getY(a),
        by = P.getY(b),
        cy = P.getY(c);
      if (Math.abs(ay - by) > 0.02 || Math.abs(ay - cy) > 0.02 || ay < 0.4) continue;
      f([P.getX(a), P.getX(b), P.getX(c)], ay, [P.getZ(a), P.getZ(b), P.getZ(c)]);
    }
  };
  let mn = null;
  {
    let g = M.gelang || M.putih || M.kaca;
    while (g && !mn) {
      mn = g.userData && g.userData.menara;
      g = g.parent;
    }
  }
  const pusat = (mn && mn.pusat) || [53.9, -67.4],
    Mn = { value: new T.Vector2(pusat[0], pusat[1]) };
  const tTm =
    (M.gelang || M.putih) &&
    tik('tetes menara', () =>
      tetes(
        512,
        256,
        92,
        taruh => {
          for (const n of ['gelang', 'polos', 'putih', 'aneka'])
            if (M[n])
              datarAtas(M[n], (x, y, z) => {
                const th = [];
                for (let i = 0; i < 3; i++) {
                  const a = x[i] - pusat[0],
                    b = z[i] - pusat[1],
                    r = Math.hypot(a, b);
                  if (r < 26 || r > 41) return;
                  th.push(Math.atan2(b, a) / (2 * Math.PI) + 0.5);
                }
                const a = Math.min(...th),
                  b = Math.max(...th);
                if (b - a > 0.04) return;
                taruh(0, a, b, y, 1);
              });
        },
        0.8,
      ),
    );
  const tTa =
    M.asrama &&
    tik('tetes asrama', () =>
      tetes(
        270,
        128,
        17.5,
        taruh =>
          [M.asrama, ...semua.filter(m => m.material.userData.muka)].forEach(q =>
            datarAtas(q, (x, y, z) => {
              const x0 = Math.min(...x),
                x1 = Math.max(...x),
                z0 = Math.min(...z),
                z1 = Math.max(...z);
              if (z1 - z0 < 9) {
                if (x1 > 6.8) taruh(0, z0 / 54 + 0.5, z1 / 54 + 0.5, y, 0.9);
                if (x0 < -6.8) taruh(1, z0 / 54 + 0.5, z1 / 54 + 0.5, y, 0.9);
              }
              if (x1 - x0 < 9) {
                if (z1 > 23.6) taruh(2, x0 / 54 + 0.5, x1 / 54 + 0.5, y, 0.9);
                if (z0 < -23.6) taruh(3, x0 / 54 + 0.5, x1 / 54 + 0.5, y, 0.9);
              }
            }),
          ),
        0.84,
      ),
    );

  return { Mn, tTm, tTa };
}
