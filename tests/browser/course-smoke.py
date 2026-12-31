import threading, pathlib, json, subprocess, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=pathlib.Path.cwd()/'dist'
class Spa(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(root),**kwargs)
    def do_GET(self):
        if not (root/self.path.split('?')[0].lstrip('/')).is_file(): self.path='/index.html'
        return super().do_GET()
    def log_message(self,*args): pass
srv=ThreadingHTTPServer(('127.0.0.1',4185),Spa);threading.Thread(target=srv.serve_forever,daemon=True).start()
base='http://127.0.0.1:4185'; user={'id':'test-learner-one'}
data=json.loads(subprocess.check_output(['node','--experimental-strip-types','--input-type=module','-e',"import {pythonCourse} from './src/data/courses/python.ts'; import {javascriptCourse} from './src/data/courses/javascript.ts'; console.log(JSON.stringify({python:pythonCourse,javascript:javascriptCourse}))"]))
solution='''function solve(input) { if(!Array.isArray(input)) input=[]; const grouped=new Map(); let totalUnits=0,totalCents=0; for(const r of input){ if(!r || typeof r.sku!=='string'||!r.sku.trim()||!Number.isInteger(r.qty)||r.qty<=0||!Number.isInteger(r.priceCents)||r.priceCents<0) continue; const sku=r.sku.trim().toUpperCase(), cents=r.qty*r.priceCents; const v=grouped.get(sku)||{sku,units:0,cents:0};v.units+=r.qty;v.cents+=cents;grouped.set(sku,v);totalUnits+=r.qty;totalCents+=cents;} return {totalUnits,totalCents,items:[...grouped.values()].sort((a,b)=>a.sku<b.sku?-1:a.sku>b.sku?1:0)}; }'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
 ctx=browser.new_context(viewport={'width':1280,'height':900}); page=ctx.new_page(); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 def route(r):
  if not r.request.url.startswith(base): return r.abort()
  if '/api/auth/me' in r.request.url:return r.fulfill(status=200,json={'authenticated':True,'user':{'id':user['id'],'email':user['id']+'@test.invalid','verified':True,'provider':'firebase','signInProvider':'password','displayName':'Test learner','profilePicture':None}})
  if '/api/auth/discord/me' in r.request.url:return r.fulfill(status=200,json={'authenticated':False})
  if '/api/' in r.request.url:return r.fulfill(status=200,json={})
  return r.continue_()
 ctx.route('**/*',route)
 page.goto(base+'/courses'); page.get_by_test_id('course-python').wait_for(timeout=15000); count=page.locator('.course-card').count(); print('CATALOG',count,flush=True); assert count==12
 page.get_by_test_id('course-python').click(); page.wait_for_url('**/courses/python'); assert page.locator('.course-lesson-link').count()==15; print('PYTHON 15',flush=True)
 lesson=data['python']['lessons'][0];page.get_by_test_id('course-lesson-'+lesson['id']).click();page.locator('#course-answer').wait_for(timeout=15000);page.locator('#course-answer').fill(lesson['exercise']['acceptedAnswers'][0]);page.get_by_role('button',name='Check answer').click();page.get_by_text('Prove you understand.').wait_for();
 for index,q in enumerate(lesson['quiz']):page.locator('.quiz-question').nth(index).locator('input').nth(q['answerIndex']).check()
 page.get_by_role('button',name='Check checkpoint').click();page.get_by_text('Passed! 3/3 correct.').wait_for();page.reload();page.locator('.course-pass-message').first.wait_for();assert page.get_by_text('Passed',exact=True).count()>=1; print('LESSON COMPLETION PERSISTED',flush=True)
 page.goto(base+'/courses/javascript');page.wait_for_selector('.course-lesson-link');assert page.get_by_text('0 / 15',exact=True).count()==1; print('COURSE ISOLATION',flush=True)
 page.goto(base+'/courses/javascript/final');page.locator('#capstone-editor').wait_for(timeout=15000);page.locator('#capstone-editor').fill('function solve(input) { return 123; }');page.get_by_role('button',name='Run and grade tests').click();page.get_by_text('Some cases did not pass.').wait_for(timeout=15000); print('INCORRECT JS REJECTED',flush=True)
 page.locator('#capstone-editor').fill(solution);page.get_by_role('button',name='Run and grade tests').click();page.get_by_text('All execution tests passed!').wait_for(timeout=20000);print('JS REFERENCE PASSED',flush=True)
 page.locator('#capstone-editor').fill('function solve(input) { while(true){} }');page.get_by_role('button',name='Run and grade tests').click();page.get_by_text('Some cases did not pass.').wait_for(timeout=15000);print('RUNAWAY TIMEOUT',page.locator('.course-test-feedback').first.inner_text(),flush=True);assert 'timed out' in page.locator('.course-test-feedback').first.inner_text().lower()
 page.goto(base+'/courses/typescript/final');page.locator('#capstone-editor').wait_for(timeout=15000)
 ts_solution="""type Ticket={status:'open'|'closed';priority:'normal'|'high'};
function solve(input:unknown):{openCount:number;closedCount:number;invalidCount:number;highPriorityOpenIds:string[]} {const tickets=new Map<string,Ticket>();let invalidCount=0;for(const event of Array.isArray(input)?input:[]){if(!event||typeof event!=='object'||typeof event.id!=='string'||!event.id.trim()){invalidCount++;continue}const id=event.id.trim();if(event.kind==='open'&&(event.priority==='normal'||event.priority==='high')&&!tickets.has(id)){tickets.set(id,{status:'open',priority:event.priority});}else if(event.kind==='close'&&tickets.get(id)?.status==='open'){const t=tickets.get(id)!;tickets.set(id,{status:'closed',priority:t.priority});}else{invalidCount++;}}const open=[...tickets].filter(([,v])=>v.status==='open');return {openCount:open.length,closedCount:tickets.size-open.length,invalidCount,highPriorityOpenIds:open.filter(([,v])=>v.priority==='high').map(([id])=>id).sort()};}"""
 page.locator('#capstone-editor').fill(ts_solution);page.get_by_role('button',name='Run and grade tests').click();page.get_by_text('All execution tests passed!').wait_for(timeout=25000);print('TS REFERENCE PASSED',flush=True)
 page.goto(base+'/courses/html-css/final');page.locator('#capstone-editor').wait_for(timeout=15000); assert page.get_by_role('button',name='Preview page').count()==1; assert page.locator('.course-web-preview').count()==1; print('WEB PREVIEW AND SELF-CHECK',flush=True)
 page.goto(base+'/courses/python/final');page.locator('#capstone-editor').wait_for(timeout=15000);assert page.get_by_text('Local execution self-check',exact=True).count()==1;assert page.get_by_role('button',name='Check observed outputs').count()==1; print('NON-EXECUTABLE COURSE SELF-CHECK',flush=True)
 user['id']='test-learner-two'; page.goto(base+'/courses/python/lesson/'+lesson['id']);page.locator('#course-answer').wait_for(timeout=15000); assert page.get_by_text('Not completed',exact=True).count()==1;print('ACCOUNT ISOLATION',flush=True)
 page.set_viewport_size({'width':390,'height':844});page.goto(base+'/courses');page.get_by_test_id('course-python').wait_for(timeout=15000);print('MOBILE WIDTH',page.evaluate('document.documentElement.scrollWidth'),flush=True);assert page.evaluate('document.documentElement.scrollWidth')<=390;page.screenshot(path=os.environ.get('COURSE_SCREENSHOT_PATH','/tmp/meta-courses-mobile.png'));print('PAGE ERRORS',errors,flush=True);assert not errors
 browser.close()
srv.shutdown()
