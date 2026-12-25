// Phobos: vệ tinh nhỏ hình củ khoai, chỗ nào cũng dốc, chân trời chỉ cách vài km. Mỗi chỗ đáp có một khung phẳng riêng, "lên" là ngược hướng trọng lực ở đó.
// Charon (cha) dùng chung cách này: thân lớn hơn nhiều nhưng độ cong cũng nằm sẵn trong bản đồ độ cao.
// Ganymede (gan) dùng gần hết phần của Charon, thêm mặt băng nứt thành khối (textures/<chỗ>-nut.jpg, d.nut là chuỗi thì mượn ảnh của chỗ đó) ở chỗ băng lộ ra.
// Dione, Rhea, Tethys (gan + dio) theo Ganymede nhưng mặt đất sáng và mịn hơn, vách có vệt trượt kéo dài xuôi sườn thay cho đá nứt thành khối. vx: vân ở xa đậm hay nhạt.
// Mimas (gan + dio) như Rhea, Tethys. Deimos (min) như Phobos nhưng đất êm vì phủ bụi dày, chỉ đặt đúng các tảng đo từ ảnh.
// Ariel, Umbriel, Oberon, Proteus (gan + dio + bd): nắng rất thấp nên bóng dài của khối lớn tính ngay trong shader đất (MONO), bóng tảng nhỏ kéo theo độ dốc.
// Iapetus (gan) đất đen phủ trên băng trắng: màu đất là g, màu băng là bang2, ranh giới nằm sẵn trong ảnh -near, -far.
// Ceres (gan + cer): đất sẫm phủ muối trắng, hướng mặt đất và độ sáng lấy từ ảnh nên từng vết nứt trên vòm muối đều nằm đúng chỗ.
// Callisto (thap, val) cũng vậy; tháp băng và bóng dài của tháp nằm ở callisto.js.
// Jezero trên Sao Hỏa (ma) mượn cách tải và các tảng đá, phần còn lại ở jezero.js.
// textures/<chỗ>.bin: ba lớp độ cao rồi ảnh màu 128x128 phủ hết lớp độ cao cuối (128 = giữ nguyên màu), sau cùng là danh sách tảng đá đo từ ảnh (Monolith) hoặc danh sách tháp băng (Callisto).
// Sao chổi 67P (cg): không có hố va chạm, bóng nắng lấy từ hai ảnh độ sâu ở saochoi.js, vách là lưới riêng cũng ở đó.
// -near, -far: R và G là hướng mặt đất về đông và về nam, B là độ sáng x 100. -hz: góc núi che theo 32 hướng, mỗi hướng một ô
import { stoneMat, scatter, topMap, rnd, SH4 } from './bang.js';
import { shadowMat } from './rockfar.js';
import { CALP, nearTower } from './callisto.js';
import { CGP, HZG, HAT } from './saochoi.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* Nắng có bị núi che không: so độ cao Mặt Trời với góc che ở hướng đó. Quanh chân (70 m) thì lấy kết quả tính từ địa hình đầy đủ.
   hzA: hai ô ảnh kẹp hướng nắng, hzW: [1/bề rộng vùng, dời x, dời z, phần lẻ giữa hai ô], hzB: độ cao Mặt Trời theo thang của ảnh */
export const HZP = `uniform sampler2D hzT;uniform vec3 sl;uniform vec4 hzA,hzW;uniform float hzB;
float hzS(vec2 p,vec2 c,float n){vec2 u=p*hzW.x+hzW.yz,e=abs(u-.5),q=clamp(u,.003125,.996875)*vec2(.125,.25);
float h=mix(textureLod(hzT,q+hzA.xy,0.).r,textureLod(hzT,q+hzA.zw,0.).r,hzW.w);
return mix(n,mix(1.,smoothstep(-.0057,.0057,hzB-h),1.-smoothstep(.46,.497,max(e.x,e.y))),smoothstep(70.,350.,length(p-c)));}
`;
const MONO = `uniform vec2 mnP[9];uniform vec4 mnS,mnO;
float mono(vec3 w,float d){vec2 o=w.xz-mnO.xy;float u=-dot(o,mnS.xy);if(u<3.)return 1.;float v=o.x*mnS.y-o.y*mnS.x;if(abs(v)>mnO.w)return 1.;float y=(w.y+u*mnS.z-mnS.w)/mnO.z;if(y>8.6)return 1.;
y=max(y,0.);int i=min(int(y),7);vec2 e=mix(mnP[i],mnP[i+1],min(y-float(i),1.));float f=.15+u*.0032+d*.0011;return 1.-smoothstep(-f,f,v-e.x)*smoothstep(-f,f,e.y-v)*(1.-smoothstep(8.-f*.3,8.+f*.3,y));}
`;      // bóng Monolith (và khối lớn ở nơi nắng rất thấp, c.bd) ở ngoài vùng bản đồ bóng. mnP: mép trái, mép phải của tảng theo từng nấc cao, nhìn từ phía Mặt Trời; mnS: [hướng nắng x, z, tang độ cao, độ cao nấc đầu]; mnO: [chỗ tảng x, z, bề cao một nấc, nửa bề ngang]
// Bản cho đá: đá ở ngoài vùng bản đồ bóng cũng tối khi nằm trong bóng dài của Monolith. Bỏ 16 m quanh chân để tảng không tự che mình
export const HZR = HZP.replace('float hzS(', 'float hzQ(') + '#ifdef MONO\n' + MONO.replace('if(u<3.)', 'if(u<(mnO.z>3.4?30.:16.)||d<45.)') + '#define hzS(a,b,n) (hzQ(a,b,n)*mono(wp,length(wp-pc)))\n#else\n#define hzS(a,b,n) hzQ(a,b,n)\n#endif\n';
export function sunCell(U, d, az, alt) {
  const k = ((az / 11.25) % 32 + 32) % 32, i = Math.floor(k) & 31, j = (i + 1) & 31, [w, x, z] = d.hzW;
  U.hzA.value.set((i & 7) / 8, (i >> 3) / 4, (j & 7) / 8, (j >> 3) / 4); U.hzW.value.set(1 / w, .5 - x / w, .5 - z / w, k - Math.floor(k)); U.hzB.value = (alt + 35) / 105;
}

