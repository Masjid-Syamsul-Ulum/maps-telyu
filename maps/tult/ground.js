// Lahan parkir TULT: titik-titiknya dijiplak dari rekaman drone (meter; x kanan, z ke bawah peta, y atas)
const a=(...p)=>pair(p,(x,y)=>[x/32-22,y/32-24]),b=(...p)=>pair(p,(x,y)=>[x/28-22,y/28-75]);
function pair(p,f){const o=[];for(let i=0;i<p.length;i+=2)o.push(f(p[i],p[i+1]));return o}
import{SURYA}from'./cahaya.js';import{tanahAsrama}from'./asrama.js';
import{tanahLingkar}from'./lingkar.js';
export const ROWS={
A:[...b(285,1322,255,1335,238,1360,228,1400,226,1470),...a(258,100,262,160,280,190,338,208,330,130,323,62,530,42,700,27),...b(725,1440,900,1418,1095,1397,1105,1470),...a(1270,110,1300,92,1325,60,1338,20),...b(1172,1380,1165,1310,1158,1260,1145,1240,1120,1232,1085,1230,1095,1290,1105,1355,900,1385,760,1395,600,1415,300,1447,290,1380)],
B:a(315,375,280,385,262,410,252,440,248,480,250,600,255,670,270,700,300,722,330,738,318,650,314,573,545,548,688,535,850,517,1183,482,1195,560,1206,635,1240,630,1270,612,1290,585,1302,520,1322,400,1328,350,1320,310,1300,288,1265,282,1180,288,1192,370,1203,436,1050,455,960,463,775,483,545,505,322,528,319,450),
C:a(305,915,275,920,255,940,245,965,242,1010,244,1060,252,1110,270,1160,300,1210,340,1248,400,1270,440,1276,488,1272,481,1190,475,1103,640,1084,780,1067,1035,1038,1048,1120,1060,1200,1100,1192,1145,1170,1180,1135,1200,1090,1215,1000,1232,890,1235,870,1225,845,1195,822,1160,816,1108,818,1118,890,1130,985,1020,995,850,1017,640,1040,470,1060,318,1077,312,990),
D:b(345,885,310,905,280,930,255,960,238,1000,235,1060,235,1130,245,1160,270,1178,300,1183,338,1180,332,1110,330,1055,480,1040,620,1023,760,1005,920,990,990,982,998,1050,1003,1103,1030,1093,1048,1075,1057,1045,1055,1010,1040,965,1015,920,985,885,940,857,890,843,822,845,826,900,832,965,720,975,600,988,450,1003,372,1017,362,950)};
const MED=b(1020,420,1045,540,1080,680,1120,800,1170,920,1190,985,1215,1040,1250,1075,1290,1083,1330,1065,1355,1030,1355,1000,1330,940,1290,870,1230,790,1180,690,1130,580,1095,470);
const LEFT=[...b(135,0,118,640,100,1250,92,1540),...a(98,330,90,640,80,1240)];
const GATE=[[-78,16.95],...a(-620,1282,0,1268,68,1262),[-19.55,15.32],[-19.5,14.8]],GATE2=[[-78,23.4],...a(-620,1500,0,1492,840,1487,890,1500,915,1535,928,1590,945,1700,968,1856),[11,45],[15.5,75],[20,105]];
const RIGHT=[...b(1960,1500,1860,1460,1750,1395,1660,1345,1600,1335,1520,1345,1445,1372,1400,1420),...a(1590,0,1550,60,1520,200,1500,360,1465,560,1430,800,1390,1100,1350,1370,1325,1520,1300,1590,1240,1670,1190,1740,1178,1800,1176,1856),[18.4,45],[22.5,75],[27,105]];
const WALLR=[...a(1625,40,1600,130,1570,330,1530,650,1480,960,1440,1250,1400,1500,1365,1680,1335,1790),[21.4,45],[25.5,75],[30,105]];
// ukuran ulang sisi kanan, gerbang barat, dan jalan selatan dari dua pose kamera (dipakai hanya kalau selatan:true)
const UK={kiri:[...b(135,0,118,640,100,1250,92,1540),[-18.72,-13],[-18.83,-4.3],[-18.95,9.2],[-19.02,13.7]],gerbang:[[-78,14.6],[-41.4,14.76],[-33.6,14.93],[-27.2,14.9],[-21,14.6],[-19.25,14.55],[-19.07,14.4],[-19.02,13.75]],
 pos:[[-78,20.75],[-41.4,20.88],[-28.4,21],[-19,20.77],[-10,20.85],[3.5,20.88],[5,21.3],[5.75,22.3],[6.08,23.9],[6.28,26.2],[6.5,28.6],[6.75,30.4],[6.9,32],[7.05,38.86]],
 kanan:[...RIGHT.filter(p=>p[1]<-10&&p[0]<60),[23.72,-6.5],[23.15,-4.3],[21.95,1.1],[20.7,7],[20.05,10.2],[19.5,12.6],[18.95,15.3],[18.4,18.2],[17.75,21.6],[17.2,23.2],[16.65,24.1],[15.8,25.1],[14.2,26.9],[13.05,28.8],[12.7,30.6],[12.55,32.6],[12.2,35.84],[12.05,39.1],[11.72,44.28],[10.89,50.44],[9.29,56.81],[6.52,70.5],[3.75,85.72],[.41,102.37]],
 tepi:[[18.95,22],[18.5,24.1],[17.75,26.45],[17.15,28.7],[16.7,30.1],[15.75,31.7],[14.99,35.85],[14.24,41.22],[13.48,46.37],[12.3,52],[11.27,56.13],[9.3,66],[7.6,75.07],[5.7,88.03],[2.7,102.4]],talang:[[19.1,24.1],[18.6,26.4],[18.04,28.8],[17.72,30.3]],
 pagar:[...WALLR.filter(p=>p[1]<-3),[24.45,3.2],[23.35,8.6],[22.7,12.1],[21.9,15.2],[21.35,17.8],[20.65,20.4],[19.9,24],[19.3,26.8],[18.62,30.4],[17.9,32.2],[16.7,32.4],[16.16,36.2],[15.59,39.15],[15,42.9],[14.5,45.7],[13.4,48.2],[12.9,50.4],[12.55,55],[12.4,61.1],[11.28,65.9],[10.26,69.1],[8.92,74.2],[7.7,79.5],[6.11,86.3],[3.4,102.4]]};
const TOWERK=b(1255,590,1300,690,1375,800,1440,900,1475,1000,1500,1080,1560,1130,1640,1185,1730,1235,1830,1280,1960,1325);
// deret petak: [ujung kiri di kanstin, ujung kanan, arah (1 = turun, -1 = naik)]
export const BAYS=[
 [a(314,573)[0],a(1183,482)[0],1],[a(322,528)[0],a(1192,437)[0],-1],
 [a(475,1103)[0],a(1035,1038)[0],1],[a(318,1077)[0],a(1130,985)[0],-1],
 [a(323,62)[0],b(1095,1397)[0],1],[b(300,1447)[0],b(1105,1355)[0],-1],
 [b(330,1055)[0],b(990,982)[0],1],[b(372,1017)[0],b(832,965)[0],-1]];
const PITCH=2.48,DEPTH=4.95;
function rng(s){return()=>(s=Math.imul(s^s>>>15,1|s),s^=s+Math.imul(s^s>>>7,61|s),((s^s>>>14)>>>0)/4294967296)}
function smooth(p,closed,step=.65){ // Catmull-Rom di lengkungan, sudut tajam dibiarkan tajam
 const n=p.length,out=[],sharp=i=>{if(!closed&&(i===0||i===n-1))return true;const A=p[(i-1+n)%n],B=p[i],C=p[(i+1)%n],u=[B[0]-A[0],B[1]-A[1]],v=[C[0]-B[0],C[1]-B[1]];return Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))>.85};
 for(let i=0;i<(closed?n:n-1);i++){const P=p[i],Q=p[(i+1)%n],L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),O=sharp(i)?P:p[(i-1+n)%n],R=sharp((i+1)%n)?Q:p[(i+2)%n],k=L>5?1:Math.max(1,Math.round(L/.22)),
  d1=Math.max(.01,Math.hypot(P[0]-O[0],P[1]-O[1])),d3=Math.max(.01,Math.hypot(R[0]-Q[0],R[1]-Q[1])),m1=[0,1].map(j=>O===P?Q[j]-P[j]:((P[j]-O[j])/d1+(Q[j]-P[j])/L)/2*L),m2=[0,1].map(j=>R===Q?Q[j]-P[j]:((Q[j]-P[j])/L+(R[j]-Q[j])/d3)/2*L);
  for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;out.push([0,1].map(c=>(2*t3-3*t2+1)*P[c]+(t3-2*t2+t)*m1[c]+(-2*t3+3*t2)*Q[c]+(t3-t2)*m2[c]))}}
 if(!closed)out.push(p[n-1]);return out}
// ---------- alat bikin tekstur (semua digambar sendiri di sini, tanpa berkas gambar)
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const acak=(n,s)=>{const r=rng(s),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=r();return o};
function kabur(s,w,h,r,wrap=true){ // rata-rata kotak; wrap = tepi tersambung
 r=Math.max(1,Math.round(r));const t=new Float32Array(w*h),o=new Float32Array(w*h),k=1/(2*r+1),X=x=>wrap?((x%w)+w)%w:x<0?0:x>=w?w-1:x,Y=y=>wrap?((y%h)+h)%h:y<0?0:y>=h?h-1:y;
 for(let y=0;y<h;y++){const b=y*w;let a=0;for(let x=-r;x<=r;x++)a+=s[b+X(x)];for(let x=0;x<w;x++){t[b+x]=a*k;a+=s[b+(x+r+1<w?x+r+1:X(x+r+1))]-s[b+(x-r>=0?x-r:X(x-r))]}}
 const ac=new Float32Array(w);for(let y=-r;y<=r;y++){const b=Y(y)*w;for(let x=0;x<w;x++)ac[x]+=t[b+x]}
 for(let y=0;y<h;y++){const b=y*w,p=Y(y+r+1)*w,q=Y(y-r)*w;for(let x=0;x<w;x++){o[b+x]=ac[x]*k;ac[x]+=t[p+x]-t[q+x]}}return o}
