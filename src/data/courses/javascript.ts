import type { Course, CourseLesson, CourseLevel, CourseQuizQuestion } from './types';

const q = (question: string, options: string[], answerIndex: number, explanation: string): CourseQuizQuestion =>
  ({ question, options, answerIndex, explanation });
const lesson = (id: string, title: string, concept: string, level: CourseLevel, minutes: number,
  explanation: string, example: string, prompt: string, starter: string, output: string, hint: string,
  feedback: string, quiz: CourseQuizQuestion[]): CourseLesson =>
  ({ id, title, concept, level, minutes, explanation, example,
    exercise: { prompt, starter, answerKind: 'output', acceptedAnswers: [output], hint, explanation: feedback }, quiz });

export const javascriptCourse: Course = {
  languageId: 'javascript',
  title: 'JavaScript: from values to working programs',
  description: 'Learn the language that powers the web: write expressions, work with data, build reusable functions, and create a tested shopping-cart summary.',
  lessons: [
    lesson('variables-arithmetic', 'Track a changing value', 'Variables and arithmetic', 'beginner', 6,
      'A let binding can be reassigned; const prevents reassignment. Numbers support arithmetic. Multiplication happens before addition unless parentheses change the order.',
      `let lives = 3;
lives = lives - 1;
const bonus = 2;
console.log(lives + bonus * 2); // 6`,
      'Predict the single number logged by this program.', `let coins = 8;
coins += 4;
const price = 3;
console.log(coins - price * 2);`, '6',
      'First add 4, then multiply 3 by 2, then subtract.', 'The updated coin balance is 12, and 12 − 6 is 6.', [
        q('Which binding may be reassigned?', ['const only','let','Neither'],1,'let permits reassignment.'),
        q('What is 4 + 2 * 3?', ['18','10','12'],1,'Multiplication is evaluated first.'),
        q('What does x += 2 mean?', ['Replace x with 2','Compare x with 2','Assign x + 2 to x'],2,'It reads the current value, adds 2, and assigns the result.'),
      ]),
    lesson('strings-templates', 'Make useful messages', 'Strings and templates', 'beginner', 7,
      'Strings store text. Use backticks for a template literal and interpolate expressions with ${...}. trim removes leading and trailing whitespace; toUpperCase gives a new string.',
      `const name = '  Alex  ';
console.log(\`Hello, \${name.trim()}!\`); // Hello, Alex!`,
      'Predict the exact text printed, including its punctuation.', `const item = '  book  ';
const count = 3;
console.log(\`\${item.trim().toUpperCase()}: \${count + 1}\`);`, 'BOOK: 4',
      'trim first, capitalize the cleaned string, and evaluate the expression inside braces.', 'The cleaned uppercase item is BOOK; the computed count is 4.', [
        q('Which delimiter enables template interpolation?', ['Single quote','Backtick','Double quote'],1,'Template literals use backticks.'),
        q('What does "  x ".trim() return?', ['"x"','"  x"','"X"'],0,'trim removes whitespace only at both ends.'),
        q('Does toUpperCase modify its original string?', ['Yes','Only when const is used','No'],2,'Strings are immutable; the method returns a new string.'),
      ]),
    lesson('boolean-comparisons', 'Express a rule', 'Booleans and comparisons', 'beginner', 7,
      'Comparisons produce true or false. Strict equality (===) does not convert operand types. Combine decisions with && (both), || (either), and ! (negation).',
      `const age = 20;
const hasPass = false;
console.log(age >= 18 && !hasPass); // true`,
      'What Boolean is printed?', `const score = 72;
const submitted = true;
console.log(score >= 70 && submitted && score !== '72');`, 'true',
      'Number 72 and string "72" are different under strict comparison.', 'All three conditions are true, so && returns true here.', [
        q('What is 4 === "4"?', ['true','false','4'],1,'The values have different types.'),
        q('Which expression means both a and b are true?', ['a || b','!a','a && b'],2,'&& combines both conditions.'),
        q('What is !false?', ['true','false','undefined'],0,'! reverses a Boolean.'),
      ]),
    lesson('condition-branches', 'Choose the right branch', 'if, else if, and ternaries', 'beginner', 8,
      'An if chain executes the first branch whose condition is truthy. else handles remaining cases. Order rules from most specific to general. Use a ternary for a small value choice.',
      `const temperature = 33;
let message;
if (temperature >= 30) message = 'hot';
else if (temperature >= 20) message = 'warm';
else message = 'cool';
console.log(message); // hot`,
      'Predict the output when the score is exactly 80.', `const score = 80;
if (score >= 90) console.log('Gold');
else if (score >= 80) console.log('Silver');
else console.log('Bronze');`, 'Silver',
      'The second condition includes exactly 80 and follows the failed first condition.', 'The first condition is false; the second is true, so only Silver prints.', [
        q('If an if condition is false, what may run next?', ['A matching else if or else','Always the if body','Every branch'],0,'Control moves to the next branch.'),
        q('What does x >= 10 include?', ['Only values greater than 10','10 and larger values','Only 10'],1,'>= includes equality.'),
        q('What is true ? "yes" : "no"?', ['no','true','yes'],2,'The ternary chooses the first value when true.'),
      ]),
    lesson('loops-counter', 'Repeat useful steps', 'for and while loops', 'beginner', 9,
      'A for loop initializes a counter, checks a condition, performs its body, then updates the counter. A while loop repeats as long as its condition is true. Ensure progress towards stopping.',
      `let total = 0;
for (let i = 1; i <= 4; i++) total += i;
console.log(total); // 10`,
      'Predict the total: start at zero and add each value produced by the loop.', `let total = 0;
for (let i = 2; i < 9; i += 2) total += i;
console.log(total);`, '20',
      'List the values of i: 2, 4, 6, 8.', 'Adding 2 + 4 + 6 + 8 yields 20.', [
        q('What does i++ do?', ['Subtract one','Increment by one','Stop the loop'],1,'It increases i by 1.'),
        q('How many iterations for i = 0; i < 3; i++?', ['2','4','3'],2,'i takes values 0, 1, 2.'),
        q('Which change prevents a while loop from running forever?', ['Update data so its condition eventually becomes false','Declare every value const','Add console.log only'],0,'The condition needs a way to become false.'),
      ]),
    lesson('arrays-index', 'Manage a list of items', 'Arrays, indexing and mutation', 'intermediate', 10,
      'Arrays hold ordered values. Indexes start at 0. push appends, pop removes the last value, and length reports count. slice creates a new shallow array instead of mutating the original.',
      `const colors = ['red','blue'];
colors.push('green');
console.log(colors[2]); // green`,
      'Predict the single line printed after updating the array.', `const steps = ['start','middle','finish'];
steps.pop();
steps.push('review','done');
console.log(steps.length + ':' + steps[2]);`, '4:review',
      'pop removes only finish; push adds two elements.', 'The new list is start, middle, review, done, so length is four and index 2 is review.', [
        q('What index selects the first array element?', ['1','0','-1'],1,'Arrays are zero-indexed.'),
        q('Which method returns a shallow copy?', ['push','pop','slice'],2,'slice can copy a portion or the whole array.'),
        q('What does [].length equal?', ['0','1','undefined'],0,'An empty array has zero elements.'),
      ]),
    lesson('functions-return', 'Build reusable calculations', 'Parameters, defaults and return', 'intermediate', 12,
      'A function packages reusable behavior. Parameters receive arguments each time a function is called. return sends its result back immediately. Default values apply when an argument is omitted or undefined.',
      `function area(width, height = 2) {
  return width * height;
}
console.log(area(3)); // 6`,
      'What number does the following pair of function calls log?', `function fee(amount, rate = 2) {
  return amount * rate + 1;
}
console.log(fee(4) + fee(3, 4));`, '22',
      'fee(4) uses rate 2; fee(3, 4) uses rate 4.', 'fee returns 9 and 13, which add to 22.', [
        q('What does return provide?', ['An output value to the caller','A new parameter name','A printed message automatically'],0,'Return supplies a function result, distinct from logging.'),
        q('When does a default parameter apply?', ['Whenever the value is zero','When omitted or undefined','Whenever false is passed'],1,'Defaults are not activated by zero or false.'),
        q('What does a function with no explicit return give?', ['null','0','undefined'],2,'JavaScript functions implicitly return undefined.'),
      ]),
    lesson('objects-destructure', 'Describe an entity', 'Objects and destructuring', 'intermediate', 12,
      'Objects group named properties. Dot notation reads known keys, bracket notation reads computed keys, and destructuring extracts properties into variables. Spread makes a shallow copy.',
      `const player = { name: 'Sam', hp: 10 };
const { name, hp } = player;
const next = { ...player, hp: hp - 2 };
console.log(next.name + ':' + next.hp); // Sam:8`,
      'Predict the printed identifier and quantity.', `const product = { sku: 'A1', quantity: 2 };
const field = 'quantity';
const copy = { ...product, [field]: 5 };
console.log(product.quantity + ':' + copy.sku + ':' + copy.quantity);`, '2:A1:5',
      'The spread creates a separate object and overrides its computed property.', 'The original quantity remains 2; the copy retains A1 and gets quantity 5.', [
        q('How do you read a key stored in variable k?', ['obj.k','obj[k]','obj(k)'],1,'Bracket notation evaluates k.'),
        q('What is { ...obj }?', ['A shallow copy','An array','A permanent lock'],0,'Spread copies own enumerable properties into a new object.'),
        q('What does const { id } = item extract?', ['The position of item in a list','Every item property','item.id into a variable named id'],2,'Object destructuring finds the named property.'),
      ]),
    lesson('map-filter', 'Transform a collection', 'Array map and filter', 'intermediate', 13,
      'filter keeps items satisfying a predicate; map builds a new array by transforming every item. Both return new arrays and are useful for readable data pipelines.',
      `const numbers = [1, 2, 3, 4];
const squares = numbers.filter(n => n % 2 === 0).map(n => n * n);
console.log(squares.join(',')); // 4,16`,
      'Predict the comma-separated result from the product pipeline.', `const cart = [{qty:1,price:4},{qty:3,price:2},{qty:2,price:5}];
console.log(cart.filter(x => x.qty > 1).map(x => x.qty * x.price).join(','));`, '6,10',
      'Keep the second and third rows, then multiply quantities by prices.', 'The retained results are 3 × 2 and 2 × 5, in original order.', [
        q('Which method keeps only matching elements?', ['map','filter','sort'],1,'filter applies a Boolean predicate.'),
        q('What is [1,2].map(n => n + 1)?', ['[1,2]','3','[2,3]'],2,'Each input element becomes an output element.'),
        q('If no items match filter, what is the result?', ['[]','undefined','An exception'],0,'filter returns an empty array.'),
      ]),
    lesson('reduce-aggregation', 'Combine many values', 'Array reduce and accumulators', 'intermediate', 14,
      'reduce combines elements into an accumulator and returns one value. Supply a starting value to define the accumulator type and handle empty input. Always return the updated accumulator.',
      `const prices = [200, 300, 150];
const total = prices.reduce((sum, n) => sum + n, 0);
console.log(total); // 650`,
      'Predict the total cents calculated for this cart.', `const cart = [{qty:2, price:150}, {qty:1, price:500}];
const total = cart.reduce((sum, row) => sum + row.qty * row.price, 0);
console.log(total);`, '800',
      'Multiply quantity by unit price before adding each line.', 'The accumulator starts at zero, then becomes 300, then 800.', [
        q('What is [].reduce((a,b) => a+b, 0)?', ['Error','undefined','0'],2,'With an initial value, an empty array returns it.'),
        q('Which parameter is carried into the next step?', ['Accumulator','Array index only','Array length'],0,'The returned accumulator becomes the first argument next time.'),
        q('Why represent currency in integer cents?', ['It changes dollar symbols','It avoids common decimal rounding errors','It sorts text automatically'],1,'Integers provide exact arithmetic for ordinary cent amounts.'),
      ]),
    lesson('validate-input', 'Reject bad data before using it', 'Type and numeric validation', 'advanced', 14,
      'Untrusted values can have unexpected types. Check typeof for primitives, Array.isArray for arrays, and Number.isInteger for whole numbers. Avoid coercion: Number.isInteger("3") is false. Guard before arithmetic.',
      `function validQty(n) {
  return Number.isInteger(n) && n > 0;
}
console.log(validQty(2), validQty('2')); // true false`,
      'Predict the number of retained values.', `const values = [3, '3', -1, 2.5, 0, 7];
const valid = values.filter(x => Number.isInteger(x) && x > 0);
console.log(valid.length);`, '2',
      'Keep only positive whole JavaScript numbers.', 'Only 3 and 7 satisfy both checks.', [
        q('Which condition validates a positive integer?', ['Number.isInteger(x) && x > 0','typeof x === "string"','x >= 0 alone'],0,'Both integrality and positivity are required.'),
        q('What is Number.isInteger("4")?', ['true','false','4'],1,'It does not coerce a string to a number.'),
        q('How do you safely check that a value is an array?', ['typeof x === "array"','x.length > 0','Array.isArray(x)'],2,'Array.isArray distinguishes arrays from other values.'),
      ]),
    lesson('copy-sort', 'Sort without corrupting the input', 'Immutable sorting and comparators', 'advanced', 15,
      'Array.sort mutates the original and defaults to text ordering. Copy first with slice or spread, then pass a comparator returning a negative, zero, or positive number. A numeric comparator is a - b.',
      `const input = [10, 2, 5];
const ordered = [...input].sort((a,b) => a-b);
console.log(ordered.join(',')); // 2,5,10`,
      'Predict the original array followed by the sorted copy.', `const input = [9, 20, 3];
const ordered = [...input].sort((a,b) => b-a);
console.log(input.join(',') + '|' + ordered.join(','));`, '9,20,3|20,9,3',
      'Spread copies, then b - a sorts highest first.', 'The source stays 9,20,3; the copy is 20,9,3.', [
        q('Which operation mutates an array?', ['arr.slice()','arr.sort()','[...arr]'],1,'sort reorders its receiving array.'),
        q('Which numeric comparator puts small values first?', ['(a,b) => b-a','(a,b) => 0','(a,b) => a-b'],2,'A negative value places a before b.'),
        q('Why copy the array before sorting?', ['Prevent changing caller-owned order','Prevent numbers from being sorted','Convert each value to a string'],0,'A copied array has independent ordering.'),
      ]),
    lesson('unique-data', 'Deduplicate values reliably', 'Set and canonical keys', 'advanced', 15,
      'A Set stores each value once. Normalize text into a consistent key before storing it to treat variations of the same label as one. For complex records, store a stable key rather than object references.',
      `const tags = [' a ', 'A', 'b'];
const unique = [...new Set(tags.map(x => x.trim().toUpperCase()))];
console.log(unique.join(',')); // A,B`,
      'Predict the unique normalized SKU values in first-occurrence order.', `const raw = [' pen ','PEN','Book','pen','book ', 'Tape'];
console.log([...new Set(raw.map(s => s.trim().toUpperCase()))].join(','));`, 'PEN,BOOK,TAPE',
      'Normalize each string before constructing the Set.', 'All pen variants become PEN and book variants BOOK; Tape becomes TAPE.', [
        q('What does new Set([1,1,2]).size equal?', ['3','1','2'],2,'A Set stores each distinct primitive once.'),
        q('Which normalization makes " a " and "A" equal?', ['Trim and uppercase','Add an extra space','Use string length'],0,'Trimming and uppercasing produce the same key A.'),
        q('Do separate {id:1} object literals deduplicate in a Set automatically?', ['Yes','No','Only with const'],1,'Objects are compared by reference, not their contents.'),
      ]),
    lesson('map-grouping', 'Group related records by key', 'Map and object aggregation', 'advanced', 17,
      'Map is a key-value collection suited to grouping records. get reads a group, set writes it, and entries provides key-value pairs. Use ?? for a default only when a value is null or undefined.',
      `const groups = new Map();
for (const tag of ['A','B','A']) {
  groups.set(tag, (groups.get(tag) ?? 0) + 1);
}
console.log(groups.get('A')); // 2`,
      'Predict the final quantity stored for B.', `const rows = [{key:'A',qty:2},{key:'B',qty:3},{key:'A',qty:1},{key:'B',qty:4}];
const totals = new Map();
for (const row of rows) totals.set(row.key, (totals.get(row.key) ?? 0) + row.qty);
console.log(totals.get('B'));`, '7',
      'Only add rows grouped under B.', 'The B accumulator starts at 0, then becomes 3 and 7.', [
        q('Which method reads a Map value?', ['get','push','findIndex'],0,'get accepts a key.'),
        q('What does undefined ?? 0 return?', ['undefined','0','null'],1,'The fallback is used for null or undefined.'),
        q('How can you list the keys and values of a Map?', ['map.toUpperCase()','map.length','[...map.entries()]'],2,'entries produces key-value pairs.'),
      ]),
    lesson('pure-pipelines', 'Test a complete data pipeline', 'Pure functions and boundary cases', 'advanced', 19,
      'A pure calculation returns results from arguments without editing external state or mutating its inputs. Separate validation, transformation, and aggregation. Test normal, empty, repeated, and malformed inputs.',
      `function totalPositive(values) {
  return values.filter(v => Number.isInteger(v) && v > 0).reduce((a,b) => a+b, 0);
}
console.log(totalPositive([1,2,-5])); // 3`,
      'Predict the three test outputs separated by commas.', `function averagePositive(xs) {
  const good = xs.filter(n => Number.isInteger(n) && n > 0);
  return good.length ? good.reduce((s,n) => s+n,0) / good.length : 0;
}
console.log([averagePositive([2,4]),averagePositive([-1,'3']),averagePositive([2,2,5])].join(','));`, '3,0,3',
      'The second case has no valid numbers; the third sums to nine over three items.', 'Average 3, then fallback 0, then average 3.', [
        q('Which input most directly tests an empty collection?', ['[]','[1]','[0,0]'],0,'An empty array exposes assumptions about having at least one item.'),
        q('What is a pure function?', ['A function that must log','One whose result depends on inputs, without side effects','One that edits its input'],1,'Pure functions are predictable and avoid side effects.'),
        q('Why test repeated keys?', ['To make tests longer','To skip all validation','To verify groups accumulate instead of overwriting'],2,'Duplicate keys often reveal grouping defects.'),
      ]),
  ],
  capstone: {
    title: 'Build a robust shopping-cart summary',
    description: 'Write a pure synchronous solve(input) function. Input is an array of records with sku (string), qty (positive integer), and priceCents (nonnegative integer). Clean and normalize each SKU, reject invalid rows, aggregate duplicate keys, and return a JSON report of cart totals and per-SKU totals.',
    mode: 'javascript',
    starter: `function solve(input) {
  // Return { totalUnits, totalCents, items }.
  // items: [{ sku, units, cents }] sorted by sku.
  // Do not mutate input; skip invalid rows.
  return { totalUnits: 0, totalCents: 0, items: [] };
}`,
    requirements: [
      'Treat non-array inputs as an empty cart; ignore null or non-object rows.',
      'Trim and uppercase each nonempty string SKU. It is invalid if empty after trimming.',
      'Accept only Number.isInteger(qty) with qty > 0 and Number.isInteger(priceCents) with priceCents >= 0. Do not coerce strings.',
      'Group duplicate normalized SKUs into total units and line revenue in integer cents.',
      'Return exactly { totalUnits, totalCents, items } where each item has { sku, units, cents } and items are sorted by SKU in ascending lexical order.',
      'Do not mutate input or rely on DOM, imports, randomness, asynchronous work, or logging.',
    ],
    cases: [
      { label: 'Combine duplicate SKUs and sort', input: '[{sku:"b",qty:2,priceCents:150},{sku:" A ",qty:1,priceCents:500},{sku:"a",qty:3,priceCents:100}]',
        expectedOutput: '{"totalUnits":6,"totalCents":1100,"items":[{"sku":"A","units":4,"cents":800},{"sku":"B","units":2,"cents":300}]}',
        args: [[{sku:'b',qty:2,priceCents:150},{sku:' A ',qty:1,priceCents:500},{sku:'a',qty:3,priceCents:100}]], expectedValue: {totalUnits:6,totalCents:1100,items:[{sku:'A',units:4,cents:800},{sku:'B',units:2,cents:300}]} },
      { label: 'Ignore malformed rows', input: '[null,{sku:" ",qty:2,priceCents:100},{sku:"X",qty:"2",priceCents:50},{sku:"Y",qty:0,priceCents:10},{sku:"ok",qty:2,priceCents:30}]',
        expectedOutput: '{"totalUnits":2,"totalCents":60,"items":[{"sku":"OK","units":2,"cents":60}]}',
        args: [[null,{sku:' ',qty:2,priceCents:100},{sku:'X',qty:'2',priceCents:50},{sku:'Y',qty:0,priceCents:10},{sku:'ok',qty:2,priceCents:30}]], expectedValue: {totalUnits:2,totalCents:60,items:[{sku:'OK',units:2,cents:60}]} },
      { label: 'Empty cart', input: '[]', expectedOutput: '{"totalUnits":0,"totalCents":0,"items":[]}', args: [[]], expectedValue: {totalUnits:0,totalCents:0,items:[]} },
      { label: 'Free item and negative price', input: '[{sku:"gift",qty:3,priceCents:0},{sku:"bad",qty:1,priceCents:-100},{sku:"q",qty:1.5,priceCents:12}]',
        expectedOutput: '{"totalUnits":3,"totalCents":0,"items":[{"sku":"GIFT","units":3,"cents":0}]}',
        args: [[{sku:'gift',qty:3,priceCents:0},{sku:'bad',qty:1,priceCents:-100},{sku:'q',qty:1.5,priceCents:12}]], expectedValue: {totalUnits:3,totalCents:0,items:[{sku:'GIFT',units:3,cents:0}]} },
      { label: 'Non-array input', input: 'null', expectedOutput: '{"totalUnits":0,"totalCents":0,"items":[]}', args: [null], expectedValue: {totalUnits:0,totalCents:0,items:[]} },
    ],
    hint: 'Guard Array.isArray first. For valid rows use a Map from normalized SKU to a fresh record, and get(key) ?? initialTotals. Sum the totals, then sort a new array of grouped records by SKU.',
  },
};
