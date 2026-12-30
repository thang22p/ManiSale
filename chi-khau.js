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
    { k: 'Z', wound: 'Vạch dẹt nằm ngang, có vạch nhỏ ở giữa', n: 'Kim hình thang', like: 'Lưỡi thìa dẹt', how: 'Lướt phẳng giữa các lớp mô, không đâm thủng xuống dưới', use: 'Giác mạc, củng mạc, kết mạc', note: 'Phổ biến nhất: 79/187 mã', cut: true },
    { k: 'T', wound: 'Một chấm tròn', n: 'Kim tròn', like: 'Cái dùi', how: 'Chỉ tách mô, không cắt, nên lỗ kim tự khép', use: 'Kết mạc, mô mềm', note: 'Ít rò thủy dịch', cut: false },
    { k: 'OV', wound: 'Một chấm tròn', n: 'Kim tròn thân chữ nhật', like: 'Cái dùi có cán dẹt', how: 'Đầu tròn như kim T, thân dẹt nên chắc tay, không xoay trong kìm', use: 'Kết mạc trong mổ glôcôm', note: 'Chịu uốn gấp 1,6 lần kim tròn thường', cut: false },
    { k: 'X', wound: 'Vạch dẹt, có vạch ngắn ở giữa', n: 'Kim lục giác', like: 'Cái xẻng', how: 'Cạnh cắt ở giữa thân, đi đều trong mô dày', use: 'Củng mạc, cơ vận nhãn', note: 'Dùng khi mổ lác, bong võng mạc', cut: true },
    { k: 'R', wound: 'Ba vạch tỏa ra như chữ Y', n: 'Kim tam giác ngược', like: 'Mũi khoan', how: 'Cạnh cắt hướng ra ngoài, xuyên được mô cứng', use: 'Da mi, cơ quanh mắt', note: '', cut: true },
    { k: 'Y', wound: 'Ba vạch rất ngắn chụm lại', n: 'Kim tròn đầu cắt', like: 'Cái dùi có ba lưỡi nhỏ ở mũi', how: 'Ba cạnh cắt nhỏ ở mũi giúp qua mô dai, vết kim khép nhanh', use: 'Da mi, sụn mi', note: '', cut: true },
    { k: 'V', wound: 'Vạch dẹt, ba vạch nhỏ', n: 'Kim hình thang cạnh cắt', like: 'Lưỡi thìa có mép sắc', how: 'Dẹt như kim Z, thêm cạnh cắt', use: 'Treo IOL, mống mắt', note: '', cut: true },
    { k: 'P', wound: 'Vạch dẹt ngắn', n: 'Kim chích', like: 'Mũi giùi nhỏ', how: 'Đầu chích nhỏ, đi qua mô dai mà ít tổn thương hơn kim R', use: 'Da mi, sụn mi', note: '', cut: true }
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
    { t: 'Mũi kim hình gì?', ic: '📍', cards: function () { return tipCards(); }, quiz: [
      { q: 'Khâu kết mạc cần kín nước (mổ glôcôm), chọn mũi kim nào?', a: ['Kim tròn (T, OV)', 'Kim tam giác ngược (R)', 'Kim lục giác (X)'], why: 'Kim tròn chỉ tách mô, lỗ kim tự khép, ít rò.' },
      { q: 'Mũi kim phổ biến nhất trong nhãn khoa?', a: ['Z · hình thang', 'R · tam giác ngược', 'T · tròn'], why: 'Kim hình thang Z: 79/187 mã.' },
      { q: 'Khâu da mi dày, dai, chọn kiểu kim nào?', a: ['Kim có cạnh cắt như R hoặc Y', 'Kim tròn T', 'Kim tròn thân chữ nhật OV'], why: 'Mô dai cần kim có cạnh cắt.' },
      { q: 'Chữ X trong mã kim nghĩa là?', a: ['Kim lục giác', 'Kim thẳng', 'Kim 1/4 vòng'], why: 'X là kim lục giác, dùng cho củng mạc, cơ vận nhãn.' },
      { q: 'Vết kim trên mô chỉ là một chấm tròn. Đó là kim gì?', a: ['Kim tròn (không cạnh cắt)', 'Kim tam giác ngược', 'Kim hình thang'], why: 'Kim tròn chỉ tách mô nên để lại một chấm, rút kim ra lỗ tự khép.' },
      { q: 'Trong ô "Vết rách trên mô", vòng nét đứt nghĩa là gì?', a: ['Chỗ thân kim đi qua làm mô giãn ra, không bị đứt', 'Chỗ mô bị cắt đứt', 'Chỗ buộc nút chỉ'], why: 'Thân kim to hơn mũi nên đẩy mô giãn ra; kim đi qua thì mô co lại. Nét đứt không phải vết cắt.' },
      { q: 'Trong ô "Vết rách trên mô", nét liền nghĩa là gì?', a: ['Chỗ cạnh cắt rạch đứt mô', 'Chỗ mô chỉ bị giãn', 'Đường đi của sợi chỉ'], why: 'Nét liền là vết cắt thật, còn lại sau khi kim đi qua.' },
      { q: 'Vì sao vết kim tròn T chỉ là một chấm?', a: ['Không có cạnh cắt, chỉ mũi kim chọc rồi mô co lại', 'Vì kim rất nhỏ', 'Vì kim đi nông'], why: 'Kim tròn chỉ tách mô; thân kim đi qua làm mô giãn rồi co lại, chỉ còn chấm.' },
      { q: 'Trên hình mặt cắt, các góc nhọn có ý nghĩa gì?', a: ['Là cạnh cắt của kim', 'Là chỗ nối chỉ', 'Là độ cong của kim'], why: 'Góc nhọn trên lát cắt là cạnh cắt, chỗ kim cắt mô khi đi qua.' }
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


  /* Mặt cắt tự vẽ cho từng kiểu kim; cạnh cắt (class e) sáng lên khi chạm */
  /* Mặt cắt theo ô "Kí hiệu" của catalogue: b = thân kim, b2 = mặt cắt đầu kim, e = cạnh cắt (từ mũi kim ra). Trên = mặt lõm, dưới = mặt lồi */
  var XS = {
    Z: '<rect x="-39" y="-18" width="78" height="41" rx="13" class="b"/><path d="M-46 -9 L-35 -18 L35 -18 L46 -9 L29 11.5 L-29 11.5 Z" class="b2"/><line class="e" x1="0" y1="0" x2="-46" y2="-9"/><line class="e" x1="0" y1="0" x2="46" y2="-9"/><line class="e" x1="0" y1="0" x2="0" y2="11.5"/>',
    X: '<rect x="-40" y="-24" width="80" height="48" rx="18" class="b"/><path d="M-40 0 L-22 -10 L22 -10 L40 0 L22 10.5 L-22 10.5 Z" class="b2"/><line class="e" x1="-40" y1="0" x2="40" y2="0"/><line class="e" x1="0" y1="-10" x2="0" y2="10.5"/>',
    R: '<path d="M-37 -17 L37 -17 L0 34 Z" class="b"/><line class="e" x1="0" y1="0" x2="-37" y2="-17"/><line class="e" x1="0" y1="0" x2="37" y2="-17"/><line class="e" x1="0" y1="0" x2="0" y2="34"/>',
    V: '<rect x="-40" y="-24" width="80" height="48" rx="16" class="b"/><path d="M-34 -17 L34 -17 L0 24 Z" class="b2"/><line class="e" x1="0" y1="0" x2="-34" y2="-17"/><line class="e" x1="0" y1="0" x2="34" y2="-17"/><line class="e" x1="0" y1="0" x2="0" y2="24"/>',
    P: '<rect x="-41" y="-25" width="82" height="50" rx="16" class="b"/><path d="M-41 0 L41 0 L28 25 L-28 25 Z" class="b2"/><line class="e" x1="-41" y1="0" x2="41" y2="0"/><line class="e" x1="0" y1="0" x2="0" y2="25"/>',
    Y: '<rect x="-34" y="-27" width="68" height="54" rx="15" class="b"/><line class="e" x1="0" y1="3" x2="-10" y2="-9"/><line class="e" x1="0" y1="3" x2="10" y2="-9"/><line class="e" x1="0" y1="3" x2="0" y2="15"/>',
    T: '<rect x="-34" y="-23" width="68" height="46" rx="18" class="b"/><circle r="4.5" class="dot"/>',
    OV: '<rect x="-24" y="-29" width="48" height="58" rx="3" class="b"/><circle r="4.5" class="dot"/>'
  };

  function xsec(k) {
    var t = TIPS.filter(function (x) { return x.k === k; })[0] || {};
    return '<div class="ck-xs"><svg viewBox="-60 -36 120 72" class="ck-xsv" role="img" aria-label="Mặt cắt ' + esc(t.n || k) + '">' + (XS[k] || '') + '</svg>' +
      '<button class="ck-xsb">' + (t.cut ? '👆 Chạm xem cạnh cắt ở đâu' : '👆 Chạm xem: kim này có cạnh cắt không?') + '</button><p class="ck-xsr" hidden>' + (t.cut ? 'Các nét <b style="color:#E0533D">đỏ</b> là cạnh cắt: chỗ kim rạch mô khi đi qua.' : '<b style="color:#2E9E5B">Không có cạnh cắt.</b> Kim chỉ có mũi nhọn ở giữa, đẩy mô sang hai bên.') + '</p></div>';
  }
  /* Hình động: kim tròn tách mô (lỗ khép lại) và kim có cạnh cắt rạch mô (để lại vạch) */
  function animSVG() {
    return '<div class="ck-anim"><figure><svg viewBox="0 0 140 110"><rect x="0" y="0" width="140" height="110" rx="12" fill="#F6D9D4"/>' +
      '<g class="am-split"><path class="am-l" d="M0 0 H70 V110 H0 Z" fill="#F0C6BF"/><path class="am-r" d="M70 0 H140 V110 H70 Z" fill="#F0C6BF"/></g>' +
      '<circle class="am-needle" cx="70" cy="55" r="9" fill="#5F6B78"/><circle class="am-dot" cx="70" cy="55" r="3" fill="#7A3B33"/></svg><figcaption><b style="color:#2E9E5B">Kim tròn</b><br>Đẩy mô ra, rút kim thì mô khép lại, còn một chấm</figcaption></figure>' +
      '<figure><svg viewBox="0 0 140 110"><rect x="0" y="0" width="140" height="110" rx="12" fill="#F6D9D4"/>' +
      '<line class="am-cut" x1="40" y1="55" x2="100" y2="55" stroke="#7A3B33" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="am-blade" d="M58 46 L82 46 L76 64 L64 64 Z" fill="#5F6B78"/></svg><figcaption><b style="color:#C25">Kim có cạnh cắt</b><br>Rạch một đường để đi qua mô dai, để lại một vạch</figcaption></figure></div>';
  }

  function sliceSVG() {
    return '<svg class="ck-svg" viewBox="0 0 330 150" role="img" aria-label="Cắt ngang thân kim để thấy mặt cắt">' +
      '<path d="M20 120 A100 100 0 0 1 170 40" fill="none" stroke="#8A96A3" stroke-width="12" stroke-linecap="round"/>' +
      '<line x1="96" y1="40" x2="118" y2="92" stroke="#D2556B" stroke-width="2.5" stroke-dasharray="5 4"/>' +
      '<text x="64" y="30" font-size="12" fill="#D2556B" font-weight="700">cắt ngang ở đây</text>' +
      '<path d="M140 92 C 170 100, 190 100, 215 92" fill="none" stroke="#556" stroke-width="1.5" marker-end="url(#ar)"/>' +
      '<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#556"/></marker></defs>' +
      '<g transform="translate(260 78)"><path d="M-38 -14 L38 -14 L28 14 L-28 14 Z" fill="#E7ECF2" stroke="#1E5E96" stroke-width="2.5"/>' +
      '<line x1="-38" y1="-14" x2="-28" y2="14" stroke="#D2556B" stroke-width="4"/><line x1="38" y1="-14" x2="28" y2="14" stroke="#D2556B" stroke-width="4"/></g>' +
      '<text x="220" y="124" font-size="12" fill="#333">Mặt cắt kim hình thang</text><text x="214" y="140" font-size="11" fill="#D2556B">màu đỏ = cạnh cắt</text></svg>';
  }
  function woundSVG() {
    return '<svg class="ck-svg" viewBox="0 0 320 130" role="img" aria-label="Vết kim tròn và vết kim có cạnh cắt trên mô">' +
      '<rect x="6" y="20" width="140" height="80" rx="12" fill="#F6D9D4"/><rect x="174" y="20" width="140" height="80" rx="12" fill="#F6D9D4"/>' +
      '<circle cx="76" cy="60" r="7" fill="#7A3B33"/><circle cx="76" cy="60" r="20" fill="none" stroke="#A55" stroke-dasharray="4 4"/>' +
      '<line x1="214" y1="60" x2="274" y2="60" stroke="#7A3B33" stroke-width="5" stroke-linecap="round"/><line x1="244" y1="60" x2="244" y2="70" stroke="#7A3B33" stroke-width="3"/>' +
      '<text x="76" y="118" font-size="12" text-anchor="middle" fill="#333">Kim tròn: một chấm</text><text x="244" y="118" font-size="12" text-anchor="middle" fill="#333">Kim có cạnh cắt: một vạch</text>' +
      '<text x="76" y="14" font-size="11" text-anchor="middle" fill="#2E9E5B" font-weight="700">tách mô, tự khép, ít rò</text><text x="244" y="14" font-size="11" text-anchor="middle" fill="#C25" font-weight="700">cắt mô, xuyên mô dai</text></svg>';
  }
  function tipCards() {
    var cards = [
      '<h3>Đọc hình mũi kim thế nào?</h3>' + sliceSVG() + '<p>Tưởng tượng <b>thái ngang thân kim như thái dưa chuột</b>. Lát cắt có hình gì thì đó là "mặt cắt" của kim.</p><p>Các <b>góc nhọn</b> trên lát cắt là <b>cạnh cắt</b>: chỗ kim cắt mô khi đi qua.</p>',
      '<h3>Hai nhóm lớn: tách mô hay cắt mô</h3>' + animSVG() + '<div class="ck-two"><div class="g"><b>Không cạnh cắt</b><span>T, OV</span><small>Như cái dùi: đẩy mô sang hai bên, rút kim ra thì lỗ tự khép. Dùng cho mô mềm, cần kín nước.</small></div><div class="r"><b>Có cạnh cắt</b><span>Z, V, X, R, Y, P</span><small>Như lưỡi dao nhỏ: rạch một đường để đi qua. Dùng cho mô dai.</small></div></div>',
      '<h3>Cách đọc ảnh catalogue</h3><img class="ck-img" src="img/chi/sym-Z.webp" alt="Ký hiệu và vết rách trên mô của kim hình thang"><p><b>Ô trên "Kí hiệu":</b> mặt cắt thân kim. Các nét bên trong là cạnh cắt.</p><p><b>Ô dưới "Vết rách trên mô":</b> nhìn từ trên xuống chỗ kim đâm. <b>Nét đứt</b> là chỗ thân kim đi qua làm mô giãn ra (không đứt); <b>nét liền</b> là chỗ bị cắt đứt; <b>chấm</b> là chỗ mũi kim chọc.</p><a class="ck-big kv-entry" href="#/chi-khau/kim/Z"><span>🎬</span><span><b>Xem video 2D: kim đi vào mô thế nào</b><small>7 bước, từng kiểu kim, khoảng 20 giây mỗi kim</small></span><i>›</i></a>'
    ];
    TIPS.forEach(function (t) {
      cards.push('<h3><span class="ck-k">' + t.k + '</span> ' + esc(t.n) + ' <small>· giống ' + esc(t.like.toLowerCase()) + '</small></h3>' +
        '<div class="ck-tippair"><figure><img src="img/chi/tip-' + t.k + '.webp" alt="" loading="lazy" onerror="this.parentNode.remove()"><figcaption>Ảnh đầu kim</figcaption></figure><figure><img src="img/chi/sym-' + t.k + '.webp" alt="" loading="lazy" onerror="this.parentNode.remove()"><figcaption>Mặt cắt và vết trên mô</figcaption></figure></div>' +
        xsec(t.k) + '<a class="ck-3dlink" href="#/chi-khau/kim/' + t.k + '">🧊 Xem đầu kim 3D và video vào mô ›</a><div class="ck-facts"><span><i>Cạnh cắt</i>' + (t.cut ? '<b style="color:#C25">Có</b>' : '<b style="color:#2E9E5B">Không</b>') + '</span><span><i>Vết trên mô</i>' + esc(t.wound) + '</span></div>' +
        '<p><b>Đi qua mô:</b> ' + esc(t.how) + '.</p><p><b>Dùng cho:</b> ' + esc(t.use) + '.</p>' + (t.note ? '<p class="ck-codes">' + esc(t.note) + '</p>' : ''));
    });
    cards.push('<h3>Bảng so sánh 8 kiểu kim</h3><div class="ck-tiptable">' + TIPS.map(function (t, i) {
      return '<div class="' + (t.cut ? 'cut' : 'rnd') + '" style="--d:' + (i * 0.08) + 's"><img src="img/chi/sym-' + t.k + '.webp" alt="" loading="lazy"><span class="ck-k">' + t.k + '</span><div><b>' + esc(t.n) + '</b><small>Giống ' + esc(t.like.toLowerCase()) + ' · ' + (t.cut ? 'có cạnh cắt' : 'không cắt') + '</small><small><b>' + esc(t.use) + '</b></small></div></div>';
    }).join('') + '</div>');
    cards.push('<h3>Mô nào dùng kim nào?</h3><div class="ck-tissue">' + [
      ['Giác mạc', 'trong suốt, dai', 'Z'], ['Kết mạc', 'mỏng, mềm', 'T · OV · Z'], ['Củng mạc', 'chắc, dày khoảng 1 mm', 'Z · X'], ['Cơ vận nhãn', 'bám vào củng mạc', 'X'], ['Mống mắt', 'nằm sau tiền phòng', 'V (kim thẳng)'], ['Da mi, sụn mi', 'dày, dai', 'R · Y · P']
    ].map(function (r) { return '<div><b>' + r[0] + '</b><small>' + r[1] + '</small><span>' + r[2] + '</span></div>'; }).join('') + '</div><div class="ck-memo">Mô càng dai, càng cần kim có cạnh cắt.</div>');
    return cards;
  }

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
      '<a class="ck-big fc-entry" href="#/chi-khau/the"><span>🃏</span><span><b>Thẻ ghi nhớ</b><small>Lật thẻ, nhớ rồi thì lâu mới hỏi lại. Đã thuộc ' + fcCards().filter(function (c) { return (st.fc[c.id] || 0) >= 3; }).length + '/' + fcCards().length + ' thẻ</small></span><i>›</i></a>' +
      '<a class="ck-big" href="#/chi-khau/kim/Z"><span>🎬</span><span><b>Video 2D: kim đi vào mô thế nào</b><small>Vì sao catalogue vẽ nét đứt, nét liền, chấm</small></span><i>›</i></a>' +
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
  function wireXsec() {
    app.querySelectorAll('.ck-xs').forEach(function (x) {
      function go() { x.classList.remove('lit'); void x.offsetWidth; x.classList.add('lit'); var r = x.querySelector('.ck-xsr'); if (r) r.hidden = false; }
      x.querySelector('.ck-xsb').addEventListener('click', go); x.querySelector('svg').addEventListener('click', go);
    });
  }
  function wireDecoder() {
    wireXsec();
    app.querySelectorAll('.ck-part').forEach(function (b) {
      b.addEventListener('click', function () {
        var out = b.parentNode.nextElementSibling; if (!out) return;
        var cls = b.className.split(' ').filter(function (c) { return /^c\d$/.test(c); })[0];
        out.querySelectorAll('span').forEach(function (x) { x.classList.toggle('show', x.classList.contains(cls) || x.classList.contains('show')); });
        b.classList.add('seen');
      });
    });
  }


  /* ---------- Hiệu ứng: chuỗi đúng, XP bay, pháo giấy, rung khi sai ---------- */
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LET = ['A', 'B', 'C', 'D'];
  function hud(g) { return '<div class="ck-hud"><span class="ck-fire' + (g.streak >= 3 ? ' hot' : '') + '">🔥 <b>' + g.streak + '</b><small>liên tiếp</small></span><span class="ck-xp">⭐ <b id="ck-xpn">' + g.xp + '</b><small>XP</small></span></div>'; }
  function optBtn(attr, val, text, i) { return '<button class="gt-opt ck-opt" style="--d:' + (i * 0.06) + 's" ' + attr + '="' + esc(val) + '"><span class="ck-let">' + LET[i] + '</span><span class="ck-ot">' + esc(text) + '</span></button>'; }
  function confetti(n) {
    if (RM) return;
    var box = document.createElement('div'); box.className = 'ck-conf'; var cols = ['#F2C230', '#D2556B', '#2F78B7', '#2E9E5B', '#7B4FBF', '#F57C00'];
    for (var i = 0; i < (n || 28); i++) { var p = document.createElement('i'); p.style.left = (Math.random() * 100) + '%'; p.style.background = cols[i % cols.length]; p.style.animationDelay = (Math.random() * 0.25) + 's'; p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px'); p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); box.appendChild(p); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 1800);
  }
  function floatXP(btn, txt) {
    if (!btn) return; var f = document.createElement('span'); f.className = 'ck-fly'; f.textContent = txt; btn.appendChild(f); setTimeout(function () { f.remove(); }, 1000);
  }
  function scoreFx(g, ok, btn, right) {
    if (ok) {
      g.streak++; g.best = Math.max(g.best || 0, g.streak); var add = 10 + (g.streak >= 3 ? 5 : 0); g.xp += add;
      if (btn) { btn.classList.add('ck-pop'); floatXP(btn, '+' + add); }
      if (g.streak >= 3 && g.streak % 3 === 0) confetti(22);
    } else {
      g.streak = 0; if (btn) btn.classList.add('ck-shake'); if (right) right.classList.add('ck-glow');
      if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
    }
    var hn = document.getElementById('ck-xpn'); if (hn) { hn.textContent = g.xp; hn.parentNode.classList.add('ck-bump'); }
    var fr = app.querySelector('.ck-fire b'); if (fr) { fr.textContent = g.streak; fr.parentNode.classList.toggle('hot', g.streak >= 3); }
  }
  function cheer(ok, g) {
    var good = ['Chuẩn luôn!', 'Quá đỉnh!', 'Đúng rồi!', 'Nhớ tốt đấy!', 'Chính xác!'], fire = ['Đang vào phom! 🔥', 'Không cản nổi! 🔥', 'Chuỗi đẹp quá! 🔥'];
    if (!ok) return ['Suýt nữa thôi', 'Chưa đúng, xem lý do nhé', 'Không sao, nhớ lần sau'][Math.floor(Math.random() * 3)];
    return (g.streak >= 3 ? fire : good)[Math.floor(Math.random() * (g.streak >= 3 ? fire.length : good.length))];
  }
  function stars(pc) { var n = pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 40 ? 1 : 0; return '<div class="ck-stars">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < n ? 'on' : '') + '" style="--d:' + (0.2 + i * 0.25) + 's">★</span>'; }).join('') + '</div>'; }
  function endBox(pc, big, sub, g) {
    if (pc >= 80) setTimeout(function () { confetti(40); }, 300);
    return '<div class="ck-end">' + stars(pc) + '<div class="ck-endbig ' + (pc >= 80 ? 'hi' : pc >= 60 ? 'mid' : 'lo') + '">' + big + '</div><p>' + sub + '</p>' +
      '<div class="ck-endstats"><span>⭐ <b>' + g.xp + '</b> XP</span><span>🔥 Chuỗi dài nhất <b>' + (g.best || 0) + '</b></span></div></div>';
  }

  /* ---------- Câu hỏi (dùng chung cho bước và kiểm tra cuối) ---------- */
  var Q = null;
  function quizStart(list, mode) { Q = { list: shuffle(list), i: 0, ok: 0, mode: mode, streak: 0, xp: 0, best: 0 }; quizShow(); }
  function quizShow() {
    var q = Q.list[Q.i], back = Q.mode === 'step' ? '#/chi-khau/b/' + L.i : '#/chi-khau';
    var opts = shuffle(q.a.map(function (t, k) { return { t: t, k: k }; }));
    render(head(back, Q.mode === 'step' ? 'Câu hỏi nhanh' : 'Kiểm tra cuối') +
      hud(Q) + '<div class="ck-prog"><i style="width:' + Math.round(Q.i / Q.list.length * 100) + '%"></i><span>' + (Q.i + 1) + '/' + Q.list.length + '</span></div>' +
      '<div class="ck-qcard"><div class="ck-q">' + esc(q.q) + '</div></div><div class="gt-opts ck-opts">' + opts.map(function (o, i) { return optBtn('data-k', o.k, o.t, i); }).join('') + '</div><div id="ck-fb"></div>');
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { quizPick(+b.getAttribute('data-k')); }); });
  }
  function quizPick(k) {
    var q = Q.list[Q.i], ok = k === 0; if (ok) Q.ok++;
    var me = null, rt = null;
    app.querySelectorAll('.gt-opt').forEach(function (b) { var kk = +b.getAttribute('data-k'); b.disabled = true; if (kk === 0) { b.classList.add('k-best'); rt = b; } else if (kk === k) b.classList.add('k-bad'); if (kk === k) me = b; });
    scoreFx(Q, ok, me, rt);
    var last = Q.i + 1 >= Q.list.length;
    document.getElementById('ck-fb').innerHTML = '<div class="gt-res ck-res ' + (ok ? 'k-best' : 'k-bad') + '">' + cheer(ok, Q) + '</div><div class="ck-why">' + esc(q.why) + '</div><button class="btn gt-next" id="ck-n">' + (last ? 'Xem kết quả' : 'Câu tiếp') + '</button>';
    document.getElementById('ck-n').addEventListener('click', function () { Q.i++; if (!last) quizShow(); else quizEnd(); });
    document.getElementById('ck-fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function quizEnd() {
    var pc = Math.round(Q.ok / Q.list.length * 100);
    if (Q.mode === 'step') {
      if (pc >= 60) { st.done[L.i] = true; save(); }
      var nxt = L.i < STEPS.length;
      render(head('#/chi-khau', 'Bước ' + L.i + ' xong') + endBox(pc, Q.ok + '/' + Q.list.length, pc >= 60 ? 'Đã ghi nhận bước này. Giỏi lắm!' : 'Cần đúng ít nhất 60%. Xem lại thẻ rồi làm lại nhé.', Q) +
        '<div class="gt-actions">' + (pc >= 60 && nxt ? '<a class="btn" href="#/chi-khau/b/' + (L.i + 1) + '">Sang bước ' + (L.i + 1) + ' ›</a>' : pc >= 60 ? '<a class="btn" href="#/chi-khau/choi">Chơi "Chọn mã như thật" ›</a>' : '<a class="btn" href="#/chi-khau/b/' + L.i + '?r=' + Date.now() + '">Học lại bước này</a>') + '<a class="btn ghost" href="#/chi-khau">Về lộ trình</a></div>');
    } else {
      st.quiz = Math.max(pc, st.quiz || 0); save();
      render(head('#/chi-khau', 'Kết quả kiểm tra') + endBox(pc, pc + '%', Q.ok + '/' + Q.list.length + ' câu đúng. ' + (pc >= 80 ? 'Anh đã làm chủ phần chỉ khâu! 🏆' : 'Làm lại thêm một lần nữa, mục tiêu 80%.'), Q) +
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
  function playStart() { P = { list: shuffle(CASES).slice(0, 5), i: 0, q: 0, ok: 0, tot: 0, streak: 0, xp: 0, best: 0 }; playCase(); }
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
      hud(P) + '<div class="ck-prog"><i style="width:' + Math.round((P.i * 5 + P.q) / (P.list.length * 5) * 100) + '%"></i><span>Ca ' + (P.i + 1) + '/' + P.list.length + '</span></div>' +
      '<div class="gt-sit" style="--gc:#2F78B7"><div class="gt-tag">🩺 Bác sĩ · ca ' + esc(c.op) + '</div><p>"' + esc(c.say) + '"</p></div>' +
      '<div class="ck-trail">' + P.ans.map(function (a) { return '<span class="' + (a.ok ? 'ok' : 'no') + '">' + esc(a.v) + '</span>'; }).join('') + '<span class="q">?</span></div>' +
      '<div class="ck-q">' + q.t + '</div><div class="gt-opts ck-opts">' + q.opts.map(function (o, i) { return optBtn('data-v', o, o, i); }).join('') + '</div><div id="ck-fb"></div>');
    app.querySelectorAll('.gt-opt').forEach(function (b) { b.addEventListener('click', function () { playPick(b.getAttribute('data-v')); }); });
  }
  function playPick(v) {
    var q = P.qs[P.q], ok = v === q.right; P.tot++; if (ok) P.ok++;
    P.ans.push({ v: q.right, ok: ok });
    var me = null, rt = null;
    app.querySelectorAll('.gt-opt').forEach(function (b) { var vv = b.getAttribute('data-v'); b.disabled = true; if (vv === q.right) { b.classList.add('k-best'); rt = b; } else if (vv === v) b.classList.add('k-bad'); if (vv === v) me = b; });
    scoreFx(P, ok, me, rt);
    var lastQ = P.q + 1 >= P.qs.length;
    document.getElementById('ck-fb').innerHTML = '<div class="gt-res ck-res ' + (ok ? 'k-best' : 'k-bad') + '">' + (ok ? cheer(true, P) : 'Đáp án: ' + esc(q.right)) + '</div><div class="ck-why">' + esc(q.why) + '</div><button class="btn gt-next" id="ck-n">' + (lastQ ? 'Xem mã' : 'Câu tiếp') + '</button>';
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
      '<p class="ck-arrow">↓ 5 câu trả lời dẫn đến mã</p><div class="ck-reveal">' + codeCard(c.code) + '</div>' +
      '<div class="ck-say"><b>Nói với bác sĩ:</b> "Dạ anh dùng ' + c.code + ' ạ, ' + esc(CODES[c.code][0] + ' ' + (MAT_OF[CODES[c.code][1]] === 'PGA' ? 'PGA' : MAT_OF[CODES[c.code][1]].toLowerCase())) + ', kim ' + esc(tipName(CODES[c.code][3]).toLowerCase().replace('kim ', '')) + ' cong ' + esc(curveName(CODES[c.code][5])) + '."</div>' +
      '<button class="btn gt-next" id="ck-n">' + (last ? 'Xem kết quả' : 'Ca tiếp theo') + '</button>');
    wireDecoder();
    document.getElementById('ck-n').addEventListener('click', function () { if (!last) { P.i++; playCase(); } else playEnd(); });
  }
  function playEnd() {
    var pc = Math.round(P.ok / P.tot * 100); st.play = Math.max(pc, st.play || 0); save();
    render(head('#/chi-khau', 'Kết quả chọn mã') + endBox(pc, pc + '%', P.ok + '/' + P.tot + ' câu đúng trong 5 ca.', P) +
      '<div class="gt-key"><div><span>Nhớ thứ tự 5 câu</span><b>Mô – Chất liệu – Cỡ – Mũi – Cong</b>. Trả lời xong 5 câu là tra được mã.</div></div>' +
      '<div class="gt-actions"><a class="btn" href="#/chi-khau/choi?r=' + Date.now() + '">Chơi 5 ca khác</a><a class="btn ghost" href="#/chi-khau">Về lộ trình</a></div>');
  }


  /* ---------- Thẻ ghi nhớ (lật thẻ, nhớ rồi thì lâu mới hỏi lại) ---------- */
  if (!st.fc) st.fc = {};
  var FCG = [['all', 'Tất cả', '🃏'], ['mat', 'Chất liệu', '🧵'], ['size', 'Cỡ chỉ', '📏'], ['tip', 'Mũi kim', '📍'], ['cv', 'Độ cong', '🪝'], ['code', 'Mã chỉ', '🔢'], ['rule', 'Quy tắc', '💡']];
  function fcCards() {
    var out = [];
    MAT.forEach(function (m) { out.push({ id: 'm-' + m.id, g: 'mat', f: '<img class="fc-img" src="' + m.img + '" alt=""><b class="fc-big">' + esc(m.n) + '</b><small>Dùng làm gì? Tự tiêu không?</small>', b: '<b class="fc-mid">' + esc(m.n) + '</b><p>Giống ' + esc(m.like.toLowerCase()) + '</p><p><b>' + esc(m.job) + '</b></p><p>' + (m.tieu ? '<b class="ck-yes">Tự tiêu</b>' : 'Không tiêu') + ' · ' + esc(m.why) + '</p><p class="ck-codes">' + esc(m.codes) + '</p>' }); });
    SIZES.forEach(function (z) { if (['4-0', '6-0', '8-0', '10-0'].indexOf(z[0]) < 0) return; out.push({ id: 's-' + z[0], g: 'size', f: '<b class="fc-huge">' + z[0] + '</b><small>Dày bao nhiêu? Dùng khâu gì?</small>', b: '<b class="fc-mid">' + z[0] + ' = ' + String(z[1]).replace('.', ',') + ' mm</b><p>' + esc(z[2]) + '</p><p class="ck-codes">Số càng lớn, sợi càng mảnh</p>' }); });
    TIPS.forEach(function (t) { out.push({ id: 't-' + t.k, g: 'tip', f: '<img class="fc-img" src="img/chi/tip-' + t.k + '.webp" alt="" onerror="this.remove()"><b class="fc-huge">' + t.k + '</b><small>Kim gì? Dùng cho mô nào?</small>', b: '<b class="fc-mid">' + esc(t.n) + '</b><p>Giống ' + esc(t.like.toLowerCase()) + '</p><p>' + esc(t.how) + '</p><p><b>' + esc(t.use) + '</b></p>' }); });
    CURVES.forEach(function (c) { out.push({ id: 'c-' + c.k, g: 'cv', f: '<b class="fc-huge">' + c.k + '</b><small>Chữ thứ hai trong mã kim. Cong bao nhiêu?</small>', b: curveSVG(c) + '<b class="fc-mid">' + esc(c.n) + '</b><p>' + esc(c.use) + '</p><p class="ck-codes">' + esc(c.ex) + '</p>' }); });
    Object.keys(CODES).forEach(function (k) { var s = CODES[k]; out.push({ id: 'k-' + k, g: 'code', f: '<b class="fc-huge">' + k + '</b><small>Chỉ gì? Kim gì? Dùng khâu gì?</small>', b: '<b class="fc-mid">' + k + ' · ' + esc(s[0] + ' ' + s[1]) + '</b><p>' + esc(tipName(s[3])) + ', ' + esc(curveName(s[5])) + ', dài ' + esc(s[4]) + '</p><p><b>' + esc(s[8]) + '</b></p><p class="ck-codes">Mã kim ' + esc(s[7]) + '</p>' }); });
    [['Chất liệu duy nhất tự tiêu?', 'PGA'], ['Mô mềm dùng kim gì? Mô dai dùng kim gì?', 'Mô mềm: kim tròn (tách mô, ít rò). Mô dai: kim có cạnh cắt.'], ['10-0 và 8-0, sợi nào mảnh hơn?', '10-0. Nhiều số 0 hơn thì mảnh hơn.'], ['5 câu hỏi chọn mã, theo thứ tự?', 'Mô → Chất liệu → Cỡ → Mũi kim → Độ cong'], ['Độ cong phổ biến nhất?', '3/8 vòng (E): 117/187 mã'], ['Mũi kim phổ biến nhất?', 'Hình thang (Z): 79/187 mã'], ['Chữ thứ nhất và thứ hai trong mã kim là gì?', 'Chữ 1: mũi kim. Chữ 2: độ cong. Ví dụ ZE06-14.'], ['Vì sao chỉ liền kim đi qua mô êm?', 'Chỉ nằm trong lỗ laser ở đuôi kim, không có hai lớp chỉ gập đôi.']].forEach(function (r, i) {
      out.push({ id: 'r-' + i, g: 'rule', f: '<b class="fc-q">' + esc(r[0]) + '</b>', b: '<b class="fc-mid">' + esc(r[1]) + '</b>' });
    });
    return out;
  }
  function fcHome() {
    var all = fcCards(), m = all.filter(function (c) { return (st.fc[c.id] || 0) >= 3; }).length;
    render(head('#/chi-khau', 'Thẻ ghi nhớ') +
      '<div class="ck-hero fc-hero"><div><b>' + all.length + ' thẻ · đã thuộc ' + m + '</b><p>Chạm thẻ để lật. Nhớ rồi thì thẻ đó lâu mới quay lại. Chưa nhớ thì thẻ quay lại ngay trong lượt.</p></div><div class="ck-ring">' + Math.round(m / all.length * 100) + '%</div></div>' +
      '<div class="fc-groups">' + FCG.map(function (g) {
        var cs = g[0] === 'all' ? all : all.filter(function (c) { return c.g === g[0]; }), mm = cs.filter(function (c) { return (st.fc[c.id] || 0) >= 3; }).length;
        return '<a class="fc-g" href="#/chi-khau/the/' + g[0] + '"><span>' + g[2] + '</span><b>' + g[1] + '</b><small>' + mm + '/' + cs.length + ' đã thuộc</small><i style="--p:' + Math.round(mm / cs.length * 100) + '%"></i></a>';
      }).join('') + '</div>');
  }
  var F = null;
  function fcStart(g) {
    var all = fcCards().filter(function (c) { return g === 'all' || c.g === g; });
    var q = shuffle(all).sort(function (a, b) { return (st.fc[a.id] || 0) - (st.fc[b.id] || 0); }).slice(0, 10);
    F = { g: g, q: q, n: q.length, known: 0, again: 0, streak: 0, xp: 0, best: 0 }; fcShow();
  }
  function fcShow() {
    if (!F.q.length) return fcEnd();
    var c = F.q[0], done = F.n - F.q.length, box = st.fc[c.id] || 0;
    render(head('#/chi-khau/the', 'Thẻ ghi nhớ') + hud(F) +
      '<div class="ck-prog"><i style="width:' + Math.round(done / F.n * 100) + '%"></i><span>Còn ' + F.q.length + ' thẻ</span></div>' +
      '<div class="fc-wrap"><div class="fc-card" id="fc"><div class="fc-face fc-front">' + c.f + '<em class="fc-hint">Chạm để lật</em><span class="fc-box">' + '●'.repeat(box) + '○'.repeat(Math.max(0, 5 - box)) + '</span></div><div class="fc-face fc-back">' + c.b + '</div></div></div>' +
      '<div class="fc-btns" id="fc-btns" hidden><button class="btn fc-no" id="fc-no">😅 Chưa nhớ</button><button class="btn fc-yes" id="fc-yes">👍 Nhớ rồi</button></div>' +
      '<p class="ck-src fc-tip">Mẹo: lật xong vuốt phải là "Nhớ rồi", vuốt trái là "Chưa nhớ".</p>');
    var card = document.getElementById('fc'), btns = document.getElementById('fc-btns'), x0 = null;
    function flip() { card.classList.toggle('flipped'); btns.hidden = !card.classList.contains('flipped'); }
    card.addEventListener('click', flip);
    card.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', function (e) { if (x0 == null || !card.classList.contains('flipped')) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (dx > 60) fcAns(true); else if (dx < -60) fcAns(false); });
    document.getElementById('fc-yes').addEventListener('click', function (e) { e.stopPropagation(); fcAns(true); });
    document.getElementById('fc-no').addEventListener('click', function (e) { e.stopPropagation(); fcAns(false); });
  }
  function fcAns(ok) {
    var c = F.q.shift(), card = document.getElementById('fc');
    if (ok) { st.fc[c.id] = Math.min(5, (st.fc[c.id] || 0) + 1); F.known++; }
    else { st.fc[c.id] = 0; F.again++; F.q.splice(Math.min(2, F.q.length), 0, c); }
    save(); scoreFx(F, ok, null, null);
    if (card && !RM) { card.classList.add(ok ? 'fc-out-r' : 'fc-out-l'); setTimeout(fcShow, 260); } else fcShow();
  }
  function fcEnd() {
    var pc = F.known + F.again ? Math.round(F.known / (F.known + F.again) * 100) : 100;
    render(head('#/chi-khau/the', 'Xong lượt thẻ') + endBox(pc, F.n + ' thẻ', 'Nhớ ngay ' + F.known + ' lần, lật lại ' + F.again + ' lần.', F) +
      '<div class="gt-actions"><a class="btn" href="#/chi-khau/the/' + F.g + '?r=' + Date.now() + '">Lượt 10 thẻ nữa</a><a class="btn ghost" href="#/chi-khau/the">Chọn nhóm khác</a></div>');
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

  /* ---------- Video 2D: kim đi vào mô và để lại vết thế nào ---------- */
  /* Vết trên mô vẽ theo ô "Vết rách trên mô" của catalogue: d = vòng đứt nét (rx, ry), c = nét liền (vết cắt), t = vạch nhỏ ở đầu nét */
  var MK = {
    Z: { rx: 1, ry: 0.85, c: [[-1.25, -0.12, 0, 0.12], [1.25, -0.12, 0, 0.12], [0, 0.12, 0, 0.36]] },
    X: { rx: 1, ry: 1, c: [[-1, 0, 1, 0], [0, -0.14, 0, 0.14]], t: [[-1, 0], [1, 0]] },
    R: { rx: 1, ry: 0.95, c: [[0, 0.05, -1.2, -0.62], [0, 0.05, 1.2, -0.62], [0, 0.05, 0, 1.15]] },
    V: { rx: 1.05, ry: 0.8, c: [[0, 0.1, -0.95, -0.45], [0, 0.1, 0.95, -0.45], [0, 0.1, 0, 0.85]] },
    P: { rx: 1.1, ry: 0.7, c: [[-1.05, 0.1, 1.05, 0.1], [0, 0.1, 0, 0.28]], t: [[-1.05, 0.1], [1.05, 0.1]] },
    Y: { rx: 0.9, ry: 0.9, c: [[0, 0.05, -0.22, -0.17], [0, 0.05, 0.22, -0.17], [0, 0.05, 0, 0.32]] },
    T: { rx: 1, ry: 1, c: [] },
    OV: { rx: 0.95, ry: 1, c: [] }
  };
  var KORDER = ['Z', 'X', 'R', 'V', 'P', 'Y', 'OV', 'T'];
  var PH = [
    [0, 3, 'Đây là đầu kim'], [3, 5.5, 'Kim tiến tới mặt mô'], [5.5, 8, 'Mũi kim chọc thủng'], [8, 11, 'Cạnh cắt rạch mô'],
    [11, 14.5, 'Thân kim đẩy mô giãn ra'], [14.5, 18, 'Kim đi qua, mô co lại'], [18, 23, 'Vết còn lại = hình catalogue']
  ];
  var DUR = 23;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  function phaseOf(t) { for (var i = PH.length - 1; i >= 0; i--) if (t >= PH[i][0]) return i; return 0; }
  function capOf(T, i) {
    var cut = T.cut, w = T.k === 'Y' ? 'ba cạnh cắt rất nhỏ ở mũi' : 'cạnh cắt';
    return [
      '<b>' + T.k + ' · ' + esc(T.n) + '</b>, giống ' + esc(T.like.toLowerCase()) + '. Đây là mặt cắt thân kim, như thái ngang một lát.' + (cut ? ' Nét <b class="r">đỏ</b> là ' + w + '.' : ' Kim này <b class="g">không có cạnh cắt</b>, chỉ có mũi nhọn.'),
      'Hình trên: nhìn ngang, kim cong tiến tới da. Hình dưới: nhìn thẳng từ trên xuống, đúng chỗ kim sắp đâm vào.',
      'Mũi kim nhọn chọc một <b>chấm</b> nhỏ trên mặt mô. Kim nào cũng có bước này.',
      cut ? (T.k === 'Y' ? 'Ba cạnh cắt nhỏ ở mũi rạch <b>ba đường rất ngắn</b> chụm vào một điểm. Đây là <b>nét liền</b>: mô bị cắt đứt thật.' : 'Kim đi sâu hơn, ' + w + ' <b>rạch đứt</b> mô theo các đường đỏ. Đây là <b>nét liền</b> trong hình catalogue.') : 'Kim tròn <b class="g">không rạch</b> gì cả. Nó chỉ chuẩn bị đẩy mô sang hai bên.',
      'Thân kim to hơn mũi kim, nên khi chui qua nó <b>đẩy mô giãn ra</b> thành một vòng (các sợi mô bị đẩy cong). Mô chỉ bị giãn, <b>không bị đứt</b>. Vòng này là <b>nét đứt</b> trong catalogue.',
      'Thân kim đã đi qua. Mô có độ đàn hồi nên <b>co lại</b>, vòng giãn khép gần hết. ' + (cut ? 'Riêng chỗ bị cắt thì <b>không liền lại ngay</b>: vết cắt còn đó.' : 'Không có vết cắt nào, chỉ còn <b>một chấm</b>, nên lỗ kim tự khép, ít rò.'),
      'Vẽ lại tất cả lên một hình là ra ô <b>"Vết rách trên mô"</b>: <b>nét đứt</b> là chỗ thân kim đi qua làm mô giãn ra; <b>nét liền</b> là chỗ bị cắt đứt; <b>chấm</b> là chỗ mũi kim chọc. Vết của kim ' + T.k + ': ' + esc(T.wound.toLowerCase()) + '.'
    ][i];
  }
  function line(x1, y1, x2, y2, cls, extra) { return '<line class="' + cls + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"' + (extra || '') + '/>'; }
  function markSVG(k, cx, cy, s, pCut, pRing, ringScale, ringOp, dotOp) {
    var m = MK[k], h = '';
    if (ringOp > 0.01) h += '<ellipse class="kv-ring" cx="' + cx + '" cy="' + cy + '" rx="' + (m.rx * s * ringScale).toFixed(1) + '" ry="' + (m.ry * s * ringScale).toFixed(1) + '" style="opacity:' + ringOp.toFixed(2) + '"/>';
    m.c.forEach(function (c) {
      if (pCut <= 0.01) return;
      var x2 = c[0] + (c[2] - c[0]) * pCut, y2 = c[1] + (c[3] - c[1]) * pCut;
      h += line(cx + c[0] * s, cy + c[1] * s, cx + x2 * s, cy + y2 * s, 'kv-cut');
    });
    if (m.t && pCut > 0.98) m.t.forEach(function (p) { h += line(cx + p[0] * s, cy + p[1] * s - 6, cx + p[0] * s, cy + p[1] * s + 6, 'kv-cut thin'); });
    if (dotOp > 0.01) h += '<circle class="kv-dot" cx="' + cx + '" cy="' + cy + '" r="5" style="opacity:' + dotOp.toFixed(2) + '"/>';
    return h;
  }
  function fibers(cx, cy, push, rx, ry) {
    /* Sợi mô nằm ngang; quanh lỗ kim bị đẩy cong ra xa tâm */
    var h = '';
    for (var y = 132; y <= 318; y += 12) {
      var d = 'M24 ' + y, dy0 = y - cy;
      for (var x = 24; x <= 336; x += 8) {
        var dx = (x - cx) / (rx * 1.6), dyn = dy0 / (ry * 1.6), r2 = dx * dx + dyn * dyn;
        var off = push * Math.exp(-r2) * (dy0 === 0 ? 0 : (dy0 > 0 ? 1 : -1)) * Math.min(1, Math.abs(dy0) / 10 + 0.3);
        d += ' L' + x + ' ' + (y + off).toFixed(1);
      }
      h += '<path class="kv-fib" d="' + d + '"/>';
    }
    return h;
  }
  function frame(k, t) {
    var T = TIPS.filter(function (x) { return x.k === k; })[0], m = MK[k], i = phaseOf(t);
    var cx = 180, cy = 228, s = 58;
    /* Hình trên: nhìn ngang. Kim cong quay quanh tâm C, mũi kim đi theo cung tròn */
    var th = t < 3 ? 215 : t < 5.5 ? 215 - 45.5 * seg(t, 3, 5.5) : t < 8 ? 169.5 - 19.5 * seg(t, 5.5, 8) : t < 11 ? 150 - 20 * seg(t, 8, 11) : t < 14.5 ? 130 - 30 * seg(t, 11, 14.5) : t < 18 ? 100 - 85 * seg(t, 14.5, 18) : 15;
    var C = [220, 70], R = 44, a0 = th * Math.PI / 180, a1 = (th + 135) * Math.PI / 180;
    var tip = [C[0] + R * Math.cos(a0), C[1] + R * Math.sin(a0)], tail = [C[0] + R * Math.cos(a1), C[1] + R * Math.sin(a1)];
    var side = '<rect x="14" y="10" width="332" height="104" rx="12" class="kv-sky"/>' +
      '<path class="kv-needle" d="M' + tail[0].toFixed(1) + ' ' + tail[1].toFixed(1) + ' A' + R + ' ' + R + ' 0 0 0 ' + tip[0].toFixed(1) + ' ' + tip[1].toFixed(1) + '"/>' +
      '<path class="kv-thread" d="M' + tail[0].toFixed(1) + ' ' + tail[1].toFixed(1) + ' Q ' + (tail[0] + 30).toFixed(1) + ' ' + (tail[1] - 8).toFixed(1) + ' 346 34"/><circle class="kv-tip" cx="' + tip[0].toFixed(1) + '" cy="' + tip[1].toFixed(1) + '" r="3.2"/>' +
      '<rect x="14" y="78" width="332" height="36" class="kv-skin"/><line x1="14" y1="78" x2="346" y2="78" class="kv-surf"/>' +
      '<line x1="180" y1="78" x2="180" y2="122" class="kv-sight"/><text x="22" y="28" class="kv-lb">Nhìn ngang</text><text x="22" y="108" class="kv-lb2">mô (da, giác mạc…)</text>';
    /* Hình dưới: nhìn từ trên xuống chỗ kim đâm */
    var pCut = T.cut ? (t < 8 ? 0 : seg(t, 8, 10.6)) : 0;
    var grow = t < 11 ? 0 : t < 14.5 ? seg(t, 11, 14) : t < 18 ? 1 - seg(t, 14.5, 17.4) : 0;
    var ringScale = t < 5.5 ? 0 : t < 11 ? 0.18 + 0.12 * seg(t, 5.5, 11) : t < 14.5 ? 0.3 + 0.7 * seg(t, 11, 14) : t < 18 ? 1 - 0.82 * seg(t, 14.5, 17.4) : 1;
    var ringOp = t < 5.5 ? 0 : t < 18 ? 1 : 0.35 + 0.65 * seg(t, 18, 19.5);
    var dotOp = t < 5.5 ? 0 : 1;
    var top = '<rect x="14" y="122" width="332" height="204" rx="12" class="kv-tis"/>' + fibers(cx, cy, 22 * grow, m.rx * s, m.ry * s) +
      '<text x="22" y="142" class="kv-lb">Nhìn từ trên xuống chỗ kim đâm</text>';
    if (t < 3) {
      var sc = 1.5 * (0.6 + 0.4 * seg(t, 0, 1.2));
      top += '<g transform="translate(' + cx + ' ' + cy + ') scale(' + sc.toFixed(2) + ')" class="kv-xs' + (Math.floor(t * 2) % 2 ? ' blink' : '') + '">' + XS[k] + '</g>';
    } else {
      if (t < 5.5) { var sh = 0.15 + 0.2 * seg(t, 3, 5.5); top += '<g transform="translate(' + cx + ' ' + cy + ') scale(' + sh.toFixed(2) + ')" class="kv-shadow">' + XS[k] + '</g>'; }
      if (t >= 5.5 && t < 8) top += '<circle class="kv-ripple" cx="' + cx + '" cy="' + cy + '" r="' + (6 + 26 * ((t - 5.5) % 1.2) / 1.2).toFixed(1) + '" style="opacity:' + (1 - ((t - 5.5) % 1.2) / 1.2).toFixed(2) + '"/>';
      top += markSVG(k, cx, cy, s, pCut, 1, ringScale, ringOp, dotOp);
      if (grow > 0.02) { var bs = (m.rx * s * 2 * 0.9 / 92) * grow; top += '<g transform="translate(' + cx + ' ' + cy + ') scale(' + bs.toFixed(3) + ')" class="kv-body">' + XS[k] + '</g>'; }
      if (t >= 18) {
        var lx = cx + m.rx * s + 4, ly = cy - m.ry * s * 0.7;
        top += '<g class="kv-legend" style="opacity:' + seg(t, 18.6, 19.6).toFixed(2) + '">' +
          '<path d="M' + (cx + m.rx * s * 0.72) + ' ' + (cy - m.ry * s * 0.72) + ' L' + (lx + 18) + ' ' + (ly - 26) + '" class="kv-ptr"/><text x="' + (lx + 20) + '" y="' + (ly - 28) + '" class="kv-lt">nét đứt</text><text x="' + (lx + 20) + '" y="' + (ly - 15) + '" class="kv-ls">mô giãn ra</text>' +
          (m.c.length ? '<path d="M' + (cx + m.c[0][2] * s * 0.6) + ' ' + (cy + m.c[0][3] * s * 0.6) + ' L' + (cx - m.rx * s - 22) + ' ' + (cy + m.ry * s + 20) + '" class="kv-ptr"/><text x="' + (cx - m.rx * s - 64) + '" y="' + (cy + m.ry * s + 34) + '" class="kv-lt r">nét liền</text><text x="' + (cx - m.rx * s - 64) + '" y="' + (cy + m.ry * s + 47) + '" class="kv-ls">mô bị cắt</text>'
            : '<path d="M' + cx + ' ' + (cy + 6) + ' L' + (cx - 70) + ' ' + (cy + m.ry * s + 22) + '" class="kv-ptr"/><text x="' + (cx - 112) + '" y="' + (cy + m.ry * s + 36) + '" class="kv-lt">chấm</text><text x="' + (cx - 112) + '" y="' + (cy + m.ry * s + 49) + '" class="kv-ls">mũi kim chọc</text>') + '</g>';
      }
    }
    return '<svg viewBox="0 0 360 336" class="kv-svg" role="img" aria-label="Kim ' + esc(T.n) + ' đi vào mô">' + side + top + '</svg>';
  }
  var K = null;
  function kimPage(k, auto) {
    if (KORDER.indexOf(k) < 0) k = 'Z';
    var T = TIPS.filter(function (x) { return x.k === k; })[0];
    if (K && K.raf) cancelAnimationFrame(K.raf);
    if (K && K.k3) K.k3.stop();
    K = { k: k, t: 0, play: true, speed: 1, last: 0, raf: 0, auto: !!auto, ph: -1 };
    render(head('#/chi-khau/b/4', 'Kim đi vào mô thế nào') +
      '<div class="kv-pick">' + KORDER.map(function (x) { var tt = TIPS.filter(function (y) { return y.k === x; })[0]; return '<a href="#/chi-khau/kim/' + x + '" class="' + (x === k ? 'on ' : '') + (tt.cut ? 'cut' : 'rnd') + '">' + x + '</a>'; }).join('') + '</div>' +
      '<div class="k3-card"><div class="k3-head"><b>🧊 Đầu kim ' + k + ' · 3D</b><small>Kéo để xoay</small></div><canvas id="k3" class="k3-cv" aria-label="Mô hình 3D đầu kim ' + esc(T.n) + '"></canvas>' +
      (T.cut ? '<button class="k3-cutbtn" id="k3-cut">🔴 Chạm để hiện cạnh cắt</button>' : '<button class="k3-cutbtn g" id="k3-cut">🔍 Chạm xem kim này có cạnh cắt không</button>') +
      '<div class="k3-btns"><button data-v="front">👁 Thẳng mũi kim</button><button data-v="bevel">◇ Mặt vát</button><button data-v="side">◠ Nhìn ngang</button><button data-v="spin">⟳ Xoay</button></div>' +
      '<p class="k3-note" id="k3-note">Kéo để xoay, tự đoán xem cạnh cắt nằm ở đâu rồi mới chạm nút.</p><ul class="k3-help"><li><b>Thẳng mũi kim</b>: nhìn dọc trục từ mũi vào, thấy đúng ô <b>Kí hiệu</b> của catalogue (mặt lõm ở trên, mặt lồi ở dưới).</li><li><b>Mặt vát</b>: các mặt phẳng nghiêng ở đoạn mũi kim; hai mặt vát gặp nhau tạo thành cạnh cắt.</li><li><b>Mặt lõm</b> là phía trong cung kim, <b>mặt lồi</b> là phía ngoài.</li></ul></div>' +
      '<h2 class="gt-h2">🎬 Video 2D: kim đi vào mô</h2>' +
      '<div class="kv-stage" id="kv-stage">' + frame(k, 0) + '</div>' +
      '<div class="kv-cap" id="kv-cap"></div>' +
      '<div class="kv-bar"><button id="kv-play" class="kv-b" aria-label="Phát hoặc dừng">⏸</button><input id="kv-seek" type="range" min="0" max="' + (DUR * 10) + '" value="0" aria-label="Tua"><button id="kv-spd" class="kv-b sm">1×</button></div>' +
      '<div class="kv-chips">' + PH.map(function (p, i) { return '<button data-ph="' + i + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="kv-key"><h3>Đọc ô "Vết rách trên mô" của catalogue</h3><div class="kv-keyrow"><img src="img/chi/sym-' + k + '.webp" alt="Ký hiệu và vết rách trên mô của ' + esc(T.n) + '"><ul>' +
      '<li><svg viewBox="0 0 40 20"><ellipse cx="20" cy="10" rx="16" ry="8" class="kv-ring"/></svg><span><b>Nét đứt</b>: chỗ thân kim đi qua, mô bị đẩy giãn ra rồi co lại. Mô <b>không đứt</b>.</span></li>' +
      '<li><svg viewBox="0 0 40 20"><line x1="4" y1="10" x2="36" y2="10" class="kv-cut"/></svg><span><b>Nét liền</b>: chỗ cạnh cắt rạch đứt mô. Vết này còn lại sau khi kim đi qua.</span></li>' +
      '<li><svg viewBox="0 0 40 20"><circle cx="20" cy="10" r="5" class="kv-dot"/></svg><span><b>Chấm</b>: chỗ mũi kim chọc. Kim tròn (T, OV) chỉ có chấm.</span></li></ul></div>' +
      '<p class="kv-why"><b>Vì sao bác sĩ quan tâm?</b> Nét liền càng ngắn, vết kim càng nhỏ, mô càng dễ kín. Mô mềm cần kín nước (kết mạc) thì chọn kim tròn; mô dai (da mi, củng mạc) phải có cạnh cắt mới đi qua được.</p></div>' +
      '<div class="kv-nav">' + (KORDER.indexOf(k) > 0 ? '<a class="btn ghost" href="#/chi-khau/kim/' + KORDER[KORDER.indexOf(k) - 1] + '">‹ Kim trước</a>' : '<span></span>') +
      (KORDER.indexOf(k) < KORDER.length - 1 ? '<a class="btn" href="#/chi-khau/kim/' + KORDER[KORDER.indexOf(k) + 1] + '">Kim sau ›</a>' : '<a class="btn" href="#/chi-khau/b/4">Về bước 4</a>') + '</div>' +
      '<p class="ck-src">Hình vết trên mô vẽ theo ' + SRC + '. Kim không cạnh cắt chỉ tách mô, không cắt mô; kim đầu thìa giúp tách và giữ lớp mô (EyeWiki, Comprehensive Suture Guide).</p>');
    var stage = document.getElementById('kv-stage'), cap = document.getElementById('kv-cap'), seek = document.getElementById('kv-seek'), pb = document.getElementById('kv-play');
    function draw() {
      stage.innerHTML = frame(K.k, K.t); seek.value = Math.round(K.t * 10);
      var i = phaseOf(K.t);
      if (i !== K.ph) {
        K.ph = i; cap.innerHTML = '<span class="kv-no">Bước ' + (i + 1) + '/' + PH.length + ' · ' + PH[i][2] + '</span><p>' + capOf(T, i) + '</p>';
        [].forEach.call(document.querySelectorAll('.kv-chips button'), function (b) { b.classList.toggle('on', +b.getAttribute('data-ph') === i); b.classList.toggle('done', +b.getAttribute('data-ph') < i); });
      }
    }
    function tick(now) {
      if (!document.getElementById('kv-stage') || K.stage !== stage) return;
      if (K.play) {
        if (K.last) K.t += Math.min(0.1, (now - K.last) / 1000) * K.speed;
        if (K.t >= DUR) {
          if (K.auto) { var n = KORDER.indexOf(K.k) + 1; if (n < KORDER.length) { location.hash = '#/chi-khau/kim/' + KORDER[n] + '?auto'; return; } K.t = DUR; K.play = false; window.__kvDone = true; }
          else { K.t = DUR; K.play = false; pb.textContent = '↻'; }
        }
        draw();
      }
      K.last = now; K.raf = requestAnimationFrame(tick);
    }
    K.stage = stage;
    if (RM && !auto) { K.play = false; K.t = PH[0][0]; pb.textContent = '▶'; }
    pb.onclick = function () { if (K.t >= DUR) K.t = 0; K.play = !K.play; pb.textContent = K.play ? '⏸' : '▶'; K.last = 0; draw(); };
    seek.oninput = function () { K.t = +seek.value / 10; K.play = false; pb.textContent = '▶'; draw(); };
    document.getElementById('kv-spd').onclick = function () { K.speed = K.speed === 1 ? 0.5 : 1; this.textContent = K.speed === 1 ? '1×' : '0,5×'; };
    [].forEach.call(document.querySelectorAll('.kv-chips button'), function (b) { b.onclick = function () { K.t = PH[+b.getAttribute('data-ph')][0] + 0.01; K.play = true; pb.textContent = '⏸'; K.last = 0; draw(); }; });
    window.__kvSeek = function (t) { K.play = false; K.t = t; draw(); };
    draw(); K.raf = requestAnimationFrame(tick);
    if (window.Kim3D) {
      K.k3 = window.Kim3D.mount(document.getElementById('k3'), k);
      [].forEach.call(document.querySelectorAll('.k3-btns button'), function (b) { b.onclick = function () { K.k3[b.getAttribute('data-v')](); }; });
      var cb = document.getElementById('k3-cut'), note = document.getElementById('k3-note');
      cb.onclick = function () {
        var on = K.k3.cut();
        cb.classList.toggle('on', on);
        if (T.cut) {
          cb.textContent = on ? '🙈 Ẩn cạnh cắt' : '🔴 Chạm để hiện cạnh cắt';
          note.innerHTML = on ? 'Đường <b class="r">đỏ</b> là cạnh cắt' + (k === 'Y' ? ', ba cạnh rất ngắn chỉ ở ngay mũi kim' : ', chạy từ mũi kim dọc theo đoạn mũi') + '. Đây là chỗ kim rạch mô khi đi qua. Bấm "Thẳng mũi kim" để so với ô <b>Kí hiệu</b>.' : 'Kéo để xoay, tự đoán xem cạnh cắt nằm ở đâu rồi mới chạm nút.';
        } else {
          cb.textContent = on ? '✅ Không có cạnh cắt' : '🔍 Chạm xem kim này có cạnh cắt không';
          note.innerHTML = on ? 'Kim này <b class="g">không có cạnh cắt</b>: chỉ có mũi nhọn, đẩy mô sang hai bên rồi mô tự khép lại.' : 'Kéo để xoay, tự đoán xem kim này có cạnh cắt không rồi mới chạm nút.';
        }
      };
      window.__k3 = K.k3;
    }
  }

  function route(h) {
    var p = String(h || '').split('?')[0].split('/').filter(Boolean);
    if (p[0] === 'b' && p[1]) return stepStart(+p[1]);
    if (p[0] === 'choi') return playStart();
    if (p[0] === 'kiem-tra') return quizStart(shuffle([].concat.apply([], STEPS.map(function (s) { return s.quiz; }))).slice(0, 12), 'final');
    if (p[0] === 'bang') return map();
    if (p[0] === 'kim') return kimPage(p[1], /\?auto/.test(h));
    if (p[0] === 'the') return p[1] ? fcStart(p[1]) : fcHome();
    home();
  }
  window.ChiKhau = { route: route };
})();
