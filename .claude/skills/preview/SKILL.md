---
name: preview
description: Sinh trang HTML xem tài liệu BA gom một chỗ — mục lục bên trái, trạng thái từng tài liệu, sơ đồ vẽ sẵn (bấm để phóng to), mã truy vết (FR / BR / MSG / US / TC / F…) bấm được để nhảy tới chỗ định nghĩa. `/preview` (không ghi gì) → preview CẤP SẢN PHẨM (chỉ tài liệu sản phẩm, không gồm tài liệu feature); `/preview <feature>` (vd `/preview expense-tracking`) → preview RIÊNG feature đó.
user-invocable: true
argument-hint: "[feature — bỏ trống = preview tổng]"
---

# /preview — Trang xem tài liệu

Gom tài liệu `.md` thành **1 trang HTML** để BA đọc liền mạch, gửi người khác xem, không phải mở từng file. Trang chỉ để **xem**: bản gốc vẫn là `.md`, sửa `.md` rồi chạy lại.

## Vị trí trong quy trình

Không phải một bước của quy trình — chạy **bất cứ lúc nào** cần xem tổng thể (sau khi viết xong một bước, sau khi sửa / xoá / đổi tên tài liệu, trước buổi review, trước khi chốt `approved`).

## Hai chế độ

Đối số quyết định chế độ — **chỉ có 2 cách gọi**:

- **`/preview`** (không ghi gì sau lệnh) → **preview cấp sản phẩm**: chỉ tài liệu của sản phẩm, **không** gồm tài liệu của từng feature (xem bằng `/preview <feature>`). Chỉ sinh file của sản phẩm.
- **`/preview <feature>`** (ghi rõ feature) → **preview riêng feature đó**. Chỉ sinh file của feature đó, không đụng preview tổng hay feature khác.

| Lệnh | Gồm | File sinh ra |
|---|---|---|
| `/preview` | Cấp sản phẩm (project-profile, product-scope, feature-list, **SRS đầy đủ**, sơ đồ tổng) + glossary — **không** gồm tài liệu feature (BA chốt 2026-12-23) | `docs/_product/{product}-preview.html` + `.en.html` |
| `/preview <feature>` | Discovery → **SRS phần của feature** → user flow → wireframe → user story → FRD → sơ đồ luồng / trạng thái → test case | `docs/{feature}/{feature}-preview.html` + `.en.html` |

- **SRS phần của feature:** mục 3 (chỉ module F mà tài liệu feature dùng), mục 4 NFR, mục 7 Thông báo; mỗi bảng chỉ giữ dòng FR / BR / NFR / MSG mà tài liệu của feature nhắc tới. Kèm link sang SRS đầy đủ.
- **Test case:** file tổng (bỏ ma trận phủ) + **bảng 1 dòng / TC** (mã, tiêu đề, loại, ưu tiên, sẵn sàng) + link sang trang test case HTML có lọc. Bước chi tiết xem ở trang đó.
- Bản `.en.html` dùng file `.en.md`; tài liệu chưa có bản EN thì dùng bản VI.
- **Ghi feature thế nào cũng được:** slug (`expense-tracking`), tên module (`Expense Tracking`, `expense tracking`) hoặc mã module (`F1`) → AI đổi về slug trong `CLAUDE.md` (`expense-tracking`, `ai-categorization`, `finance-analytics`, `ai-chatbot`; F1–F4 theo thứ tự đó) trước khi chạy script. Không khớp feature nào → **không** tự chạy preview tổng; báo và liệt kê các feature đang có.

## Các bước

1. **Xác định chế độ, kiểm đầu vào.** Không có đối số → preview tổng; cần ít nhất SRS hoặc 1 feature có tài liệu. Có đối số → đổi về slug (mục trên); thư mục `docs/{feature}/` phải có tài liệu, không có → báo feature đó chưa có tài liệu và liệt kê các feature đang có.
2. **Xin duyệt ngắn** (theo `working-agreement.md`): "Sẽ xoá bản preview cũ và sinh mới {file} (+ `.en.html`) từ {n} tài liệu" → chờ `Y`. Không cần hỏi lại nếu BA vừa gọi lệnh trong lượt này.
3. **Chạy script** — không tự viết HTML. Script **xoá bản preview cũ trước rồi mới sinh file mới** (in `🗑 Xoá bản cũ: …`), nên trang không còn sót nội dung của tài liệu đã xoá / đổi tên. Mỗi chế độ chỉ xoá / sinh file của chính nó; preview tổng còn xoá preview của feature không còn tài liệu nào:
   - `/preview` → `node _scripts/render-preview.js`
   - `/preview <feature>` → `node _scripts/render-preview.js <feature-slug>`
4. **Không vẽ lặp, không còn ASCII trùng.** Script vẽ hình thật theo mục "Sơ đồ trong trang" dưới; khối ASCII không có sơ đồ thật thì in `⚠️ Còn sơ đồ ASCII: {file} — "{dòng đầu}"`. Có ⚠️ → xử lý theo bảng dưới, chạy lại tới khi hết ⚠️ rồi mới báo xong.
5. **Xem trang** trước khi báo xong: mở HTML (hoặc chụp màn hình bằng trình duyệt headless) — sơ đồ có hiện không, có khung đỏ "lỗi cú pháp" không, còn khối chữ vẽ khung / luồng (┌ ─ │ ▼) không. Sơ đồ lỗi → sửa ở file sơ đồ bằng skill sơ đồ tương ứng, không sửa trang preview.
6. **Báo:** file cũ đã xoá, đường dẫn 2 file HTML mới, số mục, số sơ đồ, khối ASCII còn lại (và vì sao giữ); tài liệu còn `draft` / `in-review` (nhìn nhãn trong mục lục).

