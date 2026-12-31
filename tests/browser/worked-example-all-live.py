"""All live worked examples match separately executed Node/TS reference outputs.
Start the local dev server; set META_LEVEL_DEV_URL and CHROMIUM_EXECUTABLE.
No external requests are sent; authentication is mocked.
"""
import json,os,subprocess
from playwright.sync_api import sync_playwright, expect
reference=json.loads(subprocess.check_output(['node','-e',r"""
const ts=require('typescript'),fs=require('fs'),vm=require('vm');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,p);
const {courses}=require('./src/data/courses/index.ts');
let expected=[];
for(const c of courses.filter(c=>['javascript','typescript','web'].includes(c.capstone.mode))) for(const l of c.lessons) {
 let output=[];
 if(c.capstone.mode!=='web') {
  let code=l.example;
  if(c.capstone.mode==='typescript') code=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2020}}).outputText;
  vm.runInNewContext(code,{console:{log:(...args)=>output.push(args.map(String).join(' '))}},{timeout:1000});
 }
 expected.push([c.languageId,l.id,c.capstone.mode,output.join('\n')]);
}
process.stdout.write(JSON.stringify(expected));
"""],text=True))
base=os.environ['META_LEVEL_DEV_URL']
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':390,'height':844})
    def route(r):
        if not r.request.url.startswith(base): return r.abort()
        if '/api/auth/me' in r.request.url: return r.fulfill(status=200,json={'authenticated':True,'user':{'id':'example-all-test','email':'test@test.invalid','verified':True,'provider':'firebase','signInProvider':'password'}})
        if '/api/auth/discord/me' in r.request.url: return r.fulfill(status=200,json={'authenticated':False})
        if '/api/' in r.request.url: return r.fulfill(status=503,json={'error':'Unavailable'})
        return r.continue_()
    page.route('**/*',route)
    for lang,id,mode,out in reference:
        page.goto(base+'/courses/'+lang+'/lesson/'+id,wait_until='domcontentloaded')
        if mode=='web':
            page.get_by_role('button',name='Preview worked example').click()
            expect(page.locator('iframe[title="Worked example visual preview"]')).to_have_attribute('sandbox','')
            expect(page.frame_locator('iframe[title="Worked example visual preview"]').locator('body')).to_be_visible()
        else:
            page.get_by_role('button',name='Run worked example').click()
            expect(page.get_by_test_id('worked-example-output')).to_have_text(out or '(No console output)',timeout=15000)
        expect(page.get_by_text('Not completed',exact=True)).to_be_visible()
        print('PASS',lang,id,flush=True)
    assert page.evaluate("JSON.parse(localStorage.getItem('meta-progress-v1:email-example-all-test')).completedLessonIds") == []
    page.evaluate("localStorage.setItem('meta-progress-v1:email-example-all-test',JSON.stringify({completedLessonIds:[],skillLevel:'pro'}))")
    page.goto(base+'/courses/javascript/lesson/variables-arithmetic')
    expect(page.get_by_role('button',name='Show worked example')).to_be_visible()
    expect(page.get_by_role('button',name='Run worked example')).to_have_count(0)
    page.get_by_role('button',name='Show worked example').click()
    expect(page.get_by_role('button',name='Run worked example')).to_be_visible()
    browser.close()
