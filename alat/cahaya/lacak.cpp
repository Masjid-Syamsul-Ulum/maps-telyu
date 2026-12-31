// Pelacak sinar kecil untuk alat/cahaya.mjs: BVH atas semua segitiga map, langit, matahari, dan pantulan berwarna.
//   lacak <folder kerja> <langit.bin> <inti> <kerja...>
//   ruang,x0,z0,lx,lz,nx,nz,ny,sinar   kisi 3D: nisbah cahaya enam arah terhadap langit terbuka, dan warna pantulannya (8 angka)
//   datar,nama,x0,z0,lx,lz,w,h,sinar   permukaan tanah dari atas (3 angka)
//   titik,nama                         nama.in berisi [letak 3, arah 3] per titik -> 1 angka
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstring>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <algorithm>
#include <chrono>
#include <functional>
using namespace std;
struct V { float x, y, z; };
static inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V operator*(V a, float k) { return {a.x * k, a.y * k, a.z * k}; }
static inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline V satu(V a) { return a * (1 / sqrtf(max(1e-20f, dot(a, a)))); }
struct Tri { V a, b, c; unsigned char w[3], f; };          // f: 1 daun, 2 dua sisi, 4 lantai, 8 kisi berlubang, 16 pagar kawat
struct Simpul { V lo; unsigned kiri; V hi; unsigned n; };   // n = 0: cabang (kiri, kiri + 1)
static vector<Tri> S; static vector<Simpul> N; static int INTI;
static const V SURYA = satu({.393f, .485f, .781f}); static const V TERANG = {5.3f / 1.15f, 5.3f / 1.15f * .93f, 5.3f / 1.15f * .84f}; // matahari dibagi terang langit (SKALA di cahaya.js)
static const float PI = 3.14159265f, HULU = .97f;
static float L0[16][32][3]; // langit

