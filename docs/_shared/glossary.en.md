---
type: glossary
status: draft
updated: {YYYY-MM-DD}
links: []
lang: en
source: glossary.md
---

# Glossary

> Translation reference for the English version (`.claude/rules/bilingual-docs.md`). New terms → add to both versions.

| Term (VI) | Term (EN) | Definition | Notes |
|---|---|---|---|
| BA | Business Analyst | Business analysis specialist | |
| SRS | Software Requirements Specification | Software requirements specification | |
| FRD | Functional Requirements Document | Functional requirements document | |
| CR | Change Request | A change requested after documents are approved | |

## Identifier codes

Codes stay unchanged across all documents (Discovery, SRS, User Story, Test case, CR) for traceability. Numbered continuously across the project.

| Code | Meaning | Example |
|---|---|---|
| F{m}.{nn} | Function code in the Feature List: module number + sequence; never renumbered once assigned | F1.01: first function of module 1 |
| BR-xx | Business Rule | BR-01: Password must be at least 8 characters |
| MSG-xx | Message shown in the app: 01–09 error, 10–19 success, 20–29 info | MSG-10: "Đã lưu thành công" ("Saved successfully") |
| Q-xx | Open question — not yet known or decided; once answered it usually becomes a DEC or BR | Q-01: Is Google sign-in needed? |
| DEC-xx | Decision made, with rationale and rejected options | DEC-01: Deleting is permanent, with confirmation |
