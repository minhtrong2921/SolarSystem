// Nhiệt độ theo thời gian. Mọi hàm trả về °C.
// Sao Hỏa: số đo của tàu Curiosity (REMS). Trái Đất: dữ liệu thời tiết Open-Meteo. Nơi khác: tính từ số đo đã công bố, khoảng cách Mặt Trời và giờ địa phương
const D = Math.PI / 180, K = 273.15, wrap = x => ((x + 540) % 360 + 360) % 360 - 180;
// Có khí quyển dày hoặc băng nitơ: gần như không đổi ngày đêm. [°C, nơi đo]
const FLAT = { sun: [5500, 'bề mặt'], venus: [464, 'mặt đất'], titan: [-179, 'mặt đất'], triton: [-235, 'mặt đất'], jupiter: [-108, 'tầng mây 1 bar'], saturn: [-139, 'tầng mây 1 bar'], uranus: [-197, 'tầng mây 1 bar'], neptune: [-201, 'tầng mây 1 bar'] };
// Không khí quá loãng: [nóng nhất giữa trưa (K), ở khoảng cách Mặt Trời (AU), ban đêm (K), số giờ địa phương chậm hơn giữa trưa]
const BARE = {
  mercury: [624, .387, 100, 0], moon: [392, 1, 95, 0], phobos: [269, 1.52, 161, .5], deimos: [269, 1.52, 161, .5], io: [128, 5.2, 90, 1], europa: [130, 5.2, 84, 1], ganymede: [152, 5.2, 88, .7], callisto: [160, 5.2, 80, .7],
  mimas: [90, 9.5, 60, 1.5], enceladus: [80, 9.5, 52, 1], tethys: [88, 9.5, 58, 1.5], dione: [90, 9.5, 58, 1], rhea: [99, 9.5, 53, 1], iapetus: [125, 9.5, 50, .3], miranda: [86, 19.2, 50, 1], ariel: [84, 19.2, 50, 1], umbriel: [86, 19.2, 50, 1], titania: [89, 19.2, 52, 1], oberon: [89, 19.2, 52, 1],
  proteus: [60, 30, 40, 1], pluto: [55, 33, 38, 1], charon: [60, 33, 40, 1], ceres: [235, 2.77, 135, .7],
  bennu: [355, .95, 200, 1],      // OTES trên OSIRIS-REx đo 230–330 K, gần cận nhật nóng hơn nữa
  cg67p: [230, 3.4, 90, .2]      // Rosetta đo: nóng nhất khoảng 230 K khi cách Mặt Trời 3,4 AU (VIRTIS), chỗ khuất nắng 90–130 K (Philae)
};
const HCM = [[22, 22.5, 24.5, 26, 26, 25, 25, 25, 25, 24.5, 23.5, 22.5], [31.5, 32.5, 34, 34.5, 34, 33, 32, 32, 32, 32, 31.5, 31]];      // trung bình tháng, dùng khi không tra được
const curve = h => { const x = ((h - 5.5) % 24 + 24) % 24; return x < 9 ? .5 - .5 * Math.cos(Math.PI * x / 9) : (.5 + .5 * Math.cos(Math.PI * (x - 9) / 15)) ** 1.5; };      // lạnh nhất lúc 5h30, nóng nhất lúc 14h30

