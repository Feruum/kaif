import sys
from lib import *
def sm(t,a,b): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def f32(x): return np.asarray(x,np.float32)
def inpaint(a,m,r=5):
    u=(np.clip(a,0,1)*255).astype(np.uint8); return f32(cv2.inpaint(u,m.astype(np.uint8),r,cv2.INPAINT_TELEA))/255
def peaks():
    a=load(f'{J}/dl/peaks_12.jpg'); H,W=a.shape[:2]; k=W/2212
    P=[(0,990),(40,985),(75,975),(110,995),(150,985),(190,972),(230,978),(270,970),(330,955),(365,930),(385,905),(420,860),(450,850),(470,825),(510,790),(540,785),(560,800),(590,790),(640,760),(700,720),(730,692),(780,685),(860,690),(900,700),(955,715),(1010,712),(1065,690),(1090,674),(1110,685),(1170,705),(1210,712),(1260,725),(1330,720),(1400,725),(1440,708),(1480,710),(1500,730),(1560,745),(1600,780),(1650,820),(1680,880),(1720,920),(1745,955),(1780,975),(1810,955),(1850,975),(1880,1008),(1910,1015),(1935,950),(1975,912),(2000,915),(2030,930),(2055,885),(2100,840),(2150,825),(2175,845),(2212,870)]
    poly=(np.array(P+[(2212,1659),(0,1659)])*k).astype(np.int32)
    base=np.zeros((H,W),np.uint8); cv2.fillPoly(base,[poly],1)
    s=.5; small=cv2.resize((a*255).astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_AREA)[...,::-1].copy()
    bs=cv2.resize(base,(small.shape[1],small.shape[0]),interpolation=cv2.INTER_NEAREST)
    el=cv2.getStructuringElement(2,(29,29))
    sure=cv2.erode(bs,el); may=cv2.dilate(bs,el)
    g=np.where(bs>0,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8); g[sure>0]=cv2.GC_FGD; g[may==0]=cv2.GC_BGD
    cv2.grabCut(small,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    m=cv2.resize(((g==1)|(g==3)).astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
    m=parts(cv2.GaussianBlur(m,(0,0),1.5),.05,1)
    m=refine(a,m,4)
    top=int(650*k); a,m=a[top:],m[top:]
    sz=(3200,round(a.shape[0]*3200/W)); a=np.clip(cv2.resize(a,sz,interpolation=cv2.INTER_AREA),0,1); m=np.clip(cv2.resize(m,sz,interpolation=cv2.INTER_AREA),0,1)
    al=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),.7)
    a=f32(bleed(a,cv2.erode((al>.95).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),.5)*(1-(al>.99))[...,None]+a*(al>.99)[...,None])
    # haze off, warm evening light on the snow, violet shadows
    a=f32(np.clip((a-np.array([.07,.09,.13]))/np.array([.91,.90,.87]),0,1))
    L=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)[...,None]
    hi=sm(L,.62,.95); lo=1-sm(L,.15,.55)
    a=a*(1+hi*(np.array([1.03,.97,.90],np.float32)-1))+lo*np.array([.015,-.008,.03],np.float32)
    o=np.dstack([grade(paint(f32(np.clip(a,0,1)),r=3,L=5,keep=.35,sharp=.7),sat=1.18,con=.14,gam=1.02),al]).astype(np.float32)
    save('peaks',o); meta('peaks',o,('peaks',12),ground=[1600,o.shape[0]],summit=[int(1090*k*3200/W),int((674-650)*k*3200/W)]); ready('peaks'); print('peaks',o.shape)
def hills():
    a=load(f'{J}/dl/hills_20.jpg'); H,W=a.shape[:2]; k=W/2353
    green=((a[...,1]-a[...,2]>.07)&(a[...,1]<.75)).astype(np.float32)
    run=cv2.boxFilter(green,-1,(3,15),anchor=(1,0))>.85
    run[:int(560*k)]=False
    topy=f32(np.argmax(run,0))
    from scipy.ndimage import median_filter,gaussian_filter1d
    topy=gaussian_filter1d(median_filter(topy,31),2)
    # the observatory sits on the ridge: bridge it
    x0,x1=int(1385*k),int(1475*k); topy[x0:x1]=np.linspace(topy[x0],topy[x1],x1-x0)
    xs=np.arange(W,dtype=np.float32); r0=int(2085*k)
    topy[r0:]=np.interp(xs[r0:],[r0,2200*k,2352*k],[topy[r0],668*k,655*k])
    yy=np.arange(H,dtype=np.float32)[:,None]
    m=f32(np.clip(yy-topy[None,:]-.5,0,1))
    top=int(topy.min())-20; a,m=a[top:],m[top:]
    sz=(3200,round(a.shape[0]*3200/W)); a=np.clip(cv2.resize(a,sz,interpolation=cv2.INTER_AREA),0,1); m=np.clip(cv2.resize(m,sz,interpolation=cv2.INTER_AREA),0,1)
    core=cv2.erode((m>.95).astype(np.uint8),np.ones((9,9),np.uint8))
    rim=bleed(a,core.astype(np.float32),.5); w=((1-core)*(cv2.dilate(core,np.ones((15,15),np.uint8))))[...,None]
    a=f32(a*(1-w)+rim*w)
    h,wd=m.shape; X=np.linspace(0,1,wd,dtype=np.float32)[None,:,None]
    a=a**(1/1.18)
    sun=sm(1-X,.0,1)*sm(cv2.cvtColor(f32(a),cv2.COLOR_RGB2GRAY),.25,.6)[...,None]
    a=f32(np.clip(a*(1+sun*np.array([.20,.10,-.12],np.float32))+ (1-X)*np.array([.02,.01,0],np.float32),0,1))
    o=np.dstack([grade(paint(a,r=4,L=7,keep=.25,sharp=.75,bristle=.07),sat=1.2,con=.2,gam=1.02),m]).astype(np.float32)
    save('hills',o); meta('hills',o,('hills',20),ground=[1600,o.shape[0]],ridge_min_y=int(np.argmax(m.max(1)>.5)),ridge_at_centre=int(np.argmax(m[:,1600]>.5))); ready('hills'); print('hills',o.shape)
