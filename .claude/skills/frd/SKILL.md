---
name: frd
description: Viết hoặc cập nhật FRD (Functional Requirements Document) cho một feature — đặc tả từng chức năng theo kiểu use case (kích hoạt, điều kiện trước, luồng chính, rẽ nhánh / ngoại lệ đánh số theo bước, kết quả), danh sách trường dữ liệu, thông báo, truy vết FR → US → SCR. Ghi xong hỏi BA muốn vẽ sơ đồ luồng / trạng thái / sequence nào rồi gọi skill sơ đồ. Một file cho mỗi feature. Dùng `/frd <feature>`.
user-invocable: true
argument-hint: "<feature> [ghi chú thay đổi, tuỳ chọn]"
---

# /frd — FRD

Biến SRS + user story của một feature thành **đặc tả chức năng đủ để dev làm và QA viết test case mà không phải hỏi lại BA**: mỗi chức năng chạy thế nào từng bước, rẽ nhánh ở đâu, lưu những thông tin gì, báo gì. Nguyên tắc: **"Đọc trước, dựng nháp, chỉ hỏi chỗ thiếu"**.

FRD **chi tiết hoá**, không thêm yêu cầu mới: mọi bước, nhánh, giới hạn phải trỏ được về FR / BR / MSG / AC đã có. Chi tiết cần một quyết định nghiệp vụ mới → hỏi BA, ghi "(BA chốt YYYY-MM-DD)" và đưa vào mục "Cần cập nhật SRS".

## Vị trí trong quy trình

