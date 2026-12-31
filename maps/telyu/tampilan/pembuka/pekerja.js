// Jalur terpisah untuk garis pembuka: tetap bergerak walau halamannya sedang sibuk menyusun map. Dibuka dari index.js.
import { buatGaris } from './garis.js';

let g = null,
  selesai = false,
  penuh = false;
const antre = [];
const terima = ([perintah, ...isi]) => {
  if (perintah === 'tutup') selesai = true;
  else g[perintah](...isi);
};
self.onmessage = async ({ data }) => {
  if (Array.isArray(data)) return g ? terima(data) : antre.push(data);
  try {
    const G = await buatGaris(data.kanvas, data);
    G.ukur(...data.ukuran);
    G.janji.catch(() => postMessage('tanpagaris'));
    g = G;
    antre.forEach(terima);
  } catch (e) {
    postMessage('gagal');
    console.warn('garis pembuka:', e.message);
    return;
  }
  const bingkai = ms => {
    if (selesai) return close();
    g.langkah(ms);
    if (g.penuh && !penuh) {
      penuh = true;
      postMessage('penuh');
    }
    if (g.terbuka) {
      postMessage('terbuka');
      return close();
    }
    requestAnimationFrame(bingkai);
  };
  requestAnimationFrame(bingkai);
};
