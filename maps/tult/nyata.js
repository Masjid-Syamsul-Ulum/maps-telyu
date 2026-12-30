// Lapisan ketidaksempurnaan untuk parkiran TULT: debu, noda, aus, garis air, lumut, daun kering.
// Dipasang di atas bahan yang sudah ada (onBeforeCompile berantai), dicari lewat nama mesh/bahan dan letak di dunia.
// Dua topeng kecil dan peta letak dihitung di sini; foto plester, seng, dan genteng datang dari bahan.js (susunan tekstur yang sama dengan tanah).
// Isinya di folder nyata/.
//   const N = nyata(T, {scene, root, hp});          // sesudah semua modul parkiran masuk ke root (root = grup yang digeser halaman)
// N.kuat(0..1) = kekuatan seluruh lapisan (0 = seperti semula).

import { topeng } from './nyata/topeng.js';
import { petaLetak } from './nyata/peta.js';
import { petaTetes } from './nyata/tetes.js';
import { siapkanPasang } from './nyata/pasang.js';
import { kotoriSemua } from './nyata/kotori.js';
import { taburSerasah } from './nyata/serasah.js';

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

  // alat bersama: v, vb, vc = vektor sementara yang dipakai bergantian
  const alat = { tik, semua, M, uni, lokal, v, vb, vc, hp };
  const letak = petaLetak(T, alat),
    { pohon, ruas } = letak;
  const tetes = petaTetes(T, alat);
  const { pasang, macam } = siapkanPasang(T, alat);
  const { kotori } = kotoriSemua({ ...alat, ...tetes, pasang });
  const { serak } = taburSerasah(T, { ...alat, ...letak, scene, root, asal, daun, maks });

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
