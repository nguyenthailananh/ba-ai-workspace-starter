---
type: userstories
feature: {feature}
status: draft
updated: {YYYY-MM-DD}
sources:
  - docs/_product/srs/{product}-srs.md
  - docs/{feature}/diagrams/{feature}-userflow.md
  - docs/{feature}/wireframes/   # nếu có
---

# {Tên feature} — User Stories

> Bản nháp backlog: đủ để đội phát triển đọc và ước lượng, cần refinement trước khi nhận việc.

## 1. Bảng tổng

| Mã | Tên story | FR | SCR | Ưu tiên | Flow | Sẵn sàng |
|---|---|---|---|---|---|---|
| US-xx | {Động từ + đối tượng} | FR-xx, FR-yy | SCR-xx | Must / Should / Could | Flow n | Có / Chưa — Q-xx |

## 2. Story theo flow

### Flow {n} — {Tên flow theo user flow}

#### US-xx — {Tên story}

**Là** {vai trò}, **tôi muốn** {việc} **để** {lợi ích}.

| Mục | Nội dung |
|---|---|
| Chức năng | F{x.yy} — {tên} |
| Yêu cầu | FR-xx, FR-yy |
| Màn hình | SCR-xx, SCR-yy |
| Quy tắc | BR-xx |
| Thông báo | MSG-xx, MSG-yy |
| Ràng buộc | NFR-xx — {1 câu, chỉ khi ảnh hưởng trực tiếp} |
| Phụ thuộc | US-xx / — |

**Ngữ cảnh:** {1–3 câu: người dùng đang ở đâu, vì sao cần việc này. Bỏ nếu câu story đã đủ.}

**Tiêu chí chấp nhận**

**AC-1 [Chính] — FR-xx**

```gherkin
Given {bối cảnh}
When {người dùng làm gì}
Then {kết quả quan sát được}
And {kết quả thêm}
```

**AC-2 [Lỗi] — FR-xx, BR-xx, MSG-xx**

```gherkin
Given {bối cảnh}
When {thao tác gây lỗi}
Then hiện MSG-xx "{câu thông báo gốc tiếng Việt}"
And {không lưu / giữ nguyên gì}
```

**AC-3 [Chính] — FR-xx** (nhiều giá trị cùng hành vi)

```gherkin
Given {bối cảnh}
When {thao tác với <giá trị>}
Then {kết quả với <kết quả>}
```

| giá trị | kết quả |
|---|---|
| {…} | {…} |

**Câu hỏi mở:** Q-xx — {…} / Không có

---

## 3. Ma trận FR → US

| FR | Nội dung ngắn | US | Ghi chú |
|---|---|---|---|
| FR-xx | {…} | US-xx, US-yy | |
| FR-zz | {…} | — | `[chi tiết hoá sau]` — chưa viết story |

## 4. Câu hỏi mở

| Mã | Câu hỏi | Story bị chặn | Ai trả lời |
|---|---|---|---|
| Q-xx | {…} | US-xx | BA / PO |
