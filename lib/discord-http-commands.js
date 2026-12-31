const opt=(name,description,type=3,required=true,extra={})=>({name,description,type,required,...extra});
const sub=(name,description,options=[])=>({type:1,name,description,options});
const cmd=(name,description,options=[])=>({type:1,name,description,options});
export const languages=Object.freeze({
 javascript:'https://developer.mozilla.org/en-US/docs/Web/JavaScript',typescript:'https://www.typescriptlang.org/docs/',python:'https://docs.python.org/3/',java:'https://dev.java/learn/',csharp:'https://learn.microsoft.com/en-us/dotnet/csharp/',html:'https://developer.mozilla.org/en-US/docs/Web/HTML',css:'https://developer.mozilla.org/en-US/docs/Web/CSS',sql:'https://www.postgresql.org/docs/current/tutorial.html',go:'https://go.dev/doc/',rust:'https://doc.rust-lang.org/book/',ruby:'https://www.ruby-lang.org/en/documentation/'
});
export const guides=Object.freeze({debug:'Make a minimal reproducible case, read the error and first relevant stack frame, verify inputs, then test one change at a time.',git:'Run git status, git diff, git add and git commit. Review changes and never commit secrets.',review:'Check correctness, edge cases, error handling, security, and tests before merging.'});
export const httpCommands=[
 cmd('ping','Check the on-demand Meta bot'),
 cmd('support','Find private support and learning help'),
 cmd('lessons','Open the Meta CodeLearn courses'),
 cmd('code','Coding tools without executing code',[
   sub('docs','Find official documentation',[opt('language','Language',3,true,{choices:Object.keys(languages).map(x=>({name:x,value:x}))})]),
   sub('guide','Get a coding checklist',[opt('topic','Topic',3,true,{choices:Object.keys(guides).map(x=>({name:x,value:x}))})]),
   sub('snippet','Format code privately',[opt('source','Code (no secrets)',3,true,{max_length:1200})])
 ]),
 cmd('timestamp','Format a UTC date for everyone’s timezone',[opt('utc','YYYY-MM-DDTHH:mm:ssZ',3,true,{max_length:20})]),
 cmd('permissions','Inspect your current channel permissions'),
 cmd('roll','Roll between two integer limits',[opt('min','Minimum',4,false,{min_value:-1000000,max_value:1000000}),opt('max','Maximum',4,false,{min_value:-1000000,max_value:1000000})]),
 cmd('choose','Choose from a comma-separated list',[opt('options','Choices separated by commas',3,true,{max_length:500})]),
 cmd('ticket','Create and manage private support tickets',[
   sub('open','Open a private support channel'),
   sub('status','View this ticket status'),
   sub('claim','Claim this ticket (support only)'),
   sub('close','Retain this ticket privately, read-only for requester',[opt('confirm','Confirm closing without deleting',5,true)]),
 ])
];
