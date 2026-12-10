# Duanma

Ứng dụng nhắn tin và quản lý dự án dùng chung cho hai người. Chạy trên Android bằng file APK, trên iPhone và máy tính bằng trình duyệt.

Dữ liệu được lưu trong một repo GitHub riêng tư do chính bạn sở hữu. Muốn vào ứng dụng phải có mật khẩu chung.

## Tính năng

**Tin nhắn**
- Gửi chữ, emoji, đường link, ảnh, ảnh động GIF
- Bộ sticker có sẵn, emoji cỡ lớn, bộ sưu tập sticker riêng
- Trả lời, bày tỏ cảm xúc, thu hồi tin nhắn
- Trạng thái đã xem, đếm tin chưa đọc

**Dự án**
- Tạo nhiều dự án, mỗi dự án có biểu tượng, mô tả, ngân sách
- Danh sách nhiệm vụ có ô đánh dấu hoàn thành, ghi lại ai đã đánh dấu
- Giao việc cho một người hoặc cả hai
- Chi phí dự kiến, số tiền đã chi, hạn chót, ghi chú cho từng nhiệm vụ
- Tổng hợp chi phí, ngân sách còn lại, cảnh báo khi vượt ngân sách
- Gõ nhanh `Mua sơn 1.2tr` sẽ tự điền chi phí 1.200.000 ₫

**Story**
- Mỗi dự án có một mục Story để lưu ảnh và video làm kỷ niệm
- Thêm nhiều ảnh, video một lúc kèm ghi chú, xếp theo tháng
- Xem toàn màn hình, vuốt qua lại, tải xuống, xoá
- Ảnh và video được giữ trên máy sau lần xem đầu, đồng thời lưu một bản trong repo dữ liệu
- Tải lên chạy nền, đóng ứng dụng giữa chừng thì lần mở sau tự tải tiếp

**Khác**
- Tên hiển thị của hai người đổi được bất cứ lúc nào trong Cài đặt
- Giao diện sáng, tối
- Tự đồng bộ khoảng 2 giây một lần khi đang mở
- Lưu tin nhắn và dự án trên máy, mở lại là hiện ngay, chỉ tải phần mới
- Tin nhắn soạn khi mất mạng được giữ lại và tự gửi khi có mạng

## Cài đặt

### 1. Repo mã nguồn

Repo này cần để ở chế độ Public để dùng GitHub Pages miễn phí. Repo không chứa dữ liệu hay token.

1. Vào **Settings → Pages**, mục **Source** chọn **GitHub Actions**.
2. Vào tab **Actions**, chạy lại workflow **Build** nếu lần trước bị lỗi.
3. Sau vài phút:
   - Bản web: `https://<tài-khoản>.github.io/<tên-repo>/`
   - File APK: mục **Releases**, tải `Duanma.apk`

### 2. Repo dữ liệu

1. Tạo repo mới ở chế độ **Private**, ví dụ `duanma-data`.
2. Tạo token tại **Settings → Developer settings → Personal access tokens → Fine-grained tokens**:
   - Repository access: **Only select repositories**, chọn `duanma-data`
   - Repository permissions: **Contents** chọn **Read and write**
   - Thời hạn: tuỳ chọn, nên để dài

### 3. Thiết lập trong ứng dụng

Một người mở ứng dụng, chọn **Thiết lập mới**, nhập tài khoản GitHub, tên repo dữ liệu, token, tên hai người và mật khẩu chung. Ứng dụng tạo ra một mã cấu hình bắt đầu bằng `DM1.`.

Người còn lại chọn **Nhập mã cấu hình**, dán mã, nhập mật khẩu.

Nếu muốn bỏ bước dán mã, đặt mã vào `www/config.js`:

```js
window.DUANMA_CONFIG = "DM1....";
```

Repo mã nguồn là public nên khi làm vậy cần dùng mật khẩu đủ dài và khó đoán.

### Android

Mở trang Releases trên điện thoại, tải `Duanma.apk`, mở file và cho phép cài ứng dụng từ nguồn này.

### iPhone

Mở bản web bằng Safari, chọn **Chia sẻ → Thêm vào MH chính**.

## Khoá ký APK

Nếu không cấu hình khoá ký riêng, mỗi bản build dùng một khoá tạm. Khi cập nhật sẽ phải gỡ bản cũ trước khi cài bản mới. Dữ liệu vẫn nằm trên GitHub nên không bị mất.

Tạo khoá cố định:

```bash
keytool -genkeypair -v -keystore duanma.jks -alias duanma -keyalg RSA -keysize 2048 -validity 10000
```

```bash
base64 -w0 duanma.jks
```

Thêm ba secret trong **Settings → Secrets and variables → Actions**:

| Tên | Giá trị |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | chuỗi base64 vừa tạo |
| `ANDROID_KEYSTORE_PASSWORD` | mật khẩu khoá |
| `ANDROID_KEY_ALIAS` | `duanma` |

Giữ file `duanma.jks` ở nơi an toàn, không đưa vào repo.

## Chạy trên máy tính

```bash
python -m http.server 5173 -d www
```

Mở `http://localhost:5173` rồi chọn **Dùng thử**. Không mở trực tiếp file `index.html`.

## Build APK thủ công

Cần Node 24, JDK 21 và Android SDK.

```bash
npm install
npx cap add android
npx @capacitor/assets generate --android
npx cap sync android
cd android && ./gradlew assembleDebug
```

## Cấu trúc dữ liệu

```
chat/2026/12/08/u1.json   tin nhắn theo ngày, mỗi người một file
images/2026/12/<id>.jpg   ảnh
stickers/<id>.png         sticker riêng
stickers.json             danh sách sticker riêng
projects.json             dự án và nhiệm vụ
stories/<dự án>.json      danh sách story của dự án
stories/<dự án>/<id>.mp4  ảnh, video gốc và ảnh thu nhỏ
members.json              tên hiển thị
state/u1.json             mốc đã xem của từng người
```

## Lưu ý

- Ứng dụng không gửi thông báo khi đã đóng hẳn. Tin mới hiện khi mở lại.
- GitHub giới hạn 5.000 lượt gọi API mỗi giờ cho một token, đủ cho hai người dùng liên tục.
- Ảnh được nén còn khoảng 200 đến 400 KB mỗi ảnh. Ảnh story giữ cỡ lớn hơn, khoảng 0,5 đến 1 MB.
- Video story tối đa 40 MB mỗi tệp. Nên quay ở chất lượng 1080p trở xuống.
- Video quay bằng iPhone ở định dạng HEVC có thể không phát được trên một số máy Android. Trên iPhone vào **Cài đặt → Camera → Định dạng**, chọn **Tương thích nhất** để quay video MP4 dùng được trên mọi máy.
- Repo GitHub nên giữ dưới 1 GB đến 5 GB. Story xoá trong ứng dụng vẫn còn trong lịch sử của repo dữ liệu.
