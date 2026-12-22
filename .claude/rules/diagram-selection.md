---
paths:
  - ".claude/skills/diagram-usecase/**"
  - ".claude/skills/diagram-bpmn/**"
  - ".claude/skills/diagram-activity/**"
  - ".claude/skills/diagram-sequence/**"
  - ".claude/skills/diagram-state/**"
  - ".claude/skills/diagram-erd/**"
  - ".claude/skills/diagram-userflow/**"
  - "docs/**/diagrams/*.md"
---

# Diagram Selection — chọn loại sơ đồ và skill vẽ

Áp dụng khi vẽ sơ đồ tổng (trước / cùng `/srs`), user flow (trước `/wireframe`), sơ đồ luồng (khi viết `/frd`), hoặc khi BA hỏi "vẽ sơ đồ cho X". Mỗi loại sơ đồ có **một skill riêng** và **một file riêng mang đúng tên loại sơ đồ**; file này chỉ giúp chọn đúng skill. Cách viết và cách kiểm tra: `diagram-correctness.md`.

Nguyên tắc: **sơ đồ để người đọc hiểu nhanh hơn chữ**. Không vẽ cho đủ bộ, không vẽ lặp cùng một nội dung ở 2 chỗ.

## 1. Bảng chọn

Trả lời theo thứ tự, dừng ở câu "có" đầu tiên:

| # | Nội dung cần thể hiện | Loại sơ đồ — chuẩn | Skill | Công cụ | File đầu ra (cố định, mỗi sơ đồ 1 mục) |
|---|---|---|---|---|---|
| 1 | Ai làm được việc gì với hệ thống | Use case — UML 2.5 | `/diagram-usecase` | PlantUML | `docs/_product/diagrams/{product}-usecase.md` |
| 2 | Quy trình nghiệp vụ tổng cấp sản phẩm, đi qua nhiều vai trò; trao đổi với dịch vụ ngoài | BPMN 2.0 | `/diagram-bpmn` | Cú pháp gọn → BPMN XML, xem bằng bpmn-js | `docs/_product/diagrams/{product}-bpmn.md` |
| 3 | Các nhóm thông tin được lưu và liên quan nhau (1 – nhiều) | ERD — ký hiệu crow's foot | `/diagram-erd` | Mermaid `erDiagram` | `docs/_product/diagrams/{product}-erd.md` |
| 4 | Một đối tượng có ≥ 3 trạng thái và quy tắc chuyển trạng thái | State machine — UML 2.5 | `/diagram-state` | Mermaid `stateDiagram-v2` | `docs/{feature}/diagrams/{feature}-state.md` |
| 5 | Thứ tự trao đổi theo thời gian giữa người dùng, app và dịch vụ ngoài (chờ, hết giờ, lỗi) | Sequence — UML 2.5 | `/diagram-sequence` | Mermaid `sequenceDiagram` | `docs/{feature}/diagrams/{feature}-sequence.md` |
| 6 | Luồng xử lý của 1 chức năng, có rẽ nhánh / lặp (kể cả nhiều vai trò — ai làm ghi ở bảng bước) | Activity — UML 2.5 | `/diagram-activity` | Mermaid `flowchart TD` | `docs/{feature}/diagrams/{feature}-activity.md` |
| 7 | Màn hình nào dẫn sang màn hình nào, chia flow cho wireframe | User flow | `/diagram-userflow` | Mermaid `flowchart TD` | `docs/{feature}/diagrams/{feature}-userflow.md` |

Tên file, tiêu đề file và `type:` frontmatter luôn ghi **đúng tên loại sơ đồ** (`bpmn`, `activity`, `sequence`, `state`, `usecase`, `erd`, `userflow`) — không dùng tên chung chung như `process`, `flows`, `states`.

BPMN (`/diagram-bpmn`) dùng cho quy trình **tổng** cấp sản phẩm, đặt trong SRS. Luồng **chi tiết** của 1 chức năng → `/diagram-activity`, đặt trong FRD.

Không có skill riêng cho sơ đồ bối cảnh (context) và swimlane: vai trò / dịch vụ ngoài đã thể hiện ở use case + BPMN; luồng giữa các module ở `product-scope` (ASCII); luồng nhiều vai trò của 1 chức năng vẽ bằng activity, cột "Ai làm" ở bảng bước.

## 2. Khi nào KHÔNG vẽ

| Loại | Không vẽ khi | Thay bằng |
|---|---|---|
| Activity | Luồng thẳng, không rẽ nhánh, ≤ 5 bước | Danh sách bước đánh số |
| State | Chỉ 2 trạng thái | 1 dòng mô tả hoặc bảng |
| Sequence | Chỉ 1 vai trò, không gọi dịch vụ ngoài | `/diagram-activity` |
| Use case | 1 vai trò + 1–2 việc | 1 câu mô tả |
| ERD | Chỉ 1 nhóm thông tin | Bảng trường dữ liệu |
| BPMN | Quy trình chỉ 1 vai trò, không trao đổi với ai | Không vẽ thêm |

## 3. Giai đoạn nào vẽ gì

SRS mô tả sản phẩm **ở mức tổng** (IEEE 29148: bối cảnh sản phẩm, tóm tắt chức năng, dữ liệu logic) — không đi vào luồng từng chức năng. Luồng chi tiết thuộc FRD.

