---
name: test-cases
description: "Viết hoặc cập nhật test case cho một feature từ FRD + user story — mỗi test case kiểm 1 kết quả, 1–5 bước, dữ liệu thật, kết quả mong đợi ghi đúng câu thông báo; phủ đủ AC, nhánh FRD, dòng lỗi SRS, giá trị biên, chuyển trạng thái. Một file tổng (ma trận FR → US → TC, bảng Cần bổ sung) + một file mỗi chức năng F. AI dựng kế hoạch phủ trước, chỉ hỏi chỗ thiếu. Dùng `/test-cases <feature> [F]`."
user-invocable: true
argument-hint: "<feature> [F1.01 …]"
---

# /test-cases — Test Case

Biến FRD + user story của một feature thành **bộ test case QA chạy được mà không phải hỏi lại BA**: làm gì, với dữ liệu nào, thấy gì thì đạt. Nguyên tắc: **"Đọc trước, dựng kế hoạch phủ, chỉ hỏi chỗ thiếu"** — không bịa dữ liệu, không thêm yêu cầu.

Test case **kiểm tra** đặc tả, không **tạo ra** đặc tả: mọi kết quả mong đợi phải trích được từ FRD / SRS / AC. Thiếu căn cứ → đánh dấu "cần BA cấp", không tự điền.

## Vị trí trong quy trình

`/user-story` → `/frd` (+ sơ đồ luồng) → **`/test-cases`** → (CR khi có thay đổi)

## Đầu vào

| Nguồn | Dùng để |
|---|---|
| `docs/{feature}/frd/{feature}-frd.md` | **Nguồn chính:** luồng chính + rẽ nhánh (mỗi nhánh ≥ 1 TC), mục Dữ liệu (giới hạn → giá trị biên), mục Thông báo (câu nguyên văn), bảng chuyển trạng thái |
| `docs/{feature}/userstories/{feature}-userstories.md` | AC — mỗi AC ≥ 1 TC; bảng ví dụ trong AC → dữ liệu test |
| `docs/_product/srs/{product}-srs.md` | Bảng lỗi & ngoại lệ (mỗi dòng của feature ≥ 1 TC), NFR đo được (thời gian chờ …), MSG |
| `docs/{feature}/diagrams/{feature}-states.md` (nếu có) | Chuyển hợp lệ + chuyển bị cấm → TC trạng thái; cách dựng điều kiện trước |
| `docs/{feature}/diagrams/{feature}-userflow.md` | `SCR-xx`, tên nút / màn theo user flow |
| `docs/{feature}/wireframes/` (nếu có) | Tên nút / ô chính xác. Chưa có → dùng tên trong FRD / user flow, không chờ |
| `docs/{feature}/discovery/{feature}-discovery.md` mục 8 | Giới hạn dữ liệu khi FRD chỉ tóm tắt |
| `docs/_shared/glossary.md` | Thuật ngữ, bảng mã |
| `docs/{feature}/test/testcases/` (nếu đã có) | Chế độ cập nhật |

Thiếu FRD → dừng, gợi ý `/frd {feature}`. Thiếu user story → dừng, gợi ý `/user-story {feature}`. Chức năng FRD còn `Q` chặn hoặc FR `[chi tiết hoá sau]` → không viết TC cho phần đó, ghi lý do ở ma trận.

## Đầu ra

Thư mục `docs/{feature}/test/testcases/`, mỗi file có bản `.en.md`, theo `testcases-template.md` (cùng thư mục skill):

| File | Nội dung |
|---|---|
| `{feature}-testcases.md` | **File tổng:** tổng quan theo chức năng, ma trận phủ (FR → US AC → TC; nhánh FRD, dòng lỗi SRS, MSG → TC), bảng **Cần bổ sung**, câu hỏi mở |
| `{feature}-testcases-{f}.md` | Test case của **1 chức năng F**, `{f}` = mã F dạng slug: `f1-01`, `f2-01` |
| `{feature}-testcases.html` + `.en.html` | **Trang review cho BA** — sinh bằng `node _scripts/render-testcases.js docs/{feature}/test/testcases`, không viết tay: bảng 1 dòng / TC, bấm để mở bước; lọc theo chức năng, loại, ưu tiên, cách chạy, chưa sẵn sàng; "Cần BA cấp" tô màu; tab Cần bổ sung, tab File tổng |

