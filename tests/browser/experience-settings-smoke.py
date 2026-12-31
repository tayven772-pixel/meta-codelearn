"""Local-only mobile/browser regression for account-scoped coding experience.
Run using built dist: CHROMIUM_EXECUTABLE=/path/chromium python tests/browser/experience-settings-smoke.py
No external account or network access required.
"""
import json,os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect

dev_url=os.environ.get('META_LEVEL_DEV_URL')
dist=Path('dist').resolve()
if not dev_url: assert (dist/'index.html').is_file()
class SPA(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(dist),**kwargs)
    def do_GET(self):
        if not (dist/self.path.split('?')[0].lstrip('/')).is_file():self.path='/index.html'
        super().do_GET()
    def log_message(self,*args):pass
server=None
if dev_url: base=dev_url
else:
    server=ThreadingHTTPServer(('127.0.0.1',0),SPA)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}'
fixture={'id':'experience-a'}
first={'completedLessonIds':['python-lesson-1'],'completedQuizLessonIds':['python-lesson-1'],'skillLevel':'beginner'}
second={'completedLessonIds':['javascript-lesson-2'],'completedQuizLessonIds':[],'skillLevel':'intermediate'}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        def route(r):
            if not r.request.url.startswith(base):return r.abort()
            if '/api/auth/me' in r.request.url:
                user={'id':fixture['id'],'email':fixture['id']+'@test.invalid','verified':True,'provider':'firebase','signInProvider':'password','displayName':'Local learner','profilePicture':None}
                return r.fulfill(status=200,json={'authenticated':True,'user':user})
            if '/api/auth/discord/me' in r.request.url:return r.fulfill(status=200,json={'authenticated':False})
            if '/api/' in r.request.url:return r.fulfill(status=503,json={'error':'Test unavailable'})
            return r.continue_()
        page.route('**/*',route)
        page.add_init_script("""if(window===window.top&&!localStorage.getItem('experience-fixture')){localStorage.setItem('experience-fixture','1');localStorage.setItem('meta-progress-v1:email-experience-a',JSON.stringify(%s));localStorage.setItem('meta-progress-v1:email-experience-b',JSON.stringify(%s));}"""%(json.dumps(first),json.dumps(second)))
        page.goto(base+'/settings')
        control=page.get_by_test_id('select-learning-experience')
        expect(control).to_have_value('beginner')
        expect(control.locator('option')).to_have_text(['Beginner','Intermediate','Pro'])
        page.get_by_role('searchbox',name='Search settings').fill('expert')
        expect(control).to_be_visible()
        control.select_option('pro')
        page.wait_for_function("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-a')).skillLevel==='pro'")
        assert page.evaluate("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-a')).completedLessonIds") == first['completedLessonIds']
        assert page.evaluate("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-a')).completedQuizLessonIds") == first['completedQuizLessonIds']
        page.reload()
        expect(control).to_have_value('pro')
        assert page.evaluate('document.documentElement.scrollWidth')<=391
        page.goto(base)
        expect(page.get_by_test_id('button-skill-level-pro')).to_have_attribute('aria-pressed','true')
        page.get_by_test_id('button-skill-level-beginner').click()
        page.wait_for_function("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-a')).skillLevel==='beginner'")
        page.get_by_role('link',name='Change in Settings').click()
        expect(control).to_have_value('beginner')
        fixture['id']='experience-b'
        page.reload()
        expect(control).to_have_value('intermediate')
        control.select_option('pro')
        page.wait_for_function("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-b')).skillLevel==='pro'")
        assert page.evaluate("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-a')).skillLevel")=='beginner'
        assert page.evaluate("JSON.parse(localStorage.getItem('meta-progress-v1:email-experience-b')).completedLessonIds")==second['completedLessonIds']
        assert not errors,errors
        print('Mobile: Settings selection/search, reload, Home synchronization, Settings link, and account isolation all passed.')
        browser.close()
finally:
    if server:server.shutdown()
