// Motor parkir sederhana, satu bentuk digambar berulang. letak = [[x, z, putar], …] di koordinat denah.
export function motorParkir(K, T, letak) {
  const { rnd } = K, p = [], c = [], ix = [], sudut = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  const tri = (a, b, d, w) => { const o = p.length / 3; for (const v of [a, b, d]) { p.push(...v); c.push(...w); } ix.push(o, o + 1, o + 2); };
  const badan = (rusuk, w) => { // potongan melintang berurutan dari ekor ke depan: [z, yBawah, yAtas, setengahLebar]
    for (let i = 0; i < rusuk.length - 1; i++) { const [z0, a0, b0, h0] = rusuk[i], [z1, a1, b1, h1] = rusuk[i + 1], A = [[-h0, a0, z0], [h0, a0, z0], [h0 * .8, b0, z0], [-h0 * .8, b0, z0]], B = [[-h1, a1, z1], [h1, a1, z1], [h1 * .8, b1, z1], [-h1 * .8, b1, z1]]; for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; tri(A[k], B[m], A[m], w); tri(A[k], B[k], B[m], w); } } const f = (r, s) => { const [z, a, b, h] = r, q = [[-h, a, z], [h, a, z], [h * .8, b, z], [-h * .8, b, z]]; s > 0 ? (tri(q[0], q[1], q[2], w), tri(q[0], q[2], q[3], w)) : (tri(q[0], q[2], q[1], w), tri(q[0], q[3], q[2], w)); }; f(rusuk[0], -1); f(rusuk.at(-1), 1); };
  const CAT = [1, 1, 1], HITAM = [.03, .03, .034];
  for (const z of [-.62, .62]) for (const s of [-1, 1]) for (let i = 1; i < 7; i++) { const q = j => [s * .055, .28 + sudut[j][1] * .28, z + sudut[j][0] * .28]; s > 0 ? tri(q(0), q(i + 1), q(i), HITAM) : tri(q(0), q(i), q(i + 1), HITAM); }
  for (const z of [-.62, .62]) for (let i = 0; i < 8; i++) { const a = sudut[i], b = sudut[(i + 1) % 8], q = (e, s) => [s * .055, .28 + e[1] * .28, z + e[0] * .28]; tri(q(a, -1), q(b, 1), q(b, -1), HITAM); tri(q(a, -1), q(a, 1), q(b, 1), HITAM); }
  badan([[-.82, .52, .70, .07], [-.55, .38, .74, .14], [-.12, .32, .70, .15], [.02, .30, .42, .14], [.30, .30, .42, .14], [.36, .30, .84, .17], [.52, .52, .98, .13], [.60, .74, .94, .06]], CAT);
  badan([[-.76, .72, .80, .11], [-.40, .73, .82, .13], [-.06, .69, .76, .10]], HITAM); badan([[.36, .98, 1.02, .30], [.42, .98, 1.03, .30]], HITAM);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .1 }), letak.length), o = new T.Object3D(), w = new T.Color(), WN = ['#1b1d20', '#202327', '#2a2d31', '#8f9499', '#b9bcbd', '#6e1a20', '#7f1c22', '#1c2c48', '#3b4148', '#15171a', '#a7aaa9'];
  letak.forEach(([x, z, r], i) => { o.position.set(x, .02, z); o.rotation.set(0, r, .10); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, w.set(WN[rnd() * WN.length | 0])); }); m.name = 'skuter'; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}

// deret motor: [x awal, x akhir, z, isi 0..1], motor menghadap sumbu z; tegak = true menukar x dan z
export const deretMotor = (K, daftar, { hemat = false, tegak = false } = {}) => { const { R, rnd } = K, L = []; for (const [a, b, z, isi] of daftar) for (let x = a; x <= b; x += .78) if (rnd() < isi * (hemat ? .6 : 1)) { const u = x + R(-.08, .08), v = z + R(-.18, .18), r = (rnd() < .5 ? 0 : Math.PI) + R(-.12, .12); L.push(tegak ? [v, u, r + Math.PI / 2] : [u, v, r]); } return L; };
