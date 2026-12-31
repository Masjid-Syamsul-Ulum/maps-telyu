// Memasang satu jenis kotoran (isi.js) ke bahan sebuah mesh, sekali per bahan.
// Dipakai kotori.js; macam mencatat jenis yang sudah terpasang.
import { rantai, akhir, VERT, FR, FOTO, sisip } from './rantai.js';
import { ISI } from './isi.js';
import { GLSL_FOTO, GLSL_RUMPUT } from '../grafis/rumputdekat.js';
import { SURYA } from '../grafis/inti.js';
import { GLSL_LERENG, kerutLereng, petaLereng } from '../lereng-gambar.js';

// pasang(mesh, jenis, #define tambahan, uniform tambahan)
export function siapkanPasang(T, { hp, uni }) {
  // ---------- pasang ke bahan
  const sudah = new WeakSet(),
    macam = [],
    pasang = (m, jn, def0, extra) => {
      const b = m.material,
        nama = m.name;
      /* cuma namanya yang dibawa ke shader: kalau meshnya ikut, daerah yang dibuang tertahan di memori */ if (
        sudah.has(b)
      )
        return;
      sudah.add(b);
      macam.push(jn);
      const isi = ISI[jn],
        kunci = 'ny3' + jn + def0 + (hp ? 'h' : ''),
        lok = /MOBIL|ASRAMA|MOTOR/.test(def0),
        gd = !hp && /ASRAMA|ASBES/.test(def0) ? 'flat varying float vGd;' : '',
        bl = !hp && jn === 'kanstin',
        tambahan = `${lok ? 'varying vec3 vNl;varying vec3 vNm;' : ''}${jn === 'motor' ? 'flat varying vec2 vKm;' : ''}`;
      rantai(T, b, kunci, s => {
        let def = def0;
        Object.assign(s.uniforms, uni, extra);
        kerutLereng(s);
        if (jn === 'tanah' && /flat varying vec2 vK;/.test(s.fragmentShader)) def += '\n#define LAHAN';
        if (jn === 'kanstin' && /varying vec4 vP;/.test(s.fragmentShader)) def += '\n#define BALOK';
        s.vertexShader =
          `${GLSL_LERENG()}varying vec3 vNw;varying vec3 vNn;uniform vec3 uAs;${gd}${tambahan}\n` +
          akhir(
            s.vertexShader,
            VERT +
              (lok ? 'vNl=objectNormal;vNm=transformed;' : '') +
              (jn === 'motor' ? '\n#ifdef USE_INSTANCING\nvKm=instanceMatrix[3].xz;\n#endif\n' : '') +
              (gd
                ? `
                  vGd=.5;
#ifdef USE_INSTANCING
                  {
                    vec2 o=floor(instanceMatrix[3].xz*3.);
                    vGd=fract(sin(dot(o,vec2(41.37,17.93)))*9271.31);
                  }
#endif`
                : ''),
          );
        if (bl && /attribute vec4 aK;/.test(s.vertexShader))
          s.vertexShader = s.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
              {
                float q=aK.x;
                float t=transformed.y${petaLereng() ? '-lereng(transformed.xz)' : ''}; // tinggi di atas tanahnya, juga di jalan yang miring
                transformed.y+=t*(.085*sin(q*.83+aK.w*11.)+.055*sin(q*2.3+aK.w*5.));
                vec2 a=vec2(sin(q*.61+aK.w*7.)+.6*sin(q*1.7),cos(q*.53+aK.w*3.)+.6*sin(q*2.1+1.));
                transformed.xz+=a*.011;
              }`,
          ); // balok tidak pernah persis segaris
        s.fragmentShader =
          `${def}\n${hp ? '#define HP\n' : ''}${gd}${FR}${/ft\(|miring\(/.test(isi) ? FOTO : ''}${tambahan}` +
          'uniform sampler2D tPt;uniform vec4 uPt;uniform vec2 uMn;uniform sampler2D tTt;uniform float uTy;\n' +
          sisip(
            s.fragmentShader,
            '#include <lights_physical_fragment>',
            `float g_Kt=0.,g_L=0.;
              {
                vec3 C=diffuseColor.rgb;
                float K=roughnessFactor,L=metalnessFactor;
                {${isi
                  .replace(/vNl/g, 'vNl')
                  .replace(/SURYAXZW/g, SURYA.map(v => (+v).toFixed(4)).join())
                  .replace(/SURYAXZ/g, SURYA[0] + ',' + SURYA[2])
                  .replace(
                    /DINGIN/g,
                    jn === 'dinding' ? (nama === 'gelang' ? '.20' : nama === 'asrama' ? '.22' : '.26') : '0.',
                  )}}
                if(g_L>.5){
                  diffuseColor.rgb=C;
                  roughnessFactor=K;
                  metalnessFactor=L;
                }
                else{
                  diffuseColor.rgb=mix(diffuseColor.rgb,max(C,vec3(0.)),uNy);
                  roughnessFactor=mix(roughnessFactor,clamp(K,.03,1.),uNy);
                  metalnessFactor=mix(metalnessFactor,L,uNy);
                }
              }
#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
              material.clearcoat*=1.-min(1.,g_Kt*1.45);
              material.clearcoatRoughness=min(1.,material.clearcoatRoughness+g_Kt*.45);
#endif`,
          );
        if (!hp && /GRANIT|BERCAK/.test(def) && !/JAUH/.test(def))
          s.fragmentShader = sisip(
            s.fragmentShader,
            'void main() {',
            '#ifndef GF_HEMAT\n' + (/GRANIT/.test(def) ? GLSL_FOTO : GLSL_RUMPUT) + '#endif\nvoid main() {',
          );
      });
    };
  return { pasang, macam };
}
