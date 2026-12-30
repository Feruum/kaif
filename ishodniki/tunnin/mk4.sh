cd "$(dirname "$0")"; PY="${PY:-python3}"
"$PY" - 2>/dev/null <<'P'
s=open('scene3.src.js').read();i=s.index("const FW = P(2750");a=s[:i]
def r(x,y):
    global a
    assert x in a,x;a=a.replace(x,y)
r("dur: 27","dur: 28");r("KokTuBrasil.ttf","KokTuBrasil2.ttf");r("'tpeck', 'tochre'","'tpeck', 'tochre', 'tbrush', 'sg0', 'sg1', 'sg2', 'crown', 'palm', 'palmn', 'grass', 'wave', 'roofsk'")
r("g.globalAlpha = .1; g.fillStyle = tex('tpeck')","g.globalAlpha = .4; g.fillStyle = tex('tbrush')");r("D = 9, d = size * .011","D = 6, d = size * .011")
r("'ÇĢŞL'.includes(l.ch) ? .22 : 0","'ÇĢŞL'.includes(l.ch) ? .22 : 'YJ'.includes(l.ch) ? .17 : 0");r('900 + y + size * .1)','900 + y + size * .22)')
k=s[i:].replace('P([680, 0, 480]','P([590, 0, 470]').replace('P([250, 0, 400]','P([215, 0, 400]').replace('NX = P(1085, 540), NW = P(1250, 900)','NX = P(1210, 540), NW = P(1130, 900)');L=k.split('\n');keep=[]
for l in L:
    if l.startswith(('const FW','const pano','const roofY','const dusk','const RS','const NR','const TR ','const DANCE')): keep.append(l)
    if l.startswith('const OV = '): keep.append(l[:l.index(', ov =')].replace('OV = P([960, 1010, 900], [540, 1560, 980]), ','')+l[l.index(', ov ='):])
    if l.startswith('const DW = '): keep.append(l)
    if l.startswith('const DR = '): keep.append("const DR = skyline('fd1', DX, DY, DW, DH);")
open('film4/scene.js','w').write(a+'\n'.join(keep)+'\n'+open('new4.js').read())
P
T=${1:-0,.4,.8,1.3,2,2.7,3.4,4.0,4.7,5.3,5.9,6.4,6.7,6.85,7.0,7.2,7.6,7.85,8.1,8.35,8.5,9,9.15,9.4,9.7,9.95,10.4,10.9,11.1,11.2,11.3,11.45,11.9,12.3,12.6,13.2,14.1,14.45,14.6,14.8,15.3,15.95,16.3,16.45,16.6,16.9,17.4,18,18.25,18.6,19.2,19.8,20.05,20.2,20.35,20.6,21.1,21.6,22,22.3,22.45,22.6,22.9,23.3,23.9,24.1,24.3,24.4,24.5,24.8,25.2,25.9,26.4,26.9,27.4,27.97}
for f in ${2:-9x16 16x9}; do rm -rf st$f; node engine/render.mjs film4 $f .5 stills:st$f $T || exit 1; done
"$PY" - $2 2>/dev/null <<'P'
from PIL import Image,ImageDraw
import glob,sys
for f,w,h,c in(('9x16',225,400,13),('16x9',480,270,6)):
    if len(sys.argv)>1 and f not in sys.argv: continue
    L=sorted(glob.glob(f'st{f}/*.jpg'));S=Image.new('RGB',(c*(w+3),-(-len(L)//c)*(h+3)))
    for k,p in enumerate(L): i=Image.open(p).resize((w,h));ImageDraw.Draw(i).text((4,3),p[-11:-4],fill='lime');S.paste(i,(k%c*(w+3),k//c*(h+3)))
    S.save(f's{f}.jpg')
P
