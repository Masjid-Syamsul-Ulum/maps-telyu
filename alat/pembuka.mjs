// Membuat garis adegan pembuka dari map yang sebenarnya: node alat/pembuka.mjs
// Jalankan lagi kalau bentuk TULT, parkiran, atau asrama berubah, atau letak kamera di tampilan/pembuka/sudut.js diganti.
//
// Map dibuka di browser dengan mutu HP. Rusuk benda dikumpulkan, TULT juga diiris tiap lantai, lalu hanya potongan yang
// kelihatan dari kamera pembuka yang disimpan. Karena itu berkasnya kecil dan garisnya tidak saling menembus.
// Isi data/pembuka/garis.bin (deflate): Uint32 jumlah garis TULT, Uint32 jumlah semua garis, lalu delapan bidang Int16:
// x0 y0 z0, selisih ke x1 y1 z1 (satuan 2 cm), t0 (selisih dari garis sebelumnya), dan lamanya. Tiap bidang: semua bait
// rendah dulu, lalu semua bait tinggi. t = kapan penanya sampai di ujung itu, 0..30000 dari seluruh gambar; lama negatif =
// tarikannya hanya satu potong, jadi pelan di awal dan akhirnya dihitung di shader.
import fs from 'node:fs';
import { deflateSync } from 'node:zlib';
import { bukaBrowser, sajikan } from '../uji/server.mjs';

const KELUAR = new URL('../maps/telyu/data/pembuka/garis.bin', import.meta.url);
const server = await sajikan(),
  browser = await bukaBrowser(),
  h = await browser.newPage({ viewport: { width: 640, height: 360 } });
