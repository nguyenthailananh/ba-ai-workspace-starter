# Bilingual Docs — mọi tài liệu có 2 bản Việt + Anh

Áp dụng cho mọi skill và mọi lần ghi tay. AI vẫn trao đổi với BA bằng tiếng Việt, nhưng khi ghi tài liệu thì ghi đủ 2 bản.

## Quy ước file

| Bản | Tên file | Vai trò |
|---|---|---|
| Tiếng Việt | `{name}.md` | **Bản gốc.** Skill khác đọc bản này làm nguồn; mọi tham chiếu trỏ về bản này. |
| Tiếng Anh | `{name}.en.md` | **Bản dịch**, cùng thư mục, cùng cấu trúc. |

## Phạm vi

| Áp dụng | Không áp dụng |
|---|---|
| `README`, `CLAUDE`, `CHANGELOG` ở gốc repo | `.claude/**` (skill, rule, hook, cấu hình — viết cho AI đọc) |
| Mọi file `.md` trong `docs/`, kể cả `docs/_shared/history` | `.gitignore`, `.gitattributes`, `.gitkeep`, script |
| File HTML có chữ hiển thị → `{name}.html` + `{name}.en.html` | |

`CLAUDE.en.md` chỉ cho người đọc — Claude Code chỉ tự nạp `CLAUDE.md`, nên quy ước cho AI phải nằm trong bản VI.

## Quy tắc đồng bộ

1. **Ghi cùng lượt.** Tạo/sửa bản VI → tạo/sửa bản EN ngay trong lượt đó.
2. **Cùng cấu trúc.** Cùng số mục, thứ tự heading, bảng và số dòng bảng.
3. **Không dịch:** mã (`BR-xx`, `MSG-xx`, `Q-xx`, `DEC-xx`, `US-xx`...), số liệu, slug, đường dẫn, tên sản phẩm, lệnh skill.
4. **Câu thông báo trên app:** bản EN giữ câu tiếng Việt gốc + thêm cột bản dịch tiếng Anh.
5. **Thuật ngữ** dịch theo `docs/_shared/glossary.md`; thuật ngữ mới thêm vào glossary (cả 2 bản).
6. **Frontmatter bản EN trong `docs/`** thêm `lang: en` và `source: {file bản VI}`.
7. **Dòng chuyển ngôn ngữ** dưới tiêu đề file gốc repo và README: `> 🇻🇳 Tiếng Việt · [🇬🇧 English]({name}.en.md)` (bản EN đảo ngược).

## Xin duyệt

Khi xin BA duyệt (theo `working-agreement.md`), nói rõ sẽ ghi **2 file**. BA duyệt 1 lần cho cả cặp; khi sửa file có sẵn chỉ cần cho xem thay đổi của bản VI.

## Lịch sử tài liệu

Hook `doc-history.js` bỏ qua `*.en.md` và ghi mỗi sự kiện vào cả `history.md` (ghi chú: biến `DOC_NOTE`) và `history.en.md` (ghi chú: `DOC_NOTE_EN`). `CHANGELOG.md` + `.en.md` (mốc phiên bản) cập nhật tay, cả 2 cùng lúc.

## Kiểm tra trước khi báo xong

Mọi `{name}.md` thuộc phạm vi vừa tạo/sửa đều có `{name}.en.md` cùng thư mục, cùng số heading.
