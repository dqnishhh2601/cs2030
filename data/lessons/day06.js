registerLesson(6, {
  sections: [
    { title: 'How to use today', mins: 10, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'Days 1 to 5 built every foundation that Lecture 1 assumes: compiling, types, methods, the call stack, control flow, recursion, Strings and lists. Day 7 starts the CS2030 lectures proper. Today checks that the foundation holds, because a crack here becomes confusion in every later topic.' },
      { type: 'list', ordered: true, items: [
        '<b>Checkpoint (60 min):</b> answer all 16 questions in section 2 <i>without</i> notes or JShell. Your first answer to each is recorded and feeds the Progress page\'s concept accuracy.',
        '<b>Repair (60–90 min):</b> section 3 tells you exactly which section of which day to redo for each question you missed.',
        '<b>Mixed problems (60 min):</b> four problems in section 4 that combine several days.'
      ] },
      { type: 'note', kind: 'tip', html: 'Pass mark: 12 of 16 (75%). Below that, do the repair work before Day 7. It is better to spend an extra day here than to start objects with shaky methods.' }
    ] },

    { title: 'Checkpoint 1 (closed book)', mins: 60, stages: ['Independent practice', 'Exam application'], blocks: [
      { type: 'mcq', id: 'd6v2-q1', concept: 'tools', q: '1. You fix a bug in Shop.java and run <code>java Shop</code>. The old behaviour appears. Why?', options: ['java caches output', 'You did not recompile with javac, so the old Shop.class ran', 'Shop.java must be renamed', 'The JVM ignores changes until restart'], answer: 1, explain: 'Day 1: java runs the existing bytecode.' },
      { type: 'mcq', id: 'd6v2-q2', concept: 'tools', q: '2. Which is a runtime error rather than a compile error?', options: ['<code>int x = "5";</code>', '<code>System.out.printn(1);</code>', '<code>int y = 10 / 0;</code>', '<code>int z = 2.5;</code>'], answer: 2, explain: 'Division of ints by zero compiles, then throws ArithmeticException when run.' },
      { type: 'predict', id: 'd6v2-q3', concept: 'types', q: '3. Value of:', code: '11 / 4 + 11 % 4 * 2.0', answer: '8.0', explain: '11 / 4 = 2; 11 % 4 = 3; 3 * 2.0 = 6.0; 2 + 6.0 = 8.0 (double, because one operand is double).' },
      { type: 'predict', id: 'd6v2-q4', concept: 'types', q: '4. Value of:', code: '"x" + 2 * 3 + 1', answer: '"x61"', accept: ['x61'], explain: '* first: 6. Then "x" + 6 = "x6", then "x6" + 1 = "x61".' },
      { type: 'predict', id: 'd6v2-q5', concept: 'types', q: '5. Value of:', code: '1 + 2 + "3" + 4 + 5', answer: '"3345"', accept: ['3345'], explain: '1 + 2 = 3 (ints), then "33", "334", "3345".' },
      { type: 'mcq', id: 'd6v2-q6', concept: 'types', q: '6. Which compiles?', options: ['<code>int n = 5L;</code>', '<code>double d = 5;</code>', '<code>boolean b = 0;</code>', '<code>char c = "a";</code>'], answer: 1, explain: 'int widens to double automatically. 5L is a long (narrowing), 0 is not a boolean, "a" is a String not a char.' },
      { type: 'predict', id: 'd6v2-q7', concept: 'methods', q: '7. What is printed?', code: 'int g(int a) {\n    a = a + 10;\n    return a * 2;\n}\nint a = 1;\nint b = g(a);\nSystem.out.println(a + b);', answer: '23', explain: 'g works on its own copy: returns 22. The caller\'s a is still 1. 1 + 22 = 23.' },
      { type: 'mcq', id: 'd6v2-q8', concept: 'methods', q: '8. <code>void log(String s)</code> exists. Which line fails to compile?', options: ['<code>log("hi");</code>', '<code>log("a" + 1);</code>', '<code>String r = log("x");</code>', '<code>log(String.valueOf(3));</code>'], answer: 2, explain: 'A void method returns nothing, so its call cannot be stored: void cannot be converted to String.' },
      { type: 'mcq', id: 'd6v2-q9', concept: 'methods', q: '9. In <code>int f(int x) { int y = x * 2; return y; }</code>, where can y be used?', options: ['Anywhere in the program after f is called', 'Only inside f, after its declaration', 'Inside f and in the caller', 'Only on the return line'], answer: 1, explain: 'A local variable\'s scope runs from its declaration to the end of its block.' },
      { type: 'predict', id: 'd6v2-q10', concept: 'control', q: '10. What is printed?', code: 'int t = 0;\nfor (int i = 10; i > 0; i -= 3) {\n    t++;\n}\nSystem.out.println(t);', answer: '4', explain: 'i = 10, 7, 4, 1 each run the body; then i = −2 fails.' },
      { type: 'mcq', id: 'd6v2-q11', concept: 'control', q: '11. With <code>int s = 72;</code>, what does this chain return? <code>if (s &gt;= 50) return "C"; else if (s &gt;= 70) return "B"; else return "F";</code>', options: ['"B"', '"C"', '"F"', 'Both "C" and "B"'], answer: 1, explain: 'The first true condition wins and returns immediately. The ordering is wrong, so the "B" branch can never run.' },
      { type: 'predict', id: 'd6v2-q12', concept: 'recursive', q: '12. What does <code>h(3)</code> return?', code: 'int h(int n) {\n    if (n <= 0) {\n        return 1;\n    }\n    return 2 * h(n - 1);\n}', answer: '8', explain: 'h(0)=1, h(1)=2, h(2)=4, h(3)=8.' },
      { type: 'predict', id: 'd6v2-q13', concept: 'recursive', q: '13. What does <code>m(4738)</code> return?', code: 'int m(int n) {\n    return n < 10 ? n : m(n / 10);\n}', answer: '4', explain: '4738 → 473 → 47 → 4. It returns the first digit.' },
      { type: 'mcq', id: 'd6v2-q14', concept: 'recursive', q: '14. <code>int r(int n) { return n + r(n - 1); }</code> then <code>r(5)</code>:', options: ['Returns 15', 'Compile error: missing base case', 'Runtime StackOverflowError', 'Returns 0'], answer: 2, explain: 'The compiler does not check that recursion terminates. With no base case, frames pile up until the stack overflows.' },
      { type: 'predict', id: 'd6v2-q15', concept: 'refs', q: '15. What is printed?', code: 'String w = "recursion";\nSystem.out.println(w.substring(2, 5) + w.length());', answer: 'cur9', explain: 'Indexes 2, 3, 4: c, u, r. length is 9. String + int joins.' },
      { type: 'mcq', id: 'd6v2-q16', concept: 'refs', q: '16. <code>List&lt;Integer&gt; xs = List.of(4, 5, 6);</code> Which is true?', options: ['<code>xs.get(3)</code> is 6', '<code>xs.size()</code> is 2', '<code>xs.get(0)</code> is 4', '<code>xs.add(7)</code> returns a new list'], answer: 2, explain: 'Indexes start at 0. get(3) is out of bounds, size is 3, and add on a List.of list throws UnsupportedOperationException.' }
    ] },

    { title: 'Repair map', mins: 15, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'For each question you missed, redo the linked section, then the Level 2 and 3 exercises of that day again from a blank file.' },
      { type: 'table', head: ['Questions', 'Concept', 'Redo'], rows: [
        ['1–2', 'Compile vs run, error kinds', '<a href="#/day/1?s=5">Day 1 §5</a>'],
        ['3–6', 'Types, integer division, String +, conversions', '<a href="#/day/2?s=4">Day 2 §4</a> and <a href="#/day/2?s=5">§5</a>'],
        ['7–9', 'Methods, pass-by-value, void, scope', '<a href="#/day/3?s=3">Day 3 §3</a> and <a href="#/day/3?s=4">§4</a>'],
        ['10–11', 'Loops and if-chains', '<a href="#/day/4?s=3">Day 4 §3</a> and <a href="#/day/4?s=1">§1</a>'],
        ['12–14', 'Recursion', '<a href="#/day/5?s=1">Day 5 §1</a> and <a href="#/day/5?s=2">§2</a>'],
        ['15–16', 'Strings and Lists', '<a href="#/day/5?s=3">Day 5 §3</a> and <a href="#/day/5?s=4">§4</a>']
      ] }
    ] },

    { title: 'Mixed problems', mins: 60, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd6v2-e1', level: 3, kind: 'Implementation', concept: 'recursive', title: 'Palindrome', prompt: 'Write <code>boolean isPal(String s)</code> recursively: true if s reads the same backwards. isPal("racecar") true, isPal("abca") false, isPal("") true.', hints: ['Base case: length 0 or 1 is always a palindrome.', 'Otherwise: first char equals last char, AND the middle part is a palindrome.', 'The middle: substring(1, s.length() - 1).'], solution: 'boolean isPal(String s) {\n    if (s.length() <= 1) {\n        return true;\n    }\n    return s.charAt(0) == s.charAt(s.length() - 1)\n        && isPal(s.substring(1, s.length() - 1));\n}', explain: '&& short-circuits: if the outer characters differ, the recursive call never happens.' },
      { type: 'exercise', id: 'd6v2-e2', level: 3, kind: 'Implementation', concept: 'refs', title: 'Count the evens', prompt: 'Write <code>int countEven(List&lt;Integer&gt; xs)</code>. countEven(List.of(1, 2, 4, 7, 8)) is 3.', hints: ['Enhanced for loop plus a counter.'], solution: 'int countEven(List<Integer> xs) {\n    int c = 0;\n    for (int v : xs) {\n        if (v % 2 == 0) {\n            c++;\n        }\n    }\n    return c;\n}', explain: 'Day 9 rewrites this as <code>xs.stream().filter(v -&gt; v % 2 == 0).count()</code>.' },
      { type: 'exercise', id: 'd6v2-e3', level: 3, kind: 'Implementation', concept: 'recursive', title: 'Greatest common divisor', prompt: 'Euclid\'s rule: gcd(x, 0) = x, and gcd(x, y) = gcd(y, x % y). Write <code>int gcd(int x, int y)</code> as a single return using the ternary operator. gcd(84, 36) is 12.', hints: ['The base case is y == 0.'], solution: 'int gcd(int x, int y) {\n    return y == 0 ? x : gcd(y, x % y);\n}' },
      { type: 'exercise', id: 'd6v2-e4', level: 3, kind: 'Implementation', concept: 'methods', title: 'Triangle of stars', prompt: 'Write a recursive <code>String stars(int n)</code> returning n asterisks, then use a loop to print a 3-row triangle:<pre>*\n**\n***</pre>', hints: ['stars(0) is "".', 'stars(n) is "*" + stars(n − 1).'], solution: 'String stars(int n) {\n    return n == 0 ? "" : "*" + stars(n - 1);\n}\nfor (int i = 1; i <= 3; i++) {\n    System.out.println(stars(i));\n}' }
    ] },

    { title: 'Ready for Day 7?', mins: 5, stages: ['Consolidation'], blocks: [
      { type: 'checklist', id: 'd6v2-mastery', title: 'Mastery checkpoint', items: ['12 or more of 16 on the checkpoint, first attempt', 'Repair done for every missed question', 'All four mixed problems working'] },
      { type: 'p', html: 'Next: <a href="#/day/7">Day 7: classes and objects</a>, the start of Lecture 1\'s object-oriented model.' }
    ] }
  ]
});
