(() => { const J = String.raw;
const LOCK = 'This part contains my worked solutions to 2526S1. Sit the paper first (section 3). You can see it unseen only once.';
const REC = J`class Rec {
    private final String text;
    Rec(String text) { this.text = text; }
    Rec append(Rec other) { return new Rec(this.text + " -> " + other.text); }
    public String toString() { return this.text; }
}`.replace(/\bRec\b/g, 'Record');
const RECS = 'Record rec1 = new Record("rec1"), rec2 = new Record("rec2"), rec3 = new Record("rec3"), rec4 = new Record("rec4");';
const ORDER = J`abstract class Order {
    private final Record record;

    Order(Record record) {
        this.record = record;
    }

    Order(Order order, Record next) {
        this(order.record.append(next));
    }
@@}`;
const VIEW = J`    void view(Consumer<? super Record> viewer) {
        viewer.accept(this.record);
    }`;
const DELIVERED = J`class Delivered extends Order {
    Delivered(Order order, Record rec) { super(order, rec); }
    public String toString() { return "Delivered"; }
}`;
const TRANSIT = J`class InTransit extends Order {
    InTransit(Order order, Record rec) {
        super(order, rec);
    }

    InTransit tagged(Record rec) {
        return new InTransit(this, rec);
    }

    Delivered delivered(Record rec) {
        return new Delivered(this, rec);
    }

    @Override
    public String toString() {
        return "InTransit";
    }
}`;
const SHIPPED = J`class Shipped extends Order {
    private Shipped(Record rec) {
        super(rec);
    }

    static Shipped of(Record rec) {
        return new Shipped(rec);
    }

    InTransit tagged(Record rec) {
        return new InTransit(this, rec);
    }

    @Override
    public String toString() {
        return "Shipped";
    }
}`;
const ST = J`class St<T> {
    private final Stream<T> s;
    St(Stream<T> s) { this.s = s; }
    <R> St<R> map(Function<? super T, ? extends R> f) { return new St<R>(this.s.map(f)); }
    T reduce(T id, BinaryOperator<T> op) { return this.s.reduce(id, op); }
    <U> U reduce(U identity, Function<U, Function<T, U>> accumulator) {
@1    }
@2}`;
const Q7 = 'return this.thenCompose(t -> other.thenApply(u -> fn.apply(t, u)));';
const Q8 = J`return this.<Function<U, U>>map(t -> u -> accumulator.apply(u).apply(t))
    .reduce(u -> u, (f, g) -> f.andThen(g))
    .apply(identity);`;
const EI = J`record Pair<L, R>(L left, R right) {}
class Either<L, R> {
    private final Pair<Maybe<L>, Maybe<R>> pair;
    private Either(Maybe<L> left, Maybe<R> right) { this.pair = new Pair<>(left, right); }
    static <L, R> Either<L, R> left(L left) { return new Either<L, R>(Maybe.of(left), Maybe.empty()); }
    static <L, R> Either<L, R> right(R right) { return new Either<L, R>(Maybe.empty(), Maybe.of(right)); }
    public String toString() { return "" + this.pair; }
@@}`;
const EMAP = J`    <S> Either<L, S> map(Function<? super R, ? extends S> mapper) {
        return new Either<L, S>(this.pair.left(),
            this.pair.right().map(mapper));
    }`;
const EFLAT = J`    <S> Either<L, S> flatMap(
            Function<? super R, ? extends Either<L, ? extends S>> mapper) {
        return this.pair.right()
            .<Either<L, S>>map(r -> mapper.apply(r).map(x -> x))
            .orElseGet(() -> new Either<L, S>(this.pair.left(), Maybe.<S>empty()));
    }`;
const TRY = J`class Try<T> {
    private final Either<Exception, T> either;
    private Try(Either<Exception, T> either) { this.either = either; }
    static <T> Try<T> of(Supplier<? extends T> sp) {
        try { return new Try<T>(Either.right(sp.get())); }
        catch (Exception e) { return new Try<T>(Either.left(e)); }
    }
    public String toString() { return "" + this.either; }
@@}`;
const TMAP = J`    <R> Try<R> map(Function<? super T, ? extends R> mapper) {
        return new Try<R>(this.either.map(mapper));
    }`;
const TFLAT = J`    <R> Try<R> flatMap(Function<? super T, ? extends Try<? extends R>> mapper) {
        return new Try<R>(this.either.<R>flatMap(t -> {
            Try<? extends R> next = mapper.apply(t);
            return next.either;
        }));
    }`;
registerLesson(28, {
  lib: { rec: REC, recs: RECS, order: ORDER.replace('@@', '\n' + VIEW + '\n'), del: DELIVERED, transit: TRANSIT, shipped: SHIPPED,
    st: ST.replace('@1', Q8.split('\n').map((l) => '        ' + l + '\n').join('')).replace('@2', '    <U> U reduce(U identity, BiFunction<U, T, U> accumulator) {\n        return this.reduce(identity, u -> t -> accumulator.apply(u, t));\n    }\n'),
    either: EI.replace('@@', '\n' + EMAP + '\n' + EFLAT + '\n'), tr: TRY.replace('@@', '\n' + TMAP + '\n' + TFLAT + '\n') },
  sections: [
    { title: 'Between two papers', mins: 40, stages: ['Active recall', 'Consolidation'], blocks: [
      { type: 'p', html: 'A second paper only tells you something new if the first has been worked through. So begin with your losses from <a href="#/day/27">Day 27</a>.' },
      { type: 'list', ordered: true, items: [
        '<b>Rewrite.</b> Take the two questions of 2324S1 that cost most. Write both again, from nothing, closed book. Then compile them.',
        '<b>Compare.</b> Right now? Cross them off in the error log. Wrong again? The cause is probably not carelessness but a gap: go to the lesson before the paper, not after.',
        '<b>Decide on one thing</b> to do differently today. Only one, and concrete: "I write the types beside every pipeline stage", or "I leave a question after 11 minutes".'
      ] },
      { type: 'h', text: 'What is different today' },
      { type: 'table', head: ['', 'Day 27', 'Today'], rows: [
        ['Paper', '2324S1', '<b>2526S1</b> (Nov/Dec 2025)'],
        ['Questions', '9, of 4 to 6 marks', '14, of 2 to 4 marks'],
        ['Structure', 'mostly independent', '<b>chains</b>: several questions build on each other'],
        ['Skill tested most', 'finding an approach', 'precision in small pieces of code']
      ] },
      { type: 'h', text: 'Working with chains of questions' },
      { type: 'p', html: 'When Question 13 uses the method from Question 12, you need its <b>header</b>, not its body. Assume the earlier method exists and is correct, and use it. Nothing is lost by an unsolved question in the middle, unless you stop there.' },
      { type: 'note', kind: 'exam', title: 'When one class is given', html: 'If the paper prints one of the classes completely, read it twice. Its constructor tells you which constructors the superclass needs; its methods tell you which methods must exist elsewhere. Such a class is a disguised part of the solution.' },
      { type: 'note', kind: 'tip', title: 'A 2-mark question', html: 'has a short answer: usually one or two lines. If yours grows beyond five, you are probably missing a method that already does the work. Stop and look at what the types offer.' }
    ] },

    { title: 'Warm-up', mins: 25, stages: ['Active recall'], blocks: [
      { type: 'exercise', id: 'd28v2-w1', level: 2, kind: 'Types only', concept: 'types', solLang: 'text', title: 'Say the type', prompt: 'Without running anything, give the type of each. <code>Optional&lt;String&gt; o; Function&lt;Integer, Function&lt;String, Boolean&gt;&gt; f; Stream&lt;List&lt;Integer&gt;&gt; s; CompletableFuture&lt;Integer&gt; c;</code><br>(1) <code>o.map(x -&gt; x.length())</code> (2) <code>o.map(x -&gt; Optional.of(x))</code> (3) <code>f.apply(3)</code> (4) <code>f.apply(3).apply("a")</code> (5) <code>s.flatMap(x -&gt; x.stream())</code> (6) <code>s.map(x -&gt; x.size()).reduce((a, b) -&gt; a + b)</code> (7) <code>c.thenApply(x -&gt; "" + x)</code> (8) <code>o.map(x -&gt; c)</code>', hints: ['(2) map always adds one layer of whatever the function returns.'], solution: '(1) Optional<Integer>\n(2) Optional<Optional<String>>\n(3) Function<String, Boolean>\n(4) Boolean\n(5) Stream<Integer>\n(6) Optional<Integer>\n(7) CompletableFuture<String>\n(8) Optional<CompletableFuture<Integer>>' },
      { type: 'predict', id: 'd28v2-p1', concept: 'inherit', rows: 2, q: 'Two steps: signature at compile time, body at run time. What is printed?', code: J`class A {
    String m(Object o) { return "A.Object "; }
    String m(A a) { return "A.A "; }
}
class B extends A {
    @Override
    String m(Object o) { return "B.Object "; }
    String m(B b) { return "B.B "; }
}
A x = new B();
B y = new B();
Object z = y;
System.out.println(x.m(y) + x.m(z) + y.m(y) + y.m(x) + y.m(z));`, answer: 'A.A B.Object B.B A.A B.Object', explain: 'x.m(y): static type A knows m(Object) and m(A); m(A) is chosen, B does not override it. x.m(z): z has static type Object → m(Object), overridden in B. y.m(y): B.B. y.m(x): x has static type A → the inherited m(A). y.m(z): m(Object) of B.' },
      { type: 'exercise', id: 'd28v2-w2', level: 2, kind: 'Recall', concept: 'design', title: 'A factory as the only door', v: { post: 'System.out.println(Token.of(4)); System.out.println(Token.of(4).next());', out: '#4\n#5' }, prompt: 'Token can be created only with <code>Token.of(4)</code>, displayed as <code>#4</code>; <code>next()</code> gives <code>#5</code>. <code>new Token(4)</code> must not compile outside the class.', hints: ['Which modifier for the constructor?'], solution: J`class Token {
    private final int n;

    private Token(int n) {
        this.n = n;
    }

    static Token of(int n) {
        return new Token(n);
    }

    Token next() {
        return new Token(this.n + 1);
    }

    @Override
    public String toString() {
        return "#" + this.n;
    }
}` },
      { type: 'mcq', id: 'd28v2-m1', concept: 'inherit', q: 'Class C extends B, and B has only the constructor <code>B(int x)</code>. C\'s constructor contains no call of super. What happens?', options: ['B\'s constructor is called with 0', 'a compile error: B has no constructor without parameters', 'x stays uninitialised', 'an exception at run time'], answer: 1, explain: 'Java inserts <code>super();</code>, and there is no such constructor.' }
    ] },

    { title: 'The paper', mins: 120, stages: ['Exam application'], blocks: [
      { type: 'p', html: 'Open your PDF of <b>2526S1</b>, start the <a href="#/exams/mock">two-hour timer</a> (choose 2526S1), and write in a plain editor. Closed book, only the Java API.' },
      { type: 'table', head: ['Questions', 'Marks', 'Budget', 'Finish by'], rows: [
        ['Reading, marking A/B/C', '', '6 min', '0:06'], ['1 to 5 (one story)', '14', '37 min', '0:43'], ['6', '4', '11 min', '0:54'], ['7', '2', '6 min', '1:00'], ['8 and 9', '6', '16 min', '1:16'], ['10 and 11', '6', '15 min', '1:31'], ['12 and 13', '5', '12 min', '1:43'], ['14', '3', '8 min', '1:51'], ['Checking', '', '9 min', '2:00']
      ] },
      { type: 'note', kind: 'tip', html: 'Three independent groups can be done in any order: <b>1 to 6</b>, <b>7 to 9 and 14</b>, <b>10 to 13</b>. Begin with the group in which you marked most As.' },
      { type: 'p', html: 'When time is up: write S, H or G beside every answer, take a break, test in JShell, then unlock.' }
    ] },

    { title: 'Solutions: Questions 1 to 5 (delivery orders)', mins: 45, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'note', kind: 'warn', html: 'My own solutions, run in Java 21; mark splits are estimates. The paper has a class called Record with <code>append</code> and <code>toString</code>.' },
      { type: 'steps', title: 'Question 1: Order (3 marks)', intro: 'An immutable parent that cannot be instantiated and contains only constructors.', steps: [
        { html: '<b>"Cannot be instantiated"</b> → abstract class.' },
        { html: '<b>Which constructors?</b> Read the printed class Delivered: it calls <code>super(order, rec)</code>. So one takes an order and a record. But the first order comes from nothing: Shipped has only a record. A second constructor.' },
        { html: '<b>What is stored?</b> The records so far, as one Record, since append joins them. The two-argument constructor joins and passes on with <code>this( … )</code>.', v: { use: ['rec'] }, code: ORDER.replace('@@', '') },
        { html: '<b>May it read <code>order.record</code>?</b> Yes. Private means private to the class, not to the object (Day 11).' },
        { html: '<b>Often lost:</b> storing an ImList of records (works, but append is already there); a getter, although only constructors are allowed; <code>order.record.append(next);</code> as a statement of its own, whose result is thrown away.' }
      ] },
      { type: 'steps', title: 'Questions 2 and 3: InTransit (4) and Shipped (3)', steps: [
        { html: '<b>InTransit</b> can be tagged again (→ InTransit) or delivered (→ Delivered). Two methods whose <i>return types</i> carry the rules.', v: { use: ['rec', 'order', 'del'] }, code: TRANSIT },
        { html: '<b>Shipped</b> has only tagged. "A pipeline can only start with Shipped.of" → private constructor and static factory.', v: { use: ['rec', 'recs', 'order', 'del', 'transit'], post: 'Order o = Shipped.of(rec1).tagged(rec2).tagged(rec3); System.out.println(Shipped.of(rec1) + " " + o + " " + Shipped.of(rec1).tagged(rec2).tagged(rec3).delivered(rec4));', out: 'Shipped InTransit Delivered' }, code: SHIPPED },
        { html: '<b>And the error in the sample?</b> <code>Shipped.of(rec1).delivered(rec4)</code>: Shipped has no such method and neither has Order: "cannot find symbol". No if, no exception; the type forbids it (Day 15).' },
        { html: '<b>Often lost:</b> <code>of</code> or <code>tagged</code> declared with return type Order. Then <code>.tagged(rec3)</code> cannot be chained, because Order has no tagged.' }
      ] },
      { type: 'steps', title: 'Questions 4 and 5: view (2 + 2 marks)', intro: 'Make the records visible, but without returning a Record or a String, and without output inside Order.', steps: [
        { html: '<b>Tell-Don\'t-Ask, taken seriously:</b> if the data may not come out, the <b>action must go in</b>. The caller hands over what is to be done with the record: a Consumer (Day 22).', code: VIEW },
        { html: '<b>Is that a side effect in Order?</b> No. Order only calls accept. Whether something is printed is decided by the caller, who supplies the lambda.' },
        { html: '<b>Question 5</b> then writes itself: for every order, view it with a printer.', v: { use: ['rec', 'recs', 'order', 'del', 'transit', 'shipped'], pre: 'Stream<Order> orders = Stream.of(Shipped.of(rec1), Shipped.of(rec1).tagged(rec2), Shipped.of(rec1).tagged(rec2).tagged(rec3), Shipped.of(rec1).tagged(rec2).tagged(rec3).delivered(rec4));', out: 'rec1\nrec1 -> rec2\nrec1 -> rec2 -> rec3\nrec1 -> rec2 -> rec3 -> rec4' }, code: 'orders.forEach(order -> order.view(rec -> System.out.println(rec)));' },
        { html: '<b>Often lost:</b> <code>orders.map(o -&gt; o.view(…))</code>: view returns nothing, so there is nothing to map to, and without a terminal operation nothing happens.' }
      ] }
    ] },

    { title: 'Solutions: Questions 6 to 9', mins: 45, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Question 6: no invalid stages (4 marks)', intro: '<code>new Delivered(Shipped.of(rec1), rec2)</code> still compiles, since Delivered accepts any Order. Prevent it with extra interfaces or abstract classes, without cyclic dependencies. Only Delivered is rewritten.', steps: [
        { html: '<b>Where is the hole?</b> The parameter type Order is too general. Delivered should accept only an order that <i>can be delivered</i>.' },
        { html: '<b>First idea:</b> <code>Delivered(InTransit order, Record rec)</code>. Right in meaning, but InTransit already uses Delivered (it creates one): a cycle.' },
        { html: '<b>Break the cycle with a type in between:</b> an abstract class <code>Deliverable</code> that both may know. InTransit extends it, Delivered requires it. (The same idea as an interface: depend on the ability, not on the class.)' },
        { html: '<b>The second hole:</b> InTransit must not accept a Delivered. Similarly <code>Taggable</code>. An InTransit is both. Classes cannot have two parents, but here they can stand in a line: everything deliverable is also taggable.', v: { use: ['rec', 'recs', 'order'], post: J`class InTransit extends Deliverable { InTransit(Taggable order, Record rec) { super(order, rec); } InTransit tagged(Record r) { return new InTransit(this, r); } Delivered delivered(Record r) { return new Delivered(this, r); } public String toString() { return "InTransit"; } }
class Shipped extends Taggable { private Shipped(Record r) { super(r); } static Shipped of(Record r) { return new Shipped(r); } InTransit tagged(Record r) { return new InTransit(this, r); } public String toString() { return "Shipped"; } }
System.out.println(Shipped.of(rec1).tagged(rec2).tagged(rec3).delivered(rec4)); new Delivered(Shipped.of(rec1), rec2);`, out: 'Delivered', err: 'Shipped cannot be converted to' }, code: J`abstract class Taggable extends Order {      // may be tagged: Shipped, InTransit
    Taggable(Record rec) {
        super(rec);
    }

    Taggable(Order order, Record rec) {
        super(order, rec);
    }
}

abstract class Deliverable extends Taggable { // may also be delivered: InTransit
    Deliverable(Order order, Record rec) {
        super(order, rec);
    }
}

class Delivered extends Order {
    Delivered(Deliverable order, Record rec) {
        super(order, rec);
    }

    @Override
    public String toString() {
        return "Delivered";
    }
}` },
        { html: '<b>Dependencies:</b> InTransit → Delivered → Deliverable → Taggable → Order. One direction only ✓. (I tested it with matching Shipped and InTransit classes: the valid pipelines work and both invalid calls are rejected.)' },
        { html: '<b>With interfaces instead?</b> An interface is not an Order, so <code>super(order, rec)</code> would not accept it. It works with a double bound: <code>&lt;T extends Order &amp; Deliverable&gt; Delivered(T order, Record rec)</code>.' },
        { html: '<b>Marks (estimate):</b> new type 2; Delivered\'s parameter 1; no cycle 1.' }
      ] },
      { type: 'steps', title: 'Question 7: thenCombine from thenCompose and thenApply (2 marks)', steps: [
        { html: 'This is the "two boxes" pattern of Day 20: <code>a.flatMap(x -&gt; b.map(y -&gt; f(x, y)))</code>. Replace flatMap by thenCompose and map by thenApply.', v: { code: '<T, U, V> CompletableFuture<V> combine(CompletableFuture<T> self, CompletionStage<? extends U> other, BiFunction<? super T, ? super U, ? extends V> fn) {' + Q7.replace('this', 'self') + '}', post: 'System.out.println(combine(CompletableFuture.completedFuture(3), CompletableFuture.completedFuture("ab"), (x, y) -> y + x).join());', out: 'ab3' }, code: Q7 },
        { html: '<b>Do the two run one after the other now?</b> No: <code>other</code> was started before thenCombine was called. We only fetch the results in sequence.' }
      ] },
      { type: 'steps', title: 'Questions 8 and 9: a curried reduce (4 + 2 marks)', intro: 'Write a reduce for a different result type U, whose accumulator is curried (U → T → U), <b>without</b> the three-argument reduce.', steps: [
        { html: '<b>The usual obstacle:</b> the two-argument reduce needs elements and result of the same type. The elements are Ts, the result is a U.' },
        { html: '<b>The usual remedy:</b> first turn each element into something that can be combined. What does an element t do? It changes a U into another U. So: element → <b>function U → U</b>, namely <code>u -&gt; accumulator.apply(u).apply(t)</code>.' },
        { html: '<b>Combining functions:</b> do one after the other, andThen. The identity: the function that changes nothing. (Day 22, composing a list of functions.)' },
        { html: '<b>At the end</b> we have one big function. Apply it to the starting value.', code: Q8 },
        { html: '<b>Trace</b> for 1, 2, 3 with <code>x -&gt; y -&gt; x + y</code> and "": the functions are "append 1", "append 2", "append 3"; composed and applied to "": "123" ✓. Composition is associative, so the order holds in parallel as well.' },
        { html: '<b>Question 9:</b> an uncurried accumulator is to use the method above. Curry it (Day 22):', code: 'return this.reduce(identity, u -> t -> accumulator.apply(u, t));' },
        { html: '<b>If you did not see the trick in Question 8:</b> Question 9 needs only its header. Two safe marks.' }
      ] },
      { type: 'code', caption: 'Test of Questions 8 and 9: St is a small wrapper around Stream that contains both methods', v: { use: ['st'], out: '123\n10' }, code: J`Function<String, Function<Integer, String>> f = x -> y -> x + y;
System.out.println(new St<Integer>(Stream.of(1, 2, 3)).reduce("", f));
BiFunction<Integer, String, Integer> g = (n, s) -> n + s.length();
System.out.println(new St<String>(Stream.of("ab", "cde", "fghij")).reduce(0, g));
// 123
// 10` }
    ] },

    { title: 'Solutions: Questions 10 to 14', mins: 45, lock: LOCK, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Questions 10 and 11: Either with map (2) and flatMap (4)', intro: 'Either&lt;L, R&gt; holds a Pair of two Maybes. map and flatMap act on the right value; a left value is passed on.', steps: [
        { html: '<b>map.</b> Which type changes? Only R → S. The left Maybe goes over unchanged; the right one has a map of its own, which does nothing when it is empty. So no case distinction at all.', code: EMAP },
        { html: 'The third sample (<code>x * 1</code> with a String) must not compile. It does not, because mapper\'s parameter is <code>? super R</code>, here String.' },
        { html: '<b>flatMap.</b> The mapper itself returns an Either: <code>Function&lt;? super R, ? extends Either&lt;L, ? extends S&gt;&gt;</code>.' },
        { html: '<b>If there is a right value:</b> the result is what the mapper returns. <b>If not:</b> the left value in a new Either. "If there is one … otherwise": map, then orElseGet on the right Maybe.', code: EFLAT },
        { html: '<b>Why <code>.map(x -&gt; x)</code>?</b> The mapper returns Either&lt;L, <i>? extends</i> S&gt;, but an Either&lt;L, S&gt; is required, and generics are invariant (Day 17). The identity map rebuilds it with the right type. If you write the mapper as <code>? extends Either&lt;L, S&gt;</code>, you can leave it out: less general, but still with bounded wildcards.' },
        { html: '<b>Why a new Either in the left case</b> and not <code>this</code>? Because this is an Either&lt;L, <b>R</b>&gt;.' },
        { html: '<b>Often lost:</b> <code>orElse(null)</code>; get and isPresent (private in Maybe); <code>pair.right().flatMap(…)</code>, which would need a function returning a Maybe.' }
      ] },
      { type: 'code', caption: 'Test of Questions 10 and 11 with the course\'s Maybe', v: { use: ['CMaybe', 'either'], out: 'Pair[left=Maybe[1], right=Maybe.empty]\nPair[left=Maybe.empty, right=Maybe[3]]\nPair[left=Maybe[0], right=Maybe.empty]' }, code: J`Function<String, Either<Integer, Integer>> f = s -> Either.right(s.length());
Function<String, Either<Integer, Integer>> e = s -> Either.left(0);
System.out.println(Either.<Integer, String>left(1).flatMap(f));
System.out.println(Either.<Integer, String>right("one").flatMap(f));
System.out.println(Either.<Integer, String>right("one").flatMap(e));` },
      { type: 'steps', title: 'Questions 12 and 13: Try on top of Either (2 + 3 marks)', steps: [
        { html: '<b>What is new?</b> Nothing: a failure is a left, a success a right, and Either already does the right thing in both. So <b>delegate</b> and wrap.', code: TMAP },
        { html: '<b>flatMap:</b> the mapper returns a Try, but either.flatMap wants a function that returns an Either. Take the Either out of the Try: the private field <code>either</code>, accessible because we are in the same class.', code: TFLAT },
        { html: '<b>Why the variable next?</b> <code>mapper.apply(t).either</code> in one line is rejected by the compiler: the type of <code>mapper.apply(t)</code> is "some unknown subtype of Try", and private fields are not visible through an unknown subtype. The declaration makes it a Try. It is a compiler detail you would hardly notice in Examplify; the idea earns the marks.' },
        { html: '<b>A closer look:</b> what if the <i>mapper</i> throws? As in the lecture\'s Try, the version above assumes a pure mapper (Day 23). A Try that catches it too: <code>return this.flatMap(t -&gt; Try.&lt;R&gt;of(() -&gt; mapper.apply(t)));</code>. In the exam, a one-line comment about this choice does no harm.' }
      ] },
      { type: 'code', caption: 'Test of Questions 12 and 13', v: { use: ['CMaybe', 'either', 'tr'], out: 'Pair[left=Maybe.empty, right=Maybe[5]]\nPair[left=Maybe[java.lang.ArithmeticException: / by zero], right=Maybe.empty]' }, code: J`System.out.println(Try.<Integer>of(() -> 8).map(x -> x / 2).flatMap(x -> Try.<Integer>of(() -> x + 1)));
System.out.println(Try.<Integer>of(() -> 8 / 0).map(x -> x / 2).flatMap(x -> Try.<Integer>of(() -> x + 1)));` },
      { type: 'steps', title: 'Question 14: right-reduced subtraction (3 marks)', intro: 'x₁ − (x₂ − (x₃ − …)) with one map, one two-argument reduce and an associative accumulator.', steps: [
        { html: '<b>Subtraction is not associative</b>, so it cannot be used directly. Open the brackets: x₁ − x₂ + x₃ − x₄ + … The signs alternate.' },
        { html: '<b>What must a part of the stream know,</b> to be combined with what follows? Its own alternating sum, and <b>the sign with which the next part begins</b>. Two numbers: the paper\'s IntPair.' },
        { html: '<b>One element x:</b> sum x, next sign −1. <b>Nothing:</b> sum 0, next sign +1.' },
        { html: '<b>Combine a and b:</b> sum = a.sum + a.sign × b.sum; sign = a.sign × b.sign.', v: { pre: 'record IntPair(int fst, int snd) {}', post: 'System.out.println(rightSubtract(Stream.of(1)) + " " + rightSubtract(Stream.of(1, 2)) + " " + rightSubtract(Stream.of(1, 2, 3)) + " " + rightSubtract(Stream.of(1, 2, 3, 4)) + " " + rightSubtract(Stream.of(1, 2, 3, 4, 5)) + " " + rightSubtract(IntStream.rangeClosed(1, 1000).boxed().parallel()));', out: '1 -1 2 -2 3 -500' }, code: J`int rightSubtract(Stream<Integer> stream) {
    return stream.map(x -> new IntPair(x, -1))
        .reduce(new IntPair(0, 1), (a, b) -> new IntPair(
            a.fst() + a.snd() * b.fst(),
            a.snd() * b.snd()))
        .fst();
}` },
        { html: '<b>Check with 1, 2, 3:</b> (1, −1) with (2, −1) → (1 − 2, 1) = (−1, 1); with (3, −1) → (−1 + 3, −1) = (2, −1) → 2 ✓.' },
        { html: 'The same pattern as 2 × res + x on Day 24: carry along the factor by which the rest has to be multiplied.' }
      ] }
    ] },

    { title: 'Mark and compare', mins: 30, lock: LOCK, stages: ['Consolidation'], blocks: [
      { type: 'scoresheet', paper: '2526S1' },
      { type: 'h', text: 'Compare with Day 27' },
      { type: 'list', items: [
        '<b>By type of question, not by total.</b> The papers differ in difficulty, so two points more or less mean little.',
        '<b>Same letters again?</b> If most losses are still K (knowledge), do lessons, not papers. If they are E (execution), write code by hand every day. If T (time), look at which question ran over.',
        '<b>Did your one change work?</b> Keep it, or choose another for Day 29.',
        '<b>Sure, but wrong:</b> are there fewer than last time?'
      ] },
      { type: 'note', kind: 'exam', title: 'One idea, four questions', html: 'Questions 7, 8, 10 to 13 and 14 look unrelated. But 7 is flatMap plus map; 8 and 14 are "turn each element into something that can be combined"; 10 to 13 are "delegate to the box inside". Three ideas, 20 marks. This is why understanding pays better than memorising solutions.' }
    ] },

    { title: 'Repair drills', mins: 60, lock: 'These drills are modelled on the question types of 2526S1, so they would give hints. Sit the paper first.', stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd28v2-e1', level: 3, kind: 'Drill for Q1–3', concept: 'design', v: { post: 'System.out.println(Applied.of("Mei") + " / " + Applied.of("Mei").invite("Mon").invite("Tue") + " / " + Applied.of("Mei").invite("Mon").hire()); Applied.of("Mei").hire();', out: 'Mei: applied / Mei: interviews Mon Tue / Mei: hired', err: 'cannot find symbol' }, title: 'Hiring', prompt: 'Stages: <code>Applied.of("Mei")</code> (<code>Mei: applied</code>) → <code>invite("Mon")</code> → Interviewing (<code>Mei: interviews Mon</code>), which can be invited again or <code>hire()</code>d → Hired (<code>Mei: hired</code>). Nobody can be hired without an interview: compile error. Name stored only once, in an abstract parent; everything immutable.', hints: ['Let the parent build the common part of toString.', 'Interviewing needs the name and the days so far. How does it pass the name on to Hired without a getter for the public? A constructor of the parent that takes a Candidate.'], solution: J`abstract class Candidate {
    private final String name;

    Candidate(String name) {
        this.name = name;
    }

    Candidate(Candidate other) {
        this(other.name);
    }

    @Override
    public String toString() {
        return this.name + ": ";
    }
}

