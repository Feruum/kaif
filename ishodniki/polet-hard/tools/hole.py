from lib import *
a=np.asarray(Image.open(f'{J}/art/stones-row.webp').convert('RGBA'),np.float32)/255
al=a[...,3]; solid=(al>.9).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(1-solid,connectivity=4)
open_=set(np.unique(lab[0])); hole=(~np.isin(lab,list(open_)))&(solid==0)
hole=cv2.dilate(hole.astype(np.uint8),np.ones((5,5),np.uint8))>0
rgb=cv2.inpaint((a[...,:3]*255).astype(np.uint8),(hole&(al<.9)).astype(np.uint8),7,cv2.INPAINT_TELEA).astype(np.float32)/255
al=np.where(hole,1,al).astype(np.float32)
save('stones-row',np.dstack([rgb,al]).astype(np.float32)); print(hole.sum())
