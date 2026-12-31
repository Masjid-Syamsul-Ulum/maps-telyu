// Perakit bentuk tanaman: rig (penampung), kartu daun, pipa batang, jalur lengkung, teduh, lalu geo menjadi BufferGeometry.
export function perakit(bekal) {
  const { V, cos, sin, REG, AW, AH, hemat, jepit, UP, PI, R, T } = bekal;
  // ---------- perakit bentuk: p titik, n normal, u uv, c warna, a (daun?, goyang), i indeks, s gumpal daun untuk hitungan teduh
  // lob: gumpal yang sedang dirakit (lihat atribut lob di tampilan/daun-foto.js)
  const rig = () => ({ p: [], n: [], u: [], c: [], a: [], i: [], s: [], l: [], lob: null });
  const arah = (yaw, el) => V(cos(yaw) * cos(el), sin(el), sin(yaw) * cos(el));
  // kartu daun: b pangkal, e vektor panjang, l setengah lebar (ke sisi bawah gambar), sisi = letak pangkal di gambar
  const kartu = (
    o,
    b,
    e,
    l,
    reg,
    nf,
    k,
    { sisi = 'L', lentur = 0, goyang = 0.012, u0 = 0, u1 = 1, isi = 0.45, kb = 1, helaiDaun = 1, ruas = 0 } = {},
  ) => {
    const [x, y, w, h] = REG[reg],
      m = ruas || (lentur ? 2 : 1),
      q0 = o.p.length / 3,
      P = b.clone(),
      L = e.length(),
      d = e.clone().divideScalar(L);
    for (let j = 0; j <= m; j++) {
      const s = j / m;
      for (const t of [-1, 1]) {
        const X = P.x + l.x * t,
          Y = P.y + l.y * t,
          Z = P.z + l.z * t,
          n = nf(X, Y, Z),
          W = (t + 1) / 2,
          q = s ? 1 : kb;
        let U = s,
          S = W;
        if (sisi === 'B') {
          U = u0 + (u1 - u0) * W;
          S = 1 - s;
        } else if (sisi === 'T') {
          U = W;
          S = s;
        }
        o.p.push(X, Y, Z);
        o.n.push(n.x, n.y, n.z);
        o.u.push((x + 3 + U * (w - 6)) / AW, (y + 3 + S * (h - 6)) / AH);
        o.c.push(k[0] * q, k[1] * q, k[2] * q);
        o.a.push(
          helaiDaun && !hemat && (reg === 'lebar' || reg === 'halus' || reg.startsWith('ket'))
            ? 1 + (sisi === 'L' ? L : 2 * l.length())
            : helaiDaun,
          goyang * (0.4 + 0.6 * s),
        );
        if (o.lob) o.l.push(...o.lob, 0);
      }
      if (j === 0) o.s.push([b.x + e.x * 0.5, b.y + e.y * 0.5, b.z + e.z * 0.5, L * 2 * l.length() * isi]);
      if (j < m) {
        P.addScaledVector(d, L / m);
        d.y -= lentur;
        d.normalize();
      }
    }
    for (let j = 0; j < m; j++) {
      const q = q0 + j * 2;
      o.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
    }
  };
  // kaki pohon melebar dan berakar papan, dan batangnya tidak bulat sempurna; hanya ruas yang berpangkal di tanah
  const lekuk = (y, a, r0, f) => {
    const k = Math.exp(-Math.max(0, y) / (r0 * 1.7 + 0.03));
    return (
      1 +
      k * (0.32 + 0.34 * Math.pow(Math.max(0, cos(a * 2.5 + f)), 2) + 0.22 * sin(a * 3 + f * 2)) +
      0.07 * sin(a * 2 + y * 2.3 + f) +
      0.05 * sin(a * 3 - y * 4.1)
    );
  };
  const pipa = (o, P, r0, r1, sisi, reg = 'kulit1', k = [1, 1, 1], goyang = 0, dahan = null) => {
    const kaki = !hemat && !dahan && r0 > 0.03 && P[0].y < 0.05;
    if (kaki) {
      const Q = [P[0].clone()],
        N0 = P.length,
        L0 = P[0].distanceTo(P[1]),
        A0 = P[0];
      for (const t of [0.12, 0.3, 0.6])
        Q.push(P[0].clone().lerp(P[1], jepit((t * r0 * 9) / P[0].distanceTo(P[1]), 0, 0.3 * t + 0.5 * t * t)));
      Q.push(...P.slice(1));
      const rr = i => r0 + ((r1 - r0) * (i < 4 ? Q[i].distanceTo(A0) / L0 : i - 3)) / (N0 - 1);
      P = Q;
      P.jari = P.map((_, i) => rr(i));
      sisi += 3;
    }
    const [x, y, w, h] = REG[reg],
      b = o.p.length / 3,
      n = P.length,
      ulangan = jepit(25 * r0, 0.5, 2.4);
    let s = null,
      len = 0;
    for (let i = 0; i < n; i++) {
      const d = P[Math.min(n - 1, i + 1)]
        .clone()
        .sub(P[Math.max(0, i - 1)])
        .normalize();
      if (i) len += P[i].distanceTo(P[i - 1]);
      s = s
        ? s.addScaledVector(d, -s.dot(d)).normalize()
        : d
            .clone()
            .cross(Math.abs(d.y) > 0.9 ? V(1, 0, 0) : UP)
            .normalize();
      const t = s.clone().cross(d),
        r = P.jari ? P.jari[i] : r0 + ((r1 - r0) * i) / (n - 1),
        z = (len / ulangan) % 2,
        U = z > 1 ? 2 - z : z;
      for (let j = 0; j <= sisi; j++) {
        const a = (j / sisi) * PI * 2,
          c = cos(a),
          e = sin(a),
          nx = s.x * c + t.x * e,
          ny = s.y * c + t.y * e,
          nz = s.z * c + t.z * e,
          rk = kaki ? r * lekuk(P[i].y - P[0].y, a, r0, r0 * 91) : r;
        if (o.lob) o.l.push(...o.lob, dahan ? dahan[0] + ((dahan[1] - dahan[0]) * i) / (n - 1) : 0);
        o.p.push(P[i].x + nx * rk, P[i].y + ny * rk, P[i].z + nz * rk);
        o.n.push(nx, ny, nz);
        o.u.push((x + 4 + (w - 8) * U) / AW, (y + 6 + ((h - 12) * j) / sisi) / AH);
        o.c.push(k[0] * 0.58, k[1] * 0.64, k[2] * 0.8);
        /* foto kulitnya terlalu jingga: di kampus cokelat abu gelap */ o.a.push(0, (goyang * i) / n);
      }
    }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < sisi; j++) {
        const q = b + i * (sisi + 1) + j;
        o.i.push(q, q + sisi + 1, q + 1, q + 1, q + sisi + 1, q + sisi + 2);
      }
  };
  const jalur = (p, yaw, el, L, n, naik = 0, liuk = 0.06) => {
    const o = [p.clone()],
      q = p.clone();
    for (let i = 0; i < n; i++) {
      q.addScaledVector(arah(yaw, el), L / n);
      o.push(q.clone());
      yaw += R(-liuk, liuk);
      el += naik / n + R(-liuk, liuk) * 0.7;
    }
    return o;
  };
  const pada = (P, t) => {
      const f = Math.min(P.length - 1.0001, t * (P.length - 1)),
        i = f | 0;
      return P[i].clone().lerp(P[i + 1], f - i);
    },
    tuju = (P, t) => {
      const i = Math.min(P.length - 2, (t * (P.length - 1)) | 0);
      return P[i + 1].clone().sub(P[i]).normalize();
    };
  // teduh: berapa banyak langit yang terlihat dari tiap titik, dihitung dari kerapatan daun di sekitarnya
  const teduh = (o, sel = 0.3, pekat = 0.55, dasar = 0.3, hangat = 1) => {
    const N = 72,
      G = new Float32Array(N * N * N),
      id = (x, y, z) => {
        const i = (x / sel + N / 2) | 0,
          j = (y / sel + 2) | 0,
          k = (z / sel + N / 2) | 0;
        return i < 0 || j < 0 || k < 0 || i >= N || j >= N || k >= N ? -1 : (j * N + k) * N + i;
      };
    for (const [x, y, z, a] of o.s) {
      const i = id(x, y, z);
      if (i >= 0) G[i] += a / (sel * sel);
    }
    const D = [[0, 1, 0, 0.24]];
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3;
      D.push([cos(a) * 0.6, 0.8, sin(a) * 0.6, 0.085]);
      D.push([cos(a + 0.5) * 0.92, 0.38, sin(a + 0.5) * 0.92, 0.042]);
    }
    const DS = Float64Array.from(D.flatMap(d => [d[0] * sel, d[1] * sel, d[2] * sel, d[3]])),
      nv = o.p.length / 3;
    for (let v = 0; v < nv; v++) {
      const q = v * 3,
        X = o.p[q] + o.n[q] * sel * 0.5,
        Y = o.p[q + 1] + o.n[q + 1] * sel * 0.5,
        Z = o.p[q + 2] + o.n[q + 2] * sel * 0.5;
      let s = 0;
      for (let w = 0; w < DS.length; w += 4) {
        const dx = DS[w],
          dy = DS[w + 1],
          dz = DS[w + 2];
        let t = 0;
        for (let j = 1; j < 9; j++) {
          const a = ((X + dx * j) / sel + N / 2) | 0,
            b = ((Y + dy * j) / sel + 2) | 0,
            c = ((Z + dz * j) / sel + N / 2) | 0;
          if (a >= 0 && b >= 0 && c >= 0 && a < N && b < N && c < N) t += G[(b * N + c) * N + a];
        }
        s += DS[w + 3] * Math.exp(-pekat * t);
      }
      const k = 1.38 * (dasar + (1 - dasar) * Math.pow(s, 1.2));
      o.c[q] *= k * (0.93 + 0.12 * s * hangat);
      o.c[q + 1] *= k * (0.96 + 0.06 * s);
      o.c[q + 2] *= k * (1.06 - 0.2 * s * hangat);
    }
    return o;
  };
  const geo = o => {
    const G = new T.BufferGeometry();
    for (const [k, a, s] of [
      ['position', o.p, 3],
      ['normal', o.n, 3],
      ['uv', o.u, 2],
      ['color', o.c, 3],
      ['aux', o.a, 2],
    ])
      G.setAttribute(k, new T.Float32BufferAttribute(a, s));
    if (o.rimba) {
      const n = o.p.length / 3,
        L = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const k = o.l[i * 5 + 3],
          t = o.l[i * 5 + 4];
        L.set(
          [o.l[i * 5], o.l[i * 5 + 1], o.l[i * 5 + 2], k === 1 ? 1 : k < 0 ? k : k + jepit(t, 0, 0.999) * 0.96],
          i * 4,
        );
      }
      G.setAttribute('lob', new T.BufferAttribute(L, 4));
    }
    G.setIndex(o.i);
    if (o.dekat) G.userData.dekat = o.dekat;
    return G;
  };

  return { pipa, kartu, rig, pada, jalur, tuju, geo, teduh, arah };
}
