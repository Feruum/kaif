# "Kok Tu": own display face, strokes ending in ram's-horn curls, rhombus cut in stems
import math,sys
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
H=700; W=104; h=W/2; T=H-h; B=h; M=350
def L(x0,y0,x1,y1,w=W): return LineString([(x0,y0),(x1,y1)]).buffer(w/2,cap_style='flat')
def taper(pts,w0,w1,ball=0):
    n=len(pts); o=[]
    for i in range(n-1):
        a=w0+(w1-w0)*i/(n-1); b=w0+(w1-w0)*(i+1)/(n-1)
        o.append(unary_union([Point(pts[i]).buffer(a/2,24),Point(pts[i+1]).buffer(b/2,24)]).convex_hull)
    if ball: o.append(Point(pts[-1]).buffer(ball,24))
    return unary_union(o)
def horn(x,y,ang,s,r=96,turn=400,w0=W,w1=52,end=.30,ball=36,ys=1):
    """spiral: starts at x,y heading ang (deg), s=+1 turns left, -1 right"""
    a=math.radians(ang); pts=[(x,y)]; N=90; d=math.radians(turn)/N; px,py=x,y
    for i in range(N):
        k=i/(N-1); R=r*(1-(1-end)*k**.8); a+=s*d/2; px+=R*d*math.cos(a); py+=R*d*math.sin(a)*ys; a+=s*d/2; pts.append((px,py))
    return taper(pts,w0,w1,ball)
def E(cx,cy,rx,ry,a0=0,a1=360,w=W):
    p=[(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/240)),cy+ry*math.sin(math.radians(a0+(a1-a0)*i/240))) for i in range(241)]
    if a1-a0>=360: return Polygon(p).buffer(w/2,24).difference(Polygon(p).buffer(-w/2,24))
    return LineString(p).buffer(w/2,cap_style='flat')
def R(cx,cy,a=34,b=56): return Polygon([(cx-a,cy),(cx,cy+b),(cx+a,cy),(cx,cy-b)])
def U(*g): return unary_union(g)
def mir(g,cx): return affinity.scale(g,-1,1,origin=(cx,0))
def vfl(g): return affinity.scale(g,1,-1,origin=(0,M))
def stem(x,y0=0,y1=H,cut=None):
    g=L(x,y0,x,y1)
    return g.difference(R(x,M if cut is None else cut,30,58)) if cut!=0 else g
def foot(x,y,s=1): # wedge serif
    return Polygon([(x-h-26,y),(x+h+26,y),(x+h,y+s*70),(x-h,y+s*70)])
def bowl(x0,yt,yb,rx): # right-hand closed bowl
    cy=(yt+yb)/2; ry=(yt-yb)/2
    return U(L(x0,yt,x0+rx*.55,yt),L(x0,yb,x0+rx*.55,yb),E(x0+rx*.55,cy,rx*.72,ry,-90,90))

G={}
C=26
def st(x,y0=0,y1=H): return L(x,y0,x,y1)
def bar(x0,x1,y,c0=0,c1=0): # horizontal bar, slanted cut on free ends
    return Polygon([(x0-c0,y-h),(x1+c1*0,y-h),(x1+c1,y+h),(x0,y+h)])
def q(cx,rx,up=1,s=1,y=M): # one plain horn: quarter curve
    e=E(cx,H if up>0 else 0,rx,abs((H if up>0 else 0)-y),180 if (s<0)==(up>0) else 0,270 if (s<0)==(up>0) else 90) if 0 else None
    Y=H if up>0 else 0; ry=abs(Y-y); p=[(cx+s*rx*math.sin(t*math.pi/480),Y-up*ry*math.cos(t*math.pi/480)) for t in range(241)]
    return LineString(p).buffer(h,cap_style='flat')
