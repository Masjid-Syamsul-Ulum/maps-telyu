// Pemeriksa perangkat: menebak mutu gambar yang cocok dalam kira-kira satu detik. Tanpa three.js, dan tidak ada yang dikirim ke mana pun.
//   const h = nilai(await ukur(), { permainan });   // permainan = boleh menyarankan "Super ringan" (game)
//   { mutu, alasan, yakin: 'tinggi'|'sedang'|'rendah', perkiraan }
// ukur() hanya mengumpulkan angka, nilai() hanya memutuskan, jadi keputusannya bisa diuji di Node dengan perangkat rekaan (uji/periksa.mjs di game).

// ---------- keputusan
// Beban satu gambar: lapis = berapa kali shader uji per titik layar, juta = segitiga termasuk bayangannya, titik =
// batas titik (sama dengan js/gambar.js).
// Segitiga diukur dari map ini di kampus; lapis PERKIRAAN dari perbandingan biaya di js/gambar.js (0,4 : 1 : 1,7),
// belum disetel dengan perangkat sungguhan.
export const BEBAN = {
  super: { lapis: 1.9, juta: 0.6, rasio: 1.25, titik: 4e5 }, // hanya permainan
  ringan: { lapis: 5.5, juta: 0.8, rasio: 1.5, titik: 1.6e6 },
  tinggi: { lapis: 13.5, juta: 1.8, rasio: 1.5, titik: 2.4e6 },
  ultra: { lapis: 23, juta: 3.4, rasio: 2, titik: 3.7e6 },
};
const CUKUP = { ringan: 28, tinggi: 15, ultra: 10.5 }; // paling lama (ms) supaya masih ada sisa untuk 60 gambar per detik
const LEMAH = new RegExp(
  [
    /\bHD Graphics\b|UHD Graphics|\bGMA\b|Mali-(4|T|G[1-5]\d\b)|Adreno \(TM\) ([2-5]\d\d|6[0-2]\d)\b|PowerVR|VideoCore|GeForce (8|9)\d00/,
    /GeForce (GT )?[2-7][1-4]0M?\b|Radeon(\(TM\))? (HD|R[2-5])\b/,
  ]
    .map(r => r.source)
    .join('|'),
  'i',
);
const KECIL = /Mali-(4|T|G(31|51|52|57)\b)|Adreno \(TM\) ([2-5]\d\d|6(0\d|1[0-3]))\b|PowerVR/i; // HP: langsung "Super ringan"
const MENYATU =
  /Intel(?!.*\bArc\b)|Radeon(\(TM\)|™)? (Vega )?Graphics|Vega \d+ |Radeon(\(TM\)|™)? \d{3}M\b|Adreno|Mali|PowerVR/i;
const KUAT = /\bRTX\b|GTX 1[06]\d0|Radeon(\(TM\)|™)? (RX|Pro)\b|\bArc\b|Apple M\d/i; // kalau hasilnya lambat, kemungkinan besar kartunya masih tidur
export const TANPA_KARTU = /SwiftShader|llvmpipe|softpipe|Basic Render|Software|Mesa OffScreen/i;

