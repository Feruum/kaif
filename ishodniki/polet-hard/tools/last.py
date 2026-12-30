import sys
from lib import *
def sm(t,a,b): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def f32(x): return np.asarray(x,np.float32)
def wing():
    a=load(f'{J}/dl/feathers_31.jpg'); H,W=a.shape[:2]; k=W/1600*1
    mn=a.min(2)
    bg=(mn>.90).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(bg,connectivity=4)
    edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))
    edge|=set(np.where((st[:,4]>600))[0]); edge-={0}
    m=1-np.isin(lab,list(edge)).astype(np.float32)
    # the drawn rule beside the cut end
    m[:, :int(130*W/1600)]*=(cv2.morphologyEx((m>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((25,25),np.uint8))[:, :int(130*W/1600)])
    yy,xx=np.mgrid[:H,:W]; s0=W/1600
    m=m*(xx>(65+(yy/s0-195)*61/467+11)*s0)
    m=parts(f32(m),.02,1)
    al=np.clip((cv2.GaussianBlur(cv2.erode(m,np.ones((5,5),np.uint8)),(0,0),1.0)-.1)/.8,0,1)
    core=(cv2.erode((al>.97).astype(np.uint8),np.ones((9,9),np.uint8))).astype(np.float32)
    rim=bleed(a,core,.5); L=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    w=((1-core)*sm(L,.45,.8))[...,None]     # only pale fringe pixels take the inner colour
    a=f32(a*(1-w)+rim*w)
    ys,xs=np.where(al>.05); a,al=a[ys.min():ys.max()+1,xs.min():xs.max()+1],al[ys.min():ys.max()+1,xs.min():xs.max()+1]
    sz=(2800,round(al.shape[0]*2800/al.shape[1]))
    a=np.clip(cv2.resize(a,sz,interpolation=cv2.INTER_AREA),0,1); al=np.clip(cv2.resize(al,sz,interpolation=cv2.INTER_AREA),0,1)
    # golden eagle tones: darker, browner, with a warm rim of light from above
    a=f32(a**1.25)
    L=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)[...,None]
    a=f32(a*np.array([1.10,.95,.78],np.float32)+sm(L,.25,.7)*np.array([.10,.045,-.01],np.float32))
    o=np.dstack([grade(paint(f32(np.clip(a,0,1)),r=2,L=5,keep=.4,sharp=.7),sat=1.15,con=.16,gam=1.02,vib=.1),al]).astype(np.float32)
    o=np.pad(o,((8,8),(8,8),(0,0))); o[...,:3]=bleed(o[...,:3],o[...,3],.3)
    save('feathers',o); meta('feathers',o,('feathers',31),cut_end=[20,int(o.shape[0]*.45)],tip=[o.shape[1]-20,int(o.shape[0]*.2)]); ready('feathers'); print('feathers',o.shape)
def yurtsrc():
    a=load(f'{J}/dl/yurt_16.jpg'); return a,a.shape[1]/2212
