import { mcq, type SeedCourse } from "./types";

export const htmlFundamentals: SeedCourse = {
  slug: "html-fundamentals",
  title: "HTML Fundamentals",
  description:
    "Learn the language every web page is built with. Write real HTML from your first minute: headings, links, images, lists, and forms.",
  category: "web",
  difficulty: "beginner",
  objectives: [
    "Explain what HTML is and how a browser reads it",
    "Structure a complete HTML document",
    "Use headings, paragraphs, links, images, and lists correctly",
    "Build an accessible form with labelled inputs",
  ],
  skills: ["HTML", "Semantics", "Links", "Images", "Lists", "Forms"],
  estimatedHours: 3,
  accent: "cyan",
  order: 1,
  published: true,
  chapters: [
    {
      title: "Getting started",
      description: "What HTML is and how a page is put together.",
      modules: [
        {
          title: "How the web reads HTML",
          description: "From text file to web page.",
          lessons: [
            {
              slug: "what-is-html",
              title: "What is HTML?",
              type: "challenge",
              objective: "Describe what HTML does and write your first element.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "Every web page you have ever visited is built from **HTML**: *HyperText Markup Language*. HTML does not make a page pretty or interactive. It describes what the content **is**: a heading, a paragraph, a link, an image." },
                { type: "markdown", text: "Think of a printed newspaper. Before anyone chooses fonts, an editor marks up the text: *this is the headline, this is a paragraph, this is a photo caption.* HTML is that markup, written for browsers." },
                { type: "code", lang: "html", code: "<h1>Hello, world</h1>", caption: "One HTML element: an opening tag, content, and a closing tag." },
                { type: "callout", tone: "tip", text: "You can't break anything here. Change the code, press Run, and see what happens." },
              ],
              starter: { html: "<!-- Write an h1 heading that says: About Me -->\n" },
              challenge: {
                instructions: "Your website needs a heading that introduces your profile. Create an `h1` element containing the text **About Me**.",
                editableFiles: ["html"],
                tests: [
                  { id: "h1-exists", description: "Your page has an h1 element", code: "return !!ctx.doc.querySelector('h1');", feedback: "Add an <h1> element. It starts with <h1> and ends with </h1>." },
                  { id: "h1-text", description: "The h1 says “About Me”", code: "const h=ctx.doc.querySelector('h1'); return !!h && h.textContent.trim()==='About Me';", feedback: "Check the text between the tags. It should read exactly: About Me" },
                ],
                hints: ["An element has an opening tag, content, and a closing tag.", "The closing tag has a forward slash: </h1>", "Try: <h1>About Me</h1>"],
              },
              quiz: [mcq("q1", "What does HTML describe?", ["How a page looks (colors and fonts)", "What the content of a page is", "How a page behaves when clicked", "Where a page is stored"], 1, "HTML describes the meaning and structure of content. CSS handles appearance and JavaScript handles behavior.")],
            },
            {
              slug: "document-structure",
              title: "The HTML document",
              type: "challenge",
              objective: "Write the skeleton every HTML page starts with.",
              minutes: 6,
              xp: 10,
              content: [
                { type: "markdown", text: "A full HTML page has a standard skeleton. Browsers expect it, and it keeps your page behaving the same everywhere." },
                { type: "code", lang: "html", code: "<!DOCTYPE html>\n<html lang=\"en\">\n  <head>\n    <title>My Page</title>\n  </head>\n  <body>\n    <h1>Hello</h1>\n  </body>\n</html>" },
                { type: "markdown", text: "- `<!DOCTYPE html>` tells the browser this is modern HTML.\n- `<html>` wraps everything. `lang` helps screen readers pick the right voice.\n- `<head>` holds information *about* the page, like its title. It isn't shown on the page.\n- `<body>` holds everything people actually see." },
              ],
              starter: { html: "<!DOCTYPE html>\n<html lang=\"en\">\n  <head>\n    \n  </head>\n  <body>\n    \n  </body>\n</html>" },
              challenge: {
                instructions: "Give the page a `<title>` of **My First Page** inside the `<head>`, and put an `<h1>` that says **Welcome** inside the `<body>`.",
                editableFiles: ["html"],
                tests: [
                  { id: "title", description: "The head contains a title “My First Page”", code: "const t=ctx.doc.querySelector('head > title'); return !!t && t.textContent.trim()==='My First Page';", feedback: "Put <title>My First Page</title> between <head> and </head>." },
                  { id: "h1", description: "The body contains an h1 “Welcome”", code: "const h=ctx.doc.querySelector('body > h1'); return !!h && h.textContent.trim()==='Welcome';", feedback: "Add <h1>Welcome</h1> between <body> and </body>." },
                ],
                hints: ["The title belongs in <head>, the heading in <body>.", "<title>My First Page</title>"],
              },
              quiz: [mcq("q1", "Where does the visible content of a page go?", ["Inside <head>", "Inside <body>", "Inside <title>", "Before <!DOCTYPE html>"], 1, "Everything people see lives in <body>. The <head> holds metadata such as the title.")],
            },
            {
              slug: "html-elements",
              title: "Elements and nesting",
              type: "predict",
              objective: "Read how elements nest inside each other.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "Elements can sit **inside** other elements. This is called *nesting*. Like boxes inside boxes, the inner element must be closed before the outer one." },
                { type: "code", lang: "html", code: "<p>I love <strong>learning</strong> to code.</p>", caption: "<strong> is nested inside <p>." },
                { type: "callout", tone: "warn", text: "Close elements in the reverse order you opened them: <p><strong>…</strong></p>, never <p><strong>…</p></strong>." },
              ],
              starter: { html: "<p>I love learning to code.</p>" },
              challenge: {
                instructions: "Make the word **learning** bold by wrapping it in a `<strong>` element, inside the paragraph.",
                editableFiles: ["html"],
                tests: [
                  { id: "strong", description: "A <strong> element sits inside the paragraph", code: "return !!ctx.doc.querySelector('p strong');", feedback: "Wrap just one word: <p>I love <strong>learning</strong> to code.</p>" },
                  { id: "text", description: "The strong text is “learning”", code: "const s=ctx.doc.querySelector('p strong'); return !!s && s.textContent.trim()==='learning';", feedback: "Only the word learning should be inside <strong>." },
                ],
                hints: ["Put <strong> right before the word and </strong> right after it."],
              },
              quiz: [
                {
                  id: "q1",
                  kind: "single",
                  prompt: "Which snippet is nested correctly?",
                  options: [
                    { id: "a", text: "<p><strong>Hi</p></strong>" },
                    { id: "b", text: "<p><strong>Hi</strong></p>" },
                    { id: "c", text: "<p><strong>Hi</p>" },
                    { id: "d", text: "<strong><p>Hi</strong></p>" },
                  ],
                  answer: ["b"],
                  explanation: "The inner element (<strong>) closes before the outer one (<p>).",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Content",
      description: "Text, links and images: the building blocks of most pages.",
      modules: [
        {
          title: "Text",
          description: "Headings and paragraphs.",
          lessons: [
            {
              slug: "headings",
              title: "Headings",
              type: "challenge",
              objective: "Use heading levels to give a page an outline.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "HTML has six heading levels, `<h1>` to `<h6>`. Use **one `h1`** for the page's main title and lower levels for sections beneath it, like a book's title, chapters, and sub-chapters." },
                { type: "code", lang: "html", code: "<h1>My Recipes</h1>\n<h2>Breakfast</h2>\n<h3>Pancakes</h3>" },
                { type: "callout", tone: "note", text: "Choose headings for meaning, not size. You'll control size with CSS later. Screen readers let people jump between headings, so the order matters." },
              ],
              starter: { html: "<!-- Build this outline: h1 Travel Blog, then two h2 sections -->\n" },
              challenge: {
                instructions: "Create an `<h1>` that says **Travel Blog**, followed by two `<h2>` headings: **Lagos** and **Accra**.",
                editableFiles: ["html"],
                tests: [
                  { id: "h1", description: "One h1 reads “Travel Blog”", code: "const h=ctx.doc.querySelectorAll('h1'); return h.length===1 && h[0].textContent.trim()==='Travel Blog';", feedback: "Use exactly one h1 with the text Travel Blog." },
                  { id: "h2", description: "Two h2 headings: Lagos and Accra", code: "const t=[...ctx.doc.querySelectorAll('h2')].map(e=>e.textContent.trim()); return t.length===2 && t[0]==='Lagos' && t[1]==='Accra';", feedback: "Add <h2>Lagos</h2> and then <h2>Accra</h2>." },
                ],
                hints: ["Headings are written in order from top to bottom.", "<h2>Lagos</h2>"],
              },
              quiz: [mcq("q1", "How many h1 elements should a typical page have?", ["As many as you like", "Exactly one", "None", "One per paragraph"], 1, "One h1 names the page's main topic. Lower levels organize the sections beneath it.")],
            },
            {
              slug: "paragraphs",
              title: "Paragraphs and line breaks",
              type: "challenge",
              objective: "Write paragraphs and understand how browsers treat whitespace.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "Body text goes in `<p>` elements. Browsers **collapse extra spaces and new lines** into a single space, so pressing Enter in your code will not create a new paragraph. Use a new `<p>` instead." },
                { type: "code", lang: "html", code: "<p>First paragraph.</p>\n<p>Second paragraph.</p>" },
                { type: "markdown", text: "For a line break inside a paragraph (like in an address) use `<br>`. It has no closing tag." },
              ],
              starter: { html: "<h1>About Me</h1>\n<!-- Add two paragraphs below -->\n" },
              challenge: {
                instructions: "Below the heading, add **two** `<p>` paragraphs. The first should mention your name and the second what you want to learn.",
                editableFiles: ["html"],
                tests: [
                  { id: "count", description: "There are at least two paragraphs", code: "return ctx.doc.querySelectorAll('p').length>=2;", feedback: "Each paragraph needs its own <p>…</p>." },
                  { id: "content", description: "Both paragraphs contain text", code: "return [...ctx.doc.querySelectorAll('p')].slice(0,2).every(p=>p.textContent.trim().length>3);", feedback: "Write a sentence inside each paragraph." },
                ],
                hints: ["<p>Hi, I'm Ada.</p>"],
              },
              quiz: [mcq("q1", "You press Enter twice between two lines of text inside one <p>. What does the browser show?", ["Two paragraphs", "A blank line", "One line with a single space", "An error"], 2, "Browsers collapse whitespace. Use separate <p> elements or <br> to break lines.")],
            },
          ],
        },
        {
          title: "Links and media",
          description: "Attributes, links and images.",
          lessons: [
            {
              slug: "attributes",
              title: "Attributes",
              type: "challenge",
              objective: "Add extra information to an element with attributes.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "**Attributes** give an element extra settings. They live in the opening tag as `name=\"value\"` pairs." },
                { type: "code", lang: "html", code: "<p id=\"intro\" class=\"highlight\">Hello!</p>", caption: "id and class are attributes." },
                { type: "markdown", text: "Two you'll use constantly: `id` (a unique name for one element) and `class` (a shared label for many elements). CSS and JavaScript use them to find elements." },
              ],
              starter: { html: "<h1>Profile</h1>" },
              challenge: {
                instructions: "Give the `<h1>` an `id` attribute with the value **title**.",
                editableFiles: ["html"],
                tests: [{ id: "id", description: "The h1 has id=\"title\"", code: "const h=ctx.doc.querySelector('h1'); return !!h && h.id==='title';", feedback: "Put the attribute inside the opening tag: <h1 id=\"title\">" }],
                hints: ["Attributes go inside the opening tag only, after the element name."],
              },
              quiz: [mcq("q1", "Where do attributes go?", ["In the closing tag", "In the opening tag", "Between the tags", "In the <head>"], 1, "Attributes are written inside the opening tag, e.g. <p class=\"note\">.")],
            },
            {
              slug: "links",
              title: "Links",
              type: "challenge",
              objective: "Connect pages together with the anchor element.",
              minutes: 6,
              xp: 15,
              content: [
                { type: "markdown", text: "The link, or *anchor*, element is `<a>`. Its `href` attribute says where the link goes. The text between the tags is what people click." },
                { type: "code", lang: "html", code: "<a href=\"https://developer.mozilla.org\">Learn on MDN</a>" },
                { type: "callout", tone: "tip", text: "Write link text that makes sense on its own. “Read the MDN guide” beats “click here”." },
              ],
              starter: { html: "<p>My favorite docs site is below.</p>\n" },
              challenge: {
                instructions: "Add a link with the text **MDN Web Docs** that points to `https://developer.mozilla.org`.",
                editableFiles: ["html"],
                tests: [
                  { id: "a", description: "There is an <a> element", code: "return !!ctx.doc.querySelector('a');", feedback: "Use <a href=\"…\">text</a>." },
                  { id: "href", description: "It links to https://developer.mozilla.org", code: "const a=ctx.doc.querySelector('a'); return !!a && a.getAttribute('href').replace(/\\/$/,'')==='https://developer.mozilla.org';", feedback: "Check the href value. It should be https://developer.mozilla.org" },
                  { id: "text", description: "The link text is “MDN Web Docs”", code: "const a=ctx.doc.querySelector('a'); return !!a && a.textContent.trim()==='MDN Web Docs';", feedback: "The words between <a> and </a> should read MDN Web Docs." },
                ],
                hints: ["The destination goes in href, the clickable words go between the tags.", "<a href=\"https://developer.mozilla.org\">MDN Web Docs</a>"],
              },
              quiz: [mcq("q1", "Which attribute holds a link's destination?", ["src", "link", "href", "url"], 2, "href (hypertext reference) is the attribute that tells <a> where to go.")],
            },
            {
              slug: "images",
              title: "Images",
              type: "challenge",
              objective: "Show an image and describe it for people who can't see it.",
              minutes: 6,
              xp: 15,
              content: [
                { type: "markdown", text: "The `<img>` element shows an image. It's a *void* element: no closing tag, no content. Two attributes matter most: `src` (where the file is) and `alt` (a text description)." },
                { type: "code", lang: "html", code: "<img src=\"cat.jpg\" alt=\"A grey cat asleep on a sofa\">" },
                { type: "callout", tone: "note", text: "`alt` text is read aloud by screen readers and shown if the image fails to load. Describe what the image shows, briefly." },
              ],
              starter: { html: "<!-- Use this tiny inline image as the src -->\n<!-- data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='80'%3E%3Crect width='120' height='80' fill='%2322d3ee'/%3E%3C/svg%3E -->\n" },
              challenge: {
                instructions: "Add an `<img>` using the `data:` address from the comment as its `src`, with `alt` text **Cyan rectangle**.",
                editableFiles: ["html"],
                tests: [
                  { id: "img", description: "There is an <img> with a src", code: "const i=ctx.doc.querySelector('img'); return !!i && !!i.getAttribute('src');", feedback: "Add <img src=\"…\" alt=\"…\">." },
                  { id: "alt", description: "Its alt text is “Cyan rectangle”", code: "const i=ctx.doc.querySelector('img'); return !!i && i.getAttribute('alt')==='Cyan rectangle';", feedback: "Add alt=\"Cyan rectangle\" to the img." },
                ],
                hints: ["Copy the data:image… text from the comment into src=\"\".", "img has no closing tag."],
              },
              quiz: [mcq("q1", "What is the alt attribute for?", ["Making the image bigger", "A text description of the image", "The image's file name", "Linking the image to another page"], 1, "alt gives a text alternative for people using screen readers and for when an image fails to load.")],
            },
          ],
        },
      ],
    },
    {
      title: "Structure and input",
      description: "Group information with lists and collect it with forms.",
      modules: [
        {
          title: "Lists",
          description: "Ordered and unordered lists.",
          lessons: [
            {
              slug: "lists",
              title: "Lists",
              type: "challenge",
              objective: "Group related items with ordered and unordered lists.",
              minutes: 6,
              xp: 15,
              content: [
                { type: "markdown", text: "Use `<ul>` for a bulleted (unordered) list, `<ol>` for a numbered (ordered) one. Each item is an `<li>`. The only things allowed directly inside a list are `<li>` elements." },
                { type: "code", lang: "html", code: "<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>" },
                { type: "markdown", text: "Choose `<ol>` when the order matters (steps in a recipe) and `<ul>` when it doesn't (a shopping list)." },
              ],
              starter: { html: "<h2>Steps to make tea</h2>\n" },
              challenge: {
                instructions: "Below the heading, create an **ordered** list with three steps: **Boil water**, **Add tea**, **Wait**.",
                editableFiles: ["html"],
                tests: [
                  { id: "ol", description: "There is an <ol>", code: "return !!ctx.doc.querySelector('ol');", feedback: "Steps have an order, so use <ol>." },
                  { id: "li", description: "It has three <li> items", code: "return ctx.doc.querySelectorAll('ol > li').length===3;", feedback: "Put each step in its own <li> directly inside the <ol>." },
                  { id: "text", description: "Items read Boil water, Add tea, Wait", code: "const t=[...ctx.doc.querySelectorAll('ol > li')].map(e=>e.textContent.trim()); return t.join('|')==='Boil water|Add tea|Wait';", feedback: "Check the wording and order of each item." },
                ],
                hints: ["<ol> wraps the whole list; <li> wraps one item."],
              },
              quiz: [mcq("q1", "Which element makes a numbered list?", ["<ul>", "<ol>", "<li>", "<nl>"], 1, "<ol> is an ordered list. Browsers number its items automatically.")],
            },
          ],
        },
        {
          title: "Forms",
          description: "Collect input from people.",
          lessons: [
            {
              slug: "forms",
              title: "Forms",
              type: "challenge",
              objective: "Build a labelled form field and a submit button.",
              minutes: 8,
              xp: 20,
              content: [
                { type: "markdown", text: "Forms let people send information. A `<form>` wraps the fields. Each field is usually an `<input>` paired with a `<label>` that says what to type." },
                { type: "code", lang: "html", code: "<form>\n  <label for=\"email\">Email</label>\n  <input id=\"email\" name=\"email\" type=\"email\">\n  <button type=\"submit\">Sign up</button>\n</form>" },
                { type: "callout", tone: "tip", text: "Link a label to its input by matching the label's `for` with the input's `id`. Clicking the label then focuses the input, and screen readers announce it." },
              ],
              starter: { html: "<form>\n  \n</form>" },
              challenge: {
                instructions: "Inside the form, add a `<label>` reading **Name** connected to a text `<input>` (use `id=\"name\"`), and a `<button>` that says **Send**.",
                editableFiles: ["html"],
                tests: [
                  { id: "input", description: "There is a text input with id “name”", code: "const i=ctx.doc.querySelector('form input#name'); return !!i && (i.type==='text');", feedback: "Add <input id=\"name\" name=\"name\" type=\"text\">." },
                  { id: "label", description: "A label for “name” reads Name", code: "const l=ctx.doc.querySelector('form label[for=\"name\"]'); return !!l && l.textContent.trim()==='Name';", feedback: "Add <label for=\"name\">Name</label>. The for value must match the input's id." },
                  { id: "button", description: "A button says Send", code: "const b=ctx.doc.querySelector('form button'); return !!b && b.textContent.trim()==='Send';", feedback: "Add <button>Send</button> inside the form." },
                ],
                hints: ["The label's for and the input's id must match exactly.", "<label for=\"name\">Name</label>\n<input id=\"name\" name=\"name\" type=\"text\">"],
              },
              quiz: [mcq("q1", "How do you connect a <label> to an <input>?", ["Put them on the same line", "label's for matches the input's id", "Give both the same class", "Nest them in a <div>"], 1, "The label's for attribute must equal the input's id. That link is what makes clicking the label focus the field.")],
            },
          ],
        },
      ],
    },
  ],
};
