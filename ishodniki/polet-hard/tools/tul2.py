from lib import *
def L(i):
    z=np.load(f'{J}/work/tul{i}.npz'); return z['r'].astype(np.float32)/255, z['m'].astype(np.float32)/255
def place(C,i,cx,by,h,flip=False,ang=0,part=None,light=1.0,anchor='bottom'):
    r,m=L(i)
    if part: y0,y1,x0,x1=part; H,W=m.shape; r,m=r[int(y0*H):int(y1*H),int(x0*W):int(x1*W)],m[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]
    s=h/m.shape[0]; sz=(max(1,round(m.shape[1]*s)),int(h))
    pm=np.dstack([r*m[...,None],m]).astype(np.float32)
    pm=cv2.resize(pm,sz,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    if flip: pm=pm[:,::-1]
    pm=pm.copy()
    w,hh=sz
    d=int(np.hypot(w,hh))+4
    M=cv2.getRotationMatrix2D((w/2,hh),ang,1)   # pivot bottom-centre
    M[0,2]+=cx-w/2; M[1,2]+=by-hh
    H,W=C.shape[:2]
    lay=cv2.warpAffine(pm,M,(W,H),flags=cv2.INTER_LINEAR)
    lay=np.clip(lay,0,1); lay[...,:3]*=light
    C[...]=lay+C*(1-lay[...,3:])
def new(w,h): return np.zeros((h,w,4),np.float32)
def done(name,C,h,src,base=True,**an):
    m=C[...,3]; rgb=np.clip(C[...,:3]/np.maximum(m,1e-4)[...,None],0,1)
    ys,xs=np.where(m>.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    rgb,m=rgb[y0:y1,x0:x1],m[y0:y1,x0:x1]
    if h:
        s=h/m.shape[0]; sz=(round(m.shape[1]*s),h); rgb=cv2.resize(rgb,sz,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); m=cv2.resize(m,sz,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    rgb=np.clip(rgb,0,1); m=np.clip(m,0,1)
    from tul import finish
    o=finish(rgb,m); save(name,o)
    b=np.where(o[-16:,:,3].max(0)>.5)[0]
    meta(name,o,[('tulipG',i) for i in src],ground=[int(np.median(b)) if len(b) else o.shape[1]//2,o.shape[0]-8],**an); ready(name); print(name,o.shape[1],o.shape[0])
