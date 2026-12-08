# 💞 HaiTa — Nhắn tin & Checklist dự án cho 2 người

Ứng dụng riêng cho hai người: **nhắn tin, gửi ảnh, sticker** và **checklist dự án** (nhiệm vụ, người làm, hạn chót, chi phí dự kiến / thực chi, ngân sách).
Dữ liệu lưu trong **một repo GitHub riêng tư** của bạn. Chỉ ai có **mật khẩu chung** mới mở được.

- **Android**: cài file `HaiTa.apk` (tự build bằng GitHub Actions).
- **iPhone**: mở bản web bằng Safari → nút Chia sẻ → **Thêm vào MH chính** → dùng như một app.

## Tính năng
| Nhắn tin | Dự án & Checklist |
|---|---|
| Tin nhắn chữ, emoji, link | Nhiều dự án, biểu tượng, mô tả, ngân sách |
| Gửi ảnh (tự nén), GIF | Tick hoàn thành (ghi rõ ai tick) |
| 16 sticker vẽ sẵn + emoji lớn | Giao việc: Anh / Em / Cả hai |
| Sticker riêng (tự tải ảnh lên) | Chi phí dự kiến, đã chi, hạn chót, ghi chú |
| Trả lời, thả cảm xúc, thu hồi | Tổng dự kiến / đã chi / còn lại, cảnh báo vượt ngân sách |
| "Đã xem", số tin chưa đọc | Lọc: chưa xong / đã xong / của từng người |
| Giao diện sáng / tối | Gõ nhanh "Mua sơn 1.2tr" → tự điền chi phí 1.200.000 ₫ |

## Cách hoạt động
```
Điện thoại A ──┐                      ┌── repo PRIVATE "haita-data" (tin nhắn, ảnh, dự án dạng JSON)
               ├── GitHub API (token) ┤
Điện thoại B ──┘                      └── repo PUBLIC "haita" (mã nguồn app, web, APK)
```
- Token GitHub được **mã hoá bằng mật khẩu chung** (PBKDF2 310.000 vòng + AES‑256‑GCM) thành một "mã cấu hình" `HT1....`. Không có mật khẩu thì mã vô dụng.
- App tự đồng bộ mỗi ~3–6 giây khi đang mở. Hai người ghi cùng lúc vẫn an toàn (tự phát hiện xung đột và ghi lại).
- Mỗi tin nhắn/thao tác là một commit trong repo dữ liệu → có sẵn lịch sử và bản sao lưu.

---

## Hướng dẫn cài đặt (làm 1 lần, ~15 phút)

### Bước 1 — Repo chứa mã nguồn app (public)
1. Tạo repo mới trên GitHub, ví dụ `haita` (**Public** — GitHub Pages miễn phí cần public; repo này không chứa dữ liệu hay token thật).
2. Đưa toàn bộ thư mục này lên repo đó (nhánh `main`).
3. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Vào tab **Actions**, chờ workflow "Build APK & Web" chạy xong (~5–8 phút). Kết quả:
   - Bản web: `https://<tên-github>.github.io/haita/`
   - File APK: trang **Releases** của repo → `HaiTa.apk`.

### Bước 2 — Repo chứa dữ liệu (PRIVATE)
1. Tạo repo mới **Private**, ví dụ `haita-data` (để trống cũng được).
2. Tạo token: **Settings (tài khoản) → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   - Repository access: **Only select repositories** → chọn `haita-data`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Expiration: chọn dài (vd. 1 năm). Hết hạn thì tạo token mới và vào Cài đặt → "Đổi mật khẩu / cập nhật token".

### Bước 3 — Thiết lập trong app (1 người làm)
1. Mở app (web hoặc APK) → **Thiết lập lần đầu**.
2. Nhập owner, tên repo `haita-data`, token, tên 2 người, mật khẩu chung (≥ 8 ký tự, nên dài & khó đoán).
3. App kiểm tra token, khởi tạo repo và hiện **mã cấu hình**. Gửi mã + mật khẩu cho người kia.
4. Người kia mở app → **Nhập mã cấu hình** → dán mã → nhập mật khẩu → chọn tên mình.