function baku(a){let m=0,v=0;const n=a.length;for(let i=0;i<n;i++)m+=a[i];m/=n;for(let i=0;i<n;i++)v+=(a[i]-m)*(a[i]-m);v=1/Math.sqrt(v/n||1);for(let i=0;i<n;i++)a[i]=(a[i]-m)*v;return a} // rata 0, simpangan 1
const SL=1.2; // kemiringan terbesar yang disimpan di tekstur
// Empat ubin dalam satu susunan tekstur. R,G = kemiringan permukaan, B = akar(terang/2), A = topeng (tanah di celah, jerami, bercak)
function ubin(T,N,aniso){
 const M=N*N,o=new Uint8Array(M*16),z=N/1024,w0=acak(M,3),n0=baku(Float32Array.from(w0)),n1=baku(kabur(w0,N,N,1)),lem=(s,r)=>baku(kabur(kabur(acak(M,s),N,N,r*z),N,N,r*z)),n2=lem(5,3),n3=lem(7,12),n4=lem(9,46);
 const tulis=(L,H,px,lum,msk)=>{let i=0;const b=L*M*4,k=127.5/SL/(2*px);for(let y=0;y<N;y++){const u=((y+N-1)%N)*N,d=((y+1)%N)*N,c=y*N;for(let x=0;x<N;x++,i++){const p=b+i*4;let sx=127.5+(H[c+(x+1)%N]-H[c+(x+N-1)%N])*k,sy=127.5+(H[d+x]-H[u+x])*k,l=lum[i];l=l<0?0:l>2?2:l;o[p]=sx<0?0:sx>255?255:sx;o[p+1]=sy<0?0:sy>255?255:sy;o[p+2]=Math.sqrt(l/2)*255;const a=msk[i];o[p+3]=a<0?0:a>1?255:a*255}}};
 const H=new Float32Array(M),L=new Float32Array(M),A=new Float32Array(M);
 // 0: grass-block 35 x 49,7 cm (3 x 2 buah): empat jalur segi delapan, lubang belah ketupat berselang-seling
 {const h=.0875,p=.1657,hr=acak(512,91),RT=[[0,0],[1,15],[0,0],[2,3],[0,0],[1,12]];let i=0;
  for(let y=0;y<N;y++){const d=(y+.5)/N*6*p,ub=d>3*p?1:0,du=Math.abs(d-Math.round(d/(3*p))*3*p),dl=d-ub*3*p;
   for(let x=0;x<N;x++,i++){const f=(x+.5)/N*12*h,j=Math.round(f/h),lf=Math.abs(f-j*h),od=j&1,k=od?Math.floor(d/p):Math.round(d/p),ld=d-(od?k+.5:k)*p,id=((j%12)*6+(k%6))*3+od,q=n2[i],
     eh=(lf+Math.abs(ld)-.0315-.003*(hr[id]-.5))*.7071+q*.0006,eg=lf-(j&3?.0016:.0026)+q*.0005,ej=du-.0031+q*.0006;let e=eh<eg?eh:eg;if(ej<e)e=ej;
    const rt=RT[(Math.floor(f/(4*h))%3)*2+ub];if(rt[0]&&(rt[1]>>(Math.floor(f/h)&3)&1)){const ec=Math.abs(dl-rt[0]*p+n3[i]*.0035)-.0006;if(ec<e)e=ec}
    let hh,l,a;if(e>=0){const b=Math.min(1,e/.007),c=1-b;hh=-.0036*c*c+n1[i]*.00022+q*.0004;l=(1+.085*n0[i]+.10*n1[i]+.045*q+.045*n3[i]+.04*n4[i])*(1-.42*Math.exp(-e/.0035));if(n1[i]<-2.05)l*=.62;a=.42*Math.exp(-e/.0045)+(n3[i]>1.5?(n3[i]-1.5)*.35:0)}
    else if(eh<0&&eh<eg){const t=Math.min(1,-e/.009);hh=-.009+q*.0016+n1[i]*.0008;l=(.62+.20*n1[i]+.17*q)*(.42+.58*t);a=1;
      if(hr[id+1]>.70){const an=hr[id+2]*6.28,ca=Math.cos(an),sa=Math.sin(an),lx=(f-j*h)*ca+ld*sa+.012*(hr[id+3]-.5),ly=-(f-j*h)*sa+ld*ca+.016*(hr[id+4]-.5)+n3[i]*.0012,s=.010+.014*hr[id],tb=.05+.22*hr[id+5];if(lx*lx/(s*s)+ly*ly/(s*s*tb)<1+.35*q){l=1.15+.55*hr[id+6]+.20*n1[i]-Math.abs(ly)*26;a=.9;hh+=.004}}}
    else{hh=-.006+n1[i]*.0006;l=.20+.07*n1[i]+.05*n3[i];a=.95}
    H[i]=hh;L[i]=l;A[i]=a}}
  tulis(0,H,1.05/N,L,A)}
 // 1: batako 21 x 10,5 cm tulang ikan (12 x 12 sel)
 {const W=12,u=1.26/W;let i=0;for(let y=0;y<N;y++){const gy=(y+.5)/N*W,cy=gy|0,fy=gy-cy;for(let x=0;x<N;x++,i++){const gx=(x+.5)/N*W,cx=gx|0,fx=gx-cx,m=((cx-cy)%4+4)%4,hz=m<2,lx=m===1?fx+1:fx,ly=m===2?fy+1:fy,q=n2[i],ax=Math.min(lx,(hz?2:1)-lx)*u-.0019,ay=Math.min(ly,(hz?1:2)-ly)*u-.0019;let e=Math.min(ax,ay);if(ax<.006&&ay<.006)e=.006-Math.hypot(.006-ax,.006-ay);e+=q*.0007+n3[i]*.0004;
    if(e>=0){const c=1-Math.min(1,e/.006);H[i]=-.0030*c*c+n1[i]*.0002+q*.0004+n3[i]*.0004;L[i]=(1+.07*n0[i]+.09*n1[i]+.05*q+.05*n3[i]+.03*n4[i])*(1-.36*Math.exp(-e/.003));if(n1[i]<-2.1)L[i]*=.66;A[i]=.30*Math.exp(-e/.003)}
    else{H[i]=-.0052+n1[i]*.0007;L[i]=.30+.09*n1[i]+.05*n3[i];A[i]=1}}}
  tulis(1,H,1.26/N,L,A)}
 // 2: serasah jerami, 1,5 m
 {const[c,g]=cv(N,N),r=rng(43),tl=(f,x,y,l)=>{for(const ox of x<l?[0,N]:x>N-l?[0,-N]:[0])for(const oy of y<l?[0,N]:y>N-l?[0,-N]:[0])f(x+ox,y+oy)};g.lineCap='round';
  for(let i=0,n=8200;i<n;i++){const t=i/n,x=r()*N,y=r()*N,l=N*(.013+r()*r()*.036),q=r()*6.283,b=(r()-.5)*1.1,lu=(.50+.88*t*(.45+r()*.85)),ln=(1.5+r()*1.9+(r()<.05?1.8:0))*z;g.strokeStyle=`rgb(${Math.min(255,lu*127)|0},${40+200*t|0},${r()<.9?235:150})`;g.lineWidth=ln;tl((X,Y)=>{g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(q+b)*l*.55,Y+Math.sin(q+b)*l*.55,X+Math.cos(q)*l,Y+Math.sin(q)*l);g.stroke()},x,y,N*.075)}
  for(let i=0;i<18;i++){const x=r()*N,y=r()*N,l=N*(.009+r()*.011),w=l*(.24+r()*.2),q=r()*6.283,lu=1.25+r()*.6;tl((X,Y)=>{g.save();g.translate(X,Y);g.rotate(q);g.fillStyle=`rgb(${lu*127|0},250,205)`;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,-w*1.5,l,0);g.quadraticCurveTo(0,w*1.3,-l,0);g.fill();g.strokeStyle=`rgb(${lu*88|0},210,205)`;g.lineWidth=1.2*z;g.beginPath();g.moveTo(-l,0);g.lineTo(l,0);g.stroke();g.restore()},x,y,N*.04)}
  const d=g.getImageData(0,0,N,N).data;for(let i=0,p=0;i<M;i++,p+=4){const a=d[p+3]/255,b=1-a;L[i]=b*(.60+.17*n1[i]+.12*n2[i])+a*(d[p]/127)*(1+.05*n0[i])+.02*n3[i];H[i]=b*(-.002+n2[i]*.0012)+a*d[p+1]/255*.0075+n3[i]*.002;A[i]=a*d[p+2]/255}
  tulis(2,H,1.5/N,L,A)}
 // 3: butiran halus, 1,1 m: terang = kerikil aspal, topeng = bercak semen
 {for(let i=0;i<M;i++){const s=n1[i]*.55+n2[i]*.5;H[i]=s*.0011+n0[i]*.0001;L[i]=.96+.17*s+.09*n0[i]+(s>1.25?.34:0)-(s<-1.15?.26:0);A[i]=.5+.075*n1[i]+.055*n2[i]+.095*n3[i]+.035*n4[i]-(n1[i]<-2.25?.2:0)}tulis(3,H,1.1/N,L,A)}
 const t=new T.DataArrayTexture(o,N,N,4);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;return t}
