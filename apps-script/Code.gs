/**
 * Máy chủ đăng nhập + đồng bộ tiến độ cho app Học MANI.
 * Chạy trên Google Apps Script, gắn với 1 Google Sheet trong Drive của quản lý.
 * Cách cài: xem DANG-NHAP.md trong repo.
 *
 * Người mới đăng nhập phải được QUẢN LÝ DUYỆT: yêu cầu gửi về Gmail của chủ Sheet (người triển khai
 * Web app), có nút Duyệt / Từ chối. Muốn gửi về email khác: Cài đặt dự án ▸ Thuộc tính tập lệnh ▸ ADMIN_EMAIL.
 *
 * Sheet tự tạo khi chạy lần đầu:
 *   - "DanhSach": email đã được duyệt (cột A). Quản lý cũng có thể tự nhập email vào đây.
 *   - "ChoDuyet": yêu cầu đăng nhập đang chờ / đã duyệt / đã từ chối.
 *   - "TienDo":   1 dòng / người. Cột tóm tắt để quản lý xem, cột cuối là dữ liệu đầy đủ (JSON).
 *   - "NoiBo":    nội dung nội bộ (quy trình, số liệu). Chỉ người có "Có" ở cột B sheet DanhSach mới tải được.
 *   - "NhatKy":   ai xem nội bộ, ai duyệt / từ chối, lúc nào.
 *
 * An toàn (bản 3):
 *   - Xoá email khỏi DanhSach ⇒ mọi máy của người đó bị đăng xuất ở lần gọi máy chủ kế tiếp.
 *   - Phiên đăng nhập hết hạn sau TOKEN_DAYS ngày, phải nhập mã mới.
 *   - Chỉ QUẢN LÝ (đang đăng nhập app bằng email quản lý) mới bấm Duyệt được; link duyệt hết hạn sau LINK_DAYS ngày.
 */
var APP_NAME = 'Học MANI';
var APP_URL = 'https://thang22p.github.io/ManiSale/';   // nút Duyệt mở trang duyệt trong app (tránh lỗi trang Google khi đang đăng nhập nhiều tài khoản)
var CODE_TTL = 600;        // mã 6 số có hiệu lực 10 phút
var MAX_TRIES = 5;         // số lần nhập sai tối đa / mã
var TOKEN_DAYS = 30;       // phiên đăng nhập hết hạn sau 30 ngày
var LINK_DAYS = 7;         // link Duyệt / Từ chối trong email hết hạn sau 7 ngày
var ASK_PER_HOUR = 10;     // tối đa 10 email xin duyệt / giờ (chống spam hộp thư quản lý)
var NOIBO_HEAD = ['Nhóm', 'Tiêu đề', 'Nội dung', 'Hiện (Có / Không)'];
var HEAD = ['Email', 'Họ tên', 'Vai trò', 'Khu vực', 'Cấp', 'Tổng XP', 'Sao', 'Bài đã học', 'Chuỗi ngày', 'Tỷ lệ đúng', 'Hoạt động cuối', 'Token', 'Dữ liệu', 'Dữ liệu (tiếp)', 'Dữ liệu (tiếp)', 'Dữ liệu (tiếp)'];
var CHUNK = 45000, NCHUNK = 4;  // 1 ô Sheet chứa tối đa 50.000 ký tự

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var fn = { request_code: requestCode, verify: verify, pull: pull, push: push, logout: logout, decide: decidePost_, internal: internal }[req.action];
    out = fn ? fn(req) : { ok: false, error: 'Yêu cầu không hợp lệ' };
  } catch (err) {
    out = { ok: false, error: 'Lỗi máy chủ: ' + err.message };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var q = (e && e.parameter) || {};
  if (q.a === 'approve' || q.a === 'reject') {
    // Link duyệt kiểu cũ: không duyệt ở đây nữa, chỉ quản lý đã đăng nhập app mới duyệt được.
    return HtmlService.createHtmlOutput('<div style="font-family:Arial,sans-serif;font-size:18px;color:#2C4A5E;padding:40px;text-align:center"><b>' + APP_NAME +
      '</b><p>Liên kết này đã cũ. Người xin cần gửi lại yêu cầu, quản lý duyệt bằng nút trong email mới.</p></div>').setTitle(APP_NAME);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true, app: APP_NAME })).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Sheet ---------- */
