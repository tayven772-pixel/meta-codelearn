import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, BookOpen, Check, CheckCircle2, CircleHelp, ClipboardCheck, Code2, Download, Lock, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { Link } from 'wouter';
import { languageFor, languageMonograms, type Progress } from './data/academy';
import { courses, courseFinalHref, courseHref, courseLessonHref, totalCourseLessons } from './data/courses';
import type { Course, CourseLesson } from './data/courses/types';
import { capstoneIsComplete, checkCourseAnswer, checkCourseQuiz, courseCapstoneKey, courseLessonKey, courseSummary, lessonIsComplete, normalizeCourseAnswer, experienceLevel, recommendedCourseLesson, requiredCheckpointAnswers } from './lib/courseProgress';
import exampleOutputs from './data/workedExampleOutputs.json';
import { workedExampleDocument } from './lib/workedExampleRunner';
import './courses.css';

type ProgressProps = { progress: Progress; complete: (id: string) => void; completeQuiz: (id: string) => void };
const label = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;
const levels = ['beginner', 'intermediate', 'advanced'] as const;

function challengeSentences(description: string) {
  return description.trim().split(/(?<=[.!?])\s+(?=[A-Z])/);
}

function lessonCheckNote(course: Course) {
  const base = 'This exercise checks your response against the expected answer.';
  switch (course.capstone.mode) {
    case 'javascript': return base + ' The final challenge runs JavaScript in an isolated browser sandbox.';
    case 'typescript': return base + ' The final challenge transpiles TypeScript and checks runtime outputs in an isolated browser sandbox.';
    case 'web': return base + ' The final challenge includes an HTML/CSS preview and a visual self-check.';
    default: return base + ' The final challenge uses a local compiler or interpreter and an observed-output self-check.';
  }
}

function CourseBack({ course }: { course?: Course }) {
  return <Link href={course ? courseHref(course.languageId) : '/courses'} className="back-link"><ArrowLeft aria-hidden="true" /> {course ? `Back to ${languageFor(course.languageId).name} course` : 'All language courses'}</Link>;
}

export function CoursesCatalog({ progress }: { progress: Progress }) {
  return <main className="course-page">
    <header className="course-hero"><p className="section-kicker">META ACADEMY / LANGUAGE COURSES</p><h1>Choose your <em>own path.</em></h1><p>12 independent courses, {totalCourseLessons} progressively harder lessons, and a final coding project for every language. Each starts at the basics and builds toward advanced work.</p></header>
    <div className="course-grid">{courses.map(course => {
      const language = languageFor(course.languageId); const status = courseSummary(progress, course);
      return <Link href={courseHref(course.languageId)} key={course.languageId} className="course-card" data-testid={`course-${course.languageId}`}>
        <div className="course-card-top"><span className="course-monogram" aria-hidden="true">{languageMonograms[course.languageId] ?? language.name}</span><span className="course-chip">{status.complete ? 'Graduated' : `${status.completed}/${status.total} complete`}</span></div>
        <h2>{language.name}</h2><strong>{course.title}</strong><p>{course.description}</p>
        <div className="course-track" aria-hidden="true"><span style={{width:`${status.completed / status.total * 100}%`}} /></div>
        <div className="course-card-foot"><span>{course.lessons.length} lessons · Final challenge</span><ArrowRight aria-hidden="true" /></div>
      </Link>;
    })}</div>
    <div className="course-note"><BookOpen aria-hidden="true" /><span><strong>Already started the original foundation trail?</strong> Your previous progress is still saved. <Link href="/learn/output">Revisit the original shared lessons.</Link></span></div>
    <div className="course-note"><Code2 aria-hidden="true" /><span>Looking to build games, apps, or mods? <Link href="/play">Explore the project build tracks.</Link></span></div>
  </main>;
}

