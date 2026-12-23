# Diagram Correctness — vẽ đúng, không chỉ vẽ ra hình

Rule chung cho **mọi skill sơ đồ**: `/diagram-usecase`, `/diagram-bpmn`, `/diagram-erd`, `/diagram-activity`, `/diagram-sequence`, `/diagram-state`, `/diagram-userflow`. Mỗi `SKILL.md` của các skill đó trỏ về file này; quy tắc riêng của từng loại (ký hiệu theo chuẩn UML 2.5 / BPMN 2.0 / crow's foot) nằm trong `SKILL.md` của loại đó.

**Vẽ đúng chuẩn chung:** activity, sequence, state, use case theo **UML 2.5** (OMG); quy trình theo **BPMN 2.0** (OMG); ERD theo ký hiệu **crow's foot**. User flow không có chuẩn quốc tế — theo quy ước trong `/diagram-userflow` (tô màu điểm bắt đầu / kết thúc). Không tự chế ký hiệu; ký hiệu nào chuẩn có thì dùng đúng ký hiệu đó.

## 1. Cấu trúc file sơ đồ

Mỗi file cố định (xem cột "File đầu ra" ở `diagram-selection.md`) chứa **nhiều mục, mỗi mục 1 sơ đồ**. Skill thêm mục mới hoặc sửa mục cũ, không tạo file mới cho từng sơ đồ.

````markdown
---
type: diagram-{activity | sequence | state | usecase | bpmn | erd | userflow}
feature: {feature | _product}
status: draft
updated: {YYYY-MM-DD}
sources:
  - {tài liệu nguồn}
---

# {Feature} — {Activity | Sequence | State | Use case | BPMN | ERD | User flow}

> Xem dạng hình: [{tên file}.html]({tên file}.html)

## 1. {Tên sơ đồ}

- **Loại:** {activity | sequence | state | use case | BPMN | ERD | user flow} — {lý do chọn, theo diagram-selection.md}
- **Phạm vi:** {bắt đầu … kết thúc …}
- **Liên quan:** {F1.01, BR-xx, MSG-xx, DEC-xx}

```mermaid   ← hoặc ```plantuml
…
```

| # | Bước / thành phần | Mô tả | Mã liên quan |
|---|---|---|---|

## 2. {Tên sơ đồ tiếp theo}
…

## Câu hỏi mở
- [ ] Q-xx: …
````

- Tiêu đề file (`#`) và tên file ghi **đúng tên loại sơ đồ** (vd `{product}-bpmn.md` — "BPMN"), không ghi tên chung chung ("Quy trình", "Flows").
- Bản EN `{tên file}.en.md`: cùng số mục, cùng id nút; chỉ dịch nhãn theo glossary; mã `F/BR/MSG/Q/DEC` giữ nguyên; câu thông báo trên app giữ tiếng Việt.
- HTML (`.html`, `.en.html`) **sinh bằng script**, không viết tay: `node _scripts/render-diagrams.js <file.md>`.

## 2. Quy tắc nhãn chung (Mermaid)

Trình hiển thị của GitHub / VS Code khắt khe hơn nhiều so với công cụ thử trên mạng. Quy tắc số 1: **đặt mọi nhãn trong ngoặc kép**, kể cả khi trông vô hại.

| | ĐÚNG | SAI |
|---|---|---|
| Nhãn nút | `B["Nhập số tiền, ngày"]` | `B[Nhập số tiền/ngày]` |
| Nhãn mũi tên | `C -->|"Không"| D` | `C -->|≥ 3 lần| D` · `C -- Không --> D` |
| Nhấn mạnh | `A["<b>Bắt buộc</b>"]` | `A["nói "hi""]` (ngoặc kép lồng) |
| Ký tự & < > | chữ "và", "nhỏ hơn" | `&amp;` `&lt;` `&quot;` |
| Xuống dòng | `<br/>` | `\n` |

Nội dung chung:
- Nhãn bằng từ nghiệp vụ, ≤ 6 từ / dòng. Giải thích dài để ở bảng dưới sơ đồ.
- Gắn mã lên bước / nhánh khi có: `"Báo lỗi MSG-01"`, `"Lưu (BR-03)"`.
- Chưa có căn cứ → nhãn có `[giả định]` hoặc `(Q-xx)`.
- Tên vai trò theo `diagram-selection.md` mục 7.

### Đánh số bước — mọi sơ đồ luồng

Mọi sơ đồ activity và user flow đều đánh số bước, kể cả luồng ngắn — để người đọc theo được thứ tự và đối chiếu với bảng:
- Luồng chính: `1.`, `2.`, `3.`… ở đầu nhãn bước (activity) hoặc nhãn mũi tên (user flow): `A("1. Mở form thêm")`, `S01 -->|"1. Bấm +"| S02`.
- Nhánh rẽ từ bước n: `na`, `nb` (vd `"3a. Báo MSG-01"`), giống cách đánh số luồng thay thế trong FRD.
- Bảng dưới sơ đồ dùng cùng số ở cột `#`.
- Sequence: dòng `autonumber` (script nhắc nếu thiếu).
- Nhánh rẽ tiếp tục nhiều bước: `na1`, `na2`… (vd `"3b1. Chọn thay thế, xác nhận"`), giống bước con trong FRD (`C2a1`).
- Hình thoi quyết định của activity cũng mang số khi nằm trên luồng chính (`V1{"6. Số tiền hợp lệ?"}`); hình thoi gộp trống không đánh số.

## 3. Hai cách chạy

| | Gọi lẻ (`/diagram-activity …`) | Chạy chuỗi (skill khác gọi, vd `/srs` gọi sơ đồ tổng đã chọn, sơ đồ luồng của `/frd`) |
|---|---|---|
| Hỏi làm rõ | Có — tối đa 5 câu / vòng, bằng từ nghiệp vụ, chưa rõ thì ghi `Q-xx` | Không hỏi lại điều đã có trong tài liệu nguồn; thiếu thì ghi `Q-xx` |
| Xin duyệt trước khi ghi | Mô tả các mục sẽ thêm / sửa → chờ `Y` | Skill gọi gộp mọi file của cả chuỗi vào **1 bảng** → chờ `Y` một lần |
| Sau khi ghi | Kiểm tra (mục 4) → BA xem HTML → sửa, tối đa 3 lần; quá 3 lần ghi `Q-xx` | Kiểm tra (mục 4) → BA xem HTML; muốn sửa sơ đồ nào thì gọi lẻ skill đó |
| Tài liệu nguồn đổi sau này | Không tự vẽ lại — BA gọi lẻ skill để cập nhật | |

Không vẽ sơ đồ trong chat để BA duyệt — chat không hiển thị Mermaid / PlantUML. BA xem bằng file HTML.

## 4. Kiểm tra — bắt buộc ngay sau khi ghi

1. Chạy `node _scripts/render-diagrams.js <file.md> <file.en.md>`.
2. Có ❌ → tự sửa theo gợi ý "→ sửa:" và chạy lại, **tối đa 2 lần**. Vẫn lỗi → báo BA, chỉ rõ dòng.
3. Có ⚠️ → sửa nếu đúng; cố ý giữ thì nói lý do.
4. Báo kết quả **tách 4 mức**, không gộp thành một chữ "OK":

| Mức | Kiểm gì | Ai kiểm |
|---|---|---|
| 1. Cú pháp | Vẽ ra được không | Trình duyệt khi mở HTML (khung đỏ / ảnh có chữ "Syntax Error"). Script **không** kiểm mức này |
| 2. Nhãn an toàn | Ký tự làm vỡ hình trên GitHub / VS Code | Script |
| 3. Cấu trúc | Đúng luật của loại sơ đồ (xem bảng ĐÚNG/SAI của từng skill) | Script |
| 4. Nghiệp vụ | Đủ bước, đủ nhánh lỗi, đúng vai trò, khớp BR / MSG / DEC trong nguồn | **Máy không kiểm** — AI tự đối chiếu theo mục "Tự kiểm nghiệp vụ" của từng skill, BA xác nhận |

Có ảnh hiện ra **không** có nghĩa là sơ đồ đúng: sơ đồ sai nghiệp vụ vẫn hiện đẹp.

5. **Xem có đọc được không** — mở HTML (hoặc chụp màn hình trang HTML) trước khi báo xong. Chữ đè chữ, đường chéo chằng chịt → sửa theo mục 6, rồi mới báo. Ghi 1 dòng trong báo cáo: "Dễ đọc: đã xem HTML — {ổn / còn chỗ X}".

## 6. Dễ đọc — vẽ ra được chưa chắc đọc được

Một sơ đồ có thể qua đủ 3 mức máy kiểm mà vẫn chữ chồng chữ, đường chéo chằng chịt — BA không xem được. Các nguyên tắc dưới đây giữ hình đọc được.

| Nguyên tắc | Áp dụng | Cách làm |
|---|---|---|
| Ít phần tử mỗi hình | Mọi loại | Use case ≤ 8 use case, ≤ 3 vai trò · BPMN ≤ 20 bước, ≤ 5 làn · activity > 12 mũi tên → tách thành nhiều mục theo nhánh · user flow mỗi flow 1 hình, **không** vẽ thêm hình tổng |
| Gộp mũi tên lỗi | User flow, activity | Được nhiều mũi tên giữa 2 nút nếu là hành động khác nhau, nhưng gộp các mũi tên lỗi cùng quay về 1 màn / 1 bước |
| Nhãn ngắn, chi tiết xuống bảng | Mọi loại | Nhãn ≤ 2 dòng; liệt kê đủ dữ liệu / điều kiện ở bảng dưới sơ đồ |
| Điều chưa chốt ghi trong nút | Mọi loại | `T1("Trả góp? (Q-xx)")` thay vì thêm mũi tên chỉ để hỏi |
| Không lồng khung | Use case | 1 khung ranh giới mỗi hình; nhiều module → nhiều mục |
| Thứ tự khai báo = bố cục | Mọi loại | Khai báo theo trái → phải / trên → dưới; vai trò phụ, dịch vụ ngoài khai báo cuối để nằm bên phải |
| Phần tử dùng chung | Use case, user flow | Lặp lại ở mỗi hình cần nó, giữ nguyên mã và tên — không kéo đường sang hình khác |

Script cảnh báo được một phần (use case: quá nhiều use case / vai trò, khung lồng; BPMN: quá nhiều bước / làn, nhãn dài). Phần còn lại AI tự soi khi xem HTML.

Cách xếp hình Mermaid đặt chung trong script: **Mermaid 13, cấu hình mặc định** — cùng bản với mermaid.live, nên HTML phải ra hình giống hệt khi dán mã vào mermaid.live (đường góc vuông, nhãn có khung). Không thêm `%%{init}%%`, khoảng cách, `layout` hay `look` riêng cho từng sơ đồ. Hình trong HTML chồng chéo mà mermaid.live vẽ gọn → lỗi ở bản / cấu hình Mermaid trong script (kiểm `MERMAID_CDN`, `mermaid.initialize`), **không** sửa file sơ đồ.

Quy tắc nào trong bảng ĐÚNG/SAI của các skill **có** trong script thì ghi "(script bắt)"; quy tắc không ghi thế là AI tự soi. Thêm quy tắc mới mà muốn máy chặn → sửa `_scripts/render-diagrams.js`, đừng chỉ viết thêm chữ.

## 5. Xem HTML

- Mermaid vẽ trong trình duyệt bằng Mermaid 13 (cần Internet để tải thư viện) — HTML là bản chuẩn để BA duyệt. GitHub / VS Code Markdown Preview dùng bản Mermaid riêng nên bố cục có thể khác HTML; khác bố cục không phải lỗi.
- Đối chiếu nhanh: mở https://mermaid.live, dán mã một sơ đồ — hình phải giống HTML.
- Script chụp được hình để tự soi: `msedge --headless=new --screenshot=… file:///…/x.html` (Edge có sẵn trên Windows).
- PlantUML lấy ảnh từ server plantuml.com — nội dung sơ đồ được gửi ra ngoài; chấp nhận được vì repo public.
- Lỗi chỉ thấy ở chỗ hiển thị (vd `<br/>` hiện thành chữ) mà script báo sạch → lỗi nằm ở chỗ hiển thị, **không** sửa file sơ đồ cho "né lỗi".
