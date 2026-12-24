(() => { const J = String.raw;
const POINT = J`class Point {
    private final double x;
    private final double y;

    Point(double x, double y) {
        this.x = x;
        this.y = y;
    }

    Point moveBy(double dx, double dy) {
        return new Point(this.x + dx, this.y + dy);
    }

    double distanceTo(Point other) {
        double dx = this.x - other.x;
        double dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    @Override
    public String toString() {
        return "(" + this.x + ", " + this.y + ")";
    }
}`;
const CIRCLE = J`class Circle {
    private final Point centre;
    private final double radius;

    Circle(Point centre, double radius) {
        this.centre = centre;
        this.radius = radius;
    }

    boolean contains(Point p) {
        return this.centre.distanceTo(p) < this.radius;
    }

    @Override
    public String toString() {
        return "circle at " + this.centre + " with radius " + this.radius;
    }
}`;
const FT = J`class FormattedText {
    private final String text;
    private final boolean isUnderlined;

    FormattedText(String text) {
        this(text, false);
    }

    private FormattedText(String text, boolean isUnderlined) {
        this.text = text;
        this.isUnderlined = isUnderlined;
    }

    FormattedText toggleUnderline() {
        return new FormattedText(this.text, !this.isUnderlined);
    }

    @Override
    public String toString() {
        return this.text + (this.isUnderlined ? "(underlined)" : "");
    }
}`;
registerLesson(12, {
  lib: { point: POINT, circle: CIRCLE, ft: FT },
  sections: [
    { title: 'The DRY principle and the idea of a subclass', mins: 30, stages: ['Motivation', 'Intuition'], blocks: [
      { type: 'recall', day: 11, sec: 4, html: 'A Circle <b>has a</b> Point: composition. Today adds a second relationship between classes, <b>is a</b>, and the judgement of when each is right.' },
      { type: 'p', html: 'You have a working Circle. Now you need circles with a colour. The obvious approach is to copy Circle, rename it FilledCircle, and add a colour field. It works for a day. Then someone finds a bug in <code>contains</code>, fixes it in Circle, and the copy in FilledCircle stays broken.' },
      { type: 'p', html: 'Lecture 3 quotes the <g>DRY</g> principle, Don\'t Repeat Yourself: each piece of knowledge should have a single home in the program. Copy-paste gives it two.' },
      { type: 'p', html: '<g>inheritance</g> removes the copy. You declare that a FilledCircle <i>is</i> a Circle with something extra, and write only the extra. The existing class is the <b>superclass</b> (parent); the new one is the <b>subclass</b> (child).' },
      { type: 'p', html: '<b>Analogy:</b> a rental agreement that begins "all terms of the standard contract apply, plus the following". Nobody retypes the standard contract, and if it is corrected, every agreement based on it is corrected too. Where the analogy fails: a subclass can also <i>replace</i> an inherited method with its own version (section 5), and it may never remove one.' },
      { type: 'table', head: ['Relationship', 'Test sentence', 'Java', 'Example'], rows: [
        ['<g t="has-a">has-a</g>', '"A Circle has a Point"', 'a field', '<code>private final Point centre;</code>'],
        ['<g>is-a</g>', '"A FilledCircle is a Circle"', '<code>extends</code>', '<code>class FilledCircle extends Circle</code>']
      ] },
      { type: 'note', kind: 'tip', html: 'Say the sentence aloud before choosing. "A Circle is a Point"? Nonsense, so a circle must not extend Point, however convenient it would be to inherit the coordinates.' }
    ] },

    { title: 'extends and super: syntax and construction', mins: 45, stages: ['Syntax breakdown', 'Execution walkthrough'], blocks: [
      { type: 'explain', title: 'FilledCircle', v: { use: ['point', 'circle'], post: 'new FilledCircle(new Point(0, 0), 2, "blue").contains(new Point(1, 1))', out: 'true' }, code: J`class FilledCircle extends Circle {
    private final String colour;

    FilledCircle(Point centre, double radius, String colour) {
        super(centre, radius);
        this.colour = colour;
    }
}`, notes: {
        '1': '<code>extends Circle</code> makes FilledCircle a subclass. It automatically has every non-private method of Circle, here <code>contains</code> and <code>toString</code>, without any of them being written again.',
        '2': 'Only the <b>extra</b> data is declared. A FilledCircle object still physically contains a centre and a radius: they are part of the Circle inside it.',
        '4': '<b>Constructors are not inherited</b>, so we write one. It takes everything needed to build the whole object, including the parent\'s part.',
        '5': '<code><g>super</g>(centre, radius)</code> calls the parent\'s constructor to set up the parent\'s part. We cannot write <code>this.centre = centre</code>, because centre is private to Circle: the <g>abstraction barrier</g> exists between parent and child too. Like <code>this(...)</code>, it must be the first statement.',
        '6': 'Then the child sets up its own field.'
      } },
      { type: 'code', lang: 'jshell', v: { use: ['point', 'circle'], pre: J`class FilledCircle extends Circle { private final String colour; FilledCircle(Point c, double r, String colour) { super(c, r); this.colour = colour; } }` }, code: J`jshell> FilledCircle fc = new FilledCircle(new Point(0, 0), 2, "blue")
fc ==> circle at (0.0, 0.0) with radius 2.0
jshell> fc.contains(new Point(1, 1))
$.. ==> true`, caption: 'contains and toString were never written in FilledCircle: both are inherited' },
      { type: 'trace', title: 'What new FilledCircle(...) does', v: false, code: J`FilledCircle fc = new FilledCircle(new Point(0, 0), 2, "blue");
// FilledCircle constructor:
//     super(centre, radius);
// Circle constructor:
//     this.centre = centre;  this.radius = radius;
//     this.colour = colour;   (back in FilledCircle)`, steps: [
        { line: 1, note: 'Arguments first: the Point is created. Then <code>new</code> allocates <b>one</b> object, with room for the parent\'s fields and the child\'s.', vars: { caller: [['fc', '(not yet)']] }, heap: [['#1', 'Point (0.0, 0.0)'], ['#2', 'FilledCircle [Circle part: centre=?, radius=?] [own part: colour=?]']] },
        { line: 3, note: 'The FilledCircle constructor starts, and its first act is to call the Circle constructor.', vars: { FilledCircle: [['centre', '→ #1'], ['radius', '2.0'], ['colour', '"blue"']] }, heap: [['#1', 'Point (0.0, 0.0)'], ['#2', 'FilledCircle [Circle part: centre=?, radius=?] [own part: colour=?]']] },
        { line: 5, note: 'The Circle constructor fills in the Circle part of the <b>same object</b> #2. There are not two objects.', vars: { FilledCircle: [['centre', '→ #1'], ['radius', '2.0'], ['colour', '"blue"']], Circle: [['this', '→ #2']] }, heap: [['#1', 'Point (0.0, 0.0)'], ['#2', 'FilledCircle [Circle part: centre=→ #1, radius=2.0] [own part: colour=?]']] },
        { line: 6, note: 'Back in the child: set its own field. Construction is complete, parent part first.', vars: { caller: [['fc', '→ #2']] }, heap: [['#1', 'Point (0.0, 0.0)'], ['#2', 'FilledCircle [Circle part: centre=→ #1, radius=2.0] [own part: colour="blue"]']] }
      ] },
      { type: 'h', text: 'What if you leave out super(...)?' },
      { type: 'p', html: 'Java inserts a silent <code>super();</code> with no arguments. If the parent has no such constructor, as here, you get a compile error about a constructor you never mentioned:' },
      { type: 'code', v: { use: ['point', 'circle'], err: '?? unresolved' }, code: J`class BadCircle extends Circle {
    BadCircle() {
        System.out.println("hi");     // Java tries super() first, and Circle has no Circle()
    }
}`, caption: 'constructor Circle in class Circle cannot be applied to given types' },
      { type: 'h', text: 'Object: the ancestor of everything' },
      { type: 'p', html: 'A class with no <code>extends</code> automatically extends <code>Object</code>. So the family tree here is Object ← Circle ← FilledCircle. That is where <code>toString()</code> comes from in classes where you did not write one, and why your own version is marked <code>@Override</code>: it replaces the one inherited from Object. A class can have only <b>one</b> direct parent: <code>class A extends B, C</code> is illegal.' },
      { type: 'mcq', id: 'd12v2-m1', concept: 'inherit', v: { code: 'class A { A() { System.out.print("A"); } } class B extends A { B() { System.out.print("B"); } } class C extends B { C() { System.out.print("C"); } }\nnew C();', out: 'ABC' }, q: 'class A\'s constructor prints "A", class B extends A prints "B", class C extends B prints "C". What does <code>new C()</code> print?', options: ['C', 'CBA', 'ABC', 'Compile error: super() is missing'], answer: 2, explain: 'Each constructor first runs its parent\'s constructor, here through the silent super(). So the oldest ancestor finishes first.' }
    ] },

    { title: 'is-a means "usable as": substitutability', mins: 25, stages: ['Technical', 'Contrast'], blocks: [
      { type: 'p', html: 'Because every FilledCircle is a Circle, Java lets you use one <b>anywhere a Circle is expected</b>: stored in a Circle variable, passed to a Circle parameter, placed in a <code>List&lt;Circle&gt;</code>.' },
      { type: 'code', v: { use: ['point', 'circle'], pre: J`class FilledCircle extends Circle { private final String colour; FilledCircle(Point c, double r, String colour) { super(c, r); this.colour = colour; } String getColour() { return this.colour; } }`, post: 'System.out.println(n)', out: '1' }, code: J`Circle c = new FilledCircle(new Point(0, 0), 2, "blue");      // fine

long n = Stream.of(new Circle(new Point(0, 0), 1),
                   new FilledCircle(new Point(0, 0), 2, "red"))
    .filter(s -> s.contains(new Point(1, 1)))
    .count();` },
      { type: 'p', html: 'It does <b>not</b> work the other way. A Circle is not necessarily a FilledCircle; it may have no colour:' },
      { type: 'code', v: { use: ['point', 'circle'], pre: J`class FilledCircle extends Circle { private final String colour; FilledCircle(Point c, double r, String colour) { super(c, r); this.colour = colour; } String getColour() { return this.colour; } }`, err: ['Circle cannot be converted to FilledCircle', 'cannot find symbol'] }, code: J`FilledCircle f = new Circle(new Point(0, 0), 2);   // incompatible types: Circle cannot be converted to FilledCircle

Circle c = new FilledCircle(new Point(0, 0), 2, "blue");
c.getColour();                                     // cannot find symbol: Circle has no getColour()` },
      { type: 'p', html: 'The last error is subtle and important. The object really <i>is</i> a FilledCircle and really does have a colour. But the variable\'s declared type is Circle, and the compiler allows only what every Circle can do. Day 14 makes this distinction (declared type versus actual object) the centre of attention. For now remember: <b>the variable\'s type decides which methods you may call</b>.' },
      { type: 'table', head: ['Assignment', 'OK?', 'Because'], rows: [
        ['child object → parent variable', 'yes', 'every child is a parent'],
        ['parent object → child variable', 'no', 'a parent may lack the child\'s extras'],
        ['int → double (Day 2)', 'yes', 'the same idea: every int fits in a double']
      ] }
    ] },

    { title: 'private, protected and the child\'s access to its parent', mins: 40, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'We want <code>fc.fillColour("red")</code>: a new FilledCircle with the same centre and radius but another colour (immutability again). To build it we need the parent\'s centre and radius, which are private to Circle. There are two solutions, and Lecture 3 shows both.' },
      { type: 'h', text: 'Solution 1: protected fields' },
      { type: 'p', html: '<g>protected</g> sits between private and public: visible to subclasses (and to every class in the same package, that is, the same folder of code).' },
      { type: 'code', v: { use: ['point'], post: 'System.out.println(new FilledCircle(new Point(0,0), 2, "blue").fillColour("red").colour())', out: 'red' }, code: J`class Circle {
    protected final Point centre;       // subclasses may read these
    protected final double radius;

    Circle(Point centre, double radius) {
        this.centre = centre;
        this.radius = radius;
    }
}

class FilledCircle extends Circle {
    private final String colour;

    FilledCircle(Point centre, double radius, String colour) {
        super(centre, radius);
        this.colour = colour;
    }

    FilledCircle fillColour(String colour) {
        return new FilledCircle(super.centre, super.radius, colour);
    }

    String colour() {
        return this.colour;
    }
}` },
      { type: 'p', html: '<code>super.centre</code> means "the centre field from my parent part"; <code>this.centre</code> would also work. The cost: Circle\'s data representation is now known to all subclasses, so changing it may break them. We have lowered the barrier.' },
      { type: 'h', text: 'Solution 2: keep the fields private, pass the whole circle' },
      { type: 'code', v: { use: ['point'], post: 'System.out.println(new FilledCircle(new Point(0,0), 2, "blue").fillColour("red"))', out: 'filled circle at (0.0, 0.0) with radius 2.0, red' }, code: J`class Circle {
    private final Point centre;
    private final double radius;

    Circle(Point centre, double radius) {
        this.centre = centre;
        this.radius = radius;
    }

    protected Circle(Circle other) {            // "copy constructor", for subclasses
        this(other.centre, other.radius);
    }

    @Override
    public String toString() {
        return "circle at " + this.centre + " with radius " + this.radius;
    }
}

class FilledCircle extends Circle {
    private final String colour;

    FilledCircle(Point centre, double radius, String colour) {
        super(centre, radius);
        this.colour = colour;
    }

    private FilledCircle(FilledCircle fc, String colour) {
        super(fc);                              // a FilledCircle is a Circle, so it fits
        this.colour = colour;
    }

    FilledCircle fillColour(String colour) {
        return new FilledCircle(this, colour);
    }

    @Override
    public String toString() {
        return "filled " + super.toString() + ", " + this.colour;
    }
}` },
      { type: 'p', html: 'Read <code>fillColour</code> as "a circle like me, but with this colour". The child never sees the centre or radius; it hands <i>itself</i> to its parent and says "copy your part". This is better encapsulation: only Circle knows what a circle consists of. Notice how it uses three ideas at once: <code>super(...)</code>, substitutability (a FilledCircle passed as a Circle), and private access within the same class (<code>other.centre</code> inside Circle).' },
      { type: 'table', head: ['Modifier', 'Same class', 'Same package', 'Subclass elsewhere', 'Everywhere'], rows: [
        ['<code>private</code>', '✓', '', '', ''],
        ['(none written)', '✓', '✓', '', ''],
        ['<code>protected</code>', '✓', '✓', '✓', ''],
        ['<code>public</code>', '✓', '✓', '✓', '✓']
      ] },
      { type: 'mcq', id: 'd12v2-m2', concept: 'inherit', q: 'Which is the strongest argument for solution 2?', options: ['It is shorter', 'If Circle changes how it stores its data, FilledCircle needs no change', 'protected fields cannot be final', 'super(...) cannot take two arguments'], answer: 1, explain: 'It is actually longer. What you buy is independence: the same benefit encapsulation always gives.' }
    ] },

    { title: 'Overriding: replacing an inherited method', mins: 40, stages: ['Technical', 'Syntax breakdown', 'Worked examples'], blocks: [
      { type: 'p', html: 'A FilledCircle inherits Circle\'s toString, which never mentions the colour. The child can supply its own version of a method it inherits. This is <g>overriding</g>.' },
      { type: 'code', v: { use: ['point', 'circle'], post: 'System.out.println(new Circle(new Point(1, 1), 1)); System.out.println(new FilledCircle(new Point(1, 1), 1, "blue"));', out: 'circle at (1.0, 1.0) with radius 1.0\nfilled circle at (1.0, 1.0) with radius 1.0, blue' }, code: J`class FilledCircle extends Circle {
    private final String colour;

    FilledCircle(Point centre, double radius, String colour) {
        super(centre, radius);
        this.colour = colour;
    }

    @Override
    public String toString() {
        return "filled " + super.toString() + ", " + this.colour;
    }
}` },
      { type: 'p', html: '<code>super.toString()</code> calls the <b>parent\'s</b> version, so the child extends the behaviour rather than rewriting it: DRY once more. If you wrote <code>this.toString()</code> or just <code>toString()</code> there, the method would call itself for ever: recursion with no base case, and a StackOverflowError (Day 5).' },
      { type: 'h', text: 'The rules for a valid override' },
      { type: 'table', head: ['Rule', 'If broken'], rows: [
        ['Same name and same parameter types', 'It is not an override at all but a separate, overloaded method. No error unless you wrote @Override.'],
        ['Return type the same (or a subtype, Day 15)', 'Compile error: return type is not compatible'],
        ['Access at least as wide as the parent\'s', 'Compile error: attempting to assign weaker access privileges'],
        ['The parent\'s method is not <code>private</code>, <code>static</code> or <code>final</code>', 'Those cannot be overridden']
      ] },
      { type: 'p', html: 'The third rule explains a mystery from Day 7: why must toString be <code>public</code>? Because Object\'s toString is public, and an override may not be less accessible than what it replaces. (Think of substitutability: if every Object lets anyone call toString, a Point must too.)' },
      { type: 'code', v: { err: ['weaker access privileges', 'does not override or implement a method from a supertype'] }, code: J`class A {
    String toString() { return "A"; }            // error: attempting to assign weaker access privileges; was public
}

class B {
    @Override
    public String tostring() { return "B"; }     // error: method does not override or implement a method from a supertype
}` },
      { type: 'note', kind: 'tip', html: 'Always write <code>@Override</code>. It turns a silent mistake (misspelt name, wrong parameter type) into a compile error that names the line.' },
      { type: 'predict', id: 'd12v2-p1', concept: 'inherit', rows: 3, q: 'What is printed?', code: J`class Animal {
    String sound() { return "..."; }
    String speak() { return "I say " + this.sound(); }
}
class Dog extends Animal {
    @Override
    String sound() { return "woof"; }
}
System.out.println(new Animal().speak());
System.out.println(new Dog().speak());`, answer: 'I say ...\nI say woof', explain: 'Dog inherits speak, whose code says this.sound(). When speak runs for a Dog, this is a Dog, so the Dog version of sound is used, even though that line was written in Animal. Parent code can therefore call child behaviour. This is dynamic binding, the main subject of Day 15.' }
    ] },

    { title: 'Overloading: same name, different parameters', mins: 35, stages: ['Technical', 'Contrast', 'Worked examples'], blocks: [
      { type: 'recall', day: 8, sec: 4, html: 'You overloaded <b>constructors</b>. Methods can be overloaded in the same way.' },
      { type: 'p', html: '<g>overloading</g> means several methods with the same name but <b>different signatures</b>. The signature is the name plus the number, types and order of the parameters. Return types, parameter names and access modifiers are <b>not</b> part of it. The lecture gives Circle two versions of contains:' },
      { type: 'code', v: { use: ['point'], post: 'Circle c = new Circle(new Point(0, 0), 2); System.out.println(c.contains(new Point(1, 1)) + " " + c.contains(new Circle(new Point(1, 1), 2)));', out: 'true false' }, code: J`class Circle {
    private final Point centre;
    private final double radius;

    Circle(Point centre, double radius) {
        this.centre = centre;
        this.radius = radius;
    }

    boolean contains(Point p) {
        return this.centre.distanceTo(p) < this.radius;
    }

    boolean contains(Circle c) {       // is c completely inside me?
        return this.centre.distanceTo(c.centre) + c.radius < this.radius;
    }
}` },
      { type: 'p', html: 'The compiler looks at the argument types in each call and picks the matching version. It must be able to tell them apart from the arguments alone, which is why the return type does not count: in a statement like <code>f(3);</code> nothing shows which return type you want.' },
      { type: 'exercise', id: 'd12v2-e1', level: 2, kind: 'Prediction', concept: 'inherit', v: { code: 'class A1 { void f(int x) {} void f(boolean y) {} }\nclass A5 { void f(int x, String s) {} void f(String s, int y) {} }\nclass A2 { void f(int x) {} void f(int y) {} }\nclass A3 { private void f(int x) {} void f(int y) {} }\nclass A4 { int f(int x) { return x; } void f(int y) {} }', err: ['method f(int) is already defined in class A2', 'method f(int) is already defined in class A3', 'method f(int) is already defined in class A4'] }, title: 'Recitation 2, Question 3', prompt: 'Which of these pairs of methods can live in the same class?<br>(a) <code>void f(int x)</code> and <code>void f(boolean y)</code><br>(b) <code>void f(int x)</code> and <code>void f(int y)</code><br>(c) <code>private void f(int x)</code> and <code>void f(int y)</code><br>(d) <code>int f(int x)</code> and <code>void f(int y)</code><br>(e) <code>void f(int x, String s)</code> and <code>void f(String s, int y)</code>', hints: ['Cross out everything that is not part of the signature: names, modifiers, return types. Compare what is left.'], solution: '(a) yes: f(int) and f(boolean)\n(b) no:  f(int) twice; parameter names do not count\n(c) no:  f(int) twice; access modifiers do not count\n(d) no:  f(int) twice; return types do not count\n(e) yes: f(int, String) and f(String, int); order counts\nThe error in b, c, d: "method f(int) is already defined in class ..."', solLang: 'text' },
      { type: 'h', text: 'Overloading versus overriding' },
      { type: 'table', head: ['', 'Overloading', 'Overriding'], rows: [
        ['Where', 'usually the same class', 'a subclass and its superclass'],
        ['Name', 'same', 'same'],
        ['Parameters', '<b>different</b>', '<b>the same</b>'],
        ['Return type', 'anything', 'same, or a subtype'],
        ['Purpose', 'one idea, several kinds of input', 'replace inherited behaviour'],
        ['Who chooses the version?', 'the compiler, from the argument types', 'the running program, from the object (Day 15)'],
        ['Annotation', 'none', '<code>@Override</code>']
      ] },
      { type: 'p', html: 'A memory hook: over<b>load</b> = load more methods onto one name; over<b>ride</b> = the child\'s version rides over the parent\'s.' },
      { type: 'exercise', id: 'd12v2-e2', level: 2, kind: 'Syntax recognition', concept: 'inherit', v: { code: 'class A { void m(int x) {} void m(String s) {} String n(A a) { return ""; } public String toString() { return ""; } }\nclass B extends A { void m(int y) {} void m(int a, int b) {} String n(B b) { return ""; } }', ok: true }, title: 'Overload or override?', prompt: 'Class A has <code>void m(int x)</code>, <code>void m(String s)</code>, <code>String n(A a)</code> and <code>public String toString()</code>. Class B extends A and has <code>void m(int y)</code>, <code>void m(int a, int b)</code> and <code>String n(B b)</code>. Classify each method of B, and A\'s toString.', hints: ['Compare parameter types exactly. Is B the same type as A?'], solution: 'A.toString()      overrides Object.toString()\nB.m(int)          overrides A.m(int) (the parameter name is irrelevant)\nB.m(int, int)     overloads m\nB.n(B)            overloads n: B and A are different types, even though B is a subclass.\n                  B now has two versions, n(A) inherited and n(B) its own.', solLang: 'text', explain: 'The last case is the classic exam trap. Writing @Override on n(B) would have exposed it: "method does not override or implement a method from a supertype".' }
    ] },

    { title: 'When inheritance is wrong: PlainText and FormattedText', mins: 35, stages: ['Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'Recitation 2, Question 4 is a lesson in judgement. FormattedText holds text that can be underlined:' },
      { type: 'code', v: { post: 'System.out.println(new FormattedText("cs2030").toggleUnderline() + " " + new FormattedText("cs2030").toggleUnderline().toggleUnderline())', out: 'cs2030(underlined) cs2030' }, code: FT },
      { type: 'steps', title: 'Should PlainText extend FormattedText?', intro: 'PlainText is text that is never underlined. "A FormattedText that is always not underlined" sounds like an is-a.', steps: [
        { html: 'It is easy to write. Override toggleUnderline to do nothing:', v: { use: ['ft'], post: 'new PlainText("cs2030").toggleUnderline()', out: 'cs2030' }, code: J`class PlainText extends FormattedText {
    PlainText(String text) {
        super(text);
    }

    @Override
    PlainText toggleUnderline() {
        return this;
    }
}` },
        { html: 'It compiles. Now consider a client method, written by somebody who has only ever heard of FormattedText:', code: J`void toggleTwice(FormattedText ft) {
    System.out.println(ft.toggleUnderline());
    System.out.println(ft.toggleUnderline().toggleUnderline());
}` },
        { html: 'With a FormattedText it prints <code>cs2030(underlined)</code> then <code>cs2030</code>. The name promises a toggle, and it toggles.' },
        { html: 'Pass a PlainText, which Java allows since it is a subclass. It prints <code>cs2030</code> twice. <b>The client\'s reasonable expectation is broken</b>, although every line compiled.' },
        { html: 'This violates the <b>Liskov Substitution Principle</b> (<g>LSP</g>): an object of a subclass must be usable wherever the superclass is expected <i>without surprising the client</i>. The compiler checks that the methods exist. It cannot check that they behave as promised. That is your job.' },
        { html: '<b>The repair.</b> The recitation\'s suggestion is to turn it round: PlainText is the parent, offering only what every text can do. FormattedText extends it and adds toggling. Then toggleTwice cannot even be called with a PlainText, because PlainText has no toggleUnderline.' }
      ] },
      { type: 'exercise', id: 'd12v2-e3', level: 3, kind: 'Implementation', concept: 'inherit', v: { post: 'System.out.println(new PlainText("hi") + " " + new FormattedText("hi").toggleUnderline() + " " + new FormattedText("hi").toggleUnderline().toggleUnderline());', out: 'hi hi(underlined) hi' }, title: 'Turn the hierarchy round', prompt: 'Write PlainText (text, toString) and FormattedText extends PlainText (adds the underline flag and toggleUnderline). Keep every field private. Output must match the original.', hints: ['toggleUnderline must build a new FormattedText with the same text, but text is private to the parent.', 'Use the copy-constructor technique from section 4: <code>protected PlainText(PlainText other)</code>.'], solution: J`class PlainText {
    private final String text;

    PlainText(String text) {
        this.text = text;
    }

    protected PlainText(PlainText other) {
        this(other.text);
    }

    @Override
    public String toString() {
        return this.text;
    }
}

class FormattedText extends PlainText {
    private final boolean isUnderlined;

    FormattedText(String text) {
        super(text);
        this.isUnderlined = false;
    }

    private FormattedText(FormattedText other, boolean isUnderlined) {
        super(other);
        this.isUnderlined = isUnderlined;
    }

    FormattedText toggleUnderline() {
        return new FormattedText(this, !this.isUnderlined);
    }

    @Override
    public String toString() {
        return super.toString() + (this.isUnderlined ? "(underlined)" : "");
    }
}` },
      { type: 'mcq', id: 'd12v2-m3', concept: 'inherit', q: 'Bird has <code>Bird fly(double km)</code>. Someone writes <code>class Penguin extends Bird</code> whose fly throws an exception. What is the best criticism?', options: ['A subclass may not override methods', 'Code that works for any Bird will fail for a Penguin, so a Penguin is not substitutable for this Bird', 'Exceptions are not allowed in overriding methods', 'Penguins are birds, so the design is right'], answer: 1, explain: 'In biology a penguin is a bird. In this program "Bird" means "something that can fly", and a penguin is not. is-a is about behaviour, not vocabulary.' }
    ] },

    { title: 'Practice, exam connection and consolidation', mins: 50, stages: ['Independent practice', 'Exam application', 'Consolidation'], blocks: [
      { type: 'predict', id: 'd12v2-p2', concept: 'inherit', rows: 4, q: 'What is printed?', code: J`class A {
    A() { System.out.println("A()"); }
    String who() { return "A"; }
}
class B extends A {
    B(int x) { System.out.println("B(" + x + ")"); }
    B() { this(7); System.out.println("B()"); }
    @Override
    String who() { return "B>" + super.who(); }
}
System.out.println(new B().who());`, answer: 'A()\nB(7)\nB()\nB>A', explain: 'new B() starts B(), which delegates to B(int). B(int) has no explicit super call, so A() runs first. Then B(int) prints, then control returns to B(). When a constructor starts with this(...), the parent constructor is called by the constructor it delegates to, once only.' },
      { type: 'exercise', id: 'd12v2-e4', level: 2, kind: 'Debugging', concept: 'inherit', v: { post: 'System.out.println(new Manager("Ann", 3))', out: 'Ann (manages 3)' }, title: 'Four errors', prompt: 'Find the four compile errors and fix them while keeping name private.', code: J`class Employee {
    private final String name;
    Employee(String name) { this.name = name; }
    public String toString() { return this.name; }
}
class Manager extends Employee {
    private final int team;
    Manager(String name, int team) {
        this.team = team;
        super(name);
    }
    @Override
    String toString() { return this.name + " (manages " + team + ")"; }
    @Override
    String tostring() { return "manager"; }
}`, hints: ['Order of statements in a constructor.', 'Compare access modifiers with the parent\'s.', 'Can Manager see name?', 'What does the last @Override override?'], solution: J`class Employee {
    private final String name;
    Employee(String name) { this.name = name; }
    @Override
    public String toString() { return this.name; }
}
class Manager extends Employee {
    private final int team;
    Manager(String name, int team) {
        super(name);                       // 1. super(...) must come first
        this.team = team;
    }
    @Override
    public String toString() {             // 2. must be public
        return super.toString() + " (manages " + this.team + ")";   // 3. name is private: use super.toString()
    }
}                                          // 4. tostring overrides nothing: removed` },
      { type: 'exercise', id: 'd12v2-e5', level: 3, kind: 'Implementation', concept: 'inherit', v: { post: 'Account a = new SavingsAccount("S1", 1000, 0.05); System.out.println(a); System.out.println(new SavingsAccount("S1", 1000, 0.05).addInterest()); System.out.println(new Account("A1", 50));', out: 'S1: $1000.0 at 0.05\nS1: $1050.0 at 0.05\nA1: $50.0' }, title: 'Savings account', prompt: 'Account has a private id and balance and displays as <code>A1: $50.0</code>. SavingsAccount is an Account with an interest rate; it displays as <code>S1: $1000.0 at 0.05</code> and has <code>addInterest()</code>, returning a new SavingsAccount whose balance has grown by the rate. Fields stay private.', hints: ['The child cannot read the balance. Which class should know how to grow a balance by a rate?', 'Give Account a protected constructor <code>Account(Account other, double rate)</code> that copies the id and grows the balance.'], solution: J`class Account {
    private final String id;
    private final double balance;

    Account(String id, double balance) {
        this.id = id;
        this.balance = balance;
    }

    protected Account(Account other, double growth) {
        this(other.id, other.balance * (1 + growth));
    }

    @Override
    public String toString() {
        return this.id + ": $" + this.balance;
    }
}

class SavingsAccount extends Account {
    private final double rate;

    SavingsAccount(String id, double balance, double rate) {
        super(id, balance);
        this.rate = rate;
    }

    private SavingsAccount(SavingsAccount other) {
        super(other, other.rate);
        this.rate = other.rate;
    }

    SavingsAccount addInterest() {
        return new SavingsAccount(this);
    }

    @Override
    public String toString() {
        return super.toString() + " at " + this.rate;
    }
}` },
      { type: 'exercise', id: 'd12v2-e6', level: 4, kind: 'Exam transfer', concept: 'inherit', v: { code: 'class A { public Object mn(A v) { return ""; } public Object mn(Object v) { return ""; } }\nclass B extends A { public int mn(B v) { return 1; } public String mn(Object v) { return ""; } }', ok: true }, title: 'Which pairs are related? (after 2425S2 Q6)', prompt: 'Class A has <code>t1 mn(A v)</code> and <code>t2 mn(Object v)</code>. Class B extends A and has <code>t3 mn(B v)</code> and <code>t4 mn(Object v)</code>, where t1 to t4 are return types. For everything to compile, must there be any relationship between t1 and t3? Between t2 and t4?', hints: ['First decide, for each method of B, whether it overrides or overloads.', 'Return types matter only for overriding.'], solution: 'mn(B) in B has a different parameter type from mn(A) and mn(Object): it is an\noverload. So t3 is unrestricted; there is no required relation with t1.\n\nmn(Object) in B has exactly the signature of mn(Object) in A: it overrides it.\nSo t4 must be t2 or a subtype of t2 (t4 <: t2). That is the only constraint.\n(Reference types assumed for t2 and t4.)', solLang: 'text', explain: 'Overload or override first, return type second. Day 15 explains why a subtype is allowed.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'extends = is-a. A child gets all non-private methods and adds or replaces.',
        'Constructors are not inherited; <code>super(...)</code> comes first, and is inserted silently if missing.',
        'A child object can go in a parent variable, never the reverse. The variable\'s type limits what you can call.',
        'Prefer private fields plus a protected copy constructor to protected fields.',
        'Overload: same name, different parameters. Override: same signature in a subclass, use <code>@Override</code>, not less accessible.',
        'Inherit only if the child can stand in for the parent without surprising anyone (LSP). Otherwise use has-a.'
      ] },
      { type: 'mcq', id: 'd12v2-m4', concept: 'inherit', v: { code: 'class A { private int f() { return 1; } int g() { return this.f(); } } class B extends A { int f() { return 2; } }\nSystem.out.println(new B().g());', out: '1' }, q: 'A has <code>private int f() { return 1; }</code> and <code>int g() { return this.f(); }</code>. B extends A and declares <code>int f() { return 2; }</code>. What is <code>new B().g()</code>?', options: ['1', '2', 'Compile error', 'StackOverflowError'], answer: 0, explain: 'A private method is invisible to B, so B\'s f is an unrelated new method, not an override. g calls A\'s own f. If f were not private, the answer would be 2, as in the Animal example.' },
      { type: 'mcq', id: 'd12v2-m5', concept: 'inherit', q: 'Which should be modelled with inheritance?', options: ['Car and Engine', 'Library and Book', 'Order and PriorityOrder', 'Student and Address'], answer: 2, explain: 'A PriorityOrder is an Order. The others are has-a relationships.' },
      { type: 'checklist', id: 'd12v2-mastery', title: 'Mastery checkpoint', items: ['FilledCircle written from memory with super(...) and an overriding toString', 'All five Recitation 2 Q3 pairs judged correctly', 'I can explain what goes wrong in toggleTwice with a PlainText', 'I can state three differences between overloading and overriding'] },
      { type: 'p', html: 'Next: <a href="#/day/13">Day 13: Checkpoint 2 and a design project</a>.' }
    ] }
  ]
}); })();
