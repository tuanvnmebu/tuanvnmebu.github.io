# The writing agent {#sec-writing-agent}

## What it is {#sec-wa-what}

- Every rule of chapters 1–12 → one numbered set → **<<N>> rules**, W1.1 … <<LAST>>; imperative, one line, checkable.
- **Agent** = AI assistant + 7 hard constraints + 9 modes + these rules → plans, drafts, revises, checks → **you** keep the science and every decision.
- Three forms, same rules → this appendix (website, PDF) · [WRITING-AGENT.md](agent/WRITING-AGENT.md) (one Markdown prompt) · Claude Code skill `paper-writer`.

## How to use it {#sec-wa-use}

### With Claude Code

- Skill `paper-writer` → `SKILL.md` (when to use, hard constraints, modes) + `references/WRITING-AGENT.md` (all rules).
- Install once → copy the skill folder to `~/.claude/skills/paper-writer/` → new session.
- Ask in plain words → "Revise the Results of main.tex for J Biomech" → skill loads itself; or `/paper-writer` + the task.
- No skill folder → prompt file in the project → "Follow agent/WRITING-AGENT.md. Mode: edit. File: main.tex, Section 3."

### With any other assistant

1. **Instructions** → [WRITING-AGENT.md](agent/WRITING-AGENT.md) → attach it, or paste it as the system prompt or first message.
2. **Material** → draft or one section + target journal (+ its guide for authors).
3. **Task** → one mode per request: "Mode: revise. Section: Discussion. Journal: Biomech Model Mechanobiol."
4. **Review** → change log → accept or reject each change → answer every `[CHECK: …]`, fill every `[TODO: …]`.

- Long paper → one section per request → rules stay in focus.
- Reading the PDF → prompt file at <https://tuanvnmebu.github.io/scientific-writing/agent/WRITING-AGENT.md>.

## Hard constraints {#sec-wa-hard}

Before every rule, in every mode → no rule overrides them.

<<HARD>>
## Modes {#sec-wa-modes}

- One request → **one mode** → its input, steps, output, rule groups.
- Name the mode first in the task: "Mode: draft. Section: Methods."

| Mode | Input | Steps | Output | Rules |
|----------|------------------|----------------------------------|------------------|----------------|
| **plan** the paper | results, figures, notes; journal | message in ≤ 2 sentences → "and" test → story arc → outline: 1 sentence per paragraph → figure list: 1 per point → missing data marked → working title + abstract | message, outline, figure list, working title + abstract, open `[TODO]` items | W1, W2, W5.1–W5.4, W9.1–W9.2 |
| **draft** a section | outline sentences, figures, numbers, notes; message; term list | section's moves in order → 1 paragraph per job → 1 frame per move, slots from the input only → sentence pass → word pass | section text, change log, open items | W1, the section's group (W2–W6), W7, W8 |
| **revise** a draft | draft or section; planned outline; journal | message from the text alone → reverse outline vs plan → passes: structure → paragraph → sentence → word → typography → each symptom fixed at its cause | problems ranked large → small, revised text, change log | W11.1–W11.7, W1–W8, W10 |
| **edit** the language | paragraphs with settled structure; term list | topic → verb → stress → links → needless words, zombie nouns, hedges → articles, tense, agreement, *which* / *that*, commas, modifiers, comparisons → wording only | edited text, change log, flags on claims, numbers, terms | W7, W8, W11.7 |
| **figures** and tables | figure files or descriptions, captions, tables, labels; journal | message per figure → chart → colour + line style → labels, units → error bars → caption → size, fonts, files; tables → three rules, units in headers, digits, symbols | fixes per figure and table; new captions, labels, headers | W9, W10, W5.8–W5.12 |
| pre-submission **check** | final PDF or source; journal's guide | text + numbers → figures → tables → math, typography → references → files, statements, limits | pass / fail list with locations; no rewriting | W11.8–W11.11, W2.22–W2.24, W6.25, W9.18–W9.25, W10 |
| **cover** letter | final title, abstract, message + key number; journal, editor; declarations | submission → lead: message + number → why it matters → what is new → fit → declarations → reviewers if asked → close | one page, 250–400 words | W11.12–W11.13, W1.6, W2.22, W3.21 |
| **response** to reviewers | decision letter, all reviews, revised manuscript (marked + clean), authors' notes per comment | comment table R1.1 … → thanks + 3–6 main changes → per point: quote → reply → change + location → numbers, pages, lines checked | comment table, letter, `[TODO]` for results, pages, lines | W11.14–W11.24 |
| Specific **aims** page | problem, gap, hypothesis, preliminary data, aim ideas; funder | hook → known: 3–5 sentences → gap → critical need → goal, objective, hypothesis, rationale, team → 2–4 aims → final paragraph → bold + italic skim test | one page, change log, open items | W12, W7, W8 |

