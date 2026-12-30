import sys,json,urllib.request,urllib.parse,os,io
from PIL import Image,ImageDraw
import time
def api(**k):
    for a in range(6):
        r=json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(k,format='json')),headers={'User-Agent':'photo-finder/1.0'}),timeout=40))
        if 'error' not in r: return r
        time.sleep(6+6*a)
    print('BUSY',r['error']['code']); return {}
def q(term,n=20,typ='bitmap'):
    if typ=='cat':
        return list(api(action='query',generator='categorymembers',gcmtitle='Category:'+term,gcmtype='file',gcmlimit=n,prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=480).get('query',{}).get('pages',{}).values())
    r=api(action='query',generator='search',gsrsearch=f'filetype:{typ} {term}',gsrnamespace=6,gsrlimit=n,prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=480)
    return sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index'])
def _old(term,n,typ):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',generator='search',gsrsearch=f'filetype:{typ} {term}',gsrnamespace=6,gsrlimit=n,prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=480,format='json'))
    r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'photo-finder/1.0'}),timeout=40))
    return sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index'])
name,typ,term=sys.argv[1:4]; import re
P=q(term,24,typ); M=[];S=Image.new('RGB',(6*300,4*250),'#222');d=ImageDraw.Draw(S)
for i,p in enumerate(P):
    ii=p['imageinfo'][0];e=ii['extmetadata'];M.append(dict(title=p['title'],w=ii['width'],h=ii['height'],url=ii['url'],lic=e.get('LicenseShortName',{}).get('value'),artist=re.sub('<[^>]+>','',e.get('Artist',{}).get('value','')).strip()))
    try:
        im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(ii['thumburl'],headers={'User-Agent':'photo-finder/1.0'}),timeout=40).read())).convert('RGB');im.thumbnail((296,226));S.paste(im,(i%6*300,i//6*250+18))
    except Exception as x: pass
    d.text((i%6*300+2,i//6*250+2),f"{i} {ii['width']}x{ii['height']} {M[-1]['lic']}",fill='white')
S.save(f's_{name}.jpg');json.dump(M,open(f's_{name}.json','w'),ensure_ascii=False,indent=0)
for i,m in enumerate(M): print(name,i,m['title'][5:70],'|',m['artist'][:30],'|',m['lic'])
