(() => { const J = String.raw;
registerLesson(24, {
  lib: { mp: 'record MV(int mul, int val) {}', prime: J`boolean isPrime(int n) { return n > 1 && IntStream.range(2, n).noneMatch(x -> n % x == 0); }` },
  sections: [
    { title: 'Many hands: concurrency and parallelism', mins: 35, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'recall', day: 9, sec: 1, html: 'With a stream you say <i>what</i> you want and the library decides <i>how</i> to loop. Today you collect a reward for that: the library may use several processor cores at once, and you change one word.' },
      { type: 'p', html: 'Your laptop\'s processor has several <b>cores</b>, each able to run instructions independently. An ordinary program uses only one. If a job can be divided among eight cores, it may finish several times sooner.' },
      { type: 'p', html: 'The unit of independent work is a <g>thread</g>: one path of execution with its own <g>call stack</g>. Every program so far had a single thread, called main. A program may have many. Two words are often confused:' },
      { type: 'table', head: ['Word', 'Meaning', 'Picture'], rows: [
        ['<b>Concurrent</b>', 'several tasks are <i>in progress</i> in the same period; a single core may switch between them', 'one cook with three pots, stirring each in turn'],
        ['<b>Parallel</b>', 'several tasks are being executed <i>at the same instant</i>, on several cores', 'three cooks, one pot each']
      ] },
      { type: 'p', html: 'Parallel implies concurrent, but not the reverse: one cook with three pots is concurrent and not parallel.' },
      { type: 'p', html: 'Making a stream parallel takes one word. It may stand anywhere between the source and the terminal operation, and applies to the <b>whole</b> pipeline:' },
      { type: 'code', lang: 'jshell', code: J`jshell> IntStream.rangeClosed(1, 1000).sum()
$.. ==> 500500
jshell> IntStream.rangeClosed(1, 1000).parallel().sum()
$.. ==> 500500` },
      { type: 'p', html: 'The same answer. That is the goal: <b>a correct pipeline gives the same result with and without <code>parallel()</code></b>. The rest of the day is about the conditions for that, since it is not automatic.' },
      { type: 'h', text: 'What happens behind the scenes' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The data is split in two halves and then quarters, each part is reduced, and partial results are combined pairwise"><g font-size="12.5" text-anchor="middle"><rect class="box" x="90" y="6" width="160" height="28" rx="7"/><text x="170" y="25">1 2 3 4 5 6 7 8</text><rect class="box" x="30" y="58" width="110" height="28" rx="7"/><text x="85" y="77">1 2 3 4</text><rect class="box" x="200" y="58" width="110" height="28" rx="7"/><text x="255" y="77">5 6 7 8</text><rect class="box" x="30" y="122" width="110" height="28" rx="7"/><text x="85" y="141">10</text><rect class="box" x="200" y="122" width="110" height="28" rx="7"/><text x="255" y="141">26</text><rect class="box" x="115" y="196" width="110" height="28" rx="7"/><text x="170" y="215" font-weight="700">36</text><text x="326" y="50" text-anchor="end" font-size="11">fork (split)</text><text x="170" y="108" font-size="11">accumulate, on two threads</text><text x="326" y="180" text-anchor="end" font-size="11">join (combine)</text></g><path class="arrow" d="M140 34L100 56"/><path class="arrow" d="M200 34L240 56"/><path class="arrow" d="M85 86V120"/><path class="arrow" d="M255 86V120"/><path class="arrow" d="M100 150L145 194"/><path class="arrow" d="M240 150L195 194"/></svg>', caption: 'Divide and conquer. Java decides how to split; you must not rely on any particular split.' },
      { type: 'list', ordered: true, items: [
        '<b>Fork:</b> the source is split into sub-streams, again and again.',
        '<b>Work:</b> threads from a shared pool process the sub-streams independently.',
        '<b>Join:</b> the partial results are combined.'
      ] },
      { type: 'p', html: 'You control <i>what</i> is done to an element and <i>how two partial results are combined</i>. You do not control the split, the assignment to threads, or the timing.' }
    ] },

    { title: 'What parallel does to order', mins: 30, stages: ['Technical', 'Contrast'], blocks: [
      { type: 'code', lang: 'text', code: 'Stream.of(1, 4, 3, 6, 2, 5).parallel().forEach(x -> System.out.print(x + " "))\n\none run:      6 5 3 1 2 4\nanother run:  6 5 2 4 1 3\n\nStream.of(1, 4, 3, 6, 2, 5).parallel().forEachOrdered(x -> System.out.print(x + " "))\n\nevery run:    1 4 3 6 2 5', caption: 'The first two lines are examples: any order is possible' },
      { type: 'table', head: ['Operation', 'Order in a parallel stream'], rows: [
        ['<code>forEach</code>', 'none guaranteed: whichever thread gets there first'],
        ['<code>forEachOrdered</code>', 'the source\'s order, at the cost of waiting'],
        ['<code>toList()</code>, <code>reduce</code>, <code>findFirst</code>', 'results respect the source\'s order'],
        ['printing inside <code>map</code> or <code>peek</code>', 'any order: each thread prints when it is there']
      ] },
      { type: 'p', html: 'So <code>Stream.of(1, 4, 3).parallel().map(x -&gt; x * 10).toList()</code> is always [10, 40, 30], although nobody knows in which order the three multiplications took place. Java puts the results together in the right order.' },
      { type: 'note', kind: 'exam', html: 'Read the question\'s verb. "What is the <b>result</b>?" often has one definite answer even for a parallel stream. "What is <b>printed</b>?" by a forEach or a peek usually does not.' },
      { type: 'mcq', id: 'd24v2-m1', concept: 'reduce', v: { code: 'System.out.println(IntStream.rangeClosed(1, 5).parallel().boxed().map(x -> x * x).filter(x -> x > 3).toList());', out: '[4, 9, 16, 25]' }, q: 'What can <code>IntStream.rangeClosed(1, 5).parallel().boxed().map(x -&gt; x * x).filter(x -&gt; x &gt; 3).toList()</code> give?', options: ['Always [4, 9, 16, 25]', 'These four numbers in any order', 'Sometimes fewer than four', 'A runtime error'], answer: 0, explain: 'map and filter treat each element on its own, and toList keeps the source\'s order.' }
    ] },

    { title: 'Three conditions for safe pipelines', mins: 45, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'h', text: '1. Do not interfere with the source' },
      { type: 'p', html: 'A lambda in the pipeline must not change the collection being streamed. This one adds to the list while it is being read:' },
      { type: 'code', v: { err: 'java.util.ConcurrentModificationException' }, code: J`List<String> list = new ArrayList<String>(List.of("abc", "def", "xyz"));
list.stream()
    .peek(s -> {
        if (s.equals("xyz")) {
            list.add("pqr");
        }
    })
    .forEach(s -> { });`, caption: 'ConcurrentModificationException, and this happens even without parallel()' },
      { type: 'h', text: '2. No side effects on shared data' },
      { type: 'p', html: 'A beginner\'s way of collecting the primes:' },
      { type: 'code', v: false, code: J`List<Integer> result = new ArrayList<Integer>();
list.stream().parallel()
    .filter(x -> isPrime(x))
    .forEach(x -> result.add(x));       // many threads change the same list` },
      { type: 'p', html: 'With one thread it works. With several, two threads may add at the same moment. Each reads "the list has 3 elements", each writes its own value into place 3, and one of them is lost. The result may be missing elements, contain them in the wrong order, contain nulls, or crash, and it may differ on every run. This is a <b>race condition</b>: the result depends on who is faster. Such bugs are dreadful, because your test may pass a hundred times.' },
      { type: 'p', html: 'The cure is not caution but style: <b>let the stream build the result</b>. <code>list.stream().parallel().filter(x -&gt; isPrime(x)).toList()</code> has no shared mutable data and is always right.' },
      { type: 'note', kind: 'tip', html: 'This is where the entire module comes together. Immutability, <g t="pure function">pure functions</g>, no side effects: it seemed to be a matter of taste in Week 1. It is exactly what makes a program safe to run in parallel <i>without changing it</i>.' },
      { type: 'h', text: '3. Prefer stateless operations' },
      { type: 'table', head: ['', 'Stateless', 'Stateful'], rows: [
        ['Meaning', 'treats each element without knowing the others', 'must know about other elements'],
        ['Examples', '<code>map</code>, <code>filter</code>, <code>flatMap</code>, <code>peek</code>', '<code>sorted</code>, <code>limit</code>, <code>distinct</code>, <code>skip</code>'],
        ['In parallel', 'ideal', 'correct, but threads must wait for each other, so little is gained']
      ] },
      { type: 'p', html: 'Think about <code>sorted</code>: until the last element has arrived, nobody can say which comes first. So all threads have to stop there and wait.' },
      { type: 'exercise', id: 'd24v2-e1', level: 2, kind: 'Debugging', concept: 'reduce', v: { post: 'System.out.println(squares(5) + " " + sumEven(List.of(1, 2, 3, 4)) + " " + longest(List.of("a", "ccc", "bb")));', out: '[1, 4, 9, 16, 25] 6 ccc' }, title: 'Make them safe', prompt: 'All three are wrong for parallel streams. Say why, and rewrite them.', code: J`List<Integer> squares(int n) {
    List<Integer> out = new ArrayList<Integer>();
    IntStream.rangeClosed(1, n).parallel().forEach(x -> out.add(x * x));
    return out;
}

int sumEven(List<Integer> xs) {
    int[] total = {0};
    xs.stream().parallel().filter(x -> x % 2 == 0).forEach(x -> total[0] += x);
    return total[0];
}

String longest(List<String> xs) {
    String[] best = {""};
    xs.stream().parallel().forEach(s -> { if (s.length() > best[0].length()) { best[0] = s; } });
    return best[0];
}`, hints: ['Each writes to something shared: a list or an array. (The array is a trick to get around "effectively final".)', 'Which terminal operation yields the result directly?'], solution: J`List<Integer> squares(int n) {
    return IntStream.rangeClosed(1, n).parallel().map(x -> x * x).boxed().toList();
}

int sumEven(List<Integer> xs) {
    return xs.stream().parallel().filter(x -> x % 2 == 0).reduce(0, (a, b) -> a + b);
}

String longest(List<String> xs) {
    return xs.stream().parallel().reduce("", (a, b) -> b.length() > a.length() ? b : a);
}` }
    ] },

    { title: 'Reducing in parallel: identity and associativity', mins: 60, stages: ['Technical', 'Execution walkthrough', 'Worked examples'], blocks: [
      { type: 'recall', day: 9, sec: 4, html: 'Sequentially, <code>reduce(id, f)</code> goes from left to right: f(f(f(id, t1), t2), t3).' },
      { type: 'p', html: 'In parallel, each sub-stream is reduced on its own, <b>starting from the identity each time</b>, and the partial results are then combined. For 1, 2, 3, 4 split in the middle:' },
      { type: 'table', head: ['', 'Sequential', 'Parallel (one possible split)'], rows: [
        ['Work', '(((id ∘ 1) ∘ 2) ∘ 3) ∘ 4', '((id ∘ 1) ∘ 2) ∘ ((id ∘ 3) ∘ 4)'],
        ['id used', 'once', 'once per sub-stream'],
        ['Brackets', 'always from the left', 'depend on the split']
      ] },
      { type: 'p', html: 'For both columns to agree whatever the split, two conditions are necessary:' },
      { type: 'list', ordered: true, items: [
        '<b>Identity:</b> id must change nothing, on <i>either</i> side: <code>f(id, u) = u</code> and <code>f(u, id) = u</code>. Otherwise using it several times alters the result.',
        '<b><g t="associative">Associativity</g>:</b> <code>f(f(a, b), c) = f(a, f(b, c))</code>. The placing of brackets must not matter.'
      ] },
      { type: 'p', html: 'Note what is <b>not</b> necessary: the order may matter. Joining Strings is associative though "a" + "b" is not "b" + "a". Java keeps the sub-streams in order.' },
      { type: 'table', head: ['Operation', 'Identity', 'Associative?', 'Safe?'], rows: [
        ['x + y', '0', '✓', '✓'],
        ['x * y', '1', '✓', '✓'],
        ['joining Strings', '""', '✓', '✓'],
        ['max', '<code>Integer.MIN_VALUE</code>', '✓', '✓'],
        ['f.andThen(g)', 'Function.identity()', '✓', '✓'],
        ['x − y', '0 works only on the right', '✗: (5 − 3) − 1 = 1, but 5 − (3 − 1) = 3', '✗'],
        ['average (x + y) / 2', 'none', '✗', '✗']
      ] },
      { type: 'steps', title: 'Watch subtraction fail', intro: '<code>Stream.of(1, 2, 3, 4).reduce(0, (x, y) -&gt; x - y)</code>', steps: [
        { html: '<b>Sequential:</b> 0 − 1 = −1, −1 − 2 = −3, −3 − 3 = −6, −6 − 4 = <b>−10</b>.' },
        { html: '<b>Parallel, split into four single elements:</b> each is accumulated from the identity: 0 − 1 = −1; 0 − 2 = −2; 0 − 3 = −3; 0 − 4 = −4.' },
        { html: 'Combine, again with subtraction: (−1) − (−2) = 1 and (−3) − (−4) = 1.' },
        { html: '1 − 1 = <b>0</b>. This is the answer shown in the lecture. Another split would give yet another number.' },
        { html: '<b>Can it be saved?</b> Yes: −10 is the negative of a <i>sum</i>, so <code>-(reduce(0, (x, y) -&gt; x + y))</code>, or a separate combiner, as the next section shows.' }
      ] },
      { type: 'exercise', id: 'd24v2-e2', level: 3, kind: 'Prediction', concept: 'reduce', title: 'Six reductions: safe or not?', prompt: 'For each, check the identity on both sides, then associativity with concrete numbers.<br>(a) <code>reduce(0, (x, y) -&gt; x + y)</code><br>(b) <code>reduce(1, (x, y) -&gt; x + y)</code><br>(c) <code>reduce(0, (x, y) -&gt; x * y)</code><br>(d) <code>reduce(0, (x, y) -&gt; Math.max(x, y))</code> on positive ints<br>(e) <code>reduce("", (x, y) -&gt; y + x)</code> on Strings<br>(f) <code>reduce(0, (x, y) -&gt; 2 * x + y)</code>', hints: ['(b) Is 1 + u equal to u?', '(e) Is "add in front" associative? Try a, b, c.', '(f) f(u, 0) = 2u.'], v: { code: 'System.out.println(Stream.of("a","b","c","d").parallel().reduce("", (x, y) -> y + x) + " " + Stream.of(3, 9, 4).parallel().reduce(0, (x, y) -> Math.max(x, y)));', out: 'dcba 9' }, solution: '(a) safe\n(b) not safe: 1 + u is not u. Sequentially the result is sum + 1; in parallel\n    the 1 is added once per sub-stream\n(c) safe in the sense of consistent: hmm, check: 0 * u = 0, not u, so 0 is not an\n    identity. The result happens to be 0 always, but the rule is broken\n(d) safe on positive ints: max(0, u) = u\n(e) safe: f(f(a,b),c) = c+(b+a) = cba;  f(a,f(b,c)) = (c+b)+a = cba. Identity "" ok\n(f) not safe: f(u, 0) = 2u, and f(f(a,b),c) = 4a+2b+c but f(a,f(b,c)) = 2a+2b+c', solLang: 'text' }
    ] },

    { title: 'Three-argument reduce: accumulator and combiner', mins: 60, stages: ['Motivation', 'Technical', 'Worked examples'], blocks: [
      { type: 'p', html: 'Two problems remain. First, the result may have a <b>different type</b> from the elements: adding up the lengths of Strings. The two-argument reduce works only with one type. Second, adding an element to a result, and joining two results, may be <b>different operations</b>, as with subtraction.' },
      { type: 'p', html: 'The three-argument version separates them:' },
      { type: 'explain', title: 'reduce with three arguments', v: { pre: '', post: 'System.out.println(total)', out: '11' }, code: J`int total = Stream.of("one", "two", "three")
    .parallel()
    .reduce(0,
        (len, s) -> len + s.length(),
        (a, b) -> a + b);`, notes: {
        '3': 'The identity, of the <b>result</b> type U (here Integer). Each sub-stream begins with it.',
        '4': 'The <b>accumulator</b>, a BiFunction&lt;U, T, U&gt;: takes the result so far <i>and one element</i>, gives a new result. Its two parameters have different types: an Integer and a String.',
        '5': 'The <b>combiner</b>, a BinaryOperator&lt;U&gt;: joins two partial <i>results</i>. Both parameters are Integers. In a sequential stream it is not used, but it must still be right.'
      } },
      { type: 'trace', title: 'Accumulate, then combine', v: false, code: J`Stream.of("one", "two", "three").parallel()
    .reduce(0,
        (len, s) -> len + s.length(),
        (a, b) -> a + b)`, steps: [
        { line: 1, note: 'Suppose Java splits into ["one"] and ["two", "three"].', vars: { 'thread 1': [['elements', '"one"']], 'thread 2': [['elements', '"two", "three"']] } },
        { line: 2, note: 'Both threads start from the identity.', vars: { 'thread 1': [['len', '0']], 'thread 2': [['len', '0']] } },
        { line: 3, note: 'Accumulator, independently: thread 1 gets 0 + 3; thread 2 gets 0 + 3, then 3 + 5.', vars: { 'thread 1': [['len', '3']], 'thread 2': [['len', '8']] } },
        { line: 4, note: 'Combiner: two Integers, 3 + 8. No String is involved any more.', vars: { 'joined': [['a', '3'], ['b', '8'], ['result', '11']] } }
      ] },
      { type: 'h', text: 'The rules, and how to check them' },
      { type: 'table', head: ['Rule', 'Formula', 'Check in words'], rows: [
        ['Identity', 'cmb(I, u) = u and cmb(u, I) = u', 'an empty sub-stream must not matter'],
        ['Combiner associative', 'cmb(cmb(a, b), c) = cmb(a, cmb(b, c))', 'the grouping of partial results must not matter'],
        ['Compatible', 'acc(u, t) = cmb(u, acc(I, t))', 'adding t to u directly = starting afresh with t, then combining']
      ] },
      { type: 'p', html: 'The third is the most useful in practice. Lecture 10 also speaks of an accumulator being <b>semi-associative over</b> the combiner, that is, the same for two elements in a row: <code>acc(acc(u, t1), t2) = cmb(u, acc(acc(I, t1), t2))</code>. It follows from compatibility together with an associative combiner.' },
      { type: 'steps', title: 'Rescue subtraction', steps: [
        { html: 'Accumulator: <code>(u, t) -&gt; u - t</code>. Partial results are then −(1 + 2) and −(3 + 4).' },
        { html: 'How do two partial results −3 and −7 join to −10? By <b>adding</b>.' },
        { html: 'Check compatibility: acc(u, t) = u − t. cmb(u, acc(0, t)) = u + (0 − t) = u − t. ✓. Identity 0 for +: ✓. + is associative: ✓.', v: { out: '-10' }, code: J`System.out.println(Stream.of(1, 2, 3, 4).parallel()
    .reduce(0, (u, t) -> u - t, (a, b) -> a + b));` }
      ] },
      { type: 'exercise', id: 'd24v2-e3', level: 4, kind: 'Exam transfer', concept: 'reduce', v: { code: J`Function<String, Integer> f = s -> s.length(); BinaryOperator<Integer> cmb = (a, b) -> a + b; Integer I = 0;
System.out.println(Stream.of("a", "bb").map(f).reduce(I, cmb) + " " + Stream.of("a", "bb").reduce(I, (r, x) -> cmb.apply(r, f.apply(x)), cmb) + " " + Stream.of("a", "bb").parallel().reduce(I, (r, x) -> cmb.apply(r, f.apply(x)), cmb));`, out: '3 3 3' }, title: 'map then reduce, in one (after 2425S2 Q2)', prompt: 'str is a Stream&lt;T&gt;, f a pure Function&lt;T, R&gt;, cmb a pure associative BinaryOperator&lt;R&gt; with identity I. Which are equivalent to <code>str.map(f).reduce(I, cmb)</code>? Look at the <b>types</b> first.<br>(i) <code>str.reduce((r, x) -&gt; cmb.apply(r, f.apply(x)))</code><br>(ii) <code>str.reduce(I, (r, x) -&gt; cmb.apply(r, f.apply(x)))</code><br>(iii) <code>str.reduce(I, (r, x) -&gt; cmb.apply(r, f.apply(x)), cmb)</code><br>(iv) as (iii), with <code>str.parallel()</code>', hints: ['The one- and two-argument reduce on a Stream&lt;T&gt; work with T only. What is the type of r?', '(iv) Check the three rules.'], solution: '(i)   No. It returns an Optional<T>, and r would have to be a T.\n(ii)  Not in general. reduce(T, BinaryOperator<T>) needs I to be a T, but it is an R.\n      It compiles only when R and T are the same type.\n(iii) Yes. The accumulator (r, x) -> cmb(r, f(x)) goes from (R, T) to R.\n(iv)  Yes. cmb is associative with identity I, and\n      acc(r, x) = cmb(r, f(x)) = cmb(r, cmb(I, f(x))) = cmb(r, acc(I, x)): compatible.', solLang: 'text', explain: 'With T and R different, only (iii) and (iv) are right. That pair is not among the printed options A to D, which would make the answer E, "None of the above". The paper gives no official answer, and the setter may have had (ii) in mind too, so what matters is that you can defend your choice through the types.' },
      { type: 'exercise', id: 'd24v2-e4', level: 3, kind: 'Implementation', concept: 'reduce', v: { pre: 'record Stat(int count, int sum) {}', post: 'System.out.println(stats(List.of(4, 8, 9)) + " " + stats(List.of()));', out: 'Stat[count=3, sum=21] Stat[count=0, sum=0]' }, title: 'Average in parallel', prompt: 'An average cannot be reduced directly (why?). Compute the number of elements and the sum in one parallel pipeline: <code>Stat stats(List&lt;Integer&gt; xs)</code> with <code>record Stat(int count, int sum) {}</code>. Check the three rules.', hints: ['Averages of averages are wrong if the parts differ in size. So reduce something from which the average can be calculated at the end.', 'Accumulator: (Stat, Integer) → Stat. Combiner: (Stat, Stat) → Stat.'], solution: J`Stat stats(List<Integer> xs) {
    return xs.stream().parallel().reduce(
        new Stat(0, 0),
        (s, x) -> new Stat(s.count() + 1, s.sum() + x),
        (a, b) -> new Stat(a.count() + b.count(), a.sum() + b.sum()));
}`, explain: 'Identity: adding (0, 0) changes nothing. Associative: it is addition twice. Compatible: acc(s, x) = s + (1, x) = cmb(s, acc((0, 0), x)).' }
    ] },

    { title: 'Recitation 9: parallelise the impossible', mins: 50, stages: ['Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'The pipeline <code>Stream.of(1, 2, 3, 4).reduce(0, (r, x) -&gt; r * 2 + x)</code> reads the elements like the digits of a number in base 2: ((((0·2 + 1)·2 + 2)·2 + 3)·2 + 4) = 26.' },
      { type: 'steps', title: 'Question 1: diagnose', steps: [
        { html: '<b>Sequentially:</b> 0·2+1 = 1; 1·2+2 = 4; 4·2+3 = 11; 11·2+4 = <b>26</b>.' },
        { html: '<b>In parallel</b>, with single elements: 1, 2, 3, 4 accumulated from 0; combine 1·2+2 = 4 and 3·2+4 = 10; then 4·2+10 = <b>18</b>. Wrong.' },
        { html: '<b>Identity?</b> f(0, u) = 0·2 + u = u ✓. f(u, 0) = 2u ✗.' },
        { html: '<b>Associative?</b> f(f(a, b), c) = 4a + 2b + c. f(a, f(b, c)) = 2a + 2b + c. ✗' }
      ] },
      { type: 'steps', title: 'Question 2: repair, by carrying more information', steps: [
        { html: '<b>Why does combining 4 (from 1, 2) and 10 (from 3, 4) go wrong?</b> The left part should have been doubled once for <i>every</i> element on its right, twice here: 4·4 + 10 = 26. But the number 10 does not reveal that it was made of two elements.' },
        { html: '<b>So remember it.</b> Let each partial result be a pair: (multiplier, value), where the multiplier is 2 to the power of the number of elements. A single x becomes (2, x).' },
        { html: '<b>Combine:</b> the left value is multiplied by the right multiplier, then the right value is added. Multipliers multiply: <code>(m1, v1) ∘ (m2, v2) = (m1·m2, v1·m2 + v2)</code>.' },
        { html: '<b>Identity:</b> no elements: multiplier 1, value 0. Left: (1·m, 0·m + v) = (m, v) ✓. Right: (m·1, v·1 + 0) = (m, v) ✓.' },
        { html: '<b>Associativity:</b> both bracketings give (m1·m2·m3, v1·m2·m3 + v2·m3 + v3) ✓.' },
        { html: 'With two arguments, after a map:', v: { use: ['mp'], out: 'MV[mul=16, val=26]' }, code: J`BinaryOperator<MV> cmb = (p, q) ->
    new MV(p.mul() * q.mul(), p.val() * q.mul() + q.val());

System.out.println(Stream.of(1, 2, 3, 4).parallel()
    .map(x -> new MV(2, x))
    .reduce(new MV(1, 0), cmb));` },
        { html: 'With three arguments and no map, the accumulator takes in a plain x: <code>(p, x) -&gt; new MV(2 * p.mul(), 2 * p.val() + x)</code>.', v: { use: ['mp'], pre: 'BinaryOperator<MV> cmb = (p, q) -> new MV(p.mul() * q.mul(), p.val() * q.mul() + q.val());', out: '26' }, code: J`System.out.println(Stream.of(1, 2, 3, 4).parallel()
    .reduce(new MV(1, 0),
        (p, x) -> new MV(2 * p.mul(), 2 * p.val() + x),
        cmb)
    .val());` },
        { html: '<b>Compatible?</b> cmb(p, acc((1, 0), x)) = cmb(p, (2, x)) = (2·p.mul, 2·p.val + x) = acc(p, x) ✓.' }
      ] },
      { type: 'note', kind: 'exam', html: '<b>The transferable idea:</b> if a reduction is not associative, the partial result is <i>missing information</i>. Ask, "what would I need to know about the right part to join it correctly?" and put that in a record. The average needed the count; Recitation 9 needed the multiplier.' },
      { type: 'exercise', id: 'd24v2-e5', level: 4, kind: 'Exam transfer', concept: 'reduce', v: { code: J`int n = 3; record AB(int a, int b) {}
int seq = 1; for (int x = 1; x <= n; x++) { seq = seq * x + 2; }
AB r = IntStream.rangeClosed(1, n).parallel().mapToObj(x -> new AB(x, 2)).reduce(new AB(1, 0), (p, q) -> new AB(p.a() * q.a(), p.b() * q.a() + q.b()));
System.out.println(seq + " " + (1 * r.a() + r.b()) + " " + IntStream.rangeClosed(1, n).sequential().reduce(1, (s, x) -> (s * x) + 2));`, out: '26 26 26' }, title: 'The loop of 2425S2 Q1, in parallel', prompt: 'The loop: <code>int sum = 1; for x = 1..n: sum = (sum * x) + 2;</code> (a) Which are equivalent: <code>reduce(1, (s, x) -&gt; (s * x) + 2)</code> sequential; with <code>.sequential()</code>; with <code>.parallel()</code>? (b) Challenge: design a pair with which it can be parallelised. Think of each step as the function s → s·a + b.', hints: ['(a) Is f(f(a, b), c) = f(a, f(b, c)) for f(s, x) = s·x + 2?', '(b) The step for x is the pair (a, b) = (x, 2). First (a1, b1), then (a2, b2): (s·a1 + b1)·a2 + b2.', 'At the end, apply the total function to the starting value 1.'], solution: J`(a) The first two are equivalent to the loop (streams are sequential unless
    parallel() is called). The parallel one is not: f is not associative.

(b) Combining: (s*a1 + b1)*a2 + b2 = s*(a1*a2) + (b1*a2 + b2)

record AB(int a, int b) {}
AB r = IntStream.rangeClosed(1, n).parallel()
    .mapToObj(x -> new AB(x, 2))
    .reduce(new AB(1, 0), (p, q) -> new AB(p.a() * q.a(), p.b() * q.a() + q.b()));
int sum = 1 * r.a() + r.b();`, solLang: 'text', explain: 'Each pair is a function s → a·s + b, and the reduction composes functions. Composition is always associative (Day 22): that is the deeper reason why it works.' }
    ] },

    { title: 'When is it worth it?', mins: 25, stages: ['Technical', 'Contrast'], blocks: [
      { type: 'p', html: 'Splitting, handing out work and combining cost time themselves: the <b>overhead</b>. If the work per element is tiny, the overhead exceeds the gain, and the parallel program is <i>slower</i>.' },
      { type: 'code', v: { use: [], post: 'System.out.println(count(1, 30))', out: '10' }, code: J`boolean isPrime(int n) {                      // inner stream: sequential
    return n > 1 && IntStream.rangeClosed(2, (int) Math.sqrt(n))
        .noneMatch(x -> n % x == 0);
}

long count(int from, int to) {
    return IntStream.rangeClosed(from, to)
        .parallel()                           // outer stream: parallel
        .filter(x -> isPrime(x))
        .count();
}` },
      { type: 'table', head: ['Where to put parallel()', 'Work per piece', 'Verdict'], rows: [
        ['inside isPrime, on <code>n % x == 0</code>', 'one division', 'not worthwhile: almost pure overhead'],
        ['outside, on the range of candidates', 'a complete primality test', 'worthwhile for a large range']
      ] },
      { type: 'p', html: 'Good candidates: many elements, independent of each other, each needing considerable work, from a source that splits easily (a range or a list; <code>iterate</code> does not, since each element depends on the previous one).' },
      { type: 'mcq', id: 'd24v2-m2', concept: 'reduce', q: 'Which gains <b>least</b> from <code>parallel()</code>?', options: ['Testing 1 000 000 large numbers for primality', 'Resizing 500 photographs', 'Adding 10 small numbers', 'Rendering the 200 frames of an animation'], answer: 2, explain: 'Starting the threads costs far more than ten additions.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 25, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> Parallel reduction appears as an MCQ (which variants are equivalent?) and as a structured question (repair this reduction, and show that the rules hold). The checks are mechanical once you know the three formulas, so these are safe marks.' },
      { type: 'h', text: 'A routine for "is it safe in parallel?"' },
      { type: 'list', ordered: true, items: [
        'Does any lambda change something outside itself, or the source? Then no.',
        'For reduce: put I on the left and on the right. Unchanged both times?',
        'Is the combiner associative? Try three different numbers, such as 5, 3, 1.',
        'With an accumulator: acc(u, t) = cmb(u, acc(I, t))?',
        'If something fails, which information is missing from the partial result?'
      ] },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'parallel() applies to the whole pipeline. A correct pipeline gives the same result with or without it.',
        'forEach has no order; forEachOrdered, toList and reduce respect the order.',
        'No interference, no shared mutable data, preferably stateless operations.',
        'Each sub-stream begins with the identity. The combiner joins partial results.',
        'Associative does not mean that the order is irrelevant; it means that the brackets are.',
        'Parallelise large pieces of work, not tiny ones.'
      ] },
      { type: 'mcq', id: 'd24v2-m3', concept: 'reduce', q: 'Why must the identity be right even though sequentially it is used only once?', options: ['It is checked by the compiler', 'In parallel it is used once for every sub-stream, and sub-streams may be empty', 'Otherwise the stream is not lazy', 'To avoid overflow'], answer: 1, explain: 'With the start value 10 for a sum, a parallel run would add 10 several times.' },
      { type: 'mcq', id: 'd24v2-m4', concept: 'reduce', v: { code: 'System.out.println(Stream.of("x", "y", "z").parallel().reduce("", (a, b) -> a + b));', out: 'xyz' }, q: '<code>Stream.of("x", "y", "z").parallel().reduce("", (a, b) -&gt; a + b)</code> gives:', options: ['always "xyz"', '"xyz" in any order', '"xyz", or sometimes fewer letters', 'a compile error'], answer: 0, explain: 'Associative, with the right identity, and Java keeps the order of the sub-streams.' },
      { type: 'checklist', id: 'd24v2-mastery', title: 'Mastery checkpoint', items: ['Six reductions judged with reasons', 'Recitation 9 solved, including both checks', 'I can explain a race condition with a concrete example', 'I can write the three rules from memory'] },
      { type: 'p', html: 'Next: <a href="#/day/25">Day 25: asynchronous programming</a>.' }
    ] }
  ]
}); })();
