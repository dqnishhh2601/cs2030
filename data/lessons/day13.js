registerLesson(13, {
  sections: [
    { title: 'Retention check (Days 10–12)', mins: 5, blocks: [
      { type: 'mcq', id: 'd13-r1', concept: 'wildcards', q: 'Day 11\'s Transformer had one method, <code>R apply(T t)</code>. Most general type for a transformer parameter that turns T values into R values?', options: ['<code>Transformer&lt;T, R&gt;</code>', '<code>Transformer&lt;? super T, ? extends R&gt;</code>', '<code>Transformer&lt;? extends T, ? super R&gt;</code>', '<code>Transformer&lt;Object, Object&gt;</code>'], answer: 1, explain: 'Input super, output extends. Today you meet Java\'s built-in version, Function.' }
    ] },
    { title: 'Passing behaviour around', mins: 15, blocks: [
      { type: 'p', html: '<b>The problem:</b> on Day 11, using mapAll with a new transformation meant writing a whole named class (Len, Doubler) just to hold one line of logic. The second half of CS2030 passes small pieces of behaviour around constantly (what to map, what to filter, what to do later), so that boilerplate must go.' },
      { type: 'p', html: '<b>Connection:</b> in the diagnostic you saw Python\'s <code>apply(lambda y: y + 3, 1)</code>. A Java lambda is the same idea: a function written inline as a value. Java adds one rule: every lambda has an interface type that says what it takes and returns.' }
    ] },
    { title: 'From named class to lambda in three steps', mins: 35, blocks: [
      { type: 'steps', title: 'Three ways to write "double it"', intro: 'All three create an object with an apply method. Using Day 11\'s <code>interface Transformer&lt;T, R&gt; { R apply(T t); }</code>.', steps: [
        { html: '<b>Named class</b> (Day 11): a full class just for one method.', code: 'class Doubler implements Transformer<Integer, Integer> {\n    @Override\n    public Integer apply(Integer x) {\n        return x * 2;\n    }\n}\nTransformer<Integer, Integer> t1 = new Doubler();' },
        { html: '<b>Anonymous class:</b> define and create in one expression, with no class name. JShell shows it as <code>1@566776ad</code>.', code: 'Transformer<Integer, Integer> t2 = new Transformer<Integer, Integer>() {\n    @Override\n    public Integer apply(Integer x) {\n        return x * 2;\n    }\n};' },
        { html: '<b>Lambda:</b> the interface has exactly one abstract method, so Java knows which method you mean and what its types are. Keep only the parameter and the body.', code: 'Transformer<Integer, Integer> t3 = x -> x * 2;\n\n// t1.apply(5) + t2.apply(5) + t3.apply(5) ==> 30' }
      ] },
      { type: 'p', html: '<b>Formally:</b> an interface with exactly one abstract method is a <b>functional interface</b>. A lambda can be used wherever a functional interface is expected; its parameter and return types come from that interface (the <b>target type</b>).' },
      { type: 'table', head: ['Lambda form', 'Meaning'], rows: [
        ['<code>x -&gt; x * 2</code>', 'one parameter, expression body (its value is returned)'],
        ['<code>(x, y) -&gt; x + y</code>', 'two parameters need parentheses'],
        ['<code>() -&gt; "hello"</code>', 'no parameters'],
        ['<code>x -&gt; { String s = "&lt;" + x + "&gt;"; return s; }</code>', 'block body: statements, and an explicit <code>return</code>']
      ] },
      { type: 'note', kind: 'warn', html: '<p>A lambda only works for an <b>interface</b> with one abstract method. 2223S2\'s <code>Command&lt;T&gt;</code> is an abstract <i>class</i>, so <code>Command&lt;Integer&gt; c = x -&gt; x + 1</code> fails: "Command is not a functional interface". Use an anonymous class instead. This matters for 2223S2 Q4(b).</p>' }
    ] },
    { title: 'The built-in functional interfaces', mins: 35, blocks: [
      { type: 'p', html: 'Java provides ready-made functional interfaces in <code>java.util.function</code> (JShell imports them for you; in a file add <code>import java.util.function.*;</code>). Memorise the method name of each: calling the wrong one is a common exam slip.' },
      { type: 'table', head: ['Interface', 'Method', 'Shape', 'Example'], rows: [
        ['<code>Function&lt;T, R&gt;</code>', '<code>R apply(T)</code>', 'T → R', '<code>Function&lt;String, Integer&gt; len = s -&gt; s.length();</code>'],
        ['<code>BiFunction&lt;T, U, R&gt;</code>', '<code>R apply(T, U)</code>', '(T, U) → R', '<code>(x, y) -&gt; x + y</code>'],
        ['<code>Supplier&lt;T&gt;</code>', '<code>T get()</code>', '() → T', '<code>() -&gt; "hello"</code>'],
        ['<code>Consumer&lt;T&gt;</code>', '<code>void accept(T)</code>', 'T → nothing', '<code>s -&gt; System.out.println(s)</code>'],
        ['<code>Predicate&lt;T&gt;</code>', '<code>boolean test(T)</code>', 'T → boolean', '<code>x -&gt; x % 2 == 0</code>'],
        ['<code>UnaryOperator&lt;T&gt;</code>', '<code>T apply(T)</code>', 'T → T', '<code>s -&gt; s + s</code>'],
        ['<code>BinaryOperator&lt;T&gt;</code>', '<code>T apply(T, T)</code>', '(T, T) → T', '<code>(a, b) -&gt; a * b</code>'],
        ['<code>Runnable</code>', '<code>void run()</code>', '() → nothing', '<code>() -&gt; System.out.println("run")</code>']
      ] },
      { type: 'h', text: 'Method references' },
      { type: 'p', html: 'When a lambda only calls one existing method, you can name the method instead: <code>String::length</code> means <code>s -&gt; s.length()</code>; <code>Integer::sum</code> means <code>(a, b) -&gt; Integer.sum(a, b)</code>; <code>System.out::println</code> means <code>x -&gt; System.out.println(x)</code>; <code>ArrayList::new</code> means <code>() -&gt; new ArrayList&lt;&gt;()</code>. Both forms are accepted in exams; write the lambda whenever you are unsure.' },
      { type: 'h', text: 'Combining functions' },
      { type: 'code', lang: 'jshell', code: 'jshell> Function<Integer, Integer> inc = x -> x + 1\njshell> Function<Integer, Integer> dbl = x -> x * 2\n\njshell> inc.andThen(dbl).apply(3)      // inc first, then dbl: (3 + 1) * 2\n$10 ==> 8\n\njshell> inc.compose(dbl).apply(3)      // dbl first, then inc: 3 * 2 + 1\n$11 ==> 7\n\njshell> Predicate<Integer> isEven = x -> x % 2 == 0\njshell> isEven.negate().test(4)\n$20 ==> false' },
      { type: 'note', kind: 'tip', html: '<p>Memory aid: <code>f.andThen(g)</code> reads left to right (f, then g). <code>f.compose(g)</code> is maths notation f(g(x)), so g runs first.</p>' }
    ] },
    { title: 'Practice', mins: 70, blocks: [
      { type: 'exercise', id: 'd13-e1', level: 1, concept: 'lambda', title: 'Name the interface (8 items)', prompt: 'For each lambda, give the most fitting built-in interface with its type arguments: (1) <code>s -&gt; s.isEmpty()</code> on Strings; (2) <code>() -&gt; new Random().nextInt(6) + 1</code>; (3) <code>x -&gt; System.out.println(x)</code> on Integers; (4) <code>(a, b) -&gt; a + b</code> on Strings; (5) <code>p -&gt; p.getDistance()</code> from Route to String; (6) <code>x -&gt; -x</code> on Integers; (7) <code>(r, d) -&gt; new Route(r, d)</code> from two Strings; (8) <code>() -&gt; System.out.println("tick")</code>.', hints: ['Look at: how many parameters, and what comes back (nothing, a boolean, the same type, another type)?'], solution: '1 Predicate<String>\n2 Supplier<Integer>\n3 Consumer<Integer>\n4 BinaryOperator<String>  (BiFunction<String, String, String> also fits)\n5 Function<Route, String>\n6 UnaryOperator<Integer>  (Function<Integer, Integer> also fits)\n7 BiFunction<String, String, Route>\n8 Runnable', solLang: 'text' },
      { type: 'predict', id: 'd13-p1', concept: 'lambda', q: 'Value of the last line?', code: 'Function<Integer, Integer> inc = x -> x + 1;\nFunction<Integer, Integer> sq = x -> x * x;\ninc.compose(sq).andThen(inc).apply(3)', answer: '11', explain: 'compose: sq first (9), then inc (10); andThen inc (11).' },
      { type: 'exercise', id: 'd13-e2', level: 3, concept: 'lambda', title: 'Lambdas with mapAll', prompt: 'Using Day 11\'s <code>mapAll(List&lt;? extends T&gt;, Transformer&lt;? super T, ? extends R&gt;)</code>, call it three times with lambdas, no new classes: lengths of <code>List.of("cs", "2030")</code>; each Integer in <code>List.of(1, 2, 3)</code> squared; each String upper-cased.', hints: ['<code>mapAll(List.of("cs", "2030"), s -&gt; s.length())</code>'], solution: 'mapAll(List.of("cs", "2030"), s -> s.length())     // [2, 4]\nmapAll(List.of(1, 2, 3), x -> x * x)              // [1, 4, 9]\nmapAll(List.of("a", "b"), s -> s.toUpperCase())   // [A, B]' },
      { type: 'exercise', id: 'd13-e3', level: 4, concept: 'lambda', title: 'Exam: 2223S2 Q4(b), the invalid-command part', prompt: 'Q4(b) asks parseCommand to return, for an invalid command, "an inner class (lambda or anonymous inner class) implementation of a command" that prints <code>invalid command format: &lt;userInput&gt;</code>. Command is your abstract class from Day 10. Write a static method <code>Command&lt;City&gt; invalid(String userInput)</code> that returns such a command, which prints and returns the city unchanged. Which of lambda / anonymous class is possible, and why?', hints: ['Command is an abstract class, not an interface.', '<code>return new Command&lt;City&gt;() { @Override City execute(City city) { … } };</code>'], solution: 'static Command<City> invalid(String userInput) {\n    return new Command<City>() {\n        @Override\n        City execute(City city) {\n            System.out.println("invalid command format: " + userInput);\n            return city;\n        }\n    };\n}\n// Only the anonymous class works: Command is an abstract class, so it is\n// not a functional interface ("Command is not a functional interface").', explain: 'The anonymous class uses userInput from the enclosing method. That is a <b>closure</b>, which is tomorrow\'s topic.' }
    ] },
    { title: 'Summary and mastery check', mins: 5, blocks: [
      { type: 'list', items: ['Functional interface = exactly one abstract method; a lambda implements it inline.', 'Function.apply, Supplier.get, Consumer.accept, Predicate.test, BinaryOperator.apply.', 'andThen: left to right. compose: right to left.', 'Abstract classes cannot take lambdas: use an anonymous class.'] },
      { type: 'checklist', id: 'd13-mastery', title: 'Mastery checkpoint', pass: 3, items: ['8/8 on naming the interfaces', 'compose/andThen prediction right', 'I can convert a named class to an anonymous class to a lambda and back', 'invalid() written and I can explain why it cannot be a lambda'] }
    ] }
  ]
});
