---
name: diagram-userflow
description: Phân tích một feature thành user flow (Mermaid) — các màn hình, chuyển màn phủ nhánh chính / lỗi / ngoại lệ, chia sẵn thành các flow cho wireframe. Ghi vào `docs/{feature}/diagrams/{feature}-userflow.md` + HTML. Chạy trước `/wireframe`. Dùng `/diagram-userflow <feature>`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature>"
---

# /diagram-userflow — User flow (Mermaid)

Nguồn chia flow **duy nhất** cho `/wireframe`: feature có những màn hình nào, màn nào dẫn sang màn nào, và gom thành những flow nào. Chưa có user flow thì chưa vẽ wireframe.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Đầu vào

- Luồng, thông báo, ngoại lệ trong `docs/{feature}/discovery/{feature}-discovery.md`
- `docs/{feature}/diagrams/{feature}-flows.md` (nếu có — dùng lại nhánh đã vẽ)
- `docs/_product/feature-list.md` (mã `F`), `glossary`
- `{feature}-userflow.md` đã có (chế độ cập nhật)

## Đầu ra

`docs/{feature}/diagrams/{feature}-userflow.md` + `.en.md` + `.html` + `.en.html`, gồm các mục:

1. **User flow tổng** — sơ đồ Mermaid
2. **Danh sách màn hình** — `SCR-xx`, tên, mục đích 1 câu, chức năng `F`
3. **Danh sách flow** — tên flow, các màn hình theo thứ tự
4. **Bảng chuyển màn** — Từ `SCR` → Đến `SCR` · Hành động · Điều kiện; **mỗi mũi tên trên sơ đồ = 1 dòng**
5. **Câu hỏi mở**

Mã `SCR-xx` cấp ở đây; `/wireframe` dùng lại, không đánh lại.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Hướng | `flowchart TD` | |
| Nút màn hình | `S01["SCR-01 Danh sách đơn hàng"]` | Nút không mã màn hình |
| Nút không phải màn hình | Thông báo nổi / hộp xác nhận: `D1{{"Xác nhận xoá?"}}` | Vẽ như một màn hình đầy đủ |
| Mũi tên | Ghi hành động: `S01 -->|"Bấm +"| S02` | Mũi tên trần |
| Đủ 3 loại nhánh | Chính · lỗi (`MSG-01…09`) · ngoại lệ (mất mạng, dịch vụ ngoài không trả lời, danh sách rỗng) | Chỉ vẽ nhánh suôn sẻ |
| Gom flow | `subgraph` theo flow khi > 10 màn hình | |

## Các bước

1. Đọc nguồn. Tóm tắt 2–4 dòng điều đã hiểu: mục tiêu, vai trò, luồng chính, nhánh còn nghi ngờ.
2. Gọi lẻ: hỏi điểm chưa rõ (tối đa 5 câu / vòng, từ nghiệp vụ); chưa trả lời → `Q-xx`. Chạy chuỗi: không hỏi, ghi `Q-xx`.
3. Đề xuất danh sách màn hình + cách chia flow → **BA phải chốt cách chia flow** (kể cả khi chạy chuỗi), vì `/wireframe` làm theo đúng cách chia này.
4. Duyệt → ghi VI + EN → kiểm tra (`diagram-correctness.md` mục 4) → báo 4 mức + HTML.
5. Gọi lẻ: BA xem HTML, sửa tối đa 3 lần.

## Tự kiểm nghiệp vụ (mức 4)

- Mỗi mũi tên trên sơ đồ có đúng 1 dòng trong bảng chuyển màn và ngược lại.
- Mọi màn hình thuộc ít nhất 1 flow; mọi chức năng Must / Should của feature có màn hình.
- Mọi `MSG` lỗi và mọi tình huống ngoại lệ trong Discovery Note có nhánh hoặc ghi rõ "không vẽ vì …".
