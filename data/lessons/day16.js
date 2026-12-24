(() => { const J = String.raw;
registerLesson(16, {
  lib: {
    box: J`class Box<T> { private final T item; Box(T item) { this.item = item; } T open() { return this.item; } <R> Box<R> map(Function<T, R> f) { return new Box<R>(f.apply(this.item)); } public String toString() { return "Box(" + this.item + ")"; } }`
  },
  sections: [
    { title: 'The problem generics solve', mins: 35, stages: ['Motivation', 'Intuition', 'Syntax breakdown'], blocks: [
      { type: 'recall', day: 10, sec: 1, html: 'You have been reading <code>List&lt;Integer&gt;</code> and <code>Stream&lt;String&gt;</code> as "list of Integers" and "stream of Strings". Today you learn to write such classes yourself.' },
      { type: 'p', html: 'Suppose you want a simple box that holds one item. A box for Strings:' },
      { type: 'code', v: { post: 'new StringBox("hi").open()', out: 'hi' }, code: J`class StringBox {
    private final String item;
    StringBox(String item) { this.item = item; }
    String open() { return this.item; }
}` },
      { type: 'p', html: 'Next you need a box for Integers, then for Points. Copying the class with one word changed breaks DRY. What about one box for everything, using Object, the ancestor of all classes?' },
      { type: 'code', v: { pre: '', err: 'cannot be converted to java.lang.String' }, code: J`class ObjectBox {
    private final Object item;
    ObjectBox(Object item) { this.item = item; }
    Object open() { return this.item; }
}

ObjectBox b = new ObjectBox("hi");
String s = b.open();        // error: Object cannot be converted to String` },
      { type: 'p', html: 'The box has <b>forgotten</b> what was put in. The compiler knows only "some Object" comes out, so it cannot help you, and it cannot stop somebody putting a Point into a box you meant for Strings.' },
      { type: 'p', html: '<g>generics</g> give the third option: one class with a <b>blank</b> for the type, filled in each time the class is used.' },
      { type: 'explain', title: 'A generic class', v: { post: 'Box<String> b = new Box<String>("hi"); String s = b.open(); System.out.println(s.length() + " " + new Box<Integer>(5));', out: '2 Box(5)' }, code: J`class Box<T> {
    private final T item;

    Box(T item) {
        this.item = item;
    }

    T open() {
        return this.item;
    }

    @Override
    public String toString() {
        return "Box(" + this.item + ")";
    }
}`, notes: {
        '1': '<code>Box&lt;T&gt;</code> declares a <b>type parameter</b> named T. It is a blank: "some type, to be decided by whoever uses this class". By convention it is one capital letter: T (type), E (element), R (result), K and V (key, value).',
        '2': 'T is now used like any other type. In a Box&lt;String&gt; this field is a String; in a Box&lt;Point&gt; it is a Point.',
        '4': 'The constructor is called plain <code>Box</code>, with no &lt;T&gt;.',
        '8': 'open returns a T: exactly the type that went in. Nothing has been forgotten.'
      } },
      { type: 'p', html: 'Compare it with a method. A method has <i>value</i> parameters: <code>square(int x)</code> is filled in by <code>square(5)</code>. A generic class has <i>type</i> parameters: <code>Box&lt;T&gt;</code> is filled in by <code>Box&lt;String&gt;</code>. The String here is the <b>type argument</b>, and <code>Box&lt;String&gt;</code> is a <b>parameterised type</b>.' },
      { type: 'p', html: 'Lecture 5 also calls this <b>parametric polymorphism</b>: one piece of code, many types. (Day 14\'s kind is <i>subtype</i> polymorphism.)' },
      { type: 'code', v: { use: ['box'], err: 'int cannot be converted to java.lang.String' }, code: J`Box<String> b = new Box<String>(5);     // error: the compiler now protects the box` , caption: 'incompatible types: int cannot be converted to String' },
      { type: 'mcq', id: 'd16v2-m1', concept: 'generics', q: 'In <code>class Pair&lt;T, U&gt; { private final T first; private final U second; … }</code>, what is the type of <code>new Pair&lt;String, Integer&gt;("a", 1)</code>\'s second?', options: ['U', 'Object', 'Integer', 'String'], answer: 2, explain: 'U is filled in with Integer.' }
    ] },

    { title: 'Generic methods, inference and type witnesses', mins: 35, stages: ['Syntax breakdown', 'Technical'], blocks: [
      { type: 'p', html: 'A single method can have its own blank, even in a class that is not generic. The type parameter is declared <b>just before the return type</b>:' },
      { type: 'explain', title: 'Reading a generic method header', v: { post: 'System.out.println(firstOr(List.of("a", "b"), "z") + firstOr(List.of(), "z"))', out: 'az' }, code: J`<T> T firstOr(List<T> xs, T other) {
    return xs.isEmpty() ? other : xs.get(0);
}`, notes: {
        '1': 'Three separate things stand in a row. <code>&lt;T&gt;</code>: "this method has a type blank called T" (the declaration). <code>T</code>: the return type. <code>firstOr</code>: the name. Then the parameters use T: a list of T and one T. Read it aloud: "for any type T, given a List of T and a T, gives back a T".',
        '2': 'The body may only do things that work for <b>every</b> T: store it, return it, pass it along, call toString or equals. It may not add it or call length().'
      } },
      { type: 'note', kind: 'warn', html: 'Forgetting the declaration is a classic slip: <code>T firstOr(List&lt;T&gt; xs, T other)</code> gives "cannot find symbol: class T", because Java looks for an actual class called T.' },
      { type: 'h', text: 'Who fills in the blank?' },
      { type: 'p', html: 'Two ways. With <g>type inference</g>, the compiler works it out from the arguments: in <code>firstOr(List.of("a"), "z")</code>, T must be String. With a <g>type witness</g>, you state it explicitly, between the dot and the method name:' },
      { type: 'code', lang: 'jshell', code: J`jshell> Optional.of("cs2030")
$.. ==> Optional[cs2030]
jshell> Optional.<String>of("cs2030")
$.. ==> Optional[cs2030]
jshell> List.<Integer>of()
$.. ==> []` },
      { type: 'p', html: 'The lectures and papers write witnesses a lot (<code>List.&lt;Integer&gt;of(1, 2)</code>, <code>new Pair&lt;Long, Double&gt;(…)</code>). They document your intention and make the compiler check it. They are <i>necessary</i> where there is nothing to infer from, such as an empty list used directly.' },
      { type: 'h', text: 'Class scope and method scope' },
      { type: 'p', html: 'A type parameter has a <g>scope</g>, like a variable. In a generic class, the class\'s T is available in all instance methods. A method may add one of its own:' },
      { type: 'code', v: { post: 'System.out.println(new Box<String>("cs2030").map(s -> s.length()).map(n -> n * 2))', out: 'Box(12)' }, code: J`class Box<T> {                                    // T: decided when a Box is created
    private final T item;

    Box(T item) {
        this.item = item;
    }

    <R> Box<R> map(Function<T, R> f) {            // R: decided at each call of map
        return new Box<R>(f.apply(this.item));
    }

    @Override
    public String toString() {
        return "Box(" + this.item + ")";
    }
}` },
      { type: 'p', html: 'A <code>Box&lt;String&gt;</code> has T = String for its whole life. But one call of map may turn it into a Box of Integers and another into a Box of Points, so R cannot belong to the class; it belongs to the call. This is exactly how <code>Optional.map</code> and <code>Stream.map</code> are declared. Section 4 explains <code>Function&lt;T, R&gt;</code>.' },
      { type: 'exercise', id: 'd16v2-e1', level: 2, kind: 'Implementation', concept: 'generics', v: { post: 'Couple<String, Integer> c = new Couple<String, Integer>("a", 1); System.out.println(c + " " + c.swap() + " " + c.swap().first() + " " + twice("x"));', out: '(a, 1) (1, a) 1 (x, x)' }, title: 'Couple', prompt: 'Write a generic immutable class <code>Couple&lt;T, U&gt;</code> with <code>first()</code>, <code>second()</code>, a toString like <code>(a, 1)</code> and <code>swap()</code>. Then write a generic method <code>twice</code> that turns any value x into the couple (x, x).', hints: ['What is the type of a swapped Couple&lt;T, U&gt;?', 'twice declares its own &lt;T&gt; before the return type Couple&lt;T, T&gt;.'], solution: J`class Couple<T, U> {
    private final T t;
    private final U u;

    Couple(T t, U u) {
        this.t = t;
        this.u = u;
    }

    T first() {
        return this.t;
    }

    U second() {
        return this.u;
    }

    Couple<U, T> swap() {
        return new Couple<U, T>(this.u, this.t);
    }

    @Override
    public String toString() {
        return "(" + this.t + ", " + this.u + ")";
    }
}

<T> Couple<T, T> twice(T x) {
    return new Couple<T, T>(x, x);
}`, explain: 'The course supplies a class like this, called Pair, for you to use in labs and exams.' }
    ] },

    { title: 'Boxing: ints inside generic types', mins: 25, stages: ['Technical', 'Contrast'], blocks: [
      { type: 'p', html: 'Only reference types may fill a type blank. <code>List&lt;int&gt;</code> is an error. For each <g>primitive type</g> Java provides a <b>wrapper class</b>, an object holding one value: int → <code>Integer</code>, double → <code>Double</code>, boolean → <code>Boolean</code>, char → <code>Character</code>, long → <code>Long</code>.' },
      { type: 'p', html: 'Java converts for you. int to Integer is <b>autoboxing</b>; Integer to int is <b>unboxing</b>:' },
      { type: 'code', lang: 'jshell', code: J`jshell> int x = 1
x ==> 1
jshell> Optional<Integer> oi = Optional.<Integer>of(x)
oi ==> Optional[1]
jshell> int y = oi.orElse(-1)
y ==> 1` },
      { type: 'h', text: 'Three places where it bites' },
      { type: 'code', lang: 'jshell', code: J`jshell> Integer a = 1000
a ==> 1000
jshell> Integer b = 1000
b ==> 1000
jshell> a == b
$.. ==> false
jshell> a.equals(b)
$.. ==> true
jshell> List.of(1000).get(0) == List.of(1000).get(0)
$.. ==> false`, caption: 'Integers are objects, so == compares arrows. Always use equals for list elements.' },
      { type: 'list', items: [
        '<b>== on Integers.</b> Confusingly, it often gives true for small values (−128 to 127), because Java reuses those objects. So the bug hides in tests with small numbers.',
        '<b>No double conversion.</b> Java boxes int to Integer, or widens int to double, but does not do both at once: <code>Double d = 1;</code> is an error (int cannot be converted to Double). Write <code>1.0</code>.',
        '<b>Wrapper types are unrelated to each other.</b> An Integer is not a Double. Both are subclasses of <code>Number</code>.'
      ] },
      { type: 'mcq', id: 'd16v2-m2', concept: 'generics', v: { code: 'List<Double> xs = List.<Double>of(1, 2);', err: 'int cannot be converted to java.lang.Double' }, q: 'Which does not compile?', options: ['<code>List&lt;Integer&gt; xs = List.of(1, 2);</code>', '<code>double d = List.of(1, 2).get(0);</code>', '<code>List&lt;Double&gt; xs = List.&lt;Double&gt;of(1, 2);</code>', '<code>List&lt;Number&gt; xs = List.of(1, 2.5);</code>'], answer: 2, explain: 'The witness says Double, but 1 is an int, and int → Double would need two steps. In the second option an Integer is unboxed to int, then widened to double, which is allowed.' }
    ] },

    { title: 'Functional interfaces: the type of a lambda', mins: 50, stages: ['Motivation', 'Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'recall', day: 9, sec: 3, html: 'filter wants "one in, boolean out"; map wants "one in, one out". You wrote lambdas of the right shape. But everything in Java has a type. What is the <b>type</b> of <code>x -&gt; x % 2 == 0</code>?' },
      { type: 'p', html: 'Java\'s answer is neat: a lambda is an object of an <g>interface</g> type that has <b>exactly one abstract method</b>. Such an interface is called a <g>functional interface</g>, or SAM (single abstract method) interface. The lambda supplies the body of that one method. Because there is only one, no name is needed.' },
      { type: 'code', v: false, code: J`public interface Predicate<T> {
    boolean test(T t);
}`, caption: 'From the Java library (simplified)' },
      { type: 'h', text: 'The same thing, three ways' },
      { type: 'steps', title: 'From class to lambda', intro: 'Goal: something that can be given to filter to keep even numbers.', steps: [
        { html: '<b>1. A named class</b> that implements the interface, as on Day 14:', v: { post: 'Stream.of(1, 2, 3, 4).filter(new EvenPredicate()).toList()', out: '[2, 4]' }, code: J`class EvenPredicate implements Predicate<Integer> {
    @Override
    public boolean test(Integer x) {
        return x % 2 == 0;
    }
}

Predicate<Integer> p1 = new EvenPredicate();` },
        { html: '<b>2. An <g>anonymous class</g>.</b> If the class is needed only once, skip the name: write <code>new</code>, the interface, and the class body on the spot. This does not contradict "an interface cannot be instantiated": you are creating an object of a new, nameless class that implements it.', v: { post: 'Stream.of(1, 2, 3, 4).filter(p2).toList()', out: '[2, 4]' }, code: J`Predicate<Integer> p2 = new Predicate<Integer>() {
    @Override
    public boolean test(Integer x) {
        return x % 2 == 0;
    }
};` },
        { html: '<b>3. A lambda.</b> The compiler sees that a Predicate&lt;Integer&gt; is wanted, knows its only method is <code>boolean test(Integer)</code>, and needs nothing but the parameter name and the body:', v: { post: 'Stream.of(1, 2, 3, 4).filter(p3).toList()', out: '[2, 4]' }, code: 'Predicate<Integer> p3 = x -> x % 2 == 0;' },
        { html: 'All three are used identically: <code>p1.test(8)</code>, <code>p2.test(8)</code>, <code>p3.test(8)</code> are all true. <b>A lambda does not run until its one method is called.</b> Writing <code>p3(8)</code> is an error in Java; you must call the method by name.' }
      ] },
      { type: 'p', html: 'When must you use an anonymous class instead of a lambda? When the interface has more than one abstract method, when it is an abstract <i>class</i>, or when you need fields or a toString of your own.' },
      { type: 'h', text: 'The ones to know by heart' },
      { type: 'table', head: ['Interface', 'Its method', 'Shape', 'Used by'], rows: [
        ['<g>Predicate</g>&lt;T&gt;', '<code>boolean test(T t)</code>', 'T → boolean', 'filter, anyMatch'],
        ['<g>Function</g>&lt;T, R&gt;', '<code>R apply(T t)</code>', 'T → R', 'map, flatMap'],
        ['BiFunction&lt;T, U, R&gt;', '<code>R apply(T t, U u)</code>', '(T, U) → R', 'three-argument reduce'],
        ['<g>BinaryOperator</g>&lt;T&gt;', '<code>T apply(T a, T b)</code>', '(T, T) → T', 'reduce'],
        ['UnaryOperator&lt;T&gt;', '<code>T apply(T t)</code>', 'T → T', 'iterate'],
        ['<g>Consumer</g>&lt;T&gt;', '<code>void accept(T t)</code>', 'T → nothing', 'forEach, ifPresent'],
        ['<g>Supplier</g>&lt;T&gt;', '<code>T get()</code>', 'nothing → T', 'generate, orElseGet'],
        ['<g>Comparator</g>&lt;T&gt;', '<code>int compare(T a, T b)</code>', '(T, T) → int', 'sorted, max']
      ] },
      { type: 'note', kind: 'tip', html: 'Learn the <b>shapes</b>, not the list. A parameter of type <code>Function&lt;String, Integer&gt;</code> says "give me something that turns a String into an Integer". In exam questions the shape tells you what the lambda must take and return before you think about what it should do.' },
      { type: 'exercise', id: 'd16v2-e2', level: 2, kind: 'Implementation', concept: 'lambda', v: { post: 'System.out.println(longer.test("hello") + " " + len.apply("cs2030") + " " + repeat.apply("ab", 3) + " " + larger.apply(4, 9) + " " + zero.get()); shout.accept("hi");', out: 'true 6 ababab 9 0\nHI!' }, title: 'Name the type, write the lambda', prompt: 'Declare a variable of the right functional interface type for each: (1) is a String longer than 3? (2) the length of a String; (3) a String repeated n times (inputs: String, Integer); (4) the larger of two Integers; (5) always gives 0; (6) prints a String in capitals with an exclamation mark.', hints: ['Count the inputs, then look at the output type.', '<code>s.repeat(n)</code> repeats a String.'], solution: J`Predicate<String> longer = s -> s.length() > 3;
Function<String, Integer> len = s -> s.length();
BiFunction<String, Integer, String> repeat = (s, n) -> s.repeat(n);
BinaryOperator<Integer> larger = (a, b) -> a > b ? a : b;
Supplier<Integer> zero = () -> 0;
Consumer<String> shout = s -> System.out.println(s.toUpperCase() + "!");` },
      { type: 'h', text: 'Writing your own' },
      { type: 'p', html: 'Any interface with one abstract method will do, including yours. A lambda can implement it, and your methods can take it as a parameter:' },
      { type: 'code', v: { post: 'System.out.println(twice(x -> x + 3, 10) + " " + twice(s -> s + "!", "hey"))', out: '16 hey!!' }, code: J`<T> T twice(Function<T, T> f, T x) {
    return f.apply(f.apply(x));
}` },
      { type: 'predict', id: 'd16v2-p1', concept: 'lambda', rows: 3, q: 'What is printed?', code: J`interface Combiner { int go(int a, int b); }
int use(Combiner c) {
    System.out.println("using");
    return c.go(3, 4);
}
Combiner add = (a, b) -> { System.out.println("adding"); return a + b; };
System.out.println(use(add));`, answer: 'using\nadding\n7', explain: 'Defining add prints nothing: it only stores the function. "using" is printed first; the lambda\'s body runs when go is called.' }
    ] },

    { title: 'Comparator and Comparable: putting things in order', mins: 45, stages: ['Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'To sort, a computer must repeatedly ask "which of these two comes first?". There are two ways to supply the answer.' },
      { type: 'h', text: 'Comparator: a separate judge' },
      { type: 'p', html: 'A <g>Comparator</g>&lt;T&gt; compares two objects handed to it, <code>int compare(T a, T b)</code>. Only the <b>sign</b> of the result matters:' },
      { type: 'table', head: ['Result', 'Meaning'], rows: [['negative', 'a comes before b'], ['positive', 'b comes before a'], ['zero', 'neither goes first']] },
      { type: 'p', html: 'For ints, <code>a - b</code> has the right sign for increasing order: 3 − 8 is negative, so 3 comes first. Swap them, <code>b - a</code>, for decreasing order.' },
      { type: 'code', lang: 'jshell', code: J`jshell> Stream.of("gong", "xi", "fa", "cai").sorted((x, y) -> x.length() - y.length()).toList()
$.. ==> [xi, fa, cai, gong]
jshell> Stream.of(3, 8, 1).sorted((a, b) -> b - a).toList()
$.. ==> [8, 3, 1]
jshell> Stream.of("gong", "xi", "cai").max((x, y) -> x.length() - y.length())
$.. ==> Optional[gong]`, caption: '"xi" and "fa" tie at length 2 and keep their original order. max needs a comparator too, and returns an Optional.' },
      { type: 'h', text: 'Comparable: an order built into the class' },
      { type: 'p', html: 'Some classes have one obvious order: numbers by size, Strings alphabetically. Such a class implements <g>Comparable</g>&lt;T&gt; with <code>int compareTo(T other)</code>: "how do <i>I</i> compare with other?" This is the <b>natural order</b>, and it is what <code>sorted()</code> with no argument uses.' },
      { type: 'code', v: { post: 'System.out.println(Stream.of(new Task("lab", 5), new Task("exam", 1), new Task("essay", 3)).sorted().toList())', out: '[exam, essay, lab]' }, code: J`class Task implements Comparable<Task> {
    private final String name;
    private final int daysLeft;

    Task(String name, int daysLeft) {
        this.name = name;
        this.daysLeft = daysLeft;
    }

    @Override
    public int compareTo(Task other) {
        return this.daysLeft - other.daysLeft;       // most urgent first
    }

    @Override
    public String toString() {
        return this.name;
    }
}` },
      { type: 'table', head: ['', 'Comparable&lt;T&gt;', 'Comparator&lt;T&gt;'], rows: [
        ['Method', '<code>a.compareTo(b)</code>: one parameter', '<code>cmp.compare(a, b)</code>: two parameters'],
        ['Where it lives', 'inside the class itself', 'outside, often as a lambda'],
        ['How many orders', 'one', 'as many as you like'],
        ['Used by', '<code>sorted()</code>', '<code>sorted(cmp)</code>']
      ] },
      { type: 'note', kind: 'warn', html: '<b>Doubles:</b> <code>(a, b) -&gt; a.time() - b.time()</code> does not compile if time is a double, since compare must return an int. And casting to int is a real bug: (int) 0.4 is 0, so 0.4 and 0.1 would count as equal. Use <code>Double.compare(a, b)</code>, and <code>Integer.compare(a, b)</code> for ints that may be very large. Your Lab 3 slides recommend these too.' },
      { type: 'p', html: '<b>Breaking ties.</b> Compare the main field; only if the result is 0, compare the second:' },
      { type: 'code', v: { pre: 'record Ev(double time, int id) {}', post: 'Stream.of(new Ev(1.0, 2), new Ev(0.5, 9), new Ev(1.0, 1)).sorted(cmp).map(e -> e.id()).toList()', out: '[9, 1, 2]' }, code: J`Comparator<Ev> cmp = (a, b) -> {
    int byTime = Double.compare(a.time(), b.time());
    return byTime != 0 ? byTime : Integer.compare(a.id(), b.id());
};`, caption: 'record Ev(double time, int id) {}. The project orders its events like this.' },
      { type: 'steps', title: 'Recitation 4, Question 2: max of three', intro: 'Write a method that returns the largest of three values of any type.', steps: [
        { html: '<b>Attempt with only T.</b> The body <code>b &gt; max</code> cannot work: &gt; is for numbers, and T could be anything. We need a judge.' },
        { html: '<b>Version 1: take a Comparator.</b> "b is larger than max" is <code>comp.compare(b, max) &gt; 0</code>.', v: { post: 'System.out.println(max3(-1, 2, -3, (x, y) -> x - y) + " " + max3("a", "ccc", "bb", (x, y) -> x.length() - y.length()))', out: '2 ccc' }, code: J`<T> T max3(T a, T b, T c, Comparator<T> comp) {
    T max = a;
    if (comp.compare(b, max) > 0) {
        max = b;
    }
    if (comp.compare(c, max) > 0) {
        max = c;
    }
    return max;
}` },
        { html: '<b>Version 2: use the natural order.</b> Write <code>b.compareTo(max) &gt; 0</code>? With plain &lt;T&gt; it fails: "cannot find symbol: method compareTo(T)". Quite right: nothing says that a T has such a method.' },
        { html: '<b>Restrict T.</b> <code>&lt;T extends Comparable&lt;T&gt;&gt;</code> means "any type T <i>that can be compared with other Ts</i>". This is a <g>bounded type parameter</g>. In this position <code>extends</code> is used for interfaces too. Inside the method, T now has everything Comparable&lt;T&gt; offers.', v: { post: 'System.out.println(max3(-1, 2, -3) + " " + max3("gong", "xi", "fa"))', out: '2 xi' }, code: J`<T extends Comparable<T>> T max3(T a, T b, T c) {
    T max = a;
    if (b.compareTo(max) > 0) {
        max = b;
    }
    if (c.compareTo(max) > 0) {
        max = c;
    }
    return max;
}` },
        { html: 'Now <code>max3(new Box&lt;Integer&gt;(1), …)</code> is rejected at compile time, because Box is not Comparable. The guide goes one step further, to <code>Comparable&lt;? super T&gt;</code>. That "? super" is tomorrow\'s lesson.' }
      ] }
    ] },

    { title: 'Practice set', mins: 50, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd16v2-e3', level: 2, kind: 'Debugging', concept: 'generics', v: { post: 'System.out.println(last(List.of(1, 2, 3)) + " " + isBig.test(200) + " " + xs + " " + sm);', out: '3 true [1, 2] [bee, wasp]' }, title: 'Five generic errors', prompt: 'Explain and fix each.', code: J`T last(List<T> xs) { return xs.get(xs.size() - 1); }

Predicate<int> isBig = x -> x > 100;

List<Integer> xs = new List<Integer>(1, 2);

boolean b = isBig(200);

List<String> sm = Stream.of("wasp", "bee").sorted((a, b) -> a.length() < b.length()).toList();`, hints: ['Where is T declared?', 'Only reference types.', 'List is an interface.', 'How is a functional object called?', 'What must a comparator return?'], solution: J`<T> T last(List<T> xs) { return xs.get(xs.size() - 1); }   // declare <T>

Predicate<Integer> isBig = x -> x > 100;                    // Integer, not int

List<Integer> xs = List.<Integer>of(1, 2);                  // an interface cannot be instantiated

boolean b = isBig.test(200);                                // call its method

List<String> sm = Stream.of("wasp", "bee")
    .sorted((p, q) -> p.length() - q.length()).toList();    // int, not boolean` },
      { type: 'exercise', id: 'd16v2-e4', level: 3, kind: 'Implementation', concept: 'generics', v: { post: J`System.out.println(count(List.of("a", "bbb", "cc"), s -> s.length() > 1));
System.out.println(applyAll(List.of("a", "bbb"), s -> s.length()));
System.out.println(fold(List.of(1, 2, 3), 0, (a, b) -> a + b));
System.out.println(bestBy(List.of("xi", "gong", "cai"), s -> s.length()));`, out: '2\n[1, 3]\n6\nOptional[gong]' }, title: 'Your own higher-order methods', prompt: 'Write generic methods, one return each: (1) <code>count(list, predicate)</code> → long. (2) <code>applyAll(list, function)</code> → a list of results, possibly of another type. (3) <code>fold(list, start, operator)</code>. (4) <code>bestBy(list, scorer)</code>: the element for which the scorer (T → Integer) is largest, as an Optional.', hints: ['(2) needs two type parameters, &lt;T, R&gt;.', '(4) Stream\'s max takes a comparator that you build from the scorer.'], solution: J`<T> long count(List<T> xs, Predicate<T> p) {
    return xs.stream().filter(p).count();
}

<T, R> List<R> applyAll(List<T> xs, Function<T, R> f) {
    return xs.stream().map(f).toList();
}

<T> T fold(List<T> xs, T start, BinaryOperator<T> op) {
    return xs.stream().reduce(start, op);
}

<T> Optional<T> bestBy(List<T> xs, Function<T, Integer> score) {
    return xs.stream().max((a, b) -> score.apply(a) - score.apply(b));
}`, explain: 'filter(p) needs no new lambda: p already <i>is</i> a Predicate. Writing <code>filter(x -&gt; p.test(x))</code> is equivalent.' },
      { type: 'exercise', id: 'd16v2-e5', level: 3, kind: 'Implementation', concept: 'generics', v: { post: 'List<Student> ss = List.of(new Student("Bo", 72), new Student("Al", 72), new Student("Cy", 90)); System.out.println(ss.stream().sorted().toList() + " " + ss.stream().sorted((a, b) -> b.compareTo(a)).toList());', out: '[Cy 90, Al 72, Bo 72] [Bo 72, Al 72, Cy 90]' }, title: 'Natural order with a tie-break', prompt: 'Student has a name and a mark, displayed as <code>Cy 90</code>. Natural order: highest mark first; equal marks in alphabetical order of name. Sort a list, then sort it in reverse without writing a new comparison from scratch.', hints: ['Higher mark first: which way round is the subtraction?', 'Strings have compareTo.', 'To reverse, swap the arguments.'], solution: J`class Student implements Comparable<Student> {
    private final String name;
    private final int mark;

    Student(String name, int mark) {
        this.name = name;
        this.mark = mark;
    }

    @Override
    public int compareTo(Student other) {
        int byMark = Integer.compare(other.mark, this.mark);
        return byMark != 0 ? byMark : this.name.compareTo(other.name);
    }

    @Override
    public String toString() {
        return this.name + " " + this.mark;
    }
}
// reverse: sorted((a, b) -> b.compareTo(a))` },
      { type: 'exercise', id: 'd16v2-e6', level: 4, kind: 'Exam transfer', concept: 'generics', v: { post: J`Command<Integer> addTen = new Add(10);
System.out.println(addTen.execute(5));
System.out.println(invalid("fly").execute(5));`, out: 'added 10\n15\ninvalid command: fly\n5' }, title: 'Generic commands (after 2223S2 Q3a and Q4b)', prompt: 'A command acts on a <i>receiver</i> of some type T: its method <code>execute</code> takes a T and returns the T that results. (a) Write the generic abstract class <code>Command</code>. (b) Write a command <code>Add</code> on Integers: created with an amount, it prints <code>added 10</code> and returns the new number. (c) Write a method <code>Command&lt;Integer&gt; invalid(String input)</code> that returns, without defining a named class, a command that prints <code>invalid command: fly</code> and leaves the receiver unchanged. Why can (c) not be a lambda?', hints: ['abstract class Command&lt;T&gt; with one abstract method T execute(T receiver).', 'Add extends Command&lt;Integer&gt;: here the blank is filled in, so Add itself is not generic.', '(c) an anonymous class.'], solution: J`abstract class Command<T> {
    abstract T execute(T receiver);
}

class Add extends Command<Integer> {
    private final int amount;

    Add(int amount) {
        this.amount = amount;
    }

    @Override
    Integer execute(Integer receiver) {
        System.out.println("added " + this.amount);
        return receiver + this.amount;
    }
}

Command<Integer> invalid(String input) {
    return new Command<Integer>() {
        @Override
        Integer execute(Integer receiver) {
            System.out.println("invalid command: " + input);
            return receiver;
        }
    };
}`, explain: 'Lambdas can implement only <b>interfaces</b> with a single abstract method. The paper demands an abstract class, so an anonymous class is needed. In the paper the receiver is the City from Day 11; you will complete the question on Day 18.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> Every structured question that says "write a generic method" tests section 2: declare the type parameters, get the header right, then the pipeline. Many papers give marks for the header alone. Functional interface types appear in those headers, so you must be able to go from "takes a constraint on the rows" to <code>Predicate&lt;T&gt;</code> without hesitation.' },
      { type: 'h', text: 'From English to a header: a routine' },
      { type: 'list', ordered: true, items: [
        'What goes in? Give each input a type, using T, U, R where "any type" is meant.',
        'Is an input a <i>behaviour</i>? Name its shape: test → Predicate, transform → Function, combine → BinaryOperator, use up → Consumer, produce → Supplier.',
        'What comes out? Could it be missing? Then Optional.',
        'Collect every letter you used and declare it before the return type: <code>&lt;T, R&gt;</code>.'
      ] },
      { type: 'exercise', id: 'd16v2-e7', level: 3, kind: 'Exam transfer', concept: 'generics', v: { code: J`record Pair<T, U>(T t, U u) {}
<T> Stream<T> select(Stream<T> table, Predicate<T> cond) { return null; }
<T, R> Stream<R> column(Stream<T> table, Function<T, R> col) { return null; }
<T> Optional<Pair<T, List<T>>> takeFirst(List<T> xs) { return null; }
<T> void each(List<T> xs, Consumer<T> c) { }`, ok: true }, title: 'Headers only', prompt: 'Write only the header: (a) from a stream of rows, keep those satisfying a condition; (b) from a stream of rows, compute one column value for each; (c) split a list into its first element and the rest, if it has a first element; (d) do something with each element of a list, returning nothing.', hints: ['(c) The result has two parts, which may both be missing.'], solution: '<T> Stream<T> select(Stream<T> table, Predicate<T> cond)\n<T, R> Stream<R> column(Stream<T> table, Function<T, R> col)\n<T> Optional<Pair<T, List<T>>> takeFirst(List<T> xs)\n<T> void each(List<T> xs, Consumer<T> c)', solLang: 'text', explain: '(a) to (c) are close relatives of headers wanted in 2425S2 Section B.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'A type parameter is a blank for a type. A class\'s T lasts for the object\'s life; a method\'s own &lt;R&gt; lasts for one call.',
        'Generic method: <code>&lt;T&gt;</code> before the return type.',
        'Type arguments must be reference types; Java boxes and unboxes. Compare Integers with equals.',
        'A lambda is an object of a functional interface: one with a single abstract method. Call it through that method.',
        'Comparator: outside judge, two arguments. Comparable: built in, one argument. Only the sign matters.',
        '<code>&lt;T extends Comparable&lt;T&gt;&gt;</code> restricts T so that compareTo may be called.'
      ] },
      { type: 'mcq', id: 'd16v2-m3', concept: 'lambda', v: { code: 'interface Two { void a(); void b(); }\nTwo t = () -> {};', err: 'incompatible types' }, q: 'Why does <code>Two t = () -&gt; {};</code> fail if Two has two abstract methods?', options: ['void methods cannot be lambdas', 'The compiler cannot tell which method the lambda implements, so Two is not a functional interface', 'Lambdas need at least one parameter', 'Two must be generic'], answer: 1, explain: 'A lambda is only allowed where exactly one abstract method is waiting for a body.' },
      { type: 'mcq', id: 'd16v2-m4', concept: 'generics', v: { code: 'System.out.println(Stream.of(5, 2, 9).sorted((a, b) -> 0).toList() + " " + Stream.of(5, 2, 9).sorted((a, b) -> b - a).toList())', out: '[5, 2, 9] [9, 5, 2]' }, q: '<code>Stream.of(5, 2, 9).sorted((a, b) -&gt; b - a).toList()</code> gives:', options: ['[2, 5, 9]', '[9, 5, 2]', '[5, 2, 9]', 'A compile error'], answer: 1, explain: 'For a = 9, b = 5: 5 − 9 is negative, so 9 comes first: decreasing order.' },
      { type: 'checklist', id: 'd16v2-mastery', title: 'Mastery checkpoint', items: ['I wrote the same predicate as a class, an anonymous class and a lambda', 'I can name the functional interface for each of the six shapes', 'max3 works both with a Comparator and with Comparable', 'I can turn an English description into a generic header'] },
      { type: 'p', html: 'Next: <a href="#/day/17">Day 17: invariance, wildcards and PECS</a>.' }
    ] }
  ]
}); })();
