// Isi shader kotoran untuk benda kecil: daun, kecil, motor, mobil, mobilkaca.
// Digabung di isi.js; arti C, K, L, dan g_Kt dijelaskan di sana.

export const ISI_BENDA = {
  // daun: warna tiap gumpal beda, sedikit yang coklat, debu di daun rendah
  daun: `if(vDaun>.5){
      vec3 q=vNw;
      vec4 a=texture2D(tNy,vec2(q.x+q.y*.43,q.z-q.y*.37)/7.9),b=texture2D(tNy,vec2(q.x-q.y*.71,q.z+q.y*.52)/2.3+.3);
      float l=nyL(C);
      C*=1.+(a.r-.5)*.30+(b.r-.5)*.24;
      C=mix(C,C*vec3(1.18,1.05,.66),smoothstep(.55,.95,a.r*.6+b.r*.4)*.42);
      C=mix(C,C*vec3(.86,.97,1.02),smoothstep(.55,.2,a.r)*.6);
      C=mix(C,vec3(.21,.125,.050)*(.6+1.6*l),smoothstep(.965,.985,b.r)*step(.5,a.g)*.5);
      C=mix(C,vec3(.20,.175,.13),smoothstep(1.6,.2,q.y)*.10);
    }`,
  // benda kecil: debu di muka atas, karat dan tanah di kaki
  kecil: `vec3 n=normalize(vNn);
    vec4 a=texture2D(tNy,vec2(vNw.x+vNw.y*.7,vNw.z-vNw.y*.4)/1.7),b=texture2D(tNy,vec2(vNw.x-vNw.z,vNw.y*1.7)/.43);
    C*=1.+(a.r-.5)*.18;
    C=mix(C,vec3(.225,.185,.135),smoothstep(.45,.98,n.y)*(.10+.22*a.r));
    float kk=smoothstep(.30,.0,vNw.y-.02+(b.r-.5)*.22);
    C=mix(C,mix(vec3(.145,.108,.072),vec3(.155,.066,.030),smoothstep(.45,.65,a.g)),kk*(.18+.42*b.r));
    K=mix(K,.95,kk*.6+smoothstep(.5,1.,n.y)*.25);
    L*=1.-.7*kk;`,
  // motor parkir (sumbu +z = depan): sambungan panel, sisi bawah plastik hitam, garis hias, kaca lampu, debu dan cipratan tanah
  motor: `vec3 n=normalize(vNn),l=vNm,m=vNl/max(length(vNl),.001);
    float cr=fract(sin(dot(floor(vKm*9.),vec2(12.99,78.23)))*43758.5);
    vec4 a=texture2D(tNy,vec2(l.z+l.x*.4,l.y)/1.1+cr),b=texture2D(tNy,vec2(l.z,l.y+l.x)/.37+cr);
    float cat=vCat,w=max(fwidth(l.z),.002);
    if(cat>.5){
      float bk=step(l.z,-.05),bw=bk*smoothstep(.045,.0,l.y-(.545-.12*(l.z+.06)));
      C=mix(C,vec3(.030,.030,.031),bw);
      K=mix(K,.62,bw);
      float dp=step(.24,l.z)*step(l.z,.52)*step(l.y,.9);
      C=mix(C,vec3(.032),dp*step(l.z,.31));
      K=mix(K,.6,dp*step(l.z,.31));
      float gr=bk*(1.-smoothstep(.0,w,abs(l.y-(.655-.16*(l.z+.5)))-.0035))+bk*(1.-smoothstep(0.,w,
        abs(l.z+.47+.35*(l.y-.6))-.003))+dp*(1.-smoothstep(0.,w,abs(l.y-(.70+.55*abs(l.x)))-.004))
        +dp*(1.-smoothstep(0.,w,abs(l.y-(.50+.4*abs(l.x)))-.004));
      C*=1.-.72*min(gr,1.);
      float hs=bk*step(.06,abs(l.x))*smoothstep(.0,.008,.016-abs(l.y-(.60-.2*(l.z+.5))))*step(-.78,l.z)*step(l.z,-.22);
      C=mix(C,cr<.5?vec3(.42,.43,.44):vec3(.30,.035,.03),hs*.85);
      C=mix(C,vec3(.034),step(.86,l.z));
      float lm=smoothstep(0.,.012,.036-abs(l.y-.60-.25*abs(l.x)))*step(.05,abs(l.x))*step(.40,l.z)*step(l.z,.50)
        *step(.2,m.z);
      C=mix(C,vec3(.42,.40,.36),lm);
      K=mix(K,.12,lm);
      C*=.88+.12*smoothstep(.3,.9,a.r);
      K+=.16*b.r;
    }
    float db=smoothstep(.25,.95,n.y)*(.10+.26*a.r)+smoothstep(.62,.12,l.y+(b.r-.5)*.2)*(.14+.42*a.g);
    db*=.55+.8*cr;
    C=mix(C,vec3(.215,.178,.130),clamp(db,0.,.6));
    K=mix(K,.92,clamp(db*1.6,0.,1.));`,
  // mobil lain (sumbu +z = depan): atap berdebu, bawah kotor, di belakang roda, ekor; tiap mobil beda
  mobil: `vec3 n=normalize(vNn),l=vL.xyz;
    float cr=fract(vK.z*7.31),am=mix(.25,.85,cr*cr)*(.35+1.35*vK.x);
    vec2 q=vec2(l.z+l.x*.35,l.y-.9*abs(l.x));
    vec4 a=texture2D(tNy,q/2.1+vK.z*vec2(.37,.71)),b=texture2D(tNy,q/.57+vK.z);
    float at=smoothstep(.40,.97,n.y),ss=1.-smoothstep(.3,.9,abs(n.y)),bw=smoothstep(.74,.14,l.y+(a.r-.5)*.36),rd=0.;
    for(int i=0;i<2;i++){
      vec2 e=vec2(l.z-(i==0?.88:-1.80),l.y-.30)/vec2(.30,.30);
      rd+=exp(-dot(e,e));
    }
    float ek=smoothstep(-1.5,-2.05,l.z)*smoothstep(1.30,.35,l.y),gr=texture2D(tNy,vec2(q.x/1.1+cr,l.y/1.7)).b;
    g_Kt=at*(.09+.20*a.r)+ss*(bw*(.21+.29*a.r)*(.7+.6*b.g)+rd*.30*(.6+.8*b.r)+ek*(.09+.13*a.r)+.03)
      *(1.-.26*smoothstep(.62,.95,gr));
    g_Kt=clamp(g_Kt*am,0.,.72)*uNy;
    C=mix(C,mix(vec3(.335,.292,.225),vec3(.205,.170,.125),bw*ss),g_Kt);
    K=mix(K,.93,min(1.,g_Kt*1.7));
    L*=1.-min(1.,g_Kt*1.5);
    g_L=1.;`,
  // kaca mobil lain: lapisan debu tipis, busur wiper yang bersih di kaca depan dan belakang
  mobilkaca: `vec3 n=normalize(vNn),l=vL.xyz;
    float cr=fract(vK.z*7.31),am=mix(.35,.95,cr*cr)*(.35+1.35*vK.x);
    vec4 a=texture2D(tNy,vec2(l.z+l.x*.8,l.y*1.2)/1.3+cr);
    float d=.05+.10*a.r+smoothstep(.10,.0,l.y-.92)*.10;
    float t=(l.y-.90)/sqrt(max(.12,1.-n.y*n.y));
    if(abs(vNl.z)>.62*length(vNl.xz)){
      float w;
      if(vNl.z>0.)w=min(length(vec2(l.x-.38,t+.02))-.60,length(vec2(l.x+.20,t+.02))-.52);
      else w=length(vec2(l.x-.05,t+.02))-.36;
      if(vNl.z<0.&&cr<.6)w=.1;
      d=d*mix(.30,1.30,smoothstep(-.012,.012,w))+.022*exp(-w*w*2500.);
      d*=1.35;
    }
    d=clamp(d*am,0.,.5)*uNy;
    C=mix(C,vec3(.36,.325,.265),d*1.2);
    diffuseColor.a=mix(diffuseColor.a,1.,d*.8);
    K+=d*.45;
    g_L=1.;`,
};
