# Duanma

Ứng dụng nhắn tin và quản lý dự án dùng chung cho hai người. Chạy trên Android bằng file APK, trên iPhone và máy tính bằng trình duyệt.

Dữ liệu được lưu trong một repo GitHub riêng tư do chính bạn sở hữu. Muốn vào ứng dụng phải có mật khẩu chung.

## Tính năng

**Tin nhắn**
- Gửi chữ, emoji, đường link, ảnh, ảnh động GIF
- Bộ sticker có sẵn, emoji cỡ lớn, bộ sưu tập sticker riêng
- Trả lời, bày tỏ cảm xúc, sửa và thu hồi tin nhắn
- Nhắn tin tức thì qua Firebase, hiện đang nhập và đã xem ngay
- Bình chọn nhanh ngay trong khung chat, chọn một hoặc chọn nhiều
- Tin nhắn thoại: nhấn micro để ghi âm, tối đa 5 phút
- GIF: tìm trên GIPHY, lưu GIF yêu thích, tải GIF từ máy
- Hơn 1.000 emoji chia theo nhóm, nhớ các emoji dùng gần đây, thả cảm xúc bằng emoji bất kỳ
- Trợ lý Matcha: thêm @matcha vào tin nhắn để hỏi, bấm Trả lời dưới câu của Matcha để hỏi tiếp, cả hai người đều thấy câu trả lời. Cần khoá Gemini trong Cài đặt
- Nhờ Matcha tạo dự án ngay trong chat, ví dụ `@matcha thêm dự án đi xem phim tối thứ bảy, mua vé 200k`, hoặc thêm việc vào dự án đang có. Câu trả lời có thẻ bấm vào để mở dự án
- Nhờ Matcha mở YouTube hoặc Google Maps, ví dụ `@matcha mở bài Nơi này có anh trên youtube`, `@matcha chỉ đường đến Hồ Gươm`. Câu trả lời có nút bấm để mở đúng kết quả tìm kiếm, dùng được cả khi chưa có khoá Gemini. Khi gợi ý quán, địa điểm hay bài hát, Matcha cũng kèm nút mở
- Cài đặt Matcha: điều nên biết, giọng nói, độ dài, cách xưng hô, yêu cầu riêng, đọc tin nhắn gần đây, hỏi thử trước khi lưu
- Gửi trạng thái như Đói, Thèm matcha, Mệt quá, tự tạo mẫu với icon, chữ và màu nền riêng. Người kia thấy trên widget ngoài màn hình chính và cạnh tên trong khung chat
- Widget Android 2x1 có sẵn trong APK, widget iPhone chạy qua ứng dụng Scriptable, bấm biểu tượng Matcha trên khung chat để thêm
- Ảnh đại diện cạnh tin nhắn của người kia và của Matcha. Đổi ảnh trong Cài đặt, kéo và phóng để căn khung tròn, chạm vào ảnh của người kia để xem lớn
- Trạng thái đã xem, đếm tin chưa đọc

**Dự án**
- Tạo nhiều dự án, mỗi dự án có biểu tượng, mô tả, ngân sách
- Danh sách nhiệm vụ có ô đánh dấu hoàn thành, ghi lại ai đã đánh dấu
- Giao việc cho một người hoặc cả hai
- Chi phí dự kiến, số tiền đã chi, hạn chót, ghi chú cho từng nhiệm vụ
- Tổng hợp chi phí, ngân sách còn lại, cảnh báo khi vượt ngân sách
- Gõ nhanh `Mua sơn 1.2tr` sẽ tự điền chi phí 1.200.000 ₫
- Số ngày dự kiến và ngày bắt đầu, chia nhiệm vụ theo phần Chuẩn bị, Ngày 1, Ngày 2…
- Kéo thả để sắp xếp nhiệm vụ hoặc chuyển sang ngày khác
- Tự động đề xuất lịch trình từng ngày theo tên, mô tả, số ngày và ngân sách, lấy điểm tham quan và món ăn từ Wikivoyage, Wikipedia, OpenStreetMap. Thêm khoá Gemini trong Cài đặt để đề xuất bằng Gemini
- Mỗi người chấm dự án từ 1 đến 5 sao kèm lời nhận xét, bấm Xác nhận mới lưu, chấm 5 sao sẽ có tim bay khắp màn hình
- Ngày này năm trước: story cũ hiện lại ở đầu trang Dự án đúng ngày
- Mục Hôm nay ở đầu trang Dự án, nhắc việc mỗi ngày theo giờ đã chọn

