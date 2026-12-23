---
name: wireframe
description: Vẽ wireframe low-fi cho một feature, mỗi lượt 1 flow theo user flow đã chốt — mỗi màn hình SCR-xx có hình ASCII khung mobile đánh số phần tử, bảng phần tử (ô, nút, bắt buộc, kiểm tra, trạng thái, điều hướng, lỗi MSG), trạng thái riêng và hộp thông báo hiện đè; câu chữ khớp SRS. File .md giữ ASCII; /preview và /export hiện ảnh frame Figma của từng màn (tải về img/scr-xx.png), màn chưa có ảnh thì vẽ từ ASCII. Nếu Figma MCP đã kết nối thì vẽ thêm frame xám lên Figma và ghi link. Ghi vào `docs/{feature}/wireframes/{feature}-flow-{n}.md` + mục lục `{feature}-wireframes.md`. Dùng `/wireframe <feature> [số flow]`.
user-invocable: true
argument-hint: "<feature> [số flow]"
---

# /wireframe — Wireframe

Vẽ khung từng màn hình của một feature để BA, dev, tester thấy **trên màn có gì, bấm vào đâu, lỗi hiện ở chỗ nào** — trước khi viết user story. Wireframe là **low-fi**: xám, không màu thương hiệu, không ảnh thật, không chọn font. Mục tiêu là bố cục và nghiệp vụ, không phải giao diện đẹp.

Đọc trước: `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.

## Vị trí trong quy trình

`/srs` → `/diagram-userflow` → **`/wireframe`** → `/user-story`

## Đầu vào

| Nguồn | Lấy gì | Bắt buộc |
|---|---|---|
| `docs/{feature}/diagrams/{feature}-userflow.md` | Danh sách màn hình `SCR-xx`, cách chia flow, bảng chuyển màn (hành động → màn đích), hộp thông báo | **Có** — chưa có thì dừng, gợi ý `/diagram-userflow {feature}` |
| `docs/_product/srs/{product}-srs.md` | FR, BR, MSG (câu chữ đúng từng chữ), trường dữ liệu, giới hạn, bảng lỗi & ngoại lệ | **Có** |
| `docs/_shared/screen-patterns.md` | Trạng thái chung (đang tải, trống, mất mạng, lỗi ô nhập, thành công, xác nhận) | Có |
| `docs/{feature}/discovery/{feature}-discovery.md` | Ý định ban đầu về màn hình, ví dụ dữ liệu | Không |
| `docs/_product/feature-list.md`, `docs/_shared/glossary.md` | Mã `F`, thuật ngữ cho bản EN | Không |
| `docs/{feature}/wireframes/` đã có | Chế độ cập nhật | — |

## Đầu ra

| File | Nội dung |
|---|---|
| `docs/{feature}/wireframes/{feature}-flow-{n}.md` + `.en.md` | 1 file cho mỗi flow trong user flow (`n` = số flow ở user flow mục 3). Khung: [wireframe-template.md](wireframe-template.md) |
| `docs/{feature}/wireframes/{feature}-wireframes.md` + `.en.md` | Mục lục: bảng flow → file → màn hình → link Figma → tình trạng. Tạo ở lần chạy đầu, cập nhật mỗi lần chạy |

Frontmatter: `type: wireframe` (file flow) / `type: wireframe-index` (mục lục), `feature`, `status: draft`, `updated`, `sources` (userflow, SRS, screen-patterns).

Bảng phần tử từng màn là việc của skill này — `/frd` không viết, chỉ trỏ `SCR` (BA chốt 2026-12-20).

## Mã định danh

- Dùng lại `SCR-xx` đã cấp ở user flow — **không** đánh lại, không cấp mã mới. Cần màn mới → dừng, đề xuất BA cập nhật user flow bằng `/diagram-userflow` trước.
- Phần tử trong một màn đánh số `(1)`, `(2)`… trên hình ASCII; bảng phần tử dùng cùng số. Tham chiếu từ tài liệu khác: `SCR-02 (3)`.
- `MSG`, `FR`, `BR` lấy từ SRS. Câu thông báo nào SRS chưa có → không tự đặt mã; ghi `Q-xx` "cần thêm MSG cho …".

## Một màn hình gồm gì

Mỗi màn `SCR-xx` trong file flow là 1 mục `## n. SCR-xx {Tên màn}`:

