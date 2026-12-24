(() => { const J = String.raw;
registerLesson(22, {
  lib: {},
  sections: [
    { title: 'Pure functions: when can you trust an expression?', mins: 45, stages: ['Motivation', 'Technical', 'Contrast'], blocks: [
      { type: 'recall', day: 8, sec: 1, html: 'The same line, <code>moveBy(origin, 1, 1).distanceTo(…)</code>, gave two different answers because moveBy changed something. Immutability cured that for objects. Now the same idea for functions.' },
      { type: 'p', html: 'In mathematics f(3) is one number, now and always. In programs, a method may give one answer today and another tomorrow, or do something else on the side. Lecture 8 gives a name to the well-behaved ones.' },
      { type: 'p', html: 'A <g>pure function</g> satisfies two conditions:' },
      { type: 'list', ordered: true, items: [
        '<b>Deterministic:</b> its result depends only on its arguments. Same arguments, same result.',
        '<b>Effect-free:</b> it has no <g>side effect</g>. It does not change anything outside itself, does no input or output, and throws no exceptions.'
      ] },
      { type: 'p', html: 'Why does an exception count as a side effect? Because the caller does not get a value back. The normal flow is broken off, and that is something beyond "returns a result".' },
      { type: 'p', html: 'The reward is <b>referential transparency</b>: any call may be <b>replaced by its result</b>, anywhere, without changing the meaning of the program. If square is pure, <code>square(3) + square(3)</code> is <code>9 + 9</code> is <code>2 * square(3)</code>. That makes programs easy to reason about, safe to cache (Lazy, yesterday) and safe to run in parallel (Day 24).' },
      { type: 'steps', title: 'Lecture 8: which are pure?', steps: [
        { html: '<code>int p(int x, int y) { return x + y; }</code> <b>Pure.</b> Depends only on x and y; nothing else happens.' },
        { html: '<code>int q(int x, int y) { return x / y; }</code> <b>Not pure.</b> For y = 0 it throws an ArithmeticException. A pure version returns an Optional&lt;Integer&gt;: then every pair of inputs has a proper result.' },
        { html: '<code>void r(List&lt;Integer&gt; list, int i) { list.add(i); }</code> <b>Not pure.</b> It returns nothing at all; it exists only to change the caller\'s list. A pure version returns a new list.' },
        { html: '<code>int s(int i) { return this.x + i; }</code> <b>It depends.</b> The result uses this.x, which is not an argument. If x can change, s(1) can differ from one call to the next: not pure. If x is final, then for a given object the result is fixed, and we can regard <code>this</code> as a hidden argument: pure in that sense. In the exam, look at how x is declared, and state your reasoning.' }
      ] },
      { type: 'exercise', id: 'd22v2-e1', level: 2, kind: 'Prediction', concept: 'closure', title: 'Six more', prompt: 'Pure or not? Give the reason.<br>(a) <code>double roll() { return Math.random(); }</code><br>(b) <code>String shout(String s) { return s.toUpperCase(); }</code><br>(c) <code>int twice(int x) { System.out.println(x); return 2 * x; }</code><br>(d) <code>int head(List&lt;Integer&gt; xs) { return xs.get(0); }</code><br>(e) <code>int count = 0; int next() { count++; return count; }</code><br>(f) <code>int sum(List&lt;Integer&gt; xs) { int s = 0; for (int x : xs) { s += x; } return s; }</code>', hints: ['(d) Think of all possible arguments.', '(f) Is a changing <i>local</i> variable visible from outside?'], solution: '(a) not pure: no arguments, yet different results\n(b) pure: Strings are immutable, a new one is returned\n(c) not pure: it prints\n(d) not pure: throws for an empty list\n(e) not pure: changes a variable outside itself, and results differ\n(f) pure as seen from outside: s is local and gone when sum returns.\n    (Assuming nobody changes the list meanwhile.)', solLang: 'text' }
    ] },

    { title: 'Functions as values, and functions that return functions', mins: 50, stages: ['Intuition', 'Syntax breakdown', 'Worked examples'], blocks: [
      { type: 'p', html: 'You have passed functions <i>into</i> methods for two weeks: filter, map, reduce. A method that takes or returns a function is a <g t="higher-order function">higher-order function</g>. In Java we say functions are <b>first-class</b>: they can be stored in variables, passed, and <b>returned</b>. That last ability is new today.' },
      { type: 'code', v: { post: 'Function<Integer, Integer> add5 = adder(5); Function<Integer, Integer> add9 = adder(9); System.out.println(add5.apply(10) + " " + add9.apply(10) + " " + adder(1).apply(2));', out: '15 19 3' }, code: J`Function<Integer, Integer> adder(int n) {
    return x -> x + n;
}` },
      { type: 'p', html: '<code>adder</code> is a function factory. adder(5) gives back not a number but a <b>function</b>, "add 5 to it". Read <code>adder(1).apply(2)</code> from left to right: make the add-1 function; apply it to 2.' },
      { type: 'h', text: 'Currying' },
      { type: 'p', html: 'A function of two arguments can always be turned into such a chain of one-argument functions. Compare:' },
      { type: 'code', lang: 'jshell', v: { loose: true }, code: J`jshell> BinaryOperator<Integer> add = (x, y) -> x + y
jshell> add.apply(1, 2)
$.. ==> 3
jshell> Function<Integer, Function<Integer, Integer>> cadd = x -> y -> x + y
jshell> cadd.apply(1).apply(2)
$.. ==> 3
jshell> Function<Integer, Integer> inc = cadd.apply(1)
jshell> inc.apply(41)
$.. ==> 42` },
      { type: 'p', html: 'The second form is called <b>curried</b> (<g t="currying">currying</g>, after the logician Haskell Curry). How to read <code>x -&gt; y -&gt; x + y</code>: the arrow groups to the <b>right</b>, so it is <code>x -&gt; (y -&gt; x + y)</code>: "takes x, and returns the function that takes y and gives x + y". The type mirrors it: <code>Function&lt;Integer, <b>Function&lt;Integer, Integer&gt;</b>&gt;</code>, one argument, and the result is a function.' },
      { type: 'p', html: 'What is it good for? <b>Partial application</b>: supply the first argument now, the rest later. <code>inc</code> above is cadd with x fixed at 1. This is useful whenever an operation wants a one-argument function and you have a two-argument one: <code>stream.map(cadd.apply(10))</code>.' },
      { type: 'trace', title: 'cadd.apply(1).apply(2) in slow motion', v: false, code: J`Function<Integer, Function<Integer, Integer>> cadd = x -> y -> x + y;
Function<Integer, Integer> inc = cadd.apply(1);
int r = inc.apply(2);`, steps: [
        { line: 1, note: 'cadd holds a function object. Nothing has been added.', vars: [['cadd', '→ F1']], heap: [['F1', 'x -> (y -> x + y)']] },
        { line: 2, note: 'apply(1): x is 1. The body is <code>y -&gt; x + y</code>: creating that lambda is all that happens. The new function object remembers x = 1.', vars: [['cadd', '→ F1'], ['inc', '→ F2']], heap: [['F1', 'x -> (y -> x + y)'], ['F2', 'y -> x + y, remembering x = 1']] },
        { line: 3, note: 'apply(2) on F2: y is 2, x is the remembered 1. Only now does the addition take place.', vars: [['cadd', '→ F1'], ['inc', '→ F2'], ['r', '3']], heap: [['F1', 'x -> (y -> x + y)'], ['F2', 'y -> x + y, remembering x = 1']] }
      ] },
      { type: 'exercise', id: 'd22v2-e2', level: 2, kind: 'Guided', concept: 'closure', v: { post: 'System.out.println(vol.apply(2).apply(3).apply(4) + " " + between.apply(1).apply(10).test(5) + " " + Stream.of(1, 2, 3).map(mul.apply(10)).toList());', out: '24 true [10, 20, 30]' }, title: 'Curry it', prompt: 'Write curried versions, with full types: (1) <code>mul</code>: the product of two Integers. (2) <code>vol</code>: the product of three Integers. (3) <code>between</code>: takes lo, then hi, and returns a <i>Predicate</i>: is a number from lo to hi inclusive? Then use mul to multiply every element of [1, 2, 3] by 10.', hints: ['One Function per argument; the last result type is innermost.', '(3) The innermost type is Predicate&lt;Integer&gt;.'], solution: J`Function<Integer, Function<Integer, Integer>> mul = x -> y -> x * y;
Function<Integer, Function<Integer, Function<Integer, Integer>>> vol = x -> y -> z -> x * y * z;
Function<Integer, Function<Integer, Predicate<Integer>>> between = lo -> hi -> x -> lo <= x && x <= hi;
// Stream.of(1, 2, 3).map(mul.apply(10)).toList()` },
      { type: 'exercise', id: 'd22v2-e3', level: 3, kind: 'Implementation', concept: 'closure', v: { post: 'BiFunction<Integer, String, String> rep = (n, s) -> s.repeat(n); System.out.println(curry(rep).apply(3).apply("ab") + " " + uncurry(curry(rep)).apply(2, "x"));', out: 'ababab xx' }, title: 'Convert in general', prompt: 'Write generic methods <code>curry</code> (from a BiFunction&lt;T, U, R&gt; to the curried form) and <code>uncurry</code> (back).', hints: ['The body of curry begins <code>return t -&gt; u -&gt; …</code>.'], solution: J`<T, U, R> Function<T, Function<U, R>> curry(BiFunction<T, U, R> f) {
    return t -> u -> f.apply(t, u);
}

<T, U, R> BiFunction<T, U, R> uncurry(Function<T, Function<U, R>> f) {
    return (t, u) -> f.apply(t).apply(u);
}`, explain: 'Once the types are written there is only one sensible body. That is typical of functional programming.' }
    ] },

    { title: 'Closures: what a lambda remembers', mins: 55, stages: ['Technical', 'Execution walkthrough', 'Exam application'], blocks: [
      { type: 'recall', day: 3, sec: 3, html: 'When a method returns, its frame is removed from the call stack and its local variables are gone.' },
      { type: 'p', html: 'Then there is a puzzle. <code>adder(5)</code> returns, and its parameter n disappears with its frame. Yet the returned function <code>x -&gt; x + n</code> still works afterwards. Where does it get n?' },
      { type: 'p', html: '<b>It took a copy.</b> When a lambda (or an anonymous class) is created, Java stores in the new object copies of all the local variables it uses from the surrounding method. This is <g t="closure">variable capture</g>, and the function together with its captured values is called a <g>closure</g>.' },
      { type: 'h', text: 'What exactly is captured?' },
      { type: 'code', v: { post: 'Predicate<Integer> p = new A(1).foo(2); System.out.println(p.test(3) + " " + p.test(4))', out: 'true false' }, code: J`class A {
    private final int z;

    A(int z) {
        this.z = z;
    }

    Predicate<Integer> foo(int y) {
        return x -> x == y + z;
    }
}`, caption: 'Lecture 8\'s example' },
      { type: 'p', html: 'Three names appear in the lambda, and each comes from somewhere else:' },
      { type: 'table', head: ['Name', 'What is it?', 'How does the closure get it?'], rows: [
        ['<code>x</code>', 'the lambda\'s own parameter', 'supplied when test is called'],
        ['<code>y</code>', 'a <b>local variable</b> (parameter) of the enclosing method', 'a <b>copy of its value</b> is stored in the closure'],
        ['<code>z</code>', 'a <b>field</b> of the enclosing object; short for <code>this.z</code>', 'the closure stores a <b>reference to the enclosing object</b>, and reads z through it']
      ] },
      { type: 'trace', title: 'new A(1).foo(2).test(3)', v: false, code: J`Predicate<Integer> p = new A(1).foo(2);
// in foo:   return x -> x == y + z;
boolean b = p.test(3);`, steps: [
        { line: 1, note: 'new A(1) is created, then foo(2) is called on it.', vars: { caller: [['p', '(not yet)']], foo: [['this', '→ #1'], ['y', '2']] }, heap: [['#1', 'A z=1']] },
        { line: 2, note: 'The lambda object is created. It captures the value of y, and a reference to the A object.', vars: { caller: [['p', '(not yet)']], foo: [['this', '→ #1'], ['y', '2']] }, heap: [['#1', 'A z=1'], ['#2', 'Predicate: y=2, A.this → #1']] },
        { line: 1, note: 'foo returns; its frame and its y are gone. The copy inside #2 lives on.', vars: { caller: [['p', '→ #2']] }, heap: [['#1', 'A z=1'], ['#2', 'Predicate: y=2, A.this → #1']] },
        { line: 3, note: 'test(3): x = 3, y = 2 from the closure, z = 1 through the reference. 3 == 2 + 1.', vars: { caller: [['p', '→ #2'], ['b', 'true']], test: [['x', '3']] }, heap: [['#1', 'A z=1'], ['#2', 'Predicate: y=2, A.this → #1']] }
      ] },
      { type: 'h', text: 'Effectively final' },
      { type: 'p', html: 'Because the closure holds a <b>copy</b> of y, a later change to y would leave two different values with the same name. Java prevents the confusion altogether: a captured local variable must be <g>effectively final</g>, that is, <b>assigned only once</b>, before or after the lambda, inside it or outside.' },
      { type: 'code', v: { err: 'must be final or effectively final' }, code: J`Predicate<Integer> bad(int y) {
    y = y + 1;                    // y is now assigned a second time
    return x -> x >= y;           // error: local variables referenced from a lambda
}                                 //        expression must be final or effectively final` },
      { type: 'p', html: 'The cure is a fresh variable: <code>int limit = y + 1; return x -&gt; x &gt;= limit;</code>.' },
      { type: 'p', html: '<b>The rule is about local variables only.</b> Fields are not copied; they are read through the captured reference. So a non-final field may be used in a lambda, and the lambda sees its <i>current</i> value at the time of the call.' },
      { type: 'exercise', id: 'd22v2-e4', level: 4, kind: 'Exam transfer', concept: 'closure', v: { code: J`class Counter { private final int a; private int b; Counter(int a, int b) { this.a = a; this.b = b; } void dec() { this.b = this.b - 1; }
 Predicate<Integer> proc1(int y) { return x -> x >= y; } Predicate<Integer> proc3() { return x -> x >= this.a; } Predicate<Integer> proc4() { return x -> x >= this.b; } }
Counter c = new Counter(5, 5); Predicate<Integer> p = c.proc4(); System.out.println(p.test(4)); c.dec(); System.out.println(p.test(4));`, out: 'false\ntrue' }, title: 'Which will not compile? (after 2425S2 Q12)', prompt: 'A class Counter has <code>private final int a</code>, <code>private int b</code> and a method <code>dec()</code> that lowers b by 1. Which of these gives the "effectively final" error?<br>(1) <code>proc1(int y) { return x -&gt; x &gt;= y; }</code><br>(2) <code>proc2(int y) { y = y + 1; return x -&gt; x &gt;= y; }</code><br>(3) <code>proc3() { return x -&gt; x &gt;= this.a; }</code><br>(4) <code>proc4() { return x -&gt; x &gt;= this.b; }</code><br>And: with a Counter whose b is 5, <code>p = c.proc4()</code>. What are p.test(4), and p.test(4) again after c.dec()?', hints: ['For each variable: local or field?', 'For a local: how many assignments?'], solution: 'Only (2): y is a local variable assigned twice.\n(1) y is assigned once (by the call): effectively final.\n(3), (4) a and b are fields, reached through the captured this. Whether they are\nfinal does not matter for the compiler.\n\np.test(4): 4 >= 5 is false. After dec(), b is 4, and p reads the current value\nthrough the reference: 4 >= 4 is true.', solLang: 'text', explain: 'The last part shows why proc4 is legal but not pure: the same call gives different answers. A final field would prevent it.' },
      { type: 'h', text: 'The loop surprise' },
      { type: 'predict', id: 'd22v2-p1', concept: 'closure', rows: 2, q: 'What is printed?', code: J`List<Supplier<Integer>> fs = IntStream.rangeClosed(1, 3)
    .<Supplier<Integer>>mapToObj(i -> () -> i * 10)
    .toList();
System.out.println(fs.get(2).get() + " " + fs.get(0).get());`, answer: '30 10', explain: 'Each element has its own i, so each Supplier captures a different value. With <code>for (int i = 1; i &lt;= 3; i++)</code> and a lambda using i in the body, the code would not compile: that i is reassigned.' }
    ] },

    { title: 'this inside, this outside: anonymous classes', mins: 40, stages: ['Contrast', 'Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'A lambda has no <code>this</code> of its own: in a lambda, <code>this</code> means the enclosing object. An <g>anonymous class</g> is a real class with real objects, so inside it <code>this</code> means <b>the anonymous object itself</b>. To speak of the enclosing object, qualify it with the class name: <code>A.this</code>. That is a <g>qualified this</g>.' },
      { type: 'table', head: ['Inside a method of class A', 'in a lambda', 'in an anonymous class'], rows: [
        ['<code>this</code>', 'the A object', 'the anonymous object'],
        ['<code>A.this</code>', 'the A object', 'the A object'],
        ['<code>z</code> (a field of A)', 'the A object\'s z', 'the A object\'s z, unless the anonymous class has its own z']
      ] },
      { type: 'predict', id: 'd22v2-p2', concept: 'closure', rows: 3, q: 'What is printed?', code: J`class Outer {
    public String toString() { return "outer"; }
    Supplier<String> viaLambda() {
        return () -> "" + this;
    }
    Supplier<String> viaClass() {
        return new Supplier<String>() {
            public String get() { return this + "/" + Outer.this; }
            public String toString() { return "inner"; }
        };
    }
}
System.out.println(new Outer().viaLambda().get());
System.out.println(new Outer().viaClass().get());`, answer: 'outer\ninner/outer', explain: 'In the lambda, this is the Outer object. In the anonymous class, this is the Supplier object, whose toString gives "inner".' },
      { type: 'steps', title: 'Recitation 7, Question 1', intro: 'Class B has a field x = 1. Its method f has a local variable y = 2, and returns an object of an anonymous subclass of A whose method g does <code>x = y;</code>.', steps: [
        { html: 'The code:', v: { post: 'B b = new B(); A a = b.f(); a.g(); System.out.println(b.x);', out: '2' }, code: J`abstract class A {
    abstract void g();
}

class B {
    int x = 1;

    A f() {
        int y = 2;
        A a = new A() {
            void g() {
                x = y;
            }
        };
        return a;
    }
}` },
        { html: '<b>(a) After <code>B b = new B(); A a = b.f(); a.g();</code>, what is b.x?</b> Draw it: the anonymous object captured the <i>value</i> y = 2 and the <i>reference</i> B.this → b. g() writes 2 into the x of the object that B.this points to. So b.x is <b>2</b>.' },
        { html: '<b>Is x = y clear?</b> Better: <code>B.this.x = y;</code>. And <code>this.x = y</code> does not compile: this is the anonymous A object, and it has no x.' },
        { html: '<b>(b) Where could y be modified?</b> Nowhere: not before the class, not inside g, not after. One assignment only, or it cannot be captured. The field x is under no such restriction.' }
      ] },
      { type: 'p', html: '<b>An old promise kept.</b> On Day 18, Command\'s <code>then</code> needed <code>Command&lt;T&gt; first = this;</code> before the anonymous class. You can now write <code>Command.this.execute(receiver)</code> inside instead.' }
    ] },

    { title: 'Composing functions', mins: 55, stages: ['Motivation', 'Technical', 'Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'If f turns a String into its length and g doubles an Integer, then "first f, then g" is itself a function from String to Integer. Building it is <g>function composition</g>, written g ∘ f in mathematics, with (g ∘ f)(x) = g(f(x)). Read ∘ as "after": g after f.' },
      { type: 'code', lang: 'jshell', v: { loose: true }, code: J`jshell> Function<String, Integer> f = s -> s.length()
jshell> Function<Integer, Integer> g = x -> x * 2
jshell> f.andThen(g).apply("one")
$.. ==> 6
jshell> g.compose(f).apply("one")
$.. ==> 6` },
      { type: 'table', head: ['Written', 'Order of work', 'Memory aid'], rows: [
        ['<code>f.andThen(g)</code>', 'f first, then g', 'reads left to right'],
        ['<code>g.compose(f)</code>', 'f first, then g', 'like g(f(x)) in mathematics: right to left']
      ] },
      { type: 'steps', title: 'Write compose yourself (Lecture 8)', intro: 'First for ints only, with an abstract class Func.', steps: [
        { html: '<code>f.compose(g)</code> must return a <b>new Func</b>, whose apply runs g on x and then f on the result. In the anonymous class, "f" is the enclosing object.' },
        { html: 'Code with a gap:', code: J`abstract class Func {
    abstract int apply(int x);

    Func compose(Func before) {
        return new Func() {
            int apply(int x) {
                int result = before.apply(x);
                return ???;
            }
        };
    }
}` },
        { html: 'The lecture offers three candidates:<br><code>apply(result)</code>: the nearest apply is the anonymous object\'s own. It calls itself for ever: StackOverflowError.<br><code>this.apply(result)</code>: the same.<br><code>Func.this.apply(result)</code>: the enclosing Func. <b>Correct.</b>' },
        { html: 'Now generic. Follow the types: <code>before</code> turns V into T, this turns T into R, so the composition turns V into R. V is new, so compose declares it.', v: { post: J`Func<String, Integer> len = new Func<String, Integer>() { Integer apply(String s) { return s.length(); } };
Func<Integer, Integer> dbl = new Func<Integer, Integer>() { Integer apply(Integer x) { return x * 2; } };
System.out.println(dbl.compose(len).apply("one") + " " + len.andThen(dbl).apply("four"));`, out: '6 8' }, code: J`abstract class Func<T, R> {
    abstract R apply(T t);

    <V> Func<V, R> compose(Func<? super V, ? extends T> before) {
        return new Func<V, R>() {
            R apply(V v) {
                return Func.this.apply(before.apply(v));
            }
        };
    }

    <V> Func<T, V> andThen(Func<? super R, ? extends V> after) {
        return new Func<T, V>() {
            V apply(T t) {
                return after.apply(Func.this.apply(t));
            }
        };
    }
}` },
        { html: '<b>Wildcards by PECS:</b> <code>before</code> consumes a V (? super V) and produces what this function needs, a T (? extends T).' }
      ] },
      { type: 'h', text: 'Composition is lazy' },
      { type: 'p', html: 'Composing runs nothing. It only builds a bigger function. That is another way to delay work, besides Supplier. Lecture 8 closes with a striking example: adding up the lengths of strings by reducing a stream <b>of functions</b>.' },
      { type: 'steps', title: 'Reduce a stream of functions', steps: [
        { html: 'Turn each String x into the function "add x\'s length to a running total": <code>x -&gt; y -&gt; y + x.length()</code>. That is a curried function.' },
        { html: 'Combine two such functions with <code>a.andThen(b)</code>: do a, then b.' },
        { html: 'What is the identity for composition? The function that changes nothing: <code>x -&gt; x</code>, available as <code>Function.identity()</code>.', v: { post: 'System.out.println(f.apply(0) + " " + f.apply(100))', out: '11 111' }, code: J`Function<String, Function<Integer, Integer>> mapper = x -> y -> y + x.length();

Function<Integer, Integer> f = Stream.of("one", "two", "three")
    .map(mapper)
    .reduce(Function.<Integer>identity(), (a, b) -> a.andThen(b));` },
        { html: 'f is a <b>function</b>: nothing has been added yet. <code>f.apply(0)</code> starts the total at 0 and gives 11; f.apply(100) gives 111.' },
        { html: 'Compare with Day 18: the Invoker reduced a stream of <i>commands</i> to one command. A Command&lt;T&gt; is simply a function from T to T, and <code>then</code> is andThen.' }
      ] },
      { type: 'exercise', id: 'd22v2-e5', level: 3, kind: 'Implementation', concept: 'closure', v: { post: 'System.out.println(times(x -> x * 2, 5).apply(1) + " " + times(x -> x + 1, 0).apply(7) + " " + pipeline(List.of(x -> x + 1, x -> x * 10, x -> x - 3)).apply(4));', out: '32 7 47' }, title: 'Repeat and pipeline', prompt: '(1) <code>times(f, n)</code>: the function that applies f n times. (2) <code>pipeline(fs)</code>: one function that applies all functions of a list in order. No loops.', hints: ['(1) Stream.generate(() -&gt; f).limit(n), then reduce with andThen, starting from the identity function.', 'Or, for (1), Stream.iterate over values.'], solution: J`Function<Integer, Integer> times(Function<Integer, Integer> f, int n) {
    return Stream.generate(() -> f)
        .limit(n)
        .reduce(Function.<Integer>identity(), (a, b) -> a.andThen(b));
}

Function<Integer, Integer> pipeline(List<Function<Integer, Integer>> fs) {
    return fs.stream()
        .reduce(Function.<Integer>identity(), (a, b) -> a.andThen(b));
}` }
    ] },

    { title: 'Delaying recursion (Recitation 7, Question 2)', mins: 45, stages: ['Motivation', 'Worked examples', 'Exam application'], blocks: [
      { type: 'recall', day: 5, sec: 2, html: '<code>sum(n - 1, acc + n)</code> is a tail call: the recursive call is the very last thing the method does.' },
      { type: 'p', html: 'With n = 100 000 the tail-recursive sum still dies with a StackOverflowError: Java keeps a frame for every call. Recitation 7 cures this with closures, and brings together polymorphism, generics and Suppliers in one small design.' },
      { type: 'p', html: '<b>The idea:</b> instead of <i>making</i> the recursive call, <b>return a recipe for it</b>. A small loop outside then follows one recipe after another. Each step returns before the next begins, so the stack never grows.' },
      { type: 'steps', title: 'Compute<T>', steps: [
        { html: '<b>Two cases, two classes, one interface.</b> A computation is either finished (Base: holds a recipe for the result) or needs another step (Recursive: holds a recipe for the next computation).', code: J`interface Compute<T> {
    boolean isRecursive();
    Compute<T> recurse();
    T evaluate();
}` },
        { html: 'Base can be evaluated but not continued; Recursive is the reverse:', code: J`class Base<T> implements Compute<T> {
    private final Supplier<T> supplier;
    Base(Supplier<T> supplier) { this.supplier = supplier; }
    public boolean isRecursive() { return false; }
    public Compute<T> recurse() { throw new IllegalStateException("base case"); }
    public T evaluate() { return this.supplier.get(); }
}

class Recursive<T> implements Compute<T> {
    private final Supplier<Compute<T>> supplier;
    Recursive(Supplier<Compute<T>> supplier) { this.supplier = supplier; }
    public boolean isRecursive() { return true; }
    public Compute<T> recurse() { return this.supplier.get(); }
    public T evaluate() { throw new IllegalStateException("not finished"); }
}` },
        { html: 'The recursion looks almost as before, but the recursive call sits inside <code>() -&gt;</code>:', v: { pre: J`interface Compute<T> { boolean isRecursive(); Compute<T> recurse(); T evaluate(); }
class Base<T> implements Compute<T> { private final Supplier<T> s; Base(Supplier<T> s) { this.s = s; } public boolean isRecursive() { return false; } public Compute<T> recurse() { throw new IllegalStateException("base case"); } public T evaluate() { return s.get(); } }
class Recursive<T> implements Compute<T> { private final Supplier<Compute<T>> s; Recursive(Supplier<Compute<T>> s) { this.s = s; } public boolean isRecursive() { return true; } public Compute<T> recurse() { return s.get(); } public T evaluate() { throw new IllegalStateException("no"); } }`, post: 'System.out.println(evaluate(sum(100, 0)) + " " + evaluate(sum(100000, 0)))', out: '5050 5000050000' }, code: J`Compute<Long> sum(long n, long s) {
    if (n == 0) {
        return new Base<Long>(() -> s);
    }
    return new Recursive<Long>(() -> sum(n - 1, n + s));
}

<T> T evaluate(Compute<T> c) {
    return Stream.iterate(c, x -> x.isRecursive() ? x.recurse() : x)
        .filter(x -> !x.isRecursive())
        .findFirst()
        .map(x -> x.evaluate())
        .orElseThrow();
}` },
        { html: 'The recitation writes evaluate with a while loop: <code>while (c.isRecursive()) { c = c.recurse(); } return c.evaluate();</code>. The stream version says the same without reassigning: follow recipes, take the first finished one.' },
        { html: '<b>What is captured?</b> Each closure keeps copies of n and s. The frame of sum is gone long before its recipe is followed.' }
      ] },
      { type: 'exercise', id: 'd22v2-e6', level: 4, kind: 'Exam transfer', concept: 'recursive', v: { pre: J`interface Compute<T> { boolean isRecursive(); Compute<T> recurse(); T evaluate(); }
class Base<T> implements Compute<T> { private final Supplier<T> s; Base(Supplier<T> s) { this.s = s; } public boolean isRecursive() { return false; } public Compute<T> recurse() { throw new IllegalStateException("base case"); } public T evaluate() { return s.get(); } }
class Recursive<T> implements Compute<T> { private final Supplier<Compute<T>> s; Recursive(Supplier<Compute<T>> s) { this.s = s; } public boolean isRecursive() { return true; } public Compute<T> recurse() { return s.get(); } public T evaluate() { throw new IllegalStateException("no"); } }
<T> T evaluate(Compute<T> c) { while (c.isRecursive()) { c = c.recurse(); } return c.evaluate(); }`, post: 'System.out.println(evaluate(factorial(20, 1)) + " " + evaluate(gcd(84, 36)));', out: '2432902008176640000 12' }, title: 'Two more', prompt: 'Write <code>Compute&lt;Long&gt; factorial(long n, long acc)</code>, and <code>Compute&lt;Integer&gt; gcd(int x, int y)</code> (Euclid, Day 6), in this style.', hints: ['factorial: identical to sum, except for the operation and the starting value.', 'gcd(x, 0) is x; otherwise gcd(y, x % y).'], solution: J`Compute<Long> factorial(long n, long acc) {
    return n == 0
        ? new Base<Long>(() -> acc)
        : new Recursive<Long>(() -> factorial(n - 1, n * acc));
}

Compute<Integer> gcd(int x, int y) {
    return y == 0
        ? new Base<Integer>(() -> x)
        : new Recursive<Integer>(() -> gcd(y, x % y));
}` }
    ] },

    { title: 'Practice, exam connection and consolidation', mins: 35, stages: ['Independent practice', 'Exam application', 'Consolidation'], blocks: [
      { type: 'predict', id: 'd22v2-p3', concept: 'closure', rows: 3, q: 'What is printed?', code: J`Function<Integer, Function<Integer, Integer>> h = x -> {
    System.out.println("got " + x);
    return y -> x * y;
};
Function<Integer, Integer> t = h.apply(3);
System.out.println(t.apply(4) + t.apply(5));`, answer: 'got 3\n27', explain: 'The print is in the outer function, which runs once. t is the inner function with x = 3: 12 + 15.' },
      { type: 'exercise', id: 'd22v2-e7', level: 3, kind: 'Debugging', concept: 'closure', v: { post: 'System.out.println(sumOf(List.of(1, 2, 3)) + " " + mult(3).apply(5) + " " + new W(5).adder().apply(1));', out: '6 15 6' }, title: 'Three capture errors', prompt: 'Explain and repair.', code: J`int sumOf(List<Integer> xs) {
    int s = 0;
    xs.forEach(x -> s += x);
    return s;
}

Function<Integer, Integer> mult(int k) {
    k = Math.abs(k);
    return x -> x * k;
}

class W {
    private final int v;
    W(int v) { this.v = v; }
    Function<Integer, Integer> adder() {
        return new Function<Integer, Integer>() {
            public Integer apply(Integer x) { return x + this.v; }
        };
    }
}`, hints: ['Which local variables are captured, and how often is each assigned?', 'Whose this is it?'], solution: J`int sumOf(List<Integer> xs) {
    return xs.stream().reduce(0, (a, b) -> a + b);     // no outside variable is changed
}

Function<Integer, Integer> mult(int k) {
    int m = Math.abs(k);                               // a new variable, assigned once
    return x -> x * m;
}

class W {
    private final int v;
    W(int v) { this.v = v; }
    Function<Integer, Integer> adder() {
        return new Function<Integer, Integer>() {
            public Integer apply(Integer x) { return x + W.this.v; }   // qualified this
        };
    }
}` },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Pure = result depends only on the arguments, and no side effects (printing, changing, throwing).',
        '<code>x -&gt; y -&gt; e</code> is a function returning a function: Function&lt;X, Function&lt;Y, R&gt;&gt;, used as f.apply(x).apply(y).',
        'A closure = function + captured values. Locals are copied and must be effectively final; fields are reached through the enclosing object.',
        'In an anonymous class, <code>this</code> is the new object; <code>Outer.this</code> is the enclosing one. A lambda has no this of its own.',
        'f.andThen(g) and g.compose(f): f first. Composition does no work until apply.',
        'Put a recursive call inside <code>() -&gt;</code> and it is no longer a call, only a recipe for one.'
      ] },
      { type: 'mcq', id: 'd22v2-m1', concept: 'closure', v: { code: 'Function<Integer, Integer> f = x -> x + 1; Function<Integer, Integer> g = x -> x * 10; System.out.println(f.andThen(g).apply(2) + " " + f.compose(g).apply(2));', out: '30 21' }, q: 'f adds 1, g multiplies by 10. <code>f.andThen(g).apply(2)</code> and <code>f.compose(g).apply(2)</code> are:', options: ['30 and 21', '21 and 30', '30 and 30', '21 and 21'], answer: 0, explain: 'andThen: f first: (2 + 1) × 10. compose: g first: 2 × 10 + 1.' },
      { type: 'mcq', id: 'd22v2-m2', concept: 'closure', q: 'What is the type of <code>s -&gt; n -&gt; s.charAt(n)</code> for a String s and an int n?', v: { code: 'Function<String, Function<Integer, Character>> f = s -> n -> s.charAt(n); System.out.println(f.apply("abc").apply(1));', out: 'b' }, options: ['BiFunction&lt;String, Integer, Character&gt;', 'Function&lt;String, Function&lt;Integer, Character&gt;&gt;', 'Function&lt;Function&lt;String, Integer&gt;, Character&gt;', 'Function&lt;String, Character&gt;'], answer: 1, explain: 'It takes a String and returns a function from Integer to Character.' },
      { type: 'checklist', id: 'd22v2-mastery', title: 'Mastery checkpoint', items: ['I judged all four lecture functions, with reasons', 'I can draw what a closure captures', 'Recitation 7 Q1 fully explained, including where y may be changed', 'Generic compose written from memory with Func.this'] },
      { type: 'p', html: 'Next: <a href="#/day/23">Day 23: exceptions, laws, Try and Log</a>.' }
    ] }
  ]
}); })();
