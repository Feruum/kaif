import numpy as np,json
from PIL import Image
from figs import ink
exec(open('br.py').read().replace("f/font.png","f/font2.png"))
for n,k in(('tpeck','kz'),('tochre','br')):
    a=ink(np.ones((900,900),np.float32),77,k,1.5);
    if k=='kz': a[...,3]=np.clip(a[...,3].astype(int)+70,0,255)
    Image.fromarray(a).save(f'film/a/{n}.webp',quality=90)
RI={}
for n in('fn1','fn2','fd1','peaks'):
    a=np.array(Image.open(f'film/a/{n}.webp').convert('RGBA'))[...,3]>128;h,w=a.shape;c=np.linspace(0,w-1,161).astype(int);RI[n]=[round(float(np.argmax(a[:,x])/h) if a[:,x].any() else 1,4) for x in c]
J=json.load(open('film/figs.json'))
def con(n):   # frame where a foot is furthest forward while low, and where that foot is
    b=max(((max(f[:2],key=lambda p:p[0]+.9*min(0,p[1]-.8)*0),i) for i,f in enumerate(J[n]['at'])),key=lambda z:z[0][0]*J[n]['w']-(300 if z[0][1]<.72 else 0));return [b[1],b[0][0],b[0][1]]
json.dump(dict(R=RI,C={n:con(n) for n in('krun','brun','kflick','bflick')}),open('film/more.json','w'));print(open('film/more.json').read()[-260:])
