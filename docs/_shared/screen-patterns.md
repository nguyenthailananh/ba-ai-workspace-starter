---
type: screen-patterns
feature: _shared
status: draft
updated: 2026-12-23
sources: []
---

# Screen patterns — Trạng thái màn hình dùng chung

Trạng thái lặp lại ở nhiều màn hình. Wireframe (`/wireframe`) ghi "theo mẫu P-xx" thay vì vẽ lại; màn nào khác mẫu thì vẽ riêng và nói lý do. Câu thông báo lấy đúng từ SRS mục "Thông báo".

Bản mẫu: cột **MSG** và **Căn cứ** để trống — `/wireframe` điền theo SRS của dự án ở lần chạy đầu (qua BA duyệt). Cách hiện chưa có căn cứ thì ghi **giả định** và thêm câu hỏi mở.

## 1. Danh sách mẫu

| Mã | Trạng thái | Khi nào | Màn hiện gì | MSG | Căn cứ |
|---|---|---|---|---|---|
| P-01 | Đang tải | Mở màn, lọc, tìm — đang chờ dữ liệu | Chỗ giữ xám đúng bố cục nội dung; nút vẫn hiện nhưng chưa bấm được | — | |
| P-02 | Danh sách trống | Chưa có mục nào để hiện | Câu thông báo ở giữa vùng danh sách + nút thêm mục đầu tiên | | |
| P-03 | Không có kết quả | Lọc hoặc tìm không ra mục nào | Câu thông báo ở giữa vùng danh sách; điều kiện lọc / ô tìm vẫn giữ để người dùng đổi | | |
| P-04 | Mất mạng khi mở | Mở màn, lọc, tìm khi không có mạng | Câu thông báo ở giữa + nút "Thử lại" | | |
| P-05 | Mất mạng khi lưu | Lưu / sửa / xoá khi không có mạng | Không thực hiện; giữ nguyên dữ liệu trên form; hiện câu thông báo | | |
| P-06 | Lỗi ô nhập | Bấm Lưu khi ô trống / sai giới hạn | Câu thông báo ngay dưới ô lỗi; giữ nguyên form | | |
| P-07 | Thành công | Lưu / sửa / xoá xong | Câu thông báo ngắn ở cuối màn, tự ẩn | | |
| P-08 | Hộp xác nhận | Việc không hoàn tác được (xoá) hoặc cần chọn thêm | Hộp hiện đè giữa màn, nền phía sau mờ; nút huỷ bên trái, nút làm việc bên phải | | |

## 2. Hình mẫu

### P-04 Mất mạng khi mở

```text
┌──────────────────────────────────────┐
│ {Tên màn}                            │
├──────────────────────────────────────┤
│                                      │
│   {Câu thông báo mất mạng} (MSG-xx)  │
│            [ Thử lại ]               │
│                                      │
└──────────────────────────────────────┘
```

### P-08 Hộp xác nhận

```text
┌────────────────────────────────┐
│ {Câu hỏi xác nhận}  (MSG-xx)   │
│                                │
│   [ Huỷ ]          [ Xoá ]     │
└────────────────────────────────┘
```

## 3. Câu hỏi mở

- [ ] Cách hiện thông báo thành công và vị trí nút trong hộp xác nhận là giả định của bản mẫu — BA xác nhận khi duyệt wireframe đầu tiên.
