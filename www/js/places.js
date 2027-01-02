const L = (id, n, r, spots, more = '') => ({ id, n, r, spots: spots.split(', '), more: more ? more.split(', ') : [] });
export const REGIONS = { b: 'Miền Bắc', t: 'Miền Trung', n: 'Miền Nam' };
export const PROVINCES = [
  L('hagiang', 'Hà Giang', 'b', 'Đồng Văn, Mã Pí Lèng, Lũng Cú, Hoàng Su Phì', 'Mã Pì Lèng, Mèo Vạc, Quản Bạ, Yên Minh, Nho Quế'),
  L('caobang', 'Cao Bằng', 'b', 'Thác Bản Giốc, Động Ngườm Ngao, Pác Bó', 'Bản Giốc, Ngườm Ngao, Trùng Khánh'),
  L('backan', 'Bắc Kạn', 'b', 'Hồ Ba Bể, Động Puông', 'Ba Bể, Bắc Cạn'),
  L('tuyenquang', 'Tuyên Quang', 'b', 'Na Hang, Tân Trào, Lâm Bình'),
  L('laocai', 'Lào Cai', 'b', 'Sa Pa, Fansipan, Bắc Hà, Y Tý', 'Sapa, Phan Xi Păng, Bát Xát, Tả Van, Cát Cát'),
  L('dienbien', 'Điện Biên', 'b', 'Đồi A1, Mường Phăng, A Pa Chải', 'Điện Biên Phủ, Mường Nhé'),
  L('laichau', 'Lai Châu', 'b', 'Sìn Hồ, Pu Ta Leng, Sin Suối Hồ', 'Putaleng, Mường Tè, Tam Đường'),
  L('sonla', 'Sơn La', 'b', 'Mộc Châu, Tà Xùa, Bắc Yên', 'Mai Sơn, Quỳnh Nhai'),
  L('yenbai', 'Yên Bái', 'b', 'Mù Cang Chải, Hồ Thác Bà, Suối Giàng', 'Nghĩa Lộ, Trạm Tấu, Tà Chì Nhù, Văn Chấn'),
  L('hoabinh', 'Hòa Bình', 'b', 'Mai Châu, Đèo Thung Khe, Kim Bôi', 'Thung Khe, Thung Nai, Đà Bắc'),
  L('thainguyen', 'Thái Nguyên', 'b', 'Hồ Núi Cốc, Đồi chè Tân Cương, Định Hóa', 'Núi Cốc'),
  L('langson', 'Lạng Sơn', 'b', 'Mẫu Sơn, Thung lũng Bắc Sơn, Hữu Lũng', 'Đồng Đăng'),
  L('quangninh', 'Quảng Ninh', 'b', 'Vịnh Hạ Long, Cô Tô, Yên Tử, Bình Liêu', 'Hạ Long, Bái Tử Long, Móng Cái, Quan Lạn, Vân Đồn, Cẩm Phả, Tuần Châu, Uông Bí'),
  L('bacgiang', 'Bắc Giang', 'b', 'Tây Yên Tử, Chùa Vĩnh Nghiêm, Suối Mỡ', 'Lục Ngạn'),
  L('phutho', 'Phú Thọ', 'b', 'Đền Hùng, Đồi chè Long Cốc, Vườn quốc gia Xuân Sơn', 'Long Cốc, Việt Trì'),
  L('vinhphuc', 'Vĩnh Phúc', 'b', 'Tam Đảo, Hồ Đại Lải, Tây Thiên', 'Đại Lải, Vĩnh Yên'),
  L('bacninh', 'Bắc Ninh', 'b', 'Đền Đô, Chùa Phật Tích, Làng tranh Đông Hồ', 'Chùa Dâu'),
  L('hanoi', 'Hà Nội', 'b', 'Hồ Gươm, Hồ Tây, Ba Vì, Làng cổ Đường Lâm', 'Hà Nội phố, Phố cổ Hà Nội, Hoàn Kiếm, Văn Miếu, Sơn Tây, Đường Lâm, Chùa Hương, Bát Tràng, Sóc Sơn, Hà Đông, Mỹ Đình, Lăng Bác'),
  L('haiduong', 'Hải Dương', 'b', 'Côn Sơn, Kiếp Bạc, Đảo Cò', 'Chí Linh'),
  L('haiphong', 'Hải Phòng', 'b', 'Cát Bà, Vịnh Lan Hạ, Đồ Sơn', 'Lan Hạ, Bạch Long Vĩ'),
  L('hungyen', 'Hưng Yên', 'b', 'Phố Hiến, Chùa Nôm', 'Ecopark'),
  L('thaibinh', 'Thái Bình', 'b', 'Chùa Keo, Biển vô cực Quang Lang, Cồn Vành', 'Quang Lang'),
  L('hanam', 'Hà Nam', 'b', 'Tam Chúc, Chùa Địa Tạng Phi Lai', 'Phủ Lý, Địa Tạng Phi Lai'),
  L('namdinh', 'Nam Định', 'b', 'Nhà thờ đổ Hải Lý, Phủ Dầy, Quất Lâm', 'Thịnh Long, Phủ Giầy'),
  L('ninhbinh', 'Ninh Bình', 'b', 'Tràng An, Tam Cốc, Hang Múa, Cúc Phương', 'Bái Đính, Hoa Lư, Phát Diệm, Vân Long'),
  L('thanhhoa', 'Thanh Hóa', 't', 'Pù Luông, Sầm Sơn, Thành nhà Hồ', 'Hải Tiến, Lam Kinh, Cẩm Lương, Bến En'),
  L('nghean', 'Nghệ An', 't', 'Cửa Lò, Làng Sen, Đồi chè Thanh Chương', 'Thành phố Vinh, TP Vinh, Nam Đàn, Pù Mát, Mường Lống, Diễn Châu, Bãi Lữ'),
  L('hatinh', 'Hà Tĩnh', 't', 'Thiên Cầm, Ngã ba Đồng Lộc, Chùa Hương Tích', 'Đồng Lộc, Kỳ Anh, Kẻ Gỗ'),
  L('quangbinh', 'Quảng Bình', 't', 'Phong Nha, Sơn Đoòng, Động Thiên Đường, Nhật Lệ', 'Kẻ Bàng, Đồng Hới, Hang Én, Suối Moọc, Tú Làn, Quang Phú'),
  L('quangtri', 'Quảng Trị', 't', 'Thành cổ Quảng Trị, Địa đạo Vịnh Mốc, Cửa Tùng, Cồn Cỏ', 'Vịnh Mốc, Hiền Lương, Khe Sanh, Đông Hà, La Vang, Cửa Việt'),
  L('hue', 'Thừa Thiên Huế', 't', 'Đại Nội, Lăng Cô, Phá Tam Giang, Bạch Mã', 'Huế, Thừa Thiên, Tam Giang, Thiên Mụ, A Lưới, Đồi Vọng Cảnh'),
  L('danang', 'Đà Nẵng', 't', 'Bà Nà, Ngũ Hành Sơn, Sơn Trà, Biển Mỹ Khê', 'Mỹ Khê, Hoàng Sa, Cầu Rồng'),
  L('quangnam', 'Quảng Nam', 't', 'Hội An, Thánh địa Mỹ Sơn, Cù Lao Chàm', 'Mỹ Sơn, Tam Kỳ, An Bàng, Rừng dừa Bảy Mẫu'),
  L('quangngai', 'Quảng Ngãi', 't', 'Lý Sơn, Sa Huỳnh, Gành Yến', 'Dung Quất, Ba Làng An'),
  L('binhdinh', 'Bình Định', 't', 'Quy Nhơn, Kỳ Co, Eo Gió, Cù Lao Xanh', 'Qui Nhơn, Ghềnh Ráng, Hòn Khô, Nhơn Hải, Nhơn Lý'),
  L('phuyen', 'Phú Yên', 't', 'Gành Đá Đĩa, Mũi Điện, Bãi Xép', 'Ghềnh Đá Đĩa, Tuy Hòa, Vũng Rô, Hòn Yến, Ô Loan, Nhất Tự Sơn'),
  L('khanhhoa', 'Khánh Hòa', 't', 'Nha Trang, Bình Ba, Dốc Lết, Điệp Sơn', 'Cam Ranh, Bình Hưng, Vân Phong, Hòn Mun, Ponagar, Trường Sa, Ninh Hòa'),
  L('ninhthuan', 'Ninh Thuận', 't', 'Vĩnh Hy, Hang Rái, Đồi cát Nam Cương, Ninh Chữ', 'Phan Rang, Núi Chúa, Bình Tiên, Mũi Dinh, Cà Ná'),
  L('binhthuan', 'Bình Thuận', 't', 'Mũi Né, Bàu Trắng, Đảo Phú Quý, Cổ Thạch', 'Phan Thiết, Hòn Rơm, La Gi, Kê Gà, Tà Cú, Cù Lao Câu'),
  L('kontum', 'Kon Tum', 't', 'Măng Đen, Nhà thờ gỗ, Thác Pa Sỹ', 'Kontum, Pa Sỹ, Kon Plông, Ngã ba Đông Dương'),
  L('gialai', 'Gia Lai', 't', 'Biển Hồ Pleiku, Chư Đăng Ya, Chùa Minh Thành', 'Pleiku, Plei Ku, Kbang'),
  L('daklak', 'Đắk Lắk', 't', 'Buôn Ma Thuột, Buôn Đôn, Hồ Lắk, Thác Dray Nur', 'Đắc Lắc, Đăk Lăk, Daklak, Buôn Mê Thuột, Dray Nur, Yok Đôn'),
  L('daknong', 'Đắk Nông', 't', 'Hồ Tà Đùng, Thác Dray Sáp, Nâm Nung', 'Đắc Nông, Đăk Nông, Tà Đùng, Dray Sáp, Gia Nghĩa'),
  L('lamdong', 'Lâm Đồng', 't', 'Đà Lạt, Langbiang, Thác Pongour, Bảo Lộc', 'Dalat, Lang Biang, Pongour, Datanla, Cầu Đất, Tuyền Lâm, Di Linh, Đức Trọng, Đơn Dương, Lạc Dương, Linh Quy Pháp Ấn'),
  L('binhphuoc', 'Bình Phước', 'n', 'Bù Gia Mập, Núi Bà Rá, Sóc Bom Bo', 'Bà Rá, Đồng Xoài, Bù Đăng, Lộc Ninh, Trảng cỏ Bù Lạch'),
  L('tayninh', 'Tây Ninh', 'n', 'Núi Bà Đen, Tòa Thánh, Hồ Dầu Tiếng', 'Bà Đen, Dầu Tiếng, Ma Thiên Lãnh, Trảng Bàng, Mộc Bài'),
  L('binhduong', 'Bình Dương', 'n', 'Khu du lịch Đại Nam, Làng tre Phú An', 'Thủ Dầu Một, Dĩ An'),
  L('dongnai', 'Đồng Nai', 'n', 'Nam Cát Tiên, Núi Chứa Chan, Hồ Trị An', 'Vườn quốc gia Cát Tiên, Chứa Chan, Trị An, Biên Hòa, Long Khánh, Bửu Long, Giang Điền, Đá Ba Chồng'),
  L('vungtau', 'Bà Rịa Vũng Tàu', 'n', 'Vũng Tàu, Côn Đảo, Hồ Tràm, Long Hải', 'Bà Rịa, Hồ Cốc, Bình Châu, Xuyên Mộc'),
  L('hcm', 'TP Hồ Chí Minh', 'n', 'Chợ Bến Thành, Cần Giờ, Địa đạo Củ Chi, Nhà thờ Đức Bà', 'Hồ Chí Minh, Sài Gòn, TPHCM, TP HCM, HCM, Saigon, Bến Thành, Củ Chi, Landmark 81, Suối Tiên, Đầm Sen, Thủ Đức, Phú Mỹ Hưng, Bùi Viện, Chợ Lớn'),
  L('longan', 'Long An', 'n', 'Làng nổi Tân Lập, Cánh đồng bất tận', 'Tân Lập'),
  L('tiengiang', 'Tiền Giang', 'n', 'Cù lao Thới Sơn, Chợ nổi Cái Bè, Chùa Vĩnh Tràng', 'Mỹ Tho, Thới Sơn, Cái Bè, Gò Công'),
  L('bentre', 'Bến Tre', 'n', 'Cồn Phụng, Cồn Quy, Chợ Lách', 'Ba Tri'),
  L('travinh', 'Trà Vinh', 'n', 'Ao Bà Om, Biển Ba Động, Cồn Chim', 'Ba Động'),
  L('vinhlong', 'Vĩnh Long', 'n', 'Cù lao An Bình, Lò gạch Mang Thít', 'Mang Thít'),
  L('dongthap', 'Đồng Tháp', 'n', 'Sa Đéc, Tràm Chim, Gáo Giồng', 'Cao Lãnh, Xẻo Quýt, Hồng Ngự'),
  L('angiang', 'An Giang', 'n', 'Châu Đốc, Rừng tràm Trà Sư, Núi Cấm', 'Trà Sư, Núi Sam, Long Xuyên, Tri Tôn, Tịnh Biên, Tà Pạ, Búng Bình Thiên'),
  L('kiengiang', 'Kiên Giang', 'n', 'Phú Quốc, Nam Du, Hà Tiên, Hòn Sơn', 'Rạch Giá, Bà Lụa, U Minh Thượng, Hòn Thơm, Thổ Chu, Đảo Hải Tặc'),
  L('cantho', 'Cần Thơ', 'n', 'Chợ nổi Cái Răng, Bến Ninh Kiều, Nhà cổ Bình Thủy', 'Cái Răng, Ninh Kiều, Ô Môn'),
  L('haugiang', 'Hậu Giang', 'n', 'Lung Ngọc Hoàng, Chợ nổi Ngã Bảy', 'Vị Thanh, Ngã Bảy'),
  L('soctrang', 'Sóc Trăng', 'n', 'Chùa Dơi, Chùa Som Rong, Chợ nổi Ngã Năm', 'Som Rong, Ngã Năm, Vĩnh Châu'),
  L('baclieu', 'Bạc Liêu', 'n', 'Nhà công tử Bạc Liêu, Cánh đồng quạt gió, Nhà thờ Tắc Sậy', 'Tắc Sậy, Xiêm Cán'),
  L('camau', 'Cà Mau', 'n', 'Mũi Cà Mau, U Minh Hạ, Hòn Đá Bạc', 'Đất Mũi, Năm Căn, Hòn Khoai'),
];
export const provOf = (id) => PROVINCES.find((p) => p.id === id);
export const RANKS = [[0, 'Sẵn sàng lên đường'], [1, 'Bước chân đầu tiên'], [3, 'Kẻ mê xê dịch'], [6, 'Người ham đi'], [10, 'Phượt thủ'], [18, 'Thổ địa'], [30, 'Nhà thám hiểm'], [45, 'Người vẽ bản đồ'], [63, 'Trọn vẹn Việt Nam']];

