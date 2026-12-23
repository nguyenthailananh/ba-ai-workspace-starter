#!/usr/bin/env node
// Hình màn hình cho /preview, /export thay cho khối wireframe ASCII (file .md giữ nguyên ASCII):
//   1. Ưu tiên ảnh frame Figma: img/scr-xx.png cạnh file .md (skill /wireframe tải về sau khi vẽ Figma) —
//      dùng cho hình ASCII ĐẦU TIÊN của mục "## n. SCR-xx …" (trạng thái chính).
//   2. Chưa có ảnh → vẽ ASCII thành hình: khung điện thoại xám, số (n) thành huy hiệu tròn, nút [ … ] có nền, {o} thành biểu tượng tròn.
// Dùng:  node _scripts/render-wireframes.js <file.md | thư mục> …
//        → kiểm số (n) trên hình khớp bảng phần tử ngay dưới, sinh trang xem thử {tên file}.wireframes.html trong thư mục tạm.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Khối ```text là wireframe khi có khung ┌─┐ … └─┘
const BLOCK_RE = /^```text[ \t]*\n([\s\S]*?)^```[ \t]*$/gm;
function isFrame(inner) {
  const l = inner.replace(/\n+$/, '').split('\n');
  return l.length >= 3 && /^┌─+┐\s*$/.test(l[0]) && /^└─+┘\s*$/.test(l[l.length - 1]);
}

// Ký tự khung bên trong màn → nét liền (ký tự chữ để hở giữa các dòng): v = nét dọc (f cả ô, d nửa dưới, u nửa trên), h = nét ngang (f, r nửa phải, l nửa trái)
const BOX = { '─': 'x-hf', '│': 'x-vf', '┌': 'x-vd x-hr', '┐': 'x-vd x-hl', '└': 'x-vu x-hr', '┘': 'x-vu x-hl', '├': 'x-vf x-hr', '┤': 'x-vf x-hl' };

// Một dòng trong màn → HTML, giữ đúng số ký tự để các cột thẳng hàng
function lineHtml(s) {
  const out = [];
  const re = /\((\d+)\)|\[[^\[\]]*\]|\{o\}|[─│┌┐└┘├┤]/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    out.push(esc(s.slice(last, m.index)));
    const w = m[0].length;
    if (m[1]) out.push('<b class="n" style="width:' + w + 'ch"><span>' + m[1] + '</span></b>');
    else if (m[0] === '{o}') out.push('<i class="ic"></i>');
    else if (BOX[m[0]]) out.push('<i class="bx ' + BOX[m[0]] + '"></i>');
    else out.push('<span class="bt">' + esc(m[0]) + '</span>');
    last = m.index + w;
  }
  out.push(esc(s.slice(last)));
  return out.join('') || ' ';
}

// Khối ASCII → HTML trên 1 dòng (không xuống dòng, để Markdown không cắt khối)
function asciiToHtml(inner) {
  const lines = inner.replace(/\n+$/, '').split('\n');
  const body = lines.slice(1, -1).map(l => {
    if (/^├─+┤\s*$/.test(l)) return '<div class="hr"></div>';
    const t = l.replace(/^│/, '').replace(/│\s*$/, '');
    if (/^═+$/.test(t.trim())) return '<div class="hr2"></div>';
    return '<div class="l">' + lineHtml(t) + '</div>';
  });
  return '<div class="wfa"><div class="ph">' + body.join('') + '</div></div>';
}

