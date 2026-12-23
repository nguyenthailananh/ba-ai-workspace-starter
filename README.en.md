# BA AI Workspace Starter

> [🇻🇳 Tiếng Việt](README.md) · 🇬🇧 English

A starter kit for writing business analysis (BA) documents with **Claude Code**: 17 skills chained along the BA workflow, working rules between the AI and the BA, a hook that logs document history, every document bilingual Vietnamese – English with traceability codes throughout.

Real-world example: [Personal Finance Assistant](https://github.com/nguyenthailananh/Personal-Finance-Assistant).

## 1. BA workflow & skills

```
 /feature-discovery ──► /product-scope ──► /feature-list ──► [overview diagrams] ──► /srs
   (per feature)          (whole product)    (whole product)  (whole product)         │
       ┌──────────────────────────────────────────────────────────────────────────────┘
       ▼
 /diagram-userflow ──► /wireframe ──► /user-story ──► /frd + [flow diagrams] ──► /test-cases
 (per feature)                                         (per function)             │
       ┌──────────────────────────────────────────────────────────────────────────┘
       ▼
 History / Versions
```

`[overview diagrams]` = 4a use case, 4b BPMN, 4c ERD — the product-level diagrams the SRS needs (IEEE 29148), run on their own or called by `/srs` (the BA picks which diagrams to draw). `4g` user flow is drawn after the SRS, before wireframes. `[flow diagrams]` = 4d–4f, drawn per function while writing the FRD. Every diagram follows the global standard (UML 2.5, BPMN 2.0, crow's foot); each diagram has one source only, other documents just link to it. Chosen via [diagram-selection.md](.claude/rules/diagram-selection.md).

Each step is a skill; each skill reads the previous steps' output as its source. `BR / MSG / Q / DEC / F / FR / NFR / SCR` codes stay unchanged throughout for traceability.

| # | Skill (spec) | Usage | What it does | Output saved to | Status |
|---|---|---|---|---|---|
| 1 | [/feature-discovery](.claude/skills/feature-discovery/SKILL.md) | `/feature-discovery <feature or idea>` | Digs into a module's idea before writing requirements: who uses it, what problem, how competitors do it, which rules, what is still unclear. The AI proposes first, the BA corrects over 6 rounds | `docs/{feature}/discovery/` | Complete |
| 2 | [/product-scope](.claude/skills/product-scope/SKILL.md) | `/product-scope` | Looks at the whole product: how many modules, what each does / does not do, how modules connect | `docs/_product/product-scope.md` | Complete |
| 3 | [/feature-list](.claude/skills/feature-list/SKILL.md) | `/feature-list` | Splits each module into coded functions (F1.01…), ranks them Must / Should / Could, records dependencies, tracks which documents each function has | `docs/_product/feature-list.md` | Complete |
| 4a | [/diagram-usecase](.claude/skills/diagram-usecase/SKILL.md) | `/diagram-usecase` | Who can do what with the product — UML 2.5 | `docs/_product/diagrams/{product}-usecase.md` | Complete |
| 4b | [/diagram-bpmn](.claude/skills/diagram-bpmn/SKILL.md) | `/diagram-bpmn` | Business process in BPMN 2.0: lanes per role, each external service its own pool linked by message flows, steps, decision points; downloadable .bpmn file opens in Camunda / Bizagi | `docs/_product/diagrams/{product}-bpmn.md` | Complete |
| 4c | [/diagram-erd](.claude/skills/diagram-erd/SKILL.md) | `/diagram-erd` | Which groups of information the product stores and how they relate (e.g. one customer has many orders) — crow's foot notation, one shared diagram | `docs/_product/diagrams/{product}-erd.md` | Complete |
| 4d | [/diagram-activity](.claude/skills/diagram-activity/SKILL.md) | `/diagram-activity <feature>` | Flow of one function with branches, UML notation (● start, ◉ end, diamonds for decision / merge, numbered steps); who does each step is in the table | `docs/{feature}/diagrams/{feature}-activity.md` | Complete |
| 4e | [/diagram-sequence](.claude/skills/diagram-sequence/SKILL.md) | `/diagram-sequence <feature>` | Exchanges over time between the app and an external service: what is sent, how long to wait, what happens on timeout / error — UML 2.5 | `docs/{feature}/diagrams/{feature}-sequence.md` | Complete |
| 4f | [/diagram-state](.claude/skills/diagram-state/SKILL.md) | `/diagram-state <feature>` | An object's states and which transitions are allowed / forbidden (e.g. an order: Awaiting payment → Delivered / Cancelled); has a start and an end point | `docs/{feature}/diagrams/{feature}-state.md` | Complete |
| 4g | [/diagram-userflow](.claude/skills/diagram-userflow/SKILL.md) | `/diagram-userflow <feature>` | A module's screens and how users move between them, including on errors; pre-split into flows for wireframing; start in green, end in red, numbered steps | `docs/{feature}/diagrams/{feature}-userflow.md` | Complete |
| 5 | [/srs](.claude/skills/srs/SKILL.md) | `/srs [module]` | Requirements spec for the whole product: what the system must do (FR), how well (NFR), rules, errors, messages. Asks first which module to detail; when done, asks which product-level diagrams to draw | `docs/_product/srs/` | Complete |
| 6 | [/wireframe](.claude/skills/wireframe/SKILL.md) | `/wireframe <feature> [flow number]` | Draws each screen's layout following the user flow's flows — numbered ASCII sketch, element table (fields, buttons, validation, navigation, MSG errors), screen states; also draws on Figma when connected. `/preview` and `/export` show each screen's Figma frame image (drawn from the ASCII when there is none) | `docs/{feature}/wireframes/` | Complete |
| 7 | [/user-story](.claude/skills/user-story/SKILL.md) | `/user-story <feature>` | Requirements from the user's view: "As a user, I want… so that…", with acceptance criteria Given / When / Then — the conditions for "done right" | `docs/{feature}/userstories/` | Complete |
| 8 | [/frd](.claude/skills/frd/SKILL.md) | `/frd <feature>` | Specifies each function in detail: what the user taps, what the app does step by step, where each error branches, data fields, messages; when done, asks which flow diagrams to draw (4d–4f) | `docs/{feature}/frd/` | Complete |
| 9 | [/test-cases](.claude/skills/test-cases/SKILL.md) | `/test-cases <feature>` | Turns the FRD + user stories into test scripts for QA: what to do, with which data, what counts as a pass; covers main flow, errors, boundary values, states. Gaps are marked "Need BA input", never invented. Comes with a review HTML page | `docs/{feature}/test/testcases/` | Complete |
| 10 | [/preview](.claude/skills/preview/SKILL.md) | `/preview` · `/preview <feature>` | Gathers documents into one HTML page for easy reading: contents, each document's status, real rendered diagrams (drawn at the `> Diagram:` link line; the function tree stays as text), FR / BR / MSG / US / TC codes clickable to jump to their definition. **`/preview`** (nothing after it) → **product-level preview** (product documents only, no feature documents); **`/preview <feature>`** (e.g. `/preview {feature-1}`; slug, module name or F code all work) → **that feature only**, with its part of the SRS. Each run deletes that mode's old preview files and generates new ones. Run any time | `docs/_product/{product}-preview.html` · `docs/{feature}/{feature}-preview.html` | Complete |
| 11 | [/export](.claude/skills/export/SKILL.md) | `/export` · `/export <feature>` | Exports the document package as an A4 **PDF** to print / send to stakeholders: cover page (product name, scope, export date, document status), contents, the same content as the preview with real rendered diagrams, VI + EN versions. **`/export`** (nothing after it) → product level (no feature documents); **`/export <feature>`** → that feature only. Needs Edge or Chrome | `docs/exports/{date}-{product}-package.pdf` · `docs/exports/{date}-{feature}-package.pdf` (not committed) | Complete |

**Skeleton**: inputs, outputs and codes are defined; core content is in progress. When called, a skeleton skill tells the BA and does not write documents.

**Running in the background, not commands:**
- **Document history** — each time the AI creates / edits a document, one line is logged to `docs/_shared/history.md` automatically.
- **Versions** — when a document set is finalised, a milestone goes into `CHANGELOG.md` with a git tag `docs-vX.Y.Z` that keeps the exact finalised version.

## 2. Starting a new project

1. On GitHub click **Use this template** → create a new repo, then clone it.
2. Open the folder in VS Code with Claude Code.
3. Fill in the **Product** section of [CLAUDE.md](CLAUDE.md): name, product slug, feature list (slug = folder name in `docs/`). Update [CLAUDE.en.md](CLAUDE.en.md) to match.
4. Fill in the [project-profile](docs/_product/project-profile.en.md): users, modules, constraints, competitors. The AI can propose a draft.
5. Run `/feature-discovery <feature>` for the first feature, then follow the workflow in section 1.
6. Replace this README's title and description with the project's; change the author name in `LICENSE.vi.md` / `LICENSE.en.md` if needed.

## 3. Folder structure

```
.
├── README, CLAUDE, CHANGELOG (.md + .en.md), LICENSE
├── .claude/
│   ├── settings.json              ← AI permissions + hook declaration
│   ├── rules/
│   │   ├── working-agreement.md   ← how the AI works with the BA
│   │   ├── bilingual-docs.md      ← bilingual rules
│   │   ├── diagram-selection.md   ← choosing the diagram type and skill
│   │   └── diagram-correctness.md ← writing, checking and keeping diagrams readable
│   ├── hooks/doc-history.js       ← logs document history automatically
│   └── skills/                    ← 17 skills, one folder each (SKILL.md + document template)
├── _scripts/
│   ├── check-before-push.sh       ← scans for copyrighted content / emails before pushing
│   ├── render-diagrams.js         ← checks diagrams + generates HTML to view them
│   ├── render-testcases.js        ← checks test cases + generates the review page
│   ├── render-preview.js          ← generates the one-page document viewer (/preview)
│   ├── render-export.js           ← exports the PDF document package for stakeholders (/export)
│   └── render-wireframes.js       ← wireframe pictures for /preview, /export (Figma image, otherwise from ASCII) + checks numbers
└── docs/
    ├── _shared/                   ← glossary (terms, identifier codes), screen-patterns (shared screen states for wireframes), history (written by hook)
    ├── _product/                  ← project-profile, product-scope, feature-list, diagrams/, srs/
    ├── {feature}/                 ← discovery/, diagrams/, wireframes/, userstories/, frd/, test/testcases/
    └── meetings/                  ← meeting minutes
```

The `{feature}/` folder is created when a skill is run for that feature.

## 4. Working principles with AI

- **Propose first, ask later** — the AI offers a concrete draft (numbers, wording, flows); the BA just agrees or corrects.
- **Ask before writing** — the AI describes what it will create/change; it writes only after BA approval.
- **No fabrication** — missing information → open question `Q-xx`; assumptions are labelled; research cites sources.
- **Catch contradictions** — new information conflicting with a decision → the AI stops, asks, records `DEC-xx`.
- **Traceability** — codes stay unchanged across documents; answered questions are marked resolved, not deleted.
- **Bilingual** — each document has a Vietnamese (`.md`, source) and English (`.en.md`) version with the same structure.
- **Limited permissions + automatic history** — the AI may only edit inside `docs/`; every change is logged and Git allows rollback.

## 5. Requirements

- [Claude Code](https://claude.com/claude-code) (VS Code extension or CLI).
- Node.js — to run the history hook and the diagram check / view script.
- A browser with Internet access — to view diagrams as HTML (Mermaid loads its library; PlantUML images come from plantuml.com, so diagram content is sent out).
- Git; on Windows use Git Bash to run the scripts in `_scripts/`.

## 6. License

[CC BY-NC 4.0](LICENSE.en.md) — © 2026 nguyenthailananh. You may reuse and adapt it if you **credit the author** and **do not use it commercially**.
