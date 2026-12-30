# "Kok Tu": own display face, strokes ending in ram's-horn curls, rhombus cut in stems
import math,sys
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
H=700; W=106; h=W/2; T=H-h; B=h; M=350
def L(x0,y0,x1,y1,w=W): return LineString([(x0,y0),(x1,y1)]).buffer(w/2,cap_style='flat')
def taper(pts,w0,w1,ball=0):
    n=len(pts); o=[]
    for i in range(n-1):
        q=lambda t:w0+(w1-w0)*min(1,t*1.9)**.75; a=q(i/(n-1)); b=q((i+1)/(n-1))
        o.append(unary_union([Point(pts[i]).buffer(a/2,24),Point(pts[i+1]).buffer(b/2,24)]).convex_hull)
    if ball: o.append(Point(pts[-1]).buffer(ball,24))
    return unary_union(o)
def horn(x,y,ang,s,r=96,turn=400,w0=W,w1=52,end=.30,ball=36,ys=1):
    """spiral: starts at x,y heading ang (deg), s=+1 turns left, -1 right"""
    r*=1.38; turn=max(turn,430) if r>70 else turn; w1=min(w1,42); ball=min(ball,31); a=math.radians(ang); pts=[(x,y)]; N=90; d=math.radians(turn)/N; px,py=x,y
    for i in range(N):
        k=i/(N-1); R=r*(1-(1-end)*k**.8); a+=s*d/2; px+=R*d*math.cos(a); py+=R*d*math.sin(a)*ys; a+=s*d/2; pts.append((px,py))
    return taper(pts,w0,w1,ball)
def E(cx,cy,rx,ry,a0=0,a1=360,w=W):
    p=[(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/120)),cy+ry*math.sin(math.radians(a0+(a1-a0)*i/120))) for i in range(121)]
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
def arm(x,y,up=1,r=84):
    # leg/arm leaving the stem at x,y, curling outward
    a=56*up; l=196; ex,ey=x+l*math.cos(math.radians(a)),y+l*math.sin(math.radians(a))
    return U(L(x-10,y-14*up,ex,ey,W*.94),horn(ex,ey,a,-up,r,385,W*.94,50,.32,34))
