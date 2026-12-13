# {Product name} — BA Workspace

> [🇻🇳 Tiếng Việt](CLAUDE.md) · 🇬🇧 English — Claude Code only auto-loads `CLAUDE.md` (VI); this EN version is for human readers.

BA documentation workspace (not code). The AI communicates in **Vietnamese**. The user is an IT BA — use business language, do not ask technical details.

**Always follow:** `.claude/rules/working-agreement.md` (way of working) and `.claude/rules/bilingual-docs.md` (bilingual).

## Product

<!-- Fill in when the project starts, then delete this line. -->

Product slug `{product}` = `{short-slug}` (used in product-level file names, e.g. `{short-slug}-srs.md`).

{One-line description: product type, platform}, {n} features (slug = folder name in `docs/`):
`{feature-1}`, `{feature-2}`, …

## Workflow

Discovery → Product Scope → Feature List → Diagrams → SRS → Wireframe → User Story → FRD → Test case → CR → History / Versions.
Each step reads the previous step's output as its source; `BR / MSG / Q / DEC` codes stay unchanged throughout for traceability.

## Locations

| Type | Path |
|---|---|
| Project context, competitors | `docs/_product/project-profile.md` |
| VI ↔ EN glossary | `docs/_shared/glossary.md` |
| Document history (written by hook, do not edit) | `docs/_shared/history.md` |
| Product scope, end-to-end flow | `docs/_product/product-scope.md` |
| Discovery Note | `docs/{feature}/discovery/{feature}-discovery.md` |
| Feature list | `docs/_product/feature-list.md` |
| Product-level / per-feature diagrams | `docs/_product/diagrams/`, `docs/{feature}/diagrams/` |
| SRS (one shared document for all modules) | `docs/_product/srs/` |
| User story | `docs/{feature}/userstories/` |
| Wireframe | `docs/{feature}/wireframes/` |
| FRD | `docs/{feature}/frd/` |
| Test case | `docs/{feature}/test/testcases/` |
| Change Request | `docs/cr/CR-YYYYMMDD-NNN.md` |
| Meeting notes | `docs/meetings/` |
| Document set versions | `CHANGELOG.md` + git tag `docs-vX.Y.Z` |

Naming: kebab-case ASCII; fixed-name feature files prefixed with `{feature}-`.
Frontmatter of every document: `type`, `feature`, `status` (`draft → in-review → approved`), `updated`, `sources`.

## Skills

| Command | Step | Output | Status |
|---|---|---|---|
| `/feature-discovery` | Discovery | `docs/{feature}/discovery/` | Complete |
| `/product-scope` | Product Scope | `docs/_product/product-scope.md` | Complete |
| `/feature-list` | Feature List | `docs/_product/feature-list.md` | Complete |
| `/diagrams` | Diagrams | `docs/_product/diagrams/`, `docs/{feature}/diagrams/` | Skeleton |
| `/srs` | SRS | `docs/_product/srs/` | Skeleton |
| `/wireframe` | Wireframe | `docs/{feature}/wireframes/` | Skeleton |
| `/user-story` | User Story | `docs/{feature}/userstories/` | Skeleton |
| `/frd` | FRD | `docs/{feature}/frd/` | Skeleton |
| `/test-cases` | Test case | `docs/{feature}/test/testcases/` | Skeleton |

**Skeleton** skills have no core content yet: when invoked, they tell the BA and do not write documents. Each skill reads the outputs of earlier steps (see "Đầu vào" in its `SKILL.md`).

## History & versions

- Hook `.claude/hooks/doc-history.js` appends 1 row to `docs/_shared/history.md` + `.en.md` after each AI create/edit of `docs/**/*.md` (skipping `*.en.md`). Notes via the `DOC_NOTE` / `DOC_NOTE_EN` variables.
- Version milestones are recorded by hand in `CHANGELOG.md` + `.en.md`, with git tag `docs-vX.Y.Z`.

## Git

- In a public repo every committed file is visible to anyone.
- The user pushes/pulls. The AI only commits locally, and runs `bash _scripts/check-before-push.sh` before reporting "ready to push".
- **Never** commit: third-party copyrighted skill/rule/template content (e.g. AI4BA BA-Kit), email/personal information, `.env` files, tokens.
