/* ==========================================================================
   Tinh Mộc — Giỏ hàng & thanh toán (vanilla JS, không cần build)

   CÁCH DÙNG
   1) Nạp file:
        <link rel="stylesheet" href="cart.css">
        <script src="cart.js" defer></script>

   2) Gắn vào bất kỳ nút nào (HTML thuần hoặc JSX đều được):
        <button data-add-to-cart
                data-id="vong-tram-108"
                data-name="Vòng trầm 108 hạt"
                data-price="2500000"
                data-image="img/vong-108.jpg"
                data-variant="Hạt 8mm">Thêm vào giỏ</button>

      Hoặc gọi từ React:  window.TinhMocCart.add({ id, name, price, image, variant, qty })
      Nút mở giỏ:          <button data-open-cart>Giỏ hàng</button>

   3) Cấu hình (tùy chọn) — đặt TRƯỚC khi nạp cart.js:
        <script>
          window.TINHMOC_CART_CONFIG = {
            vatRate: 0.10,            // thuế suất VAT
            pricesIncludeVat: false,  // giá niêm yết đã gồm VAT hay chưa
            shippingFee: 0,           // phí giao hàng (0 = miễn phí)
            freeShippingFrom: 0,      // miễn phí giao hàng từ mức tạm tính này (0 = tắt)
            endpoint: "",             // URL Web app Google Apps Script (xem google-sheet/HUONG-DAN.md).
                                      // Để trống = đơn chỉ lưu trên máy khách, shop KHÔNG nhận được
            zalo: "",                 // SĐT Zalo nhận đơn, vd "0901234567"
            hotline: ""               // SĐT hotline hiển thị ở màn hình xác nhận
          };
        </script>
   ========================================================================== */
