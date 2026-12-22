---
type: wireframe
feature: {feature}
status: draft
updated: {YYYY-MM-DD}
sources:
  - docs/{feature}/diagrams/{feature}-userflow.md
  - docs/_product/srs/{product}-srs.md
  - docs/_shared/screen-patterns.md
---

# {Tên feature} — Wireframe Flow {n}: {Tên flow}

- **Flow:** {n} — {tên}, theo user flow mục 1.{n}; các màn: {SCR-xx → SCR-yy → …}
- **Chức năng:** {F1.xx, …} · **FR:** {FR-xx, …}
- **Mục lục wireframe:** [{feature}-wireframes.md]({feature}-wireframes.md)

> Sơ đồ: [{feature}-userflow.html](../diagrams/{feature}-userflow.html)

Cách đọc: khung 40 ký tự = màn hình mobile · `(n)` = số phần tử, khớp cột `#` của bảng · `[ Nút ]` · `[____]` ô nhập · `[ … ▾ ]` ô chọn · `(•)` chọn một · `[x]` chọn nhiều · `▒▒` đang tải · `UF n` = dòng n bảng chuyển màn của user flow.

## 1. SCR-xx {Tên màn}

{Mục đích 1 câu}. Vào từ: {màn / hành động}. Chức năng: {F…}, {FR…}.

> Figma: {link frame | chưa vẽ}

```text
┌──────────────────────────────────────┐
│ ← {Tiêu đề}                      (1) │
├──────────────────────────────────────┤
│                                      │
│                                      │
│ [            Lưu            ]    (n) │
└──────────────────────────────────────┘
```

| # | Phần tử | Loại | Bắt buộc | Kiểm tra / giới hạn | Hiển thị / mặc định | Khi bấm / nhập | Lỗi | Mã |
|---|---|---|---|---|---|---|---|---|
| 1 | {…} | {…} | {Có / Không / —} | {… / —} | {…} | {→ SCR-xx (UF n) / …} | {MSG-xx, chỗ hiện / —} | {FR-xx, BR-xx} |

**Trạng thái của màn**

| Trạng thái | Khi nào | Màn hiện gì | MSG |
|---|---|---|---|
| Có dữ liệu | {…} | Như hình trên | — |
| Đang tải | {…} | Theo mẫu P-01 | — |
| Trống | {…} | {theo mẫu P-02 / vẽ riêng bên dưới / không áp dụng vì …} | {MSG-xx} |
| Mất mạng | {…} | Theo mẫu P-04 | MSG-05 |

**Hộp thông báo / xác nhận** {bỏ mục này nếu màn không có}

```text
┌────────────────────────────────┐
│ {câu thông báo đúng từng chữ}  │
│                                │
│   [ Huỷ ]          [ Xoá ]     │
└────────────────────────────────┘
```

| Nút | Kết quả | Mã |
|---|---|---|
| {…} | {…} | {UF n, FR-xx} |

## 2. SCR-yy {Tên màn} {màn đã vẽ ở flow trước: chỉ ghi dòng dưới + phần khác}

Xem [{feature}-flow-{m}.md]({feature}-flow-{m}.md) mục {k}. Khác ở flow này: {…}.

## Câu hỏi mở

- [ ] Q-xx: {…}

## Cần cập nhật tài liệu khác

| Tài liệu | Chỗ | Lệch gì | Sửa bằng |
|---|---|---|---|
| {…} | {…} | {…} | {/skill} |