export function CourseOverview({ course, progress }: { course: Course; progress: Progress }) {
  const language = languageFor(course.languageId), status = courseSummary(progress, course);
  const recommended = recommendedCourseLesson(progress, course);
  const experience = experienceLevel(progress);
  const nextHref = recommended ? courseLessonHref(course.languageId,recommended.id) : courseFinalHref(course.languageId);
  return <main className="course-page"><CourseBack />
    <header className="course-hero course-hero-split"><div><p className="section-kicker">{language.name.toUpperCase()} / INDEPENDENT COURSE</p><h1>{course.title}</h1><p>{course.description}</p>{recommended&&<p className="course-footnote" data-testid="course-recommendation">Recommended for {experience === 'pro' ? 'Pro' : experience}: {label[recommended.level]} · {recommended.title}. Earlier lessons remain available and count toward graduation.</p>}<div className="course-actions"><Link href={nextHref} className="button-primary">{recommended ? experience === 'beginner' ? status.completed === 0 ? 'Start course' : 'Continue learning' : 'Start recommended lesson' : 'Open final challenge'} <ArrowRight aria-hidden="true" /></Link>{status.nextLesson&&<Link href={courseFinalHref(course.languageId)} className="button-secondary">See final challenge</Link>}</div></div><div className="course-hero-progress"><Trophy aria-hidden="true" /><strong>{status.completed} / {status.total}</strong><span>lessons passed</span><div className="course-track"><span style={{width:`${status.completed/status.total*100}%`}} /></div><small>{status.complete ? 'Course graduated!' : status.finalPassed ? 'Final passed · Finish remaining lessons' : 'Final challenge awaits'}</small></div></header>
    {levels.map((tier, tierIndex) => <section key={tier} className="course-tier" aria-labelledby={`tier-${tier}`}><div className="course-tier-heading"><span className={`course-tier-badge ${tier}`}>{String(tierIndex+1).padStart(2,'0')}</span><div><p className="section-kicker">LEVEL {tierIndex+1}</p><h2 id={`tier-${tier}`}>{label[tier]}</h2></div></div><div className="course-lesson-list">{course.lessons.filter(lesson=>lesson.level===tier).map(lesson=>{
      const index = course.lessons.indexOf(lesson), done = lessonIsComplete(progress,course.languageId,lesson.id);
      return <Link key={lesson.id} href={courseLessonHref(course.languageId,lesson.id)} className={`course-lesson-link${done?' is-done':''}`} data-testid={`course-lesson-${lesson.id}`}><span className="course-lesson-index">{done?<Check aria-label="Passed" />:String(index+1).padStart(2,'0')}</span><div><strong>{lesson.title}</strong><small>{lesson.concept} · {lesson.minutes} min · Exercise + quiz</small></div>{recommended?.id===lesson.id&&<span className="course-chip">Recommended next</span>}<ArrowRight aria-hidden="true" /></Link>;
    })}</div></section>)}
    <section className="course-final-card"><Trophy aria-hidden="true" /><div><p className="section-kicker">FINAL PLAYGROUND / PUT IT TOGETHER</p><h2>{course.capstone.title}</h2><p>{challengeSentences(course.capstone.description)[0]} The full brief and test cases are inside the challenge.</p><small>{status.total-status.completed} lessons remaining · {status.finalPassed?'Final passed':'Final challenge not passed'}</small></div><Link href={courseFinalHref(course.languageId)} className="button-primary">Open challenge <ArrowRight aria-hidden="true" /></Link></section>
  </main>;
}