**Story**
- Mỗi dự án có một mục Story để lưu ảnh và video làm kỷ niệm
- Thêm nhiều ảnh, video một lúc kèm ghi chú, xếp theo tháng
- Xem toàn màn hình, vuốt qua lại, tải xuống, xoá
- Thư viện ở trang Dự án gom story của mọi dự án, mới nhất trước, bấm tên dự án khi xem để mở dự án đó
- Trên APK, ảnh và video tải xuống được lưu vào thư viện, thư mục Duanma, cần Android 10 trở lên
- Ảnh và video được giữ trên máy sau lần xem đầu, đồng thời lưu một bản trong repo dữ liệu
- Tải lên chạy nền, đóng ứng dụng giữa chừng thì lần mở sau tự tải tiếp

**Bản đồ**
- Bản đồ dấu chân 63 tỉnh thành cùng quần đảo Hoàng Sa và Trường Sa. Mỗi dự án hoàn thành ở tỉnh nào thì tỉnh đó sáng lên, đi càng nhiều tỉnh càng rực và cả bản đồ càng sáng
- Tự nhận tỉnh từ tên và mô tả dự án qua hơn 500 địa danh, ví dụ Đà Lạt là Lâm Đồng, Phú Quốc là Kiên Giang. Mục Tỉnh thành trong dự án cho phép thêm hoặc bỏ, một dự án có thể qua nhiều tỉnh
- Tỉnh vừa hoàn thành nhận một thẻ cào, cào ra hình tỉnh cùng ảnh story mới nhất rồi sáng lên trên bản đồ. Mỗi người cào trên máy của mình
- Chụm hai ngón, chạm hai lần hoặc dùng nút để phóng to thu nhỏ, kéo để di chuyển, phóng gần thì hiện ảnh story trên từng tỉnh
- Chạm vào tỉnh để xem dự án đã xong, dự án đang làm, ảnh story, nơi nên ghé, tạo dự án mới ngay tại đó hoặc đánh dấu Đã từng đến
- Danh sách tỉnh theo ba miền và danh hiệu theo số tỉnh đã đi

