---
name: study-site
description: Use when making any study page, chapter notes page, revision or exam-prep artifact, or course study index — from slides, PDFs, past papers, tutorial sheets or just a topic name.
---

# Study Site

Build interactive, single-file HTML study pages, published as artifacts (or saved as `.html` files where artifacts aren't available). Every page is built from the **kit** in `assets/` (one CSS file and one engine script), so the standing features come for free and every course looks like one site.

| File | What it is |
|---|---|
| `assets/kit.css` | The whole design: top bar, hero band, contents rail, parts, notes, figures, labs, steppers, questions, revision tools, index cards |
| `assets/kit.js` | The engine. It works on plain markup and adds theme, progress, find, copy buttons, checks, flashcards, steppers, scroll restore |
| `assets/chapter.html` | Chapter page skeleton showing every component, with `{{placeholders}}` |
| `assets/index.html` | Course study index skeleton |
| `assets/example-widgets.js` | Example interactives from a computer-architecture course (cache, pipeline, forwarding, branch predictor and TLB heroes; address splitter; hit-or-miss quiz). Copy the patterns for new widgets |
| `scripts/inline.py` | `python3 scripts/inline.py page.html out.html` inlines kit.css/kit.js into `/*KIT_CSS*/` and `/*KIT_JS*/` and lists leftover placeholders |

## 0. Settings — edit these for yourself

| Setting | Value |
|---|---|
| Master index URL (hub that links every course) | `none` — set it to your hub's URL, or leave `none` to skip index updates |
| Default theme | `light` (the theme switch is always included) |
| Chapter navigation | Back link to the course study index only — no previous/next chapter links |
| Course colours | Each course's colour from its card on the master index. `none` = keep one accent for everything |

## 1. Ask first (one question round)

Ask only what isn't already clear:

1. **Is this for a course?** Which course and which chapter or chunk. Course pages get **revision tools and likely exam questions with full solutions**; a non-course page skips them.
2. **Where should it be listed?** Directly on the master index, inside a course study index (which one), or nowhere. Skip if the master index setting is `none`. **If it isn't listed on the master index, the page has no link back to it.**
3. If the course's study index URL isn't known, ask for it. The back link needs it.

If the user has saved notes on how they want a course taught (memory, project instructions, earlier messages), follow them over the defaults below.

## 2. Gather material before building

- Read every attached file fully: slides, notes, past papers, tutorial sheets.
- Collect the PYQs, tutorial questions and textbook back-exercises that belong to each topic, and the exact marks from the papers.
- Silently fix errors in the source material.
- Only then plan the parts: one `section.part` per sub-topic, small enough for one sitting.

## 3. Teaching rules (all subjects)

- Assume no prior knowledge. Build from basics, define every term the first time (use `.gl[data-tip]` tooltips for quick definitions), elaborate rather than compress.
- Order inside a part: **explanation → its diagram right after → "Reading the diagram" → worked example → questions → quick checks.** Never batch diagrams at the end, never ship a diagram without its explanation.
- Mark exam-important points with `.note.imp`, traps with `.note.mis`.
- **Questions use `.exq` and are laid out Given → What it wants → Solution (→ Answer)**, revealed step by step. Write the full question before it, never condensed. Tag the source in `data-tags` (`pp:EndSem 2025 Q3 · 10M`, `ex:Ex 4.8`). Answer every question.
- **Intuitive method first.** Solve the way a person would reason, not just the textbook formula. For any average (AMAT, CPI, multilevel caches, expected time) use a **probability-weighted table**: each outcome, its probability, its total time, then sum probability × time.
- **Quick checks:** at least 3 per part in `window.CHECKS` with `at:"<part id>"`, plausible distractors and a `why`. Entries without `at` go to "More practice" in the revision part.
- **Missing or incomplete past-paper questions:** write an estimated question modelled on it (`data-kind="Likely"`, tag `pp:Estimated · modelled on <Paper Year Qn>`) with a full solution. Never ask for the paper instead.
- **After the syllabus ends:** no "class is here" markers. Keep `.note.ahead` (label "Not in the lecture slides") only for textbook topics that were never taught.
- **Past-paper questions keep their exact wording.** Copy a PYQ word for word from the paper; never paraphrase it, shorten it or turn it into an MCQ while still tagging it with the paper. A practice question built from a PYQ is labelled as such and need not be an MCQ. If the paper is unreadable or missing, say so on the page (or write a clearly labelled estimated question).
- **One question, all its tags.** When a textbook exercise and a past-paper question are the same or nearly the same, show it once with both tags (e.g. `EndSem 2025 Q2(c)` + `Ex 4.10.3`); never write two copies.
- **Simulators never replace written questions.** The user does not use simulators, so every preset or scenario a simulator or hero widget loads must also appear on the page as a written question with a full solution, next to the topic it tests.
- Diagrams are inline SVG with the `g-*` classes (never ASCII). Anything that evolves step by step is a `.stepper`; pipeline/timing charts use `[data-pipe]` text rows.
- No study schedules or day plans.

## 4. Adapt by subject

| Subject type | Emphasis |
|---|---|
| **Theory / proofs** (theory of computation, discrete maths) | State diagrams for every automaton; steppers that trace input strings; proof templates (pumping lemma, reductions) as fill-in steps; many small examples |
| **Systems** (operating systems, computer architecture, networks) | Visual-first; a live hero simulator; steppers for pipelines, Gantt charts, page replacement, cache lookups; numericals step by step; textbook back-exercises (profs lift them directly) |
| **Languages / formal notation** (programming languages, compilers) | BNF/EBNF, parse trees and attribute grammars as SVG trees; regex built up piece by piece; tutorial questions inline |
| **Maths-heavy** (ML, stats) | Intuition first, then the derivation line by line; SVG plots; MathJax (commented block in the template) |
| **Descriptive / bio** (biology, management, humanities) | Past-paper driven: PYQs grouped by theme, model answers at exam length, flowcharts and comparison tables |

## 5. Chapter page: the markup contract

Start from `assets/chapter.html`. The engine reads these hooks:

| Piece | Markup | Engine adds |
|---|---|---|
| Body | `body[data-page][data-kind="chapter"][data-est=minutes]` | Storage key `ss2:<page>:*`; theme is global (`ss2:theme`) |
| Top bar | `header.top[data-top][data-back][data-code][data-label][data-crumb]` (empty) | Back link to the **course study index** (no prev/next links), % read + minutes left, find, eclipse theme switch, segment bar |
| Hero | `.band > .band-in`: kicker, `h1`, lede, `.facts`, `button.cta[data-continue]`, and `.sim[data-live]` | Continue button jumps to where you stopped; `WIDGETS.hero` draws a small animated demo of the chapter's main idea in `.sim` |
| Layout | `.wrap > aside.toc[data-toc-box] + main.read` | Contents rail with active part and ticks; bottom sheet on phones |
| Parts | `section.part[id][data-title][data-tick]` with `.part-h` (`.ix` kicker, `h2`, `p` minutes) | Done tick, progress segments, `h3` ids |
| Notes | `.note` + `imp` / `mis` / `assume` / `misprint` / `ahead`; `data-label` overrides | Icon and label |
| Figures | `figure.fig > .fig-b.fsc > svg.d` + `figcaption` | Copy-image button on hover |
| Labs | `.fig.lab > .lab-h (b + span.pill) + .lab-b` | Wire inputs in a `WIDGETS` entry |
| Steppers | `.stepper > .step[data-label]` | Tabs + prev/next |
| Pipelines | `[data-pipe]` rows `label \| IF ID EX* …` (`*` stall, `~` flushed, `^` highlight, `o` bubble) | Table (`window.renderPipe`) |
| Questions | `.exq[data-kind][data-tags] > .qx + .sol > section[data-h]` | Step-by-step reveal, show all, copy |
| Revision (course) | `.you[data-you]`, `dl.cheat` + `[data-copycheat]`, `.dk[data-dk]` (from `window.CARDS`), `[data-checks-rest]` | Score summary, copyable cheat sheet, flashcard deck (10+ cards) |
| Likely questions (course) | Final part `#likely` of `.exq[data-kind="Likely"]` | |

Script order: data (`CHECKS`, `CARDS`, `WIDGETS`) → kit.js → any old page script. A script that creates steppers or figures after the engine calls `KIT.wireSteppers(el)` / `KIT.wireFigs(el)`.

## 6. Design rules

- The kit's look: white page, bold coloured hero band, Instrument Sans (UI), Source Serif 4 (reading), JetBrains Mono (numbers, code). Light by default; eclipse-style theme switch (never an emoji toggle).
- **Course colour.** Chapter pages and the study index use the course's colour from its master index card. Set `--acc --acc-soft --acc-ink --band --band-ink --cta-ink` for both themes. Contrast first (≥ 4.5:1 for text on bg and on band): light = a darker shade, dark = a lighter tint. Example, orange `#D2632A` → light `--acc:#B4511D;--acc-soft:#FDF0E8;--band:#A9471A;--cta-ink:#6B2A0C`, dark `--acc:#F2A072;--acc-soft:#2B1B11;--band:#2A170C;--cta-ink:#2A170C`.
- Meaning colours stay fixed: gold = exam-important, red = mistake/miss, green = correct/hit/done.
- No gradients, no emoji. SVG text ≥ 12px at phone width; only CSS variables for colour.

## 7. Course study index pages

Start from `assets/index.html` (`data-kind="index"`: no progress UI, scroll position still remembered).

- Hero: course code + term, title, **professor**, and **one line** on which lectures it was built from. No intro paragraph, no topic breakdown, no exam pattern from the handout.
- **Modules** as a grid of cards (`.mgrid > a.mcard`): module number, title, sections, "Mark done" toggle. No status labels.
- **PYQ weightage** as its own section: average marks per module (`.wt` bars, with the questions behind each number) plus a per-paper table. Marks come from the papers themselves.
- **Past papers used:** chips with name and year only.
- Optional: textbook back-exercises table with links into the module pages. Every artifact made for the course is linked here.
- Back link to the master index only if the index is on it.

## 8. Build, publish, check

1. Copy the template, fill it, run `scripts/inline.py`; no `{{placeholders}}` may remain.
2. Publish as an artifact (republish to the existing URL when replacing a page).
3. Check in a headless browser at 1440px and 390px, both themes: no console errors, `scrollWidth` equals the viewport, every figure has a copy button, every stepper has tabs, every check has the right answer, every question has a solution.
4. Add the link to the master index or course index as chosen in step 1.
