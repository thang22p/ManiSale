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
      '<a class="gt-card gt-dd" href="#/giao-tiep/dieu-duong"><span class="gt-ic">🩺</span><span class="gt-ct"><b>Điều dưỡng</b><small>Lật thẻ, quiz, 4 khung phản xạ, đối thoại · nội bộ</small></span><span class="gt-go">›</span></a>' +
      '<a class="gt-card gt-a" href="#/giao-tiep/nhanh"><span class="gt-ic">⚡</span><span class="gt-ct"><b>A · Phản xạ nhanh</b><small>5 tình huống mỗi lượt' + (st.timer ? ', đáp trong 10 giây' : '') + '</small></span><span class="gt-go">›</span></a>' +
      '<label class="gt-tog"><input type="checkbox" id="gt-timer"' + (st.timer ? ' checked' : '') + '> Bật đồng hồ 10 giây</label>' +
      '<div class="gt-chips">' + D.GROUPS.map(function (g) {
        var n = D.QUICK.filter(function (q) { return q.g === g.id; }).length; if (!n) return '';
        return '<a class="gt-chip" style="--gc:' + g.color + '" href="#/giao-tiep/nhanh/' + g.id + '">' + g.icon + ' ' + esc(g.name) + ' <i>' + n + '</i></a>';
      }).join('') + '</div>' +
      '<h2 class="gt-h2">C · Câu chuyện dài (10–15 phút)</h2><div class="gt-list">' + (window.GT_STORIES || []).map(function (x) {
        var sv = (st.s || {})[x.id], b = (st.sb || {})[x.id];
        return '<a class="gt-row gt-story" style="--gc:' + x.color + '" href="#/giao-tiep/truyen/' + x.id + '"><span class="gt-ri">' + x.icon + '</span><span class="gt-rt"><b>' + esc(x.title) + '</b><small>' + esc(x.mins) + (sv && sv.pos ? ' · đang đọc dở' : '') + '</small></span>' +
          (b != null ? '<span class="gt-sc ' + (b >= 80 ? 'hi' : b >= 55 ? 'mid' : 'lo') + '">' + b + '%</span>' : '<span class="gt-go">›</span>') + '</a>';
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


  /* ---------- C. Câu chuyện dài ---------- */
  var SS = window.GT_STORIES || [], SM = {}; SS.forEach(function (x) { SM[x.id] = x; });
  if (!st.s) st.s = {}; if (!st.sb) st.sb = {};
  var S = null;
  function sIdx(story, id) { for (var i = 0; i < story.scenes.length; i++) if (story.scenes[i].id === id) return i; return -1; }
  function sNextMain(story, i) { for (var j = i + 1; j < story.scenes.length; j++) if (!story.scenes[j].back) return story.scenes[j].id; return null; }
  function sLogHtml(e, story) {
    var nm = story.chars[e.w] || '';
    return '<div class="gt-bub them"><small class="gt-who">' + esc(nm) + '</small>' + esc(e.s) + '</div><div class="gt-bub me k-' + e.k + '">' + esc(e.me) + '</div>' + (e.re ? '<div class="gt-bub them re">' + esc(e.re) + '</div>' : '');
  }
  function storyIntro(id) {
    var x = SM[id]; if (!x) return home();
    var sv = st.s[id], best = st.sb[id];
    var mainN = x.scenes.filter(function (c) { return !c.back; }).length;
    render(head('#/giao-tiep', x.title) +
      '<div class="gt-sit" style="--gc:' + x.color + '"><div class="gt-tag">' + x.icon + ' ' + esc(x.mins) + ' · ' + mainN + ' cảnh</div><p>' + esc(x.intro) + '</p></div>' +
      '<h2 class="gt-h2">Nhân vật</h2><div class="gt-cast">' + Object.keys(x.chars).map(function (k) { return '<span>' + esc(x.chars[k]) + '</span>'; }).join('') + '</div>' +
      '<div class="gt-key"><div><span>Cách chơi</span>Mỗi cảnh chọn 1 trong 3 câu. Người kia phản ứng theo câu bạn chọn, có lúc câu chuyện rẽ sang hướng khác. App tự lưu, thoát ra rồi vào lại vẫn đọc tiếp được.</div></div>' +
      (best != null ? '<p class="gt-note">Điểm cao nhất: <b>' + best + '%</b></p>' : '') +
      '<div class="gt-actions">' + (sv && sv.pos ? '<button class="btn" id="gt-cont">Đọc tiếp (cảnh ' + (sv.n + 1) + ')</button><button class="btn ghost" id="gt-new">Chơi lại từ đầu</button>' : '<button class="btn" id="gt-new">Bắt đầu</button>') + '</div>');
    var c = document.getElementById('gt-cont'); if (c) c.addEventListener('click', function () { S = { x: x, v: sv }; storyShow(); });
    document.getElementById('gt-new').addEventListener('click', function () {
      st.s[id] = { pos: x.scenes[0].id, n: 0, pts: 0, max: 0, crit: {}, log: [] }; save();
      S = { x: x, v: st.s[id] }; storyShow();
    });
  }
  function storyShow() {
    var x = S.x, v = S.v, i = sIdx(x, v.pos); if (i < 0) return storyEnd();
    var sc = x.scenes[i], mainN = x.scenes.filter(function (c) { return !c.back; }).length;
    var recent = v.log.slice(-3).map(function (e) { return sLogHtml(e, x); }).join('');
    render(head('#/giao-tiep/truyen/' + x.id, x.title) +
      '<div class="gt-step">Cảnh ' + Math.min(v.n + 1, mainN) + '/' + mainN + '<span class="gt-bar"><i style="width:' + Math.round(v.n / mainN * 100) + '%"></i></span></div>' +
      (v.log.length > 3 ? '<details class="gt-log"><summary>Xem lại ' + v.log.length + ' lượt trước</summary><div class="gt-chat">' + v.log.slice(0, -3).map(function (e) { return sLogHtml(e, x); }).join('') + '</div></details>' : '') +
      (recent ? '<div class="gt-chat gt-past">' + recent + '</div>' : '') +
      '<div class="gt-chap">' + esc(sc.ch) + '</div>' +
      '<div class="gt-sit" style="--gc:' + x.color + '"><p>' + esc(sc.nar) + '</p></div>' +
      '<div class="gt-chat"><div class="gt-bub them"><small class="gt-who">' + esc(x.chars[sc.who] || '') + '</small>' + esc(sc.say) + '</div></div>' +
      '<div class="gt-ask">Bạn đáp thế nào? <small>Tiêu chí: ' + esc((D.CRIT[sc.c] || {}).name || '') + '</small></div>' +
      '<div class="gt-opts">' + shuffle(sc.opts.map(function (o, k) { return { o: o, i: k }; })).map(function (z) { return '<button class="gt-opt" data-i="' + z.i + '">' + esc(z.o.t) + '</button>'; }).join('') + '</div><div id="gt-fb"></div>');
    var ch = app.querySelector('.gt-chap'); if (ch && v.log.length) ch.scrollIntoView({ block: 'start' });
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { storyPick(sc, i, +b.getAttribute('data-i')); }); });
  }
  function storyPick(sc, i, k) {
    var x = S.x, v = S.v, o = sc.opts[k], p = PTS[o.k];
    v.pts += p; v.max += 2; var c = v.crit[sc.c] || (v.crit[sc.c] = { s: 0, n: 0 }); c.s += p; c.n += 2;
    app.querySelectorAll('.gt-opt').forEach(function (b) {
      var oo = sc.opts[+b.getAttribute('data-i')]; b.disabled = true; b.classList.add('k-' + oo.k);
      if (+b.getAttribute('data-i') === k) b.classList.add('me');
      b.insertAdjacentHTML('beforeend', '<span class="gt-lab">' + LAB[oo.k] + '</span><span class="gt-why">' + esc(oo.why) + '</span>');
    });
    v.log.push({ w: sc.who, s: sc.say, me: o.t, k: o.k, re: o.re || '' });
    var nx = o.go || sc.back || sNextMain(x, i);
    if (!sc.back && !o.go) v.n++;
    if (sc.back) v.n++;
    v.pos = nx; save();
    document.getElementById('gt-fb').innerHTML =
      '<div class="gt-res k-' + o.k + '">' + LAB[o.k] + ' · <b>+' + p + '</b>' + (o.go ? ' · <i>câu chuyện rẽ hướng</i>' : '') + '</div>' +
      (o.re ? '<div class="gt-chat"><div class="gt-bub them re"><small class="gt-who">' + esc(x.chars[sc.who] || '') + '</small>' + esc(o.re) + '</div></div>' : '') +
      '<button class="btn gt-next" id="gt-next">' + (nx ? 'Cảnh tiếp' : 'Xem kết thúc') + '</button>';
    document.getElementById('gt-next').addEventListener('click', function () { if (nx) storyShow(); else storyEnd(); });
    document.getElementById('gt-fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function storyEnd() {
    var x = S.x, v = S.v, pc = v.max ? Math.round(v.pts / v.max * 100) : 0;
    st.sb[x.id] = Math.max(pc, st.sb[x.id] || 0); var log = v.log; delete st.s[x.id]; save();
    var en = x.endings.filter(function (e) { return pc >= e.min; })[0] || x.endings[x.endings.length - 1];
    var bad = log.filter(function (e) { return e.k !== 'best'; }).length;
    render(head('#/giao-tiep', 'Kết thúc: ' + x.title) +
      '<div class="gt-end"><div class="gt-big ' + (pc >= 80 ? 'hi' : pc >= 55 ? 'mid' : 'lo') + '">' + pc + '%</div><p><b>' + esc(en.title) + '</b></p><p>' + esc(en.text) + '</p></div>' +
      bars(v.crit) +
      '<div class="gt-key"><div><span>Bài học của ngày hôm nay</span><ul>' + x.lessons.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div></div>' +
      (bad ? '<p class="gt-note">' + bad + ' lượt chưa chọn câu tốt nhất. Mở phần dưới, các bong bóng viền vàng hoặc đỏ là chỗ cần xem lại.</p>' : '') +
      '<details class="gt-log"><summary>Xem lại cả câu chuyện (' + log.length + ' lượt)</summary><div class="gt-chat">' + log.map(function (e) { return sLogHtml(e, x); }).join('') + '</div></details>' +
      '<div class="gt-actions"><a class="btn" href="#/giao-tiep/truyen/' + x.id + '?r=' + Date.now() + '">Chơi lại</a><a class="btn ghost" href="#/giao-tiep">Về tab Giao tiếp</a></div>');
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
    if (path[0] === 'truyen' && path[1]) return storyIntro(path[1]);
    if (path[0] === 'dieu-duong' && window.BanHang && window.BanHang.dd) return window.BanHang.dd();
    if (path[0] === 'kho') return bank();
    if (path[0] === 'quy-tac') return rules();
    home();
  }
  window.GiaoTiep = { route: route };
})();
