// Mobil-mobil lain di parkiran TULT. Bentuk rancangan sendiri (cars.glb dibuat oleh gen.py), tanpa merek dan tanpa tulisan.
// Letak, arah, jenis, dan warna dibaca dari rekaman drone (penerbangan yang sama dengan mobil pemakai).
// Pakai: W.add(cars(T,{aniso,gltf})) dengan gltf dari cars.glb (bentuk lengkap) atau mobil-ringan.bin (lihat index.js).
// PARKED: x,z pusat mobil di koordinat peta; angle = rotasi Y (hidung ke (sin a, cos a)); length,width meter. Petak mobil pemakai (11.85,4.6) dan petak di sebelahnya kosong.
const D=Math.PI/180;
// warna sRGB, logam, kasar, lapis bening
export const CAT={putih:[.765,.77,.765,0,.38,1],hitam:[.020,.023,.030,0,.35,1],perak:[.66,.675,.70,.75,.36,1],perakmuda:[.76,.77,.785,.6,.36,1],abu:[.24,.25,.27,.6,.38,1],marun:[.36,.025,.06,.35,.36,1],toska:[.49,.74,.73,0,.55,.5]};
// [tipe, x, z, arah derajat, warna, skala lebar, tinggi, panjang, {atap, rel, debu, kusam, y}]
const DATA=[
['mpv',-3.1,-11.2,-174,'hitam',1,.965,1,{rel:1,debu:.35}],
['suv',1.2,-11.8,-174,'abu',.98,1.05,1.02,{debu:.5}],
['hatch',6.6,-11.55,-174,'putih',1,1,1.01,{debu:.4}],
['mpv',9.08,-11.75,-174,'marun',.99,.965,.98,{debu:.45}],
['suv',8.87,-6.35,8,'hitam',1,1,1,{debu:.3}],
['mpv',11.25,-22.75,6,'perak',1,.95,1.02,{debu:.5}],
['hatch',13.57,-22.83,6,'abu',1,1,1,{debu:.45}],
['mpv',11.2,-27.7,-173.5,'putih',1,.97,.99,{debu:.35}],
['sedan',15.95,-28.35,-173.5,'abu',1.02,1.04,.955,{debu:.4}],
['suv',-5.3,-26.45,-173.5,'putih',.955,.965,.94,{debu:.5}],
['suv',1.95,-26.95,-173.5,'hitam',1,1,1,{debu:.55}],
['suv',12.12,-37.75,6.3,'hitam',1.04,1.10,1.10,{debu:.4}],
['suv',-.73,-41.65,-173.6,'hitam',.98,1.03,1.02,{debu:.35}],
['sedan',1.73,-42.15,-173.6,'perakmuda',1,1,1,{debu:.45}],
['hatch',4.07,-42.4,-173.6,'putih',.995,1.01,.975,{debu:.5}],
['klasik',6.44,-42.55,-173.6,'toska',1.01,1,1,{debu:.7,kusam:1}],
// tiga mobil di halaman tanah di belakang pagar
['hatch',41.9,-10.2,-165,'putih',1.02,1.05,1.03,{atap:'hitam',debu:.9,y:-.14}],
['mpv',44.4,-10.8,-165,'putih',1,.96,1,{debu:.9,y:-.14}],
['hatch',46.8,-11.55,-169,'putih',1,1,1,{debu:.9,y:-.14}]];
const UK={hatch:[3.90,1.69],suv:[4.32,1.79],mpv:[4.30,1.70],sedan:[4.43,1.71],klasik:[4.19,1.60]};
export const PARKED=DATA.map(([type,x,z,a,warna,sx,sy,sz,o])=>({x,z,angle:+(a*D).toFixed(4),length:+(UK[type][0]*sz).toFixed(2),width:+(UK[type][1]*sx).toFixed(2),type,warna,skala:[sx,sy,sz],...o}));