1. **Dòng mở đầu** — mục đích 1 câu (lấy từ user flow mục 2), vào từ đâu, chức năng `F`, `FR`.
2. **Hình ASCII** — trạng thái chính (có dữ liệu) theo quy ước ở mục "Vẽ ASCII".
3. **Bảng phần tử** — mỗi số trên hình 1 dòng:

| # | Phần tử | Loại | Bắt buộc | Kiểm tra / giới hạn | Hiển thị / mặc định | Khi bấm / nhập | Lỗi | Mã |
|---|---|---|---|---|---|---|---|---|

   - **Loại:** tiêu đề, ô nhập số / chữ / ngày, ô chọn, nút, nút chuyển (toggle), tab, danh sách, dòng danh sách, dải thông báo, ảnh, chữ hiển thị.
   - **Kiểm tra:** đúng giới hạn trong SRS (vd "1.000 – 10.000.000.000 đ, số nguyên"); không có thì "—".
   - **Khi bấm / nhập:** màn đích hoặc việc xảy ra — khớp đúng dòng trong bảng chuyển màn của user flow (ghi số dòng: `→ SCR-03 (UF 7)`).
   - **Lỗi:** mã `MSG` + chỗ hiện (dưới ô, dải trên màn, hộp).
4. **Trạng thái của màn** — bảng: trạng thái · khi nào · màn hiện gì · `MSG`. Trạng thái đã có trong `screen-patterns.md` chỉ ghi 1 dòng "theo mẫu P-xx", chỉ vẽ thêm ASCII khi màn **khác** mẫu chung (vd danh sách trống có nút riêng).
5. **Hộp thông báo / xác nhận hiện đè** (nếu màn có) — ASCII nhỏ, câu chữ đúng từng chữ theo SRS, các nút và kết quả mỗi nút.

Cuối file flow: **Câu hỏi mở** và **Cần cập nhật tài liệu khác** (chỗ lệch phát hiện khi vẽ).

## Vẽ ASCII

Khung mobile rộng **40 ký tự** (kể cả viền), dùng ký tự khung `┌ ─ ┐ │ ├ ┤ └ ┘`. Đặt trong khối ```` ```text ````.

| Ký hiệu | Nghĩa |
|---|---|
| `← Tiêu đề` | Thanh trên cùng, `←` = nút quay lại |
| `[ Lưu ]` | Nút; nút chính viết hoa chữ đầu và đặt ở cuối màn |
| `[__________]` | Ô nhập chữ / số; nội dung gợi ý viết bên trong: `[ 0 đ_____ ]` |
| `[ Ăn uống  ▾ ]` | Ô chọn (mở danh sách hoặc màn khác) |
| `(•) Chi  ( ) Thu` | Chọn một |
| `[x]` / `[ ]` | Chọn nhiều / bật tắt |
| `[O ]` / `[ O]` | Nút chuyển tắt / bật |
| `▒▒▒▒▒▒` | Chỗ giữ nội dung đang tải |
| `[ảnh]` | Khung ảnh |
| `{o}` | Biểu tượng (vd biểu tượng danh mục) |
| `(3)` | Số phần tử — đặt sát phần tử, khớp cột `#` của bảng |
| `══════` | Thanh tab dưới cùng |

