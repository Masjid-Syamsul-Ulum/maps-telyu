// Daun kering, ranting, dan kerikil di lahan parkir: satu InstancedMesh bernama 'serasah'.
// Dipanggil tampilan/nyata/ kalau daun: true; menipis menurut jarak di shadernya.
import { rng } from './topeng.js';
import { sisip } from './rantai.js';

// serak = meshnya, atau null kalau tidak ada kanstin
export function taburSerasah(
  T,
  { daun, ruas, tik, SX, SZ, semua, v, vb, vc, lokal, X0, Z0, maks, hp, peta, pohon, uni, root, scene, asal },
) {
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

  return { serak };
}
