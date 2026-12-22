---
name: feature-discovery
description: Khám phá và làm rõ một feature mới trước khi viết SRS — AI đề xuất bản nháp, BA xác nhận/sửa từng vòng, kết quả là Discovery Note song ngữ. Dùng `/feature-discovery <tên feature hoặc mô tả ý tưởng>`.
user-invocable: true
argument-hint: "<feature hoặc ý tưởng>"
---

# /feature-discovery

Biến một ý tưởng feature còn thô thành **Discovery Note** đủ rõ để làm SRS. Nguyên tắc chủ đạo: **"Đề xuất trước, hỏi sau"** — AI không hỏi câu trống, mà luôn đưa bản nháp cụ thể (luồng, con số, câu chữ) để BA chỉ cần trả lời *đồng ý* hoặc *sửa chỗ X*.

## Đầu ra

- `docs/{feature}/discovery/{feature}-discovery.md` (VI — bản gốc)
- `docs/{feature}/discovery/{feature}-discovery.en.md` (EN)
- Khung: `discovery-note.md` trong thư mục skill này.

## Trước khi bắt đầu

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`.
2. Đọc `docs/_product/project-profile.md` + `docs/_shared/glossary.md` — không hỏi lại điều đã có.
3. Xác định `{feature}`: khớp 1 thư mục có sẵn trong `docs/` → dùng; feature mới → đề xuất slug kebab-case, chờ BA xác nhận.
4. Đã có Discovery Note cho feature này → đọc hết, chỉ làm tiếp phần còn trống (không làm lại từ đầu).

## 6 vòng làm việc

Mỗi vòng là **1 tin nhắn**, tối đa 5 điểm cần BA quyết. Mở đầu mỗi vòng bằng 1 dòng **"Đã chốt: … · Cần bạn quyết: …"**. BA trả lời xong mới sang vòng sau. BA gõ `skip` → ghi `Q-xx`.

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Bối cảnh & vấn đề** | Tóm tắt lại ý tưởng bằng 2 câu; hỏi vấn đề, người gặp, vì sao làm |
| 2 | **Người dùng & phạm vi** | Đề xuất vai trò, điều kiện truy cập, điểm vào, nền tảng, phạm vi trong/ngoài |
| 3 | **Luồng nghiệp vụ** | Vẽ nháp luồng chính bằng ASCII + liệt kê luồng phụ; BA sửa (tối đa 3 lần vẽ lại) |
| 4 | **Tham khảo thị trường** | Tra cứu 3–6 sản phẩm tương tự cho các điểm BA còn phân vân; bảng "họ làm gì → đề xuất cho mình" + nguồn. BA có thể bỏ qua vòng này |
| 5 | **Quy tắc, dữ liệu & thông báo** | Đề xuất bảng quy tắc kiểm tra (số cụ thể), giới hạn, trạng thái, câu thông báo nguyên văn |
| 6 | **Ngoại lệ, rủi ro, chỉ số** | Đề xuất bảng tình huống bất thường, 3 rủi ro, 3 chỉ số thành công đo được |

**Vòng nhỏ hơn cho feature nhỏ:** feature chỉ 1 thao tác đơn giản → gộp vòng 2–3 và bỏ vòng 4, 6; nói rõ điều này ngay đầu.

## Quy tắc khi đề xuất

- **Con số phải cụ thể**: "tối đa 200 ký tự", "chờ 3 giây" — không viết "hợp lý", "phù hợp".
- **Câu thông báo phải nguyên văn** như user sẽ thấy, chia 3 nhóm: lỗi / thành công / thông tin.
- **Ngôn ngữ nghiệp vụ**: hỏi "hệ thống làm gì, lưu thông tin gì, dùng dịch vụ ngoài nào cho mục đích gì". Không hỏi tên bảng, API, framework.
- **Phát hiện mâu thuẫn**: câu trả lời mới trái với điều đã chốt → dừng lại, nêu rõ 2 phía, đề xuất cách hiểu, chờ BA chốt. Ghi vào Nhật ký quyết định (`DEC-xx`) kèm lý do.
- **Không bịa**: điều BA chưa nói và không thể đề xuất hợp lý → `Q-xx`. Giả định thì ghi rõ ở mục Giả định.
- **Tham khảo phải có nguồn**: vòng 4 ghi link; điều không tìm được nguồn thì nói thẳng "chưa xác minh".

## Tổng hợp & ghi file

1. **Tự kiểm** trước khi xin ghi:
   - Mỗi luồng có bước đánh số (user làm gì / hệ thống làm gì).
   - Luồng có rẽ nhánh hoặc gọi dịch vụ ngoài có hình ASCII. Sau này đã vẽ sơ đồ thật (activity / sequence) cùng nội dung → bỏ hình ASCII, thay bằng dòng `> Sơ đồ: [x.html](…) — mục N` (`diagram-selection.md` mục 4).
   - Mọi giới hạn có con số; mọi thông báo là câu nguyên văn.
   - Mọi `BR`, `MSG`, `Q`, `DEC` có mã.
   - Thiếu → liệt kê chỗ thiếu, hỏi BA "bổ sung hay ghi Q-xx?".
2. **Xin duyệt** bằng lời văn ngắn: sẽ tạo 2 file nào, có những luồng/bảng/con số chính gì, còn mấy câu hỏi mở. Chờ BA trả lời `Y`.
3. **Ghi file** VI + EN cùng lượt theo `discovery-note.md`. Nếu có thông tin cấp dự án mới (đối thủ, thuật ngữ) → đề xuất cập nhật `project-profile` / `glossary` (cả 2 bản).
4. **Báo kết quả**: đường dẫn 2 file, số Q-xx còn mở, gợi ý bước tiếp: tạo hoặc cập nhật `docs/_product/product-scope.md` (module, luồng tổng) theo Discovery Note vừa ghi, rồi mới tới SRS.

## Sau khi ghi

- Hỏi BA có muốn giải quyết Q-xx ngay không. Trả lời được câu nào → cập nhật Q-xx thành đã chốt, sửa luôn các mục liên quan trong note (cả 2 bản) và ghi `DEC-xx`.
- Câu hỏi đã trả lời **không xoá**: đánh dấu `[x]` và ghi "→ Đã chốt: {DEC-xx / BR-xx / mục}", để giữ mạch truy vết. Khi chạy lại skill trên note có sẵn, giữ nguyên mọi `Q-xx` cũ (mở hoặc đã đóng), không đánh lại số.
- Không tự chạy bước tiếp theo của workflow.
