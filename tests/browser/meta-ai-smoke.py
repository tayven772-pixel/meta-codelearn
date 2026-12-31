"""Meta AI UI smoke test; uses only local mock API responses and sample browser data."""
import os, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

dist = Path(os.environ.get('META_TEST_DIST','dist')).resolve()
assert (dist/'index.html').is_file(), 'Build site first.'
class SPA(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(dist),**kwargs)
    def do_GET(self):
        if not (dist/self.path.split('?')[0].lstrip('/')).is_file(): self.path='/index.html'
        super().do_GET()
    def log_message(self,*args): pass
server = ThreadingHTTPServer(('127.0.0.1',0), SPA)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
state = {'status': 503, 'chat': 200}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE', '/usr/bin/chromium'),
        headless=True, args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
    context = browser.new_context(viewport={'width':1280,'height':900})
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    context.add_init_script("""localStorage.setItem('meta-projects-v2:email-local-test', JSON.stringify([{id:'local-private-project',name:'Sample local project',files:{'main.js':'const value = 1;'}}]));""")
    def intercept(route):
        url = route.request.url
        if not url.startswith(base): return route.abort()
        if '/api/auth/me' in url:
            return route.fulfill(status=200, json={'authenticated': True, 'user': {
                'id':'local-test','email':'local-test@example.invalid','verified':True,
                'provider':'firebase','signInProvider':'password','displayName':'Local test','profilePicture':None}})
        if '/api/auth/discord/me' in url:
            return route.fulfill(status=200,json={'authenticated':False})
        if '/api/auth/admin/ai/status' in url:
            return route.fulfill(status=state['status'],json={'enabled':True,'provider':'Mock private provider','model':'Mock private model'})
        if '/api/auth/admin/ai/chat' in url:
            return route.fulfill(status=state['chat'],json={'answer':'Mock local answer'})
        if '/api/' in url: return route.fulfill(status=503,json={'error':'Unavailable'})
        return route.continue_()
    context.route('**/*',intercept)
    page.goto(base+'/ai')
    page.get_by_role('heading',name='Meta AI is temporarily unavailable').wait_for(timeout=20000)
    assert page.locator('header.topbar').count()==1
    assert page.locator('.bottom-workspace-nav').count()==1
    assert page.get_by_text('Mock private provider',exact=False).count()==0
    assert page.locator('#meta-ai-project').count()==0
    print('503 unavailable: standard shell, no private controls')
    state['status']=403
    page.reload()
    page.get_by_role('heading',name='Access restricted').wait_for(timeout=20000)
    assert page.locator('#meta-ai-project').count()==0
    state['status']=401
    page.reload()
    page.get_by_role('heading',name='Sign in required').wait_for(timeout=20000)
    assert page.locator('#meta-ai-project').count()==0
    print('401/403 distinct from 503')
    state['status']=200
    page.reload()
    page.get_by_text('Connected to Mock private provider',exact=False).wait_for(timeout=20000)
    page.locator('#meta-ai-project').select_option('local-private-project')
    page.get_by_role('textbox',name='Message Meta AI').fill('Local sample prompt')
    page.get_by_role('button',name='Send message').click()
    page.get_by_text('Mock local answer',exact=True).wait_for()
    state['chat']=503
    page.get_by_role('textbox',name='Message Meta AI').fill('Local second prompt')
    page.get_by_role('button',name='Send message').click()
    page.get_by_role('heading',name='Meta AI is temporarily unavailable').wait_for()
    assert page.locator('#meta-ai-project').count()==0
    assert page.get_by_text('Mock local answer',exact=True).count()==0
    print('authorized mock chat, then 503 clears private controls and chat')
    page.set_viewport_size({'width':390,'height':844})
    page.reload()
    page.get_by_text('Connected to Mock private provider',exact=False).wait_for()
    assert page.evaluate('document.documentElement.scrollWidth')<=390
    print('mobile no horizontal overflow')
    assert not errors, errors
    browser.close()

server.shutdown()
