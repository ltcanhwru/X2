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
    var store, env = {
      nowStr: opts.nowStr || nowStr, hmac: function (s) { return hashDemo('demo-secret|' + s); },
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
    return {
      handle: function (req) { return JSON.parse(JSON.stringify(api.handle(JSON.parse(JSON.stringify(req))))); },
      xoaHet: function () { localStorage.removeItem(KHOA); },
      store: store
    };
  }
  return { moi: moi };
})();