const bare = (s) => [...s].map((c) => { const b = c.normalize('NFD')[0]; return b === 'đ' ? 'd' : /[a-z0-9]/.test(b) ? b : ' '; }).join('');
const marks = (s) => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((w) => { const d = w.normalize('NFD'); return d.replace(/\p{M}/gu, '') + [...d.replace(/\P{M}/gu, '')].sort().join(''); }).join(' ');
const NAMES = PROVINCES.flatMap((p) => [p.n, ...p.spots, ...p.more].map((x) => { const t = x.toLowerCase().normalize('NFC'); return { id: p.id, key: bare(t), full: marks(t), plain: marks(t) === bare(t).trim() }; }))
  .filter((x) => !['nha tho go', 'toa thanh', 'dai noi'].includes(x.key) || x.key === 'dai noi').sort((a, b) => b.key.length - a.key.length);
const DISH = /(?:^|\s)(?:từ|phở|bún|bún bò|bún chả|chả cá|chả|nem|nem chua|cơm|cơm tấm|cơm gà|cơm hến|bánh|bánh mì|bánh tráng|bánh canh|bánh bèo|mì|hủ tiếu|bia|trà|chè|cà phê|cafe|kẹo|mực|gỏi|lẩu|món|quán|nhà hàng|tiệm|phố|đường|tu|pho|bun|bun bo|com|com tam|banh|banh mi|mi|hu tieu|ca phe|quan|nha hang|duong)\s+$/u;

