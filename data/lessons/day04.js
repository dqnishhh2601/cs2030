registerLesson(4, {
  sections: [
    { title: 'Decisions with if, else if and else', mins: 35, stages: ['Motivation', 'Syntax breakdown', 'Execution walkthrough'], blocks: [
      { type: 'recall', day: 2, sec: 5, html: 'Comparisons such as <code>score &gt;= 50</code> produce a <b>boolean</b>. Today booleans start steering the program.' },
      { type: 'p', html: 'So far every program ran top to bottom, every line once. Real problems need choices ("if the score is at least 50, pass") and repetition ("for every customer, serve"). These two tools, decisions and loops, are called <b>control flow</b>.' },
      { type: 'explain', title: 'Tap each line', code: 'String grade(int s) {\n    if (s >= 80) {\n        return "A";\n    } else if (s >= 65) {\n        return "B";\n    } else if (s >= 50) {\n        return "C";\n    } else {\n        return "F";\n    }\n}', notes: {
        '2': '<code>if</code>, then a <g>condition</g> in round brackets. The condition <b>must</b> be a boolean expression; <code>if (s)</code> with an int is a compile error, unlike Python. If it is true, the block in braces runs.',
        '3': 'Runs only when s &gt;= 80. return also ends the method, so nothing below runs.',
        '4': 'Checked only if every condition above was false. So reaching here already means s &lt; 80; we do not need to write <code>s &gt;= 65 && s &lt; 80</code>.',
        '6': 'Reached only if s &lt; 65.',
        '8': '<code>else</code> has no condition: it catches every remaining case.',
        '10': 'Closes the whole if-chain. Exactly one of the four blocks runs.'
      } },
      { type: 'p', html: '<b>Order matters.</b> Conditions are tested top to bottom and the first true one wins. If you put <code>s &gt;= 50</code> first, a score of 90 would get "C".' },
      { type: 'predict', id: 'd4v2-p1', concept: 'control', q: 'What is <code>grade(80) + grade(79) + grade(50) + grade(10)</code>?', answer: 'ABCF', accept: ['"ABCF"'], explain: '80 meets the first test; 79 fails it and meets the second; 50 reaches the third; 10 falls to else.' },
      { type: 'note', kind: 'py', html: 'Python: <code>if s &gt;= 80:</code> / <code>elif</code> / <code>else:</code> with indentation. Java: round brackets around the condition, braces around each block, and <code>else if</code> as two words. Always use braces, even for one line; CS2030\'s style checker expects them.' },
      { type: 'h', text: 'The ternary operator: a decision that produces a value' },
      { type: 'p', html: 'An if statement <i>does</i> things. Sometimes you just want to <i>choose a value</i>. The <g>ternary operator</g> <code>condition ? a : b</code> is an <b>expression</b>: if the condition is true it evaluates to a, otherwise to b.' },
      { type: 'code', code: 'int k = 7;\nString parity = k % 2 == 0 ? "even" : "odd";   // "odd"\n\n// the same with if/else needs a variable declared first:\nString parity2;\nif (k % 2 == 0) {\n    parity2 = "even";\n} else {\n    parity2 = "odd";\n}' },
      { type: 'note', kind: 'exam', html: 'The ternary matters in CS2030 because functional style avoids statements. On Day 9 you will write lambdas like <code>x -&gt; x &gt; 0 ? x : -x</code>, where an if statement is not allowed without braces and return. The exams use the ternary freely.' },
      { type: 'exercise', id: 'd4v2-e1', level: 2, kind: 'Modification', concept: 'control', title: 'Rewrite both ways', prompt: 'Write <code>int abs(int x)</code> twice: once with if/else statements, once as a single return with the ternary operator.', hints: ['If x is negative, the answer is -x.'], solution: 'int abs(int x) {\n    if (x < 0) {\n        return -x;\n    } else {\n        return x;\n    }\n}\n\nint abs2(int x) {\n    return x < 0 ? -x : x;\n}' }
    ] },

    { title: 'Loops: while and for', mins: 40, stages: ['Motivation', 'Syntax breakdown', 'Technical'], blocks: [
      { type: 'p', html: 'To add 1 + 2 + … + 100 you do not write 100 additions. A <g>loop</g> repeats a block while a condition stays true.' },
      { type: 'explain', title: 'while: repeat while the condition holds', code: 'int sumTo(int n) {\n    int s = 0;\n    int i = 1;\n    while (i <= n) {\n        s = s + i;\n        i++;\n    }\n    return s;\n}', notes: {
        '2': 's is an <g>accumulator</g>: it carries the running total. It must start at 0, the value that changes nothing when added.',
        '3': 'i is the loop counter, starting at the first number to add.',
        '4': 'Before <b>every</b> repetition, the condition is tested. If false, the loop ends and execution jumps past the closing brace. If it is false the very first time, the body never runs.',
        '5': 'Add the current number to the total.',
        '6': '<code>i++</code> is shorthand for <code>i = i + 1</code>. Without this line i never changes, the condition stays true forever, and the program hangs: an infinite loop.',
        '8': 'Runs once the condition is false (i is n + 1). sumTo(100) returns 5050.'
      } },
      { type: 'p', html: 'Nearly every counting loop has the same three parts: start the counter, test it, change it. The <code>for</code> loop puts all three on one line, so you cannot forget one:' },
      { type: 'explain', title: 'for: the same loop, compacted', code: 'int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    sum = sum + i;\n}', notes: {
        '2': 'Three parts separated by semicolons. <b>Start</b> <code>int i = 1</code> runs once. <b>Test</b> <code>i &lt;= 4</code> runs before each repetition. <b>Update</b> <code>i++</code> runs after each repetition. i is in scope only inside the loop.',
        '3': 'The body. After it, the update runs, then the test again.'
      } },
      { type: 'trace', title: 'Step through the for loop', code: 'int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    sum = sum + i;\n}\nSystem.out.println(sum);', steps: [
        { line: 1, note: 'sum starts at 0.', vars: [['sum', '0']] },
        { line: 2, note: 'Start: i = 1. Test 1 &lt;= 4: true.', vars: [['sum', '0'], ['i', '1']] },
        { line: 3, note: 'sum = 0 + 1.', vars: [['sum', '1'], ['i', '1']] },
        { line: 2, note: 'Update i to 2. Test 2 &lt;= 4: true.', vars: [['sum', '1'], ['i', '2']] },
        { line: 3, note: 'sum = 1 + 2.', vars: [['sum', '3'], ['i', '2']] },
        { line: 2, note: 'i = 3, test true.', vars: [['sum', '3'], ['i', '3']] },
        { line: 3, note: 'sum = 3 + 3.', vars: [['sum', '6'], ['i', '3']] },
        { line: 2, note: 'i = 4, test 4 &lt;= 4: true.', vars: [['sum', '6'], ['i', '4']] },
        { line: 3, note: 'sum = 6 + 4.', vars: [['sum', '10'], ['i', '4']] },
        { line: 2, note: 'i = 5, test 5 &lt;= 4: <b>false</b>. The loop ends; i goes out of scope.', vars: [['sum', '10'], ['i', '5']] },
        { line: 5, note: 'Print.', vars: [['sum', '10']], out: '10' }
      ] },
      { type: 'table', head: ['Shorthand', 'Means'], rows: [
        ['<code>i++</code>', '<code>i = i + 1</code>'],
        ['<code>i--</code>', '<code>i = i - 1</code>'],
        ['<code>s += x</code>', '<code>s = s + x</code> (also <code>-=</code>, <code>*=</code>, <code>/=</code>)']
      ] },
      { type: 'p', html: '<b>When to use which:</b> use <code>for</code> when you know how many times to repeat (count from 1 to n). Use <code>while</code> when you repeat until something happens and do not know how many steps that takes, such as removing digits until none are left:' },
      { type: 'code', code: 'int countDigits(int n) {   // n is positive\n    int count = 0;\n    while (n > 0) {\n        n = n / 10;   // drop the last digit\n        count++;\n    }\n    return count;\n}\n// countDigits(37) is 2' }
    ] },

    { title: 'Tracing loops with state tables', mins: 35, stages: ['Execution walkthrough', 'Guided practice'], blocks: [
      { type: 'p', html: 'You cannot run code in the exam. The reliable way to predict a loop is a <g>state table</g>: one column per variable, plus the condition, and one row per time the condition is tested. It is slow at first and fast with practice, and it never guesses.' },
      { type: 'steps', title: 'Worked example: what does this print?', intro: '<code>int i = 10; while (i &gt; 1) { i = i / 2; System.out.print(i + " "); }</code>', steps: [
        { html: 'Columns: i, test (i &gt; 1), printed so far. Row 0: i = 10, test true.' },
        { html: 'Body: i = 10 / 2 = 5, print "5 ". Test 5 &gt; 1: true.' },
        { html: 'Body: i = 5 / 2 = 2 (integer division), print "2 ". Test true.' },
        { html: 'Body: i = 2 / 2 = 1, print "1 ". Test 1 &gt; 1: false. Stop.' },
        { html: 'Output: <code>5 2 1 </code>. Note that 10 itself is never printed, because the print comes after the halving. Exam traps are usually in exactly this kind of ordering detail.' }
      ] },
      { type: 'exercise', id: 'd4v2-e2', level: 2, kind: 'Tracing', concept: 'control', title: 'Three state tables', prompt: 'Trace each with a table and give the output.<br>(a) <code>int t = 0; for (int i = 0; i &lt; 5; i += 2) { t += i; } System.out.println(t);</code><br>(b) <code>int r = 1; for (int i = 2; i &lt;= 5; i++) { r = r * i; } System.out.println(r);</code><br>(c) <code>int c = 0; for (int a = 1; a &lt;= 3; a++) { for (int b = a; b &lt;= 3; b++) { c++; } } System.out.println(c);</code>', hints: ['(a) i takes the values 0, 2, 4.', '(b) This multiplies 2 × 3 × 4 × 5.', '(c) A loop inside a loop: for each a, the inner loop runs fully. Count inner runs for a = 1, 2, 3.'], solution: '(a) i: 0, 2, 4 -> t = 0, 2, 6.        prints 6\n(b) r: 2, 6, 24, 120.                 prints 120\n(c) a=1: b=1,2,3 (3); a=2: b=2,3 (2); a=3: b=3 (1).  prints 6', solLang: 'text' },
      { type: 'predict', id: 'd4v2-p2', concept: 'control', q: 'What is printed?', code: 'int x = 5;\nx += 3;\nx *= 2;\nx--;\nSystem.out.println(x);', answer: '15', explain: '5 + 3 = 8, 8 × 2 = 16, 16 − 1 = 15.' }
    ] },

    { title: 'Worked example: isPrime from Lecture 2', mins: 35, stages: ['Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'Lecture 2 uses isPrime as its example of a loop, then rewrites it with streams. Building the loop version properly now means the stream version on Day 9 will be a translation, not a mystery.' },
      { type: 'steps', title: 'Design isPrime(n)', steps: [
        { html: '<b>Problem.</b> A prime is a whole number of at least 2 whose only divisors are 1 and itself. Input: int n. Output: boolean.' },
        { html: '<b>Plan.</b> Try every candidate divisor i from 2 upward. If any divides n exactly (<code>n % i == 0</code>), n is not prime. If none does, it is.' },
        { html: '<b>Where to stop?</b> If n = a × b, the smaller of a and b is at most √n. So we only test i while <code>i * i &lt;= n</code>. (Testing up to n − 1 is also correct, just slower.)' },
        { html: '<b>Edge cases first.</b> n &lt; 2 is not prime. Handle it before the loop with an early return.' },
        { html: '<b>Code.</b>', code: 'boolean isPrime(int n) {\n    if (n < 2) {\n        return false;\n    }\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) {\n            return false;    // found a divisor: stop immediately\n        }\n    }\n    return true;             // the loop finished without finding one\n}' },
        { html: '<b>Verify.</b> isPrime(1) false; isPrime(2): the test 2 × 2 &lt;= 2 is false, so the loop body never runs, and the answer is true (correct). isPrime(9): i = 2 no, i = 3 divides, false. isPrime(13): i = 2, 3 do not divide; 4 × 4 = 16 &gt; 13 so stop, true. isPrime(25): i = 5 divides, false. All match real JShell output.' },
        { html: '<b>Common mistake:</b> writing <code>else { return true; }</code> inside the loop. Then the method returns after testing only i = 2, so isPrime(9) wrongly says true. "Not found yet" is not "never found"; only after the loop ends do you know.' }
      ] },
      { type: 'exercise', id: 'd4v2-e3', level: 3, kind: 'Implementation', concept: 'control', title: 'countPrimes', prompt: 'Using isPrime, write <code>int countPrimes(int n)</code>: how many primes are there from 1 to n inclusive? countPrimes(10) is 4 (2, 3, 5, 7). countPrimes(100) is 25.', hints: ['An accumulator count starting at 0.', 'Loop i from 1 to n and add 1 when isPrime(i).'], solution: 'int countPrimes(int n) {\n    int count = 0;\n    for (int i = 1; i <= n; i++) {\n        if (isPrime(i)) {\n            count++;\n        }\n    }\n    return count;\n}', explain: 'On Day 9 this becomes <code>IntStream.rangeClosed(1, n).filter(i -&gt; isPrime(i)).count()</code>: the loop and the counter disappear into the library.' }
    ] },

    { title: 'Common loop bugs', mins: 25, stages: ['Contrast', 'Debugging'], blocks: [
      { type: 'table', head: ['Bug', 'Example', 'Symptom', 'Fix'], rows: [
        ['<g>off-by-one error</g>', '<code>for (int i = 1; i &lt; n; i++)</code> to sum 1..n', 'Misses n', 'Use <code>&lt;=</code>, or check the first and last values by hand'],
        ['Wrong start value', '<code>int product = 0;</code> before multiplying', 'Always 0', 'Start a product at 1, a sum at 0'],
        ['Counter never changes', 'while loop without <code>i++</code>', 'Program hangs', 'Check every loop changes something in its condition'],
        ['Return inside loop too early', '<code>else return true;</code> in isPrime', 'Wrong answers for some inputs', 'Decide "none found" only after the loop'],
        ['Accumulator declared inside the loop', '<code>for (...) { int s = 0; s += i; }</code>', 's resets every time and is not visible after', 'Declare it before the loop']
      ] },
      { type: 'exercise', id: 'd4v2-e4', level: 2, kind: 'Debugging', concept: 'control', title: 'factorial is broken', prompt: 'This should compute n! (5! = 120) but returns 0 for every n. There are two bugs. Find and fix both.', code: 'int fact(int n) {\n    int r = 0;\n    for (int i = 1; i < n; i++) {\n        r = r * i;\n    }\n    return r;\n}', hints: ['What is 0 multiplied by anything?', 'With i &lt; n, is n itself ever multiplied in?'], solution: 'int fact(int n) {\n    int r = 1;                      // bug 1: a product must start at 1\n    for (int i = 2; i <= n; i++) {  // bug 2: <= so n is included (starting at 2 is fine)\n        r = r * i;\n    }\n    return r;\n}' }
    ] },

    { title: 'Practice set', mins: 40, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd4v2-e5', level: 2, kind: 'Implementation', concept: 'control', title: 'digitSum', prompt: 'Write <code>int digitSum(int n)</code> for positive n: the sum of its digits. digitSum(4738) is 22.', hints: ['Day 2: n % 10 is the last digit; n / 10 removes it.', 'Loop while n &gt; 0.'], solution: 'int digitSum(int n) {\n    int s = 0;\n    while (n > 0) {\n        s += n % 10;\n        n = n / 10;\n    }\n    return s;\n}' },
      { type: 'exercise', id: 'd4v2-e6', level: 3, kind: 'Implementation', concept: 'control', title: 'FizzBuzz line', prompt: 'Write <code>String fizz(int n)</code> returning "FizzBuzz" if n is divisible by 15, "Fizz" if by 3, "Buzz" if by 5, else the number as text. Then print fizz(1) to fizz(15) on one line separated by spaces.', hints: ['Which test must come first, and why?', 'The number as text: <code>"" + n</code>.'], solution: 'String fizz(int n) {\n    if (n % 15 == 0) {\n        return "FizzBuzz";\n    } else if (n % 3 == 0) {\n        return "Fizz";\n    } else if (n % 5 == 0) {\n        return "Buzz";\n    } else {\n        return "" + n;\n    }\n}\nfor (int i = 1; i <= 15; i++) {\n    System.out.print(fizz(i) + " ");\n}', explain: 'The 15 test must come first: 15 is also divisible by 3, and the first true branch wins.' },
      { type: 'exercise', id: 'd4v2-e7', level: 3, kind: 'Implementation', concept: 'control', title: 'power without Math.pow', prompt: 'Write <code>long power(int base, int exp)</code> for exp ≥ 0 using a loop. power(2, 10) is 1024; power(5, 0) is 1. Use <code>long</code> (a bigger whole-number type than int) for the result.', hints: ['Start at 1 and multiply by base, exp times.'], solution: 'long power(int base, int exp) {\n    long r = 1;\n    for (int i = 0; i < exp; i++) {\n        r = r * base;\n    }\n    return r;\n}', explain: 'Counting <code>i = 0; i &lt; exp</code> runs exactly exp times, the standard "repeat k times" pattern. Day 5 writes the same method recursively.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Why CS2030 cares, and why it later moves away from loops.</b> Lecture 2 calls loops like these <g>external iteration</g>: you manage the counter, the test and the accumulator yourself, and every one is a place for an off-by-one bug. Streams (Day 9) replace them with <g>internal iteration</g>: you say <i>what</i> to do with every element and the library does the looping. You will understand that improvement only if you have felt the cost of the manual version, which is what today was for. Exam papers still contain loops in tracing questions, and the recursion questions on Day 5 rely on the same tracing skill.' },
      { type: 'list', items: [
        'if conditions must be booleans; the first true branch wins; always use braces.',
        'The ternary <code>c ? a : b</code> is an expression that chooses a value.',
        'for = start; test; update. Use while when the number of steps is unknown.',
        'Sums start at 0, products at 1. Check the first and last iterations for off-by-one errors.',
        'Trace with a state table, one row per test of the condition.'
      ] },
      { type: 'mcq', id: 'd4v2-m1', concept: 'control', q: 'How many times does the body of <code>for (int i = 3; i &lt; 10; i += 3)</code> run?', options: ['2', '3', '4', '7'], answer: 1, explain: 'i = 3, 6, 9 run; then i = 12 fails the test.' },
      { type: 'mcq', id: 'd4v2-m2', concept: 'control', q: 'Which compiles?', options: ['<code>if (x = 5) { }</code>', '<code>if (x) { }</code> where x is an int', '<code>int y = x &gt; 0 ? 1 : 0;</code>', '<code>String s = x &gt; 0 ? "pos" : 0;</code>'], answer: 2, explain: '(a) = is assignment, giving an int, not a boolean. (b) an int is not a boolean. (d) the two branches give a String and an int, which cannot both go into a String.' },
      { type: 'checklist', id: 'd4v2-mastery', title: 'Mastery checkpoint', items: ['All three state tables correct', 'isPrime written from memory and tested on 1, 2, 9, 13, 25', 'I found both factorial bugs'] },
      { type: 'p', html: 'Next: <a href="#/day/5">Day 5: recursion, Strings and Lists</a>.' }
    ] }
  ]
});
