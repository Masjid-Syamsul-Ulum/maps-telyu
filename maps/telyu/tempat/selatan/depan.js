// Menyusun sisi depan kampus dari gerbang sampai bundaran. Dipakai tempat/selatan/: await depan(K, parkir); mobilnya ditambahkan ke parkir
import { atapGerbang, posJaga, pagarRaya } from './gerbang.js';
import { gawang, teduhMotor, gerbangTengah, parkirDepan } from './lapangan.js';
import { tuguBundaran, tembokNama, kiosBundaran } from './bundaran.js';

// gerbang depan, lapangan, gerbang tengah, tempat teduh motor, bundaran
export async function depan(K, parkir) {
  const D = K.daerah('gerbangdepan'),
    { R, C } = K,
    PUTIH = '#e8e8e4';
  await atapGerbang({ C, D, K, PUTIH });
  posJaga({ D, K });
  await pagarRaya({ D, K });
  await gawang({ D, K, PUTIH });
  await teduhMotor({ D, K });
  await gerbangTengah({ D, K });
  await parkirDepan({ K, R, parkir });
  await tuguBundaran({ C, D, K });
  await tembokNama({ D, K });
  await kiosBundaran({ C, D, K, R });
  return D.jadi();
}