h.on('pageerror', e => console.log('galat halaman:', e.message));
await h.goto(server.alamat + 'package.json'); // halaman kosong di alamat yang sama
await h.setContent(
  '<script type="importmap">{"imports":{"three":"/lib/three.module.min.js","three/addons/":"/lib/addons/"}}</script>',
);
const hasil = await h.evaluate(async () => {
  const T = await import('three'),
    M = await import('/maps/telyu/index.js'),
    { sudut, POROS } = await import('/maps/telyu/tampilan/pembuka/sudut.js');
  const renderer = new T.WebGLRenderer(),
    scene = new T.Scene(),
    map = await M.muat({ scene, renderer, hp: true, mutu: 'ringan' }),
    { dari } = sudut(1),
    LEBAR = 2048;
  await map.siap(0, 0);
  // satu kamera lebar yang mencakup layar lebar maupun tegak: letaknya sama, hanya arahnya yang beda
  const kam = new T.PerspectiveCamera(96, 1, 1, 3200);
  kam.position.set(...dari);
  kam.lookAt(28, 28, -78);
  kam.updateMatrixWorld();
  for (let i = 0; i < 40; i++) {
    map.ikut(kam, 0.05);
    await new Promise(f => setTimeout(f, 30));
  }
  const TANAMAN =
      /pohon|peneduh|perdu|semak|ketapang|menjari|jarang|helaian|lain|tikar|serasah|pisang|palem|trembesi|cemara|bonsai|teduh|halaman|rumput|kebun/,
    TANPA_GARIS = /^(lahan|air|cakrawala|tulisan|basemen|bendera)/,
    tampak = m => {
      for (let q = m; q; q = q.parent) if (!q.visible) return false;
      return true;
    },
    adegan = new T.Scene(),
    G = [];
  scene.updateMatrixWorld(true);
  const bahan = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying float d; void main() { vec4 p = vec4(position, 1.);
      #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      #endif
      p = modelViewMatrix * p; d = -p.z; gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'varying float d; void main() { gl_FragColor = vec4(d, 0., 0., 1.); }',
  });
  map.akar.traverse(m => {
    if (!m.isMesh || !tampak(m) || TANAMAN.test(m.name)) return;
    const q = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, bahan, m.count) : new T.Mesh(m.geometry, bahan);
    if (m.isInstancedMesh) q.instanceMatrix = m.instanceMatrix;
    q.matrixAutoUpdate = false;
    q.matrix.copy(m.matrixWorld);
    q.frustumCulled = false;
    adegan.add(q);
    if (TANPA_GARIS.test(m.name)) return;
    for (let i = 0; i < (m.isInstancedMesh ? m.count : 1); i++) {
      const W = m.matrixWorld.clone();
      if (m.isInstancedMesh) W.multiply(new T.Matrix4().fromArray(m.instanceMatrix.array, i * 16));
      G.push([m.name, m.geometry, W]);
    }
  });
  const kanvas = new T.WebGLRenderTarget(LEBAR, LEBAR, { type: T.FloatType, minFilter: T.NearestFilter }),
    dalam = new Float32Array(LEBAR * LEBAR * 4);
  renderer.setRenderTarget(kanvas);
  renderer.setClearColor(0xffffff, 1);
  scene.overrideMaterial = null;
  adegan.background = new T.Color(9999, 0, 0);
  renderer.render(adegan, kam);
  renderer.readRenderTargetPixels(kanvas, 0, 0, LEBAR, LEBAR, dalam);

  const v = new T.Vector3(),
    layar = p => {
      v.copy(p).applyMatrix4(kam.matrixWorldInverse);
      const d = -v.z;
      v.applyMatrix4(kam.projectionMatrix);
      return [(v.x * 0.5 + 0.5) * LEBAR, (v.y * 0.5 + 0.5) * LEBAR, d];
    };
  // terdepan di salah satu dari 9 titik sekitarnya: garis persis di tepi benda, jadi satu titik saja sering meleset
  const terlihat = (p, longgar = 0) => {
    const [x, y, d] = layar(p);
    if (d < 2 || x < 2 || y < 2 || x > LEBAR - 3 || y > LEBAR - 3) return false;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++)
        if (dalam[((Math.floor(y) + j) * LEBAR + Math.floor(x) + i) * 4] > d - 0.12 - d * 0.0015 - longgar) return true;
    return false;
  };
  const S = { tult: [], lain: [] },
    sudah = new Set(),
    r2 = q => Math.hypot(q.x - POROS[0], q.z - POROS[1]),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  const simpan = (p, q, ke, pendek, longgar, nama) => {
    const [x0, y0, d0] = layar(p),
      [x1, y1, d1] = layar(q),
      l = Math.hypot(x1 - x0, y1 - y0);
    if (d0 < 2 || d1 < 2 || l < pendek || d0 > 620) return;
    const k = [p, q].map(t => t.toArray().map(n => Math.round(n * 5)) + '').sort() + '';
    if (sudah.has(k)) return;
    sudah.add(k);
    const n = Math.max(1, Math.min(200, Math.round(l / 5)));
    let mulai = -1;
    for (let i = 0; i <= n; i++) {
      const ya = i < n && terlihat(c.lerpVectors(p, q, (i + 0.5) / n), longgar);
      if (ya && mulai < 0) mulai = i;
      if (!ya && mulai >= 0) {
        const L = ((i - mulai) / n) * l;
        if (L >= pendek)
          ke.push([new T.Vector3().lerpVectors(p, q, mulai / n), new T.Vector3().lerpVectors(p, q, i / n), L, nama]);
        mulai = -1;
      }
    }
  };
  // rusuk
  const rusuk = new Map();
  for (const [nama, g, W] of G) {
    if (!rusuk.has(g)) rusuk.set(g, new T.EdgesGeometry(g, 32).attributes.position);
    const e = rusuk.get(g);
    for (let i = 0; i < e.count; i += 2) {
      a.fromBufferAttribute(e, i).applyMatrix4(W);
      b.fromBufferAttribute(e, i + 1).applyMatrix4(W);
      const di = r2(a) < 47 && r2(b) < 47 && (Math.max(a.y, b.y) > 1.2 || r2(a) < 38);
      simpan(a, b, di ? S.tult : S.lain, di ? 5 : 9, 0, nama);
    }
  }
  // irisan TULT tiap lantai
  const t = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  for (const [nama, g, W] of G) {
    if (!/^(putih|gelang|kaca|polos|pita)$/.test(nama)) continue;
    const P = g.attributes.position,
      I = g.index,
      n = I ? I.count : P.count;
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) t[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(W);
      if (t.some(q => r2(q) > 46)) continue;
      const y0 = Math.min(t[0].y, t[1].y, t[2].y),
        y1 = Math.max(t[0].y, t[1].y, t[2].y);
      for (let L = Math.ceil((y0 - 13) / 4.2); 13 + L * 4.2 < y1; L++) {
        const y = 13 + L * 4.2,
          ujung = [];
        if (L < 0) continue;
        for (let k = 0; k < 3; k++) {
          const p = t[k],
            q = t[(k + 1) % 3];
          if (p.y < y !== q.y < y) ujung.push(new T.Vector3().lerpVectors(p, q, (y - p.y) / (q.y - p.y)));
        }
        if (ujung.length === 2) simpan(...ujung, S.tult, 1, 0.7, nama);
      }
    }
  }
  const pilih = (D, n) => D.sort((p, q) => q[2] - p[2]).slice(0, n);
  const semua = [S.tult.length, S.lain.length];
  // potongan yang bersambung lurus digabung jadi satu tarikan pena
  const tarikan = D => {
    const kunci = q => [q.x, q.y, q.z].map(n => Math.round(n * 8)) + '',
      simpul = new Map(),
      pakai = new Set(),
      hasil = [];
    D.forEach((g, i) => {
      for (const u of [0, 1]) {
        const k = kunci(g[u]);
        if (!simpul.has(k)) simpul.set(k, []);
        simpul.get(k).push([i, u]);
      }
    });
    const arah = (p, q) => new T.Vector3().subVectors(q, p).normalize();
    // lanjutkan dari titik q searah v selama ada sambungan yang beloknya di bawah 50 derajat
    const lanjut = (q, v, isi) => {
      for (;;) {
        let baik = null,
          cos = 0.64;
        for (const [i, u] of simpul.get(kunci(q)) || []) {
          if (pakai.has(i)) continue;
          const w = arah(D[i][u], D[i][1 - u]),
            c = w.dot(v);
          if (c > cos) [baik, cos] = [[i, u, w], c];
        }
        if (!baik) return;
        const [i, u, w] = baik;
        pakai.add(i);
        isi.push([D[i][u], D[i][1 - u], D[i][3]]);
        q = D[i][1 - u];
        v = w;
      }
    };
    D.forEach((g, i) => {
      if (pakai.has(i)) return;
      pakai.add(i);
      const maju = [[g[0], g[1], g[3]]],
        mundur = [];
      lanjut(g[1], arah(g[0], g[1]), maju);
      lanjut(g[0], arah(g[1], g[0]), mundur);
      hasil.push([...mundur.reverse().map(([p, q, n]) => [q, p, n]), ...maju]);
    });
    return hasil;
  };
  // jadwal 0..1: jalan dan parkiran, lalu gedung, terakhir TULT lantai demi lantai. Acaknya tetap, jadi hasilnya bisa diulang
  let benih = 7;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647,
    jepit = (v, a, b) => Math.min(b, Math.max(a, v)),
    // kebalikan smoothstep: tarikan pelan di awal dan akhirnya
    balik = u => 0.5 - Math.sin(Math.asin(1 - 2 * u) / 3),
    jadwal = (K, tult) =>
      K.flatMap(k => {
        const L = k.map(([p, q]) => p.distanceTo(q)),
          total = L.reduce((a, b) => a + b, 0);
        let y0 = Infinity,
          y1 = -Infinity;
        for (const [p, q] of k) [y0, y1] = [Math.min(y0, p.y, q.y), Math.max(y1, p.y, q.y)];
        let mulai, lama;
        if (tult) {
          // garis tegak naik bersama lantainya; garis datar mengelilingi lantainya
          const saat = y => 0.42 + 0.5 * jepit((y + 3) / 112, 0, 1);
          mulai = saat(y0) + 0.02 * acak();
          lama = Math.max(saat(y1) - saat(y0), jepit(total / 900, 0.012, 0.06));
          if (k[0][0].y > k.at(-1)[1].y) {
            k.reverse().forEach(g => g.splice(0, 2, g[1], g[0]));
            L.reverse();
          }
        } else {
          const jalan = /kanstin|lampu|kecil/.test(k[0][2]) || y1 < 0.6,
            jauh = jepit(r2(k[0][0]) / 420, 0, 1);
          mulai = jalan ? 0.3 * jauh ** 0.8 + 0.05 * acak() : 0.2 + 0.3 * jauh ** 0.7 + 0.08 * acak();
          lama = jepit(total / 500, 0.03, 0.12);
        }
        let s = 0;
        return k.map(([p, q], i) => {
          const a = balik(s / total);
          s += L[i];
          return [p, q, mulai + a * lama, (mulai + balik(Math.min(1, s / total)) * lama) * (k.length > 1 ? 1 : -1)];
        });
      }).sort((p, q) => p[2] - q[2]);
  const A = jadwal(tarikan(pilih(S.tult, 4200)), true),
    B = jadwal(tarikan(pilih(S.lain, 7000)), false);
  return { semua, tult: A.length, garis: [...A, ...B].map(([p, q, a, b]) => [...p.toArray(), ...q.toArray(), a, b]) };
});
await browser.close();
server.tutup();

