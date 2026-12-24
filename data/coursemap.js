/* Course map: audit of v1, inventory of the uploaded CS2030 ZIP, syllabus coverage matrix. */
window.COURSEMAP = {
  intro: 'How this site was rebuilt (December 2026): what was wrong with version 1, what the official course material contains, and where every examinable topic is now taught.',
  audit: {
    head: ['Criterion', 'Version 1 (Days 1–18)', 'Fix in version 2'],
    rows: [
      ['Conceptual depth', 'Most concepts explained in 1–2 paragraphs; reasons often stated, rarely shown.', '10-stage framework per concept: motivation, intuition, technical, syntax, execution trace, worked examples, guided, independent, exam, consolidation.'],
      ['Beginner accessibility', 'Assumed fluency with methods, parameters, scope and the call stack.', 'Stage 1 (Days 1–6) teaches these from zero. A glossary entry exists for every technical term.'],
      ['Prerequisite coverage', 'Lambdas used on Day 11 (wildcards) before being taught on Day 13.', 'Dependency graph enforced; every lesson lists its prerequisite days and links back to them.'],
      ['Syntax explanation', 'New syntax often appeared inside larger examples.', 'Each new syntax element is explained before use; tap-a-line explanations on annotated code.'],
      ['Worked examples', 'One worked example per topic, steps compressed.', 'Two or three examples of rising difficulty with every intermediate step.'],
      ['Execution tracing', 'Static state tables only.', 'Step-through tracer shows the current line, variables, objects and output at each step.'],
      ['Practice quality', 'Good exam links, but few low-level exercises.', 'Six practice forms per topic: recognition, tracing, debugging, modification, implementation, exam.'],
      ['Examination relevance', 'Strong (backward design from six papers).', 'Kept, and now also mapped to recitations, labs and PAs.'],
      ['Sequencing', 'OOP before streams; the real course does the opposite (Lecture 2 = streams).', 'Re-sequenced to match Lectures 1–11 exactly.'],
      ['Completeness', 'Missing: immutable PQ and delegation (L6), Comparator/Comparable, pure functions and referential transparency, qualified this, Lazy and trampolining (R6–R7), functor/monad laws and Try (L9), parallel-stream rules (L10), project-style event design.', 'All added to Days 16–26.'],
      ['Accuracy', 'Day 9 taught interface default methods without noting that CS2030 uses only "pure" interfaces.', 'Corrected and flagged.']
    ]
  },
  inventory: {
    note: 'Material from the AY25/26 Semester 1 run of CS2030 (Henry Chia). It is paraphrased and taught in my own words here; no slide or handout is reproduced. Your ZIP stays private on your laptop.',
    head: ['Folder', 'What it is', 'Concepts', 'Quality / caveats', 'Used in'],
    rows: [
      ['lecture/lecture01–11.pdf', '11 official lecture decks, 16 slides each', 'L1 types & abstraction · L2 streams · L3 encapsulation & inheritance · L4 interfaces & polymorphism · L5 generics & wildcards · L6 generic classes (PQ) · L7 Optional/Maybe & laziness · L8 FP concepts · L9 exceptions, functor/monad laws, Try · L10 parallel streams · L11 async', 'Authoritative syllabus. Terse (slides), so lessons expand every point.', 'Days 1–25 (sequence and content)'],
      ['recitation/recitation01–10 (+ guides)', 'Weekly problem sets with suggested solutions', 'R1 streams · R2 encapsulation/LSP · R3 interfaces/equals/covariance · R4 generics · R5 variance · R6 Lazy · R7 closures, trampolining · R8 functor/monad laws · R9 parallel reduce · R10 CompletableFuture', 'Excellent exam-level reasoning. Some guide wording is compressed; re-explained step by step.', 'Days 10, 11–12, 14–17, 21–25'],
      ['lab/lab1–4 (+ slides)', 'Labs and project: discrete-event shop simulation (Customer, Server, Shop, State, Events, PQ)', 'Streams, Optional/Maybe, InfList, immutability, Tell-Don\'t-Ask, polymorphic events, Comparable, Supplier', 'Code in these folders is a student\'s project, not official solutions. Slides give the official grading rules (e.g. "implicit type checking" is penalised).', 'Days 9, 13, 18, 21'],
      ['lab/lab5 (Log), lab6 (Try, TopN)', 'Context-building labs', 'map/flatMap, monad laws, exceptions as values', 'Course versions of Log and Try with their API.', 'Day 23'],
      ['lab/PA1, PA2, mock PA1, mock PA2', 'Practical-assessment tasks (student attempts)', 'PA1: course prerequisites with interfaces (AllOf/OneOf) · PA2: Rand context · Mock PA1: ride-hailing service classes · Mock PA2: Num/Frac with Optional', 'Task statements are not included, only code; used to infer task style.', 'Days 13, 26'],
      ['exercise/1–4', 'Self-practice exercises (student attempts)', 'Point/Circle · Solid/Shape3D interfaces · KeyableMap generics · InfiniteList laziness', 'Some attempts use mutable state; not copied.', 'Days 7, 14, 18, 26'],
      ['practice paper/', 'Four past finals already in the site, plus skeleton files for 2223S1 and 2324S1', 'Course ImList, Pair, Either, Func', 'The 2324S1 folder contains a student\'s answers; that paper is your reserved Day 27 mock, so avoid opening that folder.', 'Days 11, 18, 27'],
      ['lab/*/Maybe.java, InfList.java, ImList.java', 'Official course utility classes', 'Maybe (no public get/isPresent), InfList (reusable lazy list), ImList (immutable list with sort)', 'ImList has no stream() method; papers say "assume ImList has stream()". The site\'s practice ImList includes it.', 'Days 5, 11, 20–21, 26'],
      ['lecture/*.java, recitation/*.java', 'A student\'s annotated JShell notes', '—', 'Contain errors (e.g. "5.0 is a type"). Used only to spot common confusions, which lessons now address.', 'Misconception notes'],
      ['Lab 1 slides: grade breakdown', 'Assessment weights (AY25/26 Sem 1)', 'Finals 40%, project 15%, PA1 15%, PA2 20%, labs 10%', 'Coding in vim/micro on lab machines; no AI in PAs or finals.', 'Day 1, Exams page']
    ]
  },
  coverage: {
    head: ['CS2030 topic', 'ZIP sources', 'v1 coverage', 'v2 day(s)', 'Remaining gaps'],
    rows: [
      ['Java 21, JShell, compile vs interpret', 'L1', 'Day 1 (good)', '1', '—'],
      ['Types, expressions, static typing', 'L1', 'Day 2 (brief)', '2', '—'],
      ['Methods, scope, call stack', 'L1 (functional abstraction)', 'Partly (Day 2)', '3', '—'],
      ['Decisions, loops, tracing', 'L2 (external iteration)', 'Day 3', '4', '—'],
      ['Recursion, String, List', 'L1 (List), R7', 'Day 3, Day 5', '5', '—'],
      ['Classes, objects, references', 'L1, Ex1', 'Days 4–5', '7', '—'],
      ['Immutability, effect-free, pipelining, records', 'L1, L2', 'Day 4', '8', '—'],
      ['Lambdas, stream pipelines (filter/map/reduce)', 'L2, Lab 1, R1', 'Days 13, 16 (late)', '9', '—'],
      ['flatMap, laziness, infinite streams, findFirst', 'L2, R1', 'Days 17, 19', '10', '—'],
      ['Encapsulation, abstraction barrier, Tell-Don\'t-Ask, cycles', 'L3, R2, Labs 2–3', 'Days 5–6', '11', '—'],
      ['Inheritance, overloading, overriding, LSP', 'L3, R2', 'Day 7', '12', '—'],
      ['Interfaces, polymorphism, substitutability', 'L4, R3, Ex2', 'Days 8–9', '14', '—'],
      ['Static vs dynamic binding, equals, covariant returns, abstract classes', 'L4, R3, R5', 'Day 8', '15', '—'],
      ['Generics, autoboxing, type witness, functional interfaces, anonymous classes', 'L5', 'Days 10, 13', '16', '—'],
      ['Comparator and Comparable', 'L5, L6, Lab 3, Mock PA1', 'Not covered', '16, 18', '—'],
      ['Invariance, wildcards, PECS', 'L5, R4, R5', 'Day 11', '17', '—'],
      ['Delegation pattern, immutable PQ, bounded types, generic factories', 'L6, Lab 3', 'Not covered', '18', '—'],
      ['Optional, cross-barrier manipulation', 'L7, Lab 2', 'Day 15', '20', '—'],
      ['Building Maybe; Supplier; eager vs lazy; Lazy caching', 'L7, R6, Lab 4', 'Partly (Day 19 planned)', '21', '—'],
      ['Pure functions, currying, closures, qualified this, composition', 'L8, R7', 'Day 14 (no purity, no A.this)', '22', '—'],
      ['Exceptions; functor and monad laws; Try; Log', 'L9, R8, Labs 5–6', 'Day 12 (exceptions only)', '23', '—'],
      ['Parallel streams, stateless ops, accumulator/combiner rules', 'L10, R9', 'Planned only', '24', '—'],
      ['Threads, CompletableFuture', 'L11, R10', 'Planned only', '25', '—'],
      ['InfList, composite designs, recursive structures', 'Labs, PA1, Ex4', 'Planned only', '26', 'Official PA task statements not in ZIP'],
      ['Trampolining (Recitation 7 Q2)', 'R7', 'Not covered', '22 (Going further)', 'Enrichment, not examined in the six papers'],
      ['Variance subtyping rules (Recitation 5)', 'R5', 'Not covered', '17 (Going further)', 'Enrichment'],
      ['Simulation project (events, statistics, queues)', 'Labs 2–4', 'Not covered', '13 (mini version)', 'Full project is a semester task; covered in style only']
    ]
  }
};