def dl(x): return Polygon([(x-h,W),(x+h,W),(x+h,-60),(x-h,-120)])
def box(g,w=2000): return g.intersection(Polygon([(-200,0),(w,0),(w,H),(-200,H)]))
O=E(290,M,238,M-h)
G['І']=(st(h),0); G['Т']=(U(st(260),bar(0,520,T,-C,C)),0); G['Г']=(U(st(h),bar(h,370,T,0,C)),0)
G['Ғ']=(U(G['Г'][0],bar(-80,250,M-20)),0)
G['Р']=(U(st(h),bowl(h,T,285,215)),0); G['Ь']=(U(st(h),bowl(h,415,B,215)),0)
G['Б']=(U(st(h),bar(h,370,T,0,C),bowl(h,415,B,215)),0); G['В']=(U(st(h),bowl(h,T,M+15,180),bowl(h,M+15,B,215)),0)
G['Ы']=(U(G['Ь'][0],st(560)),0); G['Ъ']=(U(affinity.translate(G['Ь'][0],100,0),bar(0,120,T,-C,0)),0)
G['О']=(O,0); G['Ө']=(U(O,bar(175,405,M)),0)
c=E(290,M,238,M-h,48,312); G['С']=(c,0); G['Э']=(U(mir(c,290),bar(250,500,M)),0)
G['Е']=(U(st(h),bar(h,370,T,0,C),bar(h,330,M),affinity.scale(bar(h,370,T,0,C),1,-1,origin=(0,M))),0)
G['Ё']=(U(G['Е'][0],R(130,810,50,50),R(300,810,50,50)),0)
G['Ә']=(U(E(290,M,238,M-h,-180,140),bar(0,520,M)),0)
k=U(q(h,300),q(h,300,-1)); G['К']=(U(st(h),k),0); G['Қ']=(U(G['К'][0],dl(h+300).intersection(Polygon([(0,8),(900,8),(900,-300),(0,-300)]))),0)
j=U(q(330,280),q(330,280,-1)); G['Ж']=(U(st(330),j,mir(j,330)),0); G['Х']=(U(q(300,260),q(300,260,-1),q(300,260,1,-1),q(300,260,-1,-1)),0)
G['Н']=(U(st(h),st(430),bar(h,430,M)),0); G['Ң']=(U(G['Н'][0],dl(430)),0); G['П']=(U(st(h),st(430),bar(h,430,T)),0)
G['И']=(U(st(h),st(460),box(L(h+6,-20,454,H+20,W*.92))),0); G['Й']=(U(G['И'][0],Polygon([(150,800),(256,760),(362,800),(362,880),(256,840),(150,880)])),0)
a=box(U(L(292,H+40,60,-40),L(292,H+40,524,-40))); G['Л']=(a,0); G['А']=(U(a,box(bar(130,454,190))),0)
G['Д']=(U(affinity.scale(a,.92,.86,origin=(292,H)),bar(20,564,98+h-52),st(20+h,-90,98),st(564-h,-90,98)),0)
G['М']=(box(U(st(h),st(590),Polygon([(0,H),(118,H),(321,229),(524,H),(642,H),(378,90),(264,90)]))),0)
v=U(q(290,238,1,1,300),q(290,238,1,-1,300),st(290,0,310)); G['Ү']=(v,0); G['Ұ']=(U(v,bar(130,450,160)),0)
G['У']=(box(U(L(500,H+40,180,-40),L(30,H+40,310,250))),0)
G['З']=(U(E(230,T-141,165,141,-90,140),E(230,B+158,185,158,-140,90),bar(170,240,T-282)),0)
G['Ф']=(U(E(330,M,278,205),st(330,-30,H+30)),0)
G['Һ']=(U(st(h),E(241,240,189,170,0,180),st(430,0,245)),0); G['Ц']=(U(st(h),st(430),bar(h,480,B),dl(480)),0)
G['Ч']=(U(st(430),E(241,450,189,170,180,270),st(h,445,H),bar(240,430,280)),0)
G['Ш']=(U(*[st(x) for x in (h,320,588)],bar(h,588,B)),0); G['Щ']=(U(G['Ш'][0],bar(588,640,B),dl(640)),0)
G['Ю']=(U(st(h),bar(h,240,M),affinity.translate(O,150,0)),0)
G['Я']=(U(st(400),mir(bowl(400,T,285,215),400),box(L(260,300,70,-40))),0)
zero=affinity.scale(O,.86,1,origin=(0,0))
P2={'0':(zero,0),'1':(U(st(200),box(L(200,H-10,40,540))),0),' ':(Polygon(),230),'.':(R(60,60,60,60),0),',':(Polygon([(0,110),(105,110),(60,-90),(0,-90)]),0),'-':(bar(0,240,M),0),'!':(U(st(60,230,H),R(60,60,60,60)),0),'?':(U(E(190,T-150,150,150,-90,150),L(190,T-300,190,220)),0),':':(U(R(60,60,60,60),R(60,420,60,60)),0),'·':(R(60,M,60,60),0),'’':(Polygon([(0,700),(100,700),(50,500),(0,500)]),0)}
G['?']=(U(P2['?'][0],R(190,60,60,60)),0); P2.pop('?'); G.update(P2)

