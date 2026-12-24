/* Học sản phẩm nhãn khoa MANI: flashcard + quiz, lưu tiến độ trên trình duyệt. */
(function () {
  'use strict';

  var DECKS = window.MANI_DECKS || [];
  var META = window.MANI_META || {};
  var BY_ID = {};
  DECKS.forEach(function (d) { BY_ID[d.id] = d; });
  var app = document.getElementById('app');

  /* ---------- Lưu trữ ---------- */
  var KEY = 'mani-hoc-nhan-khoa-v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  var store = load();
  store.known = store.known || {};
  store.history = store.history || [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* bộ nhớ đầy hoặc chế độ riêng tư */ }
  }
  function cardKey(deck, card) { return deck.id + '|' + card.front; }
  function isKnown(deck, card) { return !!store.known[cardKey(deck, card)]; }
  function setKnown(deck, card, v) {
    if (v) store.known[cardKey(deck, card)] = 1; else delete store.known[cardKey(deck, card)];
    save();
  }
  function knownCount(deck) {
    return deck.cards.filter(function (c) { return isKnown(deck, c); }).length;
  }

  /* ---------- Tiện ích ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fill(tpl, card) { return tpl.replace('{front}', card.front).replace('{back}', card.back); }
  function groups() {
    var out = [];
    DECKS.forEach(function (d) {
      var g = out.filter(function (x) { return x.name === d.group; })[0];
      if (!g) { g = { name: d.group, decks: [] }; out.push(g); }
      g.decks.push(d);
    });
    return out;
  }
  function fmtDate(t) {
    var d = new Date(t);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function totalCards() { return DECKS.reduce(function (s, d) { return s + d.cards.length; }, 0); }
  function totalKnown() { return DECKS.reduce(function (s, d) { return s + knownCount(d); }, 0); }
  function setNav(name) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('data-nav') === name);
    });
  }
  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------- Trang chủ ---------- */
  function home() {
    setNav('home');
    var total = totalCards(), known = totalKnown();
    var last = store.history[0];
    var html = '<h1>Học sản phẩm nhãn khoa MANI</h1>' +
      '<p class="lead">Dao phẫu thuật nhãn khoa, chỉ khâu, kìm vi phẫu, kim phẫu thuật Eyeless và thuật ngữ. Lật thẻ để học, làm quiz để kiểm tra. Tiến độ lưu trên máy này.</p>' +
      '<div class="summary">' +
      '<div class="stat"><b>' + known + '/' + total + '</b><span>Thẻ đã thuộc</span></div>' +
      '<div class="stat"><b>' + DECKS.length + '</b><span>Bộ thẻ</span></div>' +
      '<div class="stat"><b>' + (last ? Math.round(100 * last.score / last.total) + '%' : '–') + '</b><span>Quiz gần nhất</span></div>' +
      '</div>' +
      '<div class="quick">' +
      '<a class="btn" href="#/quiz">Làm quiz</a>' +
      '<a class="btn ghost" href="#/hoc/tat-ca?chua=1">Ôn thẻ chưa thuộc</a>' +
      '</div>' +
      (Install.installed() ? '' :
        '<div class="install-card"><img src="icons/icon-192.png" alt="" width="48" height="48">' +
        '<div><b>Tải app về điện thoại</b>Mở nhanh từ màn hình chính, học được cả khi không có mạng.</div>' +
        '<button class="btn small" data-install>Tải app</button></div>');
    groups().forEach(function (g) {
      html += '<h2>' + esc(g.name) + '</h2><div class="decks">';
      g.decks.forEach(function (d) {
        var k = knownCount(d), n = d.cards.length;
        html += '<div class="deck">' +
          '<h3>' + esc(d.title) + '</h3>' +
          '<p>' + esc(d.desc) + '</p>' +
          '<div class="meta"><span>' + n + ' thẻ</span><span>Đã thuộc ' + k + '/' + n + '</span></div>' +
          '<div class="bar"><i style="width:' + Math.round(100 * k / n) + '%"></i></div>' +
          '<div class="actions">' +
          '<a class="btn small ghost" href="#/hoc/' + d.id + '">Flashcard</a>' +
          '<a class="btn small" href="#/quiz/' + d.id + '">Quiz</a>' +
          '</div></div>';
      });
      html += '</div>';
    });
    render(html);
    Install.bind(app);
  }

  /* ---------- Flashcard ---------- */
  var study = null;

  function studyStart(deckId, onlyUnknown) {
    setNav('home');
    var list = [];
    var decks = deckId === 'tat-ca' ? DECKS : (BY_ID[deckId] ? [BY_ID[deckId]] : []);
    if (!decks.length) return home();
    decks.forEach(function (d) { d.cards.forEach(function (c) { list.push({ deck: d, card: c }); }); });
    study = {
      deckId: deckId,
      title: deckId === 'tat-ca' ? 'Tất cả bộ thẻ' : decks[0].title,
      all: list, onlyUnknown: !!onlyUnknown, shuffled: false, reverse: false, i: 0, flipped: false
    };
    studyBuild();
    studyRender();
  }
  function studyBuild() {
    var list = study.all;
    if (study.onlyUnknown) list = list.filter(function (x) { return !isKnown(x.deck, x.card); });
    study.list = study.shuffled ? shuffle(list) : list.slice();
    study.i = 0; study.flipped = false;
  }
  function studyRender() {
    var s = study, n = s.list.length;
    var head = '<div class="study-head"><h1>' + esc(s.title) + '</h1>' +
      '<a class="btn small ghost" href="#/">Về danh sách</a></div>' +
      '<div class="toggles">' +
      '<label><input type="checkbox" data-t="onlyUnknown"' + (s.onlyUnknown ? ' checked' : '') + '> Chỉ thẻ chưa thuộc</label>' +
      '<label><input type="checkbox" data-t="shuffled"' + (s.shuffled ? ' checked' : '') + '> Xáo trộn</label>' +
      '<label><input type="checkbox" data-t="reverse"' + (s.reverse ? ' checked' : '') + '> Hiện mặt sau trước</label>' +
      '</div>';
    if (!n) {
      render(head + '<div class="empty">Anh đã thuộc hết thẻ trong phần này. Bỏ chọn "Chỉ thẻ chưa thuộc" để ôn lại, hoặc làm quiz để kiểm tra.</div>' +
        '<div class="quick" style="margin-top:14px"><a class="btn" href="#/quiz' + (s.deckId !== 'tat-ca' ? '/' + s.deckId : '') + '">Làm quiz</a></div>');
      bindToggles();
      return;
    }
    var it = s.list[s.i], c = it.card, d = it.deck, known = isKnown(d, c);
    var showFront = s.reverse ? c.back : c.front;
    var showBack = s.reverse ? c.front : c.back;
    var face;
    if (!s.flipped) {
      face = '<div class="side">' + esc(d.title) + '</div>' +
        '<div class="front' + (showFront.length > 24 ? ' long' : '') + '">' + esc(showFront) + '</div>' +
        '<div class="hint">Chạm vào thẻ hoặc nhấn phím cách để lật</div>';
    } else {
      face = '<div class="side">' + esc(showFront) + '</div>' +
        (c.img ? '<img src="' + esc(c.img) + '" alt="' + esc(c.front) + '" loading="lazy">' : '') +
        '<div class="back">' + esc(showBack) + '</div>' +
        (c.detail ? '<div class="detail">' + esc(c.detail) + '</div>' : '');
    }
    render(head +
      '<div class="study-head"><span class="count">Thẻ ' + (s.i + 1) + '/' + n + '</span></div>' +
      '<div class="flash' + (known ? ' known' : '') + '" id="flash" role="button" tabindex="0" aria-label="Lật thẻ">' +
      (c.color ? '<span class="stripe" style="background:' + esc(c.color) + '"></span>' : '') +
      (known ? '<span class="tag-known">Đã thuộc</span>' : '') + face + '</div>' +
      '<div class="study-actions">' +
      '<button class="btn ghost nav" data-a="prev"' + (s.i === 0 ? ' disabled' : '') + ' aria-label="Thẻ trước">‹ Trước</button>' +
      '<button class="btn bad" data-a="no">Chưa thuộc</button>' +
      '<button class="btn ok" data-a="yes">Đã thuộc</button>' +
      '<button class="btn ghost nav" data-a="next"' + (s.i >= n - 1 ? ' disabled' : '') + ' aria-label="Thẻ sau">Sau ›</button>' +
      '</div>');
    document.getElementById('flash').addEventListener('click', flip);
    app.querySelectorAll('[data-a]').forEach(function (b) {
      b.addEventListener('click', function () { studyAct(b.getAttribute('data-a')); });
    });
    bindToggles();
  }
  function bindToggles() {
    app.querySelectorAll('[data-t]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        study[cb.getAttribute('data-t')] = cb.checked;
        if (cb.getAttribute('data-t') === 'reverse') { study.flipped = false; studyRender(); }
        else { studyBuild(); studyRender(); }
      });
    });
  }
  function flip() { study.flipped = !study.flipped; studyRender(); }
  function studyAct(a) {
    var s = study;
    if (a === 'prev' && s.i > 0) { s.i--; s.flipped = false; }
    else if (a === 'next' && s.i < s.list.length - 1) { s.i++; s.flipped = false; }
    else if (a === 'yes' || a === 'no') {
      var it = s.list[s.i];
      setKnown(it.deck, it.card, a === 'yes');
      if (s.onlyUnknown && a === 'yes') {
        s.list.splice(s.i, 1);
        if (s.i >= s.list.length) s.i = Math.max(0, s.list.length - 1);
      } else if (s.i < s.list.length - 1) s.i++;
      s.flipped = false;
    }
    studyRender();
  }

  /* ---------- Quiz ---------- */
  var quiz = null;

  function quizSetup(deckId) {
    setNav('home');
    var pre = deckId && BY_ID[deckId] ? [deckId] : DECKS.map(function (d) { return d.id; });
    var html = '<h1>Làm quiz</h1><p class="lead">Chọn bộ thẻ và số câu. Câu hỏi trắc nghiệm 4 đáp án, có giải thích sau mỗi câu. Câu trả lời sai được đưa về nhóm "chưa thuộc".</p>';
    groups().forEach(function (g) {
      html += '<h2>' + esc(g.name) + '</h2><div class="pick">';
      g.decks.forEach(function (d) {
        html += '<label><input type="checkbox" name="deck" value="' + d.id + '"' + (pre.indexOf(d.id) >= 0 ? ' checked' : '') + '> ' +
          esc(d.title) + ' <small style="color:var(--muted)">(' + d.cards.length + ')</small></label>';
      });
      html += '</div>';
    });
    html += '<div class="row">' +
      '<button class="btn small ghost" data-sel="all">Chọn tất cả</button>' +
      '<button class="btn small ghost" data-sel="none">Bỏ chọn</button></div>' +
      '<div class="row"><label for="qn">Số câu</label> <select id="qn">' +
      [10, 20, 30, 50].map(function (n) { return '<option value="' + n + '">' + n + ' câu</option>'; }).join('') +
      '</select>' +
      '<label><input type="checkbox" id="qweak"> Ưu tiên thẻ chưa thuộc</label></div>' +
      '<div class="row"><button class="btn" id="qgo">Bắt đầu</button> <a class="btn ghost" href="#/">Huỷ</a></div>';
    render(html);
    app.querySelectorAll('[data-sel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('data-sel') === 'all';
        app.querySelectorAll('input[name=deck]').forEach(function (cb) { cb.checked = on; });
      });
    });
    document.getElementById('qgo').addEventListener('click', function () {
      var ids = Array.prototype.map.call(app.querySelectorAll('input[name=deck]:checked'), function (cb) { return cb.value; });
      if (!ids.length) { alert('Anh chọn ít nhất 1 bộ thẻ.'); return; }
      quizStart(ids, +document.getElementById('qn').value, document.getElementById('qweak').checked);
    });
  }

  function makeQuestion(deck, card) {
    var backs = {}, fronts = {};
    deck.cards.forEach(function (c) {
      backs[c.back] = (backs[c.back] || 0) + 1;
      fronts[c.front] = (fronts[c.front] || 0) + 1;
    });
    // Hỏi ngược chỉ khi mặt sau là duy nhất trong bộ (để chỉ có 1 đáp án đúng)
    var canReverse = deck.rq && backs[card.back] === 1 && fronts[card.front] === 1;
    var reverse = canReverse && Math.random() < 0.4;
    var answer = reverse ? card.front : card.back;
    var pool = [];
    deck.cards.forEach(function (c) {
      var v = reverse ? c.front : c.back;
      if (v !== answer && pool.indexOf(v) < 0) pool.push(v);
    });
    var opts = shuffle([answer].concat(shuffle(pool).slice(0, 3)));
    return {
      deck: deck, card: card, reverse: reverse,
      text: fill(reverse ? deck.rq : deck.q, card),
      options: opts, answer: answer, picked: null
    };
  }

  function quizStart(ids, n, weakFirst) {
    var all = [];
    ids.forEach(function (id) { BY_ID[id].cards.forEach(function (c) { all.push({ deck: BY_ID[id], card: c }); }); });
    all = shuffle(all);
    if (weakFirst) {
      all.sort(function (a, b) { return isKnown(a.deck, a.card) - isKnown(b.deck, b.card); });
    }
    var qs = all.slice(0, Math.min(n, all.length)).map(function (x) { return makeQuestion(x.deck, x.card); });
    quiz = { ids: ids, qs: qs, i: 0, started: Date.now() };
    location.hash = '#/quiz/lam';
  }

  function quizRender() {
    if (!quiz) { location.hash = '#/quiz'; return; }
    setNav('home');
    var q = quiz.qs[quiz.i], n = quiz.qs.length;
    var correct = quiz.qs.filter(function (x) { return x.picked !== null && x.picked === x.answer; }).length;
    var showImg = q.card.img && !q.reverse && q.deck.id !== 'dao-ma' && q.deck.id !== 'dao-mau' && q.deck.id !== 'chi-nhan' && q.deck.id !== 'kim-dau';
    var html = '<div class="q-progress"><span>Câu ' + (quiz.i + 1) + '/' + n + '</span><span>Đúng ' + correct + '</span></div>' +
      '<div class="bar" style="margin-bottom:12px"><i style="width:' + Math.round(100 * quiz.i / n) + '%"></i></div>' +
      '<div class="q-box"><div class="q-deck">' + esc(q.deck.title) + '</div>' +
      '<div class="q-text">' + esc(q.text) + '</div>' +
      (showImg ? '<img class="q-img" src="' + esc(q.card.img) + '" alt="">' : '') +
      '<div class="options">';
    q.options.forEach(function (o, idx) {
      var cls = '';
      if (q.picked !== null) {
        if (o === q.answer) cls = ' right';
        else if (o === q.picked) cls = ' wrong';
      }
      html += '<button class="opt' + cls + '" data-o="' + idx + '"' + (q.picked !== null ? ' disabled' : '') + '>' +
        '<span class="k">' + 'ABCD'.charAt(idx) + '</span><span>' + esc(o) + '</span></button>';
    });
    html += '</div>';
    if (q.picked !== null) {
      var ok = q.picked === q.answer;
      html += '<div class="explain"><b>' + (ok ? 'Chính xác.' : 'Chưa đúng. Đáp án: ' + esc(q.answer) + '.') + '</b> ' +
        esc(q.card.front + ': ' + q.card.back + '.') + (q.card.detail ? ' ' + esc(q.card.detail) : '') + '</div>' +
        '<div class="q-next"><button class="btn" id="qnext">' + (quiz.i < n - 1 ? 'Câu tiếp ›' : 'Xem kết quả') + '</button></div>';
    }
    html += '</div>';
    render(html);
    app.querySelectorAll('[data-o]').forEach(function (b) {
      b.addEventListener('click', function () { quizPick(+b.getAttribute('data-o')); });
    });
    var nx = document.getElementById('qnext');
    if (nx) { nx.addEventListener('click', quizNext); nx.focus(); }
  }
  function quizPick(idx) {
    var q = quiz.qs[quiz.i];
    if (q.picked !== null) return;
    q.picked = q.options[idx];
    if (q.picked !== q.answer) setKnown(q.deck, q.card, false);
    quizRender();
  }
  function quizNext() {
    if (quiz.i < quiz.qs.length - 1) { quiz.i++; quizRender(); }
    else quizFinish();
  }
  function quizFinish() {
    var qs = quiz.qs;
    var score = qs.filter(function (q) { return q.picked === q.answer; }).length;
    var names = quiz.ids.length === DECKS.length ? 'Tổng hợp tất cả bộ thẻ'
      : quiz.ids.map(function (id) { return BY_ID[id].title; }).join(', ');
    store.history.unshift({ t: Date.now(), decks: names, score: score, total: qs.length });
    store.history = store.history.slice(0, 50);
    save();
    quiz.done = { score: score, names: names };
    location.hash = '#/quiz/xong';
  }
  function quizResult() {
    if (!quiz || !quiz.done) { location.hash = '#/quiz'; return; }
    setNav('home');
    var qs = quiz.qs, score = quiz.done.score, pct = Math.round(100 * score / qs.length);
    var wrong = qs.filter(function (q) { return q.picked !== q.answer; });
    var html = '<h1>Kết quả quiz</h1>' +
      '<div class="score' + (pct >= 80 ? ' pass' : '') + '"><b>' + score + '/' + qs.length + '</b>' +
      '<span>' + pct + '% · ' + (pct >= 80 ? 'Đạt (từ 80%)' : 'Chưa đạt, cần từ 80%') + '</span></div>' +
      '<div class="quick" style="margin-top:14px">' +
      '<button class="btn" id="again">Làm lại với câu mới</button>' +
      (wrong.length ? '<a class="btn ghost" href="#/hoc/tat-ca?chua=1">Ôn thẻ chưa thuộc</a>' : '') +
      '<a class="btn ghost" href="#/">Về danh sách</a></div>';
    if (wrong.length) {
      html += '<h2>Câu trả lời sai (' + wrong.length + ')</h2><div class="review">';
      wrong.forEach(function (q) {
        html += '<div class="item"><div>' + esc(q.text) + '</div>' +
          '<div class="ans">Đáp án: ' + esc(q.answer) + '</div>' +
          '<div class="yours">Anh chọn: ' + esc(q.picked) + '</div></div>';
      });
      html += '</div>';
    }
    render(html);
    document.getElementById('again').addEventListener('click', function () {
      quizStart(quiz.ids, quiz.qs.length, true);
    });
  }

  /* ---------- Lịch sử ---------- */
  function history() {
    setNav('ket-qua');
    var html = '<h1>Kết quả của tôi</h1>' +
      '<div class="summary">' +
      '<div class="stat"><b>' + totalKnown() + '/' + totalCards() + '</b><span>Thẻ đã thuộc</span></div>' +
      '<div class="stat"><b>' + store.history.length + '</b><span>Lần làm quiz</span></div>' +
      '<div class="stat"><b>' + (store.history.length ? Math.max.apply(null, store.history.map(function (h) { return Math.round(100 * h.score / h.total); })) + '%' : '–') + '</b><span>Điểm cao nhất</span></div>' +
      '</div>';
    html += '<h2>Tiến độ theo bộ thẻ</h2><table class="hist"><thead><tr><th>Bộ thẻ</th><th>Đã thuộc</th></tr></thead><tbody>';
    DECKS.forEach(function (d) {
      html += '<tr><td><a href="#/hoc/' + d.id + '">' + esc(d.title) + '</a></td><td>' + knownCount(d) + '/' + d.cards.length + '</td></tr>';
    });
    html += '</tbody></table>';
    html += '<h2>Lịch sử quiz</h2>';
    if (!store.history.length) html += '<div class="empty">Chưa làm quiz lần nào.</div>';
    else {
      html += '<table class="hist"><thead><tr><th>Thời gian</th><th>Bộ thẻ</th><th>Điểm</th></tr></thead><tbody>';
      store.history.forEach(function (h) {
        html += '<tr><td>' + fmtDate(h.t) + '</td><td>' + esc(h.decks) + '</td><td>' + h.score + '/' + h.total + '</td></tr>';
      });
      html += '</tbody></table>';
    }
    html += '<div class="row" style="margin-top:20px"><button class="btn small bad" id="reset">Xoá toàn bộ tiến độ</button></div>';
    render(html);
    document.getElementById('reset').addEventListener('click', function () {
      if (confirm('Xoá toàn bộ thẻ đã thuộc và lịch sử quiz trên máy này?')) {
        store = { known: {}, history: [] }; save(); history();
      }
    });
  }

  /* ---------- Điều hướng ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('?'), path = parts[0].split('/'), query = parts[1] || '';
    if (path[0] === 'hoc' && path[1]) return studyStart(path[1], /(^|&)chua=1/.test(query));
    if (path[0] === 'quiz') {
      if (path[1] === 'lam') return quizRender();
      if (path[1] === 'xong') return quizResult();
      return quizSetup(path[1]);
    }
    if (path[0] === 'ket-qua') return history();
    study = null;
    home();
  }
  window.addEventListener('hashchange', route);

  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (study && document.getElementById('flash')) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
      else if (e.key === 'ArrowRight') studyAct('next');
      else if (e.key === 'ArrowLeft') studyAct('prev');
      else if (e.key === '1') studyAct('no');
      else if (e.key === '2') studyAct('yes');
    } else if (quiz && /quiz\/lam/.test(location.hash)) {
      var q = quiz.qs[quiz.i];
      var k = 'abcd'.indexOf(e.key.toLowerCase());
      if (q.picked === null && k >= 0 && k < q.options.length) quizPick(k);
      else if (q.picked !== null && e.key === 'Enter') { e.preventDefault(); quizNext(); }
    }
  });


  /* ---------- Tải app (PWA) ---------- */
  var Install = (function () {
    var deferred = null;
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var inApp = /Zalo|FBAN|FBAV|Instagram|Line\//i.test(ua);
    var modal = document.getElementById('install-modal');

    function installed() {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    }
    function steps() {
      if (inApp) {
        return '<ol class="steps"><li>Bấm nút <b>⋯</b> ở góc trên của Zalo / Facebook.</li>' +
          '<li>Chọn <b>Mở bằng trình duyệt</b> (Chrome hoặc Safari).</li>' +
          '<li>Trên trình duyệt, bấm lại nút <b>Tải app</b>.</li></ol>' +
          '<p class="steps-note">Trình duyệt bên trong Zalo, Facebook không cho cài app.</p>';
      }
      if (isIOS) {
        return '<ol class="steps"><li>Mở trang này bằng <b>Safari</b>.</li>' +
          '<li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) ở thanh dưới.</li>' +
          '<li>Kéo xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).</li>' +
          '<li>Bấm <b>Thêm</b>. Biểu tượng <b>Học MANI</b> xuất hiện trên màn hình chính.</li></ol>';
      }
      if (isAndroid) {
        return '<ol class="steps"><li>Mở trang này bằng <b>Chrome</b>.</li>' +
          '<li>Bấm nút <b>⋮</b> ở góc trên bên phải.</li>' +
          '<li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li>' +
          '<li>Bấm <b>Cài đặt</b>.</li></ol>';
      }
      return '<ol class="steps"><li>Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b> trên máy tính.</li>' +
        '<li>Bấm biểu tượng <b>cài đặt</b> (màn hình có mũi tên xuống) ở cuối thanh địa chỉ, ' +
        'hoặc menu <b>⋮</b> ▸ <b>Truyền, lưu và chia sẻ</b> ▸ <b>Cài đặt trang dưới dạng ứng dụng</b>.</li>' +
        '<li>Bấm <b>Cài đặt</b>. App mở trong cửa sổ riêng và có biểu tượng trên máy.</li></ol>';
    }
    function showSteps() {
      document.getElementById('install-steps').innerHTML = steps();
      modal.hidden = false;
      modal.querySelector('[data-close]').focus();
    }
    function hideSteps() { modal.hidden = true; }
    function click() {
      if (deferred) {
        var p = deferred; deferred = null;
        p.prompt();
        p.userChoice.then(function () { refresh(); });
      } else {
        showSteps();
      }
    }
    function refresh() {
      var hide = installed();
      document.querySelectorAll('[data-install]').forEach(function (b) {
        b.hidden = hide;
        if (b.closest('.install-card')) b.closest('.install-card').hidden = hide;
      });
    }
    function bind(root) {
      root.querySelectorAll('[data-install]').forEach(function (b) {
        if (b._bound) return;
        b._bound = true;
        b.addEventListener('click', click);
      });
      refresh();
    }

    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refresh(); });
    window.addEventListener('appinstalled', function () { deferred = null; hideSteps(); refresh(); });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.hasAttribute('data-close')) hideSteps(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) hideSteps(); });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }
    return { installed: installed, bind: bind };
  })();
  Install.bind(document.querySelector('.top'));

  document.getElementById('foot').textContent =
    'Nội dung từ ' + (META.source || 'MMH Wiki') + ', cập nhật ' + (META.updated || '') + '. Tài liệu đào tạo nhân viên kinh doanh MMH.';
  route();
})();
