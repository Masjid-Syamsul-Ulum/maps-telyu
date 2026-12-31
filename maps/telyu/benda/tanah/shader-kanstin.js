// Shader kanstin dan beton cor. Dipasang susun.js ke bahan 'kanstin'.
// Mengubah isinya harus menaikkan nomor kunci tultkanstin di susun.js.
import { ACAK } from './shader-datar.js';
import { GLSL_LERENG, petaLereng } from '../../tampilan/lereng-gambar.js';

// ---------- kanstin dan beton cor: cat, gompal di tepi, sambungan, dan tanah di kaki dihitung di shader
export const KV_DEK = `#include <common>
attribute vec4 aK;varying vec4 vP;flat varying float vJ;varying vec2 vQ;varying vec3 vW;${GLSL_LERENG()}`;
// vW.y = tinggi di atas tanahnya, juga di jalan yang miring
export const KV_ISI = `#include <project_vertex>
{vJ=floor(aK.w+.001);vP=vec4(aK.xyz,floor((aK.w-vJ)*64.+.5));vQ=uv;vW=position;${petaLereng() ? 'vW.y-=lereng(vW.xz);' : ''}}`;
export const KF_DEK = `#include <common>
  uniform highp sampler2DArray tS;
  uniform sampler2D tM;
  uniform vec4 uM;
  flat varying float vJ;
  varying vec4 vP;
  varying vec2 vQ;
  varying vec3 vW;${ACAK}`;
export const KF_ISI = `
  vec3 C;
  vec2 nr=vec2(0.);
  float rg=.8,ao=1.;
  {
    vec4 t=texture(tS,vec3(vQ/.62,0.)),d=texture(tS,vec3(vQ/2.3+.31,0.)),e=texture(tS,vec3(vQ/5.9+.7,0.));
    float b=floor(vP.x),fr=vP.x-b,ej=min(fr,1.-fr)*.62,h=hs(vec2(b,vP.w*5.+1.)),h2=hs(vec2(b+40.,vP.w*3.+2.)),ht=-vP.z,
      px=length(fwidth(vQ))*.7;
    float ed=length(vec2((1.-abs(vP.y))*.085,ht)); // jarak ke rusuk atas
    vec2 dA=dFdx(vQ),dB=dFdy(vQ),gs=vec2(h,h2)*7.;
    vec4 bn=ft(11.,vQ/.95+gs,dA/.95,dB/.95),br=ft(12.,vQ/.95+gs,dA/.95,dB/.95);
    vec3 fb=nb(bn);
    nr=lr(t)*.38+lr(br)*1.6;
    rg=br.b;
    if(vJ<.5){
      float pt=mod(b,2.),au=d.a*.62+t.a*.38; // aus
      // kelupasan cat dari foto
      vec4 ck=ft(13.,vQ/1.15+gs.yx,dA/1.15,dB/1.15),cr=ft(14.,vQ/1.15+gs.yx,dA/1.15,dB/1.15);
      float kp=smoothstep(1.3,2.6,nb(ck).r);
      float gp=smoothstep(.007,-.004,min(ed,ej+.004)-(au-.50)*.13); // gompal di rusuk dan ujung
      float sk=clamp(kp*smoothstep(.36,.60,e.a*.55+d.a*.45+(h-.5)*.35),0.,1.),lk=max(gp*.35,sk*.16);
      vec3 pu=mix(vec3(.80,.79,.765),vec3(.60,.575,.52),smoothstep(.42,.74,d.a*.7+e.a*.3+(h-.5)*.30))*(.62+.38*fb),
        hi=mix(vec3(.013,.013,.014),vec3(.040,.040,.041),smoothstep(.40,.66,e.a*.6+d.a*.4+(h-.5)*.2))*(.4+.6*fb);
      vec3 bt=vec3(.285,.262,.225)*fb*tr(t.b);
      C=mix(pt>.5?pu:hi,pt>.5?bt:mix(bt,vec3(.45,.44,.42)*fb,.35),lk);
      nr*=.6;
      nr=mix(nr*.7,nr+lr(cr)*1.5,lk);
      rg=mix(.62,br.b,lk);
      C*=.90+.20*t.a;
    // dinding rendah talang asrama dicat merah bata
    }
    else{
      C=mix(vec3(.36,.318,.258),vec3(.48,.438,.366),d.a)*fb*(.62+.76*e.a)*(.90+.20*h)*mix(1.,tr(t.b),.45);
      C=mix(C,C*vec3(.42,.46,.34),smoothstep(.50,.72,e.a*.6+d.a*.4)*.35);
      if(vJ<1.5&&vW.x<-18.2&&vW.x>-23.4&&vW.z<5.2&&vW.z>-99.&&vP.w>-1.&&vW.y>.02)C=mix(C,vec3(.190,.036,.034)
        *fb*(.75+.5*d.a),smoothstep(.17,.20,vP.z<0.?vW.y-vP.z:vW.y)*.9);
    }
    float ld=smoothstep(.046,.0,vW.y+(d.a-.5)*.10); // tanah menempel di kaki
    C=mix(C,vec3(.105,.080,.056)*(.55+.9*t.a),ld*.72);
    C=mix(C,vec3(.20,.165,.125)*(.6+.8*t.a),smoothstep(.52,.70,e.a*.5+t.a*.5)*.30*smoothstep(.03,.0,ht));
    float gj=1.-smoothstep(.0018+.003*t.a,.0045+.003*t.a+px,ej);
    if(vJ<1.5){
      C=mix(C,vec3(.075,.066,.054)*(.5+t.a),gj*.85);
      nr.x+=(fr<.5?1.:-1.)*smoothstep(.020,.004,ej)*.55*(1.-smoothstep(.004,.02,px));
      nr+=(vec2(h,h2)-.5)*vec2(.05,.10);
    }
    ao=mix(1.,.55,smoothstep(.06,.0,vW.y));
  }
  diffuseColor.rgb=C;`;
export const NORMAL_KANSTIN = `#include <normal_fragment_maps>
  {
    vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
    vec2 s0=dFdx(vQ),s1=dFdy(vQ);
    vec3 bp=cross(b,normal),ap=cross(normal,a),Tt=bp*s0.x+ap*s1.x,Bb=bp*s0.y+ap*s1.y;
    float dt=max(dot(Tt,Tt),dot(Bb,Bb));
    if(dt>0.)normal=normalize(normal-(Tt*nr.x+Bb*nr.y)*inversesqrt(dt));
  }`;
export const AO_ISI = `#include <aomap_fragment>
reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;`;
