# Bật đăng nhập email cho app Học MANI (khoảng 10 phút)

App lưu tiến độ của từng người vào **một Google Sheet trong Drive của anh**. Anh mở Sheet là xem được điểm của từng sale.
Mã đăng nhập 6 số được gửi từ chính Gmail của anh (Gmail miễn phí gửi tối đa 100 email mỗi ngày).

**Chặn ở cửa:** khi đã gắn URL máy chủ, mở app sẽ gặp màn đăng nhập trước; chưa đăng nhập (chưa được duyệt) thì không vào được phần Học, Tra cứu, Ôn tập.

**Duyệt người dùng:** lần đầu một email xin đăng nhập, app gửi yêu cầu về **Gmail của người tạo Sheet** (tài khoản anh dùng ở Bước 1) kèm họ tên, vai trò, khu vực và 2 nút **Duyệt** / **Từ chối**. Bấm Duyệt (mở trang duyệt trong app Học MANI) rồi bấm **Xác nhận duyệt** thì người đó nhận email báo và đăng nhập được; các lần sau không cần duyệt lại.
Muốn nhận yêu cầu ở email khác: Apps Script ▸ **Cài đặt dự án** ▸ **Thuộc tính tập lệnh** ▸ thêm `ADMIN_EMAIL`.

## Bước 1: Tạo Google Sheet và dán code
1. Đăng nhập Google bằng **tài khoản Gmail sẽ nhận yêu cầu duyệt**, vào **sheets.google.com**, tạo bảng tính mới, đặt tên `Học MANI - Tiến độ`.
2. Menu **Tiện ích mở rộng ▸ Apps Script**.
3. Xoá hết code mẫu, dán toàn bộ nội dung file [`apps-script/Code.gs`](apps-script/Code.gs), bấm biểu tượng **Lưu**.
4. Ở ô chọn hàm phía trên, chọn **caiDat**, bấm **Chạy**. Google sẽ hỏi quyền: chọn tài khoản ▸ **Nâng cao** ▸ **Đi tới … (không an toàn)** ▸ **Cho phép**.
   (Cảnh báo này hiện vì code do anh tự tạo, chưa qua Google duyệt. Code chỉ đọc, ghi Sheet này và gửi mail mã đăng nhập.)

## Bước 2: Xuất bản thành Web app
1. Bấm **Triển khai ▸ Tùy chọn triển khai mới**, bấm bánh răng chọn **Ứng dụng web**.
2. **Thực thi với tư cách:** Tôi. **Người có quyền truy cập:** Bất kỳ ai.
3. Bấm **Triển khai**, sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).

## Bước 3: Gửi URL cho Claude (hoặc tự sửa)
Mở file `config.js` trong repo, dán URL vào:
```js
window.MANI_CONFIG = {
  SYNC_URL: 'https://script.google.com/macros/s/…/exec'
};
```
Lưu lên `main`, khoảng 1–2 phút sau phần Hồ sơ sẽ hiện ô **Đăng nhập bằng email**.

## Quản lý trong Google Sheet
- **TienDo:** mỗi sale 1 dòng: họ tên, vai trò, khu vực, cấp, XP, sao, số bài đã học, chuỗi ngày, tỷ lệ đúng, lần hoạt động cuối. Các cột Token và Dữ liệu là của app, **không sửa tay**.
- **ChoDuyet:** lịch sử yêu cầu đăng nhập: Chờ duyệt / Đã duyệt / Từ chối.
- **DanhSach:** email đã được duyệt (bấm Duyệt trong email là tự thêm). Anh cũng có thể nhập sẵn email cả team vào cột A để họ đăng nhập luôn, không cần chờ duyệt.
- Muốn chặn một người: xoá email khỏi DanhSach và xoá ô Token ở dòng của họ trong TienDo.
- Email bị từ chối nhầm: xoá dòng của họ trong ChoDuyet để họ gửi yêu cầu lại.

## Lưu ý
- Sửa code Apps Script thì phải **Triển khai ▸ Quản lý triển khai ▸ sửa ▸ Phiên bản mới**, URL giữ nguyên.
- Mỗi tài khoản đăng nhập cùng lúc được tối đa 5 thiết bị.
- Không có mạng: app vẫn chạy, tự đồng bộ khi có mạng trở lại.
