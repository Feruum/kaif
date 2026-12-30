from lib import *
def sm(t,a,b): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def cloud(name,src,box,width,clip=None):
    a=load(f'{J}/dl/clouds_{src}.jpg'); H,W=a.shape[:2]; k=W/(1920 if src==4 else 2576)
    x0,y0,x1,y1=[int(v*k) for v in box]; a=a[y0:y1,x0:x1]; H,W=a.shape[:2]
    r=a[...,0]
    # sky red channel: fitted as a smooth quadratic surface over clear-sky pixels
    yy,xx=np.mgrid[:H,:W].astype(np.float32); xx/=W; yy/=H
    sky=(a[...,2]-a[...,0]>.22)
    A=np.stack([np.ones_like(xx),xx,yy,xx*xx,yy*yy,xx*yy],-1)
    S=np.dstack([A@np.linalg.lstsq(A[sky][::37],a[...,c][sky][::37],rcond=None)[0] for c in range(3)]).astype(np.float32)
    chroma=1-(a[...,2]-r)/np.maximum(S[...,2]-S[...,0],.15)
    al=np.maximum(sm(r-S[...,0],.035,.36),sm(chroma,.14,.68))
    core=parts((al>.5).astype(np.float32),.01,1)
    near=cv2.GaussianBlur(cv2.dilate((core>0).astype(np.float32),np.ones((41,41),np.uint8)),(0,0),14)
    al=al*near
    if clip is not None:   # soft lower edge where the cloud runs into its neighbours
        al=al*sm((.95-yy)+.02*np.sin(xx*19),0,clip)
    al=al*sm(np.minimum(xx,1-xx),0,.03)*sm(np.minimum(yy,1-yy),0,.02)
    fg=np.clip((a-(1-al[...,None])*S)/np.maximum(al,.35)[...,None],0,1)
    fg=bleed(fg,al,.6)
    L=cv2.cvtColor(fg.astype(np.float32),cv2.COLOR_RGB2GRAY)
    t=sm(L,.4,.97)[...,None]
    col=np.array([.60,.62,.78],np.float32)*(1-t)+np.array([1.0,.97,.91],np.float32)*t   # lilac shade, cream light
    fg=fg*.25+col*.75
    ys,xs=np.where(al>.03); fg,al=fg[ys.min():ys.max()+1,xs.min():xs.max()+1],al[ys.min():ys.max()+1,xs.min():xs.max()+1]
    sz=(width,round(al.shape[0]*width/al.shape[1]))
    fg=cv2.resize(fg.astype(np.float32),sz,interpolation=cv2.INTER_CUBIC); al=np.clip(cv2.resize(al.astype(np.float32),sz),0,1)
    fg=paint(np.clip(fg,0,1),r=4,L=7,keep=.3,sharp=.6,bristle=.02)
    o=np.dstack([fg,al]).astype(np.float32); o=np.pad(o,((8,8),(8,8),(0,0)),mode='constant')
    o[...,:3]=bleed(o[...,:3],o[...,3],.05)
    save(name,o); meta(name,o,('clouds',src),centre=[o.shape[1]//2,o.shape[0]//2]); ready(name); print(name,o.shape)
cloud('cloud-1',4,(955,295,1520,835),1100)
cloud('cloud-2',7,(820,250,1960,1280),1500)
cloud('cloud-3',3,(320,330,1210,740),1400)
cloud('cloud-4',9,(300,930,960,1380),1300,clip=.22)
