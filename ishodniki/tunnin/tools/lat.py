s=open('/home/ferum/.cache/kaif-work/journey/font/makemin.py').read()
add='''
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
'''
s=s.replace("sb=34; names",add+"\nsb=34; names").replace("fb=FontBuilder","cmap[0x131]=cmap[ord('I')]\nfb=FontBuilder").replace("fb.save('KokTuMin.ttf')","fb.save('/home/ferum/.cache/kaif-work/ball/engine/KokTuMin.ttf')")
open('mkfont.py','w').write(s)
