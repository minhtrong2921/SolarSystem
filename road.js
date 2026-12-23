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
export function makeWalk(C, cars) {
  const D = decks(C), find = (d, x, z) => { if (x < d.b[0] || x > d.b[1] || z < d.b[2] || z > d.b[3]) return null; let b = 1e9, q = null; for (const p of d.p) { const l = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (l < b) { b = l; q = p; } } const dx = x - q[0], dz = z - q[2], u = dx * q[3] + dz * q[4]; if (q === d.p[0] && u < 0 || q === d.p.at(-1) && u > 0) return null; const l = dz * q[3] - dx * q[4], a = Math.abs(l), y = q[1] + u * q[6]; return a > 26 ? null : { l, a, s: q[5] + u, y, top: d.kind === 'bs' && a > 11.7 ? y + .22 : y }; };
  const W = { bs: 14.6, kh: 7.4 }, bench = C.plan?.bench ?? [];
  // mặt đứng: đang ở ngang hoặc trên mặt cầu thì đứng trên cầu, thấp hơn thì ở dưới gầm
  const floor = (x, z, y) => { let h = -1e9; for (const d of D) { const f = find(d, x, z); if (f && f.a < W[d.kind] && y > f.top - .7) h = Math.max(h, f.top); } return h; };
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
  return { D, find, floor, block, push: (x, z, y) => cars?.push(x, z, y) ?? null };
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
  const g = new THREE.Group(), m = patch(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30 }), [['#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*cityLamp(vec3(wp.x,max(wp.y,0.),wp.z));']]);
  for (const k in P) { const o = P[k], b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); b.setAttribute('normal', new THREE.Int8BufferAttribute(new Int8Array(o.p.length).map((v, i) => i % 3 === 1 ? 127 : 0), 3, true)); const q = new THREE.Mesh(b, m); q.receiveShadow = true; g.add(q); }
  return { g, dispose() { for (const q of g.children) q.geometry.dispose(); m.dispose(); } };
}