**Thú cưng**
- Ngôi nhà nhiều phòng cho mèo, hai người cùng chăm: phòng khách có bể cá, nhà ăn, nhà vệ sinh, phòng ngủ, phòng game và sân vườn. Vuốt ngang hoặc chạm biểu tượng để đổi phòng, vòng quanh biểu tượng cho biết chỉ số của phòng đó
- Căn phòng vẽ kiểu 2.5D có khối, bóng và chiều sâu
- Mèo cử động thật: thở, chớp mắt, vẫy tai, đung đưa đuôi, nhìn theo ngón tay, tự đi dạo quanh phòng, đi bộ sang phòng khác. Chạm vào sàn thì mèo chạy tới, chạm đầu, bụng, tay, chân hay đuôi mỗi chỗ một phản ứng, giữ và xoa để vuốt ve
- Hoàn thành một nhiệm vụ trong dự án được 2 xu, xong cả dự án được 20 xu
- Điểm danh mỗi ngày và 4 nhiệm vụ hằng ngày để nhận xu
- Mèo lên cấp theo điểm chăm sóc, mỗi cấp mở thêm động tác, kiểu dáng hoặc phòng mới và tặng 10 xu
- Để mèo đói hẳn 12 giờ mèo sẽ ốm, cần mua thuốc 15 xu. Bản APK gửi thông báo khi mèo đói
- Cửa hàng nội thất với 200 món cho từng phòng: giấy dán tường, sàn, sofa, kệ, bàn ăn, tủ lạnh, bồn tắm, giường, cây cào móng, máy game, tranh, đèn, thảm, rèm, cây cảnh, đồ sân vườn, hàng rào
- Cho mèo ăn, vuốt ve, tắm, chơi cuộn len, cho đi ngủ, đánh thức
- Cho cá ăn, thay nước bể cá
- Cá lớn dần sau mỗi lần cho ăn, nước bẩn thì cá chậm lớn
- Khi cá đủ lớn, mèo nhảy lên bắt cá ăn, bể trống cho tới khi mua cá mới với giá 10 xu
- Bốn mini game trong phòng game để kiếm xu, xu dùng chung cho cả hai người:
  - Mèo bay: chạm để bay qua các cột cào móng, nhặt xu giữa các cột
  - Hứng cá: kéo mèo qua lại hứng cá rơi, né giày cũ, có 3 mạng
  - Đập chuột: chạm chuột trong 40 giây, chuột vàng cho xu, chạm nhầm cún bị trừ 3 giây
  - Lật thẻ: tìm cặp thẻ giống nhau trong 60 giây, xong mỗi bàn được 3 xu và thêm giờ
- Nhạc nền nhẹ khi mở tab Thú cưng và âm thanh cho từng hoạt động, bật tắt bằng nút loa
- Chỉ số tự giảm theo thời gian, người kia mở ứng dụng sẽ thấy cùng trạng thái
- Đặt tên cho mèo và cá
- Chuỗi ngày chăm liên tục, điểm và 12 huy hiệu
- Đồ trang trí cho mèo, bể cá và căn phòng, mở khoá bằng điểm chăm sóc và số việc đã xong
- Chỉnh tốc độ đói, buồn chán, bẩn, hồi năng lượng của mèo và tốc độ đói, nước bẩn, lớn của cá, từ x0,25 đến x10, trong Cài đặt
- Mỗi lần cho mèo ăn tốn 1 gói hạt, cứ 10 tin nhắn giữa hai người được thêm 1 gói, hoặc mua 1 gói với giá 3 xu
- Mèo mắc vệ sinh theo thời gian, vào nhà vệ sinh để mèo ra khay cát, để lâu mèo sẽ bẩn nhanh hơn
- Mèo đứng hai chân, mặc sẵn áo khoác, quần túi hộp, giày cổ cao và tai nghe. Quần áo, mũ, tóc, kính và màu lông mặc được trong mọi động tác
- Bảng Động tác có 28 màn diễn: nhảy cẫng, vỗ tay, cúi chào, xoay vòng, lắc hông, tâng bóng, tập tạ, lộn vòng, trượt ván, moonwalk, đánh đàn, chụp ảnh, võ mèo và nhiều màn khác, lên cấp để mở thêm
- Ăn, tắm, đi vệ sinh, uống thuốc, chơi len, đuổi bướm, bắt đom đóm ban đêm, ngủ và bắt cá đều có chuyển động riêng từng bước
- Cửa hàng trang phục với 581 món: áo, quần váy, giày dép, mũ, kiểu tóc, kính mặt nạ, đồ đeo cổ, đồ cầm tay, màu mắt, màu lông, giá 10 đến 50 xu, chạm để mặc thử trước khi mua, đồ đã mua nằm trong Tủ đồ
- Khi đang ở phòng khách, mèo thỉnh thoảng lén vươn tay bắt trộm cá, bấm vào mèo để ngăn lại
- Bấm nút micro, mèo vểnh tai nghe rồi nhại lại bằng giọng cao

