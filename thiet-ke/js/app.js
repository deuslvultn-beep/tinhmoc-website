/* Công cụ thiết kế đế trầm: chế độ khách (cá nhân hóa) và chế độ xưởng (thông số, file 3D). */
(async () => {
'use strict';
const $ = s => document.querySelector(s), HK = window.HinhKhoi, MAU = HK.MAU, CFG = window.CAU_HINH || {};
const CHI_KHACH = !!window.CHI_KHACH, NHUNG = CHI_KHACH && window.parent !== window;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D2R = Math.PI / 180;
const so = (v, n = 0) => Number(v).toLocaleString('vi-VN', {maximumFractionDigits: n, minimumFractionDigits: 0});
const TINH = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buoc = (n, t) => { $('#choSo').value = n; $('#choChu').textContent = t; };
let baoT; const bao = t => { const b = $('#bao'); b.textContent = t; b.hidden = false; clearTimeout(baoT); baoT = setTimeout(() => { b.hidden = true; }, 4200); };

/* ---------- Danh mục ---------- */
const FONT = [['philo', 'Cổ điển', '700', '"Philosopher"'], ['viet', 'Hiện đại', '700', '"Be Vietnam Pro"'], ['dancing', 'Thư pháp', '700', '"Dancing Script"'], ['tay', 'Viết tay', '400', '"Patrick Hand"'], ['playfair', 'Trang trọng', '700', '"Playfair Display"'], ['lobster', 'Mềm mại', '400', '"Lobster"']];
/* D: khối lượng riêng g/cm3; min: thành mỏng nhất nên làm (mm); chay: bắt lửa hoặc mềm khi nóng; co: gợi ý bù co ngót % */
const VL = {
  thachcao: {name: 'Thạch cao', K: 0, rough: .92, D: 1.75, min: 4, mau: ['#ebe1d2', '#cfc3b2', '#c98f6b', '#8f9a86', '#6f625a'], nhiet: 'Không cháy, nhưng tàn đỏ chạm trực tiếp sẽ để lại vết ố. Nên có lòng hứng tàn hoặc lót đĩa kim loại.'},
  betong: {name: 'Bê tông', K: 1, rough: .95, D: 2.3, min: 5, mau: ['#a9a49b', '#8b8680', '#d5cfc4', '#59544f'], nhiet: 'Không cháy, chịu tàn nhang tốt.'},
  datnung: {name: 'Đất nung', K: 2, rough: .9, D: 1.9, min: 4, co: 8, mau: ['#b5603a', '#8f4327', '#d08c5c', '#4c2b20'], nhiet: 'Không cháy, hợp với tàn nhang.'},
  menngoc: {name: 'Gốm men', K: 3, rough: .16, coat: 1, D: 2.3, min: 4, co: 12, mau: ['#8fb3a0', '#2f5d73', '#efe6d4', '#1c1b1d', '#a8572c'], nhiet: 'Không cháy, dễ lau tàn.'},
  go: {name: 'Gỗ', K: 4, rough: .62, D: .72, min: 5, chay: 1, mau: ['#7a4a2a', '#4a2a1a', '#b98553', '#8f3f26'], nhiet: 'Gỗ bắt cháy khi tàn đỏ chạm vào. Chỗ cắm và chỗ hứng tàn cần lót đồng, inox hoặc gốm.'},
  da: {name: 'Đá', K: 5, rough: .34, D: 2.7, min: 8, mau: ['#e6e1d9', '#3b3a3c', '#7d8b80', '#b98f78'], nhiet: 'Không cháy, chịu tàn nhang tốt.'},
  dong: {name: 'Đồng', K: 6, rough: .3, metal: 1, D: 8.5, min: 2.5, mau: ['#b98440', '#8a5a34', '#5f6e5a'], nhiet: 'Không cháy, nhưng dẫn nhiệt: thân sẽ nóng khi đốt lâu.'},
  gang: {name: 'Gang đen', K: 7, rough: .74, metal: .65, D: 7.2, min: 3.5, mau: ['#2b2a2b', '#4a3a34'], nhiet: 'Không cháy, nhưng dẫn nhiệt: thân sẽ nóng khi đốt lâu.'},
  nhuain: {name: 'Nhựa in 3D', K: 8, rough: .6, D: 1.24, min: 1.6, chay: 1, mau: ['#e8dfd0', '#b5532a', '#2f3a36', '#c9a24d'], nhiet: 'Nhựa PLA mềm từ khoảng 60 °C. Chỉ dùng làm mẫu xem hoặc phải lót chén kim loại ở chỗ đốt và hứng tàn.'}
};
const PHU = {khong: ['Như thân', null], vang: ['Nhũ vàng', '#d9a441'], trang: ['Trắng', '#f6efe2'], nau: ['Nâu trầm', '#2f170d'], son: ['Son đỏ', '#a3201a']};
const CANH = {
  cam: {name: 'Cam đất', nen: '#bf6233', mu: '#4a2110', den: '#fff0df', manh: 3.3, moi: .32, gobo: 'la'},
  dem: {name: 'Đêm trầm', nen: '#43231a', mu: '#120604', den: '#ffd3a3', manh: 3.9, moi: .2, gobo: 'cua'},
  kem: {name: 'Kem mộc', nen: '#d9c6a8', mu: '#a88d6c', den: '#fff1dc', manh: 2.7, moi: .5, gobo: 'la'},
  trang: {name: 'Trắng studio', nen: '#efefec', mu: '#d2d0cc', den: '#ffffff', manh: 2.3, moi: .75, gobo: null}
};
const CO = {nho: 'Nhỏ', vua: 'Vừa', lon: 'Lớn'};

/* ---------- Trạng thái ---------- */
const moi = t => ({v: 1, t, co: 'vua', p: HK.defaults(t),
  x: {on: true, t: 'An nhiên', f: 'philo', hoa: false, h: MAU[t].h, place: MAU[t].place, vong: false, cut: 'khac', deep: 1.2, dx: 0, dy: 0, fill: 'khong'},
  l: {on: false, src: 'tm', data: '', inv: false, thr: 128, h: 14, place: 'day', cut: 'khac', deep: 1, dx: 0, dy: 0, fill: 'khong'},
  m: 'thachcao', c: '#ebe1d2', imp: null});
const CHO = {coc: 'An nhiên', denhang: 'Vạn sự như ý', cot: 'Vững bền', maingoi: 'Bình an về nhà', vom: 'Mở lối an vui', caugai: 'An nhiên', senda: 'Lớn lên cùng nhau', oc: 'Biển lặng', cavoi: 'Thuận buồm', daisen: 'Thanh tịnh', trang: 'Trăm năm hạnh phúc', nui: 'Vững như núi', holo: 'Phúc Lộc', vuon: 'Tĩnh tại', lu: 'Bình an', nha: 'Mừng tân gia', thackhoi: 'Tĩnh tâm', khay: 'Thong dong', hop: 'Trầm an', thap: 'Phúc Lộc Thọ', file3d: 'Quà tặng'};
let S = moi((CFG.mauKhach || []).find(t => MAU[t]) || 'coc'), che = CHI_KHACH ? 'khach' : 'khach', tab = 'chu', view = {khoi: true, do: false, mo: 0, cat: 0, canh: 'cam', xoay: false}, luotChu = false;
const nho = {};                          // thông số đã chỉnh của từng mẫu khi khách đổi qua lại
let MESH = null;                         // mẫu nhập từ file
const so_ = (v, a, b, d) => Number.isFinite(+v) ? clamp(+v, a, b) : d;
const co_ = (v, o, d) => Object.prototype.hasOwnProperty.call(o, v) ? v : d;
function sach(o) {                       // dữ liệu ngoài (mã, file, trang chứa) luôn đi qua đây
  if (!o || !Object.prototype.hasOwnProperty.call(MAU, o.t)) throw Error('Mã thiết kế không đọc được.');
  const s = moi(o.t), x = o.x || {}, l = o.l || {}, dai = 160;
  s.co = co_(o.co, CO, 'vua'); s.p = HK.tidy(o.t, o.p);
  const chung = (a, b) => { a.on = b.on === undefined ? a.on : !!b.on; a.h = so_(b.h, 3, 80, a.h); a.place = /^[a-z]{2,6}$/.test(b.place) ? b.place : a.place; a.cut = b.cut === 'noi' ? 'noi' : 'khac'; a.deep = so_(b.deep, .3, 5, a.deep); a.dx = so_(b.dx, -400, 400, 0); a.dy = so_(b.dy, -100, 100, 0); a.fill = co_(b.fill, PHU, 'khong'); };
  chung(s.x, x); chung(s.l, l);
  s.x.t = typeof x.t === 'string' ? x.t.slice(0, dai) : s.x.t; s.x.f = FONT.some(f => f[0] === x.f) ? x.f : 'philo'; s.x.hoa = !!x.hoa; s.x.vong = !!x.vong;
  s.l.src = l.src === 'rieng' ? 'rieng' : 'tm'; s.l.data = typeof l.data === 'string' && /^data:image\/(png|jpeg|webp|svg\+xml);base64,[\w+/=]+$/.test(l.data) ? l.data : ''; s.l.inv = !!l.inv; s.l.thr = so_(l.thr, 10, 245, 128);
  s.m = co_(o.m, VL, 'thachcao'); s.c = /^#[0-9a-f]{6}$/i.test(o.c) ? o.c : VL[s.m].mau[0];
  if (o.imp) { const i = o.imp; s.imp = {ten: String(i.ten || 'mẫu').slice(0, 60), cao: so_(i.cao, 5, 300, 60), rx: so_(i.rx, -180, 180, 0), ry: so_(i.ry, -180, 180, 0), rz: so_(i.rz, -180, 180, 0), x: so_(i.x, -150, 150, 0), y: so_(i.y, -150, 150, 0), lun: so_(i.lun, 0, 60, 1), cat: so_(i.cat, 0, 100, 0), gop: i.gop !== false}; }
  return s;
}
const lich = []; let vt = -1;
function ghi() {
  const j = JSON.stringify(S); if (lich[vt] === j) return;
  lich.splice(vt + 1); lich.push(j); if (lich.length > 60) lich.shift(); vt = lich.length - 1; nutLui();
  try { localStorage.setItem('tinhmoc-dang-lam', j); } catch (e) {}
}
function lui(d) { if (!lich[vt + d]) return; vt += d; S = JSON.parse(lich[vt]); veHet(); dung(true); nutLui(); }
const nutLui = () => { const a = $('#lui'), b = $('#toi'); if (a) a.disabled = vt <= 0; if (b) b.disabled = vt >= lich.length - 1; };

/* ---------- Thư viện ---------- */
let THREE, OrbitControls, fflate, kit;
try {
  buoc(1, 'Đang tải bộ dựng 3D');
  const [a, b, c, d] = await Promise.all([import('three'), import('three/addons/controls/OrbitControls.js'), import('three/addons/libs/fflate.module.js'), import('manifold')]);
  THREE = a; OrbitControls = b.OrbitControls; fflate = c;
  buoc(2, 'Đang mở bộ tính khối');
  const bin = Uint8Array.from(atob(window.MANIFOLD_WASM), x => x.charCodeAt(0)); window.MANIFOLD_WASM = null;
  const w = await d.default({wasmBinary: bin}); w.setup(); kit = HK.makeKit(w);
  buoc(3, 'Đang dựng mẫu đầu tiên');
} catch (e) { console.error(e); $('#choSo').hidden = true; $('#choChu').textContent = 'Chưa tải được bộ dựng 3D. Kiểm tra mạng rồi tải lại trang.'; return; }

/* ---------- Dò nét chữ và logo thành đường viền ---------- */
const bangVe = document.createElement('canvas'), cv = bangVe.getContext('2d', {willReadFrequently: true});
function doNet(A, W, H, thr) {           // marching squares, trả về các vòng kín
  const nx = new Map(), P = (x, y) => A[y * W + x], N = {8: ['T', 'L'], 4: ['R', 'T'], 2: ['B', 'R'], 1: ['L', 'B'], 3: ['L', 'R'], 6: ['B', 'T'], 12: ['R', 'L'], 9: ['T', 'B'], 7: ['L', 'T'], 11: ['T', 'R'], 13: ['R', 'B'], 14: ['B', 'L']};
  const key = (x, y, e) => e === 'T' ? (y * W + x) * 2 : e === 'B' ? ((y + 1) * W + x) * 2 : e === 'L' ? (y * W + x) * 2 + 1 : (y * W + x + 1) * 2 + 1;
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const i = (P(x, y) > thr) * 8 | (P(x + 1, y) > thr) * 4 | (P(x + 1, y + 1) > thr) * 2 | (P(x, y + 1) > thr) * 1;
    if (!i || i === 15) continue;
    const L = i === 10 ? [['T', 'L'], ['B', 'R']] : i === 5 ? [['L', 'B'], ['R', 'T']] : [N[i]];
    for (const [a, b] of L) nx.set(key(x, y, a), key(x, y, b));
  }
  const pt = k => { const v = k & 1, j = k >> 1, x = j % W, y = (j / W) | 0, a = P(x, y), b = v ? P(x, y + 1) : P(x + 1, y), t = clamp((thr - a) / ((b - a) || 1), .02, .98); return v ? [x, -(y + t)] : [x + t, -y]; };
  const out = [];
  while (nx.size) { const k0 = nx.keys().next().value, loop = []; let k = k0; while (nx.has(k)) { const n = nx.get(k); nx.delete(k); loop.push(pt(k)); k = n; } if (loop.length > 5) out.push(gon(loop)); }
  return out.filter(l => l.length > 2);
}
function gon(l) {                        // bớt điểm thẳng hàng
  const keep = new Uint8Array(l.length), st = [], h = l.length >> 1; keep[0] = keep[h] = 1; st.push([0, h], [h, l.length]);
  while (st.length) { const [a, b] = st.pop(), p = l[a], q = l[b % l.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; let m = .14, j = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((l[i][0] - p[0]) * dy - (l[i][1] - p[1]) * dx) / L; if (d > m) { m = d; j = i; } } if (j > 0) { keep[j] = 1; st.push([a, j], [j, b]); } }
  return l.filter((_, i) => keep[i]);
}
function goi(polys, scale) {             // đưa về mm, tâm ở 0,0, kèm diện tích và chu vi để ước bề dày nét
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, A = 0, C = 0;
  polys.forEach(l => l.forEach((p, i) => { const q = l[(i + 1) % l.length]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); A += p[0] * q[1] - q[0] * p[1]; C += Math.hypot(q[0] - p[0], q[1] - p[1]); }));
  if (!polys.length) return null;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return {polys: polys.map(l => l.map(p => [(p[0] - cx) * scale, (p[1] - cy) * scale])), w: (x1 - x0) * scale, h: (y1 - y0) * scale, area: Math.abs(A / 2) * scale * scale, peri: C * scale};
}
const nhoChu = new Map();
function chiaDong(t, n) {                // chia lời thành n dòng dài gần bằng nhau
  const w = t.split(/\s+/), d = (a, b) => cv.measureText(w.slice(a, b).join(' ')).width; if (w.length < n) return null; let nhat = 1e9, r = null;
  const thu = (c) => { const v = Math.max(...c.slice(1).map((e, i) => d(c[i], e))); if (v < nhat) { nhat = v; r = c; } };
  if (n === 2) for (let i = 1; i < w.length; i++) thu([0, i, w.length]); else for (let i = 1; i < w.length - 1; i++) for (let j = i + 1; j < w.length; j++) thu([0, i, j, w.length]);
  return r.slice(1).map((e, i) => w.slice(r[i], e).join(' ')).join('\n');
}
async function netChu(x) {
  const t = (x.hoa ? x.t.toLocaleUpperCase('vi') : x.t).replace(/\s+$/g, ''); if (!t.trim()) return null;
  const f = FONT.find(k => k[0] === x.f) || FONT[0], px = 110;
  const net = async t => { const k = f[0] + '|' + t; if (!nhoChu.has(k)) {
    const css = `${f[2]} ${px}px ${f[3]}, "Be Vietnam Pro", sans-serif`;
    try { await Promise.race([document.fonts.load(css, t), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
    const dong = t.split('\n').slice(0, 4); cv.font = css;
    const W = Math.min(4000, Math.ceil(Math.max(...dong.map(d => cv.measureText(d).width)) + px)), lh = px * 1.28, H = Math.ceil(lh * dong.length + px * .9), cap = cv.measureText('H').actualBoundingBoxAscent || px * .7;
    bangVe.width = W; bangVe.height = H; cv.font = css; cv.textAlign = 'center'; cv.fillStyle = '#000'; dong.forEach((d, i) => cv.fillText(d, W / 2, px * 1.15 + i * lh, W - 8));
    const D = cv.getImageData(0, 0, W, H).data, A = new Uint8Array(W * H); for (let i = 0; i < A.length; i++) A[i] = D[i * 4 + 3];
    if (nhoChu.size > 40) nhoChu.clear();
    nhoChu.set(k, {polys: doNet(A, W, H, 127.5), cap});
  }
  const r = nhoChu.get(k); return goi(r.polys, x.h / r.cap); };
  const mot = await net(t); if (!mot || x.vong || t.includes('\n')) return mot;
  const alts = [mot]; for (const n of [2, 3]) { cv.font = `${f[2]} ${px}px ${f[3]}, "Be Vietnam Pro", sans-serif`; const c = chiaDong(t.trim(), n), g = c && await net(c); if (g) alts.push(g); }
  return {...mot, alts};
}
const nhoAnh = new Map();
async function netLogo(l) {
  const src = l.src === 'rieng' ? l.data : window.LOGO_TINH_MOC; if (!src) return null;
  const k = src.length + src.slice(-60) + l.inv + l.thr;
  if (!nhoAnh.has(k)) {
    const im = new Image(); im.src = src; await im.decode();
    const w0 = im.naturalWidth || 600, h0 = im.naturalHeight || 600, z = Math.min(640 / Math.max(w0, h0), 2), W = Math.ceil(w0 * z) + 6, H = Math.ceil(h0 * z) + 6;
    bangVe.width = W; bangVe.height = H; cv.clearRect(0, 0, W, H); cv.filter = 'blur(.6px)'; cv.drawImage(im, 3, 3, W - 6, H - 6); cv.filter = 'none';
    const D = cv.getImageData(0, 0, W, H).data, A = new Uint8Array(W * H); let trong = 0;
    for (let i = 3; i < D.length; i += 4) if (D[i] < 40) trong++;
    const coNen = trong < W * H * .04 + (W + H) * 12;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, j = i * 4; const s = 255 - (D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11); let v = coNen ? (D[j + 3] > 200 ? s : 0) : D[j + 3]; if (l.inv && x > 4 && y > 4 && x < W - 5 && y < H - 5) v = 255 - v; A[i] = v; }
    if (nhoAnh.size > 12) nhoAnh.clear();
    nhoAnh.set(k, doNet(A, W, H, coNen ? l.thr : 127.5).filter(p => p.length > 3));
  }
  const g = goi(nhoAnh.get(k), 1); return g && goi(nhoAnh.get(k), l.h / g.h);
}

/* ---------- Khung nhìn ---------- */
const khung = $('#nhin'), ren = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: false});
ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; // bóng chỉ vẽ lại khi khối đổi
khung.prepend(ren.domElement); ren.domElement.setAttribute('aria-label', 'Mô hình 3D, kéo để xoay');
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 10, 9000), ctl = new OrbitControls(cam, ren.domElement);
ctl.enableDamping = !TINH; ctl.dampingFactor = .08; ctl.enablePan = false; ctl.maxPolarAngle = Math.PI * .497; ctl.addEventListener('change', () => { ve_ = 2; }); ctl.addEventListener('start', () => { bay = null; view.xoay = false; const b = $('[data-v=xoay]'); if (b) b.setAttribute('aria-pressed', 'false'); });
let ve_ = 2;                             // số khung còn phải vẽ
const bongLai = () => { ren.shadowMap.needsUpdate = true; };
{ // ánh sáng môi trường dịu, tự dựng nên không cần tải ảnh
  const e = new THREE.Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)})); m.position.set(x, y, z); e.add(m); };
  const phong = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({side: THREE.BackSide, color: new THREE.Color('#8a7360').multiplyScalar(.55)})); e.add(phong);
  box('#fff3e2', 9, -22, 26, 14, 20, 1, 16); box('#ffe2c4', 5, 30, 10, 6, 1, 22, 12); box('#dfe6f5', 2.2, 0, 14, -34, 34, 10, 1); box('#3a1c0e', 1, 0, -30, 0, 90, 1, 90);
  const g = new THREE.PMREMGenerator(ren); scene.environment = g.fromScene(e, .03).texture; g.dispose();
}
const goboAnh = {};
function gobo(kind) {
  if (goboAnh[kind]) return goboAnh[kind];
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
  g.filter = 'blur(7px)'; g.fillStyle = kind === 'cua' ? '#2a1a12' : '#5b3a26';
  if (kind === 'cua') { g.fillRect(0, 0, 512, 70); g.fillRect(0, 440, 512, 80); g.fillRect(0, 0, 70, 512); g.fillRect(440, 0, 80, 512); g.fillRect(246, 0, 18, 512); g.fillRect(0, 230, 512, 16); } else {
    for (let b = 0; b < 5; b++) { let x = -20 + r() * 120, y = r() * 200 - 40, a = .35 + r() * .5; g.lineWidth = 5; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 9; i++) { x += Math.cos(a) * 34; y += Math.sin(a) * 34; a += (r() - .5) * .3; g.lineTo(x, y); g.save(); g.translate(x, y); g.rotate(a + (i % 2 ? .9 : -.9)); g.beginPath(); g.ellipse(26, 0, 27, 9, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(x, y); } g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (goboAnh[kind] = t);
}
const denChinh = new THREE.SpotLight('#fff', 3, 0, .46, .75, 0), denVien = new THREE.DirectionalLight('#ffb27a', .7), denMoi = new THREE.HemisphereLight('#fff', '#000', .3);
denChinh.castShadow = true; denChinh.shadow.mapSize.set(2048, 2048); denChinh.shadow.bias = -.0004; denChinh.shadow.normalBias = .6; denChinh.shadow.radius = 5;
scene.add(denChinh, denChinh.target, denVien, denMoi);
const nenVL = new THREE.MeshStandardMaterial({roughness: 1, side: THREE.DoubleSide, envMapIntensity: .25});
const nen = (() => { const p = [[0, 0], [2.6, 0]]; for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; p.push([2.6 + 1.7 * Math.sin(a), 1.7 * (1 - Math.cos(a))]); } p.push([4.3, 5]); return new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 72), nenVL); })();
nen.receiveShadow = true; scene.add(nen);
const goc = new THREE.Group(); goc.rotation.x = -Math.PI / 2; scene.add(goc);     // trong nhóm này Z hướng lên, đơn vị mm
const nhomSP = new THREE.Group(), nhomNhang = new THREE.Group(); goc.add(nhomSP, nhomNhang);

