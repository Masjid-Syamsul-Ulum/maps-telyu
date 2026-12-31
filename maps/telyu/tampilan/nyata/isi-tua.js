// Isi shader kotoran untuk gedung tua (Gedung H): genteng tanah liat dan tembok bercat lama. Digabung di isi.js; arti C, K, L
// dijelaskan di sana. KEPING dipakai juga oleh tempat/gsg/bahan.js, TEBAL_TUA(jenis) = #define yang harus ikut dipasang.
export const KEPING = [0.225, 0.3]; // lebar dan jarak baris genteng, meter

// yang meneteskan air kotor ke muka depan: [z, tepi bawah, setengah lebar, panjang noda]. Letaknya sama dengan kisi angin di tempat/gsg/
const TETES = [
  [208.05, 4.95, 0.5, 1.5],
  [208.05, 7.65, 0.5, 0.5],
  [228.45, 4.95, 0.5, 1.7],
  [228.45, 7.65, 0.5, 0.5],
  [218.25, 13.2, 1.05, 1.5],
  [205.65, 9.6, 0.45, 0.8],
  [230.85, 9.6, 0.45, 0.9],
];
const f1 = v => v.toFixed(3),
  GLSL_TETES = `const vec4 TTS[${TETES.length}]=vec4[${TETES.length}](${TETES.map(t => `vec4(${t.map(f1)})`)});`;

export const TEBAL_TUA = {
  gentengtua: `#define KPX ${KEPING[0]}\n#define KPY ${KEPING[1].toFixed(2)}`,
  temboktua: GLSL_TETES,
};

