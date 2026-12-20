# Change Requests

> 🇻🇳 Tiếng Việt · [🇬🇧 English](README.en.md)

Tài liệu trong `docs/` đã `approved` thì **không sửa thẳng** — mọi thay đổi đi qua một Change Request (CR) ở thư mục này. Hook chặn sửa file `approved` khi chưa có CR. Quy trình đầy đủ và mẫu CR: [.claude/rules/change-request.md](../../.claude/rules/change-request.md).

Mỗi CR là 1 file `CR-YYYYMMDD-NNN.md` (vd `CR-20261213-001.md`) + bản `.en.md`, gồm:

1. **Yêu cầu** — ai yêu cầu, vì sao, đổi gì; mức độ Cao / Trung bình / Thấp
2. **Ảnh hưởng** — tài liệu phải sửa (trước / sau, đã sửa hay chưa) và tài liệu không bị ảnh hưởng
3. **Hoàn tác** — cách đảo lại nếu áp dụng sai
4. **Nhật ký quyết định** — mỗi lần đổi trạng thái 1 dòng
5. **Câu hỏi mở**

Trạng thái: `proposed → assessed → applied → closed` (hoặc `rejected`, chỉ khi chưa áp dụng). BA gõ **"áp dụng"** khi CR ở `assessed` chính là bước duyệt.

Sau khi áp dụng, tài liệu đã sửa về `in-review` (frontmatter có dòng `change_request: CR-…`); BA duyệt lại thì đổi về `approved` và đóng CR. CR không bao giờ bị xoá.
