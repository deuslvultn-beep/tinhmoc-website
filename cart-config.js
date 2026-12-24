/* ==========================================================================
   Tinh Mộc — Cấu hình giỏ hàng (dùng chung cho mọi trang)
   Nạp file này TRƯỚC cart.js.
   ========================================================================== */
window.TINHMOC_CART_CONFIG = {
  // Google Apps Script nhận đơn → Google Sheet (xem google-sheet/HUONG-DAN.md)
  endpoint: "https://script.google.com/macros/s/AKfycbxjTUGMuiFXb15GKfixvKAPtYz_zvV09Na-zTH65_TIDfUQ4yESfMOFnQag8NDk8t8gUQ/exec",

  // Thuế VAT 8% (chủ shop xác nhận). Giá niêm yết chưa gồm VAT.
  vatRate: 0.08,
  pricesIncludeVat: false,

  // Phí giao hàng theo khu vực. fee: null = "Báo phí sau" (tùy khu vực, báo khi gọi xác nhận).
  shippingZones: [
    // Nội thành: miễn phí từ 2 triệu; dưới 2 triệu tính theo biểu phí SPX (báo khi gọi xác nhận)
    { id: "hcm", label: "Nội thành TP.HCM", fee: null, freeFrom: 2000000, quoteLabel: "Theo biểu phí SPX" },
    { id: "tinh", label: "Tỉnh/thành khác", fee: null, quoteLabel: "Báo phí sau" }
  ],

  // Đế trầm khắc tên: miễn phí cho đơn từ mức này (tạm tính, chưa VAT). qty = số đế được miễn phí mỗi đơn.
  // Dưới mức này, hoặc đế thứ hai trở đi, giỏ ghi "Báo giá sau". Đặt from: 0 để tắt ưu đãi.
  freeCustom: { idPrefix: "de-tram-khac-ten-", from: 2000000, qty: 1 },

  // Liên hệ hiển thị ở màn hình xác nhận đơn (để "" thì ẩn nút)
  hotline: "0329 495 504",
  zalo: "0329495504",

  // Workshop Ươm: khung giờ (day: 0 = Chủ nhật … 6 = Thứ 7), hiện buổi trong số tuần tới, tối đa số người/lượt
  workshop: {
    slots: [{ day: 6, time: "9:00" }, { day: 0, time: "14:00" }],
    weeksAhead: 4,
    maxGuests: 10
  },

  // Header website đã có nút "Giỏ · N" nên ẩn nút giỏ nổi góc màn hình
  showFab: false
};
