from lib import *
a=load(f'{J}/dl/camera_7.jpg',w=2350)
# remove lens lettering: smear the printed ring along its own circle
c=(1215,757)
pol=cv2.warpPolar(a,(256,2048),c,256,cv2.INTER_CUBIC|cv2.WARP_POLAR_LINEAR)
t=np.concatenate([pol[-200:],pol,pol[:200]])
from scipy.ndimage import percentile_filter
band=t[:,150:215]
sm=percentile_filter(band,35,size=(231,1,1),mode='nearest')
t[:,150:215]=cv2.GaussianBlur(sm,(1,9),0,sigmaY=3)
pol2=t[200:-200]
back=cv2.warpPolar(pol2,(a.shape[1],a.shape[0]),c,256,cv2.INTER_CUBIC|cv2.WARP_POLAR_LINEAR|cv2.WARP_INVERSE_MAP)
yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]; rr=np.hypot(xx-c[0],yy-c[1])
w=np.clip((rr-153)/4,0,1)*np.clip((212-rr)/4,0,1)
a=(a*(1-w[...,None])+back*w[...,None]).astype(np.float32)
m=cv2.imread(f'{J}/work/cam_gc.png',0).astype(np.float32)/255
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7))); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(23,23)))
m=parts(cv2.GaussianBlur(m,(0,0),2),.02,1); m=np.clip((refine(a,cv2.GaussianBlur(m,(0,0),1),6)-.15)/.7,0,1)
al=m
o=cutout(a,al,choke=1,edgefix=2,p=dict(r=2,L=3,keep=.5,sharp=.5,bristle=.04),sat=1.08,con=.1,gam=1.08,vib=.08)[0]
o=np.clip(cv2.resize(o,(round(o.shape[1]*1200/o.shape[0]),1200),interpolation=cv2.INTER_AREA),0,1)
save('camera',o); meta('camera',o,('camera',7),wrist_bottom=[o.shape[1]//2,o.shape[0]-8]); ready('camera'); print(o.shape)
