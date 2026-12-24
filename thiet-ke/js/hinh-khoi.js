/* Hình khối các mẫu đế đốt trầm. Đơn vị mm, trục Z hướng lên, mặt trước nhìn theo hướng -Y.
   Mọi khối đều kín nên file xuất ra in được. Cần thư viện manifold-3d. */
(function (root) {
'use strict';
const {sin, cos, abs, min, max, hypot, PI, floor, round, atan2, acos} = Math;
const TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => min(b, max(a, v));

/* ---------- Đường viền mặt bằng ---------- */
function resample(pts, n) {
  const m = pts.length, L = [0], out = [];
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % m];
    L.push(L[i] + hypot(b[0] - a[0], b[1] - a[1]));
  }
  for (let i = 0, j = 0; i < n; i++) {
    const t = L[m] * i / n;
    while (j < m - 1 && L[j + 1] <= t) j++;
    const a = pts[j], b = pts[(j + 1) % m], k = (t - L[j]) / ((L[j + 1] - L[j]) || 1);
    out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]);
  }
  return out;
}
function arc(cx, cy, r, a0, a1, q = 14) {
  const o = [];
  for (let i = 0; i <= q; i++) { const a = lerp(a0, a1, i / q); o.push([cx + r * cos(a), cy + r * sin(a)]); }
  return o;
}
function polygonPts(n, R, r) {           // đa giác đều, R là khoảng cách tâm tới cạnh, có cạnh phẳng ở mặt trước
  const V = R / cos(PI / n), o = [];
  for (let k = 0; k < n; k++) {
    const a = -PI / 2 + (k + .5) * TAU / n, c = V - r / cos(PI / n);
    o.push(...arc(c * cos(a), c * sin(a), r, a - PI / n, a + PI / n));
  }
  return o;
}
function makePlan(kind, o) {
  let n = o.n || 192; if (kind === 'sen') n = (o.k || 8) * max(8, round(n / (o.k || 8)));
  const a = o.a, b = o.b || o.a;
  let P, rmin = min(a, b), strip = false, scaleInset = false;
  const polar = f => { P = []; for (let i = 0; i < n; i++) { const t = i / n * TAU, r = f(t); P.push([a * r * cos(t), b * r * sin(t)]); } };
  if (kind === 'vuong' || kind === 'lucgiac' || kind === 'batgiac') {
    const m = {vuong: 4, lucgiac: 6, batgiac: 8}[kind], r = clamp(o.r ?? 8, 2, a * .8);
    P = resample(polygonPts(m, a, r), n); rmin = r;
  } else if (kind === 'chunhat' || kind === 'gao') {
    const r = kind === 'gao' ? min(a, b) * .98 : clamp(o.r ?? 8, 2, min(a, b) * .98), x = a - r, y = b - r;
    P = resample([[a, 0], ...arc(x, y, r, 0, PI / 2), ...arc(-x, y, r, PI / 2, PI), ...arc(-x, -y, r, PI, 1.5 * PI), ...arc(x, -y, r, 1.5 * PI, TAU)], n);
    rmin = r; strip = true;
  } else if (kind === 'la') {
    const q = [];
    for (let i = 0; i < 720; i++) { const t = i / 720 * TAU, s = sin(t); q.push([a * cos(t), b * Math.sign(s) * Math.pow(abs(s), 1.35)]); }
    P = resample(q, n); strip = true; scaleInset = true;
  } else if (kind === 'sen') {
    const k = o.k || 8, e = .15 + .35 / k;
    o.e = e; polar(t => 1 - e * (1 - Math.pow(abs(cos((t + PI / 2) * k / 2)), .75))); rmin = a * .8 * sin(PI / k);
  } else if (kind === 'khia') {
    const k = o.k || 24; polar(t => 1 - .028 * (1 - cos((t + PI / 2) * k)) / 2); rmin = a * .5;
  } else if (kind === 'soi') {
    const f = o.phase || 0; polar(t => 1 + .06 * sin(2 * t + .7 + f) + .035 * sin(3 * t + 2 + 2 * f) - .06); rmin = a * .55;
  } else polar(() => 1);

  const N = [], T = [];
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; T.push([(q[1] - p[1]) / l, -(q[0] - p[0]) / l]); }
  const U = [];
  for (let i = 0; i < n; i++) {
    const e = T[(i + n - 1) % n], f = T[i], x = e[0] + f[0], y = e[1] + f[1], l = hypot(x, y) || 1, c = max(.6, l / 2);
    U.push([x / l, y / l]); N.push([x / l / c, y / l / c]);
  }
  const L = [0];
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; L.push(L[i] + hypot(q[0] - p[0], q[1] - p[1])); }
  let s0 = 0;
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[(i + 1) % n];
    if (p[1] < 0 && p[0] <= 1e-9 && q[0] > 1e-9) { s0 = L[i] + (L[i + 1] - L[i]) * (-p[0] / (q[0] - p[0])); break; }
  }
  const at = (i, s, d) => {
    const p = P[i];
    if (scaleInset) return [p[0] * max(.02, (a * s - d) / a), p[1] * max(.02, (b * s - d) / b)];
    const lim = d > 0 ? min(d, rmin * s * .85) : d, rest = d - lim;
    let x = p[0] * s - N[i][0] * lim, y = p[1] * s - N[i][1] * lim;
    if (rest > 0) { const A = a * s - lim, B = b * s - lim; x *= max(.02, (A - rest) / A); y *= max(.02, (B - rest) / B); }
    return [x, y];
  };
  const walk = (u, s = 1) => {           // đi dọc chu vi u mm tính từ chính giữa mặt trước
    let t = (s0 + u / s) % L[n]; if (t < 0) t += L[n];
    let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= t) lo = m; else hi = m; }
    const k = (t - L[lo]) / ((L[lo + 1] - L[lo]) || 1), j = (lo + 1) % n;
    let nx = lerp(U[lo][0], U[j][0], k), ny = lerp(U[lo][1], U[j][1], k); const l = hypot(nx, ny) || 1;
    return {x: lerp(P[lo][0], P[j][0], k) * s, y: lerp(P[lo][1], P[j][1], k) * s, nx: nx / l, ny: ny / l};
  };
  return {kind, e: o.e, P, n, a, b, rmin, strip, at, walk, len: L[n]};
}

