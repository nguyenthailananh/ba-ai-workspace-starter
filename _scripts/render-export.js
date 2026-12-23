#!/usr/bin/env node
// Xuất gói tài liệu BA ra PDF để gửi stakeholder, trình bày như tài liệu thường: trang bìa, mục lục đánh số có số trang,
// mỗi tài liệu 1 chương (mục đánh số 1.1, 1.1.1), đầu / chân trang, "Trang x / y", sơ đồ vẽ thật (rộng → trang ngang), khổ A4.
// Dùng:  node _scripts/render-export.js            → cả sản phẩm: docs/exports/{ngày}-{product}-package.pdf + .en.pdf
//        node _scripts/render-export.js <feature>  → 1 feature:   docs/exports/{ngày}-{feature}-package.pdf + .en.pdf
// Cần: Microsoft Edge hoặc Google Chrome (in PDF ở chế độ chạy ngầm) + Internet (tải thư viện vẽ sơ đồ, ảnh PlantUML).
// Chỉ ghi file trên máy, không gửi đi đâu. docs/exports/ nằm trong .gitignore (sinh lại được).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const P = require('./render-preview.js');

const OUT_DIR = path.join(P.DOCS, 'exports');
const WAIT = 240000; // ms tối đa chờ trang vẽ sơ đồ + dàn trang xong (thời gian thật) trước khi in

const TXT = {
  vi: { pkg: 'Tài liệu phân tích nghiệp vụ', scope: 'Phạm vi', all: 'Cả sản phẩm', date: 'Ngày xuất', docs: 'Số tài liệu', ver: 'Phiên bản', toc: 'Mục lục', page: 'Trang',
    draft: 'Bản nháp', review: 'Đang xem xét', approved: 'Đã duyệt' },
  en: { pkg: 'Business analysis documents', scope: 'Scope', all: 'Whole product', date: 'Exported on', docs: 'Documents', ver: 'Version', toc: 'Contents', page: 'Page',
    draft: 'Draft', review: 'In review', approved: 'Approved' }
};

