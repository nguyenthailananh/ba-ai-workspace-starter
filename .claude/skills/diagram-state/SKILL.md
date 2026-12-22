---
name: diagram-state
description: Vẽ sơ đồ trạng thái theo chuẩn UML 2.5 (Mermaid stateDiagram-v2) cho đối tượng có từ 3 trạng thái trở lên (vd đơn hàng) — bắt buộc có điểm bắt đầu ● và điểm kết thúc ◉, nhãn chuyển theo mẫu "sự kiện [điều kiện] / việc làm", kèm bảng chuyển bị cấm. Ghi vào `docs/{feature}/diagrams/{feature}-state.md` + HTML. Dùng `/diagram-state <feature> [đối tượng]`; skill khác (vd `/frd`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [đối tượng]"
---

# /diagram-state — State machine (UML 2.5, Mermaid)

Buộc nghĩ đủ mọi lần chuyển trạng thái: chuyển khi nào, ai / cái gì gây ra, và chuyển nào **không** được phép.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| Đối tượng có ≥ 3 trạng thái, có quy tắc chuyển | Chỉ 2 trạng thái → 1 dòng mô tả |
| Có chuyển bị cấm cần ghi rõ (vd "đã kết thúc không mở lại được") | Quan tâm trao đổi giữa các bên → `/diagram-sequence` |

## Đầu vào

Mục trạng thái / quy tắc / ngoại lệ trong Discovery Note và FRD; `glossary`; `{feature}-state.md` đã có.

## Đầu ra

`docs/{feature}/diagrams/{feature}-state.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-state`, tiêu đề `# {Feature} — State`. Mỗi đối tượng 1 mục. Dưới sơ đồ có bảng chuyển trạng thái (cột: `# | Chuyển | Sự kiện | Điều kiện | Việc làm | Ai gây ra | Mã liên quan`) và bảng **chuyển bị cấm**.

## Ký hiệu UML 2.5 → Mermaid

| Phần tử UML | Hình | Mermaid |
|---|---|---|
| Điểm bắt đầu (initial pseudostate) | ● | `[*] --> ChuaDenHan` |
| Trạng thái kết thúc (final state) | ◉ | `DaGhi --> [*]` |
| Trạng thái | Ô bo góc | `state "Chờ xác nhận" as ChoXacNhan` |
| Chuyển (transition) | Mũi tên, nhãn `sự kiện [điều kiện] / việc làm` | `ChuaDenHan --> DaGhi : 8:00 [chế độ Tự động] / tạo giao dịch` |
| Trạng thái con (composite) | Ô chứa ô | `state DangXuLy { … }` — chỉ khi BA cần |

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Bắt đầu | Đúng 1 `[*] --> {trạng thái đầu}` ở mức ngoài cùng (script **bắt**) | Không có trạng thái đầu |
| Kết thúc | Mọi trạng thái cuối nối `--> [*]` — ít nhất 1 (script **bắt**); trạng thái không có lối ra cũng không về `[*]` → script cảnh báo | Trạng thái cụt không rõ là cuối hay thiếu |
| Lối vào | Mọi trạng thái có đường vào (script cảnh báo) | Trạng thái mồ côi |
| Tên trạng thái | id không dấu + tên hiển thị: `state "Đang chạy" as DangChay`; tên là tính từ / phân từ ("Đã ghi", "Chờ xác nhận") | id có dấu cách / dấu tiếng Việt; tên là hành động ("Ghi") |
| Nhãn chuyển | Mẫu UML `sự kiện [điều kiện] / việc làm` — phần nào không có thì bỏ: `8:00 [Tự động] / tạo giao dịch`, `Bấm Bỏ qua`, `Xoá mẫu / ẩn khỏi danh sách` | Câu dài trộn sự kiện và điều kiện: "8:00 hoặc lúc lưu mẫu, Tự động" |
| Dấu `;` | Không dùng (script bắt — phần sau `;` thành ô rác) | `: Ghi; gửi thông báo` |
| Mã | Gắn mã ở cuối nhãn: `Bấm Ghi nhận [có mạng] (FR-30)` | Giải thích dài trên mũi tên — để ở bảng |
| Ký hiệu | Dưới hình 1 dòng: "Ký hiệu (UML): ● bắt đầu · ◉ kết thúc · nhãn = sự kiện [điều kiện] / việc làm" | |

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê đối tượng + trạng thái → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mỗi trạng thái nêu trong nguồn có trên sơ đồ; không thêm trạng thái không có căn cứ (nếu cần → `[giả định]`).
- Có ● và ít nhất 1 ◉; trạng thái cuối nghiệp vụ (vd Đã ghi, Bỏ qua, Đã huỷ) đều nối ◉.
- Mỗi lần chuyển có sự kiện và tác nhân (người dùng / lịch tự động / dịch vụ) ở bảng; điều kiện ghi trong `[ ]`.
- Bảng "chuyển bị cấm" khớp quy tắc đã chốt (vd đơn đã giao không quay lại Đang xử lý).
