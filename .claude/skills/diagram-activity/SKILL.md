---
name: diagram-activity
description: Vẽ sơ đồ activity (Mermaid flowchart) cho quy trình nghiệp vụ 1–2 vai trò có rẽ nhánh / lặp — phủ đủ nhánh chính, nhánh lỗi, nhánh ngoại lệ. Ghi vào `docs/{feature}/diagrams/{feature}-flows.md` + HTML. Dùng `/diagram-activity <feature> [tên luồng]`; skill khác (vd `/frd`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [tên luồng]"
---

# /diagram-activity — Activity (Mermaid)

Biến luồng nghiệp vụ dạng bước đánh số thành sơ đồ có rẽ nhánh rõ ràng. GitHub hiển thị thẳng trong file `.md`.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| 1–2 vai trò (Người dùng ↔ App), có ≥ 1 điểm rẽ nhánh hoặc vòng lặp | ≥ 3 vai trò hoặc chuyển qua lại nhiều → `/diagram-swimlane` |
| | Quan trọng là thứ tự theo thời gian với dịch vụ ngoài → `/diagram-sequence` |
| | Luồng thẳng ≤ 5 bước → giữ danh sách bước, không vẽ |

## Đầu vào

- Mục "Luồng nghiệp vụ", "Quy tắc", "Thông báo", "Ngoại lệ" trong `docs/{feature}/discovery/{feature}-discovery.md`
- `docs/_product/feature-list.md` (mã `F`), `docs/_shared/glossary.md`
- `docs/{feature}/diagrams/{feature}-flows.md` (nếu đã có → thêm / sửa mục)

## Đầu ra

`docs/{feature}/diagrams/{feature}-flows.md` + `.en.md` + `.html` + `.en.html` — mỗi luồng 1 mục, theo cấu trúc ở `diagram-correctness.md` mục 1. File này dùng chung với `/diagram-swimlane` và `/diagram-sequence`.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Hướng | `flowchart TD` | `graph` không hướng, trộn TD / LR trong một luồng |
| Bắt đầu / kết thúc | Chuẩn UML: chấm đen `BD@{ shape: sm-circ }` + `style BD fill:#222,stroke:#222` → bước đầu; mỗi điểm cuối → vòng tròn `KT@{ shape: fr-circ }` (1 nút `KT` dùng chung). Bước đầu / cuối có thể là ô bo tròn `S(["Bấm +"])` để ghi chữ. Dưới hình 1 dòng "Ký hiệu: chấm đen ● = bắt đầu; vòng tròn ◉ = kết thúc" (script cảnh báo nếu thiếu ● / ◉) | Chỉ có ô bo tròn — trông như bước thường, không rõ đâu là đầu / cuối |
| Quyết định | `C{"Số tiền hợp lệ?"}` có **≥ 2 nhánh ra** (script bắt) | Nút quyết định chỉ 1 nhánh |
| Nhãn nhánh | Mọi nhánh ra từ quyết định có nhãn `-->|"Có"|` / `-->|"Không"|` (script bắt) | Nhánh không nhãn |
| Nhánh lỗi | Đi tới nút có mã: `ER["Báo lỗi MSG-01"]`, rồi quay lại bước sửa hoặc kết thúc | Bỏ nhánh lỗi cho gọn |
| Nút | Mọi nút nối vào luồng (script cảnh báo) | Nút đứng riêng |
| Gom nhóm | `subgraph` chỉ để gom bước theo màn hình khi > 12 nút | Dùng `subgraph` để giả làm swimlane |

## Các bước

1. Đọc nguồn. Chưa có Discovery Note → dừng, gợi ý `/feature-discovery`.
2. Liệt kê luồng sẽ vẽ (mỗi luồng 1 dòng: tên, điểm bắt đầu / kết thúc, số nhánh) và luồng **không** vẽ kèm lý do. Gọi lẻ: hỏi điểm chưa rõ (tối đa 5 câu / vòng).
3. Xin duyệt (gọi lẻ) hoặc để skill gọi gộp duyệt (chạy chuỗi) — `diagram-correctness.md` mục 3.
4. Ghi VI + EN → kiểm tra (mục 4 của rule) → báo 4 mức + đường dẫn HTML.
5. Gọi lẻ: BA xem HTML, sửa tối đa 3 lần.

## Tự kiểm nghiệp vụ (mức 4)

- Mọi bước đánh số trong Discovery Note có trên sơ đồ.
- Mọi quy tắc kiểm tra (`BR`) làm rẽ nhánh đều có nút quyết định.
- Mọi thông báo lỗi (`MSG-01…09`) của luồng có nhánh tương ứng.
- Mọi tình huống ở mục Ngoại lệ thuộc luồng này có nhánh, hoặc ghi rõ "không vẽ vì …".