class Hired extends Candidate {
    Hired(Candidate c) {
        super(c);
    }

    @Override
    public String toString() {
        return super.toString() + "hired";
    }
}

class Interviewing extends Candidate {
    private final String days;

    Interviewing(Candidate c, String days) {
        super(c);
        this.days = days;
    }

    Interviewing invite(String day) {
        return new Interviewing(this, this.days + " " + day);
    }

    Hired hire() {
        return new Hired(this);
    }

    @Override
    public String toString() {
        return super.toString() + "interviews " + this.days;
    }
}

class Applied extends Candidate {
    private Applied(String name) {
        super(name);
    }

    static Applied of(String name) {
        return new Applied(name);
    }

    Interviewing invite(String day) {
        return new Interviewing(this, day);
    }

    @Override
    public String toString() {
        return super.toString() + "applied";
    }
}` },
      { type: 'exercise', id: 'd28v2-e2', level: 4, kind: 'Drill for Q6', concept: 'abstract', v: { post: 'System.out.println(new Raw("egg").cook().serve()); new Served(new Raw("egg"));', out: 'served egg', err: 'Raw cannot be converted to' }, title: 'Never serve it raw', prompt: 'Raw has <code>cook()</code> → Cooked; Cooked has <code>serve()</code> → Served. Served displays <code>served egg</code>. <code>new Served(new Raw("egg"))</code> must not compile, and there must be no cyclic dependency.', hints: ['Cooked creates Served; so Served may not mention Cooked.', 'What does Served require? Something servable.'], solution: J`abstract class Food {
    private final String name;

    Food(String name) {
        this.name = name;
    }

    Food(Food other) {
        this(other.name);
    }

    @Override
    public String toString() {
        return this.name;
    }
}