// Yang disimpan selisihnya, dan bait rendah serta tingginya dipisah: hasil deflate-nya 30% lebih kecil
const n = hasil.garis.length,
  isi = Buffer.alloc(8 + n * 16),
  bulat = (g, k) => Math.max(-32767, Math.min(32767, Math.round(g[k] * (k < 6 ? 50 : 30000))));
isi.writeUInt32LE(hasil.tult, 0);
isi.writeUInt32LE(n, 4);
hasil.garis.forEach((g, i) => {
  const v = Array.from({ length: 8 }, (_, k) => bulat(g, k)),
    lalu = i ? bulat(hasil.garis[i - 1], 6) : 0;
  const w = [v[0], v[1], v[2], v[3] - v[0], v[4] - v[1], v[5] - v[2], v[6] - lalu, v[7] - Math.sign(v[7]) * v[6]];
  w.forEach((q, k) => {
    isi[8 + 2 * k * n + i] = q & 255;
    isi[8 + (2 * k + 1) * n + i] = (q >> 8) & 255;
  });
});
const padat = deflateSync(isi, { level: 9 });
fs.mkdirSync(new URL('.', KELUAR), { recursive: true });
fs.writeFileSync(KELUAR, padat);
console.log(
  `garis TULT ${hasil.tult} dari ${hasil.semua[0]}, lain ${n - hasil.tult} dari ${hasil.semua[1]}, ${Math.round(padat.length / 1024)} KB`,
);
