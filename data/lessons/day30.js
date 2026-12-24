(() => { const J = String.raw;
const ROOM = J`abstract class Room {
    private final String name;
    private final int count;

    Room(String name) {
        this.name = name;
        this.count = 0;
    }

    Room(Room other, int more) {
        this.name = other.name;
        this.count = other.count + more;
    }

    @Override
    public String toString() {
        return this.name + " (" + this.count + "): ";
    }
}

class Booked extends Room {
    private final String person;

    Booked(Room room, String person) {
        super(room, 1);
        this.person = person;
    }

    Free release() {
        return new Free(this);
    }

    @Override
    public String toString() {
        return super.toString() + this.person;
    }
}

class Free extends Room {
    Free(String name) {
        super(name);
    }

    Free(Room room) {
        super(room, 0);
    }

    Booked book(String person) {
        return new Booked(this, person);
    }

    @Override
    public String toString() {
        return super.toString() + "free";
    }
}`;
const COST = J`class Cost<T> {
    private final T value;
    private final int cost;

    private Cost(T value, int cost) {
        this.value = value;
        this.cost = cost;
    }

    static <T> Cost<T> of(T value) {
        return new Cost<T>(value, 0);
    }

    static <T> Cost<T> pay(T value, int cost) {
        return new Cost<T>(value, cost);
    }

    <R> Cost<R> map(Function<? super T, ? extends R> mapper) {
        return new Cost<R>(mapper.apply(this.value), this.cost);
    }

    <R> Cost<R> flatMap(Function<? super T, ? extends Cost<? extends R>> mapper) {
        Cost<? extends R> next = mapper.apply(this.value);
        return new Cost<R>(next.value, this.cost + next.cost);
    }

    <U, R> Cost<R> combine(Cost<U> other, BiFunction<T, U, R> f) {
        return this.flatMap(t -> other.map(u -> f.apply(t, u)));
    }

    @Override
    public String toString() {
        return this.value + " for " + this.cost;
    }
}`;
const CHAINM = J`    T last(T other) {
        return this.split()
            .map(p -> p.u().last(p.t()))
            .orElse(other);
    }

    Chain<T> append(Chain<T> other) {
        return this.split()
            .map(p -> p.u().append(other).push(p.t()))
            .orElse(other);
    }

    <U, R> Chain<R> zip(Chain<U> other, BiFunction<? super T, ? super U, ? extends R> f) {
        return this.split()
            .flatMap(p -> other.split()
                .<Chain<R>>map(q -> p.u().<U, R>zip(q.u(), f)
                    .push(f.apply(p.t(), q.t()))))
            .orElse(Chain.<R>empty());
    }`;
const CHAIN = J`record Pair<T, U>(T t, U u) {}
class Chain<T> {
    private final Optional<Pair<T, Chain<T>>> node;
    private Chain(Optional<Pair<T, Chain<T>>> node) { this.node = node; }
    static <T> Chain<T> empty() { return new Chain<T>(Optional.<Pair<T, Chain<T>>>empty()); }
    Chain<T> push(T t) { return new Chain<T>(Optional.of(new Pair<T, Chain<T>>(t, this))); }
    Optional<Pair<T, Chain<T>>> split() { return this.node; }
    public String toString() { return this.node.map(p -> p.t() + "-" + p.u()).orElse("."); }
@@}`;
registerLesson(30, {
  lib: { chain: CHAIN.replace('@@', CHAINM + '\n') },
  sections: [
    { title: 'Your readiness report', mins: 30, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'Three papers, 160 marks, 50 questions: that is enough evidence to say something useful. The table is computed from your mark sheets of Days 27 to 29 (and the mini paper below, once you have done it).' },
      { type: 'readiness', papers: ['2324S1', '2526S1', '2526S2', 'Mini paper'] },
      { type: 'h', text: 'How to read it' },
      { type: 'list', items: [
        '<b>Start with marks lost, not with the lowest percentage.</b> 40% in a type with 4 marks costs you less than 65% in a type with 30.',
        '<b>The three papers differ</b> in length, format and difficulty. A rising total is pleasant, but not proof. A type that is weak in two papers <i>is</i> evidence.',
        '<b>You sat them at the end of a course you taught yourself,</b> before a single lecture. The semester repeats everything once more.'
      ] },
      { type: 'table', head: ['Status', 'Meaning', 'What to do'], rows: [
        ['<b>secure</b>, 75% and more', 'you recognise and write it', 'one question every two weeks, so that it stays'],
        ['<b>developing</b>, 50 to 74%', 'you understand it but lose marks in the details', 'one structured question a week, by hand, then compile'],
        ['<b>repair first</b>, below 50%', 'a piece is missing', 'redo the lesson from its first section, not only the exercises; test again after a week']
      ] },
      { type: 'note', kind: 'warn', html: 'I do not convert this into a predicted grade. Three papers marked by yourself, without an official scheme, cannot support that, and nobody knows how your cohort will be graded.' }
    ] },

    { title: 'What you should be able to do', mins: 40, stages: ['Active recall'], blocks: [
      { type: 'p', html: 'These are the abilities the six papers ask for. For each there is a <b>two-minute test</b>. Do it, on paper; only tick what you managed <i>without looking</i>.' },
      { type: 'table', head: ['Ability', 'Two-minute test', 'Days'], rows: [
        ['1. Class from a transcript', 'Write an immutable Temperature with <code>warmer(2)</code>, displayed as <code>21°C</code>.', '7, 8, 11'],
        ['2. Hierarchy without repetition', 'Animal → Dog, Cat; the name stored once; texts built with super.', '12, 14, 15'],
        ['3. Make it not compile', 'Sketch the types so that an unpaid order cannot be shipped.', '15, 26'],
        ['4. Dispatch', 'State the two steps in one sentence each, with an example.', '15'],
        ['5. Generic signature', 'Header of <code>copy(from, to)</code> with wildcards.', '16, 17'],
        ['6. Pipeline', 'Name each distinct first letter of a list of words, sorted.', '9, 10'],
        ['7. Optional without get', 'Sum of two Optional&lt;Integer&gt;, as an Optional.', '20'],
        ['8. Your own context', 'map and flatMap of Log from memory.', '21, 23'],
        ['9. Laws', 'Write the three laws and refute one for a broken context.', '23'],
        ['10. Order of evaluation', 'What does <code>orElse(f())</code> print, what <code>orElseGet(() -&gt; f())</code>?', '20, 21'],
        ['11. Functions as values', 'Curry a BiFunction; compose a list of functions into one.', '22'],
        ['12. Parallel reduce', 'Why is the average not associative? Repair it with a pair.', '24'],
        ['13. Asynchronous graph', 'Draw a graph with a fork and a join; give its time and one impossible order.', '25'],
        ['14. Recursion on structures', 'map of a recursive list, order preserved.', '5, 26']
      ] },
      { type: 'checklist', id: 'd30v2-abilities', title: 'Managed without looking', items: ['1. Class from a transcript', '2. Hierarchy without repetition', '3. Make it not compile', '4. Dispatch', '5. Generic signature', '6. Pipeline', '7. Optional without get', '8. Your own context', '9. Laws', '10. Order of evaluation', '11. Functions as values', '12. Parallel reduce', '13. Asynchronous graph', '14. Recursion on structures'] },
      { type: 'exercise', id: 'd30v2-e0', level: 2, kind: 'Self-check', concept: 'strategy', solLang: 'text', title: 'Answers to the short ones', prompt: 'Compare your answers to abilities 5, 6, 7, 11 and 12.', hints: ['Try all five first.'], solution: '5.  <T> void copy(List<? extends T> from, List<? super T> to)\n6.  words.stream().map(w -> w.substring(0, 1)).distinct().sorted()\n         .forEach(c -> System.out.println(c));\n7.  a.flatMap(x -> b.map(y -> x + y))\n11. Function<A, Function<B, C>> g = a -> b -> f.apply(a, b);\n    fs.stream().reduce(x -> x, (p, q) -> p.andThen(q))\n12. avg(avg(1, 2), 6) = 3.75, but avg(1, avg(2, 6)) = 2.5.\n    Carry (sum, count); combine by adding both; divide at the end.' }
    ] },

    { title: 'Mini paper, part A: eight MCQs', mins: 16, stages: ['Exam application'], blocks: [
      { type: 'p', html: 'An original paper of 40 marks in one hour, in the style of the newest format: <b>part A 16 marks in 16 minutes, part B 24 marks in 44 minutes</b>. Closed book. Unlike the lessons, the questions do not say which topic they test. Two minutes each here; write down your traces.' },
      { type: 'mcq', id: 'd30v2-a1', concept: 'poly', v: { code: 'class Doc { String show(Doc d) { return "DD "; } }\nclass Pdf extends Doc { String show(Doc d) { return "PD "; } String show(Pdf p) { return "PP "; } }\nvoid go() { Doc d = new Pdf(); Pdf p = new Pdf(); System.out.println(d.show(p) + p.show(d) + p.show(p) + new Doc().show(p)); }\ngo();', out: 'PD PD PP DD' }, q: 'A1. Output?', code: J`class Doc { String show(Doc d) { return "DD "; } }
class Pdf extends Doc {
    String show(Doc d) { return "PD "; }
    String show(Pdf p) { return "PP "; }
}
Doc d = new Pdf(); Pdf p = new Pdf();
System.out.println(d.show(p) + p.show(d) + p.show(p) + new Doc().show(p));`, options: ['PP PD PP DD', 'PD PD PP DD', 'PD PP PP DD', 'DD PD PP DD', 'None of the above'], answer: 1, explain: 'd: static type Doc knows only show(Doc); the body comes from Pdf. p.show(d): d has static type Doc → show(Doc).' },
      { type: 'mcq', id: 'd30v2-a2', concept: 'lazy', v: { code: 'long n = Stream.iterate(1, x -> x + 1).map(x -> { System.out.print("m"); return x * 3; }).filter(x -> { System.out.print("f"); return x % 2 == 0; }).limit(2).count(); System.out.println(n);', out: 'mfmfmfmf2' }, q: 'A2. What is printed before the 2?', code: J`long n = Stream.iterate(1, x -> x + 1)
    .map(x -> { System.out.print("m"); return x * 3; })
    .filter(x -> { System.out.print("f"); return x % 2 == 0; })
    .limit(2)
    .count();
System.out.println(n);`, options: ['mmff', 'mfmf', 'mfmfmfmf', 'It never stops.', 'None of the above'], answer: 2, explain: 'Elements travel singly: 3 no, 6 yes, 9 no, 12 yes. Four elements were needed for two results.' },
      { type: 'mcq', id: 'd30v2-a3', concept: 'wildcards', v: { code: '<T> void each(List<? extends T> list, Consumer<? super T> c) { list.forEach(c); }\nList<Integer> li = List.of(1); Consumer<Object> co = o -> System.out.println(o);\neach(li, co);', out: '1' }, q: 'A3. A method runs a Consumer on every element of a List. Which signature is the most general that still compiles?', options: ['<code>&lt;T&gt; void each(List&lt;T&gt; l, Consumer&lt;T&gt; c)</code>', '<code>&lt;T&gt; void each(List&lt;? super T&gt; l, Consumer&lt;? extends T&gt; c)</code>', '<code>&lt;T&gt; void each(List&lt;? extends T&gt; l, Consumer&lt;? super T&gt; c)</code>', '<code>void each(List&lt;Object&gt; l, Consumer&lt;Object&gt; c)</code>', 'None of the above'], answer: 2, explain: 'The list produces (extends), the Consumer consumes (super).' },
      { type: 'mcq', id: 'd30v2-a4', concept: 'reduce', q: 'A4. <code>stream.parallel().reduce(identity, op)</code> on Strings. For which pair can the result differ from the sequential one?', options: ['<code>""</code>, <code>(a, b) -&gt; a + b</code>', '<code>""</code>, <code>(a, b) -&gt; a.length() &gt;= b.length() ? a : b</code>', '<code>"-"</code>, <code>(a, b) -&gt; a + b</code>', '<code>""</code>, <code>(a, b) -&gt; a.isEmpty() ? b : a</code>', 'None of the above'], answer: 2, explain: '"-" is no identity for +: every part of the stream would begin with another "-". The others are associative with a true identity (B keeps the first longest; D the first non-empty).' },
      { type: 'mcq', id: 'd30v2-a5', concept: 'monad', q: 'A5. Try as in the lecture; <code>Try.of(() -&gt; "12a").map(s -&gt; s.length()).flatMap(n -&gt; Try.of(() -&gt; 6 / (n - 3))).map(x -&gt; x + 1)</code> is …', options: ['Success 3', 'a Failure with an ArithmeticException', 'a Failure with a NumberFormatException', 'an exception that ends the program', 'None of the above'], answer: 1, explain: 'The length is 3; 6 / 0 is thrown inside Try.of, hence a Failure. The last map is skipped.' },
      { type: 'mcq', id: 'd30v2-a6', concept: 'async', q: 'A6. a = supplyAsync (4 s); b = supplyAsync (1 s); c = b.thenApplyAsync (2 s); d = b.thenApplyAsync (5 s); e = c.thenCombine(a, …) (1 s); f = e.thenCombine(d, …) (1 s). Enough processors. f is finished after …', options: ['6 s', '7 s', '8 s', '14 s', 'None of the above'], answer: 1, explain: 'a 4; b 1; c 3; d 6; e = max(3, 4) + 1 = 5; f = max(5, 6) + 1 = 7.' },
      { type: 'mcq', id: 'd30v2-a7', concept: 'closure', v: { code: 'void go() { int k = 1; Supplier<Integer> s = () -> k; k = 2; }', err: 'effectively final' }, q: 'A7. In a method: <code>int k = 1; Supplier&lt;Integer&gt; s = () -&gt; k; k = 2; System.out.println(s.get());</code>', options: ['prints 1', 'prints 2', 'compile error', 'NullPointerException', 'None of the above'], answer: 2, explain: 'A captured local variable must be effectively final.' },
      { type: 'mcq', id: 'd30v2-a8', concept: 'monad', q: 'A8. A context counts how often map was called and shows the count in toString. Which law is broken?', options: ['Only the left identity law', 'The functor laws: map(x → x) changes the context', 'None: the value is the same', 'Associativity of flatMap', 'None of the above'], answer: 1, explain: 'map with the identity function increases the counter, so c.map(x → x) is not equivalent to c; and two maps count differently from one composed map.' }
    ] },

    { title: 'Mini paper, part B: four structured questions', mins: 44, stages: ['Exam application'], blocks: [
      { type: 'p', html: '11 minutes each, on paper or in a plain editor. Open the solutions only when all four are done.' },
      { type: 'exercise', id: 'd30v2-b1', level: 4, kind: 'B1 · 6 marks', concept: 'design', v: { post: 'Free f = new Free("SR1"); System.out.println(f); System.out.println(f.book("Ann")); System.out.println(f.book("Ann").release()); System.out.println(f.book("Ann").release().book("Bo")); f.book("Ann").book("Bo");', out: 'SR1 (0): free\nSR1 (1): Ann\nSR1 (1): free\nSR1 (2): Bo', err: 'cannot find symbol' }, title: 'Rooms', prompt: 'A room is either free or booked. The number in brackets counts the bookings so far.<br><code>Free f = new Free("SR1")</code> → <code>SR1 (0): free</code><br><code>f.book("Ann")</code> → <code>SR1 (1): Ann</code><br><code>f.book("Ann").release()</code> → <code>SR1 (1): free</code><br><code>f.book("Ann").release().book("Bo")</code> → <code>SR1 (2): Bo</code><br><code>f.book("Ann").book("Bo")</code> → cannot find symbol<br><code>new Room("X")</code> → Room is abstract<br>Write Room, Free and Booked: immutable, all fields private, nothing repeated.', hints: ['Which data do both stages share?', 'How does the count get from one stage to the next, if fields are private? A constructor of Room that takes a Room.'], solution: ROOM, explain: 'Marking guide (mine): abstract parent with the shared data 2; book and release with precise return types 2; count carried along 1; toString without repetition 1. <b>A closer look:</b> Booked and Free refer to each other, a cycle. The task did not forbid it; if it does, use an abstract type in between, as in 2526S1 Question 6.' },
      { type: 'exercise', id: 'd30v2-b2', level: 4, kind: 'B2 · 6 marks', concept: 'streams', v: { pre: 'record Trip(String from, String to, int minutes) {}\nList<Trip> trips = List.of(new Trip("PGP", "KR", 5), new Trip("KR", "UTown", 12), new Trip("UTown", "KR", 11), new Trip("KR", "PGP", 6));', post: 'System.out.println(connected(trips) + " " + connected(trips.stream().skip(1).toList()) + " " + connected(List.of(trips.get(0), trips.get(3), trips.get(1))) + " " + connected(List.of()));\nSystem.out.println(slowest(trips) + " " + slowest(List.of()));', out: 'KR: 18\nPGP: 5\nUTown: 11\ntrue true false true\nOptional[KR to UTown] Optional.empty' }, title: 'Trips', prompt: '<code>record Trip(String from, String to, int minutes) {}</code> and <code>List&lt;Trip&gt; trips</code>. One pipeline each, no loops.<br>(a) Print for every starting stop the total minutes, alphabetically: <code>KR: 18</code>.<br>(b) <code>boolean connected(List&lt;Trip&gt; ts)</code>: does every trip begin where the previous one ended?<br>(c) <code>Optional&lt;String&gt; slowest(List&lt;Trip&gt; ts)</code>: the longest trip as <code>KR to UTown</code>.', hints: ['(b) Neighbours: stream the indexes.', '(c) First the trip, then its text.'], solution: J`trips.stream()
    .map(t -> t.from())
    .distinct()
    .sorted()
    .map(s -> s + ": " + trips.stream()
        .filter(t -> t.from().equals(s))
        .map(t -> t.minutes())
        .reduce(0, (a, b) -> a + b))
    .forEach(line -> System.out.println(line));

boolean connected(List<Trip> ts) {
    return IntStream.range(1, ts.size())
        .allMatch(i -> ts.get(i).from().equals(ts.get(i - 1).to()));
}

Optional<String> slowest(List<Trip> ts) {
    return ts.stream()
        .reduce((a, b) -> a.minutes() >= b.minutes() ? a : b)
        .map(t -> t.from() + " to " + t.to());
}`, explain: '2 marks each. An empty list is connected: allMatch on nothing is true.' },
      { type: 'exercise', id: 'd30v2-b3', level: 4, kind: 'B3 · 6 marks', concept: 'contexts', v: { post: 'System.out.println(Cost.of(5) + ", " + Cost.pay("tea", 2).map(s -> s.length()) + ", " + Cost.pay(3, 2).flatMap(x -> Cost.pay(x * 10, 4)) + ", " + Cost.pay(3, 2).combine(Cost.pay("ab", 5), (x, s) -> s + x));', out: '5 for 0, 3 for 2, 30 for 6, ab3 for 7' }, title: 'A context with a price', prompt: 'Cost&lt;T&gt; holds a value and what it has cost so far.<br><code>Cost.of(5)</code> → <code>5 for 0</code>; <code>Cost.pay("tea", 2)</code> → <code>tea for 2</code><br><code>Cost.pay(3, 2).flatMap(x -&gt; Cost.pay(x * 10, 4))</code> → <code>30 for 6</code><br>(a) Write the class with of, pay, map and flatMap (bounded wildcards). (b) Add <code>combine(other, f)</code> for two Costs, using only flatMap and map. (c) Why must <code>of</code> have the cost 0? Answer with a law.', hints: ['What happens to the two costs in flatMap?', '(c) Left identity: of(a).flatMap(f) must equal f(a).'], solution: COST, explain: '(a) 4, (b) 1, (c) 1 mark. (c): if of cost 1, then of(a).flatMap(f) would be 1 dearer than f(a), and the identity laws would fail.' },
      { type: 'exercise', id: 'd30v2-b4', level: 4, kind: 'B4 · 6 marks', concept: 'recursive', v: { use: ['chain'], code: 'Chain<Integer> a = Chain.<Integer>empty().push(3).push(2).push(1); Chain<String> b = Chain.<String>empty().push("y").push("x");', post: 'System.out.println(a + " " + a.last(0) + " " + Chain.<Integer>empty().last(0) + " " + a.append(a) + " " + a.zip(b, (n, s) -> s + n));', out: '1-2-3-. 3 0 1-2-3-1-2-3-. x1-y2-.' }, title: 'A chain with one door', prompt: 'An immutable <code>Chain&lt;T&gt;</code> offers <code>static empty()</code>, <code>push(t)</code> (adds at the front) and <code>Optional&lt;Pair&lt;T, Chain&lt;T&gt;&gt;&gt; split()</code>: first element and rest, or empty. Pair is <code>record Pair&lt;T, U&gt;(T t, U u)</code>. Write inside the class, recursively, without get or isPresent:<br>(a) <code>T last(T other)</code>: the last element, or other if the chain is empty<br>(b) <code>Chain&lt;T&gt; append(Chain&lt;T&gt; other)</code><br>(c) <code>zip(other, f)</code>: f applied to the first elements, the second elements, … until one chain ends. Header with wildcards for f.', hints: ['Always: split().map(p → … p.t() … p.u() …).orElse(the empty case).', '(a) What is the answer for the rest, if the rest is empty? p.t().', '(c) Two Optionals: flatMap outside, map inside.'], solution: CHAINM, explain: '2 marks each. (a) is a neat trick: hand the current element down as the default answer.' },
      { type: 'scoresheet', paper: 'Mini paper', title: 'Mark the mini paper' },
      { type: 'p', html: 'Then return to section 1: your report now includes it.' }
    ] },

    { title: 'From now to the first lecture', mins: 15, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'Semester 2 begins on <b>Monday 11 January 2027</b>. Two cases:' },
      { type: 'h', text: 'You have really worked through Days 1 to 29' },
      { type: 'list', items: [
        'Repair the two largest losses in your report (lesson, then drill, then again a week later).',
        'Practise on the real tools: write one solution a day in <b>vim</b> in a terminal, compile with <code>javac --release 21 --enable-preview *.java</code>, as in last year\'s practical assessments.',
        'Then rest. You will hear everything again.'
      ] },
      { type: 'h', text: 'The semester begins before you have finished' },
      { type: 'p', html: 'No problem, but choose well. The first labs need streams and immutable classes, so the order of importance is:' },
      { type: 'table', head: ['Priority', 'Days', 'Why'], rows: [
        ['1', '1 to 6', 'Without these, everything else is guesswork. As a beginner, do not shorten them.'],
        ['2', '7 to 11', 'Classes, immutability, streams: Labs 1 and 2 of last year.'],
        ['3', '12, 14, 15, 16', 'Interfaces, dispatch, generics: the first practical assessment.'],
        ['4', '17 to 26', 'Together with the lectures, in their week.'],
        ['5', '27 to 29', 'Keep the three papers <b>unseen</b> until April. They are worth more then.']
      ] },
      { type: 'note', kind: 'tip', html: 'Marking a day as done although the exercises did not work is the only way to waste this course. "Needs revision" is an honest and useful status.' }
    ] },

    { title: 'January to April, week by week', mins: 25, stages: ['Consolidation'], blocks: [
      { type: 'note', kind: 'warn', title: 'What is certain here, and what is not', html: 'The dates of weeks come from the NUS academic calendar for AY2026/27. The <b>topics per week are my estimate</b>: the eleven lectures of AY25/26 Semester 1 in the same order. Your lecturers may order them differently, and labs, project and assessments of your semester are not known yet. When the official schedule appears, it overrides this table.' },
      { type: 'table', head: ['Week', 'From', 'Probably', 'Before the lecture (30 min)', 'After it (60 to 90 min)'], rows: [
        ['1', '11 Jan', 'Lecture 1', '<a href="#/day/2">Day 2</a>, <a href="#/day/7">7</a>: takeaways', 'Day 8 exercises again'],
        ['2', '18 Jan', 'Lecture 2: streams', '<a href="#/day/9">Day 9</a>', 'Day 10; Recitation 1'],
        ['3', '25 Jan', 'Lecture 3: encapsulation, inheritance (last year: Lab 1)', '<a href="#/day/11">Day 11</a>', 'Day 12; one class from a transcript'],
        ['4', '1 Feb', 'Lecture 4: interfaces, polymorphism (Lab 2)', '<a href="#/day/14">Day 14</a>', 'Day 15; five dispatch traces'],
        ['5', '8 Feb', 'Lecture 5: generics (Lab 3)', '<a href="#/day/16">Day 16</a>', 'Day 17; ten PECS questions'],
        ['6', '15 Feb', 'Lecture 6: generic classes (mock PA 1)', '<a href="#/day/18">Day 18</a>', 'Day 13 or 19 project, 90 minutes, with the clock'],
        ['Recess', '20 Feb', '', 'Error log: every open entry', 'Two PA-style tasks in vim, 90 minutes each'],
        ['7', '1 Mar', 'Lecture 7: Optional, laziness (last year: PA 1, 15%)', '<a href="#/day/20">Day 20</a>', 'Day 21'],
        ['8', '8 Mar', 'Lecture 8: functional programming (Lab 4)', '<a href="#/day/22">Day 22</a>', 'Closures and currying from memory'],
        ['9', '15 Mar', 'Lecture 9: exceptions, laws', '<a href="#/day/23">Day 23</a>', 'Write Try and Log without looking'],
        ['10', '22 Mar', 'Lecture 10: parallel streams', '<a href="#/day/24">Day 24</a>', 'Find an identity and check associativity for five operations'],
        ['11', '29 Mar', 'Lecture 11: asynchronous', '<a href="#/day/25">Day 25</a>', 'Three graphs: time and orders'],
        ['12', '5 Apr', 'revision or PA 2 (20% last year; the week is not known to me)', '<a href="#/day/26">Day 26</a>', 'One context you invent yourself'],
        ['13', '12 Apr', 'revision', 'Reference pages, all chapters', 'Mini paper of this day again']
      ] },
      { type: 'h', text: 'Every week, the same 45 minutes' },
      { type: 'list', ordered: true, items: [
        '<b>10 min:</b> the revision list on the home page: what is due comes back.',
        '<b>15 min:</b> one structured question by hand, against the clock. Rotate through the <a href="#/exams/types">question types</a>, weakest first.',
        '<b>10 min:</b> five MCQs or traces.',
        '<b>10 min:</b> error log: what did labs and recitations teach you this week? Write it down on the day you make the mistake.'
      ] },
      { type: 'p', html: 'Four times 15 minutes on different days beats an hour on Sunday: retrieving something after a pause is what makes it last.' }
    ] },

    { title: 'The last ten days, and the day itself', mins: 15, stages: ['Exam application'], blocks: [
      { type: 'p', html: 'Reading week is 17 to 23 April; the final is listed for <b>Tuesday 27 April 2027, 9 to 11 am</b>. Check date, venue and format in the official timetable; I read it in the School of Computing\'s schedule and it may change.' },
      { type: 'table', head: ['Date', 'Task'], rows: [
        ['Sat 17 Apr', 'Official format known? Adapt: open or closed book, MCQ or not. Blank page test (Day 29, section 1).'],
        ['Sun 18', 'Full paper 1, timed. If you have saved the three papers: 2324S1.'],
        ['Mon 19', 'Mark, find causes, repair two types.'],
        ['Tue 20', 'Full paper 2: 2526S1. Evening: mark.'],
        ['Wed 21', 'Repair. Recursion on structures and your own context, both from memory.'],
        ['Thu 22', 'Full paper 3: 2526S2, closed book.'],
        ['Fri 23', 'Mark. Compare the three sheets in section 1.'],
        ['Sat 24', 'The weakest type only; ten MCQs.'],
        ['Sun 25', 'Error log from first to last entry. Rewrite three old mistakes correctly.'],
        ['Mon 26', 'One hour: recognition table (Day 26, section 7), laws, signatures. Then stop. Sleep.'],
        ['<b>Tue 27</b>', '9 am.']
      ] },
      { type: 'p', html: '<b>If you have already used all three papers</b> by then, sit them again: after three months a paper is still a good test of speed and precision, though no longer of recognition. The other three (2223S1, 2223S2, 2425S2) are spread over the lessons; done as a whole and timed, they are new as well.' },
      { type: 'h', text: 'On the day' },
      { type: 'list', items: [
        'Laptop charged, Examplify installed and tested the day before, charger, student card.',
        'First minute: write the monad laws, the two signatures and PECS on the scrap paper, if it is allowed.',
        'Read the instructions. Closed or open? Penalty for wrong MCQs? Which classes may be used?',
        'Three passes: read and mark A/B/C, write, check.',
        'Stuck? Header, types, base case, then on. Come back at the end.',
        'The last ten minutes belong to checking, whatever happens.'
      ] }
    ] },

    { title: 'What this course cannot do', mins: 10, stages: ['Consolidation'], blocks: [
      { type: 'list', items: [
        '<b>It is not official.</b> It is built from your AY25/26 Semester 1 material and six past papers. What your own lecturers say in 2027 always has priority.',
        '<b>All model answers are mine.</b> Every piece of Java has been run, but no examiner has seen them, and mark splits are estimates.',
        '<b>It does not train the project</b>, which counted 15% last year, nor the practical assessments under real conditions (vim, no internet). You learn these in the labs.',
        '<b>No AI in assessments.</b> Last year\'s rules excluded it from the PAs and the final. So in April, too, practise without it.'
      ] },
      { type: 'p', html: 'You started without any Java. Look at Day 1 again for a minute, then at your solution to B3. That distance is real, and you covered it yourself.' },
      { type: 'checklist', id: 'd30v2-mastery', title: 'The very last checkpoint', items: ['Report read; the three weakest types written down', 'For each a next action with a date', 'Mini paper done and marked', 'Weekly 45 minutes entered in my calendar from 11 January', 'Backup exported (Progress → Export backup)'] }
    ] }
  ]
}); })();