def K(x): return U(stem(x,cut=M),arm(x+44,M+26,1),arm(x+44,M-26,-1))
def desc(x,y=0): return U(L(x,y+W,x,y-60,W*.8),horn(x,y-50,-90,-1,46,250,W*.8,40,.5,24))
G['І']=(U(stem(150),foot(150,0),foot(150,H,-1)),300)
G['Т']=(U(stem(300,cut=300),L(190,T,410,T),horn(410,T,0,-1,104),horn(190,T,180,1,104)),600)
G['Г']=(U(stem(h+30,cut=300),L(h+30,T,300,T),horn(300,T,0,-1,104),foot(h+30,0)),500)
G['Ғ']=(U(G['Г'][0],L(-20,M-10,270,M-10,92)),500)
G['Р']=(U(stem(h+30,cut=190),L(h+30,T,250,T),horn(250,T,0,-1,176,455,W,54,.26,36),foot(h+30,0)),500)
G['Б']=(U(stem(h+30,cut=0),L(h+30,T,330,T),horn(330,T,0,-1,72,330,W,50,.4,30),bowl(h+30,M+42,B,235),R(255,215,30,44)),520)
G['В']=(U(stem(h+30,cut=0),bowl(h+30,T,M+4,190),bowl(h+30,M+4,B,235)),500)
G['Ь']=(U(stem(h+30,cut=0),bowl(h+30,M+42,B,235),R(255,215,30,44)),500)
G['Ы']=(U(G['Ь'][0],affinity.translate(G['І'][0],445,0)),770)
G['Ъ']=(U(affinity.translate(G['Ь'][0],130,0),L(120,T,230,T),horn(130,T,180,1,72,330,W,50,.4,30)),630)
O=E(300,M,238,M-h); G['О']=(U(O,R(300,M,52,96)),600)
G['Ө']=(U(O,L(100,M,500,M,84),R(300,M,70,120)),600)
C=U(E(300,M,238,M-h,60,300),horn(300+238*.5,M+(M-h)*.866,-22,-1,70,330,W,50,.42,30),horn(300+238*.5,M-(M-h)*.866,22,1,70,330,W,50,.42,30))
G['С']=(C,570)
G['Э']=(U(mir(C,300),L(300,M,520,M,92),R(290,M,56,60)),600)
G['Е']=(U(E(300,M,238,M-h,60,300),horn(300+238*.5,M+(M-h)*.866,-22,-1,70,330,W,50,.42,30),horn(300+238*.5,M-(M-h)*.866,22,1,70,330,W,50,.42,30),L(80,M,320,M,92),R(330,M,56,60)),570)
G['Ё']=(U(G['Е'][0],R(200,800,46,60),R(370,800,46,60)),570)
G['Ә']=(U(E(300,M,238,M-h,-180,140),L(62,M,540,M,92),horn(300-238*.766,M+(M-h)*.643,222,1,52,300,W*.9,46,.5,28)),600)
G['К']=(K(h+30),530); G['Қ']=(U(K(h+30),desc(400,40)),540)
_k=U(arm(390+40,M+26,1),arm(390+40,M-26,-1)); G['Ж']=(U(stem(390),_k,mir(_k,390)),780)
def pair(w=520): return U(stem(h+30),stem(w-h-30),foot(h+30,0),foot(h+30,H,-1),foot(w-h-30,0),foot(w-h-30,H,-1))
G['Н']=(U(pair(),L(90,M,430,M,92),R(260,M,58,74)),520)
G['Ң']=(U(G['Н'][0],desc(445,30)),530)
G['П']=(U(stem(h+30,cut=300),stem(428,cut=300),L(h+30,T,428,T),foot(h+30,0),foot(428,0),horn(70,T,180,1,42,250,W,46,.6,26),horn(450,T,0,-1,42,250,W,46,.6,26)),520)
G['И']=(U(pair(560),L(110,60,450,640,W*.86)),560)
G['Й']=(U(G['И'][0],E(280,860,96,76,185,355,62),Point(184,856).buffer(38),Point(376,856).buffer(38)),560)
A=U(L(320,H+10,110,0,W),L(320,H+10,530,0,W)).intersection(Polygon([(-50,0),(700,0),(700,H),(-50,H)]))
A=U(A,Polygon([(262,H),(378,H),(320,H+70)]))
fl=horn(530,40,-68,1,44,250,W*.9,42,.5,26); A=U(A,fl,mir(fl,320))
G['А']=(U(A,L(190,215,450,215,84),R(320,215,50,66)),640)
G['Л']=(A,640)
G['Д']=(U(affinity.scale(A,1,.86,origin=(320,H)),L(30,112,610,112,92),horn(70,112,180,1,52,270,92,42,.5,26),horn(570,112,0,-1,52,270,92,42,.5,26)),640)
G['М']=(U(stem(h+30),stem(620),foot(h+30,0),foot(620,0),L(80,H-20,356,190,W*.9),L(632,H-20,356,190,W*.9),R(356,150,70,100)).intersection(Polygon([(-50,-50),(800,-50),(800,H),(-50,H)])),712)
v=U(horn(300-118,560,118,1,84,385,W,50,.32,34),horn(300+118,560,62,-1,84,385,W,50,.32,34),L(300-112,548,300,270),L(300+112,548,300,270))
G['Ү']=(U(v,stem(300,0,330,150),foot(300,0)),600)
G['Ұ']=(U(G['Ү'][0],L(150,232,450,232,84)),600)
G['У']=(U(v,taper([(300,300),(286,200),(250,110),(190,62)],W,W*.8),horn(190,62,195,-1,56,300,W*.8,44,.5,28)),600)
X=U(arm(330,M+10,1,84),arm(330,M-10,-1,84)); G['Х']=(U(X,mir(X,300),R(300,M,90,110)),600)
G['З']=(U(E(250,T-140,150,140,-90,130),E(250,B+165,176,165,-130,90),L(170,M+10,250,M+10,W),horn(250-150*.643,T-140+140*.766,222,1,42,270,W,46,.55,28),horn(250-176*.643,B+165-165*.766,138,-1,42,270,W,46,.55,28)),470)
G['Ф']=(U(E(330,M,240,190),stem(330,-40,H+40,cut=0),foot(330,-40),foot(330,H+40,-1)).difference(R(330,M,34,80)),660)
G['Һ']=(U(stem(h+30),foot(h+30,0),foot(h+30,H,-1),E(270,250,158,170,0,180),L(428,0,428,255),foot(428,0)),520)
G['Ц']=(U(stem(h+30),stem(428),foot(h+30,H,-1),foot(428,H,-1),L(h+30,B,450,B),desc(470,40)),560)
G['Ч']=(U(stem(428),foot(428,0),foot(428,H,-1),E(270,450,176,170,180,270),L(94,440,94,H),foot(94,H,-1),L(265,280,428,280)),520)
G['Ш']=(U(*[stem(x) for x in (92,350,608)],*[foot(x,H,-1) for x in (92,350,608)],L(30,B,670,B)),700)
G['Щ']=(U(G['Ш'][0],desc(660,40)),740)
G['Ю']=(U(stem(92),foot(92,0),foot(92,H,-1),L(92,M,260,M,92),affinity.translate(O,190,0),R(490,M,52,96)),790)
G['Я']=(U(stem(410,cut=0),foot(410,0),mir(bowl(500-410,T,M-20,200),250),L(300,M-10,170,120),horn(170,120,236,-1,52,280,W,46,.5,28)),500)
D={'0':(affinity.scale(U(O,R(300,M,52,96)),.82,1,origin=(0,0)),500),'1':(U(stem(190),foot(190,0),L(190,H-10,80,560,96)),330)}
P={' ':(Polygon(),230),'.':(R(110,60,60,80),220),',':(R(110,40,56,96),220),'-':(U(L(50,M,290,M,92),R(170,M,50,70)),340),'!':(U(L(110,240,110,H),R(110,80,62,84)),220),'?':(U(E(230,T-150,150,150,-90,160),L(230,T-310,230,230),R(230,80,62,84)),440),':':(U(R(110,120,56,76),R(110,430,56,76)),220),'·':(R(110,M,56,76),220),'’':(R(80,620,40,90),160)}
G.update(D); G.update(P)
sb=26; names=['.notdef']; cmap={}; gl={}; adv={}
def draw(g):
    pen=TTGlyphPen(None); g=g.buffer(0)
    if g.is_empty: return pen.glyph()
    g=g.simplify(.9)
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
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
adv={n:(w,fb.font['glyf'][n].xMin if fb.font['glyf'][n].numberOfContours else 0) for n,(w,_) in adv.items()}
fb.setupHorizontalMetrics(adv); fb.setupHorizontalHeader(ascent=950,descent=-250)
fb.setupNameTable(dict(familyName='Kok Tu',styleName='Regular',fullName='Kok Tu',psName='KokTu-Regular',version='1.000'))
fb.setupOS2(sTypoAscender=950,sTypoDescender=-250,usWinAscent=1000,usWinDescent=260,sCapHeight=700); fb.setupPost(); fb.save('KokTu.ttf')
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGB',(1800,1180),(34,62,104)); d=ImageDraw.Draw(im); f=ImageFont.truetype('KokTu.ttf',118)
for i,t in enumerate(['ӨТІРІГІҢДІ БІР','ТҰТАМ ҚҰЙРЫҒЫ','ЖАЛҒЫЗ КӨК ТҮ','АӘБВГҒДЕЁЖЗИЙК','ҚЛМНҢОӨПРСТУ','ҰҮФХҺЦЧШЩЪЫІ','ЬЭЮЯ01 .,-!?:']): d.text((30,14+165*i),t,font=f,fill=(246,208,92))
im.save(sys.argv[1])