function bahanMobil(T,pohon){
const vk=`attribute vec4 _warna;attribute vec4 _sifat;attribute vec3 cat;attribute vec3 cat2;attribute vec4 cat3;attribute vec2 cat4;
varying vec4 vW;varying vec4 vS;varying vec4 vL;varying vec3 vK;
`,vi=`#include <begin_vertex>
{float a=_warna.a;vW=vec4(pow(_warna.rgb,vec3(2.2)),a);vS=_sifat;
#ifdef BODI
if(a>.6){vW=vec4(a>.9?cat:cat3.rgb,1.);vS.xyz=vec3(cat2.y,cat2.x,cat2.z);}else if(a>.4){float d=length((modelViewMatrix*instanceMatrix*vec4(position,1.)).xyz),k=clamp(4.6*projectionMatrix[1][1]/d,0.,1.);vW=mix(vec4(cat,1.),vec4(max(vW.rgb,cat*.16),0.),k)/*celah pintu: bayangan, bukan garis hitam*/;vS.xyz=mix(vec3(cat2.y,cat2.x,cat2.z),vS.xyz,k);}
else{vW.a=0.;if(a>.2&&cat3.w<.5)transformed=vec3(0.,.6,0.);}
#endif
vL=vec4(position,normal.y);vK=vec3(cat4,instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);}`,
fk=`varying vec4 vW;varying vec4 vS;varying vec4 vL;varying vec3 vK;uniform float uPohon;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float garisPohon(vec3 r,float am){float a=atan(r.z,r.x),h=.17+.06*sin(a*3.+.6)+.03*sin(a*7.+2.);float k=smoothstep(h+.11,h-.11,r.y)*smoothstep(-.08,.04,r.y)*.62;
vec2 q=r.xz/(max(r.y,.0)+.35);float t=smoothstep(.50,.62,ns(q*2.1+7.)*.62+ns(q*6.3)*.25+ns(q*17.)*.13)*smoothstep(.05,.2,r.y)*smoothstep(1.,.80,r.y)*am;return 1.-uPohon*max(k,t);}
`,ao=`{float ao=vS.w;reflectedLight.indirectDiffuse*=ao;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=mix(ao,1.,.25);
#endif
#ifdef RE_IndirectSpecular
reflectedLight.indirectSpecular*=computeSpecularOcclusion(saturate(dot(geometryNormal,geometryViewDir)),ao,material.roughness);
#endif
}`,cermin=`#include <lights_fragment_maps>
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
{float gp=garisPohon(inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),AMP);radiance*=gp;
#ifdef USE_CLEARCOAT
clearcoatRadiance*=gp;
#endif
}
#endif`;
const bodi=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.4,metalness:0,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide});bodi.name='mobil_bodi';
bodi.onBeforeCompile=s=>{s.uniforms.uPohon=pohon;s.vertexShader='#define BODI\n'+vk+s.vertexShader.replace('#include <begin_vertex>',vi);
 s.fragmentShader=fk+s.fragmentShader
 .replace('#include <color_fragment>',`bool dalam=!gl_FrontFacing&&abs(dot(normalize(vNormal),normalize(vViewPosition)))>.16;
float tb=ns(vL.zy*5.+vK.z)*.6+ns(vL.zy*17.+vK.z)*.4,db=vK.x*(smoothstep(.56,.12,vL.y+tb*.22-.08)*.42+.035*tb+.03*smoothstep(.6,1.,vL.w));db*=mix(.55,1.,vW.a);
float ks=0.;if(vK.y>.5&&vW.a>.5){vec2 q=vL.xz;float e=ns(q*2.3)*.6+ns(q*7.)*.3+ns(q*23.)*.1;ks=smoothstep(.55,.92,vL.w)*(smoothstep(.50,.98,vL.z+(e-.5)*.7)+smoothstep(-1.30,-1.62,vL.z+(e-.5)*.4))*(.80+.35*e);ks=min(ks,.96);}
diffuseColor.rgb=vW.rgb*mix(1.,mix(.62,1.08,abs(dot(normalize(vNormal),normalize(vViewPosition)))),vS.y*vW.a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.205,.20)*(.75+.5*ns(vL.xz*3.1)),ks);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.165,.135,.098),db);if(dalam)diffuseColor.rgb=vec3(.012);`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=dalam?1.:mix(mix(vS.x,.85,ks),.9,db);')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=dalam?0.:vS.y*(1.-ks)*(1.-db);')
 .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=dalam?0.:vS.z*(1.-ks)*(1.-db*.8);material.clearcoatF0=vec3(.06);if(vW.a>.5){material.specularColor=mix(vec3(.012),diffuseColor.rgb,metalnessFactor);material.specularF90=mix(.25,1.,metalnessFactor);}')
 .replace('#include <lights_fragment_maps>',cermin.replace('AMP','mix(1.05,.30,smoothstep(.02,.30,diffuseColor.g))').replace('clearcoatRadiance*=gp','clearcoatRadiance*=gp*mix(.45,1.,smoothstep(.02,.25,diffuseColor.g))')).replace('#include <aomap_fragment>',ao)};
