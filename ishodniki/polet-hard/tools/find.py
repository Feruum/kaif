import json,sys,os,time,re,urllib.request,urllib.parse
from PIL import Image,ImageDraw
J=os.path.expanduser('~/.cache/kaif-work/journey')
UA={'User-Agent':'asset-search/1.0'}
def fetch(u,tries=4):
    for k in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
        except urllib.error.HTTPError as e:
            w=int(e.headers.get('Retry-After') or 30); print('  http',e.code,w); 
            if e.code not in(429,503): break
            time.sleep(min(w,120))
        except Exception as e: print('  ',e); time.sleep(10)
def api(p):
    for k in range(8):
        d=fetch('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(p,format='json')))
        d=json.loads(d) if d else {}
        if d and 'error' not in d: return d
        print('  api',d.get('error',{}).get('code')); time.sleep(8+4*k)
    return {}
def clean(s): return re.sub('<[^>]+>','',s or '').strip()[:90]
def search(tag,q,minw=2500,lim=30):
    p=dict(action='query',prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=330,iiextmetadatafilter='LicenseShortName|Artist')
    if q.startswith('C:'): p.update(generator='categorymembers',gcmtitle='Category:'+q[2:],gcmtype='file',gcmlimit=200)
    else: p.update(generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=lim)
    pages=api(p).get('query',{}).get('pages',{}).values()
    out=[]
    for x in sorted(pages,key=lambda x:x.get('index',0)):
        i=x.get('imageinfo',[None])[0]
        if not i: continue
        em=i.get('extmetadata',{}); lic=em.get('LicenseShortName',{}).get('value','')
        if not re.match(r'(CC0|Public domain|CC BY(-SA)? )',lic): continue
        if max(i['width'],i['height'])<minw: continue
        out.append(dict(title=x['title'],w=i['width'],h=i['height'],lic=lic,artist=clean(em.get('Artist',{}).get('value')),url=i['url'].split('?')[0],page=i['descriptionurl'],thumb=i['thumburl']))
    return out
def sheet(tag,items):
    os.makedirs(f'{J}/thumbs/{tag}',exist_ok=True)
    cols=6; W=330; H=270; S=Image.new('RGB',(cols*W,((len(items)+cols-1)//cols)*H or H),(40,40,40)); d=ImageDraw.Draw(S)
    for n,it in enumerate(items):
        f=f'{J}/thumbs/{tag}/{n:02d}.jpg'
        b=fetch(it['thumb'])
        if b:
            open(f,'wb').write(b)
            try:
                im=Image.open(f).convert('RGB'); im.thumbnail((W,H-24)); S.paste(im,(n%cols*W,n//cols*H))
            except Exception as e: print(e)
        d.text((n%cols*W+4,n//cols*H+H-20),f"{n} {it['w']}x{it['h']} {it['lic']}",fill=(255,255,255))
        time.sleep(.6)
    S.save(f'{J}/thumbs/{tag}.jpg',quality=82)
def run(tag,*qs,minw=2500,cap=30):
    seen={}; 
    for q in qs:
        for it in search(tag,q,minw): seen.setdefault(it['title'],it)
        time.sleep(1.5)
    items=list(seen.values())[:cap]
    json.dump(items,open(f'{J}/meta/{tag}.json','w'),ensure_ascii=False,indent=1)
    sheet(tag,items); print(tag,len(items))
if __name__=='__main__':
    for spec in sys.argv[1:]:
        tag,qs=spec.split('=',1); run(tag,*qs.split(';'))
