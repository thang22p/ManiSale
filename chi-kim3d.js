/* Mô hình 3D kim khâu cong (3/8 vòng), tự dựng bằng canvas, không cần thư viện.
   Mặt cắt dựng theo ô "Kí hiệu" của Catalogue chỉ phẫu thuật nhãn khoa MANI 08/2025:
   đường bao ngoài = thân kim, đa giác bên trong = mặt cắt đầu kim, các nét từ tâm = cạnh cắt (gờ giữa các mặt vát).
   Quy ước như MMH Wiki: ngang = hai bên kim; phía trên = mặt lõm (phía trong cung kim); phía dưới = mặt lồi (phía ngoài).
   Mô hình minh hoạ hình dạng và vị trí, không theo tỷ lệ thật. */
(function () {
  'use strict';
  var N = 48; /* số điểm trên một vòng mặt cắt */
  /* Thân dẹt: hai mặt trên dưới phẳng, hai bên bo tròn (như ký hiệu) */
  function stadium(w, top, bot, side) {
    var v = [], cy = (top + bot) / 2, h = (bot - top) / 2, k = side || 0.55, i;
    for (i = 0; i <= 8; i++) { var a = -Math.PI / 2 + Math.PI * i / 8; v.push([w * (1 - k) + w * k * Math.cos(a), cy + h * Math.sin(a)]); }
    for (i = 0; i <= 8; i++) { var b = Math.PI / 2 + Math.PI * i / 8; v.push([-w * (1 - k) + w * k * Math.cos(b), cy + h * Math.sin(b)]); }
    return v;
  }
  function circleV(r) { var v = []; for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2; v.push([Math.cos(a) * r, Math.sin(a) * r]); } return v; }
  /* Lấy N điểm theo các tia đều góc từ tâm (0,0) */
  function ray(v) {
    var pts = [], i, j;
    for (i = 0; i < N; i++) {
      var a = i / N * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), best = 1e9;
      for (j = 0; j < v.length; j++) {
        var p = v[j], q = v[(j + 1) % v.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-9) continue;
        var t = (p[0] * ey - p[1] * ex) / den, u = (p[0] * dy - p[1] * dx) / den;
        if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < best) best = t;
      }
      pts.push([dx * best, dy * best]);
    }
    return pts;
  }
  function snapIdx(p) { var a = Math.atan2(p[1], p[0]); if (a < 0) a += Math.PI * 2; return Math.round(a / (Math.PI * 2) * N) % N; }
  /* Đa giác sắc: đặt đúng mọi đỉnh vào tia gần nhất để giữ góc nhọn; trả chỉ số các gờ (cạnh cắt) */
  function sharp(v, ridge) {
    var pts = ray(v), cut = [];
    v.forEach(function (p, i) { var k = snapIdx(p); pts[k] = [p[0], p[1]]; if (ridge.indexOf(i) >= 0) cut.push(k); });
    return { p: pts, cut: cut };
  }
  /* tip = mặt cắt sắc ở cuối đoạn mũi kim; mặt vát là các mặt phẳng nối mũi kim (tâm) tới các cạnh của tip */
  var SPEC = {
    Z: function () { var t = sharp([[-1, -0.2], [-0.77, -0.4], [0.77, -0.4], [1, -0.2], [0.62, 0.25], [0, 0.25], [-0.62, 0.25]], [0, 3, 5]); return { tip: t.p, cut: t.cut, body: ray(stadium(0.85, -0.4, 0.5)), lt: 0.3 }; },
    X: function () { var t = sharp([[-0.87, 0], [-0.47, -0.22], [0, -0.22], [0.47, -0.22], [0.87, 0], [0.47, 0.23], [0, 0.23], [-0.47, 0.23]], [0, 2, 4, 6]); return { tip: t.p, cut: t.cut, body: ray(stadium(0.87, -0.53, 0.53)), lt: 0.3 }; },
    R: function () { var tri = [[-0.9, -0.41], [0.9, -0.41], [0, 0.82]], t = sharp(tri, [0, 1, 2]); return { tip: t.p, cut: t.cut, body: sharp(tri, []).p, lt: 0.3 }; },
    V: function () { var t = sharp([[-0.75, -0.37], [0.75, -0.37], [0, 0.53]], [0, 1, 2]); return { tip: t.p, cut: t.cut, body: ray(stadium(0.88, -0.52, 0.52)), lt: 0.3 }; },
    P: function () {
      var top = stadium(0.9, -0.54, 0.54).filter(function (p) { return p[1] < -0.02 && Math.abs(p[0]) < 0.89; }).sort(function (a, b) { return a[0] - b[0]; });
      var v = [[-0.9, 0]].concat(top).concat([[0.9, 0], [0.6, 0.54], [0, 0.54], [-0.6, 0.54]]);
      var t = sharp(v, [0, v.length - 4, v.length - 2]); return { tip: t.p, cut: t.cut, body: ray(stadium(0.9, -0.54, 0.54)), lt: 0.3 };
    },
    Y: function () { return { tip: ray(circleV(0.62)), body: ray(stadium(0.73, -0.59, 0.59, 0.7)), cut: [], lt: 0.34, star: [[-0.22, -0.19], [0.23, -0.19], [0, 0.31]] }; },
    T: function () { return { tip: ray(circleV(0.55)), body: ray(stadium(0.73, -0.49, 0.49, 0.7)), cut: [], lt: 0.34 }; },
    OV: function () { var r = [[-0.52, -0.64], [0.52, -0.64], [0.52, 0.64], [-0.52, 0.64]]; return { tip: ray(circleV(0.5)), body: sharp(r, []).p, cut: [], lt: 0.32 }; }
  };
  /* Đường tâm: cung 3/8 vòng (135°) trong mặt phẳng XY. s = 0 ở mũi kim. n = hướng ra ngoài (mặt lồi), b = hướng hai bên */
  var R = 150, ARC = Math.PI * 0.75, LEN = R * ARC, TH = 22;
  function curved(s) {
    var a = Math.PI * 0.5 + ARC / 2 - s / R;
    return { c: [R * Math.cos(a), -R * Math.sin(a) + R * 0.62, 0], n: [Math.cos(a), -Math.sin(a), 0], t: [Math.sin(a), Math.cos(a), 0], b: [0, 0, 1] };
  }
  var F00 = curved(0);
  /* bend = 1: kim cong thật; bend = 0: duỗi thẳng theo hướng mũi kim (để nhìn dọc trục thấy đúng ký hiệu) */
  function frameAt(s, bend) {
    var C = curved(s); if (bend == null || bend >= 0.999) return C;
    var St = { c: [F00.c[0] + F00.t[0] * s, F00.c[1] + F00.t[1] * s, 0], n: F00.n }, k = bend;
    var n = [St.n[0] + (C.n[0] - St.n[0]) * k, St.n[1] + (C.n[1] - St.n[1]) * k, 0], nl = Math.hypot(n[0], n[1]) || 1;
    return { c: [St.c[0] + (C.c[0] - St.c[0]) * k, St.c[1] + (C.c[1] - St.c[1]) * k, 0], n: [n[0] / nl, n[1] / nl, 0], t: C.t, b: [0, 0, 1] };
  }
  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function build(k) {
    var S = SPEC[k](), Lt = S.lt * LEN * 0.42, Ltr = Lt + 34, rings = [], ss = [];
    [0, 0.04, 0.1, 0.18, 0.28, 0.4, 0.55, 0.7, 0.85, 1].forEach(function (f) { ss.push(f * Lt); });
    for (var s0 = Lt + 8; s0 < LEN; s0 += 12) ss.push(s0);
    ss.push(LEN);
    ss.forEach(function (s) {
      var ring = [], i;
      var f = s <= Lt ? s / Lt : 1, mix = sm((s - Lt) / (Ltr - Lt));
      for (i = 0; i < N; i++) {
        var a = S.tip[i], b = S.body[i], x, y;
        if (s <= Lt) { x = a[0] * f; y = a[1] * f; } else { x = a[0] + (b[0] - a[0]) * mix; y = a[1] + (b[1] - a[1]) * mix; }
        if (S.star && s < Lt * 0.5) { /* kim Y: ba cạnh cắt nhỏ chỉ ở ngay mũi */
          var g = s / (Lt * 0.5), ang = Math.atan2(y, x);
          S.star.forEach(function (st) { var sa = Math.atan2(st[1], st[0]), d = Math.abs(Math.atan2(Math.sin(ang - sa), Math.cos(ang - sa))); if (d < 0.35) { var bump = (1 - d / 0.35) * Math.hypot(st[0], st[1]) * (1 - g) * 0.9; x += Math.cos(ang) * bump * f; y += Math.sin(ang) * bump * f; } });
        }
        ring.push([x * TH, y * TH]);
      }
      rings.push(ring);
    });
    var starIdx = S.star ? S.star.map(function (st) { return snapIdx(st); }) : [];
    return { rings: rings, ss: ss, cut: S.cut.concat(starIdx), cutTo: S.star ? Lt * 0.5 : Lt * 1.02, Lt: Lt };
  }
  /* Xoay: quanh Z (roll), rồi quanh Y (yaw), rồi quanh X (pitch) */
  function rot(p, v) {
    var cr = Math.cos(v.roll), sr = Math.sin(v.roll), x = p[0] * cr - p[1] * sr, y = p[0] * sr + p[1] * cr, z = p[2];
    var cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), x2 = x * cy + z * sy, z2 = -x * sy + z * cy;
    var cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
    return [x2, y * cp - z2 * sp, y * sp + z2 * cp];
  }
  function mount(cv, k, opt) {
    opt = opt || {};
    var M = build(k), WORLD = null, wBend = -1, ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = cv.clientWidth || 320, H = cv.clientHeight || 230;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var HOME = { roll: 0, yaw: 0.62, pitch: -0.42, zoom: 1, clip: LEN, cx: 0, cy: 0, bend: 1 };
    function world() {
      if (WORLD && Math.abs(wBend - view.bend) < 1e-4) return WORLD;
      wBend = view.bend;
      WORLD = M.rings.map(function (ring, r) { var F = frameAt(M.ss[r], view.bend); return ring.map(function (q) { return [F.c[0] + F.n[0] * q[1], F.c[1] + F.n[1] * q[1], q[0]]; }); });
      return WORLD;
    }
    var view = {}, target = null, drag = null, auto = true, alive = true, raf = 0, lastT = 0, showCut = 0, cutTarget = 0;
    for (var q0 in HOME) view[q0] = HOME[q0];
    var light = (function () { var l = [-0.45, -0.55, -0.7], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
    function shade(n, base) {
      var dl = n[0] * light[0] + n[1] * light[1] + n[2] * light[2], d = Math.max(0, dl), back = Math.max(0, -dl);
      var h = [light[0], light[1], light[2] - 1], hl = Math.hypot(h[0], h[1], h[2]), sp = Math.pow(Math.max(0, (n[0] * h[0] + n[1] * h[1] + n[2] * h[2]) / hl), 30);
      var g = base * (0.42 + 0.55 * d + 0.1 * back) + 120 * sp;
      return [Math.min(255, g * 0.93), Math.min(255, g * 0.97), Math.min(255, g * 1.04)];
    }
    function proj(p, sc, cx, cy) { var q = rot(p, view), f = 1600 / (1600 + q[2]); return [cx + (q[0] + view.cx) * sc * f, cy + (q[1] + view.cy) * sc * f, q[2], q]; }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var sc = Math.min(W / 330, H / 250) * view.zoom, cx = W / 2, cy = H / 2;
      var P = world().map(function (r) { return r.map(function (p) { return proj(p, sc, cx, cy); }); });
      var prims = [], last = 1;
      for (var r = 0; r < P.length - 1; r++) {
        if (M.ss[r] > view.clip) break;
        last = r + 1;
        var tipZone = M.ss[r + 1] <= M.Lt + 0.01;
        for (var i = 0; i < N; i++) {
          var j = (i + 1) % N, a = P[r][i], b = P[r][j], c = P[r + 1][j], d = P[r + 1][i];
          (r === 0 ? [[a, c, d]] : [[a, b, c], [a, c, d]]).forEach(function (T) {
            var u = [T[1][3][0] - T[0][3][0], T[1][3][1] - T[0][3][1], T[1][3][2] - T[0][3][2]], v = [T[2][3][0] - T[0][3][0], T[2][3][1] - T[0][3][1], T[2][3][2] - T[0][3][2]];
            var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(n[0], n[1], n[2]);
            if (nl < 1e-6) return;
            prims.push({ t: 'f', z: (T[0][2] + T[1][2] + T[2][2]) / 3, pts: T, n: [n[0] / nl, n[1] / nl, n[2] / nl], tip: tipZone });
          });
        }
        if (showCut > 0.01 && M.ss[r] < M.cutTo) M.cut.forEach(function (ci) { var a2 = P[r][ci], b2 = P[r + 1][ci]; prims.push({ t: 'e', z: Math.min(a2[2], b2[2]) - 1.5, a: a2, b: b2 }); });
      }
      var tail = P[last];
      prims.push({ t: 'cap', z: tail.reduce(function (s, p) { return s + p[2]; }, 0) / N + 0.5, pts: tail });
      prims.sort(function (p, q2) { return q2.z - p.z; });
      prims.forEach(function (p) {
        if (p.t === 'f') {
          var nn = p.n[2] > 0 ? [-p.n[0], -p.n[1], -p.n[2]] : p.n, col = shade(nn, p.tip ? 205 : 190);
          var cs = 'rgb(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ')';
          ctx.fillStyle = cs; ctx.strokeStyle = cs; ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(p.pts[0][0], p.pts[0][1]); ctx.lineTo(p.pts[1][0], p.pts[1][1]); ctx.lineTo(p.pts[2][0], p.pts[2][1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (p.t === 'e') {
          ctx.strokeStyle = 'rgba(224,40,63,' + showCut.toFixed(2) + ')'; ctx.lineWidth = 1.2 + 2.4 * showCut; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.a[0], p.a[1]); ctx.lineTo(p.b[0], p.b[1]); ctx.stroke();
        } else {
          ctx.fillStyle = '#8E99A6'; ctx.beginPath(); ctx.moveTo(p.pts[0][0], p.pts[0][1]); p.pts.forEach(function (q2) { ctx.lineTo(q2[0], q2[1]); }); ctx.closePath(); ctx.fill();
        }
      });
      labels(sc, cx, cy);
    }
    /* Nhãn: mũi kim, mặt lõm (trong), mặt lồi (ngoài) */
    function labels(sc, cx, cy) {
      if (opt.noLabel) return;
      ctx.font = '700 12px system-ui, sans-serif'; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(60,70,85,.55)';
      if (view.bend < 0.5) { /* kim duỗi thẳng (nhìn mũi kim, mặt vát): chỉ ghi trên / dưới */
        if (view.zoom > 3) { ctx.textAlign = 'center'; ctx.fillStyle = '#1E5E96'; ctx.fillText('▲ mặt lõm (phía trong cung kim)', W / 2, 16); ctx.fillStyle = '#8A5A00'; ctx.fillText('▼ mặt lồi (phía ngoài)', W / 2, H - 8); ctx.textAlign = 'left'; }
        return;
      }
      var F = frameAt(LEN * 0.6);
      var inner = proj([F.c[0] - F.n[0] * 78, F.c[1] - F.n[1] * 78, 0], sc, cx, cy), innerOn = proj([F.c[0] - F.n[0] * TH * 0.5, F.c[1] - F.n[1] * TH * 0.5, 0], sc, cx, cy);
      var outer = proj([F.c[0] + F.n[0] * 64, F.c[1] + F.n[1] * 64, 0], sc, cx, cy), outerOn = proj([F.c[0] + F.n[0] * TH * 0.5, F.c[1] + F.n[1] * TH * 0.5, 0], sc, cx, cy);
      var tp = proj(F00.c, sc, cx, cy);
      [[inner, innerOn, 'mặt lõm (trong)', '#1E5E96'], [outer, outerOn, 'mặt lồi (ngoài)', '#8A5A00']].forEach(function (L) {
        ctx.beginPath(); ctx.moveTo(L[1][0], L[1][1]); ctx.lineTo(L[0][0], L[0][1]); ctx.stroke();
        var rt = L[0][0] >= L[1][0]; ctx.fillStyle = L[3]; ctx.textAlign = rt ? 'left' : 'right'; ctx.fillText(L[2], L[0][0] + (rt ? 4 : -4), L[0][1] + 4);
      });
      ctx.fillStyle = '#2C4A5E'; ctx.textAlign = tp[0] > W - 70 ? 'right' : 'left'; ctx.fillText('mũi kim', tp[0] + (tp[0] > W - 70 ? -8 : 8), tp[1] + 16); ctx.textAlign = 'left';
    }
    function loop(now) {
      if (!alive || !document.body.contains(cv)) { alive = false; return; }
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0; lastT = now;
      showCut += (cutTarget - showCut) * Math.min(1, dt * 6);
      if (target) {
        var e = 1 - Math.pow(0.002, dt), done = true;
        for (var key in target) { view[key] += (target[key] - view[key]) * e; if (Math.abs(target[key] - view[key]) > (key === 'clip' ? 0.5 : 0.002)) done = false; }
        if (done) { for (var k2 in target) view[k2] = target[k2]; target = null; }
      } else if (auto && !drag) view.yaw += dt * 0.5;
      draw(); raf = requestAnimationFrame(loop);
    }
    function near(a, b) { return b + Math.round((a - b) / (Math.PI * 2)) * Math.PI * 2; }
    function go(t) { auto = false; target = t; if (opt.still) { for (var k3 in t) view[k3] = t[k3]; target = null; draw(); } }
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; auto = false; target = null; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; view.yaw = drag.yaw + (e.clientX - drag.x) * 0.012; view.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch + (e.clientY - drag.y) * 0.012)); });
    cv.addEventListener('pointerup', function () { drag = null; });
    cv.addEventListener('pointercancel', function () { drag = null; });
    /* Nhìn thẳng vào mũi kim: mũi kim ở giữa, mặt lõm ở trên, giống ô "Kí hiệu" */
    var F0 = F00, FRONT = { roll: -Math.atan2(-F0.t[1], -F0.t[0]), yaw: -Math.PI / 2, pitch: 0, zoom: 4.4, clip: LEN, cx: 0, cy: 0, bend: 0 };
    (function () {
      function at(p) { return rot(p, FRONT); }
      /* mũi kim phải hướng về người xem (z nhỏ hơn thân) */
      if (at([F0.c[0] + F0.t[0] * 10, F0.c[1] + F0.t[1] * 10, 0])[2] < at(F0.c)[2]) FRONT.yaw = Math.PI / 2;
      /* mặt lõm (ngược hướng n) phải ở phía trên màn hình (y nhỏ hơn) */
      if (at([F0.c[0] - F0.n[0] * 10, F0.c[1] - F0.n[1] * 10, 0])[1] > at(F0.c)[1]) { FRONT.roll += Math.PI; if (at([F0.c[0] + F0.t[0] * 10, F0.c[1] + F0.t[1] * 10, 0])[2] < at(F0.c)[2]) FRONT.yaw = -FRONT.yaw; }
      /* hai bên: nhìn từ mũi kim vào, bên trái màn hình = bên trái kim; ký hiệu đối xứng nên chỉ cần căn giữa */
      var q = at(F0.c); FRONT.cx = -q[0]; FRONT.cy = -q[1];
    })();
    /* front: nhìn dọc trục từ mũi kim. bevel: nghiêng từ phía mặt lồi để thấy các mặt vát. side: thấy cả cung kim */
    function preset(name, rel) {
      var y0 = rel ? near(view.yaw, FRONT.yaw) : FRONT.yaw;
      if (name === 'front') return { roll: FRONT.roll, yaw: y0, pitch: 0, zoom: FRONT.zoom, clip: M.Lt + 60, cx: FRONT.cx, cy: FRONT.cy, bend: 0 };
      if (name === 'bevel') {
        var bv = { roll: FRONT.roll, yaw: FRONT.yaw + (FRONT.yaw > 0 ? -0.95 : 0.95), pitch: -0.55 }, mid = rot([F00.c[0] + F00.t[0] * M.Lt * 0.75, F00.c[1] + F00.t[1] * M.Lt * 0.75, 0], bv);
        return { roll: bv.roll, yaw: (rel ? y0 : FRONT.yaw) + (FRONT.yaw > 0 ? -0.95 : 0.95), pitch: bv.pitch, zoom: 2.4, clip: M.Lt + 90, cx: -mid[0], cy: -mid[1], bend: 0 };
      }
      return { roll: 0, yaw: rel ? near(view.yaw, 0) : 0, pitch: 0, zoom: 1, clip: LEN, cx: 0, cy: 0, bend: 1 };
    }
    var api = {
      front: function () { go(preset('front', true)); },
      bevel: function () { go(preset('bevel', true)); },
      side: function () { go(preset('side', true)); },
      spin: function () { auto = true; target = { roll: 0, pitch: HOME.pitch, zoom: 1, clip: LEN, cx: 0, cy: 0, bend: 1 }; },
      set: function (yaw, pitch, zoom) { auto = false; target = null; view.roll = 0; view.clip = LEN; view.cx = 0; view.cy = 0; view.bend = 1; view.yaw = yaw; view.pitch = pitch; view.zoom = zoom || 1; draw(); },
      jump: function (name) { var t = preset(name, false); for (var k4 in t) view[k4] = t[k4]; auto = false; target = null; draw(); },
      cut: function (on) { cutTarget = on == null ? (cutTarget ? 0 : 1) : (on ? 1 : 0); if (opt.still) { showCut = cutTarget; draw(); } return !!cutTarget; },
      setCut: function (v) { cutTarget = showCut = v ? 1 : 0; draw(); },
      stop: function () { alive = false; cancelAnimationFrame(raf); }
    };
    if (opt.still) draw(); else raf = requestAnimationFrame(loop);
    return api;
  }
  window.Kim3D = { mount: mount };
})();