/* ----- Tải dữ liệu ----- */
const HT = {};                                 // vân đất dùng chung cho mấy chỗ đáp (d.hat): [ô 4,4 m bụi lẫn sỏi, ô 52 m hố nhỏ và đá]. R, G là độ dốc, B là đậm nhạt; là mô phỏng
export async function loadPho(THREE, k, d, b, ani) {
  const hat = d.hat && (HT[d.hat] ||= Promise.all(['-dat', '-vua'].map(f => new THREE.TextureLoader().loadAsync('textures/' + d.hat + f + '.jpg'))).then(t => t.map(x => Object.assign(x, { flipY: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: Math.min(8, ani), needsUpdate: true }))).catch(e => { console.warn('Không tải được vân đất', d.hat, e); delete HT[d.hat]; return null; }));      // thiếu ảnh thì dùng vân tính sẵn như các nơi khác
  let o = 0; d.g = d.lv.map(([n]) => { const a = new Int16Array(b, o, n * n); o += n * n * 2; return a; });
  const c = new Uint8Array(b, o, 49152), cs = d.lv.at(-1)[0] * d.lv.at(-1)[1]; o += 49152;
  if (d.thap) { const a = new Int16Array(b, o), near = nearTower(d.tower = Array.from({ length: a[0] }, (_, i) => { const v = a.subarray(1 + i * 6, 7 + i * 6); return [v[0] * (d.tk || .5), v[1] * (d.tk || .5), v[2] / 1000, v[3] / 1000, v[4] / 1000, Math.floor(v[5] / 400), v[5] % 400 * Math.PI / 180]; })); d.alb = d.tk ? () => .45 : (x, z) => .47 + .4 * near(x, z); }      // [x, z, tỉ lệ cao, rộng, dài, mẫu số, góc xoay]; alb: gần tháp thì nhiều băng vụn
  else if (o < b.byteLength) { const a = new Int16Array(b, o); d.boul = Array.from({ length: a[0] }, (_, i) => [a[1 + i * 4] / 10, a[2 + i * 4] / 10, a[3 + i * 4] / 100, a[4 + i * 4] / 100]); }      // [x, z, bề ngang, chiều cao] (m)
  d.mau = (x, z, C) => { const u = clamp((x / cs + .5) * 128 - .5, 0, 126.999), v = clamp((z / cs + .5) * 128 - .5, 0, 126.999), i = u | 0, j = v | 0, p = u - i, q = v - j, t = (j * 128 + i) * 3, m = n => ((c[t + n] * (1 - p) + c[t + 3 + n] * p) * (1 - q) + (c[t + 384 + n] * (1 - p) + c[t + 387 + n] * p) * q) / 128; C.r *= m(0); C.g *= m(1); C.b *= m(2); return C; };
  const T = new THREE.TextureLoader(), [near, far, hz, nut] = await Promise.all(['-near.jpg', '-far.jpg', '-hz.webp', ...(d.nut ? ['-nut.jpg'] : [])].map((f, i) => T.loadAsync('textures/' + (i > 2 && typeof d.nut === 'string' ? d.nut : k) + f)));
  Object.assign(near, { flipY: false, anisotropy: Math.min(8, ani), needsUpdate: true }); Object.assign(far, { flipY: false, anisotropy: 4, needsUpdate: true });
  Object.assign(hz, { flipY: false, format: THREE.RedFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });
  if (nut) d.vo = Object.assign(nut, { flipY: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: Math.min(8, ani), needsUpdate: true });      // vân băng nứt thành khối, lặp lại
  d.near = near; d.far = far; d.hz = hz; d.lum = () => 1; if (hat) d.hatT = await hat;
}

