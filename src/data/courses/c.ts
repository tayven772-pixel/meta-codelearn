import type { Course, CourseLesson, CourseLevel, CourseExercise, CourseQuizQuestion } from './types';

type Q = [string, string[], number, string];
type E = [CourseExercise['answerKind'], string, string, string[], string, string];
function lesson(id: string, title: string, concept: string, level: CourseLevel, minutes: number, explanation: string, example: string, [answerKind, prompt, starter, acceptedAnswers, hint, feedback]: E, questions: Q[]): CourseLesson {
  return { id, title, concept, level, minutes, explanation, example,
    exercise: { answerKind, prompt, starter, acceptedAnswers, hint, explanation: feedback },
    quiz: questions.map(([question, options, answerIndex, why]): CourseQuizQuestion => ({ question, options, answerIndex, explanation: why })) };
}

export const cCourse: Course = {
  languageId: 'c',
  title: 'C: from a terminal program to safe systems code',
  description: 'Write explicit, efficient C programs with disciplined control flow, arrays, memory ownership, structured input, and file handling.',
  lessons: [
    lesson('c-hello', 'Meet the C compiler', 'Program entry and printf', 'beginner', 6,
      'C is compiled: the compiler turns source into an executable. main returns an exit status; zero signals success. printf is declared in stdio.h. A newline escape advances the output to the next line.',
      `#include <stdio.h>
int main(void) {
    printf("Ready!\\n");
    return 0;
}`,
      ['output', 'What exact two lines are printed?', '#include <stdio.h>\nint main(void) { printf("Meta\\nC"); return 0; }', ['Meta\nC'], 'Follow the newline escape.', 'The first printf escape puts C on the next line.'],
      [
        ['Which header declares printf?', ['stdlib.h', 'stdio.h', 'string.h'], 1, 'stdio.h provides standard I/O declarations.'],
        ['What does return 0 from main indicate?', ['Success', 'A printed zero', 'One extra loop'], 0, 'The integer is the process exit status.'],
        ['What does \\n do in a string literal?', ['Prints n', 'Terminates main', 'Starts a new output line'], 2, 'It represents a newline character.'],
      ]),
    lesson('c-types', 'Store numbers with explicit types', 'Variables, int, double and format specifiers', 'beginner', 7,
      'The declaration gives the compiler a variable type. int holds whole numbers; double represents approximate fractional values. Match printf conversion specifiers to the argument types: %d for int and %f for double. A format precision like %.1f chooses one printed decimal.',
      `#include <stdio.h>
int main(void) {
    int count = 4;
    double ratio = 2.5;
    printf("%d %.1f\\n", count, ratio);
    return 0;
}`,
      ['output', 'Predict the exact console output, including the single space.', 'int seats = 7;\ndouble cost = 3.75;\nprintf("%d %.2f\\n", seats, cost);', ['7 3.75'], 'Two decimals appear after the whole number.', 'Each format conversion consumes its matching argument.'],
      [
        ['Which type best represents 2.25?', ['int', 'double', 'char'], 1, 'double can represent fractional values.'],
        ['Which conversion prints an int?', ['%s', '%f', '%d'], 2, '%d formats a signed int in decimal.'],
        ['Why declare a variable before use?', ['To reserve and describe its value type', 'To guarantee it is always positive', 'To print it automatically'], 0, 'C declarations supply information the compiler needs for type checking and storage.'],
      ]),
    lesson('c-arithmetic', 'Calculate and convert safely', 'Integer division, modulo, casts', 'beginner', 8,
      'The type of operands controls division. Two integers divide with truncation toward zero, while converting one operand to double gives fractional division. The remainder operator % works on integers. Never divide by zero.',
      `#include <stdio.h>
int main(void) {
    printf("%d %d %.2f\\n", 11 / 4, 11 % 4, (double)11 / 4);
    return 0;
}`,
      ['output', 'Predict the three values in order.', 'printf("%d %d %.1f\\n", 13 / 5, 13 % 5, (double)13 / 5);', ['2 3 2.6'], '13 = 2 * 5 + 3. The cast preserves the fraction.', 'Integer arithmetic produces 2 and 3; floating-point division gives 2.6.'],
      [
        ['What is 7 / 2 with int operands?', ['3', '3.5', '4'], 0, 'Fractional parts are truncated.'],
        ['What is 7 % 2?', ['3', '1', '0'], 1, 'Seven leaves a remainder of one after division by two.'],
        ['What must be checked before dividing by a user-supplied divisor?', ['The divisor is a string', 'The numerator is negative', 'The divisor is not zero'], 2, 'Zero division is invalid and must be guarded.'],
      ]),
    lesson('c-branches', 'Choose the correct branch', 'if, else if, comparison and logical operators', 'beginner', 8,
      'Use == to compare and = to assign. An if/else-if chain chooses only the first true condition. && requires both expressions to be nonzero; || requires at least one. Use braces to make branch boundaries explicit.',
      `#include <stdio.h>
int main(void) {
    int temp = 24;
    if (temp > 30) {
        puts("hot");
    } else if (temp >= 20) {
        puts("warm");
    } else {
        puts("cool");
    }
    return 0;
}`,
      ['output', 'Predict the output for this boundary case.', 'int score = 70;\nif (score >= 90) puts("A");\nelse if (score >= 70) puts("B");\nelse puts("C");', ['B'], 'Greater-than-or-equal includes 70.', 'The first comparison is false, the second is true, and the final branch is skipped.'],
      [
        ['Which symbol compares two values for equality?', ['=', '==', '!='], 1, '== compares; = performs assignment.'],
        ['What must be true for a && b to be true?', ['Both a and b', 'Only a', 'Neither'], 0, 'Logical AND requires both operands to be true.'],
        ['Which branch executes in an if/else if/else chain?', ['Every matching branch', 'Only the else branch', 'The first true branch or final else'], 2, 'An if chain selects a single alternative.'],
      ]),
    lesson('c-counting', 'Repeat a known number of times', 'for loops and accumulation', 'beginner', 9,
      'A for loop has initialization, a continuation test, and an update. A common pattern starts i at 0 and continues while i < n. Keep a running total outside the loop so it survives each iteration.',
      `#include <stdio.h>
int main(void) {
    int sum = 0;
    for (int i = 1; i <= 4; ++i) {
        sum += i;
    }
    printf("%d\\n", sum);
    return 0;
}`,
      ['output', 'What is the final sum?', 'int total = 0;\nfor (int i = 0; i < 5; ++i) { total += 2 * i; }\nprintf("%d\\n", total);', ['20'], 'The values are 0, 2, 4, 6, 8.', 'The loop executes five times and accumulates 20.'],
      [
        ['When is the loop continuation condition evaluated?', ['Before each iteration', 'Only after the program ends', 'Only once after the first iteration'], 0, 'A for loop tests before executing its body.'],
        ['How many times does for (int i=0; i<3; ++i) run?', ['2', '4', '3'], 2, 'i takes 0, 1, and 2.'],
        ['Where should a running total be declared?', ['Inside the body every time', 'Before the loop', 'After the loop'], 1, 'Declaring it outside retains accumulated values.'],
      ]),
    lesson('c-functions', 'Break a calculation into functions', 'Parameters, return values, prototypes', 'intermediate', 10,
      'A function can receive typed parameters and return a result. C passes arguments by value, so assigning a parameter does not change the caller variable. A declaration or definition must be visible before a call. Keep small calculations free of unrelated I/O.',
      `#include <stdio.h>
int square(int n) {
    return n * n;
}
int main(void) {
    printf("%d\\n", square(4));
    return 0;
}`,
      ['code', 'Complete the missing return statement in double_it so it returns twice n. Enter only that statement.', 'int double_it(int n) {\n    /* your statement */\n}', ['return n * 2;', 'return 2 * n;', 'return n + n;'], 'Use return followed by an expression involving n.', 'The function returns the doubled value without altering the caller.'],
      [
        ['What is an int parameter passed by value?', ['A copy of the argument', 'An automatic pointer to it', 'A mutable global variable'], 0, 'Parameter assignment changes the local copy.'],
        ['What must be visible before a call?', ['A printf statement', 'A function declaration or definition', 'A comment only'], 1, 'The compiler needs the function signature.'],
        ['Which return type indicates no result?', ['double', 'int', 'void'], 2, 'A void function does not return a value.'],
      ]),
    lesson('c-arrays', 'Process a fixed-size array', 'Indexing, length and safe traversal', 'intermediate', 12,
      'An array stores same-typed elements contiguously. The first index is zero; a length-three array has indexes 0 to 2. Bounds are not automatically checked in C. In a scope where a is an actual array, sizeof a / sizeof a[0] gives its element count.',
      `#include <stdio.h>
int main(void) {
    int a[] = {8, 3, 5};
    size_t n = sizeof a / sizeof a[0];
    int max = a[0];
    for (size_t i = 1; i < n; ++i)
        if (a[i] > max) max = a[i];
    printf("%d\\n", max);
    return 0;
}`,
      ['output', 'Predict the sum of the elements at index 1 and 3.', 'int v[] = {2, 4, 6, 8};\nprintf("%d\\n", v[1] + v[3]);', ['12'], 'Index 1 is the second element; index 3 is the fourth.', '4 + 8 = 12.'],
      [
        ['What is the last valid index of int a[5]?', ['5', '4', '6'], 1, 'Valid indexes run from zero through count minus one.'],
        ['Does C automatically reject every out-of-bounds access?', ['Yes', 'Only for int arrays', 'No'], 2, 'Out-of-bounds access is undefined behavior.'],
        ['Why pass an array length to a function?', ['An array parameter is adjusted to a pointer', 'All elements are converted to text', 'The compiler doubles the array'], 0, 'A pointer does not encode an array length.'],
      ]),
    lesson('c-input', 'Read and validate terminal input', 'fgets, sscanf, while loops', 'intermediate', 13,
      'fgets reads into a bounded buffer and returns NULL at EOF or on error. sscanf returns the number of successful conversions. Check the return value before using a parsed variable. For short integer rows, use a four-character numeric field and reject an extra nonspace character; this bounds the conversion and rejects partial numbers. A production reader must also reject truncated lines.',
      `#include <stdio.h>
int main(void) {
    char line[80];
    int count = 0;
    while (fgets(line, sizeof line, stdin) != NULL) {
        int n; char extra;
        if (sscanf(line, "%4d %c", &n, &extra) == 1 && n > 0)
            ++count;
    }
    printf("%d\\n", count);
    return 0;
}`,
      ['output', 'Assume the example program receives these four lines followed by EOF. How many positive values are counted?', '4\nno\n-2\n9', ['2'], 'Only successful integer conversions that are strictly positive count.', 'The lines 4 and 9 pass. no fails conversion and -2 fails the condition.'],
      [
        ['What does fgets return at EOF when no bytes are read?', ['0 bytes in a string', 'NULL', 'Always the destination address'], 1, 'Check the returned pointer before parsing.'],
        ['What does sscanf return?', ['The converted integer', 'The buffer size', 'The number of successful assignments'], 2, 'Use that count to detect conversion errors.'],
        ['Why supply a buffer size to fgets?', ['To limit the read and preserve space for the terminating null', 'To turn text into a number', 'To read all inputs without EOF'], 0, 'A bounded buffer prevents writing past that buffer.'],
      ]),
    lesson('c-strings', 'Handle text as bounded character arrays', 'Null termination, strlen, snprintf', 'intermediate', 12,
      'A C string is a char sequence ending with a zero byte. strlen counts characters before that terminator. snprintf writes at most the specified number of bytes including the terminator; check its return value to detect truncation or failure.',
      `#include <stdio.h>
#include <string.h>
int main(void) {
    char label[20];
    int rc = snprintf(label, sizeof label, "item-%d", 42);
    if (rc < 0 || (size_t)rc >= sizeof label) return 1;
    printf("%s %zu\\n", label, strlen(label));
    return 0;
}`,
      ['output', 'What text and length are printed?', 'char word[] = "code";\nprintf("%s %zu\\n", word, strlen(word));', ['code 4'], 'The terminating zero byte is not part of the string length.', 'The array stores five bytes but strlen reports four characters.'],
      [
        ['Which character terminates a C string?', ['\\n', 'A space', '\\0'], 2, 'The null byte marks the end of a string.'],
        ['What does strlen("hi") return?', ['2', '3', '1'], 0, 'The null terminator is not counted.'],
        ['Why inspect snprintf’s return value?', ['It tells whether a loop ran', 'It can indicate truncation or an encoding error', 'It automatically grows the buffer'], 1, 'A result at least the buffer size signals truncation; a negative result signals failure.'],
      ]),
    lesson('c-records', 'Model records using structs', 'Structs and member access', 'intermediate', 13,
      'A struct groups named fields of different types. Use . to access a member of an actual object. Arrays of structs represent tables of records; designated initializers make the association explicit. Values have their own storage.',
      `#include <stdio.h>
struct Item { int id; int stock; };
int main(void) {
    struct Item items[] = {{.id=1, .stock=5}, {.id=2, .stock=8}};
    printf("%d\\n", items[0].stock + items[1].stock);
    return 0;
}`,
      ['output', 'Predict the total stock held in the two records.', 'struct Item { int id; int stock; };\nstruct Item a = {10, 6};\nstruct Item b = {11, 14};\nprintf("%d\\n", a.stock + b.stock);', ['20'], 'Use the stock field, not the id.', 'The two stock fields sum to 20.'],
      [
        ['Which operator accesses a member of a struct variable?', ['.', '::', '-> only'], 0, 'Dot selects a named field in a struct object.'],
        ['Can struct fields have different types?', ['No', 'Only if every field is a pointer', 'Yes'], 2, 'Each declared field has its own type.'],
        ['What is a designated initializer?', ['A .field = value initializer', 'A loop over every field', 'A heap allocator'], 0, 'A designated initializer names the target member.'],
      ]),
    lesson('c-pointers', 'Pass an address deliberately', 'Pointers, dereference, const and output parameters', 'advanced', 15,
      'A pointer holds an address. & obtains the address of an object; * dereferences a valid pointer. To modify a caller variable, accept its address and dereference the pointer. A const-qualified pointee prevents mutation through that pointer. Check optional pointers before dereference.',
      `#include <stdio.h>
void increment(int *p) {
    if (p != NULL) ++*p;
}
int main(void) {
    int value = 9;
    increment(&value);
    printf("%d\\n", value);
    return 0;
}`,
      ['code', 'Fill in the missing statement to set the pointed-to integer to zero. Assume the non-null check has passed.', 'void reset(int *p) {\n    if (p != NULL) {\n        /* your statement */\n    }\n}', ['*p = 0;'], 'Dereference p, then assign.', 'The assignment changes the integer at the address, not the address itself.'],
      [
        ['What does &value produce?', ['The address of value', 'A new allocated object', 'The value divided by two'], 0, 'The address-of operator returns a pointer to the object.'],
        ['What does *p mean when p points to an int?', ['The pointer size', 'The pointed-to int', 'The address of p'], 1, 'Dereferencing accesses the pointed-to object.'],
        ['When can a null pointer be dereferenced?', ['Only in debug mode', 'Only if it points to int', 'Never'], 2, 'Null does not designate a valid object.'],
      ]),
    lesson('c-heap', 'Own dynamic memory safely', 'malloc, free, size checks and lifetime', 'advanced', 16,
      'malloc allocates storage at runtime or returns NULL. Check the count before multiplication, check allocation success, initialize values before reading, and release each allocation exactly once with free. Pointers become invalid for that object after free.',
      `#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
int main(void) {
    size_t n = 4;
    if (n > SIZE_MAX / sizeof(int)) return 1;
    int *values = malloc(n * sizeof *values);
    if (values == NULL) return 1;
    for (size_t i=0; i<n; ++i) values[i] = (int)i + 1;
    printf("%d\\n", values[3]);
    free(values);
    return 0;
}`,
      ['code', 'Write the statement that properly releases a successfully allocated int *data. Do not access its contents afterward.', 'int *data = malloc(8 * sizeof *data);\nif (!data) return 1;\n/* release storage here */', ['free(data);'], 'Use the release function declared in stdlib.h.', 'free releases the owned allocation. Do not dereference data afterward.'],
      [
        ['What does malloc return if allocation fails?', ['A valid zero-size int array', 'NULL', 'A string error'], 1, 'A NULL result must be detected before dereferencing.'],
        ['Why check n > SIZE_MAX / sizeof(int)?', ['To avoid overflowing the byte-count multiplication', 'To make malloc initialize data', 'To sort allocations'], 0, 'Multiplication overflow could allocate too little memory.'],
        ['What must not happen after free(p)?', ['p may be assigned NULL', 'Another independent allocation may be made', 'Dereference the freed object'], 2, 'The allocated object lifetime has ended.'],
      ]),
    lesson('c-files', 'Read records from a file', 'FILE*, fopen, bounded reads, fclose', 'advanced', 16,
      'fopen can fail and returns NULL. Read short rows line-by-line with fgets, use bounded conversions and reject extra tokens, and close every successfully opened stream. EOF is not an error by itself, but ferror allows you to detect a read failure. Keep file ownership explicit.',
      `#include <stdio.h>
int main(void) {
    FILE *in = fopen("counts.txt", "r");
    if (!in) { perror("counts.txt"); return 1; }
    char line[80];
    int valid = 0;
    while (fgets(line, sizeof line, in)) {
        int n; char extra;
        if (sscanf(line, "%4d %c", &n, &extra) == 1 && n >= 0) ++valid;
    }
    int failed = ferror(in);
    if (fclose(in) != 0) failed = 1;
    if (failed) return 1;
    printf("%d\\n", valid);
    return 0;
}`,
      ['output', 'If counts.txt contains the following lines, what count is printed?', '5\n-2\nhello\n0\n7\n', ['3'], 'Zero is permitted by n >= 0.', '5, 0 and 7 are valid nonnegative values.'],
      [
        ['What should happen if fopen returns NULL?', ['Check the failure and avoid using that pointer', 'Continue reading with fgets anyway', 'Call free on the pointer then read'], 0, 'A null FILE pointer cannot be used as a stream.'],
        ['Which function distinguishes a stream read error?', ['strlen', 'ferror', 'sizeof'], 1, 'ferror reports the stream error indicator.'],
        ['What releases an opened FILE stream?', ['free', 'delete', 'fclose'], 2, 'fclose ends the standard I/O stream and reports close status.'],
      ]),
    lesson('c-numeric-validation', 'Reject invalid numbers at the boundary', 'strtol, errno, range and trailing text', 'advanced', 17,
      'strtol returns a long and provides an end pointer. Set errno to zero; reject no digits, ERANGE, disallowed trailing text, and values outside your target range before converting. This avoids silently accepting partial or overflowing input.',
      `#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <limits.h>
int main(void) {
    const char *s = "42";
    char *end;
    errno = 0;
    long n = strtol(s, &end, 10);
    if (s == end || *end != '\\0' || errno == ERANGE ||
        n < 0 || n > INT_MAX) return 1;
    printf("%d\\n", (int)n);
    return 0;
}`,
      ['output', 'Which of these strings passes every check in the example? Enter the one valid string.', '18x\n-2\n0\nabc', ['0'], 'The parser requires digits, no trailing junk, and a nonnegative int.', 'Only 0 has valid digits, complete conversion and an allowed range.'],
      [
        ['What does end == s after strtol indicate?', ['No conversion occurred', 'The string is always zero', 'Overflow is impossible'], 0, 'No initial characters were consumed as a number.'],
        ['What does ERANGE indicate?', ['The input used a newline', 'The result was out of representable range', 'A successful exact result'], 1, 'Check errno to detect a range error.'],
        ['Why test *end != \\0?', ['To check the first digit', 'To allocate a new string', 'To reject extra trailing characters'], 2, 'Successful prefix parsing does not ensure the entire input is valid.'],
      ]),
    lesson('c-sort-aggregate', 'Sort and summarize records', 'qsort comparator and aggregating struct arrays', 'advanced', 18,
      'qsort accepts a base address, count, item size and comparator. The comparator returns a negative, zero or positive result according to ordering; compare with relational operators instead of subtraction that can overflow. Once sorted, traverse records to compute statistics.',
      `#include <stdio.h>
#include <stdlib.h>
struct Item { int id; int count; };
int by_id(const void *lhs, const void *rhs) {
    const struct Item *a = lhs, *b = rhs;
    return (a->id > b->id) - (a->id < b->id);
}
int main(void) {
    struct Item items[] = {{3,2},{1,4},{2,8}};
    qsort(items, 3, sizeof items[0], by_id);
    int total = 0;
    for (size_t i=0; i<3; ++i) total += items[i].count;
    printf("%d %d\\n", items[0].id, total);
    return 0;
}`,
      ['output', 'For items {{4,3},{2,7},{3,5}}, what two integers are printed by the same sort and total?', 'items: {4,3}, {2,7}, {3,5}', ['2 15'], 'The smallest id becomes index zero; sum all count fields.', 'ID 2 sorts first and 3+7+5 equals 15.'],
      [
        ['What comparator result means a precedes b?', ['A negative result', 'Always 1', 'Only zero'], 0, 'qsort places the lesser item first according to the comparator.'],
        ['Why avoid return a->id - b->id?', ['It sorts strings', 'Signed subtraction might overflow', 'It changes both records'], 1, 'Relational comparisons avoid an overflowing subtraction.'],
        ['What must qsort receive as item element size?', ['The number of items', 'The size of the pointer', 'The actual size of one record'], 2, 'qsort needs the byte width of each item to move and compare them.'],
      ]),
  ],
  capstone: {
    title: 'Inventory reporter',
    description: 'Read a bounded inventory from standard input, validate rows, allocate records, sort by numeric ID, and print low-stock records and an exact total. Compile locally with cc -std=c11 -Wall -Wextra inventory.c -o inventory. Run the supplied cases, paste your observed output, and compare. This playground does not execute C or certify your source.',
    mode: 'self-check',
    starter: `#include <stdio.h>
#include <stdlib.h>
#include <limits.h>
#define MAX_ITEMS 1000
struct Item { int id; int stock; };
int by_id(const void *lhs, const void *rhs) {
    const struct Item *a = lhs, *b = rhs;
    return (a->id > b->id) - (a->id < b->id);
}
int main(void) {
    int count = 0;
    // TODO: read count, validate 0..MAX_ITEMS then allocate if count > 0.
    // TODO: parse exactly count rows, each id 1..10000 and stock 0..10000.
    // TODO: reject duplicate id; print INVALID and release memory on errors.
    // TODO: qsort records by id, print rows with stock < 5, sum stocks.
    // TODO: print TOTAL n and release memory on all exits.
    (void)count;
    return 0;
}`,
    requirements: ['Read first line as count (0..1000), then exactly count lines of two integers: positive id (1..10000) and stock (0..10000). Reject malformed rows, extras, missing rows or duplicate ids with INVALID.', 'Use bounded line input and checked numeric conversion, a dynamically allocated array of struct Item when count > 0, and release every owned allocation.', 'Sort valid records by ascending id with qsort and a safe comparator. Print LOW id stock for every stock less than 5, followed by TOTAL sum. Print no LOW rows if none qualify.', 'Validate all data before outputting rows; report INVALID alone for bad input. Handle count 0 without allocation.'],
    cases: [
      {label:'Multiple low-stock items and sorting', input:'3\n3 6\n1 2\n2 4\n', expectedOutput:'LOW 1 2\nLOW 2 4\nTOTAL 12'},
      {label:'Boundary and no low stock', input:'2\n5 5\n1 10\n', expectedOutput:'TOTAL 15'},
      {label:'Empty inventory', input:'0\n', expectedOutput:'TOTAL 0'},
      {label:'Invalid stock', input:'2\n1 3\n2 -1\n', expectedOutput:'INVALID'},
      {label:'Duplicate IDs', input:'2\n4 3\n4 9\n', expectedOutput:'INVALID'},
      {label:'Malformed suffix', input:'1\n2 4x\n', expectedOutput:'INVALID'},
    ],
    hint: 'Use fgets and strtol for complete conversion; check for trailing whitespace only. A cleanup path that frees the allocation before returning is easier to audit. Validate all records before producing output.',
  },
};
