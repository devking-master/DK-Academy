import { mcq, type SeedCourse } from "./types";

const page = "<h1>Hello</h1>\n<p class=\"intro\">Style me with CSS.</p>";

export const cssFundamentals: SeedCourse = {
  slug: "css-fundamentals",
  title: "CSS Fundamentals",
  description: "Turn plain HTML into a designed page. Learn selectors, color, spacing and the box model by changing a live page.",
  category: "web",
  difficulty: "beginner",
  objectives: ["Write CSS rules with selectors and declarations", "Style text and color", "Select elements by tag, class and id", "Explain the box model: content, padding, border, margin"],
  skills: ["CSS", "Selectors", "Color", "Box model"],
  estimatedHours: 3,
  accent: "indigo",
  order: 2,
  published: true,
  chapters: [
    {
      title: "Styling basics",
      description: "Your first rules.",
      modules: [
        {
          title: "Rules and selectors",
          description: "How CSS finds and styles elements.",
          lessons: [
            {
              slug: "what-is-css",
              title: "What is CSS?",
              type: "challenge",
              objective: "Write a CSS rule that changes how an element looks.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "**CSS** (Cascading Style Sheets) controls how HTML looks: colors, fonts, spacing, layout. HTML says *what* things are; CSS says *how they look*." },
                { type: "code", lang: "css", code: "h1 {\n  color: tomato;\n}", caption: "A rule: a selector (h1) and a declaration (property: value;)." },
                { type: "markdown", text: "The **selector** picks which elements to style. Inside the braces, each **declaration** is a `property: value;` pair." },
              ],
              starter: { html: page, css: "h1 {\n  \n}" },
              challenge: {
                instructions: "Make the `h1` text color **tomato** using the `color` property.",
                editableFiles: ["css"],
                tests: [{ id: "color", description: "The heading is tomato colored", code: "const c=ctx.win.getComputedStyle(ctx.doc.querySelector('h1')).color; return c==='rgb(255, 99, 71)';", feedback: "Inside h1 { }, write color: tomato; and don't forget the semicolon." }],
                hints: ["color: tomato;"],
              },
              quiz: [mcq("q1", "In `h1 { color: red; }`, what is `color`?", ["The selector", "A property", "A value", "An element"], 1, "color is the property. h1 is the selector and red is the value.")],
            },
            {
              slug: "selectors",
              title: "Classes and ids",
              type: "challenge",
              objective: "Target specific elements with class and id selectors.",
              minutes: 6,
              xp: 15,
              content: [
                { type: "markdown", text: "A tag selector styles *every* element of that type. To style specific ones, give them a `class` in HTML and select it with a dot." },
                { type: "code", lang: "css", code: ".intro {\n  font-size: 20px;\n}\n\n#title {\n  color: royalblue;\n}", caption: ".name selects a class. #name selects an id." },
                { type: "callout", tone: "tip", text: "Prefer classes for styling. They're reusable, while an id must be unique." },
              ],
              starter: { html: page, css: "/* Style only the paragraph with class intro */\n" },
              challenge: {
                instructions: "Use a class selector to make the paragraph with class `intro` have a `font-size` of **24px**.",
                editableFiles: ["css"],
                tests: [{ id: "size", description: "The .intro paragraph is 24px", code: "return ctx.win.getComputedStyle(ctx.doc.querySelector('.intro')).fontSize==='24px';", feedback: "Start the rule with .intro { and set font-size: 24px;" }, { id: "h1", description: "The heading size is unchanged", code: "return ctx.win.getComputedStyle(ctx.doc.querySelector('h1')).fontSize!=='24px';", feedback: "Only .intro should change. Don't style h1." }],
                hints: [".intro { font-size: 24px; }"],
              },
              quiz: [mcq("q1", "Which selector targets class “card”?", ["card", "#card", ".card", "*card"], 2, "A dot selects a class. A hash selects an id.")],
            },
          ],
        },
      ],
    },
    {
      title: "Color and space",
      description: "Make it look intentional.",
      modules: [
        {
          title: "Color and the box model",
          description: "Colors, padding, borders and margins.",
          lessons: [
            {
              slug: "colors",
              title: "Color and background",
              type: "challenge",
              objective: "Set text and background colors.",
              minutes: 5,
              xp: 10,
              content: [
                { type: "markdown", text: "`color` sets text color. `background-color` fills behind it. Colors can be names (`teal`), hex codes (`#0ea5e9`), or `rgb()`." },
                { type: "code", lang: "css", code: "body {\n  background-color: #0f172a;\n  color: white;\n}" },
              ],
              starter: { html: page, css: "body {\n  \n}" },
              challenge: {
                instructions: "Give `body` a `background-color` of **#0f172a** and a text `color` of **white**.",
                editableFiles: ["css"],
                tests: [
                  { id: "bg", description: "Background is #0f172a", code: "return ctx.win.getComputedStyle(ctx.doc.body).backgroundColor==='rgb(15, 23, 42)';", feedback: "Use background-color: #0f172a;" },
                  { id: "fg", description: "Text is white", code: "return ctx.win.getComputedStyle(ctx.doc.body).color==='rgb(255, 255, 255)';", feedback: "Use color: white;" },
                ],
                hints: ["Two declarations inside body { }, each ending in a semicolon."],
              },
              quiz: [mcq("q1", "Which property changes the color behind text?", ["color", "background-color", "text-color", "fill"], 1, "background-color paints the element's background. color is for the text itself.")],
            },
            {
              slug: "box-model",
              title: "The box model",
              type: "challenge",
              objective: "Use padding, border and margin to space elements.",
              minutes: 8,
              xp: 20,
              content: [
                { type: "markdown", text: "Every element is a box with four layers, from inside out: **content**, **padding** (space inside the border), **border**, and **margin** (space outside)." },
                { type: "code", lang: "css", code: ".card {\n  padding: 16px;\n  border: 2px solid teal;\n  margin: 24px;\n}" },
                { type: "callout", tone: "note", text: "Padding pushes content away from its own edge. Margin pushes *other elements* away." },
              ],
              starter: { html: "<div class=\"card\">A card</div>", css: ".card {\n  \n}" },
              challenge: {
                instructions: "Style `.card` with **20px** padding, a **2px solid** border (any color), and a **16px** margin.",
                editableFiles: ["css"],
                tests: [
                  { id: "pad", description: "Padding is 20px", code: "return ctx.win.getComputedStyle(ctx.doc.querySelector('.card')).paddingTop==='20px';", feedback: "Add padding: 20px;" },
                  { id: "border", description: "Border is 2px solid", code: "const s=ctx.win.getComputedStyle(ctx.doc.querySelector('.card')); return s.borderTopWidth==='2px' && s.borderTopStyle==='solid';", feedback: "Add border: 2px solid teal;" },
                  { id: "margin", description: "Margin is 16px", code: "return ctx.win.getComputedStyle(ctx.doc.querySelector('.card')).marginTop==='16px';", feedback: "Add margin: 16px;" },
                ],
                hints: ["Three declarations: padding, border, margin."],
              },
              quiz: [mcq("q1", "Which box-model layer is outermost?", ["Content", "Padding", "Border", "Margin"], 3, "From inside out: content, padding, border, margin.")],
            },
          ],
        },
      ],
    },
  ],
};
