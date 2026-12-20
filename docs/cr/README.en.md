# Change Requests

> [🇻🇳 Tiếng Việt](README.md) · 🇬🇧 English

Documents in `docs/` that are `approved` are **not edited directly** — every change goes through a Change Request (CR) in this folder. A hook blocks edits to `approved` files when there is no CR. Full process and CR template: [.claude/rules/change-request.md](../../.claude/rules/change-request.md).

Each CR is one file `CR-YYYYMMDD-NNN.md` (e.g. `CR-20261213-001.md`) plus its `.en.md` version, containing:

1. **Request** — who asked, why, what changes; severity High / Medium / Low
2. **Impact** — documents to change (before / after, changed or not yet) and documents not affected
3. **Rollback** — how to reverse it if applied wrongly
4. **Decision log** — one row per status change
5. **Open questions**

Status: `proposed → assessed → applied → closed` (or `rejected`, only before applying). The BA typing **"áp dụng"** (apply) while the CR is `assessed` is the approval step.

After applying, the changed documents go back to `in-review` (frontmatter gets a `change_request: CR-…` line); once the BA re-approves them they return to `approved` and the CR is closed. CRs are never deleted.
