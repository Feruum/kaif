from tul2 import *
# 1 Schrenck bud on long stem
r,m=L(7); C=new(m.shape[1],m.shape[0]); place(C,7,m.shape[1]/2,m.shape[0],m.shape[0]); done('tulip-1',C,1300,[7])
# 2 bud with stem and leaves
r,m=L(16); C=new(m.shape[1],m.shape[0]); place(C,16,m.shape[1]/2,m.shape[0],m.shape[0]); done('tulip-2',C,1600,[16])
# 3 open flower on the leafy stem
C=new(2000,2700)
place(C,16,1000,2650,2272,flip=True)
r,m=L(20); hh=620; place(C,20,1000-int(1014*.27),780,hh,ang=-6)
done('tulip-3',C,1600,[20,16])
# 4 yellow-red clump
C=new(2400,2900)
place(C,16,760,2850,1500,part=(.35,1,0,1),ang=12,light=.8)
place(C,16,1650,2860,1600,part=(.35,1,0,1),ang=-14,flip=True,light=.8)
place(C,41,1200,2700,2584)
place(C,16,1000,2880,1150,part=(.45,1,0,1),ang=8)
place(C,16,1450,2880,1000,part=(.45,1,0,1),ang=-10,flip=True)
done('tulip-4',C,1500,[41,16])
# 5 mixed wild clump
C=new(2600,2700)
place(C,16,800,2600,1900,ang=14,light=.85)
place(C,7,1700,2600,1500,ang=-14)
place(C,16,1550,2620,2300,flip=True,part=(.0,1,0,1))
place(C,12,750,2620,1750,ang=8)
place(C,7,1200,2650,1900,ang=3)
place(C,16,1000,2660,1100,part=(.45,1,0,1),ang=18)
place(C,16,1700,2660,1000,part=(.45,1,0,1),ang=-20,flip=True)
done('tulip-5',C,1400,[16,7,12])