`/user-story` → **`/frd`** (+ sơ đồ luồng) → `/test-cases`

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/_product/srs/{product}-srs.md` | FR, BR, bảng lỗi & ngoại lệ, MSG (câu nguyên văn), NFR liên quan, Q còn mở (nguồn chính) |
| `docs/{feature}/userstories/{feature}-userstories.md` | AC — mỗi nhánh của luồng phải khớp ≥ 1 AC; quyết định "(BA chốt …)" trong story |
| `docs/{feature}/diagrams/{feature}-userflow.md` | `SCR-xx`, flow, bảng chuyển màn — màn hình xuất hiện ở bước nào |
| `docs/_product/diagrams/{product}-erd.md` | Nhóm thông tin + thông tin chính — mục "Dữ liệu" chi tiết hoá thành trường |
| `docs/{feature}/discovery/{feature}-discovery.md` mục 8 | Kiểm tra dữ liệu & giới hạn (khi SRS chỉ tóm tắt) |
| `docs/{feature}/wireframes/` (nếu có) | Tên nút / ô để gọi đúng tên trong luồng. Chưa có → dùng tên trong user flow, không chờ |
| `docs/{feature}/diagrams/{feature}-flows.md`, `{feature}-states.md` (nếu có) | Dùng lại, không vẽ lại |
| `docs/_shared/glossary.md` | Thuật ngữ |
| `docs/{feature}/frd/{feature}-frd.md` (nếu đã có) | Chế độ cập nhật |

Thiếu SRS → dừng, gợi ý `/srs`. Thiếu user story → dừng, gợi ý `/user-story {feature}`. FR gắn `[chi tiết hoá sau]` → không đặc tả, ghi lý do trong ma trận truy vết.

## Đầu ra

- `docs/{feature}/frd/{feature}-frd.md` (VI — bản gốc) + `{feature}-frd.en.md`, theo `frd-template.md` trong thư mục skill này.
- File sơ đồ do các skill `diagram-*` ghi khi `/frd` gọi theo lựa chọn của BA (bước 4).
- Cập nhật kèm (cả 2 bản): cột "FRD" ở `feature-list.md` mục 4 (✅ chức năng đã đặc tả đủ · ◐ còn `Q` chặn hoặc FR `[chi tiết hoá sau]`).

**Không** có trong FRD: bảng phần tử từng màn hình (ô, nút, trạng thái hiển thị) — thuộc `/wireframe`; FRD chỉ nêu màn hình nào xuất hiện ở bước nào bằng mã `SCR-xx`.

## Mã định danh

Không sinh mã mới. Dùng lại `F`, `FR`, `BR`, `MSG`, `US`, `AC`, `SCR`, `Q`, `DEC`. Bước trong luồng đánh số cục bộ trong từng chức năng: luồng chính `1, 2, 3…`; rẽ nhánh gắn vào bước nơi nó tách ra `3a, 3b`, bước con `3a1, 3a2`. Nhắc ở tài liệu khác viết kèm chức năng: `F1.01 bước 5a`.

## Cấu trúc đặc tả một chức năng

| Mục | Nội dung |
|---|---|
| Mô tả | 1–2 câu: chức năng làm gì, cho ai |
| Tác nhân | Theo bảng tác nhân SRS (Người dùng, Hệ thống (lịch tự động), Dịch vụ AI, Dịch vụ thông báo đẩy) |
| Kích hoạt | Việc làm chức năng bắt đầu (bấm nút / đến giờ / nhận thông báo) |
| Điều kiện trước | Điều phải đúng trước khi bắt đầu (đã có mạng không phải điều kiện trước — mất mạng là nhánh ngoại lệ) |
| Kết quả khi thành công | Điều chắc chắn đúng khi luồng chính xong (lưu gì, hiện gì) |
| Bảo đảm khi thất bại | Điều vẫn đúng dù chức năng thất bại (vd "không tạo giao dịch dở dang, dữ liệu trên form còn nguyên") |
| Luồng chính | Bước đánh số, mỗi bước 1 hành động của 1 tác nhân; ghi `SCR-xx` ở bước đổi màn |
| Rẽ nhánh & ngoại lệ | `{bước}{chữ}. {điều kiện}:` rồi các bước xử lý + nơi quay về / kết thúc; ghi `MSG`, `BR` |
| Quy tắc | BR áp dụng — mã + tóm tắt 1 dòng, không chép lại SRS |
| Sơ đồ | Link tới mục trong `{feature}-flows.md` / `-states.md` nếu có; chưa có → "—" |
| Truy vết | FR · US + AC (`US-01 AC-3`) · SCR |

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Đơn vị | 1 mục = 1 chức năng `F` của feature; FR của module khác mà màn hình nằm trong feature này (vd F2.01) được đặc tả ở đây, ghi rõ thuộc module nào | 1 mục = 1 màn hình; tách 1 chức năng ra nhiều mục |
| Bước | "Người dùng bấm "Lưu"." · "App kiểm tra số tiền (BR-…)." — chủ ngữ là tác nhân, 1 hành động | "Người dùng nhập và app lưu rồi hiện thông báo" — nhiều tác nhân, nhiều việc |
| Mức | Nghiệp vụ: app kiểm tra gì, lưu gì, báo gì | Gọi API, ghi bảng, mã HTTP, tên thư viện |
| Rẽ nhánh | Mỗi dòng lỗi & ngoại lệ của SRS thuộc chức năng có ≥ 1 nhánh; nhánh ghi rõ quay về bước nào hay kết thúc | Chỉ luồng suôn sẻ; nhánh "báo lỗi" không biết đi đâu tiếp |
| Khớp AC | Mỗi AC của story liên quan khớp luồng chính hoặc 1 nhánh — ghi trong cột Truy vết | Luồng nói khác AC (vd AC giữ dữ liệu, luồng xoá form) |
| Thông báo | Ghi mã: "hiện MSG-01 tại ô số tiền"; câu nguyên văn chỉ ở mục "Thông báo" | Viết lại câu thông báo trong luồng — dễ lệch SRS |
| Dữ liệu | Bảng trường theo nhóm thông tin của ERD: tên, ý nghĩa, bắt buộc, giới hạn / định dạng, mặc định, nguồn (BR / FR) | Kiểu kỹ thuật `varchar(200)`, khoá ngoại, tên cột |
| Chưa chốt | Bước ghi `(Q-xx)` hoặc `[giả định]` | Tự chọn một phương án rồi viết như đã chốt |
| Trùng lặp | Phần dùng chung (vd kiểm tra form ở F1.01 dùng lại khi sửa F1.04) viết 1 lần, chỗ khác trỏ "như F1.01 bước 4–6" | Chép lại nguyên khối |

## Sơ đồ — hỏi ở bước 4 rồi gọi

FRD là nơi có sơ đồ luồng chi tiết (`.claude/rules/diagram-selection.md` mục 3). Sau khi ghi FRD, AI đề xuất sơ đồ theo bảng chọn của `diagram-selection.md`, **BA chọn**:

| Gặp ở chức năng | Sơ đồ | Skill | File |
|---|---|---|---|
| Luồng 1–2 tác nhân có ≥ 3 điểm rẽ nhánh | Activity | `/diagram-activity` | `{feature}-flows.md` |
| ≥ 3 tác nhân, hoặc qua lại nhiều giữa tác nhân (vd lịch tự động → app → dịch vụ thông báo đẩy → người dùng) | Swimlane | `/diagram-swimlane` | `{feature}-flows.md` |
| Gọi dịch vụ ngoài có chờ / hết giờ / lỗi | Sequence | `/diagram-sequence` | `{feature}-flows.md` |
| Đối tượng có ≥ 3 trạng thái | State | `/diagram-state` | `{feature}-states.md` |

Chức năng ≤ 5 bước, không rẽ nhánh → không vẽ (`diagram-selection.md` mục 2). Các skill sơ đồ chạy chuỗi: không hỏi lại điều đã có trong FRD, BA duyệt gộp 1 lần (`diagram-correctness.md` mục 3). Vẽ xong → điền link vào mục "Sơ đồ" của chức năng, cả bản EN. Ngoại lệ: chức năng có ≥ 3 điểm rẽ nhánh được nhúng thẳng activity vào mục đó (`diagram-selection.md` mục 4) — vẫn gọi `/diagram-activity` để vẽ và kiểm tra.

## Các bước

### Bước 1 — Chuẩn bị

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`, `.claude/rules/change-request.md`.
2. Kiểm đầu vào; thiếu → dừng, gợi ý skill tương ứng.
3. Chế độ: **Tạo mới** hoặc **Cập nhật** (đã có FRD → so với SRS / user story / user flow hiện tại, liệt kê điểm lệch theo chức năng; chỉ làm phần lệch; cho xem thay đổi của bản VI). FRD đã `approved` → đi qua Change Request.

