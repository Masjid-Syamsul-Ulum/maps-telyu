// Bahan basemen TULT: foto beton dan plester (bahan.js), cahaya hasil hitungan (data/panggang/basemen.webp, dibuat
// alat/basemen.mjs di repo maps-telyu), dan pantulan lampunya di lantai.
// Letak tiap permukaan di gambar cahayanya ada di tempat/basemen/peta.js.
import { O, AX, AZ, PUSAT, INTI, TEPI, PLAFON, DALAM, BAGI, JALUR } from './denah.js';
import { DATAR, TINGGI, MAKS, KUAT } from './peta.js';
import { GLSL, L } from '../../tampilan/bahan.js';
// jenis permukaan, dipakai shader di bawah
export const JENIS = { TEMBOK: 0, LANTAI: 1, BETON: 2, TIANG: 3, SENG: 4, GARIS: 5, HALUS: 6 };
const f = v => {
    const s = String(+v.toFixed(5));
    return /[.e]/.test(s) ? s : s + '.0';
  },
  v2 = a => `vec2(${a.map(f)})`;

// dipakai bahan basemen sendiri dan benda lain yang lewat di dalamnya (cahayaBasemen)
const BERSAMA = `
  uniform sampler2D bmL;
  vec2 bmKe(vec2 x){
    x-=${v2(O)};
    return vec2(dot(x,${v2(AX)}),dot(x,${v2(AZ)}));
  }
  vec2 bmArah(vec2 d){
    return vec2(dot(d,${v2(AX)}),dot(d,${v2(AZ)}));
  }
  vec3 bmBuka(vec3 t){
    return t*t*${f(MAKS)};
  }
  vec2 bmDatar(vec2 h,float atas){
    return vec2(((h.x+${f(DATAR.p)})/${f(DATAR.lp)}+atas)*.5,(h.y+${f(DATAR.q)})/${f(DATAR.lq)}*${f(DATAR.h / TINGGI)});
  }
  // pantulan lampu TL. h = titik jatuhnya pantulan di bidang lampu, e = arah mendatar pantulannya, t = jaraknya, m = kemiringannya, a = kasar permukaannya.
  // Tiap lampu garis 1,5 m yang diburamkan: makin miring makin memanjang ke arah mata dan menyempit ke samping, seperti di lantai semen yang mengilap
  float bmSatu(vec2 v,vec2 d,vec2 e,float sl,float sp){
    vec2 A=vec2(dot(v,e)/sl,(v.x*e.y-v.y*e.x)/sp),D=vec2(dot(d,e)/sl,(d.x*e.y-d.y*e.x)/sp);
    float k=dot(D,D)+1e-5,b=dot(A,D)/k,s=sqrt(k*.5),r=max(dot(A,A)-b*b*k,0.);
    return exp(-.5*r)/s*(tanh(clamp(1.2*(.75-b)*s,-6.,6.))+tanh(clamp(1.2*(.75+b)*s,-6.,6.)));
  }
  float bmLampu(vec2 h,vec2 e,float m,float sl,float sp){
    float s=0.;
    vec2 x=h-vec2(0.,${f(PUSAT)});
    float g=atan(x.x,x.y);
    float k=floor(g/${f((Math.PI * 2) / BAGI)}+.5);
    for(int j=-1;j<=1;j++){
      float q=(k+float(j))*${f((Math.PI * 2) / BAGI)};
      vec2 c=vec2(sin(q),cos(q));
      s+=bmSatu(x-c*${f((JALUR[0] + JALUR[1]) / 2)},vec2(c.y,-c.x),e,sl,sp);
    }
    k=floor(g/${f(Math.PI / 4)}+.5)*${f(Math.PI / 4)};
    vec2 c=vec2(sin(k),cos(k));
    s+=bmSatu(x-c*${f(INTI + 1.3)},vec2(c.y,-c.x),e,sl,sp);
    return s*${f(((0.8862 / 1.5) * Math.PI * KUAT) / (2 * Math.PI))}/(sl*sp*max(m,.05));
  }
  // yang terlihat ke arah d dari titik o (p, y, q), selain lampunya: plafon, tembok, inti lift, atau lantai, diburamkan menurut jarak dan kasarnya a
  vec3 bmSekitar(vec3 o,vec3 d,float a){
    vec2 x=o.xz-vec2(0.,${f(PUSAT)});
    x*=min(1.,${f(TEPI - 0.4)}/length(x));
    float A=dot(d.xz,d.xz)+1e-5,B=dot(x,d.xz),C=dot(x,x),t=(-B+sqrt(max(B*B-A*(C-${f(TEPI * TEPI)}),0.)))/A,g=B*B-A*(C-${f(INTI * INTI)});
    if(g>0.&&B<0.)t=min(t,max((-B-sqrt(g))/A,0.));
    float t2=(${f(PLAFON)}-o.y)/max(d.y,.004),t3=(${f(-DALAM)}-o.y)/min(d.y,-.004),l=.4+a*4.;
    vec2 c=x+vec2(0.,${f(PUSAT)});
    vec3 tb=vec3(.62,.61,.59)*bmBuka(texture2D(bmL,bmDatar(c+d.xz*t*.965,
      0.)).rgb),
    pf=vec3(.55)*bmBuka(texture2D(bmL,bmDatar(c+d.xz*min(t,t2),1.)).rgb),lt=vec3(.19)*bmBuka(texture2D(bmL,
      bmDatar(c+d.xz*min(t,max(t3,0.)),0.)).rgb);
    return mix(mix(tb,pf,smoothstep(-l,l,t-t2)),lt,smoothstep(-l,l,t-t3)*step(d.y,0.));
  }`;

