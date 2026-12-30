from lib import *
def get(i,keep_n=None,minfrac=.001,box=None):
    a=load(f'{J}/dl/tulipG_{i}.jpg',long=2800)
    m=seg(a,box=box); m=refine(a,m,5); m=parts(m,minfrac,keep_n)
    al=decon(a,m) if True else a
    ys,xs=np.where(m>.03); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    return al[y0:y1,x0:x1],m[y0:y1,x0:x1]
def rs(rgb,m,h):
    s=h/m.shape[0]; sz=(round(m.shape[1]*s),h); q=cv2.INTER_AREA if s<1 else cv2.INTER_LANCZOS4
    return np.clip(cv2.resize(rgb,sz,interpolation=q),0,1),np.clip(cv2.resize(m,sz,interpolation=q),0,1)
def finish(rgb,m):
    return cutout(rgb,m,choke=1,edgefix=1,p=dict(r=2,L=4,keep=.4,sharp=.6,bristle=.05),sat=1.14,con=.14,gam=1.06,warm=.025,vib=.15)[0]
if __name__=='__main__':
 S={}
 for i,n,mf in ((7,1,.001),(16,1,.001),(20,1,.001),(41,None,.0006),(12,1,.001),(4,None,.003)):
   r,m=get(i,n,mf); S[i]=(r,m); np.savez_compressed(f'{J}/work/tul{i}.npz',r=(r*255).astype(np.uint8),m=(m*255).astype(np.uint8))
   print(i,m.shape,flush=True)
