// Garis dasar lahan parkir yang sudah dihaluskan (pulau, kanstin kiri dan kanan, gerbang, deret petak)
// dan alat menggeser atau memotongnya. Dipanggil benda/tanah/ paling awal; hasilnya dipakai semua bagian lain.
import { ROWS, MED, UK, LEFT, GATE, GATE2, RIGHT, WALLR, TOWERK, BAYS } from './denah.js';
import { smooth } from './alat.js';

// garis halus, deret petak, dan alat geser, iris, pita
export function siapkanGaris({ selatan }) {
  const smoothR = {};
  for (const k in ROWS) smoothR[k] = smooth(ROWS[k], true);
  const med = smooth(MED, true),
    SL = selatan ? UK : { kiri: LEFT, gerbang: GATE, pos: GATE2, kanan: RIGHT, pagar: WALLR },
    left = smooth(SL.kiri, false),
    right = smooth([[70, -22.6], [62, -20.9], [54.5, -20.6], ...SL.kanan], false),
    g2 = smooth(SL.pos, false),
    gt = smooth(SL.gerbang, false),
    tk = smooth(TOWERK, false);
  // deret petak: titik (f sepanjang kanstin, d menjauhi kanstin)
  const DR = BAYS.map(([A, B, s]) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      n = [-u[1] * s, u[0] * s];
    return {
      A,
      B,
      s,
      L,
      u,
      n,
      a: Math.atan2(u[1], u[0]),
      pt: (f, d) => [A[0] + u[0] * f + n[0] * d, A[1] + u[1] * f + n[1] * d],
    };
  });
  // garis yang digeser sejajar (untuk selokan, setapak, tembok rendah)
  const geser = (p, j) =>
    p.map((q, i) => {
      const d = typeof j === 'function' ? j(q) : j,
        A = p[Math.max(0, i - 1)],
        C = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1;
      return [q[0] - ((C[1] - A[1]) / l) * d, q[1] + ((C[0] - A[0]) / l) * d];
    });
  // potong garis pada rentang z
  const iris = (p, z0, z1) => {
    const o = [];
    for (let i = 0; i < p.length; i++) {
      const A = p[i],
        B = p[i + 1];
      if (A[1] >= z0 && A[1] <= z1) o.push(A);
      if (!B) break;
      for (const z of A[1] < B[1] ? [z0, z1] : [z1, z0])
        if ((A[1] - z) * (B[1] - z) < 0) {
          const t = (z - A[1]) / (B[1] - A[1]);
          o.push([A[0] + (B[0] - A[0]) * t, z]);
        }
    }
    return o;
  };
  const pita = (p, d0, d1) => [...geser(p, d0), ...geser(p, d1).reverse()];
  return { smoothR, med, left, right, g2, gt, tk, DR, geser, iris, SL, pita };
}