export function makeTemp({ Eph, BODY, V, AU }) {
  let mars = null, wx = null, busy = false, next = 0, bad = false;
  fetch('textures/mars-temp.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => mars = new Int8Array(b)).catch(e => console.warn('Không tải được nhiệt độ Sao Hỏa:', e));
  const marsLs = ms => { const j = ms / 864e5 + 2440587.5 - 2451545, M = (19.3871 + .52402073 * j) * D; return ((270.3871 + .524038496 * j + (10.691 + 3e-7 * j) * Math.sin(M) + .623 * Math.sin(2 * M) + .05 * Math.sin(3 * M) + .005 * Math.sin(4 * M)) % 360 + 360) % 360; };
  function marsDay(ms) {
    if (!mars) return null; const i = Math.floor(ms / 864e5) - Date.UTC(2012, 7, 7) / 864e5, k = 72 + i * 2; if (i >= 0 && k + 1 < mars.length && mars[k] !== 127) return { lo: mars[k], hi: mars[k + 1], src: 'Curiosity đo' };
    const x = marsLs(ms) / 10 - .5, a = (Math.floor(x) + 36) % 36, b = (a + 1) % 36, f = x - Math.floor(x), g = q => Math.round(mars[a * 2 + q] * (1 - f) + mars[b * 2 + q] * f); return { lo: g(0), hi: g(1), src: 'trung bình mùa' };
  }
  // Trái Đất: tải khoảng một tháng quanh thời điểm đang xem. Chỉ gửi tọa độ chỗ đứng trong app, không gửi vị trí của người dùng
  function earth(ms, site) {
    const t = ms / 1000; if (wx && wx.k === site.lat && t >= wx.t[0] && t < wx.t.at(-1)) { const i = Math.floor((t - wx.t[0]) / 3600), a = wx.v[i], b = wx.v[i + 1], f = (t - wx.t[i]) / 3600; if (a != null && b != null) return { c: a * (1 - f) + b * f, src: 'dữ liệu thời tiết' }; }
    const now = Date.now(), old = now - ms > 80 * 864e5; if (!busy && !bad && now > next && ms > Date.UTC(1940, 1, 1) && ms < now + 14 * 864e5) {
      busy = true; next = now + 3000; const key = site.lat; const day = x => new Date(x).toISOString().slice(0, 10), q = `latitude=${site.lat}&longitude=${site.lon}&hourly=temperature_2m&timeformat=unixtime&timezone=GMT`;
      fetch(old ? `https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${day(ms - 15 * 864e5)}&end_date=${day(ms + 15 * 864e5)}` : `https://api.open-meteo.com/v1/forecast?${q}&past_days=92&forecast_days=16`)
        .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => { wx = { k: key, t: j.hourly.time, v: j.hourly.temperature_2m }; }).catch(e => { next = Date.now() + 60000; console.warn('Không tải được thời tiết:', e); }).finally(() => busy = false);
    }
    const d = new Date(ms), m = d.getUTCMonth(), h = d.getUTCHours() + d.getUTCMinutes() / 60 + site.lon / 15; const T = site.clim || HCM; return { c: T[0][m] + (T[1][m] - T[0][m]) * curve(h), src: 'trung bình tháng' };
  }
  const au = (id, E) => V.len(V.sub(E.pos.sun, E.pos[id])) / AU, bare = (id, E, cos) => { const [hot, r0, cold] = BARE[id], r = au(id, E); return (cold ** 4 + (hot ** 4 - cold ** 4) * (r0 / r) ** 2 * Math.max(0, cos)) ** .25 - K; };
  function sun(id, lat, lon, E) {                 // giờ mặt trời địa phương và vĩ độ Mặt Trời đang chiếu thẳng
    const f = Eph.spin(id, E) || Eph.frame(id, E), u = V.unit(V.sub(E.pos.sun, E.pos[id])), dec = Math.asin(Math.max(-1, Math.min(1, V.dot(u, f.n)))), at = Math.atan2(V.dot(u, f.y), V.dot(u, f.x)) / D, ha = wrap(lon - at) * (/venus|uranus/.test(id) ? -1 : 1);
    return { h: 12 + ha / 15, cos: x => Math.sin(lat * D) * Math.sin(dec) + Math.cos(lat * D) * Math.cos(dec) * Math.cos((ha - x * 15) * D) };
  }
  // Tại một điểm: { c: °C, what: đo ở đâu, src: nguồn }
  function here(id, site, ms, E) {
    if (id === 'earth') return { ...earth(ms, site), what: 'Không khí' };
    if (id === 'mars') { const d = marsDay(ms); return d && { c: d.lo + (d.hi - d.lo) * curve(sun(id, site.lat, site.lon, E).h), what: Math.abs(site.lon - 137.44) < 1 ? 'Không khí' : 'Không khí ở hố Gale', src: d.src + ', ước tính theo giờ' }; }
    if (FLAT[id]) return { c: id === 'venus' ? 457 : FLAT[id][0], what: FLAT[id][1] === 'mặt đất' ? 'Mặt đất' : 'Tầng mây', src: 'gần như không đổi' };
    if (BARE[id]) return { c: bare(id, E, sun(id, site.lat, site.lon, E).cos(BARE[id][3])), what: 'Mặt đất', src: 'ước tính' }; return null;
  }
  // Cả thiên thể: [nhãn, giá trị]
  const deg = c => (c < 0 ? '−' : '') + Math.abs(Math.round(c)).toLocaleString('vi-VN'), txt = (a, b) => Math.round(a) === Math.round(b) ? deg(a) + ' °C' : deg(a) + ' đến ' + deg(b) + ' °C';
  function whole(id, site, ms, E) {
    if (BODY[id].craft) return null; if (id === 'earth') return [site.place || 'TP. HCM', deg(earth(ms, site).c) + ' °C']; if (id === 'mars') { const d = marsDay(ms); return d && ['Nhiệt độ ở Gale', txt(d.lo, d.hi)]; }
    if (FLAT[id]) return [FLAT[id][1] === 'tầng mây 1 bar' ? 'Tầng mây' : 'Nhiệt độ', deg(FLAT[id][0]) + ' °C']; if (BARE[id]) return ['Nhiệt độ', txt(BARE[id][2] - K, bare(id, E, 1))];
    return ['Nóng nhất (ước tính)', deg(394 * (BODY[id].comet ? .96 : 1 - Math.min(.8, BODY[id].p * .6)) ** .25 / Math.sqrt(au(id, E)) - K) + ' °C'];      // vật nhỏ chưa đo được: cân bằng nhiệt với ánh sáng Mặt Trời
  }
  return { here, whole, deg };
}
