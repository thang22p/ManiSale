/* Bài "Làm chủ chỉ khâu": 6 bước học có hình, trò chơi chọn mã, bảng tra, bài kiểm tra.
   Thông số mã lấy từ Catalogue chỉ phẫu thuật nhãn khoa MANI (08/2025), cùng nguồn với tab Tra cứu. */
(function () {
  var app = document.getElementById('app');
  var KEY = 'ck1';
  var st = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  if (!st.done) st.done = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function render(h) { app.innerHTML = h; window.scrollTo(0, 0); }
  function head(href, title) { return '<div class="pg-head"><a class="icon-btn" href="' + href + '" aria-label="Quay lại">‹</a><h1 class="pg-title">' + esc(title) + '</h1></div>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var SRC = 'Catalogue chỉ phẫu thuật nhãn khoa MANI, 08/2025';

  /* ---------- Dữ liệu ---------- */
  var MAT = [
    { id: 'nylon', n: 'Nylon', like: 'Dây cước câu cá', img: 'img/chi/macro-nylon.webp', fiber: 'Một sợi, trơn', tieu: false, size: '11-0 đến 5-0', job: 'Khâu giác mạc, củng mạc cần kín', why: 'Màu đen, dễ thấy khi cắt chỉ', codes: '1404 · 1406 · 2002', color: '#2B2B2B' },
    { id: 'silk', n: 'Lụa', like: 'Dây giày bện', img: 'img/chi/macro-silk.webp', fiber: 'Nhiều sợi bện', tieu: false, size: '8-0 đến 4-0', job: 'Mũi khâu kiểm soát, giữ cơ trực', why: 'Mềm, không giãn khi kéo', codes: '3801 · 2801', color: '#555' },
    { id: 'vsilk', n: 'Lụa nguyên bản', like: 'Sợi tơ xoắn', img: 'img/chi/macro-vsilk.webp', fiber: 'Sợi xoắn', tieu: false, size: '9-0 và 8-0', job: 'Khâu kết mạc, mảnh ghép mộng thịt', why: 'Đầu chỉ ít gây cộm', codes: '2024 · 1413', color: '#2F78B7' },
    { id: 'pp', n: 'Polypropylene', like: 'Cước rất bền', img: 'img/chi/macro-pp.webp', fiber: 'Một sợi, trơn', tieu: false, size: '10-0 đến 6-0', job: 'Treo IOL, khâu mống mắt', why: 'Nằm trong mắt lâu dài vẫn bền', codes: '1455P · 2451L · 1470', color: '#1E88C8' },
    { id: 'pes', n: 'Polyester', like: 'Dây dù', img: 'img/chi/macro-pes.webp', fiber: 'Nhiều sợi bện', tieu: false, size: '5-0 và 4-0', job: 'Cố định đai độn củng mạc', why: 'Chắc, nút khó lỏng', codes: '3370', color: '#9AA4AE' },
    { id: 'pga', n: 'PGA', like: 'Chỉ tự tan', img: 'img/chi/macro-pga.webp', fiber: 'Nhiều sợi bện', tieu: true, size: '8-0 đến 5-0', job: 'Khâu cơ vận nhãn (mổ lác), kết mạc', why: 'Tự tiêu, không phải cắt chỉ', codes: '2890 · 3391 · 2090', color: '#7B4FBF' }
  ];
  var SIZES = [['4-0', 0.15, 'Mũi khâu kiểm soát'], ['5-0', 0.10, 'Đai độn, cơ vận nhãn'], ['6-0', 0.07, 'Da mi, cơ vận nhãn'], ['7-0', 0.05, 'Da mi, vòng Flieringa'], ['8-0', 0.04, 'Kết mạc, cổng củng mạc'], ['9-0', 0.03, 'Kết mạc, treo IOL'], ['10-0', 0.02, 'Giác mạc, vạt củng mạc, treo IOL'], ['11-0', 0.01, 'Giác mạc']];
  var TIPS = [
    { k: 'Z', n: 'Kim hình thang', like: 'Lưỡi thìa dẹt', how: 'Lướt phẳng giữa các lớp mô, không đâm thủng xuống dưới', use: 'Giác mạc, củng mạc, kết mạc', note: 'Phổ biến nhất: 79/187 mã', cut: true },
    { k: 'T', n: 'Kim tròn', like: 'Cái dùi', how: 'Chỉ tách mô, không cắt, nên lỗ kim tự khép', use: 'Kết mạc, mô mềm', note: 'Ít rò thủy dịch', cut: false },
    { k: 'OV', n: 'Kim tròn thân chữ nhật', like: 'Cái dùi có cán dẹt', how: 'Đầu tròn như kim T, thân dẹt nên chắc tay, không xoay trong kìm', use: 'Kết mạc trong mổ glôcôm', note: 'Chịu uốn gấp 1,6 lần kim tròn thường', cut: false },
    { k: 'X', n: 'Kim lục giác', like: 'Cái xẻng', how: 'Cạnh cắt ở giữa thân, đi đều trong mô dày', use: 'Củng mạc, cơ vận nhãn', note: 'Dùng khi mổ lác, bong võng mạc', cut: true },
    { k: 'R', n: 'Kim tam giác ngược', like: 'Mũi khoan', how: 'Cạnh cắt hướng ra ngoài, xuyên được mô cứng', use: 'Da mi, cơ quanh mắt', note: '', cut: true },
    { k: 'Y', n: 'Kim tròn đầu cắt', like: 'Cái dùi có ba lưỡi nhỏ ở mũi', how: 'Ba cạnh cắt nhỏ ở mũi giúp qua mô dai, vết kim khép nhanh', use: 'Da mi, sụn mi', note: '', cut: true },
    { k: 'V', n: 'Kim hình thang cạnh cắt', like: 'Lưỡi thìa có mép sắc', how: 'Dẹt như kim Z, thêm cạnh cắt', use: 'Treo IOL, mống mắt', note: '', cut: true }
  ];
  var CURVES = [
    { k: 'S', n: 'Thẳng', f: 0, use: 'Xuyên ngang tiền phòng: treo IOL', ex: '1470' },
    { k: 'K', n: '1/4 vòng', f: 0.25, use: 'Đi rất nông: củng mạc mỏng, mổ lác', ex: '2890 · 3370' },
    { k: 'E', n: '3/8 vòng', f: 0.375, use: 'Phổ biến nhất: 117/187 mã', ex: '1406 · 2024' },
    { k: 'G', n: '7/16 vòng', f: 0.4375, use: 'Đi sâu, gọn: khâu vắt giác mạc ghép', ex: '1404 · 1421' },
    { k: 'H', n: '1/2 vòng', f: 0.5, use: 'Cong nhiều: vùng mổ hẹp', ex: '13 mã' }
  ];
  /* Thông số thật từ catalogue: mã, cỡ, chất liệu, chiều dài chỉ, đầu kim, dài kim, độ cong, đường kính, mã kim, công dụng */
  var CODES = {
    '1404': ['10-0', 'Nylon đen', '30 cm', 'Z', '5,5 mm', 'G', '0,14 mm', 'ZG055-14', 'Khâu vắt giác mạc ghép, vạt củng mạc'],
    '1406': ['10-0', 'Nylon đen', '30 cm', 'Z', '6,0 mm', 'E', '0,14 mm', 'ZE06-14', 'Khâu củng mạc, giác mạc'],
    '2002': ['10-0', 'Nylon đen', '30 cm', 'Z', '6,5 mm', 'E', '0,20 mm', 'ZE065-20', 'Khâu củng mạc, giác mạc (kim to, cứng hơn)'],
    '1430': ['10-0', 'Nylon đen', '30 cm', 'OV', '6,5 mm', 'E', '0,14 mm', 'OVE065-14', 'Khâu kết mạc trong mổ glôcôm'],
    '1459': ['10-0', 'Nylon đen', '45 cm', 'T', '6,0 mm', 'E', '0,14 mm', 'TE06-14', 'Khâu kết mạc trong mổ glôcôm'],
    '1421': ['8-0', 'Nylon đen', '30 cm', 'Z', '5,5 mm', 'G', '0,14 mm', 'ZG055-14', 'Khâu đóng cổng củng mạc (cắt dịch kính)'],
    '2024': ['8-0', 'Lụa nguyên bản xanh', '45 cm', 'Z', '6,5 mm', 'E', '0,20 mm', 'ZE065-20', 'Khâu kết mạc, mảnh ghép mộng thịt'],
    '1413': ['9-0', 'Lụa nguyên bản xanh', '45 cm', 'Z', '6,0 mm', 'E', '0,14 mm', 'ZE06-14', 'Khâu kết mạc'],
    '3801': ['4-0', 'Lụa đen', '45 cm', 'T', '13,0 mm', 'E', '0,38 mm', 'TE13-38', 'Mũi khâu kiểm soát'],
    '2801': ['6-0', 'Lụa đen', '45 cm', 'Z', '6,5 mm', 'E', '0,28 mm', 'ZE065-28', 'Mũi khâu kiểm soát (glôcôm), da và cơ quanh mắt'],
    '1470': ['10-0', 'Polypropylene xanh', '20 cm', 'V', '16,0 mm', 'S', '0,14 mm', 'VS16-14', 'Treo IOL, tái tạo mống mắt'],
    '3370': ['5-0', 'Polyester trắng', '45 cm', 'X', '8,0 mm', 'K', '0,33 mm', 'XK08-33', 'Cố định đai độn, phẫu thuật dịch kính võng mạc'],
    '2890': ['6-0', 'PGA tự tiêu tím', '45 cm', 'X', '8,5 mm', 'K', '0,28 mm', 'XK085-28', 'Khâu, cố định cơ vận nhãn khi mổ lác'],
    '3391': ['5-0', 'PGA tự tiêu tím', '45 cm', 'X', '8,5 mm', 'K', '0,33 mm', 'XK085-33', 'Khâu, cố định cơ vận nhãn khi mổ lác'],
    '2090': ['8-0', 'PGA tự tiêu tím', '30 cm', 'Z', '6,5 mm', 'E', '0,20 mm', 'ZE065-20', 'Khâu kết mạc tại cổng củng mạc'],
    '3365': ['7-0', 'Nylon đen', '30 cm', 'Y', '15,0 mm', 'E', '0,33 mm', 'YE15-33', 'Khâu mi mắt, định hình nếp mi'],
    '3314': ['7-0', 'Polypropylene xanh', '60 cm', 'Y', '11,0 mm', 'E', '0,33 mm', 'Y5E11-33', 'Khâu da và cơ quanh mắt']
  };
  var OPS = [
    { n: 'Phaco (đục thủy tinh thể)', img: 'img/chi/op-cataract.webp', where: 'Đường rạch không tự kín, rò thủy dịch', codes: ['1406', '2002'] },
    { n: 'Glôcôm (cắt bè)', img: 'img/chi/op-glaucoma.webp', where: 'Khâu kiểm soát → vạt củng mạc → kết mạc kín nước', codes: ['2801', '1404', '1406', '1430', '1459'] },
    { n: 'Ghép giác mạc', img: 'img/chi/op-keratoplasty.webp', where: 'Khâu vắt khoảng 24 mũi bằng một kim', codes: ['1404', '2024'] },
    { n: 'Mộng thịt', img: 'img/chi/op-pterygium.webp', where: 'Khâu mảnh ghép kết mạc', codes: ['2024'] },
    { n: 'Treo IOL, mống mắt', img: 'img/chi/op-iol-fix.webp', where: 'Kim thẳng xuyên ngang tiền phòng', codes: ['1470'] },
    { n: 'Cắt dịch kính', img: 'img/chi/op-vitrectomy.webp', where: 'Đóng cổng củng mạc, kết mạc', codes: ['1421', '2090'] },
    { n: 'Bong võng mạc (độn củng mạc)', img: 'img/chi/op-retina.webp', where: 'Giữ cơ trực, cố định đai độn', codes: ['3801', '3370'] },
    { n: 'Mổ lác', img: 'img/chi/op-strabismus.webp', where: 'Khâu cơ vào củng mạc mỏng', codes: ['2890', '3391'] },
    { n: 'Mi mắt', img: 'img/chi/op-eyelid.webp', where: 'Định hình nếp mi, khâu da', codes: ['3365', '3314'] }
  ];
  function tipName(k) { var t = TIPS.filter(function (x) { return x.k === k; })[0]; return t ? t.n : k; }
  function curveName(k) { var c = CURVES.filter(function (x) { return x.k === k; })[0]; return c ? c.n : k; }

  /* ---------- Hình vẽ ---------- */
  function needleSVG() {
    return '<svg class="ck-svg" viewBox="0 0 340 150" role="img" aria-label="Cấu tạo chỉ liền kim">' +
      '<path d="M30 110 A110 110 0 0 1 200 40" fill="none" stroke="#8A96A3" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M26 114 L38 100" stroke="#E0533D" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="190" y="32" width="26" height="14" rx="5" transform="rotate(-12 203 39)" fill="#5F6B78"/>' +
      '<path d="M214 37 C 250 30, 270 70, 320 60" fill="none" stroke="#2B2B2B" stroke-width="2.5"/>' +
      '<g font-size="12" fill="#333" font-family="inherit">' +
      '<text x="8" y="140">① Đầu kim: xuyên mô</text><text x="80" y="58">② Thân kim: cong</text>' +
      '<text x="170" y="18">③ Đuôi kim: chỉ nằm trong</text><text x="262" y="88">Sợi chỉ</text></g></svg>';
  }
  function sizeSVG() {
    var y = 18, out = '';
    SIZES.forEach(function (s) {
      var w = Math.max(1, s[1] * 90);
      out += '<text x="0" y="' + (y + 4) + '" font-size="13" font-weight="700" fill="#223">' + s[0] + '</text>' +
        '<line x1="44" y1="' + y + '" x2="200" y2="' + y + '" stroke="#2B2B2B" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"/>' +
        '<text x="208" y="' + (y + 4) + '" font-size="11" fill="#555">' + String(s[1]).replace('.', ',') + ' mm</text>';
      y += 26;
    });
    return '<svg class="ck-svg" viewBox="0 0 270 ' + (y - 6) + '" role="img" aria-label="Độ dày các cỡ chỉ theo tỷ lệ">' + out + '</svg>';
  }
  function curveSVG(c, big) {
    var W = 170, top = 34, L = 120, cx = W / 2, path, depth;
    if (!c.f) { path = 'M' + (cx - 60) + ' ' + (top + 30) + ' L' + (cx + 60) + ' ' + (top + 30); depth = 30; }
    else {
      var th = c.f * 2 * Math.PI, r = L / th, half = th / 2, chord = 2 * r * Math.sin(half); depth = r * (1 - Math.cos(half));
      path = 'M' + (cx - chord / 2).toFixed(1) + ' ' + top + ' A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 ' + (th > Math.PI ? 1 : 0) + ' 0 ' + (cx + chord / 2).toFixed(1) + ' ' + top;
    }
    return '<svg class="ck-svg' + (big ? '' : ' sm') + '" viewBox="0 0 ' + W + ' 100" role="img" aria-label="Kim ' + esc(c.n) + ' đi trong mô">' +
      '<rect x="0" y="' + top + '" width="' + W + '" height="66" fill="#F6D9D4"/><line x1="0" y1="' + top + '" x2="' + W + '" y2="' + top + '" stroke="#D99" stroke-width="1.5"/>' +
      '<text x="4" y="' + (top - 6) + '" font-size="10" fill="#888">mặt mô</text>' +
      '<path d="' + path + '" fill="none" stroke="#2F3B48" stroke-width="4" stroke-linecap="round"/>' +
      '<text x="' + (W - 4) + '" y="96" font-size="10" fill="#A55" text-anchor="end">sâu ' + (c.f ? Math.round(depth) : '–') + '</text></svg>';
  }

  /* ---------- 6 bước học ---------- */
  var STEPS = [
    { t: 'Chỉ liền kim là gì?', ic: '🪡', cards: function () { return [
      '<h3>Giống kim khâu áo đã xâu sẵn chỉ</h3>' + needleSVG() + '<p>Chỉ khâu mắt gồm <b>kim</b> và <b>sợi chỉ</b> nối liền nhau. Kim dài từ 4 đến 16 mm, nằm gọn trên đầu ngón tay.</p>',
      '<h3>Khác kim áo ở chỗ nào?</h3><img class="ck-img" src="img/chi/needle-structure.webp" alt="" loading="lazy"><p>Kim áo phải xâu chỉ qua lỗ, nên chỗ đó có <b>hai lớp chỉ gập đôi</b>, kéo qua mô sẽ làm lỗ to ra.</p><p>Kim MANI <b>khoan lỗ bằng laser ở đuôi kim</b>, nhét sợi chỉ vào trong. Đuôi kim tròn đều, đi qua mô êm.</p>',
      '<h3>187 mã, nhưng chỉ khác nhau ở 4 thứ</h3><div class="ck-four"><span>① <b>Sợi chỉ</b> làm bằng gì</span><span>② Sợi <b>to hay mảnh</b></span><span>③ <b>Mũi kim</b> hình gì</span><span>④ Kim <b>cong</b> bao nhiêu</span></div><p>Nắm 4 thứ này là đọc được mọi mã.</p>'
    ]; }, quiz: [
      { q: 'Vì sao chỉ liền kim đi qua mô êm hơn kim có lỗ xâu?', a: ['Chỉ nằm trong đuôi kim, không có hai lớp chỉ gập đôi', 'Sợi chỉ to hơn', 'Kim dài hơn'], why: 'Lỗ laser giữ chỉ bên trong, đuôi kim tròn đều nên không làm rộng lỗ khâu.' },
      { q: 'Bốn thứ tạo nên một mã chỉ là gì?', a: ['Chất liệu, cỡ chỉ, mũi kim, độ cong', 'Màu hộp, giá, hạn dùng, nước sản xuất', 'Chiều dài hộp, số tép, mã lô, cân nặng'], why: 'Mọi mã chỉ khác nhau ở 4 yếu tố này.' }
    ] },
    { t: 'Sợi chỉ làm bằng gì?', ic: '🧵', cards: function () { return MAT.map(function (m) {
      return '<h3>' + esc(m.n) + ' <small>· giống ' + esc(m.like.toLowerCase()) + '</small></h3><img class="ck-img" src="' + m.img + '" alt="" loading="lazy">' +
        '<div class="ck-facts"><span><i>Sợi</i>' + esc(m.fiber) + '</span><span><i>Tiêu</i>' + (m.tieu ? '<b class="ck-yes">Tự tiêu</b>' : 'Không tiêu') + '</span><span><i>Cỡ có</i>' + esc(m.size) + '</span></div>' +
        '<p><b>Việc chính:</b> ' + esc(m.job) + '.<br><b>Vì sao:</b> ' + esc(m.why) + '.</p><p class="ck-codes">Mã tiêu biểu: ' + esc(m.codes) + '</p>';
    }).concat(['<h3>Mẹo nhớ</h3><div class="ck-memo">6 chất liệu, <b>chỉ có PGA tự tiêu</b>.<br>Một sợi (nylon, polypropylene) thì trơn. Sợi bện (lụa, polyester, PGA) thì mềm, giữ nút tốt.</div>' + matGrid()]); }, quiz: [
      { q: 'Trong 6 chất liệu, loại nào tự tiêu?', a: ['PGA', 'Nylon', 'Polypropylene'], why: 'PGA là chất liệu duy nhất tự tiêu.' },
      { q: 'Treo IOL nằm trong mắt lâu dài, nên dùng chất liệu nào?', a: ['Polypropylene', 'PGA', 'Lụa'], why: 'Polypropylene bền lâu dài trong mắt. PGA tự tiêu nên không giữ được kính.' },
      { q: 'Khâu mảnh ghép mộng thịt, bác sĩ hay chọn chất liệu nào vì đầu chỉ ít cộm?', a: ['Lụa nguyên bản (2024)', 'Polyester', 'Nylon 4-0'], why: 'Lụa nguyên bản có đầu chỉ ít gây cộm.' },
      { q: 'Khâu giác mạc cần kín, chất liệu phổ biến nhất là?', a: ['Nylon', 'Lụa', 'Polyester'], why: 'Nylon một sợi, trơn, màu đen dễ thấy.' }
    ] },
    { t: 'Sợi to hay mảnh?', ic: '📏', cards: function () { return [
      '<h3>Số càng lớn, sợi càng mảnh</h3><p>Cỡ chỉ đếm ngược: <b>nhiều số 0 hơn thì mảnh hơn</b>. 10-0 mảnh hơn 8-0.</p>' + sizeSVG() + '<p class="ck-cap">Độ dày nét vẽ đúng tỷ lệ giữa các cỡ.</p>',
      '<h3>Mô càng mỏng, chỉ càng mảnh</h3><div class="ck-ladder">' + SIZES.map(function (s) { return '<div><b>' + s[0] + '</b><span>' + esc(s[2]) + '</span></div>'; }).join('') + '</div>',
      '<h3>Cỡ quan trọng nhất: 10-0</h3><div class="ck-memo"><b>10-0 = 0,02 mm</b>, mảnh hơn sợi tóc, dùng nhiều nhất trong nhãn khoa.</div><p>Khi bác sĩ nói "cho anh chỉ 10-0", câu hỏi tiếp theo của anh là: <b>"Anh khâu mô nào ạ?"</b></p>'
    ]; }, quiz: [
      { q: 'Sợi nào mảnh hơn?', a: ['10-0', '8-0', '6-0'], why: 'Nhiều số 0 hơn thì mảnh hơn.' },
      { q: 'Khâu giác mạc thường dùng cỡ nào?', a: ['10-0', '4-0', '6-0'], why: 'Giác mạc cần chỉ mảnh nhất hay dùng: 10-0.' },
      { q: 'Mũi khâu kiểm soát (kéo giữ nhãn cầu) dùng cỡ nào?', a: ['4-0 (ví dụ 3801)', '10-0', '11-0'], why: 'Cần chỉ to, chắc để kéo: 4-0.' }
    ] },
    { t: 'Mũi kim hình gì?', ic: '📍', cards: function () { return [
      '<h3>Quy tắc vàng</h3><div class="ck-memo"><b>Mô mềm → kim tròn</b> (tách mô, ít rò).<br><b>Mô dai → kim có cạnh cắt</b> (xuyên được).</div><p>Mũi kim ghi bằng <b>chữ đầu tiên</b> trong mã kim, ví dụ <b>Z</b>E06-14.</p>'
    ].concat(TIPS.map(function (t) {
      return '<h3><span class="ck-k">' + t.k + '</span> ' + esc(t.n) + ' <small>· giống ' + esc(t.like.toLowerCase()) + '</small></h3><img class="ck-img tip" src="img/chi/tip-' + t.k + '.webp" alt="" loading="lazy" onerror="this.remove()">' +
        '<p><b>Đi qua mô:</b> ' + esc(t.how) + '.</p><p><b>Dùng cho:</b> ' + esc(t.use) + '.</p>' + (t.note ? '<p class="ck-codes">' + esc(t.note) + '</p>' : '');
    })); }, quiz: [
      { q: 'Khâu kết mạc cần kín nước (mổ glôcôm), chọn mũi kim nào?', a: ['Kim tròn (T, OV)', 'Kim tam giác ngược (R)', 'Kim lục giác (X)'], why: 'Kim tròn chỉ tách mô, lỗ kim tự khép, ít rò.' },
      { q: 'Mũi kim phổ biến nhất trong nhãn khoa?', a: ['Z · hình thang', 'R · tam giác ngược', 'T · tròn'], why: 'Kim hình thang Z: 79/187 mã.' },
      { q: 'Khâu da mi dày, dai, chọn kiểu kim nào?', a: ['Kim có cạnh cắt như R hoặc Y', 'Kim tròn T', 'Kim tròn thân chữ nhật OV'], why: 'Mô dai cần kim có cạnh cắt.' },
      { q: 'Chữ X trong mã kim nghĩa là?', a: ['Kim lục giác', 'Kim thẳng', 'Kim 1/4 vòng'], why: 'X là kim lục giác, dùng cho củng mạc, cơ vận nhãn.' }
    ] },
    { t: 'Kim cong bao nhiêu?', ic: '🪝', cards: function () { return [
      '<h3>Giống lưỡi câu</h3><div class="ck-memo"><b>Cong nhiều → đi sâu</b>, vòng lên nhanh.<br><b>Cong ít → đi nông.</b></div><p>Độ cong ghi bằng <b>chữ thứ hai</b> trong mã kim, ví dụ Z<b>E</b>06-14.</p>'
    ].concat(CURVES.map(function (c) {
      return '<h3><span class="ck-k">' + c.k + '</span> ' + esc(c.n) + '</h3>' + curveSVG(c, true) + '<p>' + esc(c.use) + '.</p><p class="ck-codes">Ví dụ: ' + esc(c.ex) + '</p>';
    })).concat(['<h3>So sánh cả 5</h3><div class="ck-curves">' + CURVES.map(function (c) { return '<div>' + curveSVG(c) + '<b>' + c.k + ' · ' + esc(c.n) + '</b></div>'; }).join('') + '</div>']); }, quiz: [
      { q: 'Độ cong phổ biến nhất?', a: ['3/8 vòng (E)', '1/2 vòng (H)', 'Thẳng (S)'], why: '117/187 mã dùng kim cong 3/8 vòng.' },
      { q: 'Củng mạc chỉ dày khoảng 1 mm (mổ lác), nên dùng kim cong bao nhiêu?', a: ['1/4 vòng (K), đi nông', '1/2 vòng (H)', '7/16 vòng (G)'], why: 'Kim 1/4 vòng đi rất nông, không xuyên thủng củng mạc mỏng.' },
      { q: 'Treo IOL cần xuyên ngang tiền phòng, dùng kim gì?', a: ['Kim thẳng (S)', 'Kim 1/4 vòng', 'Kim 1/2 vòng'], why: 'Kim thẳng đi ngang qua tiền phòng.' }
    ] },
    { t: 'Đọc mã kim như biển số xe', ic: '🔤', cards: function () { return [
      '<h3>Mã kim trên hộp 1406: ZE06-14</h3>' + decoder('ZE06-14') + '<p>Chạm từng ô màu để xem nghĩa.</p>',
      '<h3>Quy tắc 4 phần</h3><div class="ck-rule"><span class="c1">Chữ 1</span> mũi kim · <span class="c2">Chữ 2</span> độ cong · <span class="c3">Số giữa</span> dài kim (06 = 6,0 mm; 055 = 5,5 mm) · <span class="c4">Số cuối</span> đường kính (14 = 0,14 mm)</div><p>Riêng kim tròn thân chữ nhật dùng 2 chữ <b>OV</b> cho mũi kim, ví dụ <b>OV</b>E065-14.</p>',
      '<h3>Thử đọc ZG055-14 (kim của 1404)</h3>' + decoder('ZG055-14') + '<p>Hình thang, cong 7/16 vòng, dài 5,5 mm, đường kính 0,14 mm.</p>'
    ]; }, quiz: [
      { q: 'Mã kim XK085-28 (của 2890) nghĩa là?', a: ['Lục giác, 1/4 vòng, dài 8,5 mm', 'Hình thang, 3/8 vòng, dài 8,5 mm', 'Tròn, thẳng, dài 28 mm'], why: 'X lục giác, K 1/4 vòng, 085 = 8,5 mm, 28 = 0,28 mm.' },
      { q: 'Mã kim TE13-38 (của 3801) nghĩa là?', a: ['Kim tròn, 3/8 vòng, dài 13 mm', 'Hình thang, thẳng, dài 13 mm', 'Lục giác, 7/16 vòng, dài 38 mm'], why: 'T kim tròn, E 3/8 vòng, 13 = 13 mm, 38 = 0,38 mm.' },
      { q: 'Mã kim VS16-14 (của 1470) nghĩa là?', a: ['Hình thang cạnh cắt, kim thẳng, dài 16 mm', 'Lục giác, 1/4 vòng, dài 16 mm', 'Kim tròn, 1/2 vòng, dài 14 mm'], why: 'V hình thang cạnh cắt, S thẳng, 16 mm.' }
    ] }
  ];
  function matGrid() { return '<div class="ck-matgrid">' + MAT.map(function (m) { return '<div style="--mc:' + m.color + '"><b>' + esc(m.n) + '</b><span>' + esc(m.job) + '</span>' + (m.tieu ? '<em>Tự tiêu</em>' : '') + '</div>'; }).join('') + '</div>'; }
  function decoder(code) {
    var m = code.match(/^(OV|Y5|[A-Z])([A-Z])(\d+)-(\d+)$/); if (!m) return '';
    var len = m[3].length === 2 ? (+m[3]).toFixed(1) : (m[3].slice(0, -1) + ',' + m[3].slice(-1));
    len = String(len).replace('.', ',').replace(/^0(?=\d)/, '');
    var parts = [['c1', m[1], 'Mũi kim', tipName(m[1].charAt(0) === 'Y' ? 'Y' : m[1])], ['c2', m[2], 'Độ cong', curveName(m[2])], ['c3', m[3], 'Dài kim', len + ' mm'], ['c4', m[4], 'Đường kính', '0,' + m[4] + ' mm']];
    return '<div class="ck-dec">' + parts.map(function (p, i) { return (i === 3 ? '<span class="ck-dash">-</span>' : '') + '<button class="ck-part ' + p[0] + '" data-tip="' + esc(p[2] + ': ' + p[3]) + '">' + p[1] + '</button>'; }).join('') + '</div><div class="ck-dec-out" aria-live="polite">' + parts.map(function (p) { return '<span class="' + p[0] + '"><i>' + p[2] + '</i>' + esc(p[3]) + '</span>'; }).join('') + '</div>';
  }

  /* ---------- Trang chính ---------- */
  function home() {
    var n = STEPS.filter(function (s, i) { return st.done[i + 1]; }).length;
    var next = 0; while (next < STEPS.length && st.done[next + 1]) next++;
    render(head('#/', 'Làm chủ chỉ khâu') +
      '<div class="ck-hero"><div><b>6 bước, khoảng 15 phút</b><p>Học bằng hình và đồ vật quen thuộc. Mỗi bước có câu hỏi nhanh. Xong 6 bước thì chơi "Chọn mã" để luyện như khi bác sĩ hỏi thật.</p></div><div class="ck-ring">' + n + '/6</div></div>' +
      '<div class="ck-path">' + STEPS.map(function (s, i) {
        var d = st.done[i + 1], cur = i === next;
        return '<a class="ck-step' + (d ? ' done' : '') + (cur ? ' cur' : '') + '" href="#/chi-khau/b/' + (i + 1) + '"><span class="ck-no">' + (d ? '✓' : i + 1) + '</span><span class="ck-st"><b>' + s.ic + ' ' + esc(s.t) + '</b><small>' + (d ? 'Đã học · chạm để xem lại' : cur ? 'Học tiếp' : 'Bước ' + (i + 1)) + '</small></span><span class="ck-go">›</span></a>';
      }).join('') + '</div>' +
      '<h2 class="gt-h2">Luyện và tra</h2>' +
      '<a class="ck-big" href="#/chi-khau/choi"><span>🎯</span><span><b>Chọn mã như thật</b><small>Bác sĩ cần khâu ở đâu → anh trả lời 5 câu → ra mã. ' + (st.play != null ? 'Điểm cao nhất ' + st.play + '%' : '9 ca mổ') + '</small></span><i>›</i></a>' +
      '<a class="ck-big" href="#/chi-khau/kiem-tra"><span>📝</span><span><b>Kiểm tra cuối</b><small>12 câu trộn từ 6 bước. ' + (st.quiz != null ? 'Điểm cao nhất ' + st.quiz + '%' : 'Đạt 80% là làm chủ') + '</small></span><i>›</i></a>' +
      '<a class="ck-big" href="#/chi-khau/bang"><span>🗺️</span><span><b>Bản đồ ca mổ → mã chỉ</b><small>Chạm mã để xem đủ thông số</small></span><i>›</i></a>' +
      '<p class="ck-src">Nguồn thông số: ' + SRC + '.</p>');
  }

  /* ---------- Một bước: lướt thẻ rồi trả lời câu hỏi ---------- */
  var L = null;
  function stepStart(i) {
    var s = STEPS[i - 1]; if (!s) return home();
    L = { i: i, s: s, cards: s.cards(), c: 0 }; stepCard();
  }
  function stepCard() {
    var s = L.s, n = L.cards.length;
    render(head('#/chi-khau', 'Bước ' + L.i + ' · ' + s.t) +
      '<div class="ck-dots">' + L.cards.map(function (x, k) { return '<i class="' + (k <= L.c ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="ck-card">' + L.cards[L.c] + '</div>' +
      '<div class="ck-nav">' + (L.c ? '<button class="btn ghost" id="ck-prev">‹ Trước</button>' : '<span></span>') +
      '<button class="btn" id="ck-next">' + (L.c + 1 < n ? 'Tiếp ›' : 'Làm ' + s.quiz.length + ' câu hỏi nhanh') + '</button></div>');
    wireDecoder();
    var p = document.getElementById('ck-prev'); if (p) p.addEventListener('click', function () { L.c--; stepCard(); });
    document.getElementById('ck-next').addEventListener('click', function () { if (L.c + 1 < n) { L.c++; stepCard(); } else quizStart(L.s.quiz, 'step'); });
  }
  function wireDecoder() {
    app.querySelectorAll('.ck-part').forEach(function (b) {
      b.addEventListener('click', function () {
        var out = b.parentNode.nextElementSibling; if (!out) return;
        var cls = b.className.split(' ').filter(function (c) { return /^c\d$/.test(c); })[0];
        out.querySelectorAll('span').forEach(function (x) { x.classList.toggle('show', x.classList.contains(cls) || x.classList.contains('show')); });
        b.classList.add('seen');
      });
    });
  }

  /* ---------- Câu hỏi (dùng chung cho bước và kiểm tra cuối) ---------- */
  var Q = null;
  function quizStart(list, mode) { Q = { list: shuffle(list), i: 0, ok: 0, mode: mode }; quizShow(); }
  function quizShow() {
    var q = Q.list[Q.i], back = Q.mode === 'step' ? '#/chi-khau/b/' + L.i : '#/chi-khau';
    var opts = shuffle(q.a.map(function (t, k) { return { t: t, k: k }; }));
    render(head(back, Q.mode === 'step' ? 'Câu hỏi nhanh' : 'Kiểm tra cuối') +
      '<div class="gt-step">Câu ' + (Q.i + 1) + '/' + Q.list.length + '<span class="gt-bar"><i style="width:' + Math.round(Q.i / Q.list.length * 100) + '%"></i></span></div>' +
      '<div class="ck-q">' + esc(q.q) + '</div><div class="gt-opts">' + opts.map(function (o) { return '<button class="gt-opt" data-k="' + o.k + '">' + esc(o.t) + '</button>'; }).join('') + '</div><div id="ck-fb"></div>');
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { quizPick(+b.getAttribute('data-k')); }); });
  }
  function quizPick(k) {
    var q = Q.list[Q.i], ok = k === 0; if (ok) Q.ok++;
    app.querySelectorAll('.gt-opt').forEach(function (b) { var kk = +b.getAttribute('data-k'); b.disabled = true; if (kk === 0) b.classList.add('k-best'); else if (kk === k) b.classList.add('k-bad'); });
    var last = Q.i + 1 >= Q.list.length;
    document.getElementById('ck-fb').innerHTML = '<div class="gt-res ' + (ok ? 'k-best' : 'k-bad') + '">' + (ok ? 'Đúng rồi' : 'Chưa đúng') + '</div><div class="ck-why">' + esc(q.why) + '</div><button class="btn gt-next" id="ck-n">' + (last ? 'Xem kết quả' : 'Câu tiếp') + '</button>';
    document.getElementById('ck-n').addEventListener('click', function () { Q.i++; if (!last) quizShow(); else quizEnd(); });
    document.getElementById('ck-fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function quizEnd() {
    var pc = Math.round(Q.ok / Q.list.length * 100);
    if (Q.mode === 'step') {
      if (pc >= 60) { st.done[L.i] = true; save(); }
      var nxt = L.i < STEPS.length;
      render(head('#/chi-khau', 'Bước ' + L.i + ' xong') + '<div class="gt-end"><div class="gt-big ' + (pc >= 80 ? 'hi' : pc >= 60 ? 'mid' : 'lo') + '">' + Q.ok + '/' + Q.list.length + '</div><p>' + (pc >= 60 ? 'Đã ghi nhận bước này.' : 'Cần đúng ít nhất 60%. Xem lại thẻ rồi làm lại nhé.') + '</p></div>' +
        '<div class="gt-actions">' + (pc >= 60 && nxt ? '<a class="btn" href="#/chi-khau/b/' + (L.i + 1) + '">Sang bước ' + (L.i + 1) + ' ›</a>' : pc >= 60 ? '<a class="btn" href="#/chi-khau/choi">Chơi "Chọn mã như thật" ›</a>' : '<a class="btn" href="#/chi-khau/b/' + L.i + '?r=' + Date.now() + '">Học lại bước này</a>') + '<a class="btn ghost" href="#/chi-khau">Về lộ trình</a></div>');
    } else {
      st.quiz = Math.max(pc, st.quiz || 0); save();
      render(head('#/chi-khau', 'Kết quả kiểm tra') + '<div class="gt-end"><div class="gt-big ' + (pc >= 80 ? 'hi' : pc >= 60 ? 'mid' : 'lo') + '">' + pc + '%</div><p>' + Q.ok + '/' + Q.list.length + ' câu đúng. ' + (pc >= 80 ? 'Anh đã làm chủ phần chỉ khâu.' : 'Làm lại thêm một lần nữa, mục tiêu 80%.') + '</p></div>' +
        '<div class="gt-actions"><a class="btn" href="#/chi-khau/kiem-tra?r=' + Date.now() + '">Làm lại</a><a class="btn ghost" href="#/chi-khau">Về lộ trình</a></div>');
    }
  }

  /* ---------- Chọn mã như thật ---------- */
  var CASES = [
    { op: 'Phaco', say: 'Đường rạch giác mạc bị rò, em đưa anh chỉ khâu lại.', code: '1406', ex: ['Kim hình thang cạnh cắt'], mo: 'Giác mạc', moWhy: 'Đường rạch Phaco nằm ở giác mạc.', matWhy: 'Giác mạc cần khâu kín, lâu dài: nylon.', szWhy: 'Giác mạc cần chỉ mảnh nhất hay dùng.', tipWhy: 'Kim hình thang lướt phẳng trong giác mạc.', cvWhy: '3/8 vòng là độ cong thông dụng cho mũi khâu rời.' },
    { op: 'Ghép giác mạc', say: 'Khâu vắt mảnh ghép, một kim đi khoảng 24 mũi.', code: '1404', mo: 'Giác mạc', moWhy: 'Mảnh ghép là giác mạc.', matWhy: 'Nylon khâu giác mạc kín.', szWhy: 'Giác mạc dùng 10-0.', tipWhy: 'Hình thang đi phẳng giữa các lớp giác mạc.', cvWhy: 'Kim 7/16 vòng cho mũi khâu đều và đủ sâu, bác sĩ ghép giác mạc ưa dùng.' },
    { op: 'Glôcôm', say: 'Khâu kết mạc cuối ca, phải kín nước.', code: '1430', ex: ['Kim tròn', 'PGA', 'Lụa nguyên bản'], mo: 'Kết mạc', moWhy: 'Bước cuối mổ cắt bè là khâu kết mạc.', matWhy: 'Nylon 10-0 cho đường khâu kín.', szWhy: 'Kết mạc mổ glôcôm khâu bằng nylon 10-0.', tipWhy: 'Kim tròn thân chữ nhật OV: đầu tròn không rò, thân dẹt chắc tay.', cvWhy: '3/8 vòng thông dụng.' },
    { op: 'Mộng thịt', say: 'Khâu mảnh ghép kết mạc, bệnh nhân hay kêu cộm.', code: '2024', mo: 'Kết mạc', moWhy: 'Mảnh ghép mộng thịt là kết mạc.', matWhy: 'Lụa nguyên bản: đầu chỉ ít gây cộm.', szWhy: 'Kết mạc hay dùng 8-0.', tipWhy: 'Kim hình thang đi phẳng trong kết mạc.', cvWhy: '3/8 vòng thông dụng.' },
    { op: 'Mổ lác', say: 'Khâu cơ vận nhãn vào củng mạc, củng mạc chỗ này mỏng lắm.', code: '2890', ex: ['5-0', 'Củng mạc'], mo: 'Cơ vận nhãn, củng mạc', moWhy: 'Cơ được khâu vào củng mạc mỏng.', matWhy: 'PGA tự tiêu, không phải cắt chỉ cơ.', szWhy: 'Cơ vận nhãn dùng 6-0 hoặc 5-0.', tipWhy: 'Kim lục giác đi đều trong mô dày, chắc.', cvWhy: 'Kim 1/4 vòng đi rất nông, không thủng củng mạc mỏng.' },
    { op: 'Treo IOL', say: 'Bao rách, anh treo kính vào củng mạc, kim phải xuyên ngang tiền phòng.', code: '1470', ex: ['Củng mạc', 'Mống mắt'], mo: 'Củng mạc, xuyên tiền phòng', moWhy: 'Kính được treo vào củng mạc.', matWhy: 'Polypropylene bền lâu dài trong mắt.', szWhy: 'Treo IOL dùng 10-0.', tipWhy: 'Hình thang cạnh cắt (V) cho treo IOL, mống mắt.', cvWhy: 'Kim thẳng đi ngang qua tiền phòng.' },
    { op: 'Bong võng mạc', say: 'Kéo giữ nhãn cầu trước khi đặt đai, cần mũi khâu kiểm soát.', code: '3801', ex: ['Cơ vận nhãn, củng mạc', 'Kim tròn thân chữ nhật'], mo: 'Cơ trực (khâu kiểm soát)', moWhy: 'Mũi khâu kiểm soát luồn dưới cơ trực để kéo nhãn cầu.', matWhy: 'Lụa mềm, không giãn khi kéo.', szWhy: 'Cần chỉ to, chắc: 4-0.', tipWhy: 'Kim tròn, không cắt mô.', cvWhy: '3/8 vòng.' },
    { op: 'Bong võng mạc', say: 'Cố định đai độn vào củng mạc, nút phải chắc.', code: '3370', ex: ['4-0', 'Cơ vận nhãn, củng mạc', 'Củng mạc, xuyên tiền phòng'], mo: 'Củng mạc', moWhy: 'Đai độn khâu vào củng mạc.', matWhy: 'Polyester chắc, nút khó lỏng.', szWhy: 'Vật liệu độn dùng 5-0.', tipWhy: 'Kim lục giác đi đều trong củng mạc.', cvWhy: 'Kim 1/4 vòng đi nông trong củng mạc khoảng 1 mm.' },
    { op: 'Mi mắt', say: 'Định hình nếp mi, khâu qua da mi dày.', code: '3365', ex: ['6-0', 'Kim tam giác ngược'], mo: 'Da mi', moWhy: 'Nếp mi tạo ở da mi.', matWhy: 'Nylon 7-0 cho da mi.', szWhy: 'Da mi dùng 7-0, 6-0.', tipWhy: 'Kim tròn đầu cắt Y: ba cạnh nhỏ ở mũi qua mô dai.', cvWhy: '3/8 vòng.' }
  ];
  var MO_ALL = ['Giác mạc', 'Kết mạc', 'Củng mạc', 'Cơ vận nhãn, củng mạc', 'Da mi', 'Cơ trực (khâu kiểm soát)', 'Củng mạc, xuyên tiền phòng', 'Mống mắt'];
  var MAT_OF = { 'Nylon đen': 'Nylon', 'Lụa nguyên bản xanh': 'Lụa nguyên bản', 'Lụa đen': 'Lụa', 'Polypropylene xanh': 'Polypropylene', 'Polyester trắng': 'Polyester', 'PGA tự tiêu tím': 'PGA' };
  var EXC = [];
  function pick3(right, pool) { return shuffle([right].concat(shuffle(pool.filter(function (x) { return x !== right && EXC.indexOf(x) < 0; })).slice(0, 2))); }
  var P = null;
  function playStart() { P = { list: shuffle(CASES).slice(0, 5), i: 0, q: 0, ok: 0, tot: 0 }; playCase(); }
  function playQs(c) {
    var s = CODES[c.code]; EXC = c.ex || [];
    return [
      { t: '① Khâu mô nào?', right: c.mo, opts: pick3(c.mo, MO_ALL), why: c.moWhy },
      { t: '② Chất liệu gì?', right: MAT_OF[s[1]], opts: pick3(MAT_OF[s[1]], MAT.map(function (m) { return m.n; })), why: c.matWhy },
      { t: '③ Cỡ chỉ?', right: s[0], opts: pick3(s[0], ['4-0', '5-0', '6-0', '7-0', '8-0', '10-0']), why: c.szWhy },
      { t: '④ Mũi kim?', right: tipName(s[3]), opts: pick3(tipName(s[3]), TIPS.map(function (t) { return t.n; })), why: c.tipWhy },
      { t: '⑤ Kim cong bao nhiêu?', right: curveName(s[5]), opts: pick3(curveName(s[5]), CURVES.map(function (x) { return x.n; })), why: c.cvWhy }
    ];
  }
  function playCase() {
    var c = P.list[P.i]; P.qs = playQs(c); P.q = 0; P.ans = []; playQ();
  }
  function playQ() {
    var c = P.list[P.i], q = P.qs[P.q];
    render(head('#/chi-khau', 'Chọn mã như thật') +
      '<div class="gt-step">Ca ' + (P.i + 1) + '/' + P.list.length + '<span class="gt-bar"><i style="width:' + Math.round((P.i * 5 + P.q) / (P.list.length * 5) * 100) + '%"></i></span></div>' +
      '<div class="gt-sit" style="--gc:#2F78B7"><div class="gt-tag">🩺 Bác sĩ · ca ' + esc(c.op) + '</div><p>"' + esc(c.say) + '"</p></div>' +
      '<div class="ck-trail">' + P.ans.map(function (a) { return '<span class="' + (a.ok ? 'ok' : 'no') + '">' + esc(a.v) + '</span>'; }).join('') + '<span class="q">?</span></div>' +
      '<div class="ck-q">' + q.t + '</div><div class="gt-opts">' + q.opts.map(function (o) { return '<button class="gt-opt" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="ck-fb"></div>');
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { playPick(b.getAttribute('data-v')); }); });
  }
  function playPick(v) {
    var q = P.qs[P.q], ok = v === q.right; P.tot++; if (ok) P.ok++;
    P.ans.push({ v: q.right, ok: ok });
    app.querySelectorAll('.gt-opt').forEach(function (b) { var vv = b.getAttribute('data-v'); b.disabled = true; if (vv === q.right) b.classList.add('k-best'); else if (vv === v) b.classList.add('k-bad'); });
    var lastQ = P.q + 1 >= P.qs.length;
    document.getElementById('ck-fb').innerHTML = '<div class="gt-res ' + (ok ? 'k-best' : 'k-bad') + '">' + (ok ? 'Đúng' : 'Đáp án: ' + esc(q.right)) + '</div><div class="ck-why">' + esc(q.why) + '</div><button class="btn gt-next" id="ck-n">' + (lastQ ? 'Xem mã' : 'Câu tiếp') + '</button>';
    document.getElementById('ck-n').addEventListener('click', function () { if (!lastQ) { P.q++; playQ(); } else playReveal(); });
    document.getElementById('ck-fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function codeCard(code) {
    var s = CODES[code]; if (!s) return '';
    return '<div class="ck-code"><div class="ck-code-h"><b>' + code + '</b><span>' + esc(s[0] + ' · ' + s[1]) + '</span></div>' +
      '<div class="ck-facts"><span><i>Chỉ dài</i>' + esc(s[2]) + '</span><span><i>Mã kim</i>' + esc(s[7]) + '</span></div>' +
      decoder(s[7]) + '<p><b>Công dụng:</b> ' + esc(s[8]) + '</p></div>';
  }
  function playReveal() {
    var c = P.list[P.i], last = P.i + 1 >= P.list.length;
    render(head('#/chi-khau', 'Chọn mã như thật') + '<div class="gt-sit" style="--gc:#2F78B7"><div class="gt-tag">🩺 Ca ' + esc(c.op) + '</div><p>"' + esc(c.say) + '"</p></div>' +
      '<div class="ck-trail">' + P.ans.map(function (a) { return '<span class="' + (a.ok ? 'ok' : 'no') + '">' + esc(a.v) + '</span>'; }).join('') + '</div>' +
      '<p class="ck-arrow">↓ 5 câu trả lời dẫn đến mã</p>' + codeCard(c.code) +
      '<div class="ck-say"><b>Nói với bác sĩ:</b> "Dạ anh dùng ' + c.code + ' ạ, ' + esc(CODES[c.code][0] + ' ' + (MAT_OF[CODES[c.code][1]] === 'PGA' ? 'PGA' : MAT_OF[CODES[c.code][1]].toLowerCase())) + ', kim ' + esc(tipName(CODES[c.code][3]).toLowerCase().replace('kim ', '')) + ' cong ' + esc(curveName(CODES[c.code][5])) + '."</div>' +
      '<button class="btn gt-next" id="ck-n">' + (last ? 'Xem kết quả' : 'Ca tiếp theo') + '</button>');
    wireDecoder();
    document.getElementById('ck-n').addEventListener('click', function () { if (!last) { P.i++; playCase(); } else playEnd(); });
  }
  function playEnd() {
    var pc = Math.round(P.ok / P.tot * 100); st.play = Math.max(pc, st.play || 0); save();
    render(head('#/chi-khau', 'Kết quả chọn mã') + '<div class="gt-end"><div class="gt-big ' + (pc >= 80 ? 'hi' : pc >= 60 ? 'mid' : 'lo') + '">' + pc + '%</div><p>' + P.ok + '/' + P.tot + ' câu đúng trong 5 ca.</p></div>' +
      '<div class="gt-key"><div><span>Nhớ thứ tự 5 câu</span><b>Mô – Chất liệu – Cỡ – Mũi – Cong</b>. Trả lời xong 5 câu là tra được mã.</div></div>' +
      '<div class="gt-actions"><a class="btn" href="#/chi-khau/choi?r=' + Date.now() + '">Chơi 5 ca khác</a><a class="btn ghost" href="#/chi-khau">Về lộ trình</a></div>');
  }

  /* ---------- Bản đồ ca mổ ---------- */
  function map() {
    render(head('#/chi-khau', 'Ca mổ → mã chỉ') + '<p class="ck-src">Chạm vào mã để xem đủ thông số và giải mã kim.</p>' +
      OPS.map(function (o) {
        return '<div class="ck-op"><img src="' + o.img + '" alt="" loading="lazy"><div><b>' + esc(o.n) + '</b><small>' + esc(o.where) + '</small><div class="ck-chips">' +
          o.codes.map(function (c) { return '<button class="ck-chip" data-c="' + c + '">' + c + '<i>' + esc(CODES[c] ? CODES[c][0] + ' ' + MAT_OF[CODES[c][1]] : '') + '</i></button>'; }).join('') + '</div></div></div>';
      }).join('') + '<div id="ck-sheet" class="ck-sheet" hidden></div><p class="ck-src">Nguồn: ' + SRC + '.</p>');
    var sh = document.getElementById('ck-sheet');
    app.querySelectorAll('.ck-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        sh.innerHTML = '<div class="ck-sheet-in"><button class="ck-x" aria-label="Đóng">✕</button>' + codeCard(b.getAttribute('data-c')) + '</div>'; sh.hidden = false; wireDecoder();
        sh.querySelector('.ck-x').addEventListener('click', function () { sh.hidden = true; });
      });
    });
    sh.addEventListener('click', function (e) { if (e.target === sh) sh.hidden = true; });
  }

  function route(h) {
    var p = String(h || '').split('?')[0].split('/').filter(Boolean);
    if (p[0] === 'b' && p[1]) return stepStart(+p[1]);
    if (p[0] === 'choi') return playStart();
    if (p[0] === 'kiem-tra') return quizStart(shuffle([].concat.apply([], STEPS.map(function (s) { return s.quiz; }))).slice(0, 12), 'final');
    if (p[0] === 'bang') return map();
    home();
  }
  window.ChiKhau = { route: route };
})();
