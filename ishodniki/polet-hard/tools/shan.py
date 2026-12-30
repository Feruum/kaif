from lib import *
a=load(f'{J}/dl/shanyrak_7.jpg'); cx,cy=1882,1319; R=1200
a=a[cy-R:cy+R,cx-R:cx+R]
d=a[...,0]-a[...,2]
al=np.clip((d+.42)/.30,0,1)     # sky: R much lower than B
yy,xx=np.mgrid[:2*R,:2*R]; rr=np.hypot(xx-R+.5,yy-R+.5)
# blue paint flecks inside the woodwork are not sky
n,lab,st,cen=cv2.connectedComponentsWithStats((al<.5).astype(np.uint8),connectivity=4)
small=np.isin(lab,np.where(st[:,4]<700)[0])&(lab>0)
al[cv2.dilate(small.astype(np.uint8),np.ones((3,3),np.uint8))>0]=1
n,lab,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8))
al[np.isin(lab,np.where(st[:,4]<150)[0])&(lab>0)]=0
al=al.astype(np.float32)
sky=(al<.02).astype(np.float32); sky=cv2.erode(sky,np.ones((5,5),np.uint8))
S=cv2.GaussianBlur(a*sky[...,None],(0,0),12)/np.maximum(cv2.GaussianBlur(sky,(0,0),12),1e-4)[...,None]
fg=np.where((al>.05)[...,None],np.clip((a-(1-al[...,None])*S)/np.maximum(al,.25)[...,None],0,1),a)
al=np.clip((al-.12)/.76,0,1)*np.clip(R-6-rr,0,1).astype(np.float32)
fg=bleed(fg,al,.9)
al2=cv2.GaussianBlur(al,(0,0),.6)
o=np.dstack([grade(paint(fg,r=2,L=4,keep=.4,sharp=.55),sat=1.08,con=.16,gam=.98,vib=.05,warm=.02),al2]).astype(np.float32)
# side beams and brackets: replace both side sectors with the clean top/bottom ones (rotated 90 deg)
hole=((o[...,3]<.05)&(rr<905)).astype(np.uint8)
hole=cv2.morphologyEx(hole,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(hole)
pts=np.column_stack(np.where(np.isin(lab,np.where(st[:,4]>5000)[0])&(lab>0)))[:,::-1].astype(np.int32)
(ex,ey),(d1,d2),ang=cv2.fitEllipse(cv2.convexHull(pts)[:,0,:])
print('ellipse',ex,ey,d1,d2,ang)
th=np.radians(ang); Rm=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]])
R0=(d1+d2)/4
S2=Rm@np.diag([R0/(d1/2),R0/(d2/2)])@Rm.T
M=np.column_stack([S2,np.array([R,R])-S2@np.array([ex,ey])]).astype(np.float32)
pm=np.dstack([o[...,:3]*o[...,3:],o[...,3]]).astype(np.float32)
c=cv2.warpAffine(pm,M,(2*R,2*R),flags=cv2.INTER_CUBIC)
rot=cv2.warpAffine(c,cv2.getRotationMatrix2D((R-.5,R-.5),90,1),(2*R,2*R),flags=cv2.INTER_CUBIC)
phi=np.degrees(np.arctan2(R-.5-yy,xx-R+.5))%360
def gap(around):
    cand=np.arange(around-7,around+7,.25); cost=[]
    for g in cand:
        t=np.radians(g); r_=np.arange(R0+120,R0+300,8)
        x=(R+r_*np.cos(t)).astype(int); y=(R-r_*np.sin(t)).astype(int)
        cost.append(c[y,x,3].sum()+rot[y,x,3].sum()+abs(g-around)*.05)
    return cand[int(np.argmin(cost))]
w=np.zeros(rr.shape,np.float32)
for mid in (0,180):
    a0,a1=gap(mid-33),gap(mid+33)
    dp=(phi-mid+180)%360-180
    w=np.maximum(w,np.clip((dp-(a0-mid))/1.2+.5,0,1)*np.clip(((a1-mid)-dp)/1.2+.5,0,1))
w*=np.clip((rr-(R0-14))/8,0,1).astype(np.float32)
c=c*(1-w[...,None])+rot*w[...,None]
al_=np.clip(c[...,3],0,1); col=np.clip(c[...,:3]/np.maximum(al_,1e-3)[...,None],0,1)
al_=al_*np.clip(R-6-rr,0,1).astype(np.float32)
crumb=(col[...,2]>col[...,0]*.9)&(rr>R0+40)
al_[cv2.dilate(crumb.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
n,lab,st,_=cv2.connectedComponentsWithStats((al_>.3).astype(np.uint8))
big=(np.isin(lab,np.where(st[:,4]>2500)[0])&(lab>0)).astype(np.uint8)
al_=al_*cv2.dilate(big,np.ones((3,3),np.uint8))
o=np.dstack([bleed(col.astype(np.float32),al_.astype(np.float32),.6),al_]).astype(np.float32)
save('shanyrak',o)
meta('shanyrak',o,('shanyrak',7),centre=[R,R],ring_outer_radius=int(R0+80),ring_inner_radius=int(R0),spoke_radius=R-6); ready('shanyrak')