export function IndependentLesson({ course, lesson, progress, complete, completeQuiz }: ProgressProps & {course: Course;lesson: CourseLesson}) {
  const language = languageFor(course.languageId); const index = course.lessons.indexOf(lesson), key = courseLessonKey(course.languageId,lesson.id);
  const experience = experienceLevel(progress);
  const required = requiredCheckpointAnswers(lesson.quiz.length, experience);
  const [exampleOpen,setExampleOpen] = useState(experience === 'beginner');
  useEffect(() => { setExampleOpen(experience === 'beginner'); }, [experience]);
  const exercisePassed = progress.completedLessonIds.includes(key), checkpointPassed = (progress.completedQuizLessonIds ?? []).includes(key);
  const [answer,setAnswer] = useState(''); const [feedback,setFeedback] = useState<'correct'|'retry'|null>(null); const [hint,setHint] = useState(false);
  const [quizAnswers,setQuizAnswers] = useState<Record<number,number>>({}); const [quizResult,setQuizResult] = useState<ReturnType<typeof checkCourseQuiz>|null>(null);
  const checkAnswer=(event:FormEvent)=>{event.preventDefault(); const correct=checkCourseAnswer(lesson.exercise,answer); setFeedback(correct?'correct':'retry'); if(correct) complete(key);};
  const submitQuiz=()=>{const result=checkCourseQuiz(lesson.quiz,quizAnswers,experience);setQuizResult(result);if(result.passed)completeQuiz(key);};
  const next = course.lessons[index+1], previous=course.lessons[index-1];
  return <main className="course-page lesson-course-page"><CourseBack course={course}/>
    <header className="course-lesson-head"><div><p className="section-kicker">{language.name.toUpperCase()} · {label[lesson.level]} · LESSON {index+1} / {course.lessons.length}</p><h1>{lesson.title}</h1><p>{lesson.concept} · {lesson.minutes} min · Hands-on exercise · {experience === 'pro' ? 'Pro' : experience === 'intermediate' ? 'Intermediate' : 'Beginner'} practice</p></div><span className={`course-chip ${exercisePassed&&checkpointPassed?'success':''}`}>{exercisePassed&&checkpointPassed?'Passed':checkpointPassed||exercisePassed?'In progress':'Not completed'}</span></header>
    <div className="lesson-layout"><article className="lesson-content course-lesson-content">
      <section><h2>Understand the idea</h2><p className="course-explanation">{lesson.explanation}</p><button type="button" className="button-secondary" aria-expanded={exampleOpen} onClick={()=>setExampleOpen(v=>!v)} data-testid="toggle-lesson-example">{exampleOpen ? "Hide worked example" : "Show worked example"}</button>{exampleOpen&&<WorkedExample key={key} course={course} lesson={lesson} />}</section>
      <form className="exercise" onSubmit={checkAnswer}><div className="exercise-heading"><Sparkles aria-hidden="true" /> YOUR TURN</div><h2>{lesson.exercise.answerKind==='code'?'Write the code':'Read the code and predict the output'}</h2><p className="course-explanation">{lesson.exercise.prompt}</p>{lesson.exercise.starter&&<pre className="course-starter"><code>{lesson.exercise.starter}</code></pre>}<label className="course-field-label" htmlFor="course-answer">{lesson.exercise.answerKind==='code'?'Your code answer':'Your predicted output'}</label><p className="course-footnote">{lessonCheckNote(course)}</p><textarea id="course-answer" className="answer-input course-answer" value={answer} onChange={event=>{setAnswer(event.target.value);setFeedback(null);}} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder={lesson.exercise.answerKind==='code'?'Type the requested code…':'Type exactly what the program outputs…'} /><div className="exercise-actions"><button className="button-primary" type="submit" disabled={!answer.trim()}>Check answer <ArrowRight aria-hidden="true"/></button><button type="button" className="button-secondary" onClick={()=>setHint(v=>!v)} aria-expanded={hint}><CircleHelp aria-hidden="true"/>{hint?'Hide hint':'Get a hint'}</button></div>{hint&&<div className="hint-box">{lesson.exercise.hint}</div>}{feedback&&<div className={`feedback ${feedback==='correct'?'correct':'try-again'}`} role="status">{feedback==='correct'?<CheckCircle2 aria-hidden="true"/>:<CircleHelp aria-hidden="true"/>}<span>{feedback==='correct'?lesson.exercise.explanation:'Not quite. Check the requested output or code format, including case and punctuation; the hint can help.'}</span></div>}{exercisePassed&&feedback===null&&<p className="course-pass-message">Exercise passed. Practice again any time.</p>}</form>
      {exercisePassed||feedback==='correct'?<section className="quiz-section"><div className="quiz-heading"><ClipboardCheck aria-hidden="true"/> CHECKPOINT</div><h2>Prove you understand.</h2><p className="quiz-intro">Answer all {lesson.quiz.length} questions. You need {required} correct to pass. {experience === 'pro' ? 'Pro mode requires a perfect checkpoint; earlier passes are preserved.' : ''} Retry as much as you like.</p>{lesson.quiz.map((question,q)=><fieldset className="quiz-question" key={q}><legend>{q+1}. {question.question}</legend><div className="quiz-options">{question.options.map((option,o)=><label className={`quiz-option${quizResult&&o===question.answerIndex?' is-correct':quizResult&&quizAnswers[q]===o?' is-incorrect':''}`} key={o}><input type="radio" name={`course-quiz-${key}-${q}`} checked={quizAnswers[q]===o} onChange={()=>{setQuizAnswers(previousAnswers=>({...previousAnswers,[q]:o}));setQuizResult(null);}}/><span>{option}</span></label>)}</div>{quizResult&&<p className="quiz-explanation">{question.explanation}</p>}</fieldset>)}<button className="button-primary" onClick={submitQuiz} disabled={Object.keys(quizAnswers).length!==lesson.quiz.length}>Check checkpoint <ArrowRight aria-hidden="true"/></button>{quizResult&&<div className={`quiz-result ${quizResult.passed?'passed':'retry'}`} role="status">{quizResult.passed?'Passed!':'Review and try again.'} {quizResult.score}/{lesson.quiz.length} correct.</div>}{checkpointPassed&&!quizResult&&<p className="course-pass-message">Checkpoint already passed.</p>}</section>:<div className="course-note"><Lock aria-hidden="true"/> Pass the exercise to open this lesson’s checkpoint.</div>}
      <nav className="lesson-nav" aria-label="Course lesson navigation">{previous?<Link href={courseLessonHref(course.languageId,previous.id)} className="button-secondary"><ArrowLeft aria-hidden="true"/> Previous</Link>:<Link href={courseHref(course.languageId)} className="button-secondary"><ArrowLeft aria-hidden="true"/> Course outline</Link>}<Link href={next?courseLessonHref(course.languageId,next.id):courseFinalHref(course.languageId)} className="button-primary">{next?`Next: ${next.title}`:'Final playground challenge'}<ArrowRight aria-hidden="true"/></Link></nav>
    </article><LessonCourseSidebar course={course} lesson={lesson} progress={progress} /></div></main>;
}

