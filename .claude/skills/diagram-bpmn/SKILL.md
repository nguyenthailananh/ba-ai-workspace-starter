---
name: diagram-bpmn
description: Vẽ quy trình nghiệp vụ tổng cấp sản phẩm theo chuẩn BPMN 2.0 — làn theo vai trò (người dùng, sản phẩm, dịch vụ ngoài, lịch tự động), bước, cổng quyết định, sự kiện bắt đầu / kết thúc. Viết cú pháp gọn, script tự xếp hình và sinh file .bpmn mở được bằng Camunda / Bizagi. Ghi vào `docs/_product/diagrams/{product}-process.md` + HTML. Dùng `/diagram-bpmn [tên quy trình]`; skill khác (vd `/srs`) có thể gọi theo chuỗi.
user-invocable: true
argument-hint: "[tên quy trình, tuỳ chọn]"
---

# /diagram-bpmn — Quy trình nghiệp vụ tổng (BPMN 2.0)

Cho thấy **công việc chạy qua các vai trò thế nào** ở mức sản phẩm: ai bắt đầu, sản phẩm làm gì, khi nào gọi dịch vụ ngoài, rẽ nhánh ở đâu, kết thúc ra sao. Đây là sơ đồ tổng đặt trong SRS — không đi vào màn hình, trường dữ liệu hay từng thông báo lỗi.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Khi dùng / không dùng

| Dùng | Không dùng → thay bằng |
|---|---|
| Quy trình đầu – cuối cấp sản phẩm, đi qua ≥ 2 vai trò (vd Người dùng → App → Dịch vụ thanh toán) | Luồng chi tiết của 1 chức năng → `/diagram-activity` / `/diagram-swimlane` (FRD) |
| Quy trình tự chạy theo lịch (vd nhắc hằng ngày) cần thấy ai khởi động | Thứ tự gọi dịch vụ ngoài, chờ, hết giờ → `/diagram-sequence` (FRD) |
| Cần đưa quy trình vào công cụ quản lý quy trình (Camunda, Bizagi) | Chỉ 1 vai trò, luồng thẳng → danh sách bước |

**Phân biệt với swimlane:** BPMN = quy trình **tổng** ở SRS, ≤ 20 bước. Swimlane = quy trình **chi tiết** nhiều vai trò của 1 chức năng, ở FRD.

## Đầu vào

- `docs/_product/product-scope.md` — luồng tổng, module
- `docs/_product/project-profile.md` — người dùng, dịch vụ ngoài
- Luồng nghiệp vụ trong các `docs/*/discovery/*-discovery.md` (chỉ lấy bước chính)
- `docs/_product/feature-list.md` (mã `F`), `docs/_shared/glossary.md`
- `docs/_product/diagrams/{product}-process.md` (nếu đã có → thêm / sửa mục)

## Đầu ra

`docs/_product/diagrams/{product}-process.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-process`. Mỗi quy trình 1 mục (cấu trúc theo `diagram-correctness.md` mục 1). Trang HTML có nút tải file `.bpmn` của từng hình.

## Cú pháp khối ```bpmn

Không viết XML tay — viết cú pháp gọn dưới đây; `node _scripts/render-diagrams.js` tự xếp vị trí và sinh BPMN 2.0 XML.

```
pool "{Tên sản phẩm}"
lane U "Người dùng"
lane A "App"
lane PAY "Dịch vụ thanh toán"

U: start S "Muốn mua hàng"
U: user T1 "Đặt hàng"
A: service T2 "Gửi yêu cầu thanh toán"
PAY: service T3 "Xử lý thanh toán"
A: xor G1 "Thanh toán thành công?"
A: task T4 "Xác nhận đơn hàng"
A: end E1 "Đơn đã xác nhận"

S -> T1
T1 -> T2
T2 -> T3
T3 -> G1
G1 -> T4 "Có"
G1 -> T1 "Không"
T4 -> E1
```

| Dòng | Ý nghĩa |
|---|---|
| `pool "…"` | Tên khung ngoài (tên sản phẩm) |
| `lane {mã} "{tên}"` | 1 làn = 1 vai trò; khai báo theo thứ tự trên → dưới |
| `{làn}: {loại} {mã} "{tên}"` | 1 bước nằm trong làn |
| `{mã} -> {mã} "{nhãn}"` | Mũi tên; nhãn bắt buộc khi ra từ cổng `xor` |
| `%% …` | Ghi chú, bỏ qua khi vẽ |

