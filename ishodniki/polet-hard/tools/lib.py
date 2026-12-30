import cv2,numpy as np,os,json,gc
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
J=os.path.expanduser('~/.cache/kaif-work/journey')
rng=np.random.default_rng(7)
cv2.setNumThreads(4)

def load(path,w=None,h=None,long=None,crop=None):
    """RGB float32 0..1 ; crop=(x0,y0,x1,y1) fractions applied first"""
    im=Image.open(path)
    from PIL import ImageOps
    im=ImageOps.exif_transpose(im).convert('RGB')
    if crop:
        W,H=im.size; im=im.crop((int(crop[0]*W),int(crop[1]*H),int(crop[2]*W),int(crop[3]*H)))
    W,H=im.size
    s=1
    if w: s=w/W
    if h: s=h/H
    if long: s=long/max(W,H)
    if s!=1: im=im.resize((round(W*s),round(H*s)),Image.LANCZOS)
    return np.asarray(im,np.float32)/255

def kuw(a,r):
    k=r+1; g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    best=var=None
    for ax in (0,r):
        for ay in (0,r):
            kw=dict(anchor=(ax,ay),borderType=cv2.BORDER_REFLECT)
            mg=cv2.boxFilter(g,-1,(k,k),**kw); v=cv2.boxFilter(g*g,-1,(k,k),**kw)-mg*mg
            m=cv2.boxFilter(a,-1,(k,k),**kw)
            if best is None: best,var=m,v
            else:
                s=v<var; best[s]=m[s]; var=np.minimum(v,var)
    return best

def flow(a,sig=6):
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    gx=cv2.Scharr(g,cv2.CV_32F,1,0); gy=cv2.Scharr(g,cv2.CV_32F,0,1)
    xx=cv2.GaussianBlur(gx*gx,(0,0),sig); yy=cv2.GaussianBlur(gy*gy,(0,0),sig); xy=cv2.GaussianBlur(gx*gy,(0,0),sig)
    th=.5*np.arctan2(2*xy,xx-yy)+np.pi/2
    return np.cos(th).astype(np.float32),np.sin(th).astype(np.float32)

def lic(a,u,v,L,step=1.5):
    H,W=a.shape[:2]
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    acc=a.copy(); n=1
    for i in range(1,L+1):
        for s in (i*step,-i*step):
            acc+=cv2.remap(a,X+u*s,Y+v*s,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); n+=1
    return acc/n

def paint(a,r=3,L=4,keep=.35,sharp=.7,bristle=.05):
    """brush-stroke repaint: small Kuwahara, strokes dragged along edge tangents, detail kept"""
    u,v=flow(a)
    k=kuw(a,r)
    s=lic(k,u,v,L)
    o=s*(1-keep)+a*keep
    o=o+sharp*(o-cv2.GaussianBlur(o,(0,0),1.1))
    n=rng.random(a.shape[:2]).astype(np.float32)
    n=lic(n,u,v,L+4); n=(n-n.mean())/(n.std()+1e-6)
    o=o*(1+bristle*np.clip(n,-2,2)[...,None])
    return np.clip(o,0,1).astype(np.float32)

def grade(a,sat=1.18,con=.18,gam=1.0,warm=.03,vib=.25):
    a=np.clip(a,0,1)**(1/gam)
    L=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)[...,None]
    c=a.max(2,keepdims=True)-a.min(2,keepdims=True)
    a=L+(a-L)*(sat+vib*(1-np.clip(c*2,0,1)))
    a=np.clip(a,0,1)
    a=a+con*(a*a*(3-2*a)-a)
    hi=np.clip((L-.45)*2,0,1); lo=np.clip((.4-L)*2.5,0,1)
    a=a+warm*hi*np.array([1,.45,-.7],np.float32)+warm*lo*np.array([-.2,-.1,.6],np.float32)
    return np.clip(a,0,1).astype(np.float32)

