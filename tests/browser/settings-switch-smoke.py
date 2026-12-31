"""Verify settings switch alignment and behavior on local site, never production.
Run after vite build (or set META_SETTINGS_DEV_URL to a local Vite dev server).
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, os, threading
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

dist = Path('dist').resolve()
base = os.environ.get('META_SETTINGS_DEV_URL')
server = None
if base:
    assert urlparse(base).hostname in ('127.0.0.1','localhost')
else:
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

user=dict(id='settings-switch-fixture',email='switch@example.invalid',verified=True,provider='firebase',
          signInProvider='password',displayName='Switch Test',profilePicture=None)
evidence=os.environ.get('META_SETTINGS_EVIDENCE')
measure="""(label) => {
  const t=label.querySelector('.settings-switch-track'), h=label.querySelector('.settings-switch-thumb');
  const a=label.getBoundingClientRect(), b=t.getBoundingClientRect(), c=h.getBoundingClientRect();
  return {name:label.querySelector('input').getAttribute('aria-label'),checked:label.querySelector('input').checked,
    trackHeight:b.height,trackWidth:b.width, labelHeight:a.height, labelWidth:a.width,
    trackOffset:b.y-a.y, thumbMargin:getComputedStyle(h).marginTop,
    left:c.left-b.left,right:b.right-c.right,top:c.top-b.top,bottom:b.bottom-c.bottom};
}"""
failures=[]
def verify_switches(page,width,theme):
    results=page.locator('.settings-switch').evaluate_all('(labels) => labels.map('+measure+')')
    assert len(results)==9,results
    for m in results:
        # Control geometry: a 46×26 track with a 20×20 thumb and 3px inset.
        # Off and on states are horizontally mirrored and vertically centered.
        expect_left=23 if m['checked'] else 3
        expect_right=3 if m['checked'] else 23
        if not all(abs(x-y)<=0.75 for x,y in [(m['trackHeight'],26),(m['trackWidth'],46),(m['trackOffset'],0),
                   (m['top'],3),(m['bottom'],3),(m['left'],expect_left),(m['right'],expect_right)]):
            failures.append(f'{width}px {theme}: {m}')
    print(f'{width}px {theme}: '+json.dumps(results[0]),flush=True)

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'])
        for width in (320,390,1440):
            for theme in ('light','dark'):
                context=browser.new_context(viewport={'width':width,'height':844},reduced_motion='reduce')
                context.add_init_script("localStorage.setItem('meta-theme-v1',"+json.dumps(theme)+");")
                def route(r):
                    url=r.request.url
                    if not url.startswith(base): return r.abort()
                    if '/api/auth/me' in url: return r.fulfill(status=200,json={'authenticated':True,'user':user})
                    if '/api/auth/discord/me' in url: return r.fulfill(status=200,json={'authenticated':False})
                    if '/api/' in url: return r.fulfill(status=503,json={'error':'Fixture unavailable'})
                    return r.continue_()
                context.route('**/*',route)
                page=context.new_page()
                page.goto(base+'/')
                page.locator('#home-heading').wait_for()
                if width<981:
                    page.get_by_test_id('button-settings').click()
                else:
                    page.locator('header').get_by_role('link',name='Settings',exact=True).click()
                page.get_by_role('heading',name='Make Meta yours').wait_for()
                page.get_by_test_id('settings-nav-notifications').click()
                page.wait_for_timeout(100)
                assert page.evaluate('document.documentElement.scrollWidth')<=width+1
                assert page.evaluate('document.documentElement.dataset.theme')==theme
                verify_switches(page,width,theme)
                if evidence:
                    Path(evidence).mkdir(parents=True,exist_ok=True)
                    page.locator('#notifications').screenshot(path=str(Path(evidence)/f'{width}-{theme}.png'))
                # Toggle via visible switch, then keyboard; the state and geometry must track the new value.
                checkbox=page.get_by_role('checkbox',name='Learning reminders',exact=True)
                original=checkbox.is_checked()
                checkbox.locator('..').locator('.settings-switch-track').click()
                expect(checkbox).to_be_checked(checked=not original)
                page.wait_for_timeout(100)
                verify_switches(page,width,theme)
                checkbox.focus()
                checkbox.press('Space')
                expect(checkbox).to_be_checked(checked=original)
                page.wait_for_timeout(100)
                verify_switches(page,width,theme)
                context.close()
        browser.close()
finally:
    if server: server.shutdown()
if failures:
    print('\n'.join(failures[:12]))
    raise SystemExit(f'{len(failures)} switch alignment failures')
print('All 9 settings switches centered and functional in light/dark at 320, 390, and 1440px.')
