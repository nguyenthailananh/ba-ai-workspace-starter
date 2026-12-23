#!/usr/bin/env node
// Sinh trang HTML xem tài liệu BA gom một chỗ (mục lục, sơ đồ vẽ sẵn, mã truy vết bấm được).
// Dùng:  node _scripts/render-preview.js            → cấp sản phẩm (không gồm tài liệu feature): docs/_product/{product}-preview.html + .en.html
//        node _scripts/render-preview.js <feature>  → 1 feature: docs/{feature}/{feature}-preview.html + .en.html
// Bản EN lấy file .en.md; thiếu bản EN thì dùng bản VI.
// Markdown vẽ trong trình duyệt (marked), sơ đồ dùng chung cách vẽ với render-diagrams.js — cần Internet lần đầu.
'use strict';
const fs = require('fs');
const path = require('path');
const D = require('./render-diagrams.js');
const W = require('./render-wireframes.js');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const MARKED_CDN = 'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js';
const PAGED_CDN = 'https://cdn.jsdelivr.net/npm/pagedjs@0.4.3/dist/paged.polyfill.min.js'; // chỉ bản in PDF (/export): dàn trang, đầu / chân trang, số trang
const SKIP_DIRS = ['_product', '_shared', 'meetings', 'exports'];

const UI = {
  vi: {
    lang: 'vi', toc: 'Mục lục', product: 'Sản phẩm', none: 'chưa có tài liệu', other: 'English', status: 'Trạng thái', updated: 'Cập nhật',
    file: 'File', srsPart: 'SRS — phần của feature', srsNote: 'Chỉ gồm yêu cầu, quy tắc, lỗi, NFR, thông báo mà tài liệu của feature này dùng tới. Bản đầy đủ: ',
    tcSum: 'Danh sách test case', tcNote: 'Mỗi TC 1 dòng. Xem bước chi tiết, lọc: ', tcCols: ['Mã', 'Tiêu đề', 'Loại', 'Ưu tiên', 'Sẵn sàng'],
    keys: { type: 'Loại', pri: 'Ưu tiên', ready: 'Sẵn sàng' }, glossary: 'Thuật ngữ',
    note: 'Tự sinh từ các file .md — không sửa tay. Sinh lại: node _scripts/render-preview.js', offline: 'Không tải được thư viện — cần kết nối Internet.',
    err: 'Sơ đồ bị lỗi cú pháp', open: 'Mở hình riêng', top: 'Lên đầu', zoom: 'Bấm sơ đồ để phóng to · Esc để đóng'
  },
  en: {
    lang: 'en', toc: 'Contents', product: 'Product', none: 'no documents yet', other: 'Tiếng Việt', status: 'Status', updated: 'Updated',
    file: 'File', srsPart: 'SRS — this feature\'s part', srsNote: 'Only the requirements, rules, errors, NFRs and messages this feature\'s documents use. Full version: ',
    tcSum: 'Test case list', tcNote: 'One row per TC. Steps and filters: ', tcCols: ['Code', 'Title', 'Type', 'Priority', 'Ready'],
    keys: { type: 'Type', pri: 'Priority', ready: 'Ready' }, glossary: 'Glossary',
    note: 'Generated from the .md files — do not edit by hand. Regenerate: node _scripts/render-preview.js', offline: 'Could not load the library — an Internet connection is needed.',
    err: 'Diagram syntax error', open: 'Open diagram page', top: 'Top', zoom: 'Click a diagram to enlarge · Esc to close'
  }
};

const CODE_RE = /\b(?:FR|NFR|BR|MSG|US|TC|SCR|DEC|Q)-\d+\b|\bF\d\.\d{2}\b/g;

// ---------- Đọc file ----------

function readRaw(file) { return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); }

function splitFm(text) {
  const fm = {};
  if (!text.startsWith('---\n')) return { fm: fm, body: text };
  const end = text.indexOf('\n---', 4);
  if (end < 0) return { fm: fm, body: text };
  text.slice(4, end).split('\n').forEach(function (l) { const m = l.match(/^(\w+):\s*(.*)$/); if (m) fm[m[1]] = m[2].trim(); });
  return { fm: fm, body: text.slice(text.indexOf('\n', end + 1) + 1) };
}

function pick(fileVi, en) {
  if (en) { const e = fileVi.replace(/\.md$/, '.en.md'); if (fs.existsSync(e)) return e; }
  return fileVi;
}

function walkMd(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) out = out.concat(walkMd(p));
    else if (/\.md$/.test(d.name) && !/\.en\.md$/.test(d.name)) out.push(p);
  });
  return out.sort();
}

// ---------- Chọn tài liệu ----------

// Thứ tự theo quy trình; file không khớp nhóm nào xếp cuối
const FEATURE_ORDER = [/[\\/]discovery[\\/]/, /-userflow\.md$/, /[\\/]wireframes[\\/]/, /[\\/]userstories[\\/]/, /[\\/]frd[\\/]/, /-activity\.md$/, /-sequence\.md$/, /-state\.md$/, /[\\/]test[\\/]/];
function rank(f) { for (let i = 0; i < FEATURE_ORDER.length; i++) if (FEATURE_ORDER[i].test(f)) return i; return FEATURE_ORDER.length; }

function featureDocs(feature) {
  const dir = path.join(DOCS, feature);
  return walkMd(dir).filter(function (f) {
    // Test case: chỉ file tổng (danh sách TC sinh riêng)
    if (/[\\/]test[\\/]testcases[\\/]/.test(f)) return /-testcases\.md$/.test(f);
    return true;
  }).sort(function (a, b) { return rank(a) - rank(b) || a.localeCompare(b); });
}

function features() {
  return fs.readdirSync(DOCS, { withFileTypes: true })
    .filter(function (d) { return d.isDirectory() && SKIP_DIRS.indexOf(d.name) < 0; })
    .map(function (d) { return d.name; });
}

function productSlug(srs) { return srs ? path.basename(srs).replace(/-srs\.md$/, '') : 'product'; }
function findSrs() { const d = path.join(DOCS, '_product', 'srs'); return walkMd(d).filter(function (f) { return /-srs\.md$/.test(f); })[0]; }

// ---------- Biến đổi nội dung ----------

