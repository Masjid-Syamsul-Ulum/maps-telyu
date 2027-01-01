// Sekat kayu berkaca Masjid Syamsul Ulum untuk Tinggi dan Ultra: di garis tiang antara ruang salat dan selasar, dan di tepi balkon.
//   bahanSekat(T, K)   kaca bening dan anyaman kisi; dipanggil bahanSalat di masjid-salat.js
//   const Z = sekat({ F, LT, R, sisi, kotakS, bidang, rona });  Z.bawah('U' | 'S' | 'T'), Z.atas('U' | 'S')
// Susunan petaknya disalin per bentang dari foto: P 930 dan 940, A 968, B 966, ATAS 956, 996, dan 1004. Bentang yang tidak terfoto dari
// dekat memakai susunan P, yang di foto 956 dan 960 terlihat berulang.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';

// anyaman kayu berlubang segi delapan: dua arah miring di atas dua arah tegak lurus
function anyaman(T) {
  const n = 256,
    k = document.createElement('canvas');
  k.width = k.height = n;
  const g = k.getContext('2d'),
    garis = (a, b, c, d, w, l) => {
      g.strokeStyle = w;
      g.lineWidth = l;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    };
  for (const [w, l, o] of [
    ['#8f8480', 21, 0],
    ['#d8cdc6', 11, -3],
  ])
    for (const p of [0, n / 2, n]) {
      garis(p + o, 0, p + o, n, w, l);
      garis(0, p + o, n, p + o, w, l);
    }
  for (const [w, l, o] of [
    ['#a3958f', 25, 0],
    ['#fff4ec', 14, -4],
  ])
    for (const p of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) {
      garis(p * n + n / 4 + o, 0, (p + 1) * n + n / 4 + o, n, w, l);
      garis(p * n + n / 4 + o, n, (p + 1) * n + n / 4 + o, 0, w, l);
    }
  const t = new T.CanvasTexture(k);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

// pantulan di kaca sekat: arah pantulnya dijatuhkan ke kotak ruangan. Dari ruang salat yang terpantul jendela atas, sekat di
// seberang, dan lampu; dari selasar yang terpantul bukaan ke halaman (foto 930, 940, dan 996)
const PANTUL = `
vec3 sekatPantul( vec3 p, vec3 r ) {
  bool dalam = abs( p.x ) < 13.65 && p.z < 13.65;
  vec2 a = dalam ? vec2( -13.6, -11.3 ) : vec2( -16.75, -11.0 ), b = dalam ? vec2( 13.6 ) : vec2( 16.75 );
  vec2 j = vec2( ( r.x > 0.0 ? b.x : a.x ) - p.x, ( r.z > 0.0 ? b.y : a.y ) - p.z ) / ( abs( r.xz ) + 1e-4 ) * sign( r.xz );
  float k = min( j.x, j.y ), atas = dalam ? 9.0 : 4.05;
  vec3 q = p + r * k;
  float s = j.x < j.y ? q.z : q.x;
  if ( q.y > atas || q.y < 1.0 ) {
    k = ( ( r.y > 0.0 ? atas : 1.0 ) - p.y ) / r.y;
    q = p + r * k;
    if ( r.y < 0.0 ) return dalam ? vec3( .16, .07, .035 ) : vec3( .05 );
    // lampu di plafon
    vec2 l = ( fract( q.xz / 5.4 ) - .5 ) * 5.4;
    return vec3( .1, .035, .018 ) + vec3( 3.2 ) * smoothstep( .2, .1, length( l ) );
  }
  if ( ! dalam ) {
    return mix( vec3( .2, .19, .17 ), vec3( .85, .95, .88 ), step( 2.05, q.y ) * step( q.y, 3.75 ) * step( .3, 2.75 - abs( fract( s / 5.5 ) - .5 ) * 5.5 ) );
  }
  float palang = smoothstep( .03, .05, abs( fract( s / .55 ) - .5 ) * .55 );
  if ( q.y > 8.3 ) return mix( vec3( .2 ), vec3( 1.9, 2.0, 2.05 ), palang );
  if ( j.y < j.x && r.z < 0.0 ) return vec3( .5, .48, .43 ); // dinding kiblat
  if ( q.y > 4.06 && q.y < 4.8 ) return vec3( .5, .48, .43 );
  // petak kaca sekat di seberang, lebar dan terangnya tidak sama
  float n = floor( s / .9 ), c = fract( sin( n * 41.3 + floor( q.y / .75 ) * 17.7 ) * 4375.5 );
  float kusen = smoothstep( .03, .05, abs( fract( s / .9 ) - .5 ) * .9 ) * smoothstep( .03, .05, abs( fract( q.y / .75 ) - .5 ) * .75 );
  return mix( vec3( .05, .03, .02 ), vec3( .75, .85, .78 ) * ( q.y < 2.0 ? .15 : .35 + c ), kusen );
}`;

export function bahanSekat(T, K) {
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...o });
  K.BAHAN.kisikayu = ['kisikayu', bahanDalam(T, std({ map: anyaman(T), alphaTest: 0.45, roughness: 0.5 })), 0.22];
  // alat/cahaya.mjs melewatkan mesh ini, karena cahaya menembusnya
  const kaca = bahanDalam(T, std({ roughness: 0.04, transparent: true, opacity: 0.13, depthWrite: false }));
  if (!K.luarSaja) {
    kaca.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PANTUL).replace(
        '#include <opaque_fragment>',
        `#ifdef USE_FOG
        {
          vec3 e = normalize( vFogArah ), n = inverseTransformDirection( normal, viewMatrix ), w = cameraPosition + vFogArah - gfDalamL.xyz;
          // kaca lama tidak rata: pantulannya melengkung sedikit di tiap petak
          n = normalize( n + ( texture2D( gfDerau, w.xy * .31 + w.z * .17 ).xyz - .5 ) * .012 );
          float f = .045 + .7 * pow( 1.0 - min( abs( dot( e, n ) ), 1.0 ), 5.0 ), a = max( .06, f );
          vec3 p = sekatPantul( gfDalamPutar( w ), gfDalamPutar( reflect( e, n ) ) );
          // ditakar ke terang ruangannya, karena pajanan kamera di dalam jauh lebih besar daripada di luar
          outgoingLight = mix( outgoingLight * .5, p * .42, f / a );
          diffuseColor.a = a;
        }
#endif
#include <opaque_fragment>`,
      );
    };
    kaca.customProgramCacheKey = () => 'sekatpantul2';
  }
  K.BAHAN.kacabening = ['kacabening', kaca, 1];
}

