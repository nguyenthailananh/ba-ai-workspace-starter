---
name: feature-list
description: Tạo hoặc cập nhật Feature List cấp sản phẩm — cây Module → Nhóm → Chức năng có mã F1.01, ưu tiên MoSCoW, phụ thuộc, tiến độ tài liệu và hành trình người dùng. AI đề xuất bản nháp, BA xác nhận/sửa. Dùng `/feature-list` sau `/product-scope`.
user-invocable: true
argument-hint: "[ghi chú thay đổi, tuỳ chọn]"
---

# /feature-list

Chia sản phẩm thành **các chức năng người dùng làm được và nhìn thấy được**, mỗi chức năng một mã `F{module}.{nn}`. Mã này là mắt xích truy vết: SRS (`FR`), Wireframe (`SCR`), User Story (`US`), Test case (`TC`) đều trỏ ngược về nó. Nguyên tắc: **"Đề xuất trước, hỏi sau"**.

## Vị trí trong quy trình

`/product-scope` → **`/feature-list`** → `/diagrams` → `/srs` → …

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/_product/product-scope.md` | Danh sách module, phụ thuộc, luồng tổng |
| `docs/_product/project-profile.md` | Module, ràng buộc chung, bảng theo dõi câu hỏi (mục 9) |
| `docs/*/discovery/*-discovery.md` | Mục MoSCoW, luồng, BR, DEC của từng feature |
| `docs/_shared/glossary.md` | Thuật ngữ, bảng mã định danh |
| `docs/_product/feature-list.md` (nếu đã có) | Chế độ cập nhật |

## Đầu ra

- `docs/_product/feature-list.md` (VI — bản gốc)
- `docs/_product/feature-list.en.md` (EN)
- Khung: `feature-list-template.md` trong thư mục skill này.
- Cập nhật kèm (nếu có câu hỏi mới / đóng): bảng theo dõi câu hỏi ở `docs/_product/project-profile.md` mục 9 (cả 2 bản).

## Mã chức năng

- Dạng `F{số module}.{số thứ tự 2 chữ số}` — vd `F1.01`. Số module theo thứ tự trong bảng module của `product-scope` (module đầu bảng là F1).
- Mã **đã cấp không bao giờ đánh lại** và không dùng lại cho chức năng khác.
- Chức năng bị bỏ → trạng thái `Đã bỏ` kèm lý do, giữ nguyên dòng.
- Chức năng mới → lấy số tiếp theo của module đó, kể cả khi nằm ở nhóm khác.

## Trước khi bắt đầu

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.
2. Đọc mọi nguồn ở bảng Đầu vào. Thiếu `product-scope` → dừng, gợi ý chạy `/product-scope` trước.
3. Xác định chế độ:
   - **Tạo mới** — chưa có `feature-list.md`.
   - **Cập nhật** — đã có: so với `product-scope` và các Discovery Note, liệt kê điểm lệch (chức năng mới, ưu tiên đổi, chức năng bỏ, tiến độ tài liệu đổi) và chỉ làm các vòng có thay đổi.

## 3 vòng làm việc

Mỗi vòng là **1 tin nhắn**, mở đầu bằng **"Đã chốt: … · Cần bạn quyết: …"**. BA trả lời xong mới sang vòng sau. BA gõ `skip` → ghi `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Cây chức năng** | Mỗi module chia nhóm, liệt kê chức năng kèm mã và mô tả 1 dòng; vẽ cây ASCII. Module có Discovery Note → lấy từ mục MoSCoW và luồng; module chưa có → chức năng chính, nhãn `[giả định]` |
| 2 | **Ưu tiên & phụ thuộc** | Bảng: mức MoSCoW, chức năng phụ thuộc (mã), căn cứ (mục / BR / DEC / `[giả định]`). Ưu tiên lệch với Discovery Note → nêu ra để BA chốt |
| 3 | **Hành trình & câu hỏi** | 5–8 bước hành trình người dùng chính, mỗi bước gắn mã chức năng; chức năng không nằm trong bước nào → nêu ra; giả định; câu hỏi mở |

## Quy tắc riêng

- **Độ chi tiết:** 1 chức năng = 1 việc người dùng làm được và thấy được kết quả (ví dụ trong app quản lý chi tiêu: "Xoá giao dịch"). Không ghi quy tắc kiểm tra, giới hạn, câu thông báo — đó là việc của SRS / FRD; chỉ tham chiếu mã BR, DEC.
- **Phụ thuộc** chỉ ghi khi chức năng không dùng được nếu thiếu chức năng kia (ví dụ: "Đề xuất danh mục" phụ thuộc "Thêm giao dịch").
- **Ưu tiên** lấy theo MoSCoW đã chốt trong Discovery Note; module chưa có Discovery → đề xuất, nhãn `[giả định]`.
- **Won't** vẫn liệt kê trong bảng (mức Won't), không xoá — để người đọc thấy phạm vi đã cân nhắc.
- **Tiến độ tài liệu:** khi tạo mới, đánh dấu ✅ ở cột Discovery cho chức năng có trong Discovery Note; các cột sau để trống. Các skill sau (`/srs`, `/wireframe`, `/user-story`, `/frd`, `/test-cases`) cập nhật cột của mình.
- **Mã `Q-xx`** đánh số liên tục theo bảng theo dõi ở `project-profile` mục 9; câu hỏi đã trả lời không xoá. **Mã `DEC-xx`** chỉ ghi quyết định về sản phẩm.
- **Mâu thuẫn** giữa Feature List và Discovery Note / Product Scope → dừng, nêu 2 phía, chờ BA chốt.

## Tổng hợp & ghi file

1. **Tự kiểm** trước khi xin ghi:
   - Mọi module trong `product-scope` có ít nhất 1 chức năng.
   - Mọi mục Must / Should / Could / Won't trong các Discovery Note đều có chức năng tương ứng.
   - Mã không trùng; chế độ cập nhật không đánh lại mã cũ.
   - Mọi chức năng có mức ưu tiên và căn cứ; chỗ chưa có căn cứ có nhãn `[giả định]`.
   - Mọi chức năng Must / Should xuất hiện trong ít nhất 1 bước hành trình người dùng.
2. **Xin duyệt** bằng lời văn ngắn: tạo / sửa 2 file nào, số chức năng theo từng mức ưu tiên, câu hỏi mới / đã đóng. Chế độ cập nhật → cho xem phần thay đổi của bản VI. Chờ BA trả lời `Y`.
3. **Ghi file** VI + EN cùng lượt theo `feature-list-template.md`; cập nhật bảng theo dõi câu hỏi ở `project-profile` (cả 2 bản) nếu có thay đổi.
4. **Báo kết quả**: đường dẫn file, số chức năng theo ưu tiên, số câu hỏi còn mở, gợi ý bước tiếp (`/diagrams`).

## Sau khi ghi

- Hỏi BA có muốn giải quyết câu hỏi mở ngay không.
- Không tự chạy bước tiếp theo của workflow.

## Ghi nguồn

Ý tưởng cột ưu tiên / phụ thuộc / mức độ chi tiết hoá và gắn hành trình người dùng với tính năng có tham khảo mục "Feature Map" trong skill `/prd` của bộ AI4BA BA-Kit (bản thương mại). Nội dung skill này viết mới, không sao chép từ bộ kit.
