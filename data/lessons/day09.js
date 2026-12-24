(() => { const J = String.raw; registerLesson(9, {
  lib: { prime: J`boolean isPrime(int n) { return n > 1 && IntStream.range(2, n).noneMatch(x -> n % x == 0); }` },
  sections: [
    { title: 'What is wrong with a loop?', mins: 25, stages: ['Motivation', 'Intuition', 'Contrast'], blocks: [
      { type: 'recall', day: 4, sec: 5, html: 'You met five classic loop bugs: wrong start value, wrong test, counter never changes, returning too early, accumulator in the wrong place. Today shows a style in which most of them cannot be written.' },
      { type: 'p', html: 'Lecture 2 opens with the summation loop you wrote on Day 4 and asks: how many separate places can this go wrong?' },
      { type: 'code', v: { post: 'summation(10)', out: '55' }, code: J`int summation(int n) {
    int sum = 0;                        // (1) could start at the wrong value
    for (int x = 1;                     // (2) could start at the wrong number
             x <= n;                    // (3) could use < instead of <=
             x = x + 1) {               // (4) could step wrongly
        sum = sum + x;                  // (5) could combine wrongly
    }
    return sum;
}`, caption: 'Five decisions, none of which is the actual idea "add up 1 to n"' },
      { type: 'p', html: 'All five lines are about <i>how</i> to do it: which box to create, when to change it, when to stop. The idea itself, "for all values from 1 to n, add them up", appears nowhere. A reader has to reconstruct it. This is <b>imperative</b> programming: a sequence of commands that change variables. Because <i>you</i> control the looping, Lecture 2 calls it <g>external iteration</g>.' },
      { type: 'p', html: 'Now the same method with a <g>stream</g>:' },
      { type: 'code', v: { post: 'summation(10)', out: '55' }, code: J`int summation(int n) {
    return IntStream.rangeClosed(1, n).sum();
}` },
      { type: 'p', html: 'Read it aloud: "the whole numbers from 1 to n inclusive, summed". It says <i>what</i> you want. There is no counter, no accumulator and no variable that changes. The library does the looping, which is why this is <g>internal iteration</g>, and the style is called <b>declarative</b>: you declare the result you want.' },
      { type: 'p', html: '<b>Analogy:</b> imperative is giving a taxi driver every turn ("left, 200 metres, right..."). Declarative is saying "Changi Airport, please". Where the analogy fails: with a stream you still describe the stages the data goes through, so you must think clearly about the route; you just never touch the steering wheel (the counter and the accumulator).' },
      { type: 'table', head: ['', 'Loop (external iteration)', 'Stream (internal iteration)'], rows: [
        ['Who controls the repetition?', 'You: start, test, update', 'The library'],
        ['How is the result built?', 'By changing a variable', 'By combining values, with nothing reassigned'],
        ['Style', 'Imperative: how', 'Declarative: what'],
        ['Side effects', 'Needed (the accumulator changes)', 'None needed'],
        ['Allowed in CS2030 labs?', 'Your lab slides say to use streams instead of for and while', 'Yes, this is the expected style']
      ] },
      { type: 'note', kind: 'exam', html: 'This is not a matter of taste in this module. The 2223S1 paper, for example, states that each method body must begin with <code>return</code> and may not use "any form of looping or branching constructs". If your instinct is still to reach for a <code>for</code> loop, those marks are out of reach. Today retrains the instinct.' }
    ] },

    { title: 'The three parts of a pipeline', mins: 35, stages: ['Technical', 'Syntax breakdown'], blocks: [
      { type: 'p', html: 'Every <g>stream pipeline</g> has the same shape, and naming its three parts makes any pipeline readable:' },
      { type: 'diagram', svg: '<svg viewBox="0 0 330 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A source creates a stream, intermediate operations turn a stream into another stream, and one terminal operation produces the result"><defs><marker id="d9a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><rect class="box" x="20" y="10" width="290" height="58" rx="10"/><text x="165" y="33" text-anchor="middle" font-size="15" font-weight="700">1. Source</text><text x="165" y="54" text-anchor="middle" font-size="12.5">IntStream.rangeClosed(1, 6)</text><path class="arrow" d="M165 68V100" marker-end="url(#d9a)"/><text x="175" y="89" font-size="12">1 2 3 4 5 6</text><rect class="box" x="20" y="102" width="290" height="76" rx="10"/><text x="165" y="124" text-anchor="middle" font-size="15" font-weight="700">2. Intermediate (zero or more)</text><text x="165" y="146" text-anchor="middle" font-size="12.5">.filter(x -&gt; x % 2 == 0)</text><text x="165" y="165" text-anchor="middle" font-size="12.5">.map(x -&gt; x * x)</text><path class="arrow" d="M165 178V210" marker-end="url(#d9a)"/><text x="175" y="199" font-size="12">4 16 36</text><rect class="box" x="20" y="212" width="290" height="58" rx="10"/><text x="165" y="235" text-anchor="middle" font-size="15" font-weight="700">3. Terminal (exactly one)</text><text x="165" y="256" text-anchor="middle" font-size="12.5">.sum()  gives 56</text></svg>', caption: 'Values flow down. Intermediate operations return another stream; the terminal operation returns the answer.' },
      { type: 'explain', title: 'Tap each line', code: J`int result = IntStream.rangeClosed(1, 6)
    .filter(x -> x % 2 == 0)
    .map(x -> x * x)
    .sum();`, notes: {
        '1': '<b>Source.</b> <code>IntStream</code> is the type "stream of ints". <code>IntStream.rangeClosed(1, 6)</code> is a <g>static</g> method call: it goes through the class name, like <code>Math.sqrt</code>, because no stream object exists yet; its job is to make one. <b>Closed</b> means both ends are included: 1, 2, 3, 4, 5, 6.',
        '2': '<b>Intermediate.</b> <code>filter</code> keeps only the elements that pass a test. The strange-looking argument <code>x -&gt; x % 2 == 0</code> is a <g>lambda</g>: a tiny function with no name. Read it "given x, is x even?". Section 3 is entirely about these. filter returns a <b>new stream</b> holding 2, 4, 6, which is why another dot can follow. This is the <g>pipelining</g> from Day 8.',
        '3': '<b>Intermediate.</b> <code>map</code> transforms every element with a function: "given x, give back x times x". The stream is now 4, 16, 36. The number of elements never changes in a map; only their values do.',
        '4': '<b>Terminal.</b> <code>sum()</code> adds everything up and returns an <code>int</code>, not a stream. The pipeline is over and result is 56.'
      } },
      { type: 'h', text: 'Sources you need' },
      { type: 'table', head: ['Source', 'Elements', 'Note'], rows: [
        ['<code>IntStream.range(1, 5)</code>', '1 2 3 4', 'End is <b>excluded</b>, like Python\'s range'],
        ['<code>IntStream.rangeClosed(1, 5)</code>', '1 2 3 4 5', 'End is included'],
        ['<code>IntStream.of(4, 8, 15)</code>', '4 8 15', 'Exactly the values listed'],
        ['<code>IntStream.iterate(1, x -&gt; x &lt; 20, x -&gt; x * 2)</code>', '1 2 4 8 16', 'Start value; keep going while; next value'],
        ['<code>list.stream()</code>', 'the list\'s elements', 'A generic stream (Day 10)']
      ] },
      { type: 'p', html: 'The three-argument <code>iterate</code> is a for loop turned inside out: <code>for (int x = 1; x &lt; 20; x = x * 2)</code> has the same start, test and update.' },
      { type: 'h', text: 'Two mistakes everyone makes once' },
      { type: 'code', lang: 'jshell', v: { loose: true }, code: J`jshell> IntStream.rangeClosed(1, 20).limit(5).sum()
$.. ==> 15
jshell> IntStream s = IntStream.of(1, 2, 3)
jshell> s.sum()
$.. ==> 6
jshell> s.sum()
|  Exception java.lang.IllegalStateException: stream has already been operated upon or closed`, caption: 'limit(5) keeps the first five elements. The last line fails: a stream can be used only once.' },
      { type: 'list', items: [
        '<b>Forgetting the terminal operation.</b> <code>IntStream.rangeClosed(1, 20).limit(5)</code> on its own prints something like <code>java.util.stream.SliceOps$1@...</code>. That is a stream object, not numbers. Nothing has been computed yet (Day 10 explains why).',
        '<b>Reusing a stream.</b> Elements flow through once and are gone. A second terminal operation compiles, then throws <code>IllegalStateException</code> when run. Build a new pipeline from the source instead.'
      ] },
      { type: 'mcq', id: 'd9v2-m1', concept: 'streams', v: { code: 'System.out.println(IntStream.range(3, 8).count())', out: '5' }, q: 'How many elements does <code>IntStream.range(3, 8)</code> have?', options: ['4', '5', '6', '8'], answer: 1, explain: '3, 4, 5, 6, 7. The end is excluded, so the count is simply 8 − 3 = 5. rangeClosed(3, 8) would have 6.' }
    ] },

    { title: 'Lambdas: functions written on the spot', mins: 40, stages: ['Motivation', 'Syntax breakdown', 'Worked examples', 'Contrast'], blocks: [
      { type: 'recall', day: 3, sec: 2, html: 'A method has a header (return type, name, typed parameters) and a body. A lambda is a method with almost all of that stripped away.' },
      { type: 'p', html: '<b>The problem.</b> <code>filter</code> knows how to walk through a stream and keep some elements, but it cannot know <i>which</i> ones you want. You need to hand it a piece of behaviour: a test. In every language you have used so far, you pass <i>values</i> to methods: numbers, text, lists. Here we need to pass <b>a function</b>. A <g>lambda</g> is how Java writes a function as a value.' },
      { type: 'steps', title: 'Shrink a method into a lambda', intro: 'Start with an ordinary method and delete everything the compiler can work out by itself.', steps: [
        { html: 'An ordinary method that tests whether an int is even:', code: 'boolean isEven(int x) {\n    return x % 2 == 0;\n}' },
        { html: 'The name is useless if we only use the function once, at the place we write it. Delete the name. The return type can be worked out from the body, so delete that too. Put an arrow <code>-&gt;</code> between the parameter list and the body:', code: '(int x) -> { return x % 2 == 0; }' },
        { html: 'IntStream\'s filter always hands its test an int, so the compiler already knows the type of x. Delete it:', code: '(x) -> { return x % 2 == 0; }' },
        { html: 'With exactly one parameter, the round brackets are optional:', code: 'x -> { return x % 2 == 0; }' },
        { html: 'If the body is one <code>return</code> of one expression, drop the braces, the word return, and the semicolon, all together:', code: 'x -> x % 2 == 0' },
        { html: 'Read the result left to right: "x <i>goes to</i> x % 2 == 0". Left of the arrow: what comes in. Right of the arrow: what comes out.' }
      ] },
      { type: 'table', head: ['Inputs', 'Lambda', 'Read as'], rows: [
        ['none', '<code>() -&gt; 1</code>', 'takes nothing, gives 1'],
        ['one', '<code>x -&gt; 2 * x</code>', 'takes x, gives 2x'],
        ['two', '<code>(x, y) -&gt; x + y</code>', 'takes x and y, gives their sum'],
        ['one, with statements', '<code>x -&gt; { int y = x + 1; return y * y; }</code>', 'braces need an explicit return and semicolons'],
        ['one, no result', '<code>x -&gt; System.out.println(x)</code>', 'takes x, does something, gives nothing back']
      ] },
      { type: 'note', kind: 'warn', html: '<b>Braces and return travel together.</b> <code>x -&gt; x + 1</code> is right. <code>x -&gt; { return x + 1; }</code> is right. <code>x -&gt; { x + 1 }</code> and <code>x -&gt; return x + 1</code> are both compile errors. This is the expression/statement distinction from Day 2: without braces the body is an <g>expression</g>; with braces it is a block of <g>statement</g>s.' },
      { type: 'p', html: '<b>What does the name x mean?</b> Nothing special. It is a parameter, so you choose the name, and its <g>scope</g> is only this lambda. <code>filter(x -&gt; x &gt; 3).map(x -&gt; x + 1)</code> uses two unrelated variables that both happen to be called x.' },
      { type: 'h', text: 'Who calls the lambda?' },
      { type: 'p', html: 'Writing <code>x -&gt; x * x</code> does not run anything. You are handing over instructions. <code>map</code> calls your lambda once for every element, each time putting that element into x. This is the biggest mental shift of the day: <b>you write the function, the library calls it</b>.' },
      { type: 'h', text: 'What shape does each operation want?' },
      { type: 'table', head: ['Operation', 'Lambda must be', 'Kind (names used from Day 16)', 'Example'], rows: [
        ['<code>filter</code>', 'one value in, <b>boolean</b> out', '<g>Predicate</g>', '<code>x -&gt; x &gt; 3</code>'],
        ['<code>map</code>', 'one value in, one value out', '<g>Function</g>', '<code>x -&gt; x + 2</code>'],
        ['<code>reduce</code>', 'two values in, one of the same kind out', '<g>BinaryOperator</g>', '<code>(x, y) -&gt; x + y</code>'],
        ['<code>forEach</code>', 'one value in, nothing out', '<g>Consumer</g>', '<code>x -&gt; System.out.println(x)</code>'],
        ['<code>generate</code>', 'nothing in, one value out', '<g>Supplier</g>', '<code>() -&gt; 1</code>']
      ] },
      { type: 'p', html: 'So <code>filter(x -&gt; x + 1)</code> fails to compile (<code>bad return type in lambda expression: int cannot be converted to boolean</code>) for exactly the reason <code>if (x + 1)</code> failed on Day 4.' },
      { type: 'exercise', id: 'd9v2-e1', level: 1, kind: 'Syntax recognition', concept: 'lambda', v: {}, title: 'Valid or not?', prompt: 'Which are legal lambdas? For the illegal ones, say what is wrong.<br>(a) <code>x -&gt; x * 3</code><br>(b) <code>x, y -&gt; x + y</code><br>(c) <code>(x, y) -&gt; { return x + y; }</code><br>(d) <code>x -&gt; { x * 3; }</code> where a result is needed<br>(e) <code>() -&gt; 5</code><br>(f) <code>x -&gt; return x</code>', hints: ['Two or more parameters always need round brackets.', 'Braces need return if a value is expected.'], solution: '(a) legal\n(b) illegal: two parameters need brackets, (x, y) -> x + y\n(c) legal\n(d) illegal: "not a statement", and nothing is returned. Write x -> x * 3\n(e) legal: no parameters needs empty brackets\n(f) illegal: return is only allowed inside braces', solLang: 'text' },
      { type: 'exercise', id: 'd9v2-e2', level: 2, kind: 'Implementation', concept: 'lambda', v: { code: 'System.out.println(IntStream.of(5).map(x -> x * x * x).sum()); System.out.println(IntStream.of(-3, 4).map(x -> x < 0 ? -x : x).sum()); System.out.println(IntStream.of(7, 21, 8).filter(x -> x % 7 == 0).count()); System.out.println(IntStream.of(3, 9, 4).reduce(0, (x, y) -> x > y ? x : y));', out: '125\n7\n2\n9' }, title: 'English to lambda', prompt: 'Write a lambda for each: (1) cube a number; (2) the absolute value of a number; (3) is a number a multiple of 7; (4) the larger of two numbers; (5) print a number followed by a space.', hints: ['(2) and (4) need a choice inside an expression: the ternary operator from Day 4.'], solution: J`x -> x * x * x
x -> x < 0 ? -x : x
x -> x % 7 == 0
(x, y) -> x > y ? x : y
x -> System.out.print(x + " ")` }
    ] },

    { title: 'filter, map and reduce, element by element', mins: 45, stages: ['Technical', 'Execution walkthrough', 'Worked examples'], blocks: [
      { type: 'p', html: 'Three operations do most of the work in this course. Know precisely what each does to the stream.' },
      { type: 'table', head: ['', 'Number of elements', 'Values', 'Example on 1 2 3 4'], rows: [
        ['<g>filter</g>', 'same or fewer', 'unchanged', '<code>filter(x -&gt; x &gt; 2)</code> gives 3 4'],
        ['<g>map</g>', 'exactly the same', 'transformed', '<code>map(x -&gt; x * 10)</code> gives 10 20 30 40'],
        ['<g>reduce</g>', 'everything becomes one value', 'combined', '<code>reduce(0, (x, y) -&gt; x + y)</code> gives 10']
      ] },
      { type: 'h', text: 'reduce, slowly' },
      { type: 'p', html: 'reduce is the one that confuses people, so connect it to a loop you already understand. In the summation loop there were two ingredients: a starting value (<code>int sum = 0</code>) and a rule for absorbing the next element (<code>sum = sum + x</code>). <code>reduce(0, (acc, x) -&gt; acc + x)</code> is made of exactly those two ingredients:' },
      { type: 'list', items: [
        'First argument: the starting value, called the <g>identity</g>.',
        'Second argument: a two-parameter lambda. Its <b>first</b> parameter is the result so far (the <g>accumulator</g>), its <b>second</b> is the next element. Whatever it returns becomes the new result so far.'
      ] },
      { type: 'trace', title: 'reduce as a loop you can see', v: { }, code: J`int answer = IntStream.of(3, 5, 2)
    .reduce(0, (acc, x) -> acc + x);
System.out.println(answer);`, steps: [
        { line: 1, note: 'The stream holds 3, 5, 2. Nothing has been combined yet.', vars: [['still to come', '3, 5, 2']] },
        { line: 2, note: 'Start with acc = 0, the first argument of reduce. The first element, 3, arrives as x. The lambda returns 0 + 3.', vars: [['acc', '0'], ['x', '3'], ['returns', '3'], ['still to come', '5, 2']] },
        { line: 2, note: 'The returned 3 becomes the new acc. Next element: 5.', vars: [['acc', '3'], ['x', '5'], ['returns', '8'], ['still to come', '2']] },
        { line: 2, note: 'acc = 8, x = 2.', vars: [['acc', '8'], ['x', '2'], ['returns', '10'], ['still to come', 'none']] },
        { line: 3, note: 'No elements left, so reduce returns the last result, 10.', vars: [['answer', '10']], out: '10' }
      ] },
      { type: 'p', html: '<b>Why must the start be 0 for a sum and 1 for a product?</b> Because the start must not change the answer: 0 + x is x, and 1 × x is x. That is what "identity" means. A useful consequence: if the stream is <i>empty</i>, reduce returns the identity itself, so the sum of nothing is 0.' },
      { type: 'predict', id: 'd9v2-p1', concept: 'reduce', v: { expr: true }, q: 'What does this return? Watch the starting value.', code: 'IntStream.range(1, 4).reduce(1, (x, y) -> x + y)', answer: '7', explain: 'The elements are 1, 2, 3 (range excludes 4) and the start is 1: 1 + 1 = 2, 2 + 2 = 4, 4 + 3 = 7. The start is added in like any other value, which is why a sum should start at 0. Your Lab 1 slides use this very example.' },
      { type: 'h', text: 'A full pipeline, traced' },
      { type: 'p', html: 'Trace the lecture\'s example: the first five primes below 20, squared and added.' },
      { type: 'code', lang: 'jshell', v: { use: ['prime'] }, code: J`jshell> IntStream.iterate(1, x -> x < 20, x -> x + 1).
   ...>     filter(x -> isPrime(x)).
   ...>     limit(5).
   ...>     map(x -> x * x).
   ...>     reduce(0, (x, y) -> x + y)
$.. ==> 208` },
      { type: 'table', head: ['Stage', 'Elements after it'], rows: [
        ['<code>iterate(1, x -&gt; x &lt; 20, x -&gt; x + 1)</code>', '1 2 3 4 5 6 7 8 9 10 11 … 19'],
        ['<code>filter(x -&gt; isPrime(x))</code>', '2 3 5 7 11 13 17 19'],
        ['<code>limit(5)</code>', '2 3 5 7 11'],
        ['<code>map(x -&gt; x * x)</code>', '4 9 25 49 121'],
        ['<code>reduce(0, (x, y) -&gt; x + y)</code>', '208']
      ] },
      { type: 'note', kind: 'tip', html: '<b>The stage table is your exam technique for streams.</b> One row per operation, writing the whole contents of the stream after it. It is to pipelines what the state table is to loops. Day 10 refines it for questions about the <i>order</i> of printing.' },
      { type: 'predict', id: 'd9v2-p2', concept: 'streams', v: { expr: true }, q: 'Draw the stage table, then give the result.', code: J`IntStream.rangeClosed(1, 8)
    .map(x -> x * 3)
    .filter(x -> x % 2 == 0)
    .map(x -> x / 6)
    .reduce(1, (x, y) -> x * y)`, answer: '24', explain: 'map: 3 6 9 12 15 18 21 24. filter keeps the even ones: 6 12 18 24. map: 1 2 3 4. product: 24.' },
      { type: 'mcq', id: 'd9v2-m2', concept: 'streams', v: { code: 'System.out.println(IntStream.rangeClosed(1,5).filter(x -> x > 3).map(x -> x * 2).sum() + " " + IntStream.rangeClosed(1,5).map(x -> x * 2).filter(x -> x > 3).sum());', out: '18 28' }, q: 'Does the order of filter and map matter? Compare on 1 to 5: <code>filter(x -&gt; x &gt; 3).map(x -&gt; x * 2)</code> and <code>map(x -&gt; x * 2).filter(x -&gt; x &gt; 3)</code>, each followed by <code>.sum()</code>.', options: ['Same result: 18', 'Same result: 28', '18 and 28', '28 and 18'], answer: 2, explain: 'First: keep 4, 5, then double: 8 + 10 = 18. Second: double first to 2 4 6 8 10, keep those over 3: 4 + 6 + 8 + 10 = 28. The test sees different values.' }
    ] },

    { title: 'Other terminal operations: match, count, forEach', mins: 30, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'table', head: ['Terminal', 'Returns', 'On the stream 2 4 7'], rows: [
        ['<code>sum()</code>', 'int', '13'],
        ['<code>count()</code>', '<b>long</b>', '3'],
        ['<code>max()</code>, <code>min()</code>', 'OptionalInt (Day 10)', 'OptionalInt[7]'],
        ['<code>anyMatch(p)</code>', 'boolean: does at least one pass?', '<code>x -&gt; x &gt; 5</code> gives true'],
        ['<code>allMatch(p)</code>', 'boolean: do all pass?', '<code>x -&gt; x % 2 == 0</code> gives false'],
        ['<code>noneMatch(p)</code>', 'boolean: do none pass?', '<code>x -&gt; x &gt; 9</code> gives true'],
        ['<code>forEach(c)</code>', 'nothing (void)', 'runs c on each element']
      ] },
      { type: 'note', kind: 'warn', html: '<code>count()</code> returns a <code>long</code>, so <code>int n = s.count();</code> fails with "possible lossy conversion from long to int". Either declare a long, cast with <code>(int)</code>, or count with <code>map(x -&gt; 1).sum()</code>, which gives an int. The 2425S2 paper has an MCQ (Q5) built on recognising several equivalent ways to count.' },
      { type: 'h', text: 'isPrime without a loop' },
      { type: 'steps', title: 'Translate isPrime from Day 4', steps: [
        { html: 'Recall the loop: try every x from 2 up to n − 1; if any divides n, answer false; if the loop finishes, answer true.' },
        { html: 'Say it without mentioning steps: "n is prime if it is greater than 1 and <b>none</b> of the numbers from 2 up to n − 1 divides it".' },
        { html: 'The numbers from 2 to n − 1 are <code>IntStream.range(2, n)</code>. "None of them divides n" is <code>noneMatch(x -&gt; n % x == 0)</code>.' },
        { html: 'Put it together. This is the lecture\'s version:', v: { post: 'IntStream.rangeClosed(0, 20).filter(x -> isPrime(x)).forEach(x -> System.out.print(x + " "))', out: '2 3 5 7 11 13 17 19' }, code: J`boolean isPrime(int n) {
    return n > 1 && IntStream.range(2, n)
        .noneMatch(x -> n % x == 0);
}` },
        { html: '<b>Check the edges.</b> n = 2: range(2, 2) is empty; none of nothing divides, so noneMatch is true: prime, correct. n = 1: <code>n &gt; 1</code> is false and && stops there. n = 9: 3 divides, so noneMatch is false.' },
        { html: '<b>Notice the lambda uses n</b>, which is not its own parameter. A lambda may read variables from the method around it. There is a restriction (they must never be reassigned), which Day 22 studies under the name closure.' },
        { html: '<b>The bug that cannot happen.</b> On Day 4 the classic error was returning true too early inside the loop. Here there is no "inside the loop" to get wrong.' }
      ] },
      { type: 'h', text: 'forEach is for effects only' },
      { type: 'p', html: '<code>forEach</code> takes a lambda that returns nothing, so its only possible use is a <g>side effect</g>, almost always printing at the very end. Do not use it to build a result. This tempting code does not compile:' },
      { type: 'code', v: { err: 'effectively final' }, code: J`int total = 0;
void bad() {
    int sum = 0;
    IntStream.rangeClosed(1, 3).forEach(x -> { sum = sum + x; });
}`, caption: 'Error: local variables referenced from a lambda expression must be final or effectively final. Use sum() or reduce instead.' },
      { type: 'mcq', id: 'd9v2-m3', concept: 'streams', v: { code: 'System.out.println(IntStream.empty().allMatch(x -> x > 100) + " " + IntStream.empty().anyMatch(x -> x > 100));', out: 'true false' }, q: 'On an <b>empty</b> stream, what do <code>allMatch(p)</code> and <code>anyMatch(p)</code> return?', options: ['true and false', 'false and false', 'true and true', 'Both throw an exception'], answer: 0, explain: '"All of nothing pass" is true, since there is no counterexample; "at least one passes" is false, since there is none at all. This is why isPrime(2) works.' }
    ] },

    { title: 'Worked examples: the Lab 1 problems', mins: 50, stages: ['Worked examples', 'Guided practice'], blocks: [
      { type: 'p', html: 'Your Lab 1 slides suggest three questions to ask before writing any pipeline. Use them every time:' },
      { type: 'list', ordered: true, items: [
        '<b>What do I need to stream over?</b> This decides the source. Often it is <i>indexes</i>, not the data itself.',
        '<b>What must happen to each element?</b> This decides the filters and maps.',
        '<b>What does the answer look like?</b> One number, a boolean, a String, another stream? This decides the terminal operation, or that there is none.'
      ] },
      { type: 'steps', title: 'Twin primes: all primes up to n that have a partner exactly 2 away', intro: 'For n = 20 the answer is 3 5 7 11 13 17 19 (19 pairs with 17; 2 has no partner).', steps: [
        { html: '<b>Stream over what?</b> Candidates 2 to n: <code>IntStream.rangeClosed(2, n)</code>.' },
        { html: '<b>What happens to each?</b> Keep x if x is prime <i>and</i> at least one of x − 2 and x + 2 is prime. That is two filters.' },
        { html: '<b>Answer?</b> The task asks for an IntStream, so there is <b>no terminal operation</b>: return the pipeline itself and let the caller finish it.' },
        { html: 'Code:', v: { use: ['prime'], post: 'twinPrimes(20).forEach(x -> System.out.print(x + " "))', out: '3 5 7 11 13 17 19' }, code: J`IntStream twinPrimes(int n) {
    return IntStream.rangeClosed(2, n)
        .filter(x -> isPrime(x))
        .filter(x -> isPrime(x - 2) || isPrime(x + 2));
}` },
        { html: '<b>Trace the edges.</b> x = 2: isPrime(0) false, isPrime(4) false, so dropped. x = 3: isPrime(1) false, isPrime(5) true, kept. Good.' },
        { html: '<b>Common mistake:</b> streaming pairs and flattening them, which lists 5 twice (it is in both (3, 5) and (5, 7)). Asking a yes/no question of each number avoids duplicates completely.' }
      ] },
      { type: 'steps', title: 'Reverse a String', intro: 'reverse("java") is "avaj". The lab asks you to stream the indexes in normal order: 0, 1, 2, …', steps: [
        { html: '<b>Stream over what?</b> The indexes 0 to length − 1: <code>IntStream.range(0, s.length())</code>. Remember this trick: when you need positions, stream the positions.' },
        { html: '<b>Each element?</b> Turn index i into the character at i, as text: <code>"" + s.charAt(i)</code>. An IntStream\'s map can only produce ints, so to produce Strings use <code>mapToObj</code> (more on Day 10).' },
        { html: '<b>Answer?</b> One String, so reduce. The identity for joining text is <code>""</code>. For a normal copy the rule would be <code>(acc, c) -&gt; acc + c</code>.' },
        { html: 'To reverse, put each new character <b>in front</b> of the result so far: <code>(acc, c) -&gt; c + acc</code>.' },
        { html: 'Code:', v: { post: 'reverse("java")', out: 'avaj' }, code: J`String reverse(String s) {
    return IntStream.range(0, s.length())
        .mapToObj(i -> "" + s.charAt(i))
        .reduce("", (acc, c) -> c + acc);
}` },
        { html: '<b>Trace:</b> "" → "j" → "aj" → "vaj" → "avaj". Compare with the recursive version from Day 5: the same idea of "last one first".' }
      ] },
      { type: 'steps', title: 'countRepeats: how many runs of repeated digits?', intro: 'For [0, 1, 1, 1, 2, 2, 3] the answer is 2: the run of 1s and the run of 2s. A run of three still counts once.', steps: [
        { html: '<b>First idea:</b> count positions where an element equals its neighbour. For the list above that finds (1,1), (1,1) and (2,2): 3, not 2. A long run is counted several times.' },
        { html: '<b>Better idea, using the lab\'s hint:</b> look at three consecutive digits. Count only the place where a run <b>starts</b>: x[i] equals x[i + 1], and x[i − 1] is different.' },
        { html: '<b>Edge:</b> a run starting at index 0 has no previous element. So the condition is "i is 0, or the previous differs". <code>||</code> short-circuits (Day 2), so <code>get(i - 1)</code> is never evaluated when i is 0.' },
        { html: '<b>Stream over what?</b> Indexes 0 to size − 2, because we look at i + 1: <code>IntStream.range(0, xs.size() - 1)</code>.' },
        { html: 'Code. Note <code>.equals</code>, not <code>==</code>: list elements are Integer objects.', v: { post: 'System.out.println(countRepeats(List.of(0, 1, 1, 1, 2, 2, 3)) + " " + countRepeats(List.of(5, 5, 5)) + " " + countRepeats(List.of(1, 2)) + " " + countRepeats(List.of()));', out: '2 1 0 0' }, code: J`long countRepeats(List<Integer> xs) {
    return IntStream.range(0, xs.size() - 1)
        .filter(i -> xs.get(i).equals(xs.get(i + 1)))
        .filter(i -> i == 0 || !xs.get(i).equals(xs.get(i - 1)))
        .count();
}` },
        { html: '<b>Test:</b> [5, 5, 5] gives 1, [1, 2] gives 0, and [] gives 0 because range(0, −1) is simply empty.' }
      ] },
      { type: 'exercise', id: 'd9v2-e3', level: 2, kind: 'Guided', concept: 'streams', v: { post: 'System.out.println(sumOdds(10) + " " + sumOdds(1));', out: '25 1' }, title: 'Loop to stream', prompt: 'Rewrite this as a single return with a pipeline.', code: J`int sumOdds(int n) {
    int s = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 2 == 1) {
            s = s + i;
        }
    }
    return s;
}`, hints: ['The loop header becomes the source.', 'The if inside the loop becomes a filter.', 'The accumulator becomes sum() or reduce.'], solution: J`int sumOdds(int n) {
    return IntStream.rangeClosed(1, n)
        .filter(i -> i % 2 == 1)
        .sum();
}`, explain: 'A reliable translation recipe: loop header → source; if → filter; calculation on the element → map; accumulator → reduce, sum or count.' }
    ] },

    { title: 'Practice set', mins: 50, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd9v2-e4', level: 2, kind: 'Tracing', concept: 'streams', v: { code: 'System.out.println(IntStream.rangeClosed(1,6).map(x -> x * x).filter(x -> x % 3 != 0).count()); System.out.println(IntStream.of(2,5,9).allMatch(x -> x > 2)); System.out.println(IntStream.range(0,5).reduce(10, (a, b) -> a - b)); System.out.println(IntStream.iterate(100, x -> x > 5, x -> x / 2).sum());', out: '4\nfalse\n0\n193' }, title: 'Four stage tables', prompt: 'Give each result with a stage table.<br>(a) <code>IntStream.rangeClosed(1, 6).map(x -&gt; x * x).filter(x -&gt; x % 3 != 0).count()</code><br>(b) <code>IntStream.of(2, 5, 9).allMatch(x -&gt; x &gt; 2)</code><br>(c) <code>IntStream.range(0, 5).reduce(10, (a, b) -&gt; a - b)</code><br>(d) <code>IntStream.iterate(100, x -&gt; x &gt; 5, x -&gt; x / 2).sum()</code>', hints: ['(c) the first parameter is the result so far, starting at 10.', '(d) list the elements first; integer division; stop when the test fails.'], solution: '(a) 1 4 9 16 25 36 -> 1 4 16 25 -> 4\n(b) 2 > 2 is false -> false\n(c) 10-0=10, 10-1=9, 9-2=7, 7-3=4, 4-4=0 -> 0\n(d) 100 50 25 12 6 (then 3 fails the test) -> 193', solLang: 'text' },
      { type: 'exercise', id: 'd9v2-e5', level: 2, kind: 'Debugging', concept: 'lambda', v: { post: 'System.out.println(evens(10) + " " + n + " " + fact(5));', out: '5 3 120' }, title: 'Three broken pipelines', prompt: 'Each has one error. Name it (compile error or logic error) and fix it.', code: J`int evens(int n) {
    return IntStream.rangeClosed(1, n).filter(x -> x % 2).map(x -> 1).sum();
}

int n = IntStream.of(4, 5, 6).count();

int fact(int k) {
    return IntStream.rangeClosed(1, k).reduce(0, (x, y) -> x * y);
}`, hints: ['What must a filter lambda return?', 'What type does count() return?', 'What is the identity for multiplication?'], solution: J`int evens(int n) {
    return IntStream.rangeClosed(1, n).filter(x -> x % 2 == 0).map(x -> 1).sum();
}   // compile error: int cannot be converted to boolean

int n = (int) IntStream.of(4, 5, 6).count();   // compile error: long to int

int fact(int k) {
    return IntStream.rangeClosed(1, k).reduce(1, (x, y) -> x * y);
}   // logic error: starting at 0 makes every product 0` },
      { type: 'exercise', id: 'd9v2-e6', level: 3, kind: 'Implementation', concept: 'streams', v: { post: 'System.out.println(sumSquaresOfMultiples(10, 3) + " " + isPerfect(28) + isPerfect(12) + " " + isPalindrome("racecar") + isPalindrome("java"));', out: '126 truefalse truefalse' }, title: 'Three methods, one return each', prompt: '(1) <code>int sumSquaresOfMultiples(int n, int k)</code>: the sum of the squares of the multiples of k from 1 to n; (10, 3) gives 9 + 36 + 81 = 126.<br>(2) <code>boolean isPerfect(int n)</code>: true if the proper divisors of n (those less than n) add up to n. 28 = 1 + 2 + 4 + 7 + 14 is perfect.<br>(3) <code>boolean isPalindrome(String s)</code>: compare character i with the one i places from the end, using a match operation.', hints: ['(2) Stream 1 to n − 1, keep the divisors, sum, then compare with ==.', '(3) Indexes 0 to length / 2. The mirror of i is s.length() - 1 - i.'], solution: J`int sumSquaresOfMultiples(int n, int k) {
    return IntStream.rangeClosed(1, n)
        .filter(x -> x % k == 0)
        .map(x -> x * x)
        .sum();
}

boolean isPerfect(int n) {
    return IntStream.range(1, n)
        .filter(d -> n % d == 0)
        .sum() == n;
}

boolean isPalindrome(String s) {
    return IntStream.range(0, s.length() / 2)
        .allMatch(i -> s.charAt(i) == s.charAt(s.length() - 1 - i));
}`, explain: 'In (3), only half the string needs checking, and an odd middle character is skipped because length / 2 rounds down. An empty string gives an empty stream, and allMatch on nothing is true.' },
      { type: 'exercise', id: 'd9v2-e7', level: 4, kind: 'Exam transfer', concept: 'reduce', v: { post: 'System.out.println(f(3) + " " + g(3) + " " + f(0) + " " + g(0));', out: '26 26 1 1' }, title: 'Loop and reduce (after 2425S2 Q1)', prompt: 'The paper gives a loop that starts from <code>int sum = 1;</code> and for x from 1 to n does <code>sum = (sum * x) + 2;</code>. (a) Write it as one stream with the two-argument reduce. (b) Work out n = 3 by hand both ways. (c) What does your version give for n = 0, and is that right? (d) The one-argument version, <code>reduce((s, x) -&gt; (s * x) + 2).orElse(1)</code>, starts from the first element instead of from 1. Try n = 3 on paper: is it equivalent?', hints: ['The starting value 1 is the first argument. The loop body is the lambda.', 'For (d), the first step has s = 1 (the first element) and x = 2, so the step for x = 1 is skipped.'], solution: J`int f(int n) {               // the loop
    int sum = 1;
    for (int x = 1; x <= n; x = x + 1) {
        sum = (sum * x) + 2;
    }
    return sum;
}

int g(int n) {               // (a) the stream
    return IntStream.rangeClosed(1, n)
        .reduce(1, (s, x) -> (s * x) + 2);
}
// (b) x=1: 1*1+2 = 3;  x=2: 3*2+2 = 8;  x=3: 8*3+2 = 26
// (c) n = 0: empty stream, so the identity 1 is returned, matching the loop
// (d) not equivalent: it begins with s = 1, x = 2, giving 4, then 4*3+2 = 14`, explain: 'The lesson from (d): the one-argument reduce uses the first element as its start, so it only matches when that element behaves like the start value.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> Streams appear in every one of the past papers you uploaded, in two forms. MCQs ask which pipelines are equivalent, or what one returns: the stage table answers these. Structured questions ask you to write a method as a single <code>return</code> with a pipeline: the three Lab 1 questions (stream over what, do what to each, what is the answer) get you started when your mind goes blank.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Pipeline = source, any number of intermediate operations, one terminal operation. No terminal, no result.',
        'A lambda is an unnamed function: inputs <code>-&gt;</code> output. You write it; the library calls it once per element.',
        'filter keeps, map transforms, reduce combines. Order matters.',
        'reduce(identity, (resultSoFar, next) -&gt; …) is a loop\'s starting value and update rule.',
        'Loop to stream: header → source, if → filter, calculation → map, accumulator → reduce.',
        'When you need neighbours or positions, stream the indexes.'
      ] },
      { type: 'h', text: 'Common traps' },
      { type: 'list', items: [
        'range excludes the end; rangeClosed includes it.',
        'count() is a long.',
        'A stream can be used only once.',
        'x -&gt; { x + 1 } is not legal: braces need return and a semicolon.'
      ] },
      { type: 'mcq', id: 'd9v2-m4', concept: 'streams', q: 'Which loop does <code>IntStream.range(0, n).filter(i -&gt; i % 3 == 0).map(i -&gt; i * i).sum()</code> replace?', options: ['One that adds i squared for every i from 0 to n', 'One that adds i squared for every multiple of 3 from 0 to n − 1', 'One that multiplies the multiples of 3', 'One that adds every third square starting from n'], answer: 1, explain: 'Source 0 to n − 1, if (i % 3 == 0), then add i * i.' },
      { type: 'mcq', id: 'd9v2-m5', concept: 'lambda', q: 'Which will <b>not</b> compile?', v: { code: 'IntStream.of(1).map(x -> { x + 1; }).sum()', err: 'not a statement' }, options: ['<code>IntStream.of(1).map(x -&gt; x + 1).sum()</code>', '<code>IntStream.of(1).map(y -&gt; { return y + 1; }).sum()</code>', '<code>IntStream.of(1).map(x -&gt; { x + 1; }).sum()</code>', '<code>IntStream.of(1).map((x) -&gt; x + 1).sum()</code>'], answer: 2, explain: 'With braces you must write return. javac also objects that x + 1; is "not a statement".' },
      { type: 'checklist', id: 'd9v2-mastery', title: 'Mastery checkpoint', items: ['I wrote summation, isPrime and twinPrimes as single pipelines from memory', 'I can write lambdas with zero, one and two parameters', 'I traced a filter–map–reduce pipeline with a stage table', 'I solved reverse and countRepeats without looking'] },
      { type: 'p', html: 'Next: <a href="#/day/10">Day 10: flatMap, laziness and infinite streams</a>.' }
    ] }
  ]
}); })();
