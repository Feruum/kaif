import numpy as np,cv2
def load(src,b,W):
    im=cv2.imread(f'r/{src}.jpg');h,w=im.shape[:2];im=im[int(b[1]*h):int(b[3]*h),int(b[0]*w):int(b[2]*w)];return cv2.resize(im,(W,int(W*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA)
def red(im,k=10,mn=.0006):
    L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);W=im.shape[1]
    d=(cv2.GaussianBlur(L[...,0],(0,0),W/7)-cv2.GaussianBlur(L[...,0],(0,0),1.5))*.8+(cv2.GaussianBlur(L[...,1],(0,0),1.5)-cv2.GaussianBlur(L[...,1],(0,0),W/7))
    m=(d>k).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));return big(m,mn)
def light(im,k=8,mn=.002,s=5):
    L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);W=im.shape[1];l=L[...,0]*.7+L[...,2]*.9
    d=cv2.GaussianBlur(l,(0,0),s)-cv2.GaussianBlur(l,(0,0),W/6);m=(d>k).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8));return big(m,mn)
def big(m,mn):
    n,lb,st,_=cv2.connectedComponentsWithStats(m);return np.isin(lb,[j for j in range(1,n) if st[j,4]>m.size*mn]).astype(np.uint8)*255
R=[('cap1',(.31,.09,.64,.35),red,dict(k=22)),('cap1',(.53,.19,.61,.32),red,dict(k=20,mn=.004)),('cap1',(.17,.2,.29,.31),red,dict(k=20,mn=.004)),('cap1',(.52,.3,.66,.42),red,dict(k=20,mn=.004)),('cap1',(.56,.3,.91,.5),red,dict(k=20,mn=.0008)),('cap4',(.28,.5,.62,.97),red,dict(k=7,mn=.003)),
('bull',(.2,.05,.9,.92),light,{}),('horses',(.05,.1,.95,1),light,{}),('hunt',(.48,.34,.89,.72),light,dict(s=3)),('hunt',(.1,.13,.4,.4),light,dict(s=3)),('hunt',(.41,.7,.74,.93),light,dict(s=3)),('people',(.03,.13,.36,.97),light,dict(s=7)),('people',(.58,.17,.85,.97),light,dict(s=7))]
if __name__=='__main__':
    S=np.zeros((4*520,4*2*300,3),np.uint8)
    for i,(s,b,f,k) in enumerate(R):
        im=load(s,b,900);m=f(im,**k);cv2.imwrite(f'f/c{i}.png',m)
        z=min(296/900,510/im.shape[0]);a=cv2.resize(im,None,fx=z,fy=z);q=cv2.cvtColor(cv2.resize(m,(a.shape[1],a.shape[0])),cv2.COLOR_GRAY2BGR);x,y=i%4*600,i//4*520
        for t in range(1,10): 
            c=(255,255,0) if t==5 else (120,120,0);cv2.line(q,(a.shape[1]*t//10,0),(a.shape[1]*t//10,a.shape[0]),c);cv2.line(q,(0,a.shape[0]*t//10),(a.shape[1],a.shape[0]*t//10),c)
        S[y:y+a.shape[0],x:x+a.shape[1]]=a;S[y:y+a.shape[0],x+300:x+300+a.shape[1]]=q;cv2.putText(S,str(i),(x+4,y+20),0,.7,(0,0,255),2)
    cv2.imwrite('f/carve.jpg',S)