/* ---------- Bộ dựng khối ---------- */
function makeKit(M) {
  const {Manifold, CrossSection, Mesh} = M;
  const bin = new Set();
  const track = (obj, names) => { for (const k of names) { const f = obj[k]; if (typeof f !== 'function') continue; obj[k] = function (...a) { const r = f.apply(this, a); if (Array.isArray(r)) r.forEach(x => bin.add(x)); else if (r && r.delete) bin.add(r); return r; }; } };
  const ops = ['transform', 'translate', 'rotate', 'scale', 'mirror', 'warp', 'refine', 'refineToLength', 'calculateNormals', 'add', 'subtract', 'intersect', 'trimByPlane', 'decompose', 'simplify', 'offset', 'extrude', 'asOriginal'];
  const st = ['ofMesh', 'cube', 'cylinder', 'sphere', 'extrude', 'revolve', 'union', 'difference', 'intersection', 'hull', 'compose', 'ofPolygons', 'square', 'circle'];
  track(Object.getPrototypeOf(Manifold.prototype), ops); track(Object.getPrototypeOf(CrossSection.prototype), ops);
  track(Manifold, st); track(CrossSection, st);
  const sweep = keep => { for (const o of bin) if (!keep || !keep.has(o)) { try { o.delete(); } catch (e) {} bin.delete(o); } };

  function loft(plan, prof, c = [0, 0]) {
    const rows = [];
    const push = r => { const l = rows[rows.length - 1]; if (!l || abs(l[0] - r[0]) * plan.a + abs(l[1] - r[1]) + abs(l[2] - r[2]) > 1e-5) rows.push(r); };
    const f = prof[0], e = prof[prof.length - 1];
    push([f[0], f[1] + .7, f[2]]); prof.forEach(push); push([e[0], e[1] + .7, e[2]]);
    const n = plan.n, R = rows.length, V = new Float32Array((n * R + 2) * 3), I = [];
    rows.forEach((r, k) => { for (let i = 0; i < n; i++) { const p = plan.at(i, r[0], r[1]), j = (k * n + i) * 3; V[j] = p[0] + c[0]; V[j + 1] = p[1] + c[1]; V[j + 2] = r[2]; } });
    for (let k = 0; k < R - 1; k++) for (let i = 0; i < n; i++) {
      const a = k * n + i, b = k * n + (i + 1) % n, d = a + n, g = b + n; I.push(a, b, g, a, g, d);
    }
    const o = (R - 1) * n;
    let nv = n * R;
    if (plan.strip) {
      const h = n / 2;
      for (let i = 0; i < h; i++) {
        const a = i, b = i + 1, d = (n - i) % n, g = n - i - 1;
        if (i > 0) I.push(a, d, b), I.push(o + a, o + b, o + d);
        if (i < h - 1) I.push(b, d, g), I.push(o + b, o + g, o + d);
      }
    } else {
      V.set([c[0], c[1], f[2], c[0], c[1], e[2]], nv * 3);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(nv, j, i, nv + 1, o + i, o + j); }
      nv += 2;
    }
    return Manifold.ofMesh(new Mesh({numProp: 3, vertProperties: V.slice(0, nv * 3), triVerts: new Uint32Array(I)}));
  }
  const Q = 6;
  function wallOut(sf, z, h, fb, ft, m) {
    const o = [], S = zz => sf(clamp((zz - z) / h, 0, 1));
    if (fb > 0) for (let i = 0; i <= Q; i++) { const a = i / Q * PI / 2, zz = z + fb * (1 - cos(a)); o.push([S(zz), fb * (1 - sin(a)), zz]); } else o.push([S(z), 0, z]);
    const giu = h - fb - ft > 3 ? .8 : 0;     // vòng giữ mép để mặt phẳng không bị loang sáng
    if (giu && fb > 0) o.push([S(z + fb + giu), 0, z + fb + giu]);
    for (let i = 1; i < m; i++) { const zz = lerp(z + fb + giu, z + h - ft - giu, i / m); o.push([S(zz), 0, zz]); }
    if (giu && ft > 0) o.push([S(z + h - ft - giu), 0, z + h - ft - giu]);
    if (ft > 0) for (let i = 0; i <= Q; i++) { const a = i / Q * PI / 2, zz = z + h - ft + ft * sin(a); o.push([S(zz), ft * (1 - cos(a)), zz]); } else o.push([S(z + h), 0, z + h]);
    return o;
  }
  const one = () => 1;
  function solid({plan, h, z = 0, fb = 1, ft = 1, sf = one, m = 1, c, d = 0}) {
    const k = h * .48; fb = min(fb, k); ft = min(ft, k);
    return loft(plan, wallOut(sf, z, h, fb, ft, m).map(r => [r[0], r[1] + d, r[2]]), c);
  }
  function cup({plan, h, z = 0, wall, floor, fb = 1, ft = 1, fi, rb = 3, sf = one, m = 1, c}) {
    ft = min(ft, wall * .45); fi = min(fi ?? ft, wall * .45); fb = min(fb, h * .8); floor = min(floor, h - 1);
    const S = zz => sf(clamp((zz - z) / h, 0, 1)), o = wallOut(sf, z, h, fb, ft, m), zf = z + floor, zt = z + h;
    rb = max(.2, min(rb, (h - floor) * .8, min(plan.a, plan.b) * .4));
    for (let i = 0; i <= Q; i++) { const a = i / Q * PI / 2, zz = zt - fi * (1 - cos(a)); o.push([S(zz), wall - fi * (1 - sin(a)), zz]); }
    for (let i = 1; i < m; i++) { const zz = lerp(zt - fi, zf + rb, i / m); o.push([S(zz), wall, zz]); }
    for (let i = 0; i <= Q; i++) { const a = i / Q * PI / 2, zz = zf + rb * (1 - sin(a)); o.push([S(zz), wall + rb * (1 - cos(a)), zz]); }
    return loft(plan, o, c);
  }
  const block = (plan, s, d, z0, z1, c) => loft(plan, [[s, d, z0], [s, d, z1]], c);
  const tube = (plan, s, d0, d1, z0, z1, c) => block(plan, s, d0, z0, z1, c).subtract(block(plan, s, d1, z0 - 1, z1 + 1, c));
  const frame = (m, p, T, U, N) => m.transform([...T, 0, ...U, 0, ...N, 0, ...p, 1]);
  function rod(d, p, dir, len, d2 = d) {
    const l = hypot(...dir), a = dir.map(x => x / l);
    return Manifold.cylinder(len, d / 2, d2 / 2, 36).rotate([0, acos(a[2]) / D2R, atan2(a[1], a[0]) / D2R]).translate(p);
  }
  const union = a => a.length === 1 ? a[0] : Manifold.union(a);
  const cutAll = (m, a) => a.length ? m.subtract(union(a)) : m;
  function noCrumbs(m) {                  // bỏ mảnh vụn rời còn sót giữa các lỗ trổ
    const a = m.decompose(); if (a.length < 2) return m;
    const v = a.map(x => x.volume()), t = max(...v); return union(a.filter((x, i) => v[i] > t * .02));
  }

  /* Họa tiết trổ thủng */
  function motif(kind, s) {
    const h = s / 2;
    if (kind === 'khe') return CrossSection.hull([CrossSection.circle(h * .42, 20).translate(0, h * 1.35), CrossSection.circle(h * .42, 20).translate(0, -h * 1.35)]);
    if (kind === 'giot') return CrossSection.hull([CrossSection.circle(h * .72, 28).translate(0, -h * .35), CrossSection.circle(h * .08, 8).translate(0, h * 1.25)]);
    if (kind === 'lucgiac') return CrossSection.circle(h, 6).rotate(30);
    if (kind === 'thoi') return CrossSection.circle(h * 1.05, 4).scale([.78, 1.15]);
    if (kind === 'trang') return CrossSection.circle(h, 32).subtract(CrossSection.circle(h * .82, 32).translate(h * .5, h * .12));
    return CrossSection.circle(h * .85, 24);
  }
  const arch = (w, h) => CrossSection.union(CrossSection.square([w, max(.1, h - w / 2)]).translate(-w / 2, 0), CrossSection.circle(w / 2, 32).translate(0, h - w / 2)).intersect(CrossSection.square([w, h]).translate(-w / 2, 0));

  /* Các mặt đặt chữ: map(u, v, d) đưa điểm trên tờ chữ lên bề mặt, d dương là nổi ra ngoài */
  const flat = (id, name, p, T, U, N, w, h) => ({id, name, w, h, flat: true, map: (u, v, d) => [p[0] + T[0] * u + U[0] * v + N[0] * d, p[1] + T[1] * u + U[1] * v + N[1] * d, p[2] + T[2] * u + U[2] * v + N[2] * d]});
  const bottom = (w, h) => flat('day', 'Dưới đáy', [0, 0, 0], [1, 0, 0], [0, -1, 0], [0, 0, -1], w, h);
  /* see: bề ngang đọc được khi nhìn thẳng từ phía trước */
  const phiaTruoc = p => p.kind === 'vuong' ? .23 : p.kind === 'chunhat' ? 1.84 * p.a / p.len : .3;
  const wrap = (id, name, plan, sz, z0, h, k = .9, c = [0, 0]) => ({id, name, w: plan.len * sz(z0) * k, see: plan.len * sz(z0) * min(k, phiaTruoc(plan)), h, flat: false, map(u, v, d) {
    const z = z0 + v, s = sz(z), q = plan.walk(u / sz(z0) * s, s); return [q.x + q.nx * d + c[0], q.y + q.ny * d + c[1], z];
  }});
  const ring = (id, name, plan, inset, z, h, c = [0, 0]) => ({id, name, w: max(20, (plan.len - TAU * inset) * .94), see: max(20, (plan.len - TAU * inset) * .55), h, flat: false, map(u, v, d) {
    const k = plan.len / max(20, plan.len - TAU * inset), q = plan.walk(u * k), e = inset + v; return [q.x - q.nx * e + c[0], q.y - q.ny * e + c[1], z + d];
  }});

  const CANHPHANG = {vuong: 4, lucgiac: 6, batgiac: 8};
  const thung = p => p.kind === 'sen' ? 1 - p.e : p.kind === 'soi' ? .87 : 1;   // bán kính chỗ lõm nhất so với ngoài cùng
  function rim(name, plan, inset, z, h) {  // chữ trên mặt vành: đa giác thì nằm thẳng ở cạnh trước, còn lại chạy vòng
    const k = CANHPHANG[plan.kind];
    if (k) return flat('vanh', name, [0, -(plan.a - inset), z], [1, 0, 0], [0, 1, 0], [0, 0, 1], 2 * (plan.a - inset) * Math.tan(PI / k) - 6, h);
    return ring('vanh', name, thung(plan) < 1 ? makePlan('tron', {a: plan.a * thung(plan)}) : plan, inset, z, h);
  }

  /* Chi tiết dùng chung */
  function holes(p, zTop, zFloor) {
    const cut = [], anchors = [], n = p.lo, R = n > 1 ? p.lor : 0, e = (p.lon || 0) * D2R;
    for (let i = 0; i < n; i++) {
      const a = -PI / 2 + i / n * TAU, dir = [cos(a) * sin(e), sin(a) * sin(e), cos(e)];
      const q = [R * cos(a), R * sin(a), max(zFloor + 1.6, zTop - p.los)];
      cut.push(rod(p.lod, q, dir, 80)); anchors.push({k: 'cay', p: q, dir, d: max(1.2, p.lod - .6), len: 58});
    }
    return {cut, anchors};
  }
  function mound(r, z0, z1, c = [0, 0]) {
    const o = [], pl = makePlan('tron', {a: r, n: 72});
    for (let i = 0; i <= 14; i++) { const t = i / 14; o.push([1 - .55 * t, 0, lerp(z0, z1, .5 - .5 * cos(PI * t))]); }
    return loft(pl, o, c);
  }
  function basePlate(plan, h, seatD, liner) {
    let m = solid({plan, h, fb: 1, ft: min(2.5, h * .3)});
    if (liner) m = m.subtract(rod(liner, [0, 0, h - 2.4], [0, 0, 1], 20));
    m = m.subtract(rod(seatD, [0, 0, h - (liner ? 4 : 2)], [0, 0, 1], 20));
    return m;
  }
  const nu = (x, y, z, d = 12) => ({k: 'nu', p: [x, y, z], d, h: d * 1.9});

  /* ---------- Các mẫu ---------- */
  const T = {};
  T.denhang = (p, q) => {
    const plan = makePlan(p.plan, {a: p.D / 2, r: p.r, k: p.canh, n: q.n}), H = p.H, mg = min(p.vanh, p.D / 2 * thung(plan) - 16);
    const dish = min(p.lom, H - 5) > .4 ? min(p.lom, H - 5) : 0;
    const tr = thung(plan), Rd = plan.a * tr - mg;
    let m = dish && tr < 1 ? solid({plan, h: H, fb: 1.2, ft: p.bo}).subtract(loft(makePlan('tron', {a: Rd, n: q.n}), [...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 6 * PI / 2, r = min(dish * .9, Rd * .5); return [1, r * (1 - sin(a)), H - dish + r * (1 - cos(a))]; }), [1, 0, H - 1], [1, -.35, H - .3], [1, -1, H], [1, -1, H + 2]])) : dish ? cup({plan, h: H, wall: mg, floor: H - dish, fb: 1.2, ft: p.bo, fi: min(3, dish), rb: dish * .9}) : solid({plan, h: H, fb: 1.2, ft: p.bo});
    const zf = H - dish, go = p.go;
    if (go > .5) m = m.add(p.lo > 1 ? mound(min(p.lor + p.lod + 5, p.D / 2 - mg - 1), zf - 1, zf + go) : mound(p.lod * 1.6 + 6, zf - 1, zf + go));
    const h = holes(p, zf + max(0, go), 0);
    m = cutAll(m, h.cut);
    return {parts: [{id: 'de', name: 'Đế', m}], anchors: h.anchors, walls: [zf, zf + go - p.los],
      faces: [rim('Vành trên', plan, mg / 2 + (tr < 1 ? 0 : .5), H, max(4, mg - (tr < 1 ? 5 : p.bo + 3))), ...(H >= 11 ? [wrap('than', 'Quanh thân', plan, one, H / 2, H - p.bo - 4)] : []), bottom(p.D * .66, p.D * .4)]};
  };
  T.khay = (p, q) => {
    const a = p.L / 2, b = p.W / 2, plan = makePlan(p.plan, {a, b, r: p.r, n: q.n}), H = p.H, dish = min(p.lom, H - 4), mg = min(p.vanh, b * .55), c = p.cong;
    let m = cup({plan, h: H, wall: mg, floor: H - dish, fb: min(5, H * .4), ft: 1.4, fi: 1.4, rb: dish * .8});
    const bend = x => c * (x / a) * (x / a), cut = c > .5 ? 1.2 : 0;
    if (c > .5) m = m.refineToLength(q.n > 100 ? 5 : 9).warp(v => { v[2] += bend(v[0]); }).trimByPlane([0, 0, 1], cut).translate(0, 0, -cut);
    const x0 = -a + max(16, mg + 10), z0 = bend(x0) - cut, e = p.lon * D2R, dir = [cos(e), 0, sin(e)], top = z0 + H + p.go;
    const rb = min(b - mg * .6, p.lod * 1.5 + 6);
    m = m.add(mound(rb, z0 + H - dish - 1, top, [x0, 0]));
    const hp = [x0 - 3, 0, top - p.lod * .5 - 3];
    m = m.subtract(rod(p.lod, hp, dir, 60));
    const len = p.dai, reach = hp[0] + len * cos(e), zt = z => z + bend(0) - cut;
    return {parts: [{id: 'khay', name: 'Khay', m}], anchors: [{k: 'cay', p: hp, dir, d: max(1.2, p.lod - .6), len}], walls: [H - dish, mg * .8],
      ash: reach <= a - mg ? 0 : reach - (a - mg),
      faces: [{...flat('long', 'Trong lòng khay', [12, 0, zt(H - dish)], [1, 0, 0], [0, 1, 0], [0, 0, 1], p.L * .6, (b - mg) * 1.35), flat: c < .5, map: (u, v, d) => [12 + u, v, H - dish + bend(12 + u) - cut + d]},
        {...wrap('than', 'Cạnh trước', plan, one, H / 2, H - 6, .3), map(u, v, d) { const w = plan.walk(u); return [w.x + w.nx * d, w.y + w.ny * d, H / 2 + v + bend(w.x) - cut]; }}, bottom(p.L * .3, p.W * .5)]};
  };
  T.thackhoi = (p, q) => {
    const n = p.tang, R = p.D / 2, h0 = p.be, up = (p.H - h0) / (n - 1), pool = 2.6, ts = [], out = [];
    let cx = 0, cy = 0, dr = R * .66 / (n - 1);
    for (let i = 0; i < n; i++) {
      const r = R - dr * i, z = h0 + up * i, f = PI / 2 + p.xoay * D2R * (n > 2 ? 2 * i / (n - 2) - 1 : 0), u = [cos(f), sin(f)];
      ts.push({r, z, u, c: [cx, cy], plan: makePlan(p.plan, {a: r, n: q.n, r: r * .35, k: 8, phase: i * 1.3})});
      cx += u[0] * dr * .8; cy += u[1] * dr * .8;
    }
    const rot = i => { const u = ts[i - 1].u; return [-u[0], -u[1]]; };
    const lo = p.lod, topT = ts[n - 1], prev = ts[n - 2];
    ts.forEach((t, i) => {
      const zb = i ? ts[i - 1].z - pool - .6 : 0, last = i === n - 1;
      let m = last ? solid({plan: t.plan, h: t.z - zb, z: zb, fb: 0, ft: 3, c: t.c}) :
        cup({plan: t.plan, h: t.z - zb, z: zb, wall: 4, floor: t.z - zb - pool, fb: i ? 0 : 1.5, ft: 1.6, fi: 1.4, rb: 2, c: t.c});
      if (i && !last) { const w = clamp(t.r * .2, 4, 9); m = m.subtract(rod(w * 2, [t.c[0] + rot(i)[0] * t.r * .5, t.c[1] + rot(i)[1] * t.r * .5, t.z - pool + w], [...rot(i), 0], t.r)); }
      out.push(m);
    });
    let m = union(out);
    const s = [topT.c[0], topT.c[1], topT.z], zx = prev.z - pool + lo / 2 + .3;
    m = cutAll(m, [rod(p.de, [s[0], s[1], s[2] - 2.2], [0, 0, 1], 20), rod(lo, [s[0], s[1], zx], [0, 0, 1], 200), rod(lo, [s[0], s[1], zx], [...rot(n - 1), 0], topT.r + 8), Manifold.sphere(lo / 2, 24).translate([s[0], s[1], zx])]);
    const hol = p.rong ? ts.slice(0, n - 2).filter(t => t.z - pool - 6 > 4 && t.r > 18).map(t => block(t.plan, 1, 7, -1, t.z - pool - 6, t.c)) : [];
    m = cutAll(m, hol);
    const di = (t, d, k, z) => [t.c[0] + d[0] * k, t.c[1] + d[1] * k, z], flow = [di(topT, rot(n - 1), topT.r * .8, zx), di(topT, rot(n - 1), topT.r + 3, zx)];
    for (let i = n - 2; i >= 0; i--) { const t = ts[i], z = t.z - pool + 1.5; if (i) flow.push(di(t, rot(i), t.r * .6, z), di(t, rot(i), t.r + 1.5, z)); else flow.push([t.c[0], t.c[1] - t.r * .66, z]); }
    return {parts: [{id: 'de', name: 'Thác khói', m}], anchors: [nu(s[0], s[1], s[2] - 2.2, p.de - 2)], flow, walls: [topT.r - p.de / 2, h0 - pool],
      faces: [wrap('than', 'Thân bệ dưới', ts[0].plan, one, h0 / 2, h0 - 5), ...(p.rong ? [] : [bottom(p.D * .6, p.D * .35)])]};
  };
  const dang = {thang: () => 1, trong: t => .86 + .14 * sin(PI * t), bau: t => .62 + .38 * sin(PI * (.1 + .72 * t)), loa: t => .6 + .4 * Math.pow(t, .75), chuong: t => 1 - .3 * Math.pow(t, 1.6)};
  T.lu = (p, q) => {
    const R = p.D / 2, plan = makePlan(p.plan, {a: R, r: p.r, k: p.plan === 'khia' ? 24 : p.canh, n: q.n}), sf = dang[p.dang] || dang.thang, H = p.H, w = p.wall, hf = p.chan === 'khong' ? 0 : p.chan === 'vanh' ? 5 : 11;
    let m = cup({plan, h: H, z: hf, wall: w, floor: w + 1, fb: min(6, plan.rmin * .5), ft: 1.2, rb: 6, sf, m: 14});
    const s0 = sf(.03), s1 = sf(1);
    if (p.chan === 'vanh') m = m.add(tube(plan, s0, 5, 11, 0, hf + 2));
    if (p.chan === 'ba') m = union([m, ...[0, 1, 2].map(i => { const a = PI / 2 + i * TAU / 3, r = R * s0 * .74; return rod(10, [r * cos(a), r * sin(a), 0], [0, 0, 1], hf + 5, 19); })]);
    const zf = hf + w + 1;
    m = m.add(rod(p.de + 8, [0, 0, zf - 1], [0, 0, 1], 5)).subtract(rod(p.de, [0, 0, zf + 2], [0, 0, 1], 5));
    const parts = [{id: 'than', name: 'Thân lư', m}];
    if (p.nap) {
      const zb = hf + H, tl = max(2.4, w * .75), hl = p.napH, gap = .45, A = [], B = [], k = 14, si = s1 - tl / R;
      A.push([s1, .8, 0], [s1, 0, .8], [s1, 0, 2.4]); B.push([si, 0, 2.2]);
      for (let i = 1; i <= k; i++) { const f = i / k * PI / 2 * .97; A.push([s1 * cos(f), 0, 2.4 + (hl - 2.4) * sin(f)]); B.push([si * cos(f), 0, 2.2 + (hl - 2.2 - tl) * sin(f)]); }
      let l = loft(plan, A).subtract(loft(plan, B)), cut = [];
      l = l.subtract(block(plan, s1, w + gap + 1.8, -1, 3));
      const rows = p.hang, sz = p.hoaS;
      for (let r = 0; r < rows; r++) {
        const f = lerp(.24, 1.02, rows > 1 ? r / (rows - 1) : .4), rr = s1 * R * cos(f), z = 2.4 + (hl - 2.4) * sin(f), cnt = floor(TAU * rr / (sz * (p.hoa === 'khe' ? 1.05 : 1.45)));
        if (cnt < 4 || (rr < 13 && p.num)) continue;
        const nr = (hl - 2.4) * cos(f), nz = s1 * R * sin(f), nl = hypot(nr, nz), shape = motif(p.hoa, sz).extrude(16).translate(0, 0, -9);
        for (let i = 0; i < cnt; i++) {
          const g = plan.walk((i + (r % 2) / 2) / cnt * plan.len), k2 = s1 * cos(f), N = [g.nx * nr / nl, g.ny * nr / nl, nz / nl], X = [-g.ny, g.nx, 0], U = [-g.nx * nz / nl, -g.ny * nz / nl, nr / nl];
          cut.push(frame(shape, [g.x * k2, g.y * k2, z], X, U, N));
        }
      }
      l = cutAll(l, cut);
      l = l.add(tube(plan, s1, w + gap, w + gap + 1.8, -3.5, 1.2)).add(tube(plan, s1, .9, w + gap + 1.8, 0, 2.2));
      if (p.num) { const o = [[.5, 0, hl - 3], [.5, 0, hl + 1.5]]; for (let i = 0; i <= 12; i++) { const a = lerp(-.9, 1.5, i / 12); o.push([cos(a), 0, hl + 8 + 8.5 * sin(a)]); } l = l.add(loft(makePlan('tron', {a: 8, n: 48}), o)); }
      parts.push({id: 'nap', name: 'Nắp', m: noCrumbs(l).translate(0, 0, zb), open: [0, 0, hl * .9 + 26]});
    }
    const sz = z => sf(clamp((z - hf) / H, 0, 1));
    return {parts, anchors: [nu(0, 0, zf + 2, p.de - 4)], smokeTop: p.nap ? hf + H + p.napH * .8 : 0, walls: [w, p.nap ? max(2.4, w * .75) : w],
      faces: [wrap('than', 'Quanh thân', plan, sz, hf + H * .52, H * .55), ...(hf < 6 ? [bottom(p.D * s0 * .5, p.D * s0 * .35)] : [])]};
  };
  T.coc = (p, q) => {
    const R = p.D / 2, plan = makePlan(p.plan, {a: R, r: p.r, k: 24, n: q.n}), H = p.H, w = p.wall, sf = t => 1 - p.thu / 100 * (1 - t), fb = min(p.bo, plan.rmin * .8, H * .5);
    const m = cup({plan, h: H, wall: w, floor: w + 1, fb, ft: 1.5, rb: max(4, fb - w), sf, m: 4});
    const parts = [{id: 'hu', name: 'Hũ', m}], anchors = [], faces = [], h = p.napH, zl = H + .1;
    if (p.nap) {
      const lom = min(p.lom, h - 2.4) > .3 ? min(p.lom, h - 2.4) : 0, mg = min(9, R * .3);
      let l = lom ? cup({plan, h, wall: mg, floor: h - lom, fb: 1.2, ft: 1.6, fi: 1, rb: lom * .9}) : solid({plan, h, fb: 1.2, ft: 1.6});
      l = l.add(tube(plan, 1, w + .5, w + 3, -3.5, 1));
      const zf = h - lom;
      if (p.lo) {
        l = l.add(mound(11, zf - 1, zf + 5)); l = l.add(rod(16, [0, 0, -2.5], [0, 0, 1], 4));
        const hp = [0, R * 0, max(-1, zf - 5)]; l = l.subtract(rod(p.lod, hp, [0, 0, 1], 40)); anchors.push({k: 'cay', p: [0, 0, zl + hp[2]], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: 58});
      }
      parts.push({id: 'nap', name: 'Nắp kiêm đế cắm', m: l.translate(0, 0, zl), open: [0, 0, 46]});
      const y = p.lo ? -(R - (lom ? mg : 3) + 11) / 2 : 0, hh = p.lo ? R - (lom ? mg : 3) - 14 : R;
      faces.push(flat('nap', 'Mặt nắp', [0, y, zl + zf], [1, 0, 0], [0, 1, 0], [0, 0, 1], p.D * (p.lo ? .56 : .66), max(5, hh)));
    } else anchors.push(nu(0, 0, w + 1));
    faces.unshift(wrap('than', 'Quanh thân', plan, z => sf(clamp(z / H, 0, 1)), (fb * .95 + H) / 2, H - fb * .95 - 8));
    faces.push(bottom((R - fb) * 1.35, (R - fb) * .9));
    return {parts, anchors, walls: [w, p.nap ? h - p.lom : w], faces};
  };
  T.hop = (p, q) => {
    const a = p.L / 2, b = p.W / 2, plan = makePlan('chunhat', {a, b, r: p.r, n: q.n}), H = p.H, w = p.wall, t = p.napH;
    let m = cup({plan, h: H, wall: w, floor: w, fb: 1.5, ft: .8, rb: 2});
    const yk = b - w + .6, ks = [-.62, 0, .62].map(k => k * a);
    const rib = CrossSection.ofPolygons([[[-yk, 0], [yk, 0], [yk, 9], [4, 9], [0, 5.5], [-4, 9], [-yk, 9]]]).extrude(3).rotate([90, 0, 90]);
    m = union([m, ...ks.map(x => rib.translate(x - 1.5, 0, w - .5))]);
    m = cutAll(m, [-1, 1].map(s => rod(7, [s * (a - w - 6), 0, H * .55], [s, 0, 0], 30)));
    let l = solid({plan, h: t, fb: .6, ft: 1.4}).add(tube(plan, 1, w + .5, w + 2.4, -3.5, 1));
    const s = p.hoaS, sh = motif(p.hoa, s), sx = s * (p.hoa === 'khe' ? .95 : 1.4), X = a - w - 7, Y = b - w - 4.5, hl = s * (p.hoa === 'khe' ? .89 : p.hoa === 'giot' ? .68 : .56), nx = floor(X / sx), ny = max(0, floor((Y - hl) / (hl * 2 + 1.6))), sy = ny ? (Y - hl) / ny : 1, cut = [], one_ = (p.hoa === 'khe' && !ny ? sh.scale([1, min(2.2, Y / hl)]) : sh).extrude(30).translate(0, 0, -10);
    const cl = q.clear && q.clear.place === 'nap' ? q.clear : null;
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
      const x = (i + (abs(j) % 2) / 2) * sx, y = j * sy; if (abs(x) > X - s / 2) continue;
      if (cl && abs(x - cl.x) < cl.w / 2 + s * .8 && abs(y - cl.y) < cl.h / 2 + s * .8) continue;
      cut.push(one_.translate(x, y, 0));
    }
    l = cutAll(l, cut);
    return {parts: [{id: 'hop', name: 'Thân hộp', m}, {id: 'nap', name: 'Nắp trổ', m: noCrumbs(l).translate(0, 0, H + .1), open: [0, 0, 60]}],
      anchors: [{k: 'cay', p: [-min(a - w - 8, 105), 0, w + 6.6], dir: [1, 0, 0], d: 2.6, len: min(2 * (a - w - 8), 210)}], smokeTop: H + t, smokeWide: a * .5, walls: [w, t],
      faces: [flat('nap', 'Mặt nắp', [0, 0, H + .1 + t], [1, 0, 0], [0, 1, 0], [0, 0, 1], X * 1.7, Y * 1.6), wrap('than', 'Mặt trước', plan, one, H / 2, H - 8, (p.L - 2 * p.r) / plan.len), bottom(p.L * .6, p.W * .6)]};
  };
  const along = (cs, len, y0) => cs.extrude(len).rotate([90, 0, 0]).translate(0, y0 + len, 0);
  T.nha = (p, q) => {
    const W = p.W, D = p.S, H = p.H, R = p.mai, w = p.wall, bh = p.be, ov = p.hien, mg = 9, front = 16;
    const pent = (k, z0) => CrossSection.ofPolygons([[[-W / 2 + k, z0], [W / 2 - k, z0], [W / 2 - k, H - k * .3], [0, H + R - k * 1.25], [-W / 2 + k, H - k * .3]]]);
    let m = along(pent(0, 0).offset(-3, 'Round', 2, 40).offset(3, 'Round', 2, 40), D, -D / 2);
    m = m.trimByPlane([0, 0, 1], 3).translate(0, 0, -3).subtract(along(pent(w, -5).translate(0, -3), D - 2 * w, -D / 2 + w));
    const Hh = H - 3, sl = atan2(R, W / 2), tr = max(3.4, w), nx = sin(sl), nz = cos(sl), ex = ov + 1;
    const roof = CrossSection.ofPolygons([[[-W / 2 - ex * cos(sl), Hh - ex * sin(sl)], [0, Hh + R], [W / 2 + ex * cos(sl), Hh - ex * sin(sl)], [W / 2 + ex * cos(sl) + nx * tr, Hh - ex * sin(sl) + nz * tr], [0, Hh + R + tr / nz], [-W / 2 - ex * cos(sl) - nx * tr, Hh - ex * sin(sl) + nz * tr]]]).offset(-1.2, 'Round', 2, 32).offset(1.2, 'Round', 2, 32);
    m = m.add(along(roof, D + 2 * ov, -D / 2 - ov));
    const cut = [];
    if (p.khoi) { const cx = W * .22, cz = Hh + R - cx * R / (W / 2); m = m.add(rod(15, [cx, D * .12, cz - 7], [0, 0, 1], 28)); cut.push(rod(8.5, [cx, D * .12, cz - 14], [0, 0, 1], 60)); }
    const dw = min(p.cua, W - 2 * w - 10), dh = min(p.cua * 1.75, H - 8);
    cut.push(along(arch(dw, dh).translate(0, -1), w * 3, -D / 2 - w));
    cut.push(rod(clamp(W * .15, 7, 14), [0, 0, Hh + R * .3], [0, 1, 0], D), rod(clamp(W * .1, 6, 12), [0, 0, Hh + R * .3], [0, -1, 0], D));
    const ws = D - 2 * w - 6, n = p.so;
    for (let i = 0; i < n; i++) { const y = ((i + .5) / n - .5) * ws, ww = min(11, ws / n * .6); cut.push(arch(ww, ww * 1.8).extrude(W + 20).rotate([90, 0, 90]).translate(-W / 2 - 10, y, H * .34)); }
    m = cutAll(m, cut);
    const pl = makePlan('chunhat', {a: W / 2 + mg, b: D / 2 + mg + front / 2, r: 10, n: q.n});
    const c = [0, -front / 2], sd = p.de;
    let base = solid({plan: pl, h: bh, fb: 1, ft: 2, c});
    const lip = makePlan('chunhat', {a: W / 2 - w - .5, b: D / 2 - w - .5, r: 3, n: 120});
    base = base.add(tube(lip, 1, 0, 2, bh - 1, bh + 3).subtract(Manifold.cube([dw + 2, 30, 20], true).translate(0, -D / 2, bh + 10)));
    base = base.subtract(rod(sd + 10, [0, 0, bh - 1.4], [0, 0, 1], 20)).subtract(rod(sd, [0, 0, bh - 3], [0, 0, 1], 20));
    const sx = W / 4 + ex * cos(sl) / 2 + nx * tr, sm = Hh + R / 2 - ex * sin(sl) / 2 + nz * tr;
    return {parts: [{id: 'nen', name: 'Nền nhà', m: base}, {id: 'nha', name: 'Ngôi nhà', m: m.translate(0, 0, bh + .1), open: [0, 0, H + R * .4]}], anchors: [nu(0, 0, bh - 3, sd - 3)],
      smokeAt: p.khoi ? [W * .22, D * .12, bh + Hh + R - W * .22 * R / (W / 2) + 21] : [0, 0, bh + H + R], walls: [w, bh - 3],
      faces: [wrap('than', 'Cạnh nền trước', pl, one, bh / 2, bh - 3, (W * 1.0) / pl.len, c), flat('mai', 'Mái bên phải', [sx, 0, bh + .1 + sm], [0, 1, 0], [-cos(sl), 0, sin(sl)], [nx, 0, nz], (D + 2 * ov) * .86, hypot(R, W / 2) * .72),
        flat('san', 'Sân trước', [0, -D / 2 - mg / 2 - front / 2 + .5, bh], [1, 0, 0], [0, 1, 0], [0, 0, 1], W * .95, mg + front - 6), bottom(W * .8, D * .5)]};
  };
  T.thap = (p, q) => {
    const R = p.D / 2, plan = makePlan(p.plan, {a: R, r: clamp(p.r, 2, R * .5), n: q.n}), n = p.tang, h = p.ct, w = p.wall, ov = p.hien, bh = p.be, A = [], B = [], s = i => 1 - p.thu / 100 * i / max(1, n - 1);
    const sides = {vuong: 4, lucgiac: 6, batgiac: 8}[p.plan] || 6;
    B.push([s(0), w, -1]);
    for (let i = 0; i < n; i++) {
      const z = i * h, si = s(i), sn = i < n - 1 ? s(i + 1) : si * .5, zt = z + h, e = min(ov, h * .3);
      A.push([si, 0, z], [si, 0, zt - e - 4], [si, -e, zt - 3.4], [si, -e, zt - 2], [lerp(si, sn, .5), 0, zt - .4]);
      const top = i === n - 1; B.push([si, w, zt - (top ? 2 + w : 4)]); if (!top) B.push([sn, w, zt - (4 - min(3, (si - sn) * R * .5)) + .1]);
    }
    const zt = n * h, sl = s(n - 1), last = sl * .5;
    A.push([last, 0, zt + 1]); for (let i = 1; i <= 10; i++) { const f = i / 10 * (p.ho ? .5 : 1); A.push([last * Math.pow(1 - f, .8) + .02, 0, zt + 1 + R * sl * .8 * f]); }
    let m = loft(plan, A).subtract(loft(plan, B)); const cut = [];
    for (let i = 0; i < n; i++) {
      const si = s(i), face = p.plan === 'tron' ? TAU * R * si / sides : 2 * R * si * Math.tan(PI / sides), aw = min(p.cua / 100 * face, h * .62), ah = min(h - 11, aw * 1.7); if (aw < 3) continue;
      const g = arch(aw, max(ah, aw * .8)).extrude(w * 3 + 6);
      for (let k = 0; k < sides; k++) { const t = -PI / 2 + k * TAU / sides, N = [cos(t), sin(t), 0], r = R * si - w * 2 - 3; cut.push(frame(g, [N[0] * r, N[1] * r, i * h + (i ? 2.4 : 3)], [-N[1], N[0], 0], [0, 0, 1], N)); }
    }
    if (p.ho) cut.push(rod(min(8, R * sl * .32), [0, 0, zt - 12], [0, 0, 1], 200));
    m = cutAll(m, cut);
    const bp = makePlan(p.plan, {a: R + 13, r: clamp(p.r + 6, 4, R * .6), n: q.n});
    let base = basePlate(bp, bh, p.de, p.de + 9);
    base = base.add(tube(plan, 1, w + .5, w + 2.5, bh - 1, bh + 3));
    return {parts: [{id: 'nen', name: 'Đế tháp', m: base}, {id: 'thap', name: 'Thân tháp', m: m.translate(0, 0, bh + .1), open: [0, 0, zt * .62]}], anchors: [nu(0, 0, bh - 4, p.de - 3)], smokeTop: bh + zt * .9, walls: [w, bh - 4],
      faces: [wrap('than', 'Quanh đế', bp, one, bh / 2 - .3, bh - 4), rim('Mặt trên đế', bp, 6.8, bh, 8), bottom(p.D * .8, p.D * .5)]};
  };
  /* ---------- Các mẫu hình tượng ---------- */
  function bo(rows, kin = false) {         // khâu các vòng điểm thành khối kín
    const K = rows[0].length, n = rows.length, V = new Float32Array((n * K + (kin ? 0 : 2)) * 3), I = [];
    rows.forEach((r, i) => r.forEach((p, j) => V.set(p, (i * K + j) * 3)));
    for (let i = 0; i < (kin ? n : n - 1); i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K, c = ((i + 1) % n) * K + (j + 1) % K, d = ((i + 1) % n) * K + j; I.push(a, b, c, a, c, d); }
    if (!kin) { const tam = r => [0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / K), o = n * K; V.set(tam(rows[0]), o * 3); V.set(tam(rows[n - 1]), o * 3 + 3); for (let j = 0; j < K; j++) { const q = (j + 1) % K; I.push(o, q, j, o + 1, (n - 1) * K + j, (n - 1) * K + q); } }
    const tao = () => Manifold.ofMesh(new Mesh({numProp: 3, vertProperties: V, triVerts: new Uint32Array(I)}));
    let m = tao(); if (m.volume() < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } m = tao(); }
    return m;
  }
  const NGANG = {gao: 'gao', la: 'la', chunhat: 'chunhat'};
  T.trang = (p, q) => {
    const R = p.D / 2, a = p.L / 2, b = p.W / 2, H = p.be, plan = makePlan(NGANG[p.plan], {a, b, r: p.r, n: q.n}), t = min(p.day, b * .8), lun = min(H - 4, R * .16), zc = H + R - lun, y = b * .34, N = q.n > 100 ? 96 : 48, K = 28;
    let m = solid({plan, h: H, fb: 1.2, ft: 2.4}), moon, xl = 0;
    const vong = (c, e, w, d) => Array.from({length: K}, (_, j) => { const g = j / K * TAU, u = Math.sign(cos(g)) * Math.pow(abs(cos(g)), .72) * w, v = Math.sign(sin(g)) * Math.pow(abs(sin(g)), .72) * d; return [c[0] + e[0] * u, y + v, c[1] + e[1] * u]; });
    if (p.kieu === 'khuyet') {
      const k = p.khuyet / 100, off = (1 - (1 - k) * (1 - k)) / (1.24 + 2 * (1 - k)), r = off + 1 - k, th = acos(clamp(-(1 + off * off - r * r) / (2 * off), -1, 1)) * .995, f0 = p.huong * D2R;
      moon = bo(Array.from({length: N + 1}, (_, i) => { const g = th * -cos(PI * i / N), f = f0 + PI + g, e = [cos(f), sin(f)], vo = -off * cos(g), ro = vo + Math.sqrt(max(0, vo * vo - off * off + r * r)), w = max(.7, (1 - ro) * R / 2), c = (1 + ro) * R / 2; return vong([e[0] * c, zc + e[1] * c], e, w, min(t / 2, max(1.1, w * .9))); }));
      xl = clamp(R * off * cos(f0) * 1.1, -a + 16, a - 16);
    } else if (p.kieu === 'vong') {
      const r = 1 - p.khuyet / 100 * .55, off = (1 - r) * .55;
      moon = bo(Array.from({length: N * 2}, (_, i) => { const g = i / N / 2 * TAU, e = [cos(g), sin(g)], vo = off * sin(g), ro = vo + Math.sqrt(max(0, vo * vo - off * off + r * r)); return vong([e[0] * (1 + ro) * R / 2, zc + e[1] * (1 + ro) * R / 2], e, (1 - ro) * R / 2, t / 2); }), true);
    } else moon = solid({plan: makePlan('tron', {a: R, n: q.n}), h: t, fb: t * .3, ft: t * .3}).rotate([90, 0, 0]).translate(0, y + t / 2, zc);
    const yt = p.kieu === 'vong' ? y : y - t / 2, bl = max(5, (yt - 2 + b - 5) / 2), yl = p.kieu === 'vong' ? -b * .2 : yt - 2 - bl, long = makePlan('gao', {a: min(a - 12, R * .95), b: p.kieu === 'vong' ? max(6, b * .5) : bl, n: q.n});
    m = m.subtract(loft(long, [[1, 2.4, H - p.lom], [1, .7, H - p.lom + .8], [1, 0, H - p.lom + 2.4], [1, 0, H + 3]], [0, yl])).add(moon.trimByPlane([0, 0, 1], 1.5));
    const zf = H - p.lom, xs = clamp(xl, -long.a + 8, long.a - 8);
    m = m.add(mound(min(9, long.b - .5), zf - 1, zf + 3.5, [xs, yl])).subtract(rod(p.lod, [xs, yl, max(1.8, zf + 3.5 - p.los)], [0, 0, 1], 60));
    return {parts: [{id: 'trang', name: 'Trăng', m}], anchors: [{k: 'cay', p: [xs, yl, max(1.8, zf + 3.5 - p.los)], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(R * 1.15, 50, 100)}], walls: [zf, t],
      faces: [wrap('than', 'Cạnh trước đế', plan, one, H / 2 - .4, H - 5), ...(p.kieu === 'tron' ? [flat('trang', 'Mặt trăng', [0, y - t / 2, zc + R * .08], [1, 0, 0], [0, 0, 1], [0, -1, 0], R * 1.45, R * .9)] : []), bottom(a * 1.3, b * 1.1)]};
  };
  const ngau = s => { let x = (s * 7919 + 13) % 2147483647; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  T.nui = (p, q) => {
    const a = p.L / 2, b = p.W / 2, H = p.be, plan = makePlan(p.plan === 'soi' ? 'tron' : NGANG[p.plan], {a, b, r: p.r, n: q.n}), lom = min(3, H - 5), zf = H - lom, vien = 4.5, N = q.n > 100 ? 150 : 70, n = p.lop, rd = ngau(p.dang), out = [];
    let m = cup({plan, h: H, wall: vien, floor: zf, fb: 1.4, ft: 1.6, fi: 1.2, rb: 2});
    const y0 = b * .56, y1 = -b * .42, ys = Array.from({length: n}, (_, i) => lerp(y0, y1, n > 1 ? i / (n - 1) : 0)), ben = rd() > .5 ? 1 : -1; let mat = null;
    ys.forEach((y, i) => {
      const cao = p.H * lerp(1, .36, n > 1 ? i / (n - 1) : 0), s = (i % 2 ? -1 : 1) * ben, lx = a * Math.sqrt(max(.1, 1 - (y / b) * (y / b) * (p.plan === 'chunhat' ? 0 : .8)));
      const dinh = [[s * -.16 + (rd() - .5) * .2, 1, .3 + rd() * .1], [s * .38 + (rd() - .5) * .22, .5 + rd() * .2, .24 + rd() * .1], [s * -.66 + (rd() - .5) * .12, .3 + rd() * .22, .2 + rd() * .1]];
      const f = x => { const u = x / lx; let h = 0; dinh.forEach(([c, k, w]) => { h += Math.pow(k * Math.exp(-Math.pow(abs(u - c) / w, 1.28)), 5); }); return cao * Math.pow(h, .2) * (1 + .035 * sin(u * 19 + i * 2) + .02 * sin(u * 41 + i)); };
      const t = p.day, rows = Array.from({length: N + 1}, (_, k) => { const x = lerp(-lx, lx, k / N), h = max(1.2, f(x)), r2 = min(t * .3, h * .45), o = [[x, y - t / 2, zf - 1.5], [x, y - t / 2 + (t / 2 - r2) * .4, zf + (h - r2) * .5]]; for (let j = 0; j <= 8; j++) { const g = PI - j / 8 * PI; o.push([x, y + r2 * cos(g), zf + h - r2 + r2 * sin(g)]); } o.push([x, y + t / 2 - (t / 2 - r2) * .4, zf + (h - r2) * .5], [x, y + t / 2, zf - 1.5]); return o; });
      let g = bo(rows);
      if (!i && p.nhat) { const Ds = p.H * .46, xs = lx * dinh[1][0] * .92, zs = zf + f(xs) + Ds * .16; g = g.add(solid({plan: makePlan('tron', {a: Ds / 2, n: q.n}), h: t * .62, fb: 1.6, ft: 1.6}).rotate([90, 0, 0]).translate(xs, y + t * .31, zs)); }
      out.push(g); if (i === n - 1) mat = {y: y - t / 2, f};
    });
    const ria = block(plan, 1, vien - 1.5, zf - 1.5, zf + p.H * 3); m = m.add(union(out).intersect(ria));
    const yk = n > 1 ? (ys[n - 1] + ys[n - 2]) / 2 : -b * .1, ho = n > 1 ? abs(ys[0] - ys[1]) - p.day : b, xk = -ben * (n % 2 ? 1 : -1) * a * .2, anchors = [];
    if (p.cam === 'nu') { const d = min(p.de, ho - .8); if (d > 7) m = m.subtract(rod(d, [xk, yk, zf - 1.6], [0, 0, 1], 200)); anchors.push(nu(xk, yk, d > 7 ? zf - 1.6 : zf, max(6, min(d, 14) - 1.5))); }
    else [-1, 0, 1].slice(p.lo === 1 ? 1 : 0, p.lo === 1 ? 2 : 3).forEach(k => { if (p.lo === 2 && !k) return; const x = xk + k * 16, z = max(1.8, zf - p.los + 2); m = m.add(mound(min(6.5, ho / 2 + 1), zf - 1, zf + 3, [x, yk])).subtract(rod(p.lod, [x, yk, z], [0, 0, 1], 300)); anchors.push({k: 'cay', p: [x, yk, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(p.H * .95, 55, 100)}); });
    return {parts: [{id: 'nui', name: 'Núi', m}], anchors, walls: [zf - 1.6, p.day * .6], faces: [wrap('than', 'Cạnh trước đế', plan, one, H / 2 - .4, H - 5), bottom(a * 1.3, b * 1.1)]};
  };
  T.daisen = (p, q) => {
    const R = p.D / 2, H = p.be, plan = makePlan('tron', {a: R * .74, n: q.n}), lom = min(3.5, H - 5), zf = H - lom, no = p.no / 100, NU = q.n > 100 ? 18 : 9, NV = q.n > 100 ? 9 : 5, rp = R * .24, out = [], c = p.canh;
    const m0 = cup({plan, h: H, wall: 4.5, floor: zf, fb: 1.4, ft: 1.8, fi: 1.2, rb: 2.5});
    const canh = (L, r0, z0, a0, a1, W, t) => {  // một cánh: sống lá cong dần lên, lòng cánh khum, đầu nhọn
      const s = []; let r = r0, z = z0; for (let i = 0; i <= NU; i++) { const u = i / NU, g = lerp(a0, a1, Math.pow(u, 1.2)) * D2R; s.push([r, z, g]); r += cos(g) * L / NU; z += sin(g) * L / NU; }
      return bo(s.map(([r, z, g], i) => { const u = i / NU, w = max(.7, W * Math.pow(sin(PI * Math.pow(lerp(.1, .985, u), .82)), .78)), h = t / 2 * lerp(1.15, .62, u), o = []; const diem = (v, d) => { const k = w * .42 * v * v * (.35 + .65 * u), e = d * Math.pow(max(0, 1 - v * v * .82), .5); return [r - sin(g) * (k + e), w * v, z + cos(g) * (k + e)]; };
        for (let j = 0; j <= NV * 2; j++) o.push(diem(j / NV - 1, -h)); for (let j = NV * 2; j >= 0; j--) o.push(diem(j / NV - 1, h)); return o; }));
    };
    const lop = [[.98, 8, 46, 0], [.8, 34, 78, .5], [.6, 58, 96, 0]].slice(3 - p.lop === 0 ? 0 : 0, p.lop);
    lop.forEach(([k, g0, g1, le], i) => { const L = R * k * .86, mo = lerp(32, 0, no), cv = canh(L, rp * .55, zf + 1.5 + i * 2.4, g0 + mo, min(104, g1 + mo * .8), R * k * .36 * Math.pow(8 / c, .75), p.day); for (let j = 0; j < c; j++) out.push(cv.rotate([0, 0, -90 + (j + le) / c * 360])); });
    const zp = zf + R * lerp(.42, .34, no), guong = loft(makePlan('tron', {a: rp, n: 72}), [[.62, 0, zf - 1], [.66, 0, zf + (zp - zf) * .3], [.86, 0, zf + (zp - zf) * .72], [.97, 0, zp - 2.2], [1, 0, zp - 1], [.97, 0, zp - .3], [.9, 0, zp]]);
    let m = union([m0, guong, ...out]); const cut = [], anchors = [], z = max(zf + 2, zp - p.los);
    const lo = p.lo === 1 ? [[0, 0]] : [[0, 0], ...Array.from({length: p.lo - 1}, (_, i) => { const g = -PI / 2 + i / (p.lo - 1) * TAU; return [cos(g) * rp * .58, sin(g) * rp * .58]; })];
    lo.forEach(([x, y]) => { cut.push(rod(p.lod, [x, y, z], [0, 0, 1], 60)); if (anchors.length < 3 || p.lo < 4) anchors.push({k: 'cay', p: [x, y, z], dir: [x / rp * .1, y / rp * .1, 1], d: max(1.2, p.lod - .6), len: 58}); });
    if (p.hat && p.lo === 1) for (let i = 0; i < 7; i++) { const g = i / 7 * TAU; cut.push(Manifold.sphere(rp * .15, 18).translate([cos(g) * rp * .62, sin(g) * rp * .62, zp + rp * .03])); }
    m = noCrumbs(cutAll(m, cut));
    return {parts: [{id: 'sen', name: 'Đài sen', m}], anchors, walls: [zf, p.day * .8], faces: [wrap('than', 'Quanh đế', plan, one, H / 2 - .3, H - 5), bottom(R * .95, R * .6)]};
  };
  T.holo = (p, q) => {
    const R = p.D / 2, w = p.wall, c1 = R * .84, R2 = R * p.dau / 100, c2 = c1 + R * lerp(1.18, 1.5, (p.co - 20) / 60) + (R2 - R * .6) * .6, zt = c2 + R2, plan = makePlan('tron', {a: R, n: q.n}), M2 = q.n > 100 ? 72 : 40;
    const cau = (r, d) => Math.sqrt(max(0, r * r - d * d)), ro = z => Math.pow(Math.pow(cau(R, z - c1), 3.4) + Math.pow(cau(R2, z - c2), 3.4), 1 / 3.4), doc = z => clamp((ro(z + .2) - ro(z - .2)) / .4, -3, 3);
    const zs = i => { const u = i / M2; return zt * .998 * (u < .5 ? u : 1 - (1 - u) * (1 - u) * 2) ; }, ngoai = [], trong = [];
    ngoai.push([ro(0) / R - .02, 0, 0]); for (let i = 0; i <= M2; i++) { const z = max(.6, zs(i)); ngoai.push([max(.03, ro(z) / R), 0, z]); }
    const zd = w + 1, zv = zt - w; for (let i = 0; i <= M2; i++) { const z = lerp(zd, zv, i / M2), r = ro(z) - w * hypot(1, doc(z)); trong.push([max(.04, min(r, i ? 1e9 : ro(z) - w * 1.6) / R), 0, z]); }
    const zc = c1 + R * .4, ruot = loft(plan, trong), vo = loft(plan, ngoai).subtract(ruot);
    let than = vo.trimByPlane([0, 0, -1], -zc), nap = vo.trimByPlane([0, 0, 1], zc + .1);
    than = than.add(rod(p.de + 8, [0, 0, zd - 1], [0, 0, 1], 4)).subtract(rod(p.de, [0, 0, zd + 1], [0, 0, 1], 5));
    const s1 = (ro(zc) - w * hypot(1, doc(zc))) / R; nap = nap.add(tube(plan, s1, .5, 2.4, zc - 3.5, zc + 1.5)).add(tube(plan, s1, -w * .5, 2.4, zc + .1, zc + 2.4).intersect(loft(plan, ngoai)));
    const cut = [], hang = (z, sz, k) => { const r = ro(z), d = doc(z), l = hypot(1, d), cnt = max(4, floor(TAU * r / (sz * 1.5))), g0 = motif(p.hoa, sz).extrude(w * 3 + 6).translate(0, 0, -w * 2 - 2); for (let i = 0; i < cnt; i++) { const g = -PI / 2 + (i + k) / cnt * TAU, x = cos(g), y = sin(g); cut.push(frame(g0, [x * r, y * r, z], [-y, x, 0], [x * d / l, y * d / l, 1 / l], [x / l, y / l, -d / l])); } };
    hang(c1 + R * .66, p.hoaS, 0); hang(c2 - R2 * .12, p.hoaS * .9, 0); if (R2 > p.hoaS * 1.9) hang(c2 + R2 * .52, p.hoaS * .66, .5);
    nap = nap.subtract(union(cut)); const cu = Array.from({length: 11}, (_, i) => { const u = i / 10, r = R * lerp(.11, .07, u) * (u > .85 ? 1.25 : 1), x = R * .2 * u * u, z = lerp(zt - w * .9, zt + R * .34, u); return Array.from({length: 20}, (_, j) => { const g = j / 20 * TAU; return [x + r * cos(g), r * sin(g), z + r * cos(g) * -.35 * u]; }); });
    nap = noCrumbs(nap.add(bo(cu)));
    return {parts: [{id: 'than', name: 'Thân hồ lô', m: than}, {id: 'nap', name: 'Nắp hồ lô', m: nap, open: [0, 0, R * 1.25]}], anchors: [nu(0, 0, zd + 1, p.de - 4)], smokeTop: zt * .98, walls: [w, w],
      faces: [wrap('than', 'Quanh bụng', plan, z => ro(clamp(z, 2, zc)) / R, c1 - R * .06, R * .74), bottom(ro(0) * 1.4, ro(0))]};
  };
  T.vuon = (p, q) => {
    const a = p.L / 2, b = p.W / 2, H = p.H, plan = makePlan(NGANG[p.plan], {a, b, r: p.r, n: q.n}), mg = p.vanh, zc = H - p.lom, A = p.song, la = p.nhip, rd = ngau(p.dang);
    let m = cup({plan, h: H, wall: mg, floor: zc - 2.2, fb: 1.4, ft: 1.6, fi: 1.4, rb: 1.2});
    const da = [[-a * .42, -b * .02 + (rd() - .5) * b * .3, min(17, (b - mg) * .52), 1], [a * .34, b * .22 * (rd() > .5 ? 1 : -1), min(12, (b - mg) * .36), .8], [a * .34 - 21, b * -.3, min(7, (b - mg) * .24), .7]].slice(0, p.da);
    const cao = (x, y) => { let d = 1e9; da.forEach(([u, v, r]) => { d = min(d, hypot(x - u, y - v) - r); }); const vg = A * cos(TAU * d / la), th = A * cos(TAU * y / la), k = clamp((d - la * p.vong) / (la * .6), 0, 1); return zc + lerp(vg, th, k * k * (3 - 2 * k)); };
    const s = q.n > 100 ? la / 7.5 : la / 4.5, nx = Math.ceil(2 * a / s), ny = Math.ceil(2 * b / s), rows = Array.from({length: nx + 1}, (_, i) => { const x = lerp(-a, a, i / nx), o = []; for (let j = 0; j <= ny; j++) { const y = lerp(-b, b, j / ny); o.push([x, y, cao(x, y)]); } o.push([x, b, zc - 3.2], [x, -b, zc - 3.2]); return o; });
    m = m.add(bo(rows).intersect(block(plan, 1, mg - .8, zc - 3.4, H)));
    const anchors = []; da.forEach(([x, y, r, k], i) => { const h = r * .95 * k; m = m.add(Manifold.sphere(1, q.n > 100 ? 72 : 40).scale([r * 1.06, r * .94, h]).translate([x, y, zc - 1 + h * .34]).trimByPlane([0, 0, 1], zc - 2.6)); if (!i) { const top = zc - 1 + h * 1.34, z = max(1.8, top - p.los); m = m.subtract(rod(p.lod, [x, y, z], [0, 0, 1], 60)); anchors.push({k: 'cay', p: [x, y, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: 62}); } });
    return {parts: [{id: 'vuon', name: 'Vườn thiền', m}], anchors, walls: [zc - 2.2, mg], faces: [wrap('than', 'Cạnh trước', plan, one, H / 2 - .3, H - 5), bottom(a * 1.3, b * 1.1)]};
  };
  /* ---------- Phỏng sinh học, vẽ theo hình học ---------- */
  const VANG = PI * (3 - Math.sqrt(5));    // góc vàng, cách cây xếp lá và hạt
  function deTron(H, a, b, plan, vien = 4.5) { const lom = min(3, H - 5); return {m: cup({plan, h: H, wall: vien, floor: H - lom, fb: 1.4, ft: 1.6, fi: 1.2, rb: 2}), zf: H - lom}; }
  T.caugai = (p, q) => {                   // vỏ cầu gai: lỗ xếp theo góc vàng, miệng loe ra ngoài
    const R = p.D / 2, H = p.H, w = p.wall, e = 2.3, plan = makePlan('tron', {a: R, n: q.n}), M2 = q.n > 100 ? 56 : 30, z0 = H * .06;
    const ro = z => R * Math.pow(max(0, 1 - Math.pow(abs(2 * (z + z0) / (H + z0) - 1), e)), 1 / e), doc = z => clamp((ro(z + .2) - ro(z - .2)) / .4, -4, 4);
    const ngoai = [], trong = [], zd = w + 1; for (let i = 0; i <= M2; i++) { const u = i / M2, z = H * .9985 * (u < .5 ? u : 1 - (1 - u) * (1 - u) * 2); ngoai.push([max(.03, ro(z) / R), 0, z]); const v = lerp(zd, H - w, u); trong.push([max(.04, (ro(v) - w * min(2.2, hypot(1, doc(v)))) / R), 0, v]); }
    const zc = H * p.cat / 100, vo = loft(plan, ngoai).subtract(loft(plan, trong)); let than = vo.trimByPlane([0, 0, -1], -zc), nap = vo.trimByPlane([0, 0, 1], zc + .1);
    than = than.add(rod(p.de + 8, [0, 0, zd - 1], [0, 0, 1], 4)).subtract(rod(p.de, [0, 0, zd + 1], [0, 0, 1], 5));
    const s1 = (ro(zc) - w * hypot(1, doc(zc))) / R; nap = nap.add(tube(plan, s1, .5, 2.4, zc - 3.5, zc + 1.5)).add(tube(plan, s1, -w * .5, 2.4, zc + .1, zc + 2.2).intersect(loft(plan, ngoai)));
    const B = [[0, zc]]; for (let i = 1; i <= 80; i++) { const z = lerp(zc, H * .9985, i / 80); B.push([B[i - 1][0] + TAU * ro(z) * hypot(1, doc(z)) * (H * .9985 - zc) / 80, z]); }
    const S = B[80][0], n = p.so, d = Math.sqrt(S / n), cut = [], dinh = R * .17;
    for (let i = 0; i < n; i++) { const A = S * (i + .5) / n; let j = 1; while (j < 80 && B[j][0] < A) j++; const z = lerp(B[j - 1][1], B[j][1], (A - B[j - 1][0]) / (B[j][0] - B[j - 1][0] || 1)), r = ro(z), k = doc(z), l = hypot(1, k), c = d * .5 * p.dam / 100 * lerp(1.06, .86, i / n);
      if (z - c / l < zc + 2.6 || r < dinh + c + 1) continue; const g = i * VANG - PI / 2, x = cos(g), y = sin(g), g0 = (p.lo === 'thoi' ? CrossSection.circle(c * 1.08, 4).scale([.8, 1.1]) : CrossSection.circle(c * (p.lo === 'lucgiac' ? 1.05 : 1), p.lo === 'lucgiac' ? 6 : 24)).scale(.62).extrude(w * 2.2 + 2, 0, 0, [1.72, 1.72]).translate(0, 0, -w * 2.2);
      cut.push(frame(g0, [x * r, y * r, z], [-y, x, 0], [x * k / l, y * k / l, 1 / l], [x / l, y / l, -k / l])); }
    nap = noCrumbs(nap.subtract(union([...cut, rod(dinh * 2, [0, 0, H - w * 2 - 6], [0, 0, 1], 40)])));
    return {parts: [{id: 'than', name: 'Thân', m: than}, {id: 'nap', name: 'Vỏ trên', m: nap, open: [0, 0, H * .62]}], anchors: [nu(0, 0, zd + 1, p.de - 4)], smokeTop: H * .96, walls: [w, w],
      faces: [wrap('than', 'Quanh thân', plan, z => ro(clamp(z, 2, zc)) / R, zc * .55, zc * .62), bottom(ro(0) * 1.4, ro(0))]};
  };
  T.senda = (p, q) => {                    // sen đá: lá mập cắt mặt, mọc theo góc vàng
    const R = p.D / 2, H = p.be, plan = makePlan(p.plan, {a: R * .8, r: R * .25, n: q.n}), {m: m0, zf} = deTron(H, 0, 0, plan), n = p.la, out = [], r0 = R * .1;
    const la = (L, W, g0, g1, zb) => { const st = [[0, .5], [.3, .86], [.6, 1], [.85, .62], [1, .06]], rows = []; let r = r0, z = zb, t = 0; st.forEach(([u, k]) => { const g = lerp(g0, g1, (u + t) / 2) * D2R; r += cos(g) * L * (u - t); z += sin(g) * L * (u - t); t = u; const f = lerp(g0, g1, u) * D2R, w = W * k, e = max(.5, w * .1), kb = max(1.1, w * .5), kt = w * .12; const d = (y, h) => [r - sin(f) * h, y, z + cos(f) * h]; rows.push([d(-w, e + w * .16), d(0, kt - w * .1), d(w, e + w * .16), d(w, -e + w * .16), d(0, -kb), d(-w, -e + w * .16)]); }); return bo(rows); };
    for (let i = 0; i < n; i++) { const u = (i + .6) / n, s = Math.sqrt(u), L = R * lerp(.3, .93, s), g0 = lerp(80, 14, Math.pow(s, 1.3)) + (1 - p.no / 100) * 24, g1 = min(100, g0 + 20); out.push(la(L, L * lerp(.3, .3, s) * p.map / 100, g0, g1, zf + R * lerp(.3, .1, s)).rotate([0, 0, i * VANG / D2R])); }
    const top = zf + R * .4, loi = loft(makePlan('tron', {a: R * .27, n: 8}), [[.9, 0, zf - 1], [1, 0, zf + R * .12], [.7, 0, zf + R * .3], [.42, 0, top]]);
    const z = max(zf + 1.5, top - p.los); let m = noCrumbs(union([m0, loi, rod(p.lod + 5, [0, 0, zf], [0, 0, 1], top - zf + R * .06), ...out]).subtract(rod(p.lod, [0, 0, z], [0, 0, 1], 200)));
    return {parts: [{id: 'senda', name: 'Sen đá', m, goc: 9}], anchors: [{k: 'cay', p: [0, 0, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(R * .95, 55, 90)}], walls: [zf, 2.2], faces: [wrap('than', 'Quanh đế', plan, one, H / 2 - .3, H - 5), bottom(R, R * .6)]};
  };
  T.oc = (p, q) => {                       // ốc anh vũ: xoắn logarit, mặt cắt đa giác
    const R = p.D / 2, H = p.be, a = p.L / 2, b = p.W / 2, plan = makePlan('gao', {a, b, n: q.n}), {m: m0, zf} = deTron(H, a, b, plan), W = p.xoan / 100, vong = 2.6, k = R / (1 + (1 + .86 / W) / (1 - 1 / W)), c = R - k, th1 = p.mieng * D2R, K = p.canh, B = p.dot, tong = round(vong * B), y = b * .16;
    const g = i => Math.pow(W, (i - tong) / B), thu = R * Math.pow(W, -(p.mieng + 90) / 360), zc = zf + thu - 2.5, dep = p.dep / 100;
    const vongDay = (i, f = 1, du = 0) => { const t = th1 + (i - tong) / B * TAU, s = g(i), e = [cos(t), sin(t)], r = k * s * f, gan = 1 + (round(i) % 2 ? -.045 : .045) * p.gan; return Array.from({length: K}, (_, j) => { const h = (j + .5) / K * TAU, u = cos(h) * r * gan, v = sin(h) * r * dep * gan; return [(c * s + u) * e[0] - e[1] * du, y + v, zc + (c * s + u) * e[1] + e[0] * du]; }); };
    const doan = max(3, floor(B / 5)), out = []; for (let i = 0; i < tong; i += doan) out.push(bo(Array.from({length: min(doan, tong - i) + 1}, (_, j) => vongDay(i + j)).concat(i + doan < tong ? [vongDay(i + doan + .35)] : [])));
    const loi = rod(k * g(0) * 2.6 + 4, [0, y - k * g(0) * dep - 1, zc], [0, 1, 0], k * g(0) * dep * 2 + 2);
    let vo = union([...out, loi]); const nm = max(2, round(B * .16)); vo = vo.subtract(bo([...Array.from({length: nm + 1}, (_, j) => vongDay(tong - nm + j, lerp(.2, .8, Math.pow(j / nm, .6)))), vongDay(tong, .86, 3)]));
    let m = m0.add(vo.trimByPlane([0, 0, 1], zf - 1.2)); const xs = -a + max(15, b * .62), ys = -b * .28, z = max(1.8, zf + 4 - p.los);
    m = noCrumbs(m.add(mound(8, zf - 1, zf + 4, [xs, ys])).subtract(rod(p.lod, [xs, ys, z], [0, 0, 1], 200)));
    return {parts: [{id: 'oc', name: 'Ốc anh vũ', m, goc: 9}], anchors: [{k: 'cay', p: [xs, ys, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(R * 1.5, 60, 110)}], walls: [zf, 3], faces: [wrap('than', 'Cạnh trước đế', plan, one, H / 2 - .4, H - 5), bottom(a * 1.3, b * 1.1)]};
  };
  T.cavoi = (p, q) => {                    // cá voi cắt mặt, nhang cắm ở lỗ phun nước
    const L = p.L, H = p.be, a = L * .62, b = L * p.beo / 100 * .245 + 15, plan = makePlan('gao', {a, b, n: q.n}), {m: m0, zf} = deTron(H, a, b, plan), bo2 = p.beo / 100, x0 = -L * .53, ct = p.duoi / 100;
    const st = [[0, .17, .07, .07], [.05, .18, .135, .125], [.17, .19, .185, .175], [.34, .195, .2, .19], [.52, .185, .165, .16], [.68, .19 + .02 * ct, .11, .115], [.81, .215 + .09 * ct, .062, .072], [.91, .25 + .2 * ct, .034, .045], [.965, .275 + .29 * ct, .024, .03]];
    const G = [18, 58, 90, 122, 162, 205, 245, 295, 335], than = bo(st.map(([x, z, w, h], i) => { const ng = i > 5 ? -.55 * ct : 0; return G.map(g => { const u = cos(g * D2R) * w * bo2, v = sin(g * D2R) * h * bo2; return [x0 + (x + v * ng) * L, u * L, zf + (z * lerp(1, bo2, .7) + v - .035) * L]; }); }));
    const e = st[8], dz = zf + (e[1] * lerp(1, bo2, .7) - .035) * L, vay = (pts, day) => CrossSection.ofPolygons([pts.map(v => [v[0] * L, v[1] * L])], 'NonZero').extrude(day).translate(0, 0, -day / 2);
    const nua = [[-.035, -.004], [.05, -.004], [.075, .05], [.165, .2], [.115, .205], [.03, .125], [-.02, .05]], doi = nua.map(v => [v[0], -v[1]]).reverse(), day = max(2.6, L * .026), ngh = -lerp(8, 34, ct);
    const duoi = union([vay(nua, day).rotate([9, 0, 0]), vay(doi, day).rotate([-9, 0, 0])]).rotate([0, ngh, 0]).translate(x0 + e[0] * L, 0, dz);
    const canh = [[-.05, -.02], [.05, -.02], [.1, .1], [.145, .2], [.09, .19], [.0, .1]], v1 = s => vay(s > 0 ? canh : canh.map(v => [v[0], -v[1]]).reverse(), day).rotate([-24 * s, 0, 0]).translate(x0 + .3 * L, s * .145 * bo2 * L, zf + .115 * L);
    let ca = union([than, duoi, v1(1), v1(-1)]).trimByPlane([0, 0, 1], zf - 1); const xl = x0 + .27 * L, dinh = zf + (.192 * lerp(1, bo2, .7) + .183 * bo2 - .035) * L, z = max(1.8, dinh - p.los);
    let m = noCrumbs(m0.add(ca).subtract(rod(p.lod, [xl, 0, z], [0, 0, 1], 200)));
    return {parts: [{id: 'cavoi', name: 'Cá voi', m, goc: 9}], anchors: [{k: 'cay', p: [xl, 0, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(L * .42, 50, 85)}], walls: [zf, day], faces: [wrap('than', 'Cạnh trước đế', plan, one, H / 2 - .4, H - 5), bottom(a * 1.3, b * 1.1)]};
  };
  /* ---------- Á Đông và châu Âu, cách điệu ---------- */
  T.cot = (p, q) => {                      // nhịp cột có rãnh, cao dần, nhang trên cột thấp nhất
    const n = p.so, R = p.D / 2, buoc = p.D * 1.42 + p.khe, a = max(p.L / 2, (n - 1) / 2 * buoc + R * 1.4 + 9), b = max(p.W / 2, R * 1.4 + 9), plan = makePlan(NGANG[p.plan], {a, b, r: p.r, n: q.n}), {m: m0, zf} = deTron(p.be, a, b, plan), out = [], F = p.ranh, K = F * (q.n > 100 ? 8 : 4), anchors = []; let lo = null;
    for (let i = 0; i < n; i++) {
      const h = p.H * (n > 1 ? lerp(1, p.nhip / 100, i / (n - 1)) : 1), x = (i - (n - 1) / 2) * buoc, de = R * .3, mu = p.dau === 'cat' ? 0 : R * .62, r1 = R * .84, z1 = de + R * .34, z2 = h - mu, pr = [[1.02, de - .6, 0], [1.16, de + R * .05, 0], [1.2, de + R * .13, 0], [1.14, de + R * .22, 0], [1, z1, 0]];
      const M = q.n > 100 ? 14 : 7; for (let j = 0; j <= M; j++) { const u = j / M, z = lerp(z1 + .8, z2 + (mu ? -.8 : 3), u), ho = Math.min(1, Math.min(j, mu ? M - j : M) / 1.6); pr.push([lerp(1, .84, Math.pow(u, 1.5)), z, ho]); }
      if (p.dau === 'doric') pr.push([.86, z2, 0], [.88, z2 + R * .08, 0], [1.04, z2 + R * .2, 0], [1.17, z2 + R * .34, 0], [1.17, z2 + R * .42, 0]);
      if (p.dau === 'tron') pr.push([.86, z2, 0], [.98, z2 + R * .06, 0], [1.1, z2 + R * .2, 0], [1.14, z2 + R * .34, 0], [1.08, z2 + R * .5, 0], [.98, h, 0]);
      let c = bo(pr.map(([k, z, d]) => Array.from({length: K}, (_, j) => { const g = j / K * TAU, r = R * k * (1 - d * p.sau / 100 * Math.pow(abs(sin(F * g / 2)), .8)); return [r * cos(g), r * sin(g), z]; })));
      if (p.dau === 'cat') c = c.trimByPlane([-sin(.5), 0, -cos(.5)], -cos(.5) * h);
      c = c.add(solid({plan: makePlan('vuong', {a: R * 1.26, r: 1.5, n: 96}), h: de + 1, z: -1, fb: .4, ft: .8}));
      if (p.dau === 'doric') c = c.add(solid({plan: makePlan('vuong', {a: R * 1.24, r: 1.5, n: 96}), h: R * .24, z: h - R * .24, fb: .5, ft: .8}));
      out.push(c.translate(x, 0, zf)); if (i === n - 1) lo = [x, 0, zf + h];
    }
    const z = max(1.8, lo[2] - p.los), m = noCrumbs(union([m0, ...out]).subtract(rod(p.lod, [lo[0], 0, z], [0, 0, 1], 200)));
    anchors.push({k: 'cay', p: [lo[0], 0, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(p.H * .8, 55, 95)});
    return {parts: [{id: 'cot', name: 'Hàng cột', m}], anchors, walls: [zf], faces: [wrap('than', 'Cạnh trước đế', plan, one, p.be / 2 - .4, p.be - 5), bottom(a * 1.3, b * 1.1)]};
  };
  T.maingoi = (p, q) => {                  // mái cong lợp ngói ống, thân tối giản, khói lên từ nóc
    const w = p.wall, a = p.L / 2, b = p.W / 2, ov = p.hien, A = a + ov, B = b + ov, fin = q.n > 100, hR = p.mai, c = p.cong / 100, up = p.vut, t = 3.6, hoi = p.kieu === 'hoi' && A - B * .9 > 6, Ar = hoi ? A - B * .9 : A;
    const muot = (x, y) => { const s = min(1.03, abs(x) / A), ty = min(1, abs(y) / B), sx = hoi ? max(0, (abs(x) - Ar) / (A - Ar)) : 0, k = 1 - min(1, max(ty, sx)); return hR * ((1 - c) * k + c * Math.pow(k, 2.4)) + up * (hoi ? Math.pow(s * ty, 3) : Math.pow(s, 4) * (.5 + .5 * ty)); };
    const np = max(6, round(2 * A / p.nhip)), P = 2 * A / np, n2 = max(4, round(2 * B / P)), P2 = 2 * B / n2, mx = fin ? 8 : 4, ny = n2 * (fin ? 6 : 2), nx = np * mx, g = p.gan;
    const tren = (x, y) => { const ty = min(1, abs(y) / B), sx = hoi ? max(0, (abs(x) - Ar) / (A - Ar)) : 0, song = hoi && sx > 0 ? 2.8 * Math.exp(-Math.pow((ty - sx) * B / 2.3, 2)) : 0; return muot(x, y) + max(song, g * abs(cos(PI * (sx > ty ? y / P2 : x / P)))); };
    const luoi = (nx, ny, f, day) => bo(Array.from({length: nx + 3}, (_, k) => { const x = -A + (k - 1) * 2 * A / nx, o = []; for (let j = 0; j <= ny; j++) { const y = lerp(-B, B, j / ny); o.push([x, y, f(x, y)]); } return o.concat(day(x)); })).trimByPlane([1, 0, 0], -A).trimByPlane([-1, 0, 0], -A);
    const nd = fin ? 32 : 16, mai0 = luoi(nx, ny, tren, x => Array.from({length: nd + 1}, (_, j) => { const y = lerp(B, -B, j / nd); return [x, y, muot(x, y) - t]; })), duoi = luoi(40, 32, (x, y) => muot(x, y) - t / 2, x => [[x, B, -60], [x, -B, -60]]);
    const tp = makePlan('chunhat', {a, b, r: min(p.r, b - 4), n: q.n}), cao = hR + up + 8;
    const L = hoi ? Ar + 2 : A + 2.5, bar = bo(Array.from({length: 33}, (_, i) => { const x = lerp(-L, L, i / 32), z = muot(min(abs(x), A), 0), v = up * .55 * Math.pow(abs(x) / L, 5); return [[-4.5, -2.5], [4.5, -2.5], [4.5, 4 + v], [3, 6 + v], [-3, 6 + v], [-4.5, 4 + v]].map(([y, h]) => [x, y, z + h]); }));
    let mai = mai0.add(bar).add(tube(tp, 1, 0, w + 2.4, -t, cao).add(tube(tp, 1, w + .4, w + 2.4, -t - 3, cao)).intersect(duoi));
    mai = noCrumbs(mai.subtract(union([-2, -1, 0, 1, 2].map(k => rod(4, [k / 2 * min(Ar, a - w - 6) * .7, 0, hR - t - 9], [0, 0, 1], 50)))));
    const Ab = A + 3, Bb = B + 3, plan = makePlan('chunhat', {a: Ab, b: Bb, r: min(p.r + ov, Bb - 3), n: q.n}), H = p.be, Hb = p.H; let {m, zf} = deTron(H, Ab, Bb, plan);
    m = m.add(tube(tp, 1, 0, w, zf - 1, zf + Hb)); const d = min(p.cuaS, Hb - 7, 2 * a - 2 * w - 10), cut = [];
    if (p.cua === 'tron') cut.push(along(CrossSection.circle(d / 2, 64).translate(0, zf + Hb / 2), 2 * b + 10, -b - 5));
    else if (p.cua === 'vom') cut.push(along(arch(d * .8, max(d * .55, Hb * .8)).translate(0, zf), 2 * b + 10, -b - 5));
    else { const s = floor((2 * a - 2 * w - 8) / 8.5); for (let i = 0; i < s; i++) cut.push(Manifold.cube([4.2, 2 * b + 10, Hb - 9], true).translate((i - (s - 1) / 2) * 8.5, 0, zf + Hb / 2)); }
    const sd = min(p.de, 2 * (b - w) - 5); m = noCrumbs(cutAll(m, [...cut, rod(sd, [0, 0, zf - 1.6], [0, 0, 1], 20)])); const z0 = zf + Hb + t + .1;
    return {parts: [{id: 'than', name: 'Thân và nền', m}, {id: 'mai', name: 'Mái ngói', m: mai.translate(0, 0, z0), open: [0, 0, hR + 26]}], anchors: [nu(0, 0, zf - 1.6, clamp(sd - 3, 6, 14))], smokeTop: z0 + hR + 6, smokeWide: min(Ar, a) * .55, walls: [w, zf - 1.6, t],
      faces: [wrap('than', 'Cạnh trước nền', plan, one, H / 2 - .4, H - 5), bottom(Ab * 1.3, Bb * 1.1)]};
  };
  T.vom = (p, q) => {                      // vòm lồng vòm, mỗi lớp xoay thêm một góc
    const a = p.L / 2, b = p.W / 2, plan = makePlan(NGANG[p.plan], {a, b, r: p.r, n: q.n}), {m: m0, zf} = deTron(p.be, a, b, plan), s = p.day, R = min(p.D / 2, a - 7), out = [m0], N = q.n > 100 ? 40 : 16, d = p.sau / 2, e = min(1.4, s * .22), tr = p.kieu === 'trang', yc = b * .3;
    const sec = [[-s / 2 + e, -d], [s / 2 - e, -d], [s / 2, -d + e], [s / 2, d - e], [s / 2 - e, d], [-s / 2 + e, d], [-s / 2, d - e], [-s / 2, -d + e]];
    for (let i = 0; i < p.so; i++) {
      const hw = R - s / 2 - i * (s + p.khe); if (hw < s * .5 + 3) break; const zs = tr ? 0 : max(2, p.H - R); let v;
      if (tr) v = bo(Array.from({length: N * 3}, (_, k) => { const g = k / N / 3 * TAU; return sec.map(([o, y]) => [(hw + o) * cos(g), y, hw + s / 2 - 3.2 + (hw + o) * sin(g)]); }), true).trimByPlane([0, 0, 1], -1);
      else { const nh = p.kieu === 'nhon', row = [-1, zs].map(z => sec.map(([o, y]) => [-(hw + o), y, z])), nua = []; for (let k = 1; k <= N; k++) nua.push(sec.map(([o, y]) => { const c = nh ? hw * .7 : 0, r = hw + c + o, g1 = nh ? acos(-c / r) : PI / 2, g = lerp(PI, g1, k / N); return [k === N ? 0 : c + r * cos(g), y, zs + r * sin(g)]; })); const tay = [...row, ...nua]; v = bo([...tay, ...tay.slice(0, -1).reverse().map(r => r.map(([x, y, z]) => [-x, y, z]))]); }
      out.push(v.rotate([0, 0, i * p.xoay]).translate(0, yc, zf));
    }
    const ys = -b * .5, z = max(1.8, zf + 3 - p.los), ria = block(plan, 1, 0, -1, 1e3);
    const m = noCrumbs(union([...out, mound(min(8, b * .4), zf - 1, zf + 3.5, [0, ys])]).intersect(ria).subtract(rod(p.lod, [0, ys, z], [0, 0, 1], 200)));
    return {parts: [{id: 'vom', name: 'Vòm', m}], anchors: [{k: 'cay', p: [0, ys, z], dir: [0, 0, 1], d: max(1.2, p.lod - .6), len: clamp(p.H * .72, 50, 95)}], walls: [zf, s], faces: [wrap('than', 'Cạnh trước đế', plan, one, p.be / 2 - .4, p.be - 5), bottom(a * 1.3, b * 1.1)]};
  };
  T.file3d = (p, q) => {
    const plan = makePlan(p.plan, {a: p.D / 2, r: p.r, k: p.canh, n: q.n});
    const m = p.bat ? solid({plan, h: p.H, fb: 1.2, ft: p.bo}) : null, z = p.bat ? p.H : 0;
    return {parts: m ? [{id: 'de', name: 'Bệ', m}] : [], anchors: [], walls: [p.H], impZ: z, late: true,
      faces: p.bat ? [wrap('than', 'Quanh bệ', plan, one, p.H / 2, p.H - p.bo - 3), rim('Mặt trên bệ', plan, 7, p.H, 8), bottom(p.D * .66, p.D * .4)] : []};
  };

  /* Mẫu nhập từ file: hàn đỉnh rồi thử dựng khối kín */
  function solidFromMesh(pos, idx) {
    const map = new Map(), V = [], I = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pos.length; i++) { const k = i % 3; lo[k] = min(lo[k], pos[i]); hi[k] = max(hi[k], pos[i]); }
    const eps = max(1e-9, hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * 2e-6), nT = idx ? idx.length : pos.length / 3;
    const id = i => { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], k = round(x / eps) + ',' + round(y / eps) + ',' + round(z / eps); let j = map.get(k); if (j === undefined) { j = V.length / 3; V.push(x, y, z); map.set(k, j); } return j; };
    for (let i = 0; i < nT; i += 3) { const a = id(idx ? idx[i] : i), b = id(idx ? idx[i + 1] : i + 1), c = id(idx ? idx[i + 2] : i + 2); if (a !== b && b !== c && a !== c) I.push(a, b, c); }
    const mesh = {V: new Float32Array(V), I: new Uint32Array(I), lo, hi, ok: false};
    try {
      let m = Manifold.ofMesh(new Mesh({numProp: 3, vertProperties: mesh.V, triVerts: mesh.I}));
      if (!m.isEmpty()) { if (m.volume() < 0) { for (let i = 0; i < mesh.I.length; i += 3) { const t = mesh.I[i]; mesh.I[i] = mesh.I[i + 1]; mesh.I[i + 1] = t; } } mesh.ok = true; }
    } catch (e) { mesh.err = String(e.message || e); }
    return mesh;
  }
  function placeImport(mesh, o, z) {
    let m = Manifold.ofMesh(new Mesh({numProp: 3, vertProperties: mesh.V, triVerts: mesh.I})).rotate([o.rx, o.ry, o.rz]);
    let b = m.boundingBox(); const k = o.cao / max(1e-6, b.max[2] - b.min[2]);
    m = m.translate(-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2, -b.min[2]).scale(k);
    if (o.cat > 0) m = m.trimByPlane([0, 0, 1], o.cat).translate(0, 0, -o.cat);
    return m.translate(o.x, o.y, z - o.lun);
  }

  /* Chữ hoặc logo thành khối bám theo bề mặt */
  function markSolid(cs, face, d0, d1, fine) {
    let m = cs.extrude(d1 - d0).translate(0, 0, d0);
    if (!face.flat) m = m.refineToLength(fine ? 2.6 : 5);
    return m.warp(v => { const q = face.map(v[0], v[1], v[2]); v[0] = q[0]; v[1] = q[1]; v[2] = q[2]; });
  }

  /* Dựng trọn một thiết kế. marks: [{polys, w, h, place, dx, dy, cut, deep, fill}] đã đo bằng mm, tâm ở 0,0 */
  function build(tpl, p, o = {}) {
    const q = {n: o.fine ? 192 : 96, clear: null}, marks = o.marks || [];
    /* Chọn cách xuống dòng đọc được lớn nhất trên mặt đã chọn; mặt nắp phải chừa chỗ nên có thể dựng lại một lần */
    const chua = () => { const c = marks.find(k => k.place === 'nap'); q.clear = c ? {place: 'nap', w: c.w, h: c.h, x: c.dx, y: c.dy} : null; };
    const mat = (R, k) => R.faces.find(x => x.id === k.place) || R.faces[0], rong = (f, k) => k.vong ? f.w : f.see || f.w;
    const xuongDong = R => { let doi = false; marks.forEach(k => { const f = mat(R, k); if (!f || !k.alts || k.vong) return; let t = k.alts[0], d = 0; k.alts.forEach(a => { const s = min(1, rong(f, k) / a.w, f.h / a.h); if (s > d * 1.08) { d = s; t = a; } }); if (t.w !== k.w || t.h !== k.h) { Object.assign(k, t); if (k.place === 'nap') doi = true; } }); return doi; };
    chua(); let R = T[tpl](p, q); if (xuongDong(R)) { chua(); R = T[tpl](p, q); }
    const info = []; R.loose = null;
    if (o.imp && o.imp.mesh) {
      const z = R.impZ ?? topZ(R) - 0;
      if (o.imp.mesh.ok) {
        let m = placeImport(o.imp.mesh, o.imp.o, z);
        if (R.parts.length && o.imp.o.gop) R.parts[R.parts.length - 1].m = R.parts[R.parts.length - 1].m.add(m); else R.parts.push({id: 'mau', name: 'Mẫu nhập', m});
      } else R.loose = {z};
    }
    if (tpl === 'file3d' && p.lo && R.parts.length) {
      const zt = topZ(R), e = p.lon * D2R, dir = [sin(e), 0, cos(e)], base = [p.lox, p.loy, 0];
      const zs = p.loz > 0 ? p.loz : (p.bat ? p.H : zt) - p.los; base[2] = max(1.6, zs);
      const cut = rod(p.lod, base, dir, 400); R.parts.forEach(k => { k.m = k.m.subtract(cut); });
      R.anchors.push({k: 'cay', p: base, dir, d: max(1.2, p.lod - .6), len: 58});
    }
    marks.forEach((k, i) => {
      const f = mat(R, k); if (!f || !k.polys.length) return;
      const s = min(1, rong(f, k) / k.w, f.h / k.h), cs = CrossSection.ofPolygons(k.polys, 'EvenOdd').scale(s).simplify(o.fine ? .025 : .07).translate(k.dx, k.dy);
      const stroke = 2 * k.area / k.peri * s; info.push({i, s, h: k.h * s, w: k.w * s, stroke, face: f});
      const thu = markSolid(cs, f, -.2, .1, false); let near = R.parts.filter(x => gan(x.m, thu)); if (near.length > 1 || k.cut === 'noi') near = near.filter(x => !x.m.intersect(thu).isEmpty());
      if (k.cut === 'khac') {
        const c = markSolid(cs, f, -k.deep, f.flat ? 1 : 2.5, o.fine); near.forEach(x => { x.m = x.m.subtract(c); });
        R.parts.push({id: 'chu' + i, name: 'Phủ màu chữ', fill: k.fill || 'bong', m: markSolid(cs, f, -k.deep - .15, -k.deep + .25, o.fine), open: openOf(near)});
      } else {
        const c = markSolid(cs, f, -.6, k.deep, o.fine);
        if (k.fill) R.parts.push({id: 'chu' + i, name: 'Chữ nổi', fill: k.fill, m: c, open: openOf(near)}); else if (near[0]) near[0].m = near[0].m.add(c);
      }
    });
    R.marks = info;
    return R;
  }
  const openOf = a => a[0] && a[0].open;
  const gan = (a, b) => { const x = a.boundingBox(), y = b.boundingBox(); for (let i = 0; i < 3; i++) if (x.max[i] < y.min[i] || y.max[i] < x.min[i]) return false; return true; };
  const topZ = R => R.parts.reduce((z, k) => max(z, k.m.boundingBox().max[2]), 0);
  return {build, solidFromMesh, placeImport, sweep, Manifold, CrossSection, Mesh, bin, topZ};
}

/* ---------- Danh sách mẫu và thông số ---------- */
const PL = {tron: 'Tròn', vuong: 'Vuông bo', lucgiac: 'Lục giác', batgiac: 'Bát giác', sen: 'Cánh sen', soi: 'Viên sỏi', khia: 'Khía dọc'};
const pick = (...k) => k.map(x => [x, PL[x]]);
const HOA = [['cham', 'Chấm tròn'], ['khe', 'Khe dọc'], ['giot', 'Cánh sen'], ['lucgiac', 'Tổ ong'], ['thoi', 'Hạt thoi'], ['trang', 'Trăng khuyết']];
const G1 = 'Kích thước', G2 = 'Dáng', G3 = 'Chỗ đặt trầm', G4 = 'Hoa văn';
/* số: [mã, tên, nhỏ nhất, lớn nhất, bước, mặc định, nhóm]; chọn: [mã, tên, [lựa chọn], mặc định, nhóm]; bật tắt: [mã, tên, true/false, nhóm] */
const lo = (d, s) => [['lod', 'Lỗ cắm', 1.5, 8, .1, d, G3], ['los', 'Sâu lỗ', 4, 25, .5, s, G3]];
const MAU = {
  coc: {name: 'Hũ trầm nắp đĩa', note: 'Hũ đựng nụ, nắp lật thành đế cắm', params: [['plan', 'Mặt bằng', pick('tron', 'vuong', 'lucgiac', 'khia'), 'tron', G2], ['D', 'Đường kính', 60, 140, 1, 92, G1], ['H', 'Cao thân', 35, 130, 1, 68, G1], ['wall', 'Dày thành', 2, 10, .5, 5, G1], ['bo', 'Bo đáy', 2, 34, 1, 20, G2], ['r', 'Bo góc cạnh', 4, 30, 1, 16, G2], ['thu', 'Thu đáy %', 0, 25, 1, 3, G2], ['nap', 'Có nắp', true, G3], ['napH', 'Dày nắp', 5, 16, .5, 9, G3], ['lom', 'Lõm hứng tàn', 0, 8, .5, 2.5, G3], ['lo', 'Lỗ cắm nhang trên nắp', true, G3], ['lod', 'Lỗ cắm', 1.5, 8, .1, 3.2, G3]], size: {nho: {D: 76, H: 56, bo: 16}, vua: {}, lon: {D: 112, H: 84, bo: 24}}, place: 'than', h: 13},
  denhang: {name: 'Đế cắm nhang', note: 'Đĩa hứng tàn, lời chúc chạy quanh vành', params: [['plan', 'Mặt bằng', pick('sen', 'tron', 'vuong', 'lucgiac', 'batgiac', 'soi'), 'sen', G2], ['D', 'Đường kính', 60, 200, 1, 124, G1], ['H', 'Chiều cao', 8, 50, .5, 18, G1], ['canh', 'Số cánh sen', 5, 12, 1, 8, G2], ['r', 'Bo góc', 4, 40, 1, 16, G2], ['bo', 'Bo mép trên', .5, 8, .5, 3, G2], ['vanh', 'Bề rộng vành', 6, 40, 1, 21, G2], ['lom', 'Lòng hứng tàn sâu', 0, 24, .5, 7, G3], ['go', 'Gò giữa cao', 0, 24, .5, 6, G3], ['lo', 'Số lỗ', 1, 9, 1, 3, G3], ['lor', 'Khoảng cách lỗ', 3, 40, .5, 6, G3], ...lo(3.2, 11), ['lon', 'Ngả ra ngoài °', 0, 25, 1, 5, G3]], size: {nho: {D: 104}, vua: {}, lon: {D: 150, vanh: 25}}, place: 'vanh', h: 9},
  cot: {name: 'Nhịp cột', note: 'Cột có rãnh kiểu châu Âu, cao thấp theo nhịp', params: [['so', 'Số cột', 1, 6, 1, 4, G2], ['H', 'Cột cao nhất', 40, 180, 1, 96, G1], ['nhip', 'Cột thấp nhất %', 20, 100, 1, 34, G2], ['D', 'Đường kính cột', 14, 60, 1, 22, G1], ['dau', 'Đầu cột', [['doric', 'Đầu vuông'], ['tron', 'Đầu tròn'], ['cat', 'Cắt xéo']], 'doric', G2], ['ranh', 'Số rãnh', 8, 24, 1, 14, G4], ['sau', 'Rãnh sâu %', 0, 24, 1, 14, G4], ['khe', 'Khe giữa các cột', 0, 20, .5, 3, G2], ['plan', 'Mặt bằng đế', [['gao', 'Bầu dục'], ['la', 'Lá thuyền'], ['chunhat', 'Chữ nhật']], 'gao', G2], ['L', 'Đế dài', 60, 260, 2, 164, G1], ['W', 'Đế rộng', 40, 130, 1, 60, G1], ['be', 'Đế cao', 10, 30, .5, 16, G1], ['r', 'Bo góc đế', 3, 30, 1, 10, G2], ...lo(3.2, 12)], size: {nho: {H: 78, D: 18, L: 138, W: 50, be: 14}, vua: {}, lon: {H: 120, D: 27, L: 200, W: 72, be: 19}}, place: 'than', h: 9},
  maingoi: {name: 'Mái ngói', note: 'Mái cong ngói ống Á Đông tinh gọn, khói lên từ nóc', params: [['kieu', 'Kiểu mái', [['dau', 'Hai mái'], ['hoi', 'Bốn mái']], 'dau', G2], ['L', 'Thân dài', 60, 180, 1, 92, G1], ['W', 'Thân rộng', 40, 110, 1, 54, G1], ['H', 'Thân cao', 18, 80, 1, 34, G1], ['mai', 'Mái cao', 18, 70, 1, 36, G1], ['hien', 'Mái đua ra', 6, 26, .5, 14, G1], ['cong', 'Độ cong mái %', 0, 100, 1, 72, G2], ['vut', 'Đầu đao vút', 0, 20, .5, 9, G2], ['nhip', 'Cỡ ngói', 5, 14, .5, 8, G4], ['gan', 'Gân ngói nổi', 0, 3, .1, 1.7, G4], ['cua', 'Cửa thân', [['tron', 'Tròn'], ['vom', 'Vòm'], ['nan', 'Song đứng']], 'tron', G4], ['cuaS', 'Cỡ cửa', 10, 60, 1, 27, G4], ['wall', 'Dày thành', 2.5, 7, .5, 4, G1], ['be', 'Nền cao', 10, 28, .5, 15, G1], ['r', 'Bo góc thân', 2, 24, 1, 6, G2], ['de', 'Ổ đặt nụ', 14, 34, 1, 20, G3]], size: {nho: {L: 76, W: 46, H: 29, mai: 30, hien: 12, be: 14}, vua: {}, lon: {L: 116, W: 66, H: 42, mai: 45, hien: 17, be: 18}}, place: 'than', h: 8.5},
  vom: {name: 'Vòm lồng', note: 'Vòm Âu, vòm nhọn hoặc cổng trăng xoay lớp', params: [['kieu', 'Kiểu vòm', [['tron', 'Vòm tròn'], ['nhon', 'Vòm nhọn'], ['trang', 'Cổng trăng']], 'tron', G2], ['so', 'Số lớp vòm', 1, 7, 1, 4, G2], ['xoay', 'Mỗi lớp xoay °', 0, 45, 1, 16, G2], ['D', 'Bề rộng vòm', 50, 170, 1, 92, G1], ['H', 'Vòm cao', 40, 180, 1, 100, G1], ['day', 'Bản vòm', 3.5, 14, .5, 6, G2], ['sau', 'Bề sâu vòm', 6, 36, .5, 14, G2], ['khe', 'Khe giữa các lớp', 1.5, 14, .5, 4, G2], ['plan', 'Mặt bằng đế', [['gao', 'Bầu dục'], ['la', 'Lá thuyền'], ['chunhat', 'Chữ nhật']], 'gao', G2], ['L', 'Đế dài', 80, 240, 1, 136, G1], ['W', 'Đế rộng', 44, 140, 1, 74, G1], ['be', 'Đế cao', 10, 30, .5, 16, G1], ['r', 'Bo góc đế', 3, 30, 1, 10, G2], ...lo(3.2, 11)], size: {nho: {D: 74, H: 80, L: 112, W: 62, be: 14, day: 5}, vua: {}, lon: {D: 116, H: 126, L: 168, W: 90, be: 19, day: 7.5, sau: 18}}, place: 'than', h: 9},
  caugai: {name: 'Cầu gai', note: 'Vỏ cầu gai, lỗ xếp theo góc vàng cho khói tỏa', params: [['D', 'Đường kính', 70, 170, 1, 112, G1], ['H', 'Chiều cao', 45, 140, 1, 86, G1], ['wall', 'Dày thành', 2.5, 8, .5, 4.5, G1], ['cat', 'Vị trí tách nắp %', 36, 60, 1, 46, G2], ['lo', 'Hình lỗ', [['lucgiac', 'Lục giác'], ['tron', 'Tròn'], ['thoi', 'Hạt thoi']], 'lucgiac', G4], ['so', 'Số lỗ', 30, 180, 1, 96, G4], ['dam', 'Độ thoáng %', 45, 86, 1, 74, G4], ['de', 'Ổ đặt nụ', 14, 40, 1, 22, G3]], size: {nho: {D: 92, H: 70}, vua: {}, lon: {D: 138, H: 106}}, place: 'than', h: 12},
  senda: {name: 'Sen đá', note: 'Lá mập cắt mặt, mọc xoắn theo góc vàng', params: [['D', 'Đường kính', 80, 180, 1, 120, G1], ['be', 'Cao đế', 10, 30, .5, 16, G1], ['la', 'Số lá', 12, 55, 1, 32, G2], ['map', 'Độ mập lá %', 65, 130, 1, 100, G2], ['no', 'Độ nở %', 0, 100, 1, 75, G2], ['plan', 'Mặt bằng đế', pick('tron', 'lucgiac', 'batgiac', 'vuong'), 'tron', G2], ...lo(3.2, 14)], size: {nho: {D: 100, be: 14}, vua: {}, lon: {D: 146, be: 19}}, place: 'than', h: 8.5},
  oc: {name: 'Ốc anh vũ', note: 'Vỏ ốc xoắn logarit, cắt mặt hình học', params: [['D', 'Đường kính ốc', 60, 180, 1, 112, G1], ['L', 'Đế dài', 100, 260, 2, 158, G1], ['W', 'Đế rộng', 50, 120, 1, 70, G1], ['be', 'Đế cao', 10, 30, .5, 16, G1], ['xoan', 'Độ xòe vòng xoắn %', 180, 320, 5, 235, G2], ['dot', 'Số đốt mỗi vòng', 10, 36, 1, 20, G2], ['canh', 'Số cạnh mặt cắt', 5, 16, 1, 8, G2], ['gan', 'Gân nổi', 0, 1.6, .1, .7, G2], ['dep', 'Bề dày thân %', 60, 120, 1, 90, G2], ['mieng', 'Hướng miệng °', -20, 60, 1, 22, G2], ...lo(3.2, 11)], size: {nho: {D: 90, L: 130, W: 60, be: 14}, vua: {}, lon: {D: 140, L: 194, W: 84, be: 19}}, place: 'than', h: 9},
  cavoi: {name: 'Cá voi', note: 'Cá voi cắt mặt, khói bay từ lỗ phun nước', params: [['L', 'Cá dài', 90, 220, 1, 140, G1], ['be', 'Đế cao', 10, 30, .5, 16, G1], ['beo', 'Độ tròn thân %', 75, 130, 1, 100, G2], ['duoi', 'Đuôi vểnh %', 0, 100, 1, 80, G2], ...lo(3.2, 16)], size: {nho: {L: 114, be: 14}, vua: {}, lon: {L: 170, be: 19}}, place: 'than', h: 9},
  daisen: {name: 'Đài sen nở', note: 'Hoa sen nhiều lớp cánh, nhang cắm giữa gương sen', params: [['D', 'Đường kính hoa', 80, 180, 1, 122, G1], ['be', 'Cao đế', 10, 30, .5, 16, G1], ['lop', 'Số lớp cánh', 1, 3, 1, 3, G2], ['canh', 'Số cánh mỗi lớp', 6, 11, 1, 8, G2], ['no', 'Độ nở %', 0, 100, 1, 70, G2], ['day', 'Dày cánh', 2, 6, .2, 3.2, G2], ['hat', 'Hạt trên gương sen', true, G2], ['lo', 'Số lỗ', 1, 7, 1, 1, G3], ...lo(3.2, 14)], size: {nho: {D: 100, be: 14}, vua: {}, lon: {D: 148, be: 19}}, place: 'than', h: 8.5},
  trang: {name: 'Trăng khuyết', note: 'Vầng trăng đứng, khói bay qua lòng trăng', params: [['kieu', 'Kiểu trăng', [['khuyet', 'Khuyết'], ['vong', 'Vòng tròn'], ['tron', 'Trăng rằm']], 'khuyet', G2], ['D', 'Đường kính trăng', 60, 200, 1, 116, G1], ['day', 'Dày trăng', 7, 30, .5, 15, G1], ['khuyet', 'Bề rộng thân trăng %', 25, 75, 1, 46, G2], ['huong', 'Hướng mở °', 20, 160, 1, 58, G2], ['plan', 'Mặt bằng đế', [['gao', 'Bầu dục'], ['la', 'Lá thuyền'], ['chunhat', 'Chữ nhật']], 'gao', G2], ['L', 'Đế dài', 80, 240, 1, 138, G1], ['W', 'Đế rộng', 40, 110, 1, 60, G1], ['be', 'Đế cao', 10, 34, .5, 17, G1], ['r', 'Bo góc đế', 3, 30, 1, 10, G2], ['lom', 'Lòng hứng tàn sâu', 1, 6, .5, 3, G3], ...lo(3.2, 11)], size: {nho: {D: 94, L: 114, W: 52, day: 13, be: 15}, vua: {}, lon: {D: 146, L: 172, W: 72, day: 18, be: 20}}, place: 'than', h: 9},
  nui: {name: 'Núi sương', note: 'Các lớp núi chồng nhau, khói len như sương', params: [['L', 'Dài', 100, 260, 2, 164, G1], ['W', 'Rộng', 60, 140, 1, 92, G1], ['H', 'Núi cao', 30, 150, 1, 74, G1], ['be', 'Đế cao', 10, 30, .5, 16, G1], ['lop', 'Số lớp núi', 1, 4, 1, 3, G2], ['dang', 'Dáng núi số', 1, 20, 1, 4, G2], ['day', 'Dày lớp núi', 5, 16, .5, 9, G2], ['nhat', 'Mặt trời sau núi', true, G2], ['plan', 'Mặt bằng đế', [['soi', 'Bầu tròn'], ...[['gao', 'Bầu dục'], ['la', 'Lá thuyền'], ['chunhat', 'Chữ nhật']]], 'soi', G2], ['r', 'Bo góc đế', 3, 30, 1, 10, G2], ['cam', 'Loại trầm', [['nu', 'Nụ'], ['cay', 'Nhang cây']], 'nu', G3], ['de', 'Ổ đặt nụ', 10, 24, 1, 14, G3], ['lo', 'Số lỗ nhang', 1, 3, 1, 1, G3], ...lo(3.2, 10)], size: {nho: {L: 134, W: 80, H: 60, be: 14, day: 8}, vua: {}, lon: {L: 204, W: 110, H: 92, be: 19, day: 10}}, place: 'than', h: 9},
  holo: {name: 'Hồ lô', note: 'Bầu hồ lô chúc phúc, khói tỏa từ bầu trên', params: [['D', 'Đường kính bụng', 70, 160, 1, 98, G1], ['dau', 'Cỡ bầu trên %', 45, 78, 1, 60, G2], ['co', 'Độ thắt cổ', 20, 80, 1, 48, G2], ['wall', 'Dày thành', 2.5, 8, .5, 4.5, G1], ['hoa', 'Hoa văn trổ', HOA, 'giot', G4], ['hoaS', 'Cỡ hoa văn', 5, 16, .5, 9.5, G4], ['de', 'Ổ đặt nụ', 14, 34, 1, 20, G3]], size: {nho: {D: 82, hoaS: 8}, vua: {}, lon: {D: 122, hoaS: 11.5}}, place: 'than', h: 13},
  lu: {name: 'Lư xông trầm', note: 'Thân bầu, nắp trổ hoa văn cho khói bay', params: [['plan', 'Mặt bằng', pick('tron', 'khia', 'vuong', 'lucgiac', 'batgiac', 'sen'), 'tron', G2], ['dang', 'Dáng thân', [['trong', 'Trống'], ['bau', 'Bầu'], ['loa', 'Loa'], ['chuong', 'Chuông'], ['thang', 'Thẳng']], 'trong', G2], ['D', 'Đường kính', 70, 170, 1, 104, G1], ['H', 'Cao thân', 35, 120, 1, 62, G1], ['wall', 'Dày thành', 2, 10, .5, 4.5, G1], ['canh', 'Số cánh sen', 5, 12, 1, 8, G2], ['r', 'Bo góc cạnh', 6, 40, 1, 20, G2], ['chan', 'Chân', [['ba', 'Ba chân'], ['vanh', 'Vành đế'], ['khong', 'Không']], 'ba', G2], ['nap', 'Có nắp', true, G4], ['napH', 'Cao nắp', 12, 70, 1, 34, G4], ['num', 'Núm nắp', true, G4], ['hoa', 'Hoa văn trổ', HOA, 'giot', G4], ['hoaS', 'Cỡ hoa văn', 5, 18, .5, 10, G4], ['hang', 'Số hàng', 1, 5, 1, 3, G4], ['de', 'Ổ đặt nụ', 14, 40, 1, 22, G3]], size: {nho: {D: 86, H: 52, napH: 28}, vua: {}, lon: {D: 128, H: 76, napH: 42}}, place: 'than', h: 14},
  nha: {name: 'Nhà trầm', note: 'Khói nụ bay ra ống khói và cửa sổ', params: [['W', 'Rộng', 55, 130, 1, 82, G1], ['S', 'Sâu', 45, 130, 1, 70, G1], ['H', 'Cao tường', 30, 100, 1, 50, G1], ['mai', 'Cao mái', 12, 70, 1, 36, G1], ['wall', 'Dày tường', 2.5, 8, .5, 4, G1], ['be', 'Dày nền', 8, 24, .5, 14, G1], ['hien', 'Mái hiên', 1, 14, .5, 6, G2], ['cua', 'Cửa rộng', 10, 40, 1, 21, G2], ['so', 'Cửa sổ mỗi bên', 0, 4, 1, 2, G2], ['khoi', 'Ống khói', true, G2], ['de', 'Ổ đặt nụ', 14, 34, 1, 20, G3]], size: {nho: {W: 70, S: 60, H: 42, mai: 30}, vua: {}, lon: {W: 100, S: 86, H: 62, mai: 44}}, place: 'than', h: 8},
  thackhoi: {name: 'Thác khói', note: 'Khói nụ chảy ngược xuống từng bậc đá', params: [['plan', 'Kiểu bậc', pick('soi', 'tron', 'vuong', 'sen'), 'soi', G2], ['D', 'Đường kính đế', 80, 200, 1, 130, G1], ['H', 'Chiều cao', 45, 180, 1, 84, G1], ['be', 'Cao bệ dưới', 10, 34, .5, 17, G1], ['tang', 'Số bậc', 3, 7, 1, 5, G2], ['xoay', 'Độ uốn °', 0, 120, 5, 65, G2], ['de', 'Ổ đặt nụ', 10, 22, .5, 15, G3], ['lod', 'Lỗ dẫn khói', 2.5, 8, .1, 4.5, G3], ['rong', 'Khoét rỗng đáy cho nhẹ', true, G2]], size: {nho: {D: 108, H: 68, tang: 4}, vua: {}, lon: {D: 156, H: 112, tang: 6}}, place: 'than', h: 9},
  vuon: {name: 'Vườn thiền', note: 'Cát gợn quanh hòn đá, nhang cắm trên đá', params: [['plan', 'Mặt bằng', [['gao', 'Bầu dục'], ['la', 'Lá thuyền'], ['chunhat', 'Chữ nhật']], 'chunhat', G2], ['L', 'Dài', 110, 280, 2, 178, G1], ['W', 'Rộng', 60, 160, 1, 100, G1], ['H', 'Cao', 12, 34, .5, 19, G1], ['r', 'Bo góc', 3, 40, 1, 14, G2], ['vanh', 'Dày mép', 3, 14, .5, 6, G2], ['da', 'Số hòn đá', 1, 3, 1, 3, G2], ['nhip', 'Khoảng cách vân cát', 4, 14, .5, 6.5, G4], ['song', 'Độ cao vân cát', .3, 1.8, .1, .9, G4], ['vong', 'Số vòng quanh đá', 1, 7, 1, 3, G4], ['dang', 'Cách đặt đá số', 1, 12, 1, 3, G4], ['lom', 'Lòng sâu', 3, 9, .5, 4.5, G3], ...lo(3.2, 12)], size: {nho: {L: 146, W: 84}, vua: {}, lon: {L: 220, W: 122, H: 21}}, place: 'than', h: 10},
  khay: {name: 'Thuyền nhang', note: 'Khay dài hứng tàn cho nhang nằm nghiêng', params: [['plan', 'Mặt bằng', [['la', 'Lá thuyền'], ['gao', 'Hạt gạo'], ['chunhat', 'Chữ nhật']], 'la', G2], ['L', 'Dài', 160, 340, 2, 270, G1], ['W', 'Rộng', 30, 90, 1, 58, G1], ['H', 'Cao', 8, 34, .5, 15, G1], ['cong', 'Độ cong mũi', 0, 30, 1, 12, G2], ['r', 'Bo góc', 3, 30, 1, 10, G2], ['vanh', 'Dày mép', 2.5, 14, .5, 5, G2], ['lom', 'Lòng sâu', 3, 26, .5, 9, G3], ['go', 'Mấu cắm cao thêm', 0, 14, .5, 4, G3], ['lod', 'Lỗ cắm', 1.5, 8, .1, 3.2, G3], ['lon', 'Góc nhang °', 8, 45, 1, 17, G3], ['dai', 'Chiều dài nhang', 100, 300, 5, 210, G3]], size: {nho: {L: 210, W: 48, dai: 150}, vua: {}, lon: {L: 310, W: 66, dai: 240}}, place: 'long', h: 15},
  hop: {name: 'Hộp xông nằm', note: 'Đặt nhang nằm trong hộp, khói qua nắp trổ', params: [['L', 'Dài', 120, 300, 2, 236, G1], ['W', 'Rộng', 34, 100, 1, 54, G1], ['H', 'Cao thân', 20, 60, 1, 32, G1], ['wall', 'Dày thành', 2.5, 8, .5, 4, G1], ['r', 'Bo góc', 3, 26, 1, 9, G2], ['napH', 'Dày nắp', 3, 10, .5, 4.5, G4], ['hoa', 'Hoa văn trổ', HOA, 'khe', G4], ['hoaS', 'Cỡ hoa văn', 5, 16, .5, 8.5, G4]], size: {nho: {L: 180, W: 48}, vua: {}, lon: {L: 270, W: 64}}, place: 'nap', h: 13},
  thap: {name: 'Tháp trầm', note: 'Tháp nhiều tầng, khói tỏa qua các ô cửa', params: [['plan', 'Mặt bằng', pick('vuong', 'lucgiac', 'batgiac', 'tron'), 'vuong', G2], ['D', 'Rộng tầng một', 45, 120, 1, 66, G1], ['ct', 'Cao mỗi tầng', 16, 44, 1, 26, G1], ['tang', 'Số tầng', 2, 7, 1, 4, G1], ['wall', 'Dày tường', 2.4, 7, .2, 3.6, G1], ['be', 'Dày đế', 8, 24, .5, 14, G1], ['thu', 'Thu nhỏ dần %', 0, 65, 1, 42, G2], ['hien', 'Mái đua', 0, 10, .5, 4.5, G2], ['r', 'Bo góc', 2, 24, 1, 5, G2], ['cua', 'Cửa rộng %', 15, 70, 1, 38, G2], ['ho', 'Hở đỉnh', true, G2], ['de', 'Ổ đặt nụ', 12, 30, 1, 18, G3]], size: {nho: {D: 56, ct: 22}, vua: {}, lon: {D: 82, ct: 32}}, place: 'than', h: 8},
  file3d: {name: 'Từ file 3D', note: 'Đưa mẫu của bạn vào, thêm bệ và lỗ nhang', xuong: true, params: [['bat', 'Thêm bệ', true, G1], ['plan', 'Mặt bằng bệ', pick('tron', 'vuong', 'lucgiac', 'batgiac', 'sen', 'soi'), 'tron', G2], ['D', 'Đường kính bệ', 40, 220, 1, 96, G1], ['H', 'Cao bệ', 6, 50, .5, 14, G1], ['canh', 'Số cánh sen', 5, 12, 1, 8, G2], ['r', 'Bo góc', 4, 40, 1, 14, G2], ['bo', 'Bo mép trên', .5, 8, .5, 2.5, G2], ['lo', 'Khoan lỗ cắm nhang', true, G3], ['lox', 'Lỗ: trái phải', -100, 100, .5, 34, G3], ['loy', 'Lỗ: trước sau', -100, 100, .5, 0, G3], ['loz', 'Đáy lỗ ở độ cao (0 = tự tính)', 0, 150, .5, 0, G3], ...lo(3.2, 9), ['lon', 'Góc nghiêng °', 0, 40, 1, 0, G3]], size: {nho: {}, vua: {}, lon: {}}, place: 'than', h: 8}
};
const isNum = d => d.length === 7, isSel = d => Array.isArray(d[2]);
function defaults(t) { const o = {}; MAU[t].params.forEach(d => { o[d[0]] = isNum(d) ? d[5] : isSel(d) ? d[3] : d[2]; }); return o; }
/* Đưa thông số lạ (mã thiết kế của khách) về đúng khoảng cho phép */
function tidy(t, p) {
  const o = defaults(t);
  MAU[t].params.forEach(d => { const v = p && p[d[0]]; if (v === undefined) return;
    if (isNum(d)) { if (Number.isFinite(+v)) o[d[0]] = clamp(+v, d[2], d[3]); if (d[4] === 1 && (d[0] === 'tang' || d[0] === 'canh' || d[0] === 'lo' || ['hang', 'so', 'lop', 'dang', 'da', 'vong', 'la', 'dot', 'ranh'].includes(d[0]))) o[d[0]] = round(o[d[0]]); } else if (isSel(d)) { if (d[2].some(x => x[0] === v)) o[d[0]] = v; } else o[d[0]] = !!v; });
  return o;
}
root.HinhKhoi = {makeKit, MAU, defaults, tidy, isNum, isSel};
})(typeof window === 'undefined' ? globalThis : window);