function browser() {
  const env = process.env;
  const c = [
    path.join(env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(env.ProgramFiles || 'C:\\Program Files', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ];
  return c.filter(function (f) { return f && fs.existsSync(f); })[0];
}

function today() {
  const d = new Date();
  const z = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
}

function productName() {
  const srs = P.findSrs();
  if (srs) { const m = P.readRaw(srs).match(/^# (.+?)(?:\s+[—-]\s+.*)?$/m); if (m) return m[1].trim(); }
  return P.productSlug(srs).toUpperCase();
}

function featureName(feature, en) {
  const d = P.featureDocs(feature)[0];
  if (d) {
    const f = en && fs.existsSync(d.replace(/\.md$/, '.en.md')) ? d.replace(/\.md$/, '.en.md') : d;
    const m = P.readRaw(f).match(/^# (.+?)(?:\s+[—-]\s+.*)?$/m);
    if (m) return m[1].trim();
  }
  return feature;
}

function showDate(date, en) { const p = date.split('-'); return en ? date : p[2] + '/' + p[1] + '/' + p[0]; }

// Phiên bản trên trang bìa (thay cho nhãn trạng thái ở từng tài liệu): còn draft → Bản nháp; còn in-review → Đang xem xét; tất cả approved → Đã duyệt
function version(page, x) {
  const st = page.toc.filter(function (e) { return e.id && e.status; }).map(function (e) { return e.status; });
  if (st.indexOf('draft') >= 0) return x.draft;
  if (st.indexOf('in-review') >= 0) return x.review;
  return st.length ? x.approved : '';
}

// Trang bìa + khung mục lục (trang tự điền mục lục và số trang khi dàn trang)
function cover(page, feature, en, date) {
  const x = en ? TXT.en : TXT.vi;
  const esc = P.esc;
  const docs = page.toc.filter(function (e) { return e.id; });
  const rows = [[x.scope, feature ? featureName(feature, en) : x.all], [x.date, showDate(date, en)], [x.docs, String(docs.length)]];
  const v = version(page, x);
  if (v) rows.push([x.ver, v]);
  return '<div class="cover"><div class="prod">' + esc(productName()) + '</div><h1>' + esc(feature ? featureName(feature, en) : productName()) + '</h1><div class="sub">' + esc(x.pkg) + '</div><table>' +
    rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table></div>\n' +
    '<div class="toc"><h1>' + esc(x.toc) + '</h1><div id="toc"></div></div>';
}

// Điều khiển Edge / Chrome qua kênh DevTools (--remote-debugging-pipe): mở trang, chờ trang tự báo xong
// (body[data-ready="1"] — sau khi vẽ sơ đồ và Paged.js dàn trang), rồi in PDF theo khổ giấy trong CSS (@page).
// Không dùng --virtual-time-budget: thời gian mô phỏng trôi quá nhanh khi Paged.js dàn nhiều trang.
function printPdf(exe, url, out) {
  return new Promise(function (resolve, reject) {
    const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ba-export-browser-'));
    const child = cp.spawn(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
      '--remote-debugging-pipe', '--user-data-dir=' + prof, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
    const w = child.stdio[3], r = child.stdio[4];
    let id = 0, chunks = [], done = false;
    const pending = {};
    const finish = function (err, val) {
      if (done) return; done = true; clearTimeout(timer);
      try { w.write(JSON.stringify({ id: ++id, method: 'Browser.close' }) + '\0'); } catch (e) { /* đã đóng */ }
      setTimeout(function () { try { child.kill(); } catch (e) { /* */ } try { fs.rmdirSync(prof, { recursive: true }); } catch (e) { /* */ } }, 1500);
      if (err) reject(err); else resolve(val);
    };
    const timer = setTimeout(function () { finish(null, { ready: false, errors: 0 }); }, WAIT + 60000);
    r.on('data', function (d) {
      chunks.push(d); let buf = Buffer.concat(chunks); let i;
      while ((i = buf.indexOf(0)) >= 0) {
        const msg = JSON.parse(buf.slice(0, i).toString('utf8')); buf = buf.slice(i + 1);
        if (msg.id && pending[msg.id]) { const cb = pending[msg.id]; delete pending[msg.id]; cb(msg); }
      }
      chunks = [buf];
    });
    child.on('error', function (e) { finish(e); });
    function send(method, params, sessionId) {
      return new Promise(function (res, rej) {
        const m = { id: ++id, method: method, params: params || {} };
        if (sessionId) m.sessionId = sessionId;
        pending[m.id] = function (msg) { if (msg.error) rej(new Error(method + ': ' + msg.error.message)); else res(msg.result); };
        w.write(JSON.stringify(m) + '\0');
      });
    }
    const sleep = function (ms) { return new Promise(function (z) { setTimeout(z, ms); }); };
    (async function () {
      const t = await send('Target.createTarget', { url: 'about:blank' });
      const sid = (await send('Target.attachToTarget', { targetId: t.targetId, flatten: true })).sessionId;
      await send('Page.enable', {}, sid);
      await send('Page.navigate', { url: url }, sid);
      const val = async function (expr) { const x = await send('Runtime.evaluate', { expression: expr, returnByValue: true }, sid); return x.result ? x.result.value : undefined; };
      const start = Date.now(); let ready = false;
      while (Date.now() - start < WAIT) { await sleep(1000); if (await val('!!(document.body && document.body.dataset.ready === "1")')) { ready = true; break; } }
      const errors = await val('document.querySelectorAll(".error").length') || 0;
      const pdf = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true }, sid);
      fs.writeFileSync(out, Buffer.from(pdf.data, 'base64'));
      finish(null, { ready: ready, errors: errors });
    })().catch(function (e) { finish(e); });
  });
}

// Kiểm tối thiểu: trang vẽ + dàn trang xong, không có sơ đồ lỗi
function issuesOf(st) {
  const issues = [];
  if (!st.ready) issues.push('trang chưa vẽ / dàn trang xong trong ' + WAIT / 1000 + ' giây (mạng chậm?) — sơ đồ, số trang có thể thiếu');
  if (st.errors) issues.push(st.errors + ' chỗ lỗi (sơ đồ lỗi cú pháp hoặc không tải được thư viện — cần Internet)');
  return issues;
}

function pdfPages(file) {
  const b = fs.readFileSync(file).toString('latin1');
  const counts = (b.match(/\/Type\s*\/Pages\b[\s\S]{0,200}?\/Count\s+(\d+)/g) || []).map(function (m) { return +m.match(/\/Count\s+(\d+)/)[1]; });
  if (counts.length) return Math.max.apply(null, counts);
  return (b.match(/\/Type\s*\/Page\b/g) || []).length;
}

async function main() {
  const feature = process.argv[2];
  if (feature) {
    if (!fs.existsSync(path.join(P.DOCS, feature)) || P.SKIP_DIRS.indexOf(feature) >= 0) {
      console.log('❌ Không thấy feature: ' + feature + '. Có: ' + P.features().join(', '));
      process.exit(1);
    }
    if (!P.featureDocs(feature).length) { console.log('❌ Feature ' + feature + ' chưa có tài liệu nào.'); process.exit(1); }
  }
  const exe = browser();
  if (!exe) { console.log('❌ Không thấy Microsoft Edge / Google Chrome — cần một trong hai để in PDF.'); process.exit(1); }
  const name = feature || P.productSlug(P.findSrs());
  const date = today();
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log('📦 Xuất PDF ' + (feature ? 'feature ' + feature : 'cấp sản phẩm (' + name + ')'));
  let bad = 0;
  for (const en of [false, true]) {
    const out = path.join(OUT_DIR, date + '-' + name + '-package' + (en ? '.en' : '') + '.pdf');
    const tmp = path.join(os.tmpdir(), 'ba-export-' + process.pid + (en ? '-en' : '') + '.html');
    const page = P.buildPage({ out: out, en: en, docs: P.entriesFor(feature, en, out) });
    const title = (feature ? featureName(feature, en) : productName()) + ' — ' + (en ? TXT.en.pkg : TXT.vi.pkg);
    const x = en ? TXT.en : TXT.vi;
    const pr = { cover: cover(page, feature, en, date), header: productName() + (feature ? ' — ' + featureName(feature, en) : ''), footer: x.date + ' ' + showDate(date, en), page: x.page };
    fs.writeFileSync(tmp, P.renderHtml(page, title, null, en, pr), 'utf8');
    const url = 'file:///' + tmp.replace(/\\/g, '/').replace(/^\//, '');
    if (fs.existsSync(out)) fs.unlinkSync(out);
    let issues;
    try { issues = issuesOf(await printPdf(exe, url, out)); } catch (e) { issues = ['lỗi khi điều khiển trình duyệt: ' + e.message]; }
    if (process.env.BA_EXPORT_KEEP) console.log('    (giữ HTML tạm: ' + tmp + ')'); else fs.unlinkSync(tmp);
    if (!fs.existsSync(out) || fs.statSync(out).size < 2000) { console.log('  ❌ Không tạo được ' + path.relative(P.ROOT, out)); issues.forEach(function (i) { console.log('    ⚠️ ' + i); }); bad++; continue; }
    const kb = Math.round(fs.statSync(out).size / 1024);
    console.log('  → ' + path.relative(P.ROOT, out).replace(/\\/g, '/') + ' · ' + kb + ' KB · ' + pdfPages(out) + ' trang · ' + page.sections.length + ' tài liệu · ' + page.diagrams.length + ' sơ đồ');
    issues.forEach(function (i) { console.log('    ⚠️ ' + i); });
    page.ascii.forEach(function (a) { console.log('    ⚠️ Còn sơ đồ ASCII: ' + a); });
    P.wfIssues(page);
  }
  if (bad) process.exit(1);
}

main().catch(function (e) { console.log('❌ ' + e.message); process.exit(1); });