static void bangun() {
  size_t n = S.size(); vector<V> c(n), lo(n), hi(n); vector<unsigned> id(n);
  for (size_t i = 0; i < n; i++) { Tri &t = S[i]; lo[i] = {min({t.a.x, t.b.x, t.c.x}), min({t.a.y, t.b.y, t.c.y}), min({t.a.z, t.b.z, t.c.z})}; hi[i] = {max({t.a.x, t.b.x, t.c.x}), max({t.a.y, t.b.y, t.c.y}), max({t.a.z, t.b.z, t.c.z})}; c[i] = (lo[i] + hi[i]) * .5f; id[i] = i; }
  N.resize(n * 2 + 2); atomic<unsigned> isi{1}; auto K = [](V v, int k) { return k ? k > 1 ? v.z : v.y : v.x; };
  function<void(unsigned, unsigned, unsigned, int)> belah = [&](unsigned s, unsigned a, unsigned b, int dalam) {
    V l{1e9, 1e9, 1e9}, h{-1e9, -1e9, -1e9}, cl = l, ch = h; auto L = [](V &q, V v) { q = {min(q.x, v.x), min(q.y, v.y), min(q.z, v.z)}; }; auto H = [](V &q, V v) { q = {max(q.x, v.x), max(q.y, v.y), max(q.z, v.z)}; };
    for (unsigned i = a; i < b; i++) { L(l, lo[id[i]]); H(h, hi[id[i]]); L(cl, c[id[i]]); H(ch, c[id[i]]); }
    N[s].lo = l; N[s].hi = h; N[s].kiri = a; N[s].n = b - a; if (b - a <= 4) return;
    const int B = 16; float baik = 1e30; int sb = -1, bb = 0; auto luas = [](V l, V h) { V d = h - l; return d.x * d.y + d.y * d.z + d.z * d.x; };
    for (int k = 0; k < 3; k++) { float x0 = K(cl, k), x1 = K(ch, k); if (x1 - x0 < 1e-5f) continue; V bl[B], bh[B]; unsigned bn[B] = {}; for (int i = 0; i < B; i++) { bl[i] = {1e9, 1e9, 1e9}; bh[i] = {-1e9, -1e9, -1e9}; } float m = B * .9999f / (x1 - x0);
      for (unsigned i = a; i < b; i++) { int j = (K(c[id[i]], k) - x0) * m; bn[j]++; L(bl[j], lo[id[i]]); H(bh[j], hi[id[i]]); }
      float kn[B]; V q{1e9, 1e9, 1e9}, w{-1e9, -1e9, -1e9}; unsigned m2 = 0; for (int i = B - 1; i > 0; i--) { L(q, bl[i]); H(w, bh[i]); m2 += bn[i]; kn[i] = m2 ? m2 * luas(q, w) : 0; } q = {1e9, 1e9, 1e9}; w = {-1e9, -1e9, -1e9}; m2 = 0;
      for (int i = 0; i < B - 1; i++) { L(q, bl[i]); H(w, bh[i]); m2 += bn[i]; float e = (m2 ? m2 * luas(q, w) : 0) + kn[i + 1]; if (m2 && m2 < b - a && e < baik) { baik = e; sb = k; bb = i; } } }
    unsigned t; if (sb < 0) t = (a + b) / 2; else { float x0 = K(cl, sb), m = B * .9999f / (K(ch, sb) - x0); t = partition(id.begin() + a, id.begin() + b, [&](unsigned i) { return int((K(c[i], sb) - x0) * m) <= bb; }) - id.begin(); }
    if (t == a || t == b) t = (a + b) / 2;
    unsigned q = isi.fetch_add(2); N[s].kiri = q; N[s].n = 0;
    if (dalam < 3 && b - a > 100000) { thread T1([&] { belah(q, a, t, dalam + 1); }); belah(q + 1, t, b, dalam + 1); T1.join(); } else { belah(q, a, t, dalam + 1); belah(q + 1, t, b, dalam + 1); } };
  belah(0, 0, n, 0); vector<Tri> U(n); for (size_t i = 0; i < n; i++) U[i] = S[id[i]]; S.swap(U); N.resize(isi);
}
struct Acak { unsigned s; float operator()() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s & 0xffffff) / 16777216.f; } };
struct Kena { float t; unsigned i; bool balik; };
// bayang = true: cukup tahu ada penghalang atau tidak. Kartu daun menutup separuhnya (lubang di gambarnya), jadi diundi
static bool tembak(V o, V d, float maks, Acak &q, Kena *k, bool bayang) {
  V r{1 / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)}; unsigned T[96]; int p = 0; float t = maks; bool ada = false; unsigned s = 0;
  auto kotak = [&](const Simpul &m) { float a = (m.lo.x - o.x) * r.x, b = (m.hi.x - o.x) * r.x, c = (m.lo.y - o.y) * r.y, e = (m.hi.y - o.y) * r.y, f = (m.lo.z - o.z) * r.z, g = (m.hi.z - o.z) * r.z; float x = max(max(min(a, b), min(c, e)), max(min(f, g), 0.f)), y = min(min(max(a, b), max(c, e)), min(max(f, g), t)); return x <= y ? x : 1e30f; };
  if (kotak(N[0]) > 1e29f) return false;
  for (;;) { const Simpul &m = N[s];
    if (m.n) { for (unsigned i = m.kiri; i < m.kiri + m.n; i++) { const Tri &q3 = S[i]; V e1 = q3.b - q3.a, e2 = q3.c - q3.a, P = cross(d, e2); float D = dot(e1, P); if (fabsf(D) < 1e-12f) continue; float f = 1 / D; V w = o - q3.a; float u = dot(w, P) * f; if (u < 0 || u > 1) continue; V Q = cross(w, e1); float v = dot(d, Q) * f; if (v < 0 || u + v > 1) continue; float z = dot(e2, Q) * f; if (z < 1e-3f || z >= t) continue;
        if (q3.f & 25 && q() > (q3.f & 16 ? .15f : .5f)) continue; if (bayang) return true; t = z; ada = true; k->t = z; k->i = i; k->balik = D < 0; } if (!p) break; s = T[--p]; continue; }
    float a = kotak(N[m.kiri]), b = kotak(N[m.kiri + 1]); if (a < 1e29f && b < 1e29f) { if (a < b) { T[p++] = m.kiri + 1; s = m.kiri; } else { T[p++] = m.kiri; s = m.kiri + 1; } } else if (a < 1e29f) s = m.kiri; else if (b < 1e29f) s = m.kiri + 1; else { if (!p) break; s = T[--p]; } }
  return ada; }