const VERT = `attribute vec2 aU;attribute vec3 aB;varying vec2 vU;varying vec3 vB;varying vec3 vPq;varying vec3 vMata;`,
  VERT_ISI = `
{vU=aU;vB=aB;vec3 w=position;w.xz-=${v2(O)};vPq=vec3(dot(w.xz,${v2(AX)}),w.y,dot(w.xz,${v2(AZ)}));vMata=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;}`;

// warna permukaan: cat dari warna titik, lalu dimakan usia. Mengisi w (warna), kasar, dan lr (kemiringan). vU = meter
// di permukaannya, y = tinggi dari lantai
const CAT = `
  uniform highp sampler2DArray tS;
  varying vec2 vU;
  varying vec3 vB;
  varying vec3 vPq;
  varying vec3 vMata;
  ${GLSL}
  vec4 bmF(float l,vec2 p){
    return texture(tS,vec3(p,l));
  }
  // bercak: rata-rata .5, simpangan .13
  float bmN(vec2 p){
    return texture(tS,vec3(p,0.)).a;
  }
  // bercak yang sama tanpa butir halusnya, untuk noda besar dan retak
  float bmH(vec2 p){
    return(textureLod(tS,vec3(p,0.),4.5).a-.5)*1.5+.5;
  }
  vec2 bmLr(vec4 t){
    return(t.rg*2.-1.)*1.2;
  }
  float bmAcak(vec2 p){
    return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
  }
  float bmGaris(float d,float tebal,float w){
    return clamp((tebal+w-d)/w,0.,1.)*min(1.,tebal*2./w);
  }
  float bmNat(float x,float jarak,float tebal){
    return bmGaris(abs(fract(x/jarak+.5)-.5)*jarak,tebal,fwidth(x)*.75+1e-4);
  }
  void bmCat(float K,inout vec3 w,out float kasar,out vec2 lr){
    vec2 u=vU;
    float l1=bmN(u/9.1+.13),l2=bmN(u.yx/2.3+.41),d=l1-.5,e=l2-.5;
    kasar=.8;
    lr=vec2(0.);
    if(K<.5){ // tembok diplester lalu dicat: noda air dari atas, kotor dan lecet di bawah
      vec4 a=bmF(${f(L.plester)},u/2.3),b=bmF(${f(L.plester + 1)},u/2.3),c=bmF(${f(L.beton)},u/3.1);
      float lebar=bmN(u/27.+.3);
      w*=mix(vec3(1.),nb(a),.25)*(1.+d*.18+e*.08);
      lr=bmLr(b)*.7;
      float al=bmN(vec2(u.x/2.9,u.y/37.))*.6+bmN(vec2(u.x/.63+.3,u.y/17.))*.4;
      w*=1.-.10*smoothstep(.55,.72,al)*smoothstep(.1,2.2,u.y);
      float lepas=smoothstep(.63,.69,a.a*.15+l2*.35+l1*.5+(lebar-.5)*.45+.07*exp(-u.y*2.));
      w=mix(w,vec3(.27,.26,.24)*nb(c),lepas*.12);
      float gores=bmN(vec2(u.x/5.,u.y*2.7));
      w=mix(w,vec3(.12),.22*smoothstep(.60,.72,gores)*exp(-pow((u.y-.58)*4.2,2.)));
      w*=mix(vec3(1.),vec3(.62,.57,.48),exp(-max(u.y,0.)*(7.+12.*l1)));
      w*=1.-.12*bmNat(u.x,4.4,.004);
      kasar=.62;
    // lantai semen yang dihaluskan mesin: petak cor, bekas ban di jalur, tetesan oli di petak parkir
    }
    else if(K<1.5||(K>4.5&&K<5.5)){
      vec2 q=vPq.xz,x=q-vec2(0.,${f(PUSAT)});
      vec4 a=bmF(${f(L.beton)},q/3.3),b=bmF(${f(L.beton + 1)},q/3.3);
      float g=bmN(q/11.3),h=bmN(q.yx/1.7+.2),h2=bmN(q/4.7+.6),r=length(x),s=atan(x.x,x.y);
      vec2 X=dFdx(x),Y=dFdy(x),ds=vec2(x.y*X.x-x.x*X.y,x.y*Y.x-x.x*Y.y)/(r*r),dr=vec2(dot(x,X),dot(x,Y))/r;
      float ww=length(X)+length(Y);
      float s1=textureGrad(tS,vec3(s*.79577,r*.21,0.),vec2(ds.x*.79577,dr.x*.21),vec2(ds.y*.79577,dr.y*.21)).a,
        s2=textureGrad(tS,vec3(s*3.02394,r*.83,0.),vec2(ds.x*3.02394,dr.x*.83),vec2(ds.y*3.02394,dr.y*.83)).a;
      bool ramp=r>${f(TEPI)};
      float ku=ramp?abs(vPq.x-(vPq.x<7.2?5.:9.4)):abs(r-19.8),jejak=exp(-pow((ku-.74)/.2,2.))*clamp((s1-.28)*2.6,0.,
        1.)+.7*exp(-pow((ku-1.2)/.13,2.))*smoothstep(.5,.72,s1)+.35*exp(-pow(ku/1.9,4.))*s2*1.6;
      if(K>4.5)w=mix(w,vec3(.12,.12,.118),clamp(smoothstep(.44,.60,a.a*.35+h*.65+(g-.5)*.5)*.75+jejak*.5+.06,0.,1.));
      w*=mix(vec3(1.),nb(a),.38)*(1.+(g-.5)*.55+(h-.5)*.16+(h2-.5)*.3);
      kasar=.44+(b.b-.5)*.25+(g-.5)*.55+(h-.5)*.16+(h2-.5)*.3;
      if(!ramp){
        float nj=abs(fract(s/${f((Math.PI * 2) / BAGI)})-.5)*${f((Math.PI * 2) / BAGI)}*r;
        float nat=max(bmGaris(nj,.004,ww),bmGaris(min(abs(r-16.45),abs(r-23.15)),.004,ww));
        w*=1.-.4*nat;
        // retak rambut: garis sama tinggi dari bercak yang dilenturkan, hanya di sebagian lantai
        vec2 rq=q+(vec2(bmH(q/1.9),bmH(q.yx/2.3+.4))-.5)*1.1;
        float rt=bmH(rq/37.+.77),rw=fwidth(rt)*.8+5e-4;
        w*=1.-.3*smoothstep(.0012+rw,.0003,abs(rt-.5))*smoothstep(.46,.58,g);
        // noda cokelat bekas air dan tetesan kecil yang menghitam
        w*=mix(vec3(1.),vec3(.86,.72,.55),smoothstep(.50,.72,bmH(q/5.3+.6)*.6+bmH(q/13.)*.4)*.8);
        w*=1.-.4*smoothstep(.70,.80,bmH(q/2.1+.35));
        float oli=smoothstep(.60,.70,h*.55+h2*.45)*(exp(-pow((r-25.2)/1.4,2.))+exp(-pow((r-14.2)/1.2,2.)));
        w*=1.-.6*oli;
        kasar=mix(kasar,.2,oli*.7);
      }
      else{
        w*=1.-.88*bmNat(vPq.z+ku*.5,.24,.026)*step(ku,1.95);
        w*=1.-.25*smoothstep(.5,.7,h2);
        kasar=.5;
      }
      w*=1.-.55*clamp(jejak,0.,1.);
      kasar=clamp(kasar,.2,.9);
      lr=bmLr(b)*.4;
    // plafon dan balok dicat putih: bekas papan cetakan dan rembesan masih samar
    }
    else if(K<2.5){
      vec2 q=vU;
      vec4 a=bmF(${f(L.beton)},q/2.9+.37),b=bmF(${f(L.beton + 1)},q/2.9+.37);
      vec2 pp=q/vec2(1.22,2.44);
      float papan=bmAcak(floor(pp));
      w*=mix(vec3(1.),nb(a),.22)*(1.+(papan-.5)*.05+(bmN(q/8.3)-.5)*.2+(bmN(q.yx/1.9)-.5)*.08);
      w*=1.-.10*max(bmNat(q.x,1.22,.004),bmNat(q.y,2.44,.004));
      w*=1.-.14*smoothstep(.62,.74,bmN(q/6.3+.7)*.6+bmN(q/19.+.2)*.4);
      lr=bmLr(b)*.6;
    // tiang: cat loreng yang tergores mobil sampai betonnya kelihatan
    }
    else if(K<3.5){
      vec4 a=bmF(${f(L.plester)},u/1.3),c=bmF(${f(L.beton)},u/1.7+.2);
      w*=mix(vec3(1.),nb(a),.35)*(1.+d*.25+e*.2);
      float gores=bmN(vec2(u.x/3.1,u.y*2.9)),h=exp(-pow((u.y-.55)*2.3,2.));
      float lepas=smoothstep(.60,.66,l2*.4+gores*.35+l1*.25+.06*h);
      w=mix(w,vec3(.27,.26,.245)*nb(c),lepas*.3*step(u.y,1.4));
      w*=(1.-.5*exp(-u.y*5.))*(1.-.35*smoothstep(.52,.68,gores)*h);
      kasar=.6;
      lr=bmLr(bmF(${f(L.plester + 1)},u/1.3))*.8;
    // seng galvanis: sambungan tiap 1,2 m, buram dan berdebu
    }
    else if(K<4.5){
      w*=(1.+d*.7+e*.5)*(1.-.5*bmNat(u.x,1.2,.012))*(.92+.16*bmAcak(floor(vec2(u.x/1.2,2.))));
      kasar=.5;
    }
    else{
      w*=1.+d*.6+e*.3;
      kasar=.5;
    }
  }`;

