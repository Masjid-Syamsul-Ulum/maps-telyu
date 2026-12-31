// Shader permukaan datar (jalan, petak, tanah, rumput, beton, cat). Dipasang susun.js ke bahan 'lahan'.
// Mengubah isinya harus menaikkan nomor kunci tultlahan di susun.js.
import { GLSL_RUMPUT } from '../../tampilan/grafis/rumputdekat.js';
import { GLSL, LT } from '../../tampilan/bahan.js';

// ---------- satu bahan untuk semua permukaan datar: jenisnya dipilih per segitiga, tekstur dari satu susunan
// jenis: 0 jalan (tulang ikan tertutup lapisan debu dan karet ban) 1 lajur 2 petak grass-block 3 bata merah 4 tanah
// jerami 5 rumput 6 aspal 7 beton 8 setapak 9 plaza 10 lantai hijau 11 cat putih 12 cat kuning 13 selokan 14 tutup
// saluran
export const VERT_DEK = `#include <common>
attribute vec4 aS,aT;flat varying vec2 vK;varying vec4 vU;varying vec2 vW;varying vec3 vTg,vBt;`;
export const VERT_ISI = `#include <project_vertex>
  gl_Position.z+=aS.w*4.8e-7*gl_Position.w;
  vK=aS.zz;
  vU=vec4(aS.xy,aT.zw);
  vW=position.xz;
  {
    float K=floor(aS.z+.001);
    vK=vec2(K,floor((aS.z-K)*64.+.5));
    float c=cos(aT.x),s=sin(aT.x);
    vTg=normalMatrix*vec3(c,0.,s);
    vBt=normalMatrix*vec3(-s*aT.y,0.,c*aT.y);
  }`;
export const ACAK = `float hs(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hs2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 lr(vec4 t){return(t.rg*2.-1.)*1.2;}float tr(float b){return 2.*b*b;}
${GLSL}`;
export const FRAG_DEK = `#include <common>
  uniform highp sampler2DArray tS;
  uniform sampler2D tM;
  uniform vec4 uM;
  uniform vec2 uG;
  flat varying vec2 vK;
  varying vec4 vU;
  varying vec2 vW;
  varying vec3 vTg,vBt;${ACAK}
#ifndef HEMAT
  ${GLSL_RUMPUT}float tajam1(float v,float k){
    return clamp(1.+(v-1.)*k,.35,1.9);
  }
#endif
  // tanah gundul di mulut gawang
  const vec3 GAWANG[8]=vec3[8](vec3(-539.,387.,3.2),vec3(-560.,388.,1.8),vec3(-522.,388.,1.8),vec3(-515.,398.,1.7),
    vec3(-515.,424.,1.7),vec3(-564.,402.,1.7),vec3(-548.,436.,1.7),vec3(-528.,436.,1.7));
  // batas kebun kolam, sama dengan tempat/tengah.js
  const vec2 KEBUN[12]=vec2[12](vec2(-168.0,101.0),vec2(-137.0,82.6),vec2(-137.0,100.0),vec2(-134.0,126.0),vec2(-104.0,
    128.0),vec2(-104.0,136.0),vec2(-122.0,146.0),vec2(-137.0,160.0),vec2(-156.0,152.0),vec2(-166.0,141.0),vec2(-190.0,
    141.0),vec2(-190.0,104.0));
  float bh(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);
  }
  vec4 ub(vec2 p,vec2 a,vec2 b){
    return textureGrad(tS,vec3(p,0.),a,b);
  }
  // gF = seberapa jauh: 0 dekat, 1 kemiringan foto sudah rata di dalam satu titik layar, jadi cukup dibaca rata-ratanya. gM = lebar titik layar di tanah (m)
  float gF=0.,gM=0.;
  vec4 rt(float l,vec2 p,vec2 a,vec2 b){
    vec4 q=vec4(.5,.5,.5,1.);
    if(gF>0.)q=textureLod(tS,vec3(.5,.5,l),12.);
    if(gF<1.){
      vec4 t=ft(l,p,a,b);
      q=gF>0.?mix(t,q,gF):t;
    }
    return q;
  }
  // corak lebar: tidak perlu penajaman miring
  vec4 ul(float l,vec2 p,float s){
    return textureGrad(tS,vec3(p,l),vec2(gM/s,0.),vec2(0.,gM/s));
  }
  // butir foto dipertajam: makin jauh fotonya makin rata dirata-ratakan kartu grafis, jadi selisih yang tersisa
  // dikuatkan lagi. Yang dikuatkan sudah disaring, jadi tidak berkerlip; lewat belasan meter kembali seperti semula
  // supaya ulangannya tidak terbaca
  // kira-kira f pangkat gN, tanpa pow
  float gN=1.;
  vec3 tajam(vec3 f){
    return f*max(1.+(gN-1.)*(f-1.),.12);
  }
  // tulang ikan 21 x 10,5 cm: foto 24 x 24 sel. o = nomor bata; tiap gugus bata mengambil tempat
  // lain di foto (geseran yang menjaga pola), jadi tidak ada ulangan
  void tulang(vec2 P,vec2 dX,vec2 dY,out vec2 o,out vec4 t,out vec4 r){
    vec2 g=P/.105;
    o=floor(g);
    float m=mod(o.x-o.y,4.);
    if(m>.5&&m<1.5)o.x-=1.;
    else if(m>1.5&&m<2.5)o.y-=1.;
    vec2 c=hs2(floor((o+hs2(o+3.)*5.)/11.)+17.);
    float k=floor(c.y*24.);
    vec2 u=(g+vec2(k+4.*floor(c.x*6.),k))/24.;
    t=ft(1.,u,dX/2.52,dY/2.52);
    r=rt(2.,u,dX/2.52,dY/2.52);
  }
  // grass-block: foto 16 x 16 setengah petak, gugus acak per keping
  void keping(vec2 P,vec2 dX,vec2 dY,float sd,out vec2 id,out vec4 t,out vec4 r){
    vec2 z=vec2(1.4,1.3256),u=P/z;
    id=floor(u*4.);
    vec2 h=hs2(id+sd*vec2(37.,91.)+5.);
    u+=vec2(floor(h.x*8.)/8.,floor(h.y*4.)/4.);
    t=ft(3.,u,dX/z,dY/z);
    r=rt(4.,u,dX/z,dY/z);
  }
  // dua contoh foto yang digeser acak lalu dicampur menurut tinggi: untuk tanah, rumput, aspal, beton
  void acakf(float l,vec2 p,vec2 a,vec2 b,float k,out vec4 t,out vec4 r){
#ifdef HEMAT
    t=ft(l,p,a,b);
    r=rt(l+1.,p,a,b);
#else
    float i=floor(k),f=k-i;
    vec2 q=sin(vec2(3.,7.)*i),w=sin(vec2(3.,7.)*(i+1.));
    vec4 x=ft(l,p+q,a,b),y=ft(l,p+w,a,b);
    f=smoothstep(.3,.7,f+.35*(y.a-x.a));
    t=mix(x,y,f);
    r=gF==1.||f<.02?rt(l+1.,p+q,a,b):f>.98?rt(l+1.,p+w,a,b):mix(rt(l+1.,p+q,a,b),rt(l+1.,p+w,a,b),f);
#endif
  }
  // selapis daun gugur: satu daun acak per sel, bentuk lonjong runcing, tulang tengah, bayangan tipis di bawahnya
  vec4 daun(vec2 w,float s,float ds,float px,inout vec2 nr){
    vec2 o=floor(w/s),f=w-(o+.5)*s,h=hs2(o+s*777.),k=hs2(o.yx*1.7+s*333.);
    if(h.x>ds)return vec4(0.);
    float u=fract(h.x*97.1+k.x*13.7),a=.0095+.017*u*u+.005*k.y,b=a*(.26+.38*fract(k.y*31.3)),q=h.y*6.2832,c=cos(q),
      n=sin(q);
    f-=(k-.5)*max(0.,s-2.1*a);
    vec2 l=vec2(f.x*c+f.y*n,-f.x*n+f.y*c);
    l.y+=(l.x*l.x/a-.4*a)*(k.x-.5)*.9;
    float t=l.x/a,m=b*(1.-t*t)*(1.+.4*t),e=abs(l.y)-m,by=abs(t)<1.?smoothstep(px*.6+.0004,-px*.6-.0004,e):0.,
      t2=(l.x-.003)/a,by2=abs(t2)<1.12?smoothstep(.004,-.003,abs(l.y-.003)-b*1.1*(1.05-t2*t2*.8)):0.;
    vec3 C=u<.34?vec3(.44,.285,.125):u<.54?vec3(.54,.36,.075):u<.80?vec3(.200,.108,.048):vec3(.46,.34,.19);
    C*=(.62+.62*k.y)*(l.y>0.?1.08:.80)*(1.-.35*smoothstep(.0012,.0004,abs(l.y))*step(abs(t),1.));
    nr=mix(nr,vec2(-n,c)*(l.y>0.?.38:-.38),by);
    return vec4(mix(vec3(0.),C,by),max(by,by2*.42));
  }
  float grs(float d,float w,float px){
    return min(1.,(2.*w+.002)/px)*(1.-smoothstep(w-px*.6,w+px*.6+.0012,d));
  }`;
