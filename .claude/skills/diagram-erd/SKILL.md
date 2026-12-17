---
name: diagram-erd
description: Vẽ data model nghiệp vụ (Mermaid erDiagram) — các nhóm thông tin được lưu, thông tin chính của mỗi nhóm và quan hệ 1 – nhiều. Ghi vào `docs/{feature}/diagrams/{feature}-erd.md` + HTML. Dùng `/diagram-erd <feature>`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature>"
---

# /diagram-erd — Data model nghiệp vụ (Mermaid)

Cho thấy **hệ thống lưu những thông tin gì và chúng liên quan nhau thế nào**, ở mức nghiệp vụ. Không thiết kế cơ sở dữ liệu (kiểu dữ liệu, khoá, chỉ mục là việc của thiết kế kỹ thuật).

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| ≥ 2 nhóm thông tin có quan hệ (vd Khách hàng – Đơn hàng – Sản phẩm) | Chỉ 1 nhóm → bảng trường dữ liệu |
| | Quan tâm hành vi → `/diagram-state` / `/diagram-sequence` |

## Đầu vào

Mục "dữ liệu lưu", quy tắc, giới hạn trong Discovery Note; `glossary`; `{feature}-erd.md` đã có; ERD của feature khác (để dùng chung tên nhóm thông tin).

## Đầu ra

`docs/{feature}/diagrams/{feature}-erd.md` + `.en.md` + `.html` + `.en.html`. Dưới sơ đồ: bảng thông tin của từng nhóm (tên, ý nghĩa, bắt buộc?, quy tắc `BR`).

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Tên nhóm | Danh từ số ít, không dấu, viết hoa: `GIAO_DICH`, `DANH_MUC` | Tên bảng kỹ thuật `tbl_txn` |
| Thông tin | Thông tin nghiệp vụ: `string ghi_chu "tối đa 200 ký tự (BR-02)"` | Kiểu kỹ thuật `varchar(200)`, khoá ngoại |
| Quan hệ | `DANH_MUC ||--o{ GIAO_DICH : "gắn cho"` — nhãn trong ngoặc kép (script bắt) | `: gắn cho` không ngoặc kép |
| Dùng chung | Nhóm đã có ở feature khác → cùng tên, ghi "xem {feature}-erd" | Đặt tên khác cho cùng một thứ |

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê nhóm thông tin + quan hệ → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mọi thông tin người dùng nhập / xem trong Discovery Note thuộc một nhóm.
- Bội số quan hệ (1 – nhiều, bắt buộc / tuỳ chọn) khớp quy tắc (vd "mỗi đơn hàng có ít nhất 1 sản phẩm" → `||--|{`, không phải `o{`).
- Thuật ngữ tên nhóm có trong glossary; chưa có → thêm (cả 2 bản).
