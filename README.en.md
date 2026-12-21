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
 CR ──► History / Versions
```

`[overview diagrams]` = 4a context, 4b use case, 4i BPMN, 4g ERD — the product-level diagrams the SRS needs (IEEE 29148), run on their own or called by `/srs` (the BA picks which diagrams to draw). `4h` user flow is drawn after the SRS, before wireframes. `[flow diagrams]` = 4c–4f, drawn per function while writing the FRD. Chosen via [diagram-selection.md](.claude/rules/diagram-selection.md).

Each step is a skill; each skill reads the previous steps' output as its source. `BR / MSG / Q / DEC / F / FR / NFR / SCR` codes stay unchanged throughout for traceability.

| # | Skill (spec) | Usage | What it does | Output saved to | Status |
|---|---|---|---|---|---|
| 1 | [/feature-discovery](.claude/skills/feature-discovery/SKILL.md) | `/feature-discovery <feature or idea>` | Clarifies one feature in 6 "propose first, ask later" rounds | `docs/{feature}/discovery/` | Complete |
| 2 | [/product-scope](.claude/skills/product-scope/SKILL.md) | `/product-scope` | Consolidates Discovery Notes into product-level modules, scope, end-to-end flow | `docs/_product/product-scope.md` | Complete |
| 3 | [/feature-list](.claude/skills/feature-list/SKILL.md) | `/feature-list` | Module → Group → Function tree (code F1.01), priority, dependencies, documentation progress, user journey | `docs/_product/feature-list.md` | Complete |
| 4a | [/diagram-context](.claude/skills/diagram-context/SKILL.md) | `/diagram-context` | Product context + flow between modules (Mermaid) | `docs/_product/diagrams/{product}-context.md` | Complete |
| 4b | [/diagram-usecase](.claude/skills/diagram-usecase/SKILL.md) | `/diagram-usecase` | Who can do what, include / extend (PlantUML) | `docs/_product/diagrams/{product}-usecase.md` | Complete |
| 4c | [/diagram-activity](.claude/skills/diagram-activity/SKILL.md) | `/diagram-activity <feature>` | Flow with 1–2 roles and branches (Mermaid) | `docs/{feature}/diagrams/{feature}-flows.md` | Complete |
| 4d | [/diagram-swimlane](.claude/skills/diagram-swimlane/SKILL.md) | `/diagram-swimlane <feature>` | Flow with ≥ 3 roles, one lane each (PlantUML) | `docs/{feature}/diagrams/{feature}-flows.md` | Complete |
| 4e | [/diagram-sequence](.claude/skills/diagram-sequence/SKILL.md) | `/diagram-sequence <feature>` | Time-ordered exchange with external services (Mermaid) | `docs/{feature}/diagrams/{feature}-flows.md` | Complete |
| 4f | [/diagram-state](.claude/skills/diagram-state/SKILL.md) | `/diagram-state <feature>` | State lifecycle of one object (Mermaid) | `docs/{feature}/diagrams/{feature}-states.md` | Complete |
| 4g | [/diagram-erd](.claude/skills/diagram-erd/SKILL.md) | `/diagram-erd` | Information groups stored by the whole product and their relationships (Mermaid) — 1 shared ERD | `docs/_product/diagrams/{product}-erd.md` | Complete |
| 4h | [/diagram-userflow](.claude/skills/diagram-userflow/SKILL.md) | `/diagram-userflow <feature>` | Screens, transitions, flow split for wireframes (Mermaid) | `docs/{feature}/diagrams/{feature}-userflow.md` | Complete |
| 4i | [/diagram-bpmn](.claude/skills/diagram-bpmn/SKILL.md) | `/diagram-bpmn` | Product-level business process across roles, BPMN 2.0, downloadable .bpmn file | `docs/_product/diagrams/{product}-process.md` | Complete |
| 5 | [/srs](.claude/skills/srs/SKILL.md) | `/srs [module]` | Shared requirements specification for the whole product (IEEE 29148): FRs in "When / If" form, measurable NFRs, errors & exceptions, traceability. Asks at the start which modules are detailed; after writing the SRS, asks which overview diagrams to create, calls the matching skills and embeds ASCII summaries + HTML links | `docs/_product/srs/` | Complete |
| 6 | [/wireframe](.claude/skills/wireframe/SKILL.md) | `/wireframe <feature>` | Screen list, screen flow, wireframe per screen | `docs/{feature}/wireframes/` | Skeleton |
| 7 | [/user-story](.claude/skills/user-story/SKILL.md) | `/user-story <feature>` | User stories + acceptance criteria (Given/When/Then) | `docs/{feature}/userstories/` | Complete |
| 8 | [/frd](.claude/skills/frd/SKILL.md) | `/frd <feature>` | Spec per function (main flow, branches / exceptions), data fields, messages, traceability; flow / state / sequence diagrams (4c–4f) | `docs/{feature}/frd/` | Complete |
| 9 | [/test-cases](.claude/skills/test-cases/SKILL.md) | `/test-cases <feature>` | Test cases + FR → US → TC traceability matrix | `docs/{feature}/test/testcases/` | Complete |

**Skeleton**: inputs, outputs and codes are defined; core content is in progress. When called, a skeleton skill tells the BA and does not write documents.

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
│   │   ├── diagram-correctness.md ← writing, checking and keeping diagrams readable
│   │   └── change-request.md      ← changing approved documents via CR
│   ├── hooks/doc-history.js       ← logs document history automatically
│   ├── hooks/approved-guard.js    ← blocks edits to approved documents without a CR
│   └── skills/                    ← 17 skills, one folder each (SKILL.md + document template)
├── _scripts/
│   ├── check-before-push.sh       ← scans for copyrighted content / emails before pushing
│   └── render-diagrams.js         ← checks diagrams + generates HTML to view them
└── docs/
    ├── _shared/                   ← glossary (terms, identifier codes), history (written by hook)
    ├── _product/                  ← project-profile, product-scope, feature-list, diagrams/, srs/
    ├── {feature}/                 ← discovery/, diagrams/, wireframes/, userstories/, frd/, test/testcases/
    ├── cr/                        ← Change Requests + CR process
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
