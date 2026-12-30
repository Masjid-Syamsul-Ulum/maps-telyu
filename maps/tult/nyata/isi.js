// Semua isi shader kotoran menurut jenisnya. Tiap isi mengubah C (warna), K (kasar), L (logam);
// g_Kt = kotor untuk lapis bening. Dipasang pasang.js; jenis tiap mesh dipilih di kotori.js.
import { ISI_TANAH } from './isi-tanah.js';
import { ISI_GEDUNG } from './isi-gedung.js';
import { ISI_BENDA } from './isi-benda.js';

export const ISI = { ...ISI_TANAH, ...ISI_GEDUNG, ...ISI_BENDA };
