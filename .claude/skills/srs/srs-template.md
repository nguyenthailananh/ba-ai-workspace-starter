---
type: srs
feature: _product
status: draft
updated: {YYYY-MM-DD}
sources:
  - docs/_product/project-profile.md
  - docs/_product/product-scope.md
  - docs/_product/feature-list.md
  - docs/{feature}/discovery/{feature}-discovery.md
---

# {Tên sản phẩm} — Software Requirements Specification

## 1. Giới thiệu

### 1.1 Mục đích tài liệu

{Tài liệu này đặc tả yêu cầu gì, cho ai đọc (BA, dev, QA, …), dùng để làm gì.}

### 1.2 Phạm vi sản phẩm

{2–3 câu: sản phẩm làm gì, cho ai. Trong phạm vi / ngoài phạm vi — trỏ `product-scope.md`.}

### 1.3 Mức chi tiết theo module

| Module | Mã | Mức | Nguồn chính |
|---|---|---|---|
| {Module} | F1 | Chi tiết / Tổng quan `[chi tiết hoá sau]` | {Discovery Note / Feature List} |

### 1.4 Thuật ngữ

Xem [glossary.md](../../_shared/glossary.md). Thuật ngữ riêng của SRS: {…}

### 1.5 Tài liệu tham chiếu

| Tài liệu | Đường dẫn | Dùng cho |
|---|---|---|
| {Project Profile} | {../project-profile.md} | {Người dùng, ràng buộc chung} |

## 2. Mô tả tổng quan

### 2.1 Bối cảnh sản phẩm

{Sản phẩm đứng giữa ai và dịch vụ ngoài nào.}

**Bối cảnh và luồng module** (nguồn: [{product}-context.md](../diagrams/{product}-context.md))

```
{Bản ASCII tóm tắt sơ đồ bối cảnh + luồng module — xem SKILL.md "Nhúng bản ASCII + link HTML". Chưa có sơ đồ → xoá khối, ghi "chưa có".}
```

> Xem chi tiết: [{product}-context.html](../diagrams/{product}-context.html)

**Quy trình nghiệp vụ tổng** (nguồn: [{product}-process.md](../diagrams/{product}-process.md))

```
{Bản ASCII tóm tắt từng quy trình BPMN: "Vai trò : bước → bước".}
```

> Xem chi tiết: [{product}-process.html](../diagrams/{product}-process.html)

### 2.2 Tác nhân

| Tác nhân | Loại (người / hệ thống / dịch vụ ngoài) | Mục tiêu | Trong phạm vi? |
|---|---|---|---|
| {Người dùng} | người | {…} | Có |

### 2.3 Ràng buộc

| Ràng buộc | Nguồn |
|---|---|
| {…} | {DEC-xx / BR-xx / project-profile mục 6} |

### 2.4 Giả định & phụ thuộc

| Loại | Nội dung | Nếu sai thì ảnh hưởng |
|---|---|---|
| Giả định | {… (**giả định**)} | {FR / NFR nào phải xem lại} |
| Phụ thuộc | {dịch vụ / việc do bên khác làm} | {chức năng nào bị chặn} |

## 3. Yêu cầu chức năng

**Ai làm được việc gì (cả sản phẩm)** (nguồn: [{product}-usecase.md](../diagrams/{product}-usecase.md))

```
{Bản ASCII tóm tắt use case: 1 hộp ranh giới, việc gom theo nhóm, vai trò bên trái, dịch vụ ngoài bên phải.}
```

> Xem chi tiết: [{product}-usecase.html](../diagrams/{product}-usecase.html)

Luồng chi tiết, trạng thái và lần gọi dịch vụ ngoài của từng chức năng thuộc FRD, không đưa vào SRS.

### 3.1 F1 {Module} — {Chi tiết | Tổng quan}

#### Yêu cầu

| Mã | Yêu cầu | Chức năng | Ưu tiên | Cách kiểm | Nguồn |
|---|---|---|---|---|---|
| FR-01 | Khi {…}, hệ thống phải {…}. | F1.01 | Must | Kiểm thử / Demo / Xem xét / Phân tích | Discovery 5.1, BR-02 |

#### Quy tắc nghiệp vụ áp dụng

| Mã | Quy tắc (tóm tắt) | Áp dụng cho | Nguồn |
|---|---|---|---|
| BR-02 | {…} | FR-01, FR-03 | Discovery mục 6 |

#### Lỗi & ngoại lệ

| # | Tình huống | Điều kiện | Hệ thống xử lý | Thông báo | FR |
|---|---|---|---|---|---|
| 1 | {Số tiền không hợp lệ} | {…} | {Giữ form, báo lỗi tại ô} | MSG-01 | FR-01 |

### 3.2 F2 {Module} — Tổng quan `[chi tiết hoá sau]`

| Mã | Yêu cầu (mức cao) | Chức năng | Ưu tiên | Cách kiểm | Nguồn |
|---|---|---|---|---|---|
| FR-xx | Hệ thống phải {…}. | F2.01 | Must | {…} | Feature List |

## 4. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu (kết quả đo được) | Cách kiểm | Ưu tiên | Nguồn |
|---|---|---|---|---|---|
| NFR-01 | Hiệu năng | {Người dùng thấy … trong ≤ N giây} | {…} | Must | {DEC / Discovery / `[CẦN LÀM RÕ: …]`} |

Nhóm dùng: Hiệu năng · Khả dụng · Bảo mật & riêng tư · Dữ liệu (lưu giữ, sao lưu) · Dễ dùng · Tương thích (thiết bị, phiên bản hệ điều hành).

## 5. Yêu cầu dữ liệu

| Nhóm thông tin | Thông tin chính | Quy tắc | Module |
|---|---|---|---|
| {Nhóm thông tin, vd Đơn hàng} | {thông tin chính, vd mã, ngày, tổng tiền, trạng thái} | {BR-xx} | F1 |

**Sơ đồ dữ liệu cả sản phẩm** (nguồn: [{product}-erd.md](../diagrams/{product}-erd.md)) · {chưa có}

```
{Bản ASCII tóm tắt ERD: cây quan hệ từ nhóm gốc, "├─1:n─ NHOM (nhãn)".}
```

> Xem chi tiết: [{product}-erd.html](../diagrams/{product}-erd.html)

## 6. Dịch vụ bên ngoài

| Dịch vụ | Mục đích | Thông tin gửi đi | Khi không trả lời / lỗi | FR |
|---|---|---|---|---|
| {Dịch vụ ngoài} | {…} | {thông tin gửi đi, vd không gửi dữ liệu cá nhân} | {…, MSG-xx} | FR-xx |

## 7. Thông báo

| Mã | Câu hiển thị (nguyên văn) | Khi nào | FR |
|---|---|---|---|
| MSG-01 | "{…}" | {…} | FR-01 |

## 8. Tiêu chí thành công

| # | Kết quả nghiệp vụ | Đo bằng | Mốc đạt | Nguồn |
|---|---|---|---|---|
| 1 | {…} | {…} | {…} | {Discovery mục 11} |

## 9. Ma trận truy vết

| Chức năng | FR | BR | MSG |
|---|---|---|---|
| F1.01 | FR-01, FR-02 | BR-02, BR-03 | MSG-01, MSG-10 |

## 10. Câu hỏi mở

Danh sách đầy đủ câu hỏi của dự án: [project-profile.md](../project-profile.md), mục 9.

- [ ] Q-xx: … (ảnh hưởng: FR-xx)
