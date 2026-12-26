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

  function home() {
    var SV = function (d) { return '<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">' + d + '</svg>'; };
    var I = {
      lock: SV('<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.2" fill="none"/>'),
      ask: SV('<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2.9-1.2 1.8v.6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.4" fill="currentColor"/>'),
      flow: SV('<circle cx="5" cy="6" r="3" fill="currentColor"/><circle cx="19" cy="12" r="3" fill="currentColor"/><circle cx="5" cy="18" r="3" fill="currentColor"/><path d="M8 6h4a4 4 0 0 1 4 4M8 18h4a4 4 0 0 0 4-4" stroke="currentColor" stroke-width="2" fill="none"/>'),
      ppl: SV('<circle cx="8" cy="8" r="3.4" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor"/><path d="M1.5 20c.6-4 3.3-6 6.5-6s5.9 2 6.5 6zM14 20c.3-2.6 1.3-4.4 3-5 2.6 0 4.6 1.8 5 5z" fill="currentColor"/>'),
      chat: SV('<path d="M3 4h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M19 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3h-4a2 2 0 0 1-2-2v-1" stroke="currentColor" stroke-width="1.8" fill="none"/>'),
      flag: SV('<path d="M4 21V4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 4h13l-3 4.5 3 4.5H5z" fill="currentColor"/>'),
      bolt: SV('<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>'),
      star: SV('<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="currentColor"/>')
    };
    var L = 'Cần cấp quyền';
    var STAGES = [
      ['1', 'Công ty và quy trình nội bộ', 'Quy định, CRM, thầu, tra cứu muasamcong, lộ trình thử việc.', [
        ['#/ban-hang/noi-bo', 'Nội bộ', 'Quy định, CRM, Tender Result, thử việc', '#8796A5', L, I.lock, 'bh-lock']]],
      ['2', 'Học sản phẩm', 'Bác sĩ hay hỏi gì và trả lời ra sao, nói gì trong 30 giây, dùng sản phẩm nào cho ca mổ nào.', [
        ['#/ban-hang/bac-si-hoi', 'Bác sĩ hỏi gì', 'Câu hỏi thật, gợi ý trả lời, mã nên nhớ', '#2F78B7', FAQ.length + ' câu hỏi', I.ask],
        ['#/ban-hang/thong-diep', 'Thông điệp 30 giây', 'Nói gì cho từng nhóm sản phẩm', '#0E9AA7', '3 nhóm', '<img src="img/dao/family.webp" alt="">'],
        ['#/ban-hang/ca-mo', 'Bán theo ca mổ', 'Một ca mổ dùng những nhóm nào', '#D2556B', '7 ca mổ', '<img src="img/chi/op-cataract.webp" alt="">']]],
      ['3', 'Học cách bán', 'Đi theo 7 bước bán hàng của MANI. Mỗi bước có cơ hội cần nhận ra và tình huống cần xử lý.', [
        ['#/ban-hang/buoc', 'Bán hàng theo 7 bước', 'Từng bước: mục tiêu, cơ hội, tình huống', '#1F3864', L, I.flow, 'bh-lock'],
        ['#/ban-hang/ky-nang', 'Kỹ năng bán', 'Mở đầu, đặt câu hỏi, DISC, xử lý phản đối, chốt', '#6A55CF', L, I.chat, 'bh-lock'],
        ['#/ban-hang/nguoi', 'Nhóm ra quyết định', 'Ai quyết, ai dùng, ai thẩm định, ai hướng dẫn', '#23956A', L, I.ppl, 'bh-lock'],
        ['#/ban-hang/huong', 'Hướng bán', 'Mục tiêu, cách làm, ưu nhược điểm', '#D9822B', L, I.flag, 'bh-lock']]],
      ['4', 'Luyện tập', 'Chọn câu trả lời tốt nhất, xem giải thích ngay.', [
        ['#/ban-hang/luyen', 'Luyện tình huống', 'Trắc nghiệm theo tình huống thật', '#FF7A1A', L, I.bolt, 'bh-lock']]]
    ];
    render('<section class="lk-hero bh-hero"><h1>Lộ trình sale nhãn khoa</h1><p>Dành cho sale mới: hiểu công ty, nắm sản phẩm, biết cách bán, rồi luyện tập.</p>' +
      '<div class="bh-rule"><b>3 nguyên tắc</b><span>Hỏi ca mổ trước, giới thiệu sau</span><span>Xác minh trước khi trả lời, đúng thẩm quyền mới cam kết</span><span>Không chê đối thủ, cho dùng thử</span></div></section>' +
      STAGES.map(function (st) {
        return '<div class="bh-stage"><div class="bh-stage-h"><span class="bh-num">' + st[0] + '</span><div><b>' + esc(st[1]) + '</b><small>' + esc(st[2]) + '</small></div></div><div class="tiles">' +
          st[3].map(function (t) {
            return '<a class="tile ' + (t[6] || '') + '" href="' + t[0] + '" style="--c:' + t[3] + '"><div class="t-img">' + t[5] + '</div><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small><em>' + esc(t[4]) + '</em></a>';
          }).join('') + '</div></div>';
      }).join(''));
    unlockTiles();
  }

  /* Người đã được cấp quyền: bỏ nhãn "Cần cấp quyền", hiện số mục thật. */
  function unlockTiles() {
    var A = window.ManiApp, me = A && A.auth(), here = location.hash;
    if (!me) return;
    loadInt(me).then(function (r) {
      if (location.hash !== here || !r.ok) return;
      var n = function (re) { return rowsOf(r, re).length; };
      var M = {
        'noi-bo': r.rows.filter(function (x) { return !TRAIN.test(x.g || ''); }).length + ' mục',
        'buoc': steps(r).length + ' bước · ' + sits(r).length + ' tình huống',
        'ky-nang': n(/^Kỹ năng/) + ' phần',
        'nguoi': n(/^Nhóm ra quyết định/) + ' phần',
        'huong': n(/^Hướng bán/) + ' hướng',
        'luyen': n(/^Luyện tập/) + ' câu'
      };
      Array.prototype.forEach.call(document.querySelectorAll('.tile.bh-lock'), function (a) {
        var k = a.getAttribute('href').split('/').pop(), em = a.querySelector('em');
        a.classList.remove('bh-lock');
        if (em) em.textContent = /^0 /.test(M[k] || '') ? 'Chưa có nội dung' : (M[k] || 'Đã mở');
      });
    }).catch(function () { /* không có mạng: giữ nhãn cũ */ });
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


  /* ---------- Bán hàng theo 7 bước ---------- */
  function stepsPage() {
    intPage('Bán hàng theo 7 bước', '#/ban-hang', function (r) {
      var S = steps(r), SI = sits(r), CO = rowsOf(r, /^Cơ hội/);
      if (!S.length) return EMPTY;
      var model = rowsOf(r, /^Quy trình 7 bước/).filter(function (x) { return !/^Bước \d/.test(x.t); });
      return '<p class="lead">MANI tạo nhu cầu và thuyết phục, nhà phân phối dự thầu và giao hàng. Mỗi bước chỉ qua khi đạt điều kiện của bước đó.</p>' +
        S.map(function (s) {
          var ns = SI.filter(function (x) { return x.n === s.n; }).length, nc = CO.filter(function (x) { return stepNum(x.g) === s.n; }).length;
          return '<a class="bh-step" href="#/ban-hang/buoc/' + s.n + '" style="--c:' + STEP_COL[s.n - 1] + '"><span class="bh-num">' + s.n + '</span><div><b>' + esc(s.name) + '</b>' +
            '<small>' + esc(field(s.row.c, 'Mục đích')) + '</small><em>' + nc + ' cơ hội · ' + ns + ' tình huống</em></div></a>';
        }).join('') +
        (model.length ? '<h2 class="sec">Ghi nhớ</h2>' + model.map(function (x) { return card(x, '#1F3864'); }).join('') : '') +
        '<div class="quick"><a class="btn ghost" href="#/ban-hang/tinh-huong">Xem tất cả tình huống</a></div>';
    });
  }

  function stepPage(n) {
    intPage('Bước ' + n, '#/ban-hang/buoc', function (r) {
      var S = steps(r), s = S.filter(function (x) { return x.n === n; })[0];
      if (!s) return EMPTY;
      var col = STEP_COL[n - 1], CO = rowsOf(r, /^Cơ hội/).filter(function (x) { return stepNum(x.g) === n; });
      var SI = sits(r).filter(function (x) { return x.n === n; });
      var P = parse(s.row.c), top = P.filter(function (x) { return x.k === 'Mục đích'; })[0];
      return '<div class="bh-detail" style="--c:' + col + '"><span class="bh-who" style="--c:' + col + '">Bước ' + n + ' / 7</span><h2>' + esc(s.name) + '</h2>' +
        (top ? '<p class="lead">' + esc(cap(top.v)) + '</p>' : '') + '</div>' +
        '<div class="kv bh-kv">' + P.filter(function (x) { return x !== top; }).map(function (x) { return x.k ? '<div><span>' + esc(x.k) + '</span>' + esc(cap(x.v)) + '</div>' : '<div class="full">' + esc(x.v) + '</div>'; }).join('') + '</div>' +
        '<h2 class="sec">Cơ hội cần nhận ra</h2>' + (CO.length ? CO.map(function (x) { return card(x, col); }).join('') : '<div class="empty-s">Chưa có.</div>') +
        '<h2 class="sec">Tình huống thường gặp (' + SI.length + ')</h2>' + SI.map(function (x) { return sitLink(x); }).join('') +
        '<div class="bh-nav">' + (n > 1 ? '<a class="btn ghost" href="#/ban-hang/buoc/' + (n - 1) + '">‹ Bước ' + (n - 1) + '</a>' : '<span></span>') +
        (n < S.length ? '<a class="btn" href="#/ban-hang/buoc/' + (n + 1) + '">Bước ' + (n + 1) + ' ›</a>' : '<a class="btn" href="#/ban-hang/luyen">Luyện tập ›</a>') + '</div>';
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

  function sitDetail(i) {
    intPage('Tình huống', '#/ban-hang/buoc', function (r) {
      var x = sits(r)[i]; if (!x) return EMPTY;
      var S = steps(r), s = S.filter(function (y) { return y.n === x.n; })[0], col = STEP_COL[(x.n || 1) - 1];
      var ME = { 'Ghi nhận': 1, 'Hỏi': 1, 'Đưa giải pháp': 1, 'Nên nói': 1 }, BOX = { 'Đừng': 'bad', 'Vì sao': '', 'Bước tiếp': 'ok' };
      var h = '<div class="bh-detail" style="--c:' + col + '"><a class="bh-who" style="--c:' + col + '" href="#/ban-hang/buoc/' + x.n + '">Bước ' + x.n + (s ? ' · ' + esc(s.name) : '') + '</a><h2>' + esc(x.t) + '</h2>';
      var meta = [];
      parse(x.c).forEach(function (f) {
        if (f.k === 'Khách nói') h += '<div class="bh-bubble them"><small>Khách nói</small>“' + esc(f.v) + '”</div>';
        else if (f.k === 'Bối cảnh') h += '<div class="bh-bubble them"><small>Bối cảnh</small>' + esc(f.v) + '</div>';
        else if (f.k === 'Người gặp' || f.k === 'Loại') meta.push('<span><small>' + esc(f.k) + '</small>' + esc(cap(f.v)) + '</span>');
        else if (ME[f.k]) h += '<div class="bh-bubble me"><small>' + esc(f.k) + '</small>' + esc(f.v) + '</div>';
        else if (f.k in BOX) h += '<div class="bh-box ' + BOX[f.k] + '"><small>' + (f.k === 'Bước tiếp' ? 'Bước tiếp theo' : esc(f.k)) + '</small>' + esc(f.v) + '</div>';
        else h += '<div class="bh-box">' + (f.k ? '<small>' + esc(f.k) + '</small>' : '') + esc(f.v) + '</div>';
      });
      if (meta.length) h = h.replace('</h2>', '</h2><div class="bh-meta">' + meta.join('') + '</div>');
      var same = sits(r).filter(function (y) { return y.n === x.n; }), k = same.indexOf(x), nx = same[k + 1];
      return h + '</div><div class="bh-nav"><a class="btn ghost" href="#/ban-hang/buoc/' + x.n + '">‹ Về bước ' + x.n + '</a>' +
        (nx ? '<a class="btn" href="#/ban-hang/tinh-huong/' + nx.i + '">Tình huống tiếp ›</a>' : '<a class="btn" href="#/ban-hang/luyen">Luyện tập ›</a>') + '</div>';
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

  var qi = 0, QQ = [];
  function quiz() {
    intPage('Luyện tình huống', '#/ban-hang', function (r) {
      var Q = QQ = rowsOf(r, /^Luyện tập/).map(function (x) {
        return { q: x.t, o: String(x.c).split('\n').map(function (l) { var m = l.match(/^(Đúng|Sai):\s*(.*?)\s*\|\s*(.*)$/); return m ? [m[2], m[1] === 'Đúng', m[3]] : null; }).filter(Boolean) };
      }).filter(function (x) { return x.o.length; });
      if (!Q.length) return EMPTY;
      qi = qi % Q.length; var q = Q[qi];
      return '<div class="bh-prog"><i style="width:' + Math.round(100 * qi / Q.length) + '%"></i></div><p class="lead">Câu ' + (qi + 1) + ' / ' + Q.length + '</p>' +
        '<h2 class="bh-q">' + esc(q.q) + '</h2><div class="bh-opts">' + q.o.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><div id="fb"></div>';
    }, function () { if (QQ.length) bindQuiz(QQ[qi], QQ.length); });
  }
  function bindQuiz(q, total) {
    var B = app.querySelectorAll('.opt');
    B.forEach(function (b) {
      b.addEventListener('click', function () {
        var o = q.o[+b.getAttribute('data-i')];
        B.forEach(function (x) { x.disabled = true; if (q.o[+x.getAttribute('data-i')][1]) x.classList.add('right'); });
        if (!o[1]) b.classList.add('wrong');
        document.getElementById('fb').innerHTML = '<div class="bh-box ' + (o[1] ? 'ok' : 'bad') + '"><small>' + (o[1] ? 'Chính xác' : 'Chưa tốt') + '</small>' + esc(o[2]) + '</div>' +
          '<div class="quick"><button class="btn" id="nx">' + (qi < total - 1 ? 'Câu tiếp' : 'Làm lại') + '</button></div>';
        document.getElementById('nx').addEventListener('click', function () { qi = (qi + 1) % total; quiz(); });
      });
    });
  }

  function internalPage() {
    intPage('Nội bộ', '#/ban-hang', function (r) {
      var R = r.rows.filter(function (x) { return !TRAIN.test(x.g || ''); });
      return '<p class="lead">Chỉ dành cho người được quản lý cấp quyền. Không chụp màn hình, không chuyển tiếp.</p>' + (R.length ? details(groupsOf(R), '#1F3864') : EMPTY);
    });
  }

  function route(h) {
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
    if (path[0] === 'luyen') return quiz();
    if (path[0] === 'noi-bo') return internalPage();
    home();
  }
  window.BanHang = { route: route };
})();
