"""Seamless loop renderer.  python loops/render.py <name> stills t1 t2 ... | video [workers]
Writes loops/<name>/video_silent.mp4 (exactly one loop, 60 fps) and cues.json; then run loops/mix.py <name>."""
import sys,os,subprocess,base64,time,json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.environ['ROOT']=ROOT
sys.path.insert(0,os.path.join(ROOT,'engine'));import serve
from playwright.sync_api import sync_playwright
FPS=60
def page(p,u,name):
    b=p.chromium.launch(**serve.LAUNCH);g=b.new_page(viewport={'width':1080,'height':1920});e=[]
    g.on('pageerror',lambda x:e.append(str(x)));g.on('console',lambda m:m.type=='error' and e.append(m.text))
    g.goto(f'{u}loops/index.html?loop={name}')
    try:g.wait_for_function('window.ready',timeout=120000)
    except Exception:print('ERRORS',e);raise
    return b,g,e
def grab(g,t,q=.95):return base64.b64decode(g.evaluate(f'(render({t}),document.getElementById("out").toDataURL("image/jpeg",{q}))').split(',')[1])
def chunk(name,f0,f1,path):
    s,u=serve.start()
    with sync_playwright() as p:
        b,g,e=page(p,u,name);ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate {FPS} -i - -c:v libx264 -crf 16 -pix_fmt yuv420p {path}',stdin=subprocess.PIPE,shell=True)
        for f in range(f0,f1):ff.stdin.write(grab(g,f/FPS))
        ff.stdin.close();ff.wait();b.close()
        if e:print('PAGE ERRORS',e[:3])
    s.shutdown()
if __name__=='__main__':
    name,mode=sys.argv[1],sys.argv[2];OUT=os.path.join(ROOT,'loops',name)
    if mode=='chunk':chunk(name,int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]);sys.exit()
    s,u=serve.start()
    with sync_playwright() as p:
        b,g,e=page(p,u,name);T=g.evaluate('T');json.dump({'T':T,'cues':g.evaluate('CUES')},open(OUT+'/cues.json','w'))
        if mode=='stills':
            d=OUT+'/stills';os.makedirs(d,exist_ok=True);ts=sys.argv[3:]
            for f in os.listdir(d):os.remove(os.path.join(d,f))
            for n,x in enumerate(ts):open(f'{d}/s{n:03d}.jpg','wb').write(grab(g,float(x)))
            c=min(6,len(ts));subprocess.run(f'ffmpeg -y -loglevel error -i {d}/s%03d.jpg -frames:v 1 -vf "scale=270:480,tile={c}x{-(-len(ts)//c)}:padding=6" {OUT}/sheet.png',shell=True,check=True);print('sheet',OUT+'/sheet.png',e[:3])
        b.close()
    s.shutdown()
    if mode=='video':
        n=int(sys.argv[3]) if len(sys.argv)>3 else 4;N=round(T*FPS);k=-(-N//n);t0=time.time()
        ps=[subprocess.Popen([sys.executable,__file__,name,'chunk',str(i*k),str(min(N,(i+1)*k)),f'{OUT}/chunk{i}.mp4']) for i in range(n)]
        for q in ps:q.wait()
        assert all(q.returncode==0 for q in ps),'chunk failed'
        open(OUT+'/chunks.txt','w').write(''.join(f"file 'chunk{i}.mp4'\n" for i in range(n)))
        subprocess.run(f'ffmpeg -y -loglevel error -f concat -safe 0 -i {OUT}/chunks.txt -c copy {OUT}/video_silent.mp4',shell=True,check=True)
        for i in range(n):os.remove(f'{OUT}/chunk{i}.mp4')
        os.remove(OUT+'/chunks.txt');print('video done',round(time.time()-t0),'s')
