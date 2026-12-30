import type { Course } from './types';

export const rubyCourse: Course = {
  "languageId": "ruby",
  "title": "Ruby: expressive programs and objects",
  "description": "Build Ruby programs with idiomatic strings, blocks, Enumerable collections, defensive parsing, classes, and compact reporting.",
  "lessons": [
    {
      "id": "puts-and-irb",
      "title": "Meet Ruby in the terminal",
      "concept": "puts and text literals",
      "level": "beginner",
      "minutes": 6,
      "explanation": "Ruby executes statements in order. puts prints a value followed by a newline; print does not automatically add one. Write text inside matching quotes. IRB is Ruby’s interactive shell and is useful for trying small snippets.",
      "example": "puts \"Starting Ruby\"\nputs \"Next step\"",
      "exercise": {
        "prompt": "Write one complete Ruby statement that prints the message Ruby is ready! with a trailing newline.",
        "starter": "# Your statement here",
        "answerKind": "code",
        "acceptedAnswers": [
          "puts \"Ruby is ready!\"",
          "puts 'Ruby is ready!'",
          "puts(\"Ruby is ready!\")",
          "puts('Ruby is ready!')"
        ],
        "hint": "Use puts and a quoted string.",
        "explanation": "puts writes the string then adds the newline."
      },
      "quiz": [
        {
          "question": "Which command opens the standard interactive Ruby shell?",
          "options": [
            "python",
            "ruby --compile",
            "irb"
          ],
          "answerIndex": 2,
          "explanation": "IRB is the standard interactive Ruby REPL."
        },
        {
          "question": "Which method automatically appends a newline?",
          "options": [
            "puts",
            "print",
            "chomp"
          ],
          "answerIndex": 0,
          "explanation": "puts terminates the displayed value with a newline."
        },
        {
          "question": "What does puts \"Hi\" show?",
          "options": [
            "\"Hi\"",
            "Hi",
            "puts Hi"
          ],
          "answerIndex": 1,
          "explanation": "The quotation marks delimit the string, not the output."
        }
      ]
    },
    {
      "id": "ruby-numbers-and-assignment",
      "title": "Calculate a purchase",
      "concept": "Numbers and assignment",
      "level": "beginner",
      "minutes": 8,
      "explanation": "Ruby variables are assigned with =. Numeric literals can be Integer or Float. Dividing two integers gives an integer result, whereas using a Float produces fractional division. Multiplication uses * and addition uses +.",
      "example": "cost = 18\npeople = 4\nputs cost / people\nputs cost.to_f / people",
      "exercise": {
        "prompt": "Predict the exact output, one value per line.",
        "starter": "total = 11\nputs total / 2\nputs total / 2.0",
        "answerKind": "output",
        "acceptedAnswers": [
          "5\n5.5"
        ],
        "hint": "Both integer operands give an integer quotient; 2.0 is a Float.",
        "explanation": "11 / 2 yields 5; 11 / 2.0 yields 5.5."
      },
      "quiz": [
        {
          "question": "What is 9 / 2 in Ruby when both are integers?",
          "options": [
            "4.5",
            "4",
            "5"
          ],
          "answerIndex": 1,
          "explanation": "Integer division returns an integer quotient."
        },
        {
          "question": "Which method can convert an Integer into a Float?",
          "options": [
            "to_s",
            "to_sym",
            "to_f"
          ],
          "answerIndex": 2,
          "explanation": "to_f converts numeric values to floating point."
        },
        {
          "question": "How do you assign 6 to count?",
          "options": [
            "count = 6",
            "count == 6",
            "count => 6"
          ],
          "answerIndex": 0,
          "explanation": "= assigns; == compares values."
        }
      ]
    },
    {
      "id": "ruby-string-methods",
      "title": "Interpolate a friendly message",
      "concept": "Strings and interpolation",
      "level": "beginner",
      "minutes": 9,
      "explanation": "Double-quoted strings support expression interpolation using #{...}. String methods such as capitalize, downcase and strip return transformed values. Single quotes generally keep interpolation syntax literal.",
      "example": "name = \"ravi\"\nputs \"Welcome, #{name.capitalize}!\"",
      "exercise": {
        "prompt": "Write one statement that prints Ticket 17 for the given variable using interpolation.",
        "starter": "ticket = 17\n# Your statement here",
        "answerKind": "code",
        "acceptedAnswers": [
          "puts \"Ticket #{ticket}\"",
          "puts(\"Ticket #{ticket}\")"
        ],
        "hint": "Place the variable inside #{...} in a double-quoted string.",
        "explanation": "Interpolation evaluates ticket and inserts 17."
      },
      "quiz": [
        {
          "question": "Which quotes support ordinary interpolation?",
          "options": [
            "Only single quotes.",
            "Neither.",
            "Double quotes."
          ],
          "answerIndex": 2,
          "explanation": "Ruby evaluates #{...} inside double-quoted strings."
        },
        {
          "question": "What does \"MiXeD\".downcase return?",
          "options": [
            "mixed",
            "MIXED",
            "MiXeD"
          ],
          "answerIndex": 0,
          "explanation": "downcase returns lowercase text."
        },
        {
          "question": "What does \"  hi  \".strip return?",
          "options": [
            "\"  hi  \"",
            "hi",
            "h"
          ],
          "answerIndex": 1,
          "explanation": "strip removes surrounding whitespace."
        }
      ]
    },
    {
      "id": "truthiness-and-comparison",
      "title": "Use Ruby’s true and false values",
      "concept": "Booleans, nil and comparisons",
      "level": "beginner",
      "minutes": 9,
      "explanation": "Ruby comparisons use ==, < and >=. Only false and nil are falsey; 0 and empty strings are truthy. Use && to require both truthy operands, || to find a truthy operand, and ! to invert truthiness.",
      "example": "active = true\ncredits = 0\nputs(active && credits >= 3)",
      "exercise": {
        "prompt": "What exact output appears?",
        "starter": "value = 0\nif value\n  puts \"truthy\"\nelse\n  puts \"falsey\"\nend",
        "answerKind": "output",
        "acceptedAnswers": [
          "truthy"
        ],
        "hint": "Ruby does not treat the integer zero as false.",
        "explanation": "Only false and nil are falsey, so 0 selects the first branch."
      },
      "quiz": [
        {
          "question": "Which pair contains Ruby’s only falsey values?",
          "options": [
            "0 and \"\"",
            "false and nil",
            "0 and nil"
          ],
          "answerIndex": 1,
          "explanation": "false and nil are the two falsey values."
        },
        {
          "question": "Which operator compares two values for equality?",
          "options": [
            "==",
            "=",
            "=>"
          ],
          "answerIndex": 0,
          "explanation": "== checks equality; = assigns."
        },
        {
          "question": "What is !nil?",
          "options": [
            "false",
            "nil",
            "true"
          ],
          "answerIndex": 2,
          "explanation": "nil is falsey, so negating it yields true."
        }
      ]
    },
    {
      "id": "ruby-branches",
      "title": "Choose among outcomes",
      "concept": "if, elsif, case",
      "level": "beginner",
      "minutes": 11,
      "explanation": "Ruby writes if…elsif…else/end to choose a branch. A case expression is convenient when comparing an expression against several when alternatives. Conditions are evaluated in order, and only the first matching branch is selected.",
      "example": "day = \"Sat\"\ncase day\nwhen \"Sat\", \"Sun\"\n  puts \"Weekend\"\nelse\n  puts \"Weekday\"\nend",
      "exercise": {
        "prompt": "Predict the message displayed for this score.",
        "starter": "score = 74\nif score >= 90\n  puts \"Gold\"\nelsif score >= 70\n  puts \"Silver\"\nelse\n  puts \"Bronze\"\nend",
        "answerKind": "output",
        "acceptedAnswers": [
          "Silver"
        ],
        "hint": "The first comparison fails, so evaluate elsif next.",
        "explanation": "74 is below 90 and at least 70, so the second branch runs."
      },
      "quiz": [
        {
          "question": "How is a Ruby if block normally closed?",
          "options": [
            "}",
            "endif",
            "end"
          ],
          "answerIndex": 2,
          "explanation": "Ruby uses end to finish many control-flow blocks."
        },
        {
          "question": "Which keyword checks a later condition in an if chain?",
          "options": [
            "elif",
            "elsif",
            "elseif"
          ],
          "answerIndex": 1,
          "explanation": "Ruby spells the keyword elsif."
        },
        {
          "question": "When is case especially useful?",
          "options": [
            "Choosing among several known alternatives.",
            "Appending to an array.",
            "Converting a string into an Integer."
          ],
          "answerIndex": 0,
          "explanation": "when clauses express a series of possible matches."
        }
      ]
    },
    {
      "id": "arrays-and-ranges",
      "title": "Select elements and slices",
      "concept": "Arrays, indexes and ranges",
      "level": "intermediate",
      "minutes": 12,
      "explanation": "Arrays keep values in order and accept zero-based or negative indexes. A range such as 1..3 includes both ends while 1...3 excludes the last. Array slices return a selected part of the collection.",
      "example": "tracks = [\"Intro\", \"Loop\", \"Final\"]\nputs tracks[-1]\nputs tracks[0..1]",
      "exercise": {
        "prompt": "Enter only the expression that retrieves the last item, \"kiwi\".",
        "starter": "fruit = [\"plum\", \"peach\", \"kiwi\"]\n# Expression here",
        "answerKind": "code",
        "acceptedAnswers": [
          "fruit[-1]",
          "fruit.last",
          "fruit[2]"
        ],
        "hint": "You can use -1 or the last method.",
        "explanation": "Both negative indexing and .last retrieve the final stored element."
      },
      "quiz": [
        {
          "question": "What index selects the first array element?",
          "options": [
            "1",
            "-1",
            "0"
          ],
          "answerIndex": 2,
          "explanation": "Ruby arrays start at index 0."
        },
        {
          "question": "Which range excludes its endpoint?",
          "options": [
            "1..4",
            "1...4",
            "[1,4]"
          ],
          "answerIndex": 1,
          "explanation": "Three dots create an exclusive range."
        },
        {
          "question": "Which method appends an element?",
          "options": [
            "push",
            "strip",
            "fetch"
          ],
          "answerIndex": 0,
          "explanation": "push adds an element to the array."
        }
      ]
    },
    {
      "id": "ruby-hashes-and-symbols",
      "title": "Name fields in a record",
      "concept": "Hashes and symbols",
      "level": "intermediate",
      "minutes": 13,
      "explanation": "Hashes map unique keys to associated values. Symbols such as :name are commonly used as record keys. In a literal, name: \"Ada\" is shorthand for :name => \"Ada\". fetch(key, default) returns a supplied fallback if the key is absent.",
      "example": "profile = { name: \"Maya\", level: 2 }\nputs profile[:name]\nputs profile.fetch(:points, 0)",
      "exercise": {
        "prompt": "Write only the expression that reads the level symbol key from profile.",
        "starter": "profile = { name: \"Paz\", level: 5 }\n# Expression here",
        "answerKind": "code",
        "acceptedAnswers": [
          "profile[:level]",
          "profile.fetch(:level)"
        ],
        "hint": "Use square brackets around :level.",
        "explanation": "The symbol-key lookup returns the stored number 5."
      },
      "quiz": [
        {
          "question": "Which is a Symbol literal?",
          "options": [
            ":role",
            "\"role\"",
            "role()"
          ],
          "answerIndex": 0,
          "explanation": "A colon followed by an identifier makes a Symbol."
        },
        {
          "question": "What is the key type in {color: \"red\"}?",
          "options": [
            "String",
            "Integer",
            "Symbol"
          ],
          "answerIndex": 2,
          "explanation": "The shorthand color: uses a Symbol key."
        },
        {
          "question": "What does h.fetch(:score, 0) do if the key is absent?",
          "options": [
            "Raises unconditionally.",
            "Returns 0.",
            "Adds :score to h."
          ],
          "answerIndex": 1,
          "explanation": "With a default argument, fetch returns that fallback."
        }
      ]
    },
    {
      "id": "blocks-and-each",
      "title": "Iterate Ruby-style",
      "concept": "Blocks and each",
      "level": "intermediate",
      "minutes": 14,
      "explanation": "Ruby methods often take a block. each calls its block once for every element; vertical bars name block parameters. Use an accumulator outside the block if the goal is to compute a total.",
      "example": "total = 0\n[2, 4, 6].each do |number|\n  total += number\nend\nputs total",
      "exercise": {
        "prompt": "Predict the printed value.",
        "starter": "letters = [\"a\", \"b\", \"c\"]\nword = \"\"\nletters.each { |letter| word += letter.upcase }\nputs word",
        "answerKind": "output",
        "acceptedAnswers": [
          "ABC"
        ],
        "hint": "Each iteration appends one uppercase letter.",
        "explanation": "The block visits a, b and c in order and builds ABC."
      },
      "quiz": [
        {
          "question": "What is |item| in an each block?",
          "options": [
            "A string delimiter.",
            "The block parameter.",
            "A comparison operator."
          ],
          "answerIndex": 1,
          "explanation": "The parameter receives the current element."
        },
        {
          "question": "What does each usually return?",
          "options": [
            "The original receiver.",
            "A transformed list.",
            "The number of iterations."
          ],
          "answerIndex": 0,
          "explanation": "each is for iteration; map is for transformed results."
        },
        {
          "question": "Which pairs open and close a multiline block?",
          "options": [
            "begin and else",
            "then and done",
            "do and end"
          ],
          "answerIndex": 2,
          "explanation": "do…end is the common multiline block syntax."
        }
      ]
    },
    {
      "id": "ruby-methods-keyword-args",
      "title": "Design reusable methods",
      "concept": "Methods and arguments",
      "level": "intermediate",
      "minutes": 15,
      "explanation": "Define methods using def and end. The final evaluated expression is returned implicitly unless an explicit return exits earlier. Keyword arguments such as tax: 0 make call sites clearer and can provide defaults.",
      "example": "def invoice(subtotal, tax: 0)\n  subtotal + tax\nend\nputs invoice(20, tax: 3)",
      "exercise": {
        "prompt": "Predict the printed amount from a method call with a keyword override.",
        "starter": "def shipping(weight, rate: 2)\n  weight * rate\nend\nputs shipping(4, rate: 3)",
        "answerKind": "output",
        "acceptedAnswers": [
          "12"
        ],
        "hint": "The provided rate overrides the default value 2.",
        "explanation": "The method returns 4 × 3 = 12."
      },
      "quiz": [
        {
          "question": "What value is normally returned by a Ruby method with no return keyword?",
          "options": [
            "nil in every case.",
            "The first argument.",
            "The last evaluated expression."
          ],
          "answerIndex": 2,
          "explanation": "Ruby supports implicit method return values."
        },
        {
          "question": "What does rate: 2 in a definition provide?",
          "options": [
            "A hash that replaces the method.",
            "A keyword argument with default 2.",
            "A mandatory positional argument."
          ],
          "answerIndex": 1,
          "explanation": "A default can be overridden by a named argument."
        },
        {
          "question": "What starts a method definition?",
          "options": [
            "def",
            "function",
            "let"
          ],
          "answerIndex": 0,
          "explanation": "Methods are introduced by def."
        }
      ]
    },
    {
      "id": "enumerable-map-select",
      "title": "Create new filtered and transformed lists",
      "concept": "Enumerable map and select",
      "level": "intermediate",
      "minutes": 15,
      "explanation": "Enumerable gives array-like collections powerful operations. select retains elements when a block is truthy. map transforms every retained value. Both return new arrays; chaining them makes a multi-step transformation readable.",
      "example": "prices = [3, 6, 10]\nwith_fee = prices.select { |p| p >= 5 }.map { |p| p + 1 }\np with_fee",
      "exercise": {
        "prompt": "Write only an expression that returns all even numbers from nums.",
        "starter": "nums = [1, 2, 3, 4, 5, 6]\n# Expression here",
        "answerKind": "code",
        "acceptedAnswers": [
          "nums.select { |n| n.even? }",
          "nums.select { |n| n % 2 == 0 }",
          "nums.select(&:even?)"
        ],
        "hint": "select keeps elements that satisfy even?.",
        "explanation": "select chooses 2, 4 and 6 without changing nums."
      },
      "quiz": [
        {
          "question": "Which method transforms each item?",
          "options": [
            "map",
            "select",
            "each"
          ],
          "answerIndex": 0,
          "explanation": "map collects each block result."
        },
        {
          "question": "Which method filters items by a truthy block?",
          "options": [
            "join",
            "reverse",
            "select"
          ],
          "answerIndex": 2,
          "explanation": "select evaluates the block and keeps matching elements."
        },
        {
          "question": "What does [2, 3].map { |n| n * 2 } return?",
          "options": [
            "[2, 3]",
            "[4, 6]",
            "5"
          ],
          "answerIndex": 1,
          "explanation": "Each output is the original number multiplied by two."
        }
      ]
    },
    {
      "id": "strict-parsing-and-rescue",
      "title": "Reject malformed data",
      "concept": "Integer conversion and rescue",
      "level": "advanced",
      "minutes": 17,
      "explanation": "When a numeric string must be valid, use Integer(text, 10). It raises ArgumentError for invalid integer text; rescue ArgumentError provides a controlled fallback. Unlike to_i, strict conversion does not quietly turn malformed input into zero.",
      "example": "raw = \"x4\"\nbegin\n  puts Integer(raw, 10)\nrescue ArgumentError\n  puts \"Invalid\"\nend",
      "exercise": {
        "prompt": "What exact text does the program print?",
        "starter": "raw = \"6.5\"\nbegin\n  puts Integer(raw, 10)\nrescue ArgumentError\n  puts \"Whole number required\"\nend",
        "answerKind": "output",
        "acceptedAnswers": [
          "Whole number required"
        ],
        "hint": "Integer conversion cannot accept a decimal-formatted string in this case.",
        "explanation": "Integer(\"6.5\", 10) raises ArgumentError and rescue handles it."
      },
      "quiz": [
        {
          "question": "Why prefer Integer(text, 10) for validated user input?",
          "options": [
            "It always produces zero.",
            "It parses every Float as text.",
            "It raises on invalid integer text."
          ],
          "answerIndex": 2,
          "explanation": "Strict conversion identifies malformed numeric strings."
        },
        {
          "question": "Which keyword catches a raised exception?",
          "options": [
            "rescue",
            "catch_error",
            "except"
          ],
          "answerIndex": 0,
          "explanation": "rescue handles matching exceptions in Ruby."
        },
        {
          "question": "Which is a valid integer string for this conversion?",
          "options": [
            "\"42.5\"",
            "\"42\"",
            "\"abc\""
          ],
          "answerIndex": 1,
          "explanation": "The digits represent a base-10 integer."
        }
      ]
    },
    {
      "id": "grouping-records",
      "title": "Group a receipt’s lines",
      "concept": "group_by and nested collections",
      "level": "advanced",
      "minutes": 18,
      "explanation": "group_by returns a hash mapping a computed key to arrays of matching items. Each item stays in its original group order. Combining group_by with map or sum lets you turn detailed records into compact reports.",
      "example": "orders = [{ item: \"tea\", qty: 2 }, { item: \"cake\", qty: 1 }, { item: \"tea\", qty: 3 }]\ngroups = orders.group_by { |order| order[:item] }\nputs groups[\"tea\"].sum { |line| line[:qty] }",
      "exercise": {
        "prompt": "Predict the printed number after grouping and summing.",
        "starter": "logs = [[:north, 4], [:south, 9], [:north, 2]]\ngroups = logs.group_by { |entry| entry[0] }\nputs groups[:north].sum { |entry| entry[1] }",
        "answerKind": "output",
        "acceptedAnswers": [
          "6"
        ],
        "hint": "Only the records with :north contribute to this sum.",
        "explanation": "The north group contains 4 and 2, totaling 6."
      },
      "quiz": [
        {
          "question": "What structure does group_by return?",
          "options": [
            "A single integer.",
            "A hash of arrays.",
            "An array of strings only."
          ],
          "answerIndex": 1,
          "explanation": "Each group key maps to a collection of members."
        },
        {
          "question": "What is a good grouping key for per-category sales?",
          "options": [
            "A randomly changing number.",
            "The sum of all sales.",
            "The record’s category."
          ],
          "answerIndex": 2,
          "explanation": "Group related records using the property they share."
        },
        {
          "question": "Which method can total a numeric property in a group?",
          "options": [
            "sum { |entry| entry[:amount] }",
            "strip",
            "each_with_index without an accumulator"
          ],
          "answerIndex": 0,
          "explanation": "sum adds the result of its block for each entry."
        }
      ]
    },
    {
      "id": "sort-by-composite-keys",
      "title": "Order reports predictably",
      "concept": "sort_by and composite keys",
      "level": "advanced",
      "minutes": 18,
      "explanation": "sort_by orders a collection using the value returned by its block. Returning an array gives a composite sort key; Ruby compares the first component, then the next when tied. Negate a numeric component to sort that component descending while sorting a following name ascending.",
      "example": "players = [[\"Zed\", 8], [\"Ada\", 8], [\"Lin\", 4]]\nranked = players.sort_by { |name, score| [-score, name] }\nputs ranked.first[0]",
      "exercise": {
        "prompt": "What name does the ordered collection place first?",
        "starter": "items = [[\"pear\", 2], [\"apple\", 2], [\"plum\", 1]]\nranked = items.sort_by { |name, amount| [-amount, name] }\nputs ranked.first[0]",
        "answerKind": "output",
        "acceptedAnswers": [
          "apple"
        ],
        "hint": "The largest amount comes first; tied names are alphabetical.",
        "explanation": "Apple and pear tie on 2, then apple sorts first."
      },
      "quiz": [
        {
          "question": "Which key sorts quantity descending while names remain ascending?",
          "options": [
            "[quantity, name]",
            "[name, quantity]",
            "[-quantity, name]"
          ],
          "answerIndex": 2,
          "explanation": "Negating the quantity makes larger values compare earlier."
        },
        {
          "question": "What happens when the first elements of two sort keys tie?",
          "options": [
            "The following key elements decide.",
            "They are deleted.",
            "Ruby ignores the rest of every key."
          ],
          "answerIndex": 0,
          "explanation": "Array keys are compared lexicographically."
        },
        {
          "question": "What method sorts values based on a block result?",
          "options": [
            "group_by",
            "sort_by",
            "fetch"
          ],
          "answerIndex": 1,
          "explanation": "sort_by computes one comparable key per record."
        }
      ]
    },
    {
      "id": "ruby-classes-and-state",
      "title": "Model a reusable object",
      "concept": "Classes, initialize and instance variables",
      "level": "advanced",
      "minutes": 20,
      "explanation": "Classes group behavior with an object’s state. initialize sets up a new instance when .new is called. An instance variable begins with @ and belongs to that instance; methods can read or update it. Keeping state on objects avoids sharing unrelated values by accident.",
      "example": "class Wallet\n  def initialize(balance)\n    @balance = balance\n  end\n  def add(amount)\n    @balance += amount\n  end\n  def balance\n    @balance\n  end\nend\nw = Wallet.new(5)\nw.add(7)\nputs w.balance",
      "exercise": {
        "prompt": "In the given method, write the single statement that adds amount to the existing instance variable @total.",
        "starter": "class Cart\n  def initialize\n    @total = 0\n  end\n  def add(amount)\n    # Your statement here\n  end\nend",
        "answerKind": "code",
        "acceptedAnswers": [
          "@total += amount",
          "@total = @total + amount"
        ],
        "hint": "Use augmented assignment on the instance variable.",
        "explanation": "@total stores each Cart object’s accumulated state."
      },
      "quiz": [
        {
          "question": "Which prefix marks an instance variable?",
          "options": [
            "$",
            ":",
            "@"
          ],
          "answerIndex": 2,
          "explanation": "An instance variable starts with @."
        },
        {
          "question": "When does initialize run?",
          "options": [
            "When a new object is created with .new.",
            "Every time any method returns.",
            "Only after the object is deleted."
          ],
          "answerIndex": 0,
          "explanation": "The constructor invokes initialize."
        },
        {
          "question": "If two Wallet objects are created, how do their @balance values relate?",
          "options": [
            "They must be equal.",
            "Each instance has its own value.",
            "They always share the same object state."
          ],
          "answerIndex": 1,
          "explanation": "Instance variables are specific to individual objects."
        }
      ]
    },
    {
      "id": "ruby-reduce-and-assertions",
      "title": "Check aggregate methods",
      "concept": "reduce and test assertions",
      "level": "advanced",
      "minutes": 22,
      "explanation": "reduce (also called inject) combines all items into one result. Give it an explicit initial value to handle empty collections. Ruby’s raise can signal a failed standalone assertion when an expected result differs; in a real project a test framework such as Minitest offers richer checks.",
      "example": "def total(values)\n  values.reduce(0) { |acc, value| acc + value }\nend\nraise \"Wrong total\" unless total([2, 3]) == 5\nraise \"Wrong empty total\" unless total([]) == 0\nputs \"OK\"",
      "exercise": {
        "prompt": "Predict the printed value when this calculation receives an empty array.",
        "starter": "def total_cost(costs)\n  costs.reduce(0) { |acc, cost| acc + cost }\nend\nputs total_cost([])",
        "answerKind": "output",
        "acceptedAnswers": [
          "0"
        ],
        "hint": "The initial accumulator is returned when there are no elements.",
        "explanation": "Providing the initial zero makes empty inputs behave consistently."
      },
      "quiz": [
        {
          "question": "Why specify an initial accumulator in reduce?",
          "options": [
            "It defines the starting value, including for empty collections.",
            "It removes the first element.",
            "It makes the operation run twice."
          ],
          "answerIndex": 0,
          "explanation": "The initial value avoids an ambiguous empty result."
        },
        {
          "question": "What will raise \"bad\" unless condition do when condition is false?",
          "options": [
            "Print condition and continue.",
            "Return true.",
            "Raise an exception."
          ],
          "answerIndex": 2,
          "explanation": "unless runs its statement when the condition is false."
        },
        {
          "question": "What is the result of [2, 4].reduce(0) { |acc, n| acc + n }?",
          "options": [
            "4",
            "6",
            "[2,4]"
          ],
          "answerIndex": 1,
          "explanation": "The accumulator receives both numbers and sums them."
        }
      ]
    }
  ],
  "capstone": {
    "title": "Receipt summary",
    "description": "Implement Receipt#summary, a method that accepts no arguments and reports the @lines supplied to initialize. Each line is [item_name, unit_price_cents_as_text, quantity_as_integer]. Parse prices with Integer(text, 10); ignore lines with malformed or negative prices or nonpositive quantities. Combine quantities across repeated names, sum price times quantity, and sort names alphabetically. Return \"No valid items\" for zero valid lines. Otherwise return exactly \"Total: N cents | Items: name=qty, name=qty\". Run in Ruby locally, using puts Receipt.new(lines).summary for each case.",
    "starter": "class Receipt\n  def initialize(lines)\n    @lines = lines\n  end\n\n  def summary\n    # TODO: validate lines, aggregate amounts and group quantities, then format.\n    nil\n  end\nend\n\nputs Receipt.new([[\"tea\", \"250\", 2], [\"cake\", \"300\", 1]]).summary",
    "requirements": [
      "Create a Receipt instance that owns its line records.",
      "Strictly validate unit prices and ignore nonpositive quantities; rescue ArgumentError.",
      "Use a block or Enumerable operation to aggregate the total and repeated item quantities.",
      "Sort item names so the output is deterministic.",
      "Return the exact requested text; handle no valid items."
    ],
    "cases": [
      {
        "label": "Two products",
        "input": "[[\"tea\", \"250\", 2], [\"cake\", \"300\", 1]]",
        "expectedOutput": "Total: 800 cents | Items: cake=1, tea=2"
      },
      {
        "label": "Repeated item",
        "input": "[[\"tea\", \"200\", 1], [\"tea\", \"200\", 2]]",
        "expectedOutput": "Total: 600 cents | Items: tea=3"
      },
      {
        "label": "Ignore invalid lines",
        "input": "[[\"tea\", \"abc\", 2], [\"bread\", \"-10\", 1], [\"cake\", \"125\", 2], [\"milk\", \"100\", 0]]",
        "expectedOutput": "Total: 250 cents | Items: cake=2"
      },
      {
        "label": "All invalid",
        "input": "[[\"tea\", \"bad\", 2], [\"cake\", \"125\", -1]]",
        "expectedOutput": "No valid items"
      },
      {
        "label": "Free sample is valid",
        "input": "[[\"sample\", \"0\", 2]]",
        "expectedOutput": "Total: 0 cents | Items: sample=2"
      }
    ],
    "hint": "Group valid records into a hash keyed by item, then add quantities and line price totals. Use sort on the names to make ordering deterministic. Build each \"name=qty\" string and join with \", \".",
    "mode": "self-check"
  }
};