**Khác**
- Tìm tin nhắn có dấu hoặc không dấu, ghim tin quan trọng lên đầu cuộc trò chuyện
- Tên hiển thị của hai người đổi được bất cứ lúc nào trong Cài đặt
- Giao diện sáng, tối
- Khoá ứng dụng bằng mã PIN, mở bằng vân tay hoặc khuôn mặt
- Xem dung lượng kho dữ liệu, video Story lớn được nén trước khi tải lên
- Tự đồng bộ khoảng 2 giây một lần khi đang mở
- Lưu tin nhắn và dự án trên máy, mở lại là hiện ngay, chỉ tải phần mới
- Tin nhắn soạn khi mất mạng được giữ lại và tự gửi khi có mạng
- Trên iPhone đã thêm vào màn hình chính, nhận thông báo cả khi đã đóng ứng dụng, chọn ẩn hoặc hiện nội dung
- Trên Android, nhận thông báo tin nhắn, story và nhiệm vụ mới cả khi đã đóng ứng dụng

## Cài đặt

### 1. Repo mã nguồn

Repo này cần để ở chế độ Public để dùng GitHub Pages miễn phí. Repo không chứa dữ liệu hay token.

1. Vào **Settings → Pages**, mục **Source** chọn **GitHub Actions**.
2. Vào tab **Actions**, chạy lại workflow **Build** nếu lần trước bị lỗi.
3. Sau vài phút:
   - Bản web: `https://<tài-khoản>.github.io/<tên-repo>/`
   - File APK: mục **Releases**, tải `Duanma.apk`
4. Thêm khoá ký theo mục **Khoá ký APK** để Android cập nhật tại chỗ, không cần gỡ bản cũ.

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

## Tìm GIF

Mục GIF dùng GIPHY. Vào developers.giphy.com, tạo một khoá loại **API** miễn phí, rồi dán vào **Cài đặt → GIF trên mạng**. Khoá lưu trong repo dữ liệu nên chỉ cần nhập một lần cho cả hai người. Khoá miễn phí cho khoảng 100 lượt tìm mỗi giờ.

Không có khoá vẫn dùng được GIF tải lên từ máy và GIF đã lưu.

## Thông báo trên Android

Trong **Cài đặt → Thông báo khi đóng ứng dụng** có ba chế độ:

| Chế độ | Cách hoạt động |
|---|---|
| Tắt | Chỉ thấy tin mới khi mở ứng dụng |
| Tiết kiệm pin | Kiểm tra khoảng 15 phút một lần, mặc định |
| Tức thì | Kiểm tra mỗi 30 giây, luôn có một thông báo nhỏ cố định trên thanh trạng thái |

Ở chế độ Tức thì nên chọn thêm **Cho phép chạy nền không giới hạn**. Một số máy Xiaomi, Oppo, Vivo, Samsung còn có mục tự khởi chạy hoặc tiết kiệm pin riêng, cần cho phép Dự án ma trong đó.

Khi máy để yên lâu, Android có thể gom các lần kiểm tra lại, thông báo sẽ đến chậm vài phút. Lần kiểm tra không có gì mới không tốn lượt GitHub API.

## Nhắn tin tức thì

Không bắt buộc. Khi chưa thiết lập, tin nhắn đi qua GitHub như bình thường.

1. Vào Firebase Console, tạo dự án, mở **Realtime Database** và tạo cơ sở dữ liệu.
2. Trong ứng dụng vào **Cài đặt → Nhắn tin tức thì**, dán địa chỉ cơ sở dữ liệu rồi bấm **Kết nối**.
3. Bấm **Chép quy tắc**, dán đè vào mục **Rules** của Firebase rồi bấm **Publish**.

Máy còn lại tự nhận cấu hình. Tin được mã hoá trên máy trước khi gửi, khoá nằm trong repo dữ liệu. Firebase chỉ chuyển tin và giữ bản đã mã hoá khoảng ba ngày, lịch sử đầy đủ vẫn ở GitHub. Nếu Firebase gián đoạn, ứng dụng tự quay về GitHub.

Chế độ **Tức thì** trên Android cũng dùng kết nối này để biết có tin mới khi ứng dụng đã đóng.

## Thông báo trên iPhone

