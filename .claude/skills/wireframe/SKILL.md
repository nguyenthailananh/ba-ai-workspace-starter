---
name: wireframe
description: "[KHUNG — chưa hoàn thiện] Vẽ wireframe từng màn hình cho một feature, theo danh sách màn hình và các flow đã chốt ở `/diagram-userflow`. Dùng `/wireframe <feature>`."
user-invocable: true
argument-hint: "<feature>"
---

# /wireframe — Wireframe

> **Trạng thái: KHUNG — chưa có nội dung lõi.** Khi được gọi: báo BA rằng skill chưa hoàn thiện, không tự viết tài liệu.

Vẽ wireframe từng màn hình cho một feature, theo danh sách màn hình và các flow đã chốt ở `/diagram-userflow`.

## Vị trí trong quy trình

`/srs` → **`/wireframe`** → `/user-story`

## Đầu vào

- `docs/_product/srs/{product}-srs.md` (FR, MSG, trường dữ liệu)
- `docs/{feature}/diagrams/{feature}-userflow.md` (màn hình, flow, chuyển màn — bắt buộc)
- Luồng trong Discovery Note và `docs/{feature}/diagrams/`

## Đầu ra

- `docs/{feature}/wireframes/` + bản `.en`
- Bảng phần tử từng màn hình (ô, nút, bắt buộc, kiểm tra, trạng thái hiển thị, điều hướng, lỗi `MSG`) — thuộc skill này, `/frd` không viết (BA chốt 2026-12-20)

## Mã định danh sinh ra

`SCR-xx` (màn hình)

## Sơ đồ

Cần `docs/{feature}/diagrams/{feature}-userflow.md` từ `/diagram-userflow` trước — chưa có thì dừng, gợi ý chạy `/diagram-userflow {feature}`. Wireframe tạo đúng 1 file cho mỗi flow trong user flow và dùng lại mã `SCR-xx` đã cấp ở đó.

## Các bước

<!-- TODO: BA viết -->

## Quy tắc riêng

<!-- TODO: BA viết -->

## Khung tài liệu

<!-- TODO: tạo file khung trong thư mục skill này -->