static V langit(V d) { float a = (atan2f(d.z, d.x) / (2 * PI) + .5f) * 32 - .5f, e = (asinf(max(-1.f, min(1.f, d.y))) / PI + .5f) * 16 - .5f; int i = floorf(a), j = max(0, min(14, (int)floorf(e))); float u = a - i, v = max(0.f, min(1.f, e - j)); int i0 = (i + 32) % 32, i1 = (i + 33) % 32; float o[3]; for (int k = 0; k < 3; k++) o[k] = (L0[j][i0][k] * (1 - u) + L0[j][i1][k] * u) * (1 - v) + (L0[j + 1][i0][k] * (1 - u) + L0[j + 1][i1][k] * u) * v; return {o[0], o[1], o[2]}; }
static V E6[6], EATAS; static const V A6[6] = {{1, 0, 0}, {-1, 0, 0}, {0, 0, 1}, {0, 0, -1}, {0, 1, 0}, {0, -1, 0}};
static V eBuka(V n) { return E6[n.x > 0 ? 0 : 1] * (n.x * n.x) + E6[n.z > 0 ? 2 : 3] * (n.z * n.z) + E6[n.y > 0 ? 4 : 5] * (n.y * n.y); }
// kisi ruang yang sudah jadi (putaran sebelumnya) memberi cahaya langit di titik pantul
static struct { float x0, z0, lx, lz; int nx = 0, nz, ny; vector<float> d; } G; static const float TB = 4.f, TR = 1.3f; // tinggi lapis k = TB * (TR^(k + .5) - 1)
static float lapis(float y) { return logf(max(0.f, y) / TB + 1) / logf(TR); } static float tinggi(float k) { return TB * (powf(TR, k) - 1); }
static float terang(V v) { return v.x * .2126f + v.y * .7152f + v.z * .0722f; }
static void ambil(V p, float *o) { float x = (p.x - G.x0) / G.lx * G.nx - .5f, z = (p.z - G.z0) / G.lz * G.nz - .5f, y = lapis(p.y) - .5f; auto J = [](float &v, int n) { v = max(0.f, min(n - 1.001f, v)); int i = v; v -= i; return i; }; int i = J(x, G.nx), j = J(z, G.nz), k = J(y, G.ny); for (int c = 0; c < 8; c++) o[c] = 0; for (int q = 0; q < 8; q++) { float w = (q & 1 ? x : 1 - x) * (q & 2 ? z : 1 - z) * (q & 4 ? y : 1 - y); const float *s = &G.d[(((size_t)(k + (q >> 2)) * G.nz + j + (q >> 1 & 1)) * G.nx + i + (q & 1)) * 8]; for (int c = 0; c < 8; c++) o[c] += s[c] * w; } }
static V nisbah(V p, V n) { if (!G.nx) return {.6f, .6f, .6f}; float o[8]; ambil(p + n * 1.2f, o); float l = o[n.x > 0 ? 0 : 1] * n.x * n.x + o[n.z > 0 ? 2 : 3] * n.z * n.z + o[n.y > 0 ? 4 : 5] * n.y * n.y; V t{o[6], 1, o[7]}; t.y = (1 - .2126f * t.x - .0722f * t.z) / .7152f; return t * l; }
static V pancar(V p, V n, V al, bool daun, Acak &q) { // cahaya yang dipantulkan titik ini
  V E = eBuka(n) * nisbah(p, n); float c = daun ? .42f : dot(n, SURYA); if (c > 0 && !tembak(p + n * .02f, SURYA, 900, q, nullptr, true)) E = E + TERANG * c; return al * E * (1 / PI); }