(function () {
  "use strict";
  if (window.TinhMocCart) return;

  var DEFAULTS = {
    vatRate: 0.1,
    pricesIncludeVat: false,
    shippingFee: 0,
    freeShippingFrom: 0,
    endpoint: "",
    zalo: "",
    hotline: "",
    showFab: true,            // false = ẩn nút giỏ nổi (khi trang đã có nút giỏ riêng)
    storageKey: "tinhmoc.cart.v1",
    ordersKey: "tinhmoc.orders.v1",
    currency: "VND"
  };
  var config = Object.assign({}, DEFAULTS, window.TINHMOC_CART_CONFIG || {});

  /* ---------- Lưu trữ an toàn ---------- */
  function load(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* bỏ qua */ }
  }

  var items = sanitizeItems(load(config.storageKey, []));
  var invoiceOn = false;
  var lastFocus = null;

  function sanitizeItems(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter(function (it) { return it && it.key && isFinite(it.price) && it.qty > 0; })
      .map(function (it) {
        return {
          key: String(it.key), id: String(it.id || it.key), name: String(it.name || "Sản phẩm"),
          variant: it.variant ? String(it.variant) : "", image: it.image ? String(it.image) : "",
          price: Math.max(0, Number(it.price)), qty: Math.min(99, Math.max(1, Math.floor(it.qty)))
        };
      });
  }

  /* ---------- Tiện ích ---------- */
  var money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: config.currency, maximumFractionDigits: 0 });
  function fmt(n) { return money.format(Math.round(n)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------- Tính tiền ---------- */
  function totals() {
    var rate = Number(config.vatRate) || 0;
    var gross = items.reduce(function (s, it) { return s + it.price * it.qty; }, 0) - uuDai().giam;
    var count = items.reduce(function (s, it) { return s + it.qty; }, 0);
    var subtotal, vat;
    if (config.pricesIncludeVat) {
      subtotal = Math.round(gross / (1 + rate));
      vat = gross - subtotal;
    } else {
      subtotal = gross;
      vat = Math.round(gross * rate);
    }
    var zone = currentZone();
    // shipping: số tiền, hoặc null = chưa tính (chưa chọn khu vực / khu vực báo phí sau)
    var shipping = null, shippingNote = "";
    if (count === 0) shipping = 0;
    else if (!zone) shippingNote = "choose";
    else if (zone.freeFrom && gross >= zone.freeFrom) shipping = 0;
    else if (zone.fee == null) shippingNote = "quote";
    else shipping = Number(zone.fee) || 0;
    return {
      count: count, subtotal: subtotal, vat: vat, vatRate: rate,
      shipping: shipping, shippingNote: shippingNote, zone: zone ? zone.id : "",
      total: subtotal + vat + (shipping || 0)
    };
  }

  /* ---------- Khu vực giao hàng ---------- */
  // Cấu hình cũ (shippingFee/freeShippingFrom) vẫn chạy được: coi như một khu vực duy nhất.
  var ZONES = Array.isArray(config.shippingZones) && config.shippingZones.length
    ? config.shippingZones
    : [{ id: "all", label: "Giao hàng", fee: Number(config.shippingFee) || 0, freeFrom: Number(config.freeShippingFrom) || 0 }];
  var zoneId = ZONES.length === 1 ? ZONES[0].id : "";
  function currentZone() {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === zoneId) return ZONES[i];
    return null;
  }
  function shippingLabel(t) {
    if (t.shippingNote === "choose") return "Chọn khu vực bên dưới";
    if (t.shippingNote === "quote") { var z = currentZone(); return (z && z.quoteLabel) || "Báo phí sau"; }
    return t.shipping ? fmt(t.shipping) : "Miễn phí";
  }
  function lowerFirst(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function zoneHint(z) {
    if (z.hint) return z.hint;
    if (z.fee == null && z.freeFrom) return "Miễn phí cho đơn từ " + fmt(z.freeFrom) + ", dưới mức này " + lowerFirst(z.quoteLabel || "Báo phí sau");
    if (z.fee == null) return "Phí vận chuyển tùy khu vực — Tinh Mộc báo khi gọi xác nhận đơn";
    if (z.freeFrom) return "Miễn phí cho đơn từ " + fmt(z.freeFrom) + (z.fee ? ", dưới mức này phí " + fmt(z.fee) : "");
    return z.fee ? "Phí " + fmt(z.fee) : "Miễn phí";
  }

  /* ---------- Thao tác giỏ ---------- */
  // Nhận cả số lẫn chuỗi giá hiển thị: "từ 119.000₫", "from 1,268,000₫" → 119000, 1268000
  function parsePrice(v) {
    if (typeof v === "number") return v;
    // Lấy số ĐẦU TIÊN: "1.000.000₫ – 2.400.000₫" → 1000000 (giá thấp nhất của khoảng giá)
    var m = String(v == null ? "" : v).match(/\d[\d.,]*/);
    return m ? Number(m[0].replace(/[.,]/g, "")) : NaN;
  }

  // Ưu đãi miễn phí đế trầm khắc tên (config.freeCustom). Đơn đạt mức khi số tiền còn phải trả
  // SAU KHI trừ đế miễn phí vẫn từ mức đó trở lên. free = số cái miễn phí theo từng món trong giỏ.
  function uuDai() {
    var c = config.freeCustom, gross = items.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
    var r = { from: 0, free: {}, giam: 0, thieu: 0 };
    if (!c || !c.from) return r;
    var con = c.qty || 1;
    items.forEach(function (x) {
      if (x.id.indexOf(c.idPrefix) !== 0 || con <= 0) return;
      var n = Math.min(con, x.qty);
      r.free[x.key] = n; r.giam += n * x.price; con -= n;
    });
    r.from = c.from;
    if (gross - r.giam < c.from) { r.thieu = c.from - (gross - r.giam); r.giam = 0; }
    return r;
  }
  // Chữ giá của một món: { text, free, tien }. price = 0 nghĩa là chưa có giá niêm yết.
  function giaMon(it) {
    var u = uuDai(), n = u.free[it.key] || 0, goc = it.price ? fmt(it.price) : "Báo giá sau";
    if (n && u.thieu) return { text: goc + ". Mua thêm " + fmt(u.thieu) + " để được miễn phí" + (it.qty > n ? " " + n + " đế" : ""), free: 0, tien: it.price * it.qty };
    var tien = it.price * (it.qty - n);
    if (!n) return { text: goc, free: 0, tien: tien };
    if (n === it.qty) return { text: "Miễn phí cho đơn từ " + fmt(u.from), free: n, tien: tien };
    return { text: it.price ? goc + ", miễn phí " + n + " đế" : "Miễn phí " + n + " đế, " + (it.qty - n) + " đế còn lại báo giá sau", free: n, tien: tien };
  }

  function add(product) {
    if (product) product = Object.assign({}, product, { price: parsePrice(product.price) });
    if (!product || !isFinite(product.price) || !(product.id || product.name)) {
      console.warn("[TinhMocCart] Thiếu id/name/price:", product);
      return;
    }
    var id = String(product.id || product.name);
    var variant = product.variant ? String(product.variant) : "";
    var key = variant ? id + "::" + variant : id;
    var qty = Math.max(1, Math.floor(Number(product.qty) || 1));
    var found = items.find(function (it) { return it.key === key; });
    if (found) {
      found.qty = Math.min(99, found.qty + qty);
    } else {
      items.push(sanitizeItems([{ key: key, id: id, name: product.name || id, variant: variant,
        image: product.image || "", price: Number(product.price), qty: qty }])[0]);
    }
    commit();
    bump();
    toast("Đã thêm “" + (product.name || id) + "” vào giỏ");
    open();
  }
  function setQty(key, qty) {
    var it = items.find(function (x) { return x.key === key; });
    if (!it) return;
    if (qty <= 0) items = items.filter(function (x) { return x.key !== key; });
    else it.qty = Math.min(99, qty);
    commit();
  }
  function clear() { items = []; commit(); }
  function commit() {
    save(config.storageKey, items);
    renderItems();
    renderFab();
    document.dispatchEvent(new CustomEvent("tinhmoc:cart-change", { detail: { items: items.slice(), totals: totals() } }));
  }

  /* ---------- Dựng giao diện ---------- */
  var ICON_BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  var fab, overlay, drawer, bodyEl, itemsEl, formEl, footEl, toastEl;

  function build() {
    fab = document.createElement("button");
    fab.type = "button";
    fab.className = "tm-cart-fab";
    fab.setAttribute("aria-haspopup", "dialog");
    fab.innerHTML = ICON_BAG + '<span>Giỏ hàng</span><span class="tm-cart-fab__count" aria-hidden="true">0</span>';
    fab.addEventListener("click", open);

    overlay = document.createElement("div");
    overlay.className = "tm-cart-overlay";
    overlay.addEventListener("click", close);

    drawer = document.createElement("aside");
    drawer.className = "tm-cart";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-labelledby", "tm-cart-title");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML =
      '<header class="tm-cart__head">' +
        '<h2 class="tm-cart__title" id="tm-cart-title">Giỏ hàng<small>Tinh Mộc · Trầm Việt</small></h2>' +
        '<button type="button" class="tm-cart__close" aria-label="Đóng giỏ hàng">×</button>' +
      "</header>" +
      '<div class="tm-cart__body">' +
        '<div class="tm-cart__items-wrap"></div>' +
        formTemplate() +
      "</div>" +
      '<footer class="tm-cart__foot"></footer>';

    bodyEl = $(".tm-cart__body", drawer);
    itemsEl = $(".tm-cart__items-wrap", drawer);
    formEl = $(".tm-form", drawer);
    footEl = $(".tm-cart__foot", drawer);

    toastEl = document.createElement("div");
    toastEl.className = "tm-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");

    document.body.appendChild(fab);
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
    document.body.appendChild(toastEl);

    $(".tm-cart__close", drawer).addEventListener("click", close);
    itemsEl.addEventListener("click", onItemsClick);
    $(".tm-invoice-toggle", drawer).addEventListener("click", toggleInvoice);
    formEl.addEventListener("submit", onSubmit);
    formEl.addEventListener("change", function (e) {
      if (e.target.name === "shipZone") { setZone(e.target.value); saveDraft(); }
    });
    formEl.addEventListener("input", function (e) {
      var f = e.target.closest(".tm-field");
      if (f && f.classList.contains("has-error")) validateField(e.target);
    });
    drawer.addEventListener("keydown", onKeydown);

    restoreDraft();
    formEl.addEventListener("input", saveDraft);
  }

  function field(name, label, opts) {
    opts = opts || {};
    var id = "tm-f-" + name;
    var req = opts.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
    var attrs = ' id="' + id + '" name="' + name + '"' +
      (opts.required ? " required" : "") +
      (opts.type ? ' type="' + opts.type + '"' : ' type="text"') +
      (opts.autocomplete ? ' autocomplete="' + opts.autocomplete + '"' : "") +
      (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : "") +
      (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "") +
      ' aria-describedby="' + id + '-err"';
    var control = opts.textarea
      ? "<textarea" + attrs.replace(/ type="[^"]*"/, "") + "></textarea>"
      : "<input" + attrs + ">";
    return '<div class="tm-field">' +
      '<label for="' + id + '">' + label + req + "</label>" + control +
      (opts.hint ? '<div class="tm-field__hint">' + opts.hint + "</div>" : "") +
      '<div class="tm-field__error" id="' + id + '-err"></div></div>';
  }

  function zonePicker() {
    if (ZONES.length < 2) return "";
    return '<div class="tm-field tm-zone" role="radiogroup" aria-labelledby="tm-zone-label" aria-describedby="tm-zone-err">' +
      '<label id="tm-zone-label">Khu vực giao hàng <span class="req" aria-hidden="true">*</span></label>' +
      ZONES.map(function (z) {
        return '<label class="tm-zone__opt"><input type="radio" name="shipZone" value="' + esc(z.id) + '">' +
          '<span><strong>' + esc(z.label) + "</strong><small>" + esc(zoneHint(z)) + "</small></span></label>";
      }).join("") +
      '<div class="tm-field__error" id="tm-zone-err"></div></div>';
  }

  function formTemplate() {
    return '<form class="tm-form" novalidate>' +
      // Bẫy bot: người thật không thấy ô này, bot tự điền sẽ bị bỏ qua phía máy chủ.
      '<div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden">' +
        '<label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<fieldset class="tm-form__section"><legend class="tm-form__legend">Thông tin giao hàng</legend>' +
        field("fullName", "Họ và tên", { required: true, autocomplete: "name", placeholder: "Nguyễn Văn A" }) +
        field("phone", "Số điện thoại", { required: true, type: "tel", autocomplete: "tel", inputmode: "tel", placeholder: "0901 234 567" }) +
        zonePicker() +
        field("address", "Địa chỉ giao hàng", { required: true, textarea: true, autocomplete: "street-address",
          placeholder: "Số nhà, đường, phường/xã, tỉnh/thành phố" }) +
        field("note", "Ghi chú cho đơn hàng", { textarea: true, placeholder: "Thời gian nhận hàng, gói quà…" }) +
      "</fieldset>" +
      '<button type="button" class="tm-invoice-toggle" aria-pressed="false" aria-controls="tm-invoice-fields">' +
        '<span class="tm-invoice-toggle__box" aria-hidden="true"></span>' +
        "<span>Yêu cầu xuất hóa đơn VAT cho doanh nghiệp<small>Hóa đơn điện tử sẽ được gửi tới email doanh nghiệp</small></span>" +
      "</button>" +
      '<fieldset class="tm-form__section tm-invoice-fields" id="tm-invoice-fields" hidden>' +
        '<legend class="tm-form__legend">Thông tin xuất hóa đơn</legend>' +
        field("companyName", "Tên doanh nghiệp", { required: true, autocomplete: "organization", placeholder: "Công ty TNHH …" }) +
        field("taxCode", "Mã số thuế", { required: true, inputmode: "numeric", placeholder: "0101234567",
          hint: "10 chữ số, hoặc 13 ký tự dạng 0101234567-001 cho chi nhánh" }) +
        field("companyAddress", "Địa chỉ doanh nghiệp (theo đăng ký kinh doanh)", { required: true, textarea: true }) +
        '<div class="tm-grid-2">' +
          field("invoiceEmail", "Email nhận hóa đơn", { required: true, type: "email", autocomplete: "email", placeholder: "ketoan@congty.vn" }) +
          field("buyerName", "Người mua hàng", { placeholder: "Tên người đại diện" }) +
        "</div>" +
      "</fieldset>" +
    "</form>";
  }

  function renderFab() {
    var t = totals();
    $(".tm-cart-fab__count", fab).textContent = t.count;
    fab.setAttribute("data-empty", t.count === 0 ? "true" : "false");
    fab.setAttribute("aria-label", "Mở giỏ hàng, " + t.count + " sản phẩm");
  }

  function renderItems() {
    if (!itemsEl) return;
    var t = totals();
    var empty = items.length === 0;
    formEl.hidden = empty;

    if (empty) {
      itemsEl.innerHTML = '<div class="tm-cart__empty"><p>Giỏ hàng đang trống</p>Hãy chọn một món trầm bạn yêu thích.</div>';
    } else {
      var rows = items.map(function (it) {
        return '<li class="tm-cart__item" data-key="' + esc(it.key) + '">' +
          (it.image ? '<img class="tm-cart__thumb" src="' + esc(it.image) + '" alt="" loading="lazy">' : '<span class="tm-cart__thumb" aria-hidden="true"></span>') +
          "<div>" +
            '<p class="tm-cart__name">' + esc(it.name) + "</p>" +
            (it.variant ? '<p class="tm-cart__variant">' + esc(it.variant) + "</p>" : "") +
            '<p class="tm-cart__unit">' + giaMon(it).text + "</p>" +
            '<div class="tm-qty" role="group" aria-label="Số lượng ' + esc(it.name) + '">' +
              '<button type="button" data-act="dec" aria-label="Giảm">−</button>' +
              "<span>" + it.qty + "</span>" +
              '<button type="button" data-act="inc" aria-label="Tăng"' + (it.qty >= 99 ? " disabled" : "") + ">+</button>" +
            "</div>" +
          "</div>" +
          '<div><div class="tm-cart__line-total">' + (it.price || giaMon(it).free === it.qty ? fmt(giaMon(it).tien) : "") + "</div>" +
            '<button type="button" class="tm-cart__remove" data-act="remove">Xóa</button></div>' +
        "</li>";
      }).join("");

      var vatPct = Math.round(t.vatRate * 1000) / 10;
      itemsEl.innerHTML =
        '<ul class="tm-cart__items">' + rows + "</ul>" +
        '<div class="tm-cart__summary" aria-live="polite">' +
          '<div class="tm-cart__row"><span>Tạm tính (chưa VAT)</span><span>' + fmt(t.subtotal) + "</span></div>" +
          '<div class="tm-cart__row"><span>Thuế VAT (' + vatPct + "%)</span><span>" + fmt(t.vat) + "</span></div>" +
          '<div class="tm-cart__row"><span>Phí giao hàng</span><span>' + shippingLabel(t) + "</span></div>" +
          '<div class="tm-cart__row tm-cart__row--total"><span>Tổng cộng</span><strong>' + fmt(t.total) + "</strong></div>" +
          '<p class="tm-cart__note">Đã bao gồm thuế VAT ' + vatPct + "%" +
            (t.shippingNote === "quote" ? ", chưa gồm phí vận chuyển." : ".") + (items.some(function (it) { return !it.price && giaMon(it).free < it.qty; }) ? " Món ghi “Báo giá sau” chưa tính vào tổng, Tinh Mộc sẽ gọi báo giá trước khi làm." : "") + "</p>" +
        "</div>";
    }

    footEl.innerHTML = empty
      ? '<button type="button" class="tm-btn tm-btn--ghost" data-close>Tiếp tục khám phá</button>'
      : '<div class="tm-cart__foot-total"><span>Tổng thanh toán (gồm VAT' + (t.shippingNote === "quote" ? ", chưa gồm ship" : "") +
        ')</span><strong>' + fmt(t.total) + "</strong></div>" +
        '<button type="submit" class="tm-btn" form="tm-cart-form">Đặt hàng</button>';
    formEl.id = "tm-cart-form";
    var closeBtn = $("[data-close]", footEl);
    if (closeBtn) closeBtn.addEventListener("click", close);
  }

  function onItemsClick(e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    var key = btn.closest("[data-key]").getAttribute("data-key");
    var it = items.find(function (x) { return x.key === key; });
    if (!it) return;
    var act = btn.getAttribute("data-act");
    if (act === "inc") setQty(key, it.qty + 1);
    else if (act === "dec") setQty(key, it.qty - 1);
    else if (act === "remove") setQty(key, 0);
  }

  /* ---------- Hóa đơn doanh nghiệp ---------- */
  function toggleInvoice(force) {
    invoiceOn = typeof force === "boolean" ? force : !invoiceOn;
    var btn = $(".tm-invoice-toggle", drawer);
    btn.setAttribute("aria-pressed", String(invoiceOn));
    $(".tm-invoice-toggle__box", btn).textContent = invoiceOn ? "✓" : "";
    var box = $("#tm-invoice-fields", drawer);
    box.hidden = !invoiceOn;
    box.querySelectorAll("input, textarea").forEach(function (el) { el.disabled = !invoiceOn; });
    if (invoiceOn && typeof force !== "boolean") $("#tm-f-companyName", drawer).focus();
    saveDraft();
  }

  /* ---------- Kiểm tra dữ liệu ---------- */
  function normPhone(v) { return v.replace(/[\s.\-()]/g, ""); }
  var RULES = {
    fullName: function (v) { return v.trim().length >= 2 || "Vui lòng nhập họ và tên."; },
    phone: function (v) {
      return /^(?:\+?84|0)(?:[35789]\d{8}|2\d{9})$/.test(normPhone(v)) || "Số điện thoại chưa đúng (vd: 0901 234 567).";
    },
    address: function (v) { return v.trim().length >= 10 || "Vui lòng nhập địa chỉ đầy đủ để giao hàng."; },
    companyName: function (v) { return v.trim().length >= 3 || "Vui lòng nhập tên doanh nghiệp."; },
    taxCode: function (v) {
      return /^\d{10}(?:-?\d{3})?$/.test(v.trim()) || "Mã số thuế gồm 10 chữ số, hoặc 10 chữ số + 3 số chi nhánh.";
    },
    companyAddress: function (v) { return v.trim().length >= 10 || "Vui lòng nhập địa chỉ doanh nghiệp."; },
    invoiceEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Email chưa đúng định dạng."; }
  };
  function validateField(el) {
    var rule = RULES[el.name];
    if (!rule || el.disabled) return true;
    var res = rule(el.value || "");
    var wrap = el.closest(".tm-field");
    var ok = res === true;
    wrap.classList.toggle("has-error", !ok);
    el.setAttribute("aria-invalid", String(!ok));
    $(".tm-field__error", wrap).textContent = ok ? "" : res;
    return ok;
  }
  function validateZone() {
    var box = $(".tm-zone", formEl);
    if (!box) return true;
    var ok = !!currentZone();
    box.classList.toggle("has-error", !ok);
    $("#tm-zone-err", box).textContent = ok ? "" : "Vui lòng chọn khu vực giao hàng.";
    return ok;
  }
  function validateAll() {
    var firstBad = null;
    formEl.querySelectorAll("input, textarea").forEach(function (el) {
      if (el.type === "radio") return;
      if (el.name === "address" && !validateZone() && !firstBad) firstBad = $(".tm-zone input", formEl);
      if (!validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) {
      firstBad.focus();
      firstBad.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    return !firstBad;
  }

  /* ---------- Lưu nháp biểu mẫu ---------- */
  var DRAFT_KEY = "tinhmoc.checkout-draft.v1";
  function formData() {
    var d = {};
    formEl.querySelectorAll("input, textarea").forEach(function (el) {
      if (el.name !== "website" && el.type !== "radio") d[el.name] = el.value.trim();
    });
    return d;
  }
  function saveDraft() { save(DRAFT_KEY, { fields: formData(), invoice: invoiceOn, zone: zoneId }); }
  function restoreDraft() {
    var d = load(DRAFT_KEY, null);
    if (d && d.fields) {
      Object.keys(d.fields).forEach(function (k) {
        var el = formEl.elements[k];
        if (el) el.value = d.fields[k];
      });
    }
    toggleInvoice(!!(d && d.invoice));
    if (d && d.zone) setZone(d.zone);
  }
  function setZone(id) {
    var found = ZONES.some(function (z) { return z.id === id; });
    if (!found) return;
    zoneId = id;
    formEl.querySelectorAll('input[name="shipZone"]').forEach(function (r) { r.checked = r.value === id; });
    validateZoneIfShown();
    renderItems();
  }
  function validateZoneIfShown() {
    var box = $(".tm-zone", formEl);
    if (box && box.classList.contains("has-error")) validateZone();
  }

  /* ---------- Gửi đơn ---------- */
  function orderCode() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, "0"); };
    return "TM" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function buildOrder() {
    var f = formData();
    var t = totals();
    return {
      code: orderCode(),
      createdAt: new Date().toISOString(),
      customer: { fullName: f.fullName, phone: normPhone(f.phone), address: f.address, note: f.note || "" },
      shippingZone: currentZone() ? { id: currentZone().id, label: currentZone().label } : null,
      invoice: invoiceOn ? {
        companyName: f.companyName, taxCode: f.taxCode.trim(), companyAddress: f.companyAddress,
        email: f.invoiceEmail, buyerName: f.buyerName || ""
      } : null,
      items: items.map(function (it) {
        // món miễn phí hoặc chưa có giá: ghi rõ vào variant để bảng đơn cũng thấy
        var g = giaMon(it), variant = it.price && !g.free ? it.variant : [it.variant, g.text].filter(Boolean).join(" · ");
        return { id: it.id, name: it.name, variant: variant, unitPrice: it.price, qty: it.qty, lineTotal: g.tien };
      }),
      totals: t,
      pricesIncludeVat: !!config.pricesIncludeVat,
      currency: config.currency
    };
  }

  function orderText(o) {
    var lines = ["ĐƠN HÀNG TINH MỘC " + o.code, ""];
    o.items.forEach(function (it) {
      lines.push("• " + it.name + (it.variant ? " (" + it.variant + ")" : "") + " × " + it.qty + (it.lineTotal ? " = " + fmt(it.lineTotal) : ""));
    });
    lines.push("", "Tạm tính: " + fmt(o.totals.subtotal),
      "VAT " + Math.round(o.totals.vatRate * 1000) / 10 + "%: " + fmt(o.totals.vat),
      "Phí giao hàng: " + shippingLabel(o.totals) + (o.shippingZone ? " (" + o.shippingZone.label + ")" : ""),
      "TỔNG CỘNG: " + fmt(o.totals.total), "",
      "Người nhận: " + o.customer.fullName, "SĐT: " + o.customer.phone, "Địa chỉ: " + o.customer.address);
    if (o.customer.note) lines.push("Ghi chú: " + o.customer.note);
    if (o.invoice) {
      lines.push("", "XUẤT HÓA ĐƠN VAT:", "Công ty: " + o.invoice.companyName, "MST: " + o.invoice.taxCode,
        "Địa chỉ: " + o.invoice.companyAddress, "Email: " + o.invoice.email);
      if (o.invoice.buyerName) lines.push("Người mua: " + o.invoice.buyerName);
    }
    return lines.join("\n");
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!items.length || !validateAll()) return;
    var order = buildOrder();
    var submitBtn = $(".tm-btn[type=submit]", footEl);
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Đang gửi…"; }

    var send = config.endpoint
      ? fetch(config.endpoint, {
          method: "POST",
          // text/plain để tránh preflight CORS — Google Apps Script không hỗ trợ OPTIONS.
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(Object.assign({ website: formEl.elements.website.value }, order))
        }).then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text().then(function (txt) {
            var res;
            try { res = JSON.parse(txt); } catch (err) { return; }
            if (res && res.ok === false) throw new Error(res.error || "Máy chủ từ chối đơn");
          });
        })
      : Promise.resolve();

    send.then(function () {
      var history = load(config.ordersKey, []);
      history.push(order);
      save(config.ordersKey, history.slice(-20));
      document.dispatchEvent(new CustomEvent("tinhmoc:order-placed", { detail: order }));
      items = [];
      save(config.storageKey, items);
      try { window.localStorage.removeItem(DRAFT_KEY); } catch (err) { /* bỏ qua */ }
      renderFab();
      showDone(order);
      document.dispatchEvent(new CustomEvent("tinhmoc:cart-change", { detail: { items: [], totals: totals() } }));
    }).catch(function (err) {
      console.error("[TinhMocCart] Gửi đơn thất bại:", err);
      toast(/^(HTTP|Failed|NetworkError|Load failed)/.test(err.message) || !err.message
        ? "Chưa gửi được đơn. Vui lòng thử lại hoặc liên hệ hotline."
        : err.message);
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Đặt hàng"; }
    });
  }

  function showDone(order) {
    var zalo = config.zalo ? normPhone(config.zalo).replace(/^\+?84/, "0") : "";
    bodyEl.innerHTML =
      '<div class="tm-done">' +
        '<div class="tm-done__mark" aria-hidden="true">✓</div>' +
        "<h3>Cảm ơn quý khách</h3>" +
        '<p>Mã đơn hàng: <span class="tm-done__code">' + esc(order.code) + "</span></p>" +
        "<p>Tổng thanh toán: <strong>" + fmt(order.totals.total) + "</strong> (đã gồm VAT" +
          (order.totals.shippingNote === "quote" ? ", chưa gồm phí vận chuyển" : "") + ")</p>" +
        (order.totals.shippingNote === "quote" ? "<p>Phí vận chuyển (" + esc(order.shippingZone.label) + ") sẽ được báo khi gọi xác nhận.</p>" : "") +
        "<p>Tinh Mộc sẽ gọi xác nhận tới số " + esc(order.customer.phone) + " trong thời gian sớm nhất.</p>" +
        (order.invoice ? "<p>Hóa đơn VAT sẽ được gửi tới " + esc(order.invoice.email) + ".</p>" : "") +
        '<div class="tm-done__actions">' +
          (zalo ? '<button type="button" class="tm-btn" data-zalo>Gửi đơn qua Zalo</button>' : "") +
          (config.hotline ? '<a class="tm-btn tm-btn--ghost" style="text-decoration:none;text-align:center" href="tel:' +
            esc(normPhone(config.hotline)) + '">Gọi hotline ' + esc(config.hotline) + "</a>" : "") +
          '<button type="button" class="tm-btn tm-btn--ghost" data-copy>Sao chép thông tin đơn</button>' +
        "</div>" +
      "</div>";
    footEl.innerHTML = '<button type="button" class="tm-btn tm-btn--ghost" data-close>Tiếp tục mua sắm</button>';
    $("[data-close]", footEl).addEventListener("click", function () { close(); resetBody(); });

    var text = orderText(order);
    var copyBtn = $("[data-copy]", bodyEl);
    copyBtn.addEventListener("click", function () { copy(text).then(function () { toast("Đã sao chép thông tin đơn"); }); });
    var zaloBtn = $("[data-zalo]", bodyEl);
    if (zaloBtn) zaloBtn.addEventListener("click", function () {
      copy(text).finally(function () {
        toast("Đã sao chép đơn — dán vào khung chat Zalo");
        window.open("https://zalo.me/" + zalo, "_blank", "noopener");
      });
    });
  }

  function resetBody() {
    bodyEl.innerHTML = "";
    bodyEl.appendChild(itemsEl);
    bodyEl.appendChild(formEl);
    formEl.reset();
    formEl.querySelectorAll(".has-error").forEach(function (el) { el.classList.remove("has-error"); });
    toggleInvoice(false);
    zoneId = ZONES.length === 1 ? ZONES[0].id : "";
    renderItems();
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* bỏ qua */ }
      ta.remove();
      resolve();
    });
  }

  /* ---------- Mở / đóng ---------- */
  function open() {
    if (!drawer) return;
    if (drawer.classList.contains("is-open")) return;
    if (!bodyEl.contains(itemsEl)) resetBody();
    lastFocus = document.activeElement;
    drawer.classList.add("is-open");
    overlay.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    lockScroll();
    setTimeout(function () { $(".tm-cart__close", drawer).focus(); }, 50);
  }
  function close() {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    unlockScroll();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  /* Khóa cuộn trang nền. iOS Safari bỏ qua overflow:hidden trên body nên phải
     cố định body tại vị trí đang cuộn rồi trả lại khi đóng giỏ. */
  var IS_IOS = /iP(hone|ad|od)/.test(navigator.platform) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var savedScrollY = 0, lockCount = 0;
  // Đếm số lớp đang khóa (cửa sổ sản phẩm + giỏ hàng có thể chồng nhau)
  function lockScroll() {
    if (lockCount++ > 0) return;
    document.body.classList.add("tm-cart-lock");
    if (IS_IOS) {
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      document.body.style.top = -savedScrollY + "px";
      document.body.classList.add("tm-cart-lock-ios");
    }
  }
  function unlockScroll() {
    if (lockCount === 0 || --lockCount > 0) return;
    document.body.classList.remove("tm-cart-lock");
    if (IS_IOS && document.body.classList.contains("tm-cart-lock-ios")) {
      document.body.classList.remove("tm-cart-lock-ios");
      document.body.style.top = "";
      var html = document.documentElement, prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, savedScrollY);
      html.style.scrollBehavior = prev;
    }
  }

  function onKeydown(e) {
    if (e.key === "Escape") { close(); return; }
    if (e.key !== "Tab") return;
    var f = drawer.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled])');
    var vis = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null; });
    if (!vis.length) return;
    var first = vis[0], last = vis[vis.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2400);
  }
  function bump() {
    fab.classList.remove("is-bump");
    void fab.offsetWidth;
    fab.classList.add("is-bump");
  }

  /* ---------- Bắt sự kiện trên toàn trang (hoạt động cả với nội dung React) ---------- */
  document.addEventListener("click", function (e) {
    var addBtn = e.target.closest("[data-add-to-cart]");
    if (addBtn) {
      e.preventDefault();
      var d = addBtn.dataset;
      add({ id: d.id, name: d.name, price: d.price, image: d.image, variant: d.variant, qty: d.qty });
      return;
    }
    if (e.target.closest("[data-open-cart]")) { e.preventDefault(); open(); }
  });

  function init() {
    build();
    if (!config.showFab) fab.hidden = true;
    renderItems();
    renderFab();
    document.dispatchEvent(new CustomEvent("tinhmoc:cart-change", { detail: { items: items.slice(), totals: totals() } }));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.TinhMocCart = {
    add: add,
    open: open,
    close: close,
    clear: clear,
    setQty: setQty,
    getItems: function () { return items.slice(); },
    getTotals: totals,
    lockScroll: lockScroll,
    unlockScroll: unlockScroll,
    configure: function (opts) { Object.assign(config, opts || {}); renderItems(); }
  };
})();
