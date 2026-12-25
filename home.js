// Trang mở đầu: chọn nơi đáp trên nền Bản đồ hệ đang chạy thật. Chữ có sẵn trong index.html nên hiện ngay, cảnh 3D tải xong thì hiện sau
const $ = i => document.getElementById(i), box = $('land'), body = document.body.classList;
const isOpen = () => body.contains('home');
// Đang ở trang mở đầu thì phím không điều khiển cảnh bên dưới. File này chạy trước phần còn lại của app.js nên bắt được phím trước
addEventListener('keydown', e => {
  if (!isOpen()) return; e.stopImmediatePropagation();
  if (e.key === 'Enter' && e.target.name === 'lp') $('lGo').click();
}, true);

// Màu chữ theo hành tinh: giữ sắc của nó, đậm hơn một chút và đủ sáng để đọc trên nền tối
const tint = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2;
  const h = !d ? 0 : M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4, s = !d ? 0 : d / (1 - Math.abs(2 * l - 1));
  return `hsl(${Math.round(h * 60)} ${Math.round(Math.min(1, s * 1.35) * 100)}% ${Math.round(Math.min(.8, Math.max(.68, l)) * 100)}%)`;
};
// Dải màu chạy liền qua cả tên: trắng ở đầu, càng gần hành tinh càng nhuốm màu của nó. Trái Đất: xanh dương của biển, ánh xanh lá của rừng hắt từ dưới lên
const shade = (id, col) => id === 'earth' ? 'radial-gradient(60% 75% at 58% 100%,rgba(104,205,128,.95),rgba(104,205,128,0)),linear-gradient(90deg,#f1f3f6 12%,#5d9df0 92%)' : `linear-gradient(90deg,#f1f3f6 14%,${tint(col)} 94%)`;
const ALL = { vi: 'Hệ Mặt Trời', short: 'Toàn hệ', col: '#ffc46b', spot: 'tám hành tinh trên quỹ đạo, mỗi giây là 10 ngày' };
// Thứ tự các quả cầu trong textures/globes.webp: mỗi ô 160 px, quả cầu rộng 68 px, chụp từ chính cảnh 3D
const GLOBES = 'mercury venus earth moon mars jupiter io europa saturn enceladus titan uranus titania neptune triton pluto deimos phobos ganymede callisto mimas tethys dione rhea iapetus miranda ariel umbriel oberon proteus charon ceres bennu cg67p'.split(' ');
const big = s => s[0].toUpperCase() + s.slice(1);
const dayMonth = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });

