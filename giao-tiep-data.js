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
    { id: 'q1', g: 'doi', c: 'hn', who: 'Người lạ ở hội nghị', ctx: 'Trong thang máy hội nghị nhãn khoa, người đứng cạnh đeo thẻ đại biểu, cả hai đều im lặng.', mood: 'Trung tính, có thể hơi ngại',
      ask: 'Bạn mở lời thế nào?',
      opts: [
        { t: 'Anh cũng dự hội nghị ạ? Phiên sáng nay anh thấy phần nào đáng nghe nhất?', k: 'best', why: 'Dựa vào điểm chung có sẵn (tấm thẻ), rồi hỏi câu mở để người kia nói.' },
        { t: 'Thang máy chậm thật nhỉ.', k: 'ok', why: 'An toàn nhưng dễ cụt: người kia chỉ cần gật đầu là hết chuyện.' },
        { t: 'Im lặng, mở điện thoại xem.', k: 'bad', why: 'Bỏ lỡ cơ hội. Nghiên cứu cho thấy người lạ thường sẵn lòng trò chuyện hơn mình nghĩ.' }
      ], key: 'Mở lời bằng điểm chung có sẵn, rồi hỏi một câu mở.', src: 'Epley, Schroeder 2014' },
    { id: 'q2', g: 'doi', c: 'hh', who: 'Bạn cũ', ctx: 'Ở đám cưới, một người reo lên: "Ơ, lâu lắm mới gặp! Dạo này thế nào?" Bạn nhớ mặt nhưng quên tên.', say: 'Ơ, lâu lắm mới gặp! Dạo này thế nào?', mood: 'Vui, hào hứng',
      opts: [
        { t: 'Vui quá! Xin lỗi nhé, đầu mình dạo này như ổ cứng đầy, nhắc mình tên đầy đủ với, để mình lưu cho chuẩn.', k: 'best', why: 'Thật thà, tự trào nhẹ về mình, không làm người kia mất mặt.' },
        { t: 'Vẫn thế thôi! Còn bạn dạo này làm ở đâu?', k: 'ok', why: 'Giữ được câu chuyện, nhưng càng nói lâu càng khó hỏi lại tên.' },
        { t: 'Gọi đại một cái tên nghe quen quen.', k: 'bad', why: 'Gọi sai tên gây ngượng hơn nhiều so với thừa nhận quên.' }
      ], key: 'Quên tên thì nhận sớm, kèm một câu tự trào nhẹ.', src: 'Martin và cộng sự 2003 (hài hước gắn kết)' },
    { id: 'q3', g: 'doi', c: 'cx', who: 'Người chen hàng', ctx: 'Đang xếp hàng mua cà phê, một người bước lên đứng trước bạn.', mood: 'Bạn khó chịu; người kia có thể không để ý',
      ask: 'Bạn nói gì?',
      opts: [
        { t: 'Anh ơi, em đang xếp hàng ở đây ạ, chắc anh không để ý.', k: 'best', why: 'Giả định người kia có thiện ý, nói rõ ràng, giữ thể diện cho cả hai.' },
        { t: 'Thôi kệ, nhịn cho xong.', k: 'ok', why: 'Tránh va chạm, nhưng chưa nói được điều mình cần.' },
        { t: 'Nói to: "Có người xếp hàng mà!"', k: 'bad', why: 'Làm người kia mất mặt trước đám đông, dễ thành cãi nhau.' }
      ], key: 'Nói thẳng nhưng để người kia một lối ra.', src: 'Goleman 1998 (tự điều chỉnh)' },

    { id: 'q4', g: 'vp', c: 'hh', who: 'Đồng nghiệp', ctx: 'Giờ nghỉ, một đồng nghiệp hỏi thẳng chuyện lương.', say: 'Lương em bây giờ được bao nhiêu thế?', mood: 'Tò mò',
      opts: [
        { t: 'Haha, cái này công ty dặn giữ như bí mật quốc gia anh ạ. Mà anh đang tính chuyện gì à, cần em góp ý gì không?', k: 'best', why: 'Từ chối bằng câu đùa về tình huống, rồi hỏi tiếp để hiểu ý người kia.' },
        { t: 'Dạ cái này em xin phép không chia sẻ ạ.', k: 'ok', why: 'Đúng nhưng hơi khô, người kia dễ thấy bị chặn.' },
        { t: 'Nói thật con số.', k: 'bad', why: 'Dễ gây so bì và có thể trái quy định công ty.' }
      ], key: 'Từ chối chuyện riêng bằng một câu nhẹ nhàng, rồi đưa câu chuyện sang hướng khác.', src: 'Martin và cộng sự 2003' },
    { id: 'q5', g: 'vp', c: 'cx', who: 'Nhóm ăn trưa', ctx: 'Bữa trưa, mọi người đang nói xấu một chị vắng mặt, rồi quay sang hỏi bạn.', say: 'Em thấy đúng không?', mood: 'Mọi người muốn bạn đứng về phía họ',
      opts: [
        { t: 'Em chưa làm việc nhiều với chị ấy nên không dám nhận xét ạ. Mà quán này ai chọn đấy, ngon thế?', k: 'best', why: 'Không tham gia, không phán xét ai, chuyển chủ đề nhẹ nhàng.' },
        { t: 'Nói sau lưng người ta không hay đâu ạ.', k: 'ok', why: 'Đúng nguyên tắc, nhưng làm cả bàn mất mặt, dễ bị xa lánh.' },
        { t: 'Gật đầu, kể thêm một chuyện về chị ấy.', k: 'bad', why: 'Chuyện sẽ đến tai người vắng mặt, và mọi người cũng sẽ dè chừng bạn.' }
      ], key: 'Đứng ngoài chuyện nói xấu mà không lên lớp ai.', src: 'Goleman 1998 (kỹ năng xã hội)' },
    { id: 'q6', g: 'vp', c: 'td', who: 'Đồng nghiệp', ctx: 'Đồng nghiệp vừa được thăng chức, chạy sang kể với bạn.', say: 'Anh vừa được lên trưởng nhóm đấy!', mood: 'Rất vui, muốn được chia vui',
      opts: [
        { t: 'Chúc mừng anh! Xứng đáng quá. Vai mới anh phụ trách thêm mảng nào ạ?', k: 'best', why: 'Đáp chủ động, tích cực: hào hứng và hỏi thêm.' },
        { t: '(Vẫn nhìn máy tính) Chúc mừng anh nhé.', k: 'ok', why: 'Tích cực nhưng thụ động, người kia thấy mình không được quan tâm.' },
        { t: 'Vậy là việc nhiều hơn rồi, coi chừng cháy nhé.', k: 'bad', why: 'Dội nước lạnh vào tin vui, làm mối quan hệ xấu đi.' }
      ], key: 'Khi người khác có tin vui: hào hứng thật, rồi hỏi thêm một câu.', src: 'Gable và cộng sự 2004' },

    { id: 'q7', g: 'sep', c: 'ng', who: 'Sếp', ctx: 'Gói thầu nhỏ bạn theo vừa trượt. Sếp hỏi trong hành lang.', say: 'Gói đó sao rồi em?', mood: 'Cần thông tin nhanh',
      opts: [
        { t: 'Dạ mình trượt gói đó anh ạ, lý do chính là tiêu chí kỹ thuật. Em có 2 việc đề xuất cho lần sau, anh cho em 5 phút trình bày ạ.', k: 'best', why: 'Nói kết quả trước, nêu lý do có căn cứ, kèm hành động đề xuất.' },
        { t: 'Dạ, chuyện là từ đầu tháng em đã gặp phòng vật tư, rồi…', k: 'ok', why: 'Kể dài trước khi nói kết quả, sếp phải chờ mới biết chuyện gì xảy ra.' },
        { t: 'Dạ chắc bên nhà phân phối làm chưa tới anh ạ.', k: 'bad', why: 'Đổ lỗi khi chưa có bằng chứng, sếp mất niềm tin.' }
      ], key: 'Tin xấu: kết quả trước, lý do sau, luôn kèm việc sẽ làm.', src: 'Ghi chép onboarding (cách báo cáo)' },
    { id: 'q8', g: 'sep', c: 'cx', who: 'Sếp', ctx: 'Trong họp nhóm, sếp nhận xét trước mọi người.', say: 'Báo cáo tuần của em sơ sài quá.', mood: 'Không hài lòng',
      opts: [
        { t: 'Dạ em nhận ạ. Anh cho em biết phần nào cần sâu hơn, em bổ sung trong chiều nay.', k: 'best', why: 'Nhận phần mình, hỏi cụ thể, hẹn mốc thời gian. Không tranh cãi trước tập thể.' },
        { t: 'Dạ tại tuần này em đi tỉnh nhiều quá ạ.', k: 'ok', why: 'Lý do có thể đúng, nhưng nói trước tập thể nghe như biện minh.' },
        { t: 'Sơ sài nhưng mà ngắn gọn anh ạ (cười).', k: 'bad', why: 'Đùa đúng lúc người kia đang không vui là kiểu đùa dễ mất điểm nhất.' }
      ], key: 'Bị góp ý trước đám đông: nhận, hỏi cụ thể, hẹn giờ.', src: 'Bitterly và cộng sự 2017' },
    { id: 'q9', g: 'sep', c: 'hh', who: 'Sếp', ctx: 'Đầu buổi họp, sếp kể một chuyện cười không buồn cười lắm.', mood: 'Muốn làm không khí thoải mái',
      ask: 'Bạn phản ứng thế nào?',
      opts: [
        { t: 'Cười nhẹ tự nhiên cùng mọi người, rồi tập trung vào cuộc họp.', k: 'best', why: 'Ghi nhận thiện ý của sếp mà không giả tạo.' },
        { t: 'Giữ mặt nghiêm để tỏ ra tập trung.', k: 'ok', why: 'Không sai, nhưng làm không khí lạnh đi.' },
        { t: 'Cười to nhất phòng, vỗ bàn.', k: 'bad', why: 'Quá lố, người khác dễ thấy đang nịnh.' }
      ], key: 'Đón câu đùa của người khác vừa phải, không lố.', src: 'Martin và cộng sự 2003' },

    { id: 'q10', g: 'dd', c: 'cx', who: 'Điều dưỡng', ctx: 'Bạn đến khoa mắt, điều dưỡng chặn ở cửa phòng bác sĩ.', say: 'Bác sĩ đang bận, em đừng vào.', mood: 'Bận, cảnh giác',
      opts: [
        { t: 'Dạ em hiểu ạ, hôm nay khoa đông thật. Chị cho em hỏi khung giờ nào bác sĩ dễ nói chuyện nhất ạ?', k: 'best', why: 'Gọi tên tình huống của người kia, rồi hỏi để có thông tin cho lần sau.' },
        { t: 'Em chỉ xin 2 phút thôi chị ơi.', k: 'ok', why: 'Hay bị từ chối, vì chị đã nói rõ bác sĩ bận.' },
        { t: 'Chờ chị quay đi rồi lách vào.', k: 'bad', why: 'Mất lòng người giữ cửa, lần sau còn khó hơn.' }
      ], key: 'Người giữ cửa là đồng minh, không phải chướng ngại.', src: 'Voss 2016 (gọi tên cảm xúc)' },
    { id: 'q11', g: 'dd', c: 'hh', who: 'Chuyên viên phòng vật tư', ctx: 'Lần đầu gặp chuyên viên phòng vật tư.', say: 'Hãng nào đến đây cũng bảo hàng mình tốt nhất.', mood: 'Mệt vì nghe chào hàng nhiều',
      opts: [
        { t: 'Dạ chắc chị nghe câu đó nhiều lắm rồi ạ (cười). Em xin không nói vậy, em chỉ xin hỏi: khoa đang vướng gì nhất ở khâu vật tư mắt ạ?', k: 'best', why: 'Gọi tên cảm xúc, đùa nhẹ về tình huống, rồi hỏi về nhu cầu.' },
        { t: 'Đưa catalogue và kể tính năng sản phẩm.', k: 'ok', why: 'Đúng việc nhưng giống mọi hãng khác, chị khó nhớ bạn.' },
        { t: 'Nhưng hãng em tốt thật mà chị.', k: 'bad', why: 'Lặp lại đúng câu chị vừa chê.' }
      ], key: 'Khi khách đã nghe chào hàng nhiều, hỏi về nhu cầu thay vì nói về sản phẩm.', src: 'Voss 2016; Huang và cộng sự 2017' },
    { id: 'q12', g: 'dd', c: 'ng', who: 'Điều dưỡng', ctx: 'Điều dưỡng vừa giúp bạn xếp được lịch gặp bác sĩ.', mood: 'Bình thường, đang bận việc khác',
      ask: 'Bạn cảm ơn thế nào?',
      opts: [
        { t: 'Em cảm ơn chị nhiều ạ. Nhờ chị xếp lịch gọn mà em gặp được bác sĩ đúng lúc.', k: 'best', why: 'Khen cụ thể việc chị đã làm, ngắn gọn.' },
        { t: 'Cảm ơn chị nhé.', k: 'ok', why: 'Lịch sự nhưng dễ quên.' },
        { t: 'Gật đầu rồi đi luôn.', k: 'bad', why: 'Người giúp mình thấy không được ghi nhận.' }
      ], key: 'Lời cảm ơn cụ thể có tác dụng hơn mình nghĩ.', src: 'Boothby, Bohns 2021' },

    { id: 'q13', g: 'bs', c: 'cx', who: 'Bác sĩ', ctx: 'Bác sĩ vừa mổ xong ca thứ 8, đi ngang hành lang.', say: 'Lại là em à, hôm nay bán gì đây?', mood: 'Mệt, nửa đùa nửa thật',
      opts: [
        { t: 'Dạ hôm nay em không bán gì đâu ạ, em đến xem bác sĩ còn đứng vững sau 8 ca không thôi ạ. Bác sĩ cần nghỉ thì em xin hẹn lúc khác ạ.', k: 'best', why: 'Đùa về tình huống, ghi nhận bác sĩ vất vả, không ép bán.' },
        { t: 'Dạ em có dao mới hay lắm ạ, bác sĩ cho em 5 phút nhé!', k: 'ok', why: 'Chưa đọc được bác sĩ đang mệt, dễ bị từ chối.' },
        { t: 'Bác sĩ nói vậy em buồn đó nha.', k: 'bad', why: 'Kiểu làm nũng, dễ bị coi là thiếu chuyên nghiệp.' }
      ], key: 'Người kia mệt: ghi nhận sự vất vả trước, bán sau.', src: 'Goleman 1998 (đồng cảm)' },
    { id: 'q14', g: 'bs', c: 'td', who: 'Bác sĩ', ctx: 'Đầu buổi gặp, bác sĩ vui vẻ kể chuyện gia đình.', say: 'Hôm nay vui, con tôi vừa đỗ đại học.', mood: 'Rất vui, tự hào',
      opts: [
        { t: 'Chúc mừng bác sĩ! Cháu đỗ trường nào, ngành gì ạ? Chắc cả nhà vui lắm.', k: 'best', why: 'Đáp chủ động, tích cực: chia vui thật và hỏi thêm.' },
        { t: 'Dạ chúc mừng bác sĩ ạ. Dạ hôm nay em xin giới thiệu…', k: 'ok', why: 'Có chúc mừng, nhưng vội chuyển sang bán làm bác sĩ hụt hứng.' },
        { t: 'Giờ học phí đắt lắm bác sĩ nhỉ.', k: 'bad', why: 'Kéo tin vui sang chuyện lo lắng.' }
      ], key: 'Tin vui của khách là món quà: nhận lấy và hỏi thêm.', src: 'Gable và cộng sự 2004' },
    { id: 'q15', g: 'bs', c: 'hh', who: 'Bác sĩ', ctx: 'Lần đầu gặp, bác sĩ nhìn bạn từ đầu đến chân.', say: 'Em trẻ quá, làm sale được bao lâu rồi?', mood: 'Thăm dò, hơi nghi ngờ',
      opts: [
        { t: 'Dạ em mới vào nghề, nên em được cái chịu khó hỏi ạ (cười). Bác sĩ cho em hỏi, khoa mình đang mổ nhiều nhất ca nào ạ?', k: 'best', why: 'Thật thà, tự trào nhẹ, rồi chuyển sang hỏi về công việc của bác sĩ.' },
        { t: 'Dạ trẻ nhưng em nắm sản phẩm kỹ lắm bác sĩ.', k: 'ok', why: 'Nghe hơi phòng thủ, bác sĩ sẽ tìm cách kiểm tra lại.' },
        { t: 'Dạ em làm lâu rồi ạ.', k: 'bad', why: 'Nói không đúng sự thật, lộ ra là mất uy tín ngay.' }
      ], key: 'Bị chê non: thật thà, cười nhẹ, rồi hỏi về công việc của khách.', src: 'Martin và cộng sự 2003; Huang và cộng sự 2017' },
    { id: 'q16', g: 'bs', c: 'hh', who: 'Bác sĩ', ctx: 'Bác sĩ đồng ý dùng thử và đùa.', say: 'Dao của em mà cùn là em chịu trách nhiệm đấy nhé.', mood: 'Vui, đang thử bạn',
      opts: [
        { t: 'Dạ em nhận lời ạ (cười). Bác sĩ dùng thấy chỗ nào chưa ưng, bác sĩ báo em ngay, em có mặt ạ.', k: 'best', why: 'Đón câu đùa, cam kết điều mình làm được: có mặt và lắng nghe.' },
        { t: 'Cười gượng, không nói gì.', k: 'ok', why: 'Bỏ lỡ một cơ hội tạo thiện cảm.' },
        { t: 'Dao MANI không bao giờ cùn đâu bác sĩ.', k: 'bad', why: 'Hứa tuyệt đối là điều sale không được nói.' }
      ], key: 'Đón câu đùa của khách, nhưng chỉ hứa điều mình làm được.', src: 'Ghi chép onboarding (những điều không nói)' },

    { id: 'q17', g: 'npp', c: 'cx', who: 'Nhà phân phối', ctx: 'Gặp nhà phân phối đầu tháng.', say: 'Bán hàng hãng em lời ít quá.', mood: 'Bực, muốn được ghi nhận',
      opts: [
        { t: 'Dạ, nghe như anh thấy công sức bỏ ra chưa tương xứng. Anh cho em biết mảng nào đang lời ít nhất ạ?', k: 'best', why: 'Gọi tên cảm xúc, rồi hỏi để biết vấn đề cụ thể.' },
        { t: 'Dạ em ghi nhận, em báo lại sếp ạ.', k: 'ok', why: 'Đúng quy trình nhưng chưa hiểu anh ấy đang vướng ở đâu.' },
        { t: 'Hãng khác còn lời ít hơn anh ạ.', k: 'bad', why: 'So sánh và gạt đi cảm xúc của người kia.' }
      ], key: 'Khách than phiền: gọi tên cảm xúc trước, hỏi chi tiết sau.', src: 'Voss 2016' },
    { id: 'q18', g: 'npp', c: 'ng', who: 'Nhà phân phối', ctx: 'Trước mặt sếp bạn, nhà phân phối nhận hết công một đơn hàng mà bạn theo từ đầu.', mood: 'Muốn được sếp đánh giá cao',
      ask: 'Bạn nói gì?',
      opts: [
        { t: 'Dạ đúng ạ, bên anh giao hàng rất nhanh. Phần làm việc với bác sĩ em xin báo cáo thêm với anh (sếp) sau ạ.', k: 'best', why: 'Ghi nhận phần của đối tác, không tranh công trước mặt, báo cáo riêng bằng bằng chứng.' },
        { t: 'Im lặng, không báo cáo gì.', k: 'ok', why: 'Giữ hòa khí nhưng công sức của mình không được ghi nhận.' },
        { t: 'Dạ không phải đâu ạ, em gặp bác sĩ từ đầu mà.', k: 'bad', why: 'Tranh công trước mặt sếp làm cả ba người khó xử.' }
      ], key: 'Không tranh công trước mặt; báo cáo riêng, có bằng chứng.', src: 'Ghi chép onboarding (báo cáo bằng bằng chứng)' },
    { id: 'q19', g: 'npp', c: 'ng', who: 'Nhà phân phối', ctx: 'Khoa mắt phàn nàn đã 3 ngày chưa nhận hàng. Bạn gọi nhà phân phối.', mood: 'Bạn đang sốt ruột',
      ask: 'Bạn nói gì?',
      opts: [
        { t: 'Anh ơi, khoa mắt bệnh viện X đang cần hàng gấp, chậm 3 ngày rồi. Mình cùng xem vướng ở đâu để em báo lại khoa trong hôm nay được không anh?', k: 'best', why: 'Nêu sự việc, cùng giải quyết, có mốc thời gian.' },
        { t: 'Anh kiểm tra giúp em đơn bệnh viện X nhé.', k: 'ok', why: 'Đúng việc nhưng thiếu mức độ gấp và mốc thời gian.' },
        { t: 'Anh làm ăn kiểu gì vậy?', k: 'bad', why: 'Trút giận lên đối tác, vấn đề vẫn chưa được giải quyết.' }
      ], key: 'Có sự cố: sự việc, cùng giải quyết, mốc thời gian.', src: 'Goleman 1998 (tự điều chỉnh)' },

    { id: 'q20', g: 'kho', c: 'cx', who: 'Bác sĩ', ctx: 'Bạn lỡ buột miệng chê một hãng khác, rồi mới biết bác sĩ đang dùng hãng đó.', mood: 'Bác sĩ hơi khựng lại',
      ask: 'Bạn nói gì ngay sau đó?',
      opts: [
        { t: 'Dạ em xin lỗi, em nói vội quá, em không có căn cứ để nhận xét hãng đó. Bác sĩ đang dùng thấy điểm nào hài lòng nhất ạ?', k: 'best', why: 'Nhận lỗi ngay, rút lại lời chê, rồi hỏi để bác sĩ nói.' },
        { t: 'Lảng sang chuyện khác như chưa có gì.', k: 'ok', why: 'Bác sĩ vẫn nhớ câu chê.' },
        { t: 'Dạ nhưng nhiều bác sĩ khác cũng nói vậy ạ.', k: 'bad', why: 'Chống chế, còn lôi người khác vào.' }
      ], key: 'Lỡ lời: nhận ngay, rút lại, hỏi để người kia nói.', src: 'Ghi chép onboarding (không chê đối thủ khi không có bằng chứng)' },
    { id: 'q21', g: 'kho', c: 'ng', who: 'Bác sĩ', ctx: 'Bạn quên lịch hẹn. Bác sĩ gọi điện.', say: 'Em hẹn tôi 2 giờ cơ mà?', mood: 'Phật ý',
      opts: [
        { t: 'Dạ em xin lỗi bác sĩ, em nhầm lịch, không có lý do gì bào chữa ạ. Bác sĩ cho em xin 2 khung giờ khác, em sẽ đến sớm 10 phút ạ.', k: 'best', why: 'Nhận lỗi rõ ràng, không bịa lý do, đưa giải pháp cụ thể.' },
        { t: 'Dạ em xin lỗi ạ.', k: 'ok', why: 'Có xin lỗi nhưng chưa sửa được hậu quả.' },
        { t: 'Dạ đường tắc quá bác sĩ ạ.', k: 'bad', why: 'Bịa lý do, lộ ra thì mất uy tín.' }
      ], key: 'Xin lỗi tốt gồm: nhận lỗi, không bào chữa, đưa cách sửa.', src: 'Goleman 1998' },
    { id: 'q22', g: 'kho', c: 'hh', who: 'Khách trong buổi tiệc', ctx: 'Trong bữa tiệc với khách, một người trêu ngoại hình của bạn trước bàn.', say: 'Dạo này em phát tướng quá nhỉ!', mood: 'Đùa, nhưng hơi quá',
      opts: [
        { t: 'Dạ em đang cố cải thiện, mà tiến độ chậm hơn chỉ tiêu ạ (cười). Mà anh dạo này chạy bộ đều không ạ?', k: 'best', why: 'Tự trào nhẹ để không khí không căng, rồi chuyển hướng câu chuyện.' },
        { t: 'Im lặng, mặt hơi khó chịu.', k: 'ok', why: 'Thể hiện ranh giới, nhưng làm cả bàn ngượng.' },
        { t: 'Trêu lại ngoại hình người kia.', k: 'bad', why: 'Hài hước công kích làm mọi chuyện căng thẳng, nhất là với khách.' }
      ], key: 'Bị trêu quá đà: cười nhẹ, chuyển hướng. Nếu lặp lại, nói riêng sau.', src: 'Martin và cộng sự 2003' }
  ];

  /* ---------- B. Hội thoại nhập vai: 8 bài, mỗi bài 4 lượt ---------- */
  var DIALOG = [
    { id: 'd1', g: 'bs', title: 'Bác sĩ vừa mổ xong', who: 'Bác sĩ trưởng khoa', ctx: 'Hành lang khoa mắt, 11 giờ trưa. Bác sĩ vừa mổ xong buổi sáng, tay cầm cốc nước.',
      turns: [
        { say: 'Lại là em à. Tôi mệt lắm, có gì nói nhanh.', c: 'cx', opts: [
          { t: 'Dạ sáng nay chắc bác sĩ mổ nhiều ca lắm ạ. Em xin đúng 1 phút thôi, không thì em hẹn chiều ạ.', k: 'best', why: 'Gọi tên tình huống, tôn trọng thời gian, cho bác sĩ quyền chọn.', re: 'Ừ, 6 ca. Thôi nói đi, 1 phút.' },
          { t: 'Dạ em có sản phẩm mới muốn giới thiệu với bác sĩ ạ.', k: 'ok', why: 'Vào thẳng việc khi bác sĩ đang mệt.', re: 'Lại sản phẩm mới. Thôi để hôm khác.' },
          { t: 'Bác sĩ mệt thì càng nên nghe em nói cho vui ạ.', k: 'bad', why: 'Đùa khi người kia đã nói rõ đang mệt.', re: '(Nhíu mày) Tôi không có thời gian đùa đâu.' } ] },
        { say: 'Em cần gì?', c: 'ng', opts: [
          { t: 'Dạ em chỉ muốn hỏi: ca mổ sáng nay có điều gì làm bác sĩ phải mất thêm thời gian không ạ?', k: 'best', why: 'Một câu hỏi ngắn, xoay quanh công việc của bác sĩ.', re: 'Có đấy, có ca đường rạch không kín phải khâu thêm.' },
          { t: 'Dạ em kể qua 4 công nghệ của dao bên em ạ…', k: 'ok', why: 'Nói về mình khi chưa biết bác sĩ cần gì.', re: 'Mấy cái đó tôi nghe nhiều rồi.' },
          { t: 'Dạ em cần bác sĩ dùng thử giúp em ạ.', k: 'bad', why: 'Nói về nhu cầu của mình, không phải của bác sĩ.', re: 'Em cần chứ tôi có cần đâu.' } ] },
        { say: 'Mà mấy hôm nay trời nóng, phòng mổ điều hòa cũng yếu.', c: 'hn', opts: [
          { t: 'Dạ nóng thế mà mổ liên tục chắc mệt lắm ạ. Mỗi buổi bác sĩ thường mổ khoảng bao nhiêu ca ạ?', k: 'best', why: 'Đồng cảm rồi hỏi nối tiếp, vừa tự nhiên vừa có thông tin.', re: 'Hôm nào đông thì 8, 10 ca.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Bỏ lỡ cơ hội để câu chuyện đi tiếp.', re: '(Im lặng, uống nước)' },
          { t: 'Dạ phòng mổ bên viện kia còn nóng hơn ạ.', k: 'bad', why: 'So sánh với nơi khác, dễ thành kể chuyện người ngoài.', re: 'Thế à. (Không hứng thú)' } ] },
        { say: 'Thôi, tôi phải đi khám tiếp.', c: 'ng', opts: [
          { t: 'Dạ em cảm ơn bác sĩ. Tuần sau em xin 10 phút sau buổi mổ, em mang theo cách xử lý đường rạch để bác sĩ xem ạ.', k: 'best', why: 'Cảm ơn, hẹn lại có lý do cụ thể gắn với điều bác sĩ vừa nói.', re: 'Ừ, thứ ba nhé.' },
          { t: 'Dạ vâng, em chào bác sĩ ạ.', k: 'ok', why: 'Lịch sự nhưng không có bước tiếp theo.', re: 'Ừ, chào em.' },
          { t: 'Bác sĩ cho em xin thêm 5 phút nữa thôi ạ.', k: 'bad', why: 'Không tôn trọng lời hẹn 1 phút ban đầu.', re: 'Không được, tôi đã nói rồi.' } ] }
      ], key: 'Với người đang mệt: một câu đồng cảm, một câu hỏi, một lời hẹn có lý do.' },

    { id: 'd2', g: 'dd', title: 'Bị chặn ở cửa khoa', who: 'Điều dưỡng trưởng', ctx: 'Bạn đến khoa lần thứ hai trong tuần. Điều dưỡng trưởng đứng ở quầy.',
      turns: [
        { say: 'Em lại đến à? Bác sĩ không tiếp trình dược đâu.', c: 'cx', opts: [
          { t: 'Dạ em hiểu ạ, chắc khoa ngày nào cũng có nhiều người đến làm phiền. Em không vào đâu ạ, em xin hỏi chị một chút thôi.', k: 'best', why: 'Gọi tên điều chị khó chịu, cam kết không làm điều chị không muốn.', re: 'Ừ, hỏi gì?' },
          { t: 'Dạ em không phải trình dược, em là sale vật tư ạ.', k: 'ok', why: 'Đúng sự thật nhưng nghe như cãi lại.', re: 'Thì cũng thế cả thôi.' },
          { t: 'Chị cho em vào một chút thôi mà chị.', k: 'bad', why: 'Lờ đi lời từ chối.', re: 'Chị đã nói rồi đấy.' } ] },
        { say: 'Hỏi gì?', c: 'hn', opts: [
          { t: 'Dạ khoa mình dạo này mổ đông không chị? Em thấy hành lang kín người.', k: 'best', why: 'Hỏi về công việc của chị, dựa trên điều quan sát được.', re: 'Đông lắm, cuối năm mà.' },
          { t: 'Dạ bao giờ bác sĩ rảnh ạ?', k: 'ok', why: 'Hỏi thẳng, chị dễ trả lời "không biết".', re: 'Chị không biết được.' },
          { t: 'Dạ khoa mình đang dùng dao hãng nào ạ?', k: 'bad', why: 'Hỏi thông tin nhạy cảm khi chưa có thiện cảm.', re: 'Cái đó em hỏi phòng vật tư.' } ] },
        { say: 'Đông lắm, các em điều dưỡng chạy không kịp.', c: 'cx', opts: [
          { t: 'Dạ vậy chắc cả khoa vất vả lắm ạ. Có việc gì vặt em phụ được thì chị cứ bảo em nhé.', k: 'best', why: 'Đồng cảm và đề nghị giúp, không đòi gì lại.', re: '(Cười) Thôi, em cứ ngồi ghế kia đợi.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Bỏ lỡ cơ hội tạo thiện cảm.', re: '(Quay đi làm việc)' },
          { t: 'Dạ vậy bác sĩ chắc càng cần dao tốt ạ.', k: 'bad', why: 'Lái ngay sang bán hàng khi chị đang kể chuyện vất vả.', re: '(Lắc đầu)' } ] },
        { say: 'Thôi em cứ ngồi đó, có lúc nào bác sĩ ra chị báo.', c: 'ng', opts: [
          { t: 'Dạ em cảm ơn chị nhiều ạ. Nếu hôm nay không tiện, chị cho em biết lần sau nên đến giờ nào ạ.', k: 'best', why: 'Cảm ơn và hỏi thêm thông tin cho lần sau.', re: 'Thứ năm buổi chiều thường vắng hơn.' },
          { t: 'Dạ, em cảm ơn chị.', k: 'ok', why: 'Đúng, nhưng chưa có thông tin cho lần sau.', re: 'Ừ.' },
          { t: 'Dạ chị báo bác sĩ luôn giúp em được không ạ?', k: 'bad', why: 'Đòi thêm ngay sau khi được giúp.', re: 'Chị đang bận mà em.' } ] }
      ], key: 'Người giữ cửa: hiểu họ trước, hỏi về họ, đề nghị giúp, rồi mới xin thông tin.' },

    { id: 'd3', g: 'vp', title: 'Bữa trưa văn phòng', who: 'Hai đồng nghiệp', ctx: 'Bữa trưa ở quán gần công ty, bạn mới vào được 2 tuần.',
      turns: [
        { say: 'Em mới vào, thấy công ty mình thế nào?', c: 'hh', opts: [
          { t: 'Dạ vui ạ, mọi người dễ gần, có điều em vẫn chưa nhớ hết tên mọi người (cười). Anh chị vào công ty lâu chưa ạ?', k: 'best', why: 'Tích cực, tự trào nhẹ, hỏi lại để người kia nói.', re: 'Chị được 3 năm rồi.' },
          { t: 'Dạ cũng được ạ.', k: 'ok', why: 'Trả lời cụt, khó mở câu chuyện.', re: '(Gật đầu)' },
          { t: 'Dạ việc nhiều hơn em tưởng ạ.', k: 'bad', why: 'Than phiền ngay từ tuần thứ hai dễ để lại ấn tượng xấu.', re: 'Thế à…' } ] },
        { say: 'Chị được 3 năm rồi. Mà sếp mình khó tính lắm đấy, em cẩn thận.', c: 'cx', opts: [
          { t: 'Dạ, chị kể em nghe với, làm việc với anh ấy cần chú ý nhất điều gì ạ?', k: 'best', why: 'Biến lời cảnh báo thành câu hỏi học hỏi, không hùa theo chê.', re: 'Báo cáo phải có số liệu, không nói chung chung.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'An toàn nhưng không học được gì.', re: '(Ăn tiếp)' },
          { t: 'Đúng rồi chị, em cũng thấy anh ấy khó.', k: 'bad', why: 'Hùa theo chê sếp khi mới vào, dễ bị đồn.', re: '(Liếc người bên cạnh)' } ] },
        { say: 'Mà em lương được bao nhiêu? Chị tò mò thôi.', c: 'hh', opts: [
          { t: 'Haha, cái này em được dặn giữ như mật khẩu ngân hàng chị ạ. Mà hồi mới vào chị thấy khó nhất là gì ạ?', k: 'best', why: 'Từ chối bằng câu đùa về tình huống, rồi hỏi sang chuyện khác.', re: '(Cười) Ừ cũng phải. Khó nhất là nhớ mã sản phẩm.' },
          { t: 'Dạ em xin phép không nói ạ.', k: 'ok', why: 'Đúng nhưng hơi cứng.', re: 'Ừ, thôi.' },
          { t: 'Nói thật con số.', k: 'bad', why: 'Dễ gây so bì.', re: 'Ồ, hơn chị hồi đó đấy.' } ] },
        { say: 'Khó nhất là nhớ mã sản phẩm, cả trăm mã.', c: 'td', opts: [
          { t: 'Đúng là khó thật ạ. Chị có mẹo gì nhớ nhanh không, chỉ em với?', k: 'best', why: 'Đồng cảm và hỏi xin kinh nghiệm, người kia thấy được tôn trọng.', re: 'Có, nhớ theo ca mổ. Mai chị chỉ.' },
          { t: 'Dạ em có app học rồi ạ.', k: 'ok', why: 'Cắt mạch chuyện, bỏ lỡ cơ hội kết thân.', re: 'À, thế thì tốt.' },
          { t: 'Em nhớ hết rồi chị ạ.', k: 'bad', why: 'Khoe khoang, người kia mất hứng.', re: '(Im lặng)' } ] }
      ], key: 'Mới vào công ty: tích cực, hỏi để học, đứng ngoài chuyện chê bai và chuyện lương.' },

    { id: 'd4', g: 'sep', title: 'Báo tin trượt thầu', who: 'Sếp trực tiếp', ctx: 'Sáng thứ hai, bạn vừa biết gói thầu ở một tỉnh đã có kết quả, MANI không trúng.',
      turns: [
        { say: 'Gói ở tỉnh đó có kết quả chưa em?', c: 'ng', opts: [
          { t: 'Dạ có rồi anh, mình không trúng. Em đã xem lý do và có đề xuất, anh cho em 10 phút ạ.', k: 'best', why: 'Kết quả trước, báo đã có phân tích, xin thời gian.', re: 'Ừ, nói đi.' },
          { t: 'Dạ, chuyện là thế này anh ạ…', k: 'ok', why: 'Vòng vo, sếp phải đoán.', re: 'Trúng hay trượt?' },
          { t: 'Dạ em chưa xem ạ.', k: 'bad', why: 'Nói không đúng khi đã biết kết quả.', re: 'Chưa xem? Kết quả ra từ thứ sáu rồi.' } ] },
        { say: 'Sao lại trượt?', c: 'cx', opts: [
          { t: 'Dạ theo biên bản, lý do chính là một tiêu chí kỹ thuật mình chưa đáp ứng. Em có ảnh biên bản đây ạ.', k: 'best', why: 'Có bằng chứng, không đổ lỗi.', re: 'Tiêu chí nào?' },
          { t: 'Dạ chắc do giá ạ.', k: 'ok', why: 'Phỏng đoán, không có căn cứ.', re: 'Chắc hay chắc chắn?' },
          { t: 'Dạ do nhà phân phối nộp hồ sơ chậm ạ.', k: 'bad', why: 'Đổ lỗi khi chưa kiểm chứng.', re: 'Em có bằng chứng không?' } ] },
        { say: 'Vậy lần sau làm sao?', c: 'ng', opts: [
          { t: 'Dạ em đề xuất 2 việc: gặp khoa sớm ở bước xây cấu hình, và báo nhà phân phối chuẩn bị giấy tờ trước 1 tháng ạ.', k: 'best', why: 'Cụ thể, có mốc, đúng vai trò của sale.', re: 'Được, làm kế hoạch gửi anh.' },
          { t: 'Dạ em sẽ cố gắng hơn ạ.', k: 'ok', why: 'Thiện chí nhưng không có hành động cụ thể.', re: 'Cố gắng là làm gì?' },
          { t: 'Dạ mình nhờ người quen trong hội đồng ạ.', k: 'bad', why: 'Gợi ý vận động sai quy định đấu thầu.', re: 'Không được. Mình làm đúng luật.' } ] },
        { say: 'Được, làm kế hoạch gửi anh.', c: 'ng', opts: [
          { t: 'Dạ em gửi anh trước 5 giờ chiều mai ạ.', k: 'best', why: 'Hẹn mốc rõ ràng.', re: 'Ok.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Không có mốc thời gian.', re: 'Khi nào?' },
          { t: 'Dạ khi nào rảnh em gửi ạ.', k: 'bad', why: 'Thiếu cam kết.', re: '(Nhíu mày)' } ] }
      ], key: 'Báo tin xấu: kết quả, bằng chứng, đề xuất, mốc thời gian.' },

    { id: 'd5', g: 'doi', title: 'Làm quen ở hội nghị', who: 'Một bác sĩ trẻ', ctx: 'Giờ giải lao ở hội nghị, bạn đứng cạnh một bác sĩ trẻ ở bàn cà phê.',
      turns: [
        { say: '(Đang rót cà phê, không nói gì)', c: 'hn', opts: [
          { t: 'Bác sĩ thấy bài báo cáo vừa rồi thế nào ạ? Em nghe phần biến chứng thấy hay mà chưa hiểu hết.', k: 'best', why: 'Mở lời bằng điểm chung, khiêm tốn, mời người kia chia sẻ.', re: 'À, phần đó khó thật. Tôi cũng đang gặp ca như thế.' },
          { t: 'Cà phê ở đây ngon không ạ?', k: 'ok', why: 'Nhẹ nhàng nhưng ít mở ra chuyện tiếp.', re: 'Cũng được.' },
          { t: 'Dạ em là sale vật tư, em xin giới thiệu…', k: 'bad', why: 'Vào bán ngay khi chưa có quan hệ.', re: '(Gật đầu, quay đi)' } ] },
        { say: 'Tôi cũng đang gặp ca như thế ở viện mình.', c: 'hn', opts: [
          { t: 'Thế ạ? Ca đó bác sĩ xử lý thế nào ạ?', k: 'best', why: 'Câu hỏi nối tiếp đúng điều người kia vừa nói.', re: 'Phải khâu thêm, mất gần 20 phút.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Câu chuyện dừng lại.', re: '(Uống cà phê)' },
          { t: 'Bác sĩ dùng dao hãng nào ạ?', k: 'bad', why: 'Nhảy sang sản phẩm quá sớm.', re: 'Tôi không nhớ.' } ] },
        { say: 'Phải khâu thêm, mất gần 20 phút. Mà em làm ở đâu?', c: 'ng', opts: [
          { t: 'Dạ em làm sale vật tư nhãn khoa bên MANI ạ. Nghe bác sĩ kể em thấy mình còn phải học nhiều.', k: 'best', why: 'Giới thiệu ngắn, khiêm tốn, không bán ngay.', re: 'À, MANI. Tôi có nghe.' },
          { t: 'Dạ em bên MANI, bên em có dao giúp đường rạch tự đóng tốt lắm ạ.', k: 'ok', why: 'Chuyển sang bán hơi nhanh.', re: 'Ừ, để xem.' },
          { t: 'Dạ em làm tự do thôi ạ.', k: 'bad', why: 'Không đúng sự thật.', re: '(Nhìn lạ)' } ] },
        { say: 'Thôi, sắp vào phiên rồi.', c: 'ng', opts: [
          { t: 'Dạ em xin kết bạn Zalo với bác sĩ để gửi tài liệu về vấn đề bác sĩ vừa nói, được không ạ?', k: 'best', why: 'Xin liên lạc có lý do gắn với nhu cầu của người kia.', re: 'Được, quét mã đi.' },
          { t: 'Dạ, chào bác sĩ ạ.', k: 'ok', why: 'Mất liên lạc.', re: 'Chào em.' },
          { t: 'Bác sĩ cho em xin số điện thoại riêng ạ.', k: 'bad', why: 'Xin số riêng không có lý do, dễ bị ngại.', re: 'Thôi, để lúc khác.' } ] }
      ], key: 'Làm quen: điểm chung, hỏi nối tiếp, giới thiệu ngắn, xin liên lạc có lý do.' },

    { id: 'd6', g: 'npp', title: 'Nhà phân phối than phiền', who: 'Giám đốc nhà phân phối', ctx: 'Cuộc gặp định kỳ đầu quý ở văn phòng nhà phân phối.',
      turns: [
        { say: 'Nói thật, bán hàng hãng em lời ít quá, anh em chán rồi.', c: 'cx', opts: [
          { t: 'Dạ, nghe như anh thấy công sức bỏ ra chưa tương xứng. Anh cho em biết cụ thể phần nào ạ?', k: 'best', why: 'Gọi tên cảm xúc, rồi hỏi cụ thể.', re: 'Đúng thế. Viện xa, đi lại nhiều mà số lượng ít.' },
          { t: 'Dạ em ghi nhận, em báo sếp ạ.', k: 'ok', why: 'Đúng quy trình nhưng chưa hiểu vấn đề.', re: 'Báo mãi rồi.' },
          { t: 'Dạ hãng khác còn lời ít hơn anh ạ.', k: 'bad', why: 'Gạt đi cảm xúc của người kia.', re: 'Em biết gì mà nói.' } ] },
        { say: 'Viện xa, đi lại nhiều mà số lượng ít.', c: 'hn', opts: [
          { t: 'Dạ, trong các viện xa thì viện nào anh thấy tốn công nhất mà số lượng ít nhất ạ?', k: 'best', why: 'Hỏi nối tiếp để tìm chỗ cụ thể cần giải quyết.', re: 'Mấy viện huyện, mỗi tháng vài hộp.' },
          { t: 'Dạ vâng, đi xa vất vả thật ạ.', k: 'ok', why: 'Đồng cảm nhưng chưa đào sâu.', re: 'Ừ.' },
          { t: 'Dạ thế anh bỏ mấy viện đó đi ạ.', k: 'bad', why: 'Đưa giải pháp vội, có thể trái chiến lược.', re: 'Bỏ thì doanh số đâu?' } ] },
        { say: 'Mấy viện huyện, mỗi tháng vài hộp.', c: 'ng', opts: [
          { t: 'Dạ em đề xuất mình gộp lịch: em đi cùng anh em một chuyến cho cả cụm, kết hợp giới thiệu thêm sản phẩm cho khoa. Anh thấy thế nào ạ?', k: 'best', why: 'Giải pháp trong phạm vi mình làm được, hỏi ý kiến người kia.', re: 'Thế cũng được, tháng sau đi.' },
          { t: 'Dạ em báo sếp xem có cách hỗ trợ ạ.', k: 'ok', why: 'Đúng quy trình nhưng chưa có đề xuất cụ thể.', re: 'Ừ, báo đi.' },
          { t: 'Dạ em sẽ xin thêm chiết khấu cho anh ạ.', k: 'bad', why: 'Hứa vượt quyền của mình; không làm được thì mất uy tín.', re: 'Em hứa đấy nhé.' } ] },
        { say: 'Thế cũng được, tháng sau đi.', c: 'ng', opts: [
          { t: 'Dạ, em gửi anh lịch và danh sách viện trước thứ sáu này ạ.', k: 'best', why: 'Chốt bằng việc cụ thể và mốc.', re: 'Ok em.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Thiếu mốc.', re: 'Nhớ đấy.' },
          { t: 'Dạ khi nào rảnh em nhắn ạ.', k: 'bad', why: 'Thiếu cam kết.', re: '(Thở dài)' } ] }
      ], key: 'Đối tác than phiền: gọi tên cảm xúc, hỏi đến chỗ cụ thể, đề xuất trong phạm vi mình, chốt mốc.' },

    { id: 'd7', g: 'bs', title: 'Bác sĩ kể chuyện vui', who: 'Bác sĩ quen', ctx: 'Gặp bác sĩ quen sau buổi giao ban, không khí thoải mái.',
      turns: [
        { say: 'Tuần trước tôi vừa đi chạy bán marathon đầu tiên đấy.', c: 'td', opts: [
          { t: 'Ôi, chúc mừng bác sĩ! 21 cây số luôn ạ? Bác sĩ chạy hết bao lâu ạ?', k: 'best', why: 'Hào hứng thật và hỏi thêm.', re: 'Hơn 2 tiếng, mệt nhưng sướng.' },
          { t: 'Dạ hay quá ạ.', k: 'ok', why: 'Tích cực nhưng thụ động.', re: 'Ừ.' },
          { t: 'Chạy nhiều đau gối lắm bác sĩ ạ.', k: 'bad', why: 'Dội nước lạnh vào tin vui.', re: 'Ừ, biết rồi.' } ] },
        { say: 'Hơn 2 tiếng, mệt nhưng sướng.', c: 'hn', opts: [
          { t: 'Bác sĩ vừa mổ vừa tập thì xếp lịch thế nào ạ? Em cũng muốn tập mà toàn lười.', k: 'best', why: 'Hỏi nối tiếp, tự trào nhẹ.', re: '(Cười) Dậy 5 giờ sáng, không có cách nào khác.' },
          { t: 'Dạ giỏi quá ạ.', k: 'ok', why: 'Khen chung chung.', re: 'Cũng bình thường.' },
          { t: 'Dạ em chạy 10 cây rồi ạ.', k: 'bad', why: 'Kéo câu chuyện về mình.', re: 'Thế à.' } ] },
        { say: 'Dậy 5 giờ sáng, không có cách nào khác.', c: 'hh', opts: [
          { t: '5 giờ thì em mới đang ở giấc mơ thứ hai ạ (cười). Chắc phải học bác sĩ thôi.', k: 'best', why: 'Tự trào nhẹ, khen gián tiếp.', re: '(Cười) Tập dần là quen.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Bỏ lỡ cơ hội tạo không khí vui.', re: '(Gật đầu)' },
          { t: 'Thế bác sĩ ngủ ít thế mổ có run tay không ạ?', k: 'bad', why: 'Câu đùa chạm vào chuyên môn, dễ bị coi là xúc phạm.', re: '(Không vui) Không.' } ] },
        { say: 'Thôi, nói chuyện chính đi, em cần gì?', c: 'ng', opts: [
          { t: 'Dạ lần trước bác sĩ nói muốn xem lại phần đường rạch. Em mang tài liệu đây, em xin 5 phút ạ.', k: 'best', why: 'Nối lại đúng điều bác sĩ đã nói lần trước, ngắn gọn.', re: 'Ừ, đưa tôi xem.' },
          { t: 'Dạ em giới thiệu sản phẩm mới ạ.', k: 'ok', why: 'Không gắn với nhu cầu của bác sĩ.', re: 'Sản phẩm gì?' },
          { t: 'Dạ không có gì ạ, em chỉ ghé chơi.', k: 'bad', why: 'Bỏ lỡ lúc bác sĩ chủ động mời nói chuyện chính.', re: 'Thế thôi nhé.' } ] }
      ], key: 'Chuyện vui làm cầu nối: hào hứng, hỏi tiếp, đùa nhẹ về mình, rồi quay lại việc khi khách mời.' },

    { id: 'd8', g: 'kho', title: 'Lỡ lời chê hãng khác', who: 'Bác sĩ', ctx: 'Buổi gặp đang tốt, bạn buột miệng nói một hãng khác "dao hay cùn". Bác sĩ đang dùng hãng đó.',
      turns: [
        { say: 'Tôi đang dùng hãng đó đấy, thấy có cùn đâu.', c: 'cx', opts: [
          { t: 'Dạ em xin lỗi bác sĩ, em nói vội, em không có căn cứ để nhận xét. Bác sĩ dùng thấy điểm nào hài lòng nhất ạ?', k: 'best', why: 'Nhận lỗi ngay, rút lại, hỏi để bác sĩ nói.', re: 'Giá ổn, giao hàng đều.' },
          { t: 'Dạ vâng ạ.', k: 'ok', why: 'Không sửa được lời chê.', re: '(Im lặng)' },
          { t: 'Dạ nhiều bác sĩ khác nói vậy ạ.', k: 'bad', why: 'Chống chế, lôi người khác vào.', re: 'Bác sĩ nào?' } ] },
        { say: 'Giá ổn, giao hàng đều.', c: 'hn', opts: [
          { t: 'Dạ giá ổn và giao đều là hai điều quan trọng thật ạ. Ngoài ra có lúc nào bác sĩ thấy chưa ưng không ạ?', k: 'best', why: 'Ghi nhận điểm mạnh của đối thủ, rồi hỏi mở.', re: 'Thỉnh thoảng có lô hơi loá dưới kính.' },
          { t: 'Dạ bên em cũng giao đều ạ.', k: 'ok', why: 'So sánh hơi sớm.', re: 'Ừ.' },
          { t: 'Dạ giá rẻ thì chất lượng cũng…', k: 'bad', why: 'Lặp lại lỗi chê.', re: '(Nhíu mày)' } ] },
        { say: 'Thỉnh thoảng có lô hơi loá dưới kính.', c: 'hn', opts: [
          { t: 'Dạ loá thì bác sĩ thường gặp ở bước nào ạ?', k: 'best', why: 'Hỏi tiếp để hiểu rõ trước khi giới thiệu.', re: 'Lúc rạch đường chính, ánh đèn hắt vào.' },
          { t: 'Dạ dao bên em chống loá ạ.', k: 'ok', why: 'Đúng hướng nhưng nói hơi sớm.', re: 'Thế à.' },
          { t: 'Dạ thấy chưa, em nói đúng mà.', k: 'bad', why: 'Hả hê, bác sĩ mất mặt.', re: '(Không vui)' } ] },
        { say: 'Lúc rạch đường chính, ánh đèn hắt vào.', c: 'ng', opts: [
          { t: 'Dạ em xin gửi bác sĩ 2 dao để bác sĩ so sánh ở đúng bước đó, rồi em quay lại nghe bác sĩ nhận xét ạ.', k: 'best', why: 'Để bác sĩ tự kiểm chứng, không chê ai.', re: 'Được, để tôi thử.' },
          { t: 'Dạ dao bên em tốt hơn hẳn ạ.', k: 'ok', why: 'Khẳng định khi chưa có bằng chứng.', re: 'Để xem đã.' },
          { t: 'Dạ bác sĩ đổi hẳn sang bên em đi ạ.', k: 'bad', why: 'Ép quá sớm.', re: 'Từ từ đã.' } ] }
      ], key: 'Lỡ lời: nhận ngay, ghi nhận điểm tốt của người khác, hỏi tiếp, để khách tự kiểm chứng.' }
  ];

  /* ---------- D. Kho câu ---------- */
  var BANK = [
    { name: 'Mở lời', lines: ['Anh/chị cũng dự hội nghị ạ? Phần nào anh/chị thấy đáng nghe nhất?', 'Dạ hôm nay khoa mình đông quá, chắc mọi người vất vả lắm ạ.', 'Em thấy… (điều quan sát được), anh/chị có thấy vậy không ạ?'] },
    { name: 'Hỏi nối tiếp', lines: ['Thế ạ? Rồi sao nữa ạ?', 'Lúc đó anh/chị xử lý thế nào ạ?', 'Điều gì làm anh/chị thấy khó nhất trong chuyện đó ạ?', 'Nếu được chọn lại, anh/chị sẽ làm khác chỗ nào ạ?'] },
    { name: 'Gọi tên cảm xúc', lines: ['Nghe như anh/chị đang rất bận.', 'Có vẻ chuyện này làm anh/chị khá bực.', 'Chắc anh/chị đã nghe câu này nhiều lần rồi ạ.'] },
    { name: 'Từ chối khéo', lines: ['Cái này em xin phép giữ riêng ạ, mà anh/chị đang cần góp ý gì không ạ?', 'Việc này vượt quá quyền của em, em xin báo lại và trả lời anh/chị trước … ạ.', 'Hôm nay em chưa nhận được ạ, em hẹn lại … được không ạ?'] },
    { name: 'Xin lỗi', lines: ['Em xin lỗi, đó là lỗi của em, em không có lý do bào chữa.', 'Em đã… (sửa thế nào), và từ nay em sẽ… (phòng thế nào).'] },
    { name: 'Khen cụ thể', lines: ['Nhờ chị xếp lịch gọn mà em gặp được bác sĩ đúng lúc.', 'Cách anh trình bày phần đó làm em hiểu ngay.', 'Em học được từ anh cách… (việc cụ thể).'] },
    { name: 'Đùa an toàn', lines: ['Đầu em dạo này như ổ cứng đầy (khi quên tên, quên việc nhỏ).', 'Tiến độ chậm hơn chỉ tiêu ạ (tự trào về mình).', 'Cái này em được dặn giữ như mật khẩu ngân hàng (khi từ chối chuyện riêng).'] },
    { name: 'Quay lại việc chính', lines: ['Dạ, nói đến đây em lại nhớ điều bác sĩ hỏi lần trước…', 'Em xin 5 phút cho đúng việc bác sĩ đang quan tâm ạ.', 'Để không mất thời gian của anh/chị, em vào việc chính luôn ạ.'] }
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
