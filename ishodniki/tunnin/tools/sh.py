from PIL import Image;import glob
for f,c,sz in(('9x16',8,(300,533)),('16x9',4,(620,349))):
    L=sorted(glob.glob(f'st{f}/*.jpg'));S=Image.new('RGB',(c*sz[0],-(-len(L)//c)*sz[1]))
    for k,p in enumerate(L):S.paste(Image.open(p).resize(sz),(k%c*sz[0],k//c*sz[1]))
    S.save(f'b{f}.jpg')
