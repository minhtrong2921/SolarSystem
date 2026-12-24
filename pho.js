// Đồ trên phố TP.HCM: trạm xe buýt, xe bánh mì, xe nước mía, thùng rác, biển báo, đèn thấp quanh hồ cá (textures/props.bin, dựng bằng Blender).
// Chỗ đặt là mô phỏng, xếp theo mép đường của OpenStreetMap; không phải trạm, biển báo hay hàng quán thật.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { loadRiver, partMat, haloPoints } from './river.js';
const LITE = matchMedia('(pointer:coarse)').matches;
export const loadProps = () => loadRiver('props');
// thân vật chắn đường đi: [trước-sau từ, đến, trái-phải từ, đến], hướng trước là mặt của đồ vật
const BOX = { tram: [[-.9, -.72, -2.45, 2.45], [-.82, .46, -2.3, -2.05]], banhmi: [[-.85, .4, -.8, 1.05]], mia: [[-.9, .42, -.85, .85], [-.4, .3, 1.15, 1.95]], rac: [[-.25, .25, -.5, .5]], cau: [[-.1, .1, -1.2, -1], [-.1, .1, 1, 1.2]] }, POST = [[-.06, .06, -.06, .06]];
const ry = (dx, dz) => Math.atan2(-dz, dx);
/* Xếp chỗ. m: { road, water, solid, quayAt, pond }, routes: đường xe chạy */
export function planProps(routes, m) {
  const halt = [], P = { tram: [], banhmi: [], mia: [], rac: [], lan: [], v50: [], cam: [], nguoi: [], qua: [], bus: [], tdt: [], cau: [] }, stop = {}, bench = [], zebra = [], light = [], used = [];
  const RT = routes.map(r => { const p = []; for (let i = 0; i < r.p.length; i += 3) p.push([r.p[i] / 10, r.p[i + 1] / 10, r.p[i + 2]]); return p; });
  const free = (x, z, i, off) => { const r = m.road(x, z), o = m.road(x, z, i); return m.water(x, z) < .05 && !m.solid(x, z) && m.quayAt(x, z) < .1 && !(m.pond?.at(x, z) > -1.5) && (!r || r[0] > off - .25) && (!o || o[0] > 1.5); };
  // chỗ cách mép đường off mét, bên phải chiều chạy, ở quãng s; half: nửa chiều dài món đồ. Vướng thì nhích tới
  const spot = (ri, s, off, half, dep = .5, gap = 2) => { const p = RT[ri], hw = routes[ri].w ? 6.5 : 4.5; for (let t = 0; t < 12; t++, s += 4) { const f = s / 6, i = Math.floor(f); if (i < 1 || i > p.length - 3 || p[i][2] > 5 || p[i + 1][2] > 5) continue; const a = p[i], b = p[i + 1], e = f - i, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, cx = a[0] + (b[0] - a[0]) * e, cz = a[1] + (b[1] - a[1]) * e, q = m.road(cx - tz * hw, cz + tx * hw); if (!q || Math.abs(q[6] - hw) > .6 || q[4] * -tz + q[5] * tx < .85) continue;
      const nx = q[4], nz = q[5], ux = -nz * Math.sign(-nz * tx + nx * tz || 1), uz = nx * Math.sign(-nz * tx + nx * tz || 1), x = q[2] + nx * (q[6] + off), z = q[3] + nz * (q[6] + off); let ok = !used.some(u => Math.hypot(u[0] - x, u[1] - z) < u[2] + half + gap); for (const u of [-half, 0, half]) for (const v of [-dep, dep]) ok &&= free(x + ux * u + nx * v, z + uz * u + nz * v, q[1], off + v); if (!ok) continue; return { x, z, tx: ux, tz: uz, nx, nz, s, half, cx: q[2], cz: q[3], hw: q[6] }; } return null; };
  const put = (k, o, dx, dz) => { if (!o) return null; P[k].push([o.x, o.z, ry(dx, dz)]); used.push([o.x, o.z, o.half]); return o; }, road = (k, o) => put(k, o, o?.nx && -o.nx, o && -o.nz), walk = (k, o) => put(k, o, o?.nx, o?.nz), face = (k, o) => put(k, o, o && -o.tx, o && -o.tz);
  const byZ = (ri, z, x0 = -1e9, x1 = 1e9) => { let b = 0, d = 1e9; RT[ri].forEach((q, i) => { if (q[0] < x0 || q[0] > x1) return; const e = Math.abs(q[1] - z); if (e < d) { d = e; b = i; } }); return b * 6; };
  const tram = (ri, s) => { const o = road('tram', spot(ri, s, 3.6, 2.5, 1)); if (!o) return; for (const [k, u] of [-1, 1.05].entries()) bench.push(Object.assign([o.x + o.nx * .33 + o.tx * u, o.z + o.nz * .33 + o.tz * u, ry(-o.nx, -o.nz)], { wait: k === 0 })); light.push([o.x, o.z, 9, 2.5]); (stop[ri] ??= []).push(o.s + 1.5); if (!routes[ri].w) halt.push({ ri, s: o.s + 1.5, x: o.x - o.nx * 3.6, z: o.z - o.nz * 3.6, tx: o.tx, tz: o.tz, nx: o.nx, nz: o.nz, bus: null, busy: false });      // (x, z): mép đường trước trạm
    const b = spot(ri, o.s + 5, .4, .1, .1, .3); face('bus', b); walk('rac', spot(ri, o.s - 5.5, .5, .5, .2, .3)); };
  const hang = (k, ri, s) => { const o = walk(k, spot(ri, s, 1.02, 1.1, .4)); if (o) light.push([o.x, o.z, 7, 1.95]); };
  // hai chiều đường ven sông phía Thủ Thiêm (4, 5)
  if (RT[5]) { const near = z => [byZ(4, z, 0, 135), byZ(5, z, 0, 135)];
    for (const z of [8, -215]) { const [a, b] = near(z), c = spot(4, a, .4, .1, .1), d = c && spot(5, byZ(5, c.z, 0, 135), .4, .1, .1); if (!c || !d) continue; face('qua', c); face('qua', d); zebra.push([c.cx + c.tx * 2.2, c.cz + c.tz * 2.2, c.tx, c.tz, c.hw]); face('nguoi', spot(4, c.s - 48, .4, .1, .1)); face('nguoi', spot(5, d.s - 48, .4, .1, .1)); }
    tram(4, near(-28)[0]); tram(5, near(42)[1]); tram(4, near(330)[0]); tram(5, near(-300)[1]);
    hang('banhmi', 4, near(-52)[0]); hang('mia', 5, near(70)[1]); hang('mia', 4, near(-128)[0]); hang('banhmi', 5, near(-165)[1]); hang('banhmi', 4, near(290)[0]);
    for (const ri of [4, 5]) for (let s = 120, k = 0; s < RT[ri].length * 6 - 80; s += 170, k++) face(k % 2 ? 'cam' : 'v50', spot(ri, s, .4, .1, .1)); }
  // đường ven sông phía Quận 1 (0, 1)
  for (const ri of [0, 1]) { const L = RT[ri].length * 6; for (let s = 260; s < L - 150; s += 620) { tram(ri, s); hang(s % 1240 < 620 ? 'banhmi' : 'mia', ri, s + 60); hang('mia', ri, s + 330); } for (let s = 150, k = 0; s < L - 100; s += 190, k++) face(['v50', 'cam'][k % 2], spot(ri, s, .4, .1, .1)); for (const z of [-520, -150, 120]) road('tdt', spot(ri, byZ(ri, z), .4, .6, .1)); }
  if (RT[3]) face('cau', spot(3, 300, 1.6, 1.3, .2));
  for (const ri of [0, 1, 4, 5]) if (RT[ri]) for (let s = 60; s < RT[ri].length * 6 - 60; s += 75) walk('rac', spot(ri, s, .5, .5, .2));
  // đèn thấp quanh hồ cá
  for (const o of m.pond?.L ?? []) { let L = 0; const p = o.p; p.forEach((q, i) => L += Math.hypot(p[(i + 1) % p.length][0] - q[0], p[(i + 1) % p.length][1] - q[1])); const n = Math.max(5, Math.round(L / 6.5)); let s = 0, k = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; k < n && k * L / n < s + l; k++) { const f = (k * L / n - s) / l, tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l; let nx = tz, nz = -tx; const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; if (m.pond.depth(o, x + nx, z + nz) > 0) { nx = -nx; nz = -nz; } P.lan.push([x + nx * 1.05, z + nz * 1.05, k]); light.push([x + nx * .4, z + nz * .4, 6.5, 0]); } s += l; }); }
  const cell = new Map(), key = (a, b) => a * 4096 + b, Z = 8; for (const k in P) for (const [x, z, a] of P[k]) for (const b of BOX[k] ?? POST) { const o = [x, z, Math.cos(a), -Math.sin(a), ...b]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = key(Math.floor(x / Z) + i, Math.floor(z / Z) + j); (cell.get(q) || cell.set(q, []).get(q)).push(o); } }
  const block = (x, z, R = .25) => { for (const o of cell.get(key(Math.floor(x / Z), Math.floor(z / Z))) || []) { const dx = x - o[0], dz = z - o[1], a = dx * o[2] + dz * o[3], b = dx * o[3] - dz * o[2]; if (a > o[4] - R && a < o[5] + R && b > o[6] - R && b < o[7] + R) return true; } return false; };
  return { P, halt, stop, bench, zebra, light, block };
}
export function makeProps(K, C, pave, patch, airU, U, SK) {
  const g = new THREE.Group(), { P, light } = C.props, mat = partMat(patch, SK), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(), S = new THREE.Vector3(), all = [];
  const FAR = { tram: 420, cau: 420, banhmi: 200, mia: 200, rac: 130, lan: 130 };
  for (const k in P) { const l = P[k]; if (!l.length || !K[k]) continue; const m = new THREE.InstancedMesh(K[k].g, mat, l.length); m.k = K[k].s; m.l = l; m.R = (FAR[k] ?? 200) * (LITE ? .6 : 1); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; for (const p of l) p.y = (k === 'tram' || k === 'lan' ? null : pave.height(p[0], p[1])) ?? C.H(p[0], p[1]); g.add(m); all.push(m); }
  const W = [1, .74, .42], H = haloPoints([...light.filter(l => l[3]).map(l => [l[0], C.H(l[0], l[1]) + l[3], l[1], l[3] > 2.2 ? 2.4 : 1.8, ...W]), ...P.lan.map(p => [p[0], p.y + .49, p[1], .9, ...W])], airU, U); H.m.frustumCulled = false; g.add(H.m);
  let ax = 1e9, az = 0; function step(x, z) { if (Math.hypot(x - ax, z - az) < 8) return; ax = x; az = z; for (const m of all) { let n = 0; for (const p of m.l) if (Math.hypot(p[0] - x, p[1] - z) < m.R) m.setMatrixAt(n++, M.compose(X.set(p[0], p.y, p[1]), Q.setFromEuler(E.set(0, p[2], 0)), S.setScalar(m.k))); m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } }
  step(0, 0); return { g, P, block: C.props.block, halt: C.props.halt, step, dispose() { for (const m of all) m.dispose(); mat.dispose(); H.g.dispose(); H.m.material.dispose(); } };
}
