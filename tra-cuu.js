/* Tab Tra cứu nhãn khoa: tra mã, line up dao, ca mổ, bảng mã chỉ, giải mã kim, thuật ngữ.
   Dữ liệu: data/lookup.js (sinh từ MMH Wiki bởi tools/build_data.py). */
(function () {
  'use strict';
  var D = window.MANI_LOOKUP;
  var app = document.getElementById('app');
  var KN = {}; D.knives.forEach(function (k) { KN[k.id] = k; });
  var CODE = {};   // mã dao → {k: nhóm, row}
  D.knives.forEach(function (k) { k.codes.forEach(function (r) { CODE[r[0].toUpperCase()] = { k: k, row: r }; }); });
  var SU = {}; D.sutures.forEach(function (r) { SU[r[0].toUpperCase()] = r; });
  var NEEDLE = {}; D.needles.forEach(function (n) { NEEDLE[n.k] = n; });
  var CURVE = {}; D.curves.forEach(function (c) { CURVE[c.k] = c; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function P(src) { return src || ''; }
  function norm(s) { return String(s).toUpperCase().replace(/[\s\-.·_/]/g, ''); }
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function num(s) { var m = String(s).replace(',', '.').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; }
  function render(h) {
    app.innerHTML = h; window.scrollTo(0, 0);
    if (h.indexOf('<model-viewer') >= 0 && !window.customElements.get('model-viewer') && !document.getElementById('mv-js')) {
      var sc = document.createElement('script'); sc.type = 'module'; sc.id = 'mv-js';
      sc.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js'; document.head.appendChild(sc);
    }
  }
  function back(href, title) { return '<div class="pg-head"><a class="icon-btn" href="' + href + '" aria-label="Quay lại">‹</a><h1 class="pg-title">' + esc(title) + '</h1></div>'; }
  var SEARCH_IC = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  /* ---------- Giải mã ---------- */
  function decodeNeedle(code) {
    var m = norm(code).match(/^(OV|Y5|[A-Z])([KIEGHBS])(\d{2,3})(\d{2})$/);
    if (!m) return null;
    var n = NEEDLE[m[1] === 'Y5' ? 'Y' : m[1]], c = CURVE[m[2]];
    var len = m[3].length === 3 ? (parseInt(m[3], 10) / 10) : parseInt(m[3], 10);
    return { tip: m[1], tipName: n ? n.vi + (m[1] === 'Y5' ? ' (bản đầu cắt nhỏ)' : '') : '?', curve: m[2],
      curveName: c ? c.frac + (c.deg ? ' · ' + c.deg + '°' : '') : '?', len: String(len).replace('.', ',') + ' mm',
      dia: '0,' + m[4] + ' mm', n: n };
  }
  function decodeForceps(code) {
    var m = norm(code).match(/^M(SQ|RD|IL)(\d\d)(A28)?$/);
    if (!m) return null;
    var t = D.forceps.tips[m[1]], l = D.forceps.lines[m[3] || ''];
    return { code: norm(code), tip: t ? t[0] : m[1], g: m[2] + 'G', line: l };
  }

  /* ---------- Tìm kiếm tổng ---------- */
  function search(q) {
    var out = { gauge: [], knife: [], suture: [], needle: null, forceps: null, hook: null, term: [], cases: [] };
    var Q = norm(q), f = fold(q).trim();
    if (!Q) return out;
    var size = /mm/i.test(q) || /^\d+[,.]\d+$/.test(q.trim()) ? num(q) : null;
    D.knives.forEach(function (k) {
      k.codes.forEach(function (r) {
        var hit = norm(r[0]).indexOf(Q) === 0 || fold(r[1]).indexOf(f) >= 0;
        if (size != null) hit = r.slice(2).some(function (v) { return num(v) === size; }) && k.colKeys[0] === 'E';
        if (hit) out.knife.push({ k: k, row: r });
      });
    });
    D.sutures.forEach(function (r) {
      if (norm(r[0]).indexOf(Q) === 0 || (Q.length >= 4 && norm(r[9]).indexOf(Q) >= 0)) out.suture.push(r);
    });
    out.needle = decodeNeedle(q);
    out.forceps = decodeForceps(q);
    var g = q.trim().match(/^(\d{2})\s*g$/i);
    out.gauge = g ? D.forceps.codes.map(decodeForceps).filter(function (x) { return x && x.g === g[1] + 'G'; }) : [];
    if (norm(D.hook.codes[0].code).indexOf(Q) === 0 || (f.length > 2 && fold('mo mo vung be trabeculotomy hook').indexOf(f) >= 0)) out.hook = D.hook;
    if (f.length >= 3) out.cases = D.cases.filter(function (c) { return fold(c.vi).indexOf(f) >= 0; });
    if (f.length >= 2) {
      D.terms.forEach(function (t) {
        if (fold(t.en).indexOf(f) >= 0 || fold(t.vi).indexOf(f) >= 0) out.term.push(t);
      });
    }
    out.knife = out.knife.slice(0, 12); out.suture = out.suture.slice(0, 12); out.term = out.term.slice(0, 8);
    return out;
  }
  function resultsHTML(q) {
    var r = search(q), h = '', any = false;
    if (r.needle) {
      any = true;
      h += '<div class="res-group"><h3>Giải mã mã kim</h3><a class="res-item" href="#/tra-cuu/kim?ma=' + encodeURIComponent(q) + '"><span class="code">' + esc(q.toUpperCase()) + '</span><span class="txt">' +
        esc(r.needle.tipName + ' · cong ' + r.needle.curveName) + '<small>Dài ' + r.needle.len + ' · đường kính ' + r.needle.dia + '</small></span></a></div>';
    }
    if (r.gauge.length) any = true, h += '<div class="res-group"><h3>Kìm vi phẫu ' + esc(r.gauge[0].g) + '</h3>' + r.gauge.map(forcepsItem).join('') + '</div>';
    if (r.forceps) {
      any = true;
      h += '<div class="res-group"><h3>Kìm vi phẫu</h3>' + forcepsItem(r.forceps) + '</div>';
    }
    if (r.hook) {
      any = true;
      var hc = r.hook.codes[0];
      h += '<div class="res-group"><h3>Móc mở vùng bè</h3><a class="res-item" href="#/tra-cuu/vi-phau"><span class="code">' + esc(hc.code) + '</span><span class="txt">' + esc(r.hook.name) + '<small>Thân móc ' + esc(hc.hook) + ' · tổng ' + esc(hc.total) + ' · ' + esc(hc.pack) + '</small></span></a></div>';
    }
    if (r.cases.length) {
      any = true;
      h += '<div class="res-group"><h3>Ca mổ</h3>' + r.cases.map(function (c) { return '<a class="res-item" href="#/tra-cuu/ca-mo/' + c.id + '"><span class="txt"><b>' + esc(c.vi) + '</b><small>Dao cho từng bước, chỉ khâu gợi ý</small></span></a>'; }).join('') + '</div>';
    }
    if (r.knife.length) {
      any = true;
      h += '<div class="res-group"><h3>Dao nhãn khoa</h3>' + r.knife.map(function (x) {
        return '<a class="res-item" href="#/tra-cuu/dao/' + x.k.id + '?ma=' + encodeURIComponent(x.row[0]) + '"><i class="dot" style="background:' + x.k.color + '"></i><span class="code">' + esc(x.row[0]) + '</span><span class="txt">' + esc(x.row[1]) +
          '<small>' + esc(x.k.vi) + ' · ' + esc(x.k.app) + '</small></span></a>';
      }).join('') + '</div>';
    }
    if (r.suture.length) {
      any = true;
      h += '<div class="res-group"><h3>Chỉ khâu nhãn khoa</h3>' + r.suture.map(sutureItem).join('') + '</div>';
    }
    if (r.term.length) {
      any = true;
      h += '<div class="res-group"><h3>Thuật ngữ</h3>' + r.term.map(termHTML).join('') + '</div>';
    }
    return any ? h : '<div class="empty-s">Không tìm thấy. Thử mã dao (MSL27), mã chỉ (1406), mã kim (ZG055-14), kìm (MRD25A28) hoặc thuật ngữ.</div>';
  }
  function sutureItem(r) {
    return '<a class="res-item" href="#/tra-cuu/ma/' + encodeURIComponent(r[0]) + '"><span class="code">' + esc(r[0]) + '</span><span class="txt">' + esc(r[1] + ' ' + r[2] + ' ' + r[3] + (r[4] ? ', 1 đầu kim' : '')) +
      '<small>' + esc(r[5] + ' ' + r[6] + ' · ' + r[10]) + '</small></span></a>';
  }
  function forcepsItem(x) {
    return '<a class="res-item" href="#/tra-cuu/vi-phau"><span class="code">' + esc(x.code) + '</span><span class="txt">Kìm vi phẫu đầu ' + esc(x.tip.toLowerCase().replace('ilm', 'ILM')) + ' · ' + x.g +
      '<small>' + esc(x.line ? x.line.vi + ', thân kìm ' + x.line.shaft + ', ' + x.line.eye : '') + '</small></span></a>';
  }
  function termHTML(t) { return '<div class="term"><b>' + esc(t.vi) + '</b> <i>' + esc(t.en) + '</i>' + (t.d ? '<small>' + esc(t.d) + '</small>' : '') + '</div>'; }

  /* ---------- Trang chủ Tra cứu ---------- */
  function home() {
    var tiles = [
      ['#/tra-cuu/dao', 'Line up dao', '9 nhóm, 114 mã, thông số, mô hình 3D', '#2F78B7', P('img/dao/family.webp'), '114 mã'],
      ['#/tra-cuu/ca-mo', 'Sản phẩm theo ca mổ', 'Mỗi bước mổ dùng dao nào, khâu chỉ nào', '#D2556B', P('img/dao/fan.webp'), '14 ca mổ'],
      ['#/tra-cuu/chi', 'Bảng mã chỉ', 'Lọc theo cỡ, loại chỉ, kiểu kim, ứng dụng', '#23956A', P('img/chi/hero.webp'), '187 mã'],
      ['#/tra-cuu/kim', 'Giải mã kim', 'Đọc mã kim: đầu kim, độ cong, dài, đường kính', '#6A55CF', P('img/chi/needle-structure.webp'), '8 kiểu kim'],
      ['#/tra-cuu/vi-phau', 'Kìm vi phẫu & móc', 'Giải mã kìm 25G / 27G, móc MTH-S', '#D9822B', P('img/nhan-khoa/forceps-product.webp'), '11 mã'],
      ['#/tra-cuu/cong-nghe', 'Công nghệ MANI', 'Mặt vát, cạnh cắt, chống chói, thép bó sợi, lỗ kim laser', '#1C8C9E', P('img/dao/bevel.webp'), (D.tech.dao.length + D.tech.chi.length) + ' công nghệ'],
      ['#/tra-cuu/loai-chi', '6 loại chỉ', 'So sánh nhanh, dùng khi nào, trong phẫu thuật nào', '#3B8F5A', P('img/chi/p-nylon.webp'), '6 loại'],
      ['#/tra-cuu/thuat-ngu', 'Thuật ngữ', 'Anh ⇄ Việt: giải phẫu, bệnh lý, phẫu thuật, dụng cụ', '#55687A', null, D.terms.length + ' từ']
    ];
    render('<section class="lk-hero"><h1>Tra cứu nhãn khoa</h1><p>Gõ mã hoặc tên để tra nhanh khi đang gặp bác sĩ.</p>' +
      '<div class="lk-search">' + SEARCH_IC + '<input id="q" type="search" placeholder="MSL27, 2,75 mm, 1406, ZG055-14, giác mạc…" autocomplete="off" aria-label="Tìm mã hoặc thuật ngữ"></div>' +
      '<div class="lk-try">Thử: ' + ['MSL27', '2,75 mm', '1406', 'ZG055-14', 'MRD25A28', 'MTH-S', 'glôcôm'].map(function (x) { return '<button data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div></section>' +
      '<div id="res"></div>' +
      '<div class="tiles" id="tiles">' + tiles.map(function (t) {
        return '<a class="tile" href="' + t[0] + '" style="--c:' + t[3] + '"><span class="t-img">' + (t[4] ? '<img src="' + t[4] + '" alt="" loading="lazy">' : '<b style="color:#fff;font-size:22px">A ⇄ V</b>') + '</span><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small><em>' + esc(t[5]) + '</em></a>';
      }).join('') + '</div>');
    var q = document.getElementById('q'), res = document.getElementById('res'), tl = document.getElementById('tiles');
    function run() { var v = q.value.trim(); res.innerHTML = v ? resultsHTML(v) : ''; tl.hidden = !!v; }
    q.addEventListener('input', run);
    app.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { q.value = b.getAttribute('data-q'); run(); }); });
  }

  /* ---------- Dao ---------- */
  function knifeList() {
    render(back('#/tra-cuu', 'Line up dao nhãn khoa') + '<p class="lead">9 nhóm dao, mỗi nhóm một hình dạng lưỡi và một màu cán.</p>' +
      D.knives.map(function (k) {
        return '<a class="fam-card" href="#/tra-cuu/dao/' + k.id + '" style="--c:' + k.color + '"><img src="' + P(k.img) + '" alt="" loading="lazy"><span class="ft"><b>' + esc(k.pre) + ' · ' + esc(k.vi) + '</b><span>' + esc(k.app) + '</span>' +
          '<i>Cán ' + esc(k.colorName.toLowerCase()) + ' · ' + k.codes.length + ' mã' + (k.range ? ' · ' + esc(k.range.k.toLowerCase()) + ' ' + String(k.range.lo).replace('.', ',') + '–' + String(k.range.hi).replace('.', ',') + ' ' + esc(k.range.unit) : '') + '</i></span></a>';
      }).join(''));
  }
  function knifeDetail(id, hl) {
    var k = KN[id]; if (!k) return knifeList();
    var notes = k.notes.filter(function (n) { return !/thư viện|catalogue VN|in nhầm/i.test(n); });
    var cases = D.cases.filter(function (c) { return c.steps.some(function (s) { return s.famIds.indexOf(id) >= 0; }); });
    var h = back('#/tra-cuu/dao', k.pre + ' · ' + k.vi) +
      '<section class="dt-hero" style="--c:' + k.color + '"><div class="bar"></div><div class="pic"><img src="' + P(k.img) + '" alt=""></div><div class="info"><h1>' + esc(k.vi) + '</h1><span class="en">' + esc(k.en) + '</span>' +
      '<p>' + esc(k.lede) + '</p><div class="pills"><span class="pill c">Cán ' + esc(k.colorName.toLowerCase()) + '</span><span class="pill">' + esc(k.app) + '</span><span class="pill">' + k.codes.length + ' mã</span></div></div></section>';
    if (id === 'msl') {
      h += '<h2 class="sec">Mô hình 3D · MSL27</h2><div class="m3d"><model-viewer src="models/msl27.glb" camera-controls auto-rotate touch-action="pan-y" shadow-intensity="0.6" alt="Mô hình 3D dao rạch MSL27"></model-viewer><p>Kéo để xoay, chụm hai ngón để phóng to.</p></div>';
    }
    if (k.specs.length) h += '<h2 class="sec">Thông số kỹ thuật</h2><div class="kv">' + k.specs.map(function (s) { return '<div><span>' + esc(s.k) + '</span><b>' + esc(s.v) + '</b></div>'; }).join('') + '</div>';
    if (k.variants.length) h += '<h2 class="sec">Biến thể</h2>' + k.variants.map(function (v) { return '<div class="var"><b>' + esc(k.pre + '-' + v.k) + ' · ' + esc(v.vi) + '</b>' + (v.range ? ' <span class="muted">(' + esc(v.range) + ')</span>' : '') + '<br>' + esc(v.text) + '</div>'; }).join('');
    if (k.imgs.length) h += '<div class="gallery">' + k.imgs.map(function (g) { return '<figure><img src="' + P(g.src) + '" alt="" loading="lazy"><figcaption>' + esc(g.cap) + '</figcaption></figure>'; }).join('') + '</div>';
    if (cases.length) h += '<h2 class="sec">Dùng trong ca mổ</h2>' + cases.map(function (c) { return '<a class="kchip" href="#/tra-cuu/ca-mo/' + c.id + '">' + esc(c.vi) + '</a>'; }).join('');
    h += '<h2 class="sec">Bảng mã (' + k.codes.length + ')</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Tên</th>' + k.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      k.codes.map(function (r) { return '<tr' + (hl && norm(hl) === norm(r[0]) ? ' class="hl" id="hl"' : '') + '><td class="code">' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td>' + r.slice(2).map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>';
    if (notes.length) h += '<h2 class="sec">Lưu ý</h2><div class="kv">' + notes.map(function (n) { return '<div style="grid-template-columns:1fr">' + esc(n) + '</div>'; }).join('') + '</div>';
    render(h);
    var el = document.getElementById('hl'); if (el) el.scrollIntoView({ block: 'center' });
  }

  /* ---------- Ca mổ ---------- */
  function caseList() {
    render(back('#/tra-cuu', 'Sản phẩm theo ca mổ') + '<p class="lead">Chọn ca mổ để xem dao cho từng bước và chỉ khâu gợi ý.</p><div class="case-list">' +
      D.cases.map(function (c) {
        var im = c.img || (c.sutures[0] && c.sutures[0].photo);
        return '<a href="#/tra-cuu/ca-mo/' + c.id + '">' + (im ? '<img src="' + P(im) + '" alt="" loading="lazy">' : '<img alt="">') + '<span><b>' + esc(c.vi) + '</b><small>' +
          (c.steps.length ? c.steps.length + ' bước dùng dao' : '') + (c.steps.length && c.sutures.length ? ' · ' : '') + (c.sutures.length ? 'chỉ khâu gợi ý' : '') + '</small></span></a>';
      }).join('') + '</div>');
  }
  function caseDetail(id) {
    var c = D.cases.filter(function (x) { return x.id === id; })[0]; if (!c) return caseList();
    var h = back('#/tra-cuu/ca-mo', c.vi);
    if (c.steps.length) {
      h += '<h2 class="sec">Dao cho từng bước</h2><ol class="tl">' + c.steps.map(function (s) {
        return '<li><b>' + esc(s.t) + '</b>' + s.famIds.map(function (fid, i) { var k = KN[fid]; return k ? '<a class="kchip" href="#/tra-cuu/dao/' + fid + '"><i style="background:' + k.color + '"></i>' + esc(s.fam[i]) + ' · ' + esc(k.vi) + '</a>' : ''; }).join('') +
          (s.codes ? '<div class="why"><b style="display:inline;font-size:13px">Mã: </b>' + esc(s.codes) + '</div>' : '') + (s.why ? '<div class="why">' + esc(s.why) + '</div>' : '') + '</li>';
      }).join('') + '</ol>';
    }
    c.sutures.forEach(function (su) {
      h += '<h2 class="sec">Chỉ khâu gợi ý</h2><div class="su-box">' + (su.photo ? '<img src="' + P(su.photo) + '" alt="">' : '') +
        '<p style="line-height:1.55">' + esc(su.lede) + '</p><ul>' + su.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
        su.codes.map(function (x) { return '<a class="kchip s" href="#/tra-cuu/ma/' + encodeURIComponent(x[0]) + '">' + esc(x[0]) + ' · ' + esc(x[1]) + '</a>'; }).join('') + '</div>';
      if (su.imgs.length) h += '<div class="gallery" style="margin-top:8px">' + su.imgs.map(function (g) { return '<figure><img src="' + P(g.src) + '" alt="" loading="lazy"><figcaption>' + esc(g.cap) + '</figcaption></figure>'; }).join('') + '</div>';
    });
    render(h);
  }

  /* ---------- Bảng mã chỉ ---------- */
  var F = { usp: '', mat: '', tip: '', app: '', q: '' };
  function sutureTable() {
    var usps = uniq(D.sutures.map(function (r) { return r[1]; })), tips = uniq(D.sutures.map(function (r) { return r[5]; })), apps = uniq(D.sutures.map(function (r) { return r[10]; })).sort();
    render(back('#/tra-cuu', 'Bảng mã chỉ nhãn khoa') + '<div class="filters">' +
      '<div class="fchips" data-f="usp"><button data-v="" class="' + (F.usp ? '' : 'on') + '">Mọi cỡ</button>' + usps.map(function (u) { return '<button data-v="' + esc(u) + '" class="' + (F.usp === u ? 'on' : '') + '">' + esc(u) + '</button>'; }).join('') + '</div>' +
      '<div class="fchips" data-f="mat"><button data-v="" class="' + (F.mat ? '' : 'on') + '">Mọi loại chỉ</button>' + D.materials.map(function (m) { return '<button data-v="' + m.id + '" class="' + (F.mat === m.id ? 'on' : '') + '">' + esc(m.vi.replace(/^Chỉ /, '')) + '</button>'; }).join('') + '</div>' +
      '<div class="frow"><select id="f-tip" aria-label="Kiểu đầu kim"><option value="">Mọi kiểu đầu kim</option>' + tips.map(function (t) { return '<option' + (F.tip === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<select id="f-app" aria-label="Ứng dụng chính"><option value="">Mọi ứng dụng</option>' + apps.map(function (t) { return '<option' + (F.app === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' +
      '<div class="frow"><input id="f-q" type="search" placeholder="Mã, mã kim, ứng dụng…" value="' + esc(F.q) + '"></div></div>' +
      '<div class="count-s" id="cnt"></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Chỉ</th><th>Kim</th><th>Ứng dụng</th></tr></thead><tbody id="tb"></tbody></table></div>');
    function draw() {
      var fq = fold(F.q);
      var rows = D.sutures.filter(function (r) {
        return (!F.usp || r[1] === F.usp) && (!F.mat || r[11] === F.mat) && (!F.tip || r[5] === F.tip) && (!F.app || r[10] === F.app) && (!fq || fold(r.join(' ')).indexOf(fq) >= 0);
      });
      document.getElementById('cnt').textContent = rows.length + ' / ' + D.sutures.length + ' mã';
      document.getElementById('tb').innerHTML = rows.map(function (r) {
        return '<tr data-code="' + esc(r[0]) + '"><td class="code">' + esc(r[0]) + '</td><td>' + esc(r[1] + ' ' + r[2]) + '<br><small class="muted">' + esc(r[3] + (r[4] ? ', 1 đầu kim' : '')) + '</small></td><td>' + esc(r[5]) + '<br><small class="muted">' + esc(r[9]) + '</small></td><td>' + esc(r[10]) + '</td></tr>';
      }).join('');
      app.querySelectorAll('tr[data-code]').forEach(function (tr) { tr.addEventListener('click', function () { codeSheet(tr.getAttribute('data-code')); }); });
    }
    app.querySelectorAll('.fchips').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        F[g.getAttribute('data-f')] = b.getAttribute('data-v');
        g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        draw();
      });
    });
    document.getElementById('f-tip').addEventListener('change', function (e) { F.tip = e.target.value; draw(); });
    document.getElementById('f-app').addEventListener('change', function (e) { F.app = e.target.value; draw(); });
    document.getElementById('f-q').addEventListener('input', function (e) { F.q = e.target.value; draw(); });
    draw();
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  function sutureDetailHTML(code) {
    var r = SU[norm(code)] || SU[String(code).toUpperCase()]; if (!r) return '<p>Không có mã ' + esc(code) + '.</p>';
    var parts = r[9].split('+').map(function (s) { return s.trim(); });
    var dec = parts.map(function (p) { var d = decodeNeedle(p); return d ? '<div class="var"><b>' + esc(p) + '</b>: ' + esc(d.tipName) + ', cong ' + esc(d.curveName) + ', dài ' + d.len + ', đường kính ' + d.dia + '</div>' : ''; }).join('');
    var cases = D.cases.filter(function (c) { return c.sutures.some(function (s) { return s.codes.some(function (x) { return norm(x[0]) === norm(r[0]); }); }); });
    return '<h2>' + esc(r[0]) + '</h2><p class="muted" style="margin:0 0 10px">' + esc(r[1] + ' ' + r[2] + ' · ' + r[10]) + '</p><div class="kv">' +
      [['Cỡ chỉ (USP)', r[1]], ['Loại chỉ', r[2]], ['Chiều dài chỉ', r[3] + (r[4] ? ', 1 đầu kim' : '')], ['Kiểu đầu kim', r[5]], ['Chiều dài kim', r[6]], ['Độ cong', r[7]], ['Đường kính kim', r[8]], ['Mã kim', r[9]], ['Ứng dụng chính', r[10]]]
        .map(function (x) { return '<div><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      (dec ? '<h2 class="sec">Giải mã kim</h2>' + dec : '') +
      (cases.length ? '<h2 class="sec">Gợi ý trong ca mổ</h2>' + cases.map(function (c) { return '<a class="kchip" href="#/tra-cuu/ca-mo/' + c.id + '">' + esc(c.vi) + '</a>'; }).join('') : '');
  }
  function codeSheet(code) {
    var s = document.createElement('div');
    s.className = 'sheet';
    s.innerHTML = '<div class="sheet-box" role="dialog" aria-modal="true">' + sutureDetailHTML(code) + '<div style="margin-top:14px"><button class="btn" data-close>Đóng</button></div></div>';
    document.body.appendChild(s);
    s.addEventListener('click', function (e) { if (e.target === s || e.target.hasAttribute('data-close') || e.target.closest('a')) s.remove(); });
  }

  /* ---------- Giải mã kim ---------- */
  function needlePage(code) {
    code = code || 'ZG055-14';
    render(back('#/tra-cuu', 'Giải mã mã kim') + '<p class="lead">Mã kim gồm kiểu đầu kim, độ cong, chiều dài và đường kính. Ví dụ ZG055-14.</p>' +
      '<input class="dec-in" id="nd" value="' + esc(code) + '" autocomplete="off" spellcheck="false" aria-label="Mã kim"><div id="dec"></div>' +
      '<h2 class="sec">8 kiểu đầu kim</h2><div class="ntypes">' + D.needles.map(function (n) {
        return '<div>' + (n.img ? '<img src="' + P(n.img) + '" alt="" loading="lazy">' : '') + '<b>' + esc(n.k) + ' · ' + esc(n.vi) + '</b><span class="muted">' + esc(n.tissue) + '</span></div>';
      }).join('') + '</div>' +
      '<h2 class="sec">7 độ cong</h2><div class="kv">' + D.curves.map(function (c) { return '<div><span>' + esc(c.k) + ' · ' + esc(c.frac) + (c.deg ? ' (' + c.deg + '°)' : '') + '</span><b>' + esc(c.use) + '</b></div>'; }).join('') + '</div>');
    var inp = document.getElementById('nd');
    function draw() {
      var d = decodeNeedle(inp.value), el = document.getElementById('dec');
      el.innerHTML = d ? '<div class="dec"><div><span>Đầu kim</span><b>' + esc(d.tip) + '</b><small>' + esc(d.tipName) + '</small></div><div><span>Độ cong</span><b>' + esc(d.curve) + '</b><small>' + esc(d.curveName) + '</small></div>' +
        '<div><span>Chiều dài</span><b>' + esc(d.len.replace(' mm', '')) + '</b><small>mm</small></div><div><span>Đường kính</span><b>' + esc(d.dia.replace(' mm', '')) + '</b><small>mm</small></div></div>' +
        (d.n ? '<div class="var" style="margin-top:10px"><b>' + esc(d.n.vi) + ' (' + esc(d.n.en) + ')</b>: ' + esc(d.n.desc) + '</div>' : '') :
        '<div class="empty-s">Gõ mã kim dạng ZG055-14, VS16-14, OVE065-12…</div>';
    }
    inp.addEventListener('input', draw); draw();
  }

  /* ---------- Vi phẫu ---------- */
  function uspHTML(list) {
    return list.map(function (u) { return '<div class="usp">' + (u.img ? '<img src="' + P(u.img) + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(u.t) + '</b><p>' + esc(u.d) + '</p></div></div>'; }).join('');
  }
  function microPage() {
    var M = D.micro, codes = D.forceps.codes.map(decodeForceps).filter(Boolean), hc = D.hook.codes[0];
    var lines = Object.keys(D.forceps.lines).map(function (k) { return D.forceps.lines[k]; });
    render(back('#/tra-cuu', 'Kìm vi phẫu & móc mở vùng bè') +
      '<div class="dt-hero" style="--c:#D9822B"><div class="bar"></div><div class="pic"><img src="img/nhan-khoa/forceps-product.webp" alt=""></div><div class="info"><h1>' + esc(D.forceps.name) + '</h1><span class="en">Micro Forceps · 25G · 27G</span>' +
      '<p>' + esc(M.forcepsApp) + '</p></div></div>' +
      '<h2 class="sec">Hai dòng tay cầm</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dòng</th><th>Thân kìm</th><th>Phù hợp cho</th><th>Phần lộ ra</th></tr></thead><tbody>' +
      lines.map(function (l) { return '<tr><td class="code">' + esc(l.short) + '</td><td>' + esc(l.shaft) + '</td><td>' + esc(l.eye) + '</td><td>' + esc(l.min) + ' đến ' + esc(l.max) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="gallery" style="margin-top:8px">' + M.lineImgs.filter(function (g) { return g.src; }).map(function (g) { return '<figure><img src="' + P(g.src) + '" alt="" loading="lazy"><figcaption>' + esc(g.cap) + '</figcaption></figure>'; }).join('') + '</div>' +
      '<h2 class="sec">Điểm nổi bật</h2>' + uspHTML(M.forcepsUsp) +
      '<h2 class="sec">Mã kìm (' + codes.length + ')</h2><p class="lead">M + dạng đầu kìm (SQ vuông, RD tròn, IL ILM) + gauge (25, 27) + A28 (Wide Grip 28 mm); không hậu tố là Slim Grip 33 mm. Quy cách ' + esc(D.forceps.pack) + '.</p>' + codes.map(forcepsItem).join('') +
      '<div class="dt-hero" style="--c:#7A5A2B;margin-top:22px"><div class="bar"></div>' + (M.hookImg ? '<div class="pic"><img src="' + P(M.hookImg) + '" alt=""></div>' : '') + '<div class="info"><h1>' + esc(D.hook.name) + '</h1><span class="en">' + esc(D.hook.en) + '</span><p>' + esc(M.hookApp) + '</p></div></div>' +
      '<h2 class="sec">Điểm nổi bật</h2>' + uspHTML(M.hookUsp) +
      '<h2 class="sec">Mã đặt hàng</h2><a class="res-item" href="#/tra-cuu/vi-phau"><span class="code">' + esc(hc.code) + '</span><span class="txt">' + esc(D.hook.name) + '<small>Thân móc ' + esc(hc.hook) + ' · tổng ' + esc(hc.total) + ' · ' + esc(hc.pack) + '</small></span></a>');
  }

  /* ---------- Công nghệ ---------- */
  function techPage() {
    function card(t) {
      return '<div class="usp">' + (t.imgs.length ? '<div class="usp-imgs">' + t.imgs.map(function (i) { return '<img src="' + P(i) + '" alt="" loading="lazy">'; }).join('') + '</div>' : '') +
        '<div>' + (t.kicker ? '<small class="kick">' + esc(t.kicker) + '</small>' : '') + '<b>' + esc(t.vi) + '</b> <span class="muted">' + esc(t.en) + '</span><p>' + esc(t.text) + '</p>' +
        (t.pat && t.pat.length ? '<p class="pat">Bằng sáng chế: ' + esc(t.pat.join(' · ')) + '</p>' : '') + '</div></div>';
    }
    render(back('#/tra-cuu', 'Công nghệ MANI') + '<h2 class="sec">Dao nhãn khoa</h2>' + D.tech.dao.map(card).join('') +
      '<h2 class="sec">Kim, chỉ khâu</h2>' + D.tech.chi.map(card).join(''));
  }

  /* ---------- 6 loại chỉ ---------- */
  function materialsPage() {
    var rows = [['Tự tiêu', function (m) { return m.abs ? 'Có' : 'Không'; }], ['Cấu trúc', 'struct'], ['Màu chỉ', 'color'], ['Thủy phân', 'hydro'], ['Phản ứng mô', 'react'], ['Thao tác', 'handling'], ['Màu nhãn hộp', 'label']];
    var h = back('#/tra-cuu', '6 loại chỉ') + '<h2 class="sec">So sánh nhanh</h2><p class="lead">Vuốt ngang để xem đủ 6 loại.</p><div class="tbl-wrap"><table class="tbl mat-tbl"><thead><tr><th></th>' +
      D.materials.map(function (m) { return '<th>' + esc(m.vi.replace(/^Chỉ /, '')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td class="code">' + esc(r[0]) + '</td>' + D.materials.map(function (m) { return '<td>' + esc(typeof r[1] === 'function' ? r[1](m) : m[r[1]]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    D.materials.forEach(function (m) {
      h += '<div class="mat" style="--c:' + (m.labelHex || '#888') + '"><div class="mat-head">' + (m.img ? '<img src="' + P(m.img) + '" alt="" loading="lazy">' : '') +
        '<div><b>' + esc(m.vi) + '</b> <span class="muted">' + esc(m.en) + '</span><p>' + esc(m.lede) + '</p></div></div>' +
        (m.uses.length ? '<small class="kick">Trong phẫu thuật</small><ul>' + m.uses.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' : '') +
        '<a class="kchip s" href="#/tra-cuu/chi?chi=' + m.id + '">Xem mã chỉ ' + esc(m.vi.replace(/^Chỉ /, '')) + '</a></div>';
    });
    render(h);
  }

  /* ---------- Thuật ngữ ---------- */
  function termsPage() {
    render(back('#/tra-cuu', 'Thuật ngữ nhãn khoa') + '<div class="frow" style="margin-bottom:10px"><input id="tq" type="search" placeholder="Gõ tiếng Việt hoặc tiếng Anh…" aria-label="Tìm thuật ngữ"></div><div class="count-s" id="tc"></div><div id="tl"></div>');
    var q = document.getElementById('tq');
    function draw() {
      var f = fold(q.value.trim());
      var list = D.terms.filter(function (t) { return !f || fold(t.en).indexOf(f) >= 0 || fold(t.vi).indexOf(f) >= 0; });
      document.getElementById('tc').textContent = list.length + ' thuật ngữ';
      document.getElementById('tl').innerHTML = list.slice(0, 80).map(termHTML).join('') + (list.length > 80 ? '<div class="empty-s">Gõ thêm để thu hẹp kết quả.</div>' : '');
    }
    q.addEventListener('input', draw); draw();
  }

  /* ---------- Điều hướng ---------- */
  function route(h) {
    var qs = {};
    var parts = h.split('?'); (parts[1] || '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) qs[p[0]] = decodeURIComponent(p[1] || ''); });
    var path = parts[0].split('/');
    if (path[0] === 'dao' && path[1]) return knifeDetail(path[1], qs.ma);
    if (path[0] === 'dao') return knifeList();
    if (path[0] === 'ca-mo' && path[1]) return caseDetail(path[1]);
    if (path[0] === 'ca-mo') return caseList();
    if (path[0] === 'chi') { if (qs.chi) { F.mat = qs.chi; } return sutureTable(); }
    if (path[0] === 'cong-nghe') return techPage();
    if (path[0] === 'loai-chi') return materialsPage();
    if (path[0] === 'ma' && path[1]) { render(back('#/tra-cuu/chi', 'Mã chỉ') + '<div class="su-box">' + sutureDetailHTML(decodeURIComponent(path[1])) + '</div>'); return; }
    if (path[0] === 'kim') return needlePage(qs.ma);
    if (path[0] === 'vi-phau') return microPage();
    if (path[0] === 'thuat-ngu') return termsPage();
    home();
  }
  /* Cho ô tìm nhanh: số kết quả và khối kết quả của bộ tìm Tra cứu */
  function find(q) {
    var r = search(q), n = r.knife.length + r.suture.length + r.term.length + r.cases.length + r.gauge.length + (r.needle ? 1 : 0) + (r.forceps ? 1 : 0) + (r.hook ? 1 : 0);
    return { n: n, code: !!(r.knife.length || r.suture.length || r.needle || r.forceps || r.gauge.length), html: n ? resultsHTML(q) : '' };
  }
  window.TraCuu = { route: route, find: find };
})();