def steppe():
    a=load(f'{J}/dl/steppe_15.jpg'); H,W=a.shape[:2]; k=W/2212
    L=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    med=cv2.medianBlur((L*255).astype(np.uint8),51).astype(np.float32)/255
    box=np.zeros((H,W),bool)
    for x0,y0,x1,y1 in ((1200,755,1460,812),(1750,760,2212,865),(1580,810,1620,835)): box[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=True
    cows=cv2.dilate((box&((L<med-.13)|(L>med+.2))).astype(np.uint8),np.ones((9,9),np.uint8))
    a=inpaint(a,cows,7)
    a=a[int(H-W/1.6):]
    a=np.clip(cv2.resize(a,(3200,2000),interpolation=cv2.INTER_AREA),0,1)
    Y=np.linspace(0,1,2000,dtype=np.float32)[:,None,None]
    skyw=sm(a[...,2]-a[...,0],.10,.28)[...,None]*(Y<.55)
    hor=sm(Y,.02,.46)
    sky=a*(1+skyw*((np.array([.94,.93,.98],np.float32)+hor*np.array([.22,.09,-.16],np.float32))-1))
    ground=1-skyw
    g=sm(Y,.42,.55)*ground
    a=f32(np.clip(sky*(1+g*np.array([.08,-.005,-.12],np.float32)),0,1))
    o=grade(paint(a,r=3,L=6,keep=.35,sharp=.7,bristle=.06),sat=1.14,con=.18,gam=.98,warm=.035)
    calm=cv2.GaussianBlur(o,(0,0),5)
    o=f32(o+(calm-o)*skyw*.85); o=f32(np.clip(o+skyw*cv2.GaussianBlur(f32(rng.standard_normal((2000,3200))),(0,0),sigmaX=14,sigmaY=2)[...,None]*.05,0,1))
    save('steppe',o); hy=int((720*k-(H-W/1.6))*2000/(W/1.6)); meta('steppe',o,('steppe',15),horizon_y=hy,ground=[1600,int(hy+320)]); ready('steppe'); print('steppe',o.shape,hy)
def lake():
    a=load(f'{J}/dl/lake_11.jpg'); H,W=a.shape[:2]; k=W/2353
    pm=np.zeros((H,W),np.uint8)
    for x0,y0,x1,y1 in ((1125,880,1175,912),(910,1072,940,1092),(2050,895,2085,930),(2095,880,2115,915)): pm[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=1
    a=inpaint(a,pm,7)
    cw=int(H*1.6); a=a[:,(W-cw)//2:(W-cw)//2+cw] if cw<=W else a[(H-int(W/1.6))//2:][:int(W/1.6)]
    a=np.clip(cv2.resize(a,(3200,2000),interpolation=cv2.INTER_AREA),0,1)
    Y=np.linspace(0,1,2000,dtype=np.float32)[:,None]
    L=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    sat=a.max(2)-a.min(2)
    sky=(sm(L,.70,.82)*(1-sm(sat,.18,.30))*(1-sm(Y,.28,.36)))[...,None]
    Y3=Y[...,None]
    C=lambda *v:np.array(v,np.float32)
    skyc=C(.24,.25,.50)+(C(.98,.62,.45)-C(.24,.25,.50))*sm(Y3,0,.22)
    # land: cool evening shade below, last light on the heights
    lum=L[...,None]
    shade=a*C(.62,.60,.82)+C(.02,.015,.07)
    lit=np.clip(a*C(1.28,.86,.68)+C(.10,.02,.01),0,1)
    alp=(1-sm(Y3,.16,.50))*sm(lum,.22,.55)
    land=shade*(1-alp)+lit*alp
    water=sm(Y3,.60,.64)
    glow=np.exp(-((np.linspace(0,1,3200,dtype=np.float32)[None,:,None]-.45)/.22)**2)*water*sm(lum,.42,.7)
    land=land*(1-glow*.6)+C(.98,.64,.45)*glow*.6
    o=f32(np.clip(land*(1-sky)+(skyc+(lum-.85)*.5)*sky,0,1))
    o=grade(paint(o,r=3,L=5,keep=.4,sharp=.65),sat=1.12,con=.12,gam=1.05,warm=.02)
    save('lake',o); meta('lake',o,('lake',11),waterline_y=1250); ready('lake'); print('lake',o.shape)
for n in sys.argv[1:] or ['peaks','hills','steppe','lake']: globals()[n](); gc.collect()
