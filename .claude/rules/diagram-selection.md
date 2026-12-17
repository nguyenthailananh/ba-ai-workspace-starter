---
paths:
  - ".claude/skills/diagram-context/**"
  - ".claude/skills/diagram-usecase/**"
  - ".claude/skills/diagram-bpmn/**"
  - ".claude/skills/diagram-activity/**"
  - ".claude/skills/diagram-swimlane/**"
  - ".claude/skills/diagram-sequence/**"
  - ".claude/skills/diagram-state/**"
  - ".claude/skills/diagram-erd/**"
  - ".claude/skills/diagram-userflow/**"
  - "docs/**/diagrams/*.md"
---

# Diagram Selection — chọn loại sơ đồ và skill vẽ

Áp dụng khi vẽ sơ đồ tổng (trước / cùng `/srs`), user flow (trước `/wireframe`), sơ đồ luồng (khi viết `/frd`), hoặc khi BA hỏi "vẽ sơ đồ cho X". Mỗi loại sơ đồ có **một skill riêng**; file này chỉ giúp chọn đúng skill. Cách viết và cách kiểm tra: `diagram-correctness.md`.

Nguyên tắc: **sơ đồ để người đọc hiểu nhanh hơn chữ**. Không vẽ cho đủ bộ.

## 1. Bảng chọn

Trả lời theo thứ tự, dừng ở câu "có" đầu tiên:

| # | Nội dung cần thể hiện | Loại sơ đồ | Skill | Công cụ | File đầu ra (cố định, mỗi sơ đồ 1 mục) |
|---|---|---|---|---|---|
| 1 | Sản phẩm nằm giữa ai / hệ thống ngoài nào; các module nối nhau thế nào | Context + luồng module | `/diagram-context` | Mermaid `flowchart LR` | `docs/_product/diagrams/{product}-context.md` |
| 2 | Ai làm được việc gì với hệ thống | Use case | `/diagram-usecase` | PlantUML | `docs/_product/diagrams/{product}-usecase.md` |
| 2b | Quy trình nghiệp vụ tổng cấp sản phẩm, đi qua nhiều vai trò (người dùng, sản phẩm, dịch vụ ngoài, lịch tự động) | BPMN 2.0 | `/diagram-bpmn` | Cú pháp gọn → BPMN XML, xem bằng bpmn-js | `docs/_product/diagrams/{product}-process.md` |
| 3 | Một đối tượng có ≥ 3 trạng thái và quy tắc chuyển trạng thái | State | `/diagram-state` | Mermaid `stateDiagram-v2` | `docs/{feature}/diagrams/{feature}-states.md` |
| 4 | Thứ tự trao đổi theo thời gian giữa app và dịch vụ ngoài (chờ, hết giờ, lỗi) | Sequence | `/diagram-sequence` | Mermaid `sequenceDiagram` | `docs/{feature}/diagrams/{feature}-flows.md` |
| 5 | Quy trình ≥ 3 vai trò, hoặc chuyển qua lại giữa các vai trò nhiều lần | Activity swimlane | `/diagram-swimlane` | PlantUML activity | `docs/{feature}/diagrams/{feature}-flows.md` |
| 6 | Quy trình 1–2 vai trò, có rẽ nhánh / lặp | Activity | `/diagram-activity` | Mermaid `flowchart TD` | `docs/{feature}/diagrams/{feature}-flows.md` |
| 7 | Các nhóm thông tin được lưu và liên quan nhau (1 – nhiều) | Data model nghiệp vụ (cả sản phẩm) | `/diagram-erd` | Mermaid `erDiagram` | `docs/_product/diagrams/{product}-erd.md` |
| 8 | Màn hình nào dẫn sang màn hình nào, chia flow cho wireframe | User flow | `/diagram-userflow` | Mermaid `flowchart TD` | `docs/{feature}/diagrams/{feature}-userflow.md` |

BPMN (`/diagram-bpmn`) dùng cho quy trình **tổng** cấp sản phẩm, đặt trong SRS. Quy trình **chi tiết** nhiều vai trò của 1 chức năng → `/diagram-swimlane`, đặt trong FRD.

## 2. Khi nào KHÔNG vẽ

| Loại | Không vẽ khi | Thay bằng |
|---|---|---|
| Activity / swimlane | Luồng thẳng, không rẽ nhánh, ≤ 5 bước | Danh sách bước đánh số |
| Swimlane | Chỉ 1–2 vai trò, ít chuyển qua lại | `/diagram-activity` (nhẹ, GitHub hiển thị được) |
| State | Chỉ 2 trạng thái | 1 dòng mô tả hoặc bảng |
| Sequence | Chỉ 1 vai trò, không gọi dịch vụ ngoài | `/diagram-activity` |
| Use case | 1 vai trò + 1–2 việc | 1 câu mô tả |
| ERD | Chỉ 1 nhóm thông tin | Bảng trường dữ liệu |
| BPMN | Quy trình chỉ 1 vai trò, hoặc đã thể hiện đủ ở luồng module của `/diagram-context` | Không vẽ thêm |

## 3. Giai đoạn nào vẽ gì

