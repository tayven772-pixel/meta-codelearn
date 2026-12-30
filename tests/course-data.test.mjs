import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const dataset = [['python','pythonCourse'],['javascript','javascriptCourse'],['typescript','typescriptCourse'],['html-css','htmlCssCourse'],['java','javaCourse'],['c','cCourse'],['cpp','cppCourse'],['csharp','csharpCourse'],['go','goCourse'],['rust','rustCourse'],['sql','sqlCourse'],['ruby','rubyCourse']];
const tiers = ['beginner','intermediate','advanced'];
for (const [language, name] of dataset) {
  test(`${language} has 15 distinct progressive lessons and an independent final`, async () => {
    const module = await import(`../src/data/courses/${language}.ts`);
    const course = module[name];
    assert.equal(course.languageId,language);
    assert.equal(course.lessons.length,15);
    assert.equal(new Set(course.lessons.map(l=>l.id)).size,15);
    assert.deepEqual(course.lessons.map(l=>l.level),tiers.flatMap(tier=>Array(5).fill(tier)));
    for (const l of course.lessons) {
      assert.match(l.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(l.title&&l.concept&&l.minutes>0&&l.explanation&&l.example,`${language}/${l.id} has teaching content`);
      assert.ok(l.exercise.prompt&&l.exercise.hint&&l.exercise.explanation&&l.exercise.acceptedAnswers.length>0,`${language}/${l.id} has complete exercise`);
      assert.ok(['code','output'].includes(l.exercise.answerKind));
      assert.equal(l.quiz.length,3,`${language}/${l.id} checkpoint`);
      assert.equal(new Set(l.quiz.map(q=>q.question)).size,3);
      for(const q of l.quiz){assert.ok(q.question&&q.explanation&&q.options.length>=2&&q.answerIndex>=0&&q.answerIndex<q.options.length);assert.equal(new Set(q.options).size,q.options.length);}
    }
    assert.ok(course.capstone.title&&course.capstone.description&&course.capstone.requirements.length>=4&&course.capstone.cases.length>=4);
    assert.ok(course.capstone.starter||course.capstone.files);
    assert.equal(new Set(course.capstone.cases.map(c=>c.label)).size,course.capstone.cases.length);
    for(const c of course.capstone.cases){assert.ok(typeof c.input==='string'&&typeof c.expectedOutput==='string');if(['javascript','typescript'].includes(course.capstone.mode)){assert.ok(Array.isArray(c.args));assert.ok(Object.hasOwn(c,'expectedValue'));}}
    if(language==='html-css')assert.ok(course.capstone.mode==='web'&&course.capstone.files?.html!==undefined&&course.capstone.files?.css!==undefined);
  });
}
test('new routes support refresh and keep the original foundation route',()=>{
  const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  for(const path of ['/learn/(.*)','/courses','/courses/(.*)'])assert.ok(config.rewrites.some(r=>r.source===path&&r.destination==='/index.html'));
  const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
  for(const path of ['/courses','/courses/:languageId','/courses/:languageId/lesson/:lessonId','/courses/:languageId/final','/learn/:lessonId'])assert.ok(app.includes(`path="${path}"`));
});
