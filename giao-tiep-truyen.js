/* Tab Giao tiếp: câu chuyện dài 10–15 phút. Nội dung tự viết, nhân vật hư cấu, không chứa thông tin nội bộ.
   Mỗi cảnh: ch (chương), nar (dẫn chuyện), who (nhân vật), say (câu nói), c (tiêu chí), opts (3 lựa chọn).
   Lựa chọn: k best|ok|bad, why (nhận xét), re (người kia đáp), go (cảnh rẽ nhánh, nếu có), back (quay lại mạch chính sau cảnh rẽ). */
window.GT_STORIES = [
  {
    id: 's1', title: 'Một ngày đi tuyến ở bệnh viện tỉnh', mins: '12–15 phút', icon: '🚌', color: '#2F78B7',
    intro: 'Bạn là sale vật tư mắt, hôm nay đi bệnh viện tỉnh một mình lần đầu. Mục tiêu trong ngày: làm quen khoa mắt, gặp được bác sĩ trưởng khoa, hỏi thủ tục dùng thử, và giữ êm với nhà phân phối. Mỗi câu bạn chọn sẽ làm người khác quý bạn hơn hoặc ngại bạn hơn.',
    chars: { ba: 'Cô chủ quán phở', hai: 'Anh Hải (nhà phân phối)', hang: 'Chị Hằng (điều dưỡng trưởng)', nam: 'Bác sĩ Nam (bác sĩ trẻ)', minh: 'Bác sĩ Minh (trưởng khoa)', thu: 'Chị Thu (phòng vật tư)', sep: 'Anh Long (sếp)', dd2: 'Chị Mai (điều dưỡng)' },
    scenes: [
      { id: 'a1', ch: '6:45 · Quán phở trước cổng viện', nar: 'Xe khách thả bạn xuống từ sáng sớm. Bạn vào quán phở đối diện cổng viện. Cô chủ quán vừa bưng bát ra vừa nhìn cái cặp tài liệu của bạn.', who: 'ba', say: 'Cháu đi thăm người nhà à? Hay đi làm gì trong viện?', c: 'hn', opts: [
        { t: 'Dạ cháu đi làm cô ạ, cháu bán đồ mổ mắt. Cô bán ở đây lâu chưa ạ, chắc quen hết người trong viện cô nhỉ?', k: 'best', why: 'Trả lời thật, rồi hỏi lại cô. Cô bán trước cổng viện lâu năm thì biết nhiều chuyện lắm.', re: 'Mười mấy năm rồi. Bác sĩ khoa mắt sáng nào chả ăn ở đây, ông Minh trưởng khoa thích phở chín.' },
        { t: 'Dạ cháu đi làm thôi cô ạ.', k: 'ok', why: 'Lịch sự nhưng cụt, bỏ lỡ một người nắm nhiều thông tin.', re: 'Ừ, ăn đi kẻo nguội.' },
        { t: '(Cười gật đầu, cắm mặt vào điện thoại)', k: 'bad', why: 'Người ta hỏi chuyện mà mình không đáp, cô thấy bị bơ.', re: '(Cô quay đi lau bàn)' } ] },
      { id: 'a2', ch: '6:55 · Quán phở', nar: 'Điện thoại rung. Anh Hải bên nhà phân phối gọi.', who: 'hai', say: 'Alo em à. Hàng mẫu anh hẹn đưa em sáng nay chắc phải chiều mới về, xe bị kẹt ở kho.', c: 'cx', opts: [
        { t: 'Thế ạ, sáng ra đã kẹt xe thì mệt anh nhỉ. Chiều tầm mấy giờ anh ước được để em xếp lại lịch với khoa ạ?', k: 'best', why: 'Không trách, hỏi luôn cái mình cần để xoay lịch.', re: 'Tầm hai giờ. Anh xin lỗi nhé, để anh giục bên kho.' },
        { t: 'Vâng, thế cũng được anh ạ.', k: 'ok', why: 'Giữ hòa khí nhưng không biết mấy giờ có hàng, lịch chiều dễ vỡ.', re: 'Ừ, có gì anh báo.' },
        { t: 'Ơ sao anh không báo sớm, em hẹn khoa rồi mà.', k: 'bad', why: 'Trút bực lúc sáng sớm, anh Hải sẽ ngại báo tin xấu cho mình lần sau.', re: 'Thì anh cũng mới biết đây. (Giọng khó chịu)' } ] },
      { id: 'a3', ch: '7:05 · Quán phở', nar: 'Bạn ăn xong. Cô chủ quán thối tiền, tiện miệng hỏi thêm.', who: 'ba', say: 'Cháu ở Hà Nội về à? Trông cháu trẻ thế, mới đi làm hả?', c: 'hh', opts: [
        { t: 'Dạ cháu mới đi làm năm đầu cô ạ, nên đi đâu cũng hỏi đường (cười). Mai cháu lại ra ăn, phở cô ngon thật.', k: 'best', why: 'Thật thà, tự trêu nhẹ, khen cụ thể. Mai ra ăn là có thêm một người quen trước cổng viện.', re: 'Ừ, mai ra cô để phần cho. Bác sĩ Minh hay ra lúc sáu rưỡi đấy.' },
        { t: 'Dạ vâng ạ.', k: 'ok', why: 'Không sai, nhưng không đọng lại gì.', re: 'Ừ.' },
        { t: 'Dạ cháu làm lâu rồi cô ạ.', k: 'bad', why: 'Nói không thật với cả người không liên quan, thành thói quen thì nguy.', re: 'Thế à.' } ] },
      { id: 'b1', ch: '7:30 · Hành lang khoa mắt', nar: 'Khoa mắt đông nghịt. Bệnh nhân ngồi kín hai dãy ghế. Chị Hằng, điều dưỡng trưởng, đứng ở quầy, tay cầm xấp hồ sơ. Chị nhìn bạn từ đầu đến chân.', who: 'hang', say: 'Em tìm ai? Bên bán hàng thì sáng nay không tiếp đâu nhé.', c: 'cx', opts: [
        { t: 'Vâng chị, em không vào làm phiền đâu. Em mới phụ trách khu này, hôm nay em đến chào khoa thôi. Sáng nào khoa cũng đông thế này hả chị?', k: 'best', why: 'Chị yên tâm mình không quấy rầy, mình giới thiệu ngắn rồi hỏi chuyện của chị.', re: 'Ngày nào chả thế. Thứ hai còn đông hơn.' },
        { t: 'Em xin gặp bác sĩ Minh năm phút thôi chị ạ.', k: 'ok', why: 'Chị vừa nói không tiếp, xin luôn thì dễ bị từ chối.', re: 'Bác sĩ đang mổ. Em để lại danh thiếp đi.' },
        { t: 'Em hẹn bác sĩ rồi chị ạ.', k: 'bad', why: 'Nói chưa đúng sự thật để được vào. Chị hỏi lại bác sĩ là lộ ngay.', re: 'Hẹn rồi á? Bác sĩ có dặn chị gì đâu.', go: 'b1x' } ] },
      { id: 'b1x', ch: '7:32 · Hành lang khoa mắt', nar: 'Chị Hằng nheo mắt nhìn bạn. Mấy bệnh nhân ngồi gần quay sang nghe.', who: 'hang', say: 'Em hẹn lúc nào? Chị trực ở đây cả tuần có thấy ai báo đâu.', c: 'cx', back: 'b2', opts: [
        { t: 'Dạ em xin lỗi chị, em nói chưa đúng. Em chưa hẹn được, em sợ bị từ chối nên nói vậy. Em mới phụ trách khu này, chị cho em hỏi nên gặp bác sĩ lúc nào thì tiện ạ?', k: 'best', why: 'Nhận ngay là mình sai. Thà mất mặt một chút còn hơn để chị nhớ mình là người nói dối.', re: '(Thở ra) Thôi được. Lần sau cứ nói thật, chị còn giúp được.' },
        { t: 'Dạ chắc bác sĩ quên báo chị thôi ạ.', k: 'bad', why: 'Lấp một câu chưa thật bằng một câu chưa thật khác, lại còn đổ cho bác sĩ.', re: 'Thế để chị gọi hỏi bác sĩ luôn nhé. (Cầm điện thoại)' },
        { t: '(Im lặng, cười trừ)', k: 'ok', why: 'Không nói dối thêm, nhưng chị vẫn chưa biết phải tin mình thế nào.', re: 'Thôi em ra ghế kia ngồi đi.' } ] },
      { id: 'b2', ch: '7:40 · Hành lang khoa mắt', nar: 'Một bệnh nhân lớn tuổi đứng dậy hỏi chị Hằng đường lên phòng chụp. Chị đang dở tay, mấy hồ sơ rơi xuống sàn.', who: 'hang', say: 'Ôi trời, lại rơi hết rồi…', c: 'cx', opts: [
        { t: '(Cúi nhặt hồ sơ giúp chị) Chị cứ chỉ đường cho bác, em nhặt cho. Để em xếp lại theo thứ tự cho chị nhé.', k: 'best', why: 'Giúp ngay việc nhỏ, không đòi hỏi gì. Người ta nhớ lâu những lúc mình đỡ họ đúng lúc rối.', re: '(Cười) Cảm ơn em. Ừ, xếp theo số giường nhé.' },
        { t: 'Đứng nhìn, chờ chị xong việc.', k: 'ok', why: 'Không sai, nhưng bỏ lỡ cơ hội làm thân rất tự nhiên.', re: '(Chị tự nhặt, không nói gì)' },
        { t: 'Nhân lúc chị bận, đi thẳng vào phía phòng mổ.', k: 'bad', why: 'Lợi dụng lúc người giữ cửa đang rối. Chị biết là mất lòng luôn.', re: 'Này, em đi đâu đấy?' } ] },
      { id: 'b3', ch: '7:50 · Quầy điều dưỡng', nar: 'Xếp xong hồ sơ, chị Hằng dịu giọng hơn hẳn.', who: 'hang', say: 'Thế em bên hãng nào? Bác sĩ Minh khó tính lắm đấy, không phải ai cũng gặp được đâu.', c: 'hn', opts: [
        { t: 'Em bên MANI chị ạ. Chị làm với bác sĩ lâu rồi, chị mách em với: muốn nói chuyện với bác sĩ thì nên đến lúc nào, nên tránh gì ạ?', k: 'best', why: 'Giới thiệu gọn, rồi xin lời khuyên. Người ta thích được hỏi ý kiến về cái mình rành.', re: 'Đừng đến lúc đang mổ. Tầm mười rưỡi mổ xong, bác sĩ hay ra uống nước. Mà nói ngắn thôi, ông ghét dài dòng.' },
        { t: 'Em bên MANI, dao bên em tốt lắm chị ạ.', k: 'ok', why: 'Chị đâu có hỏi dao tốt không. Nói về hàng sớm quá.', re: 'Ừ, hãng nào chả bảo thế.' },
        { t: 'Khó tính thế thì chắc phải nhờ chị nói giúp em rồi.', k: 'bad', why: 'Vừa quen đã nhờ vả việc khó, chị ngại.', re: 'Chị bận lắm em ạ.' } ] },
      { id: 'c1', ch: '9:00 · Ghế chờ cuối hành lang', nar: 'Bạn ngồi chờ. Một bác sĩ trẻ đi ra, vừa đi vừa xem tỉ số bóng đá trên điện thoại, lẩm bẩm.', who: 'nam', say: 'Trời, lại thua phút bù giờ…', c: 'hh', opts: [
        { t: 'Anh cũng thức xem trận đêm qua à? Em xem đến phút 89 thì ngủ quên, sáng dậy mới biết. Hú hồn vì không phải chứng kiến (cười).', k: 'best', why: 'Bắt chuyện bằng đúng cái anh ấy đang quan tâm, đùa về mình, không ép.', re: '(Cười) Thế là em sướng. Tôi thức đến cuối, giờ mắt như gấu trúc đây.' },
        { t: 'Anh là bác sĩ khoa mắt ạ? Em xin giới thiệu…', k: 'ok', why: 'Anh ấy đang tiếc trận bóng mà mình vào việc luôn, hơi khựng.', re: 'Ừ. Em đợi ai?' },
        { t: 'Đội đấy năm nay đá dở lắm anh ạ.', k: 'bad', why: 'Chê đội người ta thích lúc người ta đang buồn.', re: '(Nhìn bạn, không nói gì, đi tiếp)' } ] },
      { id: 'c2', ch: '9:05 · Ghế chờ', nar: 'Bác sĩ Nam ngồi xuống cạnh bạn, duỗi lưng.', who: 'nam', say: 'Em bán gì đấy? Đồ mổ hả?', c: 'hn', opts: [
        { t: 'Dạ em bán dao với chỉ mổ mắt anh ạ. Anh mổ phaco nhiều chưa, giai đoạn đầu chắc vất vả nhỉ?', k: 'best', why: 'Trả lời gọn, rồi hỏi về chuyện nghề của anh ấy, đúng cái bác sĩ trẻ hay muốn kể.', re: 'Mới được hơn trăm ca thôi. Khó nhất là đường rạch, lúc đầu toàn bị rò, phải khâu.' },
        { t: 'Dạ em bên MANI, anh có dùng dao bên em không ạ?', k: 'ok', why: 'Hỏi thẳng về hàng, chưa tìm hiểu anh ấy.', re: 'Không để ý lắm, khoa phát gì dùng nấy.' },
        { t: 'Dạ bí mật anh ạ (cười).', k: 'bad', why: 'Đùa vô duyên với người đang muốn biết, nghe như né.', re: 'Ờ.' } ] },
      { id: 'c3', ch: '9:10 · Ghế chờ', nar: 'Bác sĩ Nam nhìn đồng hồ, chuẩn bị quay lại phòng khám.', who: 'nam', say: 'Thôi anh vào đây. Mà em muốn gặp ông Minh hả? Ông ấy khó lắm đấy.', c: 'ng', opts: [
        { t: 'Vâng, em sẽ thử lúc ông mổ xong. Cảm ơn anh đã ngồi tám với em. Em xin Zalo anh, lúc nào có tài liệu về đường rạch em gửi anh xem nhé.', k: 'best', why: 'Cảm ơn, xin liên lạc có lý do gắn với cái anh ấy vừa kể.', re: 'Ok, quét mã đi. Gửi anh cái hướng dẫn kỹ thuật thì tốt.' },
        { t: 'Vâng, chào anh ạ.', k: 'ok', why: 'Lịch sự nhưng mất liên lạc với một bác sĩ trẻ đang cần học.', re: 'Ừ, chào em.' },
        { t: 'Anh nói giúp em với ông Minh được không ạ?', k: 'bad', why: 'Mới quen năm phút đã nhờ anh ấy đứng ra giới thiệu với sếp của anh ấy.', re: 'Thôi, anh không dám đâu. (Cười gượng)' } ] },
      { id: 'd1', ch: '10:35 · Cửa phòng mổ', nar: 'Đúng như chị Hằng nói, mười rưỡi bác sĩ Minh ra khỏi phòng mổ, tháo khẩu trang, tay cầm cốc nước. Trông ông rất mệt.', who: 'minh', say: 'Ai đấy? À, bên bán hàng. Tôi đang mệt, có gì nói nhanh.', c: 'cx', opts: [
        { t: 'Dạ em chào bác sĩ, em mới phụ trách khu này. Sáng nay chắc bác sĩ mổ nhiều ca lắm. Em xin đúng một phút thôi, không thì em quay lại hôm khác ạ.', k: 'best', why: 'Thấy ông mệt, giới thiệu một câu, xin ít thời gian, để ông chọn.', re: 'Bảy ca. Thôi, một phút.' },
        { t: 'Dạ em bên MANI, em xin giới thiệu dòng dao mới với bác sĩ ạ.', k: 'ok', why: 'Vào bán ngay khi ông đang mệt, khả năng cao bị gạt.', re: 'Lại dao mới. Để hôm khác.', go: 'd1x' },
        { t: 'Bác sĩ mệt thì càng phải nghe em nói cho vui ạ.', k: 'bad', why: 'Ông vừa nói mệt mà mình vẫn đùa.', re: '(Nhíu mày) Tôi không có thời gian đùa.', go: 'd1x' } ] },
      { id: 'd1x', ch: '10:36 · Cửa phòng mổ', nar: 'Bác sĩ Minh đã quay người định đi.', who: 'minh', say: '…', c: 'ng', back: 'd2', opts: [
        { t: 'Dạ bác sĩ, em xin lỗi đã chọn lúc không tiện. Em chỉ xin hỏi một câu thôi: sáng nay có ca nào làm bác sĩ mất thêm thời gian không ạ?', k: 'best', why: 'Nhận là mình chọn sai lúc, rồi chuyển sang hỏi về việc của ông, chỉ một câu.', re: '(Dừng lại) Có. Một ca đường rạch không kín.' },
        { t: 'Dạ, em gửi bác sĩ tài liệu ạ.', k: 'ok', why: 'Ông cầm cho có, chắc chắn không đọc.', re: 'Để đấy.' },
        { t: 'Bác sĩ ơi, chỉ hai phút thôi mà!', k: 'bad', why: 'Đuổi theo nài, ông càng khó chịu.', re: 'Tôi bảo rồi. (Đi thẳng)' } ] },
      { id: 'd2', ch: '10:37 · Cửa phòng mổ', nar: 'Bác sĩ Minh dựa vào tường, uống nước.', who: 'minh', say: 'Rồi, em muốn gì?', c: 'hn', opts: [
        { t: 'Em chỉ muốn hỏi: mấy ca sáng nay có chỗ nào làm bác sĩ mất thêm thời gian không ạ? Em muốn biết khoa đang vướng gì trước đã.', k: 'best', why: 'Một câu, hỏi về việc của ông, nói rõ mình muốn hiểu trước khi bán.', re: 'Có một ca đường rạch không kín, phải khâu thêm. Mất cả chục phút.' },
        { t: 'Em muốn bác sĩ dùng thử dao bên em ạ.', k: 'ok', why: 'Nói cái mình cần trước cái ông cần.', re: 'Dùng thử thì qua phòng vật tư, tôi không quyết một mình.' },
        { t: 'Em kể nhanh bốn công nghệ của dao bên em nhé.', k: 'bad', why: 'Ông xin một phút mà mình định giảng bài.', re: 'Mấy cái đó tôi nghe đủ rồi.' } ] },
      { id: 'd3', ch: '10:38 · Cửa phòng mổ', nar: 'Bác sĩ Minh nhìn bạn, nửa đùa nửa thật.', who: 'minh', say: 'Thế dao em giá bao nhiêu? Đắt hơn hãng đang dùng thì thôi nhé.', c: 'cx', opts: [
        { t: 'Dạ giá vào viện thì đi qua nhà phân phối và thầu, em không muốn nói bừa con số. Em sẽ nhờ bên phân phối gửi báo giá chính thức cho khoa ạ. Còn chuyện đường rạch rò, bác sĩ cho em mang mẫu để bác sĩ tự so trên vài ca được không ạ?', k: 'best', why: 'Không đoán giá, nói đúng quy trình, rồi quay về đúng vấn đề ông vừa kể.', re: 'Ừ, được. Nhưng phải qua chị Thu phòng vật tư làm giấy tờ.' },
        { t: 'Dạ rẻ hơn ạ.', k: 'bad', why: 'Chưa biết giá thầu mà đã hứa rẻ hơn. Lộ ra sai là mất uy tín.', re: 'Thế à? Rẻ hơn bao nhiêu?' },
        { t: 'Dạ đắt hơn một chút nhưng đáng tiền ạ.', k: 'ok', why: 'Thật thà, nhưng chưa nói rõ giá đi qua kênh nào, ông dễ gạt luôn.', re: 'Đắt thì khó. Viện tỉnh không như Hà Nội đâu.' } ] },
      { id: 'd4', ch: '10:40 · Cửa phòng mổ', nar: 'Bác sĩ Minh đứng thẳng dậy, chuẩn bị vào phòng mổ tiếp.', who: 'minh', say: 'Được rồi. Mà dao em mà cùn là em chịu trách nhiệm đấy nhé.', c: 'hh', opts: [
        { t: 'Dạ em chịu ạ (cười). Bác sĩ dùng thấy chỗ nào chưa ưng thì báo em, em có mặt ngay. Em cảm ơn bác sĩ đã cho em một phút, em đi gặp chị Thu luôn ạ.', k: 'best', why: 'Đón câu đùa, chỉ hứa điều làm được, cảm ơn đúng một phút như đã xin.', re: '(Gật đầu, hơi cười) Ừ.' },
        { t: 'Dao bên em không bao giờ cùn đâu bác sĩ.', k: 'bad', why: 'Hứa tuyệt đối là điều không được nói. Ông sẽ để ý từng con dao.', re: 'Không bao giờ thì để xem.' },
        { t: 'Dạ vâng ạ. (cười trừ)', k: 'ok', why: 'Không sai, nhưng bỏ lỡ lúc tạo thiện cảm.', re: 'Ừ.' } ] },
      { id: 'e1', ch: '11:20 · Phòng vật tư', nar: 'Phòng vật tư chất đầy thùng giấy. Chị Thu đang gõ máy tính, không ngẩng lên.', who: 'thu', say: 'Bên nào đấy? Hãng nào đến đây cũng bảo hàng mình tốt nhất em ạ.', c: 'hh', opts: [
        { t: 'Haha, chắc chị nghe câu đó đến thuộc lòng rồi. Em không nói thế đâu ạ. Em vừa gặp bác sĩ Minh, bác sĩ bảo em qua chị hỏi thủ tục dùng thử. Chị chỉ em với ạ.', k: 'best', why: 'Đùa đúng cái chị đang chán, rồi nói rõ việc, nhắc người đã bảo mình sang.', re: '(Ngẩng lên) À, bác sĩ Minh bảo à. Ngồi đi.' },
        { t: 'Dạ em bên MANI, em gửi chị catalogue ạ.', k: 'ok', why: 'Đúng việc nhưng giống mọi hãng, chị để catalogue lên chồng.', re: 'Để đấy.' },
        { t: 'Nhưng hàng em tốt thật mà chị.', k: 'bad', why: 'Nói đúng câu chị vừa chê.', re: '(Thở dài, gõ máy tiếp)' } ] },
      { id: 'e2', ch: '11:25 · Phòng vật tư', nar: 'Chị Thu kéo ngăn kéo lấy ra một mẫu giấy.', who: 'thu', say: 'Dùng thử thì khoa làm đề xuất, có chữ ký trưởng khoa, bên em xác nhận. Hàng mẫu phải có giấy tờ đầy đủ đấy nhé.', c: 'hn', opts: [
        { t: 'Vâng ạ. Giấy tờ hàng mẫu thì chị cần những gì để em chuẩn bị một lần cho đủ, khỏi làm phiền chị nhiều lần ạ?', k: 'best', why: 'Hỏi tiếp cho đủ, nói rõ mình muốn đỡ việc cho chị.', re: 'Giấy phép lưu hành, phiếu giao hàng có số lô. Em ghi lại đi.' },
        { t: 'Vâng, em biết rồi ạ.', k: 'ok', why: 'Có khi chưa biết hết, lại phải quay lại hỏi.', re: 'Ừ.' },
        { t: 'Chị làm giúp em luôn được không ạ?', k: 'bad', why: 'Đẩy việc của mình sang chị.', re: 'Việc của em mà.' } ] },
      { id: 'e3', ch: '11:30 · Phòng vật tư', nar: 'Chị Thu ngả người ra ghế, nhìn bạn.', who: 'thu', say: 'Mà năm sau có thầu dao đấy. Em có muốn chị cho cái cấu hình hãng em vào không? Cho mỗi hãng em làm được ấy.', c: 'cx', opts: [
        { t: 'Dạ em cảm ơn chị đã nghĩ cho em. Nhưng em không dám xin làm vậy đâu ạ, sai quy định thì khổ cả chị lẫn em. Em chỉ mong khoa dùng thử thấy được thì đưa đúng nhu cầu thực tế vào là được ạ.', k: 'best', why: 'Từ chối nhẹ nhàng, nói rõ lý do, giữ thể diện cho chị. Không bao giờ nhận gom tiêu chí cho riêng mình.', re: '(Cười) Em này được. Ừ, thế là phải.' },
        { t: 'Dạ thế thì tốt quá chị ạ!', k: 'bad', why: 'Nhận lời làm điều trái luật đấu thầu. Rủi ro cho chị, cho mình và cho công ty.', re: 'Ừ… để chị xem. (Nhìn bạn hơi khác)' },
        { t: '(Cười trừ, không nói gì)', k: 'ok', why: 'Không nhận nhưng cũng không nói rõ, chị không biết mình nghĩ gì.', re: 'Thôi, để tính sau.' } ] },
      { id: 'f1', ch: '12:15 · Quán cơm gần viện', nar: 'Anh Hải bên nhà phân phối hẹn ăn trưa. Vừa ngồi xuống anh đã thở dài.', who: 'hai', say: 'Nói thật với em, bán hàng bên em lãi chả được bao nhiêu. Anh em bên anh chán rồi.', c: 'cx', opts: [
        { t: 'Nghe như anh thấy bỏ công nhiều mà chưa bõ. Chỗ nào anh thấy tốn công nhất ạ?', k: 'best', why: 'Nói ra cái anh ấy đang thấy, rồi hỏi cụ thể.', re: 'Viện xa, đi lại nhiều mà lấy có tí. Như viện này, tháng được vài hộp.' },
        { t: 'Vâng, để em báo sếp anh ạ.', k: 'ok', why: 'Đúng quy trình nhưng chưa hiểu anh ấy vướng gì.', re: 'Báo mãi rồi.' },
        { t: 'Hãng khác còn lãi ít hơn anh ạ.', k: 'bad', why: 'So sánh, gạt đi cái anh ấy đang bực.', re: 'Em thì biết gì.' } ] },
      { id: 'f2', ch: '12:25 · Quán cơm', nar: 'Bạn kể chuyện sáng nay gặp được bác sĩ Minh và chị Thu.', who: 'hai', say: 'Ồ, gặp được ông Minh à? Ông ấy khó lắm. Thôi được, chiều hàng về anh mang lên khoa cho.', c: 'ng', opts: [
        { t: 'Hay quá anh. Chị Thu cần giấy phép lưu hành với phiếu giao có số lô. Anh mang theo giúp em, hai giờ em đợi anh ở cổng khoa nhé.', k: 'best', why: 'Chuyển đúng thông tin, chốt giờ và chỗ gặp.', re: 'Ok, hai giờ. Để anh in giấy tờ.' },
        { t: 'Vâng, anh mang lên giúp em nhé.', k: 'ok', why: 'Thiếu giấy tờ chị Thu dặn, chiều có khi phải về lấy lại.', re: 'Ừ.' },
        { t: 'Anh mang lên rồi đưa luôn cho bác sĩ giúp em nhé, em về trước.', k: 'bad', why: 'Bỏ ngang việc mình vừa mở, để đối tác lo hết.', re: 'Thế thì em đi làm gì?' } ] },
      { id: 'f3', ch: '12:40 · Quán cơm', nar: 'Ăn xong, anh Hải giành trả tiền.', who: 'hai', say: 'Thôi để anh trả, em mới vào nghề lương còn thấp.', c: 'hh', opts: [
        { t: 'Thôi anh ơi, hôm nay em mời, coi như em học phí cho anh (cười). Lần sau anh mời em.', k: 'best', why: 'Từ chối bằng câu đùa vui, không làm anh ấy mất mặt, hẹn lần sau.', re: '(Cười) Thằng này khéo. Ừ, lần sau anh.' },
        { t: 'Vâng, em cảm ơn anh.', k: 'ok', why: 'Không sai, nhưng lần nào cũng để đối tác trả thì không hay.', re: 'Ừ.' },
        { t: 'Lương em cũng không thấp đâu anh.', k: 'bad', why: 'Bắt bẻ câu nói đùa của người ta.', re: 'Ờ, thế em trả đi.' } ] },
      { id: 'g1', ch: '13:30 · Ghế đá sân viện', nar: 'Điện thoại reo. Anh Long, sếp của bạn, gọi.', who: 'sep', say: 'Sao rồi em? Hôm nay gặp được ai chưa?', c: 'ng', opts: [
        { t: 'Gặp được bác sĩ Minh rồi anh, đồng ý dùng thử. Vướng giấy tờ hàng mẫu, chiều nay anh Hải mang lên. Em cần anh hỗ trợ một việc: xin bản giấy phép lưu hành có dấu ạ.', k: 'best', why: 'Kết quả trước, vướng gì, cần sếp giúp gì. Ba câu.', re: 'Tốt. Anh bảo bên văn phòng gửi em trong chiều.' },
        { t: 'Dạ chuyện là sáng nay em đến quán phở, rồi gặp chị Hằng…', k: 'ok', why: 'Kể từ đầu, sếp phải nghe mãi mới biết kết quả.', re: 'Nói kết quả đi em.' },
        { t: 'Dạ cũng ổn anh ạ.', k: 'bad', why: 'Nói chung chung, không có thông tin gì, sếp không hỗ trợ được.', re: 'Ổn là sao? Gặp ai, được gì?' } ] },
      { id: 'g2', ch: '13:35 · Ghế đá sân viện', nar: 'Sếp hỏi thêm.', who: 'sep', say: 'Thế hàng mẫu sao lại chiều mới có? Anh tưởng sáng có rồi.', c: 'cx', opts: [
        { t: 'Xe bên kho bị kẹt anh ạ, anh Hải báo em từ sáng. Em đã xếp lại lịch, hai giờ nhận hàng rồi lên khoa luôn.', k: 'best', why: 'Nói đúng sự việc, không đổ lỗi, báo luôn là mình đã xử lý.', re: 'Ừ, được.' },
        { t: 'Do bên anh Hải làm ăn chậm anh ạ.', k: 'bad', why: 'Đổ lỗi cho đối tác trước mặt sếp, chuyện đến tai anh Hải là mất lòng.', re: 'Thế à. Để anh nói với họ.' },
        { t: 'Em không biết anh ạ.', k: 'ok', why: 'Thật, nhưng sếp thấy mình không nắm việc.', re: 'Hỏi lại đi em.' } ] },
      { id: 'h1', ch: '14:30 · Hành lang khoa mắt', nar: 'Hàng mẫu và giấy tờ đã đủ. Bạn quay lại khoa. Chị Hằng thấy bạn thì vẫy tay.', who: 'hang', say: 'Em lại đến à? Sáng nay gặp được bác sĩ chưa?', c: 'td', opts: [
        { t: 'Gặp được rồi chị, nhờ chị mách giờ đấy. Em cảm ơn chị nhiều, không có chị chắc em đứng đây đến tối.', k: 'best', why: 'Cảm ơn cụ thể, nói rõ chị đã giúp gì.', re: '(Cười tít) Ôi, chị có làm gì đâu.' },
        { t: 'Gặp rồi chị ạ.', k: 'ok', why: 'Đúng, nhưng quên mất người đã giúp mình.', re: 'Ừ, tốt.' },
        { t: 'Gặp rồi, bác sĩ cũng dễ mà chị.', k: 'bad', why: 'Vô tình làm như lời khuyên của chị không cần thiết.', re: 'Thế à. (Quay đi)' } ] },
      { id: 'h2', ch: '14:35 · Quầy điều dưỡng', nar: 'Chị Hằng vừa ghi sổ vừa kể, mặt rạng rỡ.', who: 'hang', say: 'Hôm nay chị vui, con gái chị vừa được học bổng du học.', c: 'td', opts: [
        { t: 'Ôi chúc mừng chị! Giỏi thế. Cháu đi nước nào hả chị? Chắc cả nhà mừng lắm.', k: 'best', why: 'Mừng thật lòng, hỏi thêm cho chị kể.', re: 'Đi Úc em ạ. Cả nhà mừng mất ngủ mấy hôm.' },
        { t: 'Thế ạ, chúc mừng chị. Mà chị ơi, đề xuất dùng thử…', k: 'ok', why: 'Có chúc, nhưng vội quay về việc của mình.', re: 'À ừ, để chị xem.' },
        { t: 'Du học bây giờ tốn lắm chị nhỉ.', k: 'bad', why: 'Lôi chuyện lo vào lúc chị đang vui.', re: 'Ừ… (Mặt chùng xuống)' } ] },
      { id: 'h3', ch: '14:45 · Quầy điều dưỡng', nar: 'Chị Mai, một điều dưỡng khác, đi ngang, nhìn bạn rồi trêu to trước mấy người.', who: 'dd2', say: 'Ơ, cậu này trông bụng phệ thế, sale gì mà ngồi nhiều à?', c: 'hh', opts: [
        { t: 'Dạ em đang giảm cân mà tiến độ chậm hơn chỉ tiêu doanh số chị ạ (cười). Chị có bí quyết gì chỉ em với.', k: 'best', why: 'Tự trêu cho nhẹ không khí, rồi đổi sang hỏi chị.', re: '(Mọi người cười) Đi bộ đi em, chị đi mỗi tối.' },
        { t: '(Im, mặt hơi sầm lại)', k: 'ok', why: 'Cho người ta biết mình không thích, nhưng cả quầy ngượng.', re: '(Chị kia đi luôn, không khí hơi lạnh)' },
        { t: 'Chị cũng có kém đâu ạ.', k: 'bad', why: 'Ăn miếng trả miếng về ngoại hình, căng ngay.', re: 'Ơ cái cậu này! (Mặt đỏ, bỏ đi)' } ] },
      { id: 'h4', ch: '15:00 · Quầy điều dưỡng', nar: 'Bạn chuẩn bị về. Chị Hằng ngẩng lên.', who: 'hang', say: 'Về à? Đề xuất dùng thử thì để chị nhắc bác sĩ ký cho.', c: 'ng', opts: [
        { t: 'Em cảm ơn chị. Thứ năm tuần sau em quay lại lấy đề xuất, tiện gửi chị tờ hướng dẫn dùng mẫu cho các bạn điều dưỡng nhé.', k: 'best', why: 'Cảm ơn, hẹn ngày cụ thể, mang theo thứ có ích cho chị.', re: 'Ừ, thứ năm chiều nhé. Đi đường cẩn thận.' },
        { t: 'Vâng, em cảm ơn chị ạ.', k: 'ok', why: 'Đúng, nhưng chưa có hẹn ngày quay lại.', re: 'Ừ.' },
        { t: 'Chị nhắc bác sĩ ký hôm nay luôn giúp em được không?', k: 'bad', why: 'Chị vừa nhận giúp đã bị giục thêm.', re: 'Bác sĩ đang mổ mà em.' } ] },
      { id: 'i1', ch: '20:00 · Ở nhà nghỉ', nar: 'Tối về, bạn mở điện thoại. Có Zalo của bác sĩ Nam và chị Hằng. Bạn định nhắn một tin.', who: 'nam', say: '(Bạn đang soạn tin cho bác sĩ Nam)', c: 'ng', opts: [
        { t: '"Anh Nam ơi, em gửi anh tài liệu về cách tạo đường rạch tự kín như đã hứa sáng nay nhé. Trận tối mai mong đội nhà gỡ lại (cười)."', k: 'best', why: 'Giữ đúng lời hứa, gửi đúng cái anh ấy cần, nhắc lại chuyện chung cho thân.', re: '(Bác sĩ Nam thả tim) "Cảm ơn em, mai anh đọc. Mong thế!"' },
        { t: '"Anh ơi bên em có dao mới, anh dùng thử không ạ?"', k: 'ok', why: 'Quên mất lời hứa gửi tài liệu, vào bán luôn.', re: '(Đã xem, không trả lời)' },
        { t: 'Không nhắn gì, để khi nào cần thì nhắn.', k: 'bad', why: 'Hứa gửi mà không gửi. Lần sau nhắn sẽ khó hơn.', re: '(Không có gì)' } ] }
    ],
    endings: [
      { min: 80, title: 'Một ngày rất tốt', text: 'Bạn có thêm ba người quý mình ở viện: chị Hằng, bác sĩ Nam, chị Thu. Bác sĩ Minh đồng ý dùng thử. Anh Hải và sếp đều thấy bạn làm việc rõ ràng. Lần sau đến, cửa khoa đã mở sẵn.' },
      { min: 55, title: 'Một ngày ổn', text: 'Bạn đi được việc chính, nhưng còn vài chỗ làm người khác hơi ngại. Đọc lại những cảnh bị "Tạm được" hoặc "Nên tránh" để lần sau làm tốt hơn.' },
      { min: 0, title: 'Một ngày cần rút kinh nghiệm', text: 'Bạn đã làm vài người mất thiện cảm. Ở viện tỉnh, ai cũng biết nhau, nên một lần làm phật lòng có thể lan nhanh. Chơi lại và chú ý xem người đối diện đang cảm thấy gì.' }
    ],
    lessons: ['Người quanh bác sĩ (cô bán phở, điều dưỡng, bác sĩ trẻ) cho bạn thông tin quý hơn bất kỳ tài liệu nào.', 'Gặp người đang mệt: xin ít thời gian, hỏi một câu, giữ đúng lời.', 'Không đoán giá, không hứa tuyệt đối, không nhận gom tiêu chí thầu.', 'Báo cáo sếp: kết quả, vướng gì, cần giúp gì.', 'Tối về, giữ lời hứa nhỏ: gửi đúng tài liệu đã hẹn.']
  }
];

/* Các câu chuyện tiếp theo (chưa viết, để anh chọn):
   - Hai ngày ở hội nghị nhãn khoa
   - Tuần đầu ở công ty mới
   - Khoa khiếu nại lô hàng
   - Chuyến công tác xa cùng sếp
   - Tiệc cuối năm với khách */