// ---------- satu bahan untuk semua permukaan datar: jenisnya dipilih per segitiga, tekstur dari satu susunan
// jenis: 0 jalan (tulang ikan tertutup lapisan debu dan karet ban) 1 lajur 2 petak grass-block 3 bata merah 4 tanah jerami 5 rumput 6 aspal 7 beton 8 setapak 9 plaza 10 lantai hijau 11 cat putih 12 cat kuning 13 selokan 14 tutup saluran
const VERT_DEK=`#include <common>
attribute vec4 aS,aT;flat varying vec2 vK;varying vec4 vU;varying vec2 vW;varying vec3 vTg,vBt;`;
const VERT_ISI=`#include <project_vertex>
gl_Position.z+=aS.w*4.8e-7*gl_Position.w;vK=aS.zz;vU=vec4(aS.xy,aT.zw);vW=position.xz;{float K=floor(aS.z+.001);vK=vec2(K,floor((aS.z-K)*64.+.5));float c=cos(aT.x),s=sin(aT.x);vTg=normalMatrix*vec3(c,0.,s);vBt=normalMatrix*vec3(-s*aT.y,0.,c*aT.y);}`;
const ACAK=`float hs(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hs2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 lr(vec4 t){return(t.rg*2.-1.)*1.2;}float tr(float b){return 2.*b*b;}`;
const FRAG_DEK=`#include <common>
uniform highp sampler2DArray tS;uniform sampler2D tM;uniform vec4 uM;uniform vec2 uG;
flat varying vec2 vK;varying vec4 vU;varying vec2 vW;varying vec3 vTg,vBt;${ACAK}
float bh(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
vec4 ub(vec2 p,float l,vec2 a,vec2 b){return textureGrad(tS,vec3(p,l),a,b);}
// selapis daun gugur: satu daun acak per sel, bentuk lonjong runcing, tulang tengah, bayangan tipis di bawahnya
vec4 daun(vec2 w,float s,float ds,float px,inout vec2 nr){vec2 o=floor(w/s),f=w-(o+.5)*s,h=hs2(o+s*777.),k=hs2(o.yx*1.7+s*333.);if(h.x>ds)return vec4(0.);
 float u=fract(h.x*97.1+k.x*13.7),a=.0095+.017*u*u+.005*k.y,b=a*(.26+.38*fract(k.y*31.3)),q=h.y*6.2832,c=cos(q),n=sin(q);f-=(k-.5)*max(0.,s-2.1*a);vec2 l=vec2(f.x*c+f.y*n,-f.x*n+f.y*c);l.y+=(l.x*l.x/a-.4*a)*(k.x-.5)*.9;
 float t=l.x/a,m=b*(1.-t*t)*(1.+.4*t),e=abs(l.y)-m,by=abs(t)<1.?smoothstep(px*.6+.0004,-px*.6-.0004,e):0.,t2=(l.x-.003)/a,by2=abs(t2)<1.12?smoothstep(.004,-.003,abs(l.y-.003)-b*1.1*(1.05-t2*t2*.8)):0.;
 vec3 C=u<.34?vec3(.44,.285,.125):u<.54?vec3(.54,.36,.075):u<.80?vec3(.200,.108,.048):vec3(.46,.34,.19);C*=(.62+.62*k.y)*(l.y>0.?1.08:.80)*(1.-.35*smoothstep(.0012,.0004,abs(l.y))*step(abs(t),1.));nr=mix(nr,vec2(-n,c)*(l.y>0.?.38:-.38),by);
 return vec4(mix(vec3(0.),C,by),max(by,by2*.42));}
float grs(float d,float w,float px){return min(1.,(2.*w+.002)/px)*(1.-smoothstep(w-px*.6,w+px*.6+.0012,d));}`;
const FRAG_ISI=`
vec3 C=vec3(.3);vec2 nr=vec2(0.);float rg=.93,ao=1.;{
int K=int(vK.x+.5);float sd=vK.y;vec2 P=vU.xy,E=vU.zw,dX=dFdx(P),dY=dFdy(P);float px=max(length(dX),length(dY)),dkt=1.-smoothstep(.02,.075,px),jh=smoothstep(.014,.05,px);
vec2 mu=(vW-uM.xy)/uM.zw,te=smoothstep(vec2(.499),vec2(.44,.45),abs(mu-.5));vec4 mc=mix(vec4(1.,K==0?.36:.5,K==4?.24:K==0?.9:.5,.5),texture2D(tM,clamp(mu,.002,.998)),K==0?te.x*te.y:step(.0001,te.x*te.y));
float dk=mc.r*1.25,rl=mc.g*2.,fm=mc.b;
if(K<=1||K==11||K==12){ // batako tulang ikan; cat = lapisan aus di atasnya
 vec2 g=P/.105,o=floor(g);float m=mod(o.x-o.y,4.);if(m>.5&&m<1.5)o.x-=1.;else if(m>1.5&&m<2.5)o.y-=1.;vec2 h=hs2(o+7.),k=hs2(o.yx+91.);
 vec4 t=ub(P/1.26,1.,dX/1.26,dY/1.26);float lp=K==0||sd>.5?mix(.45,.96,fm):fm*.45,l=tr(t.b);
 nr=lr(t)*(1.-.8*lp)+(k-.5)*.035*dkt*(1.-lp);
 float v=(h.x-.5)*.20+(h.y>.93?.17:0.)-(h.y<.05?.15:0.);
 vec3 w=mix(vec3(.205,.189,.150),vec3(.217,.185,.146),k.x);w=mix(w,vec3(.226,.180,.146),step(.965,k.y));
 C=w*(1.+v*mix(.32,1.,dkt)*(1.-.72*lp))*mix(l,.93+.12*(l-1.),lp*.88);C=mix(C,vec3(.058,.046,.032)*(.6+.6*l),t.a*(1.-lp)*.72);
 if(lp>.3){vec4 d=ub(P/1.9,3.,dX/1.9,dY/1.9);d.a=mix(d.a,.5,jh);C*=mix(1.,.55+.9*d.a,lp);C=mix(C,vec3(dot(C,vec3(.33)))*vec3(1.03,1.,.965),.35*lp);rg=mix(.93,.86,lp);}
 if(K>=11){vec4 d=ub(P/2.7,3.,dX/2.7,dY/2.7);d.a=mix(d.a,.5,jh);float w2=K==11?.86:sd>.5?.38:.5,cv=smoothstep(.36,.62,d.a*.72+w2*.42-(1.-l)*.16-t.a*.22-hs(o+3.)*.12*dkt)*grs(abs(E.x),E.y,px);vec3 ct=K==11?vec3(.62,.605,.56):vec3(.46,.335,.10);C=mix(C,ct*(.72+.3*l),cv*(K==11?.93:sd>.5?.46:.62));}
}else if(K==2){ // grass-block 35 x 49,7 cm: keping dipilih dan dibalik acak per buah
 vec2 q=P/vec2(.35,.4971),id=floor(q),f=q-id,h=hs2(id+sd*vec2(37.,91.)),k=hs2(id.yx+sd*13.+5.),s=vec2(k.x<.5?-1.:1.,k.y<.5?-1.:1.),sc=vec2(1./1.05,1./.9942);
 vec4 t=ub((s*(f-.5)+.5+vec2(floor(h.x*3.),floor(h.y*2.)))/vec2(3.,2.),0.,s*dX*sc,s*dY*sc);float l=tr(t.b),r1=fract(h.x*17.3+h.y*5.1),r2=fract(k.x*11.7+k.y*3.3);nr=lr(t)*s+(vec2(r1,r2)-.5)*.03*dkt;
 vec4 d=ub(P/2.9,3.,dX/2.9,dY/2.9);d.a=mix(d.a,.5,jh);
 vec3 w=mix(vec3(.243,.196,.146),vec3(.250,.212,.165),r2);float v=(r1-.5)*.24;bool gt=r1<.005||(sd==4.&&id==uG);if(gt){w=vec3(.082,.074,.062);v=0.;}
 C=w*(1.+v*mix(.4,1.,dkt))*l*(.70+.60*d.a);float ms=smoothstep(.52,.74,d.a+.16*(r1-.5));
 vec3 so=mix(vec3(.112,.075,.049),vec3(.088,.089,.040),ms*.75)*(l*1.15);C=mix(C,so,t.a);C=mix(C,vec3(.10,.074,.048)*(.5+.6*l),fm*.5);
 float bt=E.x-.215;if(bt<0.){vec4 e=ub(P/.8,3.,dX/.8,dY/.8);float b=smoothstep(.004+px*.5,-.004-px*.5,bt);C=mix(C,vec3(.135,.102,.070)*(.45+1.1*e.a)*tr(e.b),b);nr=mix(nr,lr(e)*.8,b);}
 C*=1.-.55*grs(E.y,.004,px);C*=mix(vec3(.84,.79,.72),vec3(1.03,1.,.96),jh);
}else if(K==3){ // bata merah berdiri melintang
 float i=floor(P.y/.1055),fy=(P.y/.1055-i),e=min(min(fy,1.-fy)*.1055,.1075-abs(P.x));vec2 h=hs2(vec2(i,sd*9.+3.));vec4 t=ub(P*vec2(1.,1.)/1.1+h,3.,dX/1.1,dY/1.1),d=ub(P/3.1,3.,dX/3.1,dY/3.1);d.a=mix(d.a,.5,jh);
 float j=grs(e+(t.a-.5)*.004,.0021,px),bv=smoothstep(.008,.002,e);nr=lr(t)*.35;if(min(fy,1.-fy)*.1055<.1075-abs(P.x))nr.y+=(fy<.5?1.:-1.)*bv*.45*dkt;else nr.x-=sign(P.x)*bv*.45*dkt;
 C=mix(vec3(.245,.080,.056),vec3(.205,.072,.053),h.x)*(.86+.28*h.y)*(.70+.6*t.a)*mix(1.,tr(t.b),.35);C=mix(C,vec3(.33,.15,.11),smoothstep(.6,.78,t.a)*.35);C=mix(C,vec3(.125,.090,.062)*(.6+.8*t.a),smoothstep(.50,.72,d.a)*.42+fm*.4);C=mix(C,vec3(.055,.036,.026),j*.85);C=mix(C,vec3(.150,.112,.086),.56*jh);
}else if(K==4||K==5){ // tanah berserasah jerami, atau rumput; dua contoh dicampur supaya polanya tidak berulang
 float z=1.5,k8=mc.a*9.+vW.x*.021+vW.y*.013,ii=floor(k8),ff=k8-ii;vec4 a=ub(P/z+sin(vec2(3.,7.)*ii),2.,dX/z,dY/z),b=ub(P/z+sin(vec2(3.,7.)*(ii+1.)),2.,dX/z,dY/z),t=mix(a,b,smoothstep(.2,.8,ff-.35*(a.b-b.b))),d=ub(P/4.7,3.,dX/4.7,dY/4.7);
 vec4 e=ub(P*mat2(.8,.6,-.6,.8)/2.05+.4,3.,dX/2.05,dY/2.05);float gm=(d.a-.5)*1.1+(e.a-.5)*1.5,l=tr(t.b)*(1.+gm*.42*(1.-.4*jh));nr=lr(t)*.9;float n=(mc.a*2.-1.)*.95+(d.a*2.-1.+gm*.5)*.75*(1.-jh);
 if(K==4){float w=clamp(fm*1.2-.10+n*.40,0.,1.);float gl=smoothstep(2.,5.,sd);vec3 js=mix(mix(mix(vec3(.300,.150,.064),vec3(.400,.262,.128),gl),vec3(.54,.352,.185),smoothstep(0.,.5,w)),vec3(.72,.505,.300),smoothstep(.5,1.,w)),so=mix(mix(vec3(.112,.049,.021),vec3(.185,.112,.055),gl),vec3(.40,.260,.150),w);
  C=mix(so,js,t.a)*mix(l,.62+.45*l,w*.75)*max(.34,.86-.36*smoothstep(3.,9.,sd)-.035*max(0.,sd-9.))*mix(vec3(1.),vec3(1.,1.05,.76),smoothstep(6.,9.,sd));float hj=smoothstep(.10,.55,n*.9*min(1.,sd/8.)+sd/32.-.35);C=mix(C,mix(vec3(.070,.062,.025),vec3(.225,.205,.090),t.a)*l,hj*.75);C=mix(C,vec3(dot(C,vec3(.34)))*vec3(1.16,1.,.80),.30*jh);C*=vec3(1.12,.95,.80);}
 else{vec3 r1=mix(vec3(.060,.056,.024),mix(vec3(.125,.150,.052),vec3(.225,.215,.100),smoothstep(-.1,.5,n)),t.a);C=r1*l;C=mix(C,mix(vec3(.130,.090,.052),vec3(.345,.262,.155),t.a)*l,smoothstep(.10,.75,n+sd/16.-.45)*.85);C*=1.+.28*smoothstep(8.,14.,sd);C*=vec3(.80,.95,.68);
  if(sd>14.){vec2 q=vW+vec2(9.,4.);float a1=bh(q/7.3)*.6+bh(q/2.7+3.)*.27+bh(q/.9)*.13,tn=smoothstep(.47,.60,a1-.13*smoothstep(-34.,-29.,vW.x)+.05);vec3 tt=mix(vec3(.150,.098,.062),vec3(.225,.165,.105),bh(q/1.7+9.))*(.56+.30*l);C=mix(C*mix(vec3(.52,.68,.44),vec3(1.0,1.02,.68),bh(q/3.9+20.)),tt,tn*.88)*mix(vec3(1.),vec3(.62,.64,.44),smoothstep(-34.,-29.,vW.x));} // halaman asrama: rumput tipis dan tanah cokelat berselang-seling
 }
 rg=.97;ao*=mix(1.,.55+.45*min(1.,l),dkt);
}else{
 vec4 t=ub(P/1.1,3.,dX/1.1,dY/1.1),d=ub(P/6.1,3.,dX/6.1,dY/6.1),e=ub(P/2.3+.37,3.,dX/2.3,dY/2.3);float l=tr(t.b);d.a=mix(d.a,.5,jh);e.a=mix(e.a,.5,jh*.8);
 if(K==6){C=vec3(.106,.099,.091)*(1.+.45*sd)*l*(.62+.76*d.a);C*=.86+.28*e.a;nr=lr(t);rg=.90;}
 else if(K==7){C=mix(vec3(.245,.216,.176),vec3(.290,.262,.220),d.a)*(1.+.3*sd)*(.45+1.1*e.a)*(.72+.56*t.a);nr=lr(t)*.28;if(E.x>0.){vec2 g=abs(fract(P/E.xy)-.5)*E.xy,j=E.xy*.5-g;C*=1.-.55*grs(min(j.x,j.y),.005,px);}}
 else if(K==8){vec2 g=P/vec2(.21,.105);g.x+=mod(floor(g.y),2.)*.5;vec2 o=floor(g),f=min(fract(g),1.-fract(g))*vec2(.21,.105),h=hs2(o+sd*7.);C=mix(vec3(.130,.119,.101),vec3(.148,.129,.105),h.y)*(1.+(h.x-.5)*.26*mix(.35,1.,dkt))*(.62+.76*d.a)*(.65+.7*t.a);nr=lr(t)*.4;C=mix(C,vec3(.07,.06,.045),grs(min(f.x,f.y),.0022,px)*.75);if(sd==6.)C*=vec3(1.32,.90,.78);}
 else if(K==9){ // plaza: petak 2,96 x 3,125 m berselang-seling tulang ikan dan grass-block, pita beton sikat kemerahan
  vec2 q=vec2(-P.x/2.96,P.y/3.125),id=floor(q),f=(q-id)*vec2(2.96,3.125),w=min(f,vec2(2.96,3.125)-f);float pt=P.x>0.?-1.:min(w.x,w.y)-.125,bs=smoothstep(px*.6+.003,-px*.6-.003,pt);
  vec3 cp;vec2 np;if(mod(id.x+id.y,2.)<.5){vec2 g=P/.105,o=floor(g);float m=mod(o.x-o.y,4.);if(m>.5&&m<1.5)o.x-=1.;else if(m>1.5&&m<2.5)o.y-=1.;vec2 h=hs2(o+7.);vec4 u=ub(P/1.26,1.,dX/1.26,dY/1.26);np=lr(u);cp=mix(vec3(.192,.182,.152),vec3(.205,.182,.150),h.y)*(1.+(h.x-.5)*.18*mix(.4,1.,dkt))*mix(tr(u.b),1.,.25);cp=mix(cp,vec3(.070,.066,.038)*(.6+.6*tr(u.b)),u.a*.75);}
  else{vec2 g=P.yx/vec2(.35,.4971),o=floor(g),r=g-o,h=hs2(o+3.),sc=vec2(1./1.05,1./.9942);vec4 u=ub((r+vec2(floor(h.x*3.),floor(h.y*2.)))/vec2(3.,2.),0.,dX.yx*sc,dY.yx*sc);np=lr(u).yx;float gr=smoothstep(.40,.66,e.a*.55+d.a*.55);cp=mix(vec3(.205,.186,.146),vec3(.215,.196,.156),h.y)*(1.+(h.x-.5)*.16)*tr(u.b);cp=mix(cp,mix(vec3(.070,.056,.036),vec3(.085,.110,.034),gr)*(tr(u.b)*1.2),u.a);cp=mix(cp,vec3(.110,.120,.052),gr*.30);}
  vec3 cb=mix(vec3(.225,.172,.148),vec3(.262,.205,.176),e.a)*(.62+.76*t.a)*(.80+.40*d.a);if(P.x>.125){vec2 g=abs(fract(P/vec2(6.,3.125))-.5)*vec2(6.,3.125);cb*=1.-.45*grs(min(3.-g.x,1.5625-g.y),.006,px);}cb*=mix(1.,.72,smoothstep(.55,.8,d.a*.6+e.a*.4)*step(0.,P.x));
  C=mix(cp*(.74+.52*d.a),cb,bs);nr=mix(np*.9,lr(t)*.35,bs);C=mix(C,vec3(.07,.055,.04),grs(abs(pt),.004,px)*.6*step(P.x,0.));rg=.9;}
 else if(K==10){C=mix(vec3(.080,.150,.074),vec3(.128,.190,.108),e.a)*(.55+.9*d.a)*(.75+.5*t.a);C=mix(C,vec3(.33,.31,.26)*l,smoothstep(.60,.70,e.a)*.6);nr=lr(t)*.4;}
 else if(K==13){float u=abs(E.x);C=vec3(.030,.026,.020)*(.5+t.a)*mix(.35,1.3,smoothstep(.2,.95,u));C=mix(C,vec3(.10,.075,.045)*l,smoothstep(.56,.7,e.a)*.35);rg=.8;ao=.55;}
 else{vec2 g=abs(fract(P/vec2(.045,.30))-.5)*vec2(.045,.30);float b=grs(.0225-g.x,.007,px)*step(g.y,.13);C=mix(vec3(.155,.148,.138)*(.5+t.a),vec3(.012),b)*(.6+.8*d.a);rg=.62;nr=lr(t)*.3;}
}
if(K!=4&&K!=5&&K!=13){C*=rl;float kt=smoothstep(.34,.10,dk);C=mix(C,vec3(.115,.082,.052)*.7,kt*.42);ao*=mix(1.,.66,smoothstep(.30,.06,dk));}
else if(K!=13)ao*=mix(1.,.80,smoothstep(.26,.05,dk));
{float ld=K==2?(sd>4.5?.12:sd<2.5?.26:.52):K==3?.34:K==1?.045:K==0||K==6?.012:K==4?.36:K==8?.06:0.;
 if(ld>0.){float jl=1.-smoothstep(.010,.030,px);if(K!=4&&K!=5)ld=ld*(.35+1.3*mc.a)+1.25*smoothstep(.34,.08,dk)*(K==0||K==6?.35:1.);if(jl>0.&&ld>.004){vec2 n2=nr;vec4 q=daun(vW,.118,ld,px,n2);C=C*(1.-q.a*jl)+q.rgb*jl;q=daun(mat2(.82,-.57,.57,.82)*vW+3.3,.165,ld*.9,px,n2);C=C*(1.-q.a*jl)+q.rgb*jl;nr=mix(nr,n2,jl);}
 C=mix(C,vec3(.36,.25,.13),min(.12,ld*.10)*(1.-jl));}}
// kamera drone: jalan tampak jauh lebih gelap dilihat rendah ke arah matahari, lebih terang dari atas ke arah seberangnya (diukur dari f2, c67, a121, h129)
#ifdef USE_FOG
{vec3 vd=normalize(vFogArah);float br=dot(normalize(vd.xz+vec2(1e-4)),vec2(${SURYA[0]},${SURYA[2]})),rd=1.-smoothstep(.05,.36,-vd.y),gl=(K<=1||K==6||K==8||K>=11)?.50:K==2||K==3||K==7?.80:1.;
C*=mix(mix(K==4||K==7?1.42:K==2?1.32:1.24,K==4?.84:.93,smoothstep(-.5,.6,br)),mix(K==2?.86:1.,gl,smoothstep(-.1,.8,br)),rd);}
#endif
}diffuseColor.rgb=C;`;
// ---------- kanstin dan beton cor: cat, gompal di tepi, sambungan, dan tanah di kaki dihitung di shader
const KV_DEK=`#include <common>
attribute vec4 aK;varying vec4 vP;flat varying float vJ;varying vec2 vQ;varying vec3 vW;`;
const KV_ISI=`#include <project_vertex>
{vJ=floor(aK.w+.001);vP=vec4(aK.xyz,floor((aK.w-vJ)*64.+.5));vQ=uv;vW=position;}`;
const KF_DEK=`#include <common>
uniform highp sampler2DArray tS;uniform sampler2D tM;uniform vec4 uM;flat varying float vJ;varying vec4 vP;varying vec2 vQ;varying vec3 vW;${ACAK}`;
const KF_ISI=`
vec3 C;vec2 nr=vec2(0.);float rg=.8,ao=1.;{
vec4 t=texture(tS,vec3(vQ/.62,3.)),d=texture(tS,vec3(vQ/2.3+.31,3.)),e=texture(tS,vec3(vQ/5.9+.7,3.));
float b=floor(vP.x),fr=vP.x-b,ej=min(fr,1.-fr)*.62,h=hs(vec2(b,vP.w*5.+1.)),h2=hs(vec2(b+40.,vP.w*3.+2.)),ht=-vP.z,px=length(fwidth(vQ))*.7;
float ed=length(vec2((1.-abs(vP.y))*.085,ht));                       // jarak ke rusuk atas
nr=lr(t)*vec2(.55);
if(vJ<.5){
 float pt=mod(b,2.),au=d.a*.62+t.a*.38;                             // aus
 float gp=smoothstep(.006,-.003,min(ed,ej+.006)-(au-.56)*.11);     // gompal di rusuk dan ujung
 float sk=smoothstep(.66,.72,au+.05*(h-.5));
 vec3 pu=mix(vec3(.93,.925,.915),vec3(.73,.715,.675),smoothstep(.50,.74,d.a*.7+e.a*.3+(h-.5)*.16)),hi=mix(vec3(.012,.012,.013),vec3(.034,.035,.037),smoothstep(.40,.66,e.a*.6+d.a*.4+(h-.5)*.2));
 vec3 bt=vec3(.30,.275,.235)*(.6+.8*t.a);
 C=pt>.5?mix(pu,mix(vec3(.13,.13,.135),bt,.6),max(gp*.72,sk*.45)):mix(hi,mix(vec3(.55,.54,.52),bt,.45),max(gp*.62,sk*.20));C*=.86+.28*t.a;rg=pt>.5?.72:.74;
}else{C=mix(vec3(.36,.315,.25),vec3(.50,.455,.38),d.a)*(.62+.76*t.a)*(.6+.8*e.a)*(.92+.16*h);rg=.93;}
float ld=smoothstep(.046,.0,vW.y+(d.a-.5)*.10);                    // tanah menempel di kaki
C=mix(C,vec3(.105,.080,.056)*(.55+.9*t.a),ld*.72);C=mix(C,vec3(.20,.165,.125)*(.6+.8*t.a),smoothstep(.52,.70,e.a*.5+t.a*.5)*.30*smoothstep(.03,.0,ht));
float gj=1.-smoothstep(.0018+.003*t.a,.0045+.003*t.a+px,ej);if(vJ<1.5){C=mix(C,vec3(.075,.066,.054)*(.5+t.a),gj*.85);nr.x+=(fr<.5?1.:-1.)*smoothstep(.020,.004,ej)*.55*(1.-smoothstep(.004,.02,px));nr+=(vec2(h,h2)-.5)*vec2(.05,.10);}
ao=mix(1.,.55,smoothstep(.06,.0,vW.y));
}diffuseColor.rgb=C;`;
const NORMAL_KANSTIN=`#include <normal_fragment_maps>
{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 s0=dFdx(vQ),s1=dFdy(vQ);vec3 bp=cross(b,normal),ap=cross(normal,a),Tt=bp*s0.x+ap*s1.x,Bb=bp*s0.y+ap*s1.y;float dt=max(dot(Tt,Tt),dot(Bb,Bb));if(dt>0.)normal=normalize(normal-(Tt*nr.x+Bb*nr.y)*inversesqrt(dt));}`;
const AO_ISI=`#include <aomap_fragment>
reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;`;
const pasang=(m,vd,vi,fd,fi,nm,uni,key)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>',vd).replace('#include <project_vertex>',vi);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',fd).replace('#include <map_fragment>',fi).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*rg;').replace('#include <normal_fragment_maps>',nm).replace('#include <aomap_fragment>',AO_ISI)};m.customProgramCacheKey=()=>key;return m};
export function ground(T,{aniso=8,max=1024,selatan=false}={}){
const G=new T.Group(),R=rng(7),tS=ubin(T,max,aniso);
const smoothR={};for(const k in ROWS)smoothR[k]=smooth(ROWS[k],true);
const med=smooth(MED,true),SL=selatan?UK:{kiri:LEFT,gerbang:GATE,pos:GATE2,kanan:RIGHT,pagar:WALLR},left=smooth(SL.kiri,false),right=smooth([[70,-22.6],[62,-20.9],[54.5,-20.6],...SL.kanan],false),g2=smooth(SL.pos,false),gt=smooth(SL.gerbang,false),tk=smooth(TOWERK,false);
// deret petak: titik (f sepanjang kanstin, d menjauhi kanstin)
const DR=BAYS.map(([A,B,s])=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-u[1]*s,u[0]*s];return{A,B,s,L,u,n,a:Math.atan2(u[1],u[0]),pt:(f,d)=>[A[0]+u[0]*f+n[0]*d,A[1]+u[1]*f+n[1]*d]}});
// garis yang digeser sejajar (untuk selokan, setapak, tembok rendah)
const geser=(p,j)=>p.map((q,i)=>{const d=typeof j==='function'?j(q):j,A=p[Math.max(0,i-1)],C=p[Math.min(p.length-1,i+1)],l=Math.hypot(C[0]-A[0],C[1]-A[1])||1;return[q[0]-(C[1]-A[1])/l*d,q[1]+(C[0]-A[0])/l*d]});
// potong garis pada rentang z
const iris=(p,z0,z1)=>{const o=[];for(let i=0;i<p.length;i++){const A=p[i],B=p[i+1];if(A[1]>=z0&&A[1]<=z1)o.push(A);if(!B)break;for(const z of A[1]<B[1]?[z0,z1]:[z1,z0])if((A[1]-z)*(B[1]-z)<0){const t=(z-A[1])/(B[1]-A[1]);o.push([A[0]+(B[0]-A[0])*t,z])}}return o};
const pita=(p,d0,d1)=>[...geser(p,d0),...geser(p,d1).reverse()];
// ---------- peta besar 64 x 124 m: R jarak ke kanstin, G terang nisbi, B lapisan debu/karet (di tanah: warna jerami), A derau lebar
const X0=-24,Z0=-82,SX=64,SZ=124,PM=12,mw=SX*PM,mh=SZ*PM,[mc,mg]=cv(mw,mh),px=p=>[(p[0]-X0)*PM,(p[1]-Z0)*PM];
const jalur=(p,closed)=>{mg.beginPath();p.forEach((q,i)=>mg[i?'lineTo':'moveTo'](...px(q)));closed&&mg.closePath()},isi=(p,v)=>{mg.fillStyle=`rgb(${v},${v},${v})`;jalur(p,true);mg.fill()},gores=(p,v,w,al=1,cl)=>{mg.globalAlpha=al;mg.strokeStyle=`rgb(${v},${v},${v})`;mg.lineWidth=w*PM;jalur(p,cl);mg.stroke();mg.globalAlpha=1},bintik=(x,z,rx,rz,q,v,al)=>{mg.globalAlpha=al;mg.fillStyle=`rgb(${v},${v},${v})`;mg.beginPath();mg.ellipse((x-X0)*PM,(z-Z0)*PM,rx*PM,rz*PM,q,0,7);mg.fill();mg.globalAlpha=1};
const ambil=r=>{const d=mg.getImageData(0,0,mw,mh).data,o=new Float32Array(mw*mh);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return r?kabur(kabur(o,mw,mh,r,false),mw,mh,r,false):o};
const bersih=v=>{mg.fillStyle=`rgb(${v},${v},${v})`;mg.fillRect(0,0,mw,mh)};mg.lineJoin=mg.lineCap='round';
bersih(255);for(let w=1.25;w>0;w-=.0625){const v=Math.round(w/1.25*255);for(const k in smoothR)gores(smoothR[k],v,w*2,1,true);gores(med,v,w*2,1,true);for(const p of[left,right,g2,gt,tk])gores(p,v,w*2)}
const jarak=ambil(0);
// terang nisbi: 128 = 1
const JK=[[-19.6,-97],[-13,-97],[-13.6,-49],[-13.1,-20],[-12.4,3],[-12.8,13.5],[-19.6,15]],JR=[[16.5,17],[19.5,3],[21,-14],[24.5,-30],[30,-40],[62,-40],[62,-19],[26,-19],[21,18]],JB=[[-20,14.2],[-7,15.4],[11,13.4],[20,11],[20,24],[-20,24]],JU=[[-12,-56],[14,-60],[24,-52],[17.5,-39],[8,-41],[-9.5,-39.5]];
bersih(128);isi(JK,124);isi([[-19.6,-97],[-13,-97],[-13.6,-49],[-13.1,-20],[-19.6,-20]],130);isi(JB,90);isi(JU,98);isi([[5,-56],[24,-52],[17.5,-39],[8,-41]],80);isi([[16.5,17],[19.5,3],[21,-14],[24.5,-28],[31,-31],[40,-29],[40,-19],[26,-19],[21,18]],84);isi([[16.8,-29],[20.5,-29],[24,-24],[42,-24],[42,-32],[33,-41],[18.5,-56],[15.5,-44]],74);isi([[17,17],[19.5,2],[22.8,2],[21,18]],106);
{const p=(i,j)=>[DR[i].A,DR[i].B,DR[j].B,DR[j].A];isi(p(4,1),98);isi(p(0,3),128);isi(p(6,5),126);isi([[11.5,-37],[17,-37.5],[17,-28.5],[11.5,-28.5]],96)}
const terang=ambil(9);
bersih(128);gores(geser(left,-.25),222,.6,.85);gores(geser(left,-.85),198,.9,.7); // debu di tepi barat
for(let i=0;i<150;i++)bintik(X0+R()*SX,Z0+R()*SZ,.5+R()*2.6,.6+R()*3.6,R()*3,R()<.55?108:146,.08+R()*.12);
const roda=(p,al=.16)=>{for(const o of[-.78,.78])gores(geser(p,o),70,.32,al)};
for(const p of[[[-16.6,-90],[-16.1,-30],[-16.4,12]],[[-15,-60],[-15,10]],[[21,16],[23,-12],[26,-27]],[[19.6,12],[22,-14],[23.6,-27]],[[25,-30],[27,-34],[38,-31],[58,-24]],[[-18,18.4],[12,18.8]],[[-14,20.6],[6,20.4],[13,24]],[[-11,-16.8],[17,-19.6]],[[-12,1.8],[18,-1.4]],[[-9,-31],[16,-34]]])roda(smooth(p,false));
for(const d of DR)for(let k=0;(k+.5)*PITCH<d.L;k++)for(const o of[-.62,.62])if(R()<.75)gores([d.pt((k+.5)*PITCH+o,.9),d.pt((k+.5)*PITCH+o+(R()-.5)*.2,4.9)],84,.24,.13);
const jejak=ambil(2);
bersih(128);for(const d of DR)for(let k=0;(k+.5)*PITCH<d.L;k++){if(R()<.8){const p=d.pt((k+.5)*PITCH+(R()-.5)*.5,1.1+R()*.9);bintik(...p,.12+R()*.3,.12+R()*.34,R()*3,52,.22+R()*.4);if(R()<.5)bintik(p[0]+R()-.5,p[1]+R()-.5,.06+R()*.1,.06+R()*.1,0,40,.5)}if(R()<.35){const p=d.pt((k+.5)*PITCH+(R()-.5)*1.8,.6+R()*4);bintik(...p,.2+R()*.5,.15+R()*.4,R()*3,R()<.6?88:170,.3)}}
for(let i=0;i<90;i++)bintik(-19+R()*44,-70+R()*92,.06+R()*.2,.06+R()*.24,R()*3,R()<.8?84:160,.22+R()*.26);
const noda=ambil(1);
// lapisan di celah batako: jalan tertutup, lajur bersih; tanah: 0 coklat gelap .. 255 keemasan
bersih(206);isi(JK,196);isi(JR,190);isi(JB,200);{const p=(i,j)=>[DR[i].pt(0,2),DR[i].pt(DR[i].L,2),DR[j].pt(DR[j].L,2),DR[j].pt(0,2)];isi(p(4,1),92);isi(p(0,3),44);isi(p(6,5),110);for(const d of DR)isi([d.pt(0,0),d.pt(d.L,0),d.pt(d.L,DEPTH),d.pt(0,DEPTH)],d===DR[3]||d===DR[2]?46:70)}
const TN={A:118,B:146,C:150,D:108};for(const k in smoothR)isi(smoothR[k],TN[k]);isi(med,104);isi([[-21,20],[6,20],[6,33],[-21,33]],96);
{const s=(x,z,rx,rz,v,al)=>bintik(x,z,rx,rz,.1,v,al);s(12.1,8.75,1.75,1.65,0,.95);s(12.5,9.2,1.6,1.2,0,.85);s(14.6,8.2,1.4,1.6,70,.5);s(11.2,8.2,1.8,.5,190,.8);s(15.2,6.2,1.1,2.4,215,.7);s(13.9,2.4,.8,2.2,215,.7);s(8.5,8.0,2.2,.5,205,.7);s(4.5,8.3,2.5,.5,165,.6);s(-14.2,9.2,1.2,3.5,120,.5);s(16.4,-7.2,2,2.2,150,.6)}
for(const k in smoothR)for(let i=0;i<46;i++){const p=ROWS[k][R()*ROWS[k].length|0];bintik(p[0]+(R()-.5)*3,p[1]+(R()-.5)*3,.3+R()*1.1,.3+R()*.9,R()*3,R()<.5?36:206,.16+R()*.24)}
const lapis=ambil(3),halus=baku(kabur(acak(mw*mh,31),mw,mh,1,false)),sedang=baku(kabur(kabur(acak(mw*mh,32),mw,mh,3,false),mw,mh,3,false)),lebar=baku(kabur(kabur(acak(mw*mh,77),mw,mh,9,false),mw,mh,9,false)),dm=new Uint8Array(mw*mh*4),jp=v=>v<0?0:v>255?255:v;
for(let i=0,p=0;i<mw*mh;i++,p+=4){dm[p]=jp(jarak[i]*255);dm[p+1]=jp(terang[i]*jejak[i]*noda[i]*(1+.028*halus[i]+.020*sedang[i]+.018*lebar[i])*4*255);dm[p+2]=jp(lapis[i]*255);dm[p+3]=jp(127.5+lebar[i]*38)}
const tM=new T.DataTexture(dm,mw,mh,T.RGBAFormat);tM.magFilter=T.LinearFilter;tM.minFilter=T.LinearMipmapLinearFilter;tM.generateMipmaps=true;tM.anisotropy=Math.min(4,aniso);tM.needsUpdate=true;
// ---------- kumpulan segitiga datar; lapisan kecil = paling atas, digambar lebih dulu supaya yang tertutup tidak ikut dihitung
let DT=[];
function datar(jenis,lp,pts,y=0,{a=0,o=[0,0],m=1,e,sd=0,lubang=[]}={}){const V2=q=>new T.Vector2(q[0],-q[1]);let P=pts.filter((q,i)=>{const r=pts[(i+1)%pts.length];return Math.hypot(q[0]-r[0],q[1]-r[1])>1e-4});if(T.ShapeUtils.isClockWise(P.map(V2)))P=[...P].reverse();const Hh=lubang.map(h=>T.ShapeUtils.isClockWise(h.map(V2))?h:[...h].reverse()),f=T.ShapeUtils.triangulateShape(P.map(V2),Hh.map(h=>h.map(V2))),all=[P,...Hh].flat(),c=Math.cos(a),s=Math.sin(a);
 DT.push({lp,f,v:all.map(([x,z])=>{const X=x-o[0],Z=z-o[1],E=e?e(x,z):[0,0];return[x,y,z,X*c+Z*s,(-X*s+Z*c)*m,jenis+sd/64,lp,a,m,E[0],E[1]]})})}