const memo = new Map();
export function findProvs(text) {
  const raw = String(text || '').toLowerCase().normalize('NFC').slice(0, 600);
  if (memo.has(raw)) return memo.get(raw);
  let flat = ` ${bare(raw)} `;
  const src = ` ${raw} `, hits = [];
  for (const x of NAMES) {
    for (let at = flat.indexOf(` ${x.key} `); at >= 0; at = flat.indexOf(` ${x.key} `, at + 1)) {
      const a = at + 1, b = a + x.key.length, seg = src.slice(a, b), said = marks(seg);
      if (said !== x.full && said !== x.key) continue;
      flat = flat.slice(0, a) + '#'.repeat(x.key.length) + flat.slice(b);
      const lead = src.slice(Math.max(0, a - 16), a).replace(/(?:thành phố|thanh pho|tp\.?|tỉnh|tinh)\s+$/u, '@');
      if (!DISH.test(lead)) hits.push([a, x.id]);
    }
  }
  const out = [...new Set(hits.sort((a, b) => a[0] - b[0]).map((h) => h[1]))];
  if (memo.size > 800) memo.clear();
  memo.set(raw, out);
  return out;
}
export const provsOf = (p) => { if (Array.isArray(p.prov)) return p.prov; const a = findProvs(p.name); return a.length ? a : findProvs(p.desc); };
