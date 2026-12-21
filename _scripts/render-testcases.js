#!/usr/bin/env node
// Kiểm tra + sinh trang HTML để review test case.
// Dùng:  node _scripts/render-testcases.js <file tổng .md | thư mục testcases> [...] [--check]
//   - {feature}-testcases.md    + các {feature}-testcases-*.md    → {feature}-testcases.html    (tiếng Việt)
//   - {feature}-testcases.en.md + các {feature}-testcases-*.en.md → {feature}-testcases.en.html (tiếng Anh)
//   - --check : chỉ kiểm tra, không sinh HTML
// Exit 1 nếu có lỗi (❌). Cảnh báo (⚠️) không chặn. HTML tự chứa, không cần Internet.
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ---------- Nhãn theo ngôn ngữ ----------

const KEYS = {
  vi: { purpose: 'Mục đích', type: 'Loại', priority: 'Ưu tiên', run: 'Cách chạy', pre: 'Điều kiện trước', trace: 'Truy vết', ready: 'Sẵn sàng' },
  en: { purpose: 'Purpose', type: 'Type', priority: 'Priority', run: 'Run', pre: 'Preconditions', trace: 'Trace', ready: 'Ready' },
};
const UI = {
  vi: {
    tabTc: 'Test case', tabIndex: 'File tổng', tabTodo: 'Cần bổ sung', search: 'Tìm mã, tiêu đề, MSG…', all: 'Tất cả',
    fn: 'Chức năng', onlyNotReady: 'Chỉ TC chưa sẵn sàng', expand: 'Mở tất cả', collapse: 'Thu gọn',
    tc: 'TC', title: 'Tiêu đề', step: 'Bước', action: 'Thao tác', data: 'Dữ liệu', expected: 'Kết quả mong đợi',
    total: 'Tổng', notReady: 'Chưa sẵn sàng', shown: 'Đang hiện', none: 'Không có TC nào chưa sẵn sàng.',
    source: 'Nguồn', status: 'Trạng thái', updated: 'Cập nhật', other: 'English', otherHref: '.en.html',
    footer: 'Tự sinh từ file .md — không sửa tay. Sinh lại: node _scripts/render-testcases.js', file: 'File', reason: 'Thiếu gì',
    notReadyRe: /^(Chưa|No)\b/i, needRe: /Cần BA cấp/i,
  },
  en: {
    tabTc: 'Test cases', tabIndex: 'Index file', tabTodo: 'To supply', search: 'Search code, title, MSG…', all: 'All',
    fn: 'Function', onlyNotReady: 'Only not-ready TCs', expand: 'Expand all', collapse: 'Collapse',
    tc: 'TC', title: 'Title', step: 'Step', action: 'Action', data: 'Data', expected: 'Expected result',
    total: 'Total', notReady: 'Not ready', shown: 'Showing', none: 'No not-ready TCs.',
    source: 'Source', status: 'Status', updated: 'Updated', other: 'Tiếng Việt', otherHref: '.html',
    footer: 'Generated from the .md files — do not edit. Regenerate: node _scripts/render-testcases.js', file: 'File', reason: 'Missing',
    notReadyRe: /^(No|Chưa)\b/i, needRe: /Need BA input|Cần BA cấp/i,
  },
};

// ---------- Câu thông báo trong SRS (để soát nguyên văn) ----------

function loadMessages() {
  const dir = path.join(ROOT, 'docs', '_product', 'srs');
  const map = {};
  if (!fs.existsSync(dir)) return map;
  fs.readdirSync(dir).filter(function (f) { return /-srs\.md$/.test(f) && !/\.en\.md$/.test(f); }).forEach(function (f) {
    fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).forEach(function (l) {
      // Câu thông báo = chuỗi trong ngoặc kép đầu tiên của ô; sau đó có thể có nút: "…" + [A] [B] hoặc "…" [Huỷ] [Xoá]
      const m = l.match(/^\|\s*(MSG-\d+)\s*\|\s*"([^"|]*)"[^|]*\|/);
      if (m && !map[m[1]]) map[m[1]] = m[2];
    });
  });
  return map;
}

function msgRegex(text) {
  const esc = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[^}]*\\\}/g, '.+');
  return new RegExp('^' + esc + '$');
}

// ---------- Đọc file ----------

function readText(p) { return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); }

function splitFront(text) {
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
  return { fm: fm, lines: lines.slice(i), offset: i };
}