const NHIEU = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+7.)*.27+n3(p*4.3+3.)*.15+n3(p*8.7)*.08;}
float lo(vec3 p,float r){vec3 i=floor(p),f=fract(p);vec3 c=vec3(h3(i),h3(i+11.),h3(i+23.))*.5+.25;float k=h3(i+37.);return k<.55?0.:1.-smoothstep(r*k*.7,r*k,length(f-c));} // lỗ rỗ tròn
vec3 doCao(vec3 p){ // x: độ cao vân, y: đổi sáng, z: đổi nhám
#if VAN==0
 float a=fb(p*.05),b=lo(p*.34,.16);return vec3(n3(p*2.4)*.035-b*.3,(a-.5)*.12-b*.2,0.);
#elif VAN==1
 float a=fb(p*.04),b=lo(p*.24,.26);return vec3(n3(p*2.)*.08-b*.5,(a-.5)*.3-b*.3+(n3(p*3.)-.5)*.08,0.);
#elif VAN==2
 float a=fb(p*.06);return vec3(n3(p*1.6)*.16,(a-.5)*.24+(n3(p*4.)-.5)*.1,0.);
#elif VAN==3
 float a=fb(p*.035);return vec3(a*.5,(a-.5)*.42,(n3(p*.2)-.5)*.1);
#elif VAN==4
 vec3 q=p*vec3(.012,.085,.085);q.yz+=fb(p*vec3(.01,.03,.03))*1.6;float r=length(q.yz-vec2(1.7,-2.3))*3.2,s=fract(r),v=smoothstep(0.,.75,s)*smoothstep(1.,.9,s),t=n3(p*vec3(.09,1.7,1.7));return vec3(t*.14,(v-.45)*.36+(t-.5)*.2,(v-.5)*.12);
#elif VAN==5
 float w=fb(p*.03)*5.,v=pow(1.-abs(sin(p.x*.035+p.z*.05+p.y*.02+w)),9.);return vec3(0.,(fb(p*.05+4.)-.5)*.2-v*.36,0.);
#elif VAN==6
 float a=fb(p*.05);return vec3(n3(p*vec3(.5,.5,3.))*.03,(a-.5)*.3,(a-.5)*.35);
#elif VAN==7
 return vec3(n3(p*1.3)*.24+n3(p*3.)*.08,(fb(p*.08)-.5)*.3,0.);
#else
 return vec3(abs(sin(p.z*7.))*.05,0.,0.);
#endif
}`;
function vatLieu(k, mau) {
  const v = VL[k], m = new THREE.MeshPhysicalMaterial({color: mau, roughness: v.rough, metalness: v.metal || 0, clearcoat: v.coat || 0, clearcoatRoughness: .08, side: THREE.DoubleSide});
  m.defines = {...m.defines, VAN: v.K};
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;' + NHIEU)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 dc=doCao(vO);diffuseColor.rgb*=max(.15,1.+dc.y);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+dc.z,.05,1.);')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n{vec3 vq=-vViewPosition,gm=normalize(cross(dFdx(vq),dFdy(vq)));if(!(dot(normal,gm)>=.6))normal=gm;nonPerturbedNormal=normal;}').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),gn=normalize(cross(sx,sy));if(!(dot(normal,gn)>=.6))normal=gn;vec3 n0=normal;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gr=sign(dt)*(dFdx(dc.x)*r1+dFdy(dc.x)*r2);float xa=smoothstep(.9,.25,length(fwidth(vO)));normal=normalize(abs(dt)*normal-gr*xa);if(!(dot(normal,n0)>=.2))normal=n0;}');
  };
  m.customProgramCacheKey = () => 'van' + v.K; return m;
}
let vlThan = vatLieu('thachcao', '#ebe1d2'), vlKhoa = '';
const vlPhu = {}; for (const k in PHU) if (PHU[k][1]) vlPhu[k] = new THREE.MeshPhysicalMaterial(k === 'vang' ? {color: '#f0b94e', metalness: .55, roughness: .38, emissive: '#6b4208', emissiveIntensity: .55} : {color: PHU[k][1], roughness: .55});
vlPhu.bong = new THREE.MeshStandardMaterial({color: '#777', roughness: .95});
const vlNhang = new THREE.MeshStandardMaterial({color: '#6b3a1e', roughness: .95}), vlTan = new THREE.MeshStandardMaterial({color: '#b7aca0', roughness: 1}), vlLua = new THREE.MeshBasicMaterial({color: new THREE.Color('#ff5a1a').multiplyScalar(1.6)});

/* Khói */
const SOK = 1500, khoiG = new THREE.BufferGeometry(), khoiU = {uT: {value: 0}, uK: {value: 1}, uH: {value: 170}, uA: {value: .06}, uP: {value: Array.from({length: 24}, () => new THREE.Vector3())}, uN: {value: 0}, uC: {value: new THREE.Color('#f7efe6')}, uW: {value: 20}};
{ const s = new Float32Array(SOK * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random(); khoiG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SOK * 3), 3)); khoiG.setAttribute('aS', new THREE.BufferAttribute(s, 4)); }
const khoi = new THREE.Points(khoiG, new THREE.ShaderMaterial({uniforms: khoiU, transparent: true, depthWrite: false, premultipliedAlpha: true, vertexShader: `
attribute vec4 aS;uniform float uT,uK,uH,uN,uW;uniform vec3 uP[24];varying float vA;
void main(){float l=fract(uT*.075*(.75+.5*aS.w)+aS.x);vec3 p;float sz;
 if(uN>1.){float e=pow(l,.8)*1.12,t=min(e,1.)*(uN-1.),k=min(floor(t),uN-2.),f=t-k;vec3 a,b;int i0=int(k);a=uP[i0];b=uP[i0+1];float g=mod(k,2.)<.5?f:f;p=mix(a,b,g);float w=5.+l*12.;p+=vec3((aS.y-.5)*w*1.6+sin(uT*.8+l*14.+aS.z*2.)*l*2.4,(aS.z-.5)*w*.8,aS.w*(1.5+l*3.));
  float o=max(0.,e-1.)/.12;float an=aS.y*3.6-3.37;p.xy+=vec2(cos(an),sin(an))*o*(14.+20.*aS.z);sz=mix(3.,13.,l);vA=smoothstep(0.,.05,l)*(1.-smoothstep(.86,1.,l))*.75;}
 else{float h=l*uH,a=l*l*uW+.5,ph=h*.045-uT*.55+position.x*.05;p=position+vec3(sin(ph)*a+sin(h*.1-uT*.9+aS.y*1.3*l)*a*.5,cos(ph*.83+1.3)*a*.8,h);p.xy+=(aS.yz-.5)*(.8+l*l*uW*1.1);sz=mix(3.6,27.,l);vA=smoothstep(0.,.03,l)*pow(1.-l,1.5);}
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(180.,sz*uK/-mv.z);}`, fragmentShader: `
uniform vec3 uC;uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);a=a*a*vA*uA-.005;if(a<=0.)discard;gl_FragColor=vec4(uC,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb=max(vec3(0.),gl_FragColor.rgb*a+(fract(sin(dot(gl_FragCoord.xy+vA*91.7,vec2(12.9898,78.233)))*43758.5453)-.5)/255.);}`}));
khoi.frustumCulled = false; khoi.renderOrder = 5; goc.add(khoi);

/* Đường kích thước */
const vach = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: '#fff', transparent: true, opacity: .9, depthTest: false})); vach.renderOrder = 6; goc.add(vach); let nhan = [];

/* ---------- Dựng ---------- */
let CUR = null, hen = 0, luot = 0, BK = 100, TAM = new THREE.Vector3(), daCanh = '';
const sauVe = f => { let x = false; const g = () => { if (!x) { x = true; f(); } }; requestAnimationFrame(g); setTimeout(g, 80); }; // khung nhúng khuất màn hình không có nhịp vẽ
function dung(ky) { clearTimeout(hen); if (ky) { sauVe(() => dungThat(true)); return; } sauVe(() => dungThat(false)); hen = setTimeout(() => dungThat(true), 420); }
let dangDung = false, choDung = null;
async function dungThat(fine) {
  if (dangDung) { choDung = Math.max(choDung ?? 0, fine ? 1 : 0); return; }
  dangDung = true; const l = ++luot;
  try {
    const marks = [], loai = [];
    for (const [k, m, f] of [['x', S.x, netChu], ['l', S.l, netLogo]]) { if (!m.on) continue; let g = null; try { g = await f(m); } catch (e) { console.warn(e); } if (g) { marks.push({...g, vong: !!m.vong, place: m.place, dx: m.dx, dy: m.dy, cut: m.cut, deep: m.deep, fill: m.fill === 'khong' ? null : m.fill}); loai.push(k); } }
    const R = kit.build(S.t, S.p, {fine, marks, imp: S.imp && MESH ? {mesh: MESH, o: S.imp} : null});
    nhanKhoi(R, fine, loai);
  } catch (e) { console.error(e); bao('Chưa dựng được với thông số này. Bấm hoàn tác hoặc giảm bớt thông số vừa chỉnh.'); }
  finally { kit.sweep(); dangDung = false; if (choDung !== null) { const f = choDung; choDung = null; dungThat(!!f); } }
}
function hinh(mesh) {
  const g = new THREE.BufferGeometry(), n = mesh.numProp, P = mesh.vertProperties.slice(), T = mesh.triVerts;
  if (n >= 6) { // tam giác quá mảnh cho pháp tuyến hỏng hoặc lật ngược: thay bằng pháp tuyến của mặt
    const F = new Float32Array(P.length / n * 3);
    for (let i = 0; i < T.length; i += 3) { const a = T[i] * n, c = T[i + 1] * n, d = T[i + 2] * n, x1 = P[c] - P[a], y1 = P[c + 1] - P[a + 1], z1 = P[c + 2] - P[a + 2], x2 = P[d] - P[a], y2 = P[d + 1] - P[a + 1], z2 = P[d + 2] - P[a + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; for (let k = 0; k < 3; k++) { const o = T[i + k] * 3; F[o] += nx; F[o + 1] += ny; F[o + 2] += nz; } }
    let sua = 0; for (let i = 0, o = 0; i < P.length; i += n, o += 3) { const l = Math.hypot(F[o], F[o + 1], F[o + 2]); if (P[i + 3] * F[o] + P[i + 4] * F[o + 1] + P[i + 5] * F[o + 2] >= .5 * l) continue; sua++; if (l > 0) for (let k = 0; k < 3; k++) P[i + 3 + k] = F[o + k] / l; else { P[i + 3] = P[i + 4] = 0; P[i + 5] = 1; } }
    g.userData.sua = sua;
  }
  const b = new THREE.InterleavedBuffer(P, n);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 0)); if (n >= 6) g.setAttribute('normal', new THREE.InterleavedBufferAttribute(b, 3, 3));
  g.setIndex(new THREE.BufferAttribute(mesh.triVerts.slice(), 1)); return g;
}
function nhanKhoi(R, fine, loai) {
  nhomSP.children.slice().forEach(m => { m.geometry.dispose(); nhomSP.remove(m); });
  if (vlKhoa !== S.m + S.c) { vlKhoa = S.m + S.c; vlThan.dispose(); vlThan = vatLieu(S.m, S.c); }
  vlPhu.bong.color.set(S.c).multiplyScalar(VL[S.m].metal ? .3 : .5); vlPhu.bong.metalness = VL[S.m].metal || 0;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let vol = 0; const parts = [];
  R.parts.forEach(k => {
    if (k.m.isEmpty()) return;
    const b = k.m.boundingBox(), v = k.m.volume(); let raw = null;
    if (!k.fill) { vol += v; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], b.min[i]); hi[i] = Math.max(hi[i], b.max[i]); } }
    if (fine) { const q = k.m.getMesh(), n = q.vertProperties.length / q.numProp, V = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) V[i * 3 + j] = q.vertProperties[i * q.numProp + j]; raw = {V, I: q.triVerts.slice()}; }
    let d = k.m; if (view.cat > 0) { d = d.trimByPlane([0, 1, 0], -1000 + 0); d = d.trimByPlane([0, 1, 0], catO(lo, hi, R)); }
    if (!d.isEmpty()) { const m = new THREE.Mesh(hinh(d.calculateNormals(0, k.goc || 38).getMesh()), k.fill ? vlPhu[k.fill] : vlThan); m.castShadow = m.receiveShadow = true; m.userData.open = k.open; nhomSP.add(m); }
    if (k.fill !== 'bong') parts.push({id: k.id, name: k.name, fill: k.fill, raw, vol: v, box: b, open: k.open});
  });
  if (R.loose && MESH) { // mẫu nhập không kín: chỉ hiển thị, không cắt gộp được
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(MESH.V.slice(), 3)); g.setIndex(new THREE.BufferAttribute(MESH.I.slice(), 1));
    const o = S.imp; g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx * D2R, o.ry * D2R, o.rz * D2R, 'ZYX'))); g.computeBoundingBox(); let b = g.boundingBox; const k = o.cao / Math.max(1e-6, b.max.z - b.min.z);
    g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -b.min.z); g.scale(k, k, k); g.translate(o.x, o.y, R.loose.z - o.lun); g.computeVertexNormals(); g.computeBoundingBox(); b = g.boundingBox;
    ['x', 'y', 'z'].forEach((a, i) => { lo[i] = Math.min(lo[i], b.min[a]); hi[i] = Math.max(hi[i], b.max[a]); });
    const m = new THREE.Mesh(g, vlThan); m.castShadow = m.receiveShadow = true; nhomSP.add(m);
    parts.push({id: 'mau', name: 'Mẫu nhập (không kín)', raw: {V: new Float32Array(g.attributes.position.array), I: MESH.I.slice()}, vol: 0, box: {min: lo.slice(), max: hi.slice()}, loose: true});
  }
  if (lo[0] > 1e8) { lo.fill(-30); hi.fill(30); lo[2] = 0; }
  const faces = R.faces.map(f => ({id: f.id, name: f.name, vong: !!f.see && f.see < f.w * .95})), marks = R.marks.map((m, i) => ({k: loai[m.i], s: m.s, h: m.h, w: m.w, stroke: m.stroke, face: m.face.id}));
  const doi = !CUR || CUR.t !== S.t; CUR = {...(fine || !CUR || doi ? {} : {}), t: S.t, parts: fine || !CUR || doi ? parts : parts.map(p => p), fine, lo, hi, vol, faces, marks, anchors: R.anchors, flow: R.flow, smokeTop: R.smokeTop, smokeAt: R.smokeAt, smokeWide: R.smokeWide, walls: R.walls, ash: R.ash, rong: !parts.length};
  veNhang(); veKhoi(); veDo(); moNap(); canhMay(doi); ve_ = 3; bongLai(); capNhatPhu();
}
const catO = () => { const a = CUR && CUR.t === S.t ? CUR : null, d = a ? a.hi[1] - a.lo[1] : 100, y0 = a ? a.lo[1] : -50; return y0 + d * view.cat; };
function veNhang() {
  nhomNhang.children.slice().forEach(m => { m.geometry.dispose(); nhomNhang.remove(m); });
  const them = (g, v) => { const m = new THREE.Mesh(g, v); m.castShadow = true; nhomNhang.add(m); return m; };
  if (!view.khoi || !CUR) return;
  CUR.anchors.forEach(a => {
    if (a.k === 'cay') {
      const d = new THREE.Vector3(...a.dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), p = new THREE.Vector3(...a.p);
      const doan = (s, e, r, v) => { const m = them(new THREE.CylinderGeometry(r, r, e - s, 14), v); m.quaternion.copy(q); m.position.copy(p).addScaledVector(d, (s + e) / 2); };
      doan(0, a.len - 7, a.d / 2, vlNhang); doan(a.len - 7, a.len - 1.6, a.d * .44, vlTan); doan(a.len - 7.8, a.len - 6.6, a.d * .52, vlLua);
    } else {
      const r = a.d / 2, h = a.h, pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(r * (1 - Math.pow(t, 1.5) * .86), h * t)); } pts.push(new THREE.Vector2(0, h + r * .1));
      const m = them(new THREE.LatheGeometry(pts, 28), vlNhang); m.rotation.x = Math.PI / 2; m.position.set(...a.p);
      const e = them(new THREE.SphereGeometry(r * .2, 14, 10), vlLua); e.position.set(a.p[0], a.p[1], a.p[2] + h);
    }
  });
}
function veKhoi() {
  khoi.visible = view.khoi && !!CUR && CUR.anchors.length > 0; if (!khoi.visible) return;
  const P = khoiG.attributes.position, c = CUR, dong = view.mo < .35;
  if (c.flow) { khoiU.uN.value = Math.min(24, c.flow.length); c.flow.slice(0, 24).forEach((p, i) => khoiU.uP.value[i].set(...p)); khoiU.uA.value = .2; } else {
    khoiU.uN.value = 0; khoiU.uA.value = .15; const D = (c.hi[0] - c.lo[0]), nguon = [];
    c.anchors.forEach(a => nguon.push(a.k === 'cay' ? {p: a.p.map((v, i) => v + a.dir[i] * (a.len - 4)), r: .4} : {p: [a.p[0], a.p[1], a.p[2] + a.h], r: .6}));
    if (dong && c.smokeAt) nguon.splice(0, 9, {p: c.smokeAt, r: 2.5}); else if (dong && c.smokeTop) nguon.splice(0, 9, ...(c.smokeWide ? [-.7, -.2, .3, .75].map(k => ({p: [k * c.smokeWide, 0, c.smokeTop], r: 2})) : [[.16, .1], [-.14, .13], [.02, -.17]].map(q => ({p: [q[0] * D, q[1] * D, c.smokeTop], r: 2}))));
    khoiU.uH.value = clamp((c.hi[2] - c.lo[2]) * 1.5, 110, 230); khoiU.uW.value = clamp(D * .16, 11, 24);
    for (let i = 0; i < SOK; i++) { const n = nguon[i % nguon.length], a = i * 2.4, r = n.r * Math.sqrt((i % 97) / 97); P.setXYZ(i, n.p[0] + Math.cos(a) * r, n.p[1] + Math.sin(a) * r, n.p[2]); }
    P.needsUpdate = true;
  }
}
function veDo() {
  const b = $('#do'); vach.visible = view.do && !!CUR; if (!vach.visible) { b.textContent = ''; nhan = []; return; }
  const [x0, y0, z0] = CUR.lo, [x1, y1, z1] = CUR.hi, g = Math.max(8, (x1 - x0) * .08), t = g * .35;
  const L = [[x0, y0 - g, .5, x1, y0 - g, .5], [x0, y0 - g - t, .5, x0, y0 - g + t, .5], [x1, y0 - g - t, .5, x1, y0 - g + t, .5], [x1 + g, y0, .5, x1 + g, y1, .5], [x1 + g - t, y0, .5, x1 + g + t, y0, .5], [x1 + g - t, y1, .5, x1 + g + t, y1, .5], [x0 - g, y0, z0, x0 - g, y0, z1], [x0 - g - t, y0, z0 + .5, x0 - g + t, y0, z0 + .5], [x0 - g - t, y0, z1, x0 - g + t, y0, z1]];
  vach.geometry.dispose(); vach.geometry = new THREE.BufferGeometry(); vach.geometry.setAttribute('position', new THREE.Float32BufferAttribute(L.flat(), 3));
  const cm = v => so(v / 10, 1) + ' cm'; b.textContent = '';
  nhan = [[[(x0 + x1) / 2, y0 - g, 0], cm(x1 - x0)], [[x1 + g, (y0 + y1) / 2, 0], cm(y1 - y0)], [[x0 - g, y0, (z0 + z1) / 2], cm(z1 - z0)]].map(([p, s]) => { const e = document.createElement('span'); e.textContent = s; b.append(e); return {p: new THREE.Vector3(...p), e}; });
}
function moNap() { nhomSP.children.forEach(m => { const o = m.userData.open; m.position.set(0, 0, 0); if (o) m.position.set(o[0] * view.mo, o[1] * view.mo, o[2] * view.mo); }); ve_ = 2; bongLai(); }

/* Máy quay */
let bay = null; const cau = new THREE.Spherical(), tamN = new THREE.Vector3();
const GOC = {truoc34: [-28, 24], truoc: [0, 8], ngang: [90, 10], tren: [0, 80], day: [0, -60]};
const GOCMAT = {vanh: [0, 46], nap: [-14, 48], long: [-12, 50], san: [-10, 46], mai: [58, 30], trang: [-8, 10], day: [0, -60], than: [-5, 15]};
function canhMay(doi) {
  const c = CUR, cx = (c.lo[0] + c.hi[0]) / 2, cy = (c.lo[1] + c.hi[1]) / 2; let z1 = c.hi[2];
  if (view.khoi && c.anchors.some(a => a.k === 'cay' && a.dir[2] > .7)) z1 += 46;
  BK = Math.max(38, .5 * Math.hypot(c.hi[0] - c.lo[0], c.hi[1] - c.lo[1], (z1 - c.lo[2]) * 1.05)); TAM.set(cx, (c.lo[2] + z1) / 2, -cy);
  nen.scale.setScalar(BK * 1.75); nen.position.set(cx, 0, -cy);
  denChinh.position.set(cx - BK * 2.9, BK * 4.5, -cy + BK * 4.5); denChinh.target.position.set(cx, z1 * .3, -cy); denVien.position.set(BK * 4, BK * 2.4, -BK * 4);
  denChinh.angle = .4; const s = denChinh.shadow.camera; s.near = BK * 2; s.far = BK * 14; s.updateProjectionMatrix();
  cam.near = BK * .1; cam.far = BK * 40; cam.updateProjectionMatrix(); ctl.minDistance = BK * 1.4; ctl.maxDistance = BK * 6.6;
  if (doi) toi(...GOCMAT[S.x.on ? S.x.place : 'than'] || GOC.truoc34, daCanh === '');
  daCanh = S.t;
}
const xa = (w = cam.aspect) => BK / Math.sin(cam.fov * D2R / 2) * (w < 1 ? 1.02 / Math.max(.45, w) * .92 : 1.02);
function toi(az, el, ngay) {
  const day = el < 0; nen.visible = !day; ctl.maxPolarAngle = day ? Math.PI : Math.PI * .497; scene.background = day ? new THREE.Color(CANH[view.canh].nen) : null;
  const den = new THREE.Spherical(xa(), (90 - el) * D2R, az * D2R); ctl.target.copy(TAM);
  if (ngay || TINH) { cam.position.setFromSpherical(den).add(TAM); ctl.update(); ve_ = 3; return; }
  cau.setFromVector3(tamN.copy(cam.position).sub(ctl.target)); const a = cau.clone(); while (den.theta - a.theta > Math.PI) den.theta -= 2 * Math.PI; while (den.theta - a.theta < -Math.PI) den.theta += 2 * Math.PI;
  bay = {a, b: den, t: performance.now()}; ve_ = 3;
}
function datCanh() {
  const c = CANH[view.canh]; nenVL.color.set(c.nen); denChinh.color.set(c.den); denChinh.intensity = c.manh; denChinh.map = c.gobo ? gobo(c.gobo) : null; denMoi.color.set(c.den); denMoi.groundColor.set(c.mu); denMoi.intensity = c.moi * 1.4; scene.environmentIntensity = c.moi + .22; denVien.intensity = view.canh === 'trang' ? .25 : .8;
  khoiU.uC.value.set(view.canh === 'trang' || view.canh === 'kem' ? '#8d8176' : '#f7efe6'); khung.style.background = c.nen; ve_ = 3; bongLai();
  document.querySelectorAll('#canh button').forEach(b => b.setAttribute('aria-pressed', b.dataset.canh === view.canh));
}
function coKhung() { const w = khung.clientWidth, h = khung.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); khoiU.uK.value = h * ren.getPixelRatio() / (2 * Math.tan(cam.fov * D2R / 2)); ve_ = 3; }
new ResizeObserver(() => { const cu = cam.aspect; coKhung(); if (CUR && Math.abs(cu - cam.aspect) > .05) { const d = xa(); tamN.copy(cam.position).sub(ctl.target).setLength(d); cam.position.copy(ctl.target).add(tamN); } }).observe(khung);
let t0 = performance.now(), gio = 30;
function khungHinh(t) {
  requestAnimationFrame(khungHinh); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (dungMay) return;
  if (bay) { const k = clamp((t - bay.t) / 750, 0, 1), e = 1 - Math.pow(1 - k, 3); cau.set(bay.a.radius + (bay.b.radius - bay.a.radius) * e, bay.a.phi + (bay.b.phi - bay.a.phi) * e, bay.a.theta + (bay.b.theta - bay.a.theta) * e); cam.position.setFromSpherical(cau).add(ctl.target); if (k >= 1) bay = null; ve_ = 2; }
  if (view.xoay && !bay) { cau.setFromVector3(tamN.copy(cam.position).sub(ctl.target)); cau.theta += dt * .5; cam.position.setFromSpherical(cau).add(ctl.target); ve_ = 2; }
  ctl.update(); if (khoi.visible && !TINH) { gio += dt; khoiU.uT.value = gio; ve_ = Math.max(ve_, 1); } else khoiU.uT.value = gio;
  if (ve_ > 0) { ve_--; ren.render(scene, cam); datNhan(); }
}
function datNhan() { const w = khung.clientWidth, h = khung.clientHeight; nhan.forEach(n => { const p = goc.localToWorld(n.p.clone()).project(cam); n.e.style.left = clamp((p.x + 1) / 2 * w, 34, w - 34) + 'px'; n.e.style.top = clamp((1 - p.y) / 2 * h, 14, h - 60) + 'px'; }); }
let dungMay = false;

/* ---------- Ảnh và video ---------- */
function chup(w, h, o = {}) {
  dungMay = true; const pr = ren.getPixelRatio(), c0 = cam.clone(), bg = scene.background, nv = nen.visible, vk = vach.visible, t = ctl.target.clone();
  ren.setPixelRatio(1); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); khoiU.uK.value = h / (2 * Math.tan(cam.fov * D2R / 2)); vach.visible = false;
  if (o.goc) { cam.position.setFromSpherical(new THREE.Spherical(xa(w / h), (90 - o.goc[1]) * D2R, o.goc[0] * D2R)).add(TAM); cam.lookAt(TAM); nen.visible = true; }
  else if (w / h < c0.aspect) { const k = Math.min(1.8, Math.max(1, Math.min(1, c0.aspect) / (w / h))); cam.position.sub(t).multiplyScalar(k).add(t); }
  if (o.trong) { nen.visible = false; scene.background = null; ren.setClearColor(0, 0); }
  ren.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(ren.domElement, 0, 0);
  cam.copy(c0); scene.background = bg; nen.visible = nv; vach.visible = vk; ren.setPixelRatio(pr); dungMay = false; coKhung(); ren.render(scene, cam); return c;
}
const blob = (c, t = 'image/png', q) => new Promise(r => c.toBlob(r, t, q));
let taiVe = null; const coClaude = !!window.claude?.use; if (coClaude) window.claude.use('downloads').then(d => { taiVe = d; }).catch(() => {});
const DUOI = /\.(png|jpe?g|webp|mp4|webm|txt|json|zip|stl|3mf)$/i;
async function luuFile(ten, data) {
  let b = data instanceof Blob ? data : new Blob([data]);
  if (coClaude) {
    if (!taiVe) { bao('Bản xem này chưa cho tải file. Mở trang trong claude.ai rồi thử lại.'); return false; }
    if (!DUOI.test(ten)) { b = new Blob([fflate.zipSync({[ten]: new Uint8Array(await b.arrayBuffer())}, {level: 6})]); ten = ten.replace(/\.\w+$/, '') + '.zip'; }
    try { await taiVe.save({filename: ten, data: b}); return true; } catch (e) { if (e.code !== 'declined') bao('Chưa lưu được file. ' + (e.code === 'rate_limited' ? 'Chờ vài giây rồi bấm lại.' : 'Thử lại sau.')); return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); return true;
}
const tenFile = d => ['tinh-moc', S.t, S.x.on ? S.x.t : ''].join('-').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + d;
async function quay() {
  if (!window.MediaRecorder || !ren.domElement.captureStream) { bao('Trình duyệt này chưa quay được video. Dùng Chrome hoặc Edge bản mới.'); return; }
  const kieu = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(k => MediaRecorder.isTypeSupported(k)), st = ren.domElement.captureStream(30), r = new MediaRecorder(st, {mimeType: kieu, videoBitsPerSecond: 9e6}), ds = [];
  r.ondataavailable = e => e.data.size && ds.push(e.data); const xong = new Promise(k => { r.onstop = k; }); bay = null; const giu = view.xoay; view.xoay = false; ctl.enabled = false; bao('Đang quay một vòng, chờ 8 giây.');
  const b0 = new THREE.Spherical().setFromVector3(tamN.copy(cam.position).sub(ctl.target)), th = b0.theta, bd = performance.now(); r.start(500);
  await new Promise(k => { const f = () => { const p = (performance.now() - bd) / 8000; b0.theta = th + Math.min(1, p) * Math.PI * 2; cam.position.setFromSpherical(b0).add(ctl.target); ve_ = 2; p < 1 ? requestAnimationFrame(f) : k(); }; f(); });
  r.stop(); await xong; ctl.enabled = true; view.xoay = giu; await luuFile(tenFile(kieu.includes('mp4') ? '.mp4' : '.webm'), new Blob(ds, {type: kieu}));
}

/* ---------- Mã thiết kế ---------- */
function gonS(nhap) {                    // chỉ giữ phần khác mặc định để mã ngắn
  const d = moi(S.t), o = {t: S.t}, khac = (a, b) => { const r = {}; let n = 0; for (const k in a) if (a[k] !== b[k] && k !== 'data') { r[k] = a[k]; n++; } return n ? r : undefined; };
  if (S.co !== 'vua') o.co = S.co; o.p = khac(S.p, d.p); o.x = {...khac(S.x, d.x), t: S.x.t}; o.l = khac(S.l, d.l); o.m = S.m; o.c = S.c; if (S.imp) o.imp = S.imp;
  if (nhap && S.l.data && S.l.on) o.l = {...o.l, data: S.l.data}; return o;
}
const b64 = u => { let s = ''; u.forEach(x => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const maHoa = () => 'TM1-' + b64(fflate.deflateSync(fflate.strToU8(JSON.stringify(gonS())), {level: 9}));
function giaiMa(m) { m = m.trim().replace(/\s+/g, ''); if (!m.startsWith('TM1-') || m.length > 8000) throw Error('Mã phải bắt đầu bằng TM1-.'); let o; try { o = JSON.parse(fflate.strFromU8(fflate.inflateSync(Uint8Array.from(atob(m.slice(4).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); } catch (e) { throw Error('Mã bị thiếu hoặc sai ký tự. Chép lại toàn bộ mã rồi thử lại.'); } return sach(o); }
function moTK(s, m) { S = s; MESH = m || null; if (S.imp && !MESH) S.imp = null; ghi(); veHet(); dung(true); }
const kichTxt = () => CUR ? [0, 1, 2].map(i => so((CUR.hi[i] - CUR.lo[i]) / 10, 1)).join(' × ') + ' cm' : '';
const cn = id => (CUR && CUR.faces.find(f => f.id === id) || {name: ''}).name;
const tomTat = () => [['Mẫu', MAU[S.t].name], ['Cỡ', `${CO[S.co]}, ${kichTxt()}`], ['Lời khắc', S.x.on && S.x.t.trim() ? (S.x.hoa ? S.x.t.toLocaleUpperCase('vi') : S.x.t) : 'Không khắc chữ'], ...(S.x.on && S.x.t.trim() ? [['Kiểu chữ', `${FONT.find(f => f[0] === S.x.f)[1]}, ${S.x.cut === 'khac' ? 'khắc chìm' : 'chữ nổi'}, ${PHU[S.x.fill][0].toLowerCase()}, ${cn(S.x.place).toLowerCase()}`]] : []), ...(S.l.on ? [['Hình', S.l.src === 'tm' ? 'Logo Tinh Mộc' : 'Logo riêng (gửi kèm file thiết kế)']] : []), ['Chất liệu', VL[S.m].name + ', màu ' + S.c]];

/* ---------- File 3D: nhập và xuất ---------- */
async function nhapFile(f) {
  if (!f) return; const d = f.name.toLowerCase().split('.').pop();
  if (d === 'json') { try { await moDuAn(JSON.parse(await f.text())); bao('Đã mở thiết kế.'); } catch (e) { bao('File thiết kế không đọc được.'); } return; }
  if (!['stl', 'obj', 'ply', 'glb', 'gltf', '3mf', 'fbx'].includes(d)) { bao(['step', 'stp', 'iges', 'f3d'].includes(d) ? 'File CAD này cần xuất sang STL hoặc 3MF trước khi mở.' : 'Định dạng chưa hỗ trợ. Dùng STL, OBJ, PLY, GLB, 3MF hoặc FBX.'); return; }
  bao('Đang đọc ' + f.name); await new Promise(r => setTimeout(r, 30));
  try {
    const buf = await f.arrayBuffer(), A = 'three/addons/loaders/', gs = []; let g, yup = false;
    if (d === 'stl') g = new (await import(A + 'STLLoader.js')).STLLoader().parse(buf);
    else if (d === 'ply') g = new (await import(A + 'PLYLoader.js')).PLYLoader().parse(buf);
    else if (d === 'obj') { g = new (await import(A + 'OBJLoader.js')).OBJLoader().parse(new TextDecoder().decode(buf)); }
    else if (d === '3mf') g = new (await import(A + '3MFLoader.js')).ThreeMFLoader().parse(buf);
    else if (d === 'fbx') { g = new (await import(A + 'FBXLoader.js')).FBXLoader().parse(buf, ''); yup = true; }
    else { const L = new (await import(A + 'GLTFLoader.js')).GLTFLoader(); g = (await L.parseAsync(buf, '')).scene; yup = true; }
    if (g.isBufferGeometry) gs.push(g); else { g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh) { const k = o.geometry.clone(); k.applyMatrix4(o.matrixWorld); gs.push(k); } }); }
    const V = [], I = []; gs.forEach(k => { const p = k.attributes.position, b = V.length / 3; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); yup ? V.push(x, -z, y) : V.push(x, y, z); } if (k.index) for (let i = 0; i < k.index.count; i++) I.push(b + k.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i); });
    if (I.length < 12) throw Error('rỗng'); if (I.length / 3 > 1500000) { bao('File quá nặng (trên 1,5 triệu mặt). Giảm số mặt rồi thử lại.'); return; }
    MESH = kit.solidFromMesh(V, I); kit.sweep(); const h0 = MESH.hi[2] - MESH.lo[2], hop_ = v => v >= 5 && v <= 300, h = (d === 'glb' || d === 'gltf') && hop_(h0 * 1000) ? h0 * 1000 : h0; // GLB tính bằng mét
    S.imp = {ten: f.name.slice(0, 60), cao: hop_(h) ? Math.round(h * 10) / 10 : 68, rx: 0, ry: 0, rz: 0, x: 0, y: 0, lun: 1, cat: 0, gop: true};
    if (S.t !== 'file3d' && che === 'xuong') { tab = 'file'; } CUR = null; ghi(); veHet(); dung(true);
    bao(MESH.ok ? `Đã đưa vào: ${so(I.length / 3)} mặt, khối kín, cắt gộp được.` : 'Đã đưa vào để xem. Lưới bị hở nên chưa khoan, cắt hay gộp được.');
  } catch (e) { console.error(e); bao('Không đọc được file này. Kiểm tra lại file hoặc thử xuất sang STL.'); }
}
const xuatO = {co: 0, tach: true, phu: false};
function chuan() {                       // các phần để xuất, đơn vị mm, đã bù co ngót
  const k = 1 / (1 - xuatO.co / 100); let x = 0;
  return CUR.parts.filter(p => p.raw && (!p.fill || xuatO.phu)).map((p, i) => {
    const V = new Float32Array(p.raw.V.length), dx = xuatO.tach && !xuatO.phu ? x - p.box.min[0] : 0, dz = xuatO.tach && !xuatO.phu ? -p.box.min[2] : 0;
    for (let j = 0; j < V.length; j += 3) { V[j] = (p.raw.V[j] + dx) * k; V[j + 1] = p.raw.V[j + 1] * k; V[j + 2] = (p.raw.V[j + 2] + dz) * k; }
    x += p.box.max[0] - p.box.min[0] + 10; return {name: p.name, V, I: p.raw.I, fill: p.fill};
  });
}
const hex = p => p.fill ? PHU[p.fill][1] : S.c;
async function xuat(d) {
  if (!CUR || !CUR.fine) { await dungThat(true); }
  const P = chuan(); if (!P.length) { bao('Chưa có khối nào để xuất.'); return; } const nT = P.reduce((a, p) => a + p.I.length / 3, 0); let data;
  if (d === 'stl') {
    const b = new ArrayBuffer(84 + nT * 50), v = new DataView(b); v.setUint32(80, nT, true); let o = 84;
    P.forEach(({V, I}) => { for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, e = I[i + 1] * 3, c = I[i + 2] * 3, u = [V[e] - V[a], V[e + 1] - V[a + 1], V[e + 2] - V[a + 2]], w = [V[c] - V[a], V[c + 1] - V[a + 1], V[c + 2] - V[a + 2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; n.forEach((q, j) => v.setFloat32(o + j * 4, q / l, true)); [a, e, c].forEach((q, j) => { for (let k = 0; k < 3; k++) v.setFloat32(o + 12 + j * 12 + k * 4, V[q + k], true); }); o += 50; } }); data = b;
  } else if (d === 'obj') {
    const s = ['# Tinh Moc, don vi mm']; let b = 1; P.forEach((p, k) => { s.push('o phan_' + (k + 1)); for (let i = 0; i < p.V.length; i += 3) s.push(`v ${p.V[i].toFixed(4)} ${p.V[i + 1].toFixed(4)} ${p.V[i + 2].toFixed(4)}`); for (let i = 0; i < p.I.length; i += 3) s.push(`f ${p.I[i] + b} ${p.I[i + 1] + b} ${p.I[i + 2] + b}`); b += p.V.length / 3; }); data = s.join('\n');
  } else if (d === 'ply') {
    const nV = P.reduce((a, p) => a + p.V.length / 3, 0), h = new TextEncoder().encode(`ply\nformat binary_little_endian 1.0\nelement vertex ${nV}\nproperty float x\nproperty float y\nproperty float z\nelement face ${nT}\nproperty list uchar int vertex_indices\nend_header\n`), b = new ArrayBuffer(h.length + nV * 12 + nT * 13), v = new DataView(b); new Uint8Array(b).set(h); let o = h.length, k = 0;
    P.forEach(p => { for (const x of p.V) { v.setFloat32(o, x, true); o += 4; } }); P.forEach(p => { for (let i = 0; i < p.I.length; i += 3) { v.setUint8(o, 3); for (let j = 0; j < 3; j++) v.setInt32(o + 1 + j * 4, p.I[i + j] + k, true); o += 13; } k += p.V.length / 3; }); data = b;
  } else if (d === '3mf') {
    const ob = P.map((p, k) => { const s = [`<object id="${k + 2}" type="model" name="${esc(p.name)}" pid="1" pindex="${k}"><mesh><vertices>`]; for (let i = 0; i < p.V.length; i += 3) s.push(`<vertex x="${p.V[i].toFixed(4)}" y="${p.V[i + 1].toFixed(4)}" z="${p.V[i + 2].toFixed(4)}"/>`); s.push('</vertices><triangles>'); for (let i = 0; i < p.I.length; i += 3) s.push(`<triangle v1="${p.I[i]}" v2="${p.I[i + 1]}" v3="${p.I[i + 2]}"/>`); s.push('</triangles></mesh></object>'); return s.join(''); });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="vi" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><basematerials id="1">${P.map(p => `<base name="${esc(p.name)}" displaycolor="${hex(p).toUpperCase()}FF"/>`).join('')}</basematerials>${ob.join('')}</resources><build>${P.map((p, k) => `<item objectid="${k + 2}"/>`).join('')}</build></model>`, U = fflate.strToU8;
    data = fflate.zipSync({'[Content_Types].xml': U('<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'), '_rels/.rels': U('<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'), '3D/3dmodel.model': U(xml)}, {level: 6});
  } else {                               // GLB: mét, Y hướng lên, giữ nguyên vị trí lắp ráp để đưa lên web hoặc AR
    const E = (await import('three/addons/exporters/GLTFExporter.js')).GLTFExporter, g = new THREE.Group(), v = VL[S.m];
    CUR.parts.filter(p => p.raw).forEach(p => { const n = p.raw.V.length, V = new Float32Array(n); for (let i = 0; i < n; i += 3) { V[i] = p.raw.V[i] / 1000; V[i + 1] = p.raw.V[i + 2] / 1000; V[i + 2] = -p.raw.V[i + 1] / 1000; } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(V, 3)); q.setIndex(new THREE.BufferAttribute(p.raw.I, 1)); const f = CREASE(q, 38 * D2R); const m = new THREE.Mesh(f, new THREE.MeshStandardMaterial({color: hex(p), roughness: p.fill === 'vang' ? .25 : v.rough, metalness: p.fill === 'vang' ? 1 : v.metal || 0})); m.name = p.name; g.add(m); });
    data = await new E().parseAsync(g, {binary: true});
  }
  if (await luuFile(tenFile('.' + d), data)) bao('Đã lưu file ' + d.toUpperCase() + '.');
}
let CREASE = null; import('three/addons/utils/BufferGeometryUtils.js').then(m => { CREASE = m.toCreasedNormals; }).catch(() => {});
const f32 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const duAn = () => JSON.stringify({kieu: 'tinh-moc-de-tram', s: gonS(true), mesh: S.imp && MESH ? {V: f32(MESH.V), I: f32(MESH.I)} : undefined});
async function moDuAn(o) {
  if (!o || o.kieu !== 'tinh-moc-de-tram') throw Error('sai'); const s = sach(o.s); let m = null;
  if (o.mesh && s.imp) { const giai = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer; m = kit.solidFromMesh(new Float32Array(giai(o.mesh.V)), new Uint32Array(giai(o.mesh.I))); kit.sweep(); } moTK(s, m);
}

