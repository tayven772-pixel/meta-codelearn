'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createRequire}=require('node:module');
const root=path.resolve(process.env.META_BENCH_ROOT||path.join(__dirname,'../..')),req=createRequire(path.join(root,'package.json')),ts=req('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {courses}=req('./src/data/courses/index.ts');
const data=courses.map(c=>({languageId:c.languageId,title:c.title,description:c.description,lessons:c.lessons.map(l=>({id:l.id,title:l.title,level:l.level,minutes:l.minutes,explanation:l.explanation})),capstone:{title:c.capstone.title,description:c.capstone.description}}));
fs.writeFileSync(process.argv[2],JSON.stringify(data,null,2)+'\n');
console.log('Preview catalog:',data.length,'courses;',data.reduce((n,c)=>n+c.lessons.length,0),'lessons');
