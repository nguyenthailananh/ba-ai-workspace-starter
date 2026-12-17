---
name: diagram-sequence
description: Vẽ sơ đồ sequence (Mermaid) cho trao đổi theo thời gian giữa Người dùng, App và dịch vụ ngoài (vd dịch vụ thanh toán, dịch vụ AI) — gồm chờ, hết giờ, trả lời lỗi. Ghi vào `docs/{feature}/diagrams/{feature}-flows.md` + HTML. Dùng `/diagram-sequence <feature> [tên luồng]`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [tên luồng]"
---

# /diagram-sequence — Sequence (Mermaid)

Cho thấy **ai gửi gì cho ai, theo thứ tự nào, chờ bao lâu, lỗi thì sao**. Hợp nhất với các feature gọi dịch vụ ngoài phải chờ trả lời, có hết giờ hoặc lỗi.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| ≥ 2 bên trao đổi, có gọi dịch vụ ngoài, có thời gian chờ / hết giờ / trả lời lỗi | Chỉ 1 vai trò, không gọi ngoài → `/diagram-activity` |
| | Cần cho thấy vòng đời trạng thái của một đối tượng → `/diagram-state` |

## Đầu vào

Luồng, giới hạn thời gian, thông báo, ngoại lệ (dịch vụ lỗi / chậm) trong Discovery Note; `product-scope` (dịch vụ ngoài dùng cho mục đích gì); `glossary`; file flows đã có.

## Đầu ra

`docs/{feature}/diagrams/{feature}-flows.md` + `.en.md` + `.html` + `.en.html` — mỗi tình huống 1 mục.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Bên tham gia | Khai báo đầu sơ đồ: `participant PAY as Dịch vụ thanh toán` (script cảnh báo nếu thiếu) | Dùng tên chưa khai báo |
| Mức nghiệp vụ | Tin nhắn là việc nghiệp vụ: `A->>PAY: Yêu cầu thanh toán` | Tên API, mã HTTP, tên bảng |
| Gọi / trả lời | Gọi `->>`, trả lời `-->>` | Trộn lẫn |
| Nhánh | `alt Trả lời trong 3 giây` … `else Hết giờ` … `end` (script bắt thiếu `end`) | Chỉ vẽ trường hợp suôn sẻ |
| Tuỳ chọn | `opt Người dùng có đính kèm ảnh` … `end` | |
| Dấu `;` | `A->>B: Lưu, rồi gửi đi` | `A->>B: Lưu; rồi gửi đi` (script bắt) |
| Con số | Ghi đúng số đã chốt: `Hết giờ (3 giây, BR-05)` | "Chờ một lúc" |

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê tình huống → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mọi lần gọi dịch vụ ngoài có nhánh: trả lời đúng hạn / hết giờ / lỗi.
- Thời gian chờ, số lần thử lại khớp con số trong Discovery Note.
- Dữ liệu gửi ra ngoài đúng phạm vi đã chốt (vd không gửi số thẻ nếu Discovery ghi "chỉ lưu nội bộ, không gửi ra ngoài").
