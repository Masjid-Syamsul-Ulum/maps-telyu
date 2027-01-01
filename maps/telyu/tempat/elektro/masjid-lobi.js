// Lobi di balik pintu kaca gerbang VIP Masjid Syamsul Ulum, dilihat dari luar. Tinggi dan Ultra saja.
//   bahanLobi(T, K)   bahan 'kacalobi'; uv-nya meter dari tengah ambang pintu: x ke utara, y ke atas
// Ruang aslinya sedalam 5,6 m, tetapi di map tempat itu sudah dipakai ruang imam. Jadi lobinya dihitung di dalam kaca:
// tiap titik kaca meneruskan arah pandang ke kotak ruangan, sehingga dindingnya bergeser benar waktu orang berjalan.
// Isinya dari foto 1120: dinding krem, dua lukisan, lampu bulat, tanaman di kanan kiri pintu, lengkungan, dan dinding daun.
import { undi } from '../../perkakas/fasad.js';
import { DALAM } from '../../tampilan/grafis/dalam.js';

// empat gambar 1024 dalam satu lembar: dinding daun dan batu, dinding berlukisan, lantai, tanaman pot
function lembar(T) {
  const n = 1024,
    k = document.createElement('canvas');
  k.width = k.height = 2 * n;
  const g = k.getContext('2d'),
    di = (i, j, lukis) => {
      g.save();
      g.beginPath();
      g.rect(i * n, j * n, n, n);
      g.clip();
      g.translate(i * n, j * n);
      lukis();
      g.restore();
    },
    daun = (x, y, l, a, w) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = w;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(l * 0.5, -l * 0.34, l, 0);
      g.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0);
      g.fill();
      g.restore();
    };
  di(0, 0, () => {
    // 7,4 x 3,3 m: daun di tengah, tiang batu susun di kedua sisinya, lalu dinding krem
    g.fillStyle = '#cfc4a4';
    g.fillRect(0, 0, n, n);
    g.fillStyle = '#16240f';
    g.fillRect(290, 0, 444, n);
    // gambarnya dipendekkan mendatar karena dindingnya lebih lebar daripada tingginya
    g.save();
    g.scale(0.45, 1);
    for (let i = 0; i < 9000; i++) {
      const y = n * undi(i, 602),
        v = 0.5 + 0.8 * undi(i, 603),
        kuning = undi(i, 604) < 0.035 + 0.1 * Math.max(0, Math.sin(y / 120 + 2)) ** 3;
      daun((290 + 444 * undi(i, 601)) / 0.45, y, 22 + 26 * undi(i, 605), 6.28 * undi(i, 606),
        kuning ? `rgb(${190 * v | 0},${176 * v | 0},${70 * v | 0})` : `rgb(${52 * v | 0},${104 * v | 0},${38 * v | 0})`); // prettier-ignore
    }
    g.restore();
    for (const [a, b] of [
      [150, 290],
      [734, 874],
    ]) {
      g.fillStyle = '#37312c';
      g.fillRect(a, 0, b - a, n);
      for (let y = 0, j = 0; y < n; j++) {
        const h = 9 + 12 * undi(j, a, 607);
        for (let x = a - 30 * undi(j, a, 608); x < b;) {
          const l = 24 + 44 * undi(x, j, 609),
            v = 0.65 + 0.6 * undi(j, x, 610),
            p = Math.max(a, x);
          g.fillStyle = `rgb(${(118 * v) | 0},${(104 * v) | 0},${(91 * v) | 0})`;
          g.fillRect(p, y, Math.min(b, x + l - 2) - p, h - 2);
          x += l;
        }
        y += h;
      }
    }
  });
  di(1, 0, () => {
    // 2,9 x 2,85 m: dinding krem dengan satu lukisan pemandangan berbingkai cokelat tua
    g.fillStyle = '#d8cda9';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(${undi(i, 611) < 0.5 ? '120,105,70' : '255,250,230'},.05)`;
      g.fillRect(n * undi(i, 612), n * undi(i, 613), 6, 2);
    }
    const [x, y, l, h] = [330, 330, 350, 250];
    g.fillStyle = 'rgba(70,55,30,.35)';
    g.fillRect(x - 14, y + 8, l + 44, h + 38);
    g.fillStyle = '#2f1d13';
    g.fillRect(x - 20, y - 20, l + 40, h + 40);
    g.fillStyle = '#6b4a2e';
    g.fillRect(x - 6, y - 6, l + 12, h + 12);
    g.save();
    g.beginPath();
    g.rect(x, y, l, h);
    g.clip();
    const c = g.createLinearGradient(0, y, 0, y + h);
    c.addColorStop(0, '#8f9c9e');
    c.addColorStop(0.5, '#b0aa8d');
    c.addColorStop(1, '#4b4a38');
    g.fillStyle = c;
    g.fillRect(x, y, l, h);
    for (let b = 0; b < 4; b++) {
      g.fillStyle = ['#6d7c7c', '#55674f', '#3b4b33', '#2b3423'][b];
      g.beginPath();
      g.moveTo(x, y + h);
      for (let i = 0; i <= 20; i++)
        g.lineTo(x + (l * i) / 20, y + h * (0.42 + 0.13 * b) - 26 * undi(i >> 1, b, 614) - 7 * undi(i, b, 615));
      g.lineTo(x + l, y + h);
      g.fill();
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${undi(i, 616) < 0.5 ? '30,40,24' : '170,160,110'},.28)`;
      g.fillRect(x + l * undi(i, 617), y + h * (0.55 + 0.45 * undi(i, 618)), 9 * undi(i, 619), 3);
    }
    g.restore();
  });
  di(0, 1, () => {
    // lantai 2 x 2 m: separuh ubin gelap, separuh rumput sintetis
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 2; i++) {
        const v = 84 + 22 * undi(i, j, 620);
        g.fillStyle = `rgb(${v | 0},${(v * 0.93) | 0},${(v * 0.86) | 0})`;
        g.fillRect(i * 256, j * 256, 254, 254);
        for (let q = 0; q < 60; q++) {
          g.fillStyle = `rgba(${undi(q, i, j) < 0.5 ? '200,190,175' : '30,24,20'},.16)`;
          g.fillRect(i * 256 + 200 * undi(q, j, 621), j * 256 + 250 * undi(q, i, 622), 54, 3);
        }
      }
    g.fillStyle = '#2f6a22';
    g.fillRect(512, 0, 512, n);
    for (let i = 0; i < 9000; i++) {
      const v = 0.6 + 0.8 * undi(i, 623);
      g.fillStyle = `rgb(${(58 * v) | 0},${(128 * v) | 0},${(44 * v) | 0})`;
      g.fillRect(512 + 510 * undi(i, 624), n * undi(i, 625), 2, 7);
    }
  });
  di(1, 1, () => {
    // tanaman berdaun panjang dalam pot putih, latarnya bening
    g.clearRect(0, 0, n, n);
    for (let i = 0; i < 150; i++) {
      const a = -Math.PI / 2 + 2.5 * (undi(i, 626) - 0.5),
        r = 150 + 250 * undi(i, 627),
        v = 0.45 + 0.75 * undi(i, 628);
      g.strokeStyle = '#26361b';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(512, 720);
      g.quadraticCurveTo(
        512 + 0.3 * r * Math.cos(a),
        720 + r * Math.sin(a),
        512 + r * Math.cos(a),
        720 + r * Math.sin(a) * 0.95,
      );
      g.stroke();
      daun(512 + r * Math.cos(a), 720 + r * Math.sin(a) * 0.95, 100 + 110 * undi(i, 629), a + 1.3 * (undi(i, 630) - 0.5),
        `rgb(${58 * v | 0},${104 * v | 0},${44 * v | 0})`); // prettier-ignore
    }
    g.fillStyle = '#cfcbc0';
    g.beginPath();
    g.moveTo(390, 720);
    g.lineTo(634, 720);
    g.lineTo(596, n);
    g.lineTo(428, n);
    g.fill();
    g.fillStyle = 'rgba(70,64,54,.35)';
    g.fillRect(560, 724, 50, 300);
  });
  const t = new T.CanvasTexture(k);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const GLSL = `
uniform sampler2D lobiT;
// gambar q (kolom, baris) di titik e (0..1, y dari bawah). Tingkat kaburnya dari jarak, supaya sudut ruangan tidak bergaris
vec4 lobiAmbil( vec2 q, vec2 e, float l ) {
  e = clamp( e, .004, .996 );
  return textureLod( lobiT, vec2( ( q.x + e.x ) * .5, ( 1.0 - q.y + e.y ) * .5 ), l );
}
float lobiPojok( float a ) { return .62 + .38 * smoothstep( 0.0, .55, a ); }
// pantulan kebun di seberang gerbang: tajuk pohon gelap, langit menembus di selanya, tanah merah di bawah
vec3 lobiPantul( vec3 d, vec2 m ) {
  vec2 e = ( m + d.xy / max( d.z, .15 ) * 14.0 ) / 14.0;
  float a = lobiAmbil( vec2( 0.0 ), vec2( .3 + fract( e.x * .6 ) * .4, fract( e.y * .5 ) ), 4.0 ).g;
  float b = lobiAmbil( vec2( 0.0 ), vec2( .3 + fract( e.x * 1.7 + .3 ) * .4, fract( e.y * 1.3 ) ), 3.0 ).g;
  float sela = smoothstep( .1, .17, a * .6 + b * .4 + e.y * .05 );
  float batang = smoothstep( .06, .03, abs( fract( e.x * 1.3 + .04 * sin( e.y * 5.0 ) ) - .5 ) ) * step( e.y, .6 );
  vec3 tajuk = mix( vec3( .05, .08, .03 ), vec3( .75, .9, 1.0 ), sela * smoothstep( .05, .5, e.y ) );
  return mix( mix( vec3( .16, .09, .06 ), tajuk, smoothstep( -.02, .08, e.y ) ), vec3( .03, .025, .02 ), batang * .8 );
}
vec3 lobiLihat( vec2 m, vec3 d ) {
  const float W = 1.75, H = 2.85, Z = 2.9, W2 = 3.7, H2 = 3.3, Z2 = 5.6;
  vec3 o = vec3( m, 0.0 ), krem = vec3( .66, .58, .39 );
  d.z = max( d.z, .02 );
  d.x += abs( d.x ) < 1e-4 ? 1e-4 : 0.0;
  d.y += abs( d.y ) < 1e-4 ? 1e-4 : 0.0;
  float kabur = log2( max( 1.0, fwidth( m.x ) * 300.0 ) );
  // tanaman di kedua sudut dekat pintu
  for ( int i = 0; i < 2; i ++ ) {
    float s = i == 0 ? -1.0 : 1.0;
    vec3 p = o + d * ( .55 + .1 * s ) / d.z;
    vec2 e = vec2( ( p.x - s * 1.3 ) * s / 1.1 + .5, p.y / 1.15 );
    if ( e.x > 0.0 && e.x < 1.0 && e.y > 0.0 && e.y < 1.0 ) {
      vec4 c = lobiAmbil( vec2( 1.0, 1.0 ), e, kabur );
      if ( c.a > .5 ) return c.rgb * .8;
    }
  }
  vec3 t = vec3( ( ( d.x > 0.0 ? W : -W ) - o.x ) / d.x, ( ( d.y > 0.0 ? H : 0.0 ) - o.y ) / d.y, Z / d.z );
  float k = min( t.x, min( t.y, t.z ) );
  vec3 p = o + d * k, L = p - vec3( 0.0, H - .5, 1.5 );
  // lampu bulat di tengah, ditambah siang yang masuk dari pintu
  float terang = .34 + .62 / ( 1.0 + .7 * dot( L, L ) ) + .3 * exp( -p.z * .9 );
  kabur += log2( 1.0 + k * .35 );
  if ( k == t.x ) {
    vec2 e = vec2( p.z / Z, p.y / H );
    return lobiAmbil( vec2( 1.0, 0.0 ), e, kabur ).rgb * terang * lobiPojok( min( p.y, H - p.y ) ) * lobiPojok( Z - p.z );
  }
  if ( k == t.y ) {
    if ( d.y > 0.0 ) {
      float r = length( p.xz - vec2( 0.0, 1.5 ) );
      return mix( vec3( 1.5, 1.42, 1.2 ), vec3( .7, .66, .52 ) * terang, smoothstep( .25, .28, r ) ) * lobiPojok( W - abs( p.x ) );
    }
    vec3 c = lobiAmbil( vec2( 0.0, 1.0 ), vec2( fract( p.x ) * .5, fract( p.z * .5 ) ), kabur ).rgb;
    return c * terang * lobiPojok( W - abs( p.x ) ) + vec3( .1, .09, .07 ) * exp( -p.z * .8 );
  }
  float x = p.x / 1.5, a = 2.0 + .62 * sqrt( max( 0.0, 1.0 - x * x ) );
  if ( abs( x ) > 1.0 || p.y > a ) return krem * terang * lobiPojok( min( H - p.y, W - abs( p.x ) ) );
  // lewat lengkungan: ruang yang lebih lebar dan lebih terang, di ujungnya dinding daun
  o = p;
  t = vec3( ( ( d.x > 0.0 ? W2 : -W2 ) - o.x ) / d.x, ( ( d.y > 0.0 ? H2 : 0.0 ) - o.y ) / d.y, ( Z2 - Z ) / d.z );
  k = min( t.x, min( t.y, t.z ) );
  p = o + d * k;
  kabur += log2( 1.0 + k * .2 );
  if ( k == t.z ) {
    vec2 e = vec2( p.x / W2 * .5 + .5, p.y / H2 );
    return lobiAmbil( vec2( 0.0 ), e, kabur ).rgb * ( .6 + .5 * p.y / H2 ) * lobiPojok( p.y );
  }
  if ( k == t.y ) {
    if ( d.y > 0.0 ) return vec3( .3, .13, .07 );
    return lobiAmbil( vec2( 0.0, 1.0 ), vec2( .5 + fract( p.x ) * .5, fract( p.z * .5 ) ), kabur ).rgb * .75 * lobiPojok( Z2 - p.z );
  }
  return krem * .95;
}`;

export function bahanLobi(T, K) {
  const m = new T.MeshStandardMaterial({ color: 0x050505, roughness: 0.04, metalness: 0 });
  m.defines = { ...m.defines, USE_UV: '', GF_MULUS: '' };
  const gambar = { value: null };
  m.onBeforeCompile = s => {
    gambar.value ||= lembar(T);
    s.uniforms.lobiT = gambar;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
        vec3 w = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
        vec3 d = normalize( vec3( dot( w.xz, vec2( ${DALAM.U} ) ), w.y, dot( w.xz, vec2( ${DALAM.T} ) ) ) );
        float tipis = pow( 1.0 - max( d.z, 0.0 ), 4.0 );
        totalEmissiveRadiance += lobiLihat( vUv, d ) * .36 * ( 1.0 - .6 * tipis ) + lobiPantul( d, vUv ) * ( .2 + .6 * tipis );
      }`,
    );
  };
  m.customProgramCacheKey = () => 'lobivip3';
  K.BAHAN.kacalobi = ['kacalobi', m, 1];
}
