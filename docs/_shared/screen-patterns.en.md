---
type: screen-patterns
feature: _shared
status: draft
updated: 2026-12-23
lang: en
source: docs/_shared/screen-patterns.md
sources: []
---

# Screen patterns — Shared screen states

States that repeat across many screens. Wireframes (`/wireframe`) write "per pattern P-xx" instead of redrawing them; a screen that differs from the pattern is drawn on its own with the reason. Messages are taken word for word from the SRS "Messages" section.

Template: the **MSG** and **Basis** columns are empty — `/wireframe` fills them from the project's SRS on its first run (after BA approval). A display choice with no basis yet is marked **assumption** and gets an open question.

## 1. Pattern list

| Code | State | When | What the screen shows | MSG | Basis |
|---|---|---|---|---|---|
| P-01 | Loading | Opening a screen, filtering, searching — waiting for data | Grey placeholders matching the content layout; buttons visible but not yet tappable | — | |
| P-02 | Empty list | Nothing to show yet | Message in the middle of the list area + button to add the first item | | |
| P-03 | No results | Filter or search finds nothing | Message in the middle of the list area; filter conditions / search box kept so the user can change them | | |
| P-04 | Offline on open | Opening a screen, filtering, searching with no connection | Message in the middle + "Thử lại" (Retry) button | | |
| P-05 | Offline on save | Save / edit / delete with no connection | Not performed; form data kept; message shown | | |
| P-06 | Field error | Tapping Save with an empty / out-of-range field | Message right under the faulty field; form kept | | |
| P-07 | Success | Save / edit / delete done | Short message at the bottom of the screen, auto-hides | | |
| P-08 | Confirmation dialog | Actions that cannot be undone (delete) or need an extra choice | Dialog over the middle of the screen, dimmed background; cancel button on the left, action button on the right | | |

## 2. Sketches

### P-04 Offline on open

```text
┌──────────────────────────────────────┐
│ {Screen name}                        │
├──────────────────────────────────────┤
│                                      │
│   {Offline message}       (MSG-xx)   │
│            [ Thử lại ]               │
│                                      │
└──────────────────────────────────────┘
```

### P-08 Confirmation dialog

```text
┌────────────────────────────────┐
│ {Confirm question}  (MSG-xx)   │
│                                │
│   [ Huỷ ]          [ Xoá ]     │
└────────────────────────────────┘
```

## 3. Open questions

- [ ] How success messages are shown and the button position in confirmation dialogs are assumptions of the template — the BA confirms them when approving the first wireframe.
