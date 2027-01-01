// Halaman situs: tombol, menu, kelancaran, dan perulangan gambar. Map-nya sendiri ada di maps/<nama>/.
const el = id => document.getElementById(id);
try {
  // satu map = satu folder di maps/, dibuka dengan ?map=nama-folder
  const NAMA_LAMA = { tult: 'telyu' }; // tautan ?map=tult dari sebelum foldernya diganti nama tetap jalan
  const diminta = new URLSearchParams(location.search).get('map') || 'telyu';
  const id = NAMA_LAMA[diminta] || diminta;
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('nama map tidak dikenal');
  // kunjungan pertama: tanya dulu gambarnya, baru unduh three.js dan map. Map tanpa pilihan gambar langsung dibuka
  const [Y, N, G] = await Promise.all(
      ['layar', 'pilihan', 'lancar'].map(f => import(`./maps/${id}/tampilan/grafis/${f}.js`)),
    ).catch(() => []),
    I = Y && N.ingatan('mutu'),
    tanya = o => Y.tanya({ ingat: I, contoh: './aset/mutu/', utuh: true, ...o });
  if (Y?.perlu(I)) {
    el('pesan').textContent = '';
    await tanya({ judul: 'Maps Tel-U' });
  }
  const hp = matchMedia('(pointer:coarse)').matches;
  // adegan pembuka selama memuat. Map yang tidak punya memakai pesan biasa di tengah layar
  let letakLama = null; // habis memuat ulang (ganti kualitas, kartu grafis putus): kembali ke tempat yang tadi
  try {
    letakLama = JSON.parse(sessionStorage.getItem('letak'));
    sessionStorage.removeItem('letak');
  } catch {
    /* mode privat */
  }
  if (letakLama?.[0] !== id) letakLama = null;
  const P = await import(`./maps/${id}/tampilan/pembuka/index.js`).then(
      m => m.pembuka({ hp, langsung: !!letakLama }),
      () => null,
    ),
    tahap = P?.tahap || (t => (el('pesan').textContent = t));
  tahap('Mengunduh map…');
  const T = await import('three');
  const { buatJelajah } = await import('./jelajah.js');
  const { buatPindah } = await import('./pindah.js');
  const M = await import(`./maps/${id}/index.js`);
  document.title = M.nama + ' | Maps Tel-U';
  el('judul').textContent = M.nama;
  el('kredit').textContent = M.kredit;

  const mutu = I?.mutu || M.baku?.(hp),
    Q = M.MUTU?.[mutu];
  const renderer = new T.WebGLRenderer({ antialias: !Q?.pasca, powerPreference: 'high-performance' });
  document.body.prepend(renderer.domElement);
  const scene = new T.Scene(),
    kamera = new T.PerspectiveCamera(60, 1, 0.15, 3200);
  const map = await M.muat({ scene, renderer, hp, mutu, tahap });
  kamera.far = map.jauh;

  // ---------- kelancaran: ketajaman, lalu mutunya, diturunkan sampai lancar dan dinaikkan lagi kalau longgar (maps/telyu/tampilan/grafis/lancar.js)
  let pakai = mutu;
  const jaga = G?.penjaga({ mutu, kunci: I.tetap, hp, ingat: 'maps-tingkat' }),
    waktu = G?.pengukur(renderer.getContext(), jaga.kartu),
    tajam = () => Math.min(devicePixelRatio, M.MUTU?.[pakai]?.rasio || (hp ? 1.5 : 2)),
    skala = () => jaga?.kini.skala ?? 1;

  // berkas GLB untuk diedit di aplikasi lain; keterangannya ditulis oleh alat/glb.mjs
  fetch(`./maps/${id}/data/unduh/info.json`)
    .then(r => (r.ok ? r.json() : null))
    .then(u => {
      if (!u) return;
      const a = el('unduh');
      a.href = u.alamat;
      a.download = u.berkas;
      a.textContent = `Unduh GLB (${Math.round(u.ukuran / 1e6)} MB)`;
      el('unduhIsi').textContent =
        `Isi semua area dengan detail lengkap, skala meter, dibuat ${u.tanggal}. Bisa dibuka di Blender, Godot, Unreal, dan Unity (paket glTFast).`;
      for (const k of ['unduhJudul', 'unduh', 'unduhIsi']) el(k).hidden = false;
    })
    .catch(() => {});

  // ---------- pesan singkat di bawah layar
  let habis = 0,
    batasLalu = -1e9;
  const kabar = (teks, detik) => {
    if (el('kabar').matches('.tampil:has(button)')) return;
    el('kabar').textContent = teks;
    el('kabar').classList.add('tampil');
    clearTimeout(habis);
    habis = setTimeout(() => el('kabar').classList.remove('tampil'), detik * 1000);
  };
  const J = await buatJelajah({
    T,
    kamera,
    kanvas: renderer.domElement,
    info: M.jelajah,
    alamat: `./maps/${id}/data/jalur/`,
    tanah: map.tinggi,
    saatBatas() {
      const t = performance.now();
      if (t - batasLalu > 4000) kabar('Map-nya baru sampai sini.', 2.5);
      batasLalu = t;
    },
    saatTongkat(t) {
      el('tongkat').hidden = !t;
      if (!t) return;
      el('tongkat').style.left = t.x + 'px';
      el('tongkat').style.top = t.y + 'px';
      el('tongkat').firstElementChild.style.transform = `translate(${t.dx}px,${t.dy}px)`;
    },
  });

  let rekam = null; // rekaman yang sedang terbuka (maps/<nama>/rekaman/)
  const petunjuk = () => {
    const d = J.mode === 'drone';
    return hp
      ? `Geser di kiri layar untuk ${d ? 'terbang' : 'jalan, dorong penuh untuk lari'}. Geser di kanan untuk menoleh.`
      : `W A S D untuk ${d ? 'terbang, E naik, Q turun, Shift lebih cepat' : 'jalan, Shift untuk lari'}. ` +
          'Klik layar untuk menoleh pakai mouse, Esc untuk melepas.';
  };
  const ukur = () => {
    const P = map.cahaya?.pasca,
      R = rekam?.R;
    renderer.setPixelRatio(tajam() * (R ? R.skala : P ? 1 : skala()));
    if (P) P.skala = skala();
    renderer.setSize(innerWidth, innerHeight, false);
    const tegak = innerWidth < innerHeight,
      d = J.mode === 'drone';
    kamera.aspect = innerWidth / innerHeight;
    kamera.fov = d ? (tegak ? 66 : 50) : tegak ? 74 : 62;
    kamera.updateProjectionMatrix();
    R?.kotor();
  };
  const pilih = async mode => {
    await J.ganti(mode);
    ukur();
    for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
    el('terbang').hidden = !(hp && mode === 'drone');
    el('kontrol').textContent = petunjuk();
    el('caranya').textContent = 'Atau jalan sendiri. ' + petunjuk();
  };
  const menu = buka => {
    el('menu').hidden = !buka;
    el('bukaMenu').setAttribute('aria-expanded', buka);
  };
  for (const b of document.querySelectorAll('[data-mode]'))
    b.onclick = async () => {
      b.blur();
      if (b.dataset.mode === J.mode || K.aktif) return;
      await pilih(b.dataset.mode);
      kabar(petunjuk(), 7);
    };
  for (const b of document.querySelectorAll('[data-naik]')) {
    b.onpointerdown = e => {
      b.setPointerCapture(e.pointerId);
      J.naik(+b.dataset.naik);
    };
    b.onpointerup = b.onpointercancel = () => J.naik(0);
    b.oncontextmenu = e => e.preventDefault();
  }
  el('bukaMenu').onclick = () => {
    el('bukaMenu').blur();
    menu(el('menu').hidden);
  };
  renderer.domElement.addEventListener('pointerdown', () => menu(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') menu(false);
  });
  const sinema = new URLSearchParams(location.search).get('sinema'),
    K = buatPindah({ T, kamera, J, map, info: M.jelajah, kabar, paksa: sinema === null ? null : sinema === '1' });
  renderer.domElement.addEventListener('pointerdown', () => K.potong());
  el('bukaMenu').addEventListener('click', K.tutup);
  el('bukaPindah').addEventListener('click', () => menu(false));

  // mengganti kualitas memuat ulang halaman, lalu kembali ke tempat dan arah yang sama
  let diam = false;
  const muatUlang = () => {
    const S = J.keadaan;
    try {
      const letak = rekam?.asal || [S.mode, S.x, S.y, S.z, S.arah, S.tunduk];
      sessionStorage.setItem('letak', JSON.stringify([id, ...letak]));
    } catch {
      /* mode privat */
    }
    const u = I?.ulang() || location.href;
    u === location.href ? location.reload() : location.replace(u);
  };
  // ---------- penjaga: gambar yang berhenti tanpa pesan terasa seperti perangkatnya macet
  const tawarkanUlang = teks => {
    const b = document.createElement('button');
    el('kabar').replaceChildren(teks, b);
    b.textContent = 'Muat ulang';
    b.onclick = muatUlang;
    clearTimeout(habis);
    el('kabar').classList.add('tampil');
  };
  // Kartu grafis bisa memutus halaman (kehabisan memori atau lama di latar belakang). Peta bayangan dan pantulan yang
  // digambar sekali tidak kembali sendiri, jadi halamannya dimuat ulang di tempat yang sama. Paling banyak dua kali
  // dalam lima menit; sesudah itu menunggu tombol, supaya tidak berputar terus
  let terputus = false;
  renderer.domElement.addEventListener('webglcontextlost', () => {
    if (terputus) return;
    terputus = true;
    let T = [];
    try {
      T = JSON.parse(sessionStorage.getItem('putus') || '[]').filter(t => Date.now() - t < 3e5);
      sessionStorage.setItem('putus', JSON.stringify([...T, Date.now()]));
    } catch {
      T = [0, 0]; // tanpa simpanan jumlahnya tidak bisa dihitung: tunggu tombol saja
    }
    if (T.length > 1)
      return tawarkanUlang('Kartu grafis perangkat ini berhenti lagi. Tutup aplikasi lain, lalu coba lagi. ');
    kabar('Kartu grafis perangkat ini berhenti sebentar. Map dibuka lagi di tempat yang tadi…', 60);
    const buka = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', buka);
      setTimeout(muatUlang, 1200);
    };
    document.addEventListener('visibilitychange', buka);
    buka();
  });
  // Satu gambar yang galat dilewati dan dicatat; pesannya baru muncul kalau galatnya terus-menerus lebih dari sedetik
  let runtun = 0,
    sejak = 0;
  const galatGambar = e => {
    const t = performance.now();
    if (!runtun++) sejak = t;
    if (runtun < 20) console.error(e);
    renderer.setRenderTarget(null);
    if (runtun > 15 && t - sejak > 1200 && !el('kabar').matches('.tampil:has(button)'))
      tawarkanUlang('Ada yang rusak waktu menggambar. ');
  };
  const tulisMutu = () => {
    el('ubahMutu').lastElementChild.textContent = M.MUTU[I.mutu || mutu].nama;
  };
  if (I) {
    tulisMutu();
    el('ubahMutu').onclick = async () => {
      diam = true;
      if (await tanya({ judul: 'Ubah gambar', ubah: true })) muatUlang();
      else diam = false;
    };
  } else el('mutu').hidden = true;
  // gambarnya diturunkan karena tersendat: orangnya diberi tahu, dan boleh menolak
  const kabarTurun = lama => {
    const [teks, tombol] = N.kabarTurun(pakai, lama),
      b = document.createElement('button');
    tulisMutu();
    kabar(teks, 14);
    b.textContent = tombol;
    b.onclick = () => {
      el('kabar').classList.remove('tampil');
      I.pilih(lama);
      I.tetapkan();
      tulisMutu();
      if (jaga.pilih(lama, true)) pasang();
      else muatUlang();
    };
    el('kabar').append(b);
    setTimeout(() => b.remove(), 14500);
  };
  const urut = Object.keys(M.MUTU || {}),
    pasang = () => {
      const lama = pakai,
        baru = jaga.kini.mutu;
      if (baru !== lama) {
        pakai = baru;
        if (M.MUTU[baru].pasca) map.olah(baru);
        else map.hemat();
        I.turunkan(baru);
        if (urut.indexOf(baru) < urut.indexOf(lama) && I.diturunkan) kabarTurun(lama);
        tawarkan();
      }
      map.longgar?.(jaga.kini.rinci);
      ukur();
    };

  // ---------- plaza dari footage: hanya laptop dengan mutu Tinggi atau Ultra. Map-nya berhenti digambar selama rekaman terbuka
  const bolehRekam = () => !hp && !!M.rekaman && !!M.MUTU?.[pakai]?.pasca,
    tawarkan = () => {
      el('rekaman').hidden = !bolehRekam();
    };
  const kembali = async ([m, x, y, z, a, t]) => {
    await map.siap(x, z);
    await pilih(m);
    const d = (a * 180) / Math.PI;
    await J.pindah({ jalan: [x, z], tinggi: y, arah: d, drone: [x, y, z], arahDrone: d, tunduk: (t * 180) / Math.PI });
  };
  const kepala = ya => {
    K.tutup();
    for (const k of ['mode', 'bukaPindah', 'bukaMenu']) el(k).hidden = ya;
    el('pulang').hidden = !ya;
  };
  const bukaRekaman = async () => {
    if (rekam || K.aktif || !bolehRekam()) return;
    const S = J.keadaan,
      ini = (rekam = { henti: new AbortController(), asal: [S.mode, S.x, S.y, S.z, S.arah, S.tunduk] });
    menu(false);
    kepala(true);
    el('pulang').textContent = 'Batal';
    kabar('Mengunduh rekaman plaza…', 60);
    let R;
    try {
      R = await (
        await M.rekaman.muat()
      ).buka({ T, renderer, batal: ini.henti.signal, maju: p => kabar(`Mengunduh rekaman plaza… ${p}%`, 60) });
      if (ini.henti.signal.aborted) {
        R.tutup();
        return;
      }
      ini.asal = [S.mode, S.x, S.y, S.z, S.arah, S.tunduk];
      const dekat = S.mode === 'drone' && R.dekat(S);
      if (!dekat) {
        ini.pindah = true;
        await J.ganti('drone');
        await J.pindah(R.mulai);
      }
      R.batasi(S);
      J.segarkan();
      await R.minta(kamera);
      if (ini.henti.signal.aborted) {
        R.tutup();
        return;
      }
      R.saatUkur = ukur;
      ini.R = R;
      tepi = performance.now();
      ukur();
      el('judul').textContent = M.rekaman.nama;
      el('pulang').textContent = 'Kembali ke map';
      kabar(
        'Disusun dari rekaman drone. Orang dan kendaraan dihapus, dan bagian yang tertutup diperkirakan. W A S D untuk terbang, E naik, Q turun.',
        10,
      );
    } catch (e) {
      R?.tutup();
      if (ini.henti.signal.aborted) return;
      console.warn('rekaman gagal dibuka:', e);
      await tutupRekaman();
      kabar('Rekamannya gagal dibuka. Coba lagi nanti.', 6);
    }
  };
  const tutupRekaman = async () => {
    const r = rekam;
    if (!r) return;
    r.henti.abort();
    r.beku = true;
    el('pulang').hidden = true;
    el('kabar').classList.remove('tampil');
    if (r.R || r.pindah) await kembali(r.asal);
    r.R?.tutup();
    rekam = null;
    el('judul').textContent = M.nama;
    kepala(false);
    ukur();
  };
  if (M.rekaman) {
    const [a, b] = el('bukaRekaman').children;
    a.textContent = M.rekaman.nama;
    b.textContent = M.rekaman.isi;
    el('bukaRekaman').onclick = bukaRekaman;
    el('pulang').onclick = () => {
      el('pulang').blur();
      tutupRekaman();
    };
    tawarkan();
  }

  addEventListener('resize', ukur);
  await pilih('jalan');
  await J.pindah(M.jelajah.tempat[0]);
  try {
    if (letakLama) await kembali(letakLama.slice(1));
  } catch {
    /* mulai dari tempat pertama */
  }
  // bahan gambarnya disiapkan selagi layar muat masih tampil, supaya tidak tersendat waktu mulai jalan
  tahap('Menyalakan matahari…');
  map.ikut(kamera, 0);
  if (map.panaskan) await Promise.race([map.panaskan(), new Promise(f => setTimeout(f, 60000))]);
  // daerah tempat mulai ikut ditunggu, karena kamera pembuka langsung masuk ke sana. Sesudah ikut(): peta bayangannya baru
  // ada di sana. Ditunggu di sini, bukan sambil menggambar, karena di perangkat lambat keduanya saling menahan
  const siapMulai = letakLama ? Promise.resolve() : map.siap(...M.jelajah.tempat[0].jalan, 60).catch(() => {});
  await Promise.race([siapMulai, new Promise(f => setTimeout(f, 40000))]);
  el('pesan').remove();
  const masuk = () => {
    ukur();
    J.segarkan();
    el('alat').hidden = false;
    kabar(petunjuk() + ' Tombol Pindah membawamu ke tempat lain.', 9);
    if (!letakLama) el('bukaPindah').classList.add('sorot');
  };
  if (P) {
    P.siap(kamera, { K, tujuan: M.jelajah.tempat[0], tunggu: siapMulai });
    P.usai.then(masuk);
  } else masuk();

  // ketuk angka FPS untuk melihat beban gambarnya
  let rinci = false;
  el('fps').onclick = () => {
    rinci = !rinci;
  };
  let n = 0,
    t = performance.now(),
    lalu = t,
    tepi = 0,
    udara = false;
  const satuGambar = kini => {
    if (diam) {
      n = 0;
      t = lalu = kini;
      return;
    } // tertutup layar pilihan: map berhenti digambar
    const dt = Math.min(0.1, Math.max(0, kini - lalu) / 1000);
    K.catat((kini - lalu) / 1000);
    lalu = kini;
    if (rekam?.R) {
      if (!rekam.beku) {
        J.langkah(dt);
        if (rekam.R.batasi(J.keadaan) && kini - tepi > 9000) {
          tepi = kini;
          kabar('Rekamannya hanya bagus dilihat dari sekitar plaza.', 3);
        }
        J.segarkan();
        rekam.R.gambar(kamera);
      }
    } else {
      // dari udara jauh lebih banyak yang kelihatan: benda jauhnya disederhanakan lebih cepat (hanya berpengaruh di Ringan)
      if (K.aktif !== udara) {
        udara = K.aktif;
        map.longgar?.((udara ? 0.5 : 1) * (jaga?.kini.rinci ?? 1));
      }
      if (P?.aktif) P.langkah();
      else if (!K.langkah(dt)) {
        if (jaga?.bingkai(dt)) pasang(); // tepat sebelum menggambar, jadi kanvasnya tidak pernah tampil kosong
        J.langkah(dt);
      }
      map.ikut(kamera, dt, null, null, P?.aktif ? P.pusat : K.pusat);
      waktu?.mulai();
      map.gambar ? map.gambar(scene, kamera) : renderer.render(scene, kamera);
      waktu?.selesai();
    }
    n++;
    kini = performance.now();
    if (kini - t < 1000) return;
    const f = (n * 1000) / (kini - t);
    const b = renderer.info.render;
    el('fps').textContent =
      Math.round(f) +
      ' FPS' +
      (rinci
        ? ` · ${Math.round(b.triangles / 1000)} ribu segitiga · ${b.calls} gambar · ketajaman ${(tajam() * skala()).toFixed(2)}`
        : '');
    n = 0;
    t = kini;
  };
  renderer.setAnimationLoop(kini => {
    if (terputus) return;
    try {
      satuGambar(kini);
      runtun = 0;
    } catch (e) {
      galatGambar(e);
    }
  });
} catch (e) {
  console.error(e);
  el('pembuka')?.classList.add('gagal');
  if (!el('pesan')) document.body.append(Object.assign(document.createElement('div'), { id: 'pesan' }));
  el('pesan').textContent = 'Map gagal dimuat di perangkat ini: ' + e.message;
}
