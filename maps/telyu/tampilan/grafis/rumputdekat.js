// Tanah dari dekat sampai ketinggian drone, hanya di mutu Tinggi dan Ultra. Dipakai benda/tanah/ (halaman kampus) dan
// tampilan/nyata/ (kebun di sekitarnya, pelat batu).
//   fk(lapis, p, a, b, z, n, px)   foto tanah (nisbah, rata-rata 1) yang butirnya selalu sehalus titik layar: p
//     letak (m), a b turunannya, z lebar foto aslinya (m),
// n titik foto per titik layar, px lebar titik layar di tanah (m). Ukurannya juga berayun pelan, jadi ulangannya
// tidak terbaca
//   sobek(t, g)                    batas tanah gundul yang bergerigi menurut foto, bukan peralihan halus
//   rumputDekat(C, p, a, b, V, px, gundul, g)   C warna yang diubah, V arah pandang di dunia, gundul 0..1 = tanah terbuka, g = petakRumput()
import { SURYA } from './inti.js';
import { LT } from '../bahan.js';
const n = Math.hypot(SURYA[0], SURYA[2]);
export const GLSL_FOTO = `
  float rdH(vec2 p){
    vec3 q=fract(p.xyx*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float rdN(vec2 p){
    vec2 i=floor(p),f=p-i;
    f=f*f*(3.-2.*f);
    return mix(mix(rdH(i),rdH(i+vec2(1.,0.)),f.x),mix(rdH(i+vec2(0.,1.)),rdH(i+1.),f.x),f.y);
  }
  vec4 fkS(float l,vec2 p,vec2 a,vec2 b,float z,float i){
    float q=i*2.1+l*.7,c=cos(q),d=sin(q),s=1./(z*exp2(i));
    mat2 m=mat2(c,d,-d,c);
    return ft(l,m*p*s+sin(vec2(3.1,7.7)*(i+l)),m*a*s*.75,m*b*s*.75);
  }
  vec3 fk(float l,vec2 p,vec2 a,vec2 b,float z,float n,float px){
    float v=max(0.,log2(px*1024./(z*n))+(rdN(p/3.7+l)+rdN(p/19.+l*3.)-1.)*1.5),i=floor(v),f=smoothstep(.32,.68,v-i);
    vec4 t;
    if(f<=0.)t=fkS(l,p,a,b,z,i);
    else if(f>=1.)t=fkS(l,p,a,b,z,i+1.);
    else t=mix(fkS(l,p,a,b,z,i),fkS(l,p,a,b,z,i+1.),f);
    return nb(t);
  }
  float rdL(vec3 c){
    return dot(c,vec3(.3,.6,.1));
  }
`;
export const GLSL_RUMPUT =
  GLSL_FOTO +
  `
    vec3 petakRumput(vec2 p,vec2 a,vec2 b,float px){
      return fk(${LT.petak},p,a,b,2.4,2.3,px);
    }
    // warna foto apa adanya dengan terang ls: hijau foto Eropa digeser sedikit ke rumput gajah mini di sini
    vec3 rdW(vec3 f,vec3 rata,float ls,vec3 geser){
      vec3 c=f*rata;
      float l=max(rdL(c),.002),m=l/rdL(rata);
      return mix(vec3(l),c,.92)/l*geser*ls*mix(1.03,m,.74);
    }
    float sobek(float t,vec3 g){
      float s=(g.r/max(g.g,.05)-1.)*1.1+(1.-rdL(g))*.10;
      return smoothstep(.34,.62,t+s*smoothstep(.02,.22,t))*.94;
    }
    // rumpun: dua ukuran bertetangga dicampur menurut jauhnya, jadi rincinya tidak pernah meloncat
    float rdR(vec2 p,float s,float f){
      return mix(rdN(mat2(.8,.6,-.6,.8)*p/s),rdN(mat2(.6,.8,-.8,.6)*p/(s*2.)+7.),f)*.62+rdN(p/(s*4.3)+19.)*.38;
    }
    void rumputDekat(inout vec3 C,vec2 p,vec2 a,vec2 b,vec3 V,float px,float gundul,vec3 g){
      float k=1.-smoothstep(.8,2.,px);
      if(k<=0.)return;
      float hd=1.-gundul,dk=1.-smoothstep(.012,.040,px),F=.5,l=0.;
      vec2 q=p;
      if(dk>0.){ // paralaks: menembus lapisan setinggi rumput dari atas, berhenti di rumpun pertama yang kena
        float lv=log2(max(px*1.9,.030)/.030),li=floor(lv),f=lv-li,s=.030*exp2(li),w=s*(1.+f),tg=min(w*1.15,.13)
          *(.35+.65*hd);
        vec2 e=V.xz/max(-V.y,.16)*tg;
        float t=1.;
        for(int i=0;i<4;i++){
          F=rdR(p-e*t,s,f);
          if(F>t)break;
          t-=.24;
        }
        q=p-e*max(t,0.)*dk;
        float sl=rdR(q+vec2(${(SURYA[0] / n).toFixed(4)},${(SURYA[2] / n).toFixed(4)})*w*.55,s,f);
        l=clamp((F-sl)*2.2,-1.,1.);
      }
      float a1=rdN(q/.47+3.),a2=rdN(q/1.9+41.),a3=rdN(q/6.3+11.),ls=rdL(C);
      vec3 h=fk(${LT.helai},q,a,b,.95,2.6,px),D=C,S=C; // helai; g = belang rumput, lumut, dan ranting dari foto yang sama
      // warna per petak: hijau segar, dan yang mengering
      D=mix(D,vec3(.92,1.06,.48)*ls*1.02,.36*smoothstep(.40,.75,a2*.6+a1*.4));
      D=mix(D,vec3(1.34,1.08,.60)*ls*1.04,.38*smoothstep(.50,.74,(1.-a2)*.45+a3*.30+(1.-a1)*.25+(g.r-g.g)*.22));
      D=mix(D*mix(1.,rdL(g),.74),rdW(g,vec3(.338,.315,.118),ls,vec3(.92,1.05,.72)),.62);
      D*=mix(1.,rdL(h),mix(.80,1.,dk));
      // tambalan gulma berdaun lebar: lebih hijau dan lebih tua, tepinya mengikuti foto
      vec3 w=fk(${LT.gulma},q+9.,a,b,1.7,2.2,px);
      float wh=clamp(w.g/max(w.r,.05)-.94,0.,1.),wm=smoothstep(.50,.62,rdN(q/3.1+77.)*.60+a1*.25+wh*.35);
      // hijau menyala dari foto diredam
      D=mix(D,rdW(w,vec3(.240,.223,.081),ls,vec3(.95,1.01,.80))*.92,wm*.70);
      D.g=mix(D.g,min(D.g,D.r*1.30),.75);
      // tanah terbuka: kerikil, remah, dan sisa rumput pendek
      {
        vec3 u=fk(${LT.kersik},q+31.,a,b,1.3,2.,px);
        S=mix(C*rdL(u),rdW(u,vec3(.287,.235,.139),ls,vec3(1.04,.99,.92)),.6);
      }
      D=mix(D,S,smoothstep(.15,.75,gundul));
      D*=mix(1.,(.74+.52*smoothstep(.12,.88,F))*(1.+.22*l),dk*mix(.45,1.,hd));
      // bunga kecil putih dan kuning, dan daun gugur yang tergeletak
      {
        vec2 z=q/.19,o=floor(z);
        float h=rdH(o+5.);
        if(h<.10*smoothstep(.42,.70,a2)*hd&&px<.03){
          vec2 e=(fract(z)-.5-(vec2(rdH(o+17.),rdH(o+23.))-.5)*.7)*.19;
          D=mix(D,h*97.-floor(h*97.)<.7?vec3(.55,.55,.48):vec3(.55,.40,.05),(1.-smoothstep(.006,.011+px*.5,length(e)))
            *min(1.,.02/max(px,.004)));
        }
      }
      {
        vec2 z=q/.42+.3,o=floor(z);
        float h=rdH(o+61.);
        if(h<.05+.20*smoothstep(.55,.85,a3)){
          float a=h*61.,cs=cos(a),sn=sin(a);
          vec2 e=(fract(z)-.5-(vec2(rdH(o+71.),rdH(o+83.))-.5)*.6)*.42;
          e=mat2(cs,sn,-sn,cs)*e;
          float r=.030+.030*fract(h*331.),d=abs(e.y)-r*.42*(1.-e.x*e.x/(r*r));
          D=mix(D,mix(vec3(.17,.105,.050),vec3(.36,.26,.13),fract(h*523.))*(e.y>0.?1.15:.8),step(abs(e.x),r)
            *(1.-smoothstep(-px*.4,px*.6+.001,d))*min(1.,.045/max(px,.01)));
        }
      }
      C=mix(C,D,k);
    }
`;
