/* Học sản phẩm MANI: lộ trình kiểu game, 8 dạng bài tập, flashcard, hồ sơ.
   Tiến độ lưu trên trình duyệt (localStorage). */
(function () {
  'use strict';

  /* Kim Eyeless không thuộc phạm vi phụ trách: bỏ khỏi Học và Ôn tập (Tra cứu vẫn giữ) */
  var DECKS = (window.MANI_DECKS || []).filter(function (d) { return d.group !== 'Kim Eyeless'; });
  var SEQ = window.MANI_SEQ || [];
  var EYE = window.MANI_EYE || [];
  var PATH = (window.MANI_PATH || []).filter(function (c) { return c.id !== 'eye'; });
  var META = window.MANI_META || {};
  var BY_ID = {}, SEQ_BY = {}, EYE_BY = {}, LESSON_BY = {}, BASE_L = {};
  DECKS.forEach(function (d) { BY_ID[d.id] = d; });
  SEQ.forEach(function (s) { SEQ_BY[s.id] = s; });
  EYE.forEach(function (p) { EYE_BY[p.id] = p; });
  PATH.forEach(function (ch) { ch.lessons.forEach(function (l) { BASE_L[l.id] = l; }); });

  /* Lộ trình: mỗi bài Lý thuyết → Kiểm tra; cuối chặng Ôn tập → Kiểm tra chặng.
     Bài có hoc: true lấy nội dung từ thẻ NoiBo (nhóm "Học · <id> · <tên>"), chỉ hiện với người được cấp quyền. */
  var LAYOUT = {
    mat: { free: true, title: 'Giải phẫu và phẫu thuật mắt', sub: 'Cấu trúc nhãn cầu, các ca mổ và nơi từng sản phẩm MANI làm việc',
      ids: ['mat-1', 'gp-tq', 'gp-vo', 'gp-khoang', 'gp-goc', 'gp-ttt', 'gp-sau', 'gp-phu', 'gp-benh', 'ca-phaco', 'ca-glau', 'ca-vit', 'ca-pter', 'ca-kera', 'ca-lri', 'ca-stra', 'ca-buck', 'ca-iol', 'ca-lid', 'ca-ma', 'mat-g', 'mat-ca', 'mat-map', 'mat-pt', 'mat-2', 'mat-3', 'mat-4'] },
    dao: { sub: 'Mã → cấu tạo → chức năng → nhìn hình nhận dao → câu hỏi',
      ids: ['dao-1', 'dao-ct', 'dao-vs', 'dao-2', 'dao-4', 'dao-nho', 'dao-5', 'dao-3', 'dao-6', 'dao-7'] },
    chi: { ids: ['chi-1', 'chi-2', 'chi-3', 'chi-vs', 'chi-4', 'chi-5', 'chi-6', 'chi-7'] },
    vp: { ids: ['vp-1', 'vp-vs', 'vp-2', 'vp-3'] }
  };
  var EXTRA_L = {
    'gp-tq': { title: 'Tổng quan: 3 lớp vỏ, bán phần trước và sau', decks: ['hoc-gp-tq'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-vo': { title: 'Giác mạc, vùng rìa, củng mạc, kết mạc', decks: ['hoc-gp-vo'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-khoang': { title: 'Tiền phòng, hậu phòng, thủy dịch', decks: ['hoc-gp-khoang'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-goc': { title: 'Góc tiền phòng, vùng bè, nhãn áp', decks: ['hoc-gp-goc'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-ttt': { title: 'Thủy tinh thể, thể mi, pars plana', decks: ['hoc-gp-ttt'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-sau': { title: 'Dịch kính, võng mạc, hoàng điểm', decks: ['hoc-gp-sau'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-phu': { title: 'Cơ vận nhãn và mi mắt', decks: ['hoc-gp-phu'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'gp-benh': { title: 'Bệnh lý và ca mổ tương ứng', decks: ['hoc-gp-benh'], types: ['mcq', 'tf'], hoc: true, diagram: true, n: 12 },
    'ca-ma': { title: 'Tra mã theo ca mổ', decks: ['hoc-ca-ma'], types: ['mcq'], hoc: true, tra: true, n: 12 },
    'ca-lid': { title: 'Ca mổ mô phỏng: Mi mắt (quặm mi, sụp mi)', decks: ['hoc-ca-lid'], types: ['mcq', 'tf'], hoc: true, sim: 'lid', n: 12 },
    'ca-iol': { title: 'Ca mổ mô phỏng: Treo IOL vào củng mạc', decks: ['hoc-ca-iol'], types: ['mcq', 'tf'], hoc: true, sim: 'iol', n: 12 },
    'ca-buck': { title: 'Ca mổ mô phỏng: Độn củng mạc', decks: ['hoc-ca-buck'], types: ['mcq', 'tf'], hoc: true, sim: 'buck', n: 12 },
    'ca-stra': { title: 'Ca mổ mô phỏng: Phẫu thuật lác', decks: ['hoc-ca-stra'], types: ['mcq', 'tf'], hoc: true, sim: 'stra', n: 12 },
    'ca-lri': { title: 'Ca mổ mô phỏng: Rạch giảm loạn thị (LRI)', decks: ['hoc-ca-lri'], types: ['mcq', 'tf'], hoc: true, sim: 'lri', n: 12 },
    'ca-kera': { title: 'Ca mổ mô phỏng: Ghép giác mạc', decks: ['hoc-ca-kera'], types: ['mcq', 'tf'], hoc: true, sim: 'kera', n: 12 },
    'ca-pter': { title: 'Ca mổ mô phỏng: Mộng thịt', decks: ['hoc-ca-pter'], types: ['mcq', 'tf'], hoc: true, sim: 'pter', n: 12 },
    'ca-vit': { title: 'Ca mổ mô phỏng: Cắt dịch kính', decks: ['hoc-ca-vit'], types: ['mcq', 'tf'], hoc: true, sim: 'vit', n: 12 },
    'ca-glau': { title: 'Ca mổ mô phỏng: Glôcôm', decks: ['hoc-ca-glau'], types: ['mcq', 'tf'], hoc: true, sim: 'glau', n: 12 },
    'ca-phaco': { title: 'Ca mổ mô phỏng: Phaco', decks: ['hoc-ca-phaco'], types: ['mcq', 'tf'], hoc: true, sim: 'phaco', n: 12 },
    'mat-g': { title: 'Cỡ G và thông số', decks: ['hoc-mat-gd', 'hoc-mat-g'], types: ['mcq', 'tf', 'match'], hoc: true, n: 15 },
    'mat-ca': { title: 'Các ca mổ MANI tham gia', decks: ['hoc-mat-ca'], types: ['mcq', 'tf', 'match'], hoc: true },
    'mat-map': { title: 'Sản phẩm theo vùng mắt', decks: ['hoc-mat-map'], types: ['mcq', 'tf', 'match'], hoc: true, n: 8 },
    'mat-pt': { title: 'Sản phẩm theo ca mổ', decks: ['hoc-mat-pt'], types: ['mcq', 'tf', 'match'], hoc: true, n: 8 },
    'dao-vs': { title: 'Vì sao dùng dao này trong ca mổ', decks: ['hoc-dao-vs'], types: ['mcq', 'tf'], hoc: true, n: 12 },
    'chi-vs': { title: 'Vì sao dùng chỉ này trong ca mổ', decks: ['hoc-chi-vs'], types: ['mcq', 'tf'], hoc: true, n: 12 },
    'vp-vs': { title: 'Vì sao dùng dụng cụ vi phẫu này', decks: ['hoc-vp-vs'], types: ['mcq', 'tf'], hoc: true, n: 10 },
    'dao-ct': { title: 'Cấu tạo dao', decks: ['hoc-dao-ct', 'dao-ts'], parts: { 'dao-ts': [10, 15] }, types: ['mcq', 'tf'] }
  };
  Object.keys(EXTRA_L).forEach(function (id) { EXTRA_L[id].id = id; });
  if (BASE_L['dao-6']) BASE_L['dao-6'].parts = { 'dao-ts': [0, 10] };
  if (BASE_L['mat-4']) BASE_L['mat-4'].parts = { 'gl-phauthuat': [0, 15] };
  if (BASE_L['dao-nho']) BASE_L['dao-nho'].title = 'Nhìn hình nhớ 8 dòng dao';
  if (BASE_L['dao-1']) BASE_L['dao-1'].title = 'Mã các dòng dao';
  function dk(l) { return l.decks.filter(function (id) { return BY_ID[id]; }); }
  function buildPath() {
    LESSON_BY = {};
    PATH.forEach(function (ch) {
      var lay = LAYOUT[ch.id];
      if (lay) {
        if (lay.title) ch.title = lay.title;
        if (lay.sub) ch.sub = lay.sub;
        if (lay.free) ch.free = true;
        var all = lay.ids.map(function (id) { return BASE_L[id] || EXTRA_L[id]; }).filter(Boolean);
        ch.lessons = all.filter(function (l) { return dk(l).length; });
        ch.hidden = all.filter(function (l) { return l.hoc && !dk(l).length; }).length;
      }
      ch.lessons.forEach(function (l, i) { l.chapter = ch; l.index = i; LESSON_BY[l.id] = l; });
    });
  }
  buildPath();
  var app = document.getElementById('app');

  /* ================= Lưu trữ ================= */
  var KEY = 'mani-hoc-nhan-khoa-v1';
  var store = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  function defaults() {
    store.known = store.known || {};
    store.weak = store.weak || {};
    store.stars = store.stars || {};
    store.xp = store.xp || 0;
    store.days = store.days || {};
    store.streak = store.streak || { n: 0, last: null, best: 0 };
    store.badges = store.badges || {};
    store.log = store.log || [];
    store.chest = store.chest || {};
    store.seen = store.seen || {};
    store.fold = store.fold || {};
    store.region = store.region || {};
    store.answers = store.answers || { right: 0, total: 0 };
    if (store.sound === undefined) store.sound = true;
    store.goal = store.goal || 50;
  }
  defaults();
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* hết bộ nhớ */ } }
  function save() { saveLocal(); schedulePush(); }
  function cardKey(deck, card) { return deck.id + '|' + card.front; }
  function isKnown(deck, card) { return !!store.known[cardKey(deck, card)]; }
  function setKnown(deck, card, v) {
    if (v) store.known[cardKey(deck, card)] = 1; else delete store.known[cardKey(deck, card)];
    save();
  }
  function knownCount(deck) { return deck.cards.filter(function (c) { return isKnown(deck, c); }).length; }

  /* ================= Tiện ích ================= */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function fill(tpl, front, back) { return tpl.split('{front}').join(front).split('{back}').join(back); }
  function dkey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function today() { return dkey(new Date()); }
  function dayDiff(a, b) {
    function p(s) { var x = s.split('-'); return new Date(+x[0], +x[1] - 1, +x[2]).getTime(); }
    return Math.round((p(b) - p(a)) / 86400000);
  }
  function short(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function norm(s) { return String(s).toUpperCase().replace(/[\s\-.·_/]/g, ''); }
  function fmtDate(t) {
    var d = new Date(t);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ================= Biểu tượng (SVG) ================= */
  var IC = {
    flame: '<path d="M12 2c1 3.5-1.6 5.2-1.6 8 0 1.3.9 2.3 2.1 2.3 1.6 0 2.4-1.4 2-3.4 2.6 1.9 4.5 4.6 4.5 7.6A7 7 0 0 1 12 23a7 7 0 0 1-7-6.5c0-4.6 3.5-6.9 5-9.6.7-1.3 1.5-3 2-4.9z" fill="currentColor"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9l4-6z" fill="currentColor"/><path d="M2 9h20M9 3l3 6 3-6M12 9v13" stroke="#fff" stroke-opacity=".45" stroke-width="1.3" fill="none"/>',
    star: '<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill="currentColor"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="2.4" fill="none"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
    mute: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z" fill="currentColor"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" stroke="currentColor" stroke-width="2" fill="none"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="9" cy="9.5" r="1.8" fill="currentColor"/><path d="M4 18l5-5 3.5 3.5L16 13l4 5" stroke="currentColor" stroke-width="2" fill="none"/>',
    grid: '<rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor"/><rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity=".6"/><rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity=".6"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    key: '<rect x="2" y="6" width="20" height="12" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M6 10h1M10 10h1M14 10h1M18 10h0M7 14h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    order: '<path d="M10 6h11M10 12h11M10 18h11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 4.5h1.5V9M3.5 9h3M3.5 13.5c0-1 .8-1.5 1.5-1.5s1.5.5 1.5 1.3c0 1.2-3 2.2-3 3.7h3" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    target: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
    tf: '<circle cx="8" cy="12" r="6" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5.5 12l1.8 1.8 3.2-3.6" stroke="currentColor" stroke-width="2" fill="none"/><path d="M15 8l6 8M21 8l-6 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    trophy: '<path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5H3.5a3.5 3.5 0 0 0 4 4M17 5h3.5a3.5 3.5 0 0 1-4 4" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10 13h4v4h-4zM7 21h10v-2.5H7z" fill="currentColor"/>',
    chest: '<path d="M3 10h18v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20z" fill="currentColor"/><path d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5" fill="currentColor" opacity=".75"/><rect x="10" y="9" width="4" height="5" rx="1" fill="#fff"/>',
    home: '<path d="M3 11l9-7.5 9 7.5V21h-6v-6H9v6H3z" fill="currentColor"/>',
    cards: '<rect x="6" y="2.5" width="14" height="17" rx="2.5" fill="currentColor" opacity=".55"/><rect x="3" y="5" width="14" height="17" rx="2.5" fill="currentColor"/>',
    bell: '<path d="M12 2.5a6 6 0 0 0-6 6v4.2L4 16.5h16l-2-3.8V8.5a6 6 0 0 0-6-6z" fill="currentColor"/><path d="M9.5 18.5a2.5 2.5 0 0 0 5 0z" fill="currentColor"/>',
    user: '<circle cx="12" cy="8" r="4.5" fill="currentColor"/><path d="M3.5 21.5a8.5 8.5 0 0 1 17 0z" fill="currentColor"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
    retry: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    chev: '<path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(name, size, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" aria-hidden="true">' + (IC[name] || '') + '</svg>';
  }

  /* ================= Âm thanh ================= */
  var audio = null;
  function tone(freq, start, dur, type, vol) {
    if (!store.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t = audio.currentTime + start;
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* trình duyệt không hỗ trợ */ }
  }
  var sfx = {
    ok: function () { tone(660, 0, 0.12, 'sine'); tone(990, 0.09, 0.22, 'sine'); },
    bad: function () { tone(220, 0, 0.22, 'triangle', 0.16); tone(180, 0.12, 0.25, 'triangle', 0.14); },
    tap: function () { tone(520, 0, 0.05, 'sine', 0.06); },
    done: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.25, 'sine', 0.16); }); }
  };

  /* ================= Hiệu ứng ================= */
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas');
    cv.className = 'confetti';
    document.body.appendChild(cv);
    var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight, ctx = cv.getContext('2d');
    var colors = ['#F2C230', '#2F78B7', '#23956A', '#D2556B', '#6A55CF', '#D9822B'];
    var ps = [];
    for (var i = 0; i < 140; i++) {
      ps.push({ x: w / 2 + (Math.random() - 0.5) * w * 0.3, y: h * 0.35, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 13 - 4,
        s: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: rnd(colors) });
    }
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, w, h);
      ps.forEach(function (p) {
        p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (t - t0 < 2600) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }
  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 2200);
    setTimeout(function () { el.remove(); }, 2700);
  }

  /* ================= Cấp độ, chuỗi ngày, huy hiệu ================= */
  var LEVELS = [[0, 'Tập sự'], [150, 'Học viên'], [400, 'Sale nhãn khoa'], [800, 'Tư vấn viên'], [1500, 'Chuyên gia sản phẩm'], [3000, 'Bậc thầy MANI']];
  function level(xp) {
    var i = 0;
    while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
    var next = LEVELS[i + 1];
    return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], to: next ? next[0] : null };
  }
  function streakNow() {
    var s = store.streak;
    if (!s.last) return 0;
    return dayDiff(s.last, today()) <= 1 ? s.n : 0;
  }
  function todayXP() { return store.days[today()] || 0; }
  function addXP(n) {
    store.xp += n;
    var t = today();
    store.days[t] = (store.days[t] || 0) + n;
    var s = store.streak;
    if (s.last !== t) {
      s.n = (s.last && dayDiff(s.last, t) === 1) ? s.n + 1 : 1;
      s.last = t;
      s.best = Math.max(s.best || 0, s.n);
    }
    save();
  }
  function chapterDone(ch) { return ch.lessons.every(function (l) { return (store.stars[l.id] || 0) > 0; }); }
  var BADGES = [
    { id: 'first', name: 'Khởi động', desc: 'Hoàn thành bài học đầu tiên', ic: 'bolt', c: '#2F78B7',
      test: function () { return Object.keys(store.stars).length > 0; } },
    { id: 'perfect', name: 'Hoàn hảo', desc: 'Một bài không sai câu nào', ic: 'star', c: '#E0A800',
      test: function () { return store.log.some(function (l) { return l.mistakes === 0 && l.total >= 5; }); } },
    { id: 's3', name: 'Chuỗi 3 ngày', desc: 'Học 3 ngày liên tiếp', ic: 'flame', c: '#E8590C',
      test: function () { return (store.streak.best || 0) >= 3; } },
    { id: 's7', name: 'Chuỗi 7 ngày', desc: 'Học 7 ngày liên tiếp', ic: 'flame', c: '#C92A2A',
      test: function () { return (store.streak.best || 0) >= 7; } },
    { id: 'xp500', name: '500 XP', desc: 'Tích luỹ 500 điểm kinh nghiệm', ic: 'gem', c: '#6A55CF',
      test: function () { return store.xp >= 500; } },
    { id: 'xp1500', name: '1.500 XP', desc: 'Tích luỹ 1.500 điểm kinh nghiệm', ic: 'gem', c: '#4C3BAA',
      test: function () { return store.xp >= 1500; } },
    { id: 'eye', name: 'Hiểu mắt', desc: 'Trả lời đúng cả 14 cấu trúc nhãn cầu', ic: 'eye', c: '#D2556B',
      test: function () { return EYE.every(function (p) { return store.known['mat-cautruc|' + p.vi]; }); } }
  ].concat(PATH.map(function (ch) {
    return { id: 'ch-' + ch.id, name: ch.title, desc: 'Hoàn thành chặng ' + ch.title, ic: 'trophy', c: ch.color,
      test: function () { return chapterDone(ch); } };
  }));
  function checkBadges() {
    var got = [];
    BADGES.forEach(function (b) {
      if (!store.badges[b.id] && b.test()) { store.badges[b.id] = Date.now(); got.push(b); }
    });
    if (got.length) save();
    return got;
  }

  /* ================= Thanh trên ================= */
  function updateTop() {
    var st = document.getElementById('st-streak'), xp = document.getElementById('st-xp'), snd = document.getElementById('st-sound');
    if (st) st.innerHTML = icon('flame', 20) + '<b>' + streakNow() + '</b>';
    if (xp) xp.innerHTML = icon('gem', 18) + '<b>' + store.xp + '</b>';
    if (snd) snd.innerHTML = icon(store.sound ? 'sound' : 'mute', 20);
    var me = document.getElementById('st-me'); if (me) me.innerHTML = avatarHTML(32);
  }
  function setNav(name) {
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === name); });
    document.body.classList.remove('in-lesson');
    updateTop();
  }
  function render(html) { app.innerHTML = html; window.scrollTo(0, 0); }

  /* ================= Sơ đồ nhãn cầu (SVG, mặt cắt dọc, phía trước bên trái) ================= */
  var EYE_PTS = {
    cornea: [152, 200], ac: [180, 160], pupil: [204, 200], iris: [204, 247], pc: [213, 166], lens: [238, 222],
    ciliary: [223, 133], conj: [242, 76], sclera: [445, 296], retina: [444, 120], macula: [464, 192],
    optic: [545, 233], vitreous: [340, 205], muscle: [470, 38]
  };
  /* Điểm phụ chỉ để tô sáng trong phần lý thuyết (không dùng cho bài chạm vào hình) */
  var EYE_X = {
    limbus: { p: [197, 119], vi: 'Vùng rìa' }, angle: { p: [211, 133], vi: 'Góc tiền phòng' },
    parsplana: { p: [244, 100], vi: 'Pars plana' }, choroid: { p: [318, 343], vi: 'Hắc mạc' }
  };
  var EYE_RG = [
    { id: 'dao', name: 'Dao', where: 'Giác mạc, vùng rìa, củng mạc', parts: ['cornea', 'limbus', 'sclera'], c: '#D2556B', ic: 'knife',
      pub: [['dao-ma'], ['dao-ungdung'], ['dao-ts']] },
    { id: 'chi', name: 'Chỉ khâu', where: 'Từ giác mạc đến da mi', parts: ['cornea', 'conj', 'sclera', 'muscle'], c: '#2F78B7', ic: 'thread',
      pub: [['chi-loai'], ['chi-phauthuat'], ['kim-dau'], ['kim-cong']] },
    { id: 'moc', name: 'Móc mở vùng bè', where: 'Góc tiền phòng', parts: ['angle'], c: '#1F9D8B', ic: 'hook',
      pub: [['vp-ud', /móc|vùng bè/i], ['cn-viphau', /móc/i]] },
    { id: 'trocar', name: 'Trocar Kit', where: 'Pars plana', parts: ['parsplana'], c: '#E08A2E', ic: 'port', pub: [] },
    { id: 'kim', name: 'Kìm vi phẫu', where: 'Võng mạc', parts: ['retina', 'macula'], c: '#6A55CF', ic: 'forceps',
      pub: [['vi-phau', /^M(?!TH)/], ['vp-ud', /kìm/i], ['cn-viphau', /kìm/i]] },
    { id: 'mp', name: 'Kìm đính da Manipler', where: 'Ngoại khoa, đóng da', parts: [], c: '#5B6B7C', ic: 'staple',
      pub: [['mp-sp'], ['mp-dd'], ['mp-ts']] }
  ];
  function eyeName(id) { return EYE_BY[id] ? EYE_BY[id].vi : (EYE_X[id] ? EYE_X[id].vi : id); }
  function eyeSVG(opts) {
    opts = opts || {};
    var labels = opts.labels, mark = opts.mark || {};
    var s = '<svg class="eye-svg" viewBox="125 15 475 375" role="img" aria-label="Sơ đồ mặt cắt nhãn cầu">' +
      '<path d="M290 58 Q420 28 575 36" stroke="#C9706E" stroke-width="20" fill="none" stroke-linecap="round"/>' +
      '<path d="M290 342 Q420 372 575 364" stroke="#C9706E" stroke-width="20" fill="none" stroke-linecap="round"/>' +
      '<path d="M462 226 L590 246" stroke="#E8C15A" stroke-width="34" stroke-linecap="round"/>' +
      '<circle cx="330" cy="200" r="150" fill="#FBF9F4" stroke="#C8D3DD" stroke-width="2"/>' +
      '<circle cx="330" cy="200" r="137" fill="#E4F1FA"/>' +
      '<path d="M247.6 82.6 A143.5 143.5 0 1 1 247.6 317.4" stroke="#9C4A55" stroke-width="4" fill="none"/>' +
      '<path d="M250 86 A139 139 0 1 1 250 314" stroke="#E07E8C" stroke-width="5" fill="none"/>' +
      '<ellipse cx="465" cy="192" rx="5" ry="9" fill="#B23A48"/>' +
      '<path d="M200 125 A81.25 81.25 0 0 0 200 275 L206 275 L206 125 Z" fill="#D3EAF7"/>' +
      '<path d="M200 125 A81.25 81.25 0 0 0 200 275" stroke="#6FAFD3" stroke-width="7" fill="none"/>' +
      '<path d="M197.5 123.5 A153 153 0 0 1 277.7 56.2 M197.5 276.5 A153 153 0 0 0 277.7 343.8" stroke="#5DB87A" stroke-width="4" fill="none"/>' +
      '<polygon points="206,126 236,116 224,152" fill="#B87333"/><polygon points="206,274 236,284 224,248" fill="#B87333"/>' +
      '<rect x="199" y="128" width="9" height="58" rx="4" fill="#7A5230"/><rect x="199" y="214" width="9" height="58" rx="4" fill="#7A5230"/>' +
      '<ellipse cx="229" cy="200" rx="20" ry="52" fill="#FFF4CC" stroke="#E2C25E" stroke-width="2.5"/>';
    var top = '', pts = {};
    Object.keys(EYE_PTS).forEach(function (id) { pts[id] = EYE_PTS[id]; });
    Object.keys(EYE_X).forEach(function (id) { if (mark[id]) pts[id] = EYE_X[id].p; });
    Object.keys(pts).forEach(function (id) {
      var p = pts[id], cls = mark[id] || '';
      if (labels || cls) {
        s += '<g class="eye-pt ' + cls + '" data-part="' + id + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>';
        if (cls === 'good' || (labels && cls === 'sel')) {
          var lx = p[0] + 13, anchor = 'start';
          if (p[0] > 420) { lx = p[0] - 13; anchor = 'end'; }
          top += '<g class="eye-pt ' + cls + '"><text x="' + lx + '" y="' + (p[1] + 5) + '" text-anchor="' + anchor + '">' + esc(eyeName(id)) + '</text></g>';
        }
        s += '</g>';
      }
    });
    return s + top + '</svg>';
  }
  function eyeNearest(svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    var best = null, bd = 1e9;
    Object.keys(EYE_PTS).forEach(function (id) {
      var q = EYE_PTS[id], d = Math.pow(q[0] - p.x, 2) + Math.pow(q[1] - p.y, 2);
      if (d < bd) { bd = d; best = id; }
    });
    return bd < 75 * 75 ? best : null;
  }

  /* ===== Sơ đồ phóng to bán phần trước (góc trên của mặt cắt dọc, giác mạc bên trái) ===== */
  var ZOOM_PTS = {
    cornea: [62, 190], limbus: [148, 34], conj: [251, 15], sclera: [346, 26], ac: [120, 210], angle: [178, 64],
    iris: [194, 190], pupil: [200, 262], pc: [218, 135], lens: [268, 245], ciliary: [224, 76], parsplana: [295, 44],
    retina: [400, 60], vitreous: [355, 200]
  };
  var ZOOM_X = { trab: [176, 58], schlemm: [172, 47], zonule: [252, 132], capsule: [262, 175], choroid: [375, 41] };
  var PART_VI = { limbus: 'Vùng rìa', angle: 'Góc tiền phòng', parsplana: 'Pars plana', choroid: 'Hắc mạc', trab: 'Vùng bè',
    schlemm: 'Ống Schlemm', zonule: 'Dây chằng Zinn', capsule: 'Bao thủy tinh thể' };
  var ZOOM_ONLY = { limbus: 1, angle: 1, trab: 1, schlemm: 1, zonule: 1, capsule: 1, parsplana: 1, pc: 1 };
  function partName(id) { return EYE_BY[id] ? EYE_BY[id].vi : (PART_VI[id] || id); }
  function wantZoom(parts) {
    if (!parts || !parts.length) return false;
    return parts.some(function (p) { return ZOOM_ONLY[p]; }) && parts.every(function (p) { return ZOOM_PTS[p] || ZOOM_X[p]; });
  }
  function zoomSVG(opts) {
    opts = opts || {};
    var mark = opts.mark || {};
    var s = '<svg class="eye-svg zoom" viewBox="0 0 420 300" role="img" aria-label="Sơ đồ phóng to bán phần trước nhãn cầu">' +
      '<path d="M44 300 Q54 132 158 56 Q275 30 420 40 L420 300 Z" fill="#DDEEFA"/>' +
      '<path d="M270 176.4 Q300 110 330 45 L420 48 L420 300 L313.8 300 A52 115 0 0 0 270 176.4 Z" fill="#EEF3F8"/>' +
      '<path d="M30 300 Q40 120 150 40 L158 56 Q54 132 44 300 Z" fill="#D3EAF7" stroke="#6FAFD3" stroke-width="2"/>' +
      '<path d="M150 40 Q270 8 420 16 L420 40 Q275 30 158 56 Z" fill="#FBF9F4" stroke="#C8D3DD" stroke-width="2"/>' +
      '<path d="M152 36 Q270 2 420 8" stroke="#5DB87A" stroke-width="3" fill="none"/>' +
      '<path d="M330 42 Q375 40 420 43" stroke="#9C4A55" stroke-width="4" fill="none"/>' +
      '<path d="M345 47 Q382 45 420 48" stroke="#E07E8C" stroke-width="5" fill="none"/>' +
      '<path d="M186 52 Q260 38 330 39 L330 45 Q290 46 258 50 Q246 70 240 86 Q234 97 222 92 Q206 82 192 68 Z" fill="#B87333"/>' +
      '<path d="M226 92 L252 178 M236 94 L262 175 M246 90 L272 177" stroke="#C9A96E" stroke-width="1.5"/>' +
      '<ellipse cx="262" cy="290" rx="52" ry="115" fill="#FFF4CC" stroke="#E2C25E" stroke-width="2.5"/>' +
      '<path d="M188 70 Q192 150 196 228 L206 228 Q204 150 200 72 Z" fill="#7A5230"/>' +
      '<path d="M164 58 L188 64" stroke="#C59A3D" stroke-width="5" stroke-dasharray="2 2"/>' +
      '<ellipse cx="172" cy="47" rx="6" ry="3.5" fill="#7FB3D5" stroke="#3C7FAE" stroke-width="1.5"/>';
    var top = '';
    Object.keys(ZOOM_PTS).concat(Object.keys(ZOOM_X)).forEach(function (id) {
      var p = ZOOM_PTS[id] || ZOOM_X[id], cls = mark[id] || '';
      if (!ZOOM_PTS[id] && !cls) return;
      if (opts.labels || cls) {
        s += '<g class="eye-pt ' + cls + '" data-part="' + id + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="8"/></g>';
        if (cls === 'good' || (opts.labels && cls === 'sel')) {
          var lx = p[0] + 12, anchor = 'start';
          if (p[0] > 300) { lx = p[0] - 12; anchor = 'end'; }
          top += '<g class="eye-pt ' + cls + '"><text x="' + lx + '" y="' + (p[1] + 18) + '" text-anchor="' + anchor + '">' + esc(partName(id)) + '</text></g>';
        }
      }
    });
    return s + top + '</svg>';
  }
  function zoomNearest(svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    var best = null, bd = 1e9;
    Object.keys(ZOOM_PTS).forEach(function (id) {
      var q = ZOOM_PTS[id], d = Math.pow(q[0] - p.x, 2) + Math.pow(q[1] - p.y, 2);
      if (d < bd) { bd = d; best = id; }
    });
    return bd < 60 * 60 ? best : null;
  }
  /* Video "Nhãn khoa trực quan" trên Training Hub, phát đúng đoạn theo mốc thời gian */
  var VIDEO_BASE = 'https://manimedicalhanoi.github.io/Training-Hub/media/eye-surgery-explained/';
  var VIDEOS = { ep01: ['ep01-ban-phan-truoc', 'Tập 1 · Bán phần trước'], ep02: ['ep02-ban-phan-sau', 'Tập 2 · Bán phần sau'] };
  function secs(t) { var a = String(t).split(':').map(Number); return a.length === 2 ? a[0] * 60 + a[1] : +a[0]; }
  function videoHTML(v) {
    var m = /^(\w+)\s+([\d:.]+)\s*-\s*([\d:.]+)/.exec(v || ''), e = m && VIDEOS[m[1]];
    if (!e) return '';
    return '<figure class="th-video"><video controls playsinline preload="none" poster="' + VIDEO_BASE + e[0] + '.jpg" src="' + VIDEO_BASE + e[0] + '.mp4#t=' + secs(m[2]) + ',' + secs(m[3]) + '"></video>' +
      '<figcaption>Video Nhãn khoa trực quan · ' + esc(e[1]) + ' · đoạn ' + esc(m[2]) + '–' + esc(m[3]) + '</figcaption></figure>';
  }

  /* ================= Tạo bài tập ================= */
  var TYPE_NAME = {
    mcq: ['Chọn đáp án', 'book'], pic: ['Nhìn hình đoán', 'image'], choosepic: ['Chọn hình đúng', 'grid'],
    match: ['Ghép cặp', 'link'], tf: ['Đúng hay sai?', 'tf'], type: ['Gõ mã', 'key'], recall: ['Nhớ dao', 'key'], order: ['Sắp xếp', 'order'], diagram: ['Chạm vào hình', 'target']
  };
  function cardsOf(lesson, deck) {
    var c = deck.cards, p = lesson && ((lesson.parts && lesson.parts[deck.id]) || lesson.part);
    if (p) c = c.slice(p[0], p[1]);
    return c;
  }
  function picLabel(deck, c) {
    if (deck.picLabel === 'front') return c.front;
    if (deck.picLabel === 'both') return c.front + ' · ' + c.back;
    return c.back;
  }
  function distractors(deck, card, field, pool) {
    if (field === 'back' && card.wrong) return shuffle(card.wrong).slice(0, 3);
    var ans = card[field], out = [];
    shuffle(pool || deck.cards).concat(shuffle(deck.cards)).forEach(function (c) {
      if (field === 'front' && c.back === card.back) return;
      var v = c[field];
      if (v !== ans && out.indexOf(v) < 0) out.push(v);
    });
    return out.slice(0, 3);
  }
  function matchable(cards) {
    var ok = cards.filter(function (c) { return c.front.length <= 48 && c.back.length <= 48 && !c.wrong; });
    return uniq(ok.map(function (c) { return c.back; })).length >= 4 && uniq(ok.map(function (c) { return c.front; })).length >= 4 ? ok : null;
  }
  function weight(deck, card) {
    var w = 1 + (store.weak[cardKey(deck, card)] || 0) * 2;
    if (!isKnown(deck, card)) w += 1;
    return w * (0.5 + Math.random());
  }

  function makeEx(type, deck, card, lesson) {
    var ex = { type: type, deck: deck, card: card, lesson: lesson };
    var pool = lesson ? cardsOf(lesson, deck) : deck.cards;
    if (pool.length < 4) pool = deck.cards;
    if (type === 'recall') {
      var seenC = {};
      ex.text = 'Đây là dao gì? Màu cán, tên và chức năng chính?';
      ex.colors = shuffle(deck.cards.filter(function (c) { if (!c.recall || seenC[c.recall.color]) return false; seenC[c.recall.color] = 1; return true; })
        .map(function (c) { return { name: c.recall.color, hex: c.recall.hex }; }));
      return ex;
    }
    if (type === 'mcq') {
      var backs = {}, fronts = {};
      deck.cards.forEach(function (c) { backs[c.back] = (backs[c.back] || 0) + 1; fronts[c.front] = (fronts[c.front] || 0) + 1; });
      var rev = deck.rq && !card.wrong && backs[card.back] === 1 && fronts[card.front] === 1 && Math.random() < 0.35;
      ex.text = !rev && card.ask ? card.ask : fill(rev ? deck.rq : deck.q, card.front, card.back);
      ex.answer = rev ? card.front : card.back;
      ex.options = shuffle([ex.answer].concat(distractors(deck, card, rev ? 'front' : 'back', pool)));
    } else if (type === 'pic') {
      var withImg = deck.cards.filter(function (c) { return c.img && c !== card; });
      ex.text = deck.pic;
      ex.answer = picLabel(deck, card);
      var others = uniq(shuffle(withImg).map(function (c) { return picLabel(deck, c); })).filter(function (o) { return o !== ex.answer; });
      ex.options = shuffle([ex.answer].concat(others.slice(0, 3)));
    } else if (type === 'choosepic') {
      var imgs = deck.cards.filter(function (c) { return c.img && c !== card; });
      ex.text = 'Chọn hình đúng: ' + picLabel(deck, card);
      ex.answer = card.img;
      ex.options = shuffle([card.img].concat(shuffle(imgs).slice(0, 3).map(function (c) { return c.img; })));
    } else if (type === 'tf') {
      var truth = Math.random() < 0.5;
      var wrongs = distractors(deck, card, 'back', pool);
      if (!wrongs.length) truth = true;
      ex.shown = truth ? card.back : rnd(wrongs);
      ex.truth = truth;
      var tq = card.ask || card.front;
      ex.text = /\?\s*$/.test(tq) ? tq + ' Trả lời: ' + ex.shown : fill(deck.tf || '{front}: {back}', tq, ex.shown);
      ex.answer = truth ? 'Đúng' : 'Sai';
    } else if (type === 'type') {
      ex.text = 'Gõ mã của: ' + card.back;
      var acc = [];
      deck.cards.forEach(function (c) {
        if (c.back === card.back) c.front.split(/·|\/|,/).forEach(function (x) { if (x.trim()) acc.push(norm(x.trim())); });
      });
      ex.accept = acc;
      ex.answer = card.front;
    } else if (type === 'match') {
      var cand = matchable(pool) || matchable(deck.cards);
      var picked = [], seenB = {}, seenF = {};
      [card].concat(shuffle(cand)).forEach(function (c) {
        if (picked.length < 4 && cand.indexOf(c) >= 0 && !seenB[c.back] && !seenF[c.front]) { picked.push(c); seenB[c.back] = 1; seenF[c.front] = 1; }
      });
      ex.pairs = picked;
      ex.left = shuffle(picked.map(function (c, i) { return { i: i, t: c.front }; }));
      ex.right = shuffle(picked.map(function (c, i) { return { i: i, t: c.back }; }));
      ex.text = 'Ghép mỗi mục bên trái với ý đúng bên phải';
    } else if (type === 'diagram') {
      var part = EYE_BY[card.part];
      ex.part = card.part;
      ex.zoom = !!card.zoom;
      ex.text = 'Chạm vào: ' + partName(card.part);
      ex.sub = card.hint || (card.hoc ? 'Gợi ý: ' + card.back : (part && !card.zoom ? part.en : ''));
      ex.answer = partName(card.part);
    }
    return ex;
  }
  function makeOrder(seq, lesson) {
    var items = seq.items.map(function (it, i) { return { i: i, t: it.t, d: it.d }; });
    if (seq.pick && items.length > seq.pick) items = shuffle(items).slice(0, seq.pick).sort(function (a, b) { return a.i - b.i; });
    var pool = shuffle(items);
    if (pool.every(function (x, i) { return x === items[i]; })) pool.reverse();
    return { type: 'order', seq: seq, lesson: lesson, deck: null, card: null, items: items, pool: pool, text: seq.prompt };
  }
  function supports(type, deck, card, lesson) {
    if (type === 'mcq' || type === 'tf') return true;
    if (type === 'pic' || type === 'choosepic') return !!(deck.pic && card.img);
    if (type === 'type') return !!deck.code;
    if (type === 'recall') return !!card.recall;
    if (type === 'diagram') return !!(lesson && lesson.diagram && card.part && (card.zoom ? ZOOM_PTS[card.part] : EYE_PTS[card.part]));
    if (type === 'match') return !!matchable(cardsOf(lesson, deck)) && card.front.length <= 48 && card.back.length <= 48 && !card.wrong;
    return false;
  }

  function buildLesson(lesson, opts) {
    opts = opts || {};
    var n = opts.n || lesson.n || 9;
    var q = [], entries = [], used = {};
    dk(lesson).forEach(function (id) {
      var d = BY_ID[id];
      cardsOf(lesson, d).forEach(function (c) { entries.push({ deck: d, card: c, w: weight(d, c) }); });
    });
    entries.sort(function (a, b) { return b.w - a.w; });
    function take(type) {
      var i, e;
      for (i = 0; i < entries.length; i++) {
        e = entries[i];
        if (!used[cardKey(e.deck, e.card)] && supports(type, e.deck, e.card, lesson)) { used[cardKey(e.deck, e.card)] = 1; return e; }
      }
      for (i = 0; i < entries.length; i++) { if (supports(type, entries[i].deck, entries[i].card, lesson)) return entries[i]; }
      return null;
    }
    (lesson.seq || []).forEach(function (sid) { if (SEQ_BY[sid]) q.push(makeOrder(SEQ_BY[sid], lesson)); });
    if (lesson.diagram) {
      for (var di = 0; di < 3; di++) { var ed = take('diagram'); if (ed) q.push(makeEx('diagram', ed.deck, ed.card, lesson)); }
    }
    if (lesson.types.indexOf('match') >= 0) { var em = take('match'); if (em) q.push(makeEx('match', em.deck, em.card, lesson)); }
    var rest = lesson.types.filter(function (t) { return t !== 'match' && t !== 'diagram' && t !== 'order'; });
    if (!rest.length) rest = ['mcq'];
    var guard = 0;
    while (q.length < n && guard++ < 300) {
      var t = rnd(rest);
      var e2 = take(t);
      if (!e2) { rest = rest.filter(function (x) { return x !== t; }); if (!rest.length) break; continue; }
      q.push(makeEx(t, e2.deck, e2.card, lesson));
    }
    return shuffle(q);
  }

  /* ================= Trang Học (lộ trình) ================= */
  function lessonImg(l) {
    var ds = dk(l);
    for (var i = 0; i < ds.length; i++) {
      var c = cardsOf(l, BY_ID[ds[i]]).filter(function (x) { return x.img; })[0];
      if (c) return c.img;
    }
    return null;
  }
  /* Mọi bài trong tab Học đều mở sẵn: học theo thứ tự gợi ý, nhưng xem trước bài nào cũng được */
  function unlocked(l) { return !!l; }
  function starsHTML(n, size) {
    var s = '';
    for (var i = 1; i <= 3; i++) s += '<span class="st' + (i <= n ? ' on' : '') + '">' + icon('star', size || 14) + '</span>';
    return s;
  }
  function ringSVG(pct, color, size) {
    var r = 15.5, c = 2 * Math.PI * r;
    return '<svg viewBox="0 0 36 36" width="' + size + '" height="' + size + '" class="ring"><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4"/>' +
      '<circle cx="18" cy="18" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (c * Math.min(pct, 1)).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 18 18)"/></svg>';
  }
  function orderedPath() {
    var f = focusIds();
    return PATH.filter(function (c) { return f.indexOf(c.id) >= 0; }).sort(function (a, b) { return f.indexOf(a.id) - f.indexOf(b.id); })
      .concat(PATH.filter(function (c) { return f.indexOf(c.id) < 0; }));
  }
  function currentLesson() {
    var cur = null;
    orderedPath().some(function (ch) { return ch.lessons.some(function (l) { if (!store.stars[l.id] && unlocked(l)) { cur = l; return true; } return false; }); });
    return cur;
  }

  function home(scrollTo) {
    setNav('home');
    var lv = level(store.xp), tx = todayXP(), goal = store.goal;
    var lvPct = lv.to ? (store.xp - lv.from) / (lv.to - lv.from) : 1;
    var current = currentLesson();
    var nm = firstName(), html = '<a class="greet" href="#/ho-so">' + avatarHTML(42) + '<span><b>' + (nm ? 'Chào ' + esc(nm) + '!' : 'Chào bạn!') + '</b>' +
      '<small>' + (roleOf() ? esc(roleOf().label) + (prof().region ? ' · ' + esc(prof().region) : '') : 'Chạm để thêm tên, vai trò, khu vực') + '</small></span>' +
      (auth ? '' : (CFG.SYNC_URL ? '<em class="greet-cta">Đăng nhập</em>' : '')) + '</a>';
    if (remindDue()) html += '<div class="remind">' + icon('bell', 22) + '<span><b>Đến giờ học rồi' + (nm ? ', ' + esc(nm) : '') + '!</b> Còn ' + (store.goal - todayXP()) + ' XP để đạt mục tiêu hôm nay.</span></div>';
    html += '<section class="hero">' +
      '<div class="hero-main"><div class="lv-badge">' + lv.n + '</div><div class="lv-info"><span>Cấp ' + lv.n + '</span><b>' + esc(lv.name) + '</b>' +
      '<div class="xpbar"><i style="width:' + Math.round(lvPct * 100) + '%"></i></div>' +
      '<small>' + (lv.to ? store.xp + ' / ' + lv.to + ' XP' : store.xp + ' XP · cấp cao nhất') + '</small></div></div>' +
      '<div class="hero-goal">' + ringSVG(tx / goal, '#F2C230', 66) + '<div class="goal-txt"><b>' + Math.min(tx, goal) + '/' + goal + '</b><span>XP hôm nay</span></div></div>' +
      '</section>';
    if (current) {
      html += '<a class="continue" href="#/' + (seen(current) ? 'bai/' : 'ly-thuyet/') + current.id + '" style="--c:' + current.chapter.color + '">' +
        '<span class="cont-ic">' + icon('bolt', 22) + '</span><span class="cont-t"><small>Học tiếp · ' + (seen(current) ? 'Kiểm tra' : 'Lý thuyết') + '</small><b>' + esc(current.title) + '</b><em>' + esc(current.chapter.title) + '</em></span>' +
        '<span class="cont-go">Bắt đầu</span></a>';
    }
    html += '<a class="ck-feature" href="#/chi-khau"><span>🪡</span><span><b>Làm chủ chỉ khâu</b><small>6 bước có hình, chơi chọn mã như thật</small></span><em>Học</em></a>';
    html += Install.installed() ? '' : '<div class="install-card"><img src="icons/icon-192.png" alt="" width="44" height="44"><div><b>Tải app về điện thoại</b>Mở nhanh từ màn hình chính, học cả khi không có mạng.</div><button class="btn small" data-install>Tải app</button></div>';

    var foc = focusIds();
    orderedPath().forEach(function (ch, ci) {
      var n = ch.lessons.length, done = ch.lessons.filter(function (l) { return store.stars[l.id]; }).length;
      var open = isOpen(ch, current), allDone = chapterDone(ch);
      var cover = ch.eye ? '<div class="ch-cover eye">' + eyeSVG() + '</div>' :
        (ch.cover ? '<div class="ch-cover"><img src="' + esc(ch.cover) + '" alt="" loading="lazy"></div>' : '<div class="ch-cover ic">' + icon('book', 54) + '</div>');
      html += '<section class="chapter' + (open ? ' open' : ' folded') + '" style="--c:' + ch.color + ';--d:' + (ci * 0.05) + 's" id="ch-' + ch.id + '">' +
        '<button class="ch-head" data-fold="' + ch.id + '" aria-expanded="' + open + '"><div class="ch-text"><span class="ch-kicker">Chặng ' + (ci + 1) + ' · ' + done + '/' + n + ' bài' +
        (allDone ? ' · Hoàn thành' : '') + (foc.indexOf(ch.id) >= 0 ? ' · Ưu tiên cho bạn' : '') + '</span>' +
        '<h2>' + esc(ch.title) + '</h2>' + (open ? '<p>' + esc(ch.sub) + '</p>' : '') +
        '<div class="ch-bar"><i style="width:' + Math.round(100 * done / Math.max(n, 1)) + '%"></i></div></div>' + cover +
        '<span class="ch-fold">' + icon('chev', 18) + '</span></button>';
      if (open) {
        html += '<div class="ch-body"><div class="ch-steps"><span>' + icon('book', 14) + ' Lý thuyết</span><i></i><span>' + icon('target', 14) + ' Kiểm tra</span><i></i>' +
          '<span>' + icon('cards', 14) + ' Ôn tập</span><i></i><span>' + icon('chest', 14) + ' Kiểm tra chặng</span></div>' +
          '<div class="hs-wrap"><button class="hs-btn prev" aria-label="Xem bài trước" hidden>‹</button><button class="hs-btn next" aria-label="Xem bài sau" hidden>›</button><div class="ls-strip" data-strip>';
        ch.lessons.forEach(function (l, i) {
          var st = store.stars[l.id] || 0, op = unlocked(l), isCur = current === l, im = lessonImg(l), sn = seen(l);
          html += '<div class="lcard' + (st ? ' done' : '') + (op ? '' : ' locked') + (isCur ? ' current' : '') + '" style="--i:' + i + '">' +
            '<a class="lc-main" href="' + (op ? '#/' + (sn ? 'bai/' : 'ly-thuyet/') + l.id : '#/khoa') + '">' +
            '<span class="lc-no">' + (i + 1) + '</span>' + (isCur ? '<span class="lc-now">Học tiếp</span>' : '') +
            '<span class="lc-pic">' + (op ? (im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : icon(l.diagram || /^mat/.test(l.id) ? 'eye' : 'book', 34)) : icon('lock', 28)) + '</span>' +
            '<b>' + esc(l.title) + '</b><span class="lc-stars">' + starsHTML(st, 13) + '</span></a>' +
            '<div class="lc-steps">' +
            '<a class="lc-step' + (sn ? ' ok' : '') + '" href="' + (op ? '#/ly-thuyet/' + l.id : '#/khoa') + '">' + (sn ? icon('check', 12) : '1') + ' Lý thuyết</a>' +
            '<a class="lc-step' + (st ? ' ok' : '') + (sn ? '' : ' wait') + '" href="' + (op ? '#/bai/' + l.id : '#/khoa') + '">' + (st ? icon('check', 12) : '2') + ' Kiểm tra</a>' +
            '</div></div>';
        });
        html += '</div></div>';
        if (ch.hidden) {
          html += '<div class="ch-lock">' + icon('lock', 16) + '<span>' +
            (HOC.state === 'loading' || (auth && !HOC.state) ? 'Đang tải ' + ch.hidden + ' bài nội bộ…' :
              ch.hidden + ' bài nội bộ chỉ hiện khi quản lý cấp quyền' + (auth ? '' : ' và bạn đã đăng nhập')) + '</span></div>';
        }
        var kn = 0, tot = 0;
        chapterCards(ch).forEach(function (x) { tot++; if (isKnown(x.d, x.c)) kn++; });
        html += '<div class="ch-end">' +
          '<a class="ce-card review" href="#/on-the/' + ch.id + '">' + icon('cards', 26) + '<b>Ôn tập chặng</b><span>' + kn + '/' + tot + ' thẻ đã thuộc</span>' +
          '<i class="ce-bar"><em style="width:' + Math.round(100 * kn / Math.max(tot, 1)) + '%"></em></i></a>' +
          '<a class="ce-card test' + (store.chest[ch.id] ? ' opened' : '') + '" href="#/on-chang/' + ch.id + '">' +
          icon('chest', 26) + '<b>Kiểm tra chặng</b><span>' + (store.chest[ch.id] ? 'Đã đạt · làm lại để ôn' : '20 câu · đạt 80% mở rương +50 XP') + '</span></a>' +
          '</div></div>';
      }
      html += '</section>';
    });
    html += '<p class="foot-note">Nội dung từ ' + esc(META.source || 'MMH Wiki') + ', cập nhật ' + esc(META.updated || '') + '.</p>';
    render(html);
    Install.bind(app);
    app.querySelectorAll('[data-fold]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-fold'), ch = PATH.filter(function (c) { return c.id === id; })[0];
        store.fold[id] = isOpen(ch, currentLesson()) ? 'closed' : 'open'; saveLocal(); sfx.tap();
        var y = window.scrollY; home(); window.scrollTo(0, y);
        if (store.fold[id] === 'open') { var el = document.getElementById('ch-' + id); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); }
      });
    });
    app.querySelectorAll('[data-strip]').forEach(function (st) {
      var c = st.querySelector('.lcard.current') || st.querySelector('.lcard:not(.done)');
      if (c) st.scrollLeft = Math.max(0, c.offsetLeft - 16);
      hScroll(st);
    });
    if (scrollTo) {
      var el = document.getElementById('ch-' + scrollTo);
      if (el) el.scrollIntoView({ block: 'start' });
    }
    loadHoc();
  }
  /* Hàng cuộn ngang trên máy tính: nút ‹ ›, giữ chuột kéo, thanh cuộn mảnh (điện thoại vẫn vuốt như cũ) */
  function hScroll(st) {
    var wrap = st.parentNode, prev = wrap.querySelector('.hs-btn.prev'), next = wrap.querySelector('.hs-btn.next');
    function upd() { if (!st.isConnected) return; var m = st.scrollWidth - st.clientWidth; prev.hidden = st.scrollLeft <= 4; next.hidden = m <= 4 || st.scrollLeft >= m - 4; }
    function go(d) { st.scrollBy({ left: d * Math.max(st.clientWidth * 0.8, 170), behavior: 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    st.addEventListener('scroll', upd, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(upd).observe(st);
    upd();
    var down = null, moved = false;
    st.addEventListener('dragstart', function (e) { e.preventDefault(); });
    st.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = { x: e.clientX, l: st.scrollLeft, id: e.pointerId }; moved = false; });
    st.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x;
      if (!moved && Math.abs(dx) > 6) { moved = true; st.classList.add('dragging'); try { st.setPointerCapture(down.id); } catch (er) { /* bỏ qua */ } }
      if (moved) st.scrollLeft = down.l - dx;
    });
    function end() { if (!down) return; down = null; if (moved) setTimeout(function () { st.classList.remove('dragging'); moved = false; }, 0); }
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('click', function (e) { if (st.classList.contains('dragging')) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  function seen(l) { return !!(store.seen[l.id] || store.stars[l.id]); }
  function isOpen(ch, cur) {
    var f = store.fold[ch.id];
    if (f) return f === 'open';
    return cur ? cur.chapter === ch : ch === orderedPath()[0];
  }
  function chapterCards(ch) {
    var out = [], used = {};
    ch.lessons.forEach(function (l) {
      dk(l).forEach(function (id) {
        var d = BY_ID[id];
        cardsOf(l, d).forEach(function (c) { var k = cardKey(d, c); if (!used[k]) { used[k] = 1; out.push({ d: d, c: c }); } });
      });
    });
    return out;
  }

  /* ================= Nội dung học thêm từ thẻ NoiBo (chỉ giữ trong bộ nhớ) ================= */
  var HOC = { state: '' }; // '' | loading | ok | denied | off
  var HOC_Q = {
    'mat-truoc': ['{front} là gì?', 'Cấu trúc nào là: {back}?'], 'mat-sau': ['{front} là gì?', 'Cấu trúc nào là: {back}?'],
    'mat-ca': ['{front} là gì?', 'Ca mổ nào: {back}?'], 'mat-map': ['{front} làm việc ở vùng nào của mắt?', 'Sản phẩm nào dùng ở: {back}?'],
    'mat-pt': ['Ca {front} dùng những nhóm sản phẩm MANI nào?', null], 'dao-ct': ['{front} là gì?', null],
    'mat-gd': ['{front}', null, '{front} → {back}'],
    'dao-vs': ['{front} dùng để làm gì?', 'Dao nào: {back}?'], 'chi-vs': ['Chỉ {front} dùng để làm gì?', 'Mã chỉ nào: {back}?'], 'vp-vs': ['{front} dùng để làm gì?', 'Dụng cụ nào: {back}?'],
    'mat-g': ['Cỡ {front} có đường kính khoảng bao nhiêu?', 'Cỡ nào có đường kính khoảng {back}?', 'Cỡ {front} có đường kính khoảng {back}']
  };
  function hocDecks(rows) {
    var by = {};
    (rows || []).forEach(function (x) {
      var f = {};
      String(x.c || '').split('\n').forEach(function (ln) { var mm = /^([^:]{1,20}):\s*(.*)$/.exec(ln); if (mm) f[mm[1].trim()] = mm[2].trim(); });
      var o = /^Ôn · ([\w-]+) · (.+)$/.exec(x.g || '');
      if (o) {
        var oid = 'on-' + o[1];
        var od = by[oid] || (by[oid] = { id: oid, title: 'Ôn vùng · ' + o[2], group: 'Ôn theo vùng mắt', desc: '', q: '{front}', rq: null, tf: '{front} → {back}', cards: [], on: o[1] });
        var oc = { front: x.t, back: f['Đúng'] || '', detail: f['Giải thích'] || '', src: f['Căn cứ'] || '' };
        if (f['Sai']) oc.wrong = f['Sai'].split(/\s*\|\s*/).filter(Boolean);
        if (oc.front && oc.back && oc.wrong && oc.wrong.length) od.cards.push(oc);
        return;
      }
      var sq = /^Thứ tự · ([\w-]+)$/.exec(x.g || '');
      if (sq) {
        var items = String(x.c || '').split('\n').map(function (ln) { var mm2 = /^\s*\d+\)\s*(.+?)(?:\s*::\s*(.+))?$/.exec(ln); return mm2 ? { t: mm2[1], d: mm2[2] || '' } : null; }).filter(Boolean);
        if (items.length >= 3) (by.__seq || (by.__seq = [])).push({ id: 'nb-' + sq[1] + '-' + (by.__seq ? by.__seq.length : 0), lesson: sq[1], prompt: x.t, items: items });
        return;
      }
      if (simRows(by, x, f)) return;
      var m = /^Học · ([\w-]+) · (.+)$/.exec(x.g || ''); if (!m) return;
      var id = 'hoc-' + m[1], q = HOC_Q[m[1]] || ['{front} là gì?', null];
      var d = by[id] || (by[id] = { id: id, title: m[2], group: 'Bài học nội bộ', desc: '', q: q[0], rq: q[1], tf: '{front}: {back}', cards: [], hoc: true });
      if (q[2]) d.tf = q[2];
      var c = { front: x.t, back: f['Nghĩa'] || '', detail: f['Chi tiết'] || '', en: f['Tiếng Anh'] || '', src: f['Căn cứ'] || '', tbl: [f['Bảng'], f['Bảng 2']].filter(Boolean) };
      if (f['Vị trí']) c.parts = f['Vị trí'].split(/\s*,\s*/);
      if (f['Hình']) c.img = f['Hình'];
      if (f['Hỏi']) c.ask = f['Hỏi'];
      else if (/\?\s*$/.test(c.front)) c.ask = c.front;
      if (f['Chạm']) { c.part = f['Chạm']; c.zoom = /gần|phóng/i.test(f['Sơ đồ'] || '') || !!ZOOM_ONLY[c.part]; c.hoc = true; }
      if (f['Gợi ý chạm']) c.hint = f['Gợi ý chạm'];
      if (/gần|phóng/i.test(f['Sơ đồ'] || '')) c.zoomVis = true;
      if (f['Video']) c.video = f['Video'];
      if (/^có$/i.test(f['Chỉ hỏi'] || '')) c.quizOnly = true;
      c.facts = ['Ở đâu', 'Dùng ở ca', 'Đặc điểm', 'Chức năng', 'Vì sao chọn', 'Giúp gì cho bác sĩ', 'Trong ca mổ', 'Sản phẩm MANI', 'Lưu ý', 'Hỏi bác sĩ'].filter(function (k) { return f[k]; }).map(function (k) { return [k, f[k]]; });
      if (f['Sai']) c.wrong = f['Sai'].split(/\s*\|\s*/).filter(Boolean);
      if (c.front && c.back) d.cards.push(c);
    });
    return by;
  }
  function loadHoc() {
    if (!auth || !window.ManiApp || HOC.state === 'loading' || HOC.state === 'ok' || HOC.state === 'denied') return;
    if (HOC.state === 'off' && Date.now() - HOC.at < 60000) return;
    HOC.state = 'loading'; HOC.at = Date.now();
    window.ManiApp.internal().then(function (r) {
      if (!r || !r.ok) { HOC.state = r && r.denied ? 'denied' : 'off'; return; }
      var by = hocDecks(r.rows);
      (by.__seq || []).forEach(function (sq) {
        SEQ_BY[sq.id] = sq;
        var L2 = EXTRA_L[sq.lesson];
        if (L2 && (L2.seq || []).indexOf(sq.id) < 0) (L2.seq = L2.seq || []).push(sq.id);
      });
      delete by.__seq;
      Object.keys(by.__sim || {}).forEach(function (k) { SIM[k] = by.__sim[k]; });
      delete by.__sim;
      traBuild(by);
      Object.keys(by).forEach(function (id) {
        if (!by[id].cards.length) return;
        if (by[id].on) { BY_ID[id] = by[id]; return; }
        DECKS = DECKS.filter(function (d) { return d.id !== id; }).concat([by[id]]);
        BY_ID[id] = by[id];
      });
      HOC.state = 'ok';
      buildPath();
    }, function () { HOC.state = 'off'; }).then(function () {
      if (L || T || S) return;
      var h = location.hash.replace(/^#\/?/, '');
      if (h === '') { var y = window.scrollY; home(); window.scrollTo(0, y); }
      else if (/^(bai|ly-thuyet)\//.test(h) && HOC.wait) { HOC.wait = 0; route(); }
      else if (/^(on-tap|vung\/)/.test(h)) { var y2 = window.scrollY; route(); window.scrollTo(0, y2); }
    });
  }

  /* ================= Ca mổ mô phỏng: xem từng bước như đứng cạnh bác sĩ =================
     Nội dung từng bước lấy từ thẻ NoiBo (nhóm "Ca mổ · <id> · <tên>"). Ở đây chỉ có hình vẽ và khung hiển thị. */
  var SIM = {};
  var SIM_IMG = [[/^33(09|1[2-7])/, 'img/chi/p-pp.webp'], [/^33[68]\d/, 'img/chi/p-nylon-lid.webp'], [/^MLR/, 'img/dao/mlr-knife.webp'], [/^MSP/, 'img/dao/msp-knife.webp'], [/^MST/, 'img/dao/mst-knife.webp'], [/SH\b/, 'img/dao/msl-sh.webp'], [/AB\b/, 'img/dao/msl-ab.webp'],
    [/^MSL/, 'img/dao/msl-knife.webp'], [/^MRS/, 'img/dao/mrs-knife.webp'], [/^MCU|^MCD|^MCS/, 'img/dao/mcu-knife.webp'], [/^MDP/, 'img/dao/mdp.webp'],
    [/^MTH|^Móc/, 'img/nhan-khoa/hook-product.webp'], [/^MGL/, 'img/dao/mgl-knife.webp'], [/^Trocar/, 'img/dao/trocar.webp'], [/^MVR/, 'img/dao/mvr-knife.webp'], [/^MRD|^MSQ|^MIL|^Kìm/, 'img/nhan-khoa/forceps-product.webp'], [/^2090|^1490|PGA/, 'img/chi/p-pga.webp'], [/^3370|Polyester/, 'img/chi/p-pes.webp'], [/^MCB/, 'img/dao/mcb.webp'], [/^2890|^3391/, 'img/chi/p-pga.webp'], [/^14[5-9]\dP|^24[5-9]\dL|^1470|^2450|Polypropylene/, 'img/chi/p-pp.webp'], [/^28\d\d|^38\d\d|^4359|Lụa/, 'img/chi/p-silk.webp'], [/^14\d\d|^20\d\d|Nylon/, 'img/chi/p-nylon.webp']];
  function simImg(code) { for (var i = 0; i < SIM_IMG.length; i++) if (SIM_IMG[i][0].test(code)) return SIM_IMG[i][1]; return ''; }
  var C0 = { x: 160, y: 110 }, PT = { side: [124, 48, 60], main: [88, 110, 0] };
  function tool(kind, at, cls, from) {
    var p = PT[at] || at, body;
    if (kind === 'msp') body = '<path d="M0 0 L-9 -3 L-9 3 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-40" y="-1.2" width="31" height="2.4" fill="#9aa5b1"/><rect x="-92" y="-4" width="52" height="8" rx="3" fill="#5d6b7a"/>';
    else if (kind === 'msl') body = '<path d="M0 0 L-7 -6 L-15 -6 L-15 6 L-7 6 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-44" y="-1.4" width="29" height="2.8" fill="#9aa5b1"/><rect x="-96" y="-4" width="52" height="8" rx="3" fill="#5d6b7a"/>';
    else if (kind === 'can') body = '<rect x="-60" y="-1.3" width="60" height="2.6" rx="1.3" fill="#b9c2cc" stroke="#7d8894" stroke-width=".5"/><rect x="-92" y="-4.5" width="32" height="9" rx="3" fill="#8fb3d6"/>';
    else if (kind === 'phaco') body = '<rect x="-70" y="-3" width="70" height="6" rx="2" fill="#d7dde3" stroke="#7d8894" stroke-width=".6"/><rect x="-70" y="-4.5" width="40" height="9" rx="3" fill="#a9bccd"/><rect x="-104" y="-7" width="36" height="14" rx="5" fill="#5d6b7a"/>';
    else if (kind === 'chop') body = '<path d="M0 0 l2 5" stroke="#7d8894" stroke-width="2" stroke-linecap="round"/><rect x="-62" y="-1.1" width="62" height="2.2" fill="#9aa5b1"/><rect x="-94" y="-3.5" width="32" height="7" rx="3" fill="#7a8796"/>';
    else if (kind === 'ia') body = '<rect x="-66" y="-2.6" width="66" height="5.2" rx="2.4" fill="#d7dde3" stroke="#7d8894" stroke-width=".6"/><circle cx="-4" cy="0" r="1.2" fill="#5d6b7a"/><rect x="-100" y="-6" width="36" height="12" rx="5" fill="#6f8aa3"/>';
    else if (kind === 'inj') body = '<path d="M0 -3 L-10 -5 L-10 5 L0 3 Z" fill="#e7ebef" stroke="#7d8894" stroke-width=".6"/><rect x="-80" y="-6" width="70" height="12" rx="4" fill="#eef2f6" stroke="#9aa5b1"/><rect x="-104" y="-3" width="26" height="6" rx="2" fill="#9aa5b1"/>';
    else if (kind === 'mlr') body = '<path d="M0 0 L-6 -2 L-6 2 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><path d="M-6 -5 L-30 -6 L-30 6 L-6 5 Z" fill="#f4f6f8" stroke="#9aa5b1" stroke-width=".8"/><rect x="-104" y="-4" width="76" height="8" rx="3" fill="#f4f6f8" stroke="#9aa5b1" stroke-width=".8"/>';
    else if (kind === 'mdp') body = '<path d="M0 0 L-9 -3 L-9 3 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-12" y="-5" width="3" height="10" rx="1" fill="#5d6b7a"/><rect x="-44" y="-1.2" width="32" height="2.4" fill="#9aa5b1"/><rect x="-96" y="-4" width="52" height="8" rx="3" fill="#5d6b7a"/>';
    else if (kind === 'mcu') body = '<path d="M0 0 Q-4 -7 -12 -7 L-12 7 Q-4 7 0 0 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-44" y="-1.4" width="32" height="2.8" fill="#9aa5b1"/><rect x="-96" y="-4" width="52" height="8" rx="3" fill="#5d6b7a"/>';
    else if (kind === 'mgl') body = '<circle cx="-5" cy="0" r="5.5" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-40" y="-1.4" width="30" height="2.8" fill="#9aa5b1"/><rect x="-92" y="-4" width="52" height="8" rx="3" fill="#7a5a3c"/>';
    else if (kind === 'needle') body = '<path d="M0 0 A12 12 0 0 1 -20 -4" fill="none" stroke="#7d8894" stroke-width="1.8" stroke-linecap="round"/><path d="M-20 -4 q-30 -20 -70 -10" fill="none" stroke="#1f2733" stroke-width="1"/><rect x="-60" y="2" width="44" height="5" rx="2" fill="#9aa5b1" transform="rotate(-20)"/>';
    else if (kind === 'vit') body = '<rect x="-150" y="-1.6" width="150" height="3.2" fill="#b9c2cc" stroke="#7d8894" stroke-width=".5"/><rect x="-7" y="-1.6" width="3" height="1.5" fill="#1f2733"/><rect x="-190" y="-5" width="40" height="10" rx="3" fill="#5d6b7a"/>';
    else if (kind === 'light') body = '<rect x="-150" y="-1.2" width="150" height="2.4" fill="#d7dde3" stroke="#7d8894" stroke-width=".5"/><rect x="-186" y="-4" width="36" height="8" rx="3" fill="#2a6f97"/>';
    else if (kind === 'forc' || kind === 'forcL') { var fl = kind === 'forcL' ? 196 : 150; body = '<path d="M0 -2.2 L-9 -1 M0 2.2 L-9 1" stroke="#5d6b7a" stroke-width="1.5" stroke-linecap="round"/><rect x="-' + fl + '" y="-1.4" width="' + (fl - 8) + '" height="2.8" fill="#b9c2cc" stroke="#7d8894" stroke-width=".5"/><rect x="-' + (fl + 46) + '" y="-6" width="46" height="12" rx="4" fill="#3c4a5a"/>'; }
    else if (kind === 'hook') body = '<path d="M-8 0 q8 0 8 6" fill="none" stroke="#5d6b7a" stroke-width="1.8" stroke-linecap="round"/><rect x="-140" y="-1.1" width="132" height="2.2" fill="#9aa5b1"/><rect x="-172" y="-3.5" width="32" height="7" rx="3" fill="#7a8796"/>';
    return '<g transform="translate(' + p[0] + ',' + p[1] + ') rotate(' + (p[2] || 0) + ')"><g class="' + cls + '" style="--from:' + (from || -70) + 'px">' + body + '</g></g>';
  }
  function eyeTop(o) {
    o = o || {};
    var pr = o.dil ? 46 : 30, s = '<rect width="320" height="220" fill="#1f2733"/><circle cx="160" cy="110" r="102" fill="#f5f0ea"/>' +
      '<g opacity=".35" stroke="#d98a8a" stroke-width=".8" fill="none"><path d="M70 70 q20 10 30 30"/><path d="M250 150 q-18 -6 -28 -26"/><path d="M80 160 q16 -4 26 -20"/></g>' +
      '<circle cx="160" cy="110" r="74" fill="#e9f3f8" stroke="#c4b4a0" stroke-width="2"/>' +
      '<g class="' + (o.pupAnim ? 'sim-dilate' : '') + '"><circle cx="160" cy="110" r="70" fill="#7b5a3d"/>' +
      '<g stroke="#5e432c" stroke-width="1" opacity=".55">' + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) { var r1 = pr + 2, r2 = 68, c = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180); return '<line x1="' + (160 + r1 * c).toFixed(1) + '" y1="' + (110 + r1 * si).toFixed(1) + '" x2="' + (160 + r2 * c).toFixed(1) + '" y2="' + (110 + r2 * si).toFixed(1) + '"/>'; }).join('') + '</g>' +
      '<circle class="sim-pupil" cx="160" cy="110" r="' + pr + '" fill="#121417"/></g>';
    if (o.cat) s += '<circle class="' + (o.catCls || '') + '" cx="160" cy="110" r="' + (pr - 3) + '" fill="#d9c79a" opacity=".85"/>';
    if (o.nuc) s += o.nuc;
    s += '<ellipse cx="138" cy="88" rx="16" ry="9" fill="#fff" opacity=".28" transform="rotate(-30 138 88)"/>';
    if (o.spec) s += '<g class="sim-fade d1" fill="none" stroke="#9aa5b1" stroke-width="3" stroke-linecap="round"><path d="M80 34 q80 -30 160 0"/><path d="M80 186 q80 30 160 0"/></g>';
    return s;
  }
  function lbl(x, y, t, anchor, cls) { return '<text class="sim-lbl ' + (cls || '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '">' + esc(t) + '</text>'; }
  function cut(at, len, cls) {
    var p = PT[at], a = Math.atan2(p[1] - 110, p[0] - 160), d = len / 2 / 74;
    var x1 = 160 + 74 * Math.cos(a - d), y1 = 110 + 74 * Math.sin(a - d), x2 = 160 + 74 * Math.cos(a + d), y2 = 110 + 74 * Math.sin(a + d);
    return '<path class="sim-draw ' + (cls || '') + '" pathLength="1" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A74 74 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="#d6453d" stroke-width="3.2" stroke-linecap="round"/>';
  }
  function crossBase() {
    return '<rect width="320" height="150" fill="#f1f8fc"/>' +
      '<path d="M0 112 Q120 40 320 22 L320 52 Q130 72 20 150 L0 150 Z" fill="#d8e9f3" stroke="#93b3c6" stroke-width="1.2"/>' +
      '<path d="M0 112 Q14 104 26 100 L40 150 L0 150 Z" fill="#efe9e1" stroke="#cdbfae"/>' +
      '<rect x="200" y="132" width="120" height="8" rx="4" fill="#7b5a3d"/>' +
      lbl(250, 16, 'Mặt ngoài giác mạc', 'middle') + lbl(232, 44, 'Nhu mô', 'middle', 'mut') + lbl(268, 104, 'Tiền phòng', 'middle', 'mut') + lbl(4, 88, 'Vùng rìa', 'start', 'mut') + lbl(316, 147, 'Mống mắt', 'end', 'mut');
  }
  function vtool(kind, at, cls, from) { return tool(kind, at, cls, from).replace('<g transform=', '<g style="transform-box:view-box" transform='); }
  function sideP(a, long) { var rx = long ? 112 : 92, r = a * Math.PI / 180; return [Math.round((84 + rx + rx * Math.cos(r)) * 10) / 10, Math.round((110 + 92 * Math.sin(r)) * 10) / 10]; }
  function sideBase(o) {
    o = o || {};
    var L = !!o.long, rx = L ? 112 : 92, cx = 84 + rx, P = function (a) { return sideP(a, L).join(' '); };
    var s = '<rect width="320" height="220" fill="#f1f8fc"/>' +
      '<ellipse cx="' + cx + '" cy="110" rx="' + rx + '" ry="92" fill="#e4eff5" stroke="#d9cfc2" stroke-width="6"/>';
    if (o.gel !== 'off') s += '<ellipse class="' + (o.gelCls || '') + '" cx="' + (cx + 8) + '" cy="110" rx="' + (rx - 26) + '" ry="70" fill="#cfe3ee"/>';
    s += '<path d="M' + P(-118) + ' A' + (rx - 4) + ' 88 0 1 1 ' + P(118) + '" fill="none" stroke="#a5524a" stroke-width="2"/>' +
      '<path d="M' + sideP(-118, L).map(function (v, i) { return i ? v + 3 : v + 2; }).join(' ') + ' A' + (rx - 6) + ' 86 0 1 1 ' + sideP(118, L).map(function (v, i) { return i ? v - 3 : v + 2; }).join(' ') + '" fill="none" stroke="#e58b8b" stroke-width="3"/>' +
      '<circle cx="' + (cx + rx - 7) + '" cy="110" r="3.2" fill="#c0392b"/>' +
      '<rect x="' + (cx + rx - 2) + '" y="116" width="34" height="14" rx="3" fill="#e9c9a0" stroke="#cfa877"/>' +
      '<path d="M92.6 71.1 Q60 110 92.6 148.9" fill="#d8e9f3" stroke="#93b3c6" stroke-width="2"/>' +
      '<rect x="99" y="76" width="4" height="20" rx="1.5" fill="#7b5a3d"/><rect x="99" y="124" width="4" height="20" rx="1.5" fill="#7b5a3d"/>' +
      '<ellipse cx="113" cy="110" rx="9" ry="24" fill="#f3e6b8" stroke="#cdb36a"/>' +
      '<path d="M104 62 L122 50 L116 74 Z M104 158 L122 170 L116 146 Z" fill="#9a6b4f"/>';
    if (o.pp) s += '<g class="sim-pulse-soft"><path d="M' + P(-136) + ' A' + rx + ' 92 0 0 1 ' + P(-120) + ' M' + P(120) + ' A' + rx + ' 92 0 0 1 ' + P(136) + '" fill="none" stroke="#2a9d8f" stroke-width="8" stroke-linecap="round" opacity=".7"/></g>';
    return s;
  }
  function sideHub(a, long, cls) { var p = sideP(a, long), r = a + 180; return '<g style="transform-box:view-box" transform="translate(' + p[0] + ',' + p[1] + ') rotate(' + r + ')"><g class="' + (cls || '') + '"><rect x="-9" y="-3.5" width="16" height="7" rx="1.5" fill="#5d6b7a"/><rect x="-11" y="-2" width="4" height="4" fill="#ffd166"/></g></g>'; }
  function frontHubs(cls) {
    return [-40, -140, 140].map(function (a) { var r = a * Math.PI / 180, x = 160 + 88 * Math.cos(r), y = 110 + 88 * Math.sin(r); return '<g class="' + (cls || '') + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="#5d6b7a" stroke="#ffd166" stroke-width="1.5"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2" fill="#1f2733"/></g>'; }).join('');
  }
  function scleraZoom(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#e4eff5"/><rect x="0" y="22" width="320" height="8" fill="#f2c9c9" stroke="#e3a9a9" stroke-width=".6"/><rect x="0" y="30" width="320" height="40" fill="#efe9e1" stroke="#cdbfae"/>' +
      '<rect x="0" y="70" width="110" height="10" fill="#9a6b4f" opacity=".8"/><rect x="226" y="70" width="94" height="6" fill="#e58b8b"/>' +
      '<path d="M110 70 H226" stroke="#2a9d8f" stroke-width="5" opacity=".6"/>';
    if (o.track) s += '<path class="' + (o.trackCls || 'sim-draw') + '" pathLength="1" d="M128 22 L198 80" stroke="#d6453d" stroke-width="2.6" fill="none"/>';
    if (o.cannula) s += '<g class="' + (o.canCls || 'sim-fade d2') + '" style="transform-box:view-box" transform="translate(163,51) rotate(39.6)"><rect x="-44" y="-4" width="64" height="8" fill="#b9c2cc" stroke="#7d8894" stroke-width=".6"/><rect x="-52" y="-7" width="10" height="14" rx="2" fill="#5d6b7a"/></g>';
    if (o.closed) s += '<path d="M128 22 L198 80" stroke="#b18758" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>';
    if (o.sut) s += '<g class="sim-fade d2" stroke="#1f2733" stroke-width="1.8"><path d="M122 16 l10 10 M132 16 l-10 10"/><path d="M152 40 l10 10 M162 40 l-10 10"/></g>';
    return s + lbl(4, 18, 'Kết mạc', 'start', 'mut') + lbl(4, 54, 'Củng mạc', 'start', 'mut') + lbl(4, 96, 'Thể mi', 'start', 'mut') + lbl(168, 98, 'Pars plana', 'middle', 'ok') + lbl(316, 92, 'Võng mạc', 'end', 'mut') + lbl(316, 140, 'Buồng dịch kính', 'end', 'mut');
  }
  function supBase(o) {
    o = o || {};
    var s = '<rect width="320" height="220" fill="#1f2733"/><clipPath id="sbc"><circle cx="160" cy="110" r="104"/></clipPath><g clip-path="url(#sbc)"><rect width="320" height="220" fill="#f5f0ea"/>' +
      '<g opacity=".4" stroke="#d98a8a" stroke-width=".9" fill="none"><path d="M60 30 q30 30 40 70"/><path d="M250 26 q-24 40 -36 72"/><path d="M110 12 q20 30 18 60"/></g>';
    if (o.conj !== 'off') s += '<path class="' + (o.conjCls || '') + '" fill-rule="evenodd" d="M0 0H320V220H0Z M30 250a130 130 0 1 0 260 0a130 130 0 1 0 -260 0Z" fill="#e8a7a7" opacity=".28"/>';
    if (o.open) s += '<path class="' + (o.openCls || '') + '" d="M104 40 H216 V130 H104 Z" fill="#f5f0ea"/><path class="' + (o.openCls || '') + '" d="M100 30 Q160 18 220 30 L218 42 Q160 32 102 42 Z" fill="#e8a7a7"/>';
    if (o.mmc) s += '<g class="sim-mmc"><rect x="126" y="62" width="30" height="16" rx="3" fill="#fff" stroke="#cbd5df"/><rect x="164" y="60" width="30" height="16" rx="3" fill="#fff" stroke="#cbd5df"/></g>';
    s += '<circle cx="160" cy="250" r="130" fill="#e9f3f8" stroke="#c4b4a0" stroke-width="2"/><circle cx="160" cy="250" r="118" fill="#7b5a3d"/><circle cx="160" cy="250" r="44" fill="#121417"/>';
    if (o.pi) s += '<path class="' + (o.piCls || '') + '" d="M151 132 L169 132 L160 148 Z" fill="#121417"/>';
    if (o.flap === 'outline') s += '<path class="sim-draw d2" pathLength="1" d="M128 124 V72 H192 V124" fill="none" stroke="#d6453d" stroke-width="2.4"/>';
    if (o.flap === 'up' || o.flap === 'lift') s += '<rect x="128" y="72" width="64" height="52" fill="#e6d9c8"/>' + (o.ostomy ? '<rect class="' + (o.ostCls || '') + '" x="150" y="108" width="20" height="14" rx="2" fill="#121417"/>' : '') +
      '<g class="' + (o.flap === 'lift' ? 'sim-lift' : '') + '"><rect x="128" y="124" width="64" height="44" fill="#efe7dc" stroke="#bfae98" stroke-width="1.2"/></g>';
    if (o.flap === 'down') s += '<rect x="128" y="72" width="64" height="52" fill="#efe7dc" stroke="#bfae98" stroke-width="1.2"/>';
    if (o.sut) s += '<g class="' + (o.sutCls || '') + '" stroke="#1f2733" stroke-width="1.6"><path d="M127 70 l8 8 M135 70 l-8 8"/><path d="M185 70 l8 8 M193 70 l-8 8"/></g>';
    if (o.seep) s += '<g class="sim-fade d3" fill="#5aa9e6"><circle cx="124" cy="96" r="2.6"/><circle cx="196" cy="100" r="2.6"/><circle cx="160" cy="66" r="2.6"/></g>';
    if (o.conjSut) s += '<path class="sim-draw slow" pathLength="1" d="M104 130.6 A131 131 0 0 1 216 130.6" fill="none" stroke="#1f2733" stroke-width="1.6" stroke-dasharray="1 0"/><path class="sim-fade d3" d="M104 130.6 A131 131 0 0 1 216 130.6" fill="none" stroke="#1f2733" stroke-width="2" stroke-dasharray="3 5"/>';
    if (o.bleb) s += '<ellipse class="' + (o.blebCls || 'sim-grow') + '" cx="160" cy="88" rx="58" ry="34" fill="#9fd0f2" opacity=".45" stroke="#5aa9e6" stroke-width="1.5"/>';
    if (o.ctrl) s += '<path class="sim-draw" pathLength="1" d="M160 122 q0 10 0 20" stroke="#1f2733" stroke-width="1.6" fill="none"/><path class="sim-draw slow" pathLength="1" d="M160 142 Q172 180 168 230" stroke="#1f2733" stroke-width="1.2" fill="none"/>' +
      '<g class="sim-fade d3" fill="#ffd166" stroke="#ffd166" stroke-width="2.2"><path d="M196 150 v40"/><path d="M190 184 l6 10 l6 -10 z"/></g>';
    return s + '</g>';
  }
  function crossG(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#f1f8fc"/>' +
      '<rect x="0" y="40" width="140" height="44" fill="#efe9e1" stroke="#cdbfae"/><path d="M140 41 L320 50 L320 72 L140 83 Z" fill="#d8e9f3" stroke="#93b3c6"/>' +
      '<rect x="150" y="104" width="170" height="7" rx="3" fill="#7b5a3d"/>' +
      '<rect x="126" y="84" width="14" height="14" fill="#d9b38c" opacity=".8"/><path d="M126 88 h14 M126 92 h14 M126 96 h14 M130 84 v14 M135 84 v14" stroke="#b18758" stroke-width=".7"/>' +
      '<ellipse cx="116" cy="79" rx="8" ry="3.2" fill="#8fb3d6" stroke="#6a93b8"/>';
    if (!o.noConj) s += '<rect x="0" y="34" width="140" height="6" fill="#f2c9c9" stroke="#e3a9a9" stroke-width=".6"/>';
    if (o.groove) s += '<path class="sim-draw d2" pathLength="1" d="M70 40 V62" stroke="#d6453d" stroke-width="2.6"/>';
    if (o.dissect) s += '<path class="sim-draw d2" pathLength="1" d="M70 62 H126" stroke="#d6453d" stroke-width="2.6"/>';
    if (o.ostomy) s += '<rect class="sim-fade d1" x="122" y="62" width="20" height="38" fill="#f1f8fc"/>';
    if (o.natural) s += '<path class="sim-flow" d="M230 128 Q160 120 134 92 L118 80" fill="none" stroke="#5aa9e6" stroke-width="2.4"/><g stroke="#d6453d" stroke-width="3" stroke-linecap="round"><path d="M122 86 l10 10 M132 86 l-10 10"/></g>';
    if (o.flow) s += '<path class="sim-flow" d="M232 130 Q170 124 134 96 L134 66 L80 66 L64 40 L60 28" fill="none" stroke="#5aa9e6" stroke-width="2.4"/>';
    if (o.bleb) s += '<path class="' + (o.blebCls || 'sim-fade d2') + '" d="M8 34 Q56 -2 120 34 Z" fill="#9fd0f2" opacity=".6" stroke="#5aa9e6"/>';
    if (o.knife) s += o.knife;
    return s + lbl(40, 66, 'Củng mạc', 'start', 'mut') + lbl(258, 64, 'Giác mạc', 'middle', 'mut') + lbl(4, 30, 'Kết mạc', 'start', 'mut') + lbl(150, 96, 'Vùng bè', 'start', 'mut') + lbl(60, 98, 'Ống Schlemm', 'start', 'mut') + lbl(250, 140, 'Tiền phòng', 'middle', 'mut');
  }
  /* Mộng thịt: nhìn thẳng (mộng phía mũi, bên trái hình) và mặt cắt qua vùng rìa */
  var PT_BODY = 'M60 82 Q78 94 88 101 Q108 104 124 110 Q108 116 88 119 Q78 126 60 138 Z';
  var PT_BARE = 'M61 86 L88 101 L88 119 L61 134 Z';
  function ptTop(o) {
    o = o || {};
    var s = eyeTop({});
    if (o.spec) s += '<g fill="none" stroke="#9aa5b1" stroke-width="3" stroke-linecap="round"><path d="M80 34 q80 -30 160 0"/><path d="M80 186 q80 30 160 0"/></g>';
    if (o.bare) s += '<path class="' + (o.bareCls || '') + '" d="' + PT_BARE + '" fill="#fff4ea" stroke="#d6453d" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="3 2"/>';
    if (o.rough) s += '<g class="' + (o.roughCls || '') + '" fill="#c9b8a6">' + [[94, 106], [100, 113], [108, 108], [114, 111], [97, 116], [105, 104]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8"/>'; }).join('') + '</g>';
    if (o.pt) {
      s += '<g class="' + (o.ptCls || '') + '"><path d="' + PT_BODY + '" fill="#e9a0a0" opacity=".9" stroke="#c96f6f" stroke-width=".8"/>' +
        '<g stroke="#c0392b" stroke-width=".8" fill="none" opacity=".7"><path d="M62 92 Q86 102 116 108"/><path d="M62 110 Q90 110 120 110"/><path d="M62 128 Q86 118 116 112"/></g></g>';
      if (o.head) s += '<path class="sim-draw" pathLength="1" d="M124 110 Q108 104 90 101 M124 110 Q108 116 90 119" fill="none" stroke="#d6453d" stroke-width="2.4"/>';
    }
    if (o.donor) s += '<g style="transform-box:view-box" transform="rotate(38 228 40)"><rect class="' + (o.donorCls || 'sim-draw') + '" pathLength="1" x="206" y="30" width="44" height="22" fill="' + (o.donorEmpty ? '#fbf7f2' : 'none') + '" stroke="#d6453d" stroke-width="2"/>' +
      '<path d="M206 52 H250" stroke="#ffd166" stroke-width="3"/></g>';
    if (o.graft) s += '<g class="' + (o.graftCls || '') + '"><path d="' + PT_BARE + '" fill="#f3c7c0" stroke="#b07a72" stroke-width="1.2"/><path d="M88 101 V119" stroke="#ffd166" stroke-width="3"/></g>';
    if (o.move) s += '<path class="sim-draw slow" pathLength="1" d="M214 64 Q150 20 96 92" fill="none" stroke="#2f855a" stroke-width="2" stroke-dasharray="4 4"/><path class="sim-fade d2" d="M96 92 l2 -9 l6 6 z" fill="#2f855a"/>';
    if (o.sut) s += '<g class="' + (o.sutCls || '') + '" stroke="#1d4ed8" stroke-width="1.6">' + [[63, 88], [63, 132], [86, 103], [86, 117], [74, 95], [74, 125]].map(function (p) { return '<path d="M' + (p[0] - 3) + ' ' + (p[1] - 3) + ' l6 6 M' + (p[0] + 3) + ' ' + (p[1] - 3) + ' l-6 6"/>'; }).join('') + '</g>';
    if (o.bleed) s += '<g class="' + (o.bleedCls || '') + '" fill="#c0392b">' + [[70, 104], [78, 116], [68, 124]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2"/>'; }).join('') + '</g>';
    return s;
  }
  function ptCross(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#f1f8fc"/>' +
      '<rect x="0" y="62" width="150" height="56" fill="#efe9e1" stroke="#cdbfae"/>' +
      '<path d="M150 58 H320 V112 H150 Z" fill="#d8e9f3" stroke="#93b3c6"/>' +
      '<rect x="150" y="58" width="170" height="4" fill="#bcd6e6"/><path d="M150 62 H320" stroke="#4f79a1" stroke-width="1.4"/>';
    if (!o.bare && !o.graft) s += '<rect x="0" y="54" width="150" height="8" fill="#f6e3d3"/><rect x="0" y="48" width="150" height="6" fill="#f2c9c9"/>';
    if (o.bare) s += '<rect x="0" y="54" width="30" height="8" fill="#f6e3d3"/><rect x="0" y="48" width="30" height="6" fill="#f2c9c9"/>';
    if (o.fluid) s += '<ellipse class="sim-grow" cx="84" cy="56" rx="56" ry="6" fill="#9fd0f2" opacity=".85"/>';
    if (o.pt) {
      var lift = o.pt === 'lift';
      s += '<path class="' + (o.ptCls || '') + '" d="M0 30 Q110 28 150 44 ' + (lift ? 'Q176 30 214 14 L216 20 Q182 40 150 56' : 'Q196 52 236 58 L236 59 Q196 60 150 58') + ' L0 ' + (o.fluid ? 50 : 54) + ' Z" fill="#e9a0a0" stroke="#c96f6f" stroke-width=".8"/>';
    }
    if (o.plane) s += '<path class="sim-draw slow" pathLength="1" d="M236 61 H150" stroke="#d6453d" stroke-width="2" stroke-dasharray="4 3" fill="none"/>';
    if (o.rough) s += '<g class="' + (o.roughCls || '') + '" fill="#c9b8a6"><rect x="164" y="54" width="9" height="5" rx="2"/><rect x="186" y="55" width="7" height="4" rx="2"/><rect x="204" y="54" width="10" height="5" rx="2"/><rect x="226" y="55" width="6" height="4" rx="2"/></g>';
    if (o.graft) s += '<g class="' + (o.graftCls || '') + '"><rect x="0" y="54" width="30" height="8" fill="#f6e3d3"/><rect x="0" y="48" width="30" height="6" fill="#f2c9c9"/><rect x="30" y="55" width="120" height="7" fill="#f3c7c0" stroke="#b07a72" stroke-width=".8"/></g>';
    if (o.needle) s += '<path class="sim-draw slow" pathLength="1" d="M70 50 Q80 74 92 52" fill="none" stroke="#1d4ed8" stroke-width="2"/>';
    if (o.knife) s += o.knife;
    return s + lbl(4, 44, o.graft ? 'Mảnh ghép kết mạc' : o.bare ? 'Kết mạc' : 'Mộng thịt', 'start', 'mut') + lbl(60, 94, 'Củng mạc', 'start', 'mut') + lbl(258, 92, 'Giác mạc', 'middle', 'mut') + lbl(316, 76, 'Màng Bowman', 'end', 'mut') + lbl(150, 134, 'Vùng rìa', 'middle', 'mut') +
      '<path d="M150 112 V124" stroke="#93b3c6" stroke-width="1" stroke-dasharray="2 2"/>';
  }
  var MGL_X = '<path d="M0 0 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="5" y="-1.4" width="40" height="2.8" fill="#9aa5b1"/><rect x="45" y="-4" width="40" height="8" rx="3" fill="#7a5a3c"/>';
  /* Ghép giác mạc xuyên: nhìn thẳng và mặt cắt giác mạc */
  function kTop(o) {
    o = o || {};
    var s = eyeTop({});
    if (o.spec) s += '<g fill="none" stroke="#9aa5b1" stroke-width="3" stroke-linecap="round"><path d="M80 34 q80 -30 160 0"/><path d="M80 186 q80 30 160 0"/></g>';
    if (o.ring) s += '<circle cx="160" cy="110" r="90" fill="none" stroke="#8a96a3" stroke-width="5" class="' + (o.ringCls || '') + '"/>' +
      '<g class="' + (o.ringSutCls || '') + '" stroke="#1f2733" stroke-width="1.8">' + [45, 135, 225, 315].map(function (a) { var r = a * Math.PI / 180, x = 160 + 90 * Math.cos(r), y = 110 + 90 * Math.sin(r); return '<path d="M' + (x - 4).toFixed(1) + ' ' + (y - 4).toFixed(1) + ' l8 8 M' + (x + 4).toFixed(1) + ' ' + (y - 4).toFixed(1) + ' l-8 8"/>'; }).join('') + '</g>';
    if (o.cloud) s += '<circle class="' + (o.cloudCls || '') + '" cx="160" cy="110" r="' + (o.cloudR || 56) + '" fill="#e9e4dc" opacity=".92"/><circle class="' + (o.cloudCls || '') + '" cx="150" cy="104" r="20" fill="#f6f3ee" opacity=".8"/>';
    if (o.trep) s += '<circle class="sim-draw slow" pathLength="1" cx="160" cy="110" r="40" fill="none" stroke="#d6453d" stroke-width="2.6"/>';
    if (o.graft) s += '<g class="' + (o.graftCls || '') + '"><circle cx="160" cy="110" r="40" fill="#121417"/><circle cx="160" cy="110" r="40" fill="#cfe6f3" opacity=".22" stroke="#7fb2d1" stroke-width="1.6"/></g>';
    if (o.card) s += '<g class="' + (o.cardCls || '') + '" stroke="#1d4ed8" stroke-width="2.2">' + [270, 0, 90, 180].map(function (a) { var r = a * Math.PI / 180, x = 160 + 40 * Math.cos(r), y = 110 + 40 * Math.sin(r), nx = Math.cos(r) * 7, ny = Math.sin(r) * 7; return '<path d="M' + (x - nx).toFixed(1) + ' ' + (y - ny).toFixed(1) + ' L' + (x + nx).toFixed(1) + ' ' + (y + ny).toFixed(1) + '"/>'; }).join('') + '</g>';
    if (o.run) {
      var d = '';
      for (var i = 0; i < 24; i++) { var a1 = (i * 15 - 90) * Math.PI / 180, a2 = (i * 15 - 82) * Math.PI / 180; d += (i ? ' L' : 'M') + (160 + 34 * Math.cos(a1)).toFixed(1) + ' ' + (110 + 34 * Math.sin(a1)).toFixed(1) + ' L' + (160 + 47 * Math.cos(a2)).toFixed(1) + ' ' + (110 + 47 * Math.sin(a2)).toFixed(1); }
      s += '<path class="' + (o.runCls || 'sim-draw slow') + '" pathLength="1" d="' + d + ' Z" fill="none" stroke="#1f2733" stroke-width="1.2"/>';
    }
    if (o.knot) s += '<circle class="sim-fade d2" cx="160" cy="70" r="3" fill="#ffd166" stroke="#1f2733"/>';
    return s;
  }
  function kCross(o) {
    o = o || {};
    var L = [['Biểu mô', '#bcd6e6', 6, 40], ['Màng Bowman', '#4f79a1', 3, 56], ['Nhu mô', '#d8e9f3', 42, 76], ['Màng Descemet', '#4f79a1', 3, 100], ['Nội mô', '#9fc3dd', 5, 116]], y = 40, s = '<rect width="320" height="150" fill="#f1f8fc"/>';
    L.forEach(function (l) { s += '<rect x="20" y="' + y + '" width="230" height="' + l[2] + '" fill="' + l[1] + '"/><path d="M250 ' + (y + l[2] / 2) + ' L256 ' + (l[3] - 4) + '" stroke="#93b3c6" stroke-width=".8"/>' + lbl(258, l[3], l[0], 'start', 'mut'); y += l[2]; });
    s += lbl(135, 136, 'Tiền phòng', 'middle', 'mut');
    if (o.types) s += '<g class="sim-fade d1"><path d="M34 40 v59" stroke="#d6453d" stroke-width="4"/>' + lbl(34, 32, 'PK', 'middle', 'ok') + '</g>' +
      '<g class="sim-fade d2"><path d="M90 40 v51" stroke="#2f855a" stroke-width="4"/>' + lbl(90, 32, 'DALK', 'middle', 'ok') + '</g>' +
      '<g class="sim-fade d3"><path d="M180 91 v8" stroke="#1d4ed8" stroke-width="7"/>' + lbl(180, 118, 'EK', 'middle', 'ok') + '</g>';
    if (o.junction) s += '<path d="M135 40 V99" stroke="#f1f8fc" stroke-width="3"/>' + lbl(70, 26, 'Người nhận', 'middle', 'mut') + lbl(200, 26, 'Mảnh ghép', 'middle', 'mut');
    if (o.needle) s += '<path class="sim-draw slow" pathLength="1" d="' + o.needle + '" fill="none" stroke="#1f2733" stroke-width="2.2"/>';
    if (o.needle2) s += '<path class="sim-draw slow" pathLength="1" d="' + o.needle2 + '" fill="none" stroke="#d6453d" stroke-width="2.2" stroke-dasharray="4 3"/>';
    return s;
  }
  /* LRI: cung rạch ở vùng rìa theo kinh tuyến dốc (dọc) */
  function lArc(a1, a2, r) { var p = function (a) { var t = a * Math.PI / 180; return (160 + r * Math.cos(t)).toFixed(1) + ' ' + (110 + r * Math.sin(t)).toFixed(1); }; return 'M' + p(a1) + ' A' + r + ' ' + r + ' 0 0 1 ' + p(a2); }
  function lTop(o) {
    o = o || {};
    var s = eyeTop({}), rot = o.rot || 0;
    if (o.topo) s += '<g class="sim-fade" opacity=".8"><ellipse cx="160" cy="80" rx="20" ry="30" fill="#e2643c"/><ellipse cx="160" cy="140" rx="20" ry="30" fill="#e2643c"/><ellipse cx="160" cy="110" rx="34" ry="14" fill="#5aa9e6"/></g>';
    if (o.axis) s += '<g class="' + (o.axisCls || '') + '"><path d="M160 30 V190" stroke="#d6453d" stroke-width="2" stroke-dasharray="5 4"/><path d="M80 110 H240" stroke="#9aa5b1" stroke-width="1.5" stroke-dasharray="3 4"/></g>';
    if (o.marks) s += '<g class="' + (o.marksCls || '') + '" stroke="#1f2733" stroke-width="3" stroke-linecap="round"><path d="M84 110 h10"/><path d="M226 110 h10"/></g>';
    if (o.ring) { var t = ''; for (var a = 0; a < 360; a += 10) { var r = a * Math.PI / 180, r1 = a % 30 ? 80 : 77; t += '<path d="M' + (160 + r1 * Math.cos(r)).toFixed(1) + ' ' + (110 + r1 * Math.sin(r)).toFixed(1) + ' L' + (160 + 84 * Math.cos(r)).toFixed(1) + ' ' + (110 + 84 * Math.sin(r)).toFixed(1) + '"/>'; } s += '<g class="sim-fade" stroke="#ffd166" stroke-width="1.4">' + t + '</g>'; }
    if (o.plan) s += '<g class="' + (o.planCls || 'sim-fade d2') + '" fill="none" stroke="#ffd166" stroke-width="2.4" stroke-dasharray="4 3"><path d="' + lArc(-130 + rot, -50 + rot, 73) + '"/><path d="' + lArc(50 + rot, 130 + rot, 73) + '"/></g>';
    if (o.arcs) s += '<g class="' + (o.arcsCls || 'sim-draw slow') + '" fill="none" stroke="#d6453d" stroke-width="2.6"><path pathLength="1" d="' + lArc(-130 + rot, -50 + rot, 73) + '"/><path pathLength="1" d="' + lArc(50 + rot, 130 + rot, 73) + '"/></g>';
    return s;
  }
  function lRays(two) {
    var s = '<rect width="320" height="150" fill="#f1f8fc"/><path d="M60 20 Q84 75 60 130 Q36 75 60 20 Z" fill="#cfe6f3" stroke="#7fb2d1"/>' + lbl(60, 146, 'Giác mạc', 'middle', 'mut');
    [-40, -20, 0, 20, 40].forEach(function (d, i) {
      var tx = two ? (i % 2 ? 200 : 250) : 225;
      s += '<path class="sim-draw" pathLength="1" d="M8 ' + (75 + d) + ' H60 L' + tx + ' 75" fill="none" stroke="' + (two && i % 2 ? '#d6453d' : '#1d4ed8') + '" stroke-width="1.4"/>';
    });
    if (two) s += '<circle cx="200" cy="75" r="4" fill="#d6453d"/><circle cx="250" cy="75" r="4" fill="#1d4ed8"/>' + lbl(225, 108, 'Hai tiêu điểm: ảnh nhòe, méo', 'middle', 'ok d3');
    else s += '<circle class="sim-pulse" cx="225" cy="75" r="5" fill="#2f855a"/>' + lbl(225, 108, 'Gần về một tiêu điểm', 'middle', 'ok d3');
    return s;
  }
  function lCross(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#f1f8fc"/><path d="M10 50 Q160 30 310 50 L310 104 Q160 86 10 104 Z" fill="#d8e9f3" stroke="#93b3c6"/>' + lbl(316, 122, 'Giác mạc ngoại vi', 'end', 'mut') + lbl(160, 138, 'Tiền phòng', 'middle', 'mut');
    if (o.cut) s += '<path class="sim-draw slow" pathLength="1" d="M160 37 V' + (37 + o.cut) + '" stroke="#d6453d" stroke-width="2.4"/>';
    if (o.knife) s += '<g class="sim-enter"><rect x="140" y="20" width="40" height="17" rx="3" fill="#f4f6f8" stroke="#9aa5b1"/><path d="M158 37 L160 ' + (37 + o.cut) + ' L162 37 Z" fill="#7d8894"/></g>' + lbl(186, 18, 'Chặn tựa trên bề mặt', 'start', 'ok') + lbl(166, 37 + o.cut / 2 + 4, 'Lưỡi lộ ra cố định', 'start', 'ok d3');
    if (o.depths) [[500, 60, 'MLR50'], [550, 120, 'MLR55'], [600, 180, 'MLR60'], [650, 240, 'MLR65']].forEach(function (d, i) {
      var h = d[0] / 25;
      s += '<g class="sim-fade d' + Math.min(3, i + 1) + '"><rect x="' + (d[1] - 14) + '" y="18" width="28" height="12" rx="3" fill="#f4f6f8" stroke="#9aa5b1"/><path d="M' + (d[1] - 2) + ' 30 L' + d[1] + ' ' + (30 + h) + ' L' + (d[1] + 2) + ' 30 Z" fill="#7d8894"/>' + lbl(d[1], 14, d[2], 'middle', 'ok') + lbl(d[1], 30 + h + 12, d[0] + ' µm', 'middle', 'mut') + '</g>';
    });
    return s;
  }
  /* Phẫu thuật lác: nhìn thẳng mắt phải, cơ trực trong phía mũi (trái hình) */
  function sTop(o) {
    o = o || {};
    var s = eyeTop({}), ins = o.ins || 72, mc = o.musCls || '';
    if (o.ctrl) s += '<g class="' + (o.ctrlCls || 'sim-fade') + '" stroke="#1f2733" stroke-width="1.6" fill="none"><path d="M160 30 q-6 -14 -24 -22"/><path d="M160 190 q-6 14 -24 22"/></g>';
    if (o.conj) s += '<path class="' + (o.conjCls || 'sim-draw slow') + '" pathLength="1" d="' + lArc(140, 220, 82) + '" fill="none" stroke="#d6453d" stroke-width="2.4"/>';
    if (o.mus) s += '<g class="' + mc + '"><path d="M0 92 L' + ins + ' 96 L' + ins + ' 124 L0 128 Z" fill="#c7605a" opacity=".92"/><g stroke="#a3463f" stroke-width=".8" opacity=".6"><path d="M0 100 L' + ins + ' 102"/><path d="M0 110 L' + ins + ' 110"/><path d="M0 120 L' + ins + ' 118"/></g></g>';
    if (o.oldIns) s += '<path class="' + (o.oldCls || '') + '" d="M72 96 V124" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="3 3"/>';
    if (o.hook) s += '<g class="sim-enter"><path d="M' + (ins - 14) + ' 140 V90 h-6" fill="none" stroke="#7d8894" stroke-width="3" stroke-linecap="round"/><rect x="' + (ins - 18) + '" y="140" width="8" height="70" rx="3" fill="#5d6b7a"/></g>';
    if (o.lock) s += '<g class="' + (o.lockCls || 'sim-draw') + '" fill="none" stroke="#7b3fa0" stroke-width="2"><path pathLength="1" d="M' + (ins - 8) + ' 92 q-4 18 0 36"/><path pathLength="1" d="M' + (ins - 10) + ' 96 h6 M' + (ins - 10) + ' 124 h6"/></g>';
    if (o.gap) s += '<rect class="sim-fade d2" x="' + (ins - 4) + '" y="94" width="6" height="32" fill="#f5f0ea"/>';
    if (o.measure) s += '<g class="sim-fade d1" stroke="#ffd166" stroke-width="2" fill="none"><path d="M72 84 V136"/><path d="M' + o.measure + ' 84 V136"/><path d="M' + o.measure + ' 140 L72 140" stroke-dasharray="3 2"/></g>';
    if (o.sut) s += '<g class="' + (o.sutCls || 'sim-fade d2') + '" stroke="#7b3fa0" stroke-width="2.4" stroke-linecap="round"><path d="M' + ins + ' 98 l-5 -4"/><path d="M' + ins + ' 122 l-5 4"/></g>';
    if (o.close) s += '<g class="sim-fade d2" stroke="#7b3fa0" stroke-width="1.6">' + [150, 165, 180, 195, 210].map(function (a) { var r = a * Math.PI / 180, x = 160 + 82 * Math.cos(r), y = 110 + 82 * Math.sin(r); return '<path d="M' + (x - 3).toFixed(1) + ' ' + (y - 3).toFixed(1) + ' l6 6"/>'; }).join('') + '</g>';
    return s;
  }
  function sCross(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#f1f8fc"/><rect x="10" y="60" width="300" height="20" fill="#efe9e1" stroke="#c4b4a0"/>' + lbl(316, 56, 'Củng mạc khoảng 1 mm', 'end', 'mut') + '<rect x="10" y="80" width="300" height="50" fill="#d9c1a7" opacity=".35"/>' + lbl(160, 118, 'Bên trong nhãn cầu (hắc mạc, võng mạc)', 'middle', 'mut');
    if (o.k) s += '<path class="sim-draw slow" pathLength="1" d="M110 60 A90 90 0 0 0 210 60" fill="none" stroke="#1f2733" stroke-width="2.4"/>';
    if (o.e) s += '<path class="sim-draw slow" pathLength="1" d="M120 60 A46 46 0 0 0 200 60" fill="none" stroke="#d6453d" stroke-width="2.2" stroke-dasharray="4 3"/>';
    return s;
  }
  function sEyes(dev) {
    var s = '<rect width="320" height="220" fill="#1f2733"/>';
    [[95, 0], [225, dev]].forEach(function (e) { s += '<ellipse cx="' + e[0] + '" cy="110" rx="62" ry="36" fill="#f5f0ea"/><circle cx="' + (e[0] + e[1]) + '" cy="110" r="24" fill="#7b5a3d"/><circle cx="' + (e[0] + e[1]) + '" cy="110" r="10" fill="#121417"/>'; });
    return s;
  }
  /* Độn củng mạc: nhìn thẳng có đai quanh chu vi, mặt cắt thành nhãn cầu */
  function bTop(o) {
    o = o || {};
    var s = sTop({ conj: o.conj, conjCls: o.conjCls, ctrl: o.ctrl, ctrlCls: o.ctrlCls });
    if (o.ring) s += '<circle class="' + (o.ringCls || 'sim-fade') + '" cx="160" cy="110" r="90" fill="none" stroke="#d6453d" stroke-width="2" stroke-dasharray="5 4"/>';
    if (o.tear) s += '<g class="' + (o.tearCls || 'sim-fade d1') + '"><path d="M232 52 q8 6 4 14" fill="none" stroke="#d6453d" stroke-width="3" stroke-linecap="round"/></g>';
    if (o.mark) s += '<g class="' + (o.markCls || 'sim-fade d2') + '" stroke="#1f2733" stroke-width="2"><path d="M246 42 l8 8 M254 42 l-8 8"/></g>';
    if (o.cryo) s += '<g class="sim-fade d2"><circle cx="242" cy="58" r="13" fill="#7fc8ef" opacity=".55"/><path d="M242 50 v16 M234 58 h16 M236 52 l12 12 M248 52 l-12 12" stroke="#1f6fa6" stroke-width="1.4"/></g>';
    if (o.band) s += '<circle class="' + (o.bandCls || 'sim-draw slow') + '" pathLength="1" cx="160" cy="110" r="96" fill="none" stroke="#cfd6dd" stroke-width="9" opacity=".95"/>';
    if (o.sut) s += '<g class="' + (o.sutCls || 'sim-fade d2') + '" stroke="#f5f5f5" stroke-width="2.2" stroke-linecap="round">' + [-60, 30, 120, 210].map(function (a) { var r = a * Math.PI / 180, x = 160 + 96 * Math.cos(r), y = 110 + 96 * Math.sin(r), dx = 9 * Math.cos(r), dy = 9 * Math.sin(r); return '<path d="M' + (x - dx).toFixed(1) + ' ' + (y - dy).toFixed(1) + ' L' + (x + dx).toFixed(1) + ' ' + (y + dy).toFixed(1) + '"/>'; }).join('') + '</g>';
    if (o.close) s += '<path class="sim-fade d2" d="' + lArc(0, 359, 82) + '" fill="none" stroke="#7b3fa0" stroke-width="1.6" stroke-dasharray="2 5"/>';
    return s;
  }
  function bCross(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#f1f8fc"/>';
    var dip = o.buck ? 'M10 60 H110 Q180 88 250 60 H310 V80 H250 Q180 108 110 80 H10 Z' : 'M10 60 H310 V80 H10 Z';
    s += '<path d="' + dip + '" fill="#efe9e1" stroke="#c4b4a0"/>' + lbl(306, 74, 'Củng mạc 1 mm', 'end', 'mut');
    if (o.buck) s += '<path class="sim-enter" d="M120 44 H240 Q240 60 232 62 Q180 82 128 62 Q120 60 120 44 Z" fill="#cfd6dd" stroke="#8b96a1"/>' + lbl(180, 56, 'Đai silicone', 'middle');
    var rp = o.att ? (o.buck ? 'M10 86 H110 Q180 114 250 86 H310' : 'M10 86 H310') : 'M10 86 H120 Q150 86 162 120 M190 120 Q210 86 240 86 H310';
    s += '<path class="' + (o.att ? 'sim-fade d2' : '') + '" d="' + rp + '" fill="none" stroke="#d6453d" stroke-width="3"/>';
    if (!o.att) s += lbl(176, 136, 'Vết rách: dịch lọt qua, võng mạc bong', 'middle', 'mut') + '<path d="M162 120 Q176 130 190 120" fill="none" stroke="#7fc8ef" stroke-width="5" opacity=".7"/>';
    else s += lbl(176, 136, 'Võng mạc áp lại trên gờ độn', 'middle', 'ok d3');
    if (o.k) s += '<path class="sim-draw slow" pathLength="1" d="M60 60 A80 80 0 0 0 100 60" fill="none" stroke="#1f2733" stroke-width="2.6"/>' + lbl(14, 40, 'Kim 1/4 vòng', 'start', 'ok d3');
    return s;
  }
  /* Treo IOL vào củng mạc: nhìn thẳng (vạt 3 giờ và 9 giờ) và mặt cắt bán phần trước */
  function iTop(o) {
    o = o || {};
    var s = eyeTop({ dil: true });
    if (o.conj) s += '<g class="' + (o.conjCls || 'sim-draw slow') + '" fill="none" stroke="#d6453d" stroke-width="2.4"><path pathLength="1" d="' + lArc(160, 200, 82) + '"/><path pathLength="1" d="' + lArc(-20, 20, 82) + '"/></g>';
    if (o.flap) s += '<g class="' + (o.flapCls || 'sim-fade d1') + '" fill="#efe1cf" stroke="#a2876a" stroke-width="1.6"><rect x="62" y="98" width="16" height="24" rx="2"/><rect x="242" y="98" width="16" height="24" rx="2"/></g>';
    if (o.iol) s += '<g class="' + (o.iolCls || 'sim-enter') + '"><path d="M138 104 Q100 70 80 106" fill="none" stroke="#e8d36a" stroke-width="2.4"/><path d="M182 116 Q220 150 240 114" fill="none" stroke="#e8d36a" stroke-width="2.4"/><circle cx="160" cy="110" r="24" fill="#cfe8f6" opacity=".75" stroke="#7fb0cc" stroke-width="1.5"/></g>';
    if (o.thread) s += '<path class="' + (o.threadCls || 'sim-draw slow') + '" pathLength="1" d="M70 110 H250" fill="none" stroke="#2f6fd0" stroke-width="2" stroke-dasharray="' + (o.threadDash || '0') + '"/>';
    if (o.needle) s += '<g class="sim-enter"><path d="M250 106 H300 V114 H250 Z" fill="#5d6b7a"/><path d="M250 110 L200 110" stroke="#9aa5b1" stroke-width="2.4"/></g>';
    if (o.knot) s += '<g class="' + (o.knotCls || 'sim-fade d2') + '" fill="#2f6fd0"><circle cx="70" cy="110" r="3.4"/><circle cx="250" cy="110" r="3.4"/></g>';
    if (o.close) s += '<g class="sim-fade d2" stroke="#7b3fa0" stroke-width="1.6">' + [[60, 96], [60, 124], [260, 96], [260, 124]].map(function (p) { return '<path d="M' + (p[0] - 3) + ' ' + (p[1] - 3) + ' l6 6"/>'; }).join('') + '</g>';
    return s;
  }
  function iCross(o) {
    o = o || {};
    var s = '<rect width="320" height="150" fill="#f1f8fc"/>' +
      '<path d="M8 20 H22 V140 H8 Z M298 20 H312 V140 H298 Z" fill="#efe9e1" stroke="#c4b4a0"/>' +
      '<path d="M22 34 Q160 -8 298 34" fill="none" stroke="#c4b4a0" stroke-width="3"/>' +
      '<g fill="#7b5a3d"><rect x="22" y="54" width="104" height="6" rx="3"/><rect x="194" y="54" width="104" height="6" rx="3"/></g>' +
      '<g fill="#c7605a" opacity=".75"><ellipse cx="32" cy="76" rx="10" ry="13"/><ellipse cx="288" cy="76" rx="10" ry="13"/></g>' +
      lbl(28, 16, 'Củng mạc', 'start', 'mut') + lbl(160, 50, 'Mống mắt', 'middle', 'mut');
    if (o.sulcus) s += '<g class="sim-fade d1"><circle cx="46" cy="66" r="7" fill="none" stroke="#ffd166" stroke-width="2.4"/></g>' + lbl(58, 82, 'Rãnh thể mi', 'start', 'ok d1');
    if (o.torn) s += '<path d="M110 96 Q160 112 196 98" fill="none" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="4 4"/><g transform="rotate(16 160 112)"><ellipse cx="160" cy="112" rx="28" ry="5" fill="#cfe8f6" stroke="#7fb0cc"/></g>' + lbl(160, 138, 'Bao rách, IOL mất chỗ tựa', 'middle', 'mut');
    if (o.iol) s += '<g class="' + (o.iolCls || 'sim-enter') + '"><path d="M134 68 L44 66 M186 68 L276 66" stroke="#e8d36a" stroke-width="2.4"/><ellipse cx="160" cy="68" rx="28" ry="5" fill="#cfe8f6" stroke="#7fb0cc"/></g>';
    if (o.sut) s += '<g class="' + (o.sutCls || 'sim-draw') + '" fill="none" stroke="#2f6fd0" stroke-width="2"><path pathLength="1" d="M2 66 H44"/><path pathLength="1" d="M318 66 H276"/></g>';
    if (o.pass) s += '<path class="sim-draw slow" pathLength="1" d="M318 66 H2" fill="none" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="5 3"/>' + lbl(160, 98, 'Kim thẳng đi ngang hậu phòng', 'middle', 'ok d2');
    if (o.yam) s += '<g class="sim-enter"><path d="M134 68 L12 64 M186 68 L308 64" stroke="#e8d36a" stroke-width="2.4"/><ellipse cx="160" cy="68" rx="28" ry="5" fill="#cfe8f6" stroke="#7fb0cc"/><circle cx="12" cy="64" r="3" fill="#e8d36a"/><circle cx="308" cy="64" r="3" fill="#e8d36a"/></g>' + lbl(160, 98, 'Càng cài trong củng mạc, không chỉ', 'middle', 'ok d2');
    return s;
  }
  /* Phẫu thuật mi mắt: nhìn thẳng mắt và mặt cắt dọc mi trên */
  function mLash(pts, dir) {
    return '<g stroke="#2b211b" stroke-width="1.6" stroke-linecap="round">' + pts.map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' l' + (dir * 3) + ' ' + (dir > 0 ? 9 : -9) + '"/>'; }).join('') + '</g>';
  }
  function mTop(o) {
    o = o || {};
    var s = '<rect width="320" height="220" fill="#e7c3a5"/><path d="M40 52 Q160 14 280 52" fill="none" stroke="#7a5a44" stroke-width="6" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M64 124 Q160 54 256 124 Q160 172 64 124 Z" fill="#f5f0ea" stroke="#b98b6d" stroke-width="1.5"/>' +
      '<circle cx="160" cy="118" r="32" fill="#7b5a3d"/><circle cx="160" cy="118" r="13" fill="#1d1a18"/><circle cx="150" cy="108" r="4" fill="#fff" opacity=".7"/>';
    var up = [[90, 100], [110, 88], [130, 81], [150, 78], [170, 78], [190, 81], [210, 88], [230, 100]];
    if (o.ptos) {
      s += '<path class="' + (o.ptosCls || 'sim-fade') + '" d="M60 124 Q160 54 260 124 Q160 98 60 124 Z" fill="#dfb697" stroke="#b98b6d" stroke-width="1.5"/>';
      s += mLash([[96, 118], [120, 112], [145, 110], [175, 110], [200, 112], [224, 118]], o.entro ? 1 : -1);
    } else if (o.entro) {
      s += '<g class="sim-fade">' + mLash(up, 1) + '</g><g class="sim-pulse" stroke="#d6453d" stroke-width="1.4"><path d="M132 100 l10 4"/><path d="M168 98 l10 3"/><path d="M150 132 l12 2"/></g>';
    } else s += mLash(up, -1);
    if (o.mark) s += '<path class="' + (o.markCls || 'sim-draw') + '" pathLength="1" d="M78 92 Q160 34 242 92" fill="none" stroke="#7b3fa0" stroke-width="2" stroke-dasharray="5 4"/>';
    if (o.inj) s += '<g class="sim-enter"><path d="M262 40 L230 70" stroke="#9aa5b1" stroke-width="2.4"/><rect x="258" y="22" width="34" height="12" rx="3" transform="rotate(-42 275 28)" fill="#dfe6ec" stroke="#7d8894"/></g>';
    if (o.cut) s += '<path class="' + (o.cutCls || 'sim-draw slow') + '" pathLength="1" d="M78 92 Q160 34 242 92" fill="none" stroke="#d6453d" stroke-width="2.6"/>';
    if (o.open) s += '<path class="sim-fade d1" d="M100 82 Q160 46 220 82 Q160 64 100 82 Z" fill="#f2d7a2" stroke="#c9a46a"/>';
    if (o.sut) s += '<g class="' + (o.sutCls || 'sim-fade d2') + '" fill="none" stroke="#2f6fd0" stroke-width="2">' + [[120, 70], [160, 60], [200, 70]].map(function (p) { return '<path d="M' + (p[0] - 5) + ' ' + (p[1] - 6) + ' v8 q5 6 10 0 v-8"/>'; }).join('') + '</g>';
    if (o.skin) s += '<g class="sim-fade d2" stroke="#1d1a18" stroke-width="1.6">' + [96, 120, 144, 168, 192, 216].map(function (x) { var y = 92 - (1 - Math.pow((x - 160) / 82, 2)) * 29; return '<path d="M' + (x - 3) + ' ' + (y - 4).toFixed(1) + ' l6 8"/>'; }).join('') + '</g>';
    return s;
  }
  function mCross(o) {
    o = o || {};
    var lashIn = o.entro ? 1 : -1;
    var s = '<rect width="320" height="150" fill="#f1f8fc"/>' +
      '<circle cx="262" cy="72" r="112" fill="#f5f0ea" stroke="#c4b4a0" stroke-width="2"/><path d="M150 40 Q142 72 150 104" fill="none" stroke="#7fb0cc" stroke-width="3"/>' +
      '<path d="M40 6 V132" stroke="#e7b48f" stroke-width="5"/>' +
      '<path d="M46 6 V128" stroke="#c7605a" stroke-width="7" opacity=".7"/>' +
      '<path d="M60 6 V66" stroke="#9aa5b1" stroke-width="1.4" stroke-dasharray="3 2"/>' +
      '<g fill="#f2d7a2" stroke="#c9a46a"><ellipse cx="74" cy="22" rx="10" ry="12"/><ellipse cx="76" cy="48" rx="11" ry="12"/></g>' +
      '<path d="M100 72 V112" stroke="#e6b3b0" stroke-width="5" opacity=".8"/>' +
      '<rect x="104" y="74" width="20" height="56" rx="4" fill="#d9c3a2" stroke="#a2876a"/>' +
      '<path d="M128 6 V132" stroke="#e8a0a8" stroke-width="2.4"/>' +
      '<g stroke="#2b211b" stroke-width="1.8" stroke-linecap="round">' + [52, 66, 80].map(function (x) { return '<path d="M' + x + ' 134 l' + (lashIn * 12) + ' 8"/>'; }).join('') + '</g>';
    if (o.ptos) s += '<path class="' + (o.apoCls || 'sim-fade') + '" d="M96 6 V60" stroke="#b44a3c" stroke-width="4"/><path class="sim-pulse" d="M96 62 V72" stroke="#d6453d" stroke-width="1.6" stroke-dasharray="2 2"/>' + lbl(136, 92, 'Cân cơ tách', 'start', 'bad') + lbl(136, 106, 'khỏi sụn mi', 'start', 'bad');
    else s += '<path class="' + (o.apoCls || 'still') + '" d="M96 6 V78 Q98 84 104 86" fill="none" stroke="#b44a3c" stroke-width="4"/>';
    if (o.entro) s += '<g class="sim-pulse" stroke="#d6453d" stroke-width="1.6"><path d="M148 136 l8 -4"/></g>' + lbl(166, 144, 'Lông mi cọ giác mạc', 'start', 'bad');
    if (o.cut) s += '<path class="sim-draw" pathLength="1" d="M28 66 H52" stroke="#d6453d" stroke-width="3" stroke-linecap="round"/>';
    if (o.hi) s += '<g class="sim-pulse" fill="none" stroke="#ffd166" stroke-width="2.4"><rect x="88" y="20" width="16" height="66" rx="5"/><rect x="100" y="70" width="28" height="64" rx="6"/></g>';
    if (o.adv) s += '<path class="' + (o.advCls || 'sim-draw') + '" pathLength="1" d="M96 62 Q90 80 104 92 Q118 100 112 84" fill="none" stroke="#2f6fd0" stroke-width="2.2"/>';
    if (o.u) s += '<path class="sim-draw slow" pathLength="1" d="M128 118 Q112 120 104 104 Q80 84 42 74 M42 64 Q80 72 104 92" fill="none" stroke="#2f6fd0" stroke-width="2"/>';
    if (o.skin) s += '<g class="sim-fade d2" stroke="#1d1a18" stroke-width="1.6"><path d="M34 62 l10 8"/><path d="M34 70 l10 -8"/></g>';
    return s;
  }

  /* Hình minh hoạ thêm cho bài ca mổ (sơ đồ, không theo tỷ lệ) */
  function figT(x, y, t, a, c, sz) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'start') + '" font-size="' + (sz || 11) + '" font-weight="700" fill="' + (c || '#3b4a57') + '">' + esc(t) + '</text>'; }
  function figCornea(y0, path, ok, label, note) {
    var g = '<g transform="translate(0,' + y0 + ')">' + '<rect x="0" y="0" width="320" height="92" rx="10" fill="#f1f8fc"/>' +
      '<rect x="20" y="18" width="180" height="40" fill="#d8e9f3" stroke="#93b3c6"/>' + figT(26, 14, 'Ngoài', 'start', '#7b8a96', 10) + figT(26, 72, 'Tiền phòng (trong mắt)', 'start', '#7b8a96', 10) +
      '<path d="' + path + '" fill="none" stroke="' + (ok ? '#2f855a' : '#d6453d') + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
    if (ok) g += '<g stroke="#2f855a" fill="#2f855a" stroke-width="1.6"><path d="M130 76 l0 -14"/><path d="M130 60 l-3 5 h6 z"/><path d="M165 76 l0 -14"/><path d="M165 60 l-3 5 h6 z"/></g>';
    else g += '<g fill="#d6453d"><circle cx="66" cy="12" r="3"/><circle cx="74" cy="6" r="2.4"/><circle cx="58" cy="5" r="2"/></g>';
    return g + figT(210, 30, label, 'start', ok ? '#2f855a' : '#c53030', 12) + note.split('|').map(function (t, i) { return figT(210, 48 + i * 14, t, 'start', '#3b4a57', 10); }).join('') + '</g>';
  }
  var SIM_FIG = {
    'incision-why': { t: 'Vì sao dao đi chéo, không đâm thẳng', n: 'Đường xanh: nhãn áp đẩy thành trong áp vào thành ngoài như một cái van. Đường đỏ: không có van, dịch dễ rò ra và dịch bẩn bên ngoài dễ lọt vào.', svg: function () {
      return '<svg viewBox="0 0 320 300" width="100%" role="img" aria-label="So sánh ba kiểu đường rạch">' +
        figCornea(0, 'M70 18 L70 58', false, 'Đâm thẳng', 'Không có van|Hở khi rút dao') +
        figCornea(102, 'M48 18 L60 26 L170 58', true, 'Đi chéo', '2 mặt phẳng|Có van, tự đóng') +
        figCornea(204, 'M40 18 L40 30 L146 46 L170 58', true, 'Nhiều mặt', '3 mặt phẳng|Kín tốt nhất') + '</svg>'; } },
    'incision-len': { t: 'Đường hầm dài bao nhiêu là vừa', n: 'Theo EyeWiki (AAO): đường hầm ngắn dưới khoảng 1,75 mm ít gây loạn thị nhưng dễ rò; dài quá thì dụng cụ bị kẹt, khó xoay và miệng trong tiến gần trục nhìn.', svg: function () {
      var b = function (x, w, c, t1, t2) { return '<rect x="' + x + '" y="40" width="' + w + '" height="26" rx="6" fill="' + c + '"/>' + figT(x + w / 2, 30, t1, 'middle', '#3b4a57', 11) + figT(x + w / 2, 84, t2, 'middle', '#5a6a77', 10); };
      return '<svg viewBox="0 0 320 100" width="100%" role="img" aria-label="Chiều dài đường hầm">' + '<rect width="320" height="100" rx="10" fill="#f1f8fc"/>' +
        b(14, 70, '#f6c7c3', 'Quá ngắn', 'dễ rò') + b(110, 100, '#c6ead5', 'Vừa', 'kín, dễ thao tác') + b(236, 70, '#f6dfb6', 'Quá dài', 'kẹt dụng cụ') + '</svg>'; } },
    'sideport-tips': { t: 'So sánh đầu dao dùng mở cổng bên', n: 'Theo catalogue dao MANI 11/2025. Lưỡi MSP rộng đúng 1,0 mm nên đâm vào là ra cổng 1,0 mm; mũi MSL thuôn dần tới bề rộng 2,0 đến 3,0 mm, nên cổng to hay nhỏ phụ thuộc mũi dao đi vào sâu bao nhiêu (suy ra từ hình dạng lưỡi).', svg: function () {
      var tip = function (x, w, h, c, name, l1, l2) { return '<path d="M' + x + ' 30 L' + (x + w / 2) + ' 30 L' + (x + w / 2) + ' ' + (30 + h) + ' L' + (x - w / 2) + ' ' + (30 + h) + ' L' + (x - w / 2) + ' 30 Z" fill="none"/>' +
        '<path d="M' + x + ' 26 L' + (x + w / 2) + ' ' + (26 + h * 0.45) + ' L' + (x + w / 2) + ' ' + (26 + h) + ' L' + (x - w / 2) + ' ' + (26 + h) + ' L' + (x - w / 2) + ' ' + (26 + h * 0.45) + ' Z" fill="#dfe5ea" stroke="#7d8894"/>' +
        '<rect x="' + (x - 5) + '" y="' + (26 + h) + '" width="10" height="34" fill="' + c + '"/>' + figT(x, 14, name, 'middle', '#22313d', 12) + figT(x, 26 + h + 50, l1, 'middle', '#3b4a57', 10) + figT(x, 26 + h + 63, l2, 'middle', '#5a6a77', 10); };
      return '<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="Đầu dao MSP, MST, MSL">' + '<rect width="320" height="170" rx="10" fill="#f1f8fc"/>' +
        tip(55, 16, 48, '#7CC3E8', 'MSP10', 'Rộng đúng 1,0 mm', 'Đầu ngắn 3,5 mm') + tip(160, 18, 52, '#b6c2cc', 'MST15 · 22', 'Góc 15° hoặc 22,5°', 'Bản MK có vạch') + tip(265, 46, 52, '#e2b443', 'MSL22 · 24', 'Rộng 2,2 · 2,4 mm', 'Dao rạch chính') + '</svg>'; } },
    'ccc-iol': { t: 'Mép bao trước phủ lên mép IOL', n: 'Cửa sổ xé bao khoảng 5,0 đến 5,2 mm, phần quang học IOL 6,0 mm, nên mép bao trước chồng lên mép IOL một vòng quanh (EyeWiki AAO, Capsulorhexis Technique). Không có gì đóng cửa sổ lại: phần giữa để mở cho ánh sáng đi qua IOL.', svg: function () {
      return '<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="Mép bao trước và IOL">' + '<rect width="320" height="170" rx="10" fill="#f1f8fc"/>' +
        '<circle cx="90" cy="86" r="66" fill="#efe3bf" stroke="#cdb57a"/>' + figT(90, 14, 'Nhìn từ trước', 'middle', '#22313d', 11) +
        '<path d="M30 70 C10 40 40 20 60 36" fill="none" stroke="#6a9fcb" stroke-width="3"/><path d="M150 102 C170 132 140 152 120 136" fill="none" stroke="#6a9fcb" stroke-width="3"/>' +
        '<circle cx="90" cy="86" r="44" fill="#d9ecfa" stroke="#6a9fcb" stroke-width="2"/>' +
        '<circle cx="90" cy="86" r="36" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/>' +
        '<path d="M90 86 m-44 0 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0 M90 86 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" fill="#cdb57a" fill-opacity=".55" fill-rule="evenodd"/>' +
        figT(176, 40, 'Nét trắng: mép cửa sổ', 'start', '#3b4a57', 10) + figT(176, 54, 'xé bao 5,0–5,2 mm', 'start', '#3b4a57', 10) +
        figT(176, 78, 'Vòng xanh: IOL 6,0 mm', 'start', '#2b6cb0', 10) + figT(176, 102, 'Vành vàng đậm: chỗ', 'start', '#8a6d1f', 10) + figT(176, 116, 'bao trước phủ lên IOL', 'start', '#8a6d1f', 10) +
        figT(176, 140, 'Nét cong: càng IOL', 'start', '#2b6cb0', 10) + '</svg>'; } },
    'wound-size': { t: 'Bề rộng các đường rạch trong một ca', n: 'Bề rộng đường rạch chính chọn vừa đầu Phaco, đầu rửa hút và súng bơm IOL. IOL gấp đi qua vết nhỏ nên ít loạn thị; IOL lớn hoặc cứng mới cần mở rộng, chấp nhận loạn thị nhiều hơn (EyeWiki AAO). Dao MRS chỉ mở rộng đường rạch có sẵn.', svg: function () {
      var r = function (y, w, c, t, v) { return '<rect x="96" y="' + y + '" width="' + w + '" height="16" rx="5" fill="' + c + '"/>' + figT(90, y + 12, t, 'end', '#22313d', 10.5) + figT(100 + w, y + 12, v, 'start', '#3b4a57', 10); };
      var u = 34;
      return '<svg viewBox="0 0 320 150" width="100%" role="img" aria-label="Bề rộng đường rạch">' + '<rect width="320" height="150" rx="10" fill="#f1f8fc"/>' +
        r(14, 1.0 * u, '#7CC3E8', 'Cổng bên MSP', '1,0 mm') + r(42, 2.2 * u, '#e2b443', 'Rạch chính MSL', '2,2–2,4 mm') + r(70, 2.6 * u, '#c9a3e0', 'MRS nhỏ nhất', '2,6 mm') + r(98, 5.5 * u * 0.62, '#b48ad1', 'MRS lớn nhất', '5,5 mm (IOL cứng)') +
        figT(160, 140, 'Thanh MRS 5,5 mm thu nhỏ cho vừa khung', 'middle', '#7b8a96', 9) + '</svg>'; } }
  };
  function simScene(key) {
    var top = '', cross = '';
    if (key === 'overview') top = eyeTop({ dil: true, cat: true }) + cut('side', 7, 'still') + cut('main', 16, 'still') +
      '<circle class="sim-pulse" cx="124" cy="48" r="7" fill="none" stroke="#d6453d" stroke-width="1.5"/><circle class="sim-pulse d1" cx="88" cy="110" r="10" fill="none" stroke="#d6453d" stroke-width="1.5"/>' +
      lbl(112, 24, 'Cổng bên ~1 mm', 'end') + lbl(6, 140, 'Đường rạch chính', 'start') + lbl(314, 200, 'Thủy tinh thể đục', 'end', 'mut');
    else if (key === 'prep') top = eyeTop({ dil: true, cat: true, pupAnim: true, spec: true }) + lbl(160, 16, 'Vành mi giữ hai mi mở', 'middle') + lbl(160, 214, 'Đồng tử giãn rộng', 'middle');
    else if (key === 'sideport') {
      top = eyeTop({ dil: true, cat: true }) + tool('msp', [126, 51, 60], 'sim-stab', -70) + cut('side', 7, 'd2') + lbl(112, 24, 'Cổng bên ~1 mm', 'end');
      cross = crossBase() + '<path class="sim-draw d2" pathLength="1" d="M33 104.6 L47.6 132" stroke="#d6453d" stroke-width="3" stroke-linecap="round"/>' +
        '<g transform="translate(52,140) rotate(62)"><g class="sim-stab" style="--from:-80px"><path d="M0 0 L-12 -4 L-12 4 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-70" y="-1.6" width="58" height="3.2" fill="#9aa5b1"/></g></g>' +
        lbl(60, 116, 'Cổng xuyên qua vùng rìa vào tiền phòng', 'start');
    } else if (key === 'ovd') top = eyeTop({ dil: true, cat: true }) + cut('side', 7, 'still') + '<circle class="sim-grow" cx="160" cy="110" r="70" fill="#5aa9e6" opacity=".28"/>' + tool('can', [128, 55, 60], 'sim-enter', -60) + lbl(160, 214, 'Chất nhầy đầy tiền phòng', 'middle');
    else if (key === 'main') {
      top = eyeTop({ dil: true, cat: true }) + cut('side', 7, 'still') + tool('msl', [92, 110, 0], 'sim-stab', -70) + cut('main', 16, 'd2') + lbl(6, 140, 'Đường rạch chính', 'start');
      cross = crossBase() + '<path class="sim-draw d2" pathLength="1" d="M84 77.6 L150 86.5" stroke="#d6453d" stroke-width="3" stroke-linecap="round"/>' +
        '<g transform="translate(150,86.5) rotate(7.7)"><g class="sim-stab" style="--from:-110px"><path d="M8 0 L-2 -7 L-14 -7 L-14 7 L-2 7 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-120" y="-2" width="106" height="4" fill="#9aa5b1"/></g></g>' +
        '<g class="sim-fade d3" stroke="#2f855a" stroke-width="2" fill="#2f855a"><path d="M118 122 l4 -26"/><path d="M122 96 l-4 6 l7 1 z"/><path d="M140 124 l3 -26"/><path d="M143 98 l-4 6 l7 1 z"/></g>' +
        lbl(44, 66, 'Miệng ngoài', 'start') + lbl(156, 100, 'Miệng trong', 'start') + lbl(150, 144, 'Nhãn áp ép kín, tự đóng', 'start', 'ok d3');
    } else if (key === 'ccc') top = eyeTop({ dil: true, cat: true }) + cut('side', 7, 'still') + cut('main', 16, 'still') +
      '<circle class="sim-draw slow" pathLength="1" cx="160" cy="110" r="30" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 0"/>' +
      '<circle class="sim-fade d3" cx="160" cy="110" r="29" fill="#e9dcb6"/>' + tool('chop', [134, 92, 40], 'sim-enter', -50) + lbl(160, 214, 'Cửa sổ tròn trên bao trước', 'middle');
    else if (key === 'hydro') top = eyeTop({ dil: true, cat: true, nuc: '<g class="sim-spin"><circle cx="160" cy="110" r="26" fill="#c7b27c"/><line x1="160" y1="88" x2="160" y2="132" stroke="#9f8a55" stroke-width="2"/></g>' }) +
      '<circle class="sim-wave" cx="160" cy="110" r="38" fill="none" stroke="#5aa9e6" stroke-width="2.5"/><circle class="sim-wave d1" cx="160" cy="110" r="38" fill="none" stroke="#5aa9e6" stroke-width="2"/>' +
      tool('can', [138, 80, 55], 'sim-enter', -50) + lbl(160, 214, 'Nhân tách khỏi bao, xoay tự do', 'middle');
    else if (key === 'phaco') top = eyeTop({ dil: true, cat: true, catCls: 'sim-out late', nuc:
      '<g><path class="sim-out q1" d="M160 110 L160 84 A26 26 0 0 1 186 110 Z" fill="#c7b27c" stroke="#fff" stroke-width="1"/><path class="sim-out q2" d="M160 110 L186 110 A26 26 0 0 1 160 136 Z" fill="#c7b27c" stroke="#fff" stroke-width="1"/>' +
      '<path class="sim-out q3" d="M160 110 L160 136 A26 26 0 0 1 134 110 Z" fill="#c7b27c" stroke="#fff" stroke-width="1"/><path class="sim-out q4" d="M160 110 L134 110 A26 26 0 0 1 160 84 Z" fill="#c7b27c" stroke="#fff" stroke-width="1"/></g>' }) +
      tool('phaco', [140, 110, 0], 'sim-enter', -60) + tool('chop', [146, 88, 60], 'sim-enter', -60) + lbl(6, 140, 'Đầu Phaco', 'start') + lbl(6, 24, 'Chopper qua cổng bên', 'start') + lbl(160, 214, 'Chia nhỏ và hút nhân', 'middle');
    else if (key === 'ia') top = eyeTop({ dil: true }) + '<circle cx="160" cy="110" r="40" fill="#eef2f4" stroke="#c9d3da" stroke-width="1.5"/>' +
      '<circle class="sim-out late" cx="160" cy="110" r="34" fill="none" stroke="#e0d2a6" stroke-width="9" opacity=".9"/>' + tool('ia', [138, 110, 0], 'sim-enter', -60) + lbl(160, 214, 'Bao sau sạch và còn nguyên', 'middle');
    else if (key === 'iol') top = eyeTop({ dil: true }) + '<circle cx="160" cy="110" r="40" fill="#eef2f4" stroke="#c9d3da" stroke-width="1.5"/>' + tool('inj', [96, 110, 0], 'sim-enter', -50) +
      '<g class="sim-iol"><circle cx="160" cy="110" r="17" fill="#e8f4fb" stroke="#5aa9e6" stroke-width="1.6"/><path d="M174 101 q20 -6 22 -30" fill="none" stroke="#5aa9e6" stroke-width="1.6"/><path d="M146 119 q-20 6 -22 30" fill="none" stroke="#5aa9e6" stroke-width="1.6"/></g>' +
      lbl(6, 140, 'Súng bơm IOL', 'start') + lbl(160, 214, 'IOL mở ra trong túi bao', 'middle');
    else if (key === 'close') top = eyeTop({ dil: false }) + cut('main', 16, 'still') + cut('side', 7, 'still') +
      '<g class="sim-fade d1" fill="#5aa9e6"><circle cx="84" cy="98" r="3"/><circle cx="84" cy="122" r="3"/></g>' +
      '<path class="sim-fade d2" d="M88 110 m-6 -8 l12 4 l-12 4 l12 4" fill="none" stroke="#2f855a" stroke-width="1.6" stroke-dasharray="2 2"/>' +
      lbl(6, 140, 'Bơm phù mép rạch', 'start') + lbl(160, 214, 'Kiểm tra rò; rò thì khâu 10-0', 'middle');
    else if (key === 'glau') top = eyeTop({ dil: false }) + cut('side', 7, 'still') + tool('hook', [222, 136, 42], 'sim-enter', -100) +
      '<path class="sim-draw d2" pathLength="1" d="M226 132 A74 74 0 0 1 206 168" fill="none" stroke="#d6453d" stroke-width="3" stroke-linecap="round"/>' + lbl(240, 186, 'Mở vùng bè ở góc tiền phòng', 'middle');
    else if (key === 'g-over') {
      top = supBase({ flap: 'down', sut: 1, bleb: 1, blebCls: 'sim-pulse-soft' }) + lbl(160, 58, 'Bọng thấm', 'middle') + lbl(160, 104, 'Vạt củng mạc', 'middle') + lbl(160, 178, 'Giác mạc', 'middle', 'mut') + lbl(6, 24, 'Nhìn phía trên nhãn cầu', 'start');
      cross = crossG({ natural: 1, flow: 1, ostomy: 1, bleb: 1, blebCls: 'still' }) + lbl(316, 24, 'Đường cũ tắc ✕ · đường mới ra bọng thấm', 'end', 'ok');
    } else if (key === 'g-ctrl') top = supBase({ ctrl: 1 }) + lbl(206, 176, 'Kéo nhãn cầu xuống', 'start') + lbl(160, 104, 'Bộc lộ củng mạc phía trên', 'middle');
    else if (key === 'g-conj') top = supBase({ open: 1, openCls: 'sim-fade d2' }) + '<path class="sim-draw" pathLength="1" d="M104 130.6 A131 131 0 0 1 216 130.6" fill="none" stroke="#d6453d" stroke-width="2.4"/>' + lbl(160, 24, 'Kết mạc, bao Tenon lật lên', 'middle') + lbl(160, 90, 'Củng mạc lộ ra', 'middle', 'mut');
    else if (key === 'g-mmc') top = supBase({ open: 1, mmc: 1 }) + lbl(160, 24, 'Miếng thấm thuốc chống xơ hoá', 'middle') + lbl(160, 104, 'Đặt rồi lấy ra, rửa sạch', 'middle', 'mut');
    else if (key === 'g-outline') {
      top = supBase({ open: 1, flap: 'outline' }) + vtool('mdp', [128, 72, 90], 'sim-stab', -60) + lbl(160, 24, 'Rạch 3 cạnh vạt, đáy ở vùng rìa', 'middle');
      cross = crossG({ noConj: 1, groove: 1, knife: '<g style="transform-box:view-box" transform="translate(70,62) rotate(90)"><g class="sim-stab" style="--from:-60px"><path d="M0 0 L-9 -3 L-9 3 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-24" y="-7" width="3" height="14" rx="1" fill="#5d6b7a"/><rect x="-60" y="-1.4" width="36" height="2.8" fill="#9aa5b1"/></g></g>' }) +
        lbl(316, 20, 'Chặn quanh lưỡi: dừng đúng 300 hoặc 350 µm', 'end', 'ok d3');
    } else if (key === 'g-flap') {
      top = supBase({ open: 1, flap: 'lift' }) + vtool('mcu', [160, 132, -90], 'sim-enter', -60) + lbl(160, 24, 'Tách vạt về phía giác mạc', 'middle') + lbl(200, 160, 'Vạt lật lên', 'start');
      cross = crossG({ noConj: 1, groove: 1, dissect: 1, knife: '<g style="transform-box:view-box" transform="translate(126,62)"><g class="sim-stab" style="--from:-56px"><path d="M0 0 Q-4 -6 -11 -6 L-11 6 Q-4 6 0 0 Z" fill="#cfd6de" stroke="#7d8894" stroke-width=".8"/><rect x="-60" y="-1.4" width="49" height="2.8" fill="#9aa5b1"/></g></g>' }) +
        lbl(316, 20, 'Lưỡi đi ở nửa chiều dày, song song bề mặt', 'end', 'ok d3');
    } else if (key === 'g-para') top = supBase({ open: 1, flap: 'up' }) + vtool('msp', [236, 151, 128], 'sim-stab', -70) +
      '<path class="sim-draw d2" pathLength="1" d="M233 146 L244 154" stroke="#d6453d" stroke-width="3" stroke-linecap="round"/>' + lbl(314, 136, 'Cổng bên', 'end');
    else if (key === 'g-ostomy') {
      top = supBase({ open: 1, flap: 'up', ostomy: 1, ostCls: 'sim-fade d1' }) + lbl(160, 24, 'Cắt khối mô bè dưới vạt', 'middle') + lbl(176, 100, 'Lỗ thoát', 'start');
      cross = crossG({ noConj: 1, groove: 1, dissect: 1, ostomy: 1, flow: 1 }) + lbl(150, 20, 'Thủy dịch có đường thoát mới', 'start', 'ok d3');
    } else if (key === 'g-pi') top = supBase({ open: 1, flap: 'up', ostomy: 1, pi: 1, piCls: 'sim-fade d1' }) + lbl(160, 24, 'Cắt một mẩu chân mống mắt', 'middle') + lbl(176, 150, 'Mống mắt không bít lỗ thoát', 'start');
    else if (key === 'g-sut') top = supBase({ open: 1, flap: 'down', sut: 1, sutCls: 'sim-fade d1', seep: 1 }) + lbl(160, 24, 'Khâu vạt bằng Nylon 10-0', 'middle') + lbl(6, 140, 'Thủy dịch rỉ ở mép vạt', 'start');
    else if (key === 'g-conjsut') top = supBase({ flap: 'down', sut: 1, conjSut: 1, conjCls: 'sim-fade d1' }) + lbl(160, 24, 'Khâu kín kết mạc bằng kim tròn', 'middle');
    else if (key === 'g-bleb') {
      top = supBase({ flap: 'down', sut: 1, bleb: 1 }) + vtool('can', [236, 151, 128], 'sim-enter', -60) + lbl(160, 58, 'Bọng thấm phồng lên', 'middle') + lbl(314, 136, 'Bơm qua cổng bên', 'end');
      cross = crossG({ flow: 1, ostomy: 1, bleb: 1 }) + lbl(316, 24, 'Thủy dịch đọng dưới kết mạc', 'end', 'ok');
    }
    else if (key === 'v-over' || key === 'v-cut') {
      var vCut = key === 'v-cut';
      top = sideBase({ gelCls: vCut ? 'sim-gone' : '' }) + sideHub(-126) + sideHub(126) + sideHub(142) +
        '<path d="M200 128 L252 80 L270 122 Z" fill="#ffe9a8" opacity=".5"/>' +
        vtool('vit', [222, 84, 26.6], vCut ? 'sim-enter' : '', -60) + vtool('light', [200, 128, -35.7], vCut ? 'sim-enter' : '', -60) +
        '<path class="sim-flow" d="M112 162 Q138 150 158 140" fill="none" stroke="#5aa9e6" stroke-width="2.2"/>' +
        lbl(316, 24, vCut ? 'Đầu cắt vừa hút vừa cắt gel' : 'Mặt cắt dọc nhãn cầu', 'end') + lbl(112, 44, 'Cổng dụng cụ', 'end', 'mut') + lbl(6, 206, 'Cổng truyền dịch', 'start', 'mut') + lbl(150, 208, 'Cổng đèn', 'start', 'mut') +
        lbl(286, 104, 'Hoàng điểm', 'end', 'mut') + (vCut ? lbl(206, 160, 'Gel dịch kính mờ dần', 'middle', 'ok d3') : lbl(214, 160, 'Buồng dịch kính', 'middle', 'mut'));
    } else if (key === 'v-troc') {
      top = eyeTop({}) + frontHubs('sim-fade d2') + vtool('msp', [227.4, 53.4, 140], 'sim-stab', -50) +
        '<path d="M216.7 62.4 L227.4 53.4" stroke="#ffd166" stroke-width="3"/>' + lbl(314, 40, 'Thước 3,0 / 4,0 mm trên cán', 'end') + lbl(6, 24, '3 cổng ở pars plana', 'start');
      cross = scleraZoom({ track: 1, cannula: 1 }) + lbl(316, 14, 'Xuyên chéo qua kết mạc và củng mạc', 'end', 'ok d3');
    } else if (key === 'v-inf') {
      top = eyeTop({}) + frontHubs('') + '<path d="M92.6 166.6 Q60 196 20 214" fill="none" stroke="#b9c2cc" stroke-width="5"/><path class="sim-flow" d="M20 214 Q60 196 92.6 166.6" fill="none" stroke="#5aa9e6" stroke-width="2.2"/>' +
        '<circle class="sim-pulse-soft" cx="92.6" cy="166.6" r="10" fill="none" stroke="#ffd166" stroke-width="2"/>' + lbl(110, 190, 'Cắm hết mối nối', 'start') + lbl(6, 24, 'Dịch truyền giữ nhãn áp', 'start');
    } else if (key === 'v-peel') {
      top = '<rect width="320" height="220" fill="#e4eff5"/><path d="M0 118 H120 Q160 140 200 118 H320 V220 H0 Z" fill="#f2b7b2"/>' +
        '<g stroke="#e08f88" stroke-width="1" fill="none" opacity=".8"><path d="M0 140 H120 Q160 160 200 140 H320"/><path d="M0 162 H120 Q160 178 200 162 H320"/><path d="M0 186 H320"/></g>' +
        '<path d="M0 116 H120 Q140 127 150 128" fill="none" stroke="#9fd0f2" stroke-width="3.5"/><path d="M228 116 H320" fill="none" stroke="#9fd0f2" stroke-width="3.5"/>' +
        '<path class="sim-draw slow" pathLength="1" d="M150 128 Q186 122 214 84" fill="none" stroke="#9fd0f2" stroke-width="3.5"/>' +
        '<path d="M214 30 V200" stroke="#d6453d" stroke-width="1.4" stroke-dasharray="4 4"/>' +
        vtool('forc', [214, 84, 52], 'sim-enter', -60) +
        lbl(6, 24, 'Bóc màng giới hạn trong (ILM)', 'start') + lbl(6, 108, 'ILM', 'start', 'mut') + lbl(6, 152, 'Võng mạc', 'start', 'mut') + lbl(160, 172, 'Hoàng điểm', 'middle', 'mut') + lbl(316, 208, 'Vạch đỏ: đầu kìm đứng yên', 'end', 'ok d3');
    } else if (key === 'v-gas') {
      var t = sideP(30);
      top = sideBase({ gel: 'off' }) + sideHub(-126) + sideHub(126) + sideHub(142) +
        '<clipPath id="vgc"><ellipse cx="176" cy="110" rx="86" ry="86"/></clipPath><g clip-path="url(#vgc)"><rect class="sim-gas" x="80" y="18" width="200" height="72" fill="#ffffff" opacity=".9"/></g>' +
        '<g class="sim-fade d2" fill="#ffd166" stroke="#e0a800" stroke-width=".6"><circle cx="' + (t[0] - 10) + '" cy="' + (t[1] - 10) + '" r="2.6"/><circle cx="' + (t[0] - 16) + '" cy="' + (t[1] + 2) + '" r="2.6"/><circle cx="' + (t[0] - 4) + '" cy="' + (t[1] + 12) + '" r="2.6"/><circle cx="' + (t[0] - 22) + '" cy="' + (t[1] - 6) + '" r="2.6"/></g>' +
        '<path d="M' + (t[0] - 6) + ' ' + (t[1] - 4) + ' l4 6" stroke="#1f2733" stroke-width="2"/>' +
        lbl(176, 56, 'Khí nội nhãn', 'middle') + lbl(316, 206, 'Laser quanh vết rách', 'end', 'ok d3') + lbl(6, 24, 'Làm phẳng võng mạc', 'start');
    } else if (key === 'v-close') {
      top = eyeTop({}) + frontHubs('sim-gone') + lbl(6, 24, 'Rút trocar, kiểm tra rò', 'start');
      cross = scleraZoom({ closed: 1, sut: 1 }) + lbl(316, 14, 'Thường tự đóng; rò thì khâu', 'end', 'ok d3');
    } else if (key === 'v-long') {
      top = sideBase({ long: 1 }) + sideHub(-126, 1) + sideHub(126, 1) +
        '<path d="M130 35.6 L262 95" stroke="#7d8894" stroke-width="2" stroke-dasharray="4 4"/>' +
        vtool('forcL', [296, 108, 24.3], 'sim-enter', -60) +
        lbl(6, 24, 'Mắt trục dài (trên 30 mm)', 'start') + lbl(232, 78, 'Thân ngắn không tới', 'middle', 'mut') + lbl(316, 150, 'Thân 33 mm tới hoàng điểm', 'end', 'ok d3');
    }
    else if (key === 'p-over') {
      top = ptTop({ pt: 1 }) + '<circle class="sim-pulse" cx="120" cy="110" r="8" fill="none" stroke="#d6453d" stroke-width="1.5"/>' +
        lbl(6, 24, 'Mộng thịt phía mũi (nhìn thẳng)', 'start') + lbl(128, 98, 'Đầu: trên giác mạc', 'start') + lbl(88, 160, 'Cổ: vùng rìa', 'middle') + lbl(6, 200, 'Thân: trên kết mạc', 'start');
      cross = ptCross({ pt: 1 }) + lbl(316, 20, 'Đầu mộng bám trên màng Bowman', 'end', 'ok');
    } else if (key === 'p-anes') {
      top = ptTop({ pt: 1, spec: 1 }) + '<ellipse class="sim-grow" cx="74" cy="110" rx="12" ry="22" fill="#9fd0f2" opacity=".55"/>' + vtool('can', [72, 96, -60], 'sim-enter', -60) +
        lbl(160, 16, 'Vành mi giữ mắt mở', 'middle') + lbl(6, 200, 'Tiêm tê dưới kết mạc', 'start');
      cross = ptCross({ pt: 1, fluid: 1 }) + lbl(316, 20, 'Thuốc tê làm phồng, tách mộng khỏi củng mạc', 'end', 'ok d3');
    } else if (key === 'p-head') {
      top = ptTop({ pt: 1, head: 1, spec: 1 }) + vtool('mgl', [124, 110, 180], 'sim-enter', -50) + lbl(6, 24, 'Bóc đầu mộng từ đỉnh về vùng rìa', 'start') + lbl(6, 200, 'Dao golf MGL24, đầu tròn', 'start');
      cross = ptCross({ pt: 'lift', plane: 1, knife: '<g style="transform-box:view-box" transform="translate(206,60)"><g class="sim-enter" style="--from:60px">' + MGL_X + '</g></g>' }) + lbl(316, 20, 'Tách theo mặt phẳng ngay trên màng Bowman', 'end', 'ok d3');
    } else if (key === 'p-excise') {
      top = ptTop({ bare: 1, bareCls: 'sim-fade d2', pt: 1, ptCls: 'sim-out late', rough: 1 }) + '<path class="sim-draw" pathLength="1" d="' + PT_BARE.replace(' Z', '') + '" fill="none" stroke="#d6453d" stroke-width="2.2"/>' +
        lbl(6, 24, 'Cắt thân mộng và mô xơ Tenon', 'start') + lbl(6, 200, 'Lộ vùng củng mạc trần', 'start', 'ok d3');
      cross = ptCross({ bare: 1, rough: 1 }) + lbl(316, 20, 'Còn sót mô trên giác mạc', 'end', 'ok d3');
    } else if (key === 'p-polish') {
      top = ptTop({ bare: 1, rough: 1, roughCls: 'sim-out late' }) + vtool('mgl', [104, 110, 160], 'sim-stab', -40) + lbl(6, 24, 'Cạnh dao golf cạo nhẵn giác mạc', 'start') + lbl(6, 200, 'Bề mặt nhẵn, biểu mô lành đều', 'start', 'ok d3');
      cross = ptCross({ bare: 1, rough: 1, roughCls: 'sim-out late' }) + lbl(316, 20, 'Mô sót được cạo sạch, màng Bowman còn nguyên', 'end', 'ok d3');
    } else if (key === 'p-cautery') top = ptTop({ bare: 1, bleed: 1, bleedCls: 'sim-out late' }) + lbl(6, 24, 'Cầm máu nhẹ trên củng mạc', 'start') + lbl(6, 200, 'Đốt điện lưỡng cực', 'start', 'mut');
    else if (key === 'p-graft') top = ptTop({ bare: 1, donor: 1 }) + lbl(314, 24, 'Lấy mảnh kết mạc phía trên ngoài', 'end') + lbl(314, 92, 'Vạch vàng: mép rìa', 'end', 'ok d3') + lbl(6, 200, 'Mảnh mỏng, không lẫn Tenon', 'start');
    else if (key === 'p-place') top = ptTop({ bare: 1, donor: 1, donorEmpty: 1, donorCls: 'still', graft: 1, graftCls: 'sim-fade d2', move: 1 }) +
      lbl(6, 24, 'Xoay và đặt mảnh ghép đúng chiều', 'start') + lbl(6, 200, 'Mép rìa áp vào vùng rìa', 'start', 'ok d3');
    else if (key === 'p-suture') {
      top = ptTop({ graft: 1, donor: 1, donorEmpty: 1, donorCls: 'still', sut: 1, sutCls: 'sim-fade d2' }) + vtool('needle', [86, 103, 200], 'sim-enter', -50) + lbl(6, 24, 'Khâu các góc và mép mảnh ghép', 'start') + lbl(6, 200, 'Chỉ lụa nguyên bản 8-0 (2024)', 'start');
      cross = ptCross({ graft: 1, needle: 1 }) + lbl(316, 20, 'Có mũi đi vào củng mạc để neo: cần kim hình thang', 'end', 'ok d3');
    } else if (key === 'p-end') top = ptTop({ graft: 1, sut: 1, donor: 1, donorEmpty: 1, donorCls: 'still' }) + '<g class="sim-fade d2" fill="#5aa9e6"><circle cx="150" cy="60" r="3"/><circle cx="170" cy="64" r="3"/></g>' +
      lbl(6, 24, 'Tra kháng sinh, chống viêm, băng mắt', 'start') + lbl(6, 200, 'Theo dõi tái phát, cảm giác cộm', 'start', 'ok d3');
    else if (key === 'k-over') {
      top = kTop({ cloud: 1 }) + lbl(6, 24, 'Giác mạc đục sau viêm loét (sẹo)', 'start') + lbl(160, 212, 'Cửa sổ của mắt không còn trong', 'middle', 'mut');
      cross = kCross({ types: 1 }) + lbl(316, 14, 'PK toàn bộ · DALK lớp trước · EK nội mô', 'end', 'ok');
    } else if (key === 'k-anes') top = kTop({ cloud: 1, spec: 1 }) + lbl(160, 16, 'Vành mi giữ mắt mở', 'middle') + lbl(6, 212, 'Gây tê hoặc gây mê', 'start');
    else if (key === 'k-ring') top = kTop({ cloud: 1, spec: 1, ring: 1, ringCls: 'sim-fade', ringSutCls: 'sim-fade d2' }) + lbl(6, 24, 'Vòng Flieringa khâu vào củng mạc', 'start') + lbl(6, 212, 'Lụa 7-0 tại 4 điểm', 'start', 'ok d3');
    else if (key === 'k-donor') top = '<rect width="320" height="220" fill="#1f2733"/><circle cx="160" cy="110" r="78" fill="#efe9e1"/><circle cx="160" cy="110" r="62" fill="#d8e9f3" stroke="#93b3c6" stroke-width="2"/>' +
      '<circle class="sim-draw slow" pathLength="1" cx="160" cy="110" r="42" fill="none" stroke="#d6453d" stroke-width="2.6"/><circle class="sim-fade d3" cx="160" cy="110" r="42" fill="#cfe6f3" stroke="#7fb2d1" stroke-width="1.6"/>' +
      lbl(6, 24, 'Giác mạc người hiến, mặt nội mô hướng lên', 'start') + lbl(160, 212, 'Khoan từ mặt nội mô, nhỉnh hơn lỗ người nhận', 'middle', 'ok d3');
    else if (key === 'k-trep') {
      top = kTop({ cloud: 1, ring: 1, trep: 1 }) + '<circle class="sim-out late" cx="160" cy="110" r="40" fill="#e9e4dc"/>' + lbl(6, 24, 'Khoan giác mạc người nhận', 'start') + lbl(6, 212, 'Cắt hết chu vi bằng kéo giác mạc', 'start', 'ok d3');
      cross = kCross({ junction: 1 }) + '<rect class="sim-out late" x="135" y="40" width="115" height="59" fill="#f1f8fc"/>' + lbl(316, 14, 'Phần giác mạc bệnh được lấy ra', 'end', 'ok d3');
    } else if (key === 'k-card') top = kTop({ cloud: 1, cloudR: 56, ring: 1, graft: 1, graftCls: 'sim-fade', card: 1, cardCls: 'sim-fade d2' }) + lbl(6, 24, 'Đặt mảnh ghép, khâu tạm 4 điểm', 'start') + lbl(6, 212, '12, 3, 6, 9 giờ: chỉ lụa xanh', 'start', 'ok d3');
    else if (key === 'k-run') {
      top = kTop({ cloud: 1, ring: 1, graft: 1, card: 1, run: 1 }) + lbl(6, 24, 'Khâu vắt liên tục Nylon 10-0', 'start') + lbl(6, 212, 'Khoảng 24 mũi bằng một kim', 'start', 'ok d3');
      cross = kCross({ junction: 1, needle: 'M110 40 A26 26 0 0 0 160 40' }) + lbl(316, 14, 'Kim 7/16 vòng: vào bên nhận, ra bên ghép, đủ sâu', 'end', 'ok d3');
    } else if (key === 'k-adjust') top = kTop({ cloud: 1, ring: 1, graft: 1, card: 1, cardCls: 'sim-out late', run: 1, runCls: 'still', knot: 1 }) + lbl(6, 24, 'Tháo mũi tạm, chỉnh độ căng chỉ', 'start') + lbl(6, 212, 'Vùi nút chỉ để giảm cộm, giảm loạn thị', 'start', 'ok d3');
    else if (key === 'k-end') top = kTop({ cloud: 1, ring: 1, ringCls: 'sim-out late', ringSutCls: 'sim-out late', graft: 1, run: 1, runCls: 'still', knot: 1 }) + '<g class="sim-fade d2" fill="#5aa9e6"><circle cx="160" cy="110" r="3"/><circle cx="148" cy="118" r="2.4"/></g>' +
      lbl(6, 24, 'Tái tạo tiền phòng, kiểm tra kín', 'start') + lbl(6, 212, 'Tháo vòng Flieringa', 'start', 'ok d3');
    else if (key === 'k-curve') {
      top = kTop({ cloud: 1, graft: 1, run: 1, runCls: 'still' }) + lbl(6, 24, 'Một kim đi hết vòng khâu', 'start');
      cross = kCross({ junction: 1, needle: 'M110 40 A26 26 0 0 0 160 40', needle2: 'M106 40 A40 40 0 0 0 164 40' }) + lbl(316, 14, 'Đen: 7/16 vòng (G) · Đỏ: 3/8 vòng (E)', 'end', 'ok d3');
    }
    else if (key === 'l-over') {
      top = lTop({ axis: 1 }) + lbl(6, 24, 'Kinh tuyến dốc (đỏ) cong hơn kinh tuyến phẳng', 'start') + lbl(160, 212, 'Loạn thị giác mạc', 'middle', 'mut');
      cross = lRays(1) + lbl(316, 14, 'Ánh sáng không hội tụ về một điểm', 'end', 'ok');
    } else if (key === 'l-measure') top = lTop({ topo: 1 }) + lbl(6, 24, 'Bản đồ giác mạc: vùng đỏ là kinh tuyến dốc', 'start') + lbl(6, 212, 'Đo trục, độ loạn thị, độ dày ngoại vi', 'start', 'ok d3');
    else if (key === 'l-mark') {
      top = lTop({ marks: 1 }) + '<g class="sim-fade d2" stroke="#d6453d" stroke-width="2" fill="none" opacity=".8"><path d="M84 ' + 98 + ' l10 3"/><path d="M226 119 l10 3"/><path d="M118 40 q42 -20 84 0" marker-end=""/></g>' + lbl(6, 24, 'Đánh dấu trục ngang khi bệnh nhân ngồi', 'start') + lbl(6, 212, 'Nằm xuống, nhãn cầu xoay nhẹ (vạch đỏ)', 'start', 'ok d3');
      cross = '<rect width="320" height="150" fill="#f1f8fc"/>' + lbl(10, 30, 'Đúng trục', 'start') + '<rect x="110" y="18" width="180" height="16" rx="4" fill="#2f855a"/>' + lbl(296, 31, '100%', 'start', 'mut') +
        lbl(10, 70, 'Lệch 10°', 'start') + '<rect x="110" y="58" width="180" height="16" rx="4" fill="#e4e8ec"/><rect class="sim-grow" x="110" y="58" width="126" height="16" rx="4" fill="#d6453d"/>' + lbl(242, 71, 'khoảng 70%', 'start', 'mut') +
        lbl(316, 112, 'Lệch 10° mất khoảng 30% hiệu quả', 'end', 'ok d3') + lbl(316, 134, 'Minami, Miyata 2011', 'end', 'mut');
    } else if (key === 'l-ring') top = lTop({ marks: 1, ring: 1, plan: 1, axis: 1, axisCls: 'sim-fade' }) + lbl(6, 24, 'Vòng chia độ: đánh dấu vị trí, độ dài cung', 'start') + lbl(6, 212, 'Hai cung trên kinh tuyến dốc', 'start', 'ok d3');
    else if (key === 'l-cut') {
      top = lTop({ marks: 1, plan: 1, planCls: 'still', arcs: 1 }) + vtool('mlr', [206, 53, -40], 'sim-enter') + lbl(6, 24, 'Rạch hai đường cung ở vùng rìa', 'start') + lbl(6, 212, 'Dao vuông góc bề mặt, lực ổn định', 'start', 'ok d3');
      cross = lCross({ cut: 22, knife: 1 }) + lbl(6, 14, 'Độ sâu đều suốt chiều dài cung', 'start', 'ok');
    } else if (key === 'l-flat') {
      top = lTop({ arcs: 1, arcsCls: 'still', axis: 1, axisCls: 'sim-out late' }) + lbl(6, 24, 'Kinh tuyến dốc được làm phẳng', 'start') + lbl(6, 212, 'Chênh lệch hai kinh tuyến giảm', 'start', 'ok d3');
      cross = lRays(0) + lbl(316, 14, 'Sau LRI', 'end', 'ok');
    } else if (key === 'l-end') top = lTop({ arcs: 1, arcsCls: 'still' }) + '<g class="sim-fade d2" fill="#5aa9e6"><circle cx="150" cy="50" r="3"/><circle cx="170" cy="56" r="2.4"/><circle cx="160" cy="44" r="2"/></g>' + lbl(6, 24, 'Rửa BSS, kiểm tra không thủng', 'start') + lbl(6, 212, 'Kháng sinh nhỏ', 'start', 'ok d3');
    else if (key === 'l-choose') {
      top = lTop({ arcs: 1, arcsCls: 'still' }) + lbl(6, 24, 'Bốn mã MLR, mỗi mã một độ sâu', 'start');
      cross = lCross({ depths: 1 }) + lbl(316, 146, 'Dung sai ± 20 µm', 'end', 'ok d3');
    }
    else if (key === 's-over') {
      top = sEyes(-22) + lbl(6, 24, 'Lác trong: mắt phải lệch vào phía mũi', 'start') + lbl(160, 212, 'Hai mắt không cùng nhìn một điểm', 'middle', 'mut');
      cross = '<rect width="320" height="150" fill="#f1f8fc"/>' + lbl(80, 22, 'Lùi cơ: làm yếu', 'middle', 'ok') + lbl(240, 22, 'Rút ngắn: làm mạnh', 'middle', 'ok') +
        '<rect x="20" y="60" width="70" height="20" fill="#c7605a"/><path d="M110 50 V90" stroke="#9aa5b1" stroke-dasharray="3 3"/><g class="sim-fade d2"><path d="M92 92 L72 92" stroke="#2f855a" stroke-width="2"/></g>' + lbl(80, 110, 'Khâu lùi ra sau', 'middle', 'mut') +
        '<rect x="180" y="60" width="100" height="20" fill="#c7605a"/><rect class="sim-fade d2" x="240" y="58" width="22" height="24" fill="#f1f8fc" stroke="#d6453d" stroke-dasharray="3 2"/>' + lbl(240, 110, 'Cắt một đoạn, khâu chỗ cũ', 'middle', 'mut');
    } else if (key === 's-ctrl') top = sTop({ ctrl: 1 }) + lbl(6, 24, 'Gây mê (trẻ em) hoặc gây tê, đặt vành mi', 'start') + lbl(6, 212, 'Mũi khâu kiểm soát xoay nhãn cầu (nếu cần)', 'start', 'ok d3');
    else if (key === 's-conj') top = sTop({ conj: 1 }) + lbl(6, 24, 'Mở kết mạc, tách bao Tenon', 'start') + lbl(6, 212, 'Tiếp cận cơ trực trong phía mũi', 'start', 'ok d3');
    else if (key === 's-hook') top = sTop({ conj: 1, conjCls: 'still', mus: 1, musCls: 'sim-fade', hook: 1 }) + lbl(6, 24, 'Móc lác nâng cơ, bộc lộ chỗ bám', 'start') + lbl(6, 212, 'Thấy rõ hai bờ cơ', 'start', 'ok d3');
    else if (key === 's-lock') top = sTop({ conj: 1, conjCls: 'still', mus: 1, lock: 1 }) + lbl(6, 24, 'Khâu khóa cơ gần chỗ bám', 'start') + lbl(6, 212, 'Chỉ PGA tím tự tiêu, khóa hai bờ cơ', 'start', 'ok d3');
    else if (key === 's-cut') top = sTop({ conj: 1, conjCls: 'still', mus: 1, lock: 1, lockCls: 'still', gap: 1 }) + lbl(6, 24, 'Cắt cơ khỏi chỗ bám', 'start') + lbl(6, 212, 'Cơ đã được chỉ giữ, không tuột', 'start', 'ok d3');
    else if (key === 's-measure') top = sTop({ conj: 1, conjCls: 'still', mus: 1, ins: 66, lock: 1, lockCls: 'still', measure: 46 }) + lbl(6, 24, 'Đo khoảng lùi bằng compa', 'start') + lbl(6, 212, 'Theo kế hoạch trước mổ của bác sĩ', 'start', 'ok d3');
    else if (key === 's-suture') {
      top = sTop({ conj: 1, conjCls: 'still', mus: 1, musCls: 'sim-enter', ins: 46, oldIns: 1, sut: 1 }) + lbl(6, 24, 'Khâu cơ vào củng mạc ở vị trí mới', 'start') + lbl(6, 212, 'Vạch xám: chỗ bám cũ', 'start', 'ok d3');
      cross = sCross({ k: 1 }) + lbl(6, 14, 'Kim 1/4 vòng đi nông trong củng mạc', 'start', 'ok');
    } else if (key === 's-close') top = sTop({ conj: 1, conjCls: 'still', mus: 1, ins: 46, sut: 1, sutCls: 'still', close: 1 }) + lbl(6, 24, 'Kiểm tra vị trí cơ, khâu kết mạc', 'start') + lbl(6, 212, 'Chỉ 8-0 PGA hoặc Nylon', 'start', 'ok d3');
    else if (key === 's-needle') {
      top = sTop({ mus: 1, ins: 46, sut: 1, sutCls: 'still' }) + lbl(6, 24, 'Kim lục giác X, cong 1/4 vòng K', 'start');
      cross = sCross({ k: 1, e: 1 }) + lbl(6, 14, 'Đen: 1/4 vòng đi nông · Đỏ: 3/8 vòng đi sâu hơn', 'start', 'ok d3');
    }
    else if (key === 'b-over') {
      top = bTop({ tear: 1, tearCls: 'still' }) + lbl(6, 24, 'Vết rách võng mạc chu biên (đỏ)', 'start') + lbl(6, 212, 'Đai độn sẽ khâu ngoài củng mạc', 'start', 'ok d3');
      cross = bCross({}) + lbl(6, 14, 'Mặt cắt thành nhãn cầu: võng mạc bong', 'start', 'ok');
    } else if (key === 'b-conj') top = bTop({ conj: 1, ring: 1, ringCls: 'sim-draw slow' }) + lbl(6, 24, 'Mở kết mạc quanh vùng rìa', 'start') + lbl(6, 212, 'Tách bao Tenon, bộc lộ củng mạc', 'start', 'ok d3');
    else if (key === 'b-ctrl') top = sTop({ conj: 1, conjCls: 'still', mus: 1, musCls: 'sim-fade', ctrl: 1, ctrlCls: 'sim-fade d2' }) + lbl(6, 24, 'Mũi khâu kiểm soát qua cơ trực', 'start') + lbl(6, 212, 'Lụa 4-0, kim tròn không cắt cơ', 'start', 'ok d3');
    else if (key === 'b-locate') top = bTop({ tear: 1, mark: 1 }) + lbl(6, 24, 'Soi đáy mắt, ấn củng mạc tìm vết rách', 'start') + lbl(6, 212, 'Đánh dấu (X) lên mặt ngoài củng mạc', 'start', 'ok d3');
    else if (key === 'b-cryo') top = bTop({ tear: 1, tearCls: 'still', mark: 1, markCls: 'still', cryo: 1 }) + lbl(6, 24, 'Đông lạnh qua củng mạc quanh vết rách', 'start') + lbl(6, 212, 'Tạo sẹo dính võng mạc', 'start', 'ok d3');
    else if (key === 'b-band') {
      top = bTop({ tear: 1, tearCls: 'still', band: 1 }) + lbl(6, 24, 'Luồn đai silicone dưới các cơ trực', 'start') + lbl(6, 212, 'Đai quanh chu vi nhãn cầu', 'start', 'ok d3');
      cross = bCross({ buck: 1 }) + lbl(6, 14, 'Đai ấn thành nhãn cầu vào phía vết rách', 'start', 'ok');
    } else if (key === 'b-suture') {
      top = bTop({ band: 1, bandCls: 'still', sut: 1 }) + lbl(6, 24, 'Khâu cố định đai vào củng mạc', 'start') + lbl(6, 212, 'Chỉ polyester bện trắng 5-0', 'start', 'ok d3');
      cross = bCross({ buck: 1, k: 1 }) + lbl(6, 14, 'Kim xúc nông trong củng mạc, không thủng', 'start', 'ok');
    } else if (key === 'b-check') {
      top = bTop({ band: 1, bandCls: 'still', sut: 1, sutCls: 'still' }) + lbl(6, 24, 'Soi đáy mắt: vết rách nằm trên gờ độn', 'start') + lbl(6, 212, 'Kiểm tra tưới máu đĩa thị, nhãn áp', 'start', 'ok d3');
      cross = bCross({ buck: 1, att: 1 }) + lbl(6, 14, 'Võng mạc áp lại', 'start', 'ok');
    } else if (key === 'b-close') top = bTop({ band: 1, bandCls: 'still', sut: 1, sutCls: 'still', close: 1 }) + lbl(6, 24, 'Đóng kết mạc', 'start') + lbl(6, 212, 'Chỉ 2090 PGA 8-0 tự tiêu', 'start', 'ok d3');
    else if (key === 'b-needle') {
      top = '<rect width="320" height="220" fill="#f1f8fc"/>' + lbl(160, 24, 'Tiết diện đầu kim', 'middle') +
        '<g class="sim-fade"><path d="M50 110 l30 -22 h40 l30 22 l-30 22 h-40 Z" fill="#ffd166" stroke="#8a6d1f" stroke-width="2"/><path d="M50 110 H150" stroke="#d6453d" stroke-width="3"/></g>' + lbl(100, 160, 'Lục giác X', 'middle', 'ok') + lbl(100, 178, 'Cạnh cắt ở giữa', 'middle', 'mut') + lbl(100, 196, 'Ít lệch hướng', 'middle', 'mut') +
        '<g class="sim-fade d2"><path d="M190 96 h80 l-12 28 h-56 Z" fill="#ffd166" stroke="#8a6d1f" stroke-width="2"/><path d="M202 124 H258" stroke="#d6453d" stroke-width="3"/></g>' + lbl(230, 160, 'Hình thang Z', 'middle', 'ok d2') + lbl(230, 178, 'Cạnh cắt mặt dưới', 'middle', 'mut d2') + lbl(230, 196, 'Dễ lệch hướng hơn', 'middle', 'mut d2');
      cross = bCross({ buck: 1, att: 1, k: 1 }) + lbl(6, 14, 'XK08-33: lục giác · 1/4 vòng · 8 mm · Ø 0,33', 'start', 'ok');
    }
    else if (key === 'i-over') {
      top = eyeTop({ dil: true }) + lbl(6, 24, 'Mắt không còn bao đỡ IOL', 'start') + lbl(6, 212, 'Cần điểm tựa mới trên củng mạc', 'start', 'ok d3');
      cross = iCross({ torn: 1, sulcus: 1 }) + lbl(6, 14, 'Mặt cắt bán phần trước', 'start', 'ok');
    } else if (key === 'i-flap') top = iTop({ conj: 1, flap: 1 }) + lbl(6, 24, 'Mở kết mạc, tạo vạt củng mạc 2 phía', 'start') + lbl(6, 212, 'Chỗ vùi nút chỉ sau này', 'start', 'ok d3');
    else if (key === 'i-pass') {
      top = iTop({ conj: 1, conjCls: 'still', flap: 1, flapCls: 'still', thread: 1, needle: 1 }) + lbl(6, 24, 'Luồn chỉ: kim thẳng xuyên qua hậu phòng', 'start') + lbl(6, 212, 'Chỉ polypropylene xanh dương', 'start', 'ok d3');
      cross = iCross({ sulcus: 1, pass: 1 }) + lbl(6, 14, 'Vào rãnh thể mi, ra phía đối diện', 'start', 'ok');
    } else if (key === 'i-tie') {
      top = iTop({ flap: 1, flapCls: 'still', thread: 1, threadCls: 'still', iol: 1, iolCls: 'sim-fade' }) + lbl(6, 24, 'Buộc chỉ vào càng IOL', 'start') + lbl(6, 212, 'Hoặc vòng chỉ thắt quanh càng (2451L)', 'start', 'ok d3');
    } else if (key === 'i-insert') {
      top = iTop({ flap: 1, flapCls: 'still', iol: 1 }) + lbl(6, 24, 'Đưa IOL vào hậu phòng', 'start') + lbl(6, 212, 'Càng IOL nằm ở rãnh thể mi', 'start', 'ok d3');
      cross = iCross({ sulcus: 1, iol: 1, sut: 1 }) + lbl(6, 14, 'Càng IOL trong rãnh thể mi, chỉ neo ra củng mạc', 'start', 'ok');
    } else if (key === 'i-center') {
      top = iTop({ flap: 1, flapCls: 'still', iol: 1, iolCls: 'still', knot: 1 }) + lbl(6, 24, 'Cân IOL ở giữa, thắt chỉ', 'start') + lbl(6, 212, 'Vùi nút dưới vạt, không lộ chỉ', 'start', 'ok d3');
      cross = iCross({ iol: 1, iolCls: 'still', sut: 1, sutCls: 'still' }) + lbl(6, 14, 'IOL nằm giữa, không nghiêng', 'start', 'ok');
    } else if (key === 'i-close') top = iTop({ flap: 1, flapCls: 'still', iol: 1, iolCls: 'still', knot: 1, knotCls: 'still', close: 1 }) + lbl(6, 24, 'Khâu củng mạc, kết mạc', 'start') + lbl(6, 212, 'Nylon 8-0 hoặc PGA 8-0', 'start', 'ok d3');
    else if (key === 'i-yamane') {
      top = iTop({ iol: 1, iolCls: 'sim-fade' }) + lbl(6, 24, 'Kỹ thuật Yamane để phân biệt', 'start') + lbl(6, 212, 'Thường không cần chỉ cố định IOL', 'start', 'ok d3');
      cross = iCross({ sulcus: 1, yam: 1 }) + lbl(6, 14, 'Hai kim tiêm luồn càng IOL ra củng mạc', 'start', 'ok');
    } else if (key === 'i-codes') {
      top = '<rect width="320" height="220" fill="#f1f8fc"/>' + lbl(160, 24, 'Hai kỹ thuật khâu, hai nhóm mã', 'middle') +
        '<g class="sim-fade"><path d="M40 70 H120" stroke="#5d6b7a" stroke-width="3"/><path d="M40 70 q-10 30 10 50" fill="none" stroke="#5d6b7a" stroke-width="3"/><path d="M120 70 Q150 100 190 90" fill="none" stroke="#2f6fd0" stroke-width="2"/></g>' + lbl(80, 140, 'Cặp chỉ 2 đầu kim', 'middle', 'ok') + lbl(80, 158, '1455P (10-0) · 1465P (9-0)', 'middle', 'mut') + lbl(80, 176, 'Kim thẳng + kim cong 7/16', 'middle', 'mut') +
        '<g class="sim-fade d2"><path d="M220 70 H280" stroke="#5d6b7a" stroke-width="3"/><path d="M220 70 Q200 70 200 90 Q200 108 222 104 Q236 96 222 86" fill="none" stroke="#2f6fd0" stroke-width="2"/></g>' + lbl(240, 140, 'Chỉ có vòng sẵn', 'middle', 'ok d2') + lbl(240, 158, '2451L (10-0) · 2452L (9-0)', 'middle', 'mut d2') + lbl(240, 176, 'Kim VK15-24', 'middle', 'mut d2');
    }
    else if (key === 'm-over') {
      top = mTop({ mark: 1, markCls: 'still' }) + lbl(6, 24, 'Mi trên bình thường', 'start') + lbl(240, 34, 'Nếp mi', 'start', 'mut') + lbl(6, 212, 'Lông mi hướng ra ngoài, không chạm giác mạc', 'start', 'ok d3');
      cross = mCross({}) + lbl(36, 146, 'Da', 'end', 'mut') + lbl(54, 18, 'Cơ vòng mi', 'start', 'mut') + lbl(90, 100, 'Cân cơ', 'end', 'mut') + lbl(128, 70, 'Sụn mi', 'start', 'ok') + lbl(134, 20, 'Kết mạc mi', 'start', 'mut');
    } else if (key === 'm-ptos') {
      top = mTop({ ptos: 1 }) + lbl(6, 24, 'Sụp mi: mi trên sa che đồng tử', 'start') + lbl(6, 212, 'Thường do cân cơ nâng mi giãn hoặc tách', 'start', 'ok d3');
      cross = mCross({ ptos: 1 }) + lbl(6, 14, 'Mặt cắt dọc mi trên', 'start', 'ok');
    } else if (key === 'm-mark') top = mTop({ ptos: 1, ptosCls: 'still', mark: 1, inj: 1 }) + lbl(6, 24, 'Đánh dấu nếp mi khi ngồi, tiêm tê', 'start') + lbl(6, 212, 'Bệnh nhân vẫn mở, nhắm mắt được', 'start', 'ok d3');
    else if (key === 'm-incise') {
      top = mTop({ ptos: 1, ptosCls: 'still', mark: 1, markCls: 'still', cut: 1 }) + lbl(6, 24, 'Rạch da theo nếp mi', 'start') + lbl(6, 212, 'Tách cơ vòng mi bên dưới', 'start', 'ok d3');
      cross = mCross({ ptos: 1, apoCls: 'still', cut: 1 }) + lbl(6, 14, 'Đường rạch qua da và cơ vòng mi', 'start', 'ok');
    } else if (key === 'm-expose') {
      top = mTop({ ptos: 1, ptosCls: 'still', cut: 1, cutCls: 'still', open: 1 }) + lbl(6, 24, 'Mở vách hốc mắt', 'start') + lbl(6, 212, 'Bộc lộ cân cơ nâng mi và sụn mi', 'start', 'ok d3');
      cross = mCross({ ptos: 1, apoCls: 'still', hi: 1 }) + lbl(6, 14, 'Vàng: cân cơ nâng mi và sụn mi', 'start', 'ok');
    } else if (key === 'm-adv') {
      top = mTop({ ptos: 1, ptosCls: 'still', cut: 1, cutCls: 'still', open: 1, sut: 1 }) + lbl(6, 24, 'Khâu cân cơ nâng mi vào sụn mi', 'start') + lbl(6, 212, 'Chỉ không tiêu: Nylon hoặc PP', 'start', 'ok d3');
      cross = mCross({ adv: 1 }) + lbl(6, 14, 'Mũi khâu kéo cân cơ về sụn mi', 'start', 'ok');
    } else if (key === 'm-adjust') top = mTop({ cut: 1, cutCls: 'still', sut: 1, sutCls: 'still' }) + lbl(6, 24, 'Bệnh nhân mở mắt, kiểm tra', 'start') + lbl(6, 212, 'Chỉnh chiều cao và độ cong bờ mi', 'start', 'ok d3');
    else if (key === 'm-skin') {
      top = mTop({ skin: 1 }) + lbl(6, 24, 'Tái tạo nếp mi, khâu da', 'start') + lbl(6, 212, 'Chỉ Nylon mảnh, sẹo ít lộ', 'start', 'ok d3');
      cross = mCross({ adv: 1, advCls: 'still', skin: 1 }) + lbl(6, 14, 'Đóng da theo nếp mi', 'start', 'ok');
    } else if (key === 'm-entro') {
      top = mTop({ entro: 1, mark: 1, markCls: 'still' }) + lbl(6, 24, 'Quặm mi: lông mi quay vào trong', 'start') + lbl(6, 212, 'Cọ giác mạc mỗi lần chớp mắt', 'start', 'ok d3');
      cross = mCross({ entro: 1, u: 1 }) + lbl(6, 14, 'Khâu chữ U: mặt sau mi ra da nếp mi', 'start', 'ok');
    } else if (key === 'm-tie') {
      top = mTop({ mark: 1, markCls: 'still', sut: 1 }) + lbl(6, 24, 'Thắt chỉ: bờ mi lật ra ngoài', 'start') + lbl(6, 212, 'Lông mi không còn chạm giác mạc', 'start', 'ok d3');
      cross = mCross({}) + lbl(6, 14, 'Lông mi hướng ra ngoài trở lại', 'start', 'ok');
    } else if (key === 'm-needle') {
      top = '<rect width="320" height="220" fill="#f1f8fc"/>' + lbl(160, 24, 'Hai bộ mã chỉ cho mi mắt', 'middle') +
        '<g class="sim-fade" fill="none" stroke="#5d6b7a" stroke-width="3"><path d="M30 110 A50 50 0 0 1 130 110"/></g>' + lbl(80, 70, '15 mm', 'middle', 'mut') + lbl(80, 136, 'Quặm mi, tạo mí đôi', 'middle', 'ok') + lbl(80, 154, 'Kim tròn đầu cắt', 'middle', 'mut') + lbl(80, 170, 'YE15-33', 'middle', 'mut') + lbl(80, 190, '3365 · 3388 · 3386', 'middle', 'mut') + lbl(80, 206, '3309 · 3312', 'middle', 'mut') +
        '<g class="sim-fade d2" fill="none" stroke="#5d6b7a" stroke-width="3"><path d="M206 110 A34 34 0 0 1 274 110"/></g>' + lbl(240, 70, '8–11 mm', 'middle', 'mut d2') + lbl(240, 136, 'Sụp mi', 'middle', 'ok d2') + lbl(240, 154, 'Kim chích PE hoặc', 'middle', 'mut d2') + lbl(240, 170, 'tròn đầu cắt Y5E', 'middle', 'mut d2') + lbl(240, 190, '3361 · 3364 · 3382', 'middle', 'mut d2') + lbl(240, 206, '3314 · 3317', 'middle', 'mut d2');
    }
    else top = eyeTop({ dil: true, cat: true });
    return '<svg class="sim-top" viewBox="0 0 320 220" role="img" aria-label="Nhìn qua kính hiển vi">' + top + '</svg>' +
      (cross ? '<div class="sim-cap">Mặt cắt</div><svg class="sim-cross" viewBox="0 0 320 150" role="img" aria-label="Mặt cắt giác mạc">' + cross + '</svg>' : '');
  }
  var S = null;
  function simStart(l) {
    var sim = SIM[l.sim];
    S = { l: l, sim: sim, i: 0, ans: {} };
    document.body.classList.add('in-lesson');
    simRender();
  }
  function simRender() {
    var l = S.l, st = S.sim.steps, n = st.length, s = st[S.i], last = S.i === n - 1, nq = l.n || 12;
    if (last) { store.seen[l.id] = store.seen[l.id] || Date.now(); saveLocal(); }
    function list(v) { return String(v || '').split(/\s*\|\s*/).filter(Boolean); }
    var chips = st.map(function (x, k) {
      var mani = x.mani && x.mani.length;
      return '<button class="sim-chip' + (k === S.i ? ' on' : '') + (mani ? ' mani' : '') + '" data-sj="' + k + '">' + (x.no ? '<b>' + esc(x.no) + '</b>' : '') + esc(x.short || x.title) + '</button>';
    }).join('');
    var body = '<div class="th-kick">' + esc(S.sim.title) + (s.no ? ' · Bước ' + esc(s.no) + '/' + esc(S.sim.max) : '') + '</div><h2 class="th-front">' + esc(s.title) + '</h2>' +
      '<div class="sim-stage" id="sim-stage"><div class="sim-cap">Nhìn qua kính hiển vi</div>' + simScene(s.scene) + '</div>' +
      '<div class="sim-bar"><button class="btn ghost small" data-replay>' + icon('play', 14) + ' Xem lại</button><span>Sơ đồ minh hoạ, đơn giản hoá, không theo tỷ lệ</span></div>';
    if (s.img) body += '<figure class="sim-real"><img src="' + esc(s.img) + '" alt="" loading="lazy"><figcaption>' + esc(s.cap || 'Hình 3D ca mổ') + ' · MMH Wiki</figcaption></figure>';
    if (s.doing) body += '<div class="sim-blk"><h3>Bác sĩ làm gì</h3><p>' + esc(s.doing) + '</p></div>';
    if (s.why) body += '<div class="sim-blk"><h3>Vì sao làm vậy</h3><p>' + esc(s.why) + '</p></div>';
    if (s.how) body += '<div class="sim-blk"><h3>Đường rạch được tạo thế nào</h3><p>' + esc(s.how) + '</p></div>';
    if (s.figs && s.figs.length) body += s.figs.map(function (k) { var f = SIM_FIG[k]; return f ? '<div class="sim-blk sim-fig"><h3>' + esc(f.t) + '</h3><div class="sim-figsvg">' + f.svg() + '</div>' + (f.n ? '<p class="sim-note">' + esc(f.n) + '</p>' : '') + '</div>' : ''; }).join('');
    if (s.mani && s.mani.length) body += '<div class="sim-blk"><h3>Sản phẩm MANI ở bước này</h3><div class="sim-prods">' + s.mani.map(function (m) {
      var im = simImg(m.code);
      return '<div class="sim-prod' + (im ? '' : ' noimg') + '">' + (im ? '<img src="' + im + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(m.code) + '</b><p>' + esc(m.why) + '</p></div></div>';
    }).join('') + '</div></div>';
    else if (s.no) body += '<div class="sim-blk sim-none"><p>Bước này chưa dùng sản phẩm MANI. ' + esc(s.link || '') + '</p></div>';
    if (s.cases && s.cases.length) body += '<div class="sim-blk"><h3>Khi đi tuyến</h3>' + s.cases.map(function (c) {
      var p = c.split(/\s*→\s*/);
      return '<div class="sim-case"><div class="sim-dr">' + esc(p[0]) + '</div>' + (p[1] ? '<div class="sim-you">' + icon('check', 14) + ' ' + esc(p.slice(1).join(' → ')) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
    if (s.field) body += '<div class="sim-blk sim-field"><h3>Ghi nhận khi đi tuyến</h3><p>' + esc(s.field) + '</p></div>';
    if (s.faq && s.faq.length) body += '<div class="sim-blk sim-faq"><h3>Câu hỏi hay gặp · chạm để xem</h3>' + s.faq.map(function (x) { return '<details><summary>' + esc(x.q) + '</summary><p>' + esc(x.a) + '</p></details>'; }).join('') + '</div>';
    if (s.ask) body += '<div class="sim-blk sim-ask"><h3>Hỏi bác sĩ</h3><p>“' + esc(s.ask) + '”</p></div>';
    if (s.sell) body += '<div class="sim-sell">' + list(s.sell).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
    if (s.map && S.i === 0) body += '<div class="sim-blk"><h3>Các bước của ca mổ</h3><ol class="sim-map">' + st.slice(1).map(function (x, k) {
      return '<li data-sj="' + (k + 1) + '"' + (x.mani && x.mani.length ? ' class="mani"' : '') + '><b>' + esc(x.title) + '</b>' + (x.mani && x.mani.length ? '<span>' + esc(x.mani.map(function (m) { return m.code; }).join(' · ')) + '</span>' : '') + '</li>';
    }).join('') + '</ol><p class="sim-note">Dấu đỏ: bước có sản phẩm MANI. Chạm vào một bước để xem chi tiết.</p></div>';
    if (s.q) {
      var a = S.ans[S.i], opts = s.opts || (s.opts = shuffle([s.right].concat(s.wrong)));
      body += '<div class="sim-blk sim-quiz"><h3>Kiểm tra nhanh</h3><p class="sim-qq">' + esc(s.q) + '</p>' + opts.map(function (o, k) {
        var cl = a == null ? '' : o === s.right ? ' right' : (a === k ? ' wrong' : '');
        return '<button class="opt sim-opt' + cl + '" data-sa="' + k + '"' + (a != null ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + (a != null ? '<p class="sim-fb ' + (opts[a] === s.right ? 'ok' : 'no') + '">' + (opts[a] === s.right ? 'Đúng. ' : 'Chưa đúng. Đáp án: ' + esc(s.right) + '. ') + esc(s.expl || '') + '</p>' : '') + '</div>';
    }
    if (s.src) body += '<div class="th-src">Căn cứ: ' + esc(s.src) + '</div>';
    app.innerHTML = '<div class="lesson th sim" style="--c:' + l.chapter.color + '">' +
      '<div class="ls-top"><button class="icon-btn" data-sq aria-label="Thoát">' + icon('x', 22) + '</button>' +
      '<div class="ls-bar"><i style="width:' + Math.round(100 * (S.i + 1) / n) + '%"></i></div><span class="th-count">' + (S.i + 1) + '/' + n + '</span></div>' +
      '<div class="th-steps"><span class="on"><b>1</b> Xem ca mổ</span><i></i><span><b>2</b> Kiểm tra</span></div>' +
      '<div class="sim-chips" id="sim-chips">' + chips + '</div>' +
      '<div class="th-card" id="th-card">' + body + '</div>' +
      '<div class="ls-foot"><div class="ls-foot-in th-nav"><button class="btn ghost" data-sp' + (S.i ? '' : ' disabled') + '>‹ Trước</button>' +
      (last ? '<button class="btn big" data-st>Làm bài kiểm tra · ' + nq + ' câu</button>' : '<button class="btn big" data-sn>' + (S.i ? 'Bước tiếp ›' : 'Bắt đầu ca mổ ›') + '</button>') + '</div></div></div>';
    window.scrollTo(0, 0);
    var on = app.querySelector('.sim-chip.on'), cw = document.getElementById('sim-chips');
    if (on && cw) cw.scrollLeft = on.offsetLeft - cw.clientWidth / 2 + on.clientWidth / 2;
    app.querySelector('[data-sq]').addEventListener('click', function () { S = null; history.replaceState(null, '', '#/'); home(l.chapter.id); });
    var pv = app.querySelector('[data-sp]'); if (pv) pv.addEventListener('click', function () { if (S.i) { S.i--; simRender(); } });
    var nx = app.querySelector('[data-sn]'); if (nx) nx.addEventListener('click', function () { S.i++; sfx.tap(); simRender(); });
    var tt = app.querySelector('[data-st]'); if (tt) tt.addEventListener('click', function () { S = null; history.replaceState(null, '', '#/bai/' + l.id); startLesson(l, buildLesson(l)); });
    app.querySelectorAll('[data-sj]').forEach(function (b) { b.addEventListener('click', function () { S.i = +b.getAttribute('data-sj'); sfx.tap(); simRender(); }); });
    app.querySelector('[data-replay]').addEventListener('click', function () { document.getElementById('sim-stage').innerHTML = '<div class="sim-cap">Nhìn qua kính hiển vi</div>' + simScene(s.scene); });
    app.querySelectorAll('[data-sa]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = +b.getAttribute('data-sa'); S.ans[S.i] = k;
        if (s.opts[k] === s.right) sfx.ok(); else sfx.bad();
        var y = window.scrollY; simRender(); window.scrollTo(0, y);
      });
    });
  }
  function simRows(by, x, f) {
    var m = /^Ca mổ · ([\w-]+) · (.+)$/.exec(x.g || ''); if (!m) return false;
    var sim = (by.__sim || (by.__sim = {}))[m[1]] || (by.__sim[m[1]] = { id: m[1], title: m[2], steps: [], max: 0 });
    var no = String(f['Bước'] || '').trim();
    var step = { no: /^\d+$/.test(no) ? no : '', title: x.t, short: f['Ngắn'] || '', scene: f['Cảnh'] || '', doing: f['Làm gì'] || '', why: f['Vì sao'] || '', how: f['Đường rạch'] || '',
      img: String(f['Hình'] || '').split(/\s*::\s*/)[0], cap: String(f['Hình'] || '').split(/\s*::\s*/)[1] || '', ask: f['Hỏi bác sĩ'] || '', sell: f['Điểm bán'] || '', link: f['Liên hệ'] || '', src: f['Căn cứ'] || '', map: /^có$/i.test(f['Bản đồ'] || ''),
      mani: String(f['MANI'] || '').split(/\s*\|\s*/).filter(Boolean).map(function (t) { var p = t.split(/\s*::\s*/); return { code: p[0], why: p[1] || '' }; }),
      cases: String(f['Tình huống'] || '').split(/\s*\|\s*/).filter(Boolean),
      faq: String(f['Hỏi đáp'] || '').split(/\s*\|\s*/).filter(Boolean).map(function (t) { var p = t.split(/\s*::\s*/); return { q: p[0], a: p.slice(1).join(' :: ') }; }),
      field: f['Ghi nhận'] || '', figs: String(f['Hình thêm'] || '').split(/\s*,\s*/).filter(Boolean),
      q: f['Câu hỏi'] || '', right: f['Đúng'] || '', wrong: String(f['Sai'] || '').split(/\s*\|\s*/).filter(Boolean), expl: f['Giải thích'] || '' };
    if (step.no) sim.max = Math.max(sim.max, +step.no);
    if (!(step.q && step.right && step.wrong.length)) step.q = '';
    sim.steps.push(step);
    if (step.q) {
      var did = 'hoc-ca-' + m[1], d = by[did] || (by[did] = { id: did, title: m[2], group: 'Bài học nội bộ', desc: '', q: '{front}', rq: null, tf: '{front}: {back}', cards: [], hoc: true });
      d.cards.push({ front: step.q, ask: step.q, back: step.right, wrong: step.wrong, detail: step.expl, src: step.src, quizOnly: true, facts: [], tbl: [] });
    }
    return true;
  }


  /* ================= Tra mã theo ca mổ: dựng từ dữ liệu 10 ca mổ mô phỏng ================= */
  var TRA = { codes: [] };
  function traParse(label) {
    var codes = [], desc = [];
    String(label).split(/\s*,\s*|\s+đến\s+/).forEach(function (t) {
      var core = t.replace(/\s*\([^)]*\)\s*/g, ' ').trim(), par = (/\(([^)]*)\)/.exec(t) || [])[1], m;
      if (/^\d{4}[A-Z]?$/.test(core)) codes.push(core);
      else if (/^Trocar Kit/.test(core)) codes.push('Trocar Kit');
      else if ((m = /^(M[A-Z]{1,3})(-[A-Z]+)?/.exec(core))) codes.push(m[1] + (m[2] || ''));
      else if (core) desc.push(core);
      if (par) desc.push(par);
    });
    return { codes: codes.filter(function (c, i) { return codes.indexOf(c) === i; }), name: codes.length === 1 ? desc.join(', ') : '' };
  }
  function traBuild(by) {
    var map = {}, simOf = {};
    Object.keys(SIM).forEach(function (k) {
      var sim = SIM[k];
      sim.steps.forEach(function (st, i) {
        (st.mani || []).forEach(function (m) {
          var pr = traParse(m.code);
          pr.codes.forEach(function (key) {
            var e = map[key] || (map[key] = { code: key, name: '', uses: [] });
            if (pr.name.length > e.name.length) e.name = pr.name;
            if (e.uses.some(function (u) { return u.sim === k && u.i === i; })) return;
            e.uses.push({ sim: k, ca: sim.title, i: i, label: m.code, step: st.no ? 'Bước ' + st.no + ' · ' + (st.short || st.title) : (st.short || st.title), why: m.why });
          });
        });
      });
    });
    TRA.codes = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      var da = /^\d/.test(a.code), db = /^\d/.test(b.code);
      return da !== db ? (da ? 1 : -1) : a.code.localeCompare(b.code, 'vi', { numeric: true });
    });
    var cas = Object.keys(SIM).map(function (k) { return SIM[k].title; });
    var cards = [];
    TRA.codes.forEach(function (e) {
      var mine = {}; e.uses.forEach(function (u) { mine[u.ca] = 1; });
      var other = cas.filter(function (c) { return !mine[c]; });
      if (other.length >= 3) cards.push({ front: 'Mã ' + e.code + (e.name ? ' (' + e.name + ')' : '') + ' được dùng trong ca mổ nào?', ask: 'Mã ' + e.code + (e.name ? ' (' + e.name + ')' : '') + ' được dùng trong ca mổ nào?', back: e.uses[0].ca, wrong: shuffle(other).slice(0, 3),
        detail: e.uses.map(function (u) { return u.ca + ' · ' + u.step; }).join('; '), src: 'Các bài Ca mổ mô phỏng', quizOnly: true, facts: [], tbl: [] });
    });
    if (cards.length) by['hoc-ca-ma'] = { id: 'hoc-ca-ma', title: 'Tra mã theo ca mổ', group: 'Bài học nội bộ', desc: '', q: '{front}', rq: null, tf: '{front}: {back}', cards: cards, hoc: true };
  }
  function traStart(l) {
    S = null; T = null;
    store.seen[l.id] = store.seen[l.id] || Date.now(); saveLocal();
    var q = '', grp = 'all';
    document.body.classList.add('in-lesson');
    function lessonOf(k) { var r = null; Object.keys(LESSON_BY).forEach(function (id) { if (LESSON_BY[id].sim === k) r = LESSON_BY[id]; }); return r; }
    function list() {
      var nq = q.toLowerCase().trim();
      var rows = TRA.codes.filter(function (e) {
        var g = /^\d/.test(e.code) ? 'chi' : 'dao';
        if (grp !== 'all' && grp !== g) return false;
        if (!nq) return true;
        return (e.code + ' ' + e.name + ' ' + e.uses.map(function (u) { return u.ca; }).join(' ')).toLowerCase().indexOf(nq) >= 0;
      });
      if (!rows.length) return '<p class="tra-none">Không có mã nào khớp. Thử gõ số mã (ví dụ 1404) hoặc tên ca (ví dụ Phaco).</p>';
      return rows.map(function (e) {
        var im = simImg(e.code), cs = {};
        e.uses.forEach(function (u) { cs[u.ca] = 1; });
        return '<details class="tra-item"><summary>' + (im ? '<img src="' + im + '" alt="" loading="lazy">' : '<span class="tra-noimg"></span>') +
          '<span class="tra-h"><b>' + esc(e.code) + '</b>' + (e.name ? '<em>' + esc(e.name) + '</em>' : '') + '<small>' + Object.keys(cs).length + ' ca mổ · ' + e.uses.length + ' bước</small></span></summary>' +
          '<ul>' + e.uses.map(function (u) {
            return '<li><button data-go="' + esc(u.sim) + '" data-gi="' + u.i + '"><b>' + esc(u.ca) + '</b><span>' + esc(u.step) + (u.label !== e.code ? ' · ' + esc(u.label) : '') + '</span>' + (u.why ? '<p>' + esc(u.why) + '</p>' : '') + '<i>Xem bước này ›</i></button></li>';
          }).join('') + '</ul></details>';
      }).join('');
    }
    function draw() { var b = document.getElementById('tra-list'); b.innerHTML = list(); bind(); }
    function bind() {
      app.querySelectorAll('[data-go]').forEach(function (b) {
        b.addEventListener('click', function () {
          var ls = lessonOf(b.getAttribute('data-go')); if (!ls) return;
          history.replaceState(null, '', '#/ly-thuyet/' + ls.id); simStart(ls); S.i = +b.getAttribute('data-gi'); simRender();
        });
      });
    }
    var nChi = TRA.codes.filter(function (e) { return /^\d/.test(e.code); }).length;
    app.innerHTML = '<div class="lesson th tra" style="--c:' + l.chapter.color + '">' +
      '<div class="ls-top"><button class="icon-btn" data-tq aria-label="Thoát">' + icon('x', 22) + '</button><div class="ls-bar"><i style="width:100%"></i></div></div>' +
      '<div class="th-card"><div class="th-kick">Tra mã theo ca mổ</div><h2 class="th-front">Mã này dùng ở ca nào, bước nào?</h2>' +
      '<p class="tra-sub">' + TRA.codes.length + ' mã từ ' + Object.keys(SIM).length + ' ca mổ mô phỏng. Chạm một mã để xem ca, bước và lý do chọn; chạm tiếp để mở đúng bước đó.</p>' +
      '<input class="tra-q" id="tra-q" type="search" placeholder="Gõ mã hoặc tên ca, ví dụ 1404, MVR, Phaco" autocomplete="off">' +
      '<div class="tra-tabs"><button class="on" data-tg="all">Tất cả · ' + TRA.codes.length + '</button><button data-tg="chi">Chỉ khâu · ' + nChi + '</button><button data-tg="dao">Dao, dụng cụ · ' + (TRA.codes.length - nChi) + '</button></div>' +
      '<div id="tra-list">' + list() + '</div></div>' +
      '<div class="ls-foot"><div class="ls-foot-in th-nav"><button class="btn big" data-tt>Luyện: mã này dùng ca nào? · ' + (l.n || 12) + ' câu</button></div></div></div>';
    window.scrollTo(0, 0); bind();
    document.getElementById('tra-q').addEventListener('input', function (ev) { q = ev.target.value; draw(); });
    app.querySelectorAll('[data-tg]').forEach(function (b) { b.addEventListener('click', function () { grp = b.getAttribute('data-tg'); app.querySelectorAll('[data-tg]').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }); });
    app.querySelector('[data-tq]').addEventListener('click', function () { history.replaceState(null, '', '#/'); home(l.chapter.id); });
    app.querySelector('[data-tt]').addEventListener('click', function () { history.replaceState(null, '', '#/bai/' + l.id); startLesson(l, buildLesson(l)); });
  }

  /* ================= Lý thuyết: thẻ vuốt trước khi kiểm tra ================= */
  var T = null;
  function theoryList(l) {
    var out = [];
    dk(l).forEach(function (id) { var d = BY_ID[id]; cardsOf(l, d).forEach(function (c) { if (!c.quizOnly) out.push({ d: d, c: c }); }); });
    var total = out.length;
    if (!l.hoc && out.length > 16) { var st = out.length / 16, pick = []; for (var i = 0; i < 16; i++) pick.push(out[Math.floor(i * st)]); out = pick; }
    return { list: out, total: total };
  }
  function theoryCount(l) { return theoryList(l).list.length; }
  function knifeKey(d, c) {
    if (d.id !== 'dao-ts' && d.id !== 'hoc-dao-ct') return null;
    var f = c.front, m = /Ký hiệu kích thước ([A-E])/.exec(f);
    if (m) return m[1];
    if (/Cách đọc mã/.test(f)) return 'code';
    if (/Chiều dài cán|cán/i.test(f)) return 'A';
    if (/Phần gập/.test(f)) return 'B';
    if (/Góc gập/.test(f)) return 'C';
    if (/Độ dày|Độ cứng|Vật liệu lưỡi|Phủ/.test(f)) return 'D';
    if (/Bề rộng/.test(f)) return 'E';
    return null;
  }
  function knifeSVG(k) {
    if (k === 'code') {
      return '<div class="kn-code"><span style="--h:#E2353C"><b>MSL</b><small>Dòng dao<br>dao rạch gập góc</small></span><span style="--h:#2F78B7"><b>24</b><small>Bề rộng lưỡi<br>2,4 mm</small></span>' +
        '<span style="--h:#23956A"><b>SH</b><small>Kiểu đầu dao<br>đầu ngắn</small></span></div>';
    }
    function on(x) { return x === k ? ' on' : ''; }
    return '<svg class="knife" viewBox="0 0 360 170" role="img" aria-label="Bản vẽ dao, kích thước A đến E">' +
      '<rect x="14" y="88" width="214" height="18" rx="9" fill="#E2353C"/>' +
      '<rect x="222" y="93" width="34" height="8" rx="3" fill="#9AA8B6"/>' +
      '<path d="M254 97 L300 51" stroke="#9AA8B6" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M296 55 L318 25 L327 34 Z" fill="#C8D3DD" stroke="#6F7F8E" stroke-width="1.5"/>' +
      '<g class="kd' + on('A') + '"><path d="M14 128 H256 M14 122 V134 M256 122 V134"/><text x="135" y="150">A · Chiều dài cán</text></g>' +
      '<g class="kd' + on('B') + '"><path d="M264 110 L312 62"/><text x="300" y="104">B</text></g>' +
      '<g class="kd' + on('C') + '"><path d="M280 97 A26 26 0 0 0 272 79" fill="none"/><text x="286" y="88">C</text></g>' +
      '<g class="kd' + on('D') + '"><path d="M336 46 L326 36"/><text x="340" y="56">D</text></g>' +
      '<g class="kd' + on('E') + '"><path d="M306 22 L332 44"/><text x="300" y="16">E</text></g>' +
      '</svg>';
  }
  function factHTML(v) { var a = String(v).split(/\s*\|\s*/).filter(Boolean); return a.length > 1 ? '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : esc(v); }
  function visualOf(d, c) {
    var parts = c.parts || (c.part ? [c.part] : null);
    if (parts) {
      var m = {}; parts.forEach(function (p) { m[p] = 'good'; });
      var zm = wantZoom(parts) || (c.zoomVis && parts.every(function (p) { return ZOOM_PTS[p] || ZOOM_X[p]; }));
      var dia = '<div class="eye-box th-eye">' + (zm ? zoomSVG({ mark: m }) : eyeSVG({ mark: m })) + '</div>';
      return c.img ? '<div class="th-imgs"><img src="' + esc(c.img) + '" alt=""></div>' + dia : dia;
    }
    var k = knifeKey(d, c); if (k) return knifeSVG(k);
    if (c.img) return '<div class="th-imgs"><img src="' + esc(c.img) + '" alt="">' + (c.img2 && c.img2 !== c.img ? '<img src="' + esc(c.img2) + '" alt="">' : '') + '</div>' +
      (c.recall ? '<span class="th-color" style="--h:' + esc(c.recall.hex) + '">Cán màu ' + esc(c.recall.color.toLowerCase()) + '</span>' : '');
    if (c.color) return '<div class="th-badge" style="--h:' + esc(c.color) + '">' + esc(String(c.front).split(' · ')[0]) + '</div>';
    return '';
  }
  function cardSlide(d, c) {
    var v = visualOf(d, c), en = c.en, det = c.detail;
    /* Thẻ công khai ghi tên tiếng Anh ở đầu phần chi tiết ("Cornea. ..."): chuyển xuống cuối thẻ */
    var me = !en && det ? /^([A-Z][A-Za-z' ]{2,30})\.\s+(.*)$/.exec(det) : null;
    if (me) { en = me[1]; det = me[2]; }
    return (v ? '<div class="th-vis">' + v + '</div>' : '') +
      '<div class="th-kick">' + esc(d.title) + '</div><h2 class="th-front">' + esc(c.front) + '</h2>' +
      '<div class="th-back">' + esc(c.back) + '</div>' +
      (c.facts && c.facts.length ? '<dl class="th-facts">' + c.facts.map(function (f) { return '<div class="' + (f[0] === 'Lưu ý' ? 'warn' : f[0] === 'Hỏi bác sĩ' ? 'ask' : '') + '"><dt>' + esc(f[0]) + '</dt><dd>' + factHTML(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      detailHTML(det) + (c.tbl || []).map(tableHTML).join('') + videoHTML(c.video) +
      (en ? '<div class="th-en"><span>Tiếng Anh</span> ' + esc(en) + '</div>' : '') +
      (c.src ? '<div class="th-src">Căn cứ: ' + esc(c.src) + '</div>' : '');
  }
  /* "Bảng: Tiêu đề :: cột A | cột B ; ô | ô ; ... :: Nguồn: ..." → bảng nhỏ trong thẻ lý thuyết */
  function tableHTML(t) {
    var seg = String(t).split(/\s*::\s*/), cap = '', note = '', body = seg[0];
    if (seg.length >= 2) { cap = seg[0]; body = seg[1]; note = seg.slice(2).join(' · '); }
    var rows = body.split(/\s*;\s*/).filter(Boolean).map(function (r) { return r.split(/\s*\|\s*/); });
    if (rows.length < 2) return '';
    return '<div class="th-tb">' + (cap ? '<b>' + esc(cap) + '</b>' : '') + '<div class="th-mx"><table><thead><tr>' +
      rows[0].map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.slice(1).map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>' + (note ? '<div class="th-tbn">' + esc(note) + '</div>' : '') + '</div>';
  }
  /* Chi tiết dạng "1) ... 2) ..." hiện thành các bước đánh số cho dễ đọc */
  function detailHTML(t) {
    if (!t) return '';
    var parts = String(t).split(/\s*(?:^|\s)(\d)\)\s+/);
    if (parts.length < 5) return '<p class="th-detail">' + esc(t) + '</p>';
    var head = parts[0], items = [];
    for (var i = 1; i < parts.length; i += 2) items.push(parts[i + 1]);
    var last = items[items.length - 1], m = /^(.*?\.)\s+([A-ZĐ].*)$/.exec(last), tail = '';
    if (m) { items[items.length - 1] = m[1]; tail = m[2]; }
    return (head ? '<p class="th-detail">' + esc(head) + '</p>' : '') + '<ol class="th-ol">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      (tail ? '<p class="th-detail">' + esc(tail) + '</p>' : '');
  }
  function mapSlide() {
    var d = BY_ID['hoc-mat-map']; if (!d) return '';
    var sel = T.map || 0, c = d.cards[sel], m = {};
    (c.parts || []).forEach(function (p) { m[p] = 'good'; });
    return '<div class="th-kick">Bản đồ sản phẩm</div><h2 class="th-front">Mỗi vùng của mắt có một nhóm sản phẩm MANI</h2>' +
      '<div class="th-chips">' + d.cards.map(function (x, i) { return '<button class="th-chip' + (i === sel ? ' on' : '') + '" data-mp="' + i + '">' + esc(x.front) + '</button>'; }).join('') + '</div>' +
      '<div class="th-vis">' + (c.parts ? '<div class="eye-box th-eye">' + eyeSVG({ mark: m }) + '</div>' : (c.img ? '<div class="th-imgs"><img src="' + esc(c.img) + '" alt=""></div>' : '')) + '</div>' +
      '<div class="th-back">' + esc(c.front) + ': ' + esc(c.back) + '</div><p class="th-detail">' + esc(c.detail) + '</p>' +
      '<div class="th-src">Chạm từng sản phẩm để xem vùng làm việc. Căn cứ: ' + esc(c.src) + '</div>';
  }
  function matrixSlide() {
    var d = BY_ID['hoc-mat-pt']; if (!d) return '';
    var cols = [['Dao', /dao/i], ['Chỉ', /chỉ/i], ['Móc', /móc/i], ['Kìm', /kìm/i], ['Trocar', /trocar/i]];
    return '<div class="th-kick">Sản phẩm theo ca mổ</div><h2 class="th-front">Một ca mổ thường dùng nhiều nhóm sản phẩm</h2>' +
      '<div class="th-mx"><table><thead><tr><th>Ca mổ</th>' + cols.map(function (x) { return '<th>' + x[0] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      d.cards.map(function (c) {
        return '<tr><td>' + esc(c.front) + '</td>' + cols.map(function (x) {
          var hit = x[1].test(c.back), part = hit && new RegExp('thêm ' + x[1].source, 'i').test(c.back);
          return '<td>' + (hit ? '<span class="mx' + (part ? ' part' : '') + '">' + icon('check', 14) + '</span>' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="th-detail">Đọc theo hàng để thấy một ca mổ cần những gì. Khách đã dùng một nhóm thì nhìn cùng hàng để biết nên giới thiệu nhóm nào tiếp. Dấu nhạt: chỉ khi cần.</p>' +
      (d.cards[0].src ? '<div class="th-src">Căn cứ: ' + esc(d.cards[0].src.split(';')[0]) + '</div>' : '');
  }
  function theoryStart(l) {
    var tl = theoryList(l), intro = [];
    if (l.id === 'mat-map' && BY_ID['hoc-mat-map']) intro.push({ kind: 'map' });
    if (l.id === 'mat-pt' && BY_ID['hoc-mat-pt']) intro.push({ kind: 'matrix' });
    T = { l: l, slides: intro.concat(tl.list), i: 0, total: tl.total, shown: tl.list.length, map: 0 };
    document.body.classList.add('in-lesson');
    theoryRender();
  }
  function theoryRender() {
    var l = T.l, n = T.slides.length, s = T.slides[T.i], last = T.i === n - 1;
    if (last) { store.seen[l.id] = store.seen[l.id] || Date.now(); saveLocal(); }
    var body = s.kind === 'map' ? mapSlide() : s.kind === 'matrix' ? matrixSlide() : cardSlide(s.d, s.c);
    var nq = l.n || 9;
    app.innerHTML = '<div class="lesson th" style="--c:' + l.chapter.color + '">' +
      '<div class="ls-top"><button class="icon-btn" data-tq aria-label="Thoát">' + icon('x', 22) + '</button>' +
      '<div class="ls-bar"><i style="width:' + Math.round(100 * (T.i + 1) / n) + '%"></i></div><span class="th-count">' + (T.i + 1) + '/' + n + '</span></div>' +
      '<div class="th-steps"><span class="on"><b>1</b> Lý thuyết</span><i></i><span><b>2</b> Kiểm tra</span></div>' +
      '<div class="th-card" id="th-card">' + body + '</div>' +
      (last && T.total > T.shown ? '<p class="th-more">Bài có ' + T.total + ' mục, phần lý thuyết chọn ' + T.shown + ' mục tiêu biểu. Xem đủ ở tab Tra cứu.</p>' : '') +
      '<div class="ls-foot"><div class="ls-foot-in th-nav"><button class="btn ghost" data-tp' + (T.i ? '' : ' disabled') + '>‹ Trước</button>' +
      (last ? '<button class="btn big" data-tt>Làm bài kiểm tra · ' + nq + ' câu</button>' : '<button class="btn big" data-tn>Tiếp ›</button>') + '</div></div></div>';
    window.scrollTo(0, 0);
    app.querySelector('[data-tq]').addEventListener('click', function () { T = null; history.replaceState(null, '', '#/'); home(l.chapter.id); });
    var pv = app.querySelector('[data-tp]'); if (pv) pv.addEventListener('click', function () { if (T.i) { T.i--; theoryRender(); } });
    var nx = app.querySelector('[data-tn]'); if (nx) nx.addEventListener('click', function () { T.i++; sfx.tap(); theoryRender(); });
    var tt = app.querySelector('[data-tt]');
    if (tt) tt.addEventListener('click', function () { T = null; history.replaceState(null, '', '#/bai/' + l.id); startLesson(l, buildLesson(l)); });
    app.querySelectorAll('[data-mp]').forEach(function (b) { b.addEventListener('click', function () { T.map = +b.getAttribute('data-mp'); sfx.tap(); theoryRender(); }); });
    var card = document.getElementById('th-card'), x0 = null;
    card.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (dx < -60 && T.i < n - 1) { T.i++; theoryRender(); } else if (dx > 60 && T.i > 0) { T.i--; theoryRender(); }
    });
  }

  /* ================= Màn bài học ================= */
  var L = null, sel = null;

  function startLesson(lesson, queue, meta) {
    if (!queue.length) { toast('Chưa đủ dữ liệu cho bài này'); return; }
    L = { lesson: lesson, queue: queue, i: 0, done: 0, firstTotal: queue.length, firstRight: 0, mistakes: 0,
      combo: 0, maxCombo: 0, t0: Date.now(), meta: meta || {} };
    document.body.classList.add('in-lesson');
    showEx();
  }
  function lessonFrame(inner, ex) {
    var pct = Math.round(100 * L.done / L.queue.length);
    var tn = TYPE_NAME[ex.type];
    var color = (L.lesson && L.lesson.chapter && L.lesson.chapter.color) || '#2F78B7';
    return '<div class="lesson" style="--c:' + color + '">' +
      '<div class="ls-top"><button class="icon-btn" data-quit aria-label="Thoát bài">' + icon('x', 22) + '</button>' +
      '<div class="ls-bar"><i style="width:' + pct + '%"></i></div>' +
      '<span class="combo' + (L.combo >= 3 ? ' on' : '') + '">' + icon('flame', 16) + ' x' + L.combo + '</span>' +
      '<button class="icon-btn" data-sound aria-label="Bật tắt âm thanh">' + icon(store.sound ? 'sound' : 'mute', 20) + '</button></div>' +
      '<div class="ex"><div class="ex-type">' + icon(tn[1], 16) + ' ' + tn[0] + (ex.retry ? ' · làm lại câu sai' : '') + '</div>' + inner + '</div>' +
      '<div class="ls-foot" id="foot-bar"><div class="ls-foot-in"><button class="btn big" id="check" disabled>Kiểm tra</button></div></div>' +
      '</div>';
  }
  function bindFrame() {
    app.querySelector('[data-quit]').addEventListener('click', function () {
      if (L.done === 0 || confirm('Thoát bài? Kết quả của bài này sẽ không được lưu.')) {
        var back = L.meta.back || (L.meta.practice && !L.meta.chest ? '#/on-tap' : '#/');
        L = null;
        history.replaceState(null, '', back);
        route();
      }
    });
    app.querySelector('[data-sound]').addEventListener('click', function (e) {
      store.sound = !store.sound; save(); e.currentTarget.innerHTML = icon(store.sound ? 'sound' : 'mute', 20);
    });
    var c = document.getElementById('check');
    if (c) c.addEventListener('click', check);
  }
  function setCheckable(v) { var b = document.getElementById('check'); if (b) b.disabled = !v; }

  function showEx() {
    var ex = L.queue[L.i];
    sel = null;
    var h = '<h2 class="ex-q">' + esc(ex.text) + '</h2>';
    if (ex.type === 'mcq' || ex.type === 'pic' || ex.type === 'tf') {
      if (ex.type === 'pic') h += '<div class="ex-img"><img src="' + esc(ex.card.img) + '" alt=""></div>';
      var opts = ex.type === 'tf' ? ['Đúng', 'Sai'] : ex.options;
      h += '<div class="opts' + (ex.type === 'tf' ? ' tf' : '') + '">';
      opts.forEach(function (o, i) {
        h += '<button class="opt" data-o="' + i + '"><span class="k">' + (ex.type === 'tf' ? icon(i === 0 ? 'check' : 'x', 16) : 'ABCD'.charAt(i)) + '</span><span>' + esc(o) + '</span></button>';
      });
      h += '</div>';
      render(lessonFrame(h, ex));
      app.querySelectorAll('[data-o]').forEach(function (b) {
        b.addEventListener('click', function () {
          app.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); sel = opts[+b.getAttribute('data-o')]; sfx.tap(); setCheckable(true);
        });
      });
    } else if (ex.type === 'choosepic') {
      h += '<div class="pics">';
      ex.options.forEach(function (o, i) { h += '<button class="pic" data-o="' + i + '"><img src="' + esc(o) + '" alt="Hình ' + (i + 1) + '"></button>'; });
      h += '</div>';
      render(lessonFrame(h, ex));
      app.querySelectorAll('[data-o]').forEach(function (b) {
        b.addEventListener('click', function () {
          app.querySelectorAll('.pic').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); sel = ex.options[+b.getAttribute('data-o')]; sfx.tap(); setCheckable(true);
        });
      });
    } else if (ex.type === 'type') {
      h += '<input class="type-in" id="type-in" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Gõ mã…" aria-label="Mã sản phẩm">' +
        '<p class="hint">Không phân biệt chữ hoa, chữ thường, khoảng trắng và dấu gạch.</p>';
      render(lessonFrame(h, ex));
      var inp = document.getElementById('type-in');
      inp.addEventListener('input', function () { sel = inp.value; setCheckable(inp.value.trim().length > 0); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); check(); } });
      setTimeout(function () { inp.focus(); }, 60);
    } else if (ex.type === 'recall') {
      var R = ex.card.recall, ans = { color: null };
      h += '<div class="rc-img"><img src="' + esc(ex.card.img) + '" alt="Lưỡi dao"></div>' +
        '<div class="rc-part"><span class="rc-lab">1. Màu cán</span><div class="rc-colors">' +
        ex.colors.map(function (c, i) { return '<button class="rc-sw" data-c="' + i + '" style="--sw:' + c.hex + '"><i></i><span>' + esc(c.name) + '</span></button>'; }).join('') + '</div></div>' +
        '<div class="rc-part"><span class="rc-lab">2. Tên dao</span><label class="fill"><span class="fill-pre">' + esc(R.nh) + '</span><input id="rc-name" autocomplete="off" spellcheck="false" placeholder="…"></label></div>' +
        '<div class="rc-part"><span class="rc-lab">3. Chức năng chính</span><label class="fill"><span class="fill-pre">' + esc(R.fh) + '</span><input id="rc-fn" autocomplete="off" spellcheck="false" placeholder="…"></label></div>' +
        '<p class="hint">Gõ không dấu cũng được; mã dao (MSL, MST…) phải đúng.</p>';
      render(lessonFrame(h, ex));
      var nIn = document.getElementById('rc-name'), fIn = document.getElementById('rc-fn');
      var upd = function () {
        sel = { color: ans.color, name: nIn.value, fn: fIn.value };
        app.querySelectorAll('.rc-part.miss').forEach(function (x) { if ((x.querySelector('.rc-colors') && ans.color) || (x.querySelector('input') && x.querySelector('input').value.trim())) x.classList.remove('miss'); });
        setCheckable(true);   // luôn bấm được; thiếu phần nào thì nhắc phần đó
      };
      app.querySelectorAll('.rc-sw').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.disabled) return;
          app.querySelectorAll('.rc-sw').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); ans.color = ex.colors[+b.getAttribute('data-c')].name; sfx.tap(); upd();
        });
      });
      [nIn, fIn].forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('compositionend', upd); x.addEventListener('keyup', upd); });
      upd();
      nIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fIn.focus(); } });
      fIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    } else if (ex.type === 'match') {
      h += '<div class="match"><div class="col">';
      ex.left.forEach(function (x) { h += '<button class="mt" data-side="l" data-i="' + x.i + '">' + esc(x.t) + '</button>'; });
      h += '</div><div class="col">';
      ex.right.forEach(function (x) { h += '<button class="mt" data-side="r" data-i="' + x.i + '">' + esc(x.t) + '</button>'; });
      h += '</div></div>';
      render(lessonFrame(h, ex));
      document.querySelector('.ls-foot-in').innerHTML = '<p class="foot-tip">Chạm một mục bên trái rồi chạm ý tương ứng bên phải</p>';
      var pickL = null, pickR = null, matched = 0, wrong = 0;
      app.querySelectorAll('.mt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.classList.contains('ok') || !L) return;
          var side = b.getAttribute('data-side');
          app.querySelectorAll('.mt[data-side="' + side + '"]').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); sfx.tap();
          if (side === 'l') pickL = b; else pickR = b;
          if (pickL && pickR) {
            var a = pickL, c = pickR; pickL = pickR = null;
            if (a.getAttribute('data-i') === c.getAttribute('data-i')) {
              a.classList.remove('sel'); c.classList.remove('sel'); a.classList.add('ok'); c.classList.add('ok');
              matched++; tone(700 + matched * 90, 0, 0.12, 'sine', 0.12);
              if (matched === ex.pairs.length) setTimeout(function () { finishEx(wrong === 0, wrong ? 'Ghép sai ' + wrong + ' lần' : ''); }, 350);
            } else {
              wrong++; sfx.bad(); a.classList.add('no'); c.classList.add('no');
              setTimeout(function () { a.classList.remove('no', 'sel'); c.classList.remove('no', 'sel'); }, 500);
            }
          }
        });
      });
    } else if (ex.type === 'order') {
      h += '<ol class="ord-ans" id="ord-ans"></ol><div class="ord-pool" id="ord-pool"></div>';
      render(lessonFrame(h, ex));
      var ans = [];
      var drawOrd = function () {
        var a = document.getElementById('ord-ans'), p = document.getElementById('ord-pool');
        a.innerHTML = ans.length ? ans.map(function (x, k) { return '<li><button class="chip in" data-k="' + k + '"><span class="num">' + (k + 1) + '</span>' + esc(x.t) + '</button></li>'; }).join('') :
          '<li class="ord-empty">Chạm các mục bên dưới theo đúng thứ tự</li>';
        p.innerHTML = ex.pool.filter(function (x) { return ans.indexOf(x) < 0; }).map(function (x) { return '<button class="chip" data-i="' + x.i + '">' + esc(x.t) + '</button>'; }).join('');
        a.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { ans.splice(+b.getAttribute('data-k'), 1); sfx.tap(); drawOrd(); }); });
        p.querySelectorAll('[data-i]').forEach(function (b) {
          b.addEventListener('click', function () { ans.push(ex.pool.filter(function (x) { return x.i === +b.getAttribute('data-i'); })[0]); sfx.tap(); drawOrd(); });
        });
        sel = ans.slice();
        setCheckable(ans.length === ex.items.length);
      };
      drawOrd();
    } else if (ex.type === 'diagram') {
      h += (ex.sub ? '<p class="ex-sub">' + esc(ex.sub) + '</p>' : '') +
        '<div class="eye-box" id="eye-box">' + (ex.zoom ? zoomSVG() : eyeSVG()) + '</div><p class="hint">' + (ex.zoom ? 'Hình phóng to góc trên phần trước nhãn cầu, giác mạc ở bên trái. ' : '') + 'Chạm vào vị trí trên hình, rồi bấm Kiểm tra.</p>';
      render(lessonFrame(h, ex));
      var box = document.getElementById('eye-box');
      box.addEventListener('click', function (e) {
        if (box.classList.contains('done')) return;
        var id = ex.zoom ? zoomNearest(box.querySelector('svg'), e) : eyeNearest(box.querySelector('svg'), e);
        if (!id) return;
        sel = id; sfx.tap();
        var m = {}; m[id] = 'sel';
        box.innerHTML = ex.zoom ? zoomSVG({ mark: m }) : eyeSVG({ mark: m });
        setCheckable(true);
      });
    }
    bindFrame();
  }

  /* Chấm bài Nhớ dao: bỏ dấu, bỏ dấu câu; sai 1 chữ vẫn tính đúng, nhưng mã dao phải đúng */
  function rcFold(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/(\d)[,.]0\b/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function rcMatch(input, hint, expect, minRatio) {
    var a = rcFold(input), h = rcFold(hint), e = rcFold(expect);
    if (a.indexOf(h + ' ') === 0) a = a.slice(h.length + 1);       // gõ lại cả phần gợi ý cũng được
    var codes = (expect.match(/\b[A-Z]{2,}\b/g) || []).map(function (c) { return c.toLowerCase(); });
    var toks = a.split(' ');
    if (codes.some(function (c) { return toks.indexOf(c) < 0; })) return false;
    var A = toks.slice().sort().join(''), E = e.split(' ').sort().join('');
    var x = a.replace(/ /g, ''), y = e.replace(/ /g, '');
    if (!x) return false;
    var r1 = 1 - lev(x, y) / Math.max(x.length, y.length), r2 = 1 - lev(A, E) / Math.max(A.length, E.length);
    return Math.max(r1, r2) >= minRatio;
  }
  function check() {
    var ex = L.queue[L.i], ok = false, extra = '';
    if (ex.type === 'recall') {
      var R = ex.card.recall, miss = [];
      if (!sel.color) miss.push(['.rc-colors', 'chọn màu cán']);
      if (!String(sel.name || '').trim()) miss.push(['#rc-name', 'gõ tên dao']);
      if (!String(sel.fn || '').trim()) miss.push(['#rc-fn', 'gõ chức năng chính']);
      if (miss.length) {
        miss.forEach(function (m) { var el = app.querySelector(m[0]); if (el) el.closest('.rc-part').classList.add('miss'); });
        toast('Còn thiếu: ' + miss.map(function (m) { return m[1]; }).join(', '));
        var first = app.querySelector(miss[0][0]); if (first) { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (first.focus && first.tagName === 'INPUT') first.focus(); }
        sfx.tap(); return;
      }
      var okC = sel.color === R.color, okN = rcMatch(sel.name, R.nh, R.nm, 0.8), okF = rcMatch(sel.fn, R.fh, R.fn, 0.75);
      ok = okC && okN && okF;
      app.querySelectorAll('.rc-sw').forEach(function (b, k) {
        b.disabled = true;
        if (ex.colors[k].name === R.color) b.classList.add('right'); else if (ex.colors[k].name === sel.color) b.classList.add('wrong');
      });
      [['rc-name', okN], ['rc-fn', okF]].forEach(function (x) { var el = document.getElementById(x[0]); el.disabled = true; el.parentNode.classList.add(x[1] ? 'right' : 'wrong'); });
      ex.parts = [okC, okN, okF];
      if (!ok) extra = 'Sai: ' + [okC ? '' : 'màu cán', okN ? '' : 'tên dao', okF ? '' : 'chức năng'].filter(Boolean).join(', ') + '.';
      return finishEx(ok, extra);
    }
    if (ex.type === 'type') {
      ok = ex.accept.indexOf(norm(sel || '')) >= 0;
    } else if (ex.type === 'order') {
      ok = sel.every(function (x, k) { return x === ex.items[k]; });
    } else if (ex.type === 'diagram') {
      ok = sel === ex.part;
      var m = {}; if (!ok && sel) m[sel] = 'bad'; m[ex.part] = 'good';
      var box = document.getElementById('eye-box');
      box.innerHTML = ex.zoom ? zoomSVG({ mark: m }) : eyeSVG({ mark: m }); box.classList.add('done');
    } else {
      ok = sel === ex.answer;
      var opts = ex.type === 'tf' ? ['Đúng', 'Sai'] : ex.options;
      app.querySelectorAll('.opt, .pic').forEach(function (b, k) {
        b.disabled = true;
        if (opts[k] === ex.answer) b.classList.add('right');
        else if (opts[k] === sel) b.classList.add('wrong');
      });
    }
    if (ex.type === 'tf' && !ex.truth) extra = 'Đúng là: ' + ex.card.back + '.';
    finishEx(ok, extra);
  }

  function answerText(ex) {
    if (ex.type === 'choosepic') return picLabel(ex.deck, ex.card);
    if (ex.type === 'type') return ex.card.front;
    return ex.answer;
  }
  var PRAISE = ['Chính xác!', 'Tuyệt vời!', 'Giỏi lắm!', 'Quá chuẩn!', 'Đúng rồi!'];

  function finishEx(ok, extra) {
    var ex = L.queue[L.i];
    var input = app.querySelector('.type-in'); if (input) input.disabled = true;
    app.querySelectorAll('.chip, .mt').forEach(function (b) { b.disabled = true; });
    if (!ex.retry) { store.answers.total++; if (ok) store.answers.right++; }
    if (ok) {
      L.combo++; L.maxCombo = Math.max(L.maxCombo, L.combo);
      if (!ex.retry) L.firstRight++;
      if (ex.deck && ex.card) {
        var k = cardKey(ex.deck, ex.card);
        if (store.weak[k]) { store.weak[k]--; if (!store.weak[k]) delete store.weak[k]; }
        setKnown(ex.deck, ex.card, true);
      }
      if (ex.type === 'match') ex.pairs.forEach(function (c) { setKnown(ex.deck, c, true); });
      sfx.ok();
    } else {
      L.combo = 0; L.mistakes++;
      if (ex.deck && ex.card) {
        var k2 = cardKey(ex.deck, ex.card);
        store.weak[k2] = (store.weak[k2] || 0) + 1;
        setKnown(ex.deck, ex.card, false);
      }
      sfx.bad();
      var exEl = app.querySelector('.ex'); if (exEl) exEl.classList.add('shake');
      if (!ex.retry) {
        var again = ex.type === 'order' ? makeOrder(ex.seq, ex.lesson) : makeEx(ex.type, ex.deck, ex.card, ex.lesson);
        again.retry = true;
        L.queue.push(again);
      }
    }
    save();
    var detail = '';
    if (ex.type === 'order') detail = ex.items.map(function (x, k) { return '<b>' + (k + 1) + '.</b> ' + esc(x.t) + (x.d ? ' <span class="muted">(' + esc(x.d) + ')</span>' : ''); }).join('<br>');
    else if (ex.type === 'diagram') { var p = EYE_BY[ex.part]; detail = ex.card && ex.card.hoc ? '<b>' + esc(partName(ex.part)) + '</b>: ' + esc(ex.card.back) : (p ? '<b>' + esc(p.vi) + '</b> (' + esc(p.en) + '): ' + esc(p.d) : ''); }
    else if (ex.type === 'match') detail = ex.pairs.map(function (c) { return '<b>' + esc(c.front) + '</b>: ' + esc(c.back); }).join('<br>');
    else if (ex.type === 'recall') detail = '<span class="rc-ans"><img src="' + esc(ex.card.img2 || ex.card.img) + '" alt=""><span><b>' + esc(ex.card.front) + '</b> · cán ' + esc(ex.card.recall.color.toLowerCase()) +
      '<i class="rc-dot" style="background:' + ex.card.recall.hex + '"></i><br>' + esc(ex.card.back) + '</span></span>';
    else if (ex.card && ex.deck && ex.deck.on) detail = (ex.card.detail ? esc(ex.card.detail) : '') + (ex.card.src ? '<span class="fb-src">Căn cứ: ' + esc(ex.card.src) + '</span>' : '');
    else if (ex.card) detail = '<b>' + esc(ex.card.front) + '</b>: ' + esc(ex.card.back) + (ex.card.detail ? '. ' + esc(short(ex.card.detail, 260)) : '');
    var foot = document.getElementById('foot-bar');
    foot.className = 'ls-foot ' + (ok ? 'good' : 'bad');
    foot.innerHTML = '<div class="ls-foot-in"><div class="fb"><div class="fb-head">' + icon(ok ? 'check' : 'x', 22) + '<b>' + (ok ? rnd(PRAISE) : 'Chưa đúng') + '</b>' +
      (ok && L.combo >= 3 ? '<span class="fb-combo">' + icon('flame', 14) + ' ' + L.combo + ' câu liên tiếp</span>' : '') + '</div>' +
      (!ok && ['match', 'order', 'diagram', 'recall'].indexOf(ex.type) < 0 ? '<div class="fb-ans">Đáp án: ' + esc(answerText(ex)) + '</div>' : '') +
      (extra ? '<div class="fb-ans">' + esc(extra) + '</div>' : '') +
      (detail ? '<div class="fb-detail">' + detail + '</div>' : '') +
      '</div><button class="btn big" id="next">Tiếp tục</button></div>';
    var nb = document.getElementById('next');
    nb.focus({ preventScroll: true });
    nb.addEventListener('click', nextEx);
    var cb = app.querySelector('.combo');
    if (cb) { cb.innerHTML = icon('flame', 16) + ' x' + L.combo; cb.classList.toggle('on', L.combo >= 3); }
    var bar = app.querySelector('.ls-bar i'); if (bar) bar.style.width = Math.round(100 * (L.done + 1) / L.queue.length) + '%';
  }
  function nextEx() {
    L.done++; L.i++;
    if (L.i >= L.queue.length) return finishLesson();
    showEx();
  }

  function finishLesson() {
    var acc = L.firstTotal ? L.firstRight / L.firstTotal : 1;
    var stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    var xp = L.firstRight * 10 + stars * 5 + (L.mistakes === 0 ? 10 : 0);
    var meta = L.meta, lesson = L.lesson, bonus = 0;
    var failed = meta.chest && acc < 0.8;
    if (meta.chest && !failed && !store.chest[meta.chest]) { store.chest[meta.chest] = Date.now(); bonus = 50; }
    if (lesson && lesson.id && !meta.practice) store.stars[lesson.id] = Math.max(store.stars[lesson.id] || 0, stars);
    var regBest = meta.region && meta.test ? store.region[meta.region] || 0 : 0, regPct = Math.round(acc * 100);
    if (meta.region && meta.test) store.region[meta.region] = Math.max(regBest, regPct);
    var lvBefore = level(store.xp).n;
    addXP(xp + bonus);
    store.log.unshift({ t: Date.now(), id: lesson && lesson.id, title: (lesson && lesson.chapter && lesson.id ? lesson.chapter.title + ' · ' : '') + (lesson ? lesson.title : 'Luyện tập'),
      stars: stars, xp: xp + bonus, right: L.firstRight, total: L.firstTotal, mistakes: L.mistakes });
    store.log = store.log.slice(0, 60);
    save();
    var newBadges = checkBadges();
    var lvAfter = level(store.xp);
    var secs = Math.round((Date.now() - L.t0) / 1000);
    sfx.done();
    if (stars >= 2) confetti();
    var color = (lesson && lesson.chapter && lesson.chapter.color) || '#2F78B7';
    var html = '<div class="result" style="--c:' + color + '">' +
      '<div class="res-stars">' + [1, 2, 3].map(function (i) { return '<span class="big-star' + (i <= stars ? ' on' : '') + '" style="animation-delay:' + (i * 0.18) + 's">' + icon('star', 64) + '</span>'; }).join('') + '</div>' +
      '<h1>' + (stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Làm tốt lắm!' : 'Hoàn thành bài!') + '</h1>' +
      '<p class="res-sub">' + esc(lesson ? lesson.title : 'Luyện tập') + '</p>' +
      '<div class="res-grid">' +
      '<div class="res-box xp"><span>Tổng XP</span><b>' + icon('gem', 20) + ' +' + (xp + bonus) + '</b></div>' +
      '<div class="res-box acc"><span>Chính xác</span><b>' + icon('target', 20) + ' ' + Math.round(acc * 100) + '%</b></div>' +
      '<div class="res-box time"><span>Thời gian</span><b>' + icon('bolt', 20) + ' ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + '</b></div>' +
      '</div>' +
      (bonus ? '<div class="res-note">' + icon('chest', 20) + ' Đạt kiểm tra chặng, mở rương: +50 XP</div>' : '') +
      (meta.region && meta.test ? '<div class="res-note' + (regPct >= 80 ? '' : ' warn') + '">' + icon(regPct >= 80 ? 'check' : 'retry', 20) + ' ' +
        (regPct >= 80 ? 'Đạt vùng ' + esc(regionOf(meta.region).name) + (regPct > regBest ? ', điểm cao nhất mới ' + regPct + '%' : '') : 'Chưa đạt 80%. Luyện thêm vùng này rồi kiểm tra lại.') + '</div>' : '') +
      (failed ? '<div class="res-note warn">' + icon('retry', 20) + ' Chưa đạt 80%. Ôn tập chặng rồi làm lại bài kiểm tra.</div>' : '') +
      (lvAfter.n > lvBefore ? '<div class="res-note lv">' + icon('bolt', 20) + ' Lên cấp ' + lvAfter.n + ': ' + esc(lvAfter.name) + '</div>' : '') +
      newBadges.map(function (b) { return '<div class="res-note badge-new" style="--b:' + b.c + '">' + icon(b.ic, 20) + ' Huy hiệu mới: <b>' + esc(b.name) + '</b></div>'; }).join('') +
      '<div class="res-actions">' +
      '<button class="btn big" id="res-next">Tiếp tục</button>' +
      (stars < 3 && lesson && lesson.id && !meta.practice ? '<button class="btn big ghost" id="res-again">' + icon('retry', 18) + ' Học lại để lấy 3 sao</button>' : '') +
      '</div></div>';
    document.body.classList.add('in-lesson');
    render(html);
    var lesRef = lesson;
    L = null;
    document.getElementById('res-next').addEventListener('click', function () {
      if (lesRef && lesRef.chapter && !meta.practice) { history.replaceState(null, '', '#/'); home(lesRef.chapter.id); }
      else if (meta.back) { history.replaceState(null, '', meta.back); route(); }
      else if (meta.chest) { history.replaceState(null, '', '#/'); home(meta.chest); }
      else { history.replaceState(null, '', '#/on-tap'); review(); }
    });
    var ag = document.getElementById('res-again');
    if (ag) ag.addEventListener('click', function () { startLesson(lesRef, buildLesson(lesRef)); });
  }

  /* ================= Ôn tập ================= */
  function weakEntries() {
    var out = [];
    Object.keys(store.weak).forEach(function (k) {
      var p = k.split('|'), d = BY_ID[p[0]];
      if (!d) return;
      var front = p.slice(1).join('|');
      var c = d.cards.filter(function (x) { return x.front === front; })[0];
      if (c) out.push({ deck: d, card: c, n: store.weak[k] });
    });
    return out.sort(function (a, b) { return b.n - a.n; });
  }
  function practiceQueue(entries, n) {
    return entries.slice(0, n || 10).map(function (e) {
      var ts = ['mcq', 'tf', 'pic', 'type', 'choosepic'].filter(function (t) { return supports(t, e.deck, e.card, null); });
      return makeEx(rnd(ts), e.deck, e.card, null);
    });
  }

  /* ================= Ôn theo vùng mắt: mỗi nhóm sản phẩm gắn với vùng nó làm việc ================= */
  function regionOf(id) { return EYE_RG.filter(function (r) { return r.id === id; })[0] || EYE_RG[0]; }
  function regionOwn(r) { var d = BY_ID['on-' + r.id]; return d ? d.cards.map(function (c) { return { deck: d, card: c }; }) : []; }
  function regionPub(r) {
    var out = [];
    r.pub.forEach(function (p) {
      var d = BY_ID[p[0]]; if (!d) return;
      d.cards.forEach(function (c) { if (!p[1] || p[1].test(c.front)) out.push({ deck: d, card: c }); });
    });
    return out;
  }
  function regionEntries(r) { var own = regionOwn(r); return own.length ? own.concat(regionPub(r)) : regionPub(r); }
  function regionQueue(r, n, test) {
    var own = regionOwn(r), pool = own.length ? own : regionPub(r);
    if (test) pool = shuffle(pool);
    else pool = pool.map(function (e) { return { e: e, w: weight(e.deck, e.card) }; }).sort(function (a, b) { return b.w - a.w; }).map(function (x) { return x.e; });
    if (own.length && !test) pool = pool.slice(0, n - 2).concat(shuffle(regionPub(r)).slice(0, 2));
    return shuffle(pool.slice(0, n)).map(function (e) {
      var t = e.deck.on ? (Math.random() < 0.2 ? 'tf' : 'mcq') : rnd(['mcq', 'tf', 'pic', 'type'].filter(function (x) { return supports(x, e.deck, e.card, null); }));
      return makeEx(t, e.deck, e.card, null);
    });
  }
  var REG_IC = {
    knife: '<path d="M4 20 L14 10 L20 4 L18 12 L8 22 Z" fill="currentColor" opacity=".9"/>',
    thread: '<path d="M5 19 C9 3 15 3 19 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="19" cy="7" r="2.4" fill="currentColor"/><path d="M5 19 C8 21 12 20 14 17" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/>',
    hook: '<path d="M6 21 L14 9 C16 6 20 6 20 10 C20 12 18 13 16 12" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    port: '<rect x="9" y="3" width="6" height="8" rx="1.5" fill="currentColor"/><path d="M12 11 L12 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 14 L18 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    forceps: '<path d="M4 20 L16 8 M7 21 L18 10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M16 8 L20 4 M18 10 L21 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    staple: '<path d="M5 9 L5 16 L19 16 L19 9" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="M3 20 L21 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  function regIcon(r, sz) { return '<svg viewBox="0 0 24 24" width="' + (sz || 26) + '" height="' + (sz || 26) + '" aria-hidden="true">' + REG_IC[r.ic] + '</svg>'; }
  function regionMap(sel) {
    var mark = {}, css = '', own = {};
    EYE_RG.forEach(function (r) { r.parts.forEach(function (p) { if (!own[p]) own[p] = r; }); });
    if (sel) sel.parts.forEach(function (p) { mark[p] = 'good'; });
    else Object.keys(own).forEach(function (p) { mark[p] = 'sel'; css += '.rg-map .eye-pt[data-part="' + p + '"] circle{fill:' + own[p].c + ';stroke:#fff;stroke-width:3}'; });
    return (css ? '<style>' + css + '</style>' : '') + eyeSVG({ mark: mark });
  }
  function regionPartOwner(p) { return EYE_RG.filter(function (r) { return r.parts.indexOf(p) >= 0; })[0]; }
  function regionLegend() {
    return '<div class="rg-legend">' + EYE_RG.map(function (r) { return '<span style="--c:' + r.c + '"><i></i>' + esc(r.name) + '</span>'; }).join('') + '</div>';
  }
  function regionCards() {
    return '<div class="rg-grid">' + EYE_RG.map(function (r) {
      var own = regionOwn(r).length, n = own || regionPub(r).length, best = store.region[r.id];
      return '<a class="rg-card' + (n ? '' : ' empty') + '" href="#/vung/' + r.id + '" style="--c:' + r.c + '">' +
        '<span class="rg-ic">' + regIcon(r) + '</span><b>' + esc(r.name) + '</b><small>' + esc(r.where) + '</small>' +
        '<span class="rg-meta">' + (n ? n + ' câu' : 'Cần quyền nội bộ') + (best ? ' · cao nhất ' + best + '%' : '') + '</span>' +
        (best ? '<span class="bar"><i style="width:' + best + '%"></i></span>' : '') + '</a>';
    }).join('') + '</div>';
  }
  function regionPage(id) {
    setNav('on-tap'); loadHoc();
    var r = regionOf(id), own = regionOwn(r), pub = regionPub(r), n = own.length || pub.length, best = store.region[r.id];
    var lockNote = !own.length && HOC.state !== 'loading' ? '<div class="ch-lock">' + icon('lock', 16) + ' Câu hỏi nội bộ của vùng này chỉ hiện khi quản lý cấp quyền' + (pub.length ? '. Hiện đang luyện bằng ' + pub.length + ' thẻ công khai.' : '.') + '</div>' :
      HOC.state === 'loading' && !own.length ? '<div class="ch-lock">Đang tải câu hỏi nội bộ…</div>' : '';
    var html = '<div class="pg-head"><a class="icon-btn" href="#/on-tap" aria-label="Quay lại">‹</a><h1 class="pg-title">Ôn vùng: ' + esc(r.name) + '</h1></div>' +
      '<div class="rg-hero" style="--c:' + r.c + '">' +
      (r.parts.length ? '<div class="rg-eye">' + regionMap(r) + '</div>' : '<div class="rg-skin">' + regIcon(r, 64) + '<span>Không dùng trong mắt</span></div>') +
      '<div class="rg-info"><span class="rg-ic big">' + regIcon(r, 30) + '</span><div><b>' + esc(r.name) + '</b><small>Làm việc ở: ' + esc(r.where) + '</small></div></div>' +
      '<div class="rg-stats"><span><b>' + n + '</b>câu hỏi</span><span><b>' + (best ? best + '%' : '–') + '</b>cao nhất</span><span><b>80%</b>để đạt</span></div></div>' +
      lockNote +
      '<div class="rg-steps"><button class="rg-step" id="rg-practice"' + (n ? '' : ' disabled') + ' style="--c:' + r.c + '"><i>1</i><span><b>Luyện 10 câu</b><small>Ưu tiên câu hay sai và câu chưa thuộc. Sai câu nào làm lại câu đó.</small></span></button>' +
      '<button class="rg-step" id="rg-test"' + (n >= 10 ? '' : ' disabled') + ' style="--c:' + r.c + '"><i>2</i><span><b>Kiểm tra cả vùng · ' + Math.min(20, n) + ' câu</b><small>Trộn ngẫu nhiên, đạt từ 80%. Lưu điểm cao nhất.</small></span></button>' +
      (own.length ? '<a class="rg-step" href="#/the/on-' + r.id + '" style="--c:' + r.c + '"><i>3</i><span><b>Lật thẻ ôn lại</b><small>Xem câu hỏi, đáp án và căn cứ từng câu.</small></span></a>' : '') +
      '</div>';
    render(html);
    var back = '#/vung/' + r.id;
    var bp = document.getElementById('rg-practice');
    if (bp && n) bp.addEventListener('click', function () { startLesson({ title: 'Luyện vùng ' + r.name }, regionQueue(r, 10, false), { practice: true, back: back, region: r.id }); });
    var bt = document.getElementById('rg-test');
    if (bt && n >= 10) bt.addEventListener('click', function () { startLesson({ title: 'Kiểm tra vùng ' + r.name }, regionQueue(r, 20, true), { practice: true, back: back, region: r.id, test: true }); });
  }
  function review() {
    setNav('on-tap'); loadHoc();
    var weak = weakEntries();
    var html = '<h1 class="pg-title">Ôn tập</h1>' +
      '<h2 class="sec">Ôn theo vùng mắt</h2><p class="sec-sub">Mỗi nhóm sản phẩm gắn với vùng nó làm việc. Chạm vào chấm màu hoặc chọn một vùng để luyện rồi kiểm tra.</p>' +
      '<div class="rg-map">' + regionMap(null) + regionLegend() + '</div>' + regionCards() +
      '<h2 class="sec">Luyện chung</h2>' +
      '<div class="rv-grid">' +
      '<button class="rv-card" id="rv-weak"' + (weak.length ? '' : ' disabled') + ' style="--c:#D2556B">' + icon('retry', 30) +
      '<b>Ôn câu sai</b><span>' + (weak.length ? weak.length + ' thẻ cần ôn lại' : 'Chưa có câu sai nào') + '</span></button>' +
      '<button class="rv-card" id="rv-quick" style="--c:#2F78B7">' + icon('bolt', 30) + '<b>Luyện nhanh 10 câu</b><span>Trộn ngẫu nhiên mọi chủ đề</span></button>' +
      '<a class="rv-card" href="#/chi-khau/choi" style="--c:#1E5E96">' + icon('target', 30) + '<b>Chọn mã chỉ</b><span>Bác sĩ cần khâu ở đâu, anh chọn đúng mã</span></a>' +
      '<a class="rv-card" href="#/so-do-mat" style="--c:#6A55CF">' + icon('eye', 30) + '<b>Sơ đồ nhãn cầu</b><span>Chạm từng cấu trúc để xem tên và chức năng</span></a>' +
      '</div><h2 class="sec">Thư viện flashcard</h2>';
    var groups = [];
    DECKS.forEach(function (d) {
      var g = groups.filter(function (x) { return x.name === d.group; })[0];
      if (!g) { g = { name: d.group, decks: [] }; groups.push(g); }
      g.decks.push(d);
    });
    groups.forEach(function (g) {
      html += '<h3 class="grp">' + esc(g.name) + '</h3><div class="decks">';
      g.decks.forEach(function (d) {
        var k = knownCount(d), n = d.cards.length;
        var im = d.cards.filter(function (c) { return c.img; })[0];
        html += '<a class="deck" href="#/the/' + d.id + '">' +
          (im ? '<img src="' + esc(im.img) + '" alt="" loading="lazy">' : '<span class="deck-ic">' + icon('cards', 26) + '</span>') +
          '<span class="deck-t"><b>' + esc(d.title) + '</b><small>' + k + '/' + n + ' thẻ đã thuộc</small>' +
          '<span class="bar"><i style="width:' + Math.round(100 * k / n) + '%"></i></span></span></a>';
      });
      html += '</div>';
    });
    render(html);
    app.querySelectorAll('.rg-map .eye-pt').forEach(function (g) {
      g.style.cursor = 'pointer';
      g.addEventListener('click', function () { var r = regionPartOwner(g.getAttribute('data-part')); if (r) location.hash = '#/vung/' + r.id; });
    });
    if (weak.length) document.getElementById('rv-weak').addEventListener('click', function () { startLesson({ title: 'Ôn câu sai' }, practiceQueue(weak, 10), { practice: true }); });
    document.getElementById('rv-quick').addEventListener('click', function () {
      var all = [];
      DECKS.forEach(function (d) { d.cards.forEach(function (c) { all.push({ deck: d, card: c }); }); });
      startLesson({ title: 'Luyện nhanh' }, practiceQueue(shuffle(all), 10), { practice: true });
    });
  }

  function eyeExplorer() {
    setNav('on-tap');
    var html = '<div class="pg-head"><a class="icon-btn" href="#/on-tap" aria-label="Quay lại">‹</a><h1 class="pg-title">Sơ đồ nhãn cầu</h1></div>' +
      '<p class="lead">Mặt cắt dọc nhãn cầu, phía trước ở bên trái. Chạm vào từng chấm để xem tên và chức năng.</p>' +
      '<div class="eye-box big" id="eye-box">' + eyeSVG({ labels: true }) + '</div>' +
      '<div class="eye-info" id="eye-info"><b>Chạm vào một vị trí</b><span>Tên tiếng Việt, tiếng Anh và chức năng sẽ hiện ở đây.</span></div>' +
      '<div class="quick"><a class="btn" href="#/bai/mat-1">Làm bài Cấu trúc nhãn cầu</a></div>';
    render(html);
    var box = document.getElementById('eye-box');
    box.addEventListener('click', function (e) {
      var id = eyeNearest(box.querySelector('svg'), e); if (!id) return;
      var m = {}; m[id] = 'sel';
      box.innerHTML = eyeSVG({ labels: true, mark: m });
      var p = EYE_BY[id];
      document.getElementById('eye-info').innerHTML = '<b>' + esc(p.vi) + ' <small>' + esc(p.en) + '</small></b><span>' + esc(p.d) + '</span>';
      sfx.tap();
    });
  }

  /* ================= Flashcard ================= */
  var study = null;
  function studyStart(deckId) {
    setNav('on-tap');
    var d = BY_ID[deckId]; if (!d) return review();
    study = { deck: d, list: d.cards.slice(), i: 0, flipped: false, onlyUnknown: false, shuffled: false, back: d.on ? '#/vung/' + d.on : '#/on-tap' };
    studyRender();
  }
  /* Ôn tập chặng: lật thẻ của mọi bài trong chặng, "đã thuộc" vẫn ghi theo bộ thẻ gốc */
  function studyChapter(ch) {
    setNav('home');
    var cards = chapterCards(ch).map(function (x) { return Object.assign({}, x.c, { _d: x.d }); });
    study = { deck: { id: 'ch-' + ch.id, title: 'Ôn tập: ' + ch.title, group: ch.title, cards: cards }, list: cards.slice(), i: 0, flipped: false,
      onlyUnknown: false, shuffled: false, back: '#/', ch: ch };
    studyRender();
  }
  function cdeck(c) { return c._d || study.deck; }
  function studyBuild() {
    var l = study.deck.cards.slice();
    if (study.onlyUnknown) l = l.filter(function (c) { return !isKnown(cdeck(c), c); });
    study.list = study.shuffled ? shuffle(l) : l; study.i = 0; study.flipped = false;
  }
  function studyRender() {
    var s = study, d = s.deck, n = s.list.length;
    var head = '<div class="pg-head"><a class="icon-btn" href="' + s.back + '" aria-label="Quay lại">‹</a><h1 class="pg-title">' + esc(d.title) + '</h1></div>' +
      '<div class="toggles"><label><input type="checkbox" data-t="onlyUnknown"' + (s.onlyUnknown ? ' checked' : '') + '> Chỉ thẻ chưa thuộc</label>' +
      '<label><input type="checkbox" data-t="shuffled"' + (s.shuffled ? ' checked' : '') + '> Xáo trộn</label></div>';
    if (!n) { render(head + '<div class="empty">Đã thuộc hết thẻ trong bộ này.</div>' + (s.ch && chapterDone(s.ch) ? '<div class="quick"><a class="btn big" href="#/on-chang/' + s.ch.id + '">Làm kiểm tra chặng</a></div>' : '')); return bindToggles(); }
    var c = s.list[s.i], known = isKnown(cdeck(c), c);
    var face = !s.flipped ?
      '<div class="side">' + esc(cdeck(c).title || d.group) + '</div><div class="front' + (c.front.length > 26 ? ' long' : '') + '">' + esc(c.front) + '</div><div class="hint">Chạm để lật thẻ</div>' :
      '<div class="side">' + esc(c.front) + '</div>' + (c.img ? '<img src="' + esc(c.img) + '" alt="">' : '') +
      '<div class="back">' + esc(c.back) + '</div>' + (c.detail ? '<div class="detail">' + esc(c.detail) + '</div>' : '') +
      (c.src ? '<div class="detail src">Căn cứ: ' + esc(c.src) + '</div>' : '');
    render(head + '<div class="count">Thẻ ' + (s.i + 1) + '/' + n + '</div>' +
      '<div class="flash' + (s.flipped ? ' flipped' : '') + (known ? ' known' : '') + '" id="flash" role="button" tabindex="0">' +
      (c.color ? '<span class="stripe" style="background:' + esc(c.color) + '"></span>' : '') +
      (known ? '<span class="tag-known">' + icon('check', 14) + ' Đã thuộc</span>' : '') + face + '</div>' +
      '<div class="study-actions"><button class="btn ghost" data-a="prev" aria-label="Thẻ trước"' + (s.i === 0 ? ' disabled' : '') + '>‹</button>' +
      '<button class="btn bad" data-a="no">Chưa thuộc</button><button class="btn ok" data-a="yes">Đã thuộc</button>' +
      '<button class="btn ghost" data-a="next" aria-label="Thẻ sau"' + (s.i >= n - 1 ? ' disabled' : '') + '>›</button></div>');
    document.getElementById('flash').addEventListener('click', function () { s.flipped = !s.flipped; sfx.tap(); studyRender(); });
    app.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () { studyAct(b.getAttribute('data-a')); }); });
    bindToggles();
  }
  function bindToggles() {
    app.querySelectorAll('[data-t]').forEach(function (cb) {
      cb.addEventListener('change', function () { study[cb.getAttribute('data-t')] = cb.checked; studyBuild(); studyRender(); });
    });
  }
  function studyAct(a) {
    var s = study;
    if (a === 'prev' && s.i > 0) s.i--;
    else if (a === 'next' && s.i < s.list.length - 1) s.i++;
    else if (a === 'yes' || a === 'no') {
      setKnown(cdeck(s.list[s.i]), s.list[s.i], a === 'yes');
      if (s.onlyUnknown && a === 'yes') { s.list.splice(s.i, 1); if (s.i >= s.list.length) s.i = Math.max(0, s.list.length - 1); }
      else if (s.i < s.list.length - 1) s.i++;
    }
    s.flipped = false; studyRender();
    if (s.ch && s.list.length && s.i === s.list.length - 1 && a === 'yes' && chapterDone(s.ch) && !store.chest[s.ch.id]) toast('Xong lượt ôn. Làm kiểm tra chặng để mở rương.');
  }

  /* ================= Hồ sơ ================= */
  function profile(keepScroll) {
    setNav('ho-so');
    var y = window.scrollY;
    var lv = level(store.xp), totalStars = 0, maxStars = 0;
    PATH.forEach(function (ch) { ch.lessons.forEach(function (l) { totalStars += store.stars[l.id] || 0; maxStars += 3; }); });
    var acc = store.answers.total ? Math.round(100 * store.answers.right / store.answers.total) : 0;
    var html = '<h1 class="pg-title">Hồ sơ</h1><div id="acc">' + accountHTML() + '</div>' +
      '<div class="pf-card"><div class="lv-badge big">' + lv.n + '</div><div class="pf-lv"><span class="muted">Cấp ' + lv.n + '</span><h2>' + esc(lv.name) + '</h2>' +
      '<div class="xpbar"><i style="width:' + Math.round(100 * (lv.to ? (store.xp - lv.from) / (lv.to - lv.from) : 1)) + '%"></i></div>' +
      '<small class="muted">' + (lv.to ? 'Còn ' + (lv.to - store.xp) + ' XP để lên cấp ' + (lv.n + 1) : 'Đã đạt cấp cao nhất') + '</small></div></div>' +
      '<div class="pf-stats">' +
      '<div class="pf-stat c-fire">' + icon('flame', 26) + '<b>' + streakNow() + '</b><span>Chuỗi ngày</span></div>' +
      '<div class="pf-stat c-gem">' + icon('gem', 24) + '<b>' + store.xp + '</b><span>Tổng XP</span></div>' +
      '<div class="pf-stat c-star">' + icon('star', 26) + '<b>' + totalStars + '/' + maxStars + '</b><span>Sao</span></div>' +
      '<div class="pf-stat c-acc">' + icon('target', 24) + '<b>' + acc + '%</b><span>Chính xác</span></div>' +
      '</div><h2 class="sec">Huy hiệu</h2><div class="badges">';
    BADGES.forEach(function (b) {
      var got = store.badges[b.id];
      html += '<div class="badge' + (got ? ' got' : '') + '" style="--b:' + b.c + '"><span class="b-ic">' + icon(got ? b.ic : 'lock', 26) + '</span><b>' + esc(b.name) + '</b><small>' + esc(b.desc) + '</small></div>';
    });
    html += '</div><h2 class="sec">Tiến độ từng chặng</h2><div class="ch-prog">';
    PATH.forEach(function (ch) {
      var d = ch.lessons.filter(function (l) { return store.stars[l.id]; }).length;
      html += '<a class="cp" href="#/" style="--c:' + ch.color + '"><span>' + esc(ch.title) + '</span><span class="bar"><i style="width:' + Math.round(100 * d / ch.lessons.length) + '%"></i></span><small>' + d + '/' + ch.lessons.length + '</small></a>';
    });
    html += '</div><h2 class="sec">7 ngày gần đây</h2><div class="week">';
    for (var i = 6; i >= 0; i--) {
      var dt = new Date(); dt.setDate(dt.getDate() - i);
      var v = store.days[dkey(dt)] || 0;
      html += '<div class="wd' + (i === 0 ? ' today' : '') + '"><b>' + v + '</b><span class="wbar"><i style="height:' + Math.min(100, Math.round(100 * v / store.goal)) + '%"></i></span><small>' + ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][dt.getDay()] + '</small></div>';
    }
    html += '</div><h2 class="sec">Lịch sử bài học</h2>';
    if (!store.log.length) html += '<div class="empty">Chưa có bài học nào. Bắt đầu ở tab Học.</div>';
    else {
      html += '<div class="log">';
      store.log.slice(0, 20).forEach(function (l) {
        html += '<div class="log-i"><span class="log-st">' + starsHTML(l.stars || 0, 12) + '</span><span class="log-t">' + esc(l.title) + '<small>' + fmtDate(l.t) + ' · ' + l.right + '/' + l.total + ' đúng lần đầu</small></span><b>+' + l.xp + '</b></div>';
      });
      html += '</div>';
    }
    html += '<h2 class="sec">Cài đặt</h2><div class="settings">' +
      '<label class="set"><span>Âm thanh</span><input type="checkbox" id="set-sound"' + (store.sound ? ' checked' : '') + '></label>' +
      '<button class="btn small bad" id="reset">Xoá toàn bộ tiến độ trên máy này</button></div>';
    html = html.replace('<h2 class="sec">Cài đặt</h2>', personalHTML() + '<h2 class="sec">Cài đặt</h2>');
    render(html);
    if (keepScroll) window.scrollTo(0, y);
    drawAccount(); bindPersonal();
    document.getElementById('set-sound').addEventListener('change', function (e) { store.sound = e.target.checked; save(); updateTop(); });
    document.getElementById('reset').addEventListener('click', function () {
      if (confirm('Xoá toàn bộ XP, sao, huy hiệu và lịch sử trên máy này?' + (auth ? ' Bạn sẽ được đăng xuất, tiến độ trên máy chủ vẫn giữ.' : ''))) { var pf = store.profile; store = {}; defaults(); store.profile = pf; setAuth(null); saveLocal(); route(); }
    });
  }

  /* ================= Tài khoản, hồ sơ cá nhân, đồng bộ ================= */
  var CFG = window.MANI_CONFIG || {};
  var AUTH_KEY = 'mani-hoc-auth';
  var auth = (function () { try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; } })();
  var sync = { busy: false, dirty: false, timer: null, err: '', last: +(localStorage.getItem('mani-hoc-sync-t') || 0) };
  var LOGIN_KEY = 'mani-hoc-login';
  var login = (function () { try { var x = JSON.parse(localStorage.getItem(LOGIN_KEY)) || {}; return { email: x.email || '', sent: false, pending: !!x.pending, msg: '', busy: false }; } catch (e) { return { email: '', sent: false, msg: '', busy: false }; } })();
  function keepLogin() { try { localStorage.setItem(LOGIN_KEY, JSON.stringify({ email: login.email, pending: login.pending })); } catch (e) { /* bỏ qua */ } }
  function gated() { return !!CFG.SYNC_URL && !auth; }
  function redrawLogin() { if (gated()) gate(); else drawAccount(); }
  var ROLES = [
    { id: 'nk', label: 'Sale nhãn khoa', focus: ['mat', 'dao', 'chi', 'vp', 'tn'] },
    { id: 'nkh', label: 'Sale ngoại khoa', focus: ['eye', 'mp', 'chi'] },
    { id: 'tm', label: 'Sale tim mạch', focus: ['eye', 'chi', 'mp'] },
    { id: 'npp', label: 'Nhà phân phối', focus: ['mat', 'dao', 'chi', 'eye'] },
    { id: 'ql', label: 'Quản lý, trưởng nhóm', focus: [] },
    { id: 'khac', label: 'Khác', focus: [] }];
  var REGIONS = ['Hà Nội', 'Miền Bắc (tỉnh khác)', 'Miền Trung', 'Tây Nguyên', 'TP.HCM', 'Miền Nam (tỉnh khác)', 'Khác'];
  var COLORS = ['#2F78B7', '#D9534F', '#3B8F5A', '#7B5CC9', '#D9822B', '#1C8C9E', '#2C4A5E'];

  function prof() {
    store.profile = store.profile || {};
    var p = store.profile;
    if (!p.color) p.color = COLORS[0];
    return p;
  }
  function roleOf() { var r = prof().role; return ROLES.filter(function (x) { return x.id === r; })[0] || null; }
  function focusIds() { var r = roleOf(); return r ? r.focus : []; }
  function firstName() { var n = (prof().name || '').trim().split(/\s+/); return n[n.length - 1] || ''; }
  function avatarHTML(size, cls) {
    var p = prof(), s = size || 40;
    if (p.avatar) return '<img class="avatar ' + (cls || '') + '" src="' + p.avatar + '" alt="" width="' + s + '" height="' + s + '">';
    var ch = firstName().charAt(0).toUpperCase();
    return '<span class="avatar ' + (cls || '') + '" style="--av:' + p.color + ';width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.45) + 'px">' + (ch ? esc(ch) : icon('user', Math.round(s * 0.6))) + '</span>';
  }

  /* --- Gọi máy chủ (Google Apps Script). text/plain để tránh bước kiểm tra CORS --- */
  function api(action, body) {
    if (!CFG.SYNC_URL) return Promise.reject(new Error('Chưa cấu hình máy chủ'));
    return fetch(CFG.SYNC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: action }, body || {})) })
      .then(function (r) { return r.json(); });
  }
  function syncPayload() {
    var d = {}; Object.keys(store).forEach(function (k) { if (k !== 'sound') d[k] = store[k]; });
    return d;
  }
  function summary() {
    var lv = level(store.xp), st = 0, mx = 0, done = 0, all = 0;
    PATH.forEach(function (ch) { ch.lessons.forEach(function (l) { st += store.stars[l.id] || 0; mx += 3; all++; if (store.stars[l.id]) done++; }); });
    return { role: roleOf() ? roleOf().label : '', level: lv.n + ' · ' + lv.name, xp: store.xp, stars: st + '/' + mx, lessons: done + '/' + all, streak: streakNow(),
      acc: store.answers.total ? Math.round(100 * store.answers.right / store.answers.total) + '%' : '' };
  }
  /* Gộp tiến độ trên máy với tiến độ trên máy chủ: lấy phần tiến xa hơn, không làm mất gì */
  function mergeStore(d) {
    if (!d) return;
    function maxMap(a, b) { var o = Object.assign({}, a); Object.keys(b || {}).forEach(function (k) { o[k] = Math.max(o[k] || 0, b[k] || 0); }); return o; }
    function union(a, b) { return Object.assign({}, b || {}, a); }
    store.xp = Math.max(store.xp, d.xp || 0);
    store.stars = maxMap(store.stars, d.stars);
    store.days = maxMap(store.days, d.days);
    store.known = union(store.known, d.known);
    store.weak = union(store.weak, d.weak);
    store.badges = union(store.badges, d.badges);
    store.chest = union(store.chest, d.chest);
    store.seen = maxMap(store.seen, d.seen);
    store.region = maxMap(store.region, d.region);
    if (d.answers && d.answers.total > store.answers.total) store.answers = d.answers;
    if (d.streak) {
      var a = store.streak, b = d.streak;
      if (!a.last || (b.last && new Date(b.last) > new Date(a.last)) || (b.last === a.last && b.n > a.n)) store.streak = { n: b.n, last: b.last, best: Math.max(a.best || 0, b.best || 0) };
      else store.streak.best = Math.max(a.best || 0, b.best || 0);
    }
    var seen = {}, log = [];
    (store.log || []).concat(d.log || []).sort(function (x, y) { return y.t - x.t; }).forEach(function (l) { var k = l.t + '|' + l.title; if (!seen[k]) { seen[k] = 1; log.push(l); } });
    store.log = log.slice(0, 60);
    var p = prof(), q = d.profile || {};
    Object.keys(q).forEach(function (k) { if (q[k] && !p[k]) p[k] = q[k]; });
    if (!store.goal && d.goal) store.goal = d.goal;
  }
  /* Nội dung nội bộ: tải một lần, dùng chung cho tab Học và Bán hàng, chỉ giữ trong bộ nhớ 10 phút */
  var INTC = null;
  function internalLoad() {
    if (!auth) return Promise.resolve({ ok: false });
    if (INTC && INTC.email === auth.email && (INTC.p || Date.now() - INTC.at < 600000)) return INTC.p || Promise.resolve(INTC.r);
    var em = auth.email, c = { email: em, at: 0, r: null };
    c.p = api('internal', { token: auth.token }).then(function (r) {
      c.p = null;
      if (r && r.ok) { c.r = r; c.at = Date.now(); } else if (INTC === c) INTC = null;
      return r;
    }, function (e) { if (INTC === c) INTC = null; throw e; });
    INTC = c;
    return c.p;
  }
  /* Ô tìm nhanh: thẻ của các bài Học (bỏ bảng mã và thuật ngữ vì tab Tra cứu đã có) */
  function hocCorpus() {
    var SKIP = { 'dao-sku': 1, 'chi-ma-all': 1, 'thuatngu-sp': 1 }, LOF = {}, out = [];
    Object.keys(LESSON_BY).forEach(function (id) { var l = LESSON_BY[id]; dk(l).forEach(function (d) { if (!LOF[d]) LOF[d] = l; }); });
    DECKS.forEach(function (d) {
      if (SKIP[d.id] || d.hoc || d.on) return;
      var l = LOF[d.id], tag = (l && l.chapter ? l.chapter.title + ' · ' : '') + d.title;
      d.cards.forEach(function (c) { out.push({ sec: 'hoc', tag: tag, title: c.front, body: [c.back, c.detail || ''].filter(Boolean).join('\n'), href: '#/the/' + d.id, img: c.img || '' }); });
    });
    return out;
  }
  window.ManiApp = { api: function (action, body) { return api(action, body); }, auth: function () { return auth; }, internal: internalLoad, corpus: hocCorpus,
    logout: function (msg) { setAuth(null); if (msg) toast(msg); route(); },
    /* Cho tab Bán hàng dùng chung XP, chuỗi ngày, huy hiệu, âm thanh và pháo giấy */
    xp: function (n) { if (!(n > 0)) return; addXP(n); checkBadges().forEach(function (b) { toast('Huy hiệu mới: ' + b.name); }); updateTop(); },
    fx: { ok: function () { sfx.ok(); }, bad: function () { sfx.bad(); }, tap: function () { sfx.tap(); }, done: function () { sfx.done(); }, confetti: function () { confetti(); } } };
  function setAuth(a) {
    auth = a;
    try { if (a) localStorage.setItem(AUTH_KEY, JSON.stringify(a)); else localStorage.removeItem(AUTH_KEY); } catch (e) { /* bỏ qua */ }
  }
  function schedulePush() {
    if (!auth || !CFG.SYNC_URL) return;
    sync.dirty = true;
    clearTimeout(sync.timer);
    sync.timer = setTimeout(pushNow, 3000);
  }
  function pushNow() {
    if (!auth || sync.busy) return Promise.resolve();
    sync.busy = true; clearTimeout(sync.timer);
    return api('push', { token: auth.token, data: syncPayload(), summary: summary() }).then(function (r) {
      sync.busy = false;
      if (r.ok) { sync.dirty = false; sync.err = ''; sync.last = Date.now(); localStorage.setItem('mani-hoc-sync-t', sync.last); }
      else if (r.relogin) { setAuth(null); toast(r.error); if (!L) route(); }
      else sync.err = r.error || 'Lỗi đồng bộ';
      refreshSyncLine();
    }).catch(function () { sync.busy = false; sync.err = 'Chưa có mạng, sẽ tự đồng bộ khi có mạng'; refreshSyncLine(); });
  }
  function pullNow(rerender) {
    if (!auth || !CFG.SYNC_URL) return Promise.resolve();
    return api('pull', { token: auth.token }).then(function (r) {
      if (r.ok) { mergeStore(r.data); saveLocal(); updateTop(); pushNow(); if (rerender && !L) route(); }
      else if (r.relogin) { setAuth(null); toast(r.error); if (rerender && !L) route(); }
    }).catch(function () { /* mất mạng: dùng dữ liệu trên máy */ });
  }
  function refreshSyncLine() {
    var el = document.getElementById('sync-line');
    if (el) el.innerHTML = syncLineHTML();
  }
  function syncLineHTML() {
    if (sync.busy) return 'Đang đồng bộ…';
    if (sync.err) return '<span class="bad-t">' + esc(sync.err) + '</span>';
    return sync.last ? 'Đã đồng bộ lúc ' + fmtDate(sync.last) : 'Chưa đồng bộ';
  }
  window.addEventListener('online', function () { if (sync.dirty) pushNow(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && auth && sync.dirty && navigator.sendBeacon && CFG.SYNC_URL) {
      navigator.sendBeacon(CFG.SYNC_URL, new Blob([JSON.stringify({ action: 'push', token: auth.token, data: syncPayload(), summary: summary() })], { type: 'text/plain' }));
      sync.dirty = false;
    }
  });

  function requestCode(email) {
    login.busy = true; login.msg = ''; login.email = email; redrawLogin();
    var p = prof();
    api('request_code', { email: email, profile: { name: p.name || '', role: roleOf() ? roleOf().label : '', region: p.region || '' } }).then(function (r) {
      login.busy = false;
      if (r.ok) { login.sent = true; login.pending = false; login.msg = 'Đã gửi mã 6 số tới ' + email + '. Kiểm tra cả mục Thư rác.'; }
      else { login.msg = r.error; login.pending = !!r.pending; }
      keepLogin(); redrawLogin();
    }).catch(function () { login.busy = false; login.msg = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'; redrawLogin(); });
  }
  function verifyCode(code) {
    login.busy = true; login.msg = ''; redrawLogin();
    api('verify', { email: login.email, code: code }).then(function (r) {
      login.busy = false;
      if (!r.ok) { login.msg = r.error; redrawLogin(); return; }
      setAuth({ email: r.email, token: r.token });
      mergeStore(r.data); saveLocal();
      login = { email: '', sent: false, pending: false, msg: '', busy: false }; keepLogin();
      sfx.done(); toast('Đã đăng nhập ' + r.email);
      pushNow(); updateTop();
      if (location.hash === '#/ho-so') profile(); else route();
    }).catch(function () { login.busy = false; login.msg = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'; redrawLogin(); });
  }
  function logout() {
    if (!confirm('Đăng xuất khỏi tài khoản ' + auth.email + '? Tiến độ vẫn được lưu trên máy chủ.')) return;
    var tk = auth.token;
    (sync.dirty ? pushNow() : Promise.resolve()).then(function () { return api('logout', { token: tk }); }).catch(function () {});
    setAuth(null); sync.last = 0; localStorage.removeItem('mani-hoc-sync-t');
    route();
  }

  /* --- Màn chặn ở cửa: chưa được quản lý duyệt qua Gmail thì chưa vào được app --- */
  function gate() {
    document.body.classList.add('gated');
    document.body.classList.remove('in-lesson');
    var p = prof(), h = '<div class="gate"><div class="gate-logo"><img src="icons/icon-192.png" alt="" width="72" height="72"></div>' +
      '<h1>Học sản phẩm MANI</h1><p class="gate-sub">App nội bộ cho đội ngũ MMH. Đăng nhập bằng email; lần đầu cần quản lý duyệt.</p>';
    if (login.sent) {
      h += '<div class="gate-card"><span class="gate-step">Bước cuối</span><b>Nhập mã đăng nhập</b><p>Mã 6 số đã gửi tới <b>' + esc(login.email) + '</b>. Kiểm tra cả mục Thư rác.</p>' +
        '<form id="g-code" class="login-row"><input id="in-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\\d{6}" placeholder="Mã 6 số" required><button class="btn small"' + (login.busy ? ' disabled' : '') + '>' + (login.busy ? 'Đang kiểm tra…' : 'Vào app') + '</button></form>' +
        '<div class="login-alt"><button class="link" id="g-resend">Gửi lại mã</button> · <button class="link" id="g-chg">Đổi email</button></div>';
    } else if (login.pending) {
      h += '<div class="gate-card wait"><span class="gate-step">' + icon('bell', 14) + ' Đang chờ duyệt</span><b>Yêu cầu đã gửi tới quản lý</b>' +
        '<p>Email <b>' + esc(login.email) + '</b> đang chờ quản lý duyệt qua Gmail. Khi được duyệt, bạn sẽ nhận email báo; quay lại đây bấm nút dưới để nhận mã đăng nhập.</p>' +
        '<button class="btn" id="g-check"' + (login.busy ? ' disabled' : '') + '>' + (login.busy ? 'Đang kiểm tra…' : 'Tôi đã được duyệt, gửi mã') + '</button>' +
        '<div class="login-alt"><button class="link" id="g-chg">Đổi email</button></div>';
    } else {
      h += '<form id="g-req" class="gate-card"><span class="gate-step">Đăng nhập</span>' +
        '<label class="fld"><span>Email</span><input id="g-mail" type="email" inputmode="email" autocomplete="email" placeholder="ten@congty.com" required value="' + esc(login.email) + '"></label>' +
        '<p class="hint">Đã được duyệt rồi: nhập email là nhận mã ngay. Lần đầu: điền thêm thông tin dưới để quản lý nhận ra bạn.</p>' +
        '<label class="fld"><span>Họ tên</span><input id="g-name" maxlength="40" placeholder="Nguyễn Văn A" value="' + esc(p.name || '') + '"></label>' +
        '<label class="fld"><span>Vai trò</span><select id="g-role"><option value="">Chọn vai trò</option>' + ROLES.map(function (r) { return '<option value="' + r.id + '"' + (r.id === p.role ? ' selected' : '') + '>' + esc(r.label) + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld"><span>Khu vực</span><select id="g-region"><option value="">Chọn khu vực</option>' + REGIONS.map(function (r) { return '<option' + (r === p.region ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select></label>' +
        '<button class="btn"' + (login.busy ? ' disabled' : '') + '>' + (login.busy ? 'Đang gửi…' : 'Tiếp tục') + '</button></form>';
    }
    if (login.msg && !login.pending && !(login.sent && /^Đã gửi mã/.test(login.msg))) h += '<p class="login-msg">' + esc(login.msg) + '</p>';
    else if (login.msg && login.recheck && login.pending) h += '<p class="login-msg wait">' + esc(login.msg) + '</p>';
    h += '</div>';
    render(h);
    var f = document.getElementById('g-req');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      p.name = document.getElementById('g-name').value.trim(); p.role = document.getElementById('g-role').value; p.region = document.getElementById('g-region').value;
      saveLocal();
      requestCode(document.getElementById('g-mail').value.trim().toLowerCase());
    });
    var c = document.getElementById('g-code');
    if (c) { c.addEventListener('submit', function (e) { e.preventDefault(); verifyCode(document.getElementById('in-code').value.trim()); }); document.getElementById('in-code').focus(); }
    var b;
    if ((b = document.getElementById('g-resend'))) b.addEventListener('click', function () { requestCode(login.email); });
    if ((b = document.getElementById('g-check'))) b.addEventListener('click', function () { login.recheck = true; requestCode(login.email); });
    if ((b = document.getElementById('g-chg'))) b.addEventListener('click', function () { login = { email: login.email, sent: false, pending: false, msg: '', busy: false }; keepLogin(); gate(); });
  }

  function accountHTML() {
    var p = prof();
    var h = '<div class="acc-card"><div class="acc-top">' + avatarHTML(64, 'big') + '<div class="acc-id"><b>' + esc(p.name || 'Chưa đặt tên') + '</b>' +
      '<span>' + esc([roleOf() && roleOf().label, p.region].filter(Boolean).join(' · ') || 'Thêm vai trò và khu vực ở phần Thông tin cá nhân') + '</span>';
    if (auth) h += '<span class="acc-mail">' + icon('check', 14) + ' ' + esc(auth.email) + '</span></div></div>' +
      '<div class="acc-sync"><span id="sync-line">' + syncLineHTML() + '</span><span class="acc-btns"><button class="btn small ghost" id="sync-now">Đồng bộ ngay</button><button class="btn small ghost" id="logout">Đăng xuất</button></span></div>';
    else if (!CFG.SYNC_URL) h += '</div></div><div class="acc-note">Đăng nhập email chưa bật: quản lý cần cài máy chủ Google Sheet (hướng dẫn trong DANG-NHAP.md). Hiện hồ sơ và tiến độ lưu trên máy này.</div>';
    else {
      h += '</div></div><div class="login"><b>Đăng nhập bằng email</b><p>Lưu tiến độ lên máy chủ: đổi điện thoại hay học trên máy tính vẫn giữ nguyên XP, sao, huy hiệu. Lần đầu đăng nhập cần quản lý duyệt; nên điền họ tên, vai trò ở dưới trước để quản lý nhận ra bạn.</p>';
      if (!login.sent) h += '<form id="f-mail" class="login-row"><input id="in-mail" type="email" inputmode="email" autocomplete="email" placeholder="ten@congty.com" required value="' + esc(login.email) + '"><button class="btn small" ' + (login.busy ? 'disabled' : '') + '>' + (login.busy ? 'Đang gửi…' : 'Gửi mã') + '</button></form>';
      else h += '<form id="f-code" class="login-row"><input id="in-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\\d{6}" placeholder="Mã 6 số" required><button class="btn small" ' + (login.busy ? 'disabled' : '') + '>' + (login.busy ? 'Đang kiểm tra…' : 'Xác nhận') + '</button></form>' +
        '<div class="login-alt"><button class="link" id="resend">Gửi lại mã</button> · <button class="link" id="chg-mail">Đổi email</button></div>';
      if (login.msg) h += '<p class="login-msg' + (login.pending ? ' wait' : '') + '">' + (login.pending ? icon('bell', 16) + ' ' : '') + esc(login.msg) + '</p>';
      h += '</div>';
    }
    return h + '</div>';
  }
  function drawAccount() {
    var el = document.getElementById('acc');
    if (!el) return;
    el.innerHTML = accountHTML();
    var fm = document.getElementById('f-mail'), fc = document.getElementById('f-code');
    if (fm) fm.addEventListener('submit', function (e) { e.preventDefault(); requestCode(document.getElementById('in-mail').value.trim().toLowerCase()); });
    if (fc) { fc.addEventListener('submit', function (e) { e.preventDefault(); verifyCode(document.getElementById('in-code').value.trim()); }); document.getElementById('in-code').focus(); }
    var b;
    if ((b = document.getElementById('resend'))) b.addEventListener('click', function () { requestCode(login.email); });
    if ((b = document.getElementById('chg-mail'))) b.addEventListener('click', function () { login.sent = false; login.msg = ''; drawAccount(); });
    if ((b = document.getElementById('sync-now'))) b.addEventListener('click', function () { sync.busy = false; refreshSyncLine(); pullNow(false).then(refreshSyncLine); });
    if ((b = document.getElementById('logout'))) b.addEventListener('click', logout);
  }

  function personalHTML() {
    var p = prof();
    return '<h2 class="sec">Thông tin cá nhân</h2><div class="settings pf-form">' +
      '<label class="fld"><span>Họ tên</span><input id="p-name" maxlength="40" placeholder="Nguyễn Văn A" value="' + esc(p.name || '') + '"></label>' +
      '<div class="fld"><span>Ảnh đại diện</span><div class="av-row">' + avatarHTML(48) +
      '<label class="btn small ghost">Chọn ảnh<input id="p-photo" type="file" accept="image/*" hidden></label>' +
      (p.avatar ? '<button class="btn small ghost" id="p-nophoto">Bỏ ảnh</button>' : COLORS.map(function (c) { return '<button class="sw' + (c === p.color ? ' on' : '') + '" data-color="' + c + '" style="background:' + c + '" aria-label="Màu ' + c + '"></button>'; }).join('')) +
      '</div></div>' +
      '<label class="fld"><span>Vai trò</span><select id="p-role"><option value="">Chọn vai trò</option>' + ROLES.map(function (r) { return '<option value="' + r.id + '"' + (r.id === p.role ? ' selected' : '') + '>' + esc(r.label) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>Khu vực</span><select id="p-region"><option value="">Chọn khu vực</option>' + REGIONS.map(function (r) { return '<option' + (r === p.region ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select></label>' +
      (roleOf() && roleOf().focus.length ? '<p class="hint">Lộ trình ưu tiên cho ' + esc(roleOf().label.toLowerCase()) + ': ' + esc(roleOf().focus.map(function (id) { var c = PATH.filter(function (x) { return x.id === id; })[0]; return c ? c.title : id; }).join(' → ')) + '. Các chặng này được đưa lên đầu tab Học.</p>' : '') +
      '</div>' +
      '<h2 class="sec">Mục tiêu và nhắc học</h2><div class="settings pf-form">' +
      '<label class="set"><span>Mục tiêu mỗi ngày</span><select id="set-goal">' + [30, 50, 100, 150].map(function (g) { return '<option value="' + g + '"' + (g === store.goal ? ' selected' : '') + '>' + g + ' XP</option>'; }).join('') + '</select></label>' +
      '<label class="set"><span>Giờ nhắc học</span><input id="p-remind" type="time" value="' + esc(p.remind || '') + '"></label>' +
      '<p class="hint">Đến giờ này mà chưa đạt mục tiêu, app nhắc ngay khi bạn mở. Muốn điện thoại tự nhắc mỗi ngày, thêm lịch nhắc vào ứng dụng Lịch.</p>' +
      '<button class="btn small" id="p-ics"' + (p.remind ? '' : ' disabled') + '>' + icon('bell', 16) + ' Thêm nhắc học vào Lịch</button></div>';
  }
  function bindPersonal() {
    var p = prof();
    function upd(k, v) { p[k] = v; save(); updateTop(); }
    document.getElementById('p-name').addEventListener('change', function (e) { upd('name', e.target.value.trim()); drawAccount(); profile(true); });
    document.getElementById('p-role').addEventListener('change', function (e) { upd('role', e.target.value); profile(true); });
    document.getElementById('p-region').addEventListener('change', function (e) { upd('region', e.target.value); drawAccount(); });
    document.getElementById('set-goal').addEventListener('change', function (e) { store.goal = +e.target.value; save(); });
    document.getElementById('p-remind').addEventListener('change', function (e) { upd('remind', e.target.value); document.getElementById('p-ics').disabled = !e.target.value; });
    document.getElementById('p-ics').addEventListener('click', downloadICS);
    app.querySelectorAll('[data-color]').forEach(function (b) { b.addEventListener('click', function () { upd('color', b.getAttribute('data-color')); profile(true); }); });
    var np = document.getElementById('p-nophoto'); if (np) np.addEventListener('click', function () { upd('avatar', ''); profile(true); });
    document.getElementById('p-photo').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var im = new Image();
        im.onload = function () {
          var S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S;
          var m = Math.min(im.width, im.height);
          cv.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S);
          upd('avatar', cv.toDataURL('image/jpeg', 0.78)); profile(true);
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
  }
  function downloadICS() {
    var p = prof(), t = (p.remind || '19:30').split(':'), d = new Date();
    function z(n) { return ('0' + n).slice(-2); }
    var start = d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + 'T' + z(t[0]) + z(t[1]) + '00';
    var url = location.href.split('#')[0];
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MMH//Hoc MANI//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:hoc-mani-nhac-hoc@mmh', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART:' + start, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'SUMMARY:Học MANI ' + store.goal + ' XP',
      'DESCRIPTION:Mở app Học MANI: ' + url, 'URL:' + url,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Đến giờ học MANI', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'nhac-hoc-mani.ics'; document.body.appendChild(a); a.click(); a.remove();
    toast('Mở tệp vừa tải để thêm lịch nhắc hằng ngày');
  }
  function remindDue() {
    var r = prof().remind; if (!r) return false;
    var t = r.split(':'), now = new Date();
    return now.getHours() * 60 + now.getMinutes() >= (+t[0]) * 60 + (+t[1]) && todayXP() < store.goal;
  }

  /* ================= Tải app (PWA) ================= */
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
        return '<ol class="steps"><li>Bấm nút <b>⋯</b> ở góc trên của Zalo / Facebook.</li><li>Chọn <b>Mở bằng trình duyệt</b> (Chrome hoặc Safari).</li>' +
          '<li>Trên trình duyệt, bấm lại nút <b>Tải app</b>.</li></ol><p class="steps-note">Trình duyệt bên trong Zalo, Facebook không cho cài app.</p>';
      }
      if (isIOS) {
        return '<ol class="steps"><li>Mở trang này bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) ở thanh dưới.</li>' +
          '<li>Kéo xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).</li><li>Bấm <b>Thêm</b>. Biểu tượng <b>Học MANI</b> xuất hiện trên màn hình chính.</li></ol>';
      }
      if (isAndroid) {
        return '<ol class="steps"><li>Mở trang này bằng <b>Chrome</b>.</li><li>Bấm nút <b>⋮</b> ở góc trên bên phải.</li>' +
          '<li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li><li>Bấm <b>Cài đặt</b>.</li></ol>';
      }
      return '<ol class="steps"><li>Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b> trên máy tính.</li>' +
        '<li>Bấm biểu tượng <b>cài đặt</b> (màn hình có mũi tên xuống) ở cuối thanh địa chỉ, hoặc menu <b>⋮</b> ▸ <b>Truyền, lưu và chia sẻ</b> ▸ <b>Cài đặt trang dưới dạng ứng dụng</b>.</li>' +
        '<li>Bấm <b>Cài đặt</b>. App mở trong cửa sổ riêng và có biểu tượng trên máy.</li></ol>';
    }
    function showSteps() { document.getElementById('install-steps').innerHTML = steps(); modal.hidden = false; modal.querySelector('[data-close]').focus(); }
    function hideSteps() { modal.hidden = true; }
    function click() {
      if (deferred) { var p = deferred; deferred = null; p.prompt(); p.userChoice.then(function () { refresh(); }); }
      else showSteps();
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
        if (b._bound) return; b._bound = true; b.addEventListener('click', click);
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

  /* ================= Điều hướng ================= */
  /* Trang duyệt: quản lý mở từ nút Duyệt / Từ chối trong Gmail */
  function approvePage(qs) {
    document.body.classList.add('gated');
    var ok = qs.a === 'approve', email = qs.e || '';
    render('<div class="gate"><div class="gate-logo"><img src="icons/icon-192.png" alt="" width="72" height="72"></div><h1>Duyệt đăng nhập</h1>' +
      '<div class="gate-card' + (ok ? '' : ' wait') + '" id="ap-card"><span class="gate-step">' + (ok ? 'Cho phép vào app' : 'Từ chối') + '</span>' +
      '<b>' + esc(email) + '</b><p>' + (ok ? 'Người này sẽ nhận email báo đã được duyệt và đăng nhập được vào app Học MANI.' : 'Người này sẽ không đăng nhập được vào app.') + '</p>' +
      '<button class="btn' + (ok ? '' : ' bad') + '" id="ap-go">' + (ok ? 'Xác nhận duyệt' : 'Xác nhận từ chối') + '</button></div>' +
      '<p class="gate-sub" style="margin-top:14px">' + (auth ? 'Đang đăng nhập: <b>' + esc(auth.email) + '</b>' : 'Máy này chưa đăng nhập app') + ' · <a href="#/">Về app</a></p></div>');
    document.getElementById('ap-go').addEventListener('click', function () {
      var btn = this; btn.disabled = true; btn.textContent = 'Đang xử lý…';
      api('decide', { a: qs.a, e: email, t: qs.t, k: qs.k, token: auth ? auth.token : '' }).then(function (r) {
        document.getElementById('ap-card').innerHTML = '<span class="gate-step">' + (r.ok ? icon('check', 14) + ' Xong' : 'Chưa xử lý được') + '</span><b>' + esc(r.ok ? r.message : r.error) + '</b>' +
          (r.needAdmin ? '<p><a class="btn" href="#/">Đăng nhập bằng email quản lý</a></p><p class="gate-sub">Đăng nhập xong, mở lại email và bấm nút Duyệt lần nữa.</p>' : '');
      }).catch(function () { btn.disabled = false; btn.textContent = 'Thử lại'; toast('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); });
    });
  }

  function route() {
    var hh = location.hash.replace(/^#\/?/, '');
    if (hh.indexOf('duyet') === 0) {
      var aq = {}; (hh.split('?')[1] || '').split('&').forEach(function (kv) { var x = kv.split('='); if (x[0]) aq[x[0]] = decodeURIComponent(x[1] || ''); });
      L = null; return approvePage(aq);
    }
    if (gated()) { L = null; return gate(); }
    document.body.classList.remove('gated');
    var h = location.hash.replace(/^#\/?/, '');
    var path = h.split('?')[0].split('/');
    L = null;
    T = null;
    S = null;
    if ((path[0] === 'bai' || path[0] === 'ly-thuyet') && !LESSON_BY[path[1]] && EXTRA_L[path[1]] && EXTRA_L[path[1]].hoc && auth && HOC.state !== 'denied' && HOC.state !== 'off') {
      HOC.wait = 1; loadHoc();
      render('<div class="empty">Đang tải bài học nội bộ…</div>'); return;
    }
    if ((path[0] === 'bai' || path[0] === 'ly-thuyet') && LESSON_BY[path[1]]) {
      var l = LESSON_BY[path[1]];
      if (!unlocked(l)) { toast('Hoàn thành bài trước để mở bài này'); location.replace('#/'); return; }
      if (path[0] === 'ly-thuyet' || !seen(l)) {
        if (path[0] === 'bai') { toast('Xem lý thuyết trước, rồi làm bài kiểm tra'); history.replaceState(null, '', '#/ly-thuyet/' + l.id); }
        if (l.sim && SIM[l.sim]) return simStart(l);
        if (l.tra) return traStart(l);
        return theoryStart(l);
      }
      return startLesson(l, buildLesson(l));
    }
    if (path[0] === 'on-the') {
      var chS = PATH.filter(function (c) { return c.id === path[1]; })[0];
      if (chS) return studyChapter(chS);
    }
    if (path[0] === 'khoa') { toast('Hoàn thành bài trước để mở bài này'); location.replace('#/'); return; }
    if (path[0] === 'khoa-ruong') { toast('Hoàn thành mọi bài trong chặng để mở rương'); location.replace('#/'); return; }
    if (path[0] === 'on-chang') {
      var ch = PATH.filter(function (c) { return c.id === path[1]; })[0];
      if (!ch) { location.replace('#/'); return; }
      var mix = { id: null, title: 'Kiểm tra chặng: ' + ch.title, chapter: ch,
        decks: uniq([].concat.apply([], ch.lessons.map(function (x) { return dk(x); }))),
        parts: Object.assign.apply(null, [{}].concat(ch.lessons.map(function (x) { return x.parts || {}; }))),
        types: ['mcq', 'tf', 'pic', 'type', 'match', 'recall'], diagram: !!ch.eye };
      return startLesson(mix, buildLesson(mix, { n: 20 }), { chest: ch.id, practice: true });
    }
    if (path[0] === 'on-tap') return review();
    if (path[0] === 'vung' && path[1]) return regionPage(path[1]);
    if (path[0] === 'the' && path[1]) return studyStart(path[1]);
    if (path[0] === 'so-do-mat') return eyeExplorer();
    if (path[0] === 'nho-dao' && BY_ID['dao-nho']) {
      var chD = PATH.filter(function (c) { return c.id === 'dao'; })[0];
      var nd = { id: null, title: 'Nhớ 8 dòng dao', chapter: chD, decks: ['dao-nho'], types: ['recall'], n: 8 };
      return startLesson(nd, buildLesson(nd), { practice: true });
    }
    if (path[0] === 'ho-so') return profile();
    if (path[0] === 'ban-hang' && window.BanHang) { setNav('ban-hang'); return window.BanHang.route(h.replace(/^ban-hang\/?/, '')); }
    if (path[0] === 'chi-khau' && window.ChiKhau) { setNav('home'); return window.ChiKhau.route(h.replace(/^chi-khau\/?/, '')); }
    if (path[0] === 'giao-tiep' && window.GiaoTiep) { setNav('giao-tiep'); return window.GiaoTiep.route(h.replace(/^giao-tiep\/?/, '')); }
    if (path[0] === 'tim' && window.Tim) { setNav('tim'); return window.Tim.route(h); }
    if (path[0] === 'tra-cuu' && window.TraCuu) { setNav('tra-cuu'); return window.TraCuu.route(h.replace(/^tra-cuu\/?/, '')); }
    home();
  }
  window.addEventListener('hashchange', route);
  document.getElementById('st-sound').addEventListener('click', function () { store.sound = !store.sound; save(); updateTop(); });
  document.addEventListener('keydown', function (e) {
    if (!L || /INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
    var n = document.getElementById('next'), c = document.getElementById('check');
    if (e.key === 'Enter') { if (n) { e.preventDefault(); n.click(); } else if (c && !c.disabled) { e.preventDefault(); c.click(); } return; }
    var k = '1234'.indexOf(e.key);
    if (k >= 0 && !n) { var b = app.querySelectorAll('.opt, .pic')[k]; if (b && !b.disabled) b.click(); }
  });
  Install.bind(document.querySelector('.top'));
  route();
  pullNow(true);
})();
