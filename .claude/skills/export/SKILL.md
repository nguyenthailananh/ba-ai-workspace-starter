---
name: export
description: Xuất gói tài liệu BA ra file PDF để gửi stakeholder — trình bày như tài liệu in: trang bìa (tên sản phẩm, phạm vi, ngày xuất, phiên bản Bản nháp / Đã duyệt), mục lục có số trang, chương và mục đánh số, đầu trang / chân trang "Trang x / y", sơ đồ vẽ thật, khổ A4, bản Việt + bản Anh. `/export` (không ghi gì) → gói cấp sản phẩm (không gồm tài liệu feature); `/export <feature>` → gói riêng feature đó.
user-invocable: true
argument-hint: "[feature — bỏ trống = cả sản phẩm]"
---

# /export — Xuất gói tài liệu PDF cho stakeholder

Gom tài liệu BA thành **1 file PDF** để in hoặc gửi email cho người không mở repo (khách hàng, quản lý, đội phát triển). Khác `/preview`:

| | `/preview` | `/export` |
|---|---|---|
| Dùng cho | BA xem nhanh khi đang làm | Gửi stakeholder, lưu bản đã chốt |
| File | HTML trong `docs/`, sinh lại tại chỗ | PDF trong `docs/exports/`, có ngày xuất trong tên |
| Trình bày | Mục lục bên trái, bấm phóng to sơ đồ | Trang bìa, mục lục có số trang, chương / mục đánh số, đầu trang / chân trang, khổ A4 |

## Đầu vào

Tài liệu `.md` đã có trong `docs/` — chọn giống `/preview` (cùng một script chọn tài liệu):

- **`/export`** (không ghi gì) → **cấp sản phẩm**: project-profile, product-scope, feature-list, SRS đầy đủ, sơ đồ tổng, glossary — **không** gồm tài liệu feature (gửi riêng bằng `/export <feature>`).
- **`/export <feature>`** → **riêng feature đó**: Discovery → phần SRS của feature → user flow → wireframe → user story → FRD → sơ đồ luồng / trạng thái → test case.
- Ghi feature bằng slug, tên module hay mã F1–F4 đều được → AI đổi về slug trong `CLAUDE.md`. Không khớp feature nào → **không** tự xuất cả sản phẩm; báo và liệt kê các feature đang có.

## Đầu ra

| File | Nội dung |
|---|---|
| `docs/exports/{YYYY-MM-DD}-{product}-package.pdf` + `.en.pdf` | Gói cả sản phẩm |
| `docs/exports/{YYYY-MM-DD}-{feature}-package.pdf` + `.en.pdf` | Gói 1 feature |

- Xuất lại trong cùng ngày → ghi đè file cùng tên; khác ngày → file mới, giữ bản cũ để so.
- `docs/exports/` nằm trong `.gitignore` — không commit (file lớn, sinh lại được). Muốn lưu bản đã chốt thì gắn git tag `docs-vX.Y.Z` (xem `CHANGELOG.md`).

## Trong file PDF có gì

1. **Trang bìa:** tên sản phẩm, tên phạm vi, "Tài liệu phân tích nghiệp vụ", bảng: phạm vi, ngày xuất, số tài liệu, **phiên bản** — "Bản nháp" nếu còn tài liệu `draft`, "Đang xem xét" nếu còn `in-review`, "Đã duyệt" khi mọi tài liệu `approved`. Trạng thái chỉ ghi ở bìa, không gắn nhãn từng tài liệu.
2. **Mục lục:** mỗi tài liệu là 1 chương (`1.`, `2.`…), các mục `##` bên trong (`1.1`, `1.2`…) kèm số trang, nối bằng dấu chấm; bấm được để nhảy tới. Gói cấp sản phẩm có nhóm Sản phẩm / Thuật ngữ.
3. **Đầu trang / chân trang** (trừ bìa): trái trên — tên sản phẩm + phạm vi; phải trên — tên chương đang đọc; trái dưới — ngày xuất; phải dưới — "Trang x / y".
4. **Nội dung:** mỗi chương sang trang mới, tiêu đề đánh số theo chương (`2.3.1`); bảng xuống dòng nguyên từ, vừa khổ giấy; mã truy vết (FR / BR / MSG…) bấm được.
5. **Sơ đồ** Mermaid / PlantUML / BPMN vẽ thật, giữ nguyên hình không cắt: cao quá → thu vừa 1 trang; rộng nằm ngang → trang riêng, **xoay 90°** (xoay giấy để đọc), kéo theo tiêu đề / chú thích ngay trước nó; rất dài (vd BPMN) → cắt thành 2–4 trang xoay liên tiếp, chồng nhau một chút, ghi "i / n".
6. **Không có:** ghi chú xám `>` (nguồn, ngày viết, cách làm việc), đường dẫn file, nút bấm chỉ dùng trên máy — cùng quy tắc với `/preview`.

