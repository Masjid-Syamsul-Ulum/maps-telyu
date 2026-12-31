// Perkakas untuk membangun gedung dari garis denahnya: dinding, jendela, atap, plat, pagar.
// Dipakai semua daerah baru (tempat/timur.js dan seterusnya). Satu daerah = beberapa mesh saja, jadi yang di luar pandangan tidak digambar.
//
//   const K = kit(T, { aniso });
//   const D = K.daerah('timur');            // pengumpul geometri
//   D.gedung(titik, y0, y1, warna);         // dinding keliling; titik = [[x, z], …] denah, arah putar bebas
//   D.muka(A, B, y0, luar) -> f(u0, u1, v0, v1, warna, { bahan, maju })   // kotak di muka dinding, meter dari A
//   scene.add(await D.jadi());
//
// Semua warna diberi sebagai '#rrggbb'. Tekstur dilukis di sini, tidak ada piksel rekaman.
import { kumpulan, bahanSekitar, pudar } from '../tempat/sekitar.js';
export function kit(T, { aniso = 8, hp = false, ringkas = hp, gambar, luarSaja = false } = {}) {
  // rumah dan ruko pengisi: K.rumah(benih).rumah({...}), lalu K.jadiRumah(kumpulan)
  const rumah = benih => kumpulan(T, benih),
    jadiRumah = q => {
      const m = new T.Mesh(q.geo(), bahanSekitar(T, gambar));
      m.name = 'sekitar';
      m.castShadow = m.receiveShadow = true;
      return m;
    };
  // cat merah kampus itu marun kusam (sama dengan gedung asrama); merah terang jadi merah muda begitu kena matahari
  const merahTua = c => {
    const [r, g, b] = c,
      s = r > 0 ? (r - Math.max(g, b)) / r : 0,
      t = Math.min(1, Math.max(0, (s - 0.5) / 0.25)),
      e = g > b * 1.9 ? 0 : t * t * (3 - 2 * t),
      k = 1 + (Math.min(1, 0.125 / Math.max(r, 0.01)) - 1) * e;
    return [r * k, g * k * (1 - 0.3 * e), b * k * (1 - 0.22 * e)];
  };
  let seed = 4711;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = (a, b) => a + (b - a) * rnd(),
    PI = Math.PI,
    cc = new T.Color(),
    simpan = {},
    C = (h, k = 1) => {
      const q = Array.isArray(h) ? h : (simpan[h] ||= merahTua(pudar(cc.set(h).toArray())));
      return k === 1 ? q : q.map(v => v * k);
    };
  const kanvas = (w, h, f, srgb = true) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    f(g, w, h);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = aniso;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const bintik = (g, w, h, n, a, r0, r1) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = rnd() < 0.5 ? `rgba(70,68,64,${R(a / 3, a)})` : `rgba(255,255,255,${R(a / 3, a)})`;
      const x = rnd() * w,
        y = rnd() * h,
        r = R(r0, r1);
      for (const dx of [0, -w, w])
        for (const dy of [0, -h, h]) {
          g.beginPath();
          g.ellipse(x + dx, y + dy, r, r * R(0.5, 1), 0, 0, 7);
          g.fill();
        }
    }
  };
  // tembok cat: hampir polos, sedikit noda turun
  const tTembok = kanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#f0f0ee';
    g.fillRect(0, 0, w, h);
    bintik(g, w, h, 160, 0.035, 8, 44);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(86,82,74,${R(0.004, 0.018)})`;
      g.fillRect(rnd() * w, rnd() * h, R(1, 4), R(20, 110));
    }
  });
  // genteng: 1 ubin = 2,4 x 2,4 m, delapan baris
  const tGenteng = kanvas(256, 256, (g, w, h) => {
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 10; i++) {
        const v = (214 + R(-26, 26)) | 0;
        g.fillStyle = `rgb(${v},${v - 4},${v - 8})`;
        g.fillRect(i * 25.6, j * 32, 26, 32);
      }
    bintik(g, w, h, 90, 0.05, 4, 30);
  });
  // seng gelombang: 1 ubin = 2 x 2 m
  const tSeng = kanvas(128, 128, (g, w, h) => {
    g.fillStyle = '#dededc';
    g.fillRect(0, 0, w, h);
    bintik(g, w, h, 60, 0.035, 3, 22);
  });
  // granit abu: 1 ubin tekstur = 1,2 x 1,2 m, empat pelat 60 cm
  const tGranit = kanvas(256, 256, (g, w, h) => {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const v = (226 + R(-9, 9)) | 0;
        g.fillStyle = `rgb(${v},${v},${v - 2})`;
        g.fillRect(i * 128, j * 128, 128, 128);
      }
    bintik(g, w, h, 90, 0.06, 6, 34);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(60,60,62,.10)' : 'rgba(255,255,255,.14)';
      g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
    }
    g.fillStyle = 'rgba(66,64,60,.55)';
    for (const q of [0, 128]) {
      g.fillRect(q, 0, 1.6, h);
      g.fillRect(0, q, w, 1.6);
    }
  });
  // rumput kering dan hijau (warna datang dari titik), bilah mendatar, kain tenda
  const tKebun = kanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#c9c6bd';
    g.fillRect(0, 0, w, h);
    bintik(g, w, h, 240, 0.22, 6, 34);
    for (let i = 0; i < 5200; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        v = (120 + rnd() * 135) | 0;
      g.strokeStyle = `rgba(${v},${v},${v - 14},.5)`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + R(-3, 3), y + R(-6, 2));
      g.stroke();
    }
  });
  const tBilah = kanvas(64, 128, (g, w, h) => {
    for (let j = 0; j < 8; j++) {
      const v = (205 + R(-22, 22)) | 0;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(0, j * 16, w, 13);
      g.fillStyle = '#5a5c5e';
      g.fillRect(0, j * 16 + 13, w, 3);
    }
  });
  const tTenda = kanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#f3f1ea';
    g.fillRect(0, 0, w, h);
    bintik(g, w, h, 200, 0.035, 8, 40);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(120,100,80,${R(0.02, 0.08)})`;
      g.fillRect(rnd() * w, 0, R(1, 5), h);
    }
    for (let i = 0; i < 3; i++) {
      const y = ((i + 0.5) / 3) * h;
      g.fillStyle = 'rgba(96,84,66,.42)';
      g.fillRect(0, y - 1, w, 2);
      g.fillStyle = 'rgba(255,252,240,.5)';
      g.fillRect(0, y + 1, w, 3);
    }
    for (let i = 0; i < 2; i++) {
      g.fillStyle = 'rgba(96,84,66,.30)';
      g.fillRect(((i + 0.5) / 2) * w, 0, 1.5, h);
    } /* jahitan antar lembar kain */
  });
  // bata merah: 1 ubin = 1,6 x 1,6 m, dua puluh lapis. jala: kawat kotak tembus pandang untuk pagar lapangan (fasad.js). Angka acaknya
  // dikembalikan supaya tidak menggeser yang lain
  const s0 = seed,
    tBata = kanvas(256, 256, (g, w, h) => {
      g.fillStyle = '#b9b2a6';
      g.fillRect(0, 0, w, h);
      for (let j = 0; j < 20; j++)
        for (let i = 0; i < 9; i++) {
          const v = (224 + R(-24, 24)) | 0;
          g.fillStyle = `rgb(${v},${v - 3},${v - 6})`;
          g.fillRect(i * 32 - (j % 2) * 16, j * 12.8 + 0.9, 30.6, 11.2);
        }
      bintik(g, w, h, 70, 0.06, 6, 34);
    });
  const tJala = kanvas(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 8; i++) {
      g.fillRect(i * 8, 0, 1, h);
      g.fillRect(0, i * 8, w, 1);
    }
  });
  seed = s0;
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  // nama mesh menentukan kotoran yang ditambahkan tampilan/nyata/: polos = dinding, genteng = atap
  const BAHAN = {
    tembok: ['polos', std({ map: tTembok, roughness: 0.84 }), 6],
    hias: [
      'hias',
      std({ map: tTembok, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
      6,
    ],
    genteng: ['genteng', std({ map: tGenteng, roughness: 0.85, side: T.DoubleSide }), 2.4],
    seng: ['seng', std({ map: tSeng, roughness: 0.6, side: T.DoubleSide }), 2],
    kaca: [
      'kacagedung',
      std({
        color: hp ? 0xffffff : new T.Color(3, 3, 3),
        roughness: 0.12,
        metalness: 0.55,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      1,
    ],
    // kaca tanpa polygonOffset: dari samping offsetnya melampaui kisi yang cuma beberapa sentimeter di depannya
    kacarata: ['kacagedung', std({ color: hp ? 0xffffff : new T.Color(3, 3, 3), roughness: 0.12, metalness: 0.55 }), 1],
    kacafilm: [
      'kacagedung',
      std({ color: hp ? 0xffffff : new T.Color(3, 3, 3), roughness: 0.12, metalness: 0.55, defines: { KACAFILM: '' } }),
      1,
    ], // kaca berlapis film gelap
    atapkebun: ['atapkebun', std({ map: tKebun, roughness: 1 }), 9],
    rumput: ['rumput', std({ map: tKebun, roughness: 1 }), 5],
    bilah: ['bilah', std({ map: tBilah, roughness: 0.7 }), 1.6],
    tenda: [
      'tenda',
      std({
        map: tTenda,
        roughness: 0.75,
        ...(ringkas ? {} : { emissive: new T.Color(0.085, 0.076, 0.058) }),
        /* kainnya tembus cahaya: sisi bawahnya tidak pernah gelap */ side: T.DoubleSide,
      }),
      8,
    ],
    granit: ['granit', std({ map: tGranit, roughness: 0.62 }), 1.2],
    logam: ['logam', std({ roughness: 0.34, metalness: 0.75 }), 1],
    bata: ['polos', std({ map: tBata, roughness: 0.9 }), 1.6],
    jala: ['jala', std({ map: tJala, roughness: 0.6, transparent: true, depthWrite: false, side: T.DoubleSide }), 0.56],
  };
  const kur = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    sil = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    sat = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(q => q / l);
    };

  const daerah = (nama, { jauh = 0 } = {}) => {
    const B = {},
      ambil = b => (B[b] ||= { p: [], n: [], u: [], c: [], i: [] });
    // selama sulih dipasang, bahan b dialihkan ke bahan lain di semua alat D (juga yang dipanggil fasad.js): gedung dengan bahan sendiri, lihat gsgbahan.js
    let ganti = {},
      catat = null;
    const sulih = (m = {}, f = null) => {
      ganti = m;
      catat = f;
    };
    // bidang segi-n cembung; luar = arah normal yang diinginkan. atas = kaki dinding lebih gelap
    const bidang = (b, P, luar, w, { uv, gelap, arah: hadap } = {}) => {
      // arah = normal tiap sudut, untuk permukaan yang melengkung
      b = ganti[b] || b;
      const q = ambil(b),
        o = q.p.length / 3,
        m = BAHAN[b][2];
      let n = sat(sil(kur(P[1], P[0]), kur(P[2], P[0])));
      if (P[3] && Math.hypot(...sil(kur(P[1], P[0]), kur(P[2], P[0]))) < 1e-6)
        n = sat(sil(kur(P[2], P[0]), kur(P[3], P[0])));
      const balik = n[0] * luar[0] + n[1] * luar[1] + n[2] * luar[2] < 0;
      if (balik) n = n.map(v => -v);
      if (catat) catat(b, P, n, w);
      const datar = Math.abs(n[1]) > 0.3,
        t = datar ? sat([n[1], -n[0], 0]) : sat([-n[2], 0, n[0]]),
        s = datar ? sat(sil(n, t)) : [0, 1, 0]; // sumbu tekstur
      const ar =
        datar && Math.hypot(n[0], n[2]) > 0.05 ? [sat([-n[2], 0, n[0]]), sat(sil(n, sat([-n[2], 0, n[0]])))] : [t, s];
      P.forEach((v, k) => {
        q.p.push(...v);
        q.n.push(...(hadap ? hadap[k] : n));
        const U = uv ? uv[k] : ar.map(a => (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) / m);
        q.u.push(U[0], U[1]);
        const g = (gelap && gelap[k]) || 1;
        q.c.push(w[0] * g, w[1] * g, w[2] * g);
      });
      for (let k = 1; k < P.length - 1; k++) balik ? q.i.push(o, o + k + 1, o + k) : q.i.push(o, o + k, o + k + 1);
    };
    const luas = p =>
        p.reduce((s, a, i) => {
          const b = p[(i + 1) % p.length];
          return s + a[0] * b[1] - b[0] * a[1];
        }, 0),
      arah = p => (luas(p) > 0 ? 1 : -1);
    const luarnya = (p, i, s = arah(p)) => {
      const a = p[i],
        b = p[(i + 1) % p.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [((b[1] - a[1]) / l) * s, 0, (-(b[0] - a[0]) / l) * s];
    };
    // poligon mendatar, boleh cekung
    const plat = (p, y, w, { b = 'tembok', turun = false, tepi = 0 } = {}) => {
      b = ganti[b] || b;
      const q = ambil(b),
        o = q.p.length / 3,
        m = BAHAN[b][2],
        c = C(w),
        tr = T.ShapeUtils.triangulateShape(
          p.map(v => new T.Vector2(v[0], v[1])),
          [],
        );
      for (const v of p) {
        q.p.push(v[0], y, v[1]);
        q.n.push(0, turun ? -1 : 1, 0);
        q.u.push(v[0] / m, v[1] / m);
        q.c.push(...c);
      }
      for (const [i, j, k] of tr) {
        const A = p[i],
          E = p[j],
          D = p[k],
          s = (E[0] - A[0]) * (D[1] - A[1]) - (E[1] - A[1]) * (D[0] - A[0]);
        s < 0 !== turun ? q.i.push(o + i, o + j, o + k) : q.i.push(o + i, o + k, o + j);
      }
      if (tepi) dinding(p, y - tepi, y, w);
    };
    // dinding keliling (tutup) atau menyusuri garis
    const dinding = (
      p,
      y0,
      y1,
      w,
      { b = 'tembok', tutup = true, dalam = false, kaki = 0.72, sisi = 0, lewat = [] } = {},
    ) => {
      const s = sisi || arah(p),
        n = tutup ? p.length : p.length - 1;
      for (let i = 0; i < n; i++) {
        if (lewat.includes(i)) continue;
        const a = p[i],
          e = p[(i + 1) % p.length],
          N = luarnya(p, i, dalam ? -s : s),
          c = C(Array.isArray(w) && typeof w[0] === 'string' ? w[i % w.length] : w),
          h = y0 < 0.3 && y1 - y0 > 1.6 ? y0 + 1.1 : 0,
          L0 = Math.hypot(e[0] - a[0], e[1] - a[1]),
          rusuk = !ringkas && !hp && tutup && !dalam && b === 'tembok' && L0 > 2.5 && y1 - y0 > 2,
          f = (l, r, g0) => {
            if (!rusuk)
              return bidang(
                b,
                [
                  [a[0], l, a[1]],
                  [e[0], l, e[1]],
                  [e[0], r, e[1]],
                  [a[0], r, a[1]],
                ],
                N,
                c,
                { gelap: [g0, g0, 1, 1] },
              );
            const k = 0.055 / L0,
              m = t => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t],
              M = q => {
                const v = [N[0] + q[0], 0, N[2] + q[2]],
                  z = Math.hypot(v[0], v[2]);
                return z > 0.3 ? v.map(x => x / z) : N;
              },
              Na = M(luarnya(p, (i + p.length - 1) % p.length, s)),
              Nb = M(luarnya(p, (i + 1) % p.length, s));
            for (const [t0, t1, n0, n1, kc] of [
              [0, k, Na, N, 1.06],
              [k, 1 - k, N, N, 1],
              [1 - k, 1, N, Nb, 1.06],
            ]) {
              const A = m(t0),
                E = m(t1);
              bidang(
                b,
                [
                  [A[0], l, A[1]],
                  [E[0], l, E[1]],
                  [E[0], r, E[1]],
                  [A[0], r, A[1]],
                ],
                N,
                kc === 1 ? c : c.map(v => v * kc),
                { gelap: [g0, g0, 1, 1], arah: [n0, n1, n1, n0] },
              );
            }
          };
        const y = y0 === 0 ? -0.4 : y0;
        if (h) {
          f(y, h, kaki);
          f(h, y1, 1);
        } else f(y, y1, 1);
      }
    };
    const gedung = (p, y0, y1, w, o = {}) => {
      dinding(p, y0, y1, w, o);
      if (o.atap !== null) plat(p, y1, o.atap || '#8f8c86');
    };
    // bibir atap datar: tembok pendek dua muka dengan topi
    const bibir = (p, y0, y1, t, w) => {
      const g = geser(p, -t);
      dinding(p, y0, y1, w);
      dinding(g, y0, y1, w, { dalam: true });
      p.forEach((a, i) => {
        const j = (i + 1) % p.length;
        bidang(
          'tembok',
          [
            [a[0], y1, a[1]],
            [p[j][0], y1, p[j][1]],
            [g[j][0], y1, g[j][1]],
            [g[i][0], y1, g[i][1]],
          ],
          [0, 1, 0],
          C(w),
        );
      });
    };
    // poligon digeser keluar (d > 0) atau ke dalam (d < 0)
    const geser = (p, d) =>
      p.map((q, i) => {
        const n = p.length,
          a = luarnya(p, (i + n - 1) % n),
          b = luarnya(p, i),
          k = 1 + a[0] * b[0] + a[2] * b[2];
        return [q[0] + ((a[0] + b[0]) / Math.max(0.3, k)) * d, q[1] + ((a[2] + b[2]) / Math.max(0.3, k)) * d];
      });
    // alat tempel di muka dinding dari A ke B; luar = +1/-1 sisi normal (dz, -dx)
    const muka = (A, E, y0 = 0, s = 1) => {
      const L = Math.hypot(E[0] - A[0], E[1] - A[1]),
        t = [(E[0] - A[0]) / L, (E[1] - A[1]) / L],
        N = [t[1] * s, 0, -t[0] * s];
      const f = (u0, u1, v0, v1, w, { b = 'hias', maju = 0.03, k = 1, polos = false } = {}) => {
        if (
          b === 'kaca' &&
          !polos &&
          !ringkas &&
          !hp &&
          u1 - u0 > 1.15 &&
          u1 - u0 < 9 &&
          v1 - v0 > 0.7 &&
          v1 - v0 < 4.2
        )
          rangka(u0, u1, v0, v1, maju);
        const P = [
          [u0, v0],
          [u1, v0],
          [u1, v1],
          [u0, v1],
        ].map(([u, v]) => [A[0] + t[0] * u + N[0] * maju, y0 + v, A[1] + t[1] * u + N[2] * maju]);
        bidang(b, P, N, C(w, k));
      };
      // jendela polos diberi rangka yang menonjol, jeruji, ambang bawah, bayangan di bibir atas, dan sesekali satu daun yang terbuka
      const rangka = (u0, u1, v0, v1, m) => {
          const h = q =>
              Math.abs(Math.sin(A[0] * 12.99 + A[1] * 37.7 + (y0 + v0) * 78.23 + u0 * 5.31 + q * 3.7) * 43758.5) % 1,
            g =
              Math.abs(Math.sin(A[0] * 3.1 + A[1] * 7.7) * 437.5) % 1 < 0.5 ? [0.4, 0.41, 0.41] : [0.115, 0.118, 0.12],
            c = g.map(v => v * (0.88 + 0.2 * h(1))),
            t = 0.06,
            d = 0.1,
            o = { mulai: m - 0.02 },
            W = u1 - u0;
          f.kotak(u0 - t, u1 + t, v1, v1 + t, d + 0.05, c, o);
          f.kotak(u0 - t, u0, v0, v1, d, c, o);
          f.kotak(u1, u1 + t, v0, v1, d, c, o);
          f.kotak(u0 - t - 0.05, u1 + t + 0.05, v0 - 0.1, v0, d + 0.1, [0.42, 0.415, 0.395], o);
          f(u0, u1, v1 - 0.07 - 0.1 * Math.min(1, v1 - v0 - 0.7), v1, [0.007, 0.008, 0.009], { maju: m + 0.006 });
          const n = Math.max(2, Math.round(W / 1.05));
          for (let k = 1; k < n; k++) {
            const u = u0 + (W * k) / n;
            f(u - 0.025, u + 0.025, v0, v1, c, { maju: m + 0.02 });
          }
          if (v1 - v0 > 1.5) f(u0, u1, v1 - (v1 - v0) * 0.3, v1 - (v1 - v0) * 0.3 + 0.045, c, { maju: m + 0.02 });
          if (h(2) < 0.16) {
            const k = Math.floor(h(3) * n),
              a = u0 + (W * k) / n + 0.03,
              e = u0 + (W * (k + 1)) / n - 0.03,
              y = v1 - 0.05,
              z = Math.max(v0 + 0.1, v1 - (v1 - v0) * 0.3),
              q = 0.16 + 0.3 * h(4),
              P = (u, v, r) => [A[0] + t3[0] * u + N[0] * r, y0 + v, A[1] + t3[1] * u + N[2] * r],
              L = [P(a, y, m + d), P(e, y, m + d), P(e, z + 0.06, m + d + q), P(a, z + 0.06, m + d + q)];
            bidang('kaca', L, [N[0], 0.7, N[2]], C([0.05, 0.06, 0.065]));
            bidang('tembok', L, [-N[0], -0.7, -N[2]], [0.05, 0.05, 0.05]);
            f.kotak(a, e, z + 0.03, z + 0.07, 0.03, c, { mulai: m + d + q - 0.02 });
          }
        },
        t3 = t;
      // kotak menonjol sejauh d dari dinding
      f.kotak = (u0, u1, v0, v1, d, w, { b = 'tembok', mulai = 0 } = {}) => {
        const q = (u, v, e) => [A[0] + t[0] * u + N[0] * e, y0 + v, A[1] + t[1] * u + N[2] * e],
          c = C(w),
          T3 = [t[0], 0, t[1]],
          neg = v => v.map(x => -x),
          e0 = mulai,
          e1 = mulai + d;
        bidang(b, [q(u0, v0, e1), q(u1, v0, e1), q(u1, v1, e1), q(u0, v1, e1)], N, c);
        bidang(b, [q(u0, v1, e0), q(u1, v1, e0), q(u1, v1, e1), q(u0, v1, e1)], [0, 1, 0], c);
        bidang(
          b,
          [q(u0, v0, e0), q(u1, v0, e0), q(u1, v0, e1), q(u0, v0, e1)],
          [0, -1, 0],
          c.map(v => v * 0.7),
        );
        bidang(b, [q(u0, v0, e0), q(u0, v0, e1), q(u0, v1, e1), q(u0, v1, e0)], neg(T3), c);
        bidang(b, [q(u1, v0, e0), q(u1, v0, e1), q(u1, v1, e1), q(u1, v1, e0)], T3, c);
      };
      f.y0 = y0;
      f.L = L;
      f.N = N;
      f.titik = (u, d = 0) => [A[0] + t[0] * u + N[0] * d, A[1] + t[1] * u + N[2] * d];
      return f;
    };
    const mukaKe = (p, i, y0 = 0) => muka(p[i], p[(i + 1) % p.length], y0, arah(p));
    // kusen menonjol dengan sisi dalam, supaya kacanya tampak masuk ke dinding; sebagian bertirai (undian dari letaknya sendiri)
    const lubang = (f, u0, u1, v0, v1, w, t = 0.06, d = 0.13, m0 = 0.04) => {
      const g = (a, b, c, e) => f(a, b, c, e, w, { b: 'tembok', maju: m0 + d }),
        [p, q] = [f.titik(0), f.titik(1)],
        T3 = [q[0] - p[0], 0, q[1] - p[1]],
        y0 = f.y0,
        c = C(w, 0.78),
        k = (u, v, e) => {
          const r = f.titik(u, e);
          return [r[0], y0 + v, r[1]];
        },
        a = m0,
        b = m0 + d;
      g(u0 - t, u1 + t, v1, v1 + t);
      g(u0 - t, u1 + t, v0 - t, v0);
      g(u0 - t, u0, v0, v1);
      g(u1, u1 + t, v0, v1);
      for (const [U, s] of [
        [u0, 1],
        [u1, -1],
      ])
        for (const [X, e] of [
          [U, s],
          [U - s * t, -s],
        ])
          bidang(
            'tembok',
            [k(X, v0, a), k(X, v0, b), k(X, v1, b), k(X, v1, a)],
            T3.map(x => x * e),
            c,
          );
      for (const [V, s] of [
        [v0, 1],
        [v1, -1],
      ])
        bidang(
          'tembok',
          [k(u0, V, a), k(u1, V, a), k(u1, V, b), k(u0, V, b)],
          [0, s, 0],
          s > 0 ? c : c.map(x => x * 0.6),
        );
      const h = Math.abs(Math.sin(k(u0, v0, 0).reduce((s, x, i) => s + x * (12.99 + 31.7 * i), 0)) * 43758.5) % 1;
      if (h < 0.42) {
        const l = (u1 - u0) * (0.22 + 0.9 * h),
          z = h < 0.2 ? u0 : u1 - l,
          n = [
            [0.17, 0.16, 0.14],
            [0.13, 0.075, 0.06],
            [0.09, 0.11, 0.13],
            [0.21, 0.19, 0.13],
          ][Math.floor(h * 97) % 4];
        for (let i = 0; i < 3; i++)
          f(
            z + (l * i) / 3,
            z + (l * (i + 1)) / 3,
            v0 + 0.02,
            v1 - 0.02,
            n.map(x => x * (i % 2 ? 0.8 : 1)),
            { maju: m0 + 0.012 },
          );
      }
    };
    // kulit dinding setebal t di depan muka f, berlubang di L = [[u0, u1, v0, v1], …]; kaca di dalamnya jadi benar-benar masuk
    const kulit = (f, L, v0, v1, t, w, { a = -t, z = f.L + t } = {}) => {
      const V = [...new Set([v0, v1, ...L.flatMap(q => [q[2], q[3]])])]
          .filter(v => v >= v0 && v <= v1)
          .sort((x, y) => x - y),
        [p, q] = [f.titik(0), f.titik(1)],
        T3 = [q[0] - p[0], 0, q[1] - p[1]],
        c = C(w),
        k = (u, v, e) => {
          const r = f.titik(u, e);
          return [r[0], f.y0 + v, r[1]];
        };
      for (let i = 0; i < V.length - 1; i++) {
        let u = a;
        for (const h of [...L.filter(h => h[2] <= V[i] && h[3] >= V[i + 1]).sort((x, y) => x[0] - y[0]), [z, z]]) {
          if (h[0] > u + 0.001) f(u, h[0], V[i], V[i + 1], w, { b: 'tembok', maju: t });
          u = h[1];
        }
      }
      for (const [x0, x1, y0, y1] of L) {
        for (const [U, s] of [
          [x0, 1],
          [x1, -1],
        ])
          bidang(
            'tembok',
            [k(U, y0, 0), k(U, y0, t), k(U, y1, t), k(U, y1, 0)],
            T3.map(x => x * s),
            c.map(x => x * 0.86),
          );
        for (const [Y, s] of [
          [y0, 1],
          [y1, -1],
        ])
          bidang(
            'tembok',
            [k(x0, Y, 0), k(x1, Y, 0), k(x1, Y, t), k(x0, Y, t)],
            [0, s, 0],
            c.map(x => x * (s > 0 ? 0.9 : 0.6)),
          );
      }
    };
    // daun jendela di dalam lubang: kaca, kusen tipis, tirai, ambang bercucuran, dan kadang satu daun terbuka
    const jendela = (
      f,
      [u0, u1, v0, v1],
      t,
      { kaca = '#1f2326', bingkai = '#33373a', bagi = 1, palang = 0, h = 0 } = {},
    ) => {
      f(u0, u1, v0, v1, kaca, { b: 'kaca', polos: true, maju: 0.015, k: 0.7 + 0.6 * h });
      const x = (a, b, c, e) => f.kotak(a, b, c, e, 0.05, bingkai, { mulai: 0.015 }),
        n = bagi,
        w = (u1 - u0) / n;
      for (let i = 0; i <= n; i++) {
        const u = u0 + w * i;
        x(Math.max(u0, u - 0.025), Math.min(u1, u + 0.025), v0, v1);
      }
      x(u0, u1, v0, v0 + 0.05);
      x(u0, u1, v1 - 0.05, v1);
      if (palang) x(u0, u1, v0 + (v1 - v0) * palang - 0.02, v0 + (v1 - v0) * palang + 0.02);
      if (h < 0.45) {
        const l = (u1 - u0) * (0.3 + 1.5 * h),
          s = h < 0.22 ? u0 : u1 - l,
          m = 4;
        for (let i = 0; i < m; i++)
          f(
            s + (l * i) / m,
            s + (l * (i + 1)) / m,
            v0 + 0.05,
            v1 - 0.05,
            [
              [0.19, 0.18, 0.16],
              [0.12, 0.085, 0.06],
              [0.1, 0.12, 0.14],
            ][Math.floor(h * 71) % 3].map(q => q * (i % 2 ? 0.78 : 1)),
            { maju: 0.024 },
          );
      }
      f.kotak(u0 - 0.06, u1 + 0.06, v0 - 0.07, v0, 0.07, '#a5a39c', { mulai: t });
      const g = 0.52 + 0.12 * h;
      for (const u of [u0 + 0.02, u1 - 0.06])
        f(u, u + 0.05, v0 - 0.5 - 0.9 * h, v0 - 0.07, [g, g * 0.985, g * 0.94], { maju: t + 0.006 });
    };
    // jendela berderet: n buah selebar w setinggi h di ketinggian v
    const deret = (
      f,
      n,
      w,
      v,
      h,
      { a = 0, z = f.L, kaca = '#2a3238', kusen = '#c9cac8', bagi = 1, tebal = 0.06 } = {},
    ) => {
      for (let i = 0; i < n; i++) {
        const u = a + ((z - a) * (i + 0.5)) / n;
        if (kusen && !ringkas) lubang(f, u - w / 2, u + w / 2, v, v + h, kusen, tebal);
        else if (kusen) f(u - w / 2 - tebal, u + w / 2 + tebal, v - tebal, v + h + tebal, kusen);
        f(u - w / 2, u + w / 2, v, v + h, kaca, { b: 'kaca', polos: true, maju: 0.045, k: R(0.75, 1.25) });
        if (!hp && kusen) {
          f.kotak(u - w / 2 - 0.14, u + w / 2 + 0.14, v - 0.16, v - 0.05, 0.15, '#bcbab2');
          f.kotak(u - w / 2 - 0.1, u + w / 2 + 0.1, v + h + 0.03, v + h + 0.13, 0.22, kusen);
          f(u - w / 2, u + w / 2, v + h - 0.13, v + h, '#14181a', { maju: 0.05 });
        }
        for (let k = 1; k < bagi; k++) {
          const q = u - w / 2 + (w * k) / bagi;
          f(q - 0.025, q + 0.025, v, v + h, kusen || '#8d8f90', { maju: 0.06 });
        }
      }
    };
    // kotak berputar: x, z pusat; w sepanjang sumbu setempat a, d sepanjang e; r = putaran
    const sudut = (x, z, w, d, r = 0) => {
      const c = Math.cos(r),
        s = Math.sin(r);
      return [
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [w / 2, d / 2],
        [-w / 2, d / 2],
      ].map(([a, e]) => [x + a * c - e * s, z + a * s + e * c]);
    };
    const kotak = (x, z, w, d, y0, y1, r, warna, { b = 'tembok', atap = true, bawah = false } = {}) => {
      const p = sudut(x, z, w, d, r);
      dinding(p, y0, y1, warna, { b });
      if (atap) plat(p, y1, warna, { b });
      if (bawah || y0 > 0.5) plat(p, y0, C(warna, 0.6), { b, turun: true });
    };
    // atap limas dan pelana di atas segi empat p; bubungan sejajar sisi panjang (atau paksa dengan sejajar = 0 | 1)
    const limas = (
      p,
      y,
      tinggi,
      w,
      { b = 'genteng', lebih = 0.7, sejajar, pelana = false, ujung = w, bawah = '#5b5048' } = {},
    ) => {
      const g = geser(p, lebih),
        L = i => Math.hypot(g[(i + 1) % 4][0] - g[i][0], g[(i + 1) % 4][1] - g[i][1]),
        s = sejajar ?? (L(0) >= L(1) ? 0 : 1),
        q = [0, 1, 2, 3].map(i => g[(i + s) % 4]),
        D = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]),
        P = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]),
        k = pelana ? 0 : Math.min(0.5, D / 2 / P),
        m = (a, e, t) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t],
        a0 = m(q[0], q[3], 0.5),
        a1 = m(q[1], q[2], 0.5),
        r0 = m(a0, a1, k),
        r1 = m(a0, a1, 1 - k),
        v = (a, h) => [a[0], h, a[1]],
        y1 = y + tinggi,
        c = C(w);
      bidang(b, [v(q[0], y), v(q[1], y), v(r1, y1), v(r0, y1)], [0, 1, 0], c);
      bidang(
        b,
        [v(q[2], y), v(q[3], y), v(r0, y1), v(r1, y1)],
        [0, 1, 0],
        c.map(x => x * 0.94),
      );
      for (const [a, e, r, f] of [
        [q[1], q[2], r1, a0],
        [q[3], q[0], r0, a1],
      ])
        pelana
          ? bidang('tembok', [v(a, y), v(e, y), v(r, y1 - 0.12)], [r[0] - f[0], 0, r[1] - f[1]], C(ujung))
          : bidang(
              b,
              [v(a, y), v(e, y), v(r, y1)],
              [r[0] - f[0], 2, r[1] - f[1]],
              c.map(x => x * 0.97),
            );
      plat(g, y - 0.02, bawah, { turun: true });
    };
    const tabung = (x, z, r, y0, y1, w, { b = 'tembok', n = 12, r1 = r, tutup = true } = {}) => {
      b = ganti[b] || b;
      const c = C(w),
        kurus = !ringkas && b === 'tembok' && r < 0.11 && y1 - y0 > 2.2 && y0 < 0.7,
        kb = kurus ? c.map((v, i) => v * [0.7, 0.66, 0.58][i]) : c,
        f = (i, q, y) => [x + Math.cos((i / n) * 2 * PI) * q, y, z + Math.sin((i / n) * 2 * PI) * q],
        o = ambil(b),
        m = BAHAN[b][2];
      for (let i = 0; i < n; i++) {
        const a = o.p.length / 3;
        for (const [j, q, y] of [
          [i, r, y0],
          [i + 1, r, y0],
          [i + 1, r1, y1],
          [i, r1, y1],
        ]) {
          o.p.push(...f(j, q, y));
          o.n.push(Math.cos((j / n) * 2 * PI), 0, Math.sin((j / n) * 2 * PI));
          o.u.push(((j / n) * 2 * PI * r) / m, y / m);
          o.c.push(...(y === y0 ? kb : c));
        }
        o.i.push(a, a + 2, a + 1, a, a + 3, a + 2);
      }
      if (kurus) {
        const h = Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1;
        tabung(x, z, r * 1.1, y0, y0 + 0.06 + 0.16 * h, [0.2, 0.105, 0.062], {
          n: Math.min(n, 7),
          r1: r * 1.04,
          tutup: false,
        });
        if (h > 0.45) {
          const q = y0 + (y1 - y0) * (0.18 + 0.4 * h);
          tabung(
            x,
            z,
            r * 1.05,
            q,
            q + 0.12 + 0.3 * h,
            c.map((v, i) => v * [0.72, 0.62, 0.52][i]),
            { n: Math.min(n, 7), r1: r * 1.03, tutup: false },
          );
        }
      }
      /* karat di kaki dan bekas cat terkelupas */ if (tutup)
        plat(
          Array.from({ length: n }, (_, i) => {
            const q = f(i, r1, 0);
            return [q[0], q[2]];
          }),
          y1,
          w,
          { b },
        );
    };
    const balok = (a, e, t, w, { b = 'tembok', h = t } = {}) => {
      const d = sat(kur(e, a)),
        s = sat(sil(d, Math.abs(d[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
        u = sil(s, d),
        k = (p, i, j) => [0, 1, 2].map(n => p[n] + (s[n] * i * t) / 2 + (u[n] * j * h) / 2),
        c = C(w);
      for (const [i, j, x, y, n] of [
        [-1, 1, 1, 1, u],
        [-1, -1, 1, -1, u.map(v => -v)],
        [1, -1, 1, 1, s],
        [-1, -1, -1, 1, s.map(v => -v)],
      ])
        bidang(b, [k(a, i, j), k(a, x, y), k(e, x, y), k(e, i, j)], n, c);
    };
    // pagar panel beton menyusuri garis
    const pagar = (p, h, w, tiang, { jarak = 3.6, t = 0.1 } = {}) => {
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[i],
          e = p[i + 1],
          L = Math.hypot(e[0] - a[0], e[1] - a[1]),
          n = Math.max(1, Math.round(L / jarak)),
          r = Math.atan2(e[1] - a[1], e[0] - a[0]);
        for (let k = 0; k < n; k++) {
          const f = q => [a[0] + (e[0] - a[0]) * q, a[1] + (e[1] - a[1]) * q],
            c = f((k + 0.5) / n),
            d = f(k / n);
          kotak(...c, L / n, t, -0.3, h, r, C(w, R(0.92, 1.06)));
          if (tiang) kotak(...d, 0.2, 0.2, -0.3, h + 0.14, r, tiang);
        }
      }
    };
    const jadi = async () => {
      const G = new T.Group();
      G.name = nama;
      for (const b in B) {
        await K.jeda();
        const q = B[b],
          g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2));
        g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3));
        g.setIndex(q.i);
        g.computeBoundingSphere();
        const m = new T.Mesh(g, BAHAN[b][1]);
        m.name = BAHAN[b][0];
        m.castShadow = b !== 'hias' && b !== 'jala' && !b.startsWith('kaca');
        m.receiveShadow = true;
        G.add(m);
      }
      return G;
    };
    return {
      sulih,
      bidang,
      plat,
      dinding,
      gedung,
      bibir,
      geser,
      muka,
      mukaKe,
      deret,
      kulit,
      jendela,
      sudut,
      kotak,
      limas,
      tabung,
      balok,
      pagar,
      jadi,
    };
  };
  // permukaan air: warna, tinggi y; pemain tidak bisa berjalan di atasnya (lihat padat di jelajah.js)
  let bAir;
  const air = (daftar, y, warna, nama = 'air') => {
    if (!bAir) {
      const t = kanvas(
        256,
        256,
        (g, w, h) => {
          const im = g.createImageData(w, h),
            n = w + 1,
            F = new Float64Array(n * (h + 1));
          /* tinggi riak di tiap titik, sekali saja */ for (const [a, b, c, k] of [
            [3, 2, 0, 1],
            [-5, 4, 1.3, 0.7],
            [7, -9, 2.1, 0.4],
            [12, 6, 0.4, 0.25],
          ]) {
            const o = 32 * w,
              S = new Float64Array(64 * w);
            for (let q = -o; q < o; q++) S[q + o] = 1.4 * Math.sin((q / w) * 2 * PI);
            for (let y = 0, i = 0; y <= h; y++)
              for (let x = 0; x < n; x++)
                F[i++] += Math.sin(((x * a + y * b) / w) * 2 * PI + c + S[x * b - y * a + o]) * k;
          }
          for (let y = 0, i = 0; y < h; y++)
            for (let x = 0; x < w; x++, i += 4) {
              const q = F[y * n + x];
              im.data[i] = 128 + (F[y * n + x + 1] - q) * 170;
              im.data[i + 1] = 128 + (F[(y + 1) * n + x] - q) * 170;
              im.data[i + 2] = 255;
              im.data[i + 3] = 255;
            }
          g.putImageData(im, 0, 0);
        },
        false,
      );
      bAir = std({ roughness: 0.07, metalness: 0.1, normalMap: t, normalScale: new T.Vector2(0.13, 0.13) });
    }
    const p = [],
      n = [],
      u = [],
      c = [],
      ix = [],
      w = C(warna);
    for (const q of daftar) {
      const o = p.length / 3;
      for (const v of q) {
        p.push(v[0], y, v[1]);
        n.push(0, 1, 0);
        u.push(v[0] / 6, v[1] / 6);
        c.push(...w);
      }
      for (const [i, j, k] of T.ShapeUtils.triangulateShape(
        q.map(v => new T.Vector2(...v)),
        [],
      )) {
        const A = q[i],
          E = q[j],
          D = q[k];
        (E[0] - A[0]) * (D[1] - A[1]) - (E[1] - A[1]) * (D[0] - A[0]) < 0
          ? ix.push(o + i, o + j, o + k)
          : ix.push(o + i, o + k, o + j);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    const m = new T.Mesh(g, bAir);
    m.name = nama;
    m.receiveShadow = true;
    return m;
  };
  // tulisan di bidang w x h meter; arah = sudut Y (0 menghadap +z). lengkung: jari-jari kalau ditempel di dinding bundar
  const tulisan = (
    teks,
    { w, h, x, y, z, arah = 0, warna = '#d6d8d8', latar = null, tebal = 700, jari = 0, timbul = 0, kasar = 0.55 },
  ) => {
    const px = Math.min(1024, Math.round((w / h) * 128)),
      t = kanvas(px, 128, (g, W, H) => {
        g.clearRect(0, 0, W, H);
        if (latar) {
          g.fillStyle = latar;
          g.fillRect(0, 0, W, H);
        }
        g.fillStyle = warna;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `${tebal} 104px "Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif`;
        g.fillText(teks, W / 2, H * 0.54, W - 8);
      });
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    const n = jari ? 20 : 1,
      g = new T.PlaneGeometry(w, h, n, 1);
    if (jari) {
      const P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const a = P.getX(i) / jari;
        P.setXYZ(i, Math.sin(a) * jari, P.getY(i), Math.cos(a) * jari - jari);
      }
      g.computeVertexNormals();
    }
    // timbul: huruf berdiri setebal sekian meter, dari lembar yang ditumpuk rapat ke belakang; lembar belakang jadi sisi huruf yang lebih gelap
    if (timbul && !ringkas) {
      const L = Math.max(3, Math.ceil(timbul / 0.014)),
        P = g.attributes.position,
        U = g.attributes.uv,
        N = g.attributes.normal,
        I = g.index,
        p = [],
        n = [],
        u = [],
        c = [],
        ix = [];
      for (let k = 0; k < L; k++) {
        const o = p.length / 3,
          d = k ? 0.5 : 1;
        for (let i = 0; i < P.count; i++) {
          p.push(P.getX(i), P.getY(i), P.getZ(i) - (k * timbul) / (L - 1));
          n.push(N.getX(i), N.getY(i), N.getZ(i));
          u.push(U.getX(i), U.getY(i));
          c.push(d, d, d);
        }
        for (let i = 0; i < I.count; i++) ix.push(o + I.getX(i));
      }
      for (const [k, a, q] of [
        ['position', p, 3],
        ['normal', n, 3],
        ['uv', u, 2],
        ['color', c, 3],
      ])
        g.setAttribute(k, new T.Float32BufferAttribute(a, q));
      g.setIndex(ix);
    }
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        map: t,
        alphaTest: latar ? 0 : 0.45,
        roughness: kasar,
        vertexColors: timbul > 0 && !ringkas,
      }),
    );
    m.position.set(x, y, z);
    m.rotation.y = arah;
    m.name = 'tulisan';
    return m;
  };
  // titik-titik tanam di dalam poligon: jarak rata-rata s, hindar(x, z) = true kalau tidak boleh
  const dalam = (p, x, z) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
        c = !c;
    return c;
  };
  function* baris(p, s, hindar = () => false, acak = 0.42) {
    const o = [],
      x0 = Math.min(...p.map(q => q[0])),
      x1 = Math.max(...p.map(q => q[0])),
      z0 = Math.min(...p.map(q => q[1])),
      z1 = Math.max(...p.map(q => q[1]));
    let b = 0;
    for (let z = z0 + s / 2; z < z1; z += s * 0.87, b ^= 1, yield)
      for (let x = x0 + s * (b ? 0.25 : 0.75); x < x1; x += s) {
        const X = x + R(-acak, acak) * s,
          Z = z + R(-acak, acak) * s;
        if (dalam(p, X, Z) && !hindar(X, Z)) o.push([X, Z]);
      }
    return o;
  }
  // tebarAlon = sama persis, tetapi memberi jeda tiap baris; untuk hamparan yang luas
  const tebar = (...a) => {
      const G = baris(...a);
      let q;
      do q = G.next();
      while (!q.done);
      return q.value;
    },
    tebarAlon = async (...a) => {
      const G = baris(...a);
      let q;
      do {
        await K.jeda();
        q = G.next();
      } while (!q.done);
      return q.value;
    };
  // jarak titik ke garis patah
  const keGaris = (p, x, z) => {
    let m = 1e9,
      m2 = 1e18;
    for (let i = 0; i < p.length - 1; i++) {
      const A = p[i],
        E = p[i + 1],
        a = A[0],
        b = A[1],
        u = E[0] - a,
        v = E[1] - b,
        l = u ** 2 + v ** 2,
        t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / l)),
        X = x - a - u * t,
        Z = z - b - v * t;
      if (X * X + Z * Z > m2) continue;
      /* jelas lebih jauh: akarnya tidak usah dihitung */ m = Math.min(m, Math.hypot(X, Z));
      m2 = m * m * (1 + 1e-9);
    }
    return m;
  };
  const benih = b => {
    const s = seed;
    if (b !== undefined) seed = b;
    return s;
  };
  const K = {
    jeda() {},
    benih,
    daerah,
    rumah,
    jadiRumah,
    C,
    R,
    rnd,
    BAHAN,
    hp,
    ringkas,
    luarSaja, // game: bagian dalam gedung yang tidak bisa dimasuki mobil tidak dibuat
    air,
    tulisan,
    dalam,
    tebar,
    tebarAlon,
    keGaris,
  };
  return K; // jeda() diisi tempat/daerah.js: beri napas kalau jatah waktu potongannya habis
}
