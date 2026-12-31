// Memilih jenis kotoran tiap mesh menurut nama mesh atau bahannya, lalu memasangnya.
// Dipanggil tampilan/nyata/ untuk semua mesh; kotori(m) dipakai lagi untuk mesh yang menyusul.
import { TEBAL_TUA } from './isi-tua.js';

const JENIS = nama =>
  /^(lahan|asphalt|road|herring|block|red|conc|walk|plaza|paint|yellow|green)$/.test(nama)
    ? 'tanah'
    : /^(soil|lawn)$/.test(nama)
      ? 'tanahlunak'
      : /^(kanstin|curb)$/.test(nama)
        ? 'kanstin'
        : /^(lampu|lamp|head)$/.test(nama)
          ? 'tiang'
          : /^(putih|gelang|polos|kisi|asrama|aneka)$/.test(nama)
            ? 'dinding'
            : /^(atapasrama|genteng|seng)$/.test(nama)
              ? 'atap'
              : /^(kaca|pita)$/.test(nama)
                ? 'kaca'
                : /^(lahandekat|lahanjauh|dataran|rumput|atapkebun)$/.test(nama)
                  ? 'lahan'
                  : /^(granit|hias)$/.test(nama)
                    ? 'cor'
                    : /^(kecildekat|keciljauh|skuter|halamanasrama)$/.test(nama)
                      ? 'kecil'
                      : /^(gentengtua|temboktua)$/.test(nama)
                        ? nama
                        : null;

// mengembalikan kotori(mesh)
export function kotoriSemua({ Mn, tTm, pasang, hp, M, semua, tTa }) {
  const eMn = { uMn: Mn, tTt: { value: tTm || null }, uTy: { value: 92 } };
  const kotori = m => {
    m.userData.sesudahPanggang?.();
    /* muka asrama yang lama dipotong di sini, tempat/tult/ */ const bn = m.material.name;
    if (bn === 'daun') {
      if (m.geometry.attributes.aux) pasang(m, 'daun', '');
      return;
    }
    if (bn === 'mobil_bodi') {
      pasang(m, 'mobil', '#define MOBIL');
      return;
    }
    if (bn === 'mobil_kaca') {
      pasang(m, 'mobilkaca', '#define MOBIL');
      return;
    }
    if (!hp && m.name === 'skuter' && String(m.material.customProgramCacheKey()).startsWith('motor')) {
      pasang(m, 'motor', '#define MOTOR');
      return;
    }
    const j = JENIS(m.name);
    if (!j || (hp && m.name === 'lahanjauh')) return;
    if (j === 'tanah' || j === 'tanahlunak') pasang(m, 'tanah', '#define TANAHNYA ' + (j === 'tanah' ? 0 : 1));
    else if (j === 'dinding') {
      if (m.name === 'asrama' && m.material !== (M.polos && M.polos.material))
        pasang(
          m,
          j,
          '#define ASRAMA' +
            (m.material.userData.muka
              ? '\n#define MUKA'
              : semua.some(q => q.material.userData.muka)
                ? '\n#define UJUNG'
                : ''),
          { tTt: { value: tTa }, uTy: { value: 17.5 }, uMn: Mn },
        );
      else
        pasang(
          m,
          j,
          '#define MENARA' +
            (m.name === 'aneka'
              ? '\n#define ANEKA'
              : /^(kisi|gelang|putih)$/.test(m.name)
                ? '\n#define MUKAMENARA' /* dinding menara menembus kanopi: jangan ikut diputihkan */
                : ''),
          eMn,
        );
    } else
      pasang(
        m,
        j,
        TEBAL_TUA[j] ||
          (m.name === 'granit'
            ? '#define GRANIT'
            : m.name === 'atapkebun' && !hp
              ? '#define ATAPHIJAU'
              : j === 'atap'
                ? '#define LAPIS ' +
                  (m.name === 'seng' ? '17.' : '19.') +
                  (m.name === 'atapasrama' && !hp ? '\n#define ASBES' : '')
                : !hp && /^lahan(dekat|jauh)$/.test(m.name)
                  ? '#define BERCAK' + (m.name === 'lahanjauh' ? '\n#define JAUH' : '')
                  : ''),
        { uMn: Mn },
      );
  };
  for (const m of semua) kotori(m);
  return { kotori };
}
