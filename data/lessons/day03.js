registerLesson(3, {
  sections: [
    { title: 'Why methods exist', mins: 20, stages: ['Motivation', 'Intuition'], blocks: [
      { type: 'recall', day: 2, sec: 3, html: 'An <b>expression</b> produces a value; a <b>statement</b> does something. Methods package statements and give back the value of an expression.' },
      { type: 'p', html: 'Suppose you need the area of a circle in ten places in a program. You could write <code>3.14159 * r * r</code> ten times. Now you discover you want more precision: you must find and change all ten copies, and missing one gives a silent wrong answer. Worse, a reader seeing <code>3.14159 * r * r</code> must work out that it means "area".' },
      { type: 'p', html: 'A <g>method</g> solves both problems. You write the computation once, give it a name, and from then on just <i>call</i> it: <code>area(r)</code>. To change how area is computed, you change one place. A reader sees the name and understands the intent without reading the steps.' },
      { type: 'p', html: 'Lecture 1 calls this <g>functional abstraction</g>: hiding <i>how</i> something is computed behind a name that says <i>what</i> is computed. The person using <code>area</code> only needs to know "give it a radius, get back an area". This is the first of the two big abstraction ideas in CS2030; the second, data abstraction (Day 7), does the same for data.' },
      { type: 'p', html: '<b>Analogy:</b> a vending machine. You put something in (money and a choice), something comes out (a drink), and you do not need to know what happens inside. Where the analogy fails: a method can take several inputs or none, and some methods give nothing back and only <i>do</i> something, like printing.' },
      { type: 'note', kind: 'py', html: 'Python\'s <code>def area(r): return 3.14159 * r * r</code> is the same idea. The Java version must also state the <b>type</b> of every input and of the output, so the compiler can check every call.' }
    ] },

    { title: 'Anatomy of a method', mins: 35, stages: ['Syntax breakdown', 'Technical'], blocks: [
      { type: 'explain', title: 'Tap each part', code: 'double area(double r) {\n    double result = Math.PI * r * r;\n    return result;\n}', notes: {
        '1': 'The <g>method header</g>, read left to right. <code>double</code> is the <g>return type</g>: the type of value this method gives back. <code>area</code> is the name (camelCase, usually a verb or a noun describing the result). Inside the brackets is the parameter list: <code>double r</code> declares a <g>parameter</g> named r of type double. A parameter is a variable that receives its value from the caller. <code>{</code> opens the body.',
        '2': 'The body: ordinary statements. <code>result</code> is a <g>local variable</g>: it exists only while this method is running. <code>Math.PI</code> is a constant from Java\'s library.',
        '3': '<code>return</code> ends the method immediately and sends the value of the expression after it back to the caller. Its type must match the return type in the header.',
        '4': 'Closes the body.'
      } },
      { type: 'p', html: 'Calling it: <code>area(2.0)</code>. The value in the brackets, 2.0, is the <g>argument</g>. On the call, the argument is copied into the parameter r, the body runs, and the whole call expression <code>area(2.0)</code> is replaced by the returned value (12.566…). Because a call that returns something is an expression, you can use it anywhere a double fits: <code>double twice = 2 * area(2.0);</code>.' },
      { type: 'table', head: ['Term', 'Where it appears', 'Example'], rows: [
        ['parameter', 'in the method header (a variable declaration)', '<code>double r</code> in <code>double area(double r)</code>'],
        ['argument', 'in the call (a value)', '<code>2.0</code> in <code>area(2.0)</code>'],
        ['return type', 'before the name in the header', '<code>double</code>'],
        ['return value', 'the value after <code>return</code>', '<code>result</code>']
      ] },
      { type: 'h', text: 'Several parameters, or none' },
      { type: 'code', code: 'int max(int a, int b) {     // two parameters, separated by commas\n    if (a > b) {             // if is taught properly on Day 4\n        return a;\n    }\n    return b;\n}\n\nString greet(String name) {\n    return "Hi " + name;\n}\n\nboolean isEven(int k) {\n    return k % 2 == 0;     // a boolean expression\n}', caption: 'Each parameter needs its own type: write int a, int b, not int a, b' },
      { type: 'h', text: 'void: methods that only do something' },
      { type: 'p', html: 'A method with return type <g>void</g> returns no value; it is called for its effect, such as printing. Its call is a statement, not an expression, so <code>int x = printBanner();</code> is a compile error: <code>void cannot be converted to int</code>.' },
      { type: 'code', code: 'void printBanner(String title) {\n    System.out.println("=== " + title + " ===");\n}' },
      { type: 'note', kind: 'tip', html: '<b>In JShell</b> you can type a method on its own, as above. <b>In a .java file</b>, methods must be inside a class, and until Day 7 you write them with the word <code>static</code> in front: <code>static double area(double r) { ... }</code>, so that main can call them without creating an object. Day 11 explains static properly.' },
      { type: 'mcq', id: 'd3v2-m1', concept: 'methods', q: 'In <code>int add(int a, int b)</code> called as <code>add(2, x)</code>, which are the arguments?', options: ['int a and int b', 'a and b', '2 and the value of x', 'add'], answer: 2, explain: 'Arguments are the values supplied in the call. a and b are the parameters that receive them.' }
    ] },

    { title: 'What happens during a call: the call stack', mins: 45, stages: ['Execution walkthrough', 'Worked examples'], blocks: [
      { type: 'p', html: 'To predict what code prints, you need to know exactly what Java does on each call. It keeps a <g>call stack</g>: a pile of <b>frames</b>, one per method that is currently running. Each frame holds that call\'s parameters and local variables. Calling a method pushes a new frame on top; returning removes it and hands the value to the frame below.' },
      { type: 'p', html: 'Step through this program. It has three methods, and one calls another, which calls another.' },
      { type: 'trace', title: 'Three methods calling each other', code: 'int square(int x) {\n    return x * x;\n}\nint sumOfSquares(int a, int b) {\n    int sa = square(a);\n    int sb = square(b);\n    return sa + sb;\n}\ndouble hypot(int a, int b) {\n    return Math.sqrt(sumOfSquares(a, b));\n}\nSystem.out.println(hypot(3, 4));', steps: [
        { line: 12, note: 'Execution starts at the println line. Before printing, Java must evaluate the argument <code>hypot(3, 4)</code>.', vars: {} },
        { line: 9, note: 'Call hypot: a new frame is pushed. Arguments 3 and 4 are copied into parameters a and b.', vars: { 'hypot': [['a', '3'], ['b', '4']] } },
        { line: 10, note: 'To call Math.sqrt, first evaluate its argument <code>sumOfSquares(a, b)</code>: that is sumOfSquares(3, 4). hypot pauses here.', vars: { 'hypot': [['a', '3'], ['b', '4']] } },
        { line: 4, note: 'New frame for sumOfSquares. Its a and b are <b>different variables</b> from hypot\'s a and b, even with the same names. Each frame has its own.', vars: { 'hypot': [['a', '3'], ['b', '4']], 'sumOfSquares': [['a', '3'], ['b', '4']] } },
        { line: 5, note: 'Evaluate <code>square(a)</code> = square(3). sumOfSquares pauses.', vars: { 'hypot': [['a', '3'], ['b', '4']], 'sumOfSquares': [['a', '3'], ['b', '4']] } },
        { line: 2, note: 'Frame for square with x = 3. It returns 3 * 3 = 9.', vars: { 'hypot': [['a', '3'], ['b', '4']], 'sumOfSquares': [['a', '3'], ['b', '4']], 'square': [['x', '3']] } },
        { line: 5, note: 'square\'s frame is removed. The value 9 replaces <code>square(a)</code>; sa = 9.', vars: { 'hypot': [['a', '3'], ['b', '4']], 'sumOfSquares': [['a', '3'], ['b', '4'], ['sa', '9']] } },
        { line: 6, note: 'square(4): a fresh frame with x = 4 returns 16, and is removed. sb = 16.', vars: { 'hypot': [['a', '3'], ['b', '4']], 'sumOfSquares': [['a', '3'], ['b', '4'], ['sa', '9'], ['sb', '16']] } },
        { line: 7, note: 'Return 9 + 16 = 25. sumOfSquares\' frame, including sa and sb, disappears.', vars: { 'hypot': [['a', '3'], ['b', '4']] } },
        { line: 10, note: 'Back in hypot: Math.sqrt(25) is 5.0. hypot returns 5.0 and its frame is removed.', vars: { 'hypot': [['a', '3'], ['b', '4']] } },
        { line: 12, note: 'println receives 5.0 and prints it.', vars: {}, out: '5.0' }
      ] },
      { type: 'note', kind: 'exam', html: 'Two habits from this trace carry through the whole module: (1) <b>arguments are evaluated before the call</b>, innermost first; (2) <b>each call gets its own variables</b>. Recursion (Day 5), closures (Day 22) and lazy evaluation (Days 10 and 21) are all explained by drawing frames like these.' },
      { type: 'exercise', id: 'd3v2-e1', level: 2, kind: 'Tracing', concept: 'methods', title: 'Draw the stack', prompt: 'Using the methods above, what does <code>square(square(2))</code> evaluate to? List the frames pushed in order.', hints: ['The argument of the outer call is itself a call. Evaluate it first.'], solution: 'square(x=2) pushed, returns 4, popped\nsquare(x=4) pushed, returns 16, popped\nresult: 16', solLang: 'text' }
    ] },

    { title: 'Scope and pass-by-value', mins: 35, stages: ['Technical', 'Contrast', 'Execution walkthrough'], blocks: [
      { type: 'h', text: 'Scope: where a name can be used' },
      { type: 'p', html: 'The <g>scope</g> of a variable is the part of the code where it can be used: from its declaration to the closing <code>}</code> of the block it was declared in. A method\'s parameters and local variables exist only inside that method. That is why you cannot use <code>sa</code> inside hypot above: it belongs to sumOfSquares\' frame. Trying gives <code>cannot find symbol</code>.' },
      { type: 'code', code: 'int f(int x) {\n    int y = x + 1;\n    if (y > 3) {\n        int z = y * 2;     // z exists only inside this if-block\n        y = z;\n    }\n    // z is out of scope here: using it is a compile error\n    return y;\n}' },
      { type: 'p', html: 'Why have scope at all? It keeps methods independent. You can name a local variable <code>result</code> in twenty methods without them interfering, and you can read one method without worrying about the others.' },
      { type: 'h', text: 'Pass-by-value: the method gets a copy' },
      { type: 'trace', title: 'Can a method change the caller\'s variable?', code: 'void addOne(int n) {\n    n = n + 1;\n    System.out.println("inside: " + n);\n}\nint n = 5;\naddOne(n);\nSystem.out.println("outside: " + n);', steps: [
        { line: 5, note: 'The caller\'s variable n holds 5.', vars: { 'caller': [['n', '5']] } },
        { line: 6, note: 'Call addOne. The <b>value</b> 5 is copied into the parameter n in a new frame. Two separate boxes, both named n.', vars: { 'caller': [['n', '5']], 'addOne': [['n', '5']] } },
        { line: 2, note: 'Changes addOne\'s own n to 6. The caller\'s box is untouched.', vars: { 'caller': [['n', '5']], 'addOne': [['n', '6']] } },
        { line: 3, note: 'Prints the local copy.', vars: { 'caller': [['n', '5']], 'addOne': [['n', '6']] }, out: 'inside: 6' },
        { line: 7, note: 'addOne\'s frame is gone. The caller\'s n is still 5.', vars: { 'caller': [['n', '5']] }, out: 'inside: 6\noutside: 5' }
      ] },
      { type: 'p', html: 'Java is always <g>pass-by-value</g>: the parameter receives a copy of the argument. To get a result out of a method, <b>return it</b>: <code>int addOne(int n) { return n + 1; }</code> and call <code>n = addOne(n);</code>.' },
      { type: 'note', kind: 'warn', html: 'Remember this trace for Day 7. When the argument is an object, the copy is a copy of the <i>reference</i> (the arrow), so the method and the caller point at the same object. That is still pass-by-value, but it is why mutable objects are dangerous, and why CS2030 insists on immutable ones.' },
      { type: 'h', text: 'Errors you will meet' },
      { type: 'table', head: ['Code', 'javac says'], rows: [
        ['<code>f(1, 2)</code> when f takes one int', '<code>method f in class M cannot be applied to given types;</code> (then it lists required vs found)'],
        ['<code>f("x")</code> when f takes an int', '<code>incompatible types: String cannot be converted to int</code>'],
        ['<code>int s = h();</code> when h is void', '<code>incompatible types: void cannot be converted to int</code>'],
        ['<code>return 5;</code> inside a void method', '<code>incompatible types: unexpected return value</code>'],
        ['<code>return;</code> in an int method', '<code>incompatible types: missing return value</code>'],
        ['an int method where some path has no return', '<code>missing return statement</code>']
      ] }
    ] },

    { title: 'Worked example: designing a method from English', mins: 30, stages: ['Worked examples'], blocks: [
      { type: 'steps', title: 'Write bmi: weight (kg) and height (m) give weight / height²', steps: [
        { html: '<b>Inputs and their types.</b> Weight and height can have decimals, so both are double.' },
        { html: '<b>Output and its type.</b> The BMI is a decimal: return type double.' },
        { html: '<b>Name.</b> Describes the result: <code>bmi</code>. Header so far:', code: 'double bmi(double weight, double height)' },
        { html: '<b>Body.</b> One expression. Use brackets to make the order obvious:', code: 'double bmi(double weight, double height) {\n    return weight / (height * height);\n}' },
        { html: '<b>Test with known values.</b> bmi(70, 1.75) should be about 22.86. In JShell: <code>bmi(70, 1.75)</code> gives <code>$2 ==&gt; 22.857142857142858</code>.' },
        { html: '<b>Common mistake:</b> <code>weight / height * height</code>. / and * go left to right, so this is (weight / height) * height = weight. Always test.' }
      ] },
      { type: 'exercise', id: 'd3v2-e2', level: 2, kind: 'Guided', concept: 'methods', title: 'celsiusToF', prompt: 'Write <code>celsiusToF</code>: takes a temperature in Celsius (may have decimals), returns Fahrenheit = C × 9 / 5 + 32. Test: 100 gives 212.0, -40 gives -40.0.', hints: ['Input type? Output type?', 'Careful: 9 / 5 on its own is integer division (= 1). Where does the double come from?'], solution: 'double celsiusToF(double c) {\n    return c * 9 / 5 + 32;\n}', explain: '<code>c * 9</code> is double (c is double), so the following / 5 is double division. Writing <code>9 / 5 * c</code> would compute 9 / 5 = 1 first and give the wrong answer.' }
    ] },

    { title: 'Practice set', mins: 50, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd3v2-e3', level: 1, kind: 'Syntax recognition', concept: 'methods', title: 'Label the header', prompt: 'For <code>boolean canVote(int age, String country)</code>: name the return type, method name, each parameter and its type. Then write a valid call.', hints: ['A call supplies one value per parameter, in order.'], solution: 'return type: boolean\nname: canVote\nparameters: age (int), country (String)\ncall: canVote(21, "SG")', solLang: 'text' },
      { type: 'exercise', id: 'd3v2-e4', level: 2, kind: 'Debugging', concept: 'methods', title: 'Fix the four methods', prompt: 'Each has one error. State the message and fix it.', code: 'int triple(int x) {\n    x * 3;\n}\n\nvoid show(int x) {\n    return x;\n}\n\ndouble half(int x) {\n    return x / 2;\n}   // compiles, but half(5) gives 2.0: why?\n\nint add(int a, b) {\n    return a + b;\n}', hints: ['A method with a return type must return something.', 'void methods return nothing.', 'int / int.', 'Every parameter needs a type.'], solution: 'int triple(int x) {\n    return x * 3;          // was: not a statement (x * 3 alone is an expression)\n}\n\nvoid show(int x) {\n    System.out.println(x); // was: unexpected return value\n}\n\ndouble half(int x) {\n    return x / 2.0;        // logic error: 5 / 2 is 2, then widened to 2.0\n}\n\nint add(int a, int b) {    // was: <identifier> expected\n    return a + b;\n}' },
      { type: 'exercise', id: 'd3v2-e5', level: 3, kind: 'Implementation', concept: 'methods', title: 'Five methods from English', prompt: 'Write and test each in JShell: (1) <code>cube</code>: an int cubed. (2) <code>average</code>: the average of three ints, as a double. (3) <code>isMultiple</code>: is a a multiple of b. (4) <code>initials</code>: given first and last names, returns e.g. "M.D." (use <code>s.charAt(0)</code>, which gives the first char). (5) <code>distance</code>: distance between (x1,y1) and (x2,y2) using Math.sqrt.', hints: ['(2) Divide by 3.0.', '(3) Use %.', '(4) Start the expression with "" so + joins chars as text: "" + a.charAt(0) + "."', '(5) Write a helper square first, then reuse it.'], solution: 'int cube(int x) { return x * x * x; }\ndouble average(int a, int b, int c) { return (a + b + c) / 3.0; }\nboolean isMultiple(int a, int b) { return a % b == 0; }\nString initials(String first, String last) {\n    return "" + first.charAt(0) + "." + last.charAt(0) + ".";\n}\ndouble square(double x) { return x * x; }\ndouble distance(double x1, double y1, double x2, double y2) {\n    return Math.sqrt(square(x2 - x1) + square(y2 - y1));\n}', explain: 'Without the leading "", <code>first.charAt(0) + "."</code> still works (char + String joins), but <code>\'M\' + \'D\'</code> alone would add two numbers. distance reuses square: this is functional abstraction at work, and you will write this exact method inside a Point class on Day 7.' },
      { type: 'predict', id: 'd3v2-p1', concept: 'methods', q: 'What is printed?', code: 'int f(int x) { x = x * 2; return x + 1; }\nint x = 3;\nint y = f(x);\nSystem.out.println(x + " " + y);', answer: '3 7', explain: 'f doubles its own copy (6) and returns 7. The caller\'s x stays 3.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 15, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>Where this goes.</b> In CS2030 almost everything is a method: methods inside classes (Day 7), methods that take other methods as arguments (lambdas, Day 9), and generic methods (Day 16). Exam questions ask you to write method headers with exact types, for example "write the method header of <code>map</code>", and that is today\'s header-reading skill scaled up.' },
      { type: 'list', items: [
        'Header = return type, name, typed parameters. Body = statements. <code>return</code> sends a value back and ends the method.',
        'Arguments are evaluated first, then copied into parameters (pass-by-value).',
        'Each call has its own frame on the call stack; local variables vanish on return.',
        'void methods are called for their effect and cannot be used as values.'
      ] },
      { type: 'mcq', id: 'd3v2-m2', concept: 'methods', q: 'Which call compiles, given <code>double scale(double v, int k)</code>?', options: ['<code>scale(2, 3.0)</code>', '<code>scale(2.5)</code>', '<code>int r = scale(1.0, 2);</code>', '<code>double r = scale(3, 2);</code>'], answer: 3, explain: 'An int argument 3 widens to double for v; 2 fits k. (a) 3.0 cannot go into an int; (b) is missing an argument; (c) a double result cannot go into an int.' },
      { type: 'checklist', id: 'd3v2-mastery', title: 'Mastery checkpoint', items: ['I traced the three-method program and drew each frame', 'I can say which variables are in scope at any line', 'I wrote all five methods without hints'] },
      { type: 'p', html: 'Next: <a href="#/day/4">Day 4: decisions and loops</a>.' }
    ] }
  ]
});
