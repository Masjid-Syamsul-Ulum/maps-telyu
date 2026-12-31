// Mobil-mobil lain di parkiran TULT. Bentuk rancangan sendiri (data/mobil/mobil.glb dibuat oleh gen.py), tanpa merek dan tanpa tulisan.
// Letak, arah, jenis, dan warna dibaca dari rekaman drone (penerbangan yang sama dengan mobil pemakai).
// Pakai: W.add(cars(T,{aniso,gltf})) dengan gltf dari data/mobil/mobil.glb (bentuk lengkap) atau data/mobil/mobil-ringan.bin (lihat index.js).
// PARKED: x,z pusat mobil di koordinat peta; angle = rotasi Y (hidung ke (sin a, cos a)); length,width meter. Petak
// mobil pemakai (11.85,4.6) dan petak di sebelahnya kosong.
// Hanya sebagian mobil di rekaman yang dipasang, supaya gambarnya ringan.
import { KENDARAAN } from './kendaraan.js';
const D = Math.PI / 180;
// warna sRGB, logam, kasar, lapis bening
export const CAT = {
  putih: [0.765, 0.77, 0.765, 0, 0.38, 1],
  hitam: [0.05, 0.053, 0.06, 0, 0.35, 1],
  perak: [0.665, 0.675, 0.69, 0.75, 0.36, 1],
  perakmuda: [0.76, 0.77, 0.785, 0.6, 0.36, 1],
  abu: [0.24, 0.25, 0.27, 0.6, 0.38, 1],
  marun: [0.3, 0.014, 0.045, 0.35, 0.36, 1],
  toska: [0.49, 0.74, 0.73, 0, 0.55, 0.5],
};
// [tipe, x, z, arah derajat, warna, skala lebar, tinggi, panjang, {atap, rel, debu, kusam, y}]
const DATA = [
  ['mpv', 9.08, -11.75, -174, 'marun', 0.99, 0.965, 0.98, { debu: 0.45 }],
  ['suv', 8.87, -6.35, 8, 'hitam', 1, 1, 1, { debu: 0.3 }],
  ['hatch', 13.57, -22.83, 6, 'abu', 1, 1, 1, { debu: 0.45 }],
  ['mpv', 11.2, -27.7, -173.5, 'putih', 1, 0.97, 0.99, { debu: 0.35 }],
  ['suv', -5.3, -26.45, -173.5, 'putih', 0.955, 0.965, 0.94, { debu: 0.5 }],
  ['sedan', 1.73, -42.15, -173.6, 'perakmuda', 1, 1, 1, { debu: 0.45 }],
  ['klasik', 6.44, -42.55, -173.6, 'toska', 1.01, 1, 1, { debu: 0.7, kusam: 1 }],
];
const UK = { hatch: [3.9, 1.69], suv: [4.32, 1.79], mpv: [4.3, 1.7], sedan: [4.43, 1.71], klasik: [4.19, 1.6] };
export const PARKED = DATA.map(([type, x, z, a, warna, sx, sy, sz, o]) => ({
  x,
  z,
  angle: +(a * D).toFixed(4),
  length: +(UK[type][0] * sz).toFixed(2),
  width: +(UK[type][1] * sx).toFixed(2),
  type,
  warna,
  skala: [sx, sy, sz],
  ...o,
}));

