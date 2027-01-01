// Penggambar garis adegan pembuka: WebGL polos tanpa three.js, supaya tampil sebelum three.js selesai diunduh.
//   const g = await buatGaris(kanvas, { hp, tenang });  g.ukur(lebar, tinggi, rasio);  g.maju(0.4);  g.langkah(ms);
//   g.cepat() garisnya menyusul lebih lekas;  g.buka(detik) latarnya terbuka dari tengah masjid
// Biasanya jalan di pekerja.js, terpisah dari halaman. Isi datanya dijelaskan di alat/pembuka.mjs.
import { matriks, POROS } from './sudut.js';

const DATA = new URL('../../data/pembuka/garis.bin', import.meta.url),
  LAMBAT = 1.1, // kejaran ke kemajuan sebenarnya, per detik
  KEPALA = `#version 300 es
precision highp float;
uniform vec2 layar; uniform vec3 buka; uniform float waktu;
// 1 = masih tertutup, 0 = map sudah kelihatan. buka = titik tengah (piksel) dan jari-jarinya
float tepi(vec2 p) {
  vec2 q = p - buka.xy; float s = atan(q.y, q.x), u = min(layar.x, layar.y);
  u *= smoothstep(0., u * .5, buka.z);                                 // mulai bulat, baru bergelombang
  return length(q) - buka.z + u * (.022 * sin(s * 5. + waktu * .9) + .014 * sin(s * 11. - waktu * 1.3) + .007 * sin(s * 23.));
}`;

const V_GARIS = `${KEPALA}
in vec2 sisi; in vec3 a, b; in float tult; in vec2 saat;
uniform mat4 M; uniform vec2 poros; uniform float tebal, maju;
out vec3 letak; out float emas, pinggir, u; flat out vec3 jadwal;
void main() {
  jadwal = vec3(saat.x, abs(saat.y), step(saat.y, 0.)) / vec3(30000., 30000., 1.);
  gl_Position = vec4(2., 2., 2., 1.);
  if (maju < jadwal.x) return;                                           // belum gilirannya
  u = sisi.x;
  vec3 pusat = vec3(poros.x, 0., poros.y), A = a * .02 + pusat, B = b * .02 + pusat;
  vec4 p = M * vec4(A, 1.), q = M * vec4(B, 1.);
  vec2 arah = (q.xy / q.w - p.xy / p.w) * layar, n = normalize(vec2(-arah.y, arah.x) + 1e-6);
  vec4 r = sisi.x < .5 ? p : q;
  float t = tebal * (tult > .5 ? 1.35 : 1.) + 1.;
  r.xy += n * sisi.y * t / layar * r.w;
  letak = sisi.x < .5 ? A : B; emas = tult; pinggir = sisi.y * t;
  gl_Position = r;
}`,
  F_GARIS = `${KEPALA}
in vec3 letak; in float emas, pinggir, u; flat in vec3 jadwal;
uniform vec2 poros; uniform float maju, tebal;
out vec4 warna;
void main() {
  // kapan penanya lewat di titik ini. Yang belum dilewati tidak ada; yang baru dilewati masih menyala
  float t0 = mix(u, .5 - sin(asin(clamp(1. - 2. * u, -1., 1.)) / 3.), jadwal.z),
    lewat = maju * 1.004 - mix(jadwal.x, jadwal.y, t0);
  if (lewat < 0.) discard;
  float s = exp(-lewat * 170.) * smoothstep(1., .97, maju),
    k = emas > .5 ? 1. : mix(.85, .3, smoothstep(90., 460., distance(letak.xz, poros)));
  float t = tebal * (emas > .5 ? 1.35 : 1.);
  k *= smoothstep(t + 1., t - .6, abs(pinggir)) * smoothstep(-2., 30., tepi(gl_FragCoord.xy));
  vec3 w = mix(emas > .5 ? vec3(.96, .77, .1) : vec3(.72, .8, .9), vec3(1., .95, .75), clamp(s, 0., 1.));
  k = clamp(k * (.8 + 1.2 * s), 0., 1.);
  warna = vec4(w * k, k);
}`,
  V_LATAR = `${KEPALA}
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`,
  F_LATAR = `${KEPALA}
out vec4 warna;
void main() {
  float y = gl_FragCoord.y / layar.y, e = tepi(gl_FragCoord.xy), u = min(layar.x, layar.y);
  vec3 w = mix(vec3(.036, .058, .095), vec3(.078, .122, .19), y) + .03 * exp(-abs(y - .52) * 7.);
  float k = smoothstep(-u * .05, u * .02, e), s = buka.z > 0. ? exp(-abs(e) / (u * .02)) * .5 : 0.;
  warna = vec4(w * k + vec3(.96, .77, .1) * s * .6, clamp(k + s * .25, 0., 1.));
}`;

