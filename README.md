# Học sản phẩm nhãn khoa MANI

Web app flashcard và quiz giúp nhân viên kinh doanh mới của MMH học nhanh sản phẩm nhãn khoa MANI:
dao phẫu thuật nhãn khoa, chỉ khâu (kiểu đầu kim, độ cong, mã chỉ), kìm vi phẫu, móc mở vùng bè, kim phẫu thuật Eyeless (mã mũi kim, nhóm kim, độ cong, thân kim, đọc mã, theo chuyên khoa) và thuật ngữ Anh – Việt.

- **Flashcard**: lật thẻ, đánh dấu Đã thuộc / Chưa thuộc, lọc thẻ chưa thuộc, xáo trộn, hiện mặt sau trước.
- **Quiz**: chọn bộ thẻ và số câu, trắc nghiệm 4 đáp án, giải thích sau mỗi câu, mốc đạt 80%.
- Tiến độ và lịch sử quiz lưu trên trình duyệt của từng máy (localStorage), không cần đăng nhập.
- Phím tắt: phím cách lật thẻ, ← → chuyển thẻ, 1 / 2 chưa thuộc / đã thuộc; quiz chọn A–D, Enter sang câu tiếp.

## Tải app (PWA)

Nút **Tải app** ở đầu trang và trên trang chủ cài web thành app trên màn hình chính:
- Android, máy tính (Chrome, Edge): bấm là hiện hộp cài đặt của trình duyệt.
- iPhone, iPad (Safari): hiện hướng dẫn Chia sẻ ▸ Thêm vào MH chính.
- Mở từ Zalo / Facebook: hướng dẫn mở bằng trình duyệt trước.

`sw.js` lưu sẵn trang, dữ liệu và ảnh nên app học được khi không có mạng; có mạng thì luôn lấy bản mới nhất.
Biểu tượng app sinh bằng `python3 -I tools/make_icons.py`.

## Nguồn dữ liệu

Chỉ dùng phần dữ liệu **đã công khai** trên MMH Wiki trong kho `ManiMedicalHanoi/mmh-library`
(`wiki/nguon/dao-nhan-khoa.json`, `chi-nhan-khoa.json`, `vi-phau-nhan-khoa.json`, `eyeless.json`, `glossary-nhan-khoa.md`,
bảng mã chỉ khâu CSV, ảnh `wiki/public/img/dao`, `wiki/public/img/chi`, `wiki/public/img/eyeless`).
Không đưa bảng giá, tài liệu Confidential, nhãn bao bì hay số liệu nội bộ vào repo này (repo công khai).

## Cập nhật dữ liệu

Khi MMH Library có nội dung mới:

```bash
git clone https://github.com/ManiMedicalHanoi/mmh-library ../mmh-library
python3 -I tools/build_data.py ../mmh-library
```

Script sinh lại `data/decks.js`, `data/assets.json` và `img/`. Không sửa tay hai thư mục này. Sau đó tăng `?v=` trong `index.html` rồi commit.

## Xuất bản

GitHub ▸ Settings ▸ Pages ▸ Build and deployment ▸ Source: **Deploy from a branch**, chọn `main` / `(root)`.
Trang sẽ có ở `https://thang22p.github.io/ManiSale/`.

## Học như game (12/2026)
- **Lộ trình 7 chặng, 29 bài**: Giải phẫu mắt · Dao nhãn khoa · Chỉ khâu nhãn khoa · Kim Eyeless · Dụng cụ vi phẫu · Kìm đính da Manipler · Thuật ngữ. Mỗi chặng mở dần từng bài, hết chặng có rương thưởng +50 XP.
- **8 dạng bài tập**: chọn đáp án, nhìn hình đoán, chọn hình đúng, ghép cặp, đúng / sai, gõ mã, sắp xếp thứ tự (bước mổ Phaco, cách dùng Manipler, độ cong kim, cỡ chỉ), chạm vào sơ đồ nhãn cầu.
- **Điểm thưởng**: XP, cấp độ, sao 1–3 mỗi bài, chuỗi ngày học, mục tiêu XP mỗi ngày, huy hiệu, combo trả lời đúng liên tiếp, âm thanh và pháo giấy. Câu sai được hỏi lại cuối bài và vào mục **Ôn câu sai**.
- Tab **Ôn tập**: ôn câu sai, luyện nhanh 10 câu, sơ đồ nhãn cầu, thư viện flashcard. Tab **Hồ sơ**: cấp độ, huy hiệu, tiến độ, biểu đồ 7 ngày, lịch sử, cài đặt.

## Bổ sung 12/2026
- Thêm 4 bộ thẻ còn thiếu so với MMH Wiki: **Mã dao chi tiết** (114 mã, kèm kích thước lưỡi), **Thông số kỹ thuật dao**, **Bảng mã chỉ đầy đủ** (187 mã), **Ứng dụng & cách dùng vi phẫu**. Lộ trình nay có 33 bài.
- Hướng dẫn chuyển app sang Cloudflare Pages + đăng nhập bằng email (repo private): xem `CLOUDFLARE.md`.


## Tra cứu và Hồ sơ cá nhân (12/2026)
- **Tab Tra cứu** (`tra-cuu.js`, dữ liệu `data/lookup.js`): tìm mọi loại mã, line up dao, sản phẩm theo ca mổ, bảng 187 mã chỉ (lọc cỡ, loại chỉ, đầu kim, ứng dụng), giải mã kim, kìm vi phẫu và móc mở vùng bè, công nghệ MANI, 6 loại chỉ, thuật ngữ.
- **Hồ sơ cá nhân:** tên, ảnh đại diện, vai trò (đổi thứ tự chặng ưu tiên), khu vực, mục tiêu, giờ nhắc học (có tệp lịch .ics).
- **Đăng nhập email + đồng bộ** qua Google Apps Script và Google Sheet: xem [DANG-NHAP.md](DANG-NHAP.md). Máy chủ: `apps-script/Code.gs`, cấu hình: `config.js`.

## Bài "Nhớ dao" (12/2026)
- Theo slide "Dao phẫu thuật nhãn khoa": 8 dòng dao. Hiện ảnh lưỡi dao (không lộ màu cán) → chọn màu cán, gõ tên dao ("Dao" gợi ý sẵn), gõ chức năng chính (phần đầu gợi ý sẵn, ví dụ "Đường rạch" → "chính Phaco").
- Chấm: bỏ dấu, bỏ dấu câu, sai 1 chữ vẫn đúng; mã dao phải đúng. Bài nằm sau "Màu cán & ứng dụng" trong chặng Dao, và ở Ôn tập ▸ Nhớ 8 dòng dao.
- Dữ liệu: bảng `RECALL` trong `tools/build_data.py`.
