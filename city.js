// Bờ sông Sài Gòn ở Thủ Thiêm: nhà, sông, đường, công viên theo OpenStreetMap (textures/saigon.json). x: đông, z: nam, tính bằng mét từ chỗ đứng.
// Cửa sổ, màu tường, cây mọc thêm và cỏ là mô phỏng.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const WATER = -1.6;                    // mặt nước thấp hơn bờ (m)
// Bóng nhà: shm là độ cao mà dưới đó bị nhà khác che nắng, hm là độ cao mái nhà (chia 2)
import { loadVeg, makeVeg } from './veg.js';
import { loadRiver, planRiver, makeRiver } from './river.js';
import { loadQuay, makeQuay } from './quay.js';
import { loadStreet, makeStreet } from './traffic.js';
import { makeWalk, makeMarks, makePave, widen, roadIndex } from './road.js';
import { makePeople } from './people.js';
import { loadPond, planPonds, makePond } from './pond.js';
import { loadProps, planProps, makeProps } from './pho.js';
// Kênh xanh của hm: vệt sáng đèn đường trên mặt đất
export const SHADE = `uniform sampler2D shm,hm;uniform float shk,lk;
float citySun(vec3 p){vec2 q=p.xz/4096.+.5;float m=max(abs(q.x-.5),abs(q.y-.5));return mix(1.,smoothstep(-2.5,2.5,p.y+1.8-texture2D(shm,q).r),step(m,.495)*shk);}
float cityAo(vec3 p,vec3 n){vec2 q=p.xz/4096.+.5,o=n.xz/4096.;float a=textureLod(hm,q+o*10.,HL+2.).r*510.-p.y,b=textureLod(hm,q+o*32.,HL+4.).r*510.-p.y;return 1.-.42*clamp(a/28.,0.,1.)-.3*clamp(b/45.,0.,1.);}
vec3 cityLamp(vec3 p){return lk>.01?texture2D(hm,p.xz/4096.+.5).g*lk*(1.-smoothstep(3.,8.,p.y))*vec3(2.6,1.75,.92):vec3(0.);}`;
const FAR = 4096, NEAR = 256, REF = 1;        // bề rộng hai lớp ảnh nền đất (m); lớp hình (layer) được soi bóng dưới nước