// tulisan pelat: huruf 5 x 7 titik yang dilembutkan, nomor diawali 0 supaya tidak pernah sama dengan pelat sungguhan. Isi: D 0nnn TLU
const HURUF = [
  '01110 10001 10011 10101 11001 10001 01110',
  '00100 01100 00100 00100 00100 00100 01110',
  '01110 10001 00001 00110 01000 10000 11111',
  '11110 00001 00001 01110 00001 00001 11110',
  '00010 00110 01010 10010 11111 00010 00010',
  '11111 10000 11110 00001 00001 10001 01110',
  '00110 01000 10000 11110 10001 10001 01110',
  '11111 00001 00010 00100 01000 01000 01000',
  '01110 10001 10001 01110 10001 10001 01110',
  '01110 10001 10001 01111 00001 00010 01100',
  '11110 10001 10001 10001 10001 10001 11110',
  '11111 00100 00100 00100 00100 00100 00100',
  '10000 10000 10000 10000 10000 10000 11111',
  '10001 10001 10001 10001 10001 10001 01110',
].map(h => {
  const b = h
    .split(' ')
    .reverse()
    .map(v => parseInt([...v].reverse().join(''), 2));
  return [b[0] | (b[1] << 5) | (b[2] << 10) | (b[3] << 15), b[4] | (b[5] << 5) | (b[6] << 10)];
});
function bahanMobil(T, pohon) {
  const vk = `attribute vec4 _warna;
    attribute vec4 _sifat;
    attribute vec3 cat;
    attribute vec3 cat2;
    attribute vec4 cat3;
    attribute vec2 cat4;
    varying vec4 vW;
    varying vec4 vS;
    varying vec4 vL;
    varying vec3 vK;
`,
    vi = `#include <begin_vertex>
      {
        float a=_warna.a;
        vW=vec4(pow(_warna.rgb,vec3(2.2)),a);
        vS=_sifat;
#ifdef BODI
        if(a>.6){
          vW=vec4(a>.9?cat:cat3.rgb,1.);
          vS.xyz=vec3(cat2.y,cat2.x,cat2.z);
        }
        else if(a>.4){
          float d=length((modelViewMatrix*instanceMatrix*vec4(position,1.)).xyz),k=clamp(4.6*projectionMatrix[1][1]/d,
            0.,1.);
          vW=mix(vec4(cat,1.),vec4(max(vW.rgb,cat*.16),0.),k)/*celah pintu: bayangan, bukan garis hitam*/;
          vS.xyz=mix(vec3(cat2.y,cat2.x,cat2.z),vS.xyz,k);
        }
        else{
          vW.a=0.;
          if(a>.2&&cat3.w<.5)transformed=vec3(0.,.6,0.);
        }
#endif
        vL=vec4(position,normal.y);
        vK=vec3(cat4.x,mod(cat4.y,2.),floor(cat4.y*.5)*.25-100.);
        /*benih tetap per mobil: kotorannya tidak berganti waktu mobilnya terdorong*/
        if(_warna.r>.4&&_warna.g<.1){
          vW.rgb*=.36;
          vK.x-=.16;
        }
        /*mika merah*/
#ifdef BODI
        if(a<.1){
          if(abs(_sifat.x-.859)<.004){
            vW.rgb=vec3(.070,.068,.064);
            vK.y=-1.;
          }
          /*karet ban: abu gelap, bukan hitam mati*/else if(a>.04){
            vK.y=2.+_sifat.y;
            vS=vec4(.42,_sifat.z,0.,_sifat.w);
          }
          /*pelat: vK.y=2+u, vS.y=v*/
        }
#else
        if(_warna.r>.7){
          vW.a*=.55;
          vK.x=-.25;
        }
        /*mika lampu depan bening*/if(_warna.a>.8){
          vW.a=.95;
          vS.y*=.75;
        }
        /*kaca samping dan belakang gelap*/
#endif
      }`,
    fk = `varying vec4 vW;
      varying vec4 vS;
      varying vec4 vL;
      varying vec3 vK;
      uniform float uPohon;
      float hs(vec2 p){
        return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
      }
      float ns(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);
      }
      // pohon dan bangunan di sekeliling parkiran, yang tidak ada di gambar langit: x untuk dasar cat yang kabur, y
      // untuk lapis bening dan kaca yang tajam. Tanahnya juga lebih gelap, karena yang dekat adalah teduh mobil itu
      // sendiri
      vec2 garisPohon(vec3 r,float am){
        float a=atan(r.z,r.x),h=.17+.06*sin(a*3.+.6)+.03*sin(a*7.+2.),n=ns(vec2(a*11.,r.y*14.));
        vec2 k=smoothstep(vec2(h+.11,h+.07+n*.05),vec2(h-.11,h-.05+n*.05),vec2(r.y))*mix(.88,.72,smoothstep(.03,-.12,
          r.y));
        vec2 q=r.xz/(max(r.y,.0)+.35);
        vec2 t=smoothstep(vec2(.36,.47),vec2(.78,.60),vec2(ns(q*1.2+7.)*.7+ns(q*2.7)*.3))*smoothstep(.05,.2,r.y)
          *smoothstep(1.,.80,r.y)*am;
        return 1.-uPohon*max(k,t);
      }
`,
    fp = `const uvec2 HF[14]=uvec2[14](${HURUF.map(h => `uvec2(${h[0]}u,${h[1]}u)`).join()});
      float ttk(ivec2 p,uvec2 h){
        if(p.x<0||p.x>4||p.y<0||p.y>6)return 0.;
        uint b=p.y<4?h.x>>uint(p.y*5+p.x):h.y>>uint((p.y-4)*5+p.x);
        return float(b&1u);
      }
      vec3 pelat(vec2 q,float id){
        float n=floor(id*4.+.5),x=q.x*10.8-.4,y=(q.y-.13)/.74*7.-.5,c=floor(x),tl=step(.45,fract(n*.618));
        int k=int(c),g=k==0?10:k==2?0:k==3||k==4||k==5?int(mod(floor(n*(k==3?.37:k==4?1.3:2.9)+7.),10.))
          :k==7?11:k==8?12:k==9?13:-1;
        float w=max(fwidth(x)*6.4,fwidth(y)),a=0.;
        if(g>=0&&w<3.){
          vec2 p=vec2((x-c)*6.4-1.2,y),i=floor(p),f=p-i;
          ivec2 e=ivec2(i);
          uvec2 h=HF[g];
          float m=mix(mix(ttk(e,h),ttk(e+ivec2(1,0),h),f.x),mix(ttk(e+ivec2(0,1),h),ttk(e+ivec2(1),h),f.x),f.y),
            l=clamp(w*.6,.12,.5);
          a=smoothstep(.45-l,.45+l,m);
        }
        float j=smoothstep(.8,2.2,w);
        a=mix(a,.30,j*smoothstep(-.35,.15,y)*smoothstep(6.35,5.85,y)*smoothstep(-.3,.1,x)*smoothstep(10.3,9.9,x));
        /*huruf yang lebih kecil dari piksel: satu nada rata sampai ke bingkainya,
          bukan petak per huruf*/return mix(mix(vec3(.022),vec3(.23),tl),mix(vec3(.34),vec3(.03),tl),a);
      }
`,
    ao = `{
        float ao=vS.w;
#ifdef USE_CLEARCOAT
        if(vK.y<-.5)totalEmissiveRadiance+=reflectedLight.indirectDiffuse*.40+reflectedLight.directDiffuse*.6;
        /*cahaya panggang di ban hampir nol, padahal sisi luarnya kena pantulan paving dan matahari*/
#endif
        reflectedLight.indirectDiffuse*=ao;
#ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=mix(ao,1.,.25);
#endif
#ifdef RE_IndirectSpecular
        reflectedLight.indirectSpecular*=computeSpecularOcclusion(saturate(dot(geometryNormal,geometryViewDir)),ao,
          material.roughness);
#endif
      }`,
    cermin = `#include <lights_fragment_maps>
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
      {
        vec2 gp=garisPohon(inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),AMP);
        radiance*=gp.LAPIS;
#ifdef USE_CLEARCOAT
        clearcoatRadiance*=gp.y;
#endif
      }
#endif`;
  const bodi = new T.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    side: T.DoubleSide,
  });
  bodi.name = 'mobil_bodi';
  bodi.onBeforeCompile = s => {
    s.uniforms.uPohon = pohon;
    s.vertexShader = '#define BODI\n' + vk + s.vertexShader.replace('#include <begin_vertex>', vi);
    s.fragmentShader =
      fk +
      fp +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `bool dalam=!gl_FrontFacing&&abs(dot(normalize(vNormal),normalize(vViewPosition)))>.16;
            float tb=ns(vL.zy*5.+vK.z)*.6+ns(vL.zy*17.+vK.z)*.4,db=max(vK.x,0.)*(smoothstep(.56,.12,vL.y+tb*.22-.08)
              *.42+.035*tb+.03*smoothstep(.6,1.,vL.w));
            db*=mix(.55,1.,vW.a);
            float ks=0.;
            bool pl=vK.y>1.9;
            if(vK.y>.5&&vW.a>.5){
              vec2 q=vL.xz;
              float e=ns(q*2.3)*.6+ns(q*7.)*.3+ns(q*23.)*.1;
              ks=smoothstep(.55,.92,vL.w)*(smoothstep(.50,.98,vL.z+(e-.5)*.7)+smoothstep(-1.30,-1.62,vL.z+(e-.5)*.4))
                *(.80+.35*e);
              ks=min(ks,.96);
            }
            diffuseColor.rgb=vW.rgb*mix(1.,mix(.62,1.08,abs(dot(normalize(vNormal),normalize(vViewPosition)))),
              vS.y*vW.a);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.205,.20)*(.75+.5*ns(vL.xz*3.1)),ks);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.165,.135,.098),db);
            if(pl)diffuseColor.rgb=pelat(vec2(vK.y-2.,vS.y),vK.z);
            if(dalam)diffuseColor.rgb=vec3(.012);`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=dalam?1.:mix(mix(vS.x,.85,ks),.9,db);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=dalam||pl?0.:vS.y*(1.-ks)*(1.-db);')
        .replace(
          '#include <lights_physical_fragment>',
          `
            #include <lights_physical_fragment>
            material.clearcoat*=dalam?0.:vS.z*(1.-ks)*(1.-db*.8);
            material.clearcoatF0=vec3(.06);
            if(vW.a>.5){
              material.specularColor=mix(vec3(.012),diffuseColor.rgb,metalnessFactor);
              material.specularF90=mix(.25,1.,metalnessFactor);
            }`,
        )
        .replace(
          '#include <lights_fragment_maps>',
          cermin.replace('LAPIS', 'x').replace('AMP', 'mix(.60,.30,smoothstep(.02,.30,diffuseColor.g))'),
        )
        .replace('#include <aomap_fragment>', ao);
  };
  // kaca: pantulan langit menaikkan kepekatan, supaya kaca gelap tetap memantul
  const kaca = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.03,
    metalness: 0,
    transparent: true,
    depthWrite: false,
  });
  /*satu muka: kaca seberang yang digambar belakangan menutup kilap kaca di depannya*/ kaca.name = 'mobil_kaca';
  kaca.onBeforeCompile = s => {
    s.uniforms.uPohon = pohon;
    s.vertexShader = vk + s.vertexShader.replace('#include <begin_vertex>', vi);
    s.fragmentShader =
      fk +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
            diffuseColor=vW;
            float dk=max(vK.x,0.)*.10*(.4+ns(vL.zy*4.+vK.z)*.8);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.22),dk);
            diffuseColor.a=mix(diffuseColor.a,1.,dk*.6);`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vS.x+dk*.25;')
        .replace('#include <lights_fragment_maps>', cermin.replace('LAPIS', 'y').replace('AMP', '.88'))
        .replace(
          '#include <opaque_fragment>',
          `if(gl_FrontFacing){
              vec3 rk=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
              totalSpecular*=min(vS.y*10.,3.)*vec3(.93,1.03,1.01)*mix(.80,1.20,smoothstep(.22,.78,ns(rk.xz*2.3+vK.z*3.)
                *.8+ns(rk.xz*6.+vK.z)*.2));
              totalSpecular/=1.+totalSpecular*.45;
              float sp=clamp(max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b)),0.,1.),a2=1.-(1.-diffuseColor.a)
                *(1.-sp);
              outgoingLight=(totalDiffuse*diffuseColor.a+totalSpecular)/max(a2,.001);
              diffuseColor.a=a2;
            }
            else outgoingLight=totalDiffuse;
