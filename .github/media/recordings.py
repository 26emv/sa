"""Prepare publicly offered previews of documented CC0 recordings for review only."""
import hashlib, html, json, pathlib, re, subprocess, sys, urllib.request
out=pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
sources=[('crowd','Bansemer',160493,20,2,64),('kick','musita182',261267,0,1,48),('steps','saangosu',781080,0,1,48),('whistle','Chaos-Kid',817398,0,1,48)]
def get(url):
    req=urllib.request.Request(url,headers={'User-Agent':'PRO ARENA public asset license review'})
    with urllib.request.urlopen(req,timeout=25) as res:
        data=res.read(12_000_001)
        if len(data)>12_000_000: raise ValueError('Input exceeds review budget')
        return data
records=[]
for name,author,ident,start,channels,rate in sources:
    page=f'https://freesound.org/people/{author}/sounds/{ident}/'
    try:
        raw=get(page).decode('utf-8','replace')
        if not (re.search(r'https?://creativecommons\.org/publicdomain/zero/1\.0',raw) or 'Creative Commons 0' in raw): raise ValueError('CC0 label not found')
        urls=sorted(set(re.findall(r'https://cdn\.freesound\.org/previews/[^"\s<>\\]+?\.mp3',html.unescape(raw))))
        urls=[u for u in urls if re.search(r'/previews/\d+/'+str(ident)+r'_',u)]
        if not urls: raise ValueError('No public preview on source page; do not bypass login')
        url=next((u for u in urls if 'hq' in u),urls[0]); src=get(url)
        tmp=out/(name+'.input.mp3'); tmp.write_bytes(src); dest=out/(name+'.mp3')
        args=['ffmpeg','-nostdin','-v','error','-y','-ss',str(start),'-i',str(tmp),'-vn','-map_metadata','-1','-ac',str(channels),'-ar','32000']
        if name=='crowd': args+=['-t','24','-af','afade=t=in:d=0.45,afade=t=out:st=23.35:d=0.65']
        args+=['-codec:a','libmp3lame','-b:a',str(rate)+'k',str(dest)]
        subprocess.run(args,check=True); tmp.unlink()
        print(name,'READY',dest.stat().st_size,flush=True)
        records.append(dict(name=name,author=author,source=page,preview=url,license='CC0-1.0',input_sha256=hashlib.sha256(src).hexdigest(),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size))
    except Exception as e:
        print(name,'NOT READY:',str(e),flush=True)
        records.append(dict(name=name,source=page,error=str(e)))
(out/'recordings.json').write_text(json.dumps(records,indent=2))
