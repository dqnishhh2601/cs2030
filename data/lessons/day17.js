(() => { const J = String.raw;
const FAM = J`abstract class Shape { abstract double getArea(); }
class Circle extends Shape { private final double r; Circle(double r) { this.r = r; } double getArea() { return Math.PI * r * r; } public String toString() { return "Circle(" + r + ")"; } }
class Rectangle extends Shape { private final double w; private final double h; Rectangle(double w, double h) { this.w = w; this.h = h; } double getArea() { return w * h; } public String toString() { return "Rect(" + w + "x" + h + ")"; } }
class FilledCircle extends Circle { FilledCircle(double r) { super(r); } public String toString() { return "Filled" + super.toString(); } }`;
const FRUIT = J`class Fruit implements Comparable<Fruit> { private final int kg; Fruit(int kg) { this.kg = kg; } public int compareTo(Fruit o) { return this.kg - o.kg; } public String toString() { return this.getClass().getSimpleName() + kg; } }
class Orange extends Fruit { Orange(int kg) { super(kg); } }`;
registerLesson(17, {
  lib: { fam: FAM, fruit: FRUIT, pair: 'record Pair<T, U>(T t, U u) {}' },
  sections: [
    { title: 'A surprise: List<Circle> is not a List<Shape>', mins: 45, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'recall', day: 14, sec: 3, html: 'A Circle is a Shape, so a Circle can go wherever a Shape is expected. We write <code>Circle &lt;: Shape</code>: "Circle is a subtype of (substitutable for) Shape".' },
      { type: 'p', html: 'Take care today: this is the most difficult topic of the first half of the course, and also one of the most rewarding, because the exam questions on it are predictable. Go slowly. The family used throughout is <code>FilledCircle &lt;: Circle &lt;: Shape &lt;: Object</code>, with <code>Rectangle &lt;: Shape</code>.' },
      { type: 'p', html: 'Here is a method that adds up areas. It looks as reusable as anything on Day 14:' },
      { type: 'code', lang: 'jshell', code: J`jshell> double total(List<Shape> xs) {
   ...>     return xs.stream().mapToDouble(s -> s.getArea()).sum();
   ...> }
jshell> total(List.<Shape>of(new Rectangle(2, 3), new Rectangle(1, 1)))
$.. ==> 7.0
jshell> List<Circle> cs = List.<Circle>of(new Circle(1.0))
jshell> total(cs)
|  incompatible types: List<Circle> cannot be converted to List<Shape>` , v: false },
      { type: 'p', html: 'A list of circles is refused by a method for lists of shapes. Your intuition protests: every circle is a shape, so surely a list of circles is a list of shapes? Java says no, and Java is right.' },
      { type: 'steps', title: 'Why Java must refuse', intro: 'Suppose the assignment were allowed, and follow what could happen. (ArrayList is a list that can be changed.)', steps: [
        { html: 'Make a list of circles: <code>List&lt;Circle&gt; circles = new ArrayList&lt;Circle&gt;();</code>' },
        { html: 'Pretend this is legal: <code>List&lt;Shape&gt; shapes = circles;</code>. By the reference picture of Day 7, both variables now point to <b>the same list</b>.' },
        { html: 'Add a rectangle through the second variable: <code>shapes.add(new Rectangle(2, 3));</code>. Perfectly reasonable for a List&lt;Shape&gt;: a Rectangle is a Shape.' },
        { html: 'Now read through the first variable: <code>Circle c = circles.get(0);</code>. The type promises a Circle. What arrives is a Rectangle!' },
        { html: 'Every line was reasonable <i>except</i> the pretended one. So that is the line Java forbids.' }
      ] },
      { type: 'p', html: 'The rule: <b>generics are invariant</b> (<g>invariant</g>). Even if S &lt;: T, there is <i>no</i> relationship between <code>List&lt;S&gt;</code> and <code>List&lt;T&gt;</code>, in either direction. The part between the angle brackets must match exactly.' },
      { type: 'table', head: ['Assignment', 'OK?', 'Reason'], rows: [
        ['<code>Shape s = new Circle(1);</code>', '✓', 'Circle &lt;: Shape'],
        ['<code>List&lt;Shape&gt; xs = List.&lt;Shape&gt;of(new Circle(1), new Rectangle(2, 3));</code>', '✓', 'A List&lt;Shape&gt; may <i>contain</i> any kind of Shape'],
        ['<code>List&lt;Shape&gt; xs = List.&lt;Circle&gt;of(new Circle(1));</code>', '✗', 'Circle ≠ Shape inside the brackets'],
        ['<code>List&lt;Circle&gt; xs = List.&lt;Shape&gt;of(new Circle(1));</code>', '✗', 'the same, the other way round'],
        ['<code>List&lt;Circle&gt; xs = new ArrayList&lt;Circle&gt;();</code>', '✓', 'Brackets match, and ArrayList &lt;: List <i>outside</i> the brackets is ordinary subtyping']
      ] },
      { type: 'note', kind: 'warn', html: 'Do not confuse the second and third rows. What a list <b>contains</b> follows normal is-a rules. What the list <b>itself is</b> does not.' },
      { type: 'mcq', id: 'd17v2-m1', concept: 'wildcards', v: { use: ['fam'], code: 'Optional<Shape> o = Optional.<Circle>of(new Circle(1));', err: 'incompatible types' }, q: 'Which compiles?', options: ['<code>Optional&lt;Shape&gt; o = Optional.&lt;Circle&gt;of(new Circle(1));</code>', '<code>Optional&lt;Shape&gt; o = Optional.&lt;Shape&gt;of(new Circle(1));</code>', '<code>Optional&lt;Object&gt; o = Optional.&lt;Shape&gt;of(new Circle(1));</code>', '<code>Optional&lt;Circle&gt; o = Optional.&lt;Shape&gt;of(new Circle(1));</code>'], answer: 1, explain: 'Only there do the brackets match. Putting a Circle inside an Optional&lt;Shape&gt; is fine.' }
    ] },

    { title: 'Reading only: ? extends', mins: 40, stages: ['Motivation', 'Technical', 'Worked examples'], blocks: [
      { type: 'p', html: 'The disaster above needed someone to <b>add</b> to the list. But <code>total</code> only <b>reads</b> from it. Reading is harmless: whatever comes out of a List&lt;Circle&gt; is certainly a Shape. We want to tell Java, "I accept a list of Shapes <i>or of any subtype of Shape</i>, and I promise only to read".' },
      { type: 'p', html: 'That is what an <b>upper-bounded <g>wildcard</g></b> says:' },
      { type: 'code', v: { use: ['fam'], post: 'System.out.println(total(List.<Rectangle>of(new Rectangle(2, 3))) + " " + total(List.<Shape>of(new Rectangle(1, 1))))', out: '6.0 1.0' }, code: J`double total(List<? extends Shape> xs) {
    return xs.stream().mapToDouble(s -> s.getArea()).sum();
}` },
      { type: 'p', html: 'Read <code>? extends Shape</code> as "<b>some</b> type, I do not know which, that is Shape or below it". Now List&lt;Shape&gt;, List&lt;Circle&gt;, List&lt;FilledCircle&gt; and List&lt;Rectangle&gt; are all accepted.' },
      { type: 'h', text: 'What can the method body do with xs?' },
      { type: 'code', v: { use: ['fam'], err: 'incompatible types' }, code: J`void demo(List<? extends Shape> xs) {
    Shape s = xs.get(0);          // fine: whatever the ? is, it is a Shape
    xs.add(new Circle(1));        // error!
}` },
      { type: 'p', html: 'Why can we not add a Circle to a list of "Shape or below"? Because the ? is <i>one particular</i> unknown type. The caller may have passed a List&lt;Rectangle&gt;, and a Circle does not belong there. As the compiler does not know which type it is, it allows nothing to be added (not even a Shape, and not even an Object).' },
      { type: 'p', html: 'So the wildcard is a bargain: <b>more callers can use the method, but the method may only take things out</b>. A thing you take values out of is a <b>producer</b>: it produces values for you.' },
      { type: 'steps', title: 'Recitation 4, Question 1 (a) and (b)', intro: 'Find the errors. The method is <code>&nbsp;void foo(List&lt;? extends Object&gt; list)</code>, which accepts every list there is.', steps: [
        { html: '<code>list.add(new Object());</code> <b>Error.</b> The technique: <i>name a caller that would be harmed</i>. The list could be a List&lt;Integer&gt;, and an Object is not an Integer.' },
        { html: '<code>list.add("def");</code> <b>Error</b> for the same reason, with the same harmed caller.' },
        { html: '<code>String s = list.get(0);</code> <b>Error.</b> The list could be a List&lt;Integer&gt;, so what comes out need not be a String. All we know is that it is some kind of Object.' },
        { html: '<code>Object o = list.get(0);</code> <b>Fine</b>: whatever ? is, it is an Object.' }
      ] },
      { type: 'note', kind: 'exam', html: '<b>"Name a harmed caller"</b> is the technique for every wildcard error. To show that a line is illegal, give one legal argument for which the line would go wrong. To convince yourself that a line is legal, try the extreme cases.' }
    ] },

    { title: 'Writing only: ? super', mins: 45, stages: ['Motivation', 'Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'Now the opposite situation: something you put values <b>into</b>. Lecture 5 uses functions, which are the most useful case, so think about this carefully. The method below owns a String and needs a mapper that can process it:' },
      { type: 'code', v: { post: 'foo(s -> s.length())', out: '6' }, code: J`int foo(Function<String, Integer> mapper) {
    return mapper.apply("cs2030");
}` },
      { type: 'p', html: 'You have a function that works on <i>any object at all</i>: <code>Function&lt;Object, Integer&gt; g = o -&gt; o.toString().length();</code>. Can it handle a String? Of course: a String is an Object. Yet <code>foo(g)</code> is refused, by invariance: Object ≠ String.' },
      { type: 'p', html: 'What foo really needs is a function that <b>accepts Strings</b>: one whose input type is String <i>or anything above String</i>. That is a <b>lower-bounded wildcard</b>:' },
      { type: 'code', v: { post: 'Function<Object, Integer> g = o -> o.toString().length(); System.out.println(foo(g) + " " + foo(s -> 1));', out: '6 1' }, code: J`int foo(Function<? super String, Integer> mapper) {
    return mapper.apply("cs2030");
}` },
      { type: 'p', html: 'Read <code>? super String</code> as "some type that is String or above it".' },
      { type: 'p', html: '<b>Analogy:</b> you have a cat to be looked after. Would you accept someone who looks after cats? Yes. Someone who looks after <i>any animal</i>? Yes, even better. Someone who only looks after Siamese cats? No: your cat may not be Siamese. For something that must <b>receive</b> your value, <i>more general</i> is acceptable and more specific is not. That is the reverse of the direction you are used to.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="question mark super Circle covers Circle, Shape and Object; question mark extends Circle covers Circle and FilledCircle"><g font-size="13.5" text-anchor="middle"><rect class="box" x="105" y="10" width="130" height="34" rx="8"/><text x="170" y="32">Object</text><rect class="box" x="105" y="68" width="130" height="34" rx="8"/><text x="170" y="90">Shape</text><rect class="box" x="105" y="126" width="130" height="34" rx="8" stroke-width="3"/><text x="170" y="148" font-weight="700">Circle</text><rect class="box" x="105" y="184" width="130" height="34" rx="8"/><text x="170" y="206">FilledCircle</text></g><path d="M170 44V68M170 102V126M170 160V184" class="arrow"/><path d="M92 12H80V158H92" fill="none" stroke="currentColor" stroke-width="2"/><text x="72" y="80" text-anchor="end" font-size="12.5" font-weight="700">? super</text><text x="72" y="97" text-anchor="end" font-size="12.5" font-weight="700">Circle</text><path d="M248 128H260V216H248" fill="none" stroke="currentColor" stroke-width="2"/><text x="268" y="168" font-size="12.5" font-weight="700">? extends</text><text x="268" y="185" font-size="12.5" font-weight="700">Circle</text></svg>', caption: 'super opens upwards, extends opens downwards. Both include Circle itself.' },
      { type: 'h', text: 'Lists as consumers' },
      { type: 'code', v: { use: ['fam'], post: 'List<Object> os = new ArrayList<Object>(List.of("x")); addOne(os); System.out.println(os);', out: '[x, Circle(1.0)]' }, code: J`void addOne(List<? super Circle> xs) {
    xs.add(new Circle(1));              // fine: the list is of Circle, Shape or Object
    Object o = xs.get(0);               // reading: all we know is that it is an Object
}` },
      { type: 'steps', title: 'Recitation 4, Question 1 (c) and (d)', steps: [
        { html: '<code>void foo(List&lt;? super Integer&gt; list) { list.add(new Object()); }</code> <b>Error.</b> Harmed caller: a List&lt;Integer&gt; is allowed here, and an Object is not an Integer.' },
        { html: '<code>list.add(1);</code> <b>Fine.</b> The list is of Integer, Number or Object, and an Integer belongs in all of them.' },
        { html: '<code>Integer i = list.get(0);</code> <b>Error.</b> Harmed caller: a List&lt;Object&gt; could hold a String.' },
        { html: '<code>void foo(List&lt;?&gt; list) { list.add("abc"); }</code> <b>Error.</b> A bare <code>?</code> means "any type at all", the same as <code>? extends Object</code>: read as Object, add nothing.' }
      ] },
      { type: 'table', head: ['Parameter type', 'Callers may pass', 'Taking out gives', 'May put in'], rows: [
        ['<code>List&lt;Circle&gt;</code>', 'List&lt;Circle&gt; only', 'Circle', 'Circle and below'],
        ['<code>List&lt;? extends Circle&gt;</code>', 'List of Circle, FilledCircle', 'Circle', 'nothing'],
        ['<code>List&lt;? super Circle&gt;</code>', 'List of Circle, Shape, Object', 'only Object', 'Circle and below'],
        ['<code>List&lt;?&gt;</code>', 'any List', 'only Object', 'nothing']
      ] },
      { type: 'p', html: 'Cover the last two columns and derive them from the second. If you can do that, you understand wildcards.' }
    ] },

    { title: 'PECS, and the signature of map', mins: 45, stages: ['Technical', 'Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'The two cases are summed up in the mnemonic <g>PECS</g>: <b>P</b>roducer <b>E</b>xtends, <b>C</b>onsumer <b>S</b>uper.' },
      { type: 'list', items: [
        'If a parameter <b>produces</b> Ts for your method (you take Ts out of it): <code>? extends T</code>.',
        'If a parameter <b>consumes</b> Ts from your method (you put Ts into it): <code>? super T</code>.',
        'If it does both: plain <code>T</code>, no wildcard.'
      ] },
      { type: 'note', kind: 'warn', html: 'Always judge <b>from the point of view of the method\'s body, asking about the parameter</b>. "Does this parameter give me Ts, or do I give it Ts?"' },
      { type: 'h', text: 'Functions do both, with different types' },
      { type: 'p', html: 'A <code>Function&lt;A, B&gt;</code> <b>consumes</b> an A and <b>produces</b> a B. So its first argument wants super and its second wants extends:' },
      { type: 'table', head: ['Functional interface', 'Consumes', 'Produces', 'Most general form'], rows: [
        ['Function&lt;T, R&gt;', 'T', 'R', '<code>Function&lt;? super T, ? extends R&gt;</code>'],
        ['Predicate&lt;T&gt;', 'T', '(boolean)', '<code>Predicate&lt;? super T&gt;</code>'],
        ['Consumer&lt;T&gt;', 'T', '', '<code>Consumer&lt;? super T&gt;</code>'],
        ['Supplier&lt;T&gt;', '', 'T', '<code>Supplier&lt;? extends T&gt;</code>'],
        ['Comparator&lt;T&gt;', 'T (two of them)', '(int)', '<code>Comparator&lt;? super T&gt;</code>'],
        ['BinaryOperator&lt;T&gt;', 'T', 'T', '<code>BinaryOperator&lt;T&gt;</code>: both, so no wildcard']
      ] },
      { type: 'p', html: 'You can now read the header of map as printed in the Java documentation and in Lecture 5:' },
      { type: 'explain', title: 'map in Optional<T>, word by word', code: J`abstract class Opt<T> {
    abstract <R> Opt<R> map(Function<? super T, ? extends R> mapper);
}`, notes: {
        '1': 'T has class scope: the type inside this Optional.',
        '2': '<code>&lt;R&gt;</code>: map\'s own blank, for the result. <code>Opt&lt;R&gt;</code>: it returns an Optional of R. <code>? super T</code>: we will hand the mapper a T, so it may be written for T or anything more general. <code>? extends R</code>: the mapper hands us a result to be stored as an R, so it may produce R or anything more specific.'
      } },
      { type: 'code', lang: 'jshell', code: J`jshell> Function<Shape, Double> f = s -> s.getArea()
jshell> Optional<Rectangle> or = Optional.<Rectangle>of(new Rectangle(2, 3))
or ==> Optional[Rect(2.0x3.0)]
jshell> Optional<Number> on = or.map(f)
on ==> Optional[6.0]`, v: { use: ['fam'], loose: true }, caption: 'T = Rectangle, R = Number. The mapper reads a Shape (super Rectangle) and writes a Double (extends Number).' },
      { type: 'mcq', id: 'd17v2-m2', concept: 'wildcards', v: { use: ['fam'], code: 'void use(Predicate<? super Circle> p) { }\nPredicate<FilledCircle> q = x -> true; use(q);', err: 'incompatible types' }, q: 'A method takes <code>Predicate&lt;? super Circle&gt; p</code>. Which argument is rejected?', options: ['a Predicate&lt;Circle&gt;', 'a Predicate&lt;Shape&gt;', 'a Predicate&lt;Object&gt;', 'a Predicate&lt;FilledCircle&gt;'], answer: 3, explain: 'The method will hand it Circles. A test that handles only FilledCircles could not cope.' },
      { type: 'exercise', id: 'd17v2-e1', level: 4, kind: 'Exam transfer', concept: 'wildcards', v: { use: ['fam'], code: J`class S {
    static <R, T> R foo(Stream<? extends T> str, R I, Function<? super T, ? extends R> f, BinaryOperator<R> cmb) {
        Stream<R> tmp = str.map(f);
        return tmp.reduce(I, cmb);
    }
}
Stream<Rectangle> rs = Stream.of(new Rectangle(2, 3), new Rectangle(1, 1));
Function<Object, Integer> f = o -> o.toString().length();
System.out.println(S.<Number, Shape>foo(rs, 0, f, (a, b) -> a.intValue() + b.intValue()));`, out: '26' }, title: 'The best signature (after 2425S2 Q4)', prompt: 'Generalise as far as possible:<pre>static &lt;R, T&gt; R foo(Stream&lt;T&gt; str, R I,\n        Function&lt;T, R&gt; f, BinaryOperator&lt;R&gt; cmb) {\n    Stream&lt;R&gt; tmp = str.map(f);\n    return tmp.reduce(I, cmb);\n}</pre>Decide for each parameter separately, with a reason.', hints: ['str: does foo take Ts out of it, or put Ts in?', 'f: which of its two types is consumed and which is produced?', 'cmb takes two Rs <i>and</i> gives an R.'], solution: J`static <R, T> R foo(Stream<? extends T> str,           // produces Ts
        R I,                                            // a plain value: no wildcard needed
        Function<? super T, ? extends R> f,             // consumes T, produces R
        BinaryOperator<R> cmb)                          // consumes and produces R: exactly R`, explain: 'The paper offers <code>BinaryOperator&lt;? extends R&gt;</code> as a tempting last option. It is wrong: reduce feeds Rs into cmb, which a "? extends R" operator cannot accept. A plain parameter such as R I needs no wildcard because ordinary subtyping already applies to it.' }
    ] },

    { title: 'Wildcards in bounds: Comparable<? super T>', mins: 45, stages: ['Worked examples', 'Exam application'], blocks: [
      { type: 'recall', day: 16, sec: 5, html: '<code>&lt;T extends Comparable&lt;T&gt;&gt;</code> means "any T that can be compared with Ts". Today it turns out to be slightly too strict.' },
      { type: 'steps', title: 'Recitation 4, Question 3: the largest in a list', intro: 'Fruit implements Comparable&lt;Fruit&gt;. Orange extends Fruit and adds nothing. We want one maxList for both kinds of list.', steps: [
        { html: 'First version:', v: { use: ['fruit'], post: 'maxList(List.<Fruit>of(new Fruit(1), new Orange(3)))', out: 'Orange3' }, code: J`<T extends Comparable<T>> T maxList(List<T> list) {
    return list.stream().reduce(list.get(0), (a, b) -> b.compareTo(a) > 0 ? b : a);
}` },
        { html: 'Works for a List&lt;Fruit&gt;. For a <b>List&lt;Orange&gt;</b>, T must be Orange, and the bound demands that Orange implement Comparable&lt;<b>Orange</b>&gt;. It does not: it inherits Comparable&lt;<b>Fruit</b>&gt;. <b>Rejected</b>, although oranges can obviously be compared: by weight, as fruits.' },
        { html: '<b>What do we really need?</b> A T that can be compared with Ts <i>by some rule that accepts Ts</i>. The rule may be written for a more general type. compareTo(T other) <b>consumes</b> a T. Consumer: super.' },
        { html: 'So: <code>&lt;T extends Comparable&lt;<b>? super T</b>&gt;&gt;</code>. For T = Orange: Orange &lt;: Comparable&lt;Fruit&gt;, and Fruit is a supertype of Orange. Accepted.', v: { use: ['fruit'], post: 'Orange o = maxList(List.<Orange>of(new Orange(2), new Orange(5))); System.out.println(o);', out: 'Orange5' }, code: J`<T extends Comparable<? super T>> T maxList(List<T> list) {
    return list.stream().reduce(list.get(0), (a, b) -> b.compareTo(a) > 0 ? b : a);
}` },
        { html: 'And the list itself? maxList only takes values out: a producer, so <code>List&lt;? extends T&gt;</code>. The most general version has both:', v: { use: ['fruit'], post: 'System.out.println(A.<Fruit>maxList(List.<Orange>of(new Orange(4))) + " " + A.<Orange>maxList(List.<Orange>of(new Orange(4))) + " " + A.<Fruit>maxList(List.<Fruit>of(new Fruit(9))))', out: 'Orange4 Orange4 Fruit9' }, code: J`class A {
    static <T extends Comparable<? super T>> T maxList(List<? extends T> list) {
        return list.stream()
            .<T>map(x -> x)
            .reduce(list.get(0), (a, b) -> b.compareTo(a) > 0 ? b : a);
    }
}` },
        { html: 'Now a client may write <code>A.&lt;Fruit&gt;maxList(oranges)</code> and receive a Fruit, or <code>A.&lt;Orange&gt;maxList(oranges)</code> and receive an Orange. (The <code>.&lt;T&gt;map(x -&gt; x)</code> only tells Java to treat the elements as Ts.)' }
      ] },
      { type: 'note', kind: 'tip', html: 'You do not need to rediscover this each time. Learn <code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> as a phrase: "T has an ordering that works for it, perhaps inherited". Lecture 6 uses it for the priority queue, tomorrow.' },
      { type: 'exercise', id: 'd17v2-e2', level: 4, kind: 'Exam transfer', concept: 'wildcards', v: { use: ['fam'], code: J`interface I<T, R> { R goo(T x); }
class H { static <A extends I<? super B, ? extends R>, B, R> R hoo(A a, B b) { return a.goo(b); } }
class Meter implements I<Shape, Double> { public Double goo(Shape s) { return s.getArea(); } }
Number n = H.<Meter, Rectangle, Number>hoo(new Meter(), new Rectangle(2, 3)); System.out.println(n);`, out: '6.0' }, title: 'The type of hoo (after 2425S2 Q9)', prompt: 'Given <code>interface I&lt;T, R&gt; { R goo(T x); }</code> and the body <code>return a.goo(b);</code>, complete the most general header: <code>static &lt;A extends I&lt;…, …&gt;, B, R&gt; R hoo(A a, B b)</code>.', hints: ['goo receives b, a B. So the interface\'s first type is …', 'goo\'s result is returned as an R. So the second is …'], solution: 'static <A extends I<? super B, ? extends R>, B, R> R hoo(A a, B b)\n\na.goo(b) puts a B in:   consumer of B -> ? super B\na.goo(b) gives a result returned as R:  producer of R -> ? extends R', solLang: 'text' }
    ] },

    { title: 'Practice: judge, then generalise', mins: 55, stages: ['Guided practice', 'Independent practice'], blocks: [
      { type: 'exercise', id: 'd17v2-e3', level: 2, kind: 'Prediction', concept: 'wildcards', v: { use: ['fam'], code: J`List<? extends Shape> a = List.<Circle>of(new Circle(1));
List<? super Circle> b = new ArrayList<Shape>();
Shape s = a.get(0);
boolean ok = b.add(new FilledCircle(2));
Object o = b.get(0);
List<?> f = a;`, ok: true }, title: 'Eight lines', prompt: 'Judge each, naming a harmed caller for every error.<br>(a) <code>List&lt;? extends Shape&gt; a = List.&lt;Circle&gt;of(new Circle(1));</code><br>(b) <code>List&lt;? super Circle&gt; b = new ArrayList&lt;Shape&gt;();</code><br>(c) <code>List&lt;? super Circle&gt; b2 = new ArrayList&lt;FilledCircle&gt;();</code><br>(d) <code>Shape s = a.get(0);</code><br>(e) <code>Circle c = a.get(0);</code><br>(f) <code>b.add(new FilledCircle(2));</code><br>(g) <code>b.add(new Rectangle(1, 1));</code><br>(h) <code>a.add(new Circle(1));</code>', hints: ['For (f): in a list of Circle, of Shape and of Object, does a FilledCircle belong?'], solution: '(a) ok: Circle is below Shape\n(b) ok: Shape is above Circle\n(c) error: FilledCircle is below Circle, not above\n(d) ok: whatever ? is, it is a Shape\n(e) error: a could be a List<Rectangle>. The compiler uses the declared type,\n    List<? extends Shape>, not the fact that circles were put in\n(f) ok: a FilledCircle is a Circle, a Shape and an Object\n(g) error: b could be a List<Circle>\n(h) error: a could be a List<Rectangle>', solLang: 'text' },
      { type: 'exercise', id: 'd17v2-e4', level: 3, kind: 'Modification', concept: 'wildcards', v: { use: ['fam'], code: J`<T> List<T> keep(List<? extends T> xs, Predicate<? super T> p) { return xs.stream().<T>map(x -> x).filter(p).toList(); }
<T, R> List<R> convert(List<? extends T> xs, Function<? super T, ? extends R> f) { return xs.stream().<R>map(f).toList(); }
<T> void each(List<? extends T> xs, Consumer<? super T> c) { xs.forEach(c); }
<T> T pick(List<? extends T> xs, Supplier<? extends T> dflt) { return xs.isEmpty() ? dflt.get() : xs.get(0); }
<T> T best(T a, T b, Comparator<? super T> cmp) { return cmp.compare(a, b) >= 0 ? a : b; }
Predicate<Object> longName = o -> o.toString().length() > 11;
List<Shape> ss = keep(List.<Circle>of(new Circle(1), new Circle(12)), longName);
List<Number> ns = convert(List.<Rectangle>of(new Rectangle(1, 2)), (Shape s) -> s.getArea());
Comparator<Object> byLen = (x, y) -> x.toString().length() - y.toString().length();
System.out.println(ss + " " + ns + " " + best("aaa", "bb", byLen));`, out: '[Circle(12.0)] [2.0] aaa' }, title: 'Five signatures', prompt: 'Add wildcards wherever they make the method more general and the body still compiles.<br>(1) <code>&lt;T&gt; List&lt;T&gt; keep(List&lt;T&gt; xs, Predicate&lt;T&gt; p)</code><br>(2) <code>&lt;T, R&gt; List&lt;R&gt; convert(List&lt;T&gt; xs, Function&lt;T, R&gt; f)</code><br>(3) <code>&lt;T&gt; void each(List&lt;T&gt; xs, Consumer&lt;T&gt; c)</code><br>(4) <code>&lt;T&gt; T pick(List&lt;T&gt; xs, Supplier&lt;T&gt; dflt)</code>: first element, or the supplied default<br>(5) <code>&lt;T&gt; T best(T a, T b, Comparator&lt;T&gt; cmp)</code>', hints: ['Every list here is only read.', 'Use the table of functional interfaces from section 4.', 'Leave return types without wildcards: a wildcard there only makes life hard for the caller.'], solution: '(1) <T> List<T> keep(List<? extends T> xs, Predicate<? super T> p)\n(2) <T, R> List<R> convert(List<? extends T> xs, Function<? super T, ? extends R> f)\n(3) <T> void each(List<? extends T> xs, Consumer<? super T> c)\n(4) <T> T pick(List<? extends T> xs, Supplier<? extends T> dflt)\n(5) <T> T best(T a, T b, Comparator<? super T> cmp)', solLang: 'text', explain: 'Mastery is 4 of 5. A common over-correction is to put wildcards on return types or on plain values such as T a.' },
      { type: 'exercise', id: 'd17v2-e5', level: 4, kind: 'Exam transfer', concept: 'wildcards', v: { use: ['pair', 'fam'], post: J`System.out.println(reverse(List.<Integer>of(1, 2, 3)) + " " + merging(pairing(List.<Integer>of(1, 2, 3, 4))));
List<Shape> rs = Demo.<Shape>rev(List.<Circle>of(new Circle(1), new Circle(2))); System.out.println(rs);`, out: '[3, 2, 1] [1, 2, 3, 4]\n[Circle(2.0), Circle(1.0)]', pre: 'class Demo { static <T> List<T> rev(List<? extends T> xs) { return IntStream.range(0, xs.size()).<T>mapToObj(i -> xs.get(xs.size() - 1 - i)).toList(); } }' }, title: 'Upgrade your stream methods (after 2223S1 Q2)', prompt: 'On Day 10 you wrote reverse, pairing and merging for Integers. The paper asks for methods "as general as possible". Make them generic, with wildcards where they help. Use <code>record Pair&lt;T, U&gt;(T t, U u) {}</code>.', hints: ['All three only read their input list.', 'merging: "Pairs of elements of the same type": Pair&lt;T, T&gt;. Since a record only produces values, Pair&lt;? extends T, ? extends T&gt; is safe.', 'If inference struggles, put a witness on the operation: <code>.&lt;T&gt;mapToObj(…)</code>, <code>.&lt;T&gt;flatMap(…)</code>.'], solution: J`<T> List<T> reverse(List<? extends T> xs) {
    return IntStream.range(0, xs.size())
        .<T>mapToObj(i -> xs.get(xs.size() - 1 - i))
        .toList();
}

<T> List<Pair<T, T>> pairing(List<? extends T> xs) {
    return IntStream.range(0, xs.size() / 2)
        .mapToObj(i -> new Pair<T, T>(xs.get(2 * i), xs.get(2 * i + 1)))
        .toList();
}

<T> List<T> merging(List<? extends Pair<? extends T, ? extends T>> ps) {
    return ps.stream()
        .<T>flatMap(p -> Stream.<T>of(p.t(), p.u()))
        .toList();
}` },
      { type: 'predict', id: 'd17v2-p1', concept: 'wildcards', v: { use: ['fam'] }, q: 'This compiles. What is printed?', code: J`<T> long howMany(List<? extends T> xs, Predicate<? super T> p) {
    return xs.stream().filter(x -> p.test(x)).count();
}
Predicate<Shape> big = s -> s.getArea() > 5;
System.out.println(howMany(List.<Rectangle>of(new Rectangle(1, 2), new Rectangle(2, 3), new Rectangle(3, 3)), big));`, answer: '2', explain: 'Areas 2, 6, 9. T can be Rectangle (or Shape): the list produces Rectangles, and a test for Shapes can consume them.' },
      { type: 'going', title: 'Going further: Recitation 5, mutable cells and the three kinds of variance', blocks: [
        { type: 'p', html: 'Recitation 5 looks at a <code>Cell&lt;T&gt;</code> that <i>can</i> be changed (deliberately: the course otherwise avoids mutation) in order to see all the rules at once.' },
        { type: 'table', head: ['Method', 'What it does with the cell', 'Weakest type that suffices'], rows: [
          ['<code>T get()</code>', 'takes a T out', '<code>Cell&lt;? extends T&gt;</code> (covariant)'],
          ['<code>void set(T t)</code>', 'puts a T in', '<code>Cell&lt;? super T&gt;</code> (contravariant)'],
          ['<code>String toString()</code>', 'reads it only as an Object', '<code>Cell&lt;?&gt;</code>'],
          ['<code>void swap(Cell&lt;T&gt; other)</code>', 'both in and out', '<code>Cell&lt;T&gt;</code> (invariant)']
        ] },
        { type: 'p', html: '<b>Covariant</b> means the relation goes the same way as the contents: <code>Circle &lt;: Shape</code> gives <code>Cell&lt;Circle&gt; &lt;: Cell&lt;? extends Shape&gt;</code>. <b>Contravariant</b> means it is reversed: <code>Circle &lt;: Shape</code> gives <code>Cell&lt;Shape&gt; &lt;: Cell&lt;? super Circle&gt;</code>. <b>Invariant</b> means no relation at all.' },
        { type: 'p', html: 'The same idea explains overriding. In theory, an override could safely return something more specific (covariant output, which Java allows: Day 15) <i>and</i> accept something more general (contravariant input). Java does not allow the second, because a method with a different parameter type counts as an overload.' }
      ] }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> MCQs give a method body and ask for the most general header, or list several signatures and ask which compiles. Structured questions say "ensure your methods are as general as possible" for a mark or two, <i>or</i> "for simplicity, there is no need to use bounded wildcards", in which case do not waste time on them. Read that sentence of the paper carefully.' },
      { type: 'h', text: 'The routine' },
      { type: 'list', ordered: true, items: [
        'Get it right without wildcards first.',
        'For each <b>parameterised</b> parameter (something with angle brackets), and each type inside the brackets, ask: does the body take these values out, or put them in?',
        'Out: <code>? extends</code>. In: <code>? super</code>. Both: leave it.',
        'Plain parameters (T x) and return types: leave them.',
        'Check with a harmed caller, and with an extreme caller.'
      ] },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Generics are invariant: List&lt;Circle&gt; and List&lt;Shape&gt; are unrelated. Otherwise you could add a Rectangle to a list of Circles.',
        '<code>? extends T</code>: T or below. You can take out Ts; you can add nothing.',
        '<code>? super T</code>: T or above. You can put in Ts; you can take out only Objects.',
        'PECS: producer extends, consumer super.',
        '<code>Function&lt;? super T, ? extends R&gt;</code> and <code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> are worth knowing by heart, with the reason.'
      ] },
      { type: 'mcq', id: 'd17v2-m3', concept: 'wildcards', v: { code: 'void f(List<? super Integer> xs) { Number n = xs.get(0); }', err: 'incompatible types' }, q: 'Inside <code>void f(List&lt;? super Integer&gt; xs)</code>, which line compiles?', options: ['<code>Integer i = xs.get(0);</code>', '<code>Number n = xs.get(0);</code>', '<code>Object o = xs.get(0);</code>', '<code>xs.add(2.5);</code>'], answer: 2, explain: 'It may be a List&lt;Object&gt;, so nothing better than Object is certain. 2.5 would be a Double, which does not belong in a List&lt;Integer&gt;.' },
      { type: 'mcq', id: 'd17v2-m4', concept: 'wildcards', q: 'For <code>&lt;T&gt; void copy(List&lt;?1&gt; from, List&lt;?2&gt; to)</code>, which reads from <i>from</i> and adds to <i>to</i>, the best choice is:', v: { code: '<T> void copy(List<? extends T> from, List<? super T> to) { from.forEach(x -> to.add(x)); }\nList<Object> t = new ArrayList<Object>(); copy(List.<Integer>of(1, 2), t); System.out.println(t);', out: '[1, 2]' }, options: ['? extends T and ? super T', '? super T and ? extends T', 'T and T', '? extends T and ? extends T'], answer: 0, explain: 'from produces, to consumes.' },
      { type: 'checklist', id: 'd17v2-mastery', title: 'Mastery checkpoint', items: ['I can tell the story of the Rectangle in the list of Circles', 'I named a harmed caller for every error in Recitation 4 Q1', '4 of 5 signatures right', 'I can explain Comparable&lt;? super T&gt; using oranges and fruit'] },
      { type: 'p', html: 'Next: <a href="#/day/18">Day 18: an immutable, generic priority queue</a>, which uses everything from the last five days.' }
    ] }
  ]
}); })();