// pita sepanjang garis: u melintang, v sepanjang; pola batako tetap memakai koordinat lajur
function garis(jenis,lp,p,w,y=0,{pola,sd=0,bilas=1}={}){const v=[],f=[];let s=0;for(let i=0;i<p.length;i++){const A=p[Math.max(0,i-1)],C=p[Math.min(p.length-1,i+1)],L=Math.hypot(C[0]-A[0],C[1]-A[1])||1,t=[(C[0]-A[0])/L,(C[1]-A[1])/L],n=[-t[1],t[0]];if(i)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);for(const e of[-1,1]){const x=p[i][0]+n[0]*e*w/2,z=p[i][1]+n[1]*e*w/2;if(pola){const c=Math.cos(pola.a),q=Math.sin(pola.a),X=x-pola.o[0],Z=z-pola.o[1];v.push([x,y,z,X*c+Z*q,(-X*q+Z*c)*pola.m,jenis+sd/64,lp,pola.a,pola.m,e*w/2,w/2-.004])}else v.push([x,y,z,e*w/2,s,jenis+sd/64,lp,Math.atan2(n[1],n[0]),-1,e*bilas,s])}if(i){const o=i*2;f.push([o-2,o-1,o],[o-1,o+1,o])}}DT.push({lp,f,v})}
// ---------- kanstin: satu badan menerus, balok dan sambungan dari shader
let KT={p:[],n:[],u:[],k:[],i:[]};
function kanstin(p,closed,{h=.15,w=.17,jenis=0,y=0,sisi=0,bl=.62,sd=R()*60|0}={}){const P=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const tot=L[L.length-1],nb=Math.max(1,Math.round(tot/bl/2))*2,q=KT;
 let ls=0;if(closed)for(let i=0;i<p.length;i++){const r=p[(i+1)%p.length];ls+=p[i][0]*r[1]-r[0]*p[i][1]}const sg=sisi||(ls>0?-1:1); // sg: arah sisi jalan pada normal kiri
 // penampang: kaki jalan miring, rusuk tumpul, muka atas, rusuk kebun, kaki kebun
 const c=.018,m=jenis?.006:.024,pr=[[w/2+m,0,1,m/h],[w/2-.002,h-c,1,m/h],[w/2-c,h,.0,1],[-w/2+c,h,0,1],[-w/2+.002,h-c,-1,.02],[-w/2,0,-1,.02]],np=pr.length;let kel=[0];for(let i=1;i<np;i++)kel.push(kel[i-1]+Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]));
 const cut=[];for(let i=0;i<P.length;i++){const A=closed&&i===0?P[P.length-2]:P[Math.max(0,i-1)],B=P[i],C=closed&&i===P.length-1?P[1]:P[Math.min(P.length-1,i+1)];let t1=[B[0]-A[0],B[1]-A[1]],t2=[C[0]-B[0],C[1]-B[1]];const l1=Math.hypot(...t1),l2=Math.hypot(...t2);t1=l1?t1.map(v=>v/l1):t2.map(v=>v/l2);t2=l2?t2.map(v=>v/l2):t1;const cs=t1[0]*t2[0]+t1[1]*t2[1];
  if(cs<.8){const bx=[t1[0]+t2[0],t1[1]+t2[1]],lb=Math.hypot(...bx)||1,k=1/Math.max(.45,Math.sqrt((1+cs)/2));for(const t of[t1,t2])cut.push({q:B,n:[-bx[1]/lb*k,bx[0]/lb*k],m:[-t[1],t[0]],s:L[i]})}
  else{const bx=[t1[0]+t2[0],t1[1]+t2[1]],lb=Math.hypot(...bx),n=[-bx[1]/lb,bx[0]/lb];cut.push({q:B,n,m:n,s:L[i]})}}
 cut.forEach((C,i)=>{const o=q.p.length/3;for(let j=0;j<np;j++){const[r,yy,nx,ny]=pr[j],l=Math.hypot(nx,ny);q.p.push(C.q[0]+C.n[0]*r*sg,y+yy,C.q[1]+C.n[1]*r*sg);q.n.push(C.m[0]*sg*nx/l,ny/l,C.m[1]*sg*nx/l);q.u.push(C.s,kel[j]+sd*.37);q.k.push(C.s/tot*nb,r/(w/2),yy-h,jenis+sd/64)}
  if(i)for(let j=0;j<np-1;j++){const A=o-np+j,B=o+j;sg>0?q.i.push(A,B,A+1,B,B+1,A+1):q.i.push(A,A+1,B,B,A+1,B+1)}});
 if(!closed)for(const[i,C]of[[0,cut[0]],[1,cut[cut.length-1]]]){const o=q.p.length/3,t=[C.m[1]*(i?1:-1),-C.m[0]*(i?1:-1)];for(const[r,yy]of pr){q.p.push(C.q[0]+C.n[0]*r*sg,y+yy,C.q[1]+C.n[1]*r*sg);q.n.push(t[0],0,t[1]);q.u.push(r,yy);q.k.push(C.s/tot*nb-(i?.02:-.02),r/(w/2),yy-h,jenis+sd/64)}for(let j=1;j<np-1;j++)(sg>0)===!i?q.i.push(o,o+j,o+j+1):q.i.push(o,o+j+1,o+j)}}