// d = hasil ukur(): { gl2, apung, hilang, sembunyi, nama, isi, segitiga (juta per detik), sebar, kasar, layar: { w,
// h, dpr }, hp, tablet, memori, inti, hematData, jaringan, utuh (halamannya tidak membatasi titik gambar) }
export function nilai(d, { permainan = false } = {}) {
  const ENTENG = 'Paling lancar di perangkat ini.',
    pilihan = permainan ? 'yang ringan' : 'yang paling ringan';
  const jadi = (mutu, yakin, alasan, perkiraan = null) => ({ mutu, yakin, alasan, perkiraan });
  if (!d || d.gl2 === false) return jadi(null, 'tinggi', 'Browser ini tidak bisa membuka gambar 3D.');
  const nama = d.nama || '',
    { w = 1366, h = 768, dpr = 1 } = d.layar || {};
  if (permainan && TANPA_KARTU.test(nama)) return jadi('super', 'tinggi', ENTENG);
  if (TANPA_KARTU.test(nama)) return jadi('ringan', 'tinggi', 'Browser ini berjalan tanpa bantuan kartu grafis.');
  if (d.hilang || !(d.isi > 0) || !(d.segitiga > 0))
    return jadi('ringan', 'rendah', `Perangkat ini belum bisa diperiksa, jadi dipilih ${pilihan}.`);
  // telepon dan kartu yang menyatu dengan prosesor cepat panas lalu melambat, jadi hasilnya dianggap lebih lama. Ukuran yang goyah juga
  const goyah = !!d.kasar || d.sebar > 0.35 || !!d.sembunyi,
    kali = (d.tablet ? 1.4 : d.hp ? 1.7 : MENYATU.test(nama) ? 1.25 : 1) * (goyah ? 1.5 : 1),
    P = {};
  for (const [k, b] of Object.entries(BEBAN)) {
    if (k === 'super' && !permainan) continue;
    const r = Math.min(dpr, b.rasio),
      titik = Math.min(w * h * r * r, d.utuh ? 1e9 : b.titik);
    P[k] = Math.round(10 * kali * ((titik * b.lapis) / 1000 / d.isi + (b.juta * 1000) / d.segitiga)) / 10;
  }
  const yakin = goyah ? 'rendah' : 'sedang',
    kuat = P.tinggi <= CUKUP.tinggi,
    ringan = (alasan, y = yakin) => jadi('ringan', y, alasan, P);
  if (permainan && ((d.hp && KECIL.test(nama)) || (!goyah && !KUAT.test(nama) && P.ringan > CUKUP.ringan)))
    return jadi('super', 'tinggi', ENTENG, P);
  if (!kuat && KUAT.test(nama)) return ringan(`Hasil pemeriksaannya belum pasti, jadi dipilih ${pilihan}.`, 'rendah');
  if (!kuat)
    return ringan(
      goyah
        ? `Hasil pemeriksaannya belum pasti, jadi dipilih ${pilihan}.`
        : d.hp || d.tablet
          ? 'Supaya lancar dan tidak cepat panas.'
          : 'Perangkat ini paling lancar dengan gambar yang ringan.',
      !goyah && P.tinggi > CUKUP.tinggi * 1.6 ? 'tinggi' : yakin,
    );
  // cukup cepat, tetapi ada tanda lain yang menyarankan hati-hati
  if (d.apung === false) return ringan('Sebagian efek tidak didukung perangkat ini.', 'tinggi');
  if (d.hematData || /2g|3g/.test(d.jaringan || '')) return ringan('Internetnya sedang lambat atau hemat data.');
  if (d.memori && d.memori <= 4) return ringan('Memori perangkat ini terbatas.');
  if (LEMAH.test(nama)) return ringan('Perangkat ini paling lancar dengan gambar yang ringan.');
  if (d.inti && d.inti <= 2) return ringan('Perangkat ini paling lancar dengan gambar yang ringan.');
  if (d.hp && !d.tablet && !(d.memori >= 8)) return ringan('Supaya lancar dan tidak cepat panas.');
  const boleh = !d.hp && !d.tablet && !goyah && !MENYATU.test(nama) && !(d.memori && d.memori < 8);
  if (boleh && P.ultra <= CUKUP.ultra * (nama && !/^WebKit WebGL$/.test(nama) ? 1 : 0.7))
    return jadi('ultra', P.ultra < CUKUP.ultra * 0.6 ? 'tinggi' : 'sedang', 'Kartu grafis perangkat ini kuat.', P);
  return jadi('tinggi', !goyah && P.tinggi < CUKUP.tinggi * 0.6 ? 'tinggi' : yakin, 'Perangkat ini cukup kuat.', P);
}

