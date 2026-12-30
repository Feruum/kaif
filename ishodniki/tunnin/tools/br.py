# fat Brazilian poster letters: solid blocks, tiny counters; the counters are cut as Kazakh ram's horns, drops and rhombs
src=open('mkfont.py').read();a=src.index('G={}');b=src.index('sb=34; names')
exec(src[:a]);import math
Po=lambda *p:Polygon(p).buffer(0)
def rr(x0,y0,x1,y1,*r):   # radii tl tr br bl
    tl,tr,br,bl=(r+r[-1:]*4)[:4];p=[]
    for cx,cy,q,a0 in((x1-tr,y1-tr,tr,0),(x0+tl,y1-tl,tl,90),(x0+bl,y0+bl,bl,180),(x1-br,y0+br,br,270)): p+=[(cx+q*math.cos(math.radians(a0+k*5)),cy+q*math.sin(math.radians(a0+k*5))) for k in range(19)]
    return Polygon(p).buffer(0)
def bz(p,n=30):
    o=[]
    for k in range(n+1):
        q=[tuple(z) for z in p];t=k/n
        while len(q)>1: q=[(u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t) for u,v in zip(q,q[1:])]
        o.append(q[0])
    return o
cut=lambda p,w0,w1,ball=0:taper(bz(p),w0,w1,ball)
ram=lambda x,y,s=1,r=30:horn(x,y,90,s,r=r,turn=330,w0=30,w1=20,end=.4,ball=17)   # one horn
rams=lambda x,y,r=30:U(ram(x-6,y,1,r),ram(x+6,y,-1,r),L(x,y-70,x,y+8,34),R(x,y-76,24,44))
half=lambda x,y,rx,ry:E_(x,y,rx,ry).intersection(Polygon([(x,-900),(x+900,-900),(x+900,900+y),(x,900+y)]))
E_=lambda x,y,rx,ry:affinity.scale(Point(x,y).buffer(1,32),rx,ry,origin=(x,y))
F=lambda s,*c:s.difference(U(*c)) if c else s
sup=lambda x0,y0,x1,y1,p=2.7:Polygon([((x0+x1)/2+(x1-x0)/2*math.copysign(abs(math.cos(t))**(2/p),math.cos(t)),(y0+y1)/2+(y1-y0)/2*math.copysign(abs(math.sin(t))**(2/p),math.sin(t))) for t in [k*math.pi/90 for k in range(180)]])
N={}
N['A']=F(Po((0,0),(92,560),(120,650),(180,700),(330,700),(390,650),(418,560),(510,0)),Po((205,-10),(238,150),(272,150),(305,-10)),rams(255,400,50))
N['B']=F(U(rr(0,0,220,700,16),rr(0,352,420,700,16,160,150,10),rr(0,0,465,366,10,150,180,16)),half(118,530,74,72),half(118,184,96,86),cut([(480,366),(330,360),(250,360)],34,8))
N['C']=F(sup(0,-8,460,708),cut([(500,392),(380,350),(300,350),(205,352)],120,40,46),)
N['D']=F(rr(0,0,475,700,16,260,260,16),cut([(110,350),(200,350),(330,350)],40,56,30))
N['E']=F(rr(0,0,400,700,16),cut([(430,492),(300,492),(165,484)],48,30,28),cut([(430,212),(300,212),(165,220)],48,30,28))
N['F']=F(Po((0,0),(0,700),(400,700),(400,520),(230,480),(330,440),(330,300),(225,260),(225,0)))
N['G']=F(U(sup(0,-8,470,708),rr(250,0,476,330,30,20,20,60)),cut([(520,500),(330,520),(180,470),(190,330),(290,250)],96,34,34))
N['H']=F(rr(0,0,480,700,16),cut([(240,730),(240,600),(240,452)],70,40,30),cut([(240,-30),(240,100),(240,262)],70,40,30))
N['I']=F(Po((14,700),(206,700),(220,0),(0,0)),R(110,350,34,66))
N['J']=F(U(Po((160,700),(390,700),(390,170),(160,170)),rr(0,-8,390,300,50,10,170,150)),cut([(170,330),(150,210),(120,150),(80,170)],64,24,24))
N['K']=F(rr(0,0,485,700,16),Po((500,480),(500,220),(330,350)),cut([(246,730),(246,560),(238,430)],60,26,18),cut([(246,-30),(246,140),(238,270)],60,26,18))
N['L']=F(U(Po((0,0),(14,700),(214,700),(232,0)),Po((0,0),(0,205),(420,180),(430,0))),horn(268,96,0,1,r=24,turn=330,w0=14,w1=16,end=.4,ball=16))
N['M']=F(U(rr(0,0,660,700,16,150,16,16),rr(0,0,400,700,16,130,16,16)),cut([(222,-30),(222,200),(214,440)],56,34,22),cut([(440,-30),(440,200),(432,440)],56,34,22),Po((386,710),(432,710),(410,600)))
N['N']=F(rr(0,0,505,700,16),Po((205,-10),(296,-10),(205,400)),Po((300,710),(209,710),(300,300)))
N['O']=F(sup(0,-8,500,708),E_(250,350,42,122))
N['P']=F(U(Po((0,0),(0,700),(220,700),(232,0)),rr(0,214,450,700,16,220,220,10)),half(120,470,92,88))
N['Q']=F(U(sup(0,-8,500,708),Po((300,120),(470,180),(560,-60),(400,-110))),E_(250,370,42,112),cut([(330,170),(370,90),(400,20)],6,24,12))
N['R']=F(U(rr(0,240,450,700,16,200,190,10),Po((0,0),(0,500),(225,500),(232,0)),Po((225,330),(400,330),(500,0),(262,0))),half(120,490,88,76),cut([(247,-20),(244,120),(238,250)],34,14))
N['S']=F(rr(0,-8,450,708,190,150,190,150),cut([(490,520),(340,512),(250,520),(180,494)],92,34,32),cut([(-40,180),(110,188),(200,180),(270,206)],92,34,32))
N['T']=U(Po((0,700),(480,700),(470,478),(330,500),(150,500),(10,478)),Po((132,520),(348,520),(362,0),(118,0)))
N['U']=F(rr(0,-8,490,700,16,16,220,220),cut([(245,730),(245,480),(245,250)],78,48,40))
N['V']=F(Po((0,700),(500,700),(360,0),(140,0)),cut([(250,730),(250,480),(250,270)],86,24,14))
N['W']=affinity.scale(N['M'],1,-1,origin=(0,350))
N['X']=F(rr(0,0,500,700,16),Po((180,710),(320,710),(250,500)),Po((180,-10),(320,-10),(250,200)),Po((-10,440),(-10,260),(120,350)),Po((510,440),(510,260),(380,350)))
N['Y']=F(U(rr(0,250,490,700,16,16,200,200),Po((140,330),(350,330),(364,0),(126,0))),cut([(245,730),(245,620),(245,520)],78,36,8),rams(245,505,40))
N['Z']=F(rr(0,0,450,700,16),cut([(-30,440),(90,420),(240,470)],110,14),cut([(480,260),(360,280),(210,230)],110,14))
acu=lambda x,g:U(g,Po((x-70,745),(x+40,745),(x+130,890),(x-20,890)));mac=lambda x,g:U(g,rr(x-150,748,x+150,850,14));brv=lambda x,g:U(g,F(rr(x-140,735,x+140,880,20,20,90,90),cut([(x,900),(x,860),(x,830)],120,70)));ced=lambda x,g:U(g,Po((x-40,20),(x+70,20),(x+45,-185),(x-90,-185)))
dot=lambda x,g:U(g,R(x-92,815,66,78),R(x+92,815,66,78));til=lambda x,g:U(g,cut([(x-150,770),(x-90,900),(x+70,700),(x+150,850)],84,84));cir=lambda x,g:U(g,Po((x-150,745),(x,890),(x+150,745),(x+30,745),(x,775),(x-30,745)))
N.update({'Ú':acu(245,N['U']),'Ń':acu(250,N['N']),'Ģ':ced(235,N['G']),'Ğ':brv(240,N['G']),'Ş':ced(225,N['S']),'Ç':ced(235,N['C']),'Ū':mac(245,N['U']),'Ü':dot(245,N['U']),'Ä':dot(255,N['A']),'Ã':til(255,N['A']),'Ê':cir(200,N['E']),'É':acu(200,N['E'])})
soft=lambda g:g.buffer(-7,join_style='round').buffer(14,join_style='round').buffer(-7,join_style='round')
G={k:(soft(v),0) for k,v in N.items()};G[' ']=(Polygon(),170);G['!']=(U(Po((0,700),(200,700),(160,240),(40,240)),E_(100,90,95,95)),0)
rest=src[b:];i=rest.index("for a,b in (('A'");j=rest.index("cmap[0x131]");rest=(rest[:i]+rest[j:]).replace('sb=34','sb=13').replace('Kok Tu Min','Kok Tu Brasil').replace('KokTuMin-Regular','KokTuBrasil').replace('engine/KokTuMin.ttf','engine/KokTuBrasil.ttf')
exec(rest)
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('engine/KokTuBrasil.ttf',140);im=Image.new('RGB',(1750,1330),'#171a14');d=ImageDraw.Draw(im)
for k,s in enumerate(['TÚNNIŃ BIR UAĢYNDA','SYRYMDY SEN TYŃDA','ĞAŞYQPYN MEN SAĢAN','ŪŞAR ALDYNDA SŪRAMA','UAIYMDAP MEN ÜŞIN','MŪŃAIMA QOŞTASYP','JATQANDA JANYM JYLAMA','SAMBA DO CAZAQUISTÃO','SONHAR DANÇAR TRÊS']): d.text((20,-5+k*146),s,font=f,fill=['#00dc3c','#ffd400','#ff14a0'][k%3])
im.save('f/font.png')
