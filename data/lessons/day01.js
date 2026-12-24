registerLesson(1, {
  sections: [
    { title: 'What a program is, and why Java needs a compiler', mins: 25, stages: ['Motivation', 'Intuition', 'Technical'], blocks: [
      { type: 'p', html: '<b>Why start here?</b> Every CS2030 exam question shows you Java code and asks what happens when it runs: does it compile, what does it print, which line fails. You can only answer that if you know <i>what</i> is checking your code and <i>when</i>. So before writing any Java, we build a picture of the journey from text you type to output on the screen.' },
      { type: 'h', text: 'A program is a recipe' },
      { type: 'p', html: 'A <g>program</g> is a list of instructions for a computer. Think of a recipe: "boil water, add pasta, wait 9 minutes". A recipe only works if the cook understands its language and follows it exactly. A computer is a very fast cook with no common sense: it does exactly what the instructions say, nothing more, and it stops at the first instruction it cannot understand.' },
      { type: 'p', html: 'Where the analogy breaks: a human cook will guess what "a pinch" means. A computer never guesses. If you write <code>Sytem</code> instead of <code>System</code>, Java does not assume you meant System; it reports an error. Get used to this precision now; it is the single biggest adjustment for beginners.' },
      { type: 'h', text: 'The processor cannot read Java' },
      { type: 'p', html: 'The chip in your laptop only understands very primitive numeric instructions. Nobody writes those by hand. Instead we write <g>source code</g> in a readable language (Java, Python) and let a tool translate it. There are two broad ways to translate:' },
      { type: 'table', head: ['Approach', 'How it works', 'What you already know'], rows: [
        ['Interpreting', 'A program reads your code one line at a time and carries each line out immediately.', 'Python in CS1010A worked like this. An error on line 40 only appeared when line 40 was reached.'],
        ['Compiling', 'A <g>compiler</g> reads the <i>whole</i> file first, checks it, and translates it into another form. Only if every check passes can the result be run.', 'New for you. Java works this way, with a twist (next).']
      ] },
      { type: 'p', html: 'Java does both, in two steps:' },
      { type: 'list', ordered: true, items: [
        '<b>Compile:</b> the compiler <code>javac</code> checks <code>Hello.java</code> and translates it into <code>Hello.class</code>, a file of <g>bytecode</g>. Bytecode is not for humans; it is a compact instruction format designed for step 2.',
        '<b>Run:</b> the command <code>java Hello</code> starts the <g>JVM</g> (Java Virtual Machine), a program that reads the bytecode and carries it out on your actual processor.'
      ] },
      { type: 'diagram', svg: '<svg viewBox="0 0 320 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hello.java is compiled by javac into Hello.class, which the JVM runs with the java command"><defs><marker id="d1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs><rect class="box" x="60" y="10" width="200" height="50" rx="10"/><text x="160" y="32" text-anchor="middle" font-size="15" font-weight="700">Hello.java</text><text x="160" y="50" text-anchor="middle" font-size="12" opacity=".75">source code you type</text><path class="arrow" d="M160 60V98" marker-end="url(#d1a)"/><text x="172" y="84" font-size="13" font-weight="700">javac Hello.java</text><rect class="box" x="60" y="100" width="200" height="50" rx="10"/><text x="160" y="122" text-anchor="middle" font-size="15" font-weight="700">Hello.class</text><text x="160" y="140" text-anchor="middle" font-size="12" opacity=".75">bytecode (checked, translated)</text><path class="arrow" d="M160 150V188" marker-end="url(#d1a)"/><text x="172" y="174" font-size="13" font-weight="700">java Hello</text><rect class="box" x="60" y="190" width="200" height="50" rx="10"/><text x="160" y="212" text-anchor="middle" font-size="15" font-weight="700">JVM</text><text x="160" y="230" text-anchor="middle" font-size="12" opacity=".75">carries out the bytecode</text><path class="arrow" d="M160 240V278" marker-end="url(#d1a)"/><rect class="box" x="60" y="280" width="200" height="40" rx="10"/><text x="160" y="305" text-anchor="middle" font-size="15" font-weight="700">Hello, CS2030</text></svg>', caption: 'Compile once, then run. If javac reports an error, no .class file is produced and there is nothing to run.' },
      { type: 'h', text: 'Why bother with a separate compile step?' },
      { type: 'p', html: 'Because the compiler catches a whole class of mistakes <i>before</i> the program ever runs. In Python, calling a function with the wrong kind of value fails only when that line executes, possibly days later in front of a user. In Java, the compiler checks that every value is used in a way that fits its <g>type</g> (Day 2) and refuses to produce a program otherwise. CS2030 leans on this heavily: a large share of exam questions are "does this compile?", which really means "would the compiler accept this?"' },
      { type: 'note', kind: 'exam', html: 'Lecture 1 opens by contrasting interpretation and compilation, and many MCQs offer the options "compilation error" and "runtime error" side by side. From today, ask of every bug: <i>who catches this, javac (before running) or the JVM (while running)?</i>' },
      { type: 'mcq', id: 'd1v2-m1', concept: 'tools', q: 'You run <code>javac Hello.java</code> and it prints an error. What is true?', options: ['Hello.class is created but contains the error', 'No new Hello.class is produced, so there is nothing new to run', 'The JVM will skip the broken line', 'The program runs until it reaches the broken line, like Python'], answer: 1, explain: 'The compiler refuses to translate a file that fails its checks. This is the key difference from Python, which would run every line up to the broken one.' }
    ] },

    { title: 'Install JDK 21 on your Windows 11 laptop', mins: 30, stages: ['Syntax breakdown', 'Guided practice'], blocks: [
      { type: 'p', html: 'You need the <g>JDK</g> (Java Development Kit). It contains <code>javac</code> (the compiler), <code>java</code> (starts the JVM), <code>jshell</code> (an interactive prompt, section 4) and Java\'s standard library. CS2030 uses <b>Java 21</b>; use exactly that version so your results match the lectures and exams.' },
      { type: 'steps', title: 'Install and verify the JDK', intro: 'Reveal one step, do it, then reveal the next.', steps: [
        { html: 'Open <b>PowerShell</b>: press the Windows key, type <code>powershell</code>, press Enter. This is a <g>terminal</g>: a window where you type commands instead of clicking. You will live in one during CS2030 labs and practical assessments.' },
        { html: 'Install Eclipse Temurin 21 (a free build of the JDK) with Windows\' package manager. Type this and press Enter, then accept any prompts:', code: 'winget install EclipseAdoptium.Temurin.21.JDK', lang: 'shell' },
        { html: 'If <code>winget</code> is not recognised, use the installer instead: in a browser go to <b>adoptium.net</b>, choose Temurin 21 (LTS), Windows x64, <b>.msi</b>. While installing, make sure <b>"Add to PATH"</b> and <b>"Set JAVA_HOME"</b> are switched on. PATH is the list of folders Windows searches when you type a command; adding the JDK there is what lets you type <code>javac</code> from any folder.' },
        { html: '<b>Close PowerShell and open a new one.</b> A terminal reads PATH only when it starts, so the old window does not know about the new install.' },
        { html: 'Check all three tools. Each should mention version 21:', code: 'java -version\njavac -version\njshell --version', lang: 'shell' },
        { html: 'Make a folder for this course and move into it. <code>mkdir</code> makes a directory (folder); <code>cd</code> changes directory, that is, moves the terminal into it:', code: 'mkdir cs2030\ncd cs2030', lang: 'shell' },
        { html: 'Install an editor. <b>VS Code</b> (code.visualstudio.com) is fine for daily study. Be aware that the course\'s labs and practical assessments are done in a terminal editor (vim or micro) without IDE help, so from about Day 7 practise writing some code without autocompletion.' }
      ] },
      { type: 'table', head: ['What you see', 'What it means', 'Fix'], rows: [
        ['<code>\'javac\' is not recognized as an internal or external command</code>', 'Windows cannot find javac on PATH.', 'Open a new terminal. If still failing, reinstall with "Add to PATH" ticked.'],
        ['<code>java -version</code> shows 17 or 1.8', 'An older Java was installed before and comes first on PATH.', 'Uninstall the old Java from Settings → Apps, then open a new terminal.'],
        ['<code>javac</code> works but <code>jshell</code> does not', 'You installed a JRE (runtime only), not a JDK.', 'Install the JDK package named above.']
      ] },
      { type: 'checklist', id: 'd1v2-install', title: 'Installation check', items: ['<code>java -version</code> shows 21', '<code>javac -version</code> shows 21', '<code>jshell --version</code> shows 21', 'A <code>cs2030</code> folder exists and the terminal is inside it'] }
    ] },

    { title: 'Your first program, word by word', mins: 40, stages: ['Syntax breakdown', 'Technical', 'Execution walkthrough'], blocks: [
      { type: 'p', html: 'Open your editor, create a file called <code>Hello.java</code> inside the cs2030 folder, and type this exactly (type it, do not paste: your fingers need to learn where the brackets go):' },
      { type: 'code', code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, CS2030");\n    }\n}', caption: 'Hello.java' },
      { type: 'p', html: 'Five lines, and nearly every word matters. Tap any highlighted line below to see what it does. Some words (<code>public</code>, <code>static</code>, <code>String[]</code>) are explained fully later; today you learn what job they do and accept the rest as a fixed pattern.' },
      { type: 'explain', title: 'Tap a line', code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, CS2030");\n    }\n}', notes: {
        '1': '<code>class Hello</code> declares a <g>class</g> named Hello. In Java, <b>all code must live inside a class</b>; there is no such thing as a loose line of code in a file. For now a class is just a named container. On Day 7 classes become blueprints for objects. <code>public</code> means "usable from anywhere". The rule: a <code>public class Hello</code> must be saved in a file named exactly <code>Hello.java</code>, capital H included. The <code>{</code> opens the class\'s <g>block</g>.',
        '2': 'The <g>main method</g> header. A method is a named piece of code (Day 3 is all about methods). When you type <code>java Hello</code>, the JVM looks inside class Hello for a method with exactly this header and starts there. <code>void</code> means it gives back no result; <code>static</code> means it can run without creating an object (Day 11); <code>String[] args</code> is a parameter that would hold words typed after the command (unused in CS2030). <b>Memorise this line exactly for now.</b>',
        '3': 'The only line that does visible work. <code>System.out</code> is the standard output (your terminal); <code>.println(...)</code> asks it to print what is in the brackets, then move to a new line ("print line"). The text in double quotes is a <g>String</g>: the quotes mark where the text starts and ends and are not printed. The <b>semicolon</b> ends the <g>statement</g>, like a full stop ends a sentence. Python used line breaks for this; Java uses semicolons and ignores line breaks.',
        '4': 'Closes the main method\'s block. Every <code>{</code> needs a matching <code>}</code>.',
        '5': 'Closes the class\'s block. The indentation (4 spaces per level) is for human readers only; Java ignores it, unlike Python. CS2030 still marks style, and the labs\' style checker expects consistent indentation, so indent properly anyway.'
      } },
      { type: 'note', kind: 'py', html: 'The Python version is one line: <code>print("Hello, CS2030")</code>. Java needs the class and main method because it is built around classes from the ground up. That extra structure pays off in CS2030, which is about designing classes.' },
      { type: 'h', text: 'Compile and run it' },
      { type: 'code', lang: 'shell', code: 'javac Hello.java\njava Hello', caption: 'In PowerShell, inside the cs2030 folder' },
      { type: 'p', html: 'Note the difference: <code>javac</code> takes a <b>file name</b> (with .java); <code>java</code> takes a <b>class name</b> (no .class, no .java). Typing <code>java Hello.java</code> happens to work in modern Java as a shortcut for single-file programs, but learn the two-step form, because it is what the exam questions describe.' },
      { type: 'trace', title: 'What happens, step by step', code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, CS2030");\n    }\n}', steps: [
        { line: 1, note: '<b>javac Hello.java</b>: the compiler reads the whole file. It checks the class header, that brackets match, that every statement ends with a semicolon, and that names like System and println exist. All checks pass, so it writes <code>Hello.class</code>. Nothing has run yet.' },
        { line: 2, note: '<b>java Hello</b>: the JVM loads Hello.class and searches for <code>public static void main(String[] args)</code>. It finds it and starts executing its body.' },
        { line: 3, note: 'The JVM executes the print statement. The String is sent to the terminal followed by a line break.', out: 'Hello, CS2030' },
        { line: 4, note: 'The end of main is reached. There is nothing more to do, so the program ends and the terminal prompt returns.', out: 'Hello, CS2030' }
      ] },
      { type: 'h', text: 'print versus println' },
      { type: 'p', html: '<code>System.out.print(x)</code> prints without moving to a new line afterwards; <code>println</code> moves to a new line after printing. Predict before checking:' },
      { type: 'predict', id: 'd1v2-p1', concept: 'tools', q: 'What does main print?', code: 'System.out.print("CS");\nSystem.out.print(2030);\nSystem.out.println("!");\nSystem.out.println("done");', answer: 'CS2030!\ndone', rows: 2, explain: 'The two print calls stay on one line; the first println adds "!" then ends the line; "done" goes on the next line. Notice 2030 is a number, not text, and println can print numbers too.' }
    ] },

    { title: 'JShell: trying Java one line at a time', mins: 30, stages: ['Intuition', 'Technical', 'Exam application'], blocks: [
      { type: 'p', html: '<b>The problem with files:</b> to test one small idea you must write a class, a main method, compile and run. <g>JShell</g> removes that ceremony. It is an interactive prompt: you type one piece of Java, it runs it immediately and shows the result. It is like Python\'s <code>&gt;&gt;&gt;</code> prompt.' },
      { type: 'p', html: 'Start it by typing <code>jshell</code> in the terminal. You will see a <code>jshell&gt;</code> prompt. Try these one at a time:' },
      { type: 'code', lang: 'jshell', code: 'jshell> 1 + 2\n$1 ==> 3\n\njshell> "CS" + 2030\n$2 ==> "CS2030"\n\njshell> int x = 5\nx ==> 5\n\njshell> x * 2\n$4 ==> 10\n\njshell> System.out.println("hi")\nhi\n\njshell> /exit\n|  Goodbye', caption: 'Real JShell 21 output' },
      { type: 'explain', title: 'Reading JShell\'s replies', code: 'jshell> 1 + 2\n$1 ==> 3\njshell> int x = 5\nx ==> 5\njshell> System.out.println("hi")\nhi', notes: {
        '1': 'You typed an <g>expression</g>: a piece of code that produces a value.',
        '2': 'JShell evaluated it, stored the value 3 in an automatically named variable <code>$1</code>, and shows <code>name ==&gt; value</code>. You can use <code>$1</code> later.',
        '3': 'A variable declaration (Day 2). JShell lets you omit the semicolon at the end of a single line; in a .java file you may not.',
        '4': 'JShell confirms the variable x now holds 5.',
        '5-6': 'println prints <code>hi</code> itself. There is no <code>==&gt;</code> line, because println produces no value (it is <g>void</g>); it only has an effect.'
      } },
      { type: 'note', kind: 'exam', html: 'Every CS2030 final paper presents code as JShell sessions: lines starting with <code>jshell&gt;</code> and answers in the form <code>$3 ==&gt; ...</code>. Questions like "what is the output of the last line?" expect you to write what JShell would show. Practise reading this format today so it is second nature by the mocks.' },
      { type: 'table', head: ['JShell command', 'What it does'], rows: [
        ['<code>/exit</code>', 'Leave JShell'],
        ['<code>/vars</code>', 'List the variables you have created'],
        ['<code>/list</code>', 'Show everything you have typed'],
        ['<code>/open Hello.java</code>', 'Load the code in a file (used heavily from Day 7)'],
        ['Up arrow', 'Recall the previous line to edit and rerun it']
      ] },
      { type: 'mcq', id: 'd1v2-m2', concept: 'tools', q: 'In JShell you type <code>10 - 4</code> as your third line. What appears?', options: ['<code>6</code>', '<code>$3 ==&gt; 6</code>', '<code>10 - 4 ==&gt; 6</code>', 'Nothing, because there is no println'], answer: 1, explain: 'JShell stores each expression result in a numbered variable named after the line number and shows <code>$n ==&gt; value</code>.' }
    ] },

    { title: 'Reading error messages: the three kinds of error', mins: 45, stages: ['Technical', 'Worked examples', 'Guided practice'], blocks: [
      { type: 'p', html: '<b>Errors are information, not failure.</b> Beginners often see an error, panic and start changing things at random. Instead, read the message: Java tells you the file, the line number, what it expected, and points at the spot with <code>^</code>.' },
      { type: 'table', head: ['Kind', 'When it is caught', 'Example', 'Who reports it'], rows: [
        ['<g>compile-time error</g>', 'Before running, during javac', 'Missing semicolon; misspelt name; wrong type', 'javac'],
        ['<g>runtime error</g>', 'While running', 'Dividing an int by zero', 'The JVM throws an exception'],
        ['<g>logic error</g>', 'Never caught automatically', 'Printing the total minus 1 instead of the total', 'Only you, by testing']
      ] },
      { type: 'h', text: 'Worked example 1: a missing semicolon' },
      { type: 'code', lang: 'text', code: 'Hello.java:3: error: \';\' expected\n        System.out.println("Hello, CS2030")\n                                           ^\n1 error', caption: 'Real javac 21 output' },
      { type: 'steps', title: 'Decode it', steps: [
        { html: '<code>Hello.java:3</code>: the problem is in file Hello.java, line 3.' },
        { html: '<code>\';\' expected</code>: the compiler wanted a semicolon and did not find one.' },
        { html: 'The <code>^</code> points just after the closing bracket: that is where the semicolon belongs.' },
        { html: 'Fix: add <code>;</code> at the end of line 3, save, compile again. Always recompile after a fix; the old .class file does not update itself.' }
      ] },
      { type: 'h', text: 'Worked example 2: a misspelt method' },
      { type: 'code', lang: 'text', code: 'Hello.java:3: error: cannot find symbol\n        System.out.printn("Hello, CS2030");\n                  ^\n  symbol:   method printn(String)\n  location: variable out of type PrintStream\n1 error' },
      { type: 'p', html: '"Cannot find symbol" means "you used a name I do not know". The extra lines say exactly which name: a <i>method</i> called <code>printn</code> that takes a String. It does not exist; <code>println</code> does. Java is <b>case-sensitive</b> too: <code>system.out</code> fails because the class is <code>System</code> with a capital S.' },
      { type: 'h', text: 'Worked example 3: the wrong file name' },
      { type: 'code', lang: 'text', code: 'Greeting.java:1: error: class Hello is public, should be declared in a file named Hello.java\npublic class Hello {\n       ^\n1 error' },
      { type: 'p', html: 'You saved the class Hello in a file called Greeting.java. Either rename the file to Hello.java or rename the class to Greeting. This one message alone confirms the rule from section 3.' },
      { type: 'note', kind: 'warn', html: '<b>Fix the first error first.</b> One missing bracket can confuse the compiler into reporting ten errors further down. Fix the top one, recompile, and many of the rest usually vanish.' },
      { type: 'exercise', id: 'd1v2-e1', level: 1, kind: 'Debugging', concept: 'tools', title: 'Three seeded errors', prompt: 'This file is saved as <code>Greet.java</code>. It contains exactly three compile-time errors. Find each one, say which error message javac would give, then fix it.', code: 'public class Greet {\n    public static void main(String[] args) {\n        System.out.println("Good morning")\n        system.out.println("Day 1 done");\n        System.out.printline("Bye");\n    }\n}', hints: ['Look at the end of each print line.', 'Java is case-sensitive. Compare the start of line 4 with line 3.', 'The method that prints and then starts a new line is spelt p-r-i-n-t-l-n.'], solution: 'public class Greet {\n    public static void main(String[] args) {\n        System.out.println("Good morning");   // 1: \';\' expected\n        System.out.println("Day 1 done");     // 2: package system does not exist\n        System.out.println("Bye");            // 3: cannot find symbol (printline)\n    }\n}' },
      { type: 'mcq', id: 'd1v2-m3', concept: 'tools', q: 'A program compiles and runs, but prints 41 when the correct answer is 42. What kind of error is this?', options: ['Compile-time error', 'Runtime error', 'Logic error', 'Not an error, because it ran'], answer: 2, explain: 'Neither javac nor the JVM can know what you intended. Only testing against the expected answer catches logic errors.' },
      { type: 'mcq', id: 'd1v2-m4', concept: 'tools', q: 'You change the text in Hello.java, save it, and run <code>java Hello</code> without running javac. What do you see?', options: ['The new text', 'The old text, because the old Hello.class runs', 'A compilation error', 'Nothing'], answer: 1, explain: 'java runs whatever is in the existing Hello.class. Recompile after every change.' }
    ] },

    { title: 'Practice: write, modify, implement', mins: 30, stages: ['Independent practice'], blocks: [
      { type: 'exercise', id: 'd1v2-e2', level: 1, kind: 'Syntax recognition', concept: 'tools', title: 'Label the parts', prompt: 'Without looking back, write down for each item what it is and what it does: (a) <code>class</code> (b) <code>{</code> and <code>}</code> (c) the main method header (d) <code>System.out.println</code> (e) <code>"..."</code> (f) <code>;</code>', hints: ['Section 3 has a tappable explanation of every line.'], solution: '(a) declares a class, the container all Java code must live in.\n(b) open and close a block (the body of a class or method).\n(c) the method the JVM starts from when you run the class.\n(d) prints its argument to the terminal and then starts a new line.\n(e) a String: text, with the quotes marking its start and end.\n(f) ends a statement.', solLang: 'text' },
      { type: 'exercise', id: 'd1v2-e3', level: 2, kind: 'Modification', concept: 'tools', title: 'A three-line card', prompt: 'Modify Hello.java so it prints exactly this (three lines), using one <code>print</code> and two <code>println</code> calls. Compile and run it.<pre>Name: Danish\nModule: CS2030\nExam: 27 Apr 2027</pre>', hints: ['print does not end the line, so the next output continues on the same line.', 'One way: <code>print("Name: ")</code> then <code>println("Danish")</code>.'], solution: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.print("Name: ");\n        System.out.println("Danish");\n        System.out.println("Module: CS2030");\n        System.out.println("Exam: 27 Apr 2027");\n    }\n}' },
      { type: 'exercise', id: 'd1v2-e4', level: 3, kind: 'Implementation', concept: 'tools', title: 'From an empty folder', prompt: 'Close everything. Create a new file <code>Sum.java</code> with a class <code>Sum</code> whose main method prints the result of <code>17 + 25</code> on one line and <code>"17 + 25"</code> as text on the next. Compile and run it. Time yourself: the target is under 5 minutes.', hints: ['Inside println, <code>17 + 25</code> without quotes is a calculation; with quotes it is text.', 'File name and class name must match.'], solution: 'public class Sum {\n    public static void main(String[] args) {\n        System.out.println(17 + 25);\n        System.out.println("17 + 25");\n    }\n}\n// Output:\n// 42\n// 17 + 25' },
      { type: 'predict', id: 'd1v2-p2', concept: 'tools', q: 'What does JShell show for this line?', code: 'jshell> "Day " + 1', answer: '$1 ==> "Day 1"', accept: ['"Day 1"'], explain: 'Joining a String and a number gives a String. JShell shows Strings with their quotes. You will meet this rule properly on Day 2.' }
    ] },

    { title: 'Exam connection and consolidation', mins: 20, stages: ['Exam application', 'Consolidation'], blocks: [
      { type: 'p', html: '<b>How today transfers to the final.</b> No exam question asks you to install Java. But every one relies on two habits from today: reading code in JShell format, and deciding whether a problem is caught by the compiler or at runtime. A typical late-paper MCQ shows four lines and offers: (a) prints X, (b) prints Y, (c) compilation error, (d) runtime error. You will answer hundreds of these by Day 30, starting with the type checks on Day 2.' },
      { type: 'h', text: 'Key takeaways' },
      { type: 'list', items: [
        'javac checks and translates the whole file into bytecode; java starts the JVM to run it.',
        'A compile-time error means nothing runs. A runtime error happens while running. A logic error is never reported for you.',
        'All Java code lives inside a class; a public class Hello must be in Hello.java.',
        'Statements end with <code>;</code>. Blocks use <code>{ }</code>. Indentation is for humans. Names are case-sensitive.',
        'JShell shows results as <code>name ==&gt; value</code>; exam papers use this format.'
      ] },
      { type: 'h', text: 'Common misconceptions' },
      { type: 'list', items: [
        '"Saving the file updates the program." No: you must recompile.',
        '"java Hello.class" runs the class. No: java takes the class name, <code>java Hello</code>.',
        '"Ten errors means ten problems." Often one missing bracket causes many messages; fix the first.'
      ] },
      { type: 'mcq', id: 'd1v2-m5', concept: 'tools', q: 'Which of these does the <b>compiler</b> catch?', options: ['Dividing by zero', 'Typing <code>Println</code> instead of <code>println</code>', 'Printing the wrong total', 'Running out of memory'], answer: 1, explain: 'An unknown name is a compile-time "cannot find symbol" error. Division by zero and memory problems happen at runtime; a wrong total is a logic error.' },
      { type: 'mcq', id: 'd1v2-m6', concept: 'tools', q: 'Which file must contain <code>public class Shop</code>?', options: ['shop.java', 'Shop.class', 'Shop.java', 'Any .java file'], answer: 2, explain: 'The public class name and file name must match exactly, including capitals.' },
      { type: 'checklist', id: 'd1v2-mastery', title: 'Mastery checkpoint', items: ['I can explain what javac, java and jshell each do', 'I wrote, compiled and ran a program from an empty folder in under 5 minutes', 'I fixed the three seeded errors without hints', 'I can read a JShell <code>$n ==&gt;</code> line'] },
      { type: 'p', html: 'Next: <a href="#/day/2">Day 2: values, types and variables</a>, where the compiler\'s type checks start to matter.' }
    ] }
  ]
});