// ---------- permukaan (beda tinggi beberapa milimeter + geseran kedalaman supaya lapisan tidak berkedip)
const TG=[.007,.0065,.005,.003,.002,0,-.002];
const H=.10,sa=DR[3].a,pj=(a,o=[0,0])=>({a,o,m:1}),barat=iris(left,-99,5.0),selat=iris(left,5.0,14.8);
// batas batako dan aspal di mulut jalan selatan; aspal hanya di jalan selatan dan jalan barat
const AS=selatan?[[15.6,26.7],[13.97,26.48],[11.16,26.14],[8.15,25.65],[6.1,25.55]]:[[19.6,27.6],[6.6,27.6]],jauhS=iris(right,selatan?26.8:27.8,102.3),S2=selatan?[[-4.4,102.3],[-1.6,89.3],[-.2,81.4],[2.1,70.5],[4.2,57],[5.95,47.7],[6.9,42.5],[7,38.9],[6.7,32]]:[[19.6,102.3],[15.4,75],[10.8,45],[8.1,34],[7.3,30.4]],zg=selatan?14.9:15.75,zs=selatan?20.9:22.7;
datar(0,5,[[-19.5,-97],[46,-97],[75,-40],[75,-21.4],[62,-19.5],[54,-19.4],[44,-21.5],[37,-25.5],[32,-25.5],[28.5,-22],[26,-14],[24,-4],[22,9],...(selatan?[[19.4,17],[18.2,23]]:[[20.6,17]]),...AS,...(selatan?[[5.6,22],[4.5,20.9],[-19.2,20.8]]:[[6.5,25],[5,22.5],[-19.7,22.6]])],0,pj(sa));
datar(6,6,[...AS,...[...S2].reverse(),...[...jauhS].reverse()],0,{sd:1});datar(6,6,[[-78,zg+1.2],[-41,zg+.3],[-27.88,zg],[-27.85,zg+2],[-28.05,zs-2.4],[-28.1,zs],[-41,zs+.2],[-78,zs+.9]]);datar(7,4,[[-28,zg-.1],[-19.3,zg-.35],[-19.3,zs],[-28.2,zs+.05],[-28.05,zs-2.4],[-27.85,zg+2]],0,{e:()=>[3,3.6]});
{const g=iris;for(const[k,d]of[[gt,.24],[g2,-.24]])garis(7,3,geser(k.filter(p=>p[0]<-28),d),.26,0,{sd:1})}
{const L=(p,i)=>datar(1,4,p,0,pj(DR[i].a,DR[i].A));L([...a(298,200),DR[4].A,DR[4].B,...a(1270,112,1297,288),DR[1].B,DR[1].A,...a(315,372)],1);L([...a(282,738),DR[0].A,DR[0].B,...a(1206,640,1235,862),DR[3].B,DR[3].A,...a(305,915)],3);L([...b(238,1180),DR[6].A,DR[6].B,...b(1055,1045,1165,1310),DR[5].B,DR[5].A,...b(245,1330)],5)}
datar(7,3,b(538,1148,1000,1118,1022,1250,556,1303),0,pj(DR[6].a));
// petak: koordinat u sepanjang kanstin, v dari tepi lajur ke kanstin (10 keping), sisa di kaki kanstin = adukan semen
DR.forEach((d,i)=>{const P=[d.pt(0,0),d.pt(d.L,0),d.pt(d.L,DEPTH),d.pt(0,DEPTH)];datar(2,2,P,0,{a:d.a,o:d.pt(0,DEPTH),m:-d.s,sd:i+1,e:(x,z)=>{const q=(x-d.A[0])*d.n[0]+(z-d.A[1])*d.n[1];return[q,DEPTH-q]}});
 const tot=i===3?9:99;for(let k=1;k<=tot&&k*PITCH<d.L-.6;k++)garis(3,1,[d.pt(k*PITCH,.30),d.pt(k*PITCH,DEPTH)],.215,0,{sd:i*8+k%8})});
