"""Prepare publicly offered previews of documented CC0 recordings for review only."""
import hashlib, html, json, pathlib, re, subprocess, sys, urllib.request, array
out=pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
sources=[('bounce','DigPro120',859910,0,1,64),('squeak','conradts',190558,0,1,64),('catch','trevornau22fv',94647,0,1,64)]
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
        # Isolate one clear impact from a clip containing multiple ball contacts.
        # The squeak is already a single short event. No invented sounds.
        duration=None
        if name!='squeak':
            pcm=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(tmp),'-t','30','-f','s16le','-ac','1','-ar','16000','-'])
            samples=array.array('h');samples.frombytes(pcm)
            if sys.byteorder!='little':samples.byteswap()
            if len(samples)<1600:raise ValueError('Recording too short')
            width=320
            peak=max(range(0,len(samples)-width,width),key=lambda i:sum(v*v for v in samples[i:i+width]))
            start=max(0,peak/16000-.065);duration=.36 if name=='bounce' else .48
        args=['ffmpeg','-nostdin','-v','error','-y','-ss',str(start),'-i',str(tmp),'-vn','-map_metadata','-1','-ac',str(channels),'-ar','32000']
        if duration:args+=['-t',str(duration),'-af','afade=t=out:st='+str(duration-.06)+':d=0.06']
        args+=['-codec:a','libmp3lame','-b:a',str(rate)+'k',str(dest)]
        subprocess.run(args,check=True); tmp.unlink()
        print(name,'READY',dest.stat().st_size,flush=True)
        records.append(dict(name=name,author=author,source=page,preview=url,license='CC0-1.0',input_sha256=hashlib.sha256(src).hexdigest(),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size,start=start,duration=duration))
    except Exception as e:
        print(name,'NOT READY:',str(e),flush=True)
        records.append(dict(name=name,source=page,error=str(e)))
(out/'recordings.json').write_text(json.dumps(records,indent=2))
