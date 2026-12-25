// Vị trí và hướng của các thiên thể. Mọi vectơ dùng hệ J2000 xích đạo (EQJ), đơn vị km.
// Hành tinh, Mặt Trăng, vệ tinh Galileo: thư viện astronomy-engine.
// Vệ tinh còn lại: quỹ đạo elip có tiến động, khớp với vị trí từ NASA/JPL Horizons giai đoạn 2000-2100.
(function (root) {
  const A = root.Astronomy || require('astronomy-engine');
  const AU = 149597870.7, D = Math.PI / 180;
  // R: bán kính km, p: suất phản chiếu hình học, day: ngày Mặt Trời tính bằng ngày Trái Đất
  const BODY = {
    sun: { vi: 'Mặt Trời', R: 695700, col: '#fff1d6' },
    mercury: { vi: 'Sao Thủy', eng: 'Mercury', R: 2439.7, p: .14, day: 175.94, col: '#a59a90' },
    venus: { vi: 'Sao Kim', eng: 'Venus', R: 6051.8, p: .69, day: 116.75, col: '#efe0bd' },
    earth: { vi: 'Trái Đất', eng: 'Earth', R: 6371, p: .43, day: 1, col: '#8fb4e0' },
    moon: { vi: 'Mặt Trăng', par: 'earth', R: 1737.4, p: .12, day: 29.5306, col: '#cfcac2' },
    mars: { vi: 'Sao Hỏa', eng: 'Mars', R: 3389.5, p: .17, day: 1.027491, col: '#e0926a' },
    phobos: { vi: 'Phobos', par: 'mars', R: 11.1, p: .07, day: .31906, col: '#a08c7a' },
    deimos: { vi: 'Deimos', par: 'mars', R: 6.2, p: .068, day: 1.26476, col: '#b3a28f' },
    jupiter: { vi: 'Sao Mộc', eng: 'Jupiter', R: 71492, p: .54, day: .41358, flat: .935, col: '#e3c9a4' },
    io: { vi: 'Io', par: 'jupiter', R: 1821.6, p: .63, day: 1.7699, col: '#ecd98a' },
    europa: { vi: 'Europa', par: 'jupiter', R: 1560.8, p: .67, day: 3.5541, col: '#e6dccb' },
    ganymede: { vi: 'Ganymede', par: 'jupiter', R: 2634.1, p: .43, day: 7.1664, col: '#c2b6a5' },
    callisto: { vi: 'Callisto', par: 'jupiter', R: 2410.3, p: .17, day: 16.7536, col: '#96897b' },
    saturn: { vi: 'Sao Thổ', eng: 'Saturn', R: 60268, p: .5, day: .44403, flat: .902, col: '#ecd9ab' },
    enceladus: { vi: 'Enceladus', par: 'saturn', R: 252.1, p: 1.3, day: 1.3704, col: '#f4f5f5' },
    rhea: { vi: 'Rhea', par: 'saturn', R: 763.8, p: .95, day: 4.5201, col: '#d8d6d2' },
    titan: { vi: 'Titan', par: 'saturn', R: 2574.7, p: .22, day: 15.969, col: '#e2a757' },
    uranus: { vi: 'Sao Thiên Vương', eng: 'Uranus', R: 25559, p: .49, day: .71832, flat: .977, col: '#bfe3e6' },
    titania: { vi: 'Titania', par: 'uranus', R: 788.4, p: .35, day: 8.7083, col: '#b9aea6' },
    neptune: { vi: 'Sao Hải Vương', eng: 'Neptune', R: 24764, p: .44, day: .66526, flat: .983, col: '#8fb6e8' },
    triton: { vi: 'Triton', par: 'neptune', R: 1353.4, p: .72, day: 5.8769, col: '#dfcdc4' },
    pluto: { vi: 'Sao Diêm Vương', eng: 'Pluto', R: 1188.3, p: .52, day: 6.3876, col: '#dcc3a6' },
    charon: { vi: 'Charon', par: 'pluto', R: 606, p: .37, day: 6.3876, col: '#a8a29c' },
    // thêm vào cuối, đừng chen lên trên: thứ tự ở đây quyết định hình dạng địa hình trong app.js
    mimas: { vi: 'Mimas', par: 'saturn', R: 198.8, p: .6, day: .942504, col: '#d3d1cd' },
    tethys: { vi: 'Tethys', par: 'saturn', R: 536.3, p: .8, day: 1.8881, col: '#e6e4df' },
    dione: { vi: 'Dione', par: 'saturn', R: 562.5, p: .6, day: 2.7376, col: '#dcdad5' },
    iapetus: { vi: 'Iapetus', par: 'saturn', R: 734.5, p: .6, day: 79.911, col: '#b5a58e' },
    miranda: { vi: 'Miranda', par: 'uranus', R: 235.8, p: .27, day: 1.41354, col: '#bdbab6' },
    ariel: { vi: 'Ariel', par: 'uranus', R: 578.9, p: .34, day: 2.520586, col: '#cbc6bf' },
    umbriel: { vi: 'Umbriel', par: 'uranus', R: 584.7, p: .18, day: 4.144736, col: '#8b8885' },
    oberon: { vi: 'Oberon', par: 'uranus', R: 761.4, p: .24, day: 13.46914, col: '#ada198' },
    proteus: { vi: 'Proteus', par: 'neptune', R: 208, p: .06, day: 1.122336, col: '#817c78' },
    // minor: chỉ có trên Bản đồ hệ, quỹ đạo nằm trong minor.js
    ceres: { vi: 'Ceres', minor: 1, R: 469.7, p: .09, day: .3781, spin: 9.074, col: '#a8a29a' },
    haumea: { vi: 'Haumea', minor: 1, R: 780, p: .51, spin: 3.915, col: '#dfe4e8' },
    makemake: { vi: 'Makemake', minor: 1, R: 715, p: .81, spin: 22.83, col: '#d9a27c' },
    eris: { vi: 'Eris', minor: 1, R: 1163, p: .96, spin: 378.9, col: '#e8e6e2' },
    halley: { vi: 'Sao chổi Halley', minor: 1, comet: 1, R: 5.5, p: .04, col: '#bfe6ea' },
    encke: { vi: 'Sao chổi Encke', minor: 1, comet: 1, R: 2.4, p: .05, col: '#bfe6ea' },
    cg67p: { vi: 'Sao chổi 67P', minor: 1, comet: 1, R: 1.7, p: .06, day: .5023, spin: 12.055, col: '#bfe6ea' },
    swift: { vi: 'Sao chổi Swift-Tuttle', minor: 1, comet: 1, R: 13, p: .04, col: '#bfe6ea' },
    tempel: { vi: 'Sao chổi Tempel-Tuttle', minor: 1, comet: 1, R: 1.8, p: .06, col: '#bfe6ea' },
    // craft: tàu vũ trụ, quỹ đạo nằm trong craft.js
    voyager1: { vi: 'Voyager 1', minor: 1, craft: 1, R: .005, p: .3, col: '#ffd36b' },
    voyager2: { vi: 'Voyager 2', minor: 1, craft: 1, R: .005, p: .3, col: '#ffd36b' },
    newhorizons: { vi: 'New Horizons', minor: 1, craft: 1, R: .002, p: .3, col: '#ffd36b' },
    // ast: tiểu hành tinh, hình dạng thật nằm trong models/. pole: cực bắc [xích kinh, xích vĩ], spin: giờ mỗi vòng tự quay
    vesta: { vi: 'Vesta', minor: 1, ast: 1, R: 261.4, p: .42, col: '#b9b2a6', pole: [309.03, 42.23], spin: 5.342 },
    eros: { vi: 'Eros', minor: 1, ast: 1, R: 8.42, p: .25, col: '#b59a7c', pole: [11.35, 17.22], spin: 5.27 },
    itokawa: { vi: 'Itokawa', minor: 1, ast: 1, R: .165, p: .29, col: '#a89a88', pole: [90.53, -66.3], spin: 12.132 },
    bennu: { vi: 'Bennu', minor: 1, ast: 1, R: .245, p: .044, col: '#8d8f93', pole: [85.46, -60.36], day: .1790, spin: 4.296 },
    apophis: { vi: 'Apophis', minor: 1, ast: 1, R: .17, p: .35, col: '#c9b9a4', H: 19.09, spin: 30.56 }
  };
  // Góc tính bằng độ, tốc độ bằng độ/ngày, mốc T0. Mặt phẳng tham chiếu có cực (ra, dec), quỹ đạo tiến động quanh cực này.
  // [ra, dec, i, e, Ω, Ω', ϖ, ϖ', λ, λ', gia tốc của λ (độ/thế kỷ²), a km, ...dao động dài hạn của λ: [sin, cos, tốc độ rad/ngày]]
  const T0 = 2461396.5 - 2451545;
  const EL = {
    phobos: [317.61651, 52.86226, 1.07485, 0.0151247, 196.0512, -0.435791263, 352.87, 0.435184114, 270.2648, 1128.844942198, 12.59807, 9374.9],
    deimos: [316.60447, 53.4995, -1.79082, 0.0002696, 56.4866, -0.018073052, 66.4798, 0.017930065, 91.7775, 285.161887185, 0.0043, 23457.5, [-0.2651, 0.0586, 0.00031576], [0.0177, -0.0151, 0.00914632]],
    enceladus: [40.56365, 83.53493, 0.00826, 0.0047379, 195.8515, -0.416912694, 261.0479, 0.337961705, 85.5786, 262.73189764, 0.03443, 238035.8, [-0.158, -0.2073, 0.0015571], [0.0837, -0.1687, 0.00442811]],
    rhea: [40.26136, 83.54816, -0.33237, 0.0009526, 259.9892, -0.027526085, 219.429, 0.001331916, 318.9895, 79.690045662, -0.02305, 527067.7],
    titan: [36.149, 83.98097, 0.33533, 0.0287052, 15.6406, -0.001323367, 222.3741, 0.001416127, 309.0554, 22.576976301, -0.01475, 1221864.8],
    titania: [78.70872, 18.80549, -3.91826, 0.0008545, 160.006, 0.000066796, 272.3093, 0.008427548, 134.6206, 41.351415091, -0.00508, 436280.9],
    triton: [299.3895, 43.39953, 156.88719, 0.0001265, 191.9553, 0.00143743, 294.1866, 0.003992116, 20.5594, 61.260135454, 0.00382, 354759.1],
    charon: [133.11105, -5.93835, -0.32231, 0.0001609, 161.6331, 0.000024095, 155.3955, 0.000001497, 79.6036, 56.362530652, -0.01441, 19595.8],
    mimas: [40.56731, 83.53475, 1.57156, 0.0196616, 46.4796, -0.999500699, 286.1613, 1.000919235, 299.1167, 381.994495578, 0.00052, 185535.8, [6.1237, -42.9947, 0.0002435], [-0.2982, 0.6471, 0.0007301], [-0.0367, 0.0007, 0.00048942]],
    tethys: [40.55374, 83.53544, 1.09115, 0.0001369, 110.7639, -0.197848426, 95.2287, 0.197913055, 8.9066, 190.697910236, -0.0299, 294673.2, [-0.2922, 2.0689, 0.00024361], [0.0148, -0.0305, 0.00072989]],
    dione: [40.51415, 83.53749, 0.02787, 0.0021977, 181.1737, -0.08416851, 324.6573, 0.084255846, 353.3575, 131.534930488, -0.01685, 377415.2, [0.0126, 0.0167, 0.00155742]],
    iapetus: [257.79576, 78.94388, 13.44711, 0.0285181, 103.2073, -0.000176126, 24.4401, 0.000254701, 296.1721, 4.537943716, -0.15216, 3560845.1, [-0.0196, 0.0612, 0.00058362]],
    miranda: [77.31258, 15.17075, 4.4269, 0.0013619, 274.9543, -0.055413254, 76.4071, 0.054807131, 213.7318, 254.69065859, -0.2747, 129848.1, [1.405, 0.296, 0.00137065], [0.1618, 0.0705, 0.00274182]],
    ariel: [77.31929, 15.16279, -0.01732, 0.0012468, 334.4931, -0.010458567, 249.7512, 0.017367297, 108.522, 142.835647809, -0.28421, 190929.4, [-0.0956, -0.0205, 0.00136997]],
    umbriel: [77.32573, 15.15526, 0.06689, 0.0036819, 117.7849, -0.007553162, 68.9233, 0.00792909, 319.9564, 86.868873718, -0.02076, 265981.2, [0.0323, 0.0074, 0.00137004]],
    oberon: [77.35231, 15.0688, 0.08751, 0.0017847, 24.8908, -0.003859241, 194.7875, 0.002820279, 256.5567, 26.739482461, 0.0121, 583448.5],
    proteus: [299.41666, 43.36366, 0.94519, 0.0004903, 11.3727, 0.001457575, 56.218, 0.077039809, 216.7231, 320.765634471, 0.00141, 117647]
  };
  // Kinh độ trung bình (độ, chiều đông) của điểm nằm ngay dưới hành tinh mẹ, đo từ mô hình quay trong Horizons
  const FACE = { deimos: .010, mimas: 2.95, ariel: .57, umbriel: .59, oberon: .64, io: -.350, europa: -1.518, enceladus: -4.136, tethys: -.760, dione: -.740, rhea: -2.785, titan: 2.067, iapetus: -2.699, titania: 1.035, triton: 2.793 };
  // Quay ngược chiều: cực bắc theo quy ước IAU nằm ngược phía với trục quay
  const RETRO = { miranda: 1, ariel: 1, umbriel: 1, titania: 1, oberon: 1, triton: 1 };
  const GMJ = 126686534 * 86400 ** 2;                         // GM Sao Mộc, km³/ngày²
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => mul(a, 1 / len(a));
  const km = v => [v.x * AU, v.y * AU, v.z * AU];

  function kepler(id, tt) {
    const [ra, dec, inc, e, O0, O1, w0, w1, l0, l1, l2, a, ...osc] = EL[id], d = tt - T0, c = d / 36525;
    let L = l0 + l1 * d + l2 * c * c; for (const [s, k, f] of osc) L += s * Math.sin(f * d) + k * Math.cos(f * d);
    const O = (O0 + O1 * d) * D, w = (w0 + w1 * d) * D - O, i = inc * D, M = L * D - O - w;
    let E = M; for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const X = a * (Math.cos(E) - e), Y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
    const P = [cO * cw - sO * sw * ci, sO * cw + cO * sw * ci, sw * si], Q = [-cO * sw - sO * cw * ci, -sO * sw + cO * cw * ci, cw * si];
    // từ mặt phẳng tham chiếu sang J2000 xích đạo
    const cr = Math.cos(ra * D), sr = Math.sin(ra * D), cd = Math.cos(dec * D), sd = Math.sin(dec * D), ax = [-sr, cr, 0], az = [cd * cr, cd * sr, sd], ay = cross(az, ax);
    const out = v => add(add(mul(ax, v[0]), mul(ay, v[1])), mul(az, v[2]));
    return { r: out(add(mul(P, X), mul(Q, Y))), n: out([sO * si, -cO * si, ci]), lib: Math.atan2(Y, X) - Math.atan2(Math.sin(M), Math.cos(M)) };
  }
  // Độ lệch giữa vị trí thật và vị trí trung bình trên quỹ đạo, tính từ vị trí r (km) và vận tốc v (km/ngày)
  function offset(r, v, gm) {
    const d = len(r), ev = sub(mul(r, dot(v, v) / gm - 1 / d), mul(v, dot(r, v) / gm)), e = len(ev), n = unit(cross(r, v));
    const f = Math.atan2(dot(n, cross(ev, r)), dot(ev, r)), E = 2 * Math.atan(Math.sqrt((1 - e) / (1 + e)) * Math.tan(f / 2));
    return f - (E - e * Math.sin(E));
  }

  // Hành tinh lùn, sao chổi: trộn hai quỹ đạo elip của hai mốc gần nhất
  const MIN = root.MINOR, OB = 23.4392911 * D;
  function minorAt(id, jd) { const el = MIN.el[id], k = (jd - MIN.t0) / MIN.step, i = Math.min(el.length - 2, Math.max(0, Math.floor(k))); return { el, i, f: MIN.flip?.[id] && Math.floor((MIN.flip[id] - MIN.t0) / MIN.step) === i ? +(jd > MIN.flip[id]) : Math.min(1, Math.max(0, k - i)) }; }
  function conic([a, e, inc, O, w], E) {
    const X = a * (Math.cos(E) - e), Y = a * Math.sqrt(1 - e * e) * Math.sin(E), cw = Math.cos(w * D), sw = Math.sin(w * D), cO = Math.cos(O * D), sO = Math.sin(O * D), ci = Math.cos(inc * D), si = Math.sin(inc * D);
    const u = X * cw - Y * sw, v = X * sw + Y * cw, x = u * cO - v * ci * sO, y = u * sO + v * ci * cO, z = v * si;
    return [x * AU, (y * Math.cos(OB) - z * Math.sin(OB)) * AU, (y * Math.sin(OB) + z * Math.cos(OB)) * AU];
  }
  const rate = a => .9856076686 / Math.pow(a, 1.5);            // độ/ngày
  function minorPos(id, jd) {
    const { el, i, f } = minorAt(id, jd), one = k => {
      const q = el[k], e = q[1], M = ((q[5] + rate(q[0]) * (jd - MIN.t0 - k * MIN.step)) % 360 + 540) % 360 - 180, m = M * D;
      let E = m + .85 * e * Math.sign(m); for (let n = 0; n < 12; n++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
      return conic(q, E);
    };
    return add(mul(one(i), 1 - f), mul(one(i + 1), f));
  }
  // Thông tin quỹ đạo tại thời điểm jd: đường đi, chu kỳ (năm), lần tới gần Mặt Trời nhất
  function minorOrbit(id, jd) {
    const { el, i, f } = minorAt(id, jd), k = f < .5 ? i : i + 1, q = el[k], n = rate(q[0]), M = ((q[5] + n * (jd - MIN.t0 - k * MIN.step)) % 360 + 360) % 360;
    let next = jd + (360 - M) / n; const m2 = minorAt(id, next), k2 = m2.f < .5 ? m2.i : m2.i + 1, q2 = el[k2], M2 = q2[5] + rate(q2[0]) * (next - MIN.t0 - k2 * MIN.step);
    next -= (M2 - 360 * Math.round(M2 / 360)) / rate(q2[0]);
    return { path: count => Array.from({ length: count + 1 }, (_, j) => conic(q, j / count * 2 * Math.PI)), years: 360 / n / 365.25, next, q: q[0] * (1 - q[1]), Q: q[0] * (1 + q[1]) };
  }

  // Tàu vũ trụ: nội suy Hermite giữa hai mốc, ngoài khoảng dữ liệu thì coi như bay thẳng đều. Trả về vị trí (km) và vận tốc (km/ngày)
  const CRAFT = root.CRAFT;
  function craftAt(id, jd, a = CRAFT[id]) {
    const n = a.length - 1, end = jd <= a[0][0] ? a[0] : jd >= a[n][0] ? a[n] : null;
    if (end) { const v = end.slice(4, 7); return { r: add(end.slice(1, 4), mul(v, jd - end[0])), v, out: true }; }
    let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; a[m][0] <= jd ? lo = m : hi = m; }
    const p = a[lo], q = a[hi], h = q[0] - p[0], s = (jd - p[0]) / h, s2 = s * s, s3 = s2 * s, r = [], v = [];
    for (let k = 1; k < 4; k++) {
      r.push((2 * s3 - 3 * s2 + 1) * p[k] + (s3 - 2 * s2 + s) * h * p[k + 3] + (3 * s2 - 2 * s3) * q[k] + (s3 - s2) * h * q[k + 3]);
      v.push((6 * s2 - 6 * s) / h * (p[k] - q[k]) + (3 * s2 - 4 * s + 1) * p[k + 3] + (3 * s2 - 2 * s) * q[k + 3]);
    }
    return { r, v };
  }

  // Vị trí nhật tâm của mọi thiên thể + trục quay
  function state(date) {
    const t = A.MakeTime(date), pos = { sun: [0, 0, 0] }, nrm = {}, lib = {};
    for (const id in BODY) if (BODY[id].eng) pos[id] = km(A.HelioVector(BODY[id].eng, t));
    if (MIN) for (const id in MIN.el) { const jd = t.tt + 2451545, a = MIN.near?.[id]; pos[id] = a && jd > a[0][0] && jd < a.at(-1)[0] ? add(pos.earth, craftAt(id, jd, a).r) : minorPos(id, jd); }
    if (CRAFT) for (const id in CRAFT) {
      const c = craftAt(id, t.tt + 2451545), par = BODY[id].par;
      pos[id] = !par ? c.r : add(pos[par], c.r);
    }
    pos.moon = add(pos.earth, km(A.GeoMoon(t)));
    const j = A.JupiterMoons(t);
    for (const id of ['io', 'europa', 'ganymede', 'callisto']) {
      const s = j[id]; pos[id] = add(pos.jupiter, km(s)); nrm[id] = unit(cross([s.x, s.y, s.z], [s.vx, s.vy, s.vz]));
      lib[id] = offset(km(s), mul([s.vx, s.vy, s.vz], AU), GMJ);
    }
    for (const id in EL) { const k = kepler(id, t.tt); pos[id] = add(pos[BODY[id].par], k.r); nrm[id] = k.n; lib[id] = k.lib; }
    return { t, pos, nrm, lib };
  }

  // Khung gắn với thiên thể: x = kinh tuyến gốc, n = cực bắc, y = n × x (kinh độ đông tăng theo y)
  function frame(id, s) {
    let n, x;
    if (BODY[id].pole) { const [a, d] = BODY[id].pole.map(v => v * D), n = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], x = [-Math.sin(a), Math.cos(a), 0]; return { x, y: cross(n, x), n }; }
    if (BODY[id].minor) return { x: [1, 0, 0], y: [0, Math.cos(OB), Math.sin(OB)], n: [0, -Math.sin(OB), Math.cos(OB)] };
    if (s.nrm[id]) {                                          // vệ tinh khóa thủy triều: quay đều, nên hành tinh mẹ hơi đung đưa quanh một điểm cố định trên trời
      const g = RETRO[id] ? -1 : 1; n = mul(s.nrm[id], g); const r = unit(sub(s.pos[BODY[id].par], s.pos[id]));
      const p = unit(sub(r, mul(n, dot(r, n)))), k = -((FACE[id] || 0) * D + g * s.lib[id]);
      x = add(mul(p, Math.cos(k)), mul(cross(n, p), Math.sin(k)));
    } else {
      const a = A.RotationAxis(id === 'moon' ? 'Moon' : id === 'sun' ? 'Sun' : BODY[id].eng, s.t);
      n = [a.north.x, a.north.y, a.north.z];
      if (id === 'earth') {                                    // cực Trái Đất gần trùng cực J2000 nên xích kinh của cực không ổn định: lấy thẳng hướng kinh tuyến Greenwich
        const g = A.ObserverVector(s.t, new A.Observer(0, 0, 0), false), v = [g.x, g.y, g.z];
        x = unit(sub(v, mul(n, dot(v, n))));
      } else {
        const ra = a.ra * 15 * D, W = a.spin * D, q = [-Math.sin(ra), Math.cos(ra), 0];
        x = add(mul(q, Math.cos(W)), mul(cross(n, q), Math.sin(W)));
      }
    }
    return { x, y: cross(n, x), n };
  }

  // Sao chổi, tiểu hành tinh có chỗ đáp: [xích kinh, xích vĩ của cực bắc, góc kinh tuyến gốc lúc J2000, độ mỗi ngày]. Chỉ dùng cho người đứng trên mặt đất
  // 67P: chu kỳ 12,055 giờ đo sau tháng 8/2015; từ đó tới nay sao chổi đã đổi nhịp quay thêm nên giờ trong ngày chỉ là ước chừng, còn mùa thì đúng
  // Ceres: theo Hội Thiên văn Quốc tế, đo bằng tàu Dawn
  // Bennu: số cuối là độ/ngày², vì nắng làm nó quay nhanh dần (bennu_v17.tpc của nhóm OSIRIS-REx)
  const ROT = { cg67p: [69.54, 64.11, 114.69, 716.71506], bennu: [85.45864, -60.36468, 150.48977, 2011.143058731885, 2e-6], ceres: [291.418, 66.764, 170.65, 952.1532] };
  function quay(id, s) {
    const [a, d, w0, w1, w2 = 0] = ROT[id], ra = a * D, de = d * D, W = (w0 + (w1 + w2 * s.t.tt) * s.t.tt) % 360 * D, n = [Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)], q = [-Math.sin(ra), Math.cos(ra), 0], x = add(mul(q, Math.cos(W)), mul(cross(n, q), Math.sin(W)));
    return { x, y: cross(n, x), n };
  }

  // Người quan sát tại vĩ độ, kinh độ đông (độ)
  function observer(id, lat, lon, s) {
    const f = ROT[id] ? quay(id, s) : frame(id, s), c = Math.cos(lat * D);
    const up = add(add(mul(f.x, c * Math.cos(lon * D)), mul(f.y, c * Math.sin(lon * D))), mul(f.n, Math.sin(lat * D)));
    const east = unit(cross(f.n, up)), north = cross(up, east);
    if (id === 'earth') {                                      // Trái Đất hơi dẹt: chỗ đứng tính theo WGS84, cần cho giờ nhật thực
      const sn = Math.sin(lat * D), N = 6378.137 / Math.sqrt(1 - .00669438 * sn * sn), p = add(add(mul(f.x, N * c * Math.cos(lon * D)), mul(f.y, N * c * Math.sin(lon * D))), mul(f.n, N * .99330562 * sn));
      return { id, f, up, east, north, pos: add(s.pos[id], p) };
    }
    return { id, f, up, east, north, pos: add(s.pos[id], mul(up, BODY[id].R)) };
  }
  const ECN = [0, -Math.sin(OB), Math.cos(OB)];
  // Đổi vectơ EQJ sang hệ cảnh: x = đông, y = lên, z = nam
  const toLocal = (o, v) => [dot(v, o.east), dot(v, o.up), -dot(v, o.north)];
  function look(o, s, id) {
    let w = sub(s.pos[id], o.pos); if (id === 'sun' && (o.id === 'earth' || o.id === 'moon')) w = sub(w, mul(cross(ECN, w), 9.94e-5));      // quang sai: Mặt Trời trông lệch 20,5″ về phía tây
    const v = toLocal(o, w), d = len(v);
    return { v, d, u: mul(v, 1 / d), alt: Math.asin(v[1] / d) / D, az: (Math.atan2(v[0], -v[2]) / D + 360) % 360, ang: 2 * Math.asin(Math.min(1, BODY[id].R / d)) / D };
  }
  // Chu kỳ quay quanh hành tinh mẹ, ngày Trái Đất
  const period = id => EL[id] ? 360 / EL[id][9] : { moon: 27.3217, io: 1.76914, europa: 3.55118, ganymede: 7.15455, callisto: 16.689 }[id];
  root.Eph = { BODY, spin: (id, s) => ROT[id] && quay(id, s), period, minorPos, minorOrbit, craftAt, AU, D, state, frame, observer, toLocal, look, V: { add, sub, mul, dot, cross, len, unit } };
})(typeof window === 'undefined' ? globalThis : window);
