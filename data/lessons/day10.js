(() => { const J = String.raw; registerLesson(10, {
  lib: { prime: J`boolean isPrime(int n) { return n > 1 && IntStream.range(2, n).noneMatch(x -> n % x == 0); }`, pair: 'record IntPair(int fst, int snd) {}' },
  sections: [
    { title: 'Two families of stream: IntStream and Stream<T>', mins: 35, stages: ['Motivation', 'Technical', 'Contrast'], blocks: [
      { type: 'recall', day: 9, sec: 2, html: 'A pipeline is source → intermediate operations → one terminal operation. Everything yesterday flowed through <code>IntStream</code>, a stream of ints.' },
      { type: 'p', html: 'Real problems are about more than ints: names, points, pairs. Java therefore has two families. <code>IntStream</code> is a <b>primitive stream</b>: its elements are ints, nothing else. <code>Stream&lt;T&gt;</code> is a <b>generic stream</b>: its elements are objects of whatever type you put between the angle brackets, such as <code>Stream&lt;String&gt;</code> or <code>Stream&lt;Point&gt;</code>. You met the brackets on Day 5 in <code>List&lt;Integer&gt;</code>: read <code>Stream&lt;String&gt;</code> as "stream of Strings". Day 16 explains the T properly.' },
      { type: 'p', html: 'Why two? Speed and convenience. Primitive ints need no objects, and it makes sense to <code>sum()</code> ints but not Strings. The price is that you must cross from one family to the other explicitly, and forgetting to is the most common compile error of this topic.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="boxed and mapToObj convert IntStream into Stream; mapToInt converts Stream into IntStream; map stays in the same family"><defs><marker id="d10a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><rect class="box" x="60" y="20" width="220" height="56" rx="10"/><text x="170" y="43" text-anchor="middle" font-size="15" font-weight="700">IntStream</text><text x="170" y="63" text-anchor="middle" font-size="12">ints; has sum()</text><rect class="box" x="60" y="174" width="220" height="56" rx="10"/><text x="170" y="197" text-anchor="middle" font-size="15" font-weight="700">Stream&lt;T&gt;</text><text x="170" y="217" text-anchor="middle" font-size="12">objects; has toList()</text><path class="arrow" d="M120 76V172" marker-end="url(#d10a)"/><path class="arrow" d="M220 174V78" marker-end="url(#d10a)"/><text x="112" y="112" text-anchor="end" font-size="12.5" font-weight="700">boxed()</text><text x="112" y="132" text-anchor="end" font-size="12.5" font-weight="700">mapToObj(f)</text><text x="228" y="122" font-size="12.5" font-weight="700">mapToInt(f)</text></svg>', caption: 'map stays in the same family. To change family you need one of the three named conversions.' },
      { type: 'code', lang: 'jshell', code: J`jshell> IntStream.rangeClosed(1, 5).mapToObj(x -> "<" + x + ">").reduce("", (x, y) -> x + y)
$.. ==> "<1><2><3><4><5>"
jshell> IntStream.rangeClosed(1, 5).boxed().toList()
$.. ==> [1, 2, 3, 4, 5]
jshell> List.of("ant", "bee", "wasp").stream().mapToInt(s -> s.length()).sum()
$.. ==> 10
jshell> List.of("ant", "bee", "wasp").stream().map(s -> s.toUpperCase()).toList()
$.. ==> [ANT, BEE, WASP]` },
      { type: 'table', head: ['Conversion', 'From → to', 'When'], rows: [
        ['<code>boxed()</code>', 'IntStream → Stream&lt;Integer&gt;', 'Same numbers, but you need objects, for example for toList()'],
        ['<code>mapToObj(f)</code>', 'IntStream → Stream&lt;whatever f returns&gt;', 'Turn each int into a String, a pair, a Point…'],
        ['<code>mapToInt(f)</code>', 'Stream&lt;T&gt; → IntStream', 'Get one int from each object, often followed by sum()']
      ] },
      { type: 'p', html: '<b>Boxed</b> means "put in a box". An <code>int</code> is a bare value; an <code>Integer</code> is an object holding that value. The conversion is called <g t="boxing">boxing</g>, and generic types need it because the angle brackets accept only object types: <code>Stream&lt;int&gt;</code> does not exist.' },
      { type: 'h', text: 'The error messages, decoded' },
      { type: 'code', v: { err: ['bad return type in lambda', 'cannot find symbol'] }, code: J`IntStream.range(0, 3).map(i -> "a" + i);     // String cannot be converted to int
IntStream.range(0, 3).toList();               // cannot find symbol: method toList()`, caption: 'First line: IntStream\'s map must produce ints; use mapToObj. Second: toList exists only on Stream<T>; call boxed() first.' },
      { type: 'mcq', id: 'd10v2-m1', concept: 'streams', v: { code: 'System.out.println(IntStream.of(1, 2).mapToObj(i -> i * 1.5).toList())', out: '[1.5, 3.0]' }, q: 'You have an IntStream of ids and need a <code>List&lt;String&gt;</code> such as [id1, id2]. Which works?', options: ['<code>ids.map(i -&gt; "id" + i).toList()</code>', '<code>ids.boxed().toList()</code>', '<code>ids.mapToObj(i -&gt; "id" + i).toList()</code>', '<code>ids.mapToInt(i -&gt; "id" + i).toList()</code>'], answer: 2, explain: 'Each int must become an object (a String), so mapToObj. boxed() would leave you with a list of Integers.' }
    ] },

    { title: 'flatMap: when one element becomes many', mins: 45, stages: ['Motivation', 'Intuition', 'Execution walkthrough', 'Worked examples'], blocks: [
      { type: 'p', html: '<b>The problem.</b> <code>map</code> turns one element into exactly one element. A loop inside a loop produces <i>several</i> results for each outer value. Lecture 2 uses this example: for i from 1 to 3, print i exactly i times.' },
      { type: 'code', v: { out: '1\n2\n2\n3\n3\n3' }, code: J`for (int i = 1; i <= 3; i++) {
    for (int j = 0; j < i; j++) {
        System.out.println(i);
    }
}` },
      { type: 'p', html: 'Try map first. For x we want x copies of x, which is itself a small stream: <code>IntStream.range(0, x).map(y -&gt; x)</code>. (The inner map ignores y; it only uses the range to repeat x times.) But mapping each x to a stream gives a <i>stream of streams</i>: {1}, {2, 2}, {3, 3, 3}, three boxes rather than six numbers.' },
      { type: 'p', html: '<g>flatMap</g> does the map, then <b>flattens</b>: it tips the contents of each little stream, in order, into one long stream.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Elements 1, 2 and 3 each become a small stream, which flatMap joins into 1 2 2 3 3 3"><g font-size="14" font-weight="700" text-anchor="middle"><text x="60" y="24">1</text><text x="150" y="24">2</text><text x="265" y="24">3</text><text x="60" y="92">1</text><text x="150" y="92">2  2</text><text x="265" y="92">3  3  3</text><text x="170" y="180">1  2  2  3  3  3</text></g><rect class="box" style="fill:none" x="30" y="68" width="60" height="38" rx="9"/><rect class="box" style="fill:none" x="112" y="68" width="76" height="38" rx="9"/><rect class="box" style="fill:none" x="212" y="68" width="106" height="38" rx="9"/><path class="arrow" d="M60 32V64"/><path class="arrow" d="M150 32V64"/><path class="arrow" d="M265 32V64"/><path class="arrow" d="M60 108L120 156"/><path class="arrow" d="M150 108L165 156"/><path class="arrow" d="M265 108L215 156"/><text x="10" y="52" font-size="11">map</text><text x="10" y="140" font-size="11">flatten</text></svg>', caption: 'flatMap = map each element to a stream, then join the streams end to end.' },
      { type: 'code', lang: 'jshell', code: J`jshell> IntStream.rangeClosed(1, 3).
   ...>     flatMap(x -> IntStream.range(0, x).map(y -> x)).
   ...>     boxed().toList()
$.. ==> [1, 2, 2, 3, 3, 3]` },
      { type: 'p', html: '<b>How to recognise a flatMap problem:</b> the lambda you want to write returns a stream (or a list you can stream). map would leave you with nesting, so use flatMap. A little stream may also be <i>empty</i>, in which case that element disappears.' },
      { type: 'steps', title: 'Recitation 1: the "dot product" of an interval', intro: 'dot(1, 3) should give every product i × j with i and j from 1 to 3: 1 2 3 2 4 6 3 6 9.', steps: [
        { html: 'Write the loops first if it helps: for each i from a to b, for each j from a to b, produce i * j.' },
        { html: '<b>Outer loop → outer source:</b> <code>IntStream.rangeClosed(a, b)</code>.' },
        { html: '<b>Inner loop, for one fixed i:</b> <code>IntStream.rangeClosed(a, b).map(j -&gt; i * j)</code>. For i = 2 this is 2 4 6.' },
        { html: 'The inner part is a stream, and there is one for each i, so join them with flatMap:', v: { post: 'dot(1, 3).forEach(x -> System.out.print(x + " "))', out: '1 2 3 2 4 6 3 6 9' }, code: J`IntStream dot(int a, int b) {
    return IntStream.rangeClosed(a, b)
        .flatMap(i -> IntStream.rangeClosed(a, b)
            .map(j -> i * j));
}` },
        { html: '<b>Look at the brackets.</b> The <code>.map(j -&gt; …)</code> is <i>inside</i> flatMap\'s brackets, because it needs i. If you close the bracket too early and write <code>.flatMap(i -&gt; rangeClosed(a, b)).map(j -&gt; i * j)</code>, i is out of scope and you get "cannot find symbol". Indenting the inner pipeline deeper makes this visible.' }
      ] },
      { type: 'steps', title: 'Recitation 1: pairs instead of products', intro: 'product(1, 3) should give all nine IntPair objects. IntPair is a record: record IntPair(int fst, int snd) {}.', steps: [
        { html: 'Same structure, but the inner lambda now creates an object, so the inner stream needs <code>mapToObj(j -&gt; new IntPair(i, j))</code>.' },
        { html: 'Now a family problem: the inner streams are <code>Stream&lt;IntPair&gt;</code>, but <code>IntStream.flatMap</code> may only return IntStreams. The compiler rejects it.' },
        { html: 'Fix: move the <i>outer</i> stream to the generic family first, with <code>boxed()</code>. Stream&lt;Integer&gt;\'s flatMap may return a stream of anything.', v: { use: ['pair'], post: 'System.out.println(product(1, 2).toList())', out: '[IntPair[fst=1, snd=1], IntPair[fst=1, snd=2], IntPair[fst=2, snd=1], IntPair[fst=2, snd=2]]' }, code: J`Stream<IntPair> product(int a, int b) {
    return IntStream.rangeClosed(a, b)
        .boxed()
        .flatMap(i -> IntStream.rangeClosed(a, b)
            .mapToObj(j -> new IntPair(i, j)));
}` },
        { html: '<b>Rule to remember:</b> if a flatMap starts from an IntStream and must end with objects, call <code>boxed()</code> before flatMap.' }
      ] },
      { type: 'exercise', id: 'd10v2-e1', level: 2, kind: 'Guided', concept: 'streams', v: { use: ['pair'], post: 'System.out.println(pairs(3).toList())', out: '[IntPair[fst=1, snd=2], IntPair[fst=1, snd=3], IntPair[fst=2, snd=3]]' }, title: 'Only ordered pairs', prompt: 'Write <code>Stream&lt;IntPair&gt; pairs(int n)</code> giving all pairs (i, j) with 1 ≤ i &lt; j ≤ n. For n = 3: (1,2), (1,3), (2,3).', hints: ['As loops: for i from 1 to n, for j from i + 1 to n.', 'The inner range may depend on i. For i = n it is empty, which is fine.'], solution: J`Stream<IntPair> pairs(int n) {
    return IntStream.rangeClosed(1, n)
        .boxed()
        .flatMap(i -> IntStream.rangeClosed(i + 1, n)
            .mapToObj(j -> new IntPair(i, j)));
}` },
      { type: 'predict', id: 'd10v2-p1', concept: 'streams', v: { }, q: 'What is printed?', code: J`System.out.println(
    Stream.of(List.of(1, 2), List.<Integer>of(), List.of(3))
        .flatMap(xs -> xs.stream())
        .map(x -> x * 10)
        .toList());`, answer: '[10, 20, 30]', explain: 'Three lists are flattened into 1, 2, 3; the empty list contributes nothing. Then each is multiplied by 10.' }
    ] },

    { title: 'Laziness: nothing happens until it must', mins: 50, stages: ['Intuition', 'Execution walkthrough', 'Exam application'], blocks: [
      { type: 'p', html: 'Yesterday\'s stage table imagined each operation finishing before the next begins. That gives the right <i>answer</i>, but it is not what actually happens, and the difference is visible the moment a lambda prints something.' },
      { type: 'p', html: 'Two facts, both from Lecture 2:' },
      { type: 'list', ordered: true, items: [
        '<b>Sources and intermediate operations are lazy.</b> Calling <code>map</code> or <code>filter</code> only records what to do. No element is touched. This is <g>lazy evaluation</g>.',
        '<b>The terminal operation is eager.</b> It starts asking for elements, <b>one at a time</b>, and each element travels through the whole pipeline before the next one starts.'
      ] },
      { type: 'p', html: '<b>Analogy:</b> a restaurant kitchen. The recipe on the wall (the intermediate operations) cooks nothing. When an order arrives (the terminal operation), the cook makes <i>one</i> plate from start to finish, then the next. The cook does not chop vegetables for every possible customer first.' },
      { type: 'p', html: 'To watch it, use <code>peek</code>, an intermediate operation that runs a lambda on each passing element without changing it. It exists for observing.' },
      { type: 'trace', title: 'Follow each element down the pipe', code: J`int r = IntStream.rangeClosed(1, 3)
    .peek(x -> System.out.println("source " + x))
    .filter(x -> x % 2 == 1)
    .peek(x -> System.out.println("passed " + x))
    .map(x -> x * 10)
    .sum();
System.out.println(r);`, steps: [
        { line: 1, note: 'The pipeline is assembled from lines 1 to 5. Nothing prints. Then <code>sum()</code> on line 6 asks for the first element.' },
        { line: 2, note: 'Element 1 leaves the source.', vars: [['element', '1'], ['sum so far', '0']], out: 'source 1' },
        { line: 4, note: '1 is odd, so it passes the filter.', vars: [['element', '1'], ['sum so far', '0']], out: 'source 1\npassed 1' },
        { line: 6, note: 'It becomes 10 and reaches sum. Only now does sum ask for the next element.', vars: [['element', '10'], ['sum so far', '10']], out: 'source 1\npassed 1' },
        { line: 2, note: 'Element 2 leaves the source.', vars: [['element', '2'], ['sum so far', '10']], out: 'source 1\npassed 1\nsource 2' },
        { line: 3, note: '2 is even: the filter drops it. It never reaches the second peek. The next element is requested.', vars: [['element', 'dropped'], ['sum so far', '10']], out: 'source 1\npassed 1\nsource 2' },
        { line: 4, note: 'Element 3 prints "source 3", passes, prints "passed 3".', vars: [['element', '3'], ['sum so far', '10']], out: 'source 1\npassed 1\nsource 2\nsource 3\npassed 3' },
        { line: 7, note: '30 is added. The source is exhausted, so sum returns 40.', vars: [['r', '40']], out: 'source 1\npassed 1\nsource 2\nsource 3\npassed 3\n40' }
      ] },
      { type: 'p', html: 'The wrong expectation is "source 1, source 2, source 3, passed 1, passed 3". Elements do not move in groups; they go down one by one.' },
      { type: 'h', text: 'The lecture\'s example' },
      { type: 'p', html: 'Cover the output below and predict it line by line.' },
      { type: 'predict', id: 'd10v2-p2', concept: 'lazy', rows: 12, q: 'What is printed?', code: J`int r = IntStream.iterate(1, x -> x + 1)
    .peek(x -> System.out.println("iter: " + x))
    .limit(3)
    .peek(x -> System.out.println("limit: " + x))
    .filter(x -> x % 2 == 0)
    .peek(x -> System.out.println("filter: " + x))
    .reduce(0, (x, y) -> x + y);
System.out.println(r);`, answer: 'iter: 1\nlimit: 1\niter: 2\nlimit: 2\nfilter: 2\niter: 3\nlimit: 3\n2', explain: 'Each number goes all the way down before the next is generated. 1 and 3 stop at the filter. There is no "iter: 4": after three elements limit says "enough", so the infinite source is never asked again. (The lecture\'s version uses limit(5) and also prints inside reduce.)' },
      { type: 'h', text: 'Short-circuiting: stopping early' },
      { type: 'p', html: 'Some operations can finish without seeing every element: <code>limit</code>, <code>takeWhile</code>, <code>findFirst</code>, <code>anyMatch</code>, <code>allMatch</code>, <code>noneMatch</code>. As soon as the answer is known, no more elements are pulled.' },
      { type: 'predict', id: 'd10v2-p3', concept: 'lazy', rows: 5, q: 'What is printed?', code: J`boolean b = Stream.of("ant", "bumblebee", "cat", "dragonfly")
    .peek(s -> System.out.println("check " + s))
    .anyMatch(s -> s.length() > 5);
System.out.println(b);`, answer: 'check ant\ncheck bumblebee\ntrue', explain: 'anyMatch has its answer at "bumblebee". "cat" and "dragonfly" are never looked at.' },
      { type: 'mcq', id: 'd10v2-m2', concept: 'lazy', v: { code: 'IntStream s = IntStream.rangeClosed(1, 3).peek(x -> System.out.println(x)).map(x -> x * 2);', out: '' }, q: 'What does this print? <code>IntStream s = IntStream.rangeClosed(1, 3).peek(x -&gt; System.out.println(x)).map(x -&gt; x * 2);</code>', options: ['1 2 3 on separate lines', '2 4 6 on separate lines', 'Nothing', '1 only'], answer: 2, explain: 'There is no terminal operation, so nothing is ever pulled through.' },
      { type: 'note', kind: 'exam', html: 'Laziness is a theme that returns three times: here, in the <code>Lazy</code> class (Day 21) and in the course\'s own infinite list (Day 26). The question is always the same: <b>who asks for a value, and when?</b> If nobody has asked, nothing has been computed and nothing printed.' }
    ] },

    { title: 'Infinite streams', mins: 40, stages: ['Technical', 'Worked examples'], blocks: [
      { type: 'p', html: 'Laziness makes something possible that a list can never do: a stream with no end. It is not an infinite amount of data; it is a <i>rule</i> for producing the next element, used only as often as someone asks.' },
      { type: 'table', head: ['Source', 'Produces', 'Lambda'], rows: [
        ['<code>IntStream.iterate(1, x -&gt; x + 1)</code>', '1, 2, 3, … forever', 'from the current element, make the next one'],
        ['<code>IntStream.iterate(1, x -&gt; x &lt; 100, x -&gt; x * 2)</code>', '1 2 4 … 64, then stops', 'middle argument: keep going while'],
        ['<code>IntStream.generate(() -&gt; 7)</code>', '7, 7, 7, … forever', 'no input; called afresh each time']
      ] },
      { type: 'p', html: 'The first argument of iterate is the <b>seed</b>. The stream is seed, f(seed), f(f(seed)), and so on. Something downstream must stop it:' },
      { type: 'table', head: ['Stopper', 'Meaning', 'On 1, 2, 3, …'], rows: [
        ['<code>limit(4)</code>', 'at most 4 elements', '1 2 3 4'],
        ['<code>takeWhile(x -&gt; x * x &lt; 20)</code>', 'keep taking until the first failure, then stop for good', '1 2 3 4'],
        ['<code>findFirst()</code>', 'one element', 'the first'],
        ['<code>anyMatch(p)</code>', 'until p is true once', '']
      ] },
      { type: 'note', kind: 'warn', html: '<b>filter is not a stopper.</b> <code>IntStream.iterate(1, x -&gt; x + 1).filter(x -&gt; x &lt; 5).sum()</code> does not stop at 4: filter keeps checking 5, 6, 7, … for ever in case a smaller number appears. Use takeWhile when you mean "stop". In JShell, press Ctrl+C to escape an endless pipeline.' },
      { type: 'code', lang: 'jshell', v: { use: ['prime'] }, code: J`jshell> IntStream.iterate(1, x -> x + 1).filter(x -> isPrime(x)).limit(10).boxed().toList()
$.. ==> [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
jshell> IntStream.iterate(1, x -> x + 1).takeWhile(x -> x * x < 20).boxed().toList()
$.. ==> [1, 2, 3, 4]`, caption: '"The first 10 primes": no need to guess how far to search' },
      { type: 'h', text: 'Where limit goes changes the meaning' },
      { type: 'predict', id: 'd10v2-p4', concept: 'streams', v: { use: ['prime'] }, rows: 2, q: 'What are the two lines?', code: J`System.out.println(IntStream.iterate(1, x -> x + 1)
    .filter(x -> isPrime(x)).limit(5).sum());
System.out.println(IntStream.iterate(1, x -> x + 1)
    .limit(5).filter(x -> isPrime(x)).sum());`, answer: '28\n10', explain: 'First: the first five primes, 2 + 3 + 5 + 7 + 11 = 28. Second: the primes among the first five numbers, 2 + 3 + 5 = 10.' },
      { type: 'steps', title: 'Fibonacci with a pair (Recitation 1)', intro: 'Wanted: 1, 1, 2, 3, 5, 8, 13, … Each number is the sum of the previous two.', steps: [
        { html: '<b>The obstacle.</b> iterate\'s lambda sees only the <i>current</i> element, but Fibonacci needs the last <b>two</b>.' },
        { html: '<b>The trick.</b> Make each element carry everything needed to compute the next: a pair (current, next). Start at (1, 1).' },
        { html: '<b>The step.</b> From (a, b), move forward one place: the new current is b, the new next is a + b. So <code>pr -&gt; new IntPair(pr.snd(), pr.fst() + pr.snd())</code>.' },
        { html: 'By hand: (1,1) → (1,2) → (2,3) → (3,5) → (5,8). The first components read 1 1 2 3 5: exactly the sequence.' },
        { html: 'Then map each pair to its first component and limit:', v: { use: ['pair'], post: 'fibonacci(10).toList()', out: '[1, 1, 2, 3, 5, 8, 13, 21, 34, 55]' }, code: J`Stream<Integer> fibonacci(int n) {
    return Stream.iterate(new IntPair(1, 1),
            pr -> new IntPair(pr.snd(), pr.fst() + pr.snd()))
        .map(pr -> pr.fst())
        .limit(n);
}` },
        { html: '<b>Why this matters beyond Fibonacci.</b> "Put the whole state in the element" is the general technique for any iterate problem. 2425S2 Q22 is solved the same way: each element holds the item just chosen <i>and</i> the bags that are left.' }
      ] },
      { type: 'exercise', id: 'd10v2-e2', level: 3, kind: 'Implementation', concept: 'streams', v: { use: ['pair'], post: 'System.out.println(collatz(6).boxed().toList()); System.out.println(triangular(6).toList());', out: '[6, 3, 10, 5, 16, 8, 4, 2, 1]\n[1, 3, 6, 10, 15, 21]' }, title: 'Two iterate problems', prompt: '(1) The Collatz sequence from n: if a number is even, halve it; otherwise triple it and add 1. Write <code>IntStream collatz(int n)</code> that includes the final 1 and then stops. collatz(6): 6 3 10 5 16 8 4 2 1.<br>(2) The triangular numbers 1, 3, 6, 10, … (add 2, then 3, then 4…). Write <code>Stream&lt;Integer&gt; triangular(int n)</code> for the first n, using iterate with a pair.', hints: ['(1) takeWhile(x -&gt; x != 1) would lose the 1 at the end. One fix: <code>IntStream.concat(a, b)</code> joins two streams.', '(2) Let the pair hold (current total, which number was added last).', '(2) From (t, k), the next pair is (t + k + 1, k + 1). Start at (1, 1).'], solution: J`IntStream collatz(int n) {
    return IntStream.concat(
        IntStream.iterate(n, x -> x % 2 == 0 ? x / 2 : 3 * x + 1)
            .takeWhile(x -> x != 1),
        IntStream.of(1));
}

Stream<Integer> triangular(int n) {
    return Stream.iterate(new IntPair(1, 1),
            p -> new IntPair(p.fst() + p.snd() + 1, p.snd() + 1))
        .map(p -> p.fst())
        .limit(n);
}` }
    ] },

    { title: 'When there may be no answer: Optional results', mins: 35, stages: ['Motivation', 'Technical', 'Worked examples'], blocks: [
      { type: 'p', html: 'What should "the first prime between 115 and 125" return, when there is none? −1? 0? Crash? Every special value is a trap: a caller may forget to check it and quietly use −1 as if it were a prime. Java\'s answer is to return a <i>box that may be empty</i>: an <g>Optional</g>. The type itself warns the caller that there may be nothing inside.' },
      { type: 'table', head: ['Terminal operation', 'On IntStream', 'On Stream&lt;T&gt;'], rows: [
        ['<code>findFirst()</code>', 'OptionalInt', 'Optional&lt;T&gt;'],
        ['<code>max()</code>, <code>min()</code>', 'OptionalInt', 'Optional&lt;T&gt;, and they need a comparator (Day 16)'],
        ['<code>reduce((x, y) -&gt; …)</code>, one argument', 'OptionalInt', 'Optional&lt;T&gt;']
      ] },
      { type: 'p', html: 'All three could face an empty stream, and there is no sensible default. (The two-argument reduce <i>does</i> have a default, the identity, so it returns a plain value.)' },
      { type: 'code', v: { use: ['prime'], post: 'System.out.println(findFirstPrime(110, 120) + " " + findFirstPrime(115, 125));', out: '113 -1' }, code: J`int findFirstPrime(int a, int b) {
    return IntStream.rangeClosed(a, b)
        .filter(x -> isPrime(x))
        .findFirst()          // OptionalInt: perhaps empty
        .orElse(-1);          // open the box, or use -1 if empty
}` },
      { type: 'p', html: 'For now you need three things you can do with an Optional. Day 20 is devoted to the rest.' },
      { type: 'table', head: ['Call', 'If it holds v', 'If empty'], rows: [
        ['<code>.orElse(d)</code>', 'v', 'd'],
        ['<code>.map(f)</code>', 'a box holding f(v)', 'still empty; f is not called'],
        ['<code>.ifPresent(c)</code>', 'runs c on v', 'does nothing']
      ] },
      { type: 'code', lang: 'jshell', v: { use: ['prime'] }, code: J`jshell> Stream.of("kiwi", "fig", "plum").filter(s -> s.length() == 3).findFirst()
$.. ==> Optional[fig]
jshell> Stream.of("kiwi", "fig", "plum").filter(s -> s.length() == 9).findFirst()
$.. ==> Optional.empty
jshell> Stream.of("kiwi", "fig", "plum").filter(s -> s.length() == 3).findFirst().map(s -> s.toUpperCase()).orElse("none")
$.. ==> "FIG"
jshell> Stream.of("kiwi", "fig", "plum").filter(s -> s.length() == 9).findFirst().map(s -> s.toUpperCase()).orElse("none")
$.. ==> "none"`, caption: 'The last two lines are the same code. No if statement is needed to handle "nothing found".' },
      { type: 'mcq', id: 'd10v2-m3', concept: 'optional', v: { code: 'System.out.println(IntStream.empty().sum() + " " + IntStream.empty().max());', out: '0 OptionalInt.empty' }, q: 'Why does <code>sum()</code> return a plain int while <code>max()</code> returns an OptionalInt?', options: ['sum is faster', 'The sum of nothing is sensibly 0, but the maximum of nothing does not exist', 'max might overflow', 'It is a historical accident'], answer: 1, explain: 'Addition has an identity (0). There is no largest int among no ints.' },
      { type: 'exercise', id: 'd10v2-e3', level: 2, kind: 'Implementation', concept: 'optional', v: { post: 'System.out.println(firstLong(List.of("to", "tree", "elephant"), 3) + " " + firstLong(List.of("to"), 3));', out: 'TREE NONE' }, title: 'First long word', prompt: 'Write <code>String firstLong(List&lt;String&gt; words, int k)</code>: the first word longer than k characters, in upper case, or "NONE". One return statement.', hints: ['stream, filter, findFirst, then two Optional operations.'], solution: J`String firstLong(List<String> words, int k) {
    return words.stream()
        .filter(w -> w.length() > k)
        .findFirst()
        .map(w -> w.toUpperCase())
        .orElse("NONE");
}`, explain: 'It also works to put the map before findFirst. Notice that map exists on both Stream and Optional with the same meaning: apply this function to whatever is inside.' }
    ] },

    { title: 'Practice set', mins: 55, stages: ['Independent practice'], blocks: [
      { type: 'steps', title: 'Recitation 1: omega numbers', intro: 'The omega number of n is how many different prime factors n has. omega(10) should stream 0 1 1 1 1 2 1 1 1 2. (6 = 2 × 3 has two; 8 = 2 × 2 × 2 has one.)', steps: [
        { html: '<b>Break it into small methods</b>, each one pipeline. This is how the recitation guide does it, and it is how you should attack any stream question that looks too big.' },
        { html: 'Factors of n: the numbers from 1 to n that divide it.', code: 'IntStream factors(int n) {\n    return IntStream.rangeClosed(1, n).filter(x -> n % x == 0);\n}' },
        { html: 'Prime factors: keep the prime ones. Because isPrime(1) is false, 1 disappears.', code: 'IntStream primeFactors(int n) {\n    return factors(n).filter(x -> isPrime(x));\n}' },
        { html: 'Count them, as an int: <code>(int) primeFactors(n).count()</code>, or the guide\'s <code>reduce(0, (x, y) -&gt; x + 1)</code>. In that reduce, the second parameter is ignored: each element simply adds one.' },
        { html: 'Finally, map each number from 1 to n to its count:', v: { use: ['prime'], pre: 'IntStream primeFactors(int n) { return IntStream.rangeClosed(1, n).filter(x -> n % x == 0).filter(x -> isPrime(x)); }', post: 'omega(10).forEach(x -> System.out.print(x + " "))', out: '0 1 1 1 1 2 1 1 1 2' }, code: J`IntStream omega(int n) {
    return IntStream.rangeClosed(1, n)
        .map(x -> primeFactors(x).reduce(0, (acc, y) -> acc + 1));
}` },
        { html: '<b>A trap from the guide\'s reduce:</b> swapping the two parameters\' roles, <code>(acc, y) -&gt; y + 1</code>, gives "last prime factor + 1", not a count. The first parameter is always the running result.' }
      ] },
      { type: 'exercise', id: 'd10v2-e4', level: 2, kind: 'Debugging', concept: 'streams', v: { use: ['pair'], post: 'System.out.println(sq + " " + ps.toList().size() + " " + big);', out: '[1, 4, 9] 4 5' }, title: 'Three family errors', prompt: 'Explain each compile error and fix it.', code: J`List<Integer> sq = IntStream.rangeClosed(1, 3).map(x -> x * x).toList();

Stream<IntPair> ps = IntStream.of(1, 2)
    .flatMap(i -> IntStream.of(1, 2).mapToObj(j -> new IntPair(i, j)));

int big = IntStream.of(3, 5, 4).max();`, hints: ['toList belongs to which family?', 'What type may IntStream\'s flatMap lambda return?', 'What does max return, and why?'], solution: J`List<Integer> sq = IntStream.rangeClosed(1, 3).map(x -> x * x).boxed().toList();

Stream<IntPair> ps = IntStream.of(1, 2).boxed()
    .flatMap(i -> IntStream.of(1, 2).mapToObj(j -> new IntPair(i, j)));

int big = IntStream.of(3, 5, 4).max().orElse(0);` },
      { type: 'exercise', id: 'd10v2-e5', level: 3, kind: 'Implementation', concept: 'streams', v: { use: ['pair', 'prime'], post: 'System.out.println(pythag(13).toList()); System.out.println(primePairs(1, 15).toList());', out: '[3-4-5, 5-12-13, 6-8-10]\n[IntPair[fst=2, snd=3], IntPair[fst=5, snd=7], IntPair[fst=11, snd=13]]' }, title: 'Triples and pairs', prompt: '(1) <code>Stream&lt;String&gt; pythag(int n)</code>: every a &lt; b with a² + b² = c², c ≤ n, as text "3-4-5". For n = 13: 3-4-5, 5-12-13, 6-8-10.<br>(2) Lecture 2: <code>Stream&lt;IntPair&gt; primePairs(int a, int b)</code> collects the primes in [a, b] in a list, then pairs neighbours: (1st, 2nd), (3rd, 4th), …. For 1 to 15 the primes 2 3 5 7 11 13 give (2,3), (5,7), (11,13).', hints: ['(1) Three nested loops become two flatMaps and a final mapToObj, or loop c and filter.', '(1) boxed() before each flatMap.', '(2) Stream the indexes 1, 3, 5, … with the three-argument iterate, and pair index i − 1 with i.'], solution: J`Stream<String> pythag(int n) {
    return IntStream.rangeClosed(1, n).boxed()
        .flatMap(a -> IntStream.rangeClosed(a + 1, n).boxed()
            .flatMap(b -> IntStream.rangeClosed(b + 1, n)
                .filter(c -> a * a + b * b == c * c)
                .mapToObj(c -> a + "-" + b + "-" + c)));
}

Stream<IntPair> primePairs(int a, int b) {
    List<Integer> primes = IntStream.rangeClosed(a, b)
        .filter(x -> isPrime(x))
        .boxed()
        .toList();
    return IntStream.iterate(1, i -> i < primes.size(), i -> i + 2)
        .mapToObj(i -> new IntPair(primes.get(i - 1), primes.get(i)));
}`, explain: 'In (2), an unpaired last prime is dropped automatically because i would be out of range. The slide\'s printed sample for this method does not match its own arguments, so trust the code, not that transcript.' },
      { type: 'exercise', id: 'd10v2-e6', level: 4, kind: 'Exam transfer', concept: 'streams', v: { use: ['prime'], code: J`IntStream infPrimes() { return IntStream.iterate(2, x -> x + 1).filter(x -> isPrime(x)); }
int n = 10, m = 19;
System.out.println(infPrimes().limit(m - n + 1).filter(x -> x >= n && x <= m).count());
System.out.println(infPrimes().limit(m).filter(x -> x >= n && x <= m).count());
System.out.println(infPrimes().limit(m).filter(x -> x >= n && x <= m).reduce(0, (x, y) -> x + 1));
System.out.println(infPrimes().limit(m).filter(x -> x >= n && x <= m).reduce(0, (x, y) -> 1 + y));
int n2 = 90, m2 = 100;
System.out.println(infPrimes().limit(m2 - n2 + 1).filter(x -> x >= n2 && x <= m2).count() + " " + infPrimes().limit(m2).filter(x -> x >= n2 && x <= m2).count());`, out: '4\n4\n4\n20\n0 1' }, title: 'Which count is right? (after 2425S2 Q5)', prompt: 'infPrimes() is the infinite stream of primes. The question wants the number of primes from n to m inclusive. Judge each and explain.<br>(i) <code>infPrimes().limit(m - n + 1).filter(in range).count()</code><br>(ii) <code>infPrimes().filter(in range).limit(m - n + 1).count()</code><br>(iii) <code>infPrimes().limit(m).filter(in range).count()</code><br>(iv) as (iii) but <code>.reduce(0, (x, y) -&gt; x + 1)</code><br>(v) as (iii) but <code>.reduce(0, (x, y) -&gt; 1 + y)</code>', hints: ['(i) limit counts primes from 2 upwards, not from n. Try n = 90, m = 100.', '(ii) After the last prime in range, can filter ever find another to satisfy limit?', '(v) y is the element, not the running result.'], solution: J`(i)   Wrong in general. It looks only at the first m-n+1 primes, starting from 2.
      For n=10, m=19 it happens to give 4, but for n=90, m=100 it looks at the
      first 11 primes (2 to 31) and gives 0 instead of 1 (the prime 97).
(ii)  Never finishes. filter keeps searching for more primes in the range forever,
      because limit has not been satisfied. filter is not a stopper.
(iii) Correct. Among the first m primes, every prime up to m is included,
      since the m-th prime is larger than m.
(iv)  Correct. x is the running count; the element is ignored.
(v)   Wrong. It returns the last element + 1 (here 20).`, solLang: 'text', explain: 'Two lessons in one question: where limit sits, and which parameter of reduce is the running result.' },
      { type: 'exercise', id: 'd10v2-e7', level: 4, kind: 'Exam transfer', concept: 'streams', v: { pre: 'record P<T>(T a, T b) {}', post: 'System.out.println(reverse(List.of(1, 2, 3)) + " " + pairing(List.of(1, 2, 3, 4)) + " " + merging(pairing(List.of(1, 2, 3, 4))));', out: '[3, 2, 1] [P[a=1, b=2], P[a=3, b=4]] [1, 2, 3, 4]' }, title: 'Reverse, pair, merge (after 2223S1 Q2)', prompt: 'For lists of Integers, with every body a single return and no loops: (a) <code>reverse</code>: [1, 2, 3] → [3, 2, 1]. (b) <code>pairing</code>: a list of even length → a list of neighbouring pairs. (c) <code>merging</code>: undo pairing. Use <code>record P&lt;T&gt;(T a, T b) {}</code>. (The paper asks for generic versions; you will upgrade these on Day 17.)', hints: ['(a) Stream indexes and map i to the element size − 1 − i.', '(b) Pair number i is made of elements 2i and 2i + 1.', '(c) Each pair becomes two elements: which operation is that?'], solution: J`List<Integer> reverse(List<Integer> xs) {
    return IntStream.range(0, xs.size())
        .mapToObj(i -> xs.get(xs.size() - 1 - i))
        .toList();
}

List<P<Integer>> pairing(List<Integer> xs) {
    return IntStream.range(0, xs.size() / 2)
        .mapToObj(i -> new P<Integer>(xs.get(2 * i), xs.get(2 * i + 1)))
        .toList();
}

List<Integer> merging(List<P<Integer>> ps) {
    return ps.stream()
        .flatMap(p -> Stream.of(p.a(), p.b()))
        .toList();
}` }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> The papers combine today\'s ideas: an index stream, a flatMap for nesting, an Optional at the end. 2223S1 Q2 (which you just did) carries 8 marks out of 40. Laziness appears both as "what is printed, in what order" MCQs and as the reason an infinite pipeline does or does not stop.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'IntStream ↔ Stream&lt;T&gt;: <code>boxed</code>, <code>mapToObj</code>, <code>mapToInt</code>. <code>toList</code> only on Stream&lt;T&gt;; <code>sum</code> only on IntStream.',
        'If the lambda returns a stream, use flatMap. Nested loops become a flatMap with a map inside.',
        'boxed() before a flatMap that goes from ints to objects.',
        'Elements travel one at a time, and only when a terminal operation pulls them.',
        'limit and takeWhile stop an infinite stream; filter does not.',
        'With iterate, put everything the next step needs into the element, using a record if necessary.',
        'findFirst, max, min and one-argument reduce return an Optional because the stream may be empty.'
      ] },
      { type: 'h', text: 'Which operation do I need?' },
      { type: 'table', head: ['You think…', 'Use'], rows: [
        ['"for each one, make one new thing"', 'map / mapToObj / mapToInt'],
        ['"for each one, make several (or none)"', 'flatMap'],
        ['"only those that…"', 'filter'],
        ['"until…"', 'takeWhile'],
        ['"the first that…"', 'filter, then findFirst'],
        ['"are there any / are they all…"', 'anyMatch / allMatch / noneMatch'],
        ['"squash into one value"', 'sum, count, reduce'],
        ['"give me a list"', 'toList (after boxed if needed)']
      ] },
      { type: 'mcq', id: 'd10v2-m4', concept: 'lazy', v: { code: 'IntStream.iterate(1, x -> x + 1).map(x -> { System.out.print("m" + x + " "); return x * x; }).filter(x -> x > 5).findFirst()', out: 'm1 m2 m3' }, q: 'How many times is the map lambda run in <code>IntStream.iterate(1, x -&gt; x + 1).map(x -&gt; x * x).filter(x -&gt; x &gt; 5).findFirst()</code>?', options: ['Forever', 'Once', '3 times', '6 times'], answer: 2, explain: '1 and 4 fail the filter, 9 passes, findFirst is satisfied and nothing more is pulled.' },
      { type: 'mcq', id: 'd10v2-m5', concept: 'streams', v: { code: 'System.out.println(Stream.of(1, 2, 3).map(x -> Stream.of(x, x)).count() + " " + Stream.of(1, 2, 3).flatMap(x -> Stream.of(x, x)).count())', out: '3 6' }, q: '<code>Stream.of(1, 2, 3).map(x -&gt; Stream.of(x, x)).count()</code> and the same with flatMap instead of map give:', options: ['6 and 6', '3 and 6', '6 and 3', '3 and 3'], answer: 1, explain: 'map gives three elements, each a stream. flatMap opens them, giving six Integers.' },
      { type: 'checklist', id: 'd10v2-mastery', title: 'Mastery checkpoint', items: ['I solved all four Recitation 1 problems: omega, dot, product, fibonacci', 'I predicted the lecture-style peek output exactly', 'I can say which of map or flatMap is needed before writing it', 'I can explain why findFirst returns an Optional'] },
      { type: 'p', html: 'Next: <a href="#/day/11">Day 11: encapsulation and Tell-Don\'t-Ask</a>. We return to classes, now to design them well.' }
    ] }
  ]
}); })();
