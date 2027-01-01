// Menjelajahi map dengan jalan kaki atau drone. Tidak tahu apa-apa soal map tertentu: semua datanya dari
// maps/<nama>/jelajah.js (tempat, batas) dan maps/<nama>/jalur/ (hasil node alat/jalur.mjs <nama>).
//
//   const J = await buatJelajah({ T, kamera, kanvas, info: M.jelajah, alamat: './maps/telyu/data/jalur/' });
//   await J.pindah(M.jelajah.tempat[0]);
//   J.langkah(dt);                    // tiap bingkai, sebelum menggambar
//
// Tanjakan: data jalur dihitung di tanah datar. tanah(x, z) = tinggi tanah di atas bidang datar itu (map.tinggi). Pejalan kaki
// tetap dihitung di bidang datar (S.y, S.tinggi) dan baru dinaikkan di kamera; tinggi drone sudah tinggi sebenarnya.
const MATA = 1.62,
  NAIK = 0.5;
export const LAJU = { jalan: 2.6, lari: 6.2, drone: 9, droneCepat: 24, tegak: 6 }; // meter per detik

const buka = (teks, n) => {
  const s = atob(teks),
    o = new Uint8Array(n);
  let k = 0;
  for (let i = 0; i < s.length; i += 2) {
    const v = s.charCodeAt(i),
      m = s.charCodeAt(i + 1);
    o.fill(v, k, k + m);
    k += m;
  }
  return o;
};
const jepit = (v, a, b) => Math.min(b, Math.max(a, v)),
  RAD = Math.PI / 180;

