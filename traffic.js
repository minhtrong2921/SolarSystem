// Xe cộ và bồn hoa ven sông Sài Gòn (textures/street.bin, dựng bằng Blender). Xe chạy theo đường thật của OpenStreetMap (street-route.json);
// số xe, loại xe và tốc độ là mô phỏng. Xe tự giữ khoảng cách và dừng lại khi có người đứng trước đầu xe
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { loadRiver, partMat, haloPoints } from './river.js';
const LITE = matchMedia('(pointer:coarse)').matches;
export async function loadStreet() { const [k, r] = await Promise.all([loadRiver('street'), fetch('textures/street-route.json').then(r => { if (!r.ok) throw Error('street-route ' + r.status); return r.json(); })]); return { k, r }; }
const W1 = [1, .93, .8], RED = [1, .1, .05], LEN = { sedan: 4.5, suv: 4.6, taxi: 4.5, bike: 1.9, bike2: 1.9, ship: 1.9, bus: 11.2, truck: 5.9 };
const PAINT = ['#e9eaea', '#d9dbdc', '#1c1e21', '#6d7276', '#7a1f1c', '#22365a', '#b9bdc0', '#4a3b30'], BIKE = ['#a32020', '#23262b', '#2c5b9a', '#d9d9d5', '#5d6a72', '#2f7a5a', '#b98a2c', '#7c3558'];
export function makeStreet(D, plant, C, airU, U, SK, patch, hsh, REF) {
  const g = new THREE.Group(), mat = partMat(patch, SK), all = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color();
  const inst = (k, n, cast) => { const m = new THREE.InstancedMesh(D.k[k].g, mat, n); m.k = D.k[k].s; m.frustumCulled = false; m.castShadow = m.receiveShadow = !!cast; all.push(m); g.add(m); return m; }, set = (m, i, x, y, z, ry, rz = 0, s = 1) => m.setMatrixAt(i, M.compose(X.set(x, y, z), Q.setFromEuler(E.set(0, ry, rz, 'YXZ')), S.setScalar(m.k * s)));
  const NEAR = 75, pl = inst('planter', plant.length, true), pl0 = inst('planter0', plant.length);
  // gần người chơi dùng mẫu nét có đổ bóng, xa dùng mẫu nhẹ
  const plants = (x, z) => { let a = 0, b = 0; plant.forEach((p, i) => { const n = Math.hypot(p[0] - x, p[1] - z) < NEAR * .6; set(n ? pl : pl0, n ? a++ : b++, p[0], .06, p[1], p[2] + (i % 2) * Math.PI); }); pl.count = a; pl0.count = b; pl.instanceMatrix.needsUpdate = pl0.instanceMatrix.needsUpdate = true; }; let ax = 0, az = 0; plants(0, 0);
  /* ----- đường: điểm cách nhau 6 m. y = 0 là chạy trên mặt đất, khác 0 là trên cầu ----- */
  const RT = D.r.map(r => { const p = []; for (let i = 0; i < r.p.length; i += 3) { const x = r.p[i] / 10, z = r.p[i + 1] / 10, y = r.p[i + 2] / 100; p.push([x, y > .05 ? y : C.H(x, z), z]); } return { p, w: r.w, L: (p.length - 1) * 6 }; });
  const at = (r, s, o) => { const f = Math.min(r.p.length - 1.001, Math.max(0, s / 6)), i = Math.floor(f), e = f - i, a = r.p[i], b = r.p[i + 1], c = r.p[Math.max(0, i - 1)], d = r.p[Math.min(r.p.length - 1, i + 2)], hx = (b[0] - a[0]) * 2 + (a[0] - c[0]) * (1 - e) + (d[0] - b[0]) * e, hz = (b[2] - a[2]) * 2 + (a[2] - c[2]) * (1 - e) + (d[2] - b[2]) * e, l = Math.hypot(hx, hz) || 1, tx = hx / l, tz = hz / l; return [a[0] + (b[0] - a[0]) * e - tz * o, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e + tx * o, Math.atan2(-tz, tx), Math.atan2(b[1] - a[1], 6)]; };
  // làn: [lệch sang phải so với tim đường, tốc độ m/s, khoảng cách trung bình m, xe máy?]
  const V = [], cnt = {}, lanes = [];
  RT.forEach((r, ri) => { const L = r.w ? [[-3.4, 11.5, 95, 0], [.1, 10, 120, 0], [3.5, 8.5, 42, 1], [4.7, 7.5, 60, 1]] : [[1.7, 9.5, 130, 0], [3.2, 7.5, 75, 1]];
    L.forEach(([o, v, gap, mb], li) => { const lane = []; let s = gap * hsh(ri, li, 201), k = 0; while (s < r.L - 12) { const h = hsh(ri * 9 + li, k, 202), kind = mb ? (h < .55 ? 'bike' : h < .8 ? 'bike2' : 'ship') : h < .38 ? 'sedan' : h < .68 ? 'suv' : h < .84 ? 'taxi' : h < .93 && r.w ? 'bus' : 'truck', key = kind; cnt[key] = (cnt[key] || 0) + 1; const c = { r, s, o: o + (mb ? .7 * (hsh(k, li, 203) - .5) : 0), v0: v * (.88 + .24 * hsh(k, li + ri, 204)), v, kind, key, len: LEN[kind], hw: mb ? .42 : kind === 'bus' ? 1.27 : kind === 'truck' ? 1.1 : .92, near: ri > 3, h: hsh(k, ri * 5 + li, 205) }; lane.push(c); V.push(c); s += (LITE ? 1.8 : 1) * gap * (.35 + 1.3 * hsh(ri * 9 + li, k, 206)); k++; } lanes.push(lane); }); });
  const by = {}; for (const k in cnt) { by[k] = [inst(k, cnt[k], true), D.k[k + '0'] ? inst(k + '0', cnt[k]) : inst(k, cnt[k])]; for (const m of by[k]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cnt[k] * 3), 3); }
  for (const c of V) c.col = col.set(c.kind === 'taxi' ? '#f1f2ee' : c.kind === 'ship' ? '#1f9a55' : c.kind === 'bus' ? '#ffffff' : c.kind === 'truck' ? ['#e6e6e2', '#3f6fa8', '#c9b23c'][Math.floor(c.h * 3)] : (c.len < 2 ? BIKE : PAINT)[Math.floor(c.h * 8)]).toArray();
  /* ----- đèn pha, đèn hậu ----- */
  const halo = [], LP = { bike: [[.75, .86, 0], [-1, .72, 0]], car: [[2.2, .62, .62], [2.2, .62, -.62], [-2.3, .72, .62], [-2.3, .72, -.62]], bus: [[5.7, .82, .8], [5.7, .82, -.8], [-5.7, 1, .9], [-5.7, 1, -.9]], truck: [[2.9, .77, .67], [2.9, .77, -.67], [-3.1, .78, .85], [-3.1, .78, -.85]] };
  for (const c of V) { c.l = LP[c.len < 2 ? 'bike' : LP[c.kind] ? c.kind : 'car']; c.hi = halo.length; for (const l of c.l) halo.push([0, 0, 0, l[0] > 0 ? (c.near ? 1.6 : 4) : (c.near ? .8 : 2.2), ...(l[0] > 0 ? W1 : RED)]); }
  const H = haloPoints(halo, airU, U); H.m.layers.enable(REF); H.m.frustumCulled = false; g.add(H.m);
  // vệt đèn pha trên mặt đường, chỉ cho xe ở gần
  const nb = V.filter(c => c.near), bg = new THREE.PlaneGeometry(1, 1); bg.rotateX(-Math.PI / 2); const beam = new THREE.InstancedMesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40, uniforms: { ...U },
    vertexShader: 'varying vec2 u;void main(){u=vec2(position.x+.5,position.z*2.);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float night;void main(){float w=.18+.8*u.x,a=exp(-u.y*u.y/(w*w)*3.)*smoothstep(0.,.12,u.x)*pow(1.-u.x,1.6);gl_FragColor=vec4(vec3(1.,.9,.72)*a*night*.3*(1.-smoothstep(.8,1.,abs(u.y))),1.);}' }), nb.length); beam.frustumCulled = false; g.add(beam);
  let last = null; const me = { x: 1e9, y: 0, z: 0 };
  function step(t, px, pz, py = 0) {
    if (px !== undefined) { me.x = px; me.y = py; me.z = pz; } const dt = last === null ? 0 : Math.min(.1, Math.max(0, t - last)); last = t; let b = 0; beam.visible = U.night.value > .01; for (const k in by) by[k][0].count = by[k][1].count = 0;
    if (me.x < 1e8 && Math.hypot(me.x - ax, me.z - az) > 8) plants(ax = me.x, az = me.z);
    for (const l of lanes) for (let i = 0; i < l.length; i++) {
      const c = l[i], n = l[(i + 1) % l.length]; let gap = n === c ? 1e9 : n.s - c.s; if (gap <= 0) gap += c.r.L; gap -= (n.len + c.len) / 2;
      if (c.p && Math.abs(me.x - c.p[0]) < 40 && Math.abs(me.z - c.p[2]) < 40 && Math.abs(me.y - c.p[1]) < 2.5) { const dx = me.x - c.p[0], dz = me.z - c.p[2], cs = Math.cos(c.p[3]), sn = -Math.sin(c.p[3]), a = dx * cs + dz * sn, q = Math.abs(-dx * sn + dz * cs); if (a > 0 && a < 26 && q < c.hw + .55) gap = Math.min(gap, a - c.len / 2 - .6); }
      const go = c.v0 * Math.min(1, Math.max(0, (gap - 1.5) / (4 + c.v * 1.1))); c.v += Math.max(-7 * dt, Math.min(2.2 * dt, go - c.v)); c.s += c.v * dt; if (c.s > c.r.L) { c.s -= c.r.L; l.splice(i, 1); l.unshift(c); }
      const p = c.p = at(c.r, c.s, c.o), d = Math.hypot(p[0] - me.x, p[2] - me.z), cs = Math.cos(p[3]), sn = Math.sin(p[3]), far = c.len < 2 ? Math.min(1, (450 - d) / 60) : 1;
      if (far > 0) { const m = by[c.key][d < NEAR ? 0 : 1], i1 = m.count++, k = Math.min(far, c.s / 14, (c.r.L - c.s) / 14); m.instanceColor.array.set(c.col, i1 * 3); set(m, i1, p[0], p[1] + .015, p[2], p[3], p[4], Math.max(.001, k)); }      // xe máy ở xa chỉ còn vài điểm ảnh: bỏ thân xe, giữ đèn
      const tl = Math.tan(p[4]); for (let j = 0, h = c.hi * 3; j < c.l.length; j++) { const q = c.l[j]; H.p[h++] = p[0] + q[0] * cs + q[2] * sn; H.p[h++] = p[1] + q[1] + q[0] * tl; H.p[h++] = p[2] - q[0] * sn + q[2] * cs; }
      if (c.near && beam.visible) { const w = c.len < 2 ? 3.4 : 5.5, L = 13; beam.setMatrixAt(b++, M.compose(X.set(p[0] + Math.cos(p[3]) * (L / 2 + c.len * .45), p[1] + .05, p[2] - Math.sin(p[3]) * (L / 2 + c.len * .45)), Q.setFromEuler(E.set(0, p[3], p[4], 'YXZ')), S.set(L, 1, w))); }
    }
    beam.count = b; beam.instanceMatrix.needsUpdate = true; for (const k in by) for (const m of by[k]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; H.g.attributes.position.needsUpdate = true;
  }
  // người đi bộ chạm xe: trả về chỗ đứng đã đẩy ra khỏi thân xe
  function push(x, z, y) { let r = null; for (const c of V) { const p = c.p; if (!p || Math.abs(p[0] - x) > 7 || Math.abs(p[2] - z) > 7 || Math.abs(p[1] - y) > 1.5) continue; const cs = Math.cos(p[3]), sn = -Math.sin(p[3]), dx = x - p[0], dz = z - p[2]; let a = dx * cs + dz * sn, q = dz * cs - dx * sn; const ha = c.len / 2 + .3 - Math.abs(a), hq = c.hw + .3 - Math.abs(q); if (ha <= 0 || hq <= 0) continue; if (hq < ha) q += (q < 0 ? -1 : 1) * hq; else a += (a < 0 ? -1 : 1) * ha; x = p[0] + a * cs - q * sn; z = p[2] + a * sn + q * cs; r = [x, z]; } return r; }
  // máy quay phía sau người: khoảng cách xa nhất mà không chui vào thân xe
  function clear(x, y, z, ux, uz, max) { let b = max; for (const c of V) { const p = c.p; if (c.len < 2 || !p || Math.abs(p[0] - x) > 16 || Math.abs(p[2] - z) > 16 || y < p[1] - 1 || y > p[1] + (c.len > 5 ? 3.6 : 1.9)) continue; const cs = Math.cos(p[3]), sn = -Math.sin(p[3]), dx = x - p[0], dz = z - p[2]; for (let d = .5; d < b; d += .4) { const X = dx + ux * d, Z = dz + uz * d; if (Math.abs(X * cs + Z * sn) < c.len / 2 + .45 && Math.abs(Z * cs - X * sn) < c.hw + .45) { b = Math.max(1.2, d - .4); break; } } } return b; }
  step(0); return { g, step, push, clear, V, lanes, dispose() { for (const m of all) m.dispose(); beam.dispose(); bg.dispose(); beam.material.dispose(); H.g.dispose(); H.m.material.dispose(); mat.dispose(); } };
}
