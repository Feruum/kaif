from PIL import Image,ImageDraw,ImageFont,ImageFilter
A='../art/';F=lambda s:ImageFont.truetype('KokTuMin.ttf',s)
W,H=1600,560
def word(im,t,s,col,y=None,tr=.02,sh=.35):
    f=F(s); ws=[f.getlength(c) for c in t]; tot=sum(ws)+tr*s*(len(t)-1); x=(W-tot)/2; y=y if y is not None else (H-s*1.2)/2+20
    m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
    for c,w in zip(t,ws): d.text((x,y),c,font=f,fill=255); x+=w+tr*s
    z=Image.new('L',im.size,0); z.paste(m,(0,8)); im.paste((20,8,10),(0,0),z.filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*sh))); im.paste(col,(0,0),m)
def bg(n,box=None):
    i=Image.open(A+n+'.webp').convert('RGB'); i=i.crop(box) if box else i; r=max(W/i.width,H/i.height); i=i.resize((int(i.width*r)+1,int(i.height*r)+1)); return i.crop((0,0,W,H))
z=Image.new('RGB',(W,H),(24,26,30))
for i,t in enumerate(['АӘБВГҒДЕЁЖЗИЙКҚЛМН','ҢОӨПРСТУҰҮФХҺЦЧШЩ','ЪЫІЬЭЮЯ 01 .,-!?:']): word(z,t,128,(240,236,226),18+172*i,.03,0)
a=bg('felt',(300,500,2900,1410)); a=Image.blend(a,Image.new('RGB',a.size,(80,8,20)),.55); word(a,'СЕН ӘРІ ҚАРАЙ',225,(250,240,220))
b=Image.new('RGB',(W,H),(50,140,205)); c=Image.open(A+'cloud-2.webp').resize((1100,860)); b.paste(c,(-150,160),c); b.paste(c,(700,220),c); word(b,'ӨЗІҢ ЖАЛҒЫЗ',250,(255,255,255))
d=bg('yurt-in',(0,200,3600,1460)); d=Image.blend(d,Image.new('RGB',d.size,(40,0,10)),.35); word(d,'БІР ТҰТАМ',290,(255,214,90))
o=Image.new('RGB',(W,H*4+30)); [o.paste(x,(0,i*(H+10))) for i,x in enumerate((z,a,b,d))]
o.save('/home/ferum/Проекты/pet-projects/kaif/edits/proba/shrift-2.jpg',quality=90)