/* ---------- Kho thiết kế: lưu trên trang nếu có, không thì trong trình duyệt ---------- */
let db = null, KHO = [];
const KHOA = 'tinhmoc-kho', docCuc = () => { try { return JSON.parse(localStorage.getItem(KHOA)) || []; } catch (e) { return []; } };
if (!CHI_KHACH) { KHO = docCuc(); if (coClaude) window.claude.use('db').then(d => { if (!d) return; db = d; d.collection('thietke').onSnapshot(q => { KHO = q.docs.map(x => ({id: x.id, ...x.data()})).sort((a, b) => (b.luc || 0) - (a.luc || 0)); if (tab === 'xuat') veNoi(); }, () => { db = null; KHO = docCuc(); }); }).catch(() => {}); }
async function luuKho() {
  const k = {ten: (S.x.on && S.x.t.trim().split('\n')[0] || MAU[S.t].name).slice(0, 60), ma: maHoa(), luc: Date.now(), anh: chup(240, 180).toDataURL('image/jpeg', .7)}, id = 'tk' + k.luc;
  try { if (db) await db.doc('thietke/' + id).set(k); else { KHO.unshift({id, ...k}); localStorage.setItem(KHOA, JSON.stringify(KHO.slice(0, 60))); veNoi(); } bao(S.imp || (S.l.on && S.l.src === 'rieng') ? 'Đã lưu, trừ file 3D và logo riêng. Lưu thêm file thiết kế để giữ đủ.' : 'Đã lưu thiết kế.'); } catch (e) { bao('Chưa lưu được. Hãy lưu file thiết kế về máy.'); }
}
async function xoaKho(id) { try { if (db) await db.doc('thietke/' + id).delete(); else { KHO = KHO.filter(k => k.id !== id); localStorage.setItem(KHOA, JSON.stringify(KHO)); veNoi(); } } catch (e) { bao('Chưa xóa được.'); } }

