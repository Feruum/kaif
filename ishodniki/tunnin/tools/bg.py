import cv2,numpy as np
from PIL import Image
from carve import red
def sv(im,n,q=88): Image.fromarray(im[...,::-1] if im.shape[2]==3 else cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)).save(f'film/a/{n}.webp',quality=q,method=4);print(n,im.shape)
# dark patina: the light pecks of the old carvings are pressed into the stone
im=cv2.imread('r/slab2.jpg');im=cv2.resize(im,(2400,int(2400*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA);L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
base=cv2.GaussianBlur(cv2.medianBlur(im,31),(0,0),20);B=cv2.cvtColor(base,cv2.COLOR_BGR2LAB).astype(np.float32)
l=np.minimum(L[...,0],B[...,0]+9);w=np.clip((L[...,0]-B[...,0]-4)/10,0,1)[...,None];L[...,0]=l;L[...,1:]=L[...,1:]*(1-w)+B[...,1:]*w;L[...,0]=(L[...,0]-B[...,0])*1.15+B[...,0]*.35+42
L[...,1]=L[...,1]*.5+64+2;L[...,2]=L[...,2]*.4+128*.6-10
sv(cv2.cvtColor(L.clip(0,255).astype(np.uint8),cv2.COLOR_LAB2BGR),'rockn')
im=cv2.imread('r/cap1.jpg');im=im[int(.03*im.shape[0]):int(.74*im.shape[0])];im=cv2.resize(im,(2200,int(2200*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA);m=red(im,k=11,mn=.00003);m=cv2.dilate(m,np.ones((13,13),np.uint8));s=cv2.resize(im,None,fx=.5,fy=.5);p=cv2.inpaint(s,cv2.resize(m,(s.shape[1],s.shape[0]),interpolation=cv2.INTER_NEAREST),9,cv2.INPAINT_TELEA);p=cv2.resize(p,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC)
g=np.random.default_rng(1).normal(0,7,im.shape[:2]).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),1.1)*2;a=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),4)[...,None];o=im*(1-a)+(p+g[...,None])*a;sv(o.clip(0,255).astype(np.uint8),'rockb')
# the arch with the hole in it
im=cv2.imread('r/furada.jpg');im=cv2.resize(im,(2300,int(2300*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA);h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);b,gc,r=[im[...,i].astype(int) for i in range(3)]
sky=((b>r+18)&(b>75))|((h[...,1]<70)&(h[...,2]>150));sky=sky.astype(np.uint8);sky=cv2.morphologyEx(sky,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));n,lb,st,_=cv2.connectedComponentsWithStats(sky);sky=np.isin(lb,[i for i in range(1,n) if st[i,4]>20000]).astype(np.uint8);sky=cv2.morphologyEx(sky,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
al=255-cv2.GaussianBlur(cv2.dilate(sky,np.ones((5,5),np.uint8))*255,(0,0),1.3);im=np.clip(im*1.25+8,0,255).astype(np.uint8);sv(np.dstack([im,al]),'arch');ys,xs=np.where(lb==max([i for i in range(1,n) if st[i,0]>100 and st[i,0]+st[i,2]<1500 and st[i,1]>150],key=lambda i:st[i,4],default=1));print('hole',xs.min()/2300,xs.max()/2300,ys.min()/im.shape[0],ys.max()/im.shape[0])
im=cv2.imread('r/serra.jpg');sv(cv2.resize(im,(2000,int(2000*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA),'serra')