abstract class Servable extends Food {
    Servable(Food food) {
        super(food);
    }
}

class Served extends Food {
    Served(Servable food) {
        super(food);
    }

    @Override
    public String toString() {
        return "served " + super.toString();
    }
}

class Cooked extends Servable {
    Cooked(Food food) {
        super(food);
    }

    Served serve() {
        return new Served(this);
    }
}

class Raw extends Food {
    Raw(String name) {
        super(name);
    }

    Cooked cook() {
        return new Cooked(this);
    }
}` },
      { type: 'exercise', id: 'd28v2-e3', level: 3, kind: 'Drill for Q7', concept: 'contexts', v: { post: 'System.out.println(map2(Optional.of(4), x -> x + 1) + " " + filter2(Optional.of(4), x -> x > 5) + " " + sum3(CompletableFuture.completedFuture(1), CompletableFuture.completedFuture(2), CompletableFuture.completedFuture(3)).join());', out: 'Optional[5] Optional.empty 6' }, title: 'One method from others', prompt: '(1) <code>map2(o, f)</code>: Optional\'s map, using only flatMap and Optional.of. (2) <code>filter2(o, p)</code>: filter, using only flatMap, of and empty. (3) <code>sum3(a, b, c)</code>: the future sum of three CompletableFuture&lt;Integer&gt;, using only thenCompose and thenApply.', hints: ['(2) What does flatMap\'s function return if p says no?', '(3) Two flatMaps outside, one map inside.'], solution: J`<T, R> Optional<R> map2(Optional<T> o, Function<? super T, ? extends R> f) {
    return o.flatMap(x -> Optional.<R>of(f.apply(x)));
}

