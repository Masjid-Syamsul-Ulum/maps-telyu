# Susunan tiap petak (dijalankan dari atlas.py). Sudut: 0 ke kanan, positif ke bawah gambar; z ke arah kamera.
def acak(L): return L[int(rng.integers(len(L)))]
def daunKet(p, x, y, b, L, z, k=1):
  muda = rng.random() < .1; tua = rng.random() < .025
  p.helai('kuning' if tua else acak(['obo', 'peri', 'peri', 'sear']), x, y, b, L, z=z, el=R(-.25, .95), gulung=R(-.8, .8), lengkung=R(-.1, .8), lipat=R(.08, .3), w=R(.8, 1.02), k=k*R(.72, 1.3)*(1.35 if muda else 1), tint=(1.12, 1.05, .8) if muda else (R(.88, 1.12), 1, R(.8, 1.1)))
for v in range(8):
  @ke(f'ket{v}', target=(70, 94, 36), ao=.8)
  def _(p, w, h):
    x, y, a = 2., h*.57, R(-.12, .04); n = 8; P = [(x, y)]; T = []
    for i in range(1, n+1): a = a*.6+(1 if i % 2 else -1)*R(.05, .22)-.015; x += math.cos(a)*(w-52)/n; y += math.sin(a)*(w-52)/n; P.append((x, y)); T.append((x, y, a, i))
    p.batang(P, 3.4, 1.4, KAYU)
    for x, y, a, i in T:
      for s in (-1, 1):
        if rng.random() < .15: continue
        b = a*.5+s*R(.62, 1.15); l = min(R(28, 100)*(1-.6*(i/n)**1.7), ((y if s < 0 else h-y)-24)/abs(math.sin(b))); X, Y, z = x+math.cos(b)*l, y+math.sin(b)*l, R(-8, 16); p.batang([(x, y, 0), (X, Y, z)], 1.7, .9, KAYU)
        # roset di ujung tunas pendek: 5-7 daun melingkar, dan beberapa di sepanjang ranting
        for j in range(int(R(5, 8))): c = b+(j/6-.5)*3.6+R(-.3, .3); daunKet(p, X, Y, c, R(24, 40)*(1-.25*abs(j/6-.5)), z+R(0, 6))
        d = 12.
        while d < l-10: t = d/l; daunKet(p, x+(X-x)*t, y+(Y-y)*t, b+acak([-1, 1])*R(.5, 1.3), R(20, 34), z*t+R(-3, 3), .9); d += R(11, 19)
      if i < n: daunKet(p, x, y, a+acak([-1, 1])*R(.5, 1.2), R(20, 32), 2, .9)
    for j in range(7): daunKet(p, x, y, a+(j/6-.5)*3, R(26, 42), 8+R(0, 5), 1.05)
for v in range(4):
  @ke(f'jari{v}', target=(82, 100, 62), ao=.6)
  def _(p, w, h):
    n = (7, 5, 6, 7)[v]; X, Y = 62, h/2+R(-8, 8); p.batang([(2, h/2), (30, h/2+3), (X, Y)], 3.4, 2.6, (128, 128, 82))
    for i in sorted(range(n), key=lambda q: rng.random()): t = (i/(n-1)-.5)*2; p.helai('jari', X, Y, t*1.2+R(-.08, .08), (184-52*t*t)*R(.86, 1.02), z=R(0, 3), el=R(-.05, .35), gulung=R(-.4, .4), lengkung=R(.3, .9), lipat=R(.15, .35), w=R(.62, .78), k=R(.8, 1.25), belok=t*R(-.1, .4))
