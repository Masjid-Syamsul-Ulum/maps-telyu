// Gaya (CSS) layar pemilihan mutu. Dipasang layar.js sekali ke <head>; warna dan hurufnya dari variabel --t-* halaman.
export const GAYA = `.tanya {
  position: fixed;
  inset: 0;
  z-index: 20;
  overflow: auto;
  background: var(--t-latar);
  color: var(--t-teks);
  font: 500 16px/1.45 var(--t-huruf);
  display: grid;
  padding: max(24px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right))
    max(20px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left));
  user-select: none;
  -webkit-user-select: none;
}
.tanya * {
  box-sizing: border-box;
}
.tanya form {
  width: min(max(1000px, 46vw), 100%);
  margin: auto;
  display: grid;
  gap: 18px;
}
.tanya :is(h1, h2, p, fieldset) {
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}
.tanya h1 {
  font: 800 clamp(28px, 4vw, 40px)/1.1 var(--t-judul);
}
.tanya header {
  all: unset;
  display: block;
}
.tanya header p {
  margin-top: 8px;
  font-size: 17px;
  color: var(--t-isi);
}
.tanya fieldset {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.tanya legend {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.tanya label {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: var(--t-sudut);
  background: var(--t-kartu);
  box-shadow: 0 0 0 1px var(--t-garis);
  cursor: pointer;
  touch-action: manipulation;
}
.tanya label:has(:checked) {
  box-shadow: 0 0 0 3px var(--t-pilih);
}
.tanya label:has(:focus-visible) {
  outline: 3px solid var(--t-fokus);
  outline-offset: 4px;
}
.tanya input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}
.tanya img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16/9;
  object-fit: cover;
  border-radius: var(--t-sudut) var(--t-sudut) 0 0;
  background: var(--t-garis);
}
.tanya .isi {
  display: grid;
  gap: 3px;
  padding: 12px 16px 14px;
  grid-template-rows: auto 1fr auto;
  flex: 1;
}
.tanya .isi > b {
  font: 800 21px/1.25 var(--t-judul);
}
.tanya .isi span {
  font-size: 15px;
  color: var(--t-isi);
}
.tanya .cocok {
  position: absolute;
  top: -13px;
  left: 12px;
  font: 700 14px/1.5 var(--t-judul);
  color: var(--t-cocok) !important;
  background: var(--t-cocok-latar);
  border-radius: 6px;
  padding: 2px 10px;
  box-shadow: 0 0 0 2px var(--t-latar);
  white-space: nowrap;
  visibility: hidden;
}
.tanya .ada .cocok {
  visibility: visible;
}
.tanya .unduh {
  margin-top: 5px;
  font-size: 14px !important;
  min-height: 21px;
}
.tanya .unduh b {
  font: 500 14px/1.4 var(--t-angka);
  white-space: nowrap;
}
.tanya footer {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px 20px;
  align-items: center;
}
.tanya footer p {
  font-size: 15px;
  color: var(--t-isi);
}
.tanya .kata {
  min-height: 2.9em;
  display: flex;
  align-items: center;
  color: var(--t-teks) !important;
}
.tanya .aksi {
  display: flex;
  gap: 10px;
}
.tanya button {
  min-height: 48px;
  min-width: 132px;
  padding: 8px 22px;
  border-radius: var(--t-sudut);
  border: 1px solid var(--t-garis);
  background: var(--t-kartu);
  color: var(--t-teks);
  font: 800 17px/1.25 var(--t-judul);
  cursor: pointer;
}
.tanya button[type="submit"] {
  background: var(--t-tombol);
  color: var(--t-tombol-teks);
  border-color: var(--t-tombol);
}
.tanya button:disabled {
  opacity: 0.45;
  cursor: default;
}
.tanya button:focus-visible {
  outline: 3px solid var(--t-fokus);
  outline-offset: 3px;
}
.tanya .janji {
  font-size: 14px;
  color: var(--t-isi);
  margin-top: -6px;
}
@media (max-width: 559px), (max-width: 699px) and (min-height: 521px) {
  .tanya {
    scroll-padding: 24px 0 130px;
    padding-bottom: 0;
    padding-top: max(20px, env(safe-area-inset-top));
  }
  .tanya form {
    gap: 14px;
    margin: 0 auto;
    padding-bottom: max(20px, env(safe-area-inset-bottom));
  }
  .tanya fieldset {
    grid-template-columns: 1fr;
    gap: 18px;
    padding-top: 6px;
  }
  .tanya label {
    flex-direction: row;
  }
  .tanya img {
    width: 34%;
    max-width: 150px;
    aspect-ratio: auto;
    flex: none;
    align-self: stretch;
    height: auto;
    min-height: 0;
    border-radius: var(--t-sudut) 0 0 var(--t-sudut);
  }
  .tanya .isi {
    padding: 16px 14px 11px;
  }
  .tanya .cocok {
    top: -14px;
  }
  .tanya label .isi > b {
    font-size: 19px;
  }
  .tanya .isi span {
    line-height: 1.35;
  }
  .tanya footer {
    position: sticky;
    bottom: 0;
    z-index: 1;
    background: var(--t-latar);
    margin: 0 -8px;
    padding: 2px 8px 10px;
    grid-template-columns: 1fr;
    gap: 4px;
  }
  .tanya .aksi button {
    flex: 1;
  }
}
@media (min-width: 560px) and (max-height: 520px) {
  .tanya {
    padding-top: max(12px, env(safe-area-inset-top));
    padding-bottom: max(10px, env(safe-area-inset-bottom));
  }
  .tanya form {
    gap: 9px;
  }
  .tanya header {
    display: flex;
    gap: 16px;
    align-items: baseline;
  }
  .tanya h1 {
    font-size: 24px;
  }
  .tanya header p {
    margin: 0;
    font-size: 15px;
  }
  .tanya fieldset {
    gap: 12px;
    padding-top: 9px;
  }
  .tanya img {
    aspect-ratio: auto;
    height: clamp(40px, calc(100dvh - 281px), 130px);
  }
  .tanya .isi {
    padding: 6px 12px 8px;
    gap: 1px;
  }
  .tanya .isi > b {
    font-size: 18px;
  }
  .tanya .isi span {
    font-size: 14px;
    line-height: 1.3;
  }
  .tanya .unduh {
    margin-top: 2px;
  }
  .tanya footer {
    gap: 2px 16px;
  }
  .tanya .kata {
    min-height: 44px;
  }
  .tanya button {
    min-height: 44px;
  }
  .tanya .janji {
    font-size: 13px;
  }
}
@media (min-width: 560px) and (max-width: 699px) and (max-height: 520px) {
  .tanya .cocok {
    left: 4px;
    padding: 2px 7px;
    font-size: 12.5px;
  }
  .tanya .unduh,
  .tanya .unduh b {
    font-size: 13px !important;
  }
}
@media (max-width: 559px) and (max-height: 420px) {
  .tanya footer {
    position: static;
  }
}`;