| Giai đoạn | Sơ đồ | Lý do |
|---|---|---|
| `/feature-discovery`, `/product-scope`, `/feature-list` | **ASCII** trong tài liệu, BA sửa tối đa 3 lần ngay trong chat | Luồng còn đổi nhiều; ASCII sửa nhanh, đọc được ngay trong chat |
| Sơ đồ tổng — trước / cùng `/srs` | `/diagram-usecase` · `/diagram-bpmn` · `/diagram-erd` — gọi lẻ, hoặc `/srs` (ghi SRS xong) hỏi BA muốn vẽ sơ đồ nào rồi gọi **chuỗi** | Đúng các phần sơ đồ SRS cần: ai làm gì, quy trình tổng, nhóm thông tin được lưu |
| Sau SRS, trước `/wireframe` | `/diagram-userflow` — gọi lẻ cho từng feature (không thuộc SRS) | Biết flow gồm màn nào mới vẽ wireframe đúng phạm vi |
| `/frd` | `/diagram-activity` · `/diagram-sequence` · `/diagram-state` cho từng chức năng cần hình | Luồng rẽ nhánh, trao đổi với dịch vụ ngoài, vòng đời trạng thái là mức đặc tả chức năng |
| Sửa một sơ đồ đã có | Gọi **lẻ** skill của loại đó | Sửa tài liệu nguồn không tự vẽ lại sơ đồ |

## 4. Không vẽ lặp

- Mỗi sơ đồ chỉ có **một bản gốc** trong file `diagrams/` của nó. Tài liệu khác (SRS, FRD, Discovery…) **không chép lại** sơ đồ, kể cả dạng ASCII — chỉ đặt 1 dòng link:
  `> Sơ đồ: [{file}.html]({đường dẫn}/{file}.html) — mục {n}` (bản EN: `> Diagram: … — section {n}`).
  Trang `/preview` tự vẽ hình thật tại dòng này.
- Sơ đồ ASCII của Discovery / Product Scope / Feature List: khi đã có sơ đồ thật cùng nội dung → **bỏ khối ASCII**, giữ danh sách bước + dòng link. ASCII chỉ còn ở chỗ chưa có sơ đồ thật (vd luồng giữa các module ở `product-scope`). Cây chức năng (`├──`) là danh sách, không phải sơ đồ — giữ.
- Trong một file sơ đồ: không vẽ thêm "hình tổng" gộp lại các hình nhỏ đã có (vd user flow chỉ vẽ từng flow).
- Hai loại sơ đồ khác mức (BPMN tổng ở SRS ↔ activity chi tiết ở FRD) không tính là lặp.

## 5. Mức trừu tượng — không trộn

- Use case (bản chữ trong SRS / FRD) mô tả nghiệp vụ, **không** chứa sequence / state. Sơ đồ nằm ở file riêng và ghi ngược "Liên quan: F…, FR…".
- Ngoại lệ duy nhất: activity được nhúng (bằng dòng link) vào mô tả chức năng khi quy trình có ≥ 3 điểm rẽ nhánh.

## 6. Bộ sơ đồ thường cần

| Phạm vi | Ở SRS (sơ đồ tổng) | Trước wireframe | Ở FRD (sơ đồ luồng) |
|---|---|---|---|
| Cả sản phẩm | `/diagram-usecase` · `/diagram-bpmn` · `/diagram-erd` (1 ERD chung) | — | — |
| Feature gọi dịch vụ ngoài (vd dịch vụ AI, thanh toán) | — (nhóm thông tin vào ERD chung) | `/diagram-userflow` | `/diagram-activity` cho luồng chính · `/diagram-sequence` cho lần gọi dịch vụ ngoài · `/diagram-state` nếu có |
| Feature nhập liệu (tạo / sửa / xoá bản ghi) | — | `/diagram-userflow` | `/diagram-activity` cho luồng có rẽ nhánh · `/diagram-state` cho đối tượng có ≥ 3 trạng thái |
| Feature báo cáo | — | `/diagram-userflow` | `/diagram-activity` nếu có rẽ nhánh; thường không cần state |

## 7. Vai trò dùng thống nhất (làn / khung / participant / cột "Ai làm")

| VI | EN | Ghi chú |
|---|---|---|
| Người dùng | User | Sequence: `actor` (hình người); use case: actor chính |
| App | App | Phần người dùng thao tác + phía máy chủ của sản phẩm, gộp làm một khi mô tả nghiệp vụ |
| Dịch vụ {tên} — theo mục "Dịch vụ bên ngoài" của project-profile (vd Dịch vụ AI, Dịch vụ thanh toán) | {Name} service — theo glossary | Hệ thống bên ngoài sản phẩm. BPMN: **khung riêng** (`external`), không phải làn |
| Hệ thống (lịch tự động) | System (scheduler) | Việc tự chạy theo giờ, vd gửi nhắc hằng ngày. BPMN: làn trong khung sản phẩm |

Chỉ tách "App" thành nhiều phần khi BA yêu cầu — tài liệu BA mô tả nghiệp vụ, không mô tả kiến trúc.

## Tóm tắt 1 dòng

> Ai làm gì → `/diagram-usecase` · Quy trình tổng → `/diagram-bpmn` · Dữ liệu → `/diagram-erd` · Trạng thái → `/diagram-state` · Theo thời gian → `/diagram-sequence` · Luồng chức năng → `/diagram-activity` · Màn hình → `/diagram-userflow`.