Quy tắc:
- Khung màn: dòng đầu `┌───┐`, dòng cuối `└───┘`, **mọi dòng cùng 40 ký tự** — `/preview`, `/export` nhận khối có khung này là wireframe: hình ASCII **đầu tiên** của mục `SCR-xx` hiện bằng ảnh Figma `img/scr-xx.png` nếu đã tải (mục "Vẽ lên Figma" bước 9); các hình ASCII phụ sau đó (trạng thái phụ, hộp thông báo) hiện bằng ảnh trạng thái phụ của mục, khớp theo thứ tự khi số hình phụ bằng số link `Figma: [SCR-xx — …]` đã có ảnh (khi đó hàng ảnh dưới bảng không lặp lại ảnh đó). Chưa có ảnh thì script `_scripts/render-wireframes.js` vẽ từ ASCII: viền ngoài → khung điện thoại bo góc, `├──┤` → đường kẻ ngang, dòng `═══` → thanh tab, `(n)` → huy hiệu số tròn, `[ … ]` → nút / ô có nền xám, `{o}` → biểu tượng tròn, khung con `┌ ┐ └ ┘ │ ─` → nét liền. Khối không có khung (vd cây, danh sách) giữ dạng chữ.
- Dữ liệu ví dụ **thật, đúng giới hạn SRS** (vd `85.000 đ`, `Ăn uống`, `22/12/2026`), không "Lorem", không "xxx".
- Câu thông báo trên hình viết đúng từng chữ theo SRS kèm mã: `MSG-01 "Vui lòng nhập số tiền"`.
- Một màn ≤ 30 dòng ASCII; dài hơn → vẽ phần đầu, ghi `⋮ (cuộn)` rồi phần cuối.
- Không vẽ thanh trạng thái điện thoại, giờ, pin.
- Chưa có căn cứ → nhãn có `[giả định]` hoặc `(Q-xx)` ngay trên hình.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Phạm vi lượt chạy | 1 flow / lượt, đúng các màn của flow đó ở user flow | Vẽ cả feature một lần; vẽ màn không có trong user flow |
| Màn dùng ở nhiều flow | Vẽ đầy đủ ở flow **được vẽ trước** có màn đó (theo thứ tự làm, không theo số flow) và ghi vào cột "Vẽ đầy đủ ở" của mục lục; flow vẽ sau chỉ ghi "Xem `{feature}-flow-{m}.md` mục n" + vẽ phần **khác** ở flow này (vd chế độ sửa của SCR-02 có thêm nút Xoá) | Vẽ lại y hệt ở mỗi flow; mỗi flow một bố cục khác nhau cho cùng 1 màn |
| Điều hướng | Mỗi nút / dòng bấm được trỏ đúng 1 dòng bảng chuyển màn của user flow | Nút dẫn tới màn mà user flow không có mũi tên |
| Câu thông báo | Đúng từng chữ theo SRS, kèm mã | Viết lại cho gọn; câu mới không mã |
| Trường dữ liệu | Đủ mọi trường SRS yêu cầu cho chức năng của màn, đúng bắt buộc / không bắt buộc | Thêm trường SRS không có (vd "Ví") mà không ghi `Q-xx` |
| Trạng thái | Đủ: có dữ liệu · trống · đang tải · lỗi / mất mạng — trạng thái nào không áp dụng thì ghi "không áp dụng vì …" | Chỉ vẽ màn đẹp lúc có dữ liệu |
| Mức chi tiết | Low-fi xám, chữ nghiệp vụ | Màu, logo, icon chi tiết, font — việc của thiết kế giao diện |
| Ngôn từ | Từ nghiệp vụ ("Lưu", "Bộ lọc") | Tên kỹ thuật ("Submit", "Modal", "API") |

## Vẽ lên Figma (tuỳ chọn)

> Đã chạy thật 2026-12-22. Figma MCP chính thức `https://mcp.figma.com/mcp`, khai báo trong `.mcp.json`.