/* ----- Độ cao ----- */
// Nội suy trơn bậc ba để ô 2–5 m không lộ cạnh phẳng khi đứng gần
function cubic(a, n, x, y) {
  x = clamp(x, 1, n - 2.001); y = clamp(y, 1, n - 2.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, u2 = u * u, v2 = v * v, u3 = u2 * u, v3 = v2 * v;
  const a0 = 1 - 3 * u + 3 * u2 - u3, a1 = 4 - 6 * u2 + 3 * u3, a2 = 1 + 3 * u + 3 * u2 - 3 * u3, b0 = 1 - 3 * v + 3 * v2 - v3, b1 = 4 - 6 * v2 + 3 * v3, b2 = 1 + 3 * v + 3 * v2 - 3 * v3;
  let o = (j - 1) * n + i - 1; const r = () => { const t = a[o] * a0 + a[o + 1] * a1 + a[o + 2] * a2 + a[o + 3] * u3; o += n; return t; };
  return (r() * b0 + r() * b1 + r() * b2 + r() * v3) / 36;
}
const FOOT = 11, FCHA = 16;                   // mẫu Monolith, tảng băng lớn Charon: mặt đất nằm dưới gốc mẫu 11 m, 16 m
export function phoHeight(d, c, { cr, fbm, s }) {
  const { g, lv } = d, at = (i, x, z) => { const [n, w, q] = lv[i]; return cubic(g[i], n, x / w + n / 2, z / w + n / 2) * q; };
  const dem = (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); let i = 0; while (i < lv.length - 1 && m > lv[i][0] * lv[i][1] / 2 * .97) i++; const e = lv[i][0] * lv[i][1] / 2, w = i < lv.length - 1 ? sm(e * .7, e * .97, m) : 0; return w ? at(i, x, z) * (1 - w) + at(i + 1, x, z) * w : at(i, x, z); };
  const H = (x, z) => {
    const q = Math.hypot(x, z); let y = dem(x, z); if (q > 1900) return y; const e = 1 - sm(1500, 1900, q);
    let k = .5 * fbm(x / 21, z / 21, s + 11, 3) + .1 * fbm(x / 2.7, z / 2.7, s + 9, 3), f = 1; if (d.hat && q < 260) k += .08 * fbm(x / 1.3, z / 1.3, s + 15, 2) * (1 - sm(180, 260, q));      // có ảnh vân đất thì lưới gần chân mịn 0,35 m: thêm cục đất
    if (c.cha) {      // lưới ở đây thô 16 m nên thêm gò thấp; hố nhỏ thưa vì Charon ít hố nhỏ
      const w = Math.hypot(x - c.hero[0], z - c.hero[1]); k += 1.5 * fbm(x / 58, z / 58, s + 13, 3) * sm(2, 40, q) + .7 * cr(x, z, 74, 60) * sm(26, 60, w) + 2.2 * Math.exp(-Math.max(0, w - 13) / 7);
    } else if (c.mono) { f = sm(15, 24, q); y += 1.5 * Math.exp(-Math.max(0, q - 11) / 6); }      // bụi và đá vụn dồn quanh chân Monolith
    else if (c.gan) { f = c.vx ? 1.1 : c.dio ? .8 : .45; k = (c.dio && !c.vx ? .2 : .55) * k +  1.8 * Math.exp(-Math.max(0, Math.hypot(x - c.hero[0], z - c.hero[1]) - 19) / 8); }      // băng vụn dồn quanh chân mảng băng lớn
    else if (c.thap) f = .4;
    else if (c.cg) { f = 0; k = .45 * k + 1.6 * Math.exp(-Math.max(0, Math.hypot(x - c.hero[0], z - c.hero[1]) - 20) / 7); }      // bãi bụi mịn, bụi dồn quanh chân khối lớn
    else if (c.ma) { f = 0; k *= .16; }      // Jezero: lưới đã mịn 0,5 m, chỉ thêm chút gồ ghề
    else if (c.min) { f = .3; k *= .75; }      // Deimos: lớp bụi dày nên đất mịn, hố nhỏ nào cũng nông
    if (f) k += f * (.75 * (cr(x, z, 5, 40) + cr(x, z, 12, 50)) + (c.mono ? .5 : .8) * cr(x, z, 31, 55));
    return y + e * k;
  };
  return Object.assign(H, { dem, blk: c.thap ? null : blocks(d, c) });
}
// Tảng đá: ở Monolith theo ảnh tàu Mars Global Surveyor, ở miệng hố Stickney thì rải ngẫu nhiên theo luật số tảng giảm dần theo cỡ
function blocks(d, c) {
  const r = rnd(c.mono ? 41 : 77), out = []; if (d.boul) for (const b of d.boul) out.push(b); if (c.gan || c.min || c.cg || c.ma) return out;
  if (c.cha) {      // băng lở: vài tảng cạnh chỗ đứng đặt sẵn cho cân cảnh, còn lại rải từng đám, thưa dần theo cỡ
    const a0 = c.look[0] * Math.PI / 180, put = (a, q, w, h) => out.push([Math.sin(a0 + a) * q, -Math.cos(a0 + a) * q, w, h]);
    for (const p of [[.5, 62, 9, 5.5], [.66, 78, 5, 3], [.44, 118, 15, 9.5], [.8, 150, 22, 13], [-.12, 210, 17, 10], [.2, 330, 26, 15], [-.95, 60, 7, 4], [.05, 74, 3.4, 1.9]]) put(...p);
    for (let i = 0; i < 900 && out.length < 230; i++) { const a = r() * 6.283, q = 16 + 1500 * r() ** .75, w = Math.min(30, 2.1 * r() ** -.5), x = Math.sin(a) * q, z = Math.cos(a) * q, g = Math.sin(x / 97 + 1.3 * Math.sin(z / 143)) + Math.sin(z / 81 + 1.7 * Math.sin(x / 119)); if (g < .25 + r() * .9 || q < w * 2.4 + 8 || Math.hypot(x - c.hero[0], z - c.hero[1]) < 24 + w) continue; out.push([x, z, w, w * (.42 + .3 * r())]); }
    return out;
  }
  if (c.mono) for (let i = 0; i < 64; i++) { const a = r() * 6.283, q = 15 + 34 * r() ** 1.7, w = Math.min(3.4, .55 * r() ** -.55); out.push([Math.sin(a) * q, Math.cos(a) * q, w, w * (.45 + .3 * r())]); }      // mảnh vỡ dưới chân tảng
  else {      // miệng hố Stickney: vài tảng quanh chỗ đứng đặt sẵn cho cân cảnh ([phía trước, bên phải, bề ngang, tỉ lệ cao] so với hướng nhìn lúc đáp), một bãi đá vỡ thưa dần ra xa, rồi các tảng lớn trên sườn
    const a0 = c.look[0] * Math.PI / 180, s0 = Math.sin(a0), c0 = Math.cos(a0), dat = (f, g, w, k) => out.push([s0 * f + c0 * g, s0 * g - c0 * f, w, w * k]);
    for (const p of [[-1.6, -5.6, 2.5, .62], [-.9, -3.6, 1.05, .6], [.6, -3, .62, .55], [2.6, -7.6, 1.5, .66], [3.3, -6.1, 1.0, .6], [4.6, -10.6, 2.1, .6], [7.8, -5, 1.25, .62], [6.4, -2.4, .7, .6], [11, -12, 1.7, .6], [13, -7, 1.1, .62], [-2.4, 2.4, .85, .58], [-1.2, 5.4, .6, .6], [2.8, 4.4, .75, .6], [5.6, 8.4, 1.2, .55], [9, 3.6, .8, .62], [17, 2.4, 1.35, .6], [23, -5, 2.2, .62], [19, 13, 1.7, .55], [31, -17, 3.1, .6], [38, 9, 2.7, .58], [52, -8, 3.6, .6], [-3.4, -2.2, .8, .6], [-4.2, -7.2, 1.3, .62], [-2.2, -.9, .42, .6], [.4, -8.8, 1.1, .6], [1.6, -4.9, .55, .6], [-3.6, 4.6, .95, .56], [.6, 7.2, .7, .6], [4, -3.4, .5, .62], [8.6, -8.4, .9, .58], [15, -4.4, 1.0, .6], [12, 7, .9, .56], [-5, -3.1, .8, .62], [-4.4, -4.7, 1.2, .6], [-5.3, 3, .62, .6], [-4.2, 3.7, .5, .6], [-2.9, -3.5, .5, .6], [-2.5, 4, .7, .58], [-1.5, 3, .45, .6], [-3.1, -5.2, .6, .6]]) dat(...p);
    for (const o of out.slice()) for (let i = 0; i < 9; i++) { const a = r() * 6.283, q = o[2] * (.5 + .75 * r() ** 1.6) + .1, w = Math.min(o[2] * .4, .15 + .3 * r() ** 2.2), x = o[0] + Math.sin(a) * q, z = o[1] + Math.cos(a) * q; if (Math.hypot(x, z) > 1.4 && Math.abs(x * c0 + z * s0) > 1) out.push([x, z, w, w * (.5 + .25 * r())]); }      // đá vụn dồn quanh chân từng tảng
    const lo = (x, z, w) => { const f = x * s0 - z * c0, g = x * c0 + z * s0; return f > -14 && f < 2 && Math.abs(g) < 1.9 + w * .6; };      // lối máy quay đi phía sau người
    const xa = (x, z, w) => !lo(x, z, w) && out.every(o => Math.hypot(x - o[0], z - o[1]) > (w + o[2]) * .5) && Math.hypot(x, z) > w * .6 + 2.2;
    for (let i = 0; i < 260; i++) { const a = r() * 6.283, q = 3 + 62 * r() ** .75, w = Math.min(2.4, .42 * r() ** -.48), x = Math.sin(a) * q, z = Math.cos(a) * q; if (xa(x, z, w)) out.push([x, z, w, w * (.45 + .25 * r())]); }
    for (let i = 0; i < 230; i++) { const a = r() * 6.283, q = 34 + 1100 * r() ** .72, w = Math.min(14, 2 * r() ** -.42), x = Math.sin(a) * q, z = Math.cos(a) * q; if (xa(x, z, w)) out.push([x, z, w, w * (.42 + .26 * r())]); }
    for (let i = 0; i < 60; i++) { const a = a0 + (r() - .5) * 3.4, q = 900 + 3300 * r() ** .7, w = Math.min(46, 8 * r() ** -.42), x = Math.sin(a) * q, z = -Math.cos(a) * q; if (xa(x, z, w)) out.push([x, z, w, w * (.45 + .3 * r())]); }      // trong lòng hố, chỉ thấy khi nhảy lên cao
    for (let i = 0; i < 190; i++) { const t = r(), a = a0 - .28 + 1.4 * t, lo = 4700 + 2400 * clamp((.55 - t) / .55, 0, 1), hi = 8650 - 2300 * clamp((t - .35) / .65, 0, 1), q = lo + (hi - lo) * r(), w = Math.min(56, 19 * r() ** -.42), x = Math.sin(a) * q, z = -Math.cos(a) * q; if (xa(x, z, w)) out.push([x, z, w, w * (.5 + .3 * r())]); }      // bờ hố bên kia, cách 5–9 km: phần duy nhất của đồi xa nhìn thấy được từ chỗ đáp
  }
  return out;
}

