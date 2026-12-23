// Vạch kẻ đường ở TP. Hồ Chí Minh, và mặt cầu để đi bộ lên được. Tim đường theo OpenStreetMap (textures/saigon.json);
// bản đồ rút gọn không ghi đường một chiều, nên kiểu vạch đoán theo việc có tim đường ngược chiều chạy song song hay không
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* ----- mặt cầu: điểm cách nhau 4-6 m [x, y mặt đường, z, tx, tz, s] ----- */
function decks(C) {
  const out = [], tan = p => p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; q[3] = (b[0] - a[0]) / l; q[4] = (b[2] - a[2]) / l; q[6] = (b[1] - a[1]) / l; });
  const add = (kind, p) => { tan(p); out.push({ kind, p, b: [0, 2].flatMap(k => [Math.min(...p.map(q => q[k])) - 26, Math.max(...p.map(q => q[k])) + 26]) }); };
  if (C.bridge && C.ba?.length) {      // cầu Ba Son: cùng công thức với bản dựng Blender (cau.py)
    const L = [0], c = C.ba; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const T = L.at(-1), raw = s => { s = Math.min(T, Math.max(0, s)); let i = 1; while (i < c.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1]); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * f, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f]; }, p = [], n = Math.round(T / 4);
    for (let j = 0; j <= n; j++) { const s = T * j / n, w = Math.min(14, s, T - s); let x = 0, z = 0; for (let k = -4; k < 5; k++) { const q = raw(s + w * k / 4); x += q[0] / 9; z += q[1] / 9; } p.push([x, 14 * sm(0, .32 * T, s) * (1 - sm(.72 * T, T, s)) + .3, z, 0, 0, s]); }
    add('bs', p); const d = out[0], S0 = 722, A0 = S0 - 200, A1 = S0 + 115; d.pier = []; for (let s = A0; s > 20; s -= 38) d.pier.push(s); for (let s = A1; s < T - 20; s += 32) d.pier.push(s); d.pole = []; for (let s = 26; s < T - 20; s += 33) if (!(s > A0 - 4 && s < A1 + 4)) d.pole.push(s); d.S0 = S0;
  }
  if (C.quay) for (const r of (C.street?.r ?? []).slice(0, 2)) { const p = []; for (let i = 0; i < r.p.length; i += 3) { const y = r.p[i + 2] / 100, z = r.p[i + 1] / 10; if (y > 0 && z > 330 && z < 620) p.push([r.p[i] / 10, y, z, 0, 0, i * 2]); } if (p.length > 2) add('kh', p); }      // cầu Khánh Hội, mỗi chiều một nhịp
  return out;
}
export function makeWalk(C, cars, pave, people) {
  const D = decks(C), find = (d, x, z) => { if (x < d.b[0] || x > d.b[1] || z < d.b[2] || z > d.b[3]) return null; let b = 1e9, q = null; for (const p of d.p) { const l = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (l < b) { b = l; q = p; } } const dx = x - q[0], dz = z - q[2], u = dx * q[3] + dz * q[4]; if (q === d.p[0] && u < 0 || q === d.p.at(-1) && u > 0) return null; const l = dz * q[3] - dx * q[4], a = Math.abs(l), y = q[1] + u * q[6]; return a > 26 ? null : { l, a, s: q[5] + u, y, top: d.kind === 'bs' && a > 11.7 ? y + .22 : y }; };
  const W = { bs: 14.6, kh: 7.4 }, bench = C.plan?.bench ?? [];
  // mặt đứng: đang ở ngang hoặc trên mặt cầu thì đứng trên cầu, thấp hơn thì ở dưới gầm
  const floor = (x, z, y) => { let h = -1e9; for (const d of D) { const f = find(d, x, z); if (f && f.a < W[d.kind] && y > f.top - .7) h = Math.max(h, f.top); } if (h < -1e8) { const q = pave?.height(x, z); if (q != null) h = q; } return h; };
  const block = (x, z, y) => {
    let on = false; for (const d of D) {
      const f = find(d, x, z); if (!f) continue; const up = y > f.top - .7;
      if (d.kind === 'bs') {
        if (up && f.a < 14.6) { on = true; if (f.a > 12.95 || f.a > 11.05 && f.a < 12.1 && y < f.top + .6 || f.a < .45 && d.pole.some(s => Math.abs(s - f.s) < .45)) return true; continue; }
        if (!up && f.a < 14.6 && f.y - 2.6 < y + 2) return true;      // gầm cầu thấp quá đầu
        if (f.y > 3.8 && Math.abs(f.a - 6.5) < 1.65 && d.pier.some(s => Math.abs(s - f.s) < 1.65)) return true; if (y < .7 && f.a > 12.7 && f.a < 25.3 && Math.abs(f.s - d.S0) < 9.3) return true;      // trụ cầu và bệ tháp
      } else if (f.a < 7.4) { if (!up) return true; on = true; if (f.a > 6.6) return D.every(e => { const g = e.kind === 'kh' && find(e, x, z); return !g || g.a > 6.6; }); }
    }
    if (on) return false; if (C.water(x, z) > .3 || C.solid(x, z) || C.fence(x, z) || C.block(x, z)) return true;
    for (const b of bench) { const dx = x - b[0], dz = z - b[1]; if (dx * dx + dz * dz > 2) continue; const nx = Math.cos(b[2]), nz = -Math.sin(b[2]); if (Math.abs(dx * nx + dz * nz) < .5 && Math.abs(dz * nx - dx * nz) < 1.05) return true; } return false;
  };
  return { D, find, floor, block, push: (x, z, y) => { const a = cars?.push(x, z, y) ?? null, b = people?.push(...(a ?? [x, z]), y) ?? null; return b ?? a; } };
}
/* ----- vạch kẻ đường: vàng là tim đường hai chiều, trắng là chia làn cùng chiều ----- */
export function makeMarks(C, patch) {
  const P = {}, YEL = [.62, .4, .05], WHT = [.62, .62, .58], R = C.R, key = q => Math.round(q[0] * 2) + ',' + Math.round(q[1] * 2), deg = new Map(), big = new Map(); for (const [t, p] of R) p.forEach((q, i) => { const k = key(q); deg.set(k, (deg.get(k) || 0) + (i && i < p.length - 1 ? 2 : 1)); big.set(k, Math.max(big.get(k) || 0, t)); });
  const J = []; for (const [k, n] of deg) if (n > 2) { const [x, z] = k.split(',').map(v => v / 2); J.push([x, z, big.get(k) / 2 + 3]); } const cell = new Map(), ck = (x, z) => Math.floor(x / 30) + ',' + Math.floor(z / 30); for (const j of J) { const k = ck(j[0], j[1]); (cell.get(k) || cell.set(k, []).get(k)).push(j); }
  const cross = (x, z) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of cell.get(ck(x + a * 30, z + b * 30)) || []) if (Math.hypot(j[0] - x, j[1] - z) < j[2]) return true; return false; };
  const quad = (a, b, w, c, y) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .2) return; const nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2, k = Math.floor(a[0] / 512) + ',' + Math.floor(a[1] / 512), o = P[k] ??= { p: [], c: [] }, V = [[a, 1], [a, -1], [b, -1], [b, 1]].map(([q, s], i) => { const x = q[0] + nx * s, z = q[1] + nz * s; return [x, y ? y[i > 1 ? 1 : 0] : C.H(x, z) + .035, z]; }); for (const i of [0, 2, 1, 0, 3, 2]) { o.p.push(...V[i]); o.c.push(...c); } };
  const segs = []; R.forEach(([t, p], i) => { if (t >= 11) for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1) segs.push([a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, l, i]); } });
  const twin = (x, z, tx, tz, i) => segs.some(s => { if (s[5] === i || s[2] * tx + s[3] * tz > -.9) return false; const u = (x - s[0]) * s[2] + (z - s[1]) * s[3], v = Math.abs((z - s[1]) * s[2] - (x - s[0]) * s[3]); return u > -8 && u < s[4] + 8 && v > 4 && v < 32; });
  R.forEach(([t, p], i) => {
    const L = [0]; for (let k = 1; k < p.length; k++) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); const T = L.at(-1); if (T < 18) return; let k = 1; const at = s => { while (k < p.length - 1 && L[k] < s) k++; while (k > 1 && L[k - 1] > s) k--; const l = L[k] - L[k - 1] || 1, f = (s - L[k - 1]) / l, a = p[k - 1], b = p[k]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    let one = false; if (t >= 11) { let n = 0; for (const f of [.2, .5, .8]) { const q = at(T * f); n += twin(...q, i); } one = n > 1; }
    const lines = one ? [[-1.65, WHT, 3, 6, .15], [1.85, WHT, 3, 6, .15]] : t >= 11 ? [[-.14, YEL, 3, 0, .12], [.14, YEL, 3, 0, .12], [-3.3, WHT, 3, 6, .15], [3.3, WHT, 3, 6, .15]] : [[0, YEL, 2, 4, .15]];
    for (const [o, c, on, off, w] of lines) for (let s = .5; s + on < T; s += on + off) { const a = at(s), b = at(s + on), q = [[a[0] - a[3] * o, a[1] + a[2] * o], [b[0] - b[3] * o, b[1] + b[2] * o]]; if (q.some(v => Math.max(Math.abs(v[0]), Math.abs(v[1])) > 2000 || C.water(...v) > .1 || C.quayAt(...v) > .3 || cross(...v))) continue; quad(...q, w, c); }
  });
  for (const d of decks(C)) if (d.kind === 'kh') for (const o of [-1.65, 1.85]) for (let i = 1; i < d.p.length; i++) { const a = d.p[i - 1], b = d.p[i]; quad([a[0] - a[4] * o, a[2] + a[3] * o], [(a[0] + b[0]) / 2 - a[4] * o, (a[2] + b[2]) / 2 + a[3] * o], .15, WHT, [a[1] + .015, (a[1] + b[1]) / 2 + .015]); }
  for (const [x, z, tx, tz, hw] of C.props?.zebra ?? []) for (let o = -hw + .55; o < hw - .3; o += .95) quad([x - tz * o - tx * 1.6, z + tx * o - tz * 1.6], [x - tz * o + tx * 1.6, z + tx * o + tz * 1.6], .5, WHT);      // vạch sang đường
  const g = new THREE.Group(), m = patch(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30 }), [['#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*cityLamp(vec3(wp.x,max(wp.y,0.),wp.z));']]);
  for (const k in P) { const o = P[k], b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); b.setAttribute('normal', new THREE.Int8BufferAttribute(new Int8Array(o.p.length).map((v, i) => i % 3 === 1 ? 127 : 0), 3, true)); const q = new THREE.Mesh(b, m); q.receiveShadow = true; g.add(q); }
  return { g, dispose() { for (const q of g.children) q.geometry.dispose(); m.dispose(); } };
}
/* ----- tra đường gần nhất. Đường có xe chạy trong trang mà bản đồ ghi quá hẹp thì nới cho đủ làn ----- */
export function widen(R, routes) {
  for (const o of R) { const [t, p] = o; for (const r of routes) { const need = r.w ? 13 : 9; if (t >= need) continue; let n = 0, k = 0; for (let i = 0; i < p.length; i++) { let b = 1e9; for (let j = 0; j < r.p.length; j += 3) { const d = (r.p[j] / 10 - p[i][0]) ** 2 + (r.p[j + 1] / 10 - p[i][1]) ** 2; if (d < b) b = d; } n++; if (b < 16) k++; } if (k > n * .7) o[0] = Math.max(o[0], need); } }
}
export function roadIndex(R) {
  const Z = 32, cell = new Map(), key = (a, b) => a * 4096 + b; R.forEach(([t, p], i) => { for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) continue; const s = [a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, l, t / 2, i], m = t / 2 + 4; for (let x = Math.floor((Math.min(a[0], b[0]) - m) / Z); x <= Math.floor((Math.max(a[0], b[0]) + m) / Z); x++) for (let z = Math.floor((Math.min(a[1], b[1]) - m) / Z); z <= Math.floor((Math.max(a[1], b[1]) + m) / Z); z++) { const q = key(x, z); (cell.get(q) || cell.set(q, []).get(q)).push(s); } } });
  // trả về [cách mép lòng đường (âm: ở trong), số đường, điểm trên tim, pháp tuyến ra phía mình]
  return (x, z, skip = -1) => { let b = 1e9, r = null; for (const s of cell.get(key(Math.floor(x / Z), Math.floor(z / Z))) || []) { if (s[6] === skip) continue; const u = Math.min(s[4], Math.max(0, (x - s[0]) * s[2] + (z - s[1]) * s[3])), px = s[0] + s[2] * u, pz = s[1] + s[3] * u, d = Math.hypot(x - px, z - pz), e = d - s[5]; if (e < b) { b = e; r = [e, s[6], px, pz, d > .01 ? (x - px) / d : -s[3], d > .01 ? (z - pz) / d : s[2], s[5]]; } } return r; };
}
/* ----- vỉa hè: bó vỉa cao 15 cm, rộng 2,5 m, dựng dần quanh người chơi. Bề rộng và kiểu gạch là mô phỏng ----- */
export const PAVE = 2.5, CURB = .15;
export function makePave(C, patch, airU) {
  const R = C.R, near = C.road, D = decks(C), g = new THREE.Group(), cells = new Map(), box = D.map(d => d.b), under = (x, z) => { for (const d of D) { if (d.kind !== 'bs' || x < d.b[0] || x > d.b[1] || z < d.b[2] || z > d.b[3]) continue; for (const p of d.p) if (Math.hypot(p[0] - x, p[2] - z) < 16.5 && p[1] < 6) return true; } return false; };
  const free = (x, z, i) => { const r = near(x, z, i); return !(r && r[0] < .12); };
  const good = (x0, z0, x1, z1, i) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; return free(x0, z0, i) && free(x1, z1, i) && free(x, z, i) && C.water(x1, z1) < .1 && !C.solid(x, z) && C.quayAt(x1, z1) < .15 && !under(x, z); };
  const line = i => { const [t, p] = R[i], L = [0]; for (let k = 1; k < p.length; k++) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); const T = L.at(-1), at = s => { let k = 1; while (k < p.length - 1 && L[k] < s) k++; const l = L[k] - L[k - 1] || 1, f = Math.min(1, Math.max(0, (s - L[k - 1]) / l)), a = p[k - 1], b = p[k]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }; return { t, T, L, f: (s, sd) => { const c = at(s), a = at(Math.max(0, s - 1.2)), b = at(Math.min(T, s + 1.2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * sd, nz = (b[0] - a[0]) / l * sd, h = t / 2 + .05; return [c[0] + nx * h, c[1] + nz * h, c[0] + nx * (h + PAVE), c[1] + nz * (h + PAVE), nx, nz]; } }; };
  const lift = (x0, z0, x1, z1, i) => (C.H(x0, z0) + C.H(x1, z1)) / 2 + CURB + (i % 4) * .003;
  const CZ = 192, ck = (x, z) => Math.floor(x / CZ) + ',' + Math.floor(z / CZ), jobs = new Map(); R.forEach(([t, p], i) => { let s = 0; for (let k = 1; k < p.length; k++) { const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]), n = Math.max(1, Math.ceil(l / 48)); for (let j = 0; j < n; j++) { const f = (j + .5) / n, x = p[k - 1][0] + (p[k][0] - p[k - 1][0]) * f, z = p[k - 1][1] + (p[k][1] - p[k - 1][1]) * f, q = ck(x, z); if (Math.max(Math.abs(x), Math.abs(z)) < 2000) (jobs.get(q) || jobs.set(q, []).get(q)).push([i, s + l * j / n, s + l * (j + 1) / n]); } s += l; } });
  const m = patch(new THREE.MeshLambertMaterial(), [['#include <color_fragment>', `
    #define JL(x,w) (1.-smoothstep(w,w+fwidth(x),abs(fract(x+.5)-.5)))
    {float d=length(wp-pc);vec3 q;if(qv.y<.2){q=vec3(.4,.39,.36)*(1.-.45*JL(qv.x,.008)*(1.-smoothstep(12.,45.,d)));}
    else{vec2 g=vec2(qv.x,qv.y-.2)/.4,id=floor(g);float r=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5),fw=max(fwidth(g.x),fwidth(g.y)),nr=1.-smoothstep(.25,.9,fw),red=step(mod(id.x+id.y*2.,6.),.5);
      q=mix(vec3(.31,.295,.265),vec3(.3,.13,.085),red*.75*nr+.09*(1.-nr));q*=mix(1.,.84+.3*r,nr);float tac=step(1.,qv.y)*step(qv.y,1.4);q=mix(q,vec3(.6,.41,.09),tac*.8);q*=1.-.5*nr*max(JL(g.x,.014),JL(g.y,.014));}
    q*=.78+.36*smoothstep(.3,.62,texture2D(gt,wp.xz*.021+.3).r);diffuseColor.rgb=q;}`], ['#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*cityLamp(vec3(wp.x,max(wp.y,0.),wp.z))*.6;']], 'qv=uv;', 'varying vec2 qv;'), pf = m.onBeforeCompile;
  m.onBeforeCompile = s => { pf(s); if (!/attribute vec2 uv/.test(s.vertexShader)) s.vertexShader = s.vertexShader.replace('varying vec2 qv;', 'varying vec2 qv;'); if (!/uniform sampler2D gt/.test(s.fragmentShader)) s.fragmentShader = 'uniform sampler2D gt;\n' + s.fragmentShader; }; m.defines = { ...m.defines, USE_UV: 1 };
  const LN = new Map(), ln = i => LN.get(i) || LN.set(i, line(i)).get(i);
  function build(q) {
    const P = [], N = [], T = [], ix = [], v = (x, y, z, nx, ny, nz, a, b) => { P.push(x, y, z); N.push(nx, ny, nz); T.push(a, b); return P.length / 3 - 1; };
    for (const [i, s0, s1] of jobs.get(q) || []) { const l = ln(i); for (const sd of [1, -1]) {
      const n = Math.max(1, Math.ceil((s1 - s0) / 3)), ok = s => { const f = l.f(s, sd); return good(f[0], f[1], f[2], f[3], i); }; let run = null, was = false;
      const row = (s, end) => { const f = l.f(s, sd), y = lift(f[0], f[1], f[2], f[3], i), [x0, z0, x1, z1, nx, nz] = f, xc = x0 + nx * .2, zc = z0 + nz * .2, a = [v(x0, y - .55, z0, -nx, 0, -nz, s, 0), v(x0, y - .02, z0, -nx, 0, -nz, s, .1), v(x0 + nx * .03, y, z0 + nz * .03, 0, 1, 0, s, .1), v(xc, y, zc, 0, 1, 0, s, .199), v(xc, y, zc, 0, 1, 0, s, .201), v(x1, y, z1, 0, 1, 0, s, PAVE), v(x1, y, z1, nx, 0, nz, s, .1), v(x1, y - .6, z1, nx, 0, nz, s, 0)];
        const tri = (p, q, r) => sd > 0 ? ix.push(p, q, r) : ix.push(p, r, q); if (run) for (let k = 0; k < 7; k++) { if (k === 3 || k === 5) continue; tri(run[k], run[k + 1], a[k + 1]); tri(run[k], a[k + 1], a[k]); }
        if (end) { const tx = nz * sd * end, tz = -nx * sd * end, e = [v(x0, y - .55, z0, tx, 0, tz, 0, .1), v(x0, y, z0, tx, 0, tz, 0, .1), v(x1, y, z1, tx, 0, tz, 2, .1), v(x1, y - .55, z1, tx, 0, tz, 2, .1)]; ix.push(e[0], e[1], e[2], e[0], e[2], e[3], e[0], e[2], e[1], e[0], e[3], e[2]); } run = a; };
      for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n, o = ok(s); if (k && o !== was) { let a = s0 + (s1 - s0) * (k - 1) / n, b = s; for (let e = 0; e < 6; e++) { const c = (a + b) / 2; ok(c) === was ? a = c : b = c; } if (o) { run = null; row(b, -1); } else { row(a, 1); run = null; } } if (o) row(s); was = o; } } }
    if (!ix.length) return null; const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); b.setIndex(ix); const o = new THREE.Mesh(b, m); o.receiveShadow = true; g.add(o); return o;
  }
  const FAR = matchMedia('(pointer:coarse)').matches ? 260 : 460;
  function update(x, z, all) { let left = all ? 99 : 1; const n = Math.ceil(FAR / CZ), a = Math.floor(x / CZ), b = Math.floor(z / CZ), Q = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const cx = (a + i + .5) * CZ, cz = (b + j + .5) * CZ, d = Math.max(0, Math.max(Math.abs(cx - x), Math.abs(cz - z)) - CZ / 2); if (d < FAR) Q.push([d, (a + i) + ',' + (b + j)]); } Q.sort((p, q) => p[0] - q[0]); const on = new Set(); for (const [, q] of Q) { on.add(q); if (!cells.has(q) && left > 0) { cells.set(q, build(q)); left--; } } for (const [q, o] of cells) if (o) o.visible = on.has(q); }
  // cao độ mặt vỉa hè tại một điểm, không có thì null
  function height(x, z) { const r = near(x, z); if (!r || r[0] < .05 || r[0] > PAVE + .05) return null; const h = r[6] + .05, x0 = r[2] + r[4] * h, z0 = r[3] + r[5] * h, x1 = x0 + r[4] * PAVE, z1 = z0 + r[5] * PAVE; return good(x0, z0, x1, z1, r[1]) ? lift(x0, z0, x1, z1, r[1]) : null; }
  return { g, update, height, good, dispose() { for (const o of cells.values()) o?.geometry.dispose(); m.dispose(); } };
}
