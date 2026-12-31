"""Local compiled website smoke test for public Careers entry and failure handling.
Run after npm run build with CHROMIUM_EXECUTABLE=/usr/bin/chromium python tests/browser/careers-smoke.py.
Build without Firebase credentials to exercise unavailable state. No network calls leave the test.
"""
import os, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

dist=Path('dist').resolve()
assert (dist/'index.html').is_file()
class SPA(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(dist),**kwargs)
    def do_GET(self):
        if not (dist/self.path.split('?')[0].lstrip('/')).is_file(): self.path='/index.html'
        return super().do_GET()
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),SPA)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'])
        for width in (320,390,1440):
            page=browser.new_page(viewport={'width':width,'height':844})
            page.route('**/*',lambda r: r.fulfill(status=200,json={'authenticated':False,'firebaseConfigured':False}) if '/api/' in r.request.url and r.request.url.startswith(base) else r.continue_() if r.request.url.startswith(base) else r.abort())
            page.goto(base)
            page.get_by_role('link',name='Careers',exact=True).click()
            page.get_by_role('heading',name='Build with us.').wait_for()
            page.get_by_role('alert').filter(has_text='Careers is temporarily unavailable').wait_for()
            assert page.evaluate('document.documentElement.scrollWidth')<=width+1
            assert page.get_by_role('heading',name='Hiring dashboard').count()==0
            assert page.get_by_role('button',name='Submit application').count()==0
            page.reload()
            page.get_by_role('heading',name='Build with us.').wait_for()
            page.close()
            print(f'Public careers route and unavailable state verified at {width}px')
        browser.close()
finally:
    server.shutdown()
