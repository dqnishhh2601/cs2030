(() => { const J = String.raw;
const STU = J`class Student {
    private final int id;
    private final double arrival;

    Student(int id, double arrival) {
        this.id = id;
        this.arrival = arrival;
    }

    boolean arrivesAfter(double time) {
        return this.arrival >= time;
    }

    double finishTime(double duration) {
        return this.arrival + duration;
    }

    @Override
    public String toString() {
        return "student " + this.id;
    }
}`;
const MAC = J`class Machine {
    private static final double WASH_TIME = 1.0;
    private final int id;
    private final double freeFrom;

    Machine(int id) {
        this(id, 0.0);
    }

    private Machine(int id, double freeFrom) {
        this.id = id;
        this.freeFrom = freeFrom;
    }

    boolean canTake(Student s) {
        return s.arrivesAfter(this.freeFrom);
    }

    Machine use(Student s) {
        return new Machine(this.id, s.finishTime(WASH_TIME));
    }

    boolean isSame(Machine other) {
        return this.id == other.id;
    }

    @Override
    public String toString() {
        return "machine " + this.id;
    }
}`;
const ROOM = J`class Room {
    private final List<Machine> machines;

    Room(int n) {
        this(IntStream.rangeClosed(1, n)
            .mapToObj(i -> new Machine(i))
            .toList());
    }

    private Room(List<Machine> machines) {
        this.machines = machines;
    }

    Optional<Machine> findMachine(Student s) {
        return this.machines.stream()
            .filter(m -> m.canTake(s))
            .findFirst();
    }

    Room update(Machine updated) {
        return new Room(this.machines.stream()
            .map(m -> m.isSame(updated) ? updated : m)
            .toList());
    }
}`;
const STATE = J`class State {
    private final Room room;
    private final List<Student> arrivals;
    private final int next;
    private final String message;

    State(Room room, List<Student> arrivals) {
        this(room, arrivals, 0, "start");
    }

    private State(Room room, List<Student> arrivals, int next, String message) {
        this.room = room;
        this.arrivals = arrivals;
        this.next = next;
        this.message = message;
    }

    State advance() {
        Student s = this.arrivals.get(this.next);
        Optional<Machine> found = this.room.findMachine(s);
        return new State(
            found.map(m -> this.room.update(m.use(s))).orElse(this.room),
            this.arrivals,
            this.next + 1,
            found.map(m -> s + " uses " + m).orElse(s + " gives up"));
    }

    @Override
    public String toString() {
        return this.message;
    }
}`;
registerLesson(13, {
  lib: { stu: STU, mac: MAC, room: ROOM, state: STATE },
  sections: [
    { title: 'How to use today', mins: 10, stages: ['Consolidation'], blocks: [
      { type: 'p', html: 'You have finished the material of Lectures 1 to 3: classes, immutability, streams, encapsulation and inheritance. Today has three parts.' },
      { type: 'list', ordered: true, items: [
        '<b>Checkpoint 2 (60 min, closed book):</b> 18 questions in section 2. No notes, no JShell. Pass mark 13 of 18.',
        '<b>Repair (30–60 min):</b> section 3 sends you to the exact section to redo for each miss.',
        '<b>A design project (120 min):</b> a small simulation built from immutable classes and streams. This is the shape of the course\'s individual project (15%) and practical assessments (35% together).'
      ] },
      { type: 'note', kind: 'tip', html: 'Your Lab 2 is a shop with servers and customers. The project here uses the same techniques on a different problem, a laundry room, so that you learn the method now and can do the graded lab yourself when it comes.' }
    ] },

    { title: 'Checkpoint 2 (closed book)', mins: 60, stages: ['Independent practice', 'Exam application'], blocks: [
      { type: 'predict', id: 'd13v2-q1', concept: 'refs', q: '1. What is printed?', code: J`class Box {
    int v;
    Box(int v) { this.v = v; }
}
Box a = new Box(1);
Box b = a;
Box c = new Box(1);
b.v = 5;
System.out.println(a.v + " " + c.v + " " + (a == b) + " " + (a == c));`, answer: '5 1 true false', explain: 'a and b hold the same arrow; c points at a separate object.' },
      { type: 'mcq', id: 'd13v2-q2', concept: 'classes', q: '2. A constructor <code>Counter(int n) { n = n; }</code> for a class with <code>private final int n</code>:', v: { code: 'class Counter { private final int n; Counter(int n) { n = n; } }', err: 'variable n not initialized in the default constructor|might not have been'.split('|')[1] }, options: ['Works', 'Compiles, but n is always 0', 'Does not compile: the final field might not have been initialised', 'Throws an exception'], answer: 2, explain: 'n = n assigns the parameter to itself. The field is final and never set, and the compiler notices. (Were the field not final, it would silently stay 0.)' },
      { type: 'mcq', id: 'd13v2-q3', concept: 'classes', q: '3. For <code>record R(int a) {}</code>, which is false?', options: ['<code>new R(1).equals(new R(1))</code> is true', '<code>new R(1) == new R(1)</code> is false', '<code>new R(1).a()</code> is 1', '<code>r.a = 2</code> changes r'], answer: 3, explain: 'Record fields are final.' },
      { type: 'predict', id: 'd13v2-q4', concept: 'classes', q: '4. Temp is immutable; <code>up()</code> returns a new Temp one degree higher. What is printed?', v: { pre: 'class Temp { private final int d; Temp(int d) { this.d = d; } Temp up() { return new Temp(d + 1); } public String toString() { return d + "C"; } }' }, code: J`Temp t = new Temp(20);
t.up();
Temp u = t.up().up();
System.out.println(t + " " + u);`, answer: '20C 22C', explain: 'Line 2 throws its result away; t never changes.' },
      { type: 'predict', id: 'd13v2-q5', concept: 'streams', v: { expr: true }, q: '5. Value of:', code: 'IntStream.range(1, 6).filter(x -> x % 2 == 1).map(x -> x * x).sum()', answer: '35', explain: '1 3 5 → 1 9 25 → 35. (6 is excluded.)' },
      { type: 'mcq', id: 'd13v2-q6', concept: 'lambda', q: '6. Which lambda could be given to an IntStream\'s <code>filter</code>?', options: ['<code>x -&gt; x * 2</code>', '<code>(x, y) -&gt; x &gt; y</code>', '<code>x -&gt; { x &gt; 2; }</code>', '<code>x -&gt; { return x &gt; 2; }</code>'], answer: 3, explain: 'One int in, a boolean out; with braces, return is required.' },
      { type: 'predict', id: 'd13v2-q7', concept: 'reduce', v: { expr: true }, q: '7. Value of:', code: 'Stream.of("a", "b", "c").reduce("", (x, y) -> y + x)', answer: '"cba"', accept: ['cba'], explain: '"" → "a" → "ba" → "cba": each new element goes in front.' },
      { type: 'predict', id: 'd13v2-q8', concept: 'streams', v: { expr: true }, q: '8. Value of:', code: 'IntStream.rangeClosed(1, 3).flatMap(x -> IntStream.rangeClosed(x, 3)).count()', answer: '6', explain: '{1 2 3}, {2 3}, {3}: six elements after flattening.' },
      { type: 'predict', id: 'd13v2-q9', concept: 'lazy', rows: 4, q: '9. What is printed?', code: J`int r = IntStream.iterate(1, x -> x + 1)
    .map(x -> { System.out.println("m" + x); return x * 3; })
    .filter(x -> x % 2 == 0)
    .findFirst().orElse(0);
System.out.println(r);`, answer: 'm1\nm2\n6', explain: '1 → 3 is odd and dropped; 2 → 6 passes, and findFirst stops the infinite stream.' },
      { type: 'mcq', id: 'd13v2-q10', concept: 'streams', q: '10. <code>IntStream.of(1, 2).map(i -&gt; "x" + i)</code> fails because:', v: { code: 'IntStream.of(1, 2).map(i -> "x" + i)', err: 'String cannot be converted to int' }, options: ['i is not declared', 'IntStream\'s map must return an int; use mapToObj', 'Strings cannot be joined to ints', 'There is no terminal operation'], answer: 1, explain: 'A missing terminal operation is never a compile error.' },
      { type: 'mcq', id: 'd13v2-q11', concept: 'design', q: '11. Inside class Point, <code>distanceTo(Point q)</code> reads <code>q.x</code>, and x is private. This is:', options: ['A compile error', 'Legal: private restricts by class, not by object', 'Legal only if q is this', 'Legal only if x is final'], answer: 1, explain: 'The code is on the implementer\'s side of the barrier.' },
      { type: 'mcq', id: 'd13v2-q12', concept: 'design', q: '12. Which client line best follows Tell-Don\'t-Ask?', options: ['<code>if (door.getState().equals("open")) door = new Door("shut")</code>', '<code>door = door.close()</code>', '<code>door.state = "shut"</code>', '<code>String s = door.getState()</code>, then print a warning if it is open'], answer: 1, explain: 'The door decides what closing means.' },
      { type: 'mcq', id: 'd13v2-q13', concept: 'design', q: '13. Team has a List of Players. Which method creates a cyclic dependency?', options: ['<code>Team.add(Player p)</code>', '<code>Player.isFasterThan(Player p)</code>', '<code>Player.join(Team t)</code>', '<code>Team.fastest()</code> returning a Player'], answer: 2, explain: 'Team already depends on Player. Mentioning Team inside Player closes the loop.' },
      { type: 'mcq', id: 'd13v2-q14', concept: 'refs', q: '14. A static method cannot:', options: ['be called without an object', 'return an object of its own class', 'use <code>this</code>', 'call a private constructor of its class'], answer: 2, explain: 'No object is involved in the call, so there is no this.' },
      { type: 'predict', id: 'd13v2-q15', concept: 'inherit', rows: 2, q: '15. What is printed?', code: J`class P {
    P() { System.out.print("P "); }
    P(int x) { System.out.print("P" + x + " "); }
}
class Q extends P {
    Q() { this(3); System.out.print("Q "); }
    Q(int x) { super(x + 1); System.out.print("Q" + x + " "); }
}
new Q();`, answer: 'P4 Q3 Q', explain: 'Q() → Q(3) → P(4) prints P4, then Q3, then Q. P() is never used.' },
      { type: 'mcq', id: 'd13v2-q16', concept: 'inherit', q: '16. Cat extends Animal, and only Cat has <code>purr()</code>. <code>Animal a = new Cat(); a.purr();</code>', v: { code: 'class Animal {} class Cat extends Animal { void purr() {} }\nAnimal a = new Cat(); a.purr();', err: 'cannot find symbol' }, options: ['Purrs', 'Compile error at the first statement', 'Compile error at the second statement', 'Runtime error'], answer: 2, explain: 'Storing a Cat in an Animal variable is fine. Calling purr is not: the declared type Animal has no such method.' },
      { type: 'mcq', id: 'd13v2-q17', concept: 'inherit', q: '17. A has <code>void f(Object o)</code>. B extends A and declares <code>void f(String s)</code>. B\'s f:', options: ['overrides A\'s f', 'overloads f; B has both versions', 'is a compile error', 'hides A\'s f completely'], answer: 1, explain: 'Different parameter types mean a different signature, so both exist in B.' },
      { type: 'predict', id: 'd13v2-q18', concept: 'inherit', q: '18. What is printed?', code: J`class A {
    int f() { return 1; }
    int g() { return this.f() * 10; }
}
class B extends A {
    @Override
    int f() { return 2; }
    int h() { return this.g() + super.f(); }
}
System.out.println(new B().h());`, answer: '21', explain: 'g is inherited; inside it, this is a B, so f() is 2 and g() is 20. super.f() is A\'s version, 1.' }
    ] },

    { title: 'Repair map', mins: 15, stages: ['Consolidation'], blocks: [
      { type: 'table', head: ['Questions', 'Concept', 'Redo'], rows: [
        ['1', 'References and aliasing', '<a href="#/day/7?s=3">Day 7 §3</a>'],
        ['2–4', 'Constructors, records, immutability', '<a href="#/day/8?s=2">Day 8 §2</a>, <a href="#/day/8?s=5">§5</a>'],
        ['5–7', 'Pipelines, lambdas, reduce', '<a href="#/day/9?s=3">Day 9 §3</a>, <a href="#/day/9?s=4">§4</a>'],
        ['8–10', 'flatMap, laziness, stream families', '<a href="#/day/10?s=1">Day 10 §1</a>, <a href="#/day/10?s=2">§2</a>, <a href="#/day/10?s=3">§3</a>'],
        ['11–14', 'Encapsulation and design', '<a href="#/day/11?s=2">Day 11 §2</a>, <a href="#/day/11?s=3">§3</a>, <a href="#/day/11?s=4">§4</a>, <a href="#/day/11?s=5">§5</a>'],
        ['15–18', 'Inheritance, overloading, overriding', '<a href="#/day/12?s=2">Day 12 §2</a>, <a href="#/day/12?s=3">§3</a>, <a href="#/day/12?s=5">§5</a>, <a href="#/day/12?s=6">§6</a>']
      ] },
      { type: 'p', html: 'Below 13 of 18? Repair before the project. The project uses all six topics together, and a weak one will make it feel much harder than it is.' }
    ] },

    { title: 'Project part 1: from a story to a design', mins: 30, stages: ['Worked examples'], blocks: [
      { type: 'p', html: '<b>The story.</b> A hall laundry room has some machines, numbered from 1. Students arrive one at a time, in order of time. An arriving student takes the lowest-numbered machine that is free at that moment, and a wash takes 1.0 hour. If no machine is free, the student gives up and leaves. Print what happens to each student.' },
      { type: 'code', lang: 'text', code: 'two machines; arrivals 0.5, 0.6, 0.7, 1.6\n\nstart\nstudent 1 uses machine 1      (busy until 1.5)\nstudent 2 uses machine 2      (busy until 1.6)\nstudent 3 gives up\nstudent 4 uses machine 1      (free since 1.5)', caption: 'Expected output (the notes in brackets are for you, not printed)' },
      { type: 'steps', title: 'Design before code', intro: 'Do each step on paper before revealing it. This process works for any "write several classes" question.', steps: [
        { html: '<b>Nouns become classes.</b> Student, machine, room. Something must also represent "where the simulation has got to": call it State.' },
        { html: '<b>What does each one know?</b> (fields)<br>Student: id, arrival time.<br>Machine: id, the time from which it is free.<br>Room: a list of machines.<br>State: the room, the list of arrivals, whose turn is next, and the message to print.' },
        { html: '<b>What is each one asked to do?</b> (methods; tell, don\'t ask)<br>Machine: can you take this student? Take this student (returns a changed machine).<br>Room: find a machine for this student, if any. Replace a machine by its updated version.<br>State: advance by one student.' },
        { html: '<b>"If any" is a signal.</b> findMachine may fail, so it returns <code>Optional&lt;Machine&gt;</code> (Day 10), not null and not −1.' },
        { html: '<b>Dependencies.</b> State → Room → Machine → Student. No arrow comes back, so there is no cycle, and we can build and test from the right: Student, Machine, Room, State.' },
        { html: '<b>Where does change happen?</b> Nowhere. "The machine becomes busy" means "make a new Machine with a later free time, make a new Room containing it, make a new State holding that Room".' }
      ] },
      { type: 'diagram', svg: '<svg viewBox="0 0 320 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="State depends on Room, Room on Machine, Machine on Student"><defs><marker id="d13a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><g font-size="13"><rect class="box" x="70" y="6" width="180" height="42" rx="9"/><text x="160" y="24" text-anchor="middle" font-weight="700">State</text><text x="160" y="40" text-anchor="middle" font-size="11">advance()</text><rect class="box" x="70" y="72" width="180" height="42" rx="9"/><text x="160" y="90" text-anchor="middle" font-weight="700">Room</text><text x="160" y="106" text-anchor="middle" font-size="11">findMachine(s), update(m)</text><rect class="box" x="70" y="138" width="180" height="42" rx="9"/><text x="160" y="156" text-anchor="middle" font-weight="700">Machine</text><text x="160" y="172" text-anchor="middle" font-size="11">canTake(s), use(s), isSame(m)</text><rect class="box" x="70" y="204" width="180" height="42" rx="9"/><text x="160" y="222" text-anchor="middle" font-weight="700">Student</text><text x="160" y="238" text-anchor="middle" font-size="11">arrivesAfter(t), finishTime(d)</text></g><path class="arrow" d="M160 48V70" marker-end="url(#d13a)"/><path class="arrow" d="M160 114V136" marker-end="url(#d13a)"/><path class="arrow" d="M160 180V202" marker-end="url(#d13a)"/></svg>', caption: 'Build from the bottom up, testing each class before starting the next.' }
    ] },

    { title: 'Project part 2: build it bottom-up', mins: 75, stages: ['Guided practice', 'Execution walkthrough'], blocks: [
      { type: 'p', html: 'For each class: read the specification, write it yourself, run the test lines in JShell, and only then open the solution. Do not go on until the test passes.' },
      { type: 'exercise', id: 'd13v2-p1', level: 2, kind: 'Implementation', concept: 'design', v: { post: 'Student s = new Student(1, 0.5); System.out.println(s + " " + s.arrivesAfter(0.0) + " " + s.arrivesAfter(0.6) + " " + s.finishTime(1.0));', out: 'student 1 true false 1.5' }, title: 'Step 1: Student', prompt: 'Fields id and arrival. <code>arrivesAfter(double time)</code>: true if the student arrives at that time or later. <code>finishTime(double duration)</code>: when something started on arrival would end. Displays as <code>student 1</code>.<pre>new Student(1, 0.5).arrivesAfter(0.6)   // false\nnew Student(1, 0.5).finishTime(1.0)     // 1.5</pre>', hints: ['Why not a getArrival()? Because then Machine would do Student\'s comparisons and sums.'], solution: STU },
      { type: 'exercise', id: 'd13v2-p2', level: 2, kind: 'Implementation', concept: 'design', v: { use: ['stu'], post: 'Machine m = new Machine(1); Machine n = m.use(new Student(1, 0.5)); System.out.println(m.canTake(new Student(2, 0.6)) + " " + n.canTake(new Student(2, 0.6)) + " " + n.canTake(new Student(4, 1.6)) + " " + n.isSame(m) + " " + n);', out: 'true false true true machine 1' }, title: 'Step 2: Machine', prompt: 'A new Machine is free from 0.0. <code>canTake(Student)</code>; <code>use(Student)</code> returns the machine as it will be afterwards (busy until the wash ends); <code>isSame(Machine)</code> compares ids. The wash time is a named constant.<pre>Machine m = new Machine(1);\nMachine n = m.use(new Student(1, 0.5));\nn.canTake(new Student(2, 0.6))          // false\nn.canTake(new Student(4, 1.6))          // true\nm.canTake(new Student(2, 0.6))          // true: m has not changed</pre>', hints: ['Public constructor Machine(int id) delegates to a private one with the free time.', 'canTake is one line: ask the student whether it arrives after I am free.', 'Why isSame? After use(), the machine is a different object, so == cannot recognise it.'], solution: MAC },
      { type: 'exercise', id: 'd13v2-p3', level: 3, kind: 'Implementation', concept: 'design', v: { use: ['stu', 'mac'], post: J`Room r = new Room(2); Student a = new Student(1, 0.5);
Machine m = r.findMachine(a).orElse(new Machine(99));
Room r2 = r.update(m.use(a));
System.out.println(r.findMachine(a) + " " + r2.findMachine(new Student(2, 0.6)) + " " + new Room(0).findMachine(a));`, out: 'Optional[machine 1] Optional[machine 2] Optional.empty' }, title: 'Step 3: Room', prompt: '<code>new Room(2)</code> has machines 1 and 2. <code>findMachine(Student)</code> returns the first that can take the student, as an Optional. <code>update(Machine)</code> returns a room in which the machine with that id has been replaced.<pre>Room r = new Room(2);\nr.findMachine(new Student(1, 0.5))      // Optional[machine 1]\nnew Room(0).findMachine(new Student(1, 0.5))   // Optional.empty</pre>', hints: ['Create the machines with a stream: which operation turns ints into objects?', 'findMachine: filter then findFirst.', 'update: map each machine to itself, or to the updated one if it is the same machine. The ternary operator is handy.'], solution: ROOM, explain: 'In update, map keeps the length and the order of the list and swaps exactly one element. Compare with City on Day 11, where filter-then-add was right because the route might not exist yet.' },
      { type: 'exercise', id: 'd13v2-p4', level: 4, kind: 'Implementation', concept: 'design', v: { use: ['stu', 'mac', 'room'], post: 'State s = new State(new Room(1), List.of(new Student(1, 0.5), new Student(2, 0.6))); System.out.println(s + " | " + s.advance() + " | " + s.advance().advance() + " | " + s);', out: 'start | student 1 uses machine 1 | student 2 gives up | start' }, title: 'Step 4: State', prompt: 'A State holds the room, the arrivals (List&lt;Student&gt;), the index of the next student, and a message. <code>new State(room, arrivals)</code> displays as <code>start</code>. <code>advance()</code> returns the state after the next student has been dealt with. <b>Do not use if, isPresent or get.</b><pre>s.advance()               // student 1 uses machine 1\ns.advance().advance()     // student 2 gives up   (with one machine)</pre>', hints: ['Get the student, then <code>Optional&lt;Machine&gt; found = room.findMachine(s)</code>.', 'Message: <code>found.map(m -&gt; …uses…).orElse(…gives up…)</code>.', 'New room: if a machine was found, the room updated with it after use; otherwise the same room. That is another map/orElse on <code>found</code>.'], solution: STATE, explain: 'found is used twice, which is fine: an Optional is an immutable value, not a stream. Each of the two questions, "what is the new room?" and "what is the message?", has an answer when a machine is found and a default when not. That is exactly what map(…).orElse(…) expresses, and why no if is needed.' },
      { type: 'steps', title: 'Step 5: run the whole simulation', steps: [
        { html: 'Each state produces the next, starting from an initial one. That is <code>Stream.iterate(seed, s -&gt; s.advance())</code>: Day 10\'s "put the whole state in the element".' },
        { html: 'With n students there are n + 1 states, counting the start. So limit(n + 1):', v: { use: ['stu', 'mac', 'room', 'state'], post: 'run(2, 0.5, 0.6, 0.7, 1.6)', out: 'start\nstudent 1 uses machine 1\nstudent 2 uses machine 2\nstudent 3 gives up\nstudent 4 uses machine 1' }, code: J`void run(int machines, double... times) {
    List<Student> arrivals = IntStream.range(0, times.length)
        .mapToObj(i -> new Student(i + 1, times[i]))
        .toList();
    Stream.iterate(new State(new Room(machines), arrivals), s -> s.advance())
        .limit(arrivals.size() + 1)
        .forEach(s -> System.out.println(s));
}` },
        { html: '<code>double... times</code> means "any number of doubles", so you can call <code>run(2, 0.5, 0.6, 0.7, 1.6)</code>. Inside the method, times is an array: <code>times.length</code> and <code>times[i]</code> instead of size() and get(i). You will rarely need arrays in CS2030.' },
        { html: '<b>Printing happens in exactly one place</b>, the final forEach. Student, Machine, Room and State are all free of side effects. Markers look for this.' },
        { html: '<b>Why not limit(n + 2)?</b> advance() would ask for a student that does not exist, and get(...) would throw. iterate computes the next element only when one is requested, so with the right limit it never happens.' }
      ] },
      { type: 'trace', title: 'Which objects are new at each step?', v: false, code: J`State s0 = new State(new Room(1), List.of(new Student(1, 0.5), new Student(2, 0.6)));
State s1 = s0.advance();
State s2 = s1.advance();`, steps: [
        { line: 1, note: 'One room holding one machine, free from 0.0.', vars: [['s0', '→ S0']], heap: [['S0', 'room → R0, next 0, "start"'], ['R0', 'machines [M0]'], ['M0', 'machine 1, free from 0.0']] },
        { line: 2, note: 'Student 1 arrives at 0.5; M0 is free. A new machine M1 is made (free from 1.5), a new room R1 holding it, and a new state S1. Nothing old has changed.', vars: [['s0', '→ S0'], ['s1', '→ S1']], heap: [['S0', 'room → R0, next 0, "start"'], ['S1', 'room → R1, next 1, "student 1 uses machine 1"'], ['R0', 'machines [M0]'], ['R1', 'machines [M1]'], ['M0', 'machine 1, free from 0.0'], ['M1', 'machine 1, free from 1.5']] },
        { line: 3, note: 'Student 2 arrives at 0.6; M1 is busy. The Optional is empty, so orElse supplies the <i>same</i> room R1. Only the state is new.', vars: [['s0', '→ S0'], ['s1', '→ S1'], ['s2', '→ S2']], heap: [['S1', 'room → R1, next 1'], ['S2', 'room → R1, next 2, "student 2 gives up"'], ['R1', 'machines [M1]'], ['M1', 'machine 1, free from 1.5']] }
      ] }
    ] },

    { title: 'Project part 3: change requests', mins: 45, stages: ['Independent practice'], blocks: [
      { type: 'p', html: 'A design proves itself when the requirements change. For each request, first say <b>which classes must change</b>, then do it. A good design touches one or two.' },
      { type: 'exercise', id: 'd13v2-c1', level: 3, kind: 'Modification', concept: 'design', v: { use: ['stu', 'mac', 'room'], post: 'System.out.println(Stream.iterate(new State(new Room(1), List.of(new Student(1, 0.5), new Student(2, 0.6), new Student(3, 1.5))), s -> s.advance()).limit(4).reduce((a, b) -> b).map(s -> s.summary()).orElse(""));', out: '2 washed, 1 gave up' }, title: 'Change 1: a summary', prompt: 'After the run, print <code>2 washed, 1 gave up</code>. Add <code>String summary()</code> to State.', hints: ['Which class knows whether each student succeeded? Give it one more field.', 'Count the washes. The number who gave up is next − washed.', 'found.map(m -&gt; 1).orElse(0) turns "found or not" into a number to add.'], solution: J`class State {
    private final Room room;
    private final List<Student> arrivals;
    private final int next;
    private final int washed;
    private final String message;

    State(Room room, List<Student> arrivals) {
        this(room, arrivals, 0, 0, "start");
    }

    private State(Room room, List<Student> arrivals, int next, int washed, String message) {
        this.room = room;
        this.arrivals = arrivals;
        this.next = next;
        this.washed = washed;
        this.message = message;
    }

    State advance() {
        Student s = this.arrivals.get(this.next);
        Optional<Machine> found = this.room.findMachine(s);
        return new State(
            found.map(m -> this.room.update(m.use(s))).orElse(this.room),
            this.arrivals,
            this.next + 1,
            this.washed + found.map(m -> 1).orElse(0),
            found.map(m -> s + " uses " + m).orElse(s + " gives up"));
    }

    String summary() {
        return this.washed + " washed, " + (this.next - this.washed) + " gave up";
    }

    @Override
    public String toString() {
        return this.message;
    }
}`, explain: 'Only State changed. To get the last state of a stream, the one-argument reduce((a, b) -&gt; b) keeps the later of each pair.' },
      { type: 'exercise', id: 'd13v2-c2', level: 4, kind: 'Modification', concept: 'inherit', v: { use: ['stu'], post: J`Machine q = new QuickMachine(2); Machine n = q.use(new Student(1, 1.0));
System.out.println(n + " " + n.canTake(new Student(2, 1.4)) + " " + n.canTake(new Student(2, 1.5)) + " " + new Machine(1).use(new Student(1, 1.0)).canTake(new Student(2, 1.5)) + " " + n.use(new Student(3, 1.5)).canTake(new Student(4, 2.0)));`, out: 'quick machine 2 false true false true' }, title: 'Change 2: quick machines', prompt: 'Some machines are QuickMachines: a wash takes 0.5 hours and they display as <code>quick machine 2</code>. Room\'s findMachine and update must not change at all. Think about what use() must return.', hints: ['QuickMachine extends Machine.', 'If use() is inherited unchanged, it does <code>new Machine(…)</code>, so after one wash the quick machine turns into an ordinary one! QuickMachine must override use.', 'Fields are private in Machine. A protected constructor (id, freeFrom) helps, but the child also needs the id: use a protected copy constructor <code>Machine(Machine other, double freeFrom)</code>.'], solution: J`class Machine {
    private static final double WASH_TIME = 1.0;
    private final int id;
    private final double freeFrom;

    Machine(int id) {
        this(id, 0.0);
    }

    private Machine(int id, double freeFrom) {
        this.id = id;
        this.freeFrom = freeFrom;
    }

    protected Machine(Machine other, double freeFrom) {
        this(other.id, freeFrom);
    }

    boolean canTake(Student s) {
        return s.arrivesAfter(this.freeFrom);
    }

    Machine use(Student s) {
        return new Machine(this, s.finishTime(WASH_TIME));
    }

    boolean isSame(Machine other) {
        return this.id == other.id;
    }

    @Override
    public String toString() {
        return "machine " + this.id;
    }
}

class QuickMachine extends Machine {
    private static final double WASH_TIME = 0.5;

    QuickMachine(int id) {
        super(id);
    }

    private QuickMachine(QuickMachine other, double freeFrom) {
        super(other, freeFrom);
    }

    @Override
    Machine use(Student s) {
        return new QuickMachine(this, s.finishTime(WASH_TIME));
    }

    @Override
    public String toString() {
        return "quick " + super.toString();
    }
}`, explain: 'Room calls m.use(s) without knowing which kind of machine it has, and the right version runs. That is polymorphism, tomorrow\'s topic. The bug described in hint 2 (an "updating" method in the parent that builds a parent) is one of the most common in the individual project.' }
    ] },

    { title: 'Ready for Day 14?', mins: 10, stages: ['Consolidation'], blocks: [
      { type: 'p', html: '<b>What the project showed.</b> Immutable objects chained by a stream; an Optional carrying "maybe there is one" without an if; each class answering questions about itself; arrows in one direction. Practical assessments ask for this kind of program, in levels, under time pressure.' },
      { type: 'checklist', id: 'd13v2-mastery', title: 'Mastery checkpoint', items: ['13 or more of 18 on the first attempt', 'Repair finished for every missed question', 'The simulation prints the expected five lines', 'My State has no if, no isPresent and no get on an Optional', 'I did at least one change request without hints'] },
      { type: 'p', html: 'Next: <a href="#/day/14">Day 14: interfaces and polymorphism</a> (Lecture 4).' }
    ] }
  ]
}); })();
