---
name: diagram-erd
description: Vẽ ERD nghiệp vụ cấp sản phẩm theo ký hiệu crow's foot (Mermaid erDiagram) — bội số 2 đầu, quan hệ phụ thuộc (nét liền) / độc lập (nét đứt), các nhóm thông tin cả sản phẩm lưu, thông tin chính của mỗi nhóm và quan hệ 1 – nhiều giữa các module. Một file chung cho cả sản phẩm, đặt trong SRS mục "Yêu cầu dữ liệu". Ghi vào `docs/_product/diagrams/{product}-erd.md` + HTML. Dùng `/diagram-erd`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "[ghi chú, tuỳ chọn]"
---

# /diagram-erd — ERD nghiệp vụ cấp sản phẩm (crow's foot, Mermaid)

Cho thấy **cả sản phẩm lưu những thông tin gì và chúng liên quan nhau thế nào**, ở mức nghiệp vụ — tương ứng phần "yêu cầu dữ liệu logic" của SRS (IEEE 29148). Một nhóm thông tin chỉ xuất hiện **một lần** cho cả sản phẩm, dù nhiều module cùng dùng. Không thiết kế cơ sở dữ liệu (kiểu dữ liệu, khoá, chỉ mục là việc của thiết kế kỹ thuật).

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| Sản phẩm có ≥ 2 nhóm thông tin có quan hệ (vd Khách hàng – Đơn hàng – Sản phẩm) | Chỉ 1 nhóm → bảng ở SRS mục "Yêu cầu dữ liệu" |
| | Danh sách trường chi tiết của 1 chức năng (bắt buộc, giới hạn, định dạng) → **bảng trong FRD**, không vẽ thêm ERD |
| | Quan tâm hành vi → `/diagram-state` / `/diagram-sequence` (FRD) |

## Đầu vào

- SRS mục "Yêu cầu dữ liệu" (`docs/_product/srs/{product}-srs.md`), nếu đã có
- Mục "dữ liệu lưu", quy tắc, giới hạn trong **mọi** Discovery Note
- `docs/_product/product-scope.md` (module nào đọc / ghi thông tin gì), `docs/_product/feature-list.md`, `glossary`
- `docs/_product/diagrams/{product}-erd.md` (nếu đã có → thêm / sửa mục)

## Đầu ra

`docs/_product/diagrams/{product}-erd.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-erd`, `feature: _product`, tiêu đề `# {Tên sản phẩm} — ERD`.

| Mục | Nội dung |
|---|---|
| 1. ERD tổng | Mọi nhóm thông tin của cả sản phẩm + quan hệ; mỗi nhóm chỉ ghi vài thông tin chính. Dưới sơ đồ: bảng nhóm thông tin (tên, ý nghĩa, module ghi, module đọc) |
| 2… (tuỳ chọn) | Mỗi module có ≥ 3 nhóm thông tin riêng → 1 hình nhỏ có đủ thông tin chính; nhóm dùng chung lặp lại đúng tên |

Nhóm thông tin của module chưa có Discovery Note → ghi `[giả định]` trong bảng.

## Ký hiệu crow's foot → Mermaid

| Ý nghĩa | Ký hiệu | Mermaid (đầu bên trái · bên phải) |
|---|---|---|
| Đúng 1 (bắt buộc) | `‖` | `||` |
| 0 hoặc 1 | `o|` | `|o` · `o|` |
| 1 hoặc nhiều | `|<` | `}|` · `|{` |
| 0 hoặc nhiều | `o<` | `}o` · `o{` |
| Quan hệ **phụ thuộc** (identifying) — bên con không tồn tại / không xác định được nếu thiếu bên cha | Nét liền | `--` |
| Quan hệ **độc lập** (non-identifying) — bên con tồn tại riêng, chỉ trỏ tới bên kia | Nét đứt | `..` |

Đọc quan hệ theo 2 chiều: `TAI_KHOAN ||..o{ GIAO_DICH : "ghi"` = 1 tài khoản ghi 0 hoặc nhiều giao dịch; mỗi giao dịch thuộc đúng 1 tài khoản.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Phạm vi | 1 file cho cả sản phẩm, mỗi nhóm thông tin xuất hiện 1 lần ở ERD tổng | Mỗi feature 1 ERD, cùng một nhóm lặp ở nhiều file |
| Tên nhóm | Danh từ số ít, không dấu, viết hoa: `KHACH_HANG`, `DON_HANG` | Tên bảng kỹ thuật `tbl_order` |
| Thông tin | Thông tin nghiệp vụ: `string ghi_chu "tối đa 200 ký tự (BR-02)"` | Kiểu kỹ thuật `varchar(200)`, khoá ngoại |
| Quan hệ | `KHACH_HANG ||..o{ DON_HANG : "đặt"` — nhãn là động từ, đọc từ trái sang phải, trong ngoặc kép (script bắt) | `: đặt` không ngoặc kép; nhãn danh từ |
| Nét liền / đứt | Nét liền `--` **chỉ** khi bên con phụ thuộc hẳn bên cha (vd `DON_HANG ||--|{ DONG_DON_HANG`, `MAU_DINH_KY ||--o{ LAN_DINH_KY`); còn lại nét đứt `..` | Mọi quan hệ đều nét liền |
| Bội số | Ghi đủ 2 đầu, khớp quy tắc nghiệp vụ (bắt buộc hay tuỳ chọn) | Mặc định `||--o{` cho mọi quan hệ |
| Kích thước | ERD tổng ≤ 12 nhóm, mỗi nhóm ≤ 5 thông tin; nhiều hơn → thêm hình theo module | Dồn mọi trường vào ERD tổng |
| Dùng chung | Nhóm dùng ở nhiều module: cùng tên, cùng mã ở mọi hình | Đặt tên khác cho cùng một thứ |

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê nhóm thông tin + quan hệ + module ghi / đọc → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ). Sau khi ghi: SRS mục "Yêu cầu dữ liệu" trỏ tới file này.

## Tự kiểm nghiệp vụ (mức 4)

- Mọi nhóm thông tin ở SRS mục "Yêu cầu dữ liệu" và trong các Discovery Note có trên ERD tổng.
- Mọi module trong `product-scope` ghi / đọc ít nhất 1 nhóm (cột module trong bảng).
- Nét liền / đứt đúng: chỉ nét liền khi bên con không tồn tại riêng được.
- Bội số quan hệ (1 – nhiều, bắt buộc / tuỳ chọn) khớp quy tắc (vd "mỗi đơn hàng có ít nhất 1 sản phẩm" → `||--|{`, không phải `o{`).
- Thuật ngữ tên nhóm có trong glossary; chưa có → thêm (cả 2 bản).
