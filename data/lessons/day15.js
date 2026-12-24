(() => { const J = String.raw;
const EQ = J`class Circle {
    private final int radius;

    Circle(int radius) {
        this.radius = radius;
    }

    boolean equals(Circle circle) {
        System.out.println("equals(Circle)");
        return this.radius == circle.radius;
    }

    @Override
    public boolean equals(Object obj) {
        System.out.println("equals(Object)");
        if (this == obj) {
            return true;
        }
        if (obj instanceof Circle circle) {
            return this.radius == circle.radius;
        }
        return false;
    }
}`;
registerLesson(15, {
  lib: { eq: EQ },
  sections: [
    { title: 'Two decisions behind every method call', mins: 45, stages: ['Motivation', 'Technical', 'Worked examples'], blocks: [
      { type: 'recall', day: 14, sec: 3, html: 'Compile-time type: which methods you may call. Runtime type: which version runs. Today turns those two sentences into an exact procedure that works even when overloading and overriding are mixed.' },
      { type: 'p', html: '<b>Why you need a procedure.</b> With only overriding, intuition is enough. With only overloading, intuition is enough. When a class has both, intuition fails, and that is precisely what examiners set. 2425S2 Q7 is a call-tracing question of this kind: four calls, five answer options that differ by a digit. A procedure gets it right every time.' },
      { type: 'p', html: 'For any call <code>x.m(a)</code>, two separate decisions are made, at two different times, by two different parties:' },
      { type: 'table', head: ['', 'Step 1: <g>static binding</g>', 'Step 2: <g>dynamic binding</g>'], rows: [
        ['When', 'compile time', 'runtime'],
        ['Who', 'the compiler', 'the JVM'],
        ['Question', 'Which <b>signature</b> is being called?', 'Which <b>body</b> with that signature runs?'],
        ['Looks at', 'the <b>compile-time</b> types of x and of a', 'the <b>runtime</b> type of x only'],
        ['Settles', 'overloading', 'overriding']
      ] },
      { type: 'list', ordered: true, items: [
        '<b>Step 1.</b> Write the compile-time type of x. List every method called m in that type, including inherited ones. Cross out those that cannot accept the compile-time type of a. Of the rest, take the most specific parameter type. Write down that signature, for example <code>m(A)</code>. It is now fixed.',
        '<b>Step 2.</b> Write the runtime type of x. Starting in that class and walking up through its parents, run the first method with <b>exactly that signature</b>.'
      ] },
      { type: 'note', kind: 'warn', html: 'The asymmetry is the whole trick: <b>the runtime type of the argument is never used.</b> Only the receiver (the object before the dot) gets a runtime decision.' },
      { type: 'code', v: false, code: J`class A {
    void foo(A v)      { System.out.print("A.foo(A) "); }
    void foo(Object v) { System.out.print("A.foo(Object) "); }
}

class B extends A {
    @Override
    void foo(A v)      { System.out.print("B.foo(A) "); }
    void foo(B v)      { System.out.print("B.foo(B) "); }
}

B b = new B();
A a1 = b;
A a2 = new A();
Object o = a2;`, caption: 'The classes used in the next example (the situation of 2425S2 Q7)' },
      { type: 'p', html: 'Before tracing, make a table of what each class offers. Do this in the exam; it takes thirty seconds.' },
      { type: 'table', head: ['Signature', 'in A', 'in B'], rows: [
        ['<code>foo(Object)</code>', 'own', 'inherited from A'],
        ['<code>foo(A)</code>', 'own', '<b>overridden</b>'],
        ['<code>foo(B)</code>', 'does not exist', 'own (an overload)']
      ] },
      { type: 'steps', title: 'Trace four calls', steps: [
        { html: '<code>b.foo(b)</code>. <b>Step 1:</b> b is declared B; the argument is declared B. In B, foo(B), foo(A) and foo(Object) could all accept a B. Most specific: <b>foo(B)</b>. <b>Step 2:</b> the object is a B; B has foo(B). Runs <b>B.foo(B)</b>.' },
        { html: '<code>a1.foo(a1)</code>. <b>Step 1:</b> a1 is declared <b>A</b>, so only A\'s methods are considered: foo(A), foo(Object). foo(B) is invisible from here. The argument is declared A, so the most specific is <b>foo(A)</b>. <b>Step 2:</b> the object is a B; B has its own foo(A). Runs <b>B.foo(A)</b>. Not foo(B), although both the receiver and the argument really are B objects!' },
        { html: '<code>a2.foo(a2)</code>. <b>Step 1:</b> foo(A). <b>Step 2:</b> the object is an A. Runs <b>A.foo(A)</b>.' },
        { html: '<code>a1.foo(o)</code>. <b>Step 1:</b> receiver A, argument declared <b>Object</b>. foo(A) cannot accept an Object, so only <b>foo(Object)</b> is left. <b>Step 2:</b> the object is a B; B has no foo(Object) of its own, so walk up: A has. Runs <b>A.foo(Object)</b>.' },
        { html: 'Check in JShell:', v: { pre: J`class A { void foo(A v) { System.out.print("A.foo(A) "); } void foo(Object v) { System.out.print("A.foo(Object) "); } }
class B extends A { @Override void foo(A v) { System.out.print("B.foo(A) "); } void foo(B v) { System.out.print("B.foo(B) "); } }
B b = new B(); A a1 = b; A a2 = new A(); Object o = a2;`, out: 'B.foo(B) B.foo(A) A.foo(A) A.foo(Object)' }, code: 'b.foo(b);\na1.foo(a1);\na2.foo(a2);\na1.foo(o);' }
      ] },
      { type: 'mcq', id: 'd15v2-m1', concept: 'poly', v: { code: J`class A { void f(Object o) { System.out.print("1"); } }
class B extends A { void f(String s) { System.out.print("2"); } }
A a = new B(); a.f("hi");`, out: '1' }, q: 'A has <code>void f(Object o)</code> printing 1. B extends A and adds <code>void f(String s)</code> printing 2. <code>A a = new B(); a.f("hi");</code> prints:', options: ['1', '2', '12', 'Compile error'], answer: 0, explain: 'Step 1: a is declared A, whose only f is f(Object). Signature fixed. Step 2: does B override f(Object)? No, f(String) is a different signature. So A\'s version runs. With <code>B b = new B(); b.f("hi")</code> it would print 2.' }
    ] },

    { title: 'Dispatch drill', mins: 40, stages: ['Guided practice', 'Independent practice'], blocks: [
      { type: 'p', html: 'Write the signature table first, then two lines for each call: "step 1: signature …", "step 2: class …". Aim for 9 of 10 across this section.' },
      { type: 'predict', id: 'd15v2-p1', concept: 'poly', rows: 6, label: 'Drill 1 (six calls)', q: 'One line per call.', code: J`class Animal {
    void meet(Animal a) { System.out.println("animal meets animal"); }
}
class Cat extends Animal {
    @Override
    void meet(Animal a) { System.out.println("cat meets animal"); }
    void meet(Cat c) { System.out.println("cat meets cat"); }
}
Animal a = new Animal();
Animal ac = new Cat();
Cat c = new Cat();
a.meet(c);
ac.meet(c);
c.meet(c);
c.meet(ac);
ac.meet(ac);
c.meet(a);`, answer: 'animal meets animal\ncat meets animal\ncat meets cat\ncat meets animal\ncat meets animal\ncat meets animal', explain: 'meet(Cat) can be chosen only when <b>both</b> declared types are Cat: just the third call. ac.meet(c): declared Animal, so the signature is meet(Animal); the object is a Cat, so Cat\'s override runs. c.meet(ac): the argument is declared Animal, so again meet(Animal).' },
      { type: 'predict', id: 'd15v2-p2', concept: 'poly', rows: 4, label: 'Drill 2 (calls inside calls)', q: 'One line per println.', code: J`class A {
    String f() { return "Af " + this.g(); }
    String g() { return "Ag"; }
}
class B extends A {
    @Override
    String g() { return "Bg"; }
}
class C extends B {
    @Override
    String f() { return "Cf " + super.f(); }
}
System.out.println(new A().f());
System.out.println(new B().f());
System.out.println(new C().f());
A x = new C();
System.out.println(x.g());`, answer: 'Af Ag\nAf Bg\nCf Af Bg\nBg', explain: 'this.g() is itself a call: its receiver is the current object, so step 2 uses that object\'s runtime class. In new C().f(), super.f() goes to the version above C, which is A\'s; there, this is still the C object, and the first g above C is B\'s.' },
      { type: 'note', kind: 'exam', html: '<b><code>super.m()</code> is the exception to dynamic binding:</b> it always means "the version my parent class has", whatever the object is. <code>this.m()</code> is an ordinary call and is fully dynamic.' },
      { type: 'exercise', id: 'd15v2-e1', level: 3, kind: 'Prediction', concept: 'poly', v: { code: J`class P { void m(Object o) { System.out.print("P-O "); } void m(P p) { System.out.print("P-P "); } }
class Q extends P { @Override void m(Object o) { System.out.print("Q-O "); } void m(Q q) { System.out.print("Q-Q "); } }
class R extends Q { @Override void m(P p) { System.out.print("R-P "); } }
P p = new R(); Q q = new R(); R r = new R(); Object o = r;
p.m(r); q.m(r); q.m(o); r.m(p); p.m(q); new Q().m(p);`, out: 'R-P Q-Q Q-O R-P R-P P-P' }, title: 'Drill 3: three levels', prompt: 'P: m(Object) prints P-O, m(P) prints P-P. Q extends P: overrides m(Object) printing Q-O, adds m(Q) printing Q-Q. R extends Q: overrides m(P) printing R-P.<br><code>P p = new R(); Q q = new R(); R r = new R(); Object o = r;</code><br>Give the output of: (a) <code>p.m(r)</code> (b) <code>q.m(r)</code> (c) <code>q.m(o)</code> (d) <code>r.m(p)</code> (e) <code>p.m(q)</code> (f) <code>new Q().m(p)</code>', hints: ['Signature table: P has O, P. Q has O(own), P(inherited), Q(own). R has O(from Q), P(own), Q(from Q).', '(a) From P only m(Object) and m(P) are visible.', '(b) From Q, m(Q) is visible and more specific than m(P).'], solution: '(a) p.m(r): from P, most specific for R is m(P). Object is R: R-P\n(b) q.m(r): from Q, m(Q) is most specific for R. Not overridden in R: Q-Q\n(c) q.m(o): only m(Object) accepts Object. First above R is Q: Q-O\n(d) r.m(p): p is declared P, so m(P). R-P\n(e) p.m(q): from P: m(P). Object is R: R-P\n(f) new Q().m(p): m(P). Q has none of its own, so P: P-P', solLang: 'text' }
    ] },

    { title: 'equals: the most important application', mins: 50, stages: ['Motivation', 'Worked examples', 'Exam application'], blocks: [
      { type: 'recall', day: 7, sec: 3, html: '<code>==</code> on references asks "same object?", not "same contents?".' },
      { type: 'p', html: 'Two circles of radius 10 ought to count as equal. Every object already has an <code>equals</code> method inherited from Object, but that version simply does ==. Records generate a better one automatically (Day 8). For a class, you write your own. There is a wrong way that looks right.' },
      { type: 'h', text: 'Attempt 1: overload it' },
      { type: 'code', lang: 'jshell', v: { pre: 'class Circle { private final int radius; Circle(int radius) { this.radius = radius; } boolean equals(Circle c) { return this.radius == c.radius; } }' }, code: J`jshell> new Circle(10).equals(new Circle(10))
$.. ==> true
jshell> Object o = new Circle(10)
o ==> Circle@5e91993f
jshell> o.equals(new Circle(10))
$.. ==> false
jshell> List.of(new Circle(10)).contains(new Circle(10))
$.. ==> false`, caption: 'With only "boolean equals(Circle c)". The first answer looks fine; the others are wrong.' },
      { type: 'p', html: 'Apply the two steps to <code>o.equals(…)</code>. Step 1: o is declared Object, and Object has only <code>equals(Object)</code>. Step 2: the object is a Circle; does Circle override equals(<b>Object</b>)? No, it has equals(<b>Circle</b>), a different signature. So Object\'s version runs, and it does ==. The same thing happens inside the library: <code>contains</code> was written long before your class and calls equals(Object).' },
      { type: 'h', text: 'Attempt 2: override it' },
      { type: 'explain', title: 'The standard pattern', v: { post: 'Object o = new Circle(10); System.out.println(o.equals(new Circle(10)) + " " + o.equals("hi") + " " + List.of(new Circle(10)).contains(new Circle(10)));', out: 'true false true' }, code: J`class Circle {
    private final int radius;

    Circle(int radius) {
        this.radius = radius;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj instanceof Circle circle) {
            return this.radius == circle.radius;
        }
        return false;
    }
}`, notes: {
        '8': '<code>@Override</code> guards against writing equals(Circle) by habit: the compiler would complain.',
        '9': 'The parameter must be <b>Object</b>, to match the signature in class Object, and the method must be public.',
        '10-12': 'A shortcut: the very same object is certainly equal to itself.',
        '13': '<code>obj <g>instanceof</g> Circle circle</code> asks two things at once: is the object a Circle at runtime? If so, give me a new variable called circle, of compile-time type Circle, pointing to it. We need that variable because <code>obj.radius</code> does not compile: obj is declared Object, and Object has no radius.',
        '14': 'Now compare the fields. (For doubles, use a threshold: <code>Math.abs(a - b) &lt; THRESHOLD</code>, Day 8.)',
        '16': 'Not a Circle at all (or null, for which instanceof is false): not equal.'
      } },
      { type: 'note', kind: 'tip', html: 'Java also asks that equal objects have equal <code>hashCode()</code> values, so whoever overrides equals should override hashCode as well: <code>return Objects.hash(this.radius);</code>. Lecture 4 mentions this in passing. It matters when objects are stored in hash-based collections such as HashSet.' },
      { type: 'steps', title: 'Recitation 3, Question 2', intro: 'Now Circle has <b>both</b>: an overloaded equals(Circle) that prints "equals(Circle)", and the overriding equals(Object) that prints "equals(Object)". Given <code>Circle c1, c2</code> (both radius 10) and <code>Object o1 = c1, o2 = c2</code>, which one runs in each call?', steps: [
        { html: '<code>o1.equals(o2)</code>, <code>o1.equals(c2)</code>, <code>o1.equals(c1)</code>: the receiver is declared Object, which knows only equals(Object). Signature fixed. The object is a Circle, which overrides it. <b>equals(Object)</b>, all three times, whatever the argument.' },
        { html: '<code>c1.equals(o2)</code>: the receiver is declared Circle, so both versions are candidates; the argument is declared Object, which only fits equals(Object). <b>equals(Object)</b>.' },
        { html: '<code>c1.equals(c2)</code>: both are declared Circle; equals(Circle) is more specific. <b>equals(Circle)</b>. The only one of the six that uses it.' },
        { html: '<code>c1.equals(o1)</code>: argument declared Object. <b>equals(Object)</b>.' },
        { html: 'Confirm it:', v: { use: ['eq'], out: 'equals(Object)\nequals(Object)\nequals(Object)\nequals(Object)\nequals(Circle)\nequals(Object)' }, code: J`Circle c1 = new Circle(10);
Circle c2 = new Circle(10);
Object o1 = c1;
Object o2 = c2;
o1.equals(o2);
o1.equals(c2);
o1.equals(c1);
c1.equals(o2);
c1.equals(c2);
c1.equals(o1);` },
        { html: '<b>Conclusion.</b> The overriding version alone answers all six correctly. The overload adds nothing and risks inconsistency. Write only the override.' }
      ] },
      { type: 'h', text: 'instanceof: allowed here, suspicious elsewhere' },
      { type: 'p', html: 'The recitation guide is explicit: use instanceof only inside the equals method of class A, to check for an A. Using it to choose behaviour (<code>if (s instanceof Circle) … else if (s instanceof Rectangle) …</code>) is the if-chain of Day 14 in disguise. Put the behaviour in an overridden method instead.' },
      { type: 'exercise', id: 'd15v2-e2', level: 2, kind: 'Implementation', concept: 'poly', v: { pre: '', post: 'Object a = new Point(1, 2); System.out.println(a.equals(new Point(1, 2)) + " " + a.equals(new Point(2, 1)) + " " + a.equals("(1, 2)") + " " + List.of(new Point(0, 0), new Point(3, 3)).indexOf(new Point(3, 3)));', out: 'true false false 1' }, title: 'equals for Point', prompt: 'Write Point (double x, y; private final) with a correct equals using a threshold of 1E-9. Then predict <code>List.of(new Point(0, 0), new Point(3, 3)).indexOf(new Point(3, 3))</code>.', hints: ['Both coordinates must be close.', 'indexOf uses equals(Object) to search.'], solution: J`class Point {
    private static final double THRESHOLD = 1E-9;
    private final double x;
    private final double y;

    Point(double x, double y) {
        this.x = x;
        this.y = y;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj instanceof Point p) {
            return Math.abs(this.x - p.x) < THRESHOLD
                && Math.abs(this.y - p.y) < THRESHOLD;
        }
        return false;
    }
}` }
    ] },

    { title: 'Covariant return types', mins: 30, stages: ['Technical', 'Worked examples', 'Exam application'], blocks: [
      { type: 'recall', day: 12, sec: 5, html: 'An override must have the same signature. For the return type we said "the same, or a subtype". Here is why.' },
      { type: 'p', html: 'Recall <code>public Circle moveBy(…)</code> overriding <code>Movable moveBy(…)</code>. The returned type became <i>more specific</i>. This is a <g>covariant return type</g>: as the class goes down the family tree, the return type may go down with it.' },
      { type: 'p', html: 'The rule follows from substitutability, and you can re-derive it whenever you forget it. Think about a <b>client</b> written against the parent class:' },
      { type: 'code', v: { pre: '', post: 'foo(new A(1)); foo(new B(1));', out: 'f\nf' }, code: J`class A {
    protected final int x;
    A(int x) { this.x = x; }
    A method() { return new A(this.x); }
    void f() { System.out.println("f"); }
}

class B extends A {
    B(int x) { super(x); }
    @Override
    B method() { return new B(super.x); }    // returns a B, where A promised an A
}

void foo(A a) {          // a client that knows only about A
    A r = a.method();
    r.f();
}` },
      { type: 'steps', title: 'Recitation 3, Question 3: which return types are safe?', steps: [
        { html: '<b>Child returns a subtype (B method()).</b> The client gets a B where it expects an A. A B is an A and has f(). Safe, and it compiles.' },
        { html: '<b>Swap them: A returns B, and B overrides it to return A.</b> A client may now write <code>B r = a.method(); r.g();</code>, relying on the promise "A.method returns a B". Given a B object, it would receive a plain A with no g(). The promise is broken, so the compiler refuses.' },
        { html: '<b>Child returns a supertype (Object method()).</b> The client expects an A and calls f() on it. An Object has no f(). Refused, even if the body happens to return a B, because the compiler relies on the declared type.' },
        { html: '<b>Rule:</b> an override may promise <i>more</i> (a subtype), never <i>less</i>. In exam notation, where <code>&lt;:</code> means "is a subtype of": child\'s return type <code>&lt;:</code> parent\'s return type.' }
      ] },
      { type: 'code', v: { err: 'is not compatible with java.lang.Integer' }, code: J`class A { Integer m() { return 1; } }
class B extends A {
    @Override
    String m() { return "1"; }     // error: return type String is not compatible with Integer
}` },
      { type: 'mcq', id: 'd15v2-m2', concept: 'poly', v: { code: 'class A { Object mn(Object v) { return 1; } String mn(A v) { return ""; } } class B extends A { String mn(Object v) { return ""; } Integer mn(B v) { return 1; } }\nSystem.out.println("ok")', out: 'ok' }, q: 'A has <code>t1 mn(A v)</code> and <code>t2 mn(Object v)</code>; B extends A and has <code>t3 mn(B v)</code> and <code>t4 mn(Object v)</code>. Which constraint is required? (after 2425S2 Q6)', options: ['t3 &lt;: t1 only', 't4 &lt;: t2 only', 't3 &lt;: t1 and t4 &lt;: t2', 't1 &lt;: t3'], answer: 1, explain: 'Only mn(Object) is an override. mn(B) is a new overload, so its return type is free. (The paper\'s options do not include this one alone, so there the answer is "None of the above".)' }
    ] },

    { title: 'Abstract classes: between a class and an interface', mins: 45, stages: ['Motivation', 'Syntax breakdown', 'Contrast', 'Worked examples'], blocks: [
      { type: 'recall', day: 14, sec: 6, html: 'In the last exercise, Arrive, Serve and Done each repeated the same two fields, id and time. An interface cannot hold fields, so it could not help.' },
      { type: 'p', html: 'An <g>abstract class</g> combines both ideas. Like a class, it can have fields, a constructor and complete methods for its children to inherit. Like an interface, it can have methods with no body, which its children must supply. And like an interface, it <b>cannot be instantiated</b>, because it is unfinished.' },
      { type: 'explain', title: 'Events again, without repetition', v: { post: 'Stream.iterate((Event) new Arrive(1, 0.5), e -> e.next()).limit(4).forEach(e -> System.out.println(e));', out: '0.5 customer 1 arrives\n0.5 customer 1 served\n1.5 customer 1 done\n1.5 customer 1 done' }, code: J`abstract class Event {
    private final int id;
    private final double time;

    Event(int id, double time) {
        this.id = id;
        this.time = time;
    }

    protected Event(Event other, double delay) {
        this(other.id, other.time + delay);
    }

    abstract Event next();

    abstract String action();

    @Override
    public String toString() {
        return this.time + " customer " + this.id + " " + this.action();
    }
}

class Arrive extends Event {
    Arrive(int id, double time) {
        super(id, time);
    }

    @Override
    Event next() {
        return new Serve(this);
    }

    @Override
    String action() {
        return "arrives";
    }
}

class Serve extends Event {
    Serve(Event e) {
        super(e, 0.0);
    }

    @Override
    Event next() {
        return new Done(this);
    }

    @Override
    String action() {
        return "served";
    }
}

class Done extends Event {
    private static final double SERVICE_TIME = 1.0;

    Done(Event e) {
        super(e, SERVICE_TIME);
    }

    @Override
    Event next() {
        return this;
    }

    @Override
    String action() {
        return "done";
    }
}`, notes: {
        '1': '<code>abstract class</code>: this class is deliberately incomplete. <code>new Event(…)</code> is a compile error: "Event is abstract; cannot be instantiated".',
        '2-3': 'Fields live here once instead of in three classes. They are private: children do not need to see them.',
        '5-8': 'An abstract class can have constructors, even though nobody can call <code>new Event</code>. They are there for the children to call with <code>super(…)</code>.',
        '10-12': 'The copy-constructor technique of Day 12: "an event for the same customer, this much later".',
        '14': 'An abstract method: a header and a semicolon. Each child must override it, or be abstract itself. Here we write <code>abstract</code>, because unlike in an interface it is not automatic.',
        '16': 'A second gap for the children to fill: one word saying what happens.',
        '19-21': 'A complete method that <b>uses the gap</b>. When it runs on an Arrive object, <code>this.action()</code> is dynamically bound to Arrive\'s version. The parent fixes the overall format; the children fill in the detail.',
        '24-37': 'What is left in a child is only what makes it different.',
        '41': 'Serve is built from any Event, so Arrive can write <code>new Serve(this)</code>.'
      } },
      { type: 'table', head: ['', 'Concrete class', 'Abstract class', 'Interface (pure)'], rows: [
        ['Can be instantiated', 'yes', 'no', 'no'],
        ['Has fields', 'yes', 'yes', 'no'],
        ['Has method bodies', 'all', 'some or all', 'none'],
        ['Has constructors', 'yes', 'yes, for children', 'no'],
        ['A class can have', 'one parent', 'one parent', 'many'],
        ['Best for', 'a complete kind of thing', 'related classes sharing data or code', 'an ability shared by unrelated classes']
      ] },
      { type: 'note', kind: 'exam', html: 'Theory MCQs compare interfaces and abstract classes (2425S2 Q3 is one). Be careful with sweeping statements. In <i>Java</i>, interfaces may contain default and static methods with bodies, so "every interface method must be abstract" is false for the language, although CS2030 code uses only pure interfaces. Read whether the question is about Java or about the course\'s style.' },
      { type: 'exercise', id: 'd15v2-e3', level: 3, kind: 'Modification', concept: 'abstract', v: { post: 'Expr e = new Add(new Num(2), new Mul(new Num(3), new Num(4))); System.out.println(e + " = " + e.eval());', out: '(2 + (3 * 4)) = 14' }, title: 'Remove the repetition from Expr', prompt: 'On Day 14, Add and Mul both had fields left and right and nearly the same toString. Introduce an abstract class <code>BinOp implements Expr</code> holding everything they share. Add and Mul should contain only the symbol and the calculation.', hints: ['BinOp can have a complete eval: evaluate both sides, then combine them with an abstract method <code>int apply(int a, int b)</code>.', 'And an abstract <code>String symbol()</code>.'], solution: J`interface Expr {
    int eval();
}

class Num implements Expr {
    private final int value;
    Num(int value) { this.value = value; }
    @Override
    public int eval() { return this.value; }
    @Override
    public String toString() { return "" + this.value; }
}

abstract class BinOp implements Expr {
    private final Expr left;
    private final Expr right;

    BinOp(Expr left, Expr right) {
        this.left = left;
        this.right = right;
    }

    abstract int apply(int a, int b);

    abstract String symbol();

    @Override
    public int eval() {
        return this.apply(this.left.eval(), this.right.eval());
    }

    @Override
    public String toString() {
        return "(" + this.left + " " + this.symbol() + " " + this.right + ")";
    }
}

class Add extends BinOp {
    Add(Expr left, Expr right) { super(left, right); }
    @Override
    int apply(int a, int b) { return a + b; }
    @Override
    String symbol() { return "+"; }
}

class Mul extends BinOp {
    Mul(Expr left, Expr right) { super(left, right); }
    @Override
    int apply(int a, int b) { return a * b; }
    @Override
    String symbol() { return "*"; }
}`, explain: 'Tomorrow you will see that "a method int apply(int, int) that differs in each class" is exactly a function, and could be passed as a lambda instead.' }
    ] },

    { title: 'Letting the compiler enforce the rules: type-state design', mins: 40, stages: ['Motivation', 'Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'Sometimes a method should be callable only at a certain stage. A parcel must be paid for before it is shipped. The beginner\'s solution is a boolean field and an exception when the order is wrong: the mistake is found at runtime, if you are lucky.' },
      { type: 'p', html: 'Since the compile-time type decides which methods can be called, there is a stronger solution: <b>give each stage its own type</b>, holding only the methods that are legal at that stage. An illegal order then does not compile.' },
      { type: 'code', v: { post: 'System.out.println(new Draft("book").pay(20).ship())', out: 'book ($20) shipped' }, code: J`class Draft {
    private final String item;

    Draft(String item) {
        this.item = item;
    }

    Paid pay(int amount) {                 // the only thing you can do to a draft
        return new Paid(this.item, amount);
    }
}

class Paid {
    private final String item;
    private final int amount;

    Paid(String item, int amount) {
        this.item = item;
        this.amount = amount;
    }

    Shipped ship() {                       // exists only after paying
        return new Shipped(this.item + " ($" + this.amount + ")");
    }
}

class Shipped {
    private final String label;

    Shipped(String label) {
        this.label = label;
    }

    @Override
    public String toString() {
        return this.label + " shipped";
    }
}` },
      { type: 'p', html: '<code>new Draft("book").ship()</code> gives "cannot find symbol: method ship()". There is no flag to forget and no exception to throw. The arrows go Draft → Paid → Shipped, with no cycle.' },
      { type: 'note', kind: 'exam', html: 'Papers ask for this in words like "give a compilation error, do not throw exceptions". 2223S1 Q4(b) wants <code>of</code> to be impossible after a list has been created; 2425S2 Q19 wants <code>where</code> to be available only straight after <code>update</code>, and hints that you need an extra helper class. The helper class <i>is</i> the stage. You will write both on Day 26, after generics.' },
      { type: 'exercise', id: 'd15v2-e4', level: 3, kind: 'Implementation', concept: 'abstract', v: { post: 'System.out.println(new Query("books").where("price > 10").orderBy("title")); System.out.println(new Query("books").where("a").where("b").orderBy("c"));', out: 'FROM books WHERE price > 10 ORDER BY title\nFROM books WHERE a AND b ORDER BY c' }, title: 'A query builder with stages', prompt: 'Make this work: <code>new Query("books").where("price &gt; 10").orderBy("title")</code> displays <code>FROM books WHERE price &gt; 10 ORDER BY title</code>. where may be repeated (joined with AND). orderBy must not compile before a where, and nothing may follow orderBy.', hints: ['Three stages: Query (only where), Filtered (where and orderBy), Ordered (only toString).'], solution: J`class Query {
    private final String table;

    Query(String table) {
        this.table = table;
    }

    Filtered where(String condition) {
        return new Filtered("FROM " + this.table + " WHERE " + condition);
    }
}

class Filtered {
    private final String text;

    Filtered(String text) {
        this.text = text;
    }

    Filtered where(String condition) {
        return new Filtered(this.text + " AND " + condition);
    }

    Ordered orderBy(String column) {
        return new Ordered(this.text + " ORDER BY " + column);
    }
}

class Ordered {
    private final String text;

    Ordered(String text) {
        this.text = text;
    }

    @Override
    public String toString() {
        return this.text;
    }
}` }
    ] },

    { title: 'Practice, exam connection and consolidation', mins: 40, stages: ['Independent practice', 'Exam application', 'Consolidation'], blocks: [
      { type: 'predict', id: 'd15v2-p3', concept: 'poly', label: 'Final drill (four calls)', q: 'What single line is printed?', code: J`class A {
    void go(Object o) { System.out.print("1 "); }
    void go(String s) { System.out.print("2 "); }
}
class B extends A {
    @Override
    void go(Object o) { System.out.print("3 "); }
    void go(Integer i) { System.out.print("4 "); }
}
A x = new B();
B y = new B();
Object s = "hi";
x.go("hi");
x.go(5);
y.go(5);
y.go(s);`, answer: '2 3 4 3', explain: 'x.go("hi"): from A, go(String) is most specific; B does not override it: 2. x.go(5): from A, 5 does not fit String, so go(Object); B overrides it: 3. y.go(5): from B, go(Integer) is visible: 4. y.go(s): declared Object: go(Object), B\'s: 3.' },
      { type: 'exercise', id: 'd15v2-e5', level: 3, kind: 'Debugging', concept: 'poly', v: { post: 'System.out.println(List.of(new Module("CS2030", 4)).contains(new Module("CS2030", 4)) + " " + new Module("A", 1).equals(null));', out: 'true false' }, title: 'contains says false', prompt: 'A student writes a class Module with the method below and complains that <code>List.of(new Module("CS2030", 4)).contains(new Module("CS2030", 4))</code> is false. There are <b>two</b> separate faults. Explain and fix.', code: J`public boolean equals(Module other) {
    return this.code == other.code && this.units == other.units;
}`, hints: ['Which equals does the library call?', 'How should two Strings be compared?'], solution: J`class Module {
    private final String code;
    private final int units;

    Module(String code, int units) {
        this.code = code;
        this.units = units;
    }

    @Override
    public boolean equals(Object obj) {          // 1. override equals(Object), not overload
        if (this == obj) {
            return true;
        }
        if (obj instanceof Module other) {
            return this.code.equals(other.code)  // 2. equals, not ==, for Strings
                && this.units == other.units;
        }
        return false;
    }
}` },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Step 1, compile time: declared types of receiver and argument choose the <b>signature</b>. Step 2, runtime: the receiver\'s actual class chooses the <b>body</b>.',
        'The runtime type of an argument never matters.',
        '<code>this.m()</code> is dynamic. <code>super.m()</code> always means the parent\'s version.',
        'equals must take an <b>Object</b>. Pattern: same object? instanceof with a name? compare fields. Otherwise false.',
        'An override may return a subtype, never a supertype.',
        'Abstract class = shared fields and code, plus gaps for the children. Interface = promises only.',
        'To forbid a call at some stage, give that stage its own type.'
      ] },
      { type: 'mcq', id: 'd15v2-m3', concept: 'abstract', v: { code: 'abstract class A { private final int v; A(int v) { this.v = v; } int get() { return v; } } class B extends A { B() { super(3); } }\nSystem.out.println(new B().get());', out: '3' }, q: 'Which is <b>false</b> about abstract classes?', options: ['They can have constructors', 'They can have private fields', 'They must have at least one abstract method', 'They can implement interfaces'], answer: 2, explain: 'A class may be declared abstract with no abstract methods, simply to prevent instantiation.' },
      { type: 'mcq', id: 'd15v2-m4', concept: 'poly', q: 'Which piece of information is never used to decide which method body runs?', options: ['Declared type of the receiver', 'Declared type of the argument', 'Runtime type of the receiver', 'Runtime type of the argument'], answer: 3, explain: 'The first two are used in step 1, the third in step 2.' },
      { type: 'checklist', id: 'd15v2-mastery', title: 'Mastery checkpoint', items: ['9 or more of the dispatch drill calls correct', 'All six outputs of Recitation 3 Q2 predicted with reasons', 'I can write equals(Object) from memory', 'I can derive the covariant return rule from a client\'s point of view', 'I built a stage-by-stage design in which a wrong order does not compile'] },
      { type: 'p', html: 'Next: <a href="#/day/16">Day 16: generics and functional interfaces</a> (Lecture 5).' }
    ] }
  ]
}); })();