@ke('halus', target=(76, 94, 42), ao=.85, jangkau=16)
def _(p, w, h):
  for i in range(30): a = R(0, 6.3); d = math.sqrt(rng.random())*w*.3; b = a+R(-.7, .7); L = R(92, 140); p.helai('jaka', w/2+math.cos(a)*d-math.cos(b)*46, h/2+math.sin(a)*d-math.sin(b)*46, b, L, z=R(-14, 14)+i*.5, el=R(-.3, .5), gulung=R(-.7, .7), lengkung=R(0, .9), lipat=R(0, .2), w=R(.75, 1), k=R(.7, 1.3), tint=(R(.88, 1.14), 1, R(.8, 1.1)))
@ke('lebar', target=(72, 92, 40), ao=.85, jangkau=14)
def _(p, w, h):
  # beberapa ranting dari tengah, daun berselang-seling di kiri kanannya
  for i in range(24):
    a = i*2.4+R(-.3, .3); l = R(50, 98); x0, y0 = w/2+R(-46, 46), h/2+R(-46, 46); z = R(-14, 14); X, Y = [min(w-22, max(22, q)) for q in (x0+math.cos(a)*l, y0+math.sin(a)*l)]; a = math.atan2(Y-y0, X-x0); p.batang([(x0, y0, z-4), (X, Y, z+5)], 1.8, .8, KAYU)
    for j in range(9): t = (j+.6)/9; s = 1 if j % 2 else -1; p.helai(acak(['pulau', 'pulau', 'anth', 'obo']), x0+(X-x0)*t, y0+(Y-y0)*t, a+(s*R(.55, 1.15) if j < 8 else 0), R(30, 46), z=z+R(-2, 6), el=R(-.2, .9), gulung=R(-.7, .7), lengkung=R(.2, 1), lipat=R(.1, .3), w=R(.82, 1.05), k=R(.7, 1.3), tint=(R(.85, 1.1), 1, R(.8, 1.1)))
@ke('perdu', target=(92, 104, 62), ao=.85, jangkau=12)
def _(p, w, h):
  for i in range(95): a = R(0, 6.3); d = math.sqrt(rng.random())*w*.4; b = a+R(-1, 1); L = R(48, 76); p.helai('boks', w/2+math.cos(a)*d-math.cos(b)*30, h/2+math.sin(a)*d-math.sin(b)*30, b, L, z=R(-10, 10)+i*.14, el=R(0, .9), gulung=R(-.6, .6), lengkung=R(-.3, .5), lipat=.1, k=R(.6, 1.35), tint=(R(.9, 1.12), 1, R(.85, 1.1)))
@ke('mangga', target=(54, 74, 36), ao=.8)
def _(p, w, h):
  p.batang([(w/2, 2), (w/2, 40)], 4, 3, KAYU)
  for cx, cy in ((.5, 30), (.3, 62), (.7, 58), (.5, 84)):
    cx *= w; p.batang([(w/2, 22), (cx, cy)], 3, 2, KAYU)
    for i in range(14): t = i/13*2-1; p.helai(acak(['anth', 'pulau', 'lanset']), cx, cy, PI/2+t*1.75+R(-.1, .1), R(76, 122), z=R(0, 10), el=R(-.1, .7), gulung=R(-.7, .7), lengkung=R(.3, 1.1), lipat=R(.1, .3), w=R(.55, .75), k=R(.7, 1.3), belok=-t*R(.1, .5))
@ke('ungu', target=(66, 36, 44), ao=.7)
def _(p, w, h):
  for i in range(6):
    a = -PI/2+(i/5-.5)*1.1+R(-.12, .12); x, y = w/2+(i-2.5)*5, h-2; P = [(x, y)]; z = R(-10, 10)
    for j in range(6):
      a += R(-.2, .2); x += math.cos(a)*R(24, 38); y += math.sin(a)*R(24, 38); P.append((x, y))
      if j > 1:
        for q in range(4): b = a+R(-1.9, 1.9); p.helai(acak(['sear', 'obo']), x, y, b+(.5*np.sign(math.cos(b)) if math.sin(b) < 0 else 0), R(22, 40), z=z+R(0, 8), el=R(-.1, .8), gulung=R(-.7, .7), lengkung=R(.2, 1), k=R(.55, 1.4), tint=(R(.8, 1.2), 1, 1))
    p.batang(P, 2.4, 1, (84, 65, 58), z)
