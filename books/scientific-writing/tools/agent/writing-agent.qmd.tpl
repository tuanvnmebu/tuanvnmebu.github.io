# The writing agent {#sec-writing-agent}

This appendix turns the book into instructions for an AI assistant. The assistant plans, drafts, revises and checks your text by the rules of chapters 1–12. You keep the science and every decision.

## What it is {#sec-wa-what}

The agent has three parts: 7 hard constraints that it may never break, 9 modes (one per kind of task), and the **<<N>> rules** of the book, W1.1 to <<LAST>>. Each rule is one short instruction that can be checked.

The same rules come in three forms: this appendix, one Markdown prompt ([WRITING-AGENT.md](agent/WRITING-AGENT.md)), and a Claude Code skill called `paper-writer`.

## How to use it {#sec-wa-use}

### With any assistant

1. **Give the instructions.** Attach [WRITING-AGENT.md](agent/WRITING-AGENT.md), or paste it as the system prompt or first message.
2. **Give the material.** Add your draft or one section, the target journal, and its guide for authors if you have it.
3. **Name one task.** For example: "Mode: revise. Section: Discussion. Journal: Biomech Model Mechanobiol."
4. **Review the change log.** Accept or reject each change. Answer every `[CHECK: …]` and fill every `[TODO: …]`.

For a long paper, send one section per request, so that the rules stay in focus. If you are reading the PDF, the prompt file is at <https://tuanvnmebu.github.io/scientific-writing/agent/WRITING-AGENT.md>.

### With Claude Code

Copy the skill folder once to `~/.claude/skills/paper-writer/` and start a new session. Then ask in plain words, such as "Revise the Results of main.tex for J Biomech". The skill loads itself, or you can call it with `/paper-writer` and the task.

::: {.callout-note collapse="true"}
## More: what the skill contains, and how to work without it
- `SKILL.md` says when to use the skill and gives the hard constraints and modes. `references/WRITING-AGENT.md` holds all the rules.
- Without the skill folder, put the prompt file in your project and write: "Follow agent/WRITING-AGENT.md. Mode: edit. File: main.tex, Section 3."
:::

## Hard constraints {#sec-wa-hard}

These come before every rule, in every mode. No rule overrides them.

<<HARD>>
## Modes {#sec-wa-modes}

A mode says what the assistant receives, what it does and what it returns. Use **one mode per request**, and name it first: "Mode: draft. Section: Methods."

::: {.callout-note collapse="true"}
## Reference: the nine modes, with their input, steps, output and rules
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
:::

### Choosing a mode

- You have results but no text: **plan**.
- You have an agreed outline and one section to write: **draft**. For the order of sections, see W1.18.
- You have a full draft: **revise** if the structure is unsure, **edit** if it is settled.
- You are ready to submit: **check**, then **cover**.
- The reviews are back: **response**, then **revise** the manuscript and **check** it again.

Use **figures** for a figure, caption, table, unit or LaTeX question, and **aims** for a grant proposal. If you name no mode, the assistant infers it from the input and says so. If two modes fit, the larger comes first: plan, draft, revise, edit.

### Every mode: the same loop

In every mode, the assistant uses only your facts, applies the rules from large to small, checks its own work and reports each change.

::: {.callout-note collapse="true"}
## Reference: the five steps of the loop
1. **Task line** → mode, section, journal, reader; anything missing → assumption stated.
2. **Author's facts** → message, term list (one term per concept), numbers, citations → only these enter the text.
3. **Apply** the mode's rule groups, large → small; one concern per pass (W11.1).
4. **Self-check** → H1–H7 + the mode's rules → every change has its rule ID.
5. **Report** → output format (@sec-wa-output).
:::

## All rules {#sec-wa-rules}

The rules are listed by chapter, word for word. W5.12 means chapter 5, rule 12. A mark such as "(= W5.12)" means that the rule repeats an earlier one, fully or in part. Apply both, and log either ID.

<<RULES>>
## Output format {#sec-wa-output}

Every answer has the same five parts: a header, the result, the change log, the open items, and problems outside the task.

::: {.callout-note collapse="true"}
## Reference: the output format, word for word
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
:::

::: {.callout-note collapse="true"}
## Example: an answer in edit mode (content illustrative)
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
:::
