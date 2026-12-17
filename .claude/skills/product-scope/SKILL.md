---
name: product-scope
description: Tạo hoặc cập nhật Product Scope cấp sản phẩm (các module, phạm vi, luồng tổng giữa các module) từ các Discovery Note — AI đề xuất bản nháp, BA xác nhận/sửa. Dùng `/product-scope` sau khi chạy `/feature-discovery`.
user-invocable: true
argument-hint: "[ghi chú thay đổi, tuỳ chọn]"
---

# /product-scope

Tổng hợp các Discovery Note thành **Product Scope** — bức tranh cấp sản phẩm: có những module nào, mỗi module làm gì, module nào phụ thuộc module nào, và luồng tổng nối chúng lại. Không đi vào chi tiết bên trong từng feature (đó là việc của Discovery Note). Nguyên tắc: **"Đề xuất trước, hỏi sau"**.

## Vị trí trong quy trình

`/feature-discovery` → **`/product-scope`** → `/feature-list` → sơ đồ tổng (`/diagram-context`, `/diagram-usecase`, `/diagram-bpmn`, `/diagram-erd`) → `/srs` → …

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/*/discovery/*-discovery.md` (mọi Discovery Note) | Phạm vi, luồng, quyết định, câu hỏi của từng feature |
| `docs/_product/project-profile.md` | Tổng quan sản phẩm, các module, ràng buộc chung, bảng theo dõi câu hỏi (mục 9) |
| `docs/_shared/glossary.md` | Thuật ngữ |
| `docs/_product/product-scope.md` (nếu đã có) | Chế độ cập nhật |

## Đầu ra

- `docs/_product/product-scope.md` (VI — bản gốc)
- `docs/_product/product-scope.en.md` (EN)
- Khung: `product-scope-template.md` trong thư mục skill này.
- Cập nhật kèm (nếu có câu hỏi mới / đóng câu hỏi): bảng theo dõi câu hỏi ở `docs/_product/project-profile.md` mục 9 (cả 2 bản).

## Trước khi bắt đầu

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.
2. Đọc mọi nguồn ở bảng Đầu vào.
3. Xác định chế độ:
   - **Tạo mới** — chưa có `product-scope.md`.
   - **Cập nhật** — đã có: so với các Discovery Note, liệt kê điểm lệch (module mới, phạm vi đổi, luồng đổi, câu hỏi đã đóng) và chỉ làm các vòng có thay đổi.

## 3 vòng làm việc

Mỗi vòng là **1 tin nhắn**, mở đầu bằng **"Đã chốt: … · Cần bạn quyết: …"**. BA trả lời xong mới sang vòng sau. BA gõ `skip` → ghi `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Tóm tắt & các module** | Tóm tắt sản phẩm 2–3 câu; bảng module: mục đích, phụ thuộc vào module nào, căn cứ (Discovery Note / mã / `[giả định]`) |
| 2 | **Luồng tổng** | Vẽ nháp luồng giữa các module bằng ASCII: điểm vào, module nào gọi / đọc dữ liệu của module nào. Chỗ chưa có căn cứ đánh dấu `[giả định]` hoặc `(Q-xx)`. BA sửa, tối đa 3 lần vẽ lại |
| 3 | **Giả định & câu hỏi mở** | Liệt kê giả định cấp sản phẩm; câu hỏi mở mới (đánh số tiếp theo bảng theo dõi) và câu hỏi đã đóng |

## Quy tắc riêng

- **Chỉ cấp sản phẩm.** Quy tắc, thông báo, giới hạn của một feature nằm ở Discovery Note — chỉ tham chiếu mã (`DEC-08`, `Q-01`), không chép lại.
- **Mã `Q-xx` đánh số liên tục toàn dự án.** Lấy số tiếp theo từ bảng theo dõi ở `project-profile` mục 9. Câu hỏi đã trả lời **không xoá** — đánh dấu `[x]` và ghi "→ Đã chốt: …".
- **Mã `DEC-xx` chỉ ghi quyết định về sản phẩm** (phạm vi, module, luồng). Không ghi quyết định về cách tổ chức tài liệu hay cách dùng AI.
- **Không bịa:** module hoặc luồng chưa có Discovery Note làm căn cứ → mô tả ở mức chức năng chính, ghi rõ `[giả định]` hoặc `Q-xx`.
- **Mâu thuẫn** giữa các Discovery Note với nhau, hoặc với Product Scope cũ → dừng, nêu 2 phía, chờ BA chốt.

## Tổng hợp & ghi file

1. **Tự kiểm** trước khi xin ghi:
   - Mọi module trong `project-profile` đều có trong bảng module.
   - Luồng tổng có hình ASCII, mỗi mũi tên giữa module có ghi dữ liệu / hành động.
   - Mọi chỗ chưa có căn cứ có nhãn `[giả định]` hoặc mã `Q-xx`.
   - Mã `Q-xx` không trùng, không nhảy số so với bảng theo dõi.
2. **Xin duyệt** bằng lời văn ngắn: tạo / sửa 2 file nào, thay đổi chính, câu hỏi mới / đã đóng. Chế độ cập nhật → cho xem phần thay đổi của bản VI. Chờ BA trả lời `Y`.
3. **Ghi file** VI + EN cùng lượt theo `product-scope-template.md`; cập nhật bảng theo dõi câu hỏi ở `project-profile` (cả 2 bản) nếu có thay đổi.
4. **Báo kết quả**: đường dẫn file, số câu hỏi còn mở, gợi ý bước tiếp (`/feature-list`).

## Sau khi ghi

- Hỏi BA có muốn giải quyết câu hỏi mở cấp sản phẩm ngay không.
- Không tự chạy bước tiếp theo của workflow.