export async function buatJelajah({
  T,
  kamera,
  kanvas,
  info,
  alamat,
  tanah = () => 0,
  saatBatas = () => {},
  saatTongkat = () => {},
}) {
  const r = await fetch(alamat + 'daftar.json');
  if (!r.ok) throw new Error('data jalur tidak ditemukan');
  const D = await r.json(),
    F = D.drone,
    U = D.ubin,
    puncak = buka(F.puncak, F.lebar * F.tinggi);

  // ---------- lantai, dipotong jadi ubin yang diambil waktu pemain mendekat. nilai petak: 0 = tertutup, 1 = ujung map, selebihnya tinggi lantai
  const ubin = new Map(D.ada.map(k => [k, { d: null, janji: null }]));
  const ambil = (k, u) =>
    (u.janji ||= fetch(alamat + k + '.bin')
      .then(async r => {
        if (!r.ok) throw new Error(r.status);
        u.d = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
      })
      .catch(() => {
        setTimeout(() => {
          u.janji = null;
        }, 3000);
      }));
  const sekitar = (x, z, r) => {
    const o = [],
      s = D.petak * U;
    for (let j = Math.floor((z - r - D.z) / s); j <= Math.floor((z + r - D.z) / s); j++)
      for (let i = Math.floor((x - r - D.x) / s); i <= Math.floor((x + r - D.x) / s); i++) {
        const u = ubin.get(i + '_' + j);
        if (u) o.push(ambil(i + '_' + j, u));
      }
    return Promise.all(o);
  };
  const buangJauh = (x, z) => {
    const s = D.petak * U;
    for (const [k, u] of ubin)
      if (u.d) {
        const [i, j] = k.split('_');
        if (Math.hypot(D.x + (+i + 0.5) * s - x, D.z + (+j + 0.5) * s - z) > 330) u.d = u.janji = null;
      }
  };
  // isi petak: lapis 0 = lantai bawah, 1 = lantai atas
  const isi = (x, z, lapis) => {
    const i = Math.floor((x - D.x) / D.petak),
      j = Math.floor((z - D.z) / D.petak);
    if (i < 0 || j < 0 || i >= D.lebar || j >= D.tinggi) return -1;
    const d = ubin.get(Math.floor(i / U) + '_' + Math.floor(j / U))?.d;
    return d ? d[lapis * U * U + (j % U) * U + (i % U)] : 0;
  };
  const tinggi = v => (v - 2) * 0.04 - 0.48;
  // tinggi lantai di (x, z) yang bisa dilangkahi dari ketinggian y, atau null
  const lantai = (x, z, y) => {
    const g = info.bawahTanah?.(x, z, y);
    if (g !== undefined) return g !== null && Math.abs(g - y) <= NAIK ? g : null;
    let h = null;
    for (const L of [0, 1]) {
      const v = isi(x, z, L);
      if (v < 2) continue;
      const t = tinggi(v);
      if (Math.abs(t - y) <= NAIK && (h === null || Math.abs(t - y) < Math.abs(h - y))) h = t;
    }
    return h;
  };
  const diUjung = (x, z) => {
    const v = isi(x, z, 0);
    return v < 0 || v === 1;
  };
  // tempat berpijak terdekat dari (x, z), dicari melingkar ke luar
  function pijakan(x, z, y) {
    for (let j = 0; j < 90; j += 0.2)
      for (let k = 0, n = Math.max(1, Math.ceil(j * 16)); k < n; k++) {
        const a = (k / n) * 2 * Math.PI,
          X = x + Math.cos(a) * j,
          Z = z + Math.sin(a) * j,
          b = isi(X, Z, 0),
          t = isi(X, Z, 1);
        if (t > 1 && tinggi(t) <= y) return [X, tinggi(t), Z];
        if (b > 1) return [X, tinggi(b), Z];
      }
    return [info.mulai[0][0], 0, info.mulai[0][1]];
  }

  // ---------- ruang terbang
  const atap = (x, z) => {
      const i = Math.floor((x - F.x) / F.petak),
        j = Math.floor((z - F.z) / F.petak);
      return tanah(x, z) + (i < 0 || j < 0 || i >= F.lebar || j >= F.tinggi ? 0 : puncak[j * F.lebar + i] / 2);
    },
    langit = (x, z) => info.tinggiDrone + tanah(x, z);
  const P = info.batasDrone,
    dalam = (x, z) => {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++)
        if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0])
          c = !c;
      return c;
    };
  const dasarDrone = (x, z) => {
    let h = -Infinity;
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      h = Math.max(h, atap(x + a, z + b));
    return h + 1.2;
  };

  // ---------- keadaan. arah dan tunduk dalam radian; arah 0 = utara (+x), berputar ke timur (+z)
  const S = {
    mode: 'jalan',
    x: 0,
    y: 0,
    z: 0,
    arah: 0,
    tunduk: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    geser: new T.Vector3(),
    tinggi: 0,
  };
  const tekan = new Set(),
    sentuh = { maju: 0, kanan: 0, naik: 0 },
    lihat = new T.Vector3();

  // melangkah; kalau tertutup, menyusur sejajar permukaan yang menghalangi, sedikit menjauh darinya
  function gerakSatu(dx, dz, bisa, r) {
    const coba = (a, b) => {
      if (!bisa(S.x + a, S.z + b)) return false;
      S.x += a;
      S.z += b;
      return true;
    };
    if (coba(dx, dz)) return true;
    let nx = 0,
      nz = 0;
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        const d = i * i + j * j;
        if (d && !bisa(S.x + i * r, S.z + j * r, true)) {
          nx -= i / d;
          nz -= j / d;
        }
      }
    const l = Math.hypot(nx, nz);
    if (l < 1e-3) return false;
    nx /= l;
    nz /= l;
    const k = Math.min(0, dx * nx + dz * nz),
      tx = dx - nx * k,
      tz = dz - nz * k,
      L = Math.hypot(dx, dz);
    if (Math.hypot(tx, tz) < L * 0.12) return false; // menghadap lurus ke tembok: berhenti saja
    for (const u of [0.15, 0.5, 1, 1.6]) if (coba(tx + nx * L * u, tz + nz * L * u)) return true;
    return false;
  }
  function gerak(dt, bisa, ujung, r) {
    const L = Math.hypot(S.vx, S.vz) * dt;
    if (L < 1e-5) return;
    const n = Math.ceil(L / 0.1),
      dx = (S.vx * dt) / n,
      dz = (S.vz * dt) / n,
      u = 0.35 / Math.hypot(dx, dz);
    if (ujung(S.x + dx * u, S.z + dz * u)) saatBatas();
    for (let i = 0; i < n; i++)
      if (!gerakSatu(dx, dz, bisa, r)) {
        S.vx = S.vz = 0;
        break;
      }
  }
  const ada = (...k) => (k.some(q => tekan.has(q)) ? 1 : 0);

  let hitung = 0;
  function langkah(dt) {
    if (++hitung % 20 === 0) {
      sekitar(S.x, S.z, 90);
      if (hitung % 600 === 0) buangJauh(S.x, S.z);
    }
    const putar = (ada('ArrowRight') - ada('ArrowLeft')) * 1.9 * dt;
    if (putar) S.arah += putar;
    let maju = ada('KeyW', 'ArrowUp') - ada('KeyS', 'ArrowDown') + sentuh.maju,
      kanan = ada('KeyD') - ada('KeyA') + sentuh.kanan;
    const m = Math.hypot(maju, kanan);
    if (m > 1) {
      maju /= m;
      kanan /= m;
    }
    const terbang = S.mode === 'drone',
      cepat = ada('ShiftLeft', 'ShiftRight') || Math.hypot(sentuh.maju, sentuh.kanan) > 0.96,
      laju = terbang ? (cepat ? LAJU.droneCepat : LAJU.drone) : cepat ? LAJU.lari : LAJU.jalan;
    const c = Math.cos(S.arah),
      s = Math.sin(S.arah),
      k = 1 - Math.exp(-dt * (terbang ? 3.2 : 11)); // drone meluncur, kaki langsung berhenti
    S.vx += ((c * maju - s * kanan) * laju - S.vx) * k;
    S.vz += ((s * maju + c * kanan) * laju - S.vz) * k;
    if (terbang) {
      gerak(
        dt,
        (x, z) => dalam(x, z) && S.y > atap(x, z) + 0.6,
        (x, z) => !dalam(x, z),
        F.petak / 2,
      );
      const naik = jepit(ada('KeyE') - ada('KeyQ') + sentuh.naik, -1, 1);
      S.vy += (naik * LAJU.tegak * (cepat ? 2 : 1) - S.vy) * k;
      const lantaiTerbang = dasarDrone(S.x, S.z);
      const batasAtas = langit(S.x, S.z);
      S.y = Math.min(batasAtas, S.y + S.vy * dt);
      if (S.y < lantaiTerbang) {
        S.y += Math.min(lantaiTerbang - S.y, 8 * dt);
        S.vy = Math.max(0, S.vy);
      }
      if (naik > 0 && S.y >= batasAtas) saatBatas();
      S.tinggi = S.y;
    } else {
      gerak(
        dt,
        (x, z, intip) => {
          const h = lantai(x, z, S.y);
          if (h === null) return false;
          if (!intip) S.y = h;
          return true;
        },
        diUjung,
        D.petak / 2,
      );
      S.tinggi += (S.y - S.tinggi) * (1 - Math.exp(-dt * 12)); // tangga dan kanstin terasa landai
    }
    S.geser.multiplyScalar(Math.exp(-dt * 4));
    pasangKamera();
  }
  function pasangKamera() {
    kamera.position.set(S.x, S.tinggi + (S.mode === 'jalan' ? MATA + tanah(S.x, S.z) : 0), S.z).add(S.geser);
    const c = Math.cos(S.tunduk);
    kamera.lookAt(lihat.set(Math.cos(S.arah) * c, Math.sin(S.tunduk), Math.sin(S.arah) * c).add(kamera.position));
    const dekat = S.mode === 'jalan' ? 0.15 : 0.25;
    if (kamera.near !== dekat) {
      kamera.near = dekat;
      kamera.updateProjectionMatrix();
    }
  }
  const taruh = (x, y, z) => {
    S.x = x;
    S.y = S.tinggi = y;
    S.z = z;
    S.vx = S.vy = S.vz = 0;
  };

  async function pindah(t) {
    const p = S.mode === 'drone' ? [t.drone[0], t.drone[2]] : t.jalan;
    await sekitar(p[0], p[1], 90);
    S.geser.set(0, 0, 0);
    if (S.mode === 'drone') {
      taruh(t.drone[0], t.drone[1], t.drone[2]);
      S.arah = t.arahDrone * RAD;
      S.tunduk = t.tunduk * RAD;
    } else {
      taruh(...pijakan(t.jalan[0], t.jalan[1], t.tinggi ?? 1));
      S.arah = t.arah * RAD;
      S.tunduk = 0;
    }
    pasangKamera();
  }
  async function ganti(mode) {
    if (mode === S.mode) return;
    if (mode === 'jalan') await sekitar(S.x, S.z, 90);
    const dulu = kamera.position.clone();
    S.mode = mode;
    const h = tanah(S.x, S.z);
    if (mode === 'drone') taruh(S.x, Math.min(langit(S.x, S.z), Math.max(S.y + h + 6, dasarDrone(S.x, S.z) + 2)), S.z);
    else taruh(...pijakan(S.x, S.z, S.y - h));
    S.geser.set(0, 0, 0);
    pasangKamera();
    dulu.sub(kamera.position);
    if (Math.hypot(dulu.x, dulu.z) < 25) S.geser.copy(dulu);
    pasangKamera();
  }

  // ---------- masukan: papan tik, mouse, sentuhan
  const PAKAI = /^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/;
  addEventListener('keydown', e => {
    if (!PAKAI.test(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
    tekan.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', e => tekan.delete(e.code));
  const lepas = () => {
    tekan.clear();
    sentuh.naik = 0;
    tongkat = null;
    jari.clear();
    sentuh.maju = sentuh.kanan = 0;
    saatTongkat(null);
  };
  const toleh = (dx, dy, k) => {
    S.arah += dx * k;
    S.tunduk = jepit(S.tunduk - dy * k, -1.5, 1.5);
  };
  const jari = new Map(),
    JT = 56;
  let tongkat = null;
  kanvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
      if (e.button) return;
      try {
        kanvas.requestPointerLock?.()?.catch?.(() => {});
      } catch {
        /* tanpa kunci mouse, geser sambil menekan tetap bisa */
      }
    }
    kanvas.setPointerCapture?.(e.pointerId);
    if (e.pointerType !== 'mouse' && !tongkat && e.clientX < innerWidth * 0.45) {
      tongkat = { id: e.pointerId, x: e.clientX, y: e.clientY };
      saatTongkat({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
    } else jari.set(e.pointerId, [e.clientX, e.clientY]);
  });
  kanvas.addEventListener('pointermove', e => {
    if (document.pointerLockElement === kanvas) {
      toleh(jepit(e.movementX, -150, 150), jepit(e.movementY, -150, 150), 0.0022);
      return;
    }
    if (tongkat?.id === e.pointerId) {
      let dx = (e.clientX - tongkat.x) / JT,
        dy = (e.clientY - tongkat.y) / JT;
      const l = Math.hypot(dx, dy);
      if (l > 1) {
        dx /= l;
        dy /= l;
      }
      const mati = l < 0.12;
      sentuh.kanan = mati ? 0 : dx;
      sentuh.maju = mati ? 0 : -dy;
      saatTongkat({ x: tongkat.x, y: tongkat.y, dx: dx * JT, dy: dy * JT });
      return;
    }
    const j = jari.get(e.pointerId);
    if (!j) return;
    toleh(e.clientX - j[0], e.clientY - j[1], e.pointerType === 'mouse' ? 0.003 : 0.0048);
    jari.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const angkat = e => {
    jari.delete(e.pointerId);
    if (tongkat?.id === e.pointerId) {
      tongkat = null;
      sentuh.maju = sentuh.kanan = 0;
      saatTongkat(null);
    }
  };
  for (const t of ['pointerup', 'pointercancel']) kanvas.addEventListener(t, angkat);
  kanvas.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', lepas);

  return {
    langkah,
    segarkan: pasangKamera,
    pindah,
    sekitar,
    ganti,
    lantai,
    pijakan,
    atap,
    tanah,
    keadaan: S,
    naik: v => {
      sentuh.naik = v;
    },
    get mode() {
      return S.mode;
    },
  };
}
