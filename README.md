# BA AI Workspace Starter

> 🇻🇳 Tiếng Việt · [🇬🇧 English](README.en.md)

Bộ khung để làm tài liệu phân tích nghiệp vụ (BA) cùng **Claude Code**: 18 skill nối nhau theo quy trình BA, quy tắc làm việc giữa AI và BA, hook tự ghi lịch sử tài liệu, mọi tài liệu song ngữ Việt – Anh và có mã truy vết xuyên suốt.

Ví dụ dùng thực tế: [Personal Finance Assistant](https://github.com/nguyenthailananh/Personal-Finance-Assistant).

## 1. Quy trình BA & skill

```
 /feature-discovery ──► /product-scope ──► /feature-list ──► [sơ đồ tổng] ──► /srs
   (từng feature)         (cả sản phẩm)      (cả sản phẩm)    (cả sản phẩm)    │
       ┌───────────────────────────────────────────────────────────────────────┘
       ▼
 /diagram-userflow ──► /wireframe ──► /user-story ──► /frd + [sơ đồ luồng] ──► /test-cases
 (từng feature)                                        (từng chức năng)         │
       ┌────────────────────────────────────────────────────────────────────────┘
       ▼
 CR ──► Lịch sử / Phiên bản
```

`[sơ đồ tổng]` = 4a context, 4b use case, 4i BPMN, 4g ERD — sơ đồ cấp sản phẩm mà SRS cần (IEEE 29148), gọi lẻ hoặc do `/srs` gọi (BA chọn vẽ sơ đồ nào). `4h` user flow vẽ sau SRS, trước wireframe. `[sơ đồ luồng]` = 4c–4f, vẽ cho từng chức năng khi viết FRD. Chọn theo [diagram-selection.md](.claude/rules/diagram-selection.md).

Mỗi bước là một skill; skill sau đọc đầu ra của các bước trước làm nguồn. Mã `BR / MSG / Q / DEC / F / FR / NFR / SCR` giữ nguyên xuyên suốt để truy vết.

| # | Skill (mô tả) | Cách dùng | Làm gì | Đầu ra lưu tại | Trạng thái |
|---|---|---|---|---|---|
| 1 | [/feature-discovery](.claude/skills/feature-discovery/SKILL.md) | `/feature-discovery <feature hoặc ý tưởng>` | Đào sâu ý tưởng một module trước khi viết yêu cầu: ai dùng, vấn đề gì, đối thủ làm sao, quy tắc nào, điều gì chưa rõ. AI đề xuất trước, BA sửa qua 6 vòng | `docs/{feature}/discovery/` | Hoàn thiện |
| 2 | [/product-scope](.claude/skills/product-scope/SKILL.md) | `/product-scope` | Nhìn cả sản phẩm: có mấy module, mỗi module làm gì / không làm gì, các module nối nhau thế nào | `docs/_product/product-scope.md` | Hoàn thiện |
| 3 | [/feature-list](.claude/skills/feature-list/SKILL.md) | `/feature-list` | Chia từng module thành chức năng có mã (F1.01…), xếp ưu tiên Must / Should / Could, ghi phụ thuộc, theo dõi chức năng nào đã có tài liệu gì | `docs/_product/feature-list.md` | Hoàn thiện |
| 4a | [/diagram-context](.claude/skills/diagram-context/SKILL.md) | `/diagram-context` | Sản phẩm ở giữa, xung quanh là người dùng và dịch vụ ngoài; mũi tên ghi trao đổi gì, kèm luồng giữa các module | `docs/_product/diagrams/{product}-context.md` | Hoàn thiện |
| 4b | [/diagram-usecase](.claude/skills/diagram-usecase/SKILL.md) | `/diagram-usecase` | Ai làm được việc gì với sản phẩm | `docs/_product/diagrams/{product}-usecase.md` | Hoàn thiện |
| 4c | [/diagram-activity](.claude/skills/diagram-activity/SKILL.md) | `/diagram-activity <feature>` | Luồng một chức năng có rẽ nhánh (1–2 vai trò) | `docs/{feature}/diagrams/{feature}-flows.md` | Hoàn thiện |
| 4d | [/diagram-swimlane](.claude/skills/diagram-swimlane/SKILL.md) | `/diagram-swimlane <feature>` | Luồng chia làn khi có từ 3 bên tham gia (vd người dùng, app, dịch vụ ngoài, lịch tự động) | `docs/{feature}/diagrams/{feature}-flows.md` | Hoàn thiện |
| 4e | [/diagram-sequence](.claude/skills/diagram-sequence/SKILL.md) | `/diagram-sequence <feature>` | Trao đổi theo thời gian giữa app và dịch vụ ngoài: gửi gì, chờ bao lâu, hết giờ / lỗi thì sao | `docs/{feature}/diagrams/{feature}-flows.md` | Hoàn thiện |
| 4f | [/diagram-state](.claude/skills/diagram-state/SKILL.md) | `/diagram-state <feature>` | Các trạng thái của một đối tượng và chuyển nào được / bị cấm (vd đơn hàng: Chờ thanh toán → Đã giao / Đã huỷ) | `docs/{feature}/diagrams/{feature}-states.md` | Hoàn thiện |
| 4g | [/diagram-erd](.claude/skills/diagram-erd/SKILL.md) | `/diagram-erd` | Sản phẩm lưu những nhóm thông tin nào, liên quan nhau ra sao (vd 1 khách hàng có nhiều đơn hàng) — 1 sơ đồ chung | `docs/_product/diagrams/{product}-erd.md` | Hoàn thiện |
| 4h | [/diagram-userflow](.claude/skills/diagram-userflow/SKILL.md) | `/diagram-userflow <feature>` | Các màn hình của một module và cách chuyển giữa chúng, kể cả khi lỗi; chia sẵn từng flow để vẽ wireframe | `docs/{feature}/diagrams/{feature}-userflow.md` | Hoàn thiện |
| 4i | [/diagram-bpmn](.claude/skills/diagram-bpmn/SKILL.md) | `/diagram-bpmn` | Quy trình nghiệp vụ chuẩn BPMN: làn theo vai trò, bước, chỗ rẽ nhánh; tải được file .bpmn mở bằng Camunda / Bizagi | `docs/_product/diagrams/{product}-process.md` | Hoàn thiện |
| 5 | [/srs](.claude/skills/srs/SKILL.md) | `/srs [module]` | Đặc tả yêu cầu chung cho cả sản phẩm: hệ thống phải làm gì (FR), chạy tốt cỡ nào (NFR), quy tắc, lỗi, câu thông báo. Đầu buổi hỏi module nào viết chi tiết; viết xong hỏi muốn vẽ sơ đồ tổng nào | `docs/_product/srs/` | Hoàn thiện |
| 6 | [/wireframe](.claude/skills/wireframe/SKILL.md) | `/wireframe <feature>` | Vẽ khung từng màn hình theo các flow ở user flow | `docs/{feature}/wireframes/` | Khung |
| 7 | [/user-story](.claude/skills/user-story/SKILL.md) | `/user-story <feature>` | Yêu cầu theo góc nhìn người dùng: "Là người dùng, tôi muốn… để…", kèm tiêu chí chấp nhận Given / When / Then — điều kiện để coi là làm đúng | `docs/{feature}/userstories/` | Hoàn thiện |
| 8 | [/frd](.claude/skills/frd/SKILL.md) | `/frd <feature>` | Đặc tả từng chức năng thật chi tiết: bấm gì, app làm gì từng bước, lỗi ở bước nào rẽ đi đâu, trường dữ liệu, câu thông báo; viết xong hỏi muốn vẽ sơ đồ luồng nào (4c–4f) | `docs/{feature}/frd/` | Hoàn thiện |
| 9 | [/test-cases](.claude/skills/test-cases/SKILL.md) | `/test-cases <feature>` | Biến FRD + user story thành kịch bản kiểm thử cho QA: làm gì, dữ liệu nào, thấy gì thì đạt; phủ luồng chính, lỗi, giá trị biên, trạng thái. Chỗ thiếu căn cứ ghi "Cần BA cấp", không bịa. Kèm trang HTML để review | `docs/{feature}/test/testcases/` | Hoàn thiện |
| 10 | [/preview](.claude/skills/preview/SKILL.md) | `/preview [feature]` | Gom tài liệu thành 1 trang HTML để đọc liền mạch: mục lục, trạng thái từng tài liệu, sơ đồ vẽ thật (cả sơ đồ luồng ASCII của Discovery / Product Scope; cây chức năng giữ dạng chữ), mã FR / BR / MSG / US / TC bấm được để nhảy tới chỗ định nghĩa. Không ghi feature → cả sản phẩm; ghi feature → chỉ feature đó, kèm phần SRS của nó. Chạy bất cứ lúc nào | `docs/_product/{product}-preview.html` · `docs/{feature}/{feature}-preview.html` | Hoàn thiện |

**Khung**: đã định nghĩa đầu vào, đầu ra, mã định danh; nội dung lõi đang xây dựng. Khi được gọi, skill khung báo BA và không tự viết tài liệu.

**Chạy ngầm, không phải lệnh:**
- **Change Request** — tài liệu đã `approved` không sửa thẳng; phải lập CR ghi đổi gì, vì sao, ảnh hưởng tới đâu. Máy tự chặn nếu sửa khi chưa có CR.
- **Lịch sử tài liệu** — mỗi lần AI tạo / sửa tài liệu, máy tự ghi 1 dòng vào `docs/_shared/history.md`.
- **Phiên bản** — chốt một bộ tài liệu thì ghi mốc vào `CHANGELOG.md` và gắn git tag `docs-vX.Y.Z` để giữ đúng bản đã chốt.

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
│   │   ├── bilingual-docs.md      ← quy tắc song ngữ
│   │   ├── diagram-selection.md   ← chọn loại sơ đồ và skill vẽ
│   │   ├── diagram-correctness.md ← cách viết, kiểm tra và giữ sơ đồ dễ đọc
│   │   └── change-request.md      ← sửa tài liệu đã approved qua CR
│   ├── hooks/doc-history.js       ← tự ghi lịch sử tài liệu
│   ├── hooks/approved-guard.js    ← chặn sửa tài liệu approved khi chưa có CR
│   └── skills/                    ← 18 skill, mỗi skill 1 thư mục (SKILL.md + khung tài liệu)
├── _scripts/
│   ├── check-before-push.sh       ← quét nội dung bản quyền / email trước khi push
│   ├── render-diagrams.js         ← kiểm tra sơ đồ + sinh HTML để xem
│   ├── render-testcases.js        ← kiểm tra test case + sinh trang review
│   └── render-preview.js          ← sinh trang xem tài liệu gom một chỗ (/preview)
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
- Node.js — để chạy hook ghi lịch sử và script kiểm tra / xem sơ đồ.
- Trình duyệt có Internet — để xem sơ đồ dạng HTML (Mermaid tải thư viện; PlantUML lấy ảnh từ plantuml.com, nội dung sơ đồ được gửi ra ngoài).
- Git; trên Windows dùng Git Bash để chạy script trong `_scripts/`.

## 6. Giấy phép

[CC BY-NC 4.0](LICENSE.vi.md) — © 2026 nguyenthailananh. Được dùng lại và chỉnh sửa nếu **ghi tên tác giả** và **không dùng cho mục đích thương mại**.
