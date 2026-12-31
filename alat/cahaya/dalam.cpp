// Cahaya di dalam Masjid Syamsul Ulum: kisi rapat, enam arah berwarna, dengan pantulan berulang dan lampu.
//   dalam <folder kerja> <langit.bin> <inti> <putaran sinar...>      dipanggil alat/cahaya.mjs; hasilnya dalam.f32
// Memakai pelacak yang sama dengan lacak.cpp. Bedanya: cahaya di titik pantul dibaca dari kisi putaran sebelumnya, jadi
// pantulannya tidak berhenti di dua kali; segitiga bertanda 32 menyala; dan jendela runcing di dinding luar tembus cahaya.
// Angka kotak dan selnya sama dengan DALAM dan SEL di maps/telyu/tampilan/grafis/dalam.js.
#define main lacak_main
#include "lacak.cpp"
#undef main
static const int NU = 141, NT = 111, NY = 28; static const float U0 = -17, U1 = 30, T0 = -19.5f, T1 = 17.5f, Y1 = 9.24f, NYALA = 64;
static const float PX = -675.8f, PZ = 409.5f;
static V keDalam(V p) { float x = p.x - PX, z = p.z - PZ; return {.934f * x + .358f * z, p.y, -.355f * x + .935f * z}; }
static V arahDalam(V d) { return {.934f * d.x + .358f * d.z, d.y, -.355f * d.x + .935f * d.z}; }
static V keDunia(V q) { return {PX + .934f * q.x - .355f * q.z, q.y, PZ + .358f * q.x + .935f * q.z}; }
static V arahDunia(V q) { return {.934f * q.x - .355f * q.z, q.y, .358f * q.x + .935f * q.z}; }
struct Lampu { V a, e1, e2, n, w; float luas; }; static vector<Lampu> LP; static vector<float> KUM; static float TOT;
static vector<V> D6; static bool ADA = false; static V EB[6]; // kisi: iradians mutlak per arah
static V sel(int e, V q) { float x = (q.x - U0) / (U1 - U0) * NU - .5f, z = (q.z - T0) / (T1 - T0) * NT - .5f, y = q.y / Y1 * NY - .5f; auto J = [](float &v, int n) { v = max(0.f, min(n - 1.001f, v)); int i = v; v -= i; return i; }; int i = J(x, NU), j = J(z, NT), k = J(y, NY); V s{0, 0, 0}; for (int c = 0; c < 8; c++) { float w = (c & 1 ? x : 1 - x) * (c & 2 ? z : 1 - z) * (c & 4 ? y : 1 - y); s = s + D6[(((size_t)(e * NY + k + (c >> 2)) * NT + j + (c >> 1 & 1)) * NU + i + (c & 1))] * w; } return s; }
static bool didalam(V q, float t = 0) { return q.x > U0 + t && q.x < U1 - t && q.z > T0 + t && q.z < T1 - t && q.y > 0 && q.y < Y1; }
static V iradians(V q, V n) { return sel(n.x > 0 ? 0 : 1, q) * (n.x * n.x) + sel(n.z > 0 ? 2 : 3, q) * (n.z * n.z) + sel(n.y > 0 ? 4 : 5, q) * (n.y * n.y); }
// lubang jendela runcing di dinding luar balkon (masjid-salat.js: JENDELA)
static bool jendela(V q) { if (fabsf(q.x) < 2.1f && q.y > 1.02f && q.y < 3.97f) for (float t : {-17.f, -17.02f, -17.4f, -17.75f}) if (fabsf(q.z - t) < .004f) return true; /* bukaan ruang imam */ float s; if (fabsf(q.z - 16.6f) < .5f) s = q.x; else if (fabsf(fabsf(q.x) - 16.6f) < .5f) s = q.z; else return false; if (fabsf(s) > 11 || q.y < 5.1f) return false;
  for (float m : {-8.25f, -2.75f, 2.75f, 8.25f}) for (int k = -1; k < 2; k++) { float d = fabsf(s - m - k * 1.45f), l = k ? .4f : .675f, b = k ? 6.1f : 6.6f, p = k ? 6.8f : 7.6f; if (d < l && q.y < b + (p - b) * (1 - d / l)) return true; } return false; }