/* ---------- Giao diện ---------- */
const I = {lui: '<path d="M4 9h10a6 6 0 0 1 0 12H9M4 9l4-4M4 9l4 4"/>', toi: '<path d="M20 9H10a6 6 0 0 0 0 12h5M20 9l-4-4M20 9l-4 4"/>', anh: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>'};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const nut = (a, t, on, x = '') => `<button type="button" ${a}${on === undefined ? '' : ` aria-pressed="${!!on}"`}${x}>${t}</button>`;
const lay = k => k.split('.').reduce((o, q) => o[q], S), dat = (k, v) => { const q = k.split('.'), l = q.pop(); q.reduce((o, z) => o[z], S)[l] = v; };
const F = {
  so: (k, l, a, b, s, v = lay(k)) => `<div class="so"><label for="i-${k}">${l}</label><input type="range" id="i-${k}" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${v}"><input type="number" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${l}, nhập số"></div>`,
  chon: (k, l, o, v = lay(k), c = '') => `<div class="o"><b>${l}</b><div class="chon ${c}">${o.map(([i, n, x]) => nut(`data-c="${k}" data-v2="${i}"`, n, i === v, x || '')).join('')}</div></div>`,
  gat: (k, l, v = lay(k)) => `<label class="gat"><input type="checkbox" id="i-${k}" data-k="${k}" ${v ? 'checked' : ''}>${l}</label>`
};
function veDau() {
  $('#dau').innerHTML = `<img src="anh/logo-sang.png" alt="Tinh Mộc"><h1>Thiết kế đế trầm</h1><span class="day"></span>${CHI_KHACH ? '' : `<div class="che" role="group" aria-label="Chế độ">${nut('data-che="khach"', 'Khách', che === 'khach')}${nut('data-che="xuong"', 'Xưởng', che === 'xuong')}</div>${coClaude ? '<claude-share></claude-share>' : ''}`}
  <button type="button" class="bieu" id="lui" aria-label="Hoàn tác" title="Hoàn tác">${ic('lui')}</button><button type="button" class="bieu" id="toi" aria-label="Làm lại" title="Làm lại">${ic('toi')}</button><button type="button" class="bieu" data-a="anh" aria-label="Chụp ảnh sản phẩm" title="Chụp ảnh sản phẩm">${ic('anh')}</button>`; nutLui();
}
const dsMau = () => { const k = (CFG.mauKhach || Object.keys(MAU)).filter(t => MAU[t]); return che === 'xuong' ? [...Object.keys(MAU)] : k.filter(t => !MAU[t].xuong); };
function veKe() { $('#ke').innerHTML = dsMau().map(t => nut(`data-mau="${t}"`, (t === 'file3d' ? '<div class="tep"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/></svg></div>' : `<img src="anh/mau-${t}.jpg" alt="" loading="lazy" width="240" height="240">`) + MAU[t].name, t === S.t)).join(''); const c = $('#ke [aria-pressed=true]'); if (c) { const k = $('#ke'); if (k.scrollWidth > k.clientWidth) k.scrollLeft = c.offsetLeft - k.clientWidth / 2 + 46; } }
function veGoc() {
  const v = (k, t) => nut(`data-v="${k}"`, t, view[k]);
  $('#canh').innerHTML = Object.entries(CANH).map(([k, c]) => `<button type="button" data-canh="${k}" aria-label="Nền ${c.name}" title="${c.name}" aria-pressed="${k === view.canh}" style="background:${c.nen}"></button>`).join('');
  $('#goc').innerHTML = [['truoc34', 'Góc nghiêng'], ['truoc', 'Mặt trước'], ['tren', 'Từ trên']].map(([k, t]) => nut(`data-goc="${k}"`, t)).join('') + v('khoi', 'Khói') + v('do', 'Kích thước') + v('xoay', 'Tự xoay') + `<label id="moNap">Mở nắp<input type="range" id="i-mo" min="0" max="1" step=".01" value="${view.mo}"></label>` + (che === 'xuong' ? `<label>Mặt cắt<input type="range" id="i-cat" min="0" max=".95" step=".05" value="${view.cat}"></label>` : '');
}
const TAB = {chu: 'Chữ và logo', dang: 'Thông số', chat: 'Chất liệu', file: 'File 3D', xuat: 'Kiểm tra và xuất'};
function veTab() { const t = $('#tab'); t.hidden = che === 'khach'; t.innerHTML = ['dang', 'chu', 'chat', 'file', 'xuat'].map(k => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${TAB[k]}</button>`).join(''); }
const matDat = k => { const o = (CUR && CUR.t === S.t ? CUR.faces : [{id: lay(k), name: '...'}]).map(f => [f.id, f.name]); return F.chon(k, 'Vị trí', o); };
const phuMau = k => `<div class="o"><b>Màu phủ</b><div class="mau">${Object.entries(PHU).map(([i, [n, c]]) => nut(`data-c="${k}" data-v2="${i}" title="${n}" aria-label="${n}" style="background:${c || S.c}"`, '', lay(k) === i)).join('')}</div></div>`;
const N = {
  chuChinh: () => `<section><h3>Lời khắc</h3><div class="o"><label for="i-x.t">Tên hoặc lời chúc</label><textarea id="i-x.t" data-k="x.t" maxlength="${che === 'khach' ? CFG.gioiHanChu || 60 : 160}" rows="2">${esc(S.x.t)}</textarea></div>
   <div class="o"><div class="chon">${(CFG.loiChuc || []).map(l => nut(`data-loi="${esc(l)}"`, esc(l), S.x.t === l)).join('')}</div></div>
   <div class="o"><b>Kiểu chữ</b><div class="chon phong">${FONT.map(f => nut(`data-c="x.f" data-v2="${f[0]}" title="${f[1]}" style='font-family:${f[3]};font-weight:${f[2]}'`, f[1], S.x.f === f[0])).join('')}</div></div>${F.gat('x.hoa', 'Viết hoa toàn bộ')}
   ${matDat('x.place')}${CUR && CUR.t === S.t && (CUR.faces.find(f => f.id === S.x.place) || {}).vong ? F.gat('x.vong', 'Một dòng chạy vòng quanh') : ''}${F.chon('x.cut', 'Cách làm', [['khac', 'Khắc chìm'], ['noi', 'Chữ nổi']])}${phuMau('x.fill')}${F.so('x.h', 'Cao chữ (mm)', 3, 40, .5)}${che === 'xuong' ? F.so('x.deep', 'Sâu hoặc nổi (mm)', .3, 4, .1) + F.so('x.dx', 'Dời ngang (mm)', -150, 150, .5) + F.so('x.dy', 'Dời dọc (mm)', -40, 40, .5) + F.gat('x.on', 'Có lời khắc') : ''}<p id="vua" hidden></p></section>`,
  logo: () => `<section><h3>Logo hoặc hình</h3>${F.gat('l.on', 'Thêm logo lên sản phẩm')}${S.l.on ? `${F.chon('l.src', 'Hình', [['tm', 'Logo Tinh Mộc'], ['rieng', 'Hình của tôi']])}
   ${S.l.src === 'rieng' ? `<label class="tha"><b>${S.l.data ? 'Đổi hình khác' : 'Chọn hoặc thả hình vào đây'}</b><small>PNG, JPG, SVG. Hình một màu, nền trong hoặc trắng sẽ rõ nhất.</small><input type="file" id="tepAnh" accept="image/*"></label>${F.gat('l.inv', 'Đảo phần khắc và phần nền')}${F.so('l.thr', 'Độ đậm lấy nét', 10, 245, 5)}` : ''}
   ${matDat('l.place')}${F.chon('l.cut', 'Cách làm', [['khac', 'Khắc chìm'], ['noi', 'Nổi lên']])}${phuMau('l.fill')}${F.so('l.h', 'Cao hình (mm)', 4, 80, .5)}${F.so('l.dx', 'Dời ngang (mm)', -150, 150, .5)}${F.so('l.dy', 'Dời dọc (mm)', -40, 40, .5)}${che === 'xuong' ? F.so('l.deep', 'Sâu hoặc nổi (mm)', .3, 4, .1) : ''}` : ''}</section>`,
  chat: () => { const ds = che === 'khach' ? (CFG.chatLieuKhach || Object.keys(VL)).filter(k => VL[k]) : Object.keys(VL), v = VL[S.m]; return `<section><h3>Chất liệu và màu</h3><div class="chat">${ds.map(k => nut(`data-vl="${k}"`, `<i style="background:${VL[k].mau[0]}"></i>${VL[k].name}`, k === S.m)).join('')}</div><div class="o"><b>Màu</b><div class="mau">${v.mau.map(c => nut(`data-mc="${c}" aria-label="Màu ${c}" style="background:${c}"`, '', c === S.c)).join('')}<label title="Màu khác" style="background:conic-gradient(#c33,#cc3,#3a3,#3bc,#33c,#c3c,#c33)"><input type="color" id="mauRieng" value="${S.c}" aria-label="Chọn màu khác" style="opacity:0"></label></div></div><p${v.chay ? ' class="loi"' : ''}>${v.nhiet}</p></section>`; },
  co: () => `<section><h3>Cỡ</h3>${F.chon('co', 'Chọn cỡ', Object.entries(CO))}<p id="kich">${kichTxt()}</p></section>`,
  dang: () => { const g = {}; MAU[S.t].params.forEach(d => { const n = d[d.length - 1]; (g[n] = g[n] || []).push(d); });
    const an = d => (d[0] === 'canh' && S.p.plan !== 'sen') || (d[0] === 'r' && S.p.plan && !['vuong', 'lucgiac', 'batgiac', 'chunhat'].includes(S.p.plan)) || (['D', 'H', 'plan', 'bo'].includes(d[0]) && S.t === 'file3d' && !S.p.bat) || (/^(lod|los|lox|loy|loz|lon)$/.test(d[0]) && S.p.lo === false) || (/^(napH|num|hoa|hoaS|hang)$/.test(d[0]) && S.p.nap === false) || (S.t === 'coc' && /^(lom|lo|lod)$/.test(d[0]) && !S.p.nap) || (['lor'].includes(d[0]) && S.p.lo < 2) || (S.t === 'trang' && ((d[0] === 'khuyet' && S.p.kieu === 'tron') || (d[0] === 'huong' && S.p.kieu !== 'khuyet'))) || (S.t === 'maingoi' && d[0] === 'cuaS' && S.p.cua === 'nan') || (S.t === 'vom' && d[0] === 'H' && S.p.kieu === 'trang') || (S.t === 'cot' && d[0] === 'nhip' && S.p.so < 2) || (S.t === 'nui' && (d[0] === 'de' ? S.p.cam !== 'nu' : /^lo[ds]?$/.test(d[0]) && S.p.cam === 'nu')) || (S.t === 'daisen' && d[0] === 'hat' && S.p.lo > 1);
    return `<section><h3>${MAU[S.t].name}</h3><p>${MAU[S.t].note}.</p>${F.chon('co', 'Cỡ có sẵn', Object.entries(CO))}${nut('data-a="macdinh"', 'Về thông số gốc')}</section>` + Object.entries(g).map(([n, ds]) => { const h = ds.filter(d => !an(d)).map(d => HK.isNum(d) ? F.so('p.' + d[0], d[1] + (/[%°]|Số |Cửa sổ/.test(d[1]) ? '' : ' (mm)'), d[2], d[3], d[4]) : HK.isSel(d) ? F.chon('p.' + d[0], d[1], d[2]) : F.gat('p.' + d[0], d[1])).join(''); return h ? `<section><h3>${n}</h3>${h}</section>` : ''; }).join(''); },
  file: () => `<section><h3>Đưa file 3D vào</h3><label class="tha"><b>Chọn hoặc thả file vào đây</b><small>STL, OBJ, PLY, GLB, 3MF, FBX hoặc file thiết kế .json</small><input type="file" id="tep3d" accept=".stl,.obj,.ply,.glb,.gltf,.3mf,.fbx,.json"></label><p>Mẫu sẽ được đặt lên ${S.t === 'file3d' ? 'bệ' : 'mẫu đang chọn'}. Muốn khoan lỗ nhang xuyên mẫu, chọn "Từ file 3D".</p></section>${S.imp ? `<section><h3>${esc(S.imp.ten)}</h3>${MESH && !MESH.ok ? '<p class="loi">Lưới bị hở: chỉ xem và xuất kèm được, chưa khoan, cắt hay gộp. Sửa lưới trong Blender hoặc phần mềm in rồi đưa lại.</p>' : ''}${F.so('imp.cao', 'Chiều cao (mm)', 5, 300, .5)}<div class="o"><b>Xoay nhanh</b><div class="chon">${nut('data-q="rx"', 'Lật trước sau')}${nut('data-q="ry"', 'Lật trái phải')}${nut('data-q="rz"', 'Xoay 90°')}</div></div>${F.so('imp.rz', 'Xoay quanh trục đứng °', -180, 180, 1)}${F.so('imp.x', 'Trái phải (mm)', -150, 150, .5)}${F.so('imp.y', 'Trước sau (mm)', -150, 150, .5)}${F.so('imp.lun', 'Lún vào bệ (mm)', 0, 60, .5)}${F.so('imp.cat', 'Cắt phẳng đáy (mm)', 0, 100, .5)}${F.gat('imp.gop', 'Gộp thành một khối với bệ')}${nut('data-a="bomau"', 'Bỏ mẫu này')}</section>` : ''}`,
  xuat: () => `<section><h3>Kiểm tra trước khi làm</h3><ul class="kt" id="kt">${kiemTra()}</ul></section>
   <section><h3>Xuất file sản xuất</h3>${F.gat('_tach', 'Tách rời từng phần, đặt cạnh nhau', xuatO.tach)}${CUR && CUR.parts.some(p => p.fill) ? F.gat('_phu', 'Kèm phần chữ phủ màu (in nhiều màu)', xuatO.phu) : ''}${F.so('_co', 'Bù co ngót khi nung (%)', 0, 20, .5, xuatO.co)}${VL[S.m].co && !xuatO.co ? `<p>${VL[S.m].name} thường co khoảng ${VL[S.m].co}% khi nung. Hỏi lò nung con số đúng rồi nhập vào đây.</p>` : ''}<div class="luoi">${[['stl', 'STL, in 3D'], ['3mf', '3MF, in 3D'], ['obj', 'OBJ, dựng hình'], ['glb', 'GLB, web và AR'], ['ply', 'PLY'], ['json', 'File thiết kế']].map(([k, t]) => nut(`data-x="${k}"`, t)).join('')}</div></section>
   <section><h3>Mã của khách</h3><div class="o"><label for="maVao">Dán mã thiết kế để mở đúng mẫu khách đã làm</label><textarea id="maVao" rows="2" placeholder="TM1-..."></textarea></div><div class="hang">${nut('data-a="moma"', 'Mở mã')}${nut('data-a="xong"', 'Lấy mã mẫu này')}</div></section>
   <section><h3>Thiết kế đã lưu</h3><div class="o">${nut('data-a="luukho"', 'Lưu mẫu đang làm')}</div>${KHO.length ? `<div class="luu">${KHO.map(k => `<div>${/^data:image\/jpeg;base64,[\w+/=]+$/.test(k.anh || '') ? `<img src="${k.anh}" alt="">` : ''}<p>${esc(k.ten || '')}</p><span>${nut(`data-mo="${esc(k.id)}"`, 'Mở')}${nut(`data-xoa="${esc(k.id)}"`, 'Xóa')}</span></div>`).join('')}</div>` : '<p>Chưa có thiết kế nào.</p>'}</section>`
};
function veNoi() {
  const n = $('#noi'), y = n.scrollTop, f = document.activeElement && document.activeElement.id, giuT = f === 'maVao' ? $('#maVao').value : null;
  n.innerHTML = che === 'khach' ? N.chuChinh() + N.co() + N.chat() + N.logo() : tab === 'chu' ? N.chuChinh() + N.logo() : N[tab]();
  n.scrollTop = y; if (f) { const e = document.getElementById(f); if (e && n.contains(e)) { e.focus({preventScroll: true}); if (giuT !== null) e.value = giuT; } }
  $('#duoi').innerHTML = che === 'khach' ? nut('data-a="xong" class="chinh"', NHUNG ? CFG.nutXongNhung || 'Thêm vào đơn hàng' : CFG.nutXong || 'Xong') : nut('data-a="anh"', 'Chụp ảnh') + nut('data-x="stl" class="chinh"', 'Xuất STL'); capNhatPhu(true);
}
function veTen() { $('#ten').innerHTML = `<h2>${MAU[S.t].name}</h2><p>${MAU[S.t].note}</p>`; }
function veHet() { document.body.dataset.che = che; veDau(); veKe(); veGoc(); veTab(); veNoi(); veTen(); }
let matCu = '';
function capNhatPhu(nhe) {               // phần chữ phụ thuộc kết quả dựng
  if (!CUR) return; const m = CUR.marks.find(k => k.k === 'x'), v = $('#vua');
  if (v) { const s = []; if (m && m.s < .97) s.push('Chữ dài hơn chỗ khắc nên đã tự thu nhỏ cho vừa.'); if (m && m.stroke < .8) s.push(`Nét chữ chỉ khoảng ${so(m.stroke, 1)} mm, dễ mất nét khi làm thật. ${m.s < .97 ? 'Rút ngắn lời, đổi vị trí khắc hoặc chọn cỡ lớn hơn.' : 'Chọn kiểu chữ đậm hơn hoặc chữ to hơn.'}`); v.textContent = s.join(' '); v.hidden = !s.length; v.className = m && m.stroke < .8 ? 'loi' : ''; }
  const k = $('#kich'); if (k) k.textContent = kichTxt(); const o = $('#moNap'); if (o) o.hidden = !CUR.parts.some(p => p.open);
  const mat = S.t + CUR.faces.map(f => f.id); if (!nhe && mat !== matCu) { matCu = mat; for (const q of ['x', 'l']) if (CUR.faces.length && !CUR.faces.some(f => f.id === S[q].place)) S[q].place = CUR.faces[0].id; veNoi(); }
  const kt = $('#kt'); if (kt) kt.innerHTML = kiemTra();
}
function kiemTra() {
  if (!CUR) return ''; const v = VL[S.m], c = CUR, w = Math.min(...c.walls), kg = c.vol / 1000 * v.D, k = [], d = [0, 1, 2].map(i => c.hi[i] - c.lo[i]), them = (ok, t, s) => k.push(`<li class="${ok ? '' : 'canh'}"><i>${ok ? '✓' : '!'}</i><div><b>${t}</b><span>${s}</span></div></li>`);
  const ho = c.parts.some(p => p.loose); them(!ho, ho ? 'Có phần lưới bị hở' : 'Khối kín', ho ? 'Sửa lưới trước khi in.' : `${c.parts.filter(p => !p.fill).length} phần, in hoặc phay được.`);
  them(!v.chay, v.chay ? 'Chất liệu không chịu lửa' : 'Chất liệu không cháy', v.nhiet);
  them(w >= v.min, w >= v.min ? 'Độ dày thành' : 'Thành hơi mỏng', `Chỗ mỏng nhất theo thông số khoảng ${so(w, 1)} mm, ${v.name.toLowerCase()} nên từ ${so(v.min, 1)} mm.`);
  c.marks.forEach(m => { const t = m.k === 'x' ? 'Nét chữ' : 'Nét logo'; them(m.stroke >= .8, t, `Nét trung bình khoảng ${so(m.stroke, 1)} mm${m.stroke < .8 ? ', nên từ 0,8 mm trở lên.' : '.'}`); });
  const cay = c.anchors.find(a => a.k === 'cay'); if (cay && S.p.lod) them(true, 'Lỗ cắm', `Lỗ ${so(S.p.lod, 1)} mm hợp nhang ${so(S.p.lod - .8, 1)} đến ${so(S.p.lod - .3, 1)} mm. In thử một lỗ với đúng loại nhang của bạn.`);
  if (c.ash !== undefined) them(c.ash <= 0, c.ash <= 0 ? 'Tàn rơi trong khay' : 'Tàn có thể rơi ra ngoài', c.ash <= 0 ? 'Nhang nằm gọn trên lòng khay.' : `Đầu nhang vượt mép khoảng ${so(c.ash)} mm. Dùng nhang ngắn hơn hoặc khay dài hơn.`);
  const ty = d[2] / Math.min(d[0], d[1]); them(ty < 2.2, ty < 2.2 ? 'Dáng vững' : 'Dáng cao, dễ đổ', `Cao bằng ${so(ty, 1)} lần bề ngang hẹp nhất.`);
  them(Math.max(...d) <= 220, Math.max(...d) <= 220 ? 'Vừa khổ in 22 cm' : 'Lớn hơn khổ in 22 cm', kichTxt() + '.');
  k.push(`<li><i>g</i><div><b>Khoảng ${so(kg)} g</b><span>Thể tích ${so(c.vol / 1000)} cm³ ${v.name.toLowerCase()}, ước tính theo khối đặc.</span></div></li>`); return k.join('');
}

/* Hộp thoại */
const hop = $('#hop');
function moHop(h) { hop.innerHTML = h; if (!hop.open) hop.showModal(); hop.scrollTop = 0; }
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
async function xong() {
  if (!CUR) return; if (!CUR.fine) await dungThat(true);
  const ma = maHoa(), c = chup(1200, 900), anh = c.toDataURL('image/jpeg', .86), tt = tomTat();
  if (NHUNG) guiTrang({type: 'tinhmoc:thiet-ke', ma, mau: S.t, tenMau: MAU[S.t].name, loiKhac: S.x.on ? S.x.t : '', chatLieu: VL[S.m].name, mauSac: S.c, co: S.co, kichThuoc: kichTxt(), logoRieng: S.l.on && S.l.src === 'rieng' ? S.l.data : '', tomTat: tt, anh});
  moHop(`<img src="${anh}" alt="Ảnh xem trước thiết kế"><div class="than"><h2>${NHUNG ? 'Đã gửi thiết kế vào đơn' : 'Thiết kế của bạn'}</h2><dl>${tt.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
   <p style="margin:0 0 6px;font-size:14px">${NHUNG ? 'Mã thiết kế để đối chiếu:' : 'Gửi mã này cho Tinh Mộc, xưởng sẽ mở lại đúng mẫu bạn vừa làm:'}</p><div class="ma" id="ma">${ma}</div><div class="hang">${nut('data-a="chepma" class="chinh"', 'Chép mã')}${nut('data-a="taianh"', 'Lưu ảnh')}${S.l.on && S.l.src === 'rieng' ? nut('data-x="json"', 'Lưu file kèm logo') : ''}${nut('data-a="dong"', 'Chỉnh tiếp')}</div></div>`);
}
const nguon = () => { if (CFG.trangChinh) return CFG.trangChinh; try { return new URL(document.referrer).origin; } catch (e) { return null; } };
function guiTrang(d) { const o = nguon(); if (o) window.parent.postMessage(d, o); }
function hopAnh() { moHop(`<div class="than"><h2>Chụp ảnh sản phẩm</h2><p style="margin:0 0 14px">Ảnh lấy đúng góc và nền đang xem.</p><div class="luoi">${[['2000x2000', 'Vuông 2000 px'], ['1600x2000', 'Dọc 4:5'], ['1080x1920', 'Story 9:16'], ['2400x1350', 'Ngang 16:9']].map(([k, t]) => nut(`data-chup="${k}"`, t)).join('')}${nut('data-chup="trong"', 'Nền trong suốt')}${nut('data-chup="bon"', 'Bảng 4 góc')}${nut('data-chup="video"', 'Video xoay 8 giây')}${nut('data-a="dong"', 'Đóng')}</div></div>`); }
async function chupLuu(k) {
  hop.close(); if (k === 'video') return quay(); let c;
  if (k === 'trong') c = chup(2000, 2000, {trong: true}); else if (k === 'bon') { c = document.createElement('canvas'); c.width = c.height = 2000; const g = c.getContext('2d'); [GOC.truoc34, GOC.truoc, GOC.tren, [38, 32]].forEach((a, i) => g.drawImage(chup(1000, 1000, {goc: a}), (i % 2) * 1000, (i >> 1) * 1000)); } else { const [w, h] = k.split('x').map(Number); c = chup(w, h); }
  if (await luuFile(tenFile('-' + k + '.png'), await blob(c))) bao('Đã lưu ảnh.');
}

/* Sự kiện */
const nhinMat = q => { const p = S[q].place; if (GOCMAT[p]) toi(...GOCMAT[p]); };
function doiMau(t) { nho[S.t] = {p: S.p, co: S.co, place: S.x.place, h: S.x.h, lp: S.l.place}; const cu = S, m = moi(t), g = nho[t]; S = {...m, x: {...cu.x, h: g ? g.h : m.x.h, place: g ? g.place : m.x.place, dx: 0, dy: 0}, l: {...cu.l, place: g ? g.lp : m.l.place, dx: 0, dy: 0}, m: cu.m, c: cu.c, imp: cu.imp}; if (g) { S.p = g.p; S.co = g.co; } if (!luotChu) S.x.t = CHO[t] || S.x.t; view.mo = 0; view.cat = 0; if (t === 'file3d') { tab = 'file'; if (!S.imp) S.p.bat = true; } else if (che === 'xuong' && tab === 'file' && !S.imp) tab = 'dang'; ghi(); veHet(); dung(true); }
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'lui') return lui(-1); if (b.id === 'toi') return lui(1);
  if (d.mau) return d.mau !== S.t && doiMau(d.mau);
  if (d.che) { che = d.che; if (che === 'khach' && S.t === 'file3d') doiMau(dsMau()[0]); if (che === 'khach') { view.cat = 0; } else if (tab === 'chu') tab = 'dang'; veHet(); $('#noi').scrollTop = 0; if (CUR) dung(true); return; }
  if (d.tab) { tab = d.tab; veTab(); veNoi(); $('#noi').scrollTop = 0; return; }
  if (d.goc) return toi(...GOC[d.goc]);
  if (d.canh) { view.canh = d.canh; return datCanh(); }
  if (d.v) { view[d.v] = !view[d.v]; b.setAttribute('aria-pressed', view[d.v]); if (d.v === 'khoi') { veNhang(); veKhoi(); if (CUR) canhMay(false); } if (d.v === 'do') veDo(); ve_ = 3; bongLai(); return; }
  if (d.loi) { S.x.t = d.loi; S.x.on = true; luotChu = true; ghi(); veNoi(); return dung(true); }
  if (d.c) { const k = d.c; if (k === 'co') { S.co = d.v2; const g = HK.defaults(S.t); Object.assign(S.p, Object.fromEntries(Object.keys({...MAU[S.t].size.nho, ...MAU[S.t].size.lon}).map(q => [q, g[q]])), MAU[S.t].size[S.co]); CUR && (CUR.t = ''); } else dat(k, d.v2); if (k === 'l.src' && d.v2 === 'rieng' && !S.l.data) S.l.on = true; ghi(); veNoi(); if (k.endsWith('.place')) nhinMat(k[0]); return dung(true); }
  if (d.vl) { S.m = d.vl; S.c = VL[S.m].mau[0]; ghi(); veNoi(); return dung(true); }
  if (d.mc) { S.c = d.mc; ghi(); veNoi(); return dung(true); }
  if (d.q) { S.imp[d.q] = (S.imp[d.q] + 90 + 180) % 360 - 180; ghi(); veNoi(); return dung(true); }
  if (d.x) { b.disabled = true; try { if (d.x === 'json') await luuFile(tenFile('.json'), duAn()); else await xuat(d.x); } finally { b.disabled = false; } return; }
  if (d.chup) return chupLuu(d.chup);
  if (d.mo) { const k = KHO.find(q => q.id === d.mo); try { moTK(giaiMa(k.ma)); } catch (x) { bao(x.message); } return; }
  if (d.xoa) { if (b.dataset.chac) return xoaKho(d.xoa); b.dataset.chac = 1; b.textContent = 'Chắc chắn xóa?'; return; }
  switch (d.a) {
    case 'anh': return hopAnh(); case 'dong': return hop.close(); case 'xong': return xong();
    case 'taianh': { if (await luuFile(tenFile('.png'), await blob(chup(2000, 1500)))) bao('Đã lưu ảnh.'); return; }
    case 'chepma': try { await navigator.clipboard.writeText($('#ma').textContent); b.textContent = 'Đã chép'; } catch (x) { const r = document.createRange(); r.selectNodeContents($('#ma')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Nhấn Ctrl+C để chép'; } return;
    case 'moma': try { moTK(giaiMa($('#maVao').value)); bao('Đã mở thiết kế của khách.'); } catch (x) { bao(x.message); } return;
    case 'macdinh': S.p = HK.defaults(S.t); S.co = 'vua'; ghi(); veNoi(); return dung(true);
    case 'bomau': S.imp = null; MESH = null; ghi(); veNoi(); return dung(true); case 'luukho': return luuKho();
  }
});
let henChu = 0;
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'i-mo') { const a = view.mo < .35; view.mo = +t.value; moNap(); if (a !== view.mo < .35) veKhoi(); return; } if (t.id === 'i-cat') { view.cat = +t.value; clearTimeout(hen); hen = setTimeout(() => dungThat(true), 60); return; }
  if (t.id === 'mauRieng') { S.c = t.value; vlThan.color.set(S.c); vlKhoa = S.m + S.c; ve_ = 2; return; }
  const k = t.dataset.k; if (!k) return; const v = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.type === 'number' ? +t.value : t.value;
  if (t.type === 'number' && (t.value === '' || v < +t.min || v > +t.max)) return;
  if (t.type === 'range' || t.type === 'number') t.parentElement.querySelectorAll('input').forEach(q => { if (q !== t) q.value = v; });
  if (k[0] === '_') { xuatO[k.slice(1)] = v; return; }
  dat(k, v); if (k === 'x.t') { luotChu = true; S.x.on = true; document.querySelectorAll('[data-loi]').forEach(b => b.setAttribute('aria-pressed', b.dataset.loi === v)); clearTimeout(henChu); henChu = setTimeout(() => dung(false), 160); return; }
  dung(false);
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.id === 'tep3d') { await nhapFile(t.files[0]); return; } if (t.id === 'tepAnh') return nhapAnh(t.files[0]); if (t.id === 'mauRieng') { ghi(); veNoi(); return; }
  if (t.type === 'number' && t.dataset.k && t.dataset.k[0] !== '_') { const v = clamp(+t.value || 0, +t.min, +t.max); t.value = v; dat(t.dataset.k, v); dung(true); }
  if (t.dataset.k && t.dataset.k[0] !== '_') { ghi(); if (t.type === 'checkbox') veNoi(); }
});
async function nhapAnh(f) {
  if (!f || !f.type.startsWith('image/')) return; if (f.size > 12e6) { bao('Hình nặng quá 12 MB. Chọn hình nhỏ hơn.'); return; }
  const u = URL.createObjectURL(f); try { const im = new Image(); im.src = u; await im.decode(); const z = Math.min(1, 700 / Math.max(im.naturalWidth || 700, im.naturalHeight || 700)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round((im.naturalWidth || 700) * z)); c.height = Math.max(1, Math.round((im.naturalHeight || 700) * z)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); S.l.data = c.toDataURL('image/png'); S.l.src = 'rieng'; S.l.on = true; ghi(); veNoi(); dung(true); } catch (e) { bao('Không đọc được hình này. Thử PNG hoặc JPG.'); } finally { URL.revokeObjectURL(u); }
}
addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('keo'); }); addEventListener('dragleave', () => document.body.classList.remove('keo'));
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('keo'); const f = e.dataTransfer.files[0]; if (!f) return; if (f.type.startsWith('image/')) nhapAnh(f); else if (!CHI_KHACH) { if (che === 'khach') { che = 'xuong'; tab = 'file'; } nhapFile(f); } });
addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || /TEXTAREA|INPUT/.test(e.target.tagName) && e.target.type !== 'range') return; const k = e.key.toLowerCase(); if (k === 'z') { e.preventDefault(); lui(e.shiftKey ? 1 : -1); } if (k === 'y') { e.preventDefault(); lui(1); } });
addEventListener('message', e => { if (!NHUNG || e.source !== window.parent || e.origin !== nguon() || !e.data || e.data.type !== 'tinhmoc:mo') return; try { if (e.data.ma) moTK(giaiMa(String(e.data.ma))); else if (dsMau().includes(e.data.mau)) doiMau(e.data.mau); } catch (x) { bao(x.message); } });

/* ---------- Khởi động ---------- */
const mo = d => {
  let xongMo = false; try { if (d && d.s) { S = sach(JSON.parse(d.s)); che = CHI_KHACH ? 'khach' : d.che || che; tab = TAB[d.tab] ? d.tab : tab; view.canh = co_(d.canh, CANH, 'cam'); luotChu = true; xongMo = true; } } catch (e) {}
  const q = new URLSearchParams(location.search); try { if (q.get('ma')) { S = giaiMa(q.get('ma')); luotChu = xongMo = true; } else if (dsMau().includes(q.get('mau'))) { S = moi(q.get('mau')); S.x.t = CHO[S.t]; xongMo = true; } } catch (e) {}
  if (!xongMo) { try { const j = localStorage.getItem('tinhmoc-dang-lam'); if (j) { S = sach(JSON.parse(j)); luotChu = true; } } catch (e) {} }
  if (S.t === 'file3d' && che === 'khach') S = moi((CFG.mauKhach || []).find(t => MAU[t]) || 'coc'); S.imp = null; if (S.x.on && !luotChu) S.x.t = CHO[S.t];
  veHet(); datCanh(); coKhung(); ghi(); requestAnimationFrame(khungHinh);
  dungThat(true).then(() => { $('#cho').hidden = true; });
};
window.claude?.hot?.snapshot?.(() => ({s: JSON.stringify(S), che, tab, canh: view.canh}));
window.claude?.hot?.ready ? window.claude.hot.ready(mo) : mo(window.claude?.hot?.data);
window.ThietKeDeTram = {get MESH() { return MESH; }, chup, doiMau, view, get S() { return S; }, get CUR() { return CUR; }, dungThat, toi, datCanh, xuat, nhapFile, maHoa, giaiMa, chuan, GOC, xuatO};
})();
