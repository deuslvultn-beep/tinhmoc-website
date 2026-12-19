/* @ds-bundle: {"format":4,"namespace":"TinhMCDesignSystem_5a6ac3","components":[{"name":"CollectionGrid","sourcePath":"ui_kits/landing/CollectionGrid.jsx"},{"name":"Footer","sourcePath":"ui_kits/landing/Footer.jsx"},{"name":"GiftSetsList","sourcePath":"ui_kits/landing/GiftSetsList.jsx"},{"name":"Header","sourcePath":"ui_kits/landing/Header.jsx"},{"name":"LandingHero","sourcePath":"ui_kits/landing/LandingHero.jsx"},{"name":"PhilosophyBlock","sourcePath":"ui_kits/landing/PhilosophyBlock.jsx"},{"name":"StorySection","sourcePath":"ui_kits/landing/StorySection.jsx"},{"name":"WorkshopCTA","sourcePath":"ui_kits/landing/WorkshopCTA.jsx"},{"name":"BoxFront","sourcePath":"ui_kits/packaging/BoxFront.jsx"},{"name":"HangTag","sourcePath":"ui_kits/packaging/HangTag.jsx"},{"name":"SleeveLabel","sourcePath":"ui_kits/packaging/SleeveLabel.jsx"},{"name":"ThankYouCard","sourcePath":"ui_kits/packaging/ThankYouCard.jsx"}],"sourceHashes":{"ui_kits/landing/CollectionGrid.jsx":"5cc1d7c7e881","ui_kits/landing/Footer.jsx":"cc85d6317bb8","ui_kits/landing/GiftSetsList.jsx":"637808a39a7f","ui_kits/landing/Header.jsx":"db915f9d6714","ui_kits/landing/LandingHero.jsx":"7c512881241f","ui_kits/landing/PhilosophyBlock.jsx":"3bd657d56c50","ui_kits/landing/StorySection.jsx":"4dba6da66fc1","ui_kits/landing/WorkshopCTA.jsx":"f3550656d263","ui_kits/landing/tweaks-panel.jsx":"6591467622ed","ui_kits/packaging/BoxFront.jsx":"2814302091c1","ui_kits/packaging/HangTag.jsx":"dc4d0ea1539d","ui_kits/packaging/SleeveLabel.jsx":"ffcdcc3c4035","ui_kits/packaging/ThankYouCard.jsx":"c995f1ff050f"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.TinhMCDesignSystem_5a6ac3 = window.TinhMCDesignSystem_5a6ac3 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// ui_kits/landing/CollectionGrid.jsx
try { (() => {
/* global React */
const SKUS = [{
  id: "dac-ma",
  name: "Đắc Mã",
  tag: "Khởi đầu thuận vận",
  couplet: "Khởi đầu thuận vận,\nBước đầu đã đúng duyên.",
  price: "189.000₫",
  img: "assets/web/product-dac-ma.jpg"
}, {
  id: "phuc-trach",
  name: "Phúc Trạch",
  tag: "Hương giữ nếp nhà",
  couplet: "Hương giữ nếp nhà —\nNếp nhà giữ phúc.",
  price: "550.000₫ – 2.500.000₫",
  img: "assets/web/product-phuc-trach.jpg"
}, {
  id: "nha-loc",
  name: "Nhã Lộc",
  tag: "Lộc đến nhẹ nhàng",
  couplet: "Lộc đến nhẹ nhàng,\nkhông phô trương.",
  price: "1.500.000₫ – 2.500.000₫",
  img: "assets/web/product-nha-loc.jpg"
}, {
  id: "duong-phuc",
  name: "Dưỡng Phúc",
  tag: "Bền vận lâu dài",
  couplet: "Dưỡng hương — dưỡng phúc,\nbền vận lâu dài.",
  price: "2.500.000₫ – 5.000.000₫",
  img: "assets/web/product-duong-phuc.jpg"
}];
function CollectionGrid({
  onSelect,
  items
} = {}) {
  return /*#__PURE__*/React.createElement("section", {
    id: "collection",
    style: {
      background: "var(--bg)",
      padding: "96px 56px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1280,
      margin: "0 auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      marginBottom: 48
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: "var(--fg2)"
    }
  }, "Bộ sưu tập linh thú"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-serif)",
      fontSize: 44,
      margin: "10px 0 0",
      color: "var(--fg1)"
    }
  }, "B\u1ED1n linh th\xFA \u2014 B\u1ED1n n\u1EBFp s\u1ED1ng")), /*#__PURE__*/React.createElement("a", {
    style: {
      fontSize: 12,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color: "var(--fg1)",
      borderBottom: "1px solid var(--border-strong)",
      paddingBottom: 2,
      textDecoration: "none",
      cursor: "pointer"
    },
    href: "#gift-sets",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("gifts"); } }
  }, "Xem t\u1EA5t c\u1EA3 \u2192")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      gap: 24
    }
  }, (items || SKUS).map(s => /*#__PURE__*/React.createElement("article", {
    key: s.id,
    className: "tm-card",
    role: "button",
    tabIndex: 0,
    "aria-label": s.name + (s.price ? " — " + s.price : ""),
    onKeyDown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.(s); } },
    onClick: () => onSelect?.(s),
    style: {
      background: "var(--bg-alt)",
      cursor: "pointer",
      display: "flex",
      flexDirection: "column",
      transition: "box-shadow .4s"
    },
    onMouseEnter: e => e.currentTarget.style.boxShadow = "var(--shadow-warm)",
    onMouseLeave: e => e.currentTarget.style.boxShadow = "none"
  }, /*#__PURE__*/React.createElement("img", {
    loading: "lazy",
    decoding: "async",
    src: s.img,
    style: {
      width: "100%",
      aspectRatio: "1/1",
      objectFit: "cover",
      display: "block"
    },
    alt: ""
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 22,
      display: "flex",
      flexDirection: "column",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.2em",
      textTransform: "uppercase",
      color: "var(--fg2)"
    }
  }, s.tag), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 32,
      lineHeight: 1.05,
      color: "var(--fg1)"
    }
  }, s.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 13,
      lineHeight: 1.5,
      color: "var(--fg1)",
      whiteSpace: "pre-line"
    }
  }, s.couplet), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 14,
      color: "var(--fg1)"
    }
  }, s.price)))))));
}
window.CollectionGrid = CollectionGrid;
Object.assign(__ds_scope, { CollectionGrid });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/CollectionGrid.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/Footer.jsx
try { (() => {
/* global React */
function Footer({
  contact
} = {}) {
  contact = contact || {};
  const h = {
    fontSize: 10,
    letterSpacing: "0.22em",
    textTransform: "uppercase",
    color: "var(--fg-on-dark-2)",
    marginBottom: 16
  };
  const l = {
    display: "block",
    fontSize: 13,
    color: "var(--fg-on-dark)",
    textDecoration: "none",
    padding: "5px 0",
    cursor: "pointer"
  };
  return /*#__PURE__*/React.createElement("footer", {
    style: {
      background: "var(--bg-darker)",
      color: "var(--fg-on-dark)",
      padding: "72px 56px 40px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1280,
      margin: "0 auto",
      display: "grid",
      gridTemplateColumns: "1.5fr 1fr 1fr 1.2fr",
      gap: 48
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("img", {
    src: "assets/web/logo-tinhmoc-cream.png",
    style: {
      height: 68,
      display: "block"
    },
    alt: ""
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 14,
      color: "var(--fg-on-dark-2)",
      marginTop: 20,
      maxWidth: 280
    }
  }, "Tr\u1EA7m Vi\u1EC7t c\xF3 h\u1ED3n \u2014 Di s\u1EA3n c\xF3 gu.")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: h
  }, "S\u1EA3n ph\u1EA9m"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "#collection",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("collection"); } }
  }, "N\u1EE5 tr\u1EA7m"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "#collection",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("collection"); } }
  }, "Nhang tr\u1EA7m"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "#collection",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("collection"); } }
  }, "V\xF2ng tr\u1EA7m"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "#gift-sets",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("gifts"); } }
  }, "Bộ quà tặng")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: h
  }, "Tinh M\u1ED9c"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "#hanh-trinh",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("story"); } }
  }, "C\xE2u chuy\u1EC7n"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "#workshop",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("workshop"); } }
  }, "Workshop \u01AF\u01A1m"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "https://www.facebook.com/p/Tinh-M%E1%BB%99c-61581332090137/",
    target: "_blank",
    rel: "noopener noreferrer"
  }, "C\u1ED9ng \u0111\u1ED3ng"), /*#__PURE__*/React.createElement("a", {
    style: l,
    href: "https://zalo.me/" + String((window.TINHMOC_CART_CONFIG || {}).zalo || "0329495504").replace(/\D/g, ""),
    target: "_blank",
    rel: "noopener noreferrer"
  }, "Li\xEAn h\u1EC7")), /*#__PURE__*/(function () {
    var LINK = { color: "var(--fg-on-dark)", textDecoration: "none" };
    function ic() {
      var kids = Array.prototype.slice.call(arguments);
      return React.createElement("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", style: { flex: "0 0 auto", opacity: 0.8, marginTop: 1 } }, kids);
    }
    var I = {
      phone: ic(React.createElement("path", { key: "a", d: "M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" })),
      mail: ic(React.createElement("rect", { key: "a", x: "3", y: "5", width: "18", height: "14", rx: "1.5" }), React.createElement("path", { key: "b", d: "M3.5 6.5l8.5 6 8.5-6" })),
      cam: ic(React.createElement("rect", { key: "a", x: "3", y: "6", width: "18", height: "14", rx: "3" }), React.createElement("circle", { key: "b", cx: "12", cy: "13", r: "3.4" }), React.createElement("path", { key: "c", d: "M8 6l1.4-2h5.2L16 6" })),
      globe: ic(React.createElement("circle", { key: "a", cx: "12", cy: "12", r: "8.5" }), React.createElement("path", { key: "b", d: "M3.5 12h17M12 3.5c2.3 2.4 3.4 5.4 3.4 8.5S14.3 18.1 12 20.5c-2.3-2.4-3.4-5.4-3.4-8.5S9.7 5.9 12 3.5z" }))
    };
    function row(key, icon, href, label, ext) {
      return React.createElement("div", { key: key, style: { display: "flex", alignItems: "flex-start", gap: 9, marginBottom: 9 } },
        icon,
        React.createElement("a", ext
          ? { href: href, target: "_blank", rel: "noopener noreferrer", style: LINK }
          : { href: href, style: LINK }, label));
    }
    var rows = [];
    if (contact.phone) rows.push(row("ph", I.phone, "tel:" + String(contact.phone).replace(/[^0-9+]/g, ""), contact.phone, false));
    if (contact.email) rows.push(row("em", I.mail, "mailto:" + contact.email, contact.email, false));
    if (contact.instagram) rows.push(row("ig", I.cam, "https://instagram.com/" + contact.instagram, "@" + contact.instagram, true));
    if (contact.facebook) rows.push(row("fb", I.globe, contact.facebook, contact.facebookLabel || "Facebook", true));
    return React.createElement("div", null,
      React.createElement("div", { style: h }, "Liên hệ"),
      React.createElement("div", { style: { fontSize: 12, color: "var(--fg-on-dark-2)", marginTop: 16, lineHeight: 1.5 } },
        rows,
        React.createElement("p", { style: { marginTop: 14, lineHeight: 1.7 } },
          contact.address || "315/7 Đ. Lê Văn Sỹ, Phường 13, Nhiêu Lộc, Hồ Chí Minh, Việt Nam")));
  })()), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: "1px solid rgba(237,229,212,.15)",
      marginTop: 56,
      paddingTop: 24,
      display: "flex",
      justifyContent: "space-between",
      fontSize: 11,
      color: "var(--fg-on-dark-2)",
      letterSpacing: "0.1em"
    }
  }, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 TINH M\u1ED8C"), /*#__PURE__*/React.createElement("span", null, "Tr\u1EA7m Vi\u1EC7t \xB7 Heritage \xB7 Ho Chi Minh City")));
}
window.Footer = Footer;
Object.assign(__ds_scope, { Footer });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/Footer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/GiftSetsList.jsx
try { (() => {
/* global React */
const GIFT_SETS = [{
  id: "co-ban",
  tier: "Hộp Cơ Bản",
  name: "Nếp nhỏ",
  couplet: "Một nụ cho buổi sớm,\nmột nén cho buổi chiều.",
  contents: ["1 hũ 20 nụ trầm Đắc Mã", "Thiệp viết tay"],
  price: "1.268.000₫",
  img: "assets/web/product-flatlay-standard.jpg",
  accent: "var(--tm-olive-500)"
}, {
  id: "thanh-lich",
  tier: "Hộp Thanh Lịch",
  name: "Nếp nhà",
  couplet: "Hương giữ nếp nhà —\nNếp nhà giữ phúc.",
  contents: ["1 hũ 20 nụ trầm Phúc Trạch", "1 bó nhang trầm 10cm", "1 đế gỗ mun", "Thiệp song ngữ VN/EN"],
  price: "3.300.000₫",
  img: "assets/web/product-flatlay-premium.jpg",
  accent: "var(--tm-olive-700)",
  featured: true
}, {
  id: "di-san",
  tier: "Hộp Di Sản",
  name: "Nếp phúc",
  couplet: "Dưỡng hương — dưỡng phúc,\nbền vận lâu dài.",
  contents: ["Hũ 20 nụ trầm Dưỡng Phúc", "Nhang trầm dài 21cm", "Vòng trầm đeo tay", "Sách nhỏ về trầm Việt"],
  price: "2.300.000₫",
  img: "assets/web/tet-2026.jpg",
  accent: "var(--tm-espresso-700)"
}];
function GiftSetsList({
  items
} = {}) {
  return /*#__PURE__*/React.createElement("section", {
    id: "gift-sets",
    style: {
      background: "var(--bg-alt)",
      padding: "112px 56px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1280,
      margin: "0 auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr auto",
      alignItems: "end",
      gap: 48,
      marginBottom: 56
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: "0.28em",
      textTransform: "uppercase",
      color: "var(--tm-olive-700)"
    }
  }, "::: Bộ quà tặng :::"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 72,
      lineHeight: 1.02,
      margin: "16px 0 0",
      color: "var(--fg1)",
      maxWidth: 720
    }
  }, "G\xF3i s\u1EB5n ph\xFAc l\u1ED9c,", /*#__PURE__*/React.createElement("br", null), "gửi trao cả nếp nhà.")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 16,
      lineHeight: 1.6,
      color: "var(--fg1)",
      maxWidth: 320,
      borderLeft: "1px solid var(--tm-olive-500)",
      paddingLeft: 20
    }
  }, "Ba m\u1EE9c qu\xE0 \u2014 m\u1ED9t tinh th\u1EA7n. M\u1ED7i h\u1ED9p \u0111\u1EC1u k\xE8m thi\u1EC7p vi\u1EBFt tay v\xE0 b\u1ECDc l\u1EE5a \u0111\u0169i tay l\xE0m.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1.3fr 1fr",
      gap: 20,
      alignItems: "stretch"
    }
  }, (items || GIFT_SETS).map((g, i) => /*#__PURE__*/React.createElement("article", {
    key: g.id,
    style: {
      background: g.featured ? "var(--tm-espresso-800)" : "var(--bg)",
      color: g.featured ? "var(--fg-on-dark)" : "var(--fg1)",
      padding: 32,
      display: "flex",
      flexDirection: "column",
      position: "relative",
      transition: "transform .5s var(--ease-standard), box-shadow .5s"
    },
    onMouseEnter: e => {
      e.currentTarget.style.transform = "translateY(-4px)";
      e.currentTarget.style.boxShadow = "var(--shadow-warm)";
    },
    onMouseLeave: e => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "none";
    }
  }, g.featured && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      top: -12,
      left: 32,
      background: "var(--tm-olive-500)",
      color: "var(--tm-espresso-800)",
      fontSize: 10,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      padding: "6px 12px"
    }
  }, "\u0110\u01B0\u1EE3c ch\u1ECDn nhi\u1EC1u nh\u1EA5t"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: g.featured ? "var(--tm-olive-300)" : "var(--fg2)"
    }
  }, g.tier), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 10,
      letterSpacing: "0.1em",
      color: g.featured ? "var(--fg-on-dark-2)" : "var(--fg3)"
    }
  }, "0", i + 1, " / 03")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 48,
      lineHeight: 1.05,
      margin: "2px 0 14px"
    }
  }, g.name), /*#__PURE__*/React.createElement("img", {
    loading: "lazy",
    decoding: "async",
    src: g.img,
    style: {
      width: "100%",
      aspectRatio: "4/3",
      objectFit: "cover",
      display: "block",
      marginBottom: 20
    },
    alt: ""
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 15,
      lineHeight: 1.55,
      whiteSpace: "pre-line",
      marginBottom: 20,
      color: g.featured ? "var(--fg-on-dark)" : "var(--fg1)"
    }
  }, g.couplet), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: `1px solid ${g.featured ? "rgba(215,203,190,0.18)" : "var(--hairline-strong)"}`,
      paddingTop: 16,
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.2em",
      textTransform: "uppercase",
      color: g.featured ? "var(--tm-olive-300)" : "var(--fg2)",
      marginBottom: 10
    }
  }, "B\xEAn trong h\u1ED9p"), /*#__PURE__*/React.createElement("ul", {
    style: {
      listStyle: "none",
      padding: 0,
      margin: 0,
      display: "flex",
      flexDirection: "column",
      gap: 6
    }
  }, g.contents.map((c, j) => /*#__PURE__*/React.createElement("li", {
    key: j,
    style: {
      display: "flex",
      gap: 10,
      fontSize: 13,
      lineHeight: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: g.accent,
      flexShrink: 0
    }
  }, "\u2014"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: g.featured ? "var(--fg-on-dark)" : "var(--fg1)"
    }
  }, c))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "auto",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: g.featured ? "var(--fg-on-dark-2)" : "var(--fg2)"
    }
  }, "T\u1EEB"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 22,
      color: g.featured ? "var(--fg-on-dark)" : "var(--fg1)"
    }
  }, g.price)), /*#__PURE__*/React.createElement("button", {
    style: {
      background: g.featured ? "var(--tm-cream-50)" : "var(--tm-espresso-600)",
      color: g.featured ? "var(--tm-espresso-800)" : "var(--tm-cream-50)",
      border: 0,
      padding: "11px 20px",
      fontFamily: "var(--font-sans)",
      fontSize: 12,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      cursor: "pointer"
    },
    onClick: () => window.TinhMocCart && window.TinhMocCart.add({
      id: "hop-qua-" + (g.id || g.name),
      name: "H\u1ED9p qu\xE0 " + g.name,
      variant: g.tier,
      price: g.priceValue || g.price,
      image: g.img
    })
  }, "Ch\u1ECDn h\u1ED9p \u2192"))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 40,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: 24,
      borderTop: "1px solid var(--hairline-strong)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 32,
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 14,
      color: "var(--fg1)"
    }
  }, /*#__PURE__*/React.createElement("span", null, "Giao t\u1EADn n\u01A1i trong n\u1ED9i th\xE0nh HCM"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--fg3)"
    }
  }, "\xB7"), /*#__PURE__*/React.createElement("span", null, "Thi\u1EC7p vi\u1EBFt tay theo y\xEAu c\u1EA7u"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--fg3)"
    }
  }, "\xB7"), /*#__PURE__*/React.createElement("span", null, "\u0110\u1EB7t tr\u01B0\u1EDBc t\u1ED1i thi\u1EC3u 48h")), /*#__PURE__*/React.createElement("a", {
    // Tư vấn đặt số lượng lớn → mở Zalo của Tinh Mộc (số trong cart-config.js)
    href: "https://zalo.me/" + String((window.TINHMOC_CART_CONFIG || {}).zalo || "0329495504").replace(/\D/g, ""),
    target: "_blank",
    rel: "noopener",
    style: {
      fontSize: 12,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      color: "var(--fg1)",
      borderBottom: "1px solid var(--border-strong)",
      paddingBottom: 2,
      cursor: "pointer",
      textDecoration: "none"
    }
  }, "T\u01B0 v\u1EA5n \u0111\u1EB7t s\u1ED1 l\u01B0\u1EE3ng l\u1EDBn \u2192"))));
}
window.GiftSetsList = GiftSetsList;
Object.assign(__ds_scope, { GiftSetsList });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/GiftSetsList.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/Header.jsx
try { (() => {
/* global React */
const {
  useState
} = React;
function Header({
  onNav,
  lang
} = {}) {
  // Số món trong giỏ: cart.js phát sự kiện "tinhmoc:cart-change" mỗi khi giỏ thay đổi
  const [cartCount, setCartCount] = React.useState(() => window.TinhMocCart ? window.TinhMocCart.getTotals().count : 0);
  React.useEffect(() => {
    const onChange = e => setCartCount(e.detail.totals.count);
    document.addEventListener("tinhmoc:cart-change", onChange);
    if (window.TinhMocCart) setCartCount(window.TinhMocCart.getTotals().count);
    return () => document.removeEventListener("tinhmoc:cart-change", onChange);
  }, []);
  const linkStyle = {
    fontFamily: "var(--font-sans)",
    fontSize: 13,
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    color: "var(--fg1)",
    textDecoration: "none",
    cursor: "pointer",
    padding: "6px 2px"
  };
  return /*#__PURE__*/React.createElement("header", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "20px 56px",
      background: "var(--bg)",
      borderBottom: "1px solid var(--hairline)",
      position: "sticky",
      top: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    "aria-label": "Tinh M\u1ED9c \u2014 v\u1EC1 \u0111\u1EA7u trang",
    onClick: e => { e.preventDefault(); onNav("home"); },
    style: {
      cursor: "pointer",
      display: "flex",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/web/logo-tinhmoc-cream.png",
    style: {
      height: 36,
      display: "block"
    },
    alt: "Tinh M\u1ED9c"
  })), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: "flex",
      gap: 40
    }
  }, /*#__PURE__*/React.createElement("a", {
    style: linkStyle,
    onClick: () => onNav("collection")
  }, "B\u1ED9 s\u01B0u t\u1EADp"), /*#__PURE__*/React.createElement("a", {
    style: linkStyle,
    onClick: () => onNav("gifts")
  }, "B\u1ED9 qu\xE0 t\u1EB7ng"), /*#__PURE__*/React.createElement("a", {
    style: linkStyle,
    onClick: () => onNav("workshop")
  }, "Workshop"), /*#__PURE__*/React.createElement("a", {
    style: linkStyle,
    onClick: () => onNav("story")
  }, "C\xE2u chuy\u1EC7n"), /*#__PURE__*/React.createElement("a", {
    style: linkStyle,
    onClick: () => onNav("contact")
  }, "Li\xEAn h\u1EC7")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 20,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("a", {
    style: { ...linkStyle, fontSize: 11 },
    title: lang === "en" ? "Chuyển sang tiếng Việt" : "Switch to English",
    onClick: () => onNav && onNav("lang")
  }, React.createElement("span", { style: { opacity: lang === "en" ? 0.45 : 1 } }, "VN"), " / ", React.createElement("span", { style: { opacity: lang === "en" ? 1 : 0.45 } }, "EN")), /*#__PURE__*/React.createElement("a", {
    href: "#gio-hang",
    role: "button",
    "aria-label": (lang === "en" ? "Open cart, " : "M\u1EDF gi\u1ECF h\xE0ng, ") + cartCount,
    style: {
      ...linkStyle,
      border: "1px solid var(--border-strong)",
      padding: "8px 18px"
    },
    onClick: e => { e.preventDefault(); window.TinhMocCart && window.TinhMocCart.open(); }
  }, (lang === "en" ? "Cart" : "Gi\u1ECF") + " \xB7 " + cartCount)));
}
window.Header = Header;
Object.assign(__ds_scope, { Header });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/Header.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/LandingHero.jsx
try { (() => {
/* global React */
function LandingHero({
  onCTA
}) {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      position: "relative",
      background: "var(--bg-dark)",
      color: "var(--fg-on-dark)",
      padding: "96px 56px 112px",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 48,
      alignItems: "center",
      maxWidth: 1280,
      margin: "0 auto"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      marginBottom: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: "var(--fg-on-dark-2)"
    }
  }, "Bộ sưu tập mới"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 13,
      color: "var(--fg-on-dark-2)"
    }
  }, "New Collection")), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 88,
      lineHeight: 1.02,
      margin: 0,
      color: "var(--fg-on-dark)",
      letterSpacing: "-0.01em"
    }
  }, "H\u01B0\u01A1ng linh", /*#__PURE__*/React.createElement("br", null), "h\u1ED9i t\u1EE5"), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 48,
      height: 1,
      background: "var(--tm-amber-500)",
      margin: "32px 0"
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 20,
      lineHeight: 1.55,
      maxWidth: 420,
      color: "var(--fg-on-dark)",
      margin: 0
    }
  }, "Tr\u1EA7m Vi\u1EC7t c\xF3 h\u1ED3n \u2014", /*#__PURE__*/React.createElement("br", null), "Di s\u1EA3n c\xF3 gu."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14,
      lineHeight: 1.7,
      maxWidth: 440,
      color: "var(--fg-on-dark-2)",
      marginTop: 20
    }
  }, "Bốn linh thú. Bốn nếp sống. Gói trọn trong hương trầm Việt — dành cho người đủ gu để chọn quà tối giản mà sâu."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 14,
      marginTop: 36
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => onCTA?.("gifts"),
    style: {
      background: "var(--tm-cream-50)",
      color: "var(--tm-espresso-800)",
      border: 0,
      padding: "14px 28px",
      fontFamily: "var(--font-sans)",
      fontSize: 13,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      cursor: "pointer"
    }
  }, "Khám phá bộ quà tặng"), /*#__PURE__*/React.createElement("button", {
    onClick: () => onCTA?.("workshop"),
    style: {
      background: "transparent",
      color: "var(--tm-cream-50)",
      border: "1px solid var(--tm-cream-50)",
      padding: "14px 28px",
      fontFamily: "var(--font-sans)",
      fontSize: 13,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      cursor: "pointer"
    }
  }, "Workshop \u01AF\u01A1m"))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement("picture", null,
    React.createElement("source", { srcSet: "assets/web/illustration-linh-thu.webp", type: "image/webp" }),
    React.createElement("img", {
    src: "assets/web/illustration-linh-thu.png",
    width: 1200,
    height: 1200,
    fetchpriority: "high",
    style: {
      width: "100%",
      height: "auto",
      display: "block"
    },
    alt: "Linh th\xFA"
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      right: 56,
      bottom: 24,
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 12,
      color: "var(--fg-on-dark-2)"
    }
  }, "Hương giữ nếp nhà — Nếp nhà giữ phúc."));
}
window.LandingHero = LandingHero;
Object.assign(__ds_scope, { LandingHero });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/LandingHero.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/PhilosophyBlock.jsx
try { (() => {
/* global React */
function PhilosophyBlock() {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: "var(--bg-dark)",
      color: "var(--fg-on-dark)",
      padding: "128px 56px",
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 720,
      margin: "0 auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: "var(--fg-on-dark-2)",
      marginBottom: 28
    }
  }, "::: Tri\u1EBFt l\xFD :::"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 64,
      lineHeight: 1.1,
      color: "var(--fg-on-dark)"
    }
  }, "H\u01B0\u01A1ng gi\u1EEF n\u1EBFp nh\xE0", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--tm-amber-300)"
    }
  }, "N\u1EBFp nh\xE0 gi\u1EEF ph\xFAc.")), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 40,
      height: 1,
      background: "var(--tm-amber-500)",
      margin: "40px auto"
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 18,
      lineHeight: 1.7,
      color: "var(--fg-on-dark-2)",
      margin: 0
    }
  }, "Tinh M\u1ED9c kh\xF4ng b\xE1n h\u01B0\u01A1ng \u2014 Tinh M\u1ED9c g\xF3i l\u1EA1i m\u1ED9t th\xF3i quen.", /*#__PURE__*/React.createElement("br", null), "M\u1ED9t n\u1EBFp s\u1ED1ng ch\u1EADm, \u0111\u1EE7, v\xE0 Vi\u1EC7t.")));
}
window.PhilosophyBlock = PhilosophyBlock;
Object.assign(__ds_scope, { PhilosophyBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/PhilosophyBlock.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/StorySection.jsx
try { (() => {
/* global React */
function StorySection({
  story
} = {}) {
  story = story || {};
  return /*#__PURE__*/React.createElement("section", {
    id: "story",
    style: {
      background: "var(--bg-alt)",
      padding: "96px 56px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1040,
      margin: "0 auto",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 56,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: "var(--fg2)"
    }
  }, (story.eyebrow || "N\u1EBFp \xB7 Di s\u1EA3n")), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 48,
      margin: "12px 0 24px",
      lineHeight: 1.1,
      color: "var(--fg1)"
    }
  }, (story.heading || "Từ nếp nhà Việt đến nếp sống hôm nay.")), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 15,
      lineHeight: 1.75,
      color: "var(--fg1)",
      maxWidth: 440
    }
  }, (story.body || "M\u1ED7i c\xE2y tr\u1EA7m l\xE0 m\u1ED9t c\xE2u chuy\u1EC7n d\xE0i h\u01A1n tr\u0103m n\u0103m. Ch\xFAng t\xF4i ch\u1EC9 k\u1EC3 l\u1EA1i, nh\u1EB9 th\xF4i \u2014 b\u1EB1ng m\u1ED9t n\u1EE5, m\u1ED9t n\xE9n, m\u1ED9t chi\u1EBFc v\xF2ng.")), /*#__PURE__*/React.createElement("a", {
    href: "#hanh-trinh",
    onClick: e => { if (window.tmNav) { e.preventDefault(); window.tmNav("story"); } },
    style: {
      marginTop: 22,
      display: "inline-block",
      fontSize: 12,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      color: "var(--fg1)",
      borderBottom: "1px solid var(--border-strong)",
      paddingBottom: 3
    }
  }, (story.cta || "\u0110\u1ECDc c\xE2u chuy\u1EC7n \u2192"))), /*#__PURE__*/React.createElement("img", {
    loading: "lazy",
    decoding: "async",
    src: "assets/web/photo-temple-roof.jpg",
    style: {
      width: "100%",
      display: "block"
    },
    alt: ""
  })));
}
window.StorySection = StorySection;
Object.assign(__ds_scope, { StorySection });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/StorySection.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/WorkshopCTA.jsx
try { (() => {
/* global React */
function WorkshopCTA({
  onCTA
}) {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: "var(--bg)",
      padding: "96px 56px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1280,
      margin: "0 auto",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 56,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("img", {
    loading: "lazy",
    decoding: "async",
    src: "assets/web/workshop-uom.jpg",
    style: {
      width: "100%",
      display: "block"
    },
    alt: ""
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: "var(--fg2)"
    }
  }, "Workshop tr\u1EA7m h\u01B0\u01A1ng"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 88,
      margin: "12px 0 24px",
      lineHeight: 1,
      color: "var(--fg1)"
    }
  }, "\u01AF\u01A1m"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 18,
      lineHeight: 1.6,
      color: "var(--fg1)",
      maxWidth: 420
    }
  }, "Ch\u1EA1m h\u01B0\u01A1ng \u2014 ch\u1EA1m m\xECnh. Hai gi\u1EDD cu\u1ED1i tu\u1EA7n \u0111\u1EC3 t\u1EF1 tay \u01B0\u01A1m m\u1ED9t n\u1EE5 tr\u1EA7m, l\u1EAFng nghe g\u1ED7 v\xE0 l\u1EAFng nghe ch\xEDnh m\xECnh."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 32,
      margin: "28px 0",
      fontSize: 14,
      color: "var(--fg1)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: "var(--fg2)",
      marginBottom: 4
    }
  }, "Khung gi\u1EDD"), "9:00 \u2014 21:00"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: "var(--fg2)",
      marginBottom: 4
    }
  }, "Ng\xE0y"), "Th\u1EE9 7 & Ch\u1EE7 nh\u1EADt"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: "var(--fg2)",
      marginBottom: 4
    }
  }, "\u0110\u1ECBa \u0111i\u1EC3m"), "315/7 L\xEA V\u0103n S\u1EF9, Nhi\xEAu L\u1ED9c")), /*#__PURE__*/React.createElement("button", {
    onClick: () => onCTA?.("workshop"),
    style: {
      background: "var(--tm-espresso-600)",
      color: "var(--tm-cream-50)",
      border: 0,
      padding: "14px 28px",
      fontSize: 13,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      cursor: "pointer"
    }
  }, "\u0110\u1EB7t l\u1ECBch \u01AF\u01A1m"))));
}
window.WorkshopCTA = WorkshopCTA;
Object.assign(__ds_scope, { WorkshopCTA });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/WorkshopCTA.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/tweaks-panel.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
// Exports (to window): useTweaks, TweaksPanel, TweakSection, TweakRow, TweakSlider,
//   TweakToggle, TweakRadio, TweakSelect, TweakText, TweakNumber, TweakColor, TweakButton.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "palette": ["#D97757", "#29261b", "#f6f4ef"],
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        options={['#D97757', '#2A6FDB', '#1F8A5B', '#7A5AE0']}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakColor  label="Palette" value={t.palette}
//                        options={[['#D97757', '#29261b', '#f6f4ef'],
//                                  ['#475569', '#0f172a', '#f1f5f9']]}
//                        onChange={(v) => setTweak('palette', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// TweakRadio is the segmented control for 2–3 short options (auto-falls-back to
// TweakSelect past ~16/~10 chars per label); reach for TweakSelect directly when
// options are many or long. For color tweaks always curate 3-4 options rather than
// a free picker; an option can also be a whole 2–5 color palette (the stored value
// is the array). The Tweak* controls are a floor, not a ceiling — build custom
// controls inside the panel if a tweak calls for UI they don't cover.
/* END USAGE */
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    transform:scale(var(--dc-inv-zoom,1));transform-origin:bottom right;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;box-sizing:border-box;width:100%;min-width:0;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;box-sizing:border-box;min-width:0;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}

  .twk-chips{display:flex;gap:6px}
  .twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;
    padding:0;border:0;border-radius:6px;overflow:hidden;cursor:default;
    box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
    transition:transform .12s cubic-bezier(.3,.7,.4,1),box-shadow .12s}
  .twk-chip:hover{transform:translateY(-1px);
    box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
  .twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),
    0 2px 6px rgba(0,0,0,.15)}
  .twk-chip>span{position:absolute;top:0;bottom:0;right:0;width:34%;
    display:flex;flex-direction:column;box-shadow:-1px 0 0 rgba(0,0,0,.1)}
  .twk-chip>span>i{flex:1;box-shadow:0 -1px 0 rgba(0,0,0,.1)}
  .twk-chip>span>i:first-child{box-shadow:none}
  .twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;
    filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null ? keyOrEdits : {
      [keyOrEdits]: val
    };
    setValues(prev => ({
      ...prev,
      ...edits
    }));
    window.parent.postMessage({
      type: '__edit_mode_set_keys',
      edits
    }, '*');
    // Same-window signal so in-page listeners (deck-stage rail thumbnails)
    // can react — the parent message only reaches the host, not peers.
    window.dispatchEvent(new CustomEvent('tweakchange', {
      detail: edits
    }));
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({
  title = 'Tweaks',
  children
}) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef({
    x: 16,
    y: 16
  });
  const PAD = 16;
  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth,
      h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y))
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);
  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);
  React.useEffect(() => {
    const onMsg = e => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({
      type: '__edit_mode_available'
    }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);
  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({
      type: '__edit_mode_dismissed'
    }, '*');
  };
  const onDragStart = e => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX,
      sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = ev => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy)
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };
  if (!open) return null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("style", null, __TWEAKS_STYLE), /*#__PURE__*/React.createElement("div", {
    ref: dragRef,
    className: "twk-panel",
    "data-omelette-chrome": "",
    style: {
      right: offsetRef.current.x,
      bottom: offsetRef.current.y
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-hd",
    onMouseDown: onDragStart
  }, /*#__PURE__*/React.createElement("b", null, title), /*#__PURE__*/React.createElement("button", {
    className: "twk-x",
    "aria-label": "Close tweaks",
    onMouseDown: e => e.stopPropagation(),
    onClick: dismiss
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    className: "twk-body"
  }, children)));
}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({
  label,
  children
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "twk-sect"
  }, label), children);
}
function TweakRow({
  label,
  value,
  children,
  inline = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: inline ? 'twk-row twk-row-h' : 'twk-row'
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-lbl"
  }, /*#__PURE__*/React.createElement("span", null, label), value != null && /*#__PURE__*/React.createElement("span", {
    className: "twk-val"
  }, value)), children);
}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label,
    value: `${value}${unit}`
  }, /*#__PURE__*/React.createElement("input", {
    type: "range",
    className: "twk-slider",
    min: min,
    max: max,
    step: step,
    value: value,
    onChange: e => onChange(Number(e.target.value))
  }));
}
function TweakToggle({
  label,
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "twk-row twk-row-h"
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-lbl"
  }, /*#__PURE__*/React.createElement("span", null, label)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "twk-toggle",
    "data-on": value ? '1' : '0',
    role: "switch",
    "aria-checked": !!value,
    onClick: () => onChange(!value)
  }, /*#__PURE__*/React.createElement("i", null)));
}
function TweakRadio({
  label,
  value,
  options,
  onChange
}) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  // Segments wrap mid-word once per-segment width runs out. The track is
  // ~248px (280 panel − 28 body pad − 4 seg pad), each button loses 12px
  // to its own padding, and 11.5px system-ui averages ~6.3px/char — so 2
  // options fit ~16 chars each, 3 fit ~10. Past that (or >3 options), fall
  // back to a dropdown rather than wrap.
  const labelLen = o => String(typeof o === 'object' ? o.label : o).length;
  const maxLen = options.reduce((m, o) => Math.max(m, labelLen(o)), 0);
  const fitsAsSegments = maxLen <= ({
    2: 16,
    3: 10
  }[options.length] ?? 0);
  if (!fitsAsSegments) {
    // <select> emits strings — map back to the original option value so the
    // fallback stays type-preserving (numbers, booleans) like the segment path.
    const resolve = s => {
      const m = options.find(o => String(typeof o === 'object' ? o.value : o) === s);
      return m === undefined ? s : typeof m === 'object' ? m.value : m;
    };
    return /*#__PURE__*/React.createElement(TweakSelect, {
      label: label,
      value: value,
      options: options,
      onChange: s => onChange(resolve(s))
    });
  }
  const opts = options.map(o => typeof o === 'object' ? o : {
    value: o,
    label: o
  });
  const idx = Math.max(0, opts.findIndex(o => o.value === value));
  const n = opts.length;
  const segAt = clientX => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor((clientX - r.left - 2) / inner * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };
  const onPointerDown = e => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = ev => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("div", {
    ref: trackRef,
    role: "radiogroup",
    onPointerDown: onPointerDown,
    className: dragging ? 'twk-seg dragging' : 'twk-seg'
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-seg-thumb",
    style: {
      left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
      width: `calc((100% - 4px) / ${n})`
    }
  }), opts.map(o => /*#__PURE__*/React.createElement("button", {
    key: o.value,
    type: "button",
    role: "radio",
    "aria-checked": o.value === value
  }, o.label))));
}
function TweakSelect({
  label,
  value,
  options,
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("select", {
    className: "twk-field",
    value: value,
    onChange: e => onChange(e.target.value)
  }, options.map(o => {
    const v = typeof o === 'object' ? o.value : o;
    const l = typeof o === 'object' ? o.label : o;
    return /*#__PURE__*/React.createElement("option", {
      key: v,
      value: v
    }, l);
  })));
}
function TweakText({
  label,
  value,
  placeholder,
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("input", {
    className: "twk-field",
    type: "text",
    value: value,
    placeholder: placeholder,
    onChange: e => onChange(e.target.value)
  }));
}
function TweakNumber({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange
}) {
  const clamp = n => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({
    x: 0,
    val: 0
  });
  const onScrubStart = e => {
    e.preventDefault();
    startRef.current = {
      x: e.clientX,
      val: value
    };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = ev => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "twk-num"
  }, /*#__PURE__*/React.createElement("span", {
    className: "twk-num-lbl",
    onPointerDown: onScrubStart
  }, label), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: value,
    min: min,
    max: max,
    step: step,
    onChange: e => onChange(clamp(Number(e.target.value)))
  }), unit && /*#__PURE__*/React.createElement("span", {
    className: "twk-num-unit"
  }, unit));
}