## Sơ đồ trong trang

Mỗi sơ đồ chỉ có 1 bản gốc trong `diagrams/`; tài liệu khác chỉ đặt dòng link (`diagram-selection.md` mục 4). Trang preview vẽ hình theo bảng:

| Trong `.md` | Trang preview làm gì |
|---|---|
| Khối ```mermaid / plantuml / bpmn``` (file sơ đồ) | Vẽ hình thật |
| Dòng `> Sơ đồ: [x.html](…/x.html) — mục N` (EN: `> Diagram: … — section N`) | `x.md` **chưa** là một mục trong trang → vẽ sơ đồ của mục `N` (`## N.` hoặc `### N.M`) ngay trên dòng link; không ghi mục → mọi sơ đồ trong file. `x.md` **đã** là một mục trong trang → chỉ giữ link, bấm nhảy tới mục đó (không vẽ lặp) |
| Wireframe ASCII (khối ```text có khung `┌─┐ … └─┘`, file trong `wireframes/`) | Hình ASCII đầu tiên của mục `SCR-xx` → **ảnh frame Figma** `wireframes/img/scr-xx.png` nếu có; link frame trạng thái phụ `[SCR-xx — …](figma)` trong bảng → hàng ảnh `img/scr-xx-….png` dưới bảng; còn lại vẽ thành hình (`_scripts/render-wireframes.js`): khung điện thoại xám, `(n)` → huy hiệu số tròn, `[ … ]` → nút nền xám. Không tính là sơ đồ ASCII. Số `(n)` lệch bảng phần tử → script in ❌ / ⚠️ dưới dòng file — báo BA, sửa bằng `/wireframe` |
| Cây (dòng bắt đầu bằng `├──` / `└──`, vd cây chức năng) | **Giữ dạng chữ** — cây là danh sách phân cấp; không tính là sơ đồ ASCII, không báo ⚠️ |
| Khối ASCII cũ có dòng `> …: [x.html](…)` ngay dưới | Thay bằng sơ đồ thật (tương thích tài liệu cũ) |
| Khối ASCII không có sơ đồ thật | Script báo ⚠️ — xử lý như dưới |
| Dòng ghi chú `> …` khác (xem dạng hình / bảng, nguồn, viết ngày, chia đợt, cách làm việc…) | **Bỏ** — ghi chú cho người viết, người đọc cuối không cần. Thông tin người đọc cần thì phải nằm trong nội dung chính của tài liệu, không để trong `>` |

Xử lý ⚠️ "Còn sơ đồ ASCII":
1. Đã có sơ đồ thật cùng nội dung → đề xuất **bỏ khối ASCII**, thay bằng dòng `> Sơ đồ: …`, cả bản VI và EN. Xin BA duyệt rồi sửa.
2. Chưa có sơ đồ thật → ASCII là bản duy nhất, giữ nguyên (vd luồng module trong `product-scope`); báo BA, gợi ý skill sơ đồ phù hợp nếu cần hình thật. Không tự vẽ sơ đồ mới trong lúc chạy `/preview`.

## Quy tắc

| ĐÚNG | SAI |
|---|---|
| Chạy script: xoá bản cũ, sinh lại toàn bộ mỗi lần | Sửa tay file `*-preview.html`; giữ bản cũ rồi ghi đè từng phần |
| Xử lý hết ⚠️ "Còn sơ đồ ASCII" (bỏ ASCII trùng sơ đồ thật, hoặc ghi rõ khối nào chưa có sơ đồ thật) rồi mới báo xong | Báo xong mà không nói gì về ⚠️ |
| ASCII trùng sơ đồ thật → bỏ, thay bằng dòng link (qua BA duyệt) | Giữ cả ASCII lẫn sơ đồ thật — vẽ lặp |
| Sai nội dung → sửa `.md` nguồn (qua skill) rồi chạy lại | Sửa chữ trong HTML cho "đẹp" |
| Trang chỉ có nội dung cho người đọc cuối: không ghi chú xám `>`, không đường dẫn file, không chuyện đã sửa gì / làm việc thế nào | Đưa ghi chú làm việc, nguồn, ngày viết, đường dẫn file `.md` vào trang |
| Báo rõ trang cần Internet lần đầu (tải thư viện vẽ markdown, Mermaid, BPMN; ảnh PlantUML lấy từ plantuml.com) | Hứa trang mở offline được |

## Trang có gì

- Mục lục trái theo nhóm (Sản phẩm / từng feature / Thuật ngữ), nhãn trạng thái `draft` / `in-review` / `approved`.
- Mỗi tài liệu: tiêu đề, trạng thái, ngày cập nhật.
- Mọi sơ đồ là hình thật, mỗi sơ đồ vẽ 1 lần (trừ cây chức năng — giữ dạng chữ; luồng chưa có sơ đồ thật — giữ ASCII). Sơ đồ Mermaid / PlantUML / BPMN vẽ ngay trong trang; BPMN rộng hơn khung thì kéo ngang để xem; bấm để phóng to (Esc đóng); link "Mở hình riêng" sang HTML của file sơ đồ.
- Mã truy vết thành link: chỗ định nghĩa là ô đầu dòng bảng hoặc đầu tiêu đề; **SRS được ưu tiên** làm chỗ định nghĩa FR / BR / NFR / MSG; bấm mã → nhảy tới và tô vàng dòng đó.
- Link giữa các tài liệu có trong trang → nhảy trong trang; link ra ngoài → đường dẫn tới file thật.

## Không làm

- Không xuất PDF — gửi stakeholder thì dùng `/export` (cùng cách chọn tài liệu, thêm trang bìa, khổ A4).
- Không đổi trạng thái hay nội dung tài liệu.
