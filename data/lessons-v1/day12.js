registerLesson(12, {
  sections: [
    { title: 'Why exceptions', mins: 15, blocks: [
      { type: 'p', html: '<b>The problem:</b> some things go wrong only while a program runs: dividing by zero, asking for element 5 of a one-element list, adding to an immutable list. The method that hits the problem often cannot sensibly handle it, but its caller might.' },
      { type: 'p', html: '<b>Formally:</b> an <b>exception</b> is an object describing the error. <code>throw</code> raises it; it then travels back up the chain of method calls until a matching <code>catch</code> handles it. If none does, the program stops and prints the exception, as JShell has done since Day 5 (<code>UnsupportedOperationException</code>, <code>ClassCastException</code>).' },
      { type: 'note', kind: 'exam', html: '<p>In CS2030 you mostly <i>avoid</i> exceptions by design: Optional instead of null (Day 15), types instead of runtime checks (Day 9). What the exam tests is <b>tracing</b>: the order of try, catch and finally, and which exception escapes.</p>' }
    ] },
    { title: 'try, catch, finally', mins: 35, blocks: [
      { type: 'code', code: 'void f(int x) {\n    try {\n        System.out.print("a");\n        int y = 10 / x;              // throws ArithmeticException when x is 0\n        System.out.print("b");\n    } catch (ArithmeticException e) {\n        System.out.print("c");\n    } finally {\n        System.out.print("d");       // ALWAYS runs\n    }\n    System.out.println("e");\n}\n// f(1) prints abde     f(0) prints acde' },
      { type: 'list', ordered: true, items: ['Run the try block until it ends or something throws.', 'If something throws, skip the rest of try. Check the catch blocks <b>in order</b>; the first whose type matches (the same class or a superclass of the exception) runs.', '<b>finally runs in every case</b>: normal end, caught exception, uncaught exception, even after a <code>return</code>.', 'If no catch matched, the exception continues to the caller after finally has run.'] },
      { type: 'predict', id: 'd12-p1', concept: 'except', q: 'What does <code>t2()</code> print?', code: 'void t2() {\n    try {\n        System.out.print("1");\n        throw new RuntimeException("x");\n    } catch (IllegalStateException e) {\n        System.out.print("2");\n    } catch (RuntimeException e) {\n        System.out.print("3");\n    } finally {\n        System.out.print("4");\n    }\n}', answer: '134', explain: 'A RuntimeException is not an IllegalStateException (the subclass relation goes the other way), so the second catch matches. Then finally.' },
      { type: 'predict', id: 'd12-p2', concept: 'except', q: 'What does JShell show for <code>g()</code>? (the print, then the result)', code: 'int g() {\n    try {\n        return 1;\n    } finally {\n        System.out.print("fin ");\n    }\n}', answer: 'fin $1 ==> 1', accept: ['fin 1', 'fin $.. ==> 1'], explain: 'finally runs before the method actually returns.' }
    ] },
    { title: 'Checked vs unchecked, throw and throws', mins: 30, blocks: [
      { type: 'table', head: ['', 'Checked', 'Unchecked'], rows: [
        ['Classes', '<code>Exception</code> and subclasses, except RuntimeException\'s family', '<code>RuntimeException</code> and its subclasses'],
        ['Compiler rule', 'Must be caught, or declared with <code>throws</code> in the method header', 'No rule'],
        ['Typical', 'files and networks (IOException)', 'programming errors: ArithmeticException, NullPointerException, IndexOutOfBounds, ClassCast, UnsupportedOperation, NoSuchElement, IllegalArgument, IllegalState']
      ] },
      { type: 'code', lang: 'jshell', code: 'jshell> void checked() { throw new Exception("boom"); }\n|  Error:\n|  unreported exception java.lang.Exception; must be caught or declared to be thrown\n\njshell> void checked2() throws Exception { throw new Exception("boom"); }\n|  created method checked2()' },
      { type: 'p', html: 'You can define your own by extending an exception class and passing the message to <code>super</code>:' },
      { type: 'code', code: 'class NegativeAmountException extends RuntimeException {\n    NegativeAmountException(String message) {\n        super(message);\n    }\n}\n\ndouble withdraw(double balance, double amt) {\n    if (amt < 0) {\n        throw new NegativeAmountException("amount " + amt + " is negative");\n    }\n    return balance - amt;\n}' },
      { type: 'table', head: ['Runtime exception', 'Typical cause in this course'], rows: [
        ['<code>UnsupportedOperationException</code>', 'add/clear on <code>List.of(...)</code>'],
        ['<code>IndexOutOfBoundsException</code>', '<code>list.get(5)</code> on a short list'],
        ['<code>NoSuchElementException: No value present</code>', '<code>Optional.empty().get()</code>: why get() is banned'],
        ['<code>ClassCastException</code>', 'a downcast to the wrong class'],
        ['<code>StackOverflowError</code>', 'recursion without a reachable base case (an Error, not an Exception)']
      ] }
    ] },
    { title: 'Exam practice', mins: 25, blocks: [
      { type: 'exercise', id: 'd12-e1', level: 4, concept: 'except', title: 'Exam: 2425S2 Q8 and Q10', prompt: 'Q8: which operations on <code>List.of(...)</code> fail? Q10: trace a try/catch/finally that throws a checked Exception. Answer on paper, then mark them in the <a href="#/exams/mcq-2425S2">MCQ checker</a>.', hints: ['Q8: reading is fine; anything that would change the list throws.', 'Q10: does <code>catch (RuntimeException e)</code> catch a plain <code>Exception</code>?'] }
    ] },
    { title: 'Checkpoint 2 (40 min, notes closed)', mins: 40, blocks: [
      { type: 'p', html: 'Ten questions on Days 7–11. Record your first-try score in Progress as <i>Checkpoint 2</i>, out of 10. <b>Pass mark: 7.</b>' },
      { type: 'mcq', id: 'cp2-1', label: 'CP2 · 1', concept: 'inherit', q: 'Child class <code>Dog extends Animal</code>, and Animal\'s only constructor is <code>Animal(String name)</code>. Dog\'s constructor must…', options: ['call <code>super(name)</code> first', 'call <code>this(name)</code>', 'set <code>this.name</code> directly', 'do nothing special'], answer: 0, explain: 'Otherwise Java inserts super(), which does not exist.' },
      { type: 'predict', id: 'cp2-2', label: 'CP2 · 2', concept: 'poly', q: 'What is printed?', code: 'class P { void m(P p) { System.out.print("P"); } }\nclass Q extends P { void m(Q q) { System.out.print("Q"); } }\n\nP x = new Q();\nx.m(new Q());', answer: 'P', explain: 'Static type P has only m(P), so that signature is chosen. Q\'s m(Q) is an overload, not an override, so P\'s version runs. Verified.' },
      { type: 'mcq', id: 'cp2-3', label: 'CP2 · 3', concept: 'poly', q: 'Which pair is an override?', options: ['<code>void f(int)</code> in parent, <code>void f(double)</code> in child', '<code>double f()</code> in parent, <code>int f()</code> in child', '<code>Animal f()</code> in parent, <code>Dog f()</code> in child', '<code>boolean equals(Pt)</code> in Pt'], answer: 2, explain: 'Same parameters, covariant return. Option B is a compile error; A and D are overloads.' },
      { type: 'mcq', id: 'cp2-4', label: 'CP2 · 4', concept: 'abstract', q: '<code>new Shape()</code> where Shape is abstract gives…', options: ['an empty Shape', 'a compile error', 'a runtime exception', 'null'], answer: 1, explain: '"Shape is abstract; cannot be instantiated".' },
      { type: 'mcq', id: 'cp2-5', label: 'CP2 · 5', concept: 'abstract', q: 'A class implements <code>interface Named { String label(); }</code> with <code>String label() { … }</code>. Result?', options: ['Compiles', 'Error: attempting to assign weaker access privileges; was public', 'Runtime error', 'Warning only'], answer: 1, explain: 'Interface methods are public; the implementation must be too.' },
      { type: 'mcq', id: 'cp2-6', label: 'CP2 · 6', concept: 'abstract', q: 'How do you call static method <code>make()</code> declared in interface I?', options: ['<code>obj.make()</code>', '<code>I.make()</code>', 'Either', '<code>new I().make()</code>'], answer: 1, explain: 'Calling through an instance is "illegal static interface method call".' },
      { type: 'mcq', id: 'cp2-7', label: 'CP2 · 7', concept: 'generics', q: 'In <code>static &lt;K, V&gt; Map&lt;K, V&gt; build(List&lt;K&gt; ks, V v)</code>, the return type is…', options: ['<code>&lt;K, V&gt;</code>', '<code>Map&lt;K, V&gt;</code>', '<code>V</code>', '<code>static</code>'], answer: 1, explain: 'Type parameters come first, then the return type.' },
      { type: 'mcq', id: 'cp2-8', label: 'CP2 · 8', concept: 'generics', q: 'Which is valid?', options: ['<code>Box&lt;int&gt;</code>', '<code>Box&lt;Integer&gt;</code>', '<code>Box&lt;5&gt;</code>', '<code>Box&lt;&gt;int</code>'], answer: 1, explain: 'Type arguments must be reference types.' },
      { type: 'mcq', id: 'cp2-9', label: 'CP2 · 9', concept: 'wildcards', q: 'A method reads Shapes from a list and sums their areas. Most general parameter?', options: ['<code>List&lt;Shape&gt;</code>', '<code>List&lt;? super Shape&gt;</code>', '<code>List&lt;? extends Shape&gt;</code>', '<code>List&lt;Object&gt;</code>'], answer: 2, explain: 'Producer extends.' },
      { type: 'mcq', id: 'cp2-10', label: 'CP2 · 10', concept: 'wildcards', q: 'Most general type for a function parameter f used as <code>R r = f.apply(t)</code> with t of type T?', options: ['<code>Function&lt;T, R&gt;</code>', '<code>Function&lt;? extends T, ? super R&gt;</code>', '<code>Function&lt;? super T, ? extends R&gt;</code>', '<code>Function&lt;?, ?&gt;</code>'], answer: 2, explain: 'Input super, output extends.' },
      { type: 'note', kind: 'tip', html: '<p><b>Below 7?</b> Day 13 starts with a repair session on your weakest topic. Tell me your score and which questions you missed.</p>' }
    ] },
    { title: 'Summary and mastery check', mins: 5, blocks: [
      { type: 'list', items: ['try → first matching catch → finally (always) → continue or propagate.', 'Checked exceptions must be caught or declared; unchecked ones need not be.', 'A catch for a subclass does not catch its superclass.', 'In CS2030, prefer designs that make exceptions impossible.'] },
      { type: 'checklist', id: 'd12-mastery', title: 'Mastery checkpoint', pass: 2, items: ['Both predictions right first time', '2425S2 Q8 and Q10 right', 'Checkpoint 2: 7/10 or more (recorded in Progress)'] }
    ] }
  ]
});