// Relative-luminance contrast pick — checkmarks drawn over a swatch need to
// read on both #111 and #fafafa without per-option configuration. Hex input
// only (#rgb / #rrggbb); named or rgb()/hsl() colors fall through to "light".
function __twkIsLight(hex) {
  const h = String(hex).replace('#', '');
  const x = h.length === 3 ? h.replace(/./g, c => c + c) : h.padEnd(6, '0');
  const n = parseInt(x.slice(0, 6), 16);
  if (Number.isNaN(n)) return true;
  const r = n >> 16 & 255,
    g = n >> 8 & 255,
    b = n & 255;
  return r * 299 + g * 587 + b * 114 > 148000;
}
const __TwkCheck = ({
  light
}) => /*#__PURE__*/React.createElement("svg", {
  viewBox: "0 0 14 14",
  "aria-hidden": "true"
}, /*#__PURE__*/React.createElement("path", {
  d: "M3 7.2 5.8 10 11 4.2",
  fill: "none",
  strokeWidth: "2.2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  stroke: light ? 'rgba(0,0,0,.78)' : '#fff'
}));

// TweakColor — curated color/palette picker. Each option is either a single
// hex string or an array of 1-5 hex strings; the card adapts — a lone color
// renders solid, a palette renders colors[0] as the hero (left ~2/3) with the
// rest stacked in a sharp column on the right. onChange emits the
// option in the shape it was passed (string stays string, array stays array).
// Without options it falls back to the native color input for back-compat.
function TweakColor({
  label,
  value,
  options,
  onChange
}) {
  if (!options || !options.length) {
    return /*#__PURE__*/React.createElement("div", {
      className: "twk-row twk-row-h"
    }, /*#__PURE__*/React.createElement("div", {
      className: "twk-lbl"
    }, /*#__PURE__*/React.createElement("span", null, label)), /*#__PURE__*/React.createElement("input", {
      type: "color",
      className: "twk-swatch",
      value: value,
      onChange: e => onChange(e.target.value)
    }));
  }
  // Native <input type=color> emits lowercase hex per the HTML spec, so
  // compare case-insensitively. String() guards JSON.stringify(undefined),
  // which returns the primitive undefined (no .toLowerCase).
  const key = o => String(JSON.stringify(o)).toLowerCase();
  const cur = key(value);
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-chips",
    role: "radiogroup"
  }, options.map((o, i) => {
    const colors = Array.isArray(o) ? o : [o];
    const [hero, ...rest] = colors;
    const sup = rest.slice(0, 4);
    const on = key(o) === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      className: "twk-chip",
      role: "radio",
      "aria-checked": on,
      "data-on": on ? '1' : '0',
      "aria-label": colors.join(', '),
      title: colors.join(' · '),
      style: {
        background: hero
      },
      onClick: () => onChange(o)
    }, sup.length > 0 && /*#__PURE__*/React.createElement("span", null, sup.map((c, j) => /*#__PURE__*/React.createElement("i", {
      key: j,
      style: {
        background: c
      }
    }))), on && /*#__PURE__*/React.createElement(__TwkCheck, {
      light: __twkIsLight(hero)
    }));
  })));
}
function TweakButton({
  label,
  onClick,
  secondary = false
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: secondary ? 'twk-btn secondary' : 'twk-btn',
    onClick: onClick
  }, label);
}
Object.assign(window, {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakRow,
  TweakSlider,
  TweakToggle,
  TweakRadio,
  TweakSelect,
  TweakText,
  TweakNumber,
  TweakColor,
  TweakButton
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/tweaks-panel.jsx", error: String((e && e.message) || e) }); }

// ui_kits/packaging/BoxFront.jsx
try { (() => {
/* global React */
// All specimens use 4px = 1mm for preview

function BoxFront({
  sku = "Phúc Trạch",
  couplet = "Hương giữ nếp nhà —\nNếp nhà giữ phúc.",
  accent = "var(--tm-amber-500)"
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: 720,
      height: 720,
      background: "var(--bg-dark)",
      color: "var(--fg-on-dark)",
      position: "relative",
      padding: 56,
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxShadow: "var(--shadow-deep)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/web/logo-tinhmoc-cream.png",
    style: {
      height: 44
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right",
      fontSize: 10,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--fg-on-dark-2)"
    }
  }, "Linh thú", /*#__PURE__*/React.createElement("br", null), "2026")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 32
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      letterSpacing: "0.3em",
      textTransform: "uppercase",
      color: accent
    }
  }, "::: Linh th\xFA :::"), /*#__PURE__*/React.createElement("img", {
    src: "assets/web/illustration-linh-thu.png",
    style: {
      width: 360,
      filter: "brightness(0) invert(1) sepia(0.15)"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 92,
      lineHeight: 1,
      color: "var(--fg-on-dark)",
      letterSpacing: "-0.01em"
    }
  }, sku), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 40,
      height: 1,
      background: accent
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 20,
      lineHeight: 1.5,
      whiteSpace: "pre-line",
      color: "var(--fg-on-dark-2)",
      maxWidth: 420
    }
  }, couplet)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-end",
      fontSize: 10,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: "var(--fg-on-dark-2)"
    }
  }, /*#__PURE__*/React.createElement("span", null, "Tr\u1EA7m Vi\u1EC7t c\xF3 h\u1ED3n"), /*#__PURE__*/React.createElement("span", null, "Di s\u1EA3n c\xF3 gu")));
}
window.BoxFront = BoxFront;
Object.assign(__ds_scope, { BoxFront });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/packaging/BoxFront.jsx", error: String((e && e.message) || e) }); }