// ---------- pengukuran
const tengah = a => {
  const b = [...a].sort((x, y) => x - y);
  return b[b.length >> 1];
};
// deret waktu satu beban: tumbuh sampai cukup lama untuk jam yang kasar, lalu berhenti begitu beberapa putaran terakhir sama.
// Putaran awal dibuang karena kartu grafis laptop baru bangun. jalan(n) = ms untuk beban sebesar n; jam dan jeda bisa diganti waktu diuji
export async function deret(
  jalan,
  {
    mulai = 1,
    maks = 1e6,
    lama = 14,
    sela = 420,
    bangun = 160,
    jam = () => performance.now(),
    jeda = () => new Promise(f => setTimeout(f)),
  } = {},
) {
  let n = mulai;
  const t0 = jam(),
    hasil = [];
  let batas = false;
  for (let i = 0; i < 60; i++) {
    const ms = jalan(n);
    if (!(ms >= 0)) return null;
    const lewat = jam() - t0;
    if (ms < lama && n < maks && lewat < sela) {
      n = Math.min(maks, Math.ceil(n * Math.min(4, Math.max(1.3, (lama * 1.2) / Math.max(ms, 0.5)))));
      hasil.length = 0;
    } else {
      hasil.push(ms / n);
      const a = hasil.slice(-5);
      if (lewat >= bangun && a.length >= 4 && Math.max(...a) / Math.min(...a) < 1.15) break;
    }
    if (jam() - t0 + ms > sela) {
      batas = true;
      break;
    }
    await jeda();
  }
  if (!hasil.length) return null;
  const a = hasil.slice(-5),
    m = tengah(a);
  if (!(m > 0)) return null;
  return { per: m, sebar: a.length < 3 ? (batas ? 0.5 : 1) : (Math.max(...a) - Math.min(...a)) / m, n: hasil.length };
}

const V = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
// kira-kira kerja satu permukaan map: 12 bacaan gambar dan hitungan cahaya
const F = `#version 300 es
  precision highp float;
  uniform sampler2D g;
  uniform float s;
  out vec4 o;
  void main(){
    vec2 u=gl_FragCoord.xy*.0137+s;
    vec3 a=vec3(0),n=vec3(0,0,1);
    for(int i=0;i<12;i++){
      vec4 t=texture(g,u+n.xy*.06);
      n=normalize(n+(t.xyz-.5)*.7);
      float l=max(dot(n,normalize(vec3(.4,.7,.5+a.x))),0.);
      a+=t.rgb*(l+pow(l,24.)*.4)/(1.+a);
      u=u*1.13+.17;
    }
    o=vec4(a*.1,.5);
  }`;
const VS = `#version 300 es
  uniform mat4 m;
  uniform float s;
  out vec3 c;
  void main(){
    int q=gl_VertexID/6,k=gl_VertexID%6;
    vec2 e=vec2(k==1||k==2||k==4,k==2||k==4||k==5),a=vec2(q%128,q/128%64)+e;
    float r=float(gl_InstanceID);
    vec4 p=vec4(a.x/64.-1.,sin(a.x*.3+r+s)*.05+r*.01,a.y/32.-1.,1);
    vec3 n=normalize(vec3(cos(a.x*.3+r),1.,sin(a.y*.2)));
    c=vec3(max(dot(n,vec3(.5,.7,.5)),0.));
    gl_Position=m*p;
  }`;
const FS = `#version 300 es
precision mediump float;in vec3 c;out vec4 o;void main(){o=vec4(c,1);}`;