File `.md` là bản gốc; HTML chỉ để xem, sửa `.md` rồi sinh lại.

Cập nhật kèm (cả 2 bản): cột "Test case" ở `feature-list.md` mục 4 (✅ đủ TC, không còn TC chưa sẵn sàng · ◐ còn TC chưa sẵn sàng / chưa viết hết); mã `TC-xxx` vào bảng mã của `glossary.md` (lần chạy đầu).

Có tham số F (`/test-cases expense-tracking F1.01 F1.02`) → chỉ làm các chức năng đó; file tổng cập nhật phần liên quan. Feature lớn nên làm theo đợt vài chức năng một lần.

## Mã định danh

| Mã | Quy tắc |
|---|---|
| `TC-xxx` | 3 chữ số, **liên tục toàn sản phẩm** (như FR / US) — lấy số tiếp theo của số lớn nhất ở mọi file `*-testcases*.md`. Cấp theo thứ tự chức năng F, trong mỗi F theo thứ tự: luồng chính → nhánh → biên → trạng thái → phi chức năng |

Mã đã cấp **không đánh lại, không dùng lại**. TC thêm sau lấy số tiếp theo toàn sản phẩm (không chèn giữa). TC bỏ → giữ khối, tiêu đề ghi "Đã bỏ ({lý do}, {ngày})". Dùng lại nguyên `F`, `FR`, `BR`, `MSG`, `US`, `AC`, `SCR`, `Q`, `DEC`; bước FRD viết kèm chức năng: `F1.01 bước 6a`.

## Cấu trúc một test case

Khối `#### TC-xxx — {Tiêu đề}`, rồi bảng thông tin, rồi bảng bước:

| Mục | Nội dung |
|---|---|
| Mục đích | 1 câu: kiểm điều gì, vì sao quan trọng (rủi ro). Không lặp lại tiêu đề |
| Loại | `Chính` · `Lỗi` · `Biên` · `Trạng thái` · `Phi chức năng` (EN: Happy · Error · Boundary · State · Non-functional) |
| Ưu tiên | `Cao` (Must, luồng chính, tiền / dữ liệu) · `Trung bình` (Should, nhánh lỗi thường gặp) · `Thấp` (Could, biên hiếm) |
| Cách chạy | `Tay` · `Tự động được` — tự động được khi mọi kết quả quan sát được trên màn hình; cần chờ giờ thật (8:00), tắt máy, đo thời gian, xem thông báo đẩy → `Tay` |
| Điều kiện trước | Xem "Điều kiện trước" dưới |
| Truy vết | `F1.01 bước 6a` · `US-01 AC-3` · `FR-03` · `BR-xx` · `MSG-xx` · `SCR-xx` · dòng lỗi SRS (nếu có) |
| Sẵn sàng | `Có` · `Chưa — {thiếu gì}` (khi còn "cần BA cấp") |

Bảng bước: `| Bước | Thao tác | Dữ liệu | Kết quả mong đợi |`, 1–5 bước.

### Điều kiện trước — 3 dạng

| Dạng | Khi | Ví dụ |
|---|---|---|
| `—` | Không cần trạng thái đặc biệt (ngoài đã đăng nhập, có mạng) | — |
| `{trạng thái} (tạo: {các bước}; nguồn: {mã})` | Trạng thái dựng được bằng các thao tác **đã có trong tài liệu** | `Đã có 200 giao dịch hôm nay (tạo: thêm 200 giao dịch qua F1.01; nguồn: BR-17, FR-08)` |
| `Cần BA cấp: {thiếu gì}` | Tài liệu không nói cách tạo / con số | `Cần BA cấp: tài khoản test có sẵn 50 danh mục` |