@ke('tunas', target=(80, 98, 46), ao=.4)
def _(p, w, h):
  for x, a, L in ((42, 2, 78), (66, 1.45, 104), (88, 1.05, 86), (54, 2.7, 46), (80, .3, 42)): p.batang([(64, 3), (x, 14)], 2, 1.4, KAYU); p.helai('pulau', x, 13, a, L, z=R(0, 5), el=R(0, .5), gulung=R(-.4, .4), lengkung=R(.2, .7), k=R(.8, 1.2), belok=R(-.2, .2))
@ke('bunga', ao=.5)
def _(p, w, h):
  for a in (2.5, .7, 1.5): p.helai('pulau', 62, 60, a, R(44, 58), z=-6, k=.5, el=.1)
  for j in range(11): p.helai('sear', 62+R(-9, 9), 50+R(-8, 8), j*1.15+R(-.2, .2), R(26, 40), z=j*.6, el=R(.2, .9), lengkung=R(.2, .9), w=1.2, tint=(5.2, .22, .8), k=R(.6, 1.1))
@ke('pita', target=(84, 108, 54), ao=.8)
def _(p, w, h):
  for i in range(34): s = R(-1, 1); p.helai('pita', w/2+s*46, h-2, -PI/2+s*.42, R(140, 232), z=R(-12, 14), el=R(-.1, .45), gulung=R(-.8, .8), lengkung=R(.3, 1.4), lipat=.2, w=R(.7, 1.05), k=R(.65, 1.3), belok=s*R(.1, .9))
@ke('heli', target=(100, 126, 46), ao=.75)
def _(p, w, h):
  for i in range(6):
    s = (i/5-.5)*2; x0 = w/2+s*34; a = -PI/2+s*.5; Hh = R(150, 200); z = R(-10, 10); p.batang([(x0, h, z), (x0+math.cos(a)*Hh, h+math.sin(a)*Hh, z)], 4, 2, (140, 150, 80))
    for j in range(2, 9): t = j/8.5; p.helai('lebar', x0+math.cos(a)*Hh*t, h+math.sin(a)*Hh*t, a+(1 if j % 2 else -1)*R(.5, .95), R(56, 88), z=z+R(0, 6), el=R(0, .7), gulung=R(-.5, .5), lengkung=R(.3, 1.1), w=R(.85, 1), k=R(.7, 1.25))
@ke('tiang', target=(62, 82, 42), ao=.8)
def _(p, w, h):
  p.batang([(w/2, 2), (w/2, h*.5)], 3, 2, KAYU)
  for s in (-1, 1): p.batang([(w/2, 6), (w/2+s*44, 50), (w/2+s*66, 104)], 2.2, 1.2, KAYU)
  for i in range(40): x = R(-1, 1); p.helai(acak(['lanset', 'pulau']), w/2+x*(26+62*rng.random()), 8+rng.random()*(h-122), PI/2-x*.8+R(-.3, .3), R(60, 100), z=R(-10, 14), el=R(-.2, .6), gulung=R(-.8, .8), lengkung=R(.2, .9), w=R(.6, .8), k=R(.65, 1.35), tint=(.8, 1, .9), belok=R(-.3, .3))
@ke('pisang', target=(104, 134, 54), ao=.3)
def _(p, w, h):
  p.helai('lebar', w/2, h-2, -PI/2, h*.96, i=1, lipat=.12, lengkung=.2, w=1.38, ns=4); p.batang([(w/2, h, 9), (w/2, 22, 9)], 4.5, 2, (180, 192, 118))
  for i in range(16): # sobekan melintang
    s = 1 if i % 2 else -1; y = R(24, h-50); q = R(1.2, 4); m = R(14, 34)
    for t in np.linspace(R(.15, .45), 1.05, 80): X, Y = int((w/2+s*60*t)*K), int((y-m*t)*K); r = int(q*t*K/2)+1; p.Z[max(0, Y-r):Y+r, max(0, X-r):X+r] = -1e6
