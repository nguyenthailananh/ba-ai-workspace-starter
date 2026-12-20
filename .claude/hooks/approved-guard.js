#!/usr/bin/env node
// approved-guard — chặn AI sửa tài liệu đã chốt (status: approved) khi chưa có Change Request.
//
// Chạy TRƯỚC mỗi lần Write / Edit (PreToolUse). Áp dụng cho file .md trong docs/
// (cả bản VI và bản .en.md), trừ docs/cr/ (chính các CR) và docs/_shared/history*.
//
// Được phép duy nhất 1 thao tác trên file approved — "mở khoá" để áp dụng CR:
//   Edit đổi dòng `status: approved` → `status: in-review` và thêm dòng
//   `change_request: CR-YYYYMMDD-NNN`, với CR đó có file trong docs/cr/ và đang ở
//   trạng thái `assessed` (đã phân tích ảnh hưởng, BA đã gõ "áp dụng").
// Quy trình đầy đủ: .claude/rules/change-request.md
const fs = require("fs");
const path = require("path");

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { raw += chunk; });
process.stdin.on("end", () => {
  let event = {};
  try { event = JSON.parse(raw || "{}"); } catch (e) { return; }
  run(event);
});

function statusOf(text) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text || "");
  if (!fm) return null;
  const m = /^status:\s*([^\s#]+)/m.exec(fm[1]);
  return m ? m[1].trim() : null;
}

function deny(reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: reason,
    },
  }));
}

function run(event) {
  const root = process.env.CLAUDE_PROJECT_DIR || event.cwd || process.cwd();
  const input = event.tool_input || {};
  const target = input.file_path;
  if (!target) return;

  const file = path.relative(root, path.resolve(root, target)).split(path.sep).join("/");
  if (!file.startsWith("docs/") || !file.endsWith(".md")) return;
  if (file.startsWith("docs/cr/") || file.startsWith("docs/_shared/history")) return;

  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) return;
  const current = fs.readFileSync(abs, "utf8");
  if (statusOf(current) !== "approved") return;

  // Ngoại lệ: Edit mở khoá để áp dụng một CR đã phân tích.
  const oldS = input.old_string || "";
  const newS = input.new_string || "";
  const cr = /^change_request:\s*(CR-\d{8}-\d{3})\s*$/m.exec(newS);
  // Chỉ được đổi dòng status + thêm dòng change_request, không kèm sửa nội dung khác.
  const norm = (s) => s.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "");
  const expected = norm(oldS).replace(/^status:\s*approved$/m, "status: in-review");
  const actual = norm(newS).replace(/^change_request:\s*CR-\d{8}-\d{3}\n?/m, "").replace(/\n$/, "");
  const unlock =
    event.tool_name === "Edit" &&
    /^status:\s*approved\s*$/m.test(oldS) &&
    cr &&
    actual === expected.replace(/\n$/, "");
  if (unlock) {
    const crFile = path.join(root, "docs", "cr", cr[1] + ".md");
    if (!fs.existsSync(crFile)) {
      return deny(`${file} đã approved. Không thấy docs/cr/${cr[1]}.md — tạo CR trước (xem .claude/rules/change-request.md).`);
    }
    const crStatus = statusOf(fs.readFileSync(crFile, "utf8"));
    if (crStatus !== "assessed") {
      return deny(`${cr[1]} đang ở trạng thái "${crStatus}". Chỉ mở khoá tài liệu khi CR ở "assessed" và BA đã gõ "áp dụng".`);
    }
    return; // cho phép mở khoá
  }

  deny(
    `${file} đã approved — không sửa thẳng. Lập Change Request trong docs/cr/ ` +
    `theo .claude/rules/change-request.md; khi BA gõ "áp dụng", mở khoá file bằng 1 Edit ` +
    `đổi "status: approved" → "status: in-review" kèm dòng "change_request: CR-YYYYMMDD-NNN", rồi mới sửa nội dung.`
  );
}
