# Menyiapkan langit untuk map: python3 -I alat/langit/langit.py <berkas.hdr 8k> maps/telyu/data/langit
# Sumber: Poly Haven "Sunflowers (Pure Sky)" (Sergej Majboroda, Jarod Guest), CC0, https://polyhaven.com/a/sunflowers_puresky
# Hasil, keduanya ditulis lewat lengkung film ACES (dibalik lagi oleh gfBukaLangit di maps/telyu/tampilan/grafis/inti.js, lalu ditutup kabut kemarau di gfLangitKemarau), tanpa cakram matahari:
#   awan-2k.webp   satu bola penuh 2048 x 1024: langit, warna udara, dan pantulan membaca gambar yang sama
#   awan-6k.webp   tinggi sudut -4..90 derajat saja, 6144 x 1604: hanya untuk langit yang terlihat, menyusul sesudah gambar pertama
# Matahari di foto ada di 43 derajat; tinggi sudut dipetakan ulang dan arahnya diputar sampai tepat di KUNCI (inti.js), arah cahaya di map.
# Terang dan warna rata-ratanya disamakan dengan langit rekaman di atas TULT yang dipakai sebelumnya (IRADIANS).
import sys,os,numpy as np
from PIL import Image
KUNCI=np.array([.393,.485,.781]);KUNCI/=np.linalg.norm(KUNCI);SUDUT=np.degrees(np.arcsin(KUNCI[1]));AZ=np.degrees(np.arctan2(KUNCI[2],KUNCI[0]));IRADIANS=np.array([.828,1.205,1.855])
def baca(f):
    b=open(f,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);_,h,_,w=b[i:j].split();h=int(h);w=int(w);p=j+1;d=np.frombuffer(b,np.uint8);o=np.empty((h,4,w),np.uint8)
    for y in range(h):
        p+=4
        for c in range(4):
            x=0;r=o[y,c]
            while x<w:
                n=b[p];p+=1
                if n>128:r[x:x+n-128]=b[p];p+=1;x+=n-128
                else:r[x:x+n]=d[p:p+n];p+=n;x+=n
    o=o.transpose(0,2,1).astype(np.float32);return (o[...,:3]+.5)*np.where(o[...,3:]>0,np.exp2(o[...,3:]-136),0)
def ambil(a,az,el): # derajat, bilinear
    h,w,_=a.shape;x=(az/360*w-.5)%w;y=np.clip((90-el)/180*h-.5,0,h-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[...,None];v=(y-j)[...,None];k=(i+1)%w
    return (a[j,i]*(1-u)+a[j,k]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,k]*u)*v
a=baca(sys.argv[1]);out=sys.argv[2];h,w,_=a.shape;L=a@np.array([.2126,.7152,.0722],np.float32);m=np.unravel_index(L.argmax(),L.shape);s0=90-(m[0]+.5)/h*180;a0=(m[1]+.5)/w*360;print('matahari di foto',s0,a0,'di map',SUDUT,AZ)
def el(e): # tinggi di map -> tinggi di foto
    t=np.clip(e/90,0,1);k=np.log(1-s0/90)/np.log(1-SUDUT/90);return np.where(e<0,0,90*(1-(1-t)**k))
def buat(W,H,e0,e1):
    e=el(e1-(np.arange(H)+.5)/H*(e1-e0));z=(np.arange(W)+.5)/W*360-180;E,Z=np.meshgrid(e,z,indexing='ij');n=max(1,min(2,round(w/W)));o=0
    for i in range(n):
        for j in range(n):o=o+ambil(a,Z-AZ+a0+((i+.5)/n-.5)*360/W,E+((j+.5)/n-.5)*(e1-e0)/H)
    return o/(n*n)
x=np.maximum(buat(2048,1024,-90,90),0);t=np.pi/2-(np.arange(1024)+.5)/1024*np.pi;b=np.maximum(np.sin(t),0)*np.cos(t);y=np.minimum(x,6*np.median(x[:512]));q=(y*b[:,None,None]).mean(1).sum(0)/b.sum();k=IRADIANS/q;g=(k@np.array([.2126,.7152,.0722]));k=g*(k/g)**float(sys.argv[3] if len(sys.argv)>3 else .95);print('iradians foto',q,'pengali',k)
def tulis(x,nm,mutu):
    x=np.maximum(x*k,0)*.62;y=np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1);y=np.where(y<=.0031308,y*12.92,1.055*np.maximum(y,1e-6)**(1/2.4)-.055);Image.fromarray((np.clip(y,0,1)*255+.5).astype(np.uint8)).save(f'{out}/{nm}.webp',quality=mutu,method=6);print(nm,os.path.getsize(f'{out}/{nm}.webp'))
tulis(x,'awan-2k',88);tulis(buat(6144,1604,-4,90),'awan-6k',84)
