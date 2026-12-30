import type { Course } from './types';

export const sqlCourse: Course = {
  "languageId": "sql",
  "title": "SQL with SQLite: practical data questions",
  "description": "Query real records in SQLite, from selecting and filtering rows through joins, aggregated reports, window ranking, and safe transactions.",
  "lessons": [
    {
      "id": "select-first-result",
      "title": "Ask SQLite for a value",
      "concept": "SELECT expressions",
      "level": "beginner",
      "minutes": 6,
      "explanation": "SQL describes what result you want. SQLite can evaluate expressions with a SELECT even without a table. Text literals use single quotes; numeric values are not quoted. A semicolon terminates a statement. This course uses SQLite 3 syntax.",
      "example": "SELECT 'Welcome' AS message;\nSELECT 4 * 3 AS total;",
      "exercise": {
        "prompt": "Write the full SELECT statement that evaluates 9 + 6. The result must have one row with the numeric value 15.",
        "starter": "-- Your query here",
        "answerKind": "code",
        "acceptedAnswers": [
          "SELECT 9 + 6;",
          "SELECT 9+6;",
          "SELECT 6 + 9;",
          "SELECT 9 + 6",
          "SELECT 9+6",
          "select 9 + 6;"
        ],
        "hint": "Use SELECT before the arithmetic expression.",
        "explanation": "SQLite evaluates the arithmetic expression and returns one row."
      },
      "quiz": [
        {
          "question": "Which keyword asks SQLite to return a result?",
          "options": [
            "DELETE",
            "SELECT",
            "DROP"
          ],
          "answerIndex": 1,
          "explanation": "SELECT retrieves or calculates rows."
        },
        {
          "question": "How should a text literal such as hi be written in SQL?",
          "options": [
            "'hi'",
            "hi",
            "[hi]"
          ],
          "answerIndex": 0,
          "explanation": "Single quotation marks delimit text literals."
        },
        {
          "question": "What separates SQL statements?",
          "options": [
            "A colon (:)",
            "The AS keyword",
            "A semicolon (;)"
          ],
          "answerIndex": 2,
          "explanation": "A semicolon terminates an SQL statement."
        }
      ]
    },
    {
      "id": "tables-and-projection",
      "title": "Choose columns from a table",
      "concept": "Tables, rows, and projection",
      "level": "beginner",
      "minutes": 8,
      "explanation": "A table holds rows of data; each named column stores a property of those rows. FROM names the source table, while the SELECT list chooses which columns are returned. CREATE TABLE and INSERT below simply prepare a practice dataset.",
      "example": "CREATE TABLE books (title TEXT, pages INTEGER);\nINSERT INTO books VALUES ('Atlas', 120), ('Birds', 80);\nSELECT title FROM books ORDER BY title;",
      "exercise": {
        "prompt": "Write only the complete query that returns the title column from books, sorted alphabetically.",
        "starter": "CREATE TABLE books (title TEXT, pages INTEGER);\nINSERT INTO books VALUES ('Zines', 30), ('Atlas', 120);\n-- Your query here",
        "answerKind": "code",
        "acceptedAnswers": [
          "SELECT title FROM books ORDER BY title;",
          "SELECT title FROM books ORDER BY title ASC;",
          "SELECT title FROM books ORDER BY title",
          "select title from books order by title;"
        ],
        "hint": "Choose the named column after SELECT and the table after FROM.",
        "explanation": "The projection selects just title, and ORDER BY title makes the result order explicit."
      },
      "quiz": [
        {
          "question": "Which part of SELECT title FROM books names the table?",
          "options": [
            "SELECT title",
            "title",
            "FROM books"
          ],
          "answerIndex": 2,
          "explanation": "FROM identifies the source table."
        },
        {
          "question": "What does SELECT * FROM books return?",
          "options": [
            "Only the title column.",
            "All columns of the selected rows.",
            "The table schema instead of rows."
          ],
          "answerIndex": 1,
          "explanation": "The asterisk expands to the available columns."
        },
        {
          "question": "In a relational table, what does a row represent?",
          "options": [
            "One record.",
            "Every column header.",
            "The whole database."
          ],
          "answerIndex": 0,
          "explanation": "A row stores one set of column values."
        }
      ]
    },
    {
      "id": "filter-with-where",
      "title": "Find only matching records",
      "concept": "WHERE and Boolean filters",
      "level": "beginner",
      "minutes": 9,
      "explanation": "WHERE filters before rows are returned. Comparisons include =, < and >=. Combine predicates with AND or OR, using parentheses when needed to clarify evaluation order. Text comparison uses single-quoted literals.",
      "example": "CREATE TABLE games (name TEXT, score INTEGER);\nINSERT INTO games VALUES ('Moss', 82), ('Ash', 45), ('Oak', 73);\nSELECT name FROM games WHERE score >= 70 ORDER BY name;",
      "exercise": {
        "prompt": "Write a full query returning the names of the games whose score is at least 75, sorted by name.",
        "starter": "CREATE TABLE games (name TEXT, score INTEGER);\nINSERT INTO games VALUES ('Gold', 80), ('Silver', 74), ('Bronze', 75);\n-- Your query here",
        "answerKind": "code",
        "acceptedAnswers": [
          "SELECT name FROM games WHERE score >= 75 ORDER BY name;",
          "SELECT name FROM games WHERE score >= 75 ORDER BY name",
          "SELECT name FROM games WHERE score >= 75 ORDER BY name ASC;"
        ],
        "hint": "At least 75 includes exactly 75; use >=.",
        "explanation": "Both Bronze and Gold pass the condition. Silver does not."
      },
      "quiz": [
        {
          "question": "Which clause filters individual rows?",
          "options": [
            "WHERE",
            "ORDER BY",
            "SELECT DISTINCT"
          ],
          "answerIndex": 0,
          "explanation": "WHERE removes rows that fail its predicate."
        },
        {
          "question": "Which comparison includes values equal to 75 and above?",
          "options": [
            "> 75",
            "<= 75",
            ">= 75"
          ],
          "answerIndex": 2,
          "explanation": "Greater-than-or-equal includes the boundary."
        },
        {
          "question": "Which logical operator requires both conditions to be true?",
          "options": [
            "OR",
            "AND",
            "AS"
          ],
          "answerIndex": 1,
          "explanation": "AND is true only when both predicates hold."
        }
      ]
    },
    {
      "id": "order-and-limit",
      "title": "Rank and limit results",
      "concept": "ORDER BY, ASC, DESC, LIMIT",
      "level": "beginner",
      "minutes": 10,
      "explanation": "Results have no guaranteed order unless you use ORDER BY. ASC orders from low to high and DESC from high to low. LIMIT restricts the number of returned rows after ordering; adding a tie-break column makes the chosen rows deterministic.",
      "example": "CREATE TABLE players (name TEXT, points INTEGER);\nINSERT INTO players VALUES ('Bea', 20), ('Amir', 20), ('Sana', 12);\nSELECT name, points FROM players ORDER BY points DESC, name ASC LIMIT 2;",
      "exercise": {
        "prompt": "What rows are returned? Enter each row as name|points, one row per line, in query order.",
        "starter": "CREATE TABLE players (name TEXT, points INTEGER);\nINSERT INTO players VALUES ('Zed', 6), ('Ada', 9), ('Bea', 9), ('Lin', 4);\nSELECT name, points FROM players ORDER BY points DESC, name ASC LIMIT 2;",
        "answerKind": "output",
        "acceptedAnswers": [
          "Ada|9\nBea|9"
        ],
        "hint": "Rank the score from high to low. Break a tie by ascending name.",
        "explanation": "Ada and Bea tie for highest points. Alphabetic order puts Ada first."
      },
      "quiz": [
        {
          "question": "What is the default sort direction for ORDER BY?",
          "options": [
            "DESC",
            "ASC",
            "Random"
          ],
          "answerIndex": 1,
          "explanation": "Ascending order is the default."
        },
        {
          "question": "Which clause returns at most three rows?",
          "options": [
            "LIMIT 3",
            "WHERE 3",
            "ORDER BY 3"
          ],
          "answerIndex": 0,
          "explanation": "LIMIT bounds the number of result rows."
        },
        {
          "question": "How can you make ties in scores deterministic?",
          "options": [
            "Remove ORDER BY.",
            "Use LIMIT without ORDER BY.",
            "Add a second ORDER BY key such as name or id."
          ],
          "answerIndex": 2,
          "explanation": "A secondary key chooses an order within ties."
        }
      ]
    },
    {
      "id": "distinct-and-aliases",
      "title": "Clean up repeated values",
      "concept": "DISTINCT and column aliases",
      "level": "beginner",
      "minutes": 11,
      "explanation": "DISTINCT eliminates duplicate result rows based on all selected columns. An alias introduced with AS labels a result column without renaming the underlying table column. When selecting a single column, DISTINCT can return the unique values in that column.",
      "example": "CREATE TABLE visits (city TEXT);\nINSERT INTO visits VALUES ('Oslo'), ('Lima'), ('Oslo');\nSELECT DISTINCT city AS location FROM visits ORDER BY location;",
      "exercise": {
        "prompt": "Write a full query that returns distinct categories from products, named category_name, sorted alphabetically.",
        "starter": "CREATE TABLE products (category TEXT);\nINSERT INTO products VALUES ('tools'), ('food'), ('tools');\n-- Your query here",
        "answerKind": "code",
        "acceptedAnswers": [
          "SELECT DISTINCT category AS category_name FROM products ORDER BY category_name;",
          "SELECT DISTINCT category AS category_name FROM products ORDER BY category;",
          "SELECT DISTINCT category AS category_name FROM products ORDER BY category_name",
          "SELECT DISTINCT category AS category_name FROM products ORDER BY category_name ASC;"
        ],
        "hint": "Use SELECT DISTINCT, then AS for the result label.",
        "explanation": "The duplicate tools rows collapse to one result and the alias labels the output."
      },
      "quiz": [
        {
          "question": "What does DISTINCT remove?",
          "options": [
            "NULL values in every circumstance.",
            "The original table rows.",
            "Duplicate result rows."
          ],
          "answerIndex": 2,
          "explanation": "DISTINCT removes duplicate selected row combinations."
        },
        {
          "question": "What does AS item_name do in a SELECT?",
          "options": [
            "Names a result column.",
            "Permanently changes the table schema.",
            "Filters values to item_name."
          ],
          "answerIndex": 0,
          "explanation": "A column alias names the returned field."
        },
        {
          "question": "If SELECT DISTINCT retrieves two columns, when are rows duplicates?",
          "options": [
            "Either selected column value matches.",
            "Both selected column values match.",
            "All unselected columns match."
          ],
          "answerIndex": 1,
          "explanation": "DISTINCT considers the complete selected row."
        }
      ]
    },
    {
      "id": "aggregate-functions",
      "title": "Summarize an entire table",
      "concept": "COUNT, SUM, AVG, MIN, MAX",
      "level": "intermediate",
      "minutes": 13,
      "explanation": "An aggregate combines a set of rows into one value. COUNT(*) counts rows; COUNT(column) counts non-NULL entries in that column. SUM(), AVG(), MIN() and MAX() ignore NULL values when calculating. SUM on an empty set returns NULL.",
      "example": "CREATE TABLE sales (amount INTEGER);\nINSERT INTO sales VALUES (10), (20), (NULL), (5);\nSELECT COUNT(*) AS rows, COUNT(amount) AS known, SUM(amount) AS total FROM sales;",
      "exercise": {
        "prompt": "Enter the three returned numbers as rows|known|total on one line.",
        "starter": "CREATE TABLE sales (amount INTEGER);\nINSERT INTO sales VALUES (9), (NULL), (4), (7);\nSELECT COUNT(*), COUNT(amount), SUM(amount) FROM sales;",
        "answerKind": "output",
        "acceptedAnswers": [
          "4|3|20"
        ],
        "hint": "The NULL row counts toward COUNT(*) but not COUNT(amount) or SUM(amount).",
        "explanation": "There are four rows, three known amounts, and their sum is 9 + 4 + 7 = 20."
      },
      "quiz": [
        {
          "question": "Which aggregate counts all rows, even if a column is NULL?",
          "options": [
            "COUNT(column)",
            "COUNT(*)",
            "SUM(column)"
          ],
          "answerIndex": 1,
          "explanation": "COUNT(*) counts all records."
        },
        {
          "question": "What does AVG(column) calculate over non-NULL values?",
          "options": [
            "Their arithmetic mean.",
            "Their largest value.",
            "Their concatenation."
          ],
          "answerIndex": 0,
          "explanation": "AVG averages the non-NULL values."
        },
        {
          "question": "What does SUM() return over a genuinely empty set in SQLite?",
          "options": [
            "0 in every case",
            "An empty string",
            "NULL"
          ],
          "answerIndex": 2,
          "explanation": "SQLite SUM returns NULL if there are no non-NULL inputs."
        }
      ]
    },
    {
      "id": "group-and-having",
      "title": "Summarize and filter groups",
      "concept": "GROUP BY and HAVING",
      "level": "intermediate",
      "minutes": 14,
      "explanation": "GROUP BY partitions rows into groups that share key values. Aggregates in the SELECT list then produce one value per group. WHERE filters individual source rows before grouping; HAVING filters whole groups after aggregation.",
      "example": "CREATE TABLE orders (category TEXT, amount INTEGER);\nINSERT INTO orders VALUES ('food', 4), ('food', 5), ('books', 3);\nSELECT category, SUM(amount) AS subtotal FROM orders GROUP BY category HAVING SUM(amount) >= 8 ORDER BY category;",
      "exercise": {
        "prompt": "What result rows are returned? Enter category|subtotal, one row per line.",
        "starter": "CREATE TABLE orders (category TEXT, amount INTEGER);\nINSERT INTO orders VALUES ('art', 4), ('art', 7), ('books', 5), ('food', 10);\nSELECT category, SUM(amount) FROM orders GROUP BY category HAVING SUM(amount) >= 10 ORDER BY category;",
        "answerKind": "output",
        "acceptedAnswers": [
          "art|11\nfood|10"
        ],
        "hint": "Total each category first, then keep totals of 10 or larger.",
        "explanation": "Art totals 11 and food totals 10. Books totals 5, so it is filtered out."
      },
      "quiz": [
        {
          "question": "Which clause filters aggregate groups?",
          "options": [
            "WHERE",
            "LIMIT",
            "HAVING"
          ],
          "answerIndex": 2,
          "explanation": "HAVING applies conditions to group-level results."
        },
        {
          "question": "What does GROUP BY category create?",
          "options": [
            "One group for each distinct category.",
            "One group for every row regardless of value.",
            "A copy of the table."
          ],
          "answerIndex": 0,
          "explanation": "Rows sharing the same grouping key are aggregated together."
        },
        {
          "question": "When does WHERE run logically relative to grouping?",
          "options": [
            "After HAVING.",
            "Before grouping.",
            "It is identical to HAVING."
          ],
          "answerIndex": 1,
          "explanation": "WHERE filters the input rows before aggregation."
        }
      ]
    },
    {
      "id": "inner-join-relations",
      "title": "Combine closely related tables",
      "concept": "INNER JOIN and keys",
      "level": "intermediate",
      "minutes": 15,
      "explanation": "Relational tables often connect through identifiers. JOIN combines matching rows from two sources; ON describes the matching condition. Use qualified names such as customers.id to distinguish columns with the same name. INNER JOIN includes only matches.",
      "example": "CREATE TABLE people (id INTEGER, name TEXT);\nCREATE TABLE orders (person_id INTEGER, total INTEGER);\nINSERT INTO people VALUES (1, 'Ada'), (2, 'Bo');\nINSERT INTO orders VALUES (1, 12);\nSELECT people.name, orders.total FROM people JOIN orders ON people.id = orders.person_id;",
      "exercise": {
        "prompt": "Predict the rows of the result. Enter name|total exactly, one row per line.",
        "starter": "CREATE TABLE people (id INTEGER, name TEXT);\nCREATE TABLE orders (person_id INTEGER, total INTEGER);\nINSERT INTO people VALUES (1, 'Ada'), (2, 'Bo'), (3, 'Cy');\nINSERT INTO orders VALUES (2, 20), (1, 11), (2, 8);\nSELECT people.name, orders.total FROM people JOIN orders ON people.id = orders.person_id ORDER BY people.name, orders.total;",
        "answerKind": "output",
        "acceptedAnswers": [
          "Ada|11\nBo|8\nBo|20"
        ],
        "hint": "Match person_id to the people id, including multiple orders by the same person.",
        "explanation": "Cy has no match and is excluded; Bo appears once per matching order."
      },
      "quiz": [
        {
          "question": "What type of JOIN includes only matching pairs?",
          "options": [
            "LEFT JOIN with no filter",
            "INNER JOIN",
            "CROSS JOIN"
          ],
          "answerIndex": 1,
          "explanation": "INNER JOIN requires its ON condition to match."
        },
        {
          "question": "Which clause specifies the match between two tables?",
          "options": [
            "GROUP BY",
            "LIMIT",
            "ON"
          ],
          "answerIndex": 2,
          "explanation": "ON defines the join predicate."
        },
        {
          "question": "If one customer has three matching orders, how many INNER JOIN rows represent that customer?",
          "options": [
            "3",
            "1",
            "0"
          ],
          "answerIndex": 0,
          "explanation": "A join produces one row per matching pair."
        }
      ]
    },
    {
      "id": "left-join-and-null",
      "title": "Keep rows even when data is missing",
      "concept": "LEFT JOIN, IS NULL, COALESCE",
      "level": "intermediate",
      "minutes": 16,
      "explanation": "LEFT JOIN preserves every row from the left source. When no matching row exists, the right-side columns are NULL. NULL means missing or unknown; use IS NULL instead of = NULL. COALESCE returns the first non-NULL expression.",
      "example": "CREATE TABLE members (id INTEGER, name TEXT);\nCREATE TABLE checkins (member_id INTEGER, day TEXT);\nINSERT INTO members VALUES (1, 'Nora'), (2, 'Ollie');\nINSERT INTO checkins VALUES (1, 'Mon');\nSELECT members.name, COALESCE(checkins.day, 'none') FROM members LEFT JOIN checkins ON members.id = checkins.member_id ORDER BY members.name;",
      "exercise": {
        "prompt": "Write the complete query selecting the names of members with no check-in. Use LEFT JOIN and the IS NULL filter; return names sorted alphabetically.",
        "starter": "CREATE TABLE members (id INTEGER, name TEXT);\nCREATE TABLE checkins (member_id INTEGER);\nINSERT INTO members VALUES (1, 'Rae'), (2, 'Seth'), (3, 'Tess');\nINSERT INTO checkins VALUES (2);\n-- Your query here",
        "answerKind": "code",
        "acceptedAnswers": [
          "SELECT members.name FROM members LEFT JOIN checkins ON members.id = checkins.member_id WHERE checkins.member_id IS NULL ORDER BY members.name;",
          "SELECT members.name FROM members LEFT JOIN checkins ON members.id = checkins.member_id WHERE checkins.member_id IS NULL ORDER BY members.name",
          "SELECT members.name FROM members LEFT JOIN checkins ON members.id = checkins.member_id WHERE checkins.member_id IS NULL ORDER BY members.name ASC;"
        ],
        "hint": "The unmatched right table fields are NULL. Filter using IS NULL.",
        "explanation": "The left join retains Rae and Tess despite absent check-ins; IS NULL selects those unmatched rows."
      },
      "quiz": [
        {
          "question": "What does a LEFT JOIN preserve?",
          "options": [
            "Only rows matched in both tables.",
            "Only unmatched right rows.",
            "All rows from the left table."
          ],
          "answerIndex": 2,
          "explanation": "A left join retains every left row."
        },
        {
          "question": "Which SQL predicate checks a missing value?",
          "options": [
            "IS NULL",
            "= NULL",
            "!= NULL"
          ],
          "answerIndex": 0,
          "explanation": "NULL is tested using IS NULL."
        },
        {
          "question": "What does COALESCE(NULL, 'missing') return?",
          "options": [
            "NULL",
            "missing",
            "0"
          ],
          "answerIndex": 1,
          "explanation": "COALESCE chooses its first non-NULL argument."
        }
      ]
    },
    {
      "id": "create-and-change-data",
      "title": "Write and update rows carefully",
      "concept": "INSERT and UPDATE",
      "level": "intermediate",
      "minutes": 16,
      "explanation": "INSERT adds rows; UPDATE changes existing matching rows. A WHERE clause on UPDATE is crucial: without it, every row is updated. Prefer explicitly named columns for INSERT so the query remains understandable when schema order changes.",
      "example": "CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER);\nINSERT INTO tasks (id, title, done) VALUES (1, 'Read', 0), (2, 'Write', 0);\nUPDATE tasks SET done = 1 WHERE id = 2;\nSELECT id, done FROM tasks ORDER BY id;",
      "exercise": {
        "prompt": "Enter the two output rows as id|quantity, one per line.",
        "starter": "CREATE TABLE stock (id INTEGER PRIMARY KEY, quantity INTEGER);\nINSERT INTO stock VALUES (1, 5), (2, 8);\nUPDATE stock SET quantity = quantity + 2 WHERE id = 1;\nSELECT id, quantity FROM stock ORDER BY id;",
        "answerKind": "output",
        "acceptedAnswers": [
          "1|7\n2|8"
        ],
        "hint": "Only the row with id 1 satisfies the WHERE predicate.",
        "explanation": "The first quantity increases to 7; the other remains 8."
      },
      "quiz": [
        {
          "question": "Which statement adds a new record?",
          "options": [
            "UPDATE",
            "INSERT",
            "SELECT"
          ],
          "answerIndex": 1,
          "explanation": "INSERT creates additional table rows."
        },
        {
          "question": "What happens to a table when UPDATE has no WHERE clause?",
          "options": [
            "Every row is updated.",
            "No rows are updated.",
            "Only the first row is updated."
          ],
          "answerIndex": 0,
          "explanation": "Without a restriction, all records match."
        },
        {
          "question": "Why name columns in INSERT INTO table (a, b)?",
          "options": [
            "SQLite requires columns in alphabetic order.",
            "It prevents integer arithmetic.",
            "It makes the intended mapping explicit."
          ],
          "answerIndex": 2,
          "explanation": "The named list shows which inserted value belongs to which field."
        }
      ]
    },
    {
      "id": "case-expressions",
      "title": "Classify values inside a query",
      "concept": "CASE and conditional aggregation",
      "level": "advanced",
      "minutes": 17,
      "explanation": "CASE is an expression that returns one value per row. WHEN clauses are checked in order, THEN supplies the chosen value, and ELSE is the fallback. Combining CASE with SUM lets you implement conditional counts or totals.",
      "example": "CREATE TABLE exams (score INTEGER);\nINSERT INTO exams VALUES (95), (59), (72);\nSELECT SUM(CASE WHEN score >= 60 THEN 1 ELSE 0 END) AS passed FROM exams;",
      "exercise": {
        "prompt": "Predict the exact number produced by the conditional aggregate.",
        "starter": "CREATE TABLE tickets (status TEXT);\nINSERT INTO tickets VALUES ('open'), ('done'), ('done'), ('open'), ('done');\nSELECT SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) FROM tickets;",
        "answerKind": "output",
        "acceptedAnswers": [
          "3"
        ],
        "hint": "The CASE expression produces 1 for each done ticket and 0 otherwise.",
        "explanation": "Three done rows contribute 1 each, giving 3."
      },
      "quiz": [
        {
          "question": "How does CASE ... END produce a value?",
          "options": [
            "It always returns every THEN value.",
            "It adds all table columns.",
            "It selects the first matching WHEN result or ELSE."
          ],
          "answerIndex": 2,
          "explanation": "CASE chooses one result based on ordered conditions."
        },
        {
          "question": "How can a query count only rows matching a condition?",
          "options": [
            "SUM(CASE WHEN condition THEN 1 ELSE 0 END)",
            "AVG(*)",
            "ORDER BY condition"
          ],
          "answerIndex": 0,
          "explanation": "Summing per-row markers counts matches."
        },
        {
          "question": "What does CASE WHEN n >= 0 THEN n ELSE 0 END return for n = -3?",
          "options": [
            "-3",
            "0",
            "NULL"
          ],
          "answerIndex": 1,
          "explanation": "The condition is false, so the ELSE branch supplies zero."
        }
      ]
    },
    {
      "id": "common-table-expressions",
      "title": "Break a query into readable steps",
      "concept": "WITH and CTEs",
      "level": "advanced",
      "minutes": 18,
      "explanation": "A common table expression (CTE) is a named query used by a following statement. WITH assigns temporary result names and can chain several stages. CTEs make complex queries easier to explain without permanently creating tables.",
      "example": "CREATE TABLE sales (name TEXT, cents INTEGER);\nINSERT INTO sales VALUES ('tea', 250), ('tea', 100), ('cake', 300);\nWITH totals AS (SELECT name, SUM(cents) AS total FROM sales GROUP BY name)\nSELECT name, total FROM totals WHERE total >= 300 ORDER BY name;",
      "exercise": {
        "prompt": "Enter the returned rows as region|total, one row per line.",
        "starter": "CREATE TABLE revenue (region TEXT, amount INTEGER);\nINSERT INTO revenue VALUES ('east', 10), ('east', 15), ('west', 30), ('south', 8);\nWITH totals AS (SELECT region, SUM(amount) AS total FROM revenue GROUP BY region)\nSELECT region, total FROM totals WHERE total > 20 ORDER BY region;",
        "answerKind": "output",
        "acceptedAnswers": [
          "east|25\nwest|30"
        ],
        "hint": "The CTE computes totals for all regions before the outside WHERE filters the aggregated result.",
        "explanation": "East totals 25 and west 30; south 8 is excluded."
      },
      "quiz": [
        {
          "question": "Which keyword introduces a CTE?",
          "options": [
            "WITH",
            "ON",
            "HAVING"
          ],
          "answerIndex": 0,
          "explanation": "WITH defines a temporary named result set."
        },
        {
          "question": "How long does a normal CTE exist?",
          "options": [
            "Permanently across database connections.",
            "Until a DROP TABLE statement.",
            "Only for its containing statement."
          ],
          "answerIndex": 2,
          "explanation": "A CTE is scoped to the statement."
        },
        {
          "question": "Why use CTEs for a multi-step report?",
          "options": [
            "Guarantee every query is faster.",
            "Name intermediate results and make stages easier to read.",
            "Avoid all WHERE clauses."
          ],
          "answerIndex": 1,
          "explanation": "Named stages clarify the data flow."
        }
      ]
    },
    {
      "id": "subqueries-and-exists",
      "title": "Filter using another result",
      "concept": "Subqueries and EXISTS",
      "level": "advanced",
      "minutes": 19,
      "explanation": "A subquery is a SELECT inside another statement. A scalar subquery returns one value, useful for comparisons against an aggregate. EXISTS tests whether a subquery finds at least one row. A correlated subquery can refer to a column from its outer row.",
      "example": "CREATE TABLE users (id INTEGER, name TEXT);\nCREATE TABLE messages (user_id INTEGER);\nINSERT INTO users VALUES (1, 'Nora'), (2, 'Paz');\nINSERT INTO messages VALUES (2);\nSELECT name FROM users WHERE EXISTS (SELECT 1 FROM messages WHERE messages.user_id = users.id);",
      "exercise": {
        "prompt": "Predict the names returned, one name per line, alphabetically.",
        "starter": "CREATE TABLE scores (name TEXT, points INTEGER);\nINSERT INTO scores VALUES ('Ada', 10), ('Bea', 20), ('Cy', 30);\nSELECT name FROM scores WHERE points > (SELECT AVG(points) FROM scores) ORDER BY name;",
        "answerKind": "output",
        "acceptedAnswers": [
          "Cy"
        ],
        "hint": "The scalar subquery returns the average, then the outer query selects scores strictly greater.",
        "explanation": "The average is 20; only Cy’s 30 is strictly greater."
      },
      "quiz": [
        {
          "question": "What does EXISTS return when its inner SELECT finds one or more rows?",
          "options": [
            "The first row’s columns.",
            "True.",
            "The sum of numeric fields."
          ],
          "answerIndex": 1,
          "explanation": "EXISTS is a predicate testing whether any matching row exists."
        },
        {
          "question": "What must a comparison against a scalar subquery conceptually expect?",
          "options": [
            "A complete table with unrelated columns.",
            "A CREATE TABLE statement.",
            "A single value."
          ],
          "answerIndex": 2,
          "explanation": "A scalar subquery supplies one value for the comparison."
        },
        {
          "question": "What makes a subquery correlated?",
          "options": [
            "It refers to a value in the outer query’s row.",
            "It always returns an average.",
            "It is used with ORDER BY."
          ],
          "answerIndex": 0,
          "explanation": "The inner query can depend on the current outer row."
        }
      ]
    },
    {
      "id": "window-ranking",
      "title": "Rank without losing detail",
      "concept": "Window functions and DENSE_RANK",
      "level": "advanced",
      "minutes": 22,
      "explanation": "Window functions compute results over related rows without collapsing them into grouped output. OVER defines the window and ordering. DENSE_RANK assigns equal ranks to equal sort values and leaves no gaps; use an outer ORDER BY for a stable display order.",
      "example": "CREATE TABLE runners (name TEXT, points INTEGER);\nINSERT INTO runners VALUES ('Zoe', 12), ('Ana', 12), ('Lee', 5);\nSELECT name, points, DENSE_RANK() OVER (ORDER BY points DESC) AS place FROM runners ORDER BY place, name;",
      "exercise": {
        "prompt": "Enter the returned rows as name|points|place, in query order.",
        "starter": "CREATE TABLE teams (name TEXT, points INTEGER);\nINSERT INTO teams VALUES ('Z', 7), ('A', 12), ('B', 12), ('C', 4);\nSELECT name, points, DENSE_RANK() OVER (ORDER BY points DESC) AS place FROM teams ORDER BY place, name;",
        "answerKind": "output",
        "acceptedAnswers": [
          "A|12|1\nB|12|1\nZ|7|2\nC|4|3"
        ],
        "hint": "Equal scores receive the same dense rank, with no skipped rank after a tie.",
        "explanation": "A and B tie for rank 1; Z is rank 2, and C is rank 3."
      },
      "quiz": [
        {
          "question": "What does DENSE_RANK do when two rows tie?",
          "options": [
            "Assigns different ranks at random.",
            "Deletes the tied rows.",
            "Gives them the same rank with no gap afterward."
          ],
          "answerIndex": 2,
          "explanation": "Dense ranks share rank numbers and do not skip subsequent integers."
        },
        {
          "question": "How do window functions differ from GROUP BY aggregates?",
          "options": [
            "Windows can retain individual result rows.",
            "Windows always return only one row per table.",
            "Windows cannot include aggregate functions."
          ],
          "answerIndex": 0,
          "explanation": "Window functions calculate per row while referencing its window."
        },
        {
          "question": "Which clause specifies a window’s ordering?",
          "options": [
            "HAVING",
            "OVER (ORDER BY ...)",
            "INSERT VALUES"
          ],
          "answerIndex": 1,
          "explanation": "OVER defines how rows participate in a window."
        }
      ]
    },
    {
      "id": "transactions-and-constraints",
      "title": "Make safe, consistent updates",
      "concept": "Transactions and CHECK constraints",
      "level": "advanced",
      "minutes": 23,
      "explanation": "A transaction groups changes so they can be committed together or undone. BEGIN starts a transaction, COMMIT makes its changes durable, and ROLLBACK discards its uncommitted changes. Constraints such as PRIMARY KEY, NOT NULL and CHECK protect basic data invariants.",
      "example": "CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER NOT NULL CHECK (balance >= 0));\nINSERT INTO accounts VALUES (1, 12), (2, 3);\nBEGIN;\nUPDATE accounts SET balance = balance - 5 WHERE id = 1;\nUPDATE accounts SET balance = balance + 5 WHERE id = 2;\nCOMMIT;\nSELECT id, balance FROM accounts ORDER BY id;",
      "exercise": {
        "prompt": "Predict the final returned rows as id|balance after rollback, one line per row.",
        "starter": "CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER NOT NULL CHECK (balance >= 0));\nINSERT INTO accounts VALUES (1, 20);\nBEGIN;\nUPDATE accounts SET balance = 8 WHERE id = 1;\nROLLBACK;\nSELECT id, balance FROM accounts ORDER BY id;",
        "answerKind": "output",
        "acceptedAnswers": [
          "1|20"
        ],
        "hint": "ROLLBACK cancels the UPDATE inside the active transaction, not the earlier inserted starting balance.",
        "explanation": "The original balance 20 was established before BEGIN and remains after rollback."
      },
      "quiz": [
        {
          "question": "What does ROLLBACK do to uncommitted transaction changes?",
          "options": [
            "Commits them automatically.",
            "Drops every database table.",
            "Undoes them."
          ],
          "answerIndex": 2,
          "explanation": "A rollback reverts modifications in the active transaction."
        },
        {
          "question": "Which constraint can enforce nonnegative balances?",
          "options": [
            "CHECK (balance >= 0)",
            "ORDER BY balance",
            "LIMIT 0"
          ],
          "answerIndex": 0,
          "explanation": "CHECK requires a condition to hold for each row."
        },
        {
          "question": "A two-step money transfer should use a transaction for what reason?",
          "options": [
            "It removes the need for SQL syntax.",
            "Both related updates can succeed or be undone together.",
            "It always increases all balances."
          ],
          "answerIndex": 1,
          "explanation": "A transaction protects operations that must remain consistent."
        }
      ]
    }
  ],
  "capstone": {
    "title": "Customer spending report",
    "description": "Write a SQLite query against customers(id, name) and orders(id, customer_id, amount_cents, status). Keep every customer, and count only orders whose status is completed. Compute completed_count, total_cents (use 0 when there are no completed orders), and spending_place (dense rank ordered by total_cents descending). Return four columns in this order: customer name, completed_count, total_cents, spending_place. Sort rows by spending_place then name ascending. For each case, use a fresh SQLite database with the starter schema, insert the specified rows, and run your query; record rows separated with | and a newline between rows. The visible starter is schema only plus a query placeholder. Replace the TODO with your report.",
    "starter": "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL);\n-- Insert test case rows here.\n-- TODO: write your query here.",
    "requirements": [
      "Preserve customers with no orders using LEFT JOIN.",
      "Count and sum only completed orders, not pending or cancelled ones.",
      "Use GROUP BY with per-customer aggregates; convert NULL totals to zero.",
      "Use a CTE and DENSE_RANK() OVER (ORDER BY total_cents DESC) or equivalent SQLite logic for tie-safe ranks.",
      "Use a deterministic outer ORDER BY and return the four required columns."
    ],
    "cases": [
      {
        "label": "Normal spending and pending order",
        "input": "INSERT INTO customers VALUES (1, 'Ada'), (2, 'Bo');\nINSERT INTO orders VALUES (1, 1, 300, 'completed'), (2, 1, 200, 'completed'), (3, 2, 400, 'pending');",
        "expectedOutput": "Ada|2|500|1\nBo|0|0|2"
      },
      {
        "label": "Customer with no order rows",
        "input": "INSERT INTO customers VALUES (1, 'Nora'), (2, 'Paz');\nINSERT INTO orders VALUES (1, 2, 900, 'completed');",
        "expectedOutput": "Paz|1|900|1\nNora|0|0|2"
      },
      {
        "label": "Equal totals and next rank",
        "input": "INSERT INTO customers VALUES (1, 'Zoe'), (2, 'Ana'), (3, 'Kai');\nINSERT INTO orders VALUES (1, 1, 600, 'completed'), (2, 2, 200, 'completed'), (3, 2, 400, 'completed'), (4, 3, 50, 'completed');",
        "expectedOutput": "Ana|2|600|1\nZoe|1|600|1\nKai|1|50|2"
      },
      {
        "label": "All customers have zero qualifying spend",
        "input": "INSERT INTO customers VALUES (1, 'Bea'), (2, 'Ada');\nINSERT INTO orders VALUES (1, 1, 200, 'pending'), (2, 2, 500, 'cancelled');",
        "expectedOutput": "Ada|0|0|1\nBea|0|0|1"
      },
      {
        "label": "Zero-cent completed order still counts",
        "input": "INSERT INTO customers VALUES (1, 'Sample'), (2, 'None');\nINSERT INTO orders VALUES (1, 1, 0, 'completed');",
        "expectedOutput": "None|0|0|1\nSample|1|0|1"
      }
    ],
    "hint": "Put the completed-status condition in the JOIN predicate, not WHERE, to retain customers with no completed orders. Aggregate per customer in a CTE using COUNT(orders.id) and COALESCE(SUM(orders.amount_cents), 0), then rank in an outer SELECT.",
    "mode": "self-check"
  }
};
