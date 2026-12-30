from tul2 import *
rg=np.random.default_rng(11)
W,H=3300,2000
C=new(W,H+100)
leaf=(.38,1,0,1)
def leaves(n,y,hr,light,ang=35):
    y+=700
    for x in np.linspace(-50,W+50,n):
        place(C,16,x+rg.uniform(-60,60),y+rg.uniform(-30,30),rg.uniform(*hr),part=leaf,ang=rg.uniform(-ang,ang),flip=rg.random()<.5,light=light*rg.uniform(.85,1.1))
def flowers(n,base,hr,light,which):
    base+=700
    for k,x in enumerate(np.linspace(60,W-60,n)):
        i=which[rg.integers(len(which))]; h=rg.uniform(*hr); x+=rg.uniform(-70,70)
        if i==20:   # open bloom on a stem
            place(C,16,x,base,h*1.5,light=light*.9,ang=rg.uniform(-8,8)); place(C,20,x+h*.05,base-h*.9,h*.38,ang=rg.uniform(-15,15),light=light)
        elif i==7: place(C,7,x,base-rg.uniform(0,h*.3),h*.75,ang=rg.uniform(-16,16),flip=rg.random()<.5,light=light)
        else: place(C,i,x,base,h,ang=rg.uniform(-12,12),flip=rg.random()<.5,light=light)
flowers(16,1150,(800,1100),.72,[16,7,12,20])
leaves(30,1180,(700,1000),.6)
flowers(14,1300,(650,950),.88,[7,12,16,7])
for x in (330,1270,2190,3010): place(C,99,x+rg.uniform(-80,80),2050,rg.uniform(1000,1200),ang=rg.uniform(-9,9),flip=rg.random()<.5,light=.93)
leaves(32,1360,(600,900),.75)
flowers(11,1420,(550,800),1.0,[7,20,7,12])
leaves(40,1420,(450,800),.92)
leaves(55,1480,(350,600),.8,50)
m=C[...,3]
# solid foot: darkest foliage behind everything in the lowest band
base=np.clip((np.arange(H+100)-(H-200))/120,0,1)[:,None].astype(np.float32)*np.ones((1,W),np.float32)
under=np.dstack([np.full((H+100,W),.07),np.full((H+100,W),.16),np.full((H+100,W),.07),np.ones((H+100,W))]).astype(np.float32)*base[...,None]
C[...]=C+under*(1-m[...,None])
C=C[:H,50:3250]
rgb=np.clip(C[...,:3]/np.maximum(C[...,3:],1e-4),0,1); m=C[...,3].copy()
top=np.where(m.max(1)>.5)[0].min(); rgb,m=rgb[top:],m[top:]
from tul import finish
m[-12:]=1
print("maxtop",m[:6].max())
al=np.clip(cv2.GaussianBlur(m,(0,0),.6),0,1)
rgb=lib_bleed=__import__('lib').bleed(rgb,al,.45)
# tame the pale leaf margins low in the bank
mn=rgb.min(2); leafy=np.clip((rgb[...,1]+.10-rgb[...,0])*10,0,1)
low=np.clip((np.arange(al.shape[0])/al.shape[0]-.45)*5,0,1)[:,None]
w=(np.clip((mn-.22)*4,0,1)*leafy*low)[...,None].astype(np.float32)
rgb=(rgb*(1-w)+rgb*np.array([.42,.60,.36],np.float32)*w).astype(np.float32)
o=np.dstack([grade(paint(rgb,r=2,L=4,keep=.4,sharp=.6),sat=1.14,con=.14,gam=1.06,vib=.15),al]).astype(np.float32)
save('tulips-row',o)
full=np.where((o[...,3]>.99).all(1))[0]
meta('tulips-row',o,[('tulipG',i) for i in (16,7,12,20,41)],ground=[1600,o.shape[0]],solid_from_y=int(full.min())); ready('tulips-row'); print(o.shape,full.min())
