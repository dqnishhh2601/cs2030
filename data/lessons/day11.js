(() => { const J = String.raw;
const POINT = J`class Point {
    private final double x;
    private final double y;

    Point(double x, double y) {
        this.x = x;
        this.y = y;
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
}`;
registerLesson(11, {
  lib: { point: POINT, circle: CIRCLE },
  sections: [
    { title: 'Four ideas behind object-oriented design', mins: 20, stages: ['Motivation', 'Intuition'], blocks: [
      { type: 'recall', day: 7, sec: 4, html: 'You moved distanceTo <b>into</b> Point, so data and the methods that use it live together. Today explains why that was the right move, and gives you rules for making such decisions yourself.' },
      { type: 'p', html: 'You can already write a class that works. CS2030 marks more than that: it marks whether the class is <b>well designed</b>, meaning that the program is still easy to change next month. Practical assessments and structured exam questions carry marks for design, and the phrases used are the ones in this lesson.' },
      { type: 'p', html: 'Lecture 3 names the principles of object-oriented programming. You have one already, meet the second today, the third tomorrow and the fourth on Day 14.' },
      { type: 'table', head: ['Principle', 'In one sentence', 'Where'], rows: [
        ['<b>Abstraction</b>', 'Work with a named idea (a Point, an area) without thinking about its insides.', 'Days 3 and 7'],
        ['<b>Encapsulation</b>', 'Package data with its behaviour, <i>and hide the data</i>.', 'Today'],
        ['<b>Inheritance</b>', 'Define a new class as an extension of an existing one.', 'Day 12'],
        ['<b>Polymorphism</b>', 'One piece of code works with objects of many classes.', 'Day 14']
      ] },
      { type: 'p', html: 'The idea running through today is <b>change</b>. Every design rule below answers one question: <i>if this part changes, how much else breaks?</i>' }
    ] },

    { title: 'Encapsulation: why hide data?', mins: 45, stages: ['Motivation', 'Technical', 'Worked examples', 'Contrast'], blocks: [
      { type: 'p', html: 'Here is a method that <i>works</i> and that Lecture 3 uses as an example of bad design. Circle reaches into Point and reads its fields:' },
      { type: 'code', v: false, code: J`class Point {
    final double x;          // not private: anyone can read it
    final double y;
    // ...
}

class Circle {
    // ...
    boolean contains(Point p) {
        double dx = this.centre.x - p.x;     // Circle knows how Point stores data
        double dy = this.centre.y - p.y;
        return Math.sqrt(dx * dx + dy * dy) < this.radius;
    }
}`, caption: 'Correct answers, fragile design' },
      { type: 'p', html: 'Now suppose the author of Point decides to store the coordinates in a list instead of two doubles:' },
      { type: 'code', code: J`class Point {
    private final List<Double> coord;

    Point(double x, double y) {
        this.coord = List.of(x, y);
    }
}` },
      { type: 'p', html: 'There is no longer any <code>x</code> or <code>y</code>, so Circle stops compiling. So does every other class that read <code>p.x</code>: Triangle, Map, Robot… The author of Point is trapped: an internal decision has become everybody\'s business.' },
      { type: 'p', html: '<g>encapsulation</g> prevents this. It has two halves, and people often forget the second:' },
      { type: 'list', ordered: true, items: [
        '<b>Packaging:</b> data and the methods that work on it live in one class.',
        '<b>Information hiding:</b> the data is <g>private</g>, so other classes can use it only through the methods you choose to offer.'
      ] },
      { type: 'code', v: { use: ['point'], post: 'System.out.println(Stream.of(new Circle(new Point(0, 0), 1), new Circle(new Point(0, 0), 2)).filter(c -> c.contains(new Point(1, 1))).count())', out: '1' }, code: CIRCLE, caption: 'The good version. Circle asks its centre to do the measuring. How Point stores its data is Point\'s own affair.' },
      { type: 'p', html: 'Test the claim: change Point to use the list, keeping <code>distanceTo</code> working. Circle does not change by a single character. <b>That</b> is the benefit you are buying with the word <code>private</code>.' },
      { type: 'h', text: 'The abstraction barrier' },
      { type: 'p', html: 'Picture a wall between two roles. On one side is the <b>implementer</b>: the code inside class Point. On the other is the <g>client</g>: any code that uses Points, such as Circle. This wall is the <g>abstraction barrier</g>. The only doors in it are the non-private methods. A client passes arguments in through a door and gets a return value back out.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The client, Circle, calls distanceTo through the abstraction barrier; the private fields of Point stay hidden behind it"><defs><marker id="d11a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><rect class="box" x="8" y="40" width="112" height="100" rx="10"/><text x="64" y="66" text-anchor="middle" font-size="14" font-weight="700">Client</text><text x="64" y="86" text-anchor="middle" font-size="12">Circle</text><rect class="box" x="214" y="24" width="118" height="140" rx="10"/><text x="273" y="48" text-anchor="middle" font-size="14" font-weight="700">Implementer</text><text x="273" y="67" text-anchor="middle" font-size="12">Point</text><text x="273" y="100" text-anchor="middle" font-size="12">distanceTo()</text><text x="273" y="132" text-anchor="middle" font-size="12" opacity=".65">private x</text><text x="273" y="150" text-anchor="middle" font-size="12" opacity=".65">private y</text><path d="M168 10V180" stroke="currentColor" stroke-width="3" stroke-dasharray="7 5" fill="none"/><path class="arrow" d="M120 90H210" marker-end="url(#d11a)"/><path class="arrow" d="M214 110H124" marker-end="url(#d11a)"/><text x="142" y="82" text-anchor="middle" font-size="11">point</text><text x="142" y="127" text-anchor="middle" font-size="11">double</text></svg>', caption: 'The dashed line is the abstraction barrier. Methods are doors through it; private fields stay behind it.' },
      { type: 'h', text: 'private belongs to the class, not to the object' },
      { type: 'p', html: 'A question that surprises people. Inside <code>distanceTo(Point other)</code> we read <code>other.x</code>, a private field of a <i>different</i> object. Is that allowed? <b>Yes.</b> The barrier separates classes, not objects. Code written inside class Point is on the implementer\'s side, for every Point.' },
      { type: 'steps', title: 'Recitation 2, Question 1', intro: 'Study P and Q. Which line breaks <code>final</code>, and which breaks <code>private</code>?', steps: [
        { html: 'The code:', code: J`class P {
    private final int x;

    P(int x) {
        this.x = x;
    }

    P foo() {
        return new P(this.x + 1);    // (1)
    }

    P bar(P p) {
        p.x = p.x + 1;               // (2)
        return p;
    }
}

class Q {
    P baz(P p) {
        return new P(p.x + 1);       // (3)
    }
}` },
        { html: '<b>Line (1)</b> reads this.x and builds a new object. Reading is fine and nothing is reassigned. Legal.' },
        { html: '<b>Line (2)</b> assigns to p.x. A final field may be assigned only in the constructor, so this breaks <code>final</code>. Does it also break private? No: we are inside class P, so p.x is accessible even though p is another object.' },
        { html: '<b>Line (3)</b> only reads p.x, so final is not the problem. But this code is inside class <b>Q</b>, a client on the other side of the barrier. It breaks <code>private</code>: "x has private access in P".' },
        { html: '<b>Technique:</b> for each suspicious line ask two separate questions. Is a final field being <i>assigned</i> outside its constructor? <i>Which class is this line written in</i>, and is the member private to a different one?' }
      ] },
      { type: 'mcq', id: 'd11v2-m1', concept: 'design', v: { code: 'class K { private final int v; K(int v) { this.v = v; } boolean bigger(K o) { return this.v > o.v; } }\nSystem.out.println(new K(3).bigger(new K(2)));', out: 'true' }, q: 'class K has <code>private final int v</code> and the method <code>boolean bigger(K o) { return this.v &gt; o.v; }</code>. What happens?', options: ['Compile error: o.v is private', 'Compiles and works', 'Compiles, but o.v is always 0', 'Compile error: v is final'], answer: 1, explain: 'The code is inside class K, so it may read the private field of any K. Nothing is assigned, so final is irrelevant.' }
    ] },

    { title: 'Tell-Don\'t-Ask', mins: 40, stages: ['Intuition', 'Contrast', 'Worked examples'], blocks: [
      { type: 'p', html: 'Making the fields private stops the crudest problem. But suppose you then add a public getter for each: <code>getX()</code>, <code>getY()</code>. Circle can write <code>centre.getX() - p.getX()</code>, and we are almost back where we started: Circle still knows that a point is "an x and a y", still contains the distance formula, and still repeats it in every class that needs it.' },
      { type: 'p', html: 'The guiding principle of Lecture 3 is <g t="Tell-Don\'t-Ask">Tell-Don\'t-Ask</g>: <b>tell an object what you want done; do not ask it for its data and do the work yourself.</b>' },
      { type: 'table', head: ['Ask (avoid)', 'Tell (prefer)'], rows: [
        ['<code>Math.sqrt(sq(c.getX() - p.getX()) + …) &lt; r</code>', '<code>centre.distanceTo(p) &lt; r</code>'],
        ['<code>if (server.getFreeTime() &lt;= cust.getArrival())</code>', '<code>if (server.canServe(cust))</code>'],
        ['<code>acc.getBalance() - 10</code>, then build a new account', '<code>acc.withdraw(10)</code>']
      ] },
      { type: 'p', html: '<b>Analogy:</b> at a restaurant you tell the waiter "table for two, please". You do not ask for the seating plan, work out which table is free and seat yourself. The restaurant can rearrange its tables tomorrow without retraining its customers. The analogy\'s limit: sometimes a client really does need a piece of information, for example to print it, and then a method that returns it is right.' },
      { type: 'h', text: 'Is this getter a violation? How to decide' },
      { type: 'p', html: 'Recitation 2 asks this about a Point that stores its coordinates in a record:' },
      { type: 'code', v: { post: 'new Point(0, 0).distanceTo(new Point(3, 4))', out: '5.0' }, code: J`record DoublePair(double fst, double snd) {}

class Point {
    private final DoublePair coord;

    Point(double x, double y) {
        this.coord = new DoublePair(x, y);
    }

    private double getX() {              // private!
        return this.coord.fst();
    }

    private double getY() {
        return this.coord.snd();
    }

    double distanceTo(Point other) {
        double dx = this.getX() - other.getX();
        double dy = this.getY() - other.getY();
        return Math.sqrt(dx * dx + dy * dy);
    }
}` },
      { type: 'list', items: [
        '<b>getX and getY do not violate the principle</b>, because they are private: no client can call them. They are <b>private helper methods</b>, and good ones. Only these two methods know that the data sits in a DoublePair, so a future change touches two lines.',
        '<b>fst and snd do not violate it either</b>, although they are public. The whole purpose of a pair is to hold two values and hand them back: returning them is its <i>service</i>, not a leak of its internals. That is why records suit plain data.'
      ] },
      { type: 'p', html: 'So the test is not "is it called get?". Ask: <b>is an outside class pulling out data in order to make a decision or a calculation that this object could have made itself?</b> If so, move the decision or calculation into the object.' },
      { type: 'steps', title: 'Refactor: from ask to tell', intro: 'A server at a counter is busy until some time. A client class decides whether it can serve a customer.', steps: [
        { html: 'The asking version. Shop digs out two numbers and compares them:', code: J`class Shop {
    boolean canHandle(Server s, Customer c) {
        return s.getFreeFrom() <= c.getArrival();
    }
}` },
        { html: '<b>Whose knowledge is this?</b> "Am I free at time t?" is a question about a server. So the comparison belongs in Server.' },
        { html: '<b>First move:</b> Server gets <code>boolean canServe(Customer c)</code>. But it still needs the arrival time. Should it ask <code>c.getArrival()</code>?' },
        { html: '<b>Second move:</b> "Have I arrived by time t?" is a question about a customer. So Customer offers <code>boolean canBeServed(double time)</code>, and Server passes its own free time to it. Now neither exposes its number:', v: { post: 'new Server(1, 5.0).canServe(new Customer(1, 5.5))', out: 'true' }, code: J`class Customer {
    private final int id;
    private final double arrival;

    Customer(int id, double arrival) {
        this.id = id;
        this.arrival = arrival;
    }

    boolean canBeServed(double time) {
        return this.arrival >= time;
    }
}

class Server {
    private final int id;
    private final double freeFrom;

    Server(int id, double freeFrom) {
        this.id = id;
        this.freeFrom = freeFrom;
    }

    boolean canServe(Customer c) {
        return c.canBeServed(this.freeFrom);
    }
}` },
        { html: 'These are the very methods your Lab 2 slides ask for (<code>canBeServed(time)</code> in Customer, <code>canServe(cust)</code> in Server). Now you know why they were chosen. You will build the full simulation on Day 13.' }
      ] },
      { type: 'exercise', id: 'd11v2-e1', level: 2, kind: 'Modification', concept: 'design', v: { post: 'Account a = new Account(100); System.out.println(a.canAfford(150) + " " + a.withdraw(30));', out: 'false $70' }, title: 'Remove the asking', prompt: 'A client writes <code>if (acc.getBalance() &gt;= price) { acc = new Account(acc.getBalance() - price); }</code>. Give Account the methods that make this tell-style, and rewrite the client code. Account stores a private final int balance and displays as <code>$70</code>.', hints: ['Which question is being asked? Which action is being taken? Each becomes a method.', 'withdraw must return a new Account (Day 8).'], solution: J`class Account {
    private final int balance;

    Account(int balance) {
        this.balance = balance;
    }

    boolean canAfford(int price) {
        return this.balance >= price;
    }

    Account withdraw(int amount) {
        return new Account(this.balance - amount);
    }

    @Override
    public String toString() {
        return "$" + this.balance;
    }
}
// client: acc = acc.canAfford(price) ? acc.withdraw(price) : acc;`, explain: 'If the bank later allows an overdraft of $50, only canAfford changes, not every shop in the program.' }
    ] },

    { title: 'has-a relationships and cyclic dependencies', mins: 35, stages: ['Technical', 'Contrast', 'Worked examples'], blocks: [
      { type: 'p', html: 'When an object of one class is a field of another, we say the outer class <b>has a</b> inner one: Circle <g t="has-a">has-a</g> Point. We also say Circle <b>depends on</b> Point: you cannot compile Circle without Point, and a change in Point\'s methods may break Circle. Draw it as an arrow from the dependent to the thing it needs: Circle → Point.' },
      { type: 'p', html: 'A dependency also arises when a class merely <i>mentions</i> another in a parameter, a return type or a method body, even with no field.' },
      { type: 'p', html: 'Lecture 3 then shows a tempting alternative: give Point the method <code>isContainedIn(Circle c)</code>. It reads nicely, but now Point → Circle as well as Circle → Point. This is a <g>cyclic dependency</g>.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 340 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Good: Circle depends on Point. Bad: Circle and Point depend on each other"><defs><marker id="d11b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><text x="80" y="16" text-anchor="middle" font-size="13" font-weight="700">Good</text><rect class="box" x="40" y="24" width="80" height="34" rx="8"/><text x="80" y="46" text-anchor="middle" font-size="13">Circle</text><rect class="box" x="40" y="90" width="80" height="34" rx="8"/><text x="80" y="112" text-anchor="middle" font-size="13">Point</text><path class="arrow" d="M80 58V88" marker-end="url(#d11b)"/><text x="255" y="16" text-anchor="middle" font-size="13" font-weight="700">Cyclic: avoid</text><rect class="box" x="215" y="24" width="80" height="34" rx="8"/><text x="255" y="46" text-anchor="middle" font-size="13">Circle</text><rect class="box" x="215" y="90" width="80" height="34" rx="8"/><text x="255" y="112" text-anchor="middle" font-size="13">Point</text><path class="arrow" d="M242 58V88" marker-end="url(#d11b)"/><path class="arrow" d="M268 90V60" marker-end="url(#d11b)"/></svg>', caption: 'Arrows mean "needs". In a good design you can follow the arrows and never come back to where you started.' },
      { type: 'p', html: 'Why avoid cycles?' },
      { type: 'list', items: [
        '<b>Testing.</b> With Circle → Point you can finish and test Point first, then Circle on top of it. This is <b>bottom-up testing</b>, which Lecture 3 recommends. In a cycle there is no bottom: neither can be tested without the other.',
        '<b>Change.</b> In a cycle, a change to either class can break both.',
        '<b>Reuse.</b> You could not use Point in another program without dragging Circle along.'
      ] },
      { type: 'note', kind: 'tip', html: '<b>Which way should the arrow go?</b> The simpler, more basic class should not know about the more complex one. A point makes sense without circles; a circle makes no sense without points. So Circle → Point. If you find a cycle, move the method to the more complex class, or pass over just the value needed (a String or a number) instead of the whole object.' },
      { type: 'mcq', id: 'd11v2-m2', concept: 'design', q: 'Class Student has a field <code>List&lt;Module&gt; modules</code>. Class Module has a method <code>boolean isTakenBy(Student s)</code>. What is the design problem?', options: ['Lists cannot be fields', 'Student and Module depend on each other', 'Module should be a record', 'There is none'], answer: 1, explain: 'Student → Module through the field; Module → Student through the parameter. Fix: ask the student instead, with student.isTaking(module).' },
      { type: 'exercise', id: 'd11v2-e2', level: 2, kind: 'Guided', concept: 'design', title: 'Find the cycle', prompt: 'List the dependency arrows and say whether there is a cycle. If there is, propose a fix.<br>(a) Library has a List&lt;Book&gt;; Book has a title and an Author; Author has a name.<br>(b) Order has a Customer; Customer has a method <code>double totalOf(List&lt;Order&gt; orders)</code>.<br>(c) Playlist has a List&lt;Song&gt;; Song has <code>Playlist addTo(Playlist p)</code>.', hints: ['Parameters and return types count as dependencies.'], solution: '(a) Library -> Book -> Author. No cycle. Test Author, then Book, then Library.\n(b) Order -> Customer (field), Customer -> Order (parameter): a cycle.\n    Fix: put the total where the list of orders lives, e.g. OrderBook.totalFor(customer).\n(c) Playlist -> Song (field), Song -> Playlist (parameter and return): a cycle.\n    Fix: remove addTo from Song; write Playlist.add(song), returning a new Playlist.', solLang: 'text' }
    ] },

    { title: 'static members, constants and factory methods', mins: 40, stages: ['Motivation', 'Syntax breakdown', 'Worked examples'], blocks: [
      { type: 'recall', day: 8, sec: 3, html: 'You have already written <code>private static final int SECONDS_PER_MINUTE = 60;</code> and used <code>Math.sqrt</code> and <code>List.of</code>. Now we explain the word <code>static</code>.' },
      { type: 'p', html: 'Ordinary fields and methods belong to an <b>object</b>: each Point has its own x, and <code>p.distanceTo(q)</code> needs a p. Some things belong to the <b>class as a whole</b>. The number of seconds in a minute is not a property of any particular clock. <code>Math.sqrt(2)</code> does not need a particular "math object". Mark such members <g>static</g>.' },
      { type: 'table', head: ['', 'Instance member (no static)', 'static member'], rows: [
        ['Belongs to', 'each object', 'the class; there is one copy'],
        ['Used through', 'an object: <code>p.distanceTo(q)</code>', 'the class name: <code>Math.sqrt(2)</code>'],
        ['Has <code>this</code>?', 'yes', '<b>no</b>: there is no current object'],
        ['Can use instance fields directly?', 'yes', 'no; "non-static variable x cannot be referenced from a static context"']
      ] },
      { type: 'p', html: 'This finally explains <code>public static void main</code>: when the JVM starts your program no objects exist yet, so the first method must be one that needs none.' },
      { type: 'h', text: 'Factory methods' },
      { type: 'p', html: 'A <g>factory method</g> is a static method whose job is to create and return an object. You use them already: <code>List.of(1, 2)</code>, <code>IntStream.range(0, 5)</code>. Why have one when there are constructors?' },
      { type: 'list', items: [
        '<b>It has a name.</b> <code>Temperature.ofFahrenheit(98.6)</code> says what the number means. <code>new Temperature(98.6)</code> does not, and you cannot have two constructors that both take one double, because their parameter lists are identical.',
        '<b>It can do work first</b>: convert, check, or decide.',
        '<b>It need not create a new object</b>: it may return an existing one.'
      ] },
      { type: 'explain', title: 'Two ways to make a Temperature', v: { post: 'Temperature.ofFahrenheit(212)', out: '100.0C' }, code: J`class Temperature {
    private static final double FREEZING_F = 32.0;
    private final double celsius;

    private Temperature(double celsius) {
        this.celsius = celsius;
    }

    static Temperature ofCelsius(double c) {
        return new Temperature(c);
    }

    static Temperature ofFahrenheit(double f) {
        return new Temperature((f - FREEZING_F) * 5 / 9);
    }

    @Override
    public String toString() {
        return this.celsius + "C";
    }
}`, notes: {
        '2': 'A constant: static (one copy for the whole class), final (never changes), private (nobody else\'s concern), named in UPPER_CASE. It replaces the <b>magic number</b> 32 in the formula, so a reader knows what it is.',
        '5': 'The constructor is <b>private</b>: <code>new Temperature(5)</code> outside this class is a compile error. Everyone must come through a named factory method, so nobody can be unsure which unit they passed.',
        '9-11': 'A static method: no <code>this</code> here. It may call the private constructor because it is written inside the class.',
        '13-15': 'The conversion happens before the object is made. The object itself always stores Celsius: one representation inside, two entrances.'
      } },
      { type: 'exercise', id: 'd11v2-e3', level: 2, kind: 'Implementation', concept: 'design', v: { post: 'System.out.println(Money.ofDollars(3) + " " + Money.ofCents(250).plus(Money.ofDollars(1)));', out: '300 cents 350 cents' }, title: 'Money', prompt: 'Write an immutable class Money that stores cents (int) with a private constructor, factories <code>ofCents(int)</code> and <code>ofDollars(int)</code>, a method <code>plus(Money other)</code>, and a toString like <code>350 cents</code>. Use a named constant for 100.', hints: ['plus returns a new Money and may read other.cents, since it is the same class.'], solution: J`class Money {
    private static final int CENTS_PER_DOLLAR = 100;
    private final int cents;

    private Money(int cents) {
        this.cents = cents;
    }

    static Money ofCents(int cents) {
        return new Money(cents);
    }

    static Money ofDollars(int dollars) {
        return new Money(dollars * CENTS_PER_DOLLAR);
    }

    Money plus(Money other) {
        return new Money(this.cents + other.cents);
    }

    @Override
    public String toString() {
        return this.cents + " cents";
    }
}` },
      { type: 'mcq', id: 'd11v2-m3', concept: 'refs', v: { code: 'class T { private final int v = 1; static int get() { return v; } }', err: 'non-static variable v cannot be referenced from a static context' }, q: 'What is wrong with <code>class T { private final int v = 1; static int get() { return v; } }</code>?', options: ['v must be public', 'A static method has no current object, so there is no particular v to read', 'final fields cannot be returned', 'Nothing'], answer: 1, explain: 'Either make get an instance method, or make v static if it really is one value for the whole class.' }
    ] },

    { title: 'Exam application: a City of routes (after 2223S2 Q1–Q2)', mins: 50, stages: ['Exam application', 'Worked examples'], blocks: [
      { type: 'p', html: 'This 14-mark pair of questions is a pure test of today\'s ideas. The requirements, in our own words:' },
      { type: 'list', items: [
        '<b>Route</b>: an origin, a destination and a distance, all Strings. Two constructors: one with all three, one without the distance (stored as ""). <code>getDistance()</code>. Displays as <code>Clementi --&gt; BuonaVista</code>.',
        '<b>City</b>: has an ImList of routes, initially empty. <code>updateRoute(route)</code> adds a route, or replaces the existing one with the same origin and destination, ignoring upper/lower case. <code>getDistance(route)</code> returns an Optional: the stored distance, or empty.',
        '"Include additional methods in Route to adhere to proper design abstraction."'
      ] },
      { type: 'steps', title: 'Think it through', steps: [
        { html: '<b>Route is a warm-up</b> from Day 8. The shorter constructor delegates with <code>this(origin, destination, "")</code>.' },
        { html: '<b>What is the last requirement hinting at?</b> City must decide whether two routes connect the same places. The asking version is <code>r.getOrigin().equalsIgnoreCase(other.getOrigin()) && …</code> written inside City. The examiner is telling you to use Tell-Don\'t-Ask: Route should answer "am I the same route as this one?".' },
        { html: 'So Route gets an extra method. It may read <code>other.origin</code> although it is private, because it is the same class:', v: { post: 'System.out.println(new Route("Clementi", "BuonaVista", "12") + " " + new Route("A", "B").isSameRoute(new Route("a", "b", "5")))', out: 'Clementi --> BuonaVista true' }, code: J`class Route {
    private final String origin;
    private final String destination;
    private final String distance;

    Route(String origin, String destination, String distance) {
        this.origin = origin;
        this.destination = destination;
        this.distance = distance;
    }

    Route(String origin, String destination) {
        this(origin, destination, "");
    }

    String getDistance() {
        return this.distance;
    }

    boolean isSameRoute(Route other) {
        return this.origin.equalsIgnoreCase(other.origin)
            && this.destination.equalsIgnoreCase(other.destination);
    }

    @Override
    public String toString() {
        return this.origin + " --> " + this.destination;
    }
}` },
        { html: '<b>updateRoute.</b> "Add or replace" sounds like it needs an if. It does not: <i>remove any route with the same ends, then add the new one</i> covers both cases. If none matches, removing does nothing.' },
        { html: '<b>getDistance.</b> Find the first route that is the same, then turn it into its distance. findFirst already gives an Optional, and <code>map</code> transforms what is inside without opening it (Day 10). Not found stays Optional.empty by itself.' },
        { html: 'City is immutable, so updateRoute returns a new City through a private constructor. (The paper says ImList has a stream() method.)', v: { use: ['ImList'], pre: J`class Route { private final String origin; private final String destination; private final String distance;
 Route(String o, String d, String k) { origin = o; destination = d; distance = k; } Route(String o, String d) { this(o, d, ""); } String getDistance() { return distance; }
 boolean isSameRoute(Route x) { return origin.equalsIgnoreCase(x.origin) && destination.equalsIgnoreCase(x.destination); } }`, post: 'City c = new City().updateRoute(new Route("Clementi", "BuonaVista", "12")); City d = c.updateRoute(new Route("clementi", "buonavista", "11")); System.out.println(c.getDistance(new Route("CLEMENTI", "BuonaVista")) + " " + d.getDistance(new Route("clementi", "buonavista", "99")) + " " + d.getDistance(new Route("clementi", "jurong")));', out: 'Optional[12] Optional[11] Optional.empty' }, code: J`class City {
    private final ImList<Route> routes;

    City() {
        this(new ImList<Route>());
    }

    private City(ImList<Route> routes) {
        this.routes = routes;
    }

    City updateRoute(Route route) {
        return new City(new ImList<Route>(
                this.routes.stream()
                    .filter(r -> !r.isSameRoute(route))
                    .toList())
            .add(route));
    }

    Optional<String> getDistance(Route route) {
        return this.routes.stream()
            .filter(r -> r.isSameRoute(route))
            .findFirst()
            .map(r -> r.getDistance());
    }
}` },
        { html: '<b>Check against the paper\'s transcript:</b> after an update without reassigning, the old city still gives 12 (immutability); asking in lower case still finds the route; an unknown route gives Optional.empty.' },
        { html: '<b>Common ways to lose marks:</b> comparing Strings with ==; putting the comparison in City; mutating the list; returning null when nothing is found.' }
      ] },
      { type: 'note', kind: 'tip', html: 'I do not have official mark schemes for these papers. The solutions here are my own, checked by running them against the transcripts printed in the paper.' }
    ] },

    { title: 'Practice set', mins: 50, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd11v2-e4', level: 2, kind: 'Debugging', concept: 'design', v: { post: 'System.out.println(new Rect(2, 3).isLargerThan(new Rect(1, 5)));', out: 'true' }, title: 'Three design faults', prompt: 'This compiles and works. Find three design problems and fix them.', code: J`class Rect {
    double w;
    double h;

    Rect(double w, double h) {
        this.w = w;
        this.h = h;
    }

    double getW() { return this.w; }
    double getH() { return this.h; }
}

boolean isLarger(Rect a, Rect b) {
    return a.getW() * a.getH() > b.getW() * b.getH();
}`, hints: ['Can a Rect change after creation? Can outsiders read its fields?', 'Who should know how to compute an area?'], solution: J`class Rect {
    private final double w;              // 1. fields private and final
    private final double h;

    Rect(double w, double h) {
        this.w = w;
        this.h = h;
    }

    private double area() {              // 2. the formula appears once, inside the class
        return this.w * this.h;
    }

    boolean isLargerThan(Rect other) {   // 3. tell, not ask; no getters needed
        return this.area() > other.area();
    }
}` },
      { type: 'exercise', id: 'd11v2-e5', level: 3, kind: 'Implementation', concept: 'design', v: { use: ['point'], post: 'Polyline p = new Polyline().add(new Point(0, 0)).add(new Point(3, 4)); Polyline q = p.add(new Point(3, 0)); System.out.println(p.length() + " " + q.length() + " " + new Polyline().length());', out: '5.0 9.0 0.0' }, title: 'Polyline', prompt: 'A polyline is a path through a list of points. Write an immutable class with <code>new Polyline()</code> (empty), <code>add(Point p)</code>, and <code>double length()</code>, the total distance between consecutive points, as one stream pipeline. Store a <code>List&lt;Point&gt;</code>. Do not touch Point.', hints: ['Consecutive pairs: stream the indexes 1 to size − 1.', 'IntStream has mapToDouble, and the resulting stream has sum().', 'Adding to an immutable list: Stream.concat(points.stream(), Stream.of(p)).toList().'], solution: J`class Polyline {
    private final List<Point> points;

    Polyline() {
        this(List.<Point>of());
    }

    private Polyline(List<Point> points) {
        this.points = points;
    }

    Polyline add(Point p) {
        return new Polyline(
            Stream.concat(this.points.stream(), Stream.of(p)).toList());
    }

    double length() {
        return IntStream.range(1, this.points.size())
            .mapToDouble(i -> this.points.get(i - 1).distanceTo(this.points.get(i)))
            .sum();
    }
}`, explain: 'Polyline → Point only. Point\'s distanceTo is reused, so there is no distance formula here at all. <code>List.&lt;Point&gt;of()</code> says explicitly which kind of empty list we want.' },
      { type: 'exercise', id: 'd11v2-e6', level: 4, kind: 'Exam transfer', concept: 'design', v: { sub: [['new Random().nextInt(MAX_ID)', '693']], post: J`User u1 = new User("user1");
Bot bot = u1.join(new Bot());
bot = new User("user2").join(bot);
System.out.println(bot);
Bot b2 = new User("user3").join(new Bot(List.of(u1, new User("user2"))));`, out: 'user1: bot@693 says hi to user1\nuser1: bot@693 says hi to user2\nuser2: bot@693 says hi to user2\nbot@693\nuser1: bot@693 says hi to user3\nuser2: bot@693 says hi to user3\nuser3: bot@693 says hi to user3' }, title: 'Users and chatbots (after 2223S1 Q1)', prompt: 'A <code>User</code> has a name and displays as it. A <code>Bot</code> has a random id from 0 to 999 and displays as <code>bot@693</code>. <code>user.join(bot)</code> returns the updated bot and prints one line for <i>every</i> member, including the new one, such as <code>user1: bot@693 says hi to user2</code>. A bot can also be created from a list of users, printing nothing. Rules: immutable; only User may print; <b>no cyclic dependency</b>.<br>Spend 15 minutes on the design before coding: draw the arrows.', hints: ['User.join takes and returns a Bot, so User → Bot is unavoidable. Therefore Bot must not mention User anywhere.', 'What does a Bot actually need to know about its members? Only their names, as Strings.', 'new Bot(List.of(u1, …)) must accept a list of Users without naming User. <code>List&lt;?&gt;</code> means "a list of anything"; every object has toString().', 'Let the bot build the lines as a Stream&lt;String&gt; and let the user print them.'], solution: J`class Bot {
    private static final int MAX_ID = 1000;
    private final int id;
    private final List<String> names;

    Bot() {
        this(List.of());
    }

    Bot(List<?> members) {
        this(new Random().nextInt(MAX_ID),
            members.stream().map(m -> m.toString()).toList());
    }

    private Bot(int id, List<String> names) {
        this.id = id;
        this.names = names;
    }

    Bot admit(String name) {
        return new Bot(this.id,
            Stream.concat(this.names.stream(), Stream.of(name)).toList());
    }

    Stream<String> greetings(String newcomer) {
        return this.names.stream()
            .map(n -> n + ": " + this + " says hi to " + newcomer);
    }

    @Override
    public String toString() {
        return "bot@" + this.id;
    }
}

class User {
    private final String name;

    User(String name) {
        this.name = name;
    }

    Bot join(Bot bot) {
        Bot updated = bot.admit(this.name);
        updated.greetings(this.name).forEach(s -> System.out.println(s));
        return updated;
    }

    @Override
    public String toString() {
        return this.name;
    }
}`, explain: 'The only arrow is User → Bot. Bot returns Strings and prints nothing, so it is effect-free. The id is kept when a member is admitted because the private constructor takes it. This is one good design among several; the important part is that you can defend the direction of the arrow.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'h', text: 'A design checklist to run on every class you write' },
      { type: 'list', ordered: true, items: [
        'Are all fields <code>private final</code>?',
        'Does any other class pull out data to make a decision this class could make? Move it here.',
        'Draw the arrows. Is there a cycle?',
        'Is any formula or test written twice? Put it in one (private) method.',
        'Are there unexplained numbers? Make them <code>private static final</code> constants.',
        'Do "changing" methods return new objects?',
        'Could a constructor or method that only this class uses be private?'
      ] },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'Encapsulation = packaging + hiding. Its purpose is to let a class change inside without breaking its clients.',
        'private is per class: a Point may read another Point\'s private fields.',
        'Tell-Don\'t-Ask: move the work to the object that owns the data.',
        'Dependencies should flow from complex to simple, with no cycles; then test bottom-up.',
        'static members belong to the class and have no <code>this</code>. Factory methods are named, static creators.'
      ] },
      { type: 'mcq', id: 'd11v2-m4', concept: 'design', q: 'Which statement about getters is the best summary of the course\'s position?', options: ['Every private field needs a getter', 'Getters are forbidden', 'Avoid them when clients would use the value to do work the object could do itself', 'Getters are fine if the field is final'], answer: 2, explain: 'The question is what the client does with the value.' },
      { type: 'mcq', id: 'd11v2-m5', concept: 'design', q: 'Why make a constructor private and offer factory methods?', options: ['Private constructors run faster', 'To force all creation through named methods you control', 'Because immutable classes cannot have public constructors', 'So that nobody can create objects'], answer: 1, explain: 'Clients still create objects, but only through the entrances you provide, each with a meaningful name and its own checks.' },
      { type: 'checklist', id: 'd11v2-mastery', title: 'Mastery checkpoint', items: ['I can say which line breaks final and which breaks private, and why', 'I rewrote an asking client into tell style', 'My User/Bot prints the right lines and has no cycle', 'I can explain what static means without using the word "static"'] },
      { type: 'p', html: 'Next: <a href="#/day/12">Day 12: inheritance, overloading and overriding</a>.' }
    ] }
  ]
}); })();