Cần iOS 16.4 trở lên và đã thêm ứng dụng vào màn hình chính. Mở ứng dụng từ biểu tượng đó, vào **Cài đặt**, bật **Thông báo khi đóng ứng dụng**.

Ứng dụng Android mã hoá nội dung rồi gửi thẳng tới dịch vụ thông báo của Apple, không qua máy chủ trung gian. Trên Android có nút gửi thử trong **Cài đặt**. Tin nhắn gửi từ trình duyệt chưa báo được cho iPhone đã đóng ứng dụng, vì trình duyệt không được phép gọi dịch vụ này.

## Khoá ký APK

Android chỉ cho cài đè khi bản mới được ký cùng khoá với bản cũ. Chưa có khoá cố định thì mỗi bản build dùng một khoá tạm, khi cập nhật phải gỡ bản cũ. Dữ liệu vẫn nằm trên GitHub nên không bị mất.

Tạo khoá:

```bash
P=$(openssl rand -hex 16); keytool -genkeypair -keystore duanma.p12 -storetype PKCS12 -storepass $P -alias duanma -keyalg EC -groupname secp256r1 -validity 20000 -dname "CN=Duanma" && echo "$P:$(base64 -w0 duanma.p12)" > khoa.txt
```

Vào **Settings → Secrets and variables → Actions → New repository secret** của repo mã nguồn, đặt tên `ANDROID_KEY`, dán toàn bộ nội dung `khoa.txt` rồi lưu. Các bản build sau đó dùng chung khoá này, ứng dụng Android tự báo có bản mới và cập nhật tại chỗ.

Giữ `khoa.txt` ở nơi an toàn, không đưa vào repo. Mất khoá thì phải gỡ ứng dụng cài lại một lần.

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
avatars/u1-<id>.jpg      ảnh đại diện
stickers/<id>.png         sticker riêng
stickers.json             danh sách sticker riêng
audio/2026/12/<id>.m4a    tin nhắn thoại
gifs/<id>.gif             GIF tải lên từ máy
gifs.json                 GIF đã lưu
prefs.json                cài đặt dùng chung, ví dụ khoá GIPHY
pet.json                  trạng thái thú cưng
projects.json             dự án và nhiệm vụ
stories/<dự án>.json      danh sách story của dự án
stories/<dự án>/<id>.mp4  ảnh, video gốc và ảnh thu nhỏ
members.json              tên hiển thị và ảnh đại diện đang dùng
mood.json                 trạng thái hiện trên widget
push.json                 máy đã bật thông báo và khoá gửi
map.json                  tỉnh được đánh dấu đã từng đến
live.json                 địa chỉ Firebase, mã phòng và khoá mã hoá
state/u1.json             mốc đã xem của từng người
```

## Lưu ý

- Tin nhắn thoại ghi trên Android và máy tính phát được trên iPhone đời mới. iPhone cũ hơn iOS 17 có thể không phát được bản ghi từ Android.
- GitHub giới hạn 5.000 lượt gọi API mỗi giờ cho một token, đủ cho hai người dùng liên tục.
- Ảnh được nén còn khoảng 200 đến 400 KB mỗi ảnh. Ảnh story giữ cỡ lớn hơn, khoảng 0,5 đến 1 MB.
- Video story tối đa 40 MB mỗi tệp. Nên quay ở chất lượng 1080p trở xuống.
- Video quay bằng iPhone ở định dạng HEVC có thể không phát được trên một số máy Android. Trên iPhone vào **Cài đặt → Camera → Định dạng**, chọn **Tương thích nhất** để quay video MP4 dùng được trên mọi máy.
- Repo GitHub nên giữ dưới 1 GB đến 5 GB. Story xoá trong ứng dụng vẫn còn trong lịch sử của repo dữ liệu.
- Ranh giới tỉnh thành lấy từ gói [@svg-maps/vietnam](https://www.npmjs.com/package/@svg-maps/vietnam), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), đã rút gọn nét vẽ.
