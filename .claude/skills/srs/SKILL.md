---
name: srs
description: Viết hoặc cập nhật SRS (Software Requirements Specification) chung cho cả sản phẩm theo khung IEEE 29148 — yêu cầu chức năng (FR) viết theo mẫu "Khi… / Nếu… thì…", yêu cầu phi chức năng (NFR) đo được, quy tắc, lỗi & ngoại lệ, thông báo, ma trận truy vết. Đầu buổi chỉ hỏi module nào viết chi tiết; ghi SRS xong mới hỏi BA muốn tạo sơ đồ tổng nào (BPMN, use case, ERD), gọi skill tương ứng và đặt dòng link tới sơ đồ vào SRS (không chép lại sơ đồ). Không có sơ đồ cho từng chức năng. AI đọc nguồn dựng nháp trước, chỉ hỏi chỗ thiếu. Dùng `/srs [module]`.
user-invocable: true
argument-hint: "[module | ghi chú thay đổi, tuỳ chọn]"
---

# /srs

Biến Discovery Note + Feature List thành **một bản đặc tả yêu cầu duy nhất cho cả sản phẩm**: mỗi yêu cầu có mã, đo / kiểm được, trỏ ngược về chức năng `F` và nguồn. Nguyên tắc: **"Đọc trước, dựng nháp, chỉ hỏi chỗ thiếu"** — không bắt BA kể lại điều đã có trong tài liệu trước.

## Vị trí trong quy trình

`/feature-list` → **`/srs`** (+ sơ đồ tổng) → `/diagram-userflow` → `/wireframe` → `/user-story` → `/frd` (+ sơ đồ luồng) → …

## Sơ đồ trong SRS — chỉ sơ đồ tổng

Theo IEEE 29148, SRS mô tả sản phẩm ở mức tổng. SRS chỉ trỏ tới **3 sơ đồ chung cho cả sản phẩm**, mỗi loại 1 file trong `docs/_product/diagrams/`:

| Sơ đồ | Skill | Đặt ở mục SRS |
|---|---|---|
| BPMN — quy trình tổng | `/diagram-bpmn` | 2.1 Bối cảnh sản phẩm |
| Use case — ai làm gì | `/diagram-usecase` | 3 Yêu cầu chức năng (đầu mục) |
| ERD — nhóm thông tin được lưu | `/diagram-erd` | 5 Yêu cầu dữ liệu |

Không có sơ đồ bối cảnh (context) riêng: mục 2.1 mô tả bối cảnh bằng chữ + bảng tác nhân (2.2); người dùng và dịch vụ ngoài đã thể hiện ở BPMN và use case; luồng giữa các module ở `product-scope` mục 3.

**Không** có trong SRS (thuộc bước sau, SRS không vẽ, không trỏ tới):

| Sơ đồ | Thuộc |
|---|---|
| User flow (màn hình, chuyển màn) của từng feature | `/diagram-userflow`, trước `/wireframe` |
| Activity, sequence, state của từng chức năng | `/frd` |
| ERD / danh sách trường theo từng feature | Bảng trong `/frd` |

Vì vậy mỗi module trong SRS **không** có mục "Sơ đồ liên quan", ma trận truy vết **không** có cột "Sơ đồ".

### Dòng link sơ đồ

Mỗi sơ đồ chỉ có **một bản gốc** trong `docs/_product/diagrams/` (`diagram-selection.md` mục 4). SRS **không** chép lại sơ đồ, kể cả bản ASCII — chỉ đặt ở đúng mục 2 dòng:

1. `**{Tên loại sơ đồ} — {nội dung}** (nguồn: [{product}-xxx.md](../diagrams/{product}-xxx.md))`, vd `**BPMN — quy trình tổng**`.
2. `> Sơ đồ: [{product}-xxx.html](../diagrams/{product}-xxx.html)` — thêm `— mục {n}` nếu chỉ trỏ 1 mục. Bản EN: `> Diagram: [{product}-xxx.en.html](…) — section {n}`.

