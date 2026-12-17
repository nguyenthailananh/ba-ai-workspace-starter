#!/usr/bin/env node
// Kiểm tra + sinh file HTML xem sơ đồ cho các file .md có khối ```mermaid / ```plantuml.
// Dùng:  node _scripts/render-diagrams.js <file.md | thư mục> [...] [--check]
//   - x.md     → x.html      (giao diện tiếng Việt)
//   - x.en.md  → x.en.html   (giao diện tiếng Anh)
//   - --check  : chỉ kiểm tra, không sinh HTML
// Exit 1 nếu có lỗi (❌). Cảnh báo (⚠️) không chặn.
// Mermaid vẽ trong trình duyệt (cần Internet để tải thư viện); PlantUML lấy ảnh từ server plantuml.com.
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const MERMAID_CDN = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
const PLANTUML_SERVER = 'https://www.plantuml.com/plantuml';

// ---------- Thu thập file ----------

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === 'node_modules' || e.name === '.git') return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.md$/i.test(e.name)) {
      const t = fs.readFileSync(p, 'utf8');
      if (/^```(mermaid|plantuml|puml)\s*$/m.test(t)) out.push(p);
    }
  });
  return out;
}

// ---------- Đọc file .md ----------

function parseDoc(text) {
  text = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  // Bỏ phần trong <!-- --> nhưng giữ số dòng
  text = text.replace(/<!--[\s\S]*?-->/g, function (m) { return m.replace(/[^\n]/g, ' '); });
  const lines = text.split('\n');
  const fm = {};
  let i = 0;
  if (lines[0] === '---') {
    for (i = 1; i < lines.length && lines[i] !== '---'; i++) {
      const m = lines[i].match(/^(\w+):\s*(.*)$/);
      if (m) fm[m[1]] = m[2].trim();
    }
    i++;
  }
  let title = '';
  let heading = '';
  const blocks = [];
  for (; i < lines.length; i++) {
    const h = lines[i].match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      if (h[1].length === 1 && !title) title = h[2].trim();
      else heading = h[2].trim();
      continue;
    }
    const f = lines[i].match(/^```(mermaid|plantuml|puml)\s*$/);
    if (!f) continue;
    const start = i + 1;
    const code = [];
    for (i = i + 1; i < lines.length && !/^```\s*$/.test(lines[i]); i++) code.push(lines[i]);
    blocks.push({ lang: f[1] === 'mermaid' ? 'mermaid' : 'plantuml', code: code.join('\n'), line: start + 1, heading: heading });
  }
  return { fm: fm, title: title, blocks: blocks };
}

// ---------- Kiểm tra ----------
// level: 'label' = Mức 2 (nhãn an toàn cho trình hiển thị), 'struct' = Mức 3 (cấu trúc đúng loại sơ đồ)
// sev: 'error' chặn, 'warn' chỉ cảnh báo

function issue(list, sev, level, line, msg, fix) { list.push({ sev: sev, level: level, line: line, msg: msg, fix: fix }); }

const SAFE_LABEL = /^[\p{L}\p{M}\p{N}\s.,_\-!]*$/u;

function mermaidKind(lines) {
  let inCfg = false;
  for (let k = 0; k < lines.length; k++) {
    const t = lines[k].trim();
    if (t === '---') { inCfg = !inCfg; continue; }
    if (inCfg || !t || t.indexOf('%%') === 0) continue;
    const w = t.split(/\s+/)[0];
    if (w === 'flowchart' || w === 'graph') return 'flowchart';
    if (w === 'stateDiagram-v2' || w === 'stateDiagram') return 'state';
    return w;
  }
  return '';
}

function lintCommonMermaid(lines, base, out) {
  lines.forEach(function (l, k) {
    if (/&quot;/.test(l)) issue(out, 'error', 'label', base + k, 'Có `&quot;` — dấu ngoặc kép đã bị đổi thành mã HTML', 'viết lại thành dấu " thường');
    else if (/&(amp|lt|gt|#\d+);/.test(l)) issue(out, 'error', 'label', base + k, 'Có mã HTML (&amp; &lt; &gt;…) trong nhãn — nhiều trình hiển thị báo lỗi', 'thay & bằng "và", < > bằng chữ');
  });
}

const OPENERS = [
  ['(((', ')))'], ['[[', ']]'], ['[(', ')]'], ['((', '))'], ['([', '])'], ['{{', '}}'],
  ['[/', '/]'], ['[\\', '\\]'], ['[', ']'], ['(', ')'], ['{', '}']
];

function lintFlowchart(lines, base, out) {
  const nodes = {}; // id -> {decision, line}
  const edges = []; // {from, to, labeled, line}
  const ID = '[\\p{L}\\p{N}_]+';
  const SKIP = /^(subgraph|end|classDef|class|style|linkStyle|click|direction|flowchart|graph)\b/;
  lines.forEach(function (raw, k) {
    const ln = base + k;
    let l = raw.trim();
    if (!l || l.indexOf('%%') === 0) return;
    if (/^subgraph\b/.test(l)) {
      const m = l.match(/^subgraph\s+[^\[]*\[(.*)\]\s*$/);
      if (m && !/^".*"$/.test(m[1].trim()) && !SAFE_LABEL.test(m[1])) issue(out, 'error', 'label', ln, 'Tên nhóm (subgraph) có ký tự đặc biệt nhưng chưa đặt trong ngoặc kép', 'subgraph id["' + m[1] + '"]');
      return;
    }
    if (SKIP.test(l)) return;
    // Nhãn trên mũi tên |...|
    l = l.replace(/\|([^|]*)\|/g, function (m0, lab) {
      checkLabel(lab, ln, 'Nhãn mũi tên', '|"' + lab.replace(/^"|"$/g, '') + '"|');
      return '|_|';
    });
    if (/(^|\s)--\s+[^\s>\-|][^>]*-->/.test(l) || /(^|\s)-\.\s+[^>]*\.->/.test(l)) {
      issue(out, 'warn', 'label', ln, 'Nhãn mũi tên viết kiểu `-- nhãn -->`', 'đổi sang `-->|"nhãn"|`');
    }
    // Nút có hình dạng: id[...], id{...}, ...
    let rest = '';
    let pos = 0;
    const re = new RegExp('(' + ID + ')\\s*(?=[\\[\\(\\{])', 'gu');
    let m;
    while ((m = re.exec(l)) !== null) {
      if (m.index < pos) continue;
      const id = m[1];
      let j = m.index + m[0].length;
      let op = null;
      for (let o = 0; o < OPENERS.length; o++) if (l.substr(j, OPENERS[o][0].length) === OPENERS[o][0]) { op = OPENERS[o]; break; }
      if (!op) continue;
      j += op[0].length;
      let label;
      let end;
      if (l[j] === '"') {
        const q = l.indexOf('"', j + 1);
        if (q < 0) { issue(out, 'error', 'label', ln, 'Nhãn của nút `' + id + '` thiếu dấu " đóng', ''); break; }
        label = l.slice(j + 1, q);
        const after = l.slice(q + 1);
        const closeAt = after.indexOf(op[1]);
        if (closeAt < 0) { issue(out, 'error', 'label', ln, 'Nút `' + id + '` thiếu ký tự đóng ' + op[1], ''); break; }
        if (after.slice(0, closeAt).trim() !== '') issue(out, 'error', 'label', ln, 'Nhãn của nút `' + id + '` có dấu " lồng bên trong', 'bỏ dấu " bên trong, dùng <b>…</b> để nhấn mạnh');
        end = q + 1 + closeAt + op[1].length;
      } else {
        const c = l.indexOf(op[1], j);
        if (c < 0) { issue(out, 'error', 'label', ln, 'Nút `' + id + '` thiếu ký tự đóng ' + op[1], ''); break; }
        label = l.slice(j, c);
        checkLabel(label, ln, 'Nhãn nút `' + id + '`', id + op[0] + '"' + label + '"' + op[1]);
        end = c + op[1].length;
      }
      if (!nodes[id]) nodes[id] = { decision: op[0] === '{', line: ln };
      else if (op[0] === '{') nodes[id].decision = true;
      rest += l.slice(pos, m.index) + id;
      pos = end;
      re.lastIndex = end;
    }
    rest += l.slice(pos);
    rest = rest.replace(/:::[\w-]+/g, '');
    // Tách theo mũi tên
    const arrow = /\s*<?(?:-{2,}|={2,}|-\.+-|~{3})(?:>|o\b|x\b)?\s*(\|_\|)?\s*/g;
    const segs = [];
    const labeled = [];
    let last = 0;
    let a;
    while ((a = arrow.exec(rest)) !== null) {
      if (a[0] === '') { arrow.lastIndex++; continue; }
      segs.push(rest.slice(last, a.index));
      labeled.push(!!a[1]);
      last = arrow.lastIndex;
    }
    segs.push(rest.slice(last));
    const ids = segs.map(function (s) {
      return s.split('&').map(function (p) { const mm = p.trim().match(new RegExp('^' + ID, 'u')); return mm ? mm[0] : null; }).filter(Boolean);
    });
    ids.forEach(function (g) { g.forEach(function (id) { if (!nodes[id]) nodes[id] = { decision: false, line: ln }; }); });
    for (let s = 0; s + 1 < ids.length; s++) {
      ids[s].forEach(function (f) { ids[s + 1].forEach(function (t) { edges.push({ from: f, to: t, labeled: labeled[s], line: ln }); }); });
    }
  });

  function checkLabel(label, ln, what, fix) {
    const t = label.trim();
    if (/^".*"$/.test(t)) {
      if (t.slice(1, -1).indexOf('"') >= 0) issue(out, 'error', 'label', ln, what + ' có dấu " lồng bên trong', 'bỏ dấu " bên trong');
      return;
    }
    const plain = t.replace(/<br\s*\/?>/g, ' ').replace(/<\/?(b|i)>/g, '');
    if (!SAFE_LABEL.test(plain)) issue(out, 'error', 'label', ln, what + ' có ký tự đặc biệt nhưng chưa đặt trong ngoặc kép: ' + t, fix);
  }

  out.edges = edges;
  if (!edges.length) return;
  Object.keys(nodes).forEach(function (id) {
    const outE = edges.filter(function (e) { return e.from === id; });
    const inE = edges.filter(function (e) { return e.to === id; });
    if (nodes[id].decision) {
      if (outE.length < 2) issue(out, 'error', 'struct', nodes[id].line, 'Nút quyết định `' + id + '` chỉ có ' + outE.length + ' nhánh ra', 'thêm nhánh còn lại (vd Có / Không)');
      else if (outE.some(function (e) { return !e.labeled; })) issue(out, 'warn', 'struct', nodes[id].line, 'Nhánh ra từ nút quyết định `' + id + '` chưa có nhãn', 'ghi nhãn từng nhánh, vd -->|"Có"|');
    }
    if (!outE.length && !inE.length) issue(out, 'warn', 'struct', nodes[id].line, 'Nút `' + id + '` không nối với nút nào', 'nối vào luồng hoặc bỏ');
  });
}

function lintState(lines, base, out) {
  const states = {};
  let hasStart = false;
  let depth = 0;
  lines.forEach(function (raw, k) {
    const ln = base + k;
    const l = raw.trim();
    if (!l || l.indexOf('%%') === 0 || /^(stateDiagram|note|direction|classDef|class)\b/.test(l)) return;
    if (/\{\s*$/.test(l)) { depth++; const m = l.match(/^state\s+(?:".*"\s+as\s+)?(\S+)/); if (m) { states[m[1]] = states[m[1]] || { out: 0, inn: 0, line: ln, composite: true }; states[m[1]].composite = true; } return; }
    if (l === '}') { depth--; return; }
    const t = l.match(/^(\S+)\s*-->\s*([^:\s]+)\s*(?::\s*(.*))?$/);
    if (!t) { const d = l.match(/^state\s+(?:".*"\s+as\s+)?(\S+)/); if (d && !states[d[1]]) states[d[1]] = { out: 0, inn: 0, line: ln }; return; }
    if (t[3] !== undefined && t[3].indexOf(';') >= 0) issue(out, 'error', 'label', ln, 'Nhãn chuyển trạng thái có dấu `;` — phần sau `;` sẽ thành ô rác', 'thay `;` bằng `,` hoặc rút gọn nhãn');
    if (t[1] === '[*]') { if (depth === 0) hasStart = true; }
    else { states[t[1]] = states[t[1]] || { out: 0, inn: 0, line: ln }; states[t[1]].out++; }
    if (t[2] !== '[*]') { states[t[2]] = states[t[2]] || { out: 0, inn: 0, line: ln }; states[t[2]].inn++; }
    else if (t[1] !== '[*]') states[t[1]].toEnd = true;
    if (t[1] === '[*]' && t[2] !== '[*]') states[t[2]].fromStart = true;
  });
  if (!hasStart) issue(out, 'warn', 'struct', base, 'Chưa có trạng thái bắt đầu `[*] --> …`', 'thêm [*] --> {trạng thái đầu}');
  Object.keys(states).forEach(function (s) {
    const st = states[s];
    if (st.composite) return;
    if (!st.out && !st.toEnd) issue(out, 'warn', 'struct', st.line, 'Trạng thái `' + s + '` không có lối ra', 'nếu là trạng thái cuối thì thêm `' + s + ' --> [*]`');
    if (!st.inn && !st.fromStart) issue(out, 'warn', 'struct', st.line, 'Không có đường nào đi vào trạng thái `' + s + '`', 'kiểm tra lại, có thể thiếu chuyển trạng thái');
  });
}

function lintSequence(lines, base, out) {
  const declared = {};
  const used = {};
  let depth = 0;
  lines.forEach(function (raw, k) {
    const ln = base + k;
    const l = raw.trim();
    if (!l || l.indexOf('%%') === 0) return;
    const d = l.match(/^(participant|actor)\s+(\S+)/);
    if (d) { declared[d[2]] = true; return; }
    if (/^(alt|opt|loop|par|critical|break|rect|box)\b/.test(l)) { depth++; return; }
    if (l === 'end') { depth--; if (depth < 0) { issue(out, 'error', 'struct', ln, 'Thừa `end` (không có alt/opt/loop tương ứng)', ''); depth = 0; } return; }
    const m = l.match(/^([^\s:+-]+?)\s*(?:<<)?-{1,2}(?:>>|>|x|\))[+-]?\s*([^\s:]+)\s*:(.*)$/);
    if (m) {
      if (!used[m[1]]) used[m[1]] = ln;
      if (!used[m[2]]) used[m[2]] = ln;
      if (m[3].indexOf(';') >= 0) issue(out, 'error', 'label', ln, 'Nội dung tin nhắn có dấu `;` — dễ làm vỡ sơ đồ', 'thay `;` bằng `,`');
    }
  });
  if (depth > 0) issue(out, 'error', 'struct', base, 'Thiếu ' + depth + ' dòng `end` cho alt/opt/loop', 'thêm `end`');
  Object.keys(used).forEach(function (p) {
    if (!declared[p]) issue(out, 'warn', 'struct', used[p], '`' + p + '` chưa khai báo participant/actor', 'thêm `participant ' + p + ' as Tên hiển thị` ở đầu');
  });
}

function lintEr(lines, base, out) {
  lines.forEach(function (raw, k) {
    const m = raw.trim().match(/^\S+\s+[|o}{]{2}(?:--|\.\.)[|o}{]{2}\s+\S+\s*:\s*(.*)$/);
    if (m && !/^".*"$/.test(m[1].trim())) issue(out, 'error', 'label', base + k, 'Nhãn quan hệ chưa đặt trong ngoặc kép', ': "' + m[1].trim() + '"');
  });
}

function lintMindmap(lines, base, out) {
  lines.forEach(function (raw, k) {
    const t = raw.trim();
    if (!t || t === 'mindmap' || t.indexOf('%%') === 0 || t.indexOf('::') === 0) return;
    const shaped = /^[\p{L}\p{N}_]*\s*(\[|\(\(|\(|\{\{|\)\)|\))".*"(\]|\)\)|\)|\}\}|\(\()$/u.test(t);
    if (!shaped && /[\[\](){}"]/.test(t)) issue(out, 'error', 'label', base + k, 'Nhánh mindmap có ngoặc/dấu " nhưng chưa theo dạng id["…"]', 'viết lại: n1["' + t.replace(/"/g, '') + '"]');
  });
}

function lintMermaid(b, docType) {
  const out = [];
  const lines = b.code.split('\n');
  lintCommonMermaid(lines, b.line, out);
  b.kind = mermaidKind(lines);
  if (b.kind === 'flowchart') lintFlowchart(lines, b.line, out);
  else if (b.kind === 'state') lintState(lines, b.line, out);
  else if (b.kind === 'sequenceDiagram') lintSequence(lines, b.line, out);
  else if (b.kind === 'erDiagram') lintEr(lines, b.line, out);
  else if (b.kind === 'mindmap') lintMindmap(lines, b.line, out);
  if (docType === 'diagram-context' && b.kind === 'flowchart') lintContextLayout(lines, b.line, out);
  delete out.edges;
  return out;
}

// Sơ đồ context: giữ hình thoáng, không chồng chữ (diagram-context/SKILL.md)
const CTX_MAX_EDGES = 8;
const CTX_MAX_LINE = 28;
function lintContextLayout(lines, base, out) {
  const edges = out.edges || [];
  const pairs = {};
  edges.forEach(function (e) {
    const k = [e.from, e.to].sort().join(' ↔ ');
    (pairs[k] = pairs[k] || []).push(e);
  });
  Object.keys(pairs).forEach(function (k) {
    if (pairs[k].length > 1) issue(out, 'warn', 'struct', pairs[k][1].line, 'Có ' + pairs[k].length + ' mũi tên giữa ' + k + ' — nhãn sẽ chồng lên nhau', 'gộp thành 1 mũi tên (2 chiều dùng <-->), nhãn tóm tắt, chi tiết để bảng');
  });
  if (edges.length > CTX_MAX_EDGES) issue(out, 'warn', 'struct', base, 'Sơ đồ có ' + edges.length + ' mũi tên (tối đa ' + CTX_MAX_EDGES + ') — dễ rối', 'gộp mũi tên cùng cặp nút hoặc tách thành 2 mục');
  lines.forEach(function (raw, k) {
    const re = /\|"([^"]*)"\|/g;
    let m;
    while ((m = re.exec(raw)) !== null) {
      const parts = m[1].split(/<br\s*\/?>/);
      if (parts.length > 2 || parts.some(function (p) { return p.trim().length > CTX_MAX_LINE; })) {
        issue(out, 'warn', 'struct', base + k, 'Nhãn mũi tên dài: "' + m[1] + '"', 'tối đa 2 dòng, mỗi dòng ≤ ' + CTX_MAX_LINE + ' ký tự; chi tiết để bảng');
      }
    }
  });
}

const UC_MAX = 8;
const UC_MAX_ACTORS = 3;
function lintPlantuml(b) {
  const out = [];
  const lines = b.code.split('\n');
  const nonEmpty = lines.map(function (l, k) { return { t: l.trim(), ln: b.line + k }; }).filter(function (x) { return x.t && x.t[0] !== "'"; });
  if (!nonEmpty.length || !/^@startuml/.test(nonEmpty[0].t)) issue(out, 'error', 'struct', b.line, 'Thiếu `@startuml` ở dòng đầu', 'thêm @startuml');
  if (!nonEmpty.length || !/^@enduml/.test(nonEmpty[nonEmpty.length - 1].t)) issue(out, 'error', 'struct', b.line + lines.length - 1, 'Thiếu `@enduml` ở dòng cuối', 'thêm @enduml');
  const isUsecase = nonEmpty.some(function (x) { return /^(actor|usecase)\b/.test(x.t) || /^\(.*\)/.test(x.t); });
  const isActivity = nonEmpty.some(function (x) { return /^(start|stop)$/.test(x.t) || /^:/.test(x.t); });
  b.kind = isActivity ? 'activity' : isUsecase ? 'usecase' : 'plantuml';

  if (isUsecase) {
    nonEmpty.forEach(function (x) {
      if (/<<\s*(include|extend)\s*>>/.test(x.t) && !/\.\.>|<\.\./.test(x.t)) issue(out, 'error', 'struct', x.ln, 'Quan hệ include/extend phải là nét đứt `..>`', 'vd: (A) ..> (B) : <<include>>');
      if (/\.\.>|<\.\./.test(x.t) && !/<<\s*(include|extend)\s*>>/.test(x.t) && !/^note\b/.test(x.t)) issue(out, 'warn', 'struct', x.ln, 'Nét đứt `..>` nhưng không ghi <<include>> / <<extend>>', 'ghi rõ loại quan hệ, hoặc dùng `--` nếu là actor nối use case');
    });
    // Dễ đọc (diagram-usecase/SKILL.md): ít use case, ít vai trò, không lồng khung
    const ucCount = nonEmpty.filter(function (x) { return /^usecase\b/.test(x.t); }).length;
    const actorCount = nonEmpty.filter(function (x) { return /^actor\b/.test(x.t); }).length;
    const boxes = nonEmpty.filter(function (x) { return /^(rectangle|package)\b.*\{\s*$/.test(x.t); }).length;
    if (ucCount > UC_MAX) issue(out, 'warn', 'struct', b.line, 'Hình có ' + ucCount + ' use case (tối đa ' + UC_MAX + ') — đường nối sẽ chồng chéo', 'tách mỗi nhóm chức năng 1 mục');
    if (actorCount > UC_MAX_ACTORS) issue(out, 'warn', 'struct', b.line, 'Hình có ' + actorCount + ' vai trò (tối đa ' + UC_MAX_ACTORS + ')', 'chỉ giữ vai trò liên quan tới nhóm chức năng của mục này');
    if (boxes > 1) issue(out, 'warn', 'struct', b.line, 'Có ' + boxes + ' khung lồng nhau', 'mỗi mục 1 khung ranh giới; tách module ra mục riêng');
  }
  if (isActivity) {
    const pairs = [
      [/^if\s*\(/, /^endif\b|^end if\b/, 'if', 'endif'],
      [/^while\s*\(/, /^endwhile\b|^end while\b/, 'while', 'endwhile'],
      [/^repeat\s*$|^repeat\s*:/, /^repeat\s+while\b/, 'repeat', 'repeat while'],
      [/^fork\s*$/, /^end\s*fork\b|^end\s*merge\b/, 'fork', 'end fork'],
      [/^split\s*$/, /^end\s*split\b/, 'split', 'end split']
    ];
    pairs.forEach(function (p) {
      let n = 0;
      nonEmpty.forEach(function (x) { if (p[0].test(x.t)) n++; else if (p[1].test(x.t)) n--; });
      if (n !== 0) issue(out, 'error', 'struct', b.line, 'Số `' + p[2] + '` và `' + p[3] + '` không khớp (lệch ' + n + ')', 'đóng đủ mỗi `' + p[2] + '` bằng `' + p[3] + '`');
    });
    if (!nonEmpty.some(function (x) { return x.t === 'start'; })) issue(out, 'error', 'struct', b.line, 'Luồng thiếu `start`', 'thêm start sau lane đầu tiên');
    if (!nonEmpty.some(function (x) { return x.t === 'stop' || x.t === 'end'; })) issue(out, 'error', 'struct', b.line, 'Luồng thiếu `stop` / `end`', 'thêm stop ở mọi điểm kết thúc');
    nonEmpty.forEach(function (x) {
      if (/^(if|elseif)\s*\(.*\)\s*then\s*$/.test(x.t)) issue(out, 'warn', 'struct', x.ln, 'Nhánh `then` chưa có nhãn', 'vd: if (Hợp lệ?) then (Có)');
    });
    // Bước :...; chưa đóng
    let open = null;
    nonEmpty.forEach(function (x) {
      if (open === null && x.t[0] === ':') open = x.ln;
      if (open !== null && /[;|<>\]}\/]$/.test(x.t)) open = null;
    });
    if (open !== null) issue(out, 'error', 'struct', open, 'Bước bắt đầu bằng `:` chưa kết thúc bằng `;`', 'thêm ; cuối bước');
    const lanes = {};
    let firstLaneAt = -1;
    nonEmpty.forEach(function (x, idx) { const m = x.t.match(/^\|(?:#\w+\|)?([^|]+)\|$/); if (m) { lanes[m[1].trim()] = true; if (firstLaneAt < 0) firstLaneAt = idx; } });
    const laneCount = Object.keys(lanes).length;
    if (laneCount > 0) {
      const firstStep = nonEmpty.findIndex(function (x) { return x.t === 'start' || x.t[0] === ':'; });
      if (firstStep >= 0 && firstStep < firstLaneAt) issue(out, 'warn', 'struct', nonEmpty[firstStep].ln, 'Bước đầu tiên nằm ngoài lane', 'đặt |Vai trò| trước start');
      if (laneCount < 3) issue(out, 'warn', 'struct', b.line, 'Swimlane chỉ có ' + laneCount + ' vai trò', 'cân nhắc /diagram-activity (Mermaid) — diagram-selection.md mục 2');
    }
  }
  return out;
}

// ---------- PlantUML encode (deflate + bảng mã 64 ký tự của PlantUML) ----------

function enc6(b) {
  if (b < 10) return String.fromCharCode(48 + b);
  b -= 10; if (b < 26) return String.fromCharCode(65 + b);
  b -= 26; if (b < 26) return String.fromCharCode(97 + b);
  b -= 26; return b === 0 ? '-' : '_';
}
function enc3(b1, b2, b3) {
  return enc6(b1 >> 2) + enc6(((b1 & 0x3) << 4) | (b2 >> 4)) + enc6(((b2 & 0xF) << 2) | (b3 >> 6)) + enc6(b3 & 0x3F);
}
function plantumlEncode(text) {
  const d = zlib.deflateRawSync(Buffer.from(text, 'utf8'), { level: 9 });
  let r = '';
  for (let i = 0; i < d.length; i += 3) {
    r += enc3(d[i], i + 1 < d.length ? d[i + 1] : 0, i + 2 < d.length ? d[i + 2] : 0);
  }
  return r;
}

// ---------- Sinh HTML ----------

const UI = {
  vi: { src: 'Nguồn', status: 'Trạng thái', updated: 'Cập nhật', code: 'Mã nguồn sơ đồ', open: 'Mở / sửa trên plantuml.com', other: 'English', err: 'Sơ đồ bị lỗi cú pháp', offline: 'Không tải được thư viện Mermaid — cần kết nối Internet.', note: 'Tự sinh từ file .md — không sửa tay. Sinh lại: node _scripts/render-diagrams.js', puml: 'Ảnh PlantUML lấy từ plantuml.com — cần Internet. Nếu ảnh có chữ "Syntax Error" là mã sai.' },
  en: { src: 'Source', status: 'Status', updated: 'Updated', code: 'Diagram source', open: 'Open / edit on plantuml.com', other: 'Tiếng Việt', err: 'Diagram syntax error', offline: 'Could not load the Mermaid library — an Internet connection is needed.', note: 'Generated from the .md file — do not edit by hand. Regenerate: node _scripts/render-diagrams.js', puml: 'PlantUML image comes from plantuml.com — needs Internet. "Syntax Error" in the image means the source is wrong.' }
};

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function buildHtml(file, doc, isEn) {
  const t = isEn ? UI.en : UI.vi;
  const base = path.basename(file);
  const otherMd = isEn ? base.replace(/\.en\.md$/i, '.md') : base.replace(/\.md$/i, '.en.md');
  const otherHtml = otherMd.replace(/\.md$/i, '.html');
  const hasOther = fs.existsSync(path.join(path.dirname(file), otherMd));
  const title = doc.title || base;
  const meta = [t.src + ': <a href="' + esc(base) + '">' + esc(base) + '</a>'];
  if (doc.fm.status) meta.push(t.status + ': ' + esc(doc.fm.status));
  if (doc.fm.updated) meta.push(t.updated + ': ' + esc(doc.fm.updated));
  if (hasOther) meta.push('<a href="' + esc(otherHtml) + '">' + t.other + '</a>');

  const sections = doc.blocks.map(function (b, i) {
    let body;
    if (b.lang === 'mermaid') {
      body = '<div class="diagram mermaid-src" data-i="' + i + '">' + esc(b.code) + '</div>';
    } else {
      const encd = plantumlEncode(b.code);
      body = '<div class="diagram"><img alt="' + esc(b.heading || 'PlantUML') + '" src="' + PLANTUML_SERVER + '/svg/' + encd + '"></div>' +
        '<p class="hint">' + esc(t.puml) + ' · <a href="' + PLANTUML_SERVER + '/uml/' + encd + '" target="_blank" rel="noopener">' + esc(t.open) + '</a></p>';
    }
    return '<section>\n<h2>' + esc(b.heading || ('#' + (i + 1))) + '</h2>\n' + body +
      '\n<details><summary>' + esc(t.code) + ' (' + b.lang + ')</summary><pre><code>' + esc(b.code) + '</code></pre></details>\n</section>';
  }).join('\n');

  return '<!DOCTYPE html>\n<html lang="' + (isEn ? 'en' : 'vi') + '">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(title) + '</title>\n<style>\n' +
    'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:#f6f7f9;color:#1f2328}\n' +
    'header{background:#fff;border-bottom:1px solid #d0d7de;padding:16px 32px}\n' +
    'h1{font-size:22px;margin:0 0 6px}.meta{font-size:13px;color:#57606a}.meta span+span:before{content:" · "}\n' +
    'main{padding:16px 32px 48px;max-width:1400px}\n' +
    'section{background:#fff;border:1px solid #d0d7de;border-radius:8px;padding:16px 20px;margin:16px 0}\n' +
    'h2{font-size:17px;margin:0 0 12px}\n.diagram{overflow:auto;text-align:center}.diagram img,.diagram svg{max-width:100%;height:auto}\n' +
    '.mermaid-src{white-space:pre;font-family:monospace;color:#999;text-align:left}\n' +
    '.error{color:#cf222e;background:#ffebe9;border:1px solid #ff8182;border-radius:6px;padding:10px;text-align:left;white-space:pre-wrap;font-family:monospace}\n' +
    '.hint{font-size:12px;color:#57606a}\ndetails{margin-top:12px;font-size:13px}pre{background:#f6f8fa;padding:12px;overflow:auto;border-radius:6px}\n' +
    'footer{font-size:12px;color:#8c959f;padding:0 32px 24px}\n</style>\n</head>\n<body>\n' +
    '<header><h1>' + esc(title) + '</h1><div class="meta">' + meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div></header>\n' +
    '<main>\n' + sections + '\n</main>\n<footer>' + esc(t.note) + '</footer>\n' +
    '<script type="module">\n' +
    'const els = document.querySelectorAll(".mermaid-src");\n' +
    'if (els.length) {\n' +
    '  let mermaid;\n' +
    '  try { mermaid = (await import("' + MERMAID_CDN + '")).default; }\n' +
    '  catch (e) { els.forEach(el => { el.className = "error"; el.textContent = ' + JSON.stringify(t.offline) + '; }); }\n' +
    '  if (mermaid) {\n' +
    '    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default", flowchart: { htmlLabels: true, nodeSpacing: 60, rankSpacing: 110, padding: 12 } });\n' +
    '    for (const el of els) {\n' +
    '      const src = el.textContent;\n' +
    '      try { const r = await mermaid.render("d" + el.dataset.i, src); el.className = "diagram"; el.innerHTML = r.svg; }\n' +
    '      catch (e) { el.className = "error"; el.textContent = ' + JSON.stringify(t.err) + ' + ":\\n" + (e && e.message ? e.message : e); }\n' +
    '    }\n' +
    '  }\n' +
    '}\n</script>\n</body>\n</html>\n';
}

// ---------- Chạy ----------

function main() {
  const args = process.argv.slice(2);
  const checkOnly = args.indexOf('--check') >= 0;
  const targets = args.filter(function (a) { return a !== '--check'; });
  if (!targets.length) {
    console.log('Dùng: node _scripts/render-diagrams.js <file.md | thư mục> [...] [--check]');
    process.exit(2);
  }
  let files = [];
  targets.forEach(function (t) {
    if (!fs.existsSync(t)) { console.log('❌ Không thấy: ' + t); process.exitCode = 1; return; }
    if (fs.statSync(t).isDirectory()) files = files.concat(walk(t, []));
    else files.push(t);
  });

  let errors = 0;
  let warns = 0;
  files.forEach(function (file) {
    const doc = parseDoc(fs.readFileSync(file, 'utf8'));
    const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
    if (!doc.blocks.length) { console.log('📄 ' + rel + ' — không có khối mermaid/plantuml, bỏ qua.'); return; }
    console.log('📄 ' + rel + ' — ' + doc.blocks.length + ' sơ đồ');
    doc.blocks.forEach(function (b, i) {
      const iss = b.lang === 'mermaid' ? lintMermaid(b, doc.fm.type) : lintPlantuml(b);
      const by = function (lv) { return iss.filter(function (x) { return x.level === lv; }); };
      const sum = function (arr) {
        const e = arr.filter(function (x) { return x.sev === 'error'; }).length;
        const w = arr.length - e;
        return e ? '❌ ' + e + ' lỗi' + (w ? ', ' + w + ' cảnh báo' : '') : w ? '⚠️ ' + w + ' cảnh báo' : '✅';
      };
      console.log('  [' + (i + 1) + '] ' + b.lang + ' ' + (b.kind || '?') + ' — dòng ' + b.line + (b.heading ? ' — "' + b.heading + '"' : ''));
      console.log('      Mức 1 Cú pháp     : kiểm khi mở HTML (sai → khung đỏ' + (b.lang === 'plantuml' ? ' / ảnh có chữ "Syntax Error"' : '') + ')');
      console.log('      Mức 2 Nhãn an toàn: ' + sum(by('label')));
      console.log('      Mức 3 Cấu trúc    : ' + sum(by('struct')));
      iss.forEach(function (x) {
        console.log('        ' + (x.sev === 'error' ? '❌' : '⚠️ ') + ' dòng ' + x.line + ': ' + x.msg + (x.fix ? '  → sửa: ' + x.fix : ''));
        if (x.sev === 'error') errors++; else warns++;
      });
    });
    console.log('  Mức 4 Nghiệp vụ     : CHƯA được máy kiểm — đối chiếu với tài liệu nguồn.');
    if (!checkOnly) {
      const isEn = /\.en\.md$/i.test(file);
      const outFile = file.replace(/\.md$/i, '.html');
      fs.writeFileSync(outFile, buildHtml(file, doc, isEn), 'utf8');
      console.log('  → HTML: ' + path.relative(process.cwd(), outFile).replace(/\\/g, '/'));
    }
  });
  console.log('\nTổng: ' + files.length + ' file · ' + errors + ' lỗi · ' + warns + ' cảnh báo');
  if (errors) process.exitCode = 1;
}

main();