const DROP = new Set([3393, 3394, 3396, 2964, 2984, 3018, 2879, 3142, 1161, 1162, 1280, 1281, 1282, 2920, 2921, 3703, 3704, 3705]);      // các tòa đã có mẫu riêng, và nền vẽ trùng trong bản đồ
// Các tòa dựng riêng bằng Blender (textures/saigon-houses.bin, nén gzip): mỗi cột số lưu dạng hiệu số với đỉnh trước, giải ra 24 byte một đỉnh
async function loadHouses() {
  const [m, z] = await Promise.all(['json', 'bin'].map(e => fetch('textures/saigon-houses.' + e).then(r => { if (!r.ok) throw Error('saigon-houses ' + r.status); return e === 'json' ? r.json() : r.arrayBuffer(); })));
  const bin = await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), A = THREE.InterleavedBufferAttribute;
  return { own: m.own, g: m.m.map(([o, n, i, s, det]) => {
    const buf = new ArrayBuffer(n * 24), h = new Int16Array(buf), b = new Uint8Array(buf);
    for (let c = 0; c < 7; c++) { const a = new Int16Array(bin, o + c * n * 2, n), to = c < 3 ? c : c + 1; let v = 0; for (let k = 0; k < n; k++) h[k * 12 + to] = v += a[k]; }
    for (let c = 0; c < 7; c++) { const a = new Uint8Array(bin, o + n * 14 + c * n, n), to = 16 + c; let v = 0; for (let k = 0; k < n; k++) b[k * 24 + to] = v += a[k]; }
    const x = new Int32Array(bin.slice(o + Math.ceil(n * 21 / 4) * 4, o + Math.ceil(n * 21 / 4) * 4 + i * 4)); for (let k = 1; k < i; k++) x[k] += x[k - 1];
    const g = new THREE.BufferGeometry(), I16 = new THREE.InterleavedBuffer(h, 12), I8 = new THREE.InterleavedBuffer(new Int8Array(buf), 24), U8 = new THREE.InterleavedBuffer(b, 24);
    g.setAttribute('position', new A(I16, 3, 0)); g.setAttribute('fa', new A(I16, 4, 4)); g.setAttribute('normal', new A(I8, 3, 16, true)); g.setAttribute('glo_', new A(U8, 1, 19, true)); g.setAttribute('color', new A(U8, 3, 20, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(x.buffer), 1)); return { g, s, det };
  }) };
}
export async function loadCity(hsh) {
  const get = async f => { const r = await fetch('textures/' + f); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  // Ảnh mặt tiền: 4 x 4 ô, cắt thành 16 lớp để lặp lại và thu nhỏ không bị lem sang ô bên
  const layers = async (f, srgb) => {
    const im = new Image(); im.src = 'textures/' + f; await im.decode(); const n = matchMedia('(pointer:coarse)').matches ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = n * 4; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, n * 4, n * 4); const d = new Uint8Array(n * n * 64);
    for (let l = 0; l < 16; l++) { const s = q.getImageData(l % 4 * n, (l >> 2) * n, n, n).data; for (let y = 0; y < n; y++) d.set(s.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), (l * n + y) * n * 4); }
    return Object.assign(new THREE.DataArrayTexture(d, n, n, 16), { colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  };
  const [j, tow, fac, fam, room, veg, boats, bridge, houses, quay, street, koi, pk] = await Promise.all([get('saigon.json').then(r => r.json()), get('saigon-towers.bin').then(r => r.arrayBuffer()), layers('facade.jpg', true), layers('facade-mask.jpg'), layers('night-rooms.jpg', true), loadVeg('saigon').catch(e => (console.warn('Không tải được cây cỏ:', e), null)), loadRiver().catch(e => (console.warn('Không tải được tàu thuyền:', e), null)), loadRiver('bridge').catch(e => (console.warn('Không tải được cầu Ba Son:', e), null)), loadHouses().catch(e => (console.warn('Không tải được nhà dựng riêng:', e), null)), loadQuay().catch(e => (console.warn('Không tải được bờ kè:', e), null)), loadStreet().catch(e => (console.warn('Không tải được xe cộ:', e), null)), loadPond().catch(e => (console.warn('Không tải được hồ cá:', e), null)), loadProps().catch(e => (console.warn('Không tải được đồ trên phố:', e), null))]);
  const bank = (g, w, c) => { g.lineWidth = w; g.strokeStyle = c; for (const p of quay?.line ?? []) { path(g, p); g.stroke(); } };      // dải dọc bờ kè
  const ring = (a, o = 0) => { const p = []; let x = 0, z = 0; for (let i = o; i < a.length; i += 2) p.push([(x += a[i]) / 2, (z += a[i + 1]) / 2]); return p; };
  const B = j.b.map(a => ({ h: a[0] / 10, m: a[1] / 10, p: ring(a, 3) })), W0 = j.w.map(a => ring(a)), pond = koi && planPonds(W0), W = pond ? pond.W : W0, own = houses?.own ?? {}, G = j.g.map(a => ring(a)), R = j.r.map(a => [a[0], ring(a, 1)]);
  for (const i in own) B[i].h = own[i]; if (street) widen(R, street.r); const road = roadIndex(R);
  /* ----- ảnh nền đất và mặt nạ nước, nhà ----- */
  const canvas = (n, w, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: n < 2000 }); g.setTransform(n / w, 0, 0, n / w, n / 2, n / 2); g.lineJoin = g.lineCap = 'round'; draw(g, w); return c; };
  const path = (g, p) => { g.beginPath(); for (const q of p) g.lineTo(q[0], q[1]); }, poly = (g, l, c) => { g.fillStyle = c; for (const p of l) { path(g, p); g.closePath(); g.fill(); } };
  const paint = (g, w) => {
    g.fillStyle = '#86827a'; g.fillRect(-w, -w, 2 * w, 2 * w); g.fillStyle = '#5d6b34'; g.fillRect(-60, -1100, 4000, 4000);      // phía Thủ Thiêm phần lớn còn là đất cỏ
    poly(g, G, '#566a30'); for (const k of [2.5, 0]) for (const [t, p] of R) { path(g, p); g.lineWidth = t + k * 2; g.strokeStyle = k ? '#9b968c' : '#55555a'; g.stroke(); }
    g.lineWidth = 9; g.strokeStyle = '#8f8a7e'; for (const p of W) { path(g, p); g.closePath(); g.stroke(); } bank(g, 15, '#8f8a7e'); poly(g, W, '#4a4636'); if (pond) { g.lineWidth = 2.2; g.strokeStyle = '#8f8a7e'; for (const o of pond.L) { path(g, o.p); g.closePath(); g.stroke(); } poly(g, pond.L.map(o => o.p), '#45452f'); } if (props) { g.fillStyle = '#9b968c'; for (const [x, z, a] of props.P.tram) { const c = Math.cos(a), s = -Math.sin(a); g.beginPath(); for (const [u, v] of [[-1.3, -2.8], [1.4, -2.8], [1.4, 2.8], [-1.3, 2.8]]) g.lineTo(x + c * u + s * v, z + s * u - c * v); g.closePath(); g.fill(); } } poly(g, B.map(b => b.p), '#6e6a64');
    g.lineWidth = 2.4; g.strokeStyle = '#a39c8d'; g.beginPath(); g.moveTo(3, -400); g.bezierCurveTo(9, -150, 4, -60, 5, 0); g.bezierCurveTo(6, 70, 12, 160, 6, 400); g.stroke();      // lối đi dạo (mô phỏng)
  };
  const tex = c => Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, flipY: false, anisotropy: 8 });
  const mask = (n, w) => { const d = canvas(n, w, g => { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#000'; g.fillRect(-w, -w, 2 * w, 2 * w); g.globalCompositeOperation = 'lighten'; poly(g, W, '#f00'); poly(g, B.filter(b => b.m < 3).map(b => b.p), '#0f0'); bank(g, 40, '#006'); bank(g, 14.6, '#00f'); }).getContext('2d').getImageData(0, 0, n, n).data;
    return (x, z, k) => { const u = (x / w + .5) * n - .5, v = (z / w + .5) * n - .5, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b; if (a < 0 || b < 0 || a > n - 2 || b > n - 2) return 0; const i = (b * n + a) * 4 + k; return ((d[i] * (1 - p) + d[i + 4] * p) * (1 - q) + (d[i + n * 4] * (1 - p) + d[i + n * 4 + 4] * p) * q) / 255; }; };
  const m0 = mask(1024, 512), m1 = mask(1900, FAR), at = (x, z, k) => Math.max(Math.abs(x), Math.abs(z)) < 254 ? m0(x, z, k) : m1(x, z, k), water = (x, z) => at(x, z, 0), solid = (x, z) => at(x, z, 1) > .5, quayAt = quay ? (x, z) => at(x, z, 2) : () => 0;
  const props = pk && street ? planProps(street.r, { road, water, solid, quayAt, pond }) : null, cf = tex(canvas(4096, FAR, paint)), cn = tex(canvas(2048, NEAR, paint));
  // Chỗ nào có cỏ: gần thì 2 điểm mỗi mét, xa tới 1 km thì 1 điểm mỗi mét
  const green = (n, w) => { const d = canvas(n, w, paint).getContext('2d').getImageData(0, 0, n, n).data, o = new Uint8Array(n * n); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 1] > d[i * 4] + 8 ? 1 : 0; return (x, z) => { const u = Math.round((x / w + .5) * n), v = Math.round((z / w + .5) * n); return u >= 0 && v >= 0 && u < n && v < n && o[v * n + u] === 1; }; }, g0 = green(1024, 512), g1 = green(2048, 2048), grassy = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < 254 ? g0(x, z) : g1(x, z);
  const hn = matchMedia('(pointer:coarse)').matches ? 1024 : 2048, tops = B.filter((b, i) => !DROP.has(i)).map(b => [b.h, b.p]); { const f = new Float32Array(tow), n8 = new Uint8Array(tow); for (let k = 0; k < f.length; k += 21) if (n8[k * 4 + 21] > 245) tops.push([(f[k + 1] + f[k + 8] + f[k + 15]) / 3, [[f[k], f[k + 2]], [f[k + 7], f[k + 9]], [f[k + 14], f[k + 16]]]]); } tops.sort((a, b) => a[0] - b[0]);
  const plan = boats && planRiver(water, solid), hc = canvas(hn, FAR, (g, w) => { g.fillStyle = '#000'; g.fillRect(-w, -w, 2 * w, 2 * w); for (const [h, p] of tops) { const v = Math.min(255, Math.round(h / 2)); g.fillStyle = `rgb(${v},0,0)`; path(g, p); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'lighter'; if (quay) { g.save(); g.beginPath(); for (const p of W) if (p.length > 250) { p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); } g.fillStyle = '#00f'; g.fill(); g.restore(); bank(g, 13.7, '#00f'); }
    if (plan) { for (const [x, z, R] of [...plan.lamp, ...plan.far].map(l => [l[0], l[1], 15]).concat(props?.light ?? [])) { const q = g.createRadialGradient(x, z, 0, x, z, R); for (let k = 0; k <= 8; k++) { const r = k / 8 * 15; q.addColorStop(k / 8, `rgba(0,255,0,${(.62 * (1 / (1 + (r / 4.2) ** 2) - .0727) / .9273).toFixed(3)})`); } g.fillStyle = q; g.fillRect(x - R, z - R, 2 * R, 2 * R); } } }), hm = Object.assign(new THREE.CanvasTexture(hc), { flipY: false, colorSpace: THREE.NoColorSpace, minFilter: THREE.LinearMipmapLinearFilter });
  if (props && plan) plan.bench.push(...props.bench);
  return { SH: { shm: { value: null }, hm: { value: hm }, shk: { value: 0 }, lk: { value: 0 } }, boats, plan, fence: plan ? (x, z) => z > -334 && z < 304 && x > -80 && x < 90 && water(x - 1.7, z) > .3 : () => false, block: (x, z) => { if (pond && pond.at(x, z) > -.5 || props?.block(x, z)) return true; for (const p of quay && street ? quay.plant : []) { const dx = x - p[0], dz = z - p[1]; if (dx * dx + dz * dz > 9) continue; const c = Math.cos(p[2]), s = -Math.sin(p[2]); if (Math.abs(dx * c + dz * s) < 2.65 && Math.abs(-dx * s + dz * c) < .85) return true; } return false; }, HL: Math.log2(hn / 1024), hn, veg, tow, fac, fam, room, B, W, G, R, road, ba: ring(j.ba || []), trees: j.t, bridge, houses, quay, quayAt, street, pond, koi, props, pk, cf, cn, water, solid, grassy, hsh };
}

