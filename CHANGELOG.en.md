# Changelog

> [🇻🇳 Tiếng Việt](CHANGELOG.md) · 🇬🇧 English

> Version milestones of the starter kit (following [Semantic Versioning](https://semver.org)).

## [0.2.0] — 2026-12-23

The kit covers the full BA workflow: all 17 skills are complete.

### Added
- Skills `/user-story`, `/frd`, `/test-cases` completed (previously skeletons), with document templates.
- 7 diagram skills, one per type, following the global standards: `/diagram-usecase`, `/diagram-activity`, `/diagram-sequence`, `/diagram-state` per UML 2.5; `/diagram-bpmn` per BPMN 2.0 (exports a .bpmn file that opens in Camunda / Bizagi); `/diagram-erd` in crow's foot; `/diagram-userflow` (green start, red end, numbered steps).
- `/wireframe`: one file per flow, mobile ASCII frames with numbered elements, element table, screen states, message dialogs; also draws grey frames in Figma (Figma MCP in `.mcp.json`) and downloads the frame images to `img/`.
- `/preview`: an HTML page gathering the documents — real rendered diagrams, clickable trace codes; 2 modes: product level (product documents only) and per feature. Wireframes show the Figma frame images; screens without an image are drawn from the ASCII.
- `/export`: exports the document package as an A4 PDF (cover page, contents with page numbers, header / footer), VI + EN; needs Edge or Chrome.
- Rules `diagram-selection` (choosing the diagram type) and `diagram-correctness` (writing, checking and keeping diagrams readable).
- `docs/_shared/screen-patterns.md`: shared screen states for wireframes (P-01 → P-08).
- Scripts `render-diagrams.js`, `render-preview.js`, `render-export.js`, `render-testcases.js`, `render-wireframes.js`.

### Changed
- The SRS holds only the overall diagrams (use case, BPMN, ERD); the user flow is drawn after the SRS, before wireframes; activity / sequence / state belong to the FRD. Each diagram has one source only; other documents just carry a link line.
- Rule `working-agreement` adds "Trace after editing": check related documents by trace code.
- Skill examples are written generically (`{product}`, `{feature}`), with no notes specific to the original project.

### Removed
- Skill `/diagrams` (split into 7 diagram skills), `/diagram-context`, `/diagram-swimlane`.
- The Change Request process: rule `change-request`, hook `approved-guard.js`, folder `docs/cr/`.
- The "Status" column and the "skeleton" skill concept in README / CLAUDE.

## [0.1.0] — 2026-12-13

### Added
- 9 skills along the BA workflow: `/feature-discovery`, `/product-scope`, `/feature-list` (complete); `/diagrams`, `/srs`, `/wireframe`, `/user-story`, `/frd`, `/test-cases` (skeleton).
- Rules `working-agreement` and `bilingual-docs`.
- Hook `doc-history.js` logging bilingual document history.
- `docs/` skeleton: project-profile, glossary (identifier codes), history, CR process.
- Script `_scripts/check-before-push.sh`.
