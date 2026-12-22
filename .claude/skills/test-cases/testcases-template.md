# Khung tài liệu — /test-cases

Hai loại file. Bản EN: cùng cấu trúc, thêm `lang: en` và `source: {file bản VI}` ở frontmatter (xem SKILL.md mục "Bản EN").

---

## A. File tổng — `{feature}-testcases.md`

````markdown
---
type: testcases-index
feature: {feature}
status: draft
updated: {YYYY-MM-DD}
sources:
  - docs/{feature}/frd/{feature}-frd.md
  - docs/{feature}/userstories/{feature}-userstories.md
  - docs/_product/srs/{product}-srs.md
---

# {Tên feature} — Test Cases

> Xem dạng bảng để review: [{feature}-testcases.html]({feature}-testcases.html) — sinh bằng `node _scripts/render-testcases.js docs/{feature}/test/testcases`.
> Nguồn: FRD cập nhật {ngày} · user story cập nhật {ngày}.

**Điều kiện chung cho mọi TC:** {đã đăng nhập (Q-01 nếu chưa chốt), có mạng, … — chỉ ghi điều chung, điều riêng ở từng TC}.

## 1. Tổng quan

| F | Chức năng | File | TC | Chính | Lỗi | Biên | Trạng thái | Phi chức năng | Cao / TB / Thấp | Tay / Tự động được | Chưa sẵn sàng |
|---|---|---|---|---|---|---|---|---|---|---|---|
| F{x.yy} | {tên} | [{feature}-testcases-f{x}-{yy}.md]({feature}-testcases-f{x}-{yy}.md) | {n} | | | | | | {a} / {b} / {c} | {m} / {k} | {0 \| TC-xxx} |
| | **Tổng** | | | | | | | | | | |

## 2. Ma trận phủ

### 2.1 FR → US AC → TC

| FR | US AC | TC | Ghi chú |
|---|---|---|---|
| FR-xx | US-xx AC-n | TC-xxx, TC-xxx | {dùng chung / Q chặn / `[chi tiết hoá sau]`} |

### 2.2 Nhánh FRD, dòng lỗi SRS, thông báo → TC

| Nguồn | Mục | TC |
|---|---|---|
| FRD | F{x.yy} bước {n}{a} | TC-xxx |
| SRS dòng lỗi | {n} | TC-xxx |
| MSG | MSG-xx | TC-xxx |

## 3. Cần bổ sung

> Một chỗ để BA xem mọi chỗ thiếu. Dấu "Cần BA cấp" vẫn nằm trong TC; cấp xong → `/test-cases {feature}` (chế độ Bổ sung).

| TC | Mục / bước | Loại thiếu | Thiếu gì | Cấp vào đâu |
|---|---|---|---|---|
| TC-xxx | Điều kiện trước | {dữ liệu \| con số \| câu thông báo \| trạng thái} | {…} | {SRS BR-xx / FRD mục 4 / dữ liệu test} |

(Không còn gì → ghi "Không có".)

## 4. Câu hỏi mở

| Mã | Câu hỏi | TC bị ảnh hưởng | Ai trả lời |
|---|---|---|---|
| Q-xx | {…} | TC-xxx | BA |
````

---

## B. File chức năng — `{feature}-testcases-f{x}-{yy}.md`

````markdown
---
type: testcases
feature: {feature}
status: draft
updated: {YYYY-MM-DD}
sources:
  - docs/{feature}/frd/{feature}-frd.md
  - docs/{feature}/userstories/{feature}-userstories.md
---

# F{x.yy} — {Tên chức năng} — Test Cases

> Thuộc [{feature}-testcases.md]({feature}-testcases.md). FRD: [F{x.yy}](../../frd/{feature}-frd.md#{neo-muc}).

## 1. {Nhóm — vd Luồng chính}

#### TC-xxx — {Tiêu đề: ý định + điều kiện}

| Mục | Nội dung |
|---|---|
| Mục đích | {kiểm điều gì, rủi ro nào} |
| Loại | {Chính \| Lỗi \| Biên \| Trạng thái \| Phi chức năng} |
| Ưu tiên | {Cao \| Trung bình \| Thấp} |
| Cách chạy | {Tay \| Tự động được} |
| Điều kiện trước | {— \| {trạng thái} (tạo: …; nguồn: …) \| Cần BA cấp: …} |
| Truy vết | F{x.yy} bước {n} · US-xx AC-n · FR-xx · BR-xx · MSG-xx · SCR-xx |
| Sẵn sàng | {Có \| Chưa — {thiếu gì}} |

| Bước | Thao tác | Dữ liệu | Kết quả mong đợi |
|---|---|---|---|
| 1 | {Bấm "…" ở SCR-xx} | {giá trị thật \| —} | {quan sát được} |
| 2 | … | … | {Hiện MSG-xx "{câu nguyên văn}"; …} |

## 2. {Nhóm — vd Lỗi và ngoại lệ}

…

## 3. {Nhóm — vd Giá trị biên}

…
````

Nhóm gợi ý theo thứ tự: Luồng chính · Lỗi và ngoại lệ · Giá trị biên · Trạng thái · Phi chức năng. Nhóm không có TC → bỏ.
