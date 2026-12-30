import json,sys,urllib.request,urllib.parse,time
# name file index
for a in sys.argv[1:]:
    n,s,i=a.split(':'); m=json.load(open(f's_{s}.json'))[int(i)]; t=m['title'][5:].replace(' ','_')
    w=min(3840,m['w']); u='https://commons.wikimedia.org/w/index.php?'+urllib.parse.urlencode(dict(title='Special:Redirect/file/'+t,width=w))
    for k in range(4):
        try: d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'photo-finder/1.0'}),timeout=90).read(); break
        except Exception as e: print(n,e); time.sleep(8); d=b''
    open(f'r/{n}.jpg','wb').write(d); c=json.load(open('credits.json')) if __import__('os').path.exists('credits.json') else {}; c[n]=m; json.dump(c,open('credits.json','w'),ensure_ascii=False,indent=1); print(n,len(d)); time.sleep(1.5)