export const FRAG_ISI = `
  vec3 C=vec3(.3);
  vec2 nr=vec2(0.);
  float rg=.93,ao=1.;
  {
    // 0 di halaman TULT: batakonya seragam dan sering disapu
    float tl=1.-smoothstep(-22.,-19.,vW.x)*smoothstep(33.,29.,vW.x)*smoothstep(-80.,-76.,vW.y)*smoothstep(24.,20.,vW.y);
    int K=int(vK.x+.5);
    float sd=vK.y;
    vec2 P=vU.xy,E=vU.zw,dX=dFdx(P),dY=dFdy(P),wX=dFdx(vW),wY=dFdy(vW);
    float px=max(length(dX),length(dY)),dkt=1.-smoothstep(.02,.075,px),jh=smoothstep(.014,.05,px);
    gM=sqrt(length(dX)*length(dY));
    gF=smoothstep(.07,.13,gM);
    gN=1.+(.65+1.*smoothstep(.002,.013,gM))*(1.-smoothstep(.030,.095,gM));
    vec2 mu=(vW-uM.xy)/uM.zw,te=smoothstep(vec2(.499),vec2(.44,.45),abs(mu-.5));
    vec4 mc=mix(vec4(1.,K==0?.36:.5,K==4?.24:K==0?.9:.5,.5),texture2D(tM,clamp(mu,.002,.998)),
      K==0?te.x*te.y:step(.0001,te.x*te.y));
    float dk=mc.r*1.25,rl=mc.g*2.,fm=mc.b,kb=0.;
    // jenis 4 sd 40 ke atas = tanah kebun yang selalu teduh: corak sd - 28, jauh lebih gelap
    if(K==4&&sd>39.){
      sd-=28.;
      kb=1.;
    }
    float k8=mc.a*9.+vW.x*.021+vW.y*.013;
    vec4 t,r;
    vec4 d=ul(0.,P/6.1,6.1),e=ul(0.,P*mat2(.8,.6,-.6,.8)/2.3+.37,2.3);
    d.a=mix(d.a,.5,jh);
    e.a=mix(e.a,.5,jh*.8);
    if(K<=1||K==11||K==12){ // batako tulang ikan; cat = lapisan aus di atasnya
      vec2 o;
      tulang(P,dX,dY,o,t,r);
      vec2 h=hs2(o+7.),k=hs2(o.yx+91.);
      float lp=K==0||sd>.5?mix(.30,.90,fm):fm*.45;
      nr=lr(r)*(1.35-.65*lp)+(k-.5)*.045*dkt*(1.-.6*lp);
      float v=((h.x-.5)*.26+(h.y>.93?.15:0.)-(h.y<.06?.16:0.))*(.55+.45*tl);
      vec3 w=mix(vec3(.205,.187,.152),vec3(.222,.186,.146),k.x);
      w=mix(w,vec3(.228,.176,.142),step(.955,k.y));
      vec3 f=nb(t);
      f=tajam(mix(vec3(dot(f,vec3(.33))),f,.75));
      f=mix(mix(vec3(1.02),f,mix(.75,.24,smoothstep(.22,.44,t.a))),f,tl);
      nr*=.45+.55*tl;
      w=mix(w*vec3(1.16,1.07,.96),w,tl);
      C=w*.60*(1.+v*mix(.35,1.,dkt)*(1.-.5*lp))*mix(f,sqrt(max(f,vec3(.02))),lp*.55);
      // pasir mengisi celah di jalan yang ramai
      float cl=1.-smoothstep(.26,.50,t.a);
      C=mix(C,vec3(.205,.165,.115)*(.5+.6*d.a),cl*lp*.45*dkt);
      C=mix(vec3(dot(C,vec3(.33))),C,.66)*vec3(1.035,.995,.97);
      C*=mix(1.,.62+.76*e.a,(.30+.35*lp)*(.45+.55*tl));
      C=mix(C,vec3(dot(C,vec3(.33)))*mix(vec3(1.06,1.,.90),vec3(1.03,1.,.965),tl),mix(.62,.30*lp,tl));
      rg=mix(r.b,.80,lp*.35);
      ao=mix(1.,r.a,dkt);
#ifndef HEMAT
      {
        vec2 q=o*.105;
        float br=bh(q/1.7+40.)*.60+bh(q/.62+3.)*.40,ba=smoothstep(.70,.705,br),tu=smoothstep(.325,.32,br),
          lm=cl*smoothstep(1.5,.15,dk)*smoothstep(.34,.56,bh(vW/1.1+63.));
        // batako pengganti lebih muda warnanya; lumut dan rumput di celah dekat kanstin
        C=mix(C,vec3(dot(C,vec3(.33)))*vec3(1.13,1.10,1.05),ba*.60*(.4+.6*tl));
        C*=1.-.20*tu*(.4+.6*tl);
        C=mix(C,mix(vec3(.062,.074,.026),vec3(.100,.096,.044),k.y)*(.6+.8*t.a),lm*.92*dkt);
        nr+=(vec2(bh(vW/1.9+5.),bh(vW.yx/1.9+27.))-.5)*.16*(1.-gF);
        float sp=smoothstep(.54,.70,bh(vW/.9+81.)*.6+bh(vW/.23+7.)*.4)*smoothstep(.42,.66,bh(vW/7.7+19.)
          +.35*smoothstep(1.6,.2,dk));
        C=mix(C,vec3(.215,.180,.130)*(.7+.5*d.a),sp*.62*(.25+.75*tl));
        // tetesan oli di petak parkir // pasir tersapu angin
        {
          float ol=bh(vW/.62+140.)*.62+bh(vW/.17+9.)*.38,oz=smoothstep(.45,.62,bh(vW/5.2+71.));
          C*=1.-.52*smoothstep(.69,.735,ol)*oz*(.4+.6*tl);
          rg-=.16*smoothstep(.70,.75,ol)*oz;
        }
      }
#endif
      if(K>=11){
        vec4 q=ft(13.,P/2.1,dX/2.1,dY/2.1);
        float w2=K==11?.80:sd>.5?.38:.5,cv=smoothstep(.30,.60,w2*.62+(e.a-.5)*1.3+(t.a-.55)*.55-smoothstep(1.2,2.4,
          nb(q).r)*.45*dkt-hs(o+3.)*.12*dkt)*grs(abs(E.x),E.y,px);
        vec3 ct=K==11?vec3(.62,.605,.56):vec3(.46,.335,.10);
        C=mix(C,ct*(.45+.55*f),cv*(K==11?.93:sd>.5?.50:.66));
        rg=mix(rg,.62,cv);
      }
    // grass-block
    }
    else if(K==2){
      vec2 id;
      keping(P,dX,dY,sd,id,t,r);
      vec2 h=hs2(id+sd*vec2(37.,91.)),k=hs2(id.yx+sd*13.+5.);
      nr=lr(r)*1.15+(k-.5)*.035*dkt;
      vec3 w=mix(vec3(.243,.198,.150),vec3(.252,.214,.168),k.x);
      float v=(h.x-.5)*.24;
      if(h.y<.006||(sd==4.&&all(equal(id,uG)))){
        w=vec3(.095,.085,.072);
        v=0.;
      }
      float hl=1.-smoothstep(.34,.56,t.a);
      vec3 f=nb(t);
      f=tajam(mix(vec3(dot(f,vec3(.33))),f,.7));
      C=w*(1.+v*mix(.4,1.,dkt))*f*.60*(.66+.68*e.a);
      float ms=smoothstep(.46,.70,d.a+.22*(k.y-.5));
      vec3 so=mix(vec3(.128,.086,.056),vec3(.074,.088,.030),ms*.85)*f*1.45;
      C=mix(C,so,hl*mix(.7,1.,dkt));
      C=mix(C,C*vec3(.74,.78,.60),ms*.45*(1.-hl));
      C=mix(C,vec3(.110,.082,.054)*(.5+.6*f),fm*.42);
      rg=mix(r.b,.97,hl);
      ao=mix(1.,r.a,dkt);
      float bt=E.x-.215;
      if(bt<0.){
        vec4 q=ft(11.,P/1.9,dX/1.9,dY/1.9);
        float b=smoothstep(.004+px*.5,-.004-px*.5,bt);
        C=mix(C,vec3(.175,.140,.105)*nb(q)*(.5+e.a),b);
        nr=mix(nr,lr(d)*.3,b);
      }
      C*=1.-.55*grs(E.y,.004,px);
      C=mix(vec3(dot(C,vec3(.33))),C,.80)*mix(vec3(.88,.86,.80),vec3(1.0,.99,.96),jh);
    // bata merah berdiri melintang
    }
    else if(K==3){
      float i=floor(P.y/.1055),fy=(P.y/.1055-i),b=min(min(fy,1.-fy)*.1055,.1075-abs(P.x));
      vec2 h=hs2(vec2(i,sd*9.+3.));
      t=ft(11.,P/.9+h,dX/.9,dY/.9);
      r=rt(12.,P/.9+h,dX/.9,dY/.9);
      vec4 u=ub(P/1.1+h,dX/1.1,dY/1.1);
      float j=grs(b+(u.a-.5)*.005,.0021,px),bv=smoothstep(.009,.002,b+(u.a-.5)*.006);
      nr=lr(r)*1.2+lr(u)*.22;
      if(min(fy,1.-fy)*.1055<.1075-abs(P.x))nr.y+=(fy<.5?1.:-1.)*bv*.40*dkt;
      else nr.x-=sign(P.x)*bv*.40*dkt;
      nr+=(h-.5)*.05*dkt;
      C=mix(vec3(.158,.066,.052),vec3(.124,.058,.048),h.x)*(.80+.40*h.y)*nb(t)*mix(1.,tr(u.b),.35);
      C=mix(C,vec3(.20,.135,.108)*nb(t),smoothstep(.55,.75,u.a)*.45);
      C=mix(C,vec3(.135,.100,.070)*(.6+.8*u.a),smoothstep(.50,.72,d.a)*.42+fm*.4);
      C=mix(C,vec3(.055,.038,.027),j*.85);
      C=mix(C,vec3(.150,.112,.086),.45*jh);
    // tanah berserasah jerami, atau rumput
    }
    else if(K==4||K==5){
      float tk=0.;
      vec3 gP=vec3(1.);
      float z=K==4?1.7:2.5,gm,n;
      acakf(K==4?5.:7.,P/z,dX/z,dY/z,k8,t,r);
      gm=(d.a-.5)*1.1+(e.a-.5)*1.5;
      vec3 f=nb(t)*mix(vec3(1.),nb(ul(K==4?5.:7.,P.yx/(z*5.3)+.2,z*5.3)),K==4?.75:.40)*(1.+gm*(K==5?.40:.60)
        *(1.-.3*jh));
      nr=lr(r)*(K==4?.75:.9);
      n=(mc.a*2.-1.)*.95+(d.a*2.-1.+gm*.5)*.75*(1.-jh);
      if(K==4){
        float w=clamp(fm*1.2-.10+n*.40,0.,1.),gl=smoothstep(2.,5.,sd),tp=smoothstep(.62-.40*w,.30-.30*w,
          t.a+.30*(e.a-.5));
        vec3 js=mix(mix(mix(vec3(.275,.160,.082),vec3(.335,.228,.125),gl),vec3(.42,.292,.165),smoothstep(0.,.5,w)),
          vec3(.54,.405,.250),smoothstep(.5,1.,w)),so=mix(mix(vec3(.118,.062,.034),vec3(.175,.112,.062),gl),vec3(.34,
          .232,.142),w);
        C=mix(js,so,tp*.8)*f*max(.34,.86-.36*smoothstep(3.,9.,sd)-.035*max(0.,sd-9.))*mix(vec3(1.),vec3(1.,1.05,.76),
          smoothstep(6.,9.,sd));
        float hj=smoothstep(.10,.55,n*.9*min(1.,sd/8.)+sd/32.-.35);
        if(hj>.01){
          vec4 q=ft(7.,P/2.1,dX/2.1,dY/2.1);
          C=mix(C,vec3(.120,.128,.046)*nb(q),hj*.75);
        }
        C=mix(C,vec3(dot(C,vec3(.34)))*vec3(1.14,1.,.82),.25*jh);
        C=mix(C,vec3(.090,.066,.042)*f,smoothstep(.56,.74,e.a*.55+d.a*.45)*.65);
        C=mix(vec3(dot(C,vec3(.34))),C,.84)*vec3(.77,.765,.74)*mix(vec3(1.),vec3(.50,.52,.46),kb);
        if(sd<9.)C=mix(C,vec3(.250,.168,.092)*(.75+.5*e.a),.55*(1.-tl));
#ifndef HEMAT
        {
          vec3 u=fk(${LT.layu},vW,wX,wY,1.6,1.5,gM),v=fk(${LT.gulma},vW+4.,wX,wY,1.7,1.4,gM),q=fk(${LT.kersik},vW,wX,wY,1.3,1.4,gM);
          float ls=dot(C,vec3(.3,.6,.1)),k2=bh(vW/2.1+7.)*.55+bh(vW/.6+2.)*.30+(v.g-v.r)*.5,
            tn=sobek(tp*.55+.35*bh(vW/1.4+50.)-.08,v); // rumput kering rebah, tanah berkerikil di sela, gulma hijau bergerombol
          vec3 k4=mix(rdW(u,vec3(.430,.309,.205),ls*1.25,vec3(1.,1.04,.88)),rdW(q,vec3(.287,.235,.139),ls*.95,
            vec3(1.02,1.,.92)),tn);
          k4=mix(k4,rdW(v,vec3(.240,.223,.081),ls,vec3(.88,1.04,.80)),smoothstep(.52,.66,k2)*(sd<9.?.40+.35*tl:.75));
          C=mix(C,k4,sd==7.?.6:.85);
        }
        if(sd==9.){
          float dt=9.;
          for(int i=0;i<12;i++){
            vec2 a9=KEBUN[i],l9=KEBUN[(i+1)%12]-a9,q9=vW-a9;
            dt=min(dt,length(q9-l9*clamp(dot(q9,l9)/dot(l9,l9),0.,1.)));
          }
          float g9=smoothstep(.54,.72,bh(vW/6.7+3.)*.42+bh(vW/2.3+31.)*.30+bh(vW/.8)*.14+(e.a-.5)
            *.25+.62*(1.-smoothstep(0.,7.,dt))+.02);
          vec3 v9=fk(${LT.gulma},vW+4.,wX,wY,1.7,2.2,gM);
          C=mix(C*vec3(1.95,1.66,1.32),rdW(v9,vec3(.240,.223,.081),.115,vec3(.88,1.04,.80)),sobek(g9*.85,v9));
        } // kebun kolam: tanah kering terang, rumput menjalar masuk dari tepinya
#endif
      }
      else{
#ifndef HEMAT
        // butirnya dari foto rumput di bawah
        gP=petakRumput(vW,wX,wY,gM);
        f=mix(f,vec3(1.),.65);
#define SOBEK(t) sobek(t,gP)
#else
#define SOBEK(t) (t)
#endif
        C=mix(vec3(.098,.112,.040),vec3(.185,.178,.078),smoothstep(-.3,.5,n))*f;
        if(sd==13.){
          vec2 q=(vW-vec2(-80.,60.))/vec2(30.,15.);
          float gs=exp(-dot(q,q))*.95+bh(mat2(.8,.6,-.6,.8)*vW/11.)*.34+bh(vW/3.7+7.)*.26+bh(vW/1.3)*.14+gm*.22-.24;
          tk=SOBEK(smoothstep(.02,.74,gs)*.86);
          C=mix(C*vec3(1.10,1.16,.92),vec3(.330,.232,.128)*f,tk);
          C*=.86+.30*bh(vW/19.+3.);
        }
        else{
          tk=SOBEK(smoothstep(.22,.95,n+sd/16.-.45)*.8);
          C=mix(C,vec3(.235,.182,.112)*f,tk);
        }
        C*=1.+.28*smoothstep(8.,14.,sd);
        C*=sd==13.?vec3(.70,.76,.54):vec3(.84,.91,.62);
        if(sd>14.){
          vec2 q=vW+vec2(9.,4.);
          float a1=bh(q/7.3)*.6+bh(q/2.7+3.)*.27+bh(q/.9)*.13,lh=step(21.,vW.y)*step(vW.x,-43.),
            tn=smoothstep(.47-.05*lh,.60+.10*lh,a1-.13*smoothstep(-34.,-29.,vW.x)+.05-.13*lh+gm*.10*lh+.12*(e.a-.5));
#ifndef HEMAT
          if(sd==17.){
            float dg=99.;
            for(int i=0;i<8;i++)dg=min(dg,length((vW-GAWANG[i].xy)*vec2(1.,.8))/GAWANG[i].z);
            tn=clamp(.42*smoothstep(.56,.80,a1+.03)+.98*smoothstep(2.3,.75,dg+(bh(q/1.1)-.5)*.9+(bh(q/.3)-.5)*.4),0.,
              1.);
          }
          // jalan pintas terinjak
          else{
            float ks=dot(vW,vec2(.041,.063))+1.4*sin(vW.y*.041+.7)+1.2*sin(vW.x*.053+vW.y*.017+2.),
              js=abs(fract(ks/3.1416)-.5)*3.1416/.09;
            tn=max(tn,(1.-smoothstep(.25,1.1,js+(bh(q/1.3)-.5)*.9))*smoothstep(.40,.56,bh(q/17.+5.))*.75);
          }
          tn=SOBEK(tn);
#endif
          // halaman asrama: rumput tipis dan tanah cokelat berselang-seling
          vec4 u=ft(5.,P/2.3,dX/2.3,dY/2.3);
          vec3 tt=mix(vec3(.140,.112,.076),vec3(.205,.172,.122),bh(q/1.7+9.))*mix(vec3(1.),nb(u),.8);
          tk=tn;
          C=mix(C*mix(vec3(.58,.72,.50),vec3(1.0,1.02,.70),bh(q/3.9+20.)),tt*1.10,tn*.92)*mix(vec3(1.),vec3(.66,.68,
            .50),smoothstep(-34.,-29.,vW.x));
        }
      }
      if(K==5&&sd>14.)C*=mix(vec3(.92,.96,.58),vec3(.96,.83,.62),tk);
#ifndef HEMAT
      // lapangan: hijau menerus, belangnya kecil-kecil
      if(sd==17.){
        float w1=smoothstep(.35,.65,bh(vW/9.3+8.)*.6+bh(vW/3.1+4.)*.4),h1=bh(vW/.55+3.)*.45+bh(vW/.21+8.)
          *.35+bh(vW/1.6)*.2;
        vec3 g1=mix(vec3(.138,.158,.046),mix(vec3(.106,.152,.030),vec3(.074,.122,.024),bh(vW/2.2+60.)),w1);
        C=mix(C,g1*mix(vec3(1.),f,.45),.90*(1.-tk));
        C*=.80+.40*h1;
      }
#endif
      if(K==5)C=mix(vec3(dot(C,vec3(.3,.6,.1))),C,.80-.06*tk);
      // cokelatnya diredam supaya tidak jingga di sinar sore
      if(K==5)C=mix(C,dot(C,vec3(.3,.6,.1))*vec3(.90,1.12,.42),(sd==17.?.25:.58)*(1.-.75*tk))*(.92+(sd==17.?.12:.30)
        *(e.a-.5)+(sd==17.?.08:.18)*(d.a-.5));
#ifndef HEMAT
      if(K==5){
        vec3 vd=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
        vec3 c0=C;
        rumputDekat(C,vW,wX,wY,vd,gM,clamp(tk*1.1,0.,1.),gP);
        if(sd==17.)C=mix(C,c0,.38*smoothstep(.012,.05,gM))*vec3(.88,1.04,.86);
        nr*=.35;
        // halaman gedung konvensi: grass-block cokelat berdebu, rumput tipis layu dan hijau tumbuh dari tiap selanya, tidak pernah jadi gerumbul besar
        if(sd==5.){
          vec2 o5;
          vec4 t5,r5;
          keping(P.yx,dX.yx,dY.yx,1.,o5,t5,r5);
          float a5=bh(vW/7.3+4.),b5=bh(vW/1.9+8.),c5=bh(vW/.43),d5=bh(vW/.15+3.),cl=1.-smoothstep(.34,.58,t5.a);
          vec3 u5=fk(${LT.layu},vW,wX,wY,1.6,1.8,gM),v5=fk(${LT.gulma},vW+4.,wX,wY,1.7,1.8,gM),q5=fk(${LT.kersik},vW,wX,wY,1.3,1.6,gM);
          vec3 bt=mix(vec3(.150,.122,.100),vec3(.108,.090,.076),hs(o5+9.))*mix(vec3(1.),nb(t5),.8)*mix(1.,rdL(q5),.5)
            *mix(1.,.45,cl*dkt),kr=mix(rdW(q5,vec3(.287,.235,.139),.120,vec3(1.10,1.,.86)),rdW(u5,vec3(.430,.309,.205),
            .165,vec3(1.,1.02,.82)),smoothstep(.36,.60,b5*.6+c5*.4))*vec3(.70,.645,.70),hj=rdW(v5,vec3(.240,.223,.081),
            .098,vec3(1.,1.,.62));
          hj.g=min(hj.g,hj.r*1.10);
          float tb=.42*a5+.30*b5+.55*c5+.45*d5+.34*cl;
          C=mix(bt,kr,smoothstep(.80,1.20,tb+.18*(b5-.5)));
          C=mix(C,hj,smoothstep(.80,1.14,.55*(1.-a5)+.25*b5+.50*bh(vW/.37+61.)+.40*bh(vW/.13+17.)+.26*cl)*.82);
          C*=.86+.28*bh(vW/11.+2.);
          // daun gugur: lancip dan melengkung, tulangnya gelap, separuh terlipat, bayangannya jatuh ke batu
          vec2 z=vW/.31,o=floor(z),h=hs2(o+13.),k=hs2(o.yx+71.);
          if(h.x<.05+.20*smoothstep(.5,.75,bh(vW/4.3+9.))){
            vec2 g=(fract(z)-.5-(k-.5)*.6)*.31;
            float a=h.y*6.28,r=.016+.044*k.x*k.x,e=.5+.5*fract(h.x*173.);
            mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
            vec2 s=m*(g+r*vec2(.22,.30));
            g=m*g;
            g.y+=g.x*g.x/r*(k.y-.5)*1.3;
            C*=1.-.5*(1.-smoothstep(-gM*.6,gM*.6,abs(s.y)-r*.62*e*max(0.,1.-s.x*s.x/(r*r))))*step(abs(s.x),r)*min(1.,
              r*1.2/gM);
            float w=r*.62*e*max(0.,1.-g.x*g.x/(r*r));
            vec3 dl=k.y<.3?vec3(.115,.070,.038):k.y<.6?vec3(.20,.115,.055):k.y<.85?vec3(.27,.185,.085):vec3(.33,.275,
              .17);
            // lapangan yang rajin dipotong lebih rata dan lebih hijau dari halaman lain
            C=mix(C,dl*(g.y>0.?1.18:.72)*(.75+.5*bh(vW/.011))*mix(.6,1.,smoothstep(.0,.0025+gM*.3,abs(g.y))),
              (1.-smoothstep(-gM*.4,gM*.6,abs(g.y)-w))*step(abs(g.x),r)*min(1.,r*1.6/gM));
          }
        }
        // daun kering besar dan sampah kertas tercecer // rumpun, helai, semanggi, dan bunga kecil (tampilan/grafis/rumputdekat.js)
        if(sd>14.){
          vec2 z=vW/2.3,o=floor(z),h=hs2(o+13.),k=hs2(o.yx+71.);
          if(h.x<(sd==17.?.42:.16)){
            vec2 g=(fract(z)-.5-(k-.5)*.8)*2.3;
            float a=h.y*6.28,r=.035+.085*k.x*k.x;
            g=mat2(cos(a),sin(a),-sin(a),cos(a))*g;
            g.y*=1.4+k.y;
            float m=1.-smoothstep(r-gM*.5,r+gM*.6,length(g));
            C=mix(C,h.x*41.-floor(h.x*41.)<.45?vec3(.52,.51,.47):vec3(.27,.205,.105),m*min(1.,r*2.2/gM)*.9);
          }
        }
      }
#endif
      rg=r.b*1.05;
      ao=mix(1.,r.a,dkt*(K==5?.6:1.));
    }
    else{
      if(K==6){
        acakf(9.,P/1.9,dX/1.9,dY/1.9,k8*1.3,t,r);
        vec3 f=nb(t);
        f=tajam(mix(vec3(dot(f,vec3(.33))),f,.45));
        C=vec3(.105,.100,.094)*(1.-.17*sd)*f*(.66+.68*d.a)*(.80+.40*e.a);
        /* sd 1 = jalan selatan: di rekaman abu gelap yang rata */ nr=lr(r)*(1.05+.45*gN);
        rg=r.b*.98;
        ao=mix(1.,r.a,dkt);
#ifndef HEMAT
        // tepi yang tertimbun tanah, tambalan yang lebih gelap, dan retak halus
        {
          vec3 au=fk(9.,vW,wX,wY,1.9,3.2,gM),ud=nb(ft(${LT.aspaludara},vW/23.,wX/23.,wY/23.)),ue=nb(ft(${LT.aspaludara},vW.yx/14.3+.37,wX.yx/14.3,wY.yx/14.3));
          float gd=rdL(ud)*.6+rdL(ue)*.4;
          // butir batu, bekas ban, retak, dan belang aspal dari udara
          C*=mix(1.,rdL(au),.28*jh)*mix(1.,tajam1(gd,1.),.45);
          C=mix(C,vec3(.150,.140,.126)*rdL(au),.35*smoothstep(1.02,1.35,gd));
          // jalur roda licin dan pucat, tetesan oli di tengah lajur
          if(abs(E.x)<1.){
            float al=abs(E.x),wl=min(abs(al-.27),abs(al-.70));
            C*=1.+.13*(1.-smoothstep(.03,.13,wl+(bh(vW/2.7+8.)-.5)*.05))-.12*(1.-smoothstep(.02,.10,abs(al-.49)));
            rg-=.07*(1.-smoothstep(.03,.12,wl));
          }
        }
        float n1=bh(vW/3.4+11.),n2=bh(vW/.9+5.)*.6+bh(vW/.31)*.4,ts=smoothstep(.80,1.02,abs(E.x)+(n1-.5)*.26+(n2-.5)
          *.24);
        C*=1.-.10*smoothstep(.62,.80,bh(vW/5.3+31.)+(n2-.5)*.05);
        float rt=abs(bh(vW/2.3+n2*.12+50.)-.5),lr2=smoothstep(.45,.62,bh(vW/9.7+71.));
        C*=1.-.36*lr2*(1.-smoothstep(.004+px*.4,.012+px*.9,rt))*(1.-.8*jh);
        {
          vec3 kr=fk(${LT.kersik},vW,wX,wY,1.3,1.4,gM);
          float tz=sobek(ts*.85,kr);
          C=mix(C,mix(vec3(.150,.116,.080),vec3(.092,.106,.040),smoothstep(.5,.68,bh(vW/1.3+21.)*.7+n2*.3))*(.55+.6*n2)
            *kr,tz*.9);
          rg=mix(rg,.97,tz);
        }
#endif
      }
      else if(K==10){
        t=ft(13.,P/3.1+.13*sin(P.yx*.9),dX/3.1,dY/3.1);
        r=rt(14.,P/3.1+.13*sin(P.yx*.9),dX/3.1,dY/3.1);
        vec3 f=nb(t);
        float ch=smoothstep(1.5,3.2,f.r)*smoothstep(.62,.76,d.a+.30*(e.a-.5));
        f=mix(f,vec3(dot(f,vec3(.3,.6,.1))),.45);
        C=mix(vec3(.098,.128,.076),vec3(.132,.160,.098),e.a)*mix(clamp(f,.3,1.7),vec3(1.),.60)*(.84+.32*d.a);
        C=mix(C,vec3(.30,.285,.24)*(.5+.5*min(f.g,1.6)),ch*.8);
        C=mix(C,vec3(.150,.122,.088)*(.5+.5*min(f.g,1.6)),.55*smoothstep(.45,.75,bh(vW/2.6+3.)*.65+e.a*.35));
        nr=lr(r)*1.3+lr(e)*.12;
        rg=mix(.66,.92,ch);
      }
      // plaza: petak 2,96 x 3,125 m berselang-seling tulang ikan dan grass-block, pita beton sikat kemerahan
      else if(K==9){
        vec2 q=vec2(-P.x/2.96,P.y/3.125),id=floor(q),f=(q-id)*vec2(2.96,3.125),w=min(f,vec2(2.96,3.125)-f);
        float pt=P.x>0.?-1.:min(w.x,w.y)-.105,bs=smoothstep(px*.6+.003,-px*.6-.003,pt);
        vec2 h9=hs2(id+vec2(7.,3.)),h8=hs2(id.yx+vec2(21.,9.));
#ifndef HEMAT
        // pita sambungan aus: tepinya gompal, sebagian tertutup tanah
        float n9=bh(vW/1.3+31.)*.62+bh(vW/.36+5.)*.38,m9=bh(vW/2.7+12.);
        if(P.x<=0.){
          pt+=(bh(vW/.8+3.)-.5)*.016+(bh(vW/.21)-.5)*.010;
          bs=smoothstep(px*.6+.012,-px*.6-.012,pt)*mix(.72,1.,smoothstep(.30,.46,n9*.7+m9*.3));
        }
#endif
        vec3 cp=vec3(0.);
        vec2 np=vec2(0.),o;
        float rp=.9;
        if(bs<1.){
          if(hs(id+vec2(31.,5.))<.68){
            tulang(P,dX,dY,o,t,r);
            vec2 h=hs2(o+7.);
            np=lr(r);
            cp=mix(vec3(.142,.135,.120),vec3(.158,.140,.119),h.y)*(1.+(h.x-.5)*.30*mix(.4,1.,dkt))*tajam(nb(t));
          }
          else{
            keping(P.yx,dX.yx,dY.yx,1.,o,t,r);
            np=lr(r).yx;
            float gr=smoothstep(.40,.66,e.a*.55+d.a*.55),hl=1.-smoothstep(.34,.56,t.a);
            cp=vec3(.156,.143,.119)*nb(t)*.92*(.88+.24*hs(o+9.));
            cp=mix(cp,mix(vec3(.074,.060,.042),vec3(.070,.076,.038),gr)*nb(t)*1.4,hl*.72);
            cp=mix(cp,vec3(.104,.104,.066),gr*.14);
          }
          rp=r.b;
          // tiap petak umur dan lumutnya sendiri
          cp*=.76+.34*h9.x;
          cp=mix(cp,cp*mix(vec3(.97,1.03,.90),vec3(1.05,.98,.93),h9.y),.8);
#ifndef HEMAT
          cp=mix(cp,vec3(.088,.098,.044)*nb(t),smoothstep(.62,.86,bh(vW/3.3+50.)*.5+n9*.3+h8.x*.35-.08)*.24);
          cp=mix(cp,vec3(.170,.142,.108)*(.7+.6*e.a),smoothstep(.56,.76,bh(vW/2.1+90.)*.6+n9*.4)*.16);
          cp*=1.-.14*smoothstep(.55,.72,bh(vW/1.7+17.)*.6+bh(vW/.5+2.)*.4)*step(.35,h8.y);
#endif
        }
        vec4 u=ft(11.,P/2.5,dX/2.5,dY/2.5);
        vec3 cb=mix(vec3(.212,.160,.142),vec3(.275,.222,.200),e.a)*(P.x>0.?vec3(1.):vec3(1.,1.06,1.05))*mix(vec3(1.),
          nb(u),.7)*(.90+.20*d.a)*(P.x>0.?1.:.84+.34*bh(vW/.9+7.));
        if(P.x>.125){
          vec2 g=abs(fract(P/vec2(6.,3.125))-.5)*vec2(6.,3.125);
          cb*=1.-.45*grs(min(3.-g.x,1.5625-g.y),.006,px);
        }
        cb*=mix(1.,.72,smoothstep(.55,.8,d.a*.6+e.a*.4)*step(0.,P.x));
#ifndef HEMAT
        {
          vec3 co=fk(${LT.cor},vW,wX,wY,2.6,1.3,gM),nd=nb(ft(${LT.nodabeton},vW/6.1,wX/6.1,wY/6.1));
          cb*=mix(1.,rdL(co),.40)*mix(1.,tajam1(rdL(nd),1.6),.30);
          cp*=mix(1.,rdL(nd),.28);
        }
#endif
        C=mix(cp*(.86+.28*d.a),cb,bs);
        nr=mix(np*.9,lr(e)*.25,bs);
        C=mix(C,vec3(.07,.055,.04),grs(abs(pt),.004,px)*.6*step(P.x,0.));
        rg=mix(rp,.84,bs);
      }
      else{
        acakf(11.,P/2.3,dX/2.3,dY/2.3,k8,t,r);
        vec3 f=tajam(nb(t));
        vec4 b=ub(P/1.1,dX/1.1,dY/1.1);
        float l=tr(b.b);
        nr=lr(r)*1.6+lr(b)*.22;
        rg=r.b;
        if(K==7){
#ifndef HEMAT
          // beton siram rata: gambar batunya hanya tinggal bekas
          f=mix(vec3(1.),vec3(dot(f,vec3(.333)))*.55+f*.45,.42);
          l=mix(1.,l,.5);
#endif
          // sd 1 = beton jalan: butirnya halus, berlumut di sana sini
          float cr=step(.5,sd)*step(sd,1.5);
          f*=1.-.22*cr;
          f=mix(f,vec3(.80+.30*(dot(f,vec3(.33))-.8)),cr);
          nr*=1.-.7*cr;
          C=mix(vec3(.168,.152,.128),vec3(.204,.188,.161),d.a)*(1.+.3*sd)*f*(.62+.76*e.a)*mix(1.,l,.35);
          C=mix(C,C*vec3(.66,.72,.56),cr*smoothstep(.42,.70,d.a*.6+bh(vW/1.7+23.)*.45));
          if(E.x>0.){
            vec2 g=abs(fract(P/E.xy)-.5)*E.xy,j=E.xy*.5-g;
            float s=min(j.x,j.y);
#ifdef HEMAT
            C*=1.-.62*grs(s+(b.a-.5)*.004,.005,px);
#else
            // sela pelat: ada yang terisi rata, ada yang menganga
            C*=1.-.66*mix(.12,1.,smoothstep(.34,.66,bh(vW/1.9+13.)))*grs(s+(b.a-.5)*.012,.004+.008*bh(vW/.7),px);
#endif
            C*=1.-.16*smoothstep(.12,.0,s)*bh(vW/1.3+40.)*2.;
#ifndef HEMAT
            // tiap pelat dicor di hari lain; beberapa dicor ulang
            vec2 n=floor(P/E.xy),h7=hs2(n+vec2(3.,8.)),k7=hs2(n.yx+vec2(51.,17.));
            C*=.91+.15*h7.x;
            C=mix(C,C*mix(vec3(1.05,1.,.93),vec3(.96,1.,1.03),h7.y),.5);
            if(k7.x>.96)C=mix(C,vec3(.215,.206,.186)*f*(.8+.4*e.a),.6);
            // retak melintang di sebagian pelat
            if(k7.x<.30){
              vec2 q7=(fract(P/E.xy)-.5)*E.xy;
              float a7=k7.y*6.2832,g7=dot(q7,vec2(cos(a7),sin(a7)))+(bh(vW/.55)-.5)*.55+(bh(vW/.13)-.5)*.07;
              C*=1.-.60*(1.-smoothstep(.003,.009+px*.6,abs(g7)))*min(1.,.012/px)*smoothstep(.25,.45,bh(vW/.9+66.));
            }
            // rumput dan tanah mengisi sela pelat
            float rj=smoothstep(.42,.60,bh(vW/1.7+77.))*(1.-smoothstep(.008,.022+.060*bh(vW/.13),s+px*.3));
            C=mix(C,mix(vec3(.060,.076,.026),vec3(.135,.115,.060),bh(vW/.4+3.))*(.55+.9*bh(vW/.045)),rj*.9);
            nr*=1.-rj;
#endif
          }
#ifndef HEMAT
          {
            float q1=bh(vW/5.3+21.)*.56+bh(vW/1.9+4.)*.27+bh(vW/.5)*.17,q2=bh(vW/8.1+60.)*.56+bh(vW/2.3+33.)
              *.28+bh(vW/.6+8.)*.16,n1=smoothstep(.55,.72,q1),n2=smoothstep(.57,.70,q2);
            C=mix(C,C*vec3(1.26,1.25,1.22),n2*.8);
            C*=1.-.30*n1*(.6+.8*bh(vW/.9+70.));
            C*=1.-.16*smoothstep(.035,.0,abs(q1-.60))*(.4+bh(vW/.4));
            rg-=.06*n1;
            {
              vec3 co=fk(${LT.cor},vW,wX,wY,2.6,1.3,gM),
                nd=nb(ft(${LT.nodabeton},vW/7.3,wX/7.3,wY/7.3)),
                ne=nb(ft(${LT.nodabeton},vW.yx/12.7+.4,wX.yx/12.7,wY.yx/12.7));
              float cl=rdL(co),nl=rdL(nd)*.55+rdL(ne)*.45;
              // butir pasir, serasah kering, noda lembap bertepi tajam, dan bercak kapur dari foto beton lapuk
              C*=mix(1.,cl,.42)*mix(1.,tajam1(nl,1.15),.45)*1.06;
              C=mix(C,vec3(.118,.100,.070)*l*co,smoothstep(.76,.58,cl)*.30);
              C*=1.-.24*smoothstep(.86,.70,nl+(cl-1.)*.25);
              C=mix(C,vec3(.36,.345,.31)*cl,smoothstep(1.10,1.40,nl)*.22);
            }
            // bekas genangan: sedikit lebih gelap, tepinya lembut; kapur pucat di bagian lain
            C=mix(C,vec3(.205,.150,.095)*l,smoothstep(.62,.78,bh(vW/3.3+44.)*.6+bh(vW/.8+2.)*.4)*.30); // lumpur kering
          }
#endif
        }
        else if(K==8){
          vec2 g=P/vec2(.21,.105);
          g.x+=mod(floor(g.y),2.)*.5;
          vec2 o=floor(g),q=fract(g),j=min(q,1.-q)*vec2(.21,.105),h=hs2(o+sd*7.);
          t=ft(11.,P/1.3+h,dX/1.3,dY/1.3);
          float s=min(j.x,j.y)+(b.a-.5)*.004,bv=smoothstep(.010,.002,s)*dkt;
          C=mix(vec3(.134,.122,.103),vec3(.152,.132,.108),h.y)*(1.+(h.x-.5)*.30*mix(.35,1.,dkt))*(.62+.76*d.a)
            *mix(tajam(nb(t)),vec3(1.),.35*jh)*mix(1.,l,.6*(1.-jh))*(.75+.5*mix(e.a,.5,smoothstep(.006,.028,px)))
            *(.88+.24*bh(P/4.3));
          nr=lr(b)*.45*(1.-.7*jh)+(h-.5)*.05*dkt+(j.x<j.y?vec2(q.x<.5?1.:-1.,0.):vec2(0.,q.y<.5?1.:-1.))*bv*.45;
          C=mix(C,mix(vec3(.07,.06,.045),vec3(.060,.072,.026),smoothstep(.45,.62,d.a)),grs(s,.0024,px)*.8);
          if(sd==6.)C*=vec3(1.32,.90,.78);
          rg=.90;
#ifndef HEMAT
          // tepi setapak: tanah dan rumput merambat ke atas ubin, batasnya tidak rata. E.x = -1..1 melintang, jadi jaraknya ke tepi (m) dari P.x
          if(abs(E.x)>.5){
            float tp=(1./abs(E.x)-1.)*abs(P.x),n2=bh(vW/.42+3.)*.65+bh(vW/.13)*.35,ts=1.-smoothstep(.0,.05+px*.5,
              tp-.01-.13*n2*n2*(.3+1.3*bh(vW/2.9+15.))-.05*(e.a-.5));
            vec3 tm=mix(vec3(.150,.116,.074),vec3(.106,.113,.050),smoothstep(.42,.66,bh(vW/.8+40.)+(e.a-.5)*.5))
              *(.35+1.1*n2)*f*(.6+.8*b.a);
            C=mix(C,tm,ts*.92);
            nr=mix(nr,lr(r)*1.2,ts);
            rg=mix(rg,.97,ts);
          }
#endif
        }
        else if(K==13){
          float u=abs(E.x);
          C=vec3(.034,.029,.022)*(.5+b.a)*f*mix(.35,1.3,smoothstep(.2,.95,u));
          C=mix(C,vec3(.10,.075,.045)*l,smoothstep(.56,.7,e.a)*.35);
          rg=.45;
          ao=.55;
        }
        else{
          vec2 g=abs(fract(P/vec2(.045,.30))-.5)*vec2(.045,.30);
          float q=grs(.0225-g.x,.007,px)*step(g.y,.13);
          C=mix(vec3(.155,.148,.138)*(.5+b.a)*f,vec3(.012),q)*(.6+.8*d.a);
          rg=.62;
        }
      }
    }
#ifndef HEMAT
    if(K==6||K==7){ // tambalan dan retak
      vec2 c=floor(vW/vec2(13.,9.)),q=(vW-(c+.5)*vec2(13.,9.)),h=hs2(c+3.),k=hs2(c.yx+61.);
      q-=(h-.5)*vec2(6.,4.);
      float a=(k.x-.5)*.5;
      q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
      vec2 z=vec2(.7+1.9*h.y,.6+1.1*k.y);
      float g=max(abs(q.x)-z.x,abs(q.y)-z.y)+(e.a-.5)*.10+(bh(vW*1.3)-.5)*.5+(bh(vW*4.1)-.5)*.16,tb=K==7?0.:step(.80,
        k.x)*smoothstep(px+.05,-px-.05,g)*(.55+.45*d.a);
      C*=1.-.17*tb;
      C=mix(C,vec3(.03),grs(abs(g),.012,px)*step(.80,k.x)*(K==7?0.:.3));
      rg-=.08*tb;
      float gr=abs(bh(vW*.55+7.)*.62+bh(vW*1.9)*.27+bh(vW*7.)*.11-.5),zn=smoothstep(.52,.66,bh(vW/6.3+30.))
        *smoothstep(.36,.52,bh(vW/1.7+11.));
      if(K==7){
        tb=0.;
        zn*=.8;
      }
      float rt=(1.-smoothstep(.0025,.0065+px*.5,gr))*zn*(1.-tb)*min(1.,.009/px);
      C*=1.-.62*rt;
      // jalur roda gelap, debu di antaranya
      if(K==6){
        float al=abs(E.x)<1.5?E.x:0.,jr=smoothstep(.16,.04,abs(abs(al)-.42))*step(.01,abs(al));
        C*=1.-.10*jr;
        C=mix(C,vec3(.165,.140,.108)*(.6+.8*e.a),.30*smoothstep(.50,.72,bh(vW/4.4+17.)*.6+bh(vW/1.1+3.)*.4));
      }
    }
    if(K==0||K==7){ // lembap dan sisa air di cekungan (aspal kering dan rata)
      float pn=bh(vW/4.9+90.)*.52+bh(vW/1.25+15.)*.30+bh(vW/.31)*.18,gz=K==7?0.:smoothstep(.705,.718,pn),
        lb3=K==7?.35*smoothstep(.60,.76,pn):smoothstep(.63,.70,pn);
      gz*=tl;
      lb3*=.25+.75*tl;
      C*=1.-.34*lb3;
      C=mix(C,vec3(.040,.036,.028),gz*.80);
      rg=mix(rg-.10*lb3,.05,gz);
      nr*=1.-gz;
      ao=mix(ao,1.,gz);
    }
#endif
    if(K<=2||K==6||K==7||K==8){
      float lb=bh(vW/11.)*.6+bh(vW/3.1+9.)*.4;
      C*=1.+(lb-.5)*.28*(.4+.6*tl);
      rg+=(.5-lb)*.14;
    }
    if(K!=4&&K!=5&&K!=13){
      {
        float r2=K<=1||K==6?mix(1.,rl,.55):rl;
        C*=r2;
        if(K<=2||K==6)rg=max(rg-.12*smoothstep(.97,.62,rl),.78);
      }
      float kt=smoothstep(.34,.10,dk);
      C=mix(C,vec3(.115,.082,.052)*.7,kt*.42);
      ao*=mix(1.,.66,smoothstep(.30,.06,dk));
    }
    else if(K!=13)ao*=mix(1.,.80,smoothstep(.26,.05,dk));
    {
      float ld=K==2?(sd>4.5?.12:sd<2.5?.26:.52):K==3?.34:K==1?.045:K==0||K==6?.012:K==4?.36:K==8?.06:0.;
      if(ld>0.){
        float jl=1.-smoothstep(.010,.030,px);
        if(K!=4&&K!=5)ld=ld*(.35+1.3*mc.a)+1.25*smoothstep(.34,.08,dk)*(K==0||K==6?.35:1.);
        if(jl>0.&&ld>.004){
          vec2 n2=nr;
#ifdef HEMAT
          vec4 q=daun(vW,.135,min(1.,ld*1.7),px,n2); // satu lapis daun gugur, lebih rapat
#else
          vec4 q=daun(vW,.118,ld,px,n2);
          C=C*(1.-q.a*jl)+q.rgb*jl;
          q=daun(mat2(.82,-.57,.57,.82)*vW+3.3,.165,ld*.9,px,n2);
#endif
          C=C*(1.-q.a*jl)+q.rgb*jl;
          nr=mix(nr,n2,jl);
        }
        C=mix(C,vec3(.36,.25,.13),min(.12,ld*.10)*(1.-jl));
      }
    }
    // dari udara kemiringan foto cuma jadi kotak-kotak berulang
    C*=1.12;
    nr*=1.-.85*smoothstep(.03,.08,min(length(dX),length(dY)));
  }
  diffuseColor.rgb=C;`;