Mọi mắt xích trong "tạo:" phải có nguồn; thiếu một mắt xích → dạng 3. "Đã đăng nhập" là điều kiện chung ghi ở file tổng, không lặp ở từng TC (Q-01 chưa chốt cách đăng nhập).

## Kế hoạch phủ — chọn test case nào

Thay cho bước checklist riêng: AI dựng **kế hoạch phủ** từ nguồn, BA duyệt, rồi mới viết TC.

| Nguồn | Sinh TC | Kỹ thuật |
|---|---|---|
| Luồng chính FRD + AC `[Chính]` | ≥ 1 TC `Chính` mỗi AC | Theo luồng |
| Rẽ nhánh FRD + AC `[Lỗi]` + dòng lỗi SRS của feature | ≥ 1 TC `Lỗi` mỗi nhánh / dòng lỗi | Theo nhánh |
| AC có bảng ví dụ | Mỗi dòng có **kết quả khác nhau** → 1 TC; các dòng cùng kết quả → 1 TC, liệt kê đủ dữ liệu trong cột Dữ liệu | Phân vùng tương đương |
| Mục Dữ liệu FRD có giới hạn (số tiền, độ dài tên, số lượng 200 / 50 / 20, ngày) | TC `Biên`: đúng ngưỡng (đạt) + vượt ngưỡng 1 đơn vị (không đạt); 2 đầu nếu có khoảng | Giá trị biên |
| Điều kiện kết hợp (≥ 2 điều kiện quyết định kết quả) | 1 TC mỗi cột của bảng quyết định có ý nghĩa nghiệp vụ | Bảng quyết định |
| Sơ đồ / bảng trạng thái | 1 TC mỗi chuyển hợp lệ chưa có TC; 1 TC mỗi chuyển **bị cấm** | Chuyển trạng thái |
| NFR có con số và chạm chức năng (vd hiện danh sách ≤ 2 giây) | 1 TC `Phi chức năng`, `Cách chạy: Tay` | Đo |

Không viết TC "cho đủ": 2 TC cùng thao tác, cùng kết quả → gộp. Mỗi MSG của feature phải xuất hiện ở kết quả mong đợi của ≥ 1 TC.

## Quy tắc riêng — ĐÚNG / SAI

| | ĐÚNG | SAI |
|---|---|---|
| Một kết quả | 1 TC kiểm **1 kết quả cuối**; các bước trước là chuẩn bị | 1 TC kiểm cả "lưu được" và "hiện ở danh sách" và "tổng tháng đổi" như 3 kết quả độc lập |
| Số bước | 1–5 bước, mỗi bước 1 thao tác người dùng thấy được | 12 bước gồm cả đăng nhập, mở app |
| Thao tác | Gọi đúng tên nút / ô / màn: `Bấm "Lưu" ở SCR-02` | "Submit form", tên kỹ thuật, selector |
| Kết quả | Quan sát được + câu nguyên văn: `Hiện MSG-01 "Vui lòng nhập số tiền" tại ô số tiền; không lưu` | "Báo lỗi", "Hệ thống xử lý đúng" |
| Câu thông báo | Mã + câu gốc tiếng Việt lấy từ mục Thông báo FRD / SRS mục 7 | Viết lại câu khác nguồn |
| Dữ liệu | Giá trị thật: `50.000 đ`, `"Cà phê"`, `05/12/2026`; dữ liệu tự sinh theo quy tắc ghi rõ quy tắc: `"A" × 31 (31 ký tự, BR-xx)` | `<số tiền hợp lệ>`, dữ liệu bịa không nguồn |
| Thiếu căn cứ | `Cần BA cấp: …` trong ô + 1 dòng ở bảng Cần bổ sung; TC `Sẵn sàng: Chưa` | Tự chọn con số / câu chữ cho đủ |
| Tiêu đề | Nêu ý định + điều kiện: "Lưu khoản chi khi số tiền đúng ngưỡng 1.000 đ" | Chép nguyên AC; "Kiểm tra F1.01" |
| Ngày tháng | Ngày cụ thể kèm "hôm nay là …" ở điều kiện trước khi kết quả phụ thuộc ngày | "ngày hiện tại + 1" không nói hôm nay là ngày nào |
| Trùng lặp | Phần dùng chung (vd kiểm form F1.01 dùng lại khi sửa F1.04) viết TC ở F1.01; F1.04 chỉ TC cho phần khác, ma trận ghi "dùng chung TC-xxx" | Chép lại nguyên khối TC |

