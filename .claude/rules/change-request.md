# Change Request — sửa tài liệu đã chốt

Áp dụng cho mọi skill và mọi lần sửa tay trong `docs/`. Tài liệu đã `approved` là mốc mọi người đang dựa vào (dev, QA, khách hàng); sửa thẳng làm mất dấu "đã đổi gì, vì sao, ảnh hưởng tới đâu". Change Request (CR) giữ lại dấu vết đó.

Máy chặn: hook `.claude/hooks/approved-guard.js` từ chối mọi Write / Edit vào file `docs/**/*.md` có `status: approved`, trừ đúng 1 thao tác "mở khoá" của CR đã phân tích (mục 5).

## 1. Khi nào cần CR

| Cần CR | Không cần CR — sửa thẳng qua skill (vẫn xin duyệt theo `working-agreement.md`) |
|---|---|
| Tài liệu trong `docs/` đang `status: approved` — kể cả sửa chính tả (CR mức Thấp, viết ngắn) | Tài liệu đang `draft` / `in-review` |
| | Tài liệu mới tạo |
| | `docs/cr/` (chính các CR), `docs/_shared/history*` (hook ghi) |

Thay đổi ở tài liệu chưa `approved` nhưng trái với quyết định đã chốt → không cần CR, nhưng phải dừng và ghi `DEC-xx` (`working-agreement.md` mục 5).

## 2. File CR

- Tên: `docs/cr/CR-YYYYMMDD-NNN.md` + `.en.md` (song ngữ như mọi tài liệu); `NNN` tăng dần trong ngày.
- Mỗi CR **tự đủ**: đọc 1 file là biết đổi gì, vì sao, ảnh hưởng gì, đã áp dụng tới đâu, hoàn tác thế nào.
- CR không bao giờ bị xoá — kể cả bị từ chối.

## 3. Vòng đời

```
proposed → assessed → applied → closed
    └────────┴──→ rejected   (chỉ trước khi áp dụng)
```

| Trạng thái (`status`) | Nghĩa | Ai chuyển |
|---|---|---|
| `proposed` | Đã ghi yêu cầu, chưa phân tích ảnh hưởng | AI, khi BA nêu thay đổi |
| `assessed` | Đã có phân tích ảnh hưởng + kế hoạch sửa; chờ BA gõ **"áp dụng"** | AI, sau khi BA xem phân tích |
| `applied` | Mọi file trong danh sách áp dụng đã sửa xong | AI |
| `closed` | Các tài liệu đã sửa được BA duyệt lại (`approved`), không còn việc treo | AI, theo lệnh BA |
| `rejected` | Không làm — ghi lý do ở nhật ký quyết định | AI, theo lệnh BA; chỉ từ `proposed` / `assessed` |

**BA gõ "áp dụng" chính là bước duyệt CR** — không có trạng thái `approved` riêng cho CR. CR đã `applied` mà muốn huỷ → hoàn tác (mục 6), không chuyển sang `rejected`.

## 4. Mức độ

| Mức | Khi |
|---|---|
| Cao | Đổi phạm vi đã chốt, chức năng Must, quy tắc liên quan tiền / dữ liệu cá nhân / pháp lý, dịch vụ ngoài |
| Trung bình | Đổi hành vi chức năng Should / Could, tiêu chí chấp nhận, thông báo, màn hình |
| Thấp | Làm rõ câu chữ, sửa chính tả, không đổi hành vi |

## 5. Các bước

1. **Ghi yêu cầu** (`proposed`): ai yêu cầu, vì sao, muốn đổi gì — theo mẫu ở mục 7.
2. **Phân tích ảnh hưởng** (`assessed`): dò theo mã truy vết (`F → FR → US → AC → TC`, `BR`, `MSG`, `SCR`) để liệt kê **mọi** tài liệu phải sửa kèm theo và tài liệu **không** bị ảnh hưởng (ghi rõ để BA yên tâm); với mỗi file ghi trước / sau dự kiến. Cho BA xem → chờ BA gõ "áp dụng" (hoặc sửa phân tích / từ chối).
3. **Áp dụng** — từng file một, theo thứ tự nguồn trước, tài liệu sau (SRS → user flow → user story → FRD → test case):
   1. Mở khoá file approved bằng **1 Edit riêng** chỉ đổi frontmatter: `status: approved` → `status: in-review` và thêm dòng `change_request: CR-YYYYMMDD-NNN`. Hook chỉ cho qua đúng thao tác này, khi CR đang `assessed`.
   2. Cho BA xem thay đổi nội dung → BA đồng ý → sửa. Đặt `DOC_NOTE="Áp dụng CR-…: …"` / `DOC_NOTE_EN` để hook ghi lịch sử.
   3. Đánh dấu file đó "Đã sửa" trong bảng áp dụng của CR **ngay sau mỗi file** — bị ngắt giữa chừng thì bảng là chỗ biết làm tiếp từ đâu.
4. Xong mọi file → CR `applied`. Các tài liệu đã sửa nằm ở `in-review`, chờ BA duyệt lại.
5. BA duyệt lại → đổi tài liệu về `approved` (giữ dòng `change_request` làm dấu vết) → CR `closed`. Thay đổi đáng kể → gợi ý BA ghi mốc phiên bản ở `CHANGELOG.md` + tag `docs-vX.Y.Z`.

## 6. Hoàn tác

- **Không** dùng `git checkout -- <file>`: lệnh đó đưa file về bản commit gần nhất, xoá luôn thay đổi khác chưa commit.
- Đảo ngược theo bảng trước / sau trong CR, từng file, có BA duyệt như khi áp dụng.
- Hoàn tác xong: CR giữ `applied`, ghi 1 dòng ở nhật ký quyết định (hoàn tác, lý do); muốn đổi hướng khác → mở CR mới.

## 7. Mẫu CR

````markdown
---
type: cr
feature: {feature | _product}
status: proposed
severity: {Cao | Trung bình | Thấp}
updated: {YYYY-MM-DD}
requested_by: {vai trò, vd PO / khách hàng / QA}
sources:
  - {tài liệu bị đổi}
---

# CR-YYYYMMDD-NNN — {Tên thay đổi}

## 1. Yêu cầu
- **Ai yêu cầu:** …
- **Vì sao:** …
- **Thay đổi đề xuất:** … (trích mã liên quan: F / FR / BR / MSG / US / SCR)

## 2. Ảnh hưởng

| Khía cạnh | Đánh giá |
|---|---|
| Phạm vi | {đổi / không đổi phạm vi đã chốt} |
| Người dùng | {ai, thấy khác gì} |
| Khối lượng sửa tài liệu | {số file, mức} |
| Rủi ro | {…} |
| Phụ thuộc | {dịch vụ ngoài, module khác} |

### Tài liệu phải sửa

| # | File | Chỗ sửa | Trước | Sau | Trạng thái |
|---|---|---|---|---|---|
| 1 | docs/_product/srs/pfa-srs.md | FR-xx | … | … | Chưa sửa / Đã sửa |

### Tài liệu không bị ảnh hưởng
- {file} — {vì sao không}

## 3. Hoàn tác
{Cách đảo lại nếu áp dụng sai — theo bảng Trước / Sau ở trên.}

## 4. Nhật ký quyết định

| Ngày | Quyết định | Ai | Ghi chú |
|---|---|---|---|
| {YYYY-MM-DD} | proposed | BA | |

## 5. Câu hỏi mở
- Không có
````

Bản EN: cùng cấu trúc, `lang: en`, `source: CR-YYYYMMDD-NNN.md`; giá trị `status` giữ nguyên (`proposed`…); `severity` dịch High / Medium / Low.