static bool dalam; // sinar terakhir mengenai sisi dalam dinding
static V cahaya(V o, V d, Acak &q, bool *di = nullptr) { Kena k; if (!tembak(o, d, 1200, q, &k, false)) { if (d.y >= 0) return langit(d); return V{.17f, .16f, .10f} * (EATAS + TERANG * SURYA.y) * (.85f / PI); }
  const Tri &t = S[k.i]; V n = satu(cross(t.b - t.a, t.c - t.a)); if (dot(n, d) > 0) { n = n * -1; if (di && !(t.f & 7)) *di = true; } V al{t.w[0] / 255.f, t.w[1] / 255.f, t.w[2] / 255.f}; al = al * al; if (t.f & 1) al = {.055f, .085f, .028f}; return pancar(o + d * k.t, n, al, t.f & 1, q); }
static void bagi(size_t n, size_t potong, function<void(size_t, size_t)> f, const char *nama) { atomic<size_t> i{0}; auto t0 = chrono::steady_clock::now(); vector<thread> T; for (int k = 0; k < INTI; k++) T.emplace_back([&] { for (;;) { size_t a = i.fetch_add(potong); if (a >= n) return; f(a, min(n, a + potong)); } }); for (auto &t : T) t.join(); fprintf(stderr, "%s selesai %.0f dtk\n", nama, chrono::duration<double>(chrono::steady_clock::now() - t0).count()); }
static void simpan(string f, const vector<float> &d) { FILE *h = fopen(f.c_str(), "wb"); fwrite(d.data(), 4, d.size(), h); fclose(h); }
static void lengkung(V n, V &a, V &b) { a = satu(fabsf(n.y) < .9f ? cross({0, 1, 0}, n) : cross({1, 0, 0}, n)); b = cross(n, a); }
// cahaya rata-rata di setengah bola (berbobot kosinus), nisbah terhadap langit terbuka
static V setengah(V p, V n, int M, int putar, int dari, Acak &q) { V a, b; lengkung(n, a, b); V s{0, 0, 0}; for (int i = 0; i < M; i++) { int k = i * dari + putar; float u = (k + q()) / (M * dari), f = k * 2.3999632f + q() * .1f, r = sqrtf(u); s = s + cahaya(p, a * (cosf(f) * r) + b * (sinf(f) * r) + n * sqrtf(1 - u), q); } s = s * (PI / M); V e = eBuka(n); return {s.x / e.x, s.y / e.y, s.z / e.z}; }
// saringan sepadan: rata-rata tetangga yang nilainya mirip, membuang sisa undian tanpa melunturkan tepi
static void saring(vector<float> &d, int w, int h, int c, int r, float beda) { vector<float> o(d.size()); bagi(h, 16, [&](size_t a, size_t b) { for (size_t y = a; y < b; y++) for (int x = 0; x < w; x++) { const float *m = &d[(y * w + x) * c]; float s[3] = {}, W = 0, l = c > 2 ? m[1] : m[0]; for (int j = -r; j <= r; j++) for (int i = -r; i <= r; i++) { int X = x + i, Y = (int)y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const float *q = &d[((size_t)Y * w + X) * c]; float e = ((c > 2 ? q[1] : q[0]) - l) / beda, g = expf(-e * e - (i * i + j * j) * .9f / (r * r)); W += g; for (int k = 0; k < c; k++) s[k] += q[k] * g; } for (int k = 0; k < c; k++) o[(y * w + x) * c + k] = s[k] / W; } }, "saring"); d.swap(o); }

