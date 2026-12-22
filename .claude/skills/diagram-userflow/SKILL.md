---
name: diagram-userflow
description: Phân tích một feature thành user flow (Mermaid) — các màn hình, chuyển màn phủ nhánh chính / lỗi / ngoại lệ, chia sẵn thành các flow cho wireframe; mỗi flow 1 hình, điểm bắt đầu tô xanh, điểm kết thúc tô đỏ, bước luồng chính đánh số. Ghi vào `docs/{feature}/diagrams/{feature}-userflow.md` + HTML. Chạy trước `/wireframe`. Dùng `/diagram-userflow <feature>`. Không thuộc SRS.
user-invocable: true
argument-hint: "<feature>"
---

# /diagram-userflow — User flow (Mermaid)

Nguồn chia flow **duy nhất** cho `/wireframe`: feature có những màn hình nào, màn nào dẫn sang màn nào, và gom thành những flow nào. Chưa có user flow thì chưa vẽ wireframe.

User flow không có chuẩn quốc tế như UML — dùng quy ước thông dụng trong thiết kế sản phẩm: màn hình là khung chữ nhật, hộp thoại là lục giác, **điểm bắt đầu tô xanh, điểm kết thúc tô đỏ**. Không dùng ký hiệu UML ● / ◉ ở user flow.

Đọc trước: `.claude/rules/diagram-selection.md`, `.claude/rules/diagram-correctness.md`.

## Đầu vào

- Luồng, thông báo, ngoại lệ trong `docs/{feature}/discovery/{feature}-discovery.md`
- `docs/{feature}/diagrams/{feature}-activity.md` (nếu có — dùng lại nhánh đã vẽ)
- `docs/_product/feature-list.md` (mã `F`), `glossary`
- `{feature}-userflow.md` đã có (chế độ cập nhật)

## Đầu ra

`docs/{feature}/diagrams/{feature}-userflow.md` + `.en.md` + `.html` + `.en.html`, `type: diagram-userflow`, tiêu đề `# {Feature} — User flow`, gồm các mục:

1. **User flow** — đoạn "Cách đọc" (giải thích hình + màu), rồi mỗi flow 1 mục con `### 1.n Flow n — {tên}`: dòng "Dòng bảng chuyển màn (mục 4): …", 1 hình Mermaid. **Không** vẽ hình tổng gộp mọi flow (hình gộp > 12 mũi tên không đọc được và lặp lại các hình flow). Mỗi hình flow là phạm vi một phần của `/wireframe`
2. **Danh sách màn hình** — `SCR-xx`, tên, mục đích 1 câu, chức năng `F`
3. **Danh sách flow** — tên flow, các màn hình theo thứ tự
4. **Bảng chuyển màn** — `#` (số dòng cố định) · Từ `SCR` → Đến `SCR` · Hành động · Điều kiện / kết quả · Mã liên quan · Flow · bước; mỗi mũi tên (trừ mũi tên trần từ ô "Bắt đầu") = 1 dòng. Mũi tên đi ra feature khác (vd sang Báo cáo) chỉ ghi ở bảng, flow "—"
5. **Câu hỏi mở**

