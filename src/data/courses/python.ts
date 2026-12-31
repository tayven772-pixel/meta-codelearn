import type { Course } from './types';

export const pythonCourse: Course = {
  "languageId": "python",
  "title": "Python: from first print to tested programs",
  "description": "Learn readable Python through calculations, collections, functions, defensive input handling, and tested data summaries.",
  "lessons": [
    {
      "id": "print-your-first-line",
      "title": "Send a message to the console",
      "concept": "Output",
      "level": "beginner",
      "minutes": 6,
      "explanation": "Python reads instructions from top to bottom. print() sends a value to the console; quotation marks make the enclosed characters a text value (str). Each call normally ends its output with a new line.",
      "example": "print(\"Hello, Ada!\")\nprint(\"Ready to code\")",
      "exercise": {
        "prompt": "Write one Python statement that prints exactly Welcome, coder! to the console. Enter the full statement.",
        "starter": "# Print the welcome message here",
        "answerKind": "code",
        "acceptedAnswers": [
          "print(\"Welcome, coder!\")",
          "print('Welcome, coder!')"
        ],
        "hint": "Use print() and put the text in either matching pair of quotes.",
        "explanation": "print() displays the string without its quotation marks."
      },
      "quiz": [
        {
          "question": "Which function displays a value?",
          "options": [
            "len()",
            "print()",
            "input()"
          ],
          "answerIndex": 1,
          "explanation": "print() writes a value to the console."
        },
        {
          "question": "What is the purpose of the quotes in print(\"cat\")?",
          "options": [
            "They create a string value.",
            "They appear as part of the output.",
            "They make cat a variable."
          ],
          "answerIndex": 0,
          "explanation": "Quotes delimit the text rather than printing themselves."
        },
        {
          "question": "What happens when two ordinary print() calls run in sequence?",
          "options": [
            "They overwrite each other.",
            "Only the second runs.",
            "Their output is on separate lines."
          ],
          "answerIndex": 2,
          "explanation": "print() adds a newline by default."
        }
      ]
    },
    {
      "id": "variables-and-arithmetic",
      "title": "Calculate with named values",
      "concept": "Variables and arithmetic",
      "level": "beginner",
      "minutes": 8,
      "explanation": "An assignment gives a value a name. Reusing the name reads its current value. Python can do arithmetic with numeric values; parentheses control ordering, and updating a variable replaces its earlier value.",
      "example": "price = 7\nquantity = 3\ntotal = price * quantity\nprint(total)",
      "exercise": {
        "prompt": "What exact number will this program print?",
        "starter": "points = 5\npoints = points + 4\nbonus = 2\nprint(points * bonus)",
        "answerKind": "output",
        "acceptedAnswers": [
          "18"
        ],
        "hint": "Work through each assignment in order, then multiply.",
        "explanation": "points becomes 9, and 9 multiplied by 2 is 18."
      },
      "quiz": [
        {
          "question": "What does coins = 12 do?",
          "options": [
            "Tests whether coins is 12.",
            "Prints coins.",
            "Assigns 12 to coins."
          ],
          "answerIndex": 2,
          "explanation": "A single equal sign assigns a value."
        },
        {
          "question": "Which operator multiplies numbers?",
          "options": [
            "x",
            "*",
            "**"
          ],
          "answerIndex": 1,
          "explanation": "* multiplies; ** raises a value to a power."
        },
        {
          "question": "What is the value of (4 + 2) * 3?",
          "options": [
            "18",
            "10",
            "14"
          ],
          "answerIndex": 0,
          "explanation": "Parentheses make the addition happen first."
        }
      ]
    },
    {
      "id": "strings-and-formatting",
      "title": "Build readable messages",
      "concept": "Strings and f-strings",
      "level": "beginner",
      "minutes": 9,
      "explanation": "Strings hold text and have methods such as upper(). An f-string begins with f and inserts an expression placed inside braces. This avoids awkward concatenation between text and numbers.",
      "example": "city = \"oslo\"\nvisitors = 8\nprint(f\"{city.title()}: {visitors} visitors\")",
      "exercise": {
        "prompt": "Complete the print statement to show Order #42 using the variable order. Enter the complete print statement.",
        "starter": "order = 42\n# Your print statement here",
        "answerKind": "code",
        "acceptedAnswers": [
          "print(f\"Order #{order}\")",
          "print(f'Order #{order}')",
          "print(\"Order #\" + str(order))",
          "print('Order #' + str(order))"
        ],
        "hint": "Place order in braces inside an f-string.",
        "explanation": "The f-string evaluates order and inserts its value into the text."
      },
      "quiz": [
        {
          "question": "What is the result of \"tea\".upper()?",
          "options": [
            "tea",
            "TEA",
            "Tea"
          ],
          "answerIndex": 1,
          "explanation": "upper() returns a new string of uppercase letters."
        },
        {
          "question": "Which syntax inserts score into a formatted string?",
          "options": [
            "f\"Score: {score}\"",
            "\"Score: {score}\"",
            "f\"Score: score\""
          ],
          "answerIndex": 0,
          "explanation": "The f prefix and braces together evaluate the expression."
        },
        {
          "question": "How do you join the text \"Age: \" with an integer age using +?",
          "options": [
            "Use age directly.",
            "Use int(\"Age: \").",
            "Use str(age)."
          ],
          "answerIndex": 2,
          "explanation": "str(age) converts the integer to text."
        }
      ]
    },
    {
      "id": "boolean-expressions",
      "title": "Ask true-or-false questions",
      "concept": "Booleans and comparisons",
      "level": "beginner",
      "minutes": 9,
      "explanation": "Comparison operators such as ==, >= and < produce Boolean values True or False. Use and when both conditions must hold, or when at least one must hold, and not to reverse a Boolean.",
      "example": "temperature = 24\nindoors = False\nprint(temperature >= 20 and not indoors)",
      "exercise": {
        "prompt": "What exact Boolean value is printed?",
        "starter": "age = 17\nhas_pass = True\nprint(age >= 18 or has_pass)",
        "answerKind": "output",
        "acceptedAnswers": [
          "True"
        ],
        "hint": "One of the two conditions needs to be true.",
        "explanation": "age >= 18 is False, but has_pass is True, so or returns True."
      },
      "quiz": [
        {
          "question": "Which operator tests equality?",
          "options": [
            "=",
            ">=",
            "=="
          ],
          "answerIndex": 2,
          "explanation": "== compares values; = assigns them."
        },
        {
          "question": "When is a and b true?",
          "options": [
            "When both are true.",
            "When only a is true.",
            "When either is true."
          ],
          "answerIndex": 0,
          "explanation": "and requires both conditions."
        },
        {
          "question": "What does not False evaluate to?",
          "options": [
            "False",
            "True",
            "None"
          ],
          "answerIndex": 1,
          "explanation": "not inverts the Boolean."
        }
      ]
    },
    {
      "id": "conditional-branches",
      "title": "Choose which instructions run",
      "concept": "if, elif, else",
      "level": "beginner",
      "minutes": 11,
      "explanation": "An if statement selects a branch when its condition is true. elif checks another condition only if earlier branches failed. else handles the remaining cases. Indentation identifies the instructions belonging to each branch.",
      "example": "grade = 86\nif grade >= 90:\n    print(\"Excellent\")\nelif grade >= 60:\n    print(\"Pass\")\nelse:\n    print(\"Retry\")",
      "exercise": {
        "prompt": "Predict exactly which message is displayed.",
        "starter": "tickets = 3\nif tickets >= 5:\n    print(\"Group\")\nelif tickets > 0:\n    print(\"Standard\")\nelse:\n    print(\"Sold out\")",
        "answerKind": "output",
        "acceptedAnswers": [
          "Standard"
        ],
        "hint": "Read the branches in order and stop at the first true condition.",
        "explanation": "3 fails the first branch but is greater than 0, so the elif branch runs."
      },
      "quiz": [
        {
          "question": "What indicates the body of an if in Python?",
          "options": [
            "A closing brace",
            "Indentation",
            "A semicolon"
          ],
          "answerIndex": 1,
          "explanation": "Indentation groups the statements inside each branch."
        },
        {
          "question": "If the first if is true, will its elif also run?",
          "options": [
            "Yes, always.",
            "Only when its condition is false.",
            "No."
          ],
          "answerIndex": 2,
          "explanation": "An if/elif chain runs its first matching branch."
        },
        {
          "question": "When does else run?",
          "options": [
            "When all earlier conditions in the chain are false.",
            "Only on errors.",
            "Before the if test."
          ],
          "answerIndex": 0,
          "explanation": "else is the fallback branch."
        }
      ]
    },
    {
      "id": "for-loops-and-range",
      "title": "Repeat and count",
      "concept": "for loops and range()",
      "level": "intermediate",
      "minutes": 12,
      "explanation": "A for loop processes each value from an iterable. range(start, stop) produces successive integers starting at start and excluding stop. A running total can accumulate values inside the loop.",
      "example": "total = 0\nfor number in range(2, 5):\n    total += number\nprint(total)",
      "exercise": {
        "prompt": "Compute the printed total after the loop completes.",
        "starter": "total = 1\nfor number in range(1, 4):\n    total *= number\nprint(total)",
        "answerKind": "output",
        "acceptedAnswers": [
          "6"
        ],
        "hint": "range(1, 4) yields 1, 2, 3; multiply each into total.",
        "explanation": "1 × 1 × 2 × 3 equals 6."
      },
      "quiz": [
        {
          "question": "Which values come from range(3, 6)?",
          "options": [
            "3, 4, 5",
            "3, 4, 5, 6",
            "0, 1, 2"
          ],
          "answerIndex": 0,
          "explanation": "The stop value 6 is excluded."
        },
        {
          "question": "What does count += 1 mean?",
          "options": [
            "Compare count to 1.",
            "Reset count to 1.",
            "Add 1 and assign the result to count."
          ],
          "answerIndex": 2,
          "explanation": "The augmented assignment updates the variable."
        },
        {
          "question": "How often does the body of for i in range(4) run?",
          "options": [
            "Three times.",
            "Four times.",
            "Five times."
          ],
          "answerIndex": 1,
          "explanation": "range(4) supplies 0, 1, 2 and 3."
        }
      ]
    },
    {
      "id": "lists-and-indexes",
      "title": "Manage a collection of items",
      "concept": "Lists and indexing",
      "level": "intermediate",
      "minutes": 13,
      "explanation": "Lists keep values in order and can grow or shrink. The first position has index 0; -1 selects the last item. append() adds a value and len() returns the number of stored items.",
      "example": "books = [\"Dune\", \"Beloved\"]\nbooks.append(\"Emma\")\nprint(books[-1])\nprint(len(books))",
      "exercise": {
        "prompt": "Write only the expression that selects the third item in the list (the string green).",
        "starter": "colors = [\"red\", \"blue\", \"green\", \"gold\"]\n# Your expression here",
        "answerKind": "code",
        "acceptedAnswers": [
          "colors[2]",
          "colors[-2]"
        ],
        "hint": "The first item has index 0.",
        "explanation": "The item in the third position has index 2; negative index -2 also refers to green."
      },
      "quiz": [
        {
          "question": "What does items[-1] select?",
          "options": [
            "The last item.",
            "The first item.",
            "Every item."
          ],
          "answerIndex": 0,
          "explanation": "Negative indexes count from the end."
        },
        {
          "question": "Which list method adds one element at the end?",
          "options": [
            "upper()",
            "sort()",
            "append()"
          ],
          "answerIndex": 2,
          "explanation": "append() adds one value to the end."
        },
        {
          "question": "If items = [10, 20, 30], what does len(items) return?",
          "options": [
            "2",
            "3",
            "30"
          ],
          "answerIndex": 1,
          "explanation": "len() counts elements, not their values."
        }
      ]
    },
    {
      "id": "dictionaries-and-keys",
      "title": "Organize values by meaningful keys",
      "concept": "Dictionaries",
      "level": "intermediate",
      "minutes": 14,
      "explanation": "A dictionary maps unique keys to values. Square brackets can look up a known key, while get(key, default) returns a fallback if the key is absent. Assigning a key creates or replaces its associated value.",
      "example": "stock = {\"apple\": 4, \"pear\": 2}\nstock[\"apple\"] += 1\nprint(stock.get(\"banana\", 0))\nprint(stock[\"apple\"])",
      "exercise": {
        "prompt": "Write the expression that safely looks up the key \"pear\", returning 0 when it is missing.",
        "starter": "inventory = {\"apple\": 3}\n# Your expression here",
        "answerKind": "code",
        "acceptedAnswers": [
          "inventory.get(\"pear\", 0)",
          "inventory.get('pear', 0)"
        ],
        "hint": "Call .get() with the key and the fallback.",
        "explanation": "get() returns 0 without raising a KeyError when the dictionary has no pear key."
      },
      "quiz": [
        {
          "question": "Which dictionary method supplies a fallback?",
          "options": [
            "append()",
            "get()",
            "range()"
          ],
          "answerIndex": 1,
          "explanation": "get(key, default) returns the default for a missing key."
        },
        {
          "question": "What happens when an existing key is assigned a new value?",
          "options": [
            "The associated value is replaced.",
            "A duplicate key is created.",
            "The key is deleted."
          ],
          "answerIndex": 0,
          "explanation": "Dictionary keys are unique."
        },
        {
          "question": "With d = {\"x\": 4}, what is d[\"x\"]?",
          "options": [
            "\"x\"",
            "None",
            "4"
          ],
          "answerIndex": 2,
          "explanation": "The bracket lookup returns its associated value."
        }
      ]
    },
    {
      "id": "functions-and-returns",
      "title": "Extract reusable calculations",
      "concept": "Functions and return values",
      "level": "intermediate",
      "minutes": 14,
      "explanation": "A function packages a task with def. Parameters receive arguments at the call site. return ends the function and provides a result that can be stored, printed or passed to another function.",
      "example": "def area(width, height):\n    return width * height\nsize = area(3, 6)\nprint(size)",
      "exercise": {
        "prompt": "Complete the function body: enter only the statement that returns the sum of a and b.",
        "starter": "def add(a, b):\n    # Your statement here",
        "answerKind": "code",
        "acceptedAnswers": [
          "return a + b",
          "return b + a"
        ],
        "hint": "Use return followed by the arithmetic expression.",
        "explanation": "Returning a + b sends the numeric sum back to the caller instead of merely displaying it."
      },
      "quiz": [
        {
          "question": "What is an argument?",
          "options": [
            "A syntax error.",
            "The function name.",
            "A value passed into a function call."
          ],
          "answerIndex": 2,
          "explanation": "A call passes arguments to parameters."
        },
        {
          "question": "How does return differ from print?",
          "options": [
            "return gives the caller a value.",
            "return always writes to the console.",
            "They are identical."
          ],
          "answerIndex": 0,
          "explanation": "print displays information; return passes a value to the caller."
        },
        {
          "question": "What does a function with no explicit return normally give back?",
          "options": [
            "0",
            "None",
            "True"
          ],
          "answerIndex": 1,
          "explanation": "Python returns None implicitly."
        }
      ]
    },
    {
      "id": "while-loops",
      "title": "Repeat until a condition changes",
      "concept": "while loops",
      "level": "intermediate",
      "minutes": 15,
      "explanation": "A while loop repeats while its condition is true. The body usually changes a variable involved in that condition so the loop can terminate. If the condition is initially false, its body never runs.",
      "example": "battery = 3\nwhile battery > 0:\n    print(battery)\n    battery -= 1\nprint(\"Done\")",
      "exercise": {
        "prompt": "What exact output appears, one value per line?",
        "starter": "count = 1\nwhile count < 4:\n    print(count)\n    count += 1",
        "answerKind": "output",
        "acceptedAnswers": [
          "1\n2\n3"
        ],
        "hint": "The condition is checked before each pass.",
        "explanation": "The loop prints 1, then 2, then 3; it stops when count becomes 4."
      },
      "quiz": [
        {
          "question": "When does a while loop evaluate its condition?",
          "options": [
            "Only after finishing all iterations.",
            "Before each iteration.",
            "Never."
          ],
          "answerIndex": 1,
          "explanation": "The condition determines whether another iteration begins."
        },
        {
          "question": "What often causes an accidental infinite loop?",
          "options": [
            "A return statement completes.",
            "The loop condition starts false.",
            "The condition stays true."
          ],
          "answerIndex": 2,
          "explanation": "If the condition cannot become false and nothing exits, repetition continues."
        },
        {
          "question": "When does while False run its body?",
          "options": [
            "Never.",
            "Exactly once.",
            "Forever."
          ],
          "answerIndex": 0,
          "explanation": "False prevents entry into the loop."
        }
      ]
    },
    {
      "id": "conversion-and-exceptions",
      "title": "Handle invalid numeric input",
      "concept": "Conversion and exception handling",
      "level": "advanced",
      "minutes": 17,
      "explanation": "Input commonly arrives as a string. int() converts a valid numeric string but raises ValueError when the text is not an integer. A try/except block can catch that expected error and provide a useful fallback. Catch the specific exception that matches the problem.",
      "example": "raw = \"oops\"\ntry:\n    amount = int(raw)\n    print(amount * 2)\nexcept ValueError:\n    print(\"Enter a whole number\")",
      "exercise": {
        "prompt": "Predict the exact displayed text for this input.",
        "starter": "raw = \"7.5\"\ntry:\n    print(int(raw))\nexcept ValueError:\n    print(\"Invalid\")",
        "answerKind": "output",
        "acceptedAnswers": [
          "Invalid"
        ],
        "hint": "int(\"7.5\") cannot parse decimal notation as an integer.",
        "explanation": "The conversion raises ValueError, so the exception handler prints Invalid."
      },
      "quiz": [
        {
          "question": "Which exception does int(\"xyz\") raise?",
          "options": [
            "KeyError",
            "ZeroDivisionError",
            "ValueError"
          ],
          "answerIndex": 2,
          "explanation": "The string is not a valid integer."
        },
        {
          "question": "Why catch a specific exception?",
          "options": [
            "It handles the expected failure without hiding unrelated problems.",
            "It makes every operation succeed.",
            "It disables the code in try."
          ],
          "answerIndex": 0,
          "explanation": "Specific handlers help reveal other bugs."
        },
        {
          "question": "What type does int(\"12\") return?",
          "options": [
            "str",
            "int",
            "bool"
          ],
          "answerIndex": 1,
          "explanation": "The conversion yields an integer value."
        }
      ]
    },
    {
      "id": "list-comprehensions",
      "title": "Transform and filter collections",
      "concept": "List comprehensions",
      "level": "advanced",
      "minutes": 17,
      "explanation": "A list comprehension builds a new list in the form [expression for item in collection if condition]. Read it in this order: visit each item, keep it only if the condition is true, then calculate the expression. The % operator gives the remainder: number % 2 == 0 means even, while number % 2 != 0 means odd. The ** 2 expression squares a number. The worked example filters odd values and squares them, then shows the equivalent regular loop. For your exercise, adapt the filter to keep even numbers.",
      "example": "values = [3, 8, 11, 5]\n# Keep odd values: % 2 gives the remainder after dividing by 2.\n# ** 2 squares each value that passes the filter.\nodd_squares = [value ** 2 for value in values if value % 2 != 0]\nprint(odd_squares)\n\n# The same result using a regular loop:\nresult = []\nfor value in values:\n    if value % 2 != 0:\n        result.append(value ** 2)\nprint(result)",
      "exercise": {
        "prompt": "Enter a list comprehension that returns the squares of only the even numbers in nums.",
        "starter": "nums = [1, 2, 3, 4, 5, 6]\n# Your expression here",
        "answerKind": "code",
        "acceptedAnswers": [
          "[n * n for n in nums if n % 2 == 0]",
          "[n ** 2 for n in nums if n % 2 == 0]",
          "[x * x for x in nums if x % 2 == 0]",
          "[x ** 2 for x in nums if x % 2 == 0]"
        ],
        "hint": "Start with the pattern [expression for item in collection if condition]. Use nums as your collection, square each item with ** 2, and keep only values whose remainder after dividing by 2 equals zero.",
        "explanation": "The filter keeps 2, 4, and 6, and the expression produces [4, 16, 36]."
      },
      "quiz": [
        {
          "question": "What does n % 2 == 0 test?",
          "options": [
            "Whether n is even.",
            "Whether n equals two.",
            "Whether n is positive."
          ],
          "answerIndex": 0,
          "explanation": "The remainder after dividing an even integer by two is zero."
        },
        {
          "question": "Does [x * 2 for x in numbers] modify numbers itself?",
          "options": [
            "Yes, in place.",
            "No; it builds a new list.",
            "Only when numbers is empty."
          ],
          "answerIndex": 1,
          "explanation": "A list comprehension constructs a new list."
        },
        {
          "question": "In [x for x in items if x > 3], which items are retained?",
          "options": [
            "Exactly the value 3.",
            "Values less than 3.",
            "Values greater than 3."
          ],
          "answerIndex": 2,
          "explanation": "The if clause filters the source iterable."
        }
      ]
    },
    {
      "id": "sorting-with-keys",
      "title": "Rank records using a selector",
      "concept": "Sorting and key functions",
      "level": "advanced",
      "minutes": 18,
      "explanation": "sorted() returns an ordered copy of an iterable instead of changing the original list. A key function receives each item and returns the value used for comparison. reverse=True changes ascending order into descending order. Python sorting is stable for equal keys.",
      "example": "players = [{\"name\": \"Ada\", \"score\": 18}, {\"name\": \"Leo\", \"score\": 35}]\nranked = sorted(players, key=lambda player: player[\"score\"], reverse=True)\nprint(ranked[0][\"name\"])",
      "exercise": {
        "prompt": "Which name is printed by this program?",
        "starter": "items = [(\"pen\", 3), (\"book\", 1), (\"tape\", 2)]\nordered = sorted(items, key=lambda item: item[1])\nprint(ordered[0][0])",
        "answerKind": "output",
        "acceptedAnswers": [
          "book"
        ],
        "hint": "The key reads index 1 of each tuple, and default sorting is ascending.",
        "explanation": "Book has the smallest key, 1, so it is first."
      },
      "quiz": [
        {
          "question": "What does a sorting key function produce?",
          "options": [
            "The final printed message.",
            "A comparable value for each item.",
            "An unrelated Boolean error."
          ],
          "answerIndex": 1,
          "explanation": "The key specifies which property determines order."
        },
        {
          "question": "How is descending order requested with sorted()?",
          "options": [
            "reverse=False",
            "key=False",
            "reverse=True"
          ],
          "answerIndex": 2,
          "explanation": "reverse=True reverses the sort direction."
        },
        {
          "question": "What happens to a list passed to sorted()?",
          "options": [
            "The list itself stays unchanged.",
            "It is sorted in place.",
            "It is emptied."
          ],
          "answerIndex": 0,
          "explanation": "sorted() produces a new list."
        }
      ]
    },
    {
      "id": "aggregate-records",
      "title": "Build useful summaries",
      "concept": "Aggregation and grouping",
      "level": "advanced",
      "minutes": 20,
      "explanation": "Aggregate values by looping over records and accumulating results. A dictionary can store a separate total for each group. get(key, 0) provides an initial zero when a group has not appeared yet; then repeated keys add to their existing totals.",
      "example": "sales = [(\"food\", 5), (\"books\", 9), (\"food\", 3)]\ntotals = {}\nfor category, amount in sales:\n    totals[category] = totals.get(category, 0) + amount\nprint(totals[\"food\"])",
      "exercise": {
        "prompt": "Predict the exact two totals displayed (one number per line).",
        "starter": "orders = [(\"A\", 2), (\"B\", 7), (\"A\", 4), (\"B\", 1)]\nresult = {}\nfor name, count in orders:\n    result[name] = result.get(name, 0) + count\nprint(result[\"A\"])\nprint(result[\"B\"])",
        "answerKind": "output",
        "acceptedAnswers": [
          "6\n8"
        ],
        "hint": "Track one total for A and a different total for B.",
        "explanation": "A contains 2 + 4 = 6, and B contains 7 + 1 = 8."
      },
      "quiz": [
        {
          "question": "Why use totals.get(category, 0)?",
          "options": [
            "It initializes an unseen category at zero.",
            "It deletes an existing category.",
            "It sorts categories."
          ],
          "answerIndex": 0,
          "explanation": "A missing key needs an initial amount."
        },
        {
          "question": "What data structure suits separate totals by category?",
          "options": [
            "A single Boolean.",
            "One character.",
            "A dictionary."
          ],
          "answerIndex": 2,
          "explanation": "A dictionary maps each category to its accumulated total."
        },
        {
          "question": "When unpacking for name, value in pairs, what must each pair provide?",
          "options": [
            "One value.",
            "Two values.",
            "Three values."
          ],
          "answerIndex": 1,
          "explanation": "Tuple/list unpacking requires the same number of values and target names."
        }
      ]
    },
    {
      "id": "testing-and-edge-cases",
      "title": "Prove calculations behave at boundaries",
      "concept": "Unit tests and edge cases",
      "level": "advanced",
      "minutes": 22,
      "explanation": "Tests describe expected behavior for ordinary and unusual inputs. assert checks a Boolean expression and raises AssertionError when it is false. Include boundaries, invalid data and empty collections so assumptions are tested; use pure functions to make results easy to verify.",
      "example": "def average(values):\n    return sum(values) / len(values) if values else 0\nassert average([2, 4]) == 3\nassert average([]) == 0",
      "exercise": {
        "prompt": "Enter one assert statement that verifies the empty-list behavior of this function (the expected count is 0).",
        "starter": "def count_positive(values):\n    return sum(1 for value in values if value > 0)\n# Your assertion here",
        "answerKind": "code",
        "acceptedAnswers": [
          "assert count_positive([]) == 0",
          "assert 0 == count_positive([])"
        ],
        "hint": "Call count_positive([]) and compare its return value with zero.",
        "explanation": "The assertion confirms the empty collection is handled without counting anything."
      },
      "quiz": [
        {
          "question": "Which exception is raised by assert False?",
          "options": [
            "IndexError",
            "AssertionError",
            "ValueError"
          ],
          "answerIndex": 1,
          "explanation": "A failed assertion raises AssertionError."
        },
        {
          "question": "Which is a useful edge case for a list aggregator?",
          "options": [
            "Only a long list of identical valid values.",
            "Only the last known passing example.",
            "An empty list."
          ],
          "answerIndex": 2,
          "explanation": "Empty input often exposes assumptions about length or indexing."
        },
        {
          "question": "What makes a pure calculation function easier to test?",
          "options": [
            "Its return is determined by the arguments.",
            "It modifies global variables each call.",
            "It always prints instead of returning."
          ],
          "answerIndex": 0,
          "explanation": "Deterministic results can be compared directly."
        }
      ]
    }
  ],
  "capstone": {
    "title": "Leaderboard report",
    "description": "Write summarize(players), accepting a list of (name, score_text) pairs. Ignore scores that cannot be converted to integers or are negative. Return the string \"No valid players\" if no valid scores remain. Otherwise rank by descending numeric score, then ascending player name; report the first player, their score, and the integer total. Print the returned string when testing. Run locally with Python 3 and compare your exact outputs below.",
    "starter": "def summarize(players):\n    # TODO: validate each score, collect the valid records, rank, total, format.\n    pass\n\nprint(summarize([(\"Ada\", \"12\"), (\"Leo\", \"7\")]))",
    "requirements": [
      "Use a function with a return value.",
      "Convert the score strings with int() and catch ValueError; reject negative scores.",
      "Accumulate only valid entries, calculate their total, and handle an empty collection.",
      "Sort by descending score, then ascending name using a key.",
      "Return the exact requested report format: Winner: NAME (SCORE); Total: TOTAL."
    ],
    "cases": [
      {
        "label": "Typical scores",
        "input": "[(\"Ada\", \"12\"), (\"Leo\", \"7\")]",
        "expectedOutput": "Winner: Ada (12); Total: 19"
      },
      {
        "label": "Reject invalid records",
        "input": "[(\"Nia\", \"oops\"), (\"Sam\", \"-3\"), (\"Bo\", \"9\")]",
        "expectedOutput": "Winner: Bo (9); Total: 9"
      },
      {
        "label": "Tie-break uses names",
        "input": "[(\"Zoe\", \"8\"), (\"Ana\", \"8\"), (\"Kai\", \"2\")]",
        "expectedOutput": "Winner: Ana (8); Total: 18"
      },
      {
        "label": "No valid entries",
        "input": "[(\"Sam\", \"-1\"), (\"Paz\", \"bad\")]",
        "expectedOutput": "No valid players"
      },
      {
        "label": "Zero is a valid score",
        "input": "[(\"Lin\", \"0\")]",
        "expectedOutput": "Winner: Lin (0); Total: 0"
      }
    ],
    "hint": "Build a list of (name, numeric_score) tuples inside try/except. Sort with a key such as (-score, name), then sum valid scores. Keep the return format consistent.",
    "mode": "self-check"
  }
};
