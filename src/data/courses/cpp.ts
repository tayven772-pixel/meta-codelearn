import type { Course, CourseLesson, CourseLevel, CourseExercise, CourseQuizQuestion } from './types';

type Q = [string, string[], number, string];
type E = [CourseExercise['answerKind'], string, string, string[], string, string];
function lesson(id: string, title: string, concept: string, level: CourseLevel, minutes: number, explanation: string, example: string, [answerKind, prompt, starter, acceptedAnswers, hint, feedback]: E, questions: Q[]): CourseLesson {
  return { id, title, concept, level, minutes, explanation, example,
    exercise: { answerKind, prompt, starter, acceptedAnswers, hint, explanation: feedback },
    quiz: questions.map(([question, options, answerIndex, why]): CourseQuizQuestion => ({ question, options, answerIndex, explanation: why })) };
}

export const cppCourse: Course = {
  languageId: 'cpp',
  title: 'C++: modern, type-safe programs',
  description: 'Build modern C++17 programs from streams and values through standard containers, RAII, generic algorithms, error handling and a real reporting tool.',
  lessons: [
    lesson('cpp-streams', 'Print using standard streams', 'iostream, main, operator <<', 'beginner', 6,
      'C++ provides formatted and type-safe output streams. std::cout is declared in iostream. The insertion operator << inserts values into the stream and returns it so you can chain insertions. Use a newline when you just need a line break.',
      `#include <iostream>
int main() {
    std::cout << "Ready " << 3 << '\\n';
    return 0;
}`,
      ['output', 'Predict the exact text on one line.', 'std::cout << "Level " << 4 << "!" << \'\\n\';', ['Level 4!'], 'The stream inserts each value in sequence.', 'The three values concatenate, followed by a newline.'],
      [
        ['Which header provides std::cout?', ['<vector>', '<iostream>', '<fstream> only'], 1, 'iostream declares the standard input/output streams.'],
        ['What operator inserts a value into cout?', ['>>', '==', '<<'], 2, 'Stream insertion uses <<.'],
        ['What does std:: identify?', ['The standard library namespace', 'The entry point', 'An anonymous object'], 0, 'The namespace groups standard library names.'],
      ]),
    lesson('cpp-types', 'Use explicit values and type deduction', 'const, auto and arithmetic', 'beginner', 7,
      'C++ variables have a type known at compile time. auto deduces the type from its initializer, not dynamically. const prevents reassignment. Integer division truncates; cast to double when a fractional result is intended.',
      `#include <iostream>
int main() {
    const int count = 3;
    auto total = 10.0;
    std::cout << total / count << '\\n';
}`,
      ['output', 'Predict the two numbers in order.', 'auto n = 13;\nconst int d = 4;\nstd::cout << n / d << " " << static_cast<double>(n) / d;', ['3 3.25'], 'n and d are integers; the second division has a double operand.', 'The first truncates the quotient; the second preserves 0.25.'],
      [
        ['What does auto x = 5 deduce?', ['std::string', 'double', 'int'], 2, 'The literal 5 has type int.'],
        ['What does const int n = 4 mean?', ['n cannot be reassigned', 'n changes on every use', 'n is allocated on the heap'], 0, 'const restricts modification of the object.'],
        ['What does static_cast<double>(5) do?', ['Makes a pointer', 'Converts the value to double', 'Reads input'], 1, 'The cast produces a floating-point value.'],
      ]),
    lesson('cpp-conditions', 'Apply rules to values', 'if, else, logical comparisons', 'beginner', 8,
      'if tests a boolean condition. Use == for equality, != for inequality, and && or || to combine tests. else if can classify a value into mutually exclusive ranges. Put the strictest conditions first.',
      `#include <iostream>
int main() {
    const int stock = 4;
    if (stock == 0) std::cout << "empty";
    else if (stock < 5) std::cout << "low";
    else std::cout << "ready";
}`,
      ['output', 'Which category is printed exactly at stock 5?', 'int stock = 5;\nif (stock == 0) std::cout << "empty";\nelse if (stock < 5) std::cout << "low";\nelse std::cout << "ready";', ['ready'], 'The value must be strictly less than five for low.', 'Five satisfies neither the first nor second condition, so else runs.'],
      [
        ['Which operator tests inequality?', ['!=', '=>', '='], 0, '!= is true when two values differ.'],
        ['When does the else body run?', ['Every time', 'Only when earlier conditions were false', 'When an earlier condition was true'], 1, 'else is the fallback branch.'],
        ['What does a > 0 && a < 10 require?', ['At least one test', 'Both tests false', 'Both tests true'], 2, 'Logical AND requires both parts to hold.'],
      ]),
    lesson('cpp-loops', 'Accumulate with loops', 'for, while, break', 'beginner', 9,
      'Use for when a repetition count is known and while when continuation depends on a condition. ++i increments i. break exits the closest loop and allows execution after it. Keep loop progress explicit to avoid an accidental infinite loop.',
      `#include <iostream>
int main() {
    int total = 0;
    for (int i = 1; i <= 5; ++i) {
        if (i == 4) break;
        total += i;
    }
    std::cout << total << '\\n';
}`,
      ['output', 'Predict the final value printed after the loop.', 'int n=1, total=0;\nwhile (n<=8) { total += n; n *= 2; }\nstd::cout << total;', ['15'], 'Trace n through 1, 2, 4 and 8.', 'The four terms sum to 15, then n becomes 16 and the loop stops.'],
      [
        ['What does break do inside a loop?', ['Restarts it', 'Exits the nearest loop', 'Exits every running program'], 1, 'Control continues after the nearest enclosing loop.'],
        ['Which loop checks its condition before each iteration?', ['while', 'do-while only', 'Neither generally'], 0, 'while tests before execution.'],
        ['What is ++i after int i = 2?', ['2.5', '2 forever', '3'], 2, 'Prefix increment adds one.'],
      ]),
    lesson('cpp-functions', 'Package behavior in functions', 'Parameters, return and overload signatures', 'beginner', 10,
      'A function defines a typed interface with parameters and a return type. Overloading permits the same name for different parameter signatures. Return type alone cannot distinguish overloads. Small pure functions are easy to test.',
      `#include <iostream>
int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
int main() {
    std::cout << add(2, 5) << ' ' << add(0.5, 1.25);
}`,
      ['code', 'Write the one return statement that calculates the square of x.', 'int square(int x) {\n    /* your line here */\n}', ['return x * x;'], 'Multiply x by itself.', 'A return statement sends the computed value to the caller.'],
      [
        ['Can overloads differ only in their return type?', ['Yes', 'No', 'Only for main'], 1, 'Overload resolution cannot use return type alone.'],
        ['What does return x * x do?', ['Changes both argument names', 'Declares a new class', 'Returns the calculated value'], 2, 'The caller receives the expression result.'],
        ['Which signature accepts two int values and returns an int?', ['int sum(int a, int b)', 'void sum()', 'double sum(double a)'], 0, 'The signature encodes both inputs and the result.'],
      ]),
    lesson('cpp-strings', 'Own and inspect text with std::string', 'std::string, substr, size and getline', 'intermediate', 11,
      'std::string owns its character storage and manages resizing. Indexing starts at zero; at checks bounds and throws for invalid positions. getline reads a whole line, including spaces, and its stream result must be checked. substr returns a new string segment.',
      `#include <iostream>
#include <string>
int main() {
    std::string word = "metadata";
    std::cout << word.substr(4, 4) << ' ' << word.size();
}`,
      ['output', 'Predict the output of this substring operation.', 'std::string title = "C++ course";\nstd::cout << title.substr(4, 6);', ['course'], 'The space is at index 3, so start at index 4.', 'substr(4,6) takes the six characters beginning at the first letter of course.'],
      [
        ['What does std::string::size() return?', ['Number of char elements', 'Number of allocated files', 'The first character'], 0, 'size reports the string length in char elements.'],
        ['Which operation reads an input line with spaces?', ['std::sort', 'std::getline', 'std::move'], 1, 'getline consumes characters until the delimiter or EOF.'],
        ['Which access method checks the index?', ['at()', 'operator[] generally', 'size()'], 0, 'at throws std::out_of_range for invalid indexes.'],
      ]),
    lesson('cpp-vectors', 'Work with a growing collection', 'std::vector, push_back, range-for', 'intermediate', 12,
      'std::vector owns a contiguous, resizable sequence. push_back appends; size reports element count. A range-for iterates over elements directly and avoids manual indexing. Appending may reallocate, invalidating references and iterators to elements.',
      `#include <iostream>
#include <vector>
int main() {
    std::vector<int> scores{7, 3, 4};
    scores.push_back(6);
    int total = 0;
    for (int score : scores) total += score;
    std::cout << scores.size() << ' ' << total;
}`,
      ['output', 'Predict the vector size and total.', 'std::vector<int> v{1,3};\nv.push_back(5);\nint sum=0;\nfor (int x : v) sum+=x;\nstd::cout << v.size() << " " << sum;', ['3 9'], 'The append adds one element with value five.', 'The vector has three elements and sum nine.'],
      [
        ['Which method appends one element?', ['size()', 'push_back()', 'begin()'], 1, 'push_back grows the vector by one item.'],
        ['What is true of a vector after reallocation?', ['All old element pointers are guaranteed valid', 'It becomes a string', 'Old references and iterators may be invalid'], 2, 'Moving underlying storage invalidates existing references to it.'],
        ['What does for (int x : v) visit?', ['Each stored value', 'Only the first item', 'Only capacity'], 0, 'Range-for traverses the vector sequence.'],
      ]),
    lesson('cpp-references', 'Avoid needless copies with references', 'const references and in-place mutation', 'intermediate', 13,
      'A reference aliases an existing object. const T& avoids copying and prevents modification through the reference. T& is suitable for deliberate mutation. A reference cannot safely outlive the referred-to object.',
      `#include <iostream>
#include <vector>
int sum(const std::vector<int>& v) {
    int result = 0;
    for (int x : v) result += x;
    return result;
}
void append_one(std::vector<int>& v) { v.push_back(1); }
int main() {
    std::vector<int> data{2,3};
    append_one(data);
    std::cout << sum(data);
}`,
      ['code', 'Write the single statement inside bump to add one to the caller’s integer.', 'void bump(int& n) {\n    /* your statement */\n}', ['++n;', 'n++;', 'n += 1;', 'n = n + 1;'], 'n is an alias; no dereference operator is needed.', 'Incrementing the reference changes the original integer.'],
      [
        ['What does const std::vector<int>& avoid?', ['Any use of the vector', 'An unnecessary copy and mutation through the reference', 'Every runtime allocation'], 1, 'It borrows the vector for read-only access.'],
        ['What does void bump(int& n) allow?', ['Mutation of the caller argument', 'Only a temporary copy', 'Returning a struct implicitly'], 0, 'The non-const reference aliases the original.'],
        ['Can a reference safely outlive its object?', ['Always', 'Only when const', 'No'], 2, 'Accessing a dangling reference is undefined behavior.'],
      ]),
    lesson('cpp-classes', 'Protect an object’s invariants', 'Classes, private members, const methods', 'intermediate', 14,
      'Classes bundle state and behavior. Keep internal state private and expose operations that uphold its rules. Constructor initialization lists initialize members directly; const member functions can inspect state without changing it.',
      `#include <iostream>
class Counter {
    int count_;
public:
    explicit Counter(int initial) : count_(initial < 0 ? 0 : initial) {}
    void increment() { ++count_; }
    int value() const { return count_; }
};
int main() {
    Counter c(-3);
    c.increment();
    c.increment();
    std::cout << c.value();
}`,
      ['output', 'Using the Counter definition above, what is c.value() here?', 'Counter c(4);\nc.increment();\nstd::cout << c.value();', ['5'], 'The constructor starts at four and one method call increments it.', 'The object retains its updated state.'],
      [
        ['Which access label allows callers to use methods?', ['private:', 'public:', 'static:'], 1, 'Public members form the class interface.'],
        ['Which invocation initializes count_ directly?', [': count_(initial)', 'std::cout << count_', 'delete count_'], 0, 'The constructor initializer list initializes named members.'],
        ['What does value() const promise?', ['It returns a reference by default', 'It never accepts arguments', 'It does not modify the object through this member function'], 2, 'const qualifies the member function’s implicit object parameter.'],
      ]),
    lesson('cpp-raii', 'Let object lifetime manage resources', 'RAII, unique_ptr and ownership', 'intermediate', 15,
      'Resource Acquisition Is Initialization ties ownership to object lifetime. A unique_ptr automatically releases its object when destroyed; make_unique constructs and owns it safely. Unique ownership is transferred by moving, not copying. Prefer values or standard containers when dynamic ownership is unnecessary.',
      `#include <iostream>
#include <memory>
int main() {
    auto item = std::make_unique<int>(9);
    *item += 2;
    std::cout << *item;
}`,
      ['output', 'Predict the value after the owning pointer is moved.', 'auto first = std::make_unique<int>(12);\nauto second = std::move(first);\nstd::cout << *second;', ['12'], 'Moving transfers the ownership, not the stored integer’s value.', 'second now owns the original integer. first is empty and should not be dereferenced.'],
      [
        ['What automatically releases a unique_ptr-owned object?', ['The unique_ptr destructor', 'A cout call', 'An explicit free call needed each time'], 0, 'RAII releases the resource when the owning object is destroyed.'],
        ['How do you transfer unique ownership?', ['Copy the unique_ptr', 'Use std::move', 'Use memcpy'], 1, 'A unique_ptr is movable but not copyable.'],
        ['Should a moved-from empty unique_ptr be dereferenced?', ['Yes if const', 'Yes if the value is int', 'No'], 2, 'An empty smart pointer does not designate a valid object.'],
      ]),
    lesson('cpp-algorithms', 'Sort and filter with standard algorithms', 'sort, count_if, lambda comparators', 'advanced', 16,
      'The standard algorithms library applies generic operations to ranges. std::sort expects a strict weak ordering, so use < rather than <=. A lambda can express a small predicate; count_if returns how many elements satisfy it. Prefer these algorithms to error-prone custom loops.',
      `#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> v{4, 8, 1, 7};
    std::sort(v.begin(), v.end(), [](int a, int b) { return a < b; });
    auto n = std::count_if(v.begin(), v.end(), [](int x) { return x >= 7; });
    std::cout << v.front() << ' ' << n;
}`,
      ['output', 'Predict the first element after descending sort and number of evens.', 'std::vector<int> v{3,8,4,5};\nstd::sort(v.begin(),v.end(),[](int a,int b){return a>b;});\nauto n=std::count_if(v.begin(),v.end(),[](int x){return x%2==0;});\nstd::cout<<v.front()<<" "<<n;', ['8 2'], 'Descending order puts the largest first. 8 and 4 are even.', 'The first element is eight and two elements satisfy the predicate.'],
      [
        ['Which comparator is appropriate for ascending sort?', ['a <= b', 'a == b', 'a < b'], 2, 'A comparator must be false when comparing an item to itself.'],
        ['What does count_if return?', ['Number of satisfying elements', 'The modified input container', 'The first index only'], 0, 'It counts items for which the predicate returns true.'],
        ['What does [] mean at the start of a lambda?', ['A vector allocation', 'An empty capture list', 'An empty array to sort'], 1, 'A lambda can capture external variables; [] captures none.'],
      ]),
    lesson('cpp-maps', 'Aggregate values by key', 'std::map, find, structured bindings', 'advanced', 16,
      'std::map associates unique keys with values in sorted-key order. operator[] creates a value-initialized entry if absent; find lets you look up without insertion. Structured bindings make traversing key-value pairs readable.',
      `#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> total;
    total["books"] += 2;
    total["games"] += 1;
    total["books"] += 3;
    for (const auto& [key, value] : total)
        std::cout << key << ' ' << value << '\\n';
}`,
      ['output', 'Predict the two lines in ascending key order.', 'std::map<std::string,int> counts;\ncounts["z"]+=2; counts["a"]+=4; counts["z"]+=3;\nfor(const auto& [k,v]:counts) std::cout<<k<<" "<<v<<"\\n";', ['a 4\nz 5'], 'The key z accumulates twice; a sorts before z.', 'The map stores unique keys and aggregates 2+3 for z.'],
      [
        ['Which operation looks up without inserting?', ['operator[]', 'find()', 'clear()'], 1, 'find returns an iterator and leaves the map unchanged.'],
        ['How many entries may have the exact same std::map key?', ['One', 'Two', 'Any number'], 0, 'std::map has unique keys.'],
        ['What iteration order does standard std::map use by default?', ['Insertion order', 'Random order', 'Sorted key order'], 2, 'The default key comparison orders elements.'],
      ]),
    lesson('cpp-optional', 'Represent a missing result clearly', 'std::optional and explicit validation', 'advanced', 17,
      'std::optional<T> represents a value or no value without an error sentinel. Test the optional before dereferencing it. value_or provides a default when absent; do not silently hide invalid input if the caller needs to distinguish it.',
      `#include <iostream>
#include <optional>
std::optional<int> positive(int n) {
    if (n <= 0) return std::nullopt;
    return n;
}
int main() {
    auto result = positive(-3);
    std::cout << result.value_or(-1);
}`,
      ['output', 'Using positive above, predict both numbers.', 'std::cout << positive(5).value_or(0) << " " << positive(0).value_or(99);', ['5 99'], 'positive returns an empty optional for zero.', 'The first optional contains five; the second uses its default of 99.'],
      [
        ['What is std::nullopt used for?', ['Indicating an empty optional', 'Creating a heap array', 'Returning a bool automatically'], 0, 'nullopt constructs an absent optional value.'],
        ['What should happen before *opt?', ['Call delete on opt', 'Check it contains a value', 'Increase size'], 1, 'Dereference requires an engaged optional.'],
        ['What does value_or(10) return for an empty optional?', ['An exception in all cases', '0', '10'], 2, 'The supplied fallback is used when no value is present.'],
      ]),
    lesson('cpp-io', 'Parse entire records safely', 'getline, istringstream and validation', 'advanced', 18,
      'A line-based parser separates record boundaries from token extraction. istringstream extracts typed fields from a line. Check extraction, enforce ranges and reject unexpected extra tokens. Use an optional record to report invalid input without relying on exceptions for ordinary validation failures.',
      `#include <iostream>
#include <optional>
#include <sstream>
#include <string>
struct Row { std::string name; int quantity; };
std::optional<Row> parse(const std::string& text) {
    std::istringstream in(text);
    Row row;
    std::string extra;
    if (!(in >> row.name >> row.quantity) || row.quantity < 0 || in >> extra)
        return std::nullopt;
    return row;
}
int main() {
    auto row = parse("pen 4");
    if (row) std::cout << row->name << ' ' << row->quantity;
}`,
      ['output', 'Using parse above, what is printed for these inputs?', 'std::cout << bool(parse("pen 2")) << bool(parse("pen -1")) << bool(parse("pen 2 extra"));', ['100'], 'The last two inputs are invalid; bool prints 0 or 1 by default.', 'Only the first parse produces a value.'],
      [
        ['Why use istringstream on one line?', ['It converts every token to HTML', 'It respects a record boundary while allowing typed extraction', 'It automatically validates every business rule'], 1, 'A line-based stream isolates a specific record.'],
        ['Why test in >> extra after the expected fields?', ['To reject unexpected trailing tokens', 'To allocate vector capacity', 'To sort input'], 0, 'Extra tokens imply malformed input.'],
        ['What does row->quantity access when row is an engaged optional<Row>?', ['The optional’s heap address', 'The bool validity flag', 'The contained record member'], 2, 'operator-> accesses a member of the contained object.'],
      ]),
    lesson('cpp-reporting', 'Build a generic reporting pipeline', 'Function templates, iterators, aggregate with accumulate', 'advanced', 18,
      'A function template expresses an algorithm over types. Prefer const references for read-only collections. std::accumulate combines successive elements, and its initial value influences the result type. With validated bounds, aggregate in a sufficiently wide integer type.',
      `#include <iostream>
#include <numeric>
#include <vector>
template<class T>
T total(const std::vector<T>& values) {
    return std::accumulate(values.begin(), values.end(), T{});
}
int main() {
    std::cout << total(std::vector<int>{1,2,3}) << ' '
              << total(std::vector<double>{0.25,0.5});
}`,
      ['output', 'Using total above, predict the two results.', 'std::cout << total(std::vector<int>{5,2}) << " " << total(std::vector<double>{1.25,0.5});', ['7 1.75'], 'The same template is instantiated for two types.', 'int adds whole values; double retains the fractional sum.'],
      [
        ['What does template<class T> allow?', ['A function instantiated for compatible types', 'Automatic conversion of everything to strings', 'Only a single fixed implementation type'], 0, 'A template supplies a pattern parameterized by type.'],
        ['Where is std::accumulate declared?', ['<fstream>', '<numeric>', '<string>'], 1, 'numeric provides standard numeric algorithms.'],
        ['What is a useful initial accumulator for large integer totals?', ['A narrow int regardless of range', 'An arbitrary pointer', 'A sufficiently wide integer zero'], 2, 'The initial type determines accumulator width and helps avoid overflow.'],
      ]),
  ],
  capstone: {
    title: 'Category expense analyzer',
    description: 'Create a command-line C++17 program that validates purchase entries, aggregates integer cents by category, ranks the totals, and reports the overall amount. Compile locally with c++ -std=c++17 -Wall -Wextra report.cpp -o report. Run every test and record output. The course playground provides self-check test cases, not a C++ compiler.',
    mode: 'self-check',
    starter: `#include <algorithm>
#include <iostream>
#include <map>
#include <optional>
#include <sstream>
#include <string>
#include <vector>
struct Expense { std::string category; long long cents; };
std::optional<Expense> parse(const std::string& line) {
    // TODO: extract exactly two tokens, validate numeric amount/range and category.
    (void)line;
    return std::nullopt;
}
int main() {
    // TODO: read 0..1000 record count, exactly N rows.
    // TODO: aggregate category totals with std::map and a wide integer sum.
    // TODO: construct/sort summary vector by amount descending then category.
    // TODO: print summaries and TOTAL. If input invalid, report INVALID alone.
    return 0;
}`,
    requirements: ['Read first line N (0..1000), then exactly N lines containing lowercase ASCII category letters (1..20) and an integer cent amount (0..1000000). Reject extra input, invalid or missing fields.', 'Use an Expense struct, an optional result from a line parser, a standard container and a const-reference helper where useful. Aggregate repeated categories in std::map; use long long for totals. Do not use raw owning pointers.', 'Sort summary entries by descending category total; break ties by category ascending. Print category and amount separated by one space, then TOTAL sum. Print INVALID alone for malformed input.', 'Produce no category rows for an empty input set and always print TOTAL 0 for zero records.'],
    cases: [
      {label:'Repeated category and ordering', input:'4\nfood 100\nbooks 300\nfood 250\ntravel 80\n', expectedOutput:'food 350\nbooks 300\ntravel 80\nTOTAL 730'},
      {label:'Tie uses alphabetical order', input:'3\nz 20\na 10\na 10\n', expectedOutput:'a 20\nz 20\nTOTAL 40'},
      {label:'No purchases', input:'0\n', expectedOutput:'TOTAL 0'},
      {label:'Zero-cent purchase', input:'1\nfood 0\n', expectedOutput:'food 0\nTOTAL 0'},
      {label:'Invalid trailing token', input:'1\na 9 extra\n', expectedOutput:'INVALID'},
      {label:'Negative amount', input:'1\nbooks -1\n', expectedOutput:'INVALID'},
    ],
    hint: 'Validate the entire record before modifying aggregates. Copy map entries into a vector to sort by amount rather than key, then use a comparator that handles ties consistently.',
  },
};
