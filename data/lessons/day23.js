(() => { const J = String.raw;
const TRY = J`interface Try<T> {
    static <T> Try<T> of(Supplier<? extends T> supplier) {
        try {
            return new Success<T>(supplier.get());
        } catch (Exception ex) {
            return new Failure<T>(ex);
        }
    }

    <R> Try<R> map(Function<? super T, ? extends R> mapper);

    <R> Try<R> flatMap(Function<? super T, ? extends Try<? extends R>> mapper);

    T tryCatch(Supplier<? extends T> supplier);
}

class Success<T> implements Try<T> {
    private final T value;

    Success(T value) {
        this.value = value;
    }

    @Override
    public <R> Try<R> map(Function<? super T, ? extends R> mapper) {
        return new Success<R>(mapper.apply(this.value));
    }

    @Override
    public <R> Try<R> flatMap(Function<? super T, ? extends Try<? extends R>> mapper) {
        return mapper.apply(this.value).map(x -> x);
    }

    @Override
    public T tryCatch(Supplier<? extends T> supplier) {
        return this.value;
    }

    @Override
    public String toString() {
        return "Success: " + this.value;
    }
}

class Failure<T> implements Try<T> {
    private final Exception ex;

    Failure(Exception ex) {
        this.ex = ex;
    }

    @Override
    public <R> Try<R> map(Function<? super T, ? extends R> mapper) {
        return new Failure<R>(this.ex);
    }

    @Override
    public <R> Try<R> flatMap(Function<? super T, ? extends Try<? extends R>> mapper) {
        return new Failure<R>(this.ex);
    }

    @Override
    public T tryCatch(Supplier<? extends T> supplier) {
        return supplier.get();
    }

    @Override
    public String toString() {
        return "Failure: " + this.ex;
    }
}`;
const LOG = J`class Log<T> {
    private final T value;
    private final String log;

    private Log(T value, String log) {
        this.value = value;
        this.log = log;
    }

    static <T> Log<T> of(T value, String log) {
        return new Log<T>(value, log);
    }

    static <T> Log<T> of(T value) {
        return new Log<T>(value, "");
    }

    <R> Log<R> map(Function<? super T, ? extends R> mapper) {
        return new Log<R>(mapper.apply(this.value), this.log);
    }

    <R> Log<R> flatMap(Function<? super T, ? extends Log<? extends R>> mapper) {
        Log<? extends R> next = mapper.apply(this.value);
        return new Log<R>(next.value, join(this.log, next.log));
    }

    private static String join(String a, String b) {
        return a.isEmpty() ? b : b.isEmpty() ? a : a + "\n" + b;
    }

    String getLog() {
        return this.log;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj instanceof Log<?> other) {
            return this.value.equals(other.value) && this.log.equals(other.log);
        }
        return false;
    }

    @Override
    public String toString() {
        return "Log[" + this.value + "]";
    }
}`;
const RA = J`class A {
    private final int x;
    private final boolean isPos;
    private A(int x, boolean isPos) { this.x = x; this.isPos = isPos; }
    static A of(int x) { return new A(x, x > 0); }
    A map(Function<Integer, Integer> f) { return this.isPos ? A.of(f.apply(this.x)) : this; }
    A foo(Function<Integer, A> f) { return f.apply(this.x); }
    A bar(Function<Integer, A> f) { return this.isPos ? f.apply(this.x) : A.of(this.x); }
    public String toString() { return this.isPos ? "A(" + this.x + ")" : "A(NotPos)"; }
    public boolean equals(Object o) { return o instanceof A a && ((this.isPos && a.isPos && this.x == a.x) || (!this.isPos && !a.isPos)); }
}`;
registerLesson(23, {
  lib: { tr: TRY, log: LOG, ra: RA },
  sections: [
    { title: 'Exceptions: throwing, catching, finally', mins: 55, stages: ['Motivation', 'Syntax breakdown', 'Execution walkthrough'], blocks: [
      { type: 'recall', day: 1, sec: 5, html: 'A runtime error happens while the program is running, after it compiled. In Java it takes the form of an <b>exception</b> object.' },
      { type: 'p', html: 'You have met several: ArithmeticException, NullPointerException, IllegalStateException. So far each one ended the program. Real programs must cope: a file is missing, a user types letters instead of a number, a server does not answer.' },
      { type: 'p', html: 'An <b>exception</b> is an object describing a problem. When it is <b>thrown</b>, normal execution stops at that point, and Java looks for a <b>handler</b>: first in the current method, then in its caller, then in the caller\'s caller, and so on down the <g>call stack</g>. If there is none, the program ends with the red report you know.' },
      { type: 'explain', title: 'try, catch, finally', v: { post: 'System.out.println(ratio("6", "3")); System.out.println(ratio("6", "0")); System.out.println(ratio("six", "3"));', out: 'done\n2\ndone\n-1\ndone\n-2' }, code: J`int ratio(String a, String b) {
    try {
        int x = Integer.parseInt(a);
        int y = Integer.parseInt(b);
        return x / y;
    } catch (ArithmeticException e) {
        return -1;
    } catch (NumberFormatException e) {
        return -2;
    } finally {
        System.out.println("done");
    }
}`, notes: {
        '2-5': 'The <b>try block</b>: the work itself, written as if nothing could go wrong. If a line throws, the rest of the block is <b>skipped</b>.',
        '6-7': 'A <b>catch block</b> handles exceptions of the named type <i>or any subclass</i>. e refers to the exception object. Catches are tried from top to bottom, and <b>at most one</b> runs: the first that fits.',
        '8-9': 'A second handler. parseInt("six") throws a NumberFormatException, which is not an ArithmeticException, so the first catch is passed over.',
        '10-12': 'The <b>finally block</b> always runs: after normal completion, after a catch, even after a return, and even if an exception is on its way out. It is for clearing up.'
      } },
      { type: 'h', text: 'Throwing your own' },
      { type: 'code', v: { err: 'java.lang.IllegalArgumentException: negative radius: -2.0', post: 'area(-2);' }, code: J`double area(double r) {
    if (r < 0) {
        throw new IllegalArgumentException("negative radius: " + r);
    }
    return Math.PI * r * r;
}` },
      { type: 'p', html: '<code>throw</code> takes an exception object, normally freshly made with a message. The method ends there; nothing is returned. You can define your own exception by extending an existing one, but the lecture\'s advice is to do so only for a good reason: Java\'s own usually fit.' },
      { type: 'h', text: 'Tracing: a routine' },
      { type: 'list', ordered: true, items: [
        'Go through the try block line by line until something throws. Skip the rest of the block.',
        'Take the first catch whose type is the exception\'s class <b>or a superclass of it</b>. None fits? Then no catch runs, and the exception stays "in flight".',
        'Run finally, <b>always</b>.',
        'If an exception is still in flight (never caught, or newly thrown inside the catch), it now leaves the method for the caller.'
      ] },
      { type: 'steps', title: 'After 2425S2 Q10', intro: 'What happens?', steps: [
        { html: 'The code:', code: J`try {
    System.out.print("1");
    throw new Exception("e");
} catch (RuntimeException e) {
    System.out.print("2");
    throw new Exception("f");
} finally {
    System.out.print("3");
}` },
        { html: '"1" is printed; an Exception is thrown.' },
        { html: 'Does <code>catch (RuntimeException e)</code> fit? The family tree is Exception ← RuntimeException. The thrown object is an <i>Exception</i>, the <b>parent</b>. A RuntimeException variable cannot hold it. <b>Does not fit.</b> "2" is never printed, and "f" is never thrown.' },
        { html: 'finally runs: "3".' },
        { html: 'Exception "e" is still in flight and leaves. Answer: prints 13, followed by Exception("e").' }
      ] },
      { type: 'predict', id: 'd23v2-p1', concept: 'except', rows: 7, q: 'What is printed?', code: J`int g(int n) {
    try {
        System.out.println("try " + n);
        if (n == 0) {
            throw new IllegalStateException("zero");
        }
        return 10 / (n - 1);
    } catch (ArithmeticException e) {
        System.out.println("arith");
        return -1;
    } finally {
        System.out.println("fin " + n);
    }
}
System.out.println(g(3));
System.out.println(g(1));
try {
    System.out.println(g(0));
} catch (IllegalStateException e) {
    System.out.println("caught " + e.getMessage());
}`, answer: 'try 3\nfin 3\n5\ntry 1\narith\nfin 1\n-1\ntry 0\nfin 0\ncaught zero', explain: 'g(3): the return value 5 is computed, finally runs, then 5 is returned. g(1): 10 / 0. g(0): no catch in g fits; finally runs; the exception goes to the caller, whose println is skipped.' }
    ] },

    { title: 'Kinds of exception, and good manners', mins: 30, stages: ['Technical', 'Contrast', 'Exam application'], blocks: [
      { type: 'diagram', svg: '<svg viewBox="0 0 340 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Exception has subclasses RuntimeException, which is unchecked, and FileNotFoundException, which is checked"><g font-size="12.5" text-anchor="middle"><rect class="box" x="110" y="8" width="120" height="32" rx="8"/><text x="170" y="29" font-weight="700">Exception</text><rect class="box" x="8" y="84" width="140" height="32" rx="8"/><text x="78" y="105">IOException</text><rect class="box" x="188" y="84" width="144" height="32" rx="8"/><text x="260" y="105" font-weight="700">RuntimeException</text><rect class="box" x="4" y="160" width="150" height="32" rx="8"/><text x="79" y="181">FileNotFoundException</text><rect class="box" x="184" y="160" width="152" height="60" rx="8"/><text x="260" y="180" font-size="11.5">ArithmeticException</text><text x="260" y="196" font-size="11.5">NullPointerException</text><text x="260" y="212" font-size="11.5">IllegalArgumentExc…</text></g><path class="arrow" d="M78 84L140 42"/><path class="arrow" d="M260 84L200 42"/><path class="arrow" d="M79 160V118"/><path class="arrow" d="M260 160V118"/><text x="78" y="140" text-anchor="end" font-size="0"></text><text x="8" y="70" font-size="12" font-weight="700">checked</text><text x="332" y="70" text-anchor="end" font-size="12" font-weight="700">unchecked</text></svg>', caption: 'Everything under RuntimeException is unchecked. Other Exceptions are checked.' },
      { type: 'table', head: ['', 'Checked', 'Unchecked'], rows: [
        ['Class', 'under Exception, but not under RuntimeException', 'under RuntimeException'],
        ['Typical cause', 'the outside world: a missing file', 'a bug: division by zero, a bad index'],
        ['The compiler insists on', 'catch it, or declare <code>throws</code> in the header', 'nothing'],
        ['Example', 'FileNotFoundException', 'ArithmeticException']
      ] },
      { type: 'code', v: { err: 'unreported exception java.io.FileNotFoundException', post: '' }, code: J`void read(String name) {
    FileReader f = new FileReader(name);     // error: unreported exception FileNotFoundException;
}                                            //        must be caught or declared to be thrown

void read2(String name) throws FileNotFoundException {     // allowed: the caller must now deal with it
    FileReader f = new FileReader(name);
}` },
      { type: 'h', text: 'Rules the lecture adds' },
      { type: 'list', items: [
        '<b>Most specific catch first.</b> With <code>catch (Exception e)</code> on top, later catches can never run, and Java reports "exception … has already been caught".',
        '<b>No "Pokémon" handling</b> (gotta catch \'em all): <code>catch (Exception e) { }</code> hides bugs you did not expect.',
        '<b>Several unrelated types in one catch:</b> <code>catch (ArithmeticException | NumberFormatException e)</code>.',
        '<b>Overriding:</b> an overriding method may not throw a <i>more general</i> checked exception than the original. Clients prepared for the parent\'s exceptions would be surprised: LSP again (Day 12).',
        '<b>Handle at the right level.</b> Do not let a low-level detail such as FileNotFoundException surface in a class that knows nothing of files.'
      ] },
      { type: 'mcq', id: 'd23v2-m1', concept: 'except', v: { code: 'void f() { try { int x = 1 / 0; } catch (Exception e) { System.out.println("E"); } catch (ArithmeticException e) { System.out.println("A"); } }', err: 'has already been caught' }, q: '<code>try { int x = 1 / 0; } catch (Exception e) { print("E"); } catch (ArithmeticException e) { print("A"); }</code>', options: ['Prints E', 'Prints A', 'Prints E then A', 'Does not compile'], answer: 3, explain: 'The second catch is unreachable, and the compiler says so.' }
    ] },

    { title: 'The Try context', mins: 50, stages: ['Motivation', 'Worked examples', 'Contrast'], blocks: [
      { type: 'recall', day: 22, sec: 1, html: 'Throwing an exception is a <b>side effect</b>: the caller gets no value back.' },
      { type: 'p', html: 'An exception thrown inside a pipeline tears it apart, just as null did. And we know the remedy for such things: a <g>computation context</g>. <g>Try</g>&lt;T&gt; is a box in one of two states: <b>Success</b>, holding a value; or <b>Failure</b>, holding the exception. (Compare Optional: it, too, says that there is no value, but not <i>why</i>.)' },
      { type: 'code', lang: 'jshell', v: { use: ['tr'] }, code: J`jshell> Try.<Integer>of(() -> 1).map(x -> x + 2)
$.. ==> Success: 3
jshell> Try.<Integer>of(() -> 1 / 0).map(x -> x + 2)
$.. ==> Failure: java.lang.ArithmeticException: / by zero
jshell> Try.<Integer>of(() -> 1 / 0).map(x -> x + 2).tryCatch(() -> 0)
$.. ==> 0`, caption: 'tryCatch leaves the context: the value, or the supplied default' },
      { type: 'mcq', id: 'd23v2-m2', concept: 'monad', q: 'Why does <code>Try.of</code> take a Supplier, <code>() -&gt; 1 / 0</code>, and not simply the value <code>1 / 0</code>?', options: ['Suppliers are faster', 'An ordinary argument is evaluated before the call, so the exception would be thrown outside Try', 'Because T is generic', 'To allow caching'], answer: 1, explain: 'The dangerous computation must happen <i>inside</i> of\'s try block. Only a recipe can be carried in unexecuted (Day 21).' },
      { type: 'steps', title: 'Implement it', intro: 'The two-class design of Day 21 (Some and None) fits perfectly.', steps: [
        { html: '<b>of</b>: follow the recipe inside try. If it works, Success; if it throws, Failure. This is the <b>only</b> try-catch in the whole context.' },
        { html: '<b>Success.map</b>: apply and wrap. <b>Failure.map</b>: ignore the function and pass the failure on, with the new type.' },
        { html: '<b>flatMap</b>: as map, without wrapping again.' },
        { html: '<b>tryCatch</b>: Success returns its value; Failure calls the supplier.' },
        { html: 'All together:', v: { post: 'System.out.println(Try.<Integer>of(() -> 8).flatMap(x -> Try.<Integer>of(() -> x / 0)).map(x -> x + 1) + " | " + Try.<Integer>of(() -> 8).flatMap(x -> Try.<Integer>of(() -> x / 2)).map(x -> x + 1));', out: 'Failure: java.lang.ArithmeticException: / by zero | Success: 5' }, code: TRY }
      ] },
      { type: 'note', kind: 'tip', html: 'In the lecture\'s version (and this one), <code>map</code> does not catch exceptions thrown by the mapper: the mapper is <b>assumed pure</b>. If a step may fail, it should return a Try and be used with flatMap. If a question says that map must catch as well, write Success.map as <code>return Try.&lt;R&gt;of(() -&gt; mapper.apply(this.value));</code>.' },
      { type: 'exercise', id: 'd23v2-e1', level: 3, kind: 'Implementation', concept: 'monad', v: { use: ['tr'], post: 'System.out.println(share("12", "4") + " | " + share("12", "0") + " | " + share("x", "4") + " | " + share("12", "y").tryCatch(() -> -1));', out: 'Success: 3 | Failure: java.lang.ArithmeticException: / by zero | Failure: java.lang.NumberFormatException: For input string: "x" | -1' }, title: 'ratio as a pipeline', prompt: 'Rewrite section 1\'s ratio with Try: <code>Try&lt;Integer&gt; share(String a, String b)</code>. Three steps can fail: two parses and one division. No try-catch.', hints: ['Write <code>Try&lt;Integer&gt; parse(String s)</code> first.', 'Combining two contexts (Day 20): flatMap the first; inside, flatMap the second.', 'The division can also fail, so the innermost step is a Try too.'], solution: J`Try<Integer> parse(String s) {
    return Try.<Integer>of(() -> Integer.parseInt(s));
}

Try<Integer> share(String a, String b) {
    return parse(a)
        .flatMap(x -> parse(b)
            .flatMap(y -> Try.<Integer>of(() -> x / y)));
}` }
    ] },

    { title: 'Laws: what makes a context trustworthy', mins: 65, stages: ['Motivation', 'Technical', 'Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'Optional, Stream, Lazy, Try: all have map and flatMap. A client relies on them <b>behaving</b> in certain ways, for instance that <code>map(f).map(g)</code> may be merged into one map. The type of map cannot guarantee that. So we write the expected behaviour down as <b>laws</b>, and test each new context against them.' },
      { type: 'p', html: 'A context whose map obeys two laws is a <g>functor</g>. One whose <code>of</code> and flatMap obey three laws is a <g>monad</g>. The names sound grand; the laws say only "does nothing surprising".' },
      { type: 'h', text: 'Functor laws (map)' },
      { type: 'table', head: ['Law', 'Formula', 'In words'], rows: [
        ['Identity', '<code>o.map(x -&gt; x)</code> equals <code>o</code>', 'mapping "do nothing" does nothing'],
        ['Composition (the lecture also says associativity)', '<code>o.map(f).map(g)</code> equals <code>o.map(g.compose(f))</code>', 'two maps can be merged into one']
      ] },
      { type: 'h', text: 'Monad laws (of and flatMap)' },
      { type: 'table', head: ['Law', 'Formula', 'In words'], rows: [
        ['Left identity', '<code>of(a).flatMap(f)</code> equals <code>f.apply(a)</code>', 'wrapping and immediately flat-mapping is the same as just calling f'],
        ['Right identity', '<code>o.flatMap(x -&gt; of(x))</code> equals <code>o</code>', 're-wrapping changes nothing'],
        ['Associativity', '<code>o.flatMap(f).flatMap(g)</code> equals <code>o.flatMap(x -&gt; f.apply(x).flatMap(g))</code>', 'grouping of steps does not matter']
      ] },
      { type: 'note', kind: 'tip', html: '<b>Left or right?</b> Look on which side the "do-nothing" <code>of</code> stands. <code>of(a).flatMap(f)</code>: on the left. <code>o.flatMap(of)</code>: on the right. Compare arithmetic: 0 + a = a and a + 0 = a. Associativity is (a + b) + c = a + (b + c).' },
      { type: 'steps', title: 'A map that breaks a law', intro: 'Counted, from Day 21, adds 1 to its step counter in every map.', steps: [
        { html: '<b>Identity?</b> <code>Counted.of(5)</code> is "5 (0 steps)". <code>Counted.of(5).map(x -&gt; x)</code> is "5 (1 steps)". Not equal. <b>Broken.</b>' },
        { html: '<b>Composition?</b> <code>map(f).map(g)</code> counts 2 steps; <code>map(g.compose(f))</code> counts 1. <b>Broken.</b>' },
        { html: '<b>The harm:</b> somebody who tidies two maps into one, normally perfectly safe, changes the result. A context that records something may do so in <b>flatMap</b>, from what the function itself returns, but map must leave the record alone. That is how Log works (next section).' }
      ] },
      { type: 'h', text: 'How to answer "does it obey the laws?"' },
      { type: 'list', ordered: true, items: [
        'List the <b>states</b> of the context: for Try, Success and Failure; for a "positive" context, positive and not positive.',
        'For each law and each state, work out both sides.',
        '<b>To disprove</b>, one counterexample is enough. Give concrete values. <b>To support</b>, test every state, and say why it holds in general.',
        'Hunt at the borders: empty, failure, zero, negative; and use an f that moves <b>from one state to another</b>.'
      ] },
      { type: 'steps', title: 'Recitation 8', intro: 'Class A holds an int. It accepts positive numbers and treats others as an error: <code>A.of(5)</code> shows A(5), <code>A.of(-1)</code> shows A(NotPos). map applies the function only if the state is positive; otherwise it returns this. Two NotPos objects count as equal.', steps: [
        { html: '<b>Functor laws.</b> With f = x + 3 and g = x * 3, test a positive and a non-positive object: both laws give true in the tests.', v: { use: ['ra'], out: 'true true true true' }, code: J`Function<Integer, Integer> f = x -> x + 3;
Function<Integer, Integer> g = x -> x * 3;
System.out.println(A.of(1).map(x -> x).equals(A.of(1)) + " "
    + A.of(-1).map(x -> x).equals(A.of(-1)) + " "
    + A.of(1).map(f).map(g).equals(A.of(1).map(g.compose(f))) + " "
    + A.of(-1).map(f).map(g).equals(A.of(-1).map(g.compose(f))));` },
        { html: '<b>Think about the borders yourself.</b> What if f leads from positive to non-positive, and g back? <code>f = x -&gt; -x</code>, <code>g = x -&gt; -x</code>, starting with 1. Two maps: 1 → −1, which is an error, and map now refuses to go on: A(NotPos). Merged: 1 → 1: A(1). <b>Not equal!</b>', v: { use: ['ra'], out: 'A(NotPos) A(1)' }, code: J`Function<Integer, Integer> neg = x -> -x;
System.out.println(A.of(1).map(neg).map(neg) + " " + A.of(1).map(neg.compose(neg)));` },
        { html: 'So the tests in the recitation passed because their functions never cross the border. This context does <b>not</b> obey the composition law for every f and g. A lesson about testing: passing tests support a law; one counterexample destroys it. (This is my own extension of the guide, checked by running it.)' },
        { html: '<b>Which could be flatMap: foo or bar?</b> foo always applies: <code>return f.apply(this.x)</code>. bar applies only if positive: otherwise <code>A.of(this.x)</code>.' },
        { html: '<b>Left identity with f = negate, a = −1.</b> f.apply(−1) is A.of(1): A(1). <code>A.of(-1).foo(f)</code> gives A(1): equal. <code>A.of(-1).bar(f)</code> refuses, and gives A(NotPos): <b>not equal</b>. bar fails.', v: { use: ['ra'], out: 'A(1) A(1) A(NotPos)' }, code: J`Function<Integer, A> neg = x -> A.of(-x);
System.out.println(neg.apply(-1) + " " + A.of(-1).foo(neg) + " " + A.of(-1).bar(neg));` },
        { html: '(The guide calls the failing law "right identity". By the definitions of Lecture 9, <code>of(a).flatMap(f) ≡ f(a)</code> is the <b>left</b> identity. Use the lecture\'s names.)' },
        { html: 'foo satisfies all three, so foo is the lawful flatMap. But then the purpose of the context changes: it no longer stops at an error, it only reports whether the <i>latest</i> number is positive. To be consistent, map must apply unconditionally too.' }
      ] },
      { type: 'exercise', id: 'd23v2-e2', level: 4, kind: 'Exam transfer', concept: 'monad', v: { pre: J`class Cap { private final int v; private Cap(int v) { this.v = v; } static Cap of(int v) { return new Cap(Math.min(v, 100)); } Cap map(Function<Integer, Integer> f) { return Cap.of(f.apply(v)); } Cap flatMap(Function<Integer, Cap> f) { return f.apply(v); } public String toString() { return "" + v; } }`, code: 'Function<Integer, Integer> f = x -> x + 50, g = x -> x - 50; System.out.println(Cap.of(80).map(f).map(g) + " " + Cap.of(80).map(g.compose(f)) + " " + Cap.of(80).map(x -> x)); Function<Integer, Cap> h = x -> Cap.of(x + 1); System.out.println(Cap.of(200).flatMap(h) + " " + h.apply(200)); Function<Integer, Cap> k = x -> Cap.of(x - 150); System.out.println(Cap.of(200).flatMap(k) + " " + k.apply(200));', out: '50 80 80\n100 100\n-50 50' }, title: 'Is Cap lawful?', prompt: 'A context <code>Cap</code> holds an int, never above 100: <code>of(v)</code> stores min(v, 100). <code>map(f)</code> is <code>Cap.of(f.apply(value))</code>; <code>flatMap(f)</code> is <code>f.apply(value)</code>. Check functor identity, functor composition and left identity. For each: an argument that it holds, or a counterexample.', hints: ['Composition: choose f that goes over the cap and g that comes back.', 'Left identity: choose an a that is itself above 100.'], solution: 'Functor identity: holds. The stored v is already <= 100, so min(v, 100) = v.\n\nFunctor composition: FAILS. Cap 80, f = x + 50, g = x - 50.\n  map(f).map(g): 80 -> 130, capped to 100 -> 50\n  map(g.compose(f)): 80 -> 130 -> 80\n\nLeft identity: FAILS for a > 100. a = 200, f = x -> Cap.of(x - 150).\n  Cap.of(200).flatMap(f): stored 100 -> f(100) = -50\n  f.apply(200) = 50', solLang: 'text', explain: 'A context that quietly changes the value it is given is always suspicious.' }
    ] },

    { title: 'The Log context, and finishing 2223S2', mins: 55, stages: ['Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'Printing is a side effect. The <g t="computation context">Log</g> context isolates it: instead of printing, a computation <b>carries its messages along</b> with its value. Only at the end does the client print the collected text, once. Your Lab 5 builds this class, so section 5 shows one plain version to learn from; write your own there.' },
      { type: 'steps', title: 'Design Log<T> with the skeleton of Day 21', steps: [
        { html: '<b>Stored:</b> a value and a String of messages.' },
        { html: '<b>Created:</b> <code>of(value, message)</code>, and <code>of(value)</code> with an empty log.' },
        { html: '<b>map:</b> the function knows nothing of logs and adds none. So: new value, <b>same log</b>. Then <code>map(x -&gt; x)</code> changes nothing, as the law demands.' },
        { html: '<b>flatMap:</b> the function returns a Log with its own messages. New value: from the returned Log. New log: <b>old messages, then new ones</b>.' },
        { html: '<b>The joint.</b> Messages are separated by a line break, but only if both sides are non-empty; otherwise <code>o.flatMap(x -&gt; Log.of(x))</code> would add a blank line and break right identity. The laws catch a real formatting bug here!', v: { post: J`Log<Integer> a = Log.<Integer>of(5, "start");
Function<Integer, Log<Integer>> inc = x -> Log.<Integer>of(x + 1, "add 1");
Function<Integer, Log<Integer>> dbl = x -> Log.<Integer>of(x * 2, "double");
Log<Integer> r = a.flatMap(inc).map(x -> x * 100).flatMap(dbl);
System.out.println(r); System.out.println(r.getLog());
System.out.println(a.map(x -> x).equals(a) + " " + Log.<Integer>of(5).flatMap(inc).equals(inc.apply(5)) + " " + a.flatMap(x -> Log.<Integer>of(x)).equals(a) + " " + a.flatMap(inc).flatMap(dbl).equals(a.flatMap(x -> inc.apply(x).flatMap(dbl))));`, out: 'Log[1200]\nstart\nadd 1\ndouble\ntrue true true true' }, code: LOG }
      ] },
      { type: 'h', text: '2223S2 Question 5: commands without side effects' },
      { type: 'p', html: 'On Day 18 each command printed while executing. Question 5 (4 marks) says: isolate the printing with Log. (a) Rewrite the abstract class Command. (b) Rewrite the main method so that the accumulated log is printed at the end.' },
      { type: 'steps', title: 'Follow the types', steps: [
        { html: 'execute used to be T → T. Now it also produces messages, so its result is a Log: <b>T → Log&lt;T&gt;</b>.' },
        { html: '<b>Combining two commands</b> was <code>next.execute(first.execute(receiver))</code>. Now first.execute returns a Log&lt;T&gt;, while next.execute wants a T and returns a Log&lt;T&gt;. A function T → Log&lt;T&gt; applied to a Log&lt;T&gt;: that is precisely <b>flatMap</b>.', v: { use: ['log'], post: J`class Add extends Command<Integer> { private final int k; Add(int k) { this.k = k; } @Override Log<Integer> execute(Integer x) { return Log.<Integer>of(x + k, "added " + k); } }
Log<Integer> r = new Add(1).then(new Add(10)).then(new Add(100)).execute(0); System.out.println(r); System.out.println(r.getLog());`, out: 'Log[111]\nadded 1\nadded 10\nadded 100' }, code: J`abstract class Command<T> {
    abstract Log<T> execute(T receiver);

    Command<T> then(Command<T> next) {
        return new Command<T>() {
            @Override
            Log<T> execute(T receiver) {
                return Command.this.execute(receiver)
                    .flatMap(x -> next.execute(x));
            }
        };
    }
}` },
        { html: '<b>(b) main:</b> collect the commands as before, execute the combined one on a new City, then print the log <b>once</b>:<br><code>invoker.executeCommand().map(c -&gt; c.execute(new City()).getLog()).ifPresent(s -&gt; System.out.println(s));</code>' },
        { html: 'Look at how little changed: a type and one flatMap. The Invoker needs no change at all. And associativity is what guarantees that reduce may combine the commands in any grouping.' }
      ] },
      { type: 'exercise', id: 'd23v2-e3', level: 3, kind: 'Implementation', concept: 'monad', v: { use: ['log'], post: 'Log<Integer> r = collatz(6); System.out.println(r); System.out.println(r.getLog());', out: 'Log[1]\n6 is even\n3 is odd\n10 is even\n5 is odd\n16 is even\n8 is even\n4 is even\n2 is even' }, title: 'Collatz with a log', prompt: 'One step of the Collatz sequence: halve an even number, otherwise 3n + 1. Write <code>Log&lt;Integer&gt; step(int n)</code>, which logs "6 is even" or "3 is odd", and <code>Log&lt;Integer&gt; collatz(int n)</code>, which goes on until 1 recursively and gathers the whole log.', hints: ['collatz(1) is Log.of(1).', 'Otherwise: do one step, then flatMap collatz.'], solution: J`Log<Integer> step(int n) {
    return n % 2 == 0
        ? Log.<Integer>of(n / 2, n + " is even")
        : Log.<Integer>of(3 * n + 1, n + " is odd");
}

Log<Integer> collatz(int n) {
    return n == 1
        ? Log.<Integer>of(1)
        : step(n).flatMap(x -> collatz(x));
}` }
    ] },

    { title: 'Practice, exam connection and consolidation', mins: 45, stages: ['Independent practice', 'Exam application', 'Consolidation'], blocks: [
      { type: 'predict', id: 'd23v2-p2', concept: 'except', rows: 6, q: 'What is printed?', code: J`void a() {
    try {
        b();
        System.out.println("a1");
    } catch (NullPointerException e) {
        System.out.println("a2");
    } finally {
        System.out.println("a3");
    }
    System.out.println("a4");
}
void b() {
    try {
        int[] xs = new int[1];
        xs[5] = 1;
    } catch (ArithmeticException e) {
        System.out.println("b1");
    } finally {
        System.out.println("b2");
    }
    System.out.println("b3");
}
try {
    a();
} catch (RuntimeException e) {
    System.out.println("top");
}`, answer: 'b2\na3\ntop', explain: 'xs[5] throws ArrayIndexOutOfBoundsException. No catch in b or a fits. On the way out both finally blocks run. b3, a1 and a4 are skipped. The outer catch takes any RuntimeException.' },
      { type: 'exercise', id: 'd23v2-e4', level: 2, kind: 'Prediction', concept: 'refs', v: { code: 'List<String> list = List.of("a", "b", "c"); System.out.println(list.get(2) + list.size() + list.contains("z")); list.add("z");', out: 'c3false', err: 'UnsupportedOperationException' }, title: 'Which run without error? (after 2425S2 Q8)', prompt: 'For <code>List&lt;String&gt; list = List.of("a", "b", "c");</code> which of these cause neither a compile nor a runtime error: <code>list.add("z")</code>, <code>list.get(2)</code>, <code>list.size()</code>, <code>list.contains("z")</code>, <code>list.clear()</code>? For the others: checked or unchecked exception?', hints: ['Which of them would change the list?'], solution: 'Fine: get(2), size(), contains("z") (it returns false).\nadd and clear compile, but throw UnsupportedOperationException at runtime,\nwhich is unchecked (a RuntimeException).', solLang: 'text' },
      { type: 'exercise', id: 'd23v2-e5', level: 4, kind: 'Exam transfer', concept: 'monad', v: { code: J`<T> Optional<List<T>> twice(Optional<T> m) { return m.flatMap(x -> m.map(y -> List.of(x, y))); }
System.out.println(twice(Optional.of(3)) + " " + Stream.of(1, 2).flatMap(x -> Stream.of(1, 2).map(y -> x + "" + y)).toList());`, out: 'Optional[[3, 3]] [11, 12, 21, 22]' }, title: 'Doing a monad twice (after 2425S2 Q15)', prompt: 'A generic method <code>twice(m)</code> is <code>m.flatMap(x -&gt; m.flatMap(y -&gt; m.unit(new Pair&lt;T, T&gt;(x, y))))</code>. Which is <b>not</b> always true?<br>(A) The effect of m is performed twice, in sequence.<br>(B) x and y have the same type.<br>(C) x and y always have the same value.<br>(D) twice is pure if m is pure.', hints: ['Try m = a stream with the elements 1 and 2.', 'Or an m that reads the next number typed by a user.'], solution: '(C). For an Optional holding 3, x and y are both 3. But for a stream with the\nelements 1 and 2, the pairs are (1,1), (1,2), (2,1), (2,2). And for a context that\nreads input, the second reading may differ from the first.\nx and y have the same TYPE T, not necessarily the same VALUE.', solLang: 'text', explain: 'A monad stands for a computation that yields values, not for one fixed value.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Trace: run until something throws; first fitting catch (same class or superclass); finally always; anything uncaught goes on to the caller.',
        'Checked exceptions must be caught or declared; RuntimeExceptions need not.',
        'Try keeps the exception inside a value. of takes a Supplier, so that the failure happens inside.',
        'Functor: map with the identity changes nothing; two maps can be merged.',
        'Monad: left identity, right identity, associativity.',
        'One counterexample disproves a law. Look at the borders between states.',
        'Log: map keeps the log; flatMap appends. T → Log&lt;T&gt; steps are chained with flatMap.'
      ] },
      { type: 'mcq', id: 'd23v2-m3', concept: 'monad', q: 'Which law is <code>Optional.of(a).flatMap(f)</code> equals <code>f.apply(a)</code>?', options: ['Functor identity', 'Left identity of the monad', 'Right identity of the monad', 'Associativity'], answer: 1, explain: 'of stands on the left.' },
      { type: 'mcq', id: 'd23v2-m4', concept: 'monad', q: 'A student\'s <code>Log.map</code> appends "mapped" to the log every time. Which law fails first?', options: ['Left identity', 'Functor identity', 'Right identity', 'None'], answer: 1, explain: '<code>o.map(x -&gt; x)</code> has a longer log than o.' },
      { type: 'checklist', id: 'd23v2-mastery', title: 'Mastery checkpoint', items: ['I traced every try/catch/finally question correctly', 'I implemented Try with Success and Failure', 'I can write the five laws from memory, and find a counterexample at a border', 'My Log passes tests for all the laws', 'I can explain why chaining commands became a flatMap'] },
      { type: 'p', html: 'Next: <a href="#/day/24">Day 24: parallel streams</a>.' }
    ] }
  ]
}); })();
