# Changelog

> [🇻🇳 Tiếng Việt](CHANGELOG.md) · 🇬🇧 English

> Version milestones of the starter kit (following [Semantic Versioning](https://semver.org)).

## [Unreleased]

### Changed
- Diagram skills follow the global standards: activity, sequence, state and use case per UML 2.5; BPMN 2.0; ERD in crow's foot. State diagrams have a start / end point; user flows colour the start (green) / end (red) points; every flow diagram numbers its steps.
- Diagram files are named by their exact type: `{product}-bpmn`, `{feature}-activity`, `{feature}-sequence`, `{feature}-state`. Each diagram has one source only; other documents just carry a link line.
- `/preview` has 2 modes: no argument = overall preview of the whole product; `/preview <feature>` = that feature only. Each run deletes the old files and generates new ones.

### Removed
- Skills `/diagram-context`, `/diagram-swimlane`.
- The Change Request process: rule `change-request`, hook `approved-guard.js`, folder `docs/cr/`.

## [0.1.0] — 2026-12-13

### Added
- 9 skills along the BA workflow: `/feature-discovery`, `/product-scope`, `/feature-list` (complete); `/diagrams`, `/srs`, `/wireframe`, `/user-story`, `/frd`, `/test-cases` (skeleton).
- Rules `working-agreement` and `bilingual-docs`.
- Hook `doc-history.js` logging bilingual document history.
- `docs/` skeleton: project-profile, glossary (identifier codes), history, CR process.
- Script `_scripts/check-before-push.sh`.