// nilai z garis pada x tertentu
const di=(p,x)=>{for(let i=1;i<p.length;i++){const A=p[i-1],B=p[i];if((A[0]-x)*(B[0]-x)<=0&&A[0]!==B[0])return A[1]+(B[1]-A[1])*(x-A[0])/(B[0]-A[0])}return p[0][1]};
// jalur menyeberang: pita lurus yang dipotong tepat di tepi dalam poligon
const potong=(p,A,B,w)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-u[1],u[0]],M=[(A[0]+B[0])/2,(A[1]+B[1])/2],kena=(o,s)=>{let m=9;for(let i=0;i<p.length;i++){const C=p[i],D=p[(i+1)%p.length],ex=D[0]-C[0],ez=D[1]-C[1],k=s*(u[0]*ez-u[1]*ex);if(Math.abs(k)<1e-9)continue;const cx=C[0]-o[0],cz=C[1]-o[1],t=(cx*ez-cz*ex)/k,q=(cx*u[1]-cz*u[0])/(u[0]*ez-u[1]*ex)*1;if(t>0&&q>=0&&q<=1&&t<m)m=t}return[o[0]+u[0]*s*(m-.06),o[1]+u[1]*s*(m-.06)]},r=[-1,-.5,0,.5,1].map(v=>[M[0]+n[0]*v*w/2,M[1]+n[1]*v*w/2]);return[...r.map(o=>kena(o,1)),...r.map(o=>kena(o,-1)).reverse()]};
const pulau={A:8,B:5,C:1,D:11};for(const k in ROWS){datar(4,0,smoothR[k],H,{sd:pulau[k]});kanstin(smoothR[k],true)}
datar(4,1,med,H,{sd:12});datar(8,0,potong(med,[20.75,-51.62],[17.45,-49.05],1.05),H+.026,{sd:6});kanstin(med,true);
kanstin(left,false,{sisi:-1});kanstin(right,false,{sisi:1});kanstin(gt,false,{sisi:1});kanstin(g2,false,{sisi:-1});kanstin(tk,false,{sisi:1});
// sisi kanan, penampang dari rekaman: setapak 1,36 m, pelat pucat ,56, selokan terbuka ,25, bibir pucat ,4, lalu tanah sampai pagar hitam
const sk=q=>selatan?1:1-.12*Math.min(1,Math.max(0,(q[1]+17)/9)),zu=selatan?21.6:30.6,rU=iris(right,-99,zu),rS=iris(right,zu,103),sisi=d=>[...geser(rU,q=>-d*sk(q)),...(selatan?geser(UK.talang,2.045-d):[])],dekat=p=>p.filter(q=>q[0]<38),TE=selatan?smooth(UK.tepi,false):geser(rS,-2.7),PG=[...SL.pagar].reverse().map(p=>[p[0]+.3,p[1]]);
datar(8,0,[...geser(rU,-.08),...sisi(1.38).reverse()],.12,{sd:1});datar(8,0,pita(right.filter(p=>p[0]>37),-1.3,-2.1),.12,{sd:1});datar(7,0,[...geser(rS,-.08),...[...TE].reverse()],.12,{e:()=>[2.4,1.2]});
datar(7,0,[...dekat(sisi(1.36)),...dekat(sisi(1.92)).reverse()],.128,{sd:2});garis(13,0,dekat(sisi(2.045)),.30,.05);kanstin(sisi(2.37),false,{jenis:1,h:.17,w:.40,bl:1.2,sisi:1});
datar(4,0,[...iris(sisi(2.5),-13.4,99),...TE.slice(selatan?6:0),...PG.filter(p=>p[1]>-14.5)],.11,{sd:6});datar(5,0,[...sisi(2.5).filter(p=>p[1]<-12.4||p[0]>38),[27.9,-12.7],[36.9,-14.4],[59.5,-19.2],[63,-19.9]],.11,{sd:4});
if(selatan){garis(7,0,[[17.72,21.6],[18.95,21.95]],.12,.127,{sd:2});const k=[[15.46,30.5],[16.55,30.2],[17.3,30.35],[17.35,31.7],[16.45,32.3],[15.35,31.85]];kanstin(k,true,{jenis:1,h:.20,w:.32,bl:1.2});datar(13,0,k,.135)}
// kebun pos jaga di selatan: setapak batako, bidang tanam berbingkai beton pucat, pelat beton di mulut gerbang, tembok putih rendah
{const o=selatan?[[-19.35,22.12],[2.9,22],[4.1,22.5],[4.8,23.5],[4.95,25.5],[5.2,26.8],[5.5,30.1]]:[...a(60,1540,820,1530,890,1560,905,1700,910,1790)],zb=selatan?30.1:31.1,zl=zs+4.2,k=g2.filter(p=>p[1]<(selatan?39:38)),ujung=k[k.length-1];
 datar(8,0,[[-19.45,di(k,-19.45)],...k.filter(p=>p[0]>-19.45),...(selatan?[[6.5,38.8],[6.3,31.2]]:[[8.3,37.9],[7.75,34],[6.9,32]]),...[...o].reverse()],.11,{sd:2});datar(7,0,[[-29.5,di(k,-29.5)],[-19.45,di(k,-19.45)],[-19.42,zl],[-29.5,zl+.3]],.11,{e:()=>[.8,9]});datar(8,0,[[-78,di(k,-77.9)],[-29.5,di(k,-29.5)],[-29.5,di(k,-29.5)+1.3],[-78,di(k,-77.9)+1.3]],.11,{sd:2});
 datar(4,0,[...o,[o[0][0],zb]],.12,{sd:6});kanstin([...o,[o[0][0],zb]],true,{jenis:1,h:.15,w:.11,bl:1.2});kanstin(selatan?[[6.25,30.95],[-6,30.2]]:[[7.6,32.2],[-5.9,31.25]],false,{jenis:1,h:.55,w:.22,bl:2.4,sisi:1})}
