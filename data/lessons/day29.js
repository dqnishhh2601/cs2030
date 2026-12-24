(() => { const J = String.raw;
const LOCK = 'This part contains my worked solutions to 2526S2, the only paper in the newest format. Sit it first (section 3). It is your best prediction of April.';
const PAIR = 'record Pair<T, U>(T t, U u) {}';
const FL = J`record Flight(String flightId, String origin, String dest, int delay, double fare) {}
List<Flight> flights = List.of(
    new Flight("SQ321", "SIN", "LHR", 45, 1200.0), new Flight("SQ322", "SIN", "LHR", -5, 980.0),
    new Flight("TR108", "SIN", "BKK", 20, 150.0), new Flight("TR109", "SIN", "BKK", 120, 130.0),
    new Flight("SQ801", "SIN", "SYD", 0, 750.0), new Flight("MI234", "SIN", "KUL", -10, 85.0),
    new Flight("SQ011", "SIN", "JFK", 60, 1800.0), new Flight("TR200", "SIN", "BKK", 35, 140.0),
    new Flight("SQ802", "SIN", "SYD", 15, 800.0), new Flight("MI235", "SIN", "KUL", 5, 90.0));`;
const PERSON = J`abstract class Person {
    private final String name;

    Person(String name) {
        this.name = name;
    }

    Person(Person other) {
        this(other.name);
    }

    boolean isSame(Person other) {
        return this.name.equals(other.name);
    }

    abstract boolean cycleFrom(InfList<Person> graph, InfList<Person> path);

    @Override
    public String toString() {
        return this.name;
    }
}`;
const INTRO = J`class Introvert extends Person {
    Introvert(String name) {
        super(name);
    }

    @Override
    boolean cycleFrom(InfList<Person> graph, InfList<Person> path) {
        return false;
    }

    @Override
    public String toString() {
        return "Introvert: " + super.toString();
    }
}`;
const EXTRO = J`class Extrovert extends Person {
    private final InfList<Person> friends;

    Extrovert(String name, Person friend) {
        super(name);
        this.friends = InfList.<Person>of(friend);
    }

    private Extrovert(Extrovert other, Person friend) {
        super(other);
        this.friends = join(other.friends, friend);
    }

    private static InfList<Person> join(InfList<Person> list, Person p) {
        return InfList.<InfList<Person>>of(list, InfList.<Person>of(p))
            .flatMap(x -> x);
    }

    Extrovert likes(Person friend) {
        return new Extrovert(this, friend);
    }

    InfList<Person> likes() {
        return this.friends;
    }

@@    @Override
    public String toString() {
        return "Extrovert: " + super.toString();
    }
}`;
const CYC = J`    boolean hasCycle(InfList<Person> graph) {
        return this.cycleFrom(graph, InfList.<Person>of(this));
    }

    @Override
    boolean cycleFrom(InfList<Person> graph, InfList<Person> path) {
        return this.friends
            .<Person>map(f -> graph.filter(p -> p.isSame(f)).findFirst().orElse(f))
            .anyMatch(f -> path.anyMatch(p -> p.isSame(f))
                || f.cycleFrom(graph, join(path, f)));
    }`;
const PEOPLE = J`Introvert D = new Introvert("D"); Extrovert B = new Extrovert("B", D); Extrovert A = new Extrovert("A", B); Extrovert E = new Extrovert("E", B); Extrovert C = new Extrovert("C", E);`;
const PUSHALL = J`    IStack<T> pushAll(IStack<? extends T> other) {
        return other.peek()
            .<IStack<T>>map(t -> this.push(t).pushAll(other.pop()))
            .orElse(this);
    }`;
const REV = J`    IStack<T> reverse() {
        return IStack.<T>empty().pushAll(this);
    }`;
const MAP = J`    <R> IStack<R> map(Function<? super T, ? extends R> mapper) {
        return this.peek()
            .<IStack<R>>map(t -> this.pop().<R>map(mapper).push(mapper.apply(t)))
            .orElse(IStack.<R>empty());
    }`;
const FOLD = J`    Maybe<T> fold(BinaryOperator<T> op) {
        return this.peek()
            .map(t -> this.pop().fold(op)
                .map(rest -> op.apply(t, rest))
                .orElse(t));
    }`;
const HAS = J`    boolean contains(T t) {
        return this.<Boolean>map(x -> x.equals(t))
            .fold((a, b) -> a || b)
            .orElse(false);
    }`;
const HAS2 = J`    boolean contains(T t) {
        return this.peek()
            .map(x -> x.equals(t) || this.pop().contains(t))
            .orElse(false);
    }`;
const STACK = J`abstract class IStack<T> {
    static <T> IStack<T> empty() { return new IStackImpl<T>(Maybe.<T>empty(), Maybe.<IStack<T>>empty()); }
    public String toString() { return "IStack:" + (this.isEmpty() ? "empty" : "non-empty"); }
    abstract IStack<T> push(T t);
    abstract IStack<T> pop();
    abstract Maybe<T> peek();
    abstract boolean isEmpty();
    abstract void print();
@@}
class IStackImpl<T> extends IStack<T> {
    private final Maybe<T> top; private final Maybe<IStack<T>> rest;
    IStackImpl(Maybe<T> top, Maybe<IStack<T>> rest) { this.top = top; this.rest = rest; }
    IStack<T> push(T t) { return new IStackImpl<T>(Maybe.<T>of(t), Maybe.<IStack<T>>of(this)); }
    IStack<T> pop() { return this.rest.orElse(this); }
    Maybe<T> peek() { return this.top; }
    boolean isEmpty() { return this.top.map(x -> false).orElse(true); }
    void print() { this.top.ifPresent(x -> { System.out.print(x + " "); this.pop().print(); }); }
}`;
const OST = J`abstract class Pile<T> {
    static <T> Pile<T> empty() { return new PileImpl<T>(Optional.<T>empty(), Optional.<Pile<T>>empty()); }
    abstract Pile<T> push(T t);
    abstract Pile<T> pop();
    abstract Optional<T> peek();
    public String toString() { return this.peek().map(t -> t + " " + this.pop()).orElse("|"); }
@@}
class PileImpl<T> extends Pile<T> {
    private final Optional<T> top; private final Optional<Pile<T>> rest;
    PileImpl(Optional<T> top, Optional<Pile<T>> rest) { this.top = top; this.rest = rest; }
    Pile<T> push(T t) { return new PileImpl<T>(Optional.<T>of(t), Optional.<Pile<T>>of(this)); }
    Pile<T> pop() { return this.rest.orElse(this); }
    Optional<T> peek() { return this.top; }
}`;
const PSOL = J`    int size() {
        return this.peek().map(t -> 1 + this.pop().size()).orElse(0);
    }

    Pile<T> filter(Predicate<? super T> p) {
        return this.peek()
            .<Pile<T>>map(t -> p.test(t)
                ? this.pop().filter(p).push(t)
                : this.pop().filter(p))
            .orElse(this);
    }

    Pile<T> top(int n) {
        return n <= 0
            ? Pile.<T>empty()
            : this.peek()
                .<Pile<T>>map(t -> this.pop().top(n - 1).push(t))
                .orElse(this);
    }`;
const LAZY = J`class Lazy<T> {
    private final Supplier<? extends T> supplier;
    private Optional<T> cache = Optional.empty();
    private Lazy(Supplier<? extends T> supplier) { this.supplier = supplier; }
    static <T> Lazy<T> of(Supplier<? extends T> supplier) { return new Lazy<T>(supplier); }
    T get() { return this.cache.orElseGet(() -> { T v = this.supplier.get(); this.cache = Optional.<T>of(v); return v; }); }
    <R> Lazy<R> map(Function<? super T, ? extends R> f) { return Lazy.<R>of(() -> f.apply(this.get())); }
}`;
registerLesson(29, {
  lib: { pair: PAIR, lazy4: LAZY, fl: FL, person: PERSON, intro: INTRO, extro: EXTRO.replace('@@', CYC + '\n\n'), people: PEOPLE,
    stack: STACK.replace('@@', [PUSHALL, REV, MAP, FOLD, HAS].join('\n') + '\n'), stack2: STACK.replace('@@', [PUSHALL, REV, MAP, FOLD, HAS2].join('\n') + '\n'), pile: OST.replace('@@', PSOL + '\n') },
  sections: [
    { title: 'The newest format, and what it demands', mins: 45, stages: ['Exam application', 'Active recall'], blocks: [
      { type: 'p', html: 'The final of April/May 2026 looked different from all before: <b>closed book, 80 marks, 15 MCQs (30 marks) and 12 structured questions (50 marks)</b>, with a Java API sheet attached. Nobody has announced yet what April 2027 will look like. But the Semester 2 papers of 2025 and 2026 both had 15 MCQs, and yours is a Semester 2 paper too. Prepare for this format.' },
      { type: 'h', text: 'What the API sheet gives you, and what it does not' },
      { type: 'table', head: ['On the sheet (Java API)', 'Must be in your head'], rows: [
        ['names and signatures of Stream, Optional, List, CompletableFuture, … methods', '<b>which</b> method solves the problem'],
        ['what a method returns', 'how a class, a constructor, a generic method is written'],
        ['', 'the course\'s own types: Maybe, InfList, Lazy, Try, Log, ImList'],
        ['', 'PECS, the laws, dispatch rules, conditions for parallel reduce']
      ] },
      { type: 'exercise', id: 'd29v2-w0', level: 2, kind: 'Blank page', concept: 'strategy', solLang: 'text', title: 'The blank page test', prompt: 'Take an empty sheet and 15 minutes. Write from memory:<br>1. an immutable class with a factory method and a private constructor<br>2. an abstract class with one abstract method, and a subclass<br>3. a generic method with a Comparable bound<br>4. the signatures of map and flatMap with wildcards<br>5. the three monad laws<br>6. the two steps of dynamic binding<br>7. three conditions for a correct parallel reduce<br>8. Optional: five ways of getting on without get()<br>9. the difference between orElse and orElseGet<br>10. thenApply, thenCompose, thenCombine: one line each', hints: ['Write first, look up afterwards. What you had to look up belongs on your list for this week.'], solution: '1. Day 11, section on factories          6. Day 15: signature by static types,\n2. Day 15                                   body by the run-time class\n3. <T extends Comparable<? super T>>     7. Day 24: true identity, associative\n   T f(List<T> list)                        operation, no side effects (and, with\n4. Day 21                                   three arguments, a fitting combiner)\n5. of(a).flatMap(f) = f(a)               8. map, flatMap, filter, or, orElse,\n   m.flatMap(x -> of(x)) = m                orElseGet, ifPresent\n   m.flatMap(f).flatMap(g)               9. orElse(x): x is always evaluated;\n     = m.flatMap(x -> f(x).flatMap(g))       orElseGet(s): s only when empty\n10. thenApply: result into a plain function; thenCompose: into a function that\n    returns a future; thenCombine: two results into one' },
      { type: 'note', title: 'The course types, as in your PA code', html: '<b>Maybe:</b> of, empty, map, flatMap, filter, or, orElse, orElseGet, ifPresent (get and isPresent are private).<br><b>InfList:</b> of(…), iterate, map, flatMap, filter, limit, takeWhile, forEach, findFirst, reduce, anyMatch, allMatch, noneMatch. No public method joins two lists.<br>Learn these names now; no API sheet will list them.' },
      { type: 'h', text: 'Technique for MCQs' },
      { type: 'list', ordered: true, items: [
        '<b>30 marks, 30 minutes: 2 minutes each.</b> A mark in Section A costs one minute, in Section B nearly two. So Section A first, but not a minute longer.',
        '<b>Answer before you read the options.</b> Cover them, predict, then look for your answer. The options are written to sound plausible.',
        '<b>"Which code prints what?"</b> Write the output as you trace; never do it in your head.',
        '<b>"Which statement explains?"</b> Find the reason why each other option is wrong. Two that seem right? One is usually true but does not answer the question.',
        '<b>"None of the above"</b> is an ordinary option. Choose it only when you have refuted the other four.',
        '<b>There was no penalty for wrong answers in 2526S2.</b> Then never leave one blank. (Check the instructions of your own paper.)'
      ] },
      { type: 'note', kind: 'warn', title: 'A condition that is easy to overlook', html: 'The instructions for Section B forbid you to define your own classes or to use the course\'s types (Pair, Maybe, InfList, …) <b>unless the question says so</b>. Read such general instructions before the first structured question, not after the last.' }
    ] },

    { title: 'Warm-up: ten minutes of MCQs', mins: 12, stages: ['Active recall'], blocks: [
      { type: 'p', html: 'One and a half minutes each. Cover the options first.' },
      { type: 'mcq', id: 'd29v2-m1', concept: 'streams', v: { err: 'stream has already been operated upon' }, q: 'What happens?', code: J`Stream<Integer> s = Stream.of(1, 2, 3);
s.forEach(x -> { });
s.map(x -> x + 1).toList();`, options: ['The result is [2, 3, 4].', 'The result is an empty list.', 'Compile error', 'An IllegalStateException at run time', 'None of the above'], answer: 3, explain: 'A stream can be used only once. The compiler does not notice.' },
      { type: 'mcq', id: 'd29v2-m2', concept: 'closure', v: { code: 'int k = 1; Function<Integer, Integer> f = x -> x + 1; System.out.println(f.compose(f).andThen(x -> x * 10).apply(k));', out: '30' }, q: '<code>f</code> adds 1. What is <code>f.compose(f).andThen(x -&gt; x * 10).apply(1)</code>?', options: ['12', '21', '30', '120', 'None of the above'], answer: 2, explain: '1 → 2 → 3 → 30.' },
      { type: 'mcq', id: 'd29v2-m3', concept: 'wildcards', q: 'Which assignment does <b>not</b> compile?', options: ['<code>List&lt;? extends Number&gt; a = new ArrayList&lt;Integer&gt;();</code>', '<code>List&lt;? super Integer&gt; b = new ArrayList&lt;Object&gt;();</code>', '<code>List&lt;Number&gt; c = new ArrayList&lt;Integer&gt;();</code>', '<code>List&lt;?&gt; d = new ArrayList&lt;String&gt;();</code>', 'None of the above'], answer: 2, explain: 'Generics are invariant.' },
      { type: 'mcq', id: 'd29v2-m4', concept: 'design', q: 'A class Account has the method <code>Account add(int n) { this.balance += n; return this; }</code>. What is wrong with it in this course?', options: ['It returns the wrong type.', 'It changes the object: earlier references see a different balance.', 'It should be static.', 'Nothing; chaining works.', 'None of the above'], answer: 1, explain: 'An effect-free method returns a <i>new</i> object. That chaining works is no proof of immutability.' },
      { type: 'mcq', id: 'd29v2-m5', concept: 'except', q: 'A method declares <code>throws IOException</code>. The caller neither catches it nor declares it. Result?', options: ['Warning only', 'Exception at run time, always', 'Compile error', 'Nothing, as IOException is unchecked', 'None of the above'], answer: 2, explain: 'IOException is checked: catch or declare.' }
    ] },

    { title: 'The paper', mins: 120, stages: ['Exam application'], blocks: [
      { type: 'p', html: 'Open your PDF of <b>2526S2</b>, start the <a href="#/exams/mock">two-hour timer</a> (choose 2526S2). <b>Closed book</b>; the only aid is the Java API documentation in one browser tab: <a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html" target="_blank" rel="noopener">Stream</a>, <a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html" target="_blank" rel="noopener">Optional</a>. No JShell.' },
      { type: 'table', head: ['Part', 'Marks', 'Budget', 'Finish by'], rows: [
        ['Section A: 1 to 15', '30', '30 min', '0:30'], ['Reading Section B, marking A/B/C', '', '5 min', '0:35'], ['16 to 18 (one story)', '12', '18 min', '0:53'], ['19 to 22 (one story)', '17', '28 min', '1:21'], ['23 to 27 (one story)', '21', '29 min', '1:50'], ['Checking', '', '10 min', '2:00']
      ] },
      { type: 'note', kind: 'tip', html: 'In Section B, a mark is worth about a minute and a half. If a question stops you, use its method as if it existed, and solve the next. The paper itself says so about the last group.' },
      { type: 'p', html: 'Afterwards: write S, H or G beside every answer, take a break, test Section B in JShell, then unlock.' }
    ] },

    { title: 'Solutions: Section A', mins: 35, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'note', kind: 'warn', html: 'No official answers were available to me. These are my own, each with its reason; I ran the code questions. In questions 6 and 10 the wording leaves some doubt, as noted.' },
      { type: 'table', head: ['Q', 'Answer', 'Reason, and why the tempting alternative fails', 'Lesson'], rows: [
        ['1', '<b>C</b>', 'get() of the raw version has the return type Object, and Object has no length(). With Cell&lt;String&gt; the compiler knows the type.', '<a href="#/day/16">16</a>'],
        ['2', '<b>B</b>', 'Arguments are evaluated before the call. "Only when empty" would need orElseGet.', '<a href="#/day/20">20</a>'],
        ['3', '<b>B</b>', 'The law is about equal <i>meaning</i>; speed (A) is a possible benefit, not the guarantee.', '<a href="#/day/23">23</a>'],
        ['4', '<b>A</b> (322)', 'b.foo(b): static B, most specific foo(B) → 3. a.foo(…): static type A knows only foo(A); B overrides it → 2, twice. The argument\'s run-time type does not matter.', '<a href="#/day/15">15</a>'],
        ['5', '<b>B</b>', 'Its function returns a context, and there is no double wrapping. D is the wrong way round: map can be written with flatMap, not the reverse.', '<a href="#/day/21">21</a>'],
        ['6', '<b>B</b>', 'Division is not associative. A is true, but not the cause: the order is kept in parallel. D is partly true as well (1 / x is not x); but even with a perfect identity, splitting would change the result. Hence B is the best answer.', '<a href="#/day/24">24</a>'],
        ['7', '<b>C</b>', 'isPresent and get take the value out of the context.', '<a href="#/day/20">20</a>'],
        ['8', '<b>A</b>', '2 + 2 = 4, × 3 = 12; logs in the order of the calls.', '<a href="#/day/23">23</a>'],
        ['9', '<b>B</b> (BAC)', 'Creating and mapping a Lazy prints nothing. w.get() triggers A, once. The result is not printed, so not C.', '<a href="#/day/21">21</a>'],
        ['10', '<b>A</b>', 'With f = x → Optional.of(x + 1): left side of(5).flatMap(f), right side f(5) = Optional.of(6). B shows the right identity. (== is meant as "equivalent"; in Java it would compare references.)', '<a href="#/day/23">23</a>'],
        ['11', '<b>C</b>', 'Two threads without an order between them until join.', '<a href="#/day/25">25</a>'],
        ['12', '<b>B</b>', 'has-a through the field, is-a through extends. (iv) is wrong: FilledCircle <i>is</i> a Circle, it does not have one.', '<a href="#/day/12">12</a>'],
        ['13', '<b>B</b>', 'A shared <i>field</i> requires an abstract class. A, C and D describe contracts: interfaces.', '<a href="#/day/15">15</a>'],
        ['14', '<b>B</b>', '(i) Static type Shape: only equals(Object) is known; at run time Circle\'s override. (ii) Static type Circle: both are known, equals(Circle) is more specific.', '<a href="#/day/15">15</a>'],
        ['15', '<b>B</b>', 'It is about the abstraction barrier. D is false: after the check, get() is safe.', '<a href="#/day/20">20</a>']
      ] },
      { type: 'code', caption: 'Questions 4 and 9, run', v: { use: ['lazy4'], out: '322\nBAC' }, code: J`class A { void foo(A v) { System.out.print("1"); } }
class B extends A {
    void foo(A v) { System.out.print("2"); }
    void foo(B v) { System.out.print("3"); }
}
void q4() { B b = new B(); A a = b; b.foo(b); a.foo(b); a.foo(a); System.out.println(); }
void q9() {
    Lazy<Integer> v = Lazy.of(() -> { System.out.print("A"); return 5; });
    Lazy<Integer> w = v.map(x -> x * 2);
    System.out.print("B");
    int result = w.get();
    System.out.println("C");
}
q4();
q9();` },
      { type: 'p', html: 'Look at your wrong answers: did you <b>not know</b> it (→ lesson), <b>mistrace</b> it (→ write down each step) or <b>choose the second-best</b> statement (→ look for the reason why it is wrong)?' }
    ] },

    { title: 'Solutions: Questions 16 to 18 (flights)', mins: 25, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Question 16: delayed flights (3 marks)', steps: [
        { html: 'One intermediate, one terminal operation: filter, then forEach. The conversion to an id happens inside forEach, because a separate map would be a third operation.', v: { use: ['fl'], out: 'SQ321\nTR109\nSQ011\nTR200' }, code: J`flights.stream()
    .filter(f -> f.delay() > 30)
    .forEach(f -> System.out.println(f.flightId()));` }
      ] },
      { type: 'steps', title: 'Question 17: average fares (5 marks)', steps: [
        { html: '<b>The helper.</b> Keep the flights to dst, turn them into fares, average. <code>average()</code> exists on DoubleStream, so mapToDouble; it returns an OptionalDouble, whose orElse supplies the 0.0.' },
        { html: '<b>The pipeline.</b> Destination codes, each once (<code>distinct</code>), each with its average (a Pair), filtered, printed.' },
        { html: '<b>Now compare the order with the sample:</b> JFK, LHR, SYD. In the list, LHR comes first and JFK last. The sample is <b>alphabetical</b>. So <code>sorted()</code>. Nothing in the text says so; only the sample shows it.', v: { use: ['fl', 'pair'], out: 'Pair[t=JFK, u=1800.0]\nPair[t=LHR, u=1090.0]\nPair[t=SYD, u=775.0]' }, code: J`double findAverageFare(List<Flight> flights, String dst) {
    return flights.stream()
        .filter(f -> f.dest().equals(dst))
        .mapToDouble(f -> f.fare())
        .average()
        .orElse(0.0);
}

flights.stream()
    .map(f -> f.dest())
    .distinct()
    .sorted()
    .map(d -> new Pair<String, Double>(d, findAverageFare(flights, d)))
    .filter(pr -> pr.u() > 500.0)
    .forEach(pr -> System.out.println(pr));` },
        { html: '<b>Often lost:</b> == between Strings; distinct forgotten (LHR would appear twice); <code>average()</code> after map instead of mapToDouble (a plain Stream has no average).' }
      ] },
      { type: 'steps', title: 'Question 18: the most expensive delayed flight (4 marks)', steps: [
        { html: '"Finds the single …, wrapped in Optional": a one-argument reduce that keeps the better of two (or <code>max</code> with a comparator). An empty stream gives Optional.empty() without any effort.', v: { use: ['fl'], post: 'System.out.println(mostExpensiveDelayed(flights, "BKK").map(f -> f.flightId()) + " " + mostExpensiveDelayed(flights, "KUL").map(f -> f.flightId()) + " " + mostExpensiveDelayed(flights, "CDG"));', out: 'Optional[TR108] Optional[MI235] Optional.empty' }, code: J`Optional<Flight> mostExpensiveDelayed(List<Flight> flights, String dest) {
    return flights.stream()
        .filter(f -> f.dest().equals(dest))
        .filter(f -> f.delay() > 0)
        .reduce((a, b) -> a.fare() >= b.fare() ? a : b);
}
// or, as the last line:
//      .max((a, b) -> Double.compare(a.fare(), b.fare()));` }
      ] }
    ] },

    { title: 'Solutions: Questions 19 to 22 (people)', mins: 40, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Questions 19 to 21: three classes (4 + 3 + 5 marks)', steps: [
        { html: '<b>Read all four questions first.</b> Question 22 walks through the graph, so it will need something from Person: whether two objects stand for the same person, and how to go on from each kind of person.' },
        { html: '<b>Person</b> cannot be instantiated: abstract. The name lives here only (DRY). Subclasses build their text with super.toString().', v: { use: ['CMaybe', 'CInf'] }, code: PERSON },
        { html: '<b>Introvert:</b> only a name. No likes method at all, so <code>D.likes(A)</code> is "cannot find symbol". He is a dead end: no cycle leads through him.', v: { use: ['CMaybe', 'CInf', 'person'] }, code: INTRO },
        { html: '<b>Extrovert:</b> a list of friends. The public constructor demands a first friend ("likes at least one"). <code>likes(p)</code> must return a <b>new</b> Extrovert; the private constructor takes over name and friends and adds one.' },
        { html: '<b>Joining lists without a join method:</b> a list of two lists, flattened. If you have forgotten what InfList can do, use a method with a sensible name and add a comment.', v: { use: ['CMaybe', 'CInf', 'person', 'intro'], code: EXTRO.replace('@@', CYC + '\n\n'), post: PEOPLE + ' Extrovert A2 = A.likes(C).likes(E); A2.likes().forEach(x -> System.out.println(x)); A.likes().forEach(x -> System.out.println("old: " + x)); System.out.println(D + " " + (D instanceof Person));', out: 'Extrovert: B\nExtrovert: C\nExtrovert: E\nold: Extrovert: B\nIntrovert: D true' }, code: EXTRO.replace('@@', '    // hasCycle: Question 22\n\n') },
        { html: '<b>Why is likes not in Person?</b> Then an Introvert would have it too. Methods belong only to the types for which they are allowed.' }
      ] },
      { type: 'steps', title: 'Question 22: hasCycle (5 marks)', intro: 'The hardest question of the paper, because of one detail.', steps: [
        { html: '<b>The idea.</b> Walk from person to friend, carrying the <b>path</b> so far. A friend who is already on the path: cycle. Otherwise go on from that friend with the path extended. Recursion; an introvert ends it.' },
        { html: '<b>The trap.</b> <code>B = B.likes(E)</code> creates a <i>new</i> B. But E was created earlier and still holds the <b>old</b> B, who does not like E. If you simply follow the references you never find the cycle. That is the price of immutability (Day 8).' },
        { html: '<b>And that is why the method receives graph:</b> it contains the <i>current</i> version of everybody. For each friend, look up the person with the same name there, and continue from that one.', code: CYC },
        { html: '<b>Read it aloud:</b> "Take my friends, each in the current version. Is there any who is already on the path, or from whom a cycle can be reached?"' },
        { html: '<b>Why a path and not "all visited"?</b> A likes B, C and E; both C and E lead to B. B is reached several times, but on different paths, and that is no cycle. The first sample (false) tests exactly this.' },
        { html: '<b>Without cycleFrom in Person</b> you could test <code>f instanceof Extrovert e &amp;&amp; …</code>. It works; the polymorphic version is in the spirit of the course (Day 14).' },
        { html: '<b>If time was short:</b> the header, the path as a parameter, and the comment "// friend already on path → true" show the idea. Certainly better than a blank.' }
      ] },
      { type: 'code', caption: 'Test of Question 22, with the course\'s InfList', v: { use: ['CMaybe', 'CInf', 'person', 'intro', 'extro', 'people'], pre: 'A = A.likes(C).likes(E);', out: 'false\ntrue' }, code: J`System.out.println(A.hasCycle(InfList.<Person>of(A, B, C, D, E)));
B = B.likes(E);
System.out.println(A.hasCycle(InfList.<Person>of(A, B, C, D, E)));` }
    ] },

    { title: 'Solutions: Questions 23 to 27 (IStack)', mins: 40, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'p', html: 'All five have the same form, that of Day 26: <b>empty → a simple answer; otherwise top + the same method on the rest</b>. And "if there is a top … otherwise" is what Maybe\'s map and orElse say.' },
      { type: 'steps', title: 'One pattern, five methods', steps: [
        { html: '<b>Q23 pushAll (4).</b> Is there a top element of other? Push it here, and go on with the rest of other. Otherwise the current stack is the answer.', code: PUSHALL },
        { html: '<b>Q24 reverse (3).</b> pushAll turns the order round (see its sample: 4 ends up on top). So push everything onto an empty stack.', code: REV },
        { html: '<b>Q25 map (5).</b> Map the rest first, then push the mapped top. Because the top is pushed last, it stays on top: order preserved.', code: MAP },
        { html: '<i>Alternative:</i> move all mapped elements to a new stack (that reverses), then reverse(). Longer, but equally correct.' },
        { html: '<b>Q26 fold (5).</b> op(top, fold of the rest). The fold of the rest is a Maybe: if it is empty, the top was the only element, and the result is the top itself.', code: FOLD },
        { html: '<b>Q27 contains (4).</b> With the methods already available: turn each element into "is it t?", then combine with or. An empty stack gives false.', code: HAS },
        { html: 'Or directly, with the common pattern:', code: HAS2 }
      ] },
      { type: 'code', caption: 'Test of Questions 23 to 27, with a simple IStackImpl and the course\'s Maybe', v: { use: ['CMaybe', 'stack'], out: '4 5 6 3 2 1 \n1 2 3 \n[3] [2] [1] \nMaybe[10] Maybe[2] Maybe[24]\ntrue false false' }, code: J`IStack<Integer> s = IStack.<Integer>empty().push(1).push(2).push(3);
IStack<Integer> s2 = IStack.<Integer>empty().push(4).push(5).push(6);
IStack<Integer> t = s.push(4);
void line(IStack<?> st) { st.print(); System.out.println(); }
line(s.pushAll(s2));
line(s.reverse());
line(s.map(x -> "[" + x + "]"));
System.out.println(t.fold((x, y) -> x + y) + " " + t.fold((x, y) -> x - y) + " " + t.fold((x, y) -> x * y));
System.out.println(t.contains(3) + " " + t.contains(5) + " " + IStack.<Integer>empty().contains(5));` },
      { type: 'note', kind: 'warn', title: 'The paper contradicts itself in Question 26', html: 'After pushing 1, 2, 3, 4 the <b>top is 4</b>. "Top element is the leftmost operand" then gives 4 − (3 − (2 − 1)) = <b>2</b>, as in my test. The sample in the paper shows <b>Maybe[-2]</b>, which is 1 − (2 − (3 − 4)): there 1 is treated as the top. With + and × you cannot tell the difference. To reproduce the sample, fold <code>this.reverse()</code> instead.<br><b>What to do if you meet something like this:</b> follow the written definition, and state in a comment that the sample differs and what you assumed. Do not spend ten minutes doubting your own code.' },
      { type: 'mcq', id: 'd29v2-m6', concept: 'recursive', q: 'In map (Q25), why is <code>orElse</code> acceptable, although Question 2 warned about it?', options: ['Because map never runs on an empty stack', 'Because creating an empty stack is cheap and has no side effect', 'Because orElse is lazy for Maybe', 'It is not; it must be orElseGet'], answer: 1, explain: 'orElse always evaluates its argument. That matters only if this is expensive, prints, throws, or recurses for ever.' }
    ] },

    { title: 'Mark, and read your three results', mins: 25, lock: LOCK, stages: ['Consolidation'], blocks: [
      { type: 'scoresheet', paper: '2526S2' },
      { type: 'p', html: 'Sections compared: below 20 of 30 in <b>Section A</b> points to concepts and tracing: the theory days and one set of MCQs per week. Below 25 of 50 in <b>Section B</b> points to writing: one structured question a day, by hand. (My own thresholds.)' },
      { type: 'note', kind: 'exam', title: 'Where the marks were', html: 'Recursion on an immutable structure: 26 of 80 marks (Questions 22 to 27). In the papers before, it hardly appeared. If this group went badly, repeat <a href="#/day/26?s=3">Day 26, section 3</a> before anything else.' }
    ] },

    { title: 'Repair drills', mins: 70, lock: 'These drills are modelled on the question types of 2526S2, so they would give hints. Sit the paper first.', stages: ['Independent practice'], blocks: [
      { type: 'h', text: 'Part 1: MCQs' },
      { type: 'mcq', id: 'd29v2-d1', concept: 'poly', v: { code: 'class P { void hi(Object o) { System.out.print("1"); } }\nclass Q extends P { void hi(Object o) { System.out.print("2"); } void hi(String s) { System.out.print("3"); } }\nvoid go() { P p = new Q(); Q q = new Q(); Object o = "x"; p.hi("x"); q.hi("x"); q.hi(o); System.out.println(); }\ngo();', out: '232' }, q: 'Output of <code>p.hi("x"); q.hi("x"); q.hi(o);</code>?', code: J`class P { void hi(Object o) { System.out.print("1"); } }
class Q extends P {
    void hi(Object o) { System.out.print("2"); }
    void hi(String s) { System.out.print("3"); }
}
P p = new Q(); Q q = new Q(); Object o = "x";`, options: ['132', '232', '332', '233', 'None of the above'], answer: 1, explain: 'p: static type P knows only hi(Object) → overridden, 2. q with a String literal → 3. o has static type Object → 2.' },
      { type: 'mcq', id: 'd29v2-d2', concept: 'lazy', v: { code: 'Supplier<Integer> s = () -> { System.out.print("s"); return 1; };\nOptional<Integer> o = Optional.of(7);\nint a = o.orElseGet(s); int b = o.map(x -> x + s.get()).orElse(s.get()); System.out.println(a + b);', out: 'ss15' }, q: 'What is printed?', code: J`Supplier<Integer> s = () -> { System.out.print("s"); return 1; };
Optional<Integer> o = Optional.of(7);
int a = o.orElseGet(s);
int b = o.map(x -> x + s.get()).orElse(s.get());
System.out.println(a + b);`, options: ['15', 's15', 'ss15', 'sss15', 'None of the above'], answer: 2, explain: 'orElseGet does not call s. In the second line s runs once in map and once as the argument of orElse, which is always evaluated. 7 + 8 = 15.' },
      { type: 'mcq', id: 'd29v2-d3', concept: 'monad', q: 'Which expression illustrates the <b>right identity</b> law for a context C?', options: ['<code>C.of(a).flatMap(f)</code> ≡ <code>f(a)</code>', '<code>c.map(x -&gt; x)</code> ≡ <code>c</code>', '<code>c.flatMap(x -&gt; C.of(x))</code> ≡ <code>c</code>', '<code>c.flatMap(f).flatMap(g)</code> ≡ <code>c.flatMap(x -&gt; f(x).flatMap(g))</code>', 'None of the above'], answer: 2, explain: 'A is left identity, B the identity law of functors, D associativity.' },
      { type: 'mcq', id: 'd29v2-d4', concept: 'reduce', q: 'Which reduction gives the same result sequentially and in parallel for every stream of Integers?', options: ['<code>reduce(0, (x, y) -&gt; x - y)</code>', '<code>reduce(1, (x, y) -&gt; x + y)</code>', '<code>reduce(0, (x, y) -&gt; (x + y) / 2)</code>', '<code>reduce(Integer.MIN_VALUE, (x, y) -&gt; Math.max(x, y))</code>', 'None of the above'], answer: 3, explain: 'max is associative and MIN_VALUE is a true identity. B fails because of its identity, A and C because they are not associative.' },
      { type: 'mcq', id: 'd29v2-d5', concept: 'async', q: 'x takes 2 s, y takes 3 s, both started with supplyAsync. <code>z = x.thenCombine(y, f)</code> with f taking 1 s; <code>w = z.thenApply(g)</code> with g taking 2 s. When is w.join() finished?', options: ['after 3 s', 'after 5 s', 'after 6 s', 'after 8 s', 'None of the above'], answer: 2, explain: 'max(2, 3) + 1 + 2 = 6.' },
      { type: 'mcq', id: 'd29v2-d6', concept: 'abstract', q: 'Which of these is possible for an <b>interface</b> as used in this course?', options: ['a private final field set by a constructor', 'a constructor', 'a static method with a body', 'extending an abstract class', 'None of the above'], answer: 2, explain: 'Static methods with a body are allowed; interfaces have no object state and no constructors.' },
      { type: 'mcq', id: 'd29v2-d7', concept: 'design', v: { code: 'class Person2 { private final String n; private final Optional<Person2> f; Person2(String n, Optional<Person2> f) { this.n = n; this.f = f; } Person2 likes(Person2 p) { return new Person2(n, Optional.of(p)); } int len() { return f.map(p -> 1 + p.len()).orElse(0); } }\nPerson2 a = new Person2("a", Optional.empty()); Person2 b = new Person2("b", Optional.of(a)); a = a.likes(b); System.out.println(b.len());', out: '1' }, q: 'Immutable class: <code>Person a = new Person("a");</code> <code>Person b = new Person("b").likes(a);</code> <code>a = a.likes(b);</code> Whom does the friend <i>of b</i> like now?', options: ['b', 'nobody', 'a', 'an endless chain a, b, a, b, …', 'None of the above'], answer: 1, explain: 'b still refers to the old object a, which likes nobody. The last assignment only makes the variable a refer to a new object.' },
      { type: 'h', text: 'Part 2: structured' },
      { type: 'exercise', id: 'd29v2-e1', level: 3, kind: 'Drill for Q16–18', concept: 'streams', v: { pre: 'record Sale(String shop, String item, int qty, double price) {}\nList<Sale> sales = List.of(new Sale("Yishun", "pen", 12, 1.5), new Sale("Bedok", "bag", 2, 40.0), new Sale("Yishun", "ink", 3, 8.0), new Sale("Clementi", "pen", 1, 1.5), new Sale("Bedok", "pen", 20, 1.5));', post: 'System.out.println(largest(sales, "pen") + " " + largest(sales, "cap"));', out: 'pen\npen\nBedok: 110.0\nYishun: 42.0\nOptional[Sale[shop=Bedok, item=pen, qty=20, price=1.5]] Optional.empty' }, title: 'Shops', prompt: '<code>record Sale(String shop, String item, int qty, double price) {}</code> and <code>List&lt;Sale&gt; sales</code>.<br>(a) Print the item of every sale of more than 10 pieces, in order.<br>(b) A helper <code>double revenue(List&lt;Sale&gt; s, String shop)</code> (sum of qty × price), then print <code>shop: revenue</code> for every shop above 20.0, alphabetically.<br>(c) <code>Optional&lt;Sale&gt; largest(List&lt;Sale&gt; s, String item)</code>: the sale of that item with the greatest quantity.', hints: ['(b) mapToDouble( … ).sum()', '(b) Without Pair you may compute the revenue twice, or filter on it first.'], solution: J`sales.stream()
    .filter(s -> s.qty() > 10)
    .forEach(s -> System.out.println(s.item()));

double revenue(List<Sale> list, String shop) {
    return list.stream()
        .filter(s -> s.shop().equals(shop))
        .mapToDouble(s -> s.qty() * s.price())
        .sum();
}

sales.stream()
    .map(s -> s.shop())
    .distinct()
    .sorted()
    .filter(shop -> revenue(sales, shop) > 20.0)
    .forEach(shop -> System.out.println(shop + ": " + revenue(sales, shop)));

Optional<Sale> largest(List<Sale> list, String item) {
    return list.stream()
        .filter(s -> s.item().equals(item))
        .reduce((a, b) -> a.qty() >= b.qty() ? a : b);
}` },
      { type: 'exercise', id: 'd29v2-e2', level: 4, kind: 'Drill for Q19–21', concept: 'inherit', v: { post: 'Leaf a = new Leaf("a.txt", 5); Folder f = new Folder("docs", a); Folder g = f.add(new Leaf("b.txt", 7)); Folder h = new Folder("home", g).add(a); System.out.println(a + ", " + f + ", " + g + ", " + h); a.add(a);', out: 'file a.txt (5), folder docs (5), folder docs (12), folder home (17)', err: 'cannot find symbol' }, title: 'Files and folders', prompt: 'Abstract Item with a name, stored once; <code>new Leaf("a.txt", 5)</code> → <code>file a.txt (5)</code>; <code>new Folder("docs", item)</code>, with at least one item → <code>folder docs (5)</code>, the number being the total size of all contents at any depth. <code>folder.add(item)</code> returns a new Folder; a Leaf has no add. Use List for the contents. All fields private, all objects immutable.', hints: ['abstract int size() in Item: a composite (Day 26).', 'Item\'s toString can combine the name and size() and leave the first word to the subclass.'], solution: J`abstract class Item {
    private final String name;

    Item(String name) {
        this.name = name;
    }

    Item(Item other) {
        this(other.name);
    }

    abstract int size();

    @Override
    public String toString() {
        return this.name + " (" + this.size() + ")";
    }
}

class Leaf extends Item {
    private final int size;

    Leaf(String name, int size) {
        super(name);
        this.size = size;
    }

    @Override
    int size() {
        return this.size;
    }

    @Override
    public String toString() {
        return "file " + super.toString();
    }
}

class Folder extends Item {
    private final List<Item> contents;

    Folder(String name, Item first) {
        super(name);
        this.contents = List.<Item>of(first);
    }

    private Folder(Folder other, Item next) {
        super(other);
        this.contents = Stream.<Item>concat(
            other.contents.stream(), Stream.<Item>of(next)).toList();
    }

    Folder add(Item item) {
        return new Folder(this, item);
    }

    @Override
    int size() {
        return this.contents.stream().map(i -> i.size()).reduce(0, (a, b) -> a + b);
    }

    @Override
    public String toString() {
        return "folder " + super.toString();
    }
}` },
      { type: 'exercise', id: 'd29v2-e3', level: 4, kind: 'Drill for Q23–27', concept: 'recursive', v: { use: ['pile'], code: 'Pile<Integer> p = Pile.<Integer>empty().push(1).push(2).push(3).push(4);', post: 'System.out.println(p + ", " + p.size() + ", " + p.filter(x -> x % 2 == 0) + ", " + p.top(3) + ", " + p.top(9) + ", " + Pile.<Integer>empty().top(2));', out: '4 3 2 1 |, 4, 4 2 |, 4 3 2 |, 4 3 2 1 |, |' }, title: 'Three more methods', prompt: 'An abstract class <code>Pile&lt;T&gt;</code> has <code>static empty()</code>, <code>push(t)</code>, <code>pop()</code> (the rest) and <code>Optional&lt;T&gt; peek()</code>. Write inside it, with recursion only: <code>int size()</code>; <code>Pile&lt;T&gt; filter(Predicate&lt;? super T&gt; p)</code>, order kept; <code>Pile&lt;T&gt; top(int n)</code>, the uppermost n elements in the same order.', hints: ['Every time: peek().map( … with this.pop().sameMethod( … )).orElse( … ).', 'top has a second base case.'], solution: PSOL },
      { type: 'exercise', id: 'd29v2-e4', level: 4, kind: 'Drill for Q22', concept: 'recursive', v: { pre: 'record Course(String code, List<String> needs) {}', post: 'List<Course> ok = List.of(new Course("CS1010", List.of()), new Course("CS2030", List.of("CS1010")), new Course("CS2040", List.of("CS1010")), new Course("CS3230", List.of("CS2030", "CS2040")));\nList<Course> bad = Stream.concat(ok.stream().skip(1), Stream.of(new Course("CS1010", List.of("CS3230")))).toList();\nSystem.out.println(circular("CS3230", ok) + " " + circular("CS3230", bad) + " " + circular("CS1010", ok));', out: 'false true false' }, title: 'Circular prerequisites', prompt: '<code>record Course(String code, List&lt;String&gt; needs) {}</code>; needs holds the codes of the prerequisites. Write <code>boolean circular(String code, List&lt;Course&gt; all)</code>: can one come back to a course already on the way, starting from code?', hints: ['A helper method with the path as an extra parameter.', 'For a code: find its course in all (findFirst), look at its needs.'], solution: J`boolean circular(String code, List<Course> all) {
    return circular(code, all, List.<String>of());
}

boolean circular(String code, List<Course> all, List<String> path) {
    return path.contains(code)
        || all.stream()
            .filter(c -> c.code().equals(code))
            .flatMap(c -> c.needs().stream())
            .anyMatch(n -> circular(n, all,
                Stream.concat(path.stream(), Stream.of(code)).toList()));
}`, explain: 'Here the relation is stored as <i>names</i>, so looking up the current version is not a trap but the only way. That is why real systems often store ids.' },
      { type: 'checklist', id: 'd29v2-mastery', title: 'Mastery checkpoint', items: ['Third paper done, closed book', 'Section A within 30 minutes', 'I can explain why hasCycle needs the parameter graph', 'I can write map, fold and contains on a recursive stack without looking', 'Mark sheet complete'] },
      { type: 'p', html: 'Last step: <a href="#/day/30">Day 30</a> turns the three mark sheets into a plan.' }
    ] }
  ]
}); })();
