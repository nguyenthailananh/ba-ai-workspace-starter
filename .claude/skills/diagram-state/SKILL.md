---
name: diagram-state
description: Vẽ sơ đồ trạng thái (Mermaid stateDiagram-v2) cho đối tượng có từ 3 trạng thái trở lên (vd giao dịch định kỳ) — mọi lần chuyển có điều kiện, và các lần chuyển bị cấm. Ghi vào `docs/{feature}/diagrams/{feature}-states.md` + HTML. Dùng `/diagram-state <feature> [đối tượng]`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [đối tượng]"
---

# /diagram-state — State (Mermaid)

Buộc nghĩ đủ mọi lần chuyển trạng thái: chuyển khi nào, ai / cái gì gây ra, và chuyển nào **không** được phép.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| Đối tượng có ≥ 3 trạng thái, có quy tắc chuyển | Chỉ 2 trạng thái → 1 dòng mô tả |
| Có chuyển bị cấm cần ghi rõ (vd "đã kết thúc không mở lại được") | Quan tâm trao đổi giữa các bên → `/diagram-sequence` |

## Đầu vào

Mục trạng thái / quy tắc / ngoại lệ trong Discovery Note; `glossary`; `{feature}-states.md` đã có.

## Đầu ra

`docs/{feature}/diagrams/{feature}-states.md` + `.en.md` + `.html` + `.en.html` — mỗi đối tượng 1 mục. Dưới sơ đồ có bảng chuyển trạng thái và danh sách **chuyển bị cấm**.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Bắt đầu | `[*] --> DangChay` (script cảnh báo nếu thiếu) | Không có trạng thái đầu |
| Kết thúc | Trạng thái cuối nối `--> [*]` (script cảnh báo trạng thái không lối ra) | Trạng thái cụt không rõ là cuối hay thiếu |
| Lối vào | Mọi trạng thái có đường vào (script cảnh báo) | Trạng thái mồ côi |
| Tên trạng thái | id không dấu + tên hiển thị: `state "Đang chạy" as DangChay` | id có dấu cách / dấu tiếng Việt |
| Nhãn chuyển | Ngắn: `DangChay --> TamDung : Người dùng tạm dừng` | Có dấu `;` (script bắt — phần sau `;` thành ô rác) |
| Điều kiện | Ghi mã: `: Đến hạn (BR-10)` | Giải thích dài trên mũi tên |

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê đối tượng + trạng thái → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mỗi trạng thái nêu trong Discovery Note có trên sơ đồ; không thêm trạng thái không có căn cứ (nếu cần → `[giả định]`).
- Mỗi lần chuyển có tác nhân (người dùng / lịch tự động / dịch vụ) và điều kiện.
- Bảng "chuyển bị cấm" khớp quy tắc đã chốt (vd sửa định kỳ không đổi lần đã ghi).
