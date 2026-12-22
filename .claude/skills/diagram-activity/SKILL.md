---
name: diagram-activity
description: Vẽ sơ đồ activity theo chuẩn UML 2.5 (Mermaid flowchart) cho luồng xử lý của một chức năng có rẽ nhánh / lặp — điểm bắt đầu ●, kết thúc ◉, bước ô bo góc, quyết định / gộp hình thoi, điều kiện nhánh trong [ ]; phủ đủ nhánh chính, lỗi, ngoại lệ. Nhiều vai trò thì ghi "Ai làm" ở bảng bước. Ghi vào `docs/{feature}/diagrams/{feature}-activity.md` + HTML. Dùng `/diagram-activity <feature> [tên luồng]`; skill khác (vd `/frd`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [tên luồng]"
---

# /diagram-activity — Activity (UML 2.5, Mermaid)

Biến luồng nghiệp vụ dạng bước đánh số thành sơ đồ activity đúng ký hiệu UML 2.5. GitHub hiển thị thẳng trong file `.md`.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| Luồng của 1 chức năng có ≥ 1 điểm rẽ nhánh hoặc vòng lặp — 1 hay nhiều vai trò (Người dùng, App, Hệ thống (lịch tự động)…) | Quan trọng là thứ tự theo thời gian với dịch vụ ngoài (chờ, hết giờ) → `/diagram-sequence` |
| | Vòng đời trạng thái của 1 đối tượng → `/diagram-state` |
| | Luồng thẳng ≤ 5 bước → giữ danh sách bước, không vẽ |

Không vẽ làn (swimlane): vai trò thực hiện ghi ở cột **"Ai làm"** của bảng bước dưới sơ đồ; khi cần, ghi ngắn trong nhãn bước (`"App: Lưu giao dịch"`).

## Đầu vào

- Mục "Luồng nghiệp vụ", "Quy tắc", "Thông báo", "Ngoại lệ" trong `docs/{feature}/discovery/{feature}-discovery.md`; luồng chính / thay thế trong FRD nếu đã có
- `docs/_product/feature-list.md` (mã `F`), `docs/_shared/glossary.md`
- `docs/{feature}/diagrams/{feature}-activity.md` (nếu đã có → thêm / sửa mục)

## Đầu ra

`docs/{feature}/diagrams/{feature}-activity.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-activity`, tiêu đề `# {Feature} — Activity`. Mỗi luồng 1 mục, theo cấu trúc ở `diagram-correctness.md` mục 1. Bảng dưới sơ đồ có cột: `# | Bước | Ai làm | Mô tả | Mã liên quan`.

## Ký hiệu UML 2.5 → Mermaid

| Phần tử UML | Hình | Mermaid |
|---|---|---|
| Điểm bắt đầu (initial node) | ● chấm đen | `BD@{ shape: sm-circ }` + `style BD fill:#222,stroke:#222` |
| Kết thúc hoạt động (activity final) | ◉ vòng tròn có chấm | `KT1@{ shape: fr-circ }` |
| Kết thúc 1 nhánh, luồng khác vẫn chạy (flow final) | ⊗ | `KX1@{ shape: cross-circ }` — chỉ dùng khi có nhánh song song |
| Bước (action) | Ô bo góc | `A("Lưu giao dịch")` |
| Quyết định (decision) | Hình thoi, có câu hỏi | `V1{"Số tiền hợp lệ?"}` |
| Gộp nhánh (merge) | Hình thoi trống | `M1{" "}` |
| Tách / gộp song song (fork / join) | Thanh ngang đậm | `F1@{ shape: fork }` |
| Điều kiện nhánh (guard) | Chữ trong `[ ]` trên mũi tên | `V1 -->|"[Không]"| E1` |

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Hướng | `flowchart TD` | `graph` không hướng, trộn TD / LR trong một luồng |
| Bắt đầu | Đúng 1 chấm ● nối vào bước đầu; không có mũi tên đi vào ● (script bắt) | Không có điểm bắt đầu; dùng ô bo tròn làm điểm bắt đầu |
| Kết thúc | Mỗi kết cục 1 vòng tròn ◉ riêng (`KT1`, `KT2`…) đặt ngay sau bước cuối của nhánh đó; không có mũi tên đi ra (script bắt) | Thiếu ◉; 1 ◉ chung kéo đường dài từ nhiều nhánh |
| Bước | Ô bo góc `A("…")`, nhãn là động từ + đối tượng (script cảnh báo hình khác) | Ô vuông `A["…"]`, ô tròn dẹt `A(["…"])` cho bước thường |
| Quyết định | Hình thoi có câu hỏi, **≥ 2 nhánh ra** (script bắt) | Hình thoi 1 nhánh ra |
| Điều kiện nhánh | Mọi nhánh ra từ quyết định có điều kiện trong ngoặc vuông: `-->|"[Có]"|`, `-->|"[Về danh sách]"|` (script cảnh báo) | `-->|"Có"|`, nhánh không nhãn |
| Gộp nhánh | Nhiều mũi tên cùng đổ vào 1 bước → đổ vào hình thoi gộp `M1{" "}` trước, rồi `M1 --> bước` (script cảnh báo) — vì theo UML, bước có nhiều mũi tên vào phải chờ **đủ mọi** nhánh | Nhánh lỗi quay thẳng về bước nhập, bước đó có 2–3 mũi tên vào |
| Song song | Fork chia ra, join gộp lại (cùng hình `fork`) | Vẽ 2 mũi tên từ 1 bước rồi coi như song song |
| Nhánh lỗi | Đi tới bước có mã: `E1("Báo MSG-01")`, rồi về hình thoi gộp hoặc tới ◉ | Bỏ nhánh lỗi cho gọn |
| Đánh số | Mọi luồng, kể cả luồng ngắn → `A("1. Mở form")`, nhánh rẽ `E1("3a. Báo MSG-01")`, bước tiếp trong nhánh `"3a1. …"`; quyết định trên luồng chính cũng mang số; hình thoi gộp không số; bảng dùng cùng số (`diagram-correctness.md` mục 2) | Số trên hình khác số trong bảng |
| Nút | Mọi nút nối vào luồng (script cảnh báo) | Nút đứng riêng |
| Gom nhóm | `subgraph` chỉ để gom bước theo màn hình khi > 12 nút | `subgraph` giả làm làn |
| Ký hiệu | Dưới hình 1 dòng: "Ký hiệu (UML): ● bắt đầu · ◉ kết thúc · ô bo góc = bước · hình thoi = quyết định / gộp · [ ] = điều kiện" | |

Mẫu:

```mermaid
flowchart TD
    BD@{ shape: sm-circ }
    style BD fill:#222,stroke:#222
    A("1. Mở form thêm")
    M1{" "}
    B("2. Nhập số tiền")
    V1{"Số tiền hợp lệ?"}
    E1("2a. Báo MSG-01")
    C("3. Lưu giao dịch")
    KT1@{ shape: fr-circ }

    BD --> A
    A --> M1
    M1 --> B
    B --> V1
    V1 -->|"[Không]"| E1
    E1 --> M1
    V1 -->|"[Có]"| C
    C --> KT1
```

## Các bước

1. Đọc nguồn. Chưa có Discovery Note → dừng, gợi ý `/feature-discovery`.
2. Liệt kê luồng sẽ vẽ (mỗi luồng 1 dòng: tên, điểm bắt đầu / kết thúc, vai trò, số nhánh) và luồng **không** vẽ kèm lý do. Danh sách **không** vẽ chỉ nói trong chat lúc xin duyệt — **không** ghi vào file sơ đồ (người đọc tài liệu không cần biết cái gì không vẽ). Gọi lẻ: hỏi điểm chưa rõ (tối đa 5 câu / vòng).
3. Xin duyệt (gọi lẻ) hoặc để skill gọi gộp duyệt (chạy chuỗi) — `diagram-correctness.md` mục 3.
4. Ghi VI + EN → kiểm tra (mục 4 của rule) → báo 4 mức + đường dẫn HTML.
5. Gọi lẻ: BA xem HTML, sửa tối đa 3 lần.

## Tự kiểm nghiệp vụ (mức 4)

- Mọi bước đánh số trong Discovery Note / FRD có trên sơ đồ.
- Mọi quy tắc kiểm tra (`BR`) làm rẽ nhánh đều có hình thoi quyết định.
- Mọi thông báo lỗi (`MSG-01…09`) của luồng có nhánh tương ứng.
- Mọi tình huống ở mục Ngoại lệ thuộc luồng này có nhánh, hoặc nêu lý do không vẽ khi xin duyệt (trong chat, không ghi vào file).
- Cột "Ai làm" đúng vai trò thực hiện từng bước (đối chiếu "user làm gì / hệ thống làm gì" trong nguồn).
