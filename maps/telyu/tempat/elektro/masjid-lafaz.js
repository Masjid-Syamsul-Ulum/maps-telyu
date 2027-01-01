// Lafaz Allah dan Muhammad dari kuningan di dinding kiblat Masjid Syamsul Ulum, masing-masing di dalam cincin.
//   garisLafaz(nama, halus)   daftar { tepi, lubang } tiap potongannya; nama = 'allah' atau 'muhammad'
//   gambarLafaz(T, { nama, titik, pasang, halus, sisi })
//     titik(x, y, e)          letak: x ke kanan dan y ke atas dalam satuan jari-jari cincin, e = 0 di dinding, 1 di muka depan
//     pasang(P, N, terang, M) memasang satu bidang: N arahnya (x, y, ke luar), terang dan M (arah) untuk tiap sudut
// Garisnya dijiplak dari foto kedua lafaznya, termasuk duri kecil di tepi kanan alif dan lam, jadi jangan "dirapikan".
// Garis bawah gelap di foto adalah sisi tebalnya, bukan hurufnya. Fotonya tidak disimpan di repo ini.

// titik di gambar jiplakan; | menandai sudut tajam, di antaranya garis lengkung. Potongan yang ditulis belakangan ada di atas
const JIPLAK = {
  muhammad: {
    pusat: [319, 305],
    jari: [293, 285],
    potong: [
      // mim dan ha; ujung ekornya lewat di belakang dal
      {
        tepi: `430,163 450,165 475,168 500,175 | 523,187 517,203 | 506,222 480,224 455,229 425,240 400,250 375,265 |
          357,287 400,289 450,291 | 497,292 | 489,316 462,322 440,333 418,347 398,366 382,383 370,398 | 361,417 | 343,404
          352,385 365,365 385,345 400,330 | 415,319 385,315 350,313 | 313,312 325,292 340,275 360,257 380,241 405,225 |
          428,211 418,204 412,191 416,180`,
        lubang: '437,183 455,182 478,185 | 492,192 475,196 458,203 | 446,205 440,196',
      },
      // dal yang memanjang dan lengkung di kirinya
      {
        tepi: `185,188 200,194 220,206 240,224 258,246 275,273 290,303 303,338 318,368 340,402 360,418 368,427 385,432
          410,434 | 430,434 422,456 | 413,478 398,480 385,475 365,463 345,447 330,428 310,400 290,370 278,343 | 266,319
          255,330 240,350 222,377 200,400 175,418 150,427 130,427 115,417 108,400 109,380 113,362 121,338 | 130,324
          133,333 130,350 130,368 134,380 143,388 155,389 175,382 200,366 225,342 245,318 | 258,303 250,290 237,270
          220,252 200,240 185,234 | 170,232 177,209`,
      },
      // tasydid
      {
        tepi: `283,127 277,140 276,155 278,168 285,176 293,176 300,172 304,163 303,150 | 301,136 315,131 | 330,127
          330,145 331,157 337,164 344,163 348,156 345,140 | 340,121 | 359,109 366,122 371,140 366,157 357,170 345,178
          330,181 | 316,176 303,185 290,191 275,191 262,182 254,168 255,150 264,138`,
      },
    ],
  },
  allah: {
    pusat: [332, 332],
    jari: [305, 297],
    potong: [
      // garis di bawah, ujung atasnya di belakang lam
      { tepi: '352,447 345,461 332,482 318,502 305,518 295,527 | 281,535 290,522 300,508 312,482 | 321,458' },
      // dua lam dan ha
      {
        tepi: `511,221 521,240 530,262 | 538,277 | 526,273 530,290 530,315 528,340 522,365 508,392 490,413 468,430
          440,441 420,441 405,435 394,420 | 386,407 370,416 350,425 330,434 305,438 280,436 260,426 245,410 238,393
          237,375 242,355 252,336 | 266,317 255,320 243,331 232,347 226,362 221,380 214,398 203,418 193,429 178,435
          165,428 154,414 147,395 147,375 151,355 161,332 172,313 184,297 | 198,286 188,303 178,323 172,345 170,365
          172,380 180,388 190,388 200,379 210,362 222,340 235,322 252,306 272,296 295,291 | 310,290 302,301 293,315
          283,333 275,348 270,365 271,380 280,391 292,400 310,405 330,403 350,397 366,394 380,380 390,362 396,340
          398,315 396,295 | 390,276 405,264 | 431,249 435,270 435,300 434,325 428,348 420,366 | 411,381 420,393
          435,401 455,400 470,394 486,373 495,355 500,335 501,318 497,295 488,270 | 475,245 490,234`,
      },
      // alif
      {
        tepi: `351,141 360,160 366,180 373,205 380,222 | 385,235 376,231 | 368,226 373,245 375,270 377,300 376,330
          372,355 | 366,379 350,382 | 338,386 342,350 344,315 341,280 335,240 327,200 | 318,170 332,157`,
      },
      // tasydid
      {
        tepi: `254,219 248,230 242,239 242,250 248,254 256,252 261,244 262,230 | 263,218 270,215 | 277,219 278,235
          281,243 288,242 295,237 298,226 | 294,211 | 307,197 313,210 314,225 311,238 300,250 288,256 | 273,255
          262,263 250,268 238,265 230,256 229,243 237,232`,
      },
    ],
  },
};

