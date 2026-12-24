// Tảng đá lớn 1–5 m: mẫu quét thật (docs/DATA.md), đứng thành cụm, chôn nửa thân, quanh chân có đá vỡ. Vị trí lấy từ số ngẫu nhiên cố định theo ô đất nên đi xa rồi quay lại vẫn đúng chỗ cũ
// b: { n: phần số ô có cụm đá, d: [cỡ nhỏ nhất, lớn nhất] của tảng chính (m), hero: các tảng đặt sẵn quanh chỗ đáp [lệch phải, ra trước, đường kính, mẫu, xoay] tính theo hướng nhìn ban đầu, bury: phần chôn dưới đất, flat: ép dẹt }
const CELL = 38, NEAR = [7, 55, 300], MAX = [5, 40, 170];
export function boulderField(THREE, { geos, mats, H, hsh, b, look, home, cols, keep = [] }) {
  const root = new THREE.Group(), C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), P = new THREE.Vector3(), N = new THREE.Vector3(), Sc = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const mesh = geos.map(v => v.map((g, l) => { const m = new THREE.InstancedMesh(g, mats[Math.min(l, mats.length - 1)], MAX[l]); m.setColorAt(0, C); m.castShadow = l < 2; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; root.add(m); return m; })), half = geos.map(v => { v[0].computeBoundingBox(); return v[0].boundingBox.max.y; });
  const free = (x, z, r) => !keep.some(o => Math.hypot(x - o.x, z - o.z) < o.s + r + 1.2);
  // Một tảng: đặt theo độ dốc, chân thấp nhất của nền vẫn nằm dưới đất
  function rock(x, z, D, k, yaw, h) {
    const s = D / 2, sy = s * (.85 + .3 * h(1)) * (b.flat || 1), e = s * .8, a = H(x + e, z), c = H(x - e, z), d = H(x, z + e), f = H(x, z - e), y0 = Math.min(H(x, z), (a + c) / 2, (d + f) / 2) * .6 + Math.min(a, c, d, f) * .4, top = half[k] * sy;
    N.set((c - a) / (2 * e), 1, (f - d) / (2 * e)).normalize().lerp(UP, .45).normalize(); T.setFromUnitVectors(UP, N); Q.setFromAxisAngle(UP, yaw); T.multiply(Q); Q.setFromAxisAngle(P.set(h(2) - .5, 0, h(3) - .5).normalize(), .32 * h(4)); T.multiply(Q);
    const y = y0 + top * (1 - 2 * ((b.bury ?? .3) * (.6 + .8 * h(5)))); C.copy(cols[Math.floor(h(6) * cols.length * .999)]).multiplyScalar(.82 + .36 * h(7));
    return { x, z, s: s * .93, D, y, g: k, k: 1, top: y + top * .9, m: M.compose(P.set(x, y, z), T, Sc.set(s * (.9 + .25 * h(8)), sy, s * (.9 + .25 * h(9)))).toArray(), c: C.toArray() };
  }
  const memo = new Map();
  function cell(i, j) {
    const key = i + ',' + j; let v = memo.get(key); if (v) return v; const h = w => hsh(i, j, 1300 + w); v = [];
    if (h(0) < b.n) {
      const x = (i + .15 + .7 * h(1)) * CELL, z = (j + .15 + .7 * h(2)) * CELL, D = b.d[0] * (b.d[1] / b.d[0]) ** (h(3) ** 1.8);
      if (Math.hypot(x - home.x, z - home.z) > 15 + D && free(x, z, D / 2)) { v.push(rock(x, z, D, Math.floor(h(4) * 8), h(5) * 6.283, w => h(20 + w))); spray(v, x, z, D, h, 6 + Math.floor(h(6) * 8)); }
    } memo.set(key, v); return v;
  }
  function spray(v, x, z, D, h, n) {           // đá vỡ quanh chân tảng lớn, càng xa càng nhỏ
    for (let q = 0; q < n; q++) { const g = w => h(100 + q * 14 + w), a = g(0) * 6.283, r = D * (.55 + 1.9 * g(1) ** 1.5), d = D * (.07 + .34 * g(2) ** 2.4), X = x + r * Math.cos(a), Z = z + r * Math.sin(a); if (free(X, Z, d) && Math.hypot(X - home.x, Z - home.z) > 1.1 + d) v.push(rock(X, Z, d, Math.floor(g(3) * 8), g(4) * 6.283, w => g(4 + w))); }
  }
  const hero = []; { const s = Math.sin(look), c = Math.cos(look); (b.hero || []).forEach(([r, f, D, k, yaw], i) => { const h = w => hsh(i, 7, 1700 + w), x = home.x + c * r + s * f, z = home.z + s * r - c * f; if (!free(x, z, D / 2)) return; hero.push(rock(x, z, D, k, yaw, w => h(w))); if (D > .9) spray(hero, x, z, D, h, 9 + Math.floor(h(12) * 7)); }); }
  const field = { root, big: [], move, x: 1e9, z: 1e9 };
  function move(px, pz) {
    if (Math.hypot(px - field.x, pz - field.z) < 5) return; field.x = px; field.z = pz; const R = NEAR[2], m = Math.ceil(R / CELL), a = Math.floor(px / CELL), c = Math.floor(pz / CELL); field.big = []; for (const v of mesh) for (const o of v) o.count = 0;
    const put = o => { const d = Math.hypot(o.x - px, o.z - pz), far = Math.min(R, 45 + 130 * o.D); if (d > far) return; const l = d < NEAR[0] + 4 * o.D && o.D > .35 ? 0 : d < NEAR[1] ? (o.D < .3 && d > 22 ? 2 : 1) : 2, q = mesh[o.g][l].count < MAX[l] ? mesh[o.g][l] : mesh[o.g][2]; if (q.count >= MAX[2]) return; const n = q.count++; q.instanceMatrix.array.set(o.m, n * 16); q.instanceColor.array.set(o.c, n * 3); if (o.D > .5 && d < 40) field.big.push(o); };
    for (const o of hero) put(o); for (let i = a - m; i <= a + m; i++) for (let j = c - m; j <= c + m; j++) for (const o of cell(i, j)) put(o); if (memo.size > 3000) memo.clear();
    for (const v of mesh) for (const o of v) { o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; }
  }
  // Máy quay có nằm trong đá không
  field.hit = (x, y, z) => { for (const o of field.big) if (y < o.top + .25 && Math.hypot(x - o.x, z - o.z) < o.s + .35) return true; return false; };
  return field;
}
