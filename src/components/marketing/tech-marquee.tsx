const TECH = [
  { name: "HTML5", cls: "font-extrabold tracking-tight" },
  { name: "CSS3", cls: "font-semibold italic" },
  { name: "JavaScript", cls: "font-bold" },
  { name: "React", cls: "font-medium tracking-wide" },
  { name: "Node.js", cls: "font-extrabold" },
  { name: "MongoDB", cls: "font-semibold tracking-tight" },
  { name: "TypeScript", cls: "font-bold tracking-tight" },
  { name: "Git", cls: "font-extrabold" },
];

export function TechMarquee() {
  const row = [...TECH, ...TECH];
  return (
    <div
      className="relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
      aria-label="Technologies you will learn"
    >
      <ul className="marquee flex w-max items-center gap-16">
        {row.map((t, i) => (
          <li key={i} aria-hidden={i >= TECH.length} className={`text-2xl text-subtle/80 ${t.cls}`}>
            {t.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