type WorkedExampleRecord = { source: string; output: string; verified: boolean; note: string };
const recordedExamples: Record<string, WorkedExampleRecord> = exampleOutputs;

function WorkedExample({ course, lesson }: {course: Course; lesson: CourseLesson}) {
  const language = languageFor(course.languageId);
  const mode = course.capstone.mode;
  const executable = mode === 'javascript' || mode === 'typescript';
  const visual = mode === 'web';
  const record = recordedExamples[course.languageId + '/' + lesson.id];
  const saved = record?.source === lesson.example ? record : undefined;
  const [shown, setShown] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const run = async () => {
    if (running) return;
    setShown(true); setError(''); setOutput('');
    if (visual) return;
    if (!executable) { if (saved) setOutput(saved.output); return; }
    setRunning(true);
    try {
      const { runWorkedExample } = await import('./lib/workedExampleRunner');
      const result = await runWorkedExample(lesson.example, mode);
      if (mounted.current) setOutput(result);
    } catch (err) { if (mounted.current) setError(err instanceof Error ? err.message : 'Could not run the example.'); }
    finally { if (mounted.current) setRunning(false); }
  };
  return <div className="code-panel" data-testid="lesson-worked-example">
    <div className="code-panel-head"><span className="code-language">{language.name} / WORKED EXAMPLE</span></div>
    <pre className="code-block"><code>{lesson.example}</code></pre>
    <div className="worked-example-actions">
      <button type="button" className="button-secondary" onClick={() => void run()} disabled={running || (!executable && !visual && !saved)}>
        <Play aria-hidden="true" />{running ? 'Running…' : visual ? 'Preview worked example' : executable ? 'Run worked example' : saved?.verified ? 'Show verified output' : 'Show expected output'}
      </button>
      {!executable && !visual && <p className="course-footnote">{saved?.verified ? 'Recorded from a real local runtime, not executed in your browser.' : saved ? 'Reviewed expected result; this language is not executed here.' : 'Output is unavailable for this example.'}</p>}
      {mode === 'typescript' && <p className="course-footnote">Transpiles TypeScript and runs the result, without a full type check.</p>}
    </div>
    {shown && visual && <div className="worked-example-result"><p className="course-footnote">Isolated visual preview. External images and form submissions are blocked. CSS-only examples include sample elements.</p><iframe className="course-web-preview" title="Worked example visual preview" sandbox="" referrerPolicy="no-referrer" srcDoc={workedExampleDocument(lesson.example, lesson.id)}/></div>}
    {shown && !visual && <div className="worked-example-result" role="status" aria-live="polite">
      <span className="code-language">{executable ? 'Console output' : saved?.verified ? 'Verified output' : 'Expected output'}</span>
      {saved?.note && <p className="course-footnote">{saved.note}</p>}
      {running ? <p>Running worked example…</p> : error ? <p>Could not run: {error}</p> : <pre className="code-block" data-testid="worked-example-output"><code>{output || '(No console output)'}</code></pre>}
    </div>}
  </div>;
}

