// Kamera yang berpindah tempat seperti pengambilan film: mundur keluar lewat pintu, naik, melintas di atas kampus, lalu turun
// dan masuk lewat pintu tujuan. Di dalam ruangan dan di bawah atap ia mengikuti jalur pijak, jadi tidak menembus dinding.
//   const L = lintasan({ T, kamera, J, info, tajuk });   tajuk() = pohon yang termuat: [x, puncak, z, jari-jari]
//   const R = L.rute({ tujuan, maks });      null kalau tidak ada jalan keluar yang wajar; pakai pindah biasa saja
//   R.pasang(t);                             kamera di detik t, 0..R.lama. R.turun = detik mulai turun ke tujuan
// rute juga menerima dari: { letak, arah } (kamera di udara, untuk adegan pembuka). Ubin jalur di sekitar kedua ujungnya
// harus sudah ada (J.sekitar). info.lewat: daerah yang pintunya sudah ditentukan, isinya dijelaskan di maps/<nama>/jelajah.js
const MATA = 1.62,
  SEL = 0.2,
  JAUH = 75, // meter; jalan keluar yang lebih jauh dari ini tidak enak ditonton
  RAD = Math.PI / 180,
  jepit = (v, a, b) => Math.min(b, Math.max(a, v)),
  halus = t => t * t * (3 - 2 * t);

