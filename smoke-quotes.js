/* ==========================================================================
   Tinh Mộc — Câu chữ hóa khói (phần "12 hình mẫu")
   Một câu ngắn hiện trên nền tối. Khách chạm vào thì chữ tan thành làn khói
   vàng kim, rồi khói gom lại thành câu tiếp theo. 12 câu ứng với 12 hình mẫu
   (archetype), lấy cảm hứng từ tâm lý học về các hình mẫu của Carl Jung.
   Sửa câu: đổi mảng QUOTES bên dưới.
   Tôn trọng "Giảm chuyển động": khi bật, câu chỉ mờ dần sang câu mới.
   ========================================================================== */
(function () {
  "use strict";
  var QUOTES = [
    ["Lòng trong như làn khói đầu tiên của nén trầm.", "Người Ngây Thơ · Innocent"],
    ["Hiểu mình là ngọn đèn soi mọi hiểu biết.", "Nhà Hiền Triết · Sage"],
    ["Đi thật xa, để trở về gặp chính mình.", "Nhà Thám Hiểm · Explorer"],
    ["Dám vỡ khuôn, mới thấy hình hài thật của mình.", "Kẻ Nổi Loạn · Outlaw"],
    ["Điều được soi sáng trong tâm, sẽ hóa thành hiện thực.", "Nhà Pháp Sư · Magician"],
    ["Can đảm nhất là bước vào bóng tối của chính mình.", "Người Anh Hùng · Hero"],
    ["Yêu là cháy chậm, để hương còn mãi.", "Người Tình · Lover"],
    ["Cười một tiếng, đời nhẹ như khói bay.", "Kẻ Pha Trò · Jester"],
    ["Giữa muôn người, ta vẫn thuộc về nhau.", "Người Bình Thường · Everyman"],
    ["Thương người bắt đầu từ một lòng bình an.", "Người Chăm Sóc · Caregiver"],
    ["Làm chủ mình trước, rồi mới làm chủ cuộc đời.", "Người Trị Vì · Ruler"],
    ["Mỗi điều ta tạo ra là một mảnh hồn được gọi tên.", "Nhà Sáng Tạo · Creator"]
  ];
  // Vàng kim theo bảng màu Tinh Mộc (amber-300 / amber-500 và hai sắc lân cận)
  var GOLD = [[233, 198, 132], [201, 149, 61], [245, 222, 160], [214, 170, 88]];
  var BG = "26,14,6"; // --tm-espresso-900

  function mount(host) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    host.innerHTML =
      '<div class="tm-sq__stage" role="button" tabindex="0" aria-label="Chạm để đổi câu">' +
      '<canvas class="tm-sq__canvas" aria-hidden="true"></canvas>' +
      '<p class="tm-sq__text" aria-live="polite"></p></div>' +
      '<div class="tm-sq__arch"></div>' +
      '<div class="tm-sq__hint">Chạm vào câu chữ để nó tan thành khói</div>' +
      '<div class="tm-sq__dots">' + QUOTES.map(function () { return "<i></i>"; }).join("") + "</div>";
    var stage = host.querySelector(".tm-sq__stage"), cv = host.querySelector("canvas"),
        txt = host.querySelector(".tm-sq__text"), arch = host.querySelector(".tm-sq__arch"),
        dots = host.querySelectorAll(".tm-sq__dots i");
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, step = 4, idx = 0, phase = "form", pt = 0, t = 0, running = false, visible = false, dead = false;
    var N = 0, px, py, vx, vy, tx, ty, sz, seed;
    if (reduce) host.classList.add("tm-sq--static");

    function setUI() {
      txt.textContent = QUOTES[idx][0];
      arch.textContent = "Hình mẫu: " + QUOTES[idx][1];
      for (var i = 0; i < dots.length; i++) dots[i].className = i === idx ? "on" : "";
    }
    function cap() { return W < 700 ? 3500 : 7000; }
    function wrap(c, text, maxW) {
      var w = text.split(" "), lines = [], l = "";
      for (var i = 0; i < w.length; i++) { var s = l ? l + " " + w[i] : w[i]; if (c.measureText(s).width > maxW && l) { lines.push(l); l = w[i]; } else l = s; }
      lines.push(l); return lines;
    }
    function targets(text) {
      var o = document.createElement("canvas"); o.width = W; o.height = H; var c = o.getContext("2d");
      var fs = Math.min(64, Math.max(30, W / 14)), font = function () { c.font = "italic 500 " + fs + 'px "Cormorant Garamond", Georgia, serif'; };
      font(); var lines = wrap(c, text, W * 0.84);
      while (lines.length > 3 && fs > 26) { fs -= 2; font(); lines = wrap(c, text, W * 0.84); }
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
      var lh = fs * 1.15, y0 = H / 2 - (lines.length - 1) * lh / 2;
      lines.forEach(function (l, i) { c.fillText(l, W / 2, y0 + i * lh); });
      var d = c.getImageData(0, 0, W, H).data, out = [];
      for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) out.push(x, y);
      for (var i = out.length / 2 - 1; i > 0; i--) {
        var j = Math.random() * (i + 1) | 0, a = out[2 * i], b = out[2 * i + 1];
        out[2 * i] = out[2 * j]; out[2 * i + 1] = out[2 * j + 1]; out[2 * j] = a; out[2 * j + 1] = b;
      }
      return out;
    }
    function alloc(n) {
      N = n; px = new Float32Array(n); py = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
      tx = new Float32Array(n); ty = new Float32Array(n); sz = new Float32Array(n); seed = new Float32Array(n);
      for (var i = 0; i < n; i++) { px[i] = W / 2 + (Math.random() - .5) * W * .6; py[i] = H * .55 + Math.random() * H * .4; seed[i] = Math.random(); sz[i] = 1; }
    }
    function assign() {
      var T = targets(QUOTES[idx][0]), m = T.length / 2; if (!m) return;
      for (var i = 0; i < N; i++) { var k = (i % m) * 2; tx[i] = T[k]; ty[i] = T[k + 1]; }
    }
    function resize() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(1, r.width | 0); H = Math.max(1, r.height | 0);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = W < 700 ? 4 : 5; alloc(cap()); assign(); phase = "form"; pt = 0;
    }
    function flow(x, y, s) { return Math.sin(x * 0.006 + t * 0.6 + s * 6) * Math.cos(y * 0.007 - t * 0.4) * 2.4 + Math.sin(y * 0.003 + t * 0.3); }
    function next() {
      if (reduce) { txt.style.opacity = 0; setTimeout(function () { idx = (idx + 1) % QUOTES.length; setUI(); txt.style.opacity = 1; }, 600); return; }
      if (phase === "dissolve") return; phase = "dissolve"; pt = 0; arch.style.opacity = 0;
    }
    function frame() {
      if (!running || dead) return; t += 1 / 60; pt++;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(" + BG + "," + (phase === "dissolve" ? 0.12 : 0.28) + ")"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      if (phase === "dissolve" && pt > 150) { idx = (idx + 1) % QUOTES.length; setUI(); assign(); phase = "form"; pt = 0; }
      if (phase === "form" && pt > 110) { phase = "hold"; arch.style.opacity = 1; }
      for (var i = 0; i < N; i++) {
        var s = seed[i], a, ang;
        if (phase === "dissolve") {
          var delay = s * 40;
          if (pt > delay) {
            ang = flow(px[i], py[i], s);
            vx[i] = vx[i] * .96 + Math.cos(ang) * .12; vy[i] = vy[i] * .96 + Math.sin(ang) * .08 - .06 - s * .05;
            px[i] += vx[i]; py[i] += vy[i]; sz[i] = Math.min(sz[i] + .025, 4.5);
          }
          a = Math.max(0, Math.min(1, 1 - (pt - delay) / 120)) * .5;
        } else {
          var k = phase === "form" ? 0.035 + s * 0.03 : 0.15, wob = phase === "hold" ? Math.sin(t * 1.4 + s * 20) * .35 : 0;
          vx[i] = (vx[i] + (tx[i] - px[i]) * k) * .78; vy[i] = (vy[i] + (ty[i] + wob - py[i]) * k) * .78;
          if (phase === "form") { ang = flow(px[i], py[i], s); var f = .25 * (1 - pt / 110); vx[i] += Math.cos(ang) * f; vy[i] += Math.sin(ang) * f; }
          px[i] += vx[i]; py[i] += vy[i]; sz[i] += (1.25 - sz[i]) * .08;
          a = phase === "form" ? Math.min(1, pt / 60) * .55 : .55;
        }
        if (a < .01) continue;
        var g = GOLD[(s * 4) | 0], r = sz[i];
        ctx.fillStyle = "rgba(" + g[0] + "," + g[1] + "," + g[2] + "," + (a / (r * .9)).toFixed(3) + ")";
        ctx.fillRect(px[i] - r / 2, py[i] - r / 2, r, r);
      }
      requestAnimationFrame(frame);
    }
    function play() { if (!running && visible && !document.hidden && !dead && W) { running = true; requestAnimationFrame(frame); } }
    function onKey(e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } }
    function onVis() { if (document.hidden) running = false; else play(); }
    stage.addEventListener("click", next);
    stage.addEventListener("keydown", onKey);
    setUI();
    var ro, io, rt;
    if (!reduce) {
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
        if (dead) return; resize(); play();
        ro = new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(resize, 200); }); ro.observe(stage);
      });
      document.addEventListener("visibilitychange", onVis);
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (!visible) running = false; else play(); });
        io.observe(stage);
      } else visible = true;
    }
    return function destroy() {
      dead = true; running = false;
      if (ro) ro.disconnect(); if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }
  window.tmSmokeQuotes = mount;
})();