@ke('palem', target=(84, 112, 44), ao=.3)
def _(p, w, h): p.helai('pakis', w/2, h-2, -PI/2, h*.97, i=1, lipat=.2, lengkung=.3, w=1.75)
@ke('gulma', target=(74, 92, 44), ao=.8)
def _(p, w, h):
  for i in range(95): s = R(-1, 1); L = R(60, 226)*(1-.4*abs(s)); p.helai(acak(['rumput', 'bilah', 'rumput', 'bilah', 'kering']), w/2+s*86, h-1, -PI/2+s*.5+R(-.2, .2), L, z=R(-14, 14), el=R(-.1, .5), gulung=R(-.9, .9), lengkung=R(.1, 1.3), w=R(.8, 1.4), k=R(.6, 1.35), belok=s*R(0, 1))
@ke('runcing', target=(118, 136, 92), ao=.7)
def _(p, w, h):
  for i in range(24): s = R(-1, 1); p.helai('kaku', w/2+s*14, h-1, -PI/2+s*1.15, R(84, 116), z=R(-6, 12), el=R(0, .5), gulung=R(-.4, .4), lengkung=R(-.1, .3), lipat=.35, w=.9, k=R(.75, 1.2))
# jerami: helai rumput kering rebah
@ke('tikar', target=(140, 108, 76), ao=.85, jangkau=6)
def _(p, w, h):
  for i in range(1500): a = R(0, 6.3); d = math.sqrt(rng.random())*w*.41; t = i/1500; b = R(0, 6.3); L = R(36, 96); g = i % 11 == 0; p.helai('rumput' if g else 'kering', w/2+math.cos(a)*d-math.cos(b)*L/2, h/2+math.sin(a)*d-math.sin(b)*L/2, b, L, z=-6+12*t+R(-2, 2), el=R(-.15, .15), gulung=R(-1, 1), lengkung=R(-.2, .3), w=R(.8, 1.6), k=R(.6, 1.35)*(.45 if g else 1), belok=R(-1.6, 1.6), ns=1, tint=(R(.95, 1.1), 1, R(.85, 1.05)))
for r in ('jr0', 'jr1'):
  @ke(r, target=(150, 118, 82), ao=.8, jangkau=8, tepi=1)
  def _(p, w, h):
    for i in range(330): s = R(-1, 1); L = R(50, 176)*(1.05-.25*i/330); g = i % 7 == 0; p.helai('rumput' if g else 'kering', R(4, w-4), h+R(-4, 3), -PI/2+R(-.7, .7), L, z=R(-14, 14), el=R(-.1, .5), gulung=R(-1, 1), lengkung=R(0, 1.3), w=R(.7, 1.3), k=R(.6, 1.35)*(.45 if g else 1), belok=R(-1.2, 1.2), ns=1)
for i in range(8):
  @ke(f'gugur{i}', ao=.3, target=((204, 174, 128), (184, 148, 102), (196, 170, 134), (160, 122, 82), (150, 98, 54), (126, 80, 50), (178, 134, 66), (108, 74, 52))[i])
  def _(p, w, h):
    if i < 4: p.helai('lanset', 5, h/2, R(-.05, .05), 114, i=i, w=1.15, lengkung=R(.2, .7), el=.15, lipat=.3, belok=R(-.3, .3))
    else: p.helai('kuning' if i == 6 else 'coklat', 8, h/2, 0, 106, i=i+(1 if i == 6 else 0), w=1.15, lengkung=R(.3, .8), el=.2, lipat=R(.1, .35), belok=R(-.2, .2))
