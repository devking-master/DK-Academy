import { mcq, type SeedCourse } from "./types";

export const jsFundamentals: SeedCourse = {
  slug: "javascript-fundamentals",
  title: "JavaScript Fundamentals",
  description: "Make pages think. Learn variables, values, decisions and functions by running real code and seeing the result immediately.",
  category: "web",
  difficulty: "beginner",
  objectives: ["Store values in variables", "Work with strings and numbers", "Make decisions with if/else", "Write and call functions"],
  skills: ["JavaScript", "Variables", "Conditionals", "Functions"],
  estimatedHours: 4,
  accent: "amber",
  order: 3,
  published: true,
  chapters: [
    {
      title: "Thinking in code",
      description: "Values and decisions.",
      modules: [
        {
          title: "Variables and logic",
          description: "Store information and act on it.",
          lessons: [
            {
              slug: "variables",
              title: "Variables",
              type: "challenge",
              objective: "Store a value in a labelled container.",
              minutes: 6,
              xp: 10,
              content: [
                { type: "markdown", text: "A **variable** is a labelled container that stores information. You give it a name and put a value inside. Later you can read the value back, or replace it." },
                { type: "code", lang: "js", code: "const score = 10;\nlet lives = 3;\nlives = 2; // change the value\nconsole.log(score, lives);", caption: "const for values that won't change, let for ones that will." },
                { type: "callout", tone: "tip", text: "`console.log(...)` prints a value so you can see it. Your output appears in the Console panel." },
              ],
              starter: { js: "// Create a variable named city holding the text \"Lagos\"\n// then log it\n" },
              challenge: {
                instructions: "Create a variable named `city` with the value **\"Lagos\"** and print it with `console.log(city)`.",
                editableFiles: ["js"],
                tests: [
                  { id: "logged", description: "Console shows Lagos", code: "return ctx.logs.some(l=>l.trim()==='Lagos');", feedback: "Make sure you call console.log(city) after creating the variable." },
                  { id: "decl", description: "You declared city with const or let", code: "return /\\b(const|let)\\s+city\\b/.test(ctx.js);", feedback: "Start with const city = ..." },
                ],
                hints: ["const city = \"Lagos\";", "console.log(city);"],
              },
              quiz: [
                {
                  id: "q1",
                  kind: "predict",
                  prompt: "What will this code output?",
                  code: "const score = 10;\nconsole.log(score + 5);",
                  options: [{ id: "a", text: "10" }, { id: "b", text: "15" }, { id: "c", text: "score + 5" }, { id: "d", text: "Error" }],
                  answer: ["b"],
                  explanation: "score holds 10, so score + 5 is 15. JavaScript evaluates the expression and logs the result.",
                },
              ],
            },
            {
              slug: "strings-numbers",
              title: "Strings and numbers",
              type: "challenge",
              objective: "Combine text and do math.",
              minutes: 6,
              xp: 10,
              content: [
                { type: "markdown", text: "Text values are **strings** (in quotes). Numbers have no quotes and you can do math with them. Template literals use backticks and `${}` to mix values into text." },
                { type: "code", lang: "js", code: "const name = \"Ada\";\nconst age = 36;\nconsole.log(`${name} is ${age + 1} next year`);" },
              ],
              starter: { js: "const name = \"Tunde\";\nconst apples = 4;\n// Log: Tunde has 8 apples (double the apples)\n" },
              challenge: {
                instructions: "Using a template literal, log exactly: **Tunde has 8 apples**. Compute 8 from `apples` instead of typing it.",
                editableFiles: ["js"],
                tests: [
                  { id: "out", description: "Console shows “Tunde has 8 apples”", code: "return ctx.logs.some(l=>l.trim()==='Tunde has 8 apples');", feedback: "Try: console.log(`${name} has ${apples * 2} apples`);" },
                  { id: "calc", description: "The 8 is calculated from apples", code: "return /apples\\s*\\*\\s*2|2\\s*\\*\\s*apples|apples\\s*\\+\\s*apples/.test(ctx.js);", feedback: "Use apples * 2 inside ${ } rather than typing 8." },
                ],
                hints: ["Template literals use backticks: `like this`", "${apples * 2}"],
              },
              quiz: [mcq("q1", "What does `\"5\" + 3` produce in JavaScript?", ["8", "\"53\"", "Error", "NaN"], 1, "With a string involved, + joins text instead of adding. \"5\" + 3 becomes the string \"53\".")],
            },
            {
              slug: "conditionals",
              title: "Making decisions",
              type: "challenge",
              objective: "Run different code depending on a condition.",
              minutes: 7,
              xp: 15,
              content: [
                { type: "markdown", text: "`if` runs code only when a condition is true. `else` runs when it isn't." },
                { type: "code", lang: "js", code: "const temp = 31;\nif (temp > 30) {\n  console.log(\"Hot\");\n} else {\n  console.log(\"Fine\");\n}" },
                { type: "markdown", text: "Comparison operators: `>` greater, `<` less, `===` equal, `!==` not equal." },
              ],
              starter: { js: "const score = 72;\n// Log \"Pass\" if score is 50 or more, otherwise \"Try again\"\n" },
              challenge: {
                instructions: "Using `if`/`else`, log **Pass** when `score` is 50 or more, otherwise **Try again**.",
                editableFiles: ["js"],
                tests: [
                  { id: "out", description: "With score 72, the console shows Pass", code: "return ctx.logs.some(l=>l.trim()==='Pass') && !ctx.logs.some(l=>l.trim()==='Try again');", feedback: "Log Pass when the condition is true, and only that branch should run." },
                  { id: "if", description: "You used if and else", code: "return /\\bif\\s*\\(/.test(ctx.js) && /\\belse\\b/.test(ctx.js);", feedback: "Use both if (...) { } and else { }." },
                ],
                hints: ["if (score >= 50) { ... } else { ... }"],
              },
              quiz: [mcq("q1", "Which operator checks that two values are equal?", ["=", "==>", "===", "=>"], 2, "=== compares values. A single = assigns a value to a variable.")],
            },
          ],
        },
      ],
    },
    {
      title: "Reusable code",
      description: "Package logic into functions.",
      modules: [
        {
          title: "Functions",
          description: "Write code once, use it many times.",
          lessons: [
            {
              slug: "functions",
              title: "Functions",
              type: "challenge",
              objective: "Write a function and call it with different inputs.",
              minutes: 8,
              xp: 20,
              content: [
                { type: "markdown", text: "A **function** is a named recipe: code you write once and run whenever you want. It can take **parameters** (inputs) and **return** a result." },
                { type: "code", lang: "js", code: "function greet(name) {\n  return \"Hello, \" + name + \"!\";\n}\nconsole.log(greet(\"Ada\"));" },
              ],
              starter: { js: "// Write a function double(n) that returns n times 2\n\n\nconsole.log(double(4));" },
              challenge: {
                instructions: "Write a function named `double` that takes a number and **returns** it multiplied by 2. The starter already logs `double(4)`.",
                editableFiles: ["js"],
                tests: [
                  { id: "exists", description: "A function named double exists", code: "return typeof ctx.win.double==='function';", feedback: "Declare it with: function double(n) { ... }" },
                  { id: "works", description: "double(4) is 8 and double(10) is 20", code: "return ctx.win.double(4)===8 && ctx.win.double(10)===20;", feedback: "Use return n * 2; so the function gives the answer back." },
                  { id: "logged", description: "The console shows 8", code: "return ctx.logs.some(l=>l.trim()==='8');", feedback: "Run the code so double(4) is logged." },
                ],
                hints: ["return sends a value back to whoever called the function.", "function double(n) { return n * 2; }"],
              },
              quiz: [mcq("q1", "What does `return` do in a function?", ["Prints a value", "Sends a value back to the caller", "Repeats the function", "Deletes the function"], 1, "return hands a result back to the code that called the function. console.log only prints.")],
            },
          ],
        },
      ],
    },
  ],
};
