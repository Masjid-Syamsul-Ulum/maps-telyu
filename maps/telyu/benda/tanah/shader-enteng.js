// Tanah dan kanstin untuk mutu "Super ringan": satu foto, satu derau lebar, dan peta besar. Tanpa kemiringan foto, celah,
// daun gugur, dan tambalan. Warna dasarnya rata-rata yang di shader-datar.js dan shader-kanstin.js. Dipasang susun.js.
export const FRAG_ENTENG_DEK = `#include <common>
uniform highp sampler2DArray tS;uniform sampler2D tM;uniform vec4 uM;
flat varying vec2 vK;varying vec4 vU;varying vec2 vW;`;
export const FRAG_ENTENG = `
{int K=int(vK.x+.5);float sd=vK.y,l=11.;vec2 P=vU.xy,E=vU.zw,z=vec2(2.3),mu=(vW-uM.xy)/uM.zw;vec3 C=vec3(.178,.163,.139);
vec4 mc=vec4(1.,.5,.4,.5);if(all(lessThan(abs(mu-.5),vec2(.497))))mc=texture2D(tM,mu);
if(K<=1||K==9||K>=11&&K<=12){l=1.;z=vec2(2.52);C=vec3(.140,.124,.099);if(K==9)C=vec3(.165,.150,.120);else if(K==11)C=vec3(.47,.455,.42);
  else if(K==12)C=vec3(.31,.235,.085);}
else if(K==2){l=3.;z=vec2(1.4,1.3256);C=mix(vec3(.150,.127,.097),vec3(.100,.080,.055),mc.b*.42);if(E.x<.215)C=vec3(.170,.137,.103);}
else if(K==3){z=vec2(.9);C=vec3(.135,.075,.058);}
else if(K==4){float kb=sd>39.?1.:0.;sd-=28.*kb;l=5.;z=vec2(1.7);C=mix(vec3(.180,.116,.066),vec3(.33,.245,.150),clamp(mc.b*1.2-.10,0.,1.));
  C=mix(C,vec3(.110,.118,.043),.75*smoothstep(.10,.55,sd/32.-.10))*mix(vec3(1.),vec3(1.,1.05,.76),smoothstep(6.,9.,sd))*max(.34,
  .84-.34*smoothstep(3.,9.,sd)-.030*max(0.,sd-9.))*mix(vec3(1.),vec3(.50,.52,.46),kb);}
else if(K==5){l=7.;z=vec2(2.5);C=sd>14.?vec3(.092,.102,.038):vec3(.100,.116,.036);}
else if(K==6){l=9.;z=vec2(1.9);C=vec3(.112,.101,.086)*(1.+.45*sd);}
else if(K==8){C=sd==6.?vec3(.189,.114,.082):vec3(.143,.127,.105);}
else if(K==10){l=13.;z=vec2(3.1);C=vec3(.115,.142,.087);}
else if(K==13)C=vec3(.030,.025,.019);
else if(K>=14)C=vec3(.080);
vec4 t=texture(tS,vec3(P/z,l)),d=texture(tS,vec3(vW/17.,0.));vec3 f=4.*t.rgb*t.rgb;C*=mix(vec3(dot(f,vec3(.333))),f,.7)*(.70+.60*d.a);
if(K==7&&E.x>0.){vec2 g=abs(fract(P/E.xy)-.5)*E.xy,j=E.xy*.5-g;C*=1.-.5*smoothstep(.02,.0,min(j.x,j.y));}
if(K==9){vec2 q=P/vec2(2.96,3.125),g=abs(fract(q)-.5)*vec2(2.96,3.125),j=vec2(1.48,1.5625)-g;C=mix(C,vec3(.215,.165,.140),step(min(j.x,j.y),.125));}
if(K!=4&&K!=5&&K!=13)C*=mix(1.,mc.g*2.,.7)*mix(.78,1.,smoothstep(.06,.30,mc.r*1.25));
diffuseColor.rgb=C*1.12;}`;
export const KF_ENTENG_DEK = `#include <common>
uniform highp sampler2DArray tS;flat varying float vJ;varying vec4 vP;varying vec2 vQ;varying vec3 vW;`;
export const KF_ENTENG = `
{vec4 d=texture(tS,vec3(vQ/2.3,0.));float b=floor(vP.x),fr=vP.x-b;vec3 C=vJ<.5?(mod(b,2.)>.5?vec3(.66,.645,.60):vec3(.026)):vec3(.38,.34,.28);
  C*=.75+.5*d.a;
if(vJ<1.5)C*=1.-.6*smoothstep(.02,.008,min(fr,1.-fr));C=mix(C,vec3(.105,.080,.056),smoothstep(.05,.0,vW.y)*.6);diffuseColor.rgb=C;}`;
export const pasangEnteng = (m, vd, vi, fd, fi, uni, key) => {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', vd).replace('#include <project_vertex>', vi);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', fd).replace('#include <map_fragment>', fi);
  };
  m.customProgramCacheKey = () => key;
  return m;
};