<T> Optional<T> filter2(Optional<T> o, Predicate<? super T> p) {
    return o.flatMap(x -> p.test(x) ? Optional.<T>of(x) : Optional.<T>empty());
}

CompletableFuture<Integer> sum3(CompletableFuture<Integer> a,
        CompletableFuture<Integer> b, CompletableFuture<Integer> c) {
    return a.thenCompose(x -> b.thenCompose(y -> c.thenApply(z -> x + y + z)));
}` },
      { type: 'exercise', id: 'd28v2-e4', level: 4, kind: 'Drill for Q8', concept: 'reduce', v: { post: 'System.out.println(foldRight(Stream.of(1, 2, 3), "0", (x, acc) -> "(" + x + "-" + acc + ")") + " " + foldRight(Stream.of(1, 2, 3, 4, 5), 0, (x, acc) -> x - acc));', out: '(1-(2-(3-0))) 3' }, title: 'From the right', prompt: '<code>&lt;T, U&gt; U foldRight(Stream&lt;T&gt; s, U start, BiFunction&lt;T, U, U&gt; f)</code>: f(x₁, f(x₂, f(x₃, start))). With map and the two-argument reduce.', hints: ['Turn each element into a function U → U, as in Question 8.', 'Now the <i>last</i> element must act first. compose instead of andThen.'], solution: J`<T, U> U foldRight(Stream<T> s, U start, BiFunction<T, U, U> f) {
    return s.<Function<U, U>>map(x -> acc -> f.apply(x, acc))
        .reduce(acc -> acc, (g, h) -> g.compose(h))
        .apply(start);
}`, explain: 'With f = subtraction and start 0 this gives another solution to Question 14: the test shows 3 for 1 to 5.' },
      { type: 'exercise', id: 'd28v2-e5', level: 4, kind: 'Drill for Q10–13', concept: 'contexts', v: { post: J`Warn<Integer> w = Warn.<Integer>of(120).flatMap(x -> x > 100 ? Warn.<Integer>warn(100, "capped") : Warn.<Integer>of(x));
