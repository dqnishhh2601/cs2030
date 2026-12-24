(() => { const J = String.raw;
const GEO = J`class Point {
    private final double x; private final double y;
    Point(double x, double y) { this.x = x; this.y = y; }
    double distanceTo(Point o) { return Math.sqrt((x - o.x) * (x - o.x) + (y - o.y) * (y - o.y)); }
    Point midPoint(Point o) { return new Point((x + o.x) / 2, (y + o.y) / 2); }
    public String toString() { return "(" + x + ", " + y + ")"; }
}
class Circle {
    private final Point centre; private final double radius;
    Circle(Point centre, double radius) { this.centre = centre; this.radius = radius; }
    boolean contains(Point p) { return centre.distanceTo(p) <= radius; }
    double getArea() { return Math.PI * radius * radius; }
    public String toString() { return "Circle at " + centre + " with radius " + radius; }
}`;
const OPTC = J`Optional<Circle> circleOn(Point p, Point q) {
    double d = p.distanceTo(q);
    return d < 1E-9
        ? Optional.<Circle>empty()
        : Optional.<Circle>of(new Circle(p.midPoint(q), d / 2));
}`;
const DIR = J`record Staff(String name, Optional<String> boss, Optional<Integer> phone) {}
List<Staff> all = List.of(new Staff("ann", Optional.empty(), Optional.of(9111)), new Staff("bob", Optional.of("ann"), Optional.empty()), new Staff("cat", Optional.of("bob"), Optional.of(9333)), new Staff("dan", Optional.of("zed"), Optional.empty()));
Optional<Staff> find(String name) { return all.stream().filter(s -> s.name().equals(name)).findFirst(); }`;
registerLesson(20, {
  lib: { geo: GEO, optc: OPTC, dir: DIR },
  sections: [
    { title: 'null: a value that is not there, until it explodes', mins: 35, stages: ['Motivation', 'Intuition', 'Execution walkthrough'], blocks: [
      { type: 'recall', day: 7, sec: 3, html: 'A variable of a class type holds an arrow to an object. There is one special arrow that points at nothing: <code>null</code>.' },
      { type: 'p', html: 'Until now, methods that might have no answer returned an Optional, and you used it without asking why (Day 10). Lecture 7 starts with the alternative, so that you see the problem before the cure.' },
      { type: 'p', html: 'A method takes two points and returns the circle that has them at opposite ends of its diameter. If the two points coincide there is no such circle. A traditional programmer returns null:' },
      { type: 'code', v: { use: ['geo'], post: 'System.out.println(circleOn(new Point(0, 0), new Point(2, 0)));', out: 'Circle at (1.0, 0.0) with radius 1.0' }, code: J`Circle circleOn(Point p, Point q) {
    double d = p.distanceTo(q);
    if (d < 1E-9) {
        return null;                      // "there is no circle"
    }
    return new Circle(p.midPoint(q), d / 2);
}` },
      { type: 'p', html: 'It compiles. The compiler accepts <code>null</code> for any class type, and that is precisely the danger: the header <b>promises a Circle</b>, and nothing in it warns that you may not get one. Somebody else writes an innocent chain:' },
      { type: 'code', lang: 'jshell', v: { use: ['geo'], pre: 'Circle circleOn(Point p, Point q) { double d = p.distanceTo(q); if (d < 1E-9) { return null; } return new Circle(p.midPoint(q), d / 2); }', loose: true }, code: J`jshell> circleOn(new Point(0, 0), new Point(2, 0)).contains(new Point(1, 0))
$.. ==> true
jshell> circleOn(new Point(1, 1), new Point(1, 1)).contains(new Point(1, 0))
|  Exception java.lang.NullPointerException` },
      { type: 'trace', title: 'Why the explosion is far from the mistake', v: false, code: J`Circle c = circleOn(p, q);         // p and q are the same point
List<Circle> cs = store(c);
// ... many lines later, perhaps in another class ...
double a = cs.get(0).getArea();`, steps: [
        { line: 1, note: 'null is returned and stored. No error: null is an acceptable value for a Circle variable.', vars: [['c', 'null']] },
        { line: 2, note: 'null is passed on and put in a list. Still no error.', vars: [['c', 'null'], ['cs', '[null]']] },
        { line: 4, note: 'Now a method is called on it. There is no object behind the arrow to run getArea, so Java throws a <b>NullPointerException</b>. The report points to line 4; the cause was line 1.', vars: [['c', 'null'], ['cs', '[null]']] }
      ] },
      { type: 'p', html: 'Tony Hoare, who introduced the null reference in 1965, later called it his billion-dollar mistake. In CS2030 the rule is simple: <b>your code neither returns nor stores null</b>.' },
      { type: 'p', html: 'In the language of functions (Lecture 2), circleOn claims to map every pair of points to a Circle. For some inputs no Circle exists, so the claimed output set is wrong. The honest fix is not an <code>if</code> somewhere. It is to <b>change the type of the output</b> to one that includes "no circle".' }
    ] },

    { title: 'Optional: a box that is honest about being empty', mins: 40, stages: ['Technical', 'Syntax breakdown'], blocks: [
      { type: 'explain', title: 'Returning an Optional', v: { use: ['geo'], post: 'System.out.println(circleOn(new Point(0, 0), new Point(2, 0)) + " " + circleOn(new Point(1, 1), new Point(1, 1)));', out: 'Optional[Circle at (1.0, 0.0) with radius 1.0] Optional.empty' }, code: OPTC, notes: {
        '1': 'The return type now tells the truth: "perhaps a Circle". A caller cannot overlook it, because <code>circleOn(p, q).contains(r)</code> no longer compiles: an Optional has no contains method. The compiler has turned a runtime explosion into a compile error.',
        '3': 'The ternary operator from Day 4 chooses between two boxes.',
        '4': '<code>Optional.&lt;Circle&gt;empty()</code>: an empty box. The <g>type witness</g> says what it <i>would</i> have contained.',
        '5': '<code>Optional.&lt;Circle&gt;of(…)</code>: a box holding this circle. <code>of(null)</code> is forbidden and throws at once. For values from old library code that may be null, use <code>Optional.ofNullable(x)</code>.'
      } },
      { type: 'p', html: 'An <g>Optional</g>&lt;T&gt; is in one of exactly two states: it holds one T, or it is empty. It never changes state: like String, it is <g>immutable</g>.' },
      { type: 'h', text: 'A computation context' },
      { type: 'p', html: 'Lecture 7 introduces a term that will organise the rest of the module. A <g>computation context</g> is a wrapper around some value(s) that takes care of one particular <b>complication</b>, so that your own functions need not think about it. It offers (1) a way to put a value in, and (2) higher-order methods through which you send functions in to work on the value.' },
      { type: 'table', head: ['Context', 'The complication it handles', 'Where'], rows: [
        ['Optional / Maybe', 'the value may be missing', 'today, Day 21'],
        ['Stream', 'there are many values, produced lazily', 'Days 9–10'],
        ['Lazy', 'the value has not been computed yet', 'Day 21'],
        ['Try', 'the computation may fail', 'Day 23'],
        ['Log', 'the computation leaves messages', 'Day 23'],
        ['CompletableFuture', 'the value will arrive later', 'Day 25']
      ] },
      { type: 'p', html: 'All six have a <code>map</code> and a <code>flatMap</code> with the same meaning. If you understand them today for Optional, you have most of the next five days in hand.' },
      { type: 'mcq', id: 'd20v2-m1', concept: 'optional', v: { code: 'Optional<Integer> o = Optional.of(3); int x = o + 1;', err: 'bad operand types' }, q: 'What is the main advantage of returning <code>Optional&lt;Circle&gt;</code> instead of a Circle or null?', options: ['It is faster', 'Callers are forced by the type to deal with absence', 'It can hold several circles', 'It makes the circle immutable'], answer: 1, explain: 'Absence has become visible in the type, and is therefore checked by the compiler.' }
    ] },

    { title: 'Cross-barrier manipulation: send the function in', mins: 50, stages: ['Intuition', 'Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'You have an <code>Optional&lt;Circle&gt;</code> and want to know whether the circle contains a point. The beginner\'s reflex is to open the box, check, take the circle out, use it:' },
      { type: 'code', v: { use: ['geo', 'optc'], pre: 'Point r = new Point(1, 0.5);', post: 'System.out.println(ans)', out: 'true' }, code: J`Optional<Circle> oc = circleOn(new Point(0, 0), new Point(2, 0));
boolean ans;
if (oc.isPresent()) {             // asking the box about its insides
    ans = oc.get().contains(r);   // taking the value out
} else {
    ans = false;
}`, caption: 'Works, but CS2030 marks this as wrong' },
      { type: 'p', html: 'This is null-checking in new clothes. Forget the if, and <code>get()</code> on an empty box throws an exception, as null did. It is also <i>asking</i> rather than telling (Day 11).' },
      { type: 'p', html: 'The alternative, which the course calls <g>cross-barrier manipulation</g>: do not take the value out to the function; <b>send the function in to the value</b>.' },
      { type: 'code', v: { use: ['geo', 'optc'], pre: 'Point r = new Point(1, 0.5);', post: 'System.out.println(ans)', out: 'true' }, code: J`boolean ans = circleOn(new Point(0, 0), new Point(2, 0))
    .map(c -> c.contains(r))      // Optional<Boolean>
    .orElse(false);` },
      { type: 'p', html: '<b>Analogy:</b> dangerous material in a sealed laboratory cabinet with built-in gloves. You never open the cabinet. You put your hands in the gloves and work inside. If the cabinet is empty, your hands move and nothing happens; nothing breaks. The analogy\'s limit: map does not alter the contents; it gives you a <i>new</i> cabinet with the result.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="map applies the function if a value is present and leaves an empty Optional empty"><defs><marker id="d20a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><text x="170" y="16" text-anchor="middle" font-size="13" font-weight="700">map(c -&gt; c.contains(r))</text><rect class="box" x="14" y="32" width="104" height="52" rx="9"/><text x="66" y="63" text-anchor="middle" font-size="13">a Circle</text><path class="arrow" d="M118 58H218" marker-end="url(#d20a)"/><text x="168" y="50" text-anchor="middle" font-size="11">function runs</text><rect class="box" x="222" y="32" width="104" height="52" rx="9"/><text x="274" y="63" text-anchor="middle" font-size="13">true</text><rect class="box" x="14" y="112" width="104" height="52" rx="9" stroke-dasharray="5 4"/><text x="66" y="143" text-anchor="middle" font-size="13">empty</text><path class="arrow" d="M118 138H218" marker-end="url(#d20a)"/><text x="168" y="130" text-anchor="middle" font-size="11">not called</text><rect class="box" x="222" y="112" width="104" height="52" rx="9" stroke-dasharray="5 4"/><text x="274" y="143" text-anchor="middle" font-size="13">empty</text></svg>', caption: 'The function is written as if a value were always there. The context deals with absence.' },
      { type: 'h', text: 'The operations' },
      { type: 'table', head: ['Method', 'If it holds v', 'If empty', 'Returns'], rows: [
        ['<code>map(f)</code>', 'box with f(v)', 'empty; f not called', 'Optional&lt;R&gt;'],
        ['<code>filter(p)</code>', 'itself if p(v) is true, else empty', 'empty', 'Optional&lt;T&gt;'],
        ['<code>flatMap(f)</code>', 'f(v), which is already a box', 'empty', 'Optional&lt;R&gt;'],
        ['<code>ifPresent(c)</code>', 'runs c on v', 'nothing', 'void'],
        ['<code>ifPresentOrElse(c, r)</code>', 'runs c on v', 'runs r', 'void'],
        ['<code>or(s)</code>', 'itself', 'the box supplied by s', 'Optional&lt;T&gt;'],
        ['<code>orElse(d)</code>', 'v', 'd', 'T: leaves the context'],
        ['<code>orElseGet(s)</code>', 'v; s not called', 's.get()', 'T: leaves the context']
      ] },
      { type: 'p', html: 'Stay inside the context as long as possible, chaining. Leave it once, at the very end, with orElse or orElseGet, when a default makes sense, or with ifPresent for a side effect.' },
      { type: 'predict', id: 'd20v2-p1', concept: 'optional', rows: 4, q: 'One line per println.', code: J`Optional<Integer> a = Optional.of(12);
Optional<Integer> b = Optional.empty();
System.out.println(a.map(x -> x / 5));
System.out.println(a.filter(x -> x > 20).map(x -> x + 1).orElse(-1));
System.out.println(b.map(x -> x / 0));
System.out.println(a.filter(x -> x % 2 == 0).map(x -> "even " + x));`, answer: 'Optional[2]\n-1\nOptional.empty\nOptional[even 12]', explain: 'Line 3: the function would divide by zero, but on an empty Optional it is never called.' },
      { type: 'steps', title: 'Lecture 7\'s findCoverage', intro: 'Given an Optional&lt;Circle&gt; and a list of points: how many points does the circle contain? No circle means 0.', steps: [
        { html: '<b>Imagine there certainly is a circle c.</b> Then it is a Day 9 problem: <code>points.stream().filter(p -&gt; c.contains(p)).count()</code>.' },
        { html: '<b>That is a function from Circle to a number.</b> So give it to map: <code>oc.map(c -&gt; …)</code>, producing an Optional of a number.' },
        { html: '<b>No circle?</b> 0. That is orElse. count() is a long, so the default is <code>0L</code> (a long zero).', v: { use: ['geo', 'optc'], post: 'List<Point> ps = List.of(new Point(1, 0), new Point(0.5, 0.2), new Point(9, 9)); System.out.println(findCoverage(circleOn(new Point(0, 0), new Point(2, 0)), ps) + " " + findCoverage(Optional.empty(), ps));', out: '2 0' }, code: J`long findCoverage(Optional<Circle> oc, List<Point> points) {
    return oc
        .map(c -> points.stream().filter(p -> c.contains(p)).count())
        .orElse(0L);
}` },
        { html: '<b>The pattern:</b> solve the problem for a value that exists, wrap your solution in map, then supply the default. You never think about both cases at once.' }
      ] }
    ] },

    { title: 'map or flatMap?', mins: 45, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'recall', day: 10, sec: 2, html: 'On streams: if your lambda itself returns a stream, map gives a stream of streams, and flatMap flattens it.' },
      { type: 'p', html: 'It is the same here. Suppose a company directory: every staff member has a name, <i>perhaps</i> a boss, and <i>perhaps</i> a phone. Looking somebody up may also fail:' },
      { type: 'code', v: { use: ['dir'], post: 'System.out.println(find("cat").map(s -> s.phone()) + " " + find("cat").flatMap(s -> s.phone()) + " " + find("bob").flatMap(s -> s.phone()) + " " + find("xyz").flatMap(s -> s.phone()));', out: 'Optional[Optional[9333]] Optional[9333] Optional.empty Optional.empty' }, code: J`// record Staff(String name, Optional<String> boss, Optional<Integer> phone) {}
// Optional<Staff> find(String name)

find("cat").map(s -> s.phone());        // Optional[Optional[9333]]   a box in a box
find("cat").flatMap(s -> s.phone());    // Optional[9333]
find("bob").flatMap(s -> s.phone());    // Optional.empty             bob exists but has no phone
find("xyz").flatMap(s -> s.phone());    // Optional.empty             nobody called xyz` },
      { type: 'note', kind: 'tip', html: '<b>The rule, decided by the function\'s return type alone:</b><br>your function returns a plain value (T → R): use <b>map</b>.<br>your function returns an Optional (T → Optional&lt;R&gt;): use <b>flatMap</b>.<br>Any chain of steps that <i>may each fail</i> is a chain of flatMaps.' },
      { type: 'steps', title: 'Whom do I ring if X does not answer? X\'s boss\'s phone number', steps: [
        { html: 'Write the types of the steps before any code.<br>find: String → Optional&lt;Staff&gt;<br>boss: Staff → Optional&lt;String&gt;<br>find again: String → Optional&lt;Staff&gt;<br>phone: Staff → Optional&lt;Integer&gt;' },
        { html: 'Every step after the first returns an Optional, so every step is a flatMap:', v: { use: ['dir'], post: 'System.out.println(bossPhone("bob") + " " + bossPhone("cat") + " " + bossPhone("ann") + " " + bossPhone("dan"))', out: 'Optional[9111] Optional.empty Optional.empty Optional.empty' }, code: J`Optional<Integer> bossPhone(String name) {
    return find(name)
        .flatMap(s -> s.boss())
        .flatMap(b -> find(b))
        .flatMap(s -> s.phone());
}` },
        { html: 'Four different failures (no such person; no boss; boss not in the directory; boss without a phone) are all handled, and there is no if in sight. Write the null version mentally and count its ifs.' },
        { html: 'Finally, a message: <code>bossPhone("bob").map(n -&gt; "call " + n).orElse("no number")</code>. This last function returns a plain String, so it is map.' }
      ] },
      { type: 'exercise', id: 'd20v2-e1', level: 2, kind: 'Prediction', concept: 'optional', v: { code: J`Optional<String> os = Optional.of("42"); Optional<Integer> oi = Optional.of(4);
Optional<Integer> parse(String s) { return s.matches("[0-9]+") ? Optional.of(Integer.parseInt(s)) : Optional.empty(); }
Optional<Integer> a = os.map(s -> s.length()); Optional<Integer> b = os.flatMap(s -> parse(s)); Optional<Optional<Integer>> c = os.map(s -> parse(s)); Optional<Long> d = oi.map(n -> IntStream.range(0, n).count()); Optional<Integer> e = oi.flatMap(n -> List.of(5, 6).stream().filter(x -> x > n).findFirst());
System.out.println(a + " " + b + " " + c + " " + d + " " + e);`, out: 'Optional[2] Optional[42] Optional[Optional[42]] Optional[4] Optional[5]' }, title: 'Choose map or flatMap', prompt: 'With <code>Optional&lt;String&gt; os</code>, <code>Optional&lt;Integer&gt; oi</code> and <code>Optional&lt;Integer&gt; parse(String s)</code>, which operation gives a single, un-nested Optional?<br>(a) os … <code>s -&gt; s.length()</code><br>(b) os … <code>s -&gt; parse(s)</code><br>(c) oi … <code>n -&gt; IntStream.range(0, n).count()</code><br>(d) oi … <code>n -&gt; List.of(5, 6).stream().filter(x -&gt; x &gt; n).findFirst()</code>', hints: ['Look only at what the lambda returns.'], solution: '(a) map: returns int\n(b) flatMap: returns Optional<Integer>\n(c) map: returns long\n(d) flatMap: findFirst returns an Optional', solLang: 'text' }
    ] },

    { title: 'orElse, orElseGet, and other habits that lose marks', mins: 35, stages: ['Contrast', 'Technical', 'Exam application'], blocks: [
      { type: 'h', text: 'orElse is eager' },
      { type: 'predict', id: 'd20v2-p2', concept: 'lazy', rows: 4, q: 'What is printed, in order?', code: J`int foo() {
    System.out.println("foo");
    return -1;
}
System.out.println(Optional.of(1).orElse(foo()));
System.out.println(Optional.of(1).orElseGet(() -> foo()));
System.out.println(Optional.<Integer>empty().orElseGet(() -> foo()));`, answer: 'foo\n1\n1\nfoo\n-1', explain: 'orElse(foo()): an argument is evaluated <b>before</b> the call (Day 3), so foo runs although its result is not needed. orElseGet receives a Supplier, a recipe, and runs it only if the box is empty.' },
      { type: 'p', html: 'So use <code>orElse</code> for a value you already have (0, "none", this), and <code>orElseGet(() -&gt; …)</code> when producing the default costs time or has an effect. Day 21 builds on this difference between <g t="lazy evaluation">eager and lazy</g>.' },
      { type: 'h', text: 'Things that are only null-checks in disguise' },
      { type: 'table', head: ['Avoid', 'Why', 'Write instead'], rows: [
        ['<code>if (o.isPresent()) { … o.get() … }</code>', 'imperative; breaks the barrier', '<code>o.map(…).orElse(…)</code> or <code>o.ifPresent(…)</code>'],
        ['<code>o.isEmpty() ? a : f(o.get())</code>', 'the same, in one line', '<code>o.map(x -&gt; f(x)).orElse(a)</code>'],
        ['<code>o.equals(Optional.empty())</code>', 'just isEmpty again (the lecture mentions this trick)', 'as above'],
        ['<code>o.orElse(null)</code>', 'lets null back in', 'stay inside the Optional'],
        ['<code>o.orElse(dummy)</code>, then test for the dummy', 'a special value: the original disease', 'keep the Optional'],
        ['<code>Optional&lt;List&lt;T&gt;&gt;</code> for "maybe no items"', 'an empty list already says it', '<code>List&lt;T&gt;</code>']
      ] },
      { type: 'note', kind: 'exam', html: 'The course\'s own version, <code>Maybe</code>, makes <code>get</code> and <code>isPresent</code> <b>private</b>, so you cannot cheat. In exams using Java\'s Optional they exist, and papers explicitly forbid them (2223S1 Q4a, 2223S2 Q3c). Treat them as not existing at all.' },
      { type: 'exercise', id: 'd20v2-e2', level: 3, kind: 'Modification', concept: 'optional', v: { use: ['dir'], post: 'System.out.println(describe("cat") + " | " + describe("bob") + " | " + describe("zed"));', out: 'CAT: 9333 | BOB: no phone | nobody' }, title: 'Refactor to a pipeline', prompt: 'Rewrite as a single return without isPresent, isEmpty or get:', code: J`String describe(String name) {
    Optional<Staff> os = find(name);
    if (os.isEmpty()) {
        return "nobody";
    }
    Staff s = os.get();
    String label = s.name().toUpperCase() + ": ";
    if (s.phone().isPresent()) {
        return label + s.phone().get();
    } else {
        return label + "no phone";
    }
}`, hints: ['Outer question: is there a Staff? map … orElse("nobody").', 'Inside, for a certain s: turn its phone into a piece of text, with a default.', 'The phone is an Integer; "no phone" is a String. Both sides of orElse need the same type, so map the number to a String first.'], solution: J`String describe(String name) {
    return find(name)
        .map(s -> s.name().toUpperCase() + ": "
            + s.phone().map(n -> "" + n).orElse("no phone"))
        .orElse("nobody");
}` }
    ] },

    { title: 'Exam application: GetDistance (2223S2 Q3b–c)', mins: 40, stages: ['Exam application', 'Worked examples'], blocks: [
      { type: 'recall', day: 11, sec: 6, html: 'You wrote City with <code>updateRoute(Route)</code> and <code>Optional&lt;String&gt; getDistance(Route)</code>. On Day 16 you wrote <code>abstract class Command&lt;T&gt; { abstract T execute(T receiver); }</code>.' },
      { type: 'p', html: 'The paper now asks for two commands on a City, each created with a list of words, for 4 marks each. UpdateRoute prints <code>Route from A to B with distance 24km updated</code> and returns the updated city. GetDistance prints <code>Distance from A to B is 12</code>, or <code>No route exists from A to B!</code>, and returns the city unchanged. For GetDistance the original code used isEmpty() and get(), and the question demands a version that does not expose the value inside the Optional.' },
      { type: 'steps', title: 'GetDistance', steps: [
        { html: '<b>Structure first:</b> class GetDistance extends Command&lt;City&gt;, one field for the list, one execute(City).' },
        { html: '<b>Imagine the distance d is there.</b> The message is <code>"Distance from … is " + d</code>. That is a function String → String: map.' },
        { html: '<b>Otherwise,</b> another message: orElse. Both cases give a String, printed once:' },
        { html: 'Code:', v: { pre: J`record Pt(int i) {}
class Route { private final String o, d, k; Route(String o, String d, String k) { this.o = o; this.d = d; this.k = k; } Route(String o, String d) { this(o, d, ""); } String getDistance() { return k; } boolean same(Route r) { return o.equalsIgnoreCase(r.o) && d.equalsIgnoreCase(r.d); } }
class City { private final List<Route> rs; City() { this(List.of()); } private City(List<Route> rs) { this.rs = rs; } City updateRoute(Route r) { return new City(Stream.concat(rs.stream().filter(x -> !x.same(r)), Stream.of(r)).toList()); } Optional<String> getDistance(Route r) { return rs.stream().filter(x -> x.same(r)).findFirst().map(x -> x.getDistance()); } }
abstract class Command<T> { abstract T execute(T receiver); }`, post: J`City c = new UpdateRoute(List.of("Clementi", "JurongWest", "24")).execute(new City());
new GetDistance(List.of("Clementi", "JurongWest")).execute(c);
new GetDistance(List.of("Clementi", "Bishan")).execute(c);
""`, out: 'Route from Clementi to JurongWest with distance 24km updated\nDistance from Clementi to JurongWest is 24\nNo route exists from Clementi to Bishan!' }, code: J`class UpdateRoute extends Command<City> {
    private final List<String> params;

    UpdateRoute(List<String> params) {
        this.params = params;
    }

    @Override
    City execute(City city) {
        String from = this.params.get(0);
        String to = this.params.get(1);
        String km = this.params.get(2);
        System.out.println("Route from " + from + " to " + to
            + " with distance " + km + "km updated");
        return city.updateRoute(new Route(from, to, km));
    }
}

class GetDistance extends Command<City> {
    private final List<String> params;

    GetDistance(List<String> params) {
        this.params = params;
    }

    @Override
    City execute(City city) {
        String from = this.params.get(0);
        String to = this.params.get(1);
        System.out.println(city.getDistance(new Route(from, to))
            .map(d -> "Distance from " + from + " to " + to + " is " + d)
            .orElse("No route exists from " + from + " to " + to + "!"));
        return city;
    }
}` },
        { html: '<b>Compare:</b> <code>.ifPresentOrElse(d -&gt; print(…), () -&gt; print(…))</code> would also work, but computing the message first and printing once keeps the side effect in a single place. Question 5 of the same paper then removes even that print, using a Log (Day 23).' }
      ] },
      { type: 'exercise', id: 'd20v2-e3', level: 4, kind: 'Exam transfer', concept: 'optional', v: { pre: '', post: J`ImL<Integer> xs = new ImL<Integer>(List.of(1, 2, 3));
System.out.println(xs.reduce(x -> y -> x + y) + " " + new ImL<Integer>(List.of()).reduce(x -> y -> x + y) + " " + new ImL<Integer>(List.of(9)).reduce(x -> y -> x + y));`, out: 'Optional[6] Optional.empty Optional[9]' }, title: 'One-argument reduce for a list (after 2223S1 Q4a)', prompt: 'Add a method <code>reduce</code> to an immutable list class: no starting value, so the result is an Optional (empty list → empty; one element → that element). The paper adds that it takes a <b>Function, not a BiFunction</b>, so the combiner has the shape <code>x -&gt; y -&gt; x + y</code>. The body must begin with return; no get, isPresent or isEmpty of Optional.', code: J`class ImL<E> {
    private final List<E> xs;
    ImL(List<E> xs) { this.xs = xs; }
    // reduce goes here
}`, hints: ['<code>x -&gt; y -&gt; x + y</code> is a function that takes x and returns a function that takes y: Function&lt;E, Function&lt;E, E&gt;&gt;. Day 22 calls this currying. Use it as f.apply(a).apply(b).', 'The first element, if there is one: <code>this.xs.stream().findFirst()</code>. That already gives an Optional.', 'Imagine the first element is there: then fold the remaining ones (skip(1)) into it with the two-argument reduce. That is a map.'], solution: J`class ImL<E> {
    private final List<E> xs;

    ImL(List<E> xs) {
        this.xs = xs;
    }

    Optional<E> reduce(Function<? super E, ? extends Function<? super E, ? extends E>> f) {
        return this.xs.stream()
            .findFirst()
            .map(first -> this.xs.stream()
                .skip(1)
                .reduce(first, (a, b) -> f.apply(a).apply(b)));
    }
}
// summing [1, 2, 3]:  new ImL<Integer>(List.of(1, 2, 3)).reduce(x -> y -> x + y)`, explain: 'Simpler still would be <code>stream().reduce((a, b) -&gt; f.apply(a).apply(b))</code>, if using Java\'s own one-argument reduce is allowed. The version above works from first principles and shows the general pattern once more: findFirst gives the context, map does the work.' }
    ] },

    { title: 'Practice set', mins: 40, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd20v2-e4', level: 2, kind: 'Implementation', concept: 'optional', v: { post: 'System.out.println(half(8) + " " + half(7) + " " + quarter(8) + " " + quarter(6) + " " + safeDiv(7, 0).orElse(0) + " " + add(Optional.of(2), Optional.of(3)) + " " + add(Optional.of(2), Optional.empty()));', out: 'Optional[4] Optional.empty Optional[2] Optional.empty 0 Optional[5] Optional.empty' }, title: 'Four small ones', prompt: '(1) <code>Optional&lt;Integer&gt; half(int n)</code>: half of n if n is even. (2) <code>quarter(int n)</code>, using half twice. (3) <code>safeDiv(int a, int b)</code>: empty for b = 0. (4) <code>add(Optional&lt;Integer&gt; a, Optional&lt;Integer&gt; b)</code>: the sum if both are present.', hints: ['(1) Optional.of(n).filter(…).map(…).', '(4) For a certain x from a, and a certain y from b … which lambda returns an Optional and which a plain value?'], solution: J`Optional<Integer> half(int n) {
    return Optional.of(n).filter(x -> x % 2 == 0).map(x -> x / 2);
}

Optional<Integer> quarter(int n) {
    return half(n).flatMap(x -> half(x));
}

Optional<Integer> safeDiv(int a, int b) {
    return Optional.of(b).filter(d -> d != 0).map(d -> a / d);
}

Optional<Integer> add(Optional<Integer> a, Optional<Integer> b) {
    return a.flatMap(x -> b.map(y -> x + y));
}`, explain: '(4) is a pattern to memorise: to combine two contexts, <b>flatMap the first and map the second inside it</b>. For three: flatMap, flatMap, map.' },
      { type: 'exercise', id: 'd20v2-e5', level: 3, kind: 'Implementation', concept: 'optional', v: { post: J`List<Optional<List<Integer>>> pas = List.of(Optional.of(List.of(3, 4)), Optional.empty(), Optional.of(List.of(0)));
System.out.println(marks(pas).toList() + " " + total(pas));`, out: '[Optional[7], Optional.empty, Optional[0]] 7' }, title: 'Absent is not zero (after 2223S1 Q3)', prompt: 'A student\'s assessments are a <code>List&lt;Optional&lt;List&lt;Integer&gt;&gt;&gt;</code>: for each assessment the marks per level, or empty if absent. (a) <code>marks</code>: a stream with the total of each assessment, keeping absences as Optional.empty. (b) <code>total</code>: the sum over all assessments, counting absence as 0. Each body begins with return; no loops, no three-argument reduce.', hints: ['(a) map over the stream; inside, map over the Optional; inside that, a stream reduce. Three nested contexts, each handled by its own operation.', '(b) Use marks, turn each Optional into a number with orElse(0), then reduce.'], solution: J`Stream<Optional<Integer>> marks(List<Optional<List<Integer>>> pas) {
    return pas.stream()
        .map(opt -> opt.map(levels -> levels.stream().reduce(0, (a, b) -> a + b)));
}

int total(List<Optional<List<Integer>>> pas) {
    return marks(pas)
        .map(m -> m.orElse(0))
        .reduce(0, (a, b) -> a + b);
}`, explain: 'The nesting looks frightening; the types make it routine. The outer map is Stream\'s, the inner map is Optional\'s.' },
      { type: 'exercise', id: 'd20v2-e6', level: 4, kind: 'Exam transfer', concept: 'optional', v: { pre: 'record Pair<T, U>(T t, U u) {}\nrecord Bag<T>(T t, int u) {}', post: 'List<Bag<String>> bags = List.of(new Bag<String>("red", 2), new Bag<String>("blue", 1)); System.out.println(choose(bags)); System.out.println(choose(bags).flatMap(p -> choose(p.u())).flatMap(p -> choose(p.u())).flatMap(p -> choose(p.u()))); System.out.println(choose(List.<Bag<String>>of()));', out: 'Optional[Pair[t=red, u=[Bag[t=red, u=1], Bag[t=blue, u=1]]]]\nOptional.empty\nOptional.empty' }, title: 'choose (after 2425S2 Q21)', prompt: 'A <code>Bag&lt;T&gt;(T t, int u)</code> holds u equal things. Write the generic method <code>choose</code>: from a list of bags, take one thing out of the <b>first</b> bag, and return the thing together with the resulting list, as an Optional (empty if there are no bags). A bag that becomes empty disappears from the list. A single pipeline beginning <code>list.stream()…</code>. Write the header too.', hints: ['Header: result = a thing and a list, possibly missing: Optional&lt;Pair&lt;T, List&lt;Bag&lt;T&gt;&gt;&gt;&gt;.', 'findFirst gives the first bag in an Optional. Then map it to the Pair.', 'New list: the reduced first bag (or nothing if it had only one left), followed by list.stream().skip(1). Stream.concat joins; a filter on the new bag (u &gt; 0) removes an empty one.'], solution: J`<T> Optional<Pair<T, List<Bag<T>>>> choose(List<Bag<T>> list) {
    return list.stream()
        .findFirst()
        .map(b -> new Pair<T, List<Bag<T>>>(
            b.t(),
            Stream.concat(
                Stream.<Bag<T>>of(new Bag<T>(b.t(), b.u() - 1)).filter(x -> x.u() > 0),
                list.stream().skip(1)).toList()));
}` }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> Disciplined use of Optional is required in all six papers you uploaded. Marks are lost here less through ignorance than through habit: under pressure, people write isPresent and get. Practise until map … orElse is your reflex.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'A method that may have no answer returns an Optional. Never null.',
        'A computation context handles a complication; you send functions in.',
        'Write the function for a value that exists; let the context deal with absence.',
        'T → R: map. T → Optional&lt;R&gt;: flatMap.',
        'Combine two: <code>a.flatMap(x -&gt; b.map(y -&gt; …))</code>.',
        'orElse evaluates its argument always; orElseGet only when needed.',
        'isPresent, isEmpty and get do not exist for you.'
      ] },
      { type: 'mcq', id: 'd20v2-m2', concept: 'optional', v: { code: 'Optional<Integer> f(int x) { return x > 0 ? Optional.of(x * 2) : Optional.empty(); }\nSystem.out.println(Optional.of(3).map(x -> f(x)) + " " + Optional.of(-3).map(x -> f(x)));', out: 'Optional[Optional[6]] Optional[Optional.empty]' }, q: '<code>f</code> returns an Optional and gives an empty one for negative numbers. What is <code>Optional.of(-3).map(x -&gt; f(x))</code>?', options: ['Optional.empty', 'Optional[Optional.empty]', 'A compile error', 'null'], answer: 1, explain: 'map always puts the function\'s result in a box, even when that result is itself an empty box. flatMap would give Optional.empty.' },
      { type: 'mcq', id: 'd20v2-m3', concept: 'optional', q: 'Which is the best way to print a name if there is one, and otherwise do nothing?', options: ['<code>if (n.isPresent()) System.out.println(n.get());</code>', '<code>System.out.println(n.orElse(""));</code>', '<code>n.ifPresent(x -&gt; System.out.println(x));</code>', '<code>n.map(x -&gt; System.out.println(x));</code>'], answer: 2, explain: 'The second prints an empty line when there is no name. The last does not compile: map needs a function that returns something.' },
      { type: 'checklist', id: 'd20v2-mastery', title: 'Mastery checkpoint', items: ['I refactored describe into one pipeline', 'I choose between map and flatMap from the return type alone', 'I wrote add for two Optionals from memory', 'There is no get, isPresent or isEmpty anywhere in today\'s answers'] },
      { type: 'p', html: 'Next: <a href="#/day/21">Day 21: building your own Maybe and Lazy</a>.' }
    ] }
  ]
}); })();
