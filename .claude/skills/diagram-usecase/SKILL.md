---
name: diagram-usecase
description: Vẽ sơ đồ use case theo chuẩn UML 2.5 (PlantUML) — vai trò hình người, ranh giới hệ thống, ai làm được việc gì với sản phẩm, gom theo module, quan hệ include / extend đúng hướng. Ghi vào `docs/_product/diagrams/{product}-usecase.md` + HTML. Dùng `/diagram-usecase`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "[module, tuỳ chọn]"
---

# /diagram-usecase — Use case (UML 2.5, PlantUML)

Một hình cho thấy **phạm vi theo vai trò**: mỗi vai trò làm được những việc gì, việc nào luôn kéo theo việc nào. Chỉ là sơ đồ — mô tả chi tiết từng use case (bằng chữ) thuộc SRS / FRD.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| Nhìn tổng phạm vi sản phẩm hoặc một module có ≥ 3 việc | 1 vai trò + 1–2 việc → 1 câu mô tả |
| | Chi tiết các bước của 1 việc → `/diagram-activity` / `/diagram-sequence` |

## Đầu vào

`docs/_product/feature-list.md` (chức năng Must / Should / Could, mã `F`), `product-scope.md`, `project-profile.md` (vai trò), `glossary`; file use case đã có.

## Đầu ra

`docs/_product/diagrams/{product}-usecase.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-usecase`, tiêu đề `# {Tên sản phẩm} — Use case`. Sơ đồ lớn → mỗi nhóm chức năng 1 mục (≤ 8 use case / mục). Dưới sơ đồ: bảng vai trò và bảng quan hệ include / extend kèm lý do.

## Quy tắc riêng — ĐÚNG / SAI

Ký hiệu UML 2.5: vai trò (actor) = **hình người que**, nằm ngoài ranh giới; use case = hình elip; ranh giới hệ thống = khung chữ nhật có tên; vai trò ↔ use case = đường thẳng **không mũi tên**; include / extend = nét đứt mũi tên hở có nhãn «include» / «extend»; vai trò không phải người (dịch vụ ngoài) được ghi `<<system>>` dưới tên.

Cách viết đúng ngược với thói quen vẽ mũi tên ở các sơ đồ khác — soi kỹ:

| | ĐÚNG | SAI |
|---|---|---|
| Khung | `@startuml` … `@enduml`, `left to right direction` (script bắt thiếu khung) | |
| Vai trò ↔ việc | Đường thẳng **không mũi tên**: `U -- UC01` (script cảnh báo mũi tên) | `U --> UC01` |
| Vai trò | Hình người que mặc định: `actor "Người dùng" as U`; dịch vụ ngoài: `actor "Dịch vụ AI" as AI <<system>>` | `skinparam actorStyle awesome` / `hollow` — không phải ký hiệu UML (script cảnh báo) |
| Include | Nét đứt từ việc gốc tới việc luôn kéo theo: `UC01 ..> UC05 : <<include>>` (script bắt nếu không phải `..>`) | `UC01 --> UC05 : <<include>>` |
| Extend | Nét đứt từ việc **tuỳ chọn** tới việc gốc: `UC07 ..> UC01 : <<extend>>` | Ngược hướng |
| Nét đứt | Luôn ghi `<<include>>` / `<<extend>>` (script cảnh báo) | `..>` không nhãn |
| Tên việc | Động từ + đối tượng, kèm mã: `usecase "F1.01 Đặt hàng" as UC01` | Danh từ chung chung |
| Ranh giới | `rectangle "{Tên sản phẩm}" { … }`; vai trò nằm ngoài | Vai trò trong ranh giới |
| Won't | Không vẽ chức năng mức Won't | |
| Kích thước | Mỗi mục **≤ 8 use case, ≤ 3 vai trò**; sản phẩm lớn → mỗi nhóm chức năng 1 mục (script cảnh báo) | Dồn cả sản phẩm vào 1 hình — 14 đường từ 1 vai trò, chéo nhau không đọc được |
| Một khung / mục | 1 khung ranh giới mỗi mục: `rectangle "{Tên sản phẩm} — Đơn hàng" { … }` (script cảnh báo khung lồng) | Khung sản phẩm lồng 4 khung module |
| Vị trí vai trò | Vai trò chính khai báo đầu, nối `U -- UC01` (bên trái); vai trò phụ (dịch vụ ngoài) khai báo cuối, nối `UC01 -- AI` (bên phải) | Dịch vụ ngoài nối từ trái → đường cắt ngang hình |
| Use case dùng chung | Lặp lại ở mỗi mục cần nó, giữ nguyên mã và tên (vd một use case dùng chung có ở 2 mục khác nhau); ghi "(xem mục n)" trong bảng | Kéo đường nối sang mục khác |
| Kiểu dáng | Thêm đầu khối: `skinparam shadowing false`, `skinparam ArrowColor #555555`, `skinparam usecase { BackgroundColor #EEF2FF BorderColor #6366F1 }` — chỉ đổi màu, **không** đổi hình ký hiệu | Đổi hình vai trò (`actorStyle`) cho "đẹp" |
| Generalization (tuỳ chọn) | Vai trò / use case con kế thừa: `UC0102 <|-- UC0103` (mũi tên tam giác rỗng) — chỉ khi BA cần | Dùng extend thay cho kế thừa |

Vẽ ra được **chưa** chắc đọc được: sau khi ghi, mở HTML xem đường nối có chéo / đè chữ không; có thì tách mục hoặc đổi thứ tự khai báo trước khi báo xong.

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê vai trò + việc + quan hệ → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mọi chức năng Must / Should trong `feature-list` có use case; mã `F` khớp.
- Mỗi use case nối với ít nhất 1 vai trò (trực tiếp hoặc qua include / extend).
- Include dùng cho việc **luôn** xảy ra; extend cho việc **tuỳ chọn** — lý do ghi trong bảng quan hệ.