// Lấy danh sách TC từ các file chức năng → bảng markdown
function tcSummary(feature, t, en) {
  const dir = path.join(DOCS, feature, 'test', 'testcases');
  const files = walkMd(dir).filter(function (f) { return /-testcases-[\w-]+\.md$/.test(f); });
  const rows = [];
  files.forEach(function (fv) {
    const body = splitFm(readRaw(pick(fv, en))).body;
    body.split(/^#### /m).slice(1).forEach(function (b) {
      const h = b.match(/^(TC-\d+)\s*[—-]\s*(.*)/);
      if (!h) return;
      const g = function (k) { const m = b.match(new RegExp('^\\| ' + k + ' \\| (.*?) \\|$', 'm')); return m ? m[1] : ''; };
      rows.push('| ' + h[1] + ' | ' + h[2].trim().replace(/\|/g, '/') + ' | ' + g(t.keys.type) + ' | ' + g(t.keys.pri) + ' | ' + g(t.keys.ready) + ' |');
    });
  });
  if (!rows.length) return '';
  return '| ' + t.tcCols.join(' | ') + ' |\n|' + t.tcCols.map(function () { return '---'; }).join('|') + '|\n' + rows.join('\n') + '\n';
}

// Bỏ mục "## 2." (ma trận phủ) của file tổng test case — đã có trong trang test case riêng
function dropSection(body, num) {
  const re = new RegExp('^## ' + num + '\\.');
  const out = [];
  let skip = false;
  body.split('\n').forEach(function (l) {
    if (/^## /.test(l)) skip = re.test(l);
    if (!skip) out.push(l);
  });
  return out.join('\n');
}

// SRS phần của feature: mục 3 (chỉ module F liên quan), 4, 7; bảng chỉ giữ dòng có mã được tài liệu feature dùng tới
function srsPart(srsBody, used, modules) {
  const keepTop = /^## (3|4|7)\./;
  const out = [];
  let top = false;
  let sub = true;
  srsBody.split('\n').forEach(function (l) {
    if (/^## /.test(l)) { top = keepTop.test(l); sub = true; }
    else if (/^### /.test(l) && /^### 3\./.test(l)) {
      const m = l.match(/\bF(\d)\b/);
      sub = !m || modules.indexOf(m[1]) >= 0;
    }
    if (!top || !sub) return;
    const row = l.match(/^\|\s*([^|]*?)\s*\|/);
    if (row && !/^-+$/.test(row[1].replace(/:/g, ''))) {
      const code = row[1].match(/^(?:FR|NFR|BR|MSG)-\d+$/);
      if (code && !used.has(code[0])) return;
    }
    out.push(l);
  });
  return out.join('\n');
}

// ---------- Dựng trang ----------

function slugId(i) { return 'doc-' + i; }

function relLink(fromFile, outDir, docMap, en) {
  return function (all, text, href) {
    if (/^(https?:|mailto:|#)/.test(href)) return all;
    const parts = href.split('#');
    const abs = path.resolve(path.dirname(fromFile), decodeURI(parts[0]));
    // Link tới tài liệu (kể cả trang HTML của sơ đồ) đã có mục trong trang này → nhảy tới mục đó
    const key = abs.replace(/\.en\.md$/, '.md').replace(/(\.en)?\.html$/, '.md');
    if (docMap[key]) return '[' + text + '](#' + docMap[key] + ')';
    let target = abs;
    if (en && /\.md$/.test(abs) && !/\.en\.md$/.test(abs) && fs.existsSync(abs.replace(/\.md$/, '.en.md'))) target = abs.replace(/\.md$/, '.en.md');
    return '[' + text + '](' + encodeURI(path.relative(outDir, target).replace(/\\/g, '/')) + (parts[1] ? '#' + parts[1] : '') + ')';
  };
}

// Thay khối sơ đồ bằng chỗ giữ chỗ; nguồn sơ đồ để riêng
function takeDiagrams(body, diagrams, htmlRel, t) {
  return body.replace(/^```(mermaid|plantuml|puml|bpmn)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, function (all, lang, code) {
    lang = lang === 'puml' ? 'plantuml' : lang;
    code = code.replace(/\n$/, '');
    const k = diagrams.length;
    const d = { lang: lang, code: code };
    if (lang === 'plantuml') d.src = D.PLANTUML_SERVER + '/svg/' + D.plantumlEncode(code);
    if (lang === 'bpmn') { try { d.xml = D.bpmnXml(D.parseBpmn({ code: code, line: 1 })); } catch (e) { d.xml = ''; } }
    diagrams.push(d);
    return '\n<div class="dg" data-k="' + k + '"></div>' + (htmlRel ? '\n\n<p class="hint"><a href="' + htmlRel + '">' + t.open + '</a></p>' : '') + '\n';
  });
}

// Khối ASCII (```…```) ngay trên dòng "> …: [x.html](…/x.html)" → thay bằng sơ đồ thật trong x.md (file nguồn không đổi)
function inlineAscii(body, src) {
  return body.replace(/^```[ \t]*(?:text)?[ \t]*\n[\s\S]*?^```[ \t]*\n(\s*\n)*(>[^\n]*\]\(([^)\s]+\.html)\)[^\n]*)/gm, function (all, blank, linkLine, href) {
    const md = path.resolve(path.dirname(src), decodeURI(href)).replace(/\.html$/, '.md');
    if (!fs.existsSync(md)) return all;
    const blocks = [];
    let raw = readRaw(md);
    const sec = linkLine.match(/(?:mục|section)\s+(\d+)/i);
    if (sec) {
      const m = raw.match(new RegExp('^## ' + sec[1] + '\\.[^\\n]*\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))', 'm'));
      if (!m) return all;
      raw = m[0];
    }
    raw.replace(/^```(mermaid|plantuml|puml|bpmn)[ \t]*\n[\s\S]*?^```[ \t]*$/gm, function (b) { blocks.push(b); return b; });
    if (!blocks.length) return all;
    return blocks.join('\n\n') + '\n\n' + linkLine;
  });
}

// Dòng "> Sơ đồ: [x.html](…/x.html) — mục N" (EN: "> Diagram: … — section N") → vẽ sơ đồ thật của x.md ngay trên dòng đó.
// x.md đã là một mục trong trang này → chỉ giữ link (relLink đổi thành link trong trang), không vẽ lặp.
function inlineLinked(body, src, docMap) {
  return body.replace(/^>\s*(?:Sơ đồ|Diagram)\s*:[^\n]*?\]\(([^)\s#]+\.html)(?:#[^)]*)?\)[^\n]*$/gm, function (linkLine, href) {
    const md = path.resolve(path.dirname(src), decodeURI(href)).replace(/\.html$/, '.md');
    if (docMap[md.replace(/\.en\.md$/, '.md')] || !fs.existsSync(md)) return linkLine;
    let raw = readRaw(md);
    const sec = linkLine.match(/(?:mục|section)\s+(\d+)(?:\.(\d+))?/i);
    if (sec) {
      const head = sec[2] ? '### ' + sec[1] + '\\.' + sec[2] + '\\b' : '## ' + sec[1] + '\\.';
      const m = raw.match(new RegExp('^' + head + '[^\\n]*\\n[\\s\\S]*?(?=^#{2,3} |(?![\\s\\S]))', 'm'));
      if (!m) return linkLine;
      raw = m[0];
    }
    const blocks = [];
    raw.replace(/^```(mermaid|plantuml|puml|bpmn)[ \t]*\n[\s\S]*?^```[ \t]*$/gm, function (b) { blocks.push(b); return b; });
    return blocks.length ? blocks.join('\n\n') : linkLine;
  });
}

// Ghi chú xám (blockquote: xem dạng hình, nguồn, viết ngày, cách làm việc…) là chuyện của người viết, người đọc không cần → bỏ.
// Riêng dòng "> Sơ đồ:" chưa vẽ được (sơ đồ là mục khác trong trang) giữ thành dòng chữ thường để bấm nhảy tới;
// dòng "> Figma:" của wireframe (link frame từng màn) cũng giữ — người đọc cần bấm sang hình vẽ.
function dropNotes(body) {
  return body.split('\n').filter(function (l) { return !/^>/.test(l) || /^>\s*(?:Sơ đồ|Diagram|Figma)\s*:/.test(l); })
    .map(function (l) { return l.replace(/^>\s*/, ''); }).join('\n').replace(/\n{3,}/g, '\n\n');
}

// Cây ASCII (├── / └──, vd cây chức năng) là danh sách phân cấp, không phải sơ đồ — giữ nguyên dạng chữ.
function isTree(inner) {
  const lines = inner.split('\n').filter(function (l) { return l.trim(); });
  return lines.length >= 3 && !/[├└]/.test(lines[0]) && lines.slice(1).every(function (l) { return /^[│ \t]*[├└]── /.test(l); });
}

// Wireframe: hình ASCII (khung ┌─┐) → ảnh frame Figma (img/scr-xx.png) nếu có, không thì vẽ từ ASCII (render-wireframes.js) — file .md giữ ASCII.
// Đồng thời kiểm số (n) trên hình khớp bảng phần tử.
function wireframeImages(body, src, issues) {
  W.check(body, path.relative(ROOT, src).replace(/\\/g, '/'), src).issues.forEach(function (p) { issues.push(p); });
  return W.stateImages(W.replaceBlocks(body, src), src);
}

// Khối ``` không ngôn ngữ còn ký tự vẽ khung → sơ đồ ASCII chưa có bản vẽ thật.
// Wireframe (thư mục wireframes/) dùng ASCII làm bản gốc của màn hình → không tính.
function asciiLeft(body) {
  const left = [];
  body.replace(/^```[ \t]*(?:text)?[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, function (all, inner, off) {
    if (!isTree(inner) && /[─│┌┐└┘├┤▼►◄▲]/.test(inner)) left.push(inner.split('\n')[0].trim().slice(0, 40));
    return all;
  });
  return left;
}

function buildPage(opts) {
  const t = opts.en ? UI.en : UI.vi;
  const outDir = path.dirname(opts.out);
  const docMap = {};
  opts.docs.forEach(function (d, i) { if (d.file) docMap[d.file] = slugId(i); });
  const used = new Set();
  const diagrams = [];
  const sections = [];
  const toc = [];
  const ascii = [];
  const wf = [];
  let lastGroup = null;

  opts.docs.forEach(function (d, i) {
    const src = d.file ? pick(d.file, opts.en) : null;
    let fm = {};
    let body = d.body || '';
    if (src) { const s = splitFm(readRaw(src)); fm = s.fm; body = s.body; }
    if (d.transform) body = d.transform(body);
    const base = src || d.base;
    if (src && /[\\/]wireframes[\\/]/.test(src)) body = wireframeImages(body, src, wf);
    if (base) body = inlineLinked(inlineAscii(body, base), base, docMap);
    body = dropNotes(body);
    if (!/[\\/]wireframes[\\/]/.test(base || "")) asciiLeft(body).forEach(function (h) { ascii.push(path.relative(ROOT, base || '').replace(/\\/g, '/') + ' — "' + h + '"'); });
    if (base) {
      const htmlFile = base.replace(/\.md$/, '.html');
      const htmlRel = fs.existsSync(htmlFile) ? encodeURI(path.relative(outDir, htmlFile).replace(/\\/g, '/')) : '';
      body = takeDiagrams(body, diagrams, htmlRel, t);
      // Chỉ đổi link ngoài khối ``` — trong khối (vd wireframe ASCII "[ Lọc ](5)") là chữ vẽ, không phải link.
      const rel = relLink(base, outDir, docMap, opts.en);
      body = body.split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/m).map(function (part, k) {
        return k % 2 ? part : part.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, rel);
      }).join('');
    }
    (body.match(CODE_RE) || []).forEach(function (c) { used.add(c); });
    const h1 = body.match(/^# (.+)$/m);
    const title = d.title || (h1 ? h1[1].trim() : path.basename(src || ''));
    if (h1 && !d.title) body = body.replace(/^# .+$/m, '');
    const meta = [];
    if (fm.status) meta.push('<span class="st st-' + fm.status + '">' + fm.status + '</span>');
    if (fm.updated) meta.push(t.updated + ': ' + fm.updated);
    if (d.note) meta.push(d.note);
    if (d.group !== lastGroup) { toc.push({ group: d.group }); lastGroup = d.group; }
    toc.push({ id: slugId(i), title: title, status: fm.status || d.status || '' });
    sections.push({ id: slugId(i), title: title, meta: meta.join(' · '), md: body, grp: d.group || '', empty: d.empty, pri: !!d.pri || /-srs\.md$/.test(src || '') });
  });

  return { t: t, sections: sections, toc: toc, diagrams: diagrams, used: used, ascii: ascii, wf: wf };
}

// Bản in (/export): khổ A4 như tài liệu thường — đầu trang (sản phẩm · tên chương), chân trang (ngày xuất · "Trang x / y"),
// trang bìa không đầu / chân trang, mỗi tài liệu là 1 chương sang trang mới, sơ đồ rộng in trên trang khổ ngang.
// Bảng chỉ xuống dòng giữa các từ (không ngắt giữa chữ), luôn nằm trong khổ giấy. Dàn trang bằng Paged.js (PAGED_CDN).
function printCss(pr) {
  const q = function (x) { return JSON.stringify(String(x || '')); };
  const box = 'font-size:8pt;color:#57606a;';
  return '@page{size:A4;margin:20mm 15mm 18mm 15mm;' +
    '@top-left{content:' + q(pr.header) + ';' + box + '}@top-right{content:string(chap);' + box + 'text-align:right}' +
    '@bottom-left{content:' + q(pr.footer) + ';' + box + '}@bottom-right{content:' + q(pr.page + ' ') + ' counter(page) " / " counter(pages);' + box + 'text-align:right}}\n' +
    '@page cover{@top-left{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-right{content:none}}\n' +
    'body{background:#fff;font-size:10.5pt;line-height:1.45}main{margin:0;padding:0;max-width:none}\n' +
    'section{background:none;border:0;border-radius:0;padding:0;margin:0;break-before:page}\n' +
    'h1.doc{font-size:20pt;margin:0 0 14px;padding-bottom:6px;border-bottom:2px solid #1f2328;string-set:chap content(text)}.meta{display:none}\n' +
    '.md h2{font-size:14pt;margin:18px 0 8px}.md h3{font-size:12pt;margin:14px 0 6px}.md h4{font-size:10.5pt}.md h2,.md h3,.md h4{break-after:avoid}\n' +
    '.md table{display:table;width:100%;max-width:100%;table-layout:auto;font-size:8.5pt;word-break:normal;overflow-wrap:break-word;hyphens:manual}\n' +
    '.md td code,.md th code{overflow-wrap:anywhere;font-size:8pt}.md tr,.md pre{break-inside:avoid}\n' +
    '.md pre{white-space:pre;overflow:visible;font-size:8pt}a{color:#0969da;text-decoration:none}a.code{color:inherit;border-bottom:0}\n' +
    '.dg,.dg.bp{height:auto !important;overflow:visible;border:0;cursor:default;break-inside:avoid;text-align:center}\n' +
    '.dg svg,.dg img{max-width:100% !important;height:auto;max-height:240mm}\n' +
    '.wfa{break-inside:avoid;font-size:9pt}\n' +
    // Sơ đồ rộng: trang riêng, xoay 90° để dùng chiều dài khổ A4 (Chrome không in được trang ngang lẫn trang dọc)
    '.dg.wide{break-before:page;break-after:page;position:relative;width:180mm;height:250mm;margin:0}\n' +
    '.dg.wide .rot{position:absolute;width:250mm;height:180mm;left:-35mm;top:35mm;transform:rotate(-90deg);display:flex;align-items:center;justify-content:center}\n' +
    '.dg.wide .rot svg,.dg.wide .rot img{max-width:100% !important;max-height:100%;width:auto;height:auto}\n' +
    // Tiêu đề / chú thích ngay trước sơ đồ rộng đi cùng trang với sơ đồ (không để trang chỉ có tiêu đề)
    '.dg.wide .cap{text-align:left;max-height:45mm;overflow:hidden}.dg.wide.hascap .rot{width:205mm;left:-12.5mm;top:57.5mm}.dg.wide.first{break-before:auto}.dg.wide .part{position:absolute;top:0;right:0;font-size:8pt;color:#57606a}\n' +
    '.cover{page:cover;height:245mm;display:flex;flex-direction:column;justify-content:center;text-align:center}\n' +
    '.cover .prod{font-size:13pt;color:#57606a;letter-spacing:.04em;text-transform:uppercase;margin-bottom:10px}.cover h1{font-size:28pt;margin:0 0 6px}.cover .sub{font-size:15pt;color:#57606a;margin-bottom:46px}\n' +
    '.cover table{margin:0 auto;font-size:11pt;border-collapse:collapse;text-align:left}.cover td{padding:5px 14px;border-bottom:1px solid #eaeef2}\n' +
    '.toc{break-before:page}.toc h1{font-size:20pt;margin:0 0 16px;padding-bottom:6px;border-bottom:2px solid #1f2328}\n' +
    '.toc .grp{font-weight:700;margin:14px 0 4px;text-transform:uppercase;font-size:8.5pt;color:#57606a;letter-spacing:.04em}\n' +
    '.toc a{display:flex;align-items:baseline;color:#1f2328;text-decoration:none;padding:2px 0}.toc a.l1{font-weight:600;margin-top:7px}.toc a.l2{padding-left:20px;font-size:9.5pt}\n' +
    '.toc .dots{flex:1;border-bottom:1px dotted #8c959f;margin:0 6px}.toc a::after{content:target-counter(attr(href), page)}\n' +
    '.hint,#zoom,footer,nav{display:none !important}\n';
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// Mã chạy trong trang chỉ khi in (/export): đánh số chương / mục, dựng mục lục, đưa sơ đồ rộng sang trang ngang, rồi dàn trang.
const PRINT_JS = [
  'const escH = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\\"": "&quot;" })[c]);',
  // Mỗi tài liệu = 1 chương; mục ## / ### / #### đánh lại số theo chương (bỏ số cũ trong .md)
  'function numberHeadings() { let ch = 0; secs.forEach(s => { const h1 = s.querySelector("h1.doc"); if (!h1) return; ch++; h1.textContent = ch + ". " + h1.textContent;',
  '  const cnt = [0, 0, 0]; let top = null;',
  '  s.querySelectorAll(".md h2, .md h3, .md h4").forEach((h, k) => { let lv = +h.tagName[1] - 2; if (top === null) top = lv; lv = Math.max(0, lv - top);',
  '    for (let j = 0; j < lv; j++) if (!cnt[j]) cnt[j] = 1; cnt[lv]++; for (let j = lv + 1; j < 3; j++) cnt[j] = 0;',
  '    const tn = document.createTreeWalker(h, NodeFilter.SHOW_TEXT).nextNode(); if (tn) tn.nodeValue = tn.nodeValue.replace(/^\\s*\\d+(?:\\.\\d+)*\\.?\\s+/, "");',
  '    h.insertAdjacentText("afterbegin", ch + "." + cnt.slice(0, lv + 1).join(".") + " "); h.dataset.lv = lv; if (!h.id) h.id = s.id + "-h" + k; }); }); }',
  // Mục lục: chương + mục cấp 1, số trang do Paged.js điền (target-counter)
  'function buildToc() { const box = document.getElementById("toc"); if (!box) return; const grps = new Set(Array.from(secs).map(s => s.dataset.grp)); let last = null; let html = "";',
  '  const row = (id, t, l) => \'<a class="l\' + l + \'" href="#\' + id + \'"><span class="t">\' + escH(t) + \'</span><span class="dots"></span></a>\';',
  '  secs.forEach(s => { const h1 = s.querySelector("h1.doc"); if (!h1) return; if (grps.size > 1 && s.dataset.grp !== last) { last = s.dataset.grp; html += \'<div class="grp">\' + escH(last) + "</div>"; }',
  '    html += row(s.id, h1.textContent, 1); s.querySelectorAll(\'.md [data-lv="0"]\').forEach(h => { html += row(h.id, h.textContent, 2); }); });',
  '  box.innerHTML = html; }',
  // Sơ đồ: dùng kích thước thật, thu vừa khổ; rộng quá và nằm ngang → trang riêng, xoay 90°
  'async function fitDiagrams() { const imgs = Array.from(document.querySelectorAll(".dg img")); await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));',
  '  document.querySelectorAll(".dg").forEach(el => { const svg = el.querySelector("svg"); let w = 0, h = 0, fig = svg;',
  '    if (svg) { const vb = svg.viewBox && svg.viewBox.baseVal; if (vb && vb.width) { svg.setAttribute("width", vb.width); svg.setAttribute("height", vb.height); svg.style.maxWidth = ""; w = vb.width; h = vb.height; } }',
  '    else { fig = el.querySelector("img"); if (fig) { w = fig.naturalWidth; h = fig.naturalHeight; } }',
  '    if (!(fig && w > 1050 && w > h * 1.2)) return;',
  // Rất dài (vd BPMN): cắt thành n phần, mỗi phần 1 trang xoay, chồng nhau ~4% để nối mạch
  '    // Vùng xoay ~945 x 680 px: chỉ cắt khi cả hình phải thu dưới 55% mà chiều cao còn chỗ phóng; mỗi phần nhắm cỡ ~75%',
  '    const fit = Math.min(945 / w, 680 / h); const n = svg && fit < 0.55 && 680 / h > fit * 1.3 ? Math.min(4, Math.ceil(w / (945 / Math.min(0.75, 680 / h)))) : 1;',
  '    if (n > 1) { const vb = svg.viewBox.baseVal, sw = vb.width / n, ov = sw * 0.04;',
  '      for (let i = n - 1; i >= 0; i--) { const c = i ? el.cloneNode(false) : el; const sv = i ? svg.cloneNode(true) : svg; const x0 = Math.max(vb.x, vb.x + i * sw - ov), x1 = Math.min(vb.x + vb.width, vb.x + (i + 1) * sw + ov);',
  '        sv.setAttribute("viewBox", x0 + " " + vb.y + " " + (x1 - x0) + " " + vb.height); sv.setAttribute("width", x1 - x0);',
  '        if (i) { c.appendChild(sv); el.after(c); } makeWide(c, sv, (i + 1) + " / " + n); } }',
  '    else makeWide(el, fig, ""); keepCaption(el); }); }',
  'function makeWide(el, fig, part) { el.classList.add("wide"); const rot = document.createElement("div"); rot.className = "rot"; fig.parentNode.insertBefore(rot, fig); rot.appendChild(fig);',
  '  if (part) rot.insertAdjacentHTML("beforeend", \'<div class="part">\' + part + "</div>"); }',
  'function keepCaption(el) { const caps = []; let p = el.previousElementSibling;',
  '  const isCap = n => /^H[1-4]$/.test(n.tagName) || (n.tagName === "P" && n.children.length === 1 && n.firstElementChild.tagName === "STRONG" && n.textContent.trim() === n.firstElementChild.textContent.trim()) || (n.tagName === "UL" && n.children.length <= 2 && n.textContent.length < 160);',
  '  while (p && caps.length < 4 && isCap(p)) { caps.unshift(p); p = p.previousElementSibling; }',
  '  if (!p) { let q = el.parentNode.previousElementSibling; while (q && q.classList.contains("meta")) q = q.previousElementSibling; if (q && q.matches("h1.doc")) { caps.unshift(q); el.classList.add("first"); } }',
  '  if (!caps.length) return; const cap = document.createElement("div"); cap.className = "cap"; caps.forEach(c => cap.appendChild(c)); el.insertBefore(cap, el.firstChild); el.classList.add("hascap"); }',
  'async function paginate() { await fitDiagrams(); buildToc(); window.PagedConfig = { auto: false };',
  '  const ok = await new Promise(r => { const s = document.createElement("script"); s.src = "__PAGED__"; s.onload = () => r(true); s.onerror = () => r(false); document.head.appendChild(s); });',
  '  if (ok && window.PagedPolyfill) await window.PagedPolyfill.preview(); else document.body.insertAdjacentHTML("beforeend", \'<div class="error">Paged.js</div>\'); }'
].join('\n') + '\n';

// pr (chỉ render-export.js truyền): bản để in PDF — bỏ thanh mục lục bên trái, thêm trang bìa + mục lục ở đầu
function renderHtml(page, title, otherHref, en, pr) {
  const t = page.t;
  const tocHtml = page.toc.map(function (x) {
    if (x.group !== undefined) return '<div class="grp">' + esc(x.group) + '</div>';
    return '<a href="#' + x.id + '">' + esc(x.title) + (x.status ? ' <span class="st st-' + esc(x.status) + '">' + esc(x.status) + '</span>' : '') + '</a>';
  }).join('\n');
  const secHtml = page.sections.map(function (s) {
    return '<section id="' + s.id + '"' + (s.pri ? ' class="pri"' : '') + (pr ? ' data-grp="' + esc(s.grp) + '"' : '') + '><h1 class="doc">' + esc(s.title) + '</h1><div class="meta">' + s.meta + '</div>' +
      (s.empty ? '<p class="hint">' + esc(s.empty) + '</p>' : '<div class="md"></div>') + '</section>';
  }).join('\n');
  const data = { md: page.sections.map(function (s) { return s.empty ? '' : s.md; }), dg: page.diagrams };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const hasBpmn = page.diagrams.some(function (d) { return d.lang === 'bpmn'; });
  return '<!DOCTYPE html>\n<html lang="' + t.lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(title) + '</title>\n<style>\n' +
    'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;color:#1f2328;background:#f6f7f9}\n' +
    'nav{position:fixed;top:0;left:0;bottom:0;width:290px;overflow:auto;background:#fff;border-right:1px solid #d0d7de;padding:14px 12px;box-sizing:border-box;font-size:13px}\n' +
    'nav h2{font-size:15px;margin:0 0 4px}nav .lang{font-size:12px;margin-bottom:10px;display:block}nav .grp{font-weight:600;color:#57606a;margin:14px 0 4px;text-transform:uppercase;font-size:11px;letter-spacing:.04em}\n' +
    'nav a{display:block;padding:3px 6px;border-radius:4px;color:#1f2328;text-decoration:none}nav a:hover{background:#f3f4f6}\n' +
    'main{margin-left:290px;padding:12px 32px 48px;max-width:1200px}\n' +
    'section{background:#fff;border:1px solid #d0d7de;border-radius:8px;padding:16px 24px;margin:16px 0}\n' +
    'h1.doc{font-size:22px;margin:0 0 4px}.meta{font-size:12px;color:#57606a;margin-bottom:8px}\n' +
    '.st{font-size:11px;padding:1px 6px;border-radius:10px;background:#eaeef2;color:#57606a}.st-approved{background:#dafbe1;color:#1a7f37}.st-in-review{background:#fff8c5;color:#9a6700}.st-draft{background:#eaeef2}\n' +
    '.md table{border-collapse:collapse;margin:8px 0;font-size:13px;display:block;overflow:auto}.md th,.md td{border:1px solid #d0d7de;padding:4px 8px;vertical-align:top}.md th{background:#f6f8fa}\n' +
    '.md pre{background:#f6f8fa;padding:10px;overflow:auto;border-radius:6px;font-size:12px}.md code{font-size:12px}.md blockquote{color:#57606a;border-left:3px solid #d0d7de;margin:8px 0;padding:0 12px}\n' +
    '.md h2{font-size:18px;border-bottom:1px solid #eaeef2;padding-bottom:4px}.md h3{font-size:16px}.md h4{font-size:14px}\n' +
    'a.code{color:#0969da;text-decoration:none;border-bottom:1px dotted #0969da}.target{background:#fff8c5 !important;transition:background 2s}\n' +
    W.CSS + '\n' +
    '.dg{overflow:auto;text-align:center;cursor:zoom-in;margin:8px 0}.dg:not(.bp) svg,.dg img{max-width:100%;height:auto}.dg.bp{height:420px;cursor:default;border:1px solid #eaeef2}\n' +
    '.error{color:#cf222e;background:#ffebe9;border:1px solid #ff8182;border-radius:6px;padding:10px;white-space:pre-wrap;font-family:monospace;text-align:left}\n' +
    '.hint{font-size:12px;color:#57606a}#zoom{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9;overflow:auto;padding:24px;box-sizing:border-box}#zoom div{background:#fff;padding:16px;border-radius:8px;min-width:fit-content}#zoom svg,#zoom img{max-width:none;height:auto}\n' +
    'footer{font-size:12px;color:#8c959f;margin-left:290px;padding:0 32px 24px}\n' + (pr ? printCss(pr) : '') + '</style>\n' +
    (hasBpmn ? '<link rel="stylesheet" href="' + D.BPMN_CDN + '/assets/diagram-js.css">\n<link rel="stylesheet" href="' + D.BPMN_CDN + '/assets/bpmn-js.css">\n<link rel="stylesheet" href="' + D.BPMN_CDN + '/assets/bpmn-font/css/bpmn-embedded.css">\n' : '') +
    '</head>\n<body>\n' + (pr ? '<main>\n' + pr.cover + '\n' + secHtml + '\n</main>\n' :
    '<nav><h2>' + esc(title) + '</h2>' + (otherHref ? '<a class="lang" href="' + esc(otherHref) + '">' + t.other + '</a>' : '') +
    '<div class="hint">' + esc(t.zoom) + '</div>\n' + tocHtml + '\n</nav>\n<main>\n' + secHtml + '\n</main>\n<footer>' + esc(t.note) + '</footer>\n') + '<div id="zoom"><div></div></div>\n' +
    '<script id="data" type="application/json">' + json + '</script>\n' +
    '<script src="' + MARKED_CDN + '"></script>\n' +
    '<script type="module">\n' +
    'const data = JSON.parse(document.getElementById("data").textContent);\n' +
    'const secs = document.querySelectorAll("section");\n' +
    'const PR = ' + (pr ? 'true' : 'false') + ';\n' + (pr ? PRINT_JS.replace('__PAGED__', PAGED_CDN) : '') +
    'if (!window.marked) { document.querySelectorAll(".md").forEach(el => { el.className = "error"; el.textContent = ' + JSON.stringify(t.offline) + '; }); }\n' +
    'else secs.forEach((s, i) => { const el = s.querySelector(".md"); if (el) el.innerHTML = marked.parse(data.md[i]); });\n' +
    'if (PR) numberHeadings();\n' +
    // Mã truy vết: chỗ định nghĩa = ô đầu dòng bảng hoặc đầu tiêu đề; lần đầu xuất hiện thắng
    'const RE = /\\b(?:FR|NFR|BR|MSG|US|TC|SCR|DEC|Q)-\\d+\\b|\\bF\\d\\.\\d{2}\\b/g;\n' +
    'const defs = {};\n' +
    'const mark = (el, c) => { if (!defs[c]) { defs[c] = "c-" + c; el.id = el.id || defs[c]; if (el.id !== defs[c]) defs[c] = el.id; } };\n' +
    '// SRS định nghĩa trước, rồi tới các tài liệu khác\n' +
    '[".pri .md", ".md"].forEach(sc => {\n' +
    'document.querySelectorAll(sc + " h2," + sc + " h3," + sc + " h4").forEach(h => { const m = h.textContent.trim().match(/^(?:[\\d.]+\\s+)?((?:FR|NFR|BR|MSG|US|TC|SCR|DEC|Q)-\\d+|F\\d\\.\\d{2})\\b/); if (m) mark(h, m[1]); });\n' +
    'document.querySelectorAll(sc + " tr").forEach(tr => { const td = tr.querySelector("td"); if (!td) return; const c = td.textContent.trim(); if (/^(?:(?:FR|NFR|BR|MSG|US|TC|SCR|DEC|Q)-\\d+|F\\d\\.\\d{2})$/.test(c)) mark(tr, c); });\n' +
    '});\n' +
    'const walker = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);\n' +
    'const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);\n' +
    'nodes.forEach(n => { const p = n.parentElement; if (!p || p.closest("a, pre, h1.doc, .meta, .dg")) return; RE.lastIndex = 0; if (!RE.test(n.nodeValue)) return;\n' +
    '  const frag = document.createDocumentFragment(); let last = 0; n.nodeValue.replace(RE, (c, off) => { frag.append(n.nodeValue.slice(last, off));\n' +
    '    const own = p.closest("[id]"); if (defs[c] && !(own && own.id === defs[c] && (p.matches("td:first-child, h2, h3, h4") || p.closest("td:first-child")))) { const a = document.createElement("a"); a.className = "code"; a.href = "#" + defs[c]; a.textContent = c; frag.append(a); } else frag.append(c);\n' +
    '    last = off + c.length; return c; }); frag.append(n.nodeValue.slice(last)); n.replaceWith(frag); });\n' +
    'document.addEventListener("click", e => { const a = e.target.closest("a.code"); if (!a) return; const el = document.getElementById(a.getAttribute("href").slice(1)); if (el) { el.classList.add("target"); setTimeout(() => el.classList.remove("target"), 2000); } });\n' +
    // Sơ đồ
    'const z = document.getElementById("zoom");\n' +
    'z.onclick = () => { z.style.display = "none"; }; document.addEventListener("keydown", e => { if (e.key === "Escape") z.style.display = "none"; });\n' +
    'const zoomable = el => { el.onclick = () => { z.firstChild.innerHTML = el.innerHTML; z.style.display = "block"; }; };\n' +
    'const dgs = document.querySelectorAll(".dg");\n' +
    'let mermaid = null; let mErr = false;\n' +
    'for (const el of dgs) {\n' +
    '  const d = data.dg[+el.dataset.k];\n' +
    '  if (d.lang === "plantuml") { el.innerHTML = "<img alt=\\"PlantUML\\" src=\\"" + d.src + "\\">"; zoomable(el); continue; }\n' +
    '  if (d.lang === "mermaid") {\n' +
    '    if (!mermaid && !mErr) { try { mermaid = (await import("' + D.MERMAID_CDN + '")).default; mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" }); } catch (e) { mErr = true; } }\n' +
    '    if (!mermaid) { el.className = "error"; el.textContent = ' + JSON.stringify(t.offline) + '; continue; }\n' +
    '    try { const r = await mermaid.render("m" + el.dataset.k, d.code); el.innerHTML = r.svg; zoomable(el); }\n' +
    '    catch (e) { el.className = "error"; el.textContent = ' + JSON.stringify(t.err) + ' + ":\\n" + (e && e.message ? e.message : e); }\n' +
    '    continue;\n' +
    '  }\n' +
    '  if (d.lang === "bpmn") {\n' +
    '    el.classList.add("bp");\n' +
    '    const ok = window.BpmnJS || await new Promise(r => { const s = document.createElement("script"); s.src = "' + D.BPMN_CDN + '/bpmn-navigated-viewer.production.min.js"; s.onload = () => r(true); s.onerror = () => r(false); document.head.appendChild(s); });\n' +
    '    if (!ok || !window.BpmnJS || !d.xml) { el.className = "error"; el.textContent = ' + JSON.stringify(t.offline) + '; continue; }\n' +
    '    try { const v = new BpmnJS({ container: el }); await v.importXML(d.xml); if (PR) { const r = await v.saveSVG(); el.classList.remove("bp"); el.innerHTML = r.svg; continue; } const c = v.get("canvas"); const bb = c.getActiveLayer().getBBox(); const sc = Math.max(0.6, Math.min(1, (el.clientWidth - 40) / bb.width)); el.style.height = Math.ceil(bb.height * sc + 40) + "px"; c.resized(); c.viewbox({ x: bb.x - 20 / sc, y: bb.y - 20 / sc, width: el.clientWidth / sc, height: el.clientHeight / sc }); } catch (e) { el.className = "error"; el.textContent = ' + JSON.stringify(t.err) + '; }\n' +
    '  }\n' +
    '}\n' +
    'if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }\n' +
    'if (PR) await paginate();\n' +
    'document.body.dataset.ready = "1";\n' +
    '</script>\n</body>\n</html>\n';
}

// ---------- Chạy ----------

function featureEntries(feature, t, en, srs, outFile) {
  const docs = featureDocs(feature);
  const entries = [];
  if (!docs.length) return [{ title: feature, group: feature, empty: t.none }];
  // Mã dùng trong tài liệu feature → lọc SRS
  const used = new Set();
  const modules = new Set();
  docs.forEach(function (f) { (readRaw(f).match(CODE_RE) || []).forEach(function (c) { used.add(c); const m = c.match(/^F(\d)\./); if (m) modules.add(m[1]); }); });
  docs.forEach(function (f) {
    if (/[\\/]test[\\/]testcases[\\/]/.test(f)) {
      entries.push({ file: f, group: feature, transform: function (b) { return dropSection(b, 2); } });
      const tcHtml = pick(f, en).replace(/\.md$/, '.html');
      const link = fs.existsSync(tcHtml) ? '<a href="' + encodeURI(path.relative(path.dirname(outFile), tcHtml).replace(/\\/g, '/')) + '">' + path.basename(tcHtml) + '</a>' : '';
      const sum = tcSummary(feature, t, en);
      if (sum) entries.push({ title: t.tcSum, group: feature, body: (link ? '> ' + t.tcNote + link + '\n\n' : '') + sum });
      return;
    }
    entries.push({ file: f, group: feature });
    // SRS phần của feature đặt ngay sau Discovery (feature mode)
    if (srs && /[\\/]discovery[\\/]/.test(f) && entries.srsSlot === undefined) entries.srsSlot = entries.length;
  });
  if (srs) {
    const srsFile = pick(srs, en);
    const body = srsPart(splitFm(readRaw(srsFile)).body, used, Array.from(modules));
    const link = '<a href="' + encodeURI(path.relative(path.dirname(outFile), srsFile).replace(/\\/g, '/')) + '">' + path.basename(srsFile) + '</a>';
    const st = splitFm(readRaw(srsFile)).fm.status || '';
    const e = { title: t.srsPart, base: srsFile, group: feature, pri: true, status: st, body: '> ' + t.srsNote + link + '\n\n' + body, note: st ? '<span class="st st-' + st + '">' + st + '</span>' : '' };
    entries.splice(entries.srsSlot !== undefined ? entries.srsSlot : 0, 0, e);
  }
  return entries;
}

// Danh sách tài liệu của 1 trang: feature = 1 feature (kèm phần SRS của nó); không ghi = cả sản phẩm. Dùng chung với render-export.js
function entriesFor(feature, en, out) {
  const t = en ? UI.en : UI.vi;
  const srs = findSrs();
  if (feature) return featureEntries(feature, t, en, srs, out);
  const prodDocs = ['project-profile.md', 'product-scope.md', 'feature-list.md'].map(function (n) { return path.join(DOCS, '_product', n); }).filter(fs.existsSync);
  let entries = prodDocs.map(function (f) { return { file: f, group: t.product }; });
  if (srs) entries.push({ file: srs, group: t.product });
  walkMd(path.join(DOCS, '_product', 'diagrams')).forEach(function (f) { entries.push({ file: f, group: t.product }); });
  // Preview sản phẩm chỉ gồm tài liệu cấp sản phẩm — tài liệu của từng feature xem ở preview riêng của feature
  const gl = path.join(DOCS, '_shared', 'glossary.md');
  if (fs.existsSync(gl)) entries.push({ file: gl, group: t.glossary });
  return entries;
}

function write(outFile, page, title, otherHref, en) {
  fs.writeFileSync(outFile, renderHtml(page, title, otherHref, en), 'utf8');
  console.log('  → ' + path.relative(ROOT, outFile).replace(/\\/g, '/') + ' · ' + page.sections.length + ' mục · ' + page.diagrams.length + ' sơ đồ');
  page.ascii.forEach(function (a) {
    console.log('    ⚠️ Còn sơ đồ ASCII: ' + a + '\n       → sửa: đã có sơ đồ thật thì bỏ khối ASCII, thay bằng dòng "> Sơ đồ: [x.html](…/x.html) — mục N"');
  });
  wfIssues(page);
}

// Lỗi / cảnh báo của ảnh wireframe (mỗi file báo 1 lần dù có cả trang VI và EN)
const wfSeen = {};
function wfIssues(page) {
  page.wf.forEach(function (p) { if (!wfSeen[p]) { wfSeen[p] = 1; console.log('    ' + p + ' (wireframe — kiểm lại: node _scripts/render-wireframes.js <file.md>)'); } });
}

// Xoá bản preview cũ trước khi sinh mới — trang luôn là bản mới, không sót nội dung của tài liệu đã xoá / đổi tên
function cleanOld(files) {
  files.forEach(function (f) {
    if (fs.existsSync(f)) { fs.unlinkSync(f); console.log('  🗑 Xoá bản cũ: ' + path.relative(ROOT, f).replace(/\\/g, '/')); }
  });
}

function main() {
  const feature = process.argv[2];
  const srs = findSrs();
  const slug = productSlug(srs);
  const outsOf = function (dir, name) { return [path.join(dir, name + '-preview.html'), path.join(dir, name + '-preview.en.html')]; };
  if (feature && fs.existsSync(path.join(DOCS, feature)) && SKIP_DIRS.indexOf(feature) < 0) cleanOld(outsOf(path.join(DOCS, feature), feature));
  if (!feature) {
    cleanOld(outsOf(path.join(DOCS, '_product'), slug));
    // feature không còn tài liệu nào → bỏ luôn preview cũ của nó
    features().forEach(function (fe) { if (!featureDocs(fe).length) cleanOld(outsOf(path.join(DOCS, fe), fe)); });
  }
  if (feature) {
    if (!fs.existsSync(path.join(DOCS, feature)) || SKIP_DIRS.indexOf(feature) >= 0) {
      console.log('❌ Không thấy feature: ' + feature + '. Có: ' + features().join(', '));
      process.exit(1);
    }
    if (!featureDocs(feature).length) { console.log('❌ Feature ' + feature + ' chưa có tài liệu nào.'); process.exit(1); }
    console.log('📄 Preview feature ' + feature);
    [false, true].forEach(function (en) {
      const out = path.join(DOCS, feature, feature + '-preview' + (en ? '.en' : '') + '.html');
      const page = buildPage({ out: out, en: en, docs: entriesFor(feature, en, out) });
      write(out, page, feature + ' — Preview', feature + '-preview' + (en ? '' : '.en') + '.html', en);
    });
    return;
  }
  console.log('📄 Preview cấp sản phẩm (' + slug + ')');
  [false, true].forEach(function (en) {
    const out = path.join(DOCS, '_product', slug + '-preview' + (en ? '.en' : '') + '.html');
    const page = buildPage({ out: out, en: en, docs: entriesFor(null, en, out) });
    write(out, page, slug.toUpperCase() + ' — Preview', slug + '-preview' + (en ? '' : '.en') + '.html', en);
  });
}

if (require.main === module) main();
module.exports = { wfIssues: wfIssues, UI: UI, DOCS: DOCS, ROOT: ROOT, SKIP_DIRS: SKIP_DIRS, entriesFor: entriesFor, buildPage: buildPage, renderHtml: renderHtml, features: features, featureDocs: featureDocs, findSrs: findSrs, productSlug: productSlug, readRaw: readRaw, splitFm: splitFm, esc: esc };
