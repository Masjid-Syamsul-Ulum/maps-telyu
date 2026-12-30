# Foto tanah tambahan (CC0) untuk mutu Tinggi dan Ultra di komputer: rumput bercampur gulma, helai, tanah berkerikil, aspal dari udara, beton lapuk, rumput kering.
#   python3 -I alat/bahan/tanah.py <folder unduhan sementara>      (perlu pillow dan numpy)
# Tiap foto satu berkas bahan/1k/<nama>.webp: warna dibagi rata-ratanya sendiri, akar(nisbah/4), sama dengan bahan.py.
import sys, os, io, subprocess, zipfile
import numpy as np
from PIL import Image
S = sys.argv[1]; KELUAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../maps/telyu/data/bahan/1k')
# nama -> (aset, mutu webp)
DAFTAR = {'petak': ('Ground037', 62), 'gulma': ('Ground003', 60), 'helai': ('Grass004', 52), 'kersik': ('grass_path_2', 62),
  'aspaludara': ('aerial_asphalt_01', 58), 'cor': ('dirty_concrete', 66), 'nodabeton': ('damaged_concrete_floor', 64), 'layu': ('withered_grass', 54)}
os.makedirs(S, exist_ok=True)
def unduh(k):
    f = f'{S}/{k}.jpg'
    if not os.path.exists(f):
        if k[0].isupper():  # ambientCG
            z = subprocess.check_output(['curl', '-sfL', f'https://ambientcg.com/get?file={k}_2K-JPG.zip']); open(f, 'wb').write(zipfile.ZipFile(io.BytesIO(z)).read(f'{k}_2K-JPG_Color.jpg'))
        else: subprocess.run(['curl', '-sf', '-o', f, f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/{k}/{k}_diff_2k.jpg'], check=True)
    return Image.open(f).convert('RGB')
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
total = 0
for nama, (k, q) in DAFTAR.items():
    w = lin(np.asarray(unduh(k), np.float32) / 255); w = w.reshape(1024, 2, 1024, 2, 3).mean((1, 3)); r = w.mean((0, 1)); w = w / r
    f = f'{KELUAR}/{nama}.webp'; Image.fromarray((np.sqrt(np.clip(w / 4, 0, 1)) * 255 + .5).astype(np.uint8)).save(f, quality=q, method=6)
    total += os.path.getsize(f); print(nama, k, 'rata', r.round(3), 'simpangan', w.mean(2).std().round(3), os.path.getsize(f) // 1024, 'KB')
print(total // 1024, 'KB')