export function lintasan({ T, kamera, J, info, tajuk = () => [] }) {
  const { lantai, tanah } = J,
    PETAK = 8;
  // atap gedung dari data jalur, ditambah tajuk pohon (data jalur hanya tahu batangnya)
  let pohon = new Map();
  const catatPohon = () => {
    pohon = new Map();
    for (const q of tajuk())
      for (let j = Math.floor((q[2] - q[3]) / PETAK); j <= Math.floor((q[2] + q[3]) / PETAK); j++)
        for (let i = Math.floor((q[0] - q[3]) / PETAK); i <= Math.floor((q[0] + q[3]) / PETAK); i++) {
          const k = i + '_' + j;
          pohon.has(k) ? pohon.get(k).push(q) : pohon.set(k, [q]);
        }
  };
  const atap = (x, z) => {
    let h = J.atap(x, z);
    for (const q of pohon.get(Math.floor(x / PETAK) + '_' + Math.floor(z / PETAK)) || [])
      if (q[1] > h && Math.hypot(q[0] - x, q[2] - z) < q[3]) h = q[1];
    return h;
  };

  // langit terbuka: tidak ada atap atau tajuk pohon dalam 2 meter di sekitarnya
  const terbuka = (x, z, y) => {
    for (let b = -2; b <= 2; b++)
      for (let a = -2; a <= 2; a++) if (atap(x + a, z + b) - tanah(x, z) > y + 1.3) return false;
    return y > -0.3;
  };

  // ---------- jalan kaki terpendek yang tidak menempel dinding (Dijkstra). selesai(x, z, y) = sudah sampai
  function jalan([x0, y0, z0], selesai, ke = null) {
    const jarak = new Map(),
      asal = new Map(),
      timbunan = [], // heap: [biaya + sisa, i, j, y, biaya]
      kunci = (i, j) => (i + 1000) * 4000 + j + 1000;
    const masuk = q => {
      let k = timbunan.push(q) - 1;
      while (k && timbunan[(k - 1) >> 1][0] > q[0]) {
        timbunan[k] = timbunan[(k - 1) >> 1];
        k = (k - 1) >> 1;
      }
      timbunan[k] = q;
    };
    const ambil = () => {
      const a = timbunan[0],
        q = timbunan.pop(),
        n = timbunan.length;
      if (!n) return a;
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= n) break;
        if (c + 1 < n && timbunan[c + 1][0] < timbunan[c][0]) c++;
        if (timbunan[c][0] >= q[0]) break;
        timbunan[k] = timbunan[c];
        k = c;
      }
      timbunan[k] = q;
      return a;
    };
    // tujuannya diketahui: petak yang mengarah ke sana didahulukan, supaya tidak menyisir seluruh ruangan
    const sisa = (x, z) => (ke ? Math.hypot(ke[0] - x, ke[1] - z) / SEL : 0);
    const sempit = (x, z, y) => {
      let n = 0;
      for (const r of [0.4, 0.8])
        for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (lantai(x + a, z + b, y) === null) n++; // prettier-ignore
      return n;
    };
    jarak.set(kunci(0, 0), 0);
    masuk([0, 0, 0, y0, 0]);
    while (timbunan.length) {
      const [, i, j, y, d] = ambil(),
        k = kunci(i, j);
      if (d > jarak.get(k)) continue;
      if (selesai(x0 + i * SEL, z0 + j * SEL, y)) {
        const P = [];
        for (let q = [i, j, y]; q; q = asal.get(kunci(q[0], q[1]))) P.push([x0 + q[0] * SEL, q[2], z0 + q[1] * SEL]);
        return P.reverse();
      }
      for (const [a, b, l] of [
        [1, 0, 1],
        [-1, 0, 1],
        [0, 1, 1],
        [0, -1, 1],
        [1, 1, 1.42],
        [1, -1, 1.42],
        [-1, 1, 1.42],
        [-1, -1, 1.42],
      ]) {
        // prettier-ignore
        const I = i + a,
          K = j + b;
        if (Math.hypot(I, K) * SEL > JAUH) continue;
        const h = lantai(x0 + I * SEL, z0 + K * SEL, y);
        if (h === null) continue;
        const e = d + l * (1 + 0.5 * sempit(x0 + I * SEL, z0 + K * SEL, h)),
          m = kunci(I, K);
        if (e >= (jarak.get(m) ?? Infinity)) continue;
        jarak.set(m, e);
        asal.set(m, [i, j, y]);
        masuk([e + sisa(x0 + I * SEL, z0 + K * SEL), I, K, h, e]);
      }
    }
    return null;
  }

  // berjalan lurus dari a ke b tanpa menyentuh apa pun, dengan ruang di kiri kanannya
  function lurus(a, b, sisi) {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      l = Math.hypot(dx, dz),
      n = Math.ceil(l / 0.1);
    let y = a[1];
    for (let i = 1; i <= n; i++) {
      const x = a[0] + (dx * i) / n,
        z = a[2] + (dz * i) / n,
        h = lantai(x, z, y);
      if (h === null) return false;
      for (const s of [sisi, -sisi]) if (sisi && lantai(x - (dz / l) * s, z + (dx / l) * s, h) === null) return false;
      y = h;
    }
    return Math.abs(y - b[1]) < 0.3;
  }
  const ringkas = P => {
    const o = [P[0]];
    for (let i = 0; i < P.length - 1;) {
      let j = i + 1;
      for (let k = P.length - 1; k > i + 1; k -= Math.max(1, Math.floor((k - i) / 12)))
        if (lurus(P[i], P[k], 0.35)) {
          j = k;
          break;
        }
      o.push(P[j]);
      i = j;
    }
    return o;
  };

  // dari tempat berdiri sampai langit terbuka. Di daerah info.lewat: lewat pintu yang ditentukan dulu
  function keluar(p) {
    const D = (info.lewat || []).find(({ dalam }) => dalam(p[0], p[2]));
    let P = [p];
    for (const [x, z] of D?.titik || []) {
      const a = P.at(-1),
        y = lantai(x, z, a[1]) ?? lantai(x, z, 0);
      if (y !== null && lurus(a, [x, y, z], 0.35)) {
        P.push([x, y, z]);
        continue;
      }
      const q = jalan(a, (X, Z) => Math.hypot(X - x, Z - z) < 0.3, [x, z]);
      if (!q) return null;
      P.push(...ringkas(q).slice(1));
    }
    if (!terbuka(...[P.at(-1)[0], P.at(-1)[2], P.at(-1)[1]])) {
      let q = jalan(P.at(-1), terbuka);
      if (!q) {
        pohon.clear(); // semuanya rindang: lebih baik lewat sela daun daripada tidak bisa keluar
        q = jalan(P.at(-1), terbuka);
      }
      if (!q) return null;
      P.push(...ringkas(q).slice(1));
    }
    return P;
  }

  // garis patah jadi titik rapat dengan sudut membulat. jari = jari-jari belokan di tiap titik
  function bulat(P, jari) {
    const o = [P[0].clone()],
      isi = q => {
        const a = o.at(-1).clone(),
          n = Math.ceil(a.distanceTo(q) / 0.25);
        for (let i = 1; i <= n; i++) o.push(a.clone().lerp(q, i / n));
      };
    for (let i = 1; i < P.length - 1; i++) {
      const [a, b, c] = [P[i - 1], P[i], P[i + 1]],
        r = Math.min(jari[i], a.distanceTo(b) * 0.48, b.distanceTo(c) * 0.48);
      if (r < 0.02) {
        isi(b);
        continue;
      }
      const u = b.clone().lerp(a, r / a.distanceTo(b)),
        v = b.clone().lerp(c, r / b.distanceTo(c));
      isi(u);
      const n = Math.max(4, Math.ceil(r / 0.2));
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        o.push(u.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(v, t * t)); // prettier-ignore
      }
    }
    isi(P.at(-1));
    return o;
  }

  const V = (x, y, z) => new T.Vector3(x, y, z),
    diTanah = P => P.map(([x, y, z]) => V(x, y + MATA + tanah(x, z), z));
  // garis lurus di udara yang tidak kena atap atau pohon
  const bebas = (a, b, ruang) => {
    const n = Math.ceil(a.distanceTo(b) / 0.6),
      q = V(0, 0, 0);
    for (let i = 1; i <= n; i++) {
      q.lerpVectors(a, b, i / n);
      const r = Math.min(ruang, (q.distanceTo(a) * ruang) / 12);
      for (const [x, z] of [
        [0, 0],
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
      ])
        // prettier-ignore
        if (atap(q.x + x, q.z + z) + r > q.y) return false;
    }
    return true;
  };
  // titik di udara tempat kamera mulai melintas: selandai mungkin ke arah tujuannya, paling buruk tegak lurus
  const naik = (a, ke, tinggi) => {
    const l = Math.hypot(ke.x - a.x, ke.z - a.z) || 1;
    for (const d of [1.7, 1.2, 0.8, 0.5]) {
      const m = Math.min(d * (tinggi - a.y), l * 0.42),
        b = V(a.x + ((ke.x - a.x) / l) * m, tinggi, a.z + ((ke.z - a.z) / l) * m);
      if (bebas(a, b, 4)) return b;
    }
    return V(a.x, tinggi, a.z);
  };

  function rute({ tujuan, dari = null, maks = 0 }) {
    catatPohon();
    const S = J.keadaan,
      drone = S.mode === 'drone' && !dari;
    // kedua ujung di tanah (kosong = ujungnya di udara)
    let A = null,
      B = null,
      awal,
      akhir;
    if (dari || drone) awal = (dari?.letak || kamera.position).clone();
    else {
      A = keluar([S.x, S.y, S.z]);
      if (!A) return null;
      A = diTanah(A);
      awal = A.at(-1);
    }
    if (drone) akhir = V(...tujuan.drone);
    else {
      B = keluar(J.pijakan(tujuan.jalan[0], tujuan.jalan[1], tujuan.tinggi ?? 1));
      if (!B) return null;
      B = diTanah(B).reverse();
      akhir = B[0];
    }
    const datar = Math.hypot(akhir.x - awal.x, akhir.z - awal.z);

    // ---------- bagian udara
    let udara = [];
    // pembuka: meluncur lurus dari atas. Kalau terhalang pohon, turunnya lebih curam lewat atasnya
    const rendah = dari && awal.y - tanah(awal.x, awal.z) < 3, // berdiri di jalan: tinggal maju
      dekat = dari && (rendah || bebas(akhir, awal, 2));
    if (dari && !dekat)
      for (const d of [10, 14, 18, 24])
        for (const h of [8, 11, 14, 18, 22]) {
          const m = V(
            akhir.x + ((awal.x - akhir.x) / datar) * d,
            akhir.y + h,
            akhir.z + ((awal.z - akhir.z) / datar) * d,
          );
          if (!udara.length && bebas(akhir, m, 2) && bebas(m, awal, 3)) udara = [m];
        }
    if (!dekat && !udara.length && !(datar < 30 && bebas(awal, akhir, 2))) {
      let h = Math.max(awal.y, akhir.y) + 8 + Math.min(75, datar * 0.13);
      for (let i = 0, n = Math.ceil(datar / 3); i <= n; i++)
        for (const s of [-6, 0, 6]) {
          const x = awal.x + ((akhir.x - awal.x) * i) / n - ((akhir.z - awal.z) / (datar || 1)) * s,
            z = awal.z + ((akhir.z - awal.z) * i) / n + ((akhir.x - awal.x) / (datar || 1)) * s;
          h = Math.max(h, atap(x, z) + 10);
        }
      udara = [naik(awal, akhir, h), naik(akhir, awal, h)];
    }
    const titik = [...(A || [awal]), ...udara, ...(B || [akhir])],
      jari = titik.map((_, i) => {
        const nA = A?.length || 1;
        if (i >= nA && i < nA + udara.length) return udara.length > 1 ? 26 : 9;
        if (rendah && i === 1) return 12;
        return i === nA - 1 || i === titik.length - (B?.length || 1) ? 2.5 : 1.1;
      }),
      P = bulat(titik, jari),
      n = P.length;

    // ---------- kecepatan: pelan di ujung dan di belokan, cepat di udara
    const jalur = new Float32Array(n),
      laju = new Float32Array(n),
      u = V(0, 0, 0),
      v = V(0, 0, 0);
    for (let i = 1; i < n; i++) jalur[i] = jalur[i - 1] + P[i].distanceTo(P[i - 1]);
    const total = jalur[n - 1],
      cepatUdara = jepit(datar / 3, 22, 190);
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 4),
        b = Math.min(n - 1, i + 4),
        y = P[i].y - tanah(P[i].x, P[i].z);
      u.subVectors(P[i], P[a]).normalize();
      v.subVectors(P[b], P[i]).normalize();
      const belok = i && i < n - 1 ? u.angleTo(v) / Math.max(0.3, (jalur[b] - jalur[a]) / 2) : 0,
        bebasnya = 7 + (cepatUdara - 7) * halus(jepit((y - 3) / 22, 0, 1));
      laju[i] = Math.min(bebasnya, Math.sqrt((y > 6 ? 60 : 9) / Math.max(belok, 1e-4)));
    }
    laju[0] = laju[n - 1] = 0.25;
    const percepat = i => 5 + 1.1 * Math.max(0, P[i].y - tanah(P[i].x, P[i].z) - 2);
    for (let i = 1; i < n; i++)
      laju[i] = Math.min(laju[i], Math.sqrt(laju[i - 1] ** 2 + 2 * percepat(i) * (jalur[i] - jalur[i - 1])));
    for (let i = n - 2; i >= 0; i--)
      laju[i] = Math.min(laju[i], Math.sqrt(laju[i + 1] ** 2 + 2 * percepat(i) * 0.75 * (jalur[i + 1] - jalur[i])));
    const waktu = new Float32Array(n);
    for (let i = 1; i < n; i++) waktu[i] = waktu[i - 1] + (2 * (jalur[i] - jalur[i - 1])) / (laju[i] + laju[i - 1]);
    const kali = Math.min(1, (maks || 8.5 + datar / 300) / waktu[n - 1]);
    for (let i = 0; i < n; i++) waktu[i] *= kali;
    const lama = waktu[n - 1];

    // ---------- letak dan arah pandang tiap 1/60 detik, lalu dihaluskan
    const N = Math.ceil(lama * 60) + 1,
      X = [0, 1, 2, 3, 4].map(() => new Float32Array(N)), // x y z arah tunduk
      nA = A ? jalur[indeksDekat(P, A.at(-1))] : 0,
      nB = B ? jalur[indeksDekat(P, B[0])] : total;
    const e = new T.Euler().setFromQuaternion(dari?.arah || kamera.quaternion, 'YXZ'),
      arah0 = -e.y - Math.PI / 2, // arah 0 = +x, berputar ke +z
      arah1 = (drone ? tujuan.arahDrone : tujuan.arah) * RAD,
      tunduk1 = drone ? tujuan.tunduk * RAD : 0;
    // keluar ruangan: mundur sambil tetap memandang yang ditinggalkan, kecuali memang sudah menghadap pintunya
    let mundur = true;
    if (A) {
      const k = P[Math.min(n - 1, 12)];
      mundur = Math.cos(Math.atan2(k.z - P[0].z, k.x - P[0].x) - arah0) < 0.5;
    }
    let turun = lama,
      i = 0,
      arah = arah0;
    const putar = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)); // b yang paling dekat dari a
    for (let f = 0; f < N; f++) {
      const t = Math.min(lama, f / 60);
      while (i < n - 2 && waktu[i + 1] < t) i++;
      const s = jepit((t - waktu[i]) / Math.max(1e-5, waktu[i + 1] - waktu[i]), 0, 1),
        di = jalur[i] + (jalur[i + 1] - jalur[i]) * s;
      for (let k = 0; k < 3; k++) X[k][f] = P[i].getComponent(k) * (1 - s) + P[i + 1].getComponent(k) * s;
      const a = Math.max(0, i - 3),
        b = Math.min(n - 1, i + 4),
        dx = P[b].x - P[a].x,
        dz = P[b].z - P[a].z,
        tegak = (P[b].y - P[a].y) / Math.max(1e-3, P[b].distanceTo(P[a])),
        y = X[1][f] - tanah(X[0][f], X[2][f]),
        luar = di > nA && di < nB,
        separuh = (di - nA) / Math.max(1, nB - nA);
      let tunduk = 0,
        mau = Math.atan2(dz, dx);
      if (di <= nA && A) mau = mundur ? (di < 1.5 ? arah0 : mau + Math.PI) : mau;
      else if (luar) {
        // masih naik dan belum jauh: pandangan tetap ke tempat yang ditinggalkan
        if (A && mundur && separuh < 0.16) mau = arah;
        else if (Math.hypot(dx, dz) < 0.3 * P[b].distanceTo(P[a])) mau = separuh > 0.5 && B ? arahAwal(B) : arah;
        tunduk = -jepit(y / 75, 0, 0.42) + (tegak < 0 ? Math.max(-0.42, tegak * 0.35) : 0);
        // pembuka dari jalan: maju agak serong, tapi tetap memandang pintu yang dituju
        if (rendah && B?.[1]) mau = Math.atan2(B[1].z - X[2][f], B[1].x - X[0][f]);
        if (dari) tunduk = Math.max(-0.36, Math.asin(jepit(tegak, -1, 1)) * 0.7); // masjidnya tetap di layar
      }
      if (luar && separuh > 0.5 && turun === lama && tegak < -0.15) turun = t;
      arah = putar(arah, mau);
      // mendekati tujuan: memutar ke arah yang sudah ditentukan
      const akhirnya = halus(jepit(1 - (lama - t) / (B ? 1.3 : 1.8), 0, 1));
      X[3][f] = arah;
      X[4][f] = tunduk * (1 - akhirnya) + tunduk1 * akhirnya;
    }
    // putarannya dibatasi, dari depan lalu dari belakang, supaya sudah menghadap arah tujuannya waktu berhenti
    const cepatPutar = (115 * RAD) / 60;
    for (let f = 0, q = arah0; f < N; f++) q = X[3][f] = q + jepit(X[3][f] - q, -cepatPutar, cepatPutar);
    for (let f = N - 1, q = putar(X[3][N - 1], arah1); f >= 0; f--)
      q = X[3][f] = q + jepit(X[3][f] - q, -cepatPutar, cepatPutar);
    X[3] = haluskan(X[3], () => 24, arah0);
    X[4] = haluskan(X[4], () => 26, e.x);
    X[1] = haluskan(X[1], () => 7);
    // ujung-ujungnya tepat: penghalusnya tidak boleh menggeser titik terakhir
    const sisa = putar(X[3][N - 1], arah1) - X[3][N - 1],
      arahKamera = V(0, 0, 0);
    for (let f = Math.max(0, N - 60); f < N; f++) {
      const k = halus((f - (N - 60)) / 59);
      X[3][f] += sisa * k;
      X[4][f] += (tunduk1 - X[4][N - 1]) * (f === N - 1 ? 1 : k);
    }
    return {
      lama,
      turun,
      titik: P,
      pasang(t) {
        const q = jepit(t * 60, 0, N - 1),
          f = Math.min(N - 2, Math.floor(q)),
          s = q - f,
          [x, y, z, a, d] = X.map(D => D[f] * (1 - s) + D[f + 1] * s),
          c = Math.cos(d);
        kamera.position.set(x, y, z);
        kamera.lookAt(arahKamera.set(Math.cos(a) * c, Math.sin(d), Math.sin(a) * c).add(kamera.position));
        return y - tanah(x, z);
      },
    };
  }
  const indeksDekat = (P, q) => {
    let b = 0;
    for (let i = 1; i < P.length; i++) if (P[i].distanceToSquared(q) < P[b].distanceToSquared(q)) b = i;
    return b;
  };
  const arahAwal = B => {
    const q = B.find(p => p.distanceTo(B[0]) > 1.5) || B.at(-1);
    return Math.atan2(q.z - B[0].z, q.x - B[0].x);
  };
  // rata-rata berbobot dengan lebar yang boleh berubah; di luar ujungnya memakai nilai ujungnya
  const haluskan = (D, lebar, awal = D[0]) => {
    const n = D.length,
      o = new Float32Array(n);
    for (let f = 0; f < n; f++) {
      const w = lebar(f);
      let s = 0,
        b = 0;
      for (let k = -w; k <= w; k++) {
        const g = (1 - (k / (w + 1)) ** 2) ** 2,
          i = f + k;
        s += g * (i < 0 ? awal : D[Math.min(n - 1, i)]);
        b += g;
      }
      o[f] = s / b;
    }
    return o;
  };
  return { rute, keluar };
}
