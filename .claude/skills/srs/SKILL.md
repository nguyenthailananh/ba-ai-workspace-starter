---
name: srs
description: Viết hoặc cập nhật SRS (Software Requirements Specification) chung cho cả sản phẩm theo khung IEEE 29148 — yêu cầu chức năng (FR) viết theo mẫu "Khi… / Nếu… thì…", yêu cầu phi chức năng (NFR) đo được, quy tắc, lỗi & ngoại lệ, thông báo, ma trận truy vết. Hỏi 1 lần ở đầu: module nào viết chi tiết và vẽ những sơ đồ tổng nào (context, BPMN, use case, ERD); gọi các skill sơ đồ đã chọn và nhúng bản ASCII + link HTML vào SRS — BA duyệt 1 lần cho cả SRS và sơ đồ. Không có sơ đồ cho từng chức năng. AI đọc nguồn dựng nháp trước, chỉ hỏi chỗ thiếu. Dùng `/srs [module]`.
user-invocable: true
argument-hint: "[module | ghi chú thay đổi, tuỳ chọn]"
---

# /srs

Biến Discovery Note + Feature List thành **một bản đặc tả yêu cầu duy nhất cho cả sản phẩm**: mỗi yêu cầu có mã, đo / kiểm được, trỏ ngược về chức năng `F` và nguồn. Nguyên tắc: **"Đọc trước, dựng nháp, chỉ hỏi chỗ thiếu"** — không bắt BA kể lại điều đã có trong tài liệu trước.

## Vị trí trong quy trình

`/feature-list` → **`/srs`** (+ sơ đồ tổng) → `/diagram-userflow` → `/wireframe` → `/user-story` → `/frd` (+ sơ đồ luồng) → …

## Sơ đồ trong SRS — chỉ sơ đồ tổng

Theo IEEE 29148, SRS mô tả sản phẩm ở mức tổng. SRS chỉ trỏ tới **4 sơ đồ chung cho cả sản phẩm**, mỗi loại 1 file trong `docs/_product/diagrams/`:

| Sơ đồ | Skill | Đặt ở mục SRS |
|---|---|---|
| Bối cảnh + luồng module | `/diagram-context` | 2.1 Bối cảnh sản phẩm |
| Quy trình nghiệp vụ tổng (BPMN) | `/diagram-bpmn` | 2.1 Bối cảnh sản phẩm |
| Use case (ai làm gì) | `/diagram-usecase` | 3 Yêu cầu chức năng (đầu mục) |
| Data model nghiệp vụ (ERD) | `/diagram-erd` | 5 Yêu cầu dữ liệu |

**Không** có trong SRS (thuộc bước sau, SRS không vẽ, không trỏ tới):

| Sơ đồ | Thuộc |
|---|---|
| User flow (màn hình, chuyển màn) của từng feature | `/diagram-userflow`, trước `/wireframe` |
| Activity, swimlane, sequence, state của từng chức năng | `/frd` |
| ERD / danh sách trường theo từng feature | Bảng trong `/frd` |

Vì vậy mỗi module trong SRS **không** có mục "Sơ đồ liên quan", ma trận truy vết **không** có cột "Sơ đồ".

### Nhúng bản ASCII + link HTML

Người đọc SRS (kể cả trên GitHub, trong file Word xuất ra) phải thấy được hình tổng ngay trong tài liệu. Vì vậy mỗi sơ đồ tổng đã có được đặt vào SRS theo 3 dòng:

1. Dòng tiêu đề: `**{Tên sơ đồ}** (nguồn: [{product}-xxx.md](../diagrams/{product}-xxx.md))`.
2. Khối ```` ``` ```` chứa **bản ASCII tóm tắt**, rộng ≤ 100 cột (xem được trên GitHub không phải cuộn ngang).
3. Dòng `> Xem chi tiết: [{product}-xxx.html](../diagrams/{product}-xxx.html)`. Bản EN trỏ tới `.en.md` / `.en.html`.

| Sơ đồ | Cách tóm tắt ASCII |
|---|---|
| Bối cảnh | Hộp sản phẩm ở giữa, người dùng / dịch vụ ngoài xung quanh, nhãn trên mũi tên; luồng module 1–3 dòng bên dưới |
| BPMN | Mỗi quy trình 1 khối: `Vai trò : bước → bước`, cổng viết `Câu hỏi? ├ Có → … └ Không → …` |
| Use case | 1 hộp ranh giới, gom việc theo nhóm, vai trò ở cạnh trái / dịch vụ ngoài ở cạnh phải; include / extend ghi trên mũi tên |
| ERD | Cây quan hệ từ nhóm gốc: `├─1:n─ NHOM`, ghi nhãn quan hệ trong ngoặc |

Quy tắc:
- Bản ASCII **chỉ vẽ lại** nội dung có trong file sơ đồ gốc: cùng mã `F` / `BR` / `MSG` / `Q`, cùng `[giả định]`; không thêm bước hay quan hệ mới.
- Được rút gọn tên, gộp nhiều mục vào 1 dòng. Không được bỏ nhánh lỗi làm đổi hướng quy trình.
- Sơ đồ gốc chưa có → chỉ ghi "chưa có", không tự vẽ ASCII.
- Sơ đồ gốc đổi (gọi lẻ `diagram-*`) → cập nhật bản ASCII trong SRS cùng lượt, kể cả bản EN.

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/_product/project-profile.md` | Người dùng, ràng buộc chung, dịch vụ ngoài, bảng câu hỏi (mục 9) |
| `docs/_product/product-scope.md` | Phạm vi, module, luồng tổng |
| `docs/_product/feature-list.md` | Chức năng `F`, ưu tiên MoSCoW, cột tiến độ "SRS" |
| `docs/*/discovery/*-discovery.md` | Luồng, BR, kiểm tra dữ liệu & giới hạn, thông báo MSG, ngoại lệ, chỉ số thành công, DEC, Q |
| `docs/_product/diagrams/` | 4 sơ đồ tổng đã có — nhúng bản ASCII tóm tắt + link HTML, không vẽ lại bản gốc |
| `docs/_shared/glossary.md` | Thuật ngữ, bảng mã |
| `docs/_product/srs/{product}-srs.md` (nếu đã có) | Chế độ cập nhật |

Đọc nguồn **một lần** ở bước 2. Từ bước 4 trở đi, nguồn là bản SRS vừa chốt — không mở lại Discovery Note ở mỗi bước.

## Đầu ra

- `docs/_product/srs/{product}-srs.md` (VI — bản gốc) + `{product}-srs.en.md` (EN), theo `srs-template.md` trong thư mục skill này.
- File sơ đồ tổng do các skill `diagram-*` ghi khi `/srs` gọi theo lựa chọn của BA (xem "Sơ đồ tổng — hỏi rồi gọi").
- Cập nhật kèm (cả 2 bản): cột "SRS" ở `feature-list.md` mục 4; bảng câu hỏi `project-profile.md` mục 9; mã `FR-xx`, `NFR-xx` vào bảng mã của `glossary.md` (lần chạy đầu).

## Mã định danh sinh ra

| Mã | Ý nghĩa | Quy tắc |
|---|---|---|
| `FR-xx` | Yêu cầu chức năng | Đánh số liên tục toàn sản phẩm; mỗi FR trỏ đúng 1 chức năng `F` |
| `NFR-xx` | Yêu cầu phi chức năng | Đánh số liên tục toàn sản phẩm |

Mã đã cấp **không đánh lại**; yêu cầu bỏ → giữ dòng, ghi "Đã bỏ ({lý do})". `BR`, `MSG`, `DEC`, `Q` dùng lại nguyên mã từ Discovery Note; mới phát sinh → lấy số tiếp theo toàn dự án.

## Hỏi ngay đầu — 2 câu, 1 tin nhắn

```
1. Module nào viết CHI TIẾT, module nào viết TỔNG QUAN?
   Đề xuất: module có Discovery Note → chi tiết; chưa có → tổng quan.
2. Vẽ những sơ đồ tổng nào? (chọn nhiều, hoặc "không vẽ")
   [x] Bối cảnh + luồng module (/diagram-context)   — {tạo | sửa: … | giữ}
   [x] Quy trình nghiệp vụ BPMN (/diagram-bpmn)     — {…}
   [x] Use case (/diagram-usecase)                  — {…}
   [x] Data model ERD (/diagram-erd)                — {…}
   Đề xuất đánh dấu theo bảng "Sơ đồ tổng — hỏi rồi gọi"; sơ đồ không cần → bỏ dấu, kèm lý do.
```

- Hỏi **1 lần** ở đầu; không hỏi lại "vẽ tiếp không" giữa chừng.
- **Chi tiết:** đủ FR (mẫu "Khi / Nếu"), quy tắc, lỗi & ngoại lệ, thông báo. **Tổng quan:** mỗi chức năng `F` 1–2 FR mức cao, gắn nhãn `[chi tiết hoá sau]`, không bịa quy tắc / con số.
- Có tham số module (`/srs {feature}`) → chỉ làm phần của module đó trong file chung.