// game di HP dan Ringan: tanpa retak rambut, dan noda yang sama ramainya diambil dari bercak yang sudah dibaca (enam bacaan gambar kurang)
const NODA = CAT.slice(CAT.indexOf('        // retak rambut'), CAT.indexOf('        float oli=')),
  ringankan = s => s.replace(NODA, '        w*=mix(vec3(1.),vec3(.86,.72,.55),smoothstep(.50,.72,h2*.6+g*.4)*.8);\n');

const FRAG = `${BERSAMA}${CAT}`,
  FRAG_ISI = `
    {
      float K=floor(vB.z+.5);
      vec3 w=diffuseColor.rgb;
      float kasar;
      vec2 lr;
      bmCat(K,w,kasar,lr);
      vec3 E=bmBuka(texture2D(bmL,vB.xy).rgb);
      if(K==0.||K==3.)E*=1.+clamp(lr.y,-.5,.5)*.75;
      else if(K==2.)E*=1.+(lr.x+lr.y)*.35;
      vec3 hasil=w*E;
      if(K==1.||K==5.){
        vec3 V=normalize(vMata),R;
        vec3 N=normalize(vec3(-lr.x*.10,1.,-lr.y*.10));
        V.xz=bmArah(V.xz);
        R=reflect(V,N);
        R.y=max(R.y,.006);
        float c=clamp(-V.y,0.,1.),a=mix(.02,.30,kasar*kasar),F=.036+.964*pow(1.-c,5.)*(1.-kasar*.72);
        float t=(${f(PLAFON - 0.24)}-vPq.y)/R.y;
        vec2 e=normalize(R.xz+1e-5);
        float k0=a*a*t*t,lampu=bmLampu(vPq.xz+R.xz*t,e,R.y,sqrt(k0/max(R.y*R.y,.0025)+.0022),sqrt(k0*max(R.y*R.y,.02)
          +.0022));
        /* di lantai yang dilihat miring kilapnya memanjang ke arah mata dan menyempit ke samping */vec2 xx=vPq.xz+R.xz*min(t,60.)-vec2(0.,${f(PUSAT)});
        float di=smoothstep(${f(TEPI + 1)},${f(TEPI - 1)},length(xx))*step(length(vPq.xz-vec2(0.,${f(PUSAT)})),${f(TEPI)});
        hasil=hasil*(1.-F)+F*(bmSekitar(vPq,R,a)+vec3(1.,.985,.95)*min(lampu*.6,14.)*di);
      }
      diffuseColor.rgb=hasil;
    }`;

