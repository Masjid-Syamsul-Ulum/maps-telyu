// Pilihan kamera untuk pengolahan akhir (pasca.js), hanya dibuat kalau diminta lewat map.gambar(adegan, kamera, opsi):
//   gerak: { benda, kotak: [x, y, setengahPanjang, setengahTinggi, setengahLebar], kuat }   kabur karena gerak
//     kamera; benda di dalam kotak tetap tajam
//   latar: { kuat, jarak }                                                                 latar di belakang jarak
//     itu melembut, untuk gambar yang diam
// Kedalaman dan letak dibaca dengan fungsi DALAM milik pasca.js.
export function lensa(T, { bahan, lukis, wadah, U, DALAM }) {
  const BULAT = `uniform float uF, uJ;
    float bulat( vec2 u ) {
      float z = jauhnya( u );
      return clamp( ( z - uJ - 3.0 ) / ( z + 4.0 ) * 1.25, 0.0, 1.0 ) * uF;
    }`;
  const fokus = { uF: { value: 0 }, uJ: { value: 8 } };
  let mKabur = null,
    mGerak = null,
    mCampur = null,
    kecil = null,
    A = null,
    B = null;
  const lama = new T.Matrix4(),
    kini = new T.Matrix4(),
    geser = new T.Matrix4(),
    tadi = new T.Vector3(1e9, 0, 0);
  function gambar(sumber, k, W, H, { gerak, latar } = {}) {
    // mengembalikan tekstur yang dipakai tahap berikutnya
    let hasil = sumber;
    const baru = () => wadah(W, H);
    kini.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse);
    const loncat = tadi.distanceTo(k.position) > 2.5;
    if (gerak && gerak.kuat > 0 && !loncat) {
      mGerak ||= bahan(
        `${DALAM} uniform sampler2D a;
          uniform mat4 uLama, uBenda;
          uniform vec3 uKotak;
          uniform float uG;
          varying vec2 v;
          void main() {
            vec3 c = textureLod( a, v, 0.0 ).rgb;
            float z = jauhnya( v );
            vec4 p = vec4( letak( v, min( z, 400.0 ) ), 1.0 );
            vec3 m = abs( ( uBenda * p ).xyz );
            if ( any( greaterThan( m, uKotak ) ) ) {
              vec4 l = uLama * p;
              vec2 g = ( v - ( l.xy / l.w * .5 + .5 ) ) * uG;
              float r = length( g * vec2( uTan.x / uTan.y, 1.0 ) );
              g *= min( 1.0, .022 / max( r, 1e-5 ) );
              if ( r > .0008 ) {
                float w = 1.0;
                for ( int i = 1; i < 8; i ++ ) {
                  vec2 u = v + g * ( float( i ) / 7.0 - .5 );
                  float q = step( z * .8, jauhnya( u ) );
                  c += min( textureLod( a, u, 0.0 ).rgb, vec3( 24.0 ) ) * q;
                  w += q;
                }
                c /= w;
              }
            }
            gl_FragColor = vec4( c, 1.0 );
          }`,
        {
          ...U,
          a: { value: null },
          uLama: { value: new T.Matrix4() },
          uBenda: { value: new T.Matrix4() },
          uKotak: { value: new T.Vector3() },
          uG: { value: 0 },
        },
      );
      A ||= baru();
      const u = mGerak.uniforms,
        q = gerak.kotak;
      u.a.value = hasil;
      u.uG.value = gerak.kuat;
      u.uKotak.value.set(q[2], q[3], q[4]);
      u.uLama.value.multiplyMatrices(lama, k.matrixWorld);
      u.uBenda.value
        .copy(gerak.benda.matrixWorld)
        .invert()
        .multiply(k.matrixWorld)
        .premultiply(geser.makeTranslation(-q[0], -q[1], 0));
      lukis(mGerak, A);
      hasil = A.texture;
    }
    lama.copy(kini);
    tadi.copy(k.position);
    if (latar && latar.kuat > 0.01) {
      mKabur ||= bahan(
        `${DALAM} ${BULAT} uniform sampler2D a;
          varying vec2 v;
          void main() {
            float c = bulat( v );
            vec3 s = min( textureLod( a, v, 0.0 ).rgb, vec3( 14.0 ) );
            float w = 1.0;
            if ( c > .02 ) for ( int i = 1; i < 40; i ++ ) {
              float f = float( i ) * 2.39996323, r = sqrt( float( i ) / 40.0 );
              vec2 u = v + vec2( cos( f ) * uTan.y / uTan.x, sin( f ) ) * r * c * .0125;
              float q = smoothstep( 0.0, .3, bulat( u ) );
              s += min( textureLod( a, u, 0.0 ).rgb, vec3( 14.0 ) ) * q;
              w += q;
            }
            gl_FragColor = vec4( s / w, c );
          }`,
        { ...U, ...fokus, a: { value: null } },
      );
      mCampur ||= bahan(
        `uniform sampler2D a, b;
          varying vec2 v;
          void main() {
            vec4 q = textureLod( b, v, 0.0 );
            gl_FragColor = vec4( mix( textureLod( a, v, 0.0 ).rgb, q.rgb, smoothstep( .05, .3, q.a ) ), 1.0 );
          }`,
        { a: { value: null }, b: { value: null } },
      );
      kecil ||= wadah(Math.max(1, W >> 1), Math.max(1, H >> 1));
      B ||= baru();
      fokus.uF.value = latar.kuat;
      fokus.uJ.value = latar.jarak;
      mKabur.uniforms.a.value = hasil;
      lukis(mKabur, kecil);
      mCampur.uniforms.a.value = hasil;
      mCampur.uniforms.b.value = kecil.texture;
      lukis(mCampur, B);
      hasil = B.texture;
    }
    return hasil;
  }
  return {
    gambar,
    lepas() {
      for (const t of [A, B, kecil]) t?.dispose();
      A = B = kecil = null;
    },
    buang() {
      this.lepas();
      for (const m of [mKabur, mGerak, mCampur]) m?.dispose();
    },
  };
}