1. **Kiểm tra kết nối.** ToolSearch "figma" → có `mcp__figma__whoami` thì gọi để biết tài khoản và gói. Không có tool hoặc báo cần Authenticate → **không** dừng skill: ghi file `.md` bình thường, cột Figma ghi "chưa vẽ", báo BA vào `/mcp` → figma → Authenticate rồi chạy lại `/wireframe {feature} {n}`.
2. **Giới hạn gói.** Gói Starter (miễn phí): lệnh **đọc** (`get_screenshot`, `get_metadata`, `get_design_context`…) chỉ ~20 lần / tháng; lệnh ghi (`create_new_file`, `use_figma` vẽ) không bị chặn khi chạy thử. → Không gọi `get_screenshot`; chụp ảnh bằng `await node.screenshot()` **bên trong** `use_figma`.
3. **File.** Đã có file sản phẩm thì dùng lại (link trong mục lục wireframe của feature đã vẽ trước). Chưa có → hỏi BA được tự tạo không → nạp skill `figma:figma-create-new-file` → `create_new_file` (editorType `design`, planKey team BA chọn). Sau đó `create_session` 1 lần, dùng `sessionId` cho mọi lệnh sau.
4. **Trước lệnh vẽ** nạp skill `figma:figma-use` và `figma:figma-generate-design`, truyền `skillNames: "figma-use,figma-generate-design"`. Bỏ bước tìm design system — wireframe low-fi không dùng thư viện, và tìm là lệnh đọc tốn lượt.
5. **Vẽ sau khi BA đã duyệt ASCII** (bước 3) — Figma vẽ theo ASCII, không tự thêm phần tử. BA bảo "vẽ luôn" thì vẽ theo nháp rồi đưa ASCII + bảng để duyệt sau, chưa ghi `.md`.
6. **Quy ước trên Figma:**
   - 1 **page** / feature, tên = slug feature. 1 **Section** / flow, tên `Flow {n} — {tên}`, dòng tiêu đề trên cùng ghi màn hình và đường dẫn file `.md`.
   - Frame **375 × 812**, xếp 1 hàng cách nhau 80; tên `SCR-xx {Tên màn}` cho trạng thái chính; trạng thái phụ / hộp thông báo là frame riêng bên phải, tên `SCR-xx — {trạng thái} (MSG-xx)`. Hộp / bảng hiện đè: vẽ trên nền mờ của màn bên dưới.
   - Chỉ xám (nền trắng, khung / chữ xám đậm, ô xám nhạt), font Inter (Regular / Medium / Semi Bold — đủ dấu tiếng Việt). Không dùng ký tự lạ (▾ ✕) vì có thể thiếu trong font; dùng `›`, chữ "Đóng".
   - Số phần tử = huy hiệu tròn xám đậm cạnh phần tử, khớp `(n)` của ASCII. Chỉ đánh số ở frame trạng thái chính; frame trạng thái phụ không đánh lại.
   - Ghi chú dưới mỗi frame (chữ 11px, rộng 375): mỗi số 1 dòng — nghĩa, màn đích (`UF n`), `FR` / `MSG`; frame trạng thái phụ ghi điều kiện + mã.
   - Mỗi frame dựng bằng auto-layout dọc (lề 16); thanh tab và nút nổi đặt `ABSOLUTE` ở đáy.
7. **Tự soi:** vẽ xong, gộp frame vào Section và chụp 1 ảnh cả Section (`screenshot({scale: 0.55})`) trong cùng lệnh `use_figma`. Soi chữ đè, lệch khung, câu thông báo sai chữ; sửa đúng chỗ, không vẽ lại cả flow.
8. **Ghi link:** link frame = `https://www.figma.com/design/{fileKey}/?node-id={id, đổi ":" thành "-"}`; ghi vào dòng `> Figma:` của từng màn và mục lục.
9. **Tải ảnh frame về repo** — đây là hình `/preview`, `/export` hiện cho màn đó (BA chốt 2026-12-23). Tải frame **trạng thái chính** (`SCR-xx {Tên màn}` → `img/scr-xx.png`, hiện thay hình ASCII) và các frame **trạng thái phụ / hộp thông báo** (`SCR-xx — {trạng thái}` → `img/scr-xx-{trạng thái viết không dấu, nối bằng -}.png`, vd `SCR-01 — Mất mạng` → `scr-01-mat-mang.png`; hiện thành 1 hàng ảnh dưới bảng trạng thái, khớp theo chữ của link `Figma: [SCR-xx — …](…)` trong bảng): `download_assets` (`defaultFormat: png`, `defaultScale: 2`, cùng `sessionId`) → lệnh trả link tạm → `curl -f -L -o docs/{feature}/wireframes/img/{tên ảnh}.png "{link}"` ngay (link hết hạn nhanh). Mỗi frame tốn **1 lượt đọc** của gói (Starter ~20 / tháng) — báo BA số lượt sẽ dùng trước khi tải. Sửa frame trên Figma → tải lại ảnh màn đó. Ảnh commit cùng file `.md`; bản EN dùng chung ảnh (nhãn Figma tiếng Việt).

## Các bước

### Bước 1 — Chuẩn bị

1. Đọc user flow, SRS, `screen-patterns.md`, wireframe đã có. Thiếu user flow → dừng.
2. Chưa ghi số flow → liệt kê các flow (tên, màn hình, đã vẽ / chưa), đề xuất flow nên làm tiếp (flow có màn hình chính trước), chờ BA chọn.
3. Tóm tắt 2–4 dòng: flow gồm màn nào, FR / MSG chính, màn nào đã vẽ ở flow khác.

