import json, subprocess, sqlite3, pathlib, tempfile, os
# Run from the repository root with Node/TypeScript, Python, GCC/G++, and Java 21 installed.
# Only fixed course source is executed; never feed learner-submitted code to this script.
source_loader = r"""
const ts=require('typescript'), fs=require('fs');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,p);
const {courses}=require('./src/data/courses/index.ts');
process.stdout.write(JSON.stringify(courses.map(c=>[c.languageId,c.lessons.map(l=>[l.id,l.example])])));
"""
data=dict(json.loads(subprocess.check_output(['node','-e',source_loader],text=True)))
outputs={}
def add(lang,id,src,out,verified,note=''):
    outputs[lang+'/'+id]={'source':src,'output':out,'verified':verified,'note':note}
def run(args,**kw):
    return subprocess.run(args,capture_output=True,text=True,timeout=10,**kw)
for lang in ['python','sql','c','cpp']:
 for id,src in data[lang]:
  if lang=='python':
   r=run(['python3','-I','-c',src]); assert r.returncode==0,(id,r.stderr); add(lang,id,src,r.stdout.rstrip('\n'),True,'Both assertions passed; assert statements are silent on success.' if id=='testing-and-edge-cases' else '')
  elif lang=='sql':
   db=sqlite3.connect(':memory:',isolation_level=None); lines=[]; statement=''
   for ch in src:
    statement+=ch
    if ch==';' and sqlite3.complete_statement(statement):
     cur=db.execute(statement); statement=''
     if cur.description:
      if lines: lines.append('')
      lines.append(' | '.join(col[0] for col in cur.description))
      lines.extend(' | '.join('NULL' if x is None else str(x) for x in row) for row in cur.fetchall())
   if statement.strip(): raise ValueError((id,statement))
   add(lang,id,src,'\n'.join(lines),True,'SQLite query results; each result set includes column names.')
   db.close()
  else:
   with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d); f=p/('example.c' if lang=='c' else 'example.cpp'); f.write_text(src)
    r=run(['gcc' if lang=='c' else 'g++','-std=c11' if lang=='c' else '-std=c++17',str(f),'-o',str(p/'example')]); assert r.returncode==0,(id,r.stderr)
    note=''; inp=''
    if id=='c-input': inp='4\n-2\n8\nword\n'; note='Sample input (one line each): 4, -2, 8, word.'
    if id=='c-files': (p/'counts.txt').write_text('3\n-1\n0\nword\n'); note='Sample counts.txt contains four lines: 3, -1, 0, word.'
    r=run([str(p/'example')],cwd=d,input=inp); assert r.returncode==0,(id,r.stderr)
    add(lang,id,src,r.stdout.rstrip('\n'),True,note)
# Source-mode Java verifies examples, using the implicit main method feature in a
# wrapper for educational snippets with imports/classes/method declarations.
for id,src in data['java']:
 try:
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d)/'Main.java'
   if id=='first-program': code=src
   else:
    # isolate import statements and the portion marked In main
    lines=src.splitlines(); imports=[l for l in lines if l.startswith('import ')]; body='\n'.join(l for l in lines if l not in imports)
    import re
    marker=re.search(r'// (?:In|Inside) main:\s*',body)
    if marker: pre,main=body[:marker.start()],body[marker.end():]
    elif id in ['exceptions','input-parsing']: pre,main=body,''
    else: pre,main='',body
    # classes defined in class scope need static modifier or instantiate with enclosing object
    pre=re.sub(r'^class ', 'static class ',pre,flags=re.M)
    code='\n'.join(imports)+'\npublic class Main {\n'+pre+'\npublic static void main(String[] args) {\n'+main+'\n}\n}'
   p.write_text(code); r=run(['java','-Xmx64m',str(p)],cwd=d); assert r.returncode==0,r.stderr
   add('java',id,src,r.stdout.rstrip('\n'),True,'Executed with a minimal Main wrapper for snippets.' if id!='first-program' else '')
 except Exception as e: raise RuntimeError(f'Java example {id} failed') from e
# Expected outputs by direct source review when language runtimes are unavailable.
expected={
 'ruby':['Starting Ruby\nNext step','4\n4.5','Welcome, Ravi!','false','Weekend','Final\nIntro\nLoop','Maya\n0','12','23','[7, 11]','Invalid','5','Ada','12','OK'],
 'rust':['Hello, Rust!','18','2 3 2.75','B','10','25','Meta','Rust! 5','4 3','3 2','build finished 3','42','blue 1\nred 2','[4, 16]','9'],
 'go':['Tool ready','0 true 0','3 1\n3.25','5 4','Stocked','15','[20 30]','','2','7','','Ping','pen 7\ntape 4','',''],
 'csharp':['Meta Code','Great job','MINA reached 4','Ready','0\nGuest','15','Liv','38','','','2','24','','650',''],
}
for lang,rows in expected.items():
 for (id,src),out in zip(data[lang],rows,strict=True):
  note='Reviewed expected output, not runtime-verified.'
  if lang=='rust' and id=='rust-io-errors': note+=' Sample input: 4, 5 (one number per line).'
  if lang=='go' and id=='interfaces': note+=' After calling announce(Alert{Message: "Ping"}) as shown in the comment.'
  if not out: note+=' This fragment defines or assigns values, but does not print anything.'
  add(lang,id,src,out,False,note)
pathlib.Path('src/data/workedExampleOutputs.json').write_text(json.dumps(outputs,indent=2,ensure_ascii=False)+'\n')
print('total',len(outputs),'verified',sum(v['verified'] for v in outputs.values()))