// ui_kits/packaging/HangTag.jsx
try { (() => {
/* global React */
function HangTag({
  sku = "Nhã Lộc",
  price = "890.000₫",
  couplet = "Lộc đến nhẹ nhàng,\nkhông phô trương."
}) {
  const tagStyle = {
    width: 220,
    height: 360,
    position: "relative",
    boxShadow: "var(--shadow-warm)",
    padding: 24,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column"
  };
  const holeStyle = {
    position: "absolute",
    top: 18,
    left: "50%",
    transform: "translateX(-50%)",
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "var(--bg-dark)"
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...tagStyle,
      background: "var(--bg-alt)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: holeStyle
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 36,
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 14,
      flex: 1,
      justifyContent: "center"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/web/logo-tinhmoc.png",
    style: {
      height: 26
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 20,
      height: 1,
      background: "var(--tm-amber-600)"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--fg2)"
    }
  }, "Bộ sưu tập linh thú"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 36,
      lineHeight: 1,
      color: "var(--fg1)"
    }
  }, sku), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 12,
      lineHeight: 1.45,
      color: "var(--fg1)",
      whiteSpace: "pre-line"
    }
  }, couplet))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...tagStyle,
      background: "var(--bg-dark)",
      color: "var(--fg-on-dark)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...holeStyle,
      background: "var(--bg-alt)"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 36,
      flex: 1,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--tm-amber-300)",
      textAlign: "center"
    }
  }, "Chi ti\u1EBFt s\u1EA3n ph\u1EA9m"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 10,
      fontSize: 11,
      color: "var(--fg-on-dark-2)"
    }
  }, /*#__PURE__*/React.createElement(Row, {
    k: "V\xF9ng",
    v: "Qu\u1EA3ng Nam"
  }), /*#__PURE__*/React.createElement(Row, {
    k: "\u1EE6",
    v: "18 th\xE1ng"
  }), /*#__PURE__*/React.createElement(Row, {
    k: "Tr\u1ECDng l\u01B0\u1EE3ng",
    v: "120g"
  }), /*#__PURE__*/React.createElement(Row, {
    k: "Gi\xE1",
    v: price
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 8,
      letterSpacing: "0.1em",
      color: "var(--fg-on-dark-2)",
      textAlign: "center"
    }
  }, "TM \xB7 026 \xB7 NL"))));
}
function Row({
  k,
  v
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      borderBottom: "1px solid rgba(237,229,212,.15)",
      paddingBottom: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      fontSize: 9,
      color: "var(--tm-amber-300)"
    }
  }, k), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic"
    }
  }, v));
}
window.HangTag = HangTag;
Object.assign(__ds_scope, { HangTag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/packaging/HangTag.jsx", error: String((e && e.message) || e) }); }

// ui_kits/packaging/SleeveLabel.jsx
try { (() => {
/* global React */
function SleeveLabel({
  sku = "Đắc Mã",
  subtitle = "Khởi đầu thuận vận",
  batch = "ĐM · 026 · 04/26"
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: 400,
      height: 240,
      background: "var(--bg-alt)",
      position: "relative",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      boxShadow: "var(--shadow-warm)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      borderRight: "1px solid var(--hairline-strong)"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/web/logo-tinhmoc.png",
    style: {
      height: 24
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--fg2)"
    }
  }, subtitle), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 40,
      lineHeight: 1,
      color: "var(--fg1)",
      marginTop: 6
    }
  }, sku)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 9,
      letterSpacing: "0.1em",
      color: "var(--fg3)"
    }
  }, batch)), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      background: "var(--tm-espresso-800)",
      color: "var(--fg-on-dark)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--tm-amber-300)"
    }
  }, "N\u1EE5 tr\u1EA7m"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 13,
      lineHeight: 1.45,
      color: "var(--fg-on-dark-2)"
    }
  }, "20 n\u1EE5 \u2014 g\u1ED7 tr\u1EA7m Qu\u1EA3ng Nam, \u1EE7 t\u1EF1 nhi\xEAn 18 th\xE1ng."), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      letterSpacing: "0.14em",
      color: "var(--fg-on-dark-2)"
    }
  }, "tinhmoc.vn")));
}
window.SleeveLabel = SleeveLabel;
Object.assign(__ds_scope, { SleeveLabel });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/packaging/SleeveLabel.jsx", error: String((e && e.message) || e) }); }