### Bước 2 — Dựng nháp, hỏi chỗ thiếu

1. Dựng nháp từng màn theo mục "Một màn hình gồm gì".
2. Hỏi chỗ thiếu (tối đa 5 câu / vòng, từ nghiệp vụ — vd "Tổng thu / chi đặt trên đầu danh sách hay cuối?"). Đưa kèm đề xuất cụ thể, không hỏi trống. Chưa trả lời → `Q-xx`.

### Bước 3 — Duyệt ASCII trong chat

1. Cho xem ASCII + bảng phần tử **từng màn** trong chat (ASCII hiện được trong chat, khác với Mermaid).
2. BA sửa → vẽ lại, tối đa 3 lần mỗi màn; quá 3 lần ghi chỗ còn vướng thành `Q-xx`.
3. Màn đã duyệt ở flow trước → chỉ cho xem phần khác.

### Bước 4 — Tự kiểm rồi xin ghi

Tự kiểm (mục dưới), sửa chỗ sai, rồi xin ghi: liệt kê file sẽ tạo / sửa (file flow + mục lục, mỗi file 2 bản VI + EN). Chờ `Y`.

### Bước 5 — Ghi, vẽ Figma, báo xong

1. Ghi VI + EN. Bản EN: cùng số mục, cùng ASCII (dịch nhãn theo glossary, giữ nguyên số phần tử), câu thông báo giữ tiếng Việt + cột bản dịch.
   Chạy `node _scripts/render-wireframes.js docs/{feature}/wireframes` — kiểm số `(n)` trên hình khớp bảng phần tử, khung đủ rộng; có ❌ thì sửa và chạy lại. Script in đường dẫn trang xem thử (hình vẽ từ ASCII) — mở để soi trước khi báo xong.
2. Vẽ Figma nếu có kết nối (mục "Vẽ lên Figma"), rồi tải ảnh frame trạng thái chính của từng màn về `img/` (bước 9). Script báo ⚠️ màn / trạng thái nào có link Figma mà chưa có ảnh.
3. Báo: file đã ghi, số màn / phần tử / trạng thái, Figma đã vẽ hay chưa, `Q-xx` mới.
4. **Dò lan** theo `SCR`, `MSG`, `FR` sang user story, FRD, test case: chỗ nào lệch (vd FRD ghi trường mà wireframe không có), sửa bằng skill nào. Không tự sửa.
5. Gợi ý bước tiếp: flow tiếp theo chưa vẽ, hoặc `/user-story {feature}` khi đã vẽ đủ flow.

## Tự kiểm nghiệp vụ

- Mọi `SCR` của flow (theo user flow mục 3) có mục trong file — vẽ đầy đủ hoặc trỏ về flow đã vẽ.
- Mọi dòng bảng chuyển màn thuộc flow này có nút / dòng bấm tương ứng trên wireframe; mọi nút điều hướng trỏ về một dòng có thật.
- Mọi `MSG` trên hình có trong SRS, câu chữ khớp từng chữ; mọi `MSG` lỗi của các FR thuộc flow có chỗ hiện trên wireframe.
- Mọi trường SRS yêu cầu cho chức năng của màn đều có trên hình, đúng bắt buộc; giới hạn ở cột "Kiểm tra" khớp SRS.
- Mỗi màn có đủ trạng thái (có dữ liệu, trống, đang tải, lỗi / mất mạng) hoặc ghi rõ không áp dụng.
- Số `(n)` trên hình khớp đủ dòng bảng phần tử, không thừa không thiếu, không trùng (script bắt).
- Khung màn mọi dòng cùng độ rộng (script cảnh báo).
- Bản EN cùng số mục, cùng số phần tử mỗi màn.

## Không làm

- Không cấp `SCR` mới, không sửa user flow, SRS, FRD — đề xuất, chờ BA.
- Không viết user story, tiêu chí chấp nhận, test case.
- Không chọn màu, font, icon, thư viện giao diện.
- Không viết tay HTML / ảnh wireframe — `/preview`, `/export` lấy ảnh Figma đã tải, hoặc tự vẽ từ ASCII. Không đặt khối mô tả vẽ ảnh riêng trong file `.md` (BA chốt 2026-12-23: file chỉ giữ ASCII).