const CSS =
  '.wfa{margin:10px 0;font-family:Consolas,"Cascadia Mono","Courier New",monospace;font-size:13px;line-height:1.6;color:#333}' +
  '.wfa .ph{display:inline-block;background:#fafafa;border:2px solid #9a9a9a;border-radius:24px;padding:18px 14px 20px}' +
  '.wfa .l{white-space:pre;height:1.6em}' +
  '.wfa .hr{border-top:1.5px solid #c8c8c8;margin:6px -14px}' +
  '.wfa .hr2{border-top:2px solid #b0b0b0;margin:6px -14px 2px}' +
  '.wfa .n{display:inline-block;position:relative;height:1.6em;vertical-align:top;text-align:center;z-index:0}.wfa .n span{color:#fff;font:700 11px/1.6em "Segoe UI",Arial,sans-serif;position:relative;top:-1px}' +
  '.wfa .n::after{content:"";position:absolute;width:19px;height:19px;border-radius:50%;background:#3d3d3d;z-index:-1;top:50%;left:50%;transform:translate(-50%,-50%)}' +
  '.wfa .bx{display:inline-block;width:1ch;height:1.6em;vertical-align:top;position:relative}' +
  '.wfa .bx::before,.wfa .bx::after{content:"";position:absolute;background:#8a8a8a}' +
  '.wfa .x-vf::before{left:50%;width:1.5px;top:0;bottom:0}.wfa .x-vd::before{left:50%;width:1.5px;top:50%;bottom:0}.wfa .x-vu::before{left:50%;width:1.5px;top:0;bottom:50%}' +
  '.wfa .x-hf::after{top:50%;height:1.5px;left:0;right:0}.wfa .x-hr::after{top:50%;height:1.5px;left:50%;right:0}.wfa .x-hl::after{top:50%;height:1.5px;left:0;right:50%}' +
  '.wfa .x-hf::before{display:none}.wfa .bt{background:#e8e8e8;border-radius:4px;box-shadow:0 0 0 1px #c4c4c4}' +
  '.wfstates{display:flex;flex-wrap:wrap;gap:16px;margin:10px 0}.wfstates figure{margin:0;width:220px;text-align:center;font-size:12px;color:#57606a}.wfstates img{width:100%;height:auto;border:1px solid #d0d7de;border-radius:6px}' +
  '.wfimg{margin:10px 0}.wfimg img{width:375px;max-width:100%;height:auto;border:1px solid #d0d7de;border-radius:8px}' +
  '.wfa .ic{display:inline-block;width:3ch;height:1.6em;vertical-align:top;position:relative}' +
  '.wfa .ic::after{content:"";position:absolute;width:16px;height:16px;border-radius:50%;background:#cfcfcf;top:50%;left:50%;transform:translate(-50%,-50%)}';

