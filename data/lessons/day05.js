registerLesson(5, {
  sections: [
    { title: 'Recursion: solving a problem with a smaller copy of itself', mins: 45, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'recall', day: 3, sec: 3, html: 'Every method call gets its <b>own frame</b> on the call stack, with its own parameters. Recursion depends entirely on this.' },
      { type: 'p', html: '<b>Why learn recursion?</b> Some problems are naturally described in terms of smaller versions of themselves. "The sum of 1 to 4" is "4 plus the sum of 1 to 3". CS2030 uses this idea far more than CS1010A: recursive data like the course\'s lazy list InfList (Day 26), several exam questions that ask you to complete a recursive method, and the stream operations iterate and reduce, which are recursion in disguise.' },
      { type: 'p', html: 'A <g>recursion</g> is a method that calls itself on a smaller input. Every correct recursive method has two parts:' },
      { type: 'list', items: [
        'A <g>base case</g>: an input so small that the answer is known directly, with no further call.',
        'A <b>recursive case</b>: express the answer for n using the answer for something smaller, which you get by calling the method itself.'
      ] },
      { type: 'explain', title: 'sum(n) = n + (n−1) + … + 1', code: 'int sum(int n) {\n    if (n == 0) {\n        return 0;\n    }\n    return n + sum(n - 1);\n}', notes: {
        '2-4': 'Base case. The sum of no numbers is 0. Without this, sum would call itself forever.',
        '5': 'Recursive case. <b>Trust</b> that <code>sum(n - 1)</code> correctly returns the sum of 1 to n−1, and just add n. Each call has a smaller n, so it must eventually reach 0.'
      } },
      { type: 'p', html: '<b>The leap of faith.</b> Do not try to imagine all the calls at once when <i>writing</i> recursion. Ask only: (1) is the base case right? (2) if the smaller call returns the right answer, does my line produce the right answer for n? If both are yes, the method is correct. When <i>tracing</i>, though, you do follow every call, as below.' },
      { type: 'trace', title: 'sum(3) on the call stack', code: 'int sum(int n) {\n    if (n == 0) {\n        return 0;\n    }\n    return n + sum(n - 1);\n}\nSystem.out.println(sum(3));', steps: [
        { line: 7, note: 'Evaluate sum(3).', vars: {} },
        { line: 5, note: 'Frame 1: n = 3. Not 0, so evaluate 3 + sum(2). This frame <b>pauses</b> waiting for sum(2).', vars: { 'sum #1': [['n', '3']] } },
        { line: 5, note: 'Frame 2: n = 2. Needs 2 + sum(1). Pauses.', vars: { 'sum #1': [['n', '3']], 'sum #2': [['n', '2']] } },
        { line: 5, note: 'Frame 3: n = 1. Needs 1 + sum(0). Pauses. Three frames, three separate variables all called n.', vars: { 'sum #1': [['n', '3']], 'sum #2': [['n', '2']], 'sum #3': [['n', '1']] } },
        { line: 3, note: 'Frame 4: n = 0. Base case: return 0 with no further call.', vars: { 'sum #1': [['n', '3']], 'sum #2': [['n', '2']], 'sum #3': [['n', '1']], 'sum #4': [['n', '0']] } },
        { line: 5, note: 'Frame 4 is gone. Frame 3 resumes: 1 + 0 = 1, returns 1.', vars: { 'sum #1': [['n', '3']], 'sum #2': [['n', '2']], 'sum #3': [['n', '1']] } },
        { line: 5, note: 'Frame 2 resumes: 2 + 1 = 3, returns 3.', vars: { 'sum #1': [['n', '3']], 'sum #2': [['n', '2']] } },
        { line: 5, note: 'Frame 1 resumes: 3 + 3 = 6, returns 6.', vars: { 'sum #1': [['n', '3']] } },
        { line: 7, note: 'println prints 6.', vars: {}, out: '6' }
      ] },
      { type: 'p', html: 'The work happens on the way <b>back</b>: no addition can be done until the base case returns. If there is no reachable base case, frames pile up until Java runs out of stack space and throws a <g>StackOverflowError</g>, a runtime error.' },
      { type: 'note', kind: 'warn', html: '<code>int bad(int n) { return n + bad(n - 1); }</code> compiles fine (the compiler does not check that recursion ends), then <code>bad(3)</code> throws <code>java.lang.StackOverflowError</code>. And <code>sum(-1)</code> with the method above has the same problem: n skips past 0 forever. Guard with <code>n &lt;= 0</code> if negative input is possible.' }
    ] },

    { title: 'Worked examples: power, countDigits, and accumulators', mins: 40, stages: ['Worked examples', 'Contrast'], blocks: [
      { type: 'steps', title: 'power(b, e) = b to the power e, recursively', steps: [
        { html: '<b>Smaller version?</b> b<sup>e</sup> = b × b<sup>e−1</sup>.' },
        { html: '<b>Base case?</b> b<sup>0</sup> = 1. e shrinks by one each call, so it reaches 0.' },
        { html: '<b>Code.</b>', code: 'long power(int b, int e) {\n    if (e == 0) {\n        return 1;\n    }\n    return b * power(b, e - 1);\n}' },
        { html: '<b>Check with the leap of faith:</b> if power(2, 9) is 512, then power(2, 10) returns 2 × 512 = 1024. Correct. JShell confirms 1024.' }
      ] },
      { type: 'steps', title: 'countDigits(n) for positive n', steps: [
        { html: '<b>Smaller version?</b> 4738 has one more digit than 473, which is 4738 / 10.' },
        { html: '<b>Base case?</b> Any n below 10 has exactly one digit.' },
        { html: '<b>Code.</b>', code: 'int countDigits(int n) {\n    if (n < 10) {\n        return 1;\n    }\n    return 1 + countDigits(n / 10);\n}' },
        { html: 'Compare with the while-loop version from Day 4. Same idea, different shape: the loop changes one variable repeatedly; the recursion creates a new frame with a new, smaller n each time.' }
      ] },
      { type: 'h', text: 'Carrying a running result: accumulator parameters' },
      { type: 'p', html: 'A loop keeps its running total in a variable. A recursion can carry it in an extra parameter instead, called an <g>accumulator</g>:' },
      { type: 'code', code: 'int sumAcc(int n, int acc) {\n    if (n == 0) {\n        return acc;          // all the work is already in acc\n    }\n    return sumAcc(n - 1, acc + n);\n}\n// sumAcc(4, 0) -> sumAcc(3, 4) -> sumAcc(2, 7) -> sumAcc(1, 9) -> sumAcc(0, 10) -> 10' },
      { type: 'table', head: ['', 'sum(n)', 'sumAcc(n, acc)'], rows: [
        ['Where the addition happens', 'On the way back, after the inner call returns', 'On the way in, before the call'],
        ['Corresponds to', 'The mathematical definition', 'A loop: <code>acc</code> is the loop\'s total, <code>n</code> the counter'],
        ['Starting call', '<code>sum(4)</code>', '<code>sumAcc(4, 0)</code>: 0 is the accumulator\'s start, like <code>int s = 0;</code>']
      ] },
      { type: 'going', title: 'Going further: tail recursion (Recitation 7)', blocks: [
        { type: 'p', html: 'A recursive call that is the very last thing a method does, like <code>return sumAcc(n - 1, acc + n);</code>, is a <b>tail call</b>. Recitation 7 shows that Java still builds a frame for each such call, so very deep recursion overflows, and explores a technique for avoiding that. This is enrichment for now; Day 22 returns to it.' }
      ] },
      { type: 'exercise', id: 'd5v2-e1', level: 2, kind: 'Guided', concept: 'recursive', title: 'factorial recursively', prompt: 'Write <code>long fact(int n)</code> recursively (n ≥ 0). fact(0) is 1, fact(5) is 120.', hints: ['Smaller version: n! = n × (n−1)!', 'Base case: 0! = 1.'], solution: 'long fact(int n) {\n    if (n == 0) {\n        return 1;\n    }\n    return n * fact(n - 1);\n}' },
      { type: 'predict', id: 'd5v2-p1', concept: 'recursive', q: 'What does <code>f(4)</code> return?', code: 'int f(int n) {\n    if (n <= 1) {\n        return n;\n    }\n    return f(n - 1) + f(n - 2);\n}', answer: '3', explain: 'This is Fibonacci. f(0)=0, f(1)=1, f(2)=1, f(3)=2, f(4)=3. Note there are two recursive calls per frame: the calls form a tree, not a line.' }
    ] },

    { title: 'Strings: methods you call on text', mins: 35, stages: ['Technical', 'Syntax breakdown'], blocks: [
      { type: 'p', html: 'A String is an <g>object</g>: a value that carries its own methods. You call them with a dot: <code>s.length()</code> means "ask s for its length". This dot syntax is your first contact with objects; Day 7 explains them fully.' },
      { type: 'table', head: ['Call (s is "CS2030")', 'Result', 'Meaning'], rows: [
        ['<code>s.length()</code>', '<code>6</code>', 'Number of characters'],
        ['<code>s.charAt(0)</code>', '<code>\'C\'</code>', 'The char at <g>index</g> 0. Indexes start at 0, so the last is <code>length() - 1</code>.'],
        ['<code>s.charAt(5)</code>', '<code>\'0\'</code>', 'The last character'],
        ['<code>s.substring(2)</code>', '<code>"2030"</code>', 'From index 2 to the end'],
        ['<code>s.substring(0, 2)</code>', '<code>"CS"</code>', 'From index 0 up to <b>but not including</b> 2'],
        ['<code>s.indexOf("20")</code>', '<code>2</code>', 'Where "20" first appears (−1 if absent)'],
        ['<code>s.contains("30")</code>', '<code>true</code>', 'Whether it appears at all'],
        ['<code>s.toLowerCase()</code>', '<code>"cs2030"</code>', 'A <b>new</b> String; s itself is unchanged'],
        ['<code>s.isEmpty()</code>', '<code>false</code>', 'Whether length is 0'],
        ['<code>s.charAt(6)</code>', 'StringIndexOutOfBoundsException', 'Runtime error: no index 6']
      ] },
      { type: 'note', kind: 'warn', html: '<b>Strings never change.</b> <code>t.toUpperCase();</code> on its own line does nothing useful: it builds a new String and throws it away. Write <code>t = t.toUpperCase();</code>. This is what <g>immutable</g> means, and from Day 8 your own classes will behave exactly this way.' },
      { type: 'h', text: 'Comparing Strings: equals, not ==' },
      { type: 'code', lang: 'jshell', code: 'jshell> String a = "hello"\njshell> String b = new String("hello")\njshell> a == b\n$3 ==> false\njshell> a.equals(b)\n$4 ==> true' },
      { type: 'p', html: '<code>==</code> on objects asks "are these the <b>same object</b>?"; <code>.equals</code> asks "do they have the same <b>contents</b>?". Here two separate String objects have the same letters. Day 7 draws the picture that makes this obvious; for now, the rule: <b>always compare Strings with equals</b>. (Sometimes <code>==</code> happens to give true for Strings written directly in code, which makes the bug hard to spot.)' },
      { type: 'exercise', id: 'd5v2-e2', level: 2, kind: 'Implementation', concept: 'recursive', title: 'Reverse a String recursively', prompt: 'Write <code>String rev(String t)</code>. rev("java") is "avaj". Use isEmpty, substring and charAt.', hints: ['Base case: reversing "" gives "".', 'The reverse of "java" is the reverse of "ava" followed by \'j\'.'], solution: 'String rev(String t) {\n    if (t.isEmpty()) {\n        return "";\n    }\n    return rev(t.substring(1)) + t.charAt(0);\n}' }
    ] },

    { title: 'Lists: many values under one name', mins: 40, stages: ['Motivation', 'Syntax breakdown', 'Technical'], blocks: [
      { type: 'p', html: 'To store the scores of 50 students you do not want 50 variables. A <g>List</g> holds many values in order, under one name. Lecture 1 introduces Java\'s List and computes a sum over it; the course also provides its own immutable list, ImList, used in labs and papers.' },
      { type: 'explain', title: 'Tap each line', code: 'List<Integer> xs = List.of(3, 1, 4, 1, 5);\nint n = xs.size();\nint third = xs.get(2);\nint total = 0;\nfor (int v : xs) {\n    total += v;\n}', notes: {
        '1': '<code>List&lt;Integer&gt;</code> is the type: "a List whose elements are Integers". The angle brackets say what the list contains, and the compiler then refuses to let you put a String in. You will learn this syntax, called <g>generics</g>, properly on Day 16; for now read <code>List&lt;X&gt;</code> as "list of X". <code>Integer</code> (capital I) is the object version of int, needed inside angle brackets; Java converts between int and Integer automatically. <code>List.of(...)</code> creates a list with these elements.',
        '2': 'size() is the number of elements: 5.',
        '3': 'get(i) gives the element at index i, counting from 0: index 2 holds 4. get(5) would throw an index-out-of-bounds exception at runtime.',
        '5-7': 'The <g>enhanced for loop</g>: "for each v in xs". v takes each element in turn: 3, 1, 4, 1, 5. total ends at 14. Python: <code>for v in xs:</code>.'
      } },
      { type: 'p', html: 'The same sum with an index loop, so you see both forms:' },
      { type: 'code', code: 'int sumList(List<Integer> ys) {\n    int t = 0;\n    for (int i = 0; i < ys.size(); i++) {   // indexes 0 .. size-1\n        t += ys.get(i);\n    }\n    return t;\n}' },
      { type: 'h', text: 'List.of lists cannot change' },
      { type: 'code', lang: 'jshell', code: 'jshell> List<Integer> xs = List.of(3, 1, 4)\njshell> xs.add(9)\n|  Exception java.lang.UnsupportedOperationException' },
      { type: 'p', html: 'It compiles (List has an add method), but at runtime the list refuses: <code>List.of</code> makes an immutable list, and changing it throws <g>UnsupportedOperationException</g>. This is deliberate and matches CS2030\'s whole philosophy. The course\'s <g>ImList</g> takes the friendlier route: its <code>add</code> returns a <b>new</b> list with the extra element, leaving the original untouched, just as String\'s methods return new Strings.' },
      { type: 'code', code: '// With the course ImList (Day 7 onwards; provided in labs and exams):\nImList<Integer> a = new ImList<Integer>().add(1).add(2);   // [1, 2]\nImList<Integer> b = a.add(3);                               // [1, 2, 3]\n// a is still [1, 2]', caption: 'Shown now so you recognise it; you will use it from Day 7.' },
      { type: 'note', kind: 'tip', html: 'If you ever need a list you can change (rare in CS2030), <code>new ArrayList&lt;&gt;(List.of(1, 2))</code> creates a mutable copy. CS2030 discourages it, and lab checks penalise mutating shared state.' },
      { type: 'exercise', id: 'd5v2-e3', level: 2, kind: 'Implementation', concept: 'refs', title: 'max of a list', prompt: 'Write <code>int maxOf(List&lt;Integer&gt; xs)</code> for a non-empty list. maxOf(List.of(3, 9, 2)) is 9.', hints: ['Start with the first element as the best so far.', 'Compare each element with the best so far.'], solution: 'int maxOf(List<Integer> xs) {\n    int best = xs.get(0);\n    for (int v : xs) {\n        if (v > best) {\n            best = v;\n        }\n    }\n    return best;\n}' },
      { type: 'exercise', id: 'd5v2-e4', level: 3, kind: 'Implementation', concept: 'recursive', title: 'Recursive list sum with an index', prompt: 'Write <code>int sumFrom(List&lt;Integer&gt; xs, int i)</code> returning the sum of elements from index i to the end, recursively. sumFrom(List.of(3, 1, 4), 0) is 8.', hints: ['Base case: i equals xs.size(): no elements left, sum 0.', 'Otherwise: element i plus the sum from i + 1.'], solution: 'int sumFrom(List<Integer> xs, int i) {\n    if (i == xs.size()) {\n        return 0;\n    }\n    return xs.get(i) + sumFrom(xs, i + 1);\n}' }
    ] },

    { title: 'Practice set', mins: 30, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd5v2-e5', level: 2, kind: 'Tracing', concept: 'recursive', title: 'Trace by hand', prompt: 'Draw the frames for <code>countDigits(305)</code> and show the value each frame returns.', hints: ['305 → 30 → 3.'], solution: 'countDigits(305): 305 >= 10 -> 1 + countDigits(30)\n  countDigits(30): 1 + countDigits(3)\n    countDigits(3): 3 < 10 -> returns 1\n  returns 1 + 1 = 2\nreturns 1 + 2 = 3', solLang: 'text' },
      { type: 'exercise', id: 'd5v2-e6', level: 3, kind: 'Modification', concept: 'recursive', title: 'Loop to recursion', prompt: 'Convert Day 4\'s digitSum loop into a recursive method <code>digitSumR(int n)</code> for n ≥ 0, without an accumulator. Then write a second version with an accumulator parameter.', hints: ['Base case: n is 0, sum 0.', 'Last digit plus the digitSum of the rest.'], solution: 'int digitSumR(int n) {\n    if (n == 0) {\n        return 0;\n    }\n    return n % 10 + digitSumR(n / 10);\n}\n\nint digitSumAcc(int n, int acc) {\n    if (n == 0) {\n        return acc;\n    }\n    return digitSumAcc(n / 10, acc + n % 10);\n}\n// digitSumAcc(4738, 0) is 22' },
      { type: 'exercise', id: 'd5v2-e7', level: 3, kind: 'Implementation', concept: 'refs', title: 'Count a character', prompt: 'Write <code>int countChar(String s, char c)</code>: how many times c appears in s. countChar("banana", \'a\') is 3. Write it with a loop, then recursively.', hints: ['Loop over indexes 0 to s.length() − 1 and compare s.charAt(i) == c (chars are primitives, so == is right here).', 'Recursive: look at charAt(0), then recurse on substring(1).'], solution: 'int countChar(String s, char c) {\n    int n = 0;\n    for (int i = 0; i < s.length(); i++) {\n        if (s.charAt(i) == c) {\n            n++;\n        }\n    }\n    return n;\n}\n\nint countCharR(String s, char c) {\n    if (s.isEmpty()) {\n        return 0;\n    }\n    return (s.charAt(0) == c ? 1 : 0) + countCharR(s.substring(1), c);\n}' }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this appears.</b> At least one recent final asks you to write a method using <i>only recursion</i>, with no loops or streams, so the base-case-plus-smaller-call pattern must be automatic. Recursive structures such as the course\'s lazy list return on Day 26. The fact that a <code>List.of</code> list throws UnsupportedOperationException on add is also shown in a past paper. (Both come from papers reserved for your Days 27 to 29 mocks, so no further detail here.)' },
      { type: 'list', items: [
        'Recursion = base case + recursive case on a smaller input. Trust the smaller call when writing; follow every frame when tracing.',
        'No reachable base case → StackOverflowError at runtime.',
        'An accumulator parameter turns a loop into recursion directly.',
        'String methods return new Strings; compare Strings with equals.',
        '<code>List&lt;Integer&gt;</code>: size, get(i) from 0, enhanced for. <code>List.of</code> lists are immutable.'
      ] },
      { type: 'mcq', id: 'd5v2-m1', concept: 'refs', q: 'What happens with <code>List&lt;Integer&gt; xs = List.of(1, 2); xs.add(3);</code>?', options: ['xs becomes [1, 2, 3]', 'Compile error', 'Runtime UnsupportedOperationException', 'A new list is returned and xs is unchanged'], answer: 2, explain: 'List declares add, so it compiles; the immutable list refuses at runtime. (Option 4 describes the course ImList, not List.of.)' },
      { type: 'mcq', id: 'd5v2-m2', concept: 'refs', q: '<code>"abcdef".substring(1, 3)</code> is:', options: ['"abc"', '"bc"', '"bcd"', '"ab"'], answer: 1, explain: 'From index 1 up to but not including 3: b, c.' },
      { type: 'checklist', id: 'd5v2-mastery', title: 'Mastery checkpoint', items: ['sum, power and countDigits written recursively without hints', 'One recursion traced frame by frame correctly', 'I can explain UnsupportedOperationException'] },
      { type: 'p', html: 'Next: <a href="#/day/6">Day 6: Checkpoint 1</a>.' }
    ] }
  ]
});
