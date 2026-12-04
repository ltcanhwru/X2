/* =====================================================================
   X2 DAI KIM — LOGIC DUNG CHUNG
   Tep nay duoc dung o 2 noi, NOI DUNG GIONG HET NHAU:
     - web/core.js            (ban chay thu trong trinh duyet)
     - apps-script/Core.gs    (may chu Google Apps Script)
   Sua o web/core.js roi chay tools/build.py de chep sang Core.gs.
   Du lieu chi ghi theo MA CAN HO, khong luu ten / so dien thoai chu ho.
   ===================================================================== */
var X2 = (function () {
  'use strict';

  var TOA = ['CT1', 'CT2', 'CT3'];
  var KHU_VUC = ['Căn hộ (phần riêng)', 'Hành lang – sảnh tầng', 'Thang máy', 'Tầng hầm – bãi xe',
    'Sảnh – khu chung tầng 1', 'Mái – sân thượng', 'Ngoài nhà – sân, đường', 'Khác'];
  var LOAI_PA = ['Điện – chiếu sáng', 'Nước – thoát nước', 'Thấm dột', 'Thang máy', 'PCCC – báo cháy',
    'Vệ sinh – rác', 'An ninh – trật tự', 'Gửi xe', 'Phí – hóa đơn', 'Bảo hành căn hộ', 'Khác'];
  var MUC_DO = ['Khẩn cấp', 'Cao', 'Thường'];
  var TT_PA = ['Mới', 'Đã tiếp nhận', 'Đang xử lý', 'Đã xử lý – chờ xác nhận', 'Hoàn thành', 'Mở lại',
    'Không thuộc phạm vi'];
  var TT_DONG = ['Hoàn thành', 'Không thuộc phạm vi'];
  var CO_KHONG = ['Có', 'Không'];

  function F(k, label, type, extra) {
    var f = { k: k, label: label, type: type || 'text' };
    if (extra) for (var x in extra) f[x] = extra[x];
    return f;
  }

  /* Moi bang = 1 trang tinh. Dong 1 cua trang tinh la nhan (label). */
  var SCHEMA = {
    CanHo: { ten: 'Căn hộ', key: 'ma', fields: [
      F('ma', 'Mã căn', 'text', { ro: true }), F('toa', 'Tòa', 'select', { options: TOA }),
      F('can', 'Căn', 'text'), F('tang', 'Tầng', 'number'), F('truc', 'Trục', 'text'),
      F('loai', 'Loại', 'select', { options: ['Căn hộ', 'DVTM', 'Nhà trẻ'] }),
      F('dienTich', 'Diện tích (m²)', 'number'), F('nguonDT', 'Nguồn diện tích', 'text'),
      F('kpbt', 'KPBT đã nộp (đ)', 'money'),
      F('trangThai', 'Trạng thái', 'select', { options: ['Đã bàn giao', 'CĐT giữ / chưa bán', 'Chưa xác định'] }),
      F('tinhPhi', 'Tính phí', 'select', { options: CO_KHONG }),
      F('xeMay', 'Số xe máy', 'number'), F('oto', 'Số ô tô', 'number'), F('xeDap', 'Số xe đạp', 'number'),
      F('ghiChu', 'Ghi chú', 'textarea')] },
    MaTraCuu: { ten: 'Mã tra cứu', key: 'ma', an: true, fields: [
      F('ma', 'Mã căn'), F('maTraCuu', 'Mã tra cứu'), F('ngayTao', 'Ngày tạo')] },
    HoaDon: { ten: 'Hóa đơn', key: 'id', fields: [
      F('id', 'Mã hóa đơn', 'text', { ro: true }), F('ky', 'Kỳ'), F('ma', 'Mã căn'), F('toa', 'Tòa'),
      F('dienTich', 'Diện tích (m²)', 'number'), F('donGia', 'Đơn giá (đ/m²)', 'money'),
      F('tienDV', 'Phí dịch vụ', 'money'), F('xeMay', 'Số xe máy', 'number'), F('tienXeMay', 'Tiền xe máy', 'money'),
      F('oto', 'Số ô tô', 'number'), F('tienOto', 'Tiền ô tô', 'money'),
      F('xeDap', 'Số xe đạp', 'number'), F('tienXeDap', 'Tiền xe đạp', 'money'),
      F('khac', 'Khoản khác', 'money'), F('tong', 'Tổng phải thu', 'money'), F('daThu', 'Đã thu', 'money'),
      F('conNo', 'Còn nợ', 'money'), F('trangThai', 'Trạng thái'), F('ngayLap', 'Ngày lập'), F('ghiChu', 'Ghi chú')] },
    ThanhToan: { ten: 'Thanh toán', key: 'id', fields: [
      F('id', 'Mã phiếu'), F('ngay', 'Ngày', 'date'), F('ma', 'Mã căn'), F('ky', 'Kỳ'),
      F('soTien', 'Số tiền', 'money'), F('hinhThuc', 'Hình thức', 'select', { options: ['Chuyển khoản', 'Tiền mặt'] }),
      F('nguoiGhi', 'Người ghi'), F('ghiChu', 'Ghi chú'), F('huy', 'Đã hủy', 'select', { options: CO_KHONG })] },
    PhanAnh: { ten: 'Phản ánh', key: 'id', fields: [
      F('id', 'Mã phản ánh', 'text', { ro: true }), F('ngayGui', 'Ngày gửi', 'text', { ro: true }),
      F('ma', 'Mã căn', 'text', { ro: true }), F('toa', 'Tòa', 'select', { options: TOA }),
      F('khuVuc', 'Khu vực', 'select', { options: KHU_VUC }), F('loai', 'Loại việc', 'select', { options: LOAI_PA }),
      F('moTa', 'Mô tả', 'textarea'), F('anh', 'Ảnh', 'text', { ro: true }),
      F('mucDo', 'Mức độ', 'select', { options: MUC_DO }), F('trangThai', 'Trạng thái', 'select', { options: TT_PA }),
      F('nguoiXuLy', 'Người / tổ xử lý'), F('hanXuLy', 'Hạn xử lý', 'date'),
      F('ngayCapNhat', 'Ngày cập nhật', 'text', { ro: true }), F('ketQua', 'Kết quả xử lý', 'textarea'),
      F('ngayHoanThanh', 'Ngày hoàn thành', 'text', { ro: true }), F('danhGia', 'Cư dân đánh giá', 'text', { ro: true }),
      F('soLanMoLai', 'Số lần mở lại', 'number', { ro: true }),
      F('congKhai', 'Công khai', 'select', { options: CO_KHONG })] },
    ThuChi: { ten: 'Thu chi', key: 'id', fields: [
      F('id', 'Mã', 'text', { ro: true }), F('ngay', 'Ngày', 'date'),
      F('loai', 'Thu / Chi', 'select', { options: ['Thu', 'Chi'] }),
      F('quy', 'Quỹ', 'select', { options: ['Phí dịch vụ', 'Quỹ bảo trì', 'Khác'] }),
      F('khoi', 'Khối', 'select', { options: ['Chung', 'CT1', 'CT2', 'CT3'] }),
      F('hangMuc', 'Hạng mục'), F('noiDung', 'Nội dung', 'textarea'), F('soTien', 'Số tiền (đ)', 'money'),
      F('chungTu', 'Chứng từ / link'), F('canCu', 'Căn cứ (nghị quyết, hợp đồng)')] },
    KeHoachBT: { ten: 'Kế hoạch bảo trì', key: 'id', fields: [
      F('id', 'Mã', 'text', { ro: true }), F('nam', 'Năm', 'number'),
      F('khoi', 'Khối', 'select', { options: ['Chung', 'CT1', 'CT2', 'CT3'] }),
      F('hangMuc', 'Hạng mục'), F('duToan', 'Dự toán (đ)', 'money'),
      F('trangThai', 'Trạng thái', 'select', { options: ['Dự kiến', 'Đã thông qua', 'Đang thực hiện', 'Hoàn thành', 'Hủy'] }),
      F('canCu', 'Căn cứ'), F('ghiChu', 'Ghi chú', 'textarea')] },
    ThongBao: { ten: 'Thông báo', key: 'id', fields: [
      F('id', 'Mã', 'text', { ro: true }), F('ngay', 'Ngày', 'date'), F('tieuDe', 'Tiêu đề'),
      F('noiDung', 'Nội dung', 'textarea'),
      F('doiTuong', 'Gửi tới', 'select', { options: ['Tất cả', 'CT1', 'CT2', 'CT3'] }),
      F('ghim', 'Ghim lên đầu', 'select', { options: ['Không', 'Có'] }), F('nguoi', 'Người đăng', 'text', { ro: true })] },
    CauHinh: { ten: 'Cấu hình', key: 'khoa', fields: [
      F('khoa', 'Khóa', 'text', { ro: true }), F('giaTri', 'Giá trị'), F('ghiChu', 'Ghi chú', 'text', { ro: true })] },
    NhatKy: { ten: 'Nhật ký', key: 'thoiGian', an: true, fields: [
      F('thoiGian', 'Thời gian'), F('nguoi', 'Người thực hiện'), F('bang', 'Bảng'), F('id', 'Mã bản ghi'),
      F('hanhDong', 'Hành động'), F('noiDung', 'Nội dung')] }
  };

  var CAU_HINH_MAC_DINH = [
    ['tenToaNha', 'Chung cư X2 Đại Kim (CT1 – CT2 – CT3)', 'Tên hiển thị'],
    ['donGiaDV', 6000, 'Phí dịch vụ căn hộ, đ/m²/tháng (mức đang thu, cập nhật theo hợp đồng QLVH mới)'],
    ['donGiaDVTM', 6000, 'Phí dịch vụ DVTM / nhà trẻ, đ/m²/tháng — cần BQT chốt'],
    ['phiXeMay', 80000, 'Xe máy, xe máy điện chiếc 1–2, đ/xe/tháng — theo dự thảo, cần BQT chốt'],
    ['phiXeMayTu3', 100000, 'Xe máy từ chiếc thứ 3, đ/xe/tháng — cần BQT chốt'],
    ['phiOto', 1400000, 'Ô tô, đ/xe/tháng — theo dự thảo, cần BQT chốt'],
    ['phiXeDap', 0, 'Xe đạp, đ/xe/tháng'],
    ['ngayHanNop', 10, 'Hạn nộp phí: ngày ... hằng tháng'],
    ['taiKhoanNhanTien', '', 'Số tài khoản, ngân hàng, chủ tài khoản nhận phí (hiện cho cư dân)'],
    ['hotline', '', 'Số điện thoại trực BQL / BQT (hiện công khai)'],
    ['hanKhanCap', 1, 'Hạn xử lý phản ánh Khẩn cấp (ngày)'],
    ['hanCao', 3, 'Hạn xử lý phản ánh mức Cao (ngày)'],
    ['hanThuong', 7, 'Hạn xử lý phản ánh mức Thường (ngày)']
  ];

  /* ---------------- tien ich ---------------- */
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var s = String(v == null ? '' : v).trim().replace(/\s/g, '');
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');   // 1.400.000
    s = s.replace(/,/g, '');
    var n = Number(s);
    return isFinite(n) ? n : 0;
  }
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function addDays(ngay, d) {          // 'YYYY-MM-DD' + d ngay, khong phu thuoc mui gio
    var p = String(ngay).slice(0, 10).split('-');
    var t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + d));
    return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate());
  }
  function dayDiff(a, b) {             // so ngay tu a den b
    function u(x) { var p = String(x).slice(0, 10).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
    return Math.round((u(b) - u(a)) / 86400000);
  }
  function chuanMa(s) {
    var m = String(s || '').toUpperCase().replace(/\s+/g, ' ').match(/CT\s*([123])\s*[-._ /]?\s*([A-Z0-9]+)/);
    return m ? 'CT' + m[1] + '-' + m[2] : '';
  }
  function kyHopLe(ky) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(ky)); }
  function loi(msg) { var e = new Error(msg); e.nguoiDung = true; throw e; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sum(arr, f) { var s = 0; for (var i = 0; i < arr.length; i++) s += num(f(arr[i])); return s; }

  /* Dong ban ghi theo schema: chi giu truong hop le, ep kieu so */
  function chuanDong(bang, row) {
    var out = {}, fs = SCHEMA[bang].fields;
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i], v = row[f.k];
      if (f.type === 'number' || f.type === 'money') out[f.k] = (v === '' || v == null) ? '' : num(v);
      else out[f.k] = v == null ? '' : String(v);
    }
    return out;
  }

  /* Kiem tra gia tri truoc khi ghi: lua chon dung danh sach, so khong am, trong gioi han hop ly */
  var BAT_BUOC = { ThuChi: ['loai', 'quy'], PhanAnh: ['trangThai'], CanHo: ['toa'] };
  var SO_NGUYEN = { tang: 1, xeMay: 1, oto: 1, xeDap: 1, nam: 1 };
  var SO_TOI_DA = { dienTich: 10000, xeMay: 20, oto: 10, xeDap: 20, tang: 40, nam: 2100 };
  function laSo(v) { return typeof v === 'number' ? isFinite(v) : /^\s*-?[\d.,\s]+\s*$/.test(String(v)) && /\d/.test(String(v)); }
  function kiemTraDong(bang, row, goc) {
    var sc = SCHEMA[bang], bb = BAT_BUOC[bang] || [];
    var tuTinh = bang === 'HoaDon' ? ['tong', 'daThu', 'conNo', 'trangThai'] : [];   // truong may tu tinh lai
    sc.fields.forEach(function (f) {
      if (f.ro || tuTinh.indexOf(f.k) >= 0) return;
      var v = row[f.k], g = goc ? goc[f.k] : undefined;
      if (f.options) {
        if (v === '' && bb.indexOf(f.k) < 0) return;
        if (f.options.indexOf(v) < 0) loi(f.label + ': giá trị "' + v + '" không hợp lệ. Chọn một trong: ' + f.options.join(', ') + '.');
      }
      if (f.type === 'number' || f.type === 'money') {
        if (g === '' || g == null) return;
        if (!laSo(g)) loi(f.label + ': "' + g + '" không phải là số.');
        if (v < 0 && !(bang === 'HoaDon' && f.k === 'khac')) loi(f.label + ' không được âm.');
        if (SO_NGUYEN[f.k] && v !== Math.floor(v)) loi(f.label + ' phải là số nguyên.');
        if (SO_TOI_DA[f.k] && v > SO_TOI_DA[f.k]) loi(f.label + ' quá lớn (tối đa ' + SO_TOI_DA[f.k] + ').');
        if (Math.abs(v) > 1e12) loi(f.label + ' quá lớn.');
      }
      if (f.type === 'date' && v !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) loi(f.label + ' phải có dạng YYYY-MM-DD.');
    });
    if (bang === 'CauHinh') {
      var md = null;
      CAU_HINH_MAC_DINH.forEach(function (c) { if (c[0] === row.khoa) md = c; });
      if (md && typeof md[1] === 'number') {
        if (!laSo(goc.giaTri) || num(goc.giaTri) < 0) loi('Giá trị của ' + row.khoa + ' phải là số không âm.');
        row.giaTri = num(goc.giaTri);
      }
    }
  }
  /* Lam sach tham so tu may khach: chi nhan chuoi / so / dung-sai, toi da 2 tang doi tuong */
  function sachThamSo(o, sau) {
    var out = {};
    if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
    Object.keys(o).forEach(function (k) {
      if (k in Object.prototype || k === 'prototype') return;   // chan __proto__, toString, valueOf...
      var v = o[k], t = typeof v;
      if (v === null || t === 'string' || t === 'number' || t === 'boolean') out[k] = v;
      else if (t === 'object' && sau < 1 && !Array.isArray(v)) out[k] = sachThamSo(v, sau + 1);
    });
    return out;
  }

  /* ---------------- du lieu ban dau ---------------- */
  /* du = { canHo: [[toa, can, tang, truc, loai, dienTich, kpbt, nguon], ...] } */
  function duLieuBanDau(du) {
    var canHo = [], tc = {}, i;
    for (i = 0; i < du.canHo.length; i++) {
      var r = du.canHo[i], uocTinh = r[7] !== 'KPBT';
      var maCan = r[4] === 'Nhà trẻ' ? 'NT' : String(r[1]);
      canHo.push({
        ma: r[0] + '-' + maCan, toa: r[0], can: maCan, tang: r[2] === '' ? '' : num(r[2]), truc: r[3], loai: r[4],
        dienTich: num(r[5]), kpbt: uocTinh ? '' : num(r[6]),
        nguonDT: uocTinh ? 'Ước tính theo trục (chưa có trong DS KPBT)' : 'Bảng TH KPBT của CĐT đến 10/11/2026',
        trangThai: uocTinh ? 'Chưa xác định' : 'Đã bàn giao', tinhPhi: uocTinh ? 'Không' : 'Có',
        xeMay: 0, oto: 0, xeDap: 0,
        ghiChu: uocTinh ? 'Cần CĐT xác nhận chủ sở hữu và diện tích' : ''
      });
      if (!uocTinh) tc[r[0]] = (tc[r[0]] || 0) + num(r[6]);
    }
    var thuChi = TOA.map(function (t, j) {
      return { id: 'TC-KPBT-' + t, ngay: '2026-11-10', loai: 'Thu', quy: 'Quỹ bảo trì', khoi: t,
        hangMuc: 'Kinh phí bảo trì 2%',
        noiDung: 'KPBT các chủ sở hữu ' + t + ' đã nộp theo bảng tổng hợp của CĐT (tính đến 10/11/2026). CĐT đang giữ, chưa bàn giao cho BQT; chưa gồm lãi tiền gửi.',
        soTien: tc[t] || 0, chungTu: '23. TH kinh phí bảo trì X2.pdf', canCu: 'Bảng TH KPBT – Phòng Tài chính MHDI' };
    });
    var cauHinh = CAU_HINH_MAC_DINH.map(function (c) { return { khoa: c[0], giaTri: c[1], ghiChu: c[2] }; });
    return { CanHo: canHo, ThuChi: thuChi, CauHinh: cauHinh };
  }

  /* ---------------- tinh phi ---------------- */
  function tinhHoaDon(c, cfg, ky, homNay, daThu) {
    var dt = num(c.dienTich);
    var dg = c.loai === 'Căn hộ' ? num(cfg.donGiaDV) : num(cfg.donGiaDVTM);
    var xm = num(c.xeMay), oto = num(c.oto), xd = num(c.xeDap);
    var tienDV = Math.round(dt * dg);
    var tienXeMay = Math.min(xm, 2) * num(cfg.phiXeMay) + Math.max(xm - 2, 0) * num(cfg.phiXeMayTu3);
    var tienOto = oto * num(cfg.phiOto), tienXeDap = xd * num(cfg.phiXeDap);
    var tong = tienDV + tienXeMay + tienOto + tienXeDap;
    var hd = { id: ky + '|' + c.ma, ky: ky, ma: c.ma, toa: c.toa, dienTich: dt, donGia: dg, tienDV: tienDV,
      xeMay: xm, tienXeMay: tienXeMay, oto: oto, tienOto: tienOto, xeDap: xd, tienXeDap: tienXeDap,
      khac: 0, tong: tong, daThu: num(daThu), conNo: 0, trangThai: '', ngayLap: homNay, ghiChu: '' };
    capNhatNo(hd);
    return hd;
  }
  function capNhatNo(hd) {
    hd.tong = num(hd.tienDV) + num(hd.tienXeMay) + num(hd.tienOto) + num(hd.tienXeDap) + num(hd.khac);
    hd.conNo = hd.tong - num(hd.daThu);
    hd.trangThai = hd.conNo <= 0 ? (hd.conNo < 0 ? 'Trả thừa' : 'Đã đóng đủ') : (num(hd.daThu) > 0 ? 'Đóng một phần' : 'Chưa đóng');
    return hd;
  }

  /* =================================================================
     API
     store: all(bang) / insert(bang,obj) / insertMany(bang,arr) / update(bang,key,val,obj) / remove(bang,key,val)
     env  : nowStr() 'YYYY-MM-DD HH:mm', hmac(str), b64enc(str), b64dec(str), matKhauBQT,
            lock(fn), gioiHan(khoa) -> bool, luuAnh(dataUrl, ten) -> url, taoMa() -> chuoi ngau nhien
     ================================================================= */
  function createApi(store, env) {
    var H = {};

    function homNay() { return env.nowStr().slice(0, 10); }
    function cfg() {
      var o = {};
      CAU_HINH_MAC_DINH.forEach(function (c) { o[c[0]] = c[1]; });
      store.all('CauHinh').forEach(function (r) { if (r.khoa) o[r.khoa] = r.giaTri; });
      return o;
    }
    function ghiNhatKy(nguoi, bang, id, hanhDong, noiDung) {
      store.insert('NhatKy', { thoiGian: env.nowStr(), nguoi: nguoi || '', bang: bang, id: id || '',
        hanhDong: hanhDong, noiDung: String(noiDung || '').slice(0, 500) });
    }
    function timDong(bang, key, val) {
      var rows = store.all(bang);
      for (var i = 0; i < rows.length; i++) if (String(rows[i][key]) === String(val)) return rows[i];
      return null;
    }
    function taoId(tienTo, bang) {       // goi trong khoa ghi; kiem tra khong trung voi ma da co
      var t = env.nowStr().replace(/\D/g, '').slice(2, 12), daCo = {};
      store.all(bang).forEach(function (r) { daCo[r.id] = 1; });
      for (var i = 0; i < 50; i++) { var id = tienTo + t + env.taoMa(4); if (!daCo[id]) return id; }
      loi('Không tạo được mã mới, thử lại.');
    }

    /* ---- token ---- */
    function kyToken(obj) { var p = env.b64enc(JSON.stringify(obj)); return p + '.' + env.hmac(p); }
    function docToken(t) {
      if (!t || typeof t !== 'string' || t.indexOf('.') < 0) return null;
      var i = t.lastIndexOf('.'), p = t.slice(0, i);
      if (env.hmac(p) !== t.slice(i + 1)) return null;
      try { var o = JSON.parse(env.b64dec(p)); } catch (e) { return null; }
      if (!o || o.e < env.nowStr()) return null;
      return o;
    }
    function hanToken(ngay) { return addDays(homNay(), ngay) + ' 23:59'; }

    /* ---- phan anh: ban cong khai (khong co ma can) ---- */
    function paCongKhai(r, hn) {
      var dong = TT_DONG.indexOf(r.trangThai) >= 0;
      return { id: r.id, ngayGui: r.ngayGui, toa: r.toa, khuVuc: r.khuVuc, loai: r.loai, mucDo: r.mucDo,
        moTa: String(r.moTa || '').slice(0, 300), trangThai: r.trangThai, hanXuLy: r.hanXuLy,
        quaHan: !dong && r.trangThai !== 'Đã xử lý – chờ xác nhận' && !!r.hanXuLy && r.hanXuLy < hn, ketQua: r.ketQua, ngayHoanThanh: r.ngayHoanThanh,
        soNgay: dayDiff(r.ngayGui, dong && r.ngayHoanThanh ? r.ngayHoanThanh : hn), anh: r.anh ? 1 : 0 };
    }
    function thongKePA(rows, hn) {
      var mo = 0, quaHan = 0, xong = 0, dungHan = 0, tongNgay = 0;
      rows.forEach(function (r) {
        var dong = TT_DONG.indexOf(r.trangThai) >= 0;
        if (!dong) { mo++; if (r.trangThai !== 'Đã xử lý – chờ xác nhận' && r.hanXuLy && r.hanXuLy < hn) quaHan++; }
        if (r.trangThai === 'Hoàn thành' && r.ngayHoanThanh) {
          xong++; tongNgay += dayDiff(r.ngayGui, r.ngayHoanThanh);
          if (!r.hanXuLy || r.ngayHoanThanh.slice(0, 10) <= r.hanXuLy) dungHan++;
        }
      });
      return { tong: rows.length, dangMo: mo, quaHan: quaHan, hoanThanh: xong,
        soNgayTB: xong ? Math.round(tongNgay / xong * 10) / 10 : null,
        tyLeDungHan: xong ? Math.round(dungHan / xong * 100) : null };
    }
    function thongKePhi(hoaDon) {
      var theoKy = {};
      hoaDon.forEach(function (h) {
        var k = theoKy[h.ky] || (theoKy[h.ky] = { ky: h.ky, toa: {} });
        var t = k.toa[h.toa] || (k.toa[h.toa] = { phaiThu: 0, daThu: 0, soCan: 0, conNo: 0 });
        t.phaiThu += num(h.tong); t.daThu += Math.min(num(h.daThu), num(h.tong)); t.soCan++;
        if (num(h.conNo) > 0) t.conNo++;
      });
      return Object.keys(theoKy).sort().reverse().map(function (k) {
        var o = theoKy[k], tong = { phaiThu: 0, daThu: 0, soCan: 0, conNo: 0 };
        Object.keys(o.toa).forEach(function (t) {
          var x = o.toa[t]; tong.phaiThu += x.phaiThu; tong.daThu += x.daThu; tong.soCan += x.soCan; tong.conNo += x.conNo;
        });
        o.tong = tong; return o;
      });
    }
    function thuChiTongHop() {
      var tc = store.all('ThuChi').slice();
      var tt = store.all('ThanhToan').filter(function (x) { return x.huy !== 'Có'; });
      var theoThang = {};
      tt.forEach(function (x) {
        var m = String(x.ngay).slice(0, 7);
        var o = theoThang[m] || (theoThang[m] = { soTien: 0, n: 0, cuoi: '' });
        o.soTien += num(x.soTien); o.n++; if (String(x.ngay) > o.cuoi) o.cuoi = String(x.ngay).slice(0, 10);
      });
      Object.keys(theoThang).forEach(function (m) {
        tc.push({ id: 'TT-' + m, ngay: theoThang[m].cuoi, loai: 'Thu', quy: 'Phí dịch vụ', khoi: 'Chung',
          hangMuc: 'Thu phí dịch vụ và gửi xe', noiDung: 'Tổng hợp ' + theoThang[m].n + ' lượt nộp phí trong tháng ' + m,
          soTien: theoThang[m].soTien, chungTu: 'Tự động từ sổ thu', canCu: '', tuDong: true });
      });
      tc.sort(function (a, b) { return String(b.ngay).localeCompare(String(a.ngay)); });
      var quy = {};
      tc.forEach(function (r) {
        var kq = r.quy + '|' + (r.quy === 'Quỹ bảo trì' ? r.khoi : 'Chung');
        var o = quy[kq] || (quy[kq] = { quy: r.quy, khoi: r.quy === 'Quỹ bảo trì' ? r.khoi : 'Chung', thu: 0, chi: 0 });
        if (r.loai === 'Thu') o.thu += num(r.soTien); else o.chi += num(r.soTien);
      });
      var soDu = Object.keys(quy).sort().map(function (k) { var o = quy[k]; o.conLai = o.thu - o.chi; return o; });
      return { thuChi: tc, soDu: soDu };
    }
    function cauHinhCongKhai(c) {
      return { tenToaNha: c.tenToaNha, hotline: c.hotline, taiKhoanNhanTien: c.taiKhoanNhanTien,
        ngayHanNop: c.ngayHanNop, donGiaDV: c.donGiaDV, donGiaDVTM: c.donGiaDVTM, phiXeMay: c.phiXeMay,
        phiXeMayTu3: c.phiXeMayTu3, phiOto: c.phiOto, phiXeDap: c.phiXeDap,
        KHU_VUC: KHU_VUC, LOAI_PA: LOAI_PA, MUC_DO: MUC_DO };
    }
    function thongBaoDS(toa) {
      return store.all('ThongBao').filter(function (t) {
        return !toa || t.doiTuong === 'Tất cả' || t.doiTuong === toa || !t.doiTuong;
      }).sort(function (a, b) {
        if ((a.ghim === 'Có') !== (b.ghim === 'Có')) return a.ghim === 'Có' ? -1 : 1;
        return String(b.ngay).localeCompare(String(a.ngay));
      });
    }

    /* ===================== CONG KHAI ===================== */
    H['public.trangChu'] = function () {
      var c = cfg(), hn = homNay();
      return { cauHinh: cauHinhCongKhai(c), thongBao: thongBaoDS(null).slice(0, 30),
        phanAnh: thongKePA(store.all('PhanAnh'), hn), homNay: hn };
    };
    H['public.congKhai'] = function () {
      var hn = homNay(), pa = store.all('PhanAnh');
      var ds = pa.filter(function (r) { return r.congKhai !== 'Không'; })
        .map(function (r) { return paCongKhai(r, hn); })
        .sort(function (a, b) { return String(b.ngayGui).localeCompare(String(a.ngayGui)); }).slice(0, 300);
      var tch = thuChiTongHop();
      return { homNay: hn, phanAnh: ds, thongKePA: thongKePA(pa, hn), thuChi: tch.thuChi.slice(0, 500),
        soDu: tch.soDu, keHoachBT: store.all('KeHoachBT'), phi: thongKePhi(store.all('HoaDon')).slice(0, 12),
        cauHinh: cauHinhCongKhai(cfg()) };
    };
    H['public.traCuuPhanAnh'] = function (p) {
      var r = timDong('PhanAnh', 'id', String(p.id || '').trim().toUpperCase());
      if (!r) loi('Không tìm thấy mã phản ánh.');
      return paCongKhai(r, homNay());
    };

    /* ===================== DANG NHAP ===================== */
    H['dangNhap.canHo'] = function (p) {
      var ma = chuanMa(p.ma);
      if (!ma) loi('Mã căn không đúng dạng. Ví dụ: CT2-1806');
      if (!env.gioiHan('dn:' + ma, true)) loi('Nhập sai quá nhiều lần. Thử lại sau 15 phút.');
      var m = timDong('MaTraCuu', 'ma', ma);
      var nhap = String(p.maTraCuu == null ? '' : p.maTraCuu).trim().toUpperCase();
      if (!m || !m.maTraCuu || String(m.maTraCuu).toUpperCase() !== nhap) { env.gioiHan('dn:' + ma); loi('Mã căn hoặc mã tra cứu không đúng.'); }
      var c = timDong('CanHo', 'ma', ma);
      if (!c) loi('Không có căn ' + ma + ' trong sổ căn hộ.');
      return { token: kyToken({ r: 'cudan', m: ma, v: env.hmac(nhap).slice(0, 10), e: hanToken(90) }), ma: ma };
    };
    H['dangNhap.bqt'] = function (p) {
      var ten = String(p.ten || '').trim();
      if (!ten) loi('Nhập tên người dùng để ghi nhật ký.');
      if (!env.gioiHan('dn:bqt', true)) loi('Nhập sai quá nhiều lần. Thử lại sau 15 phút.');
      if (!env.matKhauBQT || String(p.matKhau) !== String(env.matKhauBQT)) { env.gioiHan('dn:bqt'); loi('Mật khẩu không đúng.'); }
      return { token: kyToken({ r: 'bqt', n: ten.slice(0, 40), e: hanToken(7) }), ten: ten };
    };

    /* ===================== CU DAN ===================== */
    function canCuDan(tk) {
      var m = timDong('MaTraCuu', 'ma', tk.m);
      if (!m || env.hmac(String(m.maTraCuu).toUpperCase()).slice(0, 10) !== tk.v) loi('Phiên đăng nhập đã hết hiệu lực (mã tra cứu đã đổi). Vui lòng đăng nhập lại.');
      var c = timDong('CanHo', 'ma', tk.m);
      if (!c) loi('Không có căn hộ.');
      return c;
    }
    H['cudan.thongTin'] = function (p, tk) {
      var c = canCuDan(tk), hn = homNay();
      var hd = store.all('HoaDon').filter(function (h) { return h.ma === c.ma; })
        .sort(function (a, b) { return String(b.ky).localeCompare(String(a.ky)); });
      var tt = store.all('ThanhToan').filter(function (x) { return x.ma === c.ma && x.huy !== 'Có'; })
        .sort(function (a, b) { return String(b.ngay).localeCompare(String(a.ngay)); });
      var pa = store.all('PhanAnh').filter(function (r) { return r.ma === c.ma; })
        .sort(function (a, b) { return String(b.ngayGui).localeCompare(String(a.ngayGui)); })
        .map(function (r) { var o = paCongKhai(r, hn); o.moTa = r.moTa; o.anh = r.anh; o.danhGia = r.danhGia; o.nguoiXuLy = r.nguoiXuLy; return o; });
      return { canHo: { ma: c.ma, toa: c.toa, can: c.can, tang: c.tang, loai: c.loai, dienTich: c.dienTich,
        nguonDT: c.nguonDT, xeMay: c.xeMay, oto: c.oto, xeDap: c.xeDap },
        hoaDon: hd, thanhToan: tt, phanAnh: pa, tongNo: sum(hd, function (h) { return Math.max(num(h.conNo), 0); }),
        thongBao: thongBaoDS(c.toa).slice(0, 20), cauHinh: cauHinhCongKhai(cfg()) };
    };
    H['cudan.guiPhanAnh'] = function (p, tk) {
      var c = canCuDan(tk);
      if (!env.gioiHan('pa:' + c.ma)) loi('Căn hộ đã gửi nhiều phản ánh trong thời gian ngắn. Thử lại sau.');
      var moTa = String(p.moTa || '').trim();
      if (moTa.length < 10) loi('Mô tả quá ngắn (tối thiểu 10 ký tự).');
      if (KHU_VUC.indexOf(p.khuVuc) < 0) loi('Chọn khu vực.');
      if (LOAI_PA.indexOf(p.loai) < 0) loi('Chọn loại việc.');
      var mucDo = MUC_DO.indexOf(p.mucDo) >= 0 ? p.mucDo : 'Thường';
      return env.lock(function () {
        var c2 = cfg(), now = env.nowStr(), hn = now.slice(0, 10);
        var tienTo = 'PA' + hn.slice(2, 4) + hn.slice(5, 7) + '-';
        var n = store.all('PhanAnh').filter(function (r) { return String(r.id).indexOf(tienTo) === 0; }).length;
        var id = tienTo + pad(n + 1, 3);
        var han = num(mucDo === 'Khẩn cấp' ? c2.hanKhanCap : mucDo === 'Cao' ? c2.hanCao : c2.hanThuong) || 7;
        var anh = '';
        if (p.anh && /^data:image\//.test(p.anh)) {
          if (p.anh.length > 2800000) loi('Ảnh quá lớn.');
          anh = env.luuAnh(p.anh, id);
        }
        var r = { id: id, ngayGui: now, ma: c.ma, toa: c.toa, khuVuc: p.khuVuc, loai: p.loai, moTa: moTa.slice(0, 2000),
          anh: anh, mucDo: mucDo, trangThai: 'Mới', nguoiXuLy: '', hanXuLy: addDays(hn, han), ngayCapNhat: now,
          ketQua: '', ngayHoanThanh: '', danhGia: '', soLanMoLai: 0,
          congKhai: p.khuVuc === 'Căn hộ (phần riêng)' ? 'Không' : 'Có' };
        store.insert('PhanAnh', r);
        ghiNhatKy('Cư dân ' + c.ma, 'PhanAnh', id, 'Gửi phản ánh', p.loai + ' – ' + moTa);
        return { id: id, hanXuLy: r.hanXuLy };
      });
    };
    H['cudan.xacNhan'] = function (p, tk) {
      var c = canCuDan(tk);
      return env.lock(function () {
        var r = timDong('PhanAnh', 'id', p.id);
        if (!r || r.ma !== c.ma) loi('Không tìm thấy phản ánh của căn hộ.');
        if (r.trangThai !== 'Đã xử lý – chờ xác nhận') loi('Phản ánh chưa ở bước chờ xác nhận.');
        var now = env.nowStr(), y = clone(r), gc = String(p.ghiChu || '').slice(0, 500);
        if (p.haiLong) { y.trangThai = 'Hoàn thành'; y.danhGia = 'Hài lòng' + (gc ? ': ' + gc : ''); y.ngayHoanThanh = now; }
        else {
          var c2 = cfg(), han = num(y.mucDo === 'Khẩn cấp' ? c2.hanKhanCap : y.mucDo === 'Cao' ? c2.hanCao : c2.hanThuong) || 7;
          y.trangThai = 'Mở lại'; y.danhGia = 'Chưa đạt' + (gc ? ': ' + gc : ''); y.soLanMoLai = num(y.soLanMoLai) + 1; y.ngayHoanThanh = '';
          y.hanXuLy = addDays(now.slice(0, 10), han);     // han moi tinh tu ngay mo lai; so lan mo lai van duoc dem
        }
        y.ngayCapNhat = now;
        store.update('PhanAnh', 'id', r.id, chuanDong('PhanAnh', y));
        ghiNhatKy('Cư dân ' + c.ma, 'PhanAnh', r.id, p.haiLong ? 'Xác nhận hoàn thành' : 'Mở lại', gc);
        return { trangThai: y.trangThai };
      });
    };

    /* ===================== BAN QUAN TRI ===================== */
    var BANG_SUA = { CanHo: 1, ThuChi: 1, KeHoachBT: 1, ThongBao: 1, CauHinh: 1, PhanAnh: 1, HoaDon: 1 };
    var BANG_XOA = { ThuChi: 1, KeHoachBT: 1, ThongBao: 1 };
    var TIEN_TO = { ThuChi: 'TC', KeHoachBT: 'KH', ThongBao: 'TB' };

    H['bqt.tongQuan'] = function () {
      var hn = homNay(), hd = store.all('HoaDon'), ch = store.all('CanHo');
      var mo = store.all('PhanAnh').filter(function (r) { return TT_DONG.indexOf(r.trangThai) < 0; })
        .map(function (r) { return paCongKhai(r, hn); })
        .sort(function (a, b) { return (b.quaHan - a.quaHan) || String(a.hanXuLy).localeCompare(String(b.hanXuLy)); });
      var no = {};
      hd.forEach(function (h) { if (num(h.conNo) > 0) { var o = no[h.ma] || (no[h.ma] = { ma: h.ma, toa: h.toa, soKy: 0, tien: 0 }); o.soKy++; o.tien += num(h.conNo); } });
      var dsNo = Object.keys(no).map(function (k) { return no[k]; }).sort(function (a, b) { return b.tien - a.tien; });
      var canTheoToa = {};
      ch.forEach(function (c) {
        var o = canTheoToa[c.toa] || (canTheoToa[c.toa] = { toa: c.toa, soCan: 0, dienTich: 0, tinhPhi: 0, chuaXD: 0 });
        o.soCan++; o.dienTich += num(c.dienTich); if (c.tinhPhi === 'Có') o.tinhPhi++; if (c.trangThai !== 'Đã bàn giao') o.chuaXD++;
      });
      return { homNay: hn, canHo: Object.keys(canTheoToa).sort().map(function (k) { return canTheoToa[k]; }),
        phi: thongKePhi(hd).slice(0, 6), congNo: dsNo.slice(0, 100), tongNo: sum(dsNo, function (x) { return x.tien; }),
        soCanNo: dsNo.length, phanAnhMo: mo, thongKePA: thongKePA(store.all('PhanAnh'), hn),
        soDu: thuChiTongHop().soDu };
    };
    H['bqt.danhSach'] = function (p) {
      var b = p.bang;
      if (!SCHEMA[b] || b === 'MaTraCuu') loi('Bảng không hợp lệ.');
      var rows = store.all(b);
      if (b === 'HoaDon' && p.ky) rows = rows.filter(function (h) { return h.ky === p.ky; });
      if (b === 'ThanhToan' && p.ma) rows = rows.filter(function (h) { return h.ma === p.ma; });
      if (b === 'NhatKy') rows = rows.slice(-500).reverse();
      var out = { rows: rows };
      if (b === 'HoaDon') {
        var ky = {}; store.all('HoaDon').forEach(function (h) { ky[h.ky] = 1; });
        out.dsKy = Object.keys(ky).sort().reverse();
      }
      return out;
    };
    H['bqt.luu'] = function (p, tk) {
      var b = p.bang;
      if (!BANG_SUA[b]) loi('Không được sửa bảng này.');
      return env.lock(function () {
        var sc = SCHEMA[b], goc = p.dong || {}, row = chuanDong(b, goc), key = sc.key, cu = null;
        kiemTraDong(b, row, goc);
        if (row[key]) cu = timDong(b, key, row[key]);
        if (b === 'CanHo') {
          if (!cu) {
            var ma = chuanMa(row.toa + '-' + row.can);
            if (!ma) loi('Thiếu tòa hoặc số căn.');
            if (timDong('CanHo', 'ma', ma)) loi('Đã có căn ' + ma + '.');
            row.ma = ma;
            if (!row.loai) row.loai = 'Căn hộ';
            if (!row.trangThai) row.trangThai = 'Chưa xác định';
            if (!row.tinhPhi) row.tinhPhi = 'Không';         // can moi chua tinh phi cho den khi BQT xac nhan
          }
        } else if (b === 'CauHinh' || b === 'PhanAnh' || b === 'HoaDon') {
          if (!cu) loi('Không tìm thấy bản ghi.');
        } else if (!cu) row[key] = taoId(TIEN_TO[b], b);
        if (cu) {   // giu nguyen cac truong chi doc
          sc.fields.forEach(function (f) { if (f.ro && b !== 'CanHo') row[f.k] = cu[f.k]; });
          if (b === 'CauHinh') row.ghiChu = cu.ghiChu;
        }
        if (b === 'ThongBao') { if (!row.ngay) row.ngay = homNay(); row.nguoi = cu ? cu.nguoi : tk.n; if (!row.tieuDe) loi('Thiếu tiêu đề.'); }
        if (b === 'ThuChi') { if (!row.ngay) row.ngay = homNay(); if (!(num(row.soTien) > 0)) loi('Số tiền phải lớn hơn 0.'); }
        if (b === 'PhanAnh') {
          var now = env.nowStr();
          if (row.trangThai !== cu.trangThai) {
            if (row.trangThai === 'Hoàn thành' && !row.ngayHoanThanh) row.ngayHoanThanh = now;
            if (row.trangThai !== 'Hoàn thành') row.ngayHoanThanh = '';
          }
          row.ngayCapNhat = now;
        }
        if (b === 'HoaDon') {
          ['id', 'ky', 'ma', 'toa', 'daThu', 'ngayLap'].forEach(function (k) { row[k] = cu[k]; });
          capNhatNo(row);
        }
        if (cu) store.update(b, key, row[key], row); else store.insert(b, row);
        var thayDoi = cu ? sc.fields.filter(function (f) { return String(cu[f.k]) !== String(row[f.k]); })
          .map(function (f) { return f.label + ': ' + cu[f.k] + ' → ' + row[f.k]; }).join('; ') : 'Tạo mới';
        ghiNhatKy(tk.n, b, row[key], cu ? 'Sửa' : 'Thêm', thayDoi);
        return { dong: row };
      });
    };
    H['bqt.xoa'] = function (p, tk) {
      var b = p.bang;
      if (!BANG_XOA[b]) loi('Không được xóa ở bảng này.');
      return env.lock(function () {
        var cu = timDong(b, SCHEMA[b].key, p.id);
        if (!cu) loi('Không tìm thấy bản ghi.');
        store.remove(b, SCHEMA[b].key, p.id);
        ghiNhatKy(tk.n, b, p.id, 'Xóa', JSON.stringify(cu));
        return { ok: 1 };
      });
    };
    H['bqt.lapKyPhi'] = function (p, tk) {
      var ky = String(p.ky || '');
      if (!kyHopLe(ky)) loi('Kỳ phải có dạng YYYY-MM, ví dụ 2026-12.');
      return env.lock(function () {
        var c = cfg(), hn = homNay(), daCo = {}, moi = [], capNhat = 0;
        store.all('HoaDon').forEach(function (h) { if (h.ky === ky) daCo[h.ma] = h; });
        store.all('CanHo').forEach(function (ch) {
          if (ch.tinhPhi !== 'Có') return;
          var cu = daCo[ch.ma];
          if (cu && !p.ghiDe) return;
          var hd = tinhHoaDon(ch, c, ky, hn, cu ? cu.daThu : 0);
          if (cu) { hd.khac = num(cu.khac); hd.ghiChu = cu.ghiChu; hd.ngayLap = cu.ngayLap; capNhatNo(hd); store.update('HoaDon', 'id', hd.id, chuanDong('HoaDon', hd)); capNhat++; }
          else moi.push(chuanDong('HoaDon', hd));
        });
        if (moi.length) store.insertMany('HoaDon', moi);
        ghiNhatKy(tk.n, 'HoaDon', ky, 'Lập kỳ phí', 'Tạo ' + moi.length + ', tính lại ' + capNhat);
        return { taoMoi: moi.length, tinhLai: capNhat };
      });
    };
    H['bqt.ghiThu'] = function (p, tk) {
      var soTien = num(p.soTien);
      if (!(soTien > 0)) loi('Số tiền phải lớn hơn 0.');
      if (soTien > 1e9) loi('Số tiền quá lớn (trên 1 tỷ đồng một phiếu) — kiểm tra lại số đã nhập.');
      if (p.ngay && !/^\d{4}-\d{2}-\d{2}$/.test(String(p.ngay))) loi('Ngày thu phải có dạng YYYY-MM-DD.');
      if (p.ngay && String(p.ngay) > homNay()) loi('Ngày thu không được sau hôm nay.');
      return env.lock(function () {
        var hd = timDong('HoaDon', 'id', p.ky + '|' + chuanMa(p.ma));
        if (!hd) loi('Không có hóa đơn kỳ ' + p.ky + ' của căn ' + p.ma + '.');
        var y = clone(hd); y.daThu = num(y.daThu) + soTien; capNhatNo(y);
        store.update('HoaDon', 'id', hd.id, chuanDong('HoaDon', y));
        var phieu = { id: taoId('PT', 'ThanhToan'), ngay: p.ngay || homNay(), ma: hd.ma, ky: hd.ky, soTien: soTien,
          hinhThuc: p.hinhThuc || 'Chuyển khoản', nguoiGhi: tk.n, ghiChu: String(p.ghiChu || ''), huy: 'Không' };
        store.insert('ThanhToan', phieu);
        ghiNhatKy(tk.n, 'ThanhToan', phieu.id, 'Ghi thu', hd.ma + ' kỳ ' + hd.ky + ': ' + soTien);
        return { hoaDon: y, phieu: phieu };
      });
    };
    H['bqt.huyThu'] = function (p, tk) {
      var lyDo = String(p.lyDo || '').trim();
      if (!lyDo) loi('Nhập lý do hủy phiếu thu.');
      return env.lock(function () {
        var ph = timDong('ThanhToan', 'id', p.id);
        if (!ph || ph.huy === 'Có') loi('Không tìm thấy phiếu thu còn hiệu lực.');
        var hd = timDong('HoaDon', 'id', ph.ky + '|' + ph.ma);
        if (hd) { var y = clone(hd); y.daThu = num(y.daThu) - num(ph.soTien); capNhatNo(y); store.update('HoaDon', 'id', hd.id, chuanDong('HoaDon', y)); }
        var z = clone(ph); z.huy = 'Có'; z.ghiChu = (z.ghiChu ? z.ghiChu + ' | ' : '') + 'Hủy: ' + lyDo;
        store.update('ThanhToan', 'id', ph.id, chuanDong('ThanhToan', z));
        ghiNhatKy(tk.n, 'ThanhToan', ph.id, 'Hủy phiếu thu', lyDo);
        return { ok: 1 };
      });
    };
    H['bqt.maTraCuu'] = function () {
      var m = {}; store.all('MaTraCuu').forEach(function (r) { m[r.ma] = r; });
      return { rows: store.all('CanHo').map(function (c) {
        var r = m[c.ma] || {};
        return { ma: c.ma, toa: c.toa, tang: c.tang, maTraCuu: r.maTraCuu || '', ngayTao: r.ngayTao || '' };
      }) };
    };
    H['bqt.taoMaTraCuu'] = function (p, tk) {
      return env.lock(function () {
        var m = {}, moi = [], doi = 0, now = env.nowStr();
        store.all('MaTraCuu').forEach(function (r) { m[r.ma] = r; });
        var ds = p.ma ? [chuanMa(p.ma)] : store.all('CanHo').map(function (c) { return c.ma; });
        ds.forEach(function (ma) {
          if (!ma) return;
          var cu = m[ma];
          if (cu && cu.maTraCuu && !p.ma) return;            // tao hang loat: chi tao cho can con thieu
          var r = { ma: ma, maTraCuu: env.taoMa(6), ngayTao: now };
          if (cu) { store.update('MaTraCuu', 'ma', ma, r); doi++; } else moi.push(r);
        });
        if (moi.length) store.insertMany('MaTraCuu', moi);
        ghiNhatKy(tk.n, 'MaTraCuu', p.ma || '*', p.ma ? 'Đổi mã tra cứu' : 'Tạo mã hàng loạt', 'Mới ' + moi.length + ', đổi ' + doi);
        return { taoMoi: moi.length, doiMa: doi };
      });
    };

    /* ===================== DIEU PHOI ===================== */
    function handle(req) {
      try {
        req = req || {};
        var a = typeof req.action === 'string' ? req.action : '';
        var fn = Object.prototype.hasOwnProperty.call(H, a) ? H[a] : null;
        if (!fn) loi('Không có chức năng: ' + a.slice(0, 40));
        var tk = null;
        if (a.indexOf('cudan.') === 0 || a.indexOf('bqt.') === 0) {
          tk = docToken(req.token);
          var vt = a.split('.')[0];
          if (!tk || tk.r !== vt) return { ok: false, error: 'Chưa đăng nhập hoặc phiên đã hết hạn.', dangNhap: vt };
        }
        return { ok: true, data: fn(sachThamSo(req.params, 0), tk) };
      } catch (e) {
        return { ok: false, error: e.nguoiDung ? e.message : ('Lỗi hệ thống: ' + (e && e.message)) };
      }
    }
    return { handle: handle };
  }

  return { SCHEMA: SCHEMA, CAU_HINH_MAC_DINH: CAU_HINH_MAC_DINH, KHU_VUC: KHU_VUC, LOAI_PA: LOAI_PA,
    MUC_DO: MUC_DO, TT_PA: TT_PA, TOA: TOA, num: num, chuanMa: chuanMa, addDays: addDays, dayDiff: dayDiff,
    duLieuBanDau: duLieuBanDau, tinhHoaDon: tinhHoaDon, createApi: createApi };
})();