## Sơ đồ tổng — hỏi rồi gọi

Ở câu hỏi 2 đầu buổi, AI đề xuất đánh dấu sẵn theo bảng dưới (đọc nhanh `product-scope`, `project-profile` và `docs/_product/diagrams/` để biết sơ đồ nào đã có); **BA chọn**. `/srs` chỉ gọi những sơ đồ BA chọn.

| Sơ đồ | Skill | Cần khi |
|---|---|---|
| Bối cảnh + luồng module | `/diagram-context` | Luôn luôn |
| Quy trình nghiệp vụ tổng | `/diagram-bpmn` | Có quy trình đi qua ≥ 2 vai trò (người dùng, sản phẩm, dịch vụ ngoài, lịch tự động) |
| Use case | `/diagram-usecase` | Luôn luôn |
| Data model nghiệp vụ | `/diagram-erd` | Có ≥ 2 nhóm thông tin liên quan nhau |

Với mỗi sơ đồ cần:
- Chưa có file → **tạo**.
- Đã có nhưng lệch nguồn (thiếu module / chức năng `F` / vai trò / nhóm thông tin, hoặc mã `Q` đã đóng vẫn còn) → **sửa**, nêu điểm lệch.
- Đã có và khớp → **giữ**, không gọi skill.

Sơ đồ không cần hoặc BA không chọn → SRS ghi "không áp dụng" (không cần) hoặc "chưa có" (BA chưa chọn vẽ) ở chỗ đặt sơ đồ đó; muốn vẽ sau thì gọi lẻ skill rồi chạy lại `/srs` để nhúng ASCII. Không bao giờ gọi `/diagram-userflow`, `/diagram-activity`, `/diagram-swimlane`, `/diagram-sequence`, `/diagram-state` từ `/srs`.

## Các bước

### Bước 1 — Chuẩn bị

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.
2. Thiếu `feature-list.md` → dừng, gợi ý `/feature-list`. Module chọn "chi tiết" mà chưa có Discovery Note → dừng phần đó, gợi ý `/feature-discovery`.
3. Chế độ: **Tạo mới** hoặc **Cập nhật** (đã có SRS → so với nguồn, liệt kê điểm lệch, chỉ làm phần lệch; khi ghi thì cho xem thay đổi của bản VI).
4. Hỏi 2 câu đầu buổi trong 1 tin nhắn: mức chi tiết từng module + vẽ những sơ đồ tổng nào (xem "Hỏi ngay đầu").

### Bước 2 — Dựng nháp, hỏi chỗ thiếu

