from tul2 import *
def bez(p0,p1,p2,n=60):
    t=np.linspace(0,1,n)[:,None]; return ((1-t)**2*np.array(p0)+2*t*(1-t)*np.array(p1)+t*t*np.array(p2))
def stem(C,p0,p2,w0,w1,col=(.33,.47,.17),bend=40):
    p0,p2=np.array(p0,float),np.array(p2,float); P=bez(p0,(p0+p2)/2+np.array([bend,0]),p2)
    H,W=C.shape[:2]
    lay=np.zeros((H,W,4),np.float32)
    for off,sh,f in ((0,.72,1.0),(-.18,1.0,.55),(-.24,1.3,.22)):
        L,R=[],[]
        for k,p in enumerate(P):
            w=(w0+(w1-w0)*k/len(P)); c=p+np.array([off*w,0]); L.append(c-[w*f/2,0]); R.append(c+[w*f/2,0])
        poly=np.array(L+R[::-1],np.float32)
        a=np.zeros((H,W),np.uint8); cv2.fillPoly(a,[(poly*8).astype(np.int32)],255,cv2.LINE_AA,3); a=a.astype(np.float32)[...,None]/255
        pm=np.concatenate([np.clip(np.array(col,np.float32)*sh,0,1)*a,a],2).astype(np.float32)
        lay=pm+lay*(1-a)
    return lay
# yellow clump with every stem carried to the ground
r,m=L(41); H,W=m.shape
G=new(W,H+500)
for x,y,bx,w in ((105,135,400,11),(268,105,520,11),(495,262,900,12),(440,405,780,13),(636,495,1250,14),(268,250,640,13),(720,520,1450,14)):
    s=stem(G,(x*2,y*2),(bx,H+500),w*2,w*2+10,col=(.27,.40,.15),bend=(x*2-bx)*.3); G[...]=s+G*(1-s[...,3:])
for x,y,bx,w in ((148,672,400,14),(281,975,600,16),(406,815,780,15),(548,790,1020,14),(806,800,1560,16)):
    s=stem(G,(x*2,y*2-30),(bx,H+500),w*2,w*2+8,col=(.36,.49,.17),bend=(x*2-bx)*.25); G[...]=s+G*(1-s[...,3:])
f=np.dstack([r*m[...,None],m]); G[:H]=f+G[:H]*(1-m[...,None])
m2=G[...,3]; np.savez_compressed(f'{J}/work/tul99.npz',r=(np.clip(G[...,:3]/np.maximum(m2,1e-4)[...,None],0,1)*255).astype(np.uint8),m=(m2*255).astype(np.uint8))
C=new(2400,3300)
place(C,16,760,3250,1500,part=(.35,1,0,1),ang=12,light=.8)
place(C,16,1650,3260,1600,part=(.35,1,0,1),ang=-14,flip=True,light=.8)
place(C,99,1200,3250,H+500)
place(C,16,900,3290,1200,part=(.45,1,0,1),ang=10)
place(C,16,1350,3290,1100,part=(.45,1,0,1),ang=-8,flip=True)
place(C,16,1600,3290,850,part=(.45,1,0,1),ang=-22,light=.9)
done('tulip-4',C,1500,[41,16])
# mixed wild clump
C=new(2600,2900)
def S(a,b,c=(.55,.50,.28),w=26):
    s=stem(C,a,b,w,w+8,col=c,bend=25); C[...]=s+C*(1-s[...,3:])
place(C,16,760,2800,1900,ang=14,light=.85)
S((1850,2250),(1500,2800)); place(C,7,1850,2300,950,ang=-14)
place(C,16,1550,2820,2450,flip=True)
place(C,12,700,2820,1850,ang=8)
S((1180,1900),(1250,2830),w=36); place(C,7,1180,1950,1150,ang=2)
S((720,2350),(1100,2830)); place(C,7,700,2400,760,ang=16,light=.92)
place(C,16,1000,2860,1250,part=(.45,1,0,1),ang=18)
place(C,16,1650,2860,1150,part=(.45,1,0,1),ang=-20,flip=True)
place(C,16,1300,2870,850,part=(.45,1,0,1),ang=-4)
done('tulip-5',C,1450,[16,7,12])