// ---------- Kiểm ----------
// Bảng phần tử đầu tiên sau khối (trước heading ## hoặc khối ```text tiếp theo); null = không có bảng
function tableNums(md, fromIdx) {
  const nums = []; let inTable = false;
  for (const l of md.slice(fromIdx).split('\n')) {
    if (/^## /.test(l) || /^```text/.test(l)) break;
    if (/^\|\s*#\s*\|/.test(l)) { inTable = true; continue; }
    if (inTable) { if (!l.startsWith('|')) break; const m = l.match(/^\|\s*(\d+)\s*\|/); if (m) nums.push(Number(m[1])); }
  }
  return inTable ? nums : null;
}

function check(md, rel, src) {
  const issues = [];
  let count = 0, m;
  const re = new RegExp(BLOCK_RE.source, 'gm');
  while ((m = re.exec(md))) {
    if (!isFrame(m[1])) continue;
    count++;
    const at = rel + ':' + md.slice(0, m.index).split('\n').length;
    const scr = mainScreenOf(md, m.index);
    if (scr && src && !figmaImage(src, scr)) {
      const sec = md.slice(md.lastIndexOf('\n## ', m.index), m.index);
      if (/^>\s*Figma\s*:/m.test(sec)) issues.push(`⚠️ ${at}: ${scr} có frame Figma nhưng chưa tải ảnh img/${scr.toLowerCase()}.png → /preview, /export đang vẽ từ ASCII`);
    }
    const lens = m[1].replace(/\n+$/, '').split('\n').map(l => l.replace(/\s+$/, '').length);
    if (Math.max.apply(null, lens) !== Math.min.apply(null, lens)) issues.push(`⚠️ ${at}: các dòng của khung không cùng độ rộng → viền hình bị lệch`);
    const nums = []; m[1].replace(/\((\d+)\)/g, (x, d) => { nums.push(Number(d)); return x; });
    if (!nums.length) continue;
    const dup = nums.filter((n, i) => nums.indexOf(n) !== i);
    if (dup.length) issues.push(`❌ ${at}: trùng số ${dup.join(', ')}`);
    const miss = []; for (let i = 1; i <= Math.max.apply(null, nums); i++) if (nums.indexOf(i) < 0) miss.push(i);
    if (miss.length) issues.push(`⚠️ ${at}: nhảy số — thiếu ${miss.join(', ')} trên hình`);
    const tn = tableNums(md, m.index + m[0].length);
    if (!tn) { issues.push(`❌ ${at}: hình có số (n) nhưng không thấy bảng phần tử "| # |" ngay dưới`); continue; }
    const a = nums.filter(n => tn.indexOf(n) < 0), b = tn.filter(n => nums.indexOf(n) < 0);
    if (a.length) issues.push(`❌ ${at}: số ${a.join(', ')} có trên hình, thiếu dòng trong bảng phần tử`);
    if (b.length) issues.push(`❌ ${at}: số ${b.join(', ')} có trong bảng phần tử, thiếu trên hình`);
  }
  if (src) stateLinks(md).forEach(label => {
    const k = stateKey(label);
    if (k && !fs.existsSync(path.join(path.dirname(src), 'img', k + '.png'))) issues.push(`⚠️ ${rel}: frame "${label}" có link Figma nhưng chưa tải ảnh img/${k}.png`);
  });
  return { count, issues };
}

// Mục "## n. SCR-xx" chứa vị trí idx; trả mã SCR nếu khối ở idx là hình ASCII đầu tiên của mục (trạng thái chính)
function mainScreenOf(md, idx) {
  const before = md.slice(0, idx);
  const h = before.lastIndexOf('\n## ');
  if (h < 0) return null;
  const head = before.slice(h + 1).split('\n')[0].match(/^## [\d.]*\s*(SCR-\d+)\b/);
  if (!head) return null;
  const firstFrame = new RegExp(BLOCK_RE.source, 'gm');
  let m;
  while ((m = firstFrame.exec(before.slice(h)))) if (isFrame(m[1])) return null;
  return head[1];
}
function figmaImage(src, scr) {
  if (!src || !scr) return null;
  const p = path.join(path.dirname(src), 'img', scr.toLowerCase() + '.png');
  return fs.existsSync(p) ? p : null;
}

// Ảnh frame trạng thái phụ: link Figma "[SCR-xx — Tên trạng thái](…figma.com…)" trong bảng → img/scr-xx-{tên trạng thái không dấu}.png
function stateKey(label) {
  const m = label.match(/^(SCR-\d+)\s*[—-]\s*(.+)$/);
  if (!m) return null;
  return m[1].toLowerCase() + '-' + m[2].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
const STATE_LINK = /\[(SCR-\d+\s*[—-][^\]]+)\]\(https:\/\/(?:www\.)?figma\.com\/[^)]+\)/g;
function stateLinks(text) { const o = []; let m; const re = new RegExp(STATE_LINK.source, 'g'); while ((m = re.exec(text))) o.push(m[1].trim()); return o; }

// Sau mỗi bảng có link frame trạng thái phụ → thêm 1 hàng ảnh các trạng thái đó (ảnh đã tải về img/)
function stateImages(body, src) {
  if (!src) return body;
  return body.replace(/((?:^\|[^\n]*\n?)+)/gm, table => {
    const figs = stateLinks(table).filter(label => body.indexOf('alt="' + esc(label) + '"') < 0).map(label => {
      const k = stateKey(label);
      const p = k && path.join(path.dirname(src), 'img', k + '.png');
      return p && fs.existsSync(p) ? '<figure><img src="data:image/png;base64,' + fs.readFileSync(p).toString('base64') + '" alt="' + esc(label) + '"><figcaption>' + esc(label) + '</figcaption></figure>' : '';
    }).filter(Boolean);
    return figs.length ? table.replace(/\n?$/, '\n') + '\n<div class="wfstates">' + figs.join('') + '</div>\n' : table;
  });
}

// Hình ASCII phụ (không phải hình đầu) của mục SCR-xx ↔ ảnh trạng thái phụ: khớp theo thứ tự khi số hình phụ = số link trạng thái đã có ảnh trong mục
function stateImageFor(md, idx, src) {
  if (!src) return null;
  const h = md.lastIndexOf('\n## ', idx);
  if (h < 0 || !/^## [\d.]*\s*SCR-\d+\b/.test(md.slice(h + 1))) return null;
  const nx = md.indexOf('\n## ', idx);
  const sec = md.slice(h, nx < 0 ? md.length : nx);
  const at = idx - h;
  const extra = []; let m; const re = new RegExp(BLOCK_RE.source, 'gm'); let first = true;
  while ((m = re.exec(sec))) { if (!isFrame(m[1])) continue; if (first) { first = false; continue; } extra.push(m.index); }
  const labels = stateLinks(sec).filter(l => { const k = stateKey(l); return k && fs.existsSync(path.join(path.dirname(src), 'img', k + '.png')); });
  const i = extra.indexOf(at);
  if (i < 0 || extra.length !== labels.length) return null;
  return { label: labels[i], file: path.join(path.dirname(src), 'img', stateKey(labels[i]) + '.png') };
}

// Thay mọi khối wireframe ASCII trong nội dung Markdown bằng hình (cho /preview, /export). src = đường dẫn file .md (để tìm img/).
// Hình đầu của mục SCR-xx → ảnh Figma img/scr-xx.png; hình phụ → ảnh trạng thái phụ (xem stateImageFor); chưa có ảnh → vẽ từ ASCII.
function replaceBlocks(body, src) {
  return body.replace(new RegExp(BLOCK_RE.source, 'gm'), (all, inner, off) => {
    if (!isFrame(inner)) return all;
    const scr = mainScreenOf(body, off);
    const img = figmaImage(src, scr);
    if (img) return '<div class="wfimg"><img src="data:image/png;base64,' + fs.readFileSync(img).toString('base64') + '" alt="' + esc(scr) + '"></div>';
    const st = scr ? null : stateImageFor(body, off, src);
    if (st) return '<div class="wfimg"><img src="data:image/png;base64,' + fs.readFileSync(st.file).toString('base64') + '" alt="' + esc(st.label) + '"></div>';
    return asciiToHtml(inner);
  });
}

function readMd(f) { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); }

function main() {
  const args = process.argv.slice(2);
  if (!args.length) { console.log('Dùng: node _scripts/render-wireframes.js <file.md | thư mục> …'); process.exit(1); }
  let files = [];
  args.forEach(a => {
    const p = path.resolve(a);
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) files = files.concat(fs.readdirSync(p).filter(n => /\.md$/.test(n)).map(n => path.join(p, n)));
    else files.push(p);
  });
  let screens = 0, errs = 0, warns = 0;
  files.forEach(f => {
    if (!fs.existsSync(f)) { console.log('❌ Không thấy file: ' + f); errs++; return; }
    const rel = path.relative(process.cwd(), f).replace(/\\/g, '/');
    const md = readMd(f);
    const r = check(md, rel, f);
    if (!r.count) return;
    screens += r.count;
    console.log('🖼  ' + rel + ' — ' + r.count + ' hình');
    r.issues.forEach(i => console.log('  ' + i));
    errs += r.issues.filter(i => i.startsWith('❌')).length;
    warns += r.issues.filter(i => i.startsWith('⚠️')).length;
    const blocks = [];
    stateImages(replaceBlocks(md, f), f).replace(/<div class="wfstates">.*?<\/div>(?=\n)/g, x => { blocks.push(x); return ''; }).replace(/<div class="wf(?:img|a)">.*?<\/div><\/div>|<div class="wfimg">.*?<\/div>/g, x => { blocks.push(x); return x; });
    const out = path.join(os.tmpdir(), path.basename(f, '.md') + '.wireframes.html');
    fs.writeFileSync(out, '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{padding:20px}.wfa{margin:0 24px 24px 0;display:inline-block;vertical-align:top}' + CSS +
      '</style></head><body>' + blocks.join('') + '</body></html>');
    console.log('  → xem thử: ' + out);
  });
  console.log(`\n${screens} hình · ${errs} lỗi ❌ · ${warns} cảnh báo ⚠️`);
  if (errs) process.exit(1);
}

module.exports = { stateImages, asciiToHtml, replaceBlocks, check, isFrame, CSS };
if (require.main === module) main();
