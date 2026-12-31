import test from 'node:test';
import assert from 'node:assert/strict';
import { courseLessonKey, courseCapstoneKey, lessonIsComplete, courseSummary, countCompletedCourseLessons, checkCourseAnswer, checkCourseQuiz, capstoneIsComplete, recommendedCourseLesson, experienceLevel, requiredCheckpointAnswers } from '../src/lib/courseProgress.ts';

const lesson = id => ({id});
const python = {languageId:'python', lessons:[lesson('intro'),lesson('loops')]};
const js = {languageId:'javascript', lessons:[lesson('intro'),lesson('loops')]};
const empty = {completedLessonIds:[],completedQuizLessonIds:[]};

test('new courses keep exercise and quiz completion scoped by language and preserve old IDs', () => {
  const key=courseLessonKey('python','intro');
  const p={completedLessonIds:['output',key],completedQuizLessonIds:[key]};
  assert.equal(lessonIsComplete(p,'python','intro'),true);
  assert.equal(lessonIsComplete(p,'javascript','intro'),false);
  assert.equal(lessonIsComplete({...p,completedQuizLessonIds:[]},'python','intro'),false);
  assert.equal(countCompletedCourseLessons([python,js],p),1);
  assert.equal(courseSummary(p,python).nextLesson.id,'loops');
  assert.equal(courseSummary(p,js).nextLesson.id,'intro');
  assert.deepEqual(p.completedLessonIds,['output',key]);
});
test('course graduation requires every lesson and the language-specific final', () => {
  const keys=python.lessons.map(l=>courseLessonKey('python',l.id));
  const p={completedLessonIds:[...keys,courseCapstoneKey('javascript')],completedQuizLessonIds:keys};
  assert.equal(courseSummary(p,python).complete,false);
  const passed={...p,completedLessonIds:[...p.completedLessonIds,courseCapstoneKey('python')]};
  assert.equal(capstoneIsComplete(passed,'python'),true);
  assert.equal(courseSummary(passed,python).complete,true);
  assert.equal(courseSummary(empty,python).completed,0);
});
test('exercise output matching preserves case, embedded spaces and significant lines', () => {
  const ex={acceptedAnswers:['Hello\nWorld','alternate']};
  assert.equal(checkCourseAnswer(ex,'Hello\r\nWorld\n'),true);
  assert.equal(checkCourseAnswer(ex,'hello\nWorld'),false);
  assert.equal(checkCourseAnswer(ex,'Hello World'),false);
  assert.equal(checkCourseAnswer(ex,'alternate'),true);
  assert.equal(checkCourseAnswer(ex,''),false);
});
test('checkpoint requires at least two thirds correct and all questions answered', () => {
  const qs=[{answerIndex:0,options:['a','b','c']},{answerIndex:1,options:['a','b','c']},{answerIndex:2,options:['a','b','c']}];
  assert.equal(checkCourseQuiz(qs,{0:0,1:1,2:1}).passed,true);
  assert.equal(checkCourseQuiz(qs,{0:0,1:1}).passed,false);
  assert.equal(checkCourseQuiz(qs,{0:0,1:1,2:99}).passed,false);
  assert.equal(checkCourseQuiz(qs,{0:0,1:0,2:0}).passed,false);
});

test('experience recommendations select actual course tiers without awarding skipped progress', () => {
  const course={languageId:'python',lessons:[
    {id:'base', level:'beginner'},{id:'middle',level:'intermediate'},
    {id:'hard',level:'advanced'},{id:'harder',level:'advanced'}
  ]};
  for(const [skillLevel,expected] of [['beginner','base'],['intermediate','middle'],['pro','hard']]){
    const p={...empty,skillLevel};
    assert.equal(recommendedCourseLesson(p,course).id,expected);
    assert.equal(courseSummary(p,course).completed,0);
    assert.equal(courseSummary(p,course).complete,false);
  }
  const key=courseLessonKey('python','hard');
  const pro={skillLevel:'pro',completedLessonIds:[key],completedQuizLessonIds:[key]};
  assert.equal(recommendedCourseLesson(pro,course).id,'harder');
  const keys=[key,courseLessonKey('python','harder')];
  assert.equal(recommendedCourseLesson({...pro,completedLessonIds:keys,completedQuizLessonIds:keys},course).id,'base');
  assert.equal(experienceLevel({...empty,skillLevel:'unknown'}),'beginner');
});
test('Pro checkpoint requires every answer correct without changing saved completion',()=>{
  const qs=[{answerIndex:0,options:['a','b']},{answerIndex:0,options:['a','b']},{answerIndex:0,options:['a','b']}];
  assert.equal(requiredCheckpointAnswers(3,'beginner'),2);
  assert.equal(requiredCheckpointAnswers(3,'intermediate'),2);
  assert.equal(requiredCheckpointAnswers(3,'pro'),3);
  assert.equal(checkCourseQuiz(qs,{0:0,1:0,2:1},'pro').passed,false);
  assert.equal(checkCourseQuiz(qs,{0:0,1:0,2:0},'pro').passed,true);
});
