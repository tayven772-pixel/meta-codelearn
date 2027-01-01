'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
(async()=>{
  const {instance}=await WebAssembly.instantiate(fs.readFileSync(process.argv[2]));
  const wasm=instance.exports, fixtures=fs.readFileSync(process.argv[3],'utf8').trimEnd().split('\n');
  const expected=fs.readFileSync(process.argv[4],'utf8');
  const courses=new Map(), users=[];
  for (const row of fixtures) {
    const [kind,a,b,c,d]=row.split('\t');
    if(kind==='L'){if(!courses.has(a))courses.set(a,[]);courses.get(a).push([b,Number(c)]);}
    else users.push([a,Number(b),new Set(c.split(',')),new Set(d.split(','))]);
  }
  const lines=[];
  for(const [id,skill,done,quizzes] of users) for(const [lang,ls] of courses){
    const mask=(fn)=>ls.reduce((m,l,i)=>m|(fn(l)?1<<i:0),0);
    const lessons=mask(([l])=>done.has('course:'+lang+':lesson:'+l));
    const quiz=mask(([l])=>quizzes.has('course:'+lang+':lesson:'+l));
    const intermediate=mask(([,t])=>t===1),advanced=mask(([,t])=>t===2);
    const n=ls.length, final=+done.has('course:'+lang+':capstone');
    const next=wasm.next_lesson(n,lessons,quiz), rec=wasm.recommend(n,lessons,quiz,skill,intermediate,advanced);
    lines.push([id,lang,wasm.completed_count(n,lessons,quiz),n,final,wasm.course_complete(n,lessons,quiz,final),ls[next]?.[0]||'-',ls[rec]?.[0]||'-'].join('\t'));
  }
  assert.equal(lines.join('\n')+'\n',expected);
  console.log('Browser WASM core matches original TypeScript:',lines.length,'exact course-result rows.');
})().catch(e=>{console.error(e);process.exitCode=1;});