static void ruang(string dir, vector<float> A) { int nx = A[4], nz = A[5], ny = A[6]; size_t n = (size_t)nx * nz * ny;
  for (int putaran = 0; putaran < 2; putaran++) { int M = putaran ? A[7] : 48; vector<float> d(n * 8); vector<unsigned char> sah(n);
    bagi(n, 512, [&](size_t a, size_t b) { for (size_t i = a; i < b; i++) { int x = i % nx, z = i / nx % nz, y = i / nx / nz; Acak q{(unsigned)(i * 2654435761u) | 1}; for (int k = 0; k < 6; k++) q(); V s[6] = {}, C{0, 0, 0}, T0{0, 0, 0}; int dl = 0; float px = A[0] + (x + .5f) * A[2] / nx, pz = A[1] + (z + .5f) * A[3] / nz, y0 = y ? tinggi(y) : .25f, y1 = tinggi(y + 1), dx = A[2] / nx, dz = A[3] / nz;
        for (int k = 0; k < M; k++) { float h = 1 - 2 * (k + q()) / M, f = k * 2.3999632f + q() * .2f, r = sqrtf(max(0.f, 1 - h * h)); V D{cosf(f) * r, h, sinf(f) * r}; V o{px + (q() - .5f) * dx * .7f, y0 + (y1 - y0) * (.2f + .6f * q()), pz + (q() - .5f) * dz * .7f}; bool di = false; V c = cahaya(o, D, q, &di); if (di) { dl++; continue; } for (int e = 0; e < 6; e++) { float w = dot(D, A6[e]); if (w > 0) s[e] = s[e] + c * w; } }
        sah[i] = dl < M * .28f; float *o = &d[i * 8]; int m = max(1, M - dl); V bahan{0, 0, 0}, buka{0, 0, 0}; for (int e = 0; e < 6; e++) { s[e] = s[e] * (4 * PI / m); o[e] = terang(s[e]) / terang(E6[e]); if (e != 4) { bahan = bahan + s[e]; buka = buka + E6[e]; } }
        V t{bahan.x / buka.x, bahan.y / buka.y, bahan.z / buka.z}; float l = terang(t) + .03f; o[6] = min(2.f, (t.x + .03f) / l); o[7] = min(2.f, (t.z + .03f) / l); /* tempat yang nyaris gelap tidak punya warna: pantulannya mendekati netral */ } }, "ruang");
    // sel di dalam gedung diisi dari tetangga luarnya, supaya dinding tidak ikut gelap
    size_t kosong = 0; for (auto v : sah) kosong += !v; for (int u = 0; u < 12; u++) { vector<unsigned char> s2 = sah; for (size_t i = 0; i < n; i++) if (!sah[i]) { int x = i % nx, z = i / nx % nz, y = i / nx / nz; float s[8] = {}, W = 0; for (int c = 0; c < 27; c++) { int X = x + c % 3 - 1, Z = z + c / 3 % 3 - 1, Y = y + c / 9 - 1; if (X < 0 || Z < 0 || Y < 0 || X >= nx || Z >= nz || Y >= ny) continue; size_t j = ((size_t)Y * nz + Z) * nx + X; if (!sah[j]) continue; float w = Y == y ? 1 : .15f; W += w; for (int k = 0; k < 8; k++) s[k] += d[j * 8 + k] * w; } if (W > 0) { for (int k = 0; k < 8; k++) d[i * 8 + k] = s[k] / W; s2[i] = 1; } } sah.swap(s2); }
    for (size_t i = 0; i < n; i++) if (!sah[i]) { for (int k = 0; k < 6; k++) d[i * 8 + k] = .3f; d[i * 8 + 6] = d[i * 8 + 7] = 1; }
    G.x0 = A[0]; G.z0 = A[1]; G.lx = A[2]; G.lz = A[3]; G.nx = nx; G.nz = nz; G.ny = ny; G.d = d; fprintf(stderr, "putaran %d, di dalam gedung %.1f%%\n", putaran, 100. * kosong / n); simpan(dir + "/ruang.f32", d); } }
// letak tanah: turun dari 1,3 m sampai lantai
static float lantai(float x, float z, Acak &q) { float y = 1.3f; for (int i = 0; i < 12; i++) { Kena k; if (!tembak({x, y, z}, {0, -1, 0}, 9, q, &k, false)) return 0; y -= k.t; const Tri &t = S[k.i]; V n = cross(t.b - t.a, t.c - t.a); if (t.f & 4 || (y < .75f && !(t.f & 1) && fabsf(n.y) > .9f * sqrtf(dot(n, n)))) return y; /* pelat, kanstin, dan setapak yang bukan bagian lantai besar juga dihitung */ y -= .002f; } return 0; }
static void datar(string dir, string nama, vector<float> A) { int w = A[4], h = A[5], M = A[6]; vector<float> d((size_t)w * h * 3);
  bagi(h, 2, [&](size_t a, size_t b) { for (size_t j = a; j < b; j++) for (int i = 0; i < w; i++) { Acak q{(unsigned)((j * w + i) * 2654435761u) | 1}; for (int k = 0; k < 6; k++) q(); float x = A[0] + (i + .5f) * A[2] / w, z = A[1] + (j + .5f) * A[3] / h; float y = lantai(x, z, q); V v = setengah({x, y + .012f, z}, {0, 1, 0}, M, (i & 3) * 4 + (j & 3), 16, q); float *o = &d[(j * w + i) * 3]; o[0] = min(v.x, 1.6f); o[1] = min(v.y, 1.6f); o[2] = min(v.z, 1.6f); } }, nama.c_str());
  saring(d, w, h, 3, 2, .10f); saring(d, w, h, 3, 2, .05f); simpan(dir + "/" + nama + ".f32", d); }