Trang `/preview` tự vẽ hình thật tại dòng `> Sơ đồ:`. Người đọc file `.md` bấm link để mở hình.

Quy tắc:
- Sơ đồ gốc chưa có → ghi "chưa có", không tự vẽ ASCII.
- Sơ đồ gốc đổi (gọi lẻ `diagram-*`) → không phải sửa SRS (chỉ có link); đổi số mục thì sửa số mục ở dòng link.

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/_product/project-profile.md` | Người dùng, ràng buộc chung, dịch vụ ngoài, bảng câu hỏi (mục 9) |
| `docs/_product/product-scope.md` | Phạm vi, module, luồng tổng |
| `docs/_product/feature-list.md` | Chức năng `F`, ưu tiên MoSCoW, cột tiến độ "SRS" |
| `docs/*/discovery/*-discovery.md` | Luồng, BR, kiểm tra dữ liệu & giới hạn, thông báo MSG, ngoại lệ, chỉ số thành công, DEC, Q |
| `docs/_product/diagrams/` | 3 sơ đồ tổng đã có — đặt dòng link, không chép lại |
| `docs/_shared/glossary.md` | Thuật ngữ, bảng mã |
| `docs/_product/srs/{product}-srs.md` (nếu đã có) | Chế độ cập nhật |

Đọc nguồn **một lần** ở bước 2. Từ bước 4 trở đi, nguồn là bản SRS vừa chốt — không mở lại Discovery Note ở mỗi bước.

## Đầu ra

- `docs/_product/srs/{product}-srs.md` (VI — bản gốc) + `{product}-srs.en.md` (EN), theo `srs-template.md` trong thư mục skill này.
- File sơ đồ tổng do các skill `diagram-*` ghi khi `/srs` gọi theo lựa chọn của BA ở bước 4 (xem "Sơ đồ tổng — hỏi ở bước 4 rồi gọi").
- Cập nhật kèm (cả 2 bản): cột "SRS" ở `feature-list.md` mục 4; bảng câu hỏi `project-profile.md` mục 9; mã `FR-xx`, `NFR-xx` vào bảng mã của `glossary.md` (lần chạy đầu).

## Mã định danh sinh ra

| Mã | Ý nghĩa | Quy tắc |
|---|---|---|
| `FR-xx` | Yêu cầu chức năng | Đánh số liên tục toàn sản phẩm; mỗi FR trỏ đúng 1 chức năng `F` |
| `NFR-xx` | Yêu cầu phi chức năng | Đánh số liên tục toàn sản phẩm |

Mã đã cấp **không đánh lại**; yêu cầu bỏ → giữ dòng, ghi "Đã bỏ ({lý do})". `BR`, `MSG`, `DEC`, `Q` dùng lại nguyên mã từ Discovery Note; mới phát sinh → lấy số tiếp theo toàn dự án.

## Hỏi ngay đầu — chỉ mức chi tiết

```
Module nào viết CHI TIẾT, module nào viết TỔNG QUAN?
  Đề xuất: module có Discovery Note → chi tiết; chưa có → tổng quan.
```

- **Không** hỏi về sơ đồ ở đầu — sơ đồ tổng hỏi ở bước 4, sau khi SRS đã ghi.
- **Chi tiết:** đủ FR (mẫu "Khi / Nếu"), quy tắc, lỗi & ngoại lệ, thông báo. **Tổng quan:** mỗi chức năng `F` 1–2 FR mức cao, gắn nhãn `[chi tiết hoá sau]`, không bịa quy tắc / con số.
- Có tham số module (`/srs {feature}`) → chỉ làm phần của module đó trong file chung.

## Sơ đồ tổng — hỏi ở bước 4 rồi gọi

Sau khi ghi SRS, AI đề xuất danh sách sơ đồ tổng theo bảng dưới (dựa trên nguồn đã đọc và `docs/_product/diagrams/`), **BA chọn** sơ đồ nào muốn tạo / sửa. `/srs` chỉ gọi skill của những sơ đồ BA chọn.

| Sơ đồ | Skill | Cần khi |
|---|---|---|
| BPMN | `/diagram-bpmn` | Có quy trình đi qua ≥ 2 vai trò hoặc trao đổi với dịch vụ ngoài |
| Use case | `/diagram-usecase` | Luôn luôn |
| ERD | `/diagram-erd` | Có ≥ 2 nhóm thông tin liên quan nhau |

Với mỗi sơ đồ cần:
- Chưa có file → **tạo**.
- Đã có nhưng lệch nguồn (thiếu module / chức năng `F` / vai trò / nhóm thông tin, hoặc mã `Q` đã đóng vẫn còn) → **sửa**, nêu điểm lệch.
- Đã có và khớp → **giữ**, không gọi skill.

Sơ đồ không cần hoặc BA không chọn → SRS ghi "không áp dụng" (không cần) hoặc "chưa có" (BA chưa chọn vẽ) ở chỗ đặt sơ đồ đó; muốn vẽ sau thì gọi lẻ skill rồi chạy lại `/srs` để đặt dòng link. Không bao giờ gọi `/diagram-userflow`, `/diagram-activity`, `/diagram-sequence`, `/diagram-state` từ `/srs`.

## Các bước

### Bước 1 — Chuẩn bị

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.
2. Thiếu `feature-list.md` → dừng, gợi ý `/feature-list`. Module chọn "chi tiết" mà chưa có Discovery Note → dừng phần đó, gợi ý `/feature-discovery`.
3. Chế độ: **Tạo mới** hoặc **Cập nhật** (đã có SRS → so với nguồn, liệt kê điểm lệch, chỉ làm phần lệch; khi ghi thì cho xem thay đổi của bản VI).
4. Hỏi mức chi tiết từng module (1 câu duy nhất ở đầu).

### Bước 2 — Dựng nháp, hỏi chỗ thiếu

Đọc hết nguồn (kể cả sơ đồ tổng đã có) → dựng bản nháp toàn bộ phần đặc tả. Mỗi vòng là **1 tin nhắn**, mở đầu "Đã chốt: … · Cần bạn quyết: …", tối đa 5 điểm. BA gõ `skip` → ghi `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Phạm vi, tác nhân & FR** | Phạm vi 2–3 câu; bảng tác nhân; danh sách FR theo module: "Từ {n} chức năng F, dựng {m} FR — thiếu / thừa gì?" (không bắt BA liệt kê lại) |
| 2 | **Yêu cầu phi chức năng** | Đề xuất NFR bằng **kết quả nghiệp vụ**: người dùng chờ tối đa mấy giây · app cần dùng được vào giờ nào · dữ liệu nào nhạy cảm, ai được xem, giữ bao lâu · mất mạng / dịch vụ ngoài lỗi thì sao. Chưa chốt → `[CẦN LÀM RÕ: …]`, không tự đặt số |
| 3 | **Quy tắc, lỗi & tiêu chí thành công** | Bảng lỗi & ngoại lệ (mỗi FR có thể thất bại có ≥ 1 dòng); quy tắc mới phát sinh; tiêu chí thành công đo được; ràng buộc, phụ thuộc, giả định |

Các skill sơ đồ gọi ở bước 4 chạy chuỗi: **không hỏi lại** điều đã có trong SRS, thiếu thì ghi `Q-xx`.

### Bước 3 — Tự kiểm rồi xin ghi SRS

**Tự kiểm cách viết** (kiểm tài liệu viết đủ / rõ / nhất quán, không phải kiểm sản phẩm):
- **Đủ:** mọi chức năng `F` Must / Should của module chi tiết có ≥ 1 FR; mọi FR có thể thất bại có ≥ 1 dòng lỗi; mọi tác nhân FR nhắc tới có trong bảng tác nhân.
- **Rõ:** mỗi FR là **1 việc** kiểm được (FR có nhiều chữ "và" → tách); mỗi FR có cột "Cách kiểm"; mỗi NFR có con số hoặc `[CẦN LÀM RÕ]`.
- **Nhất quán:** không FR nào khẳng định điều mà một `Q-xx` còn mở đang hỏi; mọi BR áp cho ≥ 1 FR; thuật ngữ đúng glossary; mã không trùng.
- **Mức tổng:** không có mục / cột sơ đồ theo từng module hay chức năng; chỗ đặt sơ đồ tổng ở mục 2.1, 3, 5 ghi "chưa có" cho tới bước 4.
- **Đặt mình vào chỗ thất bại:** "Giả sử ra mắt xong module này hỏng — vì rủi ro nghiệp vụ nào chưa ghi?" → thêm BR / NFR / Q. "Người dùng làm hỏng luồng này bằng cách nào?" → thêm dòng lỗi.

**Xin duyệt** bằng lời văn ngắn: tạo / sửa 2 file SRS nào; số FR / NFR / BR / dòng lỗi theo module; số `[CẦN LÀM RÕ]` và `Q-xx` mới. Chờ `Y`. Ghi VI + EN cùng lượt.

### Bước 4 — Hỏi BA muốn tạo sơ đồ tổng nào, rồi gọi skill

1. Ghi SRS xong → hỏi **1 tin nhắn**:

   ```
   SRS đã ghi. Bạn muốn tạo sơ đồ tổng nào? (chọn nhiều, hoặc "không")
     [x] BPMN (/diagram-bpmn)         — {tạo | sửa: … | giữ} · {các quy trình, ai khởi động, các làn, khung ngoài}
     [x] Use case (/diagram-usecase)  — {…} · {các nhóm use case, vai trò}
     [x] ERD (/diagram-erd)           — {…} · {các nhóm thông tin}
   ```

   Đánh dấu sẵn theo bảng "Sơ đồ tổng — hỏi ở bước 4 rồi gọi"; sơ đồ không cần → bỏ dấu, kèm lý do.
2. BA chọn = duyệt ghi các file sơ đồ đó (gộp 1 lần theo cột "Chạy chuỗi" ở `.claude/rules/diagram-correctness.md` mục 3). BA trả lời "không" → bỏ qua tới bước 5.
3. Gọi lần lượt skill của các sơ đồ đã chọn, thứ tự: `/diagram-bpmn` → `/diagram-usecase` → `/diagram-erd`. Mỗi skill ghi VI + EN → chạy script kiểm, tự sửa ❌ tối đa 2 lần → mở HTML kiểm mức 1. Một sơ đồ vẫn lỗi → ghi lại để báo, **vẫn chạy tiếp** sơ đồ sau.
4. Đặt dòng link của từng sơ đồ vừa vẽ vào SRS mục 2.1, 3, 5 (xem "Dòng link sơ đồ"), cả bản EN.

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
- Sơ đồ trong SRS chỉ là **dòng link** tới 3 sơ đồ tổng (BPMN, use case, ERD) — không chép lại sơ đồ (kể cả ASCII), không trỏ tới user flow, activity / state / sequence; use case trong SRS viết bằng chữ (`.claude/rules/diagram-selection.md` mục 4, 5).
- Bản EN: câu thông báo giữ tiếng Việt + cột bản dịch (bilingual-docs quy tắc 4).

## Sau khi ghi

- Sửa SRS sau này → chạy lại `/srs` (tự vào chế độ cập nhật). Sơ đồ tổng **không** tự vẽ lại — gọi lẻ skill `diagram-*`; SRS chỉ có link nên không phải sửa theo.
- Không tự chạy bước tiếp theo của workflow.
