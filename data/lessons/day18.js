(() => { const J = String.raw;
const PQ = J`class PQ<E> {
    private final PriorityQueue<E> pq;

    private PQ(Collection<? extends E> source, Comparator<? super E> cmp) {
        this.pq = new PriorityQueue<E>(cmp);
        this.pq.addAll(source);
    }

    private PQ(PriorityQueue<E> other) {
        this.pq = new PriorityQueue<E>(other);
    }

    static <E extends Comparable<? super E>> PQ<E> of() {
        return PQ.<E>of(List.<E>of());
    }

    static <E extends Comparable<? super E>> PQ<E> of(Collection<? extends E> source) {
        return new PQ<E>(source, (x, y) -> x.compareTo(y));
    }

    static <E> PQ<E> of(Comparator<? super E> cmp) {
        return new PQ<E>(List.<E>of(), cmp);
    }

    static <E> PQ<E> of(Collection<? extends E> source, Comparator<? super E> cmp) {
        return new PQ<E>(source, cmp);
    }

    PQ<E> add(E elem) {
        PQ<E> copy = new PQ<E>(this.pq);
        copy.pq.add(elem);
        return copy;
    }

    Pair<Optional<E>, PQ<E>> poll() {
        PQ<E> copy = new PQ<E>(this.pq);
        E elem = copy.pq.poll();
        return new Pair<Optional<E>, PQ<E>>(Optional.ofNullable(elem), copy);
    }

    boolean isEmpty() {
        return this.pq.isEmpty();
    }

    @Override
    public String toString() {
        return this.pq.toString();
    }
}`;
const SH = J`abstract class Shape implements Comparable<Shape> {
    abstract double getArea();
    @Override
    public int compareTo(Shape other) { return Double.compare(this.getArea(), other.getArea()); }
}
class Circle extends Shape { private final double r; Circle(double r) { this.r = r; } double getArea() { return Math.PI * r * r; } public String toString() { return "Circle " + r; } }
class Rectangle extends Shape { private final double w; private final double h; Rectangle(double w, double h) { this.w = w; this.h = h; } double getArea() { return w * h; } public String toString() { return "Rectangle " + w + " x " + h; } }`;
const CMD = J`abstract class Command<T> {
    abstract T execute(T receiver);

    Command<T> then(Command<T> next) {
        Command<T> first = this;
        return new Command<T>() {
            @Override
            T execute(T receiver) {
                return next.execute(first.execute(receiver));
            }
        };
    }
}`;
registerLesson(18, {
  lib: { rec: 'record Pair<T, U>(T t, U u) {}', pq: PQ, sh: SH, cmd: CMD },
  sections: [
    { title: 'Priority queues, and what is wrong with Java\'s', mins: 35, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'recall', day: 8, sec: 2, html: 'An immutable object never changes; "changing" methods return a new object. Today you apply that to a whole data structure.' },
      { type: 'p', html: 'A <b>queue</b> serves its elements in order of arrival. A <b>priority queue</b> serves the <i>most important</i> one first, whenever it arrived. Think of a hospital emergency department: the next patient is the most urgent, not the earliest.' },
      { type: 'p', html: 'The course uses one in its project: events (arrivals, services, departures) are put into a priority queue ordered by time, and the simulation repeatedly takes out the earliest one. New events can be added at any time and still come out in the right place.' },
      { type: 'table', head: ['Operation', 'Meaning'], rows: [
        ['<code>add(e)</code>', 'put an element in'],
        ['<code>poll()</code>', 'take out the element of highest priority (the smallest in the chosen order)'],
        ['<code>isEmpty()</code>, <code>size()</code>', 'as usual']
      ] },
      { type: 'p', html: 'Java has a class for this, <code>PriorityQueue&lt;E&gt;</code>:' },
      { type: 'code', lang: 'jshell', code: J`jshell> PriorityQueue<Integer> q = new PriorityQueue<Integer>()
q ==> []
jshell> q.add(5)
$.. ==> true
jshell> q.add(2)
$.. ==> true
jshell> q.poll()
$.. ==> 2
jshell> q
q ==> [5]
jshell> q.poll()
$.. ==> 5
jshell> q.poll()
$.. ==> null`, caption: 'Spot two things that break CS2030\'s rules' },
      { type: 'list', ordered: true, items: [
        '<b>It is mutable.</b> <code>q.poll()</code>, typed three times, gave three different answers. Two variables pointing at the same queue would interfere with each other (Day 7).',
        '<b>It uses null</b> to say "empty". You met the proper answer on Day 10: an Optional.'
      ] },
      { type: 'p', html: 'We will not write a priority queue from scratch; the efficient algorithm inside Java\'s class is taught in another module. Instead we will <b>wrap</b> Java\'s class in an immutable one of our own.' },
      { type: 'note', kind: 'warn', html: '<b>Printing order is not polling order.</b> A PriorityQueue keeps its smallest element at the front, but the rest are only partly ordered. <code>new PriorityQueue&lt;Integer&gt;(List.of(5, 4, 3, 2, 1))</code> prints <code>[1, 2, 3, 5, 4]</code>. Your Lab 3 slides warn about this. Only repeated polling gives sorted order.' }
    ] },

    { title: 'The delegation pattern', mins: 50, stages: ['Technical', 'Execution walkthrough', 'Worked examples'], blocks: [
      { type: 'p', html: '<g>delegation pattern</g>: our class <i>has a</i> Java PriorityQueue as a private field and passes the real work to it. It is like a manager who takes every order personally but gives the job to a specialist in a back room. Clients deal only with the manager. The specialist may be messy (mutable) as long as nobody outside can reach the back room.' },
      { type: 'p', html: 'As in Lecture 6, begin with Integers only.' },
      { type: 'explain', title: 'Immutable PQ of Integers', v: { post: 'PQ a = new PQ(List.of(3, 1)); PQ b = a.add(2); System.out.println(a.size() + " " + b.size());', out: '2 3' }, code: J`class PQ {
    private final PriorityQueue<Integer> pq;

    PQ() {
        this.pq = new PriorityQueue<Integer>();
    }

    PQ(Collection<Integer> source) {
        this.pq = new PriorityQueue<Integer>(source);
    }

    PQ add(Integer elem) {
        PQ copy = new PQ(this.pq);
        copy.pq.add(elem);
        return copy;
    }

    int size() {
        return this.pq.size();
    }

    boolean isEmpty() {
        return this.pq.isEmpty();
    }

    @Override
    public String toString() {
        return this.pq.toString();
    }
}`, notes: {
        '2': 'The delegate. <code>final</code> stops the field from pointing to another queue, but does <b>not</b> stop the queue itself from changing. What protects us is <code>private</code>, plus our own discipline: never change <code>this.pq</code> after construction.',
        '8-10': '<code>Collection&lt;Integer&gt;</code> is an interface that List and PriorityQueue both implement, so this constructor accepts either. It makes a <b>new</b> PriorityQueue holding the same elements. It must copy: if we stored the caller\'s own collection, the caller could change it behind our back.',
        '13': '<b>Copy first.</b> <code>this.pq</code> is a Collection, so it can be passed to the constructor above. copy is a separate PQ with a separate PriorityQueue inside.',
        '14': '<b>Change only the copy.</b> We can write <code>copy.pq</code> although pq is private, since we are inside class PQ (Day 11). This is mutation, but of an object that nobody else has seen yet, so nobody can be surprised.',
        '15': '<b>Return the copy.</b> From now on nobody will change it.',
        '18-24': 'Methods that only read simply delegate.'
      } },
      { type: 'trace', title: 'Copy, change the copy, return the copy', v: false, code: J`PQ a = new PQ(List.of(3, 1));
PQ b = a.add(2);
//   in add:  PQ copy = new PQ(this.pq);
//            copy.pq.add(elem);
//            return copy;`, steps: [
        { line: 1, note: 'A PQ object #1 with its private delegate Q1.', vars: { caller: [['a', '→ #1']] }, heap: [['#1', 'PQ, pq → Q1'], ['Q1', 'PriorityQueue {1, 3}']] },
        { line: 3, note: 'Inside a.add(2): a new PQ object #2 with its own new delegate Q2, filled with the elements of Q1.', vars: { caller: [['a', '→ #1']], add: [['this', '→ #1'], ['elem', '2'], ['copy', '→ #2']] }, heap: [['#1', 'PQ, pq → Q1'], ['Q1', 'PriorityQueue {1, 3}'], ['#2', 'PQ, pq → Q2'], ['Q2', 'PriorityQueue {1, 3}']] },
        { line: 4, note: 'Only Q2 is changed.', vars: { caller: [['a', '→ #1']], add: [['this', '→ #1'], ['elem', '2'], ['copy', '→ #2']] }, heap: [['#1', 'PQ, pq → Q1'], ['Q1', 'PriorityQueue {1, 3}'], ['#2', 'PQ, pq → Q2'], ['Q2', 'PriorityQueue {1, 2, 3}']] },
        { line: 2, note: 'b receives #2. a and its delegate are exactly as before.', vars: { caller: [['a', '→ #1'], ['b', '→ #2']] }, heap: [['#1', 'PQ, pq → Q1'], ['Q1', 'PriorityQueue {1, 3}'], ['#2', 'PQ, pq → Q2'], ['Q2', 'PriorityQueue {1, 2, 3}']] }
      ] },
      { type: 'p', html: 'The three-line shape <b>copy, change the copy, return the copy</b> works for wrapping any mutable class. The course\'s own ImList is written in this way around an ArrayList.' },
      { type: 'h', text: 'poll has two results' },
      { type: 'p', html: 'With a mutable queue, <code>poll()</code> returns the element and the queue shrinks. An immutable queue cannot shrink; it must return a smaller queue. But the caller also wants the element. <b>Two results: return a pair.</b>' },
      { type: 'code', v: false, code: J`Pair<Optional<Integer>, PQ> poll() {
    PQ copy = new PQ(this.pq);
    Integer elem = copy.pq.poll();                  // null if the queue was empty
    return new Pair<Optional<Integer>, PQ>(Optional.ofNullable(elem), copy);
}` },
      { type: 'p', html: '<code>Optional.ofNullable(x)</code> gives an empty Optional if x is null, and an Optional holding x otherwise. It is the right tool at the border where Java library code hands you a possible null: convert at once, and let no null travel further.' },
      { type: 'p', html: 'Callers unpack the pair: <code>q.poll().t()</code> is the element (perhaps), <code>q.poll().u()</code> is the rest of the queue. This "result plus next state" pattern is how <i>every</i> immutable structure handles removal, and 2425S2 Q21 asks for precisely it.' },
      { type: 'mcq', id: 'd18v2-m1', concept: 'design', q: 'A student writes <code>PQ add(Integer e) { this.pq.add(e); return this; }</code>. It passes a test that chains <code>.add(1).add(2)</code>. What is wrong?', options: ['Nothing', 'It changes the existing object, so any other variable holding this PQ changes too', 'add must be static', 'this cannot be returned'], answer: 1, explain: 'It breaks immutability. A test that keeps the old PQ and checks it afterwards would expose it.' }
    ] },

    { title: 'From Integers to any type: PQ<E>', mins: 45, stages: ['Syntax breakdown', 'Worked examples'], blocks: [
      { type: 'recall', day: 16, sec: 1, html: 'A generic class has a blank for a type: <code>class Box&lt;T&gt;</code>.' },
      { type: 'steps', title: 'Generalise step by step', intro: 'Follow Lecture 6. Each step repairs a problem found in the one before.', steps: [
        { html: '<b>Replace Integer by E</b> throughout, and add &lt;E&gt; to the class name and to every use of the type PQ. (In a generic class, writing plain <code>PQ</code> as a type is a common slip: the compiler then forgets the element type.)', code: J`record Pair<T, U>(T t, U u) {}

class PQ<E> {
    private final PriorityQueue<E> pq;

    PQ() { this.pq = new PriorityQueue<E>(); }

    PQ(Collection<E> source) { this.pq = new PriorityQueue<E>(source); }

    PQ<E> add(E elem) {
        PQ<E> copy = new PQ<E>(this.pq);
        copy.pq.add(elem);
        return copy;
    }

    Pair<Optional<E>, PQ<E>> poll() {
        PQ<E> copy = new PQ<E>(this.pq);
        E elem = copy.pq.poll();
        return new Pair<Optional<E>, PQ<E>>(Optional.ofNullable(elem), copy);
    }
}` },
        { html: '<b>Problem 1.</b> With a class A that has no ordering, <code>new PQ&lt;A&gt;().add(new A())</code> compiles and then crashes: <code>ClassCastException: class A cannot be cast to class java.lang.Comparable</code>. A mistake the compiler could have caught is found at runtime.' },
        { html: '<b>Fix 1: bound the parameter.</b> <code>class PQ&lt;E extends Comparable&lt;E&gt;&gt;</code>. Now <code>PQ&lt;A&gt;</code> is rejected: "type argument A is not within bounds of type-variable E".' },
        { html: '<b>Problem 2.</b> Shapes are ordered by area: <code>abstract class Shape implements Comparable&lt;Shape&gt;</code>. <code>PQ&lt;Shape&gt;</code> works. <code>PQ&lt;Circle&gt;</code> is rejected, because Circle is Comparable&lt;<i>Shape</i>&gt;, not Comparable&lt;Circle&gt;. This is yesterday\'s oranges and fruit.' },
        { html: '<b>Fix 2:</b> <code>class PQ&lt;E extends Comparable&lt;<b>? super E</b>&gt;&gt;</code>. compareTo consumes an E, so super.' },
        { html: '<b>Problem 3.</b> <code>new PQ&lt;Shape&gt;(listOfCircles)</code> is rejected, by invariance. Yet every circle is a shape, and the constructor only <i>reads</i> the source.' },
        { html: '<b>Fix 3:</b> <code>PQ(Collection&lt;<b>? extends E</b>&gt; source)</code>. Producer, so extends.' }
      ] },
      { type: 'predict', id: 'd18v2-p1', concept: 'generics', v: { use: ['rec', 'pq', 'sh'] }, rows: 3, q: 'Shapes are ordered by area. What is printed? (PQ.of(…) creates the queue; section 4 explains it.)', code: J`PQ<Shape> q = PQ.<Shape>of(List.<Shape>of(new Rectangle(2, 3), new Circle(1)));
System.out.println(q.poll().t());
System.out.println(q.poll().u().poll().t());
System.out.println(q.poll().u().poll().u().poll().t());`, answer: 'Optional[Circle 1.0]\nOptional[Rectangle 2.0 x 3.0]\nOptional.empty', explain: 'Areas 3.14 and 6: the circle first. q itself never changes, so each line starts again from the full queue and polls once, twice, three times.' },
      { type: 'h', text: 'Emptying a queue with a stream' },
      { type: 'code', v: { use: ['rec', 'pq', 'sh'], pre: 'PQ<Shape> q = PQ.<Shape>of(List.<Shape>of(new Rectangle(2, 3), new Circle(1), new Rectangle(1, 1)));', out: 'Rectangle 1.0 x 1.0\nCircle 1.0\nRectangle 2.0 x 3.0' }, code: J`Stream.iterate(q, x -> !x.isEmpty(), x -> x.poll().u())
    .forEach(x -> x.poll().t().ifPresent(s -> System.out.println(s)));` },
      { type: 'p', html: 'Start with the full queue; while it is not empty; next = the rest after polling. Each stream element is a whole queue, one element shorter each time, and from each we print the front. This is the "state in the element" technique again (Day 10), and it is a sorting algorithm in two lines.' }
    ] },

    { title: 'Comparators and factory methods', mins: 45, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'What if you want shapes ordered differently today, by the length of their description, or if the elements have no natural order at all? Then the user should supply a <g>Comparator</g>. Java\'s PriorityQueue has a constructor for that: <code>new PriorityQueue&lt;E&gt;(cmp)</code>. A comparator consumes Es, so ours takes <code>Comparator&lt;? super E&gt;</code>.' },
      { type: 'p', html: 'But now the bound on the class is in the way. A class with no natural order <i>plus</i> a comparator should be acceptable, yet <code>PQ&lt;E extends Comparable&lt;…&gt;&gt;</code> refuses it. The requirement "E must be comparable" belongs only to <b>some ways of creating</b> a PQ, not to the class.' },
      { type: 'p', html: 'Lecture 6\'s solution: make the constructors private and offer generic <g t="factory method">factory methods</g>. Each factory method states its own requirement.' },
      { type: 'explain', title: 'The finished PQ<E>', v: { use: ['rec', 'sh'], post: J`System.out.println(PQ.<Integer>of(List.of(3, 1, 2)).poll().t() + " " + PQ.<Integer>of(List.of(3, 1, 2), (x, y) -> y - x).add(9).poll().t());
Comparator<Object> byLen = (x, y) -> x.toString().length() - y.toString().length();
System.out.println(PQ.<Shape>of(List.<Circle>of(new Circle(100), new Circle(2)), byLen).poll().t() + " " + PQ.<Circle>of().add(new Circle(1)).isEmpty());`, out: 'Optional[1] Optional[9]\nOptional[Circle 2.0] false' }, code: PQ, notes: {
        '1': 'No bound on E any more. Comparable is demanded only where it is needed.',
        '4-7': 'Private: create a queue with a given order, then add everything from the source.',
        '9-11': 'Private: copy an existing queue. The copy keeps <b>the same comparator</b>: Java\'s PriorityQueue constructor does so when given a PriorityQueue. add and poll rely on this. If the copy went back to natural order, a queue with a custom comparator would lose it after the first add.',
        '13': 'A generic static method. The class\'s E belongs to objects and does not exist in a static context, so the method declares <b>its own</b> &lt;E&gt;, here with the bound "comparable, perhaps through a supertype". It happens to have the same letter as the class\'s, but it is a separate blank.',
        '17-19': 'Natural order is turned into a comparator by a lambda. Here compareTo is guaranteed to exist, thanks to the bound.',
        '21-27': 'With an explicit comparator, E needs no bound.',
        '35-39': 'poll: copy, take from the copy, return both results. The null of the library is converted immediately.'
      } },
      { type: 'code', lang: 'jshell', v: { use: ['rec', 'pq'] }, code: J`jshell> PQ.<Integer>of(List.of(3, 1, 2)).poll()
$.. ==> Pair[t=Optional[1], u=[2, 3]]
jshell> PQ.<Integer>of(List.of(3, 1, 2), (x, y) -> y - x).poll()
$.. ==> Pair[t=Optional[3], u=[2, 1]]
jshell> PQ.<String>of().add("one").add("two").poll().t()
$.. ==> Optional[one]` },
      { type: 'exercise', id: 'd18v2-e1', level: 3, kind: 'Prediction', concept: 'generics', v: { use: ['rec', 'pq', 'sh'], code: J`class A {}
PQ<A> a = PQ.<A>of((x, y) -> 0);
PQ<Circle> c = PQ.<Circle>of(List.<Circle>of(new Circle(1)));
PQ<Shape> d = PQ.<Shape>of(List.<Circle>of(new Circle(1)));
Comparator<Object> any = (x, y) -> 0;
PQ<Circle> f = PQ.<Circle>of(any);`, ok: true }, title: 'Which calls compile?', prompt: 'A is an empty class with no ordering. Judge and explain:<br>(a) <code>PQ.&lt;A&gt;of()</code><br>(b) <code>PQ.&lt;A&gt;of((x, y) -&gt; 0)</code><br>(c) <code>PQ.&lt;Circle&gt;of(List.&lt;Circle&gt;of(new Circle(1)))</code><br>(d) <code>PQ.&lt;Shape&gt;of(List.&lt;Circle&gt;of(new Circle(1)))</code><br>(e) <code>PQ.&lt;Circle&gt;of(List.&lt;Shape&gt;of(new Circle(1)))</code><br>(f) <code>PQ.&lt;Circle&gt;of(any)</code>, where <code>Comparator&lt;Object&gt; any</code>', hints: ['Match each call to a factory method, then check its bound and its wildcards.'], solution: '(a) error: of() demands E extends Comparable<? super E>; A is not\n(b) ok: the comparator version has no bound\n(c) ok: Circle <: Shape <: Comparable<Shape>, and Shape is a supertype of Circle\n(d) ok: List<Circle> fits Collection<? extends Shape>\n(e) error: List<Shape> does not fit Collection<? extends Circle>\n(f) ok: Comparator<Object> fits Comparator<? super Circle>', solLang: 'text' },
      { type: 'mcq', id: 'd18v2-m2', concept: 'generics', v: { code: 'class K<E> { static E make() { return null; } }', err: 'non-static type variable E cannot be referenced from a static context' }, q: 'Why does <code>class K&lt;E&gt; { static E make() { … } }</code> not compile?', options: ['static methods cannot be generic', 'The class\'s E is fixed per object, and a static method has no object; it must declare its own &lt;E&gt;', 'E must be bounded', 'make must take a parameter'], answer: 1, explain: 'Write <code>static &lt;E&gt; E make()</code>. It is the same reason a static method cannot use this (Day 11).' }
    ] },

    { title: 'Exam application: the Invoker (completing 2223S2 Q3–Q4)', mins: 55, stages: ['Exam application', 'Worked examples'], blocks: [
      { type: 'recall', day: 16, sec: 6, html: 'You wrote <code>abstract class Command&lt;T&gt;</code> with <code>abstract T execute(T receiver)</code>, and a command that adds to an Integer.' },
      { type: 'p', html: 'Question 4(a) of 2223S2 (4 marks), in our own words: write a generic class <code>Invoker&lt;T&gt;</code> that <b>collects</b> commands and runs none of them. <code>addCommand(command)</code> returns a new Invoker. <code>executeCommand()</code> returns an <code>Optional&lt;Command&lt;T&gt;&gt;</code>: <b>one single command</b> that does the work of all the collected ones in order, or an empty Optional if there are none. It must be one return statement with a stream. The hint: "include another method in the Command abstract class".' },
      { type: 'steps', title: 'Work it out', steps: [
        { html: '<b>Types first.</b> A stream of commands must become an Optional&lt;Command&lt;T&gt;&gt;, empty if there are none. Which terminal operation squashes a stream into one value of the same type, as an Optional? The <b>one-argument reduce</b> (Day 10).' },
        { html: 'reduce needs a way to combine <b>two commands into one</b>: (Command, Command) → Command. That is the hinted extra method. Call it <code>then</code>: <code>a.then(b)</code> is the command "do a, and after that b".' },
        { html: '<b>Write then.</b> It must return a new Command, whose execute runs the first command on the receiver and the second on the result: <code>next.execute(first.execute(receiver))</code>.' },
        { html: 'Command is an abstract class, so we create one on the spot with an anonymous class:', v: { post: J`Command<Integer> add3 = new Command<Integer>() { Integer execute(Integer x) { return x + 3; } };
Command<Integer> dbl = new Command<Integer>() { Integer execute(Integer x) { return x * 2; } };
System.out.println(add3.then(dbl).execute(5) + " " + dbl.then(add3).execute(5));`, out: '16 13' }, code: CMD },
        { html: '<b>Why the variable first?</b> Inside the anonymous class, <code>this</code> means the <i>new</i> command, not the original. <code>this.execute(receiver)</code> there would call itself for ever. Saving the outer object in a variable beforehand avoids the confusion. Day 22 shows the alternative, <code>Command.this</code>.' },
        { html: '<b>Now the Invoker</b> is almost nothing:', v: { use: ['ImList', 'cmd'], post: J`class Add extends Command<Integer> { private final int k; Add(int k) { this.k = k; } @Override Integer execute(Integer x) { System.out.println("add " + k); return x + k; } }
Invoker<Integer> inv = new Invoker<Integer>().addCommand(new Add(1)).addCommand(new Add(10));
System.out.println("collected");
Optional<Command<Integer>> all = inv.executeCommand();
System.out.println("combined");
System.out.println(all.map(c -> c.execute(5)));
System.out.println(new Invoker<Integer>().executeCommand());`, out: 'collected\ncombined\nadd 1\nadd 10\nOptional[16]\nOptional.empty' }, code: J`class Invoker<T> {
    private final ImList<Command<T>> commands;

    Invoker() {
        this(new ImList<Command<T>>());
    }

    private Invoker(ImList<Command<T>> commands) {
        this.commands = commands;
    }

    Invoker<T> addCommand(Command<T> command) {
        return new Invoker<T>(this.commands.add(command));
    }

    Optional<Command<T>> executeCommand() {
        return this.commands.stream().reduce((a, b) -> a.then(b));
    }
}` },
        { html: '<b>Is it lazy, as the question demands?</b> Yes. Nothing is printed while collecting or combining. reduce only builds bigger commands; work happens when the client finally calls execute on the result.' }
      ] },
      { type: 'p', html: 'Notice the size of the answer. The four marks are for seeing that reduce wants a (Command, Command) → Command function. The habit of <b>writing down the types first</b> found it.' },
      { type: 'exercise', id: 'd18v2-e2', level: 4, kind: 'Exam transfer', concept: 'design', v: { use: ['ImList', 'cmd'], pre: J`class Invoker<T> { private final ImList<Command<T>> commands; Invoker() { this(new ImList<Command<T>>()); } private Invoker(ImList<Command<T>> c) { commands = c; } Invoker<T> addCommand(Command<T> c) { return new Invoker<T>(commands.add(c)); } Optional<Command<T>> executeCommand() { return commands.stream().reduce((a, b) -> a.then(b)); } }`, post: 'run(List.of("deposit 50", "withdraw 20", "fly", "deposit 5"), 100)', out: 'deposited 50\nwithdrew 20\ninvalid command: fly\ndeposited 5' }, title: 'A whole bank program (after 2223S2 Q3–Q4)', prompt: 'The receiver is an account balance, an Integer. Using Command and Invoker: write <code>Deposit</code> and <code>Withdraw</code> (each created with an amount, printing <code>deposited 50</code> / <code>withdrew 20</code>), a method <code>Command&lt;Integer&gt; parse(String line)</code> (lines such as "deposit 50"; anything else prints <code>invalid command: …</code> and changes nothing), and <code>Integer run(List&lt;String&gt; lines, Integer start)</code>, which collects all commands in an Invoker and only then executes them, returning the final balance.', hints: ['<code>line.split(" ")</code> gives an array of words: w[0], w[1]; <code>Integer.parseInt("50")</code> gives 50.', 'Collecting: you may use a for loop with <code>invoker = invoker.addCommand(parse(line))</code>, as the paper\'s main method does.', 'At the end: executeCommand gives an Optional; map it to the result and use orElse(start).'], solution: J`class Deposit extends Command<Integer> {
    private final int amount;
    Deposit(int amount) { this.amount = amount; }
    @Override
    Integer execute(Integer balance) {
        System.out.println("deposited " + this.amount);
        return balance + this.amount;
    }
}

class Withdraw extends Command<Integer> {
    private final int amount;
    Withdraw(int amount) { this.amount = amount; }
    @Override
    Integer execute(Integer balance) {
        System.out.println("withdrew " + this.amount);
        return balance - this.amount;
    }
}

Command<Integer> parse(String line) {
    String[] w = line.split(" ");
    if (w[0].equals("deposit")) {
        return new Deposit(Integer.parseInt(w[1]));
    } else if (w[0].equals("withdraw")) {
        return new Withdraw(Integer.parseInt(w[1]));
    } else {
        return new Command<Integer>() {
            @Override
            Integer execute(Integer balance) {
                System.out.println("invalid command: " + line);
                return balance;
            }
        };
    }
}

Integer run(List<String> lines, Integer start) {
    Invoker<Integer> invoker = new Invoker<Integer>();
    for (String line : lines) {
        invoker = invoker.addCommand(parse(line));
    }
    return invoker.executeCommand().map(c -> c.execute(start)).orElse(start);
}`, explain: 'An if-chain is acceptable in parse: text from outside must be examined <i>once</i> to decide which object to create. After that, polymorphism takes over and nobody asks again.' }
    ] },

    { title: 'Practice set', mins: 50, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd18v2-e3', level: 3, kind: 'Implementation', concept: 'design', v: { use: ['rec'], post: 'Stack<Integer> s = Stack.<Integer>of().push(1).push(2); System.out.println(s + " " + s.pop() + " " + s + " " + Stack.<String>of().pop());', out: '[1, 2] Pair[t=Optional[2], u=[1]] [1, 2] Pair[t=Optional.empty, u=[]]' }, title: 'An immutable stack', prompt: 'A stack returns the <i>latest</i> element first. Write an immutable generic <code>Stack&lt;E&gt;</code> by delegating to an <code>ArrayList&lt;E&gt;</code>: factory <code>of()</code>, <code>push(E)</code>, and <code>pop()</code> returning a Pair of Optional and the rest. toString shows the list.', hints: ['Copy, change the copy, return the copy.', 'For pop on an empty stack, nothing should be removed.', '<code>list.remove(list.size() - 1)</code> removes and returns the last element.'], solution: J`class Stack<E> {
    private final ArrayList<E> elems;

    private Stack(Collection<? extends E> source) {
        this.elems = new ArrayList<E>(source);
    }

    static <E> Stack<E> of() {
        return new Stack<E>(List.<E>of());
    }

    Stack<E> push(E elem) {
        Stack<E> copy = new Stack<E>(this.elems);
        copy.elems.add(elem);
        return copy;
    }

    Pair<Optional<E>, Stack<E>> pop() {
        if (this.elems.isEmpty()) {
            return new Pair<Optional<E>, Stack<E>>(Optional.<E>empty(), this);
        }
        Stack<E> copy = new Stack<E>(this.elems);
        E last = copy.elems.remove(copy.elems.size() - 1);
        return new Pair<Optional<E>, Stack<E>>(Optional.<E>of(last), copy);
    }

    @Override
    public String toString() {
        return this.elems.toString();
    }
}`, explain: 'Returning <code>this</code> from an immutable object is safe: sharing cannot hurt.' },
      { type: 'exercise', id: 'd18v2-e4', level: 3, kind: 'Implementation', concept: 'generics', v: { use: ['rec', 'pq'], post: J`System.out.println(sorted(List.of(4, 1, 3), (a, b) -> a - b) + " " + sorted(List.of("ccc", "a", "bb"), (a, b) -> b.length() - a.length()));
System.out.println(smallest(List.of(9, 4, 7, 1), 2));`, out: '[1, 3, 4] [ccc, bb, a]\n[1, 4]' }, title: 'Sorting and the k smallest', prompt: 'Using PQ and Stream.iterate: (1) <code>sorted(list, comparator)</code> returns a sorted list; (2) <code>smallest(list, k)</code> returns the k smallest elements in natural order. Give both general signatures.', hints: ['Iterate over the shrinking queues, then turn each queue into its front element.', 'An Optional can be turned into a stream of zero or one elements with <code>.stream()</code>, so flatMap(q -&gt; q.poll().t().stream()) unwraps it.'], solution: J`<T> List<T> sorted(List<? extends T> xs, Comparator<? super T> cmp) {
    return Stream.iterate(PQ.<T>of(xs, cmp), q -> !q.isEmpty(), q -> q.poll().u())
        .flatMap(q -> q.poll().t().stream())
        .toList();
}

<T extends Comparable<? super T>> List<T> smallest(List<? extends T> xs, int k) {
    return Stream.iterate(PQ.<T>of(xs), q -> !q.isEmpty(), q -> q.poll().u())
        .limit(k)
        .flatMap(q -> q.poll().t().stream())
        .toList();
}`, explain: 'In (2), limit stops the polling after k elements; laziness means the remaining queues are never built.' },
      { type: 'exercise', id: 'd18v2-e5', level: 3, kind: 'Implementation', concept: 'design', v: { use: ['rec', 'pq'], post: J`PQ<Event> q = PQ.<Event>of(List.of(new Event(2.0, 1, "arrives"), new Event(0.5, 2, "arrives"), new Event(2.0, 0, "leaves")));
Stream.iterate(q, x -> !x.isEmpty(), x -> x.poll().u()).forEach(x -> x.poll().t().ifPresent(e -> System.out.println(e)));`, out: '0.5 2 arrives\n2.0 0 leaves\n2.0 1 arrives' }, title: 'Events in time order', prompt: 'As in the project: write a class (or record) <code>Event</code> with a time (double), a customer id (int) and a description, naturally ordered by time and, for equal times, by id. Display as <code>0.5 2 arrives</code>. Put a few in a PQ and print them in order.', hints: ['A record can implement interfaces: <code>record Event(…) implements Comparable&lt;Event&gt; { … }</code>.', 'Double.compare first; if 0, compare ids.'], solution: J`record Event(double time, int id, String what) implements Comparable<Event> {
    @Override
    public int compareTo(Event other) {
        int byTime = Double.compare(this.time, other.time);
        return byTime != 0 ? byTime : Integer.compare(this.id, other.id);
    }

    @Override
    public String toString() {
        return this.time + " " + this.id + " " + this.what;
    }
}`, explain: 'If ties were not broken, the order of simultaneous events would be up to Java\'s internal algorithm, and your output might not match the expected one. A tie-break is not optional in the project.' },
      { type: 'exercise', id: 'd18v2-e6', level: 2, kind: 'Debugging', concept: 'generics', v: { post: 'System.out.println(Bag.<Integer>of(List.of(1, 2)).add(3) + " " + Bag.<Number>of(List.<Integer>of(1)).add(2.5));', out: '[1, 2, 3] [1, 2.5]' }, title: 'Repair the Bag', prompt: 'Four problems: two compile errors, one breach of immutability, one signature that is too strict. Find and fix them.', code: J`class Bag<E> {
    private final ArrayList<E> xs;

    private Bag(ArrayList<E> xs) {
        this.xs = xs;
    }

    static Bag<E> of(List<E> source) {
        return new Bag<E>(source);
    }

    Bag<E> add(E e) {
        Bag<E> copy = new Bag<E>(this.xs);
        copy.xs.add(e);
        return copy;
    }

    @Override
    public String toString() { return this.xs.toString(); }
}`, hints: ['A static method needs its own type parameter.', 'Is a List an ArrayList?', 'After add, do copy.xs and this.xs point to different lists?', 'of only reads its source.'], solution: J`class Bag<E> {
    private final ArrayList<E> xs;

    private Bag(Collection<? extends E> source) {
        this.xs = new ArrayList<E>(source);      // copies: fixes the ArrayList/List error AND the shared list
    }

    static <E> Bag<E> of(List<? extends E> source) {   // own <E>; producer extends
        return new Bag<E>(source);
    }

    Bag<E> add(E e) {
        Bag<E> copy = new Bag<E>(this.xs);
        copy.xs.add(e);
        return copy;
    }

    @Override
    public String toString() { return this.xs.toString(); }
}`, explain: 'The immutability bug is the interesting one: the original looked like "copy, change, return", but both Bags shared one ArrayList, so add changed the old Bag as well.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> The project requires a PQ of events. In exams, the pattern "return a Pair of the result and the next state" and the (Command, Command) → Command insight are both examples of the module\'s favourite move: <b>design the types, and the code follows</b>.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Delegation: hold a private mutable helper, never expose it, never change it after construction.',
        'Immutable update of a wrapped structure: copy, change the copy, return the copy.',
        'Removal returns a Pair: the (Optional) element and the remaining structure.',
        'Constructor source: <code>Collection&lt;? extends E&gt;</code>. Order: <code>Comparator&lt;? super E&gt;</code>. Natural order: <code>&lt;E extends Comparable&lt;? super E&gt;&gt;</code>.',
        'Generic static factories declare their own type parameter, and each may set its own bound.',
        'Convert a library null at once with <code>Optional.ofNullable</code>.'
      ] },
      { type: 'mcq', id: 'd18v2-m3', concept: 'generics', q: 'Why is the bound on Comparable placed on two factory methods rather than on the class PQ&lt;E&gt;?', options: ['Classes cannot have bounds', 'So that a PQ of non-comparable elements is still possible when a comparator is given', 'For speed', 'Because constructors are private'], answer: 1, explain: 'Demand things only where they are needed.' },
      { type: 'mcq', id: 'd18v2-m4', concept: 'design', v: { use: ['rec', 'pq'], code: 'PQ<Integer> p = PQ.<Integer>of(List.of(2, 1)); p.poll(); p.poll(); System.out.println(p.poll().t());', out: 'Optional[1]' }, q: '<code>PQ&lt;Integer&gt; p = PQ.&lt;Integer&gt;of(List.of(2, 1)); p.poll(); p.poll();</code> What is <code>p.poll().t()</code> now?', options: ['Optional[1]', 'Optional[2]', 'Optional.empty', 'null'], answer: 0, explain: 'The results of the first two polls were thrown away. p is immutable, so it still holds 1 and 2.' },
      { type: 'checklist', id: 'd18v2-mastery', title: 'Mastery checkpoint', items: ['I built PQ&lt;E&gt; with add and poll from memory', 'I can justify every wildcard and bound in it', 'I can explain why executeCommand is one line', 'I know why printing a PQ does not show sorted order'] },
      { type: 'p', html: 'Next: <a href="#/day/19">Day 19: Checkpoint 3 and timed practice</a>.' }
    ] }
  ]
}); })();
