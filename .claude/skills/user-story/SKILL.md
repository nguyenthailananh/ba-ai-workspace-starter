---
name: user-story
description: Viết hoặc cập nhật user story cho một feature — mỗi story là một kết quả nghiệp vụ trọn vẹn (từ thao tác đến kết quả), trỏ về FR / SCR / BR / MSG, kèm tiêu chí chấp nhận Given / When / Then gắn nhãn luồng chính / lỗi. Một file cho mỗi feature, bảng tổng ở đầu, ma trận FR → US ở cuối. AI đọc SRS + user flow dựng nháp, chỉ hỏi chỗ thiếu. Dùng `/user-story <feature>`.
user-invocable: true
argument-hint: "<feature> [ghi chú thay đổi, tuỳ chọn]"
---

# /user-story — User Story

Biến các FR của một feature trong SRS thành **danh sách story để đội phát triển nhận việc**: mỗi story nói ai muốn gì, để làm gì, và khi nào coi là xong (tiêu chí chấp nhận — AC). Nguyên tắc: **"Đọc trước, dựng nháp, chỉ hỏi chỗ thiếu"** — không bắt BA kể lại điều đã có trong SRS.

Story ở đây là **bản nháp backlog**: đủ để đội phát triển đọc và ước lượng, vẫn cần buổi refinement. Không ghi story point, sprint, người làm.

## Vị trí trong quy trình

