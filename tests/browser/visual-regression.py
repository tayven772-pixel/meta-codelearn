"""Render the local compiled site only, with synthetic API fixtures.

Usage from repo root: npm run build && CHROMIUM_EXECUTABLE=/path/to/chrome \
  python tests/browser/visual-regression.py
Requires Python Playwright; no external services or accounts are contacted.
Set VISUAL_DIST to use a different compiled output directory.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, os, subprocess, threading
from playwright.sync_api import sync_playwright

dist = Path(os.environ.get('VISUAL_DIST', 'dist')).resolve()
assert (dist / 'index.html').is_file(), 'Build the site before running visual tests.'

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
user = dict(id='visual-check', email='visual@example.invalid', verified=True, provider='firebase',
            signInProvider='password', displayName='Visual Test', profilePicture=None)
project = dict(id='sample', name='Example project', type='Website',
               files={'index.html': '<h1>Example</h1>', 'style.css': 'body { color: blue; }'},
               messages=[], createdAt=1760000000000, updatedAt=1760000000000)
unavailable = {'error': 'This feature still depends on the retired Meta backend and is temporarily unavailable. No data has been changed.'}
courses = []
for path in sorted(Path('src/data/courses').glob('*.ts')):
    if path.stem in ('index', 'types'):
        continue
    code = f"const m=await import('./{path}');console.log(JSON.stringify(Object.values(m).find(v=>v?.lessons)));"
    courses.append(json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--input-type=module', '-e', code])))
assert len(courses) == 12 and sum(len(course['lessons']) for course in courses) == 180

failures = []
def check(condition, description, details=''):
    if not condition:
        failures.append(f'{description}: {details}')
        print('FAIL', description, details, flush=True)

contrast = """(el) => {
  const parse = c => (c.match(/[\\d.]+/g)||[]).map(Number);
  const blend = (a,b) => a.slice(0,3).map((x,i)=>x*(a[3]??1)+b[i]*(1-(a[3]??1)));
  const bg0 = document.documentElement.dataset.theme === 'dark' ? [18,24,37] : [245,247,252];
  let stack=[]; for(let p=el;p;p=p.parentElement)stack.push(parse(getComputedStyle(p).backgroundColor));
  const bg=stack.reverse().reduce((b,a)=>a.length>=3?blend(a,b):b,bg0);
  const fg=blend(parse(getComputedStyle(el).color),bg);
  const lum=a=>a.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
  const values=[lum(fg),lum(bg)].sort((a,b)=>a-b);
  return {ratio:(values[1]+.05)/(values[0]+.05), fg, bg};
}"""

def setup(browser, width, theme, signed):
    ctx = browser.new_context(viewport={'width': width, 'height': 844 if width <= 768 else 900}, reduced_motion='reduce')
    ctx.add_init_script('if(window===window.top){localStorage.setItem("meta-theme-v1", '+json.dumps(theme)+');localStorage.setItem("meta-projects-v2:email-visual-check", '+json.dumps(json.dumps([project]))+');}')
    def route(r):
        url=r.request.url
        if not url.startswith(base):
            return r.abort()
        url=url.split('?')[0]
        if '/api/' not in url:
            return r.continue_()
        if url.endswith('/api/auth/session'):
            return r.fulfill(status=200,json={'firebaseConfigured':True,'firebaseMode':'bearer','discordConfigured':False})
        if url.endswith('/api/auth/me'):
            return r.fulfill(status=200,json={'authenticated':signed,'user':user if signed else None})
        if url.endswith('/api/auth/discord/me'):
            return r.fulfill(status=200,json={'authenticated':False})
        if '/api/auth/' in url:
            return r.fulfill(status=503,json=unavailable)
        return r.fulfill(status=503,json={'error':'Test fixture: unavailable'})
    ctx.route('**/*',route)
    page=ctx.new_page()
    page.goto(base+'/')
    page.locator('#home-heading').wait_for()
    return ctx, page

def goto(page, path, expected=None):
    page.evaluate('(path) => { history.pushState(null,"",path); window.dispatchEvent(new PopStateEvent("popstate")); }', path)
    page.evaluate('() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    if expected:
        page.get_by_role('heading', name=expected, exact=True).first.wait_for(timeout=6000)
    else:
        page.wait_for_function("document.querySelector('h1,h2,.projects-empty-minimal') && !document.body.innerText.startsWith('Checking sign-in')", timeout=6000)

def fit(page,width,label):
    sw=page.evaluate('document.documentElement.scrollWidth')
    check(sw<=width+1, f'{label} fits viewport {width}', f'width={sw}')

def launch(p):
    return p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,
        headless=True, args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])

try:
    with sync_playwright() as p:
        for width in (320,390,1440):
            b=launch(p)
            ctx,page=setup(b,width,'light',False)
            fit(page,width,'Guest home')
            home_symbols=page.locator('.language-initial').all_inner_texts()
            check(len(home_symbols)==12 and len(set(home_symbols))==12,'Unique home language symbols',home_symbols)
            if width>=900:
                check(not page.locator('.bottom-workspace-nav').is_visible(),'No duplicate desktop dock')
                check(page.locator('header').get_by_role('link',name='Sign in',exact=True).count()>0 or page.locator('header').get_by_role('link',name='Log in',exact=True).count()>0,
                      'Signed-out desktop header has clear sign-in')
            goto(page,'/courses')
            cards=page.locator('.course-card')
            cards.first.wait_for()
            symbols=page.locator('.course-monogram').all_inner_texts()
            check(len(symbols)==12 and len(set(symbols))==12,'Unique course symbols',symbols)
            fit(page,width,'Catalog')
            goto(page,'/pricing')
            check(page.locator('a[href*="buy.stripe.com/test_"]').count()==0,'Test checkout is not presented as a purchase link')
            fit(page,width,'Pricing')
            b.close()
        for width, theme in ((320,'light'),(390,'light'),(1440,'light'),(390,'dark')):
            b=launch(p)
            ctx,page=setup(b,width,theme,True)
            errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
            for path in ('/user-portal','/play','/play/mcbe','/playground','/projects','/settings','/account','/ai','/admin','/bot-control','/pricing','/learn/output'):
                goto(page,path)
                fit(page,width,path)
                if theme=='dark':
                    heading=page.locator('h1').first
                    if heading.count():
                        result=heading.evaluate(contrast)
                        check(result['ratio']>=3, f'{path} dark heading contrast',result)
            goto(page,'/projects/sample','Chat with Meta.')
            page.get_by_role('button',name='Files',exact=True).click()
            editor=page.locator('.manual-code-editor')
            editor.wait_for()
            box=editor.bounding_box()
            check(box and box['height']>=160, f'Project editor usable at {width}px',box)
            fit(page,width,'Project file editor')
            # Use representative lesson at every size and exhaust all 180 at 390/1440.
            selected=courses if width in (390,1440) and theme=='light' else [next(c for c in courses if c['languageId']=='python')]
            count=0
            for course in selected:
                url='/courses/'+course['languageId']
                goto(page,url,course['title'])
                fit(page,width,url)
                lessons=course['lessons'] if len(selected)==12 else [course['lessons'][0]]
                for lesson in lessons:
                    goto(page,url+'/lesson/'+lesson['id'],lesson['title'])
                    fit(page,width,lesson['title'])
                    sample=page.locator('.code-block code').first
                    sample.wait_for()
                    result=sample.evaluate(contrast)
                    check(result['ratio']>=4.5, f'{lesson["title"]}: readable worked example ({theme})', result)
                    count+=1
                goto(page,url+'/final')
                page.locator('#capstone-editor').wait_for()
                fit(page,width,url+'/final')
            check(not errors,f'{width} {theme} browser errors',errors)
            print(f'Checked {count} lessons at {width}px {theme}',flush=True)
            b.close()
finally:
    server.shutdown()
if failures:
    raise SystemExit(f'{len(failures)} visual regression checks failed:\n'+'\n'.join(failures[:25]))
print('Visual regression checks passed.',flush=True)
