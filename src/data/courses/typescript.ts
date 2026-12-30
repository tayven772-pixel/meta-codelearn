import type { Course, CourseLesson, CourseLevel, CourseQuizQuestion } from './types';

const q = (question: string, options: string[], answerIndex: number, explanation: string): CourseQuizQuestion =>
  ({ question, options, answerIndex, explanation });
const lesson = (id: string, title: string, concept: string, level: CourseLevel, minutes: number,
  explanation: string, example: string, prompt: string, starter: string, answer: string, hint: string,
  feedback: string, quiz: CourseQuizQuestion[], answerKind: 'output' | 'code' = 'output', alternatives: string[] = []): CourseLesson =>
  ({ id, title, concept, level, minutes, explanation, example,
    exercise: { prompt, starter, answerKind, acceptedAnswers: [answer, ...alternatives], hint, explanation: feedback }, quiz });

export const typescriptCourse: Course = {
  languageId: 'typescript',
  title: 'TypeScript: design safer programs with types',
  description: 'Learn how annotations, narrowing, generics, and precise data models make JavaScript programs easier to refactor and validate. Finish by writing a typed event processor.',
  lessons: [
    lesson('type-annotations', 'Name the types of values', 'Primitive types and annotations', 'beginner', 7,
      'TypeScript adds static checking before JavaScript execution. Annotate bindings with string, number, or boolean. The compiler catches incompatible assignments; annotations are removed from emitted JavaScript.',
      `const title: string = 'Arcade';
let lives: number = 3;
const alive: boolean = lives > 0;
console.log(title, alive);`,
      'Fill in the single missing primitive type. Enter only the type name.', `let score: ___ = 42;`, 'number',
      '42 is a numeric value, not text.', 'number describes JavaScript numbers.', [
        q('Which annotation accepts "hello"?', ['number','boolean','string'],2,'string describes text values.'),
        q('When are TypeScript annotations removed?', ['When emitting JavaScript','When a function is called','When an error occurs'],0,'Types are a compile-time check, not runtime metadata.'),
        q('Which declaration is valid?', ['const ready: number = true','const ready: boolean = true','const ready: string = false'],1,'A Boolean annotation accepts true or false.'),
      ], 'code'),
    lesson('inferred-types', 'Let the compiler infer types', 'Inference and reassignment', 'beginner', 8,
      'The compiler can infer from initializers. A let initialized with a number normally has type number, so assigning a string is rejected. Inference reduces redundant annotations without giving up checks.',
      `let count = 1;
count += 2;
// count = 'three'; // rejected by the compiler
console.log(count); // 3`,
      'What broad type does the compiler infer for total? Enter the type name.', `let total = 9.5;
total = 12;`, 'number',
      'Both values are numbers, and let permits reassignment within its inferred type.', 'TypeScript infers number for an ordinary let binding initialized with a numeric literal.', [
        q('What type is inferred for let flag = true?', ['boolean','string','number'],0,'The initializer is Boolean and let permits a later false value.'),
        q('Does type inference disable checking?', ['Yes','No','Only for let'],1,'Inferred types are checked in the same way as explicit annotations.'),
        q('Which reassignment works for let label = "hi"?', ['label = 10','label = null (strict)','label = "bye"'],2,'The inferred type is string.'),
      ], 'code'),
    lesson('literal-unions', 'Limit allowed choices', 'Union and literal types', 'beginner', 8,
      'A union uses | to permit members of several types. String literal types describe exact allowed strings, which is useful for statuses and commands. Invalid members are rejected during checking.',
      `type Status = 'idle' | 'running' | 'done';
let statusValue: Status = 'idle';
statusValue = 'done';
console.log(statusValue);`,
      'Enter the missing quoted literal in the union so both listed assignments compile.', `type Direction = 'left' | ___;
const a: Direction = 'left';
const b: Direction = 'right';`, "'right'",
      'The second permitted string must match the value assigned to b.', 'The union now allows exactly left and right.', [
        q('Which operator combines members of a union?', ['&','|','?'],1,'The vertical bar forms a union.'),
        q('Can "pending" be assigned to type Status = "open" | "closed"?', ['No','Yes','Only at runtime'],0,'It is not one of the permitted literals.'),
        q('What values fit number | string?', ['Boolean only','Numbers only','Numbers and strings'],2,'Both types are allowed.'),
      ], 'code', ['"right"']),
    lesson('optional-nullish', 'Handle absent properties', 'Optional properties and nullish handling', 'beginner', 9,
      'Use ? on an object property when the field may be absent. Reading an optional property can produce undefined. The nullish fallback ?? applies only for null or undefined, preserving false, zero, and empty strings.',
      `type Profile = { name: string; nickname?: string };
const person: Profile = { name: 'Ada' };
console.log(person.nickname ?? person.name); // Ada`,
      'Predict the exact text printed, with the two results separated by a colon.', `type Settings = { limit?: number; label?: string };
const settings: Settings = { limit: 0 };
console.log((settings.limit ?? 10) + ':' + (settings.label ?? 'default'));`, '0:default',
      'Zero is not null or undefined; the missing label is undefined.', 'The explicit zero remains 0 and the absent label becomes default.', [
        q('What does age?: number express?', ['A required number','A property that may be absent','A function parameter only'],1,'? allows absence in an object type.'),
        q('What is 0 ?? 5?', ['5','undefined','0'],2,'Zero is not nullish.'),
        q('What is undefined ?? "x"?', ['"x"','undefined','null'],0,'The fallback handles an absent value.'),
      ]),
    lesson('arrays-tuples', 'Use ordered typed data', 'Typed arrays and tuples', 'beginner', 10,
      'number[] contains any number of numeric elements. A tuple describes a fixed sequence of element types, e.g. [string, number]. Tuple positions have meaning, unlike interchangeable array elements.',
      `const ratings: number[] = [3, 4, 5];
const entry: [string, number] = ['Alex', 9];
console.log(entry[0] + ':' + ratings.length); // Alex:3`,
      'Enter the missing tuple type, including square brackets, to match the assigned values.', `const point: ___ = ['home', 10, 20];`, '[string, number, number]',
      'The first element is text and the next two are numbers.', 'Tuple slots must be specified in their exact order.', [
        q('What is a valid number array type?', ['number[]','[number, string]','array<number> with lowercase a'],0,'number[] is standard typed array syntax.'),
        q('What type is slot 1 in [string, boolean]?', ['string','boolean','number'],1,'Tuple indexes start at zero.'),
        q('Which is a suitable tuple for a name and a score?', ['number[]','string[]','[string, number]'],2,'The tuple records both different slot types.'),
      ], 'code', ['[string,number,number]']),
    lesson('interfaces-objects', 'Model objects explicitly', 'Interfaces and readonly fields', 'intermediate', 12,
      'An interface describes the shape that objects must satisfy. A readonly field cannot be assigned through that typed reference. Interfaces support structural typing: what matters is the presence and types of required fields.',
      `interface Product { readonly sku: string; priceCents: number }
const product: Product = { sku: 'A', priceCents: 120 };
product.priceCents = 150;
console.log(product.sku + ':' + product.priceCents); // A:150`,
      'Predict the logged value from the valid update.', `interface Task { readonly id: string; points: number }
const task: Task = { id: 'T1', points: 4 };
task.points *= 2;
console.log(task.id + ':' + task.points);`, 'T1:8',
      'readonly applies to id, not points.', 'The ID is unchanged; mutable points doubles to eight.', [
        q('What does readonly id: string prevent?', ['Reading id','Assigning id through the typed reference','Assigning any property'],1,'readonly only prevents writing that field through this type.'),
        q('Which keyword declares a named object shape?', ['interface','typeof','let'],0,'interface gives an object structure a reusable name.'),
        q('Does readonly guarantee a deeply frozen runtime object?', ['Yes','Only in strict mode','No'],2,'readonly is a compile-time restriction, not a runtime freeze.'),
      ]),
    lesson('function-signatures', 'Define a safe function contract', 'Parameter and return types', 'intermediate', 13,
      'Function annotations describe accepted arguments and promised return type. Optional parameters may be omitted; a default initializer handles undefined. Return annotations catch accidental mismatches.',
      `function label(id: number, prefix: string = 'item'): string {
  return prefix + '-' + id;
}
console.log(label(4)); // item-4`,
      'Enter just the return annotation type for this function body.', `function hasAccess(age: number): ___ {
  return age >= 18;
}`, 'boolean',
      'A comparison returns true or false.', 'The return annotation must describe the Boolean result.', [
        q('What does function f(n: number): string promise?', ['A number result','A string result','An asynchronous result'],1,'The annotation after ) is the return type.'),
        q('If an annotated number-returning function returns true, what happens?', ['The type checker reports a mismatch','It silently converts true to 1','The annotation is widened automatically'],0,'The return expression must be assignable to number.'),
        q('What does x?: string allow in a function signature?', ['Only undefined','Only an empty string','A missing argument or a supplied string'],2,'An optional parameter can be omitted.'),
      ], 'code'),
    lesson('typeof-narrowing', 'Narrow safely before using a value', 'Type guards and unknown', 'intermediate', 14,
      'unknown is a safe top type: do not access properties or methods until evidence narrows it. typeof checks primitive runtime types. Unlike any, unknown forces the checker to ensure operations are valid.',
      `function normalize(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return value.toFixed(0);
  return 'invalid';
}
console.log(normalize(' hi ')); // hi`,
      'Predict the output of these three calls joined with commas.', `function clean(value: unknown): string {
  if (typeof value === 'string') return value.toUpperCase();
  if (typeof value === 'number') return String(value * 2);
  return 'invalid';
}
console.log([clean('a'),clean(6),clean(false)].join(','));`, 'A,12,invalid',
      'Each call takes a different type guard branch.', 'The string uppercases, the number doubles, and the Boolean uses the fallback.', [
        q('Which type forces validation before most operations?', ['any','never','unknown'],2,'unknown avoids assuming operations are safe.'),
        q('After typeof x === "string", what can you safely call on x in that branch?', ['x.trim()','x.toFixed()','x.push()'],0,'The branch narrows x to string.'),
        q('What is typeof null at runtime?', ['"null"','"object"','"undefined"'],1,'JavaScript reports null as object, so check null separately.'),
      ]),
    lesson('discriminated-unions', 'Separate possible object shapes', 'Tagged unions', 'intermediate', 15,
      'Use a common literal discriminant such as kind to describe different variants with the same field name. Checking that field narrows to the matching object shape and protects variant-specific properties.',
      `type LearningEvent = { kind: 'visit'; count: number } | { kind: 'name'; value: string };
function describe(e: LearningEvent): string {
  return e.kind === 'visit' ? String(e.count) : e.value;
}
console.log(describe({kind:'visit',count:2})); // 2`,
      'Predict the two labels joined by a pipe.', `type Payment = {kind:'cash'; cents:number} | {kind:'gift'; code:string};
function label(p: Payment): string {
  if (p.kind === 'cash') return String(p.cents);
  return p.code;
}
console.log(label({kind:'gift',code:'G7'}) + '|' + label({kind:'cash',cents:250}));`, 'G7|250',
      'The kind field determines which other property is safe.', 'Gift uses code; cash uses cents.', [
        q('What field is the discriminant in {kind:"x",value:1} | {kind:"y",label:"A"}?', ['value','kind','label'],1,'kind carries a different literal for each variant.'),
        q('Can you read value from any variant without narrowing?', ['Always','Only when value is numeric','No, unless all variants have it'],2,'Properties unique to variants require narrowing.'),
        q('What is a benefit of a tagged union?', ['The compiler checks variant-specific fields','It runs code on a server','It converts numbers to strings'],0,'A discriminant connects each variant to its known shape.'),
      ]),
    lesson('generic-functions', 'Preserve type relationships', 'Generic functions', 'intermediate', 16,
      'Generics introduce type parameters such as T. The caller determines or the compiler infers T, and that type can connect input and output. A generic can preserve a precise value type without using any.',
      `function first<T>(items: T[]): T | undefined { return items[0]; }
const value = first([4, 8]);
console.log(value); // 4`,
      'Enter the missing type parameter name for the return annotation, matching the input element type.', `function last<T>(items: T[]): ___ | undefined {
  return items[items.length - 1];
}`, 'T',
      'The return is the same unknown-at-definition element type as the input.', 'T preserves the relationship between array elements and the returned element.', [
        q('What does T mean in function first<T>(items: T[])?', ['One type parameter','A runtime variable','An array length'],0,'T is a compile-time placeholder for a type.'),
        q('What return type fits first([]) safely?', ['T only always','T | undefined','string always'],1,'An empty array can give undefined.'),
        q('Why prefer a generic over any?', ['Generics skip checking','They make a function asynchronous','They preserve type information'],2,'A generic retains the caller’s inferred or supplied type.'),
      ], 'code'),
    lesson('keyof-indexed-access', 'Read only valid fields', 'keyof and indexed access types', 'advanced', 17,
      'keyof T yields a union of permitted property keys. A generic K extends keyof T restricts callers to valid keys, and T[K] expresses the precise type of that particular value.',
      `function read<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { id: 12, active: true };
console.log(read(user, 'active')); // true`,
      'Enter the missing generic constraint, exactly as a TypeScript type expression.', `function get<T, K extends ___>(obj: T, key: K): T[K] {
  return obj[key];
}`, 'keyof T',
      'The key must name an existing field of T.', 'keyof T obtains the valid keys of T.', [
        q('What does keyof {name:string; age:number} yield?', ['string | number','"name" | "age"','"string" | "number"'],1,'keyof enumerates the declared keys.'),
        q('What does T[K] describe?', ['A function call','A length','The property type of T at K'],2,'Indexed access looks up the property type.'),
        q('What does K extends keyof T forbid?', ['A key absent from T','Any text key','All generic calls'],0,'The constraint restricts K to available keys.'),
      ], 'code'),
    lesson('utility-types', 'Derive models from existing models', 'Pick, Omit and Partial', 'advanced', 18,
      'Utility types transform object types. Pick<T, K> keeps selected properties; Omit<T, K> removes selected ones; Partial<T> makes all properties optional. They reduce duplicated declarations.',
      `interface Account { id: string; name: string; email: string }
type Summary = Pick<Account, 'id' | 'name'>;
const summary: Summary = {id:'U1',name:'Ada'};
console.log(summary.name);`,
      'Fill in the missing utility type name (no type arguments). This patch allows either, both, or neither field.', `interface Item { title: string; quantity: number }
type Patch = ___<Item>;
const patch: Patch = { quantity: 4 };`, 'Partial',
      'The fields should become optional rather than be removed.', 'Partial<Item> preserves each field type but makes the fields optional.', [
        q('Which utility keeps named fields only?', ['Partial','Omit','Pick'],2,'Pick selects a subset of the named keys.'),
        q('What does Omit<User, "password"> do?', ['Creates a type without password','Deletes the runtime user object','Makes password a number'],0,'Omit changes the type, not the runtime object.'),
        q('What does Partial<T> do?', ['Make all values strings','Make all fields optional','Make all fields immutable'],1,'Partial is useful for patch/update types.'),
      ], 'code'),
    lesson('runtime-validation', 'Check external data before trusting it', 'Runtime type predicates', 'advanced', 19,
      'Type annotations and assertions do not validate external JSON. Start with unknown, check object/non-null conditions and fields, then return a type predicate x is T. A correctly implemented predicate narrows successful values.',
      `type Product = { sku: string; cents: number };
function isProduct(x: unknown): x is Product {
  return typeof x === 'object' && x !== null && 'sku' in x && 'cents' in x &&
    typeof x.sku === 'string' && typeof x.cents === 'number';
}
console.log(isProduct({sku:'A',cents:10})); // true`,
      'Predict the number of successful validations.', `type Point = {x:number; y:number};
function isPoint(v: unknown): v is Point {
  return typeof v === 'object' && v !== null && 'x' in v && 'y' in v &&
    typeof v.x === 'number' && typeof v.y === 'number';
}
const values: unknown[] = [{x:1,y:2},{x:0,y:'2'},null,{x:9,y:0}];
console.log(values.filter(isPoint).length);`, '2',
      'Both fields must actually be numbers; zero is valid.', 'The first and last objects satisfy the predicate.', [
        q('Which operation actually validates a property at runtime?', ['as Product alone','typeof v.sku === "string"','Declaring interface Product'],1,'Runtime condition checks actual data.'),
        q('Why check v !== null after typeof v === "object"?', ['Arrays become numbers','Objects are readonly','typeof null also returns "object"'],2,'Null must be excluded before property access.'),
        q('What does x is Point in a return type describe?', ['A type predicate','An assignment','A constructor'],0,'A true result narrows x to Point for the checker.'),
      ]),
    lesson('result-unions', 'Return predictable success and error states', 'Generic results and exhaustive switching', 'advanced', 20,
      'A tagged Result<T> makes success and failure explicit. Switch on its discriminant to safely access value or error. The never type represents an impossible remaining variant, useful for catching missing branches in a strict exhaustive switch.',
      `type Result<T> = {ok:true; value:T} | {ok:false; error:string};
function describe(r: Result<number>): string {
  return r.ok ? String(r.value) : r.error;
}
console.log(describe({ok:false,error:'invalid'}));`,
      'Enter the type to annotate the unreachable fallback in an exhaustive switch.', `type Mode = 'read' | 'write';
function describe(mode: Mode): number {
  switch (mode) {
    case 'read': return 1;
    case 'write': return 2;
    default: { const unreachable: ___ = mode; return unreachable; }
  }
}`, 'never',
      'With every literal handled, no possible Mode value remains.', 'never is the type of an impossible value; adding a new unhandled variant makes this assignment fail.', [
        q('Why use a tagged result union?', ['To hide errors','To make all results strings','To distinguish success values from errors'],2,'Callers can safely handle both outcomes.'),
        q('Which type indicates an impossible value after exhaustive narrowing?', ['never','unknown','any'],0,'never has no possible values.'),
        q('In {ok:true,value:T}|{ok:false,error:string}, which field is safe when ok is false?', ['value','error','Both always'],1,'The false tag narrows to the failure shape.'),
      ], 'code'),
    lesson('typed-processing', 'Build a typed immutable data pipeline', 'Typed records, transformations and edge cases', 'advanced', 22,
      'Combine input guards with a well-defined domain model. Maps can track each key once; transforming their values into a fresh sorted array avoids mutation. Test invalid data, empty input, duplicate IDs, and normal progressions.',
      `interface Task { id:string; active:boolean }
function activeIds(tasks: readonly Task[]): string[] {
  return tasks.filter(t => t.active).map(t => t.id).sort();
}
console.log(activeIds([{id:'B',active:true},{id:'A',active:true}]).join(','));`,
      'Predict the report from this typed event-processing function.', `type ListEvent = {kind:'add'; id:string} | {kind:'remove'; id:string};
function remaining(events: readonly ListEvent[]): string[] {
  const ids = new Set<string>();
  for (const event of events) {
    if (event.kind === 'add') ids.add(event.id); else ids.delete(event.id);
  }
  return [...ids].sort();
}
console.log(remaining([{kind:'add',id:'B'},{kind:'add',id:'B'},{kind:'add',id:'A'},{kind:'remove',id:'B'}]).join(','));`, 'A',
      'A Set keeps B only once; removing it leaves A.', 'Duplicate addition does not duplicate B, and the removal removes it completely.', [
        q('Which declares an array that a function should not mutate?', ['readonly Task[]','Task | undefined','Partial<Task>'],0,'The array view disallows mutations through that reference.'),
        q('What is a good boundary test for external event data?', ['Only one valid sample','Null or malformed fields','Only UI screenshots'],1,'Invalid external shapes verify that guards actually protect the logic.'),
        q('If each event can be one of two types, what helps branch safely?', ['Use any everywhere','Assume the first shape','A discriminated union'],2,'A tagged union connects the tag with each variant-specific field.'),
      ]),
  ],
  capstone: {
    title: 'Build a typed support-ticket event report',
    description: 'Implement a synchronous pure TypeScript function solve(input: unknown): Report. Input is an array of unknown ticket events. A valid open event is {kind:"open",id:string,priority:"normal"|"high"}; a valid close event is {kind:"close",id:string}. Process events in their given order, validate external input before using it, and produce a summary report.',
    mode: 'typescript',
    starter: `type Priority = 'normal' | 'high';
type TicketEvent = { kind: 'open'; id: string; priority: Priority } | { kind: 'close'; id: string };
type Report = { openCount: number; closedCount: number; invalidCount: number; highPriorityOpenIds: string[] };

function solve(input: unknown): Report {
  // Narrow external values, build a Map of ticket state, handle both event kinds,
  // then return counts and sorted open high-priority IDs.
  return { openCount: 0, closedCount: 0, invalidCount: 0, highPriorityOpenIds: [] };
}`,
    requirements: [
      'Use unknown input and explicit validation; non-array input is an empty event list.',
      'An event must be a non-null object, a valid kind, and a string ID nonempty after trimming. Normalize IDs by trimming only; case is meaningful.',
      'For an open event, priority must be exactly "normal" or "high". A close event needs no priority. Invalid rows increment invalidCount.',
      'An open event creates a ticket only when its ID has never appeared; duplicate or previously closed ID increments invalidCount. A close event closes an existing open ticket; unknown or already closed ID increments invalidCount.',
      'Return exactly { openCount, closedCount, invalidCount, highPriorityOpenIds } where the IDs are lexically sorted and include only currently open high-priority tickets.',
      'Use typed data structures and explicit return shape. Do not mutate input, import libraries, access the DOM, log results, or execute asynchronous work.',
    ],
    cases: [
      { label: 'Process mixed events', input: '[{kind:"open",id:" z ",priority:"high"},{kind:"open",id:"A",priority:"normal"},{kind:"open",id:"B",priority:"high"},{kind:"close",id:"A"}]',
        expectedOutput:'{"openCount":2,"closedCount":1,"invalidCount":0,"highPriorityOpenIds":["B","z"]}',
        args:[[{kind:'open',id:' z ',priority:'high'},{kind:'open',id:'A',priority:'normal'},{kind:'open',id:'B',priority:'high'},{kind:'close',id:'A'}]],
        expectedValue:{openCount:2,closedCount:1,invalidCount:0,highPriorityOpenIds:['B','z']} },
      { label: 'Reject invalid and duplicate events', input: '[null,{kind:"open",id:"",priority:"normal"},{kind:"open",id:"T",priority:"urgent"},{kind:"open",id:"T",priority:"high"},{kind:"open",id:" T ",priority:"normal"},{kind:"close",id:"other"}]',
        expectedOutput:'{"openCount":1,"closedCount":0,"invalidCount":5,"highPriorityOpenIds":["T"]}',
        args:[[null,{kind:'open',id:'',priority:'normal'},{kind:'open',id:'T',priority:'urgent'},{kind:'open',id:'T',priority:'high'},{kind:'open',id:' T ',priority:'normal'},{kind:'close',id:'other'}]],
        expectedValue:{openCount:1,closedCount:0,invalidCount:5,highPriorityOpenIds:['T']} },
      { label: 'Close then reject reopening', input: '[{kind:"open",id:"X",priority:"high"},{kind:"close",id:"X"},{kind:"close",id:"X"},{kind:"open",id:"X",priority:"normal"}]',
        expectedOutput:'{"openCount":0,"closedCount":1,"invalidCount":2,"highPriorityOpenIds":[]}',
        args:[[{kind:'open',id:'X',priority:'high'},{kind:'close',id:'X'},{kind:'close',id:'X'},{kind:'open',id:'X',priority:'normal'}]],
        expectedValue:{openCount:0,closedCount:1,invalidCount:2,highPriorityOpenIds:[]} },
      { label: 'Case-sensitive IDs and output ordering', input: '[{kind:"open",id:"b",priority:"high"},{kind:"open",id:"B",priority:"high"},{kind:"open",id:"a",priority:"normal"}]',
        expectedOutput:'{"openCount":3,"closedCount":0,"invalidCount":0,"highPriorityOpenIds":["B","b"]}',
        args:[[{kind:'open',id:'b',priority:'high'},{kind:'open',id:'B',priority:'high'},{kind:'open',id:'a',priority:'normal'}]],
        expectedValue:{openCount:3,closedCount:0,invalidCount:0,highPriorityOpenIds:['B','b']} },
      { label: 'Non-array input', input:'{"kind":"close","id":"A"}', expectedOutput:'{"openCount":0,"closedCount":0,"invalidCount":0,"highPriorityOpenIds":[]}',
        args:[{kind:'close',id:'A'}], expectedValue:{openCount:0,closedCount:0,invalidCount:0,highPriorityOpenIds:[]} },
    ],
    hint: 'Start with Array.isArray, validate event shape with guards, and use a Map<string, TicketState> where state includes priority and an open/closed status. Process each event once, then count and sort.',
  },
};