export async function buatGaris(kanvas, { hp = false, tenang = false } = {}) {
  const gl = kanvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL2 tidak ada');
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [jenis, isi] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const s = gl.createShader(jenis);
      gl.shaderSource(s, isi);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    ['sisi', 'a', 'b', 'tult', 'saat'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader garis: ' + gl.getProgramInfoLog(p));
    const U = {};
    return { p, u: n => (U[n] ??= gl.getUniformLocation(p, n)) };
  };
  const latar = program(V_LATAR, F_LATAR),
    garis = program(V_GARIS, F_GARIS),
    kosong = gl.createVertexArray(),
    susunan = gl.createVertexArray();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let banyak = 0,
    M = null,
    rasio = 1,
    tuju = 0,
    maju = 0,
    laju = LAMBAT,
    cepatnya = 0, // kemajuan per detik; berubahnya bertahap supaya penanya pelan di awal
    waktu = 0,
    lama = 0, // lama terbukanya latar, detik. 0 = masih tertutup
    terbuka = 0,
    lalu = 0,
    mulai = 0; // garis baru bergerak sesudah datanya ada
  // datanya menyusul: latarnya sudah boleh tampil lebih dulu
  const janji = (async () => {
    const r = await fetch(DATA);
    if (!r.ok) throw new Error('garis pembuka ' + r.status);
    const isi = await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(),
      [tult, n] = new Uint32Array(isi, 0, 2),
      B = new Uint8Array(isi, 8),
      asal = (k, i) => ((B[2 * k * n + i] | (B[(2 * k + 1) * n + i] << 8)) << 16) >> 16,
      D = new Int16Array(n * 10);
    for (let i = 0, t = 0; i < n; i++) {
      const o = i * 10,
        lama = asal(7, i);
      for (let k = 0; k < 3; k++) D[o + k + 3] = (D[o + k] = asal(k, i)) + asal(k + 3, i);
      D[o + 6] = i < tult ? 1 : 0;
      D[o + 8] = t = (t + asal(6, i)) & 0xffff;
      D[o + 9] = lama < 0 ? lama - t : lama + t;
    }
    gl.bindVertexArray(susunan);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    for (const [i, u, geser] of [
      [1, 3, 0],
      [2, 3, 6],
      [3, 1, 12],
      [4, 2, 16],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, u, gl.SHORT, false, 20, geser);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    banyak = n;
  })();

  const pasang = (g, x, y, r) => {
    gl.useProgram(g.p);
    gl.uniform2f(g.u('layar'), kanvas.width, kanvas.height);
    gl.uniform3f(g.u('buka'), x, y, r);
    gl.uniform1f(g.u('waktu'), waktu);
  };
  let terakhir = '';
  function gambar() {
    const { width: w, height: t } = kanvas,
      aspek = w / t;
    // mendekat pelan selama memuat. Tepat di letak kamera map sebelum latarnya terbuka
    M = matriks(aspek, tenang ? 0 : 26 * (1 - maju) ** 2);
    const [x, z] = POROS,
      q = M[3] * x + M[7] * 8 + M[11] * z + M[15],
      px = ((M[0] * x + M[4] * 8 + M[8] * z + M[12]) / q / 2 + 0.5) * w,
      py = ((M[1] * x + M[5] * 8 + M[9] * z + M[13]) / q / 2 + 0.5) * t,
      s = lama ? Math.min(1, terbuka / lama) : 0,
      r = lama ? Math.hypot(Math.max(px, w - px), Math.max(py, t - py)) * 1.12 * (s * s * (3 - 2 * s)) + 1 : -1e4;
    gl.viewport(0, 0, w, t);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    pasang(latar, px, py, r);
    gl.bindVertexArray(kosong);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!banyak) return;
    pasang(garis, px, py, r);
    gl.uniformMatrix4fv(garis.u('M'), false, M);
    gl.uniform2f(garis.u('poros'), ...POROS);
    gl.uniform1f(garis.u('maju'), maju);
    gl.uniform1f(garis.u('tebal'), (hp ? 0.5 : 0.6) * rasio);
    gl.bindVertexArray(susunan);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, banyak);
  }
  return {
    janji,
    ukur(w, t, r) {
      rasio = r;
      kanvas.width = Math.max(1, Math.round(w * r));
      kanvas.height = Math.max(1, Math.round(t * r));
    },
    maju(t) {
      tuju = Math.max(tuju, t);
    },
    cepat() {
      laju = 4.5;
    },
    buka(detik) {
      lama = detik;
    },
    get penuh() {
      return banyak > 0 && maju > 0.995;
    },
    get terbuka() {
      return lama > 0 && terbuka >= lama;
    },
    /** Satu bingkai. ms = waktu dari requestAnimationFrame. */
    langkah(ms) {
      // tersendat lama tidak melompat: lanjut dari yang terakhir terlihat
      const asli = Math.max(0, (ms - (lalu || ms)) / 1000),
        dt = Math.min(0.05, asli);
      lalu = ms;
      waktu += dt;
      if (banyak) {
        mulai += dt;
        // merayap sedikit melewati tahap terakhir supaya tidak pernah diam, tapi tidak pernah penuh sebelum map siap
        const batas = tuju >= 1 ? 1.01 : Math.min(0.94, tuju + 0.12 * (1 - Math.exp(-mulai * 0.25)));
        if (tenang) maju = tuju >= 1 ? 1 : Math.max(maju, batas);
        else {
          cepatnya += (Math.max(0, batas - maju) * laju - cepatnya) * (1 - Math.exp(-dt * 5));
          maju = Math.min(batas, maju + cepatnya * dt);
        }
      }
      if (lama) terbuka += Math.min(0.4, asli); // di perangkat lemah tetap selesai pada waktunya, bukan jadi gerak lambat
      // tidak ada yang berubah: tidak digambar lagi, kartu grafisnya dipakai menyiapkan map
      const kini = [maju.toFixed(4), terbuka, kanvas.width, kanvas.height, banyak].join();
      if (kini === terakhir) return;
      terakhir = kini;
      gambar();
    },
  };
}