datar(4,0,[...tk,[56,-33],[52,-42],[40,-52],[26,-58]],H,{sd:11});garis(13,0,geser(tk.filter(p=>p[0]>39.5&&p[0]<50),-1.05),.42,.11);for(const o of[-.78,-1.32])kanstin(geser(tk.filter(p=>p[0]>39.5&&p[0]<50),o),false,{jenis:1,h:.17,w:.12,bl:1.2,sisi:1});garis(7,2,[[39.95,-31.5],[37.95,-27.3]],.24,0);
// sisi asrama: pelat, selokan hitam, tanaman, tembok rendah, setapak, talang, halaman
datar(7,0,pita(barat,.08,.28),.13,{sd:1});garis(13,0,geser(barat,.50),.46,.05);datar(4,0,pita(barat,.72,1.55),H,{sd:27});kanstin(geser(barat,1.68),false,{jenis:1,h:.42,w:.32,bl:2.4,sisi:-1});datar(4,0,pita(barat,1.84,2.6),H,{sd:29});
kanstin(geser(barat,2.62),false,{jenis:1,h:.15,w:.11,bl:1.2,sisi:-1});datar(8,0,pita(barat,2.66,4.40),.06,{sd:3});kanstin(geser(barat,4.44),false,{jenis:1,h:.15,w:.11,bl:1.2,sisi:-1});datar(4,0,pita(barat,4.48,5.24),.05,{sd:26});kanstin(geser(barat,5.30),false,{jenis:1,h:.18,w:.14,bl:1.2,sisi:-1});
datar(7,0,pita(selat,.08,4.5),.13,{e:()=>[2.4,2.4]});datar(5,1,[...geser(barat,5.3),[-24.6,11.2],[-120,11.6],[-120,-97],[-22.6,-97]],.04,{sd:16});
// lantai hijau di tepi jalan barat dan gang antar asrama
datar(10,0,[[-57.1,10.4],[-24.6,11.1],[-24.2,zg-.05],...[...gt].filter(p=>p[0]<-24.2&&p[0]>-57).reverse(),[-57.1,zg+.3]],.10);datar(10,0,[[-71,10.2],[-60,10.4],[-60,zg+.4],[-71,zg+.75]],.10);datar(8,0,[[-59.9,zg+.45],[-57.2,zg+.35],[-57.1,10.4],[-60,10.4]],.10,{sd:4});
datar(7,0,[[-24.25,13.6],[left[left.length-1][0]-.02,13.6],[-19.42,zg-.6],[-19.62,zg-.32],[-24.25,zg-.06]],.13,{e:()=>[2.4,2.4]});
// halaman upacara dan parkiran kecil di baratnya: lihat plaza.js
// garis putih dan panah kuning yang sudah aus; batako di bawahnya tetap terlihat
[a(298,200,315,372),a(282,738,305,915),a(487,1278,506,1486),a(1270,112,1297,288),a(1206,640,1235,862),b(1310,1090,1445,1372),b(890,692,1075,680)].forEach(l=>garis(11,0,l,.11,0,{pola:pj(sa),sd:1}));
const panah=(x,z,r,lj,rupa=0)=>{const c=Math.cos(r),s=Math.sin(r),f=p=>p.map(([p,q])=>[x+p*c-q*s,z+p*s+q*c]),o={...pj(DR[lj].a,DR[lj].A),e:()=>[0,1],sd:rupa?1:0};if(!rupa){datar(12,0,f([[-.10,-.14],[.60,-.14],[.60,.14],[-.10,.14]]),0,o);datar(12,0,f([[-.58,0],[-.10,-.28],[-.10,.28]]),0,o)}
 else{datar(12,0,f([[-.2,-.13],[1.5,-.13],[1.5,.13],[-.2,.13]]),0,o);datar(12,0,f([[-.75,0],[-.2,-.34],[-.2,.34]]),0,o);if(rupa>1){datar(12,0,f([[.45,.13],[.75,.13],[.35,.85],[.10,.72]]),0,o);datar(12,0,f([[-.12,.62],[.56,.98],[-.02,1.30]]),0,o)}}};
panah(3.3,-16.4,0,1);panah(.8,.3,0,3);panah(19.2,-1.2,1.35,3,2);panah(21.8,-15.4,1.75,3,2);panah(-16.1,-14.4,-1.5,3,2);panah(14.6,16.2,2.6,3,1);panah(3.6,17.7,.05,3,1);panah(24.1,-26.4,2.0,3,2);panah(53.4,-25.3,-.25,3,1);panah(-16.4,-37,-1.55,3,1);
// pelat gelap di halaman asrama
const kotak=(x,z,w,h,r)=>{const c=Math.cos(r),s=Math.sin(r);return[[-w,-h],[w,-h],[w,h],[-w,h]].map(([p,q])=>[x+(p*c-q*s)/2,z+(p*s+q*c)/2])};
datar(8,0,kotak(-26.6,-18.7,1.3,5.7,.05),.075,{sd:5});
if(selatan){tanahAsrama({datar,garis,kanstin});tanahLingkar({datar,kanstin})}
// ---------- lampu galvanis: tapak beton, pelat baut, tiang segi delapan, lengan melengkung
const LM={p:[],n:[],u:[],c:[],i:[]},m4=new T.Matrix4(),tr=(x,y,z,r=0)=>new T.Matrix4().makeRotationY(r).setPosition(x,y,z);
function tambah(g,mx,c,uv=1,rata){if(rata){g=g.toNonIndexed();g.computeVertexNormals()}g.applyMatrix4(mx);const q=LM,o=q.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){q.p.push(P.getX(i),P.getY(i),P.getZ(i));q.n.push(N.getX(i),N.getY(i),N.getZ(i));q.u.push(U.getX(i)*(uv[0]||uv),U.getY(i)*(uv[1]||uv*4));q.c.push(...c)}if(g.index)for(const i of g.index.array)q.i.push(o+i);else for(let i=0;i<P.count;i++)q.i.push(o+i)}
function tapak(x,z,w,h,r,y0=0){const c=.022,q=KT,cs=Math.cos(r),sn=Math.sin(r),f=(a,y,b)=>[x+a*cs+b*sn,y0+y,z-a*sn+b*cs],F=(v,n,uv,ht)=>{const o=q.p.length/3;v.forEach((k,i)=>{const P=f(...k);q.p.push(...P);q.n.push(n[0]*cs+n[2]*sn,n[1],-n[0]*sn+n[2]*cs);q.u.push(...uv[i]);q.k.push(.5,1-ht[i][0]/.085,ht[i][1],1+7/64)});q.i.push(o,o+1,o+2,o,o+2,o+3)},s=w/2,t=s-c;
 F([[-t,h,t],[t,h,t],[t,h,-t],[-t,h,-t]],[0,1,0],[[0,0],[w,0],[w,w],[0,w]],[[0,0],[0,0],[0,0],[0,0]]);
 for(const[nx,nz]of[[0,1],[1,0],[0,-1],[-1,0]]){const p=(a,y,b)=>[a*nz+b*nx,y,-a*nx+b*nz];F([p(-s,0,s),p(s,0,s),p(s,h-c,s),p(-s,h-c,s)],[nx,0,nz],[[0,0],[w,0],[w,h],[0,h]],[[0,-h],[0,-h],[0,-c],[0,-c]]);F([p(-s,h-c,s),p(s,h-c,s),p(t,h,t),p(-t,h,t)],[nx*.7,.7,nz*.7],[[0,h],[w,h],[w-c,h+c],[c,h+c]],[[0,-c],[0,-c],[0,0],[0,0]])}}
