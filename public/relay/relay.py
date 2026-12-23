"""Relay for Windows. Only the local Relay page can request listed actions."""
import json
import shutil
import os, sys, getpass, http.client, threading
import subprocess
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1:8765'
URL = 'http://' + HOST
APPS = {'notepad':'notepad.exe','paint':'mspaint.exe','calculator':'calc.exe',
        'task manager':'Taskmgr.exe','snipping tool':'SnippingTool.exe', 'character map':'charmap.exe'}
FOLDERS = {'downloads':'Downloads','documents':'Documents','explorer':'','pictures':'Pictures','music':'Music','videos':'Videos','desktop':'Desktop'}
FILES = {'madhu.js':'text/javascript','madhu.css':'text/css','orb.js':'text/javascript','classic.html':'text/html; charset=utf-8','app.html':'text/html; charset=utf-8','style.css':'text/css','app.js':'text/javascript','plus.js':'text/javascript','brain.js':'text/javascript',
         'icon.png':'image/png','small.png':'image/png','manifest.webmanifest':'application/manifest+json',
         'Relay-Windows.zip':'application/zip'}

def launch(name):
    if name in APPS:
        subprocess.Popen([str(Path(os.environ['SystemRoot'])/'System32'/APPS[name])])
    else:
        os.startfile(str(Path.home()/FOLDERS[name]))

WINDOWS=os.name=='nt'
GROK_KEY=''
GATE=threading.Lock()
def grok(messages):
    if not isinstance(messages,list) or len(messages) not in (1,3,5,7):
        raise ValueError()
    for i,m in enumerate(messages):
        if (not isinstance(m,dict) or set(m)!={'role','content'} or
            m['role']!=('user','assistant')[i%2] or not isinstance(m['content'],str) or
            not 0<len(m['content'])<=(1500 if i%2 else 600)):
            raise ValueError()
    conn=http.client.HTTPSConnection('api.grok.com',timeout=55)
    try:
        body=json.dumps({'model':'grok-4.7','input':messages,'store':False,'max_output_tokens':1200,
                         'instructions':'You are Madhu. Reply in under 80 spoken words. You cannot perform actions or access devices.'})
        conn.request('POST','/v1/responses',body,{'Authorization':'Bearer '+GROK_KEY,'Content-Type':'application/json'})
        res=conn.getresponse()
        if res.status!=200:
            raise OSError()
        text=' '.join(c['text'] for a in json.loads(res.read(250000))['output'] if a.get('type')=='message'
                      for c in a.get('content',[]) if c.get('type')=='output_text')
        if not text:
            raise OSError()
        return text
    finally:
        conn.close()

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        name = self.path[1:] or 'app.html'
        if name=='capabilities' and self.headers.get('Host')==HOST:
            return self.respond(None)
        if self.headers.get('Host') != HOST or name not in FILES:
            return self.send_error(404)
        if not (ROOT/name).is_file():
            return self.send_error(404)
        body = (ROOT/name).read_bytes()
        self.send_response(200)
        self.send_header('Content-Type',FILES[name])
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(body)

    def respond(self,text):
        body = json.dumps({'configured':bool(GROK_KEY)} if text is None else {'reply':text}).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if (self.headers.get('Host') != HOST or self.headers.get('Origin') != URL
                or self.path not in ('/launch','/status','/grok') or self.headers.get('Content-Type') != 'application/json'):
            return self.send_error(403)
        try:
            size = int(self.headers.get('Content-Length','0'))
            if not 0 < size <= (32000 if self.path=='/grok' else 100):
                return self.send_error(400)
            payload = json.loads(self.rfile.read(size))
            if self.path == '/grok':
                if not GROK_KEY:
                    return self.send_error(503)
                if not GATE.acquire(False):
                    return self.send_error(429)
                try:
                    return self.respond(grok(payload['messages']))
                except (OSError,http.client.HTTPException,AttributeError):
                    return self.send_error(502)
                finally:
                    GATE.release()
            if self.path == '/status':
                disk = shutil.disk_usage(Path.home())
                return self.respond(f'{disk.free / 2**30:.1f} GiB free of {disk.total / 2**30:.1f} GiB on your home drive. {os.cpu_count()} logical processors.')
            name = payload['name']
            if not isinstance(name,str) or name not in (*APPS,*FOLDERS):
                return self.send_error(400)
        except (ValueError,KeyError,TypeError):
            return self.send_error(400)
        try:
            if not WINDOWS:
                return self.send_error(403)
            launch(name)
        except OSError:
            return self.send_error(500)
        self.send_response(204)
        self.end_headers()

if __name__ == '__main__':
    if '--grok' in sys.argv:
        if not sys.stdin.isatty():
            raise SystemExit('Start in an interactive terminal.')
        GROK_KEY=getpass.getpass('xAI API key (hidden, session only, Enter to skip): ').strip()
    with ThreadingHTTPServer(('127.0.0.1',8765),Handler) as server:
        print('Relay is open at',URL+'/app.html','- Ctrl+C to stop.')
        if os.name=='nt':
            webbrowser.open(URL+'/app.html')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
