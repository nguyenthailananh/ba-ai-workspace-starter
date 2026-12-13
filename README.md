# BA AI Workspace Starter

> 🇻🇳 Tiếng Việt · [🇬🇧 English](README.en.md)

Bộ khung để làm tài liệu phân tích nghiệp vụ (BA) cùng **Claude Code**: 9 skill nối nhau theo quy trình BA, quy tắc làm việc giữa AI và BA, hook tự ghi lịch sử tài liệu, mọi tài liệu song ngữ Việt – Anh và có mã truy vết xuyên suốt.

Ví dụ dùng thực tế: [Personal Finance Assistant](https://github.com/nguyenthailananh/Personal-Finance-Assistant).

## 1. Quy trình BA & skill

```
 /feature-discovery ──► /product-scope ──► /feature-list ──► /diagrams ──► /srs
   (từng feature)         (cả sản phẩm)      (cả sản phẩm)    (sản phẩm +     (cả sản phẩm)
                                                               từng feature)      │
       ┌───────────────────────────────────────────────────────────────────────────┘
       ▼
 /wireframe ──► /user-story ──► /frd ──► /test-cases ──► CR ──► Lịch sử / Phiên bản
 (từng feature)
```

Mỗi bước là một skill; skill sau đọc đầu ra của các bước trước làm nguồn. Mã `BR / MSG / Q / DEC / F` giữ nguyên xuyên suốt để truy vết.

| # | Skill (mô tả) | Cách dùng | Làm gì | Đầu ra lưu tại | Trạng thái |
|---|---|---|---|---|---|
| 1 | [/feature-discovery](.claude/skills/feature-discovery/SKILL.md) | `/feature-discovery <feature hoặc ý tưởng>` | Làm rõ một feature qua 6 vòng "đề xuất trước, hỏi sau" | `docs/{feature}/discovery/` | Hoàn thiện |
| 2 | [/product-scope](.claude/skills/product-scope/SKILL.md) | `/product-scope` | Tổng hợp các Discovery Note thành module, phạm vi, luồng tổng cấp sản phẩm | `docs/_product/product-scope.md` | Hoàn thiện |
| 3 | [/feature-list](.claude/skills/feature-list/SKILL.md) | `/feature-list` | Cây Module → Nhóm → Chức năng (mã F1.01), ưu tiên, phụ thuộc, tiến độ tài liệu, hành trình người dùng | `docs/_product/feature-list.md` | Hoàn thiện |
| 4 | [/diagrams](.claude/skills/diagrams/SKILL.md) | `/diagrams [loại sơ đồ] [feature]` | Context, use case, business flow, BPMN, state (Mermaid) | `docs/_product/diagrams/`, `docs/{feature}/diagrams/` | Khung |
| 5 | [/srs](.claude/skills/srs/SKILL.md) | `/srs` | Đặc tả yêu cầu cho cả sản phẩm (IEEE 29148) | `docs/_product/srs/` | Khung |
| 6 | [/wireframe](.claude/skills/wireframe/SKILL.md) | `/wireframe <feature>` | Danh sách màn hình, chuyển màn hình, wireframe từng màn hình | `docs/{feature}/wireframes/` | Khung |
| 7 | [/user-story](.claude/skills/user-story/SKILL.md) | `/user-story <feature>` | User story + tiêu chí chấp nhận (Given/When/Then) | `docs/{feature}/userstories/` | Khung |
| 8 | [/frd](.claude/skills/frd/SKILL.md) | `/frd <feature>` | Đặc tả chi tiết từng chức năng: trường, kiểm tra, thông báo, xử lý | `docs/{feature}/frd/` | Khung |
| 9 | [/test-cases](.claude/skills/test-cases/SKILL.md) | `/test-cases <feature>` | Test case + ma trận truy vết FR → US → TC | `docs/{feature}/test/testcases/` | Khung |

**Khung**: đã định nghĩa đầu vào, đầu ra, mã định danh; nội dung lõi đang xây dựng. Khi được gọi, skill khung báo BA và không tự viết tài liệu.

## 2. Bắt đầu dự án mới

1. Trên GitHub bấm **Use this template** → tạo repo mới, rồi clone về máy.
2. Mở thư mục bằng VS Code có Claude Code.
3. Điền mục **Sản phẩm** trong [CLAUDE.md](CLAUDE.md): tên, slug sản phẩm, danh sách feature (slug = tên thư mục trong `docs/`). Sửa bản [CLAUDE.en.md](CLAUDE.en.md) tương ứng.
4. Điền [project-profile](docs/_product/project-profile.md): người dùng, module, ràng buộc, đối thủ. Có thể nhờ AI đề xuất bản nháp.
5. Chạy `/feature-discovery <feature>` cho feature đầu tiên, rồi đi tiếp theo quy trình ở mục 1.
6. Thay tiêu đề, mô tả trong README này bằng mô tả dự án; đổi tên tác giả trong `LICENSE.vi.md` / `LICENSE.en.md` nếu cần.

## 3. Cấu trúc thư mục

```
.
├── README, CLAUDE, CHANGELOG (.md + .en.md), LICENSE
├── .claude/
│   ├── settings.json              ← quyền của AI + khai báo hook
│   ├── rules/
│   │   ├── working-agreement.md   ← cách AI làm việc với BA
│   │   └── bilingual-docs.md      ← quy tắc song ngữ
│   ├── hooks/doc-history.js       ← tự ghi lịch sử tài liệu
│   └── skills/                    ← 9 skill, mỗi skill 1 thư mục (SKILL.md + khung tài liệu)
├── _scripts/check-before-push.sh  ← quét nội dung bản quyền / email trước khi push
└── docs/
    ├── _shared/                   ← glossary (thuật ngữ, mã định danh), history (hook tự ghi)
    ├── _product/                  ← project-profile, product-scope, feature-list, diagrams/, srs/
    ├── {feature}/                 ← discovery/, diagrams/, wireframes/, userstories/, frd/, test/testcases/
    ├── cr/                        ← Change Request + quy trình CR
    └── meetings/                  ← biên bản họp
```

Thư mục `{feature}/` được tạo khi chạy skill cho feature đó.

## 4. Nguyên tắc làm việc với AI

- **Đề xuất trước, hỏi sau** — AI đưa bản nháp cụ thể (con số, câu chữ, luồng), BA chỉ cần đồng ý hoặc sửa.
- **Xin phép trước khi ghi** — AI mô tả sẽ tạo/sửa gì, BA duyệt mới ghi.
- **Không bịa** — thiếu thông tin → câu hỏi mở `Q-xx`; giả định ghi rõ; tra cứu phải có nguồn.
- **Bắt mâu thuẫn** — thông tin mới trái điều đã chốt → AI dừng, hỏi lại, ghi `DEC-xx`.
- **Truy vết** — mã giữ nguyên qua mọi tài liệu; câu hỏi đã trả lời không xoá mà đánh dấu đã chốt.
- **Song ngữ** — mỗi tài liệu có bản Việt (`.md`, bản gốc) và Anh (`.en.md`), cùng cấu trúc.
- **Giới hạn quyền + lịch sử tự động** — AI chỉ được tự sửa trong `docs/`; mọi thay đổi được ghi lịch sử và có Git để quay lại.

## 5. Yêu cầu

- [Claude Code](https://claude.com/claude-code) (VS Code extension hoặc CLI).
- Node.js — để chạy hook ghi lịch sử.
- Git; trên Windows dùng Git Bash để chạy script trong `_scripts/`.

## 6. Giấy phép

[CC BY-NC 4.0](LICENSE.vi.md) — © 2026 nguyenthailananh. Được dùng lại và chỉnh sửa nếu **ghi tên tác giả** và **không dùng cho mục đích thương mại**.
