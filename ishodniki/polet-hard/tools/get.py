import sys,json,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from find import fetch,J
# get.py tag:idx ...   -> dl/tag_idx.jpg  (3840 thumb if original is larger)
import re
for s in sys.argv[1:]:
    tag,i=s.split(':'); it=json.load(open(f'{J}/meta/{tag}.json'))[int(i)]
    f=f'{J}/dl/{tag}_{i}.jpg'
    if os.path.exists(f): print('have',f); continue
    u=it['thumb'].split('?')[0]
    sz=next((x for x in (3840,1920,1280) if x<it['w']),None)
    u=re.sub(r'/\d+px-',f"/{sz}px-",u) if sz else it['url']
    b=fetch(u) or fetch(it['url'])
    if b: open(f,'wb').write(b); print(f,len(b)//1024,it['w'],it['h'])
    else: print('FAIL',s)
    time.sleep(1.5)
