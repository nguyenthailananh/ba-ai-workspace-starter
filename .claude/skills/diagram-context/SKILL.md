---
name: diagram-context
description: Vẽ sơ đồ bối cảnh cấp sản phẩm (Mermaid flowchart) — sản phẩm, người dùng, dịch vụ ngoài và các module nối nhau thế nào, mỗi mũi tên ghi dữ liệu / hành động. Ghi vào `docs/_product/diagrams/{product}-context.md` + HTML. Dùng `/diagram-context`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "[ghi chú, tuỳ chọn]"
---

# /diagram-context — Context & luồng module (Mermaid)

Bức tranh một trang về sản phẩm, gồm 2 mục:
1. **Context** — sản phẩm là một khối; xung quanh là người dùng và dịch vụ ngoài; mũi tên ghi trao đổi gì.
2. **Luồng module** — mở khối sản phẩm ra thành các module; module nào đọc / gọi module nào.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Đầu vào

- `docs/_product/product-scope.md` — module, phụ thuộc, luồng tổng (bản ASCII là nguồn chính của mục 2)
- `docs/_product/project-profile.md` — người dùng, dịch vụ ngoài
- `docs/_shared/glossary.md`
- `docs/_product/diagrams/{product}-context.md` (nếu đã có)

Thiếu `product-scope.md` → dừng, gợi ý `/product-scope`.

## Đầu ra

`docs/_product/diagrams/{product}-context.md` + `.en.md` + `.html` + `.en.html`.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Hướng | `flowchart LR` | `TD` (sơ đồ bối cảnh dàn ngang dễ đọc hơn) |
| Context | Sản phẩm 1 nút; người dùng / dịch vụ ngoài là nút riêng | Vẽ module bên trong ở mục Context |
| Mũi tên | Có nhãn dữ liệu / hành động: `U -->|"Nhập giao dịch"| P` | Mũi tên trần |
| Luồng module | Mỗi module 1 nút, ghi mã module: `M1["F1 Ghi chép thu chi"]` | Đi vào chức năng chi tiết |
| Khớp nguồn | Nút / mũi tên khớp bản ASCII trong `product-scope`; chỗ khác → nêu để BA chốt | Tự thêm module |
| Một cặp nút — một mũi tên | Mỗi cặp nút **chỉ 1 mũi tên**; trao đổi 2 chiều dùng `<-->`: `P <-->|"Giao dịch, câu hỏi<br/>đề xuất, câu trả lời"| AI` (script cảnh báo) | 2–4 mũi tên song song giữa 2 nút → nhãn chồng lên nhau, không đọc được |
| Nhãn ngắn | Tối đa 2 dòng, mỗi dòng ≤ 28 ký tự; liệt kê đủ từng dữ liệu / hành động ở **bảng dưới sơ đồ** (script cảnh báo) | Nhãn 3 dòng, câu dài |
| Ít mũi tên | Tối đa 8 mũi tên mỗi hình; nhiều hơn → gộp hoặc tách mục (script cảnh báo) | Dồn mọi trao đổi vào 1 hình |
| Ghi chú trên nút | Điều chưa chốt của một module ghi ngay trong nút: `M4["F4 AI Chatbot<br/>Thêm qua chat? (Q-06)"]` | Thêm mũi tên nét đứt chỉ để ghi câu hỏi |
| Thứ tự khai báo | Khai báo theo trái → phải: người dùng, sản phẩm, dịch vụ ngoài | Khai báo lộn xộn — Mermaid xếp theo thứ tự khai báo |

Sơ đồ vẽ ra được **chưa** chắc đọc được: sau khi ghi, mở HTML xem có nhãn nào đè lên nhau không; có thì gộp / rút gọn trước khi báo xong.

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê nút + mũi tên → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mọi module trong `product-scope` có trên mục 2; mọi phụ thuộc có mũi tên.
- Mọi dịch vụ ngoài trong `project-profile` / `product-scope` có trên mục 1, kèm mục đích dùng.
- Chỗ `[giả định]` / `Q-xx` trong `product-scope` giữ nguyên nhãn trên sơ đồ.
