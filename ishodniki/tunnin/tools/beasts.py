import numpy as np,cv2
from PIL import Image
from petro import noise
A='/home/ferum/Проекты/pet-projects/kaif/assets/m/fig/'
def peck(m,seed):
    H,W=m.shape;m=cv2.GaussianBlur(m,(0,0),2.4);rag=noise(H,W,5,seed)*.5+noise(H,W,13,seed+1)*.5;e=np.clip((m-.5+(rag-.5)*.42)*9+.5,0,1);g=noise(H,W,3.6,seed+2);pit=np.clip((g-.30)*7,0,1);lum=.72+.34*(noise(H,W,26,seed+3)-.5)+.42*(g-.5);edge=np.clip(cv2.GaussianBlur(e,(0,0),5)*1.7-.75,0,1);lum*=.8+.3*edge
    return np.dstack([255*lum,216*lum,158*lum,255*e*(.28+.72*pit)]).clip(0,255).astype(np.uint8)
for n,c,r in(('akboken-sheet',3,4),('zhigit-sheet',4,4)):
    i=np.array(Image.open(A+n+'.webp').convert('RGBA'));h,w=i.shape[0]//r,i.shape[1]//c;o=np.zeros_like(i)
    for k in range(r*c):
        y,x=k//c*h,k%c*w;m=i[y:y+h,x:x+w,3].astype(np.float32)/255
        if m.max()>0:o[y:y+h,x:x+w]=peck(m,300+k%3*17)
    Image.fromarray(o).save(f'film/a/{"saiga" if n[0]=="a" else "rider"}.webp',quality=88);print(n,w,h)
# carvings off the real stones: light pecks on dark patina
def carve(src,box,out,W,th,poly=None):
    im=cv2.imread(f'r/{src}.jpg');h,w=im.shape[:2];im=im[int(box[1]*h):int(box[3]*h),int(box[0]*w):int(box[2]*w)];im=cv2.resize(im,(W,int(W*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA);l=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)
    d=cv2.GaussianBlur(l,(0,0),4)-cv2.GaussianBlur(l,(0,0),W/9);m=(d>th).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    if poly is not None: q=np.zeros_like(m);cv2.fillPoly(q,[(np.array(poly)*[m.shape[1],m.shape[0]]).astype(int)],1);m*=q
    n,lb,st,_=cv2.connectedComponentsWithStats(m);keep=np.isin(lb,[j for j in range(1,n) if st[j,4]>W*W*.0012]).astype(np.float32);cv2.imwrite(f'f/{out}_m.png',keep*255)
    return keep,im
for a in[('bull',(.2,.05,.9,.92),'bull',1300,9),('horses',(.05,.1,.95,1),'horses',1400,8),('people',(0,0,1,1),'people',1400,9)]: carve(*a)
b=np.hstack([cv2.resize(cv2.imread(f'f/{n}_m.png'),(700,600)) for n in('bull','horses','people')]);cv2.imwrite('f/carve.jpg',b)