`/srs` → `/diagram-userflow` → `/wireframe` → **`/user-story`** → `/frd` (+ sơ đồ luồng) → `/test-cases`

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/_product/srs/{product}-srs.md` | FR của feature (nguồn chính), BR, bảng lỗi & ngoại lệ, MSG, NFR liên quan, Q còn mở, mức chi tiết module (mục 1.3) |
| `docs/{feature}/diagrams/{feature}-userflow.md` | Danh sách màn `SCR-xx`, các flow — gợi ý cách gom story; bảng chuyển màn — nhánh lỗi / ngoại lệ |
| `docs/{feature}/wireframes/` (nếu có) | Tên nút, trường trên màn để viết AC sát giao diện. Chưa có → dùng `SCR-xx` từ user flow, không chờ |
| `docs/_product/feature-list.md` | Mã `F`, ưu tiên MoSCoW, cột tiến độ "User Story" |
| `docs/{feature}/discovery/{feature}-discovery.md` | Chỉ khi SRS thiếu ngữ cảnh (vd lý do "để …" của người dùng) |
| `docs/_shared/glossary.md` | Thuật ngữ, bảng mã |
| `docs/{feature}/userstories/{feature}-userstories.md` (nếu đã có) | Chế độ cập nhật |

Thiếu SRS → dừng, gợi ý `/srs`. Thiếu user flow → dừng, gợi ý `/diagram-userflow {feature}`.
FR của feature gắn `[chi tiết hoá sau]` (module tổng quan) → không viết story cho FR đó; báo BA và gợi ý `/feature-discovery` + `/srs` để chi tiết hoá trước.

## Đầu ra

- `docs/{feature}/userstories/{feature}-userstories.md` (VI — bản gốc) + `{feature}-userstories.en.md` (EN), theo `userstory-template.md` trong thư mục skill này.
- Cập nhật kèm (cả 2 bản): cột "User Story" ở `feature-list.md` mục 4 (✅ đủ story · ◐ còn FR chưa có story hoặc story còn `Q` chặn); mã `US-xx`, `AC-n` vào bảng mã của `glossary.md` (lần chạy đầu).

## Mã định danh sinh ra

| Mã | Ý nghĩa | Quy tắc |
|---|---|---|
| `US-xx` | User story | Đánh số **liên tục toàn sản phẩm** (như FR / BR) — feature sau lấy số tiếp theo của số lớn nhất đã có ở mọi file `*-userstories.md` |
| `AC-n` | Tiêu chí chấp nhận | Đánh số **trong từng story** từ 1; khi nhắc ở tài liệu khác viết kèm story: `US-03 AC-2` |

Mã đã cấp **không đánh lại, không dùng lại**. Story bỏ → giữ mục, ghi "Đã bỏ ({lý do}, {ngày})". AC bỏ → giữ số, gạch dòng và ghi lý do. `BR`, `MSG`, `Q`, `DEC` dùng lại nguyên mã; mới phát sinh → số tiếp theo toàn dự án.

## Quy tắc riêng — ĐÚNG / SAI

### Tách story

| | ĐÚNG | SAI |
|---|---|---|
| Đơn vị | 1 story = **1 kết quả nghiệp vụ trọn vẹn** người dùng thấy được, đi từ thao tác đến kết quả (lát cắt dọc): "Ghi một khoản chi" | Tách theo màn hình ("Làm màn SCR-02") hoặc theo tầng ("Lưu dữ liệu", "Làm giao diện") |
| Màn hình | Gợi ý gom, không quyết định: 1 story có thể đi qua nhiều `SCR`; 1 `SCR` có thể thuộc nhiều story | 1 màn = 1 story |
| Cỡ | Vừa 1 flow của user flow trở xuống; lớn hơn → tách theo kết quả (vd "Thêm" / "Sửa" / "Xoá") | Story "Quản lý giao dịch" ôm cả flow |
| FR mơ hồ | Viết story nháp + `Q-xx` trong mục "Câu hỏi mở" của story | Tự bịa quy tắc / con số cho đủ AC |
| Câu story | "Là **{vai trò theo bảng tác nhân SRS}**, tôi muốn **{việc}** để **{lợi ích thật}**" | "để dùng app" — lợi ích rỗng; vai trò "hệ thống" |
| Việc tự chạy | Việc app tự làm theo lịch (vd nhắc 8:00) viết từ góc người dùng nhận kết quả: "Là người dùng, tôi muốn được nhắc khi …" | "Là hệ thống, tôi muốn …" |

### Tiêu chí chấp nhận (AC)

| | ĐÚNG | SAI |
|---|---|---|
| Từ khoá | `Given` / `When` / `Then` (`And` khi nối) ở **cả 2 bản**; nội dung bản VI tiếng Việt | `Cho / Khi / Thì` |
| Nhãn | Mỗi AC ghi nhãn `[Chính]` hoặc `[Lỗi]` (EN: `[Happy]` / `[Error]`) và mã liên quan: `AC-2 [Lỗi] — FR-03, BR-02, MSG-01` | AC không biết thuộc nhánh nào, không trỏ mã |
| Mức | AC = **điều kiện nghiệp vụ để chấp nhận**: kết quả, quy tắc, nhánh rủi ro | Liệt kê mọi biên / định dạng (0, -1, 999.999.999, ký tự đặc biệt…) — đó là việc của `/test-cases` |
| Then | Kết quả quan sát được: hiển thị gì, lưu gì, số dư đổi thế nào, câu `MSG-xx` nào | "Hệ thống xử lý đúng" |
| Câu thông báo | Ghi mã + câu gốc tiếng Việt: `Then hiện MSG-01 "Vui lòng nhập số tiền"` | Viết lại câu thông báo khác SRS |
| Nhánh lỗi | Chọn theo **rủi ro**: mỗi dòng lỗi & ngoại lệ của SRS thuộc story này có ≥ 1 AC `[Lỗi]`; không thêm AC lỗi cho đủ số | Không có AC lỗi nào, hoặc 10 AC lỗi gần giống nhau |
| Gộp / tách | Nhiều giá trị cùng một hành vi → 1 AC kèm bảng ví dụ; chỉ tách AC khi hành vi thật sự độc lập | Một AC có 3 `When` |
| Chưa chốt | `Then … (Q-xx)` hoặc `[giả định]`; story đó không đạt "Sẵn sàng" | Viết như đã chốt |

### Truy vết

| | ĐÚNG | SAI |
|---|---|---|
| FR → US | Mọi FR (không gắn `[chi tiết hoá sau]`) của feature có ≥ 1 story; ma trận cuối file | FR bị bỏ sót, không ai biết |
| US → FR | Mỗi story trỏ ≥ 1 FR; story không có FR → nêu BA: thêm FR vào SRS hay bỏ story | Story "từ trên trời rơi xuống" |
| NFR | NFR ảnh hưởng trực tiếp tới story (vd thời gian chờ, mất mạng) → 1 AC hoặc dòng "Ràng buộc" | Chép mọi NFR vào mọi story |

## Các bước

### Bước 1 — Chuẩn bị

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.
2. Kiểm đầu vào (mục "Đầu vào"); thiếu → dừng, gợi ý skill tương ứng.
3. Chế độ: **Tạo mới** hoặc **Cập nhật** (đã có file → so với SRS / user flow hiện tại, liệt kê điểm lệch theo từng story: story mới, story sửa, story bỏ; chỉ làm phần lệch; khi ghi thì cho xem thay đổi của bản VI).

### Bước 2 — Dựng nháp, hỏi chỗ thiếu

Đọc hết nguồn **một lần** → dựng nháp toàn bộ. Mỗi vòng là **1 tin nhắn**, mở đầu "Đã chốt: … · Cần bạn quyết: …", tối đa 5 điểm. BA gõ `skip` → ghi `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Danh sách story** | Bảng: mã, tên, câu story 1 dòng, FR, SCR, ưu tiên (lấy từ `F`), flow. "Từ {n} FR dựng {m} story — tách / gộp chỗ nào?" |
| 2 | **AC và chỗ còn hở** | Số AC mỗi story (`[Chính]` / `[Lỗi]`); dòng lỗi SRS chưa có AC; story còn `Q` chặn; lợi ích "để …" chưa có căn cứ |

