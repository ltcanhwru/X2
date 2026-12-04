/* Ban chay thu: du lieu luu trong trinh duyet (localStorage), khong can Google.
   Mat khau BQT: demo — Ma tra cuu moi can: 000000 */
var X2Demo = (function () {
  var KHOA = 'x2_demo_db_v1';

  function MemStore(db, luu) {
    function bang(b) { return db[b] || (db[b] = []); }
    function tim(b, key, val) {
      var a = bang(b);
      for (var i = 0; i < a.length; i++) if (String(a[i][key]) === String(val)) return i;
      return -1;
    }
    return {
      all: function (b) { return bang(b).map(function (o) { return Object.assign({}, o); }); },
      insert: function (b, o) { bang(b).push(Object.assign({}, o)); luu(); },
      insertMany: function (b, arr) { arr.forEach(function (o) { bang(b).push(Object.assign({}, o)); }); luu(); },
      update: function (b, key, val, o) { var i = tim(b, key, val); if (i < 0) throw new Error('Không tìm thấy ' + val); bang(b)[i] = Object.assign({}, o); luu(); },
      remove: function (b, key, val) { var i = tim(b, key, val); if (i >= 0) bang(b).splice(i, 1); luu(); }
    };
  }

  function nowStr() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function hashDemo(s) {                     // KHONG an toan — chi dung cho ban chay thu
    var h1 = 0x811c9dc5, h2 = 0x1505;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = ((h2 << 5) + h2 + c) >>> 0; }
    return h1.toString(36) + h2.toString(36);
  }
  function b64enc(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_'); }
  function b64dec(s) { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); }
  function taoMa(n) {
    var chu = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < n; i++) s += chu.charAt(Math.floor(Math.random() * chu.length));
    return s;
  }

  function moi(opts) {
    opts = opts || {};
    var db, luu;
    if (opts.boNho) { db = {}; luu = function () {}; }
    else {
      try { db = JSON.parse(localStorage.getItem(KHOA) || 'null'); } catch (e) { db = null; }
      luu = function () { try { localStorage.setItem(KHOA, JSON.stringify(db)); } catch (e) { /* day bo nho */ } };
    }
    var gioGia = null, hoanLuu = false, luuGoc = luu;
    luu = function () { if (!hoanLuu) luuGoc(); };
    var store, env = {
      nowStr: function () { return gioGia || (opts.nowStr || nowStr)(); }, hmac: function (s) { return hashDemo('demo-secret|' + s); },
      b64enc: b64enc, b64dec: b64dec, matKhauBQT: 'demo', taoMa: taoMa,
      lock: function (fn) { return fn(); }, gioiHan: function () { return true; },
      luuAnh: function (dataUrl) { return dataUrl; }
    };
    if (!db || !db.CanHo) {
      db = {}; store = MemStore(db, luu);
      var bd = X2.duLieuBanDau(X2_DU_LIEU);
      store.insertMany('CanHo', bd.CanHo); store.insertMany('ThuChi', bd.ThuChi); store.insertMany('CauHinh', bd.CauHinh);
      store.insertMany('MaTraCuu', bd.CanHo.map(function (c) { return { ma: c.ma, maTraCuu: '000000', ngayTao: '' }; }));
      store.insert('ThongBao', { id: 'TB-DEMO', ngay: env.nowStr().slice(0, 10), tieuDe: 'Đây là bản chạy thử',
        noiDung: 'Dữ liệu chỉ lưu trong trình duyệt của máy này.\nĐăng nhập căn hộ: mã căn bất kỳ (ví dụ CT2-1806), mã tra cứu 000000.\nĐăng nhập BQT: mật khẩu demo.',
        doiTuong: 'Tất cả', ghim: 'Có', nguoi: 'Hệ thống' });
    } else store = MemStore(db, luu);
    var api = X2.createApi(store, env);

    /* ---- Du lieu mau: 3 thang hoat dong gia lap (chi cho ban chay thu) ---- */
    function napMau() {
      var seed = 20261204;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      function g(a, p, tk) { var r = api.handle({ action: a, params: p || {}, token: tk }); if (!r.ok) throw new Error(a + ': ' + r.error); return r.data; }
      function p2(n) { return (n < 10 ? '0' : '') + n; }
      var thatNay = (opts.nowStr || nowStr)(), homNay = thatNay.slice(0, 10);
      function ngayTruoc(n) { return X2.addDays(homNay, -n); }
      function kyCong(k, d) { var y = +k.slice(0, 4), m = +k.slice(5, 7) + d; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + p2(m); }
      gioGia = '2099-01-01 00:00';
      var tb = g('dangNhap.bqt', { ten: 'Dữ liệu mẫu', matKhau: 'demo' }).token;
      // 1. so xe, cau hinh
      store.all('CanHo').forEach(function (c) {
        if (c.loai !== 'Căn hộ' || c.tinhPhi !== 'Có') return;
        var r = rnd(), xm = r < 0.15 ? 0 : r < 0.5 ? 1 : r < 0.9 ? 2 : 3;
        c.xeMay = xm; c.oto = rnd() < 0.25 ? 1 : 0; c.xeDap = rnd() < 0.1 ? 1 : 0;
        store.update('CanHo', 'ma', c.ma, c);
      });
      [['taiKhoanNhanTien', '0000 1111 2222 – Ngân hàng (giả lập) – Ban quản trị X2 Đại Kim'], ['hotline', '0900 000 000 (giả lập)']]
        .forEach(function (x) { g('bqt.luu', { bang: 'CauHinh', dong: { khoa: x[0], giaTri: x[1] } }, tb); });
      // 2. ba ky phi, ty le thu giam dan
      var kyNay = homNay.slice(0, 7), ds = [[kyCong(kyNay, -2), 0.96], [kyCong(kyNay, -1), 0.88], [kyNay, 0.55]];
      ds.forEach(function (x) {
        var ky = x[0];
        gioGia = ky + '-01 08:00';
        g('bqt.lapKyPhi', { ky: ky }, tb);
        gioGia = [ky + '-28', homNay].sort()[0] + ' 20:00';   // ghi thu vao cuoi ky (khong vuot hom nay)
        store.all('HoaDon').filter(function (h) { return h.ky === ky; }).forEach(function (h) {
          if (rnd() > x[1]) { if (rnd() < 0.3) g('bqt.ghiThu', { ma: h.ma, ky: ky, soTien: Math.round(h.tong / 2 / 1000) * 1000, ngay: [ky + '-' + p2(2 + Math.floor(rnd() * 10)), homNay].sort()[0], hinhThuc: 'Tiền mặt' }, tb); return; }
          var ngay = ky + '-' + p2(2 + Math.floor(rnd() * 13));
          if (ngay > homNay) ngay = homNay;
          g('bqt.ghiThu', { ma: h.ma, ky: ky, soTien: h.tong, ngay: ngay, hinhThuc: rnd() < 0.8 ? 'Chuyển khoản' : 'Tiền mặt', ghiChu: 'Giả lập' }, tb);
        });
      });
      // 3. phan anh
      var PA = [
        [58, 'CT2-1806', 'Hành lang – sảnh tầng', 'PCCC – báo cháy', 'Khẩn cấp', 'Chuông báo cháy tầng 18 kêu lúc 2h sáng, không có cháy. Lần thứ 3 trong tháng.', 'HT', 2, 'Kiểm tra đầu báo khói hành lang tầng 18, thay 1 đầu báo bị ẩm.'],
        [52, 'CT1-1205', 'Thang máy', 'Thang máy', 'Cao', 'Thang máy số 1 dừng không bằng tầng ở tầng 12, chênh khoảng 5 cm.', 'HT', 2, 'Hiệu chỉnh cảm biến bằng tầng thang số 1.'],
        [47, 'CT3-2201', 'Căn hộ (phần riêng)', 'Thấm dột', 'Cao', 'Trần nhà vệ sinh thấm nước từ căn tầng trên, bong sơn.', 'HT', 9, 'Phối hợp căn 2301 xử lý chống thấm sàn vệ sinh; CĐT bảo hành.'],
        [40, 'CT2-905', 'Tầng hầm – bãi xe', 'Nước – thoát nước', 'Cao', 'Hầm B1 đọng nước gần cột C5 sau mưa, xe máy đi trơn trượt.', 'HT', 6, 'Thông rãnh thu nước, vệ sinh hố ga hầm B1.'],
        [33, 'CT1-703', 'Hành lang – sảnh tầng', 'Điện – chiếu sáng', 'Thường', 'Đèn hành lang tầng 7 cháy 3 bóng.', 'HT', 3, 'Thay 3 bóng LED.'],
        [28, 'CT3-1508', 'Ngoài nhà – sân, đường', 'Vệ sinh – rác', 'Thường', 'Điểm tập kết rác cạnh CT3 bốc mùi, thu gom muộn.', 'HT', 4, 'Đổi giờ thu gom sang 6h và 18h.'],
        [24, 'CT2-2110', 'Thang máy', 'Thang máy', 'Khẩn cấp', 'Thang máy số 3 kẹt người khoảng 15 phút, chuông cứu hộ không ai nghe.', 'MO', 0, 'Đã cứu hộ, chờ đơn vị bảo trì thang kiểm tra bộ cứu hộ.'],
        [20, 'CT1-1910', 'Mái – sân thượng', 'Thấm dột', 'Cao', 'Nước mưa tràn từ sân thượng xuống hộp kỹ thuật tầng 27.', 'DXL', 0, 'Đã thông thoát nước mái, đề nghị cư dân xác nhận sau trận mưa tới.'],
        [16, 'CT3-402', 'Tầng hầm – bãi xe', 'Gửi xe', 'Thường', 'Thẻ xe tháng không quét được ở barie lối vào B1.', 'DXL', 0, 'Đã cấp lại thẻ.'],
        [12, 'CT2-1304', 'Sảnh – khu chung tầng 1', 'An ninh – trật tự', 'Thường', 'Người lạ phát tờ rơi lên tận các tầng, bảo vệ sảnh không kiểm soát.', 'DANG', 0, ''],
        [9, 'CT1-2304', 'Thang máy', 'Thang máy', 'Cao', 'Thang số 2 rung mạnh khi chạy qua tầng 15–18.', 'DANG', 0, ''],
        [6, 'CT3-1001', 'Hành lang – sảnh tầng', 'PCCC – báo cháy', 'Cao', 'Bình chữa cháy tầng 10 hết hạn kiểm định từ tháng 8.', 'TN', 0, ''],
        [4, 'CT2-1806', 'Tầng hầm – bãi xe', 'Nước – thoát nước', 'Thường', 'Bơm nước thải hầm B2 chạy liên tục, tiếng ồn lớn ban đêm.', 'MOI', 0, ''],
        [2, 'CT1-508', 'Phí – hóa đơn', 'Phí – hóa đơn', 'Thường', 'Hóa đơn tính 2 ô tô nhưng căn hộ chỉ gửi 1 ô tô.', 'MOI', 0, ''],
        [1, 'CT3-2506', 'Hành lang – sảnh tầng', 'Điện – chiếu sáng', 'Thường', 'Đèn thoát hiểm cầu thang bộ tầng 25 không sáng.', 'MOI', 0, '']
      ];
      PA.forEach(function (x) {
        var ma = x[1]; if (!store.all('CanHo').some(function (c) { return c.ma === ma; })) return;
        var khuVuc = X2.KHU_VUC.indexOf(x[2]) >= 0 ? x[2] : 'Khác';
        gioGia = '2099-01-01 00:00';
        var tc = g('dangNhap.canHo', { ma: ma, maTraCuu: '000000' }).token;
        gioGia = ngayTruoc(x[0]) + ' ' + p2(7 + Math.floor(rnd() * 13)) + ':' + p2(Math.floor(rnd() * 60));
        var id = g('cudan.guiPhanAnh', { khuVuc: khuVuc, loai: x[3], mucDo: x[4], moTa: x[5] }, tc).id;
        var r = store.all('PhanAnh').filter(function (y) { return y.id === id; })[0];
        if (x[6] === 'MOI') return;
        gioGia = X2.addDays(r.ngayGui, 1) + ' 09:00';
        r.trangThai = 'Đã tiếp nhận'; r.nguoiXuLy = x[3] === 'Thang máy' ? 'Đơn vị bảo trì thang máy' : 'Tổ kỹ thuật BQL';
        g('bqt.luu', { bang: 'PhanAnh', dong: r }, tb);
        if (x[6] === 'TN') return;
        r = store.all('PhanAnh').filter(function (y) { return y.id === id; })[0];
        r.trangThai = 'Đang xử lý'; gioGia = X2.addDays(r.ngayGui, 1) + ' 14:00';
        g('bqt.luu', { bang: 'PhanAnh', dong: r }, tb);
        if (x[6] === 'DANG') return;
        r = store.all('PhanAnh').filter(function (y) { return y.id === id; })[0];
        r.trangThai = 'Đã xử lý – chờ xác nhận'; r.ketQua = x[8];
        gioGia = X2.addDays(r.ngayGui, Math.max(x[7] - 1, 1)) + ' 16:00';
        if (gioGia.slice(0, 10) > homNay) gioGia = homNay + ' 08:00';
        g('bqt.luu', { bang: 'PhanAnh', dong: r }, tb);
        if (x[6] === 'DXL') return;
        gioGia = '2099-01-01 00:00';
        tc = g('dangNhap.canHo', { ma: ma, maTraCuu: '000000' }).token;
        if (x[6] === 'MO') { gioGia = X2.addDays(r.ngayGui, 3) + ' 10:00'; g('cudan.xacNhan', { id: id, haiLong: false, ghiChu: 'Chuông cứu hộ trong cabin vẫn không kết nối được phòng bảo vệ.' }, tc); return; }
        gioGia = X2.addDays(r.ngayGui, x[7]) + ' 19:00';
        g('cudan.xacNhan', { id: id, haiLong: true, ghiChu: '' }, tc);
      });
      // 4. thu chi, ke hoach bao tri, thong bao
      gioGia = homNay + ' 08:00';
      var CHI = [['Vệ sinh', 'Hợp đồng vệ sinh khu chung', 98000000], ['Bảo vệ', 'Hợp đồng bảo vệ 24/7', 165000000],
        ['Điện khu chung', 'Tiền điện chiếu sáng, thang máy, bơm', 182000000], ['Nước khu chung', 'Tiền nước khu chung', 9500000],
        ['Thù lao BQT', 'Thù lao Ban quản trị (theo nghị quyết Hội nghị: 30,5 triệu/tháng)', 30500000], ['Bảo trì thang máy', 'Bảo dưỡng định kỳ 12 thang máy', 36000000]];
      [kyCong(kyNay, -2), kyCong(kyNay, -1)].forEach(function (ky) {
        CHI.forEach(function (c) {
          g('bqt.luu', { bang: 'ThuChi', dong: { ngay: [kyCong(ky, 1) + '-0' + (1 + Math.floor(rnd() * 5)), homNay].sort()[0], loai: 'Chi', quy: 'Phí dịch vụ', khoi: 'Chung', hangMuc: c[0],
            noiDung: c[1] + ' tháng ' + ky.slice(5) + '/' + ky.slice(0, 4) + ' (giả lập)', soTien: Math.round(c[2] * (0.92 + rnd() * 0.16) / 1000) * 1000, chungTu: 'Hóa đơn (giả lập)', canCu: 'Hợp đồng QLVH' } }, tb);
        });
      });
      g('bqt.luu', { bang: 'ThuChi', dong: { ngay: ngayTruoc(15), loai: 'Chi', quy: 'Quỹ bảo trì', khoi: 'CT2', hangMuc: 'Hệ thống báo cháy',
        noiDung: 'Thay 24 đầu báo khói hành lang tầng 15–20 (giả lập)', soTien: 38400000, chungTu: 'Biên bản nghiệm thu (giả lập)', canCu: 'Kế hoạch bảo trì năm được Hội nghị thông qua' } }, tb);
      g('bqt.luu', { bang: 'ThuChi', dong: { ngay: ngayTruoc(5), loai: 'Thu', quy: 'Khác', khoi: 'Chung', hangMuc: 'Quảng cáo thang máy',
        noiDung: 'Tiền cho thuê màn hình quảng cáo thang máy quý IV (giả lập)', soTien: 27000000, chungTu: 'HĐ quảng cáo (giả lập)', canCu: 'Nghị quyết BQT' } }, tb);
      [[2027, 'Chung', 'Kiểm định, sửa chữa hệ thống PCCC toàn tòa', 1250000000, 'Dự kiến'], [2027, 'CT2', 'Chống thấm mái và sân thượng', 850000000, 'Dự kiến'],
        [2027, 'CT1', 'Thay cáp tải thang máy số 1, 2', 640000000, 'Dự kiến'], [new Date().getFullYear(), 'CT2', 'Thay đầu báo khói hành lang tầng 15–20', 38400000, 'Hoàn thành']]
        .forEach(function (k) { g('bqt.luu', { bang: 'KeHoachBT', dong: { nam: k[0], khoi: k[1], hangMuc: k[2], duToan: k[3], trangThai: k[4], canCu: 'Giả lập' } }, tb); });
      [[ngayTruoc(20), 'Lịch bảo trì thang máy tháng này', 'Thang máy số 2 các tòa tạm dừng 8h–11h thứ Bảy để bảo dưỡng định kỳ.', 'Tất cả', 'Không'],
        [ngayTruoc(10), 'Cắt nước CT2 để vệ sinh bể', 'CT2 tạm ngừng cấp nước 8h–16h Chủ nhật tới. Cư dân chủ động trữ nước.', 'CT2', 'Không'],
        [ngayTruoc(3), 'Nhắc nộp phí kỳ ' + kyNay.slice(5) + '/' + kyNay.slice(0, 4), 'Hạn nộp phí dịch vụ và gửi xe là ngày 10. Căn hộ xem số tiền tại mục Căn hộ của tôi.', 'Tất cả', 'Có'],
        [ngayTruoc(1), 'Diễn tập PCCC', 'Diễn tập PCCC toàn khu vào 9h sáng thứ Bảy. Chuông báo cháy sẽ kêu khoảng 10 phút.', 'Tất cả', 'Không']]
        .forEach(function (t) { g('bqt.luu', { bang: 'ThongBao', dong: { ngay: t[0], tieuDe: t[1], noiDung: t[2] + ' (Thông báo giả lập)', doiTuong: t[3], ghim: t[4] } }, tb); });
      gioGia = null;
      return true;
    }

    return {
      napMau: function () { hoanLuu = true; try { return napMau(); } finally { gioGia = null; hoanLuu = false; luuGoc(); } },
      handle: function (req) { return JSON.parse(JSON.stringify(api.handle(JSON.parse(JSON.stringify(req))))); },
      xoaHet: function () { localStorage.removeItem(KHOA); },
      store: store
    };
  }
  return { moi: moi };
})();
