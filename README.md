# claude-skills-ranjit

Agent Skills I use with Claude. Each folder is one skill: a `SKILL.md` with instructions, plus any assets it needs.

![study-site demo: a chapter page with a live cache simulator on desktop, and a data-hazards page in dark mode on a phone](docs/study-site-demo.png)

## Skills

| Skill | What it does |
|---|---|
| [study-site](study-site/) | Turns slides, PDFs, past papers or a topic into an interactive single-file study page built on a small design kit: a coloured hero band with a live animated demo of the chapter's main idea, a contents rail with progress, step-through SVG diagrams and pipeline charts, interactive labs, quick checks after every part, and past-paper questions solved Given → What it wants → Solution, revealed step by step. Course pages add a cheat sheet, flashcards and likely exam questions; course study indexes get module cards, PYQ weightage and past papers. Light/dark theme switch, scroll restore, find, copy-image buttons, phone friendly. Teaching style adapts to the subject. |

## Install

**Claude.ai** — zip the skill folder (e.g. `study-site/`) and upload it under **Settings → Skills**.

**Claude Code** — copy the folder into your skills directory:

```bash
git clone https://github.com/Ranjit-choudhary/claude-skills-ranjit.git
cp -r claude-skills-ranjit/study-site ~/.claude/skills/        # all projects
# or: cp -r claude-skills-ranjit/study-site .claude/skills/    # one project
```

Then just ask, e.g. *"Make a study page for operating systems chapter 9, virtual memory"* and attach your material, or call it with `/study-site`.

## Customise

Open `study-site/SKILL.md` and edit the **Settings** table at the top (master index URL, default theme, course colours).

The kit lives in `study-site/assets/`:

| File | Purpose |
|---|---|
| `kit.css`, `kit.js` | The design and the engine (theme, progress, find, copy buttons, checks, flashcards, steppers, scroll restore) |
| `chapter.html`, `index.html` | Page skeletons with `{{placeholders}}` showing every component |
| `example-widgets.js` | Example live simulators and practice widgets |

`study-site/scripts/inline.py page.html out.html` inlines the kit into a finished single-file page.

## License

MIT