// kaca: pantulan langit menaikkan kepekatan, supaya kaca gelap tetap memantul
const kaca=new T.MeshStandardMaterial({color:0xffffff,roughness:.03,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});kaca.name='mobil_kaca';
kaca.onBeforeCompile=s=>{s.uniforms.uPohon=pohon;s.vertexShader=vk+s.vertexShader.replace('#include <begin_vertex>',vi);
 s.fragmentShader=fk+s.fragmentShader
 .replace('#include <color_fragment>','diffuseColor=vW;float dk=vK.x*.10*(.4+ns(vL.zy*4.+vK.z)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.22),dk);diffuseColor.a=mix(diffuseColor.a,1.,dk*.6);')
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=vS.x+dk*.25;')
 .replace('#include <lights_fragment_maps>',cermin.replace('AMP','.55'))
 .replace('#include <opaque_fragment>',`if(gl_FrontFacing){vec3 rk=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);totalSpecular*=vS.y*10.*vec3(.93,1.03,1.01)*mix(.50,1.45,smoothstep(.22,.78,ns(rk.xz*2.3+vK.z*3.)*.8+ns(rk.xz*6.+vK.z)*.2));totalSpecular/=1.+totalSpecular*.45;float sp=clamp(max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b)),0.,1.),a2=1.-(1.-diffuseColor.a)*(1.-sp);outgoingLight=(totalDiffuse*diffuseColor.a+totalSpecular)/max(a2,.001);diffuseColor.a=a2;}else outgoingLight=totalDiffuse;
#include <opaque_fragment>`)};
return{bodi,kaca}}

