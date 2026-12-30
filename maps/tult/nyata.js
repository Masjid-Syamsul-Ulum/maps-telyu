// Lapisan ketidaksempurnaan untuk parkiran TULT: debu, noda, aus, garis air, lumut, daun kering.
// Dipasang di atas bahan yang sudah ada (onBeforeCompile berantai), dicari lewat nama mesh/bahan dan letak di dunia.
// Dua topeng kecil dan peta letak dihitung di sini; foto plester, seng, dan genteng datang dari bahan.js (susunan tekstur yang sama dengan tanah).
//   const N = nyata(T, {scene, root, hp});          // sesudah semua modul parkiran masuk ke root (root = grup yang digeser halaman)
// N.kuat(0..1) = kekuatan seluruh lapisan (0 = seperti semula).

import { GLSL } from './bahan.js';
import { SURYA } from './grafis/inti.js';
import { GLSL_RUMPUT, GLSL_FOTO } from './grafis/rumputdekat.js';
import { LT } from './bahan.js';
function rng(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- topeng ubin (dibuat sekali, dipakai bersama)
// R derau lembut (rata 0..1)   G butiran halus   B garis air tegak   A daun gugur (tiap helai satu nilai acak, 0 = kosong)
let TOPENG = null;
function topeng(T, hp, aniso) {
  if (TOPENG) return TOPENG;
  const N = hp ? 256 : 512,
    n2 = N * N,
    r = rng(41),
    H = x => x * x * (3 - 2 * x);
  const derau = (cx, cy, okt, sd, turun = 0.56) => {
    const o = new Float32Array(n2),
      q = rng(sd);
    let am = 1;
    for (let k = 0; k < okt; k++) {
      const a = cx << k,
        b = cy << k,
        g = new Float32Array(a * b).map(() => q()),
        X0 = new Int32Array(N),
        X1 = new Int32Array(N),
        SX = new Float32Array(N);
      for (let x = 0; x < N; x++) {
        const f = (x / N) * a;
        X0[x] = f | 0;
        X1[x] = (X0[x] + 1) % a;
        SX[x] = H(f - X0[x]);
      }
      for (let y = 0, i = 0; y < N; y++) {
        const f = (y / N) * b,
          y0 = f | 0,
          y1 = ((y0 + 1) % b) * a,
          sy = H(f - y0),
          ya = y0 * a;
        for (let x = 0; x < N; x++, i++) {
          const u = SX[x],
            A = g[ya + X0[x]],
            B = g[ya + X1[x]],
            C = g[y1 + X0[x]],
            D = g[y1 + X1[x]];
          o[i] += am * (A + (B - A) * u + (C + (D - C) * u - A - (B - A) * u) * sy);
        }
      }
      am *= turun;
    }
    return o;
  };
  const rata = o => {
    let a = 1e9,
      b = -1e9;
    for (const v of o) {
      if (v < a) a = v;
      if (v > b) b = v;
    }
    const K = 2048,
      h = new Float32Array(K + 1),
      k = (K - 1) / (b - a || 1);
    for (let i = 0; i < o.length; i++) h[(((o[i] - a) * k) | 0) + 1]++;
    for (let i = 1; i <= K; i++) h[i] += h[i - 1];
    for (let i = 0; i < o.length; i++) o[i] = h[(((o[i] - a) * k) | 0) + 1] / o.length;
    return o;
  };
  const R = rata(derau(4, 4, 5, 3)),
    G = derau(64, 64, 2, 9),
    G2 = new Float32Array(n2).map(() => r()),
    G3 = rata(G.map((v, i) => v * 0.55 + (G2[i] + G2[(i + 1) % n2] + G2[(i + N) % n2]) * 0.15));
  // garis air: banyak alur tegak dengan pangkal, panjang dan lebar acak
  const B = new Float32Array(n2),
    lw = N / 256;
  for (let k = 0; k < 330; k++) {
    const x0 = r() * N,
      y0 = r() * N,
      L = N * (0.1 + 0.55 * r() * r()),
      w = (0.7 + 2.6 * r() * r()) * lw,
      s = 0.35 + 0.65 * r(),
      g = (r() - 0.5) * 3 * lw;
    for (let t = 0; t < L; t++) {
      const e = Math.min(1, t / (L * 0.06)) * Math.pow(1 - t / L, 0.8) * s,
        cx = x0 + g * Math.sin((t / N) * 9 + k),
        y = ((((y0 - t) | 0) % N) + N) % N,
        a = Math.ceil(w * 2);
      for (let d = -a; d <= a; d++) {
        const X = (((Math.round(cx) + d) % N) + N) % N,
          j = Math.round(cx) + d - cx;
        B[y * N + X] += e * Math.exp((-j * j) / (w * w));
      }
    }
  }
  const BH = derau(48, 6, 3, 17);
  for (let i = 0; i < n2; i++) B[i] = B[i] * 0.8 + BH[i] * 0.55;
  rata(B);
  // daun gugur: helai lonjong bertumpuk, tiap helai satu nilai acak supaya kepadatannya bisa diatur di shader
  const A = new Float32Array(n2);
  for (let k = 0; k < 1150; k++) {
    const x0 = r() * N,
      y0 = r() * N,
      a = (3.2 + 3.4 * r()) * lw,
      b = a * (0.34 + 0.22 * r()),
      q = r() * 6.283,
      c = Math.cos(q),
      z = Math.sin(q),
      id = 0.12 + 0.88 * r(),
      bk = (r() - 0.5) * 0.5,
      e = Math.ceil(a);
    for (let dy = -e; dy <= e; dy++)
      for (let dx = -e; dx <= e; dx++) {
        const u = (dx * c + dy * z) / a;
        if (u < -1 || u > 1) continue;
        const w = (-dx * z + dy * c) / b + bk * (1 - u * u),
          l = (1 - u * u) * (1 - 0.35 * u);
        if (Math.abs(w) < l) A[(((((y0 + dy) | 0) % N) + N) % N) * N + (((((x0 + dx) | 0) % N) + N) % N)] = id;
      }
  }
  const d = new Uint8Array(n2 * 4);
  for (let i = 0, p = 0; i < n2; i++, p += 4) {
    d[p] = R[i] * 255;
    d[p + 1] = G3[i] * 255;
    d[p + 2] = B[i] * 255;
    d[p + 3] = A[i] * 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = Math.min(aniso, hp ? 2 : 4);
  t.needsUpdate = true;
  return (TOPENG = t);
}

// ---------- rantai onBeforeCompile dan kunci program
// Kuncinya nomor isi shader sesudah semua sisipan dijalankan, jadi bahan yang shadernya sama persis berbagi satu
// program (dulu tiap bahan menyusun sendiri)
const ISIAN = new Map(),
  nomor = isi => {
    let n = ISIAN.get(isi);
    if (!n) ISIAN.set(isi, (n = ISIAN.size + 1));
    return n;
  };
function rantai(T, m, kunci, f) {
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
const sisip = (s, cari, ganti) => {
  if (!s.includes(cari)) console.warn('nyata: penanda shader hilang ' + cari);
  return s.replace(cari, () => ganti);
};
const akhir = (v, isi) => {
  const i = v.lastIndexOf('}');
  return v.slice(0, i) + isi + '\n}';
};
const VERT = `{vec4 q=vec4(transformed,1.);vec3 k=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;k=mat3(instanceMatrix)*k;
#endif
vNw=(modelMatrix*q).xyz+uAs;vNn=mat3(modelMatrix)*k;}`;
const FR = `varying vec3 vNw;varying vec3 vNn;uniform sampler2D tNy;uniform float uNy;
float nyL(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
// foto: p = letak di bidang (meter), kemiringan foto dipasang ke normal menurut turunan p di layar
const FOTO = `uniform highp sampler2DArray tS;${GLSL}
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

// ---------- isi per jenis: mengubah C (warna), K (kasar), L (logam); g_Kt = kotor untuk lapis bening
const ISI = {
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
    // genteng metal berpasir: baris mendatar 36 cm bertumpuk, rusuk tegak rapat 11 cm tanpa selang-seling, cokelat tua yang lapuk tidak merata (foto drone asrama)
    {
      float px=length(fwidth(pf)),gu=fract(vGd*57.31),lm=floor(pf.x/1.26+vGd*7.),h0=fract(sin(lm*17.3+vGd*61.)*4375.5),
        h1=fract(h0*57.31);
      // foto drone 23 Juli dan 17 Agustus: baris panel lurus tiap 41 cm dengan bibir gelap, panel 1,9 m yang warnanya beda sendiri-sendiri, dan gerombol panel berkarat bertepi tangga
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
const JENIS = nama =>
  /^(lahan|asphalt|road|herring|block|red|conc|walk|plaza|paint|yellow|green)$/.test(nama)
    ? 'tanah'
    : /^(soil|lawn)$/.test(nama)
      ? 'tanahlunak'
      : /^(kanstin|curb)$/.test(nama)
        ? 'kanstin'
        : /^(lampu|lamp|head)$/.test(nama)
          ? 'tiang'
          : /^(putih|gelang|polos|kisi|asrama|aneka)$/.test(nama)
            ? 'dinding'
            : /^(atapasrama|genteng|seng)$/.test(nama)
              ? 'atap'
              : /^(kaca|pita)$/.test(nama)
                ? 'kaca'
                : /^(lahandekat|lahanjauh|dataran|rumput|atapkebun)$/.test(nama)
                  ? 'lahan'
                  : /^(granit|hias)$/.test(nama)
                    ? 'cor'
                    : /^(kecildekat|keciljauh|skuter|halamanasrama)$/.test(nama)
                      ? 'kecil'
                      : null;

export function nyata(T, { scene, root, hp = false, aniso = 8, kuat = 1, daun = true, maks } = {}) {
  const waktu = {},
    tik = (n, f) => {
      const t = performance.now(),
        r = f();
      waktu[n] = Math.round(performance.now() - t);
      return r;
    };
  const M = {},
    semua = [];
  scene.updateMatrixWorld(true);
  if (!root)
    scene.traverse(m => {
      if (!root && m.isMesh && /^(kanstin|curb)$/.test(m.name)) root = m.parent.parent;
    });
  (root || scene).traverse(m => {
    if (m.isMesh && m.material && m.material.isMeshStandardMaterial) {
      semua.push(m);
      if (m.name && !M[m.name]) M[m.name] = m;
    }
  });
  // kerangka modul: halaman menggeser semuanya, jadi letak peta = letak dunia + asal
  const asal = new T.Vector3();
  if (root) asal.setFromMatrixPosition(root.matrixWorld).negate();
  const tN = tik('topeng', () => topeng(T, hp, aniso)),
    uni = { tNy: { value: tN }, uNy: { value: kuat }, uAs: { value: asal } };
  (root || scene).traverse(o => {
    if (o.userData.bahan) uni.tS = o.userData.bahan.tS;
  });
  const lokal = (m, v) => v.applyMatrix4(m.matrixWorld).add(asal),
    v = new T.Vector3(),
    vb = new T.Vector3(),
    vc = new T.Vector3();

  // ---------- peta letak 64 x 124 m: R tajuk pohon  G kaki kanstin  B pangkal batang dan tiang  A derau lebar tanpa
  // ulangan; tinggi permukaan untuk menaruh daun
  const X0 = -24,
    Z0 = -82,
    SX = 64,
    SZ = 124,
    PW = 256,
    PH = 496,
    pohon = [],
    ruas = [];
  const peta = tik('peta', () => {
    const R = rng(77),
      F = () => new Float32Array(PW * PH),
      taj = F(),
      kan = F(),
      pgk = F(),
      sx = PW / SX,
      sz = PH / SZ,
      mx = new T.Matrix4();
    for (const m of semua)
      if (m.isInstancedMesh && /^(ketapang|menjari|pohon|peneduh$|jarang)/.test(m.name) && !/jauh/.test(m.name)) {
        m.geometry.computeBoundingBox();
        const b = m.geometry.boundingBox,
          r = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 0.92;
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, mx);
          lokal(m, v.setFromMatrixPosition(mx));
          pohon.push({ x: v.x, z: v.z, y: v.y, r: r * Math.hypot(mx.elements[0], mx.elements[2]) });
        }
      }
    const cap = (o, x, z, r, f) => {
      const a = Math.max(0, Math.floor((x - r - X0) * sx)),
        b = Math.min(PW - 1, Math.ceil((x + r - X0) * sx)),
        c = Math.max(0, Math.floor((z - r - Z0) * sz)),
        d = Math.min(PH - 1, Math.ceil((z + r - Z0) * sz));
      for (let j = c; j <= d; j++)
        for (let i = a; i <= b; i++) {
          const q = Math.hypot(X0 + (i + 0.5) / sx - x, Z0 + (j + 0.5) / sz - z) / r;
          if (q < 1) {
            const w = f(q),
              k = j * PW + i;
            if (w > o[k]) o[k] = w;
          }
        }
    };
    for (const p of pohon) {
      if (p.r > 1.2)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4 + R(),
            d = p.r * (0.28 + 0.5 * R()) * (i ? 1 : 0);
          cap(taj, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, p.r * (0.5 + 0.3 * R()), q => (1 - q * q) * 0.95);
        }
      cap(pgk, p.x, p.z, 0.9, q => 1 - q);
    }
    // tepi bawah kanstin (sisi mana saja yang menyentuh lantai): bahan untuk pasir dan daun
    for (const m of semua)
      if (/^(kanstin|curb)$/.test(m.name)) {
        const P = m.geometry.attributes.position,
          I = m.geometry.index;
        for (let i = 0; i < I.count; i += 3) {
          const t = [v, vb, vc];
          t.forEach((q, k) => lokal(m, q.fromBufferAttribute(P, I.getX(i + k))));
          const lo = t.filter(q => q.y < 0.03);
          if (lo.length !== 2) continue;
          const [A, B] = lo,
            C = t.find(q => q.y >= 0.03),
            l = Math.hypot(B.x - A.x, B.z - A.z);
          if (l < 0.01 || A.x < X0 || A.x > X0 + SX || A.z < Z0 || A.z > Z0 + SZ) continue;
          const e1x = B.x - A.x,
            e1z = B.z - A.z,
            e2x = C.x - A.x,
            e2y = C.y - A.y,
            e2z = C.z - A.z; // tegak lurus mendatar, arah keluar = muka depan segitiga
          const ab = t.indexOf(B) === (t.indexOf(A) + 1) % 3 ? 1 : -1;
          let nx = -e1z * e2y * ab,
            nz = e1x * e2y * ab;
          const nl = Math.hypot(nx, nz) || 1;
          ruas.push([A.x, A.z, B.x, B.z, nx / nl, nz / nl, l, C.y]);
        }
      }
    for (const [ax, az, bx, bz, , , l] of ruas) {
      const n = Math.max(1, Math.ceil(l / 0.35));
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) / n;
        cap(kan, ax + (bx - ax) * f, az + (bz - az) * f, 1.0, q => (1 - q) * (1 - q));
      }
    }
    const nW = 9,
      nH = 17,
      g = new Float32Array(nW * nH).map(() => R()),
      g2 = new Float32Array(33 * 65).map(() => R()),
      amb = (G, w, h, x, y) => {
        const a = x * (w - 1),
          b = y * (h - 1),
          i = Math.min(w - 2, a | 0),
          j = Math.min(h - 2, b | 0),
          s = a - i,
          t = b - j,
          u = s * s * (3 - 2 * s),
          q = t * t * (3 - 2 * t),
          A = G[j * w + i],
          B = G[j * w + i + 1],
          C = G[(j + 1) * w + i],
          D = G[(j + 1) * w + i + 1];
        return A + (B - A) * u + (C + (D - C) * u - A - (B - A) * u) * q;
      };
    const d = new Uint8Array(PW * PH * 4);
    for (let j = 0, k = 0; j < PH; j++)
      for (let i = 0; i < PW; i++, k++) {
        d[k * 4] = taj[k] * 255;
        d[k * 4 + 1] = kan[k] * 255;
        d[k * 4 + 2] = pgk[k] * 255;
        d[k * 4 + 3] = (amb(g, nW, nH, i / PW, j / PH) * 0.6 + amb(g2, 33, 65, i / PW, j / PH) * 0.4) * 255;
      }
    const t = new T.DataTexture(d, PW, PH, T.RGBAFormat, T.UnsignedByteType);
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    const di = (o, x, z) => {
      const i = ((x - X0) * sx) | 0,
        j = ((z - Z0) * sz) | 0;
      return i < 0 || j < 0 || i >= PW || j >= PH ? 0 : o[j * PW + i];
    };
    return { t, taj: (x, z) => di(taj, x, z), kan: (x, z) => di(kan, x, z) };
  });
  Object.assign(uni, { tPt: { value: peta.t }, uPt: { value: new T.Vector4(X0, Z0, SX, SZ) } });

  // ---------- peta tetes: di mana air menetes di bawah ambang, topi tembok dan rangka jendela (dibaca dari bidang datar gedung)
  const tetes = (W, H, tinggi, pilih, meluruh) => {
    const o = new Float32Array(W * H * 4);
    pilih((k, u0, u1, y, w) => {
      const j = Math.min(H - 1, Math.floor((y / tinggi) * H));
      if (j < 1) return;
      for (let i = Math.max(0, Math.floor(u0 * W)); i <= Math.min(W - 1, Math.floor(u1 * W)); i++) {
        const p = (j * W + i) * 4 + k;
        if (w > o[p]) o[p] = w;
      }
    });
    for (let j = H - 2; j >= 0; j--)
      for (let i = 0; i < W * 4; i++) {
        const p = j * W * 4 + i,
          q = o[p + W * 4] * meluruh;
        if (q > o[p]) o[p] = q;
      }
    const d = new Uint8Array(W * H * 4).map((_, i) => Math.min(255, o[i] * 255)),
      t = new T.DataTexture(d, W, H, T.RGBAFormat, T.UnsignedByteType);
    t.wrapS = T.ClampToEdgeWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };
  const datarAtas = (m, f) => {
    const g = m.geometry,
      P = g.attributes.position,
      I = g.index,
      n = I ? I.count : P.count;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => (I ? I.getX(i + k) : i + k)),
        ay = P.getY(a),
        by = P.getY(b),
        cy = P.getY(c);
      if (Math.abs(ay - by) > 0.02 || Math.abs(ay - cy) > 0.02 || ay < 0.4) continue;
      f([P.getX(a), P.getX(b), P.getX(c)], ay, [P.getZ(a), P.getZ(b), P.getZ(c)]);
    }
  };
  let mn = null;
  {
    let g = M.gelang || M.putih || M.kaca;
    while (g && !mn) {
      mn = g.userData && g.userData.menara;
      g = g.parent;
    }
  }
  const pusat = (mn && mn.pusat) || [53.9, -67.4],
    Mn = { value: new T.Vector2(pusat[0], pusat[1]) };
  const tTm =
    (M.gelang || M.putih) &&
    tik('tetes menara', () =>
      tetes(
        512,
        256,
        92,
        taruh => {
          for (const n of ['gelang', 'polos', 'putih', 'aneka'])
            if (M[n])
              datarAtas(M[n], (x, y, z) => {
                const th = [];
                for (let i = 0; i < 3; i++) {
                  const a = x[i] - pusat[0],
                    b = z[i] - pusat[1],
                    r = Math.hypot(a, b);
                  if (r < 26 || r > 41) return;
                  th.push(Math.atan2(b, a) / (2 * Math.PI) + 0.5);
                }
                const a = Math.min(...th),
                  b = Math.max(...th);
                if (b - a > 0.04) return;
                taruh(0, a, b, y, 1);
              });
        },
        0.8,
      ),
    );
  const tTa =
    M.asrama &&
    tik('tetes asrama', () =>
      tetes(
        270,
        128,
        17.5,
        taruh =>
          [M.asrama, ...semua.filter(m => m.material.userData.muka)].forEach(q =>
            datarAtas(q, (x, y, z) => {
              const x0 = Math.min(...x),
                x1 = Math.max(...x),
                z0 = Math.min(...z),
                z1 = Math.max(...z);
              if (z1 - z0 < 9) {
                if (x1 > 6.8) taruh(0, z0 / 54 + 0.5, z1 / 54 + 0.5, y, 0.9);
                if (x0 < -6.8) taruh(1, z0 / 54 + 0.5, z1 / 54 + 0.5, y, 0.9);
              }
              if (x1 - x0 < 9) {
                if (z1 > 23.6) taruh(2, x0 / 54 + 0.5, x1 / 54 + 0.5, y, 0.9);
                if (z0 < -23.6) taruh(3, x0 / 54 + 0.5, x1 / 54 + 0.5, y, 0.9);
              }
            }),
          ),
        0.84,
      ),
    );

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
        bl = !hp && jn === 'kanstin';
      rantai(T, b, kunci, s => {
        let def = def0;
        Object.assign(s.uniforms, uni, extra);
        if (jn === 'tanah' && /flat varying vec2 vK;/.test(s.fragmentShader)) def += '\n#define LAHAN';
        if (jn === 'kanstin' && /varying vec4 vP;/.test(s.fragmentShader)) def += '\n#define BALOK';
        s.vertexShader =
          `varying vec3 vNw;varying vec3 vNn;uniform vec3 uAs;${gd}${lok ? 'varying vec3 vNl;varying vec3 vNm;' : ''}${jn === 'motor' ? 'flat varying vec2 vKm;' : ''}\n` +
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
                transformed.y*=1.+.085*sin(q*.83+aK.w*11.)+.055*sin(q*2.3+aK.w*5.);
                vec2 a=vec2(sin(q*.61+aK.w*7.)+.6*sin(q*1.7),cos(q*.53+aK.w*3.)+.6*sin(q*2.1+1.));
                transformed.xz+=a*.011;
              }`,
          ); // balok tidak pernah persis segaris
        s.fragmentShader =
          `${def}\n${hp ? '#define HP\n' : ''}${gd}${FR}${/ft\(/.test(isi) ? FOTO : ''}${lok ? 'varying vec3 vNl;varying vec3 vNm;' : ''}${jn === 'motor' ? 'flat varying vec2 vKm;' : ''}uniform sampler2D tPt;uniform vec4 uPt;uniform vec2 uMn;uniform sampler2D tTt;uniform float uTy;\n` +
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
  const eMn = { uMn: Mn, tTt: { value: tTm || null }, uTy: { value: 92 } };
  const kotori = m => {
    m.userData.sesudahPanggang?.();
    /* muka asrama yang lama dipotong di sini, buildings.js */ const bn = m.material.name;
    if (bn === 'daun') {
      if (m.geometry.attributes.aux) pasang(m, 'daun', '');
      return;
    }
    if (bn === 'mobil_bodi') {
      pasang(m, 'mobil', '#define MOBIL');
      return;
    }
    if (bn === 'mobil_kaca') {
      pasang(m, 'mobilkaca', '#define MOBIL');
      return;
    }
    if (!hp && m.name === 'skuter' && String(m.material.customProgramCacheKey()).startsWith('motor')) {
      pasang(m, 'motor', '#define MOTOR');
      return;
    }
    const j = JENIS(m.name);
    if (!j || (hp && m.name === 'lahanjauh')) return;
    if (j === 'tanah' || j === 'tanahlunak') pasang(m, 'tanah', '#define TANAHNYA ' + (j === 'tanah' ? 0 : 1));
    else if (j === 'dinding') {
      if (m.name === 'asrama' && m.material !== (M.polos && M.polos.material))
        pasang(
          m,
          j,
          '#define ASRAMA' +
            (m.material.userData.muka
              ? '\n#define MUKA'
              : semua.some(q => q.material.userData.muka)
                ? '\n#define UJUNG'
                : ''),
          { tTt: { value: tTa }, uTy: { value: 17.5 }, uMn: Mn },
        );
      else
        pasang(
          m,
          j,
          '#define MENARA' +
            (m.name === 'aneka'
              ? '\n#define ANEKA'
              : /^(kisi|gelang|putih)$/.test(m.name)
                ? '\n#define MUKAMENARA' /* dinding menara menembus kanopi: jangan ikut diputihkan */
                : ''),
          eMn,
        );
    } else
      pasang(
        m,
        j,
        m.name === 'granit'
          ? '#define GRANIT'
          : m.name === 'atapkebun' && !hp
            ? '#define ATAPHIJAU'
            : j === 'atap'
              ? '#define LAPIS ' +
                (m.name === 'seng' ? '17.' : '19.') +
                (m.name === 'atapasrama' && !hp ? '\n#define ASBES' : '')
              : !hp && /^lahan(dekat|jauh)$/.test(m.name)
                ? '#define BERCAK' + (m.name === 'lahanjauh' ? '\n#define JAUH' : '')
                : '',
        { uMn: Mn },
      );
  };
  for (const m of semua) kotori(m);

  // ---------- daun kering, ranting dan kerikil: satu InstancedMesh, menipis menurut jarak
  let serak = null;
  if (daun && ruas.length)
    tik('daun', () => {
      // tinggi permukaan dari segitiga lantai
      const HG = 0.2,
        hw = Math.ceil(SX / HG),
        hh = Math.ceil(SZ / HG),
        tg = new Float32Array(hw * hh);
      for (const m of semua)
        if (/^(lahan|soil|walk|conc|plaza|lawn)$/.test(m.name)) {
          const P = m.geometry.attributes.position,
            I = m.geometry.index;
          for (let i = 0; i < I.count; i += 3) {
            const t = [v, vb, vc];
            t.forEach((q, k) => lokal(m, q.fromBufferAttribute(P, I.getX(i + k))));
            const y = Math.max(v.y, vb.y, vc.y);
            if (y < 0.02 || y > 0.3) continue;
            const x0 = Math.max(0, Math.floor((Math.min(v.x, vb.x, vc.x) - X0) / HG)),
              x1 = Math.min(hw - 1, Math.floor((Math.max(v.x, vb.x, vc.x) - X0) / HG)),
              z0 = Math.max(0, Math.floor((Math.min(v.z, vb.z, vc.z) - Z0) / HG)),
              z1 = Math.min(hh - 1, Math.floor((Math.max(v.z, vb.z, vc.z) - Z0) / HG)),
              S = (ax, az, bx, bz, x, z) => (bx - ax) * (z - az) - (bz - az) * (x - ax),
              ar = S(v.x, v.z, vb.x, vb.z, vc.x, vc.z);
            if (Math.abs(ar) < 1e-6) continue;
            for (let j = z0; j <= z1; j++)
              for (let k = x0; k <= x1; k++) {
                const x = X0 + (k + 0.5) * HG,
                  z = Z0 + (j + 0.5) * HG,
                  a = S(v.x, v.z, vb.x, vb.z, x, z) / ar,
                  b = S(vb.x, vb.z, vc.x, vc.z, x, z) / ar,
                  c = 1 - a - b;
                if (a > -0.01 && b > -0.01 && c > -0.01 && y > tg[j * hw + k]) tg[j * hw + k] = y;
              }
          }
        }
      const ting = (x, z) => {
        const i = ((x - X0) / HG) | 0,
          j = ((z - Z0) / HG) | 0;
        return i < 0 || j < 0 || i >= hw || j >= hh ? 0 : tg[j * hw + i];
      };
      const R = rng(2024),
        L = [],
        N = maks || (hp ? 4500 : 12000),
        lap = (x, z) => x > -19.4 && x < 24.5 && z < 22.6 && z > -54;
      const tabur = (x, z, y, rapat) => L.push([x, y, z, rapat]);
      // di kaki kanstin: lebih banyak dekat pohon dan di sudut dalam; bergerombol
      const gumpal = (x, z) =>
        0.35 + 1.3 * Math.pow(0.5 + 0.5 * Math.sin(x * 1.9 + 2.1 * Math.sin(z * 1.3)) * Math.sin(z * 2.3 + x * 0.7), 2);
      for (const [ax, az, bx, bz, nx, nz, l, ct] of ruas) {
        const mx = (ax + bx) / 2,
          mz = (az + bz) / 2;
        if (!lap(mx, mz) || ct > 0.5) continue;
        const luar = ting(mx + nx * 0.32, mz + nz * 0.32),
          sud = Math.max(0, peta.kan(mx + nx * 0.45, mz + nz * 0.45) - 0.3) * 3.2,
          tj = Math.max(peta.taj(mx + nx * 0.4, mz + nz * 0.4), peta.taj(mx - nx * 0.8, mz - nz * 0.8));
        if (luar > ct - 0.02) continue;
        const k = l * (5 + 46 * tj + 16 * sud) * gumpal(mx, mz) * (luar > 0.05 ? 0.55 : 1),
          n = Math.floor(k) + (R() < k % 1 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const f = R(),
            d = 0.012 + Math.min(0.55, -Math.log(1 - R() * 0.985) * (luar > 0.05 ? 0.13 : 0.075));
          tabur(ax + (bx - ax) * f + nx * d, az + (bz - az) * f + nz * d, luar + (luar > 0.05 ? 0.022 : 0.006), 1);
        }
      }
      // di bawah pohon: tanah pulau dan petak di dalam tajuk
      for (const p of pohon) {
        if (!lap(p.x, p.z)) continue;
        const n = Math.round(26 * p.r);
        for (let i = 0; i < n; i++) {
          const a = R() * 6.283,
            d = p.r * Math.pow(R(), 0.8) * 1.05,
            x = p.x + Math.cos(a) * d,
            z = p.z + Math.sin(a) * d;
          if (d < 0.12) continue;
          const y = ting(x, z);
          tabur(x, z, y + (y > 0.05 ? 0.024 : 0.008), 0.8);
        }
      }
      for (let i = L.length - 1; i > 0; i--) {
        const j = (R() * (i + 1)) | 0;
        [L[i], L[j]] = [L[j], L[i]];
      }
      const n = Math.min(N, L.length);
      // helai: lima titik, tulang tengah turun, tepi dan ujung melenting
      const g = new T.BufferGeometry(),
        P = [
          [-0.5, 0.1, 0.02],
          [-0.04, 0.085, 0.2],
          [0.02, 0.085, -0.19],
          [0.0, 0.0, 0],
          [0.52, 0.17, -0.02],
        ],
        F = [
          [0, 1, 3],
          [0, 3, 2],
          [1, 4, 3],
          [3, 4, 2],
        ];
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          F.flat().flatMap(i => P[i]),
          3,
        ),
      );
      g.computeVertexNormals();
      {
        const A = g.attributes.position,
          c = [];
        for (let i = 0; i < A.count; i++) {
          const k = 0.62 + Math.min(1, A.getY(i) / 0.085) * 0.45;
          c.push(k, k, k * 0.97);
        }
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      }
      const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: T.DoubleSide }),
        j0 = hp ? 7 : 11,
        j1 = hp ? 17 : 34;
      m.name = 'serasah';
      m.onBeforeCompile = s => {
        s.uniforms.uNy = uni.uNy;
        s.vertexShader =
          'uniform float uNy;\n' +
          sisip(
            s.vertexShader,
            '#include <begin_vertex>',
            `#include <begin_vertex>
              {
                vec3 o=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
                float a=fract(sin(dot(o.xz,vec2(41.3,289.1)))*7531.7),j=distance(cameraPosition,o);
                transformed*=step(.02,uNy)*smoothstep(1.,.86,j/mix(${j0.toFixed(1)},${j1.toFixed(1)},a*a));
              }`,
          );
      };
      m.customProgramCacheKey = () => 'nyserasah' + (hp ? 1 : 0);
      const I = new T.InstancedMesh(g, m, n),
        mx = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        sk = new T.Vector3(),
        po = new T.Vector3(),
        c = new T.Color();
      // coklat pucat, kuning, coklat muda, coklat tua, kemerahan
      const W = [
          [0.44, 0.3, 0.145],
          [0.5, 0.335, 0.085],
          [0.35, 0.21, 0.095],
          [0.175, 0.1, 0.048],
          [0.31, 0.15, 0.062],
          [0.46, 0.36, 0.22],
        ],
        B = [0.32, 0.4, 0.7, 0.84, 0.92, 1];
      for (let i = 0; i < n; i++) {
        const [x, y, z, dekat] = L[i],
          u = R(),
          kl = u < 0.76 ? 0 : u < 0.83 ? 1 : 2;
        let a = R(),
          k = B.findIndex(b => a < b),
          w = 0.7 + 0.55 * R(),
          s = kl === 0 ? 0.026 + 0.034 * R() * R() + 0.01 * R() : kl === 1 ? 0.05 + 0.08 * R() : 0.009 + 0.012 * R();
        sk.set(
          s,
          kl === 2 ? s * 2.4 : s * (0.5 + 1.5 * R()),
          kl === 1 ? s * 0.1 : kl === 2 ? s * 1.6 : s * (0.75 + 0.75 * R()),
        );
        if (kl === 2) c.setRGB(...(R() < 0.5 ? [0.2, 0.175, 0.14] : [0.13, 0.095, 0.065]));
        else if (kl === 1) c.setRGB(0.15 * w, 0.098 * w, 0.058 * w);
        else c.setRGB(...W[k].map(v => v * w));
        e.set((R() - 0.5) * 0.7, R() * 6.283, (R() - 0.5) * 0.6 + (R() < 0.07 ? 3.1 : 0), 'YXZ');
        q.setFromEuler(e);
        po.set(x, y + (e.z > 1 ? s * 0.2 : 0), z);
        I.setMatrixAt(i, mx.compose(po, q, sk));
        I.setColorAt(i, c);
      }
      I.name = 'serasah';
      I.receiveShadow = true;
      I.castShadow = false;
      I.computeBoundingSphere();
      (root || scene).add(I);
      if (!root) I.position.copy(asal).negate();
      serak = I;
      I.userData.total = L.length;
    });

  return {
    tambah: g =>
      g.traverse(m => {
        if (m.isMesh && m.material.isMeshStandardMaterial) kotori(m);
      }),
    kuat: k => {
      uni.uNy.value = k;
    },
    uniform: uni,
    serak,
    waktu,
    info: {
      waktu,
      bahan: macam.join(' '),
      pohon: pohon.length,
      ruas: ruas.length,
      daun: serak ? serak.count + '/' + serak.userData.total : 0,
    },
  };
}