## Các bước

### Bước 1 — Chuẩn bị

1. Đọc `CLAUDE.md`, `.claude/rules/working-agreement.md`, `.claude/rules/bilingual-docs.md`, `.claude/rules/change-request.md`.
2. Kiểm đầu vào; thiếu → dừng, gợi ý skill tương ứng.
3. Chế độ:
   - **Tạo mới** — chưa có file.
   - **Cập nhật** — đã có file → chọn đúng 1 trong 3:

     | Chế độ | Khi | Làm |
     |---|---|---|
     | Bổ sung | BA vừa cấp thứ ghi trong bảng Cần bổ sung | Chỉ sửa TC `Sẵn sàng: Chưa`; giữ nguyên TC khác. Thứ BA cấp là **quy tắc / con số / câu thông báo** → cập nhật SRS / FRD trước (theo skill đó), rồi mới điền TC từ nguồn. Dữ liệu test thuần (vd tên danh mục mẫu) → điền thẳng |
     | Đồng bộ | FRD / user story đổi sau khi viết TC (so `updated`) — mặc định khi "cập nhật" | Liệt kê theo TC: thêm (nhánh / AC mới), sửa (kết quả / dữ liệu đổi), bỏ (nhánh bị bỏ → "Đã bỏ"); chỉ làm phần lệch |
     | Làm lại | Chỉ khi BA nói rõ "làm lại từ đầu" | Viết lại toàn bộ; mã cũ giữ "Đã bỏ", TC mới cấp số mới |
   - In 1 dòng so ngày: "FRD cập nhật {ngày} · user story {ngày} · test case {ngày}"; nguồn mới hơn test case → cảnh báo, đề xuất Đồng bộ.
   - File test case đã `approved` → đi qua Change Request.

### Bước 2 — Dựng kế hoạch phủ, hỏi chỗ thiếu

Đọc nguồn **một lần** → dựng kế hoạch phủ + nháp toàn bộ TC. Mỗi vòng **1 tin nhắn**, mở đầu "Đã chốt: … · Cần bạn quyết: …", tối đa 5 điểm. BA gõ `skip` → ghi `Q-xx` / "Cần BA cấp".

| Vòng | Chủ đề | AI chuẩn bị sẵn |
|---|---|---|
| 1 | **Kế hoạch phủ** | Bảng theo chức năng F: số TC theo Loại (Chính / Lỗi / Biên / Trạng thái / Phi chức năng), số `Tay` / `Tự động được`; chỗ phủ trùng đề xuất gộp; chỗ thiếu căn cứ (dữ liệu, điều kiện trước, câu thông báo) kèm đề xuất cụ thể |
| 2 | **Mẫu cách viết** | 3–5 TC đầu của chức năng đầu tiên, đủ các loại (1 Chính, 1 Lỗi, 1 Biên…) viết hoàn chỉnh trong chat để BA duyệt cách viết; sửa tối đa 3 lần rồi áp cách viết đó cho mọi TC |

### Bước 3 — Tự kiểm rồi xin ghi