System.out.println(w + " " + w.map(x -> x / 10) + " " + w.flatMap(x -> Warn.<Integer>warn(x + 1, "again")) + " " + Warn.<Integer>of(1).map(x -> x + 1));`, out: '100 (capped) 10 (capped) 101 (capped) 2' }, title: 'A context you have never seen', prompt: 'Warn&lt;T&gt; holds a value and perhaps a warning (an Optional&lt;String&gt;). <code>Warn.of(v)</code>: none. <code>Warn.warn(v, text)</code>: with one. map keeps the warning. flatMap: the <b>first</b> warning is kept; if there was none, that of the new one. Display: <code>100 (capped)</code> or <code>2</code>. Bounded wildcards.', hints: ['Constructor: private, (T, Optional&lt;String&gt;).', 'flatMap: first compute next = mapper.apply(this.value). For the warning: this.warning.or( … ).'], solution: J`class Warn<T> {
    private final T value;
    private final Optional<String> warning;

    private Warn(T value, Optional<String> warning) {
        this.value = value;
        this.warning = warning;
    }

    static <T> Warn<T> of(T value) {
        return new Warn<T>(value, Optional.<String>empty());
    }

    static <T> Warn<T> warn(T value, String text) {
        return new Warn<T>(value, Optional.<String>of(text));
    }

    <R> Warn<R> map(Function<? super T, ? extends R> mapper) {
        return new Warn<R>(mapper.apply(this.value), this.warning);
    }

    <R> Warn<R> flatMap(Function<? super T, ? extends Warn<? extends R>> mapper) {
        Warn<? extends R> next = mapper.apply(this.value);
        return new Warn<R>(next.value, this.warning.or(() -> next.warning));
    }

    @Override
    public String toString() {
        return this.value + this.warning.map(w -> " (" + w + ")").orElse("");
    }
}`, explain: 'Does it obey the laws? "Keep the first non-empty" is associative and has empty as its identity, so yes: the same reasoning as for Log (Day 23).' },
      { type: 'exercise', id: 'd28v2-e6', level: 4, kind: 'Drill for Q14', concept: 'reduce', v: { pre: 'record Seg(int first, int last, int ups) {}', post: 'System.out.println(ups(Stream.of(1, 3, 2, 5, 6)) + " " + ups(Stream.of(4)) + " " + ups(Stream.<Integer>of()) + " " + ups(IntStream.range(0, 1000).boxed().parallel()));', out: '3 0 0 999' }, title: 'How often does it rise?', prompt: '<code>int ups(Stream&lt;Integer&gt; s)</code>: how often is an element larger than the one before? 1, 3, 2, 5, 6 → 3. Sequential and parallel must agree. Given <code>record Seg(int first, int last, int ups) {}</code>.', hints: ['What must a part know about itself? See the fields of Seg.', 'At the seam: is a.last &lt; b.first?', 'Nothing has no first element: which reduce?'], solution: J`int ups(Stream<Integer> s) {
    return s.map(x -> new Seg(x, x, 0))
        .reduce((a, b) -> new Seg(a.first(), b.last(),
            a.ups() + b.ups() + (a.last() < b.first() ? 1 : 0)))
        .map(seg -> seg.ups())
        .orElse(0);
}` },
      { type: 'checklist', id: 'd28v2-mastery', title: 'Mastery checkpoint', items: ['Second paper done under exam conditions', 'Mark sheet filled in and compared with Day 27', 'I can explain "turn each element into something that can be combined" with an example of my own', 'All "sure, but wrong" answers repaired'] },
      { type: 'p', html: 'Next, after a day or two: <a href="#/day/29">Day 29</a>, the paper in the newest format.' }
    ] }
  ]
}); })();
