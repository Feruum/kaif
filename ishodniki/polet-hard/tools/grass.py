from lib import *
def sm(t,a,b): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def stalks(tag,i,disp_w,horizon,x0,x1,top):
    a=load(f'{J}/dl/{tag}_{i}.jpg'); H,W=a.shape[:2]; k=W/disp_w
    a=a[int(top*k):int(horizon*k),int(x0*k):int(x1*k)]
    # sky model: per-row median of the unobstructed gradient
    S=np.median(a,axis=1,keepdims=True).astype(np.float32)
    S=cv2.GaussianBlur(S,(1,0),0,sigmaY=12)
    # horizontal brightness drift
    far=(np.abs(a-S).max(2)<.06).astype(np.float32)
    diff=(a-S)*far[...,None]
    S=S+cv2.GaussianBlur(diff,(0,0),40)/np.maximum(cv2.GaussianBlur(far,(0,0),40),.05)[...,None]
    d=np.sqrt(((a-S)**2).sum(2))
    al=sm(d,.055,.24)
    lum=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    t=sm(lum,.12,.62)[...,None]
    col=np.array([.45,.28,.08],np.float32)*(1-t)+np.array([1.0,.84,.45],np.float32)*t
    n,lab,st,_=cv2.connectedComponentsWithStats((al>.25).astype(np.uint8))
    al=al*cv2.dilate((np.isin(lab,np.where(st[:,4]>200)[0])&(lab>0)).astype(np.uint8),np.ones((3,3),np.uint8))
    h=al.shape[0]
    al=al*np.clip((h-np.arange(h,dtype=np.float32))/(h*.12),0,1)[:,None]
    return np.dstack([col*al[...,None],al]).astype(np.float32)
W,H=3300,1150
rg=np.random.default_rng(5)
C=np.zeros((H,W,4),np.float32)
def put(pm,cx,by,h,flip,light):
    s=h/pm.shape[0]; p=cv2.resize(pm,(max(1,int(pm.shape[1]*s)),int(h)),interpolation=cv2.INTER_AREA)
    if flip: p=p[:,::-1]
    p=p.copy(); p[...,:3]*=light
    x=int(cx-p.shape[1]/2); y=int(by-p.shape[0])
    x0,y0=max(x,0),max(y,0); x1,y1=min(x+p.shape[1],W),min(y+p.shape[0],H)
    if x1<=x0 or y1<=y0: return
    q=p[y0-y:y1-y,x0-x:x1-x]; C[y0:y1,x0:x1]=q+C[y0:y1,x0:x1]*(1-q[...,3:])
P1=stalks('grass',30,2212,1180,200,1950,330)
P2=stalks('grass',28,1659,1040,120,1659,60)
def blades(n,base,hmin,hmax,cols,wid):
    S=2
    im=np.zeros((H*S,W*S,3),np.uint8); m=np.zeros((H*S,W*S),np.uint8)
    for _ in range(n):
        x=rg.uniform(-60,W+60); y=base+rg.uniform(-30,60); h=rg.uniform(hmin,hmax)
        lean=rg.normal(.18,.3)*h
        p0=np.array([x,y]); p1=np.array([x+lean*.15,y-h*.75]); p2=np.array([x+lean,y-h*rg.uniform(.75,1)])
        t=np.linspace(0,1,24)[:,None]
        P=((1-t)**2*p0+2*t*(1-t)*p1+t*t*p2)*S
        w=rg.uniform(*wid)*S*(1-t[:,0]*.95)
        d=np.gradient(P,axis=0); nr=np.c_[-d[:,1],d[:,0]]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-6
        poly=np.r_[P+nr*w[:,None]/2,(P-nr*w[:,None]/2)[::-1]]
        pts=[(poly*8).astype(np.int32)]
        c=np.array(cols[rg.integers(len(cols))])*rg.uniform(.85,1.12)
        cv2.fillPoly(im,pts,[int(min(v,1)*255) for v in c],cv2.LINE_AA,3)
        cv2.fillPoly(m,pts,255,cv2.LINE_AA,3)
    a=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    c=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    c=np.clip(c/np.maximum(a,.02)[...,None],0,1)
    pm=np.dstack([c*a[...,None],a]).astype(np.float32)
    C[...]=pm+C*(1-a[...,None])
dark=[(.30,.22,.07),(.36,.30,.09),(.25,.24,.08)]
mid=[(.62,.45,.14),(.70,.54,.18),(.48,.42,.14),(.55,.36,.10)]
lite=[(.93,.74,.32),(.99,.86,.50),(.82,.62,.22),(.66,.58,.24)]
blades(1400,1130,150,520,dark,(5,12))
for x in np.linspace(80,W-80,9): put(P1 if rg.random()<.5 else P2,x+rg.uniform(-120,120),1100,rg.uniform(850,1080),rg.random()<.3,.85)
blades(1300,1160,120,420,mid,(4,10))
for x in np.linspace(200,W-200,8): put(P2 if rg.random()<.5 else P1,x+rg.uniform(-150,150),1160,rg.uniform(650,900),rg.random()<.3,1.0)
blades(1100,1190,80,330,lite,(3,8))
blades(1200,1200,50,200,mid+dark,(5,11))
# solid foot
base=np.clip((np.arange(H,dtype=np.float32)-(H-90))/60,0,1)[:,None]*np.ones((1,W),np.float32)
u=np.dstack([base*.24,base*.17,base*.06,base]).astype(np.float32)
C=C+u*(1-C[...,3:])
C=C[:,50:3250]
al=np.clip(C[...,3],0,1); rgb=np.clip(C[...,:3]/np.maximum(al,1e-4)[...,None],0,1)
top=max(int(np.where((al>.3).any(1))[0].min())-10,0); rgb,al=rgb[top:],al[top:]
rgb=bleed(rgb.astype(np.float32),al,.6).astype(np.float32)
o=np.dstack([grade(paint(rgb,r=1,L=3,keep=.65,sharp=.4,bristle=.04),sat=1.05,con=.1,warm=.02,vib=.05),al]).astype(np.float32)
save('grass-row',o)
meta('grass-row',o,[('grass',30),('grass',28)],ground=[1600,o.shape[0]],solid_from_y=int(o.shape[0]-60)); ready('grass-row'); print(o.shape)
