import sys,serve
from playwright.sync_api import sync_playwright
m=sys.argv[1] if len(sys.argv)>1 else 'cmp';out=sys.argv[2] if len(sys.argv)>2 else m+'.png'
s,u=serve.start()
with sync_playwright() as p:
    b=p.chromium.launch(**serve.LAUNCH);g=b.new_page(viewport={'width':1800 if m=='cmp' else 2800,'height':900 if m=='cmp' else 1600});e=[]
    g.on('pageerror',lambda x:e.append(str(x)));g.goto(u+'engine/sheet.html?m='+m)
    try:g.wait_for_function('window.ready',timeout=20000);g.screenshot(path=out)
    finally:print(e)
s.shutdown()
