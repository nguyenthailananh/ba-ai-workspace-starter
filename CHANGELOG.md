# Changelog

> 🇻🇳 Tiếng Việt · [🇬🇧 English](CHANGELOG.en.md)

> Các mốc phiên bản của bộ khung (theo [Semantic Versioning](https://semver.org)).

## [0.2.0] — 2026-12-23

Bộ khung đủ quy trình BA: 17 skill đều hoàn thiện.

### Added
- Skill `/user-story`, `/frd`, `/test-cases` hoàn thiện (trước là khung), kèm khung tài liệu.
- 7 skill sơ đồ, mỗi loại một skill, vẽ đúng chuẩn chung: `/diagram-usecase`, `/diagram-activity`, `/diagram-sequence`, `/diagram-state` theo UML 2.5; `/diagram-bpmn` theo BPMN 2.0 (xuất file .bpmn mở bằng Camunda / Bizagi); `/diagram-erd` theo crow's foot; `/diagram-userflow` (điểm bắt đầu xanh, kết thúc đỏ, bước đánh số).
- `/wireframe`: mỗi flow 1 file, hình ASCII khung mobile đánh số phần tử, bảng phần tử, trạng thái màn, hộp thông báo; vẽ thêm frame xám lên Figma (Figma MCP trong `.mcp.json`) và tải ảnh frame về `img/`.
- `/preview`: trang HTML gom tài liệu — sơ đồ vẽ thật, mã truy vết bấm được; 2 chế độ: cấp sản phẩm (chỉ tài liệu sản phẩm) và riêng từng feature. Wireframe hiện bằng ảnh frame Figma, màn chưa có ảnh thì vẽ từ ASCII.
- `/export`: xuất gói tài liệu PDF khổ A4 (trang bìa, mục lục có số trang, đầu / chân trang), bản VI + EN; cần Edge hoặc Chrome.
- Rule `diagram-selection` (chọn loại sơ đồ) và `diagram-correctness` (viết, kiểm tra, giữ sơ đồ dễ đọc).
- `docs/_shared/screen-patterns.md`: trạng thái màn hình dùng chung cho wireframe (P-01 → P-08).
- Script `render-diagrams.js`, `render-preview.js`, `render-export.js`, `render-testcases.js`, `render-wireframes.js`.

### Changed
- SRS chỉ chứa sơ đồ tổng (use case, BPMN, ERD); user flow vẽ sau SRS, trước wireframe; activity / sequence / state thuộc FRD. Mỗi sơ đồ chỉ có 1 bản gốc, tài liệu khác chỉ đặt dòng link.
- Rule `working-agreement` thêm "Dò lan sau khi sửa": dò tài liệu liên quan theo mã truy vết.
- Ví dụ trong skill viết dạng chung (`{product}`, `{feature}`), không còn ghi chú riêng của dự án gốc.

### Removed
- Skill `/diagrams` (tách thành 7 skill sơ đồ), `/diagram-context`, `/diagram-swimlane`.
- Quy trình Change Request: rule `change-request`, hook `approved-guard.js`, thư mục `docs/cr/`.
- Cột "Trạng thái" và khái niệm skill "Khung" trong README / CLAUDE.

## [0.1.0] — 2026-12-13

### Added
- 9 skill theo quy trình BA: `/feature-discovery`, `/product-scope`, `/feature-list` (hoàn thiện); `/diagrams`, `/srs`, `/wireframe`, `/user-story`, `/frd`, `/test-cases` (khung).
- Rule `working-agreement` và `bilingual-docs`.
- Hook `doc-history.js` ghi lịch sử tài liệu song ngữ.
- Khung `docs/`: project-profile, glossary (mã định danh), history, quy trình CR.
- Script `_scripts/check-before-push.sh`.
