// Alat memasang lapisan di atas shader yang sudah ada: rantai onBeforeCompile, kunci program, dan sisipan teks,
// juga kepala shader bersama (VERT, FR, FOTO). Dipakai pasang.js dan serasah.js.
import { GLSL } from '../bahan.js';
import { LERENG } from '../../perkakas/lereng.js';

// ---------- rantai onBeforeCompile dan kunci program
// Kuncinya nomor isi shader sesudah semua sisipan dijalankan, jadi bahan yang shadernya sama persis berbagi satu
// program (dulu tiap bahan menyusun sendiri)
const ISIAN = new Map(),
  nomor = isi => {
    let n = ISIAN.get(isi);
    if (!n) ISIAN.set(isi, (n = ISIAN.size + 1));
    return n;
  };
export function rantai(T, m, kunci, f) {
  const l = m.onBeforeCompile,
    P = T.ShaderLib.physical;
  let k = null;
  const jalan = function (s, r) {
    l && l.call(m, s, r);
    f(s);
  };
  m.onBeforeCompile = jalan;
  m.customProgramCacheKey = () => {
    if (!k) {
      const s = { uniforms: {}, defines: {}, vertexShader: P.vertexShader, fragmentShader: P.fragmentShader };
      jalan(s);
      k = `ny${nomor(s.vertexShader + '\n//\n' + s.fragmentShader)}|${kunci}`;
    }
    return k;
  };
  m.needsUpdate = true;
}
export const sisip = (s, cari, ganti) => {
  if (!s.includes(cari)) console.warn('nyata: penanda shader hilang ' + cari);
  return s.replace(cari, () => ganti);
};
export const akhir = (v, isi) => {
  const i = v.lastIndexOf('}');
  return v.slice(0, i) + isi + '\n}';
};
export const VERT = `{vec4 q=vec4(transformed,1.);vec3 k=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;k=mat3(instanceMatrix)*k;
#endif
vNw=(modelMatrix*q).xyz+uAs;${LERENG.aktif ? 'vNw.y-=lereng(vNw.xz);' : ''}vNn=mat3(modelMatrix)*k;}`;
export const FR = `varying vec3 vNw;varying vec3 vNn;uniform sampler2D tNy;uniform float uNy;
float nyL(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
// foto: p = letak di bidang (meter), kemiringan foto dipasang ke normal menurut turunan p di layar
export const FOTO = `uniform highp sampler2DArray tS;${GLSL}
  vec2 lrF(vec4 t){
    return(t.rg*2.-1.)*1.2;
  }
  vec3 miring(vec3 N,vec3 V,vec2 p,vec2 g){
    vec3 a=dFdx(V),b=dFdy(V);
    vec2 u=dFdx(p),v=dFdy(p);
    vec3 q=cross(b,N),w=cross(N,a),t=q*u.x+w*v.x,s=q*u.y+w*v.y;
    float m=max(dot(t,t),dot(s,s));
    return m>0.?normalize(N-(t*g.x+s*g.y)*inversesqrt(m)):N;
  }
#ifndef HP
  // seng gelombang: alur tiap 14,6 cm, lembar selebar 82 cm dengan sambungan dan warna sendiri. p.x melintang alur; larut sebelum lebih kecil dari satu piksel
  void seng(inout vec3 C,inout vec3 N,vec3 V,vec2 p,float a,float b){
    float ct=1.-.72*smoothstep(.16,.34,nyL(C)); // lembar bercat terang hampir seragam, yang tua belang
    float px=fwidth(p.x),py=fwidth(p.y),w=p.x*43.036,h=1.-smoothstep(.035,.095,px),s=1.-smoothstep(.16,.50,px),
      i=floor(p.x/.82),r=fract(sin(i*7.13)*4375.5),y=p.y/5.8,j=floor(y),v=fract(sin(i*12.99+j*78.23)*43758.5);
    vec2 g=vec2(fract(p.x/.82),fract(y));
    C*=1.+cos(w)*.34*h*(.35+.65*ct)+((r-.5)*.16+(v-.5)*.10)*s*ct;
    C*=1.-.20*s*(1.-smoothstep(.015,.03+px*.8,min(g.x,1.-g.x)*.82));
    C*=1.-.24*(1.-smoothstep(.10,.6,py))*(1.-smoothstep(.02,.04+py*.8,g.y*5.8));
    C=mix(C,vec3(.20,.105,.070)*(.8+.4*b),smoothstep(.62,.86,a*.5+b*.3+v*.25)*.24*s*ct); // karat bergerombol per lembar
    N=miring(N,V,p,vec2(-sin(w)*.55*h,0.));
  }
#endif
`;
