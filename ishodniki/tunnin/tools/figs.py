import numpy as np,cv2,json
from PIL import Image
from carve import load,red,light,R
from petro import noise,headof
SAND=(255,216,158);OCH=(150,34,16)
def ink(m,seed,kind,s=1.0):
    """mask -> pecked stone (kz) or old ochre (br)"""
    H,W=m.shape;m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2*s);rag=noise(H,W,5*s,seed)*.5+noise(H,W,14*s,seed+1)*.5;e=np.clip((m-.5+(rag-.5)*.5)*8+.5,0,1)
    if kind=='kz':
        g=noise(H,W,4.2*s,seed+2);pit=np.clip((g-.27)*6,0,1);l=.8+.3*(noise(H,W,30*s,seed+3)-.5)+.45*(g-.5);ed=np.clip(cv2.GaussianBlur(e,(0,0),6*s)*1.7-.75,0,1);l*=.82+.26*ed;a=e*(.35+.65*pit);C=SAND
    else:
        g=noise(H,W,5*s,seed+2);l=.92+.5*(noise(H,W,22*s,seed+3)-.5)+.3*(g-.5);a=e*np.clip(.66+1.1*(g-.25),.4,1);C=OCH
    return np.dstack([C[0]*l,C[1]*l,C[2]*l,255*a]).clip(0,255).astype(np.uint8)
class Pen:
    def __init__(s,W,H): s.m=np.zeros((H,W),np.float32);s.k=np.array([W/100,H/100]);s.W=W
    def line(s,p,w,w2=None):
        p=[np.array(q)*s.k for q in p];n=len(p)-1;w2=w2 or w
        # smooth curve through the points
        q=np.array(p);t=np.arange(len(q));T=np.linspace(0,n,n*10+1)
        from scipy.interpolate import PchipInterpolator as I
        X=I(t,q[:,0])(T);Y=I(t,q[:,1])(T)
        for a in range(len(T)-1): cv2.line(s.m,(int(X[a]*8),int(Y[a]*8)),(int(X[a+1]*8),int(Y[a+1]*8)),1,max(1,int(s.W/100*(w+(w2-w)*a/len(T)))),cv2.LINE_AA,3)
    def poly(s,p): cv2.fillPoly(s.m,[(np.array(p)*s.k*8).astype(np.int32)],1,cv2.LINE_AA,3)
    def ring(s,c,r,w,fill=False): cv2.ellipse(s.m,(int(c[0]*s.k[0]),int(c[1]*s.k[1])),(int(r[0]*s.k[0]),int(r[1]*s.k[1])),0,0,360,1,-1 if fill else int(w*s.W/100),cv2.LINE_AA)
def rot(p,c,a,asp):   # degrees, in percent units with aspect W/H
    a=np.radians(a);x,y=(p[0]-c[0])*asp,p[1]-c[1];return (c[0]+(x*np.cos(a)-y*np.sin(a))/asp,c[1]+x*np.sin(a)+y*np.cos(a))
def leg(P,L,w,ang,asp,bend=0):
    a,b,c=L;b=rot(b,a,ang,asp);c=rot(rot(c,a,ang,asp),b,bend,asp);P.line([a,b,c],w,w*.8);P.ring(c,(w*.75,w*.6),0,True)
