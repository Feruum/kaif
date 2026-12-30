import numpy as np,cv2,json,sys
from PIL import Image
from pose import pose
from rembg import new_session,remove
rng=np.random.default_rng(4)
def noise(h,w,s,seed): r=np.random.default_rng(seed); return cv2.resize(r.random((int(h/s)+3,int(w/s)+3)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
SEG=dict(torso=[(5,6,11,12)],arm=[(5,7),(6,8)],fore=[(7,9),(8,10)],thigh=[(11,13),(12,14)],shin=[(13,15),(14,16)])
def segd(P,a,b):
    ab=b-a;t=((P-a)@ab)/max(1e-6,ab@ab);tc=t.clip(0,1);return np.linalg.norm(P-(a+tc[...,None]*ab),axis=-1),tc
def headof(k):
    sh=(k[5,:2]+k[6,:2])/2;hp=(k[11,:2]+k[12,:2])/2;L=np.linalg.norm(sh-hp)
    c=k[:5];ok=c[:,2]>.35
    h=c[ok][:,:2].mean(0) if ok.sum()>=2 else sh+(sh-hp)*.42
    return h,L
def bake(mask,k,H,W,style,fr,seed,sc,off,headR):
    """mask,k in source px; result cell HxW; sc,off map source->cell"""
    A=np.float32([[sc,0,off[0]],[0,sc,off[1]]]);m=cv2.warpAffine(mask,A,(W,H),flags=cv2.INTER_CUBIC).astype(np.float32)/255
    q=k[:,:2]*sc+off;h,L=headof(np.c_[q,k[:,2]]);R=headR
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);P=np.stack([xx,yy],-1);dh=np.hypot(xx-h[0],yy-h[1]);ang=np.arctan2(yy-h[1],xx-h[0])
    sh=(q[5]+q[6])/2
    m=cv2.GaussianBlur(m,(0,0),3.2)
    if style=='kz':
        m*=1-np.clip((R*1.25-dh)/4,0,1)
        dn,_=segd(P,sh,h+(sh-h)/max(1,np.linalg.norm(sh-h))*R*.9);m=np.maximum(m,np.clip((R*.2-dn)/3+.5,0,1))
        n=12;a=ang+fr*.09;ray=np.clip((R*.13-np.hypot((np.mod(a,2*np.pi/n)-np.pi/n)*dh,np.clip(np.abs(dh-R*1.42)-R*.2,0,None)))/2.5+.5,0,1)
        ring=np.clip((R*.13-np.abs(dh-R*.92))/2.5+.5,0,1);inner=np.clip((R*.5-dh)/2.5+.5,0,1)
        m=np.maximum(m,np.maximum(ring,np.maximum(inner,ray)))
    else:
        m*=1-np.clip((R*1.05-dh)/4,0,1);dn,_=segd(P,sh,h);m=np.maximum(m,np.clip((R*.36-dn)/3+.5,0,1))
        m=np.maximum(m,np.clip((R*.8-dh)/2.5+.5,0,1))
    rag=noise(H,W,5,seed)*.5+noise(H,W,13,seed+1)*.5
    e=np.clip((m-.5+(rag-.5)*.42)*9+.5,0,1)
    if style=='kz':
        g=noise(H,W,3.6,seed+2);g2=noise(H,W,26,seed+3);pit=np.clip((g-.30)*7,0,1)
        lum=.74+.34*(g2-.5)+.42*(g-.5);edge=np.clip(cv2.GaussianBlur(e,(0,0),5)*1.7-.75,0,1);lum*=.8+.3*edge
        col=np.stack([255*lum,216*lum,158*lum],-1);al=e*(.28+.72*pit)
    else:
        L0=max(L,1);D=[]
        hp=(q[11]+q[12])/2;dt,tt=segd(P,sh,hp);ab=hp-sh;tu=((P-sh)@ab)/max(1,ab@ab);D.append((dt/(L0*.62)+(tu>1.08)*9,0,tt));D.append((np.hypot(xx-hp[0],yy-hp[1])/(L0*.8)+.1,1,tt))
        for a,b in SEG['arm']: d,t=segd(P,q[a],q[b]);D.append((d/(L0*.24)+(t>.62)*9,0,t))
        for a,b in SEG['arm']+SEG['fore']: d,t=segd(P,q[a],q[b]);D.append((d/(L0*.2)+.12,2,t))
        for a,b in SEG['thigh']: d,t=segd(P,q[a],q[b]);D.append((d/(L0*.33)+(t>.6)*9-.05,1,t));D.append((d/(L0*.33)+.1,2,t))
        for a,b in SEG['shin']: d,t=segd(P,q[a],q[b]);D.append((d/(L0*.26),2,t))
        D.append((dh/(R*1.0)-.6,2,dh))
        z=np.argmin(np.stack([d[0] for d in D]),0);z=np.array([d[1] for d in D])[z]
        C=np.array([[250,198,26],[24,92,176],[158,40,20]],np.float32)[z];C=cv2.GaussianBlur(C,(0,0),1.6)
        line=np.zeros((H,W),np.float32)
        for v in(0,1): line=np.maximum(line,cv2.morphologyEx((z==v).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((5,5),np.uint8)).astype(np.float32))
        C=C*(1-.75*line[...,None])+np.array([28,110,52])*.75*line[...,None]
        st=noise(H,W,9,seed+5)*.6+noise(H,W,3,seed+6)*.4;lum=.8+.42*(st-.35);col=C*lum[...,None];al=e*np.clip(.72+.9*(noise(H,W,4,seed+7)-.22),.35,1)
    return np.dstack([col.clip(0,255),al*255]).astype(np.uint8),q,h
def sheet(name,src,frames,style,cols,H=640,scale=None,headR=None,margin=(1.5,.34),anchor='foot',flip=False,balls=None):
    M,K=src['m'],src['k'].astype(np.float32)
    idx=[i for i in frames]
    hs=[np.linalg.norm((K[i,5,:2]+K[i,6,:2]-K[i,11,:2]-K[i,12,:2])/2) for i in idx];L=np.median(hs)
    top=1e9;bot=-1e9;hw=0;mids=[]
    for i in idx:
        ys,xs=np.where(M[i]>120);h,_=headof(K[i]);mx=(K[i,11,0]+K[i,12,0])/2 if anchor=='foot' else 0
        mids.append(mx)
    if anchor!='foot': mids=[np.median([(K[i,11,0]+K[i,12,0])/2 for i in idx])]*len(idx)
    R=(headR or .42)*L
    for i,mx in zip(idx,mids):
        ys,xs=np.where(M[i]>120);h,_=headof(K[i]);top=min(top,ys.min(),h[1]-R*1.75);bot=max(bot,ys.max());hw=max(hw,xs.max()-mx,mx-xs.min(),abs(h[0]-mx)+R*1.75)
    sc=H/(bot-top+L*.1);W=int(2*hw*sc+16);out=Image.new('RGBA',(W*cols,H*(-(-len(idx)//cols))));info=[]
    for n,(i,mx) in enumerate(zip(idx,mids)):
        off=np.array([W/2-mx*sc,(-top+L*.04)*sc],np.float32);c,q,h=bake(M[i],K[i],H,W,style,n,100+(n%3)*17,sc,off,R*sc)
        im=Image.fromarray(c)
        b=None
        if balls: b=balls(i);b=[(b[0]*sc+off[0])/W,(b[1]*sc+off[1])/H]
        out.paste(im,(n%cols*W,n//cols*H));info.append(dict(foot=[[float(q[a][0]/W),float(q[a][1]/H)] for a in(15,16)],head=[float(h[0]/W),float(h[1]/H)],ball=b))
    out.save(f'film/a/{name}.webp',quality=88,method=4);print(name,out.size,(W,H),len(idx));return dict(cols=cols,n=len(idx),w=W,h=H,at=info)
if __name__=='__main__':
    J={};L=lambda n:np.load(f'f/{n}.npz')
    # Muybridge: ten moments of one stride
    try: run=L('run')
    except FileNotFoundError:
        im=np.array(Image.open('r/mrun.jpg').convert('RGB'));s=im.shape[1]/1500;R2=new_session('birefnet-general-lite');m=[];k=[];X=[384,526,674,822,970,1117];
        for y0,y1 in((284,447),(464,633)):
            for c in range(5):
                a=im[int((y0+2)*s):int((y1-3)*s),int((X[c]+3)*s):int((X[c+1]-4)*s)];a=cv2.resize(a,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);h0=int(338*s)
                a=a[:h0] if a.shape[0]>h0 else np.pad(a,((h0-a.shape[0],0),(0,0),(0,0)),mode='edge')
                w0=int(290*s);a=a[:,:w0] if a.shape[1]>w0 else np.pad(a,((0,0),(0,w0-a.shape[1]),(0,0)),mode='edge')
                p=pose(a);mk=np.array(remove(Image.fromarray(a),session=R2,only_mask=True));kk=p[0][2] if p else k[-1]
                yy,xx=np.mgrid[0:mk.shape[0],0:mk.shape[1]].astype(np.float32);PP=np.stack([xx,yy],-1);Lk=np.linalg.norm(kk[5,:2]-kk[11,:2]);mk=mk.astype(np.float32)
                for (a1,b1),w1 in [((11,13),.17),((12,14),.17),((13,15),.1),((14,16),.1),((5,7),.08),((6,8),.08),((7,9),.06),((8,10),.06)]:
                    if min(kk[a1,2],kk[b1,2])>.3: dd,tt=segd(PP,kk[a1,:2],kk[b1,:2]);mk=np.maximum(mk,255*np.clip((Lk*w1*(1.15-.35*tt)-dd)/2+.5,0,1))
                m.append(mk.astype(np.uint8));k.append(kk)
        np.savez_compressed('f/run.npz',m=np.array(m),k=np.array(k));run=L('run')
    J['run']=sheet('run',run,range(10),'kz',5);J['runb']=sheet('runb',run,range(10),'br',5)
    sd=L('side');u=dict(zip(range(6,18),[(.635,.75),(.67,.69),(.666,.397),(.64,.315),(.595,.147),(.61,.097),(.646,.056),(.626,.035),(.6,.035),(.595,.03),(.58,.035),(.565,.05)]))
    def bl(i): x,y,w,h=sd['b'][i];r=max(w,h)*.62;return x-r+u[i][0]*2*r,y-r+u[i][1]*2*r
    J['flick']=sheet('flick',sd,range(6,18),'kz',4,H=760,balls=bl);J['flickb']=sheet('flickb',sd,range(6,18),'br',4,H=760,balls=bl)
    J['kick']=sheet('kick',L('kick'),range(9,24),'kz',5,H=800)
    J['over']=sheet('over',L('over'),range(4,29),'kz',5,H=800,anchor='fix')
    J['joy']=sheet('joy',L('joy'),range(1,9),'kz',4,H=700);J['joyb']=sheet('joyb',L('joy'),range(1,9),'br',4,H=700)
    json.dump(J,open('film/figs.json','w'))