## Các bước

1. **Xác định phạm vi, kiểm đầu vào.** Không đối số → cấp sản phẩm, cần ít nhất 1 tài liệu trong `docs/_product/`. Có đối số → đổi về slug; `docs/{feature}/` phải có tài liệu.
2. **Nhắc trạng thái.** Đếm tài liệu chưa `approved` (nhìn frontmatter `status`). Có → nói rõ trong lời xin duyệt: "Gói sẽ có {n} tài liệu còn `draft` / `in-review` — trang bìa ghi rõ trạng thái".
3. **Xin duyệt ngắn** (theo `working-agreement.md`): "Sẽ xuất `docs/exports/{ngày}-{tên}-package.pdf` + `.en.pdf` từ {n} tài liệu" → chờ `Y`. BA vừa gọi lệnh trong cùng lượt và đã nói rõ phạm vi thì không hỏi lại.
4. **Chạy script** — không tự viết HTML / PDF:
   - `/export` → `node _scripts/render-export.js`
   - `/export <feature>` → `node _scripts/render-export.js <feature-slug>`
   Script dùng Edge hoặc Chrome có sẵn trên máy để vẽ sơ đồ rồi in ra PDF (cần Internet để tải thư viện vẽ sơ đồ và ảnh PlantUML).
5. **Xử lý cảnh báo:**
   - `⚠️ trang chưa vẽ / dàn trang xong` / `⚠️ … chỗ lỗi` → kiểm Internet, chạy lại 1 lần; vẫn lỗi → mở `/preview` cùng phạm vi để tìm sơ đồ lỗi, sửa qua skill sơ đồ tương ứng.
   - `⚠️ Còn sơ đồ ASCII` → giống `/preview`: ASCII trùng sơ đồ thật thì đề xuất bỏ; chưa có sơ đồ thật thì giữ và báo BA.
   - `❌ Không thấy Microsoft Edge / Google Chrome` → báo BA cần cài một trong hai.
6. **Báo:** đường dẫn 2 file PDF, dung lượng, số trang, số tài liệu, số sơ đồ, số tài liệu chưa `approved`, cảnh báo còn lại (và vì sao giữ).

## Quy tắc

| ĐÚNG | SAI |
|---|---|
| Chạy script, xuất cả bản VI và EN | Tự ghép nội dung bằng tay; chỉ xuất 1 bản |
| Sai nội dung → sửa `.md` nguồn qua skill rồi xuất lại | Sửa file PDF / HTML trung gian |
| Báo rõ tài liệu còn `draft` / `in-review` trước khi xuất | Xuất im lặng, để stakeholder tưởng là bản đã chốt |
| Chỉ ghi file trên máy | Tự gửi email / tải lên chỗ khác — BA tự gửi |
| Giữ `docs/exports/` ngoài git | Commit file PDF |

## Không làm

- Không xuất Word / HTML — hiện chỉ PDF. Cần bản xem trên trình duyệt thì dùng `/preview`.
- Không đóng gói file `.bpmn` hay trang HTML sơ đồ riêng — người cần sửa sơ đồ lấy từ repo.
