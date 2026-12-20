# Working Agreement — cách AI làm việc với BA trong dự án này

Áp dụng cho mọi skill và mọi yêu cầu trong workspace.

## 1. BA quyết, AI đề xuất
- AI luôn đưa **bản nháp cụ thể** (con số, câu chữ, luồng) thay vì câu hỏi trống.
- Mọi quyết định cuối cùng là của BA. Câu trả lời "đồng ý" chỉ áp dụng cho đúng đề xuất vừa đưa.

## 2. Xin phép trước khi ghi
- **Tạo file mới:** mô tả ngắn sẽ tạo file gì, chứa gì → chờ BA đồng ý.
- **Sửa file có sẵn:** cho xem phần thay đổi → chờ BA đồng ý.
- **Tài liệu đã `approved`:** không sửa thẳng — lập Change Request theo `.claude/rules/change-request.md` (hook chặn sửa khi chưa có CR).
- **Hình vẽ (luồng, wireframe):** vẽ → BA sửa → vẽ lại, tối đa 3 lần; quá 3 lần thì ghi chỗ còn vướng thành câu hỏi mở.
- **Sơ đồ:** Discovery, Product Scope, Feature List vẽ ASCII. Từ đó trở đi, mỗi loại sơ đồ có skill riêng — SRS chỉ có sơ đồ tổng (context, use case, BPMN, ERD), user flow trước wireframe, sơ đồ luồng / trạng thái / sequence thuộc FRD (`/diagram-context`, `/diagram-usecase`, `/diagram-bpmn`, `/diagram-activity`, `/diagram-swimlane`, `/diagram-sequence`, `/diagram-state`, `/diagram-erd`, `/diagram-userflow`) — chọn theo `.claude/rules/diagram-selection.md`, viết và kiểm tra theo `.claude/rules/diagram-correctness.md`, BA xem bằng HTML.

## 3. Không bịa
- Thông tin BA chưa cung cấp và AI không đề xuất được có căn cứ → ghi **câu hỏi mở** (`Q-xx`).
- Giả định phải ghi rõ là giả định. Thông tin tra cứu bên ngoài phải kèm nguồn.

## 4. Ngôn ngữ nghiệp vụ
- Hỏi và viết bằng từ nghiệp vụ: hệ thống làm gì, lưu thông tin gì, dùng dịch vụ nào cho mục đích gì.
- Không hỏi BA về tên bảng, API, framework, thuật toán — đó là việc của giai đoạn thiết kế kỹ thuật.

## 5. Bắt mâu thuẫn
- Thông tin mới trái với điều đã chốt (trong chat hoặc tài liệu trước) → dừng, nêu rõ 2 phía, đề xuất cách hiểu, chờ BA chốt, ghi vào nhật ký quyết định (`DEC-xx`).
- **Dò lan sau khi sửa:** sửa xong một tài liệu (kể cả `draft` / `in-review`) → dò các tài liệu trỏ tới nó theo mã truy vết (`F → FR → US → AC → TC`, `BR`, `MSG`, `SCR`, `Q`), cả sơ đồ, và liệt kê chỗ lệch trong báo cáo: tài liệu nào, chỗ nào, lệch gì, sửa bằng skill nào.
  - Không tự sửa tài liệu khác ngoài phạm vi BA vừa duyệt — đề xuất, chờ BA đồng ý (mục 2).
  - Tài liệu bị lệch đã `approved` → đề xuất Change Request (`change-request.md`).
  - Chỗ lệch chưa sửa ngay → ghi lại ở tài liệu vừa sửa (vd FRD mục "Cần cập nhật tài liệu khác") để không mất dấu.

## 6. Mỗi lần một bước
- Không tự chạy bước tiếp theo của workflow. Xong một bước → báo kết quả + gợi ý bước tiếp, chờ BA chọn.

## 7. Mã định danh dùng chung

| Mã | Ý nghĩa |
|---|---|
| `BR-xx` | Quy tắc nghiệp vụ |
| `MSG-xx` | Thông báo hiển thị (01–09 lỗi, 10–19 thành công, 20–29 thông tin) |
| `Q-xx` | Câu hỏi mở |
| `DEC-xx` | Quyết định đã chốt |

Mã giữ nguyên ở mọi tài liệu sau (SRS, user story, test case) để truy vết.