> **Tuỳ chọn:** dán mã cấu hình vào `www/config.js` (`window.HAITA_CONFIG = "HT1...."`) rồi push. Khi đó cả 2 chỉ cần nhập mật khẩu, không cần dán mã. Vì repo app là public, mã này ai cũng thấy → **bắt buộc dùng mật khẩu mạnh** (vd. 4–5 từ ngẫu nhiên).

### Cài trên Android
Mở trang Releases trên điện thoại → tải `HaiTa.apk` → mở file → cho phép "Cài ứng dụng không rõ nguồn gốc" → Cài đặt.

### Cài trên iPhone
Safari → mở `https://<tên-github>.github.io/haita/` → nút **Chia sẻ** → **Thêm vào MH chính**.
(iOS 16.4+: mở từ màn hình chính rồi vào Cài đặt trong app → bật Thông báo.)

---

## Khoá ký APK cố định (nên làm)
Không có khoá cố định thì mỗi bản build dùng khoá tạm khác nhau → muốn cập nhật phải **gỡ app cũ rồi cài lại** (dữ liệu vẫn trên GitHub, chỉ cần đăng nhập lại). Để cập nhật đè lên được:

```bash
keytool -genkeypair -v -keystore haita.jks -alias haita -keyalg RSA -keysize 2048 -validity 10000
```
```bash
base64 -w0 haita.jks
```
Vào repo app → **Settings → Secrets and variables → Actions → New repository secret**, thêm:
- `ANDROID_KEYSTORE_BASE64` = chuỗi base64 ở trên
- `ANDROID_KEYSTORE_PASSWORD` = mật khẩu khoá
- `ANDROID_KEY_ALIAS` = `haita`

Giữ file `haita.jks` cẩn thận, **không** commit vào repo.

## Chạy thử trên máy tính
```bash
npx --yes serve www -l 5173
```
Mở http://localhost:5173 → chọn **Dùng thử** (dữ liệu lưu trong trình duyệt; mở 2 tab, mỗi tab chọn 1 người để thử nhắn qua lại).

## Build APK trên máy (không bắt buộc)
Cần Node 24+, JDK 21, Android SDK:
```bash
npm install && npx cap add android && npx @capacitor/assets generate --android && npx cap sync android
```
```bash
cd android && ./gradlew assembleDebug
```
APK nằm ở `android/app/build/outputs/apk/debug/app-debug.apk`.

## Cấu trúc dữ liệu trong repo `haita-data`
```
chat/2026/12/08.json     # tin nhắn theo ngày
images/2026/12/<id>.jpg  # ảnh đã nén
stickers/<id>.png        # sticker riêng
stickers.json            # danh sách sticker riêng
projects.json            # dự án + checklist
reads.json               # mốc "đã xem" của mỗi người
```

## Giới hạn cần biết
- Không có thông báo đẩy khi app đã đóng hẳn (GitHub không gửi được push). Tin mới hiện khi mở app; trên web có thông báo khi app đang chạy nền.
- GitHub API cho 5.000 lượt/giờ/token — dư cho 2 người dùng liên tục.
- Repo nên giữ dưới ~1 GB: ảnh được nén còn ~200–400 KB/ảnh (≈ vài nghìn ảnh).

## Mã nguồn
```
www/index.html        khung trang
www/js/app.js         giao diện & logic (nhắn tin, dự án, cài đặt)
www/js/store.js       lưu trữ GitHub (đọc/ghi, chống xung đột) + chế độ dùng thử
www/js/crypto.js      mã hoá mã cấu hình bằng mật khẩu
www/js/stickers.js    bộ sticker SVG
www/sw.js             service worker (PWA)
.github/workflows/build.yml   build APK + đăng web
```
