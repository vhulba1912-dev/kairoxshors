"""SPIKE renderer. python spikes/whatif/render.py stills t1 t2 ... | video   (outputs in episodes/wi00_blink/)"""
import sys,os,subprocess,base64,time
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));os.environ['ROOT']=ROOT
sys.path.insert(0,os.path.join(ROOT,'engine'));import serve
from playwright.sync_api import sync_playwright
OUT=os.path.join(ROOT,'episodes','wi00_blink');mode=sys.argv[1]
s,u=serve.start()
with sync_playwright() as p:
    b=p.chromium.launch(**serve.LAUNCH);g=b.new_page(viewport={'width':1920,'height':1080});e=[]
    g.on('pageerror',lambda x:e.append(str(x)));g.on('console',lambda m:m.type=='error' and e.append(m.text))
    g.goto(u+'spikes/whatif/index.html')
    try:g.wait_for_function('window.ready',timeout=60000)
    finally:
        if e:print('ERRORS',e)
    import json;json.dump({'K':g.evaluate('window.K'),'CUT':g.evaluate('window.CUT'),'END':g.evaluate('window.END')},open(OUT+'/keys.json','w'),indent=1)
    get=lambda t,q=.93:base64.b64decode(g.evaluate(f'(render({t}),document.getElementById("out").toDataURL("image/jpeg",{q}))').split(',')[1])
    if mode=='stills':
        d=OUT+'/stills';os.makedirs(d,exist_ok=True);ts=sys.argv[2:]
        for n,x in enumerate(ts):open(f'{d}/s{n:02d}.jpg','wb').write(get(float(x)))
        c=min(4,len(ts));subprocess.run(f'ffmpeg -y -loglevel error -i {d}/s%02d.jpg -frames:v 1 -vf "scale=640:360,tile={c}x{-(-len(ts)//c)}:padding=6" {OUT}/sheet.png',shell=True,check=True);print('sheet',OUT+'/sheet.png',e[:3])
    else:
        FPS=30;N=int(g.evaluate('END')*FPS);t0=time.time()
        ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate {FPS} -i - -c:v libx264 -crf 17 -pix_fmt yuv420p {OUT}/video_silent.mp4',stdin=subprocess.PIPE,shell=True)
        for f in range(N):
            ff.stdin.write(get(f/FPS))
            if f%60==0 and f:el=time.time()-t0;print(f'{f}/{N} {el:.0f}s ETA {el/f*(N-f):.0f}s',flush=True)
        ff.stdin.close();ff.wait();print('done',round(time.time()-t0),'s',e[:3])
s.shutdown()
