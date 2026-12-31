// Memasang cahaya panggang (hasil panggang.py; peta tanah dan nilai per titik yang baru dari alat/cahaya.mjs) ke bahan yang sudah ada di adegan.
//   const P = await pakai(T, { scene: akar, dunia: akar, hp, ruang });   // sesudah semua benda diam terpasang
// ruang = cahaya ruang dari ruang.js (Tinggi dan Ultra di laptop): benda selain tanah sudah diurus tampilan/grafis/inti.js
// menurut letaknya, jadi di sini tinggal tanahnya.
// enteng = mutu "Super ringan": rumus yang lebih pendek (enteng.js).
// tunggu: false = cahaya ruang menyusul, map tidak menunggunya.
// Yang diredupkan hanya cahaya lingkungan (rata dan kilap); matahari langsung tetap urusan peta bayangan.
// Tidak menambah draw call. Mesh yang bentuknya sudah berubah sejak dipanggang dikenali dari tandanya dan memakai cara cadangan.
import { GLSL_LERENG, kerutLereng } from '../lereng-gambar.js';
import { F_ENTENG } from './enteng.js';
import { LERENG } from '../../perkakas/lereng.js';
const RM = 1.3,
  buka = s => s * s * RM;
const UJI = { value: 0 };
const GLSL_U = `
uniform sampler2D pgLuas,pgLot,pgPetak;uniform vec4 pgKL,pgKT,pgKP;uniform float pgKuat,pgUji;varying vec3 vPgW;`;
const GLSL_F = `
  // terang langit di permukaan tanah: warna dari peta luas, rinciannya dari peta parkiran atau petak
  vec3 pgTanah(vec2 q){
    vec2 l=(q-pgKL.xy)*pgKL.zw,a=(q-pgKT.xy)*pgKT.zw,b=(q-pgKP.xy)*pgKP.zw,ax=dFdx(a),ay=dFdy(a),bx=dFdx(b),by=dFdy(b),
      ea=min(a,1.-a),eb=min(b,1.-b);
    vec3 c=texture2D(pgLuas,clamp(l,0.,1.)).rgb;
    c*=c*1.3;
    vec2 el=min(l,1.-l);
    c=mix(vec3(1.),c,smoothstep(0.,.03,min(el.x,el.y)));
    float y=dot(c,vec3(.2126,.7152,.0722)),d=y,ia=smoothstep(0.,.03,min(ea.x,ea.y)),ib=smoothstep(0.,.04,min(eb.x,
      eb.y));
    if(ia>0.&&ib<1.){
      float t=textureGrad(pgLot,a,ax,ay).r;
      d=mix(y,t*t*1.3,ia);
    }
    if(ib>0.){
      float t=textureGrad(pgPetak,b,bx,by).r;
      d=mix(d,t*t*1.3,ib);
    }
    return c*(d/max(y,.03));
  }
  void pgPasang(vec3 c,float matahari,inout ReflectedLight r,const in PhysicalMaterial m,float dnv){
    c=pow(max(c,vec3(.001)),vec3(pgKuat));
    float y=clamp(dot(c,vec3(.2126,.7152,.0722)),0.,1.),so=computeSpecularOcclusion(dnv,y,m.roughness);
    matahari*=smoothstep(.03,.38,y);
    r.indirectDiffuse*=c;
    r.indirectSpecular*=so;
    r.directDiffuse*=matahari;
    r.directSpecular*=matahari;
#ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect*=computeSpecularOcclusion(dnv,y,m.clearcoatRoughness);
    clearcoatSpecularDirect*=matahari;
#endif
  }
`;
// tempat menyisip: tepat sebelum cahaya dijumlahkan (baris ini ada di semua bahan standar dan fisik)
const TITIK = 'vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;';
const AKHIR = {
  // cara -> hitungan nilai pgC (warna) dan pgS (matahari)
  tanah: 'pgC=pgTanah(vPgW.xz);',
  titik:
    'pgC=vec3(vPg.x);if(vPg.y>.25){vec3 t=pgTanah(vPgW.xz);pgC=vPg.y>.75?t:mix(t,vec3(1.),smoothstep(.2,2.5,vPgW.y));}',
  atlas: 'if(vPg.w>.5)pgC=vec3(vPg.z);else{float t=texture2D(pgAtlas,vPg.xy).r;pgC=vec3(t*t*1.3);}',
};