function cells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(function (c) { return c.trim().replace(/\\\|/g, '|'); });
}

function parseFunctionFile(p, lang) {
  const K = KEYS[lang];
  const keyOf = {};
  Object.keys(K).forEach(function (k) { keyOf[K[k].toLowerCase()] = k; });
  const doc = splitFront(readText(p));
  let fnTitle = '';
  let group = '';
  const tcs = [];
  let cur = null;
  let mode = '';
  doc.lines.forEach(function (line, idx) {
    const lineNo = idx + doc.offset + 1;
    let m;
    if ((m = line.match(/^#\s+(.*)$/)) && !fnTitle) { fnTitle = m[1].replace(/\s+—\s+Test Cases\s*$/i, '').trim(); return; }
    if ((m = line.match(/^##\s+(.*)$/))) { group = m[1].replace(/^\d+\.\s*/, '').trim(); cur = null; mode = ''; return; }
    if ((m = line.match(/^####\s+(TC-\d+)\s+—\s+(.*)$/))) {
      cur = { id: m[1], title: m[2].trim(), group: group, info: {}, steps: [], notes: [], line: lineNo, file: path.basename(p) };
      tcs.push(cur); mode = ''; return;
    }
    if (!cur) return;
    if (/^\|/.test(line)) {
      const c = cells(line);
      if (/^-{3,}/.test(c[0])) return;
      if (c.length === 2 && (c[0].toLowerCase() === (lang === 'vi' ? 'mục' : 'item'))) { mode = 'info'; return; }
      if (c.length >= 4 && /^(bước|step)$/i.test(c[0])) { mode = 'steps'; return; }
      if (mode === 'info' && c.length >= 2) {
        const k = keyOf[c[0].toLowerCase()];
        if (k) cur.info[k] = c.slice(1).join(' | ');
        else cur.info['_' + c[0]] = c.slice(1).join(' | ');
      } else if (mode === 'steps' && c.length >= 4) {
        cur.steps.push({ n: c[0], action: c[1], data: c[2], expected: c.slice(3).join(' | ') });
      }
      return;
    }
    if (line.trim() && !/^>/.test(line)) cur.notes.push(line.trim());
  });
  return { file: path.basename(p), fm: doc.fm, fn: fnTitle || path.basename(p, '.md'), tcs: tcs };
}

// ---------- Kiểm tra ----------

function check(set, lang, msgs) {
  const K = KEYS[lang];
  const errors = [];
  const warns = [];
  const seen = {};
  set.files.forEach(function (f) {
    f.tcs.forEach(function (tc) {
      const where = f.file + ' dòng ' + tc.line + ' ' + tc.id;
      if (seen[tc.id]) errors.push(where + ': trùng mã với ' + seen[tc.id] + ' → đổi sang số tiếp theo toàn sản phẩm');
      else seen[tc.id] = f.file;
      const dropped = /Đã bỏ|Dropped/i.test(tc.title);
      if (dropped) return;
      Object.keys(K).forEach(function (k) {
        if (!tc.info[k]) errors.push(where + ': thiếu dòng "' + K[k] + '" trong bảng thông tin');
      });
      if (!tc.steps.length) errors.push(where + ': không có bảng bước (' + UI[lang].step + ' | ' + UI[lang].action + ' | …)');
      if (tc.steps.length > 5) warns.push(where + ': ' + tc.steps.length + ' bước (quy tắc 1–5) → tách TC hoặc bỏ bước chuẩn bị');
      const all = [tc.title].concat(Object.keys(tc.info).map(function (k) { return tc.info[k]; }))
        .concat(tc.steps.map(function (s) { return [s.action, s.data, s.expected].join(' '); })).join(' \n ');
      const ph = all.replace(/<br\s*\/?>/gi, '').match(/<[^<>\n]{1,40}>|\{[^{}\n]{1,40}\}/);
      if (ph) errors.push(where + ': còn chỗ giữ chỗ ' + ph[0] + ' → điền giá trị thật hoặc "Cần BA cấp"');
      const re = /(MSG-\d+)\s+"([^"]+)"/g;
      let m;
      while ((m = re.exec(all))) {
        const src = msgs[m[1]];
        if (!src) { warns.push(where + ': ' + m[1] + ' không có trong SRS mục Thông báo'); continue; }
        if (!msgRegex(src).test(m[2])) errors.push(where + ': ' + m[1] + ' "' + m[2] + '" khác SRS "' + src + '" → chép nguyên văn');
      }
      const notReady = UI[lang].notReadyRe.test(tc.info.ready || '');
      const hasNeed = UI[lang].needRe.test(all.replace(tc.info.ready || '', ''));
      if (hasNeed && !notReady) warns.push(where + ': có "Cần BA cấp" nhưng ' + K.ready + ' không ghi Chưa / No');
      if (notReady && !hasNeed) warns.push(where + ': ' + K.ready + ' = Chưa nhưng không thấy "Cần BA cấp" ở ô nào');
      if (tc.steps.some(function (s) { return !s.expected || s.expected === '—'; }) && tc.steps.length === 1)
        errors.push(where + ': bước duy nhất không có kết quả mong đợi');
    });
  });
  return { errors: errors, warns: warns };
}

// ---------- Markdown → HTML (đủ cho file tổng) ----------

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function inline(s) {
  let h = esc(s);
  h = h.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) { return '<a href="' + u + '">' + t + '</a>'; });
  return h;
}

function mdToHtml(lines) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { const n = Math.min(m[1].length + 1, 6); out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
      const body = rows.filter(function (r, k) { return k !== 1 || !/^-{3,}/.test(r[0]); });
      out.push('<table class="md"><thead><tr>' + body[0].map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        body.slice(1).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
      continue;
    }
    if (/^>/.test(l)) {
      const q = [];
      while (i < lines.length && /^>/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
      out.push('<blockquote>' + q.map(inline).join('<br>') + '</blockquote>');
      continue;
    }
    if (/^\s*[-*]\s+/.test(l)) {
      const it = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { it.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
      out.push('<ul>' + it.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ul>');
      continue;
    }
    const p = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||>|\s*[-*]\s)/.test(lines[i])) { p.push(lines[i]); i++; }
    out.push('<p>' + p.map(inline).join(' ') + '</p>');
  }
  return out.join('\n');
}

// ---------- Sinh HTML ----------

function buildHtml(set, lang, outName) {
  const U = UI[lang];
  const K = KEYS[lang];
  const data = set.files.map(function (f) {
    return {
      fn: f.fn, file: f.file,
      tcs: f.tcs.map(function (t) {
        return {
          id: t.id, title: inline(t.title), group: t.group, file: f.file,
          type: t.info.type || '', priority: t.info.priority || '', run: t.info.run || '', ready: t.info.ready || '',
          notReady: U.notReadyRe.test(t.info.ready || ''),
          purpose: inline(t.info.purpose || ''), pre: inline(t.info.pre || ''), trace: inline(t.info.trace || ''),
          steps: t.steps.map(function (s) { return { n: esc(s.n), a: inline(s.action), d: inline(s.data), e: inline(s.expected) }; }),
          notes: t.notes.map(inline),
          text: [t.id, t.title, t.info.trace, t.info.pre].concat(t.steps.map(function (s) { return s.action + ' ' + s.data + ' ' + s.expected; })).join(' ').toLowerCase(),
        };
      }),
    };
  });
  const indexHtml = mdToHtml(set.index.lines.filter(function (l, k) { return !(k === set.index.h1Line); }));
  const fm = set.index.fm;
  const json = JSON.stringify({ data: data, U: { all: U.all, shown: U.shown, total: U.total, notReady: U.notReady, step: U.step, action: U.action, data: U.data, expected: U.expected, purpose: K.purpose, pre: K.pre, trace: K.trace, ready: K.ready, none: U.none, file: U.file, reason: U.reason } })
    .replace(/</g, '\\u003c');
  const otherFile = outName.replace(/(\.en)?\.html$/, U.otherHref);
  return '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(set.index.title) + '</title>\n<style>\n' + CSS + '\n</style>\n</head>\n<body>\n' +
    '<header><h1>' + inline(set.index.title) + '</h1><div class="meta">' + U.source + ': <a href="' + esc(set.index.file) + '">' + esc(set.index.file) + '</a> · ' + U.status + ': ' + esc(fm.status || '—') + ' · ' + U.updated + ': ' + esc(fm.updated || '—') + ' · <a href="' + esc(otherFile) + '">' + U.other + '</a></div>' +
    '<div id="stats" class="stats"></div>' +
    '<nav class="tabs"><button data-tab="tc" class="on">' + U.tabTc + '</button><button data-tab="todo">' + U.tabTodo + ' <span id="todoCount" class="pill warn"></span></button><button data-tab="index">' + U.tabIndex + '</button></nav></header>\n' +
    '<main>\n<section id="tab-tc">\n<div class="filters">' +
    '<input id="q" type="search" placeholder="' + U.search + '">' +
    '<select id="fFn"><option value="">' + U.fn + ': ' + U.all + '</option></select>' +
    '<select id="fType"><option value="">' + K.type + ': ' + U.all + '</option></select>' +
    '<select id="fPri"><option value="">' + K.priority + ': ' + U.all + '</option></select>' +
    '<select id="fRun"><option value="">' + K.run + ': ' + U.all + '</option></select>' +
    '<label class="chk"><input id="fNR" type="checkbox"> ' + U.onlyNotReady + '</label>' +
    '<button id="bOpen">' + U.expand + '</button><button id="bClose">' + U.collapse + '</button><span id="shown" class="muted"></span></div>\n' +
    '<table class="tc"><thead><tr><th class="c-id">' + U.tc + '</th><th>' + U.title + '</th><th>' + K.type + '</th><th>' + K.priority + '</th><th>' + K.run + '</th><th>' + K.ready + '</th></tr></thead><tbody id="rows"></tbody></table>\n</section>\n' +
    '<section id="tab-todo" hidden><div id="todo"></div></section>\n' +
    '<section id="tab-index" hidden><div class="mdbody">' + indexHtml + '</div></section>\n</main>\n' +
    '<footer>' + U.footer + '</footer>\n<script>\nconst S = ' + json + ';\n' + JS + '\n</script>\n</body>\n</html>\n';
}

const CSS = [
  ':root{--bg:#f5f6f8;--card:#fff;--line:#e3e6eb;--muted:#6b7280;--acc:#4f46e5;--warn:#b45309;--warnbg:#fff7e6}',
  '*{box-sizing:border-box}body{margin:0;font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:#1f2937}',
  'header{background:var(--card);border-bottom:1px solid var(--line);padding:16px 24px 0;position:sticky;top:0;z-index:2}',
  'h1{margin:0 0 4px;font-size:20px}.meta,.muted{color:var(--muted);font-size:12px}.meta a{color:var(--acc)}',
  '.stats{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.pill{display:inline-block;padding:1px 8px;border-radius:10px;background:#eef0f4;font-size:12px}',
  '.pill.warn{background:var(--warnbg);color:var(--warn)}.tabs{display:flex;gap:4px}.tabs button{border:0;background:none;padding:8px 14px;cursor:pointer;border-bottom:2px solid transparent;font:inherit}',
  '.tabs button.on{border-color:var(--acc);color:var(--acc);font-weight:600}main{padding:16px 24px}',
  '.filters{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.filters input[type=search]{min-width:240px}',
  '.filters input,.filters select,.filters button{font:inherit;padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:#fff}.filters button{cursor:pointer}',
  '.chk{display:flex;align-items:center;gap:4px}',
  'table{border-collapse:collapse;width:100%;background:var(--card)}th,td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}',
  'th{background:#f0f2f6;font-weight:600}table.tc>tbody>tr.row{cursor:pointer}table.tc>tbody>tr.row:hover{background:#f8f9ff}',
  'tr.fn td{background:#eef0ff;font-weight:600;cursor:default}tr.grp td{background:#fafafa;color:var(--muted);font-size:12px;cursor:default}',
  '.c-id{width:84px;white-space:nowrap}tr.nr>td{background:var(--warnbg)}tr.det>td{background:#fcfcfd;padding:10px 14px}',
  '.kv{display:grid;grid-template-columns:150px 1fr;gap:4px 12px;margin-bottom:8px}.kv b{color:var(--muted);font-weight:600}',
  'table.steps th,table.steps td{font-size:13px}table.steps td:first-child{width:48px;text-align:center}',
  '.badge{display:inline-block;padding:0 7px;border-radius:9px;font-size:12px;border:1px solid var(--line)}',
  '.t-chinh,.t-happy{background:#ecfdf5;border-color:#a7f3d0}.t-loi,.t-error{background:#fef2f2;border-color:#fecaca}',
  '.t-bien,.t-boundary{background:#eff6ff;border-color:#bfdbfe}.t-trang-thai,.t-state{background:#f5f3ff;border-color:#ddd6fe}',
  '.t-phi-chuc-nang,.t-non-functional{background:#f3f4f6}mark{background:#fde68a;padding:0 2px}',
  'code{background:#f0f2f6;padding:0 4px;border-radius:4px;font-size:12px}.mdbody{background:var(--card);padding:8px 20px;border:1px solid var(--line);border-radius:8px}',
  '.mdbody table.md{margin:8px 0 16px}blockquote{margin:8px 0;padding:6px 12px;border-left:3px solid var(--line);color:var(--muted)}',
  'footer{color:var(--muted);font-size:12px;padding:16px 24px}',
].join('\n');

const JS = [
  'const U=S.U,$=id=>document.getElementById(id);const all=[];S.data.forEach(f=>f.tcs.forEach(t=>{t.fn=f.fn;all.push(t)}));',
  'const slug=s=>s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/đ/g,"d").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-");',
  'const uniq=k=>[...new Set(all.map(t=>t[k]).filter(Boolean))];',
  'function fill(id,vals){const s=$(id);vals.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;s.appendChild(o)})}',
  'fill("fFn",S.data.map(f=>f.fn));fill("fType",uniq("type"));fill("fPri",uniq("priority"));fill("fRun",uniq("run"));',
  'const mark=h=>h.replace(/(Cần BA cấp|Need BA input)/g,"<mark>$1</mark>");',
  'const open=new Set();',
  'function stats(){const c=(k)=>{const m={};all.forEach(t=>{m[t[k]]=(m[t[k]]||0)+1});return m};const nr=all.filter(t=>t.notReady).length;',
  ' let h=`<span class="pill"><b>${U.total}: ${all.length}</b></span>`;for(const [k,v] of Object.entries(c("type")))h+=`<span class="pill">${k}: ${v}</span>`;',
  ' for(const [k,v] of Object.entries(c("priority")))h+=`<span class="pill">${k}: ${v}</span>`;for(const [k,v] of Object.entries(c("run")))h+=`<span class="pill">${k}: ${v}</span>`;',
  ' h+=`<span class="pill ${nr?"warn":""}">${U.notReady}: ${nr}</span>`;$("stats").innerHTML=h;$("todoCount").textContent=nr}',
  'function detail(t){let h=`<div class="kv"><b>${U.purpose}</b><span>${mark(t.purpose)}</span><b>${U.pre}</b><span>${mark(t.pre)}</span><b>${U.trace}</b><span>${t.trace}</span><b>${U.ready}</b><span>${mark(t.ready)}</span></div>`;',
  ' h+=`<table class="steps"><thead><tr><th>${U.step}</th><th>${U.action}</th><th>${U.data}</th><th>${U.expected}</th></tr></thead><tbody>`+t.steps.map(s=>`<tr><td>${s.n}</td><td>${mark(s.a)}</td><td>${mark(s.d)}</td><td>${mark(s.e)}</td></tr>`).join("")+"</tbody></table>";',
  ' if(t.notes.length)h+=`<p class="muted">${t.notes.join("<br>")}</p>`;return h}',
  'function render(){const q=$("q").value.trim().toLowerCase(),fn=$("fFn").value,ty=$("fType").value,pr=$("fPri").value,ru=$("fRun").value,nr=$("fNR").checked;',
  ' let h="",n=0,lastFn="",lastG="";all.forEach(t=>{if(fn&&t.fn!==fn)return;if(ty&&t.type!==ty)return;if(pr&&t.priority!==pr)return;if(ru&&t.run!==ru)return;if(nr&&!t.notReady)return;if(q&&!t.text.includes(q))return;n++;',
  '  if(t.fn!==lastFn){h+=`<tr class="fn"><td colspan="6">${t.fn}</td></tr>`;lastFn=t.fn;lastG=""}',
  '  if(t.group&&t.group!==lastG){h+=`<tr class="grp"><td colspan="6">${t.group}</td></tr>`;lastG=t.group}',
  '  const o=open.has(t.id);h+=`<tr class="row ${t.notReady?"nr":""}" data-id="${t.id}"><td class="c-id">${o?"▾":"▸"} ${t.id}</td><td>${t.title}</td><td><span class="badge t-${slug(t.type)}">${t.type}</span></td><td>${t.priority}</td><td>${t.run}</td><td>${mark(t.ready)}</td></tr>`;',
  '  if(o)h+=`<tr class="det"><td colspan="6">${detail(t)}</td></tr>`});',
  ' $("rows").innerHTML=h;$("shown").textContent=`${U.shown}: ${n} / ${all.length}`}',
  '$("rows").addEventListener("click",e=>{const r=e.target.closest("tr.row");if(!r)return;const id=r.dataset.id;open.has(id)?open.delete(id):open.add(id);render()});',
  '["q","fFn","fType","fPri","fRun","fNR"].forEach(id=>$(id).addEventListener("input",render));',
  '$("bOpen").onclick=()=>{all.forEach(t=>open.add(t.id));render()};$("bClose").onclick=()=>{open.clear();render()};',
  'function todo(){const l=all.filter(t=>t.notReady);$("todo").innerHTML=l.length?`<table><thead><tr><th class="c-id">TC</th><th>${U.file}</th><th>${U.reason}</th></tr></thead><tbody>`+l.map(t=>`<tr><td>${t.id}</td><td>${t.fn}</td><td>${mark(t.ready)}</td></tr>`).join("")+"</tbody></table>":`<p>${U.none}</p>`}',
  'document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("on",x===b));["tc","todo","index"].forEach(k=>$("tab-"+k).hidden=k!==b.dataset.tab)});',
  'stats();todo();render();',
].join('\n');

// ---------- Chạy ----------

function collect(arg) {
  const st = fs.statSync(arg);
  const out = [];
  if (st.isDirectory()) {
    fs.readdirSync(arg).filter(function (f) { return /-testcases(\.en)?\.md$/.test(f); }).forEach(function (f) { out.push(path.join(arg, f)); });
  } else out.push(arg);
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const checkOnly = args.indexOf('--check') >= 0;
  const targets = args.filter(function (a) { return a !== '--check'; });
  if (!targets.length) { console.log('Dùng: node _scripts/render-testcases.js <{feature}-testcases.md | thư mục> [...] [--check]'); process.exit(2); }
  const msgs = loadMessages();
  let files = [];
  targets.forEach(function (t) { files = files.concat(collect(t)); });
  let nErr = 0;
  let nWarn = 0;
  files.forEach(function (idx) {
    const lang = /\.en\.md$/.test(idx) ? 'en' : 'vi';
    const dir = path.dirname(idx);
    const base = path.basename(idx).replace(/(\.en)?\.md$/, '');
    const fnFiles = fs.readdirSync(dir).filter(function (f) {
      if (f.indexOf(base + '-') !== 0) return false;
      return lang === 'en' ? /\.en\.md$/.test(f) : /\.md$/.test(f) && !/\.en\.md$/.test(f);
    }).sort();
    const doc = splitFront(readText(idx));
    let h1Line = -1;
    let title = base;
    doc.lines.some(function (l, k) { const m = l.match(/^#\s+(.*)$/); if (m) { title = m[1]; h1Line = k; return true; } return false; });
    const set = {
      index: { file: path.basename(idx), fm: doc.fm, lines: doc.lines, title: title, h1Line: h1Line },
      files: fnFiles.map(function (f) { return parseFunctionFile(path.join(dir, f), lang); }),
    };
    const r = check(set, lang, msgs);
    const nTc = set.files.reduce(function (s, f) { return s + f.tcs.length; }, 0);
    console.log('\n📄 ' + idx + ' — ' + set.files.length + ' file chức năng · ' + nTc + ' TC');
    set.files.forEach(function (f) { console.log('   · ' + f.file + ': ' + f.tcs.length + ' TC'); });
    r.errors.forEach(function (e) { console.log('   ❌ ' + e); });
    r.warns.forEach(function (w) { console.log('   ⚠️ ' + w); });
    if (!r.errors.length && !r.warns.length) console.log('   ✅ Đủ mục, ≤ 5 bước, không còn chỗ giữ chỗ, câu thông báo khớp SRS');
    nErr += r.errors.length;
    nWarn += r.warns.length;
    if (!checkOnly) {
      const outName = base + (lang === 'en' ? '.en' : '') + '.html';
      fs.writeFileSync(path.join(dir, outName), buildHtml(set, lang, outName));
      console.log('   → HTML: ' + path.join(dir, outName).replace(/\\/g, '/'));
    }
  });
  console.log('\nTổng: ' + files.length + ' file tổng · ' + nErr + ' lỗi · ' + nWarn + ' cảnh báo');
  console.log('Mức nghiệp vụ (đủ nhánh, đúng kết quả) — máy KHÔNG kiểm: đối chiếu FRD / AC, BA xác nhận.');
  process.exit(nErr ? 1 : 0);
}

main();
