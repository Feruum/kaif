from lib import *
a=load(f'{J}/dl/felt2_9.jpg'); W=a.shape[1]; k=W/900
q=np.array([(31,25),(871,22),(874,413),(35,418)],np.float32)*k
CH=1520
mid=cv2.warpPerspective(a,cv2.getPerspectiveTransform(q,np.array([(0,0),(3200,0),(3200,CH),(0,CH)],np.float32)),(3200,CH),flags=cv2.INTER_CUBIC)
mid=np.clip(mid,0,1)
# recolour: cream felt warmer, red deeper and brighter, green dyes towards turquoise
hsv=cv2.cvtColor(mid,cv2.COLOR_RGB2HSV); h,s,v=cv2.split(hsv)
red=((h<30)|(h>330))&(s>.45); green=(h>=60)&(h<220)&(s>.15)
s=np.where(red,np.minimum(s*1.12,1),s); v=np.where(red,np.minimum(v*1.08,1),v)
h=np.where(green,176,h); s=np.where(green,np.minimum(s*1.6,1),s); v=np.where(green,np.minimum(v*1.45,1),v)
mid=cv2.cvtColor(cv2.merge([h,s,v]).astype(np.float32),cv2.COLOR_HSV2RGB)
cream=np.clip((v-.5)*3,0,1)[...,None]*np.clip(1-s*2.2,0,1)[...,None]
mid=mid*(1-cream)+np.clip(mid*np.array([1.09,1.02,.88],np.float32),0,1)*cream
b=load(f'{J}/dl/felt_6.jpg'); kb=b.shape[1]/900
# flowered velvet band of the tuskiiz
x0,x1,y0,y1=[int(v*b.shape[1]/763) for v in (113,712,66,124)]
band=cv2.resize(b[y0:y1,x0:x1],(3200,round((y1-y0)*3200/(x1-x0))),interpolation=cv2.INTER_CUBIC)
BH=(2000-CH-16*2)//2
o0=(band.shape[0]-BH)//2; band=np.clip(band[o0:o0+BH],0,1)
def cord(n):
    x=np.arange(3200); t=np.linspace(-1,1,n)[:,None]
    tw=.5+.5*np.sin((x[None,:]+t*14)/7.0)
    shade=(1-t*t*.75)
    col=np.array([.86,.62,.20],np.float32)
    return np.clip(col*((.55+.6*tw)*shade)[...,None],0,1).astype(np.float32)
o=np.vstack([band,cord(16),mid,cord(16),band[::-1]])
o=cv2.resize(o,(3200,2000),interpolation=cv2.INTER_AREA)
# soft shadow under the cords and gentle light falloff
yy,xx=np.mgrid[:2000,:3200].astype(np.float32)
sh=np.ones((2000,3200),np.float32)
for y in (BH+16,BH+16+CH+16): 
    d=yy-y; sh*=1-.3*np.clip(1-d/26,0,1)*(d>=0)
v=1-.28*(((xx-1600)/2000)**2+((yy-900)/1500)**2)
o=o*(sh*v)[...,None]
o=grade(paint(o.astype(np.float32),r=3,L=4,keep=.45,sharp=.6,bristle=.055),sat=1.06,con=.12,gam=1.02,vib=.1,warm=.025)
save('felt',o); meta('felt',o,[('felt2',9),('felt',6)],centre_panel=[0,BH+16,3200,CH]); ready('felt')