// ui_kits/packaging/ThankYouCard.jsx
try { (() => {
/* global React */
function ThankYouCard() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: 592,
      height: 400,
      background: "var(--bg-alt)",
      padding: 48,
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      position: "relative",
      boxShadow: "var(--shadow-warm)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/web/logo-tinhmoc.png",
    style: {
      height: 28
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--fg2)",
      textAlign: "right"
    }
  }, "Linh thú", /*#__PURE__*/React.createElement("br", null), "2026")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: "0.3em",
      textTransform: "uppercase",
      color: "var(--tm-amber-700)",
      marginBottom: 14
    }
  }, "::: G\u1EEDi gu, g\u1EEDi ph\xFAc :::"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontStyle: "italic",
      fontSize: 56,
      lineHeight: 1.05,
      color: "var(--fg1)"
    }
  }, "H\u01B0\u01A1ng linh", /*#__PURE__*/React.createElement("br", null), "h\u1ED9i t\u1EE5."), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 32,
      height: 1,
      background: "var(--tm-amber-600)",
      margin: "20px auto"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-serif)",
      fontStyle: "italic",
      fontSize: 14,
      color: "var(--fg1)",
      maxWidth: 400,
      margin: "0 auto",
      lineHeight: 1.6
    }
  }, "Cảm ơn bạn đã chọn Tinh Mộc cho nếp nhà của mình.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      fontSize: 9,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: "var(--fg3)"
    }
  }, /*#__PURE__*/React.createElement("span", null, "tinhmoc.vn"), /*#__PURE__*/React.createElement("span", null, "@tinhmoc.vn"), /*#__PURE__*/React.createElement("span", null, "315/7 L\xEA V\u0103n S\u1EF9 \xB7 Nhi\xEAu L\u1ED9c \xB7 HCMC")));
}
window.ThankYouCard = ThankYouCard;
Object.assign(__ds_scope, { ThankYouCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/packaging/ThankYouCard.jsx", error: String((e && e.message) || e) }); }

__ds_ns.CollectionGrid = __ds_scope.CollectionGrid;

__ds_ns.Footer = __ds_scope.Footer;

__ds_ns.GiftSetsList = __ds_scope.GiftSetsList;

__ds_ns.Header = __ds_scope.Header;

__ds_ns.LandingHero = __ds_scope.LandingHero;

__ds_ns.PhilosophyBlock = __ds_scope.PhilosophyBlock;

__ds_ns.StorySection = __ds_scope.StorySection;

__ds_ns.WorkshopCTA = __ds_scope.WorkshopCTA;

__ds_ns.BoxFront = __ds_scope.BoxFront;

__ds_ns.HangTag = __ds_scope.HangTag;

__ds_ns.SleeveLabel = __ds_scope.SleeveLabel;

__ds_ns.ThankYouCard = __ds_scope.ThankYouCard;

})();
