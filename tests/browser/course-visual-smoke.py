"""Check the independent courses' responsive layout and assessment flow.

Run against the locally compiled site with synthetic API fixtures only:
VISUAL_DIST=/tmp/meta-course-check CHROMIUM_EXECUTABLE=/tmp/chromium python tests/browser/course-visual-smoke.py
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, subprocess, threading

dist = Path(os.getenv('VISUAL_DIST', 'dist')).resolve()
assert (dist / 'index.html').is_file(), 'Build the site first.'
class SPA(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(dist), **kwargs)
    def do_GET(self):
        if not (dist / self.path.split('?')[0].lstrip('/')).is_file():
            self.path = '/index.html'
        return super().do_GET()
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), SPA)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
user = dict(id='course-visual-user', email='course-visual@example.invalid', verified=True, provider='firebase',
            signInProvider='password', displayName='Visual Course Test', profilePicture=None)
courses = []
for path in sorted(Path('src/data/courses').glob('*.ts')):
    if path.stem in ('index', 'types'):
        continue
    code = f"const m=await import('./{path}'); console.log(JSON.stringify(Object.values(m).find(v=>v?.lessons)));"
    courses.append(json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--input-type=module', '-e', code])))
assert len(courses) == 12
def normalize(text): return ' '.join(text.split())
def goto(page, url, selector):
    page.goto(base+url, wait_until='domcontentloaded')
    page.locator(selector).first.wait_for(timeout=10000)
def fits(page, width, route):
    assert page.evaluate('document.documentElement.scrollWidth') <= width + 1, (route, width, page.evaluate('document.documentElement.scrollWidth'))

try:
    with sync_playwright() as playwright:
        for width, theme in ((320,'light'),(390,'dark'),(1440,'light'),(1440,'dark')):
            if os.environ.get('COURSE_VIEWPORT_FILTER') not in (None, f'{width}-{theme}'):
                continue
            # Chromium's single-process mode cannot always reuse a process
            # after closing a context. Launch a clean process for each size.
            browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,
                headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
            context = browser.new_context(viewport={'width':width,'height':844}, reduced_motion='reduce')
            context.add_init_script('if(window===window.top) localStorage.setItem("meta-theme-v1",'+json.dumps(theme)+');')
            def fixture(route):
                url=route.request.url
                if not url.startswith(base): return route.abort()
                if '/api/' not in url: return route.continue_()
                if url.endswith('/api/auth/session'): return route.fulfill(status=200,json={'firebaseConfigured':True,'firebaseMode':'bearer','discordConfigured':False})
                if url.endswith('/api/auth/me'): return route.fulfill(status=200,json={'authenticated':True,'user':user})
                if url.endswith('/api/auth/discord/me'): return route.fulfill(status=200,json={'authenticated':False})
                return route.fulfill(status=503,json={'error':'Local fixture unavailable'})
            context.route('**/*', fixture)
            page=context.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
            goto(page,'/courses','.course-card')
            monograms=page.locator('.course-monogram').all_inner_texts()
            assert len(monograms)==12 and len(set(monograms))==12, monograms
            assert {'JS','Java','Ruby','Rust','C++','SQL'}.issubset(set(monograms))
            fits(page,width,'catalog')
            for course in courses:
                lang=course['languageId']
                url='/courses/'+lang
                lesson=course['lessons'][-1]
                goto(page,url+'/lesson/'+lesson['id'],'#course-answer')
                fits(page,width,lang+' lesson')
                assert page.locator('.course-sidebar-current strong').inner_text()==lesson['title']
                assert page.locator('.sidebar-lesson[aria-current="step"]').count()==1
                rects=page.locator('.course-sidebar-list').evaluate("""e=>{const a=e.querySelector('[aria-current=step]').getBoundingClientRect(),b=e.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,l:b.left,r:b.right,t:b.top,b:b.bottom}}""")
                assert rects['left']>=rects['l']-2 and rects['right']<=rects['r']+2 and rects['top']>=rects['t']-2 and rects['bottom']<=rects['b']+2, (lang,width,rects)
                if width<=900:
                    assert page.get_by_role('button',name='Scroll lesson list backward').is_visible()
                    assert page.get_by_role('button',name='Scroll lesson list backward').is_enabled()
                    page.get_by_role('button',name='Scroll lesson list backward').click()
                    assert page.locator('.course-sidebar-list').evaluate('e=>e.scrollLeft')>=0
                padding=page.locator('.course-lesson-content').evaluate('e=>parseFloat(getComputedStyle(e).paddingLeft)')
                assert padding>=14, (lang,width,padding)
                note=page.locator('.course-footnote').first.inner_text()
                if course['capstone']['mode']=='self-check': assert 'local compiler or interpreter' in note and 'JavaScript/TypeScript' not in note
                goto(page,url+'/final','#capstone-editor')
                fits(page,width,lang+' final')
                assert normalize(' '.join(page.locator('.capstone-objective, .capstone-steps li').all_inner_texts()))==normalize(course['capstone']['description'])
                assert [normalize(v) for v in page.locator('.course-requirements .course-check-row span').all_inner_texts()]==[normalize(v) for v in course['capstone']['requirements']]
                assert page.locator('.course-test-case').count()==len(course['capstone']['cases'])
                assert page.get_by_role('heading',name='Challenge brief').count()==1
                assert page.get_by_role('heading',name='Test cases & feedback').count()==1
                if lang=='html-css':
                    page.get_by_role('tab',name='HTML').focus()
                    page.keyboard.press('ArrowRight')
                    assert page.get_by_role('tab',name='CSS').get_attribute('aria-selected')=='true'
                    assert page.locator('#capstone-code-panel').get_attribute('aria-labelledby')=='capstone-tab-css'
                    page.keyboard.press('ArrowLeft')
                    assert page.get_by_role('tab',name='HTML').get_attribute('aria-selected')=='true'
                if width==390 and lang in ('sql','ruby','javascript'):
                    page.screenshot(path=f'/tmp/course-{lang}-final-390-{theme}.png',animations='disabled')
            assert not errors, errors
            print(f'{width}px {theme}: 12 course symbols, 12 late-lesson navigators, 12 complete final briefs, all fit',flush=True)
            browser.close()
finally:
    server.shutdown()
