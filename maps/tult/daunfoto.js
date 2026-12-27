// Gambar dan bahan semua tanaman: atlas foto daun (maps/tult/daun, dibuat alat/tanaman/atlas.py) dan shadernya.
//   daun-*.webp   warna + alfa          rinci-*.webp   normal (merah, hijau) dan seberapa mudah cahaya menembus (biru)
// Gambar 2048 dimuat sebelum gambar pertama; yang 4096 menyusul kalau bukan versi ringan. Di Node tidak ada yang dimuat.
const alamat = f => new URL('./daun/' + f + '.webp', import.meta.url).href, dom = typeof Image !== 'undefined' && typeof fetch !== 'undefined' && typeof WebGL2RenderingContext !== 'undefined';
const muat = async f => { const b = await (await fetch(alamat(f))).blob(); try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; } };
let awal = null; const pasangan = u => Promise.all([muat('daun-' + u), muat('rinci-' + u)]);
export const siapkan = async () => { if (dom) try { awal = await pasangan('2k'); } catch (e) { console.warn('gambar daun gagal dimuat:', e); } };

export function bahanDaun(T, { aniso = 8, hemat = false } = {}) {
  const buat = (i, warna) => { let t; if (awal) { t = new T.Texture(awal[i]); t.needsUpdate = true; t.generateMipmaps = true; } else { t = new T.DataTexture(new Uint8Array(warna), 1, 1, T.RGBAFormat); t.needsUpdate = true; } t.flipY = false; t.premultiplyAlpha = false; t.minFilter = awal ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = aniso; if (!i) t.colorSpace = T.SRGBColorSpace; return t; };
  const tex = buat(0, [90, 100, 55, 255]), rinci = buat(1, [128, 128, 120, 255]);
  let diminta = hemat || !awal; const susul = async () => { diminta = true; await new Promise(f => setTimeout(f, 2500)); try { const b = await pasangan('4k'); [tex, rinci].forEach((t, i) => { t.dispose(); t.image = b[i]; t.needsUpdate = true; }); } catch (e) { console.warn('gambar daun tajam gagal dimuat, memakai yang kecil:', e); } };

  const u = { jam: { value: 0 }, rinci: { value: rinci }, pKam: { value: new T.Vector3() }, pMobil: { value: new T.Vector3(0, -1e4, 0) } };
  const mat = new T.MeshStandardMaterial({ map: tex, vertexColors: true, alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide, roughness: .62, metalness: 0 }); mat.name = 'daun'; mat.defines = { ...mat.defines, GF_DAUN: '' }; // tajuk menerima matahari lebih dalam (grafis/inti.js)
  const angin = !(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 1 : 0;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    // aux: x = 0 batang atau jerami, 1 daun; y = goyang
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying float vDaun; varying float vPudar; varying vec4 vLain; uniform float jam; uniform vec3 pKam; uniform vec3 pMobil; varying vec4 vTaj;' + (hemat ? '' : `
        attribute vec4 lob; // gumpal daun tempat titik ini: pusat xyz, w < 0 daun dan ranting halus, w >= 2 dahan (pecahannya = seberapa dekat ke gumpal), 1 = bukan pohon bergumpal
        vec3 acakL(float a, float b) { return fract(sin(vec3(a * 12.99 + b * 78.23, a * 39.35 + b * 11.14, a * 73.16 + b * 52.23)) * 43758.5); }`))
      .replace('#include <color_vertex>', `#include <color_vertex>
        #if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
        if ( aux.x < .5 && position.y > .5 ) vColor.xyz = color.xyz * mix( instanceColor, vec3( dot( instanceColor, vec3( .3, .6, .1 ) ) ), .85 ); // warna tajuk tidak ikut mewarnai batang
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vDaun = min(aux.x, 1.);
        #ifdef USE_INSTANCING
          vec2 letak = instanceMatrix[3].xz;
        #else
          vec2 letak = position.xz;
        #endif
        #ifdef USE_INSTANCING
          ${hemat ? '' : 'if (lob.w == 1.)'} { // tajuk tiap pohon dilekuk sendiri, jadi pohon sejenis tidak kembar
            float u = fract(sin(dot(floor(letak * 3.), vec2(12.99, 78.23))) * 43758.5) * 6.28, k = smoothstep(1.6, 4.2, position.y);
            transformed.y += k * (position.y - 1.6) * (.30 * fract(u * 3.7) - .02) ; transformed.xz *= 1. - k * .22 * fract(u * 5.3);
            transformed += k * vec3(sin(position.y * .9 + u * 3. + position.z * .45), .75 * sin(position.x * .62 + u * 5.) + .5 * sin(position.z * .8 + u * 2.), sin(position.y * .8 + u * 7. + position.x * .5)) * .55; 
            // perdu pangkas: tidak bulat sempurna, ada ranting yang mencuat
            float s = step(.5, aux.x) * (1. - smoothstep(1.05, 1.3, position.y)) * smoothstep(.05, .5, position.y);
            transformed += s * (vec3(sin(position.y * 5. + u * 3.), sin(position.x * 7. + u * 5.) * .7 + sin(position.z * 8. + u) * .6, sin(position.y * 6. + u * 7.)) * .055 + normal * .05 * sin(dot(position, vec3(31., 23., 37.)) + u)); }
        #endif
        { // letak titik di dunia, dan undian warna tiap pohon
          vec4 w = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            w = instanceMatrix * w;
          #endif
          vLain = vec4((modelMatrix * w).xyz, fract(sin(dot(floor(letak * 3.), vec2(12.99, 78.23))) * 43758.5)); }
        float fase = letak.x * .7 + letak.y * .9, embus = .55 + .45 * sin(jam * .37 + letak.x * .05 + letak.y * .04) + .5 * max(0., sin(jam * .83 - letak.x * .11));
        transformed += aux.y * embus * vec3(sin(jam * 1.3 + fase + position.y * .8 + position.x * .9) + .4 * sin(jam * 4.1 + position.y * 5. + fase), .5 * sin(jam * 2.1 + position.x * 2.3 + position.z * 1.9), cos(jam * 1.1 + fase + position.z * 1.1) + .4 * cos(jam * 3.7 + position.x * 5.));`)
      // pohon bergumpal: tiap pohon menyusun gumpalnya sendiri menurut jenisnya. Letak untuk bayangan tetap yang lama, jadi teduh tiap gumpal ikut pindah bersamanya
      .replace('#include <project_vertex>', `#include <project_vertex>
        vTaj = vec4(0., .5, -1., 0.);
        ${hemat ? '' : `#ifdef USE_INSTANCING
        if (lob.w != 1.) {
          float kd = lob.w < 0. ? -lob.w - 1. : floor(lob.w) - 2., jn = floor(kd / 64.), no = kd - jn * 64., ut = vLain.w, t = lob.w < 0. ? 1. : fract(lob.w) / .96;
          vec3 K = jn < .5 ? vec3(2.7, 9.2, 5.5) : jn < 1.5 ? vec3(1.15, 5., 2.7) : vec3(4., 10.6, 6.2), C = lob.xyz, P = transformed, h = acakL(no + 1., ut), g = acakL(no + 7., ut * 1.7 + .3), D; // kaki, tinggi, jari-jari
          // jenis bergerombol: 0 lonjong tinggi gelap, 1 payung berlapis hijau segar, 2 jarang berdahan terlihat, 3 bulat padat
          float js = floor(clamp(.5 + .62 * sin(letak.x * .047 + 1.7 * sin(letak.y * .029)) * sin(letak.y * .041 + 1.3 * sin(letak.x * .023) + 1.) + (ut - .5) * .95, 0., .999) * 4.); if (jn > .5 && js == 1.) js = 3.;
          float tg = (C.y - K.x) / (K.y - K.x), s, pp = .85, bg = 0.; vec2 cs = C.xz / K.z;
          if (js < .5) { D = vec3(C.xz * mix(.86, .50, tg * tg) * (.8 + .3 * h.x), 0.).xzy; D.y = K.x * .9 + (K.y - K.x) * (tg * 1.22 + (h.y - .5) * .30); s = .88 + .42 * h.z; pp = 1.; bg = step(.93, g.x); }
          else if (js < 1.5) { D = vec3(C.xz * (1.10 + .22 * (h.x - .5)), 0.).xzy; float lp = floor(h.y * 3.) / 3.; D.y = K.x + (K.y - K.x) * (.86 - .34 * dot(cs, cs) - .30 * lp); s = 1.02 + .46 * h.z; pp = .50; bg = step(.95, g.x); }
          else if (js < 2.5) { D = C + (h - .5) * vec3(.42, .30, .42) * K.z; D.y += .5 * (K.y - K.x) * .2; s = .58 + .52 * h.z; pp = .68; bg = step(.87, g.x); }
          else { D = C + (h - .5) * vec3(.34, .30, .34) * K.z; s = .84 + .55 * h.z * h.z; pp = .9; bg = step(.90, g.x); }
          D += .10 * K.z * vec3(sin(ut * 40.), 0., cos(ut * 40.)) * tg; // condong sedikit
          D.y = max(D.y, K.x + .30 * K.z * s * pp); // perut gumpal tidak turun melewati percabangan
          if (lob.w < 0.) { vec3 q = P - C; vTaj.x = q.y / (K.z * .30); if (aux.x > .5) s *= 1. - bg; q *= min(1., .42 * K.z / max(length(q), .01)); mat2 pt = mat2(cos(g.y * 6.28), sin(g.y * 6.28), -sin(g.y * 6.28), cos(g.y * 6.28)); q.xz = pt * q.xz; P = D + q * s * vec3(1., pp, 1.);
            #if defined( STANDARD ) && ! defined( FLAT_SHADED )
              // normal daun = arah dari gumpal (ikut berputar) + arah dari tengah tajuk (tetap)
              vec3 kr = .4 * normalize(C - vec3(0., .5 * (K.x + K.y), 0.)), nd = normalize(objectNormal) - kr; nd.xz = pt * nd.xz; nd += kr; mat3 im = mat3(instanceMatrix); vNormal = normalize(normalMatrix * (im * (nd / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])))));
            #endif
          }
          else P += (D - C) * t * t * (3. - 2. * t);
          vTaj.yzw = vec3(g.z, js, tg); mvPosition = instanceMatrix * vec4(P, 1.); vLain.xyz = (modelMatrix * mvPosition).xyz; mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;
        }
        #endif`}`)
      // daun di antara kamera dan mobil pemain memudar: sejauh mana titik ini dari garis kamera ke mobil
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        { vec3 w = cameraPosition + (vec4(mvPosition.xyz, 0.) * viewMatrix).xyz, ab = pMobil - pKam; float q = dot(w - pKam, ab) / max(dot(ab, ab), .01), t = clamp(q, 0., 1.), r = mix(.7, 2., t);
          vPudar = aux.x > .5 || aux.y > 0. || position.y > 2.6 ? max(smoothstep(r * .85, r * 1.1, distance(w, pKam + ab * t)), smoothstep(.92, 1.12, q)) : 1.; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vLain; varying vec4 vTaj; float gBunga = 0.; float gumpalan(vec3 p) { return dot(sin(p + 1.9 * sin(p.yzx * .73 + 1.3)), vec3(1.)) / 3.; }
`.concat('varying float vDaun; varying float vPudar; uniform sampler2D rinci; float gTembus = 0., gTingkat = 0.; vec2 uvD, dxD, dyD;'))
      // hijau daun sungguhan (foto drone kampus): tiap pohon beda, bergumpal terang di luar dan gelap di sela, bintik antar kartu diredam
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vDaun > .5) { vec3 rata = textureLod(map, uvD, 4.5).rgb, c = diffuseColor.rgb; c *= mix(1., clamp(dot(rata, vec3(.33)) / max(dot(sampledDiffuseColor.rgb, vec3(.33)), .02), .5, 1.8), .38);
          vec3 hj = mix(vec3(.62, 1.12, .36), vec3(1.0, 1.08, .34), vLain.w * vLain.w); float hijau = smoothstep(.80, .96, diffuseColor.g / max(diffuseColor.r, 1e-3)); c = mix(c, mix(c, hj * dot(c, vec3(.25, .65, .1)), .72), hijau);
          float n = gumpalan(vLain.xyz * 2.1) * .55 + gumpalan(vLain.zxy * 4.9 + 3.) * .45; c *= 1. + ${hemat ? '.55' : '(vTaj.z < -.5 ? .55 : .30)'} * n;
          ${hemat ? '' : `if (vTaj.z > -.5) { // gumpal: puncaknya kena langit, perutnya gelap; tiap jenis dan tiap gumpal warnanya sendiri
            c *= mix(.40, 1.26, smoothstep(-.85, .80, vTaj.x + .35 * n)) * (.78 + .44 * vTaj.y) * mix(.80, 1.08, clamp(vTaj.w, 0., 1.));
            c *= vTaj.z < .5 ? vec3(.62, .80, .74) : vTaj.z < 1.5 ? vec3(.92, 1.22, .66) : vTaj.z < 2.5 ? vec3(1.14, 1.12, .82) : vec3(.86, 1.02, .76);
            float kr = step(.975, fract(vLain.w * 29.3)) * step(.45, vTaj.y); c = mix(c, vec3(1.45, 1.08, .56) * dot(c, vec3(.3, .6, .1)), kr * .8); // beberapa pohon sedang meranggas
          }
          { // kecrutan berbunga jingga merah di sekitar danau: gerombol kecil di ujung ranting, sebagian kecil pohon
            float jd = distance(vLain.xz, vec2(-385., 312.)), bg = step(.80, fract(vLain.w * 13.7)) * step(jd, 130.) * step(5., vLain.y); if (bg > 0.) { float k = step(.88, gBunga) * smoothstep(.0, .35, gumpalan(vLain.xyz * 1.3 + 9.) + .25) * clamp(vNormal.y * .5 + .75, 0., 1.); c = mix(c, mix(vec3(.24, .018, .010), vec3(.40, .058, .016), fract(gBunga * 57.)) * (.45 + 1.3 * dot(c, vec3(.33)) / .08), k * bg * .95); } }`}
          diffuseColor.rgb = c; }
          ${hemat ? '' : `else if (vDaun < .2 && (abs(vMapUv.y - .9375) < .062 && abs(vMapUv.x - .375) < .124 || abs(vMapUv.y - .8125) < .062 && vMapUv.x > .751)) { // kulit kayu saja, bukan jerami
            vec3 w = vLain.xyz; float a = gumpalan(w * vec3(9., 3.1, 9.)), b = gumpalan(w.zxy * vec3(23., 23., 9.) + 4.), ck = gumpalan(vec3(w.x * 38., w.y * 9., w.z * 38.) + 2. * a);
            float kr = smoothstep(.22, .55, a + .35 * b); diffuseColor.rgb *= 1. + .30 * a + .22 * b; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.33))) * vec3(1.75, 1.82, 1.62), kr * .55); diffuseColor.rgb *= mix(.50, 1., smoothstep(-.55, -.20, ck)) * mix(.62, 1., smoothstep(.0, .55, w.y)); }`}`)
      .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      // normal tiap helai dari gambar, dicampur ke normal tajuk yang lembut; makin jauh makin ke tajuk
      .replace('#include <normal_fragment_maps>', `{
          vec3 P = -vViewPosition, a = dFdx(P), b = dFdy(P), F = normalize(cross(a, b)), bp = cross(b, F), ap = cross(F, a); vec2 s0 = dxD, s1 = dyD;
          vec3 tx = bp * s0.x + ap * s1.x, ty = bp * s0.y + ap * s1.y; float sk = inversesqrt(max(max(dot(tx, tx), dot(ty, ty)), 1e-20)); tx *= sk; ty *= sk;
          vec3 q = textureGrad(rinci, uvD, dxD, dyD).xyz; q.xy = q.xy * 2. - 1.; gTembus = q.z * vDaun; float lembut = 1. - smoothstep(1.5, 4.5, gTingkat);
          if (vDaun > .5) { vec3 h = normalize(tx * q.x + ty * q.y + F * sqrt(max(.03, 1. - dot(q.xy, q.xy)))); normal = normalize(normal * mix(1.7, .85, lembut) + h); }
          else normal = normalize(normal + (tx * q.x + ty * q.y) * 1.1 * lembut);
        }`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
        // ringan tanpa bayangan halus dan teduh layar, jadi tajuknya sudah lebih terang
        void RE_Direct_Daun(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E, const in vec3 Nc, const in PhysicalMaterial m, inout ReflectedLight r) {
          float d = dot(N, L.direction), depan = mix(saturate(d), saturate((d + .3) / 1.3), vDaun), searah = saturate(-dot(E, L.direction)); searah *= searah;
          // cahaya yang menembus helai: hijau kekuningan, paling terang kalau melihat ke arah matahari
          float balik = saturate((.35 - d) / 1.35) * gTembus * (.85 + 1.3 * searah);
          r.directDiffuse += L.color * RECIPROCAL_PI * m.diffuseColor * (depan * mix(1., ${hemat ? '.26 + .44' : '.44 + .48'} * depan, vDaun) + balik * vec3(${hemat ? '.42, .44, .17' : '.46, .49, .27'}));
          if (d > 0.) r.directSpecular += d * L.color * BRDF_GGX(L.direction, E, N, m) * mix(.35, .30 * smoothstep(.02, .45, dot(N, E)), vDaun); // helai yang dilihat hampir dari samping tidak memutih
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_Daun`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.roughness = mix(.9, mix(.46, .85, smoothstep(0., 4., gTingkat)), vDaun); material.specularF90 = .3;')
      .replace('#include <lights_fragment_maps>', `
        #if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
          iblIrradiance += getIBLIrradiance( geometryNormal );
        #endif`)
      // sisi atas daun jauh lebih terang daripada sisi bawah yang terlihat dari tanah
      .replace('#include <color_fragment>', `#include <color_fragment>
        float atasnya = dot(normalize(vViewPosition), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
        diffuseColor.rgb *= mix(vec3(1.), mix(mix(vec3(.88, .88, .82), vec3(1.10, 1.10, .98), smoothstep(-.18, .1, atasnya)), vec3(1.32, 1.32, 1.12), smoothstep(.08, .6, atasnya)) * 1.24, vDaun);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, mix(.58, .60, smoothstep(.1, .5, atasnya))) * vec3(1.09, 1.03, .92), vDaun); // zaitun berdebu (sisi bawah helai lebih pucat), dicocokkan dengan warna tajuk di rekaman`)
      // makin jauh, alfa rata-rata sebuah titik turun; dinaikkan lagi supaya tajuk tidak menipis
      // satu kartu berisi 2 x 2 (daun halus 3 x 3) ranting kecil yang dibolak-balik: daunnya seukuran daun sungguhan tanpa menambah kartu
      .replace('#include <map_fragment>', `uvD = vMapUv; dxD = dFdx(vMapUv); dyD = dFdy(vMapUv);
        ${hemat ? '' : `float gBuang = 1.; { // ranting kecil berukuran tetap di dunia (kartu yang membesar di kejauhan berisi lebih banyak ranting), pojok kartu dikosongkan acak supaya tepinya tidak kotak
          vec2 q = vMapUv * vec2(8., 4.); if (vDaun > .5 && q.y > 1. && q.y < 2. && q.x > 4. && q.x < 6.) { vec2 S = vec2(8., 4.), qx = dxD * S, qy = dyD * S;
          float besar = sqrt(length(cross(dFdx(vLain.xyz), dFdy(vLain.xyz))) / max(abs(qx.x * qy.y - qx.y * qy.x), 1e-9)), k = clamp(floor(besar / (q.x < 5. ? .46 : .34) + .5), 1., 7.), h = floor(vLain.w * 7.), kx = k > 1. ? k + .6 : 1.;
          vec2 o = floor(q); bool dapat = false; for (int lp = 0; lp < 2 && !dapat; lp++) { // dua susunan yang bergeser setengah petak: yang kedua mengisi sela yang pertama, jadi kisinya tidak terbaca
            float sl = float(lp); vec2 l = fract(q); if (lp == 1) l = mat2(.819, .574, -.574, .819) * (l - .5) + .5; l *= vec2(kx, k); l.y += .5 * sl * step(1.5, k); float br = floor(l.y), gs = k > 1. ? fract(sin(br * 57.3 + h + sl * 5.) * 437.5) * .6 : 0.; l.x -= gs; vec2 i = vec2(floor(l.x), br); l = fract(l) - .5;
            float r0 = fract(sin(dot(i + o * 3. + sl * 11., vec2(12.99, 78.23)) + h) * 437.58), w = r0 * 6.283; mat2 m = mat2(cos(w), sin(w), -sin(w), cos(w)), mr = lp == 1 ? m * mat2(kx, 0., 0., k) * mat2(.819, .574, -.574, .819) : m * mat2(kx, 0., 0., k); vec2 pj = (vec2((i.x + .5 + gs) / kx, (i.y + .5 - .5 * sl) / k) - .5) * 2., uvB = (o + clamp(m * l * 1.04 + .5, .015, .985)) / S;
            bool ada = k < 1.5 || i.x >= 0. && i.x < k && i.y >= 0. && i.y < k && length(pj) < .74 + .50 * fract(r0 * 91.7); vec2 xB = mr * qx * 1.04 / S, yB = mr * qy * 1.04 / S;
            if (lp == 0 || ada && textureGrad(map, uvB, xB * .7, yB * .7).a > .3) { uvD = uvB; dxD = xB; dyD = yB; gBuang = ada ? 1. : 0.; gBunga = fract(r0 * 17.3 + vLain.w * 7.1 + floor(vTaj.y * 31.) * .37); }
            dapat = k < 1.5 || lp == 0 && ada && textureGrad(map, uvB, xB * .7, yB * .7).a > .42; } } }`}
        { vec2 k = vec2(textureSize(map, 0)), x = dxD * k, y = dyD * k; gTingkat = max(0., .5 * log2(max(dot(x, x), dot(y, y)))); }
        ${T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', hemat ? 'texture2D( map, vMapUv )' : 'textureGrad( map, uvD, dxD * .7, dyD * .7 )')}
        diffuseColor.a *= (1. + .11 * gTingkat)${hemat ? '' : ' * gBuang'};
        ${hemat ? '' : `if (vDaun > .5) { // helai terpisah dari tetangganya: beda terang di dalam satu ranting dikuatkan, tepi helai yang jauh digelapkan
          float rt = dot(textureLod(map, uvD, gTingkat + 3.).rgb, vec3(.3, .6, .1)), ht = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb *= clamp(pow(ht / max(rt, .004), mix(.7, .15, smoothstep(1., 3., gTingkat))), .5, 1.6) * mix(1., mix(.75, 1.08, smoothstep(.42, .95, sampledDiffuseColor.a)), smoothstep(.5, 2.5, gTingkat)); }`}
        if (vDaun > .5) { vec3 F = cross(dFdx(vViewPosition), dFdy(vViewPosition)); diffuseColor.a *= smoothstep(${hemat ? '.09, .32' : 'vTaj.z > -.5 ? .16 : .09, vTaj.z > -.5 ? .40 : .32'}, abs(dot(normalize(F), normalize(vViewPosition)))); } // kartu yang terlihat dari sisi tipisnya dihilangkan`)
      // cakupan di sekitar ambang (bukan di atasnya saja); tajuk jauh tepinya lunak dan tembus pandang, dan daun yang menutupi mobil dibuang berbutir
      .replace('#include <alphatest_fragment>', `
        #ifdef ALPHA_TO_COVERAGE
          diffuseColor.a = saturate((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), .45 * smoothstep(1.2, 3.2, gTingkat) + .001) + .5); if (diffuseColor.a < .06) discard;
        #else
          if (diffuseColor.a < alphaTest) discard;
        #endif
        if (vPudar < .995) { float bt = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); 
          #ifdef ALPHA_TO_COVERAGE
            float k = floor(vPudar * 4. + bt) * .25; if (k < .2) discard; diffuseColor.a *= k; // empat tingkat cakupan MSAA dan butiran, jauh lebih halus daripada butiran saja
          #else
            if (bt > vPudar) discard;
          #endif
        }`);
  };
  mat.customProgramCacheKey = () => 'tult-daunfoto27' + (hemat ? 'h' : '');
  // alfa hanya dipakai untuk cakupan MSAA, jangan sampai tertulis ke kanvas halaman
  const sebelum = r => { u.jam.value = angin * (performance.now() / 1000 % 4000); if (!diminta) susul(); r.getContext().colorMask(true, true, true, false); }, sesudah = r => r.getContext().colorMask(true, true, true, true);
  return { mat, tex, uniform: u, sebelum, sesudah };
}
