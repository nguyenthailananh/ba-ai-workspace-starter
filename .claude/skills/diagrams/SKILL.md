---
name: diagrams
description: "[KHUNG — chưa hoàn thiện] Vẽ các sơ đồ nghiệp vụ (context, use case, business flow, BPMN, state) bằng Mermaid. Dùng `/diagrams [loại sơ đồ] [feature]`."
user-invocable: true
argument-hint: "[loại sơ đồ] [feature]"
---

# /diagrams — Diagrams

> **Trạng thái: KHUNG — chưa có nội dung lõi.** Khi được gọi: báo BA rằng skill chưa hoàn thiện, không tự viết tài liệu.

Vẽ các sơ đồ nghiệp vụ (context, use case, business flow, BPMN, state) bằng Mermaid.

## Vị trí trong quy trình

`/feature-list` → **`/diagrams`** → `/srs`

## Đầu vào

- `docs/_product/product-scope.md`
- `docs/_product/feature-list.md`
- Luồng trong `docs/*/discovery/*-discovery.md`

## Đầu ra

- `docs/_product/diagrams/` — sơ đồ cấp sản phẩm (context, use case)
- `docs/{feature}/diagrams/` — sơ đồ từng feature (business flow, BPMN, state)
- Mỗi file kèm `.en.md`

## Mã định danh sinh ra

— (dùng lại mã F, BR, MSG)

## Các bước

<!-- TODO: BA viết -->

## Quy tắc riêng

<!-- TODO: BA viết -->

## Khung tài liệu

<!-- TODO: tạo file khung trong thư mục skill này -->
