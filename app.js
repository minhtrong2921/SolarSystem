import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { cloudDeck } from './clouds.js';
import { makeAstronaut } from './astronaut.js';
import { makeTemp } from './temp.js';
import { makeApollo17, makeVenera, makeHuygens } from './lander.js';
import { EVENTS } from './events.js';
import { dressAstronaut, dressLander, dressRelic, dressVoyager, dressRover, dressAsteroid, dressComet, loadRocks, loadBoulders } from './models.js';
import { beltAt, beltNear, makeBeltRocks, MAU } from './belt.js';
import { loadCity, makeCity, SHADE } from './city.js';
import { makeGlow } from './glow.js';
import { makeTrail } from './trail.js';
import { makeCoast } from './coast.js';
import { carve } from './bien.js';
import { loadVeg } from './veg.js';
import { loadKit, iceMat, cleft, makeCleft, makeShore, ventShape, makeVent, stoneMat, makeScarp, shadeOnly } from './bang.js';
import { makeFar, farMat, shadowMat } from './rockfar.js';
import { loadPho, phoHeight, phoMat, makeBlocks, sunCell, HZR } from './phobos.js';
import { makeTowers, noTower, CU, CALR } from './callisto.js';
import { loadCg, makeHapi, CG, HZG } from './saochoi.js';
import { loadBe, makeBennu, HZB } from './bennu.js';
import { loadJez, jezMat, makeJez, dressPers } from './jezero.js';
import { makeMeteors } from './meteors.js';
import { makeSky, SKYF } from './sky.js';
import { makeAir, AIRF, HAZE } from './air.js';
import { makeHome } from './home.js';
import { sunMat, sunCorona, sunTick } from './sun.js';
import { makeCursor } from './contro.js';
import { makeRelief, loadSoil, sunSoil, RELIEF, LIGHTS, MATTE, DULL, SOIL } from './relief.js';
import { boulderField } from './boulder.js';
import { quote } from './quotes.js';
const { BODY, AU, D, V } = Eph, $ = i => document.getElementById(i);
const SUN_E = 0.5331;                       // góc nhìn Mặt Trời từ Trái Đất, độ
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const num = (x, d = 0) => x.toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ---------- Nơi hạ cánh ----------
 air: [độ đục, màu thiên đỉnh, màu chân trời, màu quanh Mặt Trời lúc thấp]; g: màu đất [thấp, cao], amp/mt: độ gồ ghề/núi (m)
 so: độ rõ vân đất [hố, gờ, đậm nhạt, sỏi]; rill: 1 thì vẽ rãnh nhỏ dọc sườn; am: hệ số ánh sáng từ trời; hat: ánh sáng mặt đất hắt lên chỗ khuất nắng
 Hành tinh khí không có đất: cloud: màu mây [dải sẫm, dải sáng, đỉnh mây], band: độ rõ của dải, lead: xem trước hoàng hôn bao nhiêu phần ngày, look: hướng nhìn ban đầu [phương vị, độ cao] */
const SITE = {
  mercury: { spot: 'lòng chảo Raditladi, cạnh các hốc trũng sáng màu', lat: 26.5361, lon: 120.5917, focus: 'sun', look: [340, 5], rise: 1, lead: -.05, dem: 'raditladi', pit: .7, peak: 1, dark: '#4a433b', gravel: '#322d28', kp: .5, so: [.9, .7, .75, .35], op: 1, note: 'Núi, hốc trũng và vệt sáng theo ảnh và số đo của tàu MESSENGER (NASA). Độ sâu hốc là ước tính từ bóng nắng; đá, hố nhỏ và chi tiết dưới 14 m là mô phỏng.', g: ['#5c554d', '#6a6259'], stone: ['#6b645b', '#5d5750', '#8a837a'], lum: 1.6, pow: [4.2e-4, 2.5], amp: 14, mt: 500, cr: 1, rock: 500, soil: ['regolith', 'crater'], sunAt: ['down', 11], bld: { n: .2, d: [1, 3.8], hero: [[-5.4, -3, 2.5, 3, 1.1], [6.6, -1.6, 1.5, 0, 2.2], [10, 7.5, 3.4, 5, .7], [-11.5, 10, 2.8, 1, 4], [3.6, 13, 1.3, 2, 5.2], [-3.4, -5.8, .8, 6, 3]] } },
  venus: { spot: 'nơi tàu Venera 13 đáp năm 1982', lat: -7.55, lon: 303.69, focus: 'sun', look: [38, 1], left: 'venera13', haze: 2000, air: [1, '#d3a24a', '#ecca7c', '#f6dc98'], g: ['#5b4c33', '#6f5e40'], bed: '#947f54', stone: ['#7d6c44', '#8f7c4e', '#665738'], plate: ['#85734a', '#9c8855'], slabs: .045, cfa: .045, soil: ['mars', 'rock'], sa: [1, .9, .7, .6], dust: .12, da: { kit: 'kim', mix: [[0, 1, 2, 3, 0, 1, 2, 3], [4, 5, 6, 7, 4, 1, 6, 3], [4, 5, 6, 7, 4, 5, 6, 7]], a: '#8f7a4b', b: '#b8a269', dust: '#54452b', du: .3, lay: .35, fs: 22, near: [11, 7, 3] }, amp: 4, mt: 110, cr: 0, rock: 900, note: 'Nền đá, sỏi và màu đất phỏng theo ảnh các tàu Venera, hình dạng từng chỗ là ngẫu nhiên. Mây dày che kín trời, tắt Khí quyển để nhìn xuyên mây.' },
  earth: { spot: 'bờ sông Sài Gòn ở Thủ Thiêm, TP. Hồ Chí Minh, nhìn sang Quận 1', lat: 10.7737, lon: 106.70945, focus: 'moon', look: [270, 7], city: 1, air: [.45, '#2f6fc4', '#a9cdea', '#ff9a4d'], g: ['#4c5a2b', '#66753a'], amp: 0, mt: 0, cr: 0, rock: 0, note: 'Vị trí và hình dáng nhà, sông, cầu, đường theo bản đồ © OpenStreetMap. Mặt tiền, tàu thuyền, đèn đường, cây cỏ và chiều cao phần lớn nhà thấp là mô phỏng.' },
  moon: { spot: 'thung lũng Taurus–Littrow, nơi Apollo 17 đáp năm 1972', lat: 20.1916, lon: 30.7724, focus: 'earth', look: [207, 12], sunLo: 13, dem: 'apollo17', pit: .5, dark: '#5f5c5b', gravel: '#3a3837', kp: .5, so: [1, .85, .75, .35], op: 1, note: 'Địa hình, vết chân và vết bánh xe theo ảnh vệ tinh LRO của NASA. Tầng đáp và xe tự hành đặt đúng chỗ thật. Đá, hố nhỏ và gờ đất gần chỗ đứng là mô phỏng.', g: ['#676463', '#747170'], stone: ['#6f6c69', '#5b5957', '#96928d'], pow: [4.2e-4, 2.5], amp: 14, mt: 900, cr: 1, rock: 500, soil: ['regolith', 'crater'], sunAt: ['up', 10], bld: { n: .16, d: [1, 4.2], hero: [[-5.2, -2.6, 2.3, 0, 2.1], [5.6, -3, 1.4, 3, 1.2], [-10.5, 9, 3.2, 4, 5], [9.5, 10, 1.7, 1, 2.9], [-3.2, 14, 1.2, 7, .4], [3.1, -5.9, .7, 2, 4]] } },
  mars: { spot: 'nơi tàu Curiosity đáp, miệng hố Gale', lat: -4.5895, lon: 137.4417, focus: 'sun', look: [148, 9], lead: .03, dem: 'gale', gain: 1.15, rill: 1, dark: '#4a3c2e', note: 'Địa hình và vệt đất theo ảnh vệ tinh NASA/USGS, núi lớn là núi Sharp. Đá rải ngẫu nhiên theo mật độ NASA ước tính, gờ đất nhỏ là mô phỏng. Xe Curiosity đặt gần chỗ đáp như năm 2012, xe thật nay đã đi xa.', air: [.72, '#9c8068', '#cbb094', '#b8cadb'], haze: 18000, ev: 1.15, g: ['#8d6f58', '#a78b74'], stone: ['#7a6655', '#8a725e', '#9c8975'], cfa: .05, gravel: '#4e4739', kp: .6, dust: .75, so: [0, 1, .85, .7], amp: 9, mt: 1500, cr: .35, rock: 900, dune: 1, soil: ['mars', 'rock'], sunAt: ['up', 11], bld: { n: .1, d: [.8, 2.4], bury: .34, flat: .8, hero: [[-5.3, -3.2, 1.8, 6, 2.6], [6.2, -2.2, 1.3, 7, .6], [10, 8, 2.4, 4, 1.4], [-12, 12, 2, 6, 5], [3, -5.8, .6, 7, 3]] } },
  deimos: { spot: 'vùng đất tàu Viking 2 chụp gần nhất năm 1977, trên vệ tinh Deimos của Sao Hỏa', lat: 59.133, lon: 339.974, focus: 'mars', start: [-62, 86], look: [178, 5], hi: 5, sunLo: 14, far: 1500, grav: .0024, dem: 'viking', pho: 1, min: 1, hero: [-99, 135], op: 1, gain: 1.05, g: ['#857a6d', '#988c7c'], stone: ['#a5998a', '#c0b3a1', '#80766a'], pow: [3.5e-4, 2.5], da: { kit: 'deimos', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#a3978a', b: '#c6b8a6', dust: '#857a6d', du: .7, lay: 0 }, amp: 12, mt: 300, cr: .5, rock: 260, note: 'Deimos chỉ rộng khoảng 12 km, nhỏ hơn trong hai vệ tinh của Sao Hỏa. Sao Hỏa luôn đứng yên một chỗ trên trời, to gấp hơn 30 lần Mặt Trăng nhìn từ Trái Đất. Hố rộng 100 m trước mặt, dáng đất và các tảng đá lớn dựng từ hai ảnh tàu Viking 2 chụp năm 1977 (khoảng 1 m mỗi điểm), nét nhất từng có của Deimos. Vị trí vùng ảnh trên vệ tinh chỉ gần đúng; đất ngoài vùng ảnh, đá nhỏ và chi tiết dưới 2 m là mô phỏng. Nhảy một cái bay cao khoảng 285 m, hơn 16 phút mới rơi xuống. Đang bay bấm Space lần nữa để phụt khí hạ xuống.' },
  phobos: { spot: 'mép phía tây hố Stickney, hố va chạm rộng 9 km trên vệ tinh Phobos của Sao Hỏa', lat: -2.6, lon: 283.48, focus: 'mars', look: [90, 4], hi: 4, sunLo: 31, far: 1500, grav: .0052, dem: 'stickney', pho: 1, bo: 48, op: 1, gain: 1.02, mw: .07, g: ['#726d68', '#87817a'], stone: ['#8f8a84', '#aea79f', '#716c67'], pow: [2e-3, 2.6], da: { kit: 'phobos', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#827d78', b: '#b6afa6', dust: '#726d68', du: .5, lay: 0, ns: 1.4, sau: 1, near: [26, 12, 4] }, amp: 12, mt: 300, cr: .9, rock: 400, note: 'Phobos chỉ rộng khoảng 22 km và bay sát Sao Hỏa nên Sao Hỏa choán 42° bầu trời, luôn đứng yên một chỗ. Hình dáng, hố và mảng sáng tối theo ảnh tàu Viking, Phobos 2 và Mars Reconnaissance Orbiter; đất, sỏi, đá và các hố nhỏ là mô phỏng. Trọng lực gần bằng không: nhảy một cái bay cao khoảng 130 m, hơn 7 phút mới rơi xuống. Đang bay bấm Space lần nữa để phụt khí hạ xuống.' },
  jupiter: { spot: 'tầng mây amoniac của Sao Mộc', lat: 8, lon: 60, focus: 'sun', air: [.42, '#50658c', '#dcb58c', '#ffac62'], cloud: ['#8f5030', '#e6c096', '#fff0da'], band: .85, lead: .02, note: 'Ở đây không có mặt đất, bạn đang lơ lửng trên biển mây. Hình xoáy mây dựng từ ảnh tàu Juno của NASA (thu nhỏ lại), màu theo ảnh Hubble. Gió 120 m/s như thật, tua nhanh 4 lần. Độ cao mây là ước lượng, các cụm mây nhỏ và màu trời là mô phỏng.' },
  io: { spot: 'bờ hồ dung nham Loki Patera, bán cầu luôn thấy Sao Mộc', lat: 12.657, lon: 54.245, focus: 'jupiter', look: [236, 20], ev: .78, hi: 15, sunLo: 14, sunAt: ['up', 12], soil: ['regolith', 'rock'], sa: [.8, .7, .8, .9], dirt: '#c0aa6e', dust: .45, bld: { n: .14, d: [1, 3.6], hero: [[6, -2.4, 2.4, 4, 2], [-7.6, 3, 1.8, 3, 1], [-3.4, -5.4, .6, 1, 2], [-12, 12, 3, 6, 1]] }, dem: 'loki', lava: 1, so: [0, .95, .9, .25], plume: [3, 201, 148, 222], op: 1, g: ['#a88d3c', '#d9c766'], stone: ['#66573c', '#8d7b50', '#bcab74'], pow: [3e-4, 2.2], amp: 8, mt: 2600, cr: 0, rock: 250, patch: ['#8c3b1c', '#f3f0d2'], note: 'Đường bờ hồ và màu đất theo ảnh tàu Galileo và Voyager (1 km mỗi điểm ảnh). Vách đá, vết nứt nóng đỏ và chi tiết nhỏ là mô phỏng. Cột phun phía bắc cao 148 km như tàu Voyager 1 thấy năm 1979, nay có thể đã tắt.' },
  europa: { spot: 'vùng băng vỡ Conamara, trên mép một phiến băng', lat: 8.895, lon: 85.732, focus: 'jupiter', start: [40, -250], look: [236, 2], ev: .85, sunLo: 12, sunAt: ['up', 12], soil: ['ice', 'frost'], bld: { n: .3, d: [1, 4], hero: [[-5.2, -3, 2.1, 3, 1], [6.4, -1.4, 1.5, 1, 2.4], [-10, 9, 3.2, 6, .8], [10, 11, 2.6, 0, 4]] }, dem: 'conamara', floe: 1, op: 1, gain: 1.25, dark: '#8a5f42', gravel: '#a39a90', kp: .6, so: [0, .85, .7, 0], g: ['#c4bcb0', '#dcdad4'], stone: ['#d3d8dc', '#eceff0', '#b9b3a8'], pow: [4e-3, 2], amp: 7, mt: 120, cr: .1, rock: 200, crack: '#7a4a33', bang: { mix: [0, 1, 3, 7, 4, 0, 3, 2], frost: '#d9d8d2', deep: '#76979f', dirt: '#7d543a', dk: .55, hoar: .5 }, note: 'Phiến băng, rãnh và vách băng theo ảnh tàu Galileo của NASA (9 m mỗi điểm ảnh, xa hơn là 53 m). Độ cao tính từ bóng nắng trong ảnh nên chỉ gần đúng. Mảnh băng và chi tiết nhỏ hơn là mô phỏng.' },
  ganymede: { ev: .92, spot: 'đáy một rãnh băng ở vùng Harpagia Sulcus, bán cầu luôn thấy Sao Mộc trên Ganymede', lat: -15.657, lon: 50.244, focus: 'jupiter', dusk: 1, rise: 1, lead: -.062, look: [288, 16], hi: 16, fov: 70, dem: 'harpagia', pho: 1, gan: 1, hero: [-74, -74], op: 1, gain: 1.55, g: ['#877d6e', '#a59b8a'], stone: ['#c6c0b5', '#e6e2d9', '#8f887c'], pow: [3.8e-4, 2.4], bang2: ['#eeebe4', '#cfcabf'], da: { kit: 'gany', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#cdc7bb', b: '#f7f4ee', dust: '#a0968a', du: .5, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Ganymede là vệ tinh lớn nhất Hệ Mặt Trời, to hơn cả Sao Thủy; vỏ băng từng bị kéo giãn nên nứt thành rất nhiều rãnh song song. Sao Mộc luôn đứng yên một chỗ trên trời, to gấp hơn 14 lần Mặt Trăng nhìn từ Trái Đất. Dáng địa hình dựng từ ảnh tàu Galileo năm 2000, nét nhất từng có (16 m mỗi điểm), độ cao chỉ gần đúng. Mặt vách khuất trong bóng lúc chụp, rãnh lở, tảng băng và chi tiết dưới 30 m là mô phỏng.' },
  callisto: { ev: 1.2, spot: 'giữa rừng tháp băng phía nam bồn Asgard trên Callisto', lat: 13.0996, lon: 243.1495, focus: 'sun', rise: 1, lead: -.036, look: [197, 7], hi: 7, far: 5000, dem: 'thapbang', pho: 1, thap: 1, op: 1, gain: 2.05, g: ['#574c43', '#6a5f53'], stone: ['#a89f93', '#d8d2c7', '#75695d'], pow: [9e-4, 2.4], bang2: ['#dcd7ce', '#a0958a'], da: { kit: 'charon', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#a89e91', b: '#ece8e0', dust: '#665a4f', du: .8, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Tháp băng ở đây cao tới khoảng 100 m, chưa thấy ở vệ tinh nào khác của Sao Mộc. Có lẽ chúng là vật chất văng ra từ một vụ va chạm lớn hàng tỷ năm trước: băng bay hơi dần, bụi sẫm trượt xuống đọng ở chân. Vị trí tháp đo từ ảnh tàu Galileo năm 2001 (khoảng 8 m mỗi điểm), chiều cao tính từ bóng nắng nên chỉ gần đúng; hình dáng từng tháp, băng vỡ, hố nhỏ và các tháp nằm ngoài khung ảnh là mô phỏng. Sao Mộc nằm dưới chân trời nên không thấy.' },
  saturn: { spot: 'tầng mây của Sao Thổ', lat: -25, lon: 40, focus: 'sun', air: [.36, '#5f6b88', '#e4cb98', '#ffd08a'], cloud: ['#b08a4c', '#ecd4a0', '#fff6de'], band: .6, lead: .07, look: [312, 11], note: 'Dải sáng vắt ngang trời là vành đai, phần tối là bóng của Sao Thổ. Hình xoáy mây dựng từ ảnh tàu Cassini của NASA (thu nhỏ lại), màu theo ảnh chụp và tăng tương phản. Độ cao mây và tốc độ gió là ước lượng, các cụm mây nhỏ và màu trời là mô phỏng.' },
  mimas: { ev: .62, to: 'Về chỗ thấy Sao Thổ', spot: 'mép đông bắc hố Herschel, hố va chạm rộng gần 140 km trên vệ tinh Mimas của Sao Thổ', lat: 11.6922, lon: 263.4988, focus: 'saturn', dusk: 1, lead: .05, hat: .2, look: [122, 5], hi: 5, fov: 62, doc: [100, 5, 76], dem: 'herschel', pho: 1, gan: 1, dio: 1, vx: .9, hero: [78, 64], op: 1.55, gain: 1.35, g: ['#c1bfbb', '#e2dfda'], stone: ['#ebe9e5', '#f9f8f5', '#c4c2be'], pow: [3.8e-4, 2.4], bang2: ['#f6f7f7', '#e3e6e7'], da: { kit: 'mimas', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#eeede9', b: '#fefefd', dust: '#dcd9d3', du: .42, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Mimas rộng khoảng 396 km, là vệ tinh hình cầu nhỏ nhất của Sao Thổ. Chỗ đứng ở ngay mép hố Herschel, lòng hố sâu khoảng 10 km nằm bên phải. Sao Thổ luôn đứng yên một chỗ trên trời, to gấp khoảng 73 lần Mặt Trăng nhìn từ Trái Đất; vành nhìn gần đúng cạnh nên chỉ còn một vệt mảnh. Dáng hố và vách dựng từ ảnh tàu Cassini ngày 13/2/2010 (khoảng 124 m mỗi điểm), độ cao đo từ hai góc chụp nên chỉ gần đúng. Vệt lở, khối băng, hố nhỏ và chi tiết dưới 250 m là mô phỏng.' },
  enceladus: { spot: 'khe nứt Damascus gần cực nam, trên đỉnh sống băng', lat: -80.036, lon: 49.096, focus: 'saturn', look: [296, 4], ev: .6, sunLo: 12, sunAt: ['up', 14], soil: ['ice', 'frost'], sa: [.55, .5, .5, .8], bld: { n: .22, d: [.9, 3.4], hero: [[-5.4, -2.8, 1.9, 2, 1], [6.2, -2, 1.4, 3, 2.4], [10, 9, 2.8, 1, .8], [-11, 12, 2.4, 0, 4]] }, dem: 'damascus', snow: 1, op: 1, so: [.15, .5, .3, 0], gain: 1.15, g: ['#dbe3e6', '#f1f4f4'], stone: ['#dfe7ea', '#f2f5f5', '#c3d3d8'], pow: [1.6e-3, 2], amp: 9, mt: 260, cr: .4, rock: 260, crack: '#8fb4c4', bang: { mix: [1, 2, 4, 5, 3, 6, 0, 1], frost: '#eef2f3', deep: '#7ba6b6', dirt: '#dfe7ea', dk: 0, hoar: .78 },
    jets: [[-4107, -189, -250, 1], [-2967, 189, -250, .5], [-1455, 722, -290, 1.1], [-318, 1110, -215, .55], [795, 1580, -190, .9], [2270, 2243, -90, .5], [3751, 2881, -165, 1], [-9350, -2219, -200, 1.3], [-15000, -3000, -250, 1.5], [9600, 3300, -250, 1.3]],
    note: 'Khe nứt và sống băng theo ảnh tàu Cassini (26 m mỗi điểm ảnh) và bản đồ độ cao 200 m. Độ sâu tính từ bóng nắng, đã chỉnh theo số đo NASA. Hơi nước và băng phun lên từ khe là có thật, vị trí từng tia là mô phỏng.' },
  tethys: { ev: .64, spot: 'đáy một hẻm băng ở nam bán cầu, phía luôn thấy Sao Thổ trên Tethys', lat: -43.9174, lon: 305.0148, focus: 'saturn', dusk: 1, lead: .068, hat: .2, look: [56, 13], hi: 13, fov: 58, doc: [64, 17, 66], dem: 'hemnam', pho: 1, gan: 1, dio: 1, vx: .9, hero: [134, -8], op: 1.6, gain: 1.25, g: ['#cccbc7', '#ebeae7'], stone: ['#f1f1ee', '#fbfbfa', '#cfcecb'], pow: [3.8e-4, 2.4], bang2: ['#f8fafa', '#e8edef'], da: { kit: 'tethys', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#f3f4f3', b: '#ffffff', dust: '#e9e7e2', du: .4, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Tethys rộng hơn 1.060 km, gần như toàn băng nước nên trắng sáng. Hẻm này chưa có tên, hai bên sườn cao khoảng 1–1,5 km. Sao Thổ luôn đứng yên một chỗ trên trời, to gấp khoảng 44 lần Mặt Trăng nhìn từ Trái Đất. Dáng hẻm dựng từ ảnh tàu Cassini năm 2005: mép trên sườn phía đông nét 21 m mỗi điểm, còn chỗ đứng chỉ có ảnh 210 m. Độ cao tính từ sáng tối và bóng nắng nên chỉ gần đúng. Vệt lở, tảng băng, hố nhỏ và chi tiết dưới 400 m quanh chỗ đứng là mô phỏng.' },
  dione: { ev: .6, spot: 'đáy hẻm băng Petelia Fossae, bán cầu luôn thấy Sao Thổ trên Dione', lat: -9.1807, lon: 277.8389, focus: 'saturn', dusk: 1, lead: .062, hat: .2, look: [78, 10], hi: 10, fov: 46, doc: [87, 11, 62], dem: 'petelia', pho: 1, gan: 1, dio: 1, hero: [143, 46], op: 1.55, gain: 1.3, g: ['#c1bfb9', '#e1dfd9'], stone: ['#ecebe6', '#fafaf8', '#c3c2be'], pow: [3.8e-4, 2.4], bang2: ['#f6f9fa', '#e2e8eb'], da: { kit: 'dion', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#f0f1f0', b: '#ffffff', dust: '#e0dcd2', du: .4, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Petelia Fossae là dải hẻm đứt gãy dài khoảng 225 km trên Dione, một vệ tinh băng rộng khoảng 1.120 km. Vách trước mặt cao khoảng 600–850 m. Sao Thổ luôn đứng yên một chỗ trên trời, to gấp 35 lần Mặt Trăng nhìn từ Trái Đất; vành nhìn đúng cạnh nên chỉ còn một vệt mảnh. Dáng hẻm và vách dựng từ ảnh tàu Cassini năm 2010 và 2012 (khoảng 50–70 m mỗi điểm quanh đây), độ cao chỉ gần đúng. Mặt vách nằm trong bóng lúc chụp, nên băng nứt, vệt trượt, tảng băng và mọi chi tiết dưới 100 m là mô phỏng.' },
  rhea: { ev: .68, spot: 'lòng hố va chạm Xowalaci, bán cầu luôn thấy Sao Thổ trên Rhea', lat: 4.5874, lon: 304.9047, focus: 'saturn', dusk: 1, lead: .027, hat: .2, look: [121, 16], hi: 16, fov: 62, doc: [102, 22, 76], dem: 'xowalaci', pho: 1, gan: 1, dio: 1, vx: .9, hero: [76, 104], op: 1.5, gain: 1.42, g: ['#b9b6b1', '#dbd8d3'], stone: ['#e6e4df', '#f6f5f2', '#bdbbb6'], pow: [3.8e-4, 2.4], bang2: ['#f4f5f4', '#dfe2e3'], da: { kit: 'rhea', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#e9e8e4', b: '#fdfdfc', dust: '#d6d3cd', du: .45, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Rhea rộng khoảng 1.530 km, lớn thứ hai trong các vệ tinh của Sao Thổ. Xowalaci là hố va chạm rộng 60 km, chỗ đứng ở chân vách đông bắc; vách bên trái dốc lên cao hơn 3 km. Sao Thổ luôn đứng yên một chỗ trên trời, to gấp 25 lần Mặt Trăng nhìn từ Trái Đất; vành nhìn đúng cạnh nên chỉ còn một vệt mảnh. Dáng hố và vách dựng từ ảnh tàu Cassini năm 2007 (khoảng 40 m mỗi điểm), độ cao đo từ hai góc chụp nên chỉ gần đúng. Vệt lở, tảng băng, hố nhỏ và chi tiết dưới 100 m là mô phỏng.' },
  titan: { spot: 'nơi tàu Huygens đáp năm 2005', lat: -10.573, lon: 167.665, focus: 'sun', look: [325, 2], lead: .1, gain: 2, soil: ['ice', 'frost'], sa: [.9, .8, .6, .5], ev: 1.7, dirt: '#8a6a44', dust: .3, dem: 'huygens', cob: '#b38045', dark: '#4d331a', gravel: '#94622f', kp: .5, so: [0, .9, 1, .3], air: [1, '#dfa04c', '#cf9650', '#f0bd70'], g: ['#75583a', '#8a6b49'], stone: ['#bb8a4e', '#a87a46', '#cfa062'], pow: [.085, 1.35], da: { kit: 'cuoi', mix: Array(3).fill([0, 1, 2, 3, 4, 5, 6, 7]), a: '#94683a', b: '#b0854f', dust: '#7d5530', du: .3, lay: 0, near: [8, 4, 2] }, amp: 3, mt: 120, cr: 0, rock: 500, note: 'Đá cuội băng, màu đất và màu trời phỏng theo ảnh tàu Huygens chụp tại chỗ. Dải sáng tối trên mặt đất theo ảnh chụp lúc hạ xuống, độ cao là ước tính, vị trí từng viên đá và gờ đất nhỏ là mô phỏng.' },
  iapetus: { ev: .9, spot: 'đáy hố va chạm Samson, bán cầu luôn thấy Sao Thổ trên Iapetus', lat: 6.1741, lon: 61.0283, focus: 'saturn', dusk: 1, rise: 1, quanh: 1, lead: -.046, hat: .14, look: [248, 13], hi: 13, fov: 54, doc: [260, 16, 60], dem: 'samson', pho: 1, gan: 1, hero: [-101, 112], op: 1.3, gain: 1.3, g: ['#5d5147', '#7b6c5e'], stone: ['#a39a8e', '#e9e6e0', '#5a4e44'], pow: [3.8e-4, 2.4], bang2: ['#f5f2ec', '#e6e1d8'], da: { kit: 'iapetus', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#dfdbd3', b: '#fbfaf7', dust: '#5a4d42', du: .95, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Iapetus có một nửa đen như than, một nửa trắng như băng. Vùng này đen trắng xen kẽ: bụi đen đọng dưới đáy hố, vách lộ băng trắng. Samson rộng 33 km, vách trước mặt cao gần 2,5 km. Sao Thổ to gấp gần 4 lần Mặt Trăng nhìn từ Trái Đất; Iapetus bay lệch mặt phẳng vành nên từ đây thấy được vành mở ra. Dáng hố và mảng đen trắng theo ảnh tàu Cassini năm 2007 (140–260 m mỗi điểm), độ cao chỉ gần đúng. Vệt lở, tảng băng, hố nhỏ (rộng tới 1,3 km), chi tiết dưới 500 m và vách phía đông (khuất trong bóng lúc chụp) là mô phỏng.' },
  uranus: { spot: 'tầng mây mêtan của Sao Thiên Vương', lat: 10, lon: 40, focus: 'sun', air: [.5, '#2b7688', '#a3dcdf', '#e6f5ea'], cloud: ['#5fb0bb', '#a6dde0', '#f2ffff'], band: .4, lead: .03, note: 'Không có mặt đất, chỉ có mây. Trục nghiêng 98° nên Mặt Trời đi rất lạ trên trời. Ảnh chụp thật gần như trơn, nên chỉ màu mây là theo ảnh Voyager 2; hình mây mượn từ ảnh Sao Hải Vương. Độ cao mây, gió và màu trời là mô phỏng.' },
  miranda: { ev: .92, spot: 'chân vách Verona Rupes, vách đá cao khoảng 10 km trên Miranda', lat: -3.25, lon: 343.4, focus: 'uranus', look: [226, 17], hi: 17, sunLo: 2, far: 30000, dem: 'verona', foot: 1, vd: { frost: '#8f8d88', deep: '#676d74', dirt: '#6d6b67', dk: .62, hoar: .8, tone: [.7, .7, .69] }, ti: 1, ve: 1, tilt: 1, op: 1, so: [.8, .7, .6, .15], gain: 1.8, g: ['#6f6d69', '#94928d'], stone: ['#8d8b87', '#a8a6a1', '#6b6965'], pow: [5e-4, 2.3], amp: 14, mt: 1100, cr: .75, rock: 420, note: 'Đây thường được coi là vách đá cao nhất Hệ Mặt Trời. Vị trí, chiều cao và độ dốc đo từ một ảnh Voyager 2 năm 1986 nên có thể lệch vài km; đoạn này nằm sát rìa bóng tối lúc chụp. Mặt đất, rãnh vách và tảng băng là mô phỏng. Trọng lực chỉ bằng 1/127 Trái Đất, nhảy một cái bay lên gần 9 m và nửa phút sau mới rơi xuống.' },
  ariel: { ev: .88, spot: 'mép khe nứt sâu trên Ariel, vệ tinh sáng nhất của Sao Thiên Vương', lat: -9.581, lon: 284.4354, focus: 'uranus', look: [116, -2], hi: -2, sunLo: 4.5, fov: 62, doc: [88, 4, 76], dem: 'ariel', pho: 1, gan: 1, dio: 1, bd: 1, vx: .9, hero: [44, 103], op: 1.5, gain: 2.3, g: ['#a9a6a1', '#cdcac4'], stone: ['#bab7b1', '#d2cfc9', '#98958f'], pow: [4.5e-4, 2.4], bang2: ['#dcdad5', '#c6c6c3'], da: { kit: 'ariel', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#a29f99', b: '#c6c3bd', dust: '#a8a49e', du: .45, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Ariel rộng khoảng 1.160 km, mặt đất bị xé thành nhiều khe nứt dài. Khe trước mặt rộng chừng 8–9 km, chưa có tên. Sao Thiên Vương luôn đứng yên một chỗ trên trời, to gấp khoảng 30 lần Mặt Trăng nhìn từ Trái Đất. Vị trí các khe và gờ theo ảnh tàu Voyager 2 ngày 24/1/1986 (khoảng 1 km mỗi điểm), nét nhất từng có của Ariel. Khe sâu khoảng 2 km, suy từ bóng tối phủ kín đáy khe lúc chụp nên chỉ gần đúng. Đoạn khe phía bắc khi đó nằm trong đêm; đoạn ấy, phần lớn hố va chạm và mọi chi tiết dưới 1 km là mô phỏng.' },
  umbriel: { ev: 1.15, spot: 'mép tây hố Wunda, hố có vòng sáng trên Umbriel', lat: -7.921, lon: 266.9438, focus: 'uranus', look: [114, -4], hi: -4, sunLo: 5.5, fov: 62, doc: [90, -5, 76], dem: 'wunda', pho: 1, gan: 1, dio: 1, bd: 1, vx: .8, hero: [34, 85], op: 1.5, gain: 2.2, g: ['#646568', '#808184'], stone: ['#808184', '#98999c', '#606164'], pow: [4.5e-4, 2.4], bang2: ['#dfe2e4', '#bcc0c4'], da: { kit: 'umbriel', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#77787c', b: '#9d9fa3', dust: '#66676a', du: .55, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Umbriel rộng khoảng 1.170 km, là vệ tinh lớn tối nhất của Sao Thiên Vương. Hố Wunda trước mặt rộng khoảng 131 km, trong lòng có một vòng sáng, có nghiên cứu cho là băng CO2 đọng lại. Sao Thiên Vương luôn nằm sát chân trời, to gấp khoảng 21 lần Mặt Trăng nhìn từ Trái Đất. Vị trí hố và vòng sáng đo từ ảnh tàu Voyager 2 năm 1986 (4,4 km mỗi điểm), nét nhất từng có của Umbriel. Độ sâu hố, ngọn núi giữa hố, các hố khác và mọi chi tiết nhỏ hơn 5 km là mô phỏng.' },
  titania: { spot: 'vách phía bắc của Gertrude, hố va chạm lớn nhất Titania, rộng 326 km', lat: -5.77, lon: 292.41, focus: 'uranus', look: [104, 13], ev: 1.65, hi: 13, sunLo: 4, sunAt: ['up', 9.5], soil: ['regolith', 'crater'], sa: [.85, .7, .7, .8], fill: 1.4, bld: { n: .18, d: [1, 4], hero: [[5.7, -2.3, 2.6, 3, .6], [8.8, .8, 1.7, 6, 2], [-6.8, 1.5, 1.3, 0, 1], [-12, 13, 3.4, 4, 3], [-3.3, -5.3, .5, 7, 2]] }, dem: 'gertrude', ti: 1, op: 1, so: [.45, .42, .6, .15], gain: 1.7, g: ['#6e6763', '#8f8781'], stone: ['#8a827c', '#a59c95', '#6a625d'], pow: [5e-4, 2.3], amp: 14, mt: 1100, cr: .75, rock: 420, note: 'Dáng địa hình dựng từ ảnh Voyager 2 năm 1986 (2,9 km mỗi điểm), độ cao tính từ bóng nắng nên chỉ gần đúng. Hố nhỏ, đá và chi tiết dưới 3 km là mô phỏng.' },
  oberon: { ev: 1.15, spot: 'lòng một hố va chạm rộng khoảng 90 km trên Oberon', lat: -.7119, lon: 62.3866, focus: 'uranus', look: [272, 14], hi: 14, sunLo: 9, fov: 62, doc: [270, 18, 76], dem: 'oberon', pho: 1, gan: 1, dio: 1, bd: 1, vx: .9, hero: [-84, 70], op: 1.5, gain: 1.9, g: ['#766b64', '#978a80'], stone: ['#9a8e85', '#b7aba1', '#75695f'], pow: [4.5e-4, 2.4], bang2: ['#d3cac1', '#aba199'], da: { kit: 'oberon', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#a1958b', b: '#cbc0b5', dust: '#83776d', du: .5, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Oberon rộng khoảng 1.520 km, là vệ tinh lớn nằm xa Sao Thiên Vương nhất. Hố này rộng khoảng 90 km, sâu khoảng 4 km, chưa có tên; vách trước mặt cao hơn chỗ đứng khoảng 1.800 m. Sao Thiên Vương luôn đứng yên ngay trên vách, to gấp gần 10 lần Mặt Trăng nhìn từ Trái Đất. Vị trí, bề rộng và độ sâu hố đo từ ảnh và bóng đổ trong ảnh tàu Voyager 2 năm 1986 (5,2 km mỗi điểm) nên chỉ gần đúng. Bậc vách, rãnh lở, các hố khác và mọi chi tiết dưới 5 km là mô phỏng.' },
  neptune: { spot: 'tầng mây mêtan của Sao Hải Vương', lat: -20, lon: 40, focus: 'sun', air: [.5, '#17398a', '#5a8cda', '#b4ceff'], cloud: ['#2a53a8', '#6a9ae2', '#ecf4ff'], band: .7, lead: .03, note: 'Không có mặt đất, chỉ có mây. Mặt Trời ở xa nên chỉ còn là một chấm chói. Hình dải mây dựng từ ảnh tàu Voyager 2 của NASA (thu nhỏ lại). Gió ở đây khoảng 350 m/s, thổi về phía tây, thuộc loại mạnh nhất hệ Mặt Trời; tua nhanh 4 lần. Độ cao mây là ước lượng, các cụm mây nhỏ và màu trời là mô phỏng.' },
  proteus: { ev: 1.1, spot: 'mép tây hố Pharos, hố va chạm rộng gần bằng cả vệ tinh Proteus của Sao Hải Vương', lat: -24.6525, lon: 317.6719, focus: 'neptune', dusk: 1, lead: .06, hat: .2, look: [48, 15], hi: 15, fov: 78, doc: [65, 25, 88], dem: 'pharos', pho: 1, gan: 1, dio: 1, bd: 1, vx: .8, hero: [7, -125], op: 1.5, gain: 1.4, g: ['#6d665e', '#8a8278'], stone: ['#8a8278', '#a39a8f', '#69625a'], pow: [4.5e-4, 2.4], bang2: ['#b6aea4', '#948c82'], da: { kit: 'proteus', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#8a8278', b: '#aea59a', dust: '#726a62', du: .55, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Proteus rộng khoảng 420 km, méo mó chứ không tròn. Hố Pharos rộng khoảng 230 km, lớn hơn nửa bề ngang của cả vệ tinh. Sao Hải Vương luôn đứng yên một chỗ trên trời, to gấp khoảng 47 lần Mặt Trăng nhìn từ Trái Đất. Vị trí mép hố đo từ ảnh tàu Voyager 2 ngày 25/8/1989 (1,1 km mỗi điểm), nét nhất từng có của Proteus nhưng rất nhiễu. Độ sâu lấy theo số đã công bố, 10–15 km; bậc vách, các hố khác và mọi chi tiết nhỏ là mô phỏng. Nhảy một cái bay cao gần 10 m, nửa phút sau mới rơi xuống.' },
  triton: { spot: 'cách cột phun Mahilani khoảng 15 km, gần cực nam', lat: -51.088, lon: 359.878, focus: 'neptune', look: [350, 17], hi: 17, sunLo: 14, sunAt: ['up', 13], soil: ['ice', 'frost'], bld: { n: .12, d: [.9, 3], hero: [[-7.4, 2.2, 2.3, 5, 1], [5.2, -3.4, 1.2, 1, 2.4], [13, 14, 2.8, 3, .8], [-3.2, -5.4, .5, 2, 1]] }, dem: 'mahilani', nit: 1, hat: .14, smoke: [-5600, -13900, 8000, 262], op: 1, so: [0, 1.1, 1.05, 0], gain: 1.6, air: [.02, '#0c1420', '#20324a', '#4a5c78'], g: ['#b8a8a0', '#dccfc7'], stone: ['#cfc4bd', '#e4dcd6', '#a3928a'], pow: [4e-4, 2.2], amp: 7, mt: 160, cr: .15, rock: 200, note: 'Tàu Voyager 2 thấy cột phun này năm 1989: cao 8 km, khói tối bị gió thổi về phía tây hơn 100 km. Nay có còn phun không thì chưa ai biết. Mảng sáng tối trên mặt đất theo ảnh Voyager 2 (600 m mỗi điểm), độ cao và chi tiết nhỏ là mô phỏng.' },
  pluto: { spot: 'đồng bằng Sputnik, cạnh dãy núi băng Zheng He', lat: 18.6, lon: 161.85, focus: 'sun', look: [274, 9], ev: .8, rise: 1, lead: -.08, sunAt: ['up', 14], fill: 1.35, soil: ['ice', 'frost'], bld: { n: .14, d: [1, 3.6], hero: [[-6.4, .4, 2.4, 0, 1], [-4.4, -4.2, .9, 6, 2], [9, 4, 1.8, 5, .3], [16, 18, 3.4, 3, 1]] }, dem: 'pluto', crag: 1, ice: '#4a3020', gain: 2.6, so: [0, .4, .45, .15], dark: '#8d6f52', gravel: '#a3927c', kp: .9, note: 'Núi, đồng bằng và màu theo ảnh tàu New Horizons của NASA (300 m mỗi điểm), gợn băng và chi tiết nhỏ hơn là mô phỏng. Chỗ này ở mặt không bao giờ thấy Charon.', air: [.06, '#0c1a33', '#3d679c', '#8fb7e6'], g: ['#c5baaa', '#d5cbbd'], stone: ['#d2c8b8', '#e6e0d4', '#958774'], pow: [2.6e-4, 2.4], amp: 9, mt: 2200, cr: .3, rock: 320, bang: { mix: [5, 1, 2, 4, 6, 3, 5, 1], frost: '#d6cab8', deep: '#8fa9b2', dirt: '#6a4229', dk: .7, hoar: .55 } },
  charon: { spot: 'đáy hẻm Mandjet, một vết nứt sâu trên chính vệ tinh Charon', lat: 6.465, lon: 298.097, focus: 'pluto', look: [80, 11], hi: 11, sunLo: 15, far: 9000, dem: 'mandjet', pho: 1, cha: 1, hero: [71, -62], op: 1, gain: 1.7, g: ['#89857f', '#a5a19b'], stone: ['#a9a8a5', '#cfd0cf', '#85827e'], pow: [4.5e-4, 2.4], da: { kit: 'charon', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#b8b4ad', b: '#ebe7df', dust: '#94908b', du: .6, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Phần vách thấy được ở bên phải cao hơn 3 km. Các hẻm này có lẽ nứt ra khi đại dương ngầm đông lại, vỏ băng phồng lên. Sao Diêm Vương đứng yên một chỗ trên trời, to hơn 13 lần Mặt Trăng nhìn từ Trái Đất. Dáng hẻm và mảng sáng tối theo dữ liệu tàu New Horizons (300 m mỗi điểm); rãnh trên vách, hố nhỏ, tảng băng lở, chi tiết dưới 600 m và hố, vân nhỏ trên mặt Sao Diêm Vương là mô phỏng.' },
  ceres: { ev: .68, spot: 'mép một gò muối trắng cạnh vòm Cerealia, giữa hố Occator trên Ceres', lat: 19.4852, lon: 239.178, focus: 'sun', start: [14, -8], look: [96, -5], doc: [84, -4, 76], hi: 6, fov: 54, nang: 106, hat: .4, hem: ['#8f8a84', '#fff9f0'], dem: 'cerealia', pho: 1, gan: 1, cer: 1, hero: [-18, 17], op: 1.6, gain: 1.35, g: ['#77716c', '#928b84'], stone: ['#8d8882', '#efece6', '#55514d'], pow: [4.2e-4, 2.4], bang2: ['#f6f4ef', '#efece4'], da: { kit: 'ceres', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#b5afa7', b: '#e9e5dd', dust: '#f1eee8', du: .6, lay: 0 }, amp: 12, mt: 1500, cr: .3, rock: 400, note: 'Chỗ trắng là muối natri cacbonat: nước mặn dưới sâu trào lên rồi bay hơi, để muối lại. Vòm Cerealia trước mặt rộng 3 km, cao khoảng 340 m, nằm giữa một hõm sâu gần 900 m. Bên phải là vách của chính gò muối bạn đang đứng, cao hơn 100 m, đá đen nằm dưới lớp muối trắng. Vành hố Occator rộng 92 km viền quanh chân trời. Vết nứt, gờ vách, chỗ trắng chỗ sẫm lấy từ ảnh tàu Dawn chụp năm 2018, 3,3 m mỗi điểm; dáng đất lớn theo mô hình độ cao 100 m, dốc nhỏ suy từ sáng tối trong ảnh nên chiều cao chỉ gần đúng. Khoảng một phần bảy vùng này không có ảnh nét, vân nhỏ ở đó là mô phỏng. Vết nứt nhỏ hơn 5 m, hình dạng tảng muối và hố nhỏ ở xa cũng là mô phỏng.' },
  bennu: { ev: .92, spot: 'giữa hố nhỏ Nightingale trên Bennu, nơi tàu OSIRIS-REx lấy đất đá mang về Trái Đất', lat: 44.5076, lon: 47.7586, focus: 'sun', look: [110, 4], doc: [112, 6, 78], hi: 10, nang: 235, far: 22, tran: 45, bat: .35, grav: .000073, dem: 'bennu', pho: 1, cg: 1, be: 1, bo: 11, op: 1, gain: 1.6, g: ['#8b8e94', '#a5a7ab'], stone: ['#a7aaae', '#c6c9ce', '#85888d'], pow: [5e-3, 2.3], da: { kit: 'bennu', near: [7, 4, 2.2], mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#b2b5b9', b: '#e1e3e8', dust: '#a6a8ad', du: .3, lay: 0 }, amp: 6, mt: 60, cr: 0, rock: 260, note: 'Bennu là một đống đá vụn rộng khoảng 490 m, trọng lực yếu hơn Trái Đất hơn 130.000 lần. Bạn đang đứng giữa hố Hokioi rộng 20 m, ở chỗ Nightingale: ngày 20/10/2020 tàu OSIRIS-REx chạm tay robot xuống đây lấy đất đá mang về Trái Đất. Tảng đá trước mặt rộng 13 m, nằm ở mép đông của hố. Trong vòng 25 m, từng tảng đá và chỗ lồi lõm lấy từ lưới đo bằng laser trên tàu, ô 5 cm; xa hơn là lưới ô 40 cm. Chỗ sáng chỗ tối của đất đá theo ảnh tàu chụp, 5 cm mỗi điểm. Đây là mặt đất đo năm 2019, trước khi lấy mẫu, nên chưa có vết lõm tàu để lại. Vân đá, sỏi và chi tiết nhỏ hơn 5 cm là mô phỏng. Trang lấy đáy hố làm mặt ngang cho dễ đi, còn ngoài đời đồ vật rơi chếch khoảng 24° về phía nam. Nhảy mạnh một chút là bay khỏi Bennu luôn, nên lên tới 45 m bộ đồ tự phụt khí giữ lại. Đang bay bấm Space lần nữa để hạ xuống.' },
  cg67p: { ev: .9, spot: 'bãi bụi Hapi, chỗ thắt giữa hai khối của sao chổi 67P, trước vách Hathor cao 900 m', lat: 75.5631, lon: 335.8337, focus: 'sun', look: [141, 12], doc: [128, 16, 76], hi: 12, nang: 304, far: 420, tran: 85, bat: .5, grav: .00017, dem: 'hapi', pho: 1, cg: 1, hero: [81, 117], op: 1, gain: 1.65, g: ['#7f7a74', '#8e8882'], vd: ['#968c81', '#7c7369'], stone: ['#948b80', '#a89d90', '#756d64'], pow: [3.5e-4, 2.45], da: { kit: 'cg67', mix: Array(3).fill([1, 2, 3, 4, 5, 6, 7, 8]), a: '#8f867b', b: '#a89d90', dust: '#8a847d', du: .55, lay: 0 }, amp: 12, mt: 900, cr: .5, rock: 260, note: 'Sao chổi 67P dài khoảng 4 km, gồm hai khối dính nhau. Bạn đang đứng ở chỗ thắt giữa hai khối, trọng lực yếu hơn Trái Đất gần 60.000 lần. Vách trước mặt là Hathor, cao khoảng 900 m: dáng vách và vân đá dựng từ 24 ảnh tàu Rosetta chụp từ tháng 8 đến tháng 10/2014 (0,35–1 m mỗi điểm). Chỗ nằm và cỡ của 93 tảng đá lớn đo trên chính các ảnh đó. Tia bụi khí phun lên từ bãi Hapi có thật, Rosetta chụp được từ tháng 8/2014; vị trí từng tia, hình từng tảng đá, sỏi và chi tiết dưới 1 m là mô phỏng. Mỗi lần tới gần Mặt Trời sao chổi lại đổi nhịp quay nên giờ trong ngày chỉ là ước chừng. Người nhảy hết sức sẽ bay khỏi sao chổi luôn, nên ở đây chỉ bật thật nhẹ. Đang bay bấm Space lần nữa để phụt khí hạ xuống.' },
};
// Nơi có nhiều chỗ đứng: các chỗ khác nằm trong ô chọn nơi. to: tên chỗ đó trong ô chọn (bỏ chữ Sang, Về, Xuống, Đến, Lên, Lại ở đầu)
SITE.pluto.to = 'Về núi băng Zheng He';
const SPOTS = { pluto: [SITE.pluto, { to: 'Sang chỗ thấy Charon', spot: 'bán cầu luôn thấy Charon', lat: 20, lon: 58, focus: 'charon', note: 'Ở đây Charon luôn đứng yên trên trời. Mặt đất và dãy núi ở chỗ này là mô phỏng.', air: SITE.pluto.air, gain: 3, so: [.2, .55, .75, .2], ice: '#4a3020', wild: 1, g: ['#8a7660', '#d8ccb8'], stone: SITE.pluto.stone, pow: SITE.pluto.pow, bang: SITE.pluto.bang, soil: ['ice', 'frost'], sunAt: ['up', 11], amp: 9, mt: 2200, cr: .3, rock: 320 }] };
SITE.titan.to = 'Về chỗ tàu Huygens';
SITE.mercury.to = 'Về lòng chảo Raditladi';
SPOTS.mercury = [SITE.mercury, { ...SITE.mercury, to: 'Đến mép hốc trũng sáng', spot: 'mép một hốc trũng sáng trong lòng chảo Raditladi', start: [1806, 607], look: [332, -3], ho: 1, vd: { a: '#5a534a', b: '#7d756a', dust: '#736b60', du: .75, lay: .12, fs: .5, ns: .8 }, note: 'Hốc trũng chỉ thấy ở Sao Thủy: đáy phẳng, rất sáng, có lẽ do vật chất trong đá bay hơi rồi mặt đất sụt xuống. Vị trí và hình dạng hốc theo ảnh tàu MESSENGER, độ sâu tính từ bóng nắng nên chỉ gần đúng. Vách lở, đá vụn và chi tiết dưới 14 m là mô phỏng.' }];
SPOTS.titan = [SITE.titan, { to: 'Sang cồn cát thấy Sao Thổ', spot: 'cánh đồng cồn cát Fensal, bán cầu luôn thấy Sao Thổ', lat: 6, lon: 325, focus: 'saturn', start: [0, 2330], look: [82, -5], haze: 9000, gain: 2.6, so: [0, .3, .5, 0], air: [.97, '#d0923f', '#c48a42', '#e8b060'], g: ['#594026', '#705335'], erg: '#9e7d56', soil: ['ice', 'frost'], sa: [.4, .5, .5, .4], ev: 1.6, amp: 0, mt: 0, cr: 0, rock: 0, note: 'Cồn cát hữu cơ cao cả trăm mét, chạy dài theo hướng tây–đông như ảnh radar tàu Cassini, hình dạng từng cồn là mô phỏng. Mù che kín trời, tắt Khí quyển để thấy Sao Thổ.' }];
SITE.triton.to = 'Về cột phun Mahilani';
Object.assign(SITE.triton, { bang: { mix: [0, 7, 1, 4, 3, 5, 6, 2], frost: '#cdb9ae', deep: '#94827c', dirt: '#5b4b45', dk: .55, hoar: .62, tone: [.9, .8, .74] } });
SPOTS.triton = [SITE.triton, { nth: 2, bang: { mix: [1, 4, 2, 6, 5, 3, 0, 1], frost: '#c4b0a4', deep: '#8d7a73', dirt: '#5a4740', dk: .6, hoar: .6, tone: [.88, .78, .71] }, to: 'Sang địa hình vỏ dưa', spot: 'địa hình vỏ dưa ở vùng Bubembe', lat: 26.788, lon: 325.457, focus: 'neptune', start: [1200, -8400], look: [165, 5], sunLo: 14, sunAt: ['up', 11], soil: ['ice', 'frost'], bld: { n: .14, d: [.9, 3], hero: [[6.4, -1.4, 2.3, 1, 1.9], [-5.6, -3.4, 1.1, 3, .5], [-12, 12, 3, 5, 2]] }, dem: 'bubembe', nit: 2, hat: .18, op: 1, so: [0, 1.1, 1.05, 0], gain: 1.7, air: SITE.triton.air, g: ['#a8968c', '#cbbcb2'], stone: ['#b9aba2', '#d8cdc6', '#8d7c73'], pow: [5e-4, 2.2], amp: 7, mt: 160, cr: .15, rock: 200, note: 'Kiểu đất lồi lõm như vỏ quả dưa lưới này chỉ thấy ở Triton. Hình dạng theo ảnh Voyager 2 (600 m mỗi điểm), độ cao tính từ bóng nắng nên chỉ gần đúng, chi tiết nhỏ hơn là mô phỏng.' }];
SPOTS.triton.push({ ...SITE.triton, nth: 1, vent: 1, far: 18000, to: 'Đến miệng cột phun', spot: 'miệng cột phun Mahilani', start: [-5551, -13866], look: [325, 8], hi: 8, note: 'Cột bụi tối cao 8 km này được tàu Voyager 2 chụp năm 1989. Chưa ai thấy tận nơi: cái hố, các rãnh và tấm băng vỡ này là mô phỏng theo giả thuyết nắng làm nitơ bay hơi dưới lớp băng trong, khí dồn lại rồi phá vỡ mặt băng. Nay có còn phun không thì chưa ai biết.' });
SITE.enceladus.to = 'Về đỉnh sống băng';
SPOTS.mimas = [SITE.mimas, { ...SITE.mimas, to: 'Nhìn vào lòng hố', spot: 'sườn trong của hố Herschel trên Mimas, nhìn ra ngọn núi giữa hố', start: [-1510, 1312], look: [232, -8], hi: -8, doc: [236, -8, 70], note: 'Ngọn núi trước mặt nằm giữa hố, cách đây khoảng 67 km, cao hơn đáy hố khoảng 6 km. Mimas nhỏ nên đáy hố cong thấy rõ, nửa bên kia khuất sau chân trời. Sườn hố và đáy hố phía gần dựng từ ảnh tàu Cassini năm 2010, độ cao đo từ hai góc chụp nên chỉ gần đúng. Đỉnh và nửa sau ngọn núi nằm ngoài chỗ đo được, dựng theo mặt cắt của chính hố này. Đá, hố nhỏ và chi tiết dưới 250 m là mô phỏng.' }];
SPOTS.enceladus = [SITE.enceladus, { ...SITE.enceladus, to: 'Xuống miệng khe phun', spot: 'đáy khe nứt Damascus, cạnh một miệng khe đang phun', start: [-291.2, 1133.9], look: [303, 2], note: 'Đáy khe thấp hơn hai bên khoảng 100–200 m, theo ảnh tàu Cassini. Tàu đo được khe đang phun hơi nước và hạt băng, nhưng chưa có ảnh nào thấy rõ miệng khe: bề rộng, độ sâu, vách băng và gờ sương ở đây là mô phỏng. Trọng lực chỉ bằng 1/87 Trái Đất nên cú nhảy rất cao.' }];
SITE.io.to = 'Lên lại bờ cao';
SPOTS.io = [SITE.io, { ...SITE.io, to: 'Xuống mép hồ dung nham', spot: 'mép hồ dung nham Loki Patera', start: [-58, 30], look: [350, 5], sunLo: 40, note: 'Đường bờ hồ theo ảnh tàu Galileo và Voyager. Mặt hồ là lớp vỏ nguội, bên dưới còn nóng chảy. Gờ dung nham, tấm vỏ vênh, nón phun nhỏ và vết nứt đỏ là mô phỏng, dựng phỏng theo hồ dung nham trên Trái Đất.' }];
SITE.mars.to = 'Về hố Gale';
SPOTS.earth = [Object.assign(SITE.earth, { to: 'Về TP. Hồ Chí Minh' }), { place: 'Bolonia', to: 'Sang cồn cát Bolonia', spot: 'cồn cát Bolonia gần Tarifa, miền nam Tây Ban Nha', lat: 36.088899, lon: -5.788843, focus: 'sun', look: [95, 4], clim: [[10.8, 10.9, 12.4, 13, 14.9, 17.8, 19.4, 20, 19, 16.7, 13.9, 12.1], [15.2, 15.1, 16.3, 17.3, 19.4, 21.8, 23.9, 24.5, 23.1, 20.6, 17.9, 16.1]], air: SITE.earth.air, dem: 'bolonia', grit: .35, g: ['#77704c', '#968a62'], stone: ['#a8997c', '#8d7f66', '#c4b698'], pow: [1e-9, 2.3], wild: 1, amp: 5, mt: 420, cr: 0, rock: 40, dune: 1, note: 'Nơi nhật thực toàn phần ngày 2/8/2027 và nhật thực hình khuyên ngày 26/1/2028 đi qua. Bầu trời và giờ giấc tính theo vị trí thật, đứng trên đỉnh cồn cao 47 m, nhìn ra vịnh Bolonia. Địa hình và ảnh mặt đất từ máy bay: © Viện Địa lý Tây Ban Nha (IGN). Vị trí cây dò từ ảnh, nhà theo OpenStreetMap; dáng cây, nhà và sóng biển là mô phỏng.' }, { place: 'Mũi Né', to: 'Sang đồi cát Mũi Né', spot: 'đồi cát bay Mũi Né, Phan Thiết', lat: 10.948102, lon: 108.294468, focus: 'sun', look: [150, 0], clim: [[21.2, 22, 23.6, 25.3, 25.7, 25.1, 24.7, 24.7, 24.5, 24.2, 23.3, 21.9], [29.2, 29.4, 30.5, 31.9, 32.6, 32.1, 31.5, 31.4, 31.1, 30.9, 30.7, 29.8]], air: SITE.earth.air, dem: 'muine', grit: .35, g: ['#8a6238', '#a8783f'], stone: ['#b08a5c', '#8d6f4c', '#c9a878'], pow: [1e-9, 2.3], wild: 1, amp: 5, mt: 420, cr: 0, rock: 40, dune: 1, note: 'Nơi nhật thực toàn phần ngày 24/10/1995 đi qua. Địa hình thật từ dữ liệu độ cao vệ tinh, ảnh mặt đất: EOxCloudless (cloudless.eox.at) của EOX IT Services GmbH, có dữ liệu Copernicus Sentinel 2016 đã chỉnh sửa, độ nét 10 m. Nhà sau dốc đặt theo bản đồ OpenStreetMap; gợn cát, cây, kiểu nhà, làng chài, người, tàu thuyền và sóng biển là mô phỏng.' }];
{ const [, b, m] = SPOTS.earth; b.nth = 1; m.nth = 3;      // nth: thứ tự khi bấm nút chuyển chỗ
  SPOTS.earth.push({ ...b, nth: 2, place: 'Baelo Claudia', to: 'Sang phế tích Baelo Claudia', spot: 'phế tích thành phố La Mã Baelo Claudia bên bãi biển Bolonia, miền nam Tây Ban Nha', start: [1255.7, -63.2], look: [327, 3], note: 'Thành phố La Mã thế kỷ 1, nổi tiếng nhờ muối cá. Trước mặt là tòa án có tượng hoàng đế Trajan, xa hơn là ba ngôi đền, bên trái là nhà hát. Vị trí tường theo OpenStreetMap, vị trí cột đo từ ảnh máy bay; chiều cao, đá vụn và chi tiết là mô phỏng. Địa hình và ảnh mặt đất: © Viện Địa lý Tây Ban Nha (IGN).' });
  SPOTS.earth.push({ ...m, nth: 4, place: 'Bãi biển Mũi Né', to: 'Xuống bãi biển Mũi Né', spot: 'bãi biển dưới chân đồi cát Mũi Né, Phan Thiết', start: [801, 279], look: [128, 0], note: 'Tàu cá, ghe, thúng dựng bằng Blender theo kiểu tàu ở Phan Thiết; số lượng, chỗ đặt, màu sơn và sóng là mô phỏng. Địa hình thật từ dữ liệu độ cao vệ tinh, ảnh mặt đất: EOxCloudless (cloudless.eox.at) của EOX IT Services GmbH, có dữ liệu Copernicus Sentinel 2016 đã chỉnh sửa; màu cát ở mép biển là tô lại.' }); }
SPOTS.miranda = [SITE.miranda, { ...SITE.miranda, to: 'Lên mép vách', spot: 'mép trên vách Verona Rupes, cao hơn chân vách khoảng 10 km', start: [-8373.4, 2500], look: [134, -16], hi: -16, foot: 0, note: 'Thềm dưới kia thấp hơn chỗ này khoảng 10 km, hơn cả chiều cao đỉnh Everest. Miranda chỉ rộng 472 km nên chân trời cong thấy rõ và nằm thấp hơn ngang tầm mắt. Trọng lực rất yếu: thả rơi tự do từ độ cao này phải hơn 8 phút mới chạm đất. Vị trí, chiều cao và độ dốc đo từ một ảnh Voyager 2 năm 1986 nên có thể lệch vài km; mặt đất và rãnh vách là mô phỏng.' }];
SITE.miranda.to = 'Xuống chân vách';
SPOTS.titania = [SITE.titania, { ...SITE.titania, ev: 1.05, to: 'Sang hẻm Messina', spot: 'chân một vách băng trong hẻm Messina, vết nứt dài gần 1.500 km trên Titania', lat: -8.92, lon: 348.37, start: [10000, 19000], look: [75, 7], sunLo: 2, far: 28000, dem: 'messina', nut: 1, bang: { mix: [0, 1, 4, 7, 5, 3, 0, 2], frost: '#8d8680', deep: '#6b757b', dirt: '#57504a', dk: .85, hoar: .82, tone: [.8, .78, .75] }, vd: { frost: '#8b847d', deep: '#5f696f', dirt: '#645d57', dk: .5, hoar: .84, tone: [.66, .65, .63] }, note: 'Hẻm ở đây sâu khoảng 3 km, có lẽ nứt ra khi nước bên trong đông lại làm lớp vỏ băng phồng lên. Dáng hẻm dựng từ ảnh Voyager 2 năm 1986 (2,9 km mỗi điểm), độ cao tính từ bóng nắng nên chỉ gần đúng. Các bậc vách băng, tảng băng lở, hố nhỏ và chi tiết dưới 3 km là mô phỏng.' }];
SITE.titania.to = 'Về hố Gertrude';
SITE.charon.to = 'Về hẻm Mandjet';
SPOTS.charon = [SITE.charon, { ...SITE.charon, to: 'Sang hẻm Serenity', spot: 'đáy hẻm Serenity trên Charon, dưới chân vách cao khoảng 6 km', lat: 17.635, lon: 10.156, look: [135, 13], hi: 13, dem: 'serenity', hero: [84, 34], note: 'Serenity thuộc dải hẻm và vách đứt gãy dài hơn 1.000 km vắt ngang Charon, tàu New Horizons thấy ở đây năm vụ lở lớn. Đứng đây thấy được chừng 4 km phía dưới của vách. Sao Diêm Vương ở gần đỉnh đầu, ngẩng lên phía nam là thấy, luôn đứng yên một chỗ. Dáng hẻm và mảng sáng tối theo dữ liệu tàu New Horizons (300 m mỗi điểm); rãnh trên vách, hố nhỏ, tảng băng lở, chi tiết dưới 600 m và hố, vân nhỏ trên mặt Sao Diêm Vương là mô phỏng.' }];
SITE.callisto.to = 'Về rừng tháp băng';
SPOTS.callisto = [SITE.callisto, { ...SITE.callisto, to: 'Sang vách Valhalla thấy Sao Mộc', spot: 'mép một vách đứt gãy ở vòng ngoài Valhalla, bán cầu luôn thấy Sao Mộc trên Callisto', lat: 37.5665, lon: 325.6812, focus: 'jupiter', rise: 0, dusk: 1, lead: .017, start: [60, 150], look: [139, 15], hi: 15, far: 20000, dem: 'valhalla', val: 1, note: 'Valhalla là dấu vết một vụ va chạm rất lớn, các vòng đứt gãy trải rộng gần 4.000 km. Sao Mộc luôn đứng yên một chỗ trên trời, to gấp khoảng 8 lần Mặt Trăng nhìn từ Trái Đất. Dáng vách, các gò băng sáng và đỉnh núi nhô khỏi bóng tối dựng theo ảnh tàu Galileo chụp năm 1996 (46–90 m mỗi điểm); chiều cao tính từ bóng nắng nên chỉ gần đúng. Sườn vách khuất trong bóng lúc chụp, rãnh lở, băng vỡ và chi tiết dưới 40 m là mô phỏng.' }];
SITE.phobos.to = 'Về mép hố Stickney';
SPOTS.phobos = [SITE.phobos, { ...SITE.phobos, to: 'Đến tảng đá Monolith', spot: 'cạnh Monolith, tảng đá đứng một mình cao hơn 20 m trên Phobos', lat: 35.39, lon: 345.1, start: [-18, -41], look: [156, 9], hi: 26, sunLo: 18, far: 1600, grav: .004, dem: 'monolith', bo: 0, mono: 1, note: 'Tàu Mars Global Surveyor chụp tảng đá này năm 1998, bóng của nó đổ dài trên mặt đất. Vị trí và cỡ (khoảng 22 × 26 m) đo từ ảnh đó, 231 tảng đá quanh đây cũng đặt theo ảnh; hình dạng chi tiết là mô phỏng. Nhảy một cái bay cao khoảng 170 m, gần 10 phút mới rơi xuống. Đang bay bấm Space lần nữa để phụt khí hạ xuống, có thể đáp lên đỉnh tảng đá.' }];
SPOTS.mars = [SITE.mars, { to: 'Sang hẻm Valles Marineris', spot: 'sống núi trên vách hẻm Coprates, một nhánh của Valles Marineris', lat: -13.70057, lon: 293.61196, focus: 'sun', start: [24, -912], look: [130, -4], lead: .1, sunAt: ['up', 20], haze: 34000, soil: ['mars', 'rock'], dust: .75, bld: { n: .16, d: [.9, 3.2], bury: .3, hero: [[-6, -1.2, 1.6, 6, 1], [5.4, -3.4, 1.2, 7, 2.4], [10, 6, 2.2, 4, .8]] }, dem: 'coprates', canyon: 1, rill: 1, vd: { a: '#744629', b: '#9a6843', dust: '#5c4029', du: .75, lay: .7, fs: .55 }, dark: '#4a3c2e', air: [.68, '#9c8068', '#cbb094', '#b8cadb'], ev: 1.15, g: ['#8d6d55', '#a4866f'], stone: ['#7a6655', '#8a725e', '#9c8975'], cfa: .035, gravel: '#4e4739', kp: .75, so: [0, 1.1, 1, .7], amp: 9, mt: 1500, cr: .35, rock: 900, note: 'Đáy vực thấp hơn chỗ đứng khoảng 8 km. Địa hình (20 m) và vệt đất (5 m) theo ảnh vệ tinh NASA/USGS, vách phân lớp, đá và chi tiết nhỏ hơn là mô phỏng.' }, { to: 'Sang châu thổ Jezero', spot: 'chân vách châu thổ sông cổ trong hố Jezero, trước xe Perseverance', lat: 18.45853, lon: 77.40725, focus: 'sun', start: [-1.2, 16.6], look: [18, 3.5], doc: [22, 4, 74], hi: 5, fov: 50, lead: .108, dem: 'jezero', pho: 1, ma: 1, op: .3, gain: 1.12, air: [.72, '#9f8059', '#c0a57b', '#a4bdd9'], g: ['#7a4e35', '#94694a'], lo: '#bf966c', toi: '#4c3a2f', vach: '#6b4731', stone: ['#5a4d44', '#8a6847', '#b08c62'], cfa: .045, da: { kit: 'jezero', near: [15, 9, 4], mix: [[7, 8, 1, 7, 8, 2, 7, 3], [7, 8, 7, 5, 8, 1, 7, 8], [7, 8, 7, 8, 7, 8, 7, 8]], a: '#5f564f', b: '#857769', dust: '#8a5f3c', du: .55, lay: 0, sac: ['#ffffff', '#ffd9b0', '#ffc089'] }, dv: { a: '#84603f', b: '#b98f62', dust: '#8f6540', du: .6, lay: .8, fs: .8 }, amp: 9, mt: 1500, cr: .35, rock: 900, note: 'Khoảng 3,5 tỉ năm trước, một con sông đổ vào hồ ở đây và để lại châu thổ; vách trước mặt là mép châu thổ, cao khoảng 40 m. Xe Perseverance đậu đúng chỗ này ngày 22/8/2022, còn trực thăng Ingenuity, nhỏ hơn nhiều, đậu cách xe 24 m về phía bắc vào tháng 1/2023; hai lúc khác nhau, trang đặt chung cho dễ thấy, và cả hai nay không còn ở đó. Dáng đất, gợn cát, chỗ sáng chỗ sẫm và chỗ nằm của các tảng đá trên 1 m lấy từ ảnh vệ tinh HiRISE (25 cm mỗi điểm, độ cao 1 m). Đá nhỏ, vết nứt, thớ đá, hình dạng từng gờ đá và chi tiết dưới 25 cm là mô phỏng.' }];
const home = () => { const [x, z] = SITE[S.at].start || [0, 0]; return { x, z, vx: 0, vz: 0 }; };      // start: chỗ đứng lúc đầu, tính từ tâm bản đồ địa hình (m)
const FACT = {
  mercury: 'Gần Mặt Trời nhất. Một ngày ở đây dài 176 ngày Trái Đất.', venus: 'Nóng khoảng 465 °C, mây axit che kín quanh năm. Ảnh trên bản đồ là ảnh radar nhìn xuyên mây.', earth: 'Nhà của chúng ta.', mars: 'Hoàng hôn màu xanh, có hai vệ tinh nhỏ là Phobos và Deimos.',
  jupiter: 'Hành tinh khí, không có mặt đất. Lơ lửng trong tầng mây, hoặc ngắm nó từ Io và Europa.', saturn: 'Hành tinh khí. Vào tầng mây để thấy vành đai vắt ngang trời, hoặc xuống Enceladus, Titan.', uranus: 'Hành tinh băng khổng lồ, trục nghiêng 98°. Vào tầng mây, hoặc ngắm từ Titania.', neptune: 'Hành tinh xa Mặt Trời nhất. Vào tầng mây, hoặc ngắm từ Triton.', pluto: 'Hành tinh lùn. Charon luôn treo một chỗ trên trời.',
  ceres: 'Hành tinh lùn, vật thể lớn nhất trong vành đai tiểu hành tinh. Đáp xuống được cạnh vòm muối trắng trong hố Occator.', vesta: 'Tiểu hành tinh lớn thứ hai trong vành đai. Tàu Dawn bay quanh năm 2011–2012.', eros: 'Tiểu hành tinh dài 34 km, đi gần Trái Đất. Tàu NEAR Shoemaker đáp xuống năm 2001.', itokawa: 'Đống đá vụn dài hơn 500 m. Tàu Hayabusa của Nhật mang mẫu về năm 2010.', bennu: 'Tàu OSIRIS-REx lấy mẫu năm 2020, đưa về Trái Đất năm 2023. Đáp xuống được đúng chỗ lấy mẫu.', apophis: 'Rộng khoảng 340 m. Ngày 13/4/2029 bay sát Trái Đất, gần hơn cả vệ tinh địa tĩnh, nhưng không va chạm. Hình cầu ở đây chỉ là tượng trưng.', haumea: 'Hành tinh lùn hình quả trứng, tự quay một vòng chỉ mất khoảng 4 giờ.', makemake: 'Hành tinh lùn trong vành đai Kuiper.', eris: 'Hành tinh lùn nặng hơn Sao Diêm Vương, quỹ đạo rất nghiêng.',
  halley: 'Sao chổi nổi tiếng nhất, khoảng 76 năm quay lại một lần.', encke: 'Sao chổi có chu kỳ rất ngắn, chỉ khoảng 3,3 năm.', cg67p: 'Tàu Rosetta từng bay quanh và thả tàu Philae xuống năm 2014. Đáp xuống được ở bãi Hapi, chỗ thắt giữa hai khối.', swift: 'Nguồn của mưa sao băng Perseid vào tháng 8.', tempel: 'Nguồn của mưa sao băng Leonid vào tháng 11.',
  voyager1: 'Phóng năm 1977, vật thể nhân tạo bay xa nhất. Đã ra khỏi vùng gió Mặt Trời.', voyager2: 'Phóng năm 1977, tàu duy nhất từng ghé Sao Thiên Vương và Sao Hải Vương.', newhorizons: 'Phóng năm 2006, bay ngang Sao Diêm Vương năm 2015.',
  sun: 'Không phải lửa cháy: lõi 15 triệu °C ép hydro thành heli, còn bề mặt là khí sôi 5.500 °C. Nhìn từ vũ trụ nó màu trắng.'
};
const LAND = { mercury: ['mercury'], venus: ['venus'], earth: ['earth', 'moon'], mars: ['mars', 'phobos', 'deimos'], jupiter: ['jupiter', 'io', 'europa', 'ganymede', 'callisto'], saturn: ['saturn', 'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus'], uranus: ['uranus', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon'], neptune: ['neptune', 'proteus', 'triton'], pluto: ['pluto', 'charon'], sun: [] };
for (const id in BODY) if (BODY[id].minor && !BODY[id].par) LAND[id] = SITE[id] ? [id] : [];

const MFACT = {
  moon: 'Vệ tinh duy nhất của Trái Đất.', phobos: 'Bay rất sát Sao Hỏa, mỗi ngày quay hơn ba vòng.', deimos: 'Vệ tinh nhỏ và xa hơn của Sao Hỏa.',
  io: 'Nơi có núi lửa hoạt động mạnh nhất Hệ Mặt Trời.', europa: 'Vỏ băng nứt nẻ, bên dưới có thể là đại dương.', ganymede: 'Vệ tinh lớn nhất Hệ Mặt Trời, to hơn Sao Thủy.', callisto: 'Bề mặt cổ, dày đặc hố va chạm.',
  mimas: 'Có hố Herschel rất lớn so với kích thước của nó.', enceladus: 'Phun hơi nước và băng từ cực nam.', tethys: 'Có hẻm núi Ithaca dài hơn 1.000 km.', dione: 'Có các vách băng sáng dài.', rhea: 'Vệ tinh lớn thứ hai của Sao Thổ.', titan: 'Có khí quyển dày và hồ mêtan lỏng.', iapetus: 'Một nửa tối, một nửa sáng.',
  miranda: 'Bề mặt chắp vá, có vách đá rất cao.', ariel: 'Vệ tinh sáng nhất của Sao Thiên Vương.', umbriel: 'Vệ tinh lớn tối nhất của Sao Thiên Vương.', titania: 'Vệ tinh lớn nhất của Sao Thiên Vương.', oberon: 'Vệ tinh lớn nằm xa Sao Thiên Vương nhất.',
  proteus: 'Vệ tinh lớn thứ hai của Sao Hải Vương.', triton: 'Quay ngược chiều với Sao Hải Vương.', charon: 'To bằng nửa Sao Diêm Vương.'
};
const MOONS = {}; for (const id in BODY) if (BODY[id].par) (MOONS[BODY[id].par] ??= []).push(id);
const landOf = id => LAND[id] || (SITE[id] ? [id] : []);
for (const id of ['mimas', 'tethys', 'dione', 'iapetus', 'mercury', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'neptune', 'earth-may', 'earth-dem', 'io', 'europa', 'ganymede', 'callisto', 'enceladus', 'rhea', 'triton', 'charon', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'ceres']) TEX[id] ||= `textures/${id}.jpg`;
TEX.venus = 'textures/venus-may.jpg';
TEX.pluto = 'textures/pluto-globe.jpg';      // textures/pluto.jpg là ảnh mặt đất ở chỗ đáp

/* ---------- Trạng thái ---------- */
const MD0 = 136;                            // khoảng cách máy quay khi xem toàn hệ
const S = { view: 'land', at: 'mars', time: Date.now(), play: false, sel: 'sun', lock: false, az: 180, alt: 10, fov: 60, tag: true, orbit: true, trail: true, belt: true, dwarf: true, ast: true, comet: true, craft: true, air: true, cld: true, man: true, info: true, dist: 8.5, mAz: -50, mEl: 50, mD: MD0, mSel: 'earth', mAt: null, mZ: null };

/* ---------- Dựng hình ---------- */
const cv = $('gl'), gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
const LITE = matchMedia('(pointer:coarse)').matches;      // điện thoại, máy tính bảng: ảnh 2K, bóng 1024, độ nét tự giảm khi chậm
// WEAK: card đồ họa tích hợp, bớt vài thứ khó nhận ra ở nơi có vân đất cho đỡ giật
const WEAK = LITE || (() => { const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return /intel(?!.*arc)|swiftshader|basic render/i.test(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''); })();const ANI = LITE ? 4 : 6;                       // lọc xiên cho vân nền, để nhìn là là mặt đất ra xa vẫn nét; mức 16 nhìn gần như y hệt mà card Intel chậm thêm 8–10 ms
gl.autoClear = false; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const sky = new THREE.Scene(), land = new THREE.Scene(), map = new THREE.Scene();
// Đường cong sáng tối kiểu phim (Uchimura): chỗ tối sâu hơn, chỗ chói cong dần chứ không cháy trắng. Chỉ dùng cho nơi có vân đất
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec4 filmy(vec4 x){const float m=.2,l=.35,c=1.4,S=m+(1.-m)*l,C=1./(1.-S);vec4 a=1.-smoothstep(vec4(0.),vec4(m),x),b=step(vec4(S),x);return m*pow(max(x,1e-5)/m,vec4(c))*a+x*(1.-a-b)+(1.-(1.-S)*exp(-C*(x-S)))*b;}
  vec3 CustomToneMapping(vec3 x){x*=toneMappingExposure;x*=pow(clamp(dot(x,vec3(.2126,.7152,.0722))/.48,.09,1.8),.72);float L=max(dot(x,vec3(.2126,.7152,.0722)),1e-5);vec4 f=filmy(vec4(x,L));return mix(f.rgb,min(x*f.a/L,1.),.65);}`);
const cam = new THREE.PerspectiveCamera(60, 1, .3, 90000), mcam = new THREE.PerspectiveCamera(45, 1, .004, 200);
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*ns(p)+.25*ns(p*2.1)+.13*ns(p*4.3)+.07*ns(p*8.7);}`;
const over = m => Object.assign(m, { transparent: true, depthTest: false, depthWrite: false });

// Quả cầu thiên thể: ảnh NASA nếu có, không thì tô bằng nhiễu
const sph = new THREE.SphereGeometry(1, 128, 80), tex = {};
TEX.radar = 'textures/venus.jpg';            // chỉ dùng trên bản đồ, nhìn từ xa Sao Kim chỉ thấy mây
function texture(id) {
  if (!TEX[id]) return null;
  if (tex[id]) return tex[id]; let done; const base = new Promise(r => done = r);
  return tex[id] = Object.assign(new THREE.TextureLoader().load(TEX[id], done, undefined, done), { wrapS: THREE.RepeatWrapping, anisotropy: 8, base });      // base: xong khi ảnh thường đã tải
}
// Bản nét 4096 x 2048 (vệ tinh Sao Thiên Vương: 2048 x 1024, vì ảnh Voyager 2 chỉ tới đó) chỉ tải khi nhìn gần: thay ảnh ngay trong texture đang dùng, nên mọi quả cầu cùng nét lên
const FINE = { mercury: ['mercury'], venus: ['venus'], earth: ['earth', 'earth-may', 'earth-dem'], moon: ['moon'], mars: ['mars'], jupiter: ['jupiter'], saturn: ['saturn'] }, fined = new Set();
for (const id of ['io', 'europa', 'ganymede', 'callisto', 'enceladus', 'tethys', 'dione', 'rhea', 'iapetus', 'triton', 'pluto', 'charon', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'ceres']) FINE[id] = [id];
function sharpen(id, onMap) {
  if (gl.capabilities.maxTextureSize < 4096) return;
  for (const k of [...onMap && id === 'venus' ? ['radar'] : FINE[id] || [], ...HGT[id] ? [id + '-cao'] : []]) {
    if (!fined.has(k)) { fined.add(k); loadFine(k); }
  }
}
// Độ nổi của bề mặt khi nắng chiếu xiên. HGT: nơi có bản đồ độ cao thật (textures/<tên>-cao.webp): [độ cao ứng với mức trắng nhất (m), nhấn thêm mấy lần]. PIC: nơi chưa có thì suy từ chỗ sáng chỗ tối trong ảnh. SOFT: không khí làm ranh giới ngày đêm nhòe tới đâu
const HGT = { moon: [5000, 1.25], mars: [6000, 1.4], mercury: [4000, 1.4], pluto: [3000, 1.3], charon: [5000, 1], venus: [3500, 3] };
const PIC = { io: .3, europa: .32, ganymede: .4, callisto: .45, mimas: .4, enceladus: .45, tethys: .45, dione: .45, rhea: .45, iapetus: .4, miranda: .4, ariel: .4, umbriel: .4, titania: .4, oberon: .4, triton: .35, pluto: .25, charon: .25, phobos: .4, deimos: .4, venus: .2, jupiter: .2, saturn: .08, neptune: .08 };
const SOFT = { venus: .14, earth: .07, mars: .04, titan: .2, jupiter: .1, saturn: .12, uranus: .17, neptune: .15, triton: .01, pluto: .012 };
const bump = {}, rise = [], bumpOf = id => bump[id] ||= { hm: { value: null }, hk: { value: new THREE.Vector4(HGT[id] ? HGT[id][0] * HGT[id][1] / 1000 / BODY[id].R : 0, 0, PIC[id] || 0, SOFT[id] || 0) } };      // dùng chung cho quả cầu trên trời và trên bản đồ
// Nạp cả ảnh 4K lên card đồ họa một lúc mất 50 đến 200 mili giây, làm giữa lúc máy quay bay là khựng. Nên giải mã ở luồng khác, đợi máy quay tới nơi rồi mới nạp, mỗi khung hình một dải. Đủ các dải mới thay ảnh cũ
// three.js hỏi lại card đồ họa vài thông số trước mỗi lần chép, lần nào cũng phải đứng đợi. Các thông số đó luôn là 0 nên trả lời thay luôn
const quick = f => { const x = gl.getContext(); x.getParameter = () => 0; try { f(); } finally { delete x.getParameter; } };
const fineQ = [], ROWS = 16, flying = () => S.view === 'land' ? !!tw : !!(trip || mv && !mv.out); let decode = Promise.resolve();
async function loadFine(k) {
  try {
    const hi = k.endsWith('-cao') && k.slice(0, -4), r = await fetch(hi ? `textures/${k}.webp` : TEX[k].replace('.jpg', BODY[k]?.par === 'uranus' ? '-2k.jpg' : '-4k.jpg')); if (!r.ok) throw Error(r.status); const file = await r.blob(), turn = decode; let next; decode = new Promise(f => next = f);      // giải mã từng ảnh một, cũng chỉ khi máy quay đứng yên
    try { await turn; while (flying()) await new Promise(f => setTimeout(f, 60));
    const raw = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, pic = await createImageBitmap(file, { imageOrientation: 'flipY', ...raw, ...LITE && { resizeWidth: 2048, resizeHeight: 1024, resizeQuality: 'high' } }), { width, height } = pic, h = height / ROWS;
    const rows = await Promise.all(Array.from({ length: ROWS }, (_, i) => createImageBitmap(pic, 0, i * h, width, h, raw))); pic.close(); if (!hi) await texture(k).base;
    const nt = Object.assign(new THREE.Texture({ width, height }), { wrapS: THREE.RepeatWrapping, anisotropy: hi ? 1 : 8, flipY: false, base: Promise.resolve(), ...hi && { format: THREE.RedFormat } }); nt.source.dataReady = false; nt.needsUpdate = true;
    fineQ.push(() => { gl.initTexture(nt); nt.generateMipmaps = false; }, ...rows.map((b, i) => () => { nt.generateMipmaps = i === ROWS - 1; quick(() => gl.copyTextureToTexture(new THREE.Texture(b), nt, null, new THREE.Vector2(0, i * h))); b.close(); }), () => {
      if (hi) { bumpOf(hi).hm.value = nt; tex[k]?.dispose(); tex[k] = nt; rise.push(bumpOf(hi).hk.value); return; }
      const old = tex[k]; tex[k] = nt; for (const s of [map, sky, land]) s.traverse(o => { const u = o.material?.uniforms; for (const n in u) if (u[n].value === old) u[n].value = nt; }); old.dispose();
    });
    } finally { next(); }
  } catch (e) { console.warn('Không tải được ảnh nét:', k, e); }
}
cv.addEventListener('webglcontextrestored', () => { for (const k of fined) if (TEX[k]) loadFine(k); });
const upload = () => { if (fineQ.length && !flying()) fineQ.shift()(); for (const v of rise) v.y = Math.min(1, v.y + (calm ? 1 : .03)); while (rise[0]?.y >= 1) rise.shift(); };      // địa hình vừa tải xong thì nổi dần lên
// Chỉnh màu ảnh: [nhân đỏ, lục, lam, độ đậm]. RIM: [màu viền khí quyển, độ mạnh]; HALO: độ dày quầng khí quyển vẽ trên bản đồ (phần bán kính, dày hơn thật cho dễ thấy)
const TONE = { mars: [.97, .98, .86, .68], jupiter: [1, .89, .74, 1.12], saturn: [.93, .87, .74, 1.1], neptune: [1.32, 1.6, 1.46, .44], mercury: [.6, .57, .53, 1], venus: [1, .98, .9, .8] };
// GAS: lớp khí được mô phỏng thật bằng cách lần theo tia nhìn: [màu bụi khí khi có nắng, độ dày quang học nhìn thẳng xuống, bề dày khí (phần bán kính, cỡ số đo thật), độ phơi sáng].
// Viền sáng, dải chuyển sáng - trung gian - tối, hoàng hôn và quầng mờ ngoài mép đều từ một phép tính này mà ra. Màu và độ dày bụi chọn cho dễ nhìn. Trái Đất giữ cách tô riêng (RIM, HALO)
const GAS = { venus: [.98, .86, .62, .1, .0002, 1.2], mars: [.96, .85, .72, .085, .0002, .92], titan: [.98, .8, .5, .06, .0002, 1.16], jupiter: [.95, .88, .78, .05, .0002, 1.17], saturn: [.97, .89, .7, .05, .0002, 1.12], uranus: [.74, .91, .93, .06, .0002, 1.04], neptune: [.55, .76, .97, .06, .0002, 1.16] };
// Nơi chỉ thấy tầng mây, không thấy mặt đất: nắng chui vào mây rồi tán ra nên đĩa tối và mờ dần về mép, chỗ sáng nhất nằm bên trong; viền chỉ còn một lớp sương mảnh. LD: tối về mép nhanh hay chậm, VEIL: sương che dải mây ở gần mép tới đâu, PUFF: mây nổi bao nhiêu (suy từ ảnh: chỗ sáng coi như cao hơn)
const CLOUD = Object.fromEntries(Object.entries({ jupiter: [.24, .55, .6], saturn: [.22, .8, .5], uranus: [.17, 1, 0], neptune: [.18, .8, .5], titan: [.2, 1, 0] }).map(([id, [a, b, c]]) => [id, { CLOUD: 1, LD: a.toFixed(3), VEIL: b.toFixed(3), PUFF: c.toFixed(3), ...id === 'titan' && { SHELL: 1 } }]));
const gasU = id => { const g = GAS[id]; return { gas: { value: new THREE.Vector3(...g.slice(0, 3).map(x => x ** .4545 / g[5] * 1.3)) }, ga: { value: new THREE.Vector4(...g.slice(3), SOFT[id] || .05) } }; };
// sf: bụi khí tán xạ nắng qua khỏi ranh giới ngày đêm (độ mềm SOFT), nên sáng chuyển sang tối từ từ. Nắng tới bụi chỉ mất .5 phần tính theo độ dày, vì bụi chủ yếu tán xạ nắng đi tiếp về phía trước. ch: lượng khí trên đường nắng tới một điểm (công thức Chapman cho lớp khí cong, xuống dưới chân trời thì thành bóng của chính hành tinh). gasL: đi dọc tia nhìn ra phía mắt, mỗi đoạn che bớt phần phía sau và hắt thêm nắng. film: ra màu trên màn hình
const GASF = `
    #ifdef CRISP
    #define EX vec3(.56,.65,.71)
    #define WARM vec3(1.,.97,.77)
    #else
    #define EX vec3(.6)
    #define WARM vec3(1.)
    #endif
    #ifdef CLOUD
    #define HZ .5
    #else
    #define HZ 1.
    #endif
    uniform vec3 gas;uniform vec4 ga;float sf(float m){return max((m+ga.w)/(1.+ga.w),0.);}float ch(float r,float m){float H=ga.y,c=sqrt(1.5708*r/H),e=exp((1.-r)/H),k=e*c/((c-1.)*abs(m)+1.);if(m>=0.)return k;float x=r*sqrt(max(1.-m*m,0.));return max(2.*sqrt(1.5708*x/H)*exp(min((1.-x)/H,12.))-k,0.);}
    vec3 gasL(vec3 I,vec3 p,vec3 v,float a,float b,float n,vec3 l){vec3 x=ga.x*vec3(.88,1.,1.16);
      for(int i=0;i<STEP;i++){float s=mix(a,1.,float(i)/float(STEP)),q=mix(a,1.,float(i+1)/float(STEP));s*=b*abs(s);q*=b*abs(q);vec3 y=p+v*(s+q)*.5;float r=max(length(y),1.),m=dot(y,l)/r;
      vec3 S=gas*1.2*HZ*pow(vec3(sf(m)+1e-5),EX);      // lớp bụi nhận đúng lượng nắng như mặt đất ngay dưới nó, nên đất sáng thì mép sáng, đất tối thì mép tắt theo
      I=mix(I,S,1.-exp(-x*n*exp((1.-r)/ga.y)*(q-s)/ga.y));}return I;}
    vec3 film(vec3 I){return pow(max(I*ga.z,0.)+1e-6,vec3(2.2));}`;
const RIM = { venus: [1, .85, .55, .45], earth: [.35, .6, 1, .95], mars: [.85, .62, .45, .35], titan: [.95, .65, .3, .5], jupiter: [.8, .72, .62, .12], saturn: [.9, .8, .6, .12], uranus: [.65, .95, 1, .3], neptune: [.45, .65, 1, .4] }, HALO = { venus: .055, earth: .035, mars: .06, titan: .06, jupiter: .03, uranus: .03, neptune: .035 };
const ringT = Object.assign(new THREE.TextureLoader().load('textures/saturn-ring.png'), { minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 });
const RINGF = `uniform sampler2D rt;vec4 rg(float q){return texture2D(rt,vec2((q-1.166)/1.181,.5));}`;      // q: cách tâm bao nhiêu bán kính Sao Thổ, canh theo khe Cassini và khe Encke
const HF = `uniform vec3 L,tint;uniform float th,k;varying vec3 w,C;varying float R;void main(){vec3 d=normalize(w-cameraPosition),c=C-cameraPosition;float b=dot(d,c);vec3 q=cameraPosition+d*b-C;float x=(length(q)/R-1.)/th;if(x>1.)discard;x=max(x,0.);float z=dot(normalize(q),L),l=smoothstep(-.35,.45,z);gl_FragColor=vec4(tint*k*l*exp(-x*3.2)*(1.-x),1.);}`;
// Phần khí nhô ra ngoài mép, cộng với quầng lóa của ống kính: mép càng sáng thì hào quang quanh chỗ đó càng rõ, phía tối không có. HR: hào quang tỏa ra tới bao nhiêu bán kính
const HR = .24, GF = GASF + `uniform vec3 L;varying vec3 o,Lo,Eo;void main(){vec3 v=normalize(Eo),l=normalize(Lo),q=o-v*dot(o,v);float r=length(q),t=1.+9.*ga.y,h=max(r-1.,0.),e=1.-h/${HR};if(e<=0.)discard;vec3 n=q/r,c=vec3(0.);
    if(r<t){float k=max(r,1.);c=max(film(gasL(vec3(0.),n*k,v,-1.,sqrt(max(t*t-k*k,0.)),1.,l))-film(vec3(0.)),0.);c=(min(c,.8)+.2*(1.-exp(-max(c-.8,0.)/.2)))*smoothstep(.0003,.001,ga.y);}
    float m=dot(n,l);
    vec3 b=film(gas*pow(sf(m)+1e-5,1.05)*vec3(1.,1.,1.06));
    b/=max(1.,max(b.r,max(b.g,b.b)));
    #ifdef CLOUD
    b*=.42;
    #endif
    c=max(c,0.)+b*(1.-c)*(.3*exp(-h/.005)+.22*exp(-h/.013)+.2*exp(-h/.045))*e*e;
    #ifdef SHELL
    {float z=(h-.045)/.011;c+=vec3(.3,.34,.6)*.36*pow(sf(m)+1e-5,.7)*(exp(-z*z)+.35*exp(-h/.02));}      // Titan: lớp sương mỏng tách rời, ngả xanh tím, nằm cao hơn lớp sương chính
    #endif
    gl_FragColor=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`;
function ball(id, depth) {
  if (id === 'sun') return new THREE.Mesh(sph, sunMat(NOISE, LITE, depth ? 1 : 0));
  const a = RIM[id] || [0, 0, 0, 0], g = TONE[id] || [1, 1, 1, 1], fx = id === 'earth' ? 1 : id === 'saturn' ? 3 : id === 'mars' ? 4 : 0;
  const t = texture(depth && id === 'venus' ? 'radar' : id), c = new THREE.Color(BODY[id].col); c.convertLinearToSRGB();
  const m = new THREE.ShaderMaterial({
    defines: { ...HGT[id] && (depth || id !== 'venus') && { HGT: 1 }, ...id === 'mars' && { CRISP: 1 }, ...GAS[id] && { GAS: 1, STEP: LITE ? 6 : 10, ...CLOUD[id] } }, uniforms: { ...GAS[id] && gasU(id), map: { value: t }, has: { value: t ? 1 : 0 }, col: { value: c }, L: { value: new THREE.Vector3(1, 0, 0) }, fx: { value: fx }, air: { value: new THREE.Vector4(...a) }, tone: { value: new THREE.Vector4(...(depth && id === 'venus' ? [.95, .92, .9, .75] : g)) }, limb: { value: { jupiter: .4, saturn: .4, uranus: .35, neptune: .35, venus: depth ? 0 : .3, titan: .3 }[id] || 0 }, may: { value: fx === 1 ? texture('earth-may') : null }, dem: { value: fx === 1 ? texture('earth-dem') : null }, rt: { value: fx === 3 ? ringT : null }, kind: { value: /uranus|titan$/.test(id) ? 1 : 0 }, es: { value: new THREE.Vector3() }, er: { value: new THREE.Vector2() }, sh: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, sa: { value: 0 }, amb: { value: .012 }, ...(id !== 'venus' || depth ? bumpOf(id) : { hm: { value: null }, hk: { value: new THREE.Vector4(0, 0, .04, SOFT.venus) } }), gain: { value: { mercury: 2.2, earth: 1.6, moon: 1.45, mars: 1.32, callisto: 1.8, phobos: 1.6, jupiter: 1.22, saturn: 1.12, uranus: .95, neptune: 1.1, titan: 1.02, ceres: 1.45 }[id] || 1.3 } },
    vertexShader: `uniform vec3 L;varying vec2 u;varying vec3 n,o,w,Lo,Eo;void main(){u=uv;o=position;mat3 M=mat3(modelMatrix);w=(modelMatrix*vec4(position,1.)).xyz;vec3 S=vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]));Lo=(transpose(M)*L)/S;Eo=(transpose(M)*(cameraPosition-w))/S;n=normalize(M*(normal/vec3(1.,1.,1.)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: NOISE + RINGF + (GAS[id] ? GASF : '') + `varying vec3 Eo;uniform sampler2D map,may,dem;uniform float has,amb,gain,limb;uniform int kind,fx;uniform vec4 air,tone,hk;uniform sampler2D hm;varying vec3 w,Lo;uniform vec3 col,L,es;uniform vec2 er;uniform vec4 sh[3];uniform float sa;varying vec2 u;varying vec3 n,o;
    float hh(vec2 q,float b){float v=textureLod(hm,q,b).r*2.-1.;return sign(v)*pow(abs(v)+1e-6,1.613)*hk.x;}
    void main(){vec3 c=col;if(has>.5){c=texture2D(map,u).rgb;float wh=limb<.01&&air.w>0.?smoothstep(.5,.8,min(c.r,min(c.g,c.b))):0.;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,tone.w)*mix(tone.rgb,vec3(.97,.95,.92),wh);}else if(kind==0){float f=fb(o*4.),g=fb(o*17.);c*=.62+.45*f+.35*(g-.4);}else if(kind==1){c*=.93+.12*fb(vec3(o.x*.7,o.y*7.,o.z*.7));c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*1.1,.2*smoothstep(.5,.92,abs(o.y)));}
    #ifdef CLOUD
    if(has>.5){float s=1.-max(dot(normalize(n),normalize(cameraPosition-w)),0.);c*=mix(vec3(1.),(texture2D(map,u,4.5).rgb+.02)/(texture2D(map,u).rgb+.02),VEIL*s*s*s);}      // càng gần mép càng nhìn xuyên nhiều sương, nên dải mây nhạt và nhòe đi
    #endif
    #ifdef GAS
    if(kind==1)c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,c.b>c.r?1.5:1.1),0.);      // Sao Thiên Vương: tăng độ đậm màu cho phần giữa khỏi xám
    #endif
    #ifdef CRISP
    if(has>.5){vec3 W=vec3(.3,.59,.11);float a=dot(texture2D(map,u).rgb,W)+.02,b=dot(texture2D(map,u,3.5).rgb,W)+.02,e=dot(texture2D(map,u,6.5).rgb,W)+.02;float s=1.-max(dot(normalize(n),normalize(cameraPosition-w)),0.);c*=pow(clamp(a/b,.4,2.),.55+1.3*s)*pow(clamp(b/e,.5,1.6),1.+.6*s);c*=mix(vec3(1.),vec3(1.05,.86,.72),smoothstep(.4,.2,dot(c,W)));}      // Sao Hỏa: tăng chênh lệch sáng tối giữa các mảng đất gần nhau; đá bazan sẫm ngả nâu
    #endif
    vec3 N=normalize(n),E=normalize(cameraPosition-w);float mu=max(dot(N,E),0.),d=dot(N,L);
    float cl=0.,sea=0.;vec3 city=vec3(0.);
    if(fx==1){sea=smoothstep(.06,.2,c.b-max(c.r,c.g*.95));c=mix(c,vec3(.028,.088,.2)+c*.24,sea*.77);cl=smoothstep(.1,.85,texture2D(may,u).r);
      vec3 T=normalize(vec3(o.z,0.,-o.x)+1e-5),Bn=cross(o,T);vec2 sd=vec2(dot(Lo,T),dot(Lo,Bn))/max(length(Lo),1e-6);float sc=smoothstep(.1,.85,texture2D(may,u+sd*vec2(.0014,.0028)).r);
      c*=1.-.45*sc*(1.-cl);c=mix(c,vec3(.93,.95,.98)*.84*clamp(1.+.16*(cl-sc)/(max(d,0.)+.22),.75,1.15),cl*.93);vec3 l=texture2D(dem,u).rgb;city=max(l-vec3(.09,.09,.13),0.)*vec3(2.6,2.1,1.5)*smoothstep(.06,-.14,d)*(1.-.75*cl);}
    float g=d,vis=1.;vec3 l=normalize(Lo),Tx=normalize(vec3(o.z,0.,-o.x)+1e-5),Ty=cross(o,Tx);
    #ifdef HGT
    if(hk.y>0.){vec2 p=1./vec2(textureSize(hm,0));float cs=max(sqrt(max(1.-o.y*o.y,0.)),.06),f=max(1.,.6*max(length(dFdx(u)/p),length(dFdy(u)/p))),e=dot(o,l),b=log2(f);p*=f;
      float sx=(hh(u+vec2(p.x,0.),b)-hh(u-vec2(p.x,0.),b))/(12.566*p.x*cs),sy=(hh(u+vec2(0.,p.y),b)-hh(u-vec2(0.,p.y),b))/(6.2832*p.y);
      #ifdef CRISP
      sx*=1.+1.6*(1.-mu);sy*=1.+1.6*(1.-mu);      // gần mép núi bị nhìn xiên nên nén lại, tăng độ nổi cho còn thấy
      for(float k=9.;k<40.;k*=3.){vec2 q=p*k;float j=b+log2(k)-.5;sx+=.3*sqrt(k)*(hh(u+vec2(q.x,0.),j)-hh(u-vec2(q.x,0.),j))/(12.566*q.x*cs);sy+=.3*sqrt(k)*(hh(u+vec2(0.,q.y),j)-hh(u-vec2(0.,q.y),j))/(6.2832*q.y);}      // sườn của các khối đất lớn (cao nguyên, vùng trũng), thoải hơn hố nhỏ nên phóng thêm
      #endif
      g=mix(d,dot(normalize(o-Tx*sx-Ty*sy),l)+d-e,hk.y);
      if(e>-.12&&e<.6){float k=sqrt(1.-e*e),h=hh(u,b),m=-1.,s=.0022*f*(.8+.4*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))),r=pow(max(.1/s,1.1),.1);vec3 t=(l-o*e)/k;vec2 v=vec2(dot(t,Tx)/(6.2832*cs),dot(t,Ty)/3.14159);
        for(int i=0;i<11;i++){m=max(m,(hh(u+v*s,b)-h)/s-.5*s);s*=r;}vis=mix(1.,1.-smoothstep(-.012,.012,m-e/k),hk.y);}else if(e<0.)vis=1.-hk.y;}      // bóng núi đổ xuống, có tính bề mặt cong dần đi
    #endif
    if(hk.z>0.&&has>.5){vec3 W=vec3(.3,.59,.11);float q=dot(texture2D(map,u).rgb,W)/max(dot(texture2D(map,u,4.).rgb,W),.04)-1.;g+=hk.z*clamp(q,-.6,.6)*smoothstep(-.14,.06,d)*smoothstep(1.,.1,d);}
    // Nơi không có không khí phản chiếu kiểu Lommel–Seeliger: trăng tròn trông phẳng, trăng khuyết có ranh giới gắt. Nơi có không khí thì tối dần về rìa và về phía đêm
    float al=acos(clamp(dot(E,L),-1.,1.)),K=clamp(1.-1.0886*al+.7945*al*al-.2746*al*al*al,0.,1.),dy=max((g+hk.w)/(1.+hk.w),0.);
    float I=air.w>0.||limb>0.?pow(dy*dy/(dy+.04)+1e-5,fx==1?.8:limb>0.?1.18:.92)*mix(1.,pow(max(mu,1e-5),.45),limb):pow(mix(dy,2.*dy/(dy+mu+.02),K*K)+1e-5,mix(1.05,.6,K*K));      // số mũ lớn để thấy rõ ba mảng sáng, trung gian, tối
    #ifdef GAS
    vis=mix(1.,vis,smoothstep(-.05,.35,d));      // gần ranh giới ngày đêm nắng chủ yếu do bụi khí tán xạ tới, nên bóng núi nhòa đi
    {vec3 A=pow(max(c,0.),vec3(.4545)),p=normalize(o),v=normalize(Eo);float m=dot(p,v),t=1.+7.*ga.y;m=max(m,0.);
      #ifdef CLOUD
      if(has>.5&&PUFF>0.){vec2 sd=vec2(dot(l,Tx)/max(sqrt(max(1.-o.y*o.y,0.)),.1),2.*dot(l,Ty))*.0011;vec3 Y=vec3(.3,.59,.11);float z=dot(texture2D(map,u-sd,1.).rgb-texture2D(map,u+sd,1.).rgb,Y);dy=max(dy+PUFF*clamp(z,-.2,.2)*smoothstep(-.02,.2,d)*smoothstep(1.,.25,d),0.);}      // khối mây cao: sườn quay về phía nắng sáng lên, sườn kia tối đi, rõ nhất khi nắng xiên
      dy=pow(dy+1e-5,.62)*pow(m+.012,LD);
      if(fx==3)dy+=.24*smoothstep(0.,.3,o.y*sign(l.y))*(1.-abs(o.y))*smoothstep(.25,-.2,d);      // vành đai Sao Thổ hắt nắng xuống phần đêm của nửa cầu phía được chiếu
      #else
      dy=pow(dy+1e-5,.58);dy*=pow(2.*dy/(dy+m+.02),.45);      // đất phủ bụi hắt nắng ngược lại (Lommel–Seeliger, như Mặt Trăng): nhìn xiên thì tự sáng lên mà vẫn còn nguyên vân đất và núi, không phải nhờ lớp khí che
      #endif
      c=film(gasL(A*(dy*vis*exp(-ga.x*vec3(.88,1.,1.16)*ch(1.,sf(d)))+.12*ga.x*sf(d)+amb*.1),p,v,0.,sqrt(m*m+t*t-1.)-m,1.-m,l));
      #ifndef CLOUD
      {float h=1.-sqrt(max(1.-m*m,0.));vec3 b=film(gas*pow(vec3(sf(dot(normalize(p-v*m+1e-5),l))+1e-5),vec3(.75,.8,.85)));b/=max(1.,max(b.r,max(b.g,b.b)));float k=exp(-h/.09);c*=1.+k*dot(b,vec3(.4))*vec3(.33,.36,.36);c+=b*WARM*max(1.-c,0.)*(.24*k+.14*exp(-h/.018));}      // mép sáng loang vào trong: cùng một quầng với hào quang bên ngoài. Phần lớn là làm chính mặt đất sáng lên (nhân), chỉ cộng thêm một ít, nên vân đất vẫn còn
      #endif
      }      // 1-m: ảnh chụp nhìn thẳng xuống đã có sẵn lớp bụi trong màu đất, nên chỉ tính phần bụi dày thêm do nhìn xiên.
    #else
    c*=amb+gain*I*vis;
    #endif
    if(fx==1){float h=max(dot(N,normalize(L+E)),0.);c+=vec3(1.,.88,.68)*(pow(h,300.)*.2+pow(h,55.)*.4)*sea*(1.-cl)*smoothstep(0.,.15,d);
      c*=mix(vec3(1.),vec3(1.1,.86,.7),exp(-max(d,0.)*11.)*smoothstep(-.1,.05,d));}      // nắng ngả cam ở ranh giới ngày đêm
    if(fx==3&&Lo.y!=0.){float k=-o.y/Lo.y;if(k>0.){float q=length(o.xz+Lo.xz*k);if(q>1.23&&q<2.28)c*=1.-.8*rg(q).a;}}      // bóng vành đai in lên Sao Thổ
    if(fx==1)c+=air.rgb*air.w*pow(max(1.-mu,1e-5),3.2)*smoothstep(-.18,.35,d)*.8;
    if(er.y>0.){vec3 q=normalize(n)-es;q-=L*dot(q,L);float r=length(q),p=clamp((r-er.x*.985)/(er.y-er.x*.985),0.,1.);vec3 um=mix(vec3(.42,.085,.03),vec3(.62,.24,.12),pow(min(r/er.x,1.),4.));c*=min(vec3(1.),um*(1.-smoothstep(0.,.25,p))+pow(p,.42));}      // nguyệt thực: ánh sáng đỏ lọt qua khí quyển Trái Đất
    for(int i=0;i<3;i++)if(sh[i].w>0.){vec3 v=sh[i].xyz-normalize(n);float k=dot(v,L);if(k>0.){float a=sh[i].w/k,q=length(v-L*k)/k;c*=1.-min(1.,a*a/(sa*sa))*(1.-pow(smoothstep(abs(a-sa),a+sa,q),.6))*.97;}}
    {float kn=air.w>0.?.8:.68;vec4 v=vec4(c,max(c.r,max(c.g,c.b))+1e-4),x=max(v-kn,0.),y=min(v,kn)+(1.-kn)*(1.-exp(-x/(1.-kn)));c=mix(y.rgb,c*y.a/v.a,.7);}      // chỗ quá sáng thì dịu dần, không cháy trắng
    c+=city;      // bóng vệ tinh in lên hành tinh: phần Mặt Trời bị vệ tinh che khi nhìn từ điểm đó
    gl_FragColor=vec4(c,1.);}`
  });
  if (!depth) over(m);
  const b = new THREE.Mesh(sph, m);
  if (GAS[id]) { const h = b.halo = new THREE.Mesh(sph, new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: !!depth, depthWrite: false, blending: THREE.AdditiveBlending, defines: { ...id === 'mars' && { CRISP: 1 }, ...CLOUD[id], STEP: LITE ? 8 : 16 }, uniforms: { L: m.uniforms.L, ...gasU(id) },
    vertexShader: `uniform vec3 L;uniform vec4 ga;varying vec3 o,Lo,Eo;void main(){o=position*${1.01 + HR};mat3 M=mat3(modelMatrix);vec4 w=modelMatrix*vec4(o,1.);vec3 S=vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]));Lo=(transpose(M)*L)/S;Eo=(transpose(M)*(cameraPosition-w.xyz))/S;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: GF })); h.renderOrder = -1; b.add(h); }
  else if (HALO[id]) { const h = b.halo = new THREE.Mesh(sph, new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: !!depth, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { L: m.uniforms.L, tint: { value: new THREE.Vector3(...a) }, th: { value: HALO[id] * (depth ? 1 : .6) }, k: { value: a[3] * .9 } },
    vertexShader: `varying vec3 w,C;varying float R;uniform float th;void main(){vec4 p=modelMatrix*vec4(position*(1.+th*1.3),1.);w=p.xyz;C=modelMatrix[3].xyz;R=length(modelMatrix[0].xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+th*1.3),1.);}`, fragmentShader: HF })); h.renderOrder = 2; b.add(h); }
  return b;
}
const RING = [1.239, 2.27];
function ring(depth) {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { rt: { value: ringT }, C: { value: new THREE.Vector3() }, L: { value: new THREE.Vector3(1, 0, 0) }, r: { value: 1 }, eye: { value: new THREE.Vector3() }, back: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 w,o;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: RINGF + `uniform vec3 C,L,eye;uniform float r,back;varying vec3 w,o;
    void main(){float q=length(o.xy);vec4 t=rg(q);float a=t.a*smoothstep(1.235,1.25,q)*(1.-smoothstep(2.262,2.27,q));
    vec3 d=normalize(w-eye),c=C-eye;float b=dot(d,c),h=dot(c,c)-b*b,k=r*r*.9;if(h<k&&b-sqrt(k-h)<length(w-eye)&&b>0.)discard;
    vec3 e=w-C;float s=dot(e,L),z=dot(e,e)-s*s;float lit=(s<0.&&z<k)?.05:1.;
    gl_FragColor=vec4(min(t.rgb*vec3(1.85,1.78,1.6),1.)*lit*back,a);}`
  });
  if (!depth) m.depthTest = false;
  return new THREE.Mesh(new THREE.RingGeometry(RING[0], RING[1], 256, 1), m);
}
const ball3 = {}; for (const id in BODY) { ball3[id] = ball(id); sky.add(ball3[id]); }
const sring = ring(); sky.add(sring);
// Nhìn đúng mép, vành đai mỏng hơn 1 điểm ảnh: thêm vài đường tròn để luôn thấy một vệt mảnh
for (const q of [1.6, 1.8, 2.1, 2.22]) sring.add(Object.assign(new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 361 }, (_, i) => new THREE.Vector3(q * Math.cos(i * D), q * Math.sin(i * D), 0))), sring.material), { frustumCulled: false }));

// Sao Hipparcos và chấm sáng của các thiên thể ở xa
const PV = `attribute float mag;attribute vec3 tint;uniform float px,dim,boost;varying vec3 c;varying float a;void main(){c=tint;float s=2.1+max(0.,3.6-mag)*.95;a=clamp(1.15-mag*.13,.18,1.)*dim;gl_PointSize=min(s,16.)*px*boost;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// Bản trên Bản đồ hệ: sáng hơn và lấp lánh nhẹ
const PMAP = `attribute float mag;attribute vec3 tint;uniform float px,t;varying vec3 c;varying float a;void main(){c=tint;float h=fract(sin(dot(position.xy,vec2(12.98,78.23)))*4375.85);
  a=clamp(1.05-mag*.115,.16,1.)*(1.+.4*sin(t*(1.2+2.6*h)+h*628.));gl_PointSize=min(2.3+max(0.,4.6-mag)*1.15,13.)*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const PF = `varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=exp(-r*r*5.)*1.15;if(r>1.)discard;gl_FragColor=vec4(c*k*a,1.);}`;
// Bản trên mặt đất: chấm nhỏ sắc nét, sao sáng có quầng. dim: trời tối tới đâu (sao mờ hiện sau cùng), air: khí quyển làm sao nhấp nháy, sát chân trời thì mờ và ngả vàng, zoom: phóng to thì sao rõ hơn
const PSKY = `attribute float mag;attribute vec3 tint;uniform float px,dim,t,air,zoom;varying vec3 c;varying float a,hal;void main(){float y=max(normalize((modelMatrix*vec4(position,1.)).xyz).y,0.),X=1./(y+.05),h=fract(sin(dot(position.xy,vec2(12.98,78.23)))*4375.85);
  float m=mag+air*.16*(X-.95)-zoom,b=max(0.,5.2-m);c=mix(tint,tint*vec3(1.,.86,.66),air*exp(-y*9.));hal=smoothstep(2.,4.5,b);
  a=clamp(1.75-m*.15,.0,1.)*clamp(mix(-3.,9.5,dim)-mag,0.,1.);a*=1.+air*min(.3,.07*X)*sin(t*(2.5+5.*h)+h*628.);
  gl_PointSize=min(2.+pow(b,1.45)*.85,20.)*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FSKY = `varying vec3 c;varying float a,hal;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float k=mix(exp(-r*r*2.2),exp(-r*r*16.)*1.7+.26*pow(1.-r,2.),hal);gl_FragColor=vec4(mix(c,vec3(1.),hal*exp(-r*r*20.)*.7)*k*a,1.);}`;
const pmat = () => over(new THREE.ShaderMaterial({ uniforms: { px: { value: 1 }, dim: { value: 1 }, boost: { value: 1 } }, vertexShader: PV, fragmentShader: PF, blending: THREE.AdditiveBlending }));
function points(n) { const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['mag', 1], ['tint', 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); return Object.assign(new THREE.Points(g, pmat()), { frustumCulled: false }); }
const raw = Uint8Array.from(atob(STARS64), c => c.charCodeAt(0)), st = new Int16Array(raw.buffer);
// d: [xích kinh, xích vĩ, cấp sao, chỉ số màu] dạng số nguyên 16 bit
function starPoints(d) {
  const n = d.length / 4, o = points(n), g = o.geometry.attributes;
  for (let i = 0; i < n; i++) {
    const ra = d[i * 4] / 32767 * Math.PI, de = d[i * 4 + 1] / 32767 * Math.PI / 2, w = (clamp(d[i * 4 + 3] / 100, -.3, 1.9) + .3) / 2.2;
    g.position.setXYZ(i, 900 * Math.cos(de) * Math.cos(ra), 900 * Math.cos(de) * Math.sin(ra), 900 * Math.sin(de)); g.mag.setX(i, d[i * 4 + 2] / 100);
    g.tint.setXYZ(i, .72 + .28 * sm(0, .35, w), .8 + .16 * sm(0, .3, w) - .2 * sm(.4, 1, w), 1 - .5 * sm(.25, 1, w));
  }
  return o;
}
const stars = starPoints(st), skyU = stars.material.uniforms;
Object.assign(skyU, { t: { value: 0 }, air: { value: 0 }, zoom: { value: 0 } }); stars.material.vertexShader = PSKY; stars.material.fragmentShader = FSKY;
stars.renderOrder = 1; stars.matrixAutoUpdate = false; sky.add(stars);
// Sao mờ (cấp 6 đến 8), tải sau, dùng chung cho mặt đất và Bản đồ hệ
const skyStars = [stars], faint = fetch('textures/stars.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
  const o = starPoints(new Int16Array(b)); o.material.dispose(); o.material = stars.material; o.renderOrder = 1; o.matrixAutoUpdate = false; sky.add(o); skyStars.push(o); return o.geometry;
}).catch(e => (console.warn('Không tải được sao mờ:', e), null));
const IDS = Object.keys(BODY), dots = points(IDS.length); dots.renderOrder = 45; sky.add(dots);

// Dải Ngân Hà: bản đồ Deep Star Maps 2020 của NASA, giữa ảnh là xích kinh 0h, xích kinh tăng về bên trái. Trừ bớt nền xám để trời ngoài dải vẫn tối
const mw = new THREE.Mesh(new THREE.SphereGeometry(950, 48, 32), over(new THREE.ShaderMaterial({
  side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { dim: { value: 1 }, ct: { value: 0 }, map: { value: Object.assign(new THREE.TextureLoader().load('textures/milkyway.jpg'), { wrapS: THREE.RepeatWrapping, generateMipmaps: false, minFilter: THREE.LinearFilter }) } },
  vertexShader: `varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 p;uniform float dim,ct;uniform sampler2D map;void main(){vec3 v=normalize(p),c=texture2D(map,vec2(.5-atan(v.y,v.x)/6.2831853,.5+asin(clamp(v.z,-1.,1.))/3.14159265)).rgb;
  c=pow(max(c-.1-ct,0.)*1.15,vec3(1.25))*.62;gl_FragColor=vec4(c*dim,1.);}`
}))); mw.renderOrder = 0; mw.matrixAutoUpdate = false; sky.add(mw);

// Quầng chói quanh Mặt Trời. lens0: còn chói bao nhiêu khi đang zoom vào đĩa
let lens0 = 1;
const glare = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), over(new THREE.ShaderMaterial({
  blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, tint: { value: new THREE.Vector3(1, .95, .85) }, m: { value: new THREE.Vector4() } },      // m: tâm, bán kính vật che và mức khoét quầng ở đó
  vertexShader: `varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 u;uniform float k;uniform vec3 tint;uniform vec4 m;void main(){float r=length(u),a=atan(u.y,u.x);float g=.022/(r*r+.012)+.16*pow(max(1.-r,0.),3.);float ray=(pow(abs(cos(a*3.)),60.)*.2+pow(abs(cos(a*7.+.6)),24.)*.05+pow(abs(cos(a*11.+2.)),30.)*.04)*pow(max(1.-r,0.),2.5);g=(g-.0217)*smoothstep(1.,.55,r)+ray;g*=1.-m.w*smoothstep(m.z*1.06,m.z*.94,length(u-m.xy));gl_FragColor=vec4(tint*g*k,1.);}`
}))); glare.renderOrder = 60; sky.add(glare);
// Quầng dịu quanh Mặt Trăng ban đêm. moonG: độ sáng của quầng, moonL: độ mạnh của ánh trăng trên mặt đất
const halo = new THREE.Mesh(glare.geometry, glare.material.clone()); halo.material.fragmentShader = 'varying vec2 u;uniform float k;uniform vec3 tint;void main(){float r=length(u);float g=(.0035/(r*r+.0035)-.0035)*.5+.2*pow(max(1.-r,0.),3.);gl_FragColor=vec4(tint*max(g,0.)*smoothstep(1.,.6,r)*k,1.);}'; halo.renderOrder = 59; halo.visible = false; sky.add(halo); let moonG = 0, moonL = 0;

// Nhật hoa quanh Mặt Trời lúc bị che kín, hoặc viền đỏ quanh Trái Đất khi nhìn từ Mặt Trăng (ring = 1). u tính theo bán kính vật ở giữa
const corona = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), over(new THREE.ShaderMaterial({
  blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, ring: { value: 0 }, m: { value: new THREE.Vector3() } },      // m: tâm và bán kính vật che
  vertexShader: `varying vec2 u;void main(){u=(uv*2.-1.)*8.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: NOISE + `varying vec2 u;uniform float k,ring;uniform vec3 m;void main(){float r=length(u),a=atan(u.y,u.x);vec3 c=vec3(0.);
  if(ring>.5){float t=r-1.,b=.35+.65*smoothstep(-1.,1.,dot(normalize(u),m.xy));c=vec3(1.,.3,.09)*(exp(-max(t,0.)*90.)+.12*exp(-max(t,0.)*14.))*smoothstep(-.012,0.,t)*b*1.6;}
  else{vec2 q=u/max(r,.01);float n=ns(vec3(q*2.2,3.))*.6+ns(vec3(q*6.,r*.25))*.3+ns(vec3(q*17.,r*.4+5.))*.18,e=pow(abs(q.x*.94+q.y*.34),2.);float s=1./(r*r*r)*.9+(.2+1.1*n*n)*(.35+.9*e)/(r*r)*1.5;
    float g=smoothstep(m.z-.02,m.z+.02,length(u-m.xy));c=vec3(.93,.96,1.)*s*smoothstep(8.,3.,r);c+=vec3(1.,.22,.3)*exp(-max(r-1.,0.)*55.)*(.35+1.3*smoothstep(.55,.8,ns(vec3(q*9.,1.))));c*=g*smoothstep(.97,1.,r);}
  gl_FragColor=vec4(c*k,1.);}`
}))); corona.renderOrder = 58; corona.visible = false; sky.add(corona);

// Vòm khí quyển. Trái Đất (ph = 1) lấy màu từ bảng tán xạ trong sky.js, nơi khác pha từ màu trong SITE
const earthSky = makeSky(sky, LITE), farSky = makeAir(LITE);
const dome = new THREE.Mesh(new THREE.SphereGeometry(980, 64, 48), over(new THREE.ShaderMaterial({
  side: THREE.BackSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  uniforms: { Z: { value: new THREE.Color() }, H: { value: new THREE.Color() }, G: { value: new THREE.Color() }, L: { value: new THREE.Vector3() }, den: { value: 0 }, day: { value: 1 }, amt: { value: 1 }, ex: { value: 1 }, ec: { value: 0 }, sg: { value: 1 }, sz: { value: 1 }, nt: { value: 0 }, ph: { value: 0 }, tq: { value: 0 }, ...earthSky.sk, ...farSky.sk },      // nt: độ xanh thẫm của trời đêm. sg: độ sáng vầng trời quanh Mặt Trời. ec: 1 là đang nhật thực toàn phần. sz: Mặt Trời to bằng mấy lần khi nhìn từ Trái Đất
  vertexShader: `varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: SKYF + AIRF + `varying vec3 p;uniform vec3 Z,H,G,L;uniform float ph,tq,den,day,amt,ex,sz,ec,sg,nt;void main(){vec3 v=normalize(p);float y=max(v.y,0.),h=exp(-y*4.5),c=dot(v,L);
  float low=1.-smoothstep(.0,.38,L.y);float tw=smoothstep(-.28,.06,L.y);
  vec3 s=mix(Z,H,h)*day;float near=pow(max(c*.5+.5,0.),7.);s=mix(s,G,low*near*(.25+.75*h)*.9*tw*(1.-ec));s+=sg*(1.-ec)*G*(pow(max(c,0.),70.)*.4*min(1.,sz*sz)+pow(max(c,0.),900./(sz*sz))*.35)*tw*min(1.,.2+den*2.)*(den>.9?0.:1.)+(den>.9?G*pow(max(c,0.),5.)*.12*tw:vec3(0.));s*=mix(1.,.55,ec);s+=mix(vec3(.05,.07,.15),vec3(.95,.45,.17)*.42,exp(-y*9.))*ec*(.25+.75*h);
  s+=mix(Z,H,h)*.05*den+nt*mix(vec3(.06,.074,.135),vec3(.094,.132,.236),exp(-y*3.));float a=mix(den*den,min(1.,den*1.25),h);a=clamp(a*(.25+.75*tw)+step(.9,den)*.85,0.,1.);
  if(ph>.5){s=ph>1.5?filmA(airT(v,L,sg)):film(skyT(v,L,sg));s=sqrt(s*s+nt*nt*pow(mix(vec3(.06,.074,.135),vec3(.094,.132,.236),exp(-y*3.)),vec3(2.)));s+=mix(vec3(.05,.07,.15),vec3(.95,.45,.17)*.42,exp(-y*9.))*ec*(.25+.75*h);a=mix(smoothstep(-.21,-.03,L.y),.4,ec);if(ph>1.5)a=1.-exp(-tq/(y+.05));}      // tq: độ đục thẳng đứng, để vành đai và vệ tinh còn hiện qua không khí

  s+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(s*amt*ex,a*ex);}`
}))); dome.renderOrder = 50; sky.add(dome);

// Cột phun núi lửa của Io: khí và bụi bay theo đường đạn đạo, tỏa thành hình ô. Tính sẵn độ dày theo từng hướng nhìn
let plume = null;
function drawPlume(p, sunA, L) {
  if (plume) plume.visible = !!p; if (!p) return;
  if (!plume) {
    const [az, D0, Ht, Rr] = p, w = 384, h = 160, a = new Uint8Array(w * h), g = (x, s) => Math.exp(-x * x / s / s);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const A = ((i + .5) / w - .5) * 2 * Math.PI, e = ((j + .5) / h) ** 1.5 * Math.PI / 2, ce = Math.cos(e), se = Math.sin(e); let t = 0;
      for (let k = 0; k < 150; k++) { const l = (k + .5) * 4, n = l * ce * Math.cos(A) - D0, m = l * ce * Math.sin(A), y = l * se + (l * ce) ** 2 / 3643, r = Math.hypot(n, m); if (y > Ht * 1.2 || r > Rr * 1.15) continue;
        const top = Ht * (1 - (r / Rr) ** 2); t += (g(y - top, 9 + r * .03) * .8 / (1 + r / 45) + (y < top ? .1 / (1 + r / 30) : 0) + 4.2 * g(r, 4 + 60 * (y / Ht) ** 2.2) * Math.max(0, 1 - y / Ht) ** .7) * 4; }
      a[j * w + i] = 255 * Math.sqrt(1 - Math.exp(-t / 75)); }
    const tx = new THREE.DataTexture(a, w, h, THREE.RedFormat); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.wrapS = THREE.RepeatWrapping; tx.unpackAlignment = 1; tx.needsUpdate = true;
    plume = new THREE.Mesh(new THREE.SphereGeometry(940, 64, 24, 0, 2 * Math.PI, 0, Math.PI / 2 + .07), over(new THREE.ShaderMaterial({
      side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: tx }, k: { value: 1 }, az: { value: az * D }, L: { value: new THREE.Vector3() }, tm: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: NOISE + `varying vec3 p;uniform sampler2D t;uniform float k,az,tm;uniform vec3 L;void main(){vec3 v=normalize(p);float A=atan(v.x,-v.z)-az,e=asin(clamp(v.y,0.,1.));A-=6.2831853*floor(A/6.2831853+.5);
      float a=texture2D(t,vec2(A/6.2831853+.5,pow(e/1.5707963,.6666667))).r;a*=a;vec2 q=vec2(sin(A)*cos(e),e-.32);float ag=atan(q.x,q.y+.42),n=fb(vec3(ag*9.,length(q)*3.-tm,2.))*.6+fb(vec3(ag*26.,length(q)*5.-tm*1.6,7.))*.4;
      float c=dot(v,L);a*=.75+.5*n;gl_FragColor=vec4(vec3(.72,.8,.95)*a*k*(.55+.5*c*c+1.2*pow(max(c,0.),6.)),1.);}` }))); plume.renderOrder = 48; sky.add(plume);
  }
  const u = plume.material.uniforms; u.k.value = sm(-21, -4, sunA) * sunK * 1.5; u.L.value.set(...L); u.tm.value = calm ? 0 : (performance.now() - drift0) / 1000 * .012;
}

// Cột khói tối của Triton: bốc thẳng lên rồi bị gió kéo ngang thành một dải dài. p: [x, z của miệng phun, độ cao (m), hướng gió thổi tới]
let smoke = null, smokeN = null;      // smokeN: cột khói vẽ cùng mặt đất khi đứng cách miệng dưới 4 km, để gờ đất và vách hố che đúng phần chân
const COL = 'float cr(float y){return 13.+.05*y+117.*(1.-exp(-max(y,0.)/480.));}float cu(float y){return 3.6*log(1.+y/45.)+y/600.;}';      // bán kính cột theo độ cao, và tọa độ nhiễu dọc cột
function drawSmoke(p, L) {
  if (smoke) smoke.visible = !!p; if (smokeN) smokeN.visible = false; if (!p) return;
  if (!smoke) {
    smoke = new THREE.Mesh(new THREE.SphereGeometry(940, 64, 32), over(new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, uniforms: { P: { value: new THREE.Vector3(...p) }, W: { value: new THREE.Vector2(Math.sin(p[3] * D), -Math.cos(p[3] * D)) }, C: { value: new THREE.Vector3() }, k: { value: 1 }, gy: { value: 0 }, nr: { value: 0 }, tm: { value: 0 }, L: { value: new THREE.Vector3() }, gt: airU.gt, fc: airU.fc },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;uniform sampler2D gt;uniform vec3 P,C,L;uniform vec2 W;uniform float k,tm,nr;${COL}float nt(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(gt,(i+f*f*(3.-2.*f)+.5)/256.).r;}float n4(vec2 p){return nt(p)*.5+nt(p*2.1+7.)*.27+nt(p*4.3+3.)*.15+nt(p*8.7+5.)*.08;}
      void main(){vec3 v=normalize(p);float s=0.,sh=0.,lt=1.,s1=0.,H=P.z;vec2 d=P.xy-C.xz;float D=max(length(d),200.);d/=D;float c=dot(v.xz,d);
      if(c>.1&&nr<.5){float t=D/c,y=v.y*t+C.y+D*D/2.7068e6;if(y>0.){float r=cr(y),e=y/H,x=(v.x*d.y-v.z*d.x)*t-1300.*e*e*e*(W.x*d.y-W.y*d.x),q=x/r;q+=.9*(n4(vec2(x/(r*1.3)+3.,cu(y)*.55-tm*5.))-.5);
        s+=(1.7+2.4*exp(-y/900.))*exp(-q*q)*(1.-smoothstep(.96,1.07,e))*(.15+1.7*n4(vec2(q*1.1+20.,cu(y)*.85-tm*6.)));sh=1.;lt=1.+.45*clamp(q,-1.2,1.2)*dot(L.xz,vec2(d.y,-d.x))+1.3*(n4(vec2(q*1.1+20.,cu(y)*.85-tm*6.))-.5);}}
      s1=s;float ch2=dot(v.xz,v.xz),b=v.y,h=H+90.-C.y,ds=b*b+4.*ch2/2.7068e6*h;if(ds>0.){float t=2.*h/(b+sqrt(ds));if(t>0.&&t<1.6e5){vec2 q=C.xz+v.xz*t-P.xy;float u=dot(q,W)-900.,w=q.x*W.y-q.y*W.x,ww=620.+.062*max(u,0.);w+=ww*.8*(n4(vec2(u/5200.-tm*.5,2.))-.5);
        float n=n4(vec2(u/2600.-tm,w/ww*1.3+5.)),sl=max(b+ch2*t/1.3534e6,.03);s+=.5*exp(-w*w/ww/ww)*smoothstep(-900.,500.,u)*exp(-max(u,0.)/55000.)*pow(620./ww,.45)*smoothstep(.16,.7,n+.22*exp(-max(u,0.)/6000.))*min(1./sl,9.);}}
      float g=dot(v,L),a=1.-exp(-s);vec3 col=vec3(.3,.25,.225)*(.75+.45*g*g+.9*pow(max(g,0.),6.))*(.72+.5*exp(-s))*mix(1.,lt,sh*s1/max(s,1e-3));gl_FragColor=vec4(col*k,a*.96);}` }))); smoke.renderOrder = 48; sky.add(smoke);
  }
  const u = smoke.material.uniforms, far = Math.hypot(p[0] - me.x, p[1] - me.z); u.k.value = sunK; u.L.value.set(...L); u.gy.value = mouth?.y || 0; u.nr.value = far < 4000 ? 1 : 0; u.C.value.set(me.x, me.y + 1.7 - u.gy.value, me.z); u.tm.value = calm ? 0 : (performance.now() - drift0) / 1000 * .02;
  if (far >= 4000) return;
  if (!smokeN) {
    const n = 90, g = new THREE.BufferGeometry(), a = [], ix = []; for (let i = 0; i <= n; i++) { const y = -17 + 8600 * (i / n) ** 3; a.push(-1, y, 0, 1, y, 0); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3)); g.setIndex(ix);
    smokeN = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: u,
      vertexShader: `varying vec3 w;varying vec2 xy;varying vec2 d;uniform vec3 P,C;uniform vec2 W;uniform float gy;${COL}void main(){float y=position.y,e=y/P.z;d=normalize(P.xy-cameraPosition.xz+vec2(1e-3));vec2 r=vec2(d.y,-d.x),q=P.xy-C.xz;float x=1300.*e*e*e*dot(W,r)+position.x*cr(y)*1.9;xy=vec2(x,y);w=vec3(P.x+r.x*x,gy+y-dot(q,q)/2.7068e6,P.y+r.y*x);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying vec3 w;varying vec2 xy;varying vec2 d;uniform sampler2D gt;uniform vec3 P,L,fc;uniform vec2 W;uniform float k,tm;${COL}float nt(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(gt,(i+f*f*(3.-2.*f)+.5)/256.).r;}float n4(vec2 p){return nt(p)*.5+nt(p*2.1+7.)*.27+nt(p*4.3+3.)*.15+nt(p*8.7+5.)*.08;}
      void main(){float y=xy.y,r=cr(y),e=y/P.z,c0=1300.*e*e*e*dot(W,vec2(d.y,-d.x)),x=xy.x,q=(x-c0)/r,lo=exp(-max(y,0.)/160.),dz=distance(w,cameraPosition);
      q+=.9*(n4(vec2(x/(r*1.3)+3.,cu(y)*.55-tm*5.))-.5)+lo*.7*(n4(vec2(x/11.+40.,y/17.-tm*55.))-.5);float n=mix(n4(vec2(q*1.1+20.,cu(y)*.85-tm*6.)),n4(vec2(q*1.9+60.,y/13.-tm*75.)),lo*.65);
      float s=(1.7+2.4*exp(-max(y,0.)/900.))*exp(-q*q)*smoothstep(1.9,1.4,abs(x-c0)/r)*(1.-smoothstep(.96,1.07,e))*(.15+1.7*n),a=(1.-exp(-s))*smoothstep(2.,26.,dz);
      vec3 v=normalize(w-cameraPosition);float g=dot(v,L),lt=1.+.45*clamp(q,-1.2,1.2)*dot(L.xz,vec2(d.y,-d.x))+1.3*(n-.5);vec3 col=vec3(.3,.25,.225)*(.75+.45*g*g+.9*pow(max(g,0.),6.))*(.72+.5*exp(-s))*lt*smoothstep(-30.,4.,y);gl_FragColor=vec4(col*k+fc*.8*smoothstep(300.,3800.,dz),a*.96);}` })); smokeN.frustumCulled = false; smokeN.renderOrder = 2; land.add(smokeN);
  } smokeN.visible = true;
}

// Các tia hơi nước và hạt băng của Enceladus. J: [x, z, độ cao miệng khe (m), độ mạnh], tính theo chỗ đang đứng nên đi lại gần được
let jets = null;
function drawJets(js, sunA, L) {
  if (jets) jets.visible = !!js; if (!js) return;
  if (!jets) {
    jets = new THREE.Mesh(new THREE.SphereGeometry(940, 64, 24, 0, 2 * Math.PI, 0, Math.PI * .56), over(new THREE.ShaderMaterial({
      side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { J: { value: js.map(j => new THREE.Vector4(...j)) }, C: { value: new THREE.Vector3() }, k: { value: 1 }, sa: { value: 0 }, tm: { value: 0 }, L: { value: new THREE.Vector3() }, gt: airU.gt },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;uniform sampler2D gt;float nt(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(gt,(i+f*f*(3.-2.*f)+.5)/256.).r;}uniform vec4 J[${js.length}];uniform vec3 C,L;uniform float k,sa,tm;void main(){vec3 v=normalize(p);float s=0.;
      for(int i=0;i<${js.length};i++){vec2 d=J[i].xy-C.xz;float D=max(length(d),24.);d/=D;float c=dot(v.xz,d);if(c<.08)continue;float t=D/c,y=v.y*t+C.y-J[i].z-D*D/504000.;if(y<0.)continue;
      float f=float(i),x=(v.x*d.y-v.z*d.x)*t-y*.13*sin(f*2.4),w=14.+.075*y,q=x/w,n=.5;if(abs(q)<2.5)n=nt(vec2(q*1.6+f*9.,y/(60.+w*5.)-tm*4.))*.6+nt(vec2(q*4.+f*5.,y/(30.+w*2.)-tm*9.))*.4;
      float lit=smoothstep(-1.-.16*sqrt(y),1.-.13*sqrt(y),sa),far=exp(-y/9000.);s+=J[i].w*lit*far*(exp(-q*q)*(.45+1.1*n)*pow(22./(w+8.),.62)+.1*exp(-x*x/(w*w*22.))*pow(200./(w+190.),.7));}
      float g=dot(v,L);s*=.4+.35*g*g+2.2*pow(max(g,0.),5.);gl_FragColor=vec4(vec3(.8,.89,1.)*(1.-exp(-s*k)),1.);}` }))); jets.renderOrder = 48; sky.add(jets);
  }
  const u = jets.material.uniforms; u.k.value = sunK; u.sa.value = sunA; u.L.value.set(...L); u.C.value.set(me.x, me.y + 1.7, me.z); u.tm.value = calm ? 0 : (performance.now() - drift0) / 1000 * .12;
}

/* ---------- Địa hình tự sinh ---------- */
const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (hsh(a, b, s) * (1 - p) + hsh(a + 1, b, s) * p) * (1 - q) + (hsh(a, b + 1, s) * (1 - p) + hsh(a + 1, b + 1, s) * p) * q; };
const fbm = (x, y, s, n) => { let r = 0, a = .5; for (let i = 0; i < n; i++) { r += a * (vn(x, y, s + i) - .5); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= .5; } return r; };
// Địa hình thật: nhiều lớp ô vuông lồng nhau quanh chỗ đứng [số ô mỗi cạnh, cỡ ô (m), đơn vị độ cao (m)], sau cùng là ảnh độ sáng 128x128. Hàng đầu là phía bắc
// photo: bề rộng (m) của từng ảnh vệ tinh; ref: giá trị điểm ảnh ứng với độ sáng ở chỗ hạ cánh; lk: tương tự cho ảnh độ sáng
const DEM = {
  bolonia: { ort: 1, near: ['bolonia-baelo', 1262, -95], cut: carve, sea: -47.26, photo: [['near', 640], ['mid', 5120], ['far', 40960]], lk: 128, lv: [[800, 5, .02], [600, 40, .1], [700, 130, .1]] },      // sea: mực nước biển so với chỗ đứng
  muine: { ort: 1, sat: .62, lit: .62, sand: '.5,.395,.265', sea: -51.36, photo: [['near', 640], ['mid', 5120], ['far', 40960]], lk: 128, lv: [[800, 5, .02], [600, 40, .1], [700, 130, .1]] },
  coprates: { photo: [['near', 10240], ['far', 49152]], ref: 110, lk: 128, lv: [[768, 20, .3], [900, 50, .3], [900, 200, .3]] },
  verona: { gen: '#8e8c88', photo: [['', 256000]] },      // không có file: hình dáng vách nằm trong heightFn, đo từ ảnh Voyager 2
  gertrude: { rgb: 1, photo: [['', 256000]], ref: 128, lk: 128, lv: [[512, 500, .2]] },
  messina: { rgb: 1, photo: [['', 256000]], ref: 128, lk: 128, lv: [[512, 500, .2]] },
  mahilani: { rgb: 1, photo: [['', 307200]], ref: 128, lk: 128, lv: [[64, 4800, 1]] },
  bubembe: { rgb: 1, photo: [['', 245760]], ref: 128, lk: 128, lv: [[512, 480, .1]] },
  gale: { photo: [['near', 512], ['mid', 4096], ['far', 16384]], ref: 125, lk: 128, lv: [[512, 2, .001], [512, 10, .01], [512, 50, .2], [900, 200, .2]] },
  apollo17: { photo: [['near', 512], ['mid', 4096], ['far', 32768]], ref: 77, lk: 51, lv: [[512, 2, .002], [512, 10, .01], [512, 32, .1], [512, 120, .2], [900, 200, .2]] },
  raditladi: { photo: [['near', 10240], ['far', 153600]], ref: 90, lk: 90, lv: [[1024, 10, .1], [512, 120, .2], [900, 300, .25]] },
  huygens: { photo: [['', 3481.6]], ref: 90, lk: 128, lv: [[512, 6.8, .01], [400, 60, .02]] },
  conamara: { photo: [['near', 10240], ['far', 55296]], ref: 90, lk: 128, lv: [[1024, 10, .02], [1024, 54, .05]] },
  damascus: { photo: [], lk: 128, lv: [[1024, 10, .05], [1024, 54, .1]] },
  loki: { rgb: 1, photo: [['', 256000]], ref: 128, lk: 128, lv: [[512, 500, 1]] },      // số trong file là khoảng cách tới bờ hồ (m), âm là trong hồ
  stickney: { pho: 1, hat: 'phobos', photo: [], lv: [[640, 5, .05], [540, 20, .25], [540, 50, .5]], nearW: [2048, 5, 4200, 300], farW: [1024, 26.4, 0, 0], hzW: [12800, 3600, 300] },      // Phobos: xem phobos.js. nearW, farW: [số điểm ảnh, mét mỗi điểm, tâm x, tâm z]
  viking: { pho: 1, photo: [], lv: [[768, 2, .02], [540, 20, .25], [540, 50, .5]], nearW: [3072, 1, 0, 200], farW: [2048, 5, 0, 0], hzW: [10240, 0, 0] },      // Deimos
  monolith: { pho: 1, hat: 'phobos', photo: [], lv: [[768, 2, .02], [540, 20, .25], [540, 50, .5]], nearW: [2048, 1.5, 0, 0], farW: [2048, 5, 0, 0], hzW: [10240, 0, 0] },
  mandjet: { pho: 1, xa: 130000, photo: [], lv: [[512, 16, .12], [700, 64, .4], [900, 300, .8]], nearW: [2048, 16, 8000, 2000], farW: [2048, 100, 0, 0], hzW: [96000, 14000, 0] },      // Charon: cùng cách làm với Phobos. xa: vẽ mặt đất tới bao xa (m)
  thapbang: { pho: 1, thap: 1, xa: 40000, luoi: [480, 200], photo: [], lv: [[512, 8, .06], [640, 40, .1], [512, 160, .5]], nearW: [2048, 2, 0, 0], farW: [2048, 12, 0, 0], hzW: [96000, 0, 0] },      // Callisto. luoi: lưới đất xa thưa hơn vì mặt đất phẳng, nhường sức vẽ cho tháp
  valhalla: { pho: 1, thap: 1, tk: 2, xa: 97000, luoi: [600, 250], photo: [], lv: [[512, 8, .06], [700, 40, .1], [768, 260, .5]], nearW: [2048, 4, 1000, 1000], farW: [2048, 40, 7000, 5000], hzW: [96000, 0, 0] },      // tk: tọa độ gò băng trong file tính bằng 2 m
  harpagia: { pho: 1, xa: 97000, luoi: [600, 250], photo: [], lv: [[512, 8, .06], [700, 40, .1], [768, 260, .5]], nearW: [2048, 4, -900, -500], farW: [2048, 32, -4000, -1500], hzW: [30000, -3000, -1500], nut: 1 },      // Ganymede
  xowalaci: { pho: 1, xa: 60000, luoi: [660, 250], photo: [], lv: [[768, 8, .07], [1000, 24, .18], [700, 200, .5]], nearW: [2048, 4, 2400, -2000], farW: [2048, 32, 2000, -2000], hzW: [30000, 2200, -2200], nut: 'harpagia' },      // Rhea
  hemnam: { pho: 1, xa: 60000, luoi: [660, 250], photo: [], lv: [[768, 8, .06], [1000, 24, .1], [700, 200, .5]], nearW: [2048, 4, 2900, -600], farW: [2048, 32, 2000, 0], hzW: [30000, 2500, -500], nut: 'harpagia' },      // Tethys
  samson: { pho: 1, xa: 60000, luoi: [660, 250], photo: [], lv: [[768, 8, .06], [1000, 24, .12], [700, 200, .5]], nearW: [2048, 4, -2900, 1000], farW: [2048, 32, -1000, 0], hzW: [30000, -2500, 800], nut: 'harpagia' },      // Iapetus
  herschel: { pho: 1, xa: 81000, luoi: [660, 260], photo: [], lv: [[768, 8, .09], [1000, 24, .32], [700, 240, .9]], nearW: [2048, 4, 2800, 2200], farW: [4096, 16, 2500, 2000], hzW: [30000, 2500, 2000], nut: 'harpagia' },      // Mimas
  ariel: { pho: 1, xa: 72000, luoi: [660, 260], photo: [], lv: [[768, 8, .09], [1000, 24, .32], [700, 240, .9]], nearW: [2048, 4, 2544, 192], farW: [4096, 16, 2544, 192], hzW: [30000, 2544, 192], nut: 'harpagia' },      // Ariel
  wunda: { pho: 1, xa: 135000, luoi: [660, 260], photo: [], lv: [[768, 8, .09], [1000, 24, .32], [700, 410, 1.1]], nearW: [2048, 4, 2496, -216], farW: [4096, 16, 11896, -216], hzW: [30000, 6896, -216], nut: 'harpagia' },      // Umbriel. Ảnh màu 128x128 mang vòng sáng trong hố
  oberon: { pho: 1, xa: 81000, luoi: [660, 260], photo: [], lv: [[768, 8, .09], [1000, 24, .32], [700, 240, .9]], nearW: [2048, 4, -2200, 0], farW: [4096, 16, 4000, 0], hzW: [30000, -3000, 0], nut: 'harpagia' },      // Oberon
  pharos: { pho: 1, xa: 88000, luoi: [660, 260], photo: [], lv: [[768, 8, .1], [1000, 24, .32], [700, 270, 1.4]], nearW: [2048, 4, 2592, 348], farW: [4096, 16, 12192, -2752], hzW: [30000, 7192, -1052], nut: 'harpagia' },      // Proteus
  petelia: { pho: 1, xa: 60000, luoi: [660, 250], photo: [], lv: [[768, 8, .06], [900, 20, .08], [700, 200, .5]], nearW: [2048, 4, 1300, -2300], farW: [2048, 32, 2000, 0], hzW: [30000, 1500, -2000], nut: 'harpagia' },      // Dione. nut: dùng chung ảnh vân băng nứt với Ganymede
  cerealia: { pho: 1, xa: 60000, luoi: [660, 250], photo: [], lv: [[768, 2, .025], [1000, 10, .05], [700, 140, .2]], nearW: [3072, 3.2, 3000, -300], farW: [4096, 22, 2500, -1500], hzW: [12800, 2500, 0], nut: 'harpagia' },      // hố Occator trên Ceres
  bennu: { pho: 1, cg: 1, be: 1, rx: 260, r1: 260, luoi: [12, 2], photo: [], lv: [[512, .1, .001], [512, .8, .01]], nearW: [2048, .05, 0, 0], farW: [2048, .2, 0, 0], hzW: [1e6, 0, 0] },      // tiểu hành tinh Bennu, xem bennu.js
  hapi: { pho: 1, cg: 1, r1: 1250, luoi: [600, 170], photo: [], lv: [[1024, 1, .01], [320, 8, .02]], nearW: [2048, .5, 0, 20], farW: [2048, 1, 0, 0], hzW: [1e6, 0, 0] },      // sao chổi 67P
  jezero: { pho: 1, ma: 1, xa: 48000, luoi: [720, 301], vong: [[14, 170], [70, 300], [70, 800], [56, 2500], [90, 48000]], photo: [], lv: [[640, .5, .0017], [768, 2, .005], [512, 12, .02], [768, 40, .08], [640, 150, .1]], nearW: [4096, .25, 0, 0], midW: [3072, 1.6, 0, 0], farW: [3072, 20, 0, 0], hzW: [2560, 0, 0] },      // Sao Hỏa, xem jezero.js. vong: [số vòng, tới bán kính bao nhiêu m] của lưới đất xa, dày nhất ở khoảng cách có vách
  serenity: { pho: 1, xa: 130000, photo: [], lv: [[512, 16, .12], [700, 64, .4], [900, 300, .8]], nearW: [2048, 16, 0, 7000], farW: [2048, 100, 0, 0], hzW: [96000, 0, 8000] },
  pluto: { photo: [['', 204800]], ref: 180, lk: 128, lv: [[512, 150, .2], [900, 300, .2]] }
};
// Phobos và Charon khi đã tải được dữ liệu. Độ cong nằm sẵn trong bản đồ độ cao nên mặt đất không cần uốn thêm
const phoD = c => c.pho && c.dem && DEM[c.dem].h ? DEM[c.dem] : null, cvOf = id => phoD(SITE[id]) ? 1e-12 : 1 / (2000 * BODY[id].R);
let mouthKit = null, mouth = null;            // miệng khe Enceladus hoặc bờ hồ Loki (bang.js)
let coast = null, city = null, cityD = null;                  // thành phố ở chỗ đứng trên Trái Đất
async function loadDem(k) {
  const d = DEM[k]; if (d.h) return; if (d.gen) { d.lum = () => 1; d.col = new THREE.DataTexture(new Uint8Array([...new THREE.Color(d.gen).getHex(THREE.SRGBColorSpace).toString(16).padStart(6, '0').match(/../g).map(q => parseInt(q, 16)), 255]), 1, 1); d.col.colorSpace = THREE.SRGBColorSpace; d.col.needsUpdate = true; d.h = () => 0; return; }
  if (d.pho) { const q = await fetch('textures/' + k + '.bin'); if (!q.ok) throw Error(q.status); await (d.be ? loadBe : d.ma ? loadJez : d.cg ? loadCg : loadPho)(THREE, k, d, await q.arrayBuffer(), ANI, LITE); d.h = () => 0; return; }
  const pics = Promise.all(d.photo.map(([n]) => new THREE.TextureLoader().loadAsync('textures/' + k + (n && '-' + n) + '.jpg'))).then(t => { if (!t.length) return; if (d.rgb) { Object.assign(t[0], { flipY: false, colorSpace: THREE.SRGBColorSpace, needsUpdate: true }); d.col = t[0]; return; } if (d.ort) { for (const x of t) Object.assign(x, { flipY: false, colorSpace: THREE.SRGBColorSpace, anisotropy: 8, needsUpdate: true }); d.ort = t; d.p0 = { value: t[0] }; d.pw = { value: new THREE.Vector2() }; d.pk = [[t[0], 0, 0]]; if (d.near) new THREE.TextureLoader().loadAsync('textures/' + d.near[0] + '.jpg').then(q => { Object.assign(q, { flipY: false, colorSpace: THREE.SRGBColorSpace, anisotropy: 8, needsUpdate: true }); d.pk.push([q, d.near[1], d.near[2]]); }).catch(() => {}); return; } for (const x of t) Object.assign(x, { format: THREE.RedFormat, flipY: false, anisotropy: 8, needsUpdate: true });
    const w = 512, small = t.slice(-2).map(x => { const v = document.createElement('canvas'); v.width = v.height = w; const q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(x.image, 0, 0, w, w); return q.getImageData(0, 0, w, w).data; });
    d.alb = (x, z) => { const i = Math.max(Math.abs(x), Math.abs(z)) < 2030 || t.length < 2 ? 0 : 1, e = d.photo.slice(-2)[i][1], u = Math.floor((x / e + .5) * w), v = Math.floor((z / e + .5) * w); return u < 0 || v < 0 || u >= w || v >= w ? 1 : small[i][(v * w + u) * 4] / d.ref; };      // độ sáng của đất so với chỗ hạ cánh
    d.pic = t; }).catch(() => console.warn('Không tải được ảnh vệ tinh của mặt đất'));
  const r = await fetch('textures/' + k + '.bin'); if (!r.ok) throw Error(r.status); const b = await r.arrayBuffer(); let o = 0;
  const g = d.lv.map(([n]) => { const a = new Int16Array(b, o, n * n); o += n * n * 2; return a; }), lum = new Uint8Array(b, o, 128 * 128), last = d.lv.at(-1), size = last[0] * last[1];
  if (d.sea) {      // 1 byte mỗi ô 5 m: dưới 127,5 là biển, cách bờ bấy nhiêu mét
    const n = d.lv[0][0], w = d.lv[0][1] * n, s = new Uint8Array(b, o + 128 * 128, n * n), cl2 = (a, n) => clamp(a, 0, n - 1.001); d.sd = (x, z) => { const u = cl2((x / w + .5) * n, n), v = cl2((z / w + .5) * n, n), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = j * n + i; return (s[k] * (1 - p) + s[k + 1] * p) * (1 - q) + (s[k + n] * (1 - p) + s[k + n + 1] * p) * q - 127.5; }; d.shore = Object.assign(new THREE.DataTexture(s, n, n, THREE.RedFormat), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });
    d.wet = (x, z) => { const i = Math.round((x / w + .5) * n), j = Math.round((z / w + .5) * n); return i >= 0 && j >= 0 && i < n && j < n ? s[j * n + i] < 125 : false; }; [d.obj, d.veg] = await Promise.all([fetch('textures/' + k + '.json').then(r => r.ok ? r.json() : null).catch(() => null), loadVeg(k).catch(e => (console.warn('Không tải được cây cỏ:', e), null))]);
  }
  const bi = (a, n, x, y) => { x = clamp(x, 0, n - 1.001); y = clamp(y, 0, n - 1.001); const u = Math.floor(x), v = Math.floor(y), p = x - u, q = y - v, i = v * n + u; return (a[i] * (1 - p) + a[i + 1] * p) * (1 - q) + (a[i + n] * (1 - p) + a[i + n + 1] * p) * q; };
  const at = (i, x, z) => { const [n, c, q] = d.lv[i]; return bi(g[i], n, x / c + n / 2, z / c + n / 2) * q; };
  d.lum = (x, z) => bi(lum, 128, (x / size + .5) * 128 - .5, (z / size + .5) * 128 - .5) / d.lk;
  d.h = (x, z) => {
    const m = Math.max(Math.abs(x), Math.abs(z)); let i = 0; while (i < d.lv.length - 1 && m > d.lv[i][0] * d.lv[i][1] / 2 * .97) i++;
    const e = d.lv[i][0] * d.lv[i][1] / 2, w = i < d.lv.length - 1 ? sm(e * .7, e * .97, m) : 0; return w ? at(i, x, z) * (1 - w) + at(i + 1, x, z) * w : at(i, x, z);      // hòa dần sang lớp thô hơn
  }; await pics;
}
function heightFn(id) {
  const c = SITE[id], s = IDS.indexOf(id) * 31 + 5, dem = c.dem && DEM[c.dem].h;
  const cr = (x, z, cell, k) => {
    let h = 0; const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
      if (hsh(cx + i, cz + j, s + k) > c.cr * .8) continue;
      const px = (cx + i + .2 + .6 * hsh(cx + i, cz + j, s + k + 1)) * cell, pz = (cz + j + .2 + .6 * hsh(cx + i, cz + j, s + k + 2)) * cell, R = cell * (.12 + .26 * hsh(cx + i, cz + j, s + k + 3) ** 2);
      const q = Math.hypot(x - px, z - pz) / R; if (q > 2.2 || Math.hypot(px, pz) < R * 1.5) continue;
      h += R * (q < 1 ? -.22 + .28 * q * q : .06 * (1 - sm(1, 2.2, q)));
    } return h;
  };
  if (dem && c.be) return DEM[c.dem].H; if (dem && c.pho) return phoHeight(DEM[c.dem], c, { cr, fbm, s });
  if (c.city && cityD) { const f = (x, z) => { const w = cityD.water(x, z), b = cityD.quayAt(x, z); if (b > .72 && w < .6) return .06; return -6 * sm(.3, .8, w) + (1 - sm(.05, .4, b)) * (.35 * fbm(x / 60, z / 60, s, 3) + .1 * fbm(x / 5, z / 5, s + 9, 2) * sm(1, 6, Math.hypot(x, z))) * (1 - sm(0, .3, w)) * (1 - sm(300, 600, Math.hypot(x, z))); }; return cityD.pond ? (x, z) => cityD.pond.ground(x, z, f) : f; }
  const keep = (dem && solids[c.dem]) || [];
  if (dem && c.crag) {
    const cup = (x, z, k) => { const a = Math.floor(x), b = Math.floor(z); let d = 9, e = 9; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const u = x - i - hsh(i, j, k), v = z - j - hsh(i, j, k + 1), q = u * u + v * v; if (q < d) { e = d; d = q; } else if (q < e) e = q; } return Math.min(1, d) - .35 * Math.max(0, .12 - (Math.sqrt(e) - Math.sqrt(d))); };      // lòng chảo sát nhau, gờ ở giữa
    return (x, z) => {
      const h = dem(x, z), f = sm(150, 900, h), q = Math.hypot(x, z); let y = h;
      if (f > 0) y += f * (420 * fbm(x / 900, z / 900, s + 60, 6) + 330 * (.32 - Math.abs(fbm(x / 1500, z / 1500, s + 65, 5))));
      if (f < 1) { const u = x * .8 + z * .6, v = z * .8 - x * .6, w = sm(40, 260, q) * (1 - f);      // hố băng bay hơi: dài, cách nhau vài trăm mét như trong ảnh
        y += w * (-26 * sm(.02, .3, fbm(u / 420, v / 190, s + 71, 2)) + 9 * fbm(u / 160, v / 60, s + 72, 3));
        if (q < 400) { const e = 1 - sm(250, 400, q), n = sm(1.5, 9, q); y += e * (1 - f) * (n * (1.15 * cup(u / 13 + .5 * fbm(x / 9, z / 9, s + 74, 2), v / 7, s + 75) - .3) + .1 * fbm(x / 3, z / 3, s + 9, 3)); } }
      return y;
    };
  }
  if (dem && c.peak) {                          // Sao Thủy: thêm hố nhỏ trên đồng bằng, độ gồ ghề trên núi
    const [ox, oz] = c.ho ? c.start : [0, 0], bri = DEM[c.dem].alb || (() => 1), D = 11;
    // Vách hốc trong bản đồ độ cao 10 m bị nhòe thành dốc thoải: dồn dốc về giữa sườn cho thành vách. s < 0 ở nửa trên, > 0 ở nửa dưới
    const wall = (x, z) => { const q = Math.hypot(x - ox, z - oz); if (q > 900) return null; const gx = (dem(x + D, z) - dem(x - D, z)) / (2 * D), gz = (dem(x, z + D) - dem(x, z - D)) / (2 * D), g = Math.hypot(gx, gz); if (g < .22) return null; const ux = gx / g, uz = gz / g, s = (dem(x + ux * 13, z + uz * 13) + dem(x - ux * 13, z - uz * 13) - 2 * dem(x, z)) / (13 * g + 2) * 5; return [clamp(s, -1, 1), sm(.25, .5, g) * (1 - sm(700, 900, q)), ux, uz]; };
    const y = (x, z) => {
      const q = Math.hypot(x - ox, z - oz), v = c.ho && wall(x, z), k = v ? 5.5 * v[0] * v[1] : 0, h = k ? dem(x - v[2] * k, z - v[3] * k) : dem(x, z), f = sm(120, 600, h), old = c.ho ? 1 - .85 * sm(1.3, 1.9, bri(x, z)) : 1; let y = h;
      if (f > 0) y += f * (170 * fbm(x / 700, z / 700, s + 60, 6) + 120 * (.3 - Math.abs(fbm(x / 1100, z / 1100, s + 65, 5))));
      if (q < 1600) y += old * cr(x, z, 95, 60) * .7 * (1 - sm(900, 1600, q)) * sm(15, 50, q);
      if (q < 400) { const e = 1 - sm(250, 400, q); y += e * (.22 * fbm(x / 3, z / 3, s + 9, 3) * sm(1, 6, q) + 1.1 * fbm(x / 28, z / 28, s + 11, 3) * sm(4, 30, q) + old * c.pit * (cr(x, z, 5, 40) + cr(x, z, 12, 50) + cr(x, z, 31, 55))); }
      return y;
    };
    return c.ho ? Object.assign(y, { edge: { f: (x, z) => wall(x, z)?.[0] ?? 9, on: (x, z) => wall(x, z)?.[1] ?? 0, up: (x, z) => wall(x, z).slice(2), c: c.start, R: 720, gap: 9, row: 30, h: 17.6, bend: .62, sh: 1, ky: [.45, 1.8], out: 1.9, wrap: 2, fall: 9, lod: [60, 220, 1500], op: 1 } }) : y;
  }
  if (dem && c.floe) {                          // Europa: băng vỡ lởm chởm dưới cỡ 10 m mà ảnh không thấy
    const blk = (x, z, k) => { const a = Math.floor(x), b = Math.floor(z); let d = 9, e = 9, h = 0; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const u = x - i - hsh(i, j, k), v = z - j - hsh(i, j, k + 1), r = u * u + v * v; if (r < d) { e = d; d = r; h = hsh(i, j, k + 2) + (hsh(i, j, k + 3) - .5) * 1.5 * u + (hsh(i, j, k + 4) - .5) * 1.5 * v; } else if (r < e) e = r; } return h - .7 * (1 - sm(0, .16, Math.sqrt(e) - Math.sqrt(d))); };      // tảng băng vỡ: mặt nghiêng, khe hở ở giữa
    const y = (x, z) => { const q = Math.hypot(x, z); if (q > 900) return dem(x, z); const ch = sm(-.16, .06, fbm(x / 70, z / 70, s + 94, 3)), e = 1 - sm(500, 900, q), n = sm(1, 14, q), b = fbm(x / 26 + 1.2 * fbm(x / 40, z / 40, s + 91, 2), z / 26, s + 90, 4);
      return dem(x, z) + e * n * (1.5 * (.2 - Math.abs(b)) * 2 + .5 * fbm(x / 7, z / 7, s + 92, 3)) + (q < 400 ? (.16 * fbm(x / 2.2, z / 2.2, s + 9, 3) + ch * (1.5 * blk(x / 9 + .3 * fbm(x / 6, z / 6, s + 95, 2), z / 7, s + 96) + .5 * blk(x / 3.1, z / 3.7, s + 97))) * n * (1 - sm(250, 400, q)) : 0); }, y0 = y(0, 0);
    return (x, z) => y(x, z) - y0;
  }
  if (dem && c.snow) {                          // Enceladus: tuyết băng mịn phủ dày, gợn thấp
    const y = (x, z) => { const q = Math.hypot(x, z); let h = dem(x, z); if (q < 3000) h += (1 - sm(1800, 3000, q)) * (5 * fbm(x / 130, z / 130, s + 60, 4) + 2.2 * (.25 - Math.abs(fbm(x / 34, z / 34, s + 61, 3)))) * sm(2, 40, q); if (q < 400) h += (.35 * fbm(x / 7, z / 7, s + 62, 3) + .07 * fbm(x / 1.8, z / 1.8, s + 9, 2)) * sm(1, 8, q) * (1 - sm(250, 400, q)); return h; }, y0 = y(0, 0), base = (x, z) => y(x, z) - y0, K = mouthKit && cleft(c.jets);
    if (!K) return base; DEM[c.dem].alb = (x, z) => { const q = K.near(x, z); return q && q[1] > .5 && q[0] < 1.6 ? 0 : 1; }; return Object.assign((x, z) => base(x, z) + K.cut(x, z), { base });      // khoét miệng khe
  }
  if (dem && c.nit) {                           // Triton: băng nitơ, gò thấp và hố trũng do băng bay hơi
    const K = c.vent && ventShape(c.smoke, fbm), y = (x, z) => { const q = K ? Math.min(Math.hypot(x, z), Math.hypot(x - K.x, z - K.z)) : Math.hypot(x, z), b = fbm(x / 1400, z / 1400, s + 60, 5), v = c.nit > 1 ? 90 : 48; let h = dem(x, z) + v * b + v * .5 * (.2 - Math.abs(fbm(x / 520, z / 700, s + 61, 4))); if (c.nit > 1) h += 260 * (.16 - Math.abs(fbm(x / 3400, z / 3400, s + 65, 5)));
      if (q < 3000) { const e = 1 - sm(1800, 3000, q), n = sm(2, 30, q); h += e * n * (-7 * sm(.03, .2, fbm(x / 130, z / 95, s + 62, 3)) + 2.4 * fbm(x / 36, z / 36, s + 63, 3)); }
      if (q < 400) h += (.3 * fbm(x / 6, z / 6, s + 64, 3) + .06 * fbm(x / 1.6, z / 1.6, s + 9, 2)) * sm(1, 8, q) * (1 - sm(250, 400, q)); return h; }, y0 = y(0, 0);
    if (!K) DEM[c.dem].alb = null; else { const base = (x, z) => y(x, z) - y0 + K.low(x, z); DEM[c.dem].alb = (x, z) => K.near(x, z)[2] < 1.6 ? 0 : 1; return Object.assign(mouthKit ? (x, z) => base(x, z) + K.cut(x, z) : base, { base, vent: K }); }      // miệng cột phun
    return (x, z) => y(x, z) - y0;
  }
  if (dem && c.ve) {                            // Miranda: vách Verona Rupes. VR: đường mép vách [z, x] (km), đo từ ảnh Voyager 2 C2684617; phía bắc z = -2 là phần không có ảnh. u: khoảng cách từ mép vách về phía đông (m)
    const VR = [[-120, -50], [-54, -35.7], [-22, -19.7], [-8, -12.2], [1.5, -8.3], [8, -8.7], [18, -15.6], [25.6, -11.7], [37, -10], [43.2, -16.3], [58.5, -10], [68.6, -11.3], [90.7, -10.8], [130, -14]], lin = (a, t) => { let i = 1; while (i < a.length - 1 && t > a[i][0]) i++; const p = a[i - 1], q = a[i]; return p[1] + (q[1] - p[1]) * clamp((t - p[0]) / (q[0] - p[0]), 0, 1); };
    const rim = z => (lin(VR, z - .8) + 2 * lin(VR, z) + lin(VR, z + .8)) / 4, PF = [[0, 0], [110, .025], [1650, .36], [2250, .405], [3950, .735], [5500, .865], [7300, .968], [8300, 1]], [ox, oz] = c.start || [0, 0], U0 = 8330, J0 = c.foot ? 0 : 75 * fbm(oz / 260, ox / 800, s + 78, 4);      // PF: phần đã hạ xuống theo khoảng cách tới mép
    const jag = (x, z) => { const q = Math.hypot(x - ox, z - oz); return q < 800 ? 75 * fbm(z / 260, x / 800, s + 78, 4) * (1 - sm(260, 800, q)) : 0; }, dist = (x, z) => { const k = z / 1000, m = (rim(k + 1.5) - rim(k - 1.5)) / 3, u = (x - rim(k) * 1000) / Math.sqrt(1 + m * m) + 700 * fbm(z / 5200, x / 9000, s + 60, 3); return c.foot || u > 800 || u < -800 ? u : u + jag(x, z) - J0 * (1 - sm(260, 800, Math.hypot(x - ox, z - oz))); };      // jag: mép vách quanh chỗ đứng lởm chởm cỡ 30–250 m
    const y = (x, z) => {
      const q = Math.hypot(x - ox, z - oz); let u = dist(x, z); const A = 10000 * (1 - .75 * sm(20000, 75000, -z)), w = sm(0, 420, u) * (1 - sm(6600, 8100, u));
      if (w > 0) u += w * (520 * (Math.abs(fbm(z / 1700, u / 15000, s + 61, 3)) - .13) + 170 * (Math.abs(fbm(z / 430, u / 6000, s + 62, 3)) - .13) + (q < 12000 ? 46 * (Math.abs(fbm(z / 120, u / 1900, s + 63, 3)) - .13) : 0));      // rãnh chạy dọc theo chiều dốc
      const f = 1 - w; let h = A * (u < 0 ? .03 * Math.exp(u / 6000) : .03 - 1.03 * lin(PF, u)) + w * 230 * fbm(x / 800, z / 800, s + 64, 5);
      h += (u < 4000 ? 520 : 260) * fbm(x / 7600, z / 7600, s + 65, 4) * (1 - w * .6) + 70 * f * fbm(x / 1500, z / 1500, s + 66, 4);
      if (u > 9000) for (const [X, a, k] of [[17000, 1700, 1], [27500, 2600, 2], [41000, 1500, 3]]) { const e = x - X - 5200 * fbm(z / 16000, k * 9, s + 67, 3), g = e < 0 ? sm(-7000, 0, e) : 1 - sm(0, 2100, e); if (g > 0) h += g * a * clamp(.15 + 1.7 * vn(z / 15000 + k * 5 + 40, k + 40, s + 68), 0, 1.5) * (1 + .5 * (Math.abs(fbm(z / 900, x / 5000, s + 69, 3)) - .13) * 2); }      // các khối nghiêng ở vùng thấp phía đông
      h += f * (cr(x, z, 9000, 70) * .75 + cr(x, z, 2600, 75) * .8 + (q < 9000 ? cr(x, z, 700, 60) * (1 - sm(6000, 9000, q)) : 0));
      if (q < 1600) h += (cr(x, z, 130, 50) * .8 * f + 9 * fbm(x / 120, z / 120, s + 71, 4)) * (1 - sm(900, 1600, q)) * sm(15, 60, q);
      if (q < 400) h += (1 - sm(250, 400, q)) * (.2 * fbm(x / 3, z / 3, s + 9, 3) * sm(1, 6, q) + .9 * fbm(x / 26, z / 26, s + 11, 3) * sm(4, 30, q) + .7 * (cr(x, z, 5, 40) + cr(x, z, 13, 45) + cr(x, z, 33, 55))); return h; }, y0 = y(ox, oz);
    if (!c.foot) return Object.assign((x, z) => y(x, z) - y0, { rim: dist });
    const Q = 2.2, d0 = dist(ox, oz), G = 12, dd = (x, z) => d0 - 190 - dist(x, z) + 60 * (fbm(z / 230, x / 700, s + 72, 3) - fbm(oz / 230, ox / 700, s + 72, 3)), hs = (x, z) => 52 * Math.max(sm(.4, .75, vn((z - oz) / 520 + 60.35, 3, s + 74)), sm(20, 215, z - oz) * sm(600, 390, z - oz)) * (.75 + .5 * vn(z / 900 + 60, 3, s + 73)) * (1 - sm(4500, 7000, Math.hypot(x - ox, z - oz)));      // bậc gãy ở chân vách, chỗ đặt mẫu Blender. dd > 0 là phía trên
    const cut = (x, z) => { const A = hs(x, z); if (A < 1) return 0; const d = dd(x, z), t = clamp((d + 15 * Q) / (18 * Q), 0, 1); return A * (.4 * t ** 1.5 + .6 * sm(3.6 * Q, 7 * Q, d) - sm(250, 1500, d)); }, g0 = cut(ox, oz);
    return Object.assign((x, z) => y(x, z) - y0 + cut(x, z) - g0, { rim: dist, edge: { ice: 1, s: Q, f: (x, z) => clamp(dd(x, z) / 60, -1, 1), on: (x, z) => sm(6, 11, hs(x, z)), up: (x, z) => { const a = dd(x + G, z) - dd(x - G, z), b = dd(x, z + G) - dd(x, z - G), l = Math.hypot(a, b) || 1; return [a / l, b / l]; }, c: [ox, oz], R: 4400, gap: 12, row: 24, h: 21.4, bend: .8, bm: 13, sh: 1, ky: [.28, 5.2], out: .9, wrap: .2, fall: 34, near: 900, lod: [260, 900, 5200], op: 1, solid: 1 } });
  }
  if (dem && c.ti) {                            // Titania: thêm hố va chạm đủ cỡ, sườn vách gồ ghề
    const [ox, oz] = c.nut ? c.start : [0, 0], y = (x, z) => { const q = Math.hypot(x - ox, z - oz), a = dem(x, z), f = sm(.07, .3, Math.hypot(dem(x + 400, z) - dem(x - 400, z), dem(x, z + 400) - dem(x, z - 400)) / 800); let h = a + 120 * fbm(x / 2600, z / 2600, s + 60, 5);
      if (f > 0) h += f * (420 * (.17 - Math.abs(fbm(x / 2300, z / 2300, s + 62, 6))) + 260 * fbm(x / 800, z / 800, s + 63, 5));
      h += (1 - .7 * f) * (cr(x, z, 5200, 70) * .8 + cr(x, z, 1900, 75) * .8 + (q < 9000 ? cr(x, z, 640, 60) * (1 - sm(6000, 9000, q)) : 0));
      if (q < 1600) h += (cr(x, z, 130, 50) * .8 + 9 * fbm(x / 120, z / 120, s + 64, 4)) * (1 - sm(900, 1600, q)) * sm(15, 60, q);
      if (q < 400) h += (1 - sm(250, 400, q)) * (.2 * fbm(x / 3, z / 3, s + 9, 3) * sm(1, 6, q) + .9 * fbm(x / 26, z / 26, s + 11, 3) * sm(4, 30, q) + .7 * (cr(x, z, 5, 40) + cr(x, z, 13, 45) + cr(x, z, 33, 55))); return h; }, y0 = y(ox, oz);
    if (c.nut) {      // hẻm Messina: vách đứt gãy chạy song song, mỗi khối giữa hai vách ngả ngược vào trong. d < 0 là phía dưới chân vách
      const W = 820, Q = 3, U = [.8, .6], run = (x, z) => { const u = (x - ox) * U[0] + (z - oz) * U[1], v = (z - oz) * U[0] - (x - ox) * U[1]; return [u + 150 * fbm(v / 900 + 3, u / 2600, s + 66, 3) + 46 * fbm(v / 210, u / 700, s + 67, 3), v]; }, [r0] = run(ox, oz), P0 = .5 - 105 / W;
      const amt = (x, z) => 1 - sm(4500, 7000, Math.hypot(x - ox, z - oz)), at = (x, z) => { const [u, v] = run(x, z), k = (u - r0) / W + P0, n = Math.floor(k); return [(k - n - .5) * W, k - n, (n ? 34 + 66 * vn(v / 1500 + n * 7.3 + 60, n * 3.1 + 60, s + 68) : 74) * amt(x, z)]; };
      const G = 12, cut = (x, z) => { const [d, e, A] = at(x, z); if (A < 1) return 0; const t = clamp((d + 15 * Q) / (18 * Q), 0, 1); return A * (.4 * t ** 1.5 + .6 * sm(3.6 * Q, 7 * Q, d) - e); }, g0 = cut(ox, oz);
      return Object.assign((x, z) => y(x, z) - y0 + cut(x, z) - g0, { edge: { ice: 1, s: Q, f: (x, z) => clamp(at(x, z)[0] / 60, -1, 1), on: (x, z) => sm(26, 34, at(x, z)[2]), up: (x, z) => { const a = run(x + G, z)[0] - run(x - G, z)[0], b = run(x, z + G)[0] - run(x, z - G)[0], l = Math.hypot(a, b) || 1; return [a / l, b / l]; }, c: c.start, R: 4400, gap: 12, row: 24, h: 21.4, bend: .8, ky: [1.2, 5.2], out: .9, wrap: .2, fall: 34, near: 900, lod: [260, 900, 5200], op: 1, solid: 1 } });
    }
    return (x, z) => y(x, z) - y0;
  }
  if (dem && c.lava) {                          // Io: vách đá quanh hồ dung nham, đồng bằng lưu huỳnh xếp lớp
    const e = (x, z) => dem(x, z) + 900 * fbm(x / 3600, z / 3600, s + 80, 5) + 24 * fbm(x / 70, z / 70, s + 81, 3), e0 = 46 - e(0, 0), sd = (x, z) => e(x, z) + e0;
    const y = (x, z) => {
      const d = sd(x, z); if (d < 0) return -1.6 * sm(0, 110, -d) + (d > -400 ? 0 : .5 * fbm(x / 60, z / 60, s + 82, 2));
      const q = Math.hypot(x, z), k = 34 * (.65 + .8 * vn(x / 900 + 50, z / 900 + 50, s + 83)), g = d + 7 * fbm(x / 9, z / 9, s + 84, 3); let h = k * (.3 * sm(0, 13, g) + .5 * sm(11, 19, g) + .2 * sm(20, 44, g));
      h += 5 * fbm(x / 160, z / 160, s + 85, 4) * sm(20, 120, d) + (q < 500 ? (.5 * fbm(x / 11, z / 11, s + 86, 3) + .12 * fbm(x / 2.5, z / 2.5, s + 9, 2)) * sm(1, 8, q) * (1 - sm(300, 500, q)) : 0);
      const m = sm(500, 1500, d); if (m > 0) { const p = fbm(x / 6500, z / 6500, s + 87, 6); h += m * (95 * sm(.015, .03, p) + 130 * sm(.1, .12, p) + 150 * sm(.19, .215, p)); }
      return h;
    }, y0 = y(0, 0); DEM[c.dem].alb = (x, z) => sd(x, z) < 1 ? 0 : 1; airU.LV.value = -y0; return Object.assign((x, z) => { const d = mouthKit ? sd(x, z) : 99; return y(x, z) - y0 + (d > -3 && d < 5 ? .4 * sm(-3, -.6, d) * (1 - sm(1, 5, d)) : 0); }, { sd });      // gờ dung nham ở mép hồ
  }
  if (dem && c.canyon) {                        // Valles Marineris: vách đá xếp lớp và gờ đá nhỏ hơn 20 m mà bản đồ độ cao không thấy
    const [ox, oz] = c.start, lev = (x, z, h) => (h + 26 * fbm(x / 420, z / 420, s + 62, 3)) / 62, amt = (x, z, h) => sm(14, 260, -h) * (z < 1500 || h < -400 ? 1 : 0), st = (x, z) => sm(10, 45, Math.hypot(x - ox, z - oz)), G = 14;
    const grad = (x, z) => { const a = dem(x + G, z) - dem(x - G, z), b = dem(x, z + G) - dem(x, z - G), l = Math.hypot(a, b) || 1; return [a / l, b / l, l / (2 * G)]; };
    return Object.assign((x, z) => {
      const h = dem(x, z), q = Math.hypot(x, z), f = amt(x, z, h); let y = h;
      if (f > 0) { const k = lev(x, z, h), e = k - Math.floor(k), w = k * 62; y += f * (15 * st(x, z) * (sm(.63, .77, e) - e) + 34 * (.2 - Math.abs(fbm(x / 260, z / 260, s + 60, 5))) + (q < 3000 ? 7 * fbm(x / 34, z / 34, s + 61, 4) : 0)); }
      if (q < 600) y += (.22 * fbm(x / 3, z / 3, s + 9, 3) + .9 * fbm(x / 22, z / 22, s + 11, 3)) * (1 - sm(350, 600, q)); return y;
    }, { edge: { f: (x, z) => { const k = lev(x, z, dem(x, z)) - .2; return (k - Math.floor(k) - .5) * 2; }, on: (x, z) => amt(x, z, dem(x, z)) * st(x, z) * sm(.25, .42, grad(x, z)[2]), up: grad, c: c.start, R: 2300, gap: 18, row: 24, h: 23.1, bend: .3, ky: [.6, 1.5], out: 2.4, wrap: .2, fall: 5, lod: [80, 300, 3200] } });
  }
  if (dem && DEM[c.dem].sea) return (x, z) => { const q = Math.hypot(x, z), cut = DEM[c.dem].cut; if (cut && q > 1000 && q < 1400) return cut(x, z, Math.max(DEM[c.dem].sea, dem(x, z))); return Math.max(DEM[c.dem].sea, dem(x, z) + (q < 400 ? .16 * fbm(x / 4, z / 4, s + 9, 3) * sm(1, 6, q) * (1 - sm(150, 400, q)) : 0)); };
  if (dem) return (x, z) => { const q = Math.hypot(x, z); let m = 1; if (q < 400) for (const o of keep) m *= sm(o.s * 1.6, o.s * 1.6 + 6, Math.hypot(x - o.x, z - o.z)); return dem(x, z) + (q < 400 ? m * (.22 * fbm(x / 3, z / 3, s + 9, 3) * sm(1, 6, q) * (1 - sm(150, 400, q)) + (c.pit ? (cr(x, z, 5, 40) + cr(x, z, 12, 50)) * c.pit * (1 - sm(250, 400, q)) : 0)) : 0); };
  if (c.erg) {                                  // cồn cát dài song song, cách nhau khoảng 2,6 km
    const u = (x, z) => z + 1500 * fbm(x / 9000, z / 9000, s, 3) + 260 * fbm(x / 1700, z / 1700, s + 5, 3), u0 = u(0, 0);
    return (x, z) => { const f = (u(x, z) - u0) / 2600 + .07, g = f - Math.floor(f), w = g < .42 ? 1 - g / .42 : g > .7 ? (g - .7) / .3 : 0, q = Math.hypot(x, z); return 115 * (.75 + .5 * vn(x / 5200 + 40, z / 2600 + 40, s + 8)) * w ** 1.35 + 5 * fbm(x / 240, z / 420, s + 11, 3) + (q < 400 ? .3 * vn(x / 26 + 1.5 * fbm(x / 40, z / 40, s + 14, 2), z / 9 + 2 * fbm(x / 60, z / 60, s + 15, 2), s + 13) * (1 - sm(250, 400, q)) : 0); };
  }
  return (x, z) => {
    const r = Math.hypot(x, z), k = sm(4, 160, r);
    let h = c.amp * 2.6 * fbm(x / 260, z / 260, s, 4) * k + .9 * fbm(x / 14, z / 14, s + 9, 3) * sm(1, 9, r);
    if (c.dune) { const w = x / 34 + 2.4 * fbm(x / 90, z / 90, s + 20, 2) * 2, f = w - Math.floor(w); h += 1.7 * (f < .72 ? f / .72 : (1 - f) / .28) * sm(18, 90, r) * sm(-.1, .15, fbm(x / 700, z / 700, s + 22, 2)); }
    const m = sm(2500, 11000, r); if (m > 0) { const q = 1 - Math.abs(2 * (fbm(x / 7000, z / 7000, s + 30, 5) + .06)) * 2.1, e = c.mt * m * Math.max(0, q - .25) ** 1.7; h += e; if (c.ice && e > 20) h += sm(20, 420, e) * (380 * fbm(x / 900, z / 900, s + 60, 6) + 300 * (.3 - Math.abs(fbm(x / 1500, z / 1500, s + 65, 5)))); }      // núi băng: sườn lởm chởm
    if (c.cr) h += cr(x, z, 26, 40) + cr(x, z, 120, 50) + cr(x, z, 640, 60) + (r > 900 ? cr(x, z, 4200, 70) * .5 : 0);
    return h;
  };
}
const airU = { hzT: { value: null }, hzC: { value: 0 }, hzA: { value: new THREE.Vector4() }, hzW: { value: new THREE.Vector4() }, hzB: { value: 1 }, mnP: { value: Array.from({ length: 9 }, () => new THREE.Vector2()) }, mnS: { value: new THREE.Vector4() }, mnO: { value: new THREE.Vector4(0, 0, 3.3, 26) }, shA: { value: new THREE.Color(0, 0, 0) }, shP: { value: new THREE.Color(0, 0, 0) }, shD: { value: new THREE.Vector3(0, 1, 0) }, sl: { value: new THREE.Vector3(0, 1, 0) }, fc: { value: new THREE.Color() }, fk: { value: 0 }, fg: { value: new THREE.Vector4(0, 0, 0, -1) }, fL: { value: new THREE.Vector4(0, 1, 0, 0) }, fn: { value: 7 }, pc: { value: new THREE.Vector3() }, hq: { value: new THREE.Vector2() }, sv: { value: 1 }, LV: { value: 0 }, tm: { value: 0 }, ...CU, ...CG };      // pc: chỗ đang đứng, hq: tâm mảng đất chi tiết
noTower(THREE); let ground = null, rocks = null; const sunD = { value: new THREE.Vector3(0, 1, 0) };      // sunD: hướng nắng
const sunL = new THREE.DirectionalLight('#fff', 3), parL = new THREE.DirectionalLight('#fff', 0), amb = new THREE.HemisphereLight('#fff', '#443', .1);
sunL.castShadow = true; sunL.shadow.mapSize.setScalar(LITE ? 1024 : 2048); Object.assign(sunL.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 900 }); sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .06;
land.add(sunL, sunL.target, parL, amb);
// Tấm chắn nắng: khi núi che Mặt Trời ở nơi không có không khí thì chỉ quanh chỗ đứng tối đi, núi phía xa vẫn sáng
const shade = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); shade.castShadow = true; shade.frustumCulled = false; shade.visible = false; land.add(shade);
// Nhiễu cho mặt đất tra từ ảnh 256x256 tính sẵn, nhẹ hơn nhiều so với tính trong shader. Đá có mặt đứng nên vẫn dùng nhiễu 3 chiều
const grain = new THREE.DataTexture(Uint8Array.from({ length: 65536 }, (_, i) => hsh(i % 256, i >> 8, 900) * 255), 256, 256, THREE.RedFormat); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.magFilter = grain.minFilter = THREE.LinearFilter; grain.needsUpdate = true; airU.gt = { value: grain };
const GNOISE = `uniform sampler2D gt;
#ifdef GR
float NS(vec3 p){vec2 i=floor(p.xz),f=p.xz-i;return texture2D(gt,(mod(i,256.)+f*f*(3.-2.*f)+.5)/256.).r;}
float FB(vec3 p){return .5*NS(p)+.25*NS(p*2.1+17.)+.13*NS(p*4.3+31.)+.07*NS(p*8.7+53.);}
#else
#define NS ns
#define FB fb
#endif
`;
// Ảnh vệ tinh HiRISE phủ lên đất: 3 lớp 0,25 m, 2 m, 16 m mỗi điểm ảnh. x: độ sáng so với chỗ hạ cánh, y: 1 là trong vùng có ảnh. Lớp gần tăng tương phản vì vệt cát ở đó rất nhạt
const PHOTO = `
#ifdef PIC
uniform sampler2D t0,t1,t2;uniform vec3 dk,gv,pk;
vec3 photo(vec2 p){float m=max(abs(p.x),abs(p.y));float a=texture2D(t2,p/(2.*pk.x)+.5).r;
#if PIC==2
if(m<5000.)a=mix(texture2D(t0,p/10240.+.5).r,a,smoothstep(4000.,4950.,m));
#endif
#if PIC>2
if(m<2040.)a=mix(texture2D(t1,p/4096.+.5).r,a,smoothstep(1700.,2030.,m));
if(m<255.){float n=texture2D(t0,p/512.+.5).r;a=mix(n+(n-pk.y)*(pk.z>.7?2.:.7),a,smoothstep(190.,250.,m));}
#endif
return vec3(clamp(a/pk.y,0.,3.3),1.-smoothstep(.83*pk.x,.985*pk.x,m),0.);}
#endif
`;
// Nền đá Sao Kim: ô 20 m lặp lại, tính một lần. R: độ cao đá, G: bóng tối dưới gờ và khe nứt, B: độ cao sỏi, A: bóng quanh sỏi
let bedT = null;
function bedTex() {
  if (bedT) return bedT; const N = 1024, h = new Float32Array(N * N), p = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = (a, n) => ((a % n) + n) % n;
  const pn = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), i0 = m(i, n), i1 = m(i + 1, n), j0 = m(j, n), j1 = m(j + 1, n), p = hsh(i0, j0, s), q = hsh(i0, j1, s); return p + (hsh(i1, j0, s) - p) * a + (q + (hsh(i1, j1, s) - q) * a - p - (hsh(i1, j0, s) - p) * a) * b; };
  const pf = (u, v, n, s, o) => { let t = 0, a = .5; for (let k = 0; k < o; k++) { t += a * pn(u * n, v * n, n, s + k); n *= 2; a *= .5; } return t / (1 - 2 * a + a); };
  const K = 8, cell = Array.from({ length: K * K }, (_, i) => [hsh(i, 1, 951), hsh(i, 2, 951), hsh(i, 3, 951), hsh(i, 4, 951) - .5, hsh(i, 5, 951) - .5]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, wx = pf(u, v, 6, 960, 5) - .5, wy = pf(u, v, 6, 970, 5) - .5, X = (u + wx * .13) * K, Y = (v + wy * .13) * K, a = Math.floor(X), b = Math.floor(Y); let d1 = 9, d2 = 9, c = null, cx = 0, cy = 0;
    for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const q = cell[m(j, K) * K + m(i, K)], dx = X - i - q[0], dy = Y - j - q[1], d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; c = q; cx = dx; cy = dy; } else if (d < d2) d2 = d; }
    const t = pf(u, v, 5, 980, 6) * 11, tf = t - Math.floor(t), step = (Math.floor(t) + sm(0, .07, tf)) / 11;      // đá xếp lớp, mỗi lớp một gờ
    h[y * N + x] = clamp(.16 + .3 * c[2] + .16 * (c[3] * cx + c[4] * cy) + .62 * step + .07 * (pf(u, v, 40, 990, 4) - .5) - .3 * (1 - sm(0, .055, d2 - d1)) * (c[2] > .25 ? 1 : .3), 0, 1);
  }
  for (let k = 0; k < 11000; k++) { const R = 1.2 + 4.5 * hsh(k, 1, 940) ** 8, x = hsh(k, 2, 940) * N, y = hsh(k, 3, 940) * N, e = .65 + .35 * hsh(k, 4, 940), w = hsh(k, 5, 940) * 3.14, co = Math.cos(w), si = Math.sin(w); for (let j = -Math.ceil(R / e); j <= R / e; j++) for (let i = -Math.ceil(R / e); i <= R / e; i++) { const a = (i * co + j * si) * e / R, b = (j * co - i * si) / R, g = Math.max(Math.abs(a), Math.abs(a * .45 + b * .9), Math.abs(a * .5 - b * .87) * (.9 + .3 * e)), d = g * g; if (d < 1) { const o = m(Math.round(y) + j, N) * N + m(Math.round(x) + i, N); p[o] = Math.max(p[o], Math.sqrt(1 - d) * Math.min(1, R / 5)); } } }
  const blur = (a, R) => { let q = a; for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let k = -R; k <= R; k++) t += q[((y + k * dy) & (N - 1)) * N + ((x + k * dx) & (N - 1))]; o[y * N + x] = t / (2 * R + 1); } q = o; } return q; }, hb = blur(h, 4), pb = blur(p, 3);
  for (let i = 0; i < N * N; i++) { out[i * 4] = h[i] * 255; out[i * 4 + 1] = clamp((hb[i] - h[i]) * 17, 0, 1) * 255; out[i * 4 + 2] = p[i] * 255; out[i * 4 + 3] = clamp((pb[i] - p[i]) * 4, 0, 1) * 255; }
  bedT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); bedT.wrapS = bedT.wrapT = THREE.RepeatWrapping; bedT.magFilter = THREE.LinearFilter; bedT.minFilter = THREE.LinearMipmapLinearFilter; bedT.generateMipmaps = true; bedT.anisotropy = ANI; bedT.needsUpdate = true; return bedT;
}
let cobT = null;
function cobTex() {                           // đá cuội ở xa, ô 6 m. R: độ cao, G: bóng dưới chân đá, B: chỗ có đá
  if (cobT) return cobT; const N = 512, h = new Float32Array(N * N), g = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = a => a & (N - 1);
  for (let k = 0; k < 750; k++) { const R = Math.min(8, 2 * hsh(k, 1, 961) ** -.6), x = hsh(k, 2, 961) * N, y = hsh(k, 3, 961) * N, e = .65 + .35 * hsh(k, 4, 961), a = hsh(k, 5, 961) * 3.14, co = Math.cos(a), si = Math.sin(a), w = Math.ceil(R / e * 1.8);
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) { const q = Math.hypot((i * co + j * si) * e, j * co - i * si) / R, o = m(Math.round(y) + j) * N + m(Math.round(x) + i); if (q < 1) h[o] = Math.max(h[o], Math.sqrt(1 - q * q) * R / 8); g[o] = Math.max(g[o], 1 - sm(.85, 1.7, q)); } }
  for (let i = 0; i < N * N; i++) { out[i * 4] = h[i] * 255; out[i * 4 + 1] = h[i] ? 0 : g[i] * 255; out[i * 4 + 2] = h[i] ? 255 : 0; out[i * 4 + 3] = 255; }
  cobT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.magFilter = THREE.LinearFilter; cobT.minFilter = THREE.LinearMipmapLinearFilter; cobT.generateMipmaps = true; cobT.anisotropy = ANI; cobT.needsUpdate = true; return cobT;
}
let iceT = null;
function iceTex() {                           // ô 12 m: R lòng chảo nhỏ, G rãnh nứt, B hạt sương giá
  if (iceT) return iceT; const N = 512, h = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = (a, n) => ((a % n) + n) % n;
  const wor = (u, v, nx, ny, k) => { const X = u * nx, Y = v * ny, a = Math.floor(X), b = Math.floor(Y); let d = 9, e = 9; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const q = Math.hypot(X - i - hsh(m(i, nx), m(j, ny), k), Y - j - hsh(m(i, nx), m(j, ny), k + 1)); if (q < d) { e = d; d = q; } else if (q < e) e = q; } return [d, e - d]; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, S = Math.sin, t = 2 * Math.PI, U = u + .012 * S(t * (3 * v + u)) + .006 * S(t * (7 * v - 2 * u)), V = v + .012 * S(t * (2 * u + v)) + .006 * S(t * (9 * u + 3 * v)), [a] = wor(U, V, 9, 16, 811), [b] = wor(V, U, 34, 27, 821), [, c] = wor(U, V, 4, 4, 831), i = (y * N + x) * 4;
    out[i] = clamp(.62 * a * a + .3 * b * b, 0, 1) * 255; out[i + 1] = (1 - sm(.006, .035, c)) * 255; out[i + 2] = hsh(x, y, 841) * 255; out[i + 3] = 255;
  }
  iceT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); iceT.wrapS = iceT.wrapT = THREE.RepeatWrapping; iceT.magFilter = THREE.LinearFilter; iceT.minFilter = THREE.LinearMipmapLinearFilter; iceT.generateMipmaps = true; iceT.anisotropy = ANI; iceT.needsUpdate = true; return iceT;
}
const NSj = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), g = (i, j) => grain.image.data[(j & 255) * 256 + (i & 255)] / 255; return (g(a, b) * (1 - p) + g(a + 1, b) * p) * (1 - q) + (g(a, b + 1) * (1 - p) + g(a + 1, b + 1) * p) * q; };
const lakeCrack = (x, z) => { const t = iceTex().image, w = NSj(x * .007, z * .007) * 70, v = NSj(z * .007 + 9, x * .007) * 70, f = a => Math.floor((a - Math.floor(a)) * 512); return t.data[(f((x + v) / 610) * 512 + f((z + w) / 610)) * 4 + 1] / 255; };      // vết nứt lớn ở hồ Loki, cùng công thức với crL trong shader
let pitT = null;
function pitTex() {                           // hố va chạm nhỏ, đủ cỡ, lặp lại. RG: độ dốc, B: vành hố mới còn sáng
  if (pitT) return pitT; const N = 512, h = new Float32Array(N * N), b = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = a => a & (N - 1);
  for (let k = 0; k < 2600; k++) {
    const R = Math.min(48, 2.2 * hsh(k, 1, 951) ** -.5), x = hsh(k, 2, 951) * N, y = hsh(k, 3, 951) * N, w = .25 + .75 * hsh(k, 4, 951) ** 2, e = Math.ceil(R * 2.1);
    for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const X = Math.floor(x) + i, Y = Math.floor(y) + j, q = Math.hypot(X - x, Y - y) / R; if (q > 2.1) continue; const o = m(Y) * N + m(X); h[o] += w * R * (q < 1 ? -.24 + .31 * q * q : .07 * (1 - sm(1, 2.1, q))); if (w > .8) b[o] = Math.max(b[o], 1 - sm(.7, 2, q)); }
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x; out[o * 4] = clamp(.5 + (h[y * N + m(x + 1)] - h[y * N + m(x - 1)]) * .4, 0, 1) * 255; out[o * 4 + 1] = clamp(.5 + (h[m(y + 1) * N + x] - h[m(y - 1) * N + x]) * .4, 0, 1) * 255; out[o * 4 + 2] = b[o] * 255; out[o * 4 + 3] = 255; }
  pitT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); pitT.wrapS = pitT.wrapT = THREE.RepeatWrapping; pitT.magFilter = THREE.LinearFilter; pitT.minFilter = THREE.LinearMipmapLinearFilter; pitT.generateMipmaps = true; pitT.anisotropy = ANI; pitT.needsUpdate = true; return pitT;
}
let gritT = null;
function gritTex() {                          // vân đất lặp lại, trải ở ba cỡ 9 m, 70 m và 560 m để nền còn chi tiết tới xa. RG: độ dốc, B: sỏi, A: đậm nhạt
  if (gritT) return gritT; const N = 512, h = new Float32Array(N * N), t = new Float32Array(N * N), p = new Uint8Array(N * N), out = new Uint8Array(N * N * 4), m = a => a & (N - 1);
  for (const [n, k, z] of [[7, 1, 1], [15, .55, 2], [33, .3, 3], [71, .15, 4], [139, .07, 5]]) {      // nhiễu nhiều tầng, khép kín ở mép
    const g = Float32Array.from({ length: n * n }, (_, i) => hsh(i % n, i / n | 0, 1010 + z)), q = Float32Array.from({ length: n * n }, (_, i) => hsh(i % n, i / n | 0, 1030 + z));
    for (let y = 0; y < N; y++) { const Y = y / N * n, b = Y | 0, v = Y - b, w = v * v * (3 - 2 * v), b0 = b * n, b1 = (b + 1) % n * n; for (let x = 0; x < N; x++) { const X = x / N * n, a = X | 0, u = X - a, s = u * u * (3 - 2 * u), a1 = (a + 1) % n, f = g => (g[b0 + a] * (1 - s) + g[b0 + a1] * s) * (1 - w) + (g[b1 + a] * (1 - s) + g[b1 + a1] * s) * w; h[y * N + x] += k * (1 - Math.abs(2 * f(g) - 1)); t[y * N + x] += k * f(q); } }
  }
  for (let k = 0; k < 1500; k++) { const r = Math.min(7, 1.3 * hsh(k, 1, 1050) ** -.55), x = hsh(k, 2, 1050) * N, y = hsh(k, 3, 1050) * N, e = Math.ceil(r); for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const d = Math.hypot(i * (.7 + .5 * hsh(k, 4, 1050)), j) / r, o = m(Math.round(y) + j) * N + m(Math.round(x) + i); if (d < 1) { h[o] += .05 * r * Math.sqrt(1 - d * d); p[o] = 255; } } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x; out[o * 4] = clamp(.5 + (h[y * N + m(x + 1)] - h[y * N + m(x - 1)]) * 2.2, 0, 1) * 255; out[o * 4 + 1] = clamp(.5 + (h[m(y + 1) * N + x] - h[m(y - 1) * N + x]) * 2.2, 0, 1) * 255; out[o * 4 + 2] = p[o]; out[o * 4 + 3] = clamp(t[o] / 2.07, 0, 1) * 255; }
  gritT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); gritT.wrapS = gritT.wrapT = THREE.RepeatWrapping; gritT.magFilter = THREE.LinearFilter; gritT.minFilter = THREE.LinearMipmapLinearFilter; gritT.generateMipmaps = true; gritT.anisotropy = ANI; gritT.needsUpdate = true; return gritT;
}
let ripT = null;
function ripTex() {                           // gợn cát lặp lại, 24 gợn mỗi ô, có chỗ gợn tách đôi như cát thật. RG: độ dốc, B: độ cao. Cộng nhiều sóng gần cùng hướng rồi san cho cao đều nhau
  if (ripT) return ripT; const N = 512, R = new Float32Array(N * N), I = new Float32Array(N * N), h = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = a => a & (N - 1), W = 54, q = 2 * Math.PI, cx = new Float32Array(N), sx = new Float32Array(N);
  for (let w = 0; w < W; w++) { const r = Math.sqrt(-2 * Math.log(hsh(w, 1, 1090) * .98 + .01)), a = q * hsh(w, 2, 1090), ky = Math.round(24 + 3.1 * r * Math.cos(a)), kx = Math.round(3.6 * r * Math.sin(a)), f = q * hsh(w, 3, 1090); for (let x = 0; x < N; x++) { cx[x] = Math.cos(q * kx * x / N); sx[x] = Math.sin(q * kx * x / N); }
    for (let y = 0; y < N; y++) { const c = Math.cos(q * ky * y / N + f), s = Math.sin(q * ky * y / N + f), b = y * N; for (let x = 0; x < N; x++) { R[b + x] += cx[x] * c - sx[x] * s; I[b + x] += sx[x] * c + cx[x] * s; } } }
  for (let i = 0; i < N * N; i++) { const A = Math.hypot(R[i], I[i]) || 1e-6, c = R[i] / A, s = I[i] / A; h[i] = A / (A + 2.2) * (c + .28 * ((2 * c * c - 1) * .62 + 2 * s * c * .78)); }      // một bên sườn thoải, một bên dốc
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x; out[o * 4] = clamp(.5 + (h[y * N + m(x + 1)] - h[y * N + m(x - 1)]) * .7, 0, 1) * 255; out[o * 4 + 1] = clamp(.5 + (h[m(y + 1) * N + x] - h[m(y - 1) * N + x]) * .7, 0, 1) * 255; out[o * 4 + 2] = clamp(.5 + h[o] * .38, 0, 1) * 255; out[o * 4 + 3] = 255; }
  ripT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); ripT.wrapS = ripT.wrapT = THREE.RepeatWrapping; ripT.magFilter = THREE.LinearFilter; ripT.minFilter = THREE.LinearMipmapLinearFilter; ripT.generateMipmaps = true; ripT.anisotropy = ANI; ripT.needsUpdate = true; return ripT;
}
let scarT = null;
function scarTex() {                          // vách Verona tính sẵn để máy yếu khỏi tính nhiễu từng điểm ảnh, lặp lại. RG: độ dốc khối gãy (ô 4800 m), B: nhiễu bốn tầng (32 ô), A: độ dốc của B theo chiều ngang
  if (scarT) return scarT; const N = 1024, h = new Float32Array(N * N), f = new Float32Array(N * N), d = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = a => a & (N - 1);
  const add = (o, n, z, g) => { const q = Float32Array.from({ length: n * n }, (_, i) => hsh(i % n, i / n | 0, 1070 + z)), A = new Uint16Array(N), A1 = new Uint16Array(N), S = new Float32Array(N); for (let x = 0; x < N; x++) { const X = x / N * n, a = X | 0, u = X - a; A[x] = a; A1[x] = (a + 1) % n; S[x] = u * u * (3 - 2 * u); }
    for (let y = 0; y < N; y++) { const b0 = A[y] * n, b1 = A1[y] * n, w = S[y]; for (let x = 0; x < N; x++) { const a = A[x], c = A1[x], t = S[x], p = q[b0 + a] + (q[b0 + c] - q[b0 + a]) * t, r = q[b1 + a] + (q[b1 + c] - q[b1 + a]) * t; o[y * N + x] += g(p + (r - p) * w); } } };
  add(h, 20, 1, v => 95 * Math.abs(v - .5)); add(h, 53, 2, v => 42 * Math.abs(v - .5)); add(h, 149, 3, v => 15 * v); add(h, 240, 4, v => 7 * v);
  for (const [n, k, z] of [[32, .5, 5], [64, .25, 6], [128, .13, 7], [256, .07, 8]]) { add(f, n, z, v => k * v); if (n < 200) add(d, n, z, v => k * v); }      // tầng nhỏ nhất vẫn rộng 4 điểm ảnh, độ dốc bỏ tầng đó, để khỏi lộ ô vuông khi đứng gần
  const e = .2 * 255 * N / 4800 / 2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x, r = y * N + m(x + 1), l = y * N + m(x - 1); out[o * 4] = clamp(128 + (h[r] - h[l]) * e, 0, 255); out[o * 4 + 1] = clamp(128 + (h[m(y + 1) * N + x] - h[m(y - 1) * N + x]) * e, 0, 255); out[o * 4 + 2] = f[o] * 255; out[o * 4 + 3] = clamp(128 + (d[r] - d[l]) * N / 32 / 2 * .25 * 255, 0, 255); }
  scarT = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); scarT.wrapS = scarT.wrapT = THREE.RepeatWrapping; scarT.magFilter = THREE.LinearFilter; scarT.minFilter = THREE.LinearMipmapLinearFilter; scarT.generateMipmaps = true; scarT.anisotropy = Math.min(4, ANI); scarT.needsUpdate = true; return scarT;
}
const BED = `
#if defined(TRI)&&TRI==3
uniform sampler2D vt;
vec3 rel(vec3 p,vec3 N){vec3 w=N*N;w*=w;w/=w.x+w.y+w.z;vec2 a=texture2D(vt,p.zy/4800.).rg-.50196,b=texture2D(vt,p.xz/4800.+.37).rg-.50196,c=texture2D(vt,p.xy/4800.+.61).rg-.50196;return 5.*(w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c,0.));}      // độ dốc của khối gãy, chiếu ba hướng
vec2 vf(float x,float y){vec2 q=texture2D(vt,vec2(x,y)/32.).ba;return vec2(q.x,(q.y-.50196)*4.);}
#endif
#ifdef VER
float rG=0.;
vec2 rnh(vec3 p,float d){float s=p.z+.35*p.x;vec2 w=vf(s*.0011,p.y*.0009+3.);w=vec2(w.x-.47,w.y*.0011);vec2 a=vf((s+w.x*300.)*.0052,p.y*.0006+11.),g=vf((s+w.x*400.)*.0017,p.y*.0003+51.),b=vec2(.47,0.),c=b;float ka=1.1-.5*smoothstep(9000.,26000.,d),kg=.9*smoothstep(3000.,12000.,d),kb=.8*(1.-smoothstep(2500.,8000.,d)),kc=.6*(1.-smoothstep(900.,2600.,d));
if(kb>0.){b=vf((s+w.x*160.)*.021,p.y*.002+23.);if(kc>0.)c=vf((s+w.x*60.)*.085,p.y*.008+31.);float b2=.25+.75*smoothstep(.3,.62,vf(p.z*.0016+8.,p.y*.0022+p.x*.0008).x);kb*=b2;kc*=b2;}
return vec2((a.x-.47)*ka+(g.x-.47)*kg+(b.x-.47)*kb+(c.x-.47)*kc,a.y*.0052*(1.+300.*w.y)*ka+g.y*.0017*(1.+400.*w.y)*kg+b.y*.021*(1.+160.*w.y)*kb+c.y*.085*(1.+60.*w.y)*kc*smoothstep(20.,140.,d));}      // x: rãnh, y: độ dốc theo chiều ngang. Rãnh nhỏ mờ dần theo khoảng cách để khỏi nhấp nháy
#endif
#ifdef LIT
uniform sampler2D gx;vec4 lG=vec4(0.);
#endif
#ifdef GTX
uniform sampler2D gx;vec2 sG=vec2(0.);
#endif
#ifdef SOI
/* Vân đất: hố va chạm nhỏ (ct) và gờ, sỏi (gx) lấy từ ảnh tính sẵn, trải ở tám cỡ từ 0,6 m tới 563 m nên đứng gần hay nhìn xa đều còn chi tiết, nhẹ hơn tính nhiễu từng điểm ảnh và không lộ lưới.
   so: độ rõ của [hố, gờ, đậm nhạt, sỏi]. Trả về xy: độ dốc, z: đậm nhạt, w: sỏi */
uniform sampler2D gx,ct;uniform vec4 so;vec4 sS=vec4(0.);
vec2 rt(vec2 p){return vec2(.8*p.x+.6*p.y,.8*p.y-.6*p.x);}
vec2 rb(vec2 g){return vec2(.8*g.x-.6*g.y,.6*g.x+.8*g.y);}
vec4 soilS(vec2 p,float d){
const vec4 z=vec4(.50196,.50196,0.,.5);vec2 q=rt(p),r=rt(q);vec4 a=texture2D(gx,p/9.)-z,b=texture2D(gx,q/71.+.37)-z,c=texture2D(gx,r/563.+.61)-z;
float ka=1.-smoothstep(250.,800.,d),kb=1.-smoothstep(1500.,4000.,d),kc=smoothstep(60.,500.,d)*(1.-smoothstep(6000.,16000.,d));
vec4 o=vec4(so.y*(1.15*ka*a.rg+rb(b.rg)*kb*mix(.45,1.,smoothstep(10.,60.,d))+.85*kc*rb(rb(c.rg))),so.z*(.7*ka*a.a+.6*kb*b.a+.6*mix(.6,1.,kc)*c.a*(1.-smoothstep(9000.,30000.,d))),a.b*ka*smoothstep(4.,12.,d));
if(d<60.){float n=1.-smoothstep(18.,60.,d),m=1.-smoothstep(5.,17.,d);vec4 e=texture2D(gx,q/2.3+.19)-z,f=texture2D(gx,r/.61+.71)-z;o+=vec4(so.y*n*(1.25*rb(e.rg)+.9*m*rb(rb(f.rg))),so.z*n*(.55*e.a+.45*m*f.a),n*max(e.b,m*f.b));}
if(so.x>.01){vec4 e=texture2D(ct,q/47.)-z,f=texture2D(ct,p.yx/170.+.3)-z;float k=smoothstep(2.,14.,d)*(1.-smoothstep(350.,1300.,d)),l=smoothstep(20.,110.,d)*(1.-smoothstep(1500.,4200.,d));o.xy+=so.x*(1.25*k*rb(e.rg)+1.7*l*f.gr);o.z+=so.x*(.16*k*e.b+.24*l*f.b);
if(d<180.){float n=1.-smoothstep(55.,180.,d);vec4 g=texture2D(ct,r/12.7+.55)-z;o.xy+=so.x*1.15*n*rb(rb(g.rg));o.z+=so.x*.16*n*g.b;}}
o.w=min(o.w,1.)*so.w;return o;}
#endif
#ifdef RIL
void rill(vec3 p,float d,vec3 N){float s=smoothstep(.975,.86,N.y)*smoothstep(50.,260.,d)*(1.-smoothstep(9000.,24000.,d));if(s<=0.)return;
vec2 w=N.zx*N.zx;w*=w;w/=w.x+w.y+1e-6;const vec4 z=vec4(.50196,.50196,0.,.5);vec4 a=texture2D(gx,vec2(p.x,p.y*.24)/260.)-z,b=texture2D(gx,vec2(p.z,p.y*.24)/260.+.4)-z;float k=1.-smoothstep(1200.,4000.,d);vec4 e=vec4(0.),f=e;if(k>0.){e=(texture2D(gx,vec2(p.x+p.z*.3,p.y*.3)/61.+.2)-z)*k;f=(texture2D(gx,vec2(p.z-p.x*.3,p.y*.3)/61.+.7)-z)*k;}
sS.xy+=s*1.5*vec2(w.x*(a.r+.8*e.r),w.y*(b.r+.8*f.r));vec4 t=1.-smoothstep(vec4(0.),vec4(.05,.05,.07,.07),abs(vec4(a.a,b.a,e.a,f.a)));sS.z+=s*(w.x*(.6*a.a+.4*e.a-.34*t.x-.3*k*t.z)+w.y*(.6*b.a+.4*f.a-.34*t.y-.3*k*t.w)+.08);}      // w.x: sườn quay về bắc hay nam thì rãnh xếp theo hướng đông tây, w.y ngược lại
#endif
#ifdef GRT
uniform sampler2D gx;
vec4 grit(vec2 p,float d){float a=smoothstep(10.,45.,d),b=smoothstep(40.,160.,d),c=smoothstep(250.,900.,d)*(1.-smoothstep(1800.,5000.,d));vec4 z=vec4(.50196,.50196,0.,.5);
vec4 r=(texture2D(gx,p/9.)-z)*a*(1.-smoothstep(300.,900.,d))+(texture2D(gx,vec2(p.y*.8+p.x*.6,p.y*.6-p.x*.8)/71.+.37).yxzw*vec4(1.,1.,.0,1.)-z*vec4(1.,1.,0.,1.))*b*(1.-.6*c)*(1.-smoothstep(1500.,4000.,d));if(c>0.)r+=(texture2D(gx,p/563.+.61)*vec4(1.,1.,0.,1.)-z)*c;return r;}
#endif
#ifdef CITY
uniform sampler2D cf,cn;
${SHADE}
#endif
#ifdef ICE
uniform sampler2D it;uniform vec3 rd;
float iceH(vec2 p){vec4 a=texture2D(it,p/12.);return .2*a.r-.014*a.g*smoothstep(.45,.6,NS(vec3(p.x,0.,p.y)*.09))+.022*texture2D(it,p.yx/3.1).r;}
float mtH(vec3 p){float a=ns(p*.0042),b=ns(p*.011+5.);return 95.*abs(a-.5)+42.*abs(b-.5)+15.*ns(p*.031)+6.*ns(p*.08);}      // khối gãy, gờ sắc
#endif
#ifdef FLO
float icH(vec3 p){return .5*abs(ns(p*vec3(.45,.16,.45))-.5)+.2*abs(ns(p*vec3(1.3,.5,1.3)+7.)-.5)+.06*ns(p*4.);}      // băng nứt dọc, cạnh sắc
#endif
#ifdef IO
uniform sampler2D it,lc;uniform float LV;varying float hy;vec3 ioG=vec3(0.);float ioK=0.;
float crk(vec2 p){vec2 w=vec2(NS(vec3(p.x*.05,0.,p.y*.05)),NS(vec3(p.y*.05+9.,0.,p.x*.05)))*9.;return texture2D(it,(p+w)/83.).g;}
float crL(vec2 p){vec2 w=vec2(NS(vec3(p.x*.007,0.,p.y*.007)),NS(vec3(p.y*.007+9.,0.,p.x*.007)))*70.;return texture2D(it,(p.yx+w)/610.).g;}
float cruH(vec2 p){return .5*NS(vec3(p.x*.35,0.,p.y*.35))+.16*NS(vec3(p.x*1.3,0.,p.y*1.3))+.18*crk(p);}
#endif
#ifdef ERG
uniform sampler2D rp;vec3 eR=vec3(0.);
vec3 erg(vec2 p,float d){const vec3 z=vec3(.50196,.50196,.5);vec2 q=vec2(p.x+.17*p.y,p.y-.17*p.x);float a=NS(vec3(p.x*.17,0.,p.y*.17)),b=NS(vec3(q.y*.041,0.,q.x*.041)),m=smoothstep(.34,.6,.45*a+.55*b);vec3 o=(texture2D(rp,q/250.+.6).rgb-z)*vec3(.34,.34,.75)*(1.-smoothstep(900.,2600.,d));
if(d<420.)o+=(texture2D(rp,vec2(q.x+.09*q.y,q.y-.09*q.x)/27.+.2).rgb-z)*vec3(.42,.42,.55)*(1.-smoothstep(120.,420.,d))*mix(1.,.3,m);
if(d<45.)o+=(mix(texture2D(rp,q/3.3).rgb,texture2D(rp,vec2(q.x-.12*q.y,q.y+.12*q.x)/4.4+.37).rgb,smoothstep(.42,.58,a))-z)*vec3(.72,.72,.5)*(1.-smoothstep(16.,45.,d))*mix(.25,1.,m);
#ifdef DUN
o.xy*=1.6;o+=(texture2D(rp,vec2(q.x-.05*q.y,q.y+.05*q.x)/2300.+.1).rgb-z)*vec3(.55,.55,1.1)*(1.-smoothstep(3000.,8000.,d));
#endif
return o;}      // gợn cát rộng 14–18 cm, 1,1 m, 10 m và (cồn Titan) 95 m, lấy từ ảnh tính sẵn. xy: độ dốc, z: đỉnh gợn sáng, rãnh gợn sẫm
#endif
#ifdef COB
uniform sampler2D ot;uniform vec3 oc;
float cobM(vec2 p){return .25+.75*smoothstep(.36,.6,NS(vec3(p.x,0.,p.y)*.16)*.6+NS(vec3(p.y,0.,p.x)*.041+9.)*.4);}
#endif
#ifdef HOL
#ifdef TRI
#define HMT smoothstep(.97,.84,dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.)))
#else
#define HMT smoothstep(20.,200.,wp.y)
#endif
#ifndef SOI
uniform sampler2D ct;
#endif
vec2 pit(vec2 p,float d){vec2 a=texture2D(ct,p/1500.).rg*smoothstep(150.,600.,d)+texture2D(ct,p.yx/310.+.3).gr*smoothstep(30.,120.,d),b=vec2(.50196)*(smoothstep(150.,600.,d)+smoothstep(30.,120.,d));return (a-b)*1.25;}
float mtH(vec3 p){float a=ns(p*.0062),b=ns(p*.016+5.);return 60.*abs(a-.5)+30.*abs(b-.5)+11.*ns(p*.043)+4.5*ns(p*.11);}      // sườn núi lởm chởm
#endif
#ifdef BED
uniform sampler2D bt;uniform vec3 bc;
float soil(vec2 p){return .6+1.5*(FB(vec3(p.x,0.,p.y)*.13)-.47)+.9*(FB(vec3(p.y,0.,p.x)*.021+40.)-.47);}
float bedH(vec2 p,float l){return max(texture2D(bt,p/20.).r,l)*.22+texture2D(bt,p.yx/9.+.37).b*.016*step(texture2D(bt,p/20.).r,l+.05);}
#endif
`;
let rel = null, soilD = null;                 // bóng địa hình và vân đất, xem relief.js
const relOn = () => !!(T && soilD && SITE[S.at].soil && !phoD(SITE[S.at]));
const softOn = () => !!T && (!!phoD(SITE[S.at]) || !!SITE[S.at].tilt);      // thiên thể nhỏ: mặt đất tự lo bóng núi, chỉ dùng chung cách phơi sáng/* Thiên thể nhỏ (tilt): mặt đất cong nhanh nên mỗi chỗ có Mặt Trời cao thấp khác nhau. Bản đồ này ghi góc núi che về phía bắc (tang), ở ba phương vị -10°, 0°, 10°; nắng ở Miranda những năm này chỉ tới từ hướng đó */
const HZE = 115200;
const HZF = `uniform sampler2D hzT;uniform vec3 sl;uniform float hzC;
float hzS(vec2 p,vec2 c,float n){vec2 q=p-c;float w=length(sl.xz),st=sl.y/w+2.*hzC*dot(q,sl.xz/w),f=clamp(atan(sl.x,-sl.z)/.17453,-1.,1.);vec3 h=texture2D(hzT,p/${HZE.toFixed(1)}+.5).rgb;return mix(n,smoothstep(-.02,.025,st-(f<0.?mix(h.g,h.r,-f):mix(h.g,h.b,f))),smoothstep(70.,350.,length(q)));}
`;
function horizonMap(H, cv) {
  const N = LITE ? 160 : 256, c = HZE / N, h = new Float32Array(N * N), o = new Uint16Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = H((i + .5 - N / 2) * c, (j + .5 - N / 2) * c);
  const at = (x, y) => { x = clamp(x, 0, N - 1.001); y = clamp(y, 0, N - 1.001); const u = x | 0, v = y | 0, p = x - u, q = y - v, k = v * N + u; return (h[k] * (1 - p) + h[k + 1] * p) * (1 - q) + (h[k + N] * (1 - p) + h[k + N + 1] * p) * q; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (let a = 0; a < 3; a++) { const w = (a - 1) * 10 * D, dx = Math.sin(w), dy = -Math.cos(w), h0 = h[j * N + i]; let m = -.6; for (let r = 1.5; r < N && j + dy * r > -1; r *= 1.13) { const l = r * c; m = Math.max(m, (at(i + dx * r, j + dy * r) - h0) / l - l * cv); } o[(j * N + i) * 4 + a] = THREE.DataUtils.toHalfFloat(m); }
  return Object.assign(new THREE.DataTexture(o, N, N, THREE.RGBAFormat, THREE.HalfFloatType), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });
}
function earthMat(c, cv = 0, low = 0, hole = 0) {          // cv: 1/(2 x bán kính hành tinh) để mặt đất cong; low: 1 thì hạ phần nằm dưới mảng chi tiết; hole: nửa cạnh phần bỏ hẳn, để lưới thô không bịt miệng khe, không lòi ra khỏi bờ hồ dung nham
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }), pic = cv && c.dem && DEM[c.dem].pic; if (cv) m.defines = { ...m.defines, GR: 1 }; if (pic) m.defines.PIC = pic.length; if (c.bed && cv) m.defines.BED = 1; if (c.ice && cv) m.defines.ICE = 1; if (c.city && cv && cityD) { m.defines.CITY = 1; m.defines.HL = cityD.HL.toFixed(1); } if ((c.peak || (c.ti && c.dem && DEM[c.dem].h)) && cv) m.defines.HOL = 1; if (c.cob && cv) m.defines.COB = 1; if (c.erg && cv) m.defines.ERG = 1; const ort = cv && c.dem && DEM[c.dem].h && DEM[c.dem].ort; if (ort?.length) { m.defines.ORT = 1; m.defines.ERG = 1; const d = DEM[c.dem]; m.defines.OSAT = (d.sat || 1).toFixed(2); m.defines.OLIT = (d.lit || 1).toFixed(2); if (d.sand) m.defines.SAND = 'vec3(' + d.sand + ')'; } const lc = cv && (c.lava || c.nit || c.ti) && c.dem && DEM[c.dem].col; if (lc) m.defines[c.lava ? 'IO' : 'TRI'] = c.ti ? 3 : c.nit || 1; if (lc && c.ve) m.defines.VER = 1; if (lc && c.vent) m.defines.VENT = 1; if (c.floe && cv) m.defines.FLO = 1; if (c.snow && c.dem && DEM[c.dem].h && cv) m.defines.SNO = 1; const soiled = c.soil && soilD; if (soiled) { m.defines = { ...m.defines, REL: 1 }; if (cv) m.defines.SOIL = 1; else if (!c.lite) m.defines.DUST = 1; if (WEAK) m.defines.WK = 1; } m.userData.earth = 1; if (c.lite) { m.defines = { ...m.defines, LIT: 1 }; if (c.fac) m.defines.FAC = 1; } else if (soiled) { if (c.lava && cv) m.defines.GTX = 1; } else if (cv && !c.city && !ort?.length) m.defines[c.bed ? 'GRT' : 'SOI'] = 1; else if (cv) m.defines.GTX = 1; if (c.erg && cv) m.defines.DUN = 1; if (c.rill && cv && !soiled) m.defines.RIL = 1; const ph = phoD(c); if ((c.tilt || ph) && (cv || c.lite)) m.defines = { ...m.defines, TILT: 1, ...(ph && { PHO: 1 }), ...((c.mono || c.bd) && { MONO: 1 }), ...(c.thap && { THAP: 1 }), ...(c.cg && { CGS: 1 }) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU, { cv: { value: cv }, low: { value: low }, hl: { value: hole }, spec: { value: c.dem ? 0 : 1 }, ck: { value: new THREE.Color(c.crack || '#000') }, ca: { value: c.crack && !(c.dem && DEM[c.dem].h) ? 1 : 0 }, op: { value: c.op || 0 }, gq: { value: c.grit || 1 } }); if (m.defines?.REL) Object.assign(s.uniforms, rel.u); if (m.defines?.DUST) Object.assign(s.uniforms, { s1: { value: soilD[1].t }, dc: { value: new THREE.Vector4(...(c.dirt ? new THREE.Color(c.dirt) : new THREE.Color(c.g[0]).lerp(new THREE.Color(c.g[1]), .5)).multiplyScalar(c.lum || 1).toArray(), c.dust ?? .5) } }); if (m.defines?.SOIL) Object.assign(s.uniforms, { s0: { value: soilD[0].t }, s1: { value: soilD[1].t }, h0: { value: soilD[0].rt.texture }, h1: { value: soilD[1].rt.texture }, sz: { value: new THREE.Vector4(...(c.sz || [3.2, 14, 120, 950])) }, sa: { value: new THREE.Vector4(...(c.sa || [.95, .8, .8, .9])) } }); if (m.defines?.CITY) Object.assign(s.uniforms, { cf: { value: cityD.cf }, cn: { value: cityD.cn }, ...cityD.SH }); if (m.defines?.COB) Object.assign(s.uniforms, { ot: { value: cobTex() }, oc: { value: new THREE.Color(c.cob) } }); if (m.defines?.IO) Object.assign(s.uniforms, { it: { value: iceTex() }, lc: { value: lc } }); if (m.defines?.TRI) Object.assign(s.uniforms, { lc: { value: lc }, ls: { value: DEM[c.dem].photo[0][1] } }); if (m.defines?.ORT) Object.assign(s.uniforms, { p0: DEM[c.dem].p0, pw: DEM[c.dem].pw, p1: { value: ort[1] }, p2: { value: ort[2] }, st: { value: DEM[c.dem].shore }, SL: { value: DEM[c.dem].sea } }); if (m.defines?.GRT || m.defines?.SOI || m.defines?.LIT || m.defines?.GTX) s.uniforms.gx = { value: gritTex() }; if (m.defines?.SOI) { s.uniforms.ct = { value: pitTex() }; s.uniforms.so = { value: new THREE.Vector4(...(c.so || [.2, .7, .7, .3])) }; } if (m.defines?.TRI === 3) s.uniforms.vt = { value: scarTex() }; if (m.defines?.ERG) s.uniforms.rp = { value: ripTex() }; if (m.defines?.HOL) s.uniforms.ct = { value: pitTex() }; if (m.defines?.ICE) Object.assign(s.uniforms, { it: { value: iceTex() }, rd: { value: new THREE.Color(c.ice) } }); if (m.defines?.BED) Object.assign(s.uniforms, { bt: { value: bedTex() }, bc: { value: new THREE.Color(c.bed) } }); if (pic) Object.assign(s.uniforms, { t0: { value: pic[0] }, t1: { value: pic[1] }, t2: { value: pic.at(-1) }, dk: { value: new THREE.Color(c.dark) }, gv: { value: new THREE.Color(c.gravel) }, pk: { value: new THREE.Vector3(DEM[c.dem].photo.at(-1)[1] / 2, DEM[c.dem].ref / 255, c.kp) } });
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifdef TILT\n{\n#ifdef USE_INSTANCING\nvec2 q=vec2(0.);\n#else\nvec2 q=(modelMatrix*vec4(position,1.)).xz-pc.xz;\n#endif\nobjectNormal=normalize(objectNormal+vec3(q.x,0.,q.y)*2.*cv*objectNormal.y);}\n#endif').replace('#include <common>', '#include <common>\n#if defined(IO)||defined(ORT)\nvarying float hy;\n#endif\nvarying vec3 wp;uniform vec3 pc;uniform vec2 hq;uniform float cv,low;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;\n#ifdef USE_INSTANCING\nwp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#endif\n#if defined(IO)||defined(ORT)\nhy=wp.y;\n#endif\nif(cv>0.){vec2 q=wp.xz-pc.xz;float dy=dot(q,q)*cv;if(low>0.){vec2 w=abs(wp.xz-hq);dy+=3.*(1.-smoothstep(145.,160.,max(w.x,w.y)));}transformed.y-=dy;wp.y-=dy;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + GNOISE + PHOTO + BED + '#ifdef REL\n' + RELIEF + '#ifndef GR\nuniform vec4 dc;uniform sampler2D s1;float gH=9.;\n#endif\n#endif\n#ifdef SOIL\n' + SOIL + '#endif\n#ifdef TILT\n' + (c.thap ? CALR : c.be ? HZB : c.cg ? HZG : ph ? HZR : HZF) + '#endif\n#ifdef TRI\nuniform sampler2D lc;uniform float ls;\n#endif\nvarying vec3 wp;uniform vec3 fc,ck,pc;uniform vec2 hq;' + HAZE + 'uniform float fk,ca,spec,op,gq,sv,hl;float oW=0.,sdK=1.;\n#ifdef ORT\nvarying float hy;uniform sampler2D p0,p1,p2,st;uniform vec2 pw;uniform float SL,tm;\nfloat wv(vec2 p,float d){float a=NS(vec3(p*.09+vec2(tm*.05,tm*.12),tm*.12))*1.1+NS(vec3(p.yx*.31+tm*.16,tm*.25+4.))*.45;if(d<900.)a+=NS(vec3(p*1.1-tm*.3,tm*.5+9.))*.16*(1.-smoothstep(300.,900.,d));return a;}\n#endif\n').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n\n#ifdef IO\nreflectedLight.directSpecular*=ioK*.22*smoothstep(.02,.3,dot(normal,geometryViewDir));\n#elif defined(FLO)\nreflectedLight.directSpecular*=.07*(1.-smoothstep(15.,90.,length(wp-pc)));\n#elif defined(SOI)\nreflectedLight.directSpecular*=spec*smoothstep(.02,.35,dot(normal,geometryViewDir));\n#else\nreflectedLight.directSpecular*=max(spec,oW);\n#endif\n#if NUM_DIR_LIGHTS>0\n#if defined(PHO)&&NUM_DIR_LIGHTS>1\nvec3 hpl=directionalLights[1].color*RECIPROCAL_PI*max(dot(normal,directionalLights[1].direction),0.)*diffuseColor.rgb;reflectedLight.directDiffuse-=hpl;\n#endif\nif(op>.5){vec3 l=directionalLights[0].direction,v=geometryViewDir;float a=max(dot(normal,l),0.),b=max(dot(normal,v),.1),g=acos(clamp(dot(l,v),-1.,1.));float k=mix(.62/(a+b),.713,max(op-1.,0.))*(.45+1.1*exp(-g*1.1));\n#ifdef REL\nk=mix(k,1.,.55);\n#endif\nreflectedLight.directDiffuse*=k\n#ifndef TILT\n*mix(sv,1.,smoothstep(70.,350.,length(wp-pc)))\n#endif\n;}      // bụi Mặt Trăng hắt sáng ngược về phía Mặt Trời\n#ifdef TILT\nreflectedLight.directDiffuse*=hzS(wp.xz,pc.xz,sv);\n#if defined(PHO)&&NUM_DIR_LIGHTS>1\nreflectedLight.directDiffuse+=hpl;\n#endif\n#endif\n#endif')
      .replace('#include <color_fragment>', c.lite ? '#include <color_fragment>\n{vec2 q=vec2(wp.x+.6*wp.z,1.3*wp.y-.5*wp.z+.3*wp.x);lG=texture2D(gx,q/1.4)+.7*texture2D(gx,q.yx/.43+.3).grba-vec4(.85333,.85333,0.,.85);}diffuseColor.rgb*=.92*(1.+.95*lG.a);' : `#include <color_fragment>
      #ifdef DUST
      gH=max(wp.y-relH(wp.xz),0.);{float up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.)),n=.6*texture2D(gt,(wp.xz+wp.y*.7)*.012).r+.4*texture2D(gt,(wp.zx-wp.y*.9)*.05).r;      // bụi phủ mặt trên và chân đá
      diffuseColor.rgb=mix(diffuseColor.rgb,dc.rgb*(.8+.4*n),min(smoothstep(.45,.95,up+(n-.5)*.5)*dc.a+(1.-smoothstep(.01,.2,gH+(n-.5)*.16))*min(dc.a*1.4,.7),.88));}
      #endif
      #if defined(SNO)||defined(IO)||defined(VENT)
      if(max(abs(wp.x-hq.x),abs(wp.z-hq.y))<hl)discard;
      #endif
      
#ifdef CITY
      if(max(abs(wp.x),abs(wp.z))<2040.&&textureLod(hm,wp.xz/4096.+.5,0.).b>.5)discard;
#endif
      float dd=length(wp-pc),n1=.47;
      #ifdef SOI
      sS=soilS(wp.xz,dd);
      #ifdef RIL
      rill(wp,dd,inverseTransformDirection(normalize(vNormal),viewMatrix));
      #endif
      #else
      float n2=.5,n3=.5,nr=1.-smoothstep(12.,90.,dd);
      #endif
      #if !defined(SOI)&&!defined(SOIL)&&!defined(DUST)
if(dd<600.)n1=mix(FB(wp*.9),.47,smoothstep(250.,600.,dd));if(dd<260.)n2=NS(wp*9.);if(dd<90.)n3=NS(wp*42.);

      #endif
      #ifdef PIC
      vec3 ph=photo(wp.xz);diffuseColor.rgb=mix(diffuseColor.rgb,mix(dk,diffuseColor.rgb,smoothstep(.1,.75,ph.x))*(1.-pk.z+pk.z*min(ph.x,pk.z>.7?3.3:1.7)),ph.y);n1=mix(n1,.47,ph.y*.55);float big=.3*(1.-ph.y);
      #if defined(HOL)&&defined(PIC)
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.42,1.56,1.74),smoothstep(1.15,2.1,ph.x));{float mt=smoothstep(60.,350.,wp.y);if(mt>0.)diffuseColor.rgb*=1.+mt*(.9*(.5*ns(wp*vec3(.012,.004,.012))+.3*ns(wp*.03)+.2*ns(wp*.09))-.42);}      // đất quanh hốc trũng sáng và hơi xanh
      #endif
      #else
      float big=.3;
      #endif
      #if defined(PIC)&&!defined(SOIL)&&!defined(SOI)
      if(dd<70.){float g=smoothstep(.74,.86,NS(wp*31.+7.))*(.6+.8*NS(wp*.7));diffuseColor.rgb=mix(diffuseColor.rgb,gv,g*.5*gq*smoothstep(.45,.8,ph.x)*(1.-smoothstep(15.,70.,dd)));}      // sỏi vụn dưới 2 cm
      #endif
      #ifdef FLO
      {vec2 p=wp.xz;float up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.)),cl=smoothstep(.93,.74,up),a=FB(vec3(p.x,0.,p.y)*.035+60.),b=FB(vec3(p.y,0.,p.x)*.007+20.),h=FB(vec3(p.x*.8+p.y*.6,0.,p.y*.8-p.x*.6)*.17+5.);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.19,.1),.6*smoothstep(.46,.62,b*.55+a*.45)*(.6+.8*h));      // muối và chất nâu đỏ đọng thành vệt
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.86,.88),.6*smoothstep(.4,.62,h*.45+a*.55)*(1.-.5*cl));
      float k=dd<500.?ns(wp*vec3(.22,.05,.22))*.6+ns(wp*vec3(.9,.2,.9))*.4:.5;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.4,.5,.58),vec3(.78,.84,.88),smoothstep(.3,.65,k)),cl*.75);}      // vách lộ băng sạch, hơi xanh
      #endif
      #ifdef SNO
      {vec2 p=wp.xz;float up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.)),cl=smoothstep(.95,.7,up),lo=smoothstep(-60.,-260.,wp.y),a=FB(vec3(p.x*.8+p.y*.6,0.,p.y*.8-p.x*.6)*.03),b=FB(vec3(p.y,0.,p.x)*.004+20.);
      vec3 s=mix(vec3(.8,.85,.875),vec3(.93,.945,.95),smoothstep(.35,.6,a*.5+b*.5));float k=dd<1500.&&max(cl,lo)>.02?ns(wp*vec3(.09,.03,.09))*.6+ns(wp*vec3(.35,.1,.35))*.4:.5;
      s=mix(s,mix(vec3(.42,.6,.65),vec3(.78,.87,.89),smoothstep(.3,.65,k)),max(cl*.7,lo*.55*smoothstep(.62,.35,a)));diffuseColor.rgb=s;}      // băng hạt to ở khe nứt hơi xanh, như ảnh màu tăng cường của Cassini
      #endif
      #if defined(TRI)&&TRI==3
      {vec2 p=wp.xz;float up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.)),cl=smoothstep(.97,.82,up);vec3 a=texture2D(lc,p/ls+.5).rgb*1.5;
      float g=vf(p.x*.0017+20.,p.y*.0017).x,f=vf(p.y*.019+7.,p.x*.019).x,h=vf(p.x*.14+40.,p.y*.14).x;a*=.8+.42*smoothstep(.36,.6,g*.55+f*.45);a*=.88+.26*h;
      a=mix(a,vec3(.72,.71,.7),cl*.62*smoothstep(.42,.58,vf(p.x*.006,p.y*.006+wp.y*.0015).x*.6+f*.4));
      #ifdef VER
      if(up<.88){float t=smoothstep(.86,.62,up),s=wp.z+.35*wp.x,k=vf(s*.0021+4.,wp.y*.0021).x*.6+vf(s*.013,wp.y*.013).x*.4;vec2 r=rnh(wp,dd);rG=r.y*smoothstep(.88,.6,up);a=mix(a,mix(vec3(.36,.36,.365),vec3(.84,.84,.83),smoothstep(-.3,.42,r.x*.62+(k-.47)*1.5)),t*.85);}      // mặt đứt gãy: rãnh trượt chạy dọc, sáng tối xen nhau
      #endif
      diffuseColor.rgb=a;}      // băng lẫn bụi xám hơi nâu, vách có mảng sáng như ảnh Voyager 2
      #elif defined(TRI)
      {vec2 p=wp.xz;float up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.)),cl=smoothstep(.96,.78,up),nr3=1.-smoothstep(900.,4000.,dd);vec3 a=texture2D(lc,p/ls+.5).rgb*1.5;a=mix(vec3(dot(a,vec3(.3,.6,.1))),a,.8);
      float g=FB(vec3(p.x,0.,p.y)*.0021+20.),f=FB(vec3(p.x*.011,0.,p.y*.03)+7.),h=FB(vec3(p.x,0.,p.y)*.13+40.),w=FB(vec3(p.x*.0011,0.,p.y*.011)+90.);
      a=mix(a,a*vec3(.86,.7,.63),.75*smoothstep(.44,.6,g*.6+f*.4));a=mix(a,vec3(.83,.81,.79),.6*smoothstep(.49,.6,f*.65+h*.35)*mix(.5,1.,nr3));
      
      #if TRI>1
      a*=1.-.3*smoothstep(.5,.64,FB(vec3(p.x,0.,p.y)*.0011+60.)*.6+f*.4);a=mix(a,mix(vec3(.42,.36,.34),vec3(.75,.7,.67),smoothstep(.35,.62,FB(wp*vec3(.02,.05,.02)))),cl*.65);
      #else
      a*=1.-.42*smoothstep(.52,.66,w)*(.6+.8*h);a=mix(a,a*vec3(.62,.6,.62),cl*.6);
      #endif
      #ifdef VENT
      {float dv=1.-vColor.r/.55;a=mix(a,vec3(.125,.1,.09)*(.75+.6*h),clamp(dv*(.6+1.3*h),0.,.94));}
      #endif
      diffuseColor.rgb=a;}      // băng nitơ sáng, mêtan ngả hồng, bụi tối bị gió kéo thành vệt đông–tây
      #endif
      #ifdef IO
      {vec2 p=wp.xz;float lv=hy-LV,up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.));ioK=1.-smoothstep(.02,.35+dd*.0004,lv);
      vec3 a=texture2D(lc,p/256000.+.5).rgb;a=mix(vec3(dot(a,vec3(.3,.6,.1))),a,.86)*vec3(1.95,1.78,1.75);a=mix(a,vec3(.74,.66,.36),.55*smoothstep(.4,.6,FB(vec3(p.x,0.,p.y)*.035+210.)));      // màu thật của vùng, tăng sáng
      float b=FB(vec3(p.x,0.,p.y)*.0045),e=mix(.47,FB(vec3(p.y,0.,p.x)*.03+30.),1.-smoothstep(2500.,9000.,dd)),h=mix(.47,FB(vec3(p.x,0.,p.y)*.16+70.),1.-smoothstep(500.,2000.,dd));
      a=mix(a,a*vec3(1.12,.72,.42),.85*smoothstep(.46,.6,b*.6+e*.4));a=mix(a,vec3(.8,.78,.64),.7*smoothstep(.49,.58,FB(vec3(p.y,0.,p.x)*.019+140.)*.7+h*.3));a*=mix(1.,.62,smoothstep(.52,.66,h*.5+e*.5));      // lưu huỳnh cam, sương SO2 trắng, tro sẫm
      float cl=mix(smoothstep(.95,.72,up),(1.-smoothstep(16.,30.,lv))*.8,smoothstep(900.,3000.,dd)),wy=hy+7.*FB(vec3(p.x,0.,p.y)*.03),st=NS(vec3(p.x*.03,0.,wy*.3))*.4+NS(vec3(p.y*.05+7.,0.,wy*.9))*.25+FB(vec3((p.x+p.y)*.22,0.,hy*.3+p.x*.1))*.4;a=mix(a,mix(vec3(.05,.035,.025),vec3(.34,.2,.075),smoothstep(.3,.75,st)),cl*.88);a*=mix(1.,.5,(1.-smoothstep(1.,14.,lv))*(1.-cl));
      float s=crk(p),L=crL(p),ac=smoothstep(.5,.72,NS(vec3(p.x*.0031,0.,p.y*.0031))*.65+NS(vec3(p.y*.011,0.,p.x*.011))*.35),pl=NS(floor(vec3(p.x,0.,p.y)*.02+NS(vec3(p.x,0.,p.y)*.06)*2.));
      vec3 cr=vec3(.03,.028,.027)*(.7+.7*NS(vec3(p.x,0.,p.y)*.03)+.5*h)*(1.-.5*max(s,L));cr=mix(cr,vec3(.16,.13,.06),.5*smoothstep(.5,.75,FB(vec3(p.x,0.,p.y)*.012+50.)));diffuseColor.rgb=mix(a,cr,ioK);
      float mn=FB(vec3(p.x,0.,p.y)*.3+11.),mg=smoothstep(-.16-.3*NS(vec3(p.x,0.,p.y)*.02),-.01,lv+.12*(mn-.5))*smoothstep(.36,.56,mn*.6+.4*NS(vec3(p.x,0.,p.y)*.8)),rk=smoothstep(.1,.42,texture2D(it,p/11.).r+.5*(NS(vec3(p.x,0.,p.y)*2.3)-.5)),nr2=1.-smoothstep(20.,90.,dd);mg*=mix(1.,.12+1.1*rk,nr2);L*=mix(1.,.45+.75*rk,nr2);float g=max(max(mg*mg,L*L*(.12+.88*ac)),s*s*ac*.55)*ioK;
      ioG=mix(vec3(.75,.05,.004),vec3(1.6,.5,.09),smoothstep(.35,.95,g))*g*1.5+(1.-ioK)*(diffuseColor.rgb+.015)*vec3(1.,.27,.055)*.34*exp(-max(lv,0.)/9.);}      // dung nham hắt sáng lên chân vách
      #endif
      #ifdef CITY
      {vec2 q=wp.xz;float m=max(abs(q.x),abs(q.y));vec3 a=texture2D(cf,q/4096.+.5).rgb;if(m<127.)a=mix(texture2D(cn,q/256.+.5).rgb,a,smoothstep(105.,126.,m));diffuseColor.rgb=mix(a,diffuseColor.rgb,smoothstep(1900.,2040.,m));
      if(dd<120.){float g=smoothstep(.004,.03,a.g-a.r)*(1.-smoothstep(45.,120.,dd));if(g>0.){vec4 e=texture2D(gx,q/1.3)-.5,f=texture2D(gx,q.yx/.37+.3)-.5;diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.52,.42)*max(.2,1.+1.5*e.a+1.7*f.a*(1.-smoothstep(8.,25.,dd))),g);sG=.5*g*(e.rg+f.gr);}}}      // gốc cỏ: tối, lổn nhổn, để khe giữa các bụi không lộ mảng phẳng
      #endif
      #ifdef ORT
      {vec2 q=wp.xz;float m=max(abs(q.x),abs(q.y));vec3 a=texture2D(p2,q/40960.+.5).rgb;a=mix(vec3(dot(a,vec3(.3,.6,.1))),a,.72);a=mix(a,diffuseColor.rgb,smoothstep(18000.,20300.,m));
      if(m<2550.)a=mix(texture2D(p1,q/5120.+.5).rgb*1.25,a,smoothstep(2200.,2540.,m));vec2 q0=q-pw;float m0=max(abs(q0.x),abs(q0.y));if(m0<319.)a=mix(texture2D(p0,q0/640.+.5).rgb*1.25,a,smoothstep(270.,318.,m0));
      a=mix(vec3(dot(a,vec3(.3,.6,.1))),a,OSAT)*OLIT;
      float s=m<1990.?texture2D(st,q/4000.+.5+.000625).r*255.-127.5:(hy<SL+.06?-127.:1.),l=dot(a,vec3(.3,.6,.1));oW=smoothstep(1.,-1.5,s);
      #ifdef SAND
      if(m<1990.){float g=NS(vec3(q*.06,2.)),w=smoothstep(88.+22.*g,58.+22.*g,s)*(1.-smoothstep(4.,9.,hy-SL));a=mix(a,SAND*(1.+.16*g+.1*NS(vec3(q*.7,5.)))*mix(.56,1.,smoothstep(1.5,8.+3.*g,s)),w);l=mix(l,.36,w);}      // ảnh vệ tinh 10 m lẫn màu nước ở mép biển: tô lại màu cát, sát nước thì ướt và sẫm
      #endif
      sdK=smoothstep(.3,.42,l/OLIT)*(1.-oW)*(1.-smoothstep(300.,900.,dd));if(pw.x>1.&&m0<319.)sdK*=1.-smoothstep(45.,70.,s)*(1.-smoothstep(290.,318.,m0));      // đất nện ở phế tích không có gợn cát
      a=mix(a,a*vec3(1.12,1.07,.98),sdK);
      if(oW>0.){float d=-s;vec3 c=mix(vec3(.1,.3,.31),vec3(.012,.075,.115),smoothstep(5.,125.,d));c=mix(a*.9,c,smoothstep(0.,22.,d));      // nước nông thấy cát, xa bờ xanh sẫm
      float f=NS(vec3(q*.35,tm*.3)),b=sin(d*.42+tm*.55+2.5*NS(vec3(q*.03,3.)));c=mix(c,vec3(.82,.86,.86),smoothstep(.75,.98,b)*smoothstep(26.,4.,d)*smoothstep(.3,.6,f)*.85);a=mix(a,c,oW);}
      diffuseColor.rgb=a;}
      #endif
      #ifdef ERG
      if(sdK>0.){eR=erg(wp.xz,dd)*sdK;
      #ifdef DUN
      diffuseColor.rgb*=1.+.6*eR.z;
      #else
      diffuseColor.rgb*=1.+.22*eR.z;const vec4 z=vec4(.50196,.50196,0.,.5);vec4 g=texture2D(gx,wp.xz/83.)-z;float t=.3*g.a+.22*(texture2D(gx,wp.zx/311.+.4).a-.5);if(dd<70.){float n=1.-smoothstep(25.,70.,dd),m=1.-smoothstep(4.,15.,dd);t+=n*.16*(texture2D(gx,wp.xz/1.9).a-.5)+m*.3*(texture2D(gx,wp.zx/.41+.3).a-.5);}diffuseColor.rgb*=1.+t*sdK;      // hạt cát và mảng cát đậm nhạt
      #endif
      }
      #endif
      #ifdef COB
      {vec4 q=texture2D(ot,wp.xz/6.);float m=smoothstep(13.,21.,dd)*cobM(wp.xz);diffuseColor.rgb=mix(diffuseColor.rgb,oc,q.b*m)*(1.-.75*q.g*m);}
      #endif
      #ifdef ICE
      {float up=dot(normalize(vNormal),mat3(viewMatrix)*vec3(0.,1.,0.));float mt=smoothstep(120.,500.,wp.y),fl=1.-mt;vec4 a=texture2D(it,wp.xz/12.);float k=1.-.7*smoothstep(150.,900.,dd);
      diffuseColor.rgb*=1.+fl*k*(.5*(a.r-.22)-.12*a.g*smoothstep(.45,.6,NS(wp*.09)));      // gờ phủ sương sáng, lòng chảo và khe nứt sẫm hơn
      float n=.47;if(mt>0.)n=.5*ns(wp*.0035+3.)+.3*ns(wp*.012)+.2*ns(wp*.04);diffuseColor.rgb=mix(diffuseColor.rgb,rd,mt*.65*smoothstep(.44,.7,n)*(1.-.6*smoothstep(.8,.97,up)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.57,.51),mt*.7*smoothstep(.72,.96,up)*smoothstep(.62,.38,n));}
      #endif
      #ifdef BED
      {float l=soil(wp.xz);
      #ifdef SOIL
      l+=.3*(texture2D(s0,wp.xz/2.9).z-.5)+.16*(texture2D(s0,wp.zx/.83).z-.5);      // mép phiến đá sứt mẻ, đất và đá vụn tràn lên mặt phiến
      #endif
      vec4 b=texture2D(bt,wp.xz/20.),q=texture2D(bt,wp.zx/9.+.37);float x=smoothstep(-.02,.07,b.r-l),far=smoothstep(300.,1500.,dd);      // chỗ đá nhô cao hơn đất thì lộ ra
      vec3 so=diffuseColor.rgb*(1.+.4*q.b)*(1.-.6*q.a);diffuseColor.rgb=mix(so,bc*(.82+.3*b.r),x*(1.-.35*far));diffuseColor.rgb*=1.-.8*b.g*smoothstep(-.12,.04,b.r-l);}
      #endif
      #ifdef SOIL
      #define FARK .75
      {vec3 w=normalize(vNormal)*mat3(viewMatrix);sg=-w.xz/max(w.y,.2);vec2 x=dFdx(wp.xz),y=dFdy(wp.xz);      // cộng vân từ to tới nhỏ: ở xa thấy hố lớn, lại gần thấy đá vụn
      float v=mix(.5,1.2,smoothstep(.36,.6,FB(wp*.045+9.))),u=1.;      // chỗ bụi mịn, chỗ nhiều đá
      #ifdef IO
      u=1.-ioK;v*=u;
      #endif
      #ifdef WK
      vec4 a0=vec4(500.,60.,9.,0.),a1=vec4(1400.,130.,24.,1.),b0=vec4(1e5,2200.,130.,24.),b1=vec4(2e5,4500.,320.,60.);
      #else
      vec4 a0=vec4(250.,18.,5.,0.),a1=vec4(1400.,110.,24.,1.),b0=vec4(1e5,4500.,320.,30.),b1=vec4(2e5,9000.,800.,90.);
      #endif
      vec4 k=smoothstep(a0,a1,vec4(dd))*(1.-smoothstep(b0,b1,vec4(dd)));k.w=1.-smoothstep(b0.w,b1.w,dd);k.x*=1.-FARK*smoothstep(2500.,24000.,dd);k.y*=1.-.6*smoothstep(700.,4500.,dd);      // mỗi cỡ vân hiện trong khoảng cách nào
      lay(s1,h1,wp.xz+71.,sz.w,sa.w*u,k.x,x,y);
      lay(s1,h1,wp.xz+19.,sz.z,sa.z*u,k.y,x,y);
      lay(s0,h0,wp.xz+7.,sz.y,sa.y*v,k.z,x,y);
      lay(s0,h0,wp.xz,sz.x,sa.x*v,k.w,x,y);
      diffuseColor.rgb*=sm*(.86+.3*FB(wp*.013));}
      #elif defined(SOI)
      #ifdef PIC
      diffuseColor.rgb=mix(diffuseColor.rgb,gv,.5*sS.w);
      #else
      diffuseColor.rgb*=1.-.3*sS.w;
      #endif
      diffuseColor.rgb*=.92*max(.25,1.+sS.z);
      #elif !defined(DUST)

      diffuseColor.rgb*=mix(.92,.72+.42*n1+.2*(n2-.5)*(1.-smoothstep(40.,260.,dd))+.28*(n3-.5)*nr+big*(FB(wp*.03)-.45),gq);
      #endif
      #ifdef GRT
      {float k=mix(.45,1.,min(gq,1.));vec4 g=grit(wp.xz,dd);diffuseColor.rgb*=1.+k*(.75*g.a-.3*g.b);}      // đậm nhạt và sỏi ở xa
      #endif
      if(ca>.5){float q=abs(FB(vec3(wp.xz*.006,3.))-.47),w=abs(FB(vec3(wp.zx*.0019,9.))-.46);float l=max(1.-smoothstep(.0,.009,q),1.-smoothstep(.0,.012,w));diffuseColor.rgb=mix(diffuseColor.rgb,ck,l*.55);}`)
      .replace('#include <normal_fragment_maps>', c.lite ? '#include <normal_fragment_maps>\n#ifdef FAC\nnormal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));\n#endif\nnormal=normalize(normal-mat3(viewMatrix)*vec3(lG.r,.5*(lG.r-lG.g),lG.g)*.9);' : `#include <normal_fragment_maps>
      #ifdef DUST
      {float k=1.-smoothstep(9.,26.,length(wp-pc));if(k>0.){vec3 w=normal*mat3(viewMatrix),a=abs(w),t=vec3(0.);vec2 q=a.y>max(a.x,a.z)?wp.xz:a.x>a.z?wp.zy:wp.xy,g=(texture2D(s1,q*1.1).xy+texture2D(s1,q.yx*.37+.3).yx-1.0039)*1.5*k;      // vết rỗ li ti trên mặt đá
      if(a.y>max(a.x,a.z))t.xz=g;else if(a.x>a.z)t.zy=g;else t.xy=g;normal=normalize(mat3(viewMatrix)*(w+t));}}
      #endif
      #ifdef SOIL
      normal=normalize(mat3(viewMatrix)*vec3(-sg.x,1.,-sg.y));
      #elif defined(SOI)
      #ifdef IO
      sS.xy*=1.-ioK;
      #endif
      #if NUM_DIR_LIGHTS>0
      sS.xy*=mix(.55,1.,smoothstep(.05,.34,dot(normalize(vNormal),directionalLights[0].direction)));
      #endif
      normal=normalize(normal-mat3(viewMatrix)*vec3(sS.x,0.,sS.y));
      #elif !defined(DUST)

      if(length(wp-pc)<70.){float e=.03;vec3 q=wp*7.;float a0=NS(q)+.45*NS(q*4.);vec3 g=vec3(NS(q+vec3(e*7.,0,0))+.45*NS((q+vec3(e*7.,0,0))*4.)-a0,0.,NS(q+vec3(0,0,e*7.))+.45*NS((q+vec3(0,0,e*7.))*4.)-a0);normal=normalize(normal-mat3(viewMatrix)*g*.5*gq*(1.-oW)*(1.-smoothstep(8.,70.,length(wp-pc))));}
      #endif
      #ifdef GRT
      {float dd=length(wp-pc),k=mix(.4,1.,min(gq,1.))*(1.-oW);
      #ifdef IO
      k*=1.-ioK;
      #endif
      vec4 g=grit(wp.xz,dd);normal=normalize(normal-mat3(viewMatrix)*vec3(g.x,0.,g.y)*k*.7);}
      #endif
      #ifdef ICE
      {float dd=length(wp-pc),k=1.-smoothstep(150.,700.,dd),mt=smoothstep(120.,500.,wp.y);if(k>0.){float e=.03+dd*.0008,a=iceH(wp.xz);vec3 g=vec3(iceH(wp.xz+vec2(e,0.))-a,0.,iceH(wp.xz+vec2(0.,e))-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*k*
#ifdef SOIL
.45
#else
.8
#endif
*(1.-.45*mt));}
      if(mt>0.){float e=max(3.,dd*.0012),a=mtH(wp);vec3 g=vec3(mtH(wp+vec3(e,0,0))-a,mtH(wp+vec3(0,e,0))-a,mtH(wp+vec3(0,0,e))-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*mt*.8);}}
      #endif
      #ifdef FLO
      {float dd=length(wp-pc),k=1.-smoothstep(250.,1100.,dd);if(k>0.){float e=.04+dd*.0015,a=icH(wp);vec3 g=vec3(icH(wp+vec3(e,0,0))-a,icH(wp+vec3(0,e,0))-a,icH(wp+vec3(0,0,e))-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*k*.8);}}
      #endif
      #ifdef SNO
      {float dd=length(wp-pc),up=dot(normal,mat3(viewMatrix)*vec3(0.,1.,0.)),k=smoothstep(.97,.75,up)*(1.-smoothstep(500.,2500.,dd));if(k>0.){float e=.3+dd*.002;vec3 q=wp*vec3(.12,.05,.12);float a=abs(ns(q)-.5)*5.+abs(ns(q*3.7+4.)-.5)*1.4;vec3 u=vec3(e*.12,0,0),v=vec3(0,e*.05,0),w=vec3(0,0,e*.12);
      vec3 g=vec3(abs(ns(q+u)-.5)*5.+abs(ns((q+u)*3.7+4.)-.5)*1.4-a,abs(ns(q+v)-.5)*5.+abs(ns((q+v)*3.7+4.)-.5)*1.4-a,abs(ns(q+w)-.5)*5.+abs(ns((q+w)*3.7+4.)-.5)*1.4-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*k*.8);}}
      #endif
      #ifdef IO
      {float dd=length(wp-pc),k=ioK*(1.-smoothstep(200.,900.,dd));if(k>0.){float e=.36+dd*.001,a=cruH(wp.xz);vec3 g=vec3(cruH(wp.xz+vec2(e,0.))-a,0.,cruH(wp.xz+vec2(0.,e))-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*k*.55);}}
      #endif
      #ifdef ERG
      normal=normalize(normal-mat3(viewMatrix)*vec3(eR.x,0.,eR.y));
      #endif
      #ifdef ORT
      if(oW>0.){float dd=length(wp-pc),e=.12+dd*.002,a=wv(wp.xz,dd);vec3 g=vec3(wv(wp.xz+vec2(e,0.),dd)-a,0.,wv(wp.xz+vec2(0.,e),dd)-a)/e;normal=normalize(mix(normal,normalize(mat3(viewMatrix)*(vec3(0.,1.,0.)-g*.55)),oW));}
      #endif
      #ifdef COB
      {float dd=length(wp-pc),k=smoothstep(13.,21.,dd)*(1.-smoothstep(250.,800.,dd));if(k>0.){float e=.02+dd*.0006,a=texture2D(ot,wp.xz/6.).r;vec3 g=vec3(texture2D(ot,(wp.xz+vec2(e,0.))/6.).r-a,0.,texture2D(ot,(wp.xz+vec2(0.,e))/6.).r-a)*.09/e;normal=normalize(normal-mat3(viewMatrix)*g*k*cobM(wp.xz));}}
      #endif
      #if defined(HOL)&&(!defined(SOIL)||defined(TRI))
      {float dd=length(wp-pc),mt=HMT;
      #ifndef SOIL
      vec2 pg=pit(wp.xz,dd)*(1.-.6*mt);
      #ifdef TRI
      pg*=1.-.75*smoothstep(1500.,9000.,dd);
      #endif
      normal=normalize(normal-mat3(viewMatrix)*vec3(pg.x,0.,pg.y));
      #endif
      #if defined(TRI)&&TRI==3
      if(mt>0.)normal=normalize(normal-mat3(viewMatrix)*(rel(wp,inverseTransformDirection(normalize(vNormal),viewMatrix))*mt*mix(.3,1.,smoothstep(40.,260.,dd))*
      #ifdef VER
      .5+vec3(.35,0.,1.)*rG*15.
      #else
      .6
      #endif
      ));
      #else
      if(mt>0.){float e=max(2.,dd*.001),a=mtH(wp);vec3 g=vec3(mtH(wp+vec3(e,0,0))-a,mtH(wp+vec3(0,e,0))-a,mtH(wp+vec3(0,0,e))-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*mt*.6);}
      #endif
      }
      #endif
      #ifdef BED
      {float l=soil(wp.xz),e=.025+length(wp-pc)*.0008,a=bedH(wp.xz,l),k=1.-smoothstep(120.,600.,length(wp-pc));if(k>0.){vec3 g=vec3(bedH(wp.xz+vec2(e,0.),l)-a,0.,bedH(wp.xz+vec2(0.,e),l)-a)/e;normal=normalize(normal-mat3(viewMatrix)*g*k*.8);}}
      #endif
      #if defined(SOI)&&NUM_DIR_LIGHTS>0
      {vec3 l=directionalLights[0].direction;float g=max(dot(normalize(vNormal),l),.55*max(dot(l,mat3(viewMatrix)*vec3(0.,1.,0.)),0.)),a=dot(normal,l);normal=normalize(normal+l*.5*(sqrt(a*a+.6*g*g)-a));}      // sườn khuất nắng của gờ nhỏ được đất quanh đó hắt sáng, không đen kịt
      #endif`)
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>' + MATTE).replace('#include <lights_fragment_begin>', DULL + `float relK=1.,relA=1.;
      #ifdef REL
      {vec4 R=relS(wp.xz);
      #ifdef GR
      vec2 q=wp.xz-rN.xy;relK=relSun(mix(R.r,R.a,smoothstep(rN.z*.8,rN.z*.96,max(abs(dot(q,vec2(-rD.y,rD.x))),abs(dot(q,rD))*rN.w))));relA=R.b;      // gần thì bóng đá lấy từ tấm bóng quanh người, xa thì lấy từ ảnh độ cao
      #ifdef SOIL
      relK*=sl;relA*=so*clamp(1.+(rL.z>1.5?-.55:.8)*dot(sg,rD)/sqrt(1.+dot(sg,sg)),.45,1.6);      // chỗ khuất vẫn thấy hình khối nhờ ánh sáng dội từ phía sườn có nắng
      #endif
      {vec2 d=wp.xz-pc.xz;relA*=1.-.6*exp(-dot(d,d)*4.5-max(pc.y-wp.y,0.)*3.);}      // đất tối đi quanh bàn chân
      #else
      #ifndef DUST
      gH=max(wp.y-relH(wp.xz),0.);
      #endif
      relK=relSun(R.r-gH*R.g);vec3 w=normal*mat3(viewMatrix);relA=mix(R.b*mix(.4,1.,smoothstep(-.1,.9,w.y)),1.,smoothstep(0.,.7,gH))*(1.-(rL.z>1.5?-.4:.55)*dot(w.xz,rD));
      #endif
      }
      #endif
      ` + LIGHTS)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n#ifdef IO\nroughnessFactor=mix(1.,.42,ioK);\n#endif\n#ifdef FLO\nroughnessFactor=.55;\n#endif\n#ifdef ORT\nroughnessFactor=mix(1.,.3,oW);\n#endif').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef IO\n\n#ifdef REL\nioG*=2.6;\n#endif\ntotalEmissiveRadiance+=ioG;\n#endif')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#ifdef CITY\nreflectedLight.directDiffuse*=citySun(wp);reflectedLight.indirectDiffuse*=cityAo(wp,vec3(0.));reflectedLight.indirectDiffuse+=diffuseColor.rgb*cityLamp(wp);\n#endif')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef ORT\nif(oW>0.){float c=clamp(dot(normal,normalize(vViewPosition)),0.,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fc*vec3(.82,.92,1.),oW*(.03+.72*pow(1.-c,4.)));}      // mặt biển soi màu trời\n#endif\ngl_FragColor.rgb=hazy(gl_FragColor.rgb,wp-pc,fc,fk);');
  }; m.customProgramCacheKey = () => (c.lite ? 'lite' : 'full');
  return m;
}
// Vật để lại ở chỗ đáp, x: đông, z: nam (m), đo từ ảnh vệ tinh
const solids = { gale: [{ x: 8.2, z: 3.6, s: 1.9, k: 'msl', turn: .9 }], apollo17: [{ x: -20, z: 20, s: 2.2, k: 'lm', turn: 0 }, { x: 114.5, z: 63.8, s: 1.3, k: 'car', turn: 1.6 }], huygens: [{ x: -1.6, z: -5.2, s: .72, k: 'huygens', turn: .6 }], venera13: [{ x: 7.2, z: -4.6, s: .95, k: 'venera', turn: .5 }], jezero: [{ x: 4.4, z: 10.7, s: 1.5, k: 'pers', turn: .35, nga: 1.1 }, { x: -6.6, z: -10.8, s: .5, k: 'heli', turn: 2.4, nga: .3 }] }; let relics = null, dress = null;      // dress: đang tải mẫu xe, tàu của NASA
let clouds = null; const drift0 = performance.now();
const disp = (u, hex) => u.value.set(hex).convertLinearToSRGB();
let T = null;                                 // mặt đất đang dùng: H(x, z) là độ cao, x: đông, z: nam, tính bằng mét từ chỗ hạ cánh
function build(id) {
  if (T) { for (const o of T.all) { land.remove(o); o.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); } rocks.traverse(o => o.dispose?.()); T.rock.more?.dispose(); }
  T = ground = rocks = null; const c = SITE[id]; if (mouth) { land.remove(mouth.g); mouth.dispose(); mouth = null; } if (coast) { land.remove(coast.g); coast.dispose(); coast = null; } if (city) { land.remove(city.g); city.dispose(); city = null; } if (relics) for (const k in relics) relics[k].visible = false;
  if (c.cloud) { clouds ||= cloudDeck(AIRF, farSky.sk); const u = clouds.u; disp(u.lo, c.cloud[0]); disp(u.hi, c.cloud[1]); disp(u.top, c.cloud[2]); u.band.value = c.band; return; }
  const dem = c.dem && DEM[c.dem].h && DEM[c.dem], H = heightFn(id), cv = cvOf(id);
  const lo = new THREE.Color(c.g[0]), hi = new THREE.Color(c.g[1]), pa = c.patch && c.patch.map(x => new THREE.Color(x)), C = new THREE.Color(), eg = c.erg && new THREE.Color(c.erg), base = c.erg ? Math.min(...Array.from({ length: 60 }, (_, i) => H(0, i * 60))) : 0;
  const tint = (x, z) => {
    if (H.vent) return C.setScalar(.55 * (1 - H.vent.dust(x, z)));      // chỉ mang độ phủ bụi, màu đất do shader lấy từ ảnh
    const t = c.thap ? .5 : clamp(.5 + 1.5 * fbm(x / 60, z / 60, 77, 3) + .25 * fbm(x / 1500, z / 1500, 78, 3) * 4, 0, 1); C.copy(lo).lerp(hi, t);
    if (dem?.mau) return dem.mau(x, z, C);
    if (dem) { const l = c.kp > .7 ? clamp(1 - c.kp + c.kp * dem.lum(x, z), .3, 3) : clamp(.35 + .65 * dem.lum(x, z), .45, 1.3), e = dem.pic ? DEM[c.dem].photo.at(-1)[1] / 2 : 1, w = dem.pic ? sm(.83 * e, .985 * e, Math.max(Math.abs(x), Math.abs(z))) : 1; C.multiplyScalar(1 + (l - 1) * w); }      // chỗ sáng tối theo ảnh tàu Viking, gần hơn thì shader dùng ảnh HiRISE
    if (c.erg) C.lerp(eg, 1 - sm(6, 26, H(x, z) - base));      // khe giữa các cồn lộ nền sáng hơn
    if (pa) { C.lerp(pa[0], .8 * sm(.1, .22, fbm(x / 300, z / 300, 81, 4))); C.lerp(pa[1], .85 * sm(.08, .2, fbm(x / 420, z / 420, 91, 4))); } return C;
  };
  if (airU.hzT.own) airU.hzT.value.dispose(); airU.hzT.own = !!c.tilt; airU.hzT.value = c.tilt ? horizonMap(H, cv) : dem?.hz || null; airU.hzC.value = cv;
  T = { id, H, tint, all: [], far: farGround(c, dem, H, tint, cv), near: dem?.hat ? [patch(192, .35, 0, c, cv), patch(112, 3, 32, c, cv)] : dem?.ma ? [patch(160, .35, 0, c, cv), patch(144, 1, 26, c, cv), patch(208, 2, 69, c, cv)] : [patch(112, .75, 0, c, cv), patch(112, 3, 39, c, cv)], rock: c.slabs || (c.cfa && dem) || (c.pow && (dem || c.wild)) ? rockReal(c, H, dem || {}) : rockField(c, H), job: null, cx: 0, cz: 0, px: NaN, pz: NaN };
  ground = T.far.mesh; rocks = T.rock.mesh; if (c.soil) rocks.traverse(o => o.renderOrder = -2); T.all.push(ground, rocks, ...T.near.map(p => p.mesh)); land.add(...T.all); if (dem?.gan) for (const o of [ground, ...T.near.map(p => p.mesh)]) o.visible = false;      // Bennu: mặt đất là lưới riêng
  { const r = c.bo || 70, q = sunL.shadow; if (q.camera.right !== r) { Object.assign(q.camera, { left: -r, right: r, top: r, bottom: -r }); q.camera.updateProjectionMatrix(); q.normalBias = r < 70 ? .006 : .06; } }      // bo: thu hẹp vùng bóng để bóng viên đá nhỏ vẫn nét
  if (c.bld && bscan) { const m = earthMat({ dem: c.dem, op: c.op, soil: c.soil, g: c.g, dust: c.dust, lum: c.lum, dirt: c.dirt }); m.map = bscan.map; m.normalMap = bscan.nor; m.normalScale.set(1.1, -1.1); m.color.setScalar(2); T.bld = boulderField(THREE, { geos: bscan.geos, mats: [m], H, hsh, b: c.bld, look: (c.look?.[0] || 0) * D, home: home(), cols: c.stone.map(x => new THREE.Color(x).multiplyScalar(c.lum || 1)), keep: solids[dem ? c.dem : c.left] }); T.bld.root.traverse(o => o.renderOrder = -2); rocks.add(T.bld.root); }
  if (solids[dem ? c.dem : c.left]) { if (!relics) { relics = { ...makeApollo17(THREE), ...makeVenera(THREE), ...makeHuygens(THREE), msl: new THREE.Group(), pers: new THREE.Group(), heli: new THREE.Group() }; } if (dem?.ma && !relics.pers.nasa) { relics.pers.nasa = true; dress = dressPers(THREE, relics.pers, relics.heli).then(ok => { if (!ok) solids.jezero.length = 0; }); } if (dem && c.dem === 'gale' && !relics.msl.nasa) { relics.msl.nasa = true; dress = dressRover(THREE, relics.msl).then(ok => { if (!ok) solids.gale.length = 0; }); } if (id === 'moon' && !relics.lm.nasa) { relics.lm.nasa = true; dress = dressLander(THREE, relics.lm); } for (const o of solids[dem ? c.dem : c.left]) if (/car|venera|huygens/.test(o.k) && !relics[o.k].nice) { relics[o.k].nice = true; dressRelic(THREE, relics[o.k], o.k); } for (const o of solids[dem ? c.dem : c.left]) { const g = relics[o.k]; land.add(g); g.visible = true; g.position.set(o.x, H(o.x, o.z), o.z); g.rotation.y = o.turn; o.y = g.position.y; if (o.nga) { const e = o.nga, n = new THREE.Vector3((H(o.x - e, o.z) - H(o.x + e, o.z)) / (2 * e), 1, (H(o.x, o.z - e) - H(o.x, o.z + e)) / (2 * e)).normalize(); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.turn)); g.position.y = o.y = [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((s, [u, v]) => s + H(o.x + u * e, o.z + v * e) / 4, 0); } } T.solid = solids[dem ? c.dem : c.left]; }
  if (c.dem && DEM[c.dem].obj) land.add((coast = makeCoast(DEM[c.dem].obj, H, airU, hsh, DEM[c.dem].veg, c.dem, DEM[c.dem].sea, DEM[c.dem].sd)).g);
  if (dem?.ma) { if (mouthKit) land.add((mouth = makeJez(THREE, mouthKit, H, dem, c, airU, NOISE, sunD, gritTex(), cv)).g); } else if (dem?.gan) land.add((mouth = makeBennu(THREE, gl, dem, H, c, airU, { grit: gritTex(), scar: scarTex() }, LITE)).g); else if (mouthKit && c.thap && dem?.tower) land.add((mouth = makeTowers(THREE, gl, cam, mouthKit, scan?.name && scan, dem, H, c, airU, NOISE, { grit: gritTex(), pit: pitTex() }, LITE, c.val && T.far.mesh)).g); else if (mouthKit && H.edge) land.add((mouth = makeScarp(THREE, mouthKit, H.edge, H, airU, NOISE, { ...c.vd, gt: gritTex(), ...((c.nut || c.ve) && { hz: c.tilt && HZF }) }, cv)).g); else if (mouthKit && H.blk) { mouth = makeBlocks(THREE, mouthKit, H, c, airU, NOISE, sunD, gritTex(), cv); if (dem?.vach) mouth = makeHapi(THREE, gl, mouth, mouthKit, dem, H, c, airU, { grit: gritTex(), scar: scarTex() }, LITE); land.add(mouth.g); } else if (dem?.vach) land.add((mouth = makeHapi(THREE, gl, null, null, dem, H, c, airU, { grit: gritTex(), scar: scarTex() }, LITE)).g);      // mất tệp mẫu đá thì vẫn còn vách
  else if (mouthKit && H.vent) land.add((mouth = makeVent(THREE, mouthKit, scan?.name && scan, H.vent, H, airU, NOISE, c.bang, cv)).g); else if (mouthKit && H.base) land.add((mouth = makeCleft(THREE, mouthKit, scan?.name && scan, c.jets, H, airU, NOISE, { ...c.bang, gt: gritTex() }, cv)).g); else if (mouthKit && H.sd) land.add((mouth = makeShore(THREE, mouthKit, H.sd, H, airU.LV.value, lakeCrack, airU, NOISE, cv, [0, 0])).g);
  if (c.city && cityD) { cityD.H = H; city = makeCity(cityD, airU); land.add(city.g); for (const l of [sunL, amb]) l.layers.enable(1); }
  me.y = H(me.x, me.z); me.vy = 0; me.up = me.down = false; me.seat = null; me.sd = 0; for (const _ of T.far.fill(me.x, me.z)); T.cx = me.x; T.cz = me.z; follow();
}
const soil = (c, cv, low, hole) => phoD(c) && c.ma ? jezMat(THREE, c, phoD(c), airU, low, { grit: gritTex() }) : phoD(c) ? phoMat(THREE, c, phoD(c), airU, low, { grit: gritTex(), pit: pitTex(), scar: (c.cha || c.gan) && scarTex() }) : earthMat(c, cv, low, hole);
// Mặt đất phía xa: các vòng tròn đồng tâm, càng xa càng thưa. fill là generator để dựng lại dần trong lúc đang đi
function farGround(c, dem, H, tint, cv) {
  const A = dem?.luoi?.[0] || (dem ? 840 : 420), Rn = dem?.luoi?.[1] || (dem ? 300 : 150), n = A * Rn + 1, idx = [], g = new THREE.BufferGeometry(), at = {};
  const ph = dem?.pho, ringR = j => { if (dem?.vong) { let a = 40, s = 0; for (const [n, b] of dem.vong) { if (j <= s + n) return a * (b / a) ** ((j - s) / n); s += n; a = b; } return a; } return dem?.r1 ? 40 * Math.pow(dem.r1 / 40, j / (Rn - 1)) : dem?.xa ? j < 100 ? 40 * Math.pow(2500 / 40, j / 100) : 2500 * Math.pow(dem.xa / 2500, (j - 100) / (Rn - 101)) : ph ? j < 120 ? 40 * Math.pow(2500 / 40, j / 120) : 2500 * Math.pow(13500 / 2500, (j - 120) / (Rn - 121)) : !dem ? 40 * Math.pow(60000 / 40, j / (Rn - 1)) : j < 75 ? 40 * Math.pow(2500 / 40, j / 75) : 2500 * Math.pow(88000 / 2500, (j - 75) / (Rn - 76)); };      // địa hình thật cần nhiều vòng ở xa để rõ núi
  for (const k of ['position', 'normal', 'color']) g.setAttribute(k, at[k] = new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  for (let i = 0; i < A; i++) idx.push(0, 1 + (i + 1) % A, 1 + i); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, soil(c, cv, 1, 140)); mesh.receiveShadow = true; mesh.frustumCulled = false;
  // Chia thành 12 múi, múi nào ngoài khung hình thì không vẽ
  for (let k = 0, w = A / 12; k < 12; k++) {
    const q = new THREE.BufferGeometry(), to = []; for (const a in at) q.setAttribute(a, at[a]);
    for (let j = 0; j < Rn - 1; j++) for (let i = k * w; i < (k + 1) * w; i++) { const a = 1 + j * A + i, b = 1 + j * A + (i + 1) % A; to.push(a, b, a + A, b, b + A, a + A); } q.setIndex(to);
    const m = (k + .5) * w / A * 2 * Math.PI, far = ringR(Rn - 1) / 2; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(far * Math.sin(m), ph ? -far * .4 : 0, -far * Math.cos(m)), far * (ph ? 1.8 : 1.15));
    const o = new THREE.Mesh(q, mesh.material); o.receiveShadow = true; mesh.add(o);
  }
  function* fill(cx, cz) {
    const p = new Float32Array(n * 3), nr = new Float32Array(n * 3), col = new Float32Array(n * 3), put = (i, x, z) => { p[i * 3] = x; p[i * 3 + 1] = H(cx + x, cz + z); p[i * 3 + 2] = z; const t = tint(cx + x, cz + z); col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b; };
    put(0, 0, 0); nr[1] = 1;
    for (let j = 0; j < Rn; j++) { const R = ringR(j); for (let i = 0; i < A; i++) { const a = i / A * 2 * Math.PI; put(1 + j * A + i, R * Math.sin(a), -R * Math.cos(a)); if (i % 60 === 59) yield; } }
    for (let j = 0; j < Rn; j++) { for (let i = 0; i < A; i++) {
      const e = (1 + j * A + (i + 1) % A) * 3, w = (1 + j * A + (i + A - 1) % A) * 3, o = (1 + Math.min(Rn - 1, j + 1) * A + i) * 3, b = (j ? 1 + (j - 1) * A + i : 0) * 3;
      const ux = p[e] - p[w], uy = p[e + 1] - p[w + 1], uz = p[e + 2] - p[w + 2], vx = p[o] - p[b], vy = p[o + 1] - p[b + 1], vz = p[o + 2] - p[b + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1, k = (1 + j * A + i) * 3; nr[k] = x / l; nr[k + 1] = y / l; nr[k + 2] = z / l;
    } if (j % 4 === 3) yield; }
    at.position.array.set(p); at.normal.array.set(nr); at.color.array.set(col); for (const k in at) at[k].needsUpdate = true; mesh.position.set(cx, 0, cz);
  }
  return { mesh, fill };
}
// Mảng đất chi tiết quanh chân: lưới n x n ô, dời theo người. Phần đã tính được giữ lại, chỉ tính thêm dải mới. hole: nửa cạnh phần nằm dưới mảng mịn hơn
function patch(n, step, hole, c, cv) {
  const w = n + 1, g = new THREE.BufferGeometry(), mk = () => new THREE.BufferAttribute(new Float32Array(w * w * 3), 3), pos = mk(), nor = mk(), col = mk(), idx = [];
  g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('color', col);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } g.setIndex(idx);
  const mesh = new THREE.Mesh(g, soil(c, cv, 0, hole && hole - 1)); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.renderOrder = -1; let h = null, k = null, ox = 0, oz = 0;
  const move = (cx, cz, H, tint) => {
    const nh = new Float32Array(w * w), nk = new Float32Array(w * w * 3), x0 = Math.round(cx / step) - n / 2, z0 = Math.round(cz / step) - n / 2, dx = x0 - ox, dz = z0 - oz;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = j * w + i, u = i + dx, v = j + dz;
      if (h && u >= 0 && v >= 0 && u < w && v < w) { const b = v * w + u; nh[a] = h[b]; nk[a * 3] = k[b * 3]; nk[a * 3 + 1] = k[b * 3 + 1]; nk[a * 3 + 2] = k[b * 3 + 2]; }
      else { const x = (x0 + i) * step, z = (z0 + j) * step, t = tint(x, z); nh[a] = H(x, z); nk[a * 3] = t.r; nk[a * 3 + 1] = t.g; nk[a * 3 + 2] = t.b; }
    }
    h = nh; k = nk; ox = x0; oz = z0; col.array.set(k);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = j * w + i, x = (i - n / 2) * step, z = (j - n / 2) * step, l = Math.max(0, i - 1), r = Math.min(n, i + 1), t = Math.max(0, j - 1), b = Math.min(n, j + 1), nx = -(h[j * w + r] - h[j * w + l]) / ((r - l) * step), nz = -(h[b * w + i] - h[t * w + i]) / ((b - t) * step), q = Math.hypot(nx, 1, nz);
      const edge = i === 0 || j === 0 || i === n || j === n, m = Math.max(Math.abs(x), Math.abs(z)); pos.setXYZ(a, x, h[a] - (edge ? step * 1.5 : 0) - (m < hole ? 1.2 : 0), z); nor.setXYZ(a, nx / q, 1 / q, nz / q);      // mép rủ xuống để không hở
    }
    mesh.position.set((x0 + n / 2) * step, 0, (z0 + n / 2) * step); pos.needsUpdate = nor.needsUpdate = col.needsUpdate = true;
  };
  return { mesh, move };
}
// Đá: chia mặt đất thành ô, mỗi ô có thể có một viên, luôn ở đúng chỗ cũ khi quay lại
const RMAX = LITE ? 1300 : 3200;
function rockField(c, H) {
  const rg = new THREE.IcosahedronGeometry(1, 2), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), k = .72 + .55 * vn(x * 2 + 9, y * 2 + z * 1.7 + 9, 4) - .22 * Math.max(0, vn(x * 5 + 3, z * 5 + y * 4, 6) - .5); rp.setXYZ(i, x * k, y * k, z * k); } rg.computeVertexNormals();
  rg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(rp.count * 3).fill(1), 3));
  const kinds = [[4, 46, s => .05 + .1 * s + .16 * s ** 4], [13, LITE ? 150 : 460, s => .16 + .95 * s ** 3]], mesh = new THREE.InstancedMesh(rg, earthMat({ dem: c.dem, op: c.op, soil: c.soil, g: c.g, dust: c.dust, lum: c.lum }), RMAX), [sl, sh] = (c.stone || c.g).map(x => new THREE.Color(x)), C = new THREE.Color(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  mesh.setColorAt(0, C); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; let memo = new Map(); const field = { mesh, big: [], move };
  function move(px, pz) {
    const next = new Map(); let n = 0; field.big = [];
    kinds.forEach(([cell, R, size], t) => {
      const m = Math.ceil(R / cell), a = Math.floor(px / cell), b = Math.floor(pz / cell);
      for (let i = a - m; i <= a + m; i++) for (let j = b - m; j <= b + m; j++) {
        const key = t + ',' + i + ',' + j; let o = memo.get(key);
        if (o === undefined) {
          const h = k => hsh(i, j, 300 + t * 20 + k); o = null;
          if (h(0) < c.rock / 900 * .85) { const x = (i + h(1)) * cell, z = (j + h(2)) * cell, s = size(h(3)) * (c.big || 1); if (Math.hypot(x, z) > 3.5 + s) o = { x, z, s, y: H(x, z) + s * (c.slab ? .02 : .15), a: h(4) * .6, b: h(5) * 6.28, c: C.copy(sl).lerp(sh, h(6)).multiplyScalar(.75 + .3 * h(7)).clone() }; }
        }
        next.set(key, o); if (!o || n >= RMAX) continue; const d = Math.hypot(o.x - px, o.z - pz); if (d > R) continue; const s = o.s * (1 - sm(R * .8, R, d)); if (s < .01) continue;
        e.set(o.a, o.b, 0); mesh.setMatrixAt(n, M.compose(P.set(o.x, o.y, o.z), q.setFromEuler(e), Sc.set(s * 1.25, s * (c.slab ? .22 : .8), s))); mesh.setColorAt(n++, o.c); if (o.s > .24 && !c.slab && d < 20) field.big.push(o);
      }
    });
    memo = next; mesh.count = n; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  }
  return field;
}
// Đá Sao Hỏa: số viên theo cỡ lấy từ công thức của Golombek (NASA/JPL): diện tích đất bị đá đường kính từ D trở lên che là F = k·e^(-qD), q = 1,79 + 0,152/k.
// k = 5% là mức ước tính cho hố Gale khi chọn chỗ đáp Curiosity. Công thức kiểm chứng với đá trên 10 cm, cỡ nhỏ hơn là ngoại suy. Vị trí từng viên là ngẫu nhiên
function plateGeo(det) {                      // phiến đá rời: dẹt, méo, mép mòn
  const n = det > 1 ? 13 : 8, p = [0, .92, 0], idx = [], ring = [[.55, 1.02], [.86, .9], [1, .35], [.94, -1.4]];
  for (const [k, y] of ring) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, R = .84 + .3 * (vn(2 + Math.cos(a) * 1.3, 2 + Math.sin(a) * 1.3, 71) - .5) + .34 * (vn(9 + Math.cos(a) * 3.2, 9 + Math.sin(a) * 3.2, 72) - .5); p.push(k * R * Math.cos(a), y + (y > .5 ? .5 * (vn(5 + k * Math.cos(a) * 2, 5 + k * Math.sin(a) * 2, 73) - .5) : 0), k * R * Math.sin(a)); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(0, 1 + j, 1 + i); for (let q = 0; q < 3; q++) { const a = 1 + q * n + i, b = 1 + q * n + j; idx.push(a, b, a + n, b, b + n, a + n); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(idx); return g.toNonIndexed();
}
let scan = null, bscan = null;                // mẫu đá quét, null thì dùng khối đa diện; bscan: tảng đá lớn
function rockReal(c, H, dem) {
  const UP = new THREE.Vector3(0, 1, 0), Qy = new THREE.Quaternion(), Sp = new THREE.Color();
  const nhe = c.cg || dem.ma || dem.hat, k = c.cfa, q = 1.79 + .152 / k, F = c.be ? .1 : dem.ma || dem.hat ? .35 : .75, sac = c.da?.sac?.map(x => new THREE.Color(x)), col = c.stone.map(x => new THREE.Color(x)), C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), e = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  // [đường kính nhỏ nhất, lớn nhất (m), bán kính vùng vẽ, độ mịn, có đổ bóng, bước dời, bán kính vùng vẽ mịn]. Xa hơn thì dùng khối ít mặt hơn cho nhẹ
  const kit = c.da && scan?.name;      // bộ đá riêng của nơi này
  const kinds = (c.be ? [[.1, .24, 20, 2, 1, 3, 7], [.045, .1, 9, 1, 1, 2, 3.5], [.02, .045, 6, 1, 0, 1.5, 1.8]] : c.cob ? [[.09, .2, 24, 3, 1, 3, 6], [.045, .09, 16, 2, 0, 2, 5], [.02, .045, 8, 1, 0, 1.5, 0]] : dem.hat ? [[.4, 2.5, 130, 2, 1, 12, 40], [.15, .4, 56, 1, 1, 6, 22], [.05, .15, LITE ? 14 : 20, 1, 0, 3, 9], [.03, .05, LITE ? 5 : 11, 0, 0, 2, 0]] : [[.4, 2.5, 130, 2, 1, 12, 40], [.15, .4, 60, 1, 1, 6, 22], [.05, .15, 24, 1, 0, 3, 9], [.02, .05, 11, 0, 0, 1.5, 0]]).map((v, t) => c.slabs && [kit ? [.3, 2.8, 60, 2, 1, 4, 18] : [.25, 1.5, 48, 2, 1, 4, 16], [.15, .4, 36, 1, 1, 4, 13], [.05, .15, 17, 1, 0, 2.5, 6]][t] || v).map(([a, b, R, det, sh, step, near], t) => {
    const n = 200, N = [0]; for (let i = 0; i < n; i++) { const d = a * (b / a) ** ((i + .5) / n), w = a * (b / a) ** ((i + 1) / n) - a * (b / a) ** (i / n); N.push(N[i] + (!t && c.slabs ? 2 * c.slabs / d ** 3 : c.pow ? c.pow[0] * c.pow[1] * d ** (-c.pow[1] - 1) : k * q * Math.exp(-q * d) * 4 / (Math.PI * d * d)) * w); }      // số viên mỗi m²
    const den = N[n], size = u => { const v = u * den; let i = 1; while (i < n && N[i] < v) i++; return a * (b / a) ** ((i - 1 + (v - N[i - 1]) / (N[i] - N[i - 1])) / n); };
    // khối đa diện bị cắt bởi các mặt phẳng, cho đá có cạnh sắc
    const V3 = new THREE.Vector3(), cut = Array.from({ length: 10 }, (_, i) => { const y = 1 - (i + .5) / 5, w = i * 2.4 + hsh(i, t, 61), h = Math.sqrt(1 - y * y); return [new THREE.Vector3(h * Math.cos(w), y, h * Math.sin(w)), .6 + .28 * hsh(i, t, 62)]; });
    const flatRock = !t && c.slabs && !kit;
    const make = (det, R, sh) => { const g = flatRock ? plateGeo(det) : new THREE.IcosahedronGeometry(1, det), p = g.attributes.position;
    if (c.cob) {      // đá cuội băng: tròn nhẵn, hơi méo
      for (let i = 0; i < p.count; i++) { V3.fromBufferAttribute(p, i); V3.multiplyScalar(.9 + .3 * vn(V3.x * 1.3 + 9 + V3.y, V3.z * 1.3 + 9 - V3.y, 77 + t) - .12 * Math.max(0, vn(V3.x * 3 + 5, V3.z * 3 + V3.y * 3 + 9, 78) - .55)); p.setXYZ(i, V3.x, V3.y, V3.z); }
      const q = g.attributes.normal, K = new Map(), key = i => p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { const k = key(i), v = K.get(k) || new THREE.Vector3(); v.x += q.getX(i); v.y += q.getY(i); v.z += q.getZ(i); K.set(k, v); } for (let i = 0; i < p.count; i++) { V3.copy(K.get(key(i))).normalize(); q.setXYZ(i, V3.x, V3.y, V3.z); }
    } else if (!flatRock) for (let i = 0; i < p.count; i++) { V3.fromBufferAttribute(p, i); for (const [m, d] of cut) { const o = V3.dot(m) - d; if (o > 0) V3.addScaledVector(m, -o); } p.setXYZ(i, V3.x, V3.y, V3.z); } if (!c.cob) g.computeVertexNormals(); if (c.slabs && !flatRock) { const q = g.attributes.normal; for (let i = 0; i < p.count; i++) { V3.fromBufferAttribute(p, i).normalize().multiplyScalar(1.1); q.setXYZ(i, ...V3.add(new THREE.Vector3().fromBufferAttribute(q, i)).normalize().toArray()); } } g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
    const max = Math.ceil(Math.PI * R * R * den * 1.5) + 50, mesh = new THREE.InstancedMesh(g, null, max); mesh.setColorAt(0, C); mesh.castShadow = !!sh; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; mesh.max = max; return mesh; };
    const real = scan && (kit || !c.cob && !flatRock) && t < (c.be ? 2 : 3), ice = (c.bang || c.da) && scan?.name, lots = (l, R, sh) => (ice ? (kit ? c.da.mix[t] : c.bang.mix).map(i => scan.geos[i]) : scan.geos).map(v => { const max = Math.ceil(Math.PI * R * R * den * 1.5 / 8 * 1.6) + 40, mesh = new THREE.InstancedMesh(v[l], null, max); mesh.setColorAt(0, C); mesh.castShadow = !!sh; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; mesh.max = max; return mesh; });
    if (real) near = (kit && c.da.near || [26, 13, 5])[t];
    const xa = real && kit && (dem.ma || dem.hat) ? (dem.hat ? [75, 24, 5.5] : [0, 30, 11])[t] : 0, nho = () => { const g = gop(boxed(scan.geos[c.da.mix[t][0]][2])), pv = g.attributes.position; if (dem.hat) for (let i = 0; i < pv.count; i++) { const k = .72 + .5 * hsh(i, t, 63), u = .86 + .28 * hsh(i, t, 64); pv.setXYZ(i, pv.getX(i) * k * u, pv.getY(i) * k, pv.getZ(i) * k / u); }      // mỗi góc lồi lõm khác nhau: viên đá góc cạnh chứ không tròn như sỏi suối
      const max = Math.ceil(Math.PI * R * R * den * 1.5) + 40, mesh = new THREE.InstancedMesh(g, null, max); mesh.setColorAt(0, C); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; mesh.max = max; return mesh; };
    return { real, xa, lod: real ? [lots(dem.hat && t > 1 ? 2 : t || c.be ? 1 : 0, near, sh), lots(2, xa || R, 0), ...(xa ? [[nho()]] : [])] : near ? [[make(det, near, sh)], [make(det - 1, R, 0)]] : [[make(det, R, sh)]], near, R, ab: [a, b], cell: Math.sqrt(.55 / den), size, step, t, memo: new Map(), x: NaN, z: NaN, big: [] };
  });
  const kin = { dem: c.dem, op: c.op, soil: c.soil, g: c.g, dust: c.dust, lum: c.lum, dirt: c.dirt }, mat = earthMat(kin), lite = earthMat({ ...kin, lite: 1 }), root = kinds[0].lod[0][0], ice = (c.bang || c.da) && scan?.name, skin = scan && (kit ? stoneMat(THREE, scan, airU, NOISE, phoD(c) ? { ...c.da, hz: c.thap ? CALR : c.be ? HZB : c.cg ? HZG : HZR, gt: gritTex(), lo: 1 } : c.da, cvOf(S.at), c.op || 0) : ice ? iceMat(THREE, scan, airU, NOISE, c.bang, 1 / (2000 * BODY[S.at].R), c.op) : earthMat(kin)); if (skin && (c.mono || c.bd)) skin.defines = { ...skin.defines, MONO: 1 }; if (skin && !ice) { skin.map = scan.map; skin.normalMap = scan.nor; skin.color.setScalar(2); skin.normalScale.setScalar(1.2); }
  for (const o of kinds) for (const m of o.lod.flat()) { const a = o.lod[0].includes(m); m.material = o.lod[2]?.includes(m) ? Object.assign(earthMat({ ...kin, pho: c.pho, lite: 1, fac: dem.hat }), { vertexColors: false }) : o.real && (a || ice || (c.soil && !LITE)) ? skin : a && o.near > (c.slabs ? 15 : 10) ? mat : lite;      // đá nhỏ và ở xa không cần vân bề mặt
    if (m !== root) root.add(m); }
  const doBong = () => { for (const o of kinds) o.lod[0].forEach((m, j) => { if (!m.castShadow || !o.real) return; m.castShadow = false; const e = shadeOnly(THREE, scan.geos[c.da.mix[o.t][j]][2], 0); e.instanceMatrix = m.instanceMatrix; e.onBeforeShadow = () => { e.count = m.count; }; root.add(e); }); };
  const flat = (x, z) => { const a = Math.floor(x / F), b = Math.floor(z / F), p = x / F - a, q = z / F - b, A = H((a + 1) * F, b * F), B = H(a * F, (b + 1) * F); if (p + q < 1) { const h = H(a * F, b * F); return h + (A - h) * p + (B - h) * q; } const h = H((a + 1) * F, (b + 1) * F); return h + (B - h) * (1 - p) + (A - h) * (1 - q); };      // cao độ của lưới đang vẽ, để sỏi không chìm hay lơ lửng
  const field = { mesh: root, big: [], live: true, move, kinds, flat };
  /* ----- đá xa và bóng đá ----- */
  const cv = cvOf(S.at), thick = c.air?.[0] || 0, dark = thick > .9 ? null : thick > .5 ? .62 : .34, tint = !ice ? [1, 1, 1] : kit ? new THREE.Color(c.da.a).lerp(Sp.set(c.da.b), .45).toArray() : new THREE.Color(c.bang.frost).lerp(Sp.set(c.bang.deep), .3).toArray(), bands = [];
  for (const o of kinds) {
    o.cut = new THREE.Vector4(0, 0, o.R); o.cov = 1e9; const [a, b] = o.ab, n = Math.max(1, Math.round(Math.log(b / a) / Math.log(1.75))), at = D => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (o.size(m) < D) lo = m; else hi = m; } return lo; };
    for (const m of o.lod.flat()) { m.renderOrder = 1; if (dark && !LITE && (o.t < 3 || dem.hat) && !m.castShadow) { const e = m.sh = new THREE.InstancedMesh(dem.hat && (o.t > 2 || o.lod[2]?.includes(m)) ? gop(boxed(m.geometry, 1)) : nhe && !o.lod[2]?.includes(m) ? gop(boxed(m.geometry)) : m.geometry, shadowMat(THREE, airU, 0, dark, sunD, null, c.pho), 0); e.instanceMatrix = m.instanceMatrix; e.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.max * 3), 3); e.frustumCulled = false; e.renderOrder = .5; e.count = 0; root.add(e); } }
    if (o.t < 3) for (let i = n - 1; i >= 0; i--) {      // chia theo cỡ, mỗi cỡ một tầm nhìn
      const D = a * (b / a) ** (i / n), E = a * (b / a) ** ((i + 1) / n), u = [i ? at(D) : 0, i < n - 1 ? at(E) : 2], reach = Math.min(D * (LITE ? 450 : 950), Math.sqrt((LITE ? 1500 : c.cg ? 2500 : dem.ma ? 4200 : dem.hat ? 2200 : 14000) / (Math.PI * .55 / o.cell ** 2 * (Math.min(1, u[1]) - u[0]))));
      if (reach < o.R * 1.25) break; o.cov = i ? D : 0; const last = o.lod.at(-1), low = boxed(last[0].geometry), lowS = gop(dem.hat ? boxed(low, 1) : low), r3 = o.R * (o.R < 100 ? 2 : 3), mid = E / o.R > (o.R < 100 ? .02 : .015) && reach > r3 ? r3 : 0;
      const put = (r0, r1, W, geos, hard) => { const cut = { value: new THREE.Vector4(0, 0, r0, hard ? -r1 : r1) }; bands.push({ o, u, D, r0, reach: r1, bx: dem.ma ? E * 190 : dem.hat ? E * 280 : 1e9, cut, W, geos: nhe && !hard && E / r0 < .009 ? [lowS] : geos, low: lowS, tint, mat: farMat(THREE, Object.assign(earthMat({ dem: c.dem, op: c.op, tilt: c.tilt, pho: c.pho, mono: c.mono, bd: c.bd, thap: c.thap, cg: c.cg, be: c.be, lite: 1, fac: dem.hat }), { vertexColors: !ice }), cv, cut), sh: dark && !LITE ? shadowMat(THREE, airU, cv, dark, sunD, cut, c.pho) : null }); };
      if (mid) put(o.R, mid, mid, last.map(m => m.geometry), 1); put(mid || o.R, reach, reach / 1.7, [low]);      // tảng to vừa ra khỏi vùng gần vẫn giữ đúng hình mẫu, xa nữa mới dùng khối nhẹ
    }
  }
  function gop(g) {      // gộp đỉnh trùng: 60 đỉnh còn 12, hình không đổi. Dùng cho bóng đá và viên chỉ còn vài điểm ảnh
    const p = g.attributes.position, K = new Map(), v = [], ix = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => x.toFixed(4)).join(); if (!K.has(k)) { K.set(k, v.length / 3); v.push(p.getX(i), p.getY(i), p.getZ(i)); } ix.push(K.get(k)); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(v.length).fill(1), 3)); q.setIndex(ix); q.computeVertexNormals(); return q;
  }
  function boxed(g, it) {      // viên đá 20 mặt (it: 8 mặt), vừa khít khung của mẫu thật, dùng khi viên đá chỉ còn vài điểm ảnh
    g.computeBoundingBox(); const q = it ? new THREE.OctahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0), p = q.attributes.position, b = g.boundingBox, m = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).multiplyScalar(it ? .6 : .5); for (let i = 0; i < p.count; i++) p.setXYZ(i, m.x + p.getX(i) * r.x, m.y + p.getY(i) * r.y, m.z + p.getZ(i) * r.z);
    q.computeVertexNormals(); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); return q;
  }
  if (dem.hat && kit) doBong();
  const more = field.more = makeFar(THREE, root, bands, spawn, cv);
  // Viên đá ở ô i, j; u: chỉ lấy viên có cỡ trong khoảng này. g: [độ dốc mặt đất, tâm đá cao hơn đất] để đổ bóng
  function spawn(o, i, j, u) {
    const { cell, t } = o; let v;
    const h = w => hsh(i, j, 300 + t * 20 + w); v = null; if (u) { const q = h(3); if (q < u[0] || q >= u[1]) return v; } if (h(0) >= .99) return v; const x = (i + h(1)) * cell, z = (j + h(2)) * cell;
    const w = clamp(1 + (c.cob ? 4.5 * fbm(x / 3.2, z / 3.2, 501, 2) : 2.6 * fbm(x / 9, z / 9, 501, 2)), dem.hat ? .5 : .15, 1.8) * (dem.alb ? sm(.35, .75, dem.alb(x, z)) : 1);      // chỗ dày chỗ thưa; cồn cát đen thì không có đá
    if (h(0) < .55 * w && Math.hypot(x, z) > 1.5 && !(solids[c.dem || c.left] || []).some(o => Math.hypot(x - o.x, z - o.z) < o.s + 1) && !dem.tranh?.(x, z)) {
      const D = o.size(h(3)), s = D / 2 * (kit === 'cuoi' ? 1.35 : 1.15), u = h(6), y = flat(x, z) + s * (.12 + .25 * h(8)); C.copy(u < .62 ? col[0] : u < .85 ? col[1] : col[2]).multiplyScalar(.7 + .6 * h(7));
      if (!t && kit === 'kim') {      // phiến đá mẫu: nằm áp theo mặt đất, đứng lên được
        const e = Math.max(.6, s * .8), nx = (H(x - e, z) - H(x + e, z)) / (2 * e), nz = (H(x, z - e) - H(x, z + e)) / (2 * e), b = s * (.75 + .6 * h(8)), g = s * (.9 + .25 * h(10)), y = flat(x, z) + b * .05; C.setScalar(.82 + .36 * h(7));
        Q.setFromUnitVectors(UP, P.set(nx + (h(4) - .5) * .07, 1, nz + (h(9) - .5) * .07).normalize()).multiply(Qy.setFromAxisAngle(UP, h(5) * 6.28)); const N = [P.x / P.y, P.z / P.y];
        v = { x, z, s, D: .3, y, k: Math.floor(h(13) * 8), m: M.compose(P.set(x, y, z), Q, Sc.set(g, b, g)).toArray(), c: C.toArray(), top: (px, pz) => { const u = px - x, w = pz - z; return u * u + w * w < .5 * g * g ? y + b * .08 - N[0] * u - N[1] * w : -1e9; } };
      } else if (!t && c.slabs) {      // phiến đá nằm áp theo mặt đất, dày 3–10 cm
        const e = Math.max(.6, s * .8), nx = (H(x - e, z) - H(x + e, z)) / (2 * e), nz = (H(x, z - e) - H(x, z + e)) / (2 * e), th = s * (.05 + .07 * h(8)) + .008; C.set(c.plate[0]).lerp(Sp.set(c.plate[1]), h(6)).multiplyScalar(.75 + .4 * h(7));
        Q.setFromUnitVectors(UP, P.set(nx + (h(4) - .5) * .06, 1, nz + (h(9) - .5) * .06).normalize()).multiply(Qy.setFromAxisAngle(UP, h(5) * 6.28));
        const y = flat(x, z) + th * .4, N = [P.x / P.y, P.z / P.y], a = h(5) * 6.28, sx = s * (.9 + .3 * h(10)), sz = s * (.6 + .4 * h(12));
        v = { x, z, s, D: .3, y, m: M.compose(P.set(x, y, z), Q, Sc.set(sx, th, sz)).toArray(), c: C.toArray(), top: (px, pz) => { const u = px - x, w = pz - z, i = (u * Math.cos(a) - w * Math.sin(a)) / sx, j = (u * Math.sin(a) + w * Math.cos(a)) / sz; return i * i + j * j < .8 ? y + th - N[0] * u - N[1] * w : -1e9; } };
      } else if (o.real && ice) { const y = flat(x, z) + s * (.06 + .25 * h(8) + (c.cob ? .2 : 0)); C.setScalar(kit ? .68 + .6 * h(7) : .8 + .35 * h(7)); if (sac) C.multiply(sac[u < .5 ? 0 : u < .8 ? 1 : 2]); v = { x, z, s, D, y, k: Math.floor(h(13) * 8), m: M.compose(P.set(x, y, z), Q.setFromEuler(e.set((h(4) - .5) * .7, h(5) * 6.28, (h(9) - .5) * .7)), Sc.set(s * (.95 + .3 * h(10)), s * (.8 + .4 * h(11)), s * (.85 + .3 * h(12)))).toArray(), c: C.toArray() }; }
      else if (o.real) { const f = c.slabs ? .55 : 1; v = { x, z, s, D, y, k: Math.floor(h(13) * 8), m: M.compose(P.set(x, y, z), Q.setFromEuler(e.set((h(4) - .5) * .8 + (h(14) < .5 && h(13) >= .75 ? Math.PI : 0), h(5) * 6.28, (h(9) - .5) * .8)), Sc.set(s * (.95 + .25 * h(10)), s * (.75 + .3 * h(11)) * f, s * (.85 + .25 * h(12)))).toArray(), c: C.toArray() }; }
      else v = { x, z, s, D, y, m: M.compose(P.set(x, y, z), Q.setFromEuler(e.set((h(4) - .5) * .9, h(5) * 6.28, (h(9) - .5) * .9)), Sc.set(s * (.95 + .35 * h(10)), s * (.55 + .35 * h(11)) * (c.slabs && t < 2 ? .55 : 1), s * (.8 + .3 * h(12)))).toArray(), c: C.toArray() };
    }
    if (v) { const { x, z } = v, y = H(x, z); const e = c.be ? .15 : .6; v.g = [H(x + e, z) - y, H(x, z + e) - y].map(q => q / e); if (c.be && Math.hypot(...v.g) > .45) return null; v.g.push(v.m[13] - flat(x, z)); }
    return v;
  }
  function lay(o, px, pz) {
    const { R, cell, lod, near, t } = o, m = Math.ceil(R / cell), a = Math.floor(px / cell), b = Math.floor(pz / cell), next = new Map(); for (const g of lod.flat()) g.count = 0; o.big = []; o.flat = []; o.x = px; o.z = pz;
    for (let i = a - m; i <= a + m; i++) for (let j = b - m; j <= b + m; j++) {
      const cx = (i + .5) * cell - px, cz = (j + .5) * cell - pz; if (cx * cx + cz * cz > (R + cell) ** 2) continue;
      const key = (i + 65536) * 131072 + j + 65536; let v = o.memo.get(key);
      if (v === undefined) v = spawn(o, i, j);
      next.set(key, v); if (!v) continue; const d = Math.hypot(v.x - px, v.z - pz), l = near && d > near ? o.xa && d > o.xa ? 2 : 1 : 0, mesh = lod[l][l > 1 ? 0 : v.k || 0], n = mesh.count; if (d > R || n >= mesh.max) continue;
      const k = v.s * 1.74 > o.cov ? 1 : 1 - sm(R * .82, R, d), I = mesh.instanceMatrix.array, w = n * 16; for (let q = 0; q < 16; q++) I[w + q] = q < 12 ? v.m[q] * k : v.m[q]; mesh.instanceColor.array.set(l > 1 ? v.c.map((x, i) => x * tint[i]) : v.c, n * 3); mesh.sh?.instanceColor.array.set(v.g, n * 3); mesh.count++; if (v.D > .45 && d < 30) o.big.push(v); if (v.top && d < 9) o.flat.push(v);
    }
    o.memo = next; for (const g of lod.flat()) { g.instanceMatrix.needsUpdate = g.instanceColor.needsUpdate = true; if (g.sh) { g.sh.count = g.count; g.sh.instanceColor.needsUpdate = true; } } o.cut.set(px, pz, R);
  }
  function move(px, pz) {                     // mỗi khung hình chỉ dời một cỡ đá, trừ lúc vừa hạ cánh hoặc nhảy tới chỗ xa
    for (const o of kinds) { const d = Math.hypot(px - o.x, pz - o.z); if (d <= o.step) continue; const far = !(d < o.step * 3 + 3); lay(o, px, pz); if (!far) break; }
    for (const b of bands) { b.cut.value.x = b.o.cut.x; b.cut.value.y = b.o.cut.y; }; field.big = kinds[0].big; more.follow(px, pz);
  }
  if (c.slabs) field.top = (x, z) => { let y = -1e9; for (const v of kinds[0].flat || []) y = Math.max(y, v.top(x, z)); return y; };      // đứng lên được mặt phiến đá
  return field;
}
function follow() {                           // dời mảng chi tiết, đá, và khi đi đủ xa thì dựng lại phần phía xa
  const x = Math.round(me.x / 6) * 6, z = Math.round(me.z / 6) * 6;
  if (x !== T.px || z !== T.pz) { T.px = x; T.pz = z; for (const p of T.near) p.move(x, z, T.H, T.tint); if (!T.rock.live) T.rock.move(x, z); airU.hq.value.set(x, z); rel?.stale(0, 2); }
  if (T.rock.live) T.rock.move(me.x, me.z); T.bld?.move(me.x, me.z); city?.follow(me.x, me.z); mouth?.follow(me.x, me.z); coast?.follow(me.x, me.z); { const d = SITE[S.at].dem && DEM[SITE[S.at].dem]; if (d?.pk?.[1]) { const [q, x, z] = d.pk.reduce((a, b) => Math.hypot(me.x - b[1], me.z - b[2]) < Math.hypot(me.x - a[1], me.z - a[2]) ? b : a); d.p0.value = q; d.pw.value.set(x, z); } }
  if (!T.job && Math.hypot(me.x - T.cx, me.z - T.cz) > 260) { T.cx = me.x; T.cz = me.z; T.job = T.far.fill(me.x, me.z); }
  if (T.job) { const t = performance.now(); while (performance.now() - t < 6) if (T.job.next().done) { T.job = null; rel?.stale(); break; } }
}

/* ---------- Đi bộ ---------- */
// x, y, z: chỗ gót chân (m); yaw: hướng mặt; tp: 0 là nhìn từ mắt, 1 là nhìn từ sau lưng; dist: máy quay đang cách bao xa (m), đi dần tới S.dist; sh: lệch vai khi khóa chuột
// run: phím C bật tắt chạy; tap: gõ đúp W để chạy; idle: lúc đi gần nhất
const me = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, up: false, yaw: 0, tp: 0, jump: false, seat: null, sd: 0, dist: 8.5, sh: 0, run: false, tap: false, tapT: -1e9, idle: 0 }, keys = new Set(), stick = { x: 0, y: 0 }, FAR = 15000;
const GRAV = { mercury: 3.7, venus: 8.87, earth: 9.82, moon: 1.62, mars: 3.73, io: 1.8, europa: 1.31, enceladus: .113, titan: 1.35, miranda: .077, titania: .365, triton: .78, pluto: .62, charon: .288, callisto: 1.236, ganymede: 1.428, dione: .232, rhea: .264, tethys: .146, iapetus: .224, mimas: .064, ariel: .249, umbriel: .249, oberon: .354, proteus: .07, ceres: .284 };      // trọng lực bề mặt, m/s²
const JUMP = 1.17, MASS = 180, AIR = { venus: 65, titan: 5.4, earth: 1.2, mars: .016 };      // JUMP: tốc độ bật (m/s) của John Young trên Mặt Trăng, Apollo 16. MASS: người và bộ đồ (kg). AIR: mật độ không khí sát đất (kg/m³)
const man = makeAstronaut(THREE); land.add(man.root); dressAstronaut(THREE, man); const canWalk = () => S.view === 'land' && !!T;
/* Ghế đá ven sông: bấm nút hoặc phím E thì ngồi vào ghế gần nhất trong vòng SEAT mét. st 0 đang tới, 1 đang ngồi, 2 đang đứng dậy */
const SEAT = 2.5, bench = () => { let b = null, d = SEAT; for (const p of city && cityD.plan?.bench || []) { if (p.occ) continue; const l = Math.hypot(p[0] - me.x, p[1] - me.z); if (l < d) { d = l; b = p; } } return b; };
function sit() {
  if (me.up && SITE[S.at].grav && canWalk()) { me.down = true; return; } if (!canWalk() || me.up) return; if (me.seat) { if (me.seat.st === 1) me.seat.st = 2; else if (!me.seat.st) me.seat = null; return; }
  const b = bench(); if (!b) return; const n = [Math.cos(b[2]), -Math.sin(b[2])]; me.seat = { x: b[0], z: b[1], n, yaw: Math.atan2(n[0], -n[1]), st: 0, t: 0, far: S.lock || S.fov < 26 };      // n: hướng mặt ghế, nhìn ra sông
}
function seated(dt) {
  const s = me.seat, [nx, nz] = s.n, dx = me.x - s.x, dz = me.z - s.z, u = dx * nx + dz * nz, w = dz * nx - dx * nz; let gu = .72, gw = 0; s.t += dt;      // u: phía trước ghế, w: dọc theo ghế
  if (s.st === 0) {
    if (u < .5) { gw = (w < 0 ? -1 : 1) * 1.25; if (Math.abs(w) < 1) gu = -.9; }      // đang ở sau ghế thì đi vòng qua đầu ghế
    if (u >= .5 && Math.hypot(u - .72, w) < .06) { s.st = 1; me.yaw = Math.atan2(Math.sin(me.yaw), Math.cos(me.yaw)); if (!s.far) glide(s.yaw / D, Math.max(4, Math.min(S.alt, 12)), S.fov); }
    if (s.t > 12) { me.seat = null; return; }
  }
  const du = (s.st === 1 ? .2 : gu) - u, dw = gw - w, l = Math.hypot(du, dw), v = Math.min(s.st ? 1.3 : 3.2, l * 6), k = l > 1e-4 ? v / l : 0;
  me.vx = (du * nx - dw * nz) * k; me.vz = (du * nz + dw * nx) * k; me.x += me.vx * dt; me.z += me.vz * dt;
  if (s.st) { const d = s.yaw - me.yaw; me.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 8); if (s.st === 2 && l < .06 && me.sd < .1) me.seat = null; }
}
// Máy quay lùi ra sau được bao xa thì chạm tảng băng
function behind(b0) { const sx = -Math.sin(S.az * D), sz = Math.cos(S.az * D), up = -Math.sin(Math.min(0, S.alt) * D); for (let b = .4; b < b0; b += .4) if (mouth.top(me.x + sx * b, me.z + sz * b) + .45 > me.y + 1.65 + up * b) return Math.max(.3, b - .5); return b0; }
function walk(dt) {
  me.dt = dt;
  if (!T) { man.root.visible = false; return; }
  const on = canWalk(), g = SITE[S.at].grav || GRAV[S.at] || 3, k = c => keys.has(c) ? 1 : 0; let f = on ? Math.max(k('KeyW'), k('ArrowUp')) - Math.max(k('KeyS'), k('ArrowDown')) - stick.y : 0, r = on ? Math.max(k('KeyD'), k('ArrowRight')) - Math.max(k('KeyA'), k('ArrowLeft')) + stick.x : 0; const len = Math.hypot(f, r); if (len > 1) { f /= len; r /= len; }
  if (me.seat && (len > .2 || me.jump)) { if (me.seat.st === 1) me.seat.st = 2; else if (!me.seat.st) me.seat = null; me.jump = false; } if (me.seat) f = r = 0;
  if (f > .3 && Math.hypot(me.vx, me.vz) > 1 && me.tp > .5 && !S.lock && !tw && !ptr.size && !mouseLook() && performance.now() - lookT > 1200) S.az = (S.az + wrap(me.yaw / D - S.az) * Math.min(1, dt * 1.2) * (1 - sm(20, 40, S.alt)) + 360) % 360;      // đang đi tới thì máy quay từ từ về sau lưng; vừa xoay tay hoặc đang ngắm trời thì thôi
  if (len > .1) me.idle = performance.now(); else if (me.run && performance.now() - me.idle > 1000) me.run = false;      // đứng yên 1 giây thì thôi chạy
  const a = S.az * D, run = me.run || me.tap || Math.hypot(stick.x, stick.y) > .95, v = run ? 11 : 3.2; let tx = (Math.sin(a) * f + Math.cos(a) * r) * v, tz = (-Math.cos(a) * f + Math.sin(a) * r) * v;
  const HF = (x, z) => city ? Math.max(T.H(x, z), city.walk.floor(x, z, me.y)) : coast ? Math.max(T.H(x, z), coast.floor(x, z)) : (h => mouth?.top ? Math.max(h, mouth.top(x, z)) : h)(relOn() && T.rock.flat ? T.rock.flat(x, z) : T.H(x, z)), h0 = HF(me.x, me.z), sp = Math.hypot(tx, tz); if (sp > .01) { const up = (HF(me.x + tx / sp, me.z + tz / sp) - h0), slow = clamp(1.15 - Math.max(0, up) * .9, .2, 1); tx *= slow; tz *= slow; }      // lên dốc thì chậm lại
  if (mouth?.top && on) { const y1 = me.y + .9, no = (x, z) => HF(x, z) > y1, px = me.x + Math.sign(me.vx + tx) * .7, pz = me.z + Math.sign(me.vz + tz) * .7; if (tx && no(px, me.z)) tx = me.vx = 0; if (tz && no(me.x, pz)) tz = me.vz = 0; }      // tảng băng cao quá 0,9 m thì phải đi vòng hoặc nhảy qua
  if (me.seat) seated(dt); else {
  const w = Math.min(1, dt * (me.up ? .8 : 8)); me.vx += (tx - me.vx) * w; me.vz += (tz - me.vz) * w; const ox = me.x, oz = me.z; me.x += me.vx * dt; me.z += me.vz * dt;
  if (mouth?.top && on) { const no = (x, z) => HF(x, z) > me.y + .9; if (no(me.x, me.z) && !no(ox, oz)) { if (!no(me.x, oz)) { me.z = oz; me.vz = 0; } else if (!no(ox, me.z)) { me.x = ox; me.vx = 0; } else { me.x = ox; me.z = oz; me.vx = me.vz = 0; } } }      // đi chéo vào góc tảng: trượt dọc theo cạnh, không lọt vào trong
  const wet = SITE[S.at].dem && DEM[SITE[S.at].dem].wet; if (city || wet) { const no = city ? (x, z) => city.walk.block(x, z, me.y) : (x, z) => wet(x, z) || !!coast?.block(x, z, me.y); const ps = city?.walk.push(me.x, me.z, me.y); if (ps) [me.x, me.z] = ps; if (no(me.x, me.z) && !no(ox, oz)) { if (!no(ox, me.z)) me.x = ox; else if (!no(me.x, oz)) me.z = oz; else { me.x = ox; me.z = oz; } } }      // không đi xuống sông hay xuyên nhà
  }
 
  for (const o of [...T.rock.big, ...T.solid || [], ...T.bld?.big || []]) { const dx = me.x - o.x, dz = me.z - o.z, d = Math.hypot(dx, dz) || .01, R = o.s * 1.05 + .28; if (d < R && me.y < o.y + o.s * (o.k ? 1.4 : .7)) { me.x = o.x + dx / d * R; me.z = o.z + dz / d * R; } }      // không đi xuyên đá lớn
  const far = Math.hypot(me.x, me.z), fm = SITE[S.at].far || FAR; if (far > fm) { me.x *= fm / far; me.z *= fm / far; }
  { const q = Math.hypot(me.vx, me.vz); if ((SITE[S.at].tilt || SITE[S.at].pho) && on && !me.up && q > .6 && me.y - HF(me.x + me.vx / q * 1.5, me.z + me.vz / q * 1.5) > 1.4) { me.up = true; me.vy = 0; me.down = g < .001; } }      // trọng lực rất yếu: bước qua mép thì bay ra ngoài rồi mới rơi
  const h = T.rock.top ? Math.max(HF(me.x, me.z), T.rock.top(me.x, me.z)) : HF(me.x, me.z); if (me.jump && on) { if (!me.up) { me.vy = SITE[S.at].bat || JUMP; me.up = true; me.down = false; } else if (SITE[S.at].grav) me.down = true; } me.jump = false;      // Phobos: đang bay mà bấm nhảy lần nữa thì phụt khí hạ xuống, gần đất tự hãm lại
  if (me.up && SITE[S.at].tran && me.y - h > SITE[S.at].tran && me.vy > 0) me.vy *= Math.exp(-dt * 1.5);      // 67P: trọng lực gần như không có, lên tới trần thì phụt khí hãm lại
  if (me.up) { const ro = AIR[S.at] || 0, acc = me.down ? (me.vy + clamp((me.y - h) * .8, .7, 9)) * 2.5 : g * (1 - ro * .2 / MASS) + ro * .5 * me.vy * Math.abs(me.vy) / MASS; me.y += me.vy * dt - acc * dt * dt / 2; me.vy -= acc * dt;      // lực đẩy (thể tích 0,2 m³) và sức cản (diện tích cản 1 m²) của không khí
    if (me.y <= h && me.vy < 0) { me.y = h; me.up = me.down = false; me.vy = 0; } } else me.y += (h - me.y) * Math.min(1, dt * 16);
  me.sd += ((me.seat?.st === 1 && Math.hypot(me.x - me.seat.x, me.z - me.seat.z) < .5 ? 1 : 0) - me.sd) * Math.min(1, dt * 5); const now = me.seat?.st ? 0 : Math.hypot(me.vx, me.vz); const own = (me.tp < .5 || mouseLook()) && !me.seat?.st; if (own || now > .3) { const d = (own ? S.az * D : Math.atan2(me.vx, -me.vz)) - me.yaw; me.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 9); }
  const goal = S.man ? sm(26, 42, S.fov) * sm(0, 1.2, me.dist) : 0; me.tp += (goal - me.tp) * Math.min(1, dt * 7); me.dist += (S.dist - me.dist) * (1 - Math.exp(-12 * dt)); me.sh += ((mouseLook() ? me.tp * Math.min(2.6, .22 * me.dist) : 0) - me.sh) * Math.min(1, dt * 10); if (calm) { me.tp = goal; me.dist = S.dist; }      // zoom vào bầu trời thì tự về góc nhìn từ mắt
  const fp = me.tp < .015, bk = fp ? (.2 + .1 * sm(25, 75, -S.alt)) * (1 - me.sd) : 0; man.eye.value = fp ? 1 : 0; man.joints.head.visible = !fp; { const v = fp ? 1 : sm(.9, 1.7, me.cb ?? 9); man.fade.value = v < man.fade.value || calm ? v : Math.min(v, man.fade.value + dt * 5); } man.root.visible = man.fade.value > .01 && (!fp || S.fov > 24); man.root.position.set(me.x - Math.sin(me.yaw) * bk, me.y, me.z + Math.cos(me.yaw) * bk);      // máy quay tới gần thì người tan dần; nhìn từ mắt vẫn thấy thân và chân; mắt ở trước ngực, cúi xuống thì chồm ra thêm
  man.root.rotation.y = -me.yaw; man.pose(dt, now, me.up ? 1 : 0, g < 2.5, me.sd); follow(); airU.tm.value = calm ? 0 : performance.now() / 1000 % 3600; airU.pc.value.set(me.x, me.y, me.z);
}

/* ---------- Tính bầu trời theo thời gian ---------- */
let E, O, L = {}, sunK = 1;                       // E: vị trí, O: người xem, L[id]: hướng nhìn, sunK: phần Mặt Trời không bị che
const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const M4 = (x, y, z) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z));
const phase = id => { const l = L[id], s = V.unit(Eph.toLocal(O, V.sub(E.pos.sun, E.pos[id]))); return (1 - V.dot(l.u, s)) / 2; };
let hide = null, moonK = 1;                      // hide: vật đang che Mặt Trời, moonK: phần Mặt Trăng còn được chiếu sáng
// Phần diện tích đĩa bán kính b bị đĩa bán kính a che, tâm cách nhau q
function lens(a, b, q) {
  if (q <= Math.abs(a - b)) return Math.min(1, (a / b) ** 2); const c = x => Math.acos(clamp(x, -1, 1)), f = c((q * q + b * b - a * a) / (2 * q * b)), g = c((q * q + a * a - b * b) / (2 * q * a));
  return clamp((b * b * (f - Math.sin(2 * f) / 2) + a * a * (g - Math.sin(2 * g) / 2)) / (Math.PI * b * b), 0, 1);
}
// Các vệ tinh đang in bóng lên hành tinh id: [vị trí so với hành tinh, bán kính vệ tinh], đơn vị là bán kính hành tinh
const CAST = { earth: ['moon'], jupiter: ['io', 'europa', 'ganymede', 'callisto'], saturn: ['titan', 'rhea', 'dione', 'tethys', 'enceladus', 'mimas'] };
function casts(id, e = E) {
  const R = BODY[id].R, l = V.unit(V.sub(e.pos.sun, e.pos[id])), sa = BODY.sun.R / V.len(V.sub(e.pos.sun, e.pos[id])), out = [];
  for (const m of CAST[id] || []) { const w = V.mul(V.sub(e.pos[m], e.pos[id]), 1 / R), k = V.dot(w, l), r = BODY[m].R / R; if (k > 0 && V.len(V.sub(w, V.mul(l, k))) < 1 + r + sa * k) out.push([w, r, V.len(V.sub(w, V.mul(l, k))), m]); }
  return out.slice(0, 3);
}
// Bóng Trái Đất tại Mặt Trăng, đơn vị là bán kính Mặt Trăng: c: tâm Trái Đất tính từ Mặt Trăng, ru, rp: bán kính vùng tối và vùng nửa tối, off: Mặt Trăng cách trục bóng bao xa
function shadow() {
  const w = V.sub(E.pos.earth, E.pos.moon), d = V.len(w), q = V.len(E.pos.earth), Rm = BODY.moon.R, l = V.unit(V.sub(E.pos.sun, E.pos.moon)), Re = 6371 * 1.015;
  return { c: V.mul(Eph.toLocal(O, w), 1 / Rm), ru: (Re - d * (BODY.sun.R - Re) / q) / Rm, rp: (Re + d * (BODY.sun.R + Re) / q) / Rm, off: V.dot(w, l) > 0 ? V.len(V.sub(w, V.mul(l, V.dot(w, l)))) / Rm : 99 };
}
function calc() {
  E = Eph.state(new Date(S.time)); const c = SITE[S.at]; const mR = BODY[S.at].R * 1000, la = c.pho ? c.lat : c.lat - me.z / mR / D; O = Eph.observer(S.at, la, c.pho ? c.lon : c.lon + me.x / mR / D / Math.max(.05, Math.cos(la * D)), E);      // Phobos: đi vài trăm mét trong khung phẳng, hướng "lên" coi như không đổi
  for (const id of IDS) if (id !== S.at) L[id] = Eph.look(O, E, id); delete L[S.at];
  { const wall = Object.keys(L).filter(i => L[i].ang > 1); for (const id in L) if (id !== 'sun') L[id].by = wall.find(o => L[o].d < L[id].d && V.dot(L[o].u, L[id].u) > Math.cos(L[o].ang / 2 * D)) || ''; }      // by: hành tinh to trên trời đang che mất vật này
  sunK = 1; hide = null; const s = L.sun, b = s.ang / 2; for (const id in L) if (id !== 'sun' && L[id].d < s.d) { const a = L[id].ang / 2, q = Math.hypot(L[id].u[0] - s.u[0], L[id].u[1] - s.u[1], L[id].u[2] - s.u[2]) / D; if (q < a + b) { const k = 1 - lens(a, b, q); if (k < sunK) { sunK = k; hide = id; } } }
  moonK = 1; if (S.at === 'earth' && L.moon) { const m = shadow(); moonK = sm(m.ru - 1, m.rp + 1, m.off); }
}
const angTxt = a => a >= 1 ? num(a, 1) + '°' : a >= 1 / 60 ? num(a * 60, 1) + '′' : num(a * 3600, a * 3600 < 10 ? 2 : 1) + '″';
const dKm = d => d < 1e6 ? num(d) + ' km' : d < 1e9 ? num(d / 1e6, 1) + ' triệu km' : num(d / 1e9, 2) + ' tỷ km';
const ratio = r => r >= 10 ? num(r) + ' lần' : r >= 1.05 ? num(r, 1) + ' lần' : r >= .95 ? 'bằng' : r >= .02 ? num(r, 2) + ' lần' : '1/' + num(1 / r);

/* ---------- Vẽ cảnh đứng trên mặt đất ---------- */
const meteors = makeMeteors(sky, 600);
// Vành đai Sao Thổ: tâm C, bán kính hành tinh r, inside: người xem đang ở ngay trên Sao Thổ
const thin3 = {};
function placeThin(id, C, r, ls, order, inside) {
  const g = thin3[id] ||= thinRing(id, sky), u = g.material.uniforms, n = Eph.toLocal(O, Eph.frame(id, E).n);
  g.visible = true; g.position.copy(C); g.scale.setScalar(r); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(n)); g.renderOrder = order;
  u.C.value.copy(C); u.L.value.set(...ls); u.r.value = r; u.k.value = inside ? 1 - .5 * dayL : 1;
}
function placeRing(C, r, ls, order, inside) {
  const f = Eph.frame('saturn', E), X = Eph.toLocal(O, f.x), Y = Eph.toLocal(O, f.n), Z = Eph.toLocal(O, V.mul(f.y, -1)), u = sring.material.uniforms;
  sring.position.copy(C); sring.quaternion.setFromRotationMatrix(M4(X, Z, V.mul(Y, -1))); sring.scale.setScalar(r);
  u.C.value.copy(C); u.L.value.set(...ls); u.r.value = r; sring.renderOrder = order;
  u.back.value = !inside ? 1 : (V.dot(Y, ls) * SITE.saturn.lat < 0 ? .3 : .9) * (1 - .5 * dayL);      // tối hơn nếu đứng phía không được nắng chiếu; ban ngày giảm để không cháy sáng
  for (const o of sring.children) { o.renderOrder = order; o.visible = !inside; }
}
// Biển mây: ánh sáng và màu sương lấy theo bầu trời hiện tại
let jw = 0, jwT = 0; const WIND = { jupiter: [.12, .015], saturn: [.15, .008], uranus: [.05, .004], neptune: [-.35, .02] };      // gió, km/s: [về đông, về nam]. Sao Hải Vương thổi về tây; Sao Thiên Vương tự quay ngược nên gió ngược chiều quay là về đông
function drawClouds(c, air, s, illum, vis, lowS, RS) {
  const u = clouds.u, k = Math.pow(illum, .05), t = calm ? 0 : (performance.now() - drift0) / 1000;
  u.L.value.set(s.u[0], Math.max(s.u[1], .02), s.u[2]).normalize(); if (WIND[S.at]) { const n = performance.now(); if (!calm) jw += Math.min(.1, (n - jwT) / 1000) * 4 * (S.play ? clamp((+$('rate').value) ** .17, 1, 3) : 1); jwT = n; u.wind.value.set(-jw * WIND[S.at][0], -jw * WIND[S.at][1]); } else u.wind.value.set(t * .022, t * .006);      // gió gần như thật, tua nhanh 4 lần để mắt thấy được. Cho thời gian chạy nhanh thì mây trôi nhanh hơn nữa
  disp(u.sunC, '#fff6ea'); if (air) u.sunC.value.lerp(tmpC.set(c.air[3]).convertLinearToSRGB(), lowS * .6); u.sunC.value.multiplyScalar(1.05 * k * vis);
  disp(u.ambC, air ? c.air[2] : '#b9c4d6').multiplyScalar(.035 + (air ? .62 : .25) * dayL * k);
  if (RS) {      // có bảng tán xạ: nắng, ánh trời và màu chân trời ở hướng đang nhìn đều lấy từ đó
    const q = 1.02 * k * vis, a = Math.pow(Math.max(0, 1.5 * RS.k), .4545); u.sunC.value.setRGB(...RS.dir.map(x => q * Math.min(1.1, Math.pow(Math.max(0, x * Math.min(3, RS.k)), .4545)))); u.ambC.value.setRGB(...RS.sky.map(x => .05 * (1 - dayL) + .85 * k * Math.min(.8, a * Math.pow(Math.max(0, x), .4545))));      // đêm còn chút ánh sao
  }
  u.fs.value = RS ? 1 : 0; u.Ls.value.set(...s.u); if (air) u.fogC.value.copy(airU.fc.value); else disp(u.fogC, c.cloud[1]).multiplyScalar(.02 + .4 * dayL * k);
  clouds.draw(gl, cam, S.at, jw);
}
const thickOf = (c, air) => air ? c.air[0] : 0;
const SK = 600, tmpC = new THREE.Color();
let dayL = 0;
// Núi có che Mặt Trời không: góc cao nhất của địa hình thật theo hướng Mặt Trời, tính từ chỗ đang đứng (độ)
function skyline(u, y = me.y) {
  if (!T || !SITE[S.at].dem) return 0; const l = Math.hypot(u[0], u[2]) || 1, dx = u[0] / l, dz = u[2] / l, cv = cvOf(S.at), ph = phoD(SITE[S.at]); let m = ph ? -.7 : SITE[S.at].tilt ? -.6 : 0;      // đứng trên cao ở thiên thể nhỏ thì chân trời nằm thấp hơn ngang tầm mắt
  for (let r = ph ? ph.be ? .9 : 6 : 30; r < (ph ? ph.rx || ph.xa || 13500 : 80000); r *= 1.12) m = Math.max(m, (T.H(me.x + dx * r, me.z + dz * r) - y - 1.7 - r * r * cv) / r); if (mouth?.sky) m = Math.max(m, mouth.sky(dx, dz, me.x, y + 1.7, me.z)); return Math.atan(m) / D;
}
// Chân trời theo hướng u (độ): 0 ở nơi rộng, âm ở Phobos vì mặt đất dốc xuống tứ phía. Tính sẵn 48 hướng, đi được vài mét mới tính lại
const dipA = new Float32Array(48); let dipK = '', dipT = null;
function dip(u) {
  if (!T || !phoD(SITE[S.at])) return 0; const { xa, be } = phoD(SITE[S.at]), k = [me.x, me.y, me.z].map(q => Math.round(q / (be ? 1 : 8))).join(); if (k !== dipK || dipT !== T) { dipK = k; dipT = T; for (let i = 0; i < 48; i++) { const a = i / 24 * Math.PI; dipA[i] = skyline([Math.sin(a), 0, -Math.cos(a)]); } }
  const p = (Math.atan2(u[0], -u[2]) / Math.PI * 24 + 48) % 48, i = Math.floor(p), h = dipA[i] + (dipA[(i + 1) % 48] - dipA[i]) * (p - i); return xa ? Math.min(0, h) : h;      // thiên thể lớn (xa): đứng trên mép hố sâu thì chân trời cũng thấp hơn ngang tầm mắt
}
// Hành tinh mẹ rất to trên trời: tâm đĩa đã lặn mà phần trên còn nhô lên thì vẫn tính là đang thấy
const nho = l => l.alt + (l.ang > 3 ? l.ang * .35 : 0);
const ngam = l => { const h = l.ang > 3 ? dip(l.u) : -99, r = l.ang / 2; return h > l.alt - r && h < l.alt + r ? (h + l.alt + r) / 2 : l.alt; };      // độ cao để ngắm khi zoom: giữa phần đĩa còn thấy được
// Kính phóng to: ở tầm mắt thường, Mặt Trời và Mặt Trăng chỉ to vài điểm ảnh, nên lúc bị che thì vẽ thêm một ô tròn soi gần. Cảnh trong ô do chính drawLand vẽ (LN khác null)
let LN = null, lnT = 0; const LZ = { id: null, fov: 1, d: 0, x: 0, y: 0 }, lnRT = new THREE.WebGLRenderTarget(256, 256, { samples: 4, depthBuffer: false }), lnS = new THREE.Scene(), lnC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), over(new THREE.ShaderMaterial({ uniforms: { t: { value: lnRT.texture } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){float r=length(u*2.-1.);gl_FragColor=vec4(texture2D(t,u).rgb,smoothstep(1.,.985,r));}' }))); m.frustumCulled = false; lnS.add(m); }
function lensAt() {                              // đang có gì bị che mà mắt thường khó thấy: [vật ở giữa ô, trường nhìn, chữ]
  const c = SITE[S.at], up = id => !hid(id), small = id => L[id].ang / S.fov * innerHeight < 70; if (S.air && c.air && c.air[0] > .9) return null;
  if (hide && up('sun')) {
    const full = sunK < 1e-4, id = full && hide !== 'moon' ? hide : 'sun', k = 1 - sunK; if (!small(id)) return null;
    return [id, L[id].ang * (!full ? (k < .01 && L[hide].ang < L.sun.ang / 4 ? 1.25 : 2.3) : hide === 'moon' ? 5 : 1.35), full ? BODY[hide].vi + ' che kín Mặt Trời' : k < .01 ? BODY[hide].vi + ' đi ngang Mặt Trời' : 'Mặt Trời bị che ' + num(Math.min(99, k * 100)) + '%'];
  }
  if (S.at === 'earth' && moonK < .97 && up('moon') && small('moon')) { const m = shadow(), k = m.off < m.ru + 1 ? lens(m.ru, 1, m.off) : 0; return ['moon', L.moon.ang * 2.3, k > .999 ? 'Mặt Trăng nằm trọn trong bóng Trái Đất' : k > 0 ? 'Bóng Trái Đất che ' + num(clamp(k * 100, 1, 99)) + '% Mặt Trăng' : 'Mặt Trăng ở vùng nửa tối'];}
  if (S.at === 'moon' && up('earth') && small('earth') && casts('earth').length) return ['earth', L.earth.ang * 1.3, 'Bóng Mặt Trăng trên Trái Đất'];
  return null;
}
function lensTick(now) {
  if (now - lnT < 80) return; const dt = (now - lnT) / 1000, a = S.view === 'land' && !S.wide ? lensAt() : null, el = $('lens'); lnT = now; el.hidden = !a; if (!a) { LZ.id = null; return; }
  const [id, fov, txt] = a, q = el.firstElementChild.getBoundingClientRect(); LZ.fov = LZ.id === id ? LZ.fov * (fov / LZ.fov) ** (1 - Math.exp(-dt * 3)) : fov; Object.assign(LZ, { id, d: q.width, x: q.left, y: q.top }); if (el.lastElementChild.textContent !== txt) el.lastElementChild.textContent = txt;
  const n = Math.round(q.width * gl.getPixelRatio()); if (lnRT.width !== n) lnRT.setSize(n, n);
  const o = [S.az, S.alt, S.fov, S.lock]; Object.assign(S, { az: L[id].az, alt: L[id].alt, fov: LZ.fov, lock: false }); LN = LZ; try { drawLand(); } finally { LN = null; [S.az, S.alt, S.fov, S.lock] = o; }
}
function lensPut() { if (!LZ.id || S.view !== 'land') return; gl.setViewport(LZ.x, innerHeight - LZ.y - LZ.d, LZ.d, LZ.d); gl.render(lnS, lnC); gl.setViewport(0, 0, innerWidth, innerHeight); }
const ES = { sun: new THREE.Vector3(1, 1, 1), H: new THREE.Vector3(), Z: new THREE.Vector3() }, AS = { H: new THREE.Vector3(), Z: new THREE.Vector3(), S: new THREE.Vector3(), M: new THREE.Vector3() }; let cldT = 0, evClear = false;      // ES: màu nắng, chân trời, đỉnh trời trên Trái Đất; evClear: đang xem sự kiện nên không vẽ mây
// Có bóng địa hình thì tấm bóng quanh người chỉ cần lo phần gần, nên thu nhỏ lại cho mép bóng sắc
function under() {                            // phần màn hình thấp hơn 9° dưới chân trời luôn bị mặt đất che, khỏi vẽ trời ở đó
  const a = S.alt * D, y = Math.tan(S.fov * D / 2), x = y * cam.aspect; if (a < -1.2) return; let q = -y; for (let i = 0; i < 6; i++) q = (-.156 * Math.sqrt(1 + x * x + q * q) - Math.sin(a)) / Math.cos(a);
  const b = Math.floor((clamp(q / y, -1, 1) + 1) / 2 * innerHeight); if (b > 0) { gl.setScissor(0, 0 + b, innerWidth, Math.max(1, innerHeight - b)); gl.setScissorTest(true); }
}
function lookFar(on, s) {
  const h = on ? 36 : SITE[S.at].bo || 70, k = sunL.shadow.camera; if (k.right !== h) { Object.assign(k, { left: -h, right: h, top: h, bottom: -h }); k.updateProjectionMatrix(); sunL.shadow.normalBias = on ? .03 : h < 70 ? .006 : .06; }
  if (WEAK) { gl.shadowMap.autoUpdate = !on; if (on && (Math.hypot(me.vx, me.vz) > .05 || me.up || !(relT % 3))) gl.shadowMap.needsUpdate = true; }      // đứng yên thì ba khung hình mới vẽ lại tấm bóng một lần
  if (!on) return rel?.off(); if (!(relT++ % 90)) relit(land); if (warmQ.length) { const t = warmQ.shift(); if (t.image) gl.initTexture(t); } rel.update(T, me, s.u, SITE[S.at].air?.[0] > .9 && S.air ? .35 : s.ang / 2 * D, 1 / (2000 * BODY[S.at].R), airU, S.air && SITE[S.at].air?.[0] > .1); const u = rel.u, d = u.rD.value; u.rN.value.set(sunL.target.position.x, sunL.target.position.z, h, Math.max(s.u[1], .01)); sunSoil(gl, soilD, d.x, d.y);
}
// Người, tàu đáp, xe cũng nhận bóng đồi như mặt đất
let relT = 0; const lit = new WeakSet(), warmQ = [];
function relit(o) {
  let n = 0; o.traverse(o => { for (const m of [].concat(o.material || [])) {
    if (!m.isMeshStandardMaterial || m.userData.earth || lit.has(m)) continue; lit.add(m); n++; for (const k in m) if (m[k]?.isTexture) warmQ.push(m[k]); const f = m.onBeforeCompile, k = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => { f.call(m, s, r); Object.assign(s.uniforms, rel.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rW;').replace('#include <project_vertex>', '#include <project_vertex>\nrW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rW;\n' + RELIEF).replace('#include <lights_fragment_begin>', 'float relK=1.,relA=1.;{vec4 R=relS(rW.xz);if(rL.z>.5)relK=' + (m.userData.stone ? '.7*' : '.62*') + 'relSun(R.r-max(rW.y-relH(rW.xz),0.)*R.g);}\n' + LIGHTS); };
    m.customProgramCacheKey = () => 'rel' + k; m.needsUpdate = true;
  } });
  if (n) { gl.toneMapping = THREE.CustomToneMapping; gl.compileAsync(o, cam).catch(() => {}); gl.toneMapping = THREE.NoToneMapping; }      // dịch và nạp sẵn cả vật đang ở sau lưng, không thì lúc quay lại nhìn bị khựng
}
function drawLand() {
  const c = SITE[S.at], air = S.air && c.air, s = L.sun, px = gl.getPixelRatio(), H = LN ? LN.d : innerHeight;
  if (S.lock && L[S.sel]) { S.az = L[S.sel].az; S.alt = ngam(L[S.sel]); }
  const ca = Math.cos(S.alt * D), dir = new THREE.Vector3(Math.sin(S.az * D) * ca, Math.sin(S.alt * D), -Math.cos(S.az * D) * ca);
  cam.position.set(0, 0, 0); cam.up.set(0, 1, 0); cam.fov = S.fov; cam.aspect = LN ? 1 : innerWidth / H; cam.near = 1; cam.far = 3000; cam.updateProjectionMatrix(); cam.lookAt(dir); cam.updateMatrixWorld();
  const sl = s.u[1], sunA = Math.asin(sl) / D, up = a => sm(-s.ang / 2 - .1, s.ang / 2 + .1, sunA + .15 - a), here = up(skyline(s.u)), on = relOn(), soft = softOn(), ph = phoD(c), vis = (c.op || on ? up(ph ? -36 : c.tilt ? -20 : 0) : here) * sunK; airU.sl.value.set(...s.u); if (ph) { sunCell(airU, ph, s.az, s.alt); mouth?.sun?.(s.u, !LN, s.d / AU); }
  airU.sv.value = c.op && !on ? ph && me.up ? up(skyline(s.u, T.H(me.x, me.z))) : here : 1; shade.visible = !!c.op && !on && here < .5;
  const tot = sm(.012, 0, sunK); dayL = sm(-.2, .22, sl) * (air && c.air[0] > .1 ? .015 + .985 * sunK ** .3 : .35 + .65 * sunK);
  // sao + Ngân Hà
  const B = new THREE.Matrix4().set(O.east[0], O.east[1], O.east[2], 0, O.up[0], O.up[1], O.up[2], 0, -O.north[0], -O.north[1], -O.north[2], 0, 0, 0, 0, 1);
  for (const o of [...skyStars, mw]) { o.matrix.copy(B); o.matrixWorldNeedsUpdate = true; }
  const earth = air && S.at === 'earth', real = air && !earth && farSky.has(S.at), starDim = earth ? Math.max(sm(-4, -13, sunA), .7 * tot) : real ? Math.max(sm(-6, -17, sunA), .6 * tot) : air && c.air[0] > .9 ? .02 : air ? 1 - clamp(sm(-.2, .22, sl) * (c.air[0] > .1 ? sm(0, .05, sunK) : .35 + .65 * sunK) * Math.min(1, c.air[0] * 2.4), 0, 1) * .98 : 1;
  const sunny = (on || soft) && !(air && c.air[0] > .1) && !LN ? sm(-1, 4, sunA) * sunK * (1 - .8 * sm(14, 50, S.alt)) * (c.op ? 1 : .85) : 0;      // đứng ngoài nắng thì mắt thấy ít sao, ngước hẳn lên trời thì quen dần
  skyU.dim.value = starDim * (1 - .4 * sunny); skyU.px.value = px; skyU.t.value = calm ? 0 : performance.now() / 1000 % 3600; skyU.air.value = air ? Math.min(1, c.air[0] * 2.2) : 0; skyU.zoom.value = clamp(Math.log2(60 / S.fov) * .5, 0, 2.5);
  const night = earth ? sm(-3, -13, sunA) : 0;      // trời đêm Trái Đất không đen hẳn mà xanh thẫm
  // Mặt Trăng ban đêm: đĩa sáng hơn khi nhìn thường, có quầng, và rọi sáng cảnh vật. Zoom gần thì bớt chói để thấy bề mặt
  { const m = earth && L.moon, q = m ? sm(-2, -10, sunA) : 0, w = m ? 1 - sm(12, 60, m.ang / S.fov * H) : 0, ph = m ? phase('moon') : 0, low = m ? 1 - sm(2, 22, m.alt) : 0, e = .03 + .97 * moonK; moonG = q * w * ph ** .7 * e * (1 - .45 * low); moonL = m && q ? sm(-.3, 1, m.alt - skyline(m.u)) * sm(-5, -11, sunA) * ph ** 1.6 * e * (1 - .5 * low) : 0;
    ball3.moon.material.uniforms.gain.value = 1.45 * (1 + .3 * q * w); halo.visible = moonG > .005 && !LN; if (halo.visible) { halo.material.uniforms.k.value = moonG; halo.material.uniforms.tint.value.set(1, .97 - .2 * low, .9 - .42 * low); halo.position.set(...m.u.map(x => x * SK * .97)); halo.quaternion.copy(cam.quaternion); halo.scale.setScalar(Math.max(150, 90 + m.ang / S.fov * H * 4) / H * 2 * Math.tan(S.fov * D / 2) * SK * .97); } }
  mw.material.uniforms.ct.value = c.mw || 0; mw.material.uniforms.dim.value = 1.5 * (1 - .8 * sunny) * starDim * sm(2, 32, S.fov) * (earth ? sm(-8, -15, sunA) : 1);
  // thiên thể: xa vẽ trước, gần vẽ sau
  const order = Object.keys(L).sort((a, b) => L[b].d - L[a].d), da = dots.geometry.attributes; let sat = false;
  IDS.forEach((id, i) => { if (!L[id]) { ball3[id].visible = false; ball3[id].tail?.forEach(m => m.visible = false); da.mag.setX(i, 99); da.position.setXYZ(i, 0, 0, 1e6); } });
  for (const id in thin3) thin3[id].visible = false;
  if (THIN[S.at]) placeThin(S.at, new THREE.Vector3(0, -SK, 0), SK, s.u, 44, true);
  // đang bị che mà nhìn bằng mắt thường: vẽ Mặt Trời (cùng vật che) hoặc Mặt Trăng to hơn thật, tối đa 4,5 lần, để thấy phần khuyết. Zoom vào thì trở về đúng cỡ
  const grow = (id, k) => 1 + (clamp(34 / (L[id].ang / S.fov * H), 1, 4.5) - 1) * k, bite = hide && L[hide].ang < 1.2 ? sm(0, .05, 1 - sunK) : 0, mS = bite ? grow('sun', bite) : 1, mM = S.at === 'earth' && moonK < 1 && L.moon ? grow('moon', sm(0, .1, 1 - moonK)) : 1;
  order.forEach((id, k) => {
    const l = L[id], b = ball3[id], g = id === 'sun' || id === hide ? mS : id === 'moon' ? mM : 1, r = g * SK * BODY[id].R / l.d, pxs = g * l.ang / S.fov * H, i = IDS.indexOf(id); l.g = g;
    b.visible = pxs > .7; if (pxs > 150) sharpen(id); b.renderOrder = 5 + k * 38 / order.length; if (b.halo) b.halo.renderOrder = b.renderOrder - .1;      // luôn dưới lớp khí quyển (50)
    b.position.set(...(id === hide && g > 1 ? V.add(s.u, V.mul(V.sub(l.u, s.u), g)) : l.u).map(x => x * SK));
    const f = Eph.frame(id, E), X = Eph.toLocal(O, f.x), Y = Eph.toLocal(O, f.n), Z = Eph.toLocal(O, V.mul(f.y, -1));
    b.quaternion.setFromRotationMatrix(M4(X, Y, Z)); b.scale.set(r, r * (BODY[id].flat || 1), r);
    const ls = V.unit(Eph.toLocal(O, V.sub(E.pos.sun, E.pos[id]))); if (id !== 'sun') b.material.uniforms.L.value.set(...ls); if (id === 'moon') { const m = S.at === 'earth' && shadow(); b.material.uniforms.er.value.set(m ? m.ru : 0, m && m.off < m.rp + 1 ? m.rp : 0); if (m) b.material.uniforms.es.value.set(...m.c); }
    if (CAST[id]) { const q = casts(id), u = b.material.uniforms; u.sa.value = BODY.sun.R / V.len(V.sub(E.pos.sun, E.pos[id])); u.sh.value.forEach((x, i) => q[i] ? x.set(...Eph.toLocal(O, q[i][0]), q[i][1]) : x.set(0, 0, 0, 0)); }
    if (id === 'saturn') { sat = pxs > .4; placeRing(b.position, r, ls, b.renderOrder + .5); }
    if (THIN[id] && pxs > 8) placeThin(id, b.position, r, ls, b.renderOrder + .5);
    // độ sáng biểu kiến
    let m = 99; if (id !== 'sun') { const rs = V.len(E.pos[id]) / AU, al = Math.acos(clamp(2 * phase(id) - 1, -1, 1)), ph = (Math.sin(al) + (Math.PI - al) * Math.cos(al)) / Math.PI; m = -26.74 + 5 * Math.log10(rs) - 2.5 * Math.log10(BODY[id].p * (BODY[id].R / l.d) ** 2 * Math.max(ph, 1e-5)); }
    if (BODY[id].H) { const t = Math.tan(Math.acos(clamp(2 * phase(id) - 1, -1, 1)) / 2); m = BODY[id].H + 5 * Math.log10(V.len(E.pos[id]) / AU * l.d / AU) - 2.5 * Math.log10(.76 * Math.exp(-3.33 * t ** .63) + .24 * Math.exp(-1.87 * t ** 1.22)); }      // tiểu hành tinh: công thức H–G
    if (BODY[id].comet) { skyComet(id, b, Math.max(starDim, .12), H); m = l.mag; if (l.by) for (const e of [b.coma, ...b.tail]) e.visible = false; } l.mag = m; const fade = 1 - sm(1.5, 5, pxs); tmpC.set(BODY[id].col).convertLinearToSRGB();
    da.position.setXYZ(i, ...l.u.map(x => x * SK)); da.mag.setX(i, id === 'sun' ? 99 : Math.min(BODY[id].H && S.sel === id && m < 6 ? m - 3.5 : m, 6.5));      // chấm Apophis đang chọn vẽ to hơn thật cho dễ thấy
    da.tint.setXYZ(i, tmpC.r * fade, tmpC.g * fade, tmpC.b * fade); if (id === 'sun' || fade <= 0 || l.by) da.position.setXYZ(i, 0, 0, 1e6);
  });
  if (S.at === 'saturn') { sat = true; placeRing(new THREE.Vector3(0, -SK, 0), SK, s.u, 44, true); }
  sring.visible = sat; for (const k in da) da[k].needsUpdate = true;
  dots.material.uniforms.px.value = px; dots.material.uniforms.dim.value = Math.max(starDim, .25);
  // quầng chói: to nhỏ theo góc nhìn của Mặt Trời (0,533° là khi nhìn từ Trái Đất), mờ dần khi zoom đủ thấy đĩa
  const illum = (AU / s.d) ** 2, spx = s.ang / S.fov * H, zx = LN ? 400 : spx, gs = Math.max(20 - 6 * sm(.3, .04, s.ang / .533) + 95 * Math.pow(s.ang / .533, .85), spx * 2.4) / H * 2 * Math.tan(S.fov * D / 2) * SK * .97;
  corona.visible = tot > 0 && (hide === 'moon' || hide === 'earth' || hide === 'jupiter' || hide === 'saturn' || hide === 'mars') && thickOf(c, air) < .9; const edge = [0, 0, 0];
  if (hide && sunK < .5) { const h = L[hide], w = V.sub(s.u, h.u), q = V.len(w) || 1, m = sm(.5, 0, sunK) * s.ang / 2 * D; for (let i = 0; i < 3; i++) edge[i] = w[i] / q * m * mS; }      // chỉ còn một mẩu Mặt Trời: chói ở đúng mép còn lộ
  if (corona.visible) {
    const ring = hide !== 'moon', o = ring ? L[hide] : s, p = ring ? s : L[hide], R = Math.tan(o.ang / 2 * D), w = v3(V.sub(p.u, o.u)).multiplyScalar(1 / R), z = v3(o.u).negate(), Y = ring ? v3(Eph.toLocal(O, Eph.frame(hide, E).n)) : new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), X = Y.clone().cross(z).normalize(), u = corona.material.uniforms; Y.crossVectors(z, X);
    corona.position.set(...o.u.map(x => x * SK)); corona.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, z)); corona.scale.set(8 * R * SK * mS, 8 * R * SK * mS * (ring && BODY[hide].flat || 1), 1); u.ring.value = ring ? 1 : 0; u.k.value = tot; u.m.value.set(w.dot(X), w.dot(Y), Math.tan(p.ang / 2 * D) / R); if (ring) u.m.value.multiplyScalar(1.6);
  }
  glare.position.set(...s.u.map((x, i) => (x + edge[i]) * SK * .97)); glare.quaternion.copy(cam.quaternion); glare.scale.setScalar(gs);
  const thick = air ? c.air[0] : 0; glare.material.uniforms.k.value = (sunK > 0 ? Math.max(sunK, .55 * sunK ** .25) : 0) * (1 - .72 * sm(20, 160, zx)) * (thick > .9 ? 0 : 1) * (thick > .1 ? clamp(s.ang / .533, .58, 1) ** 1.6 : 1); glare.visible = sunA > (ph ? -40 : -4);
  { const m = glare.material.uniforms.m.value; m.set(0, 0, 0, 0); dome.material.uniforms.sg.value = 1; if (bite && sunK > 0) {
    const q = bite * sm(320, 140, spx) * sm(45, 110, spx), w = v3(V.sub(L[hide].u, s.u)).multiplyScalar(mS).sub(v3(edge)), f = .97 * SK / gs, X = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Y = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    m.set(w.dot(X) * f, w.dot(Y) * f, L[hide].ang / 2 * D * mS * f, q * sm(.85, .5, sunK)); glare.material.uniforms.k.value *= 1 - .88 * q; dome.material.uniforms.sg.value = 1 - .85 * q; } }
  // Zoom vào Mặt Trời ở ngoài Trái Đất: như lắp kính lọc, bớt chói để thấy mặt sôi và vết đen
  { const F = S.at === 'earth' || thick > .9 ? 0 : sm(70, 220, spx); ball3.sun.material.uniforms.det.value = F; lens0 = 1 - .93 * F; glare.material.uniforms.k.value *= lens0; if (F) sunTick(!LITE); }
  // khí quyển
  const seen = sm(20, 160, zx) * sm(Math.cos(Math.min(1.4, S.fov * D * 1.3)), Math.cos(Math.min(1.2, S.fov * D * .8)), dir.x * s.u[0] + dir.y * s.u[1] + dir.z * s.u[2]) * (thick > .9 ? 0 : 1);      // zoom vào Mặt Trời thì hạ độ sáng như chỉnh máy ảnh, để thấy đĩa
  dome.material.uniforms.ex.value = 1 - .72 * seen; glare.material.uniforms.k.value *= (1 - .55 * seen) * (thick > .1 ? 1 : 1 + .3 * sm(.3, .04, s.ang / .533));      // ở rất xa, Mặt Trời là một điểm nhưng vẫn chói
  drawPlume(c.plume, sunA, s.u); drawJets(c.jets, sunA, s.u); drawSmoke(c.smoke, s.u); dome.visible = !!air; const lowS = 1 - sm(2, 22, sunA);
  if (air) { const u = dome.material.uniforms; u.Z.value.set(c.air[1]).convertLinearToSRGB(); u.H.value.set(c.air[2]).convertLinearToSRGB(); u.G.value.set(c.air[3]).convertLinearToSRGB(); u.L.value.set(...s.u); u.den.value = c.air[0]; u.sz.value = s.ang / .533; u.day.value = dayL; u.nt.value = night; u.amt.value = thick < .1 ? .55 : earth || c.cloud ? 1 : .86; u.ec.value = thick > .1 && sunA > -2 ? tot : 0; }
  if (thick > .9) {      // Sao Kim, Titan: ánh sáng lọt qua lớp dày, nắng càng thấp càng tối và càng ngả đỏ vì màu lam bị giữ lại nhiều nhất
    const h = Math.max(0, s.u[1]), b = .62 + .38 * sm(0, .75, h), w = 1 - sm(0, .5, h), u = dome.material.uniforms; for (const q of [u.Z, u.H, u.G]) { q.value.r *= b; q.value.g *= b * (1 - .1 * w); q.value.b *= b * (1 - .3 * w); }
  }
  dome.material.uniforms.ph.value = real ? 2 : earth ? 1 : 0; const face = real ? 1 / (1 + 2 * Math.max(0, dir.x * s.u[0] + dir.y * s.u[1] + dir.z * s.u[2]) ** 5 * sm(-12, 2, sunA)) : 1, RS = real ? farSky.now(S.at, s.u, (.015 + .985 * sunK ** .3) * face) : null; if (real) dome.material.uniforms.tq.value = RS.tau; if (real) dome.material.uniforms.nt.value = .3 * sm(-7, -17, sunA);      // nhìn về phía nắng thì ống kính khép bớt ball3.sun.material.uniforms.tone.value.set(1, 1, 1, 1);
  if (earth) {      // Trái Đất: màu trời, sương, nắng đều lấy từ bảng tán xạ
    const l = earthSky.air(s.u, .015 + .985 * sunK ** .3), m = Math.max(l[0], 1e-4), ca = Math.cos((S.az - s.az) * D); ES.sun.set(1, l[1] / m, l[2] / m); earthSky.probe(.035, ca * .85, ES.H); earthSky.probe(.75, ca * .5, ES.Z);
    ball3.sun.material.uniforms.tone.value.set(1, .35 + .65 * ES.sun.y, .12 + .88 * ES.sun.z, 1);
  }
  if (real) {      // nơi khác có không khí: H là chân trời phía lưng, S là chân trời phía Mặt Trời, M: màu ở giữa ngả về bên nào
    dome.material.uniforms.amt.value = 1; farSky.probe(.03, -1, AS.H); farSky.probe(.03, Math.cos(.5), AS.S); farSky.probe(.03, 0, AS.M); farSky.probe(.8, 0, AS.Z); const f = (AS.M.y - AS.H.y) / Math.max(.02, AS.S.y - AS.H.y); airU.fL.value.w = 0; airU.fn.value = clamp(-Math.log2(clamp(f, .002, .5)), 1, 9);
    ball3.sun.material.uniforms.tone.value.set(1, clamp(RS.dir[1] / Math.max(RS.dir[0], 1e-5), .3, 1), clamp(RS.dir[2] / Math.max(RS.dir[0], 1e-5), .2, 1), 1);
  }
  glare.material.uniforms.tint.value.set(1, .95, .86); if (air && thick > .1) { tmpC.set(c.air[3]).convertLinearToSRGB(); glare.material.uniforms.tint.value.lerp(new THREE.Vector3(tmpC.r, tmpC.g, tmpC.b), lowS * .7); }
  if (real) glare.material.uniforms.tint.value.set(...RS.glow.map(x => (x / Math.max(1e-9, ...RS.glow)) ** .6)); if (earth) glare.material.uniforms.tint.value.set(1, .3 + .66 * ES.sun.y, .1 + .78 * ES.sun.z);
  { const now = performance.now(), dt = Math.min(.1, (now - cldT) / 1000); cldT = now; const day = Math.floor(S.time / 864e5 + c.lon / 360), h = i => hsh(day, Math.round(c.lat * 9), i);      // mỗi ngày, mỗi nơi một kiểu mây; đêm, sự kiện thiên văn và khi zoom gần thì mây tan để thấy trời
    earthSky.clouds(gl, { L: s.u, k: !LN && earth && S.cld && !evClear ? sm(-11, -4, sunA) * sm(5, 18, S.fov) * sm(.6, 1, sunK) : 0, cover: .34 + .46 * h(91), cirrus: .3 + .7 * h(92), seed: [h(93) * 400, h(94) * 400], step: calm ? 0 : dt * .009 * (S.play ? clamp(+$('rate').value, 1, 25) : 1), key: day + S.at + c.lat, nt: night }); }
  if (!LN) meteors.tick(S.at === 'earth' && S.play ? { O, E, Eph, dark: starDim, rate: +$('rate').value, fov: S.fov, H } : null);
  gl.setRenderTarget(LN ? lnRT : null); gl.setClearColor(0x000000, 1); gl.clear(); if (on && !LN) under(); gl.render(sky, cam); gl.setScissorTest(false); if (LN) return gl.setRenderTarget(null);
  if (c.cloud) {
    if (air) { const u = dome.material.uniforms; airU.fc.value.copy(u.H.value).multiplyScalar(dayL + .05 * thick).lerp(u.G.value, .3 * lowS * sm(-.2, .1, sl)).multiplyScalar(u.amt.value); }
    if (real) { farSky.probe(.0015, Math.cos((S.az - s.az) * D) * .97, AS.H); airU.fc.value.setRGB(AS.H.x, AS.H.y, AS.H.z); } return drawClouds(c, air, s, illum, vis, lowS, RS);
  }
  // mặt đất
  { const b0 = me.tp * me.dist, sa = Math.sin(S.az * D), ca = Math.cos(S.az * D), dn = Math.min(0, S.alt) * D, wall = city ? me.y < 3 && cityD.solid : T.bld && ((x, z) => T.bld.hit(x, me.y + 1.6 - me.cb * Math.sin(dn), z)); let bm = city?.cars && b0 > 1 ? city.cars.clear(me.x, me.y + 1.7, me.z, -sa, ca, b0) : mouth?.top && b0 > .1 ? behind(b0) : b0, sh = me.sh;
    if (wall) for (let d = .4, c = Math.cos(dn); d < bm + .4; d += .2) if (wall(me.x - sa * d * c, me.z + ca * d * c)) { bm = Math.min(bm, Math.max(.05, d - .5)); break; }      // máy quay không xuyên nhà
    me.cb ??= b0; me.cb = bm < me.cb ? bm : Math.min(bm, me.cb + Math.max(7.2 * (me.dt || 0), (bm - me.cb) * .15)); const b = me.cb * Math.cos(dn); if (wall && sh > .01) for (let d = .1; d < sh + .6; d += .1) if (wall(me.x + ca * d, me.z + sa * d) || wall(me.x - sa * b + ca * d, me.z + ca * b + sa * d)) { sh = me.sh = Math.min(sh, Math.max(0, d - .4)); break; }      // bên phải vướng tường thì lệch ít lại
    const x = me.x - sa * b + ca * sh, z = me.z + ca * b + sa * sh, e = (.2 + .1 * sm(25, 75, -S.alt)) * me.sd * (1 - Math.min(1, me.tp * 5)); cam.position.set(x + Math.sin(me.yaw) * e, Math.max(me.y + 1.75 - .1 * me.tp - .45 * me.sd - me.cb * Math.sin(dn), me.tp > .05 ? T.H(x, z) + .7 : -1e9), z - Math.cos(me.yaw) * e); } cam.near = .25; cam.far = 120000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const lum = Math.pow(illum, .11); sunL.color.set(c.op ? '#ffffff' : '#fff6ea'); if (air) sunL.color.lerp(tmpC.set(c.air[3]), lowS * .45);
  sunL.intensity = (air ? 4.2 : 6.5) * (c.gain || 1) * (c.ice ? clamp(.36 / Math.max(.01, s.u[1]), .4, 1) : 1) * lum * vis * (thick > .99 ? .16 : thick > .9 ? .25 : 1); sunL.shadow.intensity = thick > .99 ? .7 : 1; sunL.shadow.radius = thick > .99 ? 9 : 1; sunL.position.set(...s.u.map(x => x * 400)); sunL.position.y = Math.max(sunL.position.y, c.tilt || ph ? -400 : 4); sunL.target.position.set(Math.round(me.x / 2) * 2, ph && me.up ? T.H(me.x, me.z) : me.y, Math.round(me.z / 2) * 2); if (moonL > .002) { sunL.color.set('#a9bfee'); sunL.intensity = .62 * moonL; sunL.position.set(...L.moon.u.map(x => x * 400)); sunL.position.y = Math.max(sunL.position.y, 4); }      // đêm có trăng: nguồn sáng chính là Mặt Trăng, sáng hơn thật để mắt thấy được trên màn hình
  if (on && moonL <= .002) sunL.intensity *= clamp(.31 / Math.max(.02, s.u[1]), .62, 2.1);      // nắng xiên thì mặt đất nhận ít sáng, mở ống kính to hơn
  sunD.value.set(...s.u); if (s.u[1] < .02 && !ph) sunD.value.y = -1; sunL.position.add(sunL.target.position); lookFar(on, s);
  if (shade.visible) { shade.scale.setScalar(c.thap ? .011 : 1); shade.position.copy(sunL.target.position).lerp(sunL.position, .75); shade.lookAt(sunL.position); }
  amb.color.set(air ? c.air[2] : c.hem?.[0] || '#b9c4d6'); if (air && thick < .1) amb.color.lerp(tmpC.set('#b9c4d6'), .7); amb.groundColor.set(c.hem?.[1] || c.g[0]); amb.intensity = .16 + (air ? dayL * thick * 1.6 * (c.am || 1) : 0) + (air ? 0 : .05 * vis) + (c.hat || 0) * vis + (city ? .22 * sm(4, -5, sunA) : 0); if (!city) amb.intensity *= 1 - .6 * night;      // đêm ở nơi vắng: mặt đất chỉ còn là bóng đen
  if (on && thick < .1) { amb.color.set('#747983'); if (air) amb.color.lerp(tmpC.set(c.air[2]), .35); amb.groundColor.set('#cdc6bd').multiplyScalar(1 + 1.4 * vis); amb.intensity = (.34 + 1.2 * vis) * (c.fill || 1); } else if (on) { if (thick > .9) amb.color.lerp(tmpC.set('#fff'), .3); amb.groundColor.set(c.g[1]).multiplyScalar(1.6); amb.intensity *= 1.75 * (c.fill || 1) * (.45 + .55 * dayL); sunL.intensity *= thick > .9 ? 2.4 : .86; }      // không có không khí: trời đen, chỗ khuất chỉ còn chút sáng hắt từ đất đá quanh đó
  if (real) {      // nắng chiếu thẳng, ánh sáng vòm trời và ánh hắt từ đất đều lấy từ bảng tán xạ, nên trời ngả màu nào thì đất ngả màu ấy
    const lm = v => .2126 * v[0] + .7152 * v[1] + .0722 * v[2], K = 2.5 * (c.gain || 1) * lum * RS.k * (.015 + .985 * sunK ** .3) * Math.sqrt(face), d = Math.max(lm(RS.dir), 1e-6), a = Math.max(lm(RS.sky), 1e-6), up = Math.max(0, s.u[1]) * vis;
    sunL.color.setRGB(...RS.dir.map(x => x / d)); sunL.intensity = K * d * vis; amb.color.setRGB(...RS.sky.map(x => x / a)); amb.groundColor.setRGB(...RS.sky.map((x, i) => (x + RS.dir[i] * up) / a * [.3, .17, .09][i])); amb.intensity = K * a * (c.fill || 1);
    const n = .2 * sm(0, -12, sunA); if (n) { amb.color.multiplyScalar(amb.intensity).add(tmpC.setRGB(.7 * n, .8 * n, n)); amb.intensity = 1; amb.groundColor.multiplyScalar(K * a); }      // đêm: chỉ còn ánh sao, đủ thấy dáng núi
  }
  if (soft) amb.groundColor.add(tmpC.copy(T.tint(me.x, me.z)).multiplyScalar(.55 * sunL.intensity * Math.max(0, s.u[1]) * here / Math.max(amb.intensity, .05)));      // đất đang có nắng thì hắt sáng ngược lên vách, đá và người, đất càng trắng hắt càng nhiều
  if (thick > .9) { const h = Math.max(0, s.u[1]), b = .62 + .38 * sm(0, .75, h), w = 1 - sm(0, .5, h); amb.intensity *= b; sunL.intensity *= b; amb.color.g *= 1 - .16 * w; amb.color.b *= 1 - .45 * w; }
  if (hide === 'earth' && tot > 0) { amb.color.lerp(tmpC.set('#ff5a2c'), .85 * tot); amb.intensity += .3 * tot; }      // Mặt Trăng nhuộm đỏ
  const p = L[c.focus]; parL.intensity = c.focus === 'sun' || p.alt < 0 ? 0 : Math.min(.55, .05 * p.ang ** .8 * phase(c.focus)) * (c.ve ? .16 : c.snow || c.nit || c.ti ? .4 : ph ? (.8 - .55 * here * sunK) * (ph.xa ? .3 : 1) : 1) * (c.focus === 'moon' ? .04 + .96 * moonK : 1); parL.color.set(BODY[c.focus].col); if (c.mw) parL.color.lerp(tmpC.setScalar(parL.color.g), .5); parL.position.set(...p.u.map(x => x * 100));
  if (ph && T) { const t = T.tint(me.x, me.z), k = 1.12 / Math.PI; airU.shA.value.copy(t).multiply(amb.color).multiplyScalar(k * amb.intensity); airU.shP.value.copy(t).multiply(parL.color).multiplyScalar(k * parL.intensity); airU.shD.value.set(...p.u); }      // đất khuất nắng sáng tới đâu, để bóng đá không tối hơn mức đó
  airU.fk.value = air && thick > .1 ? (c.haze ? 1 / c.haze : SITE[S.at].canyon ? 1 / 75000 : thick > .9 ? 1 / 5200 : thick > .6 ? 1 / 45000 : 1 / 30000) : 0;
  airU.fg.value.w = -1; if (air) { const u = dome.material.uniforms, g = u.G.value, tw = sm(-.28, .06, s.u[1]); airU.fc.value.copy(u.H.value).multiplyScalar(dayL + .05 * thick).multiplyScalar(u.amt.value); if (!earth) { airU.fg.value.set(g.r, g.g, g.b, (1 - sm(0, .38, s.u[1])) * .9 * tw); airU.fL.value.set(...s.u, thick > .9 ? .12 * tw : 0); airU.fn.value = real ? airU.fn.value : 7; if (real) { airU.fc.value.setRGB(AS.H.x, AS.H.y, AS.H.z); airU.fg.value.set(AS.S.x, AS.S.y, AS.S.z, 1); airU.fL.value.w = 0; } } airU.fc.value.r += .055 * night; airU.fc.value.g += .085 * night; airU.fc.value.b += .16 * night; if (earth) airU.fc.value.setRGB(Math.hypot(ES.H.x, .075 * night), Math.hypot(ES.H.y, .105 * night), Math.hypot(ES.H.z, .19 * night)); }
  if (earth && moonL > .002) amb.intensity += .1 * moonL;
  coast?.update(me.x, me.z, calm ? 0 : performance.now() / 1000 % 3600, sm(4, -5, sunA), S.fov, S.az * D);
  if (earth && moonL <= .002) { sunL.color.setRGB(1, .25 + .75 * ES.sun.y, .1 + .9 * ES.sun.z); tmpC.setRGB(.4 + .6 * ES.H.x, .4 + .6 * ES.H.y, .4 + .6 * ES.H.z); amb.color.lerp(tmpC, .7 * (1 - night)); if (c.dem === 'muine') { sunL.intensity *= .8; sunL.color.b = Math.min(1.2, sunL.color.b * (1 + .22 * dayL)); } }      // cát Mũi Né: ảnh vệ tinh vốn đã sáng và vàng, giảm để không bị cháy
  {      // kính mũ soi màu trời và mặt đất lúc này
    const V = man.vis, d = dome.material.uniforms, set = (o, r, g, b, k = 1) => o.value.setRGB(...[r, g, b].map(q => Math.pow(Math.max(0, q * k), 2.2)), THREE.LinearSRGBColorSpace);
    if (earth) { set(V.Z, ES.Z.x, ES.Z.y, ES.Z.z); set(V.H, ES.H.x, ES.H.y, ES.H.z); } else if (real) { set(V.Z, AS.Z.x, AS.Z.y, AS.Z.z); set(V.H, AS.H.x, AS.H.y, AS.H.z); } else if (air) { const z = d.Z.value, h = airU.fc.value; set(V.Z, z.r, z.g, z.b, dayL); set(V.H, h.r, h.g, h.b); } else { V.Z.value.setRGB(0, 0, 0); V.H.value.setRGB(0, 0, 0); }
    if (T) V.G.value.copy(T.tint(me.x, me.z)).multiplyScalar((sunL.intensity * Math.max(0, moonL > .002 ? L.moon.u[1] : s.u[1]) + amb.intensity) / Math.PI);
  }
  if (city) {
    const u = city.u, d = dome.material.uniforms; city.U.night.value = sm(4, -5, sunA); city.U.t.value = calm ? 0 : performance.now() / 1000 % 3600; u.Z.value.set(d.Z.value.r, d.Z.value.g, d.Z.value.b); u.H.value.set(d.H.value.r, d.H.value.g, d.H.value.b); u.L.value.set(...s.u); u.S.value.set(d.G.value.r, d.G.value.g, d.G.value.b).multiplyScalar(vis); u.day.value = air ? dayL : 0; u.k.value = air ? 1 : 0; if (earth) { const q = 1 / Math.max(dayL, .02); u.Z.value.copy(ES.Z).multiplyScalar(q); u.H.value.copy(ES.H).multiplyScalar(q); u.S.value.copy(ES.sun).multiplyScalar(vis); u.day.value = Math.max(dayL, .02); }
    { const p = earthSky.pano(); u.pano.value = p.t; u.ck.value = p.k; }
    if (moonL > .002) { u.L.value.set(...L.moon.u); u.S.value.copy(halo.material.uniforms.tint.value).multiplyScalar(moonL * .65); }
    city.shade(gl, moonL > .002 ? L.moon.u : s.u); city.reflect(gl, land, cam); gl.setClearColor(0x000000, 1);
  }
  { let k = 1; if (on) { const M = cam.matrixWorld.elements, f = Math.max(0, (M[8] * s.u[0] + M[10] * s.u[2]) / (Math.hypot(M[8], M[10]) || 1)), a = (amb.color.g + amb.groundColor.g) / 2 * amb.intensity; k = clamp((.78 / Math.max(.01, .255 * (sunL.intensity * f + a) * (c.ev || 1))) ** .95, .12, 1); } man.tone(k); }      // ống kính mở theo mặt đất sẫm nên áo trắng dễ cháy sáng: nắng càng chiếu thẳng vào lưng thì áo càng dịu lại
  man.nen.value = on ? 0 : soft ? sm(.3, 1.1, c.ev || 1) : 1; gl.clearDepth(); if (on || soft) { gl.toneMapping = THREE.CustomToneMapping; gl.toneMappingExposure = (c.ev || 1) * (soft && !real ? 1.35 : real ? 1 + .9 * sm(12, -3, sunA) : 1.55 - .55 * dayL); } gl.render(land, cam); gl.toneMapping = THREE.NoToneMapping;
}

/* ---------- Bản đồ hệ ---------- */
const PL = ['sun', ...Object.keys(LAND).filter(i => i !== 'sun')], mb = {}, toMap = p => { const r = V.len(p) / AU; if (!r) return new THREE.Vector3(); const ec = 23.4393 * D, y = p[1] * Math.cos(ec) + p[2] * Math.sin(ec), z = -p[1] * Math.sin(ec) + p[2] * Math.cos(ec), k = MAU / AU; return new THREE.Vector3(p[0] * k, z * k, -y * k); };
let mapReady = false;
// Kích thước mọi thiên thể đúng tỉ lệ với nhau, và cùng được phóng to 43 lần so với khoảng cách (Mặt Trời to 0,3 đơn vị)
const BIG = .3 / 695700, trueR = id => Math.max(BODY[id].R, 7) * BIG;      // vật nhỏ hơn 7 km thì vẽ như 7 km, nhỏ nữa thì card đồ họa tính không đủ chính xác
// Nhìn từ xa, hành tinh nhỏ hơn một điểm ảnh: luôn vẽ to ít nhất vài điểm ảnh, vật lớn thì chấm to hơn
function minSize(id, b) { const o = BODY[id]; if (o.craft) return; const m = (id === 'sun' ? 7 : o.par ? 1.5 : o.minor ? 1.8 : 1.8 + 3.2 * Math.sqrt(o.R / 71492)) * pxSize(b.position) / b.s0.x, k = Math.max(1, m); b.big = k > 1.3; b.scale.copy(b.s0).multiplyScalar(k); }
// mAt: thiên thể đang được xem gần, null là toàn hệ. mZ: vật ở giữa khung hình, là mAt hoặc một vệ tinh của nó
const ecl = v => { const c = Math.cos(23.4393 * D), s = Math.sin(23.4393 * D); return new THREE.Vector3(v[0], -v[1] * s + v[2] * c, -v[1] * c - v[2] * s); };
const YUP = new THREE.Vector3(0, 1, 0), mapR = {}, near = {}, target = new THREE.Vector3(), OVER = { earth: .76, mars: .55, jupiter: .72, saturn: .92, uranus: .8, neptune: .9, pluto: .7 };
const orbR = (par, d) => mapR[par] * (par === 'earth' ? .9 : 1.9) * Math.pow(d / BODY[par].R, .28);       // khoảng cách co lại, giữ đúng thứ tự gần xa. Mặt Trăng ở xa nên co thêm, để Trái Đất không quá nhỏ khi xem gần
const shown = id => !BODY[id].minor || id === S.mAt || (!S.mAt && S[BODY[id].comet ? 'comet' : BODY[id].craft ? 'craft' : BODY[id].ast ? 'ast' : 'dwarf']);
const own = id => !S.mAt || id === S.mAt || BODY[id].par === S.mAt;                // thuộc nhóm đang xem gần
const inMap = () => [...PL.filter(shown), ...(MOONS[S.mAt] || [])];               // mọi vật đang thấy và bấm được
// Vành đai: mỗi chấm là một thiên thể thật, quỹ đạo từ JPL Small-Body Database, card đồ họa tự tính vị trí theo thời gian.
// File .bin: 6 số thực 32 bit mỗi vật [a (AU), e, i, Ω, ω, M tại ngày Julius 2461396.5], góc bằng độ
const BELTS = {
  asteroids: { vi: 'Vành đai tiểu hành tinh', col: '#d9b98f', r: 2.75, side: -62, in: [1.75, 3.7], zin: 2, F: 3, z: 1, tint: [1, 1, 1], span: '2,1 – 3,3 AU', note: 'Nằm giữa Sao Hỏa và Sao Mộc. Mỗi chấm là một tiểu hành tinh thật, chỉ gồm các vật lớn trong số hơn một triệu vật đã biết.' },
  trojans: { vi: 'Nhóm Troy', col: '#b5d68a', r: 5.2, lead: 60, in: [4.8, 5.6], zin: 2, F: 4.5, z: 1, tint: [1.02, .9, .82], span: '4,8 – 5,6 AU', note: 'Hai nhóm tiểu hành tinh đi cùng quỹ đạo với Sao Mộc, một nhóm đi trước 60°, một nhóm đi sau 60°. Mỗi chấm là một vật thể thật.' },
  kuiper: { vi: 'Vành đai Kuiper', col: '#a5cdf2', r: 45, side: -38, in: [30.5, 50], zin: 1.4, F: 12, z: 1.3, tint: [.98, 1.12, 1.3], span: '30 – 50 AU', note: 'Vùng vật thể băng ngoài Sao Hải Vương, dày nhất ở khoảng 30–50 AU. Mỗi chấm là một vật thể thật đã được phát hiện. Chỗ thưa là do hướng đó khó quan sát, không hẳn vì ít vật thể.' }
};
const BELTV = `attribute vec3 o1,o2;uniform float t,px,s,warp;varying float f;const float R=.017453292;void main(){
  float a=o1.x,e=o1.y,i=o1.z*R,O=o2.x*R,w=o2.y*R,n=.9856076686/(a*sqrt(a)),M=mod(o2.z+mod(n*t,360.),360.)*R,E=M+e*sin(M);
  for(int k=0;k<7;k++)E-=(E-e*sin(E)-M)/(1.-e*cos(E));
  float x=a*(cos(E)-e),y=a*sqrt(1.-e*e)*sin(E),r=length(vec2(x,y)),u=atan(y,x)+w;
  vec3 p=vec3(cos(O)*cos(u)-sin(O)*sin(u)*cos(i),sin(O)*cos(u)+cos(O)*sin(u)*cos(i),sin(u)*sin(i))*1.5*r;p*=pow(1.5*pow(r,.38)/(1.5*r),warp);
  f=.55+.45*fract(sin(o2.z*91.7+a)*437.5);gl_PointSize=s*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,p.z,-p.y,1.);}`;
const BELTF = `uniform vec3 col;uniform float k;varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(col*f*k*(1.-r*r*.7),1.);}`;
// Đuôi sao chổi: hai dải luôn quay mặt về máy quay, đuôi khí thẳng (xanh) và đuôi bụi cong (vàng nhạt)
const TAILV = `uniform vec3 C,dir,bend;uniform float len;varying vec2 q;void main(){q=uv;float s=uv.x;vec3 p=C+dir*s*len+bend*s*s*len,d=normalize(dir+2.*s*bend),v=normalize(cross(d,cameraPosition-p));p+=v*(uv.y-.5)*(.035+.2*s)*(.35+len);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const TAILF = `uniform vec3 col;uniform float k;varying vec2 q;void main(){float y=1.-abs(q.y*2.-1.);gl_FragColor=vec4(col*k*pow(1.-q.x,1.7)*y*y*(1.+1.5*exp(-q.x*14.)),1.);}`;
const COMAF = `varying vec2 u;uniform float k;uniform vec3 tint;void main(){float r=length(u);gl_FragColor=vec4(tint*k*pow(max(1.-r,0.),3.),1.);}`;
// Biểu tượng vệ tinh (thân vàng, hai cánh pin xanh), luôn to 26 px để không lẫn với sao
let satT = null;
function satTex() {
  if (satT) return satT; const v = document.createElement('canvas'), q = v.getContext('2d'); v.width = v.height = 128; q.translate(64, 64); q.rotate(-.6); q.lineJoin = 'round';
  const r = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(x, y, w, h); q.strokeStyle = '#0b0a09'; q.lineWidth = 4; q.strokeRect(x, y, w, h); };
  r(-58, -4, 116, 8, '#c9c6bf'); for (const x of [-60, 24]) { r(x, -17, 36, 34, '#5b9be0'); q.strokeStyle = '#dcecff'; q.lineWidth = 2.5; q.beginPath(); for (const d of [12, 24]) { q.moveTo(x + d, -15); q.lineTo(x + d, 15); } q.moveTo(x + 2, 0); q.lineTo(x + 34, 0); q.stroke(); }
  r(-15, -21, 30, 42, '#f0b84a'); q.beginPath(); q.arc(0, -33, 15, 0, Math.PI); q.closePath(); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 4; q.strokeStyle = '#0b0a09'; q.stroke();
  satT = new THREE.CanvasTexture(v); satT.colorSpace = THREE.SRGBColorSpace; satT.anisotropy = 4; return satT;
}
function addIcon(b) { b.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: satTex(), depthWrite: false, transparent: true })); b.glow.renderOrder = 3; map.add(b.glow); }
const pxSize = p => mcam.position.distanceTo(p) * 2 * Math.tan(mcam.fov * D / 2) / innerHeight;      // một điểm ảnh rộng bao nhiêu ở chỗ p
const drawGlow = b => { b.glow.visible = b.visible; b.glow.position.copy(b.position); b.glow.scale.setScalar(26 * pxSize(b.position)); };
function addTail(b, scene = map, sky = false) {
  const g = new THREE.PlaneGeometry(1, 1, 24, 1), o = { depthTest: !sky, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
  b.tail = [[.45, .75, 1], [1, .88, .66]].map(c => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...o, uniforms: { C: { value: b.position }, dir: { value: new THREE.Vector3(1, 0, 0) }, bend: { value: new THREE.Vector3() }, len: { value: 1 }, k: { value: 1 }, col: { value: new THREE.Vector3(...c) } }, vertexShader: TAILV, fragmentShader: TAILF })); m.frustumCulled = false; m.renderOrder = sky ? 44 : 0; scene.add(m); return m; });
  b.coma = new THREE.Mesh(glare.geometry, new THREE.ShaderMaterial({ ...o, uniforms: { k: { value: 1 }, tint: { value: new THREE.Vector3(.75, .95, 1) } }, vertexShader: glare.material.vertexShader, fragmentShader: COMAF })); b.coma.renderOrder = sky ? 46 : 0; scene.add(b.coma);
}
const CMAG = { halley: 5, encke: 11, cg67p: 11, swift: 4.5, tempel: 9 };              // độ sáng ước tính khi cách cả Trái Đất và Mặt Trời 1 AU
const tailDeg = l => Math.atan(.26 * (l.tail || 0) * AU / l.d) / D;      // đuôi dài bao nhiêu độ trên trời. Nhân sao chổi chỉ vài km nên zoom theo đuôi, không theo nhân
function skyComet(id, b, dim, H) {
  if (!b.tail) addTail(b, sky, true); const l = L[id], sun = V.sub(E.pos[id], E.pos.sun), r = V.len(sun) / AU, on = 1 - sm(1.2, 5.5, r); l.tail = on;
  l.mag = CMAG[id] + 5 * Math.log10(l.d / AU) + 10 * Math.log10(r); const near = S.lock && S.sel === id || tw && S.sel === id ? sm(40, 8, S.fov / Math.max(1, tailDeg(l) / 8)) : 0, k = Math.max(clamp((11 - l.mag) / 9, .1, 1) * dim, .75 * near), deep = sm(.12, .6, S.fov / Math.max(.01, tailDeg(l)));      // near: đang zoom vào thì chỉnh sáng như máy ảnh; deep: zoom sâu hơn cả đuôi thì đuôi mờ đi, không che kín màn hình
  const dir = V.unit(sun), vel = V.sub(Eph.minorPos(id, E.t.tt + 2451546), E.pos[id]), vp = V.unit(V.sub(vel, V.mul(dir, V.dot(vel, dir)))), dl = v3(Eph.toLocal(O, dir)), vl = v3(Eph.toLocal(O, vp));
  b.tail.forEach((m, i) => { const u = m.material.uniforms; m.visible = on > .02; u.dir.value.copy(dl); u.bend.value.copy(vl).multiplyScalar(i ? -.4 : 0); u.len.value = (i ? .16 : .26) * on * AU / l.d * SK; u.k.value = (i ? .7 : .8) * on * k * deep; });
  const px = 2 * Math.tan(S.fov * D / 2) * SK / H; b.coma.visible = true; b.coma.position.copy(b.position); b.coma.quaternion.copy(cam.quaternion); b.coma.scale.setScalar(clamp(.0006 * on * AU / l.d * SK, px * (7 + 9 * on + 6 * near), px * 70)); b.coma.material.uniforms.k.value = (.5 + .8 * on) * Math.max(k, .3 * dim);
}
function drawTail(id, b) {
  const r = V.len(E.pos[id]) / AU, on = 1 - sm(1.2, 5.5, r), dir = b.position.clone().normalize();      // xa Mặt Trời quá khoảng 5 AU thì băng không bay hơi, không có đuôi
  const v = toMap(Eph.minorPos(id, E.t.tt + 2451546)).sub(b.position); v.addScaledVector(dir, -v.dot(dir)).normalize();
  b.tail.forEach((m, i) => { const u = m.material.uniforms; m.visible = b.visible && on > .02 && !S.home; u.dir.value.copy(dir); u.len.value = (i ? .75 : 1.15) * on; u.k.value = (i ? .55 : .7) * on; if (i) u.bend.value.copy(v).multiplyScalar(-.4); });
  b.coma.visible = b.visible && !S.home; b.coma.position.copy(b.position); b.coma.quaternion.copy(mcam.quaternion);      // trang mở đầu đứng sát nhân sao chổi, quầng khí sẽ che trắng màn hình
  b.coma.scale.setScalar(Math.max(.09 + .13 * on, 7 * pxSize(b.position))); b.coma.material.uniforms.k.value = .55 + .6 * on;
}
// Vành đai mảnh của Sao Mộc, Sao Thiên Vương, Sao Hải Vương: [bán kính trong, ngoài (tính theo bán kính hành tinh), độ đậm]
const THIN = {
  jupiter: { col: '#c9a184', b: [[1.29, 1.71, .05], [1.71, 1.806, .34], [1.806, 2.54, .035]] },
  uranus: { col: '#b9c3c9', b: [[1.632, 1.644, .3], [1.647, 1.657, .25], [1.662, 1.671, .25], [1.744, 1.757, .4], [1.78, 1.793, .4], [1.829, 1.84, .25], [1.858, 1.869, .3], [1.885, 1.896, .4], [1.991, 2.011, .85]] },
  neptune: { col: '#a9b4cc', b: [[1.65, 1.73, .07], [2.141, 2.156, .4], [2.156, 2.31, .06], [2.532, 2.55, .5]] }
};
function thinRing(id, scene = map) {
  const R = THIN[id], n = 2048, lo = R.b[0][0] - .02, hi = Math.max(...R.b.map(x => x[1])) + .02, d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const q = lo + (hi - lo) * (i + .5) / n; let k = 0; for (const [a, b, o] of R.b) { const w = b - a > .05 ? Math.min(.03, (b - a) * .3) : 0, f = w ? .62 + .2 * Math.sin(q * 611) * Math.sin(q * 173 + 2) + .18 * Math.sin(q * 1493 + 1) * Math.sin(q * 397) : 1; k = Math.max(k, o * f * sm(a - .003, a + .001 + w, q) * (1 - sm(b - .001 - w, b + .003, q))); } d.fill(k * 255, i * 4, i * 4 + 4); }
  const t = new THREE.DataTexture(d, n, 1); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: scene === map, uniforms: { k: { value: 1 }, tx: { value: t }, lo: { value: lo }, hi: { value: hi }, C: { value: new THREE.Vector3() }, L: { value: new THREE.Vector3() }, r: { value: 1 }, col: { value: new THREE.Color(R.col).convertLinearToSRGB() } },
    vertexShader: `varying vec3 w,o;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tx;uniform vec3 C,L,col;uniform float r,lo,hi,k;varying vec3 w,o;void main(){vec3 d=normalize(w-cameraPosition),c=C-cameraPosition;float b=dot(d,c),h=dot(c,c)-b*b,R=r*r*.9;if(h<R&&b>0.&&b-sqrt(R-h)<length(w-cameraPosition))discard;float a=k*texture2D(tx,vec2((length(o.xy)-lo)/(hi-lo),.5)).r;vec3 e=w-C;float s=dot(e,L),z=dot(e,e)-s*s;gl_FragColor=vec4(col*((s<0.&&z<r*r)?.08:1.),a);}` });
  const g = new THREE.Mesh(new THREE.RingGeometry(lo, hi, 256, 1), m); g.frustumCulled = false; scene.add(g); return g;
}
function addBelts() {
  for (const id in BELTS) {
    const B = BELTS[id], m = B.mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, px: { value: 1 }, s: { value: 2.2 }, warp: { value: 0 }, k: { value: 1 }, col: { value: new THREE.Color(B.col).convertLinearToSRGB() } }, vertexShader: BELTV, fragmentShader: BELTF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    fetch(`textures/${id}.bin`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
      B.data = new Float32Array(b); const d = new THREE.InterleavedBuffer(B.data, 6), g = new THREE.BufferGeometry();
      g.setAttribute('o1', new THREE.InterleavedBufferAttribute(d, 3, 0)); g.setAttribute('o2', new THREE.InterleavedBufferAttribute(d, 3, 3)); g.setDrawRange(0, d.count);
      map.add(Object.assign(new THREE.Points(g, m), { frustumCulled: false }));
    }).catch(e => console.warn('Không tải được vành đai', id, e));
    const b = B.tag = document.createElement('button'); b.textContent = B.vi; b.tabIndex = -1; b.className = 'off'; b.onclick = () => pick(id); $('tags').append(b);
    BODY[id] = { vi: B.vi, col: B.col, belt: true, R: 0 }; mb[id] = new THREE.Object3D(); mb[id].scale.setScalar(.013 * B.z);      // thêm sau khi các danh sách thiên thể đã lập xong, nên chỉ Bản đồ hệ biết
  }
}
// Xem gần vành đai: máy quay bám một vật thể thật, quanh nó là đá 3D
const BSEE = { mars: 2.5, jupiter: 4.8 };      // hai hành tinh nằm sát vành đai: xem gần chúng cũng thấy đá, số là độ phóng to thêm của đá vì máy quay đứng xa hơn
const beltT = () => E.t.tt + 2451545 - 2461396.5, beltV = new THREE.Vector3();
function beltSpot(id, v, off = 0) {          // chỗ đặt nhãn của vành đai, off: lệch đi bao nhiêu độ để tránh nhãn khác
  const B = BELTS[id], r = B.r * MAU; if (B.lead) { const j = mb.jupiter.position, q = Math.atan2(-j.z, j.x) + B.lead * D; return v.set(Math.cos(q) * r, 0, -Math.sin(q) * r); }
  const a = (S.mAz + B.side + off) * D; return v.set(Math.sin(a) * r, 0, Math.cos(a) * r);
}
function beltHit(x, y) {                     // con trỏ đang chỉ vào vành đai nào, ở điểm nào
  if (!S.belt || S.mAt || !mapReady) return null; const o = mcam.position, p = new THREE.Vector3(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(mcam).sub(o).normalize(); if (p.y > -1e-4) return null; p.multiplyScalar(-o.y / p.y).add(o); const au = Math.hypot(p.x, p.z) / MAU;
  for (const id in BELTS) { const B = BELTS[id]; if (!B.data || au < B.in[0] || au > B.in[1]) continue; if (B.lead) { const j = mb.jupiter.position, q = Math.abs(wrap((Math.atan2(-p.z, p.x) - Math.atan2(-j.z, j.x)) / D)); if (Math.abs(q - 60) > 22) continue; } return { id, p }; } return null;
}
function rockHit(x, y) {                     // đang ở trong vành đai: tảng đá gần con trỏ nhất
  const out = !!BSEE[S.mAt], B = out ? BELTS.asteroids : BELTS[S.mZ]; if (!B?.rocks || !S.belt) return null; let best = null, bd = out ? 12 : 22; const v = new THREE.Vector3(); for (const i of B.rocks.near) { if (i === B.i && !out) continue; beltAt(B.data, i, beltT(), v).project(mcam); const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); if (v.z < 1 && d < bd) { bd = d; best = i; } } return best;
}
function drawBelt() {
  for (const id in BELTS) {
    const B = BELTS[id], F = B.F, see = id === 'asteroids' && BSEE[S.mAt], on = S.mZ === id || see; if (B.rocks) B.rocks.g.visible = !!on && S.belt; if (!on || !B.data) continue; if (B.see !== S.mAt) { B.see = S.mAt; B.fresh = true; } const at = see ? beltV.copy(mb[S.mAt].position).setY(0).setLength(B.r * MAU) : beltAt(B.data, B.i, beltT(), mb[id].position);
    mb[id].scale.setScalar(.013 * B.z * F); if (!B.load) { B.load = true; loadRocks(THREE).then(k => { if (k) { B.rocks = makeBeltRocks(THREE, B.data, B.z, B.tint, k); map.add(B.rocks.g); B.fresh = true; } }); }
    if (B.rocks) { B.rocks.update(beltT(), performance.now(), at, see ? at : mcam.position, see ? -1 : B.i, B.fresh, see || F, see ? (innerWidth < 700 ? 600 : 1300) : 0, F); B.fresh = false; }
  }
}
// Mô hình tàu vũ trụ đã giản lược, hiện khi xem gần. Trục +z hướng về Mặt Trời (gần như trùng hướng Trái Đất)
let craftSun = null;
function craftModel(id) {
  const g = new THREE.Group(), M = (c, sh = 20) => new THREE.MeshPhongMaterial({ color: c, shininess: sh, side: THREE.DoubleSide, flatShading: true }), white = M('#e8e6e0'), dark = M('#4a4a50'), gold = M('#d9a441', 80), grey = M('#9a9aa2');
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const dish = R => { add(new THREE.LatheGeometry(Array.from({ length: 9 }, (_, i) => new THREE.Vector2(R * i / 8, R * .32 * (i / 8) ** 2)), 36), white, 0, 0, 0, Math.PI / 2); add(cyl(R * .1, R * .13, R * .08), grey, 0, 0, R * .5, Math.PI / 2); for (const a of [0, 2.1, 4.2]) { const o = add(cyl(.012, .012, R * .72, 5), grey, Math.cos(a) * R * .27, Math.sin(a) * R * .27, R * .37); o.quaternion.setFromUnitVectors(YUP, new THREE.Vector3(-Math.cos(a) * .55, -Math.sin(a) * .55, .42).normalize()); } };
  if (id === 'newhorizons') {
    dish(.62); add(cyl(.75, .75, .28, 3), gold, 0, 0, -.2, Math.PI / 2); add(cyl(.05, .05, .5, 6), grey, 0, .55, -.2); add(cyl(.11, .11, .8, 10), dark, 0, 1.05, -.2); for (let i = 0; i < 4; i++) add(box(.36, .7, .015), dark, 0, 1.05, -.2, 0, i * Math.PI / 4);
  } else {
    dish(1); add(cyl(.42, .42, .26, 10), dark, 0, 0, -.2, Math.PI / 2); add(cyl(.018, .018, 3.4, 5), grey, 1.95, 0, -.25, 0, 0, Math.PI / 2);        // cần đo từ trường
    add(cyl(.02, .02, 1, 5), grey, -.85, -.1, -.25, 0, 0, Math.PI / 2); for (let i = 0; i < 3; i++) add(cyl(.1, .1, .28, 10), dark, -1.1 - i * .31, -.1, -.25, 0, 0, Math.PI / 2);        // pin hạt nhân
    add(cyl(.02, .02, 1, 5), grey, 0, .85, -.25); add(box(.3, .25, .25), gold, 0, 1.35, -.25); for (const x of [-.4, .4]) add(cyl(.008, .008, 2.2, 4), grey, x * 1.4, -1.2, -.25, 0, 0, x);
  }
  if (id !== 'newhorizons') dressVoyager(THREE, g);
  g.scale.setScalar(.055); map.add(g); return g;
}
function drawCraft(id, b) {
  const on = S.mZ === id; b.mr = 0; b.visible = false; if (on && !b.model) b.model = craftModel(id); if (!b.model) return;
  if (!craftSun) { craftSun = new THREE.DirectionalLight('#fff', 3); map.add(craftSun, craftSun.target, new THREE.AmbientLight('#fff', .55)); }
  b.model.visible = on; if (!on) return; b.glow.visible = false; const k = Math.max(.055, 20 * pxSize(b.position)); b.model.scale.setScalar(k); b.mr = k * 1.36; b.model.position.copy(b.position); b.model.lookAt(0, 0, 0); craftSun.position.copy(b.position).negate();
}
let mv = null, back = null, clickT = 0;                   // back: góc nhìn toàn hệ trước khi zoom vào
function focus(id, at) {                    // at: điểm hoặc số thứ tự tảng đá, chỉ dùng cho vành đai
  const B = BELTS[id], near = B && S.mZ === id; if (B) { if (!B.data) return; S.belt || toggle('belt', 'bBelt'); B.i = typeof at === 'number' ? at : beltNear(B.data, beltT(), at || beltSpot(id, beltV), new THREE.Vector3()); beltAt(B.data, B.i, beltT(), mb[id].position); B.fresh = true; }
  const par = id && BODY[id].par; if (id && !back) back = [S.mAz, S.mEl, S.mD];
  if (!id && BODY[S.mSel].par) S.mSel = BODY[S.mSel].par; if (id) S.mSel = id; S.mAt = par || id; S.mZ = id;
  let far = back ? back[2] : MD0, az = back ? back[0] : S.mAz, el = back ? back[1] : S.mEl;
  if (B) { far = near ? Math.min(S.mD, .3 * B.z * B.F) : .3 * B.z * B.F; el = near ? S.mEl : 14; const p = mb[id].position, s = Math.atan2(-p.x, -p.z) / D; az = near ? S.mAz : s + (wrap(S.mAz - s) < 0 ? -55 : 55); }
  else if (id) {
    sharpen(id, true); if (par) sharpen(par, true); if (id === 'earth') sharpen('moon');
    const b = BODY[id], comet = b.comet && V.len(E.pos[id]) / AU < 5;
    far = MOONS[id] ? Math.max(...MOONS[id].filter(m => !BODY[m].craft).map(m => orbR(id, V.len(V.sub(E.pos[m], E.pos[id]))))) * 3.1 : comet ? 1.7 : b.comet ? .4 : b.craft ? .36 : mb[id].s0.x * 7;
    el = BSEE[id] ? 20 : MOONS[id] ? 35 : 20;
    if (id !== 'sun') { const p = mb[par || id].position, s = Math.atan2(-p.x, -p.z) / D, w = comet ? 80 : 64; az = s + (wrap(S.mAz - s) < 0 ? -w : w); }      // đứng về phía được Mặt Trời chiếu sáng
  }
  mv = { t: calm ? 1 : 0, from: target.clone(), a: Math.log(S.mD), b: Math.log(far), az: S.mAz, daz: wrap(az - S.mAz), el: S.mEl, del: el - S.mEl }; $('rate').value = id ? '3600' : '864000'; ui();
}
// Trang mở đầu: hành tinh to, lệch sang phải (màn dọc thì lên trên) để chừa chỗ cho chữ
const homeFit = id => { const W = innerWidth, H = innerHeight, small = W < 700, r = (small ? Math.min(W * .37, H * .172, (H - 400) * .39) : Math.min(H * .38, W * .215)) * (id === 'saturn' ? .84 : 1); return mb[id].s0.x * 1.207 * H / r / (W < 700 ? 1.35 : 1); };
// Toàn hệ ở trang mở đầu: quỹ đạo Sao Hải Vương rộng cỡ này so với màn hình, phần ngoài cùng tràn ra mép
const homeWide = () => { const W = innerWidth, H = innerHeight; return 5.47 * H / 2 / .414 / (W * (W < 700 ? .62 * 1.35 : .36)); }, WIDE_EL = 27;
const homeSee = id => !S.home || id === S.mZ || id === S.mAt || allK > 0 && !BODY[id].minor && !BODY[id].par;      // chỉ vẽ nơi đang chọn, để vật khác không lọt vào sau chữ
// Sao Thổ to bằng 84% Sao Mộc như ngoài đời thì vành đai sẽ nằm ngang sau tên, nên nghiêng máy quay cho vành vắt chéo lên phía trên
const ROLL = 21; let roll = 0, side = 0;      // side: 1 là đang dời Sao Thổ thêm sang phải
// Trái Đất: nghiêng máy quay cho hướng bắc thẳng lên trên, như trên bản đồ, thay vì để trục nghiêng 23 độ
const homeRoll = id => {
  if (id !== 'earth') return id === 'saturn' ? ROLL : GAS[id] ? 17 : 0;      // nơi có khí: nghiêng máy cho nắng tới từ trên bên trái, thấy được điểm sáng nhất và vùng sáng loang quanh nó
  const [az, el] = homeAim(id).map(x => x * D), n = ecl(Eph.frame('earth', E).n); return -Math.atan2(n.x * Math.cos(az) - n.z * Math.sin(az), n.y * Math.cos(el) - (n.x * Math.sin(az) + n.z * Math.cos(az)) * Math.sin(el)) / D;
};
const VN = [107, 16];      // kinh độ, vĩ độ nằm giữa quả cầu khi xem Trái Đất: miền Trung Việt Nam
const homeAim = id => {
  const p = mb[BODY[id].par || id].position, az = Math.atan2(-p.x, -p.z) / D + (id === 'earth' ? 62 : GAS[id] ? 34 : 67); if (id !== 'earth') return [az, id === 'saturn' ? 17 : GAS[id] ? -36 : 9];      // nơi có khí: nắng gần như từ sau lưng, trên cao, nên phần tối là vành lưỡi liềm ôm theo mép dưới bên phải

  const n = ecl(Eph.frame('earth', E).n), a = n.x * Math.sin(az * D) + n.z * Math.cos(az * D); return [az, (Math.atan2(n.y, a) - Math.acos(Math.sin(VN[1] * D) / Math.hypot(a, n.y))) / D];      // độ cao máy quay sao cho nhìn thẳng xuống vĩ độ đó, dù trục Trái Đất đang nghiêng phía nào
};      // góc nhìn đẹp: nắng chiếu chếch
// Chuyển nơi ở trang mở đầu: nơi cũ trôi ra khỏi màn hình theo chiều dọc, nơi mới trôi vào từ phía kia. Đổi cảnh đúng lúc màn hình trống; nền sao xoay bù (skyA) nên vẫn trôi liền một mạch
// allK: 1 là đang xem toàn hệ, 0 là xem riêng một nơi; quỹ đạo, vành đai và các hành tinh khác hiện dần theo nó. spin: tốc độ thời gian, 1 là 10 ngày mỗi giây. hotId: hành tinh đang được rê tới
let allK = 0, spin = 0, hotId = null; const ZOOM = 2.5;      // giây
// Bản đồ hệ đúng tỉ lệ thật, nhưng ở trang mở đầu thì co khoảng cách lại cho vừa màn hình. warp: 1 là co hẳn, 0 là đúng tỉ lệ; rời trang mở đầu thì các hành tinh giãn dần ra chỗ thật
let warp = 0; const homeSq = r => 1.5 * Math.pow(r, .38), warpV = (v, w = warp) => { const l = v.length(); return w && l ? v.multiplyScalar(Math.pow(homeSq(l / MAU) / l, w)) : v; };
// Cỡ hành tinh: xem riêng thì đúng tỉ lệ, xem toàn hệ thì vẽ to lên cho thấy
const wideR = id => (.084 + .182 * (BODY[id].R / 71492) ** .45);
function homeSize(id, b) {
  if (id === 'sun') { if (!S.home) minSize(id, b); return; } if (S.home) b.big = false; else minSize(id, b); if (BODY[id].minor) { if (S.home) b.scale.copy(b.s0); return; }
  const w = wideR(id); if (S.home) b.scale.setScalar(id === S.mZ || id === S.mAt ? b.s0.x * Math.pow(w / b.s0.x, allK) : w * Math.max(allK, .001)); else if (allK > 0) b.scale.setScalar(Math.max(b.scale.x, w * allK));
}
let trip = null, shiftY = 0, skyA = 0; const TRIP = { out: .4, in: 1, y: 1.2, az: 10, far: .2 };      // giây, giây, chiều cao màn hình, độ, lùi xa (log)
// Vừa vào trang mở đầu: đưa các hành tinh về bố cục co lại ngay, trước khi đặt máy quay
function homePlace() { warp = 1; for (const id of PL) warpV(mb[id].position.copy(toMap(E.pos[id]))); }
function homeCut(id) { spinReset(); focus(id); mv = null; for (const p in MOONS) near[p] = +(p === S.mAt); drawMoons(0); }
function homeShow(id, now) {
  if (!mapReady) drawMap(); homeDive = false; homeWarm(id); hotId = null; const all = id === 'all';
  if (trip && !now && (trip.zoom || all)) { trip.next = id; return; }      // đang bay dở: tới nơi rồi đi tiếp ngay
  if (trip?.out) { trip.id = id; return; }
  if (!now && !calm && (all || !S.mZ)) return zoomTrip(id);
  if (all) {
    trip = null; shiftY = 0; homePlace(); roll = 0; homeCut(null); allK = 1; S.mD = homeWide(); S.mEl = WIDE_EL; S.mAz = wideAz(); if (!now) return;
    homeOff = 1; if (!calm) mv = { t: 0, d: 3.2, out: 1, from: new THREE.Vector3(), a: Math.log(S.mD * 1.5), b: Math.log(S.mD), az: S.mAz - 40, daz: 40, el: WIDE_EL + 22, del: -22 }; return;
  }
  allK = 0;
  if (!now && !calm) { const o = Object.keys(SITE); trip = { id, out: true, t: 0, dir: o.indexOf(id) > o.indexOf(S.mZ) ? 1 : -1, y: shiftY, az: S.mAz, el: S.mEl, ro: roll, d: Math.log(S.mD) }; mv = null; return; }
  trip = null; shiftY = 0; homePlace(); roll = homeRoll(id); homeCut(id); const [az, el] = homeAim(id); S.mAz = az; S.mEl = el; S.mD = homeFit(id); if (!now) return;
  homeOff = 1; if (!calm) mv = { t: 0, d: 4.2, out: 1, from: mb[id].position.clone(), a: Math.log(S.mD) - .16, b: Math.log(S.mD), az: az + 114, daz: -114, el: el - 6, del: 6 };      // mở trang: bắt đầu ở phía đêm rồi vòng ra phía ngày, như một buổi bình minh
}
// Lùi từ một nơi ra toàn hệ, hoặc từ toàn hệ bay vào một nơi. Tâm nhìn dời theo đúng tỉ lệ zoom nên nơi đó không trượt khỏi khung hình
function zoomTrip(id) {
  const all = id === 'all'; if (all && !S.mZ) return; if (!all) { homeCut(id); for (const p of PL) mb[p].visible = homeSee(p); }
  camNorm(); mv = null; push = [0, 0]; trip = { zoom: 1, all, t: 0, from: target.clone(), p0: mb[S.mZ].position.clone(), a: Math.log(S.mD), az: S.mAz, az1: all ? S.mAz + wrap(wideAz() - S.mAz) : S.mAz + wrap(homeAim(id)[0] - S.mAz), el: S.mEl, ro: roll, k: allK };
}
function zoomCam() {
  const q = trip, p = mb[S.mZ].position, k = q.t < .5 ? 4 * q.t ** 3 : 1 - (2 - 2 * q.t) ** 3 / 2, D0 = Math.exp(q.a), D1 = q.all ? homeWide() : homeFit(S.mZ); S.mD = Math.exp(q.a + (Math.log(D1) - q.a) * k);
  const end = q.all ? new THREE.Vector3() : p, from = q.all ? q.from.clone().add(p).sub(q.p0) : q.from.clone(), w = Math.abs(D1 / D0 - 1) < .05 ? 1 - k : (D1 - S.mD) / (D1 - D0); target.copy(end).addScaledVector(from.sub(end), w);
  if (!q.all) q.az1 += wrap(homeAim(S.mZ)[0] - q.az1); S.mAz = q.az + (q.az1 - q.az) * k; S.mEl = q.el + ((q.all ? WIDE_EL : homeAim(S.mZ)[1]) - q.el) * k;
  roll = q.ro + ((q.all ? 0 : homeRoll(S.mZ)) - q.ro) * k;
  if (q.t < 1) return; const next = q.next; trip = null; if (q.all) homeCut(null); if (next && next !== (S.mZ || 'all')) homeShow(next);
}
// Góc nhìn toàn hệ: đứng đối diện nhóm hành tinh khổng lồ qua Mặt Trời, để chúng ở xa và quay mặt sáng về phía mình
const wideAz = () => { const m = new THREE.Vector3(); for (const id of ['jupiter', 'saturn', 'uranus', 'neptune']) m.add(mb[id].position.clone().normalize()); return Math.atan2(-m.x, -m.z) / D - 20; };
// Kéo để xoay nơi đang xem, kiểu Google Earth: chỗ dưới con trỏ đi theo tay. Kéo ngang thì quay quanh trục (spinX, độ), kéo dọc thì ngả cực lại gần hay ra xa (tipQ), nên hướng bắc trên màn hình không lệch.
// Tới gần cực thì chuyển dần sang lăn tự do theo tay, nên kéo qua cực rồi đi tiếp được. Hành tinh tự xoay còn máy quay và nắng đứng yên, xoay kiểu gì mặt đang xem cũng sáng.
// Chuột phải hoặc hai ngón (round) thì máy quay bay vòng quanh, xem được mọi phía kể cả mặt đêm; Toàn hệ thì kéo kiểu nào cũng là bay vòng quanh. push: tốc độ còn trôi sau khi thả tay, điểm ảnh mỗi giây, at: chỗ thả tay
let push = [0, 0], at = [0, 0], round = false, holding = false, spinX = 0, spinId = null, dragT = 0; const tipQ = new THREE.Quaternion();
function homeDrag(dx, dy, state, x, y, orbit) {
  const now = performance.now(); holding = state !== 'up';
  if (state === 'down') { push = [0, 0]; dragT = now; return; }
  if (state === 'up') { if (now - dragT > 70) push = [0, 0]; return; }      // dừng tay rồi mới thả thì không trôi
  if (round !== !!orbit) { round = !!orbit; push = [0, 0]; }
  const dt = clamp((now - dragT) / 1000, .004, .05); dragT = now; at = [x, y]; homeTurn(dx, dy); push = push.map((p, i) => p + (clamp([dx, dy][i] / dt, -2500, 2500) - p) * .4);
}
function homeTurn(dx, dy) {
  const id = S.mZ; if (id && !round) { spinId = id; const [spin, q] = roll3(id, mcam.quaternion, dx, dy, ...at); spinX += spin; tipQ.premultiply(q); return; }
  if (trip || homeDive) return; if (mv) { S.mAz = mv.az + mv.daz; S.mEl = mv.el + mv.del; mv = null; }
  const k = (innerWidth < 700 ? 300 : 500) / innerWidth; if (!id) { S.mAz -= dx * k * (Math.cos(S.mEl * D) < 0 ? -1 : 1); S.mEl = wrap(S.mEl + dy * k); return; }
  // Bay vòng quanh: tính xem hành tinh phải quay thế nào để đi theo tay, rồi cho máy quay đi ngược lại đúng như thế. Nhân nhanh lên để một lần kéo ngang màn hình là hơn một vòng
  const cam = camQ(), g = k * D * discR(id), [spin, q] = roll3(id, cam, dx * g, dy * g), axis = new THREE.Vector3(0, 1, 0).applyQuaternion(mb[id].quaternion); camSet(cam.premultiply(q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis, spin * D)).invert()));
}
const discR = id => mb[id].s0.x * 1.207 * innerHeight / S.mD / (innerWidth < 700 ? 1.35 : 1);      // bán kính trên màn hình, điểm ảnh
// Hướng máy quay viết bằng góc mAz, mEl, roll, và ngược lại
function camQ() { const a = S.mAz * D, e = S.mEl * D, x = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), z = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll * D)); }
function camSet(q) {
  const z = new THREE.Vector3(0, 0, 1).applyQuaternion(q), y = new THREE.Vector3(0, 1, 0).applyQuaternion(q), a = Math.atan2(z.x, z.z), x = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
  S.mAz += wrap(a / D - S.mAz); S.mEl = Math.asin(clamp(z.y, -1, 1)) / D; roll = Math.atan2(-y.dot(x), y.dot(z.clone().cross(x))) / D;
}
// Hành tinh phải quay thế nào để điểm (x, y) trên mặt nó đi theo (dx, dy): [độ quay quanh trục, phép lăn thêm]. Không cho x, y thì lấy điểm giữa. n: trục nhìn từ máy quay cam (x sang phải, y lên, z về phía người xem), up: hướng của trục trên màn hình
function roll3(id, cam, dx, dy, x, y) {
  const b = mb[id], r = discR(id), n = new THREE.Vector3(0, 1, 0).applyQuaternion(b.quaternion).applyQuaternion(cam.clone().invert()), h = Math.hypot(n.x, n.y), up = h > .001 ? [n.x / h, n.y / h] : [0, 1]; let px = 0, py = 0;
  if (x != null) { const c = tmpS.copy(b.position).project(mcam); px = (x - (c.x + 1) / 2 * innerWidth) / r; py = ((1 - c.y) / 2 * innerHeight - y) / r; const l = Math.hypot(px, py); if (l > .85) { px *= .85 / l; py *= .85 / l; } } const pz = Math.sqrt(1 - px * px - py * py);
  const ux = dx / r, uy = -dy / r, along = ux * up[0] + uy * up[1], cross = ux * up[1] - uy * up[0], sx = ux - along * up[0], sy = uy - along * up[1], vx = n.y * pz - n.z * py, vy = n.z * px - n.x * pz, own = smooth(.2, .5, h);      // own: 1 là quay quanh trục thật, 0 là lăn tự do
  const free = (1 - own) * cross, wx = -up[1] * along + up[0] * free, wy = up[0] * along + up[1] * free, w = Math.hypot(wx, wy), q = new THREE.Quaternion(); if (w > 1e-7) q.setFromAxisAngle(new THREE.Vector3(wx / w, wy / w, 0).applyQuaternion(cam), w / pz);
  return [own * (sx * vx + sy * vy) / Math.max(vx * vx + vy * vy, .3) / D, q];
}
// Đang nhìn từ phía bên kia cực thì ghi lại cùng góc nhìn đó theo cách thường, để các chuyển cảnh khác hiểu được
function camNorm() { S.mEl = wrap(S.mEl); if (Math.abs(S.mEl) > 90) { S.mAz += 180; S.mEl = Math.sign(S.mEl) * 180 - S.mEl; roll = wrap(roll + 180); } }
function spinBody(dt) {
  if (!spinId) return; const q = mb[spinId].quaternion;
  if (!S.home) { const k = Math.exp(-3 * dt); spinX = wrap(spinX) * k; tipQ.slerp(tmpQ.identity(), 1 - k); if (Math.abs(spinX) < .05 && tipQ.w > .99999) { spinReset(); return; } }
  q.multiply(tmpQ.setFromAxisAngle(YUP, spinX * D)).premultiply(tipQ);
}
const spinReset = () => { spinX = 0; spinId = null; tipQ.identity(); };
// Hành tinh nằm dưới con trỏ khi xem toàn hệ
function homeHit(x, y) {
  if (!S.home || S.mZ || trip) return null; let best = null, bd = 1e9; const v = new THREE.Vector3();
  for (const id in SITE) { if (BODY[id].par || BODY[id].minor) continue; v.copy(mb[id].position).project(mcam); const d = Math.hypot((v.x / 2 + .5) * innerWidth - x, (.5 - v.y / 2) * innerHeight - y), r = mb[id].scale.x / S.mD * innerHeight * 1.2; if (v.z < 1 && d < Math.max(22, r + 10) && d < bd) { bd = d; best = id; } }
  return best;
}
function tripStep(dt) {
  const wide = S.home && (trip?.zoom ? trip.all : !S.mZ); spin = calm ? 0 : spin + ((wide && !trip ? 1 : 0) - spin) * Math.min(1, dt * (wide ? 1.6 : 7)); if (!S.home) roll = calm || Math.abs(roll) < .01 ? 0 : roll * Math.exp(-3 * dt); if (!S.home) allK = calm ? 0 : allK < .002 ? 0 : allK * Math.exp(-2.5 * dt);
  if (S.home && !holding && push.some(p => p)) { homeTurn(push[0] * dt, push[1] * dt); const f = Math.exp(-3.5 * dt); push = push.map(p => p * f); if (push.every(p => Math.abs(p) < 3)) push = [0, 0]; }
  if (S.home && !S.mZ && !trip && !mv && !calm && !holding) S.mAz += dt * .7;      // toàn hệ xoay rất chậm
  if (trip?.zoom) { const q = trip; q.t = Math.min(1, q.t + dt * (q.next ? 2.2 : 1) / ZOOM); allK = q.k + ((q.all ? 1 : 0) - q.k) * (q.all ? smooth(.4, .95, q.t) : smooth(.05, .6, q.t)); return; }
  if (!trip) return; const q = trip; q.t = Math.min(1, q.t + dt / (q.out ? TRIP.out : TRIP.in));
  if (q.out) {
    const k = q.t * q.t; shiftY = q.y + (q.dir * TRIP.y - q.y) * k; S.mAz = q.az - TRIP.az * k; S.mD = Math.exp(q.d + TRIP.far * k); if (q.t < 1) return;
    const a = S.mAz; homeCut(q.id); [q.az, q.el2] = homeAim(q.id); q.el = q.el2 + clamp(wrap(q.el - q.el2), -25, 25); q.ro = homeRoll(q.id) + clamp(wrap(q.ro - homeRoll(q.id)), -35, 35); q.out = false; q.t = 0; skyA += wrap(q.az + TRIP.az - a) * D;
  }
  const r = (1 - q.t) ** 3; shiftY = -q.dir * TRIP.y * r; S.mAz = q.az + TRIP.az * r; S.mEl = q.el2 + (q.el - q.el2) * r; roll = homeRoll(q.id) + (q.ro - homeRoll(q.id)) * r; S.mD = homeFit(q.id) * Math.exp(TRIP.far * r); if (q.t >= 1) { trip = null; if (q.next) homeShow(q.next); }
}
// Tải trước ảnh nét của nơi này và mẹ của nó, để lúc tới nơi là đã nét
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function homeWarm(id) { if (id === 'all') return; sharpen(id, true); if (BODY[id].par) sharpen(BODY[id].par, true); }
// Bấm hạ cánh: máy quay lao thẳng xuống, màn "Đang hạ cánh" phủ lên giữa chừng
function dive(id) { homeDive = true; mv = { t: 0, d: 1.5, from: target.clone(), a: Math.log(S.mD), b: Math.log(mb[id].scale.x * 1.12), az: S.mAz, daz: 14, el: S.mEl, del: 0 }; }
let homeOff = 0, homeDive = false, tiltX = 0, tiltY = 0; const tilt = { x: 0, y: 0 };      // homeOff: 1 là hành tinh lệch sang bên, 0 là ở giữa; tilt: rê chuột thì góc nhìn nghiêng nhẹ theo
if (!calm) addEventListener('pointermove', e => { if (S.home && !holding && e.pointerType === 'mouse') { tilt.x = e.clientX / innerWidth * 2 - 1; tilt.y = e.clientY / innerHeight * 2 - 1; } });
// Đẩy nơi đang xem lên hoặc xuống shiftY lần chiều cao màn hình. Hành tinh mẹ ở xa hơn nên phải đẩy thêm, không thì nó hiện ra đột ngột lúc đổi cảnh
function shiftCam(e, a, dist) {
  const c = Math.cos(roll * D), s = Math.sin(roll * D), up = tmpS.set(-Math.sin(e) * Math.sin(a) * c - Math.cos(a) * s, Math.cos(e) * c, -Math.sin(e) * Math.cos(a) * c + Math.sin(a) * s), k = shiftY * 2 * Math.tan(mcam.fov * D / 2), par = BODY[S.mZ]?.par;
  if (par) { const p = mb[par].position, q = p.clone().sub(target), depth = dist - q.dot(new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a))); p.addScaledVector(up, k * Math.max(0, depth * 1.6 - dist)); }
  target.addScaledVector(up, -k * dist);
}
function moveCam(dt) {
  if (trip?.zoom) return zoomCam();
  const to = S.mZ ? mb[S.mZ].position : new THREE.Vector3();
  if (mv) { mv.t = Math.min(1, mv.t + dt / (mv.d || 1.1 + .13 * Math.abs(mv.b - mv.a))); const k = mv.out ? 1 - (1 - mv.t) ** 3 : mv.t * mv.t * (3 - 2 * mv.t), a = Math.exp(mv.a), b = Math.exp(mv.b); S.mD = Math.exp(mv.a + (mv.b - mv.a) * k); target.lerpVectors(mv.from, to, Math.abs(mv.b - mv.a) > 1 ? (S.mD - a) / (b - a) : k);      // phóng to nhiều thì tâm nhìn đi theo độ phóng, để đích không bị văng khỏi màn hình
    S.mAz = mv.az + mv.daz * k; S.mEl = mv.el + mv.del * k; if (mv.t >= 1) { mv = null; if (!S.mAt) back = null; } } else { target.copy(to); if (S.home && !homeDive && !trip) S.mD = S.mZ ? homeFit(S.mZ) : homeWide(); }
}
// Tự quay trên Bản đồ hệ: đúng trục và đúng kinh tuyến theo giờ đang xem, nên phía ngày và phía đêm khớp với thực tế
const DAYH = { sun: 609.12, mercury: 1407.5, venus: -5832.5, earth: 23.934, mars: 24.623, jupiter: 9.925, saturn: 10.656, uranus: -17.24, neptune: 15.966, pluto: 153.29 }, SPIN = 3;      // giờ mỗi vòng (âm: quay ngược); SPIN: tốc độ quay nhanh nhất được vẽ của Sao Mộc, radian mỗi giây
const spinH = id => DAYH[id] || BODY[id].spin || 69.8;
const tmpQ = new THREE.Quaternion(), XUP = new THREE.Vector3(1, 0, 0); let spinT = 0;
function trueTurn(b, id) { const f = Eph.spin(id, E) || Eph.frame(id, E); return b.quaternion.setFromRotationMatrix(tmpM.makeBasis(ecl(f.x), ecl(f.n), ecl(V.mul(f.y, -1)))); }
// Ở trang mở đầu, Trái Đất luôn quay phía Việt Nam ra trước và chỉ đung đưa nhẹ, thay vì theo giờ thật. Rời trang thì trôi về góc thật. Kéo để xoay vẫn đi vòng quanh được
let vnTurn = 0;
function faceVN(b, dt) {
  if (S.home && S.mZ === 'earth') {
    const [az, el] = homeAim('earth'), c = tmpS.set(Math.cos(el * D) * Math.sin(az * D), Math.sin(el * D), Math.cos(el * D) * Math.cos(az * D)).applyQuaternion(tmpQ.copy(b.quaternion).invert());
    vnTurn = wrap(Math.atan2(-c.z, c.x) / D - (VN[0] + (calm ? 0 : 4 * Math.sin(performance.now() / 9000))));      // kinh độ đang ở giữa mặt nhìn thấy
  } else vnTurn = Math.abs(vnTurn) < .05 ? 0 : vnTurn * Math.exp(-3 * dt);
  if (vnTurn) b.quaternion.multiply(tmpQ.setFromAxisAngle(YUP, vnTurn * D));
}
function turn(b, id, dt, dT) {
  const w = 2 * Math.PI / (spinH(id) * 36e5);
  // Tua quá nhanh thì hình nhấp nháy: khi đó mọi thiên thể cùng quay chậm lại theo một tỉ lệ, nên ai quay nhanh hơn ai vẫn đúng. Bớt nhanh hoặc dừng thì trôi về đúng góc thật
  const slow = S.play && dT ? Math.min(1, SPIN * dt / Math.abs(2 * Math.PI / (DAYH.jupiter * 36e5) * dT)) : 1;
  if (slow < 1) b.lag = (b.lag || 0) + (slow - 1) * w * dT; else b.lag = calm ? 0 : (b.lag || 0) * Math.exp(-5 * dt);
  b.lag = Math.atan2(Math.sin(b.lag), Math.cos(b.lag));
  trueTurn(b, id); if (id === 'venus') b.quaternion.multiply(tmpQ.setFromAxisAngle(XUP, Math.PI));      // ảnh radar Sao Kim lưu ngược cả bắc nam lẫn đông tây
  if (!DAYH[id] && !SITE[id]) { b.quaternion.multiply(tmpQ.setFromAxisAngle(YUP, S.time * w % (2 * Math.PI) + b.lag)); return; }      // tiểu hành tinh, hành tinh lùn không đáp được: chưa có mốc kinh tuyến, chỉ quay cho có
  if (Math.abs(b.lag) > 1e-4) b.quaternion.premultiply(tmpQ.setFromAxisAngle(ecl(Eph.frame(id, E).n), b.lag));
}
const tmpM = new THREE.Matrix4(), SOUTH = new THREE.Vector3(0, -1, 0), tmpS = new THREE.Vector3(), tmpV = new THREE.Vector3();
function drawMoons(dt) {
  for (const par in MOONS) {
    const on = S.mAt === par, hide = S.mAt && !on || mb[par].big && !(on && S.mZ !== par), p = mb[par].position, sun = p.clone().negate().normalize();
    near[par] = calm ? +on : (near[par] || 0) + (on - (near[par] || 0)) * Math.min(1, dt * 4); const k = (OVER[par] || 1) + (1 - (OVER[par] || 1)) * near[par];
    for (const id of MOONS[par]) {
      const b = mb[id], o = b.orbit; b.visible = !hide && homeSee(id); o.visible = !hide && S.orbit;      // đang bay thẳng tới một vệ tinh thì phải tính vị trí của nó dù hành tinh mẹ còn ở xa, không thì máy quay tới nhầm chỗ
      if (hide) { if (b.glow) b.glow.visible = false; if (b.model) b.model.visible = false; continue; }
      const rel = V.sub(E.pos[id], E.pos[par]), r = orbR(par, V.len(rel)) * k; let n = E.nrm[id];
      if (!n) { const g = Astronomy.GeoMoon(Astronomy.MakeTime(new Date(S.time + 432e5))); n = V.unit(V.cross(rel, [g.x, g.y, g.z])); }
      b.position.copy(ecl(V.unit(rel))).multiplyScalar(r).add(p); if (S.home) b.scale.copy(b.s0); else minSize(id, b); b.material.uniforms.L.value.copy(sun);
      if (par === 'uranus' || id === 'triton') b.quaternion.setFromUnitVectors(SOUTH, tmpS.copy(sun).addScaledVector(YUP, .45).normalize());      // cực nam quay về phía Mặt Trời như lúc Voyager 2 chụp, để thấy phần có ảnh thật; riêng nhóm này hướng quay chỉ là tượng trưng
      else if (!BODY[id].craft) trueTurn(b, id);      // vệ tinh khóa thủy triều: luôn quay một mặt về hành tinh mẹ
      o.position.copy(p); o.scale.setScalar(r); o.quaternion.setFromUnitVectors(YUP, ecl(n));
      o.material.opacity = id === S.mSel ? .9 : .13 + .37 * near[par];
    }
  }
}
function buildMap() {
  mapReady = true; const PER = { mercury: 88, venus: 225, earth: 365.3, mars: 687, jupiter: 4333, saturn: 10759, uranus: 30687, neptune: 60190, pluto: 90560 };
  for (const id of PL) {
    const b = mb[id] = ball(id, true); b.scale.setScalar(trueR(id)); map.add(b); if (BODY[id].comet) addTail(b); if (BODY[id].craft) { b.scale.setScalar(.018); addIcon(b); } mapR[id] = b.scale.x; if (id === 'haumea') b.scale.multiply(new THREE.Vector3(1.45, .65, 1.05));
    b.s0 = b.scale.clone(); if (id === 'sun') continue; const pts = [], n = 720, A = Astronomy;
    if (BODY[id].craft) { const t0 = CRAFT[id][0][0], t1 = CRAFT[id].at(-1)[0]; b.times = Array.from({ length: 1601 }, (_, i) => t0 + (t1 - t0) * (i / 1600) ** 2); for (const t of b.times) pts.push(toMap(Eph.craftAt(id, t).r)); }
    else if (BODY[id].minor) for (const p of Eph.minorOrbit(id, E.t.tt + 2451545).path(480)) pts.push(toMap(p));
    else for (let i = 0; i <= n; i++) { const v = A.HelioVector(BODY[id].eng, A.MakeTime(new Date(S.time + (i / n - .5) * PER[id] * 864e5))); pts.push(toMap([v.x * AU, v.y * AU, v.z * AU])); }
    map.add(b.path = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: BODY[id].col, transparent: true, opacity: .42 })));
    if (PER[id]) b.trail = makeTrail(THREE, map, id, BODY[id].col, (i, t) => { const v = A.HelioVector(BODY[i].eng, A.MakeTime(new Date(t))); return toMap([v.x * AU, v.y * AU, v.z * AU]); }, PER[id] < 1000 ? 64 : 12);
    if (PER[id]) {      // quỹ đạo và vệt cho trang mở đầu, khoảng cách co lại
      map.add(b.hpath = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p => warpV(p.clone(), 1))), new THREE.LineBasicMaterial({ color: BODY[id].col, transparent: true, opacity: 0 }))); b.hpath.visible = false;
      b.htrail = makeTrail(THREE, map, id, BODY[id].col, (i, t) => { const v = A.HelioVector(BODY[i].eng, A.MakeTime(new Date(t))); return warpV(toMap([v.x * AU, v.y * AU, v.z * AU]), 1); }, PER[id] < 1000 ? 64 : 12);
    }
  }
  const circle = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 181 }, (_, i) => new THREE.Vector3(Math.cos(i * 2 * D), 0, Math.sin(i * 2 * D))));
  for (const par in MOONS) for (const id of MOONS[par]) {
    const b = mb[id] = ball(id, true); b.scale.setScalar(trueR(id)); b.s0 = b.scale.clone(); b.material.uniforms.amb.value = BODY[id].craft ? 3 : .035;
    b.orbit = new THREE.Line(circle, new THREE.LineBasicMaterial({ color: BODY[id].col, transparent: true, depthWrite: false })); map.add(b, b.orbit); if (BODY[id].craft) addIcon(b);
  }
  addBelts(); for (const id in THIN) mb[id].thin = thinRing(id);
  const gw = mb.glow = sunCorona(NOISE); gw.scale.setScalar(1.5); map.add(gw); mb.ring = ring(true); map.add(mb.ring);      // hành tinh ở phía trước phải che được quầng sáng
  // Nền trời: sao Hipparcos đúng vị trí, luôn ở xa vô tận so với máy quay
  const mat = pmat(); mat.uniforms.t = { value: 0 }; mat.vertexShader = PMAP; mat.depthTest = true; mb.stars = new THREE.Group(); mb.stars.matrixAutoUpdate = false; mb.smat = mat; map.add(mb.stars);
  const back = o => { o.matrixAutoUpdate = true; o.scale.setScalar(.1); o.frustumCulled = false; mb.stars.add(o); return o; };
  const band = back(new THREE.Mesh(mw.geometry, mw.material.clone())); band.material.uniforms.map = mw.material.uniforms.map; band.material.uniforms.dim.value = .2; band.material.depthTest = true;      // để hành tinh che được nền trời
  band.renderOrder = -2;
  const addStars = o => { o.material = mat; back(o).renderOrder = -1; };
  addStars(new THREE.Points(stars.geometry)); faint.then(g => g && addStars(new THREE.Points(g)));
}
let mapT = 0;
function drawMap() {
  if (!mapReady) buildMap(); const now = performance.now(), dt = Math.min(.1, (now - mapT) / 1000) || 0; mapT = now; tripStep(dt); { const s = S.home && S.mZ === 'saturn' ? 1 : 0; side = calm ? s : side + (s - side) * Math.min(1, dt * 4); } mb.sun.visible = mb.glow.visible = !trip || !!trip.zoom; { const k = (trip?.zoom ? Math.max(.001, smooth(1.2, 5, mcam.position.length())) : 1) * (.35 + .65 * allK); if (S.home) { mb.sun.scale.setScalar(mapR.sun * k); mb.glow.scale.setScalar(1.5 * k); } }      // lướt sát Mặt Trời thì thu nó nhỏ lại, không thì thành quả cầu méo che hết chữ
  warp = S.home ? 1 : calm || warp < .002 ? 0 : warp * Math.exp(-2.5 * dt); if (!S.home && skyA) { skyA = wrap(skyA / D) * D * Math.exp(-3 * dt); if (Math.abs(skyA) < 1e-4) skyA = 0; }      // rời trang mở đầu thì nền sao xoay về đúng chỗ
  for (const id of PL) {
    const b = mb[id]; const real = toMap(E.pos[id]); warpV(b.position.copy(real)); homeSize(id, b); if (id === 'sun') { if (!S.home) mb.glow.scale.setScalar(5 * b.scale.x); turn(b, id, dt, S.time - spinT); continue; }
    b.material.uniforms.L.value.copy(b.position).negate().normalize(); b.material.uniforms.amb.value = BODY[id].craft ? 3 : BODY[id].comet && V.len(E.pos[id]) / AU < 5 ? .8 : .035; b.visible = shown(id) && homeSee(id); b.path.visible = b.visible && S.orbit; b.path.material.opacity = S.mAt ? (id === S.mAt ? .45 : .12) : id === S.mSel ? .95 : BODY[id].comet ? .16 : BODY[id].craft ? .4 : BODY[id].minor ? .24 : S.trail ? .26 : .5; if (warp) b.path.material.opacity *= 1 - warp; if (b.trail) b.trail(real, S.time, b.visible && S.trail && warp < 1, (S.mAt ? (id === S.mAt ? .6 : .2) : 1) * (1 - warp)); if (b.hpath) { b.hpath.visible = allK > 0; b.hpath.material.opacity = allK * (id === hotId ? .95 : .34); b.htrail(warpV(real.clone(), 1), S.time, allK > 0, allK); } if (b.tail) drawTail(id, b); if (id === 'cg67p' && S.mZ === id && !b.ask) { b.ask = true; dressComet(THREE, b); } if (BODY[id].ast && S.mZ === id && id !== 'apophis' && !b.ask) { b.ask = true; dressAsteroid(THREE, b, id); } if (b.glow) { drawGlow(b); drawCraft(id, b); const jd = E.t.tt + 2451545, i = b.times.findIndex(t => t > jd); b.path.geometry.setDrawRange(0, i < 0 ? Infinity : i); }
    turn(b, id, dt, S.time - spinT); if (id === 'earth') faceVN(b, dt);
  }
  spinT = S.time; drawMoons(dt); spinBody(dt); drawBelt(); moveCam(dt);      // vệ tinh phải có vị trí mới trước khi máy quay bám theo
  for (const id in BELTS) { const u = BELTS[id].mat.uniforms; u.t.value = E.t.tt + 2451545 - 2461396.5; u.px.value = gl.getPixelRatio(); u.warp.value = warp; u.s.value = id === 'asteroids' && BSEE[S.mAt] && !S.home ? 3.4 : 2.2; u.k.value = S.home ? allK * .3 : !S.belt ? 0 : S.mZ === id ? .5 : S.mAt ? (id !== 'asteroids' ? .2 : BSEE[S.mAt] ? 1 : .45) : id === 'kuiper' ? .42 : clamp(4 / S.mD, .035, .6);      // nhìn xa thì các chấm chồng lên nhau, phải giảm sáng
  }
  const port = innerWidth < 700 ? 1.35 : 1, W = innerWidth, H = innerHeight, mix = (a, b) => a + (b - a) * homeOff; homeOff = calm ? +!!S.home : homeOff + ((S.home && !homeDive ? 1 : 0) - homeOff) * Math.min(1, dt * 3.5); if (homeOff < .001) homeOff = 0; tiltX += (tilt.x - tiltX) * Math.min(1, dt * 3); tiltY += (tilt.y - tiltY) * Math.min(1, dt * 3);
  const e = (S.mEl + tiltY * 5 * homeOff) * D, a = (S.mAz - tiltX * 7 * homeOff) * D; mcam.near = Math.min(S.mD * .004, .3); mcam.far = 12000; mcam.aspect = innerWidth / innerHeight; if (shiftY) shiftCam(e, a, S.mD * port); mcam.position.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)).multiplyScalar(S.mD * port).add(target); mcam.up.set(-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)); mcam.lookAt(target); if (roll) mcam.rotateZ(roll * D); mcam.setViewOffset(innerWidth, innerHeight, mix(S.wide || port > 1 ? 0 : 60, port > 1 ? 0 : -W * (.27 + .04 * side)), mix(S.wide ? 0 : port > 1 ? H * .09 : 20, port > 1 ? H * .15 : H * .03), innerWidth, innerHeight); mcam.updateProjectionMatrix(); mcam.updateMatrixWorld(); sunTick(!LITE && !S.home && mb.sun.scale.x / mcam.position.distanceTo(mb.sun.position) > .12); mb.glow.aim(mb.sun, mcam);
  mb.stars.matrix.makeBasis(ecl([1, 0, 0]), ecl([0, 1, 0]), ecl([0, 0, 1])).scale(beltV.setScalar(50)).premultiply(tmpM.makeRotationY(skyA)).setPosition(mcam.position); mb.stars.matrixWorldNeedsUpdate = true; mb.smat.uniforms.px.value = gl.getPixelRatio(); mb.smat.uniforms.t.value = calm ? 0 : now / 1000 % 3600;
  for (const id in THIN) { const b = mb[id], g = b.thin, u = g.material.uniforms; g.visible = homeSee(id); g.position.copy(b.position); g.scale.copy(b.scale); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ecl(Eph.frame(id, E).n)); if (id === spinId) g.quaternion.premultiply(tipQ); u.C.value.copy(b.position); u.r.value = b.scale.x; u.L.value.copy(b.material.uniforms.L.value); }
  const r = mb.ring, s = mb.saturn; r.visible = homeSee('saturn'); r.position.copy(s.position); r.scale.copy(s.scale); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ecl(Eph.frame('saturn', E).n)); if (spinId === 'saturn') r.quaternion.premultiply(tipQ); Object.assign(r.material.uniforms.r, { value: s.scale.x }); r.material.uniforms.C.value.copy(s.position); r.material.uniforms.eye.value.copy(mcam.position); r.material.uniforms.L.value.copy(s.material.uniforms.L.value);
  gl.setClearColor(0x080605, 1); gl.clear(); gl.render(map, mcam);
  { const d = mb.sun.position.distanceTo(mcam.position), R = mb.sun.scale.x / d / Math.tan(mcam.fov * D / 2) / 2; glV.copy(mb.sun.position).project(mcam);
    // Hành tinh đang xem che Mặt Trời tới đâu thì ánh lóa giảm tới đó
    let seenSun = 1; for (const id of new Set([S.mZ, S.mAt])) { if (!id || id === 'sun') continue; const p = tmpS.copy(mb[id].position).sub(mcam.position), l = p.length(); if (l > d) continue; const sep = p.angleTo(tmpV.copy(mb.sun.position).sub(mcam.position)), rs = mb.sun.scale.x / d; seenSun = Math.min(seenSun, smooth(-rs, rs, sep - Math.asin(Math.min(1, mb[id].scale.x / l)))); }
    glow({ x: glV.x / 2 + .5, y: glV.y / 2 + .5, r: Math.max(R, .004) * 1.1, k: glV.z < 1 && mb.sun.visible ? seenSun * .2 * Math.min(1, .03 / R) ** 1.9 : 0, th: .4 }); }
}
const glow = makeGlow(gl), glV = new THREE.Vector3();
// Quầng sáng trên mặt đất: Mặt Trời nếu đang ở trong khung hình, và đèn thành phố ban đêm
function glowLand() {
  if (!L.sun) return; const night = moonG > .005, s = night ? L.moon : L.sun; const f = s.u[0] * -cam.matrixWorld.elements[8] + s.u[1] * -cam.matrixWorld.elements[9] + s.u[2] * -cam.matrixWorld.elements[10]; glV.set(...s.u).multiplyScalar(SK).add(cam.position).project(cam); const u = glare.material.uniforms, far = night ? 0 : sm(.3, .04, s.ang / .533);      // far: Mặt Trời ở rất xa thì quầng cũng thu nhỏ, để còn là một chấm chói
  glow({ x: glV.x / 2 + .5, y: glV.y / 2 + .5, r: Math.max(s.ang * .75 / S.fov, .014 - .0095 * far), k: f <= 0 ? 0 : night ? .16 * moonG : glare.visible ? clamp(u.k.value, 0, 1.2) * (1 - .35 * far) * lens0 : 0, th: night ? .5 : .85, tint: (night ? halo.material.uniforms : u).tint.value, lamp: city ? 1.5 * city.U.night.value * sm(6, 25, S.fov) : 0 });
  const air = S.air ? SITE[S.at].air?.[0] || 0 : 0; if (night || !relOn() || air > .1 || !glare.visible || sunK <= 0) return;
  const m = cam.matrixWorld.elements, x = s.u[0] * m[0] + s.u[1] * m[1] + s.u[2] * m[2], y = s.u[0] * m[4] + s.u[1] * m[5] + s.u[2] * m[6], q = Math.hypot(x, y) || 1, e = Math.min(cam.aspect / 2 / Math.max(Math.abs(x / q), 1e-4), .5 / Math.max(Math.abs(y / q), 1e-4)), out = Math.acos(clamp(f, -1, 1)) / D - Math.atan(2 * e * Math.tan(cam.fov * D / 2)) / D;      // out: Mặt Trời ở ngoài mép khung hình bao nhiêu độ
  glow.veil(.5 + x / q * (e + .55) / cam.aspect, .5 + y / q * (e + .55), .62 * (1 - .75 * far) * sunK * sm(0, 12, out) * sm(110, 30, out) * sm(-.3, 2, s.alt), u.tint.value, .55);
}

/* ---------- Nhãn, danh sách, thẻ thông tin ---------- */
const tagName = id => BODY[id].vi.replace('Sao chổi ', '');
// Vật có hình nằm ngay dưới con trỏ. Nhãn tên hay đè lên hành tinh bên cạnh, nên bấm trúng hình thì ưu tiên hình
function discAt(x, y) {
  let best = null, bz = Infinity; const v = new THREE.Vector3(); for (const id of inMap()) {
    v.copy(mb[id].position); const z = mcam.position.distanceTo(v), R = Math.max(7, mb[id].scale.x / z * innerHeight * 1.207 + 2); v.project(mcam);
    if (v.z < 1 && z < bz && Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y) < R) { best = id; bz = z; }
  } return best;
}
let footH = 190; const tags = {}; for (const id of IDS) { const b = document.createElement('button'); b.textContent = tagName(id); if (BODY[id].comet) b.style.color = '#a9e3ea'; else if (BODY[id].minor) b.style.color = '#c3cad6'; b.onclick = e => pick(e.detail && S.view === 'map' && discAt(e.clientX, e.clientY) || id, true); b.tabIndex = -1; b.className = 'off'; $('tags').append(b); tags[id] = b; }
// Nhãn tên trôi theo từng phần nhỏ của điểm ảnh khi thiên thể đang chạy, dừng thời gian và đứng yên hẳn mới chỉnh về đúng điểm ảnh cho chữ nét. Ẩn hiện thì mờ dần
const tagW = b => b.w ||= b.offsetWidth; document.fonts?.ready.then(() => { for (const b of $('tags').children) b.w = 0; });
const tagOff = b => { if (b.show) { b.show = false; b.classList.add('off'); } };
function tagPut(b, x, y) {
  b.still = !S.play && Math.hypot(x - b.x, y - b.y) < .002 ? (b.still || 0) + 1 : 0; b.x = x; b.y = y; const sharp = b.still > 15, t = `translate(${sharp ? Math.round(x) : x.toFixed(2)}px,${sharp ? Math.round(y) : y.toFixed(2)}px)`;
  if (t !== b.t) b.style.transform = b.t = t; if (!b.show) { b.show = true; b.classList.remove('off'); }
}
function drawTags() {
  const W = innerWidth, H = innerHeight, mp = S.view === 'map', used = !mp && LZ.id ? [0, 24, 48, 72, 96, 120, 144, 168, 192].filter(y => y < LZ.d + 40).map(y => [LZ.x + LZ.d / 2, LZ.y + y, LZ.d]) : [], ids = mp ? [...inMap()].sort((a, b) => (b === S.mSel) - (a === S.mSel) || own(b) - own(a) || !!tags[b].show - !!tags[a].show || (S.mAt ? BODY[b].R - BODY[a].R : 0)) : Object.keys(L).sort((a, b) => (b === S.sel) - (a === S.sel) || L[b].ang - L[a].ang), v = new THREE.Vector3();
  const seen = new Set(), gone = () => { for (const b of $('tags').children) if (!seen.has(b)) tagOff(b); }; if (!S.tag) return gone();
  for (const id of ids) {
    let off = 14; if (mp) { v.copy(mb[id].position); off += (mb[id].mr || (BODY[id].craft ? 13 * pxSize(v) : mb[id].scale.x)) / mcam.position.distanceTo(v) * H * 1.207; v.project(mcam); if (v.z > 1) continue; } else { const l = L[id]; const z = L[S.sel]; if (l.by || nho(l) < dip(l.u) - .3 || z && id !== S.sel && l.ang > .3 * z.ang && z.ang / S.fov * H > 30 && Math.acos(clamp(V.dot(l.u, z.u), -1, 1)) / D < .7 * (l.ang + z.ang) || BODY[id].minor && id !== S.sel && !(l.tail > .05)) continue; v.set(...l.u).applyMatrix4(cam.matrixWorldInverse.clone().setPosition(0, 0, 0)); if (v.z > 0) continue; v.applyMatrix4(cam.projectionMatrix); off += (l.g || 1) * l.ang / S.fov * H / 2; const h = l.ang > 3 && dip(l.u); if (l.ang > 3 && h > l.alt - l.ang / 2) { const k = Math.cos(h * D) / Math.hypot(l.u[0], l.u[2]), q = new THREE.Vector3(l.u[0] * k, Math.sin(h * D), l.u[2] * k).applyMatrix4(cam.matrixWorldInverse.clone().setPosition(0, 0, 0)).applyMatrix4(cam.projectionMatrix); off = 14 + (v.y - q.y) / 2 * H; } }
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; if (x < 0 || x > W || y < 0 || y > H) continue; const ty = mp ? y + off : Math.min(y + off, Math.max(W < 641 ? H * .62 : H - footH - 34, y + 14));      // hình to quá thì nhãn dừng ngay trên thanh dưới
    // Nhãn đang hiện thì cho chạm nhẹ, đang ẩn thì phải thoáng hẳn mới hiện lại, để khỏi chớp tắt ở ranh giới
    const b = tags[id], w = tagW(b), g = b.show ? -5 : 9; if (used.some(u => Math.abs(u[0] - x) < (u[2] + w) / 2 + g && Math.abs(u[1] - ty) < 24 + g / 2)) continue; used.push([x, ty, w]); if (!mp && L[id].g > 1) used.push([x, y - 8, 50]);      // không để nhãn khác đè lên chỗ đang bị che
    seen.add(b); b.classList.toggle('on', id === (mp ? S.mSel : S.sel)); b.classList.toggle('low', mp && !own(id)); tagPut(b, x - w / 2, ty);
  }
  if (mp && S.belt) for (const id in BELTS) {                  // tên vành đai: thử phía gần máy quay trước, vướng nhãn khác thì dời dọc theo vành đai
    if (S.mAt && (id !== 'asteroids' || !BSEE[S.mAt])) continue; const B = BELTS[id]; if (B.r * MAU / S.mD < .06) continue; const w = tagW(B.tag), free = o => { beltSpot(id, v, o).project(mcam); x = (v.x + 1) / 2 * W; y = (1 - v.y) / 2 * H; return v.z < 1 && x > w / 2 && x < W - w / 2 && y > 60 && y < H - footH - 20 && !used.some(u => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] + 12 - y) < 25); };
    let x, y, ok = free(B.off || 0); for (let k = 0; !ok && k < (B.lead ? 1 : 60); k++) { const o = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6; if (ok = free(o)) B.off = o; } if (!ok) continue;
    B.at = B.tag.show ? B.at + ((B.off || 0) - B.at) * .08 : B.off || 0; free(B.at); used.push([x, y - 12, w]); seen.add(B.tag); B.tag.style.color = B.col; tagPut(B.tag, x - w / 2, y - 12);
  }
  gone();
}
let chips = '';
function drawList() {
  const ids = Object.keys(L).filter(i => L[i].ang > .00001 || BODY[i].eng || BODY[i].minor).sort((a, b) => L[b].ang - L[a].ang).sort((a, b) => (b === 'sun') - (a === 'sun') || (BODY[a].minor || 0) - (BODY[b].minor || 0)).filter(i => BODY[i].eng || BODY[i].minor || i === 'sun' || BODY[i].par === S.at || BODY[i].par === BODY[S.at].par || L[i].ang > .002);
  const lo = Object.fromEntries(ids.map(i => [i, nho(L[i]) < dip(L[i].u) ? 'ở dưới chân trời' : L[i].by ? 'bị ' + BODY[L[i].by].vi + ' che' : ''])), k = ids.map(i => i + lo[i]).join() + S.sel; if (k === chips) return; chips = k; const box = $('timL'), y = box.scrollTop, had = box.contains(document.activeElement), el = (tag, t) => { const e = document.createElement(tag); e.textContent = t; return e; };
  const item = i => { const b = el('button', BODY[i].vi); b.style.setProperty('--c', BODY[i].col); b.className = (lo[i] ? 'low ' : '') + (i === S.sel ? 'on' : ''); if (lo[i]) b.title = 'Đang ' + lo[i]; b.dataset.id = i; b.onclick = () => { pick(i, true); picker(false); }; return b; };
  box.replaceChildren(...[['Đang ở trên trời', ''], ['Đang bị che', 'bị'], ['Dưới chân trời', 'ở']].flatMap(([t, q]) => { const a = ids.filter(i => q ? lo[i].startsWith(q) : !lo[i]); return a.length ? [el('h3', t), ...a.map(item)] : []; })); sift(); box.scrollTop = y; if (had) box.querySelector('.on')?.focus();
}
// Trên bản đồ: mọi thiên thể, xếp theo nhóm. Vật đang bị tắt trong bảng Hiển thị thì bật lại lớp đó
function mapList() {
  chips = ''; const alone = Object.keys(BODY).filter(i => BODY[i].minor && !BODY[i].par && !BELTS[i]), layer = b => b.craft ? 'craft' : b.comet ? 'comet' : b.ast ? 'ast' : 'dwarf', of = k => alone.filter(i => layer(BODY[i]) === k);
  const go = id => { const b = BODY[id], k = b.minor && !b.par && !BELTS[id] && layer(b); if (k && !S[k]) $('b' + k[0].toUpperCase() + k.slice(1)).click(); noCard = null; picker(false); focus(id); };
  const item = i => { const e = document.createElement('button'), b = BODY[i] || BELTS[i]; e.textContent = b.vi; e.style.setProperty('--c', b.col); e.classList.toggle('on', i === S.mSel); e.dataset.id = i; e.onclick = () => go(i); return e; };
  $('timL').replaceChildren(...[['Mặt Trời và hành tinh', PL.filter(i => !BODY[i].minor && i !== 'pluto')], ['Hành tinh lùn', ['pluto', ...of('dwarf')]], ...Object.keys(MOONS).map(p => ['Vệ tinh của ' + BODY[p].vi, MOONS[p].filter(i => !BODY[i].craft)]), ['Tiểu hành tinh', of('ast')], ['Sao chổi', of('comet')], ['Vành đai', Object.keys(BELTS)], ['Tàu vũ trụ', Object.keys(BODY).filter(i => BODY[i].craft)]].flatMap(([t, a]) => { if (!a.length) return []; const h = document.createElement('h3'); h.textContent = t; return [h, ...a.map(item)]; }));
}
// Ô tìm trong danh sách: không cần gõ dấu, tên tiếng Anh cũng ra (theo mã của thiên thể). Không tên nào khớp thì tìm theo nhóm, ví dụ "vệ tinh sao thổ"
const words = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const kind = i => { const b = BODY[i]; return !b ? 'vành đai' : b.craft ? 'tàu vũ trụ' : b.par ? 'vệ tinh mặt trăng của ' + BODY[b.par].vi : b.comet ? 'sao chổi' : b.ast ? 'tiểu hành tinh' : b.minor || i === 'pluto' ? 'hành tinh lùn' : i === 'sun' ? '' : 'hành tinh'; };
function sift() {
  const q = words($('tim').value), all = [...$('timL').querySelectorAll('button')], name = i => (BODY[i] || BELTS[i]).vi, fit = f => all.filter(b => { const w = f(b.dataset.id).map(words); return q.every(x => w.some(a => a.some(y => y.startsWith(x)) || a.join('').startsWith(x))); });
  let a = fit(i => [name(i), i]); if (!a.length) a = fit(i => [kind(i)]); if (!a.length) a = fit(i => [name(i), i, kind(i)]); const top = q.length ? a.find(b => words(name(b.dataset.id)).join() === q.join() || b.dataset.id === q.join('')) || a[0] : null;
  let h = null; for (const e of $('timL').children) if (e.tagName === 'H3') { h = e; h.hidden = true; } else { e.hidden = !a.includes(e); e.classList.toggle('hit', e === top); if (!e.hidden && h) h.hidden = false; }
  $('timN').hidden = a.length > 0; $('timN').textContent = a.length ? '' : S.view === 'map' ? 'Không có thiên thể nào tên như vậy.' : 'Danh sách ở đây không có tên này. Thử tìm trong bản đồ.'; return top;
}
// Bấm vào tên trên thẻ thì xổ danh sách để chọn thiên thể khác
const picker = v => { if (v) { $('tim').value = ''; S.view === 'map' ? mapList() : 0; sift(); } else $('tim').blur(); $('card').classList.toggle('pick', v); $('cN').setAttribute('aria-expanded', v); if (v) { $('list').querySelector('.on')?.scrollIntoView({ block: 'center' }); if (!matchMedia('(pointer:coarse)').matches) $('tim').focus({ preventScroll: true }); } };      // màn hình cảm ứng thì đợi bấm vào ô tìm, để bàn phím không che danh sách
const rows = a => a.map(([k, v, c]) => `<dt class="${c || ''}">${k}</dt><dd class="${c || ''}">${v}</dd>`).join('');
function minorRows(id) {
  const o = Eph.minorOrbit(id, E.t.tt + 2451545), day = new Date((o.next - 2440587.5) * 864e5), y = day.getFullYear();
  const k = BODY[id].ast ? 2 : 1; return [['Một vòng', num(o.years, o.years < 10 ? 1 : 0) + ' năm'], ...(BODY[id].spin ? [['Tự quay một vòng', num(BODY[id].spin, 1) + ' giờ']] : []), ['Gần / xa nhất', num(o.q, k) + ' / ' + num(o.Q, k) + ' AU'], ['Lần tới gần nhất', BODY[id].comet && y < 2100 ? 'tháng ' + (day.getMonth() + 1) + '/' + y : 'năm ' + y]];
}
function craftRows(id) {
  const far = V.len(V.sub(E.pos[id], E.pos.earth)), s = far / 299792.458, c = Eph.craftAt(id, E.t.tt + 2451545);
  return [...(BODY[id].par ? [] : [['Tốc độ', num(V.len(c.v) / 86400, 1) + ' km/s']]), ['Tín hiệu tới Trái Đất', s < 60 ? num(s, 1) + ' giây' : s < 7200 ? num(s / 60) + ' phút' : num(s / 3600, 1) + ' giờ']];
}
const heat = makeTemp({ Eph, BODY, V, AU }), heatRow = id => { const t = heat.whole(id, SITE[id], S.time, E); return t ? [t] : []; };
let cardAt = '';
let noCard = null;      // sự kiện chỉ ngắm trời thì không hiện bảng thông tin
const wind = az => ['Bắc', 'Đông bắc', 'Đông', 'Đông nam', 'Nam', 'Tây nam', 'Tây', 'Tây bắc'][Math.round(((az % 360) + 360) % 360 / 45) % 8];
// So kích thước nhìn trên trời: bên trái là Mặt Trời nhìn từ Trái Đất, bên phải là thứ đang chọn nhìn từ đây, cùng một tỉ lệ. Vật nhỏ tới mức chỉ còn một chấm (dot) thì hình không so được gì, chỉ để lại câu chữ.
// Ảnh chụp từ chính Bản đồ hệ, gộp trong textures/discs.webp: 8 ô một hàng, ô 128 px. DISCX: ảnh rộng hơn quả cầu bao nhiêu lần (Sao Thổ có vành, tiểu hành tinh méo)
const DISC = 'sun mercury venus earth moon mars jupiter saturn uranus neptune pluto io europa ganymede callisto mimas enceladus tethys dione rhea titan iapetus miranda ariel umbriel titania oberon triton proteus charon phobos deimos ceres haumea makemake eris vesta eros itokawa bennu apophis'.split(' '), DISCX = { saturn: 3, haumea: 1.31, vesta: 1.31, eros: 1.75, itokawa: 1.31, bennu: 1.31 }; let sizeKey = '';
function disc(id, x, y, r) {
  const i = DISC.indexOf(id); if (i < 0 || r < 1.6) return `<circle cx="${x}" cy="${y}" r="${Math.max(r, 1.1)}" fill="${BODY[id].col}"/>`; const h = r * (DISCX[id] || 1.231);
  return `<svg x="${x - h}" y="${y - h}" width="${2 * h}" height="${2 * h}" viewBox="${i % 8 * 128} ${(i >> 3) * 128} 128 128"><image href="textures/discs.webp" width="1024" height="768"/></svg>`;
}
function drawSize(id, l, r) {
  const s = $('cS'), sun = id === 'sun', same = sun && S.at === 'earth'; if (same) { s.style.display = 'none'; return; }
  const k = phase(id), dx = wrap(L.sun.az - l.az) * Math.cos(l.alt * D), turn = Math.round(Math.atan2(l.alt - L.sun.alt, dx) / D / 3) * 3, w = s.clientWidth || 230, key = [id, S.at, w, r.toPrecision(3), k.toFixed(2), turn].join(); if (key === sizeKey) return; sizeKey = key;
  const h = 122, max = id === 'saturn' ? 17 : 30, f = max / Math.max(1, r), a = Math.max(f, .6), b = Math.max(f * r, .5), dot = !sun && b < 1.6, cy = 38, x1 = w * .25, x2 = w * .75, here = BODY[S.at].vi, t = r >= 1.05 ? r : 1 / r, n = t < 1e6 ? num(t, t < 10 ? 1 : 0).replace(',0', '') : num(t / 1e6, 1).replace(',0', '') + ' triệu';
  // Phần tối của thiên thể, quay theo hướng Mặt Trời thật trên trời
  const dark = !sun && !DISCX[id] && b > 3 && k < .985 ? `<path transform="translate(${x2} ${cy}) rotate(${turn})" d="M0 ${-b}A${b} ${b} 0 0 0 0 ${b}A${Math.abs(2 * k - 1) * b} ${b} 0 0 ${k > .5 ? 1 : 0} 0 ${-b}" fill="rgba(9,10,13,.86)"/>` : '';
  const say = (sun ? ['Trông to gấp ' + n + ' lần ở Trái Đất', 'Trông nhỏ hơn ở Trái Đất ' + n + ' lần', 'Trông to như ở Trái Đất'] : ['Trông to gấp ' + n + ' lần Mặt Trời', 'Trông nhỏ hơn Mặt Trời ' + n + ' lần', 'Trông to bằng Mặt Trời'])[r >= 1.05 ? 0 : r >= .95 ? 2 : 1];
  s.setAttribute('viewBox', dot ? `0 98 ${w} 24` : `0 0 ${w} ${h}`); s.style.height = dot ? '24px' : ''; s.innerHTML = dot ? `<text class="b" x="${w / 2}" y="114" text-anchor="middle">${say}</text>` : disc('sun', x1, cy, a) + disc(id, x2, cy, b) + dark + `<text x="${x1}" y="88" text-anchor="middle">${sun ? 'Từ Trái Đất' : 'Mặt Trời'}</text><text x="${x2}" y="88" text-anchor="middle">${sun ? 'Từ ' + here : BODY[id].vi}</text><text class="b" x="${w / 2}" y="114" text-anchor="middle">${say}</text>`;
  s.setAttribute('aria-label', BODY[id].vi + '. ' + say + (sun ? '' : ' nhìn từ Trái Đất'));
}
function drawCard() {
  $('card').style.display = !S.info || noCard === (S.view === 'map' ? S.mSel : S.sel) ? 'none' : '';
  const map = S.view === 'map', id = map ? S.mSel : S.sel; const near = zoomed(); $('zOut').hidden = map || !near; $('zIn').hidden = map || near || !!BODY[id].craft; $('card').classList.toggle('map', map); { const h = !map && !!L[id] && hid(id); $('zIn').disabled = h; $('zIn').title = h ? 'Đang bị ' + (L[id].by ? BODY[L[id].by].vi : 'mặt đất') + ' che, chưa nhìn thấy được' : ''; } $('cS').style.display = map || BODY[id].craft ? 'none' : '';
  $('cN').textContent = BODY[id].vi;
  if (map) {
    const B = BELTS[id]; if (B) { const a = B.data && B.i != null && S.mZ === id ? B.data[B.i * 6] : 0; $('cT').textContent = B.note; $('cD').innerHTML = rows([['Số vật được vẽ', num((B.data?.length || 0) / 6)], ['Cách Mặt Trời', B.span], ...(a ? [['Vật ở giữa màn hình', num(mb[id].position.length() / MAU, 2) + ' AU'], ['Một vòng', num(a ** 1.5, a < 10 ? 1 : 0) + ' năm']] : [])]); }
    const par = BODY[id].par, d = par || B ? 0 : V.len(E.pos[id]); if (!B) $('cT').textContent = BODY[id].craft ? FACT[id] || MFACT[id] : par ? 'Vệ tinh của ' + BODY[par].vi + '. ' + MFACT[id] : FACT[id];
    if (!B) $('cD').innerHTML = rows([...(BODY[id].craft ? [] : [[BODY[id].ast ? 'Cỡ trung bình' : 'Đường kính', BODY[id].R < 1 ? num(BODY[id].R * 2000) + ' m' : num(BODY[id].R * 2) + ' km'], ...(id === 'earth' || BODY[id].R < 200 ? [] : [['So với Trái Đất', BODY[id].R > 6371 ? 'gấp ' + num(BODY[id].R / 6371, 1) + ' lần' : num(BODY[id].R / 6371, 2) + ' lần']]), ...heatRow(id)]), ...(par ? [['Cách ' + BODY[par].vi, dKm(V.len(V.sub(E.pos[id], E.pos[par])))], ...(BODY[id].craft ? craftRows(id) : [['Quay một vòng', num(Eph.period(id), 2) + ' ngày']])] : []), ...(d ? [['Cách Mặt Trời', num(d / AU, 2) + ' AU'], ['', dKm(d)], ...(BODY[id].craft ? craftRows(id) : BODY[id].minor ? minorRows(id) : []), ...(DAYH[id] ? [['Tự quay một vòng', span(Math.abs(DAYH[id])) + (DAYH[id] < 0 ? ' (ngược)' : '')]] : []), ...(BODY[id].day ? [['Một ngày đêm', span(BODY[id].day * 24)]] : []), ['Mặt Trời to', angTxt(2 * Math.asin(695700 / d) / D)]] : [])]);
    const k = 'm' + id + S.mAt + S.mZ, lands = B ? [] : landOf(id); if (cardAt !== k) { cardAt = k; $('cB').querySelectorAll('.go').forEach(b => b.remove()); const acts = S.mAt ? [...(S.mZ !== S.mAt ? [['Về ' + BODY[S.mAt].vi, S.mAt]] : []), ['Về toàn hệ', null]] : [[MOONS[id] ? 'Xem vệ tinh' : 'Xem gần', id]];
      for (const act of acts) { const b = document.createElement('button'); b.className = 'go'; b.textContent = act[0]; b.style.gridColumn = '1 / -1'; b.onclick = () => focus(act[1]); $('cB').append(b); }
      for (const t of lands) { const b = document.createElement('button'); b.className = 'go'; b.textContent = (SITE[t].cloud ? 'Vào tầng mây ' : 'Xuống ') + BODY[t].vi; if (SITE[t].cloud) b.style.gridColumn = '1 / -1'; b.onclick = () => go(t); $('cB').append(b); } $('cB').style.gridTemplateColumns = lands.length > 2 ? '' : '1fr'; } return;
  }
  if (cardAt !== 'l') { cardAt = 'l'; $('cB').querySelectorAll('.go').forEach(b => b.remove()); $('cB').style.gridTemplateColumns = ''; }
  const l = L[id], r = l.ang / SUN_E, low = nho(l) < dip(l.u);
  $('cT').textContent = (low ? 'Dưới chân trời' : l.by ? 'Bị ' + BODY[l.by].vi + ' che' : hid(id) ? 'Bị núi che' : l.alt < 0 ? 'Sát chân trời' : 'Cao ' + num(l.alt) + '°') + ' · cách ' + dKm(l.d);
  $('cD').innerHTML = rows([...(BODY[id].craft ? craftRows(id) : [['Bề rộng trên trời', angTxt(l.ang)], ...heatRow(id)]), ['Hướng', wind(l.az) + ' (' + num(l.az) + '°)'], ...(id === 'sun' ? [['Độ nắng', (x => x > .1 ? num(x * 100) + '%' : '1/' + num(1 / x))((AU / l.d) ** 2) + ' Trái Đất']] : BODY[id].comet || BODY[id].craft ? [] : [['Phần được sáng', num(phase(id) * 100) + '%']]), ...(S.fov < 24 ? [['Đang phóng to', num(60 / S.fov, S.fov > 6 ? 1 : 0) + ' lần']] : []), ...(BODY[id].minor ? [['Mắt thường', l.mag > 6 ? 'không thấy' : BODY[id].comet ? 'có thể thấy' : 'thấy được']] : [])]);
  drawSize(id, l, r);
}

/* ---------- Điều khiển ---------- */
let tw = null; const FMIN = .002, FMAX = 95, wrap = x => ((x + 540) % 360 + 360) % 360 - 180;
// id: thiên thể cần nhắm tới, để bám theo nó khi thời gian đang chạy. Zoom càng sâu thì đi càng lâu
function glide(az, alt, fov, done, id) { const df = Math.log(fov / S.fov); tw = { t: 0, d: 1.2 + .13 * Math.abs(df), a: S.az, da: wrap(az - S.az), b: S.alt, db: alt - S.alt, f: S.fov, g: fov, df, id, done }; if (calm) tw.t = .999; }
function glideStep(dt) {
  tw.t = Math.min(1, tw.t + dt / tw.d); const t = tw.t, k = t * t * t * (t * (6 * t - 15) + 10); S.fov = tw.f * Math.exp(tw.df * k);
  // Zoom nhiều thì hướng nhìn phải đi theo độ phóng, để đích tiến thẳng vào giữa chứ không văng khỏi khung hình
  const m = Math.min(1, Math.abs(tw.df) / .7), p = k + (Math.abs(tw.df) > .01 ? (S.fov - tw.f) / (tw.g - tw.f) - k : 0) * m, l = tw.id && L[tw.id]; if (l) { tw.da = wrap(l.az - tw.a); tw.db = ngam(l) - tw.b; }
  S.az = (tw.a + tw.da * p + 360) % 360; S.alt = clamp(tw.b + tw.db * p, -89, 89); if (t >= 1) { const d = tw.done; tw = null; d && d(); }
}
// noCard: thiên thể đang được đóng thẻ. Bấm vào thiên thể nào đó thì thẻ hiện lại
function pick(id, turn) {
  noCard = null;
  if (S.view === 'map') { const t = performance.now(); if (t - clickT > 450 && id !== S.mZ) { clickT = t; focus(id); } return; }      // bỏ qua lần bấm thứ hai của bấm đúp, tránh trúng vật khác
  if (!L[id]) return; S.sel = id; const l = L[id]; if (turn) { S.lock = false; glide(l.az, clamp(l.alt, 3, 88), clamp(S.fov, 25, 60), () => S.lock = false); }
}
const zoomed = () => S.view === 'land' && (S.fov < 24 || S.lock);      // đang phóng to; hành tinh mẹ to nửa trời thì phóng to xong góc nhìn vẫn rộng nên xét cả lock
const hid = id => { const h = skyline(L[id].u); return !!L[id].by || nho(L[id]) < (phoD(SITE[S.at]) ? h : Math.max(0, h)); };      // đang ở dưới chân trời hoặc sau núi thì không zoom được
$('zIn').onclick = () => { const l = L[S.sel]; if (hid(S.sel)) return; S.lock = false; glide(l.az, ngam(l), BODY[S.sel].comet ? clamp(tailDeg(l) * 1.1, 2, 60) : clamp(l.ang * (S.sel === 'saturn' ? 5 : 2.6), FMIN, Math.max(45, l.ang * 1.25)), () => S.lock = true, S.sel); };      // đĩa đã to sẵn thì vẫn phải hẹp hơn tầm mắt thường (60 độ)
$('zOut').onclick = () => { S.lock = false; if (S.dist < 1.5) S.dist = 8.5; const l = L[S.sel]; glide(l.alt < 0 ? S.az : l.az, Math.max(clamp(l.alt * .6, 4, 40), l.alt - 13), 60); };      // vật đang chọn luôn nằm trong khung hình
$('lens').onclick = () => { if (!LZ.id) return; S.sel = LZ.id; $('zIn').click(); };
const toggle = (k, b) => { S[k] = !S[k]; $(b).setAttribute('aria-pressed', S[k]); };
$('bTag').onclick = () => toggle('tag', 'bTag'); $('bCard').onclick = () => { noCard = null; toggle('info', 'bCard'); };
$('cX').onclick = () => { noCard = S.view === 'map' ? S.mSel : S.sel; picker(false); drawCard(); hint('card', 'Đã đóng thẻ.', matchMedia('(pointer:coarse)').matches || S.view === 'map' ? 'Bấm vào một thiên thể để xem lại.' : 'Bấm vào một thiên thể hoặc phím T để xem lại.'); };
 $('bCur').onclick = () => { toggle('cur', 'bCur'); try { S.cur ? localStorage.removeItem('curOff') : localStorage.setItem('curOff', 1); } catch {} };
 try { S.cur = !localStorage.getItem('curOff'); } catch { S.cur = true; } $('bCur').setAttribute('aria-pressed', S.cur); $('bCur').hidden = !makeCursor({ on: () => S.cur, sky: () => S.view === 'map' && fade.classList.contains('off'), name: () => S.home });      // bản đồ đã nhiều tên nên không ghi thêm tên chòm
 $('bMan').onclick = () => swap(); $('bCld').onclick = () => toggle('cld', 'bCld'); $('bOrbit').onclick = () => toggle('orbit', 'bOrbit'); $('bTrail').onclick = () => toggle('trail', 'bTrail'); $('bBelt').onclick = () => { toggle('belt', 'bBelt'); if (!S.belt && BELTS[S.mZ]) focus(null); else ui(); }; $('bDwarf').onclick = () => toggle('dwarf', 'bDwarf'); $('bAst').onclick = () => toggle('ast', 'bAst'); $('bCraft').onclick = () => toggle('craft', 'bCraft'); $('bComet').onclick = () => toggle('comet', 'bComet'); $('bAir').onclick = () => toggle('air', 'bAir');
const ptr = new Map(); let pin = 0, moved = 0;
// Xoay góc nhìn trên mặt đất. Chuột chỉ cộng vào phần còn phải xoay (lookX, lookY, tính bằng độ), mỗi khung hình xoay dần một ít cho mượt
// zq: phần còn phải phóng, cũng chia dần ra các khung hình
let lookX = 0, lookY = 0, lookT = -1e9, zq = 0; const mouseLook = () => document.pointerLockElement === cv;
const turnBy = (x, y) => { tw = null; S.lock = false; lookX += x; lookY += y; lookT = performance.now(); };
function look(dt) {
  if (tw || S.view !== 'land') zq = 0; if (zq) { const z = calm || Math.abs(zq) < 1e-4 ? zq : zq * (1 - Math.exp(-14 * dt)); zq -= z; zoomLand(Math.exp(z)); }
  if (tw || S.lock) lookX = lookY = 0; if (mouseLook() && S.view !== 'land') document.exitPointerLock(); if (S.view !== 'land') { lookX = lookY = 0; return; }
  const k = calm ? 1 : 1 - Math.exp(-24 * dt), x = lookX * k, y = lookY * k; lookX -= x; lookY -= y;
  S.az = ((S.az + x) % 360 + 360) % 360; S.alt = clamp(S.alt + y, -89, 89);
}
// Phím Shift: khóa chuột, rê là xoay, không cần giữ nút; nhân vật luôn quay theo máy quay. Trình duyệt tự thoát khi bấm Esc
const grabMouse = () => { if (mouseLook()) return document.exitPointerLock(); try { cv.requestPointerLock?.()?.catch?.(() => {}); } catch { } };
document.addEventListener('pointerlockchange', () => { const on = mouseLook(); ptr.clear(); pin = 0; $('mlk').hidden = !on; });
document.addEventListener('mousemove', e => { if (!mouseLook() || S.view !== 'land') return; const k = .172 * Math.min(1, S.fov / 60), m = v => clamp(v, -250, 250) * k; if (e.movementX || e.movementY) turnBy(m(e.movementX), -m(e.movementY)); });
// Trên mặt đất: chuột phải để xoay, chuột trái để bấm chọn thiên thể; màn cảm ứng thì vuốt để xoay
const onLand = e => S.view === 'land' && e.pointerType === 'mouse';
cv.onpointerdown = e => { if (mouseLook()) return; if (e.button === 2) e.preventDefault(); cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; tw = null; };
cv.oncontextmenu = e => e.preventDefault();
cv.onpointermove = e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) zoom(pin / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pin = d; return; }
  if (moved < 4 || onLand(e) && !(e.buttons & 2)) return;
  if (S.view === 'map') { if (mv) return; S.mAz -= dx * .3; S.mEl = clamp(S.mEl + dy * .3, 5, 89); } else if (onLand(e)) { const w = sm(30, 60, S.fov), k = Math.min(60, S.fov) / innerHeight * (1 + 5 * w); turnBy(dx * k / Math.max(.15, w + (1 - w) * Math.cos(S.alt * D)), -dy * k); }      // rê hết chiều cao màn hình là một vòng; zoom vào thì chậm lại để ngắm cho chuẩn
  else { const k = S.fov / innerHeight * (1 + sm(30, 60, S.fov)); turnBy(-dx * k / Math.max(.15, Math.cos(S.alt * D)), dy * k); }      // nhìn rộng thì xoay nhanh gấp đôi, zoom vào thì hình đi đúng theo con trỏ
};
cv.onpointerup = cv.onpointercancel = e => {
  if (!ptr.delete(e.pointerId)) return; pin = 0; if (moved > 5 || e.type !== 'pointerup' || onLand(e) && e.button) return;
  let best = null, bd = 34, bz = Infinity; const v = new THREE.Vector3(), mp = S.view === 'map';
  for (const id of mp ? inMap() : Object.keys(L)) { let rad = 0, z = 0; if (mp) { v.copy(mb[id].position); z = mcam.position.distanceTo(v); rad = (mb[id].mr || (BODY[id].craft ? 13 * pxSize(v) : mb[id].scale.x)) / z * innerHeight * 1.207; v.project(mcam); if (v.z > 1) continue; } else { if (nho(L[id]) < dip(L[id].u)) continue; v.set(...L[id].u).applyMatrix4(cam.matrixWorldInverse.clone().setPosition(0, 0, 0)); if (v.z > 0) continue; v.applyMatrix4(cam.projectionMatrix); rad = L[id].ang / S.fov * innerHeight / 2; } const d = Math.max(0, Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY) - rad); if (d < bd || d === bd && z < bz) { bd = d; bz = z; best = id; } }
  const h = mp && !mv && (!best || bd > 12) && beltHit(e.clientX, e.clientY); if (best && !h) return pick(best); if (!mp || mv) return; const k = rockHit(e.clientX, e.clientY); if (h) focus(h.id, h.p); else if (k !== null) focus(BSEE[S.mAt] ? 'asteroids' : S.mZ, k);
};
addEventListener('keydown', e => { if (e.key === 'Escape' && S.view === 'map' && S.mAt) focus(null); });
// Trên mặt đất: ngước lên trời thì lăn chuột phóng to bầu trời ngay. Nhìn ngang hoặc xuống thì máy quay đi một mạch từ sau lưng vào tới mắt (S.dist = 0) rồi mới phóng to. Lăn ra thì ngược lại
const DMAX = 30, dolly = k => (S.dist + 1.2) * k ** 1.3 - 1.2, zoomLand = k => {
  const f = S.man && S.fov > 59.9 && S.fov < 60 ? S.fov = 60 : S.fov, to = (a, b) => { S.fov = clamp(f * k, a, b); };
  if (!canWalk() || S.lock || S.alt > 20 || !S.man) return to(FMIN, FMAX);
  if (k < 1) { if (f > 60) to(60, FMAX); else if (f < 59.9 || !S.dist) to(FMIN, 60); else { const d = dolly(k); S.dist = d < .15 ? 0 : d; } }
  else if (f < 59.9) to(FMIN, 60); else if (S.dist < DMAX) S.dist = Math.min(DMAX, dolly(k)); else to(60, FMAX);
};
// Phím V và nút Phi hành gia: đang lăn sát vào mắt thì cũng tính là góc nhìn từ mắt, bấm là ra sau lưng
const swap = () => { if (S.dist < 1.5) { S.dist = 8.5; if (S.man) return; } toggle('man', 'bMan'); };
// Phóng to khi con trỏ đang ở trên vành đai thì bay vào vành đai. Phóng to quanh Mặt Trời làm vành đai trôi khỏi con trỏ, nên chỉ xét chỗ chỉ lúc bắt đầu lăn
let zh = null, zP = null, zK = 1;
const zoom = (k, x, y) => { tw = null; if (S.view === 'map') { if (x != null && !mv && !S.mAt) { if (!zP || k > 1 || Math.hypot(x - zP[0], y - zP[1]) > 10) { zP = k > 1 ? null : [x, y]; zh = k < 1 && !discAt(x, y) ? beltHit(x, y) : null; zK = 1; } zK *= k; if (zh && (S.mD * k < BELTS[zh.id].zin * BELTS[zh.id].r * MAU || zK < .5)) { const h = zh; zh = zP = null; return focus(h.id, h.p); } } if (!mv) S.mD = clamp(S.mD * k, S.mZ ? BODY[S.mZ].craft ? .2 : mb[S.mZ].scale.x * 2.5 : 1.5, 400); } else zq += Math.log(k); };
cv.onwheel = e => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -120, 120) * .0022), e.clientX, e.clientY); }; $('tags').addEventListener('wheel', e => { if (S.view === 'map') cv.onwheel(e); }, { passive: false });      // con trỏ nằm trên nhãn tên vẫn lăn được
cv.onkeydown = e => { if (e.key.startsWith('Arrow') && (S.view === 'map' || canWalk())) return; const k = S.fov * .06, m = { ArrowLeft: () => S.az -= k, ArrowRight: () => S.az += k, ArrowUp: () => S.alt = Math.min(89, S.alt + k), ArrowDown: () => S.alt = Math.max(-89, S.alt - k), '+': () => zoom(.85), '=': () => zoom(.85), '-': () => zoom(1.18), ' ': () => canWalk() || $('play').click() }[e.key]; if (m) { e.preventDefault(); if (e.key.startsWith('Arrow')) S.lock = false; m(); } };

// Thời gian
const setPlay = p => { S.play = p; $('play').title = (p ? 'Dừng thời gian' : 'Cho thời gian chạy') + ' (phím P)'; $('play').setAttribute('aria-label', p ? 'Dừng' : 'Chạy'); $('play').setAttribute('aria-pressed', p); };
$('play').onclick = () => setPlay(!S.play); $('now').onclick = () => { S.time = Date.now(); $('rate').value = '1'; setPlay(true); };
const span = h => { const m = Math.round(h * 60), d = h / 24; return h < 48 ? (m / 60 | 0) + ' giờ' + (m % 60 ? ' ' + m % 60 + ' phút' : '') : num(d, d < 10 ? 2 : d < 100 ? 1 : 0) + ' ngày Trái Đất'; };      // khoảng thời gian, h: giờ Trái Đất
const clock = f => { const m = Math.floor(f * 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };      // giờ địa phương: chia một ngày của nơi đó thành 24 phần, 12:00 là giữa trưa
const dayMs = () => BODY[S.at].day * 864e5;
const sunAlt = t => { const s = Eph.state(new Date(t)), c = SITE[S.at]; return Eph.look(Eph.observer(S.at, c.lat, c.lon, s), s, 'sun').alt; };
function solar() { const o = O.f, u = V.unit(V.sub(E.pos.sun, E.pos[S.at])), h = Math.atan2(V.dot(u, o.y), V.dot(u, o.x)) / D, retro = /venus|uranus|miranda|titania|triton/.test(S.at) ? -1 : 1; return ((.5 + retro * wrap(SITE[S.at].lon - h) / 360) % 1 + 1) % 1; }
let hold = false; $('sun').onpointerdown = () => hold = true; $('sun').onpointerup = $('sun').onchange = () => hold = false; $('sun').addEventListener('pointerup', () => $('sun').blur());
$('sun').oninput = e => { let f = +e.target.value; S.time += (f - solar()) * dayMs(); };
// Tìm lần mọc/lặn, trưa, nửa đêm kế tiếp
function find(kind, goal = SITE[S.at].mt > 800 ? 6 : 3.5) {      // goal: cao hơn núi ở chân trời
  const T = dayMs(), n = 240; let best = null, bv = kind === 'night' ? 99 : -99, a0 = sunAlt(S.time);
  for (let i = 1; i <= n * 1.05; i++) {
    const t = S.time + i / n * T, a = sunAlt(t);
    if (kind === 'up' || kind === 'down') { if ((kind === 'up' ? a0 < goal && a >= goal : a0 > goal && a <= goal)) { let lo = t - T / n, hi = t; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; (sunAlt(m) < goal) === (kind === 'up') ? lo = m : hi = m; } return hi; } a0 = a; }
    else if (kind === 'night' ? a < bv : a > bv) { bv = a; best = t; }
  } return best;
}
function sunTo(kind, turn = true) {
  const t = find(kind); if (t == null) { say('Mặt Trời không mọc hoặc lặn.', 'Lúc này nơi đây đang ở mùa dài, như ở vùng cực.', { ms: 6000 }); return false; }
  S.time = t; calc(); if (turn && kind !== 'night' && kind !== 'noon') { S.sel = 'sun'; glide(L.sun.az, innerWidth < 640 ? 1 : 7, 60); } return true;
}
$('jumpTo').onchange = e => { const k = e.target.value; e.target.value = ''; e.target.blur(); if (k === 'now') $('now').click(); else { setPlay(false); sunTo(k); } };
// Dòng nhắn trên thanh thời gian. Có ms: thông báo một dòng ở giữa, tự tắt, bấm vào thì tắt ngay. Không có ms: khung mô tả sự kiện đang xem
let capT = 0; const hush = () => { clearTimeout(capT); $('cap').hidden = true; };
function say(title, text, { ms, act } = {}) {
  const c = $('cap'), el = (tag, t, cls) => { const e = document.createElement(tag); if (t) e.textContent = t; if (cls) e.className = cls; return e; }, x = $('ix').cloneNode(true); x.removeAttribute('id'); x.onclick = hush;
  c.replaceChildren(el('b', title), text); if (act) { const b = el('button', act[0], 'go'); b.onclick = act[1]; c.append(document.createElement('br'), b); } if (!ms) c.append(x); c.className = ms ? 'toast' : ''; c.onclick = ms ? hush : null; c.hidden = true; void c.offsetWidth; c.hidden = false; clearTimeout(capT); if (ms) capT = setTimeout(hush, ms);
}
// Gợi ý cách điều khiển, mỗi máy chỉ hiện một lần cho mỗi loại cảnh
function hint(kind, title, text) { try { if (localStorage.getItem('hint-' + kind)) return; localStorage.setItem('hint-' + kind, 1); } catch { return; } say(title, text, { ms: 9000 }); }
function about(title, text, kind) { $('iT').textContent = title; $('note').textContent = text; $('info').className = 'pop ' + kind; }

// Chuyển cảnh
const fade = $('fade'), wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
// Màn chờ: một câu trích, bên dưới là nút đổi ngôn ngữ và việc đang làm. Giữ đủ lâu để đọc kịp, tải xong rồi thì bấm là vào ngay
let coverT = 0, coverGo = null, coverStay = false, sayIn = null; try { sayIn = localStorage.getItem('quoteLang'); } catch {}      // coverStay: đã bấm đổi ngôn ngữ thì đợi người xem bấm mới đi tiếp
function cover(text, place) {
  const q = quote(place), el = (tag, t) => { const e = document.createElement(tag); if (t) e.textContent = t; return e; };
  const f = el('figure'), b = el('blockquote'), c = el('figcaption'), nav = el('div'), langs = [q.at, ...['en', 'vi'].filter(l => l !== q.at)]; nav.className = 'tr';
  f.append(b, c);
  const say = l => {
    const by = q.by[l] || q.by.vi || q.by, cut = by.indexOf(', '); c.replaceChildren(el('b', cut < 0 ? by : by.slice(0, cut))); if (cut > 0) c.append(el('span', by.slice(cut + 2)));
    b.lang = l; b.replaceChildren(...`“${q[l]}”`.split('\n').map(x => el('span', x))); for (const x of nav.children) x.setAttribute('aria-pressed', x.lang === l);
    f.style.width = ''; const r = document.createRange(), L = b.getBoundingClientRect().left, R = [...b.children].flatMap(x => { r.selectNodeContents(x.firstChild); return [...r.getClientRects()].map(y => y.right); }); f.style.width = Math.ceil(Math.max(Math.max(...R) - L, ...[...c.children].map(x => x.getBoundingClientRect().width))) + 1 + 'px';      // khung ôm sát dòng dài nhất, để tên tác giả thẳng với mép phải của câu
  };
  for (const l of langs) {
    const x = el('button', l.toUpperCase()); x.lang = l; x.title = { en: 'English', vi: 'Tiếng Việt', fr: 'Français', ru: 'Русский' }[l] + (l === q.at ? ' (nguyên văn)' : ' (bản dịch)');
    x.onclick = () => { coverStay = true; coverGo?.hold(); sayIn = l === q.at ? null : l; try { sayIn ? localStorage.setItem('quoteLang', sayIn) : localStorage.removeItem('quoteLang'); } catch {} f.classList.add('swap'); setTimeout(() => { say(l); f.classList.remove('swap'); }, calm ? 0 : 160); }; nav.append(x);
  }
  nav.onpointerenter = e => { if (e.pointerType === 'mouse') { coverStay = true; coverGo?.hold(); } };
  fade.replaceChildren(f, nav, el('small', text)); say(langs.includes(sayIn) ? sayIn : q.at); fade.classList.remove('off'); coverT = performance.now(); coverStay = false;
}
const uncover = ms => new Promise(r => {
  const left = coverT + ms - performance.now(), done = () => { clearTimeout(t); coverGo = null; r(); }, t = coverStay ? 0 : setTimeout(done, Math.max(0, left)); coverGo = done; done.hold = () => clearTimeout(t); if (left > 500 || coverStay) fade.lastElementChild.textContent = 'Bấm để vào ngay';
});
document.fonts?.load('italic 400 32px Lora', 'We “Đê”').catch(() => {});      // tải trước phông của câu trích, không thì lần đầu chữ bị đổi phông giữa chừng
fade.addEventListener('pointerdown', e => { if (!e.target.closest('button')) coverGo?.(); }); addEventListener('keydown', e => { if (coverGo && ['Enter', 'Space', 'Escape'].includes(e.code) && !(e.code !== 'Escape' && e.target.closest?.('#fade button'))) { e.preventDefault(); e.stopImmediatePropagation(); coverGo(); } }, true);
let fresh = false;                            // vừa mở trang, chưa xuống mặt đất lần nào
// Vẽ một lần cả phần ở sau lưng khi màn hình còn che, để shader và ảnh nạp xong từ trước; nếu không thì lần quay đầu tiên bị khựng tới 1 giây
function warm() { const off = []; for (const s of [sky, land]) s.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; off.push(o); } }); drawLand(); for (const o of off) o.frustumCulled = true; }
let going = 0; async function go(...a) { going++; try { return await land1(...a); } finally { going--; } }      // going: đang hạ cánh dở
async function land1(id, first, covered) {
  fresh = evClear = false;
  if (!first) { cover((SITE[id].cloud ? 'Đang vào tầng mây ' : 'Đang hạ cánh xuống ') + BODY[id].vi, id); await wait(520); covered?.(); }
  if (SITE[id].city && !cityD) cityD = await loadCity(hsh).catch(e => (console.warn('Không tải được bản đồ thành phố:', e), null));
  if (WIND[id]) await (clouds ||= cloudDeck(AIRF, farSky.sk)).load(id);
  if (SITE[id].dem) await loadDem(SITE[id].dem).catch(e => console.warn('Không tải được địa hình thật, dùng địa hình mô phỏng:', e));
  if (!SITE[id].cloud && !SITE[id].city) scan = SITE[id].bang && await loadKit(THREE, 'bang') || SITE[id].da && await loadKit(THREE, SITE[id].da.kit) || await loadRocks(THREE);
  mouthKit = SITE[id].ho ? await loadKit(THREE, 'thuy') : SITE[id].thap ? await loadKit(THREE, 'thap') : SITE[id].pho ? await loadKit(THREE, SITE[id].da.kit) : SITE[id].canyon ? await loadKit(THREE, 'hem') : SITE[id].nut ? await loadKit(THREE, 'nut') : SITE[id].foot ? await loadKit(THREE, 'verona') : SITE[id].jets ? await loadKit(THREE, 'khe') : SITE[id].lava ? await loadKit(THREE, 'loki') : SITE[id].vent ? await loadKit(THREE, 'triton') : null;
  if (SITE[id].soil) { soilD = await loadSoil(...SITE[id].soil, WEAK).catch(e => (console.warn('Không tải được vân đất:', e), null)); rel ||= makeRelief(gl, LITE); }
  if (SITE[id].bld) bscan = await loadBoulders(THREE);
  S.at = id; S.view = 'land'; S.lock = false; tw = null; zq = 0; S.dist = 8.5; $('place').value = id; ui(); const c = SITE[id]; hush(); about(c.spot[0].toUpperCase() + c.spot.slice(1), (c.note || 'Vị trí thiên thể theo dữ liệu NASA, mặt đất là địa hình mô phỏng.') + (id === 'earth' ? '' : ' Một ngày ở đây dài ' + span(BODY[id].day * 24) + '.'), c.cloud ? 'air' : '');
  if (!first?.keep) Object.assign(me, home()); build(id); calc(); S.sel = c.focus;
  if (!first?.keep) {
    S.time = Date.now(); calc();
    const low = c.sunAt && find(...c.sunAt); if (low) S.time = low; else if (c.nang != null) {      // có mùa Mặt Trời không lặn: lấy lúc nắng tới từ phương vị nang. Đang mùa tối thì chờ tới tháng có nắng
      const t0 = S.time; let bt = t0; for (let k = 0, b = 1e9; k < 90 && b > 60; k++) for (let i = 0; i < 96; i++) { S.time = t0 + k * 2592e6 + i / 96 * dayMs(); calc(); const q = Math.abs(((L.sun.az - c.nang) % 360 + 540) % 360 - 180); if (L.sun.alt > 12 && q < b) { b = q; bt = S.time; } } S.time = bt;
    } else if ((c.focus === 'sun' || c.dusk) && id !== 'venus') { const w = c.rise ? 'up' : 'down'; if (c.quanh) S.time -= dayMs() / 2; if (find(w) && sunTo(w, false) && c.lead) S.time -= c.lead * dayMs(); } else {                                       // tìm lúc thiên thể chính được chiếu sáng đẹp, Mặt Trời ở thấp. quanh: ngày dài gần ba tháng nên lấy buổi sáng gần hôm nay nhất, trước hay sau đều được
      const T = Math.min(dayMs() / 40, 864e5), t0 = S.time; let bs = -9, bt = t0;
      for (let i = 0; i < 700; i++) { S.time = t0 + i * T; calc(); const a = L.sun.alt, f = L[c.focus], q = (id === 'earth' ? Math.exp(-(((a + 4) / 3) ** 2)) * sm(8, 20, f.alt) * sm(60, 35, f.alt) : sm(c.sunLo || 2, (c.sunLo || 2) + 6, a) * sm(75, 40, a)) * (c.focus === 'sun' ? 1 : sm(.15, .6, phase(c.focus))) - i * .0004; if (q > bs) { bs = q; bt = S.time; } }
      S.time = bt;
    }
    calc(); const f = L[c.focus]; if (f.alt < 0 && (!phoD(c) || hid(c.focus))) S.sel = 'sun'; const g = L[S.sel]; S.az = g.az; S.fov = g.alt > 34 ? 75 : 60; S.alt = innerWidth < 640 ? g.alt - 12 : clamp(g.alt * .62, 7, 30);
    if (c.look) { const d = innerWidth < innerHeight && c.doc; [S.az, S.alt] = d || c.look; S.fov = d?.[2] || c.fov || 75; } else if (c.cloud) S.alt = Math.min(S.alt, WIND[id] ? -4 : 5);      // doc: [hướng, ngẩng, trường nhìn] cho màn hình dọc
    if (!c.cloud) { me.yaw = S.az * D; if (S.man) S.alt = c.look ? Math.min(S.alt, c.hi || (c.plume ? 13 : 5)) : Math.max(Math.min(S.alt, 7), g.alt - S.fov * .33); }
  }
  if (!first?.keep) { me.tp = S.man && S.fov > 42 ? 1 : 0; me.dist = S.dist; me.cb = 99; }      // vừa đáp là máy quay đứng sẵn sau lưng, không lùi dần từ trong đầu ra
  // Dịch sẵn chương trình vẽ cho cả những thiên thể chưa hiện, không thì lần zoom đầu tiên phải dừng lại đợi
  const ready = gl.compileAsync(sky, cam).catch(() => {}); if (!first) await Promise.race([ready, new Promise(r => setTimeout(r, 4000))]);
  chips = ''; if (!first || first.keep) { if (dress) { await Promise.race([dress, wait(2500)]).catch(() => {}); dress = null; } calc(); warm(); } await wait(60); if (!first) await uncover(4500); fade.classList.add('off'); if (!first) { const t = matchMedia('(pointer:coarse)').matches; if (SITE[id].cloud) hint('air', 'Nhìn quanh.', t ? 'Kéo để nhìn quanh, chụm hai ngón để phóng to.' : 'Kéo chuột để nhìn quanh, cuộn để phóng to.'); else hint('land', 'Đi dạo.', t ? 'Cần tròn bên trái để đi, kéo để nhìn quanh.' : 'W A S D để đi, giữ chuột phải để xoay, cuộn để lại gần. Phím I xem thêm.'); }
}
function ui() { const m = S.view === 'map'; for (const o of $('rate').options) if (+o.value > 86400) o.hidden = o.disabled = !m; if (!m && +$('rate').value > 86400) $('rate').value = '600';      // tốc độ rất nhanh chỉ dùng trên bản đồ
  for (const i of ['bAir', 'sun', 'jumpTo', 'place']) $(i).hidden = m; $('hT').hidden = $('now').hidden = !m; document.querySelector('footer').classList.toggle('map', m); if (m) picker(false); else { spotOpts(); (DAYC[S.at] || DAY0).forEach((c, i) => $('sun').style.setProperty(['--n', '--d', '--s'][i], c)); } $('bCld').hidden = m || S.at !== 'earth'; $('bMan').hidden = $('joy').hidden = $('jump').hidden = m || !!SITE[S.at].cloud; for (const i of ['bOrbit', 'bTrail', 'bBelt', 'bDwarf', 'bAst', 'bComet', 'bCraft']) $(i).hidden = !m || (i !== 'bBelt' && i !== 'bOrbit' && i !== 'bTrail' && !!S.mAt); const gas = !!SITE[S.at].cloud; $('toMap').lastElementChild.textContent = m ? (gas ? 'Về tầng mây' : 'Về mặt đất') : 'Bản đồ'; $('toMap').title = $('toMap').lastElementChild.textContent + ' (phím M)'; if (m) { if (!S.home) hush(); about(S.mAt ? BODY[S.mAt].vi : 'Bản đồ Hệ Mặt Trời', BELTS[S.mAt] ? 'Đang ở trong ' + BODY[S.mAt].vi + '. Mỗi tảng đá là một vật thể thật, đúng vị trí theo NASA/JPL. Hình dáng là mô phỏng, đá được phóng to rất nhiều; ngoài đời chúng cách nhau hàng triệu km. Bấm vào tảng khác để bay tới, lăn chuột để lại gần, Esc để về toàn hệ.' : S.mAt && !MOONS[S.mAt] ? 'Đang xem gần ' + BODY[S.mAt].vi + (BODY[S.mAt].craft ? (S.mAt === 'newhorizons' ? ' (mô hình đơn giản, phóng to)' : ' (mô hình phóng to)') : '') + '. Bấm vào thiên thể khác để bay tới, kéo để xoay, nhấn Esc để về toàn hệ.' : S.mAt ? (BSEE[S.mAt] && S.belt && S.mAt === 'mars' ? 'Các tảng đá là vành đai tiểu hành tinh, được phóng to để dễ thấy, bấm vào để bay tới. ' : '') + 'Chỉ vẽ các vệ tinh chính của ' + BODY[S.mAt].vi + '. Hướng và mặt phẳng quỹ đạo theo dữ liệu NASA, kích thước đúng tỉ lệ, còn vệ tinh được kéo lại gần cho dễ nhìn.' : 'Khoảng cách và kích thước các thiên thể đều đúng tỉ lệ, riêng kích thước được phóng to 43 lần cho dễ thấy. Nhìn từ xa, hành tinh chỉ là chấm nhỏ. Lăn chuột để xem gần Mặt Trời, bấm vào một thiên thể để zoom vào.', 'map'); } }
// Màu thanh giờ theo bầu trời của từng nơi: [đêm, bình minh và hoàng hôn, ngày]. Sao Hỏa ngược với Trái Đất: ngày vàng đất, hoàng hôn xanh. Nơi không có khí quyển thì chỉ tối và sáng
const DAYC = { earth: ['#3a4070', '#c493b4', '#a9cdf0'], mars: ['#463730', '#8fa9c2', '#cda67a'], venus: ['#463a26', '#b58a4c', '#e4c98f'], titan: ['#40301f', '#a87339', '#dba862'], jupiter: ['#41373a', '#bf8a72', '#e2c8a6'], saturn: ['#423c33', '#c39f6e', '#ead8ae'], uranus: ['#2c4349', '#7aabb0', '#bfe5e6'], neptune: ['#2d3563', '#8288c8', '#a0c0f1'] }, DAY0 = ['#41444d', '#8b8d95', '#e4e2dc'];
// Chỗ đứng khác trên cùng thiên thể nằm ngay trong ô chọn nơi
function spotOpts() {
  const p = $('place'), id = S.at, a = SPOTS[id]; p.querySelector('optgroup')?.remove(); if (!a || a.length < 2) return; const g = document.createElement('optgroup'); g.label = 'Chỗ khác ở ' + BODY[id].vi;
  a.forEach((s, i) => { if (s === SITE[id]) return; const n = s.to ? s.to.replace(/^(Sang|Về|Xuống|Đến|Lên|Lại) (chỗ )?/, '') : s.spot.split(',')[0]; g.append(new Option(n[0].toUpperCase() + n.slice(1), id + '@' + i)); }); p.prepend(g);
}
// Bảng sự kiện
const evF = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }), evBox = $('evts'), evOpen = v => { evBox.hidden = !v; $('bEv').setAttribute('aria-pressed', v); if (v) { inOpen(false); evList(); } }, inOpen = v => { $('info').hidden = !v; $('bInfo').setAttribute('aria-expanded', v); if (v) evOpen(false); };
function evList() {
  $('evl').replaceChildren(...EVENTS.map(e => { const b = document.createElement('button'), n = document.createElement('b'), w = document.createElement('span'); n.textContent = e.name; w.textContent = e.where + ' · ' + (e.every || evF.format(new Date(e.t)) + (new Date(e.t) < Date.now() - 864e5 ? ' (đã qua)' : '')); b.append(n, w); b.onclick = () => goEvent(e); return b; }));
}
// Lần kế tiếp vật which bắt đầu che Mặt Trời ở chỗ đứng của thiên thể id. Có mùa vệ tinh bay chệch ra ngoài bóng hành tinh cả tháng liền: khi đó nhảy từng quãng 1/240 năm của hành tinh, mỗi lần dò một vòng quay
function nextHide(id, which, from) {
  const c = SITE[id], g = t => { const s = Eph.state(new Date(t)), o = Eph.observer(id, c.lat, c.lon, s), a = Eph.look(o, s, 'sun'), b = Eph.look(o, s, which); return Math.acos(clamp(V.dot(a.u, b.u), -1, 1)) / D - b.ang / 2; };
  const scan = (a, n) => { let p = g(a); for (let i = 1; i < n; i++) { const t = a + i * 6e5, q = g(t); if (p > 0 && q <= 0) { let lo = t - 6e5, hi = t; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; g(m) > 0 ? lo = m : hi = m; } return hi; } p = q; } return 0; };
  let r = scan(from, 700); const n = Math.ceil(Eph.period(id) * 1.15 * 144) + 2, hop = 1.52 * 864e5 * (V.len(Eph.state(new Date(from)).pos[which]) / AU) ** 1.5; for (let i = 1; !r && i < 240; i++) r = scan(from + i * hop, n); return r || from;
}
let evN = 0;
async function goEvent(e, covered) {
  evN++; evOpen(false); setPlay(false); if (e.spot != null) SITE[e.at] = SPOTS[e.at][e.spot]; await go(e.at, undefined, covered); evClear = true;
  S.time = e.find ? nextHide(e.at, e.find, Date.now()) - e.before * 1000 : +new Date(e.t); calc(); S.sel = e.sel; $('rate').value = '1';
  if (e.view) { [S.az, S.alt, S.fov] = e.view; if (e.lech && innerWidth > 700) S.az -= e.lech; } else { S.lock = true; S.fov = e.fov; } if (e.pos) { [me.x, me.z] = e.pos; build(e.at); calc(); } me.yaw = S.az * D;
  const top = e.top && +new Date(e.top); say(e.name, e.txt, top ? { act: ['Tới cao điểm lúc ' + fmt.format(top).slice(0, 5), () => { S.time = top; if (!e.view) { S.sel = e.sel; S.lock = true; S.fov = e.fov; } }] } : {}); noCard = e.bare ? e.sel : null; setPlay(true);
  if (e.wide) { const n = ++evN, z = S.time + e.wide[0] * 1000, w = () => { if (n !== evN || S.sel !== e.sel || !S.lock || S.view !== 'land') return; if (S.time < z) return setTimeout(w, 200); S.lock = false; glide(...e.wide.slice(1)); }; w(); }      // giữa chừng lùi ra để thấy cả chân trời
}
$('list').addEventListener('click', () => { noCard = null; });
$('bEv').onclick = () => evOpen(evBox.hidden); $('evx').onclick = () => evOpen(false); $('bInfo').onclick = () => inOpen($('info').hidden); $('ix').onclick = () => inOpen(false); addEventListener('keydown', e => { if (e.key !== 'Escape') return; const i = !evBox.hidden ? 'bEv' : !$('info').hidden ? 'bInfo' : $('card').classList.contains('pick') ? 'cN' : ''; if (!i) return; e.stopImmediatePropagation(); evOpen(false); inOpen(false); picker(false); $(i).focus(); }, true);
$('toMap').onclick = async () => { if (S.view === 'map') return go(S.at, fresh ? undefined : { keep: 1 }); S.mSel = BODY[S.at].par || S.at; S.view = 'map'; if (back) [S.mAz, S.mEl] = back; S.mAt = S.mZ = mv = back = null; S.mD = MD0; $('rate').value = '864000'; ui(); };
$('place').innerHTML = Object.keys(SITE).map(i => `<option value="${i}">${BODY[i].vi}</option>`).join(''); $('place').onchange = e => { e.target.blur(); const [id, n] = e.target.value.split('@'); if (n) SITE[id] = SPOTS[id][n]; go(id); }; for (const i of ['rate', 'jumpTo', 'place']) $(i).addEventListener('change', e => { e.target.blur(); setTimeout(() => document.activeElement === e.target && e.target.blur(), 200); });      // danh sách đóng lại thì trả tiêu điểm về ô chọn, phải bỏ đi để phím W A S D chạy tiếp
const tapRun = e => { if (e.repeat) return; const t = performance.now(); me.tap = t - me.tapT < 300; me.tapT = t; };      // gõ đúp W (hoặc ↑) để chạy
// Phím đi bộ. Bấm nút bằng chuột xong thì bỏ chọn nút, để Space không bấm lại nút đó
document.addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /SELECT|TEXTAREA/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && e.code.startsWith('Arrow'))) return; if (e.code.startsWith('Arrow') && (S.view === 'map' || canWalk())) { e.preventDefault(); if (e.code === 'ArrowUp') tapRun(e); keys.add(e.code); if (S.view === 'land') tw = null; return; } if (S.view !== 'land') return; if (e.code === 'Space' && e.target.tagName === 'BUTTON') return;
  if (/^Key[WASD]$/.test(e.code)) { if (e.code === 'KeyW') tapRun(e); keys.add(e.code); tw = null; return; } if (/^Shift/.test(e.code)) { if (!e.repeat && !/INPUT|BUTTON/.test(e.target.tagName)) grabMouse(); return; } if (e.repeat || !canWalk()) return;
  if (e.code === 'Space') { e.preventDefault(); me.jump = true; } else if (e.code === 'KeyC') { me.run = !me.run; me.idle = performance.now(); } else if (e.code === 'KeyE') sit(); else if (e.code === 'KeyV') swap(); else if (e.code === 'KeyR') { Object.assign(me, home()); build(S.at); }
});
// Phím mở nhanh. Các bảng chỉ mở khi giao diện đang hiện; dấu phẩy và dấu chấm giảm, tăng tốc độ thời gian
const QUICK = { KeyM: 'toMap', KeyK: 'bEv', KeyT: 'cN', KeyH: 'bMenu', KeyI: 'bInfo', KeyP: 'play' };
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT' || !fade.classList.contains('off')) return;
  if (e.code === 'KeyZ') { if (S.view === 'land') (zoomed() ? $('zOut') : $('zIn')).click(); return; }
  if (e.code === 'Comma' || e.code === 'Period') { const r = $('rate'), o = [...r.options].filter(x => !x.disabled), i = o.findIndex(x => x.value === r.value) + (e.code === 'Comma' ? -1 : 1); if (o[i]) r.value = o[i].value; return; }
  const id = QUICK[e.code]; if (!id || S.wide && id !== 'play' && id !== 'toMap' ) return; e.preventDefault(); if (id !== 'cN') picker(false); else { noCard = null; if (!S.info) $('bCard').click(); drawCard(); } $(id).click(); if (id === 'cN' && $('card').classList.contains('pick')) $('tim').focus({ preventScroll: true });
});
$('list').addEventListener('keydown', e => {
  const q = $('tim'), typing = e.target === q, d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (typing) e.stopPropagation(); if (e.isComposing) return; if (typing && e.key === 'Enter') { e.preventDefault(); sift()?.click(); return; } if (!d) return; e.preventDefault(); e.stopPropagation();
  const a = [...$('list').querySelectorAll('button:not([hidden])')], i = a.indexOf(document.activeElement); if (typing) { if (d > 0) (!q.value && $('list').querySelector('.on') || a[0])?.focus(); } else if (i + d < 0) q.focus(); else a[Math.min(i + d, a.length - 1)]?.focus();
});
$('tim').addEventListener('input', () => { sift(); $('timL').scrollTop = 0; });
// Bàn phím ảo che phần dưới màn hình: đẩy thẻ và danh sách lên trên nó
{ const v = window.visualViewport, f = () => document.body.style.setProperty('--kb', (document.activeElement === $('tim') && v.scale < 1.05 ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0) + 'px'); if (v) { v.addEventListener('resize', f); v.addEventListener('scroll', f); $('tim').addEventListener('blur', f); } }
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyW' || e.code === 'ArrowUp') me.tap = false; }); addEventListener('blur', () => { keys.clear(); me.tap = false; });
{ const j = $('joy'), dot = j.firstElementChild, set = (x, y) => { stick.x = x; stick.y = y; dot.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, mvj = e => { const b = j.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); set(x / l, y / l); };      // cần điều khiển trên màn hình cảm ứng
  j.onpointerdown = e => { j.setPointerCapture(e.pointerId); mvj(e); }; j.onpointermove = e => { if (j.hasPointerCapture(e.pointerId)) mvj(e); }; j.onpointerup = j.onpointercancel = () => set(0, 0); }

/* ---------- Toàn màn hình: ẩn hết nút và chú thích ---------- */
{ const cl = document.body.classList; let idle = 0; const wake = () => { if (!S.wide) return; cl.remove('idle'); clearTimeout(idle); idle = setTimeout(() => stick.x || stick.y ? wake() : cl.add('idle'), 2500); };
  const pause = ms => new Promise(r => setTimeout(r, ms)); let turn = 0;
  const wide = async on => {
    if (!!S.wide === on) return; S.wide = on; const n = ++turn; if (on) { evOpen(false); inOpen(false); } cl.toggle('wide', on); $('wx').hidden = !on; clearTimeout(idle); cl.remove('idle'); stick.x = stick.y = 0; $('joy').firstElementChild.style.transform = ''; wake();
    if (!calm) { cl.add('fs'); if (on || document.fullscreenElement) await pause(130); if (n !== turn) return; }
    if (on) { cv.focus({ preventScroll: true }); await document.documentElement.requestFullscreen?.().catch(() => {}); } else if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});      // máy không cho toàn màn hình (iPhone) thì vẫn ẩn chú thích
    for (let i = 0; i < 12 && (i < 2 || sizeAt); i++) await pause(60); if (n === turn) cl.remove('fs');      // đợi cửa sổ thôi đổi cỡ và khung vẽ đã dựng lại
  };
  $('bWide').onclick = () => wide(true); $('wx').onclick = () => wide(false); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) wide(false); });
  for (const t of ['pointermove', 'pointerdown']) addEventListener(t, wake);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.wide) { e.stopImmediatePropagation(); wide(false); }
    else if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.target.tagName !== 'SELECT' && e.target.type !== 'search') wide(!S.wide);
  }, true); }

/* ---------- Vòng lặp ---------- */
// Màn hình nhỏ: menu, bảng thông tin thu gọn, nút nhảy
{ const h = document.querySelector('header'), menu = v => { h.classList.toggle('open', v); $('bMenu').setAttribute('aria-expanded', v); }, card = v => { $('card').classList.toggle('open', v); $('cM').setAttribute('aria-expanded', v); };
  const small = matchMedia('(max-width:640px),(max-height:520px)').matches; try { if (!small && localStorage.getItem('cardOpen')) card(true); } catch {}
  $('bMenu').onclick = () => menu(!h.classList.contains('open')); $('cM').onclick = () => { const v = !$('card').classList.contains('open'); card(v); picker(false); try { v ? localStorage.setItem('cardOpen', 1) : localStorage.removeItem('cardOpen'); } catch {} }; $('cN').onclick = () => picker(!$('card').classList.contains('pick'));
  for (const b of document.querySelectorAll('#opts [data-for]')) b.onclick = () => $(b.dataset.for).click();
  for (const i of ['bEv', 'bWide', 'toMap', 'bInfo']) $(i).addEventListener('click', () => menu(false)); document.addEventListener('pointerdown', e => { if (!e.target.closest('#opts,#bMenu')) menu(false); if (!e.target.closest('#card')) picker(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && h.classList.contains('open')) { e.stopImmediatePropagation(); menu(false); $('bMenu').focus(); } }, true);
  $('sit').onclick = sit;
  $('jump').onpointerdown = e => { e.preventDefault(); if (canWalk()) me.jump = true; };
  new ResizeObserver(() => document.body.style.setProperty('--ch', $('card').offsetHeight + 'px')).observe($('card'), { box: 'border-box' });
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) document.querySelector('meta[name=viewport]').content += ',maximum-scale=1';      // iPhone tự phóng to trang khi chạm ô chọn chữ nhỏ
}
// Máy cảm ứng: mỗi nơi tự hạ độ nét khi khung hình chậm hơn khoảng 38 hình/giây
const RES = LITE ? [1.75, 1.4, 1.15, .9] : [2], resAt = {}, resT = []; let resK = '';
const res = () => RES[resAt[resK] || 0];
function pace(ms) {
  if (!LITE) return; const k = S.view === 'map' ? 'map' : S.at; if (k !== resK) { const r = res(); resK = k; resT.length = 0; if (res() !== r) size(); }
  if (resT.push(ms) < 60) return; const m = resT.slice(20).sort((a, b) => a - b)[20]; resT.length = 0; if (m > 26 && (resAt[k] || 0) < RES.length - 1) { resAt[k] = (resAt[k] || 0) + 1; size(); }
}
function size() { gl.setPixelRatio(Math.min(devicePixelRatio, res())); gl.setSize(innerWidth, innerHeight, false); } size();
// Cửa sổ đang đổi cỡ thì cứ kéo giãn hình cũ, đứng yên 90 ms rồi mới dựng lại khung vẽ một lần, ngay trước khi vẽ khung kế tiếp nên không chớp đen
let sizeAt = 0; addEventListener('resize', () => { sizeAt = performance.now() + 90; });
const fo = new ResizeObserver(() => { footH = document.querySelector('footer').offsetHeight; document.body.style.setProperty('--fh', footH + 'px'); }); fo.observe(document.querySelector('footer'));
new ResizeObserver(() => document.body.style.setProperty('--hh', document.querySelector('header').offsetHeight + 'px')).observe(document.querySelector('header'));      // bảng bên dưới luôn nằm dưới thanh trên, dù thanh xuống mấy hàng
let last = performance.now(), ui0 = 0;
const fmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function frame(now) {
  requestAnimationFrame(frame); if (sizeAt && now > sizeAt) { sizeAt = 0; size(); } const real = Math.min(.5, (now - last) / 1000), dt = Math.min(.1, real); pace(now - last); last = now;
  if (S.play && !hold) S.time += dt * 1000 * (S.home ? 600 + 863400 * spin : +$('rate').value);
  { const b = $('sit'), n = me.seat ? me.seat.st === 1 ? 'Đứng dậy' : me.seat.st ? '' : 'Dừng lại' : canWalk() && bench() ? 'Ngồi ghế' : me.up && SITE[S.at].grav && canWalk() ? (LITE ? me.down ? 'Đang hạ\ncòn ' : 'Hạ xuống\ncao ' : me.down ? 'Đang hạ xuống, còn ' : 'Hạ xuống, đang cao ') + num(Math.max(0, me.y - T.H(me.x, me.z))) + ' m' : '', h = !n || !canWalk(); if (b.hidden !== h) b.hidden = h; if (!h && b.dataset.n !== n) { b.dataset.n = n; b.firstChild.textContent = n; b.classList.toggle('in', !!me.seat); } }
  look(dt); if (S.view === 'land') for (let t = real; t > 1e-4; t -= .05) walk(Math.min(t, .05));      // chia bước nhỏ để máy chậm vẫn đúng thời gian thật
  else if (keys.size && !mv) { const k = c => keys.has(c) ? 1 : 0; const z = k('ArrowDown') - k('ArrowUp'); if (z) zoom(Math.exp(z * 1.1 * dt)); }      // bản đồ: lên xuống để phóng to thu nhỏ
  // glideStep phải đứng sau calc: lúc đó mới có vị trí của thiên thể ở đúng khung hình này
  upload(); calc(); if (tw) glideStep(dt); lensTick(now); if (S.view === 'map') drawMap(); else { drawLand(); glowLand(); lensPut(); } drawTags();
  if (now - ui0 > 120) { ui0 = now; drawCard(); if (S.view === 'land') { drawList(); const f = solar(); if (!hold) $('sun').value = f; } clockTxt(); }
}
// Đồng hồ: dòng trên là giờ ở nơi đang đứng, dòng dưới là ngày (hoặc giờ Trái Đất) và nhiệt độ
function clockTxt() {
  const land = S.view === 'land', away = land && S.at !== 'earth', [hm, dmy] = fmt.format(S.time).split(' '), t = land && heat.here(S.at, { ...SITE[S.at], lat: O.lat ?? SITE[S.at].lat }, S.time, E);
  $('when').textContent = away ? clock(solar()) : hm; $('when').title = away ? 'Giờ ' + BODY[S.at].vi + ': chia một ngày ở đây thành 24 phần' : ''; $('whenS').textContent = (away ? 'Trái Đất ' + hm + ' ' : '') + dmy + (t ? ' · ' + heat.deg(t.c) + ' °C' : ''); $('whenS').title = t ? t.what + '. Nguồn: ' + t.src : '';
}
// Số liệu ở trang mở đầu, tính theo vị trí thật lúc này
const homeFacts = id => {
  if (id === 'all') { const s = Math.round(V.len(Eph.state(new Date()).pos.earth) / 299792.458); return [['Nắng tới Trái Đất sau', Math.floor(s / 60) + ' phút ' + s % 60 + ' giây'], ['Sao Thủy đi một vòng', '88 ngày'], ['Sao Hải Vương đi một vòng', '165 năm']]; }
  const st = Eph.state(new Date()), r = V.len(st.pos[id]) / AU, d = Math.abs(BODY[id].day), a = [], far = V.len(V.sub(st.pos[id], st.pos.earth));
  a.push(r > .97 && r < 1.03 ? ['Cách Mặt Trời', num(r * AU / 1e6) + ' triệu km'] : r < 1 ? ['Mặt Trời to hơn ở Trái Đất', num(1 / r, 1) + ' lần'] : ['Mặt Trời nhỏ hơn ở Trái Đất', num(r, r < 10 ? 1 : 0) + ' lần']);
  const m = Math.round(d * 1440); a.push(['Một ngày dài', d < 2 ? Math.floor(m / 60) + ' giờ' + (m % 60 ? ' ' + m % 60 + ' phút' : '') : num(d, d < 20 ? 1 : 0) + ' ngày Trái Đất']);
  if (id !== 'earth') a.push(['Cách Trái Đất', far < 1e6 ? num(Math.round(far / 1e3) * 1e3) + ' km' : num(far / 1e6) + ' triệu km']); return a;
};
const home3d = v => { if (!v) camNorm(); S.home = v; trip = null; shiftY = 0; S.orbit = S.trail = S.belt = !v; if (!calm) setPlay(v); };
const still = async () => { while (trip) await wait(30); };      // đang chuyển nơi thì đợi tới nơi đã
// Về trang mở đầu từ bất cứ đâu
let homing = false; async function goHome() {
  if (S.home || homing) return; homing = true; cover('Đang về trang đầu', 'home'); await wait(520); while (going) await new Promise(r => setTimeout(r, 50)); await uncover(3800);
  evN++; evOpen(false); inOpen(false); hush(); if (S.wide) $('wx').click(); document.exitPointerLock?.(); tw = null; S.lock = false; noCard = null;
  if (S.view === 'land') $('toMap').onclick(); S.mSel = 'sun'; S.time = Date.now(); fresh = true; back = null; calc(); home3d(true); front.enter(); await wait(60); fade.classList.add('off'); homing = false;
}
const front = makeHome({ SITE, BODY, events: EVENTS, first: 'mars', show: homeShow, warm: homeWarm, hot: id => { hotId = id; }, hit: homeHit, drag: homeDrag, facts: homeFacts, leave: () => home3d(false), home: goHome,
  land: async (id, done) => { if (!calm) { await still(); dive(id); await wait(620); } return go(id, undefined, done); }, event: goEvent,
  map: async done => { await still(); const all = !S.mZ; done(); if (all) back = null; else S.time = Date.now(); focus(null); mv.d = 2.2; S.mSel = 'sun'; if (all && !calm) setPlay(true); } });      // từ toàn hệ sang bản đồ: giữ nguyên góc nhìn và ngày giờ, chỉ lùi ra
window.APP = { front, mcam, get relics() { return relics; }, get mb() { return mb; }, get clouds() { return clouds; }, get city() { return city; }, heat, meteors, get O() { return O; }, me, get T() { return T; }, man, S, L, go, focus, sunTo, glide, pick, get E() { return E; }, gl, land, get rel() { return rel; }, get soil() { return soilD; }, calc };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ at: S.at, time: S.time, az: S.az, alt: S.alt, fov: S.fov, view: S.view, sel: S.sel }));
const start = async d => { const keep = d && SITE[d.at]; if (keep) Object.assign(S, d); await go(keep ? d.at : 'mars', { keep }); if (keep) { front.skip(); S.view = d.view; S.sel = d.sel; ui(); } else { $('toMap').onclick(); S.mSel = 'sun'; S.time = Date.now(); fresh = true; calc(); drawMap(); home3d(true); front.ready(); for (const t of Object.values(tex)) t.base.then(() => fineQ.push(() => gl.initTexture(t))); } requestAnimationFrame(frame); };      // mở trang là vào trang mở đầu, nền là Bản đồ hệ
hot?.ready ? hot.ready(start) : start(hot?.data);
