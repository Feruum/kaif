from lib import *
def sm(t,a,b): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def fbm(h,w,s,rg,oct=6,gain=.55):
    o=np.zeros((h,w),np.float32); amp=1; tot=0
    for i in range(oct):
        f=s/2**i
        n=rg.random((max(2,int(h/f)+3),max(2,int(w/f)+3))).astype(np.float32)
        o+=amp*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=gain
    return o/tot
def dust(name,seed,W,H,puffs):
    rg=np.random.default_rng(seed)
    yy,xx=np.mgrid[:H,:W].astype(np.float32)
    wx=(fbm(H,W,220,rg,4)-.5)*190; wy=(fbm(H,W,220,rg,4)-.5)*190
    d=np.zeros((H,W),np.float32); col=np.zeros((H,W,3),np.float32)
    lightc=np.array([1.0,.87,.62],np.float32); shade=np.array([.66,.42,.25],np.float32)
    # billows painted back to front, each lit from above-left
    for cx,cy,r in puffs:
        cx*=W; cy*=H; r*=H
        dx=(xx+wx-cx)/r; dy=(yy+wy-cy)/(r*.85); rr=np.sqrt(dx*dx+dy*dy)
        p=1-sm(rr+(fbm(H,W,max(r*.55,24),rg,5,.62)-.5)*1.25,.62,1.12)
        t=sm(.62-dy*.55-dx*.28+(fbm(H,W,max(r*.3,16),rg,4)-.5)*.9,.05,1.05)[...,None]
        c=shade+(lightc-shade)*t
        col=c*p[...,None]+col*(1-p[...,None]); d=p+d*(1-p)
    rgb=col/np.maximum(d,1e-4)[...,None]
    # grit and trailing wisps along the foot
    u=np.ones((H,W),np.float32); v=np.zeros((H,W),np.float32)
    wisp=lic(fbm(H,W,26,rg,3),u,v,24,2.5)
    wisp=sm(wisp,.50,.66)*np.exp(-((yy/H-.78)/.12)**2)*sm(np.minimum(xx/W,1-xx/W),.02,.25)*.55
    rgb=(rgb*d[...,None]+lightc*.93*(wisp*(1-d))[...,None])/np.maximum(d+wisp*(1-d),1e-4)[...,None]
    al=d+wisp*(1-d)
    edge=sm(np.minimum(np.minimum(xx,W-1-xx),np.minimum(yy,H-1-yy)),0,50)
    al=al*edge*(.80+.2*fbm(H,W,90,rg,4))
    al=np.clip(al*1.04,0,.96).astype(np.float32)
    rgb=paint(np.clip(rgb,0,1).astype(np.float32),r=4,L=7,keep=.3,sharp=.5,bristle=.035)
    o=np.dstack([rgb,al]).astype(np.float32)
    save(name,o)
    json.dump(dict(file=name+'.webp',size=[W,H],alpha=True,anchors=dict(ground=[W//2,int(H*.82)]),sources=[dict(title='procedurally painted (no photo)',author='-',licence='own work',url='')]),open(f'{J}/meta/out_{name}.json','w'))
    ready(name); print(name)
dust('dust-1',3,2000,1100,[(.30,.55,.22),(.70,.56,.24),(.50,.43,.30),(.18,.70,.15),(.82,.70,.14),(.40,.66,.22),(.62,.68,.21),(.50,.72,.18)])
dust('dust-2',11,2200,900,[(.72,.45,.30),(.58,.56,.26),(.82,.62,.20),(.45,.66,.20),(.32,.72,.16),(.20,.76,.12),(.66,.70,.22)])
dust('dust-3',29,1400,1200,[(.50,.30,.22),(.38,.46,.22),(.62,.47,.21),(.50,.58,.26),(.30,.70,.16),(.70,.70,.17),(.50,.74,.19)])
# snow specks
rg=np.random.default_rng(8); S=2000
al=np.zeros((S,S),np.float32)
for n,r0,r1,o,bl in ((900,1.5,3,.75,.7),(260,3,6,.85,1.2),(45,8,16,.6,4)):
    lay=np.zeros((S,S),np.float32)
    for _ in range(n):
        cv2.ellipse(lay,(int(rg.uniform(0,S)*8),int(rg.uniform(0,S)*8)),(int(rg.uniform(r0,r1)*8),int(rg.uniform(r0,r1)*8)),rg.uniform(0,180),0,360,float(rg.uniform(.6,1)*o),-1,cv2.LINE_AA,3)
    lay=cv2.GaussianBlur(lay,(0,0),bl); al=al+lay*(1-al)
rgb=np.ones((S,S,3),np.float32)*np.array([.97,.98,1.0],np.float32)
o=np.dstack([rgb,al]).astype(np.float32); save('snow',o)
json.dump(dict(file='snow.webp',size=[S,S],alpha=True,anchors={},sources=[dict(title='procedurally painted (no photo)',author='-',licence='own work',url='')]),open(f'{J}/meta/out_snow.json','w')); ready('snow')