static void titik(string dir, string nama) { FILE *f = fopen((dir + "/" + nama + ".in").c_str(), "rb"); fseek(f, 0, SEEK_END); size_t n = ftell(f) / 24; rewind(f); vector<float> p(n * 6), o(n); if (fread(p.data(), 24, n, f) != n) exit(1); fclose(f); bagi(n, 256, [&](size_t a, size_t b) { for (size_t i = a; i < b; i++) { Acak q{(unsigned)(i * 2654435761u) | 1}; for (int k = 0; k < 6; k++) q(); V P{p[i * 6], p[i * 6 + 1], p[i * 6 + 2]}, D = satu({p[i * 6 + 3], p[i * 6 + 4], p[i * 6 + 5]}); o[i] = terang(setengah(P + D * .03f, D, 128, 0, 1, q)); } }, "titik"); simpan(dir + "/" + nama + ".f32", o); }

int main(int c, char **v) { string dir = v[1]; INTI = atoi(v[3]);
  { FILE *f = fopen(v[2], "rb"); if (fread(L0, 4, 16 * 32 * 3, f) != 16 * 32 * 3) return 1; fclose(f); }
  for (int e = 0; e < 6; e++) { V s{0, 0, 0}; const int M = 40000; for (int i = 0; i < M; i++) { float h = 1 - 2 * (i + .5f) / M, a = i * 2.3999632f, r = sqrtf(1 - h * h); V d{cosf(a) * r, h, sinf(a) * r}; float w = dot(d, A6[e]); if (w > 0) s = s + langit(d) * w; } E6[e] = s * (4 * PI / M); fprintf(stderr, "langit terbuka %d: %.3f %.3f %.3f\n", e, E6[e].x, E6[e].y, E6[e].z); } EATAS = E6[4];
  { FILE *f = fopen((dir + "/segitiga.bin").c_str(), "rb"); fseek(f, 0, SEEK_END); size_t n = ftell(f) / 40; rewind(f); S.resize(n); if (fread(S.data(), 40, n, f) != n) return 1; fclose(f); auto t = chrono::steady_clock::now(); bangun(); fprintf(stderr, "%zu segitiga, %zu simpul, %.1f dtk\n", n, N.size(), chrono::duration<double>(chrono::steady_clock::now() - t).count()); }
  for (int i = 4; i < c; i++) { string s = v[i]; vector<string> P; size_t a = 0, b; while ((b = s.find(',', a)) != string::npos) { P.push_back(s.substr(a, b - a)); a = b + 1; } P.push_back(s.substr(a)); vector<float> A; for (size_t k = P[0].find("ruang") != string::npos ? 1 : 2; k < P.size(); k++) A.push_back(atof(P[k].c_str()));
    if (P[0] == "ruang") ruang(dir, A); else if (P[0] == "muatruang") { G.x0 = A[0]; G.z0 = A[1]; G.lx = A[2]; G.lz = A[3]; G.nx = A[4]; G.nz = A[5]; G.ny = A[6]; G.d.resize((size_t)G.nx * G.nz * G.ny * 8); FILE *f = fopen((dir + "/ruang.f32").c_str(), "rb"); if (fread(G.d.data(), 4, G.d.size(), f) != G.d.size()) return 1; fclose(f); } else if (P[0] == "datar") datar(dir, P[1], A); else titik(dir, P[1]); }
}
