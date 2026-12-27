/* Ô tìm nhanh: tìm trong toàn bộ app (Học, Tra cứu, Bán hàng, Nội bộ), chạy ngay trên máy, không gọi AI, miễn phí.
   Nội dung nội bộ chỉ có khi người dùng được cấp quyền: lấy qua ManiApp.internal(), chỉ giữ trong bộ nhớ. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var RKEY = 'mani-tim-gan-day';
  var SEC = [['hoc', 'Học', '#2F78B7'], ['tc', 'Tra cứu', '#0E9AA7'], ['bh', 'Bán hàng', '#23956A'], ['nb', 'Nội bộ', '#6A55CF']];
  var SUGGEST = ['phaco', 'mộng thịt', 'MSL27', '1406', 'pars plana', 'kìm 27G', 'Manipler'], SUGGEST_NB = ['dao đắt quá', 'xin gặp bác sĩ', 'nghỉ phép', 'báo cáo tuần'];
  var STOP = { la: 1, gi: 1, khong: 1, nao: 1, bao: 1, nhieu: 1, cua: 1, va: 1, thi: 1, nhu: 1, duoc: 1, toi: 1, minh: 1, voi: 1, mot: 1, cac: 1, nhung: 1, nay: 1, sao: 1, vay: 1, nhe: 1, oi: 1 };
  var DROP = /^(Sai|Vị trí|Hình|Phần|Gọi là|Tiếp [A-E]|Điểm [A-E])$/;
  var S = { q: '', f: '', more: 0, int: null, intNote: '', items: null, timer: 0 };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Bỏ dấu từng ký tự, giữ nguyên độ dài để tô sáng đúng chỗ trên chữ gốc */
  function fch(ch) {
    var f = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (f === 'đ') return 'd';
    return f.length === 1 ? f : ch.toLowerCase().charAt(0) || ch;
  }
  function fold(s) { s = String(s == null ? '' : s).normalize('NFC'); var o = ''; for (var i = 0; i < s.length; i++) o += fch(s[i]); return o; }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function W(ch) { return /[a-z0-9]/.test(ch || ''); }

  function tokens(q) {
    var all = fold(q).split(/[^a-z0-9]+/).filter(Boolean), seen = {}, t = all.filter(function (w) { if (seen[w]) return false; seen[w] = 1; return !STOP[w]; });
    return t.length ? t : all.filter(function (w, i) { return all.indexOf(w) === i; });
  }

  /* ---------- Gom nội dung từ các tab ---------- */
  function build() {
    var A = window.ManiApp, B = window.BanHang, out = [];
    if (A && A.corpus) out = out.concat(A.corpus());
    if (B && B.corpus) out = out.concat(B.corpus(S.int));
    out.forEach(function (it) {
      it.title = String(it.title || '').normalize('NFC');
      it.body = String(it.body || '').normalize('NFC');
      it.ft = fold(it.title);
      it.fb = fold(it.body + '\n' + (it.more || '') + '\n' + (it.tag || ''));
      it.lt = it.title.toLowerCase();
      it.lb = (it.body + '\n' + (it.more || '') + '\n' + (it.tag || '')).normalize('NFC').toLowerCase();
    });
    S.items = out;
  }

  function search(q) {
    var T = tokens(q); if (!T.length) return { list: [], near: false, T: T };
    var R = T.map(function (t) { return new RegExp('(^|[^a-z0-9])' + reEsc(t)); }), fq = T.join(' ');
    /* Gõ có dấu: chữ đúng dấu xếp trên chữ chỉ giống khi bỏ dấu (đắt trên đặt) */
    var DI = {};
    String(q).normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).forEach(function (w) { var f = fold(w); if (w && w !== f && T.indexOf(f) >= 0) DI[f] = new RegExp('(^|[^\\p{L}\\p{N}])' + reEsc(w), 'u'); });
    var EX = T.map(function (t) { return DI[t] || null; });
    function run(exact) {
      var strict = [], loose = [];
      S.items.forEach(function (it) {
        var sc = 0, miss = 0;
        R.forEach(function (re, i) {
          var a = re.test(it.ft), b = !a && re.test(it.fb), ex = EX[i];
          if (ex && exact && !ex.test(it.lt) && !ex.test(it.lb)) a = b = false;
          if (!a && !b) { miss++; return; }
          if (ex) sc += a ? (ex.test(it.lt) ? 6 : (ex.test(it.lb) ? 2.5 : 1.5)) : (ex.test(it.lb) ? 1.5 : 0.4);
          else sc += a ? 6 : 1.5;
        });
        if (miss === T.length) return;
        if (T.length > 1) { if (it.ft.indexOf(fq) >= 0) sc += 8; else if (it.fb.indexOf(fq) >= 0) sc += 3; }
        if (it.ft === fq) sc += 10;
        if (it.sec === 'hoc' && !it.int) sc += 0.2;
        var x = { it: it, sc: sc };
        if (!miss) strict.push(x); else if (T.length >= 3 && miss <= Math.floor(T.length / 3)) loose.push(x);
      });
      return { strict: strict, loose: loose };
    }
    /* Có dấu: trước hết tìm đúng dấu; ít hơn 3 kết quả mới tìm thêm kiểu bỏ dấu (gần đúng) */
    var hasDI = EX.some(Boolean), A = run(hasDI), near = false, list = A.strict;
    if (A.strict.length < 3 && hasDI) { var B = run(false); if (B.strict.length > A.strict.length) { list = B.strict; near = true; } }
    if (list.length < 3 && A.loose.length) { list = list.concat(A.loose); near = true; }
    list.sort(function (a, b) { return b.sc - a.sc; });
    return { list: list, near: near, T: T };
  }

  /* Tra cứu mã dao, chỉ, kim, kìm, thuật ngữ: dùng bộ tìm sẵn có của tab Tra cứu */
  function tcFind(q) { var C = window.TraCuu; return C && C.find ? C.find(q) : { n: 0, html: '', code: false }; }

  /* ---------- Tô sáng ---------- */
  function hl(s, T) {
    s = String(s || '').normalize('NFC');
    var f = fold(s), mark = new Array(s.length + 1).join('0').split('');
    T.forEach(function (t) {
      var i = f.indexOf(t);
      while (i >= 0) { if (!W(f[i - 1])) for (var k = i; k < i + t.length; k++) mark[k] = '1'; i = f.indexOf(t, i + 1); }
    });
    var o = '', on = false;
    for (var i = 0; i < s.length; i++) {
      var m = mark[i] === '1';
      if (m && !on) { o += '<mark>'; on = true; } else if (!m && on) { o += '</mark>'; on = false; }
      o += esc(s[i]);
    }
    return o + (on ? '</mark>' : '');
  }
  function lines(it) { return (it.body + '\n' + (it.more || '')).split('\n').filter(function (l) { var m = l.match(/^([^:]{1,28}):\s/); return l.trim() && !(m && DROP.test(m[1])); }); }
  function snippet(it, T) {
    var L = lines(it), best = null, bn = 0;
    L.forEach(function (l) {
      var f = fold(l), n = T.filter(function (t) { var i = f.indexOf(t); while (i >= 0) { if (!W(f[i - 1])) return true; i = f.indexOf(t, i + 1); } return false; }).length;
      if (n > bn) { bn = n; best = l; }
    });
    var l = best || L[0] || ''; l = l.normalize('NFC');
    if (l.length > 150) {
      var f = fold(l), p = -1; T.some(function (t) { p = f.indexOf(t); return p >= 0; });
      var st = Math.max(0, Math.min(p - 50, l.length - 150));
      l = (st > 0 ? '…' : '') + l.slice(st, st + 150) + (st + 150 < l.length ? '…' : '');
    }
    return hl(l, T);
  }
  function bodyHTML(it, T) {
    return it.body.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      var m = l.match(/^([^:]{1,28}):\s+(.+)$/);
      if (m && DROP.test(m[1])) return '';
      return m ? '<p><b>' + hl(m[1], T) + ':</b> ' + hl(m[2], T) + '</p>' : '<p>' + hl(l, T) + '</p>';
    }).join('');
  }

  /* ---------- Giao diện ---------- */
  function recent() { try { return JSON.parse(localStorage.getItem(RKEY)) || []; } catch (e) { return []; } }
  function remember(q) {
    q = q.trim(); if (q.length < 2) return;
    var r = recent().filter(function (x) { return fold(x) !== fold(q); }); r.unshift(q);
    try { localStorage.setItem(RKEY, JSON.stringify(r.slice(0, 6))); } catch (e) { /* hết bộ nhớ */ }
  }
  function sec(k) { return SEC.filter(function (s) { return s[0] === k; })[0]; }
  function itemHTML(x, T) {
    var it = x.it, s = sec(it.sec);
    return '<details class="tq-r" style="--c:' + s[2] + '"><summary><span class="tq-tag">' + esc(it.tag || s[1]) + '</span><b>' + hl(it.title, T) + '</b><span class="tq-sn">' + snippet(it, T) + '</span></summary>' +
      '<div class="tq-d">' + (it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy">' : '') + bodyHTML(it, T) +
      '<a class="tq-go" href="' + esc(it.href) + '">' + (it.play ? 'Nhập vai ngay' : 'Mở trong mục') + ' ›</a></div></details>';
  }
  function emptyHTML() {
    var r = recent();
    return (r.length ? '<p class="tq-h">Tìm gần đây</p><div class="tq-sug">' + r.map(function (q) { return '<button data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' : '') +
      '<p class="tq-h">Gợi ý</p><div class="tq-sug">' + (S.int ? SUGGEST_NB.concat(SUGGEST) : SUGGEST).map(function (q) { return '<button data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' +
      '<div class="tq-tip"><b>Tìm trong cả app:</b> bài Học, Tra cứu mã, Bán hàng' + (S.int ? ' và Nội bộ' : '') + '. Gõ không dấu cũng được. Chạm vào kết quả để đọc ngay, không cần chuyển trang.</div>' +
      (S.intNote ? '<p class="tq-note">' + esc(S.intNote) + '</p>' : '');
  }
  function draw() {
    var out = document.getElementById('tq-out'); if (!out) return;
    var q = S.q.trim();
    if (!q) { out.innerHTML = emptyHTML(); bindOut(); return; }
    if (!S.items) build();
    var res = search(q), T = res.T, tc = tcFind(q), cnt = { hoc: 0, tc: tc.n, bh: 0, nb: 0 };
    res.list.forEach(function (x) { cnt[x.it.sec]++; });
    var total = res.list.length + tc.n;
    var chips = '<div class="tq-chips"><button data-f="" class="' + (S.f ? '' : 'on') + '">Tất cả · ' + total + '</button>' +
      SEC.map(function (s) { return cnt[s[0]] ? '<button data-f="' + s[0] + '" class="' + (S.f === s[0] ? 'on' : '') + '" style="--c:' + s[2] + '">' + s[1] + ' · ' + cnt[s[0]] + '</button>' : ''; }).join('') + '</div>';
    if (!total) {
      out.innerHTML = '<div class="tq-none"><b>Không tìm thấy “' + esc(q) + '”.</b><span>Thử từ ngắn hơn, bỏ bớt chữ, hoặc gõ mã sản phẩm (MSL27, 1406, ZG055-14).</span></div>' + (S.intNote ? '<p class="tq-note">' + esc(S.intNote) + '</p>' : '');
      return;
    }
    var h = chips + (res.near ? '<p class="tq-note">Không có kết quả khớp đủ mọi chữ, đây là kết quả gần đúng.</p>' : '');
    var tcBlock = tc.n ? '<section class="tq-sec" style="--c:#0E9AA7"><h3>Tra cứu mã và thuật ngữ<em>' + tc.n + '</em></h3><div class="tq-tc">' + tc.html + '</div></section>' : '';
    if (S.f === 'tc') h += tcBlock;
    else if (S.f) {
      var L = res.list.filter(function (x) { return x.it.sec === S.f; }), n = S.more ? L.length : Math.min(L.length, 30);
      h += L.slice(0, n).map(function (x) { return itemHTML(x, T); }).join('') + (n < L.length ? '<button class="tq-more" data-more="1">Xem thêm ' + (L.length - n) + ' kết quả</button>' : '');
    } else {
      /* Tất cả: mỗi tab một khối, khối có kết quả khớp nhất lên trước; gõ mã sản phẩm thì Tra cứu lên đầu */
      var blocks = SEC.filter(function (s) { return s[0] !== 'tc' && cnt[s[0]]; }).map(function (s) {
        var L = res.list.filter(function (x) { return x.it.sec === s[0]; });
        return { sc: L[0].sc, html: '<section class="tq-sec" style="--c:' + s[2] + '"><h3>' + s[1] + '<em>' + L.length + '</em></h3>' + L.slice(0, 5).map(function (x) { return itemHTML(x, T); }).join('') +
          (L.length > 5 ? '<button class="tq-all" data-f="' + s[0] + '">Xem tất cả ' + L.length + ' kết quả ' + s[1] + ' ›</button>' : '') + '</section>' };
      });
      if (tc.n) blocks.push({ sc: tc.code ? 1e6 : 2, html: tcBlock });
      blocks.sort(function (a, b) { return b.sc - a.sc; });
      h += blocks.map(function (b) { return b.html; }).join('');
    }
    if (S.intNote) h += '<p class="tq-note">' + esc(S.intNote) + '</p>';
    var shown = res.list.some(function (x) { return x.it.int && (!S.f || S.f === x.it.sec); });
    if (shown && S.int) { var wm = esc(S.int.email + ' · ' + new Date().toLocaleDateString('vi-VN')); h += '<div class="bh-wm" aria-hidden="true">' + new Array(40).join('<span>' + wm + '</span>') + '</div>'; }
    out.innerHTML = h;
    bindOut();
  }
  function setQ(q, now) {
    S.q = q; S.f = ''; S.more = 0;
    var inp = document.getElementById('tq'); if (inp && inp.value !== q) inp.value = q;
    var x = document.querySelector('.tq-x'); if (x) x.hidden = !q;
    history.replaceState(null, '', '#/tim' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : ''));
    clearTimeout(S.timer);
    if (now) { draw(); remember(q); } else S.timer = setTimeout(function () { draw(); S.timer = setTimeout(function () { remember(S.q); }, 1500); }, 180);
  }
  function bindOut() {
    var out = document.getElementById('tq-out');
    out.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { setQ(b.getAttribute('data-q'), true); }; });
    out.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { S.f = b.getAttribute('data-f'); S.more = 0; draw(); window.scrollTo(0, 0); }; });
    out.querySelectorAll('[data-more]').forEach(function (b) { b.onclick = function () { S.more = 1; draw(); }; });
    out.querySelectorAll('.tq-go, .tq-tc a').forEach(function (a) { a.addEventListener('click', function () { remember(S.q); }); });
  }

  /* Nội dung nội bộ: tải theo quyền, chỉ một lần mỗi phiên (app.js đã giữ bộ nhớ đệm 10 phút) */
  function loadInt() {
    var A = window.ManiApp, me = A && A.auth && A.auth();
    if (!me) { S.int = null; S.intNote = 'Đăng nhập để tìm cả nội dung nội bộ.'; return; }
    if (S.int && S.int.email === me.email) return;
    A.internal().then(function (r) {
      if (r && r.ok) { S.int = r; S.intNote = ''; S.items = null; if (location.hash.indexOf('#/tim') === 0) draw(); }
      else { S.int = null; S.intNote = r && r.denied ? 'Phần nội bộ chỉ hiện khi quản lý cấp quyền.' : ''; if (location.hash.indexOf('#/tim') === 0 && r && r.denied) draw(); }
    }, function () { S.intNote = 'Không tải được phần nội bộ (cần có mạng). Vẫn tìm được Học, Tra cứu và Bán hàng.'; });
  }

  function route(h) {
    var m = String(h || '').match(/[?&]q=([^&]*)/), q = m ? decodeURIComponent(m[1]) : '';
    S.items = null; S.f = ''; S.more = 0; S.q = q;
    app.innerHTML = '<div class="pg-head"><button class="icon-btn" id="tq-back" aria-label="Quay lại">‹</button><h1 class="pg-title">Tìm nhanh</h1></div>' +
      '<div class="tq-box"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
      '<input id="tq" type="search" placeholder="Gõ từ khoá: phaco, MSL27, nghỉ phép…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Tìm trong app" value="' + esc(q) + '">' +
      '<button class="tq-x" aria-label="Xoá"' + (q ? '' : ' hidden') + '>×</button></div><div id="tq-out"></div>';
    window.scrollTo(0, 0);
    var inp = document.getElementById('tq');
    inp.addEventListener('input', function () { setQ(inp.value); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); setQ(inp.value, true); } });
    document.querySelector('.tq-x').onclick = function () { setQ('', true); inp.focus(); };
    document.getElementById('tq-back').onclick = function () { if (history.length > 1) history.back(); else location.hash = '#/'; };
    loadInt();
    draw();
    if (!q) setTimeout(function () { inp.focus(); }, 50);
  }
  window.Tim = { route: route, _fold: fold, _search: function (q) { if (!S.items) build(); return search(q); } };
})();