static bool jalan(V o, V d, float maks, Acak &q, Kena *k) { float lewat = 0; for (int i = 0; i < 6; i++) { if (!tembak(o, d, maks - lewat, q, k, false)) return false; V p = o + d * k->t; if (!(S[k->i].f & 32) && jendela(keDalam(p))) { lewat += k->t; o = p + d * .004f; continue; } k->t += lewat; return true; } return false; }
static bool teduh(V o, V d, float maks, Acak &q) { Kena k; return jalan(o, d, maks, q, &k); }
// tiap lampu (segitiga yang berbagi titik pertama) ditembak sendiri-sendiri, jadi tidak ada bintik karena lampunya kebetulan tidak terundi
static vector<pair<int, int>> LG; static void lampu(V p, V *enam, Acak &q) {
  const V A[6] = {{1, 0, 0}, {-1, 0, 0}, {0, 0, 1}, {0, 0, -1}, {0, 1, 0}, {0, -1, 0}};
  for (auto &g : LG) { float L = 0; for (int i = g.first; i < g.second; i++) L += LP[i].luas; float u = q() * L; int j = g.first; while (j < g.second - 1 && (u -= LP[j].luas) > 0) j++; const Lampu &l = LP[j]; float a = q(), b = q(); if (a + b > 1) { a = 1 - a; b = 1 - b; } V t = l.a + l.e1 * a + l.e2 * b - p; float r2 = max(.03f, dot(t, t)), r = sqrtf(r2); V d = t * (1 / r); float c = -dot(d, l.n); if (c <= 0) continue; V w = l.w * (c * L / r2); if (terang(w) < 2e-4f || teduh(p, d, r - .03f, q)) continue; V D = arahDalam(d); for (int e = 0; e < 6; e++) { float k = dot(D, A[e]); if (k > 0) enam[e] = enam[e] + w * k; } } }
static bool balik_;
static V radians(V o, V d, Acak &q) { Kena k; balik_ = false; if (!jalan(o, d, 900, q, &k)) { if (d.y >= 0) return langit(d); return V{.17f, .16f, .10f} * (EATAS + TERANG * SURYA.y) * (.85f / PI); }
  const Tri &t = S[k.i]; V al{t.w[0] / 255.f, t.w[1] / 255.f, t.w[2] / 255.f}; al = al * al; V n = satu(cross(t.b - t.a, t.c - t.a)); bool b = dot(n, d) > 0; if (t.f & 32) { if (b) return {0, 0, 0}; V w = al * NYALA; return terang(w) > 3.4f ? V{0, 0, 0} : w; /* lampu kecil dihitung langsung di lampu() */ }
  if (b) { n = n * -1; if (!(t.f & 7)) balik_ = true; } V p = o + d * k.t, Q = keDalam(p); if (t.f & 1) al = {.055f, .085f, .028f};
  if (!didalam(Q, .1f)) return pancar(p, n, al, t.f & 1, q);
  V N = arahDalam(n), E = ADA ? iradians(Q + N * .2f, N) : V{0, 0, 0}; float c = dot(n, SURYA); if (c > 0 && !teduh(p + n * .02f, SURYA, 900, q)) E = E + TERANG * c; return al * E * (1 / PI); }
