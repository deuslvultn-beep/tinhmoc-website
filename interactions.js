/* ==========================================================================
   Tinh Mộc — Lớp tương tác (vanilla JS, chạy sau khi React dựng trang)
   - Màn chào: video logo Tinh Mộc, chỉ lần đầu mỗi phiên (có nút Bỏ qua)
   - Hiện dần khi cuộn tới (IntersectionObserver)
   - Khói trầm vẽ nét ở phần Triết lý
   - Lớp "Xem chi tiết" trên thẻ sản phẩm khi rê chuột
   - Chữ ký "Tinh Mộc" lớn ở footer, từng chữ nhấp nhô
   Tôn trọng "Giảm chuyển động"; nếu trình duyệt không hỗ trợ thì bỏ qua.
   ========================================================================== */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var IO = "IntersectionObserver" in window;
  var SMOKE = '<path d="M30 92 C30 70 16 62 22 46 C28 30 42 30 38 14 C35 4 28 2 31 -6"/><path d="M36 92 C38 74 50 66 44 50 C38 36 50 28 47 14"/>';

  /* ---------- Màn chào: video logo Tinh Mộc (assets/intro) ---------- */
  // Phát một lần mỗi phiên (chỉ tính là "đã xem" khi video thật sự chạy). Bỏ qua khi:
  // Giảm chuyển động, Tiết kiệm dữ liệu, mạng 2G, video lỗi, hoặc chưa chạy sau 4,5 giây.
  // Thêm ?intro=1 vào địa chỉ để luôn xem màn chào (dùng khi kiểm tra).
  var INTRO = "assets/intro/tinhmoc-intro-";
  function intro() {
    // Video đã được tạo & bắt đầu tải từ <head> (index.html) nếu khách đủ điều kiện xem
    var pre = window.__tmIntro;
    if (!pre || !pre.video) { document.documentElement.classList.remove("tm-intro-on"); return; }

    var en = false;
    try { en = localStorage.getItem("tm-lang") === "en"; } catch (e) {}
    // Màn hình ngang dùng bản 16:9; dọc/vuông dùng bản vuông để logo không bị cắt
    var wide = pre.wide;

    var el = document.createElement("div");
    el.className = "tm-intro" + (wide ? " tm-intro--wide" : " tm-intro--sq");
    el.setAttribute("role", "presentation");
    var v = pre.video;
    v.className = "tm-intro__video";
    v.setAttribute("aria-hidden", "true"); v.setAttribute("disablepictureinpicture", "");
    v.poster = INTRO + "poster.jpg";
    var skip = document.createElement("button");
    skip.type = "button";
    skip.className = "tm-intro__skip";
    skip.textContent = en ? "Skip" : "Bỏ qua";
    el.appendChild(v);
    el.appendChild(skip);
    document.body.appendChild(el);
    document.documentElement.classList.add("tm-intro-on");

    var done = false, timers = [];
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      document.removeEventListener("keydown", onKey);
      el.classList.add("out");
      document.documentElement.classList.remove("tm-intro-on");
      setTimeout(function () { try { v.pause(); } catch (e) {} el.remove(); }, 750);
    }
    function onKey(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(); }
    document.addEventListener("keydown", onKey);
    el.addEventListener("click", finish);
    v.addEventListener("ended", finish);
    v.addEventListener("error", finish, true);
    // mờ dần ngay trước khi hết video cho chuyển cảnh mượt
    v.addEventListener("timeupdate", function () { if (v.duration && v.currentTime >= v.duration - 0.45) finish(); });
    var started = false;
    v.addEventListener("playing", function () {
      if (!started) { try { sessionStorage.setItem("tm-intro", "1"); } catch (e) {} }
      started = true; el.classList.add("is-playing");
      timers.push(setTimeout(finish, 7500)); // chốt an toàn tính từ lúc bắt đầu phát
    });
    timers.push(setTimeout(function () { if (!started) finish(); }, Math.max(1500, 6000 - (Date.now() - (pre.t0 || Date.now())))));
    var pr = v.play && v.play();
    if (pr && pr.catch) pr.catch(finish); // trình duyệt chặn tự phát → vào thẳng trang
  }

  /* ---------- Hiện dần + các phần tử chờ React dựng xong ---------- */
  var observer = IO && !reduce ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); observer.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;

  function reveal(el, delay) {
    if (!el || el.__tmSeen) return;
    el.__tmSeen = true;
    if (!observer) { el.classList.add("in"); return; }
    el.classList.add("tm-reveal");
    if (delay) el.style.setProperty("--tm-delay", delay + "s");
    observer.observe(el);
  }
  function watch(el) { // chỉ thêm lớp "in" khi vào màn hình (cho hiệu ứng vẽ nét)
    if (!el || el.__tmSeen) return;
    el.__tmSeen = true;
    if (!observer) { el.classList.add("in"); return; }
    observer.observe(el);
  }

  function enhance() {
    var app = document.getElementById("app");
    if (!app || !app.querySelector("header")) return false;

    // Hiện dần: khối nội dung trong các phần (trừ hero, đã thấy ngay khi vào trang)
    var sections = app.querySelectorAll(":scope > section");
    sections.forEach(function (sec, idx) {
      if (idx === 0) return;
      var inner = sec.firstElementChild;
      if (!inner) return;
      var kids = inner.children.length > 1 ? inner.children : [inner];
      Array.prototype.forEach.call(kids, function (k, i) {
        // lưới thẻ: từng thẻ hiện so le
        var cs = getComputedStyle(k);
        if (cs.display === "grid" && k.children.length > 1) {
          Array.prototype.forEach.call(k.children, function (c, j) { reveal(c, Math.min(j, 5) * 0.08); });
        } else reveal(k, Math.min(i, 3) * 0.06);
      });
      if (sec.classList.contains("fb")) watch(sec);
    });

    // Thẻ sản phẩm: lớp "Xem chi tiết"
    var lang = document.documentElement.lang === "en";
    app.querySelectorAll(".tm-card").forEach(function (card) {
      if (card.querySelector(".tm-card__more")) return;
      var m = document.createElement("span");
      m.className = "tm-card__more";
      m.setAttribute("aria-hidden", "true");
      m.textContent = lang ? "View details →" : "Xem chi tiết →";
      card.appendChild(m);
    });

    // Khói trầm vẽ nét ở phần Triết lý (phần có tiêu đề "Hương giữ nếp nhà")
    sections.forEach(function (sec) {
      if (sec.querySelector(".tm-smoke") || sec.id) return;
      var t = sec.textContent || "";
      if (/Triết lý|Philosophy/i.test(t) && sec.firstElementChild) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "tm-smoke");
        svg.setAttribute("viewBox", "0 0 60 92");
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = SMOKE;
        sec.firstElementChild.insertBefore(svg, sec.firstElementChild.firstChild);
        watch(svg);
      }
    });

    // Chữ ký footer
    var footer = app.querySelector(":scope > footer");
    if (footer && !footer.querySelector(".tm-wordmark")) {
      var w = document.createElement("div");
      w.className = "tm-wordmark";
      w.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call("Tinh Mộc", function (ch, i) {
        var s = document.createElement("span");
        s.textContent = ch === " " ? " " : ch;
        s.style.setProperty("--i", i);
        w.appendChild(s);
      });
      footer.appendChild(w);
      watch(w);
    }
    return true;
  }

  function start() {
    document.documentElement.classList.add("tm-js");
    intro();
    // React dựng trang sau khi tải data.json → theo dõi DOM, gắn hiệu ứng khi có phần tử mới
    var app = document.getElementById("app");
    if (!app) return;
    var pending = false;
    function run() { pending = false; enhance(); }
    new MutationObserver(function () { if (!pending) { pending = true; requestAnimationFrame(run); } })
      .observe(app, { childList: true, subtree: true });
    run();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
