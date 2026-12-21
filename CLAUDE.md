# {Tên sản phẩm} — BA Workspace

> 🇻🇳 Tiếng Việt · [🇬🇧 English](CLAUDE.en.md) — Claude Code chỉ tự nạp file này (bản VI); bản EN để người đọc.

Workspace tài liệu BA (không phải code). AI trao đổi bằng **tiếng Việt**. Người dùng là IT BA — dùng ngôn ngữ nghiệp vụ, không hỏi chi tiết kỹ thuật.

**Luôn tuân theo:** `.claude/rules/working-agreement.md` (cách làm việc) · `.claude/rules/bilingual-docs.md` (song ngữ) · `.claude/rules/change-request.md` (sửa tài liệu đã `approved`).

## Sản phẩm

<!-- Điền khi bắt đầu dự án, rồi xoá dòng này. -->

Slug sản phẩm `{product}` = `{slug-ngắn}` (dùng trong tên file cấp sản phẩm, vd `{slug-ngắn}-srs.md`).

{Mô tả 1 câu: loại sản phẩm, nền tảng}, {n} feature (slug = tên thư mục trong `docs/`):
`{feature-1}`, `{feature-2}`, …

## Workflow

Discovery → Product Scope → Feature List → Sơ đồ tổng → SRS → User flow → Wireframe → User Story → FRD (+ sơ đồ luồng) → Test case → CR → Lịch sử / Phiên bản.
Mỗi bước đọc output bước trước làm nguồn; mã `BR / MSG / Q / DEC` giữ nguyên xuyên suốt để truy vết.

## Nơi lưu

| Loại | Path |
|---|---|
| Bối cảnh dự án, đối thủ | `docs/_product/project-profile.md` |
| Thuật ngữ VI ↔ EN | `docs/_shared/glossary.md` |
| Lịch sử tài liệu (hook ghi, không sửa tay) | `docs/_shared/history.md` |
| Phạm vi sản phẩm, luồng tổng | `docs/_product/product-scope.md` |
| Discovery Note | `docs/{feature}/discovery/{feature}-discovery.md` |
| Feature list | `docs/_product/feature-list.md` |
| Sơ đồ cấp sản phẩm / từng feature | `docs/_product/diagrams/`, `docs/{feature}/diagrams/` |
| SRS (một bản chung cho mọi module) | `docs/_product/srs/` |
| User story | `docs/{feature}/userstories/` |
| Wireframe | `docs/{feature}/wireframes/` |
| FRD | `docs/{feature}/frd/` |
| Test case | `docs/{feature}/test/testcases/` |
| Change Request | `docs/cr/CR-YYYYMMDD-NNN.md` |
| Biên bản họp | `docs/meetings/` |
| Phiên bản bộ tài liệu | `CHANGELOG.md` + git tag `docs-vX.Y.Z` |

Đặt tên: kebab-case ASCII; file cố định của feature có prefix `{feature}-`.
Frontmatter mọi tài liệu: `type`, `feature`, `status` (`draft → in-review → approved`), `updated`, `sources`.

## Skill

