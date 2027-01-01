#!/usr/bin/env node
/*
  Kiểm tra tự động toàn app trước khi đưa lên app thật.

  Cách chạy (từ thư mục gốc của kho):
    node tools/smoke.js                       chỉ phần công khai (chưa đăng nhập nội dung nội bộ)
    node tools/smoke.js --data <file.json>    kèm nội dung nội bộ thử, file nằm NGOÀI kho

  File --data có dạng { ok: true, rows: [{ g, t, c }, ...] } như máy chủ trả về.
  Không đưa file dữ liệu nội bộ vào kho.

  Việc làm: tự mở một máy chủ tĩnh, giả lập máy chủ Apps Script, đi qua mọi trang
  tìm được từ trang chủ và các tab (tối đa 3 lớp liên kết), chạm qua từng bước của
  các bài ca mổ mô phỏng, mở bài kiểm tra và trả lời 1 câu.
  Báo cáo: số trang, trang lỗi kèm lỗi. Có lỗi thì thoát với mã 1.
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const dataPath = argv.indexOf('--data') >= 0 ? argv[argv.indexOf('--data') + 1] : null;
const DATA = dataPath ? JSON.parse(fs.readFileSync(dataPath, 'utf8')) : { ok: false, denied: true };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary' };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

(async () => {
  const srv = await serve();
  const BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const browser = await chromium.launch();
  const ctx = await browser.newContext(Object.assign({}, devices['iPhone 13'], { locale: 'vi-VN', serviceWorkers: 'block' }));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  // Đăng ký sau nên được ưu tiên hơn lệnh chặn mạng ở trên
  await ctx.route(/script\.google(usercontent)?\.com/, async (route) => {
    let body = {};
    try { body = JSON.parse(route.request().postData() || '{}'); } catch (e) { /* bỏ qua */ }
    const res = body.action === 'internal' ? DATA : body.action === 'pull' ? { ok: true, data: {} } : { ok: true };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
  });
  await ctx.addInitScript(() => {
    if (!localStorage.getItem('mani-hoc-nhan-khoa-v1')) {
      localStorage.setItem('mani-hoc-nhan-khoa-v1', JSON.stringify({ profile: { name: 'Kiểm tra', role: 'nk', region: 'Hà Nội', color: '#2F78B7' }, sound: false }));
      localStorage.setItem('mani-hoc-auth', JSON.stringify({ email: 'kiem-tra@local', token: 'test' }));
    }
  });
  const page = await ctx.newPage();
  let errs = [];
  page.on('pageerror', (e) => errs.push(String(e).split('\n')[0]));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text().split('\n')[0]); });
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  const wait = (ms) => page.waitForTimeout(ms);

  const results = [];
  async function visit(hash, extra) {
    errs = [];
    await page.evaluate((h) => { location.hash = h; }, hash);
    await wait(500);
    let note = '';
    try { if (extra) note = (await extra()) || ''; } catch (e) { errs.push('Thao tác: ' + String(e).split('\n')[0]); }
    const text = (await page.locator('#app').innerText().catch(() => '')).trim();
    if (!text) errs.push('Trang trống');
    results.push({ hash, ok: !errs.length, errors: errs.slice(), note });
    return errs.length === 0;
  }
  async function links() {
    return page.evaluate(() => [...document.querySelectorAll('a[href^="#/"]')].map((a) => a.getAttribute('href').split('?')[0]));
  }

  await page.goto(BASE + '#/');
  await wait(dataPath ? 2500 : 1500);

  const BH = (fs.readFileSync(path.join(ROOT, 'ban-hang.js'), 'utf8').match(/#\/ban-hang\/[a-z-]+(?:\/[a-z0-9-]+)?/g) || []);
  const ROOTS = ['#/', '#/tra-cuu', '#/ban-hang', '#/on-tap', '#/ho-so', '#/so-do-mat', '#/giao-tiep', '#/giao-tiep/kho', '#/giao-tiep/dieu-duong', '#/giao-tiep/dieu-duong?m=tap', '#/giao-tiep/dieu-duong?m=tra', '#/giao-tiep/dieu-duong?m=chang&c=1', '#/giao-tiep/dieu-duong?m=chang&c=4', '#/giao-tiep/dieu-duong?m=nho&c=1', '#/giao-tiep/dieu-duong?m=nho&p=4', '#/giao-tiep/dieu-duong?m=quiz&c=5', '#/giao-tiep/dieu-duong?m=luyen', '#/giao-tiep/dieu-duong?m=quiz', '#/giao-tiep/dieu-duong?m=the', '#/giao-tiep/dieu-duong?m=song', '#/giao-tiep/dieu-duong?m=lat', '#/giao-tiep/dieu-duong?m=khung', '#/giao-tiep/dieu-duong?m=luyen&f=2', '#/giao-tiep/dieu-duong?m=lat&f=3', '#/giao-tiep/dieu-duong?m=song&f=4', '#/giao-tiep/dieu-duong?m=song&b=0', '#/giao-tiep/quy-tac', '#/giao-tiep/nhanh', '#/giao-tiep/truyen/s1', '#/chi-khau', '#/chi-khau/bang', '#/chi-khau/choi', '#/chi-khau/kiem-tra', '#/chi-khau/b/1', '#/chi-khau/b/2', '#/chi-khau/b/3', '#/chi-khau/b/4', '#/chi-khau/b/5', '#/chi-khau/b/6', '#/chi-khau/the', '#/chi-khau/the/all', '#/chi-khau/the/code', '#/chi-khau/kim/Z', '#/chi-khau/kim/R', '#/chi-khau/kim/Y', '#/chi-khau/kim/OV', '#/chi-khau/kim/T'].concat(['d1','d2','d3','d4','d5','d6','d7','d8'].map((d) => '#/giao-tiep/hoi-thoai/' + d)).concat([...new Set(BH)].filter((h) => !/\/$/.test(h)));
  const seen = new Set(), queue = ROOTS.map((h) => [h, 0]);
  while (queue.length && seen.size < 800) {
    const [h, d] = queue.shift();
    if (seen.has(h)) continue;
    seen.add(h);
    const isSim = /^#\/ly-thuyet\/ca-/.test(h), isQuiz = /^#\/bai\//.test(h);
    await visit(h, async () => {
      if (isSim) {
        const n = await page.locator('.sim-chip').count();
        for (let k = 0; k < n; k++) { await page.locator('.sim-chip').nth(k).click(); await wait(60); }
        return n ? n + ' bước' : '';
      }
      if (isQuiz) {
        const opt = page.locator('.opt, .tf-btn, .choice').first();
        if (await opt.count()) { await opt.click(); await wait(80); const chk = page.locator('.ls-foot .btn').last(); if (await chk.count()) await chk.click().catch(() => {}); await wait(150); return 'đã trả lời 1 câu'; }
      }
      return '';
    });
    if (d < 3) (await links()).forEach((l) => { if (!seen.has(l)) queue.push([l, d + 1]); });
    if (isSim || isQuiz) { await page.evaluate(() => { location.hash = '#/'; }); await wait(200); }
  }

  await browser.close();
  srv.close();
  const bad = results.filter((r) => !r.ok);
  const sims = results.filter((r) => /^#\/ly-thuyet\/ca-/.test(r.hash));
  console.log('KIỂM TRA TỰ ĐỘNG · ' + (dataPath ? 'có nội dung nội bộ thử' : 'chỉ phần công khai'));
  console.log('Số trang đã mở: ' + results.length + ' · Ca mổ mô phỏng: ' + sims.length + ' · Lỗi: ' + bad.length);
  sims.forEach((r) => console.log('  ' + (r.ok ? 'OK ' : 'LỖI') + ' ' + r.hash + (r.note ? ' (' + r.note + ')' : '')));
  bad.forEach((r) => console.log('LỖI ' + r.hash + ' → ' + [...new Set(r.errors)].join(' | ')));
  if (argv.indexOf('--list') >= 0) results.forEach((r) => console.log('  ' + r.hash));
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