export function buatBahan(T, { tS, cahaya, hemat = false }) {
  const uni = {
    bmL: { value: cahaya },
    tS: tS || { value: null },
    bmNol: { value: new T.Vector2() },
    bmNyala: { value: 0 },
  };
  const isi = s => (hemat ? ringankan(s) : s);
  const dalam = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide });
  dalam.name = 'basemendalam';
  dalam.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader =
      VERT + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + VERT_ISI);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + isi(FRAG))
      .replace('#include <color_fragment>', '#include <color_fragment>' + FRAG_ISI);
  };
  dalam.customProgramCacheKey = () => 'basemendalam4' + (hemat ? 'h' : '');
  // bagian ramp yang masih kena matahari: bahan biasa dengan cat dan beton yang sama
  const luar = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide });
  luar.name = 'basemenluar';
  luar.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader =
      VERT + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + VERT_ISI);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + isi(CAT))
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n{float kasar;vec2 lr;vec3 w=diffuseColor.rgb;bmCat(floor(vB.z+.5),w,kasar,lr);diffuseColor.rgb=w;}',
      );
  };
  luar.customProgramCacheKey = () => 'basemenluar3' + (hemat ? 'h' : '');
  return { dalam, luar, uni };
}

// Benda yang lewat di basemen (mobil, mobil lawan, pembatas): cahaya matahari dan langitnya diganti cahaya lampu yang
// paling dekat, dan pantulannya diganti ruang basemennya, dihitung per titik.
// Jadi cahayanya berjalan di badan mobil waktu lewat di bawah lampu, dan tidak ada pohon di kacanya. Di luar basemen
// cabangnya dilewati. dalam = isi kabin: cahayanya cuma lewat jendela
const GLSL_KENA = `
uniform vec2 bmNol;uniform float bmNyala;${BERSAMA}
float bmDirect(vec3 o,vec3 n){vec2 x=o.xz-vec2(0.,${f(PUSAT)});
  float k=floor(atan(x.x,x.y)/${f((Math.PI * 2) / BAGI)}),e=0.;
  for(int j=0;j<2;j++){
    float q=(k+float(j))*${f((Math.PI * 2) / BAGI)};
    vec2 c=vec2(sin(q),cos(q)),a=vec2(c.y,-c.x),b=c*${f((JALUR[0] + JALUR[1]) / 2)};
    b+=a*clamp(dot(x-b,a),-.75,.75);
    vec3 v=vec3(b.x-x.x,${f(PLAFON - 0.24)}-o.y,b.y-x.y);
    float d2=dot(v,v),w=max(1.-d2/60.,0.);
    e+=max(dot(n,v)/sqrt(d2)*.92+.08,0.)*w*w/(d2+.35);
  }
  return e*${f(KUAT)};
}`,
  kena = dalam => `
    if(bmNyala>0.){
      vec3 bw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
      vec2 bq=bmKe(bw.xz-bmNol);
      float br=length(bq-vec2(0.,${f(PUSAT)})),bg=smoothstep(37.,26.,bq.y)*((br<${f(TEPI + 0.3)}||(bq.x>1.6&&bq.x<12.8&&bq.y>18.))&&bw.y<2.4?1.:0.);
      if(bg>0.){
        vec3 bo=vec3(bq.x,min(bw.y,${f(PLAFON - 0.3)}),bq.y),bn=inverseTransformDirection(geometryNormal,viewMatrix);
        bn.xz=bmArah(bn.xz);
        float siang=.9*exp((min(bq.y,37.)-33.5)/3.4);
        vec3 E=vec3(1.,.985,.95)*(mix(.10,.20,bn.y*.5+.5)+bmDirect(bo,bn)*${
          dalam ? '.30' : '1.'
        })+vec3(.86,.95,1.05)*siang*${dalam ? '.5' : '1.'};${dalam ? 'E*=.62;' : ''}
        reflectedLight.directDiffuse*=1.-bg;
        reflectedLight.directSpecular*=1.-bg;
        irradiance*=1.-bg;
#ifdef USE_CLEARCOAT
        clearcoatSpecularDirect*=1.-bg;
#endif
#ifdef USE_ENVMAP
        iblIrradiance=mix(iblIrradiance,E*PI,bg);
        {
          float a=max(material.roughness*material.roughness*1.1,.012);
          vec3 R=inverseTransformDirection(normalize(mix(reflect(-geometryViewDir,geometryNormal),geometryNormal,
            material.roughness*material.roughness*.5)),viewMatrix);
          R.xz=bmArah(R.xz);
          vec3 c=${dalam ? 'E*.35' : 'bmSekitar(bo,R,a)+vec3(.86,.95,1.05)*siang*.6'};${
            dalam
              ? ''
              : `if(R.y>.03){
       float t=(${f(PLAFON - 0.24)}-bo.y)/R.y,k=a*a*t*t;
       c+=vec3(1.,.985,.95)*min(bmLampu(bo.xz+R.xz*t,normalize(R.xz+1e-5),R.y,sqrt(k/(R.y*R.y)+.0022),sqrt(k+.0022)),
         14.);
     }`
          }radiance=mix(radiance,c,bg);
        }
#ifdef USE_CLEARCOAT
        {
          float a=max(material.clearcoatRoughness*material.clearcoatRoughness*1.1,.012);
          vec3 R=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix);
          R.xz=bmArah(R.xz);
          vec3 c=bmSekitar(bo,R,a)+vec3(.86,.95,1.05)*siang*.6;
          if(R.y>.03){
            float t=(${f(PLAFON - 0.24)}-bo.y)/R.y,k=a*a*t*t;
            c+=vec3(1.,.985,.95)*min(bmLampu(bo.xz+R.xz*t,normalize(R.xz+1e-5),R.y,sqrt(k/(R.y*R.y)+.0022),
              sqrt(k+.0022)),14.);
          }
          clearcoatRadiance=mix(clearcoatRadiance,c,bg);
        }
#endif
#endif
      }
    }
#include <lights_fragment_end>`;
export function kenaCahaya(uni, m, { dalam = false } = {}) {
  if (m.userData.basemen || !m.isMeshStandardMaterial) return;
  m.userData.basemen = true;
  const lama = m.onBeforeCompile,
    kunci = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => {
    lama?.call(m, s, r);
    s.uniforms.bmL = uni.bmL;
    s.uniforms.bmNol = uni.bmNol;
    s.uniforms.bmNyala = uni.bmNyala;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_KENA)
      .replace('#include <lights_fragment_end>', () => kena(dalam));
  };
  m.customProgramCacheKey = () => kunci() + '|basemen2' + (dalam ? 1 : 0);
}
