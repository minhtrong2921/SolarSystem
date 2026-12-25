// Hiệu ứng quanh con trỏ chuột: quầng sáng nhỏ, những ngôi sao rơi lại phía sau và tự nối với nhau. Để yên chuột trên bản đồ hoặc trang mở đầu thì chúng xếp thành một chòm sao thật.
// Vị trí sao trong chòm: xích kinh (giờ), xích vĩ (độ), cấp sao, theo danh mục Hipparcos làm tròn. Đường nối theo cách vẽ quen thuộc.
const SKY = {
  'Lạp Hộ': [[[5.919, 7.41, .4], [5.419, 6.35, 1.6], [5.533, -.3, 2.2], [5.604, -1.2, 1.7], [5.679, -1.94, 1.8], [5.796, -9.67, 2.1], [5.242, -8.2, .1], [5.585, 9.93, 3.4]], '01 12 23 34 40 45 26 07 71'],
  'Bắc Đẩu': [[[11.062, 61.75, 1.8], [11.031, 56.38, 2.4], [11.897, 53.69, 2.4], [12.257, 57.03, 3.3], [12.9, 55.96, 1.8], [13.399, 54.93, 2.2], [13.792, 49.31, 1.9]], '01 12 23 30 34 45 56'],
  'Thiên Hậu': [[[.153, 59.15, 2.3], [.675, 56.54, 2.2], [.945, 60.72, 2.2], [1.43, 60.24, 2.7], [1.907, 63.67, 3.4]], '01 12 23 34'],
  'Bọ Cạp': [[[16.091, -19.8, 2.6], [16.005, -22.62, 2.3], [15.981, -26.11, 2.9], [16.353, -25.59, 2.9], [16.49, -26.43, 1], [16.598, -28.22, 2.8], [16.836, -34.29, 2.3], [16.864, -38.05, 3], [16.91, -42.36, 3.6], [17.202, -43.24, 3.3], [17.622, -43, 1.9], [17.708, -39.03, 2.4], [17.56, -37.1, 1.6]], '01 12 13 34 45 56 67 78 89 9a ab bc'],
  'Thiên Nga': [[[20.69, 45.28, 1.3], [20.37, 40.26, 2.2], [19.938, 35.08, 3.9], [19.512, 27.96, 3.1], [19.75, 45.13, 2.9], [20.77, 33.97, 2.5]], '01 12 23 41 15'],
  'Sư Tử': [[[10.14, 11.97, 1.4], [10.122, 16.76, 3.5], [10.333, 19.84, 2], [10.278, 23.42, 3.4], [9.879, 26.01, 3.9], [9.764, 23.77, 3], [11.235, 20.52, 2.6], [11.237, 15.43, 3.3], [11.818, 14.57, 2.1]], '01 12 23 34 45 26 68 87 70'],
  'Nam Thập Tự': [[[12.443, -63.1, .8], [12.519, -57.11, 1.6], [12.795, -59.69, 1.3], [12.252, -58.75, 2.8]], '01 23']
};
const D = Math.PI / 180, NAMES = Object.keys(SKY);
// Chiếu lên mặt phẳng quanh tâm chòm, bắc ở trên, đông ở bên trái như nhìn lên trời; thu về bán kính 1
const SHAPE = NAMES.map(n => { const [s, l] = SKY[n], ra = s.map(p => p[0] * 15 * D), de = s.map(p => p[1] * D), r0 = ra.reduce((a, b) => a + b) / s.length, d0 = de.reduce((a, b) => a + b) / s.length;
  const p = s.map((_, i) => { const c = Math.sin(d0) * Math.sin(de[i]) + Math.cos(d0) * Math.cos(de[i]) * Math.cos(ra[i] - r0); return [-Math.cos(de[i]) * Math.sin(ra[i] - r0) / c, -(Math.cos(d0) * Math.sin(de[i]) - Math.sin(d0) * Math.cos(de[i]) * Math.cos(ra[i] - r0)) / c]; });
  const cx = (Math.min(...p.map(a => a[0])) + Math.max(...p.map(a => a[0]))) / 2, cy = (Math.min(...p.map(a => a[1])) + Math.max(...p.map(a => a[1]))) / 2, R = Math.max(...p.map(a => Math.hypot(a[0] - cx, a[1] - cy)));
  return { n, p: p.map((a, i) => [(a[0] - cx) / R, (a[1] - cy) / R, 2.5 - .42 * s[i][2]]), l: l.split(' ').map(e => [parseInt(e[0], 16), parseInt(e[1], 16)]) }; });

