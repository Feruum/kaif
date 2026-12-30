import cv2,numpy as np
from PIL import Image
src=open('lay.py').read();exec(src[:src.index("n=cv2.imread('r/favn.jpg')")])
rd=lambda n,w:(lambda i:cv2.resize(i,(w,w*i.shape[0]//i.shape[1]),interpolation=cv2.INTER_AREA))(cv2.imread(f'r/{n}.jpg'))
s=rd('sugar',3400);h,w=s.shape[:2]
top=s[:int(h*.13)];up=cv2.resize(top[::-1],(w,int(h*.42)),interpolation=cv2.INTER_CUBIC)
sv('sg0',np.vstack([up,s]))
sv('sg1',s,refine(s,P(s,[(25,43.5),(27,41.5),(36,38.5),(45,34),(46.5,28),(48.5,21),(50.5,19),(53,19.7),(55,25),(56.5,31),(60,31),(64,29.5),(69,31),(72,36),(75.5,42.5),(86,42),(87,37.5),(95,33.5),(100,31),(100,60),(25,60)]),13))
A=np.array(Image.open('film/a/sg1.webp'));A[...,3]=(A[...,3]*np.clip((np.arange(w)/w-.25)/.05,0,1)[None]).astype(np.uint8);A[int(.52*h):,:,3]=(A[int(.52*h):,:,3]*np.clip(1-(np.arange(h-int(.52*h))/h)/.07,0,1)[:,None]).astype(np.uint8);Image.fromarray(A).save('film/a/sg1.webp',quality=88)
sv('sg2',s,cv2.GaussianBlur(P(s,[(0,46),(5,46.6),(9,47),(12,50),(20,51.5),(20,58),(15,63),(17,68),(30,69.6),(40,70),(53.8,69.5),(54,65),(59,65),(59.4,69),(64,67.5),(70,62),(75,56),(80,51),(88,51),(100,49),(100,101),(0,101)]),(0,0),3))
v=rd('wave',3400);l=cv2.cvtColor(v,cv2.COLOR_BGR2HSV).astype(np.float32);l[...,1]*=1.15;v=cv2.cvtColor(l.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR);sv('wave',v)
o=cv2.imread('r/wave.jpg');h,w=o.shape[:2];c=o[int(.10*h):int(.42*h),int(.68*w):int(.905*w)];f=c.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
m=np.clip((g-r+14)/16,0,1)*np.clip((g-b-10)/22,0,1);m=cv2.morphologyEx((m*255).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));H,W=m.shape
yy,xx=np.mgrid[:H,:W];m=(m*np.clip((.93-np.hypot((xx-W*.5)/(W*.5),(yy-H*.47)/(H*.52)))*9,0,1)).astype(np.uint8);sv('crown',c,cv2.GaussianBlur(m,(0,0),.8))
p=cv2.imread('r/prom.jpg');h,w=p.shape[:2];x0,x1,y0,y1=[int(q) for q in(.64*w,.945*w,.005*h,.655*h)];c=p[y0:y1,x0:x1];f=c.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
m=np.clip((np.maximum(r,g)-b-2)/20,0,1);m=np.maximum(m,np.clip((95-f.max(2))/25,0,1));m[(f.min(2)>190)]=0
q=np.zeros(c.shape[:2],np.uint8);X=lambda a,d:(int(a*w/100-x0),int(d*h/100-y0));cv2.fillPoly(q,[np.array([X(*z) for z in[(64,28),(66,14),(75,0),(86,0),(94.4,19),(94.4,22.6),(88,24.5),(86,30),(85.5,37),(81.5,35),(79.6,33.5),(80.8,50),(80.5,61),(79.2,61),(78.7,50),(77.3,32),(75,29.5),(70,33),(64,29)]],np.int32)],255)
q=cv2.GaussianBlur(q,(0,0),2)/255;m=(m*q*255).astype(np.uint8);sv('palm',c,m)
k=(c.astype(np.float32)*[.62,.34,.26]);sv('palmn',np.clip(k,0,255).astype(np.uint8),m)
R_=np.array(Image.open('film/a/roofs.webp').convert('RGBA')).astype(np.float32);R_[...,:3]=R_[...,:3]*[.34,.16,.16]+[14,4,8];Image.fromarray(R_.clip(0,255).astype(np.uint8)).save('film/a/roofsk.webp',quality=85)
t=np.array(Image.open('film/a/steppe.webp').convert('RGB'))[...,::-1];gr=t[int(t.shape[0]*.52):];H,W=gr.shape[:2];rng=np.random.default_rng(3);M=np.zeros((H,W),np.uint8);cv2.rectangle(M,(0,int(H*.5)),(W,H),255,-1)
for i in range(900):
    x=rng.uniform(0,W);t0=rng.uniform(.02,.42)*H*(.6+.4*np.sin(x/90)**2+.0);d=rng.normal(0,46);cv2.fillPoly(M,[np.array([(x-5,H*.55),(x+d*.5-2,H*.3),(x+d,t0),(x+d*.5+4,H*.3),(x+7,H*.55)],np.int32)],255,cv2.LINE_AA)
sv('grass',gr,M)
n=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(900,900)).astype(np.float32),(0,0),14);n2=cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,(900,900)).astype(np.float32),(0,0),1.6,sigmaY=9);n=n/n.std()+n2/n2.std()*.5
a=np.clip((n-.2)*70,0,120).astype(np.uint8);sv('tbrush',np.zeros((900,900,3),np.uint8),a)
Z=Image.new('RGB',(2000,1500),(200,60,200))
for i,k in enumerate(('sg0','sg1','sg2','crown','palm','palmn','grass','wave')):
    im=Image.open(f'film/a/{k}.webp').convert('RGBA');print(k,im.size);im.thumbnail((490,740));Z.paste(im,(i%4*500,i//4*750),im)
Z.save('ref/cut.jpg')