function sheet_(name, head) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (head) { sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  }
  return sh;
}
function normEmail_(s) { return String(s || '').trim().toLowerCase(); }
function validEmail_(s) { return s.length <= 100 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(s); }
function escHtml_(s) { return String(s == null ? '' : s).slice(0, 80).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* Dòng của email trong DanhSach: { row, internal } hoặc null. Quản lý luôn được phép, luôn xem được nội bộ. */
function listRow_(email) {
  if (email && email === adminEmail_()) return { row: 0, internal: true };
  var sh = sheet_('DanhSach', ['Email đã được duyệt', 'Xem nội bộ (Có)']), n = sh.getLastRow() - 1;
  if (n < 1 || !email) return null;
  var vals = sh.getRange(2, 1, n, 2).getValues();
  for (var i = 0; i < n; i++) if (normEmail_(vals[i][0]) === email) return { row: i + 2, internal: /^c[oó]$/i.test(String(vals[i][1]).trim()) };
  return null;
}
function allowed_(email) { return !!listRow_(email); }
function log_(email, action, note) {
  try { sheet_('NhatKy', ['Thời gian', 'Email', 'Hành động', 'Ghi chú']).appendRow([new Date(), email, action, note || '']); } catch (e) { /* bỏ qua */ }
}
function adminEmail_() {
  return normEmail_(PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL') || Session.getEffectiveUser().getEmail());
}
function secret_() {
  var pr = PropertiesService.getScriptProperties(), k = pr.getProperty('SECRET');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('SECRET', k); }
  return k;
}
function sign_(action, email) { return hash_(secret_() + '|' + action + '|' + email).slice(0, 32); }

/* ---------- Duyệt đăng nhập ---------- */
var PEND_HEAD = ['Thời gian', 'Email', 'Họ tên', 'Vai trò', 'Khu vực', 'Trạng thái', 'Xử lý lúc'];
function pendingRow_(email) {
  var sh = sheet_('ChoDuyet', PEND_HEAD), n = sh.getLastRow() - 1;
  if (n < 1) return null;
  var v = sh.getRange(2, 2, n, 1).getValues();
  for (var i = n - 1; i >= 0; i--) if (normEmail_(v[i][0]) === email) return { sh: sh, row: i + 2 };
  return null;
}
function askApproval_(email, req) {
  var cache = CacheService.getScriptCache();
  var p = pendingRow_(email);
  if (p && p.sh.getRange(p.row, 6).getValue() === 'Từ chối') return { ok: false, error: 'Yêu cầu đăng nhập của email này đã bị từ chối. Liên hệ quản lý nếu cần.' };
  if (cache.get('ask:' + email)) return { ok: false, pending: true, error: 'Yêu cầu đã gửi tới quản lý, đang chờ duyệt. Bạn sẽ nhận email khi được duyệt.' };
  var cnt = +(cache.get('ask-count') || 0);
  if (cnt >= ASK_PER_HOUR) return { ok: false, error: 'Đang có quá nhiều yêu cầu đăng nhập. Thử lại sau 1 giờ.' };
  cache.put('ask-count', String(cnt + 1), 3600);
  var raw = req.profile || {}, prof = { name: String(raw.name || '').slice(0, 60), role: String(raw.role || '').slice(0, 60), region: String(raw.region || '').slice(0, 60) };
  if (!p) sheet_('ChoDuyet', PEND_HEAD).appendRow([new Date(), email, prof.name, prof.role, prof.region, 'Chờ duyệt', '']);
  var url = (PropertiesService.getScriptProperties().getProperty('APP_URL') || APP_URL) + '#/duyet', t = Date.now();
  function link(a, label, bg) {
    return '<a href="' + url + '?a=' + a + '&e=' + encodeURIComponent(email) + '&t=' + t + '&k=' + sign_(a, email + '|' + t) + '" style="display:inline-block;padding:12px 22px;margin-right:8px;border-radius:10px;background:' + bg + ';color:#fff;text-decoration:none;font-weight:bold">' + label + '</a>';
  }
  MailApp.sendEmail({
    to: adminEmail_(),
    subject: '[' + APP_NAME + '] Duyệt đăng nhập: ' + (prof.name ? prof.name.replace(/[\r\n]/g, ' ') + ' · ' : '') + email,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#2C4A5E">' +
      '<p>Có người xin đăng nhập app <b>' + APP_NAME + '</b>:</p>' +
      '<table style="border-collapse:collapse;margin:8px 0 16px">' +
      [['Email', email], ['Họ tên', prof.name], ['Vai trò', prof.role], ['Khu vực', prof.region]].map(function (r) {
        return '<tr><td style="padding:4px 14px 4px 0;color:#6B7C8D">' + r[0] + '</td><td style="padding:4px 0"><b>' + (r[1] ? escHtml_(r[1]) : '(chưa nhập)') + '</b></td></tr>';
      }).join('') + '</table>' +
      link('approve', 'Duyệt', '#2E8B57') + link('reject', 'Từ chối', '#C0392B') +
      '<p style="color:#6B7C8D;font-size:13px;margin-top:18px">Nút Duyệt mở trang trong app; cần đăng nhập app bằng email quản lý. Link hết hạn sau ' + LINK_DAYS + ' ngày. ' +
      'Duyệt chỉ cho vào app; muốn cho xem nội bộ, ghi "Có" ở cột B sheet DanhSach.</p></div>'
  });
  cache.put('ask:' + email, '1', 21600);  // không gửi lại yêu cầu trong 6 giờ
  return { ok: false, pending: true, error: 'Đã gửi yêu cầu tới quản lý duyệt. Bạn sẽ nhận email khi được duyệt, sau đó quay lại đăng nhập.' };
}
function decidePost_(req) {
  var f = auth_(req);
  if (!f || f.email !== adminEmail_()) return { ok: false, needAdmin: true, error: 'Chỉ quản lý mới duyệt được. Đăng nhập app trên máy này bằng email quản lý, rồi bấm lại nút trong email.' };
  var a = req.a === 'approve' ? 'approve' : 'reject', email = normEmail_(req.e), t = +req.t || 0;
  if (!email || !t || String(req.k) !== sign_(a, email + '|' + t)) return { ok: false, error: 'Liên kết không hợp lệ, đã bị sửa hoặc là link kiểu cũ.' };
  if (Date.now() - t > LINK_DAYS * 864e5) return { ok: false, error: 'Liên kết đã quá ' + LINK_DAYS + ' ngày. Người này cần gửi lại yêu cầu.' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { var m = decide_(a, email); log_(email, a === 'approve' ? 'Được duyệt' : 'Bị từ chối', 'bởi ' + f.email); return { ok: true, message: m }; } finally { lock.releaseLock(); }
}
function decide_(a, email) {
  var p = pendingRow_(email);
  if (a === 'approve') {
    if (allowed_(email) && p && p.sh.getRange(p.row, 6).getValue() === 'Đã duyệt') return 'Email ' + email + ' đã được duyệt trước đó.';
    if (!allowed_(email)) sheet_('DanhSach', ['Email đã được duyệt', 'Xem nội bộ (Có)']).appendRow([email, '']);
    if (p) p.sh.getRange(p.row, 6, 1, 2).setValues([['Đã duyệt', new Date()]]);
    MailApp.sendEmail({ to: email, subject: '[' + APP_NAME + '] Tài khoản đã được duyệt',
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#2C4A5E"><p>Quản lý đã duyệt email <b>' + email + '</b>.</p><p>Mở app Học MANI ▸ Hồ sơ ▸ nhập email ▸ Gửi mã để đăng nhập.</p></div>' });
    return 'Đã duyệt ' + email + '. Người này đã nhận email báo và có thể đăng nhập.';
  }
  if (p) p.sh.getRange(p.row, 6, 1, 2).setValues([['Từ chối', new Date()]]);
  return 'Đã từ chối ' + email + '.';
}
function findRow_(col, value) {
  var sh = sheet_('TienDo', HEAD);
  var n = sh.getLastRow() - 1;
  if (n < 1 || !value) return null;
  var vals = sh.getRange(2, col, n, 1).getValues();
  for (var i = 0; i < n; i++) if (String(vals[i][0]) === value) return { sh: sh, row: i + 2 };
  return null;
}
function readData_(sh, row) {
  var s = sh.getRange(row, 13, 1, NCHUNK).getValues()[0].join('');
  return s ? JSON.parse(s) : null;
}
function writeData_(sh, row, json) {
  var parts = [];
  for (var i = 0; i < NCHUNK; i++) parts.push(json.slice(i * CHUNK, (i + 1) * CHUNK));
  sh.getRange(row, 13, 1, NCHUNK).setNumberFormat('@').setValues([parts]);
}
function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

/* ---------- Đăng nhập bằng mã 6 số ---------- */
function requestCode(req) {
  var email = normEmail_(req.email);
  if (!validEmail_(email)) return { ok: false, error: 'Email chưa đúng định dạng' };
  if (!allowed_(email)) return askApproval_(email, req);
  var cache = CacheService.getScriptCache();
  if (cache.get('wait:' + email)) return { ok: false, error: 'Vừa gửi mã. Đợi 60 giây rồi thử lại.' };
  var code = String(100000 + parseInt(hash_(Utilities.getUuid() + Math.random()).slice(0, 12), 16) % 900000);
  cache.put('code:' + email, JSON.stringify({ h: hash_(email + code), n: 0 }), CODE_TTL);
  cache.put('wait:' + email, '1', 60);
  MailApp.sendEmail({
    to: email,
    subject: 'Mã đăng nhập ' + APP_NAME + ': ' + code,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#2C4A5E">' +
      '<p>Mã đăng nhập app <b>' + APP_NAME + '</b> của bạn:</p>' +
      '<p style="font-size:32px;font-weight:bold;letter-spacing:6px;margin:12px 0">' + code + '</p>' +
      '<p>Mã có hiệu lực 10 phút. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p></div>'
  });
  return { ok: true };
}

function verify(req) {
  var email = normEmail_(req.email), code = String(req.code || '').replace(/\D/g, '');
  var cache = CacheService.getScriptCache();
  var raw = cache.get('code:' + email);
  if (!raw) return { ok: false, error: 'Mã đã hết hạn. Bấm Gửi lại mã.' };
  var c = JSON.parse(raw);
  if (c.h !== hash_(email + code)) {
    c.n++;
    if (c.n >= MAX_TRIES) { cache.remove('code:' + email); return { ok: false, error: 'Nhập sai quá nhiều lần. Bấm Gửi lại mã.' }; }
    cache.put('code:' + email, JSON.stringify(c), CODE_TTL);
    return { ok: false, error: 'Mã chưa đúng, còn ' + (MAX_TRIES - c.n) + ' lần thử.' };
  }
  cache.remove('code:' + email);
  var token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var f = findRow_(1, email), sh = sheet_('TienDo', HEAD), data = null;
    if (f) {
      // Giữ tối đa 5 thiết bị đăng nhập cùng lúc
      var now = Date.now(), toks = String(sh.getRange(f.row, 12).getValue() || '').split(',').filter(function (x) {
        var tt = +(x.split('~')[1] || 0); return x && (!tt || now - tt <= TOKEN_DAYS * 864e5);
      });
      toks.push(hash_(token) + '~' + now);
      sh.getRange(f.row, 12).setValue(toks.slice(-5).join(','));
      data = readData_(sh, f.row);
    }
    else { var r = HEAD.map(function () { return ''; }); r[0] = email; r[10] = new Date(); r[11] = hash_(token) + '~' + Date.now(); sh.appendRow(r); }
  } finally { lock.releaseLock(); }
  return { ok: true, token: token, email: email, data: data };
}

/* Kiểm tra phiên: token đúng, chưa hết hạn, email VẪN còn trong DanhSach. */
function auth_(req) {
  if (!req.token) return null;
  var h = hash_(String(req.token)), sh = sheet_('TienDo', HEAD), n = sh.getLastRow() - 1;
  if (n < 1) return null;
  var vals = sh.getRange(2, 1, n, 12).getValues(), now = Date.now();
  for (var i = 0; i < n; i++) {
    var toks = String(vals[i][11]).split(',').filter(String), hit = -1;
    for (var j = 0; j < toks.length; j++) if (toks[j].split('~')[0] === h) hit = j;
    if (hit < 0) continue;
    var row = i + 2, email = normEmail_(vals[i][0]), t = +(toks[hit].split('~')[1] || 0);
    if (!allowed_(email)) { sh.getRange(row, 12).setValue(''); return null; }          // đã bị xoá khỏi DanhSach: đăng xuất mọi máy
    if (!t) { toks[hit] = h + '~' + now; sh.getRange(row, 12).setValue(toks.join(',')); }  // phiên từ bản cũ: tính hạn từ bây giờ
    else if (now - t > TOKEN_DAYS * 864e5) { toks.splice(hit, 1); sh.getRange(row, 12).setValue(toks.join(',')); return null; }
    return { sh: sh, row: row, h: h, email: email };
  }
  return null;
}

/* Nội dung nội bộ: chỉ trả về cho người được quản lý ghi "Có" ở cột B sheet DanhSach. */
function internal(req) {
  var f = auth_(req);
  if (!f) return { ok: false, error: 'Phiên đăng nhập đã hết. Đăng nhập lại.', relogin: true };
  var lr = listRow_(f.email);
  if (!lr || !lr.internal) { log_(f.email, 'Bị chặn xem nội bộ', 'chưa được cấp quyền'); return { ok: false, denied: true, error: 'Bạn chưa được quản lý cấp quyền xem nội dung nội bộ.' }; }
  var sh = sheet_('NoiBo', NOIBO_HEAD), n = sh.getLastRow() - 1;
  var rows = n < 1 ? [] : sh.getRange(2, 1, n, 4).getDisplayValues()
    .filter(function (r) { return r[1] && !/^kh[oô]ng$/i.test(String(r[3]).trim()); })
    .map(function (r) { return { g: r[0], t: r[1], c: r[2] }; });
  log_(f.email, 'Xem nội bộ', rows.length + ' mục');
  return { ok: true, email: f.email, rows: rows };
}

function pull(req) {
  var f = auth_(req);
  if (!f) return { ok: false, error: 'Phiên đăng nhập đã hết. Đăng nhập lại.', relogin: true };
  return { ok: true, data: readData_(f.sh, f.row) };
}

function push(req) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var f = auth_(req);
    if (!f) return { ok: false, error: 'Phiên đăng nhập đã hết. Đăng nhập lại.', relogin: true };
    var d = req.data || {}, p = d.profile || {}, s = req.summary || {};
    var json = JSON.stringify(d);
    if (json.length > CHUNK * NCHUNK) return { ok: false, error: 'Dữ liệu quá lớn' };
    f.sh.getRange(f.row, 2, 1, 10).setValues([[p.name || '', s.role || p.role || '', p.region || '', s.level || '', s.xp || 0,
      s.stars || '', s.lessons || '', s.streak || 0, s.acc || '', new Date()]]);
    writeData_(f.sh, f.row, json);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function logout(req) {
  var f = auth_(req);
  if (f) {
    var toks = String(f.sh.getRange(f.row, 12).getValue() || '').split(',').filter(function (t) { return t && t.split('~')[0] !== f.h; });
    f.sh.getRange(f.row, 12).setValue(toks.join(','));
  }
  return { ok: true };
}

/* Chạy hàm này 1 lần trong trình soạn thảo để cấp quyền gửi mail và tạo sẵn 2 sheet. */
function caiDat() {
  sheet_('TienDo', HEAD);
  var ds = sheet_('DanhSach', ['Email đã được duyệt', 'Xem nội bộ (Có)']);
  if (!ds.getRange(1, 2).getValue()) ds.getRange(1, 2).setValue('Xem nội bộ (Có)').setFontWeight('bold');
  sheet_('ChoDuyet', PEND_HEAD);
  sheet_('NoiBo', NOIBO_HEAD);
  sheet_('NhatKy', ['Thời gian', 'Email', 'Hành động', 'Ghi chú']);
  secret_();
  MailApp.getRemainingDailyQuota();
  Logger.log('Yêu cầu duyệt đăng nhập sẽ gửi về: ' + adminEmail_());
}