const petunjuk = () => {
  const N = navigator,
    c = N.connection || {},
    kasar = matchMedia('(pointer:coarse)').matches,
    pendek = Math.min(screen.width, screen.height);
  // jendela yang sedang kecil nanti bisa dibesarkan, jadi yang dihitung layar penuhnya
  const penuh = !(innerWidth * innerHeight > screen.width * screen.height);
  return {
    layar: { w: penuh ? screen.width : innerWidth, h: penuh ? screen.height : innerHeight, dpr: devicePixelRatio || 1 },
    hp: kasar,
    tablet: kasar && pendek >= 600,
    memori: N.deviceMemory,
    inti: N.hardwareConcurrency,
    hematData: !!c.saveData,
    jaringan: c.effectiveType,
  };
};
const lepaskan = g => {
  try {
    g.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* sudah lepas */
  }
};
const buka = () => {
  const k = document.createElement('canvas');
  k.width = k.height = 4;
  try {
    return [k, k.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' })];
  } catch {
    return [k, null];
  }
};

// batal() = true: orangnya sudah lanjut, jadi berhenti supaya tidak mengganggu yang sedang dimuat
export async function ukur({ batas = 1500, utuh = false, batal = () => false } = {}) {
  const d = { ...petunjuk(), utuh },
    jeda = () => new Promise(f => setTimeout(f)),
    t0 = performance.now(),
    sisa = () => batas - (performance.now() - t0);
  const [kanvas, g] = buka();
  if (!g) return { ...d, gl2: false };
  d.gl2 = true;
  let hilang = false;
  const catat = () => {
      if (document.hidden) d.sembunyi = true;
    },
    putus = () => {
      hilang = true;
    };
  kanvas.addEventListener('webglcontextlost', putus);
  document.addEventListener('visibilitychange', catat);
  catat();
  try {
    d.apung = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
    let nama = String(g.getParameter(g.RENDERER) || '');
    if (!nama || /^WebKit WebGL$/.test(nama)) {
      const x = g.getExtension('WEBGL_debug_renderer_info');
      nama = String((x && g.getParameter(x.UNMASKED_RENDERER_WEBGL)) || nama);
    }
    d.nama = nama;
    if (TANPA_KARTU.test(nama)) return d; // sudah pasti berat, tidak perlu diukur
    // jam sebagian browser sengaja dibuat kasar; kalau langkahnya besar, hasilnya tidak dipercaya penuh
    {
      const a = performance.now();
      let i = 0,
        b = a;
      while ((b = performance.now()) === a && i < 60000) i++;
      d.kasar = b === a || b - a > 4;
    }
    // menyusun shader bisa lama; ditunggu tanpa membekukan halaman kalau browsernya bisa
    const X = g.getExtension('KHR_parallel_shader_compile'),
      rakit = (v, f) => {
        const p = g.createProgram();
        for (const [t, s] of [
          [g.VERTEX_SHADER, v],
          [g.FRAGMENT_SHADER, f],
        ]) {
          const q = g.createShader(t);
          g.shaderSource(q, s);
          g.compileShader(q);
          g.attachShader(p, q);
        }
        g.linkProgram(p);
        return p;
      },
      A = rakit(V, F),
      B = rakit(VS, FS);
    if (X)
      while (![A, B].every(p => g.getProgramParameter(p, X.COMPLETION_STATUS_KHR)) && sisa() > 900 && !hilang)
        await new Promise(f => setTimeout(f, 10));
    if (hilang || !g.getProgramParameter(A, g.LINK_STATUS) || !g.getProgramParameter(B, g.LINK_STATUS))
      return { ...d, hilang: true };
    const S = 512,
      tex = (w, isi) => {
        const t = g.createTexture();
        g.bindTexture(g.TEXTURE_2D, t);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, w, 0, g.RGBA, g.UNSIGNED_BYTE, isi);
        return t;
      };
    const layar = tex(S, null);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
    const fb = g.createFramebuffer(),
      rb = g.createRenderbuffer();
    g.bindFramebuffer(g.FRAMEBUFFER, fb);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, layar, 0);
    g.bindRenderbuffer(g.RENDERBUFFER, rb);
    g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, S, S);
    g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
    const isi = new Uint8Array(256 * 256 * 4);
    for (let i = 0, a = 7; i < isi.length; i++) {
      a = (a * 16807) % 2147483647;
      isi[i] = a >> 8;
    }
    tex(256, isi);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.bindVertexArray(g.createVertexArray());
    g.viewport(0, 0, S, S);
    const titik = new Uint8Array(4),
      uA = g.getUniformLocation(A, 's'),
      uB = g.getUniformLocation(B, 's'),
      uM = g.getUniformLocation(B, 'm');
    let k = 0;
    // membaca satu titik memaksa browser menunggu gambarnya sungguh selesai
    const waktu = f => {
      if (hilang || batal() || g.isContextLost()) return NaN;
      const a = performance.now();
      f();
      g.readPixels(1, 1, 1, 1, g.RGBA, g.UNSIGNED_BYTE, titik);
      return performance.now() - a;
    };
    // titik: lapisan tembus pandang bertumpuk supaya tidak ada yang dilewati. n = ribu titik
    const titikan = n =>
      waktu(() => {
        g.useProgram(A);
        g.disable(g.DEPTH_TEST);
        g.enable(g.BLEND);
        g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
        g.enable(g.SCISSOR_TEST);
        for (let s = n * 1000; s > 0;) {
          const y = Math.min(S, Math.ceil(s / S));
          g.scissor(0, 0, S, y);
          g.uniform1f(uA, (k = (k + 0.37) % 9));
          g.drawArrays(g.TRIANGLES, 0, 3);
          s -= y * S;
        }
        g.disable(g.SCISSOR_TEST);
      });
    // segitiga: lembar bergelombang 16.384 segitiga. n = banyaknya lembar
    const segitigaan = n =>
      waktu(() => {
        g.useProgram(B);
        g.disable(g.BLEND);
        g.enable(g.DEPTH_TEST);
        g.clear(g.DEPTH_BUFFER_BIT);
        g.uniformMatrix4fv(uM, false, [0.9, 0, 0, 0, 0, 0.8, 0.4, 0.3, 0, 0.5, 0.5, 0.4, 0, -0.1, 0.2, 1.4]);
        g.uniform1f(uB, (k = (k + 0.37) % 9));
        g.drawArraysInstanced(g.TRIANGLES, 0, 49152, n);
      });
    waktu(() => {});
    titikan(1);
    segitigaan(1);
    await jeda(); // pemakaian pertama selalu lambat
    const a = await deret(titikan, { mulai: 16, sela: Math.max(120, Math.min(620, sisa() * 0.6)) }),
      b =
        a &&
        (await deret(segitigaan, { mulai: 2, maks: 4000, bangun: 60, sela: Math.max(100, Math.min(380, sisa())) }));
    if (hilang || !a || !b) return { ...d, hilang: true };
    const r = v => Math.round(v * 10) / 10;
    d.isi = r(1 / a.per);
    d.segitiga = r(16.384 / b.per);
    d.sebar = Math.max(a.sebar, b.sebar); // per: ms tiap seribu titik = juta titik per detik
    d.isi = Math.max(0.1, d.isi);
    d.segitiga = Math.max(0.1, d.segitiga);
    d.lama = Math.round(performance.now() - t0);
    return d;
  } catch {
    return { ...d, hilang: true };
  } finally {
    kanvas.removeEventListener('webglcontextlost', putus);
    document.removeEventListener('visibilitychange', catat);
    lepaskan(g);
  }
}
// halaman yang tidak sedang dilihat tidak bisa diukur: ditunggu dulu, dan diulang sekali kalau tersembunyi di tengah jalan
export async function periksa(opsi) {
  const dilihat = () =>
    document.hidden
      ? new Promise(f =>
          document.addEventListener('visibilitychange', function h() {
            if (document.hidden) return;
            document.removeEventListener('visibilitychange', h);
            f();
          }),
        )
      : null;
  await dilihat();
  let d = await ukur(opsi);
  if (d.sembunyi) {
    await dilihat();
    await new Promise(f => setTimeout(f, 300));
    d = await ukur(opsi);
  }
  // hasil yang meragukan diulang sekali; sekarang kartu grafisnya sudah bangun
  if (
    !d.hilang &&
    !d.kasar &&
    !d.sembunyi &&
    !opsi?.batal?.() &&
    ((d.sebar > 0.35 && d.isi > 500) || (KUAT.test(d.nama) && nilai(d).yakin === 'rendah'))
  ) {
    const e = await ukur(opsi);
    if (!e.hilang && !e.sembunyi && e.isi >= d.isi * 0.7) d = e;
  }
  return { ...nilai(d), angka: d };
}