export async function pakai(
  T,
  {
    scene,
    hp = false,
    dunia = null,
    cahaya = null,
    ruang = null,
    tunggu = true,
    enteng = false,
    dasar = new URL('../../data/panggang/', import.meta.url).href,
    kuat = 1,
  } = {},
) {
  const DASAR_F = enteng ? F_ENTENG : GLSL_F;
  let kaya = false;
  if (ruang)
    try {
      if (tunggu) kaya = await ruang.siap;
      else {
        kaya = true;
        ruang.siap.catch(e => console.warn('cahaya ruang gagal dimuat:', e.message));
      }
    } catch (e) {
      console.warn('cahaya ruang gagal dimuat, memakai yang sederhana:', e.message);
    }
  if (kaya) kuat = 1;
  const t0 = performance.now(),
    peringatan = [],
    J = await (await fetch(dasar + 'panggang.json')).json();
  const buang = async r =>
    new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const kecil = hp ? 0.5 : 1,
    dasarTanah = J.tanahDi ? dasar + J.tanahDi : dasar;
  const gambar = async (nm, f, { mip = true, s = 1, lurus = false } = {}) => {
    const b = await (await fetch((/^(luas|lot|petak)/.test(nm) ? dasarTanah : dasar) + nm)).blob();
    let im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    if (s < 1) {
      const c = document.createElement('canvas');
      c.width = im.width * s;
      c.height = im.height * s;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, 0, 0, c.width, c.height);
      im.close?.();
      im = c;
    }
    const t = new T.Texture(im);
    t.flipY = false;
    t.format = f;
    t.colorSpace = T.NoColorSpace;
    t.generateMipmaps = mip;
    t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    t.magFilter = T.LinearFilter;
    t.anisotropy = mip ? (hp ? 2 : 4) : 1;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    return t;
  };
  const [bin, luas, lot, petak, atlas] = await Promise.all([
    fetch(dasar + 'panggang.bin').then(buang),
    kaya ? ruang.tanah : gambar('luas.webp', T.RGBAFormat, { s: kecil }),
    gambar('lot.webp', T.RedFormat, { s: kecil }),
    gambar('petak.webp', T.RedFormat, { s: kecil }),
    kaya ? null : gambar('bangunan.webp', T.RedFormat, { mip: false }),
  ]);
  const u8 = r => bin.subarray(r[0], r[0] + r[1]),
    kot = k => new T.Vector4(k[0], k[1], 1 / k[2], 1 / k[3]);
  const t1 = performance.now();
  // kerangka peta = kelompok parkiran (induk mesh tanah)
  scene.updateMatrixWorld(true);
  const TANAH = /^(lahan|lahandekat|asphalt|road|herring|block|red|soil|lawn|conc|walk|plaza|green|paint|yellow)$/;
  if (!dunia)
    scene.traverse(m => {
      if (!dunia && m.isMesh && TANAH.test(m.name)) {
        dunia = m;
        while (dunia.parent && dunia.parent !== scene) dunia = dunia.parent;
      }
    });
  const asal = new T.Vector3().setFromMatrixPosition(dunia.matrixWorld);
  pakai.asal = asal;
  if (kaya) {
    ruang.letak[0] += asal.x;
    ruang.letak[1] += asal.z;
  }
  const U = {
    pgLuas: { value: luas },
    pgLot: { value: lot },
    pgPetak: { value: petak },
    pgAtlas: { value: atlas },
    pgKL: { value: kot(J.kotak.luas) },
    pgKT: { value: kot(J.kotak.lot) },
    pgKP: { value: kot(J.kotak.petak) },
    pgAsal: { value: asal },
    pgKuat: { value: kuat },
    pgUji: UJI,
  };
  // ---------- atribut
  const tandaCocok = (g, t, longgar = 0) => {
    let beda = 0;
    const P = g.attributes.position;
    if (P.count !== t[0]) return false;
    for (let k = 0; k < 16; k++) {
      const i = Math.floor((k * (P.count - 1)) / 15);
      if (Math.abs(P.getX(i) + P.getY(i) + P.getZ(i) - t[1][k]) > 0.03 && ++beda > longgar) return false;
    }
    return true;
  };
  const beriTitik = (g, n, isi) => {
    const a = new Uint8Array(n * 4);
    isi(a);
    g.setAttribute('aPg', new T.BufferAttribute(a, 4, true));
  };
  const segi = new Map();
  let susun = null;
  const siapAtlas = () => {
    // ulangi susunan yang sama dengan panggang.py
    const { w: AW, UK, urut } = J.atlas,
      L = Object.entries(J.mesh)
        .filter(e => e[1].cara === 'atlas')
        .map(([k, r]) => ({ k, kb: u8(r.sisi), xy: new Uint16Array(r.sisi[1] * 2) }));
    let x = 2,
      y = 0,
      hb = 2;
    for (const k of urut) {
      const w = UK[(k / 6) | 0],
        h = UK[k % 6];
      if (h !== hb) {
        x = 0;
        y += hb;
        hb = h;
      }
      for (const o of L)
        for (let i = 0; i < o.kb.length; i++)
          if (o.kb[i] === k) {
            if (x + w > AW) {
              x = 0;
              y += hb;
            }
            o.xy[i * 2] = x;
            o.xy[i * 2 + 1] = y;
            x += w;
          }
    }
    for (const o of L) segi.set(o.k, o);
    susun = true;
  };
  const beriAtlas = (g, rec, kunci) => {
    if (!susun) siapAtlas();
    const { w: AW, h: AH, UK } = J.atlas,
      o = segi.get(kunci),
      I = g.index.array,
      n = g.attributes.position.count,
      a = new Uint16Array(n * 4),
      su = 65535 / AW,
      sv = 65535 / AH;
    for (let i = 0; i < n; i++) {
      a[i * 4 + 2] = 65535 / RM;
      a[i * 4 + 3] = 65535;
    }
    const taruh = (v, x, y) => {
      a[v * 4] = x * su;
      a[v * 4 + 1] = y * sv;
      a[v * 4 + 3] = 0;
    };
    for (let q = 0; q < o.kb.length; q++) {
      const k = o.kb[q];
      if (k === 255) continue;
      const i = q * 6,
        X = o.xy[q * 2] + 0.5,
        Y = o.xy[q * 2 + 1] + 0.5,
        w = UK[(k / 6) | 0] - 1,
        h = UK[k % 6] - 1;
      let ia = 0,
        ic = 0;
      for (let j = 0; j < 3; j++) {
        const v = I[i + j];
        if (v !== I[i + 3] && v !== I[i + 4] && v !== I[i + 5]) ia = j;
        const t = I[i + 3 + j];
        if (t !== I[i] && t !== I[i + 1] && t !== I[i + 2]) ic = j;
      }
      taruh(I[i + ia], X, Y);
      taruh(I[i + ((ia + 1) % 3)], X + w, Y);
      taruh(I[i + 3 + ic], X + w, Y + h);
      taruh(I[i + ((ia + 2) % 3)], X, Y + h);
    }
    if (rec.ix) {
      const ix = new Uint32Array(
          bin.buffer.slice(bin.byteOffset + rec.ix[0], bin.byteOffset + rec.ix[0] + rec.ix[1] * 4),
        ),
        v = u8(rec.nilai);
      for (let i = 0; i < ix.length; i++) {
        a[ix[i] * 4 + 2] = (v[i] / 255) ** 2 * 65535;
        a[ix[i] * 4 + 3] = 65535;
      }
    }
    g.setAttribute('aPg', new T.BufferAttribute(a, 4, true));
  };
  // ---------- tambalan bahan
  const tambal = (m, cara) => {
    if (!m.isMeshStandardMaterial) {
      if (!m.isMeshBasicMaterial) peringatan.push('bahan bukan standar: ' + (m.name || m.type));
      return;
    }
    if (m.userData.panggang) {
      if (m.userData.panggang !== cara)
        peringatan.push('bahan dipakai dua cara: ' + m.name + ' ' + m.userData.panggang + '/' + cara);
      return;
    }
    m.userData.panggang = cara;
    if (kaya) m.defines = { ...m.defines, GF_TANAH: '' };
    const lama = m.onBeforeCompile,
      kunci = m.customProgramCacheKey.bind(m),
      k0 = kunci();
    m.onBeforeCompile = (s, r) => {
      lama.call(m, s, r);
      Object.assign(s.uniforms, U);
      kerutLereng(s);
      const at =
        cara === 'tanah'
          ? ''
          : cara === 'atlas'
            ? 'attribute vec4 aPg;centroid varying vec4 vPg;'
            : 'attribute vec4 aPg;varying vec4 vPg;\n#ifdef USE_INSTANCING\nattribute float aPi;\n#endif\n';
      s.vertexShader = s.vertexShader
        .replace('void main() {', `uniform vec3 pgAsal;varying vec3 vPgW;${at}${GLSL_LERENG()}\nvoid main() {`)
        .replace(
          /#include <fog_vertex>/,
          `#include <fog_vertex>
	{vec4 q=vec4(transformed,1.);
	#ifdef USE_INSTANCING
	q=instanceMatrix*q;
	#endif
	vPgW=(modelMatrix*q).xyz-pgAsal;${LERENG.aktif ? 'vPgW.y-=lereng(vPgW.xz);' : ''}}
	${
    cara === 'tanah'
      ? ''
      : cara === 'atlas'
        ? 'vPg=vec4(aPg.xy,aPg.z*1.3,aPg.w);'
        : `vPg=vec4(aPg.x*aPg.x*1.3,aPg.y,0.,0.);
	#ifdef USE_INSTANCING
	vPg.x*=aPi*1.5;
	#endif`
  }`,
        );
      let f = s.fragmentShader;
      if (!f.includes(TITIK) || !s.vertexShader.includes('vPgW=')) {
        peringatan.push('titik sisip tidak ada: ' + m.name);
        return;
      }
      // kegelapan lukisan lama yang sekarang dihitung sungguhan
      f = f.replace('float ao=vS.w;', 'float ao=1.;').replace('ao=mix(1.,.55,smoothstep(.06,.0,vW.y));', 'ao=1.;');
      f = f.replace(
        '#include <lights_physical_pars_fragment>',
        '#include <lights_physical_pars_fragment>\n' +
          (kaya ? DASAR_F.replace('matahari*=smoothstep(.03,.38,y);', '') : DASAR_F),
      ); // peta bayangan dan cahaya ruang sudah memuat pohonnya: bercak matahari di bawah tajuk tidak perlu diredupkan lagi
      if (!f.includes('vec3 pgTanah(')) f = f.replace('void main() {', DASAR_F + 'void main() {');
      f =
        GLSL_U +
        (cara === 'tanah' ? '' : (cara === 'atlas' ? 'centroid ' : '') + 'varying vec4 vPg;') +
        (cara === 'atlas' ? 'uniform sampler2D pgAtlas;' : '') +
        '\n' +
        f;
      f = f.replace(
        TITIK,
        `{
            vec3 pgC=vec3(1.);
            float pgS=1.;${AKHIR[cara]}pgPasang(pgC,pgS,reflectedLight,material,saturate(dot(normal,normalize(vViewPosition))));
            if(pgUji>0.){
              reflectedLight.directDiffuse=reflectedLight.directSpecular=reflectedLight.indirectSpecular=vec3(0.);
              reflectedLight.indirectDiffuse=pgC*.8;
            }
          }
          \n\t` + TITIK,
      );
      s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => k0 + '|pg2-' + cara + (enteng ? 'e' : '');
    m.needsUpdate = true;
  };
  // ---------- semua mesh
  const hitung = {},
    stat = { atlas: 0, titik: 0, tanah: 0, cadangan: 0 },
    putih = new Map();
  let blob = 0;
  const L = [];
  scene.traverse(m => {
    if (m.isMesh) L.push(m);
  });
  const satu = (m, ulang) => {
    const bhn = [].concat(m.material),
      b = bhn[0],
      nm = m.name || b.name || '?',
      c = ulang ? 0 : (hitung[nm] = (hitung[nm] ?? -1) + 1),
      kunci = nm + (c ? '#' + c : '');
    if (b.isMeshBasicMaterial) {
      if (nm === 'mobil_bayangan') {
        m.visible = false;
        blob++;
      }
      return;
    }
    if (nm === 'bayangsentuh') {
      m.visible = false;
      blob++;
      return;
    }
    const g = m.geometry,
      rec =
        [J.baru?.[kunci], J.mesh[kunci]].find(q => q && tandaCocok(g, q.tanda, q === J.baru?.[kunci] ? 1 : 0)) ||
        J.baru?.[kunci] ||
        J.mesh[kunci] /* baru = dihitung ulang per titik oleh alat/cahaya.mjs */,
      cocok =
        rec &&
        tandaCocok(g, rec.tanda, rec === J.baru?.[kunci] ? 1 : 0) /* HP dan laptop beda beberapa titik di ujungnya */,
      n = g.attributes.position.count;
    if (TANAH.test(nm) || nm === 'kanstin') m.receiveShadow = true; // tampilan/cahaya.js update() mematikannya
    if (TANAH.test(nm)) {
      tambal(b, 'tanah');
      stat.tanah++;
      return;
    }
    if (nm === 'lahanjauh' || nm === 'jaring' || kaya) return;
    pakai.catat?.(kunci, m, rec, cocok); // alat/cahaya.mjs mengumpulkan benda yang perlu dihitung ulang
    if (rec && !cocok && rec.cara !== 'tanah') peringatan.push('bentuk berubah sejak dipanggang: ' + kunci);
    if (!rec) peringatan.push('belum dipanggang: ' + kunci);
    if (cocok && rec.cara === 'atlas') {
      beriAtlas(g, rec, kunci);
      tambal(b, 'atlas');
      stat.atlas++;
    } else if (cocok && rec.cara === 'sudut') {
      const a = new Uint16Array(n * 4),
        v = u8(rec.nilai);
      for (let i = 0; i < n; i++) {
        a[i * 4 + 2] = (v[i] / 255) ** 2 * 65535;
        a[i * 4 + 3] = 65535;
      }
      g.setAttribute('aPg', new T.BufferAttribute(a, 4, true));
      tambal(b, 'atlas');
      stat.atlas++;
    } // dinding yang berbagi bahan dengan yang memakai atlas
    else {
      const v = cocok && rec.cara === 'titik' ? u8(rec.nilai) : null,
        tn = rec?.cara === 'tanah';
      beriTitik(g, n, a => {
        for (let i = 0; i < n; i++) {
          a[i * 4] = v ? v[i] : nm === 'granit' ? 200 : 224;
          a[i * 4 + 1] = v || nm === 'granit' ? 0 : tn ? 255 : 128;
        }
      });
      if (m.isInstancedMesh && !(!(cocok && rec.buah) && g.getAttribute('aPi')?.count >= m.instanceMatrix.count)) {
        const jm = m.instanceMatrix.count,
          f = new Uint8Array(jm).fill(170);
        if (cocok && rec.buah && rec.nb <= jm) f.set(u8(rec.buah));
        g.setAttribute('aPi', new T.InstancedBufferAttribute(f, 1, true));
      } // satu bentuk bisa dipakai beberapa mesh: larik terpanjang yang menang
      tambal(b, 'titik');
      stat[v ? 'titik' : tn ? 'tanah' : 'cadangan']++;
    }
  };
  for (const m of L) satu(m);
  if (cahaya?.kuat) cahaya.kuat.value = 0;
  // ---------- terang langit di satu titik lantai (0..1.3), koordinat peta; berguna untuk meredupkan benda yang bergerak
  const kisi = u8(J.kisi.d),
    KK = J.kisi;
  const terang = (x, z) => {
    const u = Math.min(KK.w - 1.001, Math.max(0, ((x - KK.kotak[0]) / KK.kotak[2]) * KK.w - 0.5)),
      v = Math.min(KK.h - 1.001, Math.max(0, ((z - KK.kotak[1]) / KK.kotak[3]) * KK.h - 0.5)),
      i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      q = (I, J_) => buka(kisi[J_ * KK.w + I] / 255);
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  };
  const byte = (t, b) => t.image.width * t.image.height * b * (t.generateMipmaps ? 1.333 : 1),
    info = {
      ms: Math.round(performance.now() - t0),
      msHitung: Math.round(performance.now() - t1),
      stat,
      blobDimatikan: blob,
      teksturMB: +((byte(luas, 4) + byte(lot, 1) + byte(petak, 1) + (atlas ? byte(atlas, 1) : 0)) / 1e6).toFixed(1),
      peringatan,
    };
  if (peringatan.length) console.warn('panggang:', peringatan.join('; '));
  return {
    info,
    segarkan: m => satu(m, true),
    tambah: g =>
      g.traverse(m => {
        if (m.isMesh) satu(m);
      }),
    kuat: U.pgKuat,
    terang,
    seragam: U,
    uji: v => {
      UJI.value = v ? 1 : 0;
    },
  };
}