/* ----- Mặt đất -----
   Gần chân: hướng mặt đất lấy từ lưới; từ 90–160 m trở ra thì lấy từ ảnh, rồi cộng hố nhỏ và vân đất ở nhiều cỡ để nhìn xa vẫn thấy chi tiết.
   Góc núi che tính ở đỉnh lưới cho nhẹ. Bụi Phobos sẫm và xốp nên sáng đều tới mép, chói dần khi nắng ở sau lưng (Lommel–Seeliger) */
// Có ảnh vân đất (d.hatT): mỗi tầm nhìn đọc một, hai lớp, càng xa dùng ô càng to. Tự đưa độ co giãn vào để card đồ họa bỏ qua được lớp không dùng
const HATP = `uniform sampler2D dA,dB;vec2 sg;const mat2 r1=mat2(.8,-.6,.6,.8),r2=mat2(.28,.96,-.96,.28),r3=mat2(-.6,.8,-.8,-.6);const vec3 G0=vec3(.5,.5,0.);
vec2 gX,gY;vec3 o1(sampler2D t,vec2 u,float s,mat2 R){vec3 a=texture2DGradEXT(t,R*u,R*gX/s,R*gY/s).rgb-G0;return vec3((a.rg*R)*4.25,a.b*2.);}
vec3 o5(sampler2D t,vec2 u,mat2 R){vec3 a=texture2DLodEXT(t,R*u,5.).rgb-G0;return vec3((a.rg*R)*4.25,a.b*2.);}      // bản đã làm mờ, để trừ đi các gò lớn
`, HATB = `      sg=sl2;{gX=dFdx(p);gY=dFdy(p);vec2 sd=vec2(0.);float bd=1.,a=1.-smoothstep(12.,34.,dd),h=smoothstep(7.,20.,dd)*(1.-smoothstep(50.,130.,dd)),b=smoothstep(16.,48.,dd)*(1.-smoothstep(280.,700.,dd)),e=smoothstep(70.,260.,dd)*(1.-smoothstep(1100.,2600.,dd)),j=smoothstep(2200.,5000.,dd)*(1.-smoothstep(14000.,22000.,dd)),f=smoothstep(300.,1000.,dd)*(1.-smoothstep(5500.,12000.,dd))*(1.-.35*j),gz=dot(normalize(vec3(-sl2.x,1.,-sl2.y)),normalize(cameraPosition-wp)),mk=1.;gz=.22+.78*smoothstep(.05,.42,gz)*(1.-.45*smoothstep(.45,.85,gz)*smoothstep(25.,70.,dd));if(e>0.||f>0.)mk=.45+.9*smoothstep(.38,.62,texture2DGradEXT(gx,p.yx/1300.+.21,gX.yx/1300.,gY.yx/1300.).a*.6+texture2DGradEXT(gx,p/370.+.6,gX/370.,gY/370.).a*.4);      // gz: nhìn sát mặt đất thì vân bớt gắt, không thì thành vệt dài
      if(a>0.){vec3 q=o1(dA,p/4.4,4.4,mat2(1.));sd+=a*q.xy;bd*=mix(1.,q.z*sqrt(q.z),a);}
      if(h>0.){vec2 u=p/11.+.17;vec3 q=o1(dA,u,11.,r3),w=o5(dA,u,r3);sd+=h*(q.xy-.9*w.xy);q.z/=max(w.z,.5);bd*=mix(1.,q.z*q.z,h);}
      if(b>0.){vec3 q=o1(dB,p/52.,52.,r1);sd+=b*.88*q.xy;bd*=mix(1.,q.z*sqrt(q.z),b);}
      if(e>0.){vec3 q=o1(dB,p/230.+.3,230.,r2);e*=mk;sd+=e*1.2*q.xy;bd*=mix(1.,q.z*q.z*q.z,min(e,1.));}
      if(f>0.){vec3 q=o1(dB,p/1150.+.6,1150.,r3);f*=mk;sd+=f*2.5*q.xy;q.z*=q.z;bd*=mix(1.,q.z*q.z,min(f,1.));}
      if(j>0.){vec3 q=o1(dB,p/2700.+.83,2700.,r1);sd+=j*1.9*q.xy;bd*=mix(1.,q.z*sqrt(q.z),j);}      // hố rộng vài trăm mét trên bờ hố bên kia
      al*=bd*(1.+.4*(texture2D(gx,p.yx/83.+.37).a-.5));sl2+=sd*gz;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.55);}`;
