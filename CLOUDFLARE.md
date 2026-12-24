# Đưa app lên Cloudflare Pages, chỉ email được phép mới mở được

Mục tiêu: repo ManiSale để **riêng tư (private)**, app chạy ở `https://manisale.pages.dev`,
người mở app phải nhập email và mã gửi về email (Cloudflare Access, miễn phí tới 50 người).

Làm trên trình duyệt máy tính. Tên nút trên Cloudflare có thể khác đôi chút theo thời điểm.

## Bước 1: Tạo app trên Cloudflare Pages (khoảng 5 phút)
1. Vào https://dash.cloudflare.com, đăng ký tài khoản miễn phí, xác nhận email.
2. Menu trái: **Workers & Pages** ▸ **Create** ▸ tab **Pages** ▸ **Connect to Git**
   (hoặc **Import an existing Git repository**).
3. Chọn **GitHub** ▸ đăng nhập ▸ cho phép ứng dụng Cloudflare truy cập. Ở mục chọn repo,
   chọn **Only select repositories** ▸ `ManiSale` ▸ **Install & Authorize**.
4. Chọn repo `ManiSale` ▸ **Begin setup**:
   - Project name: `manisale` (đây là phần đầu của link app; nếu đã có người dùng, đặt tên khác).
   - Production branch: `main`.
   - Framework preset: **None**. Build command: **để trống**. Build output directory: `/`.
5. **Save and Deploy**. Khoảng 1 phút sau có link `https://manisale.pages.dev`.
   Từ giờ mỗi lần code trên `main` thay đổi, Cloudflare tự cập nhật app.

## Bước 2: Bật đăng nhập bằng email (khoảng 10 phút)
1. Menu trái: **Zero Trust**. Lần đầu: đặt tên nhóm (team name, ví dụ `mmh-hoc`), chọn gói **Free**.
   Cloudflare có thể đòi thêm thẻ thanh toán dù gói Free; gói Free không trừ tiền.
2. **Access** ▸ **Applications** ▸ **Add an application** ▸ **Self-hosted**.
3. Điền:
   - Application name: `Học MANI`.
   - Session duration: **1 month** (đăng nhập 1 lần dùng được 1 tháng).
   - Public hostname / Application domain: `manisale.pages.dev`.
   - Bấm thêm một tên miền nữa: `*.manisale.pages.dev` (che cả các bản xem thử).
4. Phần **Policies** ▸ **Add a policy**:
   - Policy name: `Sale MMH`, Action: **Allow**.
   - Include ▸ Selector **Emails** ▸ nhập email từng người được học
     (hoặc **Emails ending in** ▸ `@ten-mien-cong-ty` nếu cả công ty dùng chung đuôi email).
5. Phần đăng nhập để mặc định **One-time PIN** (mã gửi qua email). **Save**.
6. Thử: mở link app bằng cửa sổ ẩn danh ▸ trang Cloudflare hiện ra ▸ nhập email ▸ nhập mã ▸ vào app.
   Email không có trong danh sách sẽ không nhận được mã.

Thêm / bớt người: **Zero Trust ▸ Access ▸ Applications ▸ Học MANI ▸ Policies ▸ Sale MMH** ▸ sửa danh sách email.

## Bước 3: Đóng GitHub Pages, chuyển repo sang private
Chỉ làm khi bước 2 đã thử đăng nhập được.
1. GitHub ▸ ManiSale ▸ **Settings ▸ Pages** ▸ **Unpublish site** (nếu có), Source chọn **None**.
2. **Settings ▸ General ▸ Danger Zone ▸ Change visibility ▸ Make private**.
3. Kiểm tra lại `https://manisale.pages.dev` vẫn chạy (Cloudflare đọc repo private qua quyền đã cấp ở bước 1).

## Báo cho sale
- Link mới: `https://manisale.pages.dev`. Link cũ `thang22p.github.io/ManiSale` sẽ ngừng chạy.
- Ai đã cài app từ link cũ: xoá biểu tượng cũ, mở link mới, đăng nhập, bấm **Tải app** để cài lại.
  Tiến độ học lưu theo từng link, nên cài lại sẽ bắt đầu từ đầu.
- Hết hạn đăng nhập (1 tháng): app vẫn mở được phần đã lưu khi không có mạng; có mạng thì đăng nhập lại.
