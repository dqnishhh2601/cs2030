registerLesson(2, {
  sections: [
    { title: 'Values and types: why Java insists on types', mins: 25, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'recall', day: 1, sec: 1, html: 'The compiler checks your whole file before anything runs, and refuses to produce a program if a check fails. Today you learn the most important check: <b>types</b>.' },
      { type: 'p', html: 'A program works with data: a score, a price, a name, whether a door is open. Each piece of data is a <g>value</g>. Every value belongs to a <g>type</g>, and the type decides two things: what values are allowed, and what you can do with them.' },
      { type: 'table', head: ['Value', 'Type', 'What you can do'], rows: [
        ['<code>42</code>', '<code>int</code> (whole number)', 'add, subtract, multiply, divide, compare'],
        ['<code>2.5</code>', '<code>double</code> (decimal number)', 'the same arithmetic, with fractions'],
        ['<code>true</code>', '<code>boolean</code> (yes/no)', 'combine with and, or, not; use as a condition'],
        ['<code>\'A\'</code>', '<code>char</code> (one character)', 'compare; it is secretly a number'],
        ['<code>"CS2030"</code>', '<code>String</code> (text)', 'join, measure length, take parts']
      ] },
      { type: 'p', html: '<b>What would go wrong without types?</b> Imagine asking for <code>"apple" * true</code>. It is meaningless. Python only discovers this when the line runs and crashes. Java\'s compiler knows the type of every value and every variable, so it rejects meaningless combinations before the program exists. This is called <g>static typing</g>: types are known and checked before running ("static" here means "without running").' },
      { type: 'note', kind: 'py', html: 'In Python, <code>x = 5</code> then <code>x = "hello"</code> is fine: the variable can hold anything. In Java a variable is created with a type and keeps it forever. This feels restrictive at first, but it is what lets the compiler find mistakes for you, and CS2030 is built on it: Lecture 1 introduces types before anything else.' },
      { type: 'mcq', id: 'd2v2-m1', concept: 'types', q: 'What is the type of <code>3.0</code>?', options: ['int', 'double', 'String', 'boolean'], answer: 1, explain: 'Any number written with a decimal point is a double, even if the fraction is zero.' }
    ] },

    { title: 'Variables: named, typed boxes', mins: 35, stages: ['Intuition', 'Syntax breakdown', 'Execution walkthrough'], blocks: [
      { type: 'p', html: 'A <g>variable</g> is a named storage box for a value, so you can refer to the value later by name. In Java each box also has a type printed on its side: an <code>int</code> box only accepts ints.' },
      { type: 'explain', title: 'Tap each line', code: 'int score;\nscore = 70;\nint bonus = 5;\nscore = score + bonus;', notes: {
        '1': '<g>declaration</g>: create a box. <code>int</code> is the type, <code>score</code> is the name, <code>;</code> ends the statement. The box exists but is empty; Java will not let you read it until you put something in.',
        '2': '<g>assignment</g>: put the value 70 into score. <code>=</code> means <b>store</b>, not "equals". Read it right to left: "70 goes into score".',
        '3': 'Declaration and <g>initialisation</g> together: create the box and put a first value in, in one statement. This is the usual style.',
        '4': 'The right side is evaluated <b>first</b>, using the current values: 70 + 5 = 75. Only then is 75 stored in score, replacing 70. In maths "score = score + bonus" is impossible; in Java it is an instruction, so it is fine.'
      } },
      { type: 'trace', title: 'Watch the boxes change', code: 'int a = 3;\nint b = a;\na = 10;\nb = b + a;\nSystem.out.println(a + " " + b);', steps: [
        { line: 1, note: 'Create box a holding 3.', vars: [['a', '3']] },
        { line: 2, note: 'Evaluate the right side: a is 3. Create box b holding a <b>copy</b> of 3. a and b are separate boxes.', vars: [['a', '3'], ['b', '3']] },
        { line: 3, note: 'Store 10 in a. b is not affected: it holds its own copy, not a link to a.', vars: [['a', '10'], ['b', '3']] },
        { line: 4, note: 'Right side first: b + a = 3 + 10 = 13. Store 13 in b.', vars: [['a', '10'], ['b', '13']] },
        { line: 5, note: 'Print a, a space, then b.', vars: [['a', '10'], ['b', '13']], out: '10 13' }
      ] },
      { type: 'note', kind: 'warn', html: 'Line 2 copies the <b>value</b>. For int, double, boolean and char this is always true. On Day 7 you will see that for objects the box holds an arrow to the object, and copying the arrow behaves very differently. Keep this example in mind as the contrast.' },
      { type: 'h', text: 'The rules the compiler enforces' },
      { type: 'table', head: ['Code', 'javac 21 says', 'Why'], rows: [
        ['<code>int x = 2.5;</code>', '<code>incompatible types: possible lossy conversion from double to int</code>', 'An int box cannot hold the .5; Java will not silently throw it away.'],
        ['<code>boolean b = 1;</code>', '<code>incompatible types: int cannot be converted to boolean</code>', 'Unlike Python, 1 is not true in Java.'],
        ['<code>String s = 5;</code>', '<code>incompatible types: int cannot be converted to String</code>', 'A number is not text.'],
        ['<code>int z; System.out.println(z);</code>', '<code>variable z might not have been initialized</code>', 'Reading an empty box is not allowed.'],
        ['<code>int count = 1; int count = 2;</code>', '<code>variable count is already defined in method f()</code>', 'Declare once; afterwards just assign.']
      ] },
      { type: 'p', html: 'Naming rules: names may contain letters, digits, <code>_</code> and <code>$</code>, may not start with a digit, and may not be a <g>keyword</g>. CS2030 style uses <b>camelCase</b>: start lower-case, capitalise each later word: <code>totalScore</code>, <code>numCustomers</code>.' },
      { type: 'exercise', id: 'd2v2-e1', level: 1, kind: 'Tracing', concept: 'types', title: 'Variable table', prompt: 'Draw a table with columns x, y, z and one row per line. What is printed?', code: 'int x = 4;\nint y = x * 2;\nint z = y - x;\nx = z + y;\ny = y + 1;\nSystem.out.println(x + y + z);', hints: ['Line 2: y = 8. Line 3: z = 4.', 'Line 4 uses z = 4 and y = 8. Line 5 changes only y.'], solution: 'line | x  | y | z\n1    | 4  | - | -\n2    | 4  | 8 | -\n3    | 4  | 8 | 4\n4    | 12 | 8 | 4\n5    | 12 | 9 | 4\nprints 25   (12 + 9 + 4; all ints, so + adds)', solLang: 'text' }
    ] },

    { title: 'Expressions and statements', mins: 20, stages: ['Technical', 'Contrast'], blocks: [
      { type: 'p', html: 'Two words you will meet in every lecture:' },
      { type: 'list', items: [
        'An <g>expression</g> is code that <b>produces a value</b>: <code>3 + 4</code>, <code>score &gt;= 50</code>, <code>"CS" + 2030</code>, a variable name on its own, a method call that returns something.',
        'A <g>statement</g> is a complete instruction that <b>does something</b>: declare a variable, assign, print, return. In a file each statement ends with <code>;</code>.'
      ] },
      { type: 'p', html: 'Expressions are the pieces; statements are the sentences built from them. In <code>int total = price * 2;</code> the whole line is a statement, and <code>price * 2</code> is an expression inside it. Anywhere Java needs a value, you can put any expression of the right type.' },
      { type: 'note', kind: 'exam', html: 'The distinction becomes vital on Day 9: a lambda body like <code>x -&gt; x + 1</code> is an expression, while <code>x -&gt; { return x + 1; }</code> is a block of statements. Lecture 2 also contrasts "expression-oriented" functional style with statement-by-statement imperative style.' },
      { type: 'exercise', id: 'd2v2-e2', level: 1, kind: 'Syntax recognition', concept: 'types', title: 'Expression or statement?', prompt: 'Classify each: (a) <code>x + 1</code> (b) <code>int y = 3;</code> (c) <code>y = y * 2;</code> (d) <code>y &gt; 2</code> (e) <code>System.out.println(y);</code> (f) <code>"a" + y</code>', hints: ['Ask: does it produce a value I could store, or is it a complete instruction ending in a semicolon?'], solution: '(a) expression (an int)\n(b) statement (declaration)\n(c) statement (assignment; contains the expression y * 2)\n(d) expression (a boolean)\n(e) statement (a print call; println produces no value)\n(f) expression (a String)', solLang: 'text' }
    ] },

    { title: 'Arithmetic: the traps in integer division', mins: 40, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'Operators combine values. Arithmetic: <code>+ - * / %</code>. Normal precedence applies: <code>*</code>, <code>/</code> and <code>%</code> before <code>+</code> and <code>-</code>; equal precedence goes left to right; brackets override. <code>2 + 3 * 4</code> is 14; <code>10 - 4 - 3</code> is 3.' },
      { type: 'h', text: 'The rule that surprises everyone' },
      { type: 'p', html: '<b>The type of the result depends on the types of the operands.</b> int with int gives int. If either side is a double, the result is a double. So <code>7 / 2</code> is <code>3</code>, not 3.5: this is <g>integer division</g>, which drops the fraction (truncating toward zero, so <code>-7 / 2</code> is <code>-3</code>). <code>7 / 2.0</code> is <code>3.5</code>.' },
      { type: 'p', html: 'The <g>modulo</g> operator <code>%</code> gives the remainder: <code>7 % 3</code> is 1. Two uses you will need constantly: <code>n % 2 == 0</code> tests "is n even", and <code>n % 10</code> gives the last digit of n.' },
      { type: 'steps', title: 'Worked example: 1 / 2 * 4.0', intro: 'Real JShell answer: <code>0.0</code>. Why not 2.0?', steps: [
        { html: '<code>/</code> and <code>*</code> have equal precedence, so work left to right. First: <code>1 / 2</code>.' },
        { html: 'Both operands are int, so this is integer division: 0.5 truncated to <code>0</code> (an int).' },
        { html: 'Then <code>0 * 4.0</code>: one side is double, so the result is double: <code>0.0</code>.' },
        { html: 'Compare <code>4.0 * 1 / 2</code>: <code>4.0 * 1</code> is 4.0 (double), then <code>4.0 / 2</code> is <code>2.0</code>. Same numbers, different order, different answer. Exam questions are built on exactly this.' }
      ] },
      { type: 'h', text: 'Converting between types' },
      { type: 'p', html: '<g>widening</g>: Java converts int to double automatically, because nothing is lost: <code>double d = 3;</code> stores 3.0. <g>narrowing</g>: double to int could lose the fraction, so Java requires an explicit <g>cast</g>: <code>(int) 3.9</code> is <code>3</code> (truncated, not rounded).' },
      { type: 'table', head: ['Expression', 'Result', 'Reason'], rows: [
        ['<code>(double) 7 / 2</code>', '<code>3.5</code>', 'The cast applies to 7 first, so this is 7.0 / 2.'],
        ['<code>(double) (7 / 2)</code>', '<code>3.0</code>', 'The brackets make 7 / 2 = 3 happen first; then 3 becomes 3.0.'],
        ['<code>(int) -3.9</code>', '<code>-3</code>', 'Truncation goes toward zero.'],
        ['<code>0.1 + 0.2</code>', '<code>0.30000000000000004</code>', 'Doubles are stored approximately in binary. Never compare doubles with <code>==</code>.'],
        ['<code>5 / 0</code>', 'ArithmeticException: / by zero', 'A <g>runtime error</g>: it compiles, then fails when run.'],
        ['<code>5.0 / 0</code>', '<code>Infinity</code>', 'double division by zero does not throw.']
      ] },
      { type: 'predict', id: 'd2v2-p1', concept: 'types', q: 'What value does this produce?', code: '17 / 5 * 5 + 17 % 5', answer: '17', explain: '17 / 5 = 3, 3 * 5 = 15, 17 % 5 = 2, 15 + 2 = 17. For positive ints, (a / b) * b + a % b always equals a.' },
      { type: 'predict', id: 'd2v2-p2', concept: 'types', q: 'What value does this produce?', code: '(double) (9 / 2)', answer: '4.0', explain: 'The brackets run 9 / 2 first as integer division: 4. Casting 4 gives 4.0.' },
      { type: 'exercise', id: 'd2v2-e3', level: 2, kind: 'Debugging', concept: 'types', title: 'The average is wrong', prompt: 'This should print 2.5 but prints 2.0. Explain why and fix it with the smallest change.', code: 'int total = 5;\nint count = 2;\ndouble avg = total / count;\nSystem.out.println(avg);', hints: ['What are the types of total and count?', 'Storing in a double box happens after the division is already done.'], solution: 'int total = 5;\nint count = 2;\ndouble avg = (double) total / count;   // 5.0 / 2 = 2.5\nSystem.out.println(avg);', explain: '<code>total / count</code> is int / int = 2. Only then is 2 widened to 2.0 to fit the double box. Casting one operand before the division makes it double division.' }
    ] },

    { title: 'booleans, chars and Strings', mins: 35, stages: ['Technical', 'Worked examples'], blocks: [
      { type: 'h', text: 'Comparisons produce booleans' },
      { type: 'p', html: '<code>== != &lt; &lt;= &gt; &gt;=</code> compare two values and produce a <g>boolean</g>. Note the double equals: <code>=</code> stores, <code>==</code> compares. Boolean operators combine booleans: <code>&&</code> (and), <code>||</code> (or), <code>!</code> (not). <code>&&</code> is evaluated before <code>||</code>.' },
      { type: 'p', html: '<b>Short-circuiting:</b> <code>a && b</code> does not evaluate b if a is false (the answer is already false); <code>a || b</code> does not evaluate b if a is true. So <code>count != 0 && total / count &gt; 5</code> is safe: when count is 0, the division never happens.' },
      { type: 'predict', id: 'd2v2-p3', concept: 'types', q: 'What value does this produce?', code: '3 > 2 && 2 > 5 || !false', answer: 'true', explain: '&& first: true && false = false. Then false || true = true.' },
      { type: 'h', text: 'char is a number in disguise' },
      { type: 'p', html: 'A <g>char</g> holds one character in single quotes. Underneath, it is a number code: <code>\'A\'</code> is 65. So <code>\'A\' + 1</code> is the int <code>66</code>, and <code>(char) (\'A\' + 1)</code> is <code>\'B\'</code>. Single quotes for one char, double quotes for a String: <code>\'A\'</code> and <code>"A"</code> are different types.' },
      { type: 'h', text: 'Strings and +' },
      { type: 'p', html: 'A <g>String</g> is text. <code>+</code> with a String on either side means <b>join</b> (concatenate), and the other side is converted to text. Because + works left to right, position matters:' },
      { type: 'table', head: ['Expression', 'Result', 'Why'], rows: [
        ['<code>"a" + 1 + 2</code>', '<code>"a12"</code>', '"a" + 1 is "a1", then "a1" + 2 is "a12".'],
        ['<code>1 + 2 + "a"</code>', '<code>"3a"</code>', '1 + 2 is the int 3 first, then 3 + "a" is "3a".'],
        ['<code>"a" + (1 + 2)</code>', '<code>"a3"</code>', 'Brackets force the addition first.']
      ] },
      { type: 'note', kind: 'warn', html: 'String is written with a capital S because it is a class, not a <g>primitive type</g>. Strings are <g>immutable</g>: <code>s = s + "!"</code> does not change the old String; it builds a new one and puts it in s. You will see on Day 8 why CS2030 makes all its own classes work this way. Also: compare Strings with <code>.equals</code>, not <code>==</code>; Day 5 explains why.' },
      { type: 'predict', id: 'd2v2-p4', concept: 'types', q: 'What does this print?', code: 'int x = 4;\nSystem.out.println("x+1=" + x + 1);\nSystem.out.println(x + 1 + "=x+1");', answer: 'x+1=41\n5=x+1', rows: 2, explain: 'Line 2: once a String is on the left, every + joins. Line 3: 4 + 1 is 5 before any String appears.' }
    ] },

    { title: 'Practice set', mins: 45, stages: ['Guided practice', 'Independent practice'], blocks: [
      { type: 'exercise', id: 'd2v2-e4', level: 2, kind: 'Prediction', concept: 'types', title: 'Type and value', prompt: 'Give the type and value of each: (a) <code>10 / 4</code> (b) <code>10 / 4.0</code> (c) <code>10 % 4</code> (d) <code>(int) 2.99</code> (e) <code>\'a\' + 1</code> (f) <code>"" + 10 / 4</code> (g) <code>10 &gt; 4 == true</code> (h) <code>(char) 67</code>', hints: ['(f): / happens before +.', '(g): &gt; is evaluated before ==.'], solution: '(a) int 2\n(b) double 2.5\n(c) int 2\n(d) int 2\n(e) int 98\n(f) String "2"\n(g) boolean true\n(h) char \'C\'', solLang: 'text' },
      { type: 'exercise', id: 'd2v2-e5', level: 2, kind: 'Debugging', concept: 'types', title: 'Four compile errors', prompt: 'Each line fails to compile. Give the error message and a fix.', code: 'int pages = 3.5;\nboolean done = 0;\nString code = 2030;\nint total = "10";', hints: ['Section 2 has a table of these messages.'], solution: 'double pages = 3.5;   // lossy conversion from double to int\nboolean done = false; // int cannot be converted to boolean\nString code = "2030"; // int cannot be converted to String\nint total = 10;       // String cannot be converted to int' },
      { type: 'exercise', id: 'd2v2-e6', level: 3, kind: 'Implementation', concept: 'types', title: 'Minutes to hours', prompt: 'In JShell, declare <code>int minutes = 135;</code> and, using only / and %, print <code>135 minutes = 2 h 15 min</code>. Then change minutes to 59 and check it prints <code>59 minutes = 0 h 59 min</code>.', hints: ['Hours: how many whole 60s fit in minutes?', 'Leftover minutes: the remainder after dividing by 60.'], solution: 'int minutes = 135;\nSystem.out.println(minutes + " minutes = " + minutes / 60 + " h " + minutes % 60 + " min");', explain: 'Because a String is on the left, every later + joins; <code>minutes / 60</code> is still computed first because / has higher precedence than +.' },
      { type: 'exercise', id: 'd2v2-e7', level: 3, kind: 'Implementation', concept: 'types', title: 'Last digit and even test', prompt: 'With <code>int n = 4738;</code> write expressions for: the last digit (8), n with its last digit removed (473), and a boolean that is true when n is even.', hints: ['% 10 and / 10.'], solution: 'n % 10          // 8\nn / 10          // 473\nn % 2 == 0      // true' }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>How this appears in CS2030.</b> Papers rarely test arithmetic directly, but they constantly ask "does this compile?", and the answer hinges on the rule you learned today: <i>a value can only go into a box whose type accepts it</i>. From Day 14 the same rule is applied to objects (can a Circle go into a Shape variable?) and from Day 16 to generics (can a <code>List&lt;Circle&gt;</code> go into a <code>List&lt;Shape&gt;</code>?). It is the same question with richer types.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Every value and variable has a type, checked before running.',
        '<code>=</code> stores (right side evaluated first); <code>==</code> compares.',
        'int op int gives int: <code>7 / 2</code> is 3. One double makes the result double.',
        'Narrowing needs a cast and truncates. Widening is automatic.',
        'String + anything joins, working left to right.',
        'Assigning a primitive copies the value; later changes to one variable do not affect the other.'
      ] },
      { type: 'mcq', id: 'd2v2-m2', concept: 'types', q: 'Which line fails to compile?', options: ['<code>double d = 4;</code>', '<code>int i = (int) 4.7;</code>', '<code>long n = 4;</code>', '<code>int k = 4.0;</code>'], answer: 3, explain: '4.0 is a double; putting it in an int box is a lossy conversion and needs a cast. The others are widening or explicitly cast.' },
      { type: 'mcq', id: 'd2v2-m3', concept: 'types', q: 'What does <code>"" + 1 + 1</code> evaluate to?', options: ['2', '"2"', '"11"', 'Compile error'], answer: 2, explain: '"" + 1 is "1", then "1" + 1 is "11".' },
      { type: 'checklist', id: 'd2v2-mastery', title: 'Mastery checkpoint', items: ['13 or more of the type/value predictions right', 'Every variable table correct', 'I can explain "possible lossy conversion" and fix it'] },
      { type: 'p', html: 'Next: <a href="#/day/3">Day 3: methods</a>, where you package expressions into reusable, named pieces.' }
    ] }
  ]
});
