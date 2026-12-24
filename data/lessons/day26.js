(() => { const J = String.raw;
const INF = J`class Inf<T> {
    private final Supplier<Optional<T>> head;
    private final Supplier<Inf<T>> tail;

    private Inf(Supplier<Optional<T>> head, Supplier<Inf<T>> tail) {
        this.head = head;
        this.tail = tail;
    }

    static <T> Inf<T> iterate(T seed, UnaryOperator<T> next) {
        return new Inf<T>(
            () -> Optional.<T>of(seed),
            () -> Inf.<T>iterate(next.apply(seed), next));
    }

    <R> Inf<R> map(Function<? super T, ? extends R> f) {
        return new Inf<R>(
            () -> this.head.get().map(f),
            () -> this.tail.get().map(f));
    }

    Inf<T> filter(Predicate<? super T> p) {
        return new Inf<T>(
            () -> this.head.get().filter(p),
            () -> this.tail.get().filter(p));
    }

    T first() {
        return this.head.get().orElseGet(() -> this.tail.get().first());
    }

    List<T> take(int n) {
        return n == 0
            ? List.<T>of()
            : this.head.get()
                .map(h -> Stream.concat(Stream.<T>of(h), this.tail.get().take(n - 1).stream()).toList())
                .orElseGet(() -> this.tail.get().take(n));
    }
}`;
const LST = J`abstract class Lst<T> {
    static <T> Lst<T> empty() {
        return new Nil<T>();
    }

    Lst<T> push(T head) {
        return new Cons<T>(head, this);
    }

    abstract int size();

    abstract <R> Lst<R> map(Function<? super T, ? extends R> f);

    abstract <R> R fold(R start, BiFunction<? super T, ? super R, ? extends R> f);

    private static class Nil<T> extends Lst<T> {
        @Override
        int size() { return 0; }
        @Override
        <R> Lst<R> map(Function<? super T, ? extends R> f) { return new Nil<R>(); }
        @Override
        <R> R fold(R start, BiFunction<? super T, ? super R, ? extends R> f) { return start; }
        @Override
        public String toString() { return "."; }
    }

    private static class Cons<T> extends Lst<T> {
        private final T head;
        private final Lst<T> tail;

        Cons(T head, Lst<T> tail) {
            this.head = head;
            this.tail = tail;
        }
        @Override
        int size() { return 1 + this.tail.size(); }
        @Override
        <R> Lst<R> map(Function<? super T, ? extends R> f) {
            return new Cons<R>(f.apply(this.head), this.tail.map(f));
        }
        @Override
        <R> R fold(R start, BiFunction<? super T, ? super R, ? extends R> f) {
            return f.apply(this.head, this.tail.fold(start, f));
        }
        @Override
        public String toString() { return this.head + ":" + this.tail; }
    }
}`;
const BOOK = J`record Book(Long isbn, String title, String author, double price) {}`;
registerLesson(26, {
  lib: { inf: INF, lst: LST, book: BOOK, bag: 'record Bag<T>(T t, int u) {}\nrecord Pair<T, U>(T t, U u) {}', choose: J`<T> Optional<Pair<T, List<Bag<T>>>> choose(List<Bag<T>> list) { return list.stream().findFirst().map(b -> new Pair<T, List<Bag<T>>>(b.t(), Stream.concat(Stream.<Bag<T>>of(new Bag<T>(b.t(), b.u() - 1)).filter(x -> x.u() > 0), list.stream().skip(1)).toList())); }` },
  sections: [
    { title: 'What today is for', mins: 15, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'All eleven lectures are behind you. Exam questions, however, seldom say "use Lecture 7". They describe a problem and leave it to you to recognise that it needs a recursive structure, a context, an extra type. Today you practise that recognition on four larger designs, each combining several days:' },
      { type: 'table', head: ['Design', 'Combines', 'Typical wording'], rows: [
        ['Composite', 'interfaces, polymorphism, streams', '"conditions may contain other conditions"'],
        ['Recursive list', 'abstract classes, generics, recursion, folds', '"use only recursion", "do not use any Java collection"'],
        ['Lazy infinite list', 'Suppliers, recursion, Optional', 'the course\'s InfList'],
        ['Type-state', 'generics, static methods, helper classes', '"… must not compile", "can be chained only after …"']
      ] },
      { type: 'h', text: 'How to begin a long question' },
      { type: 'list', ordered: true, items: [
        '<b>Read the sample run before the text.</b> It shows the names, the types and the output format.',
        '<b>Write the type of every method</b> in the sample: what goes in, what comes out. Often half the answer.',
        '<b>List the cases.</b> Two or more kinds of thing? Think interface plus classes. Finished or unfinished? Base case plus recursive case.',
        '<b>Underline prohibitions</b> (no loops, no get, no cyclic dependency, a single return).',
        '<b>Write the easy parts first.</b> They earn marks, and the types you have written down lead to the others.'
      ] }
    ] },

    { title: 'Composite: rules made of rules', mins: 50, stages: ['Motivation', 'Worked examples', 'Independent practice'], blocks: [
      { type: 'recall', day: 14, sec: 6, html: 'An <code>Add</code> is an Expr that contains two Exprs. A thing that contains things of its own kind: that is the composite pattern.' },
      { type: 'p', html: '<b>Problem.</b> A scholarship office decides eligibility by rules. A basic rule looks at one subject: "at least 70 in Maths". Rules can be combined: "all of these", "at least one of these", to any depth. For example: Maths ≥ 70 <i>and</i> (Physics ≥ 60 <i>or</i> Chemistry ≥ 60).' },
      { type: 'steps', title: 'Design', steps: [
        { html: '<b>What do all rules have in common?</b> Given a student\'s marks, they answer yes or no. That is an interface with one method. The marks: a <code>Map&lt;String, Integer&gt;</code> from subject to mark (<code>marks.getOrDefault("Maths", 0)</code> looks one up).' },
        { html: '<b>Which kinds are there?</b> AtLeast (the base case: contains no other rules), AllOf and AnyOf (each contains a <b>list of rules</b>: any rules, including AllOf and AnyOf).' },
        { html: '<b>What does AllOf do?</b> It asks each of its rules, without knowing or caring what kind each is: <code>allMatch</code>.', v: { post: J`Rule r = new AllOf(List.of(new AtLeast("Maths", 70), new AnyOf(List.of(new AtLeast("Physics", 60), new AtLeast("Chemistry", 60)))));
System.out.println(r); System.out.println(r.accepts(Map.of("Maths", 80, "Chemistry", 65)) + " " + r.accepts(Map.of("Maths", 80)) + " " + r.accepts(Map.of("Maths", 60, "Physics", 90)));`, out: '(Maths>=70 & (Physics>=60 | Chemistry>=60))\ntrue false false' }, code: J`interface Rule {
    boolean accepts(Map<String, Integer> marks);
}

class AtLeast implements Rule {
    private final String subject;
    private final int min;

    AtLeast(String subject, int min) {
        this.subject = subject;
        this.min = min;
    }

    @Override
    public boolean accepts(Map<String, Integer> marks) {
        return marks.getOrDefault(this.subject, 0) >= this.min;
    }

    @Override
    public String toString() {
        return this.subject + ">=" + this.min;
    }
}

class AllOf implements Rule {
    private final List<Rule> rules;

    AllOf(List<Rule> rules) {
        this.rules = rules;
    }

    @Override
    public boolean accepts(Map<String, Integer> marks) {
        return this.rules.stream().allMatch(r -> r.accepts(marks));
    }

    @Override
    public String toString() {
        return this.rules.stream().map(r -> "" + r).reduce((a, b) -> a + " & " + b)
            .map(s -> "(" + s + ")").orElse("(always)");
    }
}

class AnyOf implements Rule {
    private final List<Rule> rules;

    AnyOf(List<Rule> rules) {
        this.rules = rules;
    }

    @Override
    public boolean accepts(Map<String, Integer> marks) {
        return this.rules.stream().anyMatch(r -> r.accepts(marks));
    }

    @Override
    public String toString() {
        return this.rules.stream().map(r -> "" + r).reduce((a, b) -> a + " | " + b)
            .map(s -> "(" + s + ")").orElse("(never)");
    }
}` },
        { html: '<b>Where is the recursion?</b> <code>r.accepts(marks)</code> inside AllOf may again be AllOf\'s accepts, on a smaller rule. AtLeast is the base case. Polymorphism has replaced the if.' },
        { html: '<b>An empty AllOf?</b> allMatch on nothing is true (Day 9): no conditions, always accepted. An empty AnyOf: never. Mention such edge cases; it shows understanding.' }
      ] },
      { type: 'exercise', id: 'd26v2-e1', level: 3, kind: 'Modification', concept: 'poly', v: { pre: J`interface Rule { boolean accepts(Map<String, Integer> marks); }
class AtLeast implements Rule { private final String s; private final int m; AtLeast(String s, int m) { this.s = s; this.m = m; } public boolean accepts(Map<String, Integer> k) { return k.getOrDefault(s, 0) >= m; } public String toString() { return s + ">=" + m; } }`, post: J`Rule r = new CountOf(2, List.of(new AtLeast("A", 50), new AtLeast("B", 50), new Not(new AtLeast("C", 50))));
System.out.println(r + " " + r.accepts(Map.of("A", 60)) + " " + r.accepts(Map.of("C", 60, "A", 60)));`, out: '2 of [A>=50, B>=50, !C>=50] true false' }, title: 'Two more kinds', prompt: 'Without touching the existing code: <code>Not</code> (turns a rule round, displayed as <code>!C&gt;=50</code>) and <code>CountOf(k, rules)</code> (at least k of them, displayed as <code>2 of [ … ]</code>).', hints: ['Not contains one rule.', 'CountOf: filter, count, compare.'], solution: J`class Not implements Rule {
    private final Rule rule;

    Not(Rule rule) {
        this.rule = rule;
    }

    @Override
    public boolean accepts(Map<String, Integer> marks) {
        return !this.rule.accepts(marks);
    }

    @Override
    public String toString() {
        return "!" + this.rule;
    }
}

class CountOf implements Rule {
    private final int k;
    private final List<Rule> rules;

    CountOf(int k, List<Rule> rules) {
        this.k = k;
        this.rules = rules;
    }

    @Override
    public boolean accepts(Map<String, Integer> marks) {
        return this.rules.stream().filter(r -> r.accepts(marks)).count() >= this.k;
    }

    @Override
    public String toString() {
        return this.k + " of " + this.rules;
    }
}`, explain: 'Nothing existing was opened: the Open-Closed Principle at work.' }
    ] },

    { title: 'A list made of itself', mins: 65, stages: ['Intuition', 'Worked examples', 'Execution walkthrough', 'Independent practice'], blocks: [
      { type: 'recall', day: 5, sec: 1, html: 'Recursion: a base case, and a case that uses a smaller version of the same problem. Now not a method is recursive, but the <b>data</b>.' },
      { type: 'p', html: 'What is a list? <b>Either it is empty, or it is a first element followed by a (shorter) list.</b> This definition turns directly into two classes: <code>Nil</code>, the empty list, and <code>Cons</code>, a head and a tail. No arrays, no ArrayList, no loops.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 80" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cons 3 points to Cons 1 points to Cons 4 points to Nil"><defs><marker id="d26a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><g font-size="14" text-anchor="middle"><rect class="box" x="6" y="22" width="62" height="36" rx="8"/><text x="37" y="45">3</text><rect class="box" x="96" y="22" width="62" height="36" rx="8"/><text x="127" y="45">1</text><rect class="box" x="186" y="22" width="62" height="36" rx="8"/><text x="217" y="45">4</text><rect class="box" x="276" y="22" width="56" height="36" rx="8" stroke-dasharray="5 4"/><text x="304" y="45">Nil</text></g><path class="arrow" d="M68 40H94" marker-end="url(#d26a)"/><path class="arrow" d="M158 40H184" marker-end="url(#d26a)"/><path class="arrow" d="M248 40H274" marker-end="url(#d26a)"/></svg>', caption: 'The list 3, 1, 4. Each arrow is the field tail.' },
      { type: 'explain', title: 'An immutable recursive list', v: { post: 'Lst<Integer> xs = Lst.<Integer>empty().push(4).push(1).push(3); System.out.println(xs + " " + xs.size() + " " + xs.map(x -> x * 10) + " " + xs.fold(0, (x, acc) -> x + acc));', out: '3:1:4:. 3 30:10:40:. 8' }, code: LST, notes: {
        '6-8': 'push adds at the front: a new Cons whose tail is <b>this</b> list. The old list is not copied but <i>shared</i>. Since it is immutable, that is safe.',
        '18-27': 'Nil: the base case of every method. The size is 0; mapping nothing gives nothing; folding nothing gives the starting value.',
        '40': 'The size of a Cons: 1 for the head, and the tail counts itself. The tail may be a Cons or a Nil: polymorphism decides.',
        '42-44': 'map: transform the head, let the tail map itself, put a new Cons around both.',
        '46-48': '<b>fold</b> is the general form: combine the head with the fold of the tail. Compare it with reduce.'
      } },
      { type: 'trace', title: 'xs.fold(0, (x, acc) -> x + acc) for 3:1:4', v: false, code: J`// Cons:  return f.apply(this.head, this.tail.fold(start, f));
// Nil:   return start;`, steps: [
        { line: 1, note: 'Cons 3 needs the fold of its tail first.', vars: { 'Cons 3': [['head', '3'], ['waiting for', 'fold of 1:4:.']] } },
        { line: 1, note: 'Cons 1 asks its tail.', vars: { 'Cons 3': [['head', '3'], ['waiting for', 'fold of 1:4:.']], 'Cons 1': [['head', '1'], ['waiting for', 'fold of 4:.']] } },
        { line: 1, note: 'Cons 4 asks Nil.', vars: { 'Cons 3': [['head', '3']], 'Cons 1': [['head', '1']], 'Cons 4': [['head', '4'], ['waiting for', 'fold of Nil']] } },
        { line: 2, note: 'Nil returns the start value, 0. On the way back: 4 + 0 = 4.', vars: { 'Cons 3': [['head', '3']], 'Cons 1': [['head', '1'], ['acc', '4']] } },
        { line: 1, note: '1 + 4 = 5, then 3 + 5 = 8. The fold works <b>from the right</b>: 3 + (1 + (4 + 0)).', vars: { 'Cons 3': [['head', '3'], ['acc', '5'], ['returns', '8']] } }
      ] },
      { type: 'h', text: 'Almost everything is a fold' },
      { type: 'table', head: ['Wanted', 'start', 'f(x, acc)'], rows: [
        ['sum', '0', 'x + acc'],
        ['size', '0', 'acc + 1'],
        ['does it contain v?', 'false', 'x.equals(v) || acc'],
        ['the same list', 'empty', 'acc.push(x)'],
        ['filter by p', 'empty', 'p.test(x) ? acc.push(x) : acc'],
        ['map by g', 'empty', 'acc.push(g.apply(x))']
      ] },
      { type: 'exercise', id: 'd26v2-e2', level: 4, kind: 'Exam transfer', concept: 'recursive', v: { use: ['lst'], post: 'Lst<Integer> xs = Lst.<Integer>empty().push(4).push(1).push(3); Lst<Integer> ys = Lst.<Integer>empty().push(9).push(8); System.out.println(filter(xs, x -> x > 2) + " " + append(xs, ys) + " " + reverse(xs) + " " + max(xs));', out: '3:4:. 3:1:4:8:9:. 4:1:3:. Optional[4]' }, title: 'Four methods with fold', prompt: 'Using only fold, push and empty of Lst: (1) <code>filter(xs, p)</code>; (2) <code>append(xs, ys)</code>: xs followed by ys; (3) <code>reverse(xs)</code>; (4) <code>max(xs)</code> for Integers, as an Optional.', hints: ['(2) What should the start value be, so that xs is pushed in front of it?', '(3) Put each element at the <i>end</i> of the reversed rest: append(acc, a list with only x).', '(4) Start: Optional.empty(). For x: acc.map(m → the larger of both).orElse(x), in an Optional.'], solution: J`<T> Lst<T> filter(Lst<T> xs, Predicate<? super T> p) {
    return xs.fold(Lst.<T>empty(), (x, acc) -> p.test(x) ? acc.push(x) : acc);
}

<T> Lst<T> append(Lst<T> xs, Lst<T> ys) {
    return xs.fold(ys, (x, acc) -> acc.push(x));
}

<T> Lst<T> reverse(Lst<T> xs) {
    return xs.fold(Lst.<T>empty(), (x, acc) -> append(acc, Lst.<T>empty().push(x)));
}

Optional<Integer> max(Lst<Integer> xs) {
    return xs.fold(Optional.<Integer>empty(),
        (x, acc) -> Optional.<Integer>of(acc.map(m -> Math.max(m, x)).orElse(x)));
}` },
      { type: 'exercise', id: 'd26v2-e3', level: 4, kind: 'Exam transfer', concept: 'recursive', v: { post: J`Tree<Integer> t = Tree.<Integer>empty().insert(5).insert(2).insert(8).insert(1);
System.out.println(t + " " + t.contains(8) + t.contains(7) + " " + t.depth());`, out: '(((.1.)2.)5(.8.)) truefalse 3' }, title: 'A search tree', prompt: 'A search tree is <b>either empty, or a value with a left tree (smaller values) and a right tree (larger ones)</b>. Write an immutable <code>Tree&lt;T extends Comparable&lt;? super T&gt;&gt;</code> with <code>insert</code> (ignore duplicates), <code>contains</code> and <code>depth</code>, as an abstract class with two private nested classes. Empty displays as <code>.</code>, a node as <code>(left value right)</code> without spaces.', hints: ['insert into Empty: a node with two empty trees.', 'insert into Node: compare; return a new node in which <i>one</i> side is replaced by side.insert(v).', 'The bound must be repeated on the nested classes and on the static method.'], solution: J`abstract class Tree<T extends Comparable<? super T>> {
    static <T extends Comparable<? super T>> Tree<T> empty() {
        return new Empty<T>();
    }

    abstract Tree<T> insert(T v);
    abstract boolean contains(T v);
    abstract int depth();

    private static class Empty<T extends Comparable<? super T>> extends Tree<T> {
        @Override
        Tree<T> insert(T v) { return new Node<T>(this, v, this); }
        @Override
        boolean contains(T v) { return false; }
        @Override
        int depth() { return 0; }
        @Override
        public String toString() { return "."; }
    }

    private static class Node<T extends Comparable<? super T>> extends Tree<T> {
        private final Tree<T> left;
        private final T value;
        private final Tree<T> right;

        Node(Tree<T> left, T value, Tree<T> right) {
            this.left = left;
            this.value = value;
            this.right = right;
        }

        @Override
        Tree<T> insert(T v) {
            int c = v.compareTo(this.value);
            return c == 0 ? this
                : c < 0 ? new Node<T>(this.left.insert(v), this.value, this.right)
                : new Node<T>(this.left, this.value, this.right.insert(v));
        }

        @Override
        boolean contains(T v) {
            int c = v.compareTo(this.value);
            return c == 0 || (c < 0 ? this.left.contains(v) : this.right.contains(v));
        }

        @Override
        int depth() { return 1 + Math.max(this.left.depth(), this.right.depth()); }

        @Override
        public String toString() { return "(" + this.left + this.value + this.right + ")"; }
    }
}`, explain: 'Structurally the same as Lst, with two smaller parts instead of one. Whenever a definition reads "either … or … containing the same", you know the shape of the answer.' }
    ] },

    { title: 'An infinite list of recipes', mins: 50, stages: ['Motivation', 'Worked examples', 'Execution walkthrough'], blocks: [
      { type: 'recall', day: 21, sec: 4, html: '<code>() -&gt; e</code> is a recipe for e, followed only when somebody calls get().' },
      { type: 'p', html: 'Streams can be infinite because they are lazy. The course provides its own infinite list, <g>InfList</g>, used in labs and assessments; unlike a Stream it can be used more than once. How is it possible to build such a thing? With the recursive list above, one word changed: head and tail are not <i>values</i> but <b>recipes</b>. A recipe for "all the rest" costs nothing until someone wants the next element.' },
      { type: 'explain', title: 'A small infinite list', v: { post: 'Inf<Integer> nat = Inf.<Integer>iterate(1, x -> x + 1); System.out.println(nat.take(3) + " " + nat.map(x -> x * x).filter(x -> x % 2 == 0).take(3) + " " + nat.filter(x -> x > 50).first() + " " + nat.take(2));', out: '[1, 2, 3] [4, 16, 36] 51 [1, 2]' }, code: INF, notes: {
        '2-3': 'Two Suppliers. The head yields an <b>Optional</b>, because filter may have dropped the element at this place.',
        '10-14': 'iterate is recursive with <b>no base case</b>, and still harmless: the recursive call is inside <code>() -&gt;</code>, so it is made only when someone asks for the tail.',
        '16-20': 'map: a new list whose recipes say "get my head and apply f" and "get my tail and map it". Nothing is computed.',
        '22-26': 'filter does not search. It only marks: the head becomes an empty Optional if the test fails. (The course\'s InfList does the same.)',
        '28-30': 'first is a terminal operation: here things begin to happen. If this place is empty, ask the rest.',
        '32-38': 'take(n): n reached 0? Done. Head present? Put it in front of n − 1 more. Head filtered out? Then n from the rest.'
      } },
      { type: 'predict', id: 'd26v2-p1', concept: 'lazy', rows: 6, v: { use: ['inf'] }, q: 'What is printed?', code: J`Inf<Integer> xs = Inf.<Integer>iterate(1, x -> x + 1)
    .map(x -> { System.out.println("map " + x); return x * 10; })
    .filter(x -> x > 10);
System.out.println("built");
System.out.println(xs.first());`, answer: 'built\nmap 1\nmap 2\n20', explain: 'Building prints nothing. first asks for the head: map 1 gives 10, filtered out. Then the next: map 2 gives 20, which passes.' },
      { type: 'exercise', id: 'd26v2-e4', level: 4, kind: 'Exam transfer', concept: 'lazy', v: { code: INF.replace('    T first() {', J`    Inf<T> startWith(List<T> front) {
        return front.isEmpty()
            ? this
            : new Inf<T>(
                () -> Optional.<T>of(front.get(0)),
                () -> this.startWith(front.stream().skip(1).toList()));
    }

    static <T> Inf<T> generate(Supplier<? extends T> s) {
        return new Inf<T>(
            () -> Optional.<T>of(s.get()),
            () -> Inf.<T>generate(s));
    }

    T first() {`), post: 'System.out.println(Inf.<Integer>iterate(1, x -> x * 2).startWith(List.of(7, 8)).take(5) + " " + Inf.<String>generate(() -> "a").take(3));', out: '[7, 8, 1, 2, 4] [a, a, a]' }, title: 'Two more operations', prompt: 'Add to Inf: <code>static generate(Supplier)</code>, which calls the supplier for each element, and <code>startWith(List&lt;T&gt; front)</code>, which places the elements of a finite list in front of this one.', hints: ['generate: both recipes are one-liners; the tail is generate again.', 'startWith: empty front → this. Otherwise head = the first of front, tail = this.startWith(the rest of front).'], solution: J`static <T> Inf<T> generate(Supplier<? extends T> s) {
    return new Inf<T>(
        () -> Optional.<T>of(s.get()),
        () -> Inf.<T>generate(s));
}

Inf<T> startWith(List<T> front) {
    return front.isEmpty()
        ? this
        : new Inf<T>(
            () -> Optional.<T>of(front.get(0)),
            () -> this.startWith(front.stream().skip(1).toList()));
}` }
    ] },

    { title: 'Types that forbid: 2223S1 Q4(b) and the SQL question', mins: 65, stages: ['Exam application', 'Worked examples'], blocks: [
      { type: 'recall', day: 15, sec: 6, html: 'Give each stage its own type, offering only what is legal at that stage.' },
      { type: 'h', text: '2223S1 Q4(b): no "of" after creation' },
      { type: 'p', html: 'ImList is to be created with static <code>of</code> methods. But Java lets you call a static method through an object, so <code>ImList.&lt;Integer&gt;of(List.of(1, 2, 3)).of()</code> compiles, and silently gives an empty list. The task: make this a compile error, with no exceptions and no cyclic dependency. The paper\'s own hint: static methods of an <b>interface</b> cannot be called through an object.' },
      { type: 'steps', title: 'Solution', steps: [
        { html: 'So ImList becomes an interface, with the two static of methods, and with abstract instance methods for everything the list can do.' },
        { html: 'What do the of methods return? An object of a class that implements ImList. A separate named class would depend on ImList, and ImList on it: a cycle. An <b>anonymous class</b> inside of avoids that.', v: { post: 'System.out.println(IL.<Integer>of(List.of(1, 2, 3)) + " " + IL.<Integer>of() + " " + IL.<Integer>of(List.of(1, 2, 3)).reduce(x -> y -> x + y));', out: '[1, 2, 3] [] Optional[6]' }, code: J`interface IL<E> {
    static <E> IL<E> of() {
        return IL.<E>of(List.<E>of());
    }

    static <E> IL<E> of(List<? extends E> source) {
        List<E> elems = List.<E>copyOf(source);
        return new IL<E>() {
            @Override
            public Optional<E> reduce(Function<? super E, ? extends Function<? super E, ? extends E>> f) {
                return elems.stream().reduce((a, b) -> f.apply(a).apply(b));
            }

            @Override
            public String toString() {
                return elems.toString();
            }
        };
    }

    Optional<E> reduce(Function<? super E, ? extends Function<? super E, ? extends E>> f);
}` },
        { html: 'Notice the closure: the anonymous object captures <code>elems</code>. No field is needed.' },
        { html: 'Test: <code>IL.&lt;Integer&gt;of(List.of(1, 2, 3)).of()</code> → "illegal static interface method call". ✓', v: { pre: 'interface IL<E> { static <E> IL<E> of() { return new IL<E>() { }; } }', err: 'illegal static interface method call' }, code: 'IL.<Integer>of().of();' }
      ] },
      { type: 'h', text: '2425S2 Q16–19: SQL with streams (13 marks)' },
      { type: 'p', html: 'A database table is a <code>Stream&lt;T&gt;</code>, and an interface <code>DB</code> holds only static methods; <code>create()</code> gives an empty table. To write: <b>insert</b>(table, row); <b>select</b>(table, column) and select(table, column, condition); <b>update</b>(table, setter, condition); and an overloaded <b>update</b>(table, setter) after which <code>.where(condition)</code> can be chained. Never turn the stream into a list. Wildcards are not required.' },
      { type: 'steps', title: 'Types first, then one line each', steps: [
        { html: '<b>insert</b>: Stream&lt;T&gt;, T → Stream&lt;T&gt;. Joining two streams: concat.' },
        { html: '<b>select</b>, general: Stream&lt;T&gt;, T → R, T → boolean → Stream&lt;R&gt;. First the rows, then the column: filter before map, since the condition concerns the row. The simple version calls the general one with the condition that is always true.' },
        { html: '<b>update</b>: every row stays, but those that satisfy the condition are changed. So map, not filter: <code>x -&gt; cond.test(x) ? set.apply(x) : x</code>.' },
        { html: '<b>update … where</b>: the result of update(table, setter) must have a method where. A Stream has none, and we cannot add one. So: <b>a helper class</b> that remembers table and setter, and offers only <code>where</code>. This is the stage "update without a condition yet".', v: { use: ['book'], post: J`Stream<Book> t() { return DB.<Book>insert(DB.<Book>insert(DB.<Book>create(), new Book(1L, "Cat", "Seuss", 12.5)), new Book(2L, "Dog", "Lee", 8.0)); }
System.out.println(DB.<Book, String>select(t(), x -> x.title()).toList() + " " + DB.<Book, String>select(t(), x -> x.title(), x -> x.price() < 10).toList());
System.out.println(DB.<Book>update(t(), x -> new Book(x.isbn(), x.title().toUpperCase(), x.author(), x.price())).where(x -> x.price() > 10).map(x -> x.title()).toList());`, out: '[Cat, Dog] [Dog]\n[CAT, Dog]' }, code: J`interface DB<T> {
    static <T> Stream<T> create() {
        return Stream.<T>of();
    }

    static <T> Stream<T> insert(Stream<T> table, T row) {
        return Stream.<T>concat(table, Stream.<T>of(row));
    }

    static <T, R> Stream<R> select(Stream<T> table, Function<T, R> column, Predicate<T> cond) {
        return table.filter(cond).map(column);
    }

    static <T, R> Stream<R> select(Stream<T> table, Function<T, R> column) {
        return DB.<T, R>select(table, column, x -> true);
    }

    static <T> Stream<T> update(Stream<T> table, Function<T, T> set, Predicate<T> cond) {
        return table.map(x -> cond.test(x) ? set.apply(x) : x);
    }

    static <T> Update<T> update(Stream<T> table, Function<T, T> set) {
        return new Update<T>(table, set);
    }
}

class Update<T> {
    private final Stream<T> table;
    private final Function<T, T> set;

    Update(Stream<T> table, Function<T, T> set) {
        this.table = table;
        this.set = set;
    }

    Stream<T> where(Predicate<T> cond) {
        return this.table.map(x -> cond.test(x) ? this.set.apply(x) : x);
    }
}` },
        { html: '<b>Why does where not call DB.update?</b> It could, but then Update → DB and DB → Update: a cycle.' },
        { html: '13 marks for five one-line methods and one tiny class. What is being examined is the thinking about types.' }
      ] }
    ] },

    { title: 'Bags: 2425S2 Q20 and Q22', mins: 45, stages: ['Exam application', 'Independent practice'], blocks: [
      { type: 'p', html: 'You wrote <code>choose</code> (Q21) on Day 20. The two questions around it, 4 marks each, allow a single stream pipeline per method and no loops. <code>record Bag&lt;T&gt;(T t, int u) {}</code>, <code>record Pair&lt;T, U&gt;(T t, U u) {}</code>.' },
      { type: 'exercise', id: 'd26v2-e5', level: 4, kind: 'Exam transfer', concept: 'streams', v: { use: ['bag'], post: 'System.out.println(repack(List.of(new Bag<String>("red", 5), new Bag<String>("blue", 3), new Bag<String>("red", 2))))', out: '[Bag[t=red, u=7], Bag[t=blue, u=3]]' }, title: 'repack (after Q20)', prompt: '<code>&lt;T&gt; List&lt;Bag&lt;T&gt;&gt; repack(List&lt;Bag&lt;T&gt;&gt; bags)</code>: bags with the same contents become one, in the order in which the contents first appear. [red 5, blue 3, red 2] → [red 7, blue 3].', hints: ['Which different things are there? Stream has <code>distinct()</code>, which keeps the first of equal elements.', 'For each such thing: how many in total? A second look at the list, inside the lambda.'], solution: J`<T> List<Bag<T>> repack(List<Bag<T>> bags) {
    return bags.stream()
        .map(b -> b.t())
        .distinct()
        .map(t -> new Bag<T>(t, bags.stream()
            .filter(b -> b.t().equals(t))
            .mapToInt(b -> b.u())
            .sum()))
        .toList();
}`, explain: 'Compare contents with equals, not ==. An alternative reduces into a list of bags with a three-argument reduce, which is longer.' },
      { type: 'exercise', id: 'd26v2-e6', level: 4, kind: 'Exam transfer', concept: 'streams', v: { use: ['bag', 'choose'], post: 'repeat(List.of(new Bag<String>("red", 2), new Bag<String>("blue", 1)), x -> System.out.println(x))', out: 'red chosen with [Bag[t=red, u=1], Bag[t=blue, u=1]] left\nred chosen with [Bag[t=blue, u=1]] left\nblue chosen with none left' }, title: 'repeat (after Q22)', prompt: 'Write <code>repeat(bags, consumer)</code>: choose again and again until nothing is left, giving the consumer a line each time: <code>red chosen with [Bag[t=red, u=1], Bag[t=blue, u=1]] left</code>, and at the end <code>… chosen with none left</code>. The paper provides the beginning: <code>Stream.iterate(choose(list), lst -&gt; lst.isPresent(), …</code>. Write the header too.', hints: ['Each element of the stream is an Optional&lt;Pair&lt;T, List&lt;Bag&lt;T&gt;&gt;&gt;&gt;: the item and the bags that are left. State in the element (Day 10).', 'Next element: choose from the bags that are left. choose returns an Optional: flatMap.', 'Then forEach, with ifPresent inside.'], solution: J`<T> void repeat(List<Bag<T>> list, Consumer<String> consumer) {
    Stream.iterate(choose(list),
            opt -> opt.isPresent(),
            opt -> opt.flatMap(p -> choose(p.u())))
        .forEach(opt -> opt.ifPresent(p -> consumer.accept(
            p.t() + " chosen with "
                + (p.u().isEmpty() ? "none" : "" + p.u()) + " left")));
}`, explain: 'Here isPresent serves as the stopping condition and was given by the paper itself. Everything else stays inside the Optional.' }
    ] },

    { title: 'Everything on one page', mins: 30, stages: ['Consolidation'], blocks: [
      { type: 'h', text: 'Recognition table: from wording to technique' },
      { type: 'table', head: ['The question says…', 'Think of…', 'Day'], rows: [
        ['"may not exist", "if any", "empty if none"', 'Optional; findFirst; one-argument reduce', '10, 20'],
        ['"for each … for each …"', 'flatMap', '10'],
        ['"repeat until nothing is left"', 'iterate, with the whole state in the element', '10, 26'],
        ['"adjacent", "every second", "at position"', 'stream the indexes', '9'],
        ['"different kinds of …"', 'interface + classes, no instanceof', '14'],
        ['"adding a new kind must not change …"', 'polymorphism', '14'],
        ['"must not compile"', 'a type per stage; private; static in an interface', '15, 26'],
        ['"as general as possible"', 'PECS', '17'],
        ['"returns the item and the rest"', 'Pair', '18, 20'],
        ['"collect now, run later"', 'compose functions or commands; Supplier', '18, 22'],
        ['"only when needed", "on demand"', 'Supplier', '21'],
        ['"only once"', 'Lazy with a cache', '21'],
        ['"without side effects", "accumulate messages"', 'Log', '23'],
        ['"should not crash"', 'Try or Optional', '23'],
        ['"does it obey the laws?"', 'try the borders between states', '23'],
        ['"in parallel, with the same result"', 'identity, associativity; a pair with extra information', '24'],
        ['"at the same time", "in the least time"', 'CompletableFuture; draw the graph', '25'],
        ['"only recursion"', 'base case + smaller case; Nil and Cons', '5, 26']
      ] },
      { type: 'mcq', id: 'd26v2-m1', concept: 'strategy', q: '"Write a method that removes the largest element from a list, returning that element and the remaining list." What is the best return type?', options: ['<code>T</code>', '<code>List&lt;T&gt;</code>', '<code>Pair&lt;T, List&lt;T&gt;&gt;</code>', '<code>Optional&lt;Pair&lt;T, List&lt;T&gt;&gt;&gt;</code>'], answer: 3, explain: 'Two results: a Pair. The list might be empty: an Optional around both.' },
      { type: 'mcq', id: 'd26v2-m2', concept: 'strategy', q: '"Each discount can be a percentage, a fixed amount, or a combination of other discounts applied one after another." The core of the design is:', options: ['a class Discount with a type field', 'an interface Discount with <code>double apply(double price)</code>, one of whose implementations holds a List&lt;Discount&gt;', 'three overloaded methods apply', 'an abstract class with three boolean flags'], answer: 1, explain: 'A composite. The combination applies its parts in order: a reduce over the list.' },
      { type: 'mcq', id: 'd26v2-m3', concept: 'strategy', v: { use: ['lst'], code: 'System.out.println(Lst.<Integer>empty().push(1).push(2).fold("", (x, acc) -> x + acc));', out: '21' }, q: 'For the list 2:1:. (2 at the front), what is <code>fold("", (x, acc) -&gt; x + acc)</code>?', options: ['"12"', '"21"', '3', '"."'], answer: 1, explain: '2 + (1 + ""): "21".' },
      { type: 'checklist', id: 'd26v2-mastery', title: 'Mastery checkpoint', items: ['I wrote a composite of my own, with a base case and a combining case', 'I wrote Nil and Cons with size, map and fold from memory', 'I can explain why iterate in Inf does not run for ever', 'I solved update … where with a helper class', 'I covered the right-hand columns of the recognition table and named at least 14 of 18 techniques'] },
      { type: 'p', html: 'New material ends here. Next: <a href="#/day/27">Day 27: your first full paper</a>.' }
    ] }
  ]
}); })();
