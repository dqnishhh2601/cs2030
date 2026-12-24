(() => { const J = String.raw;
registerLesson(19, {
  lib: {
    fam: J`abstract class Shape { abstract double getArea(); }
class Circle extends Shape { private final double r; Circle(double r) { this.r = r; } double getArea() { return Math.PI * r * r; } }
class Rectangle extends Shape { double getArea() { return 1; } }`,
    rec: 'record Pair<T, U>(T t, U u) {}'
  },
  sections: [
    { title: 'How to use today', mins: 10, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'Days 14 to 18 covered Lectures 4 to 6: interfaces, polymorphism, dispatch, generics, wildcards and delegation. This is the end of the object-oriented half of the module. Today:' },
      { type: 'list', ordered: true, items: [
        '<b>Checkpoint 3 (60 min, closed book).</b> 18 questions. Pass mark 12.',
        '<b>Repair (30–60 min)</b> with the map in section 3.',
        '<b>A timed exam section (45 min).</b> Three linked questions in the style of 2223S2, newly written, so that you cannot have seen the answers. Then mark yourself with the scheme provided.',
        '<b>Error log (15 min).</b> The part that raises your grade most.'
      ] },
      { type: 'note', kind: 'tip', html: 'This is your first practice under real time pressure. Expect it to feel worse than ordinary exercises. That gap between "I can do it" and "I can do it in 45 minutes" is exactly what the second half of the plan trains.' }
    ] },

    { title: 'Checkpoint 3 (closed book)', mins: 60, stages: ['Independent practice', 'Exam application'], blocks: [
      { type: 'mcq', id: 'd19v2-q1', concept: 'abstract', q: '1. In CS2030 style, which can an interface contain?', options: ['private final fields', 'method headers without bodies', 'a constructor', 'overriding methods with bodies'], answer: 1, explain: 'Pure interfaces are only promises.' },
      { type: 'mcq', id: 'd19v2-q2', concept: 'abstract', v: { code: 'interface S { double a(); } class C implements S { double a() { return 1; } }', err: 'weaker access privileges' }, q: '2. <code>interface S { double a(); }</code> and <code>class C implements S { double a() { return 1; } }</code>:', options: ['Compiles', 'Error: a() must be public in C', 'Error: a() needs @Override', 'Error: S must be abstract'], answer: 1, explain: 'Interface methods are public, and an implementation may not be less accessible. @Override is optional.' },
      { type: 'mcq', id: 'd19v2-q3', concept: 'poly', v: { code: 'interface F { F next(); } class G implements F { public G next() { return this; } void g() {} }\nF f = new G(); f.next().g();', err: 'cannot find symbol' }, q: '3. Interface F has <code>F next()</code>. Class G implements F, with <code>public G next()</code> and a method <code>g()</code>. <code>F f = new G();</code> Which does <b>not</b> compile?', options: ['<code>f.next()</code>', '<code>new G().next().g()</code>', '<code>f.next().g()</code>', '<code>f.next().next()</code>'], answer: 2, explain: 'f is declared F; F\'s next returns F; F has no g.' },
      { type: 'predict', id: 'd19v2-q4', concept: 'poly', rows: 1, q: '4. What single line is printed?', code: J`class A {
    void p(A x) { System.out.print("AA "); }
}
class B extends A {
    @Override
    void p(A x) { System.out.print("BA "); }
    void p(B x) { System.out.print("BB "); }
}
A a = new B();
B b = new B();
a.p(b);
b.p(a);
b.p(b);
new A().p(b);`, answer: 'BA BA BB AA', explain: 'BB needs both declared types to be B. a.p(b): from A only p(A) is visible; the object is a B.' },
      { type: 'predict', id: 'd19v2-q5', concept: 'poly', rows: 1, q: '5. What is printed?', code: J`class X {
    String n() { return "x"; }
    String show() { return this.n() + n(); }
}
class Y extends X {
    @Override
    String n() { return "y"; }
    @Override
    String show() { return super.show() + super.n(); }
}
System.out.println(new Y().show());`, answer: 'yyx', explain: 'super.show() runs X\'s body, but this is still a Y, so both n() calls give y. super.n() is explicitly X\'s.' },
      { type: 'mcq', id: 'd19v2-q6', concept: 'poly', v: { code: 'class P { private final int v; P(int v) { this.v = v; } boolean equals(P o) { return v == o.v; } }\nSystem.out.println(new P(1).equals(new P(1)) + " " + List.of(new P(1)).contains(new P(1)));', out: 'true false' }, q: '6. Class P defines only <code>boolean equals(P o)</code>, comparing values. <code>new P(1).equals(new P(1))</code> and <code>List.of(new P(1)).contains(new P(1))</code> give:', options: ['true, true', 'false, false', 'true, false', 'false, true'], answer: 2, explain: 'contains calls equals(Object), which P has not overridden.' },
      { type: 'mcq', id: 'd19v2-q7', concept: 'poly', q: '7. A has <code>Shape make()</code>. Which override in a subclass is illegal? (Circle &lt;: Shape &lt;: Object)', options: ['<code>Shape make()</code>', '<code>Circle make()</code>', '<code>Object make()</code>', '<code>public Shape make()</code>'], answer: 2, explain: 'A supertype promises less. More access is fine.' },
      { type: 'mcq', id: 'd19v2-q8', concept: 'abstract', v: { code: 'abstract class T { T() { System.out.print("T"); } } class U extends T { U() { System.out.print("U"); } }\nnew U();', out: 'TU' }, q: '8. <code>abstract class T { T() { System.out.print("T"); } }</code>, <code>class U extends T { U() { System.out.print("U"); } }</code>. What does <code>new U()</code> do?', options: ['Compile error: T is abstract', 'Prints U', 'Prints TU', 'Prints UT'], answer: 2, explain: 'You cannot write new T(), but the constructor of T still runs as part of building a U.' },
      { type: 'mcq', id: 'd19v2-q9', concept: 'generics', q: '9. Which header is right for "for any type T, gives the last element of a list, if there is one"?', options: ['<code>T last(List&lt;T&gt; xs)</code>', '<code>&lt;T&gt; Optional&lt;T&gt; last(List&lt;T&gt; xs)</code>', '<code>Optional&lt;T&gt; &lt;T&gt; last(List&lt;T&gt; xs)</code>', '<code>&lt;T&gt; Optional last(T xs)</code>'], answer: 1, explain: 'Declare &lt;T&gt; before the return type; "if there is one" means Optional.' },
      { type: 'predict', id: 'd19v2-q10', concept: 'generics', rows: 1, q: '10. What is printed?', code: J`Integer a = 500;
Integer b = 500;
System.out.println(a.equals(b) + " " + (a == b) + " " + (a + 0 == b));`, answer: 'true false true', explain: 'a == b compares two objects. a + 0 is an int, so b is unboxed and values are compared.' },
      { type: 'mcq', id: 'd19v2-q11', concept: 'lambda', q: '11. "Takes nothing, gives a T" and "takes a T, gives nothing" are:', options: ['Supplier and Consumer', 'Consumer and Supplier', 'Function and Predicate', 'Supplier and Function'], answer: 0, explain: 'Supplier.get() and Consumer.accept(t).' },
      { type: 'mcq', id: 'd19v2-q12', concept: 'lambda', v: { code: 'abstract class Op { abstract int go(int x); }\nOp o = x -> x + 1;', err: 'incompatible types' }, q: '12. <code>abstract class Op { abstract int go(int x); }</code> Why does <code>Op o = x -&gt; x + 1;</code> not compile?', options: ['x has no type', 'Lambdas implement functional <b>interfaces</b> only, not abstract classes', 'go must be public', 'int is not allowed'], answer: 1, explain: 'Use an anonymous class: new Op() { int go(int x) { return x + 1; } }.' },
      { type: 'predict', id: 'd19v2-q13', concept: 'generics', q: '13. What is printed?', v: { expr: true }, code: 'Stream.of("pear", "fig", "kiwi", "apple").sorted((a, b) -> a.length() != b.length() ? b.length() - a.length() : a.compareTo(b)).toList()', answer: '[apple, kiwi, pear, fig]', explain: 'Longest first; equal lengths alphabetically.' },
      { type: 'mcq', id: 'd19v2-q14', concept: 'wildcards', v: { use: ['fam'], code: 'List<Shape> xs = List.<Circle>of(new Circle(1));', err: 'incompatible types' }, q: '14. Which does <b>not</b> compile?', options: ['<code>List&lt;? extends Shape&gt; xs = List.&lt;Circle&gt;of(new Circle(1));</code>', '<code>List&lt;Shape&gt; xs = List.&lt;Shape&gt;of(new Circle(1));</code>', '<code>List&lt;Shape&gt; xs = List.&lt;Circle&gt;of(new Circle(1));</code>', '<code>List&lt;? super Circle&gt; xs = List.&lt;Shape&gt;of(new Circle(1));</code>'], answer: 2, explain: 'Generics are invariant without a wildcard.' },
      { type: 'mcq', id: 'd19v2-q15', concept: 'wildcards', v: { use: ['fam'], code: 'void f(List<? extends Shape> xs) { xs.add(new Circle(1)); }', err: 'incompatible types' }, q: '15. In <code>void f(List&lt;? extends Shape&gt; xs)</code>, who is the harmed caller that makes <code>xs.add(new Circle(1))</code> illegal?', options: ['List&lt;Shape&gt;', 'List&lt;Object&gt;', 'List&lt;Rectangle&gt;', 'List&lt;Circle&gt;'], answer: 2, explain: 'It is a legal argument, and it must not receive a Circle. List&lt;Object&gt; is not a legal argument at all.' },
      { type: 'mcq', id: 'd19v2-q16', concept: 'wildcards', q: '16. The most general parameter for something that tests each T: ', options: ['<code>Predicate&lt;T&gt;</code>', '<code>Predicate&lt;? extends T&gt;</code>', '<code>Predicate&lt;? super T&gt;</code>', '<code>Predicate&lt;?&gt;</code>'], answer: 2, explain: 'It consumes Ts.' },
      { type: 'mcq', id: 'd19v2-q17', concept: 'wildcards', q: '17. B extends A, and A implements Comparable&lt;A&gt;. For which bound may T be B?', v: { code: 'class A implements Comparable<A> { public int compareTo(A o) { return 0; } } class B extends A {}\n<T extends Comparable<? super T>> void ok(T t) {}\nok(new B()); System.out.println("ok");', out: 'ok' }, options: ['<code>&lt;T extends Comparable&lt;T&gt;&gt;</code> only', '<code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> only', 'both', 'neither'], answer: 1, explain: 'B is Comparable&lt;A&gt;, and A is a supertype of B. It is not Comparable&lt;B&gt;.' },
      { type: 'mcq', id: 'd19v2-q18', concept: 'design', q: '18. An immutable queue wraps a mutable one. What must <code>poll()</code> return?', options: ['The element', 'The new queue', 'Both, for example in a Pair', 'A boolean'], answer: 2, explain: 'The caller needs the element and the queue that is left.' }
    ] },

    { title: 'Repair map', mins: 15, stages: ['Consolidation'], blocks: [
      { type: 'table', head: ['Questions', 'Concept', 'Redo'], rows: [
        ['1–3', 'Interfaces; compile-time type in chains', '<a href="#/day/14?s=2">Day 14 §2</a>, <a href="#/day/14?s=4">§4</a>'],
        ['4–7', 'Dispatch, super, equals, covariant returns', '<a href="#/day/15?s=1">Day 15 §1</a>, <a href="#/day/15?s=3">§3</a>, <a href="#/day/15?s=4">§4</a>'],
        ['8', 'Abstract classes', '<a href="#/day/15?s=5">Day 15 §5</a>'],
        ['9–10', 'Generic headers, boxing', '<a href="#/day/16?s=2">Day 16 §2</a>, <a href="#/day/16?s=3">§3</a>'],
        ['11–13', 'Functional interfaces, comparators', '<a href="#/day/16?s=4">Day 16 §4</a>, <a href="#/day/16?s=5">§5</a>'],
        ['14–17', 'Invariance, wildcards, bounds', '<a href="#/day/17?s=1">Day 17 §1</a>, <a href="#/day/17?s=2">§2</a>, <a href="#/day/17?s=3">§3</a>, <a href="#/day/17?s=5">§5</a>'],
        ['18', 'Delegation', '<a href="#/day/18?s=2">Day 18 §2</a>']
      ] },
      { type: 'p', html: 'If 14–17 are the weak spot, you are in good company: they are most people\'s. Redo Day 17 §2 and §3 with paper, deriving the table at the end of §3 again from nothing.' }
    ] },

    { title: 'Timed section: 45 minutes, 26 marks', mins: 45, stages: ['Exam application'], blocks: [
      { type: 'note', kind: 'exam', title: 'Conditions', html: 'Set a timer for 45 minutes. Paper or a plain editor, no autocompletion, no notes. You may use <code>List</code>, <code>Optional</code>, streams, and <code>record Pair&lt;T, U&gt;(T t, U u) {}</code>. All classes immutable. Write something for every part; do not open a solution until the timer rings.' },
      { type: 'p', html: '<b>Story.</b> A library lends books. A <code>Loan</code> connects a book title with a borrower and a due day (an int). A <code>Library</code> holds the current loans. Later, generic <code>Task</code>s operate on it.' },
      { type: 'exercise', id: 'd19v2-t1', level: 3, kind: 'Timed: 6 marks', concept: 'classes', v: { post: J`System.out.println(new Loan("Dune", "ann", 12) + " | " + new Loan("Dune", "ann") + " | " + new Loan("Dune", "ann", 12).isFor("DUNE") + " | " + new Loan("Dune", "ann", 12).isOverdue(12) + new Loan("Dune", "ann", 12).isOverdue(13) + " | " + new Loan("Dune", "ann", 12).extend(7));`, out: 'Dune -> ann (due 12) | Dune -> ann (due 14) | true | falsetrue | Dune -> ann (due 19)' }, title: 'Question 1: Loan', prompt: 'Write class <code>Loan</code>. (a) [2] A constructor (title, borrower, due) and a constructor (title, borrower) which sets due to 14. (b) [1] <code>isFor(String title)</code>: is this a loan of that title, ignoring case? (c) [1] <code>isOverdue(int today)</code>: is today after the due day? (d) [1] <code>extend(int days)</code>. (e) [1] toString as in <code>Dune -&gt; ann (due 12)</code>.', hints: ['(Only after the timer.) The shorter constructor delegates with this(…). 14 deserves a name.'], solution: J`class Loan {
    private static final int DEFAULT_DUE = 14;
    private final String title;
    private final String borrower;
    private final int due;

    Loan(String title, String borrower, int due) {
        this.title = title;
        this.borrower = borrower;
        this.due = due;
    }

    Loan(String title, String borrower) {
        this(title, borrower, DEFAULT_DUE);
    }

    boolean isFor(String title) {
        return this.title.equalsIgnoreCase(title);
    }

    boolean isOverdue(int today) {
        return today > this.due;
    }

    Loan extend(int days) {
        return new Loan(this.title, this.borrower, this.due + days);
    }

    @Override
    public String toString() {
        return this.title + " -> " + this.borrower + " (due " + this.due + ")";
    }
}`, explain: '<b>Marks.</b> (a) 1 for private final fields and the main constructor, 1 for delegating with this(…). (b)–(e) 1 each. Lose a mark for == on Strings, for an extend that changes the object, and for any deviation in the output format.' },
      { type: 'exercise', id: 'd19v2-t2', level: 4, kind: 'Timed: 10 marks', concept: 'design', v: { pre: J`class Loan { private final String title, borrower; private final int due; Loan(String t, String b, int d) { title = t; borrower = b; due = d; } Loan(String t, String b) { this(t, b, 14); } boolean isFor(String t) { return title.equalsIgnoreCase(t); } boolean isOverdue(int x) { return x > due; } boolean isSameTitle(Loan o) { return o.isFor(title); } Loan extend(int d) { return new Loan(title, borrower, due + d); } public String toString() { return title + " -> " + borrower + " (due " + due + ")"; } }`, post: J`Library a = new Library(); Library b = a.lend(new Loan("Dune", "ann", 12)).lend(new Loan("Emma", "bob", 5));
System.out.println(b.find("dune") + " " + b.find("Ulysses") + " " + a.find("dune"));
System.out.println(b.lend(new Loan("DUNE", "cat", 20)).find("Dune"));
System.out.println(b.renew("emma", 10).find("Emma") + " " + b.giveBack("emma").find("Emma"));
System.out.println(b.overdue(6) + " " + b.overdue(1));`, out: 'Optional[Dune -> ann (due 12)] Optional.empty Optional.empty\nOptional[Dune -> ann (due 12)]\nOptional[Emma -> bob (due 15)] Optional.empty\n[Emma -> bob (due 5)] []' }, title: 'Question 2: Library', prompt: 'Write class <code>Library</code>, holding a List of loans. (a) [1] A constructor for an empty library. (b) [2] <code>find(String title)</code>: the loan for that title as an Optional. (c) [3] <code>lend(Loan loan, …)</code>: precisely, <code>lend(Loan)</code> adds the loan unless a loan for the <i>same title</i> exists, in which case the library is unchanged. Add a method to Loan if good design needs it. (d) [2] <code>giveBack(String title)</code> and <code>renew(String title, int days)</code>. (e) [2] <code>overdue(int today)</code>: a list of the overdue loans.', hints: ['(After the timer.) (c) "Does any loan clash with this one?" is a question for Loan: <code>isSameTitle(Loan other)</code>.', 'renew: map each loan to itself or to its extension.'], solution: J`// added to Loan (tell, don't ask):
//     boolean isSameTitle(Loan other) { return other.isFor(this.title); }

class Library {
    private final List<Loan> loans;

    Library() {
        this(List.<Loan>of());
    }

    private Library(List<Loan> loans) {
        this.loans = loans;
    }

    Optional<Loan> find(String title) {
        return this.loans.stream()
            .filter(l -> l.isFor(title))
            .findFirst();
    }

    Library lend(Loan loan) {
        return this.loans.stream().anyMatch(l -> l.isSameTitle(loan))
            ? this
            : new Library(Stream.concat(this.loans.stream(), Stream.of(loan)).toList());
    }

    Library giveBack(String title) {
        return new Library(this.loans.stream()
            .filter(l -> !l.isFor(title))
            .toList());
    }

    Library renew(String title, int days) {
        return new Library(this.loans.stream()
            .map(l -> l.isFor(title) ? l.extend(days) : l)
            .toList());
    }

    List<Loan> overdue(int today) {
        return this.loans.stream()
            .filter(l -> l.isOverdue(today))
            .toList();
    }
}`, explain: '<b>Marks.</b> (a) 1. (b) 1 for filter, 1 for findFirst/Optional. (c) 1 for the comparison placed in Loan, 1 for returning the unchanged library, 1 for a new Library otherwise. (d) 1 each. (e) 2, only 1 if a loop with a mutable list is used. Lose 2 overall if any method changes the existing library.' },
      { type: 'exercise', id: 'd19v2-t3', level: 4, kind: 'Timed: 10 marks', concept: 'generics', v: { use: ['rec'], post: J`Task<Integer> inc = new Inc(5);
System.out.println(inc.run(1));
System.out.println(Tasks.<Integer>all(List.of(new Inc(1), new Inc(2), Tasks.<Integer>skip("nothing to do"))).run(10));`, out: 'Pair[t=6, u=added 5]\nPair[t=13, u=added 1; added 2; nothing to do]' }, title: 'Question 3: generic tasks', prompt: 'A task works on some type T and returns <b>both</b> the new T and a message, without printing. (a) [3] Write the generic abstract class <code>Task&lt;T&gt;</code> with <code>run</code>. (b) [2] Write <code>Inc</code>, a task on Integers created with an amount: <code>new Inc(5).run(1)</code> gives <code>Pair[t=6, u=added 5]</code>. (c) [2] In a class <code>Tasks</code>, write the static generic method <code>skip(String message)</code>, returning a task that changes nothing and reports the message. (d) [3] Write the static generic method <code>all(List&lt;Task&lt;T&gt;&gt; tasks)</code>, returning one task that does them all in order and joins the messages with "; ". You may add a method to Task. Assume the list is not empty.', hints: ['(After the timer.) run returns Pair&lt;T, String&gt;.', '(d) like the Invoker of Day 18: combine two tasks into one, then reduce.'], solution: J`abstract class Task<T> {
    abstract Pair<T, String> run(T target);

    Task<T> then(Task<T> next) {
        Task<T> first = this;
        return new Task<T>() {
            @Override
            Pair<T, String> run(T target) {
                Pair<T, String> a = first.run(target);
                Pair<T, String> b = next.run(a.t());
                return new Pair<T, String>(b.t(), a.u() + "; " + b.u());
            }
        };
    }
}

class Inc extends Task<Integer> {
    private final int amount;

    Inc(int amount) {
        this.amount = amount;
    }

    @Override
    Pair<Integer, String> run(Integer target) {
        return new Pair<Integer, String>(target + this.amount, "added " + this.amount);
    }
}

class Tasks {
    static <T> Task<T> skip(String message) {
        return new Task<T>() {
            @Override
            Pair<T, String> run(T target) {
                return new Pair<T, String>(target, message);
            }
        };
    }

    static <T> Task<T> all(List<Task<T>> tasks) {
        return tasks.stream()
            .reduce((a, b) -> a.then(b))
            .orElse(Tasks.<T>skip(""));
    }
}`, explain: '<b>Marks.</b> (a) 1 for abstract and &lt;T&gt;, 2 for the exact header of run. (b) 1 for extends Task&lt;Integer&gt;, 1 for the pair. (c) 1 for the static generic header, 1 for the anonymous class. (d) 1 for combining two tasks, 1 for passing the first result to the second, 1 for reduce. "A result together with a message" is the idea of the course\'s Log class, which you meet on Day 23.' }
    ] },

    { title: 'Mark, log and learn', mins: 30, stages: ['Consolidation'], blocks: [
      { type: 'table', head: ['Score out of 26', 'Reading', 'Do next'], rows: [
        ['20 or more', 'Ready for the second half', 'Day 20 tomorrow'],
        ['15 to 19', 'Sound; one weak topic', 'Repair that topic today, then go on'],
        ['Below 15', 'Techniques known but not yet fast', 'Rewrite all three answers from a blank page tomorrow morning, then start Day 20']
      ] },
      { type: 'p', html: 'Record every lost mark in the <a href="#/progress">error log</a>, choosing the cause honestly, because each cause has a different cure:' },
      { type: 'table', head: ['Cause', 'Sounds like', 'Cure'], rows: [
        ['Concept', '"I did not know why that is an error."', 'Reread the section, then explain it aloud'],
        ['Recognition', '"I knew reduce but did not see that it applied."', 'Do the types-first routine on three more problems'],
        ['Syntax', '"I forgot &lt;T&gt; before the return type."', 'Write the pattern five times by hand'],
        ['Reading', '"It said ignoring case."', 'Underline every condition in the question'],
        ['Time', '"I never reached 3(d)."', 'Limit: marks × 1.7 minutes per part, then move on']
      ] },
      { type: 'note', kind: 'tip', html: '<b>About (c) in question 2.</b> If you wrote a getter <code>getTitle()</code> and compared titles inside Library, you lost the design mark. "Are you a loan of the same title?" is a question for Loan, so it becomes a method of Loan.' },
      { type: 'checklist', id: 'd19v2-mastery', title: 'Mastery checkpoint', items: ['12 or more of 18 on Checkpoint 3', '16 or more of 26 on the timed section', 'Every lost mark is in the error log with a cause', 'I rewrote the one answer that went worst, without looking'] },
      { type: 'p', html: 'Next: <a href="#/day/20">Day 20: Optional</a>. The second half of the module, functional programming, begins.' }
    ] }
  ]
}); })();
