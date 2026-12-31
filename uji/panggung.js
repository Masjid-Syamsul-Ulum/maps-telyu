// Halaman uji: membuka map tanpa menu, memindahkan kamera ke satu tempat, lalu mencatat apa saja yang ada di sana.
// Dipakai uji/regresi.mjs lewat browser. Tidak dipakai situsnya.
//   ?map=tult&mutu=ringan|tinggi|ultra&hp

// ---------- waktu dibekukan selama memotret, supaya riak air dan daun selalu di posisi yang sama
const jamAsli = performance.now.bind(performance);
let jamBeku = null;
performance.now = () => jamBeku ?? jamAsli();

// ---------- semua shader yang disusun dicatat tanpa komentar dan spasi, jadi merapikan tulisannya tidak dianggap perubahan
const shader = new Map();
const kirimShader = WebGL2RenderingContext.prototype.shaderSource;
WebGL2RenderingContext.prototype.shaderSource = function (s, isi) {
  const nama = /#define SHADER_NAME (.*)/.exec(isi)?.[1] || 'tanpa nama';
  shader.set(sidik(padatkan(isi)), nama);
  return kirimShader.call(this, s, isi);
};

function padatkan(glsl) {
  return glsl
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\s+/g, ' ')
    .replace(/ ?([^\w\s.]) ?/g, '$1');
}

/** Sidik jari FNV-1a dari teks atau larik angka. */
function sidik(isi) {
  const b =
    typeof isi === 'string'
      ? new TextEncoder().encode(isi)
      : new Uint8Array(isi.buffer, isi.byteOffset, isi.byteLength);
  let h = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

const tidur = ms => new Promise(selesai => setTimeout(selesai, ms));

// ---------- fetch yang masih berjalan dihitung, supaya gambar diambil sesudah semua berkas masuk
const ambil = window.fetch.bind(window);
let berjalan = 0;
let terakhir = 0;
window.fetch = async (...isi) => {
  berjalan++;
  try {
    const jawab = await ambil(...isi);
    return new Response(await jawab.blob(), jawab);
  } finally {
    berjalan--;
    terakhir = jamAsli();
  }
};

/** Selesai kalau empat detik terakhir tidak ada unduhan. */
async function tenang() {
  while (berjalan || jamAsli() - terakhir < 4000) await tidur(250);
}

async function mulai() {
  const T = await import('three');
  const pilihan = new URLSearchParams(location.search);
  const M = await import(`../maps/${pilihan.get('map') || 'telyu'}/index.js`);
  const { buatJelajah } = await import('../jelajah.js');
  const mutu = pilihan.get('mutu') || 'tinggi';
  const hp = pilihan.has('hp');

  const renderer = new T.WebGLRenderer({ antialias: !M.MUTU[mutu].pasca, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(innerWidth, innerHeight);
  document.body.append(renderer.domElement);

  const opsi = JSON.parse(pilihan.get('opsi') || '{}'); // pilihan muat() lain, misalnya {"permainan":true}
  const adegan = new T.Scene();
  const kamera = new T.PerspectiveCamera(60, innerWidth / innerHeight, 0.15, 3200);
  const map = await M.muat({ scene: adegan, renderer, hp, mutu, ...opsi });
  const J = await buatJelajah({
    T,
    kamera,
    kanvas: renderer.domElement,
    info: M.jelajah,
    alamat: `../maps/${pilihan.get('map') || 'telyu'}/data/jalur/`,
    tanah: map.tinggi,
  });

  const daerahTermuat = () => map.benda.daerah.children.filter(g => !g.name.startsWith('siluet')).length;
  const putar = async (kali, jeda = 0) => {
    for (let i = 0; i < kali; i++) {
      map.ikut(kamera, 0);
      if (jeda) await tidur(jeda);
    }
  };

  map.ikut(kamera, 1);
  map.gambar(adegan, kamera);
  await map.panaskan();
  await tenang(); // foto ukuran besar dan pohon menyusul sesudah gambar pertama

  /** Kamera ke tempat t, tunggu semua daerahnya termuat, lalu gambar satu kali dengan waktu yang dibekukan. */
  async function ke(t, mode) {
    await map.siap(...(mode === 'drone' ? [t.drone[0], t.drone[2]] : t.jalan));
    await J.ganti(mode);
    await J.pindah(t);
    kamera.fov = mode === 'drone' ? 50 : 62;
    kamera.updateProjectionMatrix();
    await putar(14, 15);
    // selesai kalau dua detik tidak ada daerah yang bertambah atau sedang disusun
    for (let i = 0, lalu = -1, diam = 0; i < 600 && diam < 8; i++) {
      const n = daerahTermuat();
      diam = n === lalu && !map.muatan.kini ? diam + 1 : 0;
      lalu = n;
      await putar(1, 250);
    }
    await tenang();
    map.cahaya.segarkan();
    jamBeku = 100000;
    // mode Ringan menghitung benda yang tertutup gedung sedikit demi sedikit; Tinggi dan Ultra mencicil peta bayangan,
    // dan di kampus yang rimbun itu butuh lebih dari 90 bingkai
    await putar(M.MUTU[mutu].irit ? 90 : 300);
    renderer.info.autoReset = false;
    map.gambar(adegan, kamera);
    renderer.info.reset();
    await putar(1);
    map.gambar(adegan, kamera);
    const { triangles: segitiga, calls: panggilan } = renderer.info.render;
    const gambar = renderer.domElement.toDataURL('image/webp', 0.9);
    jamBeku = null;
    return { segitiga, panggilan, gambar };
  }

  /** Isi adegan sekarang: satu baris per mesh, berisi jumlah segitiga dan sidik bentuknya. */
  function isi() {
    const daftar = {};
    adegan.traverse(m => {
      if (!m.isMesh || !m.geometry) return;
      const jalur = [];
      for (let o = m.parent; o && o !== adegan; o = o.parent) if (o.name) jalur.unshift(o.name);
      const kunci = [...jalur, m.name || '(tanpa nama)'].join('/');
      const g = m.geometry;
      const sifat = Object.keys(g.attributes)
        .sort()
        .filter(n => g.attributes[n].array?.length)
        .map(n => n + sidik(g.attributes[n].array))
        .join(' ');
      const letak = m.isInstancedMesh ? '' : sidik(new Float32Array(m.matrixWorld.elements));
      const banyak = ((g.index ? g.index.count : g.attributes.position?.count || 0) / 3) | 0;
      (daftar[kunci] ||= []).push(`${banyak} ${sidik(sifat + letak)} ${m.material?.name || ''}`.trim());
    });
    for (const k in daftar) daftar[k].sort();
    return daftar;
  }

  window.UJI = { ke, isi, shader: () => [...shader].map(([h, n]) => `${n} ${h}`).sort() };
}

mulai().then(
  () => {
    window.SIAP = 'ya';
  },
  e => {
    window.SIAP = 'galat ' + e.stack;
  },
);
