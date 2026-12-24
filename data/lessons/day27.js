(() => { const J = String.raw;
const LOCK = 'This part contains my worked solutions to 2324S1. Sit the paper first (section 3): an unseen paper can be used only once, and it is worth far more as a test than as reading material.';
const SHAPE = J`interface Shape {
    public double getArea();
}`;
const CIRCLE = J`class Circle implements Shape {
    private final double radius;
    Circle(double radius) { this.radius = radius; }
    Circle(Circle c) { this(c.radius); }
    public double getArea() { return Math.PI * this.radius * this.radius; }
    public String toString() { return "Circle with radius " + this.radius; }
}`;
const SQUARE = J`class Square implements Shape {
    private final double side;
    Square(double side) { this.side = side; }
    Square(Square c) { this(c.side); }
    public double getArea() { return this.side * this.side; }
    public String toString() { return "Square with side " + this.side; }
}
interface Fillable<T> { public T unfill(); }`;
const HINT = J`void printHint(int guess, int secret) {
    if (guess < secret) { System.out.println(guess + " is too low"); }
    if (guess > secret) { System.out.println(guess + " is too high"); }
}`;
const PLAY = J`void playGame(int secret, Supplier<Integer> input) {
    Stream.<Integer>generate(input)
        .takeWhile(guess -> guess != secret)
        .forEach(guess -> printHint(guess, secret));
}`;
const EITHER = J`class Either<A, B> {
    private final Optional<A> a;
    private final Optional<B> b;
    Either(Optional<A> a, Optional<B> b) { this.a = a; this.b = b; }
    static <A, B> Either<A, B> ofA(A a) { return new Either<A, B>(Optional.of(a), Optional.empty()); }
    static <A, B> Either<A, B> ofB(B b) { return new Either<A, B>(Optional.empty(), Optional.of(b)); }
    public String toString() { return this.applyAorB(x -> "A:" + x, y -> "B:" + y); }
@@}`;
const EM = J`    <R> R applyA(Function<? super A, ? extends R> f) {
        return this.a.<R>map(f).orElseThrow();
    }

    <R> R applyB(Function<? super B, ? extends R> f) {
        return this.b.<R>map(f).orElseThrow();
    }

    <R> R applyAorB(Function<? super A, ? extends R> f,
            Function<? super B, ? extends R> g) {
        return this.a.<R>map(f).orElseGet(() -> this.applyB(g));
    }`;
const WORK = J`int doWork(int t, int x) { try { Thread.sleep(t * 40L); } catch (InterruptedException e) { } return t + x; }`;
const TM = J`    Task thenApply(Task other) {
        return new Task(this.UOpOrCF.<CompletableFuture<Integer>>applyB(
            cf -> other.UOpOrCF.<CompletableFuture<Integer>>applyA(
                f -> cf.thenApplyAsync(f))));
    }

    Integer get() {
        return this.UOpOrCF.<Integer>applyB(cf -> cf.join());
    }`;
const TASK = J`class Task {
    private final Either<UnaryOperator<Integer>, CompletableFuture<Integer>> UOpOrCF;
    Task(UnaryOperator<Integer> f) { this.UOpOrCF = Either.ofA(f); }
    Task(Integer t) { this.UOpOrCF = Either.ofB(CompletableFuture.completedFuture(t)); }
    Task(CompletableFuture<Integer> cf) { this.UOpOrCF = Either.ofB(cf); }
@@}`;
registerLesson(27, {
  lib: { pair: 'record Pair<T, U>(T t, U u) {}', shape: SHAPE, circle: CIRCLE, square: SQUARE, hint: HINT, play: PLAY, either: EITHER.replace('@@', EM + '\n'), work: WORK },
  sections: [
    { title: 'How to sit a paper', mins: 25, stages: ['Exam application'], blocks: [
      { type: 'p', html: 'Until now every exercise told you which day it belonged to. In the exam nobody does. Today you find out how much you can do <b>unseen, against the clock and without help</b>. A low score is normal for a first full paper, and useful: it shows precisely where the next marks are.' },
      { type: 'h', text: 'Conditions' },
      { type: 'table', head: ['', 'Today'], rows: [
        ['Paper', '<b>CS2030 2324S1</b> (Nov/Dec 2023): 9 questions, 40 marks, 2 hours. Your PDF.'],
        ['Materials', 'The original was open book. I recommend <b>closed book</b> plus the Java API pages, as in the most recent paper (2526S2).'],
        ['Where to write', 'A plain text editor. <b>No JShell, no compiler, no autocompletion</b>, as in Examplify.'],
        ['Phone', 'Out of the room. If the site\'s timer is on your phone, face down.']
      ] },
      { type: 'h', text: 'Three passes' },
      { type: 'list', ordered: true, items: [
        '<b>Read, 5 minutes.</b> Read the whole paper. Mark each question A (I see the answer), B (I know roughly how) or C (no idea). Look for questions that use an earlier one: they can usually be answered <i>without</i> having solved it.',
        '<b>Write, about 100 minutes.</b> All As, then Bs, then Cs. Limit: <b>3 minutes per mark minus a little</b>; a 4-mark question gets 11 minutes. When the time is up, write one line saying what is missing, and go on.',
        '<b>Check, 15 minutes.</b> Go through every answer with the checklist below. This is worth more than one more half-finished question.'
      ] },
      { type: 'note', kind: 'exam', title: 'Marks for unfinished answers', html: 'Never leave a blank. In this order, write: (1) the <b>method header</b> with the correct types; (2) the <b>fields and constructor</b>; (3) the pipeline as far as you can, with a comment for the missing stage. I have no official mark scheme, but structured questions of 4 to 6 marks can hardly be marked as all or nothing.' },
      { type: 'h', text: 'Checklist for the last 15 minutes' },
      { type: 'list', items: [
        'Fields <code>private final</code>? No setter, no field changed after construction?',
        'Does toString match the sample, character by character?',
        'Sample lines that end in an <b>error</b>: does your code give that error, for that reason?',
        'Any forbidden thing: null, get(), isPresent(), a loop, a three-argument reduce, a second return?',
        'Empty stream, empty list, one element?',
        'Every opening bracket closed? Every generic call with the right type?'
      ] }
    ] },

    { title: 'Warm-up: write from memory', mins: 25, stages: ['Active recall'], blocks: [
      { type: 'p', html: 'Musicians play scales before a concert. Write each of these on paper in at most three minutes, then open the solution. If one fails, look it up now, not during the paper.' },
      { type: 'exercise', id: 'd27v2-w1', level: 1, kind: 'Recall', concept: 'closure', title: 'Scale 1: an immutable class with a subclass', v: { post: 'System.out.println(new Pen("red")); System.out.println(new Marker(new Pen("red"), 5));', out: 'red pen\nred pen, 5 mm' }, prompt: '<code>new Pen("red")</code> shows <code>red pen</code>. <code>new Marker(new Pen("red"), 5)</code> shows <code>red pen, 5 mm</code>. Pen also needs a constructor that copies a Pen.', hints: ['Marker\'s constructor must call super( … ) with something Pen accepts.'], solution: J`class Pen {
    private final String colour;

    Pen(String colour) {
        this.colour = colour;
    }

    Pen(Pen other) {
        this(other.colour);
    }

    @Override
    public String toString() {
        return this.colour + " pen";
    }
}

class Marker extends Pen {
    private final int width;

    Marker(Pen pen, int width) {
        super(pen);
        this.width = width;
    }

    @Override
    public String toString() {
        return super.toString() + ", " + this.width + " mm";
    }
}` },
      { type: 'exercise', id: 'd27v2-w2', level: 1, kind: 'Recall', concept: 'generics', solLang: 'text', title: 'Scale 2: six signatures', prompt: 'Write from memory: (1) map of a context C&lt;T&gt; with wildcards; (2) its flatMap; (3) the two-argument reduce of Stream&lt;T&gt;; (4) the one-argument reduce and its result; (5) the header of a generic method that needs to compare Ts; (6) the single method each of Supplier, Consumer, Predicate, Function, BiFunction.', hints: ['Consumer: super. Producer: extends.'], solution: '(1) <R> C<R> map(Function<? super T, ? extends R> f)\n(2) <R> C<R> flatMap(Function<? super T, ? extends C<? extends R>> f)\n(3) T reduce(T identity, BinaryOperator<T> op)\n(4) Optional<T> reduce(BinaryOperator<T> op)\n(5) <T extends Comparable<T>> …     (more general: <T extends Comparable<? super T>>)\n(6) get()   accept(t)   test(t)   apply(t)   apply(t, u)' },
      { type: 'predict', id: 'd27v2-p1', concept: 'streams', rows: 2, q: 'Scale 3: pipelines. What is printed?', code: J`System.out.println(Stream.of(4, 7, 1)
    .map(x -> List.of(x))
    .reduce(List.<Integer>of(), (a, b) -> Stream.concat(a.stream(), b.stream()).toList()));
System.out.println(Stream.iterate(1, x -> x * 2).takeWhile(x -> x != 16).count());`, answer: '[4, 7, 1]\n4', explain: 'First line: each element becomes a small list; reduce joins them. Second: 1, 2, 4, 8; takeWhile stops before 16.' },
      { type: 'mcq', id: 'd27v2-m1', concept: 'closure', q: 'Inside <code>class F { F twice() { return new F() { int go(int x) { return F.this.go(this.go(x)); } }; } … }</code>, what does <code>F.this</code> refer to?', options: ['the new anonymous object', 'the F on which twice() was called', 'the class F', 'nothing; it does not compile'], answer: 1, explain: 'The enclosing object, captured by the inner class (Day 22). And this.go(x) would call itself for ever: a classic mistake.' }
    ] },

    { title: 'The paper', mins: 120, stages: ['Exam application'], blocks: [
      { type: 'p', html: 'Open your PDF of <b>2324S1</b>, start the <a href="#/exams/mock">two-hour timer</a> (choose 2324S1), and begin.' },
      { type: 'table', head: ['Question', 'Marks', 'Budget', 'You should finish by'], rows: [
        ['Reading', '', '5 min', '0:05'], ['1', '4', '10 min', '0:15'], ['2', '6', '15 min', '0:30'], ['3', '5', '13 min', '0:43'], ['4', '4', '10 min', '0:53'], ['5', '4', '11 min', '1:04'], ['6', '4', '10 min', '1:14'], ['7', '4', '9 min', '1:23'], ['8', '4', '10 min', '1:33'], ['9', '5', '13 min', '1:46'], ['Checking', '', '14 min', '2:00']
      ] },
      { type: 'note', kind: 'warn', html: 'Do not modify the classes given in the paper unless you are told to. Two of the questions belong together with an earlier one; read before you skip.' },
      { type: 'h', text: 'As soon as time is up' },
      { type: 'list', ordered: true, items: [
        'Beside each answer, write how sure you are: <b>S</b> (sure), <b>H</b> (half) or <b>G</b> (guess). Do it <i>before</i> seeing any solution.',
        'Take a break of at least 20 minutes.',
        'Type your answers into JShell and test them against the transcripts in the paper. What does the compiler say? This is where you learn most.',
        'Only then unlock the solutions.'
      ] }
    ] },

    { title: 'Solutions: Questions 1 to 3 (class design)', mins: 45, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'note', kind: 'warn', html: 'There is no official mark scheme. The solutions are mine and have been run in Java 21; the mark splits are my estimates.' },
      { type: 'steps', title: 'Question 1: FilledCircle (4 marks)', intro: 'A subclass of a given Circle that adds a colour and can be turned back.', steps: [
        { html: '<b>Relationship.</b> The transcript assigns a filledCircle to a variable of type Circle. So FilledCircle <b>is a</b> Circle: extends.' },
        { html: '<b>Constructor.</b> It receives a Circle, but <code>radius</code> is private and has no getter. How does the radius reach the superclass? Through the copy constructor: <code>super(circle)</code>. That is why the paper provides it.' },
        { html: '<b>unfill</b> must return a plain Circle. Not <code>return this</code>: that would still display as filled. The copy constructor again.' },
        { html: '<b>toString.</b> Compare the two samples: <code>"Filled"</code> + the Circle\'s text + <code>" and "</code> + the colour.', v: { use: ['shape', 'circle'], pre: 'import java.awt.Color;', post: 'Circle circle = new Circle(1.0); FilledCircle fc = new FilledCircle(circle, Color.BLUE); System.out.println(fc); circle = fc; System.out.println(circle + " | " + fc.unfill());', out: 'FilledCircle with radius 1.0 and java.awt.Color[r=0,g=0,b=255]\nFilledCircle with radius 1.0 and java.awt.Color[r=0,g=0,b=255] | Circle with radius 1.0' }, code: J`class FilledCircle extends Circle {
    private final Color color;

    FilledCircle(Circle circle, Color color) {
        super(circle);
        this.color = color;
    }

    Circle unfill() {
        return new Circle(this);
    }

    @Override
    public String toString() {
        return "Filled" + super.toString() + " and " + this.color;
    }
}` },
        { html: '<b>Marks (estimate):</b> extends and private final field 1; constructor 1; unfill 1; toString through super 1.<br><b>Often lost:</b> a second radius field; storing the Circle as a field <i>and</i> extending it; making radius protected (Circle must not be changed).' }
      ] },
      { type: 'steps', title: 'Question 2: FilledSquare with Fillable (6 marks)', intro: 'FilledSquare must be a Square and a Fillable&lt;Square&gt;. The marks are for where the colour and unfill live, so that a FilledRectangle would need no copied code.', steps: [
        { html: '<b>The obstacle.</b> "Put the shared colour in a superclass" was your first thought (Day 12). But FilledSquare already extends Square, and Java allows only one superclass.' },
        { html: '<b>The way out</b> is in the paper\'s hint, "delegate": has-a instead of is-a. A separate class holds the colour and the plain shape and knows how to unfill. FilledSquare has one and passes the work on.' },
        { html: '<b>Make it generic,</b> since it must serve squares, rectangles and whatever comes next: <code>FilledShape&lt;T extends Shape&gt; implements Fillable&lt;T&gt;</code>.', v: { use: ['shape', 'square'], pre: 'import java.awt.Color;', post: 'FilledSquare f = new FilledSquare(new Square(2.0), Color.RED); Square s = f; Shape h = f; Fillable<Square> g = f; System.out.println(g.unfill() + " " + h.getArea());', out: 'Square with side 2.0 4.0' }, code: J`class FilledShape<T extends Shape> implements Fillable<T> {
    private final T shape;
    private final Color color;

    FilledShape(T shape, Color color) {
        this.shape = shape;
        this.color = color;
    }

    @Override
    public T unfill() {
        return this.shape;
    }
}

class FilledSquare extends Square implements Fillable<Square> {
    private final FilledShape<Square> filled;

    FilledSquare(Square square, Color color) {
        super(square);
        this.filled = new FilledShape<Square>(new Square(square), color);
    }

    @Override
    public Square unfill() {
        return this.filled.unfill();
    }
}` },
        { html: '<b>Why <code>new Square(square)</code>?</b> The argument might itself be a FilledSquare. The copy guarantees that unfill gives a plain one.' },
        { html: '<b>Test of the design:</b> a FilledRectangle is now the same few lines with Rectangle in place of Square. Neither colour nor the logic of unfill is written twice.' },
        { html: '<b>Marks (estimate):</b> the four relationships 2; a separate class with the colour 2; delegation 2. A solution with the colour directly in FilledSquare works, but misses what is asked: perhaps 3 of 6.' }
      ] },
      { type: 'steps', title: 'Question 3: Func with decompose (5 marks)', intro: 'compose exists. decompose must undo the last composition; on a function that was never composed it changes nothing. Use Optional, no null.', steps: [
        { html: '<b>What must a function remember?</b> The function it was before the last compose. The original ones have none: "may not exist" → <code>Optional&lt;Func&gt;</code>.' },
        { html: '<b>Two ways to be created.</b> By the client, <code>new Func() { … }</code>: no predecessor. By compose: predecessor = the Func on which compose was called. So two constructors, and the second is private: clients should not know of it.' },
        { html: '<b>Undo:</b> predecessor if there is one, otherwise myself. In Optional words: <code>orElse(this)</code>.', v: { post: J`Func f = new Func() { Integer apply(Integer x) { return 2 * x; } }; Func g = new Func() { Integer apply(Integer x) { return 2 + x; } };
System.out.println(f.apply(10) + " " + f.compose(g).apply(10) + " " + f.compose(g).decompose().apply(10) + " " + f.compose(g).decompose().decompose().apply(10) + " " + f.compose(g).compose(g).decompose().apply(10));`, out: '20 24 20 20 24' }, code: J`abstract class Func {
    private final Optional<Func> previous;

    Func() {
        this(Optional.<Func>empty());
    }

    private Func(Optional<Func> previous) {
        this.previous = previous;
    }

    abstract Integer apply(Integer x);

    Func compose(Func other) {
        return new Func(Optional.<Func>of(this)) {
            @Override
            Integer apply(Integer x) {
                return Func.this.apply(other.apply(x));
            }
        };
    }

    Func decompose() {
        return this.previous.orElse(this);
    }
}` },
        { html: '<b>Check with the sample:</b> f.compose(g).apply(10): first g gives 12, then f gives 24 ✓. After one decompose: f, 20 ✓. A second: still f ✓.' },
        { html: '<b>Watch the syntax:</b> <code>new Func(argument) { body }</code> passes the argument to the constructor of the superclass.' },
        { html: '<b>Marks (estimate):</b> Optional field 1; constructors 2; compose 1; decompose with orElse 1.<br><b>Often lost:</b> isPresent and get in decompose; an assignment to the field in compose (which would change the original f).' }
      ] }
    ] },

    { title: 'Solutions: Questions 4 to 7 (streams and side effects)', mins: 45, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Question 4: a stream into an ImList (4 marks)', intro: 'One pipeline, no three-argument reduce, and an empty stream must give an empty ImList.', steps: [
        { html: '<b>Types.</b> Start: Stream&lt;Integer&gt;. End: ImList&lt;Integer&gt;. Two-argument reduce is <code>T reduce(T, BinaryOperator&lt;T&gt;)</code>: the result has the same type as the elements.' },
        { html: '<b>So the elements must first become ImLists.</b> map each x to a list with only x. "Make the elements what you want the result to be" is the key to every two-argument reduce.' },
        { html: '<b>Identity:</b> the empty list. It also takes care of the empty stream.', v: { use: ['ImList'], pre: 'Stream<Integer> stream = Stream.of(1, 2, 3);', post: 'System.out.println(r + " " + Stream.<Integer>of().map(x -> new ImList<Integer>().add(x)).reduce(new ImList<Integer>(), (a, b) -> a.addAll(b)));', out: '[1, 2, 3] []', sub: [['stream\n    .map', 'ImList<Integer> r = stream\n    .map']] }, code: J`stream
    .map(x -> new ImList<Integer>().add(x))
    .reduce(new ImList<Integer>(), (a, b) -> a.addAll(b));` },
        { html: 'Joining lists is associative and the empty list is a true identity, so it is also correct in parallel (Day 24).' },
        { html: '<b>Often lost:</b> <code>.reduce(new ImList&lt;Integer&gt;(), (list, x) -&gt; list.add(x))</code>. It looks natural, but x is not an ImList; with a stream of Integers this does not compile.' }
      ] },
      { type: 'steps', title: 'Question 5: issorted (4 marks)', intro: 'A generic method with one return. Watch the sample: one element gives true, but the <b>empty stream gives false</b>. For a type without a natural order it must not compile.', steps: [
        { html: '<b>Header.</b> The error message in the paper tells you the bound: Comparable&lt;T&gt;. <code>&lt;T extends Comparable&lt;T&gt;&gt; boolean issorted(Stream&lt;T&gt; stream)</code>.' },
        { html: '<b>What must be remembered</b> while going through? The last element seen, and whether all was in order so far. Two things: a <code>record Pair&lt;T, U&gt;(T t, U u) {}</code>.' },
        { html: '<b>Empty gives false:</b> so no identity but the <i>one-argument</i> reduce, whose Optional is empty for an empty stream: <code>.orElse(false)</code>. The odd-looking sample is in fact a hint.', v: { use: ['pair'], pre: 'class A { }', post: 'System.out.println(issorted(Stream.of(1, 2, 3)) + " " + issorted(Stream.of(1, 3, 2)) + " " + issorted(Stream.of(1, 1, 1)) + " " + issorted(Stream.of(1)) + " " + issorted(Stream.<Integer>of()));', out: 'true false true true false' }, code: J`<T extends Comparable<T>> boolean issorted(Stream<T> stream) {
    return stream
        .map(x -> new Pair<T, Boolean>(x, true))
        .reduce((p, q) -> new Pair<T, Boolean>(q.t(),
            p.u() && p.t().compareTo(q.t()) <= 0))
        .map(p -> p.u())
        .orElse(false);
}` },
        { html: '<b>Is this safe in parallel?</b> No: when q is itself a combined part, its first element has been forgotten. A version that remembers first, last and the verdict is associative (Day 24). The question does not ask for it.', v: { pre: 'record Run<T>(T first, T last, boolean ok) {}', post: 'System.out.println(sortedPar(IntStream.range(0, 5000).boxed().parallel()) + " " + sortedPar(Stream.of(1, 5, 2, 6).parallel()) + " " + sortedPar(Stream.<Integer>of()));', out: 'true false false' }, code: J`// record Run<T>(T first, T last, boolean ok) {}
<T extends Comparable<T>> boolean sortedPar(Stream<T> stream) {
    return stream
        .map(x -> new Run<T>(x, x, true))
        .reduce((p, q) -> new Run<T>(p.first(), q.last(),
            p.ok() && q.ok() && p.last().compareTo(q.first()) <= 0))
        .map(r -> r.ok())
        .orElse(false);
}` },
        { html: '<b>Marks (estimate):</b> header 1; pairs 1; reduce 1; result with the empty case 1.<br><b>Often lost:</b> using the stream twice (for example with zip or count): a stream can be consumed only once.' }
      ] },
      { type: 'steps', title: 'Question 6: the guessing game without input inside (4 marks)', steps: [
        { html: '<b>Isolate the side effect:</b> playGame must not know Scanner. It asks for "the next guess", whatever that may be. The sample call passes <code>() -&gt; sc.nextInt()</code>: a <b>Supplier&lt;Integer&gt;</b> (Day 22).' },
        { html: '<b>An endless source of guesses:</b> <code>Stream.generate(input)</code>, which calls get() for each element.' },
        { html: '<b>Stop at the right guess:</b> takeWhile. <b>For each wrong one:</b> printHint.', v: { use: ['hint'], post: 'Iterator<Integer> it = List.of(50, 3, 5, 9).iterator(); playGame(5, () -> it.next()); System.out.println("next: " + it.next());', out: '50 is too high\n3 is too low\nnext: 9' }, code: PLAY },
        { html: '<b>Why does the hint appear right after each guess</b> and not after all of them? Laziness: each element travels through the whole pipeline before the next is fetched (Day 10).' },
        { html: '<b>Often lost:</b> <code>filter</code> instead of takeWhile: it would never stop. And <code>Stream.iterate</code>, which computes each element from the previous one; guesses do not depend on each other.' }
      ] },
      { type: 'steps', title: 'Question 7: a test for the game (4 marks)', intro: 'The guesses come from a list. playGame wants a Supplier.', steps: [
        { html: '<b>The difficulty:</b> each call of get() must return a <i>different</i> value: the next one. Something has to remember the position. A counter variable? A lambda cannot change a local variable (effectively final, Day 22).' },
        { html: '<b>An Iterator</b> is exactly that: an object whose <code>next()</code> yields the next element each time. The variable <code>it</code> never changes; the state is inside the object.', v: { use: ['hint', 'play'], post: 'test(List.of(1, 2, 3, 4, 6, 7, 8, 9, 5, 10), 5);', out: '1 is too low\n2 is too low\n3 is too low\n4 is too low\n6 is too high\n7 is too high\n8 is too high\n9 is too high' }, code: J`void test(List<Integer> list, int secret) {
    Iterator<Integer> it = list.iterator();
    playGame(secret, () -> it.next());
}` },
        { html: '<b>The moral of 6 and 7:</b> because the side effect was passed in, the same playGame works with a keyboard and with a list. That is what makes it testable.' },
        { html: '<b>Alternatives:</b> a Scanner that reads from a String, or a small class with a private index that implements Supplier&lt;Integer&gt;. If you could not do Question 6, Question 7 was still possible: it uses only the header.' }
      ] }
    ] },

    { title: 'Solutions: Questions 8 and 9 (Either and tasks)', mins: 40, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Question 8: applyA, applyB, applyAorB (4 marks)', intro: 'Either holds one of two values, as two Optionals. Three methods are to be written.', steps: [
        { html: '<b>applyA:</b> takes a function on an A, returns its <i>bare</i> result (the sample shows 2, not Optional[2]). When there is no A, the sample shows a NoSuchElementException from <code>orElseThrow</code>. The paper has given the method away.' },
        { html: '<b>applyAorB:</b> two functions, one result type R. "Use f if there is an A, otherwise use g on the B": map, then the alternative.', code: EM },
        { html: '<b>Why orElseGet?</b> <code>orElse(this.applyB(g))</code> evaluates applyB <i>always</i>, and throws when there is only an A (Day 20). This one detail decides whether the method works.' },
        { html: '<b>Why <code>&lt;R&gt;map(f)</code>?</b> Without it, the compiler infers "some subtype of R" from the wildcard, and orElseGet no longer fits. If you write the functions without wildcards, you do not need it.' },
        { html: '<b>Marks (estimate):</b> 1 + 1 + 2.' }
      ] },
      { type: 'code', caption: 'Test of Question 8 with the paper\'s class', v: { use: ['either'], out: '2 11 B:q 2' }, code: J`System.out.println(Either.<Integer, String>ofA(1).applyA(x -> x + 1)
    + " " + Either.<Integer, String>ofB("1").applyB(x -> x + "1")
    + " " + Either.<Integer, String>ofB("q")
    + " " + Either.<Integer, String>ofA(1).applyAorB(x -> x + 1, y -> y + "1"));
// 2 11 B:q 2` },
      { type: 'steps', title: 'Question 9: tasks in a stream (5 marks)', intro: 'A list of slow functions is to be chained asynchronously by a stream reduction. Class Task holds either a function or a CompletableFuture; add what is missing.', steps: [
        { html: '<b>What does the pipeline call?</b> <code>reduce(new Task(0), (x, y) -&gt; x.thenApply(y))</code> and <code>task.get()</code>. So two methods: <code>Task thenApply(Task other)</code> and <code>Integer get()</code>.' },
        { html: '<b>Who is x, who is y?</b> In a sequential reduce, x is the result so far: at the start <code>new Task(0)</code>, a future. y is the next element: a function. So: take the future out of <code>this</code> (applyB), the function out of <code>other</code> (applyA), and connect them.' },
        { html: '<b>thenApply or thenApplyAsync?</b> The first future is already complete. thenApply on a completed future runs the function <i>at once on the calling thread</i>: main would be blocked for all 15 seconds. The paper wants main to be free: <b>thenApplyAsync</b>.' },
        { html: '<b>Wrap the new future</b> in a Task again.', code: TM },
        { html: '<b>About the type arguments.</b> Task has three constructors. Without <code>&lt;CompletableFuture&lt;Integer&gt;&gt;</code> the compiler cannot decide which is meant ("reference to Task is ambiguous"). A marker would probably not deduct for it, but JShell insists.' },
        { html: '<b>The question in the text:</b> how can a UnaryOperator be mapped to a CompletableFuture? It cannot: to start it, its input must be known, and that is the result of the previous task. Hence the detour through Task.' },
        { html: '<b>Another way, without Task:</b> map each function to a function <i>on futures</i>, and compose these (Day 22). All elements then have the same type, and composition is associative.', v: { use: ['work'], pre: 'List<UnaryOperator<Integer>> list = List.of(x -> doWork(3, x), x -> doWork(6, x), x -> doWork(2, x), x -> doWork(4, x));', post: 'System.out.println(cf.join());', out: '15' }, code: J`CompletableFuture<Integer> cf = list.stream()
    .<Function<CompletableFuture<Integer>, CompletableFuture<Integer>>>map(
        task -> prev -> prev.thenApplyAsync(task))
    .reduce(prev -> prev, (f, g) -> f.andThen(g))
    .apply(CompletableFuture.<Integer>completedFuture(0));` },
        { html: '<b>Marks (estimate):</b> thenApply 3 or 4, get 1.' }
      ] },
      { type: 'code', caption: 'Test of Question 9 with a shortened clock (1 unit = 40 ms)', v: { use: ['either', 'work'], pre: TASK.replace('@@', TM + '\n') + '\nlong ms() { return System.nanoTime() / 1000000; }\nList<UnaryOperator<Integer>> list = List.of(x -> doWork(3, x), x -> doWork(6, x), x -> doWork(2, x), x -> doWork(4, x));\nlong t0 = ms();', code: '{ t0 = ms(); Task task = list.stream().map(x -> new Task(x)).reduce(new Task(0), (x, y) -> x.thenApply(y)); boolean quick = ms() - t0 < 200; Integer result = task.get(); System.out.println(quick + " " + result + " " + (ms() - t0 >= 590)); }', out: 'true 15 true' }, code: J`Task task = list.stream()
    .map(x -> new Task(x))
    .reduce(new Task(0), (x, y) -> x.thenApply(y));
boolean quick = ms() - t0 < 200;      // main is free at once: true
Integer result = task.get();          // 15, after 3 + 6 + 2 + 4 units` }
    ] },

    { title: 'Mark, and find out why', mins: 35, lock: LOCK, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'Compare your answers with the solutions. A different solution that behaves like the transcript and breaks no rule gets full marks. Be strict with the rest: what the examiner cannot see on the page does not count.' },
      { type: 'scoresheet', paper: '2324S1' },
      { type: 'h', text: 'The reason matters more than the number' },
      { type: 'p', html: 'For every lost mark decide <b>why</b>, because the remedy depends on it. Write each into the <a href="#/progress">error log</a> with its letter.' },
      { type: 'table', head: ['Letter', 'What happened', 'Remedy'], rows: [
        ['<b>K</b> knowledge', 'I did not know that a tool or rule exists.', 'Redo the lesson, then the drill below.'],
        ['<b>R</b> recognition', 'I knew the tool, but did not see that it was needed.', 'Study the recognition table on Day 26, section 7. For each question write "wording → tool".'],
        ['<b>E</b> execution', 'Right idea, faulty code (types, syntax, brackets).', 'Write the same answer again tomorrow from memory; compile it.'],
        ['<b>M</b> misreading', 'I overlooked a condition or a sample line.', 'Underline restrictions; tick off every sample line.'],
        ['<b>T</b> time', 'I would have managed it with more time.', 'Which question took too long? Practise it with the clock.']
      ] },
      { type: 'note', kind: 'tip', html: '<b>Compare with your S/H/G.</b> "Sure", but wrong, is the most important kind of mistake: you will not check it in the exam. Repair those first. "Guess", but right, still needs work.' },
      { type: 'h', text: 'What does the score mean?' },
      { type: 'p', html: 'It is a <b>starting point</b>, not a forecast. Below 12 of 40: go back to the days named above before you sit the next paper; Day 28 can wait. 12 to 24: usual after a first pass; the drills below are made for you. Above 24: strong for a first unseen paper; look for the pattern in what is left. (These bands are my own judgement, not NUS data.)' }
    ] },

    { title: 'Repair drills', mins: 60, lock: 'These drills are modelled on the question types of 2324S1, so they would give hints. Sit the paper first.', stages: ['Independent practice'], blocks: [
      { type: 'p', html: 'All new questions, each with the same core as one of the paper\'s. Do those whose type cost you marks; under 10 minutes each, without JShell at first.' },
      { type: 'exercise', id: 'd27v2-e1', level: 3, kind: 'Drill for Q1–2', concept: 'inherit', v: { post: 'Loan<Bike> l = new LoanedBike(new Bike("B7"), "Ann"); System.out.println(l + " / " + l.giveBack()); Bike b = new LoanedBike(new LoanedBike(new Bike("B7"), "Ann"), "Bo"); System.out.println(b);', out: 'Bike B7 (lent to Ann) / Bike B7\nBike B7 (lent to Bo)', pre: J`class Bike {
    private final String id;
    Bike(String id) { this.id = id; }
    Bike(Bike other) { this(other.id); }
    public String toString() { return "Bike " + this.id; }
}
interface Loan<T> { T giveBack(); }` }, title: 'Lending', prompt: 'Given <code>class Bike</code> (private id, <code>Bike(String)</code>, copy constructor, toString <code>Bike B7</code>) and <code>interface Loan&lt;T&gt; { T giveBack(); }</code>. Write LoanedBike, which is a Bike and a Loan&lt;Bike&gt;, displayed as <code>Bike B7 (lent to Ann)</code>. The borrower and giveBack should be reusable for a later LoanedBook. A bike that is lent on shows only the last borrower.', hints: ['Which class can hold the borrower, if LoanedBike must extend Bike?', 'Lent on: why does super.toString() show the first borrower only if you do not copy? Think about what super(bike) copies.'], solution: J`class LoanRecord<T> implements Loan<T> {
    private final T item;
    private final String borrower;

    LoanRecord(T item, String borrower) {
        this.item = item;
        this.borrower = borrower;
    }

    @Override
    public T giveBack() {
        return this.item;
    }

    @Override
    public String toString() {
        return this.item + " (lent to " + this.borrower + ")";
    }
}

class LoanedBike extends Bike implements Loan<Bike> {
    private final LoanRecord<Bike> loan;

    LoanedBike(Bike bike, String borrower) {
        super(bike);
        this.loan = new LoanRecord<Bike>(new Bike(bike), borrower);
    }

    @Override
    public Bike giveBack() {
        return this.loan.giveBack();
    }

    @Override
    public String toString() {
        return this.loan.toString();
    }
}`, explain: '<code>new Bike(bike)</code> strips an existing loan, so only the last borrower is shown.' },
      { type: 'exercise', id: 'd27v2-e2', level: 3, kind: 'Drill for Q3', concept: 'optional', v: { post: 'Counter c = new Counter().add(5).add(3); System.out.println(c + " " + c.undo() + " " + c.undo().undo().undo() + " " + c.undo().add(1).undo() + " " + c);', out: '8 5 0 5 8' }, title: 'A counter that can undo', prompt: 'Immutable: <code>new Counter()</code> shows 0; <code>add(n)</code>; <code>undo()</code> takes back the last add; at the start it changes nothing. Optional, no null, no isPresent.', hints: ['Each counter remembers the one it came from.'], solution: J`class Counter {
    private final int value;
    private final Optional<Counter> previous;

    Counter() {
        this(0, Optional.<Counter>empty());
    }

    private Counter(int value, Optional<Counter> previous) {
        this.value = value;
        this.previous = previous;
    }

    Counter add(int n) {
        return new Counter(this.value + n, Optional.<Counter>of(this));
    }

    Counter undo() {
        return this.previous.orElse(this);
    }

    @Override
    public String toString() {
        return "" + this.value;
    }
}` },
      { type: 'exercise', id: 'd27v2-e3', level: 3, kind: 'Drill for Q4', concept: 'reduce', v: { use: ['ImList'], post: 'System.out.println(reversed(Stream.of(1, 2, 3)) + " " + reversed(Stream.<String>of()) + " " + reversed(IntStream.range(0, 6).boxed().parallel()));', out: '[3, 2, 1] [] [5, 4, 3, 2, 1, 0]' }, title: 'Backwards into an ImList', prompt: '<code>&lt;T&gt; ImList&lt;T&gt; reversed(Stream&lt;T&gt; s)</code>: one return, no three-argument reduce, also correct in parallel.', hints: ['Lists of one element again. In which order do you join a and b?'], solution: J`<T> ImList<T> reversed(Stream<T> s) {
    return s.map(x -> new ImList<T>().add(x))
        .reduce(new ImList<T>(), (a, b) -> b.addAll(a));
}` },
      { type: 'exercise', id: 'd27v2-e4', level: 4, kind: 'Drill for Q5', concept: 'generics', v: { use: ['pair'], post: 'System.out.println(minMax(Stream.of(4, 1, 9, 3)) + " " + minMax(Stream.of("b")) + " " + minMax(Stream.<Integer>of()));', out: 'Optional[Pair[t=1, u=9]] Optional[Pair[t=b, u=b]] Optional.empty' }, title: 'Smallest and largest at once', prompt: 'Given <code>record Pair&lt;T, U&gt;(T t, U u) {}</code>. Generic method <code>minMax</code>: from a stream of comparable things, an Optional of the Pair (smallest, largest); empty for an empty stream. Write the header as well. The stream may be used only once.', hints: ['Start with the pair (x, x) for each x.', 'A helper is allowed only inside the lambda: a.compareTo(b) &lt;= 0 ? a : b.'], solution: J`<T extends Comparable<T>> Optional<Pair<T, T>> minMax(Stream<T> stream) {
    return stream
        .map(x -> new Pair<T, T>(x, x))
        .reduce((p, q) -> new Pair<T, T>(
            p.t().compareTo(q.t()) <= 0 ? p.t() : q.t(),
            p.u().compareTo(q.u()) >= 0 ? p.u() : q.u()));
}`, explain: 'This one is associative, so also parallel-safe.' },
      { type: 'exercise', id: 'd27v2-e5', level: 3, kind: 'Drill for Q6–7', concept: 'closure', v: { post: 'test(List.of("hi", "ok", "quit", "no"));', out: '> hi!\n> ok!' }, title: 'An echo without keyboard or screen', prompt: 'Write <code>void echo(Supplier&lt;String&gt; in, Consumer&lt;String&gt; out)</code>: for each input until "quit", send <code>&gt; hi!</code> to out. A single pipeline. Then <code>void test(List&lt;String&gt; inputs)</code>, which runs it on a list and prints to the screen.', hints: ['Compare strings with equals.', 'Iterator.'], solution: J`void echo(Supplier<String> in, Consumer<String> out) {
    Stream.<String>generate(in)
        .takeWhile(s -> !s.equals("quit"))
        .map(s -> "> " + s + "!")
        .forEach(out);
}

void test(List<String> inputs) {
    Iterator<String> it = inputs.iterator();
    echo(() -> it.next(), s -> System.out.println(s));
}` },
      { type: 'exercise', id: 'd27v2-e6', level: 4, kind: 'Drill for Q8', concept: 'optional', v: { use: ['either'], post: 'System.out.println(swap(Either.<Integer, String>ofA(3)) + " " + swap(Either.<Integer, String>ofB("x")) + " " + mapB(Either.<Integer, String>ofB("abc"), s -> s.length()) + " " + mapB(Either.<Integer, String>ofA(7), s -> s.length()));', out: 'B:3 A:x B:3 A:7' }, title: 'More with Either', prompt: 'Using only <code>ofA</code>, <code>ofB</code> and <code>applyAorB</code>, write as separate generic methods: <code>swap(e)</code>, turning an Either&lt;A, B&gt; into an Either&lt;B, A&gt;; and <code>mapB(e, f)</code>, applying f to a B and leaving an A as it is.', hints: ['applyAorB returns whatever both functions return: here an Either.', 'State the type: e.&lt;Either&lt;B, A&gt;&gt;applyAorB( … ).'], solution: J`<A, B> Either<B, A> swap(Either<A, B> e) {
    return e.<Either<B, A>>applyAorB(
        a -> Either.<B, A>ofB(a),
        b -> Either.<B, A>ofA(b));
}

<A, B, R> Either<A, R> mapB(Either<A, B> e, Function<? super B, ? extends R> f) {
    return e.<Either<A, R>>applyAorB(
        a -> Either.<A, R>ofA(a),
        b -> Either.<A, R>ofB(f.apply(b)));
}`, explain: 'applyAorB is the "fold" of Either: everything else can be written with it. ' },
      { type: 'checklist', id: 'd27v2-mastery', title: 'Mastery checkpoint', items: ['I sat the paper in two hours without help', 'Every question has a mark in the mark sheet', 'Every lost mark has a letter (K, R, E, M or T) in the error log', 'I repaired at least the two largest losses with a drill and the lesson'] },
      { type: 'p', html: 'Leave at least one day before <a href="#/day/28">Day 28</a>. Reviewing with a gap is better than doing two papers in a row.' }
    ] }
  ]
}); })();
