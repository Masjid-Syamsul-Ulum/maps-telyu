// Bayangan matahari yang ikut kamera, dalam beberapa tingkat luas: yang dekat tajam, yang jauh mencakup seluruh kampus.
//   const B = bayang(T, { renderer, akar, arah, tingkat });
//   B.pasang(adegan, warna, terang);  B.ikut(kamera, J)   tiap bingkai, sebelum menggambar
//   B.segarkan()                                          sesudah benda diam berubah
// Peta digambar hanya saat kamera bergeser cukup jauh, paling banyak satu tingkat tiap bingkai, jadi biayanya tersebar.
// Lampu kedua dan seterusnya cuma pembawa peta bayangan; cahayanya dihitung sekali (lihat LAMPU di inti.js).
export function bayang(T, { renderer: r, akar, arah, tingkat }) {
  const kosong = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), D = new T.Vector3(...arah).normalize(), kiri = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), D).normalize(), atas = new T.Vector3().crossVectors(D, kiri), TINGGI = 340;
  const bahan = new Map(), pusat = new T.Vector3(), pandang = new T.Vector3();
  // bahan kedalaman: hanya bentuk dan lubang daunnya
  const dalam = m => { const k = m.userData.bayang ||= `${m.side === T.DoubleSide ? 2 : 0}|${m.alphaTest > 0 && m.map ? m.map.uuid : ''}|${m.name === 'daun' ? 1 : 0}`; let b = bahan.get(k); if (b) return b;
    b = new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false, toneMapped: false, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 2 }); if (m.alphaTest > 0 && m.map) { b.map = m.map; b.alphaTest = m.alphaTest * .9; }
    if (m.name === 'daun') { b.onBeforeCompile = s => { s.uniforms.gfSisa = sisa; s.vertexShader = 'attribute vec4 gugus;uniform float gfSisa;\n' + s.vertexShader.replace('#include <project_vertex>', `if(gugus.w!=1.&&gfSisa<1.){float jr=gugus.w-2.*step(1.5,gugus.w);transformed=gugus.xyz+(transformed-gugus.xyz)*(1.-smoothstep(gfSisa*.996,gfSisa*1.2,jr))*min(pow(gfSisa,-.44),3.4);}
#include <project_vertex>`); }; b.customProgramCacheKey = () => 'gfbayangdaun'; }
    bahan.set(k, b); return b; }, sisa = { value: 1 };
  const L = tingkat.map(({ jari, ukuran, geser, rinci }, i) => {
    const lampu = new T.DirectionalLight(0xffffff, 0); lampu.castShadow = true; lampu.position.copy(D); lampu.name = 'surya' + i;
    const dt = new T.DepthTexture(ukuran, ukuran, T.UnsignedIntType); dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter;
    const rt = new T.WebGLRenderTarget(ukuran, ukuran, { format: T.RedFormat, type: T.UnsignedByteType, depthTexture: dt, generateMipmaps: false }), k = new T.OrthographicCamera(-jari, jari, jari, -jari, 1, TINGGI * 2), s = lampu.shadow;
    s.autoUpdate = false; s.needsUpdate = false; s.map = { texture: dt, dispose() {} }; s.mapSize.set(ukuran, ukuran); s.normalBias = jari * 2 / ukuran * 1.1 + .006; s.bias = 0; s.matrix = new T.Matrix4().makeScale(0, 0, 0);
    return { lampu, rt, k, s, jari, ukuran, geser, rinci, p: new T.Vector3(1e9, 0, 0), kotor: true, siap: false };
  });
  function gambar(t, J, x, z) {
    const px = t.jari * 2 / t.ukuran; pusat.set(x, 6, z); t.p.copy(pusat);
    const a = Math.round(pusat.dot(kiri) / px) * px, b = Math.round(pusat.dot(atas) / px) * px, c = pusat.dot(D); // dikunci ke kisi supaya tepinya tidak merayap
    t.k.position.copy(D).multiplyScalar(c + TINGGI).addScaledVector(kiri, a).addScaledVector(atas, b); t.k.up.copy(atas); t.k.lookAt(pandang.copy(t.k.position).sub(D)); t.k.updateMatrixWorld(); t.k.updateProjectionMatrix();
    t.s.matrix.copy(kosong).multiply(t.k.projectionMatrix).multiply(t.k.matrixWorldInverse);
    sisa.value = J ? J.untukBayang(t.k, t.rinci) : 1;
    const semula = [], sembunyi = []; akar.traverseVisible(o => { if (!o.isMesh) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (o.castShadow && !m.transparent) { semula.push(o, o.material, o.onBeforeRender, o.onAfterRender); o.material = dalam(m); o.onBeforeRender = o.onAfterRender = () => {}; } else if (!o.children.length) sembunyi.push(o); });
    for (const o of sembunyi) o.visible = false;
    const rt0 = r.getRenderTarget(), au = r.shadowMap.autoUpdate, nu = r.shadowMap.needsUpdate, ib = akar.matrixWorldAutoUpdate; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; r.setRenderTarget(t.rt); r.clear(true, true, false); r.render(akar, t.k); r.setRenderTarget(rt0); r.shadowMap.autoUpdate = au; r.shadowMap.needsUpdate = nu; akar.matrixWorldAutoUpdate = ib;
    for (const o of sembunyi) o.visible = true; for (let i = 0; i < semula.length; i += 4) { const o = semula[i]; o.material = semula[i + 1]; o.onBeforeRender = semula[i + 2]; o.onAfterRender = semula[i + 3]; }
    t.kotor = false; t.siap = true;
  }
  return {
    lampu: L.map(t => t.lampu),
    pasang(adegan, warna, terang) { r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; L[0].lampu.color.set(warna); L[0].lampu.intensity = terang; for (const t of L) adegan.add(t.lampu, t.lampu.target); },
    segarkan() { for (const t of L) t.kotor = true; },
    ikut(kam, J) { let ada = false; kam.getWorldDirection(pandang); const h = Math.hypot(pandang.x, pandang.z) || 1, ax = pandang.x / h, az = pandang.z / h;
      for (const t of L) { const maju = t.jari * .55 * Math.min(1, h * 1.2), x = kam.position.x + ax * maju, z = kam.position.z + az * maju; if (t.siap && !t.kotor && Math.hypot(x - t.p.x, z - t.p.z) < t.geser) continue; if (ada && t.siap) continue; gambar(t, J, x, z); ada = true; }
      return ada; },
    buang() { for (const t of L) { t.lampu.removeFromParent(); t.lampu.target.removeFromParent(); t.rt.dispose(); t.rt.depthTexture.dispose(); } for (const b of bahan.values()) b.dispose(); bahan.clear(); },
  };
}
