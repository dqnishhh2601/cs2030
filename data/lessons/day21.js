(() => { const J = String.raw;
const MAYBE = J`class Maybe<T> {
    private final T value;                       // null means "empty"; it never leaves this class

    private Maybe(T value) {
        this.value = value;
    }

    static <T> Maybe<T> of(T value) {
        return new Maybe<T>(value);
    }

    static <T> Maybe<T> empty() {
        return new Maybe<T>(null);
    }

    private boolean isPresent() {
        return this.value != null;
    }

    private T get() {
        return this.value;
    }

    <R> Maybe<R> map(Function<? super T, ? extends R> mapper) {
        if (this.isPresent()) {
            return Maybe.<R>of(mapper.apply(this.get()));
        }
        return Maybe.<R>empty();
    }

    <R> Maybe<R> flatMap(Function<? super T, ? extends Maybe<? extends R>> mapper) {
        if (this.isPresent()) {
            Maybe<? extends R> result = mapper.apply(this.get());
            return Maybe.<R>of(result.get());
        }
        return Maybe.<R>empty();
    }

    Maybe<T> filter(Predicate<? super T> predicate) {
        if (this.isPresent() && !predicate.test(this.get())) {
            return Maybe.<T>empty();
        }
        return this;
    }

    void ifPresent(Consumer<? super T> action) {
        if (this.isPresent()) {
            action.accept(this.get());
        }
    }

    T orElse(T other) {
        return this.isPresent() ? this.get() : other;
    }

    T orElseGet(Supplier<? extends T> supplier) {
        return this.isPresent() ? this.get() : supplier.get();
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj instanceof Maybe<?> other) {
            return this.isPresent()
                ? this.get().equals(other.get())
                : !other.isPresent();
        }
        return false;
    }

    @Override
    public String toString() {
        return this.isPresent() ? "Maybe[" + this.get() + "]" : "Maybe.empty";
    }
}`;
const LAZY = J`class Lazy<T> implements Supplier<T> {
    private final Supplier<? extends T> supplier;
    private Optional<T> cache;                   // not final: filled at most once

    private Lazy(Supplier<? extends T> supplier) {
        this.supplier = supplier;
        this.cache = Optional.<T>empty();
    }

    static <T> Lazy<T> of(Supplier<? extends T> supplier) {
        return new Lazy<T>(supplier);
    }

    public T get() {
        return this.cache.orElseGet(() -> this.compute());
    }

    private T compute() {
        T value = this.supplier.get();
        this.cache = Optional.<T>of(value);
        return value;
    }

    <R> Lazy<R> map(Function<? super T, ? extends R> mapper) {
        return Lazy.<R>of(() -> mapper.apply(this.get()));
    }

    <R> Lazy<R> flatMap(Function<? super T, ? extends Lazy<? extends R>> mapper) {
        return Lazy.<R>of(() -> mapper.apply(this.get()).get());
    }
}`;
registerLesson(21, {
  lib: { maybe: MAYBE, lazy: LAZY, foo: 'int foo() { System.out.println("foo runs"); return 1; }' },
  sections: [
    { title: 'Why build what Java already has?', mins: 20, stages: ['Motivation'], blocks: [
      { type: 'recall', day: 20, sec: 2, html: 'A <b>computation context</b> wraps a value, handles one complication, and lets you send functions in with map and flatMap.' },
      { type: 'p', html: 'Yesterday you used a context. Today you write two. There are three reasons why this is worth a full day.' },
      { type: 'list', ordered: true, items: [
        '<b>It is examined directly.</b> "Implement a context with of, map and flatMap" is a recurring type of structured question, usually with a context you have never seen. The skill is transferable: they all have the same skeleton.',
        '<b>It removes the mystery.</b> After writing map yourself, you will never again wonder what it does.',
        '<b>It exercises everything so far:</b> generic classes, factory methods, wildcards, functional interfaces, equals.'
      ] },
      { type: 'p', html: 'The course gives you its own version of Optional, called <code>Maybe</code>, in which get and isPresent are private. We build that first. The second context, <code>Lazy</code>, comes from Recitation 6 and is about <i>when</i> things are computed.' }
    ] },

    { title: 'Maybe, part 1: the box and map', mins: 45, stages: ['Syntax breakdown', 'Technical', 'Worked examples'], blocks: [
      { type: 'steps', title: 'The skeleton of any context', steps: [
        { html: '<b>What must be stored?</b> For Maybe: one value of type T, or nothing. We allow the field to be null internally to represent "nothing". Is that not forbidden? What is forbidden is letting null <b>escape</b>. Here it is private, and every method checks it, so no client can ever see it. (One could also write two subclasses; the exercise at the end does that.)' },
        { html: '<b>How is a box made?</b> Private constructor, public factories <code>of</code> and <code>empty</code>. A static method cannot use the class\'s T, so each declares its own &lt;T&gt; (Day 18).', v: { post: 'System.out.println(Maybe.<Integer>of(5) + " " + Maybe.<Integer>empty())', out: 'Maybe[5] Maybe.empty' }, code: J`class Maybe<T> {
    private final T value;

    private Maybe(T value) {
        this.value = value;
    }

    static <T> Maybe<T> of(T value) {
        return new Maybe<T>(value);
    }

    static <T> Maybe<T> empty() {
        return new Maybe<T>(null);
    }

    private boolean isPresent() {
        return this.value != null;
    }

    private T get() {
        return this.value;
    }

    @Override
    public String toString() {
        return this.isPresent() ? "Maybe[" + this.get() + "]" : "Maybe.empty";
    }
}` },
        { html: '<b>map: write its type first.</b> It receives a function from T to some R, and returns a Maybe of R. R is not known until map is called, so map declares &lt;R&gt;: <code>&lt;R&gt; Maybe&lt;R&gt; map(Function&lt;T, R&gt; mapper)</code>.' },
        { html: '<b>Then generalise with PECS.</b> We hand T to the mapper (it consumes T): <code>? super T</code>. We receive an R (it produces R): <code>? extends R</code>.' },
        { html: '<b>Then the body, in two cases.</b> Present: apply the function to the value and wrap the result. Empty: return an empty box <i>of the new type</i>.', code: J`<R> Maybe<R> map(Function<? super T, ? extends R> mapper) {
    if (this.isPresent()) {
        return Maybe.<R>of(mapper.apply(this.get()));
    }
    return Maybe.<R>empty();
}` },
        { html: 'This if is the <b>only</b> place where presence is checked for mapping, for everybody, for ever. That is the point of a context: the check is written once, inside, instead of a hundred times by its clients. Lecture 7 calls this the <b>abstraction principle</b>: factor out what is common, and pass in what varies (the function).' }
      ] },
      { type: 'mcq', id: 'd21v2-m1', concept: 'contexts', q: 'In the empty case, why can map not simply <code>return this;</code>?', options: ['this is private', 'this is a Maybe&lt;T&gt;, and a Maybe&lt;R&gt; is required', 'It would be too slow', 'It would return null'], answer: 1, explain: 'T and R may differ, and generics are invariant. In filter, where the type does not change, returning this is fine.' }
    ] },

    { title: 'Maybe, part 2: flatMap, filter, equals and the rest', mins: 55, stages: ['Technical', 'Worked examples', 'Guided practice'], blocks: [
      { type: 'steps', title: 'flatMap', steps: [
        { html: '<b>Type first.</b> The function itself returns a box: T → Maybe&lt;R&gt;. So <code>&lt;R&gt; Maybe&lt;R&gt; flatMap(Function&lt;T, Maybe&lt;R&gt;&gt; mapper)</code>.' },
        { html: '<b>PECS, outside.</b> The mapper consumes a T: <code>? super T</code>. It produces a box: <code>? extends Maybe&lt;…&gt;</code>.' },
        { html: '<b>PECS, inside.</b> That box in turn produces an R: <code>Maybe&lt;? extends R&gt;</code>. Altogether:<br><code>Function&lt;? super T, ? extends Maybe&lt;? extends R&gt;&gt; mapper</code>. This is the most complicated type in the module. Do not memorise it as a string: rebuild it from the inside out, "R, in a Maybe, out of a function from T".' },
        { html: '<b>Body.</b> The mapper already returns a box, so we must not wrap it again. If all types matched we would just <code>return mapper.apply(this.get());</code>. With the wildcard, the result is a Maybe&lt;? extends R&gt;, which is not a Maybe&lt;R&gt; (invariance), so we open it and re-wrap. We may: we are inside class Maybe.', v: { use: ['maybe'], post: 'System.out.println(Maybe.<Integer>of(2).flatMap(x -> Maybe.<Integer>of(x + 1)) + " " + Maybe.<Integer>of(2).map(x -> Maybe.<Integer>of(x + 1)) + " " + Maybe.<Integer>of(2).flatMap(x -> Maybe.<Integer>empty()))', out: 'Maybe[3] Maybe[Maybe[3]] Maybe.empty' }, code: J`// inside class Maybe<T>
//    <R> Maybe<R> flatMap(Function<? super T, ? extends Maybe<? extends R>> mapper) {
//        if (this.isPresent()) {
//            Maybe<? extends R> result = mapper.apply(this.get());
//            return Maybe.<R>of(result.get());
//        }
//        return Maybe.<R>empty();
//    }` },
        { html: '<b>Compare the last lines.</b> map: <i>wrap</i> what the function gives. flatMap: <i>do not wrap again</i>. That one difference is the whole difference.' }
      ] },
      { type: 'h', text: 'equals for a generic class' },
      { type: 'p', html: 'When are two Maybes equal? Both empty; or both present with equal contents. Using the pattern of Day 15, one detail is new: <code>obj instanceof Maybe&lt;?&gt; other</code>. We cannot test for <code>Maybe&lt;T&gt;</code>, because Java forgets type arguments when the program runs (this is called <b>type erasure</b>): at runtime there is only Maybe. So we say "a Maybe of something", and let the contents\' own equals decide.' },
      { type: 'explain', title: 'The complete Maybe<T>', v: { post: J`Maybe<Integer> m = Maybe.<Integer>of(12);
System.out.println(m.map(x -> x + 1) + " " + m.filter(x -> x > 20) + " " + m.filter(x -> x > 20).orElse(-1));
System.out.println(m.equals(Maybe.<Integer>of(12)) + " " + Maybe.empty().equals(Maybe.<String>empty()) + " " + m.equals(Maybe.<Integer>empty()) + " " + Maybe.empty().equals(m));
Maybe<Number> n = m.map(x -> x * 2); System.out.println(n);
m.ifPresent(x -> System.out.println("got " + x));`, out: 'Maybe[13] Maybe.empty -1\ntrue true false false\nMaybe[24]\ngot 12' }, code: MAYBE, notes: {
        '16-22': '<b>Private.</b> Java\'s Optional makes these public, which invites misuse. The course does not.',
        '31-37': 'flatMap: result is opened and re-wrapped as a Maybe&lt;R&gt;. If result is empty, result.get() is null and of(null) is an empty Maybe, which is what we want.',
        '39-44': 'filter can only empty the box. It never changes the value or the type, so <code>return this</code> is right in the other cases.',
        '46-50': 'A Consumer is run for its effect; nothing is returned.',
        '52-54': 'orElse receives an already computed value.',
        '56-58': 'orElseGet receives a recipe and calls it only in the empty branch. The ternary operator evaluates only the branch it needs.',
        '65-69': 'If this is present, compare contents: <code>this.get().equals(other.get())</code>; if other is empty, that compares with null and gives false. If this is empty, they are equal exactly when other is empty too.'
      } },
      { type: 'exercise', id: 'd21v2-e1', level: 3, kind: 'Implementation', concept: 'contexts', v: { use: [], code: MAYBE.replace('    void ifPresent', J`    Maybe<T> or(Supplier<? extends Maybe<? extends T>> supplier) {
        if (this.isPresent()) {
            return this;
        }
        Maybe<? extends T> other = supplier.get();
        return Maybe.<T>of(other.get());
    }

    void ifPresent`), post: 'System.out.println(Maybe.<Integer>empty().or(() -> Maybe.<Integer>of(7)) + " " + Maybe.<Integer>of(1).or(() -> { System.out.println("never"); return Maybe.<Integer>of(7); }));', out: 'Maybe[7] Maybe[1]' }, title: 'Add or', prompt: 'Write <code>or</code> for Maybe: if present, this box itself; otherwise the box provided by a Supplier. Derive the type first, with wildcards.', hints: ['The supplier produces a Maybe&lt;T&gt;. How general can both levels be?', '<code>Supplier&lt;? extends Maybe&lt;? extends T&gt;&gt;</code>.'], solution: J`Maybe<T> or(Supplier<? extends Maybe<? extends T>> supplier) {
    if (this.isPresent()) {
        return this;
    }
    Maybe<? extends T> other = supplier.get();
    return Maybe.<T>of(other.get());
}` },
      { type: 'note', kind: 'tip', html: 'Now close this page and write Maybe from a blank file: of, empty, map, flatMap, filter, orElse, toString. Fifteen minutes. This is the most valuable single exercise of the week.' }
    ] },

    { title: 'Eager and lazy: a Supplier is a recipe', mins: 35, stages: ['Intuition', 'Technical', 'Contrast'], blocks: [
      { type: 'recall', day: 20, sec: 5, html: '<code>orElse(foo())</code> runs foo in any case. <code>orElseGet(() -&gt; foo())</code> runs it only when needed.' },
      { type: 'p', html: 'Look closely at the difference between these two lines. It is the subject of the rest of the day.' },
      { type: 'code', lang: 'jshell', code: J`jshell> int a = foo()
foo runs
a ==> 1
jshell> Supplier<Integer> s = () -> foo()
jshell> s.get()
foo runs
$.. ==> 1
jshell> s.get()
foo runs
$.. ==> 1`, v: { use: ['foo'], loose: true } },
      { type: 'p', html: '<code>foo()</code> is a cake. <code>() -&gt; foo()</code> is a <b>recipe</b> for a cake. Handing someone a recipe costs nothing; the baking happens when, and each time, someone follows it, that is, calls <code>get()</code>. Wrapping an expression in <code>() -&gt;</code> <b>delays</b> it. The <g>Supplier</g> interface is the standard type for a delayed value.' },
      { type: 'h', text: 'When a delay is necessary, not just nice' },
      { type: 'p', html: 'In your Lab 4, service times are supplied "on demand": a random service time may be drawn only when a customer is really served. If a time were drawn for each arriving customer, including those who leave, every later customer would receive somebody else\'s number and the output would be wrong. Here is the same issue in the laundry room of Day 13:' },
      { type: 'code', v: { post: J`Iterator<Double> data = List.of(1.0, 0.5, 2.0).iterator();
Supplier<Double> times = () -> { double t = data.next(); System.out.println("drew " + t); return t; };
Machine m = new Machine(0.0, times);
System.out.println(m.canTake(0.2));
Machine n = m.use(0.2);
System.out.println(n.canTake(1.0) + " " + n.canTake(1.3));`, out: 'true\ndrew 1.0\nfalse true' }, code: J`class Machine {
    private final double freeFrom;
    private final Supplier<Double> washTimes;      // a recipe, not a number

    Machine(double freeFrom, Supplier<Double> washTimes) {
        this.freeFrom = freeFrom;
        this.washTimes = washTimes;
    }

    boolean canTake(double time) {                 // asking draws nothing
        return time >= this.freeFrom;
    }

    Machine use(double time) {                     // exactly one draw per real use
        return new Machine(time + this.washTimes.get(), this.washTimes);
    }
}` },
      { type: 'note', kind: 'warn', html: 'The slides stress it for good reason: call <code>get()</code> <b>exactly once</b> for each customer served. If you need the value twice, for example in the new state and in the message, call it once and keep it in a local variable. Calling get() again draws a new number.' },
      { type: 'predict', id: 'd21v2-p1', concept: 'lazy', rows: 4, q: 'What is printed?', code: J`int ping(int n) {
    System.out.println("ping " + n);
    return n;
}
int pick(boolean b, int x, Supplier<Integer> y) {
    return b ? x : y.get();
}
System.out.println(pick(true, ping(1), () -> ping(2)));
System.out.println(pick(false, 0, () -> ping(3)));`, answer: 'ping 1\n1\nping 3\n3', explain: 'ping(1) is an ordinary argument: evaluated before the call. () -> ping(2) is never followed. In the second call the recipe is followed.' }
    ] },

    { title: 'Lazy: compute late, and only once', mins: 60, stages: ['Motivation', 'Worked examples', 'Execution walkthrough'], blocks: [
      { type: 'p', html: 'A Supplier delays, but repeats: each get() bakes a new cake. If the computation is slow, we want <b>at most one</b> run: compute at the first request, then remember. This is what Recitation 6\'s <code>Lazy&lt;T&gt;</code> does. Storing a result for reuse is called <b>caching</b>.' },
      { type: 'steps', title: 'Recitation 6, (a): add a cache', steps: [
        { html: 'Start from a Lazy that simply wraps a supplier. Its get() calls the supplier every time.' },
        { html: 'Add a field for the remembered value. It may be missing, so: <code>private Optional&lt;T&gt; cache</code>, initially empty. It cannot be final, because it must be filled later.' },
        { html: '<b>get(): "the cached value, or else compute it".</b> Say that sentence with Optional: <code>this.cache.orElseGet(() -&gt; compute())</code>.' },
        { html: '<b>Not orElse!</b> <code>this.cache.orElse(compute())</code> would evaluate compute() on every call, even when the cache is full: the eager trap from yesterday.' },
        { html: '<b>compute()</b> does three things: run the supplier, store the result, return it.', v: { pre: '', use: ['foo'], post: 'Lazy<Integer> z = Lazy.<Integer>of(() -> foo()); System.out.println("made"); System.out.println(z.get()); System.out.println(z.get());', out: 'made\nfoo runs\n1\n1' }, code: J`class Lazy<T> implements Supplier<T> {
    private final Supplier<? extends T> supplier;
    private Optional<T> cache;

    private Lazy(Supplier<? extends T> supplier) {
        this.supplier = supplier;
        this.cache = Optional.<T>empty();
    }

    static <T> Lazy<T> of(Supplier<? extends T> supplier) {
        return new Lazy<T>(supplier);
    }

    public T get() {
        return this.cache.orElseGet(() -> this.compute());
    }

    private T compute() {
        T value = this.supplier.get();
        this.cache = Optional.<T>of(value);
        return value;
    }
}` }
      ] },
      { type: 'trace', title: 'Two calls of get()', v: { use: ['foo', 'lazy'] }, code: J`Lazy<Integer> z = Lazy.<Integer>of(() -> foo());
System.out.println("made");
System.out.println(z.get());
System.out.println(z.get());`, steps: [
        { line: 1, note: 'Only the recipe is stored. foo has not run.', vars: [['z', '→ #1']], heap: [['#1', 'Lazy supplier=(() -> foo()), cache=empty']] },
        { line: 2, note: '', vars: [['z', '→ #1']], heap: [['#1', 'Lazy supplier=(() -> foo()), cache=empty']], out: 'made' },
        { line: 3, note: 'The cache is empty, so orElseGet calls compute(): foo runs and prints, 1 is stored in the cache and returned.', vars: [['z', '→ #1']], heap: [['#1', 'Lazy supplier=(() -> foo()), cache=[1]']], out: 'made\nfoo runs\n1' },
        { line: 4, note: 'The cache is full, so orElseGet returns its content at once. foo does not run again.', vars: [['z', '→ #1']], heap: [['#1', 'Lazy supplier=(() -> foo()), cache=[1]']], out: 'made\nfoo runs\n1\n1' }
      ] },
      { type: 'p', html: '<b>Is Lazy immutable?</b> One field changes, so strictly speaking no. But no client can tell: get() always returns the same value. The recitation\'s phrase is <b>observably immutable</b>. This is the one place in the module where a non-final field is accepted.' },
      { type: 'h', text: 'map must be lazy too' },
      { type: 'p', html: 'What should <code>z.map(x -&gt; x + 1)</code> do? Return a new Lazy, <b>without computing anything</b>. The mapping should happen only if someone calls get() on the new one.' },
      { type: 'code', v: false, code: J`// WRONG: too eager. this.get() runs immediately, at the time of map
<R> Lazy<R> map(Function<? super T, ? extends R> mapper) {
    R r = mapper.apply(this.get());
    return Lazy.<R>of(() -> r);
}

// RIGHT: the whole computation is inside the recipe
<R> Lazy<R> map(Function<? super T, ? extends R> mapper) {
    return Lazy.<R>of(() -> mapper.apply(this.get()));
}` },
      { type: 'p', html: 'Both give the same final answers. The difference shows only in <b>when</b> foo prints, which is why test questions put a println in the supplier. To check your own version: is <code>this.get()</code> <i>inside</i> a <code>() -&gt;</code>? If not, it runs too early.' },
      { type: 'p', html: 'flatMap is the same idea. The mapper returns a Lazy, which must itself be opened with get(), all inside the recipe:' },
      { type: 'code', v: { use: ['foo', 'lazy'], post: J`Lazy<Integer> z = Lazy.<Integer>of(() -> foo());
Lazy<Integer> w = z.map(x -> x + 1);
Lazy<Integer> v = z.flatMap(x -> z.map(y -> y + x));
System.out.println("nothing yet");
System.out.println(w.get() + " " + v.get());`, out: 'nothing yet\nfoo runs\n2 2' }, code: J`//    <R> Lazy<R> flatMap(Function<? super T, ? extends Lazy<? extends R>> mapper) {
//        return Lazy.<R>of(() -> mapper.apply(this.get()).get());
//    }` , caption: 'z is used three times below, but foo runs once, because z caches.' },
      { type: 'exercise', id: 'd21v2-e2', level: 4, kind: 'Exam transfer', concept: 'lazy', v: { use: ['lazy'], code: J`Lazy<Integer> v1 = Lazy.<Integer>of(() -> { System.out.print("Eval 1;"); return 1; });
Lazy<Integer> v2 = Lazy.<Integer>of(() -> { System.out.print("Eval 2;"); return 2; });
Lazy<Integer> v3 = v1.map(x -> x + 2);
Lazy<Integer> v4 = v1.flatMap(x -> Lazy.<Integer>of(() -> { System.out.print("Eval 4;"); return x + 4; }));
List<Lazy<Integer>> xs = List.of(v1, v2, v3, v4);
System.out.print(xs.size());
System.out.print(xs.get(2).get());
System.out.print(xs.get(3).get());
System.out.print(xs.get(0).get());
System.out.print(xs.get(1).get());`, out: '4Eval 1;3Eval 4;51Eval 2;2' }, title: 'Trace four Lazies (after 2425S2 Q11)', prompt: 'Lazy caches as above. v1 prints <code>Eval 1;</code> and gives 1. v2 prints <code>Eval 2;</code> and gives 2. <code>v3 = v1.map(x -&gt; x + 2)</code>. <code>v4 = v1.flatMap(x -&gt; Lazy.of(() -&gt; { print "Eval 4;"; return x + 4; }))</code>. All four are put in a list xs. Then, all with print and no line breaks: <code>xs.size()</code>, <code>xs.get(2).get()</code>, <code>xs.get(3).get()</code>, <code>xs.get(0).get()</code>, <code>xs.get(1).get()</code>. Give the exact output.', hints: ['Creating them, and making the list, evaluates nothing.', '<code>xs.get(2)</code> is List\'s get; the second get() is Lazy\'s.', 'Keep a small table: is v1 cached yet?'], solution: 'print(xs.size())          4\nv3.get(): needs v1        Eval 1;   (v1 now cached as 1)   then prints 3\nv4.get(): v1 is cached, no print; new Lazy: Eval 4;       then prints 5\nv1.get(): cached                                           prints 1\nv2.get(): first time      Eval 2;                          prints 2\n\n4Eval 1;3Eval 4;51Eval 2;2', solLang: 'text', explain: 'The wrong options in the paper correspond to: evaluating eagerly at creation, and forgetting the cache (a second "Eval 1;").' }
    ] },

    { title: 'Practice: build a context you have never seen', mins: 60, stages: ['Independent practice', 'Exam application'], blocks: [
      { type: 'p', html: 'Use the same routine for each: What is stored? How is it created? map\'s type, then body: <i>do the context\'s job, wrap</i>. flatMap\'s type, then body: <i>do the context\'s job, combine, do not double-wrap</i>.' },
      { type: 'exercise', id: 'd21v2-e3', level: 3, kind: 'Implementation', concept: 'contexts', v: { post: J`Counted<Integer> c = Counted.<Integer>of(5).map(x -> x + 1).map(x -> x * 2);
System.out.println(c + " " + c.flatMap(x -> Counted.<String>of("v" + x).map(s -> s + "!")));`, out: '12 (2 steps) v12! (3 steps)' }, title: 'Counted: how many steps?', prompt: 'A <code>Counted&lt;T&gt;</code> holds a value and the number of map steps applied so far. <code>Counted.of(5).map(x -&gt; x + 1).map(x -&gt; x * 2)</code> displays <code>12 (2 steps)</code>. flatMap adds the steps counted inside the returned Counted to the current ones. Write of, map, flatMap, toString.', hints: ['Two fields. of starts at 0.', 'flatMap: let r be the returned Counted; the new value is r\'s, the new count is this count + r\'s count.'], solution: J`class Counted<T> {
    private final T value;
    private final int steps;

    private Counted(T value, int steps) {
        this.value = value;
        this.steps = steps;
    }

    static <T> Counted<T> of(T value) {
        return new Counted<T>(value, 0);
    }

    <R> Counted<R> map(Function<? super T, ? extends R> mapper) {
        return new Counted<R>(mapper.apply(this.value), this.steps + 1);
    }

    <R> Counted<R> flatMap(Function<? super T, ? extends Counted<? extends R>> mapper) {
        Counted<? extends R> r = mapper.apply(this.value);
        return new Counted<R>(r.value, this.steps + r.steps);
    }

    @Override
    public String toString() {
        return this.value + " (" + this.steps + " steps)";
    }
}`, explain: 'The course\'s Log class (Day 23) is this with a String in place of the count. (As Day 23 shows, counting inside map breaks one of the functor laws, so Counted is an exercise, not a well-behaved context.)' },
      { type: 'exercise', id: 'd21v2-e4', level: 4, kind: 'Implementation', concept: 'contexts', v: { post: J`Maybe2<Integer> m = Maybe2.<Integer>of(4);
System.out.println(m.map(x -> x * 2) + " " + m.filter(x -> x > 9) + " " + m.filter(x -> x > 9).map(x -> x / 0).orElse(-1) + " " + m.flatMap(x -> Maybe2.<String>of("n" + x)));`, out: 'Some[8] None -1 Some[n4]' }, title: 'Maybe without any null or if', prompt: 'Rewrite Maybe with <b>polymorphism</b>: an abstract class (call it Maybe2) with abstract map, flatMap, filter and orElse, and two private implementations, Some (holds a value) and None (holds nothing), displayed as <code>Some[8]</code> and <code>None</code>. Only filter may contain a condition.', hints: ['Static nested classes: <code>private static class Some&lt;T&gt; extends Maybe2&lt;T&gt; { … }</code> inside Maybe2.', 'What does None do for map? For orElse? Each method of each class is one line.', 'For flatMap with wildcards, simply use Function&lt;? super T, Maybe2&lt;R&gt;&gt; here.'], solution: J`abstract class Maybe2<T> {
    static <T> Maybe2<T> of(T value) {
        return new Some<T>(value);
    }

    static <T> Maybe2<T> empty() {
        return new None<T>();
    }

    abstract <R> Maybe2<R> map(Function<? super T, ? extends R> f);
    abstract <R> Maybe2<R> flatMap(Function<? super T, Maybe2<R>> f);
    abstract Maybe2<T> filter(Predicate<? super T> p);
    abstract T orElse(T other);

    private static class Some<T> extends Maybe2<T> {
        private final T value;
        Some(T value) { this.value = value; }
        @Override
        <R> Maybe2<R> map(Function<? super T, ? extends R> f) { return new Some<R>(f.apply(this.value)); }
        @Override
        <R> Maybe2<R> flatMap(Function<? super T, Maybe2<R>> f) { return f.apply(this.value); }
        @Override
        Maybe2<T> filter(Predicate<? super T> p) { return p.test(this.value) ? this : new None<T>(); }
        @Override
        T orElse(T other) { return this.value; }
        @Override
        public String toString() { return "Some[" + this.value + "]"; }
    }

    private static class None<T> extends Maybe2<T> {
        @Override
        <R> Maybe2<R> map(Function<? super T, ? extends R> f) { return new None<R>(); }
        @Override
        <R> Maybe2<R> flatMap(Function<? super T, Maybe2<R>> f) { return new None<R>(); }
        @Override
        Maybe2<T> filter(Predicate<? super T> p) { return this; }
        @Override
        T orElse(T other) { return other; }
        @Override
        public String toString() { return "None"; }
    }
}`, explain: '"Which case am I in?" is answered by which class the code is in: Day 14\'s lesson, applied to contexts. The same two-class design suits Try and the lists of Day 26.' },
      { type: 'exercise', id: 'd21v2-e5', level: 3, kind: 'Debugging', concept: 'lazy', v: { use: ['foo'], post: 'Slow<Integer> s = new Slow<Integer>(() -> foo()); Slow<Integer> t = s.map(x -> x + 1); System.out.println("start"); System.out.println(t.get() + " " + t.get());', out: 'start\nfoo runs\n2 2' }, title: 'Not lazy enough', prompt: 'This compiles and gives right values, but foo runs too early and too often. Find both faults.', code: J`class Slow<T> {
    private final Supplier<T> s;
    private Optional<T> cache = Optional.empty();
    Slow(Supplier<T> s) { this.s = s; }
    T get() {
        T v = this.cache.orElse(this.s.get());
        this.cache = Optional.of(v);
        return v;
    }
    <R> Slow<R> map(Function<T, R> f) {
        R r = f.apply(this.get());
        return new Slow<R>(() -> r);
    }
}`, hints: ['Which arguments are evaluated before the call?', 'Where is this.get() in map?'], solution: J`class Slow<T> {
    private final Supplier<T> s;
    private Optional<T> cache = Optional.empty();
    Slow(Supplier<T> s) { this.s = s; }
    T get() {
        T v = this.cache.orElseGet(() -> this.s.get());   // orElse evaluated s.get() on every call
        this.cache = Optional.of(v);
        return v;
    }
    <R> Slow<R> map(Function<T, R> f) {
        return new Slow<R>(() -> f.apply(this.get()));    // delayed until the new get()
    }
}` },
      { type: 'predict', id: 'd21v2-p2', concept: 'lazy', rows: 4, v: { use: ['lazy'] }, q: 'What is printed?', code: J`Lazy<Integer> a = Lazy.<Integer>of(() -> { System.out.println("A"); return 2; });
Lazy<Integer> b = a.map(x -> { System.out.println("B"); return x * 10; });
Lazy<Integer> c = b.map(x -> x + 1);
System.out.println(a.get());
System.out.println(c.get() + b.get());`, answer: 'A\n2\nB\n41', explain: 'a.get() runs A. c needs b, b needs a (cached): B runs once and gives 20; c is 21. b.get() is cached: 20. 21 + 20 = 41.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'h', text: 'The skeleton to know by heart' },
      { type: 'code', v: { post: 'System.out.println(Ctx.<Integer>of(1).map(x -> x + 1).flatMap(x -> Ctx.<Integer>of(x * 2)))', out: 'Ctx[4]' }, code: J`class Ctx<T> {
    private final T value;                     // plus whatever the context needs

    private Ctx(T value) {
        this.value = value;
    }

    static <T> Ctx<T> of(T value) {
        return new Ctx<T>(value);
    }

    <R> Ctx<R> map(Function<? super T, ? extends R> mapper) {
        return new Ctx<R>(mapper.apply(this.value));
    }

    <R> Ctx<R> flatMap(Function<? super T, ? extends Ctx<? extends R>> mapper) {
        Ctx<? extends R> result = mapper.apply(this.value);
        return new Ctx<R>(result.value);
    }

    @Override
    public String toString() {
        return "Ctx[" + this.value + "]";
    }
}` },
      { type: 'p', html: 'When a question describes a new context, copy this skeleton and ask at each line: "what does <i>this</i> context do extra here?" For a missing value: check. For a delay: wrap in <code>() -&gt;</code>. For a log: join the messages. For failure: try and catch.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Private constructor, static generic factories, map, flatMap: every context has this shape.',
        'map wraps the function\'s result. flatMap does not wrap again.',
        'flatMap\'s type, from the inside: R, in a <code>Ctx&lt;? extends R&gt;</code>, from a <code>Function&lt;? super T, ? extends …&gt;</code>.',
        '<code>() -&gt; e</code> is a recipe for e. Nothing in e happens until get().',
        'Lazy: at most one evaluation, at the first get(), then cached. Use orElseGet, not orElse.',
        'In a lazy map, <code>this.get()</code> must be inside the new recipe.'
      ] },
      { type: 'mcq', id: 'd21v2-m2', concept: 'contexts', q: 'What does <code>obj instanceof Maybe&lt;?&gt; other</code> do that <code>Maybe&lt;T&gt;</code> could not?', options: ['Accept null', 'Work at runtime, when type arguments are no longer known', 'Compare faster', 'Allow subclasses'], answer: 1, explain: 'Type arguments exist for the compiler and are erased afterwards.' },
      { type: 'mcq', id: 'd21v2-m3', concept: 'lazy', v: { use: ['lazy', 'foo'], code: 'Lazy<Integer> z = Lazy.<Integer>of(() -> foo()); z.map(x -> x + 1).map(x -> x * 2);', out: '' }, q: '<code>Lazy&lt;Integer&gt; z = Lazy.of(() -&gt; foo()); z.map(x -&gt; x + 1).map(x -&gt; x * 2);</code> How often does foo run?', options: ['0 times', 'once', 'twice', 'three times'], answer: 0, explain: 'Nobody has called get().' },
      { type: 'checklist', id: 'd21v2-mastery', title: 'Mastery checkpoint', items: ['I wrote Maybe from a blank page with the right wildcards', 'My Lazy runs its supplier at most once, and its map is lazy', 'I traced the four Lazies correctly', 'I built Counted using the skeleton'] },
      { type: 'p', html: 'Next: <a href="#/day/22">Day 22: pure functions, currying and closures</a>.' }
    ] }
  ]
}); })();