Mã `SCR-xx` cấp ở đây; `/wireframe` dùng lại, không đánh lại.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Hướng | `flowchart TD` | |
| Nút màn hình | `S01["SCR-01 Danh sách đơn hàng"]` | Nút không mã màn hình |
| Nút không phải màn hình | Thông báo nổi / hộp xác nhận: `D1{{"Xác nhận xoá?"}}` | Vẽ như một màn hình đầy đủ |
| Điểm bắt đầu | Ô tô **xanh** `BD(["Bắt đầu"]):::startNode` trỏ vào màn đầu của flow; nhiều điểm vào (vd thông báo đẩy) → mỗi điểm 1 ô: `BD2(["Bấm thông báo MSG-22"]):::startNode`. Không có mũi tên đi vào (script bắt) | Chấm đen ● UML; không có điểm bắt đầu |
| Điểm kết thúc | Mũi tên **hoàn thành việc** (vd "Về danh sách", "Lưu", "Xoá") trỏ vào ô tô **đỏ** ghi kết quả: `KT1(["Xong: về SCR-01"]):::endNode`; mỗi kết cục 1 ô riêng; không có mũi tên đi ra (script bắt) | Vòng tròn ◉ UML; 1 ô kết thúc chung kéo đường dài; mũi tên "Xong" từ màn bắt đầu (đọc thành "mở màn là xong") |
| Màu | Khai báo đầu hình: `classDef startNode fill:#DCFCE7,stroke:#16A34A,color:#14532D` và `classDef endNode fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D` (script bắt thiếu) | Tô màu màn hình thường; màu khác mỗi hình |
| Đánh số bước | **Mọi flow**, kể cả flow ngắn → đánh số nhãn mũi tên theo thứ tự đi: `-->|"1. Bấm +"|`, `-->|"2. Mở ô danh mục"|`; nhánh rẽ từ bước n: `"3a. Lỗi MSG-01"`, bước tiếp trong nhánh `"3a1. …"`; mũi tên trần từ ô "Bắt đầu" không số. Bảng chuyển màn giữ số dòng cố định, cột "Flow · bước" ghi số bước trên từng hình (`1 · 3a` = flow 1, bước 3a) | Đánh số mọi mũi tên kể cả nhánh lỗi theo thứ tự khai báo |
| Mũi tên | Ghi hành động: `S01 -->|"Bấm +"| S02` | Mũi tên trần (trừ mũi tên từ ô bắt đầu) |
| Đủ 3 loại nhánh | Chính · lỗi (`MSG-01…09`) · ngoại lệ (mất mạng, dịch vụ ngoài không trả lời, danh sách rỗng) | Chỉ vẽ nhánh suôn sẻ |
| Mũi tên dùng chung | Lặp lại ở mỗi flow cần nó, giữ nguyên nhãn | Kéo đường sang flow khác; `subgraph` dồn mọi flow vào 1 hình |
| Khớp bảng | Số mũi tên mỗi hình (không tính mũi tên từ ô bắt đầu) = số dòng ghi ở đầu mục đó | Hình thêm / bớt mũi tên so với bảng |
| Điểm BA chốt khi vẽ | Ghi ở cột "Điều kiện / kết quả" của dòng liên quan: "(BA chốt YYYY-MM-DD)"; bỏ nhãn `[giả định]` | Giữ `[giả định]` sau khi BA đã chốt |

Mẫu:

```mermaid
flowchart TD
    classDef startNode fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef endNode fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    BD(["Bắt đầu"]):::startNode
    S01["SCR-01 Danh sách giao dịch"]
    S02["SCR-02 Thêm giao dịch"]
    D10{{"MSG-10 Đã lưu"}}
    KT1(["Xong: về SCR-01"]):::endNode

    BD --> S01
    S01 -->|"1. Bấm +"| S02
    S02 -->|"2a. Lỗi MSG-01"| S02
    S02 -->|"2. Lưu"| D10
    D10 -->|"3. Về danh sách"| KT1
    D10 -->|"3a. Thêm khoản khác"| S02
```

Dưới đoạn "Cách đọc": "Ô xanh = điểm bắt đầu · ô đỏ = kết thúc (xong việc của flow) · khung chữ nhật `SCR-xx` = màn hình · lục giác = hộp thông báo / xác nhận · số trên mũi tên = thứ tự bước, `na` = nhánh rẽ từ bước n · mũi tên quay về chính màn đó = ở lại màn, hiện thông báo hoặc cập nhật nội dung."

## Các bước

1. Đọc nguồn. Tóm tắt 2–4 dòng điều đã hiểu: mục tiêu, vai trò, luồng chính, nhánh còn nghi ngờ.
2. Gọi lẻ: hỏi điểm chưa rõ (tối đa 5 câu / vòng, từ nghiệp vụ); chưa trả lời → `Q-xx`. Chạy chuỗi: không hỏi, ghi `Q-xx`.
3. Đề xuất danh sách màn hình + cách chia flow → **BA phải chốt cách chia flow** (kể cả khi chạy chuỗi), vì `/wireframe` làm theo đúng cách chia này.
4. Duyệt → ghi VI + EN → kiểm tra (`diagram-correctness.md` mục 4) → báo 4 mức + HTML.
5. Gọi lẻ: BA xem HTML, sửa tối đa 3 lần.

## Tự kiểm nghiệp vụ (mức 4)

- Mỗi mũi tên trên các hình flow có đúng 1 dòng trong bảng chuyển màn; mỗi dòng bảng (trừ dòng đi ra feature khác) có trên ít nhất 1 hình.
- Mọi màn hình thuộc ít nhất 1 flow; mọi chức năng Must / Should của feature có màn hình.
- Mỗi flow có ≥ 1 ô bắt đầu (xanh) và ≥ 1 ô kết thúc (đỏ); số trên mũi tên đi đúng thứ tự luồng chính.
- Mọi `MSG` lỗi và mọi tình huống ngoại lệ trong Discovery Note có nhánh, hoặc nêu lý do không vẽ khi xin duyệt (trong chat, không ghi vào file sơ đồ).
