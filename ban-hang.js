/* Tab Bán hàng: lộ trình sale mới gồm nội bộ, học sản phẩm, học cách bán, luyện tập.
   Phần công khai (câu hỏi bác sĩ, thông điệp, ca mổ) nằm trong mã. Phần học cách bán và quy trình công ty tải từ sheet NoiBo theo quyền. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function render(h) { app.innerHTML = h; window.scrollTo(0, 0); }
  function back(href, title) { return '<div class="pg-head"><a class="icon-btn" href="' + href + '" aria-label="Quay lại">‹</a><h1 class="pg-title">' + esc(title) + '</h1></div>'; }

  /* ---------- Thông điệp theo nhóm sản phẩm ---------- */
  var MSG = [
    { id: 'dao', name: 'Dao phẫu thuật nhãn khoa', color: '#2F78B7', line: 'Đáng giá hơn', who: 'Bác sĩ phẫu thuật',
      say: 'Độ sắc ổn định từ ca đầu đến ca cuối, đường rạch tự đóng, không chói dưới kính hiển vi.',
      proof: ['Thép bó sợi cứng', 'Mép cắt mài thẳng', 'Mặt vát MANI', 'Xử lý chống chói', '9 dòng, nhận biết bằng màu cán'],
      ask: 'Bác sĩ đang gặp vết mổ không kín phải khâu thêm khoảng bao nhiêu ca mỗi tháng?' },
    { id: 'chi', name: 'Chỉ phẫu thuật nhãn khoa', color: '#23956A', line: 'Chất lượng Nhật, chi phí hợp lý', who: 'Bác sĩ và khoa Dược',
      say: 'Kim bền qua nhiều mũi khâu, đuôi kim trơn, đủ mã để bác sĩ giữ đúng thói quen đang dùng.',
      proof: ['Lỗ đột chỉ khoan laser', '187 mã, 6 loại chỉ, 8 kiểu đầu kim', 'Mã tiêu biểu 1406 nylon 10-0', 'Kim liền chỉ, 12 sợi mỗi hộp'],
      ask: 'Khi khâu giác mạc, điều bác sĩ khó chịu nhất ở kim đang dùng là gì?' },
    { id: 'moi', name: 'Sản phẩm mới: kìm vi phẫu, móc, trocar', color: '#D9822B', line: 'Mở nhóm bác sĩ mới', who: 'Bác sĩ glôcôm, dịch kính võng mạc',
      say: 'Móc vào mắt qua cổng bên 1 mm sẵn có; kìm có thân chỉnh được độ dài, 25G và 27G.',
      proof: ['Móc mở vùng bè MTH-S', 'Kìm vi phẫu 10 mã', 'Trocar Kit 23G, 25G, 27G'],
      ask: 'Ca phaco kết hợp glôcôm, bác sĩ đang mở góc tiền phòng bằng dụng cụ gì?', note: 'Hỏi bộ phận RA tình trạng lưu hành từng mã trước khi chào.' }
  ];

  /* ---------- Sản phẩm theo ca mổ (bán kèm) ---------- */
  var COLS = ['Dao', 'Chỉ', 'Móc', 'Kìm', 'Trocar'];
  var CASES = [
    ['Đục thủy tinh thể', 'phaco', [1, 1, 0, 0, 0]],
    ['Glôcôm', 'glaucoma', [1, 1, 1, 0, 0]],
    ['Ghép giác mạc', 'keratoplasty', [1, 1, 0, 0, 0]],
    ['Mộng thịt', 'pterygium', [1, 1, 0, 0, 0]],
    ['Dịch kính, võng mạc', 'vitrectomy', [1, 1, 0, 1, 1]],
    ['Lác', 'strabismus', [0, 1, 0, 0, 0]],
    ['Tạo hình mi', 'eyelid', [0, 1, 0, 0, 0]]
  ];


  var D = window.BH_DATA || {}, FAQ = D.FAQ || [];

  /* ---------- Nội dung nội bộ: tải từ máy chủ theo quyền, chỉ giữ trong bộ nhớ (không lưu xuống máy) ---------- */
  var STEP_COL = ['#23956A', '#0E9AA7', '#2F78B7', '#6A55CF', '#D9822B', '#C2410C', '#E0483E'];
  var TRAIN = /^(Quy trình 7 bước|Nhóm ra quyết định|Kỹ năng|Tình huống|Cơ hội|Hướng bán|Luyện tập)/;
  var cache = null;
  function loadInt(me) {
    if (cache && cache.email === me.email && Date.now() - cache.at < 600000) return Promise.resolve(cache.r);
    return window.ManiApp.api('internal', { token: me.token }).then(function (r) { cache = r.ok ? { email: me.email, at: Date.now(), r: r } : null; return r; });
  }
  function rowsOf(r, re) { return r.rows.filter(function (x) { return re.test(x.g || ''); }); }
  function parse(c) {
    return String(c || '').split('\n').map(function (l) {
      var m = l.match(/^([A-Za-zÀ-ỹĐđ0-9][^:."“”→]{0,28}?):\s+(.+)$/);
      return m ? { k: m[1], v: m[2] } : { k: '', v: l };
    }).filter(function (x) { return x.v.trim(); });
  }
  function cap(v) { v = String(v || ''); return v.charAt(0).toUpperCase() + v.slice(1); }
  function field(c, k) { var f = parse(c).filter(function (x) { return x.k === k; })[0]; return f ? f.v : ''; }
  function kv(c) {
    var P = parse(c), lab = P.filter(function (x) { return x.k; });
    if (!lab.length) return '<div class="bh-ct">' + esc(c) + '</div>';
    return '<div class="kv bh-kv">' + P.map(function (x) { return x.k ? '<div><span>' + esc(x.k) + '</span>' + esc(cap(x.v)) + '</div>' : '<div class="full">' + esc(x.v) + '</div>'; }).join('') + '</div>';
  }
  function card(x, col) { return '<div class="bh-card" style="--c:' + (col || '#1F3864') + '"><div class="bh-card-h"><b>' + esc(x.t) + '</b></div>' + kv(x.c) + '</div>'; }
  function groupsOf(rows, strip) {
    var g = {}, order = [];
    rows.forEach(function (x) { var k = x.g || 'Khác'; if (!g[k]) { g[k] = []; order.push(k); } g[k].push(x); });
    return order.map(function (k) { return { name: strip ? k.replace(strip, '') : k, rows: g[k] }; });
  }
  function details(groups, col) {
    return groups.map(function (G) {
      return '<details class="bh-grp"><summary><b>' + esc(G.name) + '</b><em>' + G.rows.length + ' mục</em></summary>' + G.rows.map(function (x) { return card(x, col); }).join('') + '</details>';
    }).join('');
  }
  function stepNum(g) { var m = String(g).match(/Bước (\d)/); return m ? +m[1] : 0; }
  function steps(r) {
    return rowsOf(r, /^Quy trình 7 bước/).filter(function (x) { return /^Bước \d/.test(x.t); }).map(function (x) {
      return { n: +x.t.match(/^Bước (\d)/)[1], name: x.t.replace(/^Bước \d\s*·\s*/, ''), row: x };
    });
  }
  function sits(r) { return rowsOf(r, /^Tình huống/).map(function (x, i) { x.i = i; x.n = stepNum(x.g); return x; }); }

  /* Khung chung cho mọi trang nội bộ: kiểm tra đăng nhập, quyền, mạng; vẽ hình mờ email. */
  function intPage(title, href, body, after) {
    var A = window.ManiApp, me = A && A.auth(), head = back(href, title), here = location.hash;
    if (!me) { render(head + '<div class="bh-box bad"><small>Chưa đăng nhập</small>Đăng nhập để xem nội dung nội bộ.</div>'); return; }
    if (!(cache && cache.email === me.email)) render(head + '<div class="empty-s">Đang tải từ máy chủ…</div>');
    loadInt(me).then(function (r) {
      if (location.hash !== here) return;
      if (r.relogin) return A.logout(r.error);
      if (!r.ok) {
        var msg = r.denied ? r.error + ' Liên hệ quản lý nếu bạn cần quyền này.' : (r.error === 'Yêu cầu không hợp lệ' ? 'Máy chủ chưa cập nhật bản mới. Báo quản lý dán lại Code.gs.' : r.error);
        render(head + '<div class="bh-box bad"><small>Không xem được</small>' + esc(msg) + '</div>'); return;
      }
      var wm = esc(r.email + ' · ' + new Date().toLocaleDateString('vi-VN'));
      render(head + body(r) + '<div class="bh-wm" aria-hidden="true">' + new Array(40).join('<span>' + wm + '</span>') + '</div>');
      if (after) after(r);
    }).catch(function () { render(head + '<div class="bh-box bad"><small>Không kết nối được</small>Nội dung nội bộ chỉ xem khi có mạng.</div>'); });
  }
  var EMPTY = '<div class="empty-s">Chưa có nội dung. Quản lý thêm vào sheet NoiBo.</div>';


  /* ---------- Biểu tượng ---------- */
  function SV(d, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 30) + '" height="' + (s || 30) + '" aria-hidden="true">' + d + '</svg>'; }
  var IC = {
    build: '<path d="M3 21V8l9-5 9 5v13h-6v-6H9v6z" fill="currentColor"/>',
    box: '<path d="M12 2l9 5v10l-9 5-9-5V7z" fill="currentColor"/><path d="M3 7l9 5 9-5M12 12v10" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>',
    flow: '<circle cx="5" cy="6" r="3" fill="currentColor"/><circle cx="19" cy="12" r="3" fill="currentColor"/><circle cx="5" cy="18" r="3" fill="currentColor"/><path d="M8 6h4a4 4 0 0 1 4 4M8 18h4a4 4 0 0 0 4-4" stroke="currentColor" stroke-width="2.2" fill="none"/>',
    doc: '<path d="M6 2h9l5 5v15H6z" fill="currentColor"/><path d="M15 2v5h5M9 12h8M9 16h8" stroke="#fff" stroke-width="1.8" fill="none" opacity=".75"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
    search: '<circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="2.8" fill="none"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    ppl: '<circle cx="8" cy="8" r="3.4" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor"/><path d="M1.5 20c.6-4 3.3-6 6.5-6s5.9 2 6.5 6zM14 20c.3-2.6 1.3-4.4 3-5 2.6 0 4.6 1.8 5 5z" fill="currentColor"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2" fill="currentColor"/><rect x="2" y="6" width="20" height="4" rx="1.5" fill="currentColor"/><path d="M12 6v15" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0" stroke="currentColor" stroke-width="2" fill="none"/>',
    chat: '<path d="M3 4h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M19 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3h-4a2 2 0 0 1-2-2v-1" stroke="currentColor" stroke-width="1.8" fill="none"/>',
    list: '<rect x="4" y="3" width="16" height="19" rx="2" fill="currentColor"/><path d="M8 9l2 2 4-4M8 16h8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>',
    heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="currentColor"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.2" fill="none"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
    check: '<path d="M5 12l4 4 10-10" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    ask: '<path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="18.3" r="1.6" fill="currentColor"/>',
    bulb: '<path d="M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2z" fill="currentColor"/><rect x="9" y="19" width="6" height="3" rx="1" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.6" fill="none"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.7" fill="currentColor"/>',
    next: '<path d="M4 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    cards: '<rect x="7" y="3" width="13" height="17" rx="2.5" fill="currentColor" opacity=".55"/><rect x="3" y="5" width="13" height="17" rx="2.5" fill="currentColor"/>',
    redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M3 3v5h5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function ic(k, s) { return SV(IC[k], s); }
  var STEP_IC = ['search', 'ppl', 'gift', 'chat', 'list', 'doc', 'heart'];
  var HINT = function (t) { return '<div class="bh-hint"><i aria-hidden="true">👆</i>' + esc(t) + '</div>'; };
  function qp(k) { var m = location.hash.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function strip(g) { return String(g).replace(/^\d+\.\s*/, ''); }

  /* ---------- Ngăn trượt từ dưới lên ---------- */
  var sheetEl = null, sbgEl = null;
  function openSheet(h, col) {
    if (!sheetEl) {
      sbgEl = document.createElement('div'); sbgEl.className = 'bh-sbg';
      sheetEl = document.createElement('div'); sheetEl.className = 'bh-sheet';
      sheetEl.setAttribute('role', 'dialog'); sheetEl.setAttribute('aria-modal', 'true');
      document.body.appendChild(sbgEl); document.body.appendChild(sheetEl);
      sbgEl.addEventListener('click', closeSheet);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    }
    sheetEl.style.setProperty('--c', col || '#2C4A5E');
    sheetEl.innerHTML = '<button class="bh-sheet-x" aria-label="Đóng">' + ic('x', 18) + '</button>' + h;
    sheetEl.querySelector('.bh-sheet-x').onclick = closeSheet;
    sheetEl.scrollTop = 0;
    document.body.classList.add('bh-open');
  }
  function closeSheet() {
    document.body.classList.remove('bh-open');
    Array.prototype.forEach.call(document.querySelectorAll('.bh-nd.sel'), function (b) { b.classList.remove('sel'); });
  }

  /* ---------- Con đường: các trạm nối bằng đường cong có chấm chạy ---------- */
  var ROAD = null;
  function road(nodes) {
    return '<div class="bh-road" id="bh-road">' + nodes.map(function (n, i) {
      return '<div class="bh-stop' + (n.lock ? ' lock' : '') + '" style="--c:' + n.col + '" data-k="' + i + '">' +
        '<button class="bh-nd" style="--i:' + i + '" aria-label="' + esc(n.num + '. ' + n.title) + '">' + ic(n.lock ? 'lock' : n.icon) + '<span class="bh-nd-n">' + n.num + '</span></button>' +
        '<b>' + esc(n.title) + '</b><small>' + esc(n.sub) + '</small></div>';
    }).join('') + '</div>';
  }
  function bindRoad(nodes, onTap) {
    var el = document.getElementById('bh-road'); if (!el) return;
    ROAD = { nodes: nodes, onTap: onTap };
    var old = el.querySelector('svg.bh-path'); if (old) old.remove();
    var W = el.clientWidth || 340, GAP = 148, XS = [0.5, 0.8, 0.5, 0.2];
    var pts = nodes.map(function (n, i) { return [Math.round(W * XS[i % 4]), 40 + i * GAP]; });
    var H = 40 + (nodes.length - 1) * GAP + 104;
    el.style.height = H + 'px';
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var my = (pts[i - 1][1] + pts[i][1]) / 2;
      d += ' C' + pts[i - 1][0] + ' ' + my + ',' + pts[i][0] + ' ' + my + ',' + pts[i][0] + ' ' + pts[i][1];
    }
    el.insertAdjacentHTML('afterbegin', '<svg class="bh-path" width="' + W + '" height="' + H + '" aria-hidden="true"><path class="base" d="' + d + '"/><path class="dots" d="' + d + '"/></svg>');
    Array.prototype.forEach.call(el.querySelectorAll('.bh-stop'), function (st, k) {
      st.style.left = pts[k][0] + 'px'; st.style.top = (pts[k][1] - 32) + 'px';
      st.querySelector('.bh-nd').onclick = function () {
        closeSheet(); st.querySelector('.bh-nd').classList.add('sel');
        var f = window.ManiApp && window.ManiApp.fx; if (f && f.tap) f.tap();
        onTap(k);
      };
    });
  }
  var rsz = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rsz);
    rsz = setTimeout(function () { if (ROAD && document.getElementById('bh-road')) bindRoad(ROAD.nodes, ROAD.onTap); }, 150);
  });
  function sheetTop(icon, col, over, title) {
    return '<div class="bh-stop-h"><span class="bh-nd flat" style="--c:' + col + '">' + ic(icon) + '</span><div><small>' + esc(over) + '</small><b>' + esc(title) + '</b></div></div>';
  }
  function linkList(items) {
    return '<div class="bh-links">' + items.map(function (it) {
      return it.href ? '<a href="' + it.href + '"><span>' + esc(it.t) + '</span><em>' + esc(it.n || '') + ' ›</em></a>'
        : '<span class="off"><span>' + esc(it.t) + '</span><em>' + ic('lock', 14) + '</em></span>';
    }).join('') + '</div>';
  }

  /* ---------- Số liệu luyện tập trên máy (chỉ lưu mã băm câu hỏi, không lưu nội dung) ---------- */
  var PKEY = 'mani-bh-luyen';
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function pstore() {
    var s; try { s = JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { s = {}; }
    s.w = s.w || {}; s.b = s.b || {};
    if (s.d !== dayKey()) { s.d = dayKey(); s.n = 0; }
    return s;
  }
  function psave(s) { try { localStorage.setItem(PKEY, JSON.stringify(s)); } catch (e) { /* hết bộ nhớ */ } }
  function hid(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fx(k) { var f = window.ManiApp && window.ManiApp.fx; if (f && f[k]) f[k](); }

  /* ---------- Phân nhóm nội dung tải về ---------- */
  var TENDER = /thầu|muasamcong|tender/i;
  function noiboRows(r) { return r.rows.filter(function (x) { return !TRAIN.test(x.g || '') && !TENDER.test(x.g || ''); }); }
  function tenderRows(r) { return r.rows.filter(function (x) { return !TRAIN.test(x.g || '') && TENDER.test(x.g || ''); }); }
  function answerOf(x) {
    var ns = field(x.c, 'Nên nói'); if (ns) return ns;
    return [field(x.c, 'Ghi nhận'), field(x.c, 'Hỏi') || field(x.c, 'Đưa giải pháp')].filter(Boolean).join(' ');
  }
  function quizRows(r) {
    return rowsOf(r, /^Luyện tập/).map(function (x) {
      return { id: hid('q|' + x.t), chip: 'Kiến thức', col: '#2C4A5E', q: x.t,
        o: String(x.c).split('\n').map(function (l) { var m = l.match(/^(Đúng|Sai):\s*(.*?)\s*\|\s*(.*)$/); return m ? [m[2], m[1] === 'Đúng', m[3]] : null; }).filter(Boolean) };
    }).filter(function (q) { return q.o.length > 1; });
  }
  /* Câu hỏi dựng từ tình huống: đáp án đúng là "Nên nói" (hoặc Ghi nhận + Hỏi), sai là "Đừng" và câu của một tình huống khác. */
  function sitQuestions(r, step) {
    var SI = sits(r).filter(function (x) { return answerOf(x); }), out = [];
    SI.forEach(function (x, j) {
      if (step && x.n !== step) return;
      var right = answerOf(x), dont = field(x.c, 'Đừng'), why = field(x.c, 'Vì sao');
      var others = SI.filter(function (y) { return y.n !== x.n; }), y = others.length ? others[(j * 7 + 3) % others.length] : null;
      var o = [[right, true, why]];
      if (dont) o.push([cap(dont), false, 'Đây là điều nên tránh. ' + why]);
      if (y) o.push([answerOf(y), false, 'Câu này hợp với tình huống khác: “' + y.t + '”. ' + why]);
      var say = field(x.c, 'Khách nói');
      out.push({ id: hid('s|' + x.t), chip: 'Bước ' + x.n + ' · ' + x.t, col: STEP_COL[x.n - 1], q: say || field(x.c, 'Bối cảnh'), say: !!say, o: o });
    });
    return out;
  }
  function practicePool(r, step) { return (step ? [] : quizRows(r)).concat(sitQuestions(r, step)); }

  /* ---------- Trang chủ Bán hàng: thẻ luyện tập + con đường 5 chặng ---------- */
  var HS = { state: 'load' };
  function homeCounts(r) {
    var grp = function (R) { return groupsOf(R).map(function (G, k) { return { t: strip(G.name), n: G.rows.length, k: k }; }); };
    var NB = noiboRows(r), TD = tenderRows(r);
    return { noibo: NB.length, nbG: grp(NB), thau: TD.length, tdG: grp(TD), steps: steps(r).length, sits: sits(r).length,
      s6: sits(r).filter(function (x) { return x.n === 6; }).length, skills: rowsOf(r, /^Kỹ năng/).length, people: rowsOf(r, /^Nhóm ra quyết định/).length,
      plans: rowsOf(r, /^Hướng bán/).length, pool: practicePool(r).length };
  }
  function homeNodes() {
    var c = HS.c || {}, ok = HS.state === 'ok';
    var wait = { load: '…', deny: 'Cần cấp quyền', off: 'Cần có mạng', out: 'Cần đăng nhập', err: 'Chưa tải được' }[HS.state] || '…';
    var lock = HS.state === 'deny' || HS.state === 'out';
    return [
      { num: 1, title: 'Công ty và nội bộ', col: '#5A84A6', icon: 'build', lock: lock, sub: ok ? c.noibo + ' mục' : wait },
      { num: 2, title: 'Sản phẩm', col: '#2F78B7', icon: 'box', sub: '3 phần' },
      { num: 3, title: 'Cách bán', col: '#6A55CF', icon: 'flow', lock: lock, sub: ok ? c.steps + ' bước · ' + c.sits + ' tình huống' : wait },
      { num: 4, title: 'Thầu', col: '#C2410C', icon: 'doc', lock: lock, sub: ok ? c.thau + ' mục' : wait },
      { num: 5, title: 'Luyện tập', col: '#FF7A1A', icon: 'bolt', lock: lock, sub: ok ? c.pool + ' câu' : wait }
    ];
  }
  function practiceCard() {
    var s = pstore(), n = Math.min(s.n || 0, 10), nw = Object.keys(s.w).length;
    return '<a class="bh-prac" href="#/ban-hang/luyen"><div class="bh-ring"><svg width="66" height="66" aria-hidden="true"><circle class="bg" cx="33" cy="33" r="28"/>' +
      '<circle class="fg" cx="33" cy="33" r="28" style="--to:' + Math.round(176 * (1 - n / 10)) + '"/></svg><b>' + ic('bolt', 30) + '</b></div>' +
      '<div><h2>Luyện 10 câu hôm nay</h2><p>' + ((s.n || 0) >= 10 ? 'Đạt mục tiêu hôm nay: ' + s.n + ' câu' : 'Hôm nay: ' + (s.n || 0) + '/10 câu') + (nw ? ' · ' + nw + ' câu cần ôn' : '') + '</p>' +
      '<div class="chips"><span>Trắc nghiệm</span><span>Thẻ nhớ</span><span>Ôn câu sai</span></div></div></a>';
  }
  function homeSheet(k) {
    var c = HS.c || {}, ok = HS.state === 'ok', N = homeNodes()[k], note = '';
    if (N.lock || (!ok && k !== 1)) {
      note = '<div class="bh-box bad"><small>' + esc(N.sub) + '</small>' +
        (HS.state === 'deny' ? 'Bạn chưa được quản lý cấp quyền xem phần này. Liên hệ quản lý nếu bạn cần.' :
          HS.state === 'off' ? 'Phần này chỉ xem được khi có mạng.' : HS.state === 'out' ? 'Đăng nhập để xem phần này.' : 'Đang tải từ máy chủ, thử lại sau giây lát.') + '</div>';
    }
    var on = function (href) { return ok ? href : ''; }, items, desc;
    if (k === 0) {
      desc = 'Quy định công ty, CRM, lộ trình thử việc, tình huống nội bộ.';
      items = ok ? c.nbG.map(function (g) { return { t: g.t, n: g.n + ' mục', href: '#/ban-hang/noi-bo?g=' + g.k }; }) : [{ t: 'Quy định và quy trình nội bộ' }];
    } else if (k === 1) {
      desc = 'Bác sĩ hay hỏi gì, nói gì trong 30 giây, dùng sản phẩm nào cho ca mổ nào.';
      items = [{ t: 'Bác sĩ hỏi gì', n: FAQ.length + ' câu', href: '#/ban-hang/bac-si-hoi' }, { t: 'Thông điệp 30 giây', n: '3 nhóm', href: '#/ban-hang/thong-diep' }, { t: 'Bán theo ca mổ', n: '7 ca mổ', href: '#/ban-hang/ca-mo' }];
    } else if (k === 2) {
      desc = 'Đi theo 7 bước bán hàng của MANI. Mỗi bước có cơ hội cần nhận ra và tình huống cần xử lý.';
      items = [{ t: '7 bước bán hàng', n: (c.sits || 0) + ' tình huống', href: on('#/ban-hang/buoc') }, { t: 'Tất cả tình huống', n: '', href: on('#/ban-hang/tinh-huong') },
        { t: 'Kỹ năng bán', n: (c.skills || 0) + ' phần', href: on('#/ban-hang/ky-nang') }, { t: 'Nhóm ra quyết định', n: (c.people || 0) + ' phần', href: on('#/ban-hang/nguoi') },
        { t: 'Hướng bán', n: (c.plans || 0) + ' hướng', href: on('#/ban-hang/huong') }];
      note += '<div class="bh-rule2"><b>3 nguyên tắc</b><span>Hỏi ca mổ trước, giới thiệu sau</span><span>Xác minh trước khi trả lời, đúng thẩm quyền mới cam kết</span><span>Không chê đối thủ, cho dùng thử</span></div>';
    } else if (k === 3) {
      desc = 'Theo dõi gói thầu, đọc Tender Result, tra cứu trên muasamcong và xử lý tình huống khi thầu.';
      items = ok ? c.tdG.map(function (g) { return { t: g.t, n: g.n + ' mục', href: '#/ban-hang/thau?g=' + g.k }; })
        .concat([{ t: 'Tình huống thầu (bước 6)', n: c.s6 + ' tình huống', href: '#/ban-hang/buoc/6?x=th' }, { t: 'Luyện câu về thầu', n: '', href: '#/ban-hang/luyen?b=6' }]) : [{ t: 'Thầu và Tender Result' }, { t: 'Tra cứu thầu trên muasamcong' }];
    } else {
      var s = pstore();
      desc = 'Chọn câu trả lời tốt nhất, lật thẻ nhớ, ôn lại câu đã sai. Mỗi lượt 10 câu, có điểm và XP.';
      items = [{ t: 'Trắc nghiệm 10 câu', n: (c.pool || 0) + ' câu', href: on('#/ban-hang/luyen') }, { t: 'Thẻ nhớ tình huống', n: (c.sits || 0) + ' thẻ', href: on('#/ban-hang/the-nho') },
        { t: 'Ôn câu sai', n: Object.keys(s.w).length + ' câu', href: on('#/ban-hang/on-sai') }];
    }
    openSheet(sheetTop(N.lock ? 'lock' : N.icon, N.col, 'Chặng ' + N.num + ' / 5', N.title) + '<p class="bh-desc">' + esc(desc) + '</p>' + note + linkList(items), N.col);
  }
  function home() {
    var A = window.ManiApp, me = A && A.auth(), here = location.hash;
    if (!me) HS = { state: 'out' };
    else if (!(HS.email === me.email && HS.state === 'ok')) HS = { email: me.email, state: 'load' };
    render('<section class="lk-hero bh-hero"><h1>Lộ trình sale nhãn khoa</h1><p>Dành cho sale mới: hiểu công ty, nắm sản phẩm, biết cách bán, rồi luyện tập.</p>' +
      '<div class="bh-rule"><b>3 nguyên tắc</b><span>Hỏi ca mổ trước, giới thiệu sau</span><span>Xác minh trước khi trả lời, đúng thẩm quyền mới cam kết</span><span>Không chê đối thủ, cho dùng thử</span></div></section>' +
      practiceCard() + '<p class="bh-sec2">5 chặng cần đi</p>' + HINT('Chạm vào từng chặng để xem bên trong có gì') + road(homeNodes()));
    bindRoad(homeNodes(), homeSheet);
    if (!me) return;
    loadInt(me).then(function (r) {
      if (r.relogin) return A.logout(r.error);
      HS = r.ok ? { email: me.email, state: 'ok', c: homeCounts(r) } : { email: me.email, state: r.denied ? 'deny' : 'err' };
      if (location.hash === here) refreshHome();
    }).catch(function () { HS = { email: me.email, state: 'off' }; if (location.hash === here) refreshHome(); });
  }
  function refreshHome() {
    var N = homeNodes();
    Array.prototype.forEach.call(document.querySelectorAll('#bh-road .bh-stop'), function (st, k) {
      st.classList.toggle('lock', !!N[k].lock);
      st.querySelector('small').textContent = N[k].sub;
      var b = st.querySelector('.bh-nd'); b.firstChild.outerHTML = ic(N[k].lock ? 'lock' : N[k].icon);
    });
    if (ROAD) ROAD.nodes = N;
  }

  var fg = '';
  function faqPage() {
    var G = D.FAQ_GROUPS || [];
    var col = {}; G.forEach(function (g) { col[g[0]] = g[2]; });
    render(back('#/ban-hang', 'Bác sĩ hỏi gì') + '<p class="lead">Bấm vào câu hỏi để xem gợi ý trả lời. Trả lời ngắn, đúng tài liệu; chưa chắc thì hẹn xác nhận.</p>' +
      '<div class="bh-filter"><button data-g="" class="' + (fg ? '' : 'on') + '">Tất cả</button>' +
      G.map(function (g) { return '<button data-g="' + g[0] + '" class="' + (fg === g[0] ? 'on' : '') + '">' + esc(g[1]) + '</button>'; }).join('') + '</div>' +
      FAQ.filter(function (f) { return !fg || f.g === fg; }).map(function (f) {
        return '<details class="bh-faq" style="--c:' + col[f.g] + '"><summary>' + esc(f.q) + '</summary><div class="bh-faq-a"><p>' + esc(f.a) + '</p>' +
          (f.code ? '<p class="bh-code">' + esc(f.code) + '</p>' : '') + (f.tip ? '<p class="bh-note">' + esc(f.tip) + '</p>' : '') + '</div></details>';
      }).join(''));
    app.querySelectorAll('[data-g]').forEach(function (b) { b.addEventListener('click', function () { fg = b.getAttribute('data-g'); faqPage(); }); });
  }


  function msgPage() {
    render(back('#/ban-hang', 'Thông điệp sản phẩm') + MSG.map(function (m) {
      return '<div class="bh-card" style="--c:' + m.color + '"><div class="bh-card-h"><b>' + esc(m.name) + '</b><span class="bh-line">' + esc(m.line) + '</span></div>' +
        '<p class="bh-k">Nói với: <b>' + esc(m.who) + '</b></p><p class="bh-say">' + esc(m.say) + '</p>' +
        '<small class="kick">Bằng chứng</small><div class="pills">' + m.proof.map(function (p) { return '<span class="pill">' + esc(p) + '</span>'; }).join('') + '</div>' +
        '<small class="kick">Câu hỏi mở đầu</small><p class="bh-ask">' + esc(m.ask) + '</p>' + (m.note ? '<p class="bh-note">' + esc(m.note) + '</p>' : '') + '</div>';
    }).join(''));
  }

  function casePage() {
    var h = back('#/ban-hang', 'Bán theo ca mổ') + '<p class="lead">Đọc theo hàng: một ca mổ dùng những nhóm nào. Khách đã dùng một nhóm thì giới thiệu nhóm còn lại cùng hàng.</p>' +
      '<div class="tbl-wrap"><table class="tbl bh-mx"><thead><tr><th>Phẫu thuật</th>' + COLS.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      CASES.map(function (r) {
        return '<tr><td><a href="#/tra-cuu/ca-mo/' + r[1] + '">' + esc(r[0]) + ' ›</a></td>' + r[2].map(function (v) { return '<td>' + (v ? '<i class="bh-dot"></i>' : '') + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="bh-card" style="--c:#D2556B"><div class="bh-card-h"><b>Ví dụ: ca phaco</b><span class="bh-line">Tối thiểu 2 dao</span></div><ol class="bh-steps">' +
      ['Tạo cổng bên: MSP10 hoặc MST15', 'Đường rạch chính: MSL22, MSL24 hoặc MSL-SH', 'Mở rộng nếu cần: MRS, khi IOL lớn hơn vết mổ', 'Khâu nếu không kín: nylon 10-0, mã 1406', 'Kết hợp glôcôm: móc MTH-S qua cổng bên sẵn có']
        .map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><a class="kchip" href="#/tra-cuu/ca-mo/phaco">Xem chi tiết từng bước trong Tra cứu</a></div>';
    render(h);
  }



  /* ---------- 7 bước bán hàng: con đường 7 trạm ---------- */
  function stepNodes(r) {
    var SI = sits(r);
    return steps(r).map(function (s) {
      return { num: s.n, title: s.name, col: STEP_COL[s.n - 1], icon: STEP_IC[s.n - 1], sub: SI.filter(function (x) { return x.n === s.n; }).length + ' tình huống' };
    });
  }
  function stepSheet(r, s) {
    var col = STEP_COL[s.n - 1], P = parse(s.row.c), get = function (k) { return P.filter(function (x) { return x.k === k; })[0]; };
    var aim = get('Mục đích'), job = get('Việc làm'), who = get('Gặp ai'), pass = get('Qua bước khi');
    var rest = P.filter(function (x) { return [aim, job, who, pass].indexOf(x) < 0; });
    var ns = sits(r).filter(function (x) { return x.n === s.n; }).length, no = rowsOf(r, /^Cơ hội/).filter(function (x) { return stepNum(x.g) === s.n; }).length;
    var blk = function (t, v) { return '<div class="bh-blk"><h4>' + esc(t) + '</h4><p>' + esc(cap(v)) + '</p></div>'; };
    return sheetTop(STEP_IC[s.n - 1], col, 'Bước ' + s.n + ' / 7', s.name) +
      (aim ? '<p class="bh-aim">' + esc(cap(aim.v)) + '</p>' : '') +
      (job ? '<div class="bh-blk"><h4>Việc cần làm</h4><ul>' + job.v.split(/;\s*/).map(function (x) { return '<li>' + esc(cap(x)) + '</li>'; }).join('') + '</ul></div>' : '') +
      rest.map(function (x) { return x.k ? blk(x.k, x.v) : '<p class="bh-blk">' + esc(x.v) + '</p>'; }).join('') +
      (who ? blk('Gặp ai', who.v) : '') + (pass ? blk('Qua bước khi', pass.v) : '') +
      '<div class="bh-btns"><a class="bh-btn" href="#/ban-hang/buoc/' + s.n + '?x=th"><b>' + ns + '</b><span>Tình huống hay gặp</span></a>' +
      '<a class="bh-btn" href="#/ban-hang/buoc/' + s.n + '?x=co"><b>' + no + '</b><span>Cơ hội cần nhận ra</span></a>' +
      '<a class="btn bh-go" href="#/ban-hang/luyen?b=' + s.n + '">' + ic('bolt', 18) + ' Luyện bước ' + s.n + '</a></div>';
  }
  function stepsPage() {
    intPage('7 bước bán hàng', '#/ban-hang', function (r) {
      if (!steps(r).length) return EMPTY;
      return HINT('Chạm vào một bước để xem mục tiêu, việc cần làm và tình huống') + road(stepNodes(r)) +
        '<div class="bh-nav"><a class="btn ghost" href="#/ban-hang/tinh-huong">Tất cả tình huống</a><button class="btn ghost" id="bh-model">Ghi nhớ</button></div>';
    }, function (r) {
      var S = steps(r);
      bindRoad(stepNodes(r), function (k) { openSheet(stepSheet(r, S[k]), STEP_COL[S[k].n - 1]); });
      var m = document.getElementById('bh-model');
      if (m) m.onclick = function () {
        var M = rowsOf(r, /^Quy trình 7 bước/).filter(function (x) { return !/^Bước \d/.test(x.t); });
        openSheet(sheetTop('flow', '#2C4A5E', '7 bước bán hàng', 'Ghi nhớ') + (M.map(function (x) { return card(x, '#2C4A5E'); }).join('') || EMPTY));
      };
    });
  }

  /* Một bước: 3 thẻ Tình huống · Cơ hội · Tổng quan */
  function stepPage(n) {
    var x = qp('x') || 'th';
    intPage('Bước ' + n, '#/ban-hang/buoc', function (r) {
      var S = steps(r), s = S.filter(function (y) { return y.n === n; })[0];
      if (!s) return EMPTY;
      var col = STEP_COL[n - 1], CO = rowsOf(r, /^Cơ hội/).filter(function (y) { return stepNum(y.g) === n; }), SI = sits(r).filter(function (y) { return y.n === n; });
      var tab = function (k, t) { return '<a class="' + (x === k ? 'on' : '') + '" href="#/ban-hang/buoc/' + n + '?x=' + k + '">' + t + '</a>'; };
      var P = parse(s.row.c), body;
      if (x === 'co') body = CO.length ? CO.map(function (y) { return card(y, col); }).join('') : '<div class="empty-s">Chưa có.</div>';
      else if (x === 'tq') body = '<div class="kv bh-kv">' + P.map(function (y) { return y.k ? '<div><span>' + esc(y.k) + '</span>' + esc(cap(y.v)) + '</div>' : '<div class="full">' + esc(y.v) + '</div>'; }).join('') + '</div>';
      else body = SI.map(sitLink).join('') || EMPTY;
      return '<div class="bh-detail" style="--c:' + col + '"><span class="bh-who" style="--c:' + col + '">Bước ' + n + ' / 7</span><h2>' + esc(s.name) + '</h2></div>' +
        '<div class="bh-tabs" style="--c:' + col + '">' + tab('th', 'Tình huống (' + SI.length + ')') + tab('co', 'Cơ hội (' + CO.length + ')') + tab('tq', 'Tổng quan') + '</div>' + body +
        '<div class="bh-nav">' + (n > 1 ? '<a class="btn ghost" href="#/ban-hang/buoc/' + (n - 1) + '?x=' + x + '">‹ Bước ' + (n - 1) + '</a>' : '<span></span>') +
        '<a class="btn" href="#/ban-hang/luyen?b=' + n + '">' + ic('bolt', 18) + ' Luyện bước ' + n + '</a>' +
        (n < S.length ? '<a class="btn ghost" href="#/ban-hang/buoc/' + (n + 1) + '?x=' + x + '">Bước ' + (n + 1) + ' ›</a>' : '<span></span>') + '</div>';
    });
  }

  function sitLink(x) {
    var q = field(x.c, 'Khách nói') || field(x.c, 'Bối cảnh'), k = field(x.c, 'Loại');
    return '<a class="bh-sit" href="#/ban-hang/tinh-huong/' + x.i + '" style="--c:' + STEP_COL[(x.n || 1) - 1] + '">' +
      (k ? '<span class="bh-who" style="--c:' + STEP_COL[(x.n || 1) - 1] + '">' + esc(k) + '</span>' : '') + '<b>' + esc(x.t) + '</b><span>' + (field(x.c, 'Khách nói') ? '“' + esc(q) + '”' : esc(q)) + '</span></a>';
  }

  var filt = 0;
  function sitList() {
    intPage('Tất cả tình huống', '#/ban-hang/buoc', function (r) {
      var SI = sits(r), S = steps(r);
      return '<div class="bh-filter"><button data-n="0" class="' + (filt ? '' : 'on') + '">Tất cả</button>' +
        S.map(function (s) { return '<button data-n="' + s.n + '" class="' + (filt === s.n ? 'on' : '') + '">' + s.n + '. ' + esc(s.name) + '</button>'; }).join('') + '</div>' +
        (SI.filter(function (x) { return !filt || x.n === filt; }).map(sitLink).join('') || EMPTY);
    }, function () {
      app.querySelectorAll('[data-n]').forEach(function (x) { x.addEventListener('click', function () { filt = +x.getAttribute('data-n'); sitList(); }); });
    });
  }

  function skillPage() {
    intPage('Kỹ năng bán', '#/ban-hang', function (r) {
      var R = rowsOf(r, /^Kỹ năng/);
      return '<p class="lead">Dùng trong mọi bước: chuẩn bị, mở đầu, đặt câu hỏi, đọc tính cách, xử lý phản đối, chốt và sau bán.</p>' + (R.length ? details(groupsOf(R, /^Kỹ năng\s*·\s*/), '#6A55CF') : EMPTY);
    });
  }
  function peoplePage() {
    intPage('Nhóm ra quyết định', '#/ban-hang', function (r) {
      var R = rowsOf(r, /^Nhóm ra quyết định/);
      return '<p class="lead">Mỗi bệnh viện có nhiều người cùng quyết định. Một người có thể giữ nhiều vai. Ghi đủ trên CRM và chấm niềm tin, ảnh hưởng.</p>' + (R.map(function (x) { return card(x, '#23956A'); }).join('') || EMPTY);
    });
  }
  function planPage() {
    intPage('Hướng bán', '#/ban-hang', function (r) {
      var R = rowsOf(r, /^Hướng bán/);
      return '<p class="lead">Chọn 2 hướng hợp địa bàn, lên danh sách khách hàng và cập nhật trên CRM.</p>' + (R.map(function (x) { return card(x, '#D9822B'); }).join('') || EMPTY);
    });
  }


  /* ---------- Một tình huống: chuỗi hội thoại, chạm từng ô để lật ---------- */
  var KC = { 'Đừng': ['#E0483E', 'x'], 'Ghi nhận': ['#23956A', 'check'], 'Hỏi': ['#2F78B7', 'ask'], 'Đưa giải pháp': ['#6A55CF', 'bulb'], 'Nên nói': ['#6A55CF', 'chat'], 'Vì sao': ['#D9822B', 'info'], 'Bước tiếp': ['#0E9AA7', 'next'] };
  function sitDetail(i) {
    intPage('Tình huống', '#/ban-hang/buoc', function (r) {
      var x = sits(r)[i]; if (!x) return EMPTY;
      var S = steps(r), s = S.filter(function (y) { return y.n === x.n; })[0], col = STEP_COL[(x.n || 1) - 1], P = parse(x.c);
      var say = P.filter(function (f) { return f.k === 'Khách nói' || f.k === 'Bối cảnh'; })[0];
      var meta = P.filter(function (f) { return f.k === 'Người gặp' || f.k === 'Loại'; });
      var chain = P.filter(function (f) { return f !== say && meta.indexOf(f) < 0; });
      var same = sits(r).filter(function (y) { return y.n === x.n; }), nx = same[same.indexOf(x) + 1];
      return '<div class="bh-detail" style="--c:' + col + '"><a class="bh-who" style="--c:' + col + '" href="#/ban-hang/buoc/' + x.n + '">Bước ' + x.n + (s ? ' · ' + esc(s.name) : '') + '</a><h2>' + esc(x.t) + '</h2></div>' +
        (say ? '<div class="bh-bubble them"><small>' + esc(say.k) + '</small>' + (say.k === 'Khách nói' ? '“' + esc(say.v) + '”' : esc(say.v)) + '</div>' : '') +
        (meta.length ? '<div class="bh-meta">' + meta.map(function (m) { return '<span><small>' + esc(m.k) + '</small>' + esc(cap(m.v)) + '</span>'; }).join('') + '</div>' : '') +
        HINT('Tự nghĩ trước, rồi chạm từng ô để so đáp án') + '<div class="bh-chain">' +
        chain.map(function (f) {
          var c = KC[f.k] || ['#5A84A6', 'info'];
          return '<div class="bh-ch" style="--c:' + c[0] + '"><span class="bh-ch-dot">' + ic(c[1], 22) + '</span><button class="bh-flip"><span class="bh-flip-in">' +
            '<span class="bh-face front"><b>' + esc(f.k || 'Ghi chú') + '</b><span>' + ic('eye', 16) + ' Chạm để xem</span></span>' +
            '<span class="bh-face back"><b>' + esc(f.k || 'Ghi chú') + '</b><span class="t">' + esc(f.v) + '</span></span></span></button></div>';
        }).join('') + '</div>' +
        '<div class="bh-nav"><button class="btn ghost" id="bh-all">Xem hết</button>' +
        (nx ? '<a class="btn" href="#/ban-hang/tinh-huong/' + nx.i + '">Tình huống tiếp ›</a>' : '<a class="btn" href="#/ban-hang/luyen?b=' + x.n + '">' + ic('bolt', 18) + ' Luyện bước ' + x.n + '</a>') + '</div>';
    }, function () {
      Array.prototype.forEach.call(app.querySelectorAll('.bh-ch'), function (c) { c.querySelector('.bh-flip').onclick = function () { c.classList.toggle('shown'); }; });
      var a = document.getElementById('bh-all');
      if (a) a.onclick = function () { Array.prototype.forEach.call(app.querySelectorAll('.bh-ch'), function (c) { c.classList.add('shown'); }); };
    });
  }

  /* ---------- Luyện tập: trắc nghiệm 10 câu, ôn câu sai ---------- */
  var PS = null;
  function box() { return document.getElementById('bh-pr'); }
  function practice(mode, step) {
    var title = mode === 'wrong' ? 'Ôn câu sai' : step ? 'Luyện bước ' + step : 'Luyện 10 câu';
    intPage(title, '#/ban-hang', function () { return '<div id="bh-pr"></div>'; }, function (r) {
      var st = pstore(), all = practicePool(r, step);
      var list = mode === 'wrong' ? all.filter(function (q) { return st.w[q.id]; }) : all;
      if (!list.length) {
        box().innerHTML = mode === 'wrong' ? '<div class="bh-box ok"><small>Tuyệt vời</small>Không còn câu nào cần ôn.</div><div class="quick"><a class="btn" href="#/ban-hang/luyen">Luyện 10 câu mới</a></div>' : EMPTY;
        return;
      }
      PS = { mode: mode, step: step, i: 0, right: 0, list: shuffle(list.slice()).slice(0, 10).map(function (q) { return { id: q.id, chip: q.chip, col: q.col, q: q.q, say: q.say, o: shuffle(q.o.slice()) }; }) };
      drawQ();
    });
  }
  function drawQ() {
    var q = PS.list[PS.i], T = PS.list.length;
    box().innerHTML = '<div class="bh-prog"><i style="width:' + Math.round(100 * PS.i / T) + '%"></i></div>' +
      '<div class="bh-qmeta"><span>Câu ' + (PS.i + 1) + ' / ' + T + '</span><span class="ok">' + ic('check', 16) + ' ' + PS.right + '</span></div>' +
      '<div class="bh-qcard" style="--c:' + q.col + '"><span class="bh-who" style="--c:' + q.col + '">' + esc(q.chip) + '</span>' +
      (q.chip === 'Kiến thức' ? '<h2 class="bh-q">' + esc(q.q) + '</h2>' :
        '<div class="bh-bubble them"><small>' + (q.say ? 'Khách nói' : 'Bối cảnh') + '</small>' + (q.say ? '“' + esc(q.q) + '”' : esc(q.q)) + '</div><p class="bh-qp">' + (q.say ? 'Bạn trả lời thế nào?' : 'Bạn xử lý thế nào?') + '</p>') + '</div>' +
      '<div class="bh-opts">' + q.o.map(function (o, k) { return '<button class="opt" data-i="' + k + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><div id="bh-fb"></div>';
    var B = box().querySelectorAll('.opt');
    Array.prototype.forEach.call(B, function (b) {
      b.onclick = function () {
        var o = q.o[+b.getAttribute('data-i')], st = pstore();
        Array.prototype.forEach.call(B, function (x) { x.disabled = true; if (q.o[+x.getAttribute('data-i')][1]) x.classList.add('right'); });
        if (o[1]) { PS.right++; delete st.w[q.id]; fx('ok'); } else { b.classList.add('wrong'); st.w[q.id] = 1; fx('bad'); }
        st.n = (st.n || 0) + 1; psave(st);
        var last = PS.i >= T - 1, fb = document.getElementById('bh-fb');
        fb.innerHTML = '<div class="bh-box ' + (o[1] ? 'ok' : 'bad') + '"><small>' + (o[1] ? 'Chính xác' : 'Chưa tốt') + '</small>' + esc(o[2]) + '</div>' +
          '<div class="quick"><button class="btn big" id="bh-nx">' + (last ? 'Xem kết quả' : 'Câu tiếp') + '</button></div>';
        document.getElementById('bh-nx').onclick = function () { if (last) result(); else { PS.i++; drawQ(); window.scrollTo(0, 0); } };
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    });
  }
  function result() {
    var T = PS.list.length, R = PS.right, xp = R * 10 + (R === T ? 10 : 0), nw = Object.keys(pstore().w).length, A = window.ManiApp;
    if (A && A.xp) A.xp(xp);
    fx('done'); if (R / T >= 0.8) fx('confetti');
    var pct = Math.round(100 * R / T);
    box().innerHTML = '<div class="bh-res"><div class="bh-score" style="--p:' + pct + '"><b>' + R + '/' + T + '</b><span>câu đúng</span></div>' +
      '<h2>' + (pct === 100 ? 'Xuất sắc!' : pct >= 80 ? 'Làm tốt lắm!' : pct >= 50 ? 'Khá rồi, luyện thêm nhé!' : 'Cần ôn thêm') + '</h2>' +
      '<p class="bh-xp">+' + xp + ' XP</p></div>' +
      '<div class="bh-resbtn"><button class="btn big" id="bh-again">' + ic('redo', 18) + ' Luyện 10 câu nữa</button>' +
      (nw ? '<a class="btn big ghost" href="#/ban-hang/on-sai">Ôn ' + nw + ' câu sai</a>' : '') +
      '<a class="btn big ghost" href="#/ban-hang">Về Bán hàng</a></div>';
    var m = PS.mode, s = PS.step;
    document.getElementById('bh-again').onclick = function () { practice(m === 'wrong' ? 'mix' : m, s); };
    window.scrollTo(0, 0);
  }

  /* ---------- Thẻ nhớ tình huống: lật thẻ, tự chấm Nhớ / Chưa nhớ ---------- */
  var FS = null;
  function flashcards(step) {
    intPage('Thẻ nhớ tình huống', '#/ban-hang', function () { return '<div id="bh-pr"></div>'; }, function (r) {
      var st = pstore(), SI = sits(r).filter(function (x) { return answerOf(x) && (!step || x.n === step); });
      if (!SI.length) { box().innerHTML = EMPTY; return; }
      SI = shuffle(SI.slice()).sort(function (a, b) { return (st.b[hid('s|' + a.t)] || 0) - (st.b[hid('s|' + b.t)] || 0); }).slice(0, 10);
      FS = { list: SI, i: 0, ok: 0 };
      drawCard();
    });
  }
  function drawCard() {
    var x = FS.list[FS.i], T = FS.list.length, col = STEP_COL[x.n - 1], P = parse(x.c);
    var say = field(x.c, 'Khách nói'), ans = P.filter(function (f) { return /^(Ghi nhận|Hỏi|Đưa giải pháp|Nên nói)$/.test(f.k); }), why = field(x.c, 'Vì sao');
    box().innerHTML = '<div class="bh-prog"><i style="width:' + Math.round(100 * FS.i / T) + '%"></i></div><div class="bh-qmeta"><span>Thẻ ' + (FS.i + 1) + ' / ' + T + '</span><span class="ok">' + ic('check', 16) + ' ' + FS.ok + ' đã nhớ</span></div>' +
      '<button class="bh-fc" style="--c:' + col + '"><span class="bh-fc-in">' +
      '<span class="bh-fface front"><span class="bh-who" style="--c:' + col + '">Bước ' + x.n + ' · ' + esc(x.t) + '</span>' +
      '<span class="bh-bubble them"><small>' + (say ? 'Khách nói' : 'Bối cảnh') + '</small>' + (say ? '“' + esc(say) + '”' : esc(field(x.c, 'Bối cảnh'))) + '</span>' +
      '<span class="bh-fc-tip">' + ic('eye', 18) + ' Tự trả lời trong đầu, rồi chạm để lật</span></span>' +
      '<span class="bh-fface back">' + ans.map(function (f) { return '<span class="bh-fc-l"><small>' + esc(f.k) + '</small>' + esc(f.v) + '</span>'; }).join('') +
      (why ? '<span class="bh-fc-l why"><small>Vì sao</small>' + esc(why) + '</span>' : '') + '</span></span></button>' +
      '<div class="bh-fc-btn" hidden><button class="btn big bad" id="bh-no">Chưa nhớ</button><button class="btn big ok" id="bh-yes">Đã nhớ</button></div>';
    var fc = box().querySelector('.bh-fc'), bt = box().querySelector('.bh-fc-btn');
    fc.onclick = function () { fc.classList.toggle('flip'); bt.hidden = false; fx('tap'); };
    var go = function (ok) {
      var st = pstore(), id = hid('s|' + x.t);
      st.b[id] = ok ? Math.min((st.b[id] || 0) + 1, 5) : 0; st.n = (st.n || 0) + 1; psave(st);
      if (ok) { FS.ok++; fx('ok'); }
      if (FS.i >= T - 1) return cardResult();
      FS.i++; drawCard(); window.scrollTo(0, 0);
    };
    document.getElementById('bh-no').onclick = function () { go(false); };
    document.getElementById('bh-yes').onclick = function () { go(true); };
  }
  function cardResult() {
    var T = FS.list.length, xp = FS.ok * 5, A = window.ManiApp;
    if (A && A.xp) A.xp(xp);
    fx('done'); if (FS.ok / T >= 0.8) fx('confetti');
    box().innerHTML = '<div class="bh-res"><div class="bh-score" style="--p:' + Math.round(100 * FS.ok / T) + '"><b>' + FS.ok + '/' + T + '</b><span>thẻ đã nhớ</span></div>' +
      '<h2>' + (FS.ok === T ? 'Nhớ hết rồi!' : 'Thẻ chưa nhớ sẽ quay lại sớm hơn') + '</h2><p class="bh-xp">+' + xp + ' XP</p></div>' +
      '<div class="bh-resbtn"><button class="btn big" id="bh-again">' + ic('redo', 18) + ' 10 thẻ nữa</button><a class="btn big ghost" href="#/ban-hang/luyen">Trắc nghiệm</a><a class="btn big ghost" href="#/ban-hang">Về Bán hàng</a></div>';
    document.getElementById('bh-again').onclick = function () { flashcards(0); };
    window.scrollTo(0, 0);
  }

  /* ---------- Nội bộ và Thầu: các nhóm thu gọn, mở sẵn nhóm được chọn ---------- */
  function groupPage(title, rowsFn, lead, extra) {
    var g = qp('g');
    intPage(title, '#/ban-hang', function (r) {
      var G = groupsOf(rowsFn(r));
      if (!G.length) return EMPTY;
      return '<p class="lead">' + esc(lead) + '</p>' + (extra ? extra(r) : '') + G.map(function (X, k) {
        return '<details class="bh-grp" id="bh-g' + k + '"' + (String(k) === g ? ' open' : '') + '><summary><b>' + esc(strip(X.name)) + '</b><em>' + X.rows.length + ' mục</em></summary>' +
          X.rows.map(function (x) { return card(x, '#2C4A5E'); }).join('') + '</details>';
      }).join('');
    }, function () { var el = g !== '' && document.getElementById('bh-g' + g); if (el) el.scrollIntoView({ block: 'start' }); });
  }
  function internalPage() { groupPage('Công ty và nội bộ', noiboRows, 'Chỉ dành cho người được quản lý cấp quyền. Không chụp màn hình, không chuyển tiếp.'); }
  function tenderPage() {
    groupPage('Thầu', tenderRows, 'Theo dõi gói thầu, đọc Tender Result, tra cứu trên muasamcong. Không chia sẻ dữ liệu thầu ra ngoài.', function (r) {
      var n6 = sits(r).filter(function (x) { return x.n === 6; }).length;
      return '<div class="bh-btns two"><a class="bh-btn" style="--c:#C2410C" href="#/ban-hang/buoc/6?x=th"><b>' + n6 + '</b><span>Tình huống thầu (bước 6)</span></a>' +
        '<a class="bh-btn" style="--c:#FF7A1A" href="#/ban-hang/luyen?b=6"><b>' + ic('bolt', 22) + '</b><span>Luyện câu về thầu</span></a></div>';
    });
  }

  function route(h) {
    closeSheet(); ROAD = null;
    var path = h.split('?')[0].split('/');
    if (path[0] === 'thong-diep') return msgPage();
    if (path[0] === 'ca-mo') return casePage();
    if (path[0] === 'bac-si-hoi') return faqPage();
    if (path[0] === 'buoc' && path[1]) return stepPage(+path[1]);
    if (path[0] === 'buoc' || path[0] === 'quy-trinh') return stepsPage();
    if (path[0] === 'tinh-huong' && path[1]) return sitDetail(+path[1]);
    if (path[0] === 'tinh-huong') return sitList();
    if (path[0] === 'ky-nang') return skillPage();
    if (path[0] === 'nguoi') return peoplePage();
    if (path[0] === 'huong') return planPage();
    if (path[0] === 'luyen') return practice('mix', +qp('b') || 0);
    if (path[0] === 'on-sai') return practice('wrong', 0);
    if (path[0] === 'the-nho') return flashcards(+qp('b') || 0);
    if (path[0] === 'noi-bo') return internalPage();
    if (path[0] === 'thau') return tenderPage();
    home();
  }
  window.BanHang = { route: route };
})();
