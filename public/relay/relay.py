"""Relay for Windows. Only the local Relay page can request listed actions."""
import json
import shutil
from http.client import HTTPSConnection, HTTPConnection, HTTPException
import os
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
FILES = {'app.html':'text/html; charset=utf-8','style.css':'text/css','app.js':'text/javascript','plus.js':'text/javascript',
         'icon.png':'image/png','small.png':'image/png','manifest.webmanifest':'application/manifest+json',
         'Relay-Windows.zip':'application/zip'}

def launch(name):
    if name in APPS:
        subprocess.Popen([str(Path(os.environ['SystemRoot'])/'System32'/APPS[name])],env={k:v for k,v in os.environ.items() if k!='OPENAI_API_KEY'})
    else:
        os.startfile(str(Path.home()/FOLDERS[name]))

def chat(messages):
    # Only text from the chat goes to a fixed local model. No tools or shell.
    conn = HTTPConnection('127.0.0.1',11434,timeout=90)
    system = {'role':'system','content':'You are Relay. Give concise helpful answers. You cannot take actions, access files or see current data. Never claim to have performed an action.'}
    body = json.dumps({'model':'llama3.2:1b','messages':[system]+messages,
                       'stream':False,'options':{'num_predict':400}})
    try:
        conn.request('POST','/api/chat',body,{'Content-Type':'application/json'})
        res = conn.getresponse()
        if res.status != 200:
            raise ValueError('Model unavailable')
        answer = json.loads(res.read(100000))['message']['content']
        if not isinstance(answer,str) or not answer.strip():
            raise ValueError('Empty reply')
        return answer
    finally:
        conn.close()

ASTRA_KEY = ''

def astra(prompt):
    key = ASTRA_KEY.strip()
    if not key:
        raise ValueError('No key configured')
    conn = HTTPSConnection('api.openai.com',timeout=120)
    try:
        body = json.dumps({'model':'gpt-6.3-astra','input':prompt,'store':False,
                           'max_output_tokens':1200,'instructions':'Reply concisely. You cannot perform device actions.'})
        conn.request('POST','/v1/responses',body,{'Content-Type':'application/json','Authorization':'Bearer '+key})
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError('Request failed')
        result = json.loads(response.read(200000))
        text = '\\n'.join(c['text'] for item in result['output'] if item.get('type') == 'message'
                         for c in item.get('content',[]) if c.get('type') == 'output_text')
        if not text:
            raise ValueError('No visible output')
        return text
    finally:
        conn.close()

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        name = self.path[1:] or 'app.html'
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
        body = json.dumps({'reply':text}).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if (self.headers.get('Host') != HOST or self.headers.get('Origin') != URL
                or self.path not in ('/launch','/chat','/status','/astra') or self.headers.get('Content-Type') != 'application/json'):
            return self.send_error(403)
        try:
            size = int(self.headers.get('Content-Length','0'))
            if not 0 < size <= (64000 if self.path in ('/chat','/astra') else 100):
                return self.send_error(400)
            payload = json.loads(self.rfile.read(size))
            if self.path == '/astra':
                prompt = payload['prompt']
                if not isinstance(prompt,str) or not 0 < len(prompt) <= 500:
                    return self.send_error(400)
                try:
                    return self.respond(astra(prompt))
                except (OSError,ValueError,HTTPException,KeyError,TypeError):
                    return self.send_error(503)
            if self.path == '/status':
                disk = shutil.disk_usage(Path.home())
                return self.respond(f'{disk.free / 2**30:.1f} GiB free of {disk.total / 2**30:.1f} GiB on your home drive. {os.cpu_count()} logical processors.')
            if self.path == '/chat':
                messages = payload['messages']
                if not isinstance(messages,list) or not 1 <= len(messages) <= 9:
                    return self.send_error(400)
                for i,m in enumerate(messages):
                    if (not isinstance(m,dict) or set(m) != {'role','content'}
                            or m['role'] != ('user' if i%2 == 0 else 'assistant')
                            or not isinstance(m['content'],str) or len(m['content']) > 5000):
                        return self.send_error(400)
                try:
                    return self.respond(chat(messages))
                except (OSError,ValueError,HTTPException,KeyError,TypeError):
                    return self.send_error(503)
            name = payload['name']
            if not isinstance(name,str) or name not in (*APPS,*FOLDERS):
                return self.send_error(400)
        except (ValueError,KeyError,TypeError):
            return self.send_error(400)
        try:
            launch(name)
        except OSError:
            return self.send_error(500)
        self.send_response(204)
        self.end_headers()

if __name__ == '__main__':
    if os.name != 'nt':
        raise SystemExit('This helper runs on Windows only.')
    if '--astra' in __import__('sys').argv:
        from getpass import getpass
        ASTRA_KEY = getpass('OpenAI API key (hidden, session only): ')
    else:
        os.environ.pop('OPENAI_API_KEY',None)
    with ThreadingHTTPServer(('127.0.0.1',8765),Handler) as server:
        print('Relay is open at',URL+'/app.html','- Ctrl+C to stop.')
        webbrowser.open(URL+'/app.html')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
