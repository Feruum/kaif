from lib import *
a=load(f'{J}/dl/shanyrak_17.jpg'); k=3840/2576
a=a[:int(1400*k),:int(2540*k)]
H,W=a.shape[:2]
def mask(p,feather=0):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[(np.array(p)*k).astype(np.int32)],255)
    m=m.astype(np.float32)/255
    return cv2.GaussianBlur(m,(0,0),feather) if feather else m
# the clear opening between the two leaves, in source-display units
X0,Y0,X1,Y1=1767,672,1912,940
# luggage on the threshold (and its lettering) painted out from the surrounding floor and leaves
bags=np.maximum(mask([(1738,896),(1756,872),(1800,868),(1838,890),(1842,940),(1826,972),(1760,976),(1736,950)]),
                mask([(1850,962),(1884,928),(1930,914),(1950,930),(1954,972),(1900,998),(1858,996)]))
small=cv2.resize((a*255).astype(np.uint8),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
bm=cv2.dilate((cv2.resize(bags,(small.shape[1],small.shape[0]))>.5).astype(np.uint8),np.ones((11,11),np.uint8))
fill=cv2.resize(cv2.inpaint(small,bm,9,cv2.INPAINT_NS),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
w=cv2.GaussianBlur(cv2.resize(bm.astype(np.float32),(W,H)),(0,0),3)[...,None]
a=a*(1-w)+fill*w
door=mask([(X0,Y0),(X1,Y0),(X1,Y1),(X0,Y1)],1.0)[...,None]
yy=np.clip((np.arange(H,dtype=np.float32)/k-Y0)/(Y1-Y0),0,1)[:,None,None]
light=np.array([1,.975,.90],np.float32)*(1-yy)+np.array([1,.90,.80],np.float32)*yy
a=a*(1-door)+light*door
m=mask([(1622,774),(1706,770),(1708,810),(1623,814)],4)[...,None]; a=a*(1-m)+cv2.GaussianBlur(a,(0,0),9)*.8*m
m=mask([(1868,940),(1920,915),(1955,935),(1955,972),(1895,1000),(1862,988)],14)[...,None]; a=a*(1-m*.45)+np.array([.86,.55,.55],np.float32)*m*.45
a=cv2.resize(a,(3600,round(H*3600/W)),interpolation=cv2.INTER_AREA)
o=grade(paint(a.astype(np.float32),r=3,L=5,keep=.35,sharp=.65),sat=1.05,con=.14,gam=1.02,vib=.08,warm=.02)
s=3600/W*k
r=[round(X0*s),round(Y0*s),round((X1-X0)*s),round((Y1-Y0)*s)]
x,y,wd,ht=r
# keep the doorway itself smooth, with a crisp edge
o[y:y+ht,x:x+wd]=cv2.GaussianBlur(o,(0,0),4)[y:y+ht,x:x+wd]
save('yurt-in',o)
al=np.ones(o.shape[:2],np.float32); al[y:y+ht,x:x+wd]=0; al=cv2.GaussianBlur(al,(0,0),.7)
save('yurt-in-open',np.dstack([o,al]).astype(np.float32))
rect=dict(x=x,y=y,w=wd,h=ht)
json.dump(dict(image='yurt-in.webp',open_image='yurt-in-open.webp',size=[o.shape[1],o.shape[0]],door=rect,centre=[x+wd//2,y+ht//2]),open(f'{J}/art/door.json','w'))
meta('yurt-in',o,('shanyrak',17),door=rect,crown_centre=[int(1230*s),int(200*s)],floor_line=int(960*s))
meta('yurt-in-open',np.dstack([o,al]),('shanyrak',17),door=rect)
ready('yurt-in'); ready('yurt-in-open'); ready('door.json'); print(r,o.shape)
Image.fromarray((o[y-200:y+ht+200,x-250:x+wd+250]*255).astype(np.uint8)).save(f'{J}/work/door.jpg')
