registerLesson(8, {
  sections: [
    { title: 'Retention check (Day 7)', mins: 5, blocks: [
      { type: 'mcq', id: 'd8-r1', concept: 'inherit', q: 'A child constructor\'s first line is…', options: ['always <code>this(...)</code>', '<code>super(...)</code> (or an implicit <code>super()</code>)', 'anything', '<code>new Parent(...)</code>'], answer: 1, explain: 'The parent part of the object is built first.' }
    ] },
    { title: 'Two types for every variable', mins: 30, blocks: [
      { type: 'p', html: '<b>The idea:</b> because a Dog is an Animal, a variable declared as Animal may refer to a Dog object: <code>Animal a = new Dog();</code>. That variable now has two types:' },
      { type: 'table', head: ['', 'Static (compile-time) type', 'Runtime (dynamic) type'], rows: [
        ['What it is', 'The declared type of the variable: <b>Animal</b>', 'The class of the object it points to: <b>Dog</b>'],
        ['Who uses it', 'The compiler', 'The JVM while running'],
        ['Decides', 'Which method <i>names and signatures</i> you may call', 'Which <i>overriding version</i> actually runs']
      ] },
      { type: 'p', html: '<b>Why allow it?</b> Code written for Animal works for every kind of animal, including ones invented later. This is <b>polymorphism</b> ("many forms").' },
      { type: 'code', lang: 'shell', code: '// Animal has sound(); Dog overrides sound() and adds fetch()\nAnimal a = new Dog();\na.sound();      // compiles (Animal has sound); runs Dog\'s version: "woof"\na.fetch();      // compile error:\n\nE1.java:3: error: cannot find symbol\n  symbol:   method fetch()\n  location: variable a of type Animal', caption: 'The compiler only knows a is "some Animal", and not every Animal can fetch.' },
      { type: 'p', html: '<b>Casting</b> tells the compiler "trust me, this is a Dog": <code>((Dog) a).fetch()</code> compiles. If the object is not actually a Dog, the cast fails <i>at runtime</i> with <code>ClassCastException: class Cat cannot be cast to class Dog</code>. <code>x instanceof Dog</code> tests first. CS2030 designs avoid casting: if you need one, the types are usually designed wrong.' }
    ] },
    { title: 'Overloading versus overriding', mins: 25, blocks: [
      { type: 'table', head: ['', 'Overloading', 'Overriding'], rows: [
        ['What', 'Same name, <b>different parameter types</b>, usually in one class', 'Same name and <b>same parameter types</b>, in a subclass'],
        ['Example', '<code>add(int, int)</code> and <code>add(String, String)</code>', 'Dog\'s <code>sound()</code> replacing Animal\'s <code>sound()</code>'],
        ['Chosen', 'At <b>compile time</b>, from the <b>static</b> types of the arguments', 'At <b>runtime</b>, from the <b>runtime</b> type of the object']
      ] },
      { type: 'p', html: '<b>Return-type rule for overriding:</b> the child\'s return type must be the same or a subtype (a <i>covariant</i> return), e.g. <code>Animal make()</code> may be overridden by <code>Dog make()</code>. For primitives it must be identical: overriding <code>double val()</code> with <code>int val()</code> gives "return type int is not compatible with double".' }
    ] },
    { title: 'The two-step dispatch rule', mins: 40, blocks: [
      { type: 'note', kind: 'exam', title: 'Learn this procedure', html: '<p><b>Step 1, compile time:</b> look only in the <b>static type of the target</b> (including what it inherits). Among methods with that name whose parameters accept the <b>static types of the arguments</b>, choose the <b>most specific</b>. This fixes the method signature.</p><p><b>Step 2, run time:</b> start at the <b>runtime class of the target</b> and move up the hierarchy until you find a method with <b>exactly that signature</b>. Run it.</p>' },
      { type: 'code', code: 'class Animal {\n    String sound() { return "..."; }\n    String meet(Animal a) { return "A-A"; }\n    String meet(Dog d) { return "A-D"; }\n}\n\nclass Dog extends Animal {\n    @Override\n    String sound() { return "woof"; }\n    @Override\n    String meet(Animal a) { return "D-A"; }\n    String meet(Cat c) { return "D-C"; }      // a NEW overload, only in Dog\n}\n\nclass Cat extends Animal {\n    @Override\n    String meet(Dog d) { return "C-D"; }\n}\n\nAnimal a1 = new Dog();\nAnimal a2 = new Cat();\nDog d = new Dog();\nCat c = new Cat();', caption: 'Compile this as a file (JShell has trouble with classes that mention each other before they exist).' },
      { type: 'steps', title: 'Trace four calls', steps: [
        { html: '<code>a1.meet(a2)</code>. Step 1: target static type Animal; argument static type Animal. Animal\'s candidates: meet(Animal) ✓, meet(Dog) ✗ (an Animal is not necessarily a Dog). Signature: <b>meet(Animal)</b>. Step 2: runtime class Dog overrides meet(Animal) → <b>"D-A"</b>.' },
        { html: '<code>a1.meet(d)</code>. Step 1: argument static type Dog; both meet(Animal) and meet(Dog) accept it; meet(Dog) is more specific. Signature: <b>meet(Dog)</b>. Step 2: Dog has no meet(Dog), so go up to Animal → <b>"A-D"</b>.' },
        { html: '<code>a1.meet(c)</code>. Step 1: target static type is <b>Animal</b>, so Dog\'s meet(Cat) is invisible. Only meet(Animal) accepts a Cat. Step 2: Dog overrides meet(Animal) → <b>"D-A"</b>, not "D-C"! This is the classic trap.' },
        { html: '<code>((Dog) a1).meet(c)</code>. Step 1: after the cast the static type is Dog, so meet(Cat) is visible and most specific. Step 2: Dog has it → <b>"D-C"</b>.' }
      ] },
      { type: 'predict', id: 'd8-p1', concept: 'poly', q: 'Now all ten. Type the ten results separated by single spaces.', code: 'a1.sound()  a2.sound()  a1.meet(a2)  a1.meet(d)  d.meet(c)\na1.meet(c)  a2.meet(d)  c.meet(a1)   d.meet(a2)  ((Dog) a1).meet(c)', answer: 'woof ... D-A A-D D-C D-A C-D A-A D-A D-C', explain: 'Output of the compiled program. If you missed any, write the two steps for that call in your error log.' }
    ] },
    { title: 'The equals trap', mins: 20, blocks: [
      { type: 'p', html: 'Object defines <code>public boolean equals(Object obj)</code>. Writing <code>boolean equals(Pt other)</code> does <b>not</b> override it: the parameter type differs, so it is an <i>overload</i>. Anything that sees your object as an Object, including <code>List.contains</code>, still calls the original, which compares references.' },
      { type: 'code', lang: 'jshell', code: 'jshell> Pt p1 = new Pt(1)          // Pt has: boolean equals(Pt other)\njshell> Object o1 = p1\njshell> p1.equals(new Pt(1))\n$6 ==> true                       // static type Pt: picks equals(Pt)\njshell> o1.equals(new Pt(1))\n$7 ==> false                      // static type Object: only equals(Object)\njshell> List.of(new Pt(1)).contains(new Pt(1))\n$8 ==> false' },
      { type: 'code', code: '@Override\npublic boolean equals(Object obj) {\n    if (this == obj) {\n        return true;\n    }\n    if (obj instanceof Pt2 other) {       // test the type and name it in one go\n        return this.x == other.x;\n    }\n    return false;\n}', caption: 'The correct override. With it, both o2.equals(new Pt2(1)) and List.contains return true (checked in JShell).' },
      { type: 'note', kind: 'exam', html: '<p>2526S2 Q14 (reserved for your Day 29 mock) is built on exactly this trap.</p>' }
    ] },
    { title: 'Exam practice', mins: 45, blocks: [
      { type: 'exercise', id: 'd8-e1', level: 3, concept: 'poly', title: 'Write the justification', prompt: 'For <code>c.meet(a1)</code> and <code>a2.meet(d)</code> above, write both steps in full, as you would in an exam rough sheet.', hints: ['c has static type Cat. What does Cat have, including inherited methods?'], solution: 'c.meet(a1): Step 1: static type Cat, which has meet(Animal) (inherited) and meet(Dog) (overridden). Argument a1 has static type Animal, so only meet(Animal) applies. Step 2: Cat does not override meet(Animal), so Animal\'s version runs -> "A-A".\n\na2.meet(d): Step 1: static type Animal; argument Dog; meet(Dog) is most specific. Step 2: runtime class Cat overrides meet(Dog) -> "C-D".', solLang: 'text' },
      { type: 'exercise', id: 'd8-e2', level: 4, concept: 'poly', title: 'Exam: 2425S2 Q6 and Q7 (MCQ)', prompt: 'Open your 2425S2 paper. Q6 asks which return-type constraints overriding imposes; Q7 is a four-call dispatch trace. Answer both on paper with the two-step rule, then mark them in <a href="#/exams/mcq-2425S2">Exams → 2425S2 MCQ checker</a>.', hints: ['Q6: first decide which of B\'s methods override something in A and which are new overloads. Only overrides constrain return types.', 'Q7: the first call has a target whose static type is the subclass, so the subclass\'s extra overload is visible.'] }
    ] },
    { title: 'Summary and mastery check', mins: 5, blocks: [
      { type: 'list', items: ['Static type = what the compiler allows; runtime type = whose override runs.', 'Overloads are picked at compile time from static argument types; overrides at runtime.', 'An overload added only in a subclass is invisible through a superclass variable.', 'Override equals with the parameter type <code>Object</code>.', 'Overriding return types: same, or a subtype for objects; identical for primitives.'] },
      { type: 'checklist', id: 'd8-mastery', title: 'Mastery checkpoint', pass: 3, items: ['At least 9 of the 10 dispatch calls right first time', 'Both written justifications complete', '2425S2 Q6 and Q7 correct in the checker', 'I can explain why equals(Pt) fails inside List.contains'] }
    ] }
  ]
});
