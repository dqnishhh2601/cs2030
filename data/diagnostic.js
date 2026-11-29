/* Diagnostic: Python (what CS1010A taught) + general reasoning + first look at Java. No Java knowledge assumed. */
window.DIAGNOSTIC = {
  intro: 'About 15 minutes. Answer honestly without running code: the aim is to find the starting point, not to score well. Questions 1–6 use Python from CS1010A, 7–10 test reasoning that carries over, 11–12 are a first look at Java (guess if needed), 13–14 are about you.',
  items: [
    { area: 'Python tracing', q: 'What does this print?', code: 'x = 3\ny = x\nx = x + 1\nprint(x, y)', options: ['4 4', '4 3', '3 4', '3 3'], answer: 1, explain: 'y copied the value 3; changing x later does not change y.' },
    { area: 'Python tracing', q: 'What does this print?', code: 'total = 0\nfor i in range(1, 5):\n    total = total + i * 2\nprint(total)', options: ['20', '30', '10', '8'], answer: 0, explain: 'range(1, 5) is 1, 2, 3, 4. Doubled: 2 + 4 + 6 + 8 = 20.' },
    { area: 'Python tracing', q: 'What does f(4) return?', code: 'def f(n):\n    if n == 0:\n        return 1\n    return 2 * f(n - 1)', options: ['8', '16', '4', 'It never stops'], answer: 1, explain: 'f(0) = 1 and each level doubles: 2⁴ = 16. This is recursion with a base case.' },
    { area: 'Python data', q: 'What does this print?', code: 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)', options: ['[1, 2]', '[1, 2, 3]', 'Error', '[3]'], answer: 1, explain: 'a and b refer to the same list object (aliasing). This idea, references, is central in Java (Day 5).' },
    { area: 'Python functions', q: 'What does this print?', code: 'def apply(f, x):\n    return f(f(x))\n\nprint(apply(lambda y: y + 3, 1))', options: ['4', '7', '1', 'Error'], answer: 1, explain: 'f(1) = 4, f(4) = 7. Passing a function as an argument is the core idea of the functional half of CS2030.' },
    { area: 'Python data', q: 'What does this print?', code: 'xs = [3, 1, 4, 1, 5]\nprint([x * x for x in xs if x > 2])', options: ['[9, 16, 25]', '[9, 1, 16, 1, 25]', '[3, 4, 5]', '[1, 1]'], answer: 0, explain: 'Keep x > 2 (3, 4, 5), then square them. This filter-then-map is exactly a Java stream pipeline.' },
    { area: 'Reasoning', q: 'A function has no side effects if…', options: ['it never returns a value', 'its only job is to compute a result from its inputs, without printing, reading input or changing anything outside itself', 'it uses no variables', 'it runs quickly'], answer: 1, explain: 'This "effect-free" idea is examined directly (2223S1 Q1, 2324S1 Q6).' },
    { area: 'Reasoning', q: 'You must check whether a list is sorted in non-decreasing order. Which is a correct idea?', options: ['Check that the first element is the smallest', 'Check that every element is ≤ the element after it', 'Check that the last element is the largest', 'Sort it and see whether the length changed'], answer: 1, explain: 'Comparing each neighbouring pair is the standard approach and appears as a stream question.' },
    { area: 'Reasoning', q: 'An object stores a bank balance. Which design makes it impossible to change the balance of an existing object?', options: ['A method that sets the balance', 'A method that returns a new object with the new balance, leaving the old one unchanged', 'Making the balance a global variable', 'Storing the balance as text'], answer: 1, explain: 'This is immutability, required throughout CS2030.' },
    { area: 'Reasoning', q: 'Which value best represents "this person may not have a middle name"?', options: ['An empty string ""', 'A special value meaning "maybe there is one, maybe not", which forces you to handle both cases', 'The number 0', 'A random name'], answer: 1, explain: 'That is Optional in Java (Day 15).' },
    { area: 'First look at Java', q: 'Guess: what is printed?', lang: 'java', code: 'int a = 7;\nint b = 2;\nSystem.out.println(a / b);', options: ['3.5', '3', '4', 'Error'], answer: 1, explain: 'int divided by int gives an int in Java; the fraction is dropped. Day 2.' },
    { area: 'First look at Java', q: 'Guess: why does this fail to compile?', lang: 'java', code: 'int count = 5;\ncount = "five";', options: ['Missing print statement', 'count was declared to hold int, so a String cannot be stored in it', 'Variables cannot change', 'Quotes must be single'], answer: 1, explain: 'Java fixes a variable\'s type when you declare it. Day 2.' },
    { area: 'About you', q: 'How do you feel about writing a function from a blank page in Python today?', options: ['I can usually do it', 'I can if I have an example to copy from', 'I usually get stuck at the start', 'I cannot yet'], answer: null },
    { area: 'About you', q: 'Have you ever compiled or run Java before?', options: ['Yes, a fair amount', 'A little', 'Never'], answer: null }
  ],
  recommend: function (by, tot, graded, answers) {
    const r = [];
    const py = ['Python tracing', 'Python data', 'Python functions'].reduce((a, k) => a + (by[k] ? by[k].r : 0), 0);
    const pyN = ['Python tracing', 'Python data', 'Python functions'].reduce((a, k) => a + (by[k] ? by[k].n : 0), 0);
    if (py / pyN < 0.5) r.push('Programming fundamentals need rebuilding: Days 2–3 get an extra 45-minute tracing block each, and Day 6 becomes a lighter checkpoint.');
    else if (py / pyN < 0.84) r.push('Fundamentals are partly there. Keep Days 2–3 as planned and do every tracing table on paper.');
    else r.push('Fundamentals are solid. Move quickly through the Python comparisons on Days 2–3 and spend the saved time on the Level 4 exercises.');
    if (!by['Reasoning'] || by['Reasoning'].r < 3) r.push('Design reasoning (side effects, immutability, absent values) is new: read the "why" notes in Days 4–6 closely; these ideas carry marks in every paper.');
    if (answers[12] >= 2) r.push('Starting from a blank page is the main obstacle. Every lesson gives a skeleton first (Level 2), then removes it (Level 3). Use the hints one at a time before revealing a solution.');
    if (answers[13] === 2) r.push('No Java yet: expect Day 1 to take the full 3.5 hours. That is normal.');
    return r;
  }
};