Đọc hết nguồn (kể cả sơ đồ tổng đã có) → dựng bản nháp toàn bộ phần đặc tả, và chuẩn bị nội dung các sơ đồ tổng BA đã chọn. Mỗi vòng là **1 tin nhắn**, mở đầu "Đã chốt: … · Cần bạn quyết: …", tối đa 5 điểm. BA gõ `skip` → ghi `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Phạm vi, tác nhân & FR** | Phạm vi 2–3 câu; bảng tác nhân; danh sách FR theo module: "Từ {n} chức năng F, dựng {m} FR — thiếu / thừa gì?" (không bắt BA liệt kê lại) |
| 2 | **Yêu cầu phi chức năng** | Đề xuất NFR bằng **kết quả nghiệp vụ**: người dùng chờ tối đa mấy giây · app cần dùng được vào giờ nào · dữ liệu nào nhạy cảm, ai được xem, giữ bao lâu · mất mạng / dịch vụ ngoài lỗi thì sao. Chưa chốt → `[CẦN LÀM RÕ: …]`, không tự đặt số |
| 3 | **Quy tắc, lỗi & tiêu chí thành công** | Bảng lỗi & ngoại lệ (mỗi FR có thể thất bại có ≥ 1 dòng); quy tắc mới phát sinh; tiêu chí thành công đo được; ràng buộc, phụ thuộc, giả định |

Điểm chưa rõ chỉ ảnh hưởng tới sơ đồ (vd vai trò của một dịch vụ ngoài) hỏi luôn trong các vòng trên; các skill sơ đồ khi được gọi chuỗi **không hỏi lại**, thiếu thì ghi `Q-xx`.

### Bước 3 — Tự kiểm rồi xin ghi (1 lần cho cả SRS và sơ đồ)

**Tự kiểm cách viết** (kiểm tài liệu viết đủ / rõ / nhất quán, không phải kiểm sản phẩm):
- **Đủ:** mọi chức năng `F` Must / Should của module chi tiết có ≥ 1 FR; mọi FR có thể thất bại có ≥ 1 dòng lỗi; mọi tác nhân FR nhắc tới có trong bảng tác nhân.
- **Rõ:** mỗi FR là **1 việc** kiểm được (FR có nhiều chữ "và" → tách); mỗi FR có cột "Cách kiểm"; mỗi NFR có con số hoặc `[CẦN LÀM RÕ]`.
- **Nhất quán:** không FR nào khẳng định điều mà một `Q-xx` còn mở đang hỏi; mọi BR áp cho ≥ 1 FR; thuật ngữ đúng glossary; mã không trùng.
- **Mức tổng:** không có mục / cột sơ đồ theo từng module hay chức năng; chỉ có 4 sơ đồ tổng (ASCII + link HTML) ở mục 2.1, 3, 5; mỗi bản ASCII khớp file sơ đồ gốc.
- **Đặt mình vào chỗ thất bại:** "Giả sử ra mắt xong module này hỏng — vì rủi ro nghiệp vụ nào chưa ghi?" → thêm BR / NFR / Q. "Người dùng làm hỏng luồng này bằng cách nào?" → thêm dòng lỗi.

**Xin duyệt** bằng **1 bảng** gộp mọi file sẽ ghi:

| File | Tạo / sửa / giữ | Nội dung |
|---|---|---|
| `{product}-srs.md` + `.en.md` | … | Số FR / NFR / BR / dòng lỗi theo module; số `[CẦN LÀM RÕ]` và `Q-xx` mới |
| `{product}-context.md` + `.en.md` + HTML | … | Các nút / mũi tên chính, hoặc điểm lệch sẽ sửa |
| `{product}-process.md` … | … | Các quy trình sẽ vẽ (tên, ai khởi động, các làn) — hoặc "không cần vì …" |
| `{product}-usecase.md` … | … | Các nhóm use case, vai trò |
| `{product}-erd.md` … | … | Các nhóm thông tin, quan hệ — hoặc "không cần vì …" |

BA bỏ được sơ đồ nào ngay trong bảng. Chờ `Y` **một lần** — sau đó chạy hết bước 4, không hỏi lại giữa chừng. Ghi SRS VI + EN cùng lượt.

### Bước 4 — Gọi sơ đồ tổng đã chọn

Ngay sau khi ghi SRS, gọi chuỗi các skill sơ đồ đã duyệt (cột "Chạy chuỗi" ở `.claude/rules/diagram-correctness.md` mục 3), thứ tự: `/diagram-context` → `/diagram-bpmn` → `/diagram-usecase` → `/diagram-erd`. Mỗi skill ghi VI + EN → chạy script kiểm, tự sửa ❌ tối đa 2 lần → mở HTML kiểm mức 1. Một sơ đồ vẫn lỗi → ghi lại để báo, **vẫn chạy tiếp** sơ đồ sau.

Cuối cùng nhúng bản ASCII + link HTML của từng sơ đồ vào SRS mục 2.1, 3, 5 (xem "Nhúng bản ASCII + link HTML").

### Bước 5 — Rà soát theo 3 vai

Sau khi ghi, AI tự đọc lại SRS lần lượt dưới 3 vai, chỉ đọc và liệt kê phát hiện:

| Vai | Soi gì |
|---|---|
| BA kỳ cựu | Thiếu tình huống, chỗ mơ hồ, tác nhân thiếu, lệch Discovery Note |
| Kiểm thử (QA) | FR / NFR có kiểm được không; lỗi phủ đủ FR Must; tiêu chí thành công đo được |
| Kỹ thuật | Lọt **giải pháp kỹ thuật** vào SRS (tên công nghệ, cách lưu, giao thức…) — xoá, chuyển thành kết quả nghiệp vụ |

Xử lý phát hiện:
- **Sửa an toàn** (câu chữ, nhất quán nội bộ, bổ sung từ điều đã chốt ở nguồn) → tự sửa, liệt kê trong báo cáo.
- **Quyết định nghiệp vụ** (đổi con số, thêm quy tắc mới, đổi ưu tiên) → **không tự quyết**: đưa đề xuất cụ thể, chờ BA chốt (working-agreement mục 1, 5).
- BA nói "khỏi rà soát" → bỏ bước này.

### Bước 6 — Gom câu hỏi

1. Duyệt mọi `[CẦN LÀM RÕ: …]` trong SRS: hỏi BA chốt từng cái (đưa phương án đề xuất). Chốt → thay bằng nội dung thật. Chưa chốt → chuyển thành `Q-xx` ở mục Câu hỏi mở + bảng `project-profile` mục 9, xoá nhãn trong dòng.
2. SRS còn `[CẦN LÀM RÕ]` → **không** đổi `status` sang `in-review`.

### Bước 7 — Báo kết quả

- Đường dẫn file; số FR / NFR / BR / dòng lỗi theo module; mức chi tiết từng module.
- Sơ đồ tổng: file đã tạo / sửa / giữ / không cần + kết quả kiểm 4 mức + đường dẫn HTML.
- Sửa an toàn đã làm ở bước 5; câu hỏi đã chốt / còn mở.
- Đã cập nhật cột "SRS" trong `feature-list` (✅ cho chức năng có FR chi tiết, `◐` cho tổng quan).
- Gợi ý bước tiếp: `/diagram-userflow {feature}` cho module chi tiết (bước riêng, không thuộc SRS) → `/wireframe`.

## Quy tắc viết

### Yêu cầu chức năng — mẫu câu

Dùng mẫu câu ở chỗ mô tả **hành vi** và **lỗi** (dịch thẳng thành test case); chỗ khác viết câu nghiệp vụ bình thường, không ép khuôn.

| Mẫu | Câu | Ví dụ |
|---|---|---|
| Sự kiện | **Khi** {việc xảy ra}, **hệ thống phải** {kết quả}. | Khi người dùng bấm "Đặt hàng", hệ thống phải tạo đơn ở trạng thái Chờ thanh toán. |
| Lỗi | **Nếu** {điều kiện lỗi}, **thì hệ thống phải** {xử lý}. | Nếu dịch vụ thanh toán không trả lời trong 30 giây, thì hệ thống phải giữ đơn ở Chờ thanh toán và hiện MSG-05. |
| Trạng thái | **Trong khi** {trạng thái}, **hệ thống phải** {hành vi}. | Trong khi đơn hàng ở trạng thái Đã giao, hệ thống phải không cho sửa địa chỉ giao hàng. |
| Luôn luôn | **Hệ thống phải** {hành vi}. | Hệ thống phải lưu thời điểm và người thực hiện mỗi lần đổi trạng thái đơn. |

### Ranh giới — SRS cho BA

| Được ghi | Không ghi (thuộc thiết kế kỹ thuật) |
|---|---|
| "Người dùng thấy kết quả trong 3 giây" | Tên công nghệ, cơ sở dữ liệu, thư viện |
| "Đơn hàng chỉ chủ tài khoản xem được" | Thuật toán mã hoá, cách lưu mật khẩu |
| Tên dịch vụ ngoài + mục đích + xử lý khi lỗi | Giao thức, định dạng dữ liệu gửi đi |
| Ràng buộc đã chốt, kèm nguồn (`DEC-xx`) | Ràng buộc AI tự đặt ra |

### Khác

- **Không chép lại** nội dung dài của Discovery Note: FR trích ý + trỏ mã (`BR-03`, `MSG-05`, Discovery mục 5.1).
- **Mơ hồ nhỏ** không chặn cả phần → ghi `[CẦN LÀM RÕ: câu hỏi cụ thể]` ngay tại dòng, không tự chọn một phương án rồi viết như đã chốt. **Thiếu lớn** (không dựng nổi một phần) → không ghi phần đó, gom câu hỏi hỏi BA 1 lần.
- **Mâu thuẫn** giữa các nguồn, hoặc với SRS cũ → dừng, nêu 2 phía, chờ BA chốt, ghi `DEC-xx`.
- Sơ đồ trong SRS chỉ là **bản ASCII tóm tắt + link HTML** của 4 sơ đồ tổng (context, BPMN, use case, ERD) — không trỏ tới user flow, sơ đồ luồng / trạng thái / sequence; use case trong SRS viết bằng chữ (`.claude/rules/diagram-selection.md` mục 4).
- Bản EN: câu thông báo giữ tiếng Việt + cột bản dịch (bilingual-docs quy tắc 4).

## Sau khi ghi

- Sửa SRS sau này → chạy lại `/srs` (tự vào chế độ cập nhật). Sơ đồ tổng **không** tự vẽ lại — gọi lẻ skill `diagram-*`, rồi cập nhật bản ASCII trong SRS.
- Thay đổi sau khi SRS đã `approved` → qua Change Request (`docs/cr/`).
- Không tự chạy bước tiếp theo của workflow.