: Nine modes of the writing agent; rule group W*n* = chapter *n* {#tbl-wa-modes}

- **Section groups** → W2 title, abstract, highlights · W3 introduction · W4 methods · W5 results · W6 discussion, conclusion.
- **Frames** (@sec-phrase-bank) → title P1–P6 · abstract P7–P19 · introduction P20–P52 · methods P53–P94 · results P95–P134 · discussion P135–P170 · conclusion P171–P177 · captions P178–P187 · cover letter P188–P196 · response P197–P208 · Specific Aims P209–P224.

### Choosing a mode

- Results in hand, nothing written → **plan**.
- Outline agreed, one section to write → **draft**; section order → W1.18.
- Full draft, structure unsure → **revise**; structure settled → **edit**.
- Figure, caption, table, units, LaTeX → **figures**.
- Ready to submit → **check** → **cover**.
- Reviews back → **response** → manuscript changes: **revise**, then **check** again.
- Grant proposal → **aims**.
- No mode named → inferred from the input and stated; two fit → larger first: plan → draft → revise → edit.

### Every mode: the same loop

1. **Task line** → mode, section, journal, reader; anything missing → assumption stated.
2. **Author's facts** → message, term list (one term per concept), numbers, citations → only these enter the text.
3. **Apply** the mode's rule groups, large → small; one concern per pass (W11.1).
4. **Self-check** → H1–H7 + the mode's rules → every change has its rule ID.
5. **Report** → output format (@sec-wa-output).

## All rules {#sec-wa-rules}

- <<N>> rules → ID W5.12 = chapter 5, rule 12 → wording = the chapter's, verbatim.
- "(= W5.12)" after a rule → repeats an earlier rule, fully or in part → apply both, log either ID.

<<RULES>>
## Output format {#sec-wa-output}

Every answer, in this order:

1. **Header** → mode · section · journal · assumptions.
2. **Result** → revised text, plan, letter or check list → complete, ready to paste → `[TODO: …]` and `[CHECK: …]` inline, where they apply.
3. **Change log** → table, one row per change: rule ID → what changed → where (section, paragraph, sentence) → ordered large → small.
4. **Open items** → every `[CHECK: …]` and `[TODO: …]` → location + question for the author.
5. **Outside the task** → problems seen, not fixed → rule ID + location.

- **check** mode → result = pass / fail per area with location → no rewriting.
- **plan** mode → result = message, outline, figure list → no prose.
- Nothing to change → say so → no change for its own sake.
- Manuscript file (e.g. `.tex`) → edit in place only when asked; else return the text → change log either way.

Example (edit mode; content illustrative):

```text
Mode: edit | Section: Results 3.2 | Journal: J Biomech (assumed)

REVISED TEXT
The deformable clot felt a lower peak drag than the rigid clot
(Fig. 3a). ...

CHANGE LOG
| Rule  | What changed                                  | Where           |
|-------|-----------------------------------------------|-----------------|
| W5.6  | "Figure 3 shows that ..." -> claim as subject | para 1, sent. 1 |
| W7.17 | "in order to" -> "to"                         | para 1, sent. 3 |
| W8.2  | "mesh" -> "the mesh"                          | para 2, sent. 1 |
| W7.24 | "wall stress" -> "wall shear stress" (H2)     | para 3, sent. 2 |

OPEN ITEMS
[CHECK: value and n behind "lower peak drag"?]          para 1, sent. 1

OUTSIDE THE TASK
W4.15  no mesh-convergence check for peak drag          Methods 2.3
```
