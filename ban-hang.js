/* Tab Bán hàng (bản xem trước): thông điệp theo sản phẩm, bán theo ca mổ, xử lý tình huống, hướng bán, luyện tình huống.
   Chỉ dùng nội dung được công khai: không giá thầu, thị phần, doanh số, tên hay giá đối thủ. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function render(h) { app.innerHTML = h; window.scrollTo(0, 0); }
  function back(href, title) { return '<div class="pg-head"><a class="icon-btn" href="' + href + '" aria-label="Quay lại">‹</a><h1 class="pg-title">' + esc(title) + '</h1></div>'; }

  var WHO = { bs: ['Bác sĩ', '#2F78B7'], duoc: ['Khoa Dược, Vật tư', '#D9822B'], kn: ['Khiếu nại', '#E0483E'], moi: ['Khách mới', '#23956A'] };

  /* ---------- Thông điệp theo nhóm sản phẩm ---------- */
  var MSG = [
    { id: 'dao', name: 'Dao phẫu thuật nhãn khoa', color: '#2F78B7', line: 'Đáng giá hơn', who: 'Bác sĩ phẫu thuật',
      say: 'Độ sắc ổn định từ ca đầu đến ca cuối, đường rạch tự đóng, không chói dưới kính hiển vi.',
      proof: ['Cạnh cắt mài ngang', 'Thép bó sợi cứng', 'Xử lý chống chói, phản xạ tối đa 6,5 %', '9 dòng, 114 mã, nhận biết bằng màu cán'],
      ask: 'Bác sĩ đang gặp vết mổ không kín phải khâu thêm khoảng bao nhiêu ca mỗi tháng?' },
    { id: 'chi', name: 'Chỉ phẫu thuật nhãn khoa', color: '#23956A', line: 'Chất lượng Nhật, chi phí hợp lý', who: 'Bác sĩ và khoa Dược',
      say: 'Kim bền qua nhiều mũi khâu, đuôi kim trơn, đủ mã để bác sĩ giữ đúng thói quen đang dùng.',
      proof: ['Lỗ kim khoan laser', '187 mã, 6 loại chỉ, 8 kiểu đầu kim', 'Mã tiêu biểu 1406 nylon 10-0', 'Kim liền chỉ, 12 sợi mỗi hộp'],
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

  /* ---------- Tình huống ---------- */
  var SIT = [
    { id: 'gia-dao', who: 'bs', title: 'Dao MANI đắt hơn dao đang dùng',
      quote: 'Dao bên em đắt quá, bên kia rẻ hơn nhiều.',
      dont: 'Giảm giá ngay hoặc nói hàng kia kém.',
      say: 'Dạ, tính theo ca thì chênh khoảng [chênh lệch × 2 dao]. Em xin hỏi bác sĩ: mỗi tháng có bao nhiêu ca phải khâu thêm vì vết mổ không kín? Một sợi chỉ 10-0 cũng gần bằng phần chênh đó, chưa kể thời gian mổ. Bác sĩ dùng thử 10 ca rồi mình so tiếp ạ.',
      why: 'Chuyển câu chuyện từ giá một con dao sang chi phí cả ca mổ. Kết luận để bác sĩ tự rút từ ca của mình, không hứa hiệu quả.',
      next: 'Hẹn lịch dùng thử 10 ca, ghi lại số ca phải khâu.' },
    { id: 'thau-gia', who: 'duoc', title: 'Thầu chấm giá thấp nhất',
      quote: 'Thầu năm nay chấm giá, hãng nào rẻ thì trúng.',
      dont: 'Đề nghị ghi tên hãng hay xuất xứ vào yêu cầu kỹ thuật.',
      say: 'Dạ, bên em gửi đủ hồ sơ kỹ thuật: chứng nhận CE, tiêu chuẩn tiệt trùng, hạn dùng 5 năm, số lô trên từng hộp, để hội đồng xếp đúng nhóm tiêu chí kỹ thuật ạ.',
      why: 'Không chống lại tiêu chí giá mà giúp sản phẩm được chấm đúng nhóm. Cách phân nhóm theo quy định hiện hành xác nhận với NPP.',
      next: 'Gửi bộ hồ sơ kỹ thuật cùng NPP trước hạn mời thầu.' },
    { id: 'ban-cheo-chi', who: 'bs', title: 'Đã dùng dao MANI, chỉ dùng hãng khác',
      quote: 'Chỉ thì khoa vẫn dùng loại cũ, quen rồi.',
      dont: 'Chê chỉ đang dùng.',
      say: 'Bác sĩ đã tin dao MANI cho đường rạch, vậy khi cần khâu mình dùng kim cùng công nghệ thép và mài đó. Em gửi bác sĩ vài sợi 1406 để thử ở ca cần khâu ạ.',
      why: 'Dựa vào niềm tin đã có với dao, đây là bán kèm dễ nhất.',
      next: 'Để mẫu 1406, hẹn hỏi cảm nhận sau 2 tuần.' },
    { id: 'hang-vn', who: 'moi', title: 'Hàng sản xuất ở Việt Nam',
      quote: 'Hàng làm ở Việt Nam à? Tưởng hàng Nhật.',
      dont: 'Né câu hỏi.',
      say: 'Dạ, nhà máy MANI tại Việt Nam hoạt động từ 2003, cùng quy trình, cùng tiêu chuẩn và cùng bước kiểm tra như ở Nhật. Hàng từ đây đi nhiều nước, kể cả châu Âu, có chứng nhận CE ạ.',
      why: 'Khẳng định rõ ràng, có dẫn chứng, biến câu hỏi thành điểm cộng.',
      next: 'Gửi ảnh hoặc video nhà máy nếu khách quan tâm.' },
    { id: 'hang-au-my', who: 'bs', title: 'Đang dùng chỉ hãng Âu Mỹ',
      quote: 'Tôi dùng chỉ hãng lớn lâu rồi, không cần đổi.',
      dont: 'Hứa chỉ MANI tốt hơn.',
      say: 'Dạ, chỉ MANI cùng phân khúc chất lượng, chi phí hợp lý hơn cho khoa, và có đủ mã để bác sĩ chọn đúng loại quen dùng ạ.',
      why: 'Nhóm dễ chuyển nhất vì không phải hạ chất lượng.',
      next: 'Tìm đúng mã tương ứng với mã bác sĩ đang dùng, để mẫu thử.' },
    { id: 'dao-cun', who: 'kn', title: 'Khiếu nại: lô dao bị cùn',
      quote: 'Mấy con dao lô này cùn, rạch không ngọt.',
      dont: 'Cãi ngay tại chỗ hoặc đổ cho thao tác.',
      say: 'Dạ em ghi nhận. Bác sĩ cho em xin số lô trên hộp và giữ lại bao bì giúp em. Em báo về hãng và hẹn bác sĩ phản hồi trước ngày [hẹn] ạ.',
      why: 'Số lô giúp truy xuất. Xử lý nhanh, minh bạch là lúc lấy lại niềm tin.',
      next: 'Báo MMH trong ngày, phản hồi đúng hẹn.' },
    { id: 'moc-glocom', who: 'bs', title: 'Bác sĩ glôcôm quen dụng cụ khác',
      quote: 'Tôi quen móc đang dùng rồi.',
      dont: 'Để lại mẫu khi chưa kiểm tra lưu hành.',
      say: 'Móc MTH-S vào qua cổng bên 1 mm có sẵn của ca phaco, nên kết hợp phaco với glôcôm không cần thêm đường rạch ạ.',
      why: 'Nói vào lợi ích thao tác cụ thể trong ca mổ bác sĩ đang làm.',
      next: 'Kiểm tra lưu hành với RA, đặt lịch dùng thử.' },
    { id: 'bv-tu', who: 'moi', title: 'Bệnh viện tư',
      quote: 'Bên tôi tự mua, không qua thầu.',
      dont: 'Nói chuyện như với bệnh viện công.',
      say: 'Dạ, bác sĩ dùng thử trên ca thật rồi quyết định ạ. Bên em giao qua NPP, hỗ trợ đào tạo cho ê-kíp.',
      why: 'Bác sĩ quyết định nhanh, chất lượng và trải nghiệm dùng thử nặng hơn giá thầu.',
      next: 'Đặt lịch dùng thử với bác sĩ trưởng khoa.' }
  ];

  /* ---------- Hướng bán ---------- */
  var PLAN = [
    { k: 'A', title: 'Bán chéo chỉ khâu', color: '#23956A',
      goal: 'Bệnh viện đã có hợp đồng dao MANI dùng thêm chỉ MANI.',
      how: 'Lọc trên Tender Map ▸ gặp bác sĩ phaco ▸ để mẫu 1406 ▸ đưa vào danh mục thầu kỳ sau.',
      result: 'Chốt nhanh nhờ quan hệ sẵn có.', pro: 'Chi phí thấp, tỷ lệ thành công cao.', con: 'Khoa Dược dễ phản đối vì giá.', when: 'Đã có quan hệ tốt với bác sĩ dùng dao.' },
    { k: 'B', title: 'Giữ và nâng cấp hợp đồng dao', color: '#2F78B7',
      goal: 'Không mất hợp đồng sắp hết hạn, chuyển dần sang dòng cao hơn.',
      how: 'Theo dõi ngày hết hạn ▸ gặp khách trước 3 đến 6 tháng ▸ hồ sơ kỹ thuật cùng NPP ▸ dùng thử MSL-SH, AB, SK.',
      result: 'Giữ hợp đồng, tăng giá trị mỗi ca.', pro: 'Bảo vệ nhóm chủ lực.', con: 'Giữ được nhưng tăng chậm.', when: 'Nhiều hợp đồng dao hết hạn trong 6 đến 12 tháng.' },
    { k: 'C', title: 'Mở nhóm glôcôm, dịch kính', color: '#D9822B',
      goal: 'Có trung tâm tham chiếu đầu tiên cho kìm vi phẫu và móc MTH-S.',
      how: 'Chọn 1 đến 2 bác sĩ đầu ngành ▸ dùng thử ▸ xin phản hồi ▸ chia sẻ ở sinh hoạt khoa học.',
      result: 'Mở rộng sang các bệnh viện khác.', pro: 'Bán kèm được dao, chỉ, trocar.', con: 'Thị trường nhỏ, chu kỳ dài.', when: 'Địa bàn có bệnh viện mắt tuyến trung ương.' }
  ];

  /* ---------- Luyện tình huống ---------- */
  var QUIZ = [
    { q: 'Bác sĩ nói: "Dao bên em đắt quá." Câu trả lời nào tốt nhất?', o: [
      ['Em xin giảm giá cho anh ạ.', 0, 'Giảm giá ngay làm mất giá trị sản phẩm và không giải quyết lý do thật.'],
      ['Tính theo ca thì chênh bao nhiêu, so với số ca phải khâu thêm ạ?', 1, 'Đúng: đưa về chi phí cả ca mổ và để bác sĩ tự đánh giá.'],
      ['Hàng kia rẻ vì chất lượng kém ạ.', 0, 'Không chê đối thủ. Trình bày khác biệt bằng thông số và dùng thử.']] },
    { q: 'Bác sĩ báo lô dao bị cùn. Việc đầu tiên cần làm?', o: [
      ['Giải thích do thao tác.', 0, 'Đổ lỗi làm mất niềm tin.'],
      ['Đổi hàng ngay, không cần hỏi gì.', 0, 'Đổi hàng có thể cần, nhưng thiếu số lô thì không truy xuất được.'],
      ['Xin số lô, giữ bao bì, hẹn ngày phản hồi.', 1, 'Đúng: số lô giúp truy xuất, hẹn rõ ngày thể hiện trách nhiệm.']] },
    { q: 'Bệnh viện đã dùng dao MANI. Nên giới thiệu gì tiếp theo trong ca phaco?', o: [
      ['Chỉ nylon 10-0, mã 1406', 1, 'Đúng: chỉ dự phòng khi vết mổ không kín, cùng ca mổ bác sĩ đang làm.'],
      ['Kìm đính da Manipler', 0, 'Manipler dùng cho phòng mổ ngoại, không phải khoa mắt.'],
      ['Trocar Kit', 0, 'Trocar dùng trong cắt dịch kính, không dùng trong phaco.']] }
  ];

  function chip(w) { var x = WHO[w]; return '<span class="bh-who" style="--c:' + x[1] + '">' + esc(x[0]) + '</span>'; }

  function home() {
    var SV = function (d) { return '<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">' + d + '</svg>'; };
    var tiles = [
      ['#/ban-hang/thong-diep', 'Thông điệp sản phẩm', 'Nói gì trong 30 giây cho từng nhóm sản phẩm', '#2F78B7', '3 nhóm', '<img src="img/dao/family.webp" alt="">'],
      ['#/ban-hang/ca-mo', 'Bán theo ca mổ', 'Khách đã dùng nhóm này, giới thiệu nhóm nào tiếp', '#D2556B', '7 ca mổ', '<img src="img/chi/op-cataract.webp" alt="">'],
      ['#/ban-hang/tinh-huong', 'Xử lý tình huống', 'Khách nói gì, đừng nói gì, nên nói gì', '#6A55CF', SIT.length + ' tình huống',
        SV('<path d="M3 4h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M19 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3h-4a2 2 0 0 1-2-2v-1" stroke="currentColor" stroke-width="1.8" fill="none"/>')],
      ['#/ban-hang/huong', 'Hướng bán', 'Mục tiêu, cách làm, ưu nhược, khi nào áp dụng', '#23956A', '3 hướng',
        SV('<path d="M4 21V4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 4h13l-3 4.5 3 4.5H5z" fill="currentColor"/>')],
      ['#/ban-hang/luyen', 'Luyện tình huống', 'Chọn câu trả lời tốt nhất, nhận XP', '#FF7A1A', QUIZ.length + ' câu',
        SV('<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>')]
    ];
    render('<section class="lk-hero bh-hero"><h1>Bán hàng nhãn khoa</h1><p>Chuẩn bị trước khi gặp bác sĩ, khoa Dược và phòng Vật tư.</p>' +
      '<div class="bh-rule"><b>3 nguyên tắc</b><span>Nói theo ca mổ, không theo mã rời</span><span>Không chê đối thủ, cho dùng thử</span><span>Gửi khách catalogue chính thức</span></div></section>' +
      '<div class="tiles">' + tiles.map(function (t) {
        return '<a class="tile" href="' + t[0] + '" style="--c:' + t[3] + '"><div class="t-img">' + t[5] + '</div><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small><em>' + esc(t[4]) + '</em></a>';
      }).join('') +
      '<a class="tile bh-lock" href="#/ban-hang/noi-bo" style="--c:#8796A5"><div class="t-img">' + SV('<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.2" fill="none"/>') + '</div><b>Nội bộ</b><small>Quy trình công ty, số liệu thị trường</small><em>Nội bộ · cần quản lý cấp quyền</em></a>' +
      '</div>');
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

  var filt = '';
  function sitList() {
    var keys = Object.keys(WHO);
    render(back('#/ban-hang', 'Xử lý tình huống') + '<div class="bh-filter"><button data-w="" class="' + (filt ? '' : 'on') + '">Tất cả</button>' +
      keys.map(function (k) { return '<button data-w="' + k + '" class="' + (filt === k ? 'on' : '') + '">' + esc(WHO[k][0]) + '</button>'; }).join('') + '</div>' +
      SIT.filter(function (s) { return !filt || s.who === filt; }).map(function (s) {
        return '<a class="bh-sit" href="#/ban-hang/tinh-huong/' + s.id + '" style="--c:' + WHO[s.who][1] + '">' + chip(s.who) + '<b>' + esc(s.title) + '</b><span>“' + esc(s.quote) + '”</span></a>';
      }).join(''));
    app.querySelectorAll('[data-w]').forEach(function (b) { b.addEventListener('click', function () { filt = b.getAttribute('data-w'); sitList(); }); });
  }

  function sitDetail(id) {
    var s = SIT.filter(function (x) { return x.id === id; })[0]; if (!s) return sitList();
    render(back('#/ban-hang/tinh-huong', 'Tình huống') + '<div class="bh-detail" style="--c:' + WHO[s.who][1] + '">' + chip(s.who) + '<h2>' + esc(s.title) + '</h2>' +
      '<div class="bh-bubble them"><small>Khách nói</small>“' + esc(s.quote) + '”</div>' +
      '<div class="bh-box bad"><small>Đừng</small>' + esc(s.dont) + '</div>' +
      '<div class="bh-bubble me"><small>Nên nói</small>' + esc(s.say) + '</div>' +
      '<div class="bh-box"><small>Vì sao</small>' + esc(s.why) + '</div>' +
      '<div class="bh-box ok"><small>Bước tiếp theo</small>' + esc(s.next) + '</div></div>' +
      '<div class="quick"><a class="btn" href="#/ban-hang/luyen">Luyện tình huống</a></div>');
  }

  function planPage() {
    render(back('#/ban-hang', 'Hướng bán') + '<p class="lead">Chọn 2 hướng hợp địa bàn, lên danh sách khách hàng và cập nhật trên CRM.</p>' + PLAN.map(function (p) {
      return '<div class="bh-card" style="--c:' + p.color + '"><div class="bh-card-h"><b><span class="bh-k1">' + p.k + '</span> ' + esc(p.title) + '</b></div>' +
        '<div class="kv"><div><span>Mục tiêu</span>' + esc(p.goal) + '</div><div><span>Cách làm</span>' + esc(p.how) + '</div><div><span>Kết quả kỳ vọng</span>' + esc(p.result) + '</div>' +
        '<div><span>Ưu điểm</span>' + esc(p.pro) + '</div><div><span>Nhược điểm</span>' + esc(p.con) + '</div><div><span>Áp dụng khi</span>' + esc(p.when) + '</div></div></div>';
    }).join(''));
  }

  var qi = 0;
  function quiz() {
    var Q = QUIZ[qi];
    render(back('#/ban-hang', 'Luyện tình huống') + '<div class="bh-prog"><i style="width:' + Math.round(100 * qi / QUIZ.length) + '%"></i></div>' +
      '<h2 class="bh-q">' + esc(Q.q) + '</h2><div class="bh-opts">' + Q.o.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><div id="fb"></div>');
    app.querySelectorAll('.opt').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = Q.o[+b.getAttribute('data-i')];
        app.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; if (Q.o[+x.getAttribute('data-i')][1]) x.classList.add('right'); });
        if (!o[1]) b.classList.add('wrong');
        document.getElementById('fb').innerHTML = '<div class="bh-box ' + (o[1] ? 'ok' : 'bad') + '"><small>' + (o[1] ? 'Chính xác' : 'Chưa tốt') + '</small>' + esc(o[2]) + '</div>' +
          '<div class="quick"><button class="btn" id="nx">' + (qi < QUIZ.length - 1 ? 'Câu tiếp' : 'Làm lại') + '</button></div>';
        document.getElementById('nx').addEventListener('click', function () { qi = (qi + 1) % QUIZ.length; quiz(); });
      });
    });
  }

  /* ---------- Nội bộ: tải từ máy chủ theo tài khoản, KHÔNG lưu xuống máy (chỉ giữ trong bộ nhớ 30 giây) ---------- */
  var lastInt = null;
  function internalPage() {
    var A = window.ManiApp, me = A && A.auth();
    var head = back('#/ban-hang', 'Nội bộ');
    if (!me) { render(head + '<div class="bh-box bad"><small>Chưa đăng nhập</small>Đăng nhập để xem nội dung nội bộ.</div>'); return; }
    var fresh = lastInt && lastInt.email === me.email && Date.now() - lastInt.at < 30000;
    if (!fresh) render(head + '<div class="empty-s">Đang tải từ máy chủ…</div>');
    (fresh ? Promise.resolve(lastInt.r) : A.api('internal', { token: me.token })).then(function (r) {
      lastInt = r.ok ? { email: me.email, at: Date.now(), r: r } : null;
      if (location.hash.indexOf('#/ban-hang/noi-bo') !== 0) return;
      if (r.relogin) return A.logout(r.error);
      if (!r.ok) {
        var msg = r.denied ? r.error + ' Liên hệ quản lý nếu bạn cần quyền này.' : (r.error === 'Yêu cầu không hợp lệ' ? 'Máy chủ chưa cập nhật bản mới. Báo quản lý dán lại Code.gs.' : r.error);
        render(head + '<div class="bh-box bad"><small>Không xem được</small>' + esc(msg) + '</div>'); return;
      }
      var groups = {}, order = [];
      r.rows.forEach(function (x) { var g = x.g || 'Khác'; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(x); });
      var wm = esc(r.email + ' · ' + new Date().toLocaleDateString('vi-VN'));
      render(head + '<p class="lead">Chỉ dành cho người được quản lý cấp quyền. Không chụp màn hình, không chuyển tiếp.</p>' +
        (order.length ? order.map(function (g) {
          return '<h2 class="sec">' + esc(g) + '</h2>' + groups[g].map(function (x) {
            return '<div class="bh-box"><b class="bh-it">' + esc(x.t) + '</b><div class="bh-ct">' + esc(x.c) + '</div></div>';
          }).join('');
        }).join('') : '<div class="empty-s">Chưa có nội dung. Quản lý thêm vào sheet NoiBo.</div>') +
        '<div class="bh-wm" aria-hidden="true">' + new Array(40).join('<span>' + wm + '</span>') + '</div>');
    }).catch(function () { render(head + '<div class="bh-box bad"><small>Không kết nối được</small>Nội dung nội bộ chỉ xem khi có mạng.</div>'); });
  }

  function route(h) {
    var path = h.split('?')[0].split('/');
    if (path[0] === 'thong-diep') return msgPage();
    if (path[0] === 'ca-mo') return casePage();
    if (path[0] === 'tinh-huong' && path[1]) return sitDetail(path[1]);
    if (path[0] === 'tinh-huong') return sitList();
    if (path[0] === 'huong') return planPage();
    if (path[0] === 'luyen') { qi = 0; return quiz(); }
    if (path[0] === 'noi-bo') return internalPage();
    home();
  }
  window.BanHang = { route: route };
})();
