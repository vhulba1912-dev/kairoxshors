import threading,functools,http.server
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(self,*a):pass
    def do_GET(s):
        if s.path=='/favicon.ico':s.send_response(204);s.end_headers();return
        super().do_GET()
def start():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.environ.get('ROOT','.')))
    threading.Thread(target=s.serve_forever,daemon=True).start();return s,f'http://127.0.0.1:{s.server_port}/'
import os,platform
LAUNCH=dict(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist']) if platform.system()=='Windows' else dict(executable_path='/opt/pw-browsers/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
