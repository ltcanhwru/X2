/* X2 Dai Kim — giao dien web (chay tren GitHub Pages hoac mo truc tiep file index.html) */
(function () {
  'use strict';
  var DEMO = !(window.X2_CONFIG && X2_CONFIG.API_URL);
  var demoApi = null;
  var app = document.getElementById('app');
  var S = X2.SCHEMA;

  /* ================= tien ich ================= */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tien(n) { n = Number(n) || 0; return Math.round(n).toLocaleString('vi-VN'); }
  function soLe(n) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); }
  function tyLe(a, b) { return b ? Math.round(a / b * 1000) / 10 + '%' : '—'; }
  function ngayVN(s) { s = String(s || ''); var m = s.match(/^(\d{4})-(\d{2})-(\d{2})(.*)$/); return m ? m[3] + '/' + m[2] + '/' + m[1] + m[4] : s; }
  function kyVN(k) { var m = String(k || '').match(/^(\d{4})-(\d{2})$/); return m ? 'T' + m[2] + '/' + m[1] : k; }
  function kyHienTai() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function $(sel, goc) { return (goc || document).querySelector(sel); }
  function $$(sel, goc) { return Array.prototype.slice.call((goc || document).querySelectorAll(sel)); }
  function toast(msg) {
    var t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._h); toast._h = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function tagTT(tt) {
    var mau = { 'Hoàn thành': 'xanh', 'Đã đóng đủ': 'xanh', 'Trả thừa': 'xanh', 'Mới': 'lam', 'Mở lại': 'do', 'Chưa đóng': 'do',
      'Đóng một phần': 'cam', 'Đang xử lý': 'cam', 'Đã tiếp nhận': 'lam', 'Đã xử lý – chờ xác nhận': 'cam', 'Khẩn cấp': 'do', 'Cao': 'cam' }[tt] || '';
    return '<span class="tag ' + mau + '">' + esc(tt) + '</span>';
  }
  function loiHtml(e) { return '<div class="loi">' + esc(e && e.message || e) + '</div>'; }

  /* ================= goi API ================= */
  var TK = { cudan: 'x2_tk_cudan', bqt: 'x2_tk_bqt' };
  function token(vt) { return localStorage.getItem(TK[vt]) || ''; }
  function datToken(vt, t) { if (t) localStorage.setItem(TK[vt], t); else localStorage.removeItem(TK[vt]); }

  function napScript(src) {
    return new Promise(function (ok, hong) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = hong; document.head.appendChild(s); });
  }
  var sanSang = DEMO ? napScript('du-lieu.js').then(function () { return napScript('demo-store.js'); })
    .then(function () { demoApi = X2Demo.moi(); }) : Promise.resolve();

  function goi(action, params) {
    var vt = action.split('.')[0];
    var req = { action: action, params: params || {}, token: token(vt) };
    var p = DEMO ? sanSang.then(function () { return demoApi.handle(req); })
      : fetch(X2_CONFIG.API_URL, { method: 'POST', body: JSON.stringify(req), redirect: 'follow' })
        .then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r.json(); });
    return p.then(function (res) {
      if (!res.ok) {
        if (res.dangNhap) { datToken(res.dangNhap, ''); }
        var e = new Error(res.error || 'Lỗi không xác định'); e.dangNhap = res.dangNhap; throw e;
      }
      return res.data;
    }, function (e) {
      if (e && e.message && /fetch|network/i.test(e.message)) throw new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
      throw e;
    });
  }

  /* ================= bang du lieu dung chung ================= */
  /* cfg: {cols:[{k,label,fmt(v,row)->html, so:true}], rows, tim:true, trang:50, ten:'xuat', onRow(row), tong:{k:true}} */
  function bang(el, cfg) {
    var st = { q: '', trang: 0, sx: null, nguoc: false };
    var n = cfg.trang || 50;
    function loc() {
      var rows = cfg.rows;
      if (st.q) {
        var q = st.q.toLowerCase();
        rows = rows.filter(function (r) { return cfg.cols.some(function (c) { return String(r[c.k] == null ? '' : r[c.k]).toLowerCase().indexOf(q) >= 0; }); });
      }
      if (st.sx) {
        var k = st.sx, d = st.nguoc ? -1 : 1;
        rows = rows.slice().sort(function (a, b) {
          var x = a[k], y = b[k];
          if (typeof x === 'number' || typeof y === 'number') return ((Number(x) || 0) - (Number(y) || 0)) * d;
          return String(x).localeCompare(String(y), 'vi', { numeric: true }) * d;
        });
      }
      return rows;
    }
    function ve() {
      var rows = loc(), tongTrang = Math.max(1, Math.ceil(rows.length / n));
      if (st.trang >= tongTrang) st.trang = tongTrang - 1;
      var hien = rows.slice(st.trang * n, st.trang * n + n);
      var h = '';
      if (cfg.tim !== false || cfg.ten) {
        h += '<div class="thanh-cong-cu">' + (cfg.tim !== false ? '<input type="search" placeholder="Tìm…" value="' + esc(st.q) + '">' : '') +
          (cfg.ten ? '<button type="button" class="btn phu nho" data-csv>Xuất Excel (CSV)</button>' : '') + '</div>';
      }
      h += '<div class="bang-wrap"><table><thead><tr>' + cfg.cols.map(function (c) {
        return '<th data-sx="' + c.k + '" class="' + (c.so ? 'so' : '') + '" style="cursor:pointer">' + esc(c.label) + (st.sx === c.k ? (st.nguoc ? ' ▾' : ' ▴') : '') + '</th>';
      }).join('') + '</tr></thead><tbody>';
      if (!hien.length) h += '<tr><td colspan="' + cfg.cols.length + '" class="muted">Chưa có dữ liệu.</td></tr>';
      hien.forEach(function (r, i) {
        h += '<tr data-i="' + (st.trang * n + i) + '"' + (cfg.onRow ? ' class="click"' : '') + '>' + cfg.cols.map(function (c) {
          var v = r[c.k];
          return '<td class="' + (c.so ? 'so' : c.nw ? 'nw' : '') + '">' + (c.fmt ? c.fmt(v, r) : c.so ? tien(v) : esc(v)) + '</td>';
        }).join('') + '</tr>';
      });
      h += '</tbody>';
      if (cfg.tong) {
        h += '<tfoot><tr>' + cfg.cols.map(function (c, j) {
          if (cfg.tong[c.k]) { var s = 0; rows.forEach(function (r) { s += Number(r[c.k]) || 0; }); return '<td class="so">' + (c.fmt === soLe ? soLe(s) : tien(s)) + '</td>'; }
          return '<td>' + (j === 0 ? 'Cộng (' + rows.length + ')' : '') + '</td>';
        }).join('') + '</tr></tfoot>';
      }
      h += '</table></div>';
      if (tongTrang > 1) h += '<div class="trang"><button type="button" class="btn phu nho" data-tr="-1">‹</button> Trang ' + (st.trang + 1) + '/' + tongTrang + ' · ' + rows.length + ' dòng <button type="button" class="btn phu nho" data-tr="1">›</button></div>';
      else h += '<div class="trang">' + rows.length + ' dòng</div>';
      el.innerHTML = h;
      var o = $('input[type=search]', el);
      if (o) o.addEventListener('input', function () { st.q = o.value; st.trang = 0; var pos = o.selectionStart; ve(); var o2 = $('input[type=search]', el); o2.focus(); o2.setSelectionRange(pos, pos); });
      $$('[data-sx]', el).forEach(function (th) { th.onclick = function () { var k = th.getAttribute('data-sx'); st.nguoc = st.sx === k ? !st.nguoc : false; st.sx = k; ve(); }; });
      $$('[data-tr]', el).forEach(function (b) { b.onclick = function () { st.trang = Math.max(0, st.trang + Number(b.getAttribute('data-tr'))); ve(); }; });
      var csv = $('[data-csv]', el); if (csv) csv.onclick = function () { xuatCSV(cfg.ten, cfg.cols, loc()); };
      if (cfg.onRow) $$('tbody tr[data-i]', el).forEach(function (tr) {
        tr.onclick = function (ev) { if (ev.target.closest('button,a')) return; cfg.onRow(rows[Number(tr.getAttribute('data-i'))]); };
      });
      if (cfg.sauKhiVe) cfg.sauKhiVe(el, rows);
    }
    var rows = cfg.rows;
    ve();
    return { ve: ve, datRows: function (r) { cfg.rows = r; rows = r; ve(); } };
  }
  function xuatCSV(ten, cols, rows) {
    function o(v) { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var s = '﻿' + cols.map(function (c) { return o(c.label); }).join(',') + '\n' +
      rows.map(function (r) { return cols.map(function (c) { return o(r[c.k]); }).join(','); }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' }));
    a.download = ten + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ================= hop thoai bieu mau ================= */
  var dlg = document.getElementById('dlg'), dlgForm = document.getElementById('dlgForm');
  /* moHop({tieuDe, fields:[{k,label,type,options,ro,rong}], dong, nutLuu, them(html), luu(giaTri)->Promise, xoa()->Promise}) */
  function moHop(o) {
    var d = o.dong || {};
    var h = '<h2 style="margin-top:0">' + esc(o.tieuDe) + '</h2>' + (o.truoc || '') + '<div class="form-grid">';
    o.fields.forEach(function (f) {
      var v = d[f.k] == null ? '' : d[f.k], id = 'f_' + f.k, ro = f.ro ? ' disabled' : '';
      var rong = f.type === 'textarea' || f.rong ? ' class="rong"' : '';
      h += '<div' + rong + '><label for="' + id + '">' + esc(f.label) + '</label>';
      if (f.type === 'select') {
        var opts = f.options.slice(); if (v !== '' && opts.indexOf(String(v)) < 0) opts.unshift(String(v));
        h += '<select id="' + id + '" name="' + f.k + '"' + ro + '>' + (v === '' ? '<option value=""></option>' : '') + opts.map(function (x) { return '<option' + (String(x) === String(v) ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
      } else if (f.type === 'textarea') {
        h += '<textarea id="' + id + '" name="' + f.k + '"' + ro + '>' + esc(v) + '</textarea>';
      } else {
        var t = f.type === 'number' || f.type === 'money' ? 'number" step="any' : f.type === 'date' ? 'date' : 'text';
        h += '<input id="' + id + '" name="' + f.k + '" type="' + t + '" value="' + esc(f.type === 'date' ? String(v).slice(0, 10) : v) + '"' + ro + '>';
      }
      h += '</div>';
    });
    h += '</div>' + (o.sau || '') + '<div class="dlg-loi"></div><div class="dlg-chan">' +
      (o.xoa ? '<button type="button" class="btn do" data-xoa style="margin-right:auto">Xóa</button>' : '') +
      '<button type="button" class="btn phu" data-huy>Đóng</button>' +
      (o.luu ? '<button type="submit" class="btn" data-luu>' + esc(o.nutLuu || 'Lưu') + '</button>' : '') + '</div>';
    dlgForm.innerHTML = h;
    $('[data-huy]', dlgForm).onclick = function () { dlg.close(); };
    function chay(p) {
      $$('.dlg-chan button', dlgForm).forEach(function (b) { b.disabled = true; });
      p.then(function () { dlg.close(); }, function (e) {
        $('.dlg-loi', dlgForm).innerHTML = loiHtml(e);
        $$('.dlg-chan button', dlgForm).forEach(function (b) { b.disabled = false; });
      });
    }
    dlgForm.onsubmit = function (ev) {
      ev.preventDefault();
      var g = Object.assign({}, d);
      o.fields.forEach(function (f) { if (f.ro) return; var el = dlgForm.elements[f.k]; if (el) g[f.k] = el.value; });
      chay(o.luu(g));
    };
    if (o.xoa) $('[data-xoa]', dlgForm).onclick = function () { if (confirm('Xóa bản ghi này?')) chay(o.xoa()); };
    if (o.sauKhiMo) o.sauKhiMo(dlgForm);
    dlg.showModal();
  }

  /* ================= dieu huong ================= */
  var trangHienTai = '';
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var phan = h.split('/'), r = phan[0];
    $$('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === r); });
    trangHienTai = h;
    window.scrollTo(0, 0);
    var fn = { '': trangChu, 'can-ho': canHo, 'cong-khai': congKhai, 'tra-cuu': traCuu, 'bqt': bqt }[r] || trangChu;
    app.innerHTML = '<p class="muted pad">Đang tải…</p>';
    Promise.resolve(fn(phan.slice(1))).catch(function (e) { app.innerHTML = loiHtml(e); });
  }
  window.addEventListener('hashchange', route);

  /* ================= TRANG CHU ================= */
  function trangChu() {
    return goi('public.trangChu').then(function (d) {
      var c = d.cauHinh, pa = d.phanAnh;
      if (c.tenToaNha) $('#tenToaNha').textContent = c.tenToaNha;
      var h = '<h1>' + esc(c.tenToaNha) + '</h1><div class="grid">' +
        '<a class="card tile" href="#/can-ho"><b>Căn hộ của tôi</b><span class="muted">Xem phí, công nợ, gửi phản ánh bằng mã căn và mã tra cứu.</span></a>' +
        '<a class="card tile" href="#/cong-khai"><b>Công khai</b><span class="muted">Thu chi, quỹ bảo trì, tỷ lệ thu phí, tình hình xử lý phản ánh.</span></a>' +
        '<a class="card tile" href="#/tra-cuu"><b>Tra cứu phản ánh</b><span class="muted">Nhập mã phản ánh để xem đã xử lý đến đâu.</span></a></div>';
      h += '<div class="grid" style="margin-bottom:16px">' +
        '<div class="stat"><div class="n">' + pa.tong + '</div><div class="l">Phản ánh đã nhận</div></div>' +
        '<div class="stat"><div class="n">' + pa.dangMo + '</div><div class="l">Đang xử lý</div></div>' +
        '<div class="stat ' + (pa.quaHan ? 'do' : 'xanh') + '"><div class="n">' + pa.quaHan + '</div><div class="l">Quá hạn</div></div>' +
        '<div class="stat"><div class="n">' + (pa.tyLeDungHan == null ? '—' : pa.tyLeDungHan + '%') + '</div><div class="l">Xử lý đúng hạn</div></div></div>';
      h += '<div class="card"><h2 style="margin-top:0">Thông báo</h2>' + (d.thongBao.length ? d.thongBao.map(veThongBao).join('') : '<p class="muted">Chưa có thông báo.</p>') + '</div>';
      h += '<div class="card"><h2 style="margin-top:0">Mức phí đang áp dụng</h2>' + veBangPhi(c) + '</div>';
      app.innerHTML = h;
    });
  }
  function veThongBao(t) {
    return '<div class="tb' + (t.ghim === 'Có' ? ' ghim' : '') + '"><b>' + esc(t.tieuDe) + '</b> ' +
      (t.ghim === 'Có' ? '<span class="tag cam">Ghim</span> ' : '') + (t.doiTuong && t.doiTuong !== 'Tất cả' ? '<span class="tag lam">' + esc(t.doiTuong) + '</span>' : '') +
      '<div class="muted nho">' + ngayVN(t.ngay) + (t.nguoi ? ' · ' + esc(t.nguoi) : '') + '</div><div class="nd">' + esc(t.noiDung) + '</div></div>';
  }
  function veBangPhi(c) {
    return '<table><tbody>' +
      '<tr><td>Phí dịch vụ căn hộ</td><td class="so">' + tien(c.donGiaDV) + ' đ/m²/tháng</td></tr>' +
      '<tr><td>Phí dịch vụ DVTM, nhà trẻ</td><td class="so">' + tien(c.donGiaDVTM) + ' đ/m²/tháng</td></tr>' +
      '<tr><td>Xe máy, xe máy điện (chiếc 1–2)</td><td class="so">' + tien(c.phiXeMay) + ' đ/xe/tháng</td></tr>' +
      '<tr><td>Xe máy từ chiếc thứ 3</td><td class="so">' + tien(c.phiXeMayTu3) + ' đ/xe/tháng</td></tr>' +
      '<tr><td>Ô tô</td><td class="so">' + tien(c.phiOto) + ' đ/xe/tháng</td></tr>' +
      '<tr><td>Xe đạp</td><td class="so">' + tien(c.phiXeDap) + ' đ/xe/tháng</td></tr></tbody></table>' +
      '<p class="muted nho">Hạn nộp: ngày ' + esc(c.ngayHanNop) + ' hằng tháng.' + (c.hotline ? ' Đường dây trực: <b>' + esc(c.hotline) + '</b>.' : '') + '</p>';
  }

  /* ================= TRA CUU PHAN ANH ================= */
  function traCuu(p) {
    var id = (p[0] || '').toUpperCase();
    app.innerHTML = '<h1>Tra cứu phản ánh</h1><div class="card"><form id="fTC" class="hang"><input name="id" placeholder="Mã phản ánh, ví dụ PA2612-001" value="' + esc(id) + '" style="flex:1 1 240px"><button class="btn">Tra cứu</button></form><div id="kqTC"></div></div>';
    $('#fTC').onsubmit = function (e) { e.preventDefault(); location.hash = '#/tra-cuu/' + encodeURIComponent(this.elements.id.value.trim()); };
    if (!id) return;
    return goi('public.traCuuPhanAnh', { id: id }).then(function (r) { $('#kqTC').innerHTML = vePhanAnh(r, false); },
      function (e) { $('#kqTC').innerHTML = loiHtml(e); });
  }
  function vePhanAnh(r, coNut) {
    return '<div class="card" style="margin-top:12px"><div class="hang giua"><b>' + esc(r.id) + '</b>' + tagTT(r.trangThai) + '</div>' +
      '<div class="muted nho">' + ngayVN(r.ngayGui) + ' · ' + esc(r.toa) + ' · ' + esc(r.khuVuc) + ' · ' + esc(r.loai) + ' · ' + tagTT(r.mucDo) + '</div>' +
      '<p style="white-space:pre-wrap">' + esc(r.moTa) + '</p>' +
      (r.anh && typeof r.anh === 'string' ? '<img class="anh-pa" src="' + esc(r.anh) + '" alt="Ảnh phản ánh" loading="lazy">' : '') +
      '<div class="nho">Hạn xử lý: <b>' + ngayVN(r.hanXuLy) + '</b>' + (r.quaHan ? ' <span class="tag do">Quá hạn</span>' : '') +
      ' · Đã ' + r.soNgay + ' ngày' + (r.ngayHoanThanh ? ' · Hoàn thành ' + ngayVN(r.ngayHoanThanh) : '') + '</div>' +
      (r.ketQua ? '<div class="ok" style="white-space:pre-wrap"><b>Kết quả xử lý:</b> ' + esc(r.ketQua) + '</div>' : '') +
      (r.danhGia ? '<div class="nho muted">Cư dân đánh giá: ' + esc(r.danhGia) + '</div>' : '') +
      (coNut && r.trangThai === 'Đã xử lý – chờ xác nhận' ? '<div class="hang" style="margin-top:10px"><button class="btn" data-xn="1" data-id="' + esc(r.id) + '">Xác nhận đã xử lý xong</button><button class="btn phu" data-xn="0" data-id="' + esc(r.id) + '">Chưa đạt, mở lại</button></div>' : '') +
      '</div>';
  }

  /* ================= CAN HO CUA TOI ================= */
  function canHo() {
    if (!token('cudan')) return dangNhapCuDan();
    return goi('cudan.thongTin').then(veCanHo, function (e) { if (e.dangNhap) return dangNhapCuDan(e.message); throw e; });
  }
  function dangNhapCuDan(thongBao) {
    app.innerHTML = '<div class="card hop-dang-nhap"><h1>Căn hộ của tôi</h1>' + (thongBao ? loiHtml(thongBao) : '') +
      '<form id="fDN"><label>Mã căn</label><input name="ma" placeholder="Ví dụ: CT2-1806" autocomplete="username" required>' +
      '<label>Mã tra cứu</label><input name="mt" placeholder="6 ký tự trong phiếu BQT phát" autocomplete="current-password" required style="text-transform:uppercase">' +
      '<div id="dnLoi"></div><button class="btn" style="margin-top:14px;width:100%">Đăng nhập</button></form>' +
      '<p class="muted nho">Mỗi căn hộ có một mã tra cứu riêng do Ban quản trị phát. Mất mã: liên hệ BQT để cấp lại (mã cũ hết hiệu lực).</p></div>';
    $('#fDN').onsubmit = function (e) {
      e.preventDefault(); var f = this, b = $('button', f); b.disabled = true;
      goi('dangNhap.canHo', { ma: f.elements.ma.value, maTraCuu: f.elements.mt.value }).then(function (d) {
        datToken('cudan', d.token); route();
      }, function (er) { b.disabled = false; $('#dnLoi').innerHTML = loiHtml(er); });
    };
  }
  function veCanHo(d) {
    var c = d.canHo, cf = d.cauHinh;
    var h = '<div class="hang giua"><h1>Căn hộ ' + esc(c.ma) + '</h1><button class="btn phu nho" id="thoat">Đăng xuất</button></div>';
    h += '<div class="grid" style="margin-bottom:16px">' +
      '<div class="stat"><div class="n">' + soLe(c.dienTich) + ' m²</div><div class="l">Diện tích tính phí</div></div>' +
      '<div class="stat"><div class="n">' + (c.xeMay || 0) + ' · ' + (c.oto || 0) + ' · ' + (c.xeDap || 0) + '</div><div class="l">Xe máy · ô tô · xe đạp đăng ký</div></div>' +
      '<div class="stat ' + (d.tongNo > 0 ? 'do' : 'xanh') + '"><div class="n">' + tien(d.tongNo) + ' đ</div><div class="l">Còn phải nộp</div></div></div>';
    h += '<p class="muted nho">Nguồn diện tích: ' + esc(c.nguonDT) + '. Thông tin sai, liên hệ BQT để điều chỉnh.</p>';
    if (d.tongNo > 0 && cf.taiKhoanNhanTien) {
      h += '<div class="card"><b>Chuyển khoản:</b> ' + esc(cf.taiKhoanNhanTien) + '<br>Nội dung chuyển khoản: <b>' + esc(c.ma) + ' ' + esc(d.hoaDon.filter(function (x) { return x.conNo > 0; }).map(function (x) { return kyVN(x.ky); }).join(' ')) + '</b></div>';
    }
    h += '<div class="tabs" id="tabsCH"><a href="" data-t="hd" class="on">Phí và hóa đơn</a><a href="" data-t="pa">Phản ánh (' + d.phanAnh.length + ')</a><a href="" data-t="tb">Thông báo</a></div><div id="ndCH"></div>';
    app.innerHTML = h;
    $('#thoat').onclick = function () { datToken('cudan', ''); route(); };
    function tab(t) {
      $$('#tabsCH a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-t') === t); });
      var nd = $('#ndCH');
      if (t === 'hd') {
        nd.innerHTML = '<div id="bHD"></div><h2>Lịch sử nộp tiền</h2><div id="bTT"></div>';
        bang($('#bHD'), { tim: false, rows: d.hoaDon, cols: [
          { k: 'ky', label: 'Kỳ', fmt: kyVN }, { k: 'tienDV', label: 'Phí dịch vụ', so: true },
          { k: 'tienXe', label: 'Gửi xe', so: true, fmt: function (v, r) { return tien((r.tienXeMay || 0) + (r.tienOto || 0) + (r.tienXeDap || 0)); } },
          { k: 'khac', label: 'Khác', so: true }, { k: 'tong', label: 'Tổng', so: true }, { k: 'daThu', label: 'Đã nộp', so: true },
          { k: 'conNo', label: 'Còn nợ', so: true }, { k: 'trangThai', label: 'Trạng thái', fmt: tagTT }] });
        bang($('#bTT'), { tim: false, rows: d.thanhToan, cols: [
          { k: 'ngay', label: 'Ngày', fmt: ngayVN }, { k: 'ky', label: 'Kỳ', fmt: kyVN }, { k: 'soTien', label: 'Số tiền', so: true },
          { k: 'hinhThuc', label: 'Hình thức' }, { k: 'id', label: 'Số phiếu' }] });
      } else if (t === 'pa') {
        nd.innerHTML = '<div class="card"><h2 style="margin-top:0">Gửi phản ánh mới</h2><form id="fPA"><div class="form-grid">' +
          '<div><label>Khu vực</label><select name="khuVuc" required><option value=""></option>' + cf.KHU_VUC.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
          '<div><label>Loại việc</label><select name="loai" required><option value=""></option>' + cf.LOAI_PA.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
          '<div><label>Mức độ</label><select name="mucDo">' + cf.MUC_DO.map(function (x) { return '<option' + (x === 'Thường' ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
          '<div class="rong"><label>Mô tả (vị trí cụ thể, từ khi nào, ảnh hưởng ra sao)</label><textarea name="moTa" required minlength="10" maxlength="2000"></textarea></div>' +
          '<div class="rong"><label>Ảnh (không bắt buộc)</label><input type="file" name="anh" accept="image/*"></div></div>' +
          '<p class="muted nho">Phản ánh khu vực chung được công khai (không kèm số căn). Phản ánh trong căn hộ chỉ BQT và căn hộ của bạn xem được.</p>' +
          '<div id="paKQ"></div><button class="btn">Gửi phản ánh</button></form></div><div id="dsPA">' +
          (d.phanAnh.length ? d.phanAnh.map(function (r) { return vePhanAnh(r, true); }).join('') : '<p class="muted">Căn hộ chưa gửi phản ánh nào.</p>') + '</div>';
        $('#fPA').onsubmit = function (e) {
          e.preventDefault(); var f = this, b = $('button', f); b.disabled = true;
          var file = f.elements.anh.files[0];
          (file ? thuNhoAnh(file) : Promise.resolve('')).then(function (anh) {
            return goi('cudan.guiPhanAnh', { khuVuc: f.elements.khuVuc.value, loai: f.elements.loai.value, mucDo: f.elements.mucDo.value, moTa: f.elements.moTa.value, anh: anh });
          }).then(function (r) {
            toast('Đã gửi phản ánh ' + r.id);
            return goi('cudan.thongTin').then(function (d2) { d = d2; tab('pa'); $('#paKQ').innerHTML = '<div class="ok">Đã nhận phản ánh <b>' + esc(r.id) + '</b>. Hạn xử lý: ' + ngayVN(r.hanXuLy) + '. Lưu mã này để tra cứu.</div>'; });
          }).catch(function (er) { b.disabled = false; $('#paKQ').innerHTML = loiHtml(er); });
        };
        $$('[data-xn]', nd).forEach(function (bt) {
          bt.onclick = function () {
            var hl = bt.getAttribute('data-xn') === '1';
            var gc = hl ? '' : prompt('Còn tồn tại gì? (ghi ngắn gọn)');
            if (!hl && gc === null) return;
            bt.disabled = true;
            goi('cudan.xacNhan', { id: bt.getAttribute('data-id'), haiLong: hl, ghiChu: gc || '' })
              .then(function () { return goi('cudan.thongTin'); }).then(function (d2) { d = d2; tab('pa'); toast(hl ? 'Đã xác nhận hoàn thành' : 'Đã mở lại phản ánh'); })
              .catch(function (er) { bt.disabled = false; toast(er.message); });
          };
        });
      } else {
        nd.innerHTML = '<div class="card">' + (d.thongBao.length ? d.thongBao.map(veThongBao).join('') : '<p class="muted">Chưa có thông báo.</p>') + '</div>';
      }
    }
    $$('#tabsCH a').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); tab(a.getAttribute('data-t')); }; });
    tab('hd');
  }
  function thuNhoAnh(file) {
    return new Promise(function (ok, hong) {
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1280, w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h));
          var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          ok(cv.toDataURL('image/jpeg', 0.75));
        };
        img.onerror = function () { hong(new Error('Không đọc được ảnh.')); };
        img.src = r.result;
      };
      r.onerror = function () { hong(new Error('Không đọc được tệp.')); };
      r.readAsDataURL(file);
    });
  }

  /* ================= CONG KHAI ================= */
  function congKhai(p) {
    var t = p[0] || 'quy';
    return goi('public.congKhai').then(function (d) {
      var tabs = [['quy', 'Quỹ và thu chi'], ['phi', 'Tỷ lệ thu phí'], ['pa', 'Phản ánh'], ['bt', 'Kế hoạch bảo trì'], ['gia', 'Mức phí']];
      app.innerHTML = '<h1>Công khai</h1><div class="tabs">' + tabs.map(function (x) { return '<a href="#/cong-khai/' + x[0] + '"' + (x[0] === t ? ' class="on"' : '') + '>' + x[1] + '</a>'; }).join('') + '</div><div id="nd"></div>';
      var nd = $('#nd');
      if (t === 'quy') {
        nd.innerHTML = '<div class="grid" style="margin-bottom:16px">' + d.soDu.map(function (q) {
          return '<div class="stat"><div class="l">' + esc(q.quy) + (q.quy === 'Quỹ bảo trì' ? ' – ' + esc(q.khoi) : '') + '</div><div class="n">' + tien(q.conLai) + '</div><div class="l">Thu ' + tien(q.thu) + ' · Chi ' + tien(q.chi) + '</div></div>';
        }).join('') + '</div><div class="hang" style="margin-bottom:10px"><label style="margin:0">Quỹ</label><select id="locQuy" style="width:auto"><option value="">Tất cả</option><option>Phí dịch vụ</option><option>Quỹ bảo trì</option><option>Khác</option></select></div><div id="bTC"></div>';
        var cols = [{ k: 'ngay', label: 'Ngày', fmt: ngayVN }, { k: 'loai', label: 'Thu/Chi', fmt: function (v) { return '<span class="tag ' + (v === 'Thu' ? 'xanh' : 'cam') + '">' + v + '</span>'; } },
          { k: 'quy', label: 'Quỹ', nw: 1 }, { k: 'khoi', label: 'Khối' }, { k: 'hangMuc', label: 'Hạng mục' }, { k: 'noiDung', label: 'Nội dung' },
          { k: 'soTien', label: 'Số tiền (đ)', so: true }, { k: 'chungTu', label: 'Chứng từ', fmt: lienKet }, { k: 'canCu', label: 'Căn cứ' }];
        var b = bang($('#bTC'), { rows: d.thuChi, cols: cols, ten: 'thu-chi-x2' });
        $('#locQuy').onchange = function () { var v = this.value; b.datRows(d.thuChi.filter(function (r) { return !v || r.quy === v; })); };
      } else if (t === 'phi') {
        nd.innerHTML = d.phi.length ? d.phi.map(function (k) {
          return '<div class="card"><h2 style="margin-top:0">Kỳ ' + kyVN(k.ky) + ' — đã thu ' + tyLe(k.tong.daThu, k.tong.phaiThu) + '</h2><table><thead><tr><th>Tòa</th><th class="so">Số căn</th><th class="so">Phải thu</th><th class="so">Đã thu</th><th class="so">Tỷ lệ</th><th class="so">Số căn còn nợ</th></tr></thead><tbody>' +
            Object.keys(k.toa).sort().map(function (t2) { var x = k.toa[t2]; return '<tr><td>' + t2 + '</td><td class="so">' + x.soCan + '</td><td class="so">' + tien(x.phaiThu) + '</td><td class="so">' + tien(x.daThu) + '</td><td class="so">' + tyLe(x.daThu, x.phaiThu) + '</td><td class="so">' + x.conNo + '</td></tr>'; }).join('') +
            '</tbody><tfoot><tr><td>Cộng</td><td class="so">' + k.tong.soCan + '</td><td class="so">' + tien(k.tong.phaiThu) + '</td><td class="so">' + tien(k.tong.daThu) + '</td><td class="so">' + tyLe(k.tong.daThu, k.tong.phaiThu) + '</td><td class="so">' + k.tong.conNo + '</td></tr></tfoot></table></div>';
        }).join('') : '<p class="muted">Chưa lập kỳ phí nào.</p>';
      } else if (t === 'pa') {
        var tk = d.thongKePA;
        nd.innerHTML = '<div class="grid" style="margin-bottom:16px">' +
          '<div class="stat"><div class="n">' + tk.tong + '</div><div class="l">Tổng phản ánh</div></div>' +
          '<div class="stat"><div class="n">' + tk.dangMo + '</div><div class="l">Đang mở</div></div>' +
          '<div class="stat ' + (tk.quaHan ? 'do' : 'xanh') + '"><div class="n">' + tk.quaHan + '</div><div class="l">Quá hạn</div></div>' +
          '<div class="stat"><div class="n">' + (tk.soNgayTB == null ? '—' : tk.soNgayTB) + '</div><div class="l">Số ngày xử lý trung bình</div></div>' +
          '<div class="stat"><div class="n">' + (tk.tyLeDungHan == null ? '—' : tk.tyLeDungHan + '%') + '</div><div class="l">Hoàn thành đúng hạn</div></div></div><div id="bPA"></div>';
        bang($('#bPA'), { rows: d.phanAnh, ten: 'phan-anh-x2', onRow: function (r) { location.hash = '#/tra-cuu/' + r.id; }, cols: [
          { k: 'id', label: 'Mã' }, { k: 'ngayGui', label: 'Ngày gửi', fmt: ngayVN }, { k: 'toa', label: 'Tòa' }, { k: 'khuVuc', label: 'Khu vực' },
          { k: 'loai', label: 'Loại' }, { k: 'mucDo', label: 'Mức độ', fmt: tagTT }, { k: 'trangThai', label: 'Trạng thái', fmt: function (v, r) { return tagTT(v) + (r.quaHan ? ' <span class="tag do">Quá hạn</span>' : ''); } },
          { k: 'soNgay', label: 'Số ngày', so: true, fmt: function (v) { return v; } }] });
      } else if (t === 'bt') {
        nd.innerHTML = '<div id="bBT"></div>';
        bang($('#bBT'), { rows: d.keHoachBT, ten: 'ke-hoach-bao-tri', tong: { duToan: 1 }, cols: [
          { k: 'nam', label: 'Năm', fmt: function (v) { return v; } }, { k: 'khoi', label: 'Khối' }, { k: 'hangMuc', label: 'Hạng mục' },
          { k: 'duToan', label: 'Dự toán (đ)', so: true }, { k: 'trangThai', label: 'Trạng thái', fmt: tagTT }, { k: 'canCu', label: 'Căn cứ' }, { k: 'ghiChu', label: 'Ghi chú' }] });
      } else {
        nd.innerHTML = '<div class="card">' + veBangPhi(d.cauHinh) + '</div>';
      }
    });
  }
  function lienKet(v) { v = String(v || ''); return /^https?:\/\//.test(v) ? '<a href="' + esc(v) + '" target="_blank" rel="noopener">Xem</a>' : esc(v); }

  /* ================= BAN QUAN TRI ================= */
  var BQT_TABS = [['tq', 'Tổng quan'], ['phi', 'Phí và thu tiền'], ['pa', 'Phản ánh'], ['canho', 'Căn hộ'], ['thuchi', 'Thu chi và quỹ'],
    ['bt', 'Kế hoạch bảo trì'], ['tb', 'Thông báo'], ['ma', 'Mã tra cứu'], ['cauhinh', 'Cấu hình'], ['nhatky', 'Nhật ký']];
  function bqt(p) {
    if (!token('bqt')) return dangNhapBQT();
    var t = p[0] || 'tq';
    app.innerHTML = '<div class="hang giua"><h1>Ban quản trị</h1><button class="btn phu nho khong-in" id="thoat">Đăng xuất</button></div><div class="tabs khong-in">' +
      BQT_TABS.map(function (x) { return '<a href="#/bqt/' + x[0] + '"' + (x[0] === t ? ' class="on"' : '') + '>' + x[1] + '</a>'; }).join('') + '</div><div id="nd"><p class="muted">Đang tải…</p></div>';
    $('#thoat').onclick = function () { datToken('bqt', ''); route(); };
    var fn = { tq: bqtTongQuan, phi: bqtPhi, pa: bqtPhanAnh, canho: bqtCanHo, thuchi: bqtThuChi, bt: bqtKeHoach, tb: bqtThongBao, ma: bqtMa, cauhinh: bqtCauHinh, nhatky: bqtNhatKy }[t] || bqtTongQuan;
    return Promise.resolve(fn($('#nd'), p.slice(1))).catch(function (e) {
      if (e.dangNhap) return dangNhapBQT(e.message);
      $('#nd').innerHTML = loiHtml(e);
    });
  }
  function dangNhapBQT(thongBao) {
    app.innerHTML = '<div class="card hop-dang-nhap"><h1>Ban quản trị</h1>' + (thongBao ? loiHtml(thongBao) : '') +
      '<form id="fDN"><label>Tên người dùng (ghi vào nhật ký)</label><input name="ten" required autocomplete="username" value="' + esc(localStorage.getItem('x2_ten') || '') + '">' +
      '<label>Mật khẩu</label><input name="mk" type="password" required autocomplete="current-password"><div id="dnLoi"></div>' +
      '<button class="btn" style="margin-top:14px;width:100%">Đăng nhập</button></form></div>';
    $('#fDN').onsubmit = function (e) {
      e.preventDefault(); var f = this, b = $('button', f); b.disabled = true;
      goi('dangNhap.bqt', { ten: f.elements.ten.value, matKhau: f.elements.mk.value }).then(function (d) {
        datToken('bqt', d.token); localStorage.setItem('x2_ten', d.ten); route();
      }, function (er) { b.disabled = false; $('#dnLoi').innerHTML = loiHtml(er); });
    };
  }
  function lamMoi() { route(); }

  function bqtTongQuan(nd) {
    return goi('bqt.tongQuan').then(function (d) {
      var tk = d.thongKePA, kyMoi = d.phi[0];
      var h = '<div class="grid" style="margin-bottom:16px">' +
        '<div class="stat"><div class="n">' + d.canHo.reduce(function (s, x) { return s + x.soCan; }, 0) + '</div><div class="l">Căn / ô trong sổ (' + d.canHo.reduce(function (s, x) { return s + x.tinhPhi; }, 0) + ' tính phí)</div></div>' +
        '<div class="stat ' + (d.tongNo ? 'do' : 'xanh') + '"><div class="n">' + tien(d.tongNo) + '</div><div class="l">Tổng công nợ (' + d.soCanNo + ' căn)</div></div>' +
        '<div class="stat"><div class="n">' + (kyMoi ? tyLe(kyMoi.tong.daThu, kyMoi.tong.phaiThu) : '—') + '</div><div class="l">Tỷ lệ thu kỳ ' + (kyMoi ? kyVN(kyMoi.ky) : '') + '</div></div>' +
        '<div class="stat"><div class="n">' + tk.dangMo + '</div><div class="l">Phản ánh đang mở</div></div>' +
        '<div class="stat ' + (tk.quaHan ? 'do' : 'xanh') + '"><div class="n">' + tk.quaHan + '</div><div class="l">Phản ánh quá hạn</div></div></div>';
      h += '<h2>Sổ căn hộ theo tòa</h2><div id="bCH"></div><h2>Phản ánh đang mở</h2><div id="bPA"></div><h2>Căn còn nợ nhiều nhất</h2><div id="bNo"></div><h2>Số dư các quỹ</h2><div id="bQ"></div>';
      nd.innerHTML = h;
      bang($('#bCH'), { tim: false, rows: d.canHo, tong: { soCan: 1, dienTich: 1, tinhPhi: 1, chuaXD: 1 }, cols: [{ k: 'toa', label: 'Tòa' }, { k: 'soCan', label: 'Số căn / ô', so: true },
        { k: 'dienTich', label: 'Diện tích (m²)', so: true, fmt: soLe }, { k: 'tinhPhi', label: 'Đang tính phí', so: true }, { k: 'chuaXD', label: 'Chưa xác định chủ', so: true }] });
      bang($('#bPA'), { tim: false, rows: d.phanAnhMo, trang: 15, onRow: function (r) { suaPhanAnh(r.id); }, cols: [{ k: 'id', label: 'Mã' }, { k: 'ngayGui', label: 'Ngày', fmt: ngayVN }, { k: 'toa', label: 'Tòa' },
        { k: 'loai', label: 'Loại' }, { k: 'mucDo', label: 'Mức độ', fmt: tagTT }, { k: 'trangThai', label: 'Trạng thái', fmt: tagTT },
        { k: 'hanXuLy', label: 'Hạn', fmt: function (v, r) { return ngayVN(v) + (r.quaHan ? ' <span class="tag do">Quá hạn</span>' : ''); } }] });
      bang($('#bNo'), { tim: false, rows: d.congNo, trang: 20, cols: [{ k: 'ma', label: 'Căn' }, { k: 'toa', label: 'Tòa' }, { k: 'soKy', label: 'Số kỳ nợ', so: true }, { k: 'tien', label: 'Số tiền', so: true }] });
      bang($('#bQ'), { tim: false, rows: d.soDu, cols: [{ k: 'quy', label: 'Quỹ' }, { k: 'khoi', label: 'Khối' }, { k: 'thu', label: 'Thu', so: true }, { k: 'chi', label: 'Chi', so: true }, { k: 'conLai', label: 'Còn lại', so: true }] });
    });
  }

  /* ---- Phi va thu tien ---- */
  function bqtPhi(nd, p) {
    var kyChon = decodeURIComponent(p[0] || '');
    return goi('bqt.danhSach', { bang: 'HoaDon', ky: kyChon || '__' }).then(function (d0) {
      var dsKy = d0.dsKy;
      if (!kyChon && dsKy.length) { location.replace('#/bqt/phi/' + dsKy[0]); return; }
      return goi('bqt.danhSach', { bang: 'HoaDon', ky: kyChon }).then(function (d) {
        var rows = d.rows;
        var h = '<div class="card khong-in"><div class="hang"><label style="margin:0">Kỳ</label><select id="kySel" style="width:auto">' +
          (dsKy.length ? dsKy.map(function (k) { return '<option value="' + k + '"' + (k === kyChon ? ' selected' : '') + '>' + kyVN(k) + '</option>'; }).join('') : '<option value="">(chưa có)</option>') + '</select>' +
          '<span style="flex:1"></span><input id="kyMoi" type="month" value="' + kyHienTai() + '" style="width:auto"><label style="margin:0;font-weight:400"><input type="checkbox" id="ghiDe" style="width:auto"> Tính lại kỳ đã có</label>' +
          '<button class="btn" id="lapKy">Lập kỳ phí</button></div><p class="muted nho" style="margin-bottom:0">Lập kỳ phí tạo hóa đơn cho mọi căn có "Tính phí = Có", theo diện tích, số xe trong sổ căn hộ và đơn giá trong Cấu hình. "Tính lại" giữ nguyên số đã thu.</p></div>';
        if (kyChon) {
          var tong = rows.reduce(function (s, r) { return s + r.tong; }, 0), da = rows.reduce(function (s, r) { return s + Math.min(r.daThu, r.tong); }, 0);
          h += '<div class="grid" style="margin-bottom:14px"><div class="stat"><div class="n">' + tien(tong) + '</div><div class="l">Phải thu kỳ ' + kyVN(kyChon) + '</div></div>' +
            '<div class="stat xanh"><div class="n">' + tien(da) + '</div><div class="l">Đã thu (' + tyLe(da, tong) + ')</div></div>' +
            '<div class="stat do"><div class="n">' + tien(tong - da) + '</div><div class="l">Còn nợ (' + rows.filter(function (r) { return r.conNo > 0; }).length + ' căn)</div></div></div>' +
            '<div class="hang khong-in" style="margin-bottom:10px"><select id="locToa" style="width:auto"><option value="">Mọi tòa</option><option>CT1</option><option>CT2</option><option>CT3</option></select>' +
            '<select id="locTT" style="width:auto"><option value="">Mọi trạng thái</option><option>Chưa đóng</option><option>Đóng một phần</option><option>Đã đóng đủ</option><option>Trả thừa</option></select>' +
            '<button class="btn phu" id="inTB">In thông báo phí (căn còn nợ)</button><button class="btn phu" id="soThu">Sổ thu</button></div><div id="bHD"></div>';
        }
        nd.innerHTML = h;
        $('#kySel').onchange = function () { location.hash = '#/bqt/phi/' + this.value; };
        $('#lapKy').onclick = function () {
          var ky = $('#kyMoi').value, b = this;
          if (!ky) return toast('Chọn kỳ');
          if (!confirm('Lập kỳ phí ' + kyVN(ky) + '?')) return;
          b.disabled = true;
          goi('bqt.lapKyPhi', { ky: ky, ghiDe: $('#ghiDe').checked }).then(function (r) {
            toast('Tạo ' + r.taoMoi + ' hóa đơn, tính lại ' + r.tinhLai);
            if (location.hash === '#/bqt/phi/' + ky) route(); else location.hash = '#/bqt/phi/' + ky;
          }, function (e) { b.disabled = false; toast(e.message); });
        };
        if (!kyChon) return;
        var cols = [{ k: 'ma', label: 'Căn' }, { k: 'dienTich', label: 'DT (m²)', so: true, fmt: soLe }, { k: 'tienDV', label: 'Phí DV', so: true },
          { k: 'tienXe', label: 'Gửi xe', so: true, fmt: function (v, r) { return tien(r.tienXeMay + r.tienOto + r.tienXeDap); } },
          { k: 'khac', label: 'Khác', so: true }, { k: 'tong', label: 'Tổng', so: true }, { k: 'daThu', label: 'Đã thu', so: true },
          { k: 'conNo', label: 'Còn nợ', so: true }, { k: 'trangThai', label: 'Trạng thái', fmt: tagTT },
          { k: '_', label: '', fmt: function (v, r) { return '<button class="btn nho" data-thu="' + esc(r.ma) + '">Thu tiền</button>'; } }];
        var b = bang($('#bHD'), { rows: rows, cols: cols, ten: 'hoa-don-' + kyChon, tong: { tienDV: 1, khac: 1, tong: 1, daThu: 1, conNo: 1 },
          onRow: function (r) { suaHoaDon(r); },
          sauKhiVe: function (el) { $$('[data-thu]', el).forEach(function (bt) { bt.onclick = function () { thuTien(rows.filter(function (r) { return r.ma === bt.getAttribute('data-thu'); })[0]); }; }); } });
        function loc() { var t = $('#locToa').value, s = $('#locTT').value; b.datRows(rows.filter(function (r) { return (!t || r.toa === t) && (!s || r.trangThai === s); })); }
        $('#locToa').onchange = loc; $('#locTT').onchange = loc;
        $('#inTB').onclick = function () { inThongBaoPhi(kyChon, rows.filter(function (r) { return r.conNo > 0 && (!$('#locToa').value || r.toa === $('#locToa').value); })); };
        $('#soThu').onclick = function () { soThu(kyChon); };
      });
    });
  }
  function thuTien(r) {
    moHop({ tieuDe: 'Thu tiền ' + r.ma + ' – kỳ ' + kyVN(r.ky),
      truoc: '<p>Tổng phải thu <b>' + tien(r.tong) + '</b> · đã thu <b>' + tien(r.daThu) + '</b> · còn nợ <b>' + tien(r.conNo) + '</b></p>',
      fields: [{ k: 'soTien', label: 'Số tiền (đ)', type: 'money' }, { k: 'ngay', label: 'Ngày nhận', type: 'date' },
        { k: 'hinhThuc', label: 'Hình thức', type: 'select', options: ['Chuyển khoản', 'Tiền mặt'] }, { k: 'ghiChu', label: 'Ghi chú (mã giao dịch ngân hàng…)', type: 'text', rong: true }],
      dong: { soTien: Math.max(r.conNo, 0), ngay: new Date().toISOString().slice(0, 10), hinhThuc: 'Chuyển khoản' }, nutLuu: 'Ghi thu',
      luu: function (g) { return goi('bqt.ghiThu', { ma: r.ma, ky: r.ky, soTien: g.soTien, ngay: g.ngay, hinhThuc: g.hinhThuc, ghiChu: g.ghiChu }).then(function () { toast('Đã ghi thu ' + tien(g.soTien) + ' đ – ' + r.ma); lamMoi(); }); } });
  }
  function suaHoaDon(r) {
    var f = S.HoaDon.fields.map(function (x) { return Object.assign({}, x, { ro: ['khac', 'ghiChu', 'tienDV', 'tienXeMay', 'tienOto', 'tienXeDap'].indexOf(x.k) < 0 }); });
    moHop({ tieuDe: 'Hóa đơn ' + r.ma + ' – ' + kyVN(r.ky), fields: f, dong: r,
      sau: '<p class="muted nho">Chỉ sửa được các khoản tiền và ghi chú. Muốn sửa diện tích / số xe: sửa sổ căn hộ rồi "Tính lại kỳ đã có".</p>',
      luu: function (g) { return goi('bqt.luu', { bang: 'HoaDon', dong: g }).then(function () { toast('Đã lưu'); lamMoi(); }); } });
  }
  function soThu(ky) {
    goi('bqt.danhSach', { bang: 'ThanhToan' }).then(function (d) {
      var rows = d.rows.filter(function (r) { return r.ky === ky; });
      moHop({ tieuDe: 'Sổ thu kỳ ' + kyVN(ky), fields: [], truoc: '<div id="bST"></div>' });
      bang($('#bST'), { rows: rows, ten: 'so-thu-' + ky, tong: { soTien: 1 }, cols: [{ k: 'ngay', label: 'Ngày', fmt: ngayVN }, { k: 'ma', label: 'Căn' },
        { k: 'soTien', label: 'Số tiền', so: true }, { k: 'hinhThuc', label: 'Hình thức' }, { k: 'nguoiGhi', label: 'Người ghi' }, { k: 'ghiChu', label: 'Ghi chú' },
        { k: 'huy', label: '', fmt: function (v, r) { return v === 'Có' ? '<span class="tag do">Đã hủy</span>' : '<button class="btn nho do" data-huy="' + esc(r.id) + '">Hủy</button>'; } }],
        sauKhiVe: function (el) {
          $$('[data-huy]', el).forEach(function (b) {
            b.onclick = function () {
              var ly = prompt('Lý do hủy phiếu thu (ghi vào nhật ký):'); if (!ly) return;
              goi('bqt.huyThu', { id: b.getAttribute('data-huy'), lyDo: ly }).then(function () { dlg.close(); toast('Đã hủy phiếu'); lamMoi(); }, function (e) { toast(e.message); });
            };
          });
        } });
    }, function (e) { toast(e.message); });
  }
  function inThongBaoPhi(ky, rows) {
    goi('public.trangChu').then(function (d) {
      var c = d.cauHinh, w = window.open('', '_blank');
      if (!w) return toast('Trình duyệt chặn cửa sổ in.');
      var the = rows.map(function (r) {
        return '<div class="p"><h3>THÔNG BÁO PHÍ KỲ ' + kyVN(ky) + '</h3><div>Căn hộ: <b>' + esc(r.ma) + '</b> — Diện tích ' + soLe(r.dienTich) + ' m²</div><table>' +
          '<tr><td>Phí dịch vụ (' + tien(r.donGia) + ' đ/m²)</td><td>' + tien(r.tienDV) + '</td></tr>' +
          (r.tienXeMay ? '<tr><td>Xe máy (' + r.xeMay + ')</td><td>' + tien(r.tienXeMay) + '</td></tr>' : '') +
          (r.tienOto ? '<tr><td>Ô tô (' + r.oto + ')</td><td>' + tien(r.tienOto) + '</td></tr>' : '') +
          (r.tienXeDap ? '<tr><td>Xe đạp (' + r.xeDap + ')</td><td>' + tien(r.tienXeDap) + '</td></tr>' : '') +
          (r.khac ? '<tr><td>Khoản khác' + (r.ghiChu ? ' (' + esc(r.ghiChu) + ')' : '') + '</td><td>' + tien(r.khac) + '</td></tr>' : '') +
          '<tr><td>Đã nộp</td><td>' + tien(r.daThu) + '</td></tr><tr class="t"><td>CÒN PHẢI NỘP</td><td>' + tien(r.conNo) + ' đ</td></tr></table>' +
          '<div class="n">Hạn nộp: ngày ' + esc(c.ngayHanNop) + ' · ' + (c.taiKhoanNhanTien ? 'CK: ' + esc(c.taiKhoanNhanTien) + ' · ' : '') + 'Nội dung CK: <b>' + esc(r.ma) + ' ' + kyVN(ky) + '</b></div>' +
          '<div class="n">Tra cứu trực tuyến: ' + esc(location.origin + location.pathname) + ' (mã căn + mã tra cứu)</div></div>';
      }).join('');
      w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Thông báo phí ' + kyVN(ky) + '</title><style>body{font:13px/1.4 Arial,sans-serif;margin:0}.wrap{display:grid;grid-template-columns:1fr 1fr}' +
        '.p{border:1px dashed #888;padding:10px 14px;page-break-inside:avoid}h3{margin:0 0 6px;font-size:14px}table{width:100%;border-collapse:collapse;margin:6px 0}td{padding:2px 0}td+td{text-align:right}.t td{border-top:1px solid #000;font-weight:bold}.n{font-size:11px;color:#333}</style></head><body><div class="wrap">' + the + '</div><script>window.print()<\/script></body></html>');
      w.document.close();
    });
  }

  /* ---- Phan anh ---- */
  function bqtPhanAnh(nd) {
    return goi('bqt.danhSach', { bang: 'PhanAnh' }).then(function (d) {
      var hn = new Date().toISOString().slice(0, 10);
      var rows = d.rows.map(function (r) { r.quaHan = ['Hoàn thành', 'Không thuộc phạm vi', 'Đã xử lý – chờ xác nhận'].indexOf(r.trangThai) < 0 && r.hanXuLy && r.hanXuLy < hn; return r; })
        .sort(function (a, b) { return String(b.ngayGui).localeCompare(String(a.ngayGui)); });
      nd.innerHTML = '<div class="hang" style="margin-bottom:10px"><select id="locTT" style="width:auto"><option value="mo">Đang mở</option><option value="">Tất cả</option>' + X2.TT_PA.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select>' +
        '<select id="locToa" style="width:auto"><option value="">Mọi tòa</option><option>CT1</option><option>CT2</option><option>CT3</option></select></div><div id="bPA"></div>';
      var b = bang($('#bPA'), { rows: [], ten: 'phan-anh', onRow: function (r) { suaPhanAnh(r.id, rows); }, cols: [
        { k: 'id', label: 'Mã' }, { k: 'ngayGui', label: 'Ngày gửi', fmt: ngayVN }, { k: 'ma', label: 'Căn' }, { k: 'khuVuc', label: 'Khu vực' },
        { k: 'loai', label: 'Loại' }, { k: 'moTa', label: 'Mô tả', fmt: function (v) { v = String(v || ''); return esc(v.length > 80 ? v.slice(0, 80) + '…' : v); } },
        { k: 'mucDo', label: 'Mức độ', fmt: tagTT }, { k: 'trangThai', label: 'Trạng thái', fmt: tagTT },
        { k: 'hanXuLy', label: 'Hạn', fmt: function (v, r) { return ngayVN(v) + (r.quaHan ? ' <span class="tag do">Quá hạn</span>' : ''); } }, { k: 'nguoiXuLy', label: 'Người xử lý' }] });
      function loc() {
        var t = $('#locTT').value, toa = $('#locToa').value;
        b.datRows(rows.filter(function (r) { return (t === '' || (t === 'mo' ? ['Hoàn thành', 'Không thuộc phạm vi'].indexOf(r.trangThai) < 0 : r.trangThai === t)) && (!toa || r.toa === toa); }));
      }
      $('#locTT').onchange = loc; $('#locToa').onchange = loc; loc();
    });
  }
  function suaPhanAnh(id, rows) {
    var p = rows ? Promise.resolve({ rows: rows }) : goi('bqt.danhSach', { bang: 'PhanAnh' });
    p.then(function (d) {
      var r = d.rows.filter(function (x) { return x.id === id; })[0];
      if (!r) return toast('Không tìm thấy ' + id);
      moHop({ tieuDe: 'Phản ánh ' + r.id, fields: S.PhanAnh.fields.filter(function (f) { return f.k !== 'anh'; }), dong: r,
        truoc: r.anh ? '<img class="anh-pa" src="' + esc(r.anh) + '" alt="Ảnh phản ánh">' : '',
        sau: '<p class="muted nho">Chuyển sang "Đã xử lý – chờ xác nhận" để cư dân xác nhận. Mọi thay đổi được ghi vào Nhật ký.</p>',
        luu: function (g) { return goi('bqt.luu', { bang: 'PhanAnh', dong: g }).then(function () { toast('Đã cập nhật ' + r.id); lamMoi(); }); } });
    }, function (e) { toast(e.message); });
  }

  /* ---- bang sua chung: Can ho, Thu chi, Ke hoach, Thong bao, Cau hinh ---- */
  function bangSua(nd, ten, o) {
    return goi('bqt.danhSach', { bang: ten }).then(function (d) {
      var sc = S[ten];
      nd.innerHTML = (o.them !== false ? '<div class="hang" style="margin-bottom:10px"><button class="btn" id="them">+ Thêm</button>' + (o.ghiChu || '') + '</div>' : (o.ghiChu ? '<p class="muted nho">' + o.ghiChu + '</p>' : '')) + '<div id="b"></div>';
      var rows = o.sx ? d.rows.sort(o.sx) : d.rows;
      function mo(r) {
        var fs = sc.fields.map(function (f) { return ten === 'CanHo' && r && f.k === 'ma' ? f : ten === 'CanHo' && !r && f.k === 'ma' ? null : f; }).filter(Boolean);
        if (ten === 'CanHo' && r) fs = fs.map(function (f) { return ['toa', 'can'].indexOf(f.k) >= 0 ? Object.assign({}, f, { ro: true }) : f; });
        moHop({ tieuDe: (r ? 'Sửa ' : 'Thêm ') + sc.ten.toLowerCase() + (r ? ' ' + r[sc.key] : ''), fields: fs, dong: r || o.macDinh || {},
          luu: function (g) { return goi('bqt.luu', { bang: ten, dong: g }).then(function () { toast('Đã lưu'); lamMoi(); }); },
          xoa: r && o.xoa ? function () { return goi('bqt.xoa', { bang: ten, id: r[sc.key] }).then(function () { toast('Đã xóa'); lamMoi(); }); } : null });
      }
      bang($('#b'), { rows: rows, cols: o.cols, ten: ten, onRow: mo, tong: o.tong, trang: o.trang });
      var t = $('#them'); if (t) t.onclick = function () { mo(null); };
    });
  }
  function bqtCanHo(nd) {
    return bangSua(nd, 'CanHo', { ghiChu: '<span class="muted nho">Bấm vào dòng để sửa diện tích, số xe, trạng thái, có tính phí hay không.</span>', trang: 100, tong: { dienTich: 1, kpbt: 1, xeMay: 1, oto: 1 }, cols: [
      { k: 'ma', label: 'Mã căn' }, { k: 'toa', label: 'Tòa' }, { k: 'tang', label: 'Tầng', fmt: function (v) { return v; } }, { k: 'loai', label: 'Loại' },
      { k: 'dienTich', label: 'DT (m²)', so: true, fmt: soLe }, { k: 'kpbt', label: 'KPBT đã nộp', so: true }, { k: 'trangThai', label: 'Trạng thái' },
      { k: 'tinhPhi', label: 'Tính phí' }, { k: 'xeMay', label: 'Xe máy', so: true, fmt: function (v) { return v || ''; } }, { k: 'oto', label: 'Ô tô', so: true, fmt: function (v) { return v || ''; } },
      { k: 'ghiChu', label: 'Ghi chú' }], macDinh: { loai: 'Căn hộ', trangThai: 'Chưa xác định', tinhPhi: 'Có', xeMay: 0, oto: 0, xeDap: 0 } });
  }
  function bqtThuChi(nd) {
    return bangSua(nd, 'ThuChi', { xoa: true, tong: { soTien: 1 }, sx: function (a, b) { return String(b.ngay).localeCompare(String(a.ngay)); },
      ghiChu: '<span class="muted nho">Tiền phí cư dân nộp được cộng tự động vào "Phí dịch vụ" (theo Sổ thu), không cần nhập lại ở đây.</span>',
      macDinh: { loai: 'Chi', quy: 'Phí dịch vụ', khoi: 'Chung' }, cols: [
        { k: 'ngay', label: 'Ngày', fmt: ngayVN }, { k: 'loai', label: 'Thu/Chi' }, { k: 'quy', label: 'Quỹ', nw: 1 }, { k: 'khoi', label: 'Khối' },
        { k: 'hangMuc', label: 'Hạng mục' }, { k: 'noiDung', label: 'Nội dung' }, { k: 'soTien', label: 'Số tiền', so: true }, { k: 'chungTu', label: 'Chứng từ', fmt: lienKet }, { k: 'canCu', label: 'Căn cứ' }] });
  }
  function bqtKeHoach(nd) {
    return bangSua(nd, 'KeHoachBT', { xoa: true, tong: { duToan: 1 }, macDinh: { nam: new Date().getFullYear(), khoi: 'Chung', trangThai: 'Dự kiến' }, cols: [
      { k: 'nam', label: 'Năm', fmt: function (v) { return v; } }, { k: 'khoi', label: 'Khối' }, { k: 'hangMuc', label: 'Hạng mục' },
      { k: 'duToan', label: 'Dự toán', so: true }, { k: 'trangThai', label: 'Trạng thái', fmt: tagTT }, { k: 'canCu', label: 'Căn cứ' }] });
  }
  function bqtThongBao(nd) {
    return bangSua(nd, 'ThongBao', { xoa: true, sx: function (a, b) { return String(b.ngay).localeCompare(String(a.ngay)); },
      macDinh: { doiTuong: 'Tất cả', ghim: 'Không', ngay: new Date().toISOString().slice(0, 10) }, cols: [
        { k: 'ngay', label: 'Ngày', fmt: ngayVN }, { k: 'tieuDe', label: 'Tiêu đề' }, { k: 'doiTuong', label: 'Gửi tới' }, { k: 'ghim', label: 'Ghim' }, { k: 'nguoi', label: 'Người đăng' }] });
  }
  function bqtCauHinh(nd) {
    return bangSua(nd, 'CauHinh', { them: false, ghiChu: 'Bấm vào dòng để sửa. Đơn giá mới áp dụng khi lập kỳ phí tiếp theo (hoặc "Tính lại kỳ đã có").', cols: [
      { k: 'khoa', label: 'Khóa' }, { k: 'giaTri', label: 'Giá trị' }, { k: 'ghiChu', label: 'Ý nghĩa' }] });
  }
  function bqtNhatKy(nd) {
    return goi('bqt.danhSach', { bang: 'NhatKy' }).then(function (d) {
      nd.innerHTML = '<p class="muted nho">500 thao tác gần nhất. Nhật ký chỉ ghi thêm, không sửa, không xóa từ phần mềm.</p><div id="b"></div>';
      bang($('#b'), { rows: d.rows, ten: 'nhat-ky', trang: 100, cols: [{ k: 'thoiGian', label: 'Thời gian', fmt: ngayVN }, { k: 'nguoi', label: 'Người' },
        { k: 'bang', label: 'Bảng' }, { k: 'id', label: 'Mã' }, { k: 'hanhDong', label: 'Hành động' }, { k: 'noiDung', label: 'Nội dung' }] });
    });
  }

  /* ---- Ma tra cuu ---- */
  function bqtMa(nd) {
    return goi('bqt.maTraCuu').then(function (d) {
      var rows = d.rows;
      nd.innerHTML = '<div class="card khong-in"><p style="margin-top:0">Mỗi căn có một mã tra cứu để đăng nhập. In phiếu, cho vào phong bì phát từng căn. Đổi mã khi cư dân báo mất hoặc khi căn hộ đổi chủ — mã cũ hết hiệu lực ngay.</p>' +
        '<div class="hang"><button class="btn" id="taoMa">Tạo mã cho căn còn thiếu</button><select id="locToa" style="width:auto"><option value="">Mọi tòa</option><option>CT1</option><option>CT2</option><option>CT3</option></select>' +
        '<input id="locTang" type="number" placeholder="Tầng" style="width:90px"><button class="btn phu" id="inPhieu">In phiếu đang lọc</button></div></div><div id="b"></div>';
      var b = bang($('#b'), { rows: rows, ten: 'ma-tra-cuu', trang: 100, cols: [{ k: 'ma', label: 'Mã căn' }, { k: 'toa', label: 'Tòa' }, { k: 'tang', label: 'Tầng', fmt: function (v) { return v; } },
        { k: 'maTraCuu', label: 'Mã tra cứu', fmt: function (v) { return v ? '<code>' + esc(v) + '</code>' : '<span class="tag do">Chưa có</span>'; } }, { k: 'ngayTao', label: 'Ngày tạo', fmt: ngayVN },
        { k: '_', label: '', fmt: function (v, r) { return '<button class="btn phu nho" data-doi="' + esc(r.ma) + '">Đổi mã</button>'; } }],
        sauKhiVe: function (el) { $$('[data-doi]', el).forEach(function (x) { x.onclick = function () {
          var ma = x.getAttribute('data-doi'); if (!confirm('Đổi mã tra cứu của ' + ma + '? Mã cũ sẽ hết hiệu lực.')) return;
          goi('bqt.taoMaTraCuu', { ma: ma }).then(function () { toast('Đã đổi mã ' + ma); lamMoi(); }, function (e) { toast(e.message); }); }; }); } });
      function loc() { var t = $('#locToa').value, g = $('#locTang').value; return rows.filter(function (r) { return (!t || r.toa === t) && (!g || String(r.tang) === g); }); }
      $('#locToa').onchange = function () { b.datRows(loc()); }; $('#locTang').oninput = function () { b.datRows(loc()); };
      $('#taoMa').onclick = function () { goi('bqt.taoMaTraCuu', {}).then(function (r) { toast('Đã tạo ' + r.taoMoi + ' mã'); lamMoi(); }, function (e) { toast(e.message); }); };
      $('#inPhieu').onclick = function () {
        var ds = loc().filter(function (r) { return r.maTraCuu; }), w = window.open('', '_blank');
        if (!w) return toast('Trình duyệt chặn cửa sổ in.');
        var url = location.origin + location.pathname;
        w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu mã tra cứu</title><style>body{font:13px/1.45 Arial,sans-serif;margin:0}.w{display:grid;grid-template-columns:1fr 1fr}.p{border:1px dashed #888;padding:12px 16px;page-break-inside:avoid}b.m{font:bold 22px monospace;letter-spacing:3px}</style></head><body><div class="w">' +
          ds.map(function (r) { return '<div class="p"><b>CỔNG THÔNG TIN CƯ DÂN X2 ĐẠI KIM</b><br>Căn hộ: <b>' + esc(r.ma) + '</b><br>Mã tra cứu: <b class="m">' + esc(r.maTraCuu) + '</b><br>Truy cập: ' + esc(url) + '<br><small>Dùng để xem phí, công nợ, gửi phản ánh. Giữ kín mã này; mất mã liên hệ Ban quản trị để cấp lại.</small></div>'; }).join('') +
          '</div><script>window.print()<\/script></body></html>');
        w.document.close();
      };
    });
  }

  /* ================= khoi dong ================= */
  if (DEMO) {
    $('#demoBar').hidden = false;
    $('#demoMau').onclick = function () {
      if (!confirm('Xóa dữ liệu chạy thử hiện có và nạp 3 tháng hoạt động giả lập?')) return;
      var b = this; b.disabled = true; b.textContent = 'Đang nạp…';
      sanSang.then(function () {
        demoApi.xoaHet(); localStorage.removeItem(TK.cudan); localStorage.removeItem(TK.bqt);
        demoApi = X2Demo.moi(); demoApi.napMau(); location.hash = '#/'; location.reload();
      }).catch(function (e) { b.disabled = false; toast('Lỗi nạp mẫu: ' + e.message); });
    };
    $('#demoReset').onclick = function () {
      if (!confirm('Xóa toàn bộ dữ liệu chạy thử trên máy này?')) return;
      sanSang.then(function () { demoApi.xoaHet(); localStorage.removeItem(TK.cudan); localStorage.removeItem(TK.bqt); location.reload(); });
    };
  }
  route();
})();