// garis lengkung (Catmull-Rom) di antara sudut tajamnya; halus = banyak ruas di antara dua titik jiplakan
function lengkung(teks, halus) {
  const S = teks.split('|').map(s =>
      s
        .trim()
        .split(/\s+/)
        .map(p => p.split(',').map(Number)),
    ),
    hasil = [];
  S.forEach((s, i) => {
    const P = [...s, S[(i + 1) % S.length][0]];
    for (let k = 0; k < P.length - 1; k++) {
      const [a, b, c, d] = [P[Math.max(0, k - 1)], P[k], P[k + 1], P[Math.min(P.length - 1, k + 2)]];
      for (let j = 0; j < (P.length > 2 ? halus : 1); j++) {
        const t = j / halus,
          titik = [0, 1].map(
            m =>
              b[m] +
              0.5 *
                t *
                (c[m] - a[m] + t * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + t * (3 * b[m] - a[m] - 3 * c[m] + d[m]))),
          );
        // sudut tajam ditandai, supaya arah sisi kedua ruasnya tidak dihaluskan
        hasil.push([...titik, k === 0 && j === 0]);
      }
    }
  });
  return hasil;
}

export function garisLafaz(nama, halus = 3) {
  const { pusat, jari, potong } = JIPLAK[nama],
    satuan = P => P.map(([x, y, tajam]) => [(x - pusat[0]) / jari[0], (pusat[1] - y) / jari[1], tajam]);
  return potong.map(({ tepi, lubang }) => ({
    tepi: satuan(lengkung(tepi, halus)),
    lubang: lubang ? [satuan(lengkung(lubang, halus))] : [],
  }));
}

export function gambarLafaz(T, { nama, titik, pasang, halus = 3, sisi = true }) {
  const geser = nama === 'allah' ? 1.7 : 0,
    // lembar kuningan ditempa tangan: mukanya tidak rata benar, jadi kilapnya berbercak
    arah = (x, y) => [
      0.16 * Math.sin(9 * x + 5 * y + geser) + 0.07 * Math.sin(23 * x - 17 * y),
      0.16 * Math.sin(8 * y - 6 * x + 2 * geser) + 0.07 * Math.sin(19 * y + 21 * x),
      1,
    ],
    terang = (x, y) => 1 + 0.36 * Math.sin(7 * x - 8 * y + geser) + 0.2 * Math.sin(21 * x + 13 * y + geser),
    muka = (P, e) =>
      pasang(
        P.map(([x, y]) => titik(x, y, e)),
        [0, 0, 1],
        P.map(([x, y]) => terang(x, y)),
        P.map(([x, y]) => arah(x, y)),
      );
  const pinggir = (P, e, tanda) => {
    const n = P.length,
      luas = P.reduce((s, a, i) => s + a[0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * a[1], 0),
      k = tanda * Math.sign(luas),
      N = P.map((a, i) => {
        const b = P[(i + 1) % n],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(k * (b[1] - a[1])) / l, (-k * (b[0] - a[0])) / l, 0];
      });
    P.forEach((a, i) => {
      const j = (i + 1) % n,
        b = P[j],
        n0 = a[2] ? N[i] : N[i].map((v, m) => v + N[(i + n - 1) % n][m]),
        n1 = b[2] ? N[i] : N[i].map((v, m) => v + N[j][m]);
      pasang(
        [titik(a[0], a[1], 0), titik(b[0], b[1], 0), titik(b[0], b[1], e), titik(a[0], a[1], e)],
        N[i],
        [0.45, 0.45, 0.75, 0.75],
        [n0, n1, n1, n0],
      );
    });
  };
  garisLafaz(nama, halus).forEach(({ tepi, lubang }, i) => {
    // potongan yang bertumpuk beda tinggi sedikit, supaya mukanya tidak berkedip
    const e = 0.94 + 0.03 * i,
      titik2 = P => P.map(p => new T.Vector2(p[0], p[1])),
      semua = [tepi, ...lubang].flat();
    for (const f of T.ShapeUtils.triangulateShape(titik2(tepi), lubang.map(titik2)))
      muka(
        f.map(k => semua[k]),
        e,
      );
    if (sisi) {
      pinggir(tepi, e, 1);
      for (const l of lubang) pinggir(l, e, -1);
    }
  });
  // cincin: lebarnya sepersepuluh jari-jari
  const n = 24 * halus,
    ling = r =>
      Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)]),
    [L, D] = [ling(1), ling(0.9)];
  for (let i = 0; i < n; i++) muka([L[i], L[(i + 1) % n], D[(i + 1) % n], D[i]], 1);
  if (sisi) {
    pinggir(L, 1, 1);
    pinggir(D, 1, -1);
  }
}
