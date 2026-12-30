import type { Course, CourseLesson, CourseLevel, CourseExercise, CourseQuizQuestion } from './types';

type Q = [string, string[], number, string];
type E = [CourseExercise['answerKind'], string, string, string[], string, string];
function lesson(id: string, title: string, concept: string, level: CourseLevel, minutes: number, explanation: string, example: string, [answerKind, prompt, starter, acceptedAnswers, hint, feedback]: E, questions: Q[]): CourseLesson {
  return { id, title, concept, level, minutes, explanation, example,
    exercise: { answerKind, prompt, starter, acceptedAnswers, hint, explanation: feedback },
    quiz: questions.map(([question, options, answerIndex, why]): CourseQuizQuestion => ({ question, options, answerIndex, explanation: why })) };
}

export const rustCourse: Course = {
  languageId: 'rust',
  title: 'Rust: ownership-first systems programming',
  description: 'Learn Rust control flow, ownership and borrowing, safe collections, expressive types, explicit error handling, and iterator-driven data processing.',
  lessons: [
    lesson('rust-hello', 'Your first Rust program', 'fn main, println! and interpolation', 'beginner', 6,
      'Rust programs begin in fn main. The println! macro accepts a format string; braces format the values that follow. Cargo can create, build and run a Rust package. Rust’s compiler checks types before execution.',
      `fn main() {
    let language = "Rust";
    println!("Hello, {}!", language);
}`,
      ['output', 'Predict the exact output.', 'fn main() { println!("{} + {} = {}", 2, 3, 2 + 3); }', ['2 + 3 = 5'], 'The three placeholders are filled left-to-right.', 'The formatted expression prints the evaluated sum, not its source code.'],
      [
        ['Which function is a binary program entry point?', ['fn main()', 'fn start_rust()', 'class Main'], 0, 'A Rust binary starts at its main function.'],
        ['Why does println! include an exclamation mark?', ['It is a warning', 'It is a macro invocation', 'It indicates a pointer'], 1, 'The macro expands formatted printing at compile time.'],
        ['Which command builds and runs a Cargo binary?', ['cargo add', 'cargo fmt', 'cargo run'], 2, 'cargo run compiles the package and executes its binary.'],
      ]),
    lesson('rust-bindings', 'Bind values and change them deliberately', 'let, mut, shadowing and scalar types', 'beginner', 7,
      'let declares an immutable binding by default. let mut allows reassignment of the same binding. Shadowing with another let introduces a new binding. Type annotations such as i32 clarify what kind of number is needed.',
      `fn main() {
    let mut score: i32 = 4;
    score += 2;
    let score = score * 3;
    println!("{}", score);
}`,
      ['output', 'Predict the value of the final binding.', 'let mut n = 3;\nn += 5;\nlet n = n - 2;\nprintln!("{}", n);', ['6'], 'The final let shadows the previous value of eight.', 'Reassignment produces eight; the shadowed binding becomes six.'],
      [
        ['Are let bindings mutable by default?', ['Yes', 'No', 'Only if named value'], 1, 'Mutation requires mut for an ordinary binding.'],
        ['What does shadowing do?', ['Deletes all memory', 'Converts every value into text', 'Creates a new binding with the same name'], 2, 'A new let can shadow an earlier binding.'],
        ['Which declares a mutable integer?', ['let mut n: i32 = 3;', 'const n = 3;', 'let n: i32 = 3;'], 0, 'mut permits reassignment.'],
      ]),
    lesson('rust-arithmetic', 'Calculate with explicit numeric types', 'Integer division, remainder, casts and checked arithmetic', 'beginner', 8,
      'Rust makes numeric conversions explicit. Integer division truncates toward zero, and % yields the remainder. as converts scalar numeric types; use checked_add to detect arithmetic overflow without panicking. A checked operation returns Some(value) or None.',
      `fn main() {
    let n = 11_i32;
    println!("{} {} {:.2}", n / 4, n % 4, n as f64 / 4.0);
}`,
      ['output', 'Predict the three values as printed.', 'let n = 9_i32;\nprintln!("{} {} {:.1}", n / 2, n % 2, n as f64 / 2.0);', ['4 1 4.5'], 'Integer quotient and remainder differ from floating-point division.', 'Nine divided by two truncates to four with remainder one; the cast yields 4.5.'],
      [
        ['What is 7_i32 / 2?', ['3.5', '3', '4'], 1, 'An integer quotient truncates.'],
        ['What expression converts an i32 to f64?', ['n as f64', 'n => f64', 'f64::new_unchecked(n)'], 0, 'as is the scalar conversion operator.'],
        ['What does an overflowing checked_add return?', ['An unbounded integer', 'Always zero', 'None'], 2, 'checked_add reports overflow explicitly through an Option.'],
      ]),
    lesson('rust-branches', 'Choose values with expressions', 'if/else and match', 'beginner', 9,
      'if and match can be expressions that produce values. Every alternative must produce a compatible type. match is exhaustive; _ catches otherwise unlisted cases. Guards can refine a match arm.',
      `fn main() {
    let score = 82;
    let grade = match score {
        90..=100 => "A",
        70..=89 => "B",
        _ => "C",
    };
    println!("{}", grade);
}`,
      ['output', 'What does the expression print for n = 10?', 'let n=10;\nlet label=if n>10 { "large" } else if n==10 { "edge" } else { "small" };\nprintln!("{}", label);', ['edge'], 'Exactly ten is not greater than ten.', 'The second conditional branch produces the string edge.'],
      [
        ['Must match cover every possible case?', ['Yes', 'No', 'Only in fn main'], 0, 'Rust enforces exhaustive match expressions.'],
        ['What does 1..=3 include?', ['1 and 2 only', '1, 2 and 3', '3 only'], 1, 'The = marks an inclusive range end.'],
        ['What is required of the values returned by if branches?', ['They must all be numbers', 'The else branch cannot produce a value', 'Types must be compatible'], 2, 'An expression has a single result type.'],
      ]),
    lesson('rust-loops', 'Loop over ranges and accumulate', 'for ranges, while, loop and break', 'beginner', 10,
      'A half-open range 0..n excludes n; 0..=n includes it. for iterates items from an iterator. while repeats while a boolean condition holds. loop repeats until break or another exit; it can even yield a value via break expression.',
      `fn main() {
    let mut sum = 0;
    for n in 1..=4 {
        sum += n;
    }
    println!("{}", sum);
}`,
      ['output', 'Predict the final total.', 'let mut total=0;\nfor n in 0..4 { total += n*n; }\nprintln!("{}", total);', ['14'], 'The range visits 0, 1, 2 and 3.', 'Their squares sum to 0+1+4+9 = 14.'],
      [
        ['Which values are in 0..3?', ['0, 1, 2, 3', '0, 1, 2', '1, 2, 3'], 1, 'The end value is excluded.'],
        ['What exits the nearest loop?', ['continue', 'let', 'break'], 2, 'break transfers control after the loop.'],
        ['What does for n in 1..=3 visit?', ['1, 2 and 3', 'Only 1 and 2', 'Only 3'], 0, 'The inclusive range includes three.'],
      ]),
    lesson('rust-functions', 'Write small typed functions', 'fn, parameters, return expressions', 'intermediate', 11,
      'A function signature describes parameter types and the result type after ->. The last expression without a semicolon is the implicit return value. A return statement can return early. Separate pure calculations from I/O to make them testable.',
      `fn square(n: i32) -> i32 {
    n * n
}
fn main() {
    println!("{}", square(5));
}`,
      ['code', 'Supply the single missing tail expression that returns the sum of a and b. Do not add a semicolon.', 'fn add(a: i32, b: i32) -> i32 {\n    // your expression\n}', ['a + b'], 'A tail expression has no trailing semicolon.', 'The expression produces the i32 function result.'],
      [
        ['Which syntax specifies the return type?', ['fn f() : i32', 'fn f() -> i32', 'fn f() => i32'], 1, 'Rust uses an arrow followed by result type.'],
        ['What does a semicolon on the tail expression do?', ['Makes it return unit instead of the expression value', 'Always returns zero', 'Makes it asynchronous'], 0, 'The semicolon turns an expression into a statement.'],
        ['Which keyword returns early?', ['break generally', 'continue', 'return'], 2, 'return exits the function with the given value.'],
      ]),
    lesson('rust-ownership', 'Understand ownership and moves', 'String ownership, move, Copy and clone', 'intermediate', 13,
      'A value has an owner and is dropped when that owner’s scope ends. Assigning an owned String to another binding moves ownership; using the old binding afterward is rejected. Copy types such as i32 copy instead. Explicit clone duplicates owned data when needed.',
      `fn main() {
    let first = String::from("Meta");
    let second = first;
    // first is no longer accessible.
    println!("{}", second);
}`,
      ['output', 'Predict the output of this valid clone example.', 'let a = String::from("go");\nlet b = a.clone();\nprintln!("{} {}", a, b);', ['go go'], 'clone creates a separate owned String.', 'Both a and b own valid text and remain accessible.'],
      [
        ['What happens to a String when assigned to another binding?', ['Ownership moves unless explicitly copied/cloned', 'Rust always deep-copies it', 'It becomes an i32'], 0, 'String does not implement Copy; move transfers ownership.'],
        ['Which example type implements Copy?', ['String', 'Vec<String>', 'i32'], 2, 'Primitive integers can be copied implicitly.'],
        ['What operation explicitly duplicates String data?', ['as', 'clone()', 'drop()'], 1, 'clone creates a separate owned allocation.'],
      ]),
    lesson('rust-borrowing', 'Borrow without giving up ownership', 'Shared &T and exclusive &mut T references', 'intermediate', 14,
      'A reference borrows an object without taking ownership. &T provides shared read-only access; &mut T enables exclusive mutation. Rust prevents overlapping mutable and shared borrows to the same value while they are active. References must not outlive their referents.',
      `fn append_mark(text: &mut String) {
    text.push('!');
}
fn length(text: &str) -> usize {
    text.len()
}
fn main() {
    let mut word = String::from("Rust");
    append_mark(&mut word);
    println!("{} {}", word, length(&word));
}`,
      ['output', 'Using append_mark above, predict the text and its ASCII byte length.', 'let mut s=String::from("hi");\nappend_mark(&mut s);\nappend_mark(&mut s);\nprintln!("{} {}", s, s.len());', ['hi!! 4'], 'The two exclusive borrows happen one after another and add two characters.', 'The owner remains s and contains four ASCII bytes.'],
      [
        ['What does &String do?', ['Clones the String', 'Borrows the String', 'Moves the String'], 1, 'A shared reference leaves ownership with the caller.'],
        ['What does &mut String allow?', ['Exclusive mutation through the reference', 'Unlimited simultaneous mutable aliases', 'Only printing'], 0, 'The borrow checker enforces exclusive access.'],
        ['Can a reference outlive the owner?', ['Yes', 'Only if mut', 'No'], 2, 'Rust rejects references that would dangle.'],
      ]),
    lesson('rust-vectors', 'Use a safe, resizable collection', 'Vec<T>, push, get and iteration', 'intermediate', 14,
      'Vec<T> owns a contiguous growable collection. push appends when the vector is mutable. get(index) safely returns Option<&T> rather than panicking for invalid indexes. A borrowed iteration such as for x in &values leaves ownership intact.',
      `fn main() {
    let mut values = vec![4, 7];
    values.push(9);
    if let Some(first) = values.get(0) {
        println!("{} {}", first, values.len());
    }
}`,
      ['output', 'Predict the output, including the fallback for the invalid index.', 'let mut v=vec![2,4];\nv.push(8);\nlet x=v.get(7).copied().unwrap_or(-1);\nprintln!("{} {}", v.len(), x);', ['3 -1'], 'get returns None for index seven, then unwrap_or returns the fallback.', 'There are three elements; accessing an invalid index safely yields -1 through the fallback.'],
      [
        ['What does v.get(out_of_bounds) return?', ['None', 'A null raw pointer', 'Always a panic'], 0, 'get returns Option and handles invalid indexes without panicking.'],
        ['Which macro creates a vector?', ['array![]', 'vec![]', 'vector.create![]'], 1, 'vec! constructs a Vec from supplied elements.'],
        ['Which iteration leaves the vector available afterward?', ['for x in v', 'std::mem::drop(v)', 'for x in &v'], 2, 'Iterating over a shared reference borrows the elements.'],
      ]),
    lesson('rust-utf8', 'Handle UTF-8 text correctly', 'String, &str, chars and byte length', 'intermediate', 15,
      'Rust strings are UTF-8. len returns bytes, which may differ from the count of Unicode scalar values returned by chars().count(). Arbitrary integer indexing is not supported because a byte index may split a code point. Prefer character iteration; &str is a borrowed text slice.',
      `fn main() {
    let text = "éa";
    println!("{} {}", text.len(), text.chars().count());
}`,
      ['output', 'Predict the byte length and Unicode scalar-value count for the following string.', 'let s="aé";\nprintln!("{} {}",s.len(),s.chars().count());', ['3 2'], 'a occupies one UTF-8 byte; é occupies two.', 'The string has three bytes and two Unicode scalar values.'],
      [
        ['What does String::len return?', ['Character width on screen', 'UTF-8 byte count', 'Number of words'], 1, 'len counts stored bytes.'],
        ['Which iterates Unicode scalar values?', ['chars()', 'bytes() only', 'index [0] generally'], 0, 'chars decodes UTF-8 scalar values.'],
        ['Why does Rust reject direct string indexing by integer?', ['Strings are always empty', 'Rust cannot print strings', 'An arbitrary byte can be part of a multi-byte character'], 2, 'Direct indexing could violate UTF-8 character boundaries.'],
      ]),
    lesson('rust-data-types', 'Model domain states with structs and enums', 'Struct fields, enum variants and exhaustive matches', 'advanced', 16,
      'A struct holds related named fields; an enum represents one of several typed variants. Use match to handle every state. An enum variant may carry different data, preventing invalid combinations that would otherwise need flags and sentinel values.',
      `struct Task { title: String, done: bool }
enum State { Pending, Finished(u32) }
fn describe(state: State) -> String {
    match state {
        State::Pending => String::from("pending"),
        State::Finished(n) => format!("finished {n}"),
    }
}
fn main() {
    let task = Task { title: String::from("build"), done: true };
    if task.done { println!("{} {}", task.title, describe(State::Finished(3))); }
}`,
      ['output', 'Using the State and describe definitions above, predict both lines.', 'println!("{}", describe(State::Pending));\nprintln!("{}", describe(State::Finished(4)));', ['pending\nfinished 4'], 'The Finished variant carries a number; Pending does not.', 'The exhaustive match produces two appropriate descriptions.'],
      [
        ['Which is a named struct field initializer?', ['Task { title: String::from("x"), done: false }', 'Task("x") only', 'new Task("x", false)'], 0, 'A named-field struct literal uses braces and field names.'],
        ['What is State::Finished(3)?', ['A method call on a reference', 'An enum variant with payload 3', 'A mutable borrow'], 1, 'Enum variants can hold associated data.'],
        ['Why use an enum to represent state?', ['It disables type checks', 'It automatically executes I/O', 'Only precisely represented variants are possible, and match can be exhaustive'], 2, 'Enums encode alternatives in the type system.'],
      ]),
    lesson('rust-results', 'Propagate recoverable errors', 'Option, Result, parse and ? operator', 'advanced', 17,
      'Option represents possible absence; Result represents success or failure with an error value. The ? operator returns early on Err (or None in an Option-returning context). Use a Result-returning function to validate and parse input without unwrap panics.',
      `fn parse_positive(text: &str) -> Result<u32, String> {
    let n: u32 = text.parse().map_err(|_| String::from("invalid number"))?;
    if n == 0 { return Err(String::from("must be positive")); }
    Ok(n)
}
fn main() {
    match parse_positive("42") {
        Ok(n) => println!("{n}"),
        Err(e) => println!("{e}"),
    }
}`,
      ['output', 'Using parse_positive above, what is printed when text is "0"?', 'if let Err(error) = parse_positive("0") { println!("{}", error); }', ['must be positive'], 'Zero parses successfully, then fails the positivity rule.', 'The function returns the explicit validation Err, and the caller prints its text.'],
      [
        ['Which variant represents a recoverable failure in Result?', ['None', 'Err(e)', 'Some(e)'], 1, 'Result has Ok and Err variants.'],
        ['What does ? do on a Result::Err in a compatible function?', ['Returns early with the error', 'Discards the error silently', 'Always panics'], 0, 'The operator propagates the failure to the caller.'],
        ['Why use parse plus map_err instead of unwrap?', ['To permanently hide invalid inputs', 'To disable compiler type checking', 'To turn parsing failure into an explicit, recoverable error'], 2, 'The error can be handled, rather than terminating through panic.'],
      ]),
    lesson('rust-maps', 'Count values by key', 'HashMap, entry, or_insert and deterministic reporting', 'advanced', 17,
      'HashMap associates unique keys with values but does not guarantee iteration order. entry(key).or_insert(default) gets a mutable value reference and inserts a default only when absent. For deterministic output, sort collected entries by key before printing.',
      `use std::collections::HashMap;
fn main() {
    let mut count = HashMap::new();
    for word in ["red", "blue", "red"] {
        *count.entry(word).or_insert(0) += 1;
    }
    let mut rows: Vec<_> = count.iter().collect();
    rows.sort_by_key(|(word, _)| **word);
    for (word, n) in rows { println!("{word} {n}"); }
}`,
      ['output', 'Predict the two lines after aggregating and sorting.', 'let mut m=std::collections::HashMap::new();\nfor k in ["z","a","z"] { *m.entry(k).or_insert(0)+=1; }\nlet mut rows:Vec<_>=m.iter().collect();\nrows.sort_by_key(|(k,_)|**k);\nfor (k,v) in rows { println!("{k} {v}"); }', ['a 1\nz 2'], 'A repeated key increments its existing value; sort by key.', 'The two entries are a with one and z with two.'],
      [
        ['Which collection associates keys with values?', ['Vec only', 'HashMap', 'String'], 1, 'HashMap stores a value for each unique key.'],
        ['What does or_insert do for an occupied entry?', ['Returns a mutable reference to the existing value', 'Always overwrites it with zero', 'Removes it'], 0, 'The default is inserted only when absent.'],
        ['Is HashMap iteration guaranteed to be key-sorted?', ['Yes', 'Only on Linux', 'No'], 2, 'Sort explicitly for deterministic reports.'],
      ]),
    lesson('rust-iterators', 'Compose transformations with iterators', 'iter, filter, map, collect, sum and closures', 'advanced', 18,
      'Iterator adaptors such as filter and map are lazy, composing operations without materializing intermediate collections. A terminal operation such as collect or sum consumes the iterator. Borrow with iter or consume with into_iter depending on ownership needs.',
      `fn main() {
    let nums = vec![1, 2, 3, 4];
    let squares: Vec<i32> = nums.iter().copied()
        .filter(|n| n % 2 == 0)
        .map(|n| n * n)
        .collect();
    println!("{:?}", squares);
}`,
      ['output', 'Predict the sum of odd values after doubling.', 'let nums=vec![1,2,3,4,5];\nlet sum:i32=nums.iter().copied().filter(|n| n%2==1).map(|n|n*2).sum();\nprintln!("{}",sum);', ['18'], 'Keep 1, 3 and 5, double each, then sum.', 'The resulting sum is 2 + 6 + 10 = 18.'],
      [
        ['Which adaptor retains only matching elements?', ['map()', 'filter()', 'sum()'], 1, 'filter applies a boolean predicate.'],
        ['Which operation materializes an iterator into a collection?', ['collect()', 'iter()', 'filter()'], 0, 'collect consumes the iterator to build a collection.'],
        ['Which method borrows elements of a vector?', ['into_iter() on an owned vector', 'drop()', 'iter()'], 2, 'iter borrows rather than consuming the vector.'],
      ]),
    lesson('rust-io-errors', 'Read lines and preserve error information', 'BufRead, stdin, Result and safe record processing', 'advanced', 19,
      'BufRead::lines yields Result<String, io::Error> for each line. Handle possible I/O failures, then parse structured content with a Result-returning function. Only emit a completed report after validation succeeds, so partial input cannot masquerade as a valid report.',
      `use std::io::{self, BufRead};
fn read_sum<R: BufRead>(reader: R) -> Result<i64, String> {
    let mut sum = 0_i64;
    for line in reader.lines() {
        let line = line.map_err(|e| e.to_string())?;
        let n: i64 = line.trim().parse().map_err(|_| String::from("invalid integer"))?;
        sum = sum.checked_add(n).ok_or_else(|| String::from("overflow"))?;
    }
    Ok(sum)
}
fn main() {
    match read_sum(io::stdin().lock()) {
        Ok(n) => println!("{n}"),
        Err(e) => eprintln!("{e}"),
    }
}`,
      ['output', 'For the example program receiving these lines followed by EOF, what sum is printed?', '5\n-2\n9\n', ['12'], 'This parser permits signed integers and uses checked addition.', 'The three parsed values sum to 12.'],
      [
        ['What item type does BufRead::lines yield?', ['Always String with no errors', 'Option<i32>', 'Result<String, io::Error>'], 2, 'Each read can succeed or fail and the result preserves that information.'],
        ['What should checked_add(...).ok_or_else(...) produce on overflow?', ['Err with the supplied error', 'A wrapped negative total automatically accepted', 'The last valid value'], 0, 'An absent checked result becomes the specified Err.'],
        ['Why parse and validate all records before reporting?', ['To make all inputs trusted automatically', 'So a malformed or failed input cannot produce a misleading completed report', 'To prevent any need for memory'], 1, 'Validate before output to avoid reporting an incomplete aggregate as complete.'],
      ]),
  ],
  capstone: {
    title: 'Study-session analytics',
    description: 'Create a Rust terminal program that parses study session records, validates every row, aggregates minutes for each subject, then prints a sorted focus report and total. Compile locally with rustc --edition=2021 report.rs -o report or use cargo run. Run the supplied cases and compare the actual output. This playground is a self-check, not a browser-based Rust compiler.',
    mode: 'self-check',
    starter: `use std::collections::HashMap;
use std::io::{self, BufRead};

struct Session {
    subject: String,
    minutes: u32,
}
fn parse(line: &str) -> Result<Session, String> {
    // TODO: split two tokens, parse minutes, validate exact row and bounds.
    let _ = line;
    Err(String::from("not implemented"))
}
fn report<R: BufRead>(reader: R) -> Result<String, String> {
    // TODO: read count 0..1000, then exactly count rows.
    // TODO: use parse and checked sums; reject any malformed or extra input.
    // TODO: use HashMap::entry, sort summary Vec by total descending then subject.
    // TODO: build outputs followed by TOTAL n and return Ok(...).
    let _ = reader;
    Err(String::from("not implemented"))
}
fn main() {
    match report(io::stdin().lock()) {
        Ok(output) => print!("{output}"),
        Err(_) => println!("INVALID"),
    }
}`,
    requirements: ['First input line N: integer from 0 through 1000. Read exactly N rows, each lowercase ASCII subject name (1..20 characters) and integer minutes (0..1440). Reject missing, extra or malformed input with INVALID alone.', 'Define a Session struct; parse(&str) returns Result<Session, String>. Borrow input when parsing and own the stored subject as String. Use checked addition and propagate errors.', 'Aggregate recurring subjects in a HashMap<String,u32> with entry. Sort the collected records descending by minutes and ascending by subject for ties. Print lines subject minutes followed by TOTAL all_minutes. Empty input set prints TOTAL 0.', 'Use iterators or explicit safe traversal, and avoid unsafe code, unchecked unwrap on external input, stale references or partial success reports.'],
    cases: [
      {label:'Aggregate repeated subject', input:'4\nmath 30\ncode 40\nmath 20\nreading 15\n', expectedOutput:'math 50\ncode 40\nreading 15\nTOTAL 105'},
      {label:'Tie by subject', input:'3\nz 50\na 20\na 30\n', expectedOutput:'a 50\nz 50\nTOTAL 100'},
      {label:'No sessions', input:'0\n', expectedOutput:'TOTAL 0'},
      {label:'Maximum session length', input:'1\ncode 1440\n', expectedOutput:'code 1440\nTOTAL 1440'},
      {label:'Out-of-range minutes', input:'1\nmath 1441\n', expectedOutput:'INVALID'},
      {label:'Non-numeric suffix', input:'1\ncode 7x\n', expectedOutput:'INVALID'},
    ],
    hint: 'Use split_whitespace and check for more than two fields. Parse the count and minutes with Result. HashMap::entry can accumulate in place; convert the map into a Vec, sort with comparison chaining, and return one combined result.',
  },
};