const ABU=[.41,.425,.42],GELAP=[.045,.045,.05],PUTIH=[.66,.67,.66],KARAT=[.105,.066,.045],lengan=(titik,rr)=>new T.TubeGeometry(new T.CatmullRomCurve3(titik.map(v=>new T.Vector3(...v))),9,rr,6);
const TAMBAHAN=[[[29.5,-19.3],[2.5]],[[40.2,-23.2],[1.5]],[[43,-28.9],[-1.9]],[[8.2,-74],[1.2]],[[-1.6,-83.9],[-Math.PI/2+.1,Math.PI/2+.1]],[[-11.7,-83],[-Math.PI/2+.1,Math.PI/2+.1]],[[15.8,-83.2],[0]]]; // tiang di rumput segitiga, sisi menara, dan parkiran barat
[...LAMPS(),...TAMBAHAN].forEach(([[x,z],arms],i)=>{const r0=.10+(i%3-1)*.05,hb=.385,atas=arms.length>1?8.2:7;tapak(x,z,.50,hb,r0);
 tambah(new T.BoxGeometry(.36,.022,.36),tr(x,hb+.011,z,r0),[.40,.41,.42]);
 for(let k=0;k<4;k++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([.08,0,0,.172,0,0,.08,.17,0, .08,0,0,.08,.17,0,.172,0,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,.1,0,0,.2,0,0,0,.2,.1,0],2));g.computeVertexNormals();tambah(g,tr(x,hb+.022,z,r0+k*Math.PI/2),[.42,.43,.44]);
  const a=r0+Math.PI/4+k*Math.PI/2;tambah(new T.CylinderGeometry(.012,.012,.05,5),tr(x+Math.cos(a)*.195,hb+.045,z+Math.sin(a)*.195),KARAT);tambah(new T.CylinderGeometry(.024,.024,.020,6),tr(x+Math.cos(a)*.195,hb+.034,z+Math.sin(a)*.195),KARAT)}
 tambah(new T.CylinderGeometry(.056,.094,atas-hb,8,1,true),tr(x,(atas+hb)/2+.01,z,r0),ABU,[1,17],true);
 if(arms.length>1){const utara=i<6?1:0; // baris B dan C: lampu sorot ke utara; baris A dan D: ke selatan
  const rs=arms[utara],rr=arms[1-utara];tambah(lengan([[0,8.1,0],[.10,8.8,0],[.36,9.6,0],[.80,10.2,0],[1.12,10.42,0]],.036),tr(x,0,z,rs),ABU);tambah(new T.BoxGeometry(.44,.07,.38),new T.Matrix4().makeRotationZ(-.16).premultiply(tr(0,10.47,0)).premultiply(tr(x,0,z,rs)).multiply(tr(1.28,.2,0)),GELAP);
  tambah(lengan([[0,8.0,0],[.12,8.6,0],[.42,9.05,0],[.85,9.27,0],[1.1,9.30,0]],.030),tr(x,0,z,rr),ABU);const h=new T.CylinderGeometry(.10,.13,.055,8);h.scale(2.5,1,1);h.translate(1.36,9.31,0);tambah(h,tr(x,0,z,rr),PUTIH)}
 else{tambah(lengan([[0,6.95,0],[.10,7.6,0],[.42,8.2,0],[1.0,8.55,0],[1.62,8.62,0]],.036),tr(x,0,z,arms[0]),ABU);const h=new T.CylinderGeometry(.10,.135,.065,8);h.scale(2.7,1,1);h.translate(1.95,8.62,0);tambah(h,tr(x,0,z,arms[0]),PUTIH)}});
tambah(new T.CylinderGeometry(.035,.055,10,10,1,true),tr(-9.7,5.2,-59.2),[.60,.60,.60]);tambah(new T.SphereGeometry(.07,8,6),tr(-9.7,10.24,-59.2),[.62,.50,.2]);
{const g=new T.CylinderGeometry(.42,.50,.30,20),q=KT,o=q.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){q.p.push(P.getX(i)-9.7,P.getY(i)+.27,P.getZ(i)-59.2);q.n.push(N.getX(i),N.getY(i),N.getZ(i));q.u.push(U.getX(i)*2,U.getY(i)*.4);q.k.push(.5,.2,P.getY(i)-.15,1+9/64)}for(const i of g.index.array)q.i.push(o+i)}
{const f=new T.PlaneGeometry(1.8,1.2,18,10);f.translate(.9,0,0);const P=f.attributes.position,c=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setXYZ(i,x*.72,y-x*.42,Math.sin(x*5+y)*.12*x);c.push(...(y>0?[.62,.02,.03]:[.8,.8,.78]))}f.setAttribute('color',new T.Float32BufferAttribute(c,3));f.computeVertexNormals();const m=new T.Mesh(f,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}));m.position.set(-9.65,9.4,-59.2);m.castShadow=true;m.name='bendera';G.add(m)}
// ---------- galvanis: bercak kristal seng
const galv=(()=>{const w=256,h=256,[c,g]=cv(w,h),im=g.createImageData(w,h),q=(sd,r)=>baku(kabur(kabur(acak(w*h,sd),w,h,r),w,h,r)),a1=q(8,2),a2=q(21,3),a3=q(5,1),a4=q(33,14),r=rng(19),S=Array.from({length:230},()=>{const k=r();return[r()*w,r()*h,k<.30?.10+r()*.10:k<.42?-.07-r()*.05:(r()-.5)*.035]});
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=x+a1[i]*2.6,Y=y+a2[i]*3.2;let b=1e9,v=0;for(const s of S){let dx=Math.abs(X-s[0]),dy=Math.abs(Y-s[1]);if(dx>w/2)dx=w-dx;if(dy>h/2)dy=h-dy;const d=dx*dx+dy*dy*.8;if(d<b){b=d;v=s[2]}}v=186*(1+v*.24*(1+.35*a4[i])+.040*a4[i]+.022*a3[i]);im.data[i*4]=v*.97;im.data[i*4+1]=v;im.data[i*4+2]=v*1.015;im.data[i*4+3]=255}g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t})();
// ---------- bahan dan mesh
const uni={tS:{value:tS},tM:{value:tM},uM:{value:new T.Vector4(X0,Z0,SX,SZ)},uG:{value:new T.Vector2(Math.floor(21.75/.35),3)}},F32=(a,n)=>new T.Float32BufferAttribute(a,n);
const BL=pasang(new T.MeshStandardMaterial({roughness:1,metalness:0,side:T.DoubleSide}),VERT_DEK,VERT_ISI,FRAG_DEK,FRAG_ISI,'#include <normal_fragment_maps>\nnormal=normalize(normal-vTg*nr.x-vBt*nr.y);',uni,'tultlahan'),BK=pasang(new T.MeshStandardMaterial({roughness:1,metalness:0}),KV_DEK,KV_ISI,KF_DEK,KF_ISI,NORMAL_KANSTIN,uni,'tultkanstin');
const susun=H=>{{DT.sort((p,q)=>p.lp-q.lp);const pos=[],nor=[],s=[],t=[],ix=[];for(const d of DT){const o=pos.length/3;for(const v of d.v){pos.push(v[0],v[1]||TG[d.lp],v[2]);nor.push(0,1,0);s.push(v[3],v[4],v[5],v[6]);t.push(v[7],v[8],v[9],v[10])}for(const f of d.f)ix.push(o+f[0],o+f[1],o+f[2])}
 const g=new T.BufferGeometry();g.setAttribute('position',F32(pos,3));g.setAttribute('normal',F32(nor,3));g.setAttribute('aS',F32(s,4));g.setAttribute('aT',F32(t,4));g.setIndex(ix);
 const m=new T.Mesh(g,BL);m.name='lahan';m.receiveShadow=true;m.userData.tex=[tS,tM];H.add(m)}
if(KT.i.length){const g=new T.BufferGeometry();g.setAttribute('position',F32(KT.p,3));g.setAttribute('normal',F32(KT.n,3));g.setAttribute('uv',F32(KT.u,2));g.setAttribute('aK',F32(KT.k,4));g.setIndex(KT.i);const m=new T.Mesh(g,BK);m.name='kanstin';m.castShadow=m.receiveShadow=true;H.add(m)}return H};susun(G);
// lantai daerah lain: bahan yang sama, jaring sendiri. isi({datar,garis,kanstin,smooth})
G.userData.lantai=isi=>{const a=DT,b=KT;DT=[];KT={p:[],n:[],u:[],k:[],i:[]};try{isi({datar,garis,kanstin,smooth});return susun(new T.Group())}finally{DT=a;KT=b}};
{const g=new T.BufferGeometry();g.setAttribute('position',F32(LM.p,3));g.setAttribute('normal',F32(LM.n,3));g.setAttribute('uv',F32(LM.u,2));g.setAttribute('color',F32(LM.c,3));g.setIndex(LM.i);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:galv,vertexColors:true,metalness:.35,roughness:.6,side:T.DoubleSide}));m.name='lampu';m.castShadow=m.receiveShadow=true;G.add(m)}
return G}
export const LAMPS=()=>{const D=-Math.PI/2+.1,U=Math.PI/2+.1;return[[[-7.2,-7.4],[D,U]],[[2.3,-8.5],[D,U]],[[11.7,-9.6],[D,U]],[[-7.1,9.75],[D,U]],[[1.85,8.75],[D,U]],[[9.9,7.9],[D,U]],[a(1197,968)[0],[0]],[[17.8,-9.3],[0]],[a(275,560)[0],[Math.PI]],[a(275,1066)[0],[Math.PI]],[b(424,1028)[0],[D,U]],[b(650,998)[0],[D,U]],[b(900,975)[0],[D,U]],[b(430,1450)[0],[D,U]],[b(705,1422)[0],[D,U]],[b(985,1392)[0],[D,U]],[b(255,1035)[0],[Math.PI]],[b(248,1470)[0],[Math.PI]],[b(1140,1330)[0],[0]],[b(1035,985)[0],[0]],[b(1285,1060)[0],[-.6]],[b(1165,890)[0],[2.6]]]};