/* on(): đang bật không. sky(): đang ở cảnh được xếp chòm sao không. name(): có ghi tên chòm không */
export function makeCursor({ on, sky, name }) {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return false;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = 'sao'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const LINK = 92, LIFE = 1500, REST = 650, dot = document.createElement('canvas'); dot.width = dot.height = 64; { const q = dot.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.12, 'rgba(226,238,255,.85)'); f.addColorStop(.35, 'rgba(150,190,255,.2)'); f.addColorStop(1, 'rgba(120,170,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }
  let st = [], x = 0, y = 0, lx = 0, ly = 0, seen = 0, moved = 0, run = 0, glow = 0, calm = false, down = false, fig = null, turn = Math.floor(Math.random() * NAMES.length), box = null, W = 0, H = 0, last = 0;
  const fit = () => { const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = Math.round(W * r); c.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); box = null; }; fit(); addEventListener('resize', fit);
  const go = () => { if (!run) { run = 1; last = performance.now(); c.hidden = false; requestAnimationFrame(draw); } };
  const free = () => { if (!fig) return; const t = performance.now(); for (const s of st) if (s.to) { s.to = null; s.t0 = t - LIFE * .35; } fig = null; };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; if (!on() || document.pointerLockElement) { seen = 0; return; }
    const t = performance.now(), dx = e.clientX - lx, dy = e.clientY - ly; x = e.clientX; y = e.clientY; calm = down || !!e.target.closest?.('button,a,select,input,label,.pop,.bar,#card,footer,#cap'); if (!seen) { lx = x; ly = y; } seen = 1;      // trên nút và bảng chữ thì chỉ còn quầng sáng, không rối mắt
    if (Math.hypot(x - (fig?.x ?? x), y - (fig?.y ?? y)) > 14) free(); if (!fig) moved = t;
    if (!calm && Math.hypot(dx, dy) > 26) { const a = Math.random() * 6.283, r = 6 + Math.random() * 26; st.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: dx * .012 + (Math.random() - .5) * .16, vy: dy * .012 + (Math.random() - .5) * .16, r: .8 + Math.random() ** 3 * 1.9, w: Math.random() * 6.283, t0: t }); lx = x; ly = y; if (st.length > 46) st.shift(); }
    go();
  }, { passive: true });
  addEventListener('pointerdown', () => { down = true; free(); }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { down = false; moved = performance.now(); }, true);
  document.documentElement.addEventListener('pointerleave', () => { seen = 0; free(); });
  // Gom sao đang có thành chòm, thiếu thì thêm. Sát mép màn hình thì đẩy vào trong
  const gather = t => { const f = SHAPE[turn++ % SHAPE.length], R = 88, cx = Math.min(W - R - 24, Math.max(R + 24, x)), cy = Math.min(H - R - 40, Math.max(R + 24, y)); fig = { f, x, y, cx, cy, R, t0: t, s: [] }; const pool = st.slice(-f.p.length); f.p.forEach((p, i) => { let s = pool[i]; if (!s) st.push(s = { x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 40, vx: 0, vy: 0, w: Math.random() * 6.283, t0: t }); s.to = [cx + p[0] * R, cy + p[1] * R]; s.r = p[2]; fig.s.push(s); }); };
  const line = (a, b, k) => { g.strokeStyle = `rgba(176,206,255,${k.toFixed(3)})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
  function draw(t) {
    const dt = Math.min(3, (t - last) / 16.7); last = t; if (box) g.clearRect(...box); const live = seen && on() && !document.pointerLockElement && !document.body.classList.contains('idle'); glow += ((live ? calm ? .45 : 1 : 0) - glow) * Math.min(1, .16 * dt);
    if (live && !calm && !fig && sky() && t - moved > REST) gather(t); if (fig && (!live || !sky() || t - fig.t0 > 5000)) { free(); moved = 1e15; }      // xếp xong 5 giây thì tan, nhích chuột rồi để yên mới xếp chòm khác
    st = st.filter(s => s.to || t - s.t0 < LIFE); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const see = (a, b, r) => { x0 = Math.min(x0, a - r); y0 = Math.min(y0, b - r); x1 = Math.max(x1, a + r); y1 = Math.max(y1, b + r); };
    g.globalCompositeOperation = 'lighter'; g.lineWidth = 1;
    if (glow > .01) { g.globalAlpha = glow * .3; g.drawImage(dot, x - 46, y - 46, 92, 92); g.globalAlpha = 1; see(x, y, 48); }
    for (const s of st) { if (s.to) { const k = 1 - Math.pow(.9, dt); s.x += (s.to[0] - s.x) * k; s.y += (s.to[1] - s.y) * k; s.a = 1; } else { s.x += s.vx * dt; s.y += s.vy * dt; const q = (t - s.t0) / LIFE; s.a = Math.min(1, q * 9 + .1) * (1 - q) ** 1.2; } see(s.x, s.y, s.r * 7 + 2); }
    if (fig) { const k = Math.min(1, Math.max(0, (t - fig.t0 - 260) / 620)); for (const [a, b] of fig.f.l) line(fig.s[a], fig.s[b], .5 * k); g.globalAlpha = name() ? .8 * k : 0; g.fillStyle = '#c9dcff'; g.font = '500 12px "Be Vietnam Pro",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(fig.f.n, fig.cx, fig.cy + fig.R + 22); g.globalAlpha = 1; see(fig.cx, fig.cy, fig.R + 40); }
    else for (let i = 0; i < st.length; i++) { let n = 0; for (let j = i + 1; j < st.length && n < 3; j++) { const d = Math.hypot(st[i].x - st[j].x, st[i].y - st[j].y); if (d < LINK) { line(st[i], st[j], .5 * (1 - d / LINK) * Math.min(st[i].a, st[j].a)); n++; } } const d = Math.hypot(st[i].x - x, st[i].y - y); if (!calm && d < LINK) line(st[i], { x, y }, .32 * (1 - d / LINK) * st[i].a * glow); }
    for (const s of st) { const r = s.r * (4.6 + .9 * Math.sin(t * .006 + s.w)); g.globalAlpha = s.a; g.drawImage(dot, s.x - r, s.y - r, r * 2, r * 2); } g.globalAlpha = 1; box = x1 > x0 ? [x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4] : null;
    if (st.length || glow > .01) requestAnimationFrame(draw); else { run = 0; c.hidden = true; }
  }
  return true;
}
