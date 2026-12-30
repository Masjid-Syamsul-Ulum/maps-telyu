// Isi shader kotoran untuk tanah dan lantai: tanah, kanstin, cor (granit dan beton), lahan (rumput dan lahan jauh).
// Digabung di isi.js; arti C, K, L, dan g_Kt dijelaskan di sana.
import { LT } from '../bahan.js';

export const ISI_TANAH = {
  // paving, aspal, beton, tanah: noda lama di bawah tajuk, pasir di kaki kanstin, beda terang yang lebar
  tanah: `vec2 p=vNw.xz,u=(p-uPt.xy)/uPt.zw;
    vec4 P=texture2D(tPt,u);
    if(any(greaterThan(abs(u-.5),vec2(.498))))P=vec4(0.,0.,0.,.5);
    vec4 a=texture2D(tNy,mat2(.82,-.57,.57,.82)*p/21.3);
#ifdef HP
    vec4 b=texture2D(tNy,p/1.9+.37);
#else
    vec4 b=texture2D(tNy,mat2(.94,.34,-.34,.94)*p/1.43+.37);
#endif
#ifdef LAHAN
    bool tn=vK.x>3.5&&vK.x<5.5;
    float mt=step(vK.x,3.5)+step(5.5,vK.x)*step(vK.x,9.5);
#else
    bool tn=TANAHNYA==1;
    float mt=1.;
#endif
    float px=length(fwidth(p)),dn;
    if(tn){
      float g=(a.r-.5)*.34+(b.r-.5)*.18+(P.a-.5)*.26;
      C*=1.+g;
      C=mix(C,C*vec3(.90,1.05,.80),smoothstep(.58,.85,a.g*.3+P.a*.7)*.5);
      C*=1.-.30*P.b*(.5+b.r);
      dn=P.r*.30*smoothstep(.25,.8,a.r)+P.g*P.g*.30+P.b*.25;
#if !defined(HP)&&!defined(HEMAT)
      // rumpun 2,7 m sampai 5 cm: puncaknya kena matahari, sisi di baliknya teduh, selanya kering atau tanah
#ifdef LAHAN
      float rm=vK.x>4.5?1.:.50;
#else
      float rm=.6;
#endif
      vec2 su=normalize(vec2(SURYAXZ)),m1=mat2(.71,-.70,.70,.71)*p,e1=mat2(.71,-.70,.70,.71)*su;
      float h1=texture2D(tNy,m1/10.7).r,g1=texture2D(tNy,(m1+e1*.42)/10.7).r,h2=texture2D(tNy,m1.yx/3.3+.41).r,
        g2=texture2D(tNy,(m1.yx+e1.yx*.13)/3.3+.41).r,w1=texture2D(tNy,m1/31.+.2).r;
      float l1=clamp((h1-g1)*3.6,-1.,1.),l2=clamp((h2-g2)*3.2,-1.,1.),f2=1.-smoothstep(.05,.30,px),tb=smoothstep(.40,
        .80,h1*.6+w1*.4);
      float rp=rm>.9?.16:1.;
      C*=1.+rm*(l1*.10*rp*rp+f2*rp*(l2*.40-.20*smoothstep(.45,.10,h2)));
      C=mix(C,C*vec3(.62,.80,.50),rm*tb*(rm>.9?.22:.5));
      C=mix(C,vec3(nyL(C))*vec3(1.42,1.16,.70),rm*smoothstep(.62,.92,h2*.5+(1.-w1)*.5)*(rm>.9?.09:.16)*(1.-tb));
      C=mix(C,vec3(.215,.158,.100)*(.7+.6*b.r),rm*smoothstep(.80,.90,(1.-h1)*.55+(1.-w1)*.45)*.20);
#endif
    }
    else{
      C*=1.+(a.r-.5)*.13+(b.r-.5)*.07+(P.a-.5)*.14;

#ifndef HP
      // halaman TULT disapu: nodanya tipis
      mt*=1.-.60*smoothstep(-22.,-19.,p.x)*smoothstep(33.,29.,p.x)*smoothstep(-80.,-76.,p.y)*smoothstep(24.,20.,p.y);
#endif
      float ls=smoothstep(.46,.80,P.r*.60+b.r*.46)*mt;
      C*=1.-ls*vec3(.20,.205,.24);
      K-=.10*ls;
      float gk=smoothstep(.70,.93,a.b*.45+b.r*.55)*.10*mt;
      C*=1.-gk;
      K-=gk*.5;
      float ps=smoothstep(.28,.95,P.g*.85+(b.r-.5)*.75)*.34+smoothstep(.60,.92,a.r*.6+b.r*.4)*.10;
      C=mix(C,vec3(.265,.215,.155)*(.75+.5*b.g),ps*mt);
      K=mix(K,1.,ps*mt);
      dn=mt*(smoothstep(.12,.90,P.g+(a.r-.5)*.5)*(.20+.55*P.r)+.050*P.r+.012);
    }
    float th=1.02-dn*.90,sr=fract(b.a*17.3),lv=mix(smoothstep(th-.05,th+.03,b.a),dn*.50,smoothstep(.007,.022,px));
    C=mix(C,mix(vec3(.235,.140,.070),vec3(.46,.315,.150),sr)*(.72+.5*b.g),lv*.92);
    K=mix(K,.85,lv);`,
  // kanstin: tiap balok sedikit beda, percikan tanah di kaki, gosokan ban, tanah dan debu di atas
  kanstin: `vec3 n=normalize(vNn);
    float s=abs(n.x)>abs(n.z)?vNw.z:vNw.x,tg=1.-smoothstep(.3,.8,abs(n.y)),dt=smoothstep(.7,.95,n.y),h=vNw.y;
    vec4 a=texture2D(tNy,vec2(s,h+vNw.x*.31+vNw.z*.17)/2.7),b=texture2D(tNy,vec2(s,h*1.3)/.61);
#ifdef BALOK
    vec2 bk=vec2(floor(vP.x),vP.w);
    float r1=fract(sin(dot(bk,vec2(12.99,78.23)))*43758.5),r2=fract(r1*57.31+.17);
#else
    float r1=texture2D(tNy,vNw.xz/9.1).r,r2=a.g;
#endif
    float pu=smoothstep(.10,.45,nyL(C));
    C*=mix(1.,.86+.10*r1+.05*a.r,pu);
    C=mix(C,vec3(.36,.335,.29),pu*(.04+.13*smoothstep(.50,.90,a.r+(r2-.5)*.4)));
    C=mix(C,C+vec3(.017,.018,.018)*(.3+1.4*a.r),1.-pu);
    C=mix(C,vec3(.19,.145,.098)*(.7+.6*b.r),dt*smoothstep(.40,.90,a.r*.55+b.r*.45)*.14);
    // cat terkelupas sampai semennya
    float pc=tg*smoothstep(.080,.0,h+(b.r-.5)*.065-.035*r2)*(.5+.5*smoothstep(.25,.65,b.g));
    C=mix(C,vec3(.165,.128,.088)*(.7+.6*b.r),pc*.78);
    {
      float lp0=smoothstep(.62,.80,a.r*.55+b.r*.45+(r1-.5)*.35);
      C=mix(C,vec3(.30,.285,.255)*(.75+.5*b.g),lp0*.22*(.4+.6*dt));
    }
#ifdef BALOK
    float bn=tg*step(.60,r1)*step(vJ,.5)*step(0.,vP.y)*smoothstep(.040,.062,h)*smoothstep(.142,.112,h);
    vec4 c=texture2D(tNy,vec2(h*1.9+r2,s*.23+r1));
    bn*=smoothstep(.55,.86,c.b*.75+b.r*.25);
    C=mix(C,vec3(.030,.029,.028),bn*.42*(.35+.65*pu));
    K=mix(K,.55,bn*.5);
#endif
#if defined(BALOK)&&!defined(HP)
    {
      float fr=vP.x-floor(vP.x),r3=fract(r1*193.7),r4=fract(r1*711.3);
      vec3 sm=vec3(.255,.240,.210)*(.62+.45*b.r+.25*b.g);
      // sebagian balok catnya hampir habis
      if(vJ<.5){
        float lt=smoothstep(.12,.40,a.r*.5+b.r*.5-(.52-.50*step(.80,r1)-.30*step(r2,.18)))*(.35+.6*step(.80,r1)
          +.35*step(r2,.18));
        C=mix(C,sm,clamp(lt,0.,.86)*.38);
        // cat meleber lewat sambungan
        C=mix(C,mix(vec3(.40,.39,.36),vec3(.030),step(.5,mod(floor(vP.x),2.))),step(r4,.30)*step(abs(fr-(r3<.5?0.:1.)),
          .05+.09*r4+.06*(b.r-.5))*.7);
      }
      // sudut pecah
      float u1=fr*.62,u2=(1.-fr)*.62,pj=min(r3<.5?u1:u2,9.),tg2=-vP.z+(1.-abs(vP.y))*.10,pcp=smoothstep(.012,-.012,
        pj+tg2*.9-(.045+.11*r4)*step(.72,r2)+(b.r-.5)*.05);
      C=mix(C,sm*vec3(.86,.80,.72)*(.7+.6*b.g),pcp);
      normal=normalize(normal+vec3(b.r-.5,(a.r-.5)*.6,b.g-.5)*pcp*1.1);
      // lumut dan gulma kecil di kaki
      float gm=smoothstep(.66,.84,a.r*.55+b.r*.30+.25*step(.78,r2))*tg*smoothstep(.085,.0,h+(b.g-.5)*.05);
      C=mix(C,mix(vec3(.050,.066,.022),vec3(.10,.095,.045),b.r),gm*.8);
      C*=.86+.28*r2;
    }
#endif
    K=mix(K,.96,max(pc,dt*.5));`,
  // granit dan beton cor tanpa tekstur sendiri: butiran dan noda dari foto
  cor: `
#ifdef GRANIT
#define KOTOR .20
#else
#define KOTOR 1.
#endif
#ifdef HP
#define KN 0.
#else
#define KN kn
#endif
    vec3 n=normalize(vNn);
    vec2 pf=abs(n.y)>.7?vNw.xz:vec2(abs(n.x)>abs(n.z)?vNw.z:vNw.x,-vNw.y),q=pf/2.4,qx=dFdx(q),qy=dFdy(q),w=q*.21+.4;
    vec4 r=ft(12.,q,qx,qy),a=texture2D(tNy,vNw.xz/13.+vNw.y*.1);
    vec3 f=nb(ft(11.,q,qx,qy)),m=nb(ft(11.,w,qx*.21,qy*.21));
#ifndef HP
    // rangka cat dan lembar kaca kanopi: licin, bukan beton
    float kn=step(15.8,vNw.x)*step(vNw.x,29.)*step(-71.,vNw.z)*step(vNw.z,-55.)*step(8.5,vNw.y)*step(vNw.y,9.75);
    f=mix(f,vec3(1.),kn*.93);
    r.xy=mix(r.xy,vec2(.5),kn);
    r.w=mix(r.w,.5,kn);
    a=mix(a,vec4(.5),kn*.8);
#endif
    C*=mix(vec3(1.),f*mix(1.,m.g,.6*(1.-KN)),.75*KOTOR)*(1.-.10*KOTOR+.20*KOTOR*a.r);
    C=mix(C,C*vec3(.74,.70,.62),smoothstep(.55,.9,a.r*.6+a.g*.4)*.5*KOTOR);
    normal=miring(normal,-vViewPosition,pf,lrF(r)*1.4);
    K=clamp(K*.4+r.b*.55,0.,1.);
#if defined(USE_MAP)&&defined(GRANIT)&&!defined(HP)&&!defined(GF_HEMAT)
    {
      vec2 z=vMapUv*2.,i=floor(z),g=abs(fract(z)-.5);
      float u=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),v=fract(u*57.31),w=fract(u*193.7),px=length(fwidth(pf))/.6;
      vec4 c=texture2D(tNy,pf/3.1+u);
      // tiap pelat batu beda bongkah
      C*=.95+.08*u;
      C=mix(C,C*mix(vec3(1.05,1.,.93),vec3(.96,1.,1.03),v),.35);
      C=mix(C,vec3(.150,.130,.100),smoothstep(.62,.88,c.r*.7+c.g*.3)*.12);
      C*=1.-.20*smoothstep(.40,.5,max(g.x,g.y))*c.r;
      C=mix(C,vec3(.12,.105,.085),smoothstep(.485-px*.6,.497,max(g.x,g.y))*(.25+.6*c.b)*min(1.,.03/max(px,.001)));
      normal=normalize(normal+vec3(v-.5,0.,w-.5)*.030);
      K+=(w-.5)*.16;
      {
        vec2 gx=dFdx(pf),gy=dFdy(pf);
        float pg=sqrt(abs(gx.x*gy.y-gx.y*gy.x))+1e-4;
        vec3 co=fk(${LT.cor},pf,gx,gy,2.6,1.3,pg),nd=nb(ft(${LT.nodabeton},pf/4.7+u*3.,gx/4.7,gy/4.7));
        C*=mix(1.,rdL(co),.10)*mix(1.,rdL(nd),.14);
      }
    }
    // beberapa daun kering dan butir tanah
    if(n.y>.7){
      float px=length(fwidth(pf));
      vec2 g2=pf/.62,o2=floor(g2);
      float h1=fract(sin(dot(o2,vec2(41.3,17.9)))*43758.5),h2=fract(h1*91.7),h3=fract(h1*337.1);
      vec2 e2=(g2-o2-.5-(vec2(h2,h3)-.5)*.7)*.62;
      float an=h3*6.28;
      e2=mat2(cos(an),sin(an),-sin(an),cos(an))*e2;
      e2.y*=1.9;
      C=mix(C,vec3(.110,.070,.045),step(.80,h1)*.85*(1.-smoothstep(.014+.016*h2,.018+.018*h2+px*.6,length(e2)))*min(1.,
        .05/max(px,.01)));
    }
#endif
`,
  // rumput dan lahan jauh: ulangan tekstur dipecah
  lahan: `
#ifdef ATAPHIJAU
#define RMP .45
#else
#define RMP 1.
#endif
    vec4 a=texture2D(tNy,mat2(.77,-.64,.64,.77)*vNw.xz/67.),b=texture2D(tNy,vNw.xz/19.3+.4);
#ifdef ATAPHIJAU
    // rumput kering di atap: rata, belangnya halus
    a=mix(vec4(.5),a,.45);
    b=mix(vec4(.5),b,.15);
    C*=mix(1.,.52/max(nyL(texture2D(map,vMapUv).rgb),.08),.62);
    {
      float px=length(fwidth(vNw.xz)),h=texture2D(tNy,vNw.xz/1.7).r,h2=texture2D(tNy,vNw.zx/.61+.3).g;
      float h3=texture2D(tNy,mat2(.8,.6,-.6,.8)*vNw.xz/5.3).b;
      C*=1.+((h-.5)*.55+(h2-.5)*.50)*(1.-smoothstep(.20,.80,px))+(h3-.5)*.22;
      C=mix(C,vec3(.19,.185,.085),smoothstep(.55,.85,h3*.6+h*.4)*.30);
    }
#endif
    vec2 q=vNw.xz/2.5,qx=dFdx(q),qy=dFdy(q),w=q*mat2(.8,.6,-.6,.8)*.31;
    vec4 t=ft(7.,q,qx,qy);
    C*=mix(vec3(1.),nb(t)*mix(vec3(1.),nb(ft(7.,w,dFdx(w),dFdy(w))),.6*RMP),.85*RMP);
    vec4 c=texture2D(tNy,vNw.xz/6.7+.1);
    C*=(1.+(a.r-.5)*.36+(b.r-.5)*.34)*(
#ifdef ATAPHIJAU
    .95+.10*c.g
#else
    .72+.56*mix(c.r,c.g,.35)
#endif
    );
    C=mix(C,C*vec3(1.22,1.03,.74),smoothstep(.55,.9,a.r*.5+b.r*.5)*.45);
#if !defined(BERCAK)&&!defined(HP)
    {
      vec2 su=normalize(vec2(SURYAXZ)),p=vNw.xz;
      float px=length(fwidth(p)),h=texture2D(tNy,p/7.9).r,l=clamp((h-texture2D(tNy,(p+su*.3)/7.9).r)*3.4,-1.,1.),
        h2=texture2D(tNy,p.yx/2.3+.3).r,l2=clamp((h2-texture2D(tNy,(p.yx+su.yx*.1)/2.3+.3).r)*3.,-1.,1.);
      C*=1.+.05*l*RMP+(1.-smoothstep(.05,.3,px))*.22*l2*RMP;
      C=mix(C,vec3(.20,.150,.100)*(.7+.6*h2),smoothstep(.76,.90,1.-h)*.20*RMP);
    }
#endif
#ifdef BERCAK
    {
      vec2 p=vNw.xz,su=normalize(vec2(SURYAXZ));
      float px=length(fwidth(p)),al=texture2D(map,vMapUv).a,vg,sw=0.,n1=texture2D(tNy,mat2(.93,.37,-.37,.93)
        *p/168.+.23).r,hj=smoothstep(-.12,.16,(C.g-C.r)/max(C.g,.01));
#ifdef JAUH
      sw=1.-smoothstep(.54,.68,al);
      vg=(1.-sw)*(1.-smoothstep(.80,.90,al));
#else
      vg=smoothstep(.62,.80,al);
#endif
      float hij=smoothstep(.26,.82,hj*.32+n1*.42+a.r*.20+b.r*.12),gd=smoothstep(.70,.80,b.r*.46+c.r*.26+(1.-n1)*.28)
        *(1.-.5*hij);
      // jalan setapak terinjak: garis berkelok, terputus-putus
      float ks=dot(p,vec2(.031,.052))+1.5*sin(p.y*.029+.7)+1.1*sin(p.x*.037+p.y*.011+2.),fs=abs(fract(ks/3.1416)-.5)
        *3.1416,ds=fs/max(length(vec2(dFdx(ks),dFdy(ks)))/max(px,1e-4)*1.41,.02);
      float js=(1.-smoothstep(.28,.62+px*.6,ds+(c.r-.5)*.35))*smoothstep(.42,.55,a.r)*min(1.,.8/max(px,.01));
      float tb=max(gd,js*.85);
#if !defined(GF_HEMAT)&&!defined(JAUH)
      vec2 pX=dFdx(p),pY=dFdy(p);
      float pg=max(px*.35,sqrt(abs(pX.x*pY.y-pX.y*pY.x)));
      vec3 gP=petakRumput(p,pX,pY,pg);
      tb=sobek(tb,gP);
#endif
      vec3 muda=mix(vec3(.056,.087,.015),vec3(.106,.134,.022),b.r),kering=mix(vec3(.132,.109,.044),vec3(.205,.170,
        .078),c.r),tnh=mix(vec3(.175,.117,.073),vec3(.285,.200,.128),c.r),s=mix(kering,muda,hij);
      // kaki rumput menaungi tepi tanah terbuka
      s*=1.-.22*smoothstep(0.,.5,gd)*(1.-smoothstep(.5,1.,gd));
      s=mix(s,tnh,tb);
      // rumpun 3,6 m sampai 0,7 m: tinggi dari topeng, dibaca lagi ke arah matahari untuk sisi terang dan teduh pendek
      {
        mat2 m=mat2(.71,-.70,.70,.71);
        vec2 q=m*p/13.7,e=m*su/13.7;
        float h=texture2D(tNy,q).r,t=mix(.70,.50,hij)+.35*tb,w=.05+px*.10,k=smoothstep(t-w,t+w,h),
          l=clamp((h-texture2D(tNy,q+e*.38).r)*3.4,-1.,1.),z=smoothstep(t-w,t+w,texture2D(tNy,q+e*.85).r)*(1.-k),
          f=1.-smoothstep(.7,2.2,px);
        s*=1.-.36*z*f;
        s=mix(s,mix(mix(kering,vec3(.28,.235,.125),.4),muda*vec3(.74,.84,.68),smoothstep(.15,.5,hij))*(1.+.42*l*f),
          k*.80*mix(.55,1.,f));
      }
      {
        vec2 q=p/4.7+.37,e=su/4.7;
        float h=texture2D(tNy,q).r,t=mix(.66,.55,hij)+.3*tb,w=.06+px*.3,k=smoothstep(t-w,t+w,h),
          l=clamp((h-texture2D(tNy,q+e*.16).r)*3.,-1.,1.),f=1.-smoothstep(.18,.6,px);
        s*=1.+f*(k*(.10+.40*l)-.16*(1.-k));
        s=mix(s,s*vec3(.66,.82,.55),k*f*.35);
      }
      s*=mix(vec3(1.),nb(t),.8)*(.80+.40*c.g);
#if !defined(GF_HEMAT)&&!defined(JAUH)
      {
        vec3 vd=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
        rumputDekat(s,p,pX,pY,vd,pg,clamp(tb,0.,1.),gP);
      }
#endif
#if !defined(GF_HEMAT)&&!defined(JAUH)
      C=mix(C,s*clamp(nyL(C)/.13,.80,1.2),vg*.92);
#else
      C=mix(C,s*clamp(nyL(C)/.13,.72,1.25),vg*.74);
#endif
#ifdef JAUH
      // sawah: tiap petak umurnya sendiri. Lantai kampung (bukan jalan dan atap yang dilukis) gelap di sela rumah
      if(sw>.01){
        vec2 m=vec2(p.x*.996+p.y*.087,p.y*.996-p.x*.087),r=m/vec2(58.,44.),i=floor(r),g=abs(fract(r)-.5)*vec2(58.,44.);
        float u=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),v=fract(u*57.3),t=min(29.-g.x,22.-g.y);
        if(v>.45){
          t=min(t,14.5-abs(fract(m.x/29.)-.5)*29.);
          v=fract(v*7.7+floor(m.x/29.)*.37);
        }
        // pematang pucat, kakinya gelap
        vec3 w=mix(vec3(.030,.056,.012),vec3(.052,.078,.017),v);
        w=mix(w,vec3(.098,.110,.032),smoothstep(.70,.80,u));
        w=mix(w,vec3(.125,.096,.060),step(.97,u));
        w*=1.-.35*smoothstep(2.6,1.4,t);
        w=mix(w,mix(vec3(.075,.090,.028),vec3(.20,.165,.105),smoothstep(.45,.75,a.r*.6+n1*.4)),smoothstep(.75+px*.5,
          .35,t)*min(1.,1.1/max(px,.5)));
        C=mix(C,w*(.90+.22*b.r+.12*(c.r-.5)),sw*.92);
      }
      {
        float kp=smoothstep(.84,.90,al)*(1.-smoothstep(.94,.985,al));
        C=mix(C,mix(vec3(.060,.072,.028),vec3(.17,.135,.10),smoothstep(.45,.75,b.r*.5+c.r*.5)),kp*.8);
      }
#endif
    }
#endif
`,
};
