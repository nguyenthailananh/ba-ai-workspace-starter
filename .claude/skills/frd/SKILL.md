---
name: frd
description: "[KHUNG — chưa hoàn thiện] Đặc tả chi tiết từng chức năng của một feature: trường trên màn hình, kiểm tra hợp lệ, thông báo, xử lý. Dùng `/frd <feature>`."
user-invocable: true
argument-hint: "<feature>"
---

# /frd — FRD

> **Trạng thái: KHUNG — chưa có nội dung lõi.** Khi được gọi: báo BA rằng skill chưa hoàn thiện, không tự viết tài liệu.

Đặc tả chi tiết từng chức năng của một feature: trường trên màn hình, kiểm tra hợp lệ, thông báo, xử lý.

## Vị trí trong quy trình

`/user-story` → **`/frd`** (+ sơ đồ luồng) → `/test-cases`

## Đầu vào

- `docs/{feature}/userstories/`
- `docs/{feature}/wireframes/`
- `docs/_product/srs/{product}-srs.md`
- BR, MSG trong Discovery Note
- `docs/{feature}/diagrams/{feature}-flows.md`, `{feature}-states.md` (nếu đã có — dùng lại, không vẽ lại)

## Đầu ra

- `docs/{feature}/frd/` + bản `.en`

## Mã định danh sinh ra

— (dùng lại FR, US, SCR, BR, MSG)

## Sơ đồ

FRD là nơi có sơ đồ luồng chi tiết (SRS chỉ có sơ đồ tổng — `.claude/rules/diagram-selection.md` mục 3). Chức năng cần hình riêng → gọi `/diagram-activity`, `/diagram-swimlane`, `/diagram-sequence` hoặc `/diagram-state` (chọn theo `.claude/rules/diagram-selection.md`); trong FRD chỉ trỏ tới mục sơ đồ, không chép lại. Ngoại lệ: activity được nhúng thẳng khi chức năng có ≥ 3 điểm rẽ nhánh.

## Các bước

<!-- TODO: BA viết -->

## Quy tắc riêng

<!-- TODO: BA viết -->

## Khung tài liệu

<!-- TODO: tạo file khung trong thư mục skill này -->
