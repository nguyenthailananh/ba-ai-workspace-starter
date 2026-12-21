---
name: preview
description: Sinh trang HTML xem tài liệu BA gom một chỗ — mục lục bên trái, trạng thái từng tài liệu, sơ đồ vẽ sẵn (bấm để phóng to), mã truy vết (FR / BR / MSG / US / TC / F…) bấm được để nhảy tới chỗ định nghĩa. Không ghi feature → cả sản phẩm (SRS đầy đủ + mọi feature); ghi feature → chỉ feature đó (kèm phần SRS của nó). Dùng `/preview [feature]`.
---

# /preview — Trang xem tài liệu

Gom tài liệu `.md` thành **1 trang HTML** để BA đọc liền mạch, gửi người khác xem, không phải mở từng file. Trang chỉ để **xem**: bản gốc vẫn là `.md`, sửa `.md` rồi chạy lại.

## Vị trí trong quy trình

Không phải một bước của quy trình — chạy **bất cứ lúc nào** cần xem tổng thể (sau khi viết xong một bước, trước buổi review, trước khi chốt `approved`).

## Hai chế độ

| Lệnh | Gồm | File sinh ra |
|---|---|---|
| `/preview` | Cấp sản phẩm (project-profile, product-scope, feature-list, **SRS đầy đủ**, sơ đồ tổng) + **mọi feature** (từng tài liệu của feature) + glossary | `docs/_product/{product}-preview.html` + `.en.html` |
| `/preview <feature>` | Discovery → **SRS phần của feature** → user flow → wireframe → user story → FRD → sơ đồ luồng / trạng thái → test case | `docs/{feature}/{feature}-preview.html` + `.en.html` |

- **SRS phần của feature:** mục 3 (chỉ module F mà tài liệu feature dùng), mục 4 NFR, mục 7 Thông báo; mỗi bảng chỉ giữ dòng FR / BR / NFR / MSG mà tài liệu của feature nhắc tới. Kèm link sang SRS đầy đủ.
- **Test case:** file tổng (bỏ ma trận phủ) + **bảng 1 dòng / TC** (mã, tiêu đề, loại, ưu tiên, sẵn sàng) + link sang trang test case HTML có lọc. Bước chi tiết xem ở trang đó.
- Bản `.en.html` dùng file `.en.md`; tài liệu chưa có bản EN thì dùng bản VI.

## Các bước

1. **Kiểm đầu vào.** Có ghi feature → thư mục `docs/{feature}/` phải có tài liệu; không có → báo và liệt kê các feature đang có. Không ghi feature → cần ít nhất SRS hoặc 1 feature có tài liệu.
2. **Xin duyệt ngắn** (theo `working-agreement.md`): "Sẽ sinh {file} (+ `.en.html`) từ {n} tài liệu" → chờ `Y`. Sinh lại file preview đã có cũng cần báo, không cần hỏi lại nếu BA vừa gọi lệnh trong lượt này.
3. **Chạy script** — không tự viết HTML:
   - `node _scripts/render-preview.js` (cả sản phẩm)
   - `node _scripts/render-preview.js <feature>`
4. **Không còn sơ đồ ASCII.** Script thay sơ đồ ASCII bằng hình thật (xem mục "Sơ đồ ASCII" dưới); khối nào thay không được thì in `⚠️ Còn sơ đồ ASCII: {file} — "{dòng đầu}"`. Có ⚠️ → xử lý theo bảng dưới, chạy lại tới khi hết ⚠️ rồi mới báo xong.
5. **Xem trang** trước khi báo xong: mở HTML (hoặc chụp màn hình bằng trình duyệt headless) — sơ đồ có hiện không, có khung đỏ "lỗi cú pháp" không, còn khối chữ vẽ khung / luồng (┌ ─ │ ▼) không. Sơ đồ lỗi → sửa ở file sơ đồ bằng skill sơ đồ tương ứng, không sửa trang preview.
6. **Báo:** đường dẫn 2 file HTML, số mục, số sơ đồ, "Sơ đồ ASCII còn lại: 0"; tài liệu còn `draft` / `in-review` (nhìn nhãn trong mục lục).

