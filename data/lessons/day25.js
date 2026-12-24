(() => { const J = String.raw;
const SLOW = J`int slow(String name, int units, int result) {
    System.out.println(name + " starts");
    try { Thread.sleep(units * 100L); } catch (InterruptedException e) { }
    System.out.println(name + " done");
    return result;
}`;
const QUIET = J`int nap(int units, int result) {
    try { Thread.sleep(units * 100L); } catch (InterruptedException e) { }
    return result;
}
long units(Supplier<?> s) { long a = System.nanoTime(); s.get(); return Math.round((System.nanoTime() - a) / 1e8); }`;
registerLesson(25, {
  lib: { slow: SLOW, quiet: QUIET },
  sections: [
    { title: 'Waiting is wasted time', mins: 40, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'recall', day: 24, sec: 1, html: 'A thread is an independent path of execution. Parallel streams use many threads to do <b>the same</b> thing to many elements. Today: threads that do <b>different</b> things, some of which depend on others.' },
      { type: 'p', html: 'To make breakfast you boil an egg (10 minutes), make toast (3 minutes) and then serve both. Nobody watches the egg for ten minutes and starts the toast afterwards. But a normal program does exactly that: each statement waits until the one before it has finished. This is <b>synchronous</b> execution. In <g>asynchronous</g> execution you <i>start</i> a task, go on with other things, and collect the result later.' },
      { type: 'p', html: 'Lecture 11 uses this example. The letters are slow methods:' },
      { type: 'code', v: false, code: J`b = f(a);        // 5 seconds
c = g(b);        // 5 seconds, needs b
d = h(b);        // 10 seconds, needs b
e = n(c, d);     // immediate, needs c and d` },
      { type: 'diagram', svg: '<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="f comes first; g and h both depend on f and can run at the same time; n waits for both"><defs><marker id="d25a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><g font-size="14" text-anchor="middle"><rect class="box" x="10" y="70" width="64" height="38" rx="9"/><text x="42" y="94">f 5s</text><rect class="box" x="126" y="16" width="70" height="38" rx="9"/><text x="161" y="40">g 5s</text><rect class="box" x="126" y="124" width="70" height="38" rx="9"/><text x="161" y="148">h 10s</text><rect class="box" x="246" y="70" width="64" height="38" rx="9"/><text x="278" y="94">n</text></g><path class="arrow" d="M74 82L124 42" marker-end="url(#d25a)"/><path class="arrow" d="M74 96L124 136" marker-end="url(#d25a)"/><path class="arrow" d="M196 42L244 82" marker-end="url(#d25a)"/><path class="arrow" d="M196 136L244 98" marker-end="url(#d25a)"/><text x="90" y="54" font-size="11">fork</text><text x="222" y="54" font-size="11">join</text></svg>', caption: 'A computation graph. An arrow means "needs the result of".' },
      { type: 'p', html: 'Synchronously this takes 5 + 5 + 10 = 20 seconds. But g and h do not depend on each other. If both start as soon as f has finished, the total is 5 + 10 = <b>15</b> seconds. The moment when the work divides is called a <b>fork</b>; the moment when we wait for all branches, a <b>join</b>.' },
      { type: 'note', kind: 'tip', html: '<b>Total time, given enough processors = the longest path through the graph</b> (the critical path). Here: f, h, n = 15. The path f, g, n takes only 10 and does not matter. Draw the graph first; the time follows.' },
      { type: 'mcq', id: 'd25v2-m1', concept: 'async', q: 'p takes 2 s. q takes 3 s and needs p. r takes 4 s and needs nothing. s takes 1 s and needs q and r. What is the shortest possible total time?', options: ['10 s', '8 s', '6 s', '5 s'], answer: 2, explain: 'Paths: p, q, s = 6; r, s = 5. The longer decides.' },
      { type: 'p', html: '<b>When may tasks overlap?</b> If neither needs the other\'s result, <i>and</i> neither has <g>side effect</g>s that the other notices. Purity pays off once more.' }
    ] },

    { title: 'Threads by hand, and why we want better', mins: 30, stages: ['Technical', 'Contrast'], blocks: [
      { type: 'p', html: 'Java\'s basic tool is the class <code>Thread</code>. You give it a <code>Runnable</code>, a functional interface with the method <code>void run()</code>: no input, no result.' },
      { type: 'explain', title: 'Fork and join by hand', v: { use: ['quiet'], post: 'foo()', out: '15' }, code: J`int foo() throws InterruptedException {
    int[] c = new int[1];
    Thread t = new Thread(() -> { c[0] = nap(1, 5); });
    t.start();
    int d = nap(2, 10);
    t.join();
    return c[0] + d;
}`, notes: {
        '2': 'A thread cannot return anything, so its result has to be left somewhere shared: here an array with one element. Exactly the kind of shared mutable data we have avoided for weeks.',
        '3': 'Creates the thread with its instructions. Nothing runs yet.',
        '4': '<b>Fork.</b> <code>start()</code> begins running the lambda on another thread and <b>returns immediately</b>.',
        '5': 'Meanwhile the main thread does its own work.',
        '6': '<b>Join.</b> <code>join()</code> <b>blocks</b>: the main thread waits here until t has finished. If it finished long ago, join returns at once. It may throw the checked InterruptedException, hence the throws in line 1.',
        '7': 'Only now is it safe to read c[0].'
      } },
      { type: 'p', html: 'Three drawbacks: results travel through shared variables; "when this is done, do that" cannot be expressed directly; and exceptions vanish in the other thread. We need a <g>computation context</g> for "a value that will arrive later".' }
    ] },

    { title: 'CompletableFuture: a promise of a value', mins: 55, stages: ['Technical', 'Syntax breakdown', 'Worked examples'], blocks: [
      { type: 'p', html: 'A <g>CompletableFuture</g>&lt;T&gt; is a box holding a value that <b>may not be there yet</b>. It is like the buzzer you receive at a food court: you get it immediately; the food comes later; meanwhile you can sit down, or plan what to do when it buzzes.' },
      { type: 'code', v: { use: ['quiet'], out: 'started\n7' }, code: J`CompletableFuture<Integer> cf = CompletableFuture.<Integer>supplyAsync(() -> nap(1, 7));
System.out.println("started");       // does not wait
int x = cf.join();                    // waits until the value is there
System.out.println(x);` },
      { type: 'table', head: ['Creating', 'Takes', 'Gives'], rows: [
        ['<code>supplyAsync(s)</code>', 'a <g>Supplier</g>: work that yields a value', 'CompletableFuture&lt;T&gt;; the work begins <b>at once</b>, on another thread'],
        ['<code>runAsync(r)</code>', 'a Runnable: work without a result', 'CompletableFuture&lt;Void&gt;'],
        ['<code>completedFuture(v)</code>', 'a value you already have', 'a finished one holding v']
      ] },
      { type: 'p', html: 'Why a Supplier? For the reason you know from Try and Lazy: an ordinary argument would be computed <i>before</i> the call, on the main thread. But note one difference from Lazy: a Lazy waits until somebody asks; supplyAsync <b>starts immediately</b>.' },
      { type: 'h', text: 'Callbacks: what to do when it arrives' },
      { type: 'p', html: 'Calling <code>join()</code> after every step would make the program synchronous again. Instead, hand over the next step in advance: "when your result is there, do this with it". Such a function is a <b>callback</b>. And its methods are old friends:' },
      { type: 'table', head: ['Method', 'Like', 'The function you give', 'Use when'], rows: [
        ['<code>thenApply(f)</code>', '<b>map</b>', 'T → R', 'the next step is an ordinary function'],
        ['<code>thenCompose(f)</code>', '<b>flatMap</b>', 'T → CompletableFuture&lt;R&gt;', 'the next step is itself asynchronous'],
        ['<code>thenCombine(other, f)</code>', 'flatMap + map', '(T, U) → R', 'you need the results of two futures'],
        ['<code>thenAccept(c)</code>', 'ifPresent', 'T → nothing', 'the last step only uses the value'],
        ['<code>thenRun(r)</code>', '', 'nothing → nothing', 'something should happen afterwards'],
        ['<code>join()</code>', 'orElse, get', '', 'you finally need the value: <b>once</b>, at the end']
      ] },
      { type: 'code', lang: 'jshell', v: { loose: true }, code: J`jshell> CompletableFuture.<Integer>supplyAsync(() -> 5).thenApply(x -> x + 1).join()
$.. ==> 6
jshell> CompletableFuture.<Integer>supplyAsync(() -> 5).thenCompose(x -> CompletableFuture.<Integer>supplyAsync(() -> x * 2)).join()
$.. ==> 10
jshell> CompletableFuture.<Integer>supplyAsync(() -> 5).thenCombine(CompletableFuture.<Integer>supplyAsync(() -> 3), (x, y) -> x - y).join()
$.. ==> 2` },
      { type: 'note', kind: 'tip', html: 'CompletableFuture is a <g>functor</g> and a <g>monad</g> (Day 23): completedFuture is <code>of</code>, thenApply is <code>map</code>, thenCompose is <code>flatMap</code>. With thenApply and an asynchronous function you would get a CompletableFuture&lt;CompletableFuture&lt;R&gt;&gt;: the same nesting, and the same cure.' },
      { type: 'steps', title: 'The graph from section 1', steps: [
        { html: '<b>One variable per node</b> of the graph. Give each the type "future of its result".' },
        { html: 'f starts at once: <code>cfB = supplyAsync(() -&gt; f(a))</code>.' },
        { html: 'g and h need b: <code>cfC = cfB.thenApply(b -&gt; g(b))</code>, <code>cfD = cfB.thenApplyAsync(b -&gt; h(b))</code>.' },
        { html: '<b>Why Async for the second?</b> A plain thenApply may run on the very thread that has just finished f. If both g and h did so, they would run one after the other on that single thread. <code>thenApplyAsync</code> hands the work to a (possibly) different thread, so g and h can overlap. At a fork, at least one branch must be Async.' },
        { html: 'n needs both: thenCombine. And a single join at the end:', v: { use: ['quiet'], pre: 'int f(int a) { return nap(2, a + 1); } int g(int b) { return nap(2, b * 10); } int h(int b) { return nap(4, b * 100); } int n(int c, int d) { return c + d; }', post: 'System.out.println(foo(1) + " in " + units(() -> foo(1)) + " units; synchronous would be 8")', out: '220 in 6 units; synchronous would be 8' }, code: J`int foo(int a) {
    CompletableFuture<Integer> cfB = CompletableFuture.<Integer>supplyAsync(() -> f(a));
    CompletableFuture<Integer> cfC = cfB.thenApply(b -> g(b));
    CompletableFuture<Integer> cfD = cfB.thenApplyAsync(b -> h(b));
    CompletableFuture<Integer> cfE = cfC.thenCombine(cfD, (c, d) -> n(c, d));
    return cfE.join();
}` },
        { html: 'Measured: with f = 2, g = 2 and h = 4 units it takes 6 units, not 8.' }
      ] }
    ] },

    { title: 'From synchronous to asynchronous: Recitation 10', mins: 60, stages: ['Worked examples', 'Guided practice', 'Exam application'], blocks: [
      { type: 'h', text: 'A translation table' },
      { type: 'table', head: ['Synchronous', 'Asynchronous'], rows: [
        ['<code>B b = f(a);</code> (start)', '<code>supplyAsync(() -&gt; f(a))</code>'],
        ['<code>C c = g(b);</code>', '<code>.thenApply(b -&gt; g(b))</code>'],
        ['<code>h(c);</code> with no result', '<code>.thenAccept(c -&gt; h(c))</code>'],
        ['<code>g(b)</code> where g already returns a CompletableFuture', '<code>.thenCompose(b -&gt; g(b))</code>'],
        ['<code>E e = i(c, d);</code>', '<code>cfC.thenCombine(cfD, (c, d) -&gt; i(c, d))</code>'],
        ['<code>return v;</code> already known', '<code>return completedFuture(v);</code>'],
        ['using the result', '<code>cf.join()</code>']
      ] },
      { type: 'exercise', id: 'd25v2-e1', level: 2, kind: 'Guided', concept: 'async', v: { pre: 'int f(int a) { return a + 1; } int g(int b) { return b * 2; } int h(int c) { return c - 3; } void show(int c) { System.out.println("shown " + c); } int i(int c, int d) { return c * d; }', post: 'System.out.println(one(4).join()); two(4).join(); System.out.println(three(4).join());', out: '7\nshown 10\n20' }, title: 'Recitation 10, Question 2', prompt: 'Convert each; each method returns the future, without join.<br>(a) <code>b = f(a); c = g(b); d = h(c);</code> → <code>one(a)</code><br>(b) <code>b = f(a); c = g(b); show(c);</code> (show returns nothing) → <code>two(a)</code><br>(c) <code>b = f(a); c = g(b); d = h(b); e = i(c, d);</code> → <code>three(a)</code>', hints: ['(b) What is the type of a future without a value?', '(c) Draw the graph. Where is the fork, where the join?'], solution: J`CompletableFuture<Integer> one(int a) {
    return CompletableFuture.<Integer>supplyAsync(() -> f(a))
        .thenApply(b -> g(b))
        .thenApply(c -> h(c));
}

CompletableFuture<Void> two(int a) {
    return CompletableFuture.<Integer>supplyAsync(() -> f(a))
        .thenApply(b -> g(b))
        .thenAccept(c -> show(c));
}

CompletableFuture<Integer> three(int a) {
    CompletableFuture<Integer> cfb = CompletableFuture.<Integer>supplyAsync(() -> f(a));
    CompletableFuture<Integer> cfc = cfb.thenApply(b -> g(b));
    CompletableFuture<Integer> cfd = cfb.thenApplyAsync(b -> h(b));
    return cfc.thenCombine(cfd, (c, d) -> i(c, d));
}` },
      { type: 'steps', title: 'Methods with branches, and chains of asynchronous methods', steps: [
        { html: 'Given: <code>int baz(int x) { if (x == 0) { return 0; } else { return work(x); } }</code>, to be converted so that the slow part runs asynchronously.' },
        { html: 'The return type must be the same in both branches: CompletableFuture&lt;Integer&gt;. The quick branch has its value already: <b>completedFuture</b>.', v: { use: ['quiet'], pre: 'int work(int x) { return nap(1, x * x); }', post: 'System.out.println(baz(0).join() + " " + baz(5).join())', out: '0 25' }, code: J`CompletableFuture<Integer> baz(int x) {
    return x == 0
        ? CompletableFuture.<Integer>completedFuture(0)
        : CompletableFuture.<Integer>supplyAsync(() -> work(x));
}` },
        { html: 'Now <code>int z = bar(baz(5));</code>, where bar has also become asynchronous, <code>CompletableFuture&lt;Integer&gt; bar(int y)</code>. The next step returns a future: <b>thenCompose</b>. <code>baz(5).thenCompose(y -&gt; bar(y))</code>.' },
        { html: '<b>A mistake to avoid:</b> <code>bar(baz(5).join())</code>. It gives the right value, but blocks the main thread in the middle and throws the whole advantage away.' }
      ] },
      { type: 'h', text: 'Many at once, and failures' },
      { type: 'code', v: { pre: '', out: 'done!\n-1' }, code: J`CompletableFuture<Integer> p = CompletableFuture.<Integer>supplyAsync(() -> 1);
CompletableFuture<Integer> q = CompletableFuture.<Integer>supplyAsync(() -> 2);

CompletableFuture<Void> all = CompletableFuture.allOf(p, q)     // finished when all are finished
    .thenRun(() -> System.out.println("done!"));
all.join();

int safe = CompletableFuture.<Integer>supplyAsync(() -> 1 / 0)
    .thenApply(x -> x + 1)                                       // skipped
    .handle((value, ex) -> ex == null ? value : -1)              // either a value or an exception
    .join();
System.out.println(safe);` },
      { type: 'p', html: 'An exception inside a future travels along the chain, as in the Try context: later thenApply steps are skipped. <code>handle</code> receives (value, exception), one of which is null, and turns either into a normal value. Without it, <code>join()</code> throws a CompletionException that wraps the original.' }
    ] },

    { title: 'Possible orders and total time', mins: 55, stages: ['Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'Two typical MCQs: "Which output is <b>not</b> possible?" and "How long does it take?". Both are solved with the graph.' },
      { type: 'steps', title: 'After 2425S2 Q13 and Q14', intro: 'Each task waits for an unknown time, then prints its number.', steps: [
        { html: 'The program (CF stands for CompletableFuture):', code: J`v1 = CF.supplyAsync(() -> { delay(); print("1"); return 1; });
v2 = CF.supplyAsync(() -> { delay(); print("2"); return 2; });
v3 = CF.supplyAsync(() -> { delay(); print("3"); return 3; });
v4 = v3.thenComposeAsync(x -> { delay(); print("4"); … });
v5 = v1.thenApply(x -> { v2.join(); delay(); print("5"); return 5; });
v6 = v4.thenCombine(v5, (x, y) -> { delay(); print("6"); return 6; });` },
        { html: '<b>Write each dependency as "before".</b> v4 follows v3: 3 before 4. v5 follows v1 and joins v2 inside: 1 before 5, 2 before 5. v6 needs both: 4 before 6, 5 before 6. Nothing else is fixed.' },
        { html: '<b>Test each option</b> only against these five rules. 123456: fine. 125346: fine (3 before 4 ✓). 231546: fine. 324156: fine. All possible, so the answer is "None of the above".' },
        { html: '<b>What would be impossible?</b> 412356 (4 before 3); 152346 (5 before 2); 123465 (6 before 5).' },
        { html: '<b>Time,</b> with 1 second per delay and enough processors. Level by level: v1, v2, v3 end at 1. v4 = 1 + 1 = 2. v5 begins when v1 <i>and</i> v2 are finished: 1 + 1 = 2. v6 = max(2, 2) + 1 = <b>3</b> seconds.' },
        { html: 'Formula: <b>finish time = the latest finish among the things it needs + its own duration.</b>', v: { use: ['quiet'], post: 'System.out.println(units(() -> run()))', out: '6' }, code: J`Integer run() {                        // the same graph; every delay is 2 units, so 3 delays = 6
    CompletableFuture<Integer> v1 = CompletableFuture.<Integer>supplyAsync(() -> nap(2, 1), Executors.newCachedThreadPool());
    CompletableFuture<Integer> v2 = CompletableFuture.<Integer>supplyAsync(() -> nap(2, 2), Executors.newCachedThreadPool());
    CompletableFuture<Integer> v3 = CompletableFuture.<Integer>supplyAsync(() -> nap(2, 3), Executors.newCachedThreadPool());
    CompletableFuture<Integer> v4 = v3.thenApplyAsync(x -> nap(2, 4), Executors.newCachedThreadPool());
    CompletableFuture<Integer> v5 = v1.thenApply(x -> { v2.join(); return nap(2, 5); });
    return v4.thenCombine(v5, (x, y) -> nap(2, 6)).join();
}` },
        { html: '(The <code>Executors.newCachedThreadPool()</code> argument only makes sure that there are enough threads for the measurement. You will not need it in the exam.)' }
      ] },
      { type: 'exercise', id: 'd25v2-e2', level: 3, kind: 'Prediction', concept: 'async', title: 'Orders and time', prompt: 'a: 3 s, needs nothing. b: 1 s, needs nothing. c = b.thenApplyAsync(…), 1 s. d = a.thenCombine(c, …), 2 s. Each prints its letter at its end.<br>(1) List the "before" rules. (2) How long in total? (3) Which are possible: abcd, bacd, bcad, cbad, bcda? (4) With exactly these times, what is the actual order?', hints: ['(4) Compute the finish time of each.'], solution: '(1) b before c; a before d; c before d\n(2) a ends at 3; b at 1; c at 2; d = max(3, 2) + 2 = 5 seconds\n(3) By the rules alone: abcd, bacd, bcad are possible;\n    cbad breaks "b before c"; bcda breaks "a before d"\n(4) b (1), c (2), a (3), d (5): bcad', solLang: 'text' },
      { type: 'predict', id: 'd25v2-p1', concept: 'async', rows: 6, v: { use: ['slow'], pre: 'void pause() { try { Thread.sleep(30); } catch (InterruptedException e) { } }', block: true }, q: '<code>slow(name, units, result)</code> prints "name starts", waits that many units, prints "name done" and returns the result. <code>pause()</code> waits for an instant. What is printed, in this order?', code: J`CompletableFuture<Integer> a = CompletableFuture.<Integer>supplyAsync(() -> slow("A", 1, 1));
pause();
int b = slow("B", 4, 2);
int c = a.thenApply(x -> slow("C", 1, x + 1)).join();
System.out.println(b + c);`, answer: 'A starts\nB starts\nA done\nB done\nC starts\nC done\n4', explain: 'A starts on another thread; after a tiny pause B runs on the main thread. A finishes during B. The callback C is attached only after B is done; since A has long finished, C starts at once. 2 + 2 = 4.' }
    ] },

    { title: 'Exam application: fetching web pages (2223S1 Q5)', mins: 45, stages: ['Exam application', 'Worked examples'], blocks: [
      { type: 'p', html: 'Given <code>int processUrl(String url)</code>, which fetches a page and counts its words (slowly), and a list of urls. (a) 4 marks: a program fragment that totals the words, with the fetching done <b>lazily</b>, on demand. The question adds that web pages change: the same url may give different content at different times. (b) 4 marks: the total in the <b>least time</b>, since the pages are independent.' },
      { type: 'steps', title: '(a) Lazily', steps: [
        { html: '"Only on demand" means: a recipe, a Supplier.' },
        { html: '<b>Supplier or the caching Lazy?</b> The remark about changing pages is the clue. A cached value would be out of date, and each demand should fetch afresh. So a plain Supplier. (Reading such remarks closely is worth marks.)', v: { pre: 'int processUrl(String u) { System.out.println("fetch " + u); return u.length(); }\nList<String> urls = List.of("abc.xyz", "cde.qpr");', post: 'System.out.println("nothing fetched yet"); System.out.println(total.get());', out: 'nothing fetched yet\nfetch abc.xyz\nfetch cde.qpr\n14' }, code: J`Supplier<Integer> total = () -> urls.stream()
    .map(u -> processUrl(u))
    .reduce(0, (x, y) -> x + y);

// total.get() fetches the pages now` }
      ] },
      { type: 'steps', title: '(b) As fast as possible', steps: [
        { html: 'Start one asynchronous task per url: a Stream&lt;CompletableFuture&lt;Integer&gt;&gt;.' },
        { html: '<b>The laziness trap.</b> This looks right, and is slow:<br><code>urls.stream().map(u -&gt; supplyAsync(() -&gt; processUrl(u))).map(cf -&gt; cf.join()).reduce(0, …)</code><br>Streams work <b>element by element</b> (Day 10): the first url is started <i>and joined</i> before the second is even started. Purely sequential!' },
        { html: '<b>Remedy 1:</b> start them all first with <code>toList()</code>, then join in a second stream.' },
        { html: '<b>Remedy 2, more elegant:</b> do not join inside at all; combine the futures. Two futures of numbers become one with thenCombine, so: reduce, with a completed 0 as identity.', v: { use: ['quiet'], pre: 'int processUrl(String u) { return nap(3, u.length()); }\nList<String> urls = List.of("abc.xyz", "cde.qpr", "xyz.abc");', post: J`int trap() { return urls.stream().map(u -> CompletableFuture.<Integer>supplyAsync(() -> processUrl(u))).map(c -> c.join()).reduce(0, (x, y) -> x + y); }
System.out.println(total() + " " + (units(() -> trap()) >= 9) + " " + (units(() -> total()) < units(() -> trap())));`, out: '21 true true' }, code: J`int total() {
    return urls.stream()
        .map(u -> CompletableFuture.<Integer>supplyAsync(() -> processUrl(u)))
        .reduce(CompletableFuture.<Integer>completedFuture(0),
            (a, b) -> a.thenCombine(b, (x, y) -> x + y))
        .join();
}` },
        { html: '<b>Alternative:</b> <code>urls.stream().parallel().map(u -&gt; processUrl(u)).reduce(0, (x, y) -&gt; x + y)</code>. A parallel stream also fits: independent elements, heavy work, associative +. Mention why it is safe.' }
      ] },
      { type: 'exercise', id: 'd25v2-e3', level: 4, kind: 'Exam transfer', concept: 'async', v: { use: ['quiet'], pre: 'int price(String shop) { return nap(2, shop.length() * 10); }', post: 'System.out.println(cheapest(List.of("lazada", "abc", "qoo10")) + " " + (units(() -> cheapest(List.of("a", "b"))) < 4) + " " + cheapest(List.of()));', out: 'Optional[30] true Optional.empty' }, title: 'The best price', prompt: '<code>int price(String shop)</code> is slow. Write <code>Optional&lt;Integer&gt; cheapest(List&lt;String&gt; shops)</code>: the lowest price, asking all shops at the same time; empty if there are no shops.', hints: ['No sensible identity for "lowest", hence the one-argument reduce.', 'It gives an Optional of a future. How do you get to an Optional of a number?'], solution: J`Optional<Integer> cheapest(List<String> shops) {
    return shops.stream()
        .map(s -> CompletableFuture.<Integer>supplyAsync(() -> price(s)))
        .reduce((a, b) -> a.thenCombine(b, (x, y) -> Math.min(x, y)))
        .map(cf -> cf.join());
}`, explain: 'The last map belongs to the Optional. At that moment all requests are already under way.' }
    ] },

    { title: 'Practice, exam connection and consolidation', mins: 40, stages: ['Independent practice', 'Exam application', 'Consolidation'], blocks: [
      { type: 'exercise', id: 'd25v2-e4', level: 3, kind: 'Implementation', concept: 'async', v: { use: ['quiet'], pre: J`CompletableFuture<Integer> findUser(String n) { return CompletableFuture.<Integer>supplyAsync(() -> nap(1, n.length())); }
CompletableFuture<Integer> credit(int id) { return CompletableFuture.<Integer>supplyAsync(() -> nap(1, id * 100)); }
CompletableFuture<Integer> debt(int id) { return CompletableFuture.<Integer>supplyAsync(() -> nap(1, id * 30)); }`, post: 'System.out.println(balance("anna").join() + " " + (units(() -> balance("anna").join()) <= 2));', out: '280 true' }, title: 'Compose and combine', prompt: 'Three asynchronous methods: <code>findUser(name)</code> → future of an id; <code>credit(id)</code> and <code>debt(id)</code> → futures of amounts. Write <code>balance(name)</code> → future of credit − debt, with credit and debt fetched at the same time.', hints: ['After findUser comes an asynchronous step: thenCompose.', 'Inside, for a known id: combine two futures.'], solution: J`CompletableFuture<Integer> balance(String name) {
    return findUser(name)
        .thenCompose(id -> credit(id)
            .thenCombine(debt(id), (c, d) -> c - d));
}`, explain: 'credit(id) and debt(id) are both called, and therefore started, before thenCombine waits for anything.' },
      { type: 'exercise', id: 'd25v2-e5', level: 2, kind: 'Debugging', concept: 'async', v: { use: ['quiet'], pre: 'int f(int x) { return nap(2, x + 1); } int g(int x) { return nap(2, x * 2); }', post: 'System.out.println(both(3) + " " + (units(() -> both(3)) < 4));', out: '10 true' }, title: 'Asynchronous in name only', prompt: 'This should take 2 units (f and g are independent, 2 each) but takes 4. Why? Fix it.', code: J`int both(int x) {
    int a = CompletableFuture.<Integer>supplyAsync(() -> f(x)).join();
    int b = CompletableFuture.<Integer>supplyAsync(() -> g(x)).join();
    return a + b;
}`, hints: ['When does the second task begin?'], solution: J`int both(int x) {
    CompletableFuture<Integer> a = CompletableFuture.<Integer>supplyAsync(() -> f(x));
    CompletableFuture<Integer> b = CompletableFuture.<Integer>supplyAsync(() -> g(x));
    return a.thenCombine(b, (p, q) -> p + q).join();
}`, explain: 'The first join() blocked before g had been started. Start everything, then join once.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Draw the graph: nodes are tasks, arrows are "needs". Total time = the longest path.',
        'supplyAsync starts immediately on another thread. join() waits.',
        'thenApply = map, thenCompose = flatMap, thenCombine = two results into one.',
        'At a fork, use an Async variant for at least one branch.',
        'Start everything first; join once, at the end. Never join in the middle of a lazy stream.',
        'Possible orders: write the "before" rules and test each option against them.'
      ] },
      { type: 'h', text: 'The contexts, side by side' },
      { type: 'table', head: ['Context', 'of', 'map', 'flatMap', 'leave with'], rows: [
        ['Optional / Maybe', 'of', 'map', 'flatMap', 'orElse'],
        ['Stream', 'of', 'map', 'flatMap', 'reduce, toList, …'],
        ['Lazy', 'of(supplier)', 'map', 'flatMap', 'get'],
        ['Try', 'of(supplier)', 'map', 'flatMap', 'tryCatch'],
        ['Log', 'of', 'map', 'flatMap', 'getLog and the value'],
        ['CompletableFuture', 'completedFuture, supplyAsync', 'thenApply', 'thenCompose', 'join']
      ] },
      { type: 'mcq', id: 'd25v2-m2', concept: 'async', q: '<code>CompletableFuture&lt;Integer&gt; g(int x)</code> is asynchronous. <code>cf.thenApply(x -&gt; g(x))</code> has the type:', options: ['CompletableFuture&lt;Integer&gt;', 'CompletableFuture&lt;CompletableFuture&lt;Integer&gt;&gt;', 'Integer', 'CompletableFuture&lt;Void&gt;'], answer: 1, explain: 'map wraps what the function returns, here another future. Use thenCompose.' },
      { type: 'mcq', id: 'd25v2-m3', concept: 'async', q: 'What is the difference between Lazy.of(s) and supplyAsync(s)?', options: ['None', 'Lazy runs s when asked; supplyAsync starts s at once, elsewhere', 'supplyAsync runs s when join is called', 'Lazy uses another thread'], answer: 1, explain: 'join only waits for something that is already running.' },
      { type: 'checklist', id: 'd25v2-mastery', title: 'Mastery checkpoint', items: ['Recitation 10 Q2 converted correctly, all three parts', 'I can compute the total time from a graph', 'I can say which orders are possible, using "before" rules', 'I can explain why joining inside a stream\'s map is slow'] },
      { type: 'p', html: 'Next: <a href="#/day/26">Day 26: integration</a>, the last new material.' }
    ] }
  ]
}); })();
