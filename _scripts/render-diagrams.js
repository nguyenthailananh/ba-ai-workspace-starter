#!/usr/bin/env node
// Kiểm tra + sinh file HTML xem sơ đồ cho các file .md có khối ```mermaid / ```plantuml / ```bpmn.
// Dùng:  node _scripts/render-diagrams.js <file.md | thư mục> [...] [--check]
//   - x.md     → x.html      (giao diện tiếng Việt)
//   - x.en.md  → x.en.html   (giao diện tiếng Anh)
//   - --check  : chỉ kiểm tra, không sinh HTML
// Exit 1 nếu có lỗi (❌). Cảnh báo (⚠️) không chặn.
// Mermaid, BPMN (bpmn-js) vẽ trong trình duyệt (cần Internet để tải thư viện); PlantUML lấy ảnh từ server plantuml.com.
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Cùng bản chính với mermaid.live (v13) để hình trong HTML giống hệt khi mở trên mermaid.live
const MERMAID_CDN = 'https://cdn.jsdelivr.net/npm/mermaid@13/dist/mermaid.esm.min.mjs';
const PLANTUML_SERVER = 'https://www.plantuml.com/plantuml';

// ---------- Thu thập file ----------

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === 'node_modules' || e.name === '.git') return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.md$/i.test(e.name)) {
      const t = fs.readFileSync(p, 'utf8');
      if (/^```(mermaid|plantuml|puml|bpmn)\s*$/m.test(t)) out.push(p);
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
  let hLevel = 0;
  const blocks = [];
  for (; i < lines.length; i++) {
    const h = lines[i].match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      if (h[1].length === 1 && !title) title = h[2].trim();
      else { heading = h[2].trim(); hLevel = h[1].length; }
      continue;
    }
    const f = lines[i].match(/^```(mermaid|plantuml|puml|bpmn)\s*$/);
    if (!f) continue;
    const start = i + 1;
    const code = [];
    for (i = i + 1; i < lines.length && !/^```\s*$/.test(lines[i]); i++) code.push(lines[i]);
    blocks.push({ lang: f[1] === 'puml' ? 'plantuml' : f[1], code: code.join('\n'), line: start + 1, heading: heading, hLevel: hLevel });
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
    // Hình đặc biệt: id@{ shape: sm-circ } (bắt đầu), fr-circ (kết thúc), cross-circ (kết thúc nhánh), fork (thanh song song)
    const sh = l.match(new RegExp('^(' + ID + ')@\\{\\s*shape:\\s*([\\w-]+)', 'u'));
    if (sh) { nodes[sh[1]] = nodes[sh[1]] || { decision: false, line: ln }; nodes[sh[1]].shape = '@' + sh[2]; }
    const cl = l.match(/^class\s+([^\s]+)\s+([\w-]+)\s*;?$/);
    if (cl) { cl[1].split(',').forEach(function (id) { nodes[id] = nodes[id] || { decision: false, line: ln }; nodes[id].cls = cl[2]; }); return; }
    if (/^subgraph\b/.test(l)) {
      const m = l.match(/^subgraph\s+[^\[]*\[(.*)\]\s*$/);
      if (m && !/^".*"$/.test(m[1].trim()) && !SAFE_LABEL.test(m[1])) issue(out, 'error', 'label', ln, 'Tên nhóm (subgraph) có ký tự đặc biệt nhưng chưa đặt trong ngoặc kép', 'subgraph id["' + m[1] + '"]');
      return;
    }
    if (SKIP.test(l)) return;
    // Nhãn trên mũi tên |...|
    const lineLabels = [];
    l = l.replace(/\|([^|]*)\|/g, function (m0, lab) {
      checkLabel(lab, ln, 'Nhãn mũi tên', '|"' + lab.replace(/^"|"$/g, '') + '"|');
      lineLabels.push(lab.trim().replace(/^"|"$/g, ''));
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
      if (!nodes[id].shape) nodes[id].shape = op[0];
      rest += l.slice(pos, m.index) + id;
      pos = end;
      re.lastIndex = end;
    }
    rest += l.slice(pos);
    rest = rest.replace(new RegExp('(' + ID + '):::([\\w-]+)', 'gu'), function (m0, id, c) {
      nodes[id] = nodes[id] || { decision: false, line: ln };
      nodes[id].cls = c;
      return id;
    });
    // Tách theo mũi tên
    const arrow = /\s*<?(?:-{2,}|={2,}|-\.+-|~{3})(?:>|o\b|x\b)?\s*(\|_\|)?\s*/g;
    const segs = [];
    const labeled = [];
    let last = 0;
    let a;
    while ((a = arrow.exec(rest)) !== null) {
      if (a[0] === '') { arrow.lastIndex++; continue; }
      segs.push(rest.slice(last, a.index));
      labeled.push(a[1] ? (lineLabels.shift() || ' ') : null);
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
  out.nodes = nodes;
  if (!edges.length) return;
  Object.keys(nodes).forEach(function (id) {
    const outE = edges.filter(function (e) { return e.from === id; });
    const inE = edges.filter(function (e) { return e.to === id; });
    nodes[id].outE = outE; nodes[id].inE = inE;
    if (nodes[id].decision) {
      // Hình thoi 1 ra, ≥ 2 vào = nút gộp (merge) — hợp lệ
      if (outE.length < 2 && inE.length >= 2 && outE.length === 1) return;
      if (outE.length < 2) issue(out, 'error', 'struct', nodes[id].line, 'Nút quyết định `' + id + '` chỉ có ' + outE.length + ' nhánh ra', 'thêm nhánh còn lại (vd [Có] / [Không]); nếu là nút gộp thì phải có ≥ 2 mũi tên vào');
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
  // UML: trạng thái đầu giả (●) và trạng thái kết thúc (◉) — bắt buộc
  if (!hasStart) issue(out, 'error', 'struct', base, 'Thiếu điểm bắt đầu ● `[*] --> …`', 'thêm [*] --> {trạng thái đầu}');
  if (!Object.keys(states).some(function (s) { return states[s].toEnd; })) issue(out, 'error', 'struct', base, 'Thiếu điểm kết thúc ◉ `… --> [*]`', 'thêm {trạng thái cuối} --> [*]');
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
  let numbered = false;
  lines.forEach(function (raw, k) {
    const ln = base + k;
    const l = raw.trim();
    if (!l || l.indexOf('%%') === 0) return;
    if (/^autonumber\b/.test(l)) { numbered = true; return; }
    const d = l.match(/^(participant|actor)\s+(\S+)(?:\s+as\s+(.*))?$/);
    if (d) {
      declared[d[2]] = true;
      // UML: con người là actor (hình người), hệ thống / dịch vụ là participant
      if (d[1] === 'participant' && /^(Người dùng|User)\b/i.test((d[3] || d[2]).trim())) issue(out, 'warn', 'struct', ln, '`' + d[2] + '` là con người nhưng khai báo participant', 'actor ' + d[2] + ' as ' + (d[3] || d[2]).trim());
      return;
    }
    // UML: khối alt / opt / loop / else có điều kiện; Mermaid tự vẽ [ ] quanh điều kiện nên không viết [ ] trong mã
    const fr = l.match(/^(alt|opt|loop|break|critical|else|option)\b\s*(.*)$/);
    if (fr && /^\[.*\]$/.test(fr[2].trim())) issue(out, 'warn', 'label', ln, 'Điều kiện của `' + fr[1] + '` đã có [ ] — Mermaid tự thêm [ ] khi vẽ, hình sẽ hiện [[…]]', fr[1] + ' ' + fr[2].trim().slice(1, -1));
    else if (fr && !fr[2].trim() && /^(alt|opt|loop|else)$/.test(fr[1])) issue(out, 'warn', 'struct', ln, '`' + fr[1] + '` chưa ghi điều kiện', fr[1] + ' ' + (fr[1] === 'else' ? 'Ngược lại' : 'điều kiện'));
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
  if (!numbered) issue(out, 'warn', 'struct', base, 'Tin nhắn chưa đánh số', 'thêm dòng `autonumber` ngay sau sequenceDiagram');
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
  if (b.kind === 'flowchart' && docType === 'diagram-activity') lintActivity(b.line, out);
  if (b.kind === 'flowchart' && docType === 'diagram-userflow') lintUserflow(lines, b.line, out);
  delete out.edges;
  delete out.nodes;
  return out;
}

// Activity theo UML 2.5 (diagram-activity/SKILL.md)
//   ● bắt đầu: id@{ shape: sm-circ } · ◉ kết thúc: id@{ shape: fr-circ } · ⊗ kết thúc 1 nhánh: id@{ shape: cross-circ }
//   bước = ô bo góc id("…") · quyết định / gộp = hình thoi id{"…"} · song song = id@{ shape: fork }
//   nhánh ra từ quyết định ghi điều kiện trong [ ] · nhiều mũi tên vào 1 bước → thêm hình thoi gộp
function lintActivity(base, out) {
  const nodes = out.nodes || {};
  const ids = Object.keys(nodes);
  const of = function (s) { return ids.filter(function (id) { return nodes[id].shape === s; }); };
  const starts = of('@sm-circ');
  const ends = of('@fr-circ');
  const flowEnds = of('@cross-circ');
  if (!starts.length) issue(out, 'error', 'struct', base, 'Thiếu điểm bắt đầu ● (UML initial node)', 'BD@{ shape: sm-circ } + style BD fill:#222,stroke:#222, rồi BD --> {bước đầu}');
  if (starts.length > 1) issue(out, 'warn', 'struct', base, 'Có ' + starts.length + ' điểm bắt đầu ●', 'activity nên có 1 điểm bắt đầu');
  if (!ends.length) issue(out, 'error', 'struct', base, 'Thiếu điểm kết thúc ◉ (UML activity final)', 'KT1@{ shape: fr-circ }, rồi {bước cuối} --> KT1');
  ids.forEach(function (id) {
    const n = nodes[id];
    const inE = n.inE || [], outE = n.outE || [];
    if (starts.indexOf(id) >= 0 && inE.length) issue(out, 'error', 'struct', n.line, 'Điểm bắt đầu `' + id + '` có mũi tên đi vào', 'bỏ mũi tên vào');
    if ((ends.indexOf(id) >= 0 || flowEnds.indexOf(id) >= 0) && outE.length) issue(out, 'error', 'struct', n.line, 'Điểm kết thúc `' + id + '` có mũi tên đi ra', 'bỏ mũi tên ra');
    if (n.shape && n.shape[0] !== '@' && n.shape !== '(' && n.shape !== '{') {
      issue(out, 'warn', 'struct', n.line, 'Bước `' + id + '` vẽ hình `' + n.shape + '…` — UML vẽ bước bằng ô bo góc', id + '("…")');
    }
    if (n.decision && outE.length >= 2) {
      outE.forEach(function (e) {
        if (e.labeled && !/^\[.*\]$/.test(e.labeled.trim())) issue(out, 'warn', 'struct', e.line, 'Nhánh `' + e.from + ' → ' + e.to + '` ghi "' + e.labeled + '" — UML ghi điều kiện trong [ ]', '-->|"[' + e.labeled + ']"|');
      });
    }
    // Nhiều mũi tên vào 1 bước = UML hiểu là chờ đủ mọi nhánh (join ngầm)
    if (!n.decision && n.shape !== '@fork' && n.shape !== '@fr-circ' && n.shape !== '@cross-circ' && inE.length >= 2) {
      issue(out, 'warn', 'struct', n.line, 'Bước `' + id + '` có ' + inE.length + ' mũi tên đi vào — UML hiểu là phải chờ đủ mọi nhánh', 'thêm hình thoi gộp M1{" "} trước `' + id + '`: các nhánh --> M1, M1 --> ' + id);
    }
  });
}

// User flow (diagram-userflow/SKILL.md): điểm bắt đầu tô xanh (startNode), kết thúc tô đỏ (endNode)
function lintUserflow(lines, base, out) {
  const nodes = out.nodes || {};
  const code = lines.join('\n');
  const ids = Object.keys(nodes);
  const starts = ids.filter(function (id) { return nodes[id].cls === 'startNode'; });
  const ends = ids.filter(function (id) { return nodes[id].cls === 'endNode'; });
  if (!/^\s*classDef\s+startNode\b/m.test(code) || !starts.length) issue(out, 'error', 'struct', base, 'Chưa tô màu điểm bắt đầu', 'classDef startNode fill:#DCFCE7,stroke:#16A34A,color:#14532D + BD(["Bắt đầu"]):::startNode --> {màn đầu}');
  if (!/^\s*classDef\s+endNode\b/m.test(code) || !ends.length) issue(out, 'error', 'struct', base, 'Chưa tô màu điểm kết thúc', 'classDef endNode fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D + KT1(["Xong: …"]):::endNode');
  if (/shape:\s*(sm-circ|fr-circ)/.test(code)) issue(out, 'warn', 'struct', base, 'User flow dùng ký hiệu UML ● / ◉', 'bỏ ● / ◉, dùng ô tô màu startNode / endNode');
  starts.forEach(function (id) { if ((nodes[id].inE || []).length) issue(out, 'error', 'struct', nodes[id].line, 'Điểm bắt đầu `' + id + '` có mũi tên đi vào', 'bỏ mũi tên vào'); });
  ends.forEach(function (id) { if ((nodes[id].outE || []).length) issue(out, 'error', 'struct', nodes[id].line, 'Điểm kết thúc `' + id + '` có mũi tên đi ra', 'bỏ mũi tên ra'); });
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
    // UML: vai trò vẽ hình người que (mặc định); kiểu awesome / hollow không phải ký hiệu UML
    nonEmpty.forEach(function (x) {
      if (/^skinparam\s+actorStyle\s+(awesome|hollow)\b/i.test(x.t)) issue(out, 'warn', 'struct', x.ln, 'Vai trò vẽ kiểu `' + x.t.split(/\s+/)[2] + '` — không phải hình người chuẩn UML', 'bỏ dòng này (mặc định là hình người que)');
      if (/^\w+\s*-->\s*\w+\s*$/.test(x.t) || /^\w+\s*<--\s*\w+\s*$/.test(x.t)) issue(out, 'warn', 'struct', x.ln, 'Vai trò nối use case bằng mũi tên — UML dùng đường thẳng không mũi tên', x.t.replace(/<?--?>?/, '--'));
    });
  }
  if (isActivity) {
    issue(out, 'warn', 'struct', b.line, 'Activity / swimlane vẽ bằng PlantUML không còn dùng', 'vẽ lại bằng /diagram-activity (Mermaid, chuẩn UML)');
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

// ---------- BPMN ----------
// Khối ```bpmn viết cú pháp gọn (xem .claude/skills/diagram-bpmn/SKILL.md); script tự xếp vị trí
// và sinh BPMN 2.0 XML chuẩn (mở được bằng Camunda Modeler, Bizagi, bpmn.io).

const BPMN_TYPES = {
  'start': { tag: 'startEvent', w: 36, h: 36, ev: true },
  'start-timer': { tag: 'startEvent', w: 36, h: 36, ev: true, def: 'timerEventDefinition' },
  'start-message': { tag: 'startEvent', w: 36, h: 36, ev: true, def: 'messageEventDefinition' },
  'end': { tag: 'endEvent', w: 36, h: 36, ev: true },
  'timer': { tag: 'intermediateCatchEvent', w: 36, h: 36, ev: true, def: 'timerEventDefinition' },
  'message': { tag: 'intermediateCatchEvent', w: 36, h: 36, ev: true, def: 'messageEventDefinition' },
  'task': { tag: 'task', w: 110, h: 70 },
  'user': { tag: 'userTask', w: 110, h: 70 },
  'service': { tag: 'serviceTask', w: 110, h: 70 },
  'send': { tag: 'sendTask', w: 110, h: 70 },
  'receive': { tag: 'receiveTask', w: 110, h: 70 },
  'xor': { tag: 'exclusiveGateway', w: 50, h: 50, gw: true },
  'and': { tag: 'parallelGateway', w: 50, h: 50, gw: true },
  // Cổng chờ sự kiện: nhánh nào tới trước (tin nhắn / hết giờ) thì đi nhánh đó — mỗi nhánh ra phải tới 1 sự kiện message / timer
  'event': { tag: 'eventBasedGateway', w: 50, h: 50, gw: true }
};
const BPMN_MAX_NODES = 20;
const BPMN_MAX_LANES = 5;
const BPMN_MAX_LABEL = 40;
const BPMN_CDN = 'https://cdn.jsdelivr.net/npm/bpmn-js@17.11.1/dist';

function parseBpmn(b) {
  const g = { pool: '', lanes: [], laneMap: {}, externals: [], extMap: {}, nodes: [], nodeMap: {}, flows: [], msgs: [], issues: [] };
  const out = g.issues;
  const ID = /^[A-Za-z_][A-Za-z0-9_]*$/;
  b.code.split('\n').forEach(function (raw, k) {
    const ln = b.line + k;
    const l = raw.trim();
    if (!l || /^(%%|#)/.test(l)) return;
    if ((l.match(/"/g) || []).length % 2) { issue(out, 'error', 'label', ln, 'Ngoặc kép không khớp', 'mỗi nhãn nằm trong đúng 1 cặp "…", không lồng ngoặc kép'); return; }
    if (/[<>&]/.test(l.replace(/~>|->/g, ''))) issue(out, 'warn', 'label', ln, 'Nhãn có ký tự < > &', 'viết bằng chữ: "nhỏ hơn", "và"');
    let m;
    if ((m = l.match(/^pool\s+"([^"]*)"$/))) { g.pool = m[1]; return; }
    if ((m = l.match(/^lane\s+(\S+)\s+"([^"]*)"$/))) {
      if (!ID.test(m[1])) issue(out, 'error', 'struct', ln, 'Mã làn `' + m[1] + '` không hợp lệ', 'chỉ chữ, số, _ (không dấu), bắt đầu bằng chữ');
      if (g.laneMap[m[1]]) issue(out, 'error', 'struct', ln, 'Làn `' + m[1] + '` khai báo 2 lần', 'đổi mã');
      const lane = { id: m[1], name: m[2], line: ln };
      g.lanes.push(lane); g.laneMap[m[1]] = lane; return;
    }
    // Khung riêng thu gọn (hộp đen) cho bên ngoài sản phẩm — khai báo trước các làn → nằm trên, sau → nằm dưới
    if ((m = l.match(/^external\s+(\S+)\s+"([^"]*)"$/))) {
      if (!ID.test(m[1])) issue(out, 'error', 'struct', ln, 'Mã khung `' + m[1] + '` không hợp lệ', 'chỉ chữ, số, _ (không dấu), bắt đầu bằng chữ');
      if (g.extMap[m[1]] || g.laneMap[m[1]]) issue(out, 'error', 'struct', ln, 'Mã `' + m[1] + '` khai báo 2 lần', 'đổi mã');
      const ex = { id: m[1], name: m[2], line: ln, pos: g.lanes.length ? 'bottom' : 'top' };
      g.externals.push(ex); g.extMap[m[1]] = ex; return;
    }
    if ((m = l.match(/^(\S+)\s*~>\s*(\S+)(?:\s+"([^"]*)")?$/))) {
      g.msgs.push({ id: 'Msg_' + (g.msgs.length + 1), from: m[1], to: m[2], name: m[3] || '', line: ln }); return;
    }
    if ((m = l.match(/^(\S+)\s*:\s*([a-z-]+)\s+(\S+)(?:\s+"([^"]*)")?$/))) {
      const t = BPMN_TYPES[m[2]];
      if (!t) { issue(out, 'error', 'struct', ln, 'Loại `' + m[2] + '` không có', 'dùng: ' + Object.keys(BPMN_TYPES).join(', ')); return; }
      if (!ID.test(m[3])) issue(out, 'error', 'struct', ln, 'Mã bước `' + m[3] + '` không hợp lệ', 'chỉ chữ, số, _ (không dấu), bắt đầu bằng chữ');
      if (g.nodeMap[m[3]]) { issue(out, 'error', 'struct', ln, 'Mã bước `' + m[3] + '` trùng', 'đổi mã'); return; }
      const name = m[4] || '';
      if (!name && !t.gw && m[2] !== 'end') issue(out, 'warn', 'struct', ln, 'Bước `' + m[3] + '` chưa có tên', 'ghi tên bằng động từ + đối tượng');
      if (name.length > BPMN_MAX_LABEL) issue(out, 'warn', 'label', ln, 'Tên dài ' + name.length + ' ký tự (> ' + BPMN_MAX_LABEL + ')', 'rút gọn, chi tiết để ở bảng dưới sơ đồ');
      const node = { id: m[3], type: m[2], t: t, name: name, lane: m[1], line: ln, inc: [], out: [] };
      g.nodes.push(node); g.nodeMap[node.id] = node; return;
    }
    if ((m = l.match(/^(\S+)\s*->\s*(\S+)(?:\s+"([^"]*)")?$/))) {
      g.flows.push({ id: 'Flow_' + (g.flows.length + 1), from: m[1], to: m[2], name: m[3] || '', line: ln }); return;
    }
    issue(out, 'error', 'struct', ln, 'Không hiểu dòng: `' + l + '`', 'dùng: pool "…" · lane L "…" · external X "…" · L: task T1 "…" · T1 -> T2 "nhãn" · T1 ~> X "tin nhắn"');
  });
  return g;
}

function lintBpmn(b) {
  const g = parseBpmn(b);
  const out = g.issues;
  b.kind = 'bpmn';
  b.graph = g;
  if (!g.lanes.length) issue(out, 'error', 'struct', b.line, 'Chưa khai báo làn nào', 'thêm lane U "Người dùng" …');
  if (g.lanes.length > BPMN_MAX_LANES) issue(out, 'warn', 'struct', b.line, g.lanes.length + ' làn (> ' + BPMN_MAX_LANES + ') — khó đọc', 'gộp vai trò hoặc tách quy trình');
  if (g.nodes.length > BPMN_MAX_NODES) issue(out, 'warn', 'struct', b.line, g.nodes.length + ' bước (> ' + BPMN_MAX_NODES + ') — khó đọc', 'gom bước, chi tiết để ở FRD');
  g.lanes.forEach(function (L) {
    if (/^Dịch vụ\s|\bservice$/i.test(L.name)) issue(out, 'warn', 'struct', L.line, 'Làn "' + L.name + '" là bên ngoài sản phẩm — BPMN vẽ bên ngoài là khung riêng', 'external ' + L.id + ' "' + L.name + '", trao đổi bằng ~>');
  });
  g.nodes.forEach(function (n) {
    if (g.extMap[n.lane]) { issue(out, 'error', 'struct', n.line, 'Bước `' + n.id + '` đặt trong khung ngoài `' + n.lane + '` — khung ngoài là hộp đen', 'bỏ bước này, thay bằng mũi tên tin nhắn: {bước} ~> ' + n.lane + ' "…"'); n.lane = g.lanes.length ? g.lanes[0].id : n.lane; }
    else if (!g.laneMap[n.lane]) issue(out, 'error', 'struct', n.line, 'Bước `' + n.id + '` nằm ở làn `' + n.lane + '` chưa khai báo', 'thêm lane ' + n.lane + ' "…"');
    if (g.laneMap[n.id] || g.extMap[n.id]) issue(out, 'error', 'struct', n.line, 'Mã `' + n.id + '` trùng mã làn / khung', 'đổi mã');
  });
  g.flows.forEach(function (f) {
    const a = g.nodeMap[f.from], z = g.nodeMap[f.to];
    if (g.extMap[f.from] || g.extMap[f.to]) { issue(out, 'error', 'struct', f.line, 'Mũi tên luồng `->` không được đi qua ranh giới khung (BPMN)', 'dùng mũi tên tin nhắn: ' + f.from + ' ~> ' + f.to); return; }
    if (!a) issue(out, 'error', 'struct', f.line, 'Mũi tên từ bước `' + f.from + '` chưa khai báo', 'khai báo bước hoặc sửa mã');
    if (!z) issue(out, 'error', 'struct', f.line, 'Mũi tên tới bước `' + f.to + '` chưa khai báo', 'khai báo bước hoặc sửa mã');
    if (a && z) { a.out.push(f); z.inc.push(f); }
  });
  const msgUse = {};
  g.msgs.forEach(function (f) {
    const ea = g.extMap[f.from], ez = g.extMap[f.to];
    const na = g.nodeMap[f.from], nz = g.nodeMap[f.to];
    f.ok = false;
    if ((!ea && !na) || (!ez && !nz)) { issue(out, 'error', 'struct', f.line, 'Mũi tên tin nhắn `' + f.from + ' ~> ' + f.to + '` có đầu chưa khai báo', 'khai báo bước / khung hoặc sửa mã'); return; }
    if (!!ea === !!ez) { issue(out, 'error', 'struct', f.line, 'Mũi tên tin nhắn phải nối 1 bước với 1 khung ngoài', 'trong cùng khung dùng `->`'); return; }
    const n = na || nz;
    if (n.t.gw) { issue(out, 'error', 'struct', f.line, 'Mũi tên tin nhắn không nối vào cổng `' + n.id + '`', 'nối vào bước (task) hoặc sự kiện'); return; }
    if (nz && nz.t.ev && nz.t.def !== 'messageEventDefinition') issue(out, 'warn', 'struct', f.line, 'Tin nhắn tới sự kiện `' + nz.id + '` không phải loại nhận tin', 'đổi `' + nz.id + '` thành start-message / message');
    if (f.name.length > 24) issue(out, 'warn', 'label', f.line, 'Nhãn tin nhắn dài ' + f.name.length + ' ký tự (> 24) — dễ đè nhau', 'rút gọn, chi tiết để ở bảng');
    msgUse[(ea || ez).id] = true;
    f.ok = true; f.node = n; f.ext = ea || ez; f.toExt = !!ez;
  });
  g.externals.forEach(function (x) { if (!msgUse[x.id]) issue(out, 'warn', 'struct', x.line, 'Khung ngoài `' + x.id + '` không có tin nhắn nào', 'thêm {bước} ~> ' + x.id + ' "…" hoặc bỏ khung'); });
  if (!g.nodes.some(function (n) { return n.t.tag === 'startEvent'; })) issue(out, 'error', 'struct', b.line, 'Thiếu sự kiện bắt đầu', 'thêm L: start S "…"');
  if (!g.nodes.some(function (n) { return n.t.tag === 'endEvent'; })) issue(out, 'error', 'struct', b.line, 'Thiếu sự kiện kết thúc', 'thêm L: end E "…"');
  g.nodes.forEach(function (n) {
    const tag = n.t.tag;
    if (tag === 'startEvent' && n.inc.length) issue(out, 'error', 'struct', n.line, 'Sự kiện bắt đầu `' + n.id + '` có mũi tên đi vào', 'bỏ mũi tên vào, hoặc đổi thành bước thường');
    if (tag === 'endEvent' && n.out.length) issue(out, 'error', 'struct', n.line, 'Sự kiện kết thúc `' + n.id + '` có mũi tên đi ra', 'bỏ mũi tên ra');
    if (tag !== 'startEvent' && !n.inc.length) issue(out, 'error', 'struct', n.line, 'Bước `' + n.id + '` không có mũi tên đi vào', 'nối vào luồng');
    if (tag !== 'endEvent' && !n.out.length) issue(out, 'error', 'struct', n.line, 'Bước `' + n.id + '` không có mũi tên đi ra (ngõ cụt)', 'nối tiếp hoặc thêm end');
    if (n.t.gw) {
      if (n.out.length < 2 && n.inc.length < 2) issue(out, 'error', 'struct', n.line, 'Cổng `' + n.id + '` chỉ 1 vào 1 ra', 'cổng tách phải có ≥ 2 nhánh ra, cổng gộp ≥ 2 nhánh vào');
      if (n.type === 'event') n.out.forEach(function (f) { const z = g.nodeMap[f.to]; if (z && !(z.type === 'message' || z.type === 'timer' || z.type === 'receive')) issue(out, 'error', 'struct', f.line, 'Nhánh ra từ cổng chờ sự kiện `' + n.id + '` phải tới sự kiện message / timer', 'đổi `' + f.to + '` thành message hoặc timer'); });
      if (n.type === 'xor' && n.out.length >= 2) {
        if (!n.name) issue(out, 'warn', 'struct', n.line, 'Cổng quyết định `' + n.id + '` chưa có câu hỏi', 'đặt tên dạng câu hỏi, vd "Hợp lệ?"');
        if (n.out.some(function (f) { return !f.name; })) issue(out, 'error', 'struct', n.line, 'Nhánh ra từ cổng `' + n.id + '` chưa có nhãn', 'ghi nhãn từng nhánh: ' + n.id + ' -> X "Có"');
      }
    }
  });
  return out;
}

const BPMN_EXT_H = 60, BPMN_EXT_GAP = 50;
function layoutBpmn(g) {
  const COLW = 150, ROWH = 120, X0 = 90;
  const tops = g.externals.filter(function (x) { return x.pos === 'top'; });
  const bottoms = g.externals.filter(function (x) { return x.pos !== 'top'; });
  const Y0 = tops.length * (BPMN_EXT_H + BPMN_EXT_GAP);
  // Bỏ mũi tên quay lui (vòng lặp) khi xếp cột
  const state = {}, back = {};
  function dfs(n) {
    state[n.id] = 1;
    n.out.forEach(function (f) {
      const z = g.nodeMap[f.to];
      if (!z) return;
      if (state[z.id] === 1) back[f.id] = true;
      else if (!state[z.id]) dfs(z);
    });
    state[n.id] = 2;
  }
  g.nodes.filter(function (n) { return n.t.tag === 'startEvent'; }).forEach(dfs);
  g.nodes.forEach(function (n) { if (!state[n.id]) dfs(n); });
  const col = {};
  g.nodes.forEach(function (n) { col[n.id] = 0; });
  for (let it = 0; it < g.nodes.length; it++) {
    let changed = false;
    g.flows.forEach(function (f) {
      if (back[f.id] || !g.nodeMap[f.from] || !g.nodeMap[f.to]) return;
      if (col[f.to] < col[f.from] + 1) { col[f.to] = col[f.from] + 1; changed = true; }
    });
    if (!changed) break;
  }
  // Hàng con trong mỗi làn khi nhiều bước cùng cột
  const sub = {}, laneRows = {};
  g.lanes.forEach(function (L) { laneRows[L.id] = 1; });
  const used = {};
  g.nodes.forEach(function (n) {
    const key = n.lane + '|' + col[n.id];
    sub[n.id] = used[key] || 0;
    used[key] = sub[n.id] + 1;
    laneRows[n.lane] = Math.max(laneRows[n.lane] || 1, used[key]);
  });
  const ncol = g.nodes.reduce(function (a, n) { return Math.max(a, col[n.id] + 1); }, 1);
  const width = X0 + ncol * COLW + 40;
  let y = Y0;
  g.lanes.forEach(function (L) { L.y = y; L.h = laneRows[L.id] * ROWH; y += L.h; });
  const height = y - Y0;
  g.nodes.forEach(function (n) {
    const L = g.laneMap[n.lane] || g.lanes[0];
    n.cx = X0 + col[n.id] * COLW + COLW / 2;
    n.cy = L.y + sub[n.id] * ROWH + ROWH / 2;
    n.col = col[n.id];
  });
  // Mũi tên: mỗi đường dọc đổi làn có rãnh riêng; nhãn đặt sát điểm xuất phát, không nằm giữa đường
  const slot = {};
  const take = function (key) { const s = slot[key] || 0; slot[key] = s + 1; return s; };
  const lw = function (s) { return Math.max(24, Math.round(s.length * 6.5)); };
  g.nodes.forEach(function (n) { n.up = false; n.down = false; });
  g.flows.forEach(function (f) {
    const a = g.nodeMap[f.from], z = g.nodeMap[f.to];
    f.wp = []; f.label = null;
    if (!a || !z) return;
    const ar = a.cx + a.t.w / 2, zl = z.cx - z.t.w / 2;
    const at = a.cy - a.t.h / 2, ab = a.cy + a.t.h / 2, zb = z.cy + z.t.h / 2;
    if (!back[f.id] && z.col > a.col) {
      const blocked = a.cy === z.cy && g.nodes.some(function (m) { return m.cy === a.cy && m.col > a.col && m.col < z.col; });
      if (a.cy === z.cy && !blocked) {
        f.wp = [[ar, a.cy], [zl, z.cy]];
        if (f.name) f.label = [ar + 6, a.cy - 18, lw(f.name), 14];
      } else if (blocked) {
        // Cùng hàng nhưng có bước ở giữa → vòng xuống dưới hàng, không cắt qua ô
        const yb = a.cy + ROWH / 2 - 10 - 8 * take('r' + a.cy);
        a.down = true; z.down = true;
        f.wp = [[a.cx, ab], [a.cx, yb], [z.cx, yb], [z.cx, zb]];
        if (f.name) f.label = [a.cx + 6, yb - 16, lw(f.name), 14];
      } else if (a.t.gw && !g.nodes.some(function (m) {
        // Cổng ra đường dọc ngay tại cột của nó — chỉ đi được khi không có bước khác cùng cột chắn giữa 2 hàng
        return m !== a && m.col === a.col && m.cy > Math.min(a.cy, z.cy) - 1 && m.cy < Math.max(a.cy, z.cy) + 1 && m.cy !== a.cy;
      })) {
        const dn = z.cy > a.cy;
        if (dn) a.down = true; else a.up = true;
        f.wp = [[a.cx, dn ? ab : at], [a.cx, z.cy], [zl, z.cy]];
        // Nhãn đặt ở đầu mũi tên (sát bước đích) để các nhánh cùng hướng không đè nhau
        if (f.name) f.label = [zl - lw(f.name) - 6, z.cy - 18, lw(f.name), 14];
      } else {
        let mx = zl - 16 - 14 * take('c' + z.col);
        if (mx < ar + 10) mx = Math.round((ar + zl) / 2);
        f.wp = [[ar, a.cy], [mx, a.cy], [mx, z.cy], [zl, z.cy]];
        if (f.name) f.label = [mx + 6, Math.round((a.cy + z.cy) / 2) - 7, lw(f.name), 14];
      }
    } else {
      const yb = Math.max(ab, zb) + 18 + 10 * take('b');
      a.down = true; z.down = true;
      f.wp = [[a.cx, ab], [a.cx, yb], [z.cx, yb], [z.cx, zb]];
      if (f.name) f.label = [Math.min(a.cx, z.cx) + 8, yb - 16, lw(f.name), 14];
    }
  });
  // Khung ngoài (hộp đen) trên / dưới khung sản phẩm; mũi tên tin nhắn thẳng đứng từ bước tới khung
  tops.forEach(function (x, i) { x.y = i * (BPMN_EXT_H + BPMN_EXT_GAP); });
  bottoms.forEach(function (x, i) { x.y = Y0 + (y - Y0) + BPMN_EXT_GAP + i * (BPMN_EXT_H + BPMN_EXT_GAP); });
  const perNode = {};
  g.msgs.forEach(function (f) {
    const n = g.nodeMap[f.from] || g.nodeMap[f.to];
    const x = g.extMap[f.to] || g.extMap[f.from];
    f.wp = []; f.label = null;
    if (!n || !x || (g.nodeMap[f.from] && g.nodeMap[f.to])) return;
    f.node = n; f.ext = x; f.toExt = !!g.extMap[f.to];
    (perNode[n.id] = perNode[n.id] || []).push(f);
  });
  Object.keys(perNode).forEach(function (id) {
    const list = perNode[id];
    list.forEach(function (f, i) {
      const n = f.node, X = f.ext;
      const below = X.y > n.cy;
      const px = Math.round(n.cx + (i - (list.length - 1) / 2) * 16);
      const yn = below ? n.cy + n.t.h / 2 : n.cy - n.t.h / 2;
      const yx = below ? X.y : X.y + BPMN_EXT_H;
      if (below) n.down = true; else n.up = true;
      // Có bước khác cùng cột nằm giữa bước và khung ngoài → đi vòng qua khe giữa 2 cột, không cắt qua ô
      const lo = Math.min(yn, yx), hi = Math.max(yn, yx);
      const blocked = g.nodes.some(function (m) { return m !== n && Math.abs(m.cx - px) < m.t.w / 2 + 4 && m.cy + m.t.h / 2 > lo && m.cy - m.t.h / 2 < hi; });
      let lx = px;
      if (blocked) {
        lx = Math.round(n.cx + COLW / 2 - 6 - 8 * take('m' + n.col));
        const yj = below ? yn + 12 : yn - 12;
        const path = [[px, yn], [px, yj], [lx, yj], [lx, yx]];
        f.wp = f.toExt ? path : path.slice().reverse();
      } else f.wp = f.toExt ? [[px, yn], [px, yx]] : [[px, yx], [px, yn]];
      if (f.name) {
        const ly = below ? X.y - 18 - 16 * (n.col % 2) : X.y + BPMN_EXT_H + 4 + 16 * (n.col % 2);
        f.label = [lx + 4, ly, lw(f.name), 14];
      }
    });
  });
  // Tên cổng / sự kiện: tránh phía có mũi tên dọc
  g.nodes.forEach(function (n) {
    const top = n.cy - n.t.h / 2, bot = n.cy + n.t.h / 2, W = 120, H = 28;
    if (!n.name || !(n.t.gw || n.t.ev)) { n.label = null; return; }
    if (n.t.ev) n.label = n.down ? [n.cx - W / 2, top - H - 4, W, H] : [n.cx - W / 2, bot + 4, W, H];
    else if (!n.up) n.label = [n.cx - W / 2, top - H - 4, W, H];
    else if (!n.down) n.label = [n.cx - W / 2, bot + 4, W, H];
    else n.label = [n.cx + 8, top - H - 2, W, H];
  });
  g.width = width;
  g.poolY = Y0; g.poolH = height;
  g.height = Y0 + height + (bottoms.length ? bottoms.length * (BPMN_EXT_H + BPMN_EXT_GAP) : 0);
  return g;
}

function xmlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function bpmnLabel(b) {
  if (!b) return '';
  return '<bpmndi:BPMNLabel><dc:Bounds x="' + Math.round(b[0]) + '" y="' + Math.round(b[1]) + '" width="' + Math.round(b[2]) + '" height="' + Math.round(b[3]) + '" /></bpmndi:BPMNLabel>';
}

function bpmnXml(g) {
  // Dựng lại mũi tên vào / ra của từng bước — script khác (render-preview) gọi thẳng parseBpmn → bpmnXml, không qua bước kiểm tra
  g.nodes.forEach(function (n) { n.inc = []; n.out = []; });
  g.flows.forEach(function (f) {
    const a = g.nodeMap[f.from], z = g.nodeMap[f.to];
    if (a && z && !g.extMap[f.from] && !g.extMap[f.to]) { a.out.push(f); z.inc.push(f); }
  });
  layoutBpmn(g);
  const P = [];
  P.push('<?xml version="1.0" encoding="UTF-8"?>');
  P.push('<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" id="Definitions_1" targetNamespace="http://bpmn.io/schema/bpmn">');
  const pid = function (x) { return 'Participant_' + x.id; };
  const ref = function (id) { return g.extMap[id] ? pid(g.extMap[id]) : id; };
  const msgs = g.msgs.filter(function (f) { return f.node; });
  P.push('  <bpmn:collaboration id="Collaboration_1">');
  P.push('    <bpmn:participant id="Participant_1" name="' + xmlEsc(g.pool) + '" processRef="Process_1" />');
  g.externals.forEach(function (x) { P.push('    <bpmn:participant id="' + pid(x) + '" name="' + xmlEsc(x.name) + '" />'); });
  msgs.forEach(function (f) { P.push('    <bpmn:messageFlow id="' + f.id + '"' + (f.name ? ' name="' + xmlEsc(f.name) + '"' : '') + ' sourceRef="' + ref(f.from) + '" targetRef="' + ref(f.to) + '" />'); });
  P.push('  </bpmn:collaboration>');
  P.push('  <bpmn:process id="Process_1" isExecutable="false">');
  P.push('    <bpmn:laneSet id="LaneSet_1">');
  g.lanes.forEach(function (L) {
    P.push('      <bpmn:lane id="Lane_' + L.id + '" name="' + xmlEsc(L.name) + '">');
    g.nodes.filter(function (n) { return n.lane === L.id; }).forEach(function (n) { P.push('        <bpmn:flowNodeRef>' + n.id + '</bpmn:flowNodeRef>'); });
    P.push('      </bpmn:lane>');
  });
  P.push('    </bpmn:laneSet>');
  g.nodes.forEach(function (n) {
    P.push('    <bpmn:' + n.t.tag + ' id="' + n.id + '"' + (n.name ? ' name="' + xmlEsc(n.name) + '"' : '') + '>');
    n.inc.forEach(function (f) { P.push('      <bpmn:incoming>' + f.id + '</bpmn:incoming>'); });
    n.out.forEach(function (f) { P.push('      <bpmn:outgoing>' + f.id + '</bpmn:outgoing>'); });
    if (n.t.def) P.push('      <bpmn:' + n.t.def + ' id="' + n.id + '_def" />');
    P.push('    </bpmn:' + n.t.tag + '>');
  });
  g.flows.forEach(function (f) {
    P.push('    <bpmn:sequenceFlow id="' + f.id + '"' + (f.name ? ' name="' + xmlEsc(f.name) + '"' : '') + ' sourceRef="' + f.from + '" targetRef="' + f.to + '" />');
  });
  P.push('  </bpmn:process>');
  P.push('  <bpmndi:BPMNDiagram id="BPMNDiagram_1"><bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Collaboration_1">');
  P.push('    <bpmndi:BPMNShape id="Participant_1_di" bpmnElement="Participant_1" isHorizontal="true"><dc:Bounds x="0" y="' + g.poolY + '" width="' + g.width + '" height="' + g.poolH + '" /></bpmndi:BPMNShape>');
  g.externals.forEach(function (x) {
    P.push('    <bpmndi:BPMNShape id="' + pid(x) + '_di" bpmnElement="' + pid(x) + '" isHorizontal="true"><dc:Bounds x="0" y="' + x.y + '" width="' + g.width + '" height="' + BPMN_EXT_H + '" /></bpmndi:BPMNShape>');
  });
  g.lanes.forEach(function (L) {
    P.push('    <bpmndi:BPMNShape id="Lane_' + L.id + '_di" bpmnElement="Lane_' + L.id + '" isHorizontal="true"><dc:Bounds x="30" y="' + L.y + '" width="' + (g.width - 30) + '" height="' + L.h + '" /></bpmndi:BPMNShape>');
  });
  g.nodes.forEach(function (n) {
    const x = Math.round(n.cx - n.t.w / 2), y = Math.round(n.cy - n.t.h / 2);
    P.push('    <bpmndi:BPMNShape id="' + n.id + '_di" bpmnElement="' + n.id + '"' + (n.type === 'xor' ? ' isMarkerVisible="true"' : '') + '><dc:Bounds x="' + x + '" y="' + y + '" width="' + n.t.w + '" height="' + n.t.h + '" />' + bpmnLabel(n.label) + '</bpmndi:BPMNShape>');
  });
  g.flows.forEach(function (f) {
    if (!f.wp.length) return;
    P.push('    <bpmndi:BPMNEdge id="' + f.id + '_di" bpmnElement="' + f.id + '">' + f.wp.map(function (p) { return '<di:waypoint x="' + Math.round(p[0]) + '" y="' + Math.round(p[1]) + '" />'; }).join('') + bpmnLabel(f.label) + '</bpmndi:BPMNEdge>');
  });
  msgs.forEach(function (f) {
    if (!f.wp.length) return;
    P.push('    <bpmndi:BPMNEdge id="' + f.id + '_di" bpmnElement="' + f.id + '">' + f.wp.map(function (p) { return '<di:waypoint x="' + Math.round(p[0]) + '" y="' + Math.round(p[1]) + '" />'; }).join('') + bpmnLabel(f.label) + '</bpmndi:BPMNEdge>');
  });
  P.push('  </bpmndi:BPMNPlane></bpmndi:BPMNDiagram>');
  P.push('</bpmn:definitions>');
  return P.join('\n');
}

// ---------- Sinh HTML ----------

const UI = {
  vi: { src: 'Nguồn', status: 'Trạng thái', updated: 'Cập nhật', code: 'Mã nguồn sơ đồ', open: 'Mở / sửa trên plantuml.com', other: 'English', err: 'Sơ đồ bị lỗi cú pháp', offline: 'Không tải được thư viện Mermaid — cần kết nối Internet.', note: 'Tự sinh từ file .md — không sửa tay. Sinh lại: node _scripts/render-diagrams.js', puml: 'Ảnh PlantUML lấy từ plantuml.com — cần Internet. Nếu ảnh có chữ "Syntax Error" là mã sai.', bpmn: 'BPMN 2.0 — kéo thả từng bước / mũi tên để sắp lại, kéo nền để di chuyển, Ctrl + cuộn để phóng to. Chỉnh ở đây không lưu vào file .md — muốn giữ hình đã sắp thì tải file .bpmn. Cần Internet để tải thư viện.', dl: 'Tải file .bpmn (hình đang hiện, mở bằng Camunda Modeler / Bizagi / bpmn.io)', bpmnOff: 'Không tải được thư viện BPMN — cần kết nối Internet.' },
  en: { src: 'Source', status: 'Status', updated: 'Updated', code: 'Diagram source', open: 'Open / edit on plantuml.com', other: 'Tiếng Việt', err: 'Diagram syntax error', offline: 'Could not load the Mermaid library — an Internet connection is needed.', note: 'Generated from the .md file — do not edit by hand. Regenerate: node _scripts/render-diagrams.js', puml: 'PlantUML image comes from plantuml.com — needs Internet. "Syntax Error" in the image means the source is wrong.', bpmn: 'BPMN 2.0 — drag steps / arrows to rearrange, drag the background to move, Ctrl + scroll to zoom. Changes here are not saved to the .md file — download the .bpmn file to keep your layout. Needs Internet to load the library.', dl: 'Download .bpmn file (as shown, open in Camunda Modeler / Bizagi / bpmn.io)', bpmnOff: 'Could not load the BPMN library — an Internet connection is needed.' }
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
    } else if (b.lang === 'bpmn') {
      const g = b.graph || parseBpmn(b);
      const xml = bpmnXml(g);
      const fname = base.replace(/\.md$/i, '') + '-' + (i + 1) + '.bpmn';
      body = '<div class="bpmn-c" data-i="' + i + '" style="height:' + Math.min(820, g.height + 60) + 'px"></div>' +
        '<textarea class="bpmn-xml" data-i="' + i + '" hidden>' + esc(xml) + '</textarea>' +
        '<p class="hint">' + esc(t.bpmn) + '</p><p><button type="button" class="bpmn-dl" data-i="' + i + '" data-name="' + esc(fname) + '">' + esc(t.dl) + '</button></p>';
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
    'footer{font-size:12px;color:#8c959f;padding:0 32px 24px}\n.bpmn-c{border:1px solid #eaeef2;border-radius:6px;background:#fff;position:relative}\n.bpmn-dl{font-size:13px;padding:6px 12px;border:1px solid #d0d7de;border-radius:6px;background:#f6f8fa;cursor:pointer}\n</style>\n' +
    (doc.blocks.some(function (b) { return b.lang === 'bpmn'; }) ? '<link rel="stylesheet" href="' + BPMN_CDN + '/assets/diagram-js.css">\n<link rel="stylesheet" href="' + BPMN_CDN + '/assets/bpmn-js.css">\n<link rel="stylesheet" href="' + BPMN_CDN + '/assets/bpmn-font/css/bpmn-embedded.css">\n' : '') +
    '</head>\n<body>\n' +
    '<header><h1>' + esc(title) + '</h1><div class="meta">' + meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div></header>\n' +
    '<main>\n' + sections + '\n</main>\n<footer>' + esc(t.note) + '</footer>\n' +
    '<script type="module">\n' +
    'const els = document.querySelectorAll(".mermaid-src");\n' +
    'if (els.length) {\n' +
    '  let mermaid;\n' +
    '  try { mermaid = (await import("' + MERMAID_CDN + '")).default; }\n' +
    '  catch (e) { els.forEach(el => { el.className = "error"; el.textContent = ' + JSON.stringify(t.offline) + '; }); }\n' +
    '  if (mermaid) {\n' +
    '    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" });\n' +
    '    for (const el of els) {\n' +
    '      const src = el.textContent;\n' +
    '      try { const r = await mermaid.render("d" + el.dataset.i, src); el.className = "diagram"; el.innerHTML = r.svg; }\n' +
    '      catch (e) { el.className = "error"; el.textContent = ' + JSON.stringify(t.err) + ' + ":\\n" + (e && e.message ? e.message : e); }\n' +
    '    }\n' +
    '  }\n' +
    '}\n' +
    'const bs = document.querySelectorAll(".bpmn-c");\n' +
    'if (bs.length) {\n' +
    '  const loaded = await new Promise(ok => { const s = document.createElement("script"); s.src = "' + BPMN_CDN + '/bpmn-modeler.production.min.js"; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.appendChild(s); });\n' +
    '  for (const el of bs) {\n' +
    '    if (!loaded || !window.BpmnJS) { el.className = "error"; el.textContent = ' + JSON.stringify(t.bpmnOff) + '; continue; }\n' +
    '    const xml = document.querySelector(\'.bpmn-xml[data-i="\' + el.dataset.i + \'"]\').value;\n' +
    '    const v = new BpmnJS({ container: el, keyboard: { bindTo: document } });\n' +
    '    try { await v.importXML(xml); const c = v.get("canvas"); const vb = c.viewbox().inner; const sc = Math.max(0.75, Math.min(1, (el.clientWidth - 24) / vb.width)); el.style.height = Math.ceil(vb.height * sc + 80) + "px"; c.resized(); c.viewbox({ x: vb.x - 110 / sc, y: vb.y - 30, width: el.clientWidth / sc, height: el.clientHeight / sc }); el.classList.add("bpmn-ok");\n' +
    '      const btn = document.querySelector(\'.bpmn-dl[data-i="\' + el.dataset.i + \'"]\');\n' +
    '      if (btn) btn.onclick = async () => { const r = await v.saveXML({ format: true }); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([r.xml], { type: "application/xml" })); a.download = btn.dataset.name; a.click(); };\n' +
    '    }\n' +
    '    catch (e) { el.className = "error"; el.textContent = ' + JSON.stringify(t.err) + ' + ":\\n" + (e && e.message ? e.message : e); }\n' +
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
    if (!doc.blocks.length) { console.log('📄 ' + rel + ' — không có khối mermaid/plantuml/bpmn, bỏ qua.'); return; }
    console.log('📄 ' + rel + ' — ' + doc.blocks.length + ' sơ đồ');
    doc.blocks.forEach(function (b, i) {
      const iss = b.lang === 'mermaid' ? lintMermaid(b, doc.fm.type) : b.lang === 'bpmn' ? lintBpmn(b) : lintPlantuml(b);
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

if (require.main === module) main();
module.exports = { parseDoc: parseDoc, parseBpmn: parseBpmn, bpmnXml: bpmnXml, plantumlEncode: plantumlEncode, MERMAID_CDN: MERMAID_CDN, PLANTUML_SERVER: PLANTUML_SERVER, BPMN_CDN: BPMN_CDN };