## Sơ đồ ASCII

Discovery, Product Scope, Feature List vẽ ASCII trong `.md` (đúng quy trình) — file `.md` giữ nguyên ASCII, chỉ **trang preview** thay bằng hình thật:

| Khối ASCII | Trang preview làm gì |
|---|---|
| Cây (dòng bắt đầu bằng `├──` / `└──`, vd cây chức năng) | **Giữ dạng chữ** — cây là danh sách phân cấp, đọc dạng chữ gọn hơn; không tính là sơ đồ ASCII, không báo ⚠️ |
| Ngay dưới khối có dòng `> Xem dạng hình: [x.html](…/x.html) — mục N` (EN: `> View as diagram: … — section N`) | Thay bằng sơ đồ thật ở mục `## N.` của `x.md` (bản EN lấy `x.en.md`). Không ghi "mục N" → lấy mọi sơ đồ trong file |
| Còn lại (luồng, khung hộp) không có dòng link | Script báo ⚠️ — xử lý như dưới |

Xử lý ⚠️:
1. Đã có sơ đồ thật cùng nội dung (sơ đồ tổng, flows, user flow) → đề xuất thêm dòng link ngay dưới khối ASCII, cả bản VI và EN. Tài liệu `draft` / `in-review`: xin BA duyệt rồi thêm; `approved`: lập Change Request.
2. Chưa có sơ đồ thật → báo BA, gợi ý skill sơ đồ phù hợp (`diagram-selection.md`) để vẽ, rồi thêm dòng link như bước 1. Không tự vẽ sơ đồ mới trong lúc chạy `/preview`.

## Quy tắc

| ĐÚNG | SAI |
|---|---|
| Chạy script, trang sinh lại toàn bộ mỗi lần | Sửa tay file `*-preview.html` |
| Hết ⚠️ "Còn sơ đồ ASCII" rồi mới báo xong | Báo xong khi trang còn khối chữ vẽ khung / luồng |
| Sơ đồ ASCII trong `.md` giữ nguyên, chỉ thêm dòng link | Xoá / thay ASCII trong Discovery, Product Scope, Feature List |
| Sai nội dung → sửa `.md` nguồn (qua skill / CR nếu `approved`) rồi chạy lại | Sửa chữ trong HTML cho "đẹp" |
| Báo rõ trang cần Internet lần đầu (tải thư viện vẽ markdown, Mermaid, BPMN; ảnh PlantUML lấy từ plantuml.com) | Hứa trang mở offline được |

## Trang có gì

- Mục lục trái theo nhóm (Sản phẩm / từng feature / Thuật ngữ), nhãn trạng thái `draft` / `in-review` / `approved`.
- Mỗi tài liệu: tiêu đề, trạng thái, ngày cập nhật, link về file `.md`.
- Mọi sơ đồ là hình thật, không còn khối ASCII (trừ cây chức năng — giữ dạng chữ). Sơ đồ Mermaid / PlantUML / BPMN vẽ ngay trong trang; BPMN rộng hơn khung thì kéo ngang để xem; bấm để phóng to (Esc đóng); link "Mở hình riêng" sang HTML của file sơ đồ.
- Mã truy vết thành link: chỗ định nghĩa là ô đầu dòng bảng hoặc đầu tiêu đề; **SRS được ưu tiên** làm chỗ định nghĩa FR / BR / NFR / MSG; bấm mã → nhảy tới và tô vàng dòng đó.
- Link giữa các tài liệu có trong trang → nhảy trong trang; link ra ngoài → đường dẫn tới file thật.

## Không làm

- Không xuất PDF / Word (để dành cho skill xuất gói tài liệu gửi stakeholder).
- Không đổi trạng thái hay nội dung tài liệu.
