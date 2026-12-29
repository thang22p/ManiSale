/* Tab Giao tiếp: dữ liệu tình huống. Nội dung tự viết, không chứa thông tin nội bộ.
   k: 'best' tốt nhất · 'ok' tạm được · 'bad' nên tránh.
   c: tiêu chí đang luyện (cx đọc cảm xúc · hh hài hước đúng kiểu · hn hỏi nối tiếp · td đáp tích cực tin vui · ng ngắn, mở bước tiếp). */
window.GT_DATA = (function () {
  var CRIT = {
    cx: { name: 'Đọc đúng cảm xúc', src: 'Goleman 1998 (HBR); Voss 2016' },
    hh: { name: 'Hài hước đúng kiểu', src: 'Martin và cộng sự 2003; Bitterly và cộng sự 2017' },
    hn: { name: 'Hỏi nối tiếp', src: 'Huang và cộng sự 2017' },
    td: { name: 'Đáp tích cực khi có tin vui', src: 'Gable và cộng sự 2004' },
    ng: { name: 'Ngắn, mở bước tiếp', src: 'Nguyên tắc chung của app' }
  };
  var GROUPS = [
    { id: 'doi', name: 'Đời thường', icon: '☕', color: '#2F78B7' },
    { id: 'vp', name: 'Tám chuyện văn phòng', icon: '💬', color: '#7C6BD6' },
    { id: 'sep', name: 'Với sếp', icon: '🧭', color: '#2C4A5E' },
    { id: 'dd', name: 'Điều dưỡng, vật tư', icon: '🩺', color: '#23956A' },
    { id: 'bs', name: 'Với bác sĩ', icon: '👓', color: '#D9822B' },
    { id: 'npp', name: 'Với nhà phân phối', icon: '🤝', color: '#B5651D' },
    { id: 'kho', name: 'Tình huống khó', icon: '⚡', color: '#E0483E' }
  ];

  /* ---------- A. Phản xạ nhanh: 22 tình huống ---------- */
  var QUICK = [
    { id: 'q1', g: 'doi', c: 'hn', who: 'Người lạ ở hội nghị', ctx: 'Thang máy khách sạn hội nghị. Anh đứng cạnh một anh đeo thẻ đại biểu, hai người nhìn cái bảng số tầng.', mood: 'Bình thường, hơi ngại như mọi người trong thang máy',
      ask: 'Anh mở lời thế nào?',
      opts: [
        { t: 'Anh cũng đi hội nghị mắt à? Sáng nay anh nghe phiên nào thế?', k: 'best', why: 'Lấy luôn cái thẻ làm cớ, hỏi một câu dễ trả lời. Người ta có chuyện để kể.' },
        { t: 'Thang máy ở đây chậm ghê anh nhỉ.', k: 'ok', why: 'Không sai, nhưng người ta "ừ" một cái là hết chuyện.' },
        { t: 'Rút điện thoại ra lướt cho đỡ ngại.', k: 'bad', why: 'Mất một mối quen. Thật ra người lạ thường thích được bắt chuyện hơn mình nghĩ.' }
      ], key: 'Bắt chuyện: lấy cái đang có trước mắt làm cớ, rồi hỏi một câu dễ trả lời.', src: 'Epley, Schroeder 2014' },
    { id: 'q2', g: 'doi', c: 'hh', who: 'Bạn cũ', ctx: 'Đi đám cưới, có người vỗ vai. Mặt quen lắm mà tên thì chịu.', say: 'Ơ, mày đấy à! Lâu lắm không gặp, dạo này sao rồi?', mood: 'Mừng thật',
      opts: [
        { t: 'Ơ trời ơi, lâu thật! Mà xin lỗi nhé, dạo này đầu tao đơ quá, mày nhắc tao tên đầy đủ cái, kẻo lát gọi sai thì ngại chết.', k: 'best', why: 'Nhận luôn là quên, đùa về mình một câu. Người ta cười, không ai mất mặt.' },
        { t: 'Vẫn thế thôi, còn mày dạo này làm ở đâu?', k: 'ok', why: 'Giữ được câu chuyện, nhưng càng nói lâu càng khó hỏi lại tên.' },
        { t: 'Gọi bừa một cái tên nghe quen quen.', k: 'bad', why: 'Gọi sai tên còn ngại hơn gấp mấy lần thừa nhận quên.' }
      ], key: 'Quên tên thì nhận sớm, kèm một câu tự trêu mình.', src: 'Martin và cộng sự 2003' },
    { id: 'q3', g: 'doi', c: 'cx', who: 'Người chen hàng', ctx: 'Xếp hàng mua cà phê buổi sáng, đang vội. Một anh bước lên đứng chen ngay trước mặt.', mood: 'Anh đang bực; người kia có khi không để ý thật',
      ask: 'Anh nói gì?',
      opts: [
        { t: 'Anh ơi, em đứng đây trước rồi ạ, chắc anh không để ý.', k: 'best', why: 'Nói thẳng nhưng nhẹ, cho người ta đường lùi. Phần lớn sẽ "à xin lỗi" rồi lùi lại.' },
        { t: 'Thôi kệ, nhịn cho nhanh.', k: 'ok', why: 'Đỡ va chạm, nhưng mình ấm ức cả buổi sáng.' },
        { t: '"Xếp hàng đi chứ anh!" (nói to cho cả quán nghe)', k: 'bad', why: 'Người ta quê trước đám đông thì dễ cãi lại, thành to chuyện.' }
      ], key: 'Nói thẳng nhưng để người kia một đường lùi.', src: 'Goleman 1998' },

    { id: 'q4', g: 'vp', c: 'hh', who: 'Đồng nghiệp', ctx: 'Đang pha cà phê ở pantry, anh đồng nghiệp ghé tai hỏi nhỏ.', say: 'Này, lương em giờ được bao nhiêu? Anh hỏi cho biết thôi.', mood: 'Tò mò',
      opts: [
        { t: 'Haha, anh hỏi câu khó thế, công ty dặn em giữ như mật khẩu ATM rồi. Mà sao, anh đang định đàm phán lại à?', k: 'best', why: 'Từ chối bằng câu đùa, rồi hỏi lại để biết vì sao anh ấy hỏi.' },
        { t: 'Cái này em xin phép không nói anh ạ.', k: 'ok', why: 'Đúng, nhưng nghe hơi cứng, anh ấy dễ thấy bị chặn.' },
        { t: 'Nói luôn con số.', k: 'bad', why: 'Dễ thành so bì, mà nhiều công ty không cho chia sẻ.' }
      ], key: 'Chuyện riêng thì từ chối bằng một câu nhẹ, rồi lái sang chuyện khác.', src: 'Martin và cộng sự 2003' },
    { id: 'q5', g: 'vp', c: 'cx', who: 'Nhóm ăn trưa', ctx: 'Ăn cơm văn phòng, cả bàn đang nói về chị Lan phòng bên. Có người quay sang anh.', say: 'Em thấy bà Lan có chảnh không?', mood: 'Muốn kéo anh vào phe',
      opts: [
        { t: 'Em mới làm việc với chị ấy có hai lần, chưa biết gì mấy. Ơ mà món sườn hôm nay ngon thế, ai đặt đấy?', k: 'best', why: 'Không hùa, không lên lớp ai, đổi chủ đề nhẹ nhàng.' },
        { t: 'Thôi, nói sau lưng người ta làm gì ạ.', k: 'ok', why: 'Đúng, nhưng cả bàn quê, dễ bị coi là "khó gần".' },
        { t: 'Có, hôm trước em cũng thấy chị ấy…', k: 'bad', why: 'Kiểu gì cũng đến tai chị Lan, và mọi người cũng ngại anh luôn.' }
      ], key: 'Đứng ngoài chuyện nói xấu mà không lên lớp ai.', src: 'Goleman 1998' },
    { id: 'q6', g: 'vp', c: 'td', who: 'Đồng nghiệp', ctx: 'Anh Tuấn chạy sang bàn anh, mặt hớn hở.', say: 'Ê, anh vừa được lên trưởng nhóm rồi!', mood: 'Vui, muốn có người mừng cùng',
      opts: [
        { t: 'Ối, thật á? Chúc mừng anh! Xứng đáng quá. Thế giờ anh quản mảng nào?', k: 'best', why: 'Mừng thật lòng, hỏi thêm cho anh ấy kể tiếp.' },
        { t: '(Mắt vẫn nhìn máy) Ừ, chúc mừng anh nhé.', k: 'ok', why: 'Có chúc nhưng lạnh, anh ấy thấy hụt.' },
        { t: 'Thế là từ giờ việc ngập đầu rồi.', k: 'bad', why: 'Dội nước lạnh vào lúc người ta đang vui.' }
      ], key: 'Người ta khoe tin vui: mừng thật lòng, rồi hỏi thêm một câu.', src: 'Gable và cộng sự 2004' },

    { id: 'q7', g: 'sep', c: 'ng', who: 'Sếp', ctx: 'Gói thầu nhỏ anh theo vừa trượt. Sáng ra gặp sếp ở thang máy.', say: 'Gói bên đó sao rồi em?', mood: 'Muốn biết nhanh',
      opts: [
        { t: 'Trượt rồi anh ạ. Vướng một tiêu chí kỹ thuật. Em có hai việc muốn đề xuất cho lần sau, lát anh cho em mười phút nhé.', k: 'best', why: 'Nói kết quả luôn, có lý do, có việc tiếp theo.' },
        { t: 'Dạ, chuyện là từ đầu tháng em gặp phòng vật tư rồi…', k: 'ok', why: 'Kể vòng, sếp phải chờ mới biết trúng hay trượt.' },
        { t: 'Chắc bên nhà phân phối làm không tới anh ạ.', k: 'bad', why: 'Đổ lỗi khi chưa có bằng chứng, sếp bớt tin mình.' }
      ], key: 'Tin xấu: nói kết quả trước, lý do sau, kèm việc sẽ làm.', src: 'Ghi chép onboarding' },
    { id: 'q8', g: 'sep', c: 'cx', who: 'Sếp', ctx: 'Họp nhóm thứ hai, sếp nói trước cả phòng.', say: 'Báo cáo tuần của em sơ sài quá đấy.', mood: 'Không hài lòng',
      opts: [
        { t: 'Vâng, em nhận ạ. Anh chỉ giúp em chỗ nào cần kỹ hơn, chiều nay em gửi lại.', k: 'best', why: 'Nhận phần mình, hỏi cụ thể, hẹn giờ. Không cãi trước cả phòng.' },
        { t: 'Tại tuần này em đi tỉnh suốt anh ạ.', k: 'ok', why: 'Có khi đúng thật, nhưng nói trước mọi người thì nghe như cãi.' },
        { t: 'Sơ sài nhưng mà súc tích anh ạ (cười).', k: 'bad', why: 'Đùa đúng lúc sếp đang khó chịu là dễ ăn đòn nhất.' }
      ], key: 'Bị nói trước mọi người: nhận, hỏi cụ thể, hẹn giờ.', src: 'Bitterly và cộng sự 2017' },
    { id: 'q9', g: 'sep', c: 'hh', who: 'Sếp', ctx: 'Đầu buổi họp, sếp kể một câu chuyện cười. Không buồn cười lắm.', mood: 'Muốn không khí bớt căng',
      ask: 'Anh phản ứng thế nào?',
      opts: [
        { t: 'Cười nhẹ theo mọi người, rồi vào họp bình thường.', k: 'best', why: 'Ghi nhận ý tốt của sếp, không giả.' },
        { t: 'Giữ mặt nghiêm cho chuyên nghiệp.', k: 'ok', why: 'Không sai, nhưng làm không khí lạnh tanh.' },
        { t: 'Cười to nhất phòng, vỗ đùi đen đét.', k: 'bad', why: 'Lố quá, ai nhìn cũng biết là nịnh.' }
      ], key: 'Đón câu đùa của người khác vừa phải thôi.', src: 'Martin và cộng sự 2003' },

    { id: 'q10', g: 'dd', c: 'cx', who: 'Điều dưỡng', ctx: 'Khoa mắt, 9 giờ sáng, hành lang kín bệnh nhân. Điều dưỡng chặn ở cửa phòng bác sĩ.', say: 'Bác sĩ đang khám, em đừng vào nhé.', mood: 'Bận, hơi cảnh giác',
      opts: [
        { t: 'Vâng chị, em không vào đâu. Hôm nay đông thật chị nhỉ. Chị cho em hỏi tầm giờ nào bác sĩ đỡ bận hơn ạ?', k: 'best', why: 'Chị yên tâm là mình không làm phiền, mình lại có thông tin cho lần sau.' },
        { t: 'Em xin hai phút thôi mà chị.', k: 'ok', why: 'Chị vừa nói bác sĩ bận, xin nữa thì dễ bị gắt.' },
        { t: 'Đợi chị quay đi rồi lách vào.', k: 'bad', why: 'Mất lòng người giữ cửa là lần sau khó vào hơn nhiều.' }
      ], key: 'Người giữ cửa là người mình cần lấy lòng, không phải cái để vượt qua.', src: 'Voss 2016' },
    { id: 'q11', g: 'dd', c: 'hh', who: 'Chị ở phòng vật tư', ctx: 'Lần đầu gặp chị phụ trách vật tư. Chị chưa ngẩng lên khỏi máy tính.', say: 'Hãng nào đến cũng bảo hàng mình tốt nhất em ạ.', mood: 'Mệt vì nghe chào hàng nhiều',
      opts: [
        { t: 'Haha, chắc chị nghe câu đó đến thuộc rồi. Em không nói thế đâu. Em chỉ hỏi chị một câu thôi: khoa mắt dạo này hay kêu vật tư gì nhất ạ?', k: 'best', why: 'Đùa đúng cái chị đang chán, rồi hỏi về việc của chị.' },
        { t: 'Gửi chị catalogue rồi kể tính năng.', k: 'ok', why: 'Đúng việc nhưng giống hệt mọi hãng, chị khó nhớ mình.' },
        { t: 'Nhưng hàng bên em tốt thật mà chị.', k: 'bad', why: 'Nói đúng câu chị vừa chê.' }
      ], key: 'Khách nghe chào hàng nhiều rồi: hỏi việc của họ, đừng nói về hàng của mình.', src: 'Voss 2016; Huang và cộng sự 2017' },
    { id: 'q12', g: 'dd', c: 'ng', who: 'Điều dưỡng', ctx: 'Chị điều dưỡng vừa xếp giúp anh được mười phút gặp bác sĩ.', mood: 'Bình thường, đang bận việc khác',
      ask: 'Anh cảm ơn thế nào?',
      opts: [
        { t: 'Em cảm ơn chị nhiều nhé. Không có chị chắc hôm nay em đứng đây đến chiều.', k: 'best', why: 'Cảm ơn có nói rõ chị đã giúp gì, nghe thật, chị nhớ.' },
        { t: 'Em cảm ơn chị ạ.', k: 'ok', why: 'Lịch sự, nhưng ai cũng nói vậy.' },
        { t: 'Gật đầu rồi đi luôn.', k: 'bad', why: 'Người giúp mình thấy bị coi như không.' }
      ], key: 'Lời cảm ơn nói rõ người ta đã giúp gì thì người ta nhớ lâu.', src: 'Boothby, Bohns 2021' },

    { id: 'q13', g: 'bs', c: 'cx', who: 'Bác sĩ', ctx: 'Bác sĩ vừa mổ xong ca thứ tám, đi ra hành lang, mũ mổ vẫn chưa tháo.', say: 'Lại em à. Hôm nay bán gì đây?', mood: 'Mệt, nửa đùa nửa thật',
      opts: [
        { t: 'Hôm nay em không bán gì đâu ạ, em ghé xem bác sĩ còn đứng vững sau tám ca không thôi. Bác sĩ nghỉ đi, em hẹn hôm khác ạ.', k: 'best', why: 'Đùa về chuyện mổ nhiều, thương bác sĩ mệt, không ép.' },
        { t: 'Em có dao mới hay lắm, bác sĩ cho em năm phút nhé!', k: 'ok', why: 'Chưa thấy bác sĩ đang mệt, dễ bị gạt đi.' },
        { t: 'Bác sĩ cứ trêu em, em dỗi đấy.', k: 'bad', why: 'Làm nũng với khách, dễ bị coi là thiếu chuyên nghiệp.' }
      ], key: 'Khách đang mệt: thương họ trước, chuyện bán để sau.', src: 'Goleman 1998' },
    { id: 'q14', g: 'bs', c: 'td', who: 'Bác sĩ', ctx: 'Đầu buổi gặp, bác sĩ đang vui.', say: 'Hôm nay vui, thằng cu nhà tôi vừa đỗ đại học.', mood: 'Rất vui, tự hào',
      opts: [
        { t: 'Ôi chúc mừng bác sĩ! Cháu đỗ trường nào ạ? Chắc cả nhà mừng lắm.', k: 'best', why: 'Mừng thật lòng, hỏi thêm cho bác sĩ kể.' },
        { t: 'Dạ chúc mừng bác sĩ. Dạ hôm nay em xin giới thiệu…', k: 'ok', why: 'Có chúc, nhưng vội vào bán làm bác sĩ cụt hứng.' },
        { t: 'Giờ học phí đắt lắm bác sĩ nhỉ.', k: 'bad', why: 'Lôi chuyện lo vào lúc người ta đang vui.' }
      ], key: 'Khách kể chuyện vui: mừng cùng, hỏi thêm, đừng vội vào việc.', src: 'Gable và cộng sự 2004' },
    { id: 'q15', g: 'bs', c: 'hh', who: 'Bác sĩ', ctx: 'Lần đầu gặp, bác sĩ nhìn anh từ đầu đến chân.', say: 'Em trông trẻ nhỉ, làm nghề này được bao lâu rồi?', mood: 'Thăm dò, hơi nghi',
      opts: [
        { t: 'Dạ em mới vào nghề thôi ạ, nên được cái chịu khó hỏi (cười). Khoa mình dạo này mổ nhiều nhất ca gì ạ?', k: 'best', why: 'Thật thà, tự trêu nhẹ, rồi hỏi luôn về việc của bác sĩ.' },
        { t: 'Trẻ nhưng em nắm sản phẩm kỹ lắm bác sĩ ạ.', k: 'ok', why: 'Nghe hơi gồng, bác sĩ sẽ muốn hỏi khó để thử.' },
        { t: 'Dạ em làm lâu rồi ạ.', k: 'bad', why: 'Nói không thật, lộ ra là mất uy tín ngay.' }
      ], key: 'Bị chê non: thật thà, cười nhẹ, rồi hỏi về việc của khách.', src: 'Martin và cộng sự 2003; Huang và cộng sự 2017' },
    { id: 'q16', g: 'bs', c: 'hh', who: 'Bác sĩ', ctx: 'Bác sĩ đồng ý dùng thử, cầm hộp dao lên ngắm.', say: 'Dao em mà cùn thì em chịu trách nhiệm đấy nhé.', mood: 'Vui, đang thử mình',
      opts: [
        { t: 'Dạ em chịu ạ (cười). Bác sĩ dùng có gì chưa ưng là gọi em luôn, em chạy sang ngay.', k: 'best', why: 'Đón câu đùa, chỉ hứa cái mình làm được: có mặt và nghe.' },
        { t: 'Cười trừ, không nói gì.', k: 'ok', why: 'Phí mất một cơ hội làm thân.' },
        { t: 'Dao bên em không bao giờ cùn đâu bác sĩ.', k: 'bad', why: 'Hứa chắc kiểu này là điều sale không được nói.' }
      ], key: 'Đón câu đùa của khách, nhưng chỉ hứa điều mình làm được.', src: 'Ghi chép onboarding' },

    { id: 'q17', g: 'npp', c: 'cx', who: 'Anh bên nhà phân phối', ctx: 'Cà phê đầu tháng với anh phụ trách bên nhà phân phối.', say: 'Nói thật với em, bán hàng bên em lãi chả được bao nhiêu.', mood: 'Bực, muốn được nghe',
      opts: [
        { t: 'Nghe như anh thấy bỏ công nhiều mà chưa bõ. Cụ thể chỗ nào lãi ít nhất anh nhỉ?', k: 'best', why: 'Nói ra cái anh ấy đang thấy, rồi hỏi cho ra vấn đề.' },
        { t: 'Vâng, để em báo sếp anh ạ.', k: 'ok', why: 'Đúng quy trình, nhưng chưa biết anh ấy vướng ở đâu.' },
        { t: 'Hãng khác còn lãi ít hơn anh ạ.', k: 'bad', why: 'So sánh và gạt đi cái anh ấy đang bực.' }
      ], key: 'Đối tác than: nói ra cái họ đang thấy, rồi hỏi cụ thể.', src: 'Voss 2016' },
    { id: 'q18', g: 'npp', c: 'ng', who: 'Anh bên nhà phân phối', ctx: 'Ăn trưa cùng sếp anh. Anh bên nhà phân phối kể đơn hàng vừa rồi như thể một mình anh ấy làm, dù anh theo bác sĩ từ đầu.', mood: 'Muốn ghi điểm với sếp',
      ask: 'Anh nói gì?',
      opts: [
        { t: 'Vâng, bên anh giao hàng nhanh thật, khoa khen mãi. (Về văn phòng thì gửi sếp tóm tắt việc mình đã làm với bác sĩ.)', k: 'best', why: 'Ghi nhận phần của đối tác, không giành công trước mặt, báo cáo riêng có bằng chứng.' },
        { t: 'Im lặng, về cũng không nói gì.', k: 'ok', why: 'Giữ hòa khí nhưng công sức của mình không ai biết.' },
        { t: 'Không phải đâu anh, em đi gặp bác sĩ từ đầu mà.', k: 'bad', why: 'Giành công trước mặt sếp, cả ba người cùng khó xử.' }
      ], key: 'Không giành công trước mặt; báo cáo riêng, có bằng chứng.', src: 'Ghi chép onboarding' },
    { id: 'q19', g: 'npp', c: 'ng', who: 'Anh bên nhà phân phối', ctx: 'Khoa mắt gọi anh phàn nàn ba ngày chưa có hàng. Anh gọi cho nhà phân phối.', mood: 'Anh đang sốt ruột',
      ask: 'Anh nói gì?',
      opts: [
        { t: 'Anh ơi, khoa mắt viện X đang cần hàng gấp, chậm ba ngày rồi. Anh xem giúp em vướng ở đâu, chiều nay em phải báo lại khoa.', k: 'best', why: 'Nói rõ chuyện gì, gấp cỡ nào, cần trước lúc nào.' },
        { t: 'Anh check giúp em đơn viện X nhé.', k: 'ok', why: 'Đúng việc, nhưng không thấy gấp, anh ấy dễ để sau.' },
        { t: 'Làm ăn kiểu gì thế anh?', k: 'bad', why: 'Trút giận thì hàng vẫn chưa đến, mà mất lòng thêm.' }
      ], key: 'Có sự cố: chuyện gì, gấp cỡ nào, cần trước lúc nào.', src: 'Goleman 1998' },

    { id: 'q20', g: 'kho', c: 'cx', who: 'Bác sĩ', ctx: 'Đang nói chuyện vui, anh lỡ miệng chê một hãng khác. Hóa ra bác sĩ đang dùng hãng đó.', mood: 'Bác sĩ hơi khựng',
      ask: 'Anh nói gì ngay sau đó?',
      opts: [
        { t: 'Chết, em nói vội quá, em xin lỗi. Em cũng chưa dùng hãng đó nên không nên nói thế. Bác sĩ dùng thấy ưng nhất ở điểm nào ạ?', k: 'best', why: 'Nhận ngay, rút lời, rồi để bác sĩ nói.' },
        { t: 'Lái sang chuyện khác như chưa có gì.', k: 'ok', why: 'Câu chê vẫn nằm đó, bác sĩ vẫn nhớ.' },
        { t: 'Nhiều bác sĩ khác cũng bảo thế mà ạ.', k: 'bad', why: 'Cãi cố, lại còn lôi người khác vào.' }
      ], key: 'Lỡ lời: nhận ngay, rút lại, để người kia nói.', src: 'Ghi chép onboarding' },
    { id: 'q21', g: 'kho', c: 'ng', who: 'Bác sĩ', ctx: 'Anh quên mất lịch hẹn. 2 giờ 15, bác sĩ gọi.', say: 'Em hẹn tôi hai giờ cơ mà?', mood: 'Phật ý',
      opts: [
        { t: 'Em xin lỗi bác sĩ, em ghi nhầm lịch, lỗi của em hoàn toàn. Bác sĩ cho em xin hai khung giờ khác, em sẽ đến sớm mười phút ạ.', k: 'best', why: 'Nhận lỗi gọn, không bịa cớ, đưa cách sửa luôn.' },
        { t: 'Dạ em xin lỗi bác sĩ ạ.', k: 'ok', why: 'Có xin lỗi nhưng chưa sửa được gì.' },
        { t: 'Dạ đường tắc quá bác sĩ ạ.', k: 'bad', why: 'Bịa cớ, bác sĩ biết là mất uy tín luôn.' }
      ], key: 'Xin lỗi cho đàng hoàng: nhận lỗi, không bịa cớ, đưa cách sửa.', src: 'Goleman 1998' },
    { id: 'q22', g: 'kho', c: 'hh', who: 'Khách trong bữa liên hoan', ctx: 'Liên hoan với khách, một anh trêu trước cả bàn.', say: 'Dạo này em phát tướng ra đấy nhỉ!', mood: 'Đùa, nhưng hơi quá',
      opts: [
        { t: 'Vâng, em đang giảm cân mà tiến độ chậm hơn chỉ tiêu doanh số anh ạ (cười). Mà anh dạo này còn đi đá bóng không?', k: 'best', why: 'Tự trêu một câu cho nhẹ không khí, rồi đổi chuyện.' },
        { t: 'Im, mặt hơi sầm lại.', k: 'ok', why: 'Cho người ta biết là mình không thích, nhưng cả bàn ngượng.' },
        { t: 'Trêu lại người kia về ngoại hình.', k: 'bad', why: 'Đùa kiểu "ăn miếng trả miếng" với khách là căng ngay.' }
      ], key: 'Bị trêu quá: cười nhẹ, đổi chuyện. Lặp lại thì nói riêng sau.', src: 'Martin và cộng sự 2003' }
  ];

  /* ---------- B. Hội thoại nhập vai: 8 bài, mỗi bài 4 lượt ---------- */
  var DIALOG = [
    { id: 'd1', g: 'bs', title: 'Bác sĩ vừa mổ xong', who: 'Bác sĩ trưởng khoa', ctx: '11 giờ trưa, hành lang khoa mắt. Bác sĩ vừa xong buổi mổ sáng, tay cầm cốc nước, mắt đỏ.',
      turns: [
        { say: 'Lại em à. Mệt lắm, có gì nói nhanh.', c: 'cx', opts: [
          { t: 'Sáng nay chắc bác sĩ mổ nhiều lắm ạ. Em xin đúng một phút thôi, không thì em quay lại chiều ạ.', k: 'best', why: 'Thấy bác sĩ mệt, xin ít thời gian, để bác sĩ chọn.', re: 'Sáu ca. Thôi nói đi, một phút.' },
          { t: 'Dạ em có sản phẩm mới muốn giới thiệu với bác sĩ ạ.', k: 'ok', why: 'Vào thẳng việc lúc bác sĩ đang mệt.', re: 'Lại sản phẩm mới. Hôm khác đi.' },
          { t: 'Bác sĩ mệt thì nghe em nói chuyện cho vui ạ.', k: 'bad', why: 'Bác sĩ vừa bảo mệt mà vẫn đùa.', re: '(Nhíu mày) Tôi không có thời gian đâu.' } ] },
        { say: 'Rồi, em cần gì?', c: 'ng', opts: [
          { t: 'Em chỉ muốn hỏi: mấy ca sáng nay có chỗ nào làm bác sĩ mất thêm thời gian không ạ?', k: 'best', why: 'Một câu, hỏi về việc của bác sĩ.', re: 'Có, một ca đường rạch không kín, phải khâu thêm.' },
          { t: 'Dạ em kể nhanh bốn công nghệ của dao bên em ạ…', k: 'ok', why: 'Nói về mình khi chưa biết bác sĩ cần gì.', re: 'Mấy cái đó tôi nghe rồi.' },
          { t: 'Dạ em muốn bác sĩ dùng thử giúp em ạ.', k: 'bad', why: 'Nói cái mình cần, không phải cái bác sĩ cần.', re: 'Em cần chứ tôi có cần đâu.' } ] },
        { say: 'Mà hôm nay nóng, điều hòa phòng mổ lại yếu.', c: 'hn', opts: [
          { t: 'Nóng thế mà mổ liền tù tì chắc mệt thật. Hôm đông thì bác sĩ mổ tầm bao nhiêu ca ạ?', k: 'best', why: 'Thông cảm, rồi hỏi tiếp, vừa tự nhiên vừa có thêm thông tin.', re: 'Hôm đông thì tám, mười ca.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Câu chuyện dừng luôn.', re: '(Im lặng, uống nước)' },
          { t: 'Bên viện kia còn nóng hơn bác sĩ ạ.', k: 'bad', why: 'Lôi chuyện chỗ khác vào, bác sĩ chẳng quan tâm.', re: 'Thế à.' } ] },
        { say: 'Thôi tôi phải đi khám tiếp.', c: 'ng', opts: [
          { t: 'Vâng, em cảm ơn bác sĩ. Tuần sau em xin mười phút sau buổi mổ, em mang cách xử lý đường rạch cho bác sĩ xem nhé.', k: 'best', why: 'Cảm ơn, hẹn lại bằng đúng cái bác sĩ vừa kể.', re: 'Ừ, thứ ba đi.' },
          { t: 'Vâng, em chào bác sĩ ạ.', k: 'ok', why: 'Lịch sự nhưng không có lần sau.', re: 'Ừ.' },
          { t: 'Bác sĩ cho em thêm năm phút thôi ạ.', k: 'bad', why: 'Vừa hứa một phút xong.', re: 'Không được, tôi bảo rồi.' } ] }
      ], key: 'Gặp người đang mệt: một câu thông cảm, một câu hỏi, một lời hẹn có lý do.' },

    { id: 'd2', g: 'dd', title: 'Bị chặn ở cửa khoa', who: 'Chị điều dưỡng trưởng', ctx: 'Lần thứ hai trong tuần anh đến khoa. Chị điều dưỡng trưởng đứng ở quầy, đang ghi sổ.',
      turns: [
        { say: 'Lại em à? Bác sĩ không tiếp bên bán hàng đâu.', c: 'cx', opts: [
          { t: 'Vâng, chắc ngày nào khoa cũng bị bọn em làm phiền chị nhỉ. Em không vào đâu, em hỏi chị một tí thôi.', k: 'best', why: 'Nói ra cái chị đang ngán, hứa không làm điều chị không muốn.', re: 'Ừ, hỏi gì?' },
          { t: 'Em bên vật tư chứ không phải trình dược đâu chị.', k: 'ok', why: 'Đúng nhưng nghe như cãi.', re: 'Thì cũng thế cả.' },
          { t: 'Chị cho em vào tí thôi mà.', k: 'bad', why: 'Chị vừa nói không.', re: 'Chị bảo rồi đấy.' } ] },
        { say: 'Hỏi gì?', c: 'hn', opts: [
          { t: 'Dạo này khoa mình mổ đông không chị? Em thấy hành lang kín người.', k: 'best', why: 'Hỏi chuyện của chị, dựa vào cái mình thấy.', re: 'Đông lắm, cuối năm mà.' },
          { t: 'Bao giờ bác sĩ rảnh hả chị?', k: 'ok', why: 'Hỏi thẳng quá, chị dễ đáp "không biết".', re: 'Chị không biết được.' },
          { t: 'Khoa mình đang dùng dao hãng nào ạ?', k: 'bad', why: 'Chưa quen đã hỏi chuyện nhạy cảm.', re: 'Cái đấy em hỏi phòng vật tư.' } ] },
        { say: 'Đông lắm, mấy đứa điều dưỡng chạy không kịp.', c: 'cx', opts: [
          { t: 'Thế thì cả khoa vất vả thật. Có việc gì vặt em đỡ được thì chị cứ sai em nhé.', k: 'best', why: 'Thông cảm và đề nghị giúp, không đòi gì.', re: '(Cười) Thôi, em ra ghế kia ngồi đợi.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Bỏ qua lúc có thể làm thân.', re: '(Quay lại ghi sổ)' },
          { t: 'Thế bác sĩ càng cần dao tốt chị nhỉ.', k: 'bad', why: 'Chị đang kể khổ mà mình lái sang bán.', re: '(Lắc đầu)' } ] },
        { say: 'Thôi em cứ ngồi đấy, lúc nào bác sĩ ra chị bảo.', c: 'ng', opts: [
          { t: 'Em cảm ơn chị nhiều. Hôm nay không kịp thì chị bảo em lần sau nên đến giờ nào nhé.', k: 'best', why: 'Cảm ơn và xin luôn thông tin cho lần sau.', re: 'Chiều thứ năm thường vắng.' },
          { t: 'Vâng, em cảm ơn chị.', k: 'ok', why: 'Đúng, nhưng lần sau vẫn đến mò.', re: 'Ừ.' },
          { t: 'Chị báo bác sĩ luôn giúp em được không?', k: 'bad', why: 'Vừa được giúp đã đòi thêm.', re: 'Chị đang bận mà em.' } ] }
      ], key: 'Người giữ cửa: hiểu họ, hỏi chuyện họ, đề nghị giúp, rồi mới xin thông tin.' },

    { id: 'd3', g: 'vp', title: 'Bữa trưa văn phòng', who: 'Hai chị đồng nghiệp', ctx: 'Quán cơm gần công ty. Anh mới vào được hai tuần.',
      turns: [
        { say: 'Em mới vào, thấy công ty mình thế nào?', c: 'hh', opts: [
          { t: 'Vui chị ạ, mọi người dễ gần. Mỗi tội em vẫn chưa nhớ hết tên ai với ai (cười). Chị vào lâu chưa?', k: 'best', why: 'Tích cực, tự trêu nhẹ, hỏi lại cho chị nói.', re: 'Chị được ba năm rồi.' },
          { t: 'Cũng được chị ạ.', k: 'ok', why: 'Cụt, khó nói tiếp.', re: '(Gật đầu)' },
          { t: 'Việc nhiều hơn em tưởng chị ạ.', k: 'bad', why: 'Mới tuần thứ hai đã than.', re: 'Thế à…' } ] },
        { say: 'Chị được ba năm. Mà sếp mình khó lắm đấy, em cẩn thận.', c: 'cx', opts: [
          { t: 'Thế ạ? Chị mách em với, làm với anh ấy cần để ý nhất cái gì?', k: 'best', why: 'Biến lời cảnh báo thành câu hỏi học hỏi, không hùa chê.', re: 'Báo cáo phải có số, đừng nói chung chung.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'An toàn nhưng không học được gì.', re: '(Ăn tiếp)' },
          { t: 'Đúng chị, em cũng thấy anh ấy khó.', k: 'bad', why: 'Mới vào đã hùa chê sếp, dễ bị đồn.', re: '(Liếc chị bên cạnh)' } ] },
        { say: 'À mà lương em được bao nhiêu? Chị hỏi chơi thôi.', c: 'hh', opts: [
          { t: 'Haha, cái này em được dặn giữ như mật khẩu ATM chị ạ. Mà hồi mới vào chị thấy cái gì khó nhất?', k: 'best', why: 'Từ chối bằng câu đùa, rồi đổi sang chuyện khác.', re: '(Cười) Ừ, phải. Khó nhất là nhớ mã hàng.' },
          { t: 'Em xin phép không nói chị ạ.', k: 'ok', why: 'Đúng nhưng hơi cứng.', re: 'Ừ thôi.' },
          { t: 'Nói luôn con số.', k: 'bad', why: 'Dễ thành so bì.', re: 'Ồ, hơn chị hồi đấy.' } ] },
        { say: 'Khó nhất là nhớ mã hàng, cả trăm mã.', c: 'td', opts: [
          { t: 'Công nhận khó. Chị có mẹo gì nhớ nhanh không, chỉ em với?', k: 'best', why: 'Đồng tình rồi xin kinh nghiệm, chị thấy được tôn trọng.', re: 'Có, nhớ theo ca mổ. Mai chị chỉ.' },
          { t: 'Em có app học rồi chị ạ.', k: 'ok', why: 'Cắt mạch chuyện.', re: 'À, thế thì tốt.' },
          { t: 'Em thuộc hết rồi chị ạ.', k: 'bad', why: 'Khoe, chị mất hứng.', re: '(Im)' } ] }
      ], key: 'Mới vào công ty: vui vẻ, hỏi để học, đứng ngoài chuyện chê sếp và chuyện lương.' },

    { id: 'd4', g: 'sep', title: 'Báo tin trượt thầu', who: 'Sếp trực tiếp', ctx: 'Sáng thứ hai. Anh vừa biết gói thầu ở một tỉnh đã có kết quả, mình không trúng.',
      turns: [
        { say: 'Gói ở tỉnh đó có kết quả chưa em?', c: 'ng', opts: [
          { t: 'Có rồi anh, mình trượt. Em xem lý do rồi, có đề xuất luôn, anh cho em mười phút nhé.', k: 'best', why: 'Kết quả trước, báo là đã có phân tích.', re: 'Ừ, nói đi.' },
          { t: 'Dạ, chuyện là thế này anh ạ…', k: 'ok', why: 'Vòng vo, sếp phải đoán.', re: 'Trúng hay trượt?' },
          { t: 'Em chưa xem anh ạ.', k: 'bad', why: 'Nói dối khi đã biết.', re: 'Chưa xem? Có từ thứ sáu rồi mà.' } ] },
        { say: 'Sao lại trượt?', c: 'cx', opts: [
          { t: 'Biên bản ghi mình không đạt một tiêu chí kỹ thuật. Em chụp biên bản đây anh.', k: 'best', why: 'Có bằng chứng, không đổ cho ai.', re: 'Tiêu chí nào?' },
          { t: 'Chắc do giá anh ạ.', k: 'ok', why: 'Đoán, chưa có căn cứ.', re: 'Chắc hay chắc chắn?' },
          { t: 'Do bên nhà phân phối nộp chậm anh ạ.', k: 'bad', why: 'Đổ lỗi khi chưa kiểm.', re: 'Có bằng chứng không?' } ] },
        { say: 'Thế lần sau làm sao?', c: 'ng', opts: [
          { t: 'Em đề xuất hai việc: gặp khoa sớm từ lúc họ lên cấu hình, và nhắc nhà phân phối chuẩn bị giấy tờ trước một tháng.', k: 'best', why: 'Cụ thể, có mốc, đúng việc của sale.', re: 'Được, làm kế hoạch gửi anh.' },
          { t: 'Em sẽ cố gắng hơn anh ạ.', k: 'ok', why: 'Có lòng nhưng không có việc cụ thể.', re: 'Cố gắng là làm gì?' },
          { t: 'Hay mình nhờ người quen trong hội đồng anh ạ.', k: 'bad', why: 'Gợi ý làm sai quy định đấu thầu.', re: 'Không. Mình làm đúng luật.' } ] },
        { say: 'Được, làm kế hoạch gửi anh.', c: 'ng', opts: [
          { t: 'Vâng, trước năm giờ chiều mai em gửi anh.', k: 'best', why: 'Hẹn giờ rõ.', re: 'Ok.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Không có hạn.', re: 'Khi nào?' },
          { t: 'Lúc nào rảnh em gửi anh nhé.', k: 'bad', why: 'Không cam kết gì.', re: '(Nhíu mày)' } ] }
      ], key: 'Báo tin xấu: kết quả, bằng chứng, đề xuất, hạn gửi.' },

    { id: 'd5', g: 'doi', title: 'Làm quen ở hội nghị', who: 'Một bác sĩ trẻ', ctx: 'Giờ giải lao ở hội nghị. Anh đứng cạnh một bác sĩ trẻ ở bàn cà phê.',
      turns: [
        { say: '(Đang rót cà phê, không nói gì)', c: 'hn', opts: [
          { t: 'Bài vừa rồi anh thấy thế nào? Em nghe đoạn biến chứng thấy hay mà chưa hiểu hết.', k: 'best', why: 'Lấy bài vừa nghe làm cớ, khiêm tốn, mời người ta nói.', re: 'À, đoạn đấy khó thật. Viện tôi cũng đang gặp.' },
          { t: 'Cà phê ở đây ngon không anh?', k: 'ok', why: 'Nhẹ nhàng nhưng ít chuyện để nói tiếp.', re: 'Cũng được.' },
          { t: 'Em là sale vật tư, em xin giới thiệu…', k: 'bad', why: 'Chưa quen đã bán.', re: '(Gật đầu, quay đi)' } ] },
        { say: 'Viện tôi cũng đang gặp ca như thế.', c: 'hn', opts: [
          { t: 'Thế ạ? Ca đấy anh xử lý thế nào?', k: 'best', why: 'Hỏi tiếp đúng cái người ta vừa nói.', re: 'Phải khâu thêm, mất gần hai mươi phút.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Chuyện dừng lại.', re: '(Uống cà phê)' },
          { t: 'Anh dùng dao hãng nào ạ?', k: 'bad', why: 'Nhảy sang hàng quá sớm.', re: 'Không nhớ.' } ] },
        { say: 'Khâu thêm, mất gần hai mươi phút. Mà em làm ở đâu?', c: 'ng', opts: [
          { t: 'Em làm sale vật tư mắt bên MANI anh ạ. Nghe anh kể mới thấy em còn phải học nhiều.', k: 'best', why: 'Giới thiệu ngắn, khiêm tốn, không bán ngay.', re: 'À, MANI. Có nghe.' },
          { t: 'Em bên MANI, dao bên em giúp đường rạch tự kín tốt lắm anh ạ.', k: 'ok', why: 'Hơi vội bán.', re: 'Ừ, để xem.' },
          { t: 'Em làm tự do thôi anh.', k: 'bad', why: 'Nói không thật.', re: '(Nhìn hơi lạ)' } ] },
        { say: 'Thôi, sắp vào phiên rồi.', c: 'ng', opts: [
          { t: 'Anh cho em kết bạn Zalo nhé, em gửi anh tài liệu về đúng cái ca anh vừa kể.', k: 'best', why: 'Xin liên lạc có lý do gắn với chuyện người ta vừa nói.', re: 'Được, quét mã đi.' },
          { t: 'Vâng, chào anh ạ.', k: 'ok', why: 'Mất liên lạc.', re: 'Chào em.' },
          { t: 'Anh cho em xin số điện thoại riêng ạ.', k: 'bad', why: 'Xin số không có lý do, người ta ngại.', re: 'Để lúc khác.' } ] }
      ], key: 'Làm quen: lấy cái đang có làm cớ, hỏi tiếp, giới thiệu ngắn, xin liên lạc có lý do.' },

    { id: 'd6', g: 'npp', title: 'Nhà phân phối than phiền', who: 'Anh giám đốc nhà phân phối', ctx: 'Gặp định kỳ đầu quý ở văn phòng nhà phân phối. Anh ấy rót trà, thở dài.',
      turns: [
        { say: 'Nói thật, bán hàng bên em lãi ít quá, anh em chán rồi.', c: 'cx', opts: [
          { t: 'Nghe như anh thấy bỏ công nhiều mà chưa bõ. Chỗ nào anh thấy tốn công nhất ạ?', k: 'best', why: 'Nói ra cái anh ấy đang thấy, rồi hỏi cụ thể.', re: 'Đúng thế. Viện xa, đi lại nhiều mà lấy có tí.' },
          { t: 'Vâng, em báo sếp anh ạ.', k: 'ok', why: 'Đúng quy trình, nhưng chưa hiểu vấn đề.', re: 'Báo mãi rồi.' },
          { t: 'Hãng khác còn lãi ít hơn anh ạ.', k: 'bad', why: 'Gạt đi cái anh ấy đang bực.', re: 'Em thì biết gì.' } ] },
        { say: 'Viện xa, đi lại nhiều mà lấy có tí.', c: 'hn', opts: [
          { t: 'Trong mấy viện xa, viện nào anh thấy tốn công nhất mà lấy ít nhất?', k: 'best', why: 'Hỏi tiếp cho ra đúng chỗ cần xử lý.', re: 'Mấy viện huyện, tháng lấy vài hộp.' },
          { t: 'Vâng, đi xa vất vả thật.', k: 'ok', why: 'Thông cảm nhưng chưa đào sâu.', re: 'Ừ.' },
          { t: 'Thế anh bỏ mấy viện đó đi.', k: 'bad', why: 'Đưa giải pháp vội, có khi trái chiến lược.', re: 'Bỏ thì lấy đâu doanh số?' } ] },
        { say: 'Mấy viện huyện, tháng lấy vài hộp.', c: 'ng', opts: [
          { t: 'Hay thế này anh: em đi cùng anh em một chuyến cho cả cụm, tiện giới thiệu thêm hàng cho khoa luôn. Anh thấy được không?', k: 'best', why: 'Đề xuất trong phạm vi mình làm được, hỏi ý anh ấy.', re: 'Cũng được, tháng sau đi.' },
          { t: 'Em báo sếp xem có hỗ trợ gì không anh.', k: 'ok', why: 'Đúng quy trình nhưng chưa có gì cụ thể.', re: 'Ừ, báo đi.' },
          { t: 'Em sẽ xin thêm chiết khấu cho anh.', k: 'bad', why: 'Hứa vượt quyền; không làm được là mất uy tín.', re: 'Em hứa đấy nhé.' } ] },
        { say: 'Cũng được, tháng sau đi.', c: 'ng', opts: [
          { t: 'Vâng, thứ sáu này em gửi anh lịch với danh sách viện.', k: 'best', why: 'Chốt bằng việc cụ thể, có hạn.', re: 'Ok em.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Không có hạn.', re: 'Nhớ đấy.' },
          { t: 'Lúc nào rảnh em nhắn anh.', k: 'bad', why: 'Không cam kết.', re: '(Thở dài)' } ] }
      ], key: 'Đối tác than: nói ra cái họ thấy, hỏi đến chỗ cụ thể, đề xuất trong phạm vi mình, chốt hạn.' },

    { id: 'd7', g: 'bs', title: 'Bác sĩ kể chuyện vui', who: 'Bác sĩ quen', ctx: 'Sau giao ban sáng, bác sĩ đang thoải mái, gọi anh vào phòng.',
      turns: [
        { say: 'Tuần trước tôi vừa chạy xong bán marathon đầu tiên đấy.', c: 'td', opts: [
          { t: 'Ối, thật ạ? Hai mốt cây luôn! Bác sĩ chạy hết bao lâu?', k: 'best', why: 'Mừng thật, hỏi thêm cho bác sĩ kể.', re: 'Hơn hai tiếng. Mệt mà sướng.' },
          { t: 'Hay quá bác sĩ ạ.', k: 'ok', why: 'Có khen nhưng nhạt.', re: 'Ừ.' },
          { t: 'Chạy nhiều đau gối lắm bác sĩ ạ.', k: 'bad', why: 'Người ta đang khoe mà dội nước lạnh.', re: 'Ừ, biết rồi.' } ] },
        { say: 'Hơn hai tiếng. Mệt mà sướng.', c: 'hn', opts: [
          { t: 'Vừa mổ vừa tập thì bác sĩ xếp giờ kiểu gì ạ? Em cũng muốn tập mà lười quá.', k: 'best', why: 'Hỏi tiếp, tự trêu nhẹ.', re: '(Cười) Dậy năm giờ sáng, chả có cách nào khác.' },
          { t: 'Bác sĩ giỏi quá ạ.', k: 'ok', why: 'Khen chung chung.', re: 'Bình thường thôi.' },
          { t: 'Em chạy mười cây rồi ạ.', k: 'bad', why: 'Kéo chuyện về mình.', re: 'Thế à.' } ] },
        { say: 'Dậy năm giờ sáng, chả có cách nào khác.', c: 'hh', opts: [
          { t: 'Năm giờ thì em đang mơ giấc thứ hai ạ (cười). Chắc phải học bác sĩ thôi.', k: 'best', why: 'Tự trêu mình, khen khéo bác sĩ.', re: '(Cười) Tập dần là quen.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Bỏ qua lúc có thể làm không khí vui.', re: '(Gật đầu)' },
          { t: 'Ngủ ít thế mổ có run tay không bác sĩ?', k: 'bad', why: 'Đùa chạm vào tay nghề, dễ bị coi là xúc phạm.', re: '(Không vui) Không.' } ] },
        { say: 'Thôi nói chuyện chính đi, em cần gì?', c: 'ng', opts: [
          { t: 'Lần trước bác sĩ bảo muốn xem lại phần đường rạch. Em mang tài liệu đây, em xin năm phút ạ.', k: 'best', why: 'Nối đúng cái bác sĩ đã nói lần trước, ngắn.', re: 'Ừ, đưa tôi xem.' },
          { t: 'Dạ em giới thiệu sản phẩm mới ạ.', k: 'ok', why: 'Không gắn với cái bác sĩ cần.', re: 'Sản phẩm gì?' },
          { t: 'Không có gì đâu ạ, em ghé chơi thôi.', k: 'bad', why: 'Bác sĩ mời nói việc mà mình bỏ qua.', re: 'Thế thôi nhé.' } ] }
      ], key: 'Chuyện vui là cầu nối: mừng cùng, hỏi tiếp, tự trêu nhẹ, khách mời thì vào việc.' },

    { id: 'd8', g: 'kho', title: 'Lỡ lời chê hãng khác', who: 'Bác sĩ', ctx: 'Buổi gặp đang vui. Anh lỡ miệng: "Dao hãng kia hay cùn lắm." Bác sĩ đang dùng đúng hãng đó.',
      turns: [
        { say: 'Tôi đang dùng hãng đấy, thấy có cùn đâu.', c: 'cx', opts: [
          { t: 'Chết, em nói vội quá, em xin lỗi bác sĩ. Em chưa dùng nên không nên nói thế. Bác sĩ dùng thấy ưng nhất ở điểm nào ạ?', k: 'best', why: 'Nhận ngay, rút lời, để bác sĩ nói.', re: 'Giá ổn, giao hàng đều.' },
          { t: 'Vâng ạ.', k: 'ok', why: 'Câu chê vẫn nằm đó.', re: '(Im)' },
          { t: 'Nhiều bác sĩ khác cũng bảo thế mà ạ.', k: 'bad', why: 'Cãi cố, lôi người khác vào.', re: 'Bác sĩ nào?' } ] },
        { say: 'Giá ổn, giao hàng đều.', c: 'hn', opts: [
          { t: 'Giá ổn mà giao đều thì quý thật. Thế có lúc nào bác sĩ thấy chưa ưng không ạ?', k: 'best', why: 'Ghi nhận cái tốt của hãng kia, rồi hỏi mở.', re: 'Thỉnh thoảng có lô hơi lóa dưới kính.' },
          { t: 'Bên em cũng giao đều ạ.', k: 'ok', why: 'So sánh hơi sớm.', re: 'Ừ.' },
          { t: 'Rẻ thì chất lượng cũng…', k: 'bad', why: 'Lại chê lần nữa.', re: '(Nhíu mày)' } ] },
        { say: 'Thỉnh thoảng có lô hơi lóa dưới kính.', c: 'hn', opts: [
          { t: 'Lóa thì bác sĩ hay bị lúc nào ạ?', k: 'best', why: 'Hỏi cho rõ trước khi nói về hàng mình.', re: 'Lúc rạch đường chính, đèn hắt vào.' },
          { t: 'Dao bên em chống lóa ạ.', k: 'ok', why: 'Đúng hướng nhưng nói hơi sớm.', re: 'Thế à.' },
          { t: 'Đấy, em nói có sai đâu.', k: 'bad', why: 'Hả hê, bác sĩ mất mặt.', re: '(Không vui)' } ] },
        { say: 'Lúc rạch đường chính, đèn hắt vào.', c: 'ng', opts: [
          { t: 'Hay em gửi bác sĩ hai cái dùng thử đúng bước đó, rồi em quay lại nghe bác sĩ nhận xét nhé.', k: 'best', why: 'Để bác sĩ tự thử, không chê ai.', re: 'Được, để tôi thử.' },
          { t: 'Dao bên em tốt hơn hẳn ạ.', k: 'ok', why: 'Khẳng định khi chưa có bằng chứng.', re: 'Để xem đã.' },
          { t: 'Bác sĩ đổi hẳn sang bên em đi ạ.', k: 'bad', why: 'Ép quá sớm.', re: 'Từ từ đã.' } ] }
      ], key: 'Lỡ lời: nhận ngay, ghi nhận cái tốt của người khác, hỏi tiếp, để khách tự thử.' }
  ];

  /* ---------- D. Kho câu ---------- */
  var BANK = [
    { name: 'Mở lời', lines: ['Anh cũng đi hội nghị à? Sáng nay anh nghe phiên nào?', 'Hôm nay khoa đông thế chị nhỉ.', 'Em thấy… (cái đang có trước mắt), anh có thấy thế không?'] },
    { name: 'Hỏi tiếp', lines: ['Thế ạ? Rồi sao nữa?', 'Lúc đấy anh xử lý kiểu gì?', 'Cái gì khó nhất trong vụ đấy hả anh?', 'Nếu làm lại, anh sẽ làm khác chỗ nào?'] },
    { name: 'Nói ra cái người kia đang thấy', lines: ['Nghe như anh đang bận lắm.', 'Chắc vụ này làm anh bực lắm nhỉ.', 'Chắc chị nghe câu này đến thuộc rồi.'] },
    { name: 'Từ chối khéo', lines: ['Cái này em giữ riêng chị ạ, mà chị đang cần em góp ý gì không?', 'Cái này em không tự quyết được, em hỏi lại rồi báo anh trước… nhé.', 'Hôm nay em kẹt mất rồi, em hẹn anh… được không?'] },
    { name: 'Xin lỗi', lines: ['Em xin lỗi, lỗi của em, em không bào chữa.', 'Em sửa thế này…, và từ giờ em sẽ…'] },
    { name: 'Cảm ơn, khen cho thật', lines: ['Không có chị chắc hôm nay em đứng đây đến chiều.', 'Anh nói đoạn đấy em hiểu ngay luôn.', 'Em học được của anh cái… (việc cụ thể).'] },
    { name: 'Đùa an toàn (đùa về mình)', lines: ['Dạo này đầu em đơ quá (khi quên tên, quên việc nhỏ).', 'Tiến độ chậm hơn chỉ tiêu ạ (tự trêu về mình).', 'Cái này em giữ như mật khẩu ATM (khi từ chối chuyện riêng).'] },
    { name: 'Quay lại việc chính', lines: ['À nói đến đây em mới nhớ cái bác sĩ hỏi lần trước…', 'Em xin năm phút đúng cái bác sĩ đang quan tâm thôi ạ.', 'Để khỏi mất thời gian của anh, em vào việc luôn nhé.'] }
  ];

  /* ---------- Quy tắc và nguồn ---------- */
  var RULES = {
    do: ['Tự trào nhẹ về mình', 'Đùa về tình huống chung: kẹt xe, deadline, máy in', 'Một câu đùa rồi quay lại việc chính', 'Cười cùng người khác', 'Khen cụ thể, có thật'],
    dont: ['Đùa về ngoại hình, tuổi, giới, vùng miền, chính trị, tôn giáo', 'Đùa khi người kia đang mệt, buồn, đang bị phê bình hoặc đang vội', 'Kéo dài, đùa liên tiếp', 'Cười một người trước mặt người khác', 'Hứa tuyệt đối: "không bao giờ", "không ai bằng"'],
    styles: [
      { n: 'Gắn kết', d: 'Làm mọi người cùng vui, giảm căng thẳng', ok: true },
      { n: 'Tự vực', d: 'Nhìn nhẹ nhàng khi gặp chuyện khó', ok: true },
      { n: 'Công kích', d: 'Chế giễu người khác để mình nổi lên', ok: false },
      { n: 'Tự hạ', d: 'Tự bôi xấu mình để được chấp nhận', ok: false }
    ],
    sources: [
      'Bitterly, Brooks, Schweitzer (2017). Risky Business: When Humor Increases and Decreases Status. Journal of Personality and Social Psychology 112(3).',
      'Martin và cộng sự (2003). Humor Styles Questionnaire. Journal of Research in Personality 37.',
      'Huang, Yeomans, Brooks, Minson, Gino (2017). It Doesn\u2019t Hurt to Ask. Journal of Personality and Social Psychology 113(3).',
      'Gable, Reis, Impett, Asher (2004). What Do You Do When Things Go Right? Journal of Personality and Social Psychology 87(2).',
      'Epley, Schroeder (2014). Mistakenly Seeking Solitude. Journal of Experimental Psychology: General 143(5).',
      'Boothby, Bohns (2021). Personality and Social Psychology Bulletin 47(5).',
      'Goleman (1998). What Makes a Leader? Harvard Business Review.',
      'Voss (2016). Never Split the Difference.'
    ],
    note: 'Quy tắc "7–38–55" của Mehrabian thường bị hiểu sai. Theo chính tác giả, các con số chỉ áp dụng khi người nói bày tỏ thích hay không thích và lời nói mâu thuẫn với giọng điệu, nên app không dùng.'
  };

  return { CRIT: CRIT, GROUPS: GROUPS, QUICK: QUICK, DIALOG: DIALOG, BANK: BANK, RULES: RULES };
})();