// lebar petak, lalu isinya dari bawah ke atas: [sampai tinggi, k kaca | w kisi | p papan]. pintu = pintu geser ganda di petak itu
const P = [
    [0.75, [0.5, 'p'], [0.92, 'w'], [2.3, 'k'], [9, 'k']],
    [1.9, 'pintu', [2.62, 'w'], [9, 'k']],
    [0.8, [0.55, 'p'], [0.95, 'w'], [1.95, 'k'], [2.5, 'w'], [9, 'k']],
    [0.95, [1.15, 'p'], [2.42, 'k'], [9, 'k']],
    [0.68, [1.15, 'p'], [9, 'k']],
  ],
  A = [
    [0.8, [0.75, 'k'], [1.15, 'w'], [2.1, 'k'], [2.55, 'w'], [9, 'k']],
    [1.7, [0.95, 'k'], [2.1, 'k'], [9, 'k']],
    [1.6, [0.7, 'k'], [1.8, 'k'], [2.25, 'w'], [9, 'k']],
    [0.95, [0.42, 'w'], [1.6, 'k'], [2.2, 'w'], [9, 'k']],
  ],
  B = [
    [0.75, [2.15, 'k'], [9, 'k']],
    [1.0, [1.2, 'k'], [2.25, 'w'], [9, 'k']],
    [0.6, [1.5, 'k'], [9, 'k']],
    [1.9, 'pintu', [2.62, 'w'], [9, 'k']],
    [0.83, [0.42, 'w'], [2.0, 'k'], [2.45, 'w'], [9, 'k']],
  ],
  ATAS = [
    [0.75, [0.55, 'k'], [1.45, 'k'], [9, 'k']],
    [0.7, [0.55, 'k'], [1.55, 'k'], [1.98, 'w'], [9, 'k']],
    [0.95, [1.0, 'k'], [2.15, 'k'], [9, 'k']],
    [0.75, [0.55, 'k'], [1.3, 'k'], [1.72, 'w'], [9, 'k']],
    [0.7, [1.0, 'k'], [1.9, 'k'], [9, 'k']],
    [0.75, [0.42, 'w'], [1.5, 'k'], [9, 'k']],
    [0.5, [0.8, 'k'], [2.05, 'k'], [9, 'k']],
  ],
  // gambar kayunya sangat merah, sedangkan kusen di foto 930, 940, dan 996 cokelat hangat: hijau dan birunya dinaikkan
  KUSEN = [0.62, 0.74, 1.35],
  PAPAN = [0.98, 1.3, 1.7];

