registerLesson(3, {
  sections: [
    { title: 'Retention check (Days 1–2)', mins: 5, blocks: [
      { type: 'mcq', id: 'd3-r1', concept: 'types', q: 'What does <code>(double) (7 / 2)</code> evaluate to?', options: ['3.5', '3.0', '3', '4.0'], answer: 1, explain: 'Inner int division first gives 3, then the cast makes it 3.0.' },
      { type: 'mcq', id: 'd3-r2', concept: 'types', q: 'Which header fits a method that takes a name and a score and returns whether the student passed?', options: ['<code>void passed(String name, int score)</code>', '<code>boolean passed(String name, int score)</code>', '<code>passed(String name, int score) boolean</code>', '<code>boolean passed(name, score)</code>'], answer: 1, explain: 'Return type first, and every parameter needs a type.' }
    ] },
    { title: 'Making decisions: if and the ternary', mins: 20, blocks: [
      { type: 'p', html: 'Same logic as Python, different punctuation: the condition goes in parentheses, the body in braces, and the condition <b>must</b> be a boolean.' },
      { type: 'code', code: 'String band(int score) {\n    if (score >= 80) {\n        return "A";\n    } else if (score >= 50) {\n        return "pass";\n    } else {\n        return "fail";\n    }\n}\n\n// The ternary is an EXPRESSION: it produces a value.\nString size = x > 5 ? "big" : "small";' },
      { type: 'note', kind: 'py', html: '<p><code>elif</code> → <code>else if</code>. <code>if x:</code> with an int is not allowed: write <code>if (x != 0)</code>. CS2030 style always uses braces, even for one-line bodies.</p>' },
      { type: 'note', kind: 'exam', html: '<p>From Day 16, many exam answers forbid <code>if</code> outside lambdas ("no branching"). The ternary and Optional/stream methods are how you make decisions inside a single expression, so get comfortable with <code>cond ? a : b</code> now.</p>' }
    ] },
    { title: 'Loops and the state table', mins: 40, blocks: [
      { type: 'code', code: '// for: start; condition; update\nfor (int i = 0; i < 3; i = i + 1) {\n    System.out.print(i);          // prints 012\n}\n\n// while: repeat while the condition holds\nint k = 0;\nwhile (k < 3) {\n    System.out.print(k);          // prints 012\n    k = k + 1;\n}\n\n// enhanced for: like Python\'s "for x in xs"\nint total = 0;\nfor (int x : List.of(4, 1, 3)) {\n    total = total + x;            // total ends at 8\n}' },
      { type: 'p', html: '<b>Tracing method (use this in the exam):</b> draw one column per variable and one row per iteration; write the values <i>after</i> the update in that row; check the condition before each new row.' },
      { type: 'steps', title: 'Trace the loop from 2425S2 Q1 with n = 3', intro: 'This loop opens 2425S2 Q1. Only the loop for now; the stream options come on Day 23.', steps: [
        { html: 'The code:', code: 'int sum = 1;\nfor (int x = 1; x <= n; x = x + 1) {\n    sum = (sum * x) + 2;\n}\nreturn sum;' },
        { html: 'Before the loop: <b>sum = 1</b>. Check x = 1 ≤ 3: enter.' },
        { html: 'x = 1: sum = 1·1 + 2 = <b>3</b>. Update x to 2; 2 ≤ 3, continue.' },
        { html: 'x = 2: sum = 3·2 + 2 = <b>8</b>. x = 3, continue.' },
        { html: 'x = 3: sum = 8·3 + 2 = <b>26</b>. x = 4; 4 ≤ 3 is false, stop. Return <b>26</b> (checked in JShell).' },
        { html: 'Table form:', code: ' x | sum after\n---+----------\n - |  1\n 1 |  3\n 2 |  8\n 3 | 26', lang: 'text' }
      ] },
      { type: 'predict', id: 'd3-p1', concept: 'control', q: 'What is printed? (one row per line)', code: 'for (int i = 1; i <= 3; i = i + 1) {\n    for (int j = 1; j <= i; j = j + 1) {\n        System.out.print(i * j + " ");\n    }\n    System.out.println();\n}', rows: 4, answer: '1\n2 4\n3 6 9', explain: 'The inner loop runs i times. Trailing spaces are ignored by the checker. Verified in JShell.' },
      { type: 'predict', id: 'd3-p2', concept: 'control', q: 'How many times does the loop body run for <code>steps(6)</code>? (the returned value)', code: 'int steps(int n) {\n    int count = 0;\n    while (n != 1) {\n        if (n % 2 == 0) {\n            n = n / 2;\n        } else {\n            n = 3 * n + 1;\n        }\n        count = count + 1;\n    }\n    return count;\n}', answer: '8', explain: '6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1: eight updates. Use a state table with columns n and count.' }
    ] },
    { title: 'Recursion', mins: 45, blocks: [
      { type: 'p', html: '<b>Why it matters for CS2030:</b> the most recent paper (2526S2 Q26–27) says "use only peek, pop, isEmpty and recursion; no loops, no streams". Recursion is how you repeat without loops or mutation.' },
      { type: 'p', html: '<b>Intuition:</b> to sum 1..4, trust that someone can sum 1..3, then add 4. The <b>base case</b> is the smallest problem you answer directly, and every call must move toward it.' },
      { type: 'code', code: 'int sum(int n) {\n    if (n == 0) {\n        return 0;               // base case\n    }\n    return n + sum(n - 1);      // smaller problem + combine\n}' },
      { type: 'steps', title: 'Trace sum(3) with the call stack', steps: [
        { html: '<code>sum(3)</code> is not the base case, so it needs <code>3 + sum(2)</code> and waits.' },
        { html: '<code>sum(2)</code> waits for <code>2 + sum(1)</code>; <code>sum(1)</code> waits for <code>1 + sum(0)</code>.' },
        { html: '<code>sum(0)</code> hits the base case and returns 0.' },
        { html: 'Unwinding: sum(1) = 1 + 0 = 1, sum(2) = 2 + 1 = 3, sum(3) = 3 + 3 = <b>6</b>.', code: 'sum(3)\n= 3 + sum(2)\n= 3 + (2 + sum(1))\n= 3 + (2 + (1 + sum(0)))\n= 3 + (2 + (1 + 0))\n= 6', lang: 'text' }
      ] },
      { type: 'note', kind: 'warn', html: '<p>No base case, e.g. <code>int bad(int n) { return n + bad(n - 1); }</code>, compiles fine but crashes when run with <b>StackOverflowError</b>: each call waits for another call, forever.</p>' },
      { type: 'table', head: ['Loop version', 'Recursive version'], rows: [
        ['<code>int sumLoop(int n) {<br>&nbsp;&nbsp;int acc = 0;<br>&nbsp;&nbsp;for (int i = 1; i &lt;= n; i = i + 1) {<br>&nbsp;&nbsp;&nbsp;&nbsp;acc = acc + i;<br>&nbsp;&nbsp;}<br>&nbsp;&nbsp;return acc;<br>}</code>', '<code>int sumTo(int n, int acc) {<br>&nbsp;&nbsp;return n == 0<br>&nbsp;&nbsp;&nbsp;&nbsp;? acc<br>&nbsp;&nbsp;&nbsp;&nbsp;: sumTo(n - 1, acc + n);<br>}<br>// sumTo(4, 0) ==&gt; 10</code>']
      ] },
      { type: 'p', html: 'The pattern: each loop variable becomes a parameter, the loop condition becomes the base-case test (reversed), and the update becomes the arguments of the recursive call. No variable is ever reassigned.' },
      { type: 'mcq', id: 'd3-q1', concept: 'control', q: '<code>int f(int n) { return n &lt;= 1 ? 1 : n * f(n - 1); }</code>. What is <code>f(5)</code>?', options: ['15', '120', '24', 'StackOverflowError'], answer: 1, explain: '5·4·3·2·1 = 120 (factorial). The ternary handles the base case in one expression.' }
    ] },
    { title: 'Practice', mins: 55, blocks: [
      { type: 'exercise', id: 'd3-e1', level: 2, concept: 'control', title: 'Recursive power', prompt: 'Complete <code>int power(int b, int e)</code> recursively (e ≥ 0). <code>power(2, 10)</code> should be 1024.', code: 'int power(int b, int e) {\n    if (e == 0) {\n        return ___;\n    }\n    return ___;\n}', hints: ['Anything to the power 0 is 1.', 'b^e = b · b^(e−1).'], solution: 'int power(int b, int e) {\n    if (e == 0) {\n        return 1;\n    }\n    return b * power(b, e - 1);\n}' },
      { type: 'exercise', id: 'd3-e2', level: 3, concept: 'control', title: 'countDigits', prompt: 'Write <code>int countDigits(int n)</code> recursively for n ≥ 0. <code>countDigits(2030)</code> is 4 and <code>countDigits(7)</code> is 1. No loops, no Strings.', hints: ['Which numbers have exactly one digit? That is the base case.', '<code>n / 10</code> drops the last digit.'], solution: 'int countDigits(int n) {\n    if (n < 10) {\n        return 1;\n    }\n    return 1 + countDigits(n / 10);\n}' },
      { type: 'exercise', id: 'd3-e3', level: 3, concept: 'control', title: 'Loop → recursion', prompt: 'Rewrite with recursion and no reassignment. Hint: carry the running product as a parameter, as <code>sumTo</code> does.', code: 'int productTo(int n) {\n    int p = 1;\n    for (int i = 1; i <= n; i = i + 1) {\n        p = p * i;\n    }\n    return p;\n}', hints: ['Signature: <code>int productTo(int n, int acc)</code>, called as <code>productTo(n, 1)</code>.', 'Base case: n == 0 returns acc.'], solution: 'int productTo(int n, int acc) {\n    return n == 0 ? acc : productTo(n - 1, acc * n);\n}\n// productTo(5, 1) ==> 120' },
      { type: 'exercise', id: 'd3-e4', level: 4, concept: 'control', title: 'Exam transfer: trace without running', prompt: 'Using the 2425S2 Q1 loop above, fill a state table for <b>n = 4</b>, then for n = 0. Only then check in JShell. Next, write the same computation recursively with no loop.', hints: ['n = 0: the loop never runs.', 'Recursive shape: <code>int g(int x, int n, int sum)</code>, which stops when x &gt; n.'], solution: 'n = 4: 1 -> 3 -> 8 -> 26 -> 106   (returns 106)\nn = 0: returns 1 (body never runs)\n\nint g(int x, int n, int sum) {\n    return x > n ? sum : g(x + 1, n, (sum * x) + 2);\n}\n// g(1, 4, 1) ==> 106', solLang: 'java', explain: 'Recursion with accumulator parameters is exactly the "fold" idea that streams\' reduce performs for you (Day 16).' }
    ] },
    { title: 'Summary and mastery check', mins: 5, blocks: [
      { type: 'list', items: ['Conditions must be boolean; braces always; the ternary is an expression.', 'Trace loops with a state table: values after each update.', 'Recursion = base case + smaller problem + combine. Missing base case → StackOverflowError.', 'Loop variables become parameters; the update becomes the arguments of the recursive call.'] },
      { type: 'checklist', id: 'd3-mastery', title: 'Mastery checkpoint', pass: 3, items: ['Correct state table for the 2425S2 Q1 loop with n = 4, unaided', 'countDigits and power written and working without hints', 'I converted a loop into recursion with no reassignment', 'I can explain why the bad() method crashes'] },
      { type: 'note', kind: 'exam', html: '<p>Phase A continues with classes on Day 4, the first day you write exam answers (2223S2 Q1). If today took more than 4.5 hours, tell me: I will move some Day 4 practice into Day 6.</p>' }
    ] }
  ]
});