// bayangan sentuh: satu tekstur gambar sendiri, satu InstancedMesh untuk semua mobil
function bayanganSentuh(T,L){const W=64,H=128,d=new Uint8Array(W*H*4),sd=(x,y,a,b,r)=>{const u=Math.abs(x)-a+r,v=Math.abs(y)-b+r;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-r},st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=((i+.5)/W*2-1)*1.25,y=((j+.5)/H*2-1)*2.65,s=sd(x,y,.86,2.12,.30);let a=.80*Math.pow(1-st(-.42,.36,s),1.15)+.10*st(.05,-.35,s);
  for(const wy of[1.33,-1.33])for(const wx of[.75,-.75])a=Math.max(a,.9*Math.exp(-(((x-wx)/.15)**2+((y-wy)/.24)**2)));d[(j*W+i)*4+3]=Math.min(255,a*255)|0}
 const t=new T.DataTexture(d,W,H);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 const g=new T.PlaneGeometry(2.5,5.3);g.rotateX(-Math.PI/2);const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:t,color:0x0b0907,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),L.length),o=new T.Object3D();
 L.forEach((c,i)=>{o.position.set(c.x,(c.y||0)+.012,c.z);o.rotation.set(0,c.angle,0);o.scale.set(c.width/1.72,1,c.length/4.3);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.name='mobil_bayangan';m.renderOrder=-1;m.computeBoundingSphere();return m}

export function cars(T,{aniso=4,gltf,env,daftar=PARKED}={}){
const G=new T.Group(),pohon={value:1},M=bahanMobil(T,pohon),geo={},o=new T.Object3D();G.name='mobil';
const siapkan=(gltf,geo)=>gltf.scene.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone(),p=g.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){q[i*3]=p.getX(i)/8192;q[i*3+1]=p.getY(i)/8192;q[i*3+2]=p.getZ(i)/8192}g.setAttribute('position',new T.BufferAttribute(q,3));g.computeBoundingSphere();g.computeBoundingBox();geo[m.name]=g});siapkan(gltf,geo);
// bentuk lengkap yang datang belakangan: [[mesh terpasang, geometri baru], ...]
// Isi atribut warna dikembalikan dulu ke urutan asal, karena jarak.js mengurutkannya ulang menurut kamera; atributnya sendiri tetap yang terpasang, karena itu yang terus diisi jarak.js. Mesh tingkat jauh buatan jarak.js diurus D.ganti.
const asal=[];G.userData.lengkapi=gltf=>{const b={},o=[];siapkan(gltf,b);for(const[m,nm,A]of asal){const g=b[nm];if(!g)continue;A.forEach((a,k)=>{const n='cat'+(k?k+1:''),t=m.geometry.attributes[n];t.array.set(a);g.setAttribute(n,t)});o.push([m,g])}return o};
// tiap mesh punya larik warnanya sendiri: bodi dan kaca diurutkan terpisah, kalau lariknya sama warnanya saling tertukar
const pasangCat=(g,A)=>A.forEach((a,k)=>g.setAttribute('cat'+(k?k+1:''),new T.InstancedBufferAttribute(a.slice(),[3,3,4,2][k])));
for(const t of new Set(daftar.map(d=>d.type))){const L=daftar.filter(d=>d.type===t),n=L.length,A=[3,3,4,2].map(k=>new Float32Array(n*k));
 L.forEach((d,i)=>{const c=typeof d.warna==='string'?CAT[d.warna]:d.warna,a=d.atap?CAT[d.atap]:c;for(let k=0;k<3;k++){A[0][i*3+k]=c[k]**2.2;A[1][i*3+k]=c[3+k];A[2][i*4+k]=a[k]**2.2}A[2][i*4+3]=d.rel?1:0;A[3][i*2]=d.debu??.4;A[3][i*2+1]=d.kusam||0});
 for(const[nm,mt]of[[t,M.bodi],[t+'_kaca',M.kaca]]){const g=geo[nm];pasangCat(g,A);
  const I=new T.InstancedMesh(g,mt,n);L.forEach((d,i)=>{o.position.set(d.x,d.y||0,d.z);o.rotation.set(0,d.angle,0);o.scale.set(...(d.skala||[1,1,1]));o.updateMatrix();I.setMatrixAt(i,o.matrix)});
  I.name='mobil_'+nm;I.castShadow=mt===M.bodi;I.receiveShadow=mt===M.bodi;I.computeBoundingSphere();G.add(I);asal.push([I,nm,A])}}
G.add(bayanganSentuh(T,daftar));
// pantulan lingkungan sendiri (misalnya hasil CubeCamera halaman) boleh dipasang belakangan
G.userData.pasangEnv=(tex,kuat=1.3,pohonan=0)=>{for(const m of[M.bodi,M.kaca]){if(!m.envMap!==!tex)m.needsUpdate=true;m.envMap=tex;m.envMapIntensity=kuat}pohon.value=pohonan};if(env)G.userData.pasangEnv(env);
return G}
