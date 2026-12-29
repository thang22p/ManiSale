/* Tab Giao tiếp: luyện phản xạ, hội thoại nhập vai, kho câu, quy tắc. Dữ liệu ở giao-tiep-data.js. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var D = window.GT_DATA || { QUICK: [], DIALOG: [], BANK: [], GROUPS: [], CRIT: {}, RULES: {} };
  var KEY = 'gt1';
  var st = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  st.q = st.q || {}; st.d = st.d || {}; if (st.timer == null) st.timer = true;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function render(h) { app.innerHTML = h; window.scrollTo(0, 0); }
  function head(href, title) { return '<div class="pg-head"><a class="icon-btn" href="' + href + '" aria-label="Quay lại">‹</a><h1 class="pg-title">' + esc(title) + '</h1></div>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var G = {}; D.GROUPS.forEach(function (g) { G[g.id] = g; });
  var DL = {}; D.DIALOG.forEach(function (d) { DL[d.id] = d; });
  var PTS = { best: 2, ok: 1, bad: 0 };
  var LAB = { best: 'Tốt nhất', ok: 'Tạm được', bad: 'Nên tránh' };
  var timer = null;
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  /* ---------- Trang chính ---------- */
  function home() {
    var qDone = D.QUICK.filter(function (q) { return st.q[q.id] != null; }).length;
    var qBest = D.QUICK.filter(function (q) { return st.q[q.id] === 2; }).length;
    var dDone = D.DIALOG.filter(function (d) { return st.d[d.id] != null; }).length;
    var html = '<div class="gt-hero"><div class="gt-hero-t">Giao tiếp</div><p>Luyện phản xạ nhanh, đọc cảm xúc, hài hước đúng lúc. Mỗi tình huống có giải thích và căn cứ.</p>' +
      '<div class="gt-prog"><span><b>' + qDone + '/' + D.QUICK.length + '</b> phản xạ nhanh</span><span><b>' + qBest + '</b> chọn tốt nhất</span><span><b>' + dDone + '/' + D.DIALOG.length + '</b> hội thoại</span></div></div>' +
      '<a class="gt-card gt-a" href="#/giao-tiep/nhanh"><span class="gt-ic">⚡</span><span class="gt-ct"><b>A · Phản xạ nhanh</b><small>5 tình huống mỗi lượt' + (st.timer ? ', đáp trong 10 giây' : '') + '</small></span><span class="gt-go">›</span></a>' +
      '<label class="gt-tog"><input type="checkbox" id="gt-timer"' + (st.timer ? ' checked' : '') + '> Bật đồng hồ 10 giây</label>' +
      '<div class="gt-chips">' + D.GROUPS.map(function (g) {
        var n = D.QUICK.filter(function (q) { return q.g === g.id; }).length; if (!n) return '';
        return '<a class="gt-chip" style="--gc:' + g.color + '" href="#/giao-tiep/nhanh/' + g.id + '">' + g.icon + ' ' + esc(g.name) + ' <i>' + n + '</i></a>';
      }).join('') + '</div>' +
      '<h2 class="gt-h2">B · Hội thoại nhập vai</h2><div class="gt-list">' + D.DIALOG.map(function (d) {
        var g = G[d.g] || {}, sc = st.d[d.id];
        return '<a class="gt-row" style="--gc:' + g.color + '" href="#/giao-tiep/hoi-thoai/' + d.id + '"><span class="gt-ri">' + (g.icon || '') + '</span><span class="gt-rt"><b>' + esc(d.title) + '</b><small>' + esc(g.name) + ' · ' + d.turns.length + ' lượt</small></span>' +
          (sc != null ? '<span class="gt-sc ' + (sc >= 80 ? 'hi' : sc >= 50 ? 'mid' : 'lo') + '">' + sc + '%</span>' : '<span class="gt-go">›</span>') + '</a>';
      }).join('') + '</div>' +
      '<div class="gt-two"><a class="gt-card" href="#/giao-tiep/kho"><span class="gt-ic">📒</span><span class="gt-ct"><b>D · Kho câu</b><small>' + D.BANK.length + ' nhóm câu mẫu</small></span></a>' +
      '<a class="gt-card" href="#/giao-tiep/quy-tac"><span class="gt-ic">🧭</span><span class="gt-ct"><b>Quy tắc và nguồn</b><small>Hài hước không lố, 5 tiêu chí</small></span></a></div>';
    render(html);
    var t = document.getElementById('gt-timer');
    if (t) t.addEventListener('change', function () { st.timer = t.checked; save(); home(); });
  }

  /* ---------- A. Phản xạ nhanh ---------- */
  var Q = null;
  function quickStart(gid) {
    var pool = D.QUICK.filter(function (q) { return !gid || q.g === gid; });
    var undone = shuffle(pool.filter(function (q) { return st.q[q.id] !== 2; }));
    var rest = shuffle(pool.filter(function (q) { return st.q[q.id] === 2; }));
    Q = { list: undone.concat(rest).slice(0, 5), i: 0, pts: 0, gid: gid, crit: {} };
    quickShow();
  }
  function quickShow() {
    stopTimer();
    var q = Q.list[Q.i], g = G[q.g] || {};
    var opts = shuffle(q.opts.map(function (o, i) { return { o: o, i: i }; }));
    var html = head('#/giao-tiep', 'Phản xạ nhanh') +
      '<div class="gt-step">' + (Q.i + 1) + '/' + Q.list.length + '<span class="gt-bar"><i style="width:' + Math.round(Q.i / Q.list.length * 100) + '%"></i></span></div>' +
      '<div class="gt-sit" style="--gc:' + g.color + '"><div class="gt-tag">' + (g.icon || '') + ' ' + esc(g.name) + ' · ' + esc(q.who) + '</div><p>' + esc(q.ctx) + '</p>' +
      (q.say ? '<div class="gt-bub them">' + esc(q.say) + '</div>' : '<div class="gt-ask">' + esc(q.ask || 'Bạn nói gì?') + '</div>') + '</div>' +
      (st.timer ? '<div class="gt-clock"><i id="gt-clk"></i></div>' : '') +
      '<div class="gt-opts">' + opts.map(function (x) { return '<button class="gt-opt" data-i="' + x.i + '">' + esc(x.o.t) + '</button>'; }).join('') + '</div><div id="gt-fb"></div>';
    render(html);
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { quickPick(+b.getAttribute('data-i')); }); });
    if (st.timer) {
      var t0 = Date.now(), el = document.getElementById('gt-clk');
      timer = setInterval(function () {
        var p = Math.min(1, (Date.now() - t0) / 10000);
        if (el) el.style.width = (100 - p * 100) + '%';
        if (p >= 1) { stopTimer(); quickPick(-1); }
      }, 100);
    }
  }
  function quickPick(i) {
    stopTimer();
    var q = Q.list[Q.i], o = i >= 0 ? q.opts[i] : null, p = o ? PTS[o.k] : 0;
    if (!app.querySelector('.gt-opt:not([disabled])')) return;
    Q.pts += p; st.q[q.id] = Math.max(p, st.q[q.id] == null ? -1 : st.q[q.id]); save();
    var c = Q.crit[q.c] || (Q.crit[q.c] = { s: 0, n: 0 }); c.s += p; c.n += 2;
    app.querySelectorAll('.gt-opt').forEach(function (b) {
      var oo = q.opts[+b.getAttribute('data-i')]; b.disabled = true; b.classList.add('k-' + oo.k);
      if (+b.getAttribute('data-i') === i) b.classList.add('me');
      b.insertAdjacentHTML('beforeend', '<span class="gt-lab">' + LAB[oo.k] + '</span><span class="gt-why">' + esc(oo.why) + '</span>');
    });
    var crit = D.CRIT[q.c] || {};
    document.getElementById('gt-fb').innerHTML =
      '<div class="gt-res ' + (o ? 'k-' + o.k : 'k-bad') + '">' + (o ? (o.k === 'best' ? 'Chuẩn! ' : o.k === 'ok' ? 'Được, nhưng còn cách tốt hơn. ' : 'Chưa ổn. ') : 'Hết giờ. ') + '<b>+' + p + '</b></div>' +
      '<div class="gt-key"><div><span>Người kia đang</span>' + esc(q.mood) + '</div><div><span>Ý cần nhớ</span>' + esc(q.key) + '</div><div><span>Tiêu chí</span>' + esc(crit.name || '') + '</div><div class="gt-src">Căn cứ: ' + esc(q.src) + '</div></div>' +
      '<button class="btn gt-next" id="gt-next">' + (Q.i + 1 < Q.list.length ? 'Tình huống tiếp' : 'Xem kết quả') + '</button>';
    document.getElementById('gt-next').addEventListener('click', function () { Q.i++; if (Q.i < Q.list.length) quickShow(); else quickEnd(); });
    document.getElementById('gt-fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function bars(crit) {
    return '<div class="gt-bars">' + Object.keys(crit).map(function (k) {
      var c = crit[k], pc = Math.round(c.s / c.n * 100);
      return '<div class="gt-bl"><span>' + esc((D.CRIT[k] || {}).name || k) + '</span><span class="gt-bt"><i class="' + (pc >= 80 ? 'hi' : pc >= 50 ? 'mid' : 'lo') + '" style="width:' + Math.max(pc, 3) + '%"></i></span><b>' + pc + '%</b></div>';
    }).join('') + '</div>';
  }
  function quickEnd() {
    var max = Q.list.length * 2, pc = Math.round(Q.pts / max * 100);
    render(head('#/giao-tiep', 'Kết quả') + '<div class="gt-end"><div class="gt-big ' + (pc >= 80 ? 'hi' : pc >= 50 ? 'mid' : 'lo') + '">' + pc + '%</div><p>' + Q.pts + '/' + max + ' điểm · ' + (pc >= 80 ? 'Phản xạ tốt, giữ nhịp này.' : pc >= 50 ? 'Khá. Đọc lại phần giải thích những câu chưa chọn đúng.' : 'Luyện lại lượt nữa, chú ý người kia đang cảm thấy gì.') + '</p></div>' +
      bars(Q.crit) + '<div class="gt-actions"><a class="btn" href="#/giao-tiep/nhanh' + (Q.gid ? '/' + Q.gid : '') + '?r=' + Date.now() + '">Luyện lượt nữa</a><a class="btn ghost" href="#/giao-tiep">Về tab Giao tiếp</a></div>');
  }

  /* ---------- B. Hội thoại nhập vai ---------- */
  var R = null;
  function dlgStart(id) {
    var d = DL[id]; if (!d) return home();
    R = { d: d, i: 0, log: [], pts: 0, crit: {} };
    dlgShow();
  }
  function dlgShow() {
    var d = R.d, g = G[d.g] || {}, t = d.turns[R.i];
    var html = head('#/giao-tiep', d.title) +
      '<div class="gt-step">Lượt ' + (R.i + 1) + '/' + d.turns.length + '<span class="gt-bar"><i style="width:' + Math.round(R.i / d.turns.length * 100) + '%"></i></span></div>' +
      '<div class="gt-sit" style="--gc:' + g.color + '"><div class="gt-tag">' + (g.icon || '') + ' ' + esc(d.who) + '</div><p>' + esc(d.ctx) + '</p></div>' +
      '<div class="gt-chat">' + R.log.join('') + '<div class="gt-bub them">' + esc(t.say) + '</div></div>' +
      '<div class="gt-ask">Bạn đáp thế nào? <small>Tiêu chí: ' + esc((D.CRIT[t.c] || {}).name || '') + '</small></div>' +
      '<div class="gt-opts">' + shuffle(t.opts.map(function (o, i) { return { o: o, i: i }; })).map(function (x) { return '<button class="gt-opt" data-i="' + x.i + '">' + esc(x.o.t) + '</button>'; }).join('') + '</div><div id="gt-fb"></div>';
    render(html);
    if (R.i) { var ch = app.querySelector('.gt-chat'); if (ch) ch.lastElementChild.scrollIntoView({ block: 'center' }); }
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { dlgPick(+b.getAttribute('data-i')); }); });
  }
  function dlgPick(i) {
    var t = R.d.turns[R.i], o = t.opts[i], p = PTS[o.k];
    R.pts += p; var c = R.crit[t.c] || (R.crit[t.c] = { s: 0, n: 0 }); c.s += p; c.n += 2;
    app.querySelectorAll('.gt-opt').forEach(function (b) {
      var oo = t.opts[+b.getAttribute('data-i')]; b.disabled = true; b.classList.add('k-' + oo.k);
      if (+b.getAttribute('data-i') === i) b.classList.add('me');
      b.insertAdjacentHTML('beforeend', '<span class="gt-lab">' + LAB[oo.k] + '</span><span class="gt-why">' + esc(oo.why) + '</span>');
    });
    R.log.push('<div class="gt-bub them">' + esc(t.say) + '</div><div class="gt-bub me k-' + o.k + '">' + esc(o.t) + '</div>');
    var last = R.i + 1 >= R.d.turns.length;
    document.getElementById('gt-fb').innerHTML =
      '<div class="gt-res k-' + o.k + '">' + LAB[o.k] + ' · <b>+' + p + '</b></div>' +
      '<div class="gt-chat"><div class="gt-bub them re">' + esc(o.re) + '</div></div>' +
      '<button class="btn gt-next" id="gt-next">' + (last ? 'Xem kết quả' : 'Lượt tiếp') + '</button>';
    if (o.re) R.log.push('<div class="gt-bub them re">' + esc(o.re) + '</div>');
    document.getElementById('gt-next').addEventListener('click', function () { R.i++; if (!last) dlgShow(); else dlgEnd(); });
    document.getElementById('gt-fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function dlgEnd() {
    var max = R.d.turns.length * 2, pc = Math.round(R.pts / max * 100);
    st.d[R.d.id] = Math.max(pc, st.d[R.d.id] || 0); save();
    render(head('#/giao-tiep', 'Kết quả: ' + R.d.title) + '<div class="gt-end"><div class="gt-big ' + (pc >= 80 ? 'hi' : pc >= 50 ? 'mid' : 'lo') + '">' + pc + '%</div><p>' + R.pts + '/' + max + ' điểm</p></div>' +
      bars(R.crit) + '<div class="gt-key"><div><span>Bài học của buổi này</span>' + esc(R.d.key) + '</div></div>' +
      '<details class="gt-log"><summary>Xem lại cả cuộc hội thoại</summary><div class="gt-chat">' + R.log.join('') + '</div></details>' +
      '<div class="gt-actions"><a class="btn" href="#/giao-tiep/hoi-thoai/' + R.d.id + '?r=' + Date.now() + '">Làm lại</a><a class="btn ghost" href="#/giao-tiep">Về tab Giao tiếp</a></div>');
  }

  /* ---------- D. Kho câu ---------- */
  function bank() {
    render(head('#/giao-tiep', 'Kho câu') + '<p class="gt-muted">Câu mẫu để đọc nhanh trước buổi gặp. Đổi từ ngữ cho hợp giọng của mình, đừng đọc thuộc lòng.</p>' +
      D.BANK.map(function (b) { return '<details class="gt-bank" open><summary>' + esc(b.name) + '</summary><ul>' + b.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }

  /* ---------- Quy tắc và nguồn ---------- */
  function rules() {
    var R2 = D.RULES;
    render(head('#/giao-tiep', 'Quy tắc và nguồn') +
      '<h2 class="gt-h2">Hài hước không lố</h2><div class="gt-dd"><div class="gt-do"><b>Nên</b><ul>' + R2.do.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="gt-dont"><b>Tránh</b><ul>' + R2.dont.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
      '<h2 class="gt-h2">4 kiểu hài hước</h2><div class="gt-styles">' + R2.styles.map(function (s) { return '<div class="' + (s.ok ? 'ok' : 'no') + '"><b>' + (s.ok ? '✓ ' : '✕ ') + esc(s.n) + '</b><small>' + esc(s.d) + '</small></div>'; }).join('') + '</div>' +
      '<h2 class="gt-h2">5 tiêu chí chấm</h2><div class="gt-crit">' + Object.keys(D.CRIT).map(function (k) { var c = D.CRIT[k]; return '<div><b>' + esc(c.name) + '</b><small>' + esc(c.src) + '</small></div>'; }).join('') + '</div>' +
      '<div class="gt-note">' + esc(R2.note) + '</div>' +
      '<h2 class="gt-h2">Nguồn</h2><ol class="gt-srcs">' + R2.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>');
  }

  function route(h) {
    stopTimer();
    var path = String(h || '').split('?')[0].split('/').filter(Boolean);
    if (path[0] === 'nhanh') return quickStart(path[1] && G[path[1]] ? path[1] : null);
    if (path[0] === 'hoi-thoai' && path[1]) return dlgStart(path[1]);
    if (path[0] === 'kho') return bank();
    if (path[0] === 'quy-tac') return rules();
    home();
  }
  window.GiaoTiep = { route: route };
})();
