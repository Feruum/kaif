import cv2,numpy as np
from PIL import Image
def P(im,p):
    h,w=im.shape[:2];m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[(np.array(p)*[w/100,h/100]).astype(np.int32)],255);return m
def refine(im,m,band,it=4):   # let the edge find itself inside a band round the hand-drawn line
    s=.35;a=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);b=cv2.resize(m,(a.shape[1],a.shape[0]));k=np.ones((band,band),np.uint8)
    g=np.where(b>127,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8);g[cv2.erode(b,k)>127]=cv2.GC_FGD;g[cv2.dilate(b,k)<127]=cv2.GC_BGD
    cv2.grabCut(a,g,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK);r=np.isin(g,(1,3)).astype(np.uint8)*255;r=cv2.medianBlur(r,5);return cv2.GaussianBlur(cv2.resize(r,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),1.6)
def sv(n,im,m=None): Image.fromarray(cv2.cvtColor(im if m is None else np.dstack([im,m]),cv2.COLOR_BGR2RGB if m is None else cv2.COLOR_BGRA2RGBA)).save(f'film/a/{n}.webp',quality=88,method=4)
B=[(100,101),(0,101)]
n=cv2.imread('r/favn.jpg');n=np.clip(n.astype(np.float32)*1.12,0,255).astype(np.uint8);sv('fn0',n)
sv('fn1',n,refine(n,P(n,[(0,27),(2,30),(3,35),(8,40),(12,38),(17,39),(22,40),(25,39),(28,33),(28.5,27),(33,23),(40,18),(46,14.5),(51,12.5),(55,15),(59,18.5),(61,20),(70,20),(74,22),(80,26),(88,30),(95,34),(100,37)]+B),13))
sv('fn2',n,cv2.GaussianBlur(P(n,[(0,45),(5,42),(9,39.5),(12,38),(17,39.5),(24,40),(30,37),(36,39),(42,44),(50,50.5),(56,51.5),(60,56),(64,59),(70,60),(75,57),(80,61),(84,70),(100,72)]+B),(0,0),5))
d=cv2.imread('r/favd.jpg');l=cv2.cvtColor(d,cv2.COLOR_BGR2HSV).astype(np.float32);l[...,1]*=1.35;l[...,2]*=1.05;d=cv2.cvtColor(l.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR);sv('fd0',d)
sv('fd1',d,refine(d,P(d,[(0,15),(5,23),(9,33),(13,31),(17,34),(20,30),(20.5,23),(23,23.5),(24,16),(26,13),(31,13),(36,18),(39,21),(44,22),(50,28),(58,34),(66,40),(71,47),(75,49),(76,45),(80,45),(82,46),(83,50),(87,43),(93,37),(95,27),(98,28),(100,32)]+B),17))
sv('fd2',d,cv2.GaussianBlur(P(d,[(0,38),(6,42),(10,33),(17,34),(23,33),(28,36),(33,45),(38,49),(46,50),(50,57),(56,60),(62,58),(68,55),(72,53),(76,50),(84,52),(88,50),(100,47)]+B),(0,0),5))
v=cv2.imread('r/favnv.jpg');sv('roofs',np.clip(v[900:].astype(np.float32)*1.15,0,255).astype(np.uint8),cv2.GaussianBlur(P(v,[(0,34),(1,33.4),(23,33.2),(23.4,34),(22.6,45),(35,45.5),(41.3,46),(41.5,50.5),(46,51.5),(60,55),(61,57),(70,54),(72,52.5),(86,52.5),(87,59),(92,60),(93,63),(100,64)]+B),(0,0),1.4)[900:])
Z=[]
for k,x in(('fn1',(255,0,255)),('fn2',(255,0,255)),('fd1',(255,0,255)),('fd2',(255,0,255)),('roofs',(255,0,255))):
    i=Image.open(f'film/a/{k}.webp');i.thumbnail((900,600));g=Image.new('RGB',i.size,x);g.paste(i,(0,0),i);Z.append(np.array(g)[...,::-1])
c=cv2.resize(cv2.imread('r/favc.jpg')[1200:],(900,316));
for t in range(1,20): cv2.line(c,(45*t,0),(45*t,316),(255,255,0),1);cv2.putText(c,str(t*5),(45*t+2,10),0,.35,(0,0,255),1)
W=lambda a:np.pad(a,((0,420-a.shape[0]),(0,900-a.shape[1]),(0,0))) if a.shape[0]<=420 else np.pad(a[:420],((0,0),(0,900-a.shape[1]),(0,0)))
Z=[W(a) for a in Z+[c]];cv2.imwrite('f/lay.jpg',np.vstack([np.hstack(Z[i:i+2]) for i in(0,2,4)]))
