/* Mô hình 3D đầu kim khâu: tự dựng bằng canvas, không cần thư viện. Kéo để xoay. */
(function () {
  'use strict';
  var N = 28; /* số điểm trên một vòng mặt cắt */
  /* Mọi mặt cắt đều lấy N điểm theo cùng các góc, để thân kim chuyển sang mũi kim không bị xoắn */
  function circle(r) { var p = []; for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; }
  function rrect(w, h) { var p = []; for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = Math.pow(Math.pow(Math.abs(c / w), 4) + Math.pow(Math.abs(s / h), 4), -0.25); p.push([c * r, s * r]); } return p; }
  function poly(v, cut) {
    var pts = [], idx = [];
    for (var i = 0; i < N; i++) {
      var a = i / N * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), best = 1e9;
      for (var j = 0; j < v.length; j++) {
        var p = v[j], q = v[(j + 1) % v.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-9) continue;
        var t = (p[0] * ey - p[1] * ex) / den, u = (p[0] * dy - p[1] * dx) / den;
        if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < best) best = t;
      }
      pts.push([dx * best, dy * best]);
    }
    cut.forEach(function (ci) { /* đặt đúng đỉnh cạnh cắt vào điểm có góc gần nhất */
      var a = Math.atan2(v[ci][1], v[ci][0]); if (a < 0) a += Math.PI * 2;
      var k = Math.round(a / (Math.PI * 2) * N) % N; pts[k] = [v[ci][0], v[ci][1]]; idx.push(k);
    });
    return { p: pts, cut: idx };
  }
  function ang(deg) { return deg * Math.PI / 180; }
  /* Mặt cắt thân kim (body) và gần mũi (tip); cut = chỉ số điểm là cạnh cắt; zone = phần chiều dài có cạnh cắt (tính từ mũi) */
  var SHAPES = {
    Z: function () { var s = poly([[-44, -16], [44, -16], [32, 16], [-32, 16]], [0, 1]); return { body: s.p, tip: s.p, cut: s.cut, zone: 1, flatFace: true }; },
    V: function () { var s = poly([[-44, -16], [44, -16], [32, 16], [0, 24], [-32, 16]], [0, 1, 3]); return { body: s.p, tip: s.p, cut: s.cut, zone: 1 }; },
    X: function () { var s = poly([[-46, 0], [-26, -18], [26, -18], [46, 0], [26, 18], [-26, 18]], [0, 3]); return { body: s.p, tip: s.p, cut: s.cut, zone: 1 }; },
    R: function () { var s = poly([[-36, -22], [36, -22], [0, 28]], [0, 1, 2]); return { body: s.p, tip: s.p, cut: s.cut, zone: 1 }; },
    P: function () { var s = poly([[-40, 0], [-30, -14], [30, -14], [40, 0], [30, 14], [-30, 14]], [0, 3]); return { body: rrect(34, 16), tip: s.p, cut: s.cut, zone: 0.35 }; },
    Y: function () {
      var s = poly([[0, 26], [-8, 4], [-22.5, -13], [0, -6], [22.5, -13], [8, 4]], [0, 2, 4]);
      return { body: circle(24), tip: s.p, cut: s.cut, zone: 0.28 };
    },
    T: function () { return { body: circle(24), tip: circle(24), cut: [], zone: 0 }; },
    OV: function () { return { body: rrect(30, 20), tip: circle(20), cut: [], zone: 0 }; }
  };
  /* Dựng lưới: các vòng mặt cắt dọc trục z (z = 0 là mũi kim) */
  function build(k) {
    var S = SHAPES[k](), rings = [], Z = [0, 6, 14, 26, 42, 62, 86, 114, 146, 182, 222, 262, 300], TIP = 150;
    Z.forEach(function (z) {
      var f = Math.min(1, z / TIP), sc = Math.pow(f, 0.75), mix = Math.min(1, Math.max(0, (z - TIP * 0.5) / (TIP * 0.9)));
      var ring = [];
      for (var i = 0; i < N; i++) {
        var a = S.tip[i], b = S.body[i];
        ring.push([(a[0] + (b[0] - a[0]) * mix) * sc, (a[1] + (b[1] - a[1]) * mix) * sc, z]);
      }
      rings.push(ring);
    });
    return { rings: rings, Z: Z, cut: S.cut, zone: S.zone * 300, len: 300 };
  }
  function rot(p, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1];
    return [x, y * cp - z * sp, y * sp + z * cp];
  }
  function mount(cv, k, opt) {
    opt = opt || {};
    var M = build(k), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = cv.clientWidth || 320, H = cv.clientHeight || 220;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var showCut = 0, cutTarget = 0, view = { yaw: ang(-62), pitch: ang(-22), zoom: 1.1 }, target = null, drag = null, auto = true, alive = true, raf = 0, lastT = 0;
    var light = (function () { var l = [-0.4, -0.7, -0.6], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var sc = Math.min(W * 0.84 / M.len, H * 0.9 / 130) * view.zoom, cx = W / 2, cy = H / 2, zc = M.len * 0.5;
      var P = M.rings.map(function (r) { return r.map(function (p) { var q = rot([p[0], p[1], p[2] - zc], view.yaw, view.pitch); var f = 900 / (900 + q[2]); return [cx + q[0] * sc * f, cy + q[1] * sc * f, q[2], q]; }); });
      var prims = [];
      for (var r = 0; r < P.length - 1; r++) {
        var inZone = M.Z[r] < M.zone;
        for (var i = 0; i < N; i++) {
          var j = (i + 1) % N, a = P[r][i], b = P[r][j], c = P[r + 1][j], d = P[r + 1][i];
          var u = [c[3][0] - a[3][0], c[3][1] - a[3][1], c[3][2] - a[3][2]], v = [d[3][0] - b[3][0], d[3][1] - b[3][1], d[3][2] - b[3][2]];
          var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(n[0], n[1], n[2]) || 1;
          n = [n[0] / nl, n[1] / nl, n[2] / nl];
          var face = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
          prims.push({ t: 'f', z: (a[2] + b[2] + c[2] + d[2]) / 4, pts: [a, b, c, d], l: Math.abs(n[0] * light[0] + n[1] * light[1] + n[2] * light[2]), back: face > 0 });
        }
        if (inZone && showCut > 0.01) M.cut.forEach(function (ci) { var a = P[r][ci], b = P[r + 1][ci]; prims.push({ t: 'e', z: (a[2] + b[2]) / 2 - 2, a: a, b: b }); });
      }
      /* nắp đuôi thân kim */
      var tail = P[P.length - 1]; prims.push({ t: 'cap', z: tail.reduce(function (s, p) { return s + p[2]; }, 0) / N, pts: tail });
      prims.sort(function (p, q) { return q.z - p.z; });
      prims.forEach(function (p) {
        if (p.t === 'f') {
          var g = Math.round(118 + 120 * p.l); ctx.fillStyle = 'rgb(' + g + ',' + (g + 6) + ',' + (g + 14) + ')';
          ctx.beginPath(); ctx.moveTo(p.pts[0][0], p.pts[0][1]); for (var i = 1; i < 4; i++) ctx.lineTo(p.pts[i][0], p.pts[i][1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
        } else if (p.t === 'e') {
          ctx.strokeStyle = 'rgba(224,40,63,' + showCut.toFixed(2) + ')'; ctx.lineWidth = 1.5 + 2.5 * showCut; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.a[0], p.a[1]); ctx.lineTo(p.b[0], p.b[1]); ctx.stroke();
        } else {
          ctx.fillStyle = '#8E99A6'; ctx.beginPath(); ctx.moveTo(p.pts[0][0], p.pts[0][1]); p.pts.forEach(function (q) { ctx.lineTo(q[0], q[1]); }); ctx.closePath(); ctx.fill();
        }
      });
      /* nhãn mũi kim */
      var tp = P[0][0];
      if (Math.abs(Math.sin(view.yaw)) < 0.35 && Math.abs(view.pitch) < 0.5) return;
      ctx.fillStyle = '#2C4A5E'; ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = tp[0] > W - 70 ? 'right' : 'left'; ctx.fillText('mũi kim', tp[0] + (tp[0] > W - 70 ? -8 : 8), tp[1] - 10); ctx.textAlign = 'left';
    }
    function loop(now) {
      if (!alive || !document.body.contains(cv)) { alive = false; return; }
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0; lastT = now;
      showCut += (cutTarget - showCut) * Math.min(1, dt * 6);
      if (target) {
        var e = 1 - Math.pow(0.001, dt);
        view.yaw += (target.yaw - view.yaw) * e; view.pitch += (target.pitch - view.pitch) * e; view.zoom += (target.zoom - view.zoom) * e;
        if (Math.abs(target.yaw - view.yaw) < 0.002 && Math.abs(target.pitch - view.pitch) < 0.002 && Math.abs(target.zoom - view.zoom) < 0.005) target = null;
      } else if (auto && !drag) view.yaw += dt * 0.6;
      draw(); raf = requestAnimationFrame(loop);
    }
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; auto = false; target = null; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; view.yaw = drag.yaw + (e.clientX - drag.x) * 0.012; view.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch + (e.clientY - drag.y) * 0.012)); });
    cv.addEventListener('pointerup', function () { drag = null; });
    cv.addEventListener('pointercancel', function () { drag = null; });
    var api = {
      /* Nhìn thẳng vào mũi kim: thấy đúng hình "Kí hiệu" của catalogue */
      front: function () { auto = false; var y = Math.round(view.yaw / (Math.PI * 2)) * Math.PI * 2; target = { yaw: y, pitch: 0, zoom: 2.4 }; },
      side: function () { auto = false; var y = Math.round(view.yaw / (Math.PI * 2)) * Math.PI * 2 - Math.PI / 2; target = { yaw: y, pitch: ang(-8), zoom: 1 }; },
      spin: function () { auto = true; target = { yaw: view.yaw, pitch: ang(-22), zoom: 1.1 }; },
      set: function (yaw, pitch, zoom) { auto = false; target = null; view.yaw = yaw; view.pitch = pitch; view.zoom = zoom || 1.1; draw(); },
      cut: function (on) { cutTarget = on == null ? (cutTarget ? 0 : 1) : (on ? 1 : 0); if (opt.still) { showCut = cutTarget; draw(); } return !!cutTarget; },
      setCut: function (v) { cutTarget = showCut = v ? 1 : 0; draw(); },
      stop: function () { alive = false; cancelAnimationFrame(raf); }
    };
    if (opt.still) draw(); else raf = requestAnimationFrame(loop);
    return api;
  }
  window.Kim3D = { mount: mount };
})();
