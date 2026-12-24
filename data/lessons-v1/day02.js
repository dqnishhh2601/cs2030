registerLesson(2, {
  sections: [
    { title: 'Retention check (Day 1)', mins: 5, blocks: [
      { type: 'mcq', id: 'd2-r1', concept: 'tools', q: 'You edit Hello.java and run <code>java Hello</code> without running javac first. What happens?', options: ['Java recompiles automatically', 'The OLD Hello.class runs, so your change does not appear', 'An error: file not found', 'It runs the new code'], answer: 1, explain: 'java runs the existing .class file. Recompile after every change (or use JShell / <code>java Hello.java</code>).' }
    ] },
    { title: 'Why Java makes you write types', mins: 20, blocks: [
      { type: 'p', html: '<b>The problem types solve:</b> in a large program, passing the wrong kind of value (text where a number is expected) is one of the most common bugs. Java makes you state the type of every variable, parameter and return value, so the compiler can catch these mismatches before the program runs.' },
      { type: 'p', html: '<b>Intuition:</b> a variable is a labelled box, and its type is the shape of the hole in the lid. An int box only accepts whole numbers; trying to drop a String into it is rejected at the door.' },
      { type: 'p', html: '<b>Formally:</b> Java is <b>statically typed</b>: every variable and expression has a type known at compile time. It is also <b>strongly typed</b>: values are not silently converted into unrelated types.' },
      { type: 'code', lang: 'jshell', code: 'jshell> int count = 5\ncount ==> 5\n\njshell> count = "five"\n|  Error:\n|  incompatible types: java.lang.String cannot be converted to int' },
      { type: 'note', kind: 'py', html: '<p>Python checks types while running, so <code>"five" + 1</code> fails only when that line executes. Java checks before running. Declaration syntax: <b>type name = value;</b> e.g. <code>double price = 12.48;</code></p>' }
    ] },
    { title: 'The types you need now', mins: 20, blocks: [
      { type: 'table', head: ['Type', 'Holds', 'Literal examples', 'Python equivalent'], rows: [
        ['<code>int</code>', 'whole numbers, about ±2.1 billion', '<code>0</code>, <code>-7</code>, <code>42</code>', 'int (but bounded!)'],
        ['<code>long</code>', 'bigger whole numbers', '<code>9780394800011L</code>', 'int'],
        ['<code>double</code>', 'decimal numbers', '<code>3.5</code>, <code>5.0</code>, <code>1e-3</code>', 'float'],
        ['<code>boolean</code>', '<code>true</code> or <code>false</code> (lower case)', '<code>true</code>', 'bool (True/False)'],
        ['<code>char</code>', 'one character, single quotes', '<code>\'A\'</code>', 'str of length 1'],
        ['<code>String</code>', 'text, double quotes (a class, not a primitive)', '<code>"CS2030"</code>', 'str']
      ] },
      { type: 'note', kind: 'warn', html: '<p>int is bounded. <code>Integer.MAX_VALUE + 1</code> gives <code>-2147483648</code> (it wraps around) with no error. A literal that is too big is a compile error: <code>int tooBig = 3000000000</code> → "integer number too large". Use long, with an L suffix, for ISBNs and similar.</p>' }
    ] },
    { title: 'Expressions: the rules that trip people', mins: 40, blocks: [
      { type: 'table', head: ['Rule', 'Example', 'Result'], rows: [
        ['int / int drops the fraction (truncates toward zero)', '<code>17 / 5</code>', '<code>3</code>'],
        ['If either side is double, the result is double', '<code>17 / 5.0</code>', '<code>3.4</code>'],
        ['% is the remainder', '<code>17 % 5</code>', '<code>2</code>'],
        ['A cast converts first, then the operation runs', '<code>(double) 17 / 5</code>', '<code>3.4</code>'],
        ['Parentheses first: divide, then cast', '<code>(double) (17 / 5)</code>', '<code>3.0</code>'],
        ['Widening (int → double) is automatic', '<code>double d = 5</code>', '<code>5.0</code>'],
        ['Narrowing (double → int) needs a cast', '<code>int k = 5.0</code>', 'compile error: possible lossy conversion'],
        ['+ is left to right; once a String appears, it joins text', '<code>5 + 3 + "!"</code> vs <code>"!" + 5 + 3</code>', '<code>"8!"</code> vs <code>"!53"</code>'],
        ['char + char is arithmetic on character codes', '<code>\'a\' + \'b\'</code>', '<code>195</code>'],
        ['&& and || short-circuit; ! is not', '<code>10 &gt; 3 && 2 &gt; 5 || true</code>', '<code>true</code>']
      ] },
      { type: 'note', kind: 'py', html: '<p>Two traps for Python users. <code>-7 / 2</code> is <code>-3</code> in Java (Python <code>-7 // 2</code> gives -4), and <code>-7 % 2</code> is <code>-1</code> (Python gives 1). Python\'s <code>and/or/not</code> become <code>&amp;&amp; || !</code>. All values here were produced by JShell 21.</p>' },
      { type: 'h', text: 'Prediction drill (predict first, then check in JShell)' },
      { type: 'predict', id: 'd2-p1', concept: 'types', q: '<code>int a = 17; int b = 5;</code> What is <code>a / b * b + a % b</code>? (just the value)', code: 'a / b * b + a % b', answer: '17', explain: '3 * 5 + 2 = 17. This identity always holds for ints.' },
      { type: 'predict', id: 'd2-p2', concept: 'types', q: 'Value of <code>(double) (a / b)</code>?', code: '(double) (a / b)', answer: '3.0', explain: 'The division happens first in int (3), then becomes 3.0.' },
      { type: 'predict', id: 'd2-p3', concept: 'types', q: 'Value of <code>(double) a / b</code>?', code: '(double) a / b', answer: '3.4', explain: 'The cast applies to a alone, making the division a double division.' },
      { type: 'predict', id: 'd2-p4', concept: 'types', q: 'What does JShell show (with the quotes)?', code: '"!" + 5 + 3', answer: '"!53"', accept: ['!53'], explain: 'Left to right: "!" + 5 is "!5", then + 3 gives "!53".' },
      { type: 'predict', id: 'd2-p5', concept: 'types', q: 'Value?', code: '-7 / 2', answer: '-3', explain: 'Java truncates toward zero.' },
      { type: 'mcq', id: 'd2-q1', concept: 'types', q: 'Which line fails to compile?', options: ['<code>double d = 7;</code>', '<code>long n = 7;</code>', '<code>int k = 7.0;</code>', '<code>String s = "7" + 7;</code>'], answer: 2, explain: 'double → int is narrowing and needs an explicit cast. The others widen or join strings.' },
      { type: 'mcq', id: 'd2-q2', concept: 'types', q: 'What is the type of <code>3 &gt; 2</code>?', options: ['int', 'boolean', 'String', 'double'], answer: 1, explain: 'Comparisons produce boolean. <code>if</code> conditions must be boolean: <code>if (1)</code> is a compile error in Java, unlike Python.' },
      { type: 'mcq', id: 'd2-q3', concept: 'types', q: 'Value of <code>\'a\' + 1</code>?', options: ['"a1"', '\'b\'', '98', 'compile error'], answer: 2, explain: 'char is a number underneath (\'a\' = 97), so char + int is int arithmetic.' }
    ] },
    { title: 'Writing methods', mins: 40, blocks: [
      { type: 'p', html: '<b>Why methods:</b> a method names a computation so you can reuse it and reason about it separately: function abstraction, the same idea as Python\'s <code>def</code>. Java adds types to the header so callers know exactly what goes in and what comes out.' },
      { type: 'code', code: '//  return type   name    parameter list\n    double        half   (int n) {\n        return n / 2.0;\n    }', caption: 'Anatomy of a header: the return type comes first, then the name, then each parameter as type name.' },
      { type: 'table', head: ['Python', 'Java'], rows: [
        ['<code>def is_even(n):<br>&nbsp;&nbsp;return n % 2 == 0</code>', '<code>boolean isEven(int n) {<br>&nbsp;&nbsp;return n % 2 == 0;<br>}</code>'],
        ['<code>def greet(name):<br>&nbsp;&nbsp;print("Hi", name)</code>', '<code>void greet(String name) {<br>&nbsp;&nbsp;System.out.println("Hi " + name);<br>}</code>'],
        ['<code>"pass" if s &gt;= 50 else "fail"</code>', '<code>s &gt;= 50 ? "pass" : "fail"</code> (the ternary operator)']
      ] },
      { type: 'steps', title: 'Trace a method call', intro: 'What do the last two lines show?', steps: [
        { html: 'Define the method. JShell confirms <code>|  created method twice(int)</code>.', code: 'int twice(int x) {\n    x = x * 2;\n    return x;\n}' },
        { html: '<code>int v = 4</code> creates v holding 4.' },
        { html: '<code>twice(v)</code>: the <i>value</i> 4 is copied into the parameter x. x becomes 8 and 8 is returned: <code>$.. ==&gt; 8</code>.' },
        { html: '<code>v</code> still shows <code>4</code>. Changing a parameter never changes the caller\'s variable. Java always passes a copy of the value (for objects, a copy of the reference: Day 5).' }
      ] },
      { type: 'note', kind: 'warn', html: '<p>Every path through a non-void method must return. This fails with <b>missing return statement</b> because nothing is returned when n is 0:</p><pre class="code" style="background:var(--code-bg);border-radius:8px">int sign(int n) {\n    if (n &gt; 0) { return 1; }\n    else if (n &lt; 0) { return -1; }\n}</pre>' },
      { type: 'note', kind: 'tip', html: '<p>In JShell, write methods exactly as above. Inside a file, a method called directly from <code>main</code> must also be <code>static</code> (e.g. <code>static boolean isEven(int n)</code>). Day 5 explains why.</p>' }
    ] },
    { title: 'Practice', mins: 50, blocks: [
      { type: 'exercise', id: 'd2-e1', level: 2, concept: 'types', title: 'Fix the signature', prompt: 'Each method has one type mistake in its header. Fix it so it compiles and returns the right thing.', code: 'int average(int a, int b) {\n    return (a + b) / 2.0;\n}\n\nString isAdult(int age) {\n    return age >= 21;\n}', hints: ['What type does <code>/ 2.0</code> produce?', 'What type does <code>age &gt;= 21</code> produce?'], solution: 'double average(int a, int b) {\n    return (a + b) / 2.0;\n}\n\nboolean isAdult(int age) {\n    return age >= 21;\n}' },
      { type: 'exercise', id: 'd2-e2', level: 3, concept: 'types', title: 'Python → Java (×3)', prompt: 'Translate into Java methods and test each in JShell.<br>1) <code>def area(r): return 3.14159 * r * r</code><br>2) <code>def last_digit(n): return n % 10</code><br>3) <code>def label(score): return "pass" if score &gt;= 50 else "fail"</code>', hints: ['Choose the parameter types first: is r whole or decimal?', 'For 3, the ternary <code>cond ? a : b</code> works like Python\'s <code>a if cond else b</code>.'], solution: 'double area(double r) {\n    return Math.PI * r * r;\n}\n\nint lastDigit(int n) {\n    return n % 10;\n}\n\nString label(int score) {\n    return score >= 50 ? "pass" : "fail";\n}\n// area(1) ==> 3.141592653589793, lastDigit(1234) ==> 4, label(49) ==> "fail"', explain: 'Java uses camelCase names (lastDigit), not snake_case. Note that lastDigit(-1234) gives -4 in Java.' },
      { type: 'exercise', id: 'd2-e3', level: 3, concept: 'types', title: 'Four methods from scratch', prompt: 'Write and test: <code>max(int, int)</code>, <code>isDivisible(int n, int d)</code>, <code>initials(String first, String last)</code> using <code>charAt(0)</code>, and <code>celsius(double f)</code> = (f − 32) × 5 / 9. Predict each output before running.', hints: ['initials: <code>first.charAt(0)</code> is a char. Mind what char + char does!', 'Start with <code>"" +</code> to force String joining.'], solution: 'int max(int a, int b) {\n    return a > b ? a : b;\n}\n\nboolean isDivisible(int n, int d) {\n    return n % d == 0;\n}\n\nString initials(String first, String last) {\n    return "" + first.charAt(0) + last.charAt(0);\n}\n\ndouble celsius(double f) {\n    return (f - 32) * 5 / 9;\n}', explain: 'Without the leading "", <code>first.charAt(0) + last.charAt(0)</code> would add two character codes and give an int.' },
      { type: 'exercise', id: 'd2-e4', level: 4, concept: 'types', title: 'Spot the failing lines', prompt: 'Exam MCQs say "assume all fragments compile" only sometimes. Which of these lines fail, and with which message? Decide, then check in JShell.', lang: 'jshell', code: 'jshell> double d = 10 / 4\njshell> int n = 10 / 4.0\njshell> long big = 3000000000\njshell> boolean ok = 1\njshell> String s = 1 + 2 + "3"', hints: ['Look for narrowing, too-large literals, and non-boolean values.'], solution: 'double d = 10 / 4        -> compiles, d ==> 2.0 (int division happened first)\nint n = 10 / 4.0         -> error: possible lossy conversion from double to int\nlong big = 3000000000    -> error: integer number too large (needs the L suffix)\nboolean ok = 1           -> error: int cannot be converted to boolean\nString s = 1 + 2 + "3"   -> compiles, s ==> "33"', solLang: 'text' }
    ] },
    { title: 'Summary and mastery check', mins: 5, blocks: [
      { type: 'list', items: ['Declare with <b>type name = value;</b>. The type never changes.', 'int / int truncates; one double makes the result a double; casts bind tighter than division.', 'Widening is automatic, narrowing needs a cast.', 'Method header = return type, name, typed parameters. Every path must return. Parameters receive copies.'] },
      { type: 'checklist', id: 'd2-mastery', title: 'Mastery checkpoint', pass: 3, items: ['≥7 of the 8 predictions and MCQs right first try, plus all 5 lines of "Spot the failing lines"', 'Four methods written without notes and compiling first time or after reading the error', 'I can explain "possible lossy conversion" and "missing return statement"', 'I translated 3 Python functions into Java'] }
    ] }
  ]
});
