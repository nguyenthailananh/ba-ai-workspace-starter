---
name: diagram-swimlane
description: Vẽ sơ đồ activity swimlane (PlantUML) cho quy trình từ 3 vai trò trở lên hoặc chuyển qua lại nhiều giữa các vai trò (Người dùng / App / dịch vụ ngoài / Lịch tự động). Ghi vào `docs/{feature}/diagrams/{feature}-flows.md` + HTML. Dùng `/diagram-swimlane <feature> [tên luồng]`; skill khác (vd `/frd`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "<feature> [tên luồng]"
---

# /diagram-swimlane — Activity swimlane (PlantUML)

Cho thấy **ai làm bước nào**: mỗi vai trò một cột thẳng, bước nhảy cột theo vai trò. PlantUML giữ cột thẳng; Mermaid `subgraph` bị lệch khi nhiều bước chuyển cột.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| ≥ 3 vai trò, hoặc ≥ 3 lần chuyển qua lại giữa các vai trò | 1–2 vai trò, ít chuyển cột → `/diagram-activity` |
| Có việc tự chạy (Lịch tự động) xen với việc của người dùng | Quan trọng là thời gian chờ / hết giờ với dịch vụ ngoài → `/diagram-sequence` |

GitHub **không** hiển thị PlantUML trong file `.md` → BA xem bằng HTML.

## Đầu vào

Như `/diagram-activity`: luồng, quy tắc, thông báo, ngoại lệ trong Discovery Note; `feature-list`; `glossary`; file flows đã có.

## Đầu ra

`docs/{feature}/diagrams/{feature}-flows.md` + `.en.md` + `.html` + `.en.html` — mỗi luồng 1 mục, khối ```` ```plantuml ````.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Khung | `@startuml` … `@enduml` (script bắt) | Thiếu một trong hai |
| Lane | `|Người dùng|` đặt **trước** `start`; tên lane theo `diagram-selection.md` mục 6 (script cảnh báo) | Bước nằm ngoài lane |
| Bước | `:Nhập số tiền;` kết thúc bằng `;` | `:Nhập số tiền` |
| Rẽ nhánh | `if (Hợp lệ?) then (Có)` … `else (Không)` … `endif` (script bắt thiếu `endif`, cảnh báo `then` không nhãn) | `then` không nhãn, thiếu `endif` |
| Lặp | `repeat` … `repeat while (Còn lỗi?) is (Có)` | Vẽ mũi tên quay lại bằng tay |
| Kết thúc | `stop` ở mọi điểm dừng (script bắt thiếu) | Nhánh lỗi không có `stop` |
| Số lane | ≥ 3 (script cảnh báo nếu ít hơn) | Swimlane 2 lane → nên dùng `/diagram-activity` |

Mẫu:

```plantuml
@startuml
|Người dùng|
start
:Đặt hàng;
|App|
if (Đơn hợp lệ?) then (Có)
  |Dịch vụ thanh toán|
  :Xử lý thanh toán;
  |App|
  :Lưu đơn (BR-03);
else (Không)
  :Báo lỗi MSG-01;
endif
stop
@enduml
```

## Các bước

Như `/diagram-activity` (đọc nguồn → liệt kê luồng → duyệt → ghi → kiểm tra → BA xem HTML, sửa tối đa 3 lần khi gọi lẻ).

## Tự kiểm nghiệp vụ (mức 4)

- Mỗi bước nằm đúng lane của vai trò thực hiện nó (đối chiếu "user làm gì / hệ thống làm gì" trong Discovery Note).
- Mọi lần gọi dịch vụ ngoài có nhánh khi dịch vụ lỗi / không trả lời.
- Mọi `BR` gây rẽ nhánh và mọi `MSG` lỗi của luồng có trên sơ đồ.
