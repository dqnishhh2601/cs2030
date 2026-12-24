(() => { const J = String.raw;
const SHAPES = J`interface Shape {
    double getArea();
}
class Circle implements Shape {
    private final double radius;
    Circle(double radius) { this.radius = radius; }
    @Override
    public double getArea() { return Math.PI * this.radius * this.radius; }
    @Override
    public String toString() { return "Circle with radius " + this.radius; }
}
class Rectangle implements Shape {
    private final double w;
    private final double h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override
    public double getArea() { return this.w * this.h; }
    @Override
    public String toString() { return "Rectangle " + this.w + " x " + this.h; }
}`;
const MOV = J`interface Shape { double getArea(); }
interface Movable { Movable moveBy(double dx, double dy); }
class Point implements Movable {
    private final double x; private final double y;
    Point(double x, double y) { this.x = x; this.y = y; }
    @Override
    public Point moveBy(double dx, double dy) { return new Point(this.x + dx, this.y + dy); }
    @Override
    public String toString() { return "(" + this.x + ", " + this.y + ")"; }
}
class Circle implements Shape, Movable {
    private final Point centre; private final double radius;
    Circle(Point centre, double radius) { this.centre = centre; this.radius = radius; }
    @Override
    public double getArea() { return Math.PI * this.radius * this.radius; }
    @Override
    public Circle moveBy(double dx, double dy) { return new Circle(this.centre.moveBy(dx, dy), this.radius); }
    @Override
    public String toString() { return "Circle at " + this.centre + " with radius " + this.radius; }
}`;
registerLesson(14, {
  lib: { shapes: SHAPES, mov: MOV },
  sections: [
    { title: 'The problem: one client, many classes', mins: 30, stages: ['Motivation', 'Intuition'], blocks: [
      { type: 'recall', day: 12, sec: 3, html: 'A FilledCircle can be used wherever a Circle is expected, and <b>the variable\'s type decides which methods you may call</b>. Both facts return today in a more general form.' },
      { type: 'p', html: 'Lecture 4 begins with a small client method: the volume of a solid is the area of its base times its height.' },
      { type: 'code', v: { pre: 'class Circle { private final double r; Circle(double r) { this.r = r; } double getArea() { return Math.PI * r * r; } }', post: 'findVolume(new Circle(1.0), 10.0)', out: '31.41592653589793' }, code: J`double findVolume(Circle circle, double height) {
    return circle.getArea() * height;
}` },
      { type: 'p', html: 'Now you want the volume of a box with a rectangular base. The calculation is identical, but the parameter type is Circle, so a Rectangle will not fit. What are the options?' },
      { type: 'table', head: ['Idea', 'Problem'], rows: [
        ['Overload: write findVolume(Rectangle, double) too', 'The same body again (not DRY), and again for triangles, hexagons, …'],
        ['Make Rectangle extend Circle', '"A Rectangle is a Circle" is false. It would inherit a radius it does not have.'],
        ['One method that checks: is it a circle? is it a rectangle? …', 'Must be edited every time a new shape is invented']
      ] },
      { type: 'p', html: 'Look at what findVolume actually needs. It does not care about radii or widths. It needs one thing: <b>something that can tell me its area</b>. If we could write <i>that</i> as the parameter type, one method would serve every shape that exists now or will be invented later.' },
      { type: 'p', html: 'An <g>interface</g> is how Java writes down "something that can …".' },
      { type: 'p', html: '<b>Analogy:</b> a wall socket. The socket defines a contract: two or three holes of a certain shape, 230 volts. The electricity company does not know whether you will plug in a lamp or a laptop, and lamp makers do not know which house the lamp will go to. Both sides only follow the socket standard. The analogy\'s limit: a Java class must <i>declare</i> that it follows the standard; having the right shape by coincidence is not enough.' }
    ] },

    { title: 'Defining and implementing an interface', mins: 40, stages: ['Syntax breakdown', 'Worked examples'], blocks: [
      { type: 'explain', title: 'A contract and two classes that sign it', code: SHAPES, notes: {
        '1': '<code>interface</code> instead of <code>class</code>. It declares a new <b>type</b> called Shape.',
        '2': 'A method header with <b>no body</b>, ended by a semicolon. It says <i>what</i> every Shape can do, not how. Interface methods are automatically <code>public</code>, whether or not you write the word.',
        '4': '<code>implements Shape</code>: Circle signs the contract. The compiler now insists that Circle has a getArea exactly as specified.',
        '7': '<code>@Override</code> works here too: it checks that the header matches the one in the interface.',
        '8': '<code>public</code> is <b>required</b>. The interface method is public, and (Day 12) an implementation may not be less accessible. Forgetting this word is the most frequent error with interfaces.',
        '12': 'Rectangle signs the same contract and keeps it in its own way. Circle and Rectangle are otherwise unrelated: neither knows the other exists.'
      } },
      { type: 'p', html: 'In CS2030, interfaces are <b>pure</b>: only method headers, no fields and no bodies. (Java does allow default methods with bodies in interfaces. Lecture 4 says the course does not use them.)' },
      { type: 'code', v: { use: ['shapes'], err: ['is abstract; cannot be instantiated', 'is not abstract and does not override abstract method getArea()', 'weaker access privileges'] }, code: J`new Shape();                       // error: Shape is abstract; cannot be instantiated

class Blob implements Shape { }    // error: Blob is not abstract and does not override abstract method getArea() in Shape

class Tri implements Shape {
    double getArea() { return 1; } // error: getArea() in Tri cannot implement getArea() in Shape; attempting to assign weaker access privileges; was public
}`, caption: 'Three errors worth recognising on sight. A contract cannot be used as an object, must be kept completely, and must be kept publicly.' },
      { type: 'h', text: 'The payoff' },
      { type: 'code', lang: 'jshell', v: { use: ['shapes'] }, code: J`jshell> double findVolume(Shape shape, double height) {
   ...>     return shape.getArea() * height;
   ...> }
jshell> findVolume(new Circle(1.0), 10.0)
$.. ==> 31.41592653589793
jshell> findVolume(new Rectangle(2.0, 3.0), 10.0)
$.. ==> 60.0
jshell> List<Shape> shapes = List.of(new Circle(1.0), new Rectangle(2.0, 3.0))
shapes ==> [Circle with radius 1.0, Rectangle 2.0 x 3.0]
jshell> shapes.stream().map(s -> findVolume(s, 10.0)).toList()
$.. ==> [31.41592653589793, 60.0]` },
      { type: 'p', html: 'findVolume was written once. Invent a Triangle next year, let it implement Shape, and findVolume works with it <b>without being opened</b>. The name for this is the <b>Open-Closed Principle</b>: open to extension, closed to modification.' },
      { type: 'exercise', id: 'd14v2-e1', level: 2, kind: 'Guided', concept: 'abstract', v: { use: ['shapes'], post: 'Shape s = new Square(4); System.out.println(s + " " + s.getArea());', out: 'Square of side 4.0 16.0' }, title: 'Add a shape', prompt: 'Write <code>Square</code>, implementing Shape, displaying as <code>Square of side 4.0</code>. Should it extend Rectangle or just implement Shape? Give a reason for your choice.', hints: ['Remember public on getArea.'], solution: J`class Square implements Shape {
    private final double side;

    Square(double side) {
        this.side = side;
    }

    @Override
    public double getArea() {
        return this.side * this.side;
    }

    @Override
    public String toString() {
        return "Square of side " + this.side;
    }
}`, explain: 'Implementing Shape is the safe choice. Extending Rectangle looks natural, but if Rectangle later offers <code>withWidth(w)</code>, a client would expect the height to stay the same, and a Square could not keep that promise: the same trap as PlainText on Day 12.' }
    ] },

    { title: 'Polymorphism, and the two types of every variable', mins: 45, stages: ['Technical', 'Execution walkthrough', 'Contrast'], blocks: [
      { type: 'p', html: '<g>polymorphism</g> is Greek for "many forms", and it is the fourth principle of OOP. One expression, <code>shape.getArea()</code>, computes πr² or w × h or anything else, depending on which object is there when the line runs.' },
      { type: 'p', html: 'To reason about this you need the most important distinction in the first half of the course. Look at:' },
      { type: 'code', v: { use: ['shapes'] }, code: 'Shape s = new Circle(1.0);' },
      { type: 'table', head: ['', '<g>compile-time type</g> of s', '<g>runtime type</g> of s'], rows: [
        ['What is it?', '<code>Shape</code>', '<code>Circle</code>'],
        ['Where do I see it?', 'left side: the variable\'s declaration', 'right side: the class after <code>new</code>'],
        ['Who uses it?', 'the compiler, before running', 'the JVM, while running'],
        ['Can it change?', 'never', 'yes: <code>s = new Rectangle(2, 3);</code>'],
        ['What does it decide?', '<b>which methods you may call</b>', '<b>which version of the method runs</b>']
      ] },
      { type: 'p', html: 'The last row is worth memorising word for word. Almost every polymorphism question is one of these two questions.' },
      { type: 'trace', title: 'One variable, two objects', v: { use: ['shapes'] }, code: J`Shape s = new Circle(1.0);
System.out.println(s);
s = new Rectangle(2.0, 3.0);
System.out.println(s);
System.out.println(s.getArea());`, steps: [
        { line: 1, note: 'Compile time: is a Circle allowed in a Shape variable? Yes, Circle implements Shape. Runtime: the arrow points to a Circle.', vars: [['s (Shape)', '→ #1']], heap: [['#1', 'Circle radius=1.0']] },
        { line: 2, note: 'println calls toString(). Every object has toString, so the compiler agrees. The object is a Circle, so Circle\'s version runs.', vars: [['s (Shape)', '→ #1']], heap: [['#1', 'Circle radius=1.0']], out: 'Circle with radius 1.0' },
        { line: 3, note: 'The same variable now points to a Rectangle. Its compile-time type is still Shape; its runtime type has changed.', vars: [['s (Shape)', '→ #2']], heap: [['#1', 'Circle radius=1.0'], ['#2', 'Rectangle 2.0 x 3.0']], out: 'Circle with radius 1.0' },
        { line: 4, note: 'Textually the same line as line 2, but Rectangle\'s toString runs.', vars: [['s (Shape)', '→ #2']], heap: [['#2', 'Rectangle 2.0 x 3.0']], out: 'Circle with radius 1.0\nRectangle 2.0 x 3.0' },
        { line: 5, note: 'getArea is in Shape, so it compiles; Rectangle\'s version runs.', vars: [['s (Shape)', '→ #2']], heap: [['#2', 'Rectangle 2.0 x 3.0']], out: 'Circle with radius 1.0\nRectangle 2.0 x 3.0\n6.0' }
      ] },
      { type: 'h', text: 'Why is the compiler so strict?' },
      { type: 'p', html: 'Suppose only Circle has <code>getRadius()</code>. Why is <code>s.getRadius()</code> rejected, when you can plainly see a Circle was put there one line earlier? Because in general the compiler cannot know. Consider a parameter:' },
      { type: 'code', v: false, code: J`void describe(Shape s) {
    System.out.println(s.getRadius());    // what if a caller passes a Rectangle?
}` },
      { type: 'p', html: 'The method body must make sense for <b>every</b> object that could legally arrive. The only thing guaranteed about a Shape is what the interface Shape promises. So that is all the compiler allows, even in cases where a human can see more.' },
      { type: 'mcq', id: 'd14v2-m1', concept: 'poly', v: { use: ['shapes'], code: 'Shape s = new Circle(1); Circle c = s;', err: 'Shape cannot be converted to Circle' }, q: '<code>Shape s = new Circle(1); Circle c = s;</code> What happens?', options: ['Fine: s is a Circle', 'Compile error on the second statement: Shape cannot be converted to Circle', 'Runtime error', 'c is null'], answer: 1, explain: 'The compiler uses the compile-time type of s, Shape. Not every Shape is a Circle, so the assignment is rejected, although at runtime it would have been one.' },
      { type: 'predict', id: 'd14v2-p1', concept: 'poly', rows: 3, q: 'What is printed?', v: {}, code: J`interface Greeter { String greet(); }
class English implements Greeter {
    @Override
    public String greet() { return "Hello"; }
}
class Loud implements Greeter {
    private final Greeter inner;
    Loud(Greeter inner) { this.inner = inner; }
    @Override
    public String greet() { return this.inner.greet().toUpperCase() + "!"; }
}
Greeter a = new English();
Greeter b = new Loud(a);
Greeter c = new Loud(b);
System.out.println(a.greet());
System.out.println(b.greet());
System.out.println(c.greet());`, answer: 'Hello\nHELLO!\nHELLO!!', explain: 'Loud wraps <i>any</i> Greeter, including another Loud. c.greet() asks b, which asks a: "Hello" → "HELLO!" → "HELLO!!". A class that holds an interface can be combined with anything that implements it.' }
    ] },

    { title: 'Several interfaces, and choosing what a client sees', mins: 45, stages: ['Technical', 'Worked examples', 'Exam application'], blocks: [
      { type: 'p', html: 'A class can extend only one class, but it may implement <b>many</b> interfaces. A circle has an area and can also be moved. Not everything movable has an area (a point does not), so these are two separate contracts:' },
      { type: 'code', v: { pre: '', post: 'Circle c = new Circle(new Point(0, 0), 1); System.out.println(c.moveBy(1, 2) + " " + new Point(1, 1).moveBy(1, 0));', out: 'Circle at (1.0, 2.0) with radius 1.0 (2.0, 1.0)' }, code: MOV, caption: 'Circle is a Shape and is a Movable. Point is only a Movable.' },
      { type: 'diagram', svg: '<svg viewBox="0 0 330 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="findVolume uses Shape, moveRight uses Movable; Circle implements both, Point implements Movable only"><defs><marker id="d14a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><g font-size="13" text-anchor="middle"><text x="85" y="18" font-size="12">findVolume(Shape)</text><text x="245" y="18" font-size="12">moveRight(Movable)</text><rect class="box" x="35" y="48" width="100" height="34" rx="8"/><text x="85" y="70" font-weight="700">Shape</text><rect class="box" x="195" y="48" width="100" height="34" rx="8"/><text x="245" y="70" font-weight="700">Movable</text><rect class="box" x="35" y="126" width="100" height="34" rx="8"/><text x="85" y="148" font-weight="700">Circle</text><rect class="box" x="195" y="126" width="100" height="34" rx="8"/><text x="245" y="148" font-weight="700">Point</text></g><path class="arrow" d="M85 24V46" marker-end="url(#d14a)"/><path class="arrow" d="M245 24V46" marker-end="url(#d14a)"/><path class="arrow" d="M85 126V84" marker-end="url(#d14a)"/><path class="arrow" d="M125 126L210 84" marker-end="url(#d14a)"/><path class="arrow" d="M245 126V84" marker-end="url(#d14a)"/></svg>', caption: 'Upward arrows mean "is a". Each client depends only on the contract it needs.' },
      { type: 'p', html: 'Look at the return type of moveBy in Circle: the interface says <code>Movable</code>, the class says <code>Circle</code>. That is allowed because a Circle is a Movable; Day 15 explains the rule. It is also <i>useful</i>, as the next question shows.' },
      { type: 'steps', title: 'Recitation 3, Question 1', intro: 'Circle implements Shape (getArea) and Scalable (<code>Scalable scale(double factor)</code>), and its own version is <code>public Circle scale(double factor)</code>. Given <code>Circle c = new Circle(10); Shape s = c; Scalable k = c;</code>', steps: [
        { html: 'Three variables, <b>one object</b>. Only the compile-time types differ: Circle, Shape, Scalable. Each is a different window onto the same thing.' },
        { html: '<code>s.scale(0.5)</code>: compile-time type Shape. Does Shape have scale? No. <b>Error.</b>' },
        { html: '<code>k.scale(0.5)</code>: Scalable has scale. <b>OK.</b>' },
        { html: '<code>s.getArea()</code>: <b>OK.</b> <code>k.getArea()</code>: Scalable has no getArea. <b>Error.</b>' },
        { html: '<code>c.scale(0.5).getArea()</code>: work left to right and write the type after each step. c is Circle; Circle\'s scale returns <b>Circle</b>; Circle has getArea. <b>OK.</b>' },
        { html: '<code>k.scale(0.5).getArea()</code>: k is Scalable; the compiler looks up scale in <b>Scalable</b>, where it returns <b>Scalable</b>; Scalable has no getArea. <b>Error</b>, although the object that comes back really is a Circle.' }
      ] },
      { type: 'note', kind: 'exam', html: '<b>Technique for chains:</b> write the compile-time type above every dot. At each dot ask, "does <i>this type</i> declare that method, and what does it say it returns?" Never look at the actual object while answering "does it compile?".' },
      { type: 'exercise', id: 'd14v2-e2', level: 3, kind: 'Prediction', concept: 'poly', v: { use: ['mov'], code: 'Circle c = new Circle(new Point(0, 0), 1); Shape s = c; Movable m = c;\nc.moveBy(1, 1).getArea();\nMovable m2 = m.moveBy(1, 1).moveBy(2, 2);\nShape s2 = c.moveBy(1, 1);\nList<Movable> ms = List.of(c, new Point(1, 2));', ok: true }, title: 'Compile or not?', prompt: 'With <code>Circle c</code>, <code>Shape s = c</code>, <code>Movable m = c</code>, judge each and give the type at the point of failure:<br>(a) <code>c.moveBy(1, 1).getArea()</code><br>(b) <code>m.moveBy(1, 1).getArea()</code><br>(c) <code>m.moveBy(1, 1).moveBy(2, 2)</code><br>(d) <code>Circle d = m.moveBy(1, 1);</code><br>(e) <code>Shape t = c.moveBy(1, 1);</code><br>(f) <code>List&lt;Movable&gt; ms = List.of(c, new Point(1, 2));</code><br>(g) <code>List&lt;Shape&gt; ss = List.of(c, new Point(1, 2));</code>', hints: ['(d) What does moveBy return according to Movable?', '(f), (g) Is a Point a Movable? A Shape?'], solution: '(a) compiles: Circle.moveBy returns Circle\n(b) error: m is Movable, moveBy returns Movable, no getArea there\n(c) compiles: Movable -> Movable -> Movable\n(d) error: Movable cannot be converted to Circle\n(e) compiles: a Circle is a Shape\n(f) compiles: Circle and Point are both Movable\n(g) error: Point is not a Shape', solLang: 'text' },
      { type: 'h', text: 'Why not one big interface?' },
      { type: 'p', html: 'Part (c) of the recitation question asks: why not combine them into <code>interface ScalableShape { double getArea(); Scalable scale(double f); }</code>? Because then a class that only has an area would be <i>forced</i> to invent a scale method, and a client that needs only an area would be exposed to scaling. The advice is the <b>Interface Segregation Principle</b>: several small, focused contracts are better than one large one.' }
    ] },

    { title: 'Interface or inheritance? And replacing if-chains', mins: 40, stages: ['Contrast', 'Worked examples'], blocks: [
      { type: 'p', html: 'You now have two ways to get an is-a relationship. How do you choose?' },
      { type: 'table', head: ['', '<code>extends</code> a class', '<code>implements</code> an interface'], rows: [
        ['You inherit', 'the type <i>and</i> code and data', 'the type only: a list of promises'],
        ['How many?', 'one', 'any number'],
        ['Use when', 'the classes share real implementation, and the child is a special kind of the parent', 'unrelated classes can do the same thing in different ways'],
        ['Example', 'FilledCircle extends Circle', 'Circle and Rectangle are Shapes']
      ] },
      { type: 'h', text: 'Polymorphism instead of asking "which kind are you?"' },
      { type: 'p', html: 'Your Lab 3 slides use payment methods as their example of why polymorphism matters. Compare two designs for a similar problem: transport fares.' },
      { type: 'code', v: { post: 'System.out.println(new Trip("bus", 10).fare() + " " + new Trip("taxi", 10).fare())', out: '1.5 9.0' }, code: J`class Trip {                               // design A: a type code
    private final String kind;
    private final int km;

    Trip(String kind, int km) {
        this.kind = kind;
        this.km = km;
    }

    double fare() {
        if (this.kind.equals("bus")) {
            return 1.5;
        } else if (this.kind.equals("taxi")) {
            return 4.0 + 0.5 * this.km;
        } else {
            return 0;                       // and a typo such as "Taxi" is free
        }
    }
}` },
      { type: 'code', v: { post: 'System.out.println(total(List.of(new Bus(), new Taxi(10), new Bus())))', out: '12.0' }, code: J`interface Trip {                           // design B: polymorphism
    double fare();
}

class Bus implements Trip {
    @Override
    public double fare() {
        return 1.5;
    }
}

class Taxi implements Trip {
    private final int km;

    Taxi(int km) {
        this.km = km;
    }

    @Override
    public double fare() {
        return 4.0 + 0.5 * this.km;
    }
}

double total(List<Trip> trips) {
    return trips.stream().mapToDouble(t -> t.fare()).sum();
}` },
      { type: 'p', html: 'To add a train in design A you must open and edit fare(), and every other method with the same if-chain (description, duration, …). In design B you add one new class, and total never changes. Notice also that Bus has no pointless km field, and that a misspelt kind is impossible.' },
      { type: 'note', kind: 'warn', html: 'Testing the kind of an object in order to decide what to do, whether with a String, a number or <g>instanceof</g>, is a sign that polymorphism is missing. In the course\'s project this is penalised as "implicit type checking". The cure is always the same: put the differing behaviour into a method, and let each class override it.' },
      { type: 'exercise', id: 'd14v2-e3', level: 3, kind: 'Modification', concept: 'poly', v: { post: 'System.out.println(process(List.of(new Cash(), new Card("4417"), new PayNow("9123")), 5));', out: '[$5 cash, $5 on card 4417, $5 to 9123]' }, title: 'Remove the type code', prompt: 'Redesign this with an interface so that adding a payment method needs no change to existing code. Keep the same output.', code: J`String pay(String method, String detail, int amount) {
    if (method.equals("cash")) {
        return "$" + amount + " cash";
    } else if (method.equals("card")) {
        return "$" + amount + " on card " + detail;
    } else {
        return "$" + amount + " to " + detail;      // PayNow
    }
}
// process(...) should turn a list of payment methods and an amount into a list of these Strings`, hints: ['One interface, one method that takes the amount.', 'Cash has no detail, so its class has no such field.', 'process is a stream with map and toList.'], solution: J`interface Payment {
    String pay(int amount);
}

class Cash implements Payment {
    @Override
    public String pay(int amount) {
        return "$" + amount + " cash";
    }
}

class Card implements Payment {
    private final String number;

    Card(String number) {
        this.number = number;
    }

    @Override
    public String pay(int amount) {
        return "$" + amount + " on card " + this.number;
    }
}

class PayNow implements Payment {
    private final String phone;

    PayNow(String phone) {
        this.phone = phone;
    }

    @Override
    public String pay(int amount) {
        return "$" + amount + " to " + this.phone;
    }
}

List<String> process(List<Payment> methods, int amount) {
    return methods.stream().map(m -> m.pay(amount)).toList();
}` }
    ] },

    { title: 'Practice set', mins: 50, stages: ['Independent practice'], blocks: [
      { type: 'predict', id: 'd14v2-p2', concept: 'poly', rows: 4, q: 'What is printed?', code: J`interface Animal { String noise(); }
class Dog implements Animal {
    @Override
    public String noise() { return "woof"; }
}
class Puppy extends Dog {
    @Override
    public String noise() { return "yip " + super.noise(); }
}
class Cat implements Animal {
    @Override
    public String noise() { return "meow"; }
}
List<Animal> zoo = List.of(new Dog(), new Puppy(), new Cat());
zoo.stream().map(a -> a.noise()).forEach(s -> System.out.println(s));`, answer: 'woof\nyip woof\nmeow', explain: 'Puppy is a Dog, and Dog is an Animal, so Puppy is an Animal too. a has compile-time type Animal in every case; the runtime type picks the version.' },
      { type: 'exercise', id: 'd14v2-e4', level: 2, kind: 'Debugging', concept: 'abstract', v: { post: 'Drawable d = new Star(3); System.out.println(d.draw() + " " + new Star(2).draw());', out: '*** **' }, title: 'Four errors and a design fault', prompt: 'Find the four compile errors and the one design fault, and fix them.', code: J`interface Drawable {
    private String draw();
}

class Star extends Drawable {
    int size;

    Star(int size) {
        this.size = size;
    }

    String draw() {
        return "*".repeat(this.size);
    }
}

Drawable d = new Drawable(3);`, hints: ['Can a promise to clients be private?', 'Which keyword connects a class to an interface?', 'What access must draw have?', 'What does the last line try to create?'], solution: J`interface Drawable {
    String draw();                      // 1. interface methods are public
}

class Star implements Drawable {        // 2. implements, not extends
    private final int size;             // design: private final

    Star(int size) {
        this.size = size;
    }

    @Override
    public String draw() {              // 3. must be public
        return "*".repeat(this.size);
    }
}

// 4. new Drawable(3) is impossible: write  Drawable d = new Star(3);`, explain: 'The missing public on draw is only reported once the other errors are fixed: compilers often reveal errors in layers. <code>"*".repeat(3)</code> is a String method giving "***".' },
      { type: 'exercise', id: 'd14v2-e5', level: 3, kind: 'Implementation', concept: 'poly', v: { post: J`Expr e = new Add(new Num(2), new Mul(new Num(3), new Num(4)));
System.out.println(e + " = " + e.eval());
System.out.println(new Mul(e, e) + " = " + new Mul(e, e).eval());`, out: '(2 + (3 * 4)) = 14\n((2 + (3 * 4)) * (2 + (3 * 4))) = 196' }, title: 'Arithmetic expressions', prompt: 'Design an interface <code>Expr</code> with <code>int eval()</code>, and classes <code>Num</code> (a number), <code>Add</code> and <code>Mul</code> (each with a left and a right Expr). <code>new Add(new Num(2), new Mul(new Num(3), new Num(4)))</code> displays as <code>(2 + (3 * 4))</code> and evaluates to 14. No if statements.', hints: ['The fields of Add have type Expr, so they can be numbers or other expressions.', 'Add.eval() asks its two sides to evaluate themselves.'], solution: J`interface Expr {
    int eval();
}

class Num implements Expr {
    private final int value;

    Num(int value) {
        this.value = value;
    }

    @Override
    public int eval() {
        return this.value;
    }

    @Override
    public String toString() {
        return "" + this.value;
    }
}

class Add implements Expr {
    private final Expr left;
    private final Expr right;

    Add(Expr left, Expr right) {
        this.left = left;
        this.right = right;
    }

    @Override
    public int eval() {
        return this.left.eval() + this.right.eval();
    }

    @Override
    public String toString() {
        return "(" + this.left + " + " + this.right + ")";
    }
}

class Mul implements Expr {
    private final Expr left;
    private final Expr right;

    Mul(Expr left, Expr right) {
        this.left = left;
        this.right = right;
    }

    @Override
    public int eval() {
        return this.left.eval() * this.right.eval();
    }

    @Override
    public String toString() {
        return "(" + this.left + " * " + this.right + ")";
    }
}`, explain: 'This is recursion (Day 5) without a visible base case test: Num.eval is the base case, and polymorphism chooses it. Add and Mul repeat some code; tomorrow\'s abstract class is the tool for removing that.' },
      { type: 'exercise', id: 'd14v2-e6', level: 4, kind: 'Exam transfer', concept: 'poly', v: { post: 'Event e = new Arrive(1, 0.5); System.out.println(e); System.out.println(e.next()); System.out.println(e.next().next()); System.out.println(e.next().next().next());', out: '0.5 customer 1 arrives\n0.5 customer 1 served\n1.5 customer 1 done\n1.5 customer 1 done' }, title: 'Events that know what comes next', prompt: 'In the style of the course\'s project: an <code>Event</code> can produce the event that follows it, <code>Event next()</code>. Arrive leads to Serve at the same time; Serve leads to Done 1.0 later; Done leads to itself. Write the interface and three classes so that, from <code>Event e = new Arrive(1, 0.5)</code>, repeated next() calls display<pre>0.5 customer 1 arrives\n0.5 customer 1 served\n1.5 customer 1 done\n1.5 customer 1 done</pre>No if, no instanceof.', hints: ['Each class holds an id and a time.', 'Each next() just builds the next object. "Which kind am I?" is answered by which class the code is in.'], solution: J`interface Event {
    Event next();
}

class Arrive implements Event {
    private final int id;
    private final double time;

    Arrive(int id, double time) {
        this.id = id;
        this.time = time;
    }

    @Override
    public Event next() {
        return new Serve(this.id, this.time);
    }

    @Override
    public String toString() {
        return this.time + " customer " + this.id + " arrives";
    }
}

class Serve implements Event {
    private static final double SERVICE_TIME = 1.0;
    private final int id;
    private final double time;

    Serve(int id, double time) {
        this.id = id;
        this.time = time;
    }

    @Override
    public Event next() {
        return new Done(this.id, this.time + SERVICE_TIME);
    }

    @Override
    public String toString() {
        return this.time + " customer " + this.id + " served";
    }
}

class Done implements Event {
    private final int id;
    private final double time;

    Done(int id, double time) {
        this.id = id;
        this.time = time;
    }

    @Override
    public Event next() {
        return this;
    }

    @Override
    public String toString() {
        return this.time + " customer " + this.id + " done";
    }
}`, explain: 'A loop driving this would be <code>Stream.iterate(e, x -&gt; x.next())</code>. The three classes share their fields; that repetition is the motivation for tomorrow\'s abstract classes.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> "Does this line compile?" and "what does it print?" questions both rest on today\'s two-type distinction. 2223S2 Q3 asks for an abstract Command type with several implementations, which is today\'s design skill (Day 18 and 19 return to it). And most of the marks in the individual project depend on replacing if-chains with polymorphic methods.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'An interface is a type made of promises: public method headers, no data, no bodies (in CS2030).',
        'A class implements any number of interfaces, must provide every method, and must make them public.',
        'Compile-time type decides <b>what you may call</b>. Runtime type decides <b>what runs</b>.',
        'Program to the interface: parameters and fields should have the most general type that offers what you need.',
        'Prefer small interfaces. Prefer a new class to a new else-if.'
      ] },
      { type: 'mcq', id: 'd14v2-m2', concept: 'abstract', v: { code: 'interface I { void a(); void b(); }\nabstract class X implements I { public void a() {} }\nclass Y implements I { public void a() {} }', err: 'Y is not abstract and does not override abstract method b()' }, q: '<code>interface I { void a(); void b(); }</code> and <code>class Y implements I { public void a() { } }</code>. Result?', options: ['Compiles; b does nothing', 'Compile error: Y does not provide b()', 'Runtime error when b is called', 'Compiles, but Y cannot be instantiated'], answer: 1, explain: 'The contract must be kept in full, unless the class is itself declared abstract (Day 15).' },
      { type: 'mcq', id: 'd14v2-m3', concept: 'poly', q: 'Which parameter type makes a method that prints areas most reusable?', options: ['<code>Circle</code>', '<code>Object</code>', '<code>Shape</code>', '<code>Rectangle</code>'], answer: 2, explain: 'Object is more general still, but it has no getArea, so the body would not compile. Choose the most general type that still offers what you need.' },
      { type: 'mcq', id: 'd14v2-m4', concept: 'poly', v: { code: 'interface A { } interface B extends A { } class C implements B { }\nA a = new C(); System.out.println(a instanceof B);', out: 'true' }, q: 'Interfaces may extend interfaces. Given <code>interface B extends A</code> and <code>class C implements B</code>, which does <b>not</b> compile?', options: ['<code>A a = new C();</code>', '<code>B b = new C();</code>', '<code>A x = new C(); B y = x;</code>', '<code>C c = new C(); A z = c;</code>'], answer: 2, explain: 'x has compile-time type A, and not every A is a B.' },
      { type: 'checklist', id: 'd14v2-mastery', title: 'Mastery checkpoint', items: ['I can state what each of the two types decides, without looking', 'All six parts of Recitation 3 Q1 answered with reasons', 'I replaced an if-chain with an interface and classes', 'I know the three standard interface errors on sight'] },
      { type: 'p', html: 'Next: <a href="#/day/15">Day 15: static and dynamic binding, equals and abstract classes</a>.' }
    ] }
  ]
}); })();
