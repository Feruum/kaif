import sys,json,time
sys.path.insert(0,'.')
from find import api
for p in sys.argv[1:]:
    if p.startswith('S:'):
        d=api(dict(action='query',list='categorymembers',cmtitle='Category:'+p[2:],cmtype='subcat',cmlimit=100)); print('##',p,[x['title'][9:] for x in d.get('query',{}).get('categorymembers',[])],flush=True)
    else:
        d=api(dict(action='query',list='allcategories',acprefix=p,acprop='size',aclimit=30)); print('##',p,[(x['*'],x['files']) for x in d.get('query',{}).get('allcategories',[]) if x['files']],flush=True)
    time.sleep(2)
