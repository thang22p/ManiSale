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
  var TRAIN = /^(Điều dưỡng · |Ôn · |Học · |Ca mổ · |Thứ tự · |Thầu · |Sơ đồ · |Quy trình 7 bước|Nhóm ra quyết định|Kỹ năng|Tình huống|Cơ hội|Hướng bán|Luyện tập|Nhập vai|Nói như thật)/;
  var cache = null;
  function loadInt(me) {
    if (cache && cache.email === me.email && Date.now() - cache.at < 600000) return Promise.resolve(cache.r);
    var p = window.ManiApp.internal ? window.ManiApp.internal() : window.ManiApp.api('internal', { token: me.token });
    return p.then(function (r) { cache = r && r.ok ? { email: me.email, at: Date.now(), r: r } : null; return r; });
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

  /* ---------- Kiểu dễ đọc: mỗi mục 1 dòng ý chính, chạm để mở ---------- */
  function gist(x) {
    var f = parse(x.c)[0]; if (!f) return '';
    var v = f.v.replace(/^[•\-–]\s*/, '').replace(/^\d+\.\s*/, '');
    return v.length > 92 ? v.slice(0, 90).replace(/[\s,;:]+\S*$/, '') + '…' : v;
  }
  function headLi(t) { var h = t.match(/^(.{2,48}?):\s+(.+)$/); return h ? '<b>' + esc(cap(h[1])) + ':</b> ' + esc(h[2]) : esc(cap(t)); }
  function body3(c) {
    var out = '', list = '', tag = '';
    function flush() { if (list) { out += '<' + tag + ' class="ls-l">' + list + '</' + tag + '>'; list = ''; tag = ''; } }
    parse(c).forEach(function (x) {
      var b = !x.k && x.v.match(/^[•\-–]\s*(.+)$/), n = !x.k && x.v.match(/^\d+\.\s*(.+)$/);
      if (b || n) { var t = b ? 'ul' : 'ol'; if (tag !== t) flush(); tag = t; list += '<li>' + headLi((b || n)[1]) + '</li>'; return; }
      flush();
      var v = x.k ? x.v : x.v, flow = v.split(/\s*▸\s*/);
      var val = flow.length > 2 ? '<ol class="ls-flow">' + flow.map(function (st) { return '<li>' + esc(cap(st)) + '</li>'; }).join('') + '</ol>' : esc(cap(v));
      out += x.k ? '<div class="ls-f"><small>' + esc(x.k) + '</small>' + val + '</div>' : '<p>' + val + '</p>';
    });
    flush(); return out;
  }
  function item3(x, col, i) {
    return '<details class="ls" style="--c:' + col + '"><summary><span class="ls-bd">' + (i + 1) + '</span><span class="ls-t"><b>' + esc(x.t) + '</b><span>' + esc(gist(x)) + '</span></span><em aria-hidden="true"></em></summary><div class="ls-d">' + body3(x.c) + '</div></details>';
  }
  function list3(rows, col) {
    var nn = /^Nhớ nhanh/i;
    return rows.filter(function (x) { return nn.test(x.t); }).map(function (x) { return '<div class="ls-sum"><b>Nhớ nhanh</b>' + body3(x.c) + '</div>'; }).join('') +
      rows.filter(function (x) { return !nn.test(x.t); }).map(function (x, i) { return item3(x, col, i); }).join('');
  }

  /* ---------- Bảng 4 ô: phân loại khách hàng A B C D (đọc từ dòng "Nhóm X · Tên", ô "Đặc điểm") ---------- */
  var QCOL = { hl: '#FF7A1A', hh: '#23956A', ll: '#8796A5', lh: '#2F78B7' }, MX = null, RL = null;
  function abcdOf(rows) {
    var C = [];
    rows.forEach(function (x) {
      var m = String(x.t).match(/^Nhóm\s+([A-D])\s*·\s*(.+)$/); if (!m) return;
      var d = field(x.c, 'Đặc điểm').toLowerCase(), p = d.match(/tiềm năng\s+(cao|thấp)/), q = d.match(/thị phần(?:\s+mani)?\s+(cao|thấp)/);
      if (!p || !q) return;
      var note = (m[2].match(/\(([^)]*)\)\s*$/) || [])[1] || '';
      C.push({ x: x, k: m[1], name: m[2].replace(/\s*\([^)]*\)\s*$/, ''), note: note, key: (p[1] === 'cao' ? 'h' : 'l') + (q[1] === 'cao' ? 'h' : 'l') });
    });
    return C.length === 4 && 'hl hh ll lh'.split(' ').every(function (k) { return C.some(function (c) { return c.key === k; }); }) ? C : null;
  }
  function short(v, n) { v = cap(v || ''); if (v.length <= n) return v; var t = v.slice(0, n), i = Math.max(t.lastIndexOf(','), t.lastIndexOf(':')); return (i > 20 ? t.slice(0, i) : t.replace(/\s+\S*$/, '')) + '…'; }
  function abcdHTML(C) {
    MX = C;
    var cell = function (key) {
      var c = C.filter(function (z) { return z.key === key; })[0];
      return '<button class="mx-c" data-q="' + key + '" style="--c:' + QCOL[key] + '"><b>' + c.k + '</b><i>' + esc(c.name) + '</i><span>' + esc(short(field(c.x.c, 'Cách làm'), 64)) + '</span>' +
        (c.note ? '<em>' + esc(/cao nhất/i.test(c.note) ? 'Ưu tiên 1' : c.note) + '</em>' : '') + '</button>';
    };
    return '<p class="mx-lead">Hai câu hỏi: bệnh viện mổ nhiều không (tiềm năng)? MANI đang có bao nhiêu phần (thị phần)? Chạm một ô để xem cách làm.</p>' +
      '<div class="mx"><div class="ax ay">Tiềm năng cao</div>' + cell('hl') + cell('hh') + '<div class="ax ay">Tiềm năng thấp</div>' + cell('ll') + cell('lh') +
      '<div></div><div class="ax">Thị phần MANI thấp</div><div class="ax">Thị phần MANI cao</div></div><div class="mx-q"></div>';
  }
  function abcdSheet(c) {
    openSheet('<div class="bh-stop-h"><span class="bh-nd flat mx-lt" style="--c:' + QCOL[c.key] + '">' + c.k + '</span><div><small>Nhóm ' + c.k + (c.note ? ' · ' + esc(c.note) : '') + '</small><b>' + esc(c.name) + '</b></div></div>' +
      '<div class="ls-d ls-in">' + body3(c.x.c.replace(/^Đặc điểm:/m, 'Nhận ra:').replace(/^Cách làm:/m, 'Làm gì:')) + '</div>', QCOL[c.key]);
  }
  function abcdQuiz(el) {
    if (!MX || !el) return;
    var c = MX[Math.floor(Math.random() * 4)], P = { h: 'mổ nhiều', l: 'mổ ít' }, S = { h: 'MANI đã có phần lớn', l: 'MANI mới có phần nhỏ' };
    el.innerHTML = '<p><b>Thử ngay:</b> bệnh viện ' + P[c.key[0]] + ', ' + S[c.key[1]] + '. Thuộc nhóm nào?</p><div class="bs">' +
      ['A', 'B', 'C', 'D'].map(function (k) { return '<button data-a="' + k + '">' + k + '</button>'; }).join('') + '</div><div class="mx-r"></div>';
    el.querySelectorAll('[data-a]').forEach(function (b) {
      b.onclick = function () {
        var ok = b.getAttribute('data-a') === c.k;
        el.querySelectorAll('[data-a]').forEach(function (z) { z.disabled = true; if (z.getAttribute('data-a') === c.k) z.classList.add('ok'); });
        if (!ok) b.classList.add('bad');
        var f = window.ManiApp && window.ManiApp.fx; if (f) (ok ? f.ok : f.bad) && (ok ? f.ok() : f.bad());
        el.querySelector('.mx-r').innerHTML = '<p class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'Đúng. ' : 'Chưa đúng. ') + 'Nhóm ' + c.k + ' · ' + esc(c.name) + ': ' + esc(field(c.x.c, 'Cách làm')) + '</p><button class="btn ghost mx-n">Câu khác</button>';
        el.querySelector('.mx-n').onclick = function () { abcdQuiz(el); };
      };
    });
  }

  /* ---------- Nhóm ra quyết định: 4 vai trò dạng ô (dòng "Người ... (English)") ---------- */
  var RCOL = ['#E0483E', '#2F78B7', '#D9822B', '#23956A'];
  function rolesOf(rows) { return rows.filter(function (x) { return /^Người\s.+\([A-Za-z ]+\)\s*$/.test(x.t); }); }
  function rolesHTML(R) {
    RL = R;
    return '<div class="rl">' + R.map(function (x, i) {
      var m = x.t.match(/^(.+?)\s*\(([^)]+)\)\s*$/), q = field(x.c, 'Câu họ hỏi');
      return '<button class="rl-c" data-r="' + i + '" style="--c:' + RCOL[i % 4] + '"><small>' + esc(m[2]) + '</small><b>' + esc(m[1]) + '</b>' + (q ? '<span>' + esc(q) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function bind3() {
    app.querySelectorAll('.mx-c').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-q'); abcdSheet(MX.filter(function (c) { return c.key === k; })[0]); }; });
    app.querySelectorAll('.mx-q').forEach(abcdQuiz);
    app.querySelectorAll('.rl-c').forEach(function (b) {
      b.onclick = function () {
        var i = +b.getAttribute('data-r'), x = RL[i], m = x.t.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
        openSheet('<div class="bh-stop-h"><span class="bh-nd flat" style="--c:' + RCOL[i % 4] + '">' + ic('ppl') + '</span><div><small>' + esc(m[2]) + '</small><b>' + esc(m[1]) + '</b></div></div><div class="ls-d ls-in">' + body3(x.c) + '</div>', RCOL[i % 4]);
      };
    });
  }
  function groupsOf(rows, strip) {
    var g = {}, order = [];
    rows.forEach(function (x) { var k = x.g || 'Khác'; if (!g[k]) { g[k] = []; order.push(k); } g[k].push(x); });
    return order.map(function (k) { return { name: strip ? k.replace(strip, '') : k, rows: g[k] }; });
  }
  function details(groups, col) {
    return groups.map(function (G) {
      var M = abcdOf(G.rows), rows = M ? G.rows.filter(function (x) { return !M.some(function (c) { return c.x === x; }); }) : G.rows;
      return '<details class="bh-grp"><summary><b>' + esc(G.name) + '</b><em>' + G.rows.length + ' mục</em></summary><div class="ls-wrap">' + (M ? abcdHTML(M) : '') + list3(rows, col) + '</div></details>';
    }).join('');
  }
  function stepNum(g) { var m = String(g).match(/Bước (\d)/); return m ? +m[1] : 0; }
  function steps(r) {
    return rowsOf(r, /^Quy trình 7 bước/).filter(function (x) { return /^Bước \d/.test(x.t); }).map(function (x) {
      return { n: +x.t.match(/^Bước (\d)/)[1], name: x.t.replace(/^Bước \d\s*·\s*/, ''), row: x };
    });
  }
  function sits(r) { return rowsOf(r, /^Tình huống/).map(function (x, i) { x.i = i; x.n = stepNum(x.g); return x; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[“”"'.?!,:;()]/g, '').replace(/\s+/g, ' ').trim(); }
  function tags(s) { return String(s || '').split(';').map(function (t) { return t.trim(); }).filter(Boolean); }

  /* Tình huống theo sản phẩm: dòng "Sản phẩm: Dao" trong nội dung (nhiều nhóm cách nhau bằng dấu ;) */
  var PROD = [['Dao', '#2F78B7'], ['Chỉ', '#23956A'], ['Kìm, móc, trocar', '#D9822B'], ['Chung', '#6A55CF']];
  function prodOf(c) { return tags(field(c, 'Sản phẩm')); }
  function prodSits(r, p) { return sits(r).filter(function (x) { var t = prodOf(x.c); return t.length && (!p || t.indexOf(p) >= 0); }); }

  /* Nói như thật: nhóm "Nói như thật · …", tiêu đề trùng câu hỏi bác sĩ hoặc tên nhóm thông điệp */
  function scripts(r) { var o = {}; rowsOf(r, /^Nói như thật/).forEach(function (x) { o[norm(x.t)] = x; }); return o; }
  function sayHTML(x) {
    var P = parse(x.c), g = function (k) { var f = P.filter(function (y) { return y.k === k; })[0]; return f ? f.v : ''; };
    var ideas = P.filter(function (f) { return /^Ý\s*\d/.test(f.k); }), back = P.filter(function (f) { return f.k === 'Hỏi lại'; });
    return '<div class="bh-script">' + (g('Khách nói') ? '<div class="bh-bubble them"><small>Bác sĩ</small>“' + esc(g('Khách nói')) + '”</div>' : '') +
      (g('Mở lời') ? '<div class="bh-bubble me"><small>Bạn</small>' + esc(g('Mở lời')) + '</div>' : '') +
      (ideas.length ? '<ol class="bh-ideas">' + ideas.map(function (f) { return '<li><b>' + esc(f.k.replace(/^Ý\s*\d+\s*·?\s*/, '') || f.k) + '</b>' + esc(f.v) + '</li>'; }).join('') + '</ol>' : '') +
      (g('Chốt') ? '<div class="bh-bubble me"><small>Bạn chốt</small>' + esc(g('Chốt')) + '</div>' : '') +
      (back.length ? '<p class="bh-sub">Bác sĩ có thể hỏi lại</p>' + back.map(function (b) {
        var q = b.v.split('→');
        return '<button class="bh-back"><span class="q">“' + esc(q[0].trim()) + '”</span><span class="a">' + esc((q[1] || '').trim()) + '</span><em>' + ic('eye', 14) + ' Tự nghĩ trước, chạm để xem cách đáp</em></button>';
      }).join('') : '') + (g('Lưu ý') ? '<p class="bh-note">' + esc(g('Lưu ý')) + '</p>' : '') + '</div>';
  }
  function bindScript() {
    Array.prototype.forEach.call(app.querySelectorAll('.bh-back, .bh-reveal'), function (b) { b.onclick = function (e) { e.preventDefault(); (b.classList.contains('bh-reveal') ? b.parentNode : b).classList.toggle('open'); fx('tap'); }; });
  }
  /* Trang công khai có thêm phần nội bộ khi đã được cấp quyền: vẽ ngay, tải nội bộ rồi vẽ lại một lần */
  var intTried = '';
  function intNow() { var A = window.ManiApp, me = A && A.auth(); return me && cache && cache.email === me.email && cache.r.ok ? cache.r : null; }
  function withInt(redraw) {
    var A = window.ManiApp, me = A && A.auth(), here = location.hash;
    if (!me || intNow() || intTried === here) return;
    intTried = here;
    loadInt(me).then(function (r) { if (r.ok && location.hash === here) redraw(); }).catch(function () { /* không có mạng: giữ bản công khai */ });
  }

  /* Nhập vai: nhóm "Nhập vai · Tên". Dòng "Bối cảnh", "Lượt n", "Kết thúc".
     Chặng của một lần gặp (chuẩn bị → sau buổi gặp): nhận ra từ tên lượt. */
  var STG = [['Chuẩn bị', /chuẩn bị/i], ['Mở đầu', /mở đầu/i], ['Khám phá', /khám phá/i], ['Trình bày', /trình bày/i], ['Xử lý phản đối', /phản đối|từ chối/i], ['Chốt', /chốt/i], ['Sau buổi gặp', /sau buổi|gặp lại/i]];
  function stageOf(lab) { for (var i = 0; i < STG.length; i++) if (STG[i][1].test(lab || '')) return i; return -1; }
  var NB_G = 'Nội bộ';
  var GRP = ['Bác sĩ phẫu thuật', 'Trưởng khoa', 'Khoa Dược, Vật tư', 'Giám đốc', 'Điều dưỡng'];
  function srcT(t) { var m = String(t || '').match(/^([\s\S]*?)\s*\((Căn cứ:[^)]*)\)\s*$/); return m ? esc(m[1]) + '<span class="bh-src">' + esc(m[2]) + '</span>' : esc(t); }
  function fields(c) { var o = {}; parse(c).forEach(function (f) { if (f.k && !(f.k in o)) o[f.k] = f.v; }); return o; }
  function roleplays(r) {
    return groupsOf(rowsOf(r, /^Nhập vai/), /^Nhập vai\s*·\s*/).map(function (G, k) {
      var ctx = {}, end = {}, turns = {}, order = [];
      G.rows.forEach(function (x) {
        var t = String(x.t).trim(), m = t.match(/^Lượt\s*(\d+)/);
        if (/^Bối cảnh/.test(t)) ctx = fields(x.c);
        else if (/^Kết thúc/.test(t)) end = fields(x.c);
        else if (m) {
          var F = fields(x.c), opts = [];
          'ABCDE'.split('').forEach(function (L) {
            if (!F['Chọn ' + L]) return;
            opts.push({ L: L, say: F['Chọn ' + L], doc: F['Bác sĩ ' + L] || F['Khách ' + L] || '', why: F['Vì sao ' + L] || '', next: F['Tiếp ' + L] || '',
              pt: parseInt(String(F['Điểm ' + L] || '0').replace(/[−–]/g, '-').replace(/[^\d-]/g, ''), 10) || 0 });
          });
          var lab = t.replace(/^Lượt\s*\d+\s*·?\s*/, '');
          turns[+m[1]] = { n: +m[1], lab: lab, br: /^Nhánh/i.test(lab), nar: F['Tình huống'] || '', say: F['Khách nói'] || F['Bác sĩ nói'] || '', opts: opts };
          if (!turns[+m[1]].br) order.push(+m[1]);
        }
      });
      order = order.filter(function (n) { return turns[n].opts.length; }).sort(function (a, b) { return a - b; });
      var max = order.reduce(function (sum, n) { return sum + Math.max(0, Math.max.apply(null, turns[n].opts.map(function (o) { return o.pt; }))); }, 0);
      var stg = order.length > 3 && Object.keys(turns).every(function (n) { return !turns[n].opts.length || stageOf(turns[n].lab) >= 0; });
      var stages = []; Object.keys(turns).forEach(function (n) { var i = stageOf(turns[n].lab); if (i >= 0 && stages.indexOf(i) < 0) stages.push(i); }); stages.sort();
      return { k: k, name: G.name, ctx: ctx, end: end, turns: turns, order: order, max: max, who: ctx['Gọi là'] || 'Bác sĩ', stg: stg, stages: stages, grp: ctx['Nhóm'] || '',
        step: +((String(ctx['Bước'] || '').match(/\d/) || [0])[0]), prods: tags(ctx['Sản phẩm']), sit: norm(ctx['Tình huống']) };
    });
  }
  function rpLink(m) {
    var best = (pstore().m || {})[hid('m|' + m.name)] || 0;
    return '<a class="bh-rp" href="#/ban-hang/nhap-vai/' + m.k + '"><span class="bh-rp-i">' + ic('chat', 24) + '</span><span class="bh-rp-t"><b>' + esc(m.name) + '</b><small>' +
      esc([m.ctx['Người gặp'] ? cap(m.ctx['Người gặp']) : '', m.order.length + ' lượt', m.step ? 'Bước ' + m.step : ''].filter(Boolean).join(' · ')) + '</small></span><em class="bh-stars">' + stars(best) + '</em></a>';
  }
  function stars(n) { var h = ''; for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= n ? 'on' : '') + '">★</i>'; return h; }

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
      return { id: hid('q|' + x.t), chip: 'Kiến thức', col: '#2C4A5E', q: x.t, prods: prodOf(x.c),
        o: String(x.c).split('\n').map(function (l) { var m = l.match(/^(Đúng|Sai):\s*(.*?)\s*\|\s*(.*)$/); return m ? [m[2], m[1] === 'Đúng', m[3]] : null; }).filter(Boolean) };
    }).filter(function (q) { return q.o.length > 1; });
  }
  /* Câu hỏi dựng từ tình huống: đáp án đúng là "Nên nói" (hoặc Ghi nhận + Hỏi). Đáp án sai lấy từ chính tình huống đó:
     các dòng "Câu sai: lời nói | vì sao" (lỗi hay gặp, cùng giọng với câu đúng); thiếu thì dùng dòng "Đừng". Không lấy câu của tình huống khác. */
  function wrongOf(c) {
    return String(c || '').split('\n').map(function (l) { var m = l.match(/^Câu sai:\s*(.*?)\s*(?:\|\s*(.*))?$/); return m && m[1] ? [m[1], m[2] || ''] : null; }).filter(Boolean);
  }
  function sitQuestions(r, step, sp) {
    var SI = sits(r).filter(function (x) { return answerOf(x); }), out = [];
    SI.forEach(function (x) {
      if (step && x.n !== step) return;
      if (sp && !prodOf(x.c).length) return;
      var right = answerOf(x), dont = field(x.c, 'Đừng'), why = field(x.c, 'Vì sao'), W = wrongOf(x.c);
      var o = [[right, true, why]];
      W.slice(0, 3).forEach(function (w) { o.push([w[0], false, (w[1] ? w[1] + ' ' : '') + 'Nên: ' + why]); });
      if (!W.length && dont) o.push([cap(dont), false, 'Đây là điều nên tránh. ' + why]);
      if (o.length < 2) return;
      var say = field(x.c, 'Khách nói');
      out.push({ id: hid('s|' + x.t), chip: 'Bước ' + x.n + ' · ' + x.t, col: STEP_COL[x.n - 1], q: say || field(x.c, 'Bối cảnh'), say: !!say, o: o });
    });
    return out;
  }
  function practicePool(r, step, sp) { return (step ? [] : quizRows(r).filter(function (q) { return !sp || q.prods.length; })).concat(sitQuestions(r, step, sp)); }

  /* ---------- Trang chủ Bán hàng: thẻ luyện tập + con đường 5 chặng ---------- */
  var HS = { state: 'load' };
  function homeCounts(r) {
    var grp = function (R) { return groupsOf(R).map(function (G, k) { return { t: strip(G.name), n: G.rows.length, k: k }; }); };
    var NB = noiboRows(r), TD = tenderRows(r);
    return { noibo: NB.length, nbG: grp(NB), thau: TD.length, tdG: grp(TD), steps: steps(r).length, sits: sits(r).length,
      s6: sits(r).filter(function (x) { return x.n === 6; }).length, skills: rowsOf(r, /^Kỹ năng/).length, people: rowsOf(r, /^Nhóm ra quyết định/).length,
      plans: rowsOf(r, /^Hướng bán/).length, pool: practicePool(r).length, sp: prodSits(r).length, spq: sitQuestions(r, 0, true).length, rp: roleplays(r).length,
      rpSp: roleplays(r).filter(function (m) { return m.prods.length; }).length, rpNb: roleplays(r).filter(function (m) { return m.grp === NB_G && m.order.length; }).length,
      dd: ddRows(r).length, thJ: jStages(r).length, thM: mRows(r).filter(function (o) { return o['Mã']; }).length, r6: roleplays(r).filter(function (m) { return m.step === 6 && m.order.length; }).length };
  }
  function homeNodes() {
    var c = HS.c || {}, ok = HS.state === 'ok';
    var wait = { load: '…', deny: 'Cần cấp quyền', off: 'Cần có mạng', out: 'Cần đăng nhập', err: 'Chưa tải được' }[HS.state] || '…';
    var lock = HS.state === 'deny' || HS.state === 'out';
    return [
      { num: 1, title: 'Công ty và nội bộ', col: '#5A84A6', icon: 'build', lock: lock, sub: ok ? c.noibo + ' mục' : wait },
      { num: 2, title: 'Sản phẩm', col: '#2F78B7', icon: 'box', sub: (ok && [c.sp && c.sp + ' tình huống', c.rpSp && c.rpSp + ' nhập vai'].filter(Boolean).join(' · ')) || FAQ.length + ' câu bác sĩ hỏi' },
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
      items = ok ? (c.rpNb ? [{ t: 'Nhập vai tình huống nội bộ', n: c.rpNb + ' bài', href: '#/ban-hang/nhap-vai?n=' + encodeURIComponent(NB_G), h0: 1 }] : []).concat(c.nbG.map(function (g) { return { t: g.t, n: g.n + ' mục', href: '#/ban-hang/noi-bo?g=' + g.k }; })) : [{ t: 'Quy định và quy trình nội bộ' }];
    } else if (k === 1) {
      desc = 'Học sản phẩm qua câu bác sĩ nói: nhập vai buổi gặp, tình huống theo sản phẩm, lời nói mẫu. Phần tra cứu ở cuối.';
      items = [{ t: 'Nhập vai buổi gặp', n: (c.rpSp || 0) + ' bài', href: on('#/ban-hang/nhap-vai?sp=1'), h0: 1 }, { t: 'Tình huống theo sản phẩm', n: (c.sp || 0) + ' tình huống', href: on('#/ban-hang/san-pham'), h0: 1 },
        { t: 'Luyện sản phẩm 10 câu', n: (c.spq || 0) + ' câu', href: on('#/ban-hang/luyen?sp=1'), h0: 1 },
        { t: 'Bác sĩ hỏi gì', n: FAQ.length + ' câu', href: '#/ban-hang/bac-si-hoi' }, { t: 'Thông điệp 30 giây', n: '3 nhóm', href: '#/ban-hang/thong-diep' }, { t: 'Bán theo ca mổ', n: '7 ca mổ', href: '#/ban-hang/ca-mo' }];
      if (!ok && HS.state !== 'load') note = '<div class="bh-box bad"><small>' + esc(homeNodes()[0].sub) + '</small>Phần nhập vai và tình huống cần quyền nội bộ. Phần Bác sĩ hỏi gì, Thông điệp, Ca mổ vẫn xem được.</div>';
    } else if (k === 2) {
      desc = 'Đi theo 7 bước bán hàng của MANI. Mỗi bước có cơ hội cần nhận ra và tình huống cần xử lý.';
      items = [{ t: '7 bước bán hàng', n: (c.sits || 0) + ' tình huống', href: on('#/ban-hang/buoc') }, { t: 'Nhập vai theo tình huống', n: (c.rp || 0) + ' bài', href: on('#/ban-hang/nhap-vai'), h0: 1 }, { t: 'Tất cả tình huống', n: '', href: on('#/ban-hang/tinh-huong') },
        { t: 'Kỹ năng bán', n: (c.skills || 0) + ' phần', href: on('#/ban-hang/ky-nang') }, { t: 'Nhóm ra quyết định', n: (c.people || 0) + ' phần', href: on('#/ban-hang/nguoi') },
        { t: 'Hướng bán', n: (c.plans || 0) + ' hướng', href: on('#/ban-hang/huong') }];
      note += '<div class="bh-rule2"><b>3 nguyên tắc</b><span>Hỏi ca mổ trước, giới thiệu sau</span><span>Xác minh trước khi trả lời, đúng thẩm quyền mới cam kết</span><span>Không chê đối thủ, cho dùng thử</span></div>';
    } else if (k === 3) {
      desc = 'Theo dõi gói thầu, đọc Tender Result, tra cứu trên muasamcong và xử lý tình huống khi thầu.';
      items = ok ? [{ t: 'Hành trình gói thầu', n: (c.thJ || 0) + ' chặng', href: '#/ban-hang/thau/hanh-trinh', h0: 1 }, { t: 'Nhập vai buổi gặp thầu', n: (c.r6 || 0) + ' bài', href: '#/ban-hang/nhap-vai?b=6', h0: 1 },
        { t: 'Đọc mã muasamcong', n: (c.thM || 0) + ' mã', href: '#/ban-hang/thau/ma-so', h0: 1 }, { t: 'Xác định nhóm thầu', n: '6 nhóm', href: '#/ban-hang/thau/nhom' }]
        .concat(c.tdG.map(function (g) { return { t: g.t, n: g.n + ' mục', href: '#/ban-hang/thau?g=' + g.k }; }))
        .concat([{ t: 'Tình huống thầu (bước 6)', n: c.s6 + ' tình huống', href: '#/ban-hang/buoc/6?x=th' }, { t: 'Luyện câu về thầu', n: '', href: '#/ban-hang/luyen?b=6' }]) : [{ t: 'Thầu và Tender Result' }, { t: 'Tra cứu thầu trên muasamcong' }];
    } else {
      var s = pstore();
      desc = 'Nhập vai buổi gặp, chọn câu trả lời tốt nhất, lật thẻ nhớ, ôn lại câu đã sai. Có điểm và XP.';
      items = [{ t: 'Nhập vai buổi gặp', n: (c.rp || 0) + ' bài', href: on('#/ban-hang/nhap-vai'), h0: 1 }, { t: 'Trắc nghiệm 10 câu', n: (c.pool || 0) + ' câu', href: on('#/ban-hang/luyen') }, { t: 'Thẻ nhớ tình huống', n: (c.sits || 0) + ' thẻ', href: on('#/ban-hang/the-nho') },
        { t: 'Ôn câu sai', n: Object.keys(s.w).length + ' câu', href: on('#/ban-hang/on-sai') }];
    }
    if (ok) items = items.filter(function (it) { return !(it.h0 && /^0 /.test(it.n)); }); /* mục mới chưa có nội dung trong Sheet thì ẩn */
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
    var IR = intNow(), SC = IR ? scripts(IR) : null, nS = SC ? FAQ.filter(function (f) { return SC[norm(f.q)]; }).length : 0;
    render(back('#/ban-hang', 'Bác sĩ hỏi gì') + '<p class="lead">Đọc câu hỏi, tự trả lời trong đầu, rồi mở để so. Chưa chắc thì hẹn xác nhận.' +
      (nS ? ' Có ' + nS + ' câu kèm lời nói mẫu và câu bác sĩ hay hỏi lại (nhãn “Nói như thật”).' : '') + '</p>' +
      '<div class="bh-filter"><button data-g="" class="' + (fg ? '' : 'on') + '">Tất cả</button>' +
      G.map(function (g) { return '<button data-g="' + g[0] + '" class="' + (fg === g[0] ? 'on' : '') + '">' + esc(g[1]) + '</button>'; }).join('') + '</div>' +
      FAQ.filter(function (f) { return !fg || f.g === fg; }).map(function (f) {
        var x = SC && SC[norm(f.q)], fact = '<p>' + esc(f.a) + '</p>' + (f.code ? '<p class="bh-code">' + esc(f.code) + '</p>' : '') + (f.tip ? '<p class="bh-note">' + esc(f.tip) + '</p>' : '');
        return '<details class="bh-faq" style="--c:' + col[f.g] + '"><summary>' + esc(f.q) + (x ? '<i class="bh-tag">Nói như thật</i>' : '') + '</summary><div class="bh-faq-a">' +
          (x ? sayHTML(x) + '<details class="bh-fact"><summary>Thông tin gốc từ tài liệu</summary>' + fact + '</details>'
            : '<div class="bh-cover"><button class="bh-reveal">' + ic('eye', 16) + ' Tự trả lời trong đầu, rồi chạm để xem gợi ý</button><div class="bh-cv">' + fact + '</div></div>') + '</div></details>';
      }).join(''));
    app.querySelectorAll('[data-g]').forEach(function (b) { b.addEventListener('click', function () { fg = b.getAttribute('data-g'); faqPage(); }); });
    bindScript(); withInt(faqPage);
  }


  function msgPage() {
    var IR = intNow(), SC = IR ? scripts(IR) : null;
    render(back('#/ban-hang', 'Thông điệp sản phẩm') + MSG.map(function (m) {
      return '<div class="bh-card" style="--c:' + m.color + '"><div class="bh-card-h"><b>' + esc(m.name) + '</b><span class="bh-line">' + esc(m.line) + '</span></div>' +
        '<p class="bh-k">Nói với: <b>' + esc(m.who) + '</b></p><p class="bh-say">' + esc(m.say) + '</p>' +
        '<small class="kick">Bằng chứng</small><div class="pills">' + m.proof.map(function (p) { return '<span class="pill">' + esc(p) + '</span>'; }).join('') + '</div>' +
        '<small class="kick">Câu hỏi mở đầu</small><p class="bh-ask">' + esc(m.ask) + '</p>' + (m.note ? '<p class="bh-note">' + esc(m.note) + '</p>' : '') +
        (SC && SC[norm(m.name)] ? '<details class="bh-say30"><summary>' + ic('chat', 18) + ' Nói như thật trong 30 giây</summary>' + sayHTML(SC[norm(m.name)]) + '</details>' : '') + '</div>';
    }).join(''));
    bindScript(); withInt(msgPage);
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
      var P = parse(s.row.c), body, RPS = roleplays(r).filter(function (m) { return m.step === n; });
      if (x === 'nv') body = RPS.length ? '<p class="lead">Đóng vai một buổi gặp ở bước này: chọn câu nói, bác sĩ phản hồi theo lựa chọn của bạn.</p>' + RPS.map(rpLink).join('') : '<div class="empty-s">Chưa có bài nhập vai cho bước này.</div>';
      else if (x === 'co') body = CO.length ? CO.map(function (y) { return card(y, col); }).join('') : '<div class="empty-s">Chưa có.</div>';
      else if (x === 'tq') body = '<div class="kv bh-kv">' + P.map(function (y) { return y.k ? '<div><span>' + esc(y.k) + '</span>' + esc(cap(y.v)) + '</div>' : '<div class="full">' + esc(y.v) + '</div>'; }).join('') + '</div>';
      else body = SI.map(sitLink).join('') || EMPTY;
      return '<div class="bh-detail" style="--c:' + col + '"><span class="bh-who" style="--c:' + col + '">Bước ' + n + ' / 7</span><h2>' + esc(s.name) + '</h2></div>' +
        '<div class="bh-tabs" style="--c:' + col + '">' + tab('th', 'Tình huống (' + SI.length + ')') + (RPS.length ? tab('nv', 'Nhập vai (' + RPS.length + ')') : '') + tab('co', 'Cơ hội (' + CO.length + ')') + tab('tq', 'Tổng quan') + '</div>' + body +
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
      return '<p class="lead">Dùng trong mọi bước: chuẩn bị, mở đầu, đặt câu hỏi, đọc tính cách, xử lý phản đối, chốt và sau bán. Chạm một mục để mở.</p>' + (R.length ? details(groupsOf(R, /^Kỹ năng\s*·\s*/), '#6A55CF') : EMPTY);
    }, bind3);
  }
  function peoplePage() {
    intPage('Nhóm ra quyết định', '#/ban-hang', function (r) {
      var R = rowsOf(r, /^Nhóm ra quyết định/);
      var V = rolesOf(R), rest = R.filter(function (x) { return V.indexOf(x) < 0; });
      if (!R.length) return EMPTY;
      return '<p class="lead">Mỗi bệnh viện có nhiều người cùng quyết định. Một người có thể giữ nhiều vai. Chạm một vai trò để xem họ quan tâm gì và nên nói gì.</p>' +
        (V.length ? rolesHTML(V) : '') + '<div class="ls-wrap">' + list3(rest, '#23956A') + '</div>';
    }, bind3);
  }
  function planPage() {
    intPage('Hướng bán', '#/ban-hang', function (r) {
      var R = rowsOf(r, /^Hướng bán/);
      return '<p class="lead">Chọn 2 hướng hợp địa bàn, lên danh sách khách hàng và cập nhật trên CRM. Chạm một hướng để xem cách làm.</p>' + (R.length ? '<div class="ls-wrap">' + list3(R, '#D9822B') + '</div>' : EMPTY);
    });
  }


  /* ---------- Một tình huống: chuỗi hội thoại, chạm từng ô để lật ---------- */
  var KC = { 'Đừng': ['#E0483E', 'x'], 'Ghi nhận': ['#23956A', 'check'], 'Hỏi': ['#2F78B7', 'ask'], 'Đưa giải pháp': ['#6A55CF', 'bulb'], 'Nên nói': ['#6A55CF', 'chat'], 'Vì sao': ['#D9822B', 'info'], 'Bước tiếp': ['#0E9AA7', 'next'] };
  function sitDetail(i) {
    intPage('Tình huống', '#/ban-hang/buoc', function (r) {
      var x = sits(r)[i]; if (!x) return EMPTY;
      var S = steps(r), s = S.filter(function (y) { return y.n === x.n; })[0], col = STEP_COL[(x.n || 1) - 1], P = parse(x.c);
      var say = P.filter(function (f) { return f.k === 'Khách nói' || f.k === 'Bối cảnh'; })[0];
      var meta = P.filter(function (f) { return f.k === 'Người gặp' || f.k === 'Loại' || f.k === 'Sản phẩm'; });
      var chain = P.filter(function (f) { return f !== say && meta.indexOf(f) < 0 && f.k !== 'Câu sai'; });
      var same = sits(r).filter(function (y) { return y.n === x.n; }), nx = same[same.indexOf(x) + 1];
      var rp = roleplays(r).filter(function (m) { return m.sit && m.sit === norm(x.t); })[0];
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
        (rp ? '<a class="bh-rp-cta" href="#/ban-hang/nhap-vai/' + rp.k + '">' + ic('chat', 22) + '<span><b>Nhập vai tình huống này</b><small>' + rp.order.length + ' lượt · bác sĩ phản hồi theo câu bạn chọn</small></span><em>›</em></a>' : '') +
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
  function practice(mode, step, sp) {
    var title = mode === 'wrong' ? 'Ôn câu sai' : sp ? 'Luyện sản phẩm' : step ? 'Luyện bước ' + step : 'Luyện 10 câu';
    intPage(title, sp ? '#/ban-hang/san-pham' : '#/ban-hang', function () { return '<div id="bh-pr"></div>'; }, function (r) {
      var st = pstore(), all = practicePool(r, step, sp);
      var list = mode === 'wrong' ? all.filter(function (q) { return st.w[q.id]; }) : all;
      if (!list.length) {
        box().innerHTML = mode === 'wrong' ? '<div class="bh-box ok"><small>Tuyệt vời</small>Không còn câu nào cần ôn.</div><div class="quick"><a class="btn" href="#/ban-hang/luyen">Luyện 10 câu mới</a></div>' : EMPTY;
        return;
      }
      PS = { mode: mode, step: step, sp: sp, i: 0, right: 0, list: shuffle(list.slice()).slice(0, 10).map(function (q) { return { id: q.id, chip: q.chip, col: q.col, q: q.q, say: q.say, o: shuffle(q.o.slice()) }; }) };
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
    var m = PS.mode, s = PS.step, sp = PS.sp;
    document.getElementById('bh-again').onclick = function () { practice(m === 'wrong' ? 'mix' : m, s, sp); };
    window.scrollTo(0, 0);
  }

  /* ---------- Thẻ nhớ tình huống: lật thẻ, tự chấm Nhớ / Chưa nhớ ---------- */
  var FS = null;
  function flashcards(step, sp) {
    intPage(sp ? 'Thẻ nhớ sản phẩm' : 'Thẻ nhớ tình huống', sp ? '#/ban-hang/san-pham' : '#/ban-hang', function () { return '<div id="bh-pr"></div>'; }, function (r) {
      var st = pstore(), SI = sits(r).filter(function (x) { return answerOf(x) && (!step || x.n === step) && (!sp || prodOf(x.c).length); });
      if (!SI.length) { box().innerHTML = EMPTY; return; }
      SI = shuffle(SI.slice()).sort(function (a, b) { return (st.b[hid('s|' + a.t)] || 0) - (st.b[hid('s|' + b.t)] || 0); }).slice(0, 10);
      FS = { list: SI, i: 0, ok: 0, step: step, sp: sp };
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
    document.getElementById('bh-again').onclick = function () { flashcards(FS.step, FS.sp); };
    window.scrollTo(0, 0);
  }

  /* ---------- Nội bộ và Thầu: các nhóm thu gọn, mở sẵn nhóm được chọn ---------- */
  function groupPage(title, rowsFn, lead, extra, perGroup) {
    var g = qp('g');
    intPage(title, '#/ban-hang', function (r) {
      var G = groupsOf(rowsFn(r));
      if (!G.length) return EMPTY;
      return '<p class="lead">' + esc(lead) + '</p>' + (extra ? extra(r) : '') + G.map(function (X, k) {
        return '<details class="bh-grp" id="bh-g' + k + '"' + (String(k) === g ? ' open' : '') + '><summary><b>' + esc(strip(X.name)) + '</b><em>' + X.rows.length + ' mục</em></summary>' +
          '<div class="ls-wrap">' + (perGroup ? perGroup(X, r) : '') + list3(X.rows, '#2C4A5E') + '</div></details>';
      }).join('');
    }, function () { var el = g !== '' && document.getElementById('bh-g' + g); if (el) el.scrollIntoView({ block: 'start' }); });
  }
  /* ---------- Giao tiếp với điều dưỡng: nhóm "Điều dưỡng · <phần>" trong NoiBo ---------- */
  var DD = /^Điều dưỡng · /;
  function ddRows(r) { return rowsOf(r, DD); }
  function ddGym(x) { return /Phòng tập$/.test(x.g); }
  /* Điểm phản xạ thành câu chọn A B C D: câu đúng, câu dễ lỡ lời, 2 câu lỡ lời của điểm khác */
  var DDPOOL = [];
  function ddAbcd(bad, good, why) {
    var others = shuffle(DDPOOL.filter(function (x) { return x !== bad && x !== good; })).slice(0, 2);
    var o = shuffle([{ t: good, ok: 1 }, { t: bad }].concat(others.map(function (t) { return { t: t }; })));
    return '<div class="dd-rx dd-abcd"><small>⚡ Đến lượt Thắng. Anh chọn câu nói nào?</small>' +
      o.map(function (x, k) { return '<button type="button"' + (x.ok ? ' data-ok="1"' : '') + '><b>' + 'ABCD'.charAt(k) + '</b><span>' + esc(x.t) + '</span></button>'; }).join('') +
      '<div class="dd-fb2" hidden><p class="dd-good"><b>✓ Câu đúng</b>' + esc(good) + '</p><p><b>💡 Vì sao</b>' + esc(why) + '</p></div></div>';
  }
  if (!window.__ddAbcd) {
    window.__ddAbcd = 1;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.dd-abcd button'); if (!b) return;
      var box2 = b.closest('.dd-abcd'); if (box2.classList.contains('done')) return;
      box2.classList.add('done');
      Array.prototype.forEach.call(box2.querySelectorAll('button'), function (x) { x.disabled = true; if (x.dataset.ok) x.classList.add('good'); });
      if (!b.dataset.ok) b.classList.add('bad');
      var fb = box2.querySelector('.dd-fb2'); fb.hidden = false;
      fb.insertAdjacentHTML('afterbegin', '<p class="dd-vd ' + (b.dataset.ok ? 'ok' : 'no') + '">' + (b.dataset.ok ? '🎉 Chuẩn!' : '😅 Chưa đúng, nhớ câu dưới đây') + '</p>');
    });
  }
  /* Chia bài thành cảnh: theo dòng "■", không có thì mỗi điểm phản xạ kết thúc 1 cảnh */
  function ddScenes(c) {
    var L = String(c || '').split('\n').filter(function (l) { return l.trim(); }), out = [[]], hasH = L.some(function (l) { return /^■ /.test(l); });
    L.forEach(function (l) {
      if (hasH && /^■ /.test(l) && out[out.length - 1].some(function (x) { return !/^Bối cảnh:/.test(x); })) out.push([]);
      out[out.length - 1].push(l);
      if (!hasH && /^Phản xạ:/.test(l)) out.push([]);
    });
    if (out.length > 1 && !out[out.length - 1].some(function (l) { return !/^Tổng kết|^Cần kiểm tra/.test(l); })) { var last = out.pop(); out[out.length - 1] = out[out.length - 1].concat(last); }
    return out.filter(function (z) { return z.length; });
  }
  if (!window.__ddScn) {
    window.__ddScn = 1;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.dd-nav button'); if (!b) return;
      var sc = b.closest('.dd-sc'), nx = +b.dataset.go > 0 ? sc.nextElementSibling : sc.previousElementSibling; if (!nx) return;
      sc.hidden = true; nx.hidden = false; nx.closest('details').scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }
  function ddBody(c) {
    return String(c || '').split('\n').map(function (l) {
      var m = l.match(/^Phản xạ:\s*(.*?)\s*\|\|\s*(.*?)\s*\|\|\s*(.*)$/), sp = ddSpk(l), k;
      if (m) return ddAbcd(m[1], m[2], m[3]);
      if (/^■ /.test(l)) return '<h4 class="dd-h">🎬 ' + esc(l.slice(2)) + '</h4>';
      if (/^Cần kiểm tra:/.test(l)) return '<p class="dd-ck">⚠ ' + esc(l) + '</p>';
      if ((k = l.match(/^Bối cảnh:\s*(.*)$/))) return '<div class="dd-scene"><small>📍 Bối cảnh</small>' + esc(k[1]) + '</div>';
      if ((k = l.match(/^Vì sao:\s*(.*)$/))) return '<div class="dd-tip"><small>💡 Vì sao nói vậy</small>' + esc(k[1]) + '</div>';
      if ((k = l.match(/^Tổng kết[^:]*:\s*(.*)$/))) return '<div class="dd-sum"><small>✅ Tóm lại</small>' + esc(k[1]) + '</div>';
      if ((k = l.match(/^→\s*(.*)$/))) return '<p class="dd-link">🔗 ' + esc(k[1]) + '</p>';
      if (/^\(.*\)$/.test(l.trim())) return '<p class="dd-stage">' + esc(l.trim()) + '</p>';
      if (sp) return '<div class="' + (/^Thắng/.test(sp.who) ? 'dd-me th' : 'dd-bub') + '"><small>' + esc(sp.who + (sp.note || '')) + '</small>' + esc(sp.say) + '</div>';
      if ((k = l.match(/^• ([^:]{2,70}):\s*(.+)$/))) return '<div class="dd-pt"><b>' + esc(k[1]) + '</b><span>' + esc(k[2]) + '</span></div>';
      if ((k = l.match(/^• (.+)$/))) return '<div class="dd-pt"><span>' + esc(k[1]) + '</span></div>';
      return body3(l);
    }).join('');
  }
  /* ---------- Điều dưỡng: luyện tập (quiz, thẻ phản xạ nhanh, đối thoại trực tiếp) ---------- */
  var DDK = 'dd-srs-v1';
  function ddSrs() { try { return JSON.parse(localStorage.getItem(DDK)) || {}; } catch (e) { return {}; } }
  function ddSrsSet(id, ok) { var s = ddSrs(); s[id] = ok ? Math.min((s[id] || 0) + 1, 3) : 0; try { localStorage.setItem(DDK, JSON.stringify(s)); } catch (e) { /* hết bộ nhớ */ } }
  function ddSpk(l) { var m = l.match(/^([^:(]{1,30}?)(\s*\([^)]*\))?:\s*(.+)$/); return m && /^(Thắng|Chị [A-ZĐ]\S*|Cô [A-ZĐ]\S*|Bác [A-ZĐ]\S*|Trang|Linh|Điều dưỡng( trẻ| [AB])?)$/.test(m[1].trim()) ? { who: m[1].trim(), note: m[2] || '', say: m[3] } : null; }
  function ddCtx(c) { var m = String(c || '').match(/^Bối cảnh:\s*(.*)$/m); return m ? m[1] : ''; }
  /* 4 khung phản xạ (nhóm "Điều dưỡng · Khung phản xạ", dòng "Áp dụng: TH 7, 9; Bài 2, 4") */
  function ddFrames(A) {
    return A.filter(function (x) { return /Khung phản xạ$/.test(x.g) && /^Khung \d/.test(x.t); }).map(function (x) {
      var ap = (String(x.c).match(/^Áp dụng:\s*(.*)$/m) || [])[1] || '', th = (ap.match(/TH\s*([\d,\s]+)/) || [])[1] || '', b = (ap.match(/Bài\s*([\d,\s]+)/) || [])[1] || '';
      var nums = function (t) { return t.split(/[,\s]+/).filter(Boolean).map(Number); };
      return { n: +x.t.match(/^Khung (\d)/)[1], t: x.t, c: x.c, when: (String(x.c).match(/^Lúc nào:\s*(.*)$/m) || [])[1] || '', steps: String(x.c).split('\n').filter(function (l) { return /^• /.test(l); }).map(function (l) { return l.slice(2); }), th: nums(th), bai: nums(b) };
    });
  }
  var DDC = ['', '#2F78B7', '#23956A', '#C2410C', '#6A55CF'];
  function ddFq() { return +qp('f') || 0; }
  function ddCq() { return +qp('c') || 0; }
  function ddU(m, x) { var f = ddFq(), c = ddCq(); if (m === 'luyen' && c) m = 'chang'; return '#/giao-tiep/dieu-duong?m=' + m + (f ? '&f=' + f : '') + (c ? '&c=' + c : '') + (x || ''); }
  function ddStages(A) {
    return A.filter(function (x) { return /Lộ trình$/.test(x.g) && /^Chặng \d/.test(x.t); }).map(function (x) {
      var f = function (k) { return (String(x.c).match(new RegExp('^' + k + ':[ \\t]*(.*)$', 'm')) || [])[1] || ''; };
      var nums = function (t) { return t.split(/[,;\s]+/).filter(Boolean).map(Number).filter(function (n) { return !isNaN(n); }); };
      return { n: +x.t.match(/^Chặng (\d+)/)[1], t: x.t.replace(/^Chặng \d+\s*–\s*/, ''), icon: f('Icon') || '•', meet: f('Bạn sẽ gặp'), goal: f('Mục tiêu'), learn: nums(f('Học')), fr: +f('Khung') || 0, bai: nums(f('Bài')), th: nums(f('Tình huống')) };
    });
  }
  function ddStage(A) { var c = ddCq(); return c ? ddStages(A).filter(function (z) { return z.n === c; })[0] : null; }
  function ddIn(A, it) {
    var f = ddFq(), S = ddStage(A);
    if (S) return !!((it.nt && S.th.indexOf(it.nt) >= 0) || (it.nb && S.bai.indexOf(it.nb) >= 0));
    if (!f) return true; var F = ddFrames(A).filter(function (z) { return z.n === f; }); return !F.length || ddFrameOf(F, it) === F[0];
  }
  function ddPartNo(x) { return +(String(x.g).match(/· (\d+)\./) || [])[1]; }
  /* Thẻ nhớ lý thuyết: "• Tiêu đề: nội dung" → 1 thẻ; dòng Thắng → thẻ "câu khách → câu Thắng" */
  function ddTheory(A, parts) {
    var out = [];
    A.filter(function (x) { return parts.indexOf(ddPartNo(x)) >= 0; }).forEach(function (x) {
      var L = String(x.c).split('\n'), th = [];
      L.forEach(function (l) { var k = l.match(/^• ([^:]{2,70}):\s*(.+)$/); if (k) out.push({ id: 'n:' + x.t.slice(0, 10) + k[1].slice(0, 12), t: x.t, f: k[1], b: k[2] }); var sp = ddSpk(l); if (sp && /^Thắng/.test(sp.who)) th.push(sp.say); });
      if (th.length) out.push({ id: 'n:' + x.t.slice(0, 24), t: 'Câu khách nói', f: x.t, b: th.join('\n\n') });
    });
    return out;
  }
  function ddNho(A) {
    var S = ddStage(A), p = +qp('p'), parts = S ? S.learn : p ? [p] : [], L = ddTheory(A, parts), i = 0, got = 0;
    if (!L.length) { box().innerHTML = '<div class="empty-s">Phần này chưa có thẻ nhớ.</div>'; return; }
    function show() {
      if (i >= L.length) { box().innerHTML = '<div class="dd-end"><b>' + got + '/' + L.length + '</b><span>thẻ đã nhớ</span><a class="bh-btn" style="--c:#2F78B7" href="' + ddU('nho', (p ? '&p=' + p : '') + '&r=' + Date.now()) + '"><span>Học lại</span></a> <a class="bh-btn" style="--c:#0E9AA7" href="' + (S ? ddU('chang') : '#/giao-tiep/dieu-duong?m=tra') + '"><span>Quay lại</span></a></div>'; return; }
      var c = L[i];
      box().innerHTML = '<div class="dd-top"><span>Thẻ ' + (i + 1) + '/' + L.length + '</span><span>Chạm thẻ để lật</span></div>' +
        '<div class="dd-card"><div class="dd-face dd-front"><small class="dd-bai-n">' + esc(c.t) + '</small><h3 class="dd-nf">' + esc(c.f) + '</h3><p class="dd-ask">Nhớ lại ý chính rồi lật.</p></div>' +
        '<div class="dd-face dd-back"><span class="dd-chip">' + esc(c.f.slice(0, 40)) + '</span><p class="dd-nb">' + esc(c.b).replace(/\n/g, '<br>') + '</p></div></div>' +
        '<div class="dd-rate" hidden><button type="button" data-v="0">🔁 Chưa nhớ</button><button type="button" data-v="1">✅ Nhớ rồi</button></div>';
      var card = box().querySelector('.dd-card'), rate = box().querySelector('.dd-rate');
      card.onclick = function () { card.classList.toggle('flip'); rate.hidden = false; };
      Array.prototype.forEach.call(rate.querySelectorAll('button'), function (b) { b.onclick = function () { var v = +b.dataset.v; ddSrsSet(c.id, !!v); if (v) got++; else L.push(c); i++; show(); }; });
    }
    show();
  }
  /* Trang lộ trình cho sale mới */
  function ddRoad(A) {
    var ST = ddStages(A), F = ddFrames(A), s = ddSrs();
    if (!ST.length) return '<div class="empty-s">Chưa có lộ trình.</div>';
    var fname = function (n) { var f = F.filter(function (z) { return z.n === n; })[0]; return f ? f.t.replace(/^Khung \d\s*–\s*/, '') : ''; };
    return '<div class="dd-intro"><b>Học theo đúng trình tự một mối quan hệ</b><p>Đi lần lượt ' + ST.length + ' chặng: từ lúc chuẩn bị, gặp lần đầu, bị xin giá xin mẫu, có sự cố, bị hỏi khó, đến giữ quan hệ lâu dài. Mỗi chặng chỉ 5–10 phút: đọc thẻ, làm quiz, thử hội thoại.</p></div>' +
      '<div class="dd-time">' + ST.map(function (z) { return '<a href="#/giao-tiep/dieu-duong?m=chang&c=' + z.n + '" style="--c:' + (DDC[z.fr] || '#8A94A6') + '"><i>' + z.icon + '</i><span>' + z.n + '</span></a>'; }).join('') + '</div>' +
      ST.map(function (z) {
        var it = ddRx(A).filter(function (x) { return z.bai.indexOf(x.nb) >= 0; }).concat(ddCards(A).filter(function (x) { return z.th.indexOf(x.nt) >= 0; })), dn = it.filter(function (x) { return s[x.id] >= 2; }).length;
        return '<a class="dd-stg" href="#/giao-tiep/dieu-duong?m=chang&c=' + z.n + '" style="--c:' + (DDC[z.fr] || '#8A94A6') + '"><span class="dd-si">' + z.icon + '</span><span class="dd-sb"><small>Chặng ' + z.n + (z.fr ? ' · Khung ' + z.fr : '') + '</small><b>' + esc(z.t) + '</b><em>' + esc(z.meet) + '</em>' +
          (it.length ? '<i><u style="width:' + Math.round(dn * 100 / it.length) + '%"></u></i>' : '') + '</span><span class="gt-go">›</span></a>';
      }).join('') +
      '<div class="bh-box"><small>4 khung phản xạ là gì?</small>' + F.map(function (f) { return '<p><b style="color:' + DDC[f.n] + '">Khung ' + f.n + '</b> – ' + esc(fname(f.n)) + '</p>'; }).join('') + '<p>Mỗi khung là 1 công thức nói cho 1 loại khoảnh khắc. Chặng nào dùng khung nào đã ghi sẵn trên thẻ chặng.</p></div>';
  }
  function ddChang(A) {
    var z = ddStage(A), F = ddFrames(A); if (!z) return EMPTY;
    var fr = F.filter(function (f) { return f.n === z.fr; })[0], c = DDC[z.fr] || '#8A94A6';
    var nT = ddTheory(A, z.learn).length, R = ddRx(A).filter(function (x) { return z.bai.indexOf(x.nb) >= 0; }), C = ddCards(A).filter(function (x) { return z.th.indexOf(x.nt) >= 0; }),
      B = A.filter(function (x) { return ddGym(x) && z.bai.indexOf(+(x.t.match(/^Bài (\d+)/) || [])[1]) >= 0; });
    var st = function (n, href, t, sub, cnt) { return cnt ? '<a class="dd-st" href="' + href + '" style="--c:' + c + '"><b>' + n + '</b><span><strong>' + t + '</strong><small>' + sub + '</small></span><em>' + cnt + '</em></a>' : ''; }, k = 0;
    return '<div class="dd-fh" style="--c:' + c + '"><small>Chặng ' + z.n + '</small><h2>' + z.icon + ' ' + esc(z.t) + '</h2>' +
      (z.meet ? '<div class="dd-fs"><b>👀</b><span><strong>Bạn sẽ gặp:</strong> ' + esc(z.meet) + '</span></div>' : '') +
      (z.goal ? '<div class="dd-fs"><b>🎯</b><span><strong>Mục tiêu:</strong> ' + esc(z.goal) + '</span></div>' : '') + '</div>' +
      (fr ? '<div class="dd-fr"><b>Công thức dùng ở chặng này: ' + esc(fr.t) + '</b><ol>' + fr.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' : '') +
      '<p class="bh-sub">Làm theo thứ tự</p><div class="dd-road">' +
      st(++k, ddU('nho'), 'Đọc nhanh bằng thẻ', 'Ý chính của chặng, lật thẻ để nhớ', nT ? nT + ' thẻ' : '') +
      st(nT ? ++k : k + 1, ddU('lat'), 'Lật thẻ tình huống', 'Khách nói gì → mình nói gì', R.length + C.length ? R.length + C.length + ' thẻ' : '') +
      st(++k, ddU('quiz'), 'Quiz A B C D', 'Chọn cách nói đúng', R.length + C.length ? Math.min(10, R.length + C.length) + ' câu' : '') +
      st(++k, ddU('song'), 'Đối thoại trực tiếp', 'Cả đoạn hội thoại, đến lượt mình thì chọn', B.length ? B.length + ' bài' : '') + '</div>' +
      '<a class="bh-btn" style="--c:#0E9AA7" href="#/giao-tiep/dieu-duong">‹ Về lộ trình</a>' +
      (z.n < ddStages(A).length ? ' <a class="bh-btn" style="--c:' + c + '" href="#/giao-tiep/dieu-duong?m=chang&c=' + (z.n + 1) + '">Chặng tiếp ›</a>' : '');
  }

  function ddRxCards(A) { return ddRx(A).filter(function (x) { return x.cue; }).map(function (x) { return { id: 't' + x.id, nb: x.nb, t: x.bai.replace(/^Bài \d+\.\s*/, ''), ctx: x.ctx, cue: x.cue, ans: [x.good], bad: x.bad, why: x.why }; }); }
  function ddFrameOf(F, it) { for (var i = 0; i < F.length; i++) { if ((it.nt && F[i].th.indexOf(it.nt) >= 0) || (it.nb && F[i].bai.indexOf(it.nb) >= 0)) return F[i]; } return null; }
  function ddFrameTag(f) { return f ? '<div class="dd-fr"><b>' + esc(f.t) + '</b><ol>' + f.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' : ''; }
  /* Quiz nhận khung: nghe câu điều dưỡng, chọn khung phản xạ đúng */
  function ddKhung(A) {
    var F = ddFrames(A); if (F.length < 2) { box().innerHTML = EMPTY; return; }
    var all = ddRx(A).map(function (x) { return { id: 'k' + x.id, it: x, cue: x.cue, ctx: x.ctx, ans: x.good }; }).concat(ddCards(A).map(function (x) { return { id: 'k' + x.id, it: x, cue: x.cue, ctx: x.ctx, ans: x.ans.join(' ') }; }))
      .map(function (q) { q.f = ddFrameOf(F, q.it); return q; }).filter(function (q) { return q.f && q.cue; });
    var Q = shuffle(all).slice(0, 10), i = 0, ok = 0;
    function show() {
      if (i >= Q.length) { box().innerHTML = '<div class="dd-end"><b>' + ok + '/' + Q.length + '</b><span>lần gọi đúng khung</span><a class="bh-btn" style="--c:#C2410C" href="' + ddU('khung', '&r=' + Date.now()) + '"><span>Vòng mới</span></a> <a class="bh-btn" style="--c:#0E9AA7" href="' + ddU('luyen') + '"><span>Về Luyện tập</span></a></div>'; return; }
      var q = Q[i];
      box().innerHTML = '<div class="dd-q"><div class="dd-top"><span>Câu ' + (i + 1) + '/' + Q.length + '</span><span>✓ ' + ok + '</span></div>' +
        '<div class="dd-bub"><small>' + esc(q.cue.who) + '</small>' + esc(q.cue.say) + '</div><p class="dd-ask">Gọi khung nào ra?</p>' +
        F.map(function (f, k) { return '<button type="button" class="dd-opt" data-k="' + k + '">' + esc(f.t) + '</button>'; }).join('') + '<div class="dd-fb"></div></div>';
      Array.prototype.forEach.call(box().querySelectorAll('.dd-opt'), function (b) {
        b.onclick = function () {
          var f = F[+b.dataset.k], good = f === q.f;
          Array.prototype.forEach.call(box().querySelectorAll('.dd-opt'), function (x) { x.disabled = true; if (F[+x.dataset.k] === q.f) x.classList.add('good'); });
          if (good) ok++; else b.classList.add('bad');
          ddSrsSet(q.id, good);
          box().querySelector('.dd-fb').innerHTML = ddFrameTag(q.f) + '<div class="dd-why ok"><b>✓ Câu mẫu theo khung</b>' + esc(q.ans) + '</div><button type="button" class="dd-next">Câu tiếp →</button>';
          box().querySelector('.dd-next').onclick = function () { i++; show(); };
        };
      });
    }
    show();
  }
  /* Điểm phản xạ trong 6 bài: lời khách ngay trước, câu sai, câu đúng, vì sao */
  function ddRx(A) {
    var out = [];
    A.filter(function (x) { return ddGym(x) && /^Bài/.test(x.t); }).forEach(function (x) {
      var cue = null;
      String(x.c).split('\n').forEach(function (l) {
        var m = l.match(/^Phản xạ:\s*(.*?)\s*\|\|\s*(.*?)\s*\|\|\s*(.*)$/);
        if (m) { out.push({ id: 'rx' + out.length + ':' + x.t.slice(0, 6), bai: x.t, nb: +(x.t.match(/^Bài (\d+)/) || [])[1], ctx: ddCtx(x.c), cue: cue, bad: m[1], good: m[2], why: m[3] }); return; }
        var s = ddSpk(l); if (s && !/^Thắng/.test(s.who)) cue = s;
      });
    });
    return out;
  }
  /* Thẻ phản xạ nhanh từ 22 tình huống ngắn: lời khách → lời Thắng */
  function ddCards(A) {
    return A.filter(function (x) { return /Tình huống ngắn$/.test(x.g); }).map(function (x) {
      var L = String(x.c).split('\n'), cue = null, ans = [], why = '';
      L.forEach(function (l) {
        var s = ddSpk(l);
        if (/^Vì sao:/.test(l)) why = l.replace(/^Vì sao:\s*/, '');
        else if (s && /^Thắng/.test(s.who)) { if (cue) ans.push(s.say); }
        else if (s && !cue) cue = s;
      });
      return cue && ans.length ? { id: 'c:' + x.t.slice(0, 14), nt: +(x.t.match(/^Tình huống (\d+)/) || [])[1], t: x.t.replace(/^Tình huống \d+\.\s*/, ''), ctx: ddCtx(x.c), cue: cue, ans: ans, why: why } : null;
    }).filter(Boolean);
  }
  function ddMic(btn, out) {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { btn.hidden = true; return; }
    btn.onclick = function () {
      var rec = new R(); rec.lang = 'vi-VN'; rec.interimResults = true;
      btn.classList.add('on'); btn.textContent = '● Đang nghe… bấm để dừng';
      rec.onresult = function (e) { out.value = Array.prototype.map.call(e.results, function (r) { return r[0].transcript; }).join(' '); };
      rec.onend = function () { btn.classList.remove('on'); btn.textContent = '🎤 Nói lại'; };
      btn.onclick = function () { rec.stop(); };
      rec.start();
    };
  }
  function ddSay() {
    return '<div class="dd-say"><textarea rows="3" placeholder="Nói to câu trả lời của anh (hoặc gõ vào đây) trước khi mở đáp án…"></textarea><button type="button" class="dd-mic">🎤 Bấm để nói</button></div>';
  }
  function ddHub(A) {
    var F = ddFrames(A), s = ddSrs(), f = ddFq(), Fx = F.filter(function (z) { return z.n === f; })[0];
    var items = function (fr) {
      var Q = ddRx(A).filter(function (x) { return !fr || ddFrameOf([fr], x) === fr; }), C = ddCards(A).filter(function (x) { return !fr || ddFrameOf([fr], x) === fr; }),
        T = C.concat(ddRxCards(A).filter(function (x) { return !fr || ddFrameOf([fr], x) === fr; })),
        B = A.filter(function (x) { return ddGym(x) && /^Bài/.test(x.t) && (!fr || fr.bai.indexOf(+(x.t.match(/^Bài (\d+)/) || [])[1]) >= 0); }),
        all = Q.concat(C);
      return { Q: Q, C: C, T: T, B: B, all: all, done: all.filter(function (x) { return s[x.id] >= 2; }).length };
    };
    if (Fx) {
      var I = items(Fx), c = DDC[Fx.n], use = (String(Fx.c).match(/^Dùng khi:\s*(.*)$/m) || [])[1] || '';
      var st = function (n, m, t, sub, cnt) { return '<a class="dd-st" href="' + ddU(m) + '" style="--c:' + c + '"><b>' + n + '</b><span><strong>' + t + '</strong><small>' + sub + '</small></span><em>' + cnt + '</em></a>'; };
      return '<div class="dd-fh" style="--c:' + c + '"><small>Khung ' + Fx.n + '</small><h2>' + esc(Fx.t.replace(/^Khung \d\s*–\s*/, '')) + '</h2>' +
        Fx.steps.map(function (x, k) { return '<div class="dd-fs"><b>' + (k + 1) + '</b><span>' + esc(x) + '</span></div>'; }).join('') +
        (use ? '<p class="dd-use">🎯 Dùng khi: ' + esc(use) + '</p>' : '') +
        '<div class="dd-prog"><div><b>' + I.done + '/' + I.all.length + '</b> câu của khung này đã thuộc</div><i style="width:' + Math.round(I.done * 100 / (I.all.length || 1)) + '%"></i></div></div>' +
        '<p class="bh-sub">Lộ trình 4 bước của khung ' + Fx.n + '</p><div class="dd-road">' +
        st(1, 'lat', 'Lật thẻ', 'Nhớ chìa khóa 🔑 và câu nói', I.all.length + ' thẻ') +
        st(2, 'quiz', 'Quiz', 'Chọn câu nói đúng', I.Q.length + ' câu') +
        st(3, 'the', 'Thẻ 10 giây', 'Tự nói to, có 🎤', I.T.length + ' thẻ') +
        st(4, 'song', 'Đối thoại trực tiếp', 'Cả đoạn hội thoại, đến lượt anh thì dừng', I.B.length + ' bài') + '</div>' +
        '<a class="bh-rp-cta" href="#/giao-tiep/dieu-duong?m=khung">' + ic('bolt', 22) + '<span><b>Quiz nhận khung (trộn 4 khung)</b><small>Nghe câu điều dưỡng nói, gọi đúng khung nào ra</small></span></a>';
    }
    var tot = items(null);
    return '<div class="dd-intro"><b>Vì sao có 4 khung?</b><p>Gặp điều dưỡng, mọi câu nói rơi vào 4 loại khoảnh khắc. Mỗi khung là 1 công thức 3 bước cho 1 loại. Nghe câu nào, gọi đúng khung, rồi tự điền lời mình vào. Người mới nên đi theo 🧭 Lộ trình trước, rồi vào đây luyện sâu từng khung.</p></div>' +
      '<div class="dd-prog"><div><b>' + tot.done + '/' + tot.all.length + '</b> câu đã thuộc (đúng 2 lần liền)</div><i style="width:' + Math.round(tot.done * 100 / (tot.all.length || 1)) + '%"></i></div>' +
      '<div class="dd-fgrid">' + F.map(function (fr) {
        var I = items(fr);
        return '<a class="dd-ft" style="--c:' + DDC[fr.n] + '" href="#/giao-tiep/dieu-duong?m=luyen&f=' + fr.n + '"><small>Khung ' + fr.n + '</small><b>' + esc(fr.t.replace(/^Khung \d\s*–\s*/, '')) + '</b>' +
          (fr.when ? '<em class="dd-when">⏰ ' + esc(fr.when) + '</em>' : '') + '<span>' + I.all.length + ' thẻ · ' + I.B.length + ' bài hội thoại</span><i><u style="width:' + Math.round(I.done * 100 / (I.all.length || 1)) + '%"></u></i></a>';
      }).join('') + '</div>' +
      '<a class="bh-rp-cta" href="#/giao-tiep/dieu-duong?m=khung">' + ic('bolt', 22) + '<span><b>Quiz nhận khung</b><small>Trộn cả 4 khung: nghe câu nói, gọi đúng khung</small></span></a>' +
      '<p class="bh-sub">Luyện tất cả (kể cả tình huống chưa xếp khung)</p><div class="dd-road">' +
      '<a class="dd-st" href="#/giao-tiep/dieu-duong?m=lat"><b>🃏</b><span><strong>Lật thẻ</strong><small>' + tot.all.length + ' thẻ</small></span></a>' +
      '<a class="dd-st" href="#/giao-tiep/dieu-duong?m=song"><b>💬</b><span><strong>Đối thoại trực tiếp</strong><small>' + tot.B.length + ' bài</small></span></a></div>';
  }
  function ddTabs(m) {
    var T = [['lo', '🧭 Lộ trình'], ['luyen', 'Luyện theo khung'], ['tra', 'Tra cứu'], ['tap', 'Kịch bản']], cq = ddCq();
    return '<div class="bh-filter">' + T.map(function (t) { return '<a href="#/giao-tiep/dieu-duong' + (t[0] === 'lo' ? '' : '?m=' + t[0]) + '" class="' + (m === t[0] || (t[0] === 'lo' && (m === 'chang' || (cq && /quiz|the|song|lat|nho/.test(m)))) || (t[0] === 'luyen' && !cq && /luyen|quiz|the|song|lat|khung/.test(m)) || (t[0] === 'tra' && m === 'nho' && !cq) ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>';
  }
  /* Quiz: 3 lựa chọn (câu đúng, câu sai của điểm đó, câu sai của điểm khác) */
  function ddQuiz(A) {
    var all = ddRx(A).concat(ddCards(A).map(function (x) { return { id: 'q' + x.id, nt: x.nt, bai: x.t, ctx: x.ctx, cue: x.cue, good: x.ans.join(' '), bad: null, why: x.why }; })).filter(function (x) { return ddIn(A, x); }), s = ddSrs(), L = qp('on') ? all.filter(function (x) { return s[x.id] === 0; }) : all;
    if (!L.length) { box().innerHTML = '<div class="empty-s">Không còn câu sai nào. Giỏi lắm!</div>'; return; }
    var Q = shuffle(L.slice()).slice(0, 10), i = 0, ok = 0, wrong = [];
    function show() {
      if (i >= Q.length) {
        box().innerHTML = '<div class="dd-end"><b>' + ok + '/' + Q.length + '</b><span>' + (ok === Q.length ? 'Phản xạ chuẩn!' : ok >= Q.length * 0.7 ? 'Khá lắm, ôn lại vài câu sai.' : 'Cần luyện thêm, mở Đối thoại trực tiếp để nhớ bối cảnh.') + '</span>' +
          (wrong.length ? '<div class="dd-wr"><small>Câu cần nhớ</small>' + wrong.map(function (x) { return '<p>✓ ' + esc(x.good) + '</p>'; }).join('') + '</div>' : '') +
          '<a class="bh-btn" style="--c:#FF7A1A" href="' + ddU('quiz', '&r=' + Date.now()) + '"><span>Làm vòng mới</span></a> <a class="bh-btn" style="--c:#0E9AA7" href="' + ddU('luyen') + '"><span>Về Luyện tập</span></a></div>';
        return;
      }
      var q = Q[i];
      var pool = ddRx(A).map(function (x) { return x.bad; }).filter(function (t) { return t !== q.bad && t !== q.good; }), opts = shuffle([{ t: q.good, ok: 1 }].concat(q.bad ? [{ t: q.bad }] : [], shuffle(pool).slice(0, q.bad ? 2 : 3).map(function (t) { return { t: t }; })));
      box().innerHTML = '<div class="dd-q"><div class="dd-top"><span>Câu ' + (i + 1) + '/' + Q.length + '</span><span>✓ ' + ok + '</span></div>' +
        '<small class="dd-bai-n">' + esc(q.bai.replace(/^Bài \d+\.\s*/, '')) + '</small>' +
        (q.cue ? '<div class="dd-bub"><small>' + esc(q.cue.who) + '</small>' + esc(q.cue.say) + '</div>' : '<div class="dd-bub"><small>Bối cảnh</small>' + esc(q.ctx) + '</div>') +
        '<p class="dd-ask">Anh nói gì?</p>' + opts.map(function (o, k) { return '<button type="button" class="dd-opt" data-k="' + k + '"><b class="dd-l">' + 'ABCD'.charAt(k) + '</b>' + esc(o.t) + '</button>'; }).join('') + '<div class="dd-fb"></div></div>';
      Array.prototype.forEach.call(box().querySelectorAll('.dd-opt'), function (b) {
        b.onclick = function () {
          var o = opts[+b.dataset.k];
          Array.prototype.forEach.call(box().querySelectorAll('.dd-opt'), function (x) { x.disabled = true; if (opts[+x.dataset.k].ok) x.classList.add('good'); });
          if (o.ok) ok++; else { b.classList.add('bad'); wrong.push(q); }
          ddSrsSet(q.id, !!o.ok);
          box().querySelector('.dd-fb').innerHTML = '<div class="dd-why ' + (o.ok ? 'ok' : 'no') + '"><b>' + (o.ok ? '✓ Chuẩn' : '✗ Chưa đúng') + '</b>' + esc(q.why) + '</div>' + ddFrameTag(ddFrameOf(ddFrames(A), q)) + '<button type="button" class="dd-next">Câu tiếp →</button>';
          box().querySelector('.dd-next').onclick = function () { i++; show(); };
        };
      });
    }
    show();
  }
  /* Thẻ phản xạ nhanh: 10 giây tự nói, mở đáp án, tự chấm */
  var DDT = null;
  function ddThe(A) {
    var all = ddCards(A).concat(ddRxCards(A)).filter(function (x) { return ddIn(A, x); }), s = ddSrs();
    var L = all.slice().sort(function (a, b) { return (s[a.id] === undefined ? 1 : s[a.id]) - (s[b.id] === undefined ? 1 : s[b.id]); }).slice(0, 8);
    var i = 0, pts = 0;
    function show() {
      clearInterval(DDT);
      if (i >= L.length) { box().innerHTML = '<div class="dd-end"><b>' + pts + '/' + L.length + '</b><span>thẻ nói được ngay</span><a class="bh-btn" style="--c:#0E9AA7" href="' + ddU('the', '&r=' + Date.now()) + '"><span>Vòng mới</span></a> <a class="bh-btn" style="--c:#6A55CF" href="' + ddU('luyen') + '"><span>Về Luyện tập</span></a></div>'; return; }
      var c = L[i], t = 10;
      box().innerHTML = '<div class="dd-q"><div class="dd-top"><span>Thẻ ' + (i + 1) + '/' + L.length + '</span><span class="dd-t">⏱ 10</span></div><small class="dd-bai-n">' + esc(c.t) + '</small>' +
        (c.ctx ? '<p class="dd-ctx">' + esc(c.ctx) + '</p>' : '') + '<div class="dd-bub"><small>' + esc(c.cue.who) + '</small>' + esc(c.cue.say) + '</div>' + ddSay() +
        '<button type="button" class="dd-next dd-open">Mở câu gợi ý</button><div class="dd-fb"></div></div>';
      ddMic(box().querySelector('.dd-mic'), box().querySelector('textarea'));
      var tl = box().querySelector('.dd-t');
      DDT = setInterval(function () { if (!tl.isConnected) return clearInterval(DDT); t--; tl.textContent = '⏱ ' + Math.max(t, 0); if (t <= 0) { clearInterval(DDT); tl.classList.add('late'); } }, 1000);
      box().querySelector('.dd-open').onclick = function () {
        clearInterval(DDT); this.remove();
        box().querySelector('.dd-fb').innerHTML = '<div class="dd-why ok"><b>✓ Thắng nói</b>' + c.ans.map(esc).join('<br><br>') + (c.why ? '<p><b>Vì sao</b>' + esc(c.why) + '</p>' : '') + '</div>' +
          '<p class="dd-ask">Anh tự chấm:</p><div class="dd-rate"><button type="button" data-v="2">😎 Nói được ý chính</button><button type="button" data-v="1">🙂 Gần được</button><button type="button" data-v="0">😅 Chưa</button></div>';
        Array.prototype.forEach.call(box().querySelectorAll('.dd-rate button'), function (b) { b.onclick = function () { var v = +b.dataset.v; if (v === 2) pts++; ddSrsSet(c.id, v === 2); i++; show(); }; });
      };
    }
    show();
  }
  /* Thẻ lật: mặt trước lời khách, mặt sau câu đúng + chìa khóa (câu đầu của Vì sao) */
  function ddLat(A) {
    var s = ddSrs(), FR = ddFrames(A), all = ddRx(A).map(function (x) { return { id: x.id, nb: x.nb, t: x.bai.replace(/^Bài \d+\.\s*/, ''), ctx: x.ctx, cue: x.cue, ans: [x.good], bad: x.bad, why: x.why }; }).concat(ddCards(A)).filter(function (x) { return ddIn(A, x); });
    var L = shuffle(all.filter(function (x) { return !(s[x.id] >= 2); })).slice(0, 12), i = 0, got = 0;
    if (!L.length) L = shuffle(all.slice()).slice(0, 12);
    function key(w) { return String(w || '').split(/(?<=[.!?])\s/)[0]; }
    function show() {
      if (i >= L.length) { box().innerHTML = '<div class="dd-end"><b>' + got + '/' + L.length + '</b><span>thẻ đã nhớ</span><a class="bh-btn" style="--c:#2F78B7" href="' + ddU('lat', '&r=' + Date.now()) + '"><span>Bộ thẻ mới</span></a> <a class="bh-btn" style="--c:#0E9AA7" href="' + ddU('luyen') + '"><span>Về Luyện tập</span></a></div>'; return; }
      var c = L[i];
      box().innerHTML = '<div class="dd-top"><span>Thẻ ' + (i + 1) + '/' + L.length + '</span><span>Chạm thẻ để lật</span></div>' +
        '<div class="dd-card" tabindex="0"><div class="dd-face dd-front"><small class="dd-bai-n">' + esc(c.t) + '</small>' +
        (c.cue ? '<div class="dd-bub"><small>' + esc(c.cue.who) + '</small>' + esc(c.cue.say) + '</div>' : '<p class="dd-ctx">' + esc(c.ctx) + '</p>') +
        '<p class="dd-ask">Anh sẽ nói gì? Nói to rồi lật.</p></div>' +
        '<div class="dd-face dd-back">' + (ddFrameOf(FR, c) ? '<span class="dd-chip">' + esc(ddFrameOf(FR, c).t.split(' – ')[0]) + '</span>' : '') + '<div class="dd-key">🔑 ' + esc(key(c.why)) + '</div><p class="dd-good"><b>✓ Câu nói</b>' + c.ans.map(esc).join('<br>') + '</p>' + (c.bad ? '<p class="dd-bad"><b>✗ Tránh</b>' + esc(c.bad) + '</p>' : '') + '</div></div>' +
        '<div class="dd-rate" hidden><button type="button" data-v="0">🔁 Chưa nhớ</button><button type="button" data-v="1">✅ Nhớ rồi</button></div>';
      var card = box().querySelector('.dd-card'), rate = box().querySelector('.dd-rate');
      card.onclick = function () { card.classList.toggle('flip'); rate.hidden = false; };
      Array.prototype.forEach.call(rate.querySelectorAll('button'), function (b) { b.onclick = function () { var v = +b.dataset.v; ddSrsSet(c.id, !!v); if (v) got++; else L.push(c); i++; show(); }; });
    }
    show();
  }
  /* Đối thoại trực tiếp: từng lượt, khách nói → dừng ở điểm phản xạ để anh tự nói */
  function ddSong(A) {
    var B = A.filter(function (x) { return ddGym(x) && /^Bài/.test(x.t) && ddIn(A, { nb: +(x.t.match(/^Bài (\d+)/) || [])[1] }); }), k = qp('b');
    if (k === '') {
      box().innerHTML = '<p class="lead">Chọn một bài. Khách nói từng câu; đến lượt anh thì dừng lại để anh tự nói to, rồi mới xem câu mẫu.</p>' +
        B.map(function (x, j) { return '<a class="bh-rp-cta" href="' + ddU('song', '&b=' + j) + '">' + ic('chat', 22) + '<span><b>' + esc(x.t) + '</b><small>' + esc(ddCtx(x.c).slice(0, 110)) + '…</small></span></a>'; }).join('');
      return;
    }
    var x = B[+k]; if (!x) { box().innerHTML = EMPTY; return; }
    var L = String(x.c).split('\n').filter(function (l) { return l.trim() && !/^Cần kiểm tra:/.test(l); }), p = 0, got = 0, tot = 0;
    box().innerHTML = '<div class="dd-chat"><h3>' + esc(x.t) + '</h3><div class="dd-log"></div><div class="dd-act"></div></div>';
    var log = box().querySelector('.dd-log'), act = box().querySelector('.dd-act');
    function add(h) { log.insertAdjacentHTML('beforeend', h); log.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    function step() {
      if (p >= L.length) { act.innerHTML = '<div class="dd-end"><b>' + got + '/' + tot + '</b><span>lượt anh tự nói được</span><a class="bh-btn" style="--c:#6A55CF" href="' + ddU('song', '&b=' + k + '&r=' + Date.now()) + '"><span>Luyện lại bài này</span></a> <a class="bh-btn" style="--c:#0E9AA7" href="' + ddU('song') + '"><span>Bài khác</span></a></div>'; return; }
      var l = L[p++], m = l.match(/^Phản xạ:\s*(.*?)\s*\|\|\s*(.*?)\s*\|\|\s*(.*)$/), s = ddSpk(l);
      if (m) {
        tot++;
        act.innerHTML = '<p class="dd-ask">⚡ Đến lượt anh. Anh nói gì?</p>' + ddSay() + '<button type="button" class="dd-next">Xem câu mẫu</button>';
        ddMic(act.querySelector('.dd-mic'), act.querySelector('textarea'));
        act.querySelector('.dd-next').onclick = function () {
          var mine = act.querySelector('textarea').value.trim();
          if (mine) add('<div class="dd-me">' + esc(mine) + '</div>');
          add('<div class="dd-rx2"><p class="dd-bad"><b>✗ Dễ lỡ lời</b>' + esc(m[1]) + '</p><p class="dd-good"><b>✓ Nói đúng</b>' + esc(m[2]) + '</p><p><b>Vì sao</b>' + esc(m[3]) + '</p></div>');
          act.innerHTML = '<div class="dd-rate"><button type="button" data-v="1">😎 Ý em giống câu đúng</button><button type="button" data-v="0">😅 Em sẽ nhớ câu này</button></div>';
          Array.prototype.forEach.call(act.querySelectorAll('button'), function (b) { b.onclick = function () { if (+b.dataset.v) got++; step(); }; });
        };
        return;
      }
      if (/^■ /.test(l)) add('<h4 class="dd-h">' + esc(l.slice(2)) + '</h4>');
      else if (s && /^Thắng/.test(s.who)) add('<div class="dd-me th"><small>Thắng (mẫu)</small>' + esc(s.say) + '</div>');
      else if (s) add('<div class="dd-bub"><small>' + esc(s.who) + '</small>' + esc(s.say) + '</div>');
      else add('<p class="dd-ctx">' + esc(l.replace(/^Bối cảnh:\s*/, '')) + '</p>');
      act.innerHTML = '<button type="button" class="dd-next">Tiếp →</button>';
      act.querySelector('.dd-next').onclick = step;
    }
    step();
  }
  function ddPage() {
    var m = qp('m') || 'lo', g = qp('g');
    if (m === 'lo' || m === 'chang') {
      intPage(m === 'lo' ? 'Điều dưỡng' : 'Chặng ' + ddCq(), m === 'lo' ? '#/giao-tiep' : '#/giao-tiep/dieu-duong', function (r) {
        var A = ddRows(r); if (!A.length) return EMPTY;
        return ddTabs(m) + (m === 'lo' ? ddRoad(A) : ddChang(A));
      });
      return;
    }
    if (/^(luyen|quiz|the|song|lat|khung|nho)$/.test(m)) {
      var F = { quiz: ddQuiz, the: ddThe, song: ddSong, lat: ddLat, khung: ddKhung, nho: ddNho };
      var FN = ddFq(), CN = ddCq();
      intPage(CN ? 'Chặng ' + CN : FN ? 'Luyện tập · Khung ' + FN : m === 'nho' ? 'Thẻ nhớ' : 'Điều dưỡng · Luyện tập',
        CN ? ddU('chang') : m === 'nho' ? '#/giao-tiep/dieu-duong?m=tra' : m === 'luyen' ? (FN ? '#/giao-tiep/dieu-duong?m=luyen' : '#/giao-tiep/dieu-duong') : ddU('luyen'), function (r) {
        var A = ddRows(r); if (!A.length) return EMPTY;
        DDPOOL = ddRx(A).map(function (x) { return x.bad; });
        return ddTabs(m) + (m === 'luyen' ? ddHub(A) : '<div id="bh-pr"></div>');
      }, function (r) { if (F[m] && box()) F[m](ddRows(r)); });
      return;
    }
    if (m !== 'tap') m = 'tra';
    intPage('Điều dưỡng', '#/giao-tiep', function (r) {
      var A = ddRows(r); if (!A.length) return EMPTY;
      DDPOOL = ddRx(A).map(function (x) { return x.bad; });
      var G = groupsOf(A.filter(function (x) { return m === 'tap' ? ddGym(x) : !ddGym(x); }), DD);
      var tab = ddTabs(m);
      if (m === 'tap') return '<p class="lead">Đọc hội thoại, đến lượt Thắng thì chọn A, B, C hoặc D. Chọn xong mới hiện câu đúng và lý do.</p>' + tab +
        G[0].rows.filter(function (x) { return /^Bài/.test(x.t); }).map(function (x) {
          var sc = ddScenes(x.c);
          return '<details class="bh-grp dd-bai"><summary><b>' + esc(x.t) + '</b><em>' + sc.length + ' cảnh</em></summary><div class="ls-wrap dd-scn">' +
            sc.map(function (z, k) { return '<section class="dd-sc"' + (k ? ' hidden' : '') + '><div class="dd-scb"><span>Cảnh ' + (k + 1) + '/' + sc.length + '</span><i><u style="width:' + Math.round((k + 1) * 100 / sc.length) + '%"></u></i></div>' + ddBody(z.join('\n')) +
              '<div class="dd-nav">' + (k ? '<button type="button" data-go="-1">‹ Cảnh trước</button>' : '<span></span>') + (k < sc.length - 1 ? '<button type="button" data-go="1">Cảnh tiếp ›</button>' : '<b>🏁 Hết bài</b>') + '</div></section>'; }).join('') + '</div></details>';
        }).join('');
      return '<p class="lead">Mở nhanh trước khi vào quầy trực. Phần nào dài, bấm 🃏 Học bằng thẻ để nhớ nhanh. Dòng ⚠ là thông tin chưa xác nhận, chưa nói với khách.</p>' + tab + G.filter(function (X) { return !/Lộ trình$|Khung phản xạ$/.test(X.name); }).map(function (X, k) {
        var pn = +(String(X.name).match(/^(\d+)\./) || [])[1], nT = pn ? ddTheory(A, [pn]).length : 0;
        return '<details class="bh-grp" id="bh-g' + k + '"' + (String(k) === g ? ' open' : '') + '><summary><b>' + esc(X.name) + '</b><em>' + X.rows.length + ' mục</em></summary><div class="ls-wrap">' +
          (nT ? '<a class="dd-nho" href="#/giao-tiep/dieu-duong?m=nho&p=' + pn + '">🃏 Học bằng thẻ · ' + nT + ' thẻ</a>' : '') +
          X.rows.map(function (x, i) { return '<details class="ls" style="--c:#0E9AA7"><summary><span class="ls-bd">' + (i + 1) + '</span><span class="ls-t"><b>' + esc(x.t) + '</b><span>' + esc(gist(x)) + '</span></span><em aria-hidden="true"></em></summary><div class="ls-d">' + ddBody(x.c) + '</div></details>'; }).join('') + '</div></details>';
      }).join('');
    });
  }
  function nbRps(r) { return roleplays(r).filter(function (m) { return m.grp === NB_G && m.order.length; }); }
  function internalPage() {
    groupPage('Công ty và nội bộ', noiboRows, 'Chỉ dành cho người được quản lý cấp quyền. Không chụp màn hình, không chuyển tiếp.', function (r) {
      var n = nbRps(r).length, no = orgPeople(r).filter(function (p) { return !/^Vị trí trống/.test(p.n); }).length;
      return (no ? '<a class="bh-rp-cta og-cta" href="#/ban-hang/noi-bo/so-do">' + ic('ppl', 22) + '<span><b>Sơ đồ tổ chức · ' + no + ' người</b><small>Ai phụ trách gì, cần gì hỏi ai, luyện nhanh</small></span></a>' : '') + (n ? '<a class="bh-rp-cta" href="#/ban-hang/nhap-vai?n=' + encodeURIComponent(NB_G) + '">' + ic('chat', 22) + '<span><b>Nhập vai ' + n + ' tình huống nội bộ</b><small>Quản lý, RA, kế toán, kho, Product Team, NPP: chọn câu nói, xem hệ quả</small></span></a>' : '');
    }, function (X, r) {
      var no = (String(X.name).match(/^(\d+)\./) || [])[1], L = no === undefined ? [] : nbRps(r).filter(function (m) { return String(m.ctx['Phần'] || '').trim() === no; });
      return L.length ? '<div class="bh-nb-rp"><small>Thử ngay</small>' + L.map(function (m) { return '<a href="#/ban-hang/nhap-vai/' + m.k + '">' + ic('chat', 16) + ' ' + esc(m.name) + '</a>'; }).join('') + '</div>' : '';
    });
  }
  function tenderPage() {
    groupPage('Thầu', tenderRows, 'Theo dõi gói thầu, đọc Tender Result, tra cứu trên muasamcong. Không chia sẻ dữ liệu thầu ra ngoài.', function (r) {
      var n6 = sits(r).filter(function (x) { return x.n === 6; }).length, r6 = roleplays(r).filter(function (m) { return m.step === 6 && m.order.length; }).length;
      var nJ = jStages(r).length, nM = mRows(r).filter(function (o) { return o['Mã']; }).length;
      return '<div class="bh-btns three">' + (nJ ? '<a class="bh-btn" style="--c:#23956A" href="#/ban-hang/thau/hanh-trinh"><b>' + nJ + '</b><span>Chặng hành trình gói thầu</span></a>' : '') +
        (nM ? '<a class="bh-btn" style="--c:#2F78B7" href="#/ban-hang/thau/ma-so"><b>' + nM + '</b><span>Mã muasamcong</span></a>' : '') +
        '<a class="bh-btn" style="--c:#0E9AA7" href="#/ban-hang/thau/nhom"><b>1–6</b><span>Xác định nhóm thầu</span></a></div>' +
        '<div class="bh-btns three">' + (r6 ? '<a class="bh-btn" style="--c:#6A55CF" href="#/ban-hang/nhap-vai?b=6"><b>' + r6 + '</b><span>Nhập vai buổi gặp thầu</span></a>' : '') +
        '<a class="bh-btn" style="--c:#C2410C" href="#/ban-hang/buoc/6?x=th"><b>' + n6 + '</b><span>Tình huống thầu (bước 6)</span></a>' +
        '<a class="bh-btn" style="--c:#FF7A1A" href="#/ban-hang/luyen?b=6"><b>' + ic('bolt', 22) + '</b><span>Luyện câu về thầu</span></a></div>';
    });
  }

  /* ---------- Tình huống theo sản phẩm ---------- */
  function prodPage() {
    var p = qp('p');
    intPage('Tình huống theo sản phẩm', '#/ban-hang', function (r) {
      var all = prodSits(r), L = prodSits(r, p), nRp = roleplays(r).filter(function (m) { return m.prods.length; }).length;
      return '<p class="lead">Câu bác sĩ hay nói về dao, chỉ, kìm, móc. Đọc lời khách, tự nghĩ cách đáp, rồi mở tình huống để so từng ô.</p>' +
        '<div class="bh-btns three"><a class="bh-btn" style="--c:#6A55CF" href="#/ban-hang/nhap-vai?sp=1"><b>' + nRp + '</b><span>Nhập vai buổi gặp</span></a>' +
        '<a class="bh-btn" style="--c:#FF7A1A" href="#/ban-hang/luyen?sp=1"><b>' + ic('bolt', 22) + '</b><span>Luyện 10 câu</span></a>' +
        '<a class="bh-btn" style="--c:#0E9AA7" href="#/ban-hang/the-nho?sp=1"><b>' + ic('cards', 22) + '</b><span>Thẻ nhớ</span></a></div>' +
        '<div class="bh-filter"><a href="#/ban-hang/san-pham" class="' + (p ? '' : 'on') + '">Tất cả · ' + all.length + '</a>' +
        PROD.map(function (P) { var n = prodSits(r, P[0]).length; return n ? '<a href="#/ban-hang/san-pham?p=' + encodeURIComponent(P[0]) + '" class="' + (p === P[0] ? 'on' : '') + '">' + esc(P[0]) + ' · ' + n + '</a>' : ''; }).join('') + '</div>' +
        (L.map(sitLink).join('') || '<div class="empty-s">Chưa có tình huống nào gắn sản phẩm. Quản lý thêm dòng “Sản phẩm: Dao” (hoặc Chỉ; Kìm, móc, trocar; Chung) vào tình huống trong sheet NoiBo.</div>');
    });
  }

  /* ---------- Nhập vai: một buổi gặp xuyên suốt, bác sĩ phản hồi theo câu bạn chọn ---------- */
  function rpList() {
    var b = +qp('b') || 0, sp = qp('sp'), g = qp('n');
    intPage(g === NB_G ? 'Nhập vai nội bộ' : 'Nhập vai buổi gặp', g === NB_G ? '#/ban-hang/noi-bo' : sp ? '#/ban-hang/san-pham' : b === 6 ? '#/ban-hang/thau' : b ? '#/ban-hang/buoc/' + b : '#/ban-hang', function (r) {
      var A = roleplays(r).filter(function (m) { return m.order.length && (!b || m.step === b) && (!sp || m.prods.length); });
      var gs = GRP.filter(function (x) { return A.some(function (m) { return m.grp === x; }); });
      A.forEach(function (m) { if (m.grp && gs.indexOf(m.grp) < 0) gs.push(m.grp); });
      var L = A.filter(function (m) { return !g || m.grp === g; }), base = '#/ban-hang/nhap-vai?' + (b ? 'b=' + b + '&' : '') + (sp ? 'sp=1&' : '');
      var body = gs.length > 1 && !g ? gs.concat(['']).map(function (x) {
        var M = L.filter(function (m) { return m.grp === x; }); return M.length ? (x ? '<p class="bh-sub">' + esc(x) + '</p>' : (gs.length ? '<p class="bh-sub">Khác</p>' : '')) + M.map(rpLink).join('') : '';
      }).join('') : L.map(rpLink).join('');
      return (g === NB_G ? '<p class="lead">Tình huống với quản lý, RA, kế toán, kho, Product Team và nhà phân phối. Mỗi lượt chọn một cách làm, xem hệ quả và căn cứ trong quy định.</p>' : '<p class="lead">Mỗi bài là một buổi gặp hoặc cuộc gọi trọn vẹn. Mỗi lượt chọn một câu nói, khách đáp theo đúng câu bạn chọn. Khách có thể từ chối: bạn xử lý lời từ chối rồi lên kế hoạch gặp lại.</p>') +
        (gs.length > 1 ? '<div class="bh-filter"><a href="' + base + '" class="' + (g ? '' : 'on') + '">Tất cả · ' + A.length + '</a>' +
          gs.map(function (x) { return '<a href="' + base + 'n=' + encodeURIComponent(x) + '" class="' + (g === x ? 'on' : '') + '">' + esc(x) + ' · ' + A.filter(function (m) { return m.grp === x; }).length + '</a>'; }).join('') + '</div>' : '') +
        (body || EMPTY);
    });
  }
  var RP = null;
  function rpPlay(k) {
    intPage('Nhập vai', '#/ban-hang/nhap-vai', function () { return '<div id="bh-pr"></div>'; }, function (r) {
      var m = roleplays(r)[k];
      if (!m || !m.order.length) { box().innerHTML = EMPTY; return; }
      RP = { m: m, cur: 0, score: 0, log: [], picks: [], early: false, out: '', played: 0, vis: [] };
      rpIntro();
    });
  }
  function rpIntro() {
    var m = RP.m, c = m.ctx, keys = Object.keys(c).filter(function (k) { return ['Mục tiêu', 'Bước', 'Sản phẩm', 'Tình huống', 'Gọi là', 'Nhóm', 'Căn cứ', 'Phần'].indexOf(k) < 0; });
    box().innerHTML = '<div class="bh-rp-hero"><small>Nhập vai · ' + m.order.length + ' lượt' + (m.grp ? ' · ' + esc(m.grp) : '') + '</small><h2>' + esc(m.name) + '</h2>' +
      '<div class="bh-rp-ctx">' + keys.map(function (k) { return '<div' + (String(c[k]).length > 34 ? ' class="wide"' : '') + '><small>' + esc(k) + '</small>' + esc(cap(c[k])) + '</div>'; }).join('') + '</div>' +
      (c['Mục tiêu'] ? '<div class="bh-rp-goal"><small>Mục tiêu của bạn</small>' + esc(cap(c['Mục tiêu'])) + '</div>' : '') +
      (m.stg ? '<div class="bh-rp-path">' + m.stages.map(function (i, j) { return '<span><b>' + (j + 1) + '</b>' + esc(STG[i][0]) + '</span>'; }).join('') + '</div>' : '') +
      (c['Căn cứ'] ? '<div class="bh-rp-src"><small>Căn cứ</small>' + esc(c['Căn cứ']) + '</div>' : '') + '</div>' +
      (m.grp === NB_G ? '<div class="bh-rp-how"><span>' + ic('chat', 18) + ' Mỗi lượt chọn 1 cách làm</span><span>' + ic('heart', 18) + ' Làm đúng quy định tăng niềm tin</span><span>' + ic('x', 18) + ' Vi phạm nặng thì tình huống dừng ngay</span></div>' :
      '<div class="bh-rp-how"><span>' + ic('chat', 18) + ' Mỗi lượt chọn 1 câu nói</span><span>' + ic('heart', 18) + ' Câu tốt tăng niềm tin, câu chưa tốt làm giảm</span><span>' + ic('x', 18) + ' Khách có thể từ chối: xử lý, rồi lên kế hoạch gặp lại</span></div>') +
      '<div class="quick"><button class="btn big" id="bh-rp-go">' + (m.grp === NB_G ? 'Bắt đầu tình huống' : 'Bắt đầu buổi gặp') + '</button></div>';
    document.getElementById('bh-rp-go').onclick = function () { fx('tap'); rpTurn(RP.m.order[0]); };
    window.scrollTo(0, 0);
  }
  function rpTurn(n) {
    var t = RP.m.turns[n]; RP.cur = n;
    RP.played = (RP.played || 0) + Math.max(0, Math.max.apply(null, t.opts.map(function (o) { return o.pt; })));
    RP.vis = (RP.vis || []).concat([stageOf(t.lab)]);
    RP.log.push({ c: 'lab', br: t.br, t: t.br ? t.lab.replace(/^Nhánh\s*·?\s*/i, '') : 'Lượt ' + (RP.m.order.indexOf(n) + 1) + (t.lab ? ' · ' + t.lab : '') });
    if (t.nar) RP.log.push({ c: 'nar', t: t.nar });
    if (t.say) RP.log.push({ c: 'them', t: t.say, n: 1 });
    RP.opts = shuffle(t.opts.slice());
    drawRP();
  }
  /* "(Bác sĩ) Câu nói": người nói khác vai chính của bài thì lấy tên trong ngoặc làm nhãn. */
  var WHO = /^\((Bác sĩ|Quản lý|Khách|Admin CRM|Bảo vệ|Đồng nghiệp|Chị điều dưỡng|Điều dưỡng|Kế toán|Product Team|RA|NPP|Thư ký|Trưởng khoa)\)\s*(.+)$/;
  function speaker(t) { var a = String(t).match(WHO); return a ? [a[1], a[2]] : null; }
  function quote(t) { var a = String(t).match(/^\(([^)]*)\)\s*(.*)$/); return a ? '<i class="aside">' + esc(a[1]) + '</i>' + (a[2] ? '“' + esc(a[2]) + '”' : '') : '“' + esc(t) + '”'; }
  function rpTrust() { return RP.m.max ? Math.max(0, Math.min(100, Math.round(100 * RP.score / RP.m.max))) : 0; }
  function drawRP(after) {
    var m = RP.m, idx = m.order.indexOf(RP.cur) + 1, ct = m.turns[RP.cur];
    RP.log.forEach(function (l, i) { if (i < RP.seen) l.old = 1; });
    var si = m.stg ? stageOf(m.turns[RP.cur].lab) : -1;
    box().innerHTML = '<div class="bh-rp-top"><span' + (ct.br ? ' class="br"' : '') + '>' + (ct.br ? esc(ct.lab.replace(/^Nhánh\s*·?\s*/i, '')) : 'Lượt ' + idx + ' / ' + m.order.length) + '</span><div class="bh-trust"><small>' + ic('heart', 14) + (m.grp === NB_G ? ' Mức xử lý đúng' : ' Niềm tin của ' + esc(m.who.toLowerCase())) + '</small><i><b style="width:' + rpTrust() + '%"></b></i></div>' +
      (si >= 0 ? '<div class="bh-stg" aria-label="Chặng ' + esc(STG[si][0]) + '">' + m.stages.map(function (i) { return '<i class="' + (i === si ? 'on' : RP.vis.indexOf(i) >= 0 ? 'done' : '') + '"></i>'; }).join('') + '<small>' + esc(STG[si][0]) + '</small></div>' : '') + '</div>' +
      '<div class="bh-chat">' + RP.log.map(function (l) {
        var cls = l.old ? ' old' : '';
        if (l.c === 'lab') return '<div class="bh-lab' + (l.br ? ' br' : '') + cls + '"><span>' + esc(l.t) + '</span></div>';
        if (l.c === 'nar') return '<div class="bh-nar' + cls + '">' + esc(l.t) + '</div>';
        if (l.c === 'coach') return '<div class="bh-coach ' + l.k + cls + '"><small>' + esc(l.h) + '</small>' + srcT(l.t) + '</div>';
        var sp = l.c === 'them' ? speaker(l.t) : null;
        return '<div class="bh-bubble ' + l.c + cls + '"><small>' + (l.c === 'me' ? 'Bạn' : esc(sp ? sp[0] : m.who)) + '</small>' + (l.c === 'them' ? quote(sp ? sp[1] : l.t) : esc(l.t)) + '</div>';
      }).join('') + '</div>' + (after || ('<p class="bh-qp">' + (m.turns[RP.cur].say ? 'Bạn nói gì?' : 'Bạn làm gì?') + '</p><div class="bh-opts">' + RP.opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + esc(o.say) + '</button>'; }).join('') + '</div>'));
    var from = box().querySelectorAll('.bh-chat > *')[RP.seen || 0];
    RP.seen = RP.log.length;
    if (from) window.scrollTo(0, Math.max(0, from.getBoundingClientRect().top + window.pageYOffset - 130));
    if (after) { document.getElementById('bh-rp-nx').onclick = RP.go; return; }
    Array.prototype.forEach.call(box().querySelectorAll('.opt'), function (b) { b.onclick = function () { rpPick(RP.opts[+b.getAttribute('data-i')]); }; });
  }
  function rpPick(o) {
    var m = RP.m, t = m.turns[RP.cur], best = t.opts.slice().sort(function (a, b) { return b.pt - a.pt; })[0];
    RP.score += o.pt; RP.picks.push({ n: RP.cur, say: t.say || t.nar, o: o, best: best });
    RP.log.push({ c: 'me', t: o.say });
    if (o.doc) RP.log.push({ c: 'them', t: o.doc });
    RP.log.push({ c: 'coach', k: o.pt >= 2 ? 'ok' : o.pt >= 0 ? 'mid' : 'bad', h: (o.pt > 0 ? '+' : '') + o.pt + ' niềm tin' + (o === best ? ' · câu tốt nhất' : ''), t: o.why });
    fx(o.pt >= 2 ? 'ok' : o.pt < 0 ? 'bad' : 'tap');
    var pos = m.order.indexOf(RP.cur), hl = /hẹn lại/i.test(o.next);
    var nx = /kết thúc/i.test(o.next) || hl ? -1 : ((o.next.match(/\d+/) || [])[0] ? +o.next.match(/\d+/)[0] : (t.br ? -1 : m.order[pos + 1]));
    if (hl) RP.out = 'hl';
    else if (/kết thúc/i.test(o.next) || (nx === -1 && (t.br || pos < m.order.length - 1))) RP.early = true;
    var end = !(nx > 0 && m.turns[nx]);
    RP.go = function () { fx('tap'); if (end) rpEnd(); else rpTurn(nx); };
    drawRP('<div class="quick"><button class="btn big" id="bh-rp-nx">' + (end ? (m.grp === NB_G ? 'Xem kết quả' : 'Xem kết quả buổi gặp') : 'Lượt tiếp ›') + '</button></div>');
  }
  function rpEnd() {
    var m = RP.m, e = m.end, hl = RP.out === 'hl', base = hl ? RP.played : m.max, p = base ? RP.score / base : 0, lv = RP.early ? 0 : p >= 0.8 ? 3 : p >= 0.5 ? 2 : 1;
    var nb = m.grp === NB_G, head = RP.early ? (nb ? 'Tình huống dừng sớm' : 'Buổi gặp kết thúc sớm') : hl ? (lv === 3 ? 'Chưa gặp được, nhưng đã có hẹn gặp lại' : lv === 2 ? 'Có hẹn lại, cần làm tốt hơn' : 'Hẹn lại còn mơ hồ') : lv === 3 ? 'Thành công!' : lv === 2 ? 'Tạm được' : 'Chưa đạt mục tiêu';
    var txt = RP.early ? (e['Dừng sớm'] || '') : hl ? (e['Hẹn lại'] || e['Khá']) : lv === 3 ? e['Tốt'] : lv === 2 ? e['Khá'] : e['Chưa đạt'];
    var st = pstore(), id = hid('m|' + m.name); st.m = st.m || {}; st.m[id] = Math.max(st.m[id] || 0, lv); st.n = (st.n || 0) + RP.picks.length; psave(st);
    var xp = Math.max(0, RP.score) * 3 + (lv === 3 ? 10 : 0), A = window.ManiApp;
    if (A && A.xp) A.xp(xp);
    fx('done'); if (lv === 3) fx('confetti');
    box().innerHTML = '<div class="bh-res"><div class="bh-bigstars">' + stars(lv) + '</div><h2>' + head + '</h2>' +
      '<p class="bh-rp-sc">' + (nb ? 'Điểm ' : 'Niềm tin ') + Math.max(0, RP.score) + ' / ' + base + ' · <b class="bh-xp">+' + xp + ' XP</b></p></div>' +
      (txt ? '<div class="bh-box ' + (lv === 3 || (hl && lv === 2) ? 'ok' : 'bad') + '"><small>' + (hl ? 'Kế hoạch gặp lại' : 'Kết quả') + '</small>' + esc(txt) + '</div>' : '') + rpSkills() +
      '<p class="bh-sub">Xem lại từng lượt</p>' + RP.picks.map(function (k, i) {
        var good = k.o === k.best;
        return '<div class="bh-rev ' + (good ? 'ok' : k.o.pt >= 0 ? 'mid' : 'bad') + '"><small>Lượt ' + (i + 1) + (k.say ? ' · “' + esc(k.say) + '”' : '') + '</small>' +
          '<p><b>Bạn nói:</b> ' + esc(k.o.say) + ' <em>' + (k.o.pt > 0 ? '+' : '') + k.o.pt + '</em></p>' +
          (good ? '' : '<p class="best"><b>Nên nói:</b> ' + esc(k.best.say) + '</p><p class="why">' + srcT(k.best.why) + '</p>') + '</div>';
      }).join('') +
      '<div class="bh-resbtn"><button class="btn big" id="bh-again">' + ic('redo', 18) + ' Nhập vai lại</button><a class="btn big ghost" href="#/ban-hang/nhap-vai' + (nb ? '?n=' + encodeURIComponent(NB_G) : '') + '">' + (nb ? 'Tình huống nội bộ khác' : 'Bài nhập vai khác') + '</a><a class="btn big ghost" href="' + (nb ? '#/ban-hang/noi-bo' : '#/ban-hang') + '">' + (nb ? 'Về Công ty và nội bộ' : 'Về Bán hàng') + '</a></div>';
    var k = m.k;
    document.getElementById('bh-again').onclick = function () { rpPlay(k); };
    window.scrollTo(0, 0);
  }

  /* Điểm từng chặng: điểm đã chọn so với điểm tốt nhất của các lượt trong chặng. "Ôn lại" lấy căn cứ của câu tốt nhất trong chặng yếu nhất (từ dữ liệu). */
  function rpSkills() {
    var m = RP.m; if (!m.stg) return '';
    var S = STG.map(function () { return { got: 0, best: 0, n: 0 }; });
    RP.picks.forEach(function (k) { var i = stageOf(m.turns[k.n].lab); if (i < 0) return; S[i].got += k.o.pt; S[i].best += Math.max(0, k.best.pt); S[i].n++; });
    var R = S.map(function (x, i) { return { i: i, p: x.n && x.best ? Math.max(0, Math.round(100 * x.got / x.best)) : null }; }), D = R.filter(function (x) { return x.p !== null; });
    if (!D.length) return '';
    var hi = D.slice().sort(function (a, b) { return b.p - a.p; })[0], lo = D.slice().sort(function (a, b) { return a.p - b.p; })[0];
    var LP = RP.picks.filter(function (k) { return stageOf(m.turns[k.n].lab) === lo.i; }), miss = LP.filter(function (k) { return k.o !== k.best; })[0] || LP[0];
    var ref = miss ? (String(miss.best.why).match(/\(Căn cứ:\s*([^)]*)\)\s*$/) || [])[1] : '';
    return '<p class="bh-sub">Điểm từng chặng</p><div class="bh-skill" role="table">' + R.filter(function (x) { return m.stages.indexOf(x.i) >= 0; }).map(function (x) {
      var nm = STG[x.i][0];
      return '<div class="r" role="row"><span class="n" role="cell">' + esc(nm) + '</span>' + (x.p === null ? '<span class="t" role="cell"></span><span class="v na" role="cell">Chưa tới</span>' :
        '<span class="t" role="cell"><b style="width:' + Math.max(x.p, 2) + '%"></b></span><span class="v" role="cell">' + x.p + '%</span>') + '</div>';
    }).join('') + '</div>' +
      (D.length > 1 && hi.p !== lo.p ? '<div class="bh-skill-note"><span>' + ic('check', 16) + ' Mạnh nhất: <b>' + esc(STG[hi.i][0]) + '</b></span><span>' + ic('redo', 16) + ' Cần luyện: <b>' + esc(STG[lo.i][0]) + '</b>' + (ref ? '<small>Ôn lại: ' + esc(ref) + '</small>' : '') + '</span></div>' : '');
  }

  /* ---------- Thầu tương tác: hành trình gói thầu, đọc mã muasamcong, xác định nhóm thầu ----------
     Nội dung hành trình và mã số tải từ sheet NoiBo (nhóm "Thầu · Hành trình gói thầu", "Thầu · Đọc mã muasamcong").
     Công cụ nhóm thầu tính theo bảng phân nhóm của Thông tư 14/2020/TT-BYT, Điều 4 (văn bản pháp luật công khai). */
  var TH_J = /^Thầu · Hành trình/, TH_M = /^Thầu · Đọc mã/;
  var PH_COL = { 'Trước khi có gói thầu': '#23956A', 'Trên muasamcong': '#C2410C', 'Sau kết quả': '#6A55CF' };
  function buls(v) { var L = String(v || '').split(' | ').filter(function (x) { return x.trim(); }); return L.length > 1 ? '<ul class="th-ul">' + L.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(L[0] || '') + '</p>'; }
  function jStages(r) {
    return rowsOf(r, TH_J).map(function (x) { var o = { t: x.t, c: x.c }; parse(x.c).forEach(function (f) { if (f.k) o[f.k] = f.v; }); return o; })
      .filter(function (o) { return o['Số']; }).sort(function (a, b) { return (+a['Số']) - (+b['Số']); });
  }
  function mRows(r) { return rowsOf(r, TH_M).map(function (x) { var o = { t: x.t }; parse(x.c).forEach(function (f) { if (f.k) o[f.k] = f.v; }); return o; }); }
  /* Một câu trắc nghiệm nhỏ: q = {q, ok, bad[], why}. Trả HTML; bindMini gắn sự kiện */
  function miniQ(q, id) {
    var opts = shuffle([q.ok].concat(q.bad));
    return '<div class="th-q" id="' + id + '"><b>' + esc(q.q) + '</b><div class="th-opts">' + opts.map(function (o) {
      return '<button type="button" data-ok="' + (o === q.ok ? 1 : 0) + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<div class="th-why" hidden>' + esc(q.why || '') + '</div></div>';
  }
  function bindMini(root, onAns) {
    Array.prototype.forEach.call(root.querySelectorAll('.th-q'), function (Q) {
      Array.prototype.forEach.call(Q.querySelectorAll('.th-opts button'), function (b) {
        b.onclick = function () {
          if (Q.classList.contains('done')) return;
          var ok = b.getAttribute('data-ok') === '1';
          Q.classList.add('done'); b.classList.add(ok ? 'ok' : 'no');
          Array.prototype.forEach.call(Q.querySelectorAll('.th-opts button[data-ok="1"]'), function (x) { x.classList.add('ok'); });
          var w = Q.querySelector('.th-why'); w.hidden = false; w.insertAdjacentHTML('afterbegin', '<em>' + (ok ? 'Đúng. ' : 'Chưa đúng. ') + '</em>');
          fx(ok ? 'ok' : 'bad'); if (onAns) onAns(ok, Q);
        };
      });
    });
  }
  function qOf(o) { var bad = String(o['Sai'] || '').split(' | ').filter(Boolean); return o['Hỏi'] && o['Đúng'] && bad.length ? { q: o['Hỏi'], ok: o['Đúng'], bad: bad, why: o['Giải thích'] || '' } : null; }

  /* --- 1. Hành trình gói thầu: thanh chặng chạm được, thẻ chi tiết, xếp thứ tự --- */
  function journeyPage() {
    var cur = Math.max(0, (+qp('s') || 1) - 1);
    intPage('Hành trình gói thầu', '#/ban-hang/thau', function (r) {
      var S = jStages(r);
      if (!S.length) return EMPTY;
      cur = Math.min(cur, S.length - 1);
      return '<p class="lead">Một gói thầu đi từ khoa đề xuất nhu cầu đến khi thầu lại. Chạm từng chặng: bệnh viện làm gì, ai quyết, trên muasamcong thấy gì, sale làm gì.</p>' +
        HINT('Chạm số trên thanh để chuyển chặng') +
        '<div class="th-legend">' + Object.keys(PH_COL).map(function (k) { return '<span style="--c:' + PH_COL[k] + '">' + esc(k) + '</span>'; }).join('') + '</div>' +
        '<div class="th-road" role="tablist">' + S.map(function (s, i) {
          return '<button type="button" role="tab" data-i="' + i + '" style="--c:' + (PH_COL[s['Giai đoạn']] || '#2C4A5E') + '"' + (i === cur ? ' class="on" aria-selected="true"' : '') + '><b>' + esc(s['Số']) + '</b><span>' + esc(s['Ngắn'] || s.t) + '</span></button>';
        }).join('') + '</div><div id="th-stage"></div>' +
        '<div class="th-order"><h3>' + ic('flow', 18) + ' Kiểm tra: xếp đúng thứ tự</h3><p>Chạm các chặng theo đúng thứ tự từ 1 đến ' + S.length + '.</p><div id="th-ord"></div></div>';
    }, function (r) {
      var S = jStages(r); if (!S.length) return;
      function show(i) {
        cur = i;
        Array.prototype.forEach.call(app.querySelectorAll('.th-road button'), function (b) { var on = +b.getAttribute('data-i') === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on && b.scrollIntoView) b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
        var s = S[i], col = PH_COL[s['Giai đoạn']] || '#2C4A5E', q = qOf(s);
        var box = function (k, lab, cls) { return s[k] ? '<div class="th-box ' + (cls || '') + '"><small>' + esc(lab) + '</small>' + buls(s[k]) + '</div>' : ''; };
        document.getElementById('th-stage').innerHTML = '<article class="th-card" style="--c:' + col + '">' +
          '<header><i>' + esc(s['Số']) + '</i><div><small>' + esc(s['Giai đoạn'] || '') + (s['Tender Map'] ? ' · Tender Map: ' + esc(s['Tender Map']) : '') + '</small><h2>' + esc(s.t) + '</h2></div></header>' +
          box('Bệnh viện làm', 'Bệnh viện làm gì') + '<div class="th-two">' + box('Ai quyết', 'Ai quyết') + box('Thời gian', 'Mất bao lâu') + '</div>' +
          box('Trên muasamcong', 'Trên muasamcong thấy gì', 'msc') + box('Câu hỏi cơ hội', 'Sale cần trả lời', 'ask') +
          box('Sale làm', 'Sale làm gì', 'do') + box('Không làm', 'Đừng làm', 'dont') + box('Lưu ý', 'Lưu ý', 'note') +
          (q ? miniQ(q, 'th-q1') : '') + (s['Căn cứ'] ? '<p class="th-src">Căn cứ: ' + esc(s['Căn cứ']) + '</p>' : '') +
          '<nav class="th-nav">' + (i > 0 ? '<button type="button" data-go="' + (i - 1) + '">‹ Chặng ' + esc(S[i - 1]['Số']) + '</button>' : '<span></span>') +
          (i < S.length - 1 ? '<button type="button" class="next" data-go="' + (i + 1) + '">Chặng ' + esc(S[i + 1]['Số']) + ' ›</button>' : '<button type="button" class="next" data-go="0">Về chặng 1 ↺</button>') + '</nav></article>';
        Array.prototype.forEach.call(app.querySelectorAll('.th-nav button'), function (b) { b.onclick = function () { show(+b.getAttribute('data-go')); fx('tap'); var el = document.getElementById('th-stage'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }; });
        bindMini(document.getElementById('th-stage'));
        history.replaceState(null, '', '#/ban-hang/thau/hanh-trinh?s=' + (i + 1));
      }
      Array.prototype.forEach.call(app.querySelectorAll('.th-road button'), function (b) { b.onclick = function () { show(+b.getAttribute('data-i')); fx('tap'); }; });
      show(cur);
      /* Xếp thứ tự: chạm lần lượt; sai thì rung, đúng thì gắn số */
      function order() {
        var want = 0, miss = 0, el = document.getElementById('th-ord');
        el.innerHTML = '<div class="th-chips">' + shuffle(S.map(function (s, i) { return i; })).map(function (i) {
          return '<button type="button" data-i="' + i + '">' + esc(S[i]['Ngắn'] || S[i].t) + '</button>'; }).join('') + '</div><p class="th-ordmsg" aria-live="polite"></p>';
        Array.prototype.forEach.call(el.querySelectorAll('.th-chips button'), function (b) {
          b.onclick = function () {
            if (b.disabled) return;
            var i = +b.getAttribute('data-i'), msg = el.querySelector('.th-ordmsg');
            if (i === want) { b.disabled = true; b.insertAdjacentHTML('afterbegin', '<i>' + S[i]['Số'] + '</i>'); want++; fx('tap'); msg.textContent = want < S.length ? 'Đúng. Tiếp theo là chặng ' + (want + 1) + '?' : ''; }
            else { miss++; b.classList.add('shake'); setTimeout(function () { b.classList.remove('shake'); }, 400); fx('bad'); msg.textContent = 'Chưa đúng: chặng ' + (want + 1) + ' là "' + (S[want]['Ngắn'] || S[want].t) + '"? Thử lại.'; }
            if (want === S.length) { msg.innerHTML = '<b>' + (miss ? 'Xong, sai ' + miss + ' lần.' : 'Hoàn hảo, không sai lần nào.') + '</b> <button type="button" class="th-again">Làm lại</button>'; fx('ok'); msg.querySelector('.th-again').onclick = order; }
          };
        });
      }
      order();
    });
  }

  /* --- 2. Đọc mã muasamcong: thẻ lật + luyện 10 câu --- */
  function codePage() {
    intPage('Đọc mã muasamcong', '#/ban-hang/thau', function (r) {
      var M = mRows(r), cards = M.filter(function (o) { return o['Mã']; });
      if (!M.length) return EMPTY;
      return '<p class="lead">Nhìn mã là biết gói đang ở bước nào. Chạm từng thẻ để lật, rồi luyện đọc mã.</p>' + HINT('Chạm thẻ để xem nghĩa') +
        '<div class="th-codes">' + cards.map(function (o) {
          return '<button type="button" class="th-code"><b>' + esc(o['Mã']) + '</b><span>' + esc(o.t) + '</span><div class="th-back">' +
            (o['Nghĩa'] ? '<p>' + esc(o['Nghĩa']) + '</p>' : '') + (o['Ví dụ'] ? '<p><small>Ví dụ</small>' + esc(o['Ví dụ']) + '</p>' : '') +
            (o['Bước'] ? '<p><small>Ở bước</small>' + esc(o['Bước']) + '</p>' : '') + (o['Sale dùng để'] ? '<p><small>Sale dùng để</small>' + esc(o['Sale dùng để']) + '</p>' : '') + '</div></button>';
        }).join('') + '</div><div class="th-drill"><h3>' + ic('bolt', 18) + ' Luyện đọc mã</h3><div id="th-drill"></div></div>' +
        (M[0] && M.filter(function (o) { return o['Căn cứ']; })[0] ? '<p class="th-src">Căn cứ: ' + esc(M.filter(function (o) { return o['Căn cứ']; })[0]['Căn cứ']) + '</p>' : '');
    }, function (r) {
      Array.prototype.forEach.call(app.querySelectorAll('.th-code'), function (b) { b.onclick = function () { b.classList.toggle('open'); fx('tap'); }; });
      var Q = mRows(r).map(qOf).filter(Boolean);
      function run() {
        var L = shuffle(Q.slice()).slice(0, 10), k = 0, ok = 0, el = document.getElementById('th-drill');
        if (!L.length) { el.innerHTML = EMPTY; return; }
        function step() {
          if (k >= L.length) {
            el.innerHTML = '<div class="th-score"><b>' + ok + '/' + L.length + '</b><span>' + (ok === L.length ? 'Đọc mã thành thạo.' : ok >= L.length * 0.7 ? 'Khá. Lật lại thẻ những mã còn nhầm.' : 'Lật lại các thẻ phía trên rồi làm lại.') + '</span><button type="button">Làm lại</button></div>';
            el.querySelector('button').onclick = run; fx(ok === L.length ? 'ok' : 'tap'); return;
          }
          el.innerHTML = '<div class="th-prog"><i style="width:' + Math.round(k / L.length * 100) + '%"></i></div><small class="th-cnt">Câu ' + (k + 1) + '/' + L.length + '</small>' + miniQ(L[k], 'th-dq') + '<button type="button" class="th-next" hidden>Câu tiếp ›</button>';
          bindMini(el, function (good) { if (good) ok++; var n = el.querySelector('.th-next'); n.hidden = false; n.onclick = function () { k++; step(); }; });
        }
        step();
      }
      run();
    });
  }

  /* --- 3. Xác định nhóm thầu (TT 14/2020/TT-BYT, Điều 4) --- */
  var TC_LIST = 'Áo, Ba Lan, Bồ Đào Nha, Bulgaria, Croatia, Estonia, Hungary, Hy Lạp, Ireland, Latvia, Đức, Litva, Malta, Phần Lan, Pháp, Romania, Séc, Síp, Slovakia, Slovenia, Tây Ban Nha, Ý, Luxembourg, Thụy Sỹ, Anh, Bỉ, Đan Mạch, Hà Lan, Thụy Điển (29 nước châu Âu); Hoa Kỳ; Nhật Bản; Úc; Canada';
  var NC = [['tc', 'Nước tham chiếu', '33 nước: châu Âu (29), Mỹ, Nhật Bản, Úc, Canada'], ['vn', 'Việt Nam', ''], ['kh', 'Nước khác', 'Không thuộc 2 nhóm trên']];
  var FS = [['2', 'Từ 2 FSC', ''], ['1', '1 FSC', ''], ['0', 'Không có FSC', '']];
  function groupOf(nc, fs, slh) {
    if (fs === '2') return nc === 'kh' ? 2 : 1;
    if (fs === '1') return nc === 'kh' ? 4 : 3;
    return nc === 'vn' && slh ? 5 : 6;
  }
  function groupWhy(g) {
    return ['', 'Có từ 2 FSC, sản xuất tại nước tham chiếu hoặc Việt Nam.', 'Có từ 2 FSC, sản xuất tại nước khác.', 'Có 1 FSC, sản xuất tại nước tham chiếu hoặc Việt Nam.',
      'Có 1 FSC, sản xuất tại nước khác.', 'Sản xuất tại Việt Nam, có số lưu hành tại Việt Nam.', 'Không thuộc 5 nhóm trên.'][g];
  }
  function groupPageTool() {
    intPage('Xác định nhóm thầu', '#/ban-hang/thau', function () {
      var pick = function (name, L) { return '<div class="th-pick" data-n="' + name + '">' + L.map(function (o) { return '<button type="button" data-v="' + o[0] + '"><b>' + esc(o[1]) + '</b>' + (o[2] ? '<span>' + esc(o[2]) + '</span>' : '') + '</button>'; }).join('') + '</div>'; };
      return '<p class="lead">Hồ sơ mời thầu thiết bị y tế chia hàng thành 6 nhóm. Chọn nước sản xuất và số giấy chứng nhận lưu hành tự do (FSC) để biết hàng thuộc nhóm nào và được dự vào nhóm nào.</p>' +
        '<div class="th-tool"><h3>1 · Nước sản xuất</h3>' + pick('nc', NC) +
        '<details class="th-tc"><summary>Xem 33 nước tham chiếu</summary><p>' + esc(TC_LIST) + '</p></details>' +
        '<h3>2 · Số FSC do nước tham chiếu cấp</h3>' + pick('fs', FS) +
        '<div id="th-slh" hidden><h3>3 · Có số lưu hành tại Việt Nam?</h3>' + pick('slh', [['1', 'Có', ''], ['0', 'Chưa có', '']]) + '</div>' +
        '<div id="th-res" aria-live="polite"></div></div>' +
        '<div class="th-box note"><small>Trước khi nói với khách</small><ul class="th-ul"><li>Bảng theo Thông tư 14/2020/TT-BYT, Điều 4. Thông tư này căn cứ Luật Đấu thầu 43/2013; luật hiện hành là Luật Đấu thầu 22/2023. Hỏi RA hoặc Product Team xác nhận cách phân nhóm còn áp dụng.</li>' +
        '<li>Nhóm của từng mã hàng MANI phụ thuộc giấy tờ của chính mã đó. Hỏi RA, không tự đoán.</li><li>Nước sản xuất xác định theo một trong các giấy tờ: giấy phép nhập khẩu; số lưu hành; hoặc FSC kèm chứng nhận ISO 13485.</li></ul></div>' +
        '<details class="bh-grp"><summary><b>Bảng 6 nhóm và nhóm được dự</b></summary><div class="ls-wrap"><table class="th-tbl"><thead><tr><th>Nhóm</th><th>Giấy tờ</th><th>Nước sản xuất</th><th>Được dự vào</th></tr></thead><tbody>' +
        [[1, '2 FSC', 'Tham chiếu / Việt Nam'], [2, '2 FSC', 'Nước khác'], [3, '1 FSC', 'Tham chiếu / Việt Nam'], [4, '1 FSC', 'Nước khác'], [5, 'Số lưu hành tại VN', 'Việt Nam'], [6, 'Không thuộc 5 nhóm trên', '']].map(function (x) {
          return '<tr><td><b>' + x[0] + '</b></td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td><td>' + (x[0] === 6 ? '6' : x[0] + ' đến 6') + '</td></tr>'; }).join('') +
        '</tbody></table></div></details>' +
        '<div class="th-drill"><h3>' + ic('bolt', 18) + ' Luyện nhanh 6 câu</h3><div id="th-gq"></div></div>';
    }, function () {
      var st = {};
      function res() {
        var el = document.getElementById('th-res'), need = st.nc === 'vn' && st.fs === '0';
        document.getElementById('th-slh').hidden = !need;
        if (!st.nc || !st.fs || (need && st.slh === undefined)) { el.innerHTML = ''; return; }
        var g = groupOf(st.nc, st.fs, st.slh === '1'), ok = [];
        for (var i = g; i <= 6; i++) ok.push(i);
        el.innerHTML = '<div class="th-result"><b>Nhóm ' + g + '</b><span>' + esc(groupWhy(g)) + '</span><div class="th-into"><small>Được dự thầu vào nhóm</small>' +
          [1, 2, 3, 4, 5, 6].map(function (n) { return '<i' + (ok.indexOf(n) >= 0 ? ' class="on"' : '') + '>' + n + '</i>'; }).join('') + '</div>' +
          '<p>Hàng nhóm ' + g + ' dự được vào nhóm ' + (g === 6 ? '6' : g + ' đến 6') + '; không dự được vào nhóm có số nhỏ hơn.</p></div>';
        fx('ok');
      }
      Array.prototype.forEach.call(app.querySelectorAll('.th-pick'), function (P) {
        Array.prototype.forEach.call(P.querySelectorAll('button'), function (b) {
          b.onclick = function () { Array.prototype.forEach.call(P.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); st[P.getAttribute('data-n')] = b.getAttribute('data-v'); fx('tap'); res(); };
        });
      });
      /* Câu luyện sinh từ bảng: nước + FSC → nhóm; và nhóm → có dự được vào nhóm X không */
      function gq() {
        var el = document.getElementById('th-gq'), k = 0, ok = 0, L = [];
        var NN = { tc: ['Nhật Bản', 'Đức', 'Mỹ', 'Pháp', 'Thụy Sỹ', 'Canada'], vn: ['Việt Nam'], kh: ['Trung Quốc', 'Ấn Độ', 'Hàn Quốc', 'Malaysia', 'Thái Lan'] };
        for (var i = 0; i < 4; i++) {
          var nc = ['tc', 'vn', 'kh', 'tc'][i], fs = shuffle(['2', '1', '0'])[0], g = groupOf(nc, fs, true), land = shuffle(NN[nc].slice())[0];
          var bad = shuffle([1, 2, 3, 4, 5, 6].filter(function (n) { return n !== g; })).slice(0, 3);
          L.push({ q: 'Hàng sản xuất tại ' + land + ', ' + (fs === '0' ? 'không có FSC' + (nc === 'vn' ? ', có số lưu hành tại Việt Nam' : '') : fs === '2' ? 'có 2 FSC' : 'có 1 FSC') + '. Thuộc nhóm mấy?',
            ok: 'Nhóm ' + g, bad: bad.map(function (n) { return 'Nhóm ' + n; }), why: groupWhy(g) + (nc === 'tc' ? ' ' + land + ' là nước tham chiếu.' : nc === 'kh' ? ' ' + land + ' không thuộc 33 nước tham chiếu.' : '') });
        }
        for (var j = 0; j < 2; j++) {
          var a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
          L.push({ q: 'Hàng nhóm ' + a + ' có được dự vào phần dành cho nhóm ' + b + ' không?', ok: a <= b ? 'Được' : 'Không được', bad: [a <= b ? 'Không được' : 'Được', 'Chỉ khi giá thấp nhất'],
            why: 'Hàng nhóm ' + a + ' dự được vào nhóm ' + (a === 6 ? '6' : a + ' đến 6') + '.' });
        }
        function step() {
          if (k >= L.length) { el.innerHTML = '<div class="th-score"><b>' + ok + '/' + L.length + '</b><span>' + (ok === L.length ? 'Nắm chắc bảng nhóm.' : 'Xem lại bảng 6 nhóm phía trên rồi làm lại.') + '</span><button type="button">Làm lại</button></div>'; el.querySelector('button').onclick = gq; return; }
          el.innerHTML = '<div class="th-prog"><i style="width:' + Math.round(k / L.length * 100) + '%"></i></div><small class="th-cnt">Câu ' + (k + 1) + '/' + L.length + '</small>' + miniQ(L[k], 'th-gqq') + '<button type="button" class="th-next" hidden>Câu tiếp ›</button>';
          bindMini(el, function (good) { if (good) ok++; var n = el.querySelector('.th-next'); n.hidden = false; n.onclick = function () { k++; step(); }; });
        }
        step();
      }
      gq();
    });
  }

  /* ---------- Sơ đồ tổ chức: dựng lại từ thẻ NoiBo (nhóm "Sơ đồ tổ chức"), không dùng ảnh chụp ---------- */
  var ORG_G = /Sơ đồ tổ chức/, ORG_ASK = /^Sơ đồ · Hỏi ai/, OG = null;
  var KCOL = ['#1F3864', '#2F78B7', '#23956A', '#8A6BD1', '#D9822B', '#0E9AA7'];
  function orgPeople(r) {
    return r.rows.filter(function (x) { return ORG_G.test(x.g || '') && field(x.c, 'Khối'); }).map(function (x) {
      return { n: x.t, c: x.c, khoi: field(x.c, 'Khối'), bp: field(x.c, 'Bộ phận'), cd: field(x.c, 'Chức danh'), id: hid('o|' + x.t) };
    });
  }
  function orgAsk(r) {
    return r.rows.filter(function (x) { return ORG_ASK.test(x.g || ''); }).map(function (x) {
      return { t: x.t, who: field(x.c, 'Người').split(/\s*;\s*/).filter(Boolean), vs: field(x.c, 'Vì sao'), can: field(x.c, 'Căn cứ') };
    });
  }
  function ini(n) { var w = String(n).trim().split(/\s+/); return w.length < 2 ? w[0].slice(0, 2).toUpperCase() : (w[0].charAt(0) + w[w.length - 1].charAt(0)).toUpperCase(); }
  function ogNode(p, big) {
    var vac = /^Vị trí trống/.test(p.n);
    return '<button type="button" class="og-p' + (big ? ' big' : '') + (vac ? ' vac' : '') + '" data-id="' + p.id + '"><i>' + (vac ? '?' : esc(ini(p.n))) + '</i><span><b>' + esc(p.n) + '</b><small>' + esc(p.cd) + '</small></span></button>';
  }
  function ogSheet(p) {
    var F = parse(p.c), get = function (k) { var f = F.filter(function (x) { return x.k === k; })[0]; return f ? f.v : ''; };
    var row = function (k, v) { return v ? '<div class="og-f"><small>' + esc(k) + '</small>' + v + '</div>' : ''; };
    var mail = get('Liên hệ'), asks = (OG ? OG.ask : []).filter(function (a) { return a.who.indexOf(p.n) >= 0; });
    var sl = get('Sale liên hệ khi').split(/\s*;\s*/).filter(Boolean);
    return '<div class="og-sh-h" style="--c:' + p.col + '"><i>' + esc(ini(p.n)) + '</i><span><b>' + esc(p.n) + '</b><small>' + esc(p.cd) + '</small><em>' + esc(p.khoi + (p.bp && p.bp !== 'Trưởng khối' ? ' · ' + p.bp : '')) + '</em></span>' +
      '<button type="button" class="og-x" aria-label="Đóng">' + ic('x', 18) + '</button></div><div class="og-sh-b">' +
      row('Báo cáo cho', esc(get('Báo cáo cho'))) + row('Phụ trách', esc(cap(get('Phụ trách')))) +
      (sl.length ? row('Sale liên hệ khi', '<ul>' + sl.map(function (s) { return '<li>' + esc(cap(s)) + '</li>'; }).join('') + '</ul>') : '') +
      (asks.length ? row('Việc nên hỏi người này', '<ul>' + asks.map(function (a) { return '<li>' + esc(a.t) + '</li>'; }).join('') + '</ul>') : '') +
      row('Ví dụ', esc(cap(get('Ví dụ')))) +
      row('Liên hệ', /@/.test(mail) ? '<a href="mailto:' + esc(mail) + '">' + esc(mail) + '</a>' : esc(mail)) +
      row('Lưu ý', esc(cap(get('Lưu ý')))) + (get('Căn cứ') ? '<p class="og-can">Căn cứ: ' + esc(get('Căn cứ')) + '</p>' : '') + '</div>';
  }
  function orgPage() {
    intPage('Sơ đồ tổ chức', '#/ban-hang/noi-bo', function (r) {
      var P = orgPeople(r), A = orgAsk(r);
      if (!P.length) return EMPTY;
      var K = [], by = {};
      P.forEach(function (p) { if (!by[p.khoi]) { by[p.khoi] = []; K.push(p.khoi); } by[p.khoi].push(p); });
      K.forEach(function (k, i) { by[k].forEach(function (p) { p.col = KCOL[i % KCOL.length]; }); });
      OG = { P: P, ask: A };
      var top = by[K[0]], rest = K.slice(1), real = P.filter(function (p) { return !/^Vị trí trống/.test(p.n); }).length;
      var chart = '<div class="og"><div class="og-top" style="--c:' + KCOL[0] + '"><small>' + esc(K[0]) + '</small>' + top.map(function (p) { return ogNode(p, 1); }).join('') + '</div><div class="og-stem"></div>' +
        rest.map(function (k) {
          var L = by[k], hod = L.filter(function (p) { return p.bp === 'Trưởng khối'; }), T = [], tm = {};
          L.forEach(function (p) { if (p.bp === 'Trưởng khối') return; p.bp.split(/\s*\+\s*/).forEach(function (t) { if (!tm[t]) { tm[t] = []; T.push(t); } tm[t].push(p); }); });
          return '<details class="og-k" style="--c:' + L[0].col + '" open><summary><b>' + esc(k) + '</b><em>' + L.filter(function (p) { return !/^Vị trí trống/.test(p.n); }).length + ' người</em></summary>' +
            hod.map(function (p) { return ogNode(p, 1); }).join('') +
            '<div class="og-ts">' + T.map(function (t) { return '<div class="og-t"><h4>' + esc(t) + '</h4>' + tm[t].map(function (p) { return ogNode(p); }).join('') + '</div>'; }).join('') + '</div></details>';
        }).join('') + '</div>';
      var ask = A.length ? '<h3 class="og-h">Cần gì, hỏi ai</h3><div class="og-ask">' + A.map(function (a, i) {
        return '<details><summary>' + esc(a.t) + '</summary><div class="og-aw">' + a.who.map(function (w) {
          var p = P.filter(function (x) { return x.n === w; })[0]; return p ? ogNode(p) : '<b>' + esc(w) + '</b>'; }).join('') +
          '<p>' + esc(a.vs) + '</p><p class="og-can">Căn cứ: ' + esc(a.can) + '</p></div></details>'; }).join('') + '</div>' : '';
      var pool = P.filter(function (p) { return !/^Vị trí trống/.test(p.n) && !/Thái Lan/.test(p.khoi); }).map(function (p) { return p.n; });
      var Q = shuffle(A.slice()).slice(0, 8).map(function (a) {
        var bad = shuffle(pool.filter(function (n) { return a.who.indexOf(n) < 0; })).slice(0, 3);
        return { q: a.t, ok: a.who[0], bad: bad, why: a.vs };
      });
      var quiz = Q.length ? '<h3 class="og-h">Luyện nhanh: việc này hỏi ai?</h3><p class="og-sc" id="og-sc">Đúng 0 / ' + Q.length + '</p>' + Q.map(function (q, i) { return miniQ(q, 'ogq' + i); }).join('') +
        '<div class="quick"><button class="btn ghost" id="og-again">' + ic('redo', 16) + ' Đổi câu hỏi</button></div>' : '';
      return '<p class="lead">Sơ đồ bản 2026.12.21, dựng lại cho dễ đọc: ' + real + ' người, ' + rest.length + ' khối. Chạm vào một người để xem họ phụ trách gì và khi nào sale cần liên hệ. Không chụp màn hình, không chuyển ra ngoài.</p>' +
        chart + ask + quiz + '<div class="og-sheet" id="og-sheet" hidden><div class="og-bg"></div><div class="og-card" role="dialog"></div></div>';
    }, function () {
      var sh = document.getElementById('og-sheet'); if (!sh) return;
      var open = function (id) { var p = OG.P.filter(function (x) { return x.id === id; })[0]; if (!p) return; sh.querySelector('.og-card').innerHTML = ogSheet(p); sh.hidden = false; sh.querySelector('.og-x').onclick = close; };
      var close = function () { sh.hidden = true; };
      sh.querySelector('.og-bg').onclick = close;
      Array.prototype.forEach.call(document.querySelectorAll('.og-p'), function (b) { b.onclick = function () { open(b.getAttribute('data-id')); }; });
      var n = 0, sc = document.getElementById('og-sc');
      bindMini(app, function (ok) { if (ok) n++; if (sc) sc.textContent = 'Đúng ' + n + ' / ' + document.querySelectorAll('.th-q').length; });
      var ag = document.getElementById('og-again'); if (ag) ag.onclick = function () { orgPage(); };
    });
  }

  function route(h) {
    closeSheet(); ROAD = null; intTried = '';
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
    if (path[0] === 'luyen') return practice('mix', +qp('b') || 0, !!qp('sp'));
    if (path[0] === 'san-pham') return prodPage();
    if (path[0] === 'nhap-vai' && path[1]) return rpPlay(+path[1]);
    if (path[0] === 'nhap-vai') return rpList();
    if (path[0] === 'on-sai') return practice('wrong', 0);
    if (path[0] === 'the-nho') return flashcards(+qp('b') || 0, !!qp('sp'));
    if (path[0] === 'noi-bo' && path[1] === 'so-do') return orgPage();
    if (path[0] === 'noi-bo') return internalPage();
    if (path[0] === 'thau' && path[1] === 'hanh-trinh') return journeyPage();
    if (path[0] === 'thau' && path[1] === 'ma-so') return codePage();
    if (path[0] === 'thau' && path[1] === 'nhom') return groupPageTool();
    if (path[0] === 'thau') return tenderPage();
    home();
  }
  /* ---------- Ô tìm nhanh: nội dung Bán hàng công khai, thêm nội bộ khi có quyền (r = dữ liệu NoiBo đã tải) ---------- */
  function corpus(r) {
    var out = [], GN = {};
    (D.FAQ_GROUPS || []).forEach(function (g) { GN[g[0]] = g[1]; });
    FAQ.forEach(function (f) { out.push({ sec: 'bh', tag: 'Bác sĩ hỏi gì · ' + (GN[f.g] || ''), title: f.q, body: [f.a, f.code || '', f.tip ? 'Lưu ý: ' + f.tip : ''].filter(Boolean).join('\n'), href: '#/ban-hang/bac-si-hoi' }); });
    MSG.forEach(function (m) {
      out.push({ sec: 'bh', tag: 'Thông điệp 30 giây', title: m.name + ': ' + m.line, href: '#/ban-hang/thong-diep',
        body: ['Nói với: ' + m.who, 'Thông điệp: ' + m.say, 'Bằng chứng: ' + m.proof.join('; '), 'Câu hỏi mở: ' + m.ask, m.note ? 'Lưu ý: ' + m.note : ''].filter(Boolean).join('\n') });
    });
    CASES.forEach(function (c) { out.push({ sec: 'bh', tag: 'Bán theo ca mổ', title: c[0], body: 'Sản phẩm dùng: ' + COLS.filter(function (x, i) { return c[2][i]; }).join(', '), more: c[1], href: '#/ban-hang/ca-mo' }); });
    if (!r || !r.ok) return out;
    function add(sec, tag, x, href) { out.push({ sec: sec, tag: tag, title: x.t, body: x.c, href: href, int: 1 }); }
    groupsOf(noiboRows(r)).forEach(function (G, k) { G.rows.forEach(function (x) { add('nb', 'Nội bộ · ' + strip(G.name), x, '#/ban-hang/noi-bo?g=' + k); }); });
    groupsOf(tenderRows(r)).forEach(function (G, k) { G.rows.forEach(function (x) { add('nb', 'Thầu · ' + strip(G.name), x, '#/ban-hang/thau?g=' + k); }); });
    sits(r).forEach(function (x) { add('bh', 'Tình huống' + (x.n ? ' · Bước ' + x.n : ''), x, '#/ban-hang/tinh-huong/' + x.i); });
    function stepHref(x, add2) { var n = stepNum(x.g); return n ? '#/ban-hang/buoc/' + n + (add2 || '') : '#/ban-hang/quy-trinh'; }
    rowsOf(r, /^Quy trình 7 bước/).forEach(function (x) { add('bh', 'Quy trình 7 bước', x, stepHref(x)); });
    rowsOf(r, /^Cơ hội/).forEach(function (x) { add('bh', 'Cơ hội cần nhận ra', x, stepHref(x, '?x=co')); });
    rowsOf(r, /^Kỹ năng/).forEach(function (x) { var s = String(x.g).replace(/^Kỹ năng\s*·?\s*/, ''); add('bh', 'Kỹ năng' + (s ? ' · ' + s : ''), x, '#/ban-hang/ky-nang'); });
    rowsOf(r, /^Nhóm ra quyết định/).forEach(function (x) { add('bh', 'Nhóm ra quyết định', x, '#/ban-hang/nguoi'); });
    rowsOf(r, /^Hướng bán/).forEach(function (x) { add('bh', 'Hướng bán', x, '#/ban-hang/huong'); });
    rowsOf(r, /^Luyện tập/).forEach(function (x) { add('bh', 'Câu luyện', x, '#/ban-hang/luyen'); });
    rowsOf(r, /^Nói như thật/).forEach(function (x) { add('bh', 'Nói như thật', x, '#/ban-hang/bac-si-hoi'); });
    roleplays(r).forEach(function (m) {
      if (!m.order.length) return;
      var more = [];
      Object.keys(m.turns).forEach(function (n) { var t = m.turns[n]; more.push(t.nar, t.say); t.opts.forEach(function (o) { more.push(o.say, o.doc); }); });
      var nb = m.grp === NB_G;
      out.push({ sec: nb ? 'nb' : 'bh', tag: nb ? 'Nhập vai nội bộ' : 'Nhập vai buổi gặp', title: m.name, href: '#/ban-hang/nhap-vai/' + m.k, int: 1, play: 1,
        body: [['Người gặp', m.ctx['Người gặp']], ['Bạn đã biết', m.ctx['Bạn đã biết']], ['Mục tiêu', m.ctx['Mục tiêu']], ['Số lượt', m.order.length]]
          .filter(function (p) { return p[1]; }).map(function (p) { return p[0] + ': ' + p[1]; }).join('\n'),
        more: more.filter(Boolean).join('\n') });
    });
    r.rows.forEach(function (x) {
      var h = /^Học · ([\w-]+) · (.+)$/.exec(x.g || ''), o = /^Ôn · ([\w-]+) · (.+)$/.exec(x.g || '');
      if (h) add('hoc', 'Bài học · ' + h[2], x, '#/ly-thuyet/' + h[1]);
      else if (o) add('hoc', 'Ôn vùng · ' + o[2], x, '#/vung/' + o[1]);
    });
    return out;
  }
  window.BanHang = { route: route, corpus: corpus, dd: ddPage };
})();