int main(int c, char **v) { string dir = v[1]; INTI = atoi(v[3]); { FILE *f = fopen(v[2], "rb"); if (fread(L0, 4, 16 * 32 * 3, f) != 16 * 32 * 3) return 1; fclose(f); }
  for (int e = 0; e < 6; e++) { V s{0, 0, 0}, s2 = s; const int M = 40000; const V A[6] = {{1, 0, 0}, {-1, 0, 0}, {0, 0, 1}, {0, 0, -1}, {0, 1, 0}, {0, -1, 0}}; for (int i = 0; i < M; i++) { float h = 1 - 2 * (i + .5f) / M, a = i * 2.3999632f, r = sqrtf(1 - h * h); V d{cosf(a) * r, h, sinf(a) * r}; float w = dot(d, A6[e]), w2 = dot(d, arahDunia(A[e])); if (w > 0) s = s + langit(d) * w; if (w2 > 0) s2 = s2 + langit(d) * w2; } E6[e] = s * (4 * PI / M); EB[e] = s2 * (4 * PI / M); } EATAS = E6[4];
  { FILE *f = fopen((dir + "/segitiga.bin").c_str(), "rb"); vector<Tri> B(1 << 16); size_t n; while ((n = fread(B.data(), 40, B.size(), f)) > 0) for (size_t i = 0; i < n; i++) { V q = keDalam(B[i].a); if (fabsf(q.x) < 260 && fabsf(q.z) < 260) S.push_back(B[i]); } fclose(f); }
  { FILE *f = fopen((dir + "/ruang.f32").c_str(), "rb"); if (f) { G.x0 = -680; G.z0 = -214; G.lx = 796; G.lz = 880; G.nx = 398; G.nz = 440; G.ny = 12; G.d.resize((size_t)G.nx * G.nz * G.ny * 8); if (fread(G.d.data(), 4, G.d.size(), f) != G.d.size()) G.nx = 0; fclose(f); } }
  for (const Tri &t : S) if (t.f & 32) { V w{t.w[0] / 255.f, t.w[1] / 255.f, t.w[2] / 255.f}; w = w * w * NYALA; if (terang(w) <= 3.4f) continue; V n = cross(t.b - t.a, t.c - t.a); float l = sqrtf(dot(n, n)); if (l < 1e-9f) continue; LP.push_back({t.a, t.b - t.a, t.c - t.a, n * (1 / l), w, l / 2}); TOT += terang(w) * l / 2; KUM.push_back(TOT); V a = LP.back().a - (LP.size() > 1 ? LP[LP.size() - 2].a : V{1e9, 0, 0}); if (dot(a, a) > 1e-6f) LG.push_back({(int)LP.size() - 1, 0}); LG.back().second = LP.size(); }
  bangun(); fprintf(stderr, "%zu segitiga, %zu lampu, daya %.1f\n", S.size(), LG.size(), TOT);
  const size_t n = (size_t)NU * NT * NY; for (int p = 4; p < c; p++) { int M = atoi(v[p]); vector<V> d(n * 6); vector<unsigned char> sah(n);
    bagi(n, 256, [&](size_t a, size_t b) { static thread_local int x; (void)x; for (size_t i = a; i < b; i++) { int x = i % NU, z = i / NU % NT, y = i / NU / NT; Acak q{(unsigned)((i * 7 + p) * 2654435761u) | 1}; for (int k = 0; k < 6; k++) q(); V s[6] = {}, l[6] = {}; int dl = 0; const V A[6] = {{1, 0, 0}, {-1, 0, 0}, {0, 0, 1}, {0, 0, -1}, {0, 1, 0}, {0, -1, 0}};
        auto titik = [&] { return keDunia({U0 + (x + .15f + .7f * q()) * (U1 - U0) / NU, (y + .15f + .7f * q()) * Y1 / NY, T0 + (z + .15f + .7f * q()) * (T1 - T0) / NT}); }; float put = q() * 6.28f;
        for (int k = 0; k < M; k++) { float h = 1 - 2 * (k + q()) / M, f = k * 2.3999632f + put, r = sqrtf(max(0.f, 1 - h * h)); V D{cosf(f) * r, h, sinf(f) * r}; V w = radians(titik(), arahDunia(D), q); if (balik_) { dl++; continue; } float m = max(w.x, max(w.y, w.z)); if (m > 6) w = w * (6 / m); for (int e = 0; e < 6; e++) { float g = dot(D, A[e]); if (g > 0) s[e] = s[e] + w * g; } }
        float U = U0 + (x + .5f) * (U1 - U0) / NU, Z = T0 + (z + .5f) * (T1 - T0) / NT, Y = (y + .5f) * Y1 / NY;
        // ruang kosong di balik dinding kiblat gelap, jadi tidak boleh ikut mewarnai muka dindingnya
        bool kosong = fabsf(U) < 13.4f && Z > -16.9f && Z < -11.3f && (Y > 4.1f || fabsf(U) > 5);
        // begitu juga rongga di balik panel cembungnya (masjid-salat.js: kiblat)
        for (int e = 0; e < 2; e++) { float a0 = e ? 8.55f : 2.45f, a1 = e ? 13.2f : 7.75f, f = (fabsf(U) - a0) / (a1 - a0); if (f > 0 && f < 1 && Y < 7.5f && Z < -11.2f + .62f * powf(sinf(PI * f), .8f) + .03f && Z > -12) kosong = true; }
        if (fabsf(U) < 2.5f && Y > 4.1f && Y < 8.3f && Z < -10.6f && Z > -16) kosong = true;
        sah[i] = !kosong && dl < M * .3f; if (sah[i]) for (int k = 0; k < 4; k++) lampu(titik(), l, q); for (int e = 0; e < 6; e++) d[(size_t)e * n + i] = s[e] * (4 * PI / max(1, M - dl)) + l[e] * .25f; } }, "dalam");
    // sel yang berada di dalam tembok diisi dari tetangganya
    size_t ks = 0; for (auto q : sah) ks += !q; for (int u = 0; u < 5; u++) { auto s2 = sah; for (size_t i = 0; i < n; i++) if (!sah[i]) { int x = i % NU, z = i / NU % NT, y = i / NU / NT; V s[6] = {}; float W = 0; for (int k = 0; k < 27; k++) { int X = x + k % 3 - 1, Z = z + k / 3 % 3 - 1, Y = y + k / 9 - 1; if (X < 0 || Z < 0 || Y < 0 || X >= NU || Z >= NT || Y >= NY) continue; size_t j = ((size_t)Y * NT + Z) * NU + X; if (!sah[j]) continue; W++; for (int e = 0; e < 6; e++) s[e] = s[e] + d[e * n + j]; } if (W) { for (int e = 0; e < 6; e++) d[e * n + i] = s[e] * (1 / W); s2[i] = 1; } } sah.swap(s2); }
    // sisa undian diratakan dengan tetangga yang terangnya mirip; batas bayangan tetap
    for (int u = 0; u < 4; u++) { vector<V> h(n * 6); bagi(n * 6, 4096, [&](size_t a, size_t b) { for (size_t j = a; j < b; j++) { size_t i = j % n, e = j - i; int x = i % NU, z = i / NU % NT, y = i / NU / NT; float m = terang(d[j]) + .01f, W = 0; V s{0, 0, 0}; for (int k = 0; k < 27; k++) { int X = x + k % 3 - 1, Z = z + k / 3 % 3 - 1, Y = y + k / 9 - 1; if (X < 0 || Z < 0 || Y < 0 || X >= NU || Z >= NT || Y >= NY) continue; V c = d[e + ((size_t)Y * NT + Z) * NU + X]; float g = (terang(c) - m) / (m * .45f), w = expf(-g * g - .35f * (abs(X - x) + abs(Y - y) + abs(Z - z))); s = s + c * w; W += w; } h[j] = s * (1 / W); } }, "saring"); d.swap(h); }
    D6 = d; ADA = true; V m{0, 0, 0}; for (size_t i = 0; i < n; i++) m = m + d[4 * n + i] * (1.f / n); fprintf(stderr, "putaran %d: %d sinar, di tembok %.1f%%, rata-rata %.3f %.3f %.3f\n", p - 3, M, 100. * ks / n, m.x, m.y, m.z); }
  // nisbah terhadap langit terbuka ke arah yang sama, supaya cocok dengan cahaya langit di shader. Yang dekat tepi kotak diratakan sedikit
  vector<float> o(n * 18); for (int e = 0; e < 6; e++) for (size_t i = 0; i < n; i++) { V q = D6[e * n + i]; o[(e * n + i) * 3] = q.x / EB[e].x; o[(e * n + i) * 3 + 1] = q.y / EB[e].y; o[(e * n + i) * 3 + 2] = q.z / EB[e].z; }
  simpan(dir + "/dalam.f32", o); }
