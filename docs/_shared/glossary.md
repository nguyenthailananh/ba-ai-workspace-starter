---
type: glossary
status: draft
updated: {YYYY-MM-DD}
links: []
---

# Glossary — Thuật ngữ

> Dùng làm chuẩn dịch cho bản tiếng Anh (`.claude/rules/bilingual-docs.md`). Thuật ngữ mới → thêm vào cả 2 bản.

| Thuật ngữ (VI) | Thuật ngữ (EN) | Định nghĩa | Ghi chú |
|---|---|---|---|
| BA | Business Analyst | Chuyên viên phân tích nghiệp vụ | |
| SRS | Software Requirements Specification | Đặc tả yêu cầu phần mềm | |
| FRD | Functional Requirements Document | Tài liệu yêu cầu chức năng | |
| CR | Change Request | Yêu cầu thay đổi sau khi tài liệu đã chốt | |

## Mã định danh

Mã giữ nguyên qua mọi tài liệu (Discovery, SRS, User Story, Test case, CR) để truy vết. Đánh số tiếp nối trong toàn dự án.

| Mã | Ý nghĩa | Ví dụ |
|---|---|---|
| F{m}.{nn} | Mã chức năng trong Feature List: số module + số thứ tự; đã cấp không đánh lại | F1.01: chức năng đầu tiên của module 1 |
| BR-xx | Quy tắc nghiệp vụ (Business Rule) | BR-01: Mật khẩu tối thiểu 8 ký tự |
| MSG-xx | Thông báo hiển thị trên app: 01–09 lỗi, 10–19 thành công, 20–29 thông tin | MSG-10: "Đã lưu thành công" |
| Q-xx | Câu hỏi mở — điều chưa biết, chưa chốt; trả lời xong thường thành DEC hoặc BR | Q-01: Có cần đăng nhập bằng Google không? |
| DEC-xx | Quyết định đã chốt, kèm lý do và phương án đã bỏ | DEC-01: Xoá là xoá hẳn, có hỏi xác nhận |