S_=U(E(225,T-141,170,141,20,270),E(225,B+157,185,157,-160,90),bar(205,245,T-282))
Rr=U(st(h),bowl(h,T,300,205),q(h+30,290,-1,1,320)); D_=U(st(h),bowl(h,T,B,300)); N_=U(st(h),st(460),box(L(454,-20,h+6,H+20,W*.92)))
U_=U(st(h,215,H),st(442,215,H),E(247,220,195,168,180,360)); G_=U(E(290,M,238,M-h,48,338),bar(300,520,M-40),L(500,60,500,M-40+h)); C_=G['С'][0]
ac=lambda x,g,y=0:U(g,Polygon([(x-40,770+y),(x+30,770+y),(x+110,900+y),(x+10,900+y)]))
mac=lambda x,g:U(g,Polygon([(x-130,770),(x+130,770),(x+130,850),(x-130,850)]))
brv=lambda x,g:U(g,E(x,905,95,95,200,340,62)); ced=lambda x,g:U(g,Polygon([(x-20,30),(x+50,30),(x+30,-70),(x-10,-170),(x-80,-170),(x-40,-70)]))
til=lambda x,g:U(g,LineString([(x-120,790),(x-70,850),(x-20,845),(x+30,800),(x+75,795),(x+125,855)]).buffer(32)); cir=lambda x,g:U(g,LineString([(x-110,775),(x,870),(x+110,775)]).buffer(34,join_style='mitre'))
A_=G['А'][0]
G.update({'R':(Rr,0),'D':(D_,0),'N':(N_,0),'U':(U_,0),'G':(G_,0),'S':(S_,0),'L':(U(st(h),bar(h,360,B,0,C)),0),'J':(U(st(300,190,H),E(155,195,145,143,180,360)),0),'Q':(U(O,L(330,250,540,-60,92)),0),'Y':(G['Ү'][0],0),'Z':(U(bar(20,440,T,C,0),bar(0,430,B,0,C),box(L(400,H-40,50,40,W*1.05))),0),'V':(affinity.scale(box(U(L(292,H+40,60,-40),L(292,H+40,524,-40))),1,-1,origin=(0,M)),0),'F':(U(st(h),bar(h,370,T,0,C),bar(h,330,M)),0),'W':(affinity.scale(G['М'][0],1,-1,origin=(0,M)),0),
'Ú':(ac(247,U_),0),'Ń':(ac(256,N_),0),'Ģ':(ced(290,G_),0),'Ğ':(brv(290,G_),0),'Ş':(ced(225,S_),0),'Ç':(ced(290,C_),0),'Ū':(mac(247,U_),0),'Ü':(U(U_,R(150,820,52,56),R(344,820,52,56)),0),'Ä':(U(A_,R(200,820,52,56),R(384,820,52,56)),0),'Ã':(til(292,A_),0),'Ê':(cir(215,G['Е'][0]),0),'É':(ac(215,G['Е'][0]),0)})

sb=34; names=['.notdef']; cmap={}; gl={}; adv={}
def draw(g):
    pen=TTGlyphPen(None); g=g.buffer(3,join_style='mitre').buffer(-3,join_style='mitre')
    if g.is_empty: return pen.glyph()
    g=g.simplify(.12)
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.area<60: continue
        for ring,ext in [(p.exterior,1)]+[(i,0) for i in p.interiors]:
            c=list(ring.coords)[:-1]
            if ring.is_ccw==bool(ext): c=c[::-1]
            pen.moveTo((round(c[0][0]),round(c[0][1]))); [pen.lineTo((round(x),round(y))) for x,y in c[1:]]; pen.closePath()
    return pen.glyph()
gl['.notdef']=draw(R(200,M,100,200)); adv['.notdef']=(400,0)
for ch,(g,w) in G.items():
    n='u%04X'%ord(ch); names.append(n); 
    if not g.is_empty:
        x0,_,x1,_=g.bounds; g=affinity.translate(g,sb-x0,0); w=x1-x0+2*sb
    gl[n]=draw(g); adv[n]=(round(w),0); cmap[ord(ch)]=n
    lo=ch.lower()
    if len(lo)==1 and lo!=ch: cmap[ord(lo)]=n
for a,b in (('A','А'),('B','В'),('C','С'),('E','Е'),('H','Н'),('I','І'),('K','К'),('M','М'),('O','О'),('P','Р'),('T','Т'),('X','Х')):
    cmap[ord(a)]=cmap[ord(b)]; cmap[ord(a.lower())]=cmap[ord(b)]
cmap[0x131]=cmap[ord('I')]
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
adv={n:(w,fb.font['glyf'][n].xMin if fb.font['glyf'][n].numberOfContours else 0) for n,(w,_) in adv.items()}
fb.setupHorizontalMetrics(adv); fb.setupHorizontalHeader(ascent=950,descent=-250)
fb.setupNameTable(dict(familyName='Kok Tu Min',styleName='Regular',fullName='Kok Tu Min',psName='KokTuMin-Regular',version='1.000'))
fb.setupOS2(sTypoAscender=950,sTypoDescender=-250,usWinAscent=1000,usWinDescent=260,sCapHeight=700); fb.setupPost(); fb.save('/home/ferum/.cache/kaif-work/ball/engine/KokTuMin.ttf')