export function phoMat(THREE, c, d, airU, low, tex) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); if (c.mono || c.bd) m.defines = { ...m.defines, MONO: 1 }; if (c.cha || c.gan) m.defines = { ...m.defines, CHA: 1 }; if (c.gan) m.defines.GAN = 1; if (c.dio) m.defines.DIO = 1; if (c.thap) m.defines = { ...m.defines, CAL: 1 }; if (c.val) m.defines.VAL = 1; if (c.min) m.defines = { ...m.defines, MIN: 1 }; if (c.cg) m.defines = { ...m.defines, CG: 1 }; const ic = (c.val || c.gan) && new THREE.Color(c.bang2[0]).lerp(new THREE.Color(c.bang2[1]), .45);
  if (d.hatT) m.defines = { ...m.defines, HAT: 1 };
  m.onBeforeCompile = s => {
    const W = ([n, w, x, z]) => new THREE.Vector4(1 / (n * w), .5 - x / (n * w), .5 - z / (n * w), n);
    Object.assign(s.uniforms, airU, { low: { value: low }, tN: { value: d.near }, tF: { value: d.far }, wN: { value: W(d.nearW) }, wF: { value: W(d.farW) }, gx: { value: tex.grit }, ct: { value: tex.pit } }, tex.scar && { vt: { value: tex.scar } }, d.vo && { kt: { value: d.vo } }, d.hatT && { dA: { value: d.hatT[0] }, dB: { value: d.hatT[1] } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,wn;varying float hv;uniform vec3 pc;uniform vec2 hq;uniform float low,sv;\n' + HZP)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;wn=normal;if(low>0.){vec2 w=abs(wp.xz-hq);float dy=3.*(1.-smoothstep(145.,160.,max(w.x,w.y)));transformed.y-=dy;wp.y-=dy;}' + (c.thap || c.cg ? 'hv=1.;' : 'hv=hzS(wp.xz,pc.xz,sv);'));
    s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + (d.hatT ? SH4 : '')).replace('#include <common>', '#include <common>\nvarying vec3 wp,wn;varying float hv;uniform sampler2D tN,tF,gx,ct,vt,kt;uniform vec4 wN,wF;uniform vec3 pc;\n#ifdef HAT\n' + HATP + '#endif\n#ifdef MONO\n' + MONO + '#endif\n#ifdef CG\nuniform vec3 sl;\n' + CGP + '#endif\n#ifdef CAL\n#ifdef VAL\nuniform vec3 sl;\n#endif\n' + CALP + 'vec2 RO(vec2 p){return vec2(.8*p.x+.6*p.y,.8*p.y-.6*p.x);}vec2 RB(vec2 g){g-=.50196;return vec2(.8*g.x-.6*g.y,.6*g.x+.8*g.y)+.50196;}\n#else\n#define RO(p) (p)\n#endif\n' + (c.cer ? 'float cq=0.;\n#define CER\n' : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 p=wp.xz,uN=p*wN.x+wN.yz,uF=p*wF.x+wF.yz,eN=abs(uN-.5),eF=abs(uF-.5);float dd=length(wp-pc),kN=1.-smoothstep(.45,.495,max(eN.x,eN.y)),kF=1.-smoothstep(.45,.495,max(eF.x,eF.y));
      vec3 im=mix(texture2D(tF,uF).rgb,texture2D(tN,uN).rgb,kN);vec2 g=im.rg*2.-1.;g=-g/sqrt(max(1.-dot(g,g),.04));
      vec2 sl2=-wn.xz/max(wn.y,.1);sl2=mix(sl2,g,kF*smoothstep(${c.cg ? '12.,60.' : '90.,160.'},dd));float al=mix(1.,im.b*2.55,kF);
      #if defined(VAL)||defined(GAN)
      float al0=al,rag=0.;
      #endif
      #ifdef HAT
${HATB}
      #else
      vec4 a1=texture2D(ct,vec2(p.x*.843+p.y*.537,p.y*.843-p.x*.537)/47.),a2=texture2D(ct,p.yx/170.+.3),b1=texture2D(gx,RO(p)/9.),b2=texture2D(gx,vec2(p.y*.8+p.x*.6,p.y*.6-p.x*.8)/71.+.37);
      #ifdef CAL
      b1.rg=RB(b1.rg);
      #endif
      #ifdef CHA
      #ifdef GAN
      #ifdef DIO
      const float VN=60.,hb=.2,hc=.62,hs=1.;      // Dione: vân vách kéo dài theo chiều dốc, đất mịn hơn nên vân nhỏ dịu, hố nhỏ rõ
      float hn=mix(.4,${(c.vx || .4).toFixed(2)},smoothstep(400.,2500.,dd));
      #define HN *hn
      #else
      const float VY=1.55,VK=3.8,VA=1.,VN=${c.cer ? '45.' : '200.'},hb=.6,hc=.95,hs=.6;
      #endif
      #ifndef DIO
      const float V1=820.,V2=230.,VC=.05;
      #endif
      float ks=1.-smoothstep(.32,.62,length(sl2));      // vân đất dịu hơn: nắng xiên trên nền thoải làm vân gắt thành đốm đen. ks: vách dốc không có hố nhỏ
      #define KS *ks
      #define KB *.45*ks
      #else
      const float VY=1.55,VN=200.,V1=4800.,V2=1130.,VK=4.6,VC=.45,VA=2.,hb=1.,hc=1.,hs=.6;
      #endif
      const float fb=1900.;
      #ifndef HN
      #define HN
      #endif
      {float w=smoothstep(150.,900.,dd)*(1.-smoothstep(9000.,22000.,dd)),v=1.-smoothstep(250.,1500.,dd),st=length(sl2),mt=smoothstep(.4,.75,st)*smoothstep(VN,VN*4.,dd)*(1.-smoothstep(14000.,40000.,dd));vec4 e=texture2D(gx,p.yx/563.+.61),f=texture2D(gx,p/29.+.13);
      #ifdef DIO
      mt*=smoothstep(.6,.85,st);if(mt>0.){const mat2 R=mat2(.566,-.824,.824,.566);vec2 o=R*p,s=R*sl2;float k=s.y*s.y/(st*st+1e-4),y=wp.y,z=1.-smoothstep(900.,2600.,dd);const vec2 m=vec2(.489,.493);vec3 a=texture2D(kt,vec2(o.x,y)/390.).rgb,b=texture2D(kt,vec2(o.y,y)/390.+.37).rgb,c=texture2D(kt,vec2(y,o.x)/97.+.2).rgb,h=texture2D(kt,vec2(y,o.y)/97.+.6).rgb;
      vec2 q=(a.rg-m+.8*z*(c.gr-m.yx))*k,r=(b.rg-m+.8*z*(h.gr-m.yx))*(1.-k);al*=mix(1.,k*a.b*mix(1.,c.b*1.78,.7*z)*1.78+(1.-k)*b.b*mix(1.,h.b*1.78,.7*z)*1.78,.8*mt);sl2+=3.2*mt*(vec2(q.x+r.y*sign(s.x),q.y*sign(s.y)+r.x)*R);}      // vách băng nứt thành khối cỡ 4–45 m và 1–10 m. R: xoay về hướng chạy của vách chính
      #else
      if(mt>0.){float k=sl2.y*sl2.y/(st*st+1e-4),y=wp.y*VY;vec4 a=texture2D(vt,vec2(p.x,y)/V1),b=texture2D(vt,vec2(p.y,y)/V1+.37),c=texture2D(vt,vec2(p.x,y)/V2+.2),h=texture2D(vt,vec2(p.y,y)/V2+.6);vec2 q=(a.rg+.7*c.rg-.85333)*k*k,r=(b.rg+.7*h.rg-.85333)*(1.-k)*(1.-k);float n=k*(.55*a.b+.45*c.b)+(1.-k)*(.55*b.b+.45*h.b)-.47;al*=(1.+VA*mt*n)*(1.-VC*mt*(1.-smoothstep(.0,.035,abs(n+.03))));sl2+=VK*mt*vec2(q.x+r.y*sign(sl2.x),q.y*sign(sl2.y)+r.x);}      // vách dốc: mặt đá nứt thành khối, chiếu ngang để không bị kéo dài
      #endif
      sl2+=.95*w HN*(e.gr-.50196)+.55*v HN*(f.rg-.50196);al*=1.+.6*w HN*(e.a-.5)+.35*v HN*(f.a-.5);
      #ifdef GAN
      #ifndef DIO
      {float m2=smoothstep(.95,1.35,al0)*(1.-smoothstep(500.,1500.,dd));if(m2>0.){m2*=.4+.6*smoothstep(.36,.6,b2.a);float z=1.-smoothstep(20.,80.,dd);vec3 a=texture2D(kt,vec2(.77*p.x+.638*p.y,.77*p.y-.638*p.x)/vec2(124.,88.)).rgb,c=texture2D(kt,vec2(p.y,-p.x)/17.+.2).rgb;a.rg-=vec2(.489,.493);c.rg-=vec2(.489,.493);sl2+=m2*(2.*vec2(.77*a.r-.638*a.g,.638*a.r+.77*a.g)+1.3*z*vec2(-c.g,c.r));al*=mix(1.,a.b*1.78,m2)*mix(1.,c.b*1.78,.75*m2*z);}}      // chỗ băng lộ ra: nứt thành khối cỡ 1–10 m, bụi phủ không đều nên chỗ rõ chỗ mờ
      #endif
      {vec4 k=texture2D(gx,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)/197.+.27);float u=smoothstep(60.,350.,dd)*(1.-smoothstep(3000.,7000.,dd));sl2+=.8*u HN*vec2(.8*k.r-.6*k.g-.1004,.6*k.r+.8*k.g-.7027);al*=1.+.55*u HN*(k.a-.5);rag=.9*u*(k.a-.5)+.6*w*(e.a-.5);
      #ifdef DIO
      rag*=.4;
      if(kF<1.){vec4 q=texture2D(gx,RO(p)/21000.+.13),r=texture2D(gx,p.yx/7300.);float u=(1.-kF)*smoothstep(4000.,12000.,dd);sl2+=u*(1.3*(q.rg-.50196)+.9*(r.gr-.50196));al*=1.+u*(1.1*(q.a-.5)+.8*(r.a-.5));}      // ngoài tầm ảnh đất xa: vân lớn cho khỏi trơn
      #endif
      }      // hạt vài mét, nhìn từ vài trăm mét tới vài km vẫn thấy
      #endif
      }
      #elif defined(CAL)
      const float hs=.30,fb=1500.,hb=.46,hc=.46;
      #elif defined(CG)
      const float hs=0.,fb=900.,hb=.58,hc=.95;
      #define HN *.8
      #elif defined(MIN)
      const float hs=.5,fb=730.,hb=.5,hc=.85;
      #define HN *.5
      #else
      const float hs=1.,fb=730.,hb=1.,hc=1.;
      #endif
      #ifndef KS
      #define KS
      #define KB
      #endif
      #ifndef HN
      #define HN
      #endif
      sl2+=1.25*hs KS*(vec2(.843*a1.r-.537*a1.g-.1536,.537*a1.r+.843*a1.g-.6927)*smoothstep(2.,14.,dd)*(1.-smoothstep(350.,1300.,dd))+1.4*(a2.gr-.50196)*smoothstep(20.,110.,dd)*(1.-smoothstep(1500.,3800.,dd)))+1.2*hb*(b1.rg-.50196)*(1.-smoothstep(200.,700.,dd))+.9*hb*(b2.gr-.50196)*(1.-smoothstep(fb,fb*3.,dd));
      al*=1.+(.8 HN*(b1.a-.5)+.2 KB*b1.b)*(1.-smoothstep(200.,700.,dd))+.6 HN*(b2.a-.5)*(1.-smoothstep(fb,fb*3.,dd))+hs KB*(.16*a1.b+.24*a2.b);
      #ifdef VAL
      if(dd>300.){float w=smoothstep(300.,1600.,dd)*(1.-smoothstep(14000.,32000.,dd));vec4 e=texture2D(gx,p.yx/613.+.61),f=texture2D(ct,p/1570.+.23),h=texture2D(gx,vec2(p.y*.8+p.x*.6,p.y*.6-p.x*.8)/2310.+.11);sl2+=w*(.40*(e.gr-.50196)+.75*(f.rg-.50196)+.34*(h.gr-.50196));al*=1.+w*(.42*(e.a-.5)+.34*f.b+.30*(h.a-.5));}      // đứng cao nhìn xa hàng chục km: thêm hố và vân đất cỡ lớn
      #endif
      if(dd<160.){float n=1.-smoothstep(50.,160.,dd);vec4 a3=texture2D(ct,p.yx/12.7+.55);sl2+=1.15*hs KS*n*(a3.gr-.50196);al*=1.+.16*hs KB*n*a3.b;}
      if(dd<55.){float n=1.-smoothstep(18.,55.,dd);vec4 c1=texture2D(gx,RO(p)/2.3+.19),c2=texture2D(gx,p.yx/.61+.71);
      #if defined(VAL)||defined(GAN)
      n=1.-smoothstep(10.,40.,dd);c1-=.9*(texture2D(gx,RO(p)/2.3+.19,3.5)-vec4(.50196,.50196,0.,.5));      // nắng sát mặt dốc làm lộ mẫu vân lặp lại: bỏ phần thô của mẫu và xen một mẫu xoay hướng khác
      #endif
      #ifdef CAL
      c1.rg=RB(c1.rg);
      #endif
      #if defined(VAL)||defined(GAN)
      vec4 c3=texture2D(gx,vec2(p.x*.29+p.y*.957,p.y*.29-p.x*.957)/3.7+.4);c3.rg-=.50196;c3.rg=vec2(.29*c3.r-.957*c3.g,.957*c3.r+.29*c3.g)+.50196;c1=mix(c1,c3,smoothstep(.4,.6,b2.a+.5*a1.b));
      #endif
      sl2+=hc*n*(1.3*(c1.rg-.50196)+.9*(c2.gr-.50196)*(1.-smoothstep(5.,16.,dd)));al*=1.+n*(.55 HN*(c1.a-.5)+.45 HN*(c2.a-.5)*(1.-smoothstep(5.,16.,dd))+.2 KB*c1.b);}
      #endif
      #ifdef VAL
      {float q=smoothstep(1.25,1.9,al0);diffuseColor.rgb=mix(diffuseColor.rgb*al,vec3(${ic ? ic.toArray().map(x => x.toFixed(4)).join() : '1.'})*(.44+.32*q)*al/max(al0,.5),q);}      // chỗ băng lộ ra: màu của gò băng thay cho màu bụi
      #elif defined(GAN)
      {float q=smoothstep(1.06,1.5,al0+rag*smoothstep(.7,1.1,al0)+(.5*(b2.a-.5)*(1.-smoothstep(fb,fb*3.,dd))+.4*(b1.a-.5)*(1.-smoothstep(200.,700.,dd)))*smoothstep(.8,1.2,al0));diffuseColor.rgb=mix(diffuseColor.rgb*al,vec3(${ic ? ic.toArray().map(x => x.toFixed(4)).join() : '1.'})*(.56+.30*q)*al/max(al0,.5)${c.cer ? '*clamp(pow(al0/2.,1.7),.4,1.6)' : ''},q);${c.cer ? 'cq=q;' : ''}}      // cer: giữ chỗ đậm chỗ nhạt của lớp muối trong ảnh. Băng lộ ra thành mảng, viền rách theo vân đất
      #else
      diffuseColor.rgb*=al;
      #endif`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(-sl2.x,1.,-sl2.y,0.)).xyz);').replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace('#include <lights_fragment_begin>', `{vec3 v=normalize(vViewPosition),l=directionalLights[0].direction;float m0=dot(normal,l),m1=max(dot(normal,v),.2),k;
      #ifdef HAT
      {float b0=max(dot(normalize((viewMatrix*vec4(-sg.x,1.,-sg.y,0.)).xyz),l),.03),x=m0/b0-1.;m0=b0*(x<0.?exp(max(x*1.15,-5.)):1.+x)*smoothstep(-.12,.05,m0+b0*.9);}      // sg: độ dốc chưa kể vân đất. Vân làm khuất nắng thì tối dần, đất xốp không có mép bóng cứng
      #elif defined(CAL)||defined(GAN)
      m0=.5*(m0+sqrt(m0*m0+.03))-.03;
      #else
      m0=.5*(m0+sqrt(m0*m0+.012))-.02;
      #endif
      #ifdef HAT
      k=max(m0,0.)*mix(.64/(m0+m1),.86,.5)*(.36+1.12*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))))*hv;      // pha thêm Lambert: nắng sau lưng vẫn thấy chỗ lồi chỗ lõm
      #elif defined(DIO)
      k=max(m0,0.)*mix(.64/(m0+m1),.736,.55)*(.32+1.24*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))))*hv;      // băng trắng: ánh sáng dội nhiều lần trong hạt nên mặt nào quay về phía nắng thì sáng hẳn lên
      #elif defined(CER)
      k=max(m0,0.)*mix(.64/(m0+m1),.736,.55*cq)*mix(.32+1.24*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))),.8,.65*cq)*hv;      // muối trắng tán sáng đều hơn đất sẫm: nhìn ngược nắng không tối đi, xuôi nắng không cháy sáng
      #else
      k=.64*max(m0,0.)/(m0+m1)*(.32+1.24*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))))*hv;
      #endif
      #ifdef CAL
      if(k>.001)k*=calS(wp,vec3(0.,1.,0.),dd);
      #endif
      #ifdef CG
      vec3 nw=normalize(vec3(-sl2.x,1.,-sl2.y));if(k>.001)k*=cgS(wp,nw);
      #endif
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
      if(k>.001){DirectionalLightShadow q=directionalLightShadows[0];k*=${d.hatT ? 'sh4' : 'getShadow'}(directionalShadowMap[0],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,vDirectionalShadowCoord[0]);
      #ifdef MONO
      vec3 z=vDirectionalShadowCoord[0].xyz;if(k>0.&&(min(z.x,z.y)<0.||max(z.x,z.y)>1.))k*=mono(wp,dd);
      #endif
      }
      #endif
      vec3 E=directionalLights[0].color*k;
      #ifdef CG
      E+=directionalLights[0].color*${HAT('nw')};
      #endif
      #ifdef CAL
      #ifdef VAL
      E+=directionalLights[0].color*csH*(.007+.026*max(0.,dot(normalize(vec3(-sl2.x,1.,-sl2.y)),normalize(vec3(-sl.x,.22,-sl.z)))));      // đồng bằng đang có nắng ở phía đối diện hắt lại vào vách khuất
      #else
      E+=directionalLights[0].color*csH*.011;      // tháp băng và đất sáng quanh đó hắt lại vào chỗ khuất
      #endif
      #endif
      #if NUM_DIR_LIGHTS>1
      E+=directionalLights[1].color*max(dot(normal,directionalLights[1].direction),0.);
      #endif
      #if NUM_HEMI_LIGHTS>0
      E+=getHemisphereLightIrradiance(hemisphereLights[0],normal);
      #endif
      reflectedLight.directDiffuse=E*RECIPROCAL_PI*diffuseColor.rgb;}`);
  }; m.customProgramCacheKey = () => 'phobos' + (c.mono ? 'm' : c.cg ? 'q' : c.min ? 'i' : c.cha ? 'c' : c.dio ? 'd' : c.gan ? 'g' : c.thap ? c.val ? 'tv' : 't' : '') + (ic ? ic.getHexString() : '') + (c.vx || '') + (c.bd ? 'b' : '') + (c.cer ? 'e' : '') + (d.hatT ? 'h' : ''); return m;      // màu băng ghi thẳng trong shader nên phải có trong khóa, không thì nơi sau dùng nhầm màu nơi trước
}

/* ----- Monolith, tảng đá lớn và mảnh vỡ. Đứng lên được ----- */
export function makeBlocks(THREE, kit, H, c, airU, NOISE, sunD, gt, cv) {
  const UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), Qy = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(), r = rnd(9), list = [], g = new THREE.Group();
  const mat = stoneMat(THREE, kit, airU, NOISE, { ...c.da, hz: c.cg ? HZG : HZR, gt, lo: 1 }, cv, c.op || 0), big = []; let hm = null; if (c.mono || c.bd) mat.defines = { ...mat.defines, MONO: 1 };
  for (const [x, z, w, h, l, xo, mk] of H.blk) {      // l, xo: bề dài và góc xoay, chỉ có ở 67P. mk: mẫu số mấy, chỉ có ở Jezero
    const e = Math.max(.6, w * .4), nx = (H(x - e, z) - H(x + e, z)) / (2 * e), nz = (H(x, z - e) - H(x, z + e)) / (2 * e), a = w / 2 / .93, b = l ? h / 1.12 : h / 1.3, y = l ? Math.min(H(x, z), H(x - w * .3, z), H(x + w * .3, z), H(x, z - l * .3), H(x, z + l * .3)) + b * .3 : H(x, z) + b * .4;      // chìm 30% trong bụi
    Q.setFromUnitVectors(UP, P.set(nx + (r() - .5) * .3, 1, nz + (r() - .5) * .3).normalize()).multiply(Qy.setFromAxisAngle(UP, l ? xo + (r() < .5 ? 0 : Math.PI) : r() * 6.283));
    const kr = 1 + Math.floor(r() * 8), o = { k: mk || kr, x, z, y, m: M.compose(P.set(x, y, z), Q, S.set(a * (.92 + .16 * r()), b * (1 + .1 * r()), (l ? l / 1.76 : a) * (.86 + .16 * r()))).toArray(), a: Math.max(w, l || 0) / 2 * .92, b, s: [-nx, -nz, b * .4], q: l ? Math.max(1, w / 5) : c.mw && !c.mono ? w < .5 ? .07 : clamp(w / 2.2, .2, 1) : 0 }; list.push(o);
  }
  const A = scatter(THREE, kit, mat, list, c.cg ? [26, 110, 2600] : c.ma ? [28, 100, 1600] : [45, 200, c.mw ? 9600 : 2600], c.mw && !c.mono ? 0 : 1, c.mw && !c.mono ? 58 : 0); g.add(A.g); for (const m of A.g.children) m.renderOrder = 1;
  let B = null, y0 = 0, top = null; if (c.mono) { airU.mnO.value.set(0, 0, 3.3, 26); y0 = H(0, 0) + FOOT; B = scatter(THREE, kit, mat, [{ k: 0, x: 0, z: 0, m: M.makeTranslation(0, y0, 0).toArray() }], [150, 600, 9000]); g.add(B.g); for (const m of B.g.children) m.renderOrder = 1; top = topMap(kit.geos[0][0], 96); }
  const [hx, hz] = c.hero || [0, 0]; let far = list; if (c.hero) {
    y0 = H(hx, hz) + FCHA; const m = hm = M.makeTranslation(hx, y0, hz).toArray(), e = 24; B = scatter(THREE, kit, mat, [{ k: 0, x: hx, z: hz, m }], [150, 600, 9000]); g.add(B.g); for (const m of B.g.children) m.renderOrder = 1; top = topMap(kit.geos[0][0], 96);
    if (!c.bd) far = [...list, { k: 0, m, s: [(H(hx + e, hz) - H(hx - e, hz)) / (2 * e), (H(hx, hz + e) - H(hx, hz - e)) / (2 * e), FCHA] }];      // chỉ để đổ bóng khi đứng xa
  }
  // Bóng của các tảng ở xa, ngoài vùng bản đồ bóng
  const cut = { value: new THREE.Vector4(0, 0, 45, c.mw ? 9600 : 2600) }, sh = shadowMat(THREE, airU, cv, .3, sunD, cut, 1), by = new Map(), dai = []; if (c.cg) far = []; for (const o of far) (by.get(o.k) || by.set(o.k, []).get(o.k)).push(o);
  for (const [k, v] of by) { const e = new THREE.InstancedMesh(kit.geos[k][2], sh, 0); e.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(v.flatMap(o => o.m)), 16); e.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(v.flatMap(o => o.s)), 3); e.count = v.length; e.frustumCulled = false; e.renderOrder = .5; g.add(e); if (c.bd) dai.push([e.instanceColor, v]); }
  // Mép Monolith nhìn từ phía Mặt Trời, để đổ bóng dài khi đứng xa
  const V = (c.mono || c.bd) && kit.geos[0][1].attributes.position, mp = airU.mnP.value, ft = c.bd ? FCHA : FOOT; let paz = NaN, pal = NaN, nac = 3.3;
  if (c.bd) { let t = 0, w = 0; for (let i = 0; i < V.count; i++) { t = Math.max(t, V.getY(i)); w = Math.max(w, Math.hypot(V.getX(i), V.getZ(i))); } nac = Math.max(3.5, (t + ft) / 8); airU.mnO.value.set(hx, hz, nac, w + 1); }
  // Nắng rất thấp thì bóng tảng nhỏ cũng dài cả trăm mét: lấy độ dốc theo đúng đường bóng đổ, không lấy độ dốc ngay dưới tảng
  const doc = (x, z, al) => {
    for (const o of list) { const L = clamp(o.b * 1.3 / Math.max(.07, al) * .7, 5, 120), e = o.a, a = (H(o.x - x * L, o.z - z * L) - H(o.x, o.z)) / L, b = (H(o.x + z * e, o.z - x * e) - H(o.x - z * e, o.z + x * e)) / (2 * e); o.s[0] = b * z - a * x; o.s[1] = -a * z - b * x; }
    for (const [t, v] of dai) { v.forEach((o, i) => { t.array[i * 3] = o.s[0]; t.array[i * 3 + 1] = o.s[1]; }); t.needsUpdate = true; }
  };
  const sun = u => {
    if (!V) return; const l = Math.hypot(u[0], u[2]) || 1, x = u[0] / l, z = u[2] / l, az = Math.atan2(x, -z); airU.mnS.value.set(x, z, u[1] / l, y0 - ft); if (c.bd && u[1] > 0 && !(Math.abs(az - pal) < .05)) { pal = az; doc(x, z, u[1] / l); } if (Math.abs(az - paz) < .017) return; paz = az;
    for (const e of mp) e.set(99, -99); for (let i = 0; i < V.count; i++) { const v = V.getX(i) * z - V.getZ(i) * x, t = (V.getY(i) + ft) / nac, j = clamp(Math.round(t), 0, 8); if (t < -.5) continue; const e = mp[j]; e.x = Math.min(e.x, v); e.y = Math.max(e.y, v); }
    for (const e of mp) if (e.x > e.y) e.set(0, 0);
  };
  // Mặt đứng của tảng rời lấy đúng theo hình: đưa điểm về hệ của mẫu rồi tra độ cao mặt trên. Ngoài rìa hình thì không có gì
  const inv = new THREE.Matrix4(), mt = [], real = ({ v, k, y }, x, z) => {
    const q = mt[k], f = i => v[i] * x + v[i + 4] * y + v[i + 8] * z + v[i + 12];
    for (let n = 0; n < 3; n++) { const i = Math.round((f(0) - q.a.x) * q.sx), j = Math.round((f(2) - q.a.z) * q.sz), h = i < 0 || j < 0 || i > 63 || j > 63 ? -1e9 : q.h[j * 64 + i]; if (h < -1e8) return -1e9; y += (h - f(1)) / v[5]; } return y;
  };
  let lx = NaN, lz = NaN;
  return {
    g, sun, list: hm ? [...list, { k: 0, m: hm }] : list, top(x, z) {
      let y = -1e9; for (const o of big) if (Math.hypot(x - o.x, z - o.z) < o.a * 1.5) y = Math.max(y, real(o, x, z));
      if (top) { const { a, sx, sz, h } = top, i = Math.round((x - hx - a.x) * sx), j = Math.round((z - hz - a.z) * sz); if (i >= 0 && j >= 0 && i < 96 && j < 96) y = Math.max(y, y0 + h[j * 96 + i]); } return y;
    },
    follow(x, z) { if (Math.hypot(x - lx, z - lz) < 3) return; lx = x; lz = z; A.move(x, z); B?.move(x, z); cut.value.x = x; cut.value.y = z; big.length = 0; for (const o of list) if (Math.hypot(o.x - x, o.z - z) < o.a + 14) { o.v ||= inv.fromArray(o.m).invert().toArray(); mt[o.k] ||= topMap(kit.geos[o.k][0], 64); big.push(o); } },
    dispose() { A.dispose(); B?.dispose(); sh.dispose(); for (const m of g.children) m.dispose?.(); }
  };
}
