# Changelog

> 🇻🇳 Tiếng Việt · [🇬🇧 English](CHANGELOG.en.md)

> Các mốc phiên bản của bộ khung (theo [Semantic Versioning](https://semver.org)).

## [Unreleased]

### Changed
- Skill sơ đồ vẽ đúng chuẩn chung: activity, sequence, state, use case theo UML 2.5; BPMN 2.0; ERD crow's foot. State có điểm bắt đầu / kết thúc; user flow tô màu điểm bắt đầu (xanh) / kết thúc (đỏ); mọi sơ đồ luồng đánh số bước.
- Tên file sơ đồ ghi đúng loại: `{product}-bpmn`, `{feature}-activity`, `{feature}-sequence`, `{feature}-state`. Mỗi sơ đồ chỉ có 1 bản gốc, tài liệu khác chỉ đặt dòng link.
- `/preview` có 2 chế độ: không đối số = preview tổng cả sản phẩm; `/preview <feature>` = riêng feature đó. Mỗi lần chạy xoá bản cũ rồi sinh mới.

### Removed
- Skill `/diagram-context`, `/diagram-swimlane`.
- Quy trình Change Request: rule `change-request`, hook `approved-guard.js`, thư mục `docs/cr/`.

## [0.1.0] — 2026-12-13

### Added
- 9 skill theo quy trình BA: `/feature-discovery`, `/product-scope`, `/feature-list` (hoàn thiện); `/diagrams`, `/srs`, `/wireframe`, `/user-story`, `/frd`, `/test-cases` (khung).
- Rule `working-agreement` và `bilingual-docs`.
- Hook `doc-history.js` ghi lịch sử tài liệu song ngữ.
- Khung `docs/`: project-profile, glossary (mã định danh), history, quy trình CR.
- Script `_scripts/check-before-push.sh`.
