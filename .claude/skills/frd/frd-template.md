---
type: frd
feature: {feature}
status: draft
updated: {YYYY-MM-DD}
sources:
  - docs/_product/srs/{product}-srs.md
  - docs/{feature}/userstories/{feature}-userstories.md
  - docs/{feature}/diagrams/{feature}-userflow.md
  - docs/_product/diagrams/{product}-erd.md
---

# {Tên feature} — Functional Requirements Document

## 1. Giới thiệu

- **Phạm vi:** {feature gồm những chức năng nào; chức năng module khác đặc tả kèm (nếu có) và lý do}.
- **Không gồm:** bảng phần tử từng màn hình (`/wireframe`), test case (`/test-cases`), FR `[chi tiết hoá sau]`.
- **Nguồn:** SRS mục {x}, user story, user flow, ERD (đường dẫn ở frontmatter).

## 2. Danh sách chức năng

| F | Chức năng | Tác nhân | Kích hoạt | FR | US | SCR | Sơ đồ |
|---|---|---|---|---|---|---|---|
| F{x.yy} | {tên} | {tác nhân} | {kích hoạt} | FR-xx | US-xx | SCR-xx | {loại / —} |

## 3. Đặc tả chức năng

### 3.1 F{x.yy} — {Tên chức năng}

| Mục | Nội dung |
|---|---|
| Mô tả | {1–2 câu} |
| Tác nhân | {…} |
| Kích hoạt | {…} |
| Điều kiện trước | {…} |
| Kết quả khi thành công | {…} |
| Bảo đảm khi thất bại | {…} |

**Luồng chính**

1. {Tác nhân} {hành động} (SCR-xx).
2. App {kiểm tra / lưu / hiện …} (BR-xx).
3. …

**Rẽ nhánh & ngoại lệ**

- **2a. {Điều kiện}:**
  - 2a1. App hiện MSG-xx {ở đâu}.
  - 2a2. Quay về bước {n} / Kết thúc.
- **3a. {Điều kiện}:** …

**Quy tắc:** BR-xx — {tóm tắt 1 dòng}; BR-yy — {…}

**Sơ đồ:** {[Activity — tên mục](../diagrams/{feature}-activity.md#…) · [Sequence — …](../diagrams/{feature}-sequence.md#…) · [State — …](../diagrams/{feature}-state.md#…) | —}

**Truy vết**

| Phần | FR | AC |
|---|---|---|
| Luồng chính | FR-xx | US-xx AC-1 |
| 2a | FR-xx | US-xx AC-3 |

## 4. Dữ liệu

### 4.1 {Nhóm thông tin — theo ERD, vd Giao dịch}

| Trường | Ý nghĩa | Bắt buộc | Giới hạn / định dạng | Mặc định | Nguồn |
|---|---|---|---|---|---|
| {tên} | {…} | Có / Không | {…} | {… / —} | BR-xx, FR-xx |

## 5. Thông báo

| Mã | Câu hiển thị (nguyên văn SRS) | Cách hiện | Chức năng · bước |
|---|---|---|---|
| MSG-xx | "{…}" | Tại ô / Thông báo nổi / Hộp xác nhận / Thông báo đẩy / Màn trống | F{x.yy} bước {n} |

## 6. Ma trận truy vết

| FR | Chức năng · phần | US · AC | SCR | Ghi chú |
|---|---|---|---|---|
| FR-xx | F{x.yy} luồng chính, 2a | US-xx AC-1, AC-3 | SCR-xx | |
| FR-yy | — | — | — | `[chi tiết hoá sau]` |

## 7. Câu hỏi mở

| Mã | Câu hỏi | Chức năng bị ảnh hưởng | Ai trả lời |
|---|---|---|---|
| Q-xx | {…} | F{x.yy} | BA / PO |

**Cần cập nhật SRS** (BA chốt khi viết FRD, cập nhật ở lần chạy `/srs` sau): {Không có | bảng # · Nội dung · Chức năng}