#include <opaque_fragment>`,
        );
  };
  return { bodi, kaca };
}

// bayangan sentuh: satu tekstur gambar sendiri, satu InstancedMesh untuk semua mobil
let GELAP = null; // isi gambarnya sama untuk semua daerah, jadi dihitung sekali
function bayanganSentuh(T, L) {
  const W = 64,
    H = 128,
    ada = GELAP,
    d = (GELAP ||= new Uint8Array(W * H * 4)),
    sd = (x, y, a, b, r) => {
      const u = Math.abs(x) - a + r,
        v = Math.abs(y) - b + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    },
    st = (a, b, x) => {
      x = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };
  if (!ada)
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = (((i + 0.5) / W) * 2 - 1) * 1.25,
          y = (((j + 0.5) / H) * 2 - 1) * 2.65,
          s = sd(x, y, 0.86, 2.12, 0.3);
        let a = 0.8 * Math.pow(1 - st(-0.42, 0.36, s), 1.15) + 0.1 * st(0.05, -0.35, s);
        for (const wy of [1.33, -1.33])
          for (const wx of [0.75, -0.75])
            a = Math.max(a, 0.9 * Math.exp(-(((x - wx) / 0.15) ** 2 + ((y - wy) / 0.24) ** 2)));
        d[(j * W + i) * 4 + 3] = Math.min(255, a * 255) | 0;
      }
  const t = new T.DataTexture(d, W, H);
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  const g = new T.PlaneGeometry(2.5, 5.3);
  g.rotateX(-Math.PI / 2);
  const m = new T.InstancedMesh(
      g,
      new T.MeshBasicMaterial({
        map: t,
        color: 0x0b0907,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
      L.length,
    ),
    o = new T.Object3D();
  L.forEach((c, i) => {
    o.position.set(c.x, (c.y || 0) + 0.012, c.z);
    o.rotation.set(0, c.angle, 0);
    o.scale.set(c.width / 1.72, 1, c.length / 4.3);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.name = 'mobil_bayangan';
  m.renderOrder = -1;
  m.computeBoundingSphere();
  return m;
}

const SIAP = new WeakMap();
export function cars(T, { aniso = 4, gltf, env, daftar = PARKED } = {}) {
  if (!KENDARAAN) {
    const g = new T.Group();
    g.name = 'mobil';
    g.userData.lengkapi = () => [];
    g.userData.pasangEnv = () => {};
    return g;
  }
  const G = new T.Group(),
    pohon = { value: 1 },
    M = bahanMobil(T, pohon),
    geo = {},
    o = new T.Object3D();
  G.name = 'mobil';
  // pelat dikenali dari warnanya; letak di dalam pelat (u,v) dititipkan di sifat y,z, dan _warna.a kecil jadi tandanya
  const tandaiPelat = g => {
    const P = g.attributes.position,
      W = g.attributes._warna,
      S = g.attributes._sifat,
      L = [[], []];
    for (let i = 0; i < P.count; i++)
      if (
        Math.abs(W.getX(i) - 28 / 255) < 0.002 &&
        Math.abs(W.getZ(i) - 29 / 255) < 0.002 &&
        Math.abs(S.getX(i) - 128 / 255) < 0.002 &&
        Math.abs(P.getX(i)) > 0.19 &&
        Math.abs(P.getX(i)) < 0.21
      )
        L[P.getZ(i) > 0 ? 1 : 0].push(i);
    if (!L[0].length && !L[1].length) return;
    const salin = a => {
        const u = new Uint8Array(a.count * 4);
        for (let i = 0; i < a.count; i++) {
          u[i * 4] = a.getX(i) * 255 + 0.5;
          u[i * 4 + 1] = a.getY(i) * 255 + 0.5;
          u[i * 4 + 2] = a.getZ(i) * 255 + 0.5;
          u[i * 4 + 3] = a.getW(i) * 255 + 0.5;
        }
        return new T.BufferAttribute(u, 4, true);
      },
      w = salin(W),
      q = salin(S);
    L.forEach((l, k) => {
      const y = l.map(i => P.getY(i)),
        a = Math.min(...y),
        b = Math.max(...y);
      for (const i of l) {
        w.setW(i, 0.07);
        q.setY(i, P.getX(i) > 0 === !!k ? 1 : 0);
        q.setZ(i, (P.getY(i) - a) / (b - a));
      }
    });
    g.setAttribute('_warna', w);
    g.setAttribute('_sifat', q);
  };
  // disiapkan sekali untuk tiap gltf; pemakai berikutnya mendapat geometri sendiri di atas larik yang sama
  // (menyiapkannya lagi waktu daerah dimuat bikin tersendat)
  const salinan = a => {
    if (!a.isInterleavedBufferAttribute) return new T.BufferAttribute(a.array, a.itemSize, a.normalized);
    const s = a.itemSize,
      D = a.data,
      d = new D.array.constructor(a.count * s);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < s; k++) d[i * s + k] = D.array[i * D.stride + a.offset + k];
    return new T.BufferAttribute(d, s, a.normalized);
  };
  const siapkan = (gltf, geo) => {
    let K = SIAP.get(gltf);
    if (!K) {
      olah(gltf, (K = {}));
      for (const n in K) for (const k in K[n].attributes) K[n].setAttribute(k, salinan(K[n].attributes[k]));
      SIAP.set(gltf, K);
    }
    for (const n in K) {
      const g = K[n],
        q = (geo[n] = new T.BufferGeometry());
      for (const k in g.attributes) q.setAttribute(k, salinan(g.attributes[k]));
      if (g.index) q.setIndex(salinan(g.index));
      q.boundingSphere = g.boundingSphere.clone();
      q.boundingBox = g.boundingBox.clone();
    }
  };
  const olah = (gltf, geo) =>
    gltf.scene.traverse(m => {
      if (!m.isMesh) return;
      const g = m.geometry.clone(),
        p = g.attributes.position,
        q = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        q[i * 3] = p.getX(i) / 8192;
        q[i * 3 + 1] = p.getY(i) / 8192;
        q[i * 3 + 2] = p.getZ(i) / 8192;
      }
      g.setAttribute('position', new T.BufferAttribute(q, 3));
      g.computeBoundingSphere();
      g.computeBoundingBox();
      tandaiPelat(g);
      geo[m.name] = g;
    });
  siapkan(gltf, geo);
  // bentuk lengkap yang datang belakangan: [[mesh terpasang, geometri baru], ...]
  // Isi atribut warna dikembalikan dulu ke urutan asal, karena tampilan/jarak/ mengurutkannya ulang menurut kamera;
  // atributnya sendiri tetap yang terpasang, karena itu yang terus diisi tampilan/jarak/. Mesh tingkat jauh buatan tampilan/jarak/
  // diurus D.ganti.
  const asal = [];
  G.userData.lengkapi = gltf => {
    const b = {},
      o = [];
    siapkan(gltf, b);
    for (const [m, nm, A] of asal) {
      const g = b[nm];
      if (!g) continue;
      A.forEach((a, k) => {
        const n = 'cat' + (k ? k + 1 : ''),
          t = m.geometry.attributes[n];
        t.array.set(a);
        g.setAttribute(n, t);
      });
      o.push([m, g]);
    }
    return o;
  };
  // tiap mesh punya larik warnanya sendiri: bodi dan kaca diurutkan terpisah, kalau lariknya sama warnanya saling tertukar
  const pasangCat = (g, A) =>
    A.forEach((a, k) =>
      g.setAttribute('cat' + (k ? k + 1 : ''), new T.InstancedBufferAttribute(a.slice(), [3, 3, 4, 2][k])),
    );
  for (const t of new Set(daftar.map(d => d.type))) {
    const L = daftar.filter(d => d.type === t),
      n = L.length,
      A = [3, 3, 4, 2].map(k => new Float32Array(n * k));
    L.forEach((d, i) => {
      const c = typeof d.warna === 'string' ? CAT[d.warna] : d.warna,
        a = d.atap ? CAT[d.atap] : c;
      for (let k = 0; k < 3; k++) {
        A[0][i * 3 + k] = c[k] ** 2.2;
        A[1][i * 3 + k] = c[3 + k];
        A[2][i * 4 + k] = a[k] ** 2.2;
      }
      A[2][i * 4 + 3] = d.rel ? 1 : 0;
      A[3][i * 2] =
        (d.debu ?? 0.4) * 0.45 -
        (c[0] + c[1] + c[2] < 0.9
          ? 0.36
          : 0.3); /* tampilan/nyata/ menambah debu bawaan .26; cat gelap memperlihatkan debu jauh lebih terang daripada fotonya*/
      A[3][i * 2 + 1] = (d.kusam ? 1 : 0) + 2 * Math.round((d.x * 0.37 + d.z * 0.71 + 100) * 4);
    });
    for (const [nm, mt] of [
      [t, M.bodi],
      [t + '_kaca', M.kaca],
    ]) {
      const g = geo[nm];
      pasangCat(g, A);
      const I = new T.InstancedMesh(g, mt, n);
      L.forEach((d, i) => {
        o.position.set(d.x, d.y || 0, d.z);
        o.rotation.set(0, d.angle, 0);
        o.scale.set(...(d.skala || [1, 1, 1]));
        o.updateMatrix();
        I.setMatrixAt(i, o.matrix);
      });
      I.name = 'mobil_' + nm;
      I.castShadow = mt === M.bodi;
      I.receiveShadow = mt === M.bodi;
      I.computeBoundingSphere();
      G.add(I);
      asal.push([I, nm, A]);
    }
  }
  G.add(bayanganSentuh(T, daftar));
  // pantulan lingkungan sendiri (misalnya hasil CubeCamera halaman) boleh dipasang belakangan
  G.userData.pasangEnv = (tex, kuat = 1.3, pohonan = 0) => {
    for (const m of [M.bodi, M.kaca]) {
      if (!m.envMap !== !tex) m.needsUpdate = true;
      m.envMap = tex;
      m.envMapIntensity = kuat;
    }
    pohon.value = pohonan;
  };
  if (env) G.userData.pasangEnv(env);
  return G;
}
