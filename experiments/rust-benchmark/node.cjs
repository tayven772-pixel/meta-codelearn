'use strict';
// Load the actual site implementation, not a hand-written JavaScript baseline.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {createRequire} = require('node:module');
const root = path.resolve(process.env.META_BENCH_ROOT || path.join(__dirname,'../..'));
const req = createRequire(path.join(root,'package.json'));
const ts = req('typescript');
require.extensions['.ts'] = (mod, file) => {
  const source = fs.readFileSync(file,'utf8');
  mod._compile(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
};
const {courses} = req('./src/data/courses/index.ts');
const {courseSummary,recommendedCourseLesson,courseLessonKey,courseCapstoneKey} = req('./src/lib/courseProgress.ts');
const levels=['beginner','intermediate','advanced'], skills=['beginner','intermediate','pro'];
const users = Array.from({length:64},(_,u)=>{
  const completedLessonIds=[],completedQuizLessonIds=[];
  const skillLevel=skills[u%3];
  for(const [c,course] of courses.entries()){
    for(const [l,lesson] of course.lessons.entries()){
      const k=courseLessonKey(course.languageId,lesson.id);
      // Includes never started & fully completed learners, uneven completion,
      // lessons completed without checkpoint and recommendation fallback.
      if(u===1 || (u!==0 && ((u*17+c*13+l*7)%23)<(u%22))) completedLessonIds.push(k);
      if(u===1 || (u!==0 && ((u*11+c*5+l*13)%23)<(u%22))) completedQuizLessonIds.push(k);
    }
    if(u===1 || (u!==0 && (u+c)%5===0)) completedLessonIds.push(courseCapstoneKey(course.languageId));
  }
  return {skillLevel,completedLessonIds,completedQuizLessonIds};
});
function workload(){
  const rows=[];
  for(const [u,p] of users.entries()) for(const c of courses){
    const s=courseSummary(p,c), r=recommendedCourseLesson(p,c);
    rows.push([u,c.languageId,s.completed,s.total,+s.finalPassed,+s.complete,s.nextLesson?.id||'-',r?.id||'-'].join('\t'));
  }
  return rows.join('\n')+'\n';
}
function hash(text,h=2166136261) { for(let i=0;i<text.length;i++){h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;} return h; }
const dir=process.argv[3]||'/tmp/meta-rust-bench';
if(process.argv[2]==='fixture'){
  fs.mkdirSync(dir,{recursive:true});
  const rows=[];
  for(const c of courses) for(const l of c.lessons) rows.push(['L',c.languageId,l.id,levels.indexOf(l.level)].join('\t'));
  for(const [i,p] of users.entries()) rows.push(['P',i,skills.indexOf(p.skillLevel),p.completedLessonIds.join(','),p.completedQuizLessonIds.join(',')].join('\t'));
  fs.writeFileSync(path.join(dir,'fixture.tsv'),rows.join('\n')+'\n');
  fs.writeFileSync(path.join(dir,'expected.tsv'),workload());
  console.log(JSON.stringify({courses:courses.length,lessons:courses.reduce((n,c)=>n+c.lessons.length,0),learners:users.length,rows:users.length*courses.length}));
}else if(process.argv[2]==='bench'){
  const iterations=8, warmup=3, samples=9; let checksum=0;
  for(let i=0;i<warmup;i++) checksum=hash(workload());
  let ms=[];
  for(let s=0;s<samples;s++){
    let acc=2166136261;const start=process.hrtime.bigint();
    for(let i=0;i<iterations;i++) acc=hash(workload(),acc);
    ms.push(Number(process.hrtime.bigint()-start)/1e6);checksum=acc;
  }
  const sorted=[...ms].sort((a,b)=>a-b);
  console.log(JSON.stringify({implementation:'Node / original TypeScript',node:process.version,iterations,warmup,samples,ms,median_ms:sorted[4],checksum}));
}else throw new Error('Use fixture or bench');