### Bước 3 — Tự kiểm rồi xin ghi

**Tự kiểm** (bảng ĐÚNG / SAI ở trên, cộng):
- **INVEST** từng story: Độc lập (không phải làm story khác trước, hoặc ghi rõ ở "Phụ thuộc") · Thương lượng được (không mô tả cách làm kỹ thuật) · Có giá trị (lợi ích thật) · Ước lượng được (đủ AC) · Nhỏ (≤ 1 flow) · Kiểm được (Then quan sát được).
- **Sẵn sàng (Definition of Ready)**: story đạt khi có câu story đủ 3 vế, ≥ 1 AC `[Chính]`, đủ AC `[Lỗi]` cho các dòng lỗi SRS liên quan, trỏ FR + SCR, không còn `Q` chặn. Ghi ở bảng tổng cột "Sẵn sàng": `Có` / `Chưa — Q-xx`.
- **Phủ:** ma trận FR → US không còn ô trống (trừ FR `[chi tiết hoá sau]`, ghi lý do).
- **Đặt mình vào chỗ dev / QA:** "Đọc story này, dev có phải hỏi lại BA điều gì không?" → bổ sung AC hoặc `Q`.

**Xin duyệt** bằng lời văn ngắn: tạo / sửa 2 file nào; số story, số AC `[Chính]` / `[Lỗi]`; số story chưa sẵn sàng; `Q` mới; các file cập nhật kèm (feature-list, glossary). Chờ `Y`. Ghi VI + EN cùng lượt.

### Bước 4 — Báo xong

- Kiểm song ngữ (`bilingual-docs.md` mục "Kiểm tra trước khi báo xong").
- Báo: đường dẫn file, số story / AC, story chưa sẵn sàng + `Q` chặn.
- Gợi ý bước tiếp: `/frd {feature}` — **không tự chạy**.

## Không làm

- Không vẽ sơ đồ (luồng chi tiết thuộc `/frd`).
- Không viết test case, không liệt kê giá trị biên (thuộc `/test-cases`).
- Không ghi story point, sprint, người làm, tên bảng / API.

## Khung tài liệu

`userstory-template.md` (cùng thư mục).