function LessonCourseSidebar({ course, lesson, progress }: { course: Course; lesson: CourseLesson; progress: Progress }) {
  const language = languageFor(course.languageId);
  const index = course.lessons.indexOf(lesson);
  const listRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const [scrollability, setScrollability] = useState({ back: false, forward: false });
  const measureScroll = () => {
    const list = listRef.current;
    if (!list) return;
    setScrollability({ back: list.scrollLeft > 2, forward: list.scrollLeft + list.clientWidth < list.scrollWidth - 2 });
  };
  useEffect(() => {
    const list = listRef.current;
    const active = activeRef.current;
    if (!list || !active) return;
    // Scroll only this list, never the document. Deep links to lesson 15
    // therefore keep the current lesson visible on narrow displays.
    const revealCurrent = () => {
      const bounds = list.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (list.scrollWidth > list.clientWidth + 2) {
        list.scrollLeft += item.left - bounds.left - (list.clientWidth - item.width) / 2;
      }
      if (list.scrollHeight > list.clientHeight + 2) {
        list.scrollTop += item.top - bounds.top - (list.clientHeight - item.height) / 2;
      }
      measureScroll();
    };
    revealCurrent();
    window.addEventListener('resize', revealCurrent);
    return () => window.removeEventListener('resize', revealCurrent);
  }, [lesson.id, course.languageId]);
  const scroll = (direction: number) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({
      left: direction * Math.max(140, list.clientWidth * .8),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };
  return <aside className="lesson-sidebar course-sidebar" aria-label={`${language.name} lesson navigation`}>
    <div className="sidebar-title"><span>{language.name} course</span><span>{index + 1}/{course.lessons.length}</span></div>
    <div className="course-sidebar-current"><span>Current lesson</span><strong>{lesson.title}</strong></div>
    <div className="course-sidebar-scrollbar">
      <span>Swipe or use arrows to browse</span>
      <div>
        <button type="button" className="course-scroll-button" aria-label="Scroll lesson list backward" disabled={!scrollability.back} onClick={() => scroll(-1)}><ChevronLeft aria-hidden="true" /></button>
        <button type="button" className="course-scroll-button" aria-label="Scroll lesson list forward" disabled={!scrollability.forward} onClick={() => scroll(1)}><ChevronRight aria-hidden="true" /></button>
      </div>
    </div>
    <nav ref={listRef} className="sidebar-lessons course-sidebar-list" aria-label="Course lessons" onScroll={measureScroll} tabIndex={0}>
      {course.lessons.map((item, i) => <Link key={item.id} href={courseLessonHref(course.languageId, item.id)}
        ref={item.id === lesson.id ? activeRef : undefined}
        className={`sidebar-lesson${item.id === lesson.id ? ' active' : ''}${lessonIsComplete(progress, course.languageId, item.id) ? ' done' : ''}`}
        aria-current={item.id === lesson.id ? 'step' : undefined}>
        <span className="lesson-index">{lessonIsComplete(progress, course.languageId, item.id) ? <Check aria-label="Passed" /> : String(i + 1).padStart(2, '0')}</span>
        <span>{item.title}</span>
      </Link>)}
      <Link href={courseFinalHref(course.languageId)} className="sidebar-lesson course-sidebar-final"><span className="lesson-index"><Trophy aria-hidden="true" /></span><span>Final project</span></Link>
    </nav>
  </aside>;
}

const extensions: Record<string,string> = {python:'py',javascript:'js',typescript:'ts','html-css':'html',java:'java',c:'c',cpp:'cpp',csharp:'cs',go:'go',rust:'rs',sql:'sql',ruby:'rb'};
type WebFiles = {html:string;css:string;js:string};
type Draft = {source:string;files:WebFiles;outputs:Record<number,string>;rubric:Record<number,boolean>;visualChecks:Record<number,boolean>};
type TestResult = {label:string;passed:boolean;actual?:string;error?:string};
function loadDraft(key:string,course:Course):Draft {
  const empty={source:course.capstone.starter,files:course.capstone.files??{html:'',css:'',js:''},outputs:{},rubric:{},visualChecks:{}};
  try {const raw=localStorage.getItem(key);if(!raw)return empty;const data=JSON.parse(raw);return {...empty,source:typeof data.source==='string'?data.source:empty.source,files:{html:typeof data.files?.html==='string'?data.files.html:empty.files.html,css:typeof data.files?.css==='string'?data.files.css:empty.files.css,js:''},outputs:data.outputs&&typeof data.outputs==='object'?data.outputs:{},rubric:data.rubric&&typeof data.rubric==='object'?data.rubric:{},visualChecks:data.visualChecks&&typeof data.visualChecks==='object'?data.visualChecks:{}};}catch{return empty;}
}
function webDocument(files:WebFiles){return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; script-src 'none'; form-action 'none'; base-uri 'none'"><style>${files.css.replace(/<\/style/gi,'<\\/style')}</style></head><body>${files.html}</body></html>`;}
function saveFile(filename:string,content:string,mime='text/plain'){const url=URL.createObjectURL(new Blob([content],{type:mime}));const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}

export function CourseFinal({course,progress,complete,accountScope}:ProgressProps & {course:Course;accountScope:string}) {
  const project=course.capstone, language=languageFor(course.languageId), summary=courseSummary(progress,course), key=`meta-course-draft-v1:${accountScope}:${course.languageId}`;
  const [draft,setDraft] = useState(()=>loadDraft(key,course));const [tab,setTab]=useState<'html'|'css'>('html');const [preview,setPreview]=useState(()=>webDocument(draft.files));const [hint,setHint]=useState(false);const [results,setResults]=useState<TestResult[]|null>(null);const [busy,setBusy]=useState(false);const [saved,setSaved]=useState(true);const runRef=useRef(0);
  const isWeb=project.mode==='web', executable=project.mode==='javascript'||project.mode==='typescript';
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(draft));setSaved(true);}catch{setSaved(false);}},[draft,key]);
  useEffect(()=>()=>{runRef.current++;},[]);
  const updateDraft=(next:(previous:Draft)=>Draft)=>{runRef.current++;setBusy(false);setResults(null);setDraft(next);};
  const setSource=(value:string)=>updateDraft(prev=>({...prev,source:value,outputs:{},rubric:{}}));
  const changed=isWeb?draft.files.html!==(project.files?.html??'')||draft.files.css!==(project.files?.css??''):draft.source.trim()!==project.starter.trim();
  const rubricDone=project.requirements.every((_,index)=>draft.rubric[index]);
  const ready=changed&&(isWeb?Boolean(draft.files.html.trim())&&preview===webDocument(draft.files):Boolean(draft.source.trim()))&&(executable||rubricDone&&(isWeb?project.cases.every((_,i)=>draft.visualChecks[i]):project.cases.every((_,i)=>typeof draft.outputs[i]==='string')));
  const verify=async()=>{if(!ready||busy)return;const run=++runRef.current;setBusy(true);setResults(null);let rows:TestResult[];try{if(project.mode==='javascript'||project.mode==='typescript'){const {runCapstoneTests}=await import('./lib/capstoneRunner');rows=await runCapstoneTests(draft.source,project.mode,project.cases);}else if(isWeb){rows=project.cases.map((item,i)=>({label:item.label,passed:Boolean(draft.visualChecks[i]),actual:'Learner confirmed visible result'}));}else{rows=project.cases.map((item,i)=>({label:item.label,passed:normalizeCourseAnswer(draft.outputs[i]??'')===normalizeCourseAnswer(item.expectedOutput),actual:draft.outputs[i]??''}));}}catch(error){rows=project.cases.map(item=>({label:item.label,passed:false,error:error instanceof Error?error.message:'Could not complete the assessment.'}));}if(run!==runRef.current)return;setBusy(false);setResults(rows);if(rows.length===project.cases.length&&rows.every(row=>row.passed))complete(courseCapstoneKey(course.languageId));};
  const reset=()=>{if(!window.confirm('Reset this assessment draft? Your passed course progress will be kept.'))return;const empty={source:project.starter,files:project.files??{html:'',css:'',js:''},outputs:{},rubric:{},visualChecks:{}};updateDraft(()=>empty);setPreview(webDocument(empty.files));};
  const alreadyPassed=capstoneIsComplete(progress,course.languageId);const pass=results?.length===project.cases.length&&results.every(result=>result.passed);
  const [objective, ...details] = challengeSentences(project.description);
  const modeHelp = executable
    ? project.mode === 'typescript'
      ? 'Implement the typed function in the starter. The browser transpiles TypeScript and checks runtime outputs, not full type correctness. Review type requirements and run tsc --strict locally for a full type check.'
      : 'Implement the function in the starter. Inputs are tested in an isolated browser sandbox; review the requirements as you work.'
    : isWeb
      ? 'Build the page, preview it, then confirm these visible results yourself. This is a visual self-check, not an automated browser judge.'
      : 'Write your solution and run it with your local language compiler or interpreter. Enter the observed outputs below. Meta compares your answers, but does not execute this language in the browser.';
  const selectTab = (file: 'html'|'css', focus = false) => {
    setTab(file);
    if (focus) document.getElementById(`capstone-tab-${file}`)?.focus();
  };
  return <main className="course-page capstone-page"><CourseBack course={course}/><header className="course-hero"><p className="section-kicker">{language.name.toUpperCase()} / FINAL PLAYGROUND TEST</p><h1>{project.title}</h1><p className="capstone-objective">{objective}</p><div className="course-actions"><span className="course-chip">{summary.completed}/{summary.total} lessons passed</span><span className={`course-chip ${alreadyPassed?'success':''}`}>{alreadyPassed?'Final assessment passed':'Final not passed'}</span><span className="course-chip">{executable?'Browser-executed tests':isWeb?'Visual self-check':'Local execution self-check'}</span></div>{summary.completed<summary.total&&<div className="course-note"><BookOpen aria-hidden="true"/><span>You can practice now. Finish all lessons and pass this challenge to graduate.</span></div>}</header>
    <div className="capstone-brief-grid">
      <section className="course-brief-panel" aria-labelledby="capstone-brief-title">
        <p className="section-kicker">01 / KNOW THE GOAL</p>
        <h2 id="capstone-brief-title">Challenge brief</h2>
        {details.length > 0 && <ul className="capstone-steps">{details.map((detail, i) => <li key={i}>{detail}</li>)}</ul>}
        <div className="course-mode-note"><Code2 aria-hidden="true" /><div><strong>How this assessment works</strong><p>{modeHelp}</p></div></div>
      </section>
      <section className="course-brief-panel" aria-labelledby="capstone-requirements-title">
        <p className="section-kicker">02 / PLAN YOUR SOLUTION</p>
        <div className="course-requirements-head"><h2 id="capstone-requirements-title">Project requirements</h2><span className="course-chip">{project.requirements.filter((_, i) => draft.rubric[i]).length}/{project.requirements.length} checked</span></div>
        <p className="course-check-intro">{executable ? 'Use this checklist to review your code before running the automated tests.' : 'Review your work and confirm each requirement before submitting the self-check.'}</p>
        <div className="course-requirements">{project.requirements.map((requirement,i)=><label key={i} className="course-check-row"><input type="checkbox" checked={Boolean(draft.rubric[i])} onChange={event=>updateDraft(prev=>({...prev,rubric:{...prev.rubric,[i]:event.target.checked}}))}/><span>{requirement}</span></label>)}</div>
        <button className="button-secondary" onClick={()=>setHint(v=>!v)} aria-expanded={hint}><CircleHelp aria-hidden="true"/>{hint?'Hide project hint':'Project hint'}</button>{hint&&<p className="hint-box">{project.hint}</p>}
      </section>
    </div>
    <div className="capstone-layout"><section className="course-editor-panel"><p className="section-kicker">03 / WRITE AND RUN YOUR CODE</p><div className="course-editor-head"><h2><Code2 aria-hidden="true" /> Code playground</h2><small>{saved?'Draft saved in this browser':'Draft could not be saved'}</small></div>{isWeb&&<div className="course-editor-tabs" role="tablist" aria-label="Code file">{(['html','css'] as const).map(file=><button key={file} id={`capstone-tab-${file}`} role="tab" type="button" aria-controls="capstone-code-panel" aria-selected={tab===file} tabIndex={tab===file?0:-1} className="course-tab" onClick={()=>selectTab(file)} onKeyDown={event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();selectTab(event.key==='Home'?'html':event.key==='End'?'css':file==='html'?'css':'html',true);}}}>{file.toUpperCase()}</button>)}</div>}<div id="capstone-code-panel" role={isWeb?'tabpanel':undefined} aria-labelledby={isWeb?`capstone-tab-${tab}`:undefined}><label className="course-field-label" htmlFor="capstone-editor">{isWeb?tab.toUpperCase():language.name} code</label><textarea id="capstone-editor" className="capstone-editor" aria-label={`${isWeb?tab.toUpperCase():language.name} solution editor`} value={isWeb?draft.files[tab]:draft.source} spellCheck={false} autoCapitalize="off" autoCorrect="off" onChange={event=>isWeb?updateDraft(prev=>({...prev,files:{...prev.files,[tab]:event.target.value},visualChecks:{},rubric:{}})):setSource(event.target.value)}/></div><div className="course-actions course-editor-actions">{isWeb&&<button className="button-primary" onClick={()=>{setPreview(webDocument(draft.files));updateDraft(prev=>({...prev,visualChecks:{}}));}}><Play aria-hidden="true"/> Preview page</button>}<button className="button-secondary" onClick={()=>saveFile(isWeb?'meta-final.html':`solution.${extensions[course.languageId]??'txt'}`,isWeb?webDocument(draft.files):draft.source,isWeb?'text/html':'text/plain')}><Download aria-hidden="true"/> Download</button><button className="button-secondary" onClick={reset}><RotateCcw aria-hidden="true"/> Reset draft</button></div>{isWeb&&<iframe className="course-web-preview" title="Your isolated visual project preview" sandbox="" srcDoc={preview}/>}</section>
      <section className="course-assessment-panel" aria-labelledby="capstone-tests-title"><p className="section-kicker">04 / VERIFY YOUR WORK</p><h2 id="capstone-tests-title">Test cases &amp; feedback</h2><p>{executable?'Run your solution against each input, then review the results.':isWeb?'Preview your latest page and confirm each visible result.':'Run your solution locally with each input and enter the observed output exactly.'}</p>{project.cases.map((item,i)=><div className="course-test-case" key={i}><h3>{i+1}. {item.label}</h3><span className="course-test-label">{isWeb?'Inspect':'Test input'}</span><pre>{item.input}</pre>{isWeb?<><span className="course-test-label">Expected result</span><p>{item.expectedOutput}</p><label className="course-check-row"><input type="checkbox" checked={Boolean(draft.visualChecks[i])} onChange={event=>updateDraft(prev=>({...prev,visualChecks:{...prev.visualChecks,[i]:event.target.checked}}))}/> I verified this in my preview.</label></>:!executable?<label className="course-field-label">Observed output<textarea className="course-output-answer" value={draft.outputs[i]??''} onChange={event=>updateDraft(prev=>({...prev,outputs:{...prev.outputs,[i]:event.target.value}}))}/></label>:<><span className="course-test-label">Expected output</span><pre className="course-test-expected">{item.expectedOutput}</pre></>}{results?.[i]&&<div className={`course-test-feedback ${results[i].passed?'passed':'failed'}`} role="status">{results[i].passed?'Pass':'Not passed'}{results[i].error?` · ${results[i].error}`:!results[i].passed?` · Expected: ${item.expectedOutput}`:''}{executable&&!results[i].passed&&results[i].actual!==undefined?` · Received: ${results[i].actual}`:''}</div>}</div>)}<button className="button-primary course-run-tests" onClick={()=>void verify()} disabled={!ready||busy}>{busy?'Checking…':executable?'Run and grade tests':isWeb?'Submit visual self-check':'Check observed outputs'} <ArrowRight aria-hidden="true"/></button>{!ready&&!busy&&<p className="course-footnote">Edit the starter{executable?'':isWeb?' and preview your latest changes, then complete the checklist and test cases':' and complete the checklist and test cases'} to submit.</p>}{results&&<div className={`quiz-result ${pass?'passed':'retry'}`} role="status"><strong>{pass?(executable?'All execution tests passed!':'Self-check passed!'):'Some cases did not pass.'}</strong> {results.filter(row=>row.passed).length}/{project.cases.length} passed. {pass&&summary.completed===summary.total?'You completed the full course.':''}</div>}</section></div>
  </main>;
}
