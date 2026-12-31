// Bentuk tanaman kampus barat, dari foto lapangan 30 Desember 2026: trembesi, peneduh tinggi, cemara, palem raja,
// palem pendek, pagar tanaman, semak rendah, dadap kuning, belukar.
//   bentukBaru(nama)      geometri baru, atau null kalau bukan bentuk dari sini
//   susurPagar(garis)     letak ruas pagar tanaman di sepanjang garis patah
// Dibuat waktu pertama diminta tanam(), dengan undian sendiri (benih tetap), jadi letak tanaman lain tidak bergeser.
// Tinggi dan lebar di bawah untuk skala 1. Dari dekat mode ringan cuma memakai sebagian kartunya (tampilan/jarak/).
export function bentukBarat(bekal) {
  const {
    hemat,
    rig,
    V,
    R,
    rnd,
    cos,
    sin,
    PI,
    UP,
    REG,
    AW,
    AH,
    pipa,
    pada,
    jalur,
    tuju,
    geo,
    teduh,
    arah,
    kartu,
    tajukN,
    gumpal,
  } = bekal;
  // kaku: batang lurus yang tidak boleh dilekuk shader (tampilan/daun-foto.js): aux.x -1 batang, daunnya ditambah 100
  const kaku = o => {
    for (let i = 0; i < o.a.length; i += 2) o.a[i] = o.a[i] < 0.5 ? -1 : o.a[i] + 100;
    return o;
  };
  const daunan = (o, q, d, besar, reg, nf, k, rebah = 0.8) => {
    const u = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(d).normalize(),
      v = d.clone().cross(u).normalize(),
      tl = R(-rebah, rebah),
      e = u.multiplyScalar(cos(tl)).addScaledVector(d, sin(tl)),
      s = besar * R(0.75, 1.2);
    kartu(
      o,
      q.clone().addScaledVector(e, -s / 2),
      e.multiplyScalar(s),
      v.multiplyScalar(s / 2),
      reg,
      nf,
      [k * R(0.94, 1.06), k, k * R(0.9, 1.05)],
      { goyang: 0.02, isi: 0.5 },
    );
  };
  // trembesi: batang pendek miring bercabang rendah seperti vas, dahan melengkung ke luar, tajuk payung tipis yang tembus cahaya. Tinggi 11
  // m, jari-jari tajuk 7 m
  const KB = [0.7, 0.77, 0.86]; // kulit abu gelap berlumut, bukan cokelat jingga
  const trembesi = () => {
    const o = rig(),
      B = [V(0, -0.1, 0), V(0.05, 0.8, 0.02), V(0.2, 1.6, 0.05), V(0.34, 2.5, 0.1)],
      D = [];
    pipa(o, B, 0.37, 0.27, hemat ? 7 : 9, 'kulit2', KB);
    pipa(o, [V(0, -0.1, 0), V(0.02, 0.28, 0), V(0.05, 0.7, 0.02)], 0.52, 0.33, hemat ? 7 : 9, 'kulit2', KB);
    for (let i = 0; i < 6; i++) {
      const P = jalur(pada(B, R(0.74, 0.99)), (i * PI) / 3 + R(-0.3, 0.3), R(1.05, 1.3), R(8.2, 9.6), 6, -0.95, 0.09);
      pipa(o, P, R(0.13, 0.19), 0.03, hemat ? 5 : 6, 'kulit2', KB);
      D.push([P, 0.62]);
      for (const [t, s] of [
        [0.36, 1],
        [0.55, -1],
        [0.74, 1],
      ]) {
        const d = tuju(P, t),
          Q = jalur(
            pada(P, t),
            Math.atan2(d.z, d.x) + s * R(0.5, 0.95),
            R(0.5, 0.85),
            (1 - t) * 7 + 1.6,
            3,
            -0.45,
            0.1,
          );
        pipa(o, Q, 0.085 * (1.1 - t * 0.6), 0.016, hemat ? 3 : 4, 'kulit2', KB);
        D.push([Q, 0.4]);
      }
    }
    const n = hemat ? 440 : 1150,
      besar = hemat ? 1.5 : 1.02;
    for (let i = 0; i < n; i++) {
      let q;
      if (i % 5 < 3) {
        const [P, t] = D[i % D.length],
          a = R(0, 6.3),
          r = Math.sqrt(rnd()) * 1.5;
        q = pada(P, R(t, 1)).add(V(cos(a) * r, R(-0.15, 0.75), sin(a) * r));
      } else {
        const a = R(0, 6.3),
          r = 7 * Math.sqrt(rnd());
        q = V(cos(a) * r + 0.3, 9.7 - 0.052 * r * r + R(-0.5, 0.45), sin(a) * r);
      }
      daunan(o, q, arah(R(0, 6.3), R(0.75, 1.5)), besar, 'halus', tajukN(0, 4, 0, 0.7, 0.3), R(0.86, 1.14), 0.55);
    }
    return teduh(o, 0.55, 0.3, 0.3);
  };
  // pohon peneduh yang rapat, gelap, dan tinggi: batang telanjang 4 sampai 5 m, tajuk bergumpal lonjong sampai pucuk
  const rimbun = ({ H = 14, kaki = 5, Rm = 4.3, rb = 0.21, n, besar, dahan = 11, reg = ['lebar'] }) => {
    const o = rig(),
      a0 = R(0, 6.3),
      B = [
        V(0, -0.1, 0),
        ...[0.2, 0.4, 0.6, 0.8, 0.93].map((t, i) =>
          V(cos(a0) * 0.12 * i + R(-0.1, 0.1), H * t, sin(a0) * 0.12 * i + R(-0.1, 0.1)),
        ),
      ],
      L = [[B[5].clone(), Rm * 0.4]];
    pipa(o, B, rb, 0.035, hemat ? 6 : 8, 'kulit2', KB);
    for (let i = 0; i < dahan; i++) {
      const t = (i + 0.5) / dahan,
        y = kaki + (H - kaki) * 0.8 * t,
        r = Rm * Math.pow(sin(PI * (0.2 + 0.7 * t)), 0.8) * R(0.55, 0.85),
        a = i * 2.4 + R(-0.35, 0.35),
        c = V(cos(a) * r, y + r * 0.35, sin(a) * r),
        q = pada(B, (y - r * 0.55) / (H * 0.93));
      pipa(
        o,
        [
          q,
          q
            .clone()
            .lerp(c, 0.55)
            .add(V(0, -0.12 * r, 0)),
          c,
        ],
        rb * (0.44 - 0.26 * t),
        0.015,
        4,
        'kulit2',
        KB,
      );
      L.push([c, Rm * R(0.36, 0.5)]);
    }
    for (let i = 0; i < n; i++) {
      const [c, r] = L[i % L.length],
        d = arah(R(0, 6.3), Math.asin(R(-0.75, 1))),
        q = c.clone().addScaledVector(d, r * R(0.55, 1.08)),
        m = d.clone().addScaledVector(V(q.x, 0, q.z).normalize(), 0.7);
      m.y += 0.4;
      m.x += R(-0.25, 0.25);
      m.z += R(-0.25, 0.25);
      m.normalize();
      daunan(o, q, d, besar, reg[i % reg.length], () => m, R(0.84, 1.14));
    }
    return teduh(o, 0.55, 0.42, 0.2);
  };
  // cemara dan glodokan tiang yang runcing: kerucut gelap, dahan merunduk rapat sampai dekat tanah. Tinggi 12 m
  const cemara = () => {
    const o = rig(),
      n = hemat ? 230 : 520;
    pipa(o, [V(0, -0.1, 0), V(0.03, 4, 0), V(0, 11.6, 0)], 0.15, 0.02, 6, 'kulit2');
    for (let i = 0; i < n; i++) {
      const t = Math.pow((i + rnd()) / n, 0.82),
        a = i * 2.4 + R(-0.3, 0.3),
        r = (1.55 * Math.pow(1 - t, 0.75) + 0.08) * R(0.45, 1),
        s = (hemat ? 1.25 : 0.9) * (1.15 - 0.5 * t) * R(0.8, 1.2),
        k = R(0.7, 1.12);
      kartu(
        o,
        V(cos(a) * r, 1 + 11 * t + 0.25, sin(a) * r),
        arah(a + R(-0.4, 0.4), R(-1.1, -0.2)).multiplyScalar(s),
        V(-sin(a), R(-0.35, 0.35), cos(a)).multiplyScalar(s * 0.5),
        i % 3 ? 'halus' : 'tiang',
        tajukN(0, 11 * t, 0, 0.35, 0.35),
        [k, k, k],
        { sisi: 'T', goyang: 0.012 },
      );
    }
    return kaku(teduh(o, 0.4, 0.5, 0.22));
  };
  // pelepah palem: dua belah bersirip yang menekuk seperti huruf V, merunduk ke ujung
  const pelepahPalem = (o, p, a, e, L, W, k, ruas = 5) => {
    const [x, y, w, h] = REG.palem,
      q = p.clone(),
      l = V(-sin(a), 0, cos(a)),
      b = o.p.length / 3;
    for (let j = 0; j <= ruas; j++) {
      const t = j / ruas,
        wd = W * (0.5 + 0.5 * sin(PI * (0.12 + 0.75 * t)));
      for (const s of [-1, 0, 1]) {
        const m = arah(a, e + 1.57)
          .addScaledVector(l, s * 0.5)
          .addScaledVector(UP, 0.4)
          .normalize();
        o.p.push(q.x + l.x * wd * s, q.y - Math.abs(s) * wd * 0.55, q.z + l.z * wd * s);
        o.n.push(m.x, m.y, m.z);
        o.u.push((x + 3 + ((s + 1) / 2) * (w - 6)) / AW, (y + h - 3 - t * (h - 6)) / AH);
        o.c.push(k, k, k);
        o.a.push(1, 0.016 * j);
      }
      q.addScaledVector(arah(a, e), L / ruas);
      e -= 0.34;
    }
    for (let j = 0; j < ruas; j++)
      for (const s of [0, 1]) {
        const c = b + j * 3 + s;
        o.i.push(c, c + 1, c + 3, c + 1, c + 4, c + 3);
      }
  };
  // palem raja: batang abu-abu licin 11 m, pelepah hijau di pangkal tajuk
  const palemRaja = () => {
    const o = rig(),
      W = [2.7, 2.6, 2.35];
    pipa(o, [V(0, -0.1, 0), V(0, 0.5, 0), V(0, 1.4, 0)], 0.34, 0.235, hemat ? 8 : 10, 'kulit2', W);
    pipa(o, [V(0, 1.4, 0), V(0, 4.5, 0), V(0, 8, 0), V(0, 11, 0)], 0.235, 0.17, hemat ? 8 : 10, 'kulit2', W);
    pipa(o, [V(0, 11, 0), V(0, 11.3, 0), V(0, 12.5, 0)], 0.2, 0.09, 7, 'kulit2', [1.35, 2.3, 0.8]);
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      pelepahPalem(
        o,
        V(0, 12.4, 0),
        i * 2.4 + R(-0.2, 0.2),
        1.25 - 1.15 * t + R(-0.1, 0.1),
        R(3, 3.6),
        0.62,
        R(0.8, 1.1),
        hemat ? 4 : 6,
      );
    }
    return kaku(o);
  };
  // palem rendah serumpun (palem kuning dan sadeng) setinggi 3 m
  const palemPendek = () => {
    const o = rig();
    for (let i = 0; i < (hemat ? 15 : 24); i++) {
      const a = i * 2.4 + R(-0.3, 0.3),
        r = R(0.05, 0.35);
      pelepahPalem(o, V(cos(a) * r, R(0.1, 1.2), sin(a) * r), a, R(0.75, 1.4), R(1.5, 2.3), 0.34, R(0.7, 1.1), 4);
    }
    return kaku(teduh(o, 0.2, 0.3, 0.35));
  };
  // pagar tanaman yang dipangkas kotak: satu ruas 1,5 m sepanjang sumbu x, tebal .75 m, tinggi .8 m. Letaknya dari susurPagar()
  const pagarTanaman = () => {
    const o = rig(),
      [x, y] = REG.perdu,
      X = [-0.78, -0.26, 0.26, 0.78],
      S = [
        [-0.33, 0.0],
        [-0.37, 0.42],
        [-0.33, 0.74],
        [0, 0.78],
        [0.33, 0.74],
        [0.37, 0.42],
        [0.33, 0],
      ];
    X.forEach((a, i) =>
      S.forEach(([z, h], j) => {
        const g = R(-0.03, 0.03),
          t = h / 0.78;
        o.p.push(a, h + (h ? g : -0.05), z + g);
        o.n.push(0, 0.25 + t * t * 0.9, z * 2.4);
        o.u.push((x + 70 + 116 * (i & 1)) / AW, (y + 70 + 116 * (j & 1)) / AH);
        const k = 0.42 + 0.55 * t;
        o.c.push(k, k, k * 0.92);
        o.a.push(1, 0);
      }),
    );
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 6; j++) {
        const q = i * 7 + j;
        o.i.push(q, q + 1, q + 7, q + 1, q + 8, q + 7);
      }
    for (let i = 0; i < (hemat ? 40 : 90); i++) {
      const j = i % 6,
        t = rnd(),
        z = S[j][0] + (S[j + 1][0] - S[j][0]) * t,
        h = S[j][1] + (S[j + 1][1] - S[j][1]) * t,
        m = V(R(-0.3, 0.3), 0.2 + h * 1.1, z * 2.4 + R(-0.3, 0.3)).normalize(),
        k = (0.42 + (0.62 * h) / 0.78) * R(0.8, 1.15);
      daunan(
        o,
        V(R(-0.76, 0.76), h, z),
        V(0, h > 0.7 ? 1 : 0.15, Math.sign(z)).normalize(),
        hemat ? 0.22 : 0.2,
        'perdu',
        () => m,
        k,
        0.5,
      );
    }
    return o;
  };
  // penutup tanah: rumpun rendah 1,3 m, setinggi .5 m
  const semakRendah = () => {
    const o = rig();
    for (let i = 0; i < (hemat ? 32 : 60); i++) {
      const a = i * 2.4,
        r = 0.68 * Math.sqrt(rnd()),
        h = R(0.28, 0.52),
        b = R(0, 6.3),
        k = R(0.62, 1.1);
      kartu(
        o,
        V(cos(a) * r, -0.04, sin(a) * r),
        V(R(-0.15, 0.15), h, R(-0.15, 0.15)),
        V(cos(b) * h * 0.75, 0, sin(b) * h * 0.75),
        ['heli', 'gulma', 'perdu'][i % 3],
        tajukN(0, -0.4, 0, 0.9, 0.3),
        i % 3 ? [k, k, k] : [k * 0.55, k * 0.55, k * 0.6],
        { sisi: 'B', goyang: 0.02, kb: 0.45 },
      );
    }
    return o;
  };
  // dadap kuning: tajuk bulat rendah, daunnya kuning pucat. Tinggi 5,5 m
  const dadapKuning = () => {
    const g = gumpal({
        H: 5.6,
        Rm: 3.1,
        kaki: 1.1,
        reg: 'lebar',
        n: hemat ? 400 : 850,
        besar: hemat ? 0.95 : 0.66,
        lobus: 15,
        pipih: 0.85,
        rb: 0.13,
        kulit: 'kulit2',
        sel: 0.4,
        dasar: 0.3,
        sebar: 0.56,
        rl: [0.3, 0.5],
        cabang: 9,
      }),
      c = g.attributes.color,
      a = g.attributes.aux;
    for (let i = 0; i < c.count; i++)
      if (a.getX(i) > 0.5) c.setXYZ(i, c.getX(i) * 4.2, c.getY(i) * 1.95, c.getZ(i) * 1.6);
    return g;
  };
  // belukar: semak dan anakan pohon setinggi 3 m yang daunnya sampai ke tanah, pengisi sela batang di kebun rapat
  const belukar = () => {
    const o = rig(),
      L = [];
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = i ? R(0.5, 1.05) : 0.1;
      L.push([V(cos(a) * r, i ? R(0.55, 2) : 2.35, sin(a) * r), R(0.6, 0.85)]);
    }
    for (let i = 0; i < (hemat ? 78 : 230); i++) {
      const [c, r] = L[i % 7],
        d = arah(R(0, 6.3), Math.asin(R(-0.6, 1))),
        q = c.clone().addScaledVector(d, r * R(0.6, 1.1));
      q.y = Math.max(0.22, q.y);
      daunan(o, q, d, hemat ? 1.05 : 0.66, i % 3 ? 'lebar' : 'mangga', tajukN(0, 0.6, 0, 0.5, 0.3), R(0.7, 1.12));
    }
    return teduh(o, 0.3, 0.5, 0.22);
  };
  const BARU = {
    trembesi: [811, trembesi],
    peneduhtinggi: [812, () => rimbun({ n: hemat ? 460 : 1150, besar: hemat ? 1.36 : 0.98 })],
    cemara: [813, cemara],
    palemraja: [814, palemRaja],
    palempendek: [815, palemPendek],
    pagartanaman: [816, pagarTanaman],
    semakrendah: [817, semakRendah],
    dadapkuning: [818, dadapKuning],
    belukar: [819, belukar],
  };

  const jadi = {};
  const bentukBaru = nama => {
    if (!BARU[nama]) return null;
    if (!jadi[nama]) {
      const s0 = bekal.seed;
      bekal.seed = BARU[nama][0];
      const o = BARU[nama][1]();
      jadi[nama] = o.p ? geo(o) : o;
      bekal.seed = s0;
    }
    return jadi[nama].clone();
  };
  return { bentukBaru };
}

// letak ruas pagartanaman menyusuri garis patah (denah, [x, z]). tinggi dan tebal dalam meter; hindar(x, z) = ruas yang dilewati
export const susurPagar = (
  garis,
  { tinggi = 0.8, tebal = 0.75, warna = [0.27, 0.35, 0.21], y = 0, hindar = () => false } = {},
) => {
  const L = [];
  for (let i = 1; i < garis.length; i++) {
    const [a, b] = garis[i - 1],
      [c, d] = garis[i],
      l = Math.hypot(c - a, d - b),
      n = Math.max(1, Math.round(l / 1.45));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n,
        x = a + (c - a) * t,
        z = b + (d - b) * t;
      if (!hindar(x, z))
        L.push([x, z, [l / n / 1.45, tinggi / 0.8, tebal / 0.75], -Math.atan2(d - b, c - a), warna, y]);
    }
  }
  return L;
};
