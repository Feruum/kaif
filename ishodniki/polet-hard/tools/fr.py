from lib import *
def frame(name,src,a,m,quad,long):
    q=np.array(quad,np.float32)
    x0=(q[0,0]+q[3,0])/2; x1=(q[1,0]+q[2,0])/2; y0=(q[0,1]+q[1,1])/2; y1=(q[2,1]+q[3,1])/2
    M=cv2.getPerspectiveTransform(q,np.array([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],np.float32))
    H,W=m.shape
    a=cv2.warpPerspective(a,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    m=cv2.warpPerspective(m,M,(W,H),flags=cv2.INTER_LINEAR)
    m=m.copy(); m[int(round(y0)):int(round(y1)),int(round(x0)):int(round(x1))]=0
    ys,xs=np.where(m>.5); bx0,bx1,by0,by1=xs.min()-2,xs.max()+3,ys.min()-2,ys.max()+3
    s=long/max(bx1-bx0,by1-by0); sz=(round((bx1-bx0)*s),round((by1-by0)*s))
    a=np.clip(cv2.resize(a[by0:by1,bx0:bx1],sz,interpolation=cv2.INTER_LANCZOS4 if s>1 else cv2.INTER_AREA),0,1)
    m=np.clip(cv2.resize(m[by0:by1,bx0:bx1],sz,interpolation=cv2.INTER_LINEAR),0,1)
    al=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),.7)
    a=bleed(a,al,.9)
    o=np.dstack([grade(paint(a.astype(np.float32),r=2,L=3,keep=.5,sharp=.5,bristle=.03),sat=1.06,con=.14,gam=1.0,warm=.02,vib=.05),al]).astype(np.float32)
    ys,xs=np.where(o[sz[1]//2-1:sz[1]//2+1,:,3].min(0)[None]<.02)
    op=[int(np.ceil((x0-bx0)*s))+1,int(np.ceil((y0-by0)*s))+1]; op+=[int((x1-bx0)*s)-1-op[0],int((y1-by0)*s)-1-op[1]]
    save(name,o); meta(name,o,('frames',src),opening=dict(x=op[0],y=op[1],w=op[2],h=op[3])); ready(name); print(name,o.shape,op)

# portrait
a=load(f'{J}/dl/frames_33.jpg'); H,W=a.shape[:2]; k=W/1686
g=np.zeros((H,W),np.uint8)+cv2.GC_PR_BGD
P=lambda p:(np.array(p)*k).astype(np.int32)
cv2.fillPoly(g,[P([(8,80),(1678,62),(1622,2150),(68,2108)])],int(cv2.GC_PR_FGD))
cv2.fillPoly(g,[P([(70,135),(1615,118),(1570,2090),(125,2050)])],int(cv2.GC_FGD))
warm=((a[...,0]-a[...,2])>.08)
out=cv2.fillPoly(np.zeros((H,W),np.uint8),[P([(0,70),(1686,50),(1635,2165),(55,2120)])],1)
g[out==0]=cv2.GC_BGD
s=.5; sm=cv2.resize((a*255).astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_AREA); gs=cv2.resize(g,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)
bg=np.zeros((1,65)); fg=np.zeros((1,65)); cv2.grabCut(sm[...,::-1].copy(),gs,None,bg,fg,4,cv2.GC_INIT_WITH_MASK)
m=cv2.resize(((gs==1)|(gs==3)).astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
m=parts(m,.05,1); m=refine(a,m,3)
frame('frame-2',33,a,m,[tuple(P(p)) for p in [(396,462),(1296,460),(1270,1757),(414,1737)]],2400)
# landscape on white
a=load(f'{J}/dl/frames_29.jpg'); H,W=a.shape[:2]; k=W/2072
white=((a.min(2)>.94)).astype(np.uint8)
n,lab=cv2.connectedComponents(white,connectivity=4)
edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
edge.add(lab[H//2,W//2])
m=1-np.isin(lab,list(edge)).astype(np.float32)
m=parts(m,.05,1)
frame('frame-1',29,a,m,[(x*k,y*k) for x,y in [(298,295),(1785,298),(1785,1476),(294,1474)]],2400)
