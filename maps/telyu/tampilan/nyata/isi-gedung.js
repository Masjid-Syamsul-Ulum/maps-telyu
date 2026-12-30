// Isi shader kotoran untuk gedung dan tiang: tiang, dinding, atap, kaca.
// Digabung di isi.js; arti C, K, L, dan g_Kt dijelaskan di sana.

export const ISI_GEDUNG = {
  // tiang galvanis: percikan di kaki, garis air samar, beda antar tiang
  tiang: `vec3 n=normalize(vNn);
    float an=atan(n.z,n.x)*.16,h=vNw.y;
    vec4 a=texture2D(tNy,vec2(an+vNw.x*.13,h/5.7+vNw.z*.11)),b=texture2D(tNy,vec2(an*3.+vNw.z*.4,h/.55));
    float r1=texture2D(tNy,vNw.xz/61.).r;
    C=mix(C,vec3(nyL(C))*vec3(1.02,1.,.95),.62);
    {
      float y0=max(nyL(C),.004);
      C*=pow(.27/y0,.55);
    }
    C*=(.80+.34*r1)*(1.-.16*smoothstep(.55,.90,a.b));
    float kt=smoothstep(1.15,.36,h+(b.r-.5)*.55)*(.30+.7*b.r);
    C=mix(C,vec3(.150,.125,.092),kt*.52);
    K=mix(K+.10*a.r,.93,kt*.75);
    L*=1.-.8*kt;
    C=mix(C,vec3(.125,.056,.028),smoothstep(.66,.88,b.r*.6+a.b*.4)*smoothstep(.62,.40,h)*.55);
#ifndef HP
    // bekas kertas tempelan
    {
      float r2=fract(r1*91.7),yb=1.25+.7*r2,kr=step(.42,r2)*smoothstep(.16,.10,abs(h-yb)+(b.r-.5)*.05)
        *step(abs(an-(r2-.5)*.6),.13+.04*a.r);
      C=mix(C,mix(vec3(.34,.33,.30),vec3(.16,.13,.10),b.r),kr*.75);
      K=mix(K,.95,kr);
      C=mix(C,vec3(.130,.055,.026),smoothstep(.60,.80,a.b*.6+b.r*.4)*smoothstep(.10,.0,min(abs(h-.42),abs(h-2.6-r2)))
        *.75);
      C*=1.-.35*smoothstep(.09,.0,h);
    }
#endif
    C=mix(C,vec3(.21,.185,.150),smoothstep(.6,.95,n.y)*.45);`,
  // dinding: garis air di bawah ambang dan tepi atap, lumut di kaki, merah yang pudar
  dinding: `
#if defined(ASRAMA)&&!defined(HP)
#define JOROK .17
#define JORAT .34
#else
#if defined(HP)||defined(GF_HEMAT)
#define JOROK 1.
#else
#define JOROK .50
#endif
#define JORAT .34
#endif
    vec3 n=normalize(vNn);
    float tg=1.-smoothstep(.35,.75,abs(n.y)),dt=smoothstep(.6,.95,n.y),y=vNw.y;
#ifdef MENARA
    float s=atan(vNw.z-uMn.y,vNw.x-uMn.x)*33.;
    float dk=step(length(vNw.xz-uMn),52.);
    if(dk<.5)s=abs(n.x)>abs(n.z)?vNw.z:vNw.x;
    float tt=dk*texture2D(tTt,vec2(s/207.345+.5,y/uTy)).r;
#elif defined(ASRAMA)
    vec3 ln=normalize(vNm);
    bool pj=abs(ln.x)>abs(ln.z);
    float s=pj?vNm.z:vNm.x;
    vec4 t4=texture2D(tTt,vec2(s/54.+.5,y/uTy));
    float tt=pj?(ln.x>0.?t4.r:t4.g):(ln.z>0.?t4.b:t4.a);
    s+=vNw.z*.37+vNw.x*.11;
#else
    float s=abs(n.x)>abs(n.z)?vNw.z:vNw.x,tt=0.;
#endif
    vec4 a=texture2D(tNy,vec2(s/8.3,y/11.7+s*.013)),b=texture2D(tNy,vec2(s/2.9,y/6.1));
#if defined(HP)||defined(GF_HEMAT)
#define PUTIHNYA .10,.40
#else
#define PUTIHNYA .05,.19
#endif
    float mr=smoothstep(.03,.14,C.r-1.7*max(C.g,C.b)),pu=smoothstep(PUTIHNYA,nyL(C)),lp=15.,uk=2.,kt=1.,kc=0.;
    vec2 pf=vec2(s,-y);
    if(dt>.5)pf=vNw.xz;
#ifdef ANEKA
    {
      vec2 q=floor(vMapUv*vec2(4.,2.));
      float sl=q.x+(1.-q.y)*4.;
      if(sl==1.||sl==2.){
        lp=17.;
        uk=2.7;
        kt=1.3;
#if !defined(HP)&&!defined(GF_HEMAT)
        if(sl==2.){
          float h=texture2D(tNy,vNw.xz/3.7+.2).r,h2=texture2D(tNy,vNw.zx/11.3).g;
          C=mix(C,mix(vec3(.150,.082,.060),vec3(.235,.205,.185),smoothstep(.35,.70,h*.5+h2*.5))*(.8+.4*h),.62);
        }
#endif
        if(dt>.5){
          vec2 h=normalize(n.xz+vec2(1e-5,0.));
          pf=vec2(dot(pf,vec2(-h.y,h.x)),dot(pf,h));
        }
      }
      else if(sl==0.){
        lp=17.;
        uk=2.7;
        kt=.6;
      }
      else{
        lp=11.;
        uk=2.6;
        kt=2.;
        if(sl==3.)C=mix(C,nyL(C)*vec3(1.06,1.,.90),.55);
      }
    }
#endif
#ifdef ASRAMA
    if(dt<=.5)pf.x=pj?vNm.z:vNm.x;
#ifdef MUKA
    kc=max(jKaca,vJk.x>.5&&vJk.x<7.5?1.:0.);
#else
    kc=(1.-smoothstep(.030,.075,max(C.r,max(C.g,C.b))))*tg;
#ifdef UJUNG
    // ujung gedung: pita abu muda di tengah seperti mukanya
    if(!pj){
      float w=fwidth(vNm.y);
      C*=mix(vec3(1.),vec3(.80,.825,.845),pu*tg*smoothstep(3.02,3.02+w,vNm.y)*smoothstep(8.96+w,8.96,vNm.y));
    }
    C=mix(C,vec3(.34,.030,.042),mr*.45);
#endif
#endif
#endif
    {
      vec2 q=pf/uk,qx=dFdx(q),qy=dFdy(q);
      vec4 t=ft(lp,q,qx,qy),r=ft(lp+1.,q,qx,qy);
      vec3 f=nb(t),m=vec3(1.);
#ifndef HP
      m=nb(ft(11.,q*.23+.31,qx*.23,qy*.23));
#endif
      f=mix(mix(vec3(dot(f,vec3(.333))),f,.6),vec3(1.),smoothstep(.05,.28,length(fwidth(pf)))*.7);
#if defined(HP)||defined(GF_HEMAT)
      C*=mix(vec3(1.),f*mix(1.,m.g,.38),(lp==15.?.95:.80)*(1.-kc));
#else
      C*=mix(vec3(1.),f*mix(1.,m.g,mix(.38,.14,pu)),(lp==15.?mix(.95,.24*JORAT,pu):mix(.80,.50,pu))*(1.-kc));
      if(lp==15.)kt=mix(kt,.18,pu); // cat tembok: goresan rohnya hampir rata
#endif
      K=mix(K,r.b,.6);
      normal=miring(normal,-vViewPosition,pf,lrF(r)*kt*(1.-kc));
#if defined(ANEKA)&&!defined(HP)
      if(kt==1.3)seng(C,normal,-vViewPosition,pf,a.r,b.r);
#endif
    }
#if defined(HP)||defined(GF_HEMAT)
    C*=1.+(a.r-.5)*mix(.07,.12,mr);
    float bsh=1.;
#else
    // noda berkelompok: sebagian besar bidang bersih, yang kotor hanya di petak tertentu
    float bsh=smoothstep(.56,.84,texture2D(tNy,vec2(s/41.+.17,y/29.+.31)).r*.62+a.g*.38);
    C*=1.+(a.r-.5)*mix(.018,.07,mr);
#endif
#if defined(MENARA)&&!defined(ANEKA)&&!defined(HP)&&!defined(GF_HEMAT)
    float be=tg*(1.-step(.5,dk))*smoothstep(.065,.095,1.-diffuseColor.r/max(diffuseColor.b,.01))*smoothstep(.30,.24,
      nyL(diffuseColor.rgb))*smoothstep(.06,.10,nyL(diffuseColor.rgb));
    bsh*=1.-.85*be;
    // beton cor: bekas papan bekisting selebar 24 cm yang berganti tiap tahap cor, gurat tegak halus, lubang baut, dan tepi bawah tiap petak yang lebih gelap
    if(be>0.){
      float pb=floor(s/.24),tc=floor(y/1.95),q1=fract(sin(dot(vec2(pb,tc),vec2(12.99,78.23)))*43758.5),
        q2=fract(sin(dot(vec2(floor(s/2.4),tc),vec2(39.3,11.7)))*4375.5),pw=fwidth(s),yf=fract(y/1.95);
      vec4 v=texture2D(tNy,vec2(s/.62,y/13.+tc*.37)),v2=texture2D(tNy,vec2(s/3.1+tc*.31,y/21.+q2));
      vec3 bt=diffuseColor.rgb*(1.+(q1-.5)*.075*(1.-smoothstep(.06,.24,pw))+(q2-.5)*.13)*(.94+.12*v.r)*(.90+.20*v2.r)
        *1.07;
      bt*=1.-.15*smoothstep(.52,.86,v2.b)*smoothstep(1.,.2,yf);
      bt*=1.-.10*smoothstep(.12,.0,yf)-.07*smoothstep(.93,1.,yf);
      vec2 lb=(fract(vec2(s/1.2+.5,y/.975+.5))-.5)*vec2(1.2,.975);
      bt*=1.-.40*smoothstep(.030,.012,length(lb))*(1.-smoothstep(.015,.05,pw));
      C=mix(C,bt,be*.92);
    }
#endif
    float g=smoothstep(.42,.92,b.b*.62+a.b*.38),ar=tg*g*(.018+DINGIN*tt)*mix(.55,1.,pu)*JOROK*mix(.35,1.,bsh);
    C*=1.-ar*vec3(.90,1.,1.10);
    C=mix(C,vec3(.42,.060,.058)*(.8+.4*a.r),mr*(.25+.13*smoothstep(.45,.9,a.r*.6+b.g*.4))*(.55+.45*smoothstep(0.,9.,
      y)));
    C=mix(C,C*vec3(.60,.565,.50),dt*(.30+.50*b.r)*pu);
    C*=1.-.08*smoothstep(.38,.62,nyL(C)); // cat putih yang kena hujan bertahun-tahun tidak seputih kertas
#if !defined(HP)&&!defined(GF_HEMAT)
    { // garis hitam sempit yang turun dari ambang dan tepi, retak rambut, dan lumut di sisi yang tidak kena matahari
      vec4 e=texture2D(tNy,vec2(s/1.13,y/9.7+.3));
      float px=fwidth(s)+fwidth(y),td=1.-smoothstep(-.1,.35,dot(n,vec3(SURYAXZW)));
      float gs=smoothstep(.70,.93,e.b)*tg*(1.-kc)*max(tt,bsh*.45);
#ifdef ASRAMA
      gs*=.30;
#endif
      C*=1.-gs*.26*(1.-mr*.6)*vec3(.92,1.,1.08);
      float rt=(1.-smoothstep(.0,.006+px*.35,abs(texture2D(tNy,vec2(s/6.7,y/5.3)+.41).r+(e.r-.5)*.05-.5)))
        *bsh*tg*(1.-kc)*(1.-smoothstep(.012,.05,px));
      C*=1.-rt*.42;
      C=mix(C,vec3(.085,.098,.055)*(.7+.6*b.r),tg*(1.-kc)*td*smoothstep(1.6,.1,y+(a.r-.5)*1.7)*smoothstep(.52,.80,
        b.r*.5+a.g*.5)*.42);
    }
#endif
    float kk=tg*smoothstep(.75,.0,y+(a.r-.5)*.9-.12);
    C*=1.-kk*(.25+.45*b.r)*vec3(.72,.66,.86);
    C=mix(C,vec3(.165,.128,.088),tg*smoothstep(.30,.0,y+(b.r-.5)*.24)*.55);
#if !defined(HP)&&!defined(GF_HEMAT)
    // cipratan hujan: bintik tanah yang makin jarang ke atas, lalu garis lembap gelap persis di pertemuan dengan lantai
    {
      float cp=tg*smoothstep(1.05,.10,y+(a.r-.5)*.5)*smoothstep(.50,.80,b.g*.6+a.g*.4+.30*smoothstep(.7,.05,y));
      C=mix(C,vec3(.215,.170,.122)*(.8+.4*b.r),cp*.30*pu);
      C*=1.-tg*.42*smoothstep(.13,.02,y);
    }
#endif
#if defined(ASRAMA)&&!defined(HP)
    {
      float gu=fract(vGd*57.31);
      C*=mix(vec3(1.),mix(vec3(1.06,1.055,1.05),vec3(1.01,.99,.955),gu),(1.-kc)*(1.-mr));
      C=mix(C,mix(vec3(.21,.026,.034),vec3(.40,.085,.080),gu)*(.75+.5*a.r),mr*.42);
      C*=mix(vec3(1.),vec3(.91,.86,.82),mr);
      float lj=smoothstep(.50,.90,b.b*.55+a.b*.30+(gu-.5)*.35)*tg*(1.-kc);
      C*=1.-lj*.03*vec3(.9,1.,1.08);
    }
#endif

#if defined(MENARA)&&!defined(ANEKA)&&!defined(HP)&&!defined(GF_HEMAT)
#ifdef MUKAMENARA
#define KANOPI 0.
#else
#define KANOPI 1.
#endif
    {
      float bt=step(-20.,vNw.x)*step(vNw.x,20.7)*step(-108.,vNw.z)*step(vNw.z,-44.)+(KANOPI)*step(20.7,vNw.x)
        *step(vNw.x,29.)*step(-71.,vNw.z)*step(vNw.z,-55.)*step(8.7,vNw.y)*step(vNw.y,9.75)+step(66.,vNw.x)*step(vNw.x,
        86.)*step(-26.,vNw.z)*step(vNw.z,0.);
      vec3 ct=diffuseColor.rgb;
#ifdef USE_COLOR
      ct=mix(ct,vColor.rgb*.86,.65);
#endif
      // tembok tangga, tembok plaza, dan gedung putih baru dicat: hampir bersih
      C=mix(C,ct*mix(1.,nyL(C)/max(nyL(diffuseColor.rgb),.01),.08),.92*bt);
      float cr=texture2D(tNy,vec2(s/5.3,y/3.7)+.41).r+(texture2D(tNy,vec2(s/.9,y/1.3)).g-.5)*.07-.5;
      C*=1.-.40*step(vNw.x,21.)*step(-70.,vNw.z)*bt*tg*(1.-smoothstep(.0,.0035+(fwidth(s)+fwidth(y))*.35,abs(cr)))
        *smoothstep(.45,.62,a.g)*min(1.,.012/(fwidth(s)+fwidth(y)+.001));
    }
#endif
    K=mix(K,.95,clamp(ar+kk*.5+dt*.5,0.,1.));
    K=mix(K,.62,mr*.7);
    C=mix(C,vec3(nyL(C))*vec3(1.25,.95,.92),mr*.03);
#ifdef MUKA
    // tetes hujan dan lumut, beratnya menurut umur gedung
    {
      float g2=smoothstep(.50,.86,b.b*.55+a.b*.30+vJk.z*.22)*tg*(1.-kc);
      C*=1.-g2*.05*tt*vec3(.95,1.,1.08);
    }
    if(jKaca>0.){
      C=diffuseColor.rgb;
      K=mix(.55,.06+.10*b.r,smoothstep(.2,.9,jKaca));
      L=0.;
    }
    else if(kc>.5){
      C=diffuseColor.rgb*(.86+.2*a.r);
      K=.8;
    }
#elif defined(ASRAMA)
    C=mix(C,vec3(.115,.130,.138),kc);
    K=mix(K,.07+.10*b.r,kc);
    L=mix(L,.82,kc);
    normal=normalize(normal+vec3((a.r-.5)*.03,(b.r-.5)*.02,0.)*kc);
#endif
`,
  // genteng dan atap: debu, alur air searah kemiringan, beda tiap gedung
  atap: `vec3 n=normalize(vNn);
    if(n.y<0.)n=-n;
    vec2 h=normalize(n.xz+vec2(1e-4,0.)),pf=vec2(dot(vNw.xz,vec2(-h.y,h.x)),dot(vNw.xz,h)/(LAPIS<18.?1.:max(n.y,.25)));
    vec4 a=texture2D(tNy,vNw.xz/17.9+.21),b=texture2D(tNy,vec2(pf.x/3.7,-pf.y/7.3));
    vec2 q=pf/2.6,qx=dFdx(q),qy=dFdy(q);
    vec4 t=ft(LAPIS,q,qx,qy),r=ft(LAPIS+1.,q,qx,qy);
    float jh=smoothstep(.035,.20,length(fwidth(pf)));
    vec3 f=mix(nb(t),vec3(1.),jh*.85);
#if !defined(HP)&&!defined(GF_HEMAT)
    if(LAPIS<18.)f=mix(f,vec3(1.),.80*smoothstep(.16,.34,nyL(C)));
#endif
    // dari jauh ubin foto larut, diganti noda besar yang tidak berulang
    C*=mix(vec3(dot(f,vec3(.333))),f,.45);
    C*=1.+jh*((a.g-.5)*.16+(texture2D(tNy,vec2(pf.x/41.,-pf.y/53.)).r-.5)*.34);
#ifdef ASBES
#define KAMPUH .25
#else
#define KAMPUH 1.2
#endif
    normal=miring(normal,-vViewPosition,pf,lrF(r)*KAMPUH);
    C*=1.+(a.r-.5)*.16;
    if(LAPIS>18.)C=mix(vec3(nyL(C)),C,.70)*1.08;
    C*=1.-.12*smoothstep(.55,.9,b.b);
    C=mix(C,vec3(.30,.255,.215)*(.8+.4*b.g),smoothstep(.45,.95,a.b*.35+b.r*.65)*.10);
    K=r.b;
#ifdef ASBES
    // genteng metal berpasir: baris mendatar 36 cm bertumpuk, rusuk tegak rapat 11 cm tanpa selang-seling,
    // cokelat tua yang lapuk tidak merata (foto drone asrama)
    {
      float px=length(fwidth(pf)),gu=fract(vGd*57.31),lm=floor(pf.x/1.26+vGd*7.),h0=fract(sin(lm*17.3+vGd*61.)*4375.5),
        h1=fract(h0*57.31);
      // foto drone 23 Juli dan 17 Agustus: baris panel lurus tiap 41 cm dengan bibir gelap,
      // panel 1,9 m yang warnanya beda sendiri-sendiri, dan gerombol panel berkarat bertepi tangga
      vec2 e=pf/vec2(.11,.41);
      e.y+=.075*sin(pf.x*.41+vGd*40.)+.035*sin(pf.x*1.3+vGd*90.);
      float br=floor(e.y),hb=fract(sin(br*39.3+vGd*311.)*4375.5),kx=pf.x/1.9+hb*3.,kp=floor(kx);
      vec2 g=vec2(fract(e.x),e.y-br);
      float u=fract(sin(dot(vec2(kp,br),vec2(12.99,78.23))+vGd*17.)*43758.5),lb=fract(u*91.7),gx=fwidth(e.x),
        ga=fwidth(pf.y)/.41,gk=fwidth(kx),d=1.-smoothstep(.30,.75,gx),d2=1.-smoothstep(.28,.72,ga),
        d3=1.-smoothstep(.35,.9,gk);
      vec2 pc=vec2((kp-hb*3.+.5)*1.9,(br+.5)*.41);
      vec4 m=texture2D(tNy,vec2(pf.x/3.3,pf.y/6.1)+.13),mg=textureLod(tNy,pc/vec2(31.,17.)+vGd*5.,0.);
      float n2=texture2D(tNy,vec2(pf.x/15.1+vGd*5.,pf.y/9.7)).r;
      // panel berkarat: mengikuti derau lebar yang dibaca di tengah panel, jadi tepinya bertangga
      float karat=smoothstep(.0,.12,mg.r*.88+(u-.5)*.22-(.90-.13*vGd))*max(d3,.35);
      vec3 s=mix(vec3(.112,.072,.058),vec3(.170,.120,.102),clamp(.5+(u-.5)*.50*max(d3,.3)+(mg.g-.5)*.18+(n2-.5)*.6,0.,
        1.));
      s=mix(s,vec3(.200,.160,.146),step(.90,lb)*.35*d3); // panel pucat: pasirnya habis
      s=mix(s,mix(vec3(.070,.034,.027),vec3(.110,.056,.042),lb),karat*.62);
      s*=mix(vec3(1.05,1.,.97),vec3(.66,.65,.67),smoothstep(.42,.78,n2)*(.35+.60*vGd));
      s*=mix(.70,1.20,gu);
      s*=mix(vec3(1.),mix(vec3(1.05,.96,.90),vec3(.94,1.,1.05),fract(vGd*713.)),.8);
      // lelehan gelap dari bubungan, lebatnya beda tiap gedung
      {
        float al=texture2D(tNy,vec2(pf.x/2.1+vGd*9.,pf.y/27.)).r;
        s*=1.-.30*smoothstep(.50,.80,al)*(.4+.6*vGd);
      }
      s*=1.+.16*d*cos(g.x*6.283);
      // bibir tiap baris jatuh gelap
      vec2 yb=e.y+vec2(-.5,.5)*max(ga,.02),Fb=floor(yb)*.18+max(fract(yb)-.82,0.);
      float lp=clamp((Fb.y-Fb.x)/max(ga,.02),0.,1.);
      s*=1.-.66*lp;
      /* garis bibir dirata-rata selebar piksel supaya tidak putus-putus dari jauh */s*=1.+.14*d2*smoothstep(.30,.04,
        g.y);
      s*=1.-.13*d3*smoothstep(.030+gk,.030,min(fract(kx),1.-fract(kx)))*min(1.,.05/max(gk,.001));
      // alur air dan debu searah kemiringan
      s*=vec3(.83,.785,.74)*(.90+.20*m.r);
      s=mix(s,vec3(.060,.048,.040),.30*smoothstep(.62,.90,m.b*.6+b.r*.4));
      // lumut di celah bibir
      {
        float yt=smoothstep(14.6,13.0,vNw.y),lu=smoothstep(.60,.86,m.g*.42+b.r*.30+n2*.16+yt*.16)*smoothstep(.1,.6,
          g.y+.25*(1.-d2)+.2);
        s=mix(s,vec3(.052,.054,.030)*(.7+.6*m.r),lu*(.15+.25*vGd));
      }
      normal=normalize(normal+vec3(0.,(fract(u*57.3)-.5)*.07,(h1-.5)*.05)*d2);
      C=mix(C,s,.97);
      K=mix(K,.88,.7);
    }
#elif !defined(HP)
    if(LAPIS<18.)seng(C,normal,-vViewPosition,pf,a.r,b.r);
#ifndef GF_HEMAT
    // genteng beton 24 x 34 cm: tiap keping warna dan duduknya sendiri, petak yang pernah diganti, lumut memanjang searah air
    else {
      float px=length(fwidth(pf));
      vec2 e=pf/vec2(.24,.34);
      e.y+=.10*sin(pf.x*.37)+.06*sin(pf.x*1.7+pf.y);
      float br=floor(e.y);
      e.x+=.5*mod(br,2.);
      vec2 i=floor(e),g=e-i;
      float u=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),d=1.-smoothstep(.06,.26,px),d2=1.-smoothstep(.18,.55,px);
      float p1=fract(sin(dot(vec2(floor((e.x+3.*sin(br*2.7))/15.),floor(br/6.)),vec2(39.3,11.7)))*4375.5),
        m1=texture2D(tNy,vec2(pf.x/3.3,pf.y/11.1)).r,m2=texture2D(tNy,vec2(pf.x/8.9+.3,pf.y/37.)).r;
      C=mix(C,vec3(nyL(C))*vec3(1.42,.94,.76),.45)*.84;
      C*=1.+(u-.5)*.55*d;
      C=mix(C,vec3(nyL(C))*vec3(1.55,.95,.78)*1.15,step(.955,u)*d*.6);
      C*=1.+(step(.90,p1)*.13-step(p1,.10)*.12);
      C*=.86+.28*m2;
      C=mix(C,vec3(.075,.060,.048),.32*smoothstep(.62,.92,m1*.6+b.r*.4));
      C=mix(C,vec3(.20,.150,.125),.16*smoothstep(.62,.92,a.g*.4+(1.-m1)*.6));
      C*=mix(1.,.62+.52*smoothstep(1.,.5,abs(g.y-.5)*2.),d2);
      C*=1.-.34*d*smoothstep(.38,.5,abs(g.x-.5));
      C=mix(C,vec3(.014),step(u,.004)*d);
      float gp=smoothstep(.066,.046,nyL(diffuseColor.rgb));
      normal=normalize(normal+vec3((fract(u*57.3)-.5)*.10,0.,(fract(u*193.7)-.5)*.10)*d*(1.-gp));
      K=mix(K,.88,.5);
      C=mix(C,vec3(.031,.0205,.0180)*(.82+.36*m2)*(1.+(u-.5)*.14*d)*(1.-.22*d2*smoothstep(.72,.95,g.y))
        *(1.+.16*(m1-.5)),gp*.92);
      // atap merah tua: belang luas karena debu dan lumut, alur air searah kemiringan, keping-keping tidak lagi seragam
      float gl=smoothstep(2.7,2.9,diffuseColor.r/max(diffuseColor.g,.001))*(1.-gp),k1=texture2D(tNy,vNw.xz/23.+.4).r,
        k2=texture2D(tNy,vNw.zx/6.1).g,k3=texture2D(tNy,vec2(pf.x/1.7,pf.y/13.)).b;
      // atap logam berpasir cokelat tua (asrama putri): rata, hanya baris tumpangnya yang tampak
      C=mix(C,vec3(nyL(C))*vec3(1.50,.90,.74),gl*.45*d2);
      C*=mix(1.,(.62+.76*k1)*(.80+.40*k2)*(1.-.30*smoothstep(.50,.85,k3)),gl);
      C=mix(C,vec3(.040,.040,.026)*(.7+.6*k2),gl*.55*smoothstep(.52,.74,k1*.5+k3*.3+b.r*.2));
    }
#endif
#endif
`,
  // kaca gedung: bekas air dan debu tipis di tepi bawah
  kaca: `float s=atan(vNw.z-uMn.y,vNw.x-uMn.x)*33.;
    vec4 a=texture2D(tNy,vec2(s/11.3,vNw.y/17.)),b=texture2D(tNy,vec2(s/3.1,vNw.y/4.3));
    float g=smoothstep(.45,.95,a.b*.5+b.b*.5);
    K+=.05*g+.05*smoothstep(.5,1.,a.r);
    C=mix(C,vec3(.30,.30,.28),.035*g+.03*b.r);
    L*=1.-.05*g;`,
};
