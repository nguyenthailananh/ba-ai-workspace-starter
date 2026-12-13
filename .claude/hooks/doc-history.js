#!/usr/bin/env node
// doc-history — ghi lịch sử tài liệu sau mỗi lần AI tạo/sửa file trong docs/.
//
// Ghi 1 dòng vào 2 file song ngữ:
//   docs/_shared/history.md     (VI)
//   docs/_shared/history.en.md  (EN)
// Cột: Ngày | Thao tác (Tạo/Sửa) | File | Người | Ghi chú
//
// Ghi chú lấy từ biến môi trường DOC_NOTE (VI) / DOC_NOTE_EN (EN); thiếu → để trống.
// Bỏ qua: bản dịch *.en.md (1 sự kiện = 1 dòng), thư mục docs/_shared/, file không phải .md.
// Tắt hook: DOC_HISTORY=off
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// Đọc stdin kiểu bất đồng bộ — readFileSync(0) trên Windows + Node 12 hay lỗi EOF với pipe.
let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { raw += chunk; });
process.stdin.on("end", () => {
  let event = {};
  try { event = JSON.parse(raw || "{}"); } catch (e) { return; }
  run(event);
});

function run(event) {
if (process.env.DOC_HISTORY === "off") return;

const root = process.env.CLAUDE_PROJECT_DIR || event.cwd || process.cwd();
const target = (event.tool_input || {}).file_path;
if (!target) return;

const file = path.relative(root, path.resolve(root, target)).split(path.sep).join("/");
const skip =
  !file.startsWith("docs/") ||
  !file.endsWith(".md") ||
  file.endsWith(".en.md") ||
  file.startsWith("docs/_shared/") ||
  !fs.existsSync(path.join(root, file));
if (skip) return;

const now = new Date();
const two = (n) => (n < 10 ? "0" : "") + n;
const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

let who = "";
try { who = execSync("git config user.name", { cwd: root }).toString().trim(); } catch (e) {}
who = who ? "@" + who : "unknown";

const isCreate = event.tool_name === "Write";
const clean = (s) => String(s || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim();

const targets = [
  {
    log: "docs/_shared/history.md",
    action: isCreate ? "Tạo / ghi lại" : "Sửa",
    note: clean(process.env.DOC_NOTE),
    head: "# Lịch sử tài liệu\n\n> 🇻🇳 Tiếng Việt · [🇬🇧 English](history.en.md)\n\n> Tự động ghi bởi hook `.claude/hooks/doc-history.js` — mới nhất ở cuối. Không sửa tay.\n\n| Ngày | Thao tác | File | Người | Ghi chú |\n|---|---|---|---|---|\n",
  },
  {
    log: "docs/_shared/history.en.md",
    action: isCreate ? "Create / rewrite" : "Edit",
    note: clean(process.env.DOC_NOTE_EN || process.env.DOC_NOTE),
    head: "# Document History\n\n> [🇻🇳 Tiếng Việt](history.md) · 🇬🇧 English\n\n> Written automatically by hook `.claude/hooks/doc-history.js` — newest last. Do not edit by hand.\n\n| Date | Action | File | Author | Note |\n|---|---|---|---|---|\n",
  },
];

for (const t of targets) {
  const p = path.join(root, t.log);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  if (!fs.existsSync(p) || !fs.readFileSync(p, "utf8").trim()) fs.writeFileSync(p, t.head);
  const row = `| ${day} | ${t.action} | \`${file}\` | ${who} | ${t.note} |`;
  const existing = fs.readFileSync(p, "utf8").split(/\r?\n/);
  if (existing[existing.length - 1] === row || existing[existing.length - 2] === row) continue; // chống ghi trùng liên tiếp
  fs.appendFileSync(p, row + "\n");
}
}
