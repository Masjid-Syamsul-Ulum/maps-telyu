// Pohon dan perdu tambahan yang memakai undian sendiri, jadi tidak menggeser undian tanaman lain.
import { diJalan } from '../../perkakas/simpang.js';
import { diKampus } from '../../tempat/kampus.js';

export function tanamanTambahan(bekal) {
  const {
    peneduhHalus,
    G,
    gumpal,
    hemat,
    rig,
    R,
    rnd,
    kartu,
    V,
    cos,
    sin,
    tajukN,
    geo,
    teduh,
    jalur,
    pipa,
    pada,
    arah,
    derau,
    tanam,
  } = bekal;
  // tepi jalan lingkar menara: bentuk pohon dan semak yang sama, ditanam terakhir supaya acakan di atas tidak bergeser
  {
    const h = peneduhHalus();
    for (const n of ['peneduh', 'peneduhjauh']) {
      const m = G.getObjectByName(n);
      m.geometry.dispose();
      m.geometry = h.clone();
      m.computeBoundingSphere();
    }
  }
  {
    const s0 = bekal.seed;
    bekal.seed = 4711;
    const m = G.getObjectByName('jarang'),
      g = gumpal({
        H: 10.6,
        Rm: 6.2,
        kaki: 4,
        reg: 'lebar',
        n: hemat ? 480 : 1000,
        besar: hemat ? 1.2 : 0.8,
        lobus: 20,
        pipih: 0.6,
        rb: 0.17,
        kulit: 'kulit2',
        sel: 0.62,
        pekat: 0.34,
        dasar: 0.26,
        sebar: 0.66,
        rl: [0.26, 0.42],
        isian: [0.5, 1.04],
        cabang: 12,
        rimba: 2,
      });
    bekal.seed = s0;
    m.geometry.dispose();
    m.geometry = g;
    m.computeBoundingSphere();
  }
  // kebun kosong di timur parkiran: rumpun ilalang dan belukar liar, bergerombol, tingginya dari mata kaki sampai dada. Undiannya sendiri
  if (!hemat) {
    const s0 = bekal.seed;
    bekal.seed = 90217;
    const rumpun = () => {
      const o = rig();
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4 + R(-0.4, 0.4),
          d = 0.62 * Math.sqrt(rnd()),
          H = R(0.35, 1) * (1.1 - 0.5 * d),
          kr = rnd() < 0.07,
          reg = kr ? (rnd() < 0.5 ? 'jr0' : 'jr1') : rnd() < 0.6 ? 'gulma' : 'pita',
          b = R(0, 6.3),
          k = R(0.75, 1.25),
          l = kr ? 0.34 : 0.34,
          u0 = R(0, 0.55);
        kartu(
          o,
          V(cos(a) * d, -0.05, sin(a) * d),
          V(cos(a) * R(0, 0.35) * H, H, sin(a) * R(0, 0.35) * H),
          V(cos(b) * l * H, 0, sin(b) * l * H),
          reg,
          tajukN(0, -0.6, 0, 1.1, 0.35),
          kr ? [k * 0.62, k * 0.84, k * 0.92] : [k * 1.2, k * 1.25, k * 0.8],
          { sisi: 'B', lentur: R(0.1, 0.5), goyang: 0.05, kb: 0.45, u0: kr ? u0 : 0, u1: kr ? u0 + 0.42 : 1 },
        );
      }
      return geo(teduh(o, 0.2, 0.3, 0.45));
    };
    const belukar = () => {
      const o = rig();
      for (let j = 0; j < 9; j++) {
        const a = j * 2.4 + R(-0.5, 0.5),
          H = R(0.6, 1.75),
          P = jalur(V(cos(a) * R(0.05, 0.5), -0.05, sin(a) * R(0.05, 0.5)), a, R(0.75, 1.45), H, 4, -0.25, 0.16);
        pipa(o, P, 0.014, 0.005, 3, 'kulit1', [1, 1, 1], 0.01, [0, 0]);
        const m = (9 + H * 7) | 0;
        for (let i = 0; i < m; i++) {
          const t = R(0.18, 1),
            p = pada(P, t),
            b = R(0, 6.3),
            s = R(0.3, 0.62) * (1.15 - 0.45 * t),
            f = arah(b, R(-0.3, 1.2)),
            k = R(0.7, 1.2) * (0.75 + 0.4 * t);
          kartu(
            o,
            p.clone().addScaledVector(f, -0.1 * s),
            f.multiplyScalar(s),
            V(-sin(b), R(-0.7, 0.7), cos(b))
              .normalize()
              .multiplyScalar(s * 0.5),
            i % 7 < 5 ? 'lebar' : 'tunas',
            tajukN(0, 0.1, 0, 0.8, 0.4),
            [k, k, k * 0.9],
            i % 7 < 5 ? { goyang: 0.02 } : { sisi: 'T', goyang: 0.02 },
          );
        }
      }
      return geo(teduh(o, 0.22, 0.4, 0.32));
    };
    const rumah = [
        [20, 35.5, 8, 47],
        [57, 95, 18, 48],
        [43, 59, 7, 20.5],
        [89, 104, 14, 30],
        [94, 112, 58, 72],
      ],
      A = [],
      B = [];
    for (let i = 0; i < 9000 && A.length < 430; i++) {
      const x = R(27, 128),
        z = R(9, 73),
        g = 0.6 * derau(x / 9 + 50, z / 9) + 0.4 * derau(x / 3.1, z / 3.1 + 20),
        dk = Math.exp(-Math.pow((x - 62) / 60, 2));
      if (
        g < R(0.4, 0.66) ||
        rnd() > dk ||
        rumah.some(q => x > q[0] && x < q[1] && z > q[2] && z < q[3]) ||
        diJalan(x, z, 1.5) ||
        diKampus(x, z)
      )
        continue;
      const h = R(0.45, 1.25) * (0.6 + 0.8 * g),
        k = R(0.75, 1.2),
        kr = rnd() < 0.3 ? R(0.02, 0.14) : 0;
      if (B.length < 90 && g > 0.56 && rnd() < 0.35)
        B.push([
          x,
          z,
          [h * R(0.9, 1.5), h * R(0.8, 1.3), h * R(0.9, 1.5)],
          R(0, 6.3),
          [k * (0.85 + kr), k * 0.95, k * 0.75],
          0,
        ]);
      else A.push([x, z, [h * R(0.8, 1.7), h, h * R(0.8, 1.7)], R(0, 6.3), [k * (1 + kr), k, k * (0.9 - kr)], 0]);
    }
    tanam(
      'ilalang',
      rumpun(),
      A.filter((q, i) => i % 5 < 3 || q[0] > 70).map(q => ((q[4] = q[4].map((v, i) => v * [0.42, 0.54, 0.9][i])), q)),
    );
    tanam(
      'belukar',
      belukar(),
      B.map(q => ((q[4] = q[4].map((v, i) => v * [0.5, 0.62, 0.85][i])), q)),
    );
    bekal.seed = s0;
  }
}