def poly(H,W,p,k):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[(np.array(p)*k).astype(np.int32)],255); return m
def yurt():
    a,k=yurtsrc(); H,W=a.shape[:2]
    a=a.copy(); K=lambda v:int(v*k)
    def clone(region,c0,c1):
        ys,xs=np.where(region>0); t=a[:,c0:c1]; t=np.concatenate([t,t[:,::-1]],1)
        a[ys,xs]=t[ys,(xs)%t.shape[1]]
    clone(poly(H,W,[(385,949),(540,940),(540,1361),(470,1361),(455,1330)],k),K(842),K(912))
    clone(poly(H,W,[(440,1361),(700,1361),(700,1440),(440,1440)],k),K(720),K(910))
    P=[(338,936),(755,645),(753,627),(766,615),(800,590),(830,571),(862,558),(1000,549),(1100,558),(1180,590),(1256,642),(1240,652),(1640,917),(1668,950),(1655,962),(1665,975),(1667,1100),(1679,1385),(1668,1402),(1660,1432),(1360,1446),(1220,1442),(1080,1446),(925,1446),(700,1432),(448,1432),(446,1362),(428,1200),(406,1050),(392,950)]
    b=poly(H,W,P,k)
    s=.5; small=cv2.resize((a*255).astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_AREA)[...,::-1].copy()
    bs=cv2.resize(b,(small.shape[1],small.shape[0]),interpolation=cv2.INTER_NEAREST)>0
    el=cv2.getStructuringElement(2,(17,17))
    g=np.where(bs,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8)
    g[cv2.erode(bs.astype(np.uint8),el)>0]=cv2.GC_FGD; g[cv2.dilate(bs.astype(np.uint8),el)==0]=cv2.GC_BGD
    cv2.grabCut(small,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    m=cv2.resize(((g==1)|(g==3)).astype(np.float32),(W,H))
    m=parts(cv2.GaussianBlur(m,(0,0),2),.02,1); m=f32(np.clip((refine(a,m,4)-.1)/.8,0,1))
    ys,xs=np.where(m>.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    a,m=a[y0:y1,x0:x1],m[y0:y1,x0:x1]
    sz=(2000,round(m.shape[0]*2000/m.shape[1]))
    a=np.clip(cv2.resize(a,sz,interpolation=cv2.INTER_AREA),0,1); m=np.clip(cv2.resize(m,sz,interpolation=cv2.INTER_AREA),0,1)
    o=cutout(a,m,pad=8,choke=1,edgefix=2,p=dict(r=3,L=5,keep=.35,sharp=.65),sat=1.14,con=.12,gam=1.0,warm=.045,vib=.12)[0]
    save('yurt',o); base=np.where(o[-30:,:,3].max(0)>.5)[0]
    meta('yurt',o,('yurt',16),ground=[o.shape[1]//2,o.shape[0]-10],door=dict(x=int((1078*k-x0)*2000/(x1-x0))+8,y=int((910*k-y0)*2000/(x1-x0))+8,w=int(137*k*2000/(x1-x0)),h=int(530*k*2000/(x1-x0)))); ready('yurt'); print('yurt',o.shape)
def stones():
    a,k=yurtsrc(); H,W=a.shape[:2]
    notsky=~((a[...,2]-a[...,0]>.18)&(a[...,2]>.45))
    pool=[(1750,800,2120,1230),(30,950,330,1250),(1180,500,1460,625),(1760,1000,2150,1240),(20,850,340,1100),(1690,700,1900,1000)]
    rg=np.random.default_rng(8); W2,H2=3200,760
    C=np.zeros((H2,W2,4),np.float32)
    def stone(w,h):
        x0,y0,x1,y1=[int(v*k) for v in pool[rg.integers(len(pool))]]
        cw=int(min(x1-x0,w*rg.uniform(.9,1.3))); ch=int(min(y1-y0,cw*h/w))
        cw=int(ch*w/h); x=rg.integers(x0,x1-cw+1); y=rg.integers(y0,y1-ch+1)
        t=cv2.resize(a[y:y+ch,x:x+cw],(w,h),interpolation=cv2.INTER_CUBIC)
        sk=(~notsky[y:y+ch,x:x+cw]).astype(np.uint8)
        sk=cv2.dilate(cv2.resize(sk,(w,h),interpolation=cv2.INTER_NEAREST),np.ones((7,7),np.uint8))
        if sk.any(): t=cv2.inpaint((np.clip(t,0,1)*255).astype(np.uint8),sk,9,cv2.INPAINT_TELEA).astype(np.float32)/255
        if rg.random()<.5: t=t[:,::-1]
        n=int(rg.integers(9,13)); th=np.sort(np.linspace(np.pi,2*np.pi,n)+rg.uniform(-.1,.1,n))
        r=rg.uniform(.78,1.0,n)
        px=w/2+np.cos(th)*r*w/2; py=h*.72+np.sin(th)*r*h*.72
        pts=np.c_[px,py].tolist()+[(w*.96,h),(w*.04,h)]
        m=np.zeros((h*2,w*2),np.uint8); cv2.fillPoly(m,[(np.array(pts)*2).astype(np.int32)],255,cv2.LINE_AA)
        m=f32(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA))/255
        yy,xx=np.mgrid[:h,:w].astype(np.float32)
        light=1.22-.5*(yy/h)-.22*(xx/w)
        d=cv2.distanceTransform((np.pad(m,3)>.5).astype(np.uint8),cv2.DIST_L2,5)[3:-3,3:-3]
        rim=np.clip(1-d/14,0,1)*np.clip(1-yy/(h*.55),0,1)
        t=np.clip(t*light[...,None]+rim[...,None]*np.array([.16,.11,.05],np.float32),0,1)
        return np.dstack([t,m]).astype(np.float32)
    def put(cx,by,w,h,light):
        p=stone(w,h); p[...,:3]*=light
        x=int(cx-w/2); y=int(by-h); x0,y0=max(x,0),max(y,0); x1,y1=min(x+w,W2),min(by,H2)
        q=p[y0-y:y1-y,x0-x:x1-x].copy(); al=q[...,3:]
        sh=cv2.GaussianBlur(np.pad(al[...,0],40),(0,0),12)[52:52+al.shape[0],40:-40]
        C[y0:y1,x0:x1,:3]*=(1-.45*sh*(1-al[...,0]))[...,None]
        C[y0:y1,x0:x1]=np.dstack([q[...,:3]*al,al])+C[y0:y1,x0:x1]*(1-al)
    for cnt,by,wr,hr,l in [(8,640,(330,600),(.62,1.0),.8),(11,710,(240,460),(.55,.85),.95),(22,748,(130,270),(.5,.75),1.05),(34,762,(130,220),(.45,.6),.92)]:
        for x in np.linspace(40,W2-40,cnt):
            w=int(rg.integers(*wr)); h=int(min(w*rg.uniform(*hr),by-20))
            put(x+rg.uniform(-70,70),by,w,h,l)
    al=np.clip(C[...,3],0,1); rgb=np.clip(C[...,:3]/np.maximum(al,1e-4)[...,None],0,1)
    x0,y0=int(1800*k),int(950*k); bed=cv2.resize(a[y0:y0+200,x0:x0+500],(800,170))*.45
    bed=np.concatenate([bed,bed[:,::-1]]*1,1); bed=np.concatenate([bed,bed],1)[:,:W2]
    g=al[-170:]; rgb[-170:]=rgb[-170:]*g[...,None]+bed*(1-g[...,None]); al[-170:]=np.maximum(g,np.clip(np.arange(170)/50,0,1)[:,None]*(cv2.blur(g,(201,1))>.3))
    top=max(int(np.where((al>.5).any(1))[0].min())-8,0); rgb,al=f32(rgb[top:]),f32(al[top:])
    rgb=f32(bleed(rgb,al,.6))
    o=np.dstack([grade(paint(rgb,r=3,L=4,keep=.45,sharp=.7),sat=1.2,con=.14,warm=.05,vib=.15),al]).astype(np.float32)
    save('stones-row',o); meta('stones-row',o,('yurt',16),ground=[1600,o.shape[0]-4]); ready('stones-row'); print('stones',o.shape)
for n in sys.argv[1:]: globals()[n](); gc.collect()
