'use strict';
const $=id=>document.getElementById(id);
let wasm,courses=[],skill=0,current=0,progress=[];
const levels=['beginner','intermediate','advanced'];
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
const element=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
function masks(course){
  let intermediate=0,advanced=0;
  course.lessons.forEach((l,i)=>{if(l.level==='intermediate')intermediate|=1<<i;if(l.level==='advanced')advanced|=1<<i;});
  return [intermediate,advanced];
}
function result(i){
  const c=courses[i],p=progress[i],n=c.lessons.length,[mid,adv]=masks(c);
  return {completed:wasm.completed_count(n,p.lessons,p.quiz),next:wasm.next_lesson(n,p.lessons,p.quiz),recommend:wasm.recommend(n,p.lessons,p.quiz,skill,mid,adv)};
}
function reset(){progress=courses.map((_,i)=>({lessons:i===0?7:0,quiz:i===0?3:0}));render();}
function render(){
  if(!wasm||!courses.length)return;
  $('cards').replaceChildren();
  courses.forEach((c,i)=>{
    const r=result(i),card=element('article',undefined,'card');
    card.append(element('span',c.languageId.toUpperCase(),'tag'),element('h3',c.title),element('p',c.description),element('small',r.completed+' / '+c.lessons.length+' complete'),element('small',r.recommend<0?'All lessons complete':'Next: '+c.lessons[r.recommend].title));
    const b=element('button','Open course');b.addEventListener('click',()=>{current=i;renderDetail();$('detail').scrollIntoView({block:'start'});});card.append(b);
    $('cards').append(card);
  });
  $('count').textContent=courses.reduce((n,_,i)=>n+result(i).completed,0)+' completed';
  renderDetail();
}
function renderDetail(){
  const c=courses[current],p=progress[current],r=result(current);
  $('course-heading').textContent=c.title;$('course-desc').textContent=c.description;
  $('progress-text').textContent=r.completed+' of '+c.lessons.length+' complete';$('progress').max=c.lessons.length;$('progress').value=r.completed;
  $('next').textContent=r.recommend<0?'All lessons completed in this sample.':'Rust recommendation: '+c.lessons[r.recommend].title+' ('+titleCase(c.lessons[r.recommend].level)+')';
  $('lessons').replaceChildren();
  c.lessons.forEach((l,i)=>{
    const row=element('div',undefined,'lesson'+(i===r.recommend?' next':''));const left=element('div');
    const bit=1<<i,done=Boolean((p.lessons&p.quiz)&bit);
    left.append(element('small',titleCase(l.level)+' · '+l.minutes+' min'+(i===r.recommend?' · Recommended':'')),element('strong',l.title),element('p',l.explanation));
    const b=element('button',done?'✓ Complete — undo':'Mark sample complete');b.setAttribute('aria-pressed',String(done));
    b.addEventListener('click',()=>{if(done){p.lessons&=~bit;p.quiz&=~bit;}else{p.lessons|=bit;p.quiz|=bit;}render();$('lessons').children[i]?.querySelector('button')?.focus();});
    row.append(left,b);$('lessons').append(row);
  });
  $('capstone').textContent='Final project: '+c.capstone.title+' — '+c.capstone.description;
}
document.querySelectorAll('[data-skill]').forEach(b=>b.addEventListener('click',()=>{skill=Number(b.dataset.skill);document.querySelectorAll('[data-skill]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
$('back').addEventListener('click',()=>$('catalog').scrollIntoView({block:'start'}));$('reset').addEventListener('click',reset);
(async()=>{
  try{
    const [binary,catalog]=await Promise.all([fetch('./engine.wasm'),fetch('./courses.json')]);
    if(!binary.ok||!catalog.ok)throw new Error('The experimental engine or catalog is not available yet.');
    courses=await catalog.json();if(!Array.isArray(courses)||courses.length!==12||courses.some(c=>!Array.isArray(c.lessons)||c.lessons.length>32))throw new Error('Unexpected catalog format.');
    const compiled=await WebAssembly.instantiate(await binary.arrayBuffer());wasm=compiled.instance.exports;
    for(const fn of ['completed_count','next_lesson','recommend'])if(typeof wasm[fn]!=='function')throw new Error('Rust engine exports are missing.');
    $('engine').textContent='Rust engine ready ✓';$('stats').textContent=courses.length+' courses · '+courses.reduce((a,c)=>a+c.lessons.length,0)+' lessons';reset();
  }catch(err){$('engine').textContent='Rust engine unavailable';$('error').textContent=String(err.message||err)+' Reload after the compiled artifact is deployed; no JavaScript fallback is used.';$('reset').disabled=true;}
})();