J={}
def pack(name,cells,cols,kind,s=1.0,**extra):
    h,w=cells[0].shape;o=Image.new('RGBA',(w*cols,h*(-(-len(cells)//cols))))
    for i,m in enumerate(cells): o.paste(Image.fromarray(ink(m,40+(i%3)*31,kind,s)),(i%cols*w,i//cols*h))
    o.save(f'film/a/{name}.webp',quality=90,method=4);J[name]=dict(cols=cols,n=len(cells),w=w,h=h,**extra);print(name,o.size,len(cells))
def bull(i,n):
    P=Pen(1000,828);t=i/n*2*np.pi;A=1000/828;P.poly([(30,33),(33,28),(36,31.5),(46,32),(56,36),(64,41),(70,42),(80,44),(88,46),(90,54),(90,64),(84,68),(80,60),(74,56),(66,57),(60,62),(55,68),(50,66),(47,63),(45,56),(44,48),(42,43),(38,43),(34,49),(28,50),(24.5,48),(27,45),(30,40)])
    P.line([(30,36),(24,37.5),(18,35),(13,30),(9,23),(8,17),(10,12),(16,8.5),(24,6.5)],2.6,1.4);P.line([(30,33),(21,33),(15,28),(12.5,22),(12.5,16),(17,12)],2.2,1.2)
    for L,f in(([(47,61),(46,77),(43.5,91)],0),([(53,64),(49.5,79),(47,92)],np.pi),([(84,62),(82,78),(79.5,92)],np.pi),([(88,62),(86,77),(83,92)],0)): leg(P,L,3.4,17*np.sin(t+f),A,-16*max(0,np.cos(t+f)))
    P.line([(89,48),(92.5+1.5*np.sin(t),58),(91+3*np.sin(t),72)],1.7);return P.m
def horn(i,n):
    P=Pen(1000,616);t=i/n*2*np.pi;A=1000/616;P.poly([(12,47),(16,44),(28,43),(36,40),(40,33),(46,30),(51,30),(54,33),(58,38),(56,44),(50,43),(46,48),(44,56),(45,66),(40,63),(32,60),(26,62),(20,60),(14,56)])
    P.line([(50,30),(56,25.5),(62,25),(68,28.5),(76,33),(84,32.5),(89,27),(92,17),(93,7)],3.2,1.5);P.line([(55,38),(61,44),(66,50)],3,2)
    for L,f in(([(17,54),(20,70),(24.5,88)],0),([(23,58),(26.5,74),(30.5,87)],np.pi),([(39,58),(42.5,75),(45,89)],np.pi),([(43,60),(47,77),(50.5,88)],0)): leg(P,L,2.8,17*np.sin(t+f),A,16*max(0,np.cos(t+f)))
    P.line([(14,48),(10+np.sin(t),62),(7+2*np.sin(t),72)],1.9);return P.m
def horned(i,n):
    P=Pen(640,1000);A=.64;t=i/n*2*np.pi;s=np.sin(t);c=np.cos(t)
    P.line([(45,26),(49,34),(52,43)],10);P.line([(45,27),(38,20),(37,12)],3.4,1.8);P.line([(46,26),(53,20),(56,12)],3.4,1.8)
    sh=(66,42);arm=[(60,41),(73,24),(90,5)];P.line([arm[0]]+[rot(q,sh,7*s,A) for q in arm[1:]],7,5)
    P.line([(48,43),(32,45)]+[rot(q,(32,45),9*c,A) for q in((18,36),(9,21))],7,5)
    P.line([(52,42),(53,56),(54,69)],13,11)
    for L,f in(([(51,67),(50,80),(49,93)],0),([(57,67),(62,80),(68,93)],np.pi)):
        a=9*np.sin(t+f);q=[L[0],rot(L[1],L[0],a,A),rot(L[2],L[0],a,A)];P.line(q,8,6.5);P.line([q[2],(q[2][0]+(12 if f else 8),q[2][1]+1.5)],4.5)
    return P.m
def sunman(i,n):
    P=Pen(640,1000);A=.64;t=i/n*2*np.pi;s=np.sin(t);C=(50,25);rx,ry=25,16
    P.ring(C,(rx,ry),3.4);P.ring(C,(rx*.62,ry*.62),2.4)
    for k in range(9): a=k/8*2*np.pi;P.ring((C[0]+(rx*.33*np.cos(a) if k<8 else 0),C[1]+(ry*.33*np.sin(a) if k<8 else 0)),(2.6,1.7),0,True)
    for k in range(18):
        a=k/18*2*np.pi+i/n*2*np.pi/18;c,z=np.cos(a),np.sin(a);P.line([(C[0]+rx*1.17*c,C[1]+ry*1.17*z),(C[0]+rx*1.5*c,C[1]+ry*1.5*z)],3.2,2.6)
    P.line([(50,41),(50,50)],8);P.ring((50,59),(24,11.5),4);P.line([(50,48),(50,70)],3.4)
    for x in(37,63): P.line([(x,52),(x,66)],2.6)
    for x,f in((41,0),(59,np.pi)):
        a=11*np.sin(t+f);L=[(x,68),(x,81),(x-(3 if x<50 else -3),94)];q=[L[0],rot(L[1],L[0],a,A),rot(L[2],L[0],a,A)];P.line(q,8.5,7);P.line([q[2],(q[2][0]+(-9 if x<50 else 9),q[2][1]+1)],4.6)
    for x,d in((28,-1),(72,1)): P.line([(x,55),(x+d*13,51-5*s*d),(x+d*18,40-7*s*d)],5,3.6)
    return P.m
E8=lambda f,n=8:[f(i,n) for i in range(n)]
# simple stick men; the poses are real, the drawing is as plain as on the rock
def stick(src,frames,kind,H,headR=.34,anchor='foot',ball=None):
    d=np.load(f'f/{src}.npz');K=d['k'].astype(np.float32)[frames];L=np.median([np.linalg.norm((k[5,:2]+k[6,:2]-k[11,:2]-k[12,:2])/2) for k in K])
    mid=[(k[11,0]+k[12,0])/2 for k in K]
    if anchor!='foot': mid=[np.median(mid)]*len(K)
    pts=[];
    for k,mx in zip(K,mid):
        h,_=headof(k);sh=(k[5,:2]+k[6,:2])/2;v=h-sh;h=sh+v/max(1,np.linalg.norm(v))*L*.62;q=np.vstack([k[:,:2],h])-[mx,0];pts.append(q)
    A=np.array(pts)/L;B=A[:,5:];x=np.abs(B[...,0]).max()+headR*1.9;t,b=B[...,1].min()-headR*1.9,B[...,1].max()+.25;s=H/(b-t);W=int(2*x*s);C=[];at=[]
    for a in A:
        p=a*s+[W/2,-t*s];P=Pen(W,H);P.k=np.array([1,1]);u=s*100/W
        w=lambda z:z*u
        sh=(p[5]+p[6])/2;hp=(p[11]+p[12])/2;Q=lambda *i:[tuple(p[j]) for j in i];
        P.line([tuple(sh),tuple((sh+hp)/2),tuple(hp)],w(.30 if kind=='br' else .24),w(.24))
        for i in((5,7,9),(6,8,10)): P.line([tuple(sh)]+Q(*i[1:]),w(.13),w(.1))
        for i in((11,13,15),(12,14,16)):
            P.line([tuple(hp)]+Q(*i[1:]),w(.18),w(.13));kn,an=p[i[1]],p[i[2]];v=an-kn;v=v/max(1,np.linalg.norm(v));f=np.array([v[1],-v[0]]);
            if f[0]<0:f=-f
            P.line([tuple(an),tuple(an+f*.22*s)],w(.12))
        h=p[17];r=headR*s;P.line([tuple(sh),tuple(h)],w(.12))
        if kind=='kz':
            M=P.m;cv2.circle(M,tuple(h.astype(int)),int(r*1.05),0,-1);cv2.circle(M,tuple(h.astype(int)),int(r*.95),1,int(r*.26),cv2.LINE_AA);cv2.circle(M,tuple(h.astype(int)),int(r*.4),1,-1,cv2.LINE_AA)
            for j in range(12): z=j/12*2*np.pi+len(C)*.12;c=np.array([np.cos(z),np.sin(z)]);cv2.line(M,tuple((h+c*r*1.3).astype(int)),tuple((h+c*r*1.75).astype(int)),1,int(r*.24),cv2.LINE_AA)
        else: cv2.circle(P.m,tuple(h.astype(int)),int(r*.86),1,-1,cv2.LINE_AA)
        C.append(P.m.copy());f=max((p[15],p[16]),key=lambda z:z[0]);at.append([[float(p[15][0]/W),float(p[15][1]/H)],[float(p[16][0]/W),float(p[16][1]/H)],[float(h[0]/W),float(h[1]/H)]])
    return C,dict(at=at)
if __name__=='__main__':
    pack('bull',E8(bull),4,'kz');pack('horn',E8(horn),4,'kz');pack('horned',E8(horned),4,'kz',.9);pack('sunman',E8(sunman),4,'kz',.9)
    for nm,src,fr,kd,h,an in[('krun','run',list(range(10)),'kz',560,'foot'),('brun','run',list(range(10)),'br',560,'foot'),('kflick','side',list(range(6,18)),'kz',640,'foot'),('bflick','side',list(range(6,18)),'br',640,'foot'),('kover','over',list(range(2,29)),'kz',620,'fix'),('bover','over',list(range(2,29)),'br',620,'fix'),('kjoy','joy',list(range(1,9)),'kz',620,'foot'),('bjoy','joy',list(range(1,9)),'br',620,'foot')]:
        C,x=stick(src,fr,kd,h,anchor=an);pack(nm,C,5,kd,.8,**x)
    # the real paintings of Serra da Capivara
    def comp(i,W,box=None):
        s,b,f,k=R[i];im=load(s,b,W);m=red(im,**k)
        if box: z=np.zeros_like(m);cv2.fillPoly(z,[(np.array(box)*[m.shape[1]/100,m.shape[0]/100]).astype(np.int32)],255);m&=z
        return m.astype(np.float32)/255
    b=comp(0,1100,[(0,30),(30,20),(55,0),(75,5),(100,18),(100,33),(68,38),(52,62),(20,64),(0,62)]);b=np.pad(b,((0,60),(20,20)));W,H=b.shape[1],b.shape[0];C=[]
    for i in range(8):
        P=Pen(W,H);t=i/8*2*np.pi
        for L,f in(([(38,48),(41,64),(46,80)],0),([(43,46),(47,62),(53,76)],np.pi)):
            a=24*np.sin(t+f);q=[L[0],rot(L[1],L[0],a,W/H),rot(rot(L[2],L[0],a,W/H),rot(L[1],L[0],a,W/H),-26*max(0,np.cos(t+f)),W/H)];P.line(q,1.5,1.2)
            for d in(-3,0,3): P.line([q[2],(q[2][0]+3.4,q[2][1]+d+2)],.9)
        C.append(np.maximum(b,P.m))
    pack('bird',C,4,'br',.8)
    pack('man',[np.pad(comp(1,560,[(5,8),(100,8),(100,90),(40,90),(5,50)]),20)]*3,3,'br',.8);pack('turtle',[np.pad(comp(2,800,[(5,0),(100,0),(100,92),(22,92),(22,60),(5,60)]),20)]*3,3,'br',.8);pack('hands',[np.pad(comp(3,800,[(5,0),(100,0),(100,100),(65,100),(20,60),(5,45)]),20)]*3,3,'br',.8)
    pack('row',[np.pad(comp(4,1500,[(4,62),(20,40),(28,38),(45,30),(100,0),(100,25),(68,55),(40,92),(4,92)]),20)]*3,1,'br',.7)
    # animals that really run
    A='/home/ferum/Проекты/pet-projects/kaif/assets/m/fig/'
    for n,o,c,r,N in(('akboken-sheet','saiga',3,4,12),('zhigit-sheet','rider',4,4,14)):
        i=np.array(Image.open(A+n+'.webp').convert('RGBA'))[...,3].astype(np.float32)/255;h,w=i.shape[0]//r,i.shape[1]//c;pack(o,[i[k//c*h:k//c*h+h,k%c*w:k%c*w+w] for k in range(N)],c,'kz',.8)
    # the ball: a football pecked in stone, and the same in paint
    for nm,kd in(('ball','kz'),('ballb','br')):
        m=np.zeros((400,400),np.float32);cv2.circle(m,(200,200),180,1,-1,cv2.LINE_AA)
        pent=lambda c,r,a:np.array([[c[0]+r*np.cos(a+j*2*np.pi/5),c[1]+r*np.sin(a+j*2*np.pi/5)] for j in range(5)],np.int32)
        cv2.fillPoly(m,[pent((200,200),58,-np.pi/2)],0,cv2.LINE_AA)
        for j in range(5):
            a=-np.pi/2+j*2*np.pi/5;c,s=np.cos(a),np.sin(a);cv2.line(m,(int(200+58*c),int(200+58*s)),(int(200+118*c),int(200+118*s)),0,11,cv2.LINE_AA);cv2.fillPoly(m,[pent((200+160*c,200+160*s),50,a+np.pi)],0,cv2.LINE_AA)
            for d in(-1,1): b=a+d*2*np.pi/10;cv2.line(m,(int(200+118*c),int(200+118*s)),(int(200+140*np.cos(b)),int(200+140*np.sin(b))),0,11,cv2.LINE_AA)
        cv2.circle(m,(200,200),180,1,14,cv2.LINE_AA);pack(nm,[m],1,kd,1.1)
    json.dump(J,open('film/figs.json','w'))
    N=list(J);S=Image.new('RGB',(2100,2500),(52,44,62))
    for k,n in enumerate(N):
        i=Image.open(f'film/a/{n}.webp');i.thumbnail((410,410));br=n[0]=='b' and n not in('bull','ball') or n in('man','turtle','hands','row');bg=Image.new('RGB',i.size,(214,160,104) if br else (40,38,48));bg.paste(i,(0,0),i);S.paste(bg,(k%5*420,k//5*420))
    S.save('film/sheet.jpg')
