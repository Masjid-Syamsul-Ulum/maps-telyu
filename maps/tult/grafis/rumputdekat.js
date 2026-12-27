// Rumput di permukaan tanah, dihitung (tanpa gambar): rumpun yang benar-benar punya tinggi waktu dilihat miring, helai setajam titik layar, semanggi,
// helai kering, bunga kecil, dan daun gugur. Dipakai ground.js (halaman kampus) dan nyata.js (kebun di sekitarnya), hanya di mutu Tinggi dan Ultra.
//   rumputDekat(C, p, V, px, gundul)   C warna yang diubah, p letak (m), V arah pandang di dunia, px lebar titik layar di tanah (m), gundul 0..1 = tanah terbuka
import { SURYA } from './inti.js';
const n = Math.hypot(SURYA[0], SURYA[2]);
export const GLSL_RUMPUT = `
float rdH(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float rdN(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(rdH(i),rdH(i+vec2(1.,0.)),f.x),mix(rdH(i+vec2(0.,1.)),rdH(i+1.),f.x),f.y);}
// rumpun: dua ukuran bertetangga dicampur menurut jauhnya, jadi rincinya selalu sekitar tiga titik layar dan tidak pernah meloncat
float rdR(vec2 p,float s,float f){return mix(rdN(mat2(.8,.6,-.6,.8)*p/s),rdN(mat2(.6,.8,-.8,.6)*p/(s*2.)+7.),f)*.62+rdN(p/(s*4.3)+19.)*.38;}
void rumputDekat(inout vec3 C,vec2 p,vec3 V,float px,float gundul){
 float k=1.-smoothstep(.16,.42,px);if(k<=0.)return;
 float lv=log2(max(px*1.9,.030)/.030),li=floor(lv),f=lv-li,s=.030*exp2(li),w=s*(1.+f),hd=1.-gundul;
 // paralaks: menembus lapisan setinggi rumput dari atas, berhenti di rumpun pertama yang kena
 float tg=min(w*1.15,.13)*(.35+.65*hd);vec2 g=V.xz/max(-V.y,.16)*tg;float t=1.,F=0.;
 for(int i=0;i<4;i++){F=rdR(p-g*t,s,f);if(F>t)break;t-=.24;}
 vec2 q=p-g*max(t,0.);
 float sl=rdR(q+vec2(${(SURYA[0] / n).toFixed(4)},${(SURYA[2] / n).toFixed(4)})*w*.55,s,f),l=clamp((F-sl)*2.2,-1.,1.);
 float a1=rdN(q/.47+3.),a2=rdN(q/1.9+41.),a3=rdN(q/6.3+11.);
 float ls=dot(C,vec3(.3,.6,.1)),dk=1.-smoothstep(.02,.07,px);vec3 D=C*mix(1.,pow(clamp(.125/max(ls,.01),.4,2.2),.55),dk*hd);ls=dot(D,vec3(.3,.6,.1)); // dari dekat belang foto jeraminya diratakan, yang tampak helainya
 // warna per rumpun: hijau segar, hijau tua, dan yang mengering
 D=mix(D,vec3(.86,1.12,.38)*ls*1.06,hd*.50*smoothstep(.40,.75,a2*.6+a1*.4));
 D=mix(D,vec3(1.30,1.08,.62)*ls*1.02,hd*.55*smoothstep(.55,.80,(1.-a2)*.45+a3*.30+(1.-a1)*.25));
 float sg=smoothstep(.60,.70,rdN(q/2.7+77.)*.65+a1*.35)*hd;D=mix(D,vec3(.74,1.10,.40)*ls*.86,sg*mix(.18,.55,dk)); // tambalan semanggi: lebih tua dan rapat
 D*=mix(1.,mix((.74+.52*smoothstep(.12,.88,F))*(1.+.22*l),(.76+.42*smoothstep(.12,.88,F))*(1.+.20*l),dk),mix(.42,1.,hd)*mix(1.,.62,smoothstep(.03,.14,px)));
 // helai: tiga arah bersilangan, lebarnya mengikuti titik layar
 float hk=(1.-smoothstep(.010,.040,px));if(hk>0.){float b=max(.0042,px*1.15),L=b*mix(9.,4.,sg),h=0.,u=0.;vec2 bl=(vec2(rdN(q/.31),rdN(q/.31+9.))-.5)*.16;
  for(int i=0;i<3;i++){float a=float(i)*1.05+.4;vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*(q+bl)/vec2(b,L);r.y+=rdH(vec2(floor(r.x),float(i)))*7.;float e=rdH(floor(r)+float(i)*31.),c=1.-abs(fract(r.x)*2.-1.),y=c*(.45+.55*e)*(1.-.6*abs(fract(r.y)*2.-1.));if(y>h){h=y;u=e;}}
  D*=mix(1.,.70+.80*smoothstep(.05,.75,h),hk*.85*mix(.45,1.,hd));D=mix(D,vec3(1.62,1.30,.72)*dot(D,vec3(.3,.6,.1)),hk*step(.80,fract(u*17.3))*.75*smoothstep(.25,.5,h));}
 // bunga kecil putih dan kuning, dan daun gugur yang tergeletak
 {vec2 z=q/.19,o=floor(z);float h=rdH(o+5.);if(h<.10*smoothstep(.42,.70,a2)*hd&&px<.03){vec2 e=(fract(z)-.5-(vec2(rdH(o+17.),rdH(o+23.))-.5)*.7)*.19;D=mix(D,h*97.-floor(h*97.)<.7?vec3(.55,.55,.48):vec3(.55,.40,.05),(1.-smoothstep(.006,.011+px*.5,length(e)))*min(1.,.02/max(px,.004)));}}
 {vec2 z=q/.42+.3,o=floor(z);float h=rdH(o+61.);if(h<.05+.20*smoothstep(.55,.85,a3)){float a=h*61.,cs=cos(a),sn=sin(a);vec2 e=(fract(z)-.5-(vec2(rdH(o+71.),rdH(o+83.))-.5)*.6)*.42;e=mat2(cs,sn,-sn,cs)*e;float r=.030+.030*fract(h*331.),d=abs(e.y)-r*.42*(1.-e.x*e.x/(r*r));D=mix(D,mix(vec3(.17,.105,.050),vec3(.36,.26,.13),fract(h*523.))*(e.y>0.?1.15:.8),step(abs(e.x),r)*(1.-smoothstep(-px*.4,px*.6+.001,d))*min(1.,.045/max(px,.01)));}}
 C=mix(C,D,k);}
`;