// places: các nơi đáp theo thứ tự từ Mặt Trời ra. 'all' là toàn hệ. show(id): đưa máy quay tới. hot(id): làm sáng quỹ đạo. hit(x, y): hành tinh dưới con trỏ. drag(dx, dy, lúc nào, x, y, bay vòng quanh): xoay. warm(id): tải trước ảnh nét. facts(id): số liệu lúc này. leave(): trả lại trạng thái cho app. home(): app đưa cảnh về đây rồi gọi enter()
export function makeHome({ SITE, BODY, events, first, show, warm, hot, hit, drag, facts, leave, home, land, map, event }) {
  let at = first, ready = false, busy = false, turn = 0, last = null; const list = $('lP'), ids = ['all', ...Object.keys(SITE)], who = id => id === 'all' ? ALL : BODY[id], pickers = {};
  // Tên cỡ lớn, tách từng chữ để cho trồi lên lần lượt. Tên ba tiếng thì xuống dòng sau chữ "Sao"
  const name = () => {
    const h = $('lN'), w = who(at).vi.split(' '), rows = w.length > 2 ? [w[0], w.slice(1).join(' ')] : [w.join(' ')]; let i = 0; h.replaceChildren(); h.setAttribute('aria-label', who(at).vi);
    h.style.setProperty('--n', Math.max(...rows.map(r => r.length))); h.style.setProperty('--l', rows.length);
    h.style.setProperty('--g', shade(at, who(at).col));
    rows.forEach((r, n) => { if (n) h.append(document.createElement('br')); r.split(' ').forEach((t, m) => { if (m) h.append(' '); const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); for (const c of t) { const b = document.createElement('i'); b.textContent = c; b.style.setProperty('--i', i++); s.append(b); } h.append(s); }); }); paint();
  };
  // Mỗi chữ mang một khúc của dải màu chung, nên phải biết chữ đó cách mép trái bao xa. Tính theo em để đổi cỡ màn hình vẫn đúng
  const paint = () => {
    const h = $('lN'), em = parseFloat(getComputedStyle(h).fontSize), at = [...h.querySelectorAll('i')].map(b => [b, b.offsetLeft + (b.offsetParent === h ? 0 : b.offsetParent.offsetLeft), b.offsetWidth]);
    const x0 = Math.min(...at.map(a => a[1])), x1 = Math.max(...at.map(a => a[1] + a[2])); h.style.setProperty('--w', (x1 - x0) / em + 'em'); for (const [b, x] of at) b.style.setProperty('--x', (x0 - x) / em + 'em');
  };
  document.fonts?.ready.then(() => paint());
  const ring = document.createElement('b'); ring.id = 'lK';
  const mark = () => { const l = list.querySelector(':checked').parentNode, s = parseInt(l.children[1].style.getPropertyValue('--s')) + 10; ring.style.left = l.offsetLeft + l.offsetWidth / 2 + 'px'; ring.style.width = ring.style.height = s + 'px'; };
  const play = d => { for (const i of ['lN', 'lI']) { const e = $(i); e.classList.remove('in'); e.style.setProperty('--d', d + 'ms'); void e.offsetWidth; e.classList.add('in'); } };
  const info = () => {
    const all = at === 'all'; name(); $('lS').textContent = big((all ? ALL : SITE[at]).spot) + '.'; box.classList.toggle('all', all); $('lMap').hidden = all;
    $('lD').replaceChildren(...facts(at).map(([k, v]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; d.append(a, b); return d; }));
    $('lGo').firstChild.textContent = !ready ? 'Đang tải cảnh 3D…' : all ? 'Mở bản đồ' : SITE[at].cloud ? 'Bay vào tầng mây' : 'Hạ cánh';
  };
  // Đổi nơi: chữ cũ mờ đi rồi chữ mới mới trồi lên. Tên một dòng và hai dòng cao khác nhau, nên hàng nút trượt tới chỗ mới thay vì nhảy
  const swap = () => {
    const n = ++turn, calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (!ready || calm) { info(); return play(0); } $('lI').classList.add('off');
    setTimeout(() => {
      if (n !== turn) return; const b = document.querySelector('.lb'), y = b.getBoundingClientRect().top; info(); const dy = y - b.getBoundingClientRect().top; $('lI').classList.remove('off'); play(90);
      if (dy) b.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,0,.1,1)' });
    }, 180);
  };
  const near = id => { const i = ids.indexOf(id); if (id !== 'all') for (const k of [ids[i + 1], ids[i - 1]]) if (k) warm(k); };
  for (const [i, id] of ids.entries()) {
    const l = document.createElement('label'), r = document.createElement('input'), dot = document.createElement('i'), n = document.createElement('span');
    r.type = 'radio'; r.name = 'lp'; r.value = id; r.checked = id === at; n.textContent = who(id).short || who(id).vi; if (id === 'all') dot.className = 'sys';
    dot.style.setProperty('--s', (id === 'all' ? 30 : Math.round(11 + 23 * (BODY[id].R / 71492) ** .42)) + 'px'); dot.style.setProperty('--c', who(id).col); dot.style.setProperty('--i', i); if (GLOBES.includes(id)) { dot.classList.add('pic'); dot.style.setProperty('--g', GLOBES.indexOf(id)); if (id === 'bennu' || id === 'cg67p') dot.style.background = 'none'; }
    r.onchange = () => { at = id; swap(); mark(); if (ready) { show(id); const n = turn; setTimeout(() => n === turn && isOpen() && near(id), 1800); } l.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); };
    pickers[id] = () => { r.checked = true; r.onchange(); };
    l.onpointerenter = () => { if (ready) { warm(id); hot(id); } }; l.onpointerleave = () => hot(null);
    l.append(r, dot, n); list.append(l);
  }
  // Chuột trái hoặc một ngón: xoay hành tinh. Chuột phải hoặc hai ngón: bay vòng quanh. Chuột trái trên chữ thì để bôi đen, chuột phải bấm mà không kéo thì vẫn hiện menu của trình duyệt
  box.addEventListener('contextmenu', e => { if (moved > 4) e.preventDefault(); });
  let from = null, moved = 0, orbit = false;
  box.addEventListener('pointerdown', e => { if (from && e.pointerType === 'touch') { orbit = true; return; } moved = 0; if (!ready || from || e.button === 1 || e.target.closest('button,label') || e.pointerType === 'mouse' && !e.button && e.target.closest('h1,h2,p,dl')) return; from = [e.pointerId, e.clientX, e.clientY]; orbit = e.button === 2; box.setPointerCapture(e.pointerId); drag(0, 0, 'down'); });
  box.addEventListener('pointermove', e => { if (from?.[0] !== e.pointerId) return; const dx = e.clientX - from[1], dy = e.clientY - from[2]; from[1] = e.clientX; from[2] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 4) { box.classList.add('drag'); drag(dx, dy, 'move', e.clientX, e.clientY, orbit); } });
  for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, e => { if (from?.[0] !== e.pointerId) return; from = null; box.classList.remove('drag'); drag(0, 0, 'up'); });
  // Toàn hệ: bấm thẳng vào hành tinh để bay tới
  const over = e => ready && at === 'all' && !e.target.closest('button,label') ? hit(e.clientX, e.clientY) : null;
  box.addEventListener('pointermove', e => { if (from || at !== 'all' || e.target.closest('label')) { box.style.cursor = ''; return; } const id = over(e); hot(id); if (id) warm(id); box.style.cursor = id ? 'pointer' : ''; });
  box.addEventListener('click', e => { if (moved > 4) return; const id = over(e); if (id) { box.style.cursor = ''; pickers[id](); } });
  const next = events.filter(e => e.t && new Date(e.t) > Date.now()).sort((a, b) => new Date(a.top || a.t) - new Date(b.top || b.t))[0];
  if (next) { $('lEv').hidden = false; $('lEv').lastElementChild.textContent = next.name + ' ở ' + next.where + ', ' + dayMonth.format(new Date(next.t)); }
  // Rời trang mở đầu. Xuống mặt đất thì đợi màn "Đang hạ cánh" phủ kín rồi mới đổi giao diện bên dưới
  // Mỗi lần rời đi thêm một mốc vào lịch sử trình duyệt, nên nút Quay lại (hoặc vuốt về) đưa về đây, nút Tiến tới lại nơi vừa xem
  const close = async (go, again) => {
    if (!ready || busy) return; busy = true; last = go; box.classList.add('out'); await go(() => { leave(); body.remove('home'); box.hidden = true; if (!again) history.pushState({ in: 1 }, ''); });
  };
  if (history.state?.in) history.replaceState(null, '');
  addEventListener('popstate', e => { if (e.state?.in) { if (isOpen() && last) close(last, true); } else home(); });
  $('bHome').onclick = () => history.state?.in ? history.back() : home();
  $('lGo').onclick = () => close(done => at === 'all' ? map(done) : land(at, done)); $('lMap').onclick = () => close(done => map(done)); $('lEv').onclick = () => close(done => event(next, done));
  list.append(ring); info(); const mid = () => { const l = list.querySelector(':checked').parentNode; mark(); list.scrollLeft = l.offsetLeft - (list.clientWidth - l.offsetWidth) / 2; }; mid(); new ResizeObserver(mid).observe(list);
  return {
    get open() { return isOpen(); },
    ready() { ready = true; for (const i of ['lGo', 'lMap', 'lEv']) $(i).disabled = false; info(); play(500); show(at, true); const n = turn; setTimeout(() => n === turn && isOpen() && near(at), 6000); },
    enter() { busy = false; box.classList.remove('out'); box.hidden = false; body.add('home'); this.ready(); },
    skip() { body.remove('home'); box.hidden = true; }
  };
}
