import json,os,glob
from PIL import Image,ImageDraw,ImageFont
J=os.path.expanduser('~/.cache/kaif-work/journey'); A=J+'/art'
names=[n for n in dict.fromkeys(open(A+'/READY.txt').read().split()) if n!='door.json']
man={'pieces':{}}; bad=[]
for n in names:
    p=f'{A}/{n}.webp'
    try: im=Image.open(p); im.load()
    except Exception as e: bad.append((n,str(e))); continue
    mp=f'{J}/meta/out_{n}.json'
    d=json.load(open(mp)) if os.path.exists(mp) else {}
    if not d: bad.append((n,'no meta'))
    d.pop('file',None); d['file']=n+'.webp'; d['size']=list(im.size); d['alpha']=im.mode=='RGBA'
    man['pieces'][n]=d
man['door']=json.load(open(A+'/door.json'))
json.dump(man,open(A+'/manifest.json','w'),indent=1,ensure_ascii=False)
CW,CH,COLS,ROWS=640,520,3,3
font=ImageFont.load_default(size=22)
got=list(man['pieces'])
for s in range(0,len(got),9):
    sh=Image.new('RGBA',(CW*COLS,CH*ROWS),(128,128,128,255)); d=ImageDraw.Draw(sh)
    for y in range(0,CH*ROWS,32):
        for x in range(0,CW*COLS,32):
            if (x//32+y//32)%2: d.rectangle([x,y,x+31,y+31],fill=(112,112,112,255))
    for i,n in enumerate(got[s:s+9]):
        im=Image.open(f'{A}/{n}.webp').convert('RGBA'); w,h=im.size; im.thumbnail((CW-24,CH-64))
        X,Y=(i%3)*CW,(i//3)*CH
        sh.alpha_composite(im,(X+(CW-im.width)//2,Y+44+(CH-64-im.height)//2)); d.text((X+12,Y+10),f'{n}  {w}x{h}',font=font,fill='white')
    sh.convert('RGB').save(f'{J}/sheets/art-{s//9+1}.jpg',quality=90)
print(len(got),'bad',bad)
for n,v in man['pieces'].items():
    print(n,v['size'],[(q.get('title','')[:50],q.get('author','')[:30],q.get('licence')) for q in v.get('sources',[])])