const FOG = 'gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,1.-exp(-length(wp-pc)*fk));';
export function makeCity(C, airU) {
  const g = new THREE.Group(), { hsh } = C, V0 = () => ({ value: new THREE.Vector3() }), SK = { Z: V0(), H: V0(), L: V0(), S: V0(), day: { value: 1 }, k: { value: 1 }, pano: { value: null }, ck: { value: 0 } }, U = { night: { value: 0 }, t: { value: 0 } }, all = [], add = (m, ref = true) => { if (ref) m.layers.enable(REF); m.frustumCulled = false; g.add(m); all.push(m); return m; };
  const patch = (m, frag, vert = '', varying = '') => { m.onBeforeCompile = s => { Object.assign(s.uniforms, airU, U, C.SH); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;uniform float t;' + varying).replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nwp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#else\nwp=(modelMatrix*vec4(position,1.)).xyz;\n#endif\n` + vert);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;uniform vec3 fc,pc;uniform float fk,night,t;' + varying + '\n#define HL ' + C.HL.toFixed(1) + '\n' + SHADE + '\n'); for (const [a, b] of frag) s.fragmentShader = s.fragmentShader.replace(a, b); if (!m.own) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=citySun(wp);'); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + FOG); }; return m; };
  /* ----- nhà: khối theo bản đồ, mặt tiền là ảnh dựng bằng Blender (16 kiểu, mỗi ảnh 4 gian x 4 tầng = 12,8 x 13,2 m) ----- */
  {
  const P = [], N = [], F = [], K = [], GL = [], C3 = x => new THREE.Color(x), pal = ['#e6dcc8', '#efeae0', '#d3cec4', '#e2cfae', '#c9c8c4', '#ead9c6', '#d6dadb', '#dcbfa8'].map(C3), glass = ['#a9cfe6', '#c4dbe6', '#8fb6d2', '#b9d6d2', '#d9dde0'].map(C3), ROOF = 10, METAL = 11, SHOP = 9;
  let kind = 0; const put = (x, y, z, nx, ny, nz, u, v, l, s, c, g) => { P.push(x, y, z); N.push(nx, ny, nz); F.push(u, v, l, kind + Math.min(s, .999)); K.push(c.r, c.g, c.b); GL.push(g); };
  const area = p => { let A = 0; for (let k = 0; k < p.length; k++) { const a = p[k], c = p[(k + 1) % p.length]; A += a[0] * c[1] - c[0] * a[1]; } return A / 2; }, mid = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; }, grow = (p, c, k) => p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]);
  const wall = (a, q, y0, y1, l, u, s, c, g = 0, ph = 13.2) => { const d = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d < .05) return u; const nx = -(q[1] - a[1]) / d, nz = (q[0] - a[0]) / d, e = Math.max(1, Math.round(d / 3.2)) / 4, V = [[a, y0, u], [q, y0, u + e], [q, y1, u + e], [a, y1, u]]; for (const w of [0, 1, 2, 0, 2, 3]) put(V[w][0][0], V[w][1], V[w][0][1], nx, 0, nz, V[w][2], V[w][1] / ph, l, s, c, g); return u + e; };
  const cap = (p, y, l, s, c, g = 0) => { for (const f of THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), [])) for (const k of f) put(p[k][0], y, p[k][1], 0, 1, 0, p[k][0] / 12.8, p[k][1] / 13.2, l, s, c, g); };
  const ringWall = (p, y0, y1, l, s, c, g, ph) => { let u = Math.floor(s * 40) / 4; for (let k = 0; k < p.length; k++) u = wall(p[k], p[(k + 1) % p.length], y0, y1, l, u, s, c, g, ph); };
  const box = (x, z, ax, w, d, y0, y1, l, s, c, g = 0) => { const p = [[-.5, -.5], [-.5, .5], [.5, .5], [.5, -.5]].map(([i, j]) => [x + ax[0] * w * i - ax[1] * d * j, z + ax[1] * w * i + ax[0] * d * j]); ringWall(p, y0, y1, l, s, c, g); cap(p, y1, ROOF, s, c, g); };
  const TEAL = new Set([2929, 2973]), PEARL = new Set([1302, 1303, 1388, 1249]), plain = C3('#ffffff'), steel = C3('#e8ecef'), slate = C3('#5c7f9e');
  C.B.forEach((b, i) => {
    if (DROP.has(i) || C.houses && i in C.houses.own) return; let p = b.p; const A0 = area(p), A = Math.abs(A0); if (A < 4) return; if (A0 > 0) p = p.slice().reverse(); const n = p.length, h = b.h, s = hsh(i, 1, 77), r = hsh(i, 2, 77), c = mid(p), far = Math.hypot(c[0], c[1]), y0 = b.m > 1 && b.m < h ? b.m : -.6, len = p.map((a, k) => Math.hypot(p[(k + 1) % n][0] - a[0], p[(k + 1) % n][1] - a[1]));
    const L = Math.max(...len), k0 = len.indexOf(L), ax = [(p[(k0 + 1) % n][0] - p[k0][0]) / L, (p[(k0 + 1) % n][1] - p[k0][1]) / L], tint = (l, k) => l[Math.floor(s * l.length) % l.length].clone().multiplyScalar(k * (.86 + .26 * hsh(i, 3, 77)));
    kind = h < 40 && c[0] < -200 && c[0] > -640 && Math.abs(c[1]) < 900 && [40, 90, 130].some(d => C.water(c[0] + d, c[1]) > .5) && (A > 900 || r < .5) ? 1 : 0;
    if (h < 27 && A < 280) {      // nhà ống: mặt tiền ở cạnh hẹp, hai bên là tường trơn
      const lo = Math.min(...len.filter(x => x > 2)), col = tint([plain, plain, pal[0], pal[3], pal[7]], 1), side = tint(pal, .95), g0 = Math.min(4.4, h * .5); let u = Math.floor(s * 97) / 4;
      for (let k = 0; k < n; k++) { const a = p[k], q = p[(k + 1) % n]; if (len[k] < lo * 1.45) { wall(a, q, y0, g0, SHOP, u, s, plain, 0, 4.4); u = wall(a, q, g0, h, 7, u, s, col); } else wall(a, q, y0, h, 8, u, s, side); }
      const metal = r < .45; cap(p, h - (metal ? .15 : .9), metal ? METAL : ROOF, s, metal ? tint([slate, C3('#b5533c'), steel, C3('#6d9a7c')], .9) : plain); if (far < 1500 && !metal) { box(c[0], c[1], ax, 3.4, 3, h - .9, h + 1.9, 8, s, side); if (r > .6) box(c[0] + ax[0] * 3.4, c[1] + ax[1] * 3.4, ax, 1.3, 1.3, h - .3, h + 1.7, ROOF, s, steel.clone().multiplyScalar(1.6)); }
      return;
    }
    const river = c[0] > -160 && c[0] < 270 && c[1] < -1140 && c[1] > -1500 && h > 110, park = c[0] > 1150 && c[0] < 1450 && c[1] < -1800, res = river || park || PEARL.has(i) || (h > 45 ? r > .5 : r > .8), tall = h > 45;
    const l = TEAL.has(i) ? 0 : river ? (r < .5 ? 2 : 5) : park ? 6 : PEARL.has(i) ? 4 : res ? (s < .5 ? 5 : 6) : tall ? [0, 1, 2, 3, 0, 1][Math.floor(r * 12) % 6] : [3, 4, 3, 1, 4, 6][Math.floor(r * 7.5) % 6], col = TEAL.has(i) ? C3('#7fc9c4') : river ? C3('#7f99b4').multiplyScalar(.85 + .3 * s) : park ? tint([pal[1], pal[0], pal[3]], 1) : l < 3 ? tint(glass, 1) : tint(pal, 1), g0 = y0 < 0 ? (tall ? 9 : 4.4) : y0;
    if (y0 < 0) ringWall(p, y0, g0, tall ? 1 : SHOP, s, tall ? pal[4] : plain, 0, tall ? 13.2 : 4.4); ringWall(p, g0, h, l, s, col); cap(p, h - 1.1, ROOF, s, plain);
    const solid = A / (L * L) > .3 && n < 24; if (PEARL.has(i)) { const t = [c[0], h + 17, c[1]], q = grow(p, c, .9); for (let k = 0; k < n; k++) { const a = q[k], w = q[(k + 1) % n], d = Math.hypot(w[0] - a[0], w[1] - a[1]) || 1, nx = -(w[1] - a[1]) / d, nz = (w[0] - a[0]) / d; put(a[0], h, a[1], nx * .7, .7, nz * .7, 0, 0, METAL, s, slate, 0); put(w[0], h, w[1], nx * .7, .7, nz * .7, 1, 0, METAL, s, slate, 0); put(...t, nx * .7, .7, nz * .7, .5, 1, METAL, s, slate, 0); } return; }
    if (tall && solid) {      // đỉnh thụt vào, buồng thang máy, cột ăng ten
      const t = h + 4 + 5 * r, q = grow(p, c, .8); ringWall(q, h - 1.1, t, l < 3 ? 2 : 8, s, col, r > .62 ? .16 : 0); cap(q, t - .6, ROOF, s, plain); box(c[0], c[1], ax, L * .22, L * .16, t - .6, t + 3.5, 8, s, pal[4]); if (r > .8 || r < .12) box(c[0], c[1], ax, .5, .5, t, t + 14, ROOF, s, plain);
      if (l > 2) for (const f of [.012]) { const q2 = grow(p, c, 1 + f); for (let y = 30; y < h - 12; y += 33) ringWall(q2, y, y + .9, ROOF, s, col); }
    } else if (solid && far < 2500) for (let k = 0; k < Math.min(5, A / 260); k++) { const a = hsh(i, k, 81) - .5, d = hsh(i, k, 82) - .5; box(c[0] + ax[0] * L * a * .5 - ax[1] * L * d * .25, c[1] + ax[1] * L * a * .5 + ax[0] * L * d * .25, ax, 2 + 4 * hsh(i, k, 83), 2 + 2 * hsh(i, k, 84), h - 1.1, h + 1.2 + 1.8 * hsh(i, k, 85), k % 2 ? 8 : ROOF, s, k % 2 ? pal[4] : steel); }
  });
  { const n = C.tow.byteLength / 28, f = new Float32Array(C.tow), b = new Uint8Array(C.tow); for (let k = 0; k < n; k++) { const q = k * 7, w = k * 28 + 20, id = b[w + 3] >> 4; P.push(f[q], f[q + 1], f[q + 2]); N.push((b[w] - 128) / 127, (b[w + 1] - 128) / 127, (b[w + 2] - 128) / 127); F.push(f[q + 3], f[q + 4], b[w + 3] & 15, 2 + id + .3 + .4 * hsh(id, 7, 86)); K.push(b[w + 4] / 127, b[w + 5] / 127, b[w + 6] / 127); GL.push(b[w + 7] / 255); } }
  const bg = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['fa', F, 4], ['color', K, 3], ['glo', GL, 1]]) bg.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
  const bm = patch(Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { own: true }), [['#include <color_fragment>', `#include <color_fragment>
    vec3 n0=normalize(wn),vd=normalize(wp-pc);float ly=floor(vf.z+.5),wl=1.-step(.5,n0.y);vec3 tx=texture(fac,vec3(vf.xy,ly)).rgb,ms=texture(fam,vec3(vf.xy,ly)).rgb;float gl=ms.b*wl;
    diffuseColor.rgb*=tx;float curt=max(step(ly,2.5),step(11.5,ly)*step(ly,14.5)),shop=step(8.5,ly)*step(ly,9.5);
    float lit=wl>.5?citySun(wp+n0*3.):citySun(wp+vec3(0.,1.5,0.)),ao=cityAo(wp,n0*wl);vec2 gr=vf.xy*vec2(curt>.5?8.:4.,4.),id=floor(gr);float far=smoothstep(.25,.8,max(fwidth(gr.x),fwidth(gr.y)));
    float r1=fract(sin(dot(id,vec2(12.98,78.23))+vf.w*91.7)*43758.5),r2=fract(r1*57.3+vf.w*7.),fl=fract(sin(id.y*7.13+vf.w*51.)*4375.5);
    vec3 pn=normalize(n0+vec3(r1-.5,r2-.5,.5-r1)*.035*(1.-far));vec3 rf=reflect(vd,pn);float ry=rf.y,fr=mix(.12,.34,curt)+.7*pow(1.-abs(dot(vd,pn)),4.);
    vec3 sr=mix(Z,H,exp(-max(ry,0.)*4.));vec2 cq=vec2(atan(rf.x,-rf.z)/6.2831853,pow(asin(clamp(ry,0.,1.))/1.5707963,.625));sr=mix(sr,mix(H,vec3(dot(H,vec3(.34))),.4)*1.12,texture2D(pano,cq).a*.8*ck);
    sr=pow(max(sr*day,0.),vec3(2.2))*mix(.22,1.,smoothstep(-.03,.13,ry+.03*sin(wp.x*.11+wp.z*.13)));
    vec3 tint=mix(vec3(1.),clamp(vColor*1.1,0.,1.4),(ly>11.5&&ly<12.5?.12:.55)*curt);vec3 refl=(sr*fr*1.15*tint*mix(.45,1.,ao)+S*pow(max(dot(rf,L),0.),350.)*7.*day*lit)*gl;
    float sx=dot(L,vec3(n0.z,0.,-n0.x)),sun=mix(1.,mix(ms.r,ms.g,smoothstep(-.35,.35,sx)),wl*smoothstep(-.05,.25,L.y));
    vec3 glow=vec3(0.);if(night>.003){int st=int(floor(vf.w+.001));float sd=fract(vf.w),cool=st>1?CO[st-2]:step(.6,sd)*curt,den=st>1?DE[st-2]:mix(.24,.1+.1*sd,curt);
      vec2 cf=gr-id;float fw=max(fwidth(gr.x),fwidth(gr.y)),fx=smoothstep(.45,1.3,fw);
      float h1=fract(sin(id.y*7.13+sd*51.)*4375.5),wd=curt>.5?2.+floor(h1*5.):1.,gp=floor((id.x+h1*9.)/wd),g1=fract(sin(dot(vec2(gp,id.y),vec2(41.3,17.7))+sd*63.)*24634.6),g2=fract(g1*91.7),busy=step(.86,fract(h1*13.7));
      float p=clamp(den*(1.+2.2*busy*curt),0.,.9),lit=step(1.-p,g1)*step(curt*.14,r2),br=.1+.9*g2*g2*g2;br*=.75+.5*r1;
      float rk=curt>.5?floor(fract(r1*7.7)*8.):8.+floor(fract(r1*7.7)*8.);vec3 rm=texture(room,vec3(vec2(.04)+vec2(cf.x,cf.y)*.92,rk)).rgb;rm*=rm;
      vec2 e=curt>.5?smoothstep(vec2(.03,.05),vec2(.03,.05)+max(vec2(.05),fwidth(gr)),cf)*smoothstep(vec2(.03,.1),vec2(.03,.1)+max(vec2(.05),fwidth(gr)),1.-cf):vec2(1.);
      vec3 tc=mix(vec3(1.,.66,.33),vec3(.78,.9,1.),clamp(cool+.35*(g2-.5),0.,1.));vec3 w1=(rm*2.6+.1)*e.x*e.y*lit*br*1.5,w2=vec3(p*.4*.32);
      glow=tc*gl*mix(w1,w2,fx)*(1.-shop)*2.;
      glow+=shop*wl*(tx*.22+gl*vec3(1.,.75,.42)*.6*step(.35,r1));
      if(glo>.97)glow=vColor*vColor*1.25;else glow+=vColor*glo*vec3(1.,.84,.6)*(.1+1.2*tx)*.7;
      float y=wp.y,bay=vf.x*12.8;
      if(st==1)glow+=tx*vColor*vec3(1.,.68,.36)*wl*(.1+.5*exp(-max(y,0.)/7.)+.42*exp(-fract(y/6.6)*3.2)*(.55+.45*cos(bay*1.309)))*(.6+.8*sd);
      if(st==2){float t=smoothstep(188.,262.,y);glow+=wl*vec3(.42,.6,1.)*t*t*(.16+.34*smoothstep(.55,.95,cf.y)+.3*smoothstep(.9,1.,t));}
      if(st==6){float t=smoothstep(128.,152.,y);glow+=wl*vec3(.2,.32,1.)*t*(.12+.3*smoothstep(.7,.95,fract(bay/1.6)));}
      if(st==5)glow+=wl*vec3(.35,.45,.8)*smoothstep(120.,186.,y)*.07;
      if(st==9)glow+=wl*step(13.,y)*step(y,66.)*tx*vec3(1.,.62,.26)*(.035+1.6*exp(-(65.-y)/4.5)*pow(.5+.5*cos(bay*1.2566),2.)+.3*exp(-(65.-y)/14.));
      glow+=tx*min(vColor,vec3(1.))*vec3(1.,.72,.42)*.07*wl*(1.-smoothstep(0.,22.,y))*(st==1?0.:1.);glow*=night;}`], ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow+refl;'], ['#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=sun*lit;reflectedLight.indirectDiffuse*=ao;if(vf.w>=2.&&vf.w<12.){vec3 dk=mix(vec3(1.),vf.w>=9.&&vf.w<10.?vec3(.7,.68,.75):vf.w>=5.&&vf.w<6.?vec3(.24,.28,.46):vec3(.42,.48,.72),night);reflectedLight.directDiffuse*=dk;reflectedLight.indirectDiffuse*=dk;}'], ['#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;']], 'vf=fa;wn=normal;glo=gls;', 'varying vec4 vf;varying vec3 wn;varying float glo;');
  const comp = bm.onBeforeCompile; bm.onBeforeCompile = s => { comp(s); Object.assign(s.uniforms, SK, { fac: { value: C.fac }, fam: { value: C.fam }, room: { value: C.room } }); s.vertexShader = 'attribute vec4 fa;attribute float glo_;\n' + s.vertexShader.replace('glo=gls', 'glo=glo_'); s.fragmentShader = 'uniform highp sampler2DArray fac,fam,room;uniform sampler2D pano;const float DE[10]=float[10](.17,.24,.035,.34,.13,.1,.14,.4,.16,.15),CO[10]=float[10](.12,.1,.5,.85,.1,.15,.1,0.,.6,.5);uniform vec3 Z,H,L,S;uniform float day,k,ck;\n' + s.fragmentShader; }; bg.setAttribute('glo_', bg.getAttribute('glo')); bg.deleteAttribute('glo'); add(new THREE.Mesh(bg, bm));
  if (C.houses) {      // nhà dựng riêng: chi tiết nhỏ (ban công, khung cửa) không cần soi bóng dưới nước
    const hm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), f = bm.onBeforeCompile; hm.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('vf=fa', 'vf=vec4(fa.xy/512.,fa.z,fa.w/64.)').replace('#include <color_vertex>', '#include <color_vertex>\nvColor*=2.00787;'); };
    for (const { g, s, det } of C.houses.g) { const m = new THREE.Mesh(g, hm); m.scale.setScalar(s); add(m, !det); g.computeBoundingSphere(); m.frustumCulled = true; }
  }
  }
  if (C.quay) add(makeQuay(C.quay, patch, airU));
  /* ----- cầu Ba Son: dựng bằng Blender (textures/bridge.bin), tim cầu theo OpenStreetMap. Cờ: 2 đèn, 4 trụ, 5 dây, 6 mép thép. Đèn màu ban đêm là mô phỏng ----- */
  if (C.bridge) {
    const bm = patch(new THREE.MeshLambertMaterial(), [['#include <color_fragment>', 'float fl=floor(vc.a*255.+.5);diffuseColor.rgb=pow(vc.rgb,vec3(2.2));'],
      ['#include <emissivemap_fragment>', `vec3 led=.5+.5*cos(6.2832*(t/80.+vec3(0.,.36,.67)));led=mix(led*led,vec3(1.,.93,.82),.16);float y=wp.y;vec3 glow=diffuseColor.rgb*vec3(1.,.72,.42)*(y>5.?.3:.12)*va;
      if(fl>1.5&&fl<2.5)glow=diffuseColor.rgb*3.2;else if(fl>3.5&&fl<4.5)glow=diffuseColor.rgb*led*(.3+.62*exp(-max(y-13.,0.)/30.)+.3*smoothstep(80.,112.,y))*va;else if(fl>4.5&&fl<5.5)glow=led*(.2+.35*exp(-max(y-14.,0.)/45.));else if(fl>5.5)glow=diffuseColor.rgb*led*.6;
      totalEmissiveRadiance+=glow*night+diffuseColor.rgb*vec3(.15,.155,.14)*(1.-night)*max(0.,-inverseTransformDirection(normal,viewMatrix).y);`      /* sáng dội từ mặt đất lên gầm cầu */], ['#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.5+.5*va;reflectedLight.indirectDiffuse*=.6+.6*va;']],
      // dây văng: ở xa vẫn dày ít nhất gần 1 điểm ảnh để không bị đứt nét
      'vc=cc;va=ao;if(cc.a*255.>4.5&&cc.a*255.<5.5){float w=distance(wp,cameraPosition)*.00115/projectionMatrix[1][1];vec3 o=normal*max(0.,w-.09);wp+=o;transformed+=o/length(modelMatrix[0].xyz);}', 'varying vec4 vc;varying float va;'), f = bm.onBeforeCompile;
    bm.onBeforeCompile = s => { f(s); s.vertexShader = 'attribute vec4 cc;attribute float ao;\n' + s.vertexShader; };
    for (const k of ['deck', 'pylon']) { const m = new THREE.Mesh(C.bridge[k].g, bm); m.scale.setScalar(C.bridge[k].s); m.position.set(C.bridge.at[0], 0, C.bridge.at[1]); add(m); m.receiveShadow = true; }
  }
  /* ----- cây: vị trí thật từ OpenStreetMap, cộng thêm cây trong công viên và ven sông ----- */
  const list = [], put = (x, z, h) => { const r = C.road(x, z); if (r && r[0] < 2.8) { x = r[2] + r[4] * (r[6] + .75); z = r[3] + r[5] * (r[6] + .75); if (C.road(x, z, r[1])?.[0] < .6) return; }      /* cây mọc giữa lối đi thì dời về sát bó vỉa */ for (const k in C.props?.P) { const R = { tram: 5, cau: 6, banhmi: 2.8, mia: 2.8, lan: 1 }[k] ?? 1.3; if (C.props.P[k].some(p => Math.abs(p[0] - x) < R && Math.abs(p[1] - z) < R)) return; } if (C.water(x, z) < .02 && !(C.pond?.at(x, z) > -2) && !C.solid(x, z) && Math.hypot(x, z) > 7) list.push({ x, z, h, a: hsh(list.length, 1, 58) * 6.28, p: hsh(list.length, 2, 58) < .16, k: .8 + .4 * hsh(list.length, 3, 58) }); };
  for (let i = 0; i < C.trees.length; i += 2) put(C.trees[i] / 2, C.trees[i + 1] / 2, 7 + 8 * hsh(i, 4, 58));
  const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  C.G.forEach((r, i) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of r) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); } const n = Math.min(90, (c - a) * (d - b) / 260); for (let k = 0; k < n; k++) { const x = a + (c - a) * hsh(i, k, 59), z = b + (d - b) * hsh(i, k, 60); if (Math.hypot(x, z) < 1300 && inside(x, z, r)) put(x, z, 7 + 9 * hsh(i, k, 61)); } });
  for (const r of C.W) if (r.length > 60) for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.hypot(...a) > 1500 || a[0] > -120) continue; for (let s = 0; s < l; s += 11) { const f = s / l, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; for (const o of [-1, 1]) put(x - o * (b[1] - a[1]) / l * 11, z + o * (b[0] - a[0]) / l * 11, 8 + 6 * hsh(i, s | 0, 62)); } }
  for (let i = 0; i < 420; i++) { const x = 14 + 420 * hsh(i, 1, 63) ** 1.3, z = -480 + 960 * hsh(i, 2, 63); if (C.grassy(x, z) || x > 250) put(x, z, 5 + 8 * hsh(i, 3, 63)); }      // bờ Thủ Thiêm, phía sau lưng
  // Loại cây chọn ngẫu nhiên: 0 cây đường phố, 1 cây tán rộng, 2 dừa, 3 bụi
  let veg = null; if (C.veg) {
    for (const o of list) { const r = hsh(o.x * 3 | 0, o.z * 3 | 0, 58); o.k = r < .1 ? 2 : r < .52 ? 0 : r < .92 ? 1 : 3; o.h *= [.95, .95, 1, .3][o.k]; }
    const RIM = [[.6, 0], [-.6, 0], [0, .6], [0, -.6], [1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]];
    veg = makeVeg(C.veg, list, C.H, airU, hsh, { head: '#define HL ' + C.HL.toFixed(1) + '\n' + SHADE, uni: C.SH, sun: 'citySun(wp)', lamp: 'cityLamp(wp)', near: 26, R: 48, bark: [[.33, .27, .21], [.27, .19, .13], [.4, .35, .28], [.3, .24, .18]], tint: [[1.75, .02], [1.75, 0], [1.45, .04], [1.4, .02]],
      grass: { n: 7000, R: 23, step: .42, far: [[.95, 1.15, 20, [13, 20, 50, 64]], [1.9, 1.9, 38, [48, 62, 125, 150]], [3.6, 3.4, 72, [120, 148, 235, 255]]], gain: [1.35, 1.85, 1.1], near: [.17, 5.2, .34, .5], at: (x, z, i, j) => { if (!C.grassy(x, z) || C.road(x, z)?.[0] < 2.85) return null; let e = 0; for (const [a, b] of RIM) if (C.grassy(x + a, z + b)) e++; e /= RIM.length;      /* sát mép lối đi thì bụi nhỏ và thấp dần */
        return { s: (.75 + .35 * hsh(i >> 3, j >> 3, 74)) * (.3 + .7 * e), w: .85 * (.38 + .62 * e), k: hsh(i, j, 75) < .84 ? 0 : 2, l: 1, t: .06 }; } } });
    for (const m of veg.all) { if (!m.count || m.N === undefined) m.layers.enable(REF); g.add(m); } g.add(veg.g);
  }
  /* ----- mặt sông, soi bóng nhà bằng cách vẽ lại cảnh từ máy ảnh đối xứng ----- */
  const rt = new THREE.WebGLRenderTarget(...(matchMedia('(pointer:coarse)').matches ? [512, 288] : [768, 432]), { samples: 0 }), vc = new THREE.PerspectiveCamera(); vc.layers.set(REF);
  const wm = new THREE.ShaderMaterial({ uniforms: { ...airU, ...U, ...C.SH, rf: { value: rt.texture }, ...SK },
    defines: { HL: C.HL.toFixed(1) }, vertexShader: 'varying vec3 wp;varying vec4 c;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;c=gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
    fragmentShader: SHADE + `varying vec3 wp;varying vec4 c;uniform sampler2D rf,gt;uniform vec3 fc,pc,Z,H,L,S;uniform float fk,t,day,night,k;
    float n(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(gt,(mod(i,256.)+f*f*(3.-2.*f)+.5)/256.).r;}
    float w(vec2 p){return .5*n(p*.23+t*.22)+.3*n(p*.7-vec2(t*.5,t*.2))+.16*n(p*1.9+vec2(t*.3,-t*.8));}
    void main(){vec3 v=wp-cameraPosition;float d=length(v);v/=d;float e=.12+d*.004,a=w(wp.xz),f=1./(1.+d*.012);vec2 g=vec2(w(wp.xz+vec2(e,0.))-a,w(wp.xz+vec2(0.,e))-a)/e*(.16+.5*f*.5)*(1.-.72*night);
    vec3 m=normalize(vec3(-g.x,1.,-g.y)),r=reflect(v,m);r.y=abs(r.y);float fr=.03+.97*pow(1.-max(dot(-v,m),0.),5.);fr=min(fr,.8);
    vec2 s=c.xy/c.w*.5+.5;s.y=1.-s.y;s+=vec2(g.x*.1,-abs(g.y)*.3-g.y*.12);vec4 b=texture2D(rf,clamp(s,.002,.998));b+=texture2D(rf,clamp(s+vec2(0.,.012),.002,.998));b+=texture2D(rf,clamp(s-vec2(0.,.012),.002,.998));if(night>.01){vec3 pk=vec3(0.);for(float q=1.;q<4.;q++){float o=(.012+.036*q)*(.7+.6*n(vec2(wp.x*.35+q*7.,wp.z*.9)+t*.3));vec4 u=texture2D(rf,clamp(s+vec2(0.,o),.002,.998)),l=texture2D(rf,clamp(s-vec2(0.,o),.002,.998));b+=(u+l)*night*.5;pk=max(pk,max(u.rgb,l.rgb)*(1.-.2*q));}b/=3.+3.*night;b.rgb=mix(b.rgb,max(b.rgb,pk),.6*night)*(1.+.35*night);}else b/=3.;b.rgb=pow(b.rgb/max(b.a,.01),vec3(1./2.2));
    vec3 sk=mix(Z,H,exp(-r.y*4.5))*day*k+S*pow(max(dot(r,L),0.),60.)*.5*k+.012+mix(vec3(.06,.074,.135),vec3(.094,.132,.236),exp(-r.y*3.))*night*k;vec3 deep=vec3(.27,.25,.17)*(day*k*.85+.02);
    vec3 o=mix(deep,mix(sk,b.rgb,clamp(b.a,0.,1.)*.86),clamp(fr*1.15+.12+.2*night,0.,1.));o+=S*pow(max(dot(r,L),0.),900.)*2.*k*mix(.25,1.,citySun(wp));gl_FragColor=vec4(mix(o,fc,1.-exp(-d*fk)),1.);}` });
  const wg = new THREE.CircleGeometry(2400, 64); wg.rotateX(-Math.PI / 2); wg.translate(0, WATER, 0); const river = add(new THREE.Mesh(wg, wm), false);
  const boats = C.boats && makeRiver(C.boats, C.plan, C, airU, U, SK, patch, hsh, REF); if (boats) g.add(boats.g);
  const cars = C.street && makeStreet(C.street, C.quay?.plant ?? [], C, airU, U, SK, patch, hsh, REF); if (cars) g.add(cars.g); const marks = makeMarks(C, patch), pave = makePave(C, patch, airU); g.add(marks.g, pave.g); pave.update(0, 0, true); const people = C.street?.k.p_m ? makePeople(C, C.street.k, pave, patch, airU, U, SK, hsh) : null; if (people) g.add(people.g); const walk = makeWalk(C, cars, pave, people); const ponds = C.koi ? makePond(C.koi, C, patch, airU, U, SK, hsh) : null; if (ponds) g.add(ponds.g); const props = C.props ? makeProps(C.pk, C, pave, patch, airU, U, SK) : null; if (props) g.add(props.g);
  const follow = (x, z) => veg?.follow(x, z);
  // Bóng nhà theo hướng nắng: nhân đôi quãng nhìn về phía Mặt Trời sau mỗi lượt, 9 lượt phủ hơn 1 km. Chỉ vẽ lại khi Mặt Trời đã dời thấy được
  const so = { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false, generateMipmaps: false }, sr = [0, 1].map(() => new THREE.WebGLRenderTarget(C.hn, C.hn, so)), su = { a: { value: null }, d: { value: new THREE.Vector3() }, first: { value: 1 } }, sc = new THREE.Scene(), sq = new THREE.Camera(), last = new THREE.Vector3(0, -9, 0), now = new THREE.Vector3();
  const qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: su, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D a;uniform vec3 d;uniform float first;float h(vec2 q){return (q.x<0.||q.y<0.||q.x>1.||q.y>1.)?-9.:(first>.5?textureLod(a,q,0.).r*510.:texture2D(a,q).r);}void main(){gl_FragColor=vec4(max(h(u),h(u+d.xy)-d.z));}' })); qm.frustumCulled = false; sc.add(qm);
  function shade(gl, L) {
    C.SH.shk.value = sm(.01, .05, L[1]); if (L[1] < .01) return; now.set(...L); if (last.angleTo(now) < .005) return; last.copy(now); const l = Math.hypot(L[0], L[2]) || 1e-4, sl = L[1] / l, c = gl.getRenderTarget(); let s = 2.2, k = 0; su.a.value = C.SH.hm.value;
    for (let i = 0; i < 9; i++, s *= 2, k = 1 - k) { su.first.value = i ? 0 : 1; su.d.value.set(L[0] / l * s / FAR, L[2] / l * s / FAR, sl * s); gl.setRenderTarget(sr[k]); gl.render(sc, sq); su.a.value = sr[k].texture; } C.SH.shm.value = su.a.value; gl.setRenderTarget(c);
  }
  function reflect(gl, scene, cam) {
    C.SH.lk.value = boats ? U.night.value : 0; boats?.step(airU.tm.value); cars?.step(airU.tm.value, airU.pc.value.x, airU.pc.value.z, airU.pc.value.y); pave.update(airU.pc.value.x, airU.pc.value.z); people?.step(airU.tm.value, airU.pc.value.x, airU.pc.value.z, airU.pc.value.y); ponds?.step(airU.tm.value, airU.pc.value.x, airU.pc.value.z); props?.step(airU.pc.value.x, airU.pc.value.z);
    const e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'); vc.fov = cam.fov; vc.aspect = cam.aspect; vc.near = 1; vc.far = 12000; vc.position.set(cam.position.x, 2 * WATER - cam.position.y, cam.position.z); vc.quaternion.setFromEuler(new THREE.Euler(-e.x, e.y, 0, 'YXZ')); vc.updateProjectionMatrix(); vc.updateMatrixWorld();
    const s = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, vc); gl.setRenderTarget(null); gl.shadowMap.autoUpdate = s;
  }
  return { g, U, boats, cars, walk, pave, people, ponds, props, u: wm.uniforms, follow, reflect, shade, river, dispose() { for (const r of sr) r.dispose(); C.SH.shm.value = null; C.SH.shk.value = 0; veg?.dispose(); boats?.dispose(); cars?.dispose(); marks.dispose(); pave.dispose(); people?.dispose(); ponds?.dispose(); props?.dispose(); for (const m of all) { m.geometry.dispose(); } rt.dispose(); } };
}