export function sekat({ LT, R, sisi, kotakS, bidang, rona }) {
  // satu bentang dari s = a sampai b. balik = susunannya dibaca dari kanan
  function bentang(q, a, b, pola, { y0, y1, d, balik, buka, benih = 0 }) {
    const kayu = { b: 'kayudalam' },
      total = pola.reduce((v, p) => v + p[0], 0),
      L = (b - a) / total,
      isi = (s0, s1, v0, v1, jenis, D0 = d) => {
        if (v1 - v0 < 0.03) return;
        if (jenis === 'p')
          return kotakS(
            q,
            s0,
            s1,
            D0 - 0.014,
            D0 + 0.014,
            v0,
            v1,
            rona(s0 + benih, v0, d, 0.95).map((v, i) => v * PAPAN[i]),
            kayu,
          );
        // warna kaca dikali terang kayu; dua lapis kisi supaya ada tebalnya
        for (const e of jenis === 'w' ? [-0.009, 0.009] : [0]) {
          const Q = [[s0, v0], [s1, v0], [s1, v1], [s0, v1]]; // prettier-ignore
          bidang(
            Q.map(([s, v]) => q.p(s, D0 + e, v)),
            q.n(0, e > 0 ? 1 : -1, 0),
            jenis === 'w' ? [0.31, 0.175, 0.12] : [0.3, 0.33, 0.32],
            jenis === 'w' ? 'kisikayu' : 'kacabening',
            Q.map(([s, v]) => [s / 0.22, v / 0.22]),
          );
        }
      },
      tegak = (s, v0, v1, l = 0.03, t = 0.055) => kotakS(q, s - l, s + l, d - t, d + t, v0, v1, KUSEN, kayu),
      datar = (s0, s1, v, h = 0.028, t = 0.045) =>
        kotakS(q, s0, s1, d - t, d + t, v - h, v + h, KUSEN, { ...kayu, serat: 's' }),
      // daun pintu geser: kisi di bawah, kaca di atas, di depan garis sekat
      daun = (s0, s1, e) => {
        const D0 = d + e,
          v1 = y0 + 2.16,
          bingkai = (a0, a1, b0, b1) => kotakS(q, a0, a1, D0 - 0.022, D0 + 0.022, b0, b1, [0.56, 0.66, 1.2], kayu);
        for (const s of [s0 + 0.045, s1 - 0.045]) bingkai(s - 0.045, s + 0.045, y0 + 0.02, v1);
        for (const [v, h] of [
          [0.08, 0.06],
          [0.8, 0.045],
          [2.1, 0.06],
        ])
          bingkai(s0 + 0.09, s1 - 0.09, y0 + v - h, y0 + v + h);
        isi(s0 + 0.09, s1 - 0.09, y0 + 0.14, y0 + 0.755, 'w', D0);
        isi(s0 + 0.09, s1 - 0.09, y0 + 0.845, y0 + 2.04, 'k', D0);
      };
    datar(a, b, y1 - 0.04, 0.04, 0.055);
    let s = a;
    tegak(a + 0.02, y0, y1);
    for (const p of balik ? [...pola].reverse() : pola) {
      const e = s + p[0] * L,
        [s0, s1] = [s + 0.03, e - 0.03];
      tegak(e - (e > b - 0.01 ? 0.02 : 0), y0, y1);
      let v = y0 + 0.05;
      if (p[1] === 'pintu') {
        const m = (s0 + s1) / 2,
          l = m - s0,
          g = buka ? l * 0.92 : 0;
        daun(s0 - g, m - g, g ? 0.075 : -0.02);
        daun(m + g, s1 + g, g ? 0.075 : 0.02);
        v = y0 + 2.2;
        datar(s0, s1, v);
        // papan tebal penutup rel di sisi ruang salat, lebih lebar dari pintunya
        kotakS(q, s0 - 0.75, s1 + 0.75, d - 0.17, d - 0.06, y0 + 2.12, y0 + 2.42, [0.85, 0.95, 1.6], { ...kayu, serat: 's' }); // prettier-ignore
      } else datar(s0, s1, y0 + 0.02, 0.04); // rapat ke lantai, supaya cermin lantai tidak mengintip lewat bawahnya
      for (const [t, jenis] of p.slice(p[1] === 'pintu' ? 2 : 1)) {
        const z = Math.min(y0 + t, y1 - 0.08);
        isi(s0, s1, v + 0.02, z - 0.02, jenis);
        if (z < y1 - 0.1) datar(s0, s1, z);
        v = z;
      }
      s = e;
    }
  }
  const tiang = 0.2;
  return {
    bawah(n) {
      const q = sisi[n],
        // dari s kecil ke besar; di utara fotonya melihat ke barat, jadi susunannya terbalik
        pola = { U: [P, P, P, P], S: [A, B, P, P], T: [P, P, P, P] }[n],
        terbuka = { U: [2], S: [1, 2], T: [1] }[n];
      pola.forEach((p, i) => {
        const a = -11 + 5.5 * i;
        bentang(q, a + tiang, a + 5.5 - tiang, p, {
          y0: LT + 0.02,
          y1: 4.06,
          d: R,
          balik: n === 'U' || (n === 'S' && i === 3),
          buka: terbuka.includes(i),
          benih: i * 7,
        });
      });
    },
    atas(n) {
      for (let i = 0; i < 4; i++) {
        const a = -11 + 5.5 * i;
        bentang(sisi[n], a + tiang, a + 5.5 - tiang, ATAS, {
          y0: 4.8,
          y1: 7.44,
          d: R + 0.15,
          balik: i % 2 > 0,
          benih: i * 5 + 40,
        });
      }
    },
  };
}