SRS mô tả sản phẩm **ở mức tổng** (IEEE 29148: bối cảnh sản phẩm, tóm tắt chức năng, dữ liệu logic) — không đi vào luồng từng chức năng. Luồng chi tiết thuộc FRD.

| Giai đoạn | Sơ đồ | Lý do |
|---|---|---|
| `/feature-discovery`, `/product-scope`, `/feature-list` | **ASCII** trong tài liệu, BA sửa tối đa 3 lần ngay trong chat | Luồng còn đổi nhiều; ASCII sửa nhanh, đọc được ngay trong chat |
| Sơ đồ tổng — trước / cùng `/srs` | `/diagram-context` · `/diagram-usecase` · `/diagram-bpmn` · `/diagram-erd` — gọi lẻ, hoặc `/srs` (ghi SRS xong) hỏi BA muốn vẽ sơ đồ nào rồi gọi **chuỗi** | Đúng các phần sơ đồ SRS cần: bối cảnh, ai làm gì, quy trình tổng, nhóm thông tin được lưu |
| Sau SRS, trước `/wireframe` | `/diagram-userflow` — gọi lẻ cho từng feature (không thuộc SRS) | Biết flow gồm màn nào mới vẽ wireframe đúng phạm vi |
| `/frd` | `/diagram-activity` · `/diagram-swimlane` · `/diagram-sequence` · `/diagram-state` cho từng chức năng cần hình | Luồng rẽ nhánh, trao đổi với dịch vụ ngoài, vòng đời trạng thái là mức đặc tả chức năng |
| Sửa một sơ đồ đã có | Gọi **lẻ** skill của loại đó | Sửa tài liệu nguồn không tự vẽ lại sơ đồ |

SRS nhúng **bản ASCII tóm tắt + link HTML** của 4 sơ đồ tổng (xem `/srs` SKILL "Nhúng bản ASCII + link HTML"); **không** trỏ tới sơ đồ luồng / trạng thái / sequence — FRD trỏ tới chúng.

## 4. Mức trừu tượng — không trộn

- Use case (bản chữ trong SRS / FRD) mô tả nghiệp vụ, **không** chứa sequence / state. Sơ đồ nằm ở file `flows` / `states` riêng và ghi ngược "Liên quan: F…, FR…".
- Ngoại lệ duy nhất: activity được nhúng vào mô tả chức năng khi quy trình có ≥ 3 điểm rẽ nhánh.

## 5. Bộ sơ đồ thường cần

| Phạm vi | Ở SRS (sơ đồ tổng) | Trước wireframe | Ở FRD (sơ đồ luồng) |
|---|---|---|---|
| Cả sản phẩm | `/diagram-context` · `/diagram-usecase` · `/diagram-bpmn` · `/diagram-erd` (1 ERD chung) | — | — |
| Feature gọi dịch vụ ngoài (vd dịch vụ AI, thanh toán) | — (nhóm thông tin vào ERD chung) | `/diagram-userflow` | `/diagram-activity` hoặc `/diagram-swimlane` cho luồng chính · `/diagram-sequence` cho lần gọi dịch vụ ngoài · `/diagram-state` nếu có |
| Feature nhập liệu (tạo / sửa / xoá bản ghi) | — (nhóm thông tin vào ERD chung; danh sách trường chi tiết ở FRD) | `/diagram-userflow` | `/diagram-activity` cho luồng có rẽ nhánh · `/diagram-state` cho đối tượng có ≥ 3 trạng thái (vd đơn hàng) |
| Feature báo cáo | — (nhóm thông tin vào ERD chung) | `/diagram-userflow` | `/diagram-activity` nếu có rẽ nhánh; thường không cần state |

## 6. Vai trò dùng thống nhất (lane / participant)

| VI | EN | Ghi chú |
|---|---|---|
| Người dùng | User | |
| App | App | Phần người dùng thao tác + phía máy chủ của sản phẩm, gộp làm một khi mô tả nghiệp vụ (web thì gọi "Hệ thống" nếu BA muốn) |
| Dịch vụ {tên} — theo mục "Dịch vụ bên ngoài" của project-profile (vd Dịch vụ AI, Dịch vụ thanh toán) | {Name} service — theo glossary (vd AI service, Payment service) | Hệ thống bên ngoài sản phẩm; mỗi dịch vụ 1 vai trò |
| Hệ thống (lịch tự động) | System (scheduler) | Việc tự chạy theo giờ, vd gửi nhắc hằng ngày |

Chỉ tách "App" thành nhiều phần khi BA yêu cầu — tài liệu BA mô tả nghiệp vụ, không mô tả kiến trúc.

## Tóm tắt 1 dòng

> Bối cảnh → `/diagram-context` · Ai làm gì → `/diagram-usecase` · Quy trình tổng → `/diagram-bpmn` · Trạng thái → `/diagram-state` · Theo thời gian → `/diagram-sequence` · Nhiều vai trò → `/diagram-swimlane` · 1–2 vai trò → `/diagram-activity` · Dữ liệu → `/diagram-erd` · Màn hình → `/diagram-userflow`.
