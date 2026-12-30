"""pose.py clip name from to fps [crop x0,y0,x1,y1] -> f/name.npz: rgb crops, masks, keypoints (17 COCO) of the main person"""
import sys,subprocess,glob,tempfile,numpy as np,cv2,onnxruntime as ort
from rembg import new_session,remove
from PIL import Image
S=ort.InferenceSession('pose_yolov8l-pose.onnx',providers=['CPUExecutionProvider']);inp=S.get_inputs()[0]
def pose(im):
    h,w=im.shape[:2];s=640/max(h,w);r=cv2.resize(im,(round(w*s),round(h*s)));c=np.full((640,640,3),114,np.uint8);c[:r.shape[0],:r.shape[1]]=r
    o=S.run(None,{inp.name:(c[None].astype(np.float32)/255).transpose(0,3,1,2)})[0][0]
    if o.shape[0]<o.shape[1]:o=o.T
    o=o[o[:,4]>.25]; o=o[np.argsort(-o[:,4])]; out=[]
    for d in o:
        b=d[:4]/s; 
        if all(abs(b[0]-p[0][0])>.3*b[2] or abs(b[1]-p[0][1])>.3*b[3] for p in out): k=d[5:].reshape(17,3).copy();k[:,:2]/=s;out.append((b,d[4],k))
    return out
if __name__=='__main__':
    src,name,a,b,fps=sys.argv[1:6];crop=[float(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else None;who=sys.argv[7] if len(sys.argv)>7 else 'big'
    d=tempfile.mkdtemp();subprocess.run(['ffmpeg','-nostdin','-v','error','-ss',a,'-to',b,'-i',src,'-vf',f'fps={fps}','-q:v','2',d+'/%04d.png'],check=True)
    R=new_session('u2net_human_seg');R2=new_session('isnet-general-use');F=[];M=[];K=[];B=[];last=None
    for f in sorted(glob.glob(d+'/*.png')):
        im=cv2.imread(f)[...,::-1];h,w=im.shape[:2]
        if crop: im=im[int(crop[1]*h):int(crop[3]*h),int(crop[0]*w):int(crop[2]*w)].copy()
        P=pose(im)
        if P: p=max(P,key=lambda p:p[0][3]) if last is None else min(P,key=lambda p:abs(p[0][0]-last[0])+abs(p[0][1]-last[1]));bx,k=p[0],p[2];last=bx
        elif last is not None: bx=last;k=K[-1]
        else: continue
        x,y,bw,bh=bx;m=.18*max(bw,bh);x0,y0,x1,y1=[int(v) for v in(max(0,x-bw/2-m),max(0,y-bh/2-m),min(im.shape[1],x+bw/2+m),min(im.shape[0],y+bh/2+m))]
        c=Image.fromarray(im[y0:y1,x0:x1]);mk=np.zeros(im.shape[:2],np.uint8)
        q=np.maximum(np.array(remove(c,session=R,only_mask=True)),0).astype(int);q2=np.array(remove(c,session=R2,only_mask=True)).astype(int)
        mk[y0:y1,x0:x1]=np.where(q2>90,np.maximum(q,q2),q).clip(0,255);F.append(im);M.append(mk);K.append(k);B.append(bx)
    np.savez_compressed(f'f/{name}.npz',m=np.array(M),k=np.array(K),b=np.array(B),f=np.array([cv2.resize(i,None,fx=.35,fy=.35) for i in F]))
    n=len(F);C=8;cw=220;S2=np.zeros((-(-n//C)*260,C*cw,3),np.uint8)
    for i in range(n):
        x,y,bw,bh=B[i];r=max(bw,bh)*.62;x0,y0=int(x-r),int(y-r);z=int(2*r);v=(F[i]*.45).astype(np.uint8);v[M[i]>128]=(v[M[i]>128]*.4+np.array([255,200,60])*.6).astype(np.uint8)
        for q in K[i]:
            if q[2]>.4: cv2.circle(v,(int(q[0]),int(q[1])),max(2,int(r/40)),(255,0,0),-1)
        pad=cv2.copyMakeBorder(v,z,z,z,z,cv2.BORDER_CONSTANT);t=cv2.resize(pad[y0+z:y0+2*z,x0+z:x0+2*z],(cw,cw));S2[i//C*260:i//C*260+cw,i%C*cw:i%C*cw+cw]=t;cv2.putText(S2,str(i),(i%C*cw+4,i//C*260+240),0,.6,(255,255,255),1)
    cv2.imwrite(f'f/{name}.jpg',S2[...,::-1]);print(name,n)
