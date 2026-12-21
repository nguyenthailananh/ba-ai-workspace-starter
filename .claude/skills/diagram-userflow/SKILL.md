---
name: diagram-userflow
description: Phân tích một feature thành user flow (Mermaid) — các màn hình, chuyển màn phủ nhánh chính / lỗi / ngoại lệ, chia sẵn thành các flow cho wireframe. Ghi vào `docs/{feature}/diagrams/{feature}-userflow.md` + HTML. Chạy trước `/wireframe`. Dùng `/diagram-userflow <feature>`. Không thuộc SRS.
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

1. **User flow tổng** — sơ đồ Mermaid; hình tổng > 12 mũi tên → thêm mục con `1.1, 1.2…` mỗi flow 1 hình nhỏ (`### 1.n Flow n — {tên}`), dòng đầu ghi "Dòng bảng chuyển màn (mục 4): …". Hình tổng giữ lại để tra cứu; mỗi hình nhỏ là phạm vi một phần của `/wireframe`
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
| Bắt đầu / kết thúc | Chấm đen `BD@{ shape: sm-circ }` + `style BD fill:#222,stroke:#222` trỏ vào màn người dùng vào feature (và vào thông báo đẩy nếu flow bắt đầu từ đó); vòng tròn `KT@{ shape: fr-circ }`: hình tổng — từ các điểm đi ra feature khác; mỗi flow — mũi tên `"Xong"` từ màn cuối của flow (theo "Danh sách flow"). Đoạn "Cách đọc" giải thích ● / ◉ (script cảnh báo nếu thiếu ● / ◉) | Không có điểm bắt đầu / kết thúc — người đọc không biết flow vào từ đâu, xong ở đâu |
| Mũi tên | Ghi hành động: `S01 -->|"Bấm +"| S02` | Mũi tên trần |
| Đủ 3 loại nhánh | Chính · lỗi (`MSG-01…09`) · ngoại lệ (mất mạng, dịch vụ ngoài không trả lời, danh sách rỗng) | Chỉ vẽ nhánh suôn sẻ |
| Tách flow | Hình nhỏ riêng cho từng flow (mục 1.n), mũi tên giữ nguyên nhãn; mũi tên dùng chung lặp lại ở mỗi flow cần nó | `subgraph` dồn mọi flow vào 1 hình — nhiều mũi tên chéo qua khung, không đọc được |
| Khớp bảng | Số mũi tên hình tổng = số dòng bảng chuyển màn; số mũi tên mỗi hình nhỏ = số dòng ghi ở đầu mục đó (không tính mũi tên từ ● / tới ◉) | Hình nhỏ thêm / bớt mũi tên so với hình tổng |
| Điểm BA chốt khi vẽ | Ghi ở cột "Điều kiện / kết quả" của dòng liên quan: "(BA chốt YYYY-MM-DD)"; bỏ nhãn `[giả định]` | Giữ `[giả định]` sau khi BA đã chốt |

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