_sess={}
def seg(rgb,model='birefnet-general-lite',box=None):
    """soft matte 0..1 at full size"""
    import onnxruntime as ort
    if model not in _sess:
        so=ort.SessionOptions(); so.enable_cpu_mem_arena=False; so.enable_mem_pattern=False; so.intra_op_num_threads=8
        _sess[model]=ort.InferenceSession(os.path.expanduser(f'~/.rembg/models/{model}/{model}.onnx'),so,providers=['CPUExecutionProvider'])
    s=_sess[model]; H,W=rgb.shape[:2]
    if box:
        x0,y0,x1,y1=[int(v) for v in (box[0]*W,box[1]*H,box[2]*W,box[3]*H)]
    else: x0,y0,x1,y1=0,0,W,H
    c=cv2.resize(rgb[y0:y1,x0:x1],(1024,1024),interpolation=cv2.INTER_AREA)
    c=(c-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    out=s.run(None,{s.get_inputs()[0].name:c.transpose(2,0,1)[None].astype(np.float32)})[0][0,0]
    if 'birefnet' in model: out=1/(1+np.exp(-out))
    out=(out-out.min())/(out.max()-out.min()+1e-6)
    m=np.zeros((H,W),np.float32); m[y0:y1,x0:x1]=cv2.resize(out,(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC)
    return np.clip(m,0,1)

def guided(I,p,r,eps):
    g=cv2.cvtColor(I,cv2.COLOR_RGB2GRAY); k=(2*r+1,2*r+1)
    mI=cv2.boxFilter(g,-1,k); mp=cv2.boxFilter(p,-1,k)
    a=(cv2.boxFilter(g*p,-1,k)-mI*mp)/(cv2.boxFilter(g*g,-1,k)-mI*mI+eps)
    b=mp-a*mI
    return cv2.boxFilter(a,-1,k)*g+cv2.boxFilter(b,-1,k)

def refine(rgb,m,r=6,eps=1e-4):
    q=np.clip(guided(rgb,m,r,eps),0,1)
    band=cv2.dilate((( m>.05)&(m<.95)).astype(np.uint8),np.ones((2*r+1,)*2,np.uint8))>0
    o=m.copy(); o[band]=q[band]
    return np.clip((o-.12)/.76,0,1)

def parts(m,minfrac=.002,largest=None):
    n,lab,st,_=cv2.connectedComponentsWithStats((m>.35).astype(np.uint8))
    ids=sorted(range(1,n),key=lambda j:-st[j,4])
    ids=[j for j in ids if st[j,4]>minfrac*m.size][:largest]
    keep=cv2.dilate(np.isin(lab,ids).astype(np.uint8),np.ones((5,5),np.uint8))
    return m*keep

def decon(rgb,al):
    from pymatting import estimate_foreground_ml
    return np.clip(estimate_foreground_ml(rgb.astype(np.float64),al.astype(np.float64)),0,1).astype(np.float32)

def bleed(rgb,al,thr=.9):
    """replace colour of edge/transparent pixels with that of the nearest solid ones"""
    from scipy.ndimage import distance_transform_edt
    solid=al>thr
    if not solid.any(): return rgb
    idx=distance_transform_edt(~solid,return_distances=False,return_indices=True)
    return rgb[idx[0],idx[1]]

def cutout(rgb,al,pad=8,choke=1,edgefix=2,**pk):
    """paint + decontaminate + trim -> RGBA"""
    al=np.clip(al,0,1).astype(np.float32)
    ys,xs=np.where(al>.03)
    x0,x1,y0,y1=max(xs.min()-pad,0),min(xs.max()+1+pad,al.shape[1]),max(ys.min()-pad,0),min(ys.max()+1+pad,al.shape[0])
    rgb,al=rgb[y0:y1,x0:x1],al[y0:y1,x0:x1]
    if choke: al=cv2.erode(al,np.ones((2*choke+1,)*2,np.uint8))*.7+al*.3
    al=cv2.GaussianBlur(al,(0,0),.6); al=np.clip((al-.06)/.9,0,1)
    if edgefix:
        core=cv2.erode((al>.95).astype(np.uint8),np.ones((2*edgefix+1,)*2,np.uint8)).astype(np.float32)
        rim=bleed(rgb,core,.5)
        near=cv2.dilate(core,np.ones((4*edgefix+5,)*2,np.uint8))  # thin parts keep own colour
        w=((1-core)*near)[...,None]*.6
        rgb=rgb*(1-w)+rim*w
    rgb=bleed(rgb,al,.45)
    out=grade(paint(rgb,**pk.pop('p',{})),**pk)
    return np.dstack([out,al]).astype(np.float32),(x0,y0)

def save(name,a,q=92):
    im=(np.clip(a,0,1)*255+.5).astype(np.uint8)
    Image.fromarray(im).save(f'{J}/art/{name}.webp',quality=q,method=4,alpha_quality=100,exact=False)
    test(name,a)

def test(name,a):
    """magenta + dark halves + 100% crop"""
    if a.shape[2]==4:
        rows=[]
        s=min(1,900/max(a.shape[:2]))
        sm=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
        for bg in ((1,0,1),(.07,.07,.09)):
            rows.append(sm[...,:3]*sm[...,3:]+np.array(bg,np.float32)*(1-sm[...,3:]))
        o=np.hstack(rows)
    else:
        s=min(1,1600/a.shape[1]); o=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    Image.fromarray((o*255).astype(np.uint8)).save(f'{J}/work/t_{name}.jpg',quality=88)

def crop100(name,cx=.5,cy=.5,size=700,bg=(1,0,1)):
    a=np.asarray(Image.open(f'{J}/art/{name}.webp').convert('RGBA'),np.float32)/255
    H,W=a.shape[:2]; x=int(max(0,min(W-size,cx*W-size/2))); y=int(max(0,min(H-size,cy*H-size/2)))
    c=a[y:y+size,x:x+size]; o=c[...,:3]*c[...,3:]+np.array(bg,np.float32)*(1-c[...,3:])
    Image.fromarray((o*255).astype(np.uint8)).save(f'{J}/work/c_{name}.jpg',quality=92)

def meta(name,a,src,**anchors):
    """src = (tag,idx) or list of them"""
    srcs=[]
    for tag,i in (src if isinstance(src,list) else [src]):
        it=json.load(open(f'{J}/meta/{tag}.json'))[i]
        srcs.append(dict(title=it['title'],author=it['artist'],licence=it['lic'],url=it['page']))
    json.dump(dict(file=name+'.webp',size=[a.shape[1],a.shape[0]],alpha=a.shape[2]==4,anchors=anchors,sources=srcs),open(f'{J}/meta/out_{name}.json','w'),ensure_ascii=False,indent=1)

def ready(name):
    p=f'{J}/art/READY.txt'
    cur=open(p).read().split() if os.path.exists(p) else []
    if name not in cur: open(p,'a').write(name+'\n')
