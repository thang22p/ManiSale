# Học sản phẩm nhãn khoa MANI

Web app flashcard và quiz giúp nhân viên kinh doanh mới của MMH học nhanh sản phẩm nhãn khoa MANI:
dao phẫu thuật nhãn khoa, chỉ khâu (kiểu đầu kim, độ cong, mã chỉ), kìm vi phẫu, móc mở vùng bè, kim phẫu thuật Eyeless (mã mũi kim, nhóm kim, độ cong, thân kim, đọc mã, theo chuyên khoa) và thuật ngữ Anh – Việt.

- **Flashcard**: lật thẻ, đánh dấu Đã thuộc / Chưa thuộc, lọc thẻ chưa thuộc, xáo trộn, hiện mặt sau trước.
- **Quiz**: chọn bộ thẻ và số câu, trắc nghiệm 4 đáp án, giải thích sau mỗi câu, mốc đạt 80%.
- Tiến độ và lịch sử quiz lưu trên trình duyệt của từng máy (localStorage), không cần đăng nhập.
- Phím tắt: phím cách lật thẻ, ← → chuyển thẻ, 1 / 2 chưa thuộc / đã thuộc; quiz chọn A–D, Enter sang câu tiếp.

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

Script sinh lại `data/decks.js` và `img/`. Không sửa tay hai thư mục này. Sau đó tăng `?v=` trong `index.html` rồi commit.

## Xuất bản

GitHub ▸ Settings ▸ Pages ▸ Build and deployment ▸ Source: **Deploy from a branch**, chọn `main` / `(root)`.
Trang sẽ có ở `https://thang22p.github.io/ManiSale/`.