| Loại | BPMN | Dùng khi |
|---|---|---|
| `start` · `end` | Sự kiện bắt đầu / kết thúc | Mọi quy trình |
| `start-timer` · `timer` | Bắt đầu theo giờ / chờ tới giờ | Lịch tự động (vd 8:00 hằng ngày) |
| `start-message` · `message` | Bắt đầu / chờ khi nhận tin | Nhận thông báo từ dịch vụ ngoài |
| `user` | Bước người dùng làm trên app | Nhập, chọn, xác nhận |
| `service` | Bước hệ thống / dịch vụ tự làm | App xử lý, dịch vụ ngoài trả lời |
| `send` | Gửi thông báo / tin | Thông báo đẩy |
| `task` | Bước chung | Khi không rõ loại |
| `xor` | Cổng chọn 1 nhánh | Câu hỏi có / không |
| `and` | Cổng chạy song song / gộp song song | Nhiều việc cùng lúc |

Mã (`S`, `T1`, `G1`, `PAY`…) chỉ chữ, số, `_`, không dấu. Mã bước giữ nguyên giữa bản VI và EN; chỉ dịch tên.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Bắt đầu / kết thúc | ≥ 1 `start`, ≥ 1 `end`; start không có mũi tên vào, end không có mũi tên ra (script bắt) | Quy trình bỏ lửng |
| Ngõ cụt | Mọi bước có mũi tên vào và ra (script bắt) | Bước đứng riêng |
| Cổng | `xor` tách có ≥ 2 nhánh, mỗi nhánh có nhãn (script bắt); tên cổng là câu hỏi `"Hợp lệ?"` | Cổng 1 vào 1 ra; nhánh không nhãn |
| Làn | Mỗi vai trò 1 làn, tên theo `diagram-selection.md` mục 6; ≤ 5 làn (script cảnh báo) | Tách "App" thành màn hình / máy chủ |
| Mức tổng | ≤ 20 bước (script cảnh báo); bước = việc nghiệp vụ, gắn mã `F` khi có: `"Đặt hàng (F1.01)"` | Liệt kê từng ô nhập, từng thông báo lỗi |
| Nhánh lỗi | Chỉ vẽ nhánh lỗi làm **đổi hướng quy trình** (vd thanh toán thất bại → huỷ đơn); lỗi nhập liệu để ở FRD | Vẽ đủ MSG-01…09 |
| Tên | Động từ + đối tượng, ≤ 40 ký tự (script cảnh báo); không dùng ký tự `" < > &` | Danh từ chung chung |
| Dịch vụ ngoài | Làn riêng: `lane PAY "Dịch vụ thanh toán"` | Gộp vào làn App |

## Các bước

1. Đọc nguồn. Chưa có `product-scope.md` → dừng, gợi ý `/product-scope`.
2. Liệt kê quy trình sẽ vẽ (mỗi quy trình 1 dòng: tên, ai khởi động, kết thúc ở đâu, các làn) và quy trình **không** vẽ kèm lý do. Gọi lẻ: hỏi điểm chưa rõ (tối đa 5 câu / vòng).
3. Xin duyệt (gọi lẻ) hoặc để skill gọi gộp duyệt (chạy chuỗi) — `diagram-correctness.md` mục 3.
4. Ghi VI + EN → kiểm tra (mục 4 của rule). Mức 1: mở HTML, hình hiện không có khung đỏ → báo 4 mức + đường dẫn HTML.
5. Gọi lẻ: BA xem HTML, sửa tối đa 3 lần.

## Tự kiểm nghiệp vụ (mức 4)

- Mọi bước trong luồng tổng của `product-scope` có trên sơ đồ.
- Mọi dịch vụ ngoài trong `project-profile` mà quy trình dùng tới có làn riêng.
- Mọi việc chạy theo lịch có sự kiện `start-timer` / `timer` ghi giờ.
- Chỗ `[giả định]` / `Q-xx` trong nguồn giữ nguyên trong tên bước.