### Bước 2 — Dựng nháp, hỏi chỗ thiếu

Đọc nguồn **một lần** → dựng nháp toàn bộ. Mỗi vòng **1 tin nhắn**, mở đầu "Đã chốt: … · Cần bạn quyết: …", tối đa 5 điểm. BA gõ `skip` → `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Danh sách chức năng & luồng** | Bảng: F, tên, tác nhân, kích hoạt, số bước chính, số nhánh, FR, US, SCR. Chỗ luồng chưa rõ thứ tự / ai làm |
| 2 | **Dữ liệu & chỗ còn hở** | Bảng trường theo nhóm thông tin; trường thiếu giới hạn / mặc định; nhánh chưa có căn cứ; chi tiết cần quyết định nghiệp vụ mới (đề xuất cụ thể) |

### Bước 3 — Tự kiểm rồi xin ghi

- **Đủ:** mọi FR (trừ `[chi tiết hoá sau]`) có trong ≥ 1 chức năng; mọi dòng lỗi SRS của feature có nhánh; mọi AC khớp luồng chính hoặc nhánh; mọi `SCR` của user flow xuất hiện ở ≥ 1 bước; mọi MSG của feature có trong mục "Thông báo".
- **Rõ:** mỗi bước 1 tác nhân 1 hành động; mỗi nhánh có điểm quay về / kết thúc; mỗi trường có giới hạn hoặc ghi "không giới hạn".
- **Nhất quán:** không bước nào khẳng định điều một `Q` còn mở đang hỏi; câu thông báo ở mục "Thông báo" khớp nguyên văn SRS; thuật ngữ theo glossary.
- **Đặt mình vào chỗ dev / QA:** "Làm / test chức năng này còn phải hỏi BA gì?" → bổ sung hoặc `Q`.

**Xin duyệt**: tạo / sửa 2 file nào; số chức năng, bước, nhánh; số trường; `Q` mới; mục "Cần cập nhật SRS" (nếu có); feature-list. Chờ `Y`. Ghi VI + EN cùng lượt.

### Bước 4 — Hỏi BA muốn vẽ sơ đồ nào, rồi gọi skill

1 tin nhắn: danh sách sơ đồ đề xuất theo bảng ở mục "Sơ đồ", mỗi dòng: chức năng · loại · lý do · tạo / sửa / giữ; chức năng không cần vẽ ghi lý do. BA chọn = duyệt ghi các file sơ đồ đó. Gọi lần lượt; mỗi sơ đồ: ghi VI + EN → script kiểm → mở HTML kiểm mức 1 → điền link vào FRD (cả bản EN). Một sơ đồ lỗi → ghi lại để báo, vẫn chạy tiếp.

### Bước 5 — Báo xong

- Kiểm song ngữ (`bilingual-docs.md`).
- Báo: đường dẫn file; số chức năng / bước / nhánh / trường; sơ đồ đã vẽ + kết quả kiểm 4 mức + HTML; `Q` còn mở; mục "Cần cập nhật SRS".
- Gợi ý bước tiếp: `/test-cases {feature}` — **không tự chạy**.

## Không làm

- Không thêm yêu cầu mới ngoài SRS mà không hỏi BA.
- Không viết bảng phần tử màn hình (thuộc `/wireframe`), test case (thuộc `/test-cases`).
- Không ghi tên công nghệ, API, bảng / cột cơ sở dữ liệu.

## Khung tài liệu

`frd-template.md` (cùng thư mục).
