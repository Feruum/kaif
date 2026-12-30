import sys;from lib import *
tiles=[]
for i in (7,20,16,41,12,22,4,11):
    a=load(f'{J}/dl/tulipG_{i}.jpg',long=2600)
    m=seg(a)
    cv2.imwrite(f'{J}/work/m_t{i}.png',(m*255).astype(np.uint8))
    o=a*m[...,None]+(1-m[...,None])*np.array([1,0,1],np.float32)
    s=600/max(a.shape[:2]); t=cv2.resize(o,None,fx=s,fy=s)
    c=np.zeros((600,600,3),np.float32); c[:t.shape[0],:t.shape[1]]=t
    tiles.append(c)
s=np.vstack([np.hstack(tiles[:4]),np.hstack(tiles[4:])])
Image.fromarray((s*255).astype(np.uint8)).save(f'{J}/work/tul.jpg')
