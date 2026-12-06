"""Frame renderer. python engine/shot.py <episode> stills <t...>   -> episodes/<ep>/stills/sNN.jpg + sheet.png
                    python engine/shot.py <episode> video [start end] -> episodes/<ep>/video.mp4 (prints progress + ETA)
                    python engine/shot.py <episode> cover <t>       -> episodes/<ep>/cover.png (no captions/overlays/watermark)"""
import sys,os,subprocess,base64,time,json
sys.path.insert(0,os.path.dirname(__file__))
import serve
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.environ['ROOT']=ROOT
ep,mode=sys.argv[1],sys.argv[2];EPD=os.path.join(ROOT,'episodes',ep)
s,u=serve.start()
with sync_playwright() as p:
    b=p.chromium.launch(**serve.LAUNCH);g=b.new_page(viewport={'width':1080,'height':1920});e=[]
    g.on('pageerror',lambda x:e.append(str(x)));g.on('console',lambda m:m.type=='error' and e.append(m.text))
    g.goto(u+'engine/index.html?ep='+ep)
    try:g.wait_for_function('window.ready',timeout=60000)
    finally:
        if e:print('ERRORS',e)
    get=lambda t,q=.94,opt='{}':base64.b64decode(g.evaluate(f'(render({t},{opt}),document.getElementById("out").toDataURL("image/jpeg",{q}))').split(',')[1])
    if mode=='stills':
        d=os.path.join(EPD,'stills');os.makedirs(d,exist_ok=True);ts=[float(x) for x in sys.argv[3:]]
        for n,x in enumerate(ts):open(f'{d}/s{n:02d}.jpg','wb').write(get(x))
        n=len(ts);c=min(6,n)
        subprocess.run(f'ffmpeg -y -loglevel error -start_number 0 -i {d}/s%02d.jpg -frames:v 1 -vf "select=lt(n\\,{n}),scale=360:640,tile={c}x{-(-n//c)}:padding=6" {EPD}/sheet.png',shell=True,check=True)
        print('sheet',EPD+'/sheet.png')
    elif mode=='cover':
        t=float(sys.argv[3]);w=sys.argv[4] if len(sys.argv)>4 else '';cv={'shot':'1','shotB':'"B"'}.get(w,'0');nm='/cover_b' if w=='shotB' else '/cover'
        open(EPD+nm+'.jpg','wb').write(get(t,.97,'{clean:1,cover:'+cv+'}'))
        subprocess.run(['ffmpeg','-y','-v','error','-i',EPD+nm+'.jpg',EPD+nm+'.png'],check=True);os.remove(EPD+nm+'.jpg');print('cover',EPD+nm+'.png')
    elif mode=='layout':
        fps=float(sys.argv[3]) if len(sys.argv)>3 else 6;END=g.evaluate('END')
        L=[g.evaluate(f'window.layoutNow({i/fps})') for i in range(int(END*fps))]
        json.dump(L,open(EPD+'/layout.json','w'));print('layout',EPD+'/layout.json',len(L),'frames',e[:3])
    elif mode=='caps':print(json.dumps(g.evaluate('window.CAPS')))
    elif mode=='capbox':
        out=[]
        for t in [float(x) for x in sys.argv[3:]]:g.evaluate(f'render({t})');out.append(g.evaluate('window.CAPBOX'))
        print(json.dumps(out))
    else:
        END=g.evaluate('END');N=int(END*30);a=int(float(sys.argv[3])*30) if len(sys.argv)>3 else 0;z=int(float(sys.argv[4])*30) if len(sys.argv)>4 else N
        outp=EPD+('/video.mp4' if (a,z)==(0,N) else f'/part_{a}_{z}.mp4')
        ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate 30 -i - -c:v libx264 -crf 17 -pix_fmt yuv420p "{outp}"',stdin=subprocess.PIPE,shell=True);t0=time.time()
        for f in range(a,z):
            ff.stdin.write(get(f/30))
            if (f-a)%60==0 and f>a:el=time.time()-t0;print(f'{f-a}/{z-a} frames, {el:.0f}s, ETA {el/(f-a)*(z-f):.0f}s',flush=True)
        ff.stdin.close();ff.wait();print('done',outp,round(time.time()-t0),'s',e[:3])
s.shutdown()