export const ISI_TUA = {
  // genteng tanah liat tua: keping membulat bertumpuk, tiap keping warnanya sendiri, lumut bergerombol dan alur hitam searah
  // air. Rona warna simpul menentukan umurnya: coklat = tua, kemerahan = baru, abu = adukan bubungan
  gentengtua: `
    vec3 n=normalize(vNn);
    if(n.y<0.)n=-n;
    vec2 h=normalize(n.xz+vec2(1e-4,0.)),pf=vec2(dot(vNw.xz,vec2(-h.y,h.x)),dot(vNw.xz,h)/max(n.y,.25));
    // bl = tritisan belakang: warnanya paling campur
    float rg=vColor.r/max(vColor.g,.003),sem=1.-smoothstep(1.5,1.75,rg),br=smoothstep(2.05,2.2,rg)*(1.-sem),
      bl=step(vNw.x,-805.)*br;
    br-=bl*.6;
    vec4 a=texture2D(tNy,mat2(.80,-.60,.60,.80)*vNw.xz/19.3+.21),b=texture2D(tNy,vec2(pf.x/5.3,-pf.y/7.9)+.13);
#ifdef HP
    C*=(1.+((a.r-.5)*1.1+(b.r-.5)*.6)*mix(1.,.4,br))*mix(mix(vec3(.66,.61,.57),vec3(.56,.55,.48),a.r),vec3(1.08,.92,
      .94),br);
    C=mix(C,vec3(.044,.037,.026),smoothstep(.45,.75,a.r*.6+b.b*.4)*.6*(1.-br)*(1.-sem));
    K=.95;
#else
    vec2 px=fwidth(pf),e=pf/vec2(KPX,KPY);
    e.x+=(fract(sin(floor(e.y)*17.3)*913.7)-.5)*.22*(1.-br);
    float jh=mix(1.-smoothstep(.02,.055,px.y),.62,br),ix=floor(e.x),fx=e.x-ix-.5,ho=fract(sin(ix*41.3+h.x*7.)*4375.5);
    // baris tidak lurus benar, bibirnya melengkung
    e.y+=.11*(1.-4.*fx*fx)+(ho-.5)*.07+(b.r-.5)*.10;
    float iy=floor(e.y),fy=e.y-iy;
    vec2 id=vec2(ix,iy);
    float u=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),v=fract(u*57.31+ix*.137),dx=1.-smoothstep(.07,.17,px.x),
      dy=1.-smoothstep(.09,.24,px.y),dd=dx*dy*(1.-sem);
    vec4 c=texture2D(tNy,vec2(pf.x/2.7,-pf.y/12.1)),l=texture2D(tNy,pf/1.37);
    vec3 s=vColor;
    float Y=nyL(s);
    float ld=step(-744.,vNw.x)*step(vNw.y,4.);
    s=mix(mix(s,vec3(Y),.30-.2*ld)*mix(vec3(.47,.41,.37),vec3(.50,.435,.42),ld),s*mix(vec3(1.10,1.02,1.03),vec3(.74,
      .84,.80),bl),max(br,bl));
    s*=1.+((a.r-.5)*.95+(b.r-.5)*.60)*mix(1.,.40,br);
    // ada yang masih jingga, ada yang hampir hitam
    s*=1.+(u-.5)*dd*(mix(.62,.40,br)+.35*bl);
    s=mix(s,s*vec3(1.45,1.10,.78),dd*smoothstep(.80,1.,v)*(.26-.11*br+.4*bl));
    s=mix(s,s*vec3(.62,.66,.72),dd*smoothstep(.14,.0,v)*(.7-.4*br));
    float lm=smoothstep(.50,.74,a.r*.40+b.r*.34+c.b*.26+(u-.5)*.20*dd)*mix(1.,.10,br)*(1.-.45*ld);
    s=mix(s,mix(vec3(.034,.028,.020),vec3(.062,.052,.033),l.r),lm*.72*(1.-sem));
    s*=1.-.48*smoothstep(.52,.90,c.b*.62+a.r*.38)*mix(1.,.45,br);
    // bercak lumut kerak pucat
    s=mix(s,vec3(.23,.215,.175),smoothstep(.84,.95,l.r*.62+b.g*.38)*.30*(1.-.5*br)*(1.-smoothstep(.05,.2,px.x)));
    float al=smoothstep(.27,.5,abs(fx)),bw=1.-smoothstep(.02,.20,fy);
    s*=1.-mix(.20,.46,jh)*al*dx*(1.-sem)*mix(.62,1.,1.-smoothstep(.02,.07,px.x));
    s*=1.-.62*bw*dy*(1.-sem)*(.75+.5*u);
    s*=1.+.20*smoothstep(.72,.96,fy)*dy*(1.-al)*(1.-sem);
    s*=mix(1.,mix(.76,1.,max(dx,dy)),1.-sem);
    s*=1.-.35*sem*smoothstep(.5,.85,b.b*.5+l.r*.5);
    C=s;
    K=.90+.08*u;
    normal=miring(normal,-vViewPosition,pf,vec2(-mix(.24,.62,jh)*sin(fx*6.283)*dx,.20*dy+(l.g-.5)*.25*dx)*(1.-sem));
#endif
`,
  // tembok: catnya terawat dan hampir rata, jadi nodanya hanya di tempat yang ada sebabnya: kaki, bawah atap, bawah kisi.
  // Lisplang merahnya pudar berkapur
  temboktua: `
    vec3 n=normalize(vNn),V0=vColor;
    float tg=1.-smoothstep(.35,.75,abs(n.y)),dt=smoothstep(.6,.95,n.y),y=vNw.y,s=abs(n.x)>abs(n.z)?vNw.z:vNw.x;
    float rg=V0.r/max(V0.g,.003),mr=smoothstep(3.6,4.8,rg),pu=smoothstep(.25,.5,nyL(V0))*(1.-smoothstep(1.35,1.8,rg));
    // alur air bergerombol, tidak berjajar rata seperti sisir
    vec4 a=texture2D(tNy,vec2(s/17.3,y/13.1+n.x*.31)+n.z*.17),b=texture2D(tNy,vec2(s/7.9,y/12.7)+.21);
    float ln=.62*smoothstep(.50,.95,b.b)*smoothstep(.50,.76,a.r);
    C=V0;
    C=mix(C,C*vec3(1.,1.005,1.03)*(vNw.x<-805.?vec3(.755,.75,.735):vec3(.565,.560,.550)),pu);
    C*=1.-.10*(1.-pu)*(1.-mr);
    C*=mix(vec3(1.),vec3(.86,.72,1.15),smoothstep(2.35,2.55,rg)*(1.-smoothstep(3.2,3.6,rg)));
    C*=1.+(a.r-.5)*mix(.05,.075,pu)+(b.r-.5)*.03;
    // merah pudar; pilar dan tangga di belakang lebih baru
    float tu=mr*(1.-smoothstep(9.,14.,rg))*(vNw.x<-805.?.3:1.);
    C=mix(C,mix(C,vec3(nyL(C)),.10)*vec3(.49,.56,.56),tu);
    C=mix(C,vec3(.32,.17,.15),tu*.32*smoothstep(.56,.88,a.r*.55+b.r*.45));
    C*=1.-mr*(.08+.17*smoothstep(.55,.98,b.b))*mix(.6,1.,tu);
    float kaki=tg*step(.05,1.-mr);
#ifndef HP
    vec4 d=texture2D(tNy,vec2(s,y)/1.21);
    // bekas tambalan: bidang bertepi lurus yang catnya beda sedikit, jarang
    {
      vec2 q=vec2(s/6.3,y/3.1),i=floor(q),g=fract(q);
      float u=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),v=fract(u*57.3),w=fract(v*31.7);
      vec2 lo=vec2(.08+.4*v,.1+.4*w),hi=lo+vec2(.14+.26*w,.16+.26*v),k=smoothstep(lo-.012,lo+.012,
        g+(d.r-.5)*.012)*smoothstep(hi+.012,hi-.012,g+(d.r-.5)*.012);
      C*=1.+k.x*k.y*step(.66,u)*(w-.62)*.13*pu*tg;
    }
    // muka depan: teduh dan debu tepat di bawah atap miring, garis air di bawah kisi angin
    if(n.x>.7&&vNw.x>-758.){
      float m=vNw.x>-744.?1.:0.,z=abs(s-(m>.5?218.8:218.25)),tp=m>.5?min(8.45,8.45-(z-3.3)*.543):17.3-z*.463;
      if(m<.5||vNw.x<-740.){
        float q=max(tp-y,0.);
        C*=1.-pu*(.20*exp(-q/.6)+.17*exp(-q/(.6+2.*a.g))*ln);
      }
      if(m<.5)for(int i=0;i<TTS.length();i++){
        vec4 t=TTS[i];
        float q=t.y-y;
        if(q>0.&&q<t.w*2.5)C*=1.-pu*.30*(1.-smoothstep(t.z*.7,t.z*1.1,
          abs(s-t.x)))*exp(-q/t.w)*(.25+.95*smoothstep(.35,.85,texture2D(tNy,vec2(s/1.9,y/8.3)).b));
      }
    }
    // di atas tritisan air memercik balik
    if(vNw.x<-805.&&tg>.5){
      float q=max(7.6-y,0.);
      C*=1.-pu*(.15*exp(-q/.5)+.17*exp(-q/(.5+1.6*a.g))*ln);
      q=y-4.5;
      C*=1.-pu*step(0.,q)*.12*exp(-q/.18);
    }
    if(vNw.x>-765.&&y<4.2){
      float q=max(4.-y,0.);
      C*=1.-pu*tg*(.15*exp(-q/.4)+.15*exp(-q/1.)*ln)*step(vNw.x,-742.6);
      C*=1.-pu*tg*step(vNw.x,-742.6)*(.07+.20*(1.-smoothstep(0.,1.4,y+(b.r-.5)*.5)));
    }
    {
      vec2 pf=dt>.5?vNw.xz:vec2(s,-y),q=pf/1.7;
      normal=miring(normal,-vViewPosition,pf,lrF(ft(16.,q,dFdx(q),dFdy(q)))*.55*(1.-smoothstep(.01,.05,
        length(fwidth(pf)))));
    }
    float dr=d.r;
#else
    float dr=b.r;
    C*=1.-.09*ln*pu*tg;
#endif
    C=mix(C,C*vec3(.66,.63,.57),dt*(.35+.5*b.r)*(1.-mr));
    float kk=kaki*smoothstep(.62,.0,y-.05+(b.r-.5)*.5+(dr-.5)*.25);
    C*=1.-kk*(.10+.36*dr)*vec3(.80,.90,1.12);
    C=mix(C,vec3(.10,.105,.062),kaki*smoothstep(.62,.88,a.r*.5+dr*.5)*smoothstep(.45,.05,y)*.45*pu);
    K=mix(.80,.95,max(kk,dt));
    K=mix(K,.60,mr);`,
};