| Lệnh | Bước | Đầu ra | Trạng thái |
|---|---|---|---|
| `/feature-discovery` | Discovery | `docs/{feature}/discovery/` | Hoàn thiện |
| `/product-scope` | Product Scope | `docs/_product/product-scope.md` | Hoàn thiện |
| `/feature-list` | Feature List | `docs/_product/feature-list.md` | Hoàn thiện |
| `/diagram-context` | Sơ đồ tổng | `docs/_product/diagrams/{product}-context.md` | Hoàn thiện |
| `/diagram-usecase` | Sơ đồ tổng | `docs/_product/diagrams/{product}-usecase.md` | Hoàn thiện |
| `/diagram-bpmn` | Sơ đồ tổng | `docs/_product/diagrams/{product}-process.md` | Hoàn thiện |
| `/diagram-activity` | FRD | `docs/{feature}/diagrams/{feature}-flows.md` | Hoàn thiện |
| `/diagram-swimlane` | FRD | `docs/{feature}/diagrams/{feature}-flows.md` | Hoàn thiện |
| `/diagram-sequence` | FRD | `docs/{feature}/diagrams/{feature}-flows.md` | Hoàn thiện |
| `/diagram-state` | FRD | `docs/{feature}/diagrams/{feature}-states.md` | Hoàn thiện |
| `/diagram-erd` | Sơ đồ tổng | `docs/_product/diagrams/{product}-erd.md` | Hoàn thiện |
| `/diagram-userflow` | User flow | `docs/{feature}/diagrams/{feature}-userflow.md` | Hoàn thiện |
| `/srs` | SRS | `docs/_product/srs/` | Hoàn thiện |
| `/wireframe` | Wireframe | `docs/{feature}/wireframes/` | Khung |
| `/user-story` | User Story | `docs/{feature}/userstories/` | Hoàn thiện |
| `/frd` | FRD | `docs/{feature}/frd/` | Hoàn thiện |
| `/test-cases` | Test case | `docs/{feature}/test/testcases/` | Hoàn thiện |
| `/preview` | Xem tài liệu (bất cứ lúc nào) | `docs/_product/{product}-preview.html` (không ghi feature) · `docs/{feature}/{feature}-preview.html` | Hoàn thiện |

**Sơ đồ:** Discovery, Product Scope, Feature List vẽ ASCII. Từ đó trở đi mỗi loại sơ đồ có skill riêng (bảng trên): SRS chỉ có sơ đồ tổng (context, use case, quy trình BPMN, ERD — theo IEEE 29148); user flow vẽ sau SRS, trước wireframe; sơ đồ luồng / trạng thái / sequence của từng chức năng thuộc FRD. Chọn theo `.claude/rules/diagram-selection.md`, viết / kiểm tra theo `.claude/rules/diagram-correctness.md`; Mermaid / PlantUML, xem bằng HTML sinh từ `node _scripts/render-diagrams.js <file.md>`.

**Xem tổng thể:** `/preview` (cả sản phẩm) hoặc `/preview <feature>` sinh 1 trang HTML gom mọi tài liệu — mục lục, sơ đồ vẽ thật (không còn ASCII), mã truy vết bấm được (`node _scripts/render-preview.js [feature]`).

**Test case:** review bằng HTML sinh từ `node _scripts/render-testcases.js docs/{feature}/test/testcases` (bảng lọc được, bấm để mở bước; đồng thời kiểm mã trùng, số bước, câu thông báo khớp SRS).

Skill ở trạng thái **Khung** chưa có nội dung lõi: khi được gọi, báo BA và không tự viết tài liệu. Mỗi skill đọc đầu ra của các bước trước (xem mục "Đầu vào" trong `SKILL.md`).

## Lịch sử & phiên bản

- Hook `.claude/hooks/doc-history.js` tự ghi 1 dòng vào `docs/_shared/history.md` + `.en.md` sau mỗi lần AI tạo/sửa file `docs/**/*.md` (bỏ qua `*.en.md`). Ghi chú qua biến `DOC_NOTE` / `DOC_NOTE_EN`.
- Mốc phiên bản ghi tay vào `CHANGELOG.md` + `.en.md`, gắn git tag `docs-vX.Y.Z`.
- Tài liệu đã `approved` không sửa thẳng: lập Change Request trong `docs/cr/` theo `.claude/rules/change-request.md`. Hook `.claude/hooks/approved-guard.js` chặn mọi lần sửa file `approved` khi chưa có CR.

## Git

- Repo public thì mọi file commit vào đều ai cũng xem được.
- User tự push/pull. AI chỉ commit trên máy, và chạy `bash _scripts/check-before-push.sh` trước khi báo "sẵn sàng push".
- **Không bao giờ** đưa vào repo: nội dung skill/rule/template của bên thứ ba có bản quyền (vd AI4BA BA-Kit), email/thông tin cá nhân, file `.env`, token.
