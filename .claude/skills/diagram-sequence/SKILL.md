---
name: diagram-sequence
description: Vẽ sơ đồ sequence theo chuẩn UML 2.5 (Mermaid) cho trao đổi theo thời gian giữa Người dùng (actor), App và dịch vụ ngoài (vd dịch vụ thanh toán, dịch vụ AI) — tin nhắn có chờ / không chờ trả lời, khối alt / opt / loop có điều kiện (hiện trong [ ]), đánh số tin nhắn; gồm chờ, hết giờ, trả lời lỗi. Ghi vào `docs/{feature}/diagrams/{feature}-sequence.md` + HTML. Dùng `/diagram-sequence <feature> [tên luồng]`; skill khác (vd `/frd`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [tên luồng]"
---

# /diagram-sequence — Sequence (UML 2.5, Mermaid)

Cho thấy **ai gửi gì cho ai, theo thứ tự nào, chờ bao lâu, lỗi thì sao**. Hợp nhất với các feature gọi dịch vụ ngoài phải chờ trả lời, có hết giờ hoặc lỗi.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| ≥ 2 bên trao đổi, có gọi dịch vụ ngoài, có thời gian chờ / hết giờ / trả lời lỗi | Chỉ 1 vai trò, không gọi ngoài → `/diagram-activity` |
| | Cần cho thấy vòng đời trạng thái của một đối tượng → `/diagram-state` |

## Đầu vào

Luồng, giới hạn thời gian, thông báo, ngoại lệ (dịch vụ lỗi / chậm) trong Discovery Note và FRD; `product-scope` (dịch vụ ngoài dùng cho mục đích gì); `glossary`; `{feature}-sequence.md` đã có.

## Đầu ra

`docs/{feature}/diagrams/{feature}-sequence.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-sequence`, tiêu đề `# {Feature} — Sequence`. Mỗi tình huống 1 mục; bảng dưới sơ đồ đánh `#` theo số tin nhắn.

## Ký hiệu UML 2.5 → Mermaid

| Phần tử UML | Mermaid |
|---|---|
| Con người (actor) — hình người | `actor U as Người dùng` |
| Hệ thống / dịch vụ (lifeline) | `participant AI as Dịch vụ AI` |
| Gọi có chờ trả lời (synchronous) — mũi tên đặc | `A->>AI: Hỏi đề xuất` |
| Gửi không chờ (asynchronous) — mũi tên hở | `A-)PUSH: Gửi thông báo` |
| Trả lời (reply) — nét đứt | `AI-->>A: 1 danh mục` |
| Khối điều kiện (combined fragment) — điều kiện hiện trong [ ] | `alt Trả lời trong 3 giây` … `else Quá 3 giây` … `end`; `opt Có ảnh`; `loop Mỗi lần đến hạn` — Mermaid tự vẽ `[ ]` quanh điều kiện |
| Đánh số tin nhắn | `autonumber` ngay sau `sequenceDiagram` |
| Thời gian xử lý (activation) — tuỳ chọn | `activate AI` … `deactivate AI` |

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Bên tham gia | Khai báo đầu sơ đồ, theo thứ tự trái → phải: Người dùng, App, dịch vụ ngoài (script cảnh báo nếu dùng tên chưa khai báo) | Dùng tên chưa khai báo |
| Con người | `actor U as Người dùng` (script cảnh báo nếu khai báo `participant`) | `participant U as Người dùng` |
| Mức nghiệp vụ | Tin nhắn là việc nghiệp vụ: `A->>PAY: Yêu cầu thanh toán` | Tên API, mã HTTP, tên bảng |
| Có chờ / không chờ | Bên gửi dừng chờ trả lời → `->>`; gửi rồi làm tiếp ngay (vd thông báo đẩy, hỏi AI trong khi vẫn hiện danh sách) → `-)` | Mọi tin nhắn đều `->>` |
| Trả lời | `-->>`, đi ngược về bên đã gọi | Trả lời bằng `->>`; "trả lời" cho bên không hỏi |
| Điều kiện khối | Mọi `alt` / `else` / `opt` / `loop` có điều kiện, viết **không** ngoặc: `alt Trả lời trong 3 giây (BR-03)`, `else Quá 3 giây hoặc lỗi` — hình hiện `[Trả lời trong 3 giây (BR-03)]` (script cảnh báo cả 2 lỗi) | `else` không điều kiện; `alt [Trả lời…]` (hình hiện `[[…]]`) |
| Đóng khối | Mỗi `alt` / `opt` / `loop` có `end` (script bắt) | Thiếu `end` |
| Nhánh | Đủ trường hợp suôn sẻ + hết giờ + lỗi | Chỉ vẽ trường hợp suôn sẻ |
| Đánh số | `autonumber` (script cảnh báo nếu thiếu); bảng dưới sơ đồ dùng cùng số | Bảng đánh số khác hình |
| Dấu `;` | `A->>B: Lưu, rồi gửi đi` | `A->>B: Lưu; rồi gửi đi` (script bắt) |
| Con số | Ghi đúng số đã chốt: `[Quá 3 giây (BR-05)]` | "Chờ một lúc" |

Mẫu:

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant A as App
    participant AI as Dịch vụ AI
    U->>A: Mở ô danh mục
    A-)AI: Gửi loại, số tiền, ghi chú
    A-->>U: Hiện danh sách danh mục
    alt Trả lời trong 3 giây
        AI-->>A: 1 danh mục đề xuất
        A-->>U: Hiện đề xuất ở đầu danh sách
    else Quá 3 giây hoặc lỗi
        A-->>U: Hiện MSG-21
    end
```

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê tình huống → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mọi lần gọi dịch vụ ngoài có nhánh: trả lời đúng hạn / hết giờ / lỗi.
- Thời gian chờ, số lần thử lại khớp con số trong Discovery Note / FRD.
- Chọn đúng có chờ (`->>`) / không chờ (`-)`) theo cách app thật sự xử lý (vd danh sách hiện ngay, không đợi AI → `-)`).
- Dữ liệu gửi ra ngoài đúng phạm vi đã chốt (vd không gửi số thẻ nếu Discovery ghi "chỉ lưu nội bộ, không gửi ra ngoài").