- **Phủ:** mọi AC, mọi nhánh FRD, mọi dòng lỗi SRS của feature, mọi MSG của feature có ≥ 1 TC; mọi giới hạn ở mục Dữ liệu có TC biên; mọi chuyển bị cấm có TC. Ô trống ở ma trận → ghi lý do (Q chặn, `[chi tiết hoá sau]`, không kiểm được qua giao diện).
- **Rõ:** mỗi TC 1 kết quả cuối, 1–5 bước; mỗi kết quả mong đợi quan sát được; không còn `<…>`.
- **Không bịa:** mọi câu thông báo khớp nguyên văn SRS; mọi con số có nguồn (BR / FR / mục Dữ liệu); mọi "Cần BA cấp" có dòng trong bảng Cần bổ sung.
- **Đặt mình vào chỗ QA:** "Cầm TC này chạy, có phải hỏi BA gì không?" → bổ sung hoặc "Cần BA cấp".

**Xin duyệt** bằng lời văn ngắn: tạo / sửa file nào (mỗi file 2 bản); số TC theo loại, theo ưu tiên, `Tay` / `Tự động được`; số TC chưa sẵn sàng; `Q` mới; feature-list, glossary. Chờ `Y`. Ghi VI + EN cùng lượt.

### Bước 4 — Kiểm bằng script, báo xong

- Chạy `node _scripts/render-testcases.js docs/{feature}/test/testcases` — kiểm và sinh HTML cả 2 bản. Script bắt: trùng mã TC, thiếu dòng trong bảng thông tin, không có bước / quá 5 bước, còn chỗ giữ chỗ `<…>` / `{…}`, câu `MSG-xx "…"` khác nguyên văn SRS, "Cần BA cấp" lệch cột Sẵn sàng. Có ❌ → tự sửa, chạy lại tối đa 2 lần; vẫn lỗi → báo BA, chỉ rõ dòng.
- Kiểm song ngữ (`bilingual-docs.md`): mỗi file cùng số heading, số dòng bảng, số TC.
- Báo: đường dẫn file + **đường dẫn HTML để BA review**; kết quả script (lỗi / cảnh báo); số TC theo loại / ưu tiên / cách chạy; TC chưa sẵn sàng + thiếu gì; `Q` mới. Nói rõ mức nghiệp vụ (đủ nhánh, kết quả đúng) máy không kiểm — BA xác nhận trên HTML.
- Dò lan (`working-agreement.md` mục 5): chỗ thiếu căn cứ phát hiện khi viết TC thường là lỗ hổng của FRD / SRS → liệt kê, đề xuất skill sửa.
- Gợi ý bước tiếp — **không tự chạy**.

## Bản EN

Cùng số file, cùng mã TC, cùng thứ tự bước. Thao tác và kết quả dịch sang tiếng Anh; **tên nút, tên màn, câu thông báo, dữ liệu test giữ tiếng Việt** kèm bản dịch trong ngoặc: `Tap "Lưu" (Save)`, `MSG-01 "Vui lòng nhập số tiền" (Please enter an amount)`. Loại / Ưu tiên / Cách chạy / Sẵn sàng dịch: Happy · Error · Boundary · State · Non-functional; High · Medium · Low; Manual · Automatable; Yes · No — {…}.

Tên dòng / cột cố định (script đọc theo đúng các chữ này):

| VI | EN |
|---|---|
| `Mục` \| `Nội dung` | `Item` \| `Content` |
| Mục đích · Loại · Ưu tiên · Cách chạy · Điều kiện trước · Truy vết · Sẵn sàng | Purpose · Type · Priority · Run · Preconditions · Trace · Ready |
| `Bước` \| `Thao tác` \| `Dữ liệu` \| `Kết quả mong đợi` | `Step` \| `Action` \| `Data` \| `Expected result` |
| `Cần BA cấp: …` | `Need BA input: …` |

## Không làm

- Không thêm yêu cầu, không sửa FRD / AC — chỗ thiếu ghi "Cần BA cấp" và báo.
- Không viết kịch bản kiểm thử tự động, tên API, tên bảng dữ liệu, selector.
- Không viết bảng phần tử màn hình (thuộc `/wireframe`).

## Khung tài liệu

`testcases-template.md` (cùng thư mục).
