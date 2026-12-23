// Người đi dạo, chạy bộ, ngồi ghế, câu cá ven sông Sài Gòn và trên vỉa hè (mẫu p_* trong textures/street.bin, dựng bằng Blender).
// Số người, chỗ đứng và dáng đi là mô phỏng. Khớp chân tay xoay trong shader nên cả đám chỉ tốn vài lệnh vẽ
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { partMat } from './river.js';
const LITE = matchMedia('(pointer:coarse)').matches, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const SW = { m: .205, w: .175, ad: .175, nl: .175, j: .205, f: .205 }, SHIRT = ['#e8e6df', '#3f5f86', '#a8443c', '#d8b45a', '#5b7f62', '#8a94a0', '#c98a9a', '#2d3038', '#b9cfdc', '#7d5a86'], DAI = ['#f1efe9', '#c43c4e', '#7fa9c9', '#e3b7c2', '#d9c06a'];
/* bw: (tay, khuỷu, chân, gối), chân âm là tà áo dài. an: (pha bước, độ mạnh, gập khuỷu, tư thế: 0 đi, 1 ngồi, 2 câu cá) */
const SKIN = `attribute vec4 bw,an;uniform float sw;
vec2 rt(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
void limb(inout vec3 p,inout vec3 n){
  float sd=p.z>0.?1.:-1.,ph=an.x+(sd>0.?0.:3.14159),A=an.y,sit=step(.5,an.w)*step(an.w,1.5),fish=step(1.5,an.w),hip,kn,a,b;
  if(bw.z>0.){hip=mix(A*.42*sin(ph)+.04*A,1.45,sit)*bw.z;kn=-mix(A*(.1+.95*pow(max(0.,cos(ph)),1.5)),1.42,sit)*bw.w;
    p.xy=rt(p.xy,vec2(0.,.5),kn);n.xy=rt(n.xy,vec2(0.),kn);p.xy=rt(p.xy,vec2(0.,.92),hip);n.xy=rt(n.xy,vec2(0.),hip);}
  else if(bw.z<0.){hip=(n.x>0.?1.:-.75)*A*.36*abs(sin(an.x))*-bw.z;p.xy=rt(p.xy,vec2(0.,.92),hip);n.xy=rt(n.xy,vec2(0.),hip);}
  if(bw.x>0.){a=mix(-A*.4*sin(ph),.42,sit);a=mix(a,.5,fish)*bw.x;b=(an.z+.12*A*sin(ph+.6)*-1.)*bw.y;p.xy=rt(p.xy,vec2(0.,1.13),b);n.xy=rt(n.xy,vec2(0.),b);p.xy=rt(p.xy,vec2(0.,1.37),a);n.xy=rt(n.xy,vec2(0.),a);if(sit+fish>.5)p.z-=sd*.09*bw.y*bw.x;}
  p.y+=A*.02*cos(2.*ph)-.02*A-.42*sit;if(sit<.5)p.x+=A*A*.04*(p.y-.9);
}
`;
export function makePeople(C, K, pave, patch, airU, U, SK, hsh) {
  const g = new THREE.Group(), mats = [], all = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color();
  const KS = Object.keys(SW), GE = {};
  const skin = (m, sw) => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f?.(s); s.uniforms.sw = { value: sw }; s.vertexShader = SKIN + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#define LIMB\nvec3 sp=position;limb(sp,objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef LIMB\ntransformed=sp;\n#else\n{vec3 nn=vec3(0.,1.,0.);limb(transformed,nn);}\n#endif').replace('instanceMatrix*vec4(position,1.)', 'instanceMatrix*vec4(transformed,1.)'); }; mats.push(m); return m; };
  const geo = (k, id) => { const o = K[k], a = o.g.attributes, n = a.position.count, P = new Float32Array(n * 3), W = new Float32Array(n * 4), sw = SW[id], b = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const x = P[i * 3] = a.position.getX(i) * o.s, y = P[i * 3 + 1] = a.position.getY(i) * o.s, z = P[i * 3 + 2] = a.position.getZ(i) * o.s, q = Math.abs(z), fl = Math.round(a.cc.getW(i) * 255), e = sw + .035 * sm(1.2, 1, y);
      if (y > .62 && y < 1.46) { const w = y > 1.3 ? sm(sw - .06, sw + .004, q) : sm(e - .008, e + .004, q); W[i * 4] = w; W[i * 4 + 1] = w > 0 ? sm(1.19, 1.08, y) : 0; }
      if (W[i * 4] < .01) { const dress = id === 'ad' && fl === 8 && y < .925; if (dress) W[i * 4 + 2] = -sm(.93, .75, y); else if (fl !== 8 || id === 'ad') W[i * 4 + 2] = sm(.99, .86, y); else W[i * 4 + 2] = .35 * sm(1, .86, y); W[i * 4 + 3] = dress ? 0 : sm(.56, .44, y); } }
    b.setAttribute('position', new THREE.BufferAttribute(P, 3)); b.setAttribute('bw', new THREE.BufferAttribute(W, 4)); for (const q of ['normal', 'ao', 'cc']) b.setAttribute(q, a[q]); b.setIndex(o.g.index); return b; };
  /* ----- đường đi ----- */
  const PT = [], cut = (p, kind) => { let L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); if (L.at(-1) > 45) PT.push({ p, L, T: L.at(-1), kind }); };
  { let run = []; for (const w of C.plan?.way || []) { if (run.length && Math.hypot(w[0] - run.at(-1)[0], w[1] - run.at(-1)[2]) > 7) { cut(run, 'quay'); run = []; } run.push([w[0], C.H(w[0], w[1]), w[1]]); } cut(run, 'quay'); }
  (C.street?.r || []).forEach((r, i) => { if (![0, 1, 4].includes(i)) return; const p = []; for (let j = 0; j < r.p.length; j += 3) if (!p.length || Math.hypot(r.p[j] / 10 - p.at(-1)[0], r.p[j + 1] / 10 - p.at(-1)[1]) > 2) p.push([r.p[j] / 10, r.p[j + 1] / 10, r.p[j + 2] / 100]);
    for (const sd of i === 4 ? [1, -1] : [1]) { let run = [], prev = null; const end = () => { cut(run, 'pho'); run = []; prev = null; }; for (let k = 0; k < p.length - 1; k++) for (const f of [0, .5]) { const a = p[k], b = p[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * sd, nz = (b[0] - a[0]) / l * sd, q = C.road(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), o = (r.w ? 6.5 : 4.5) + 1.85, x = a[0] + (b[0] - a[0]) * f + nx * o, z = a[1] + (b[1] - a[1]) * f + nz * o; if (a[2] > .03 || C.water(x, z) > .05 || C.solid(x, z) || C.quayAt(x, z) > .15) { end(); continue; } const e = C.road(x, z), y = pave.height(x, z), h = y ?? C.H(x, z); if (e && e[0] < -5.5) { end(); continue; } if (prev && Math.hypot(x - prev[0], z - prev[2]) > 7) end(); prev = [x, h, z]; run.push(prev); } end(); } });
  const at = (T, s) => { s = Math.min(T.T - .01, Math.max(0, s)); let a = 0, b = T.L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; T.L[m] <= s ? a = m : b = m; } const p = T.p[a], q = T.p[a + 1], l = T.L[a + 1] - T.L[a] || 1, f = (s - T.L[a]) / l; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f, (q[0] - p[0]) / l, (q[2] - p[2]) / l]; };
  /* ----- thả người ----- */
  const V = [], add = o => { o.h = hsh(V.length, 3, 301); o.col = col.set((o.id === 'ad' ? DAI : SHIRT)[Math.floor(o.h * (o.id === 'ad' ? DAI : SHIRT).length)]).toArray(); o.sz = o.sz ?? (SW[o.id] < .2 ? .93 : 1) * (.96 + .08 * hsh(V.length, 4, 301)); o.ph = o.h * 6.28; o.d = 0; o.dt = 0; o.v = 0; o.a = 0; if (o.T) { o.s = Math.min(o.T.T - .5, Math.max(.5, o.s)); const q = at(o.T, o.s); o.x = q[0] - q[4] * o.o; o.y = q[1]; o.z = q[2] + q[3] * o.o; } V.push(o); };
  PT.forEach((T, ti) => { const step = (T.kind === 'quay' ? 17 : 34) * (LITE ? 1.8 : 1); for (let s = 6 + 10 * hsh(ti, 1, 302), k = 0; s < T.T - 4; k++) { const h = hsh(ti, k, 303), jog = T.kind === 'quay' && h > .84, id = jog ? 'j' : h < .3 ? 'm' : h < .57 ? 'w' : h < .66 ? 'ad' : h < .76 ? 'nl' : 'f', dir = hsh(ti, k, 304) < .5 ? 1 : -1, v0 = jog ? 2.5 + .5 * hsh(ti, k, 305) : .95 + .4 * hsh(ti, k, 305); add({ T, s, dir, v0, jog, id, o: dir * .28 }); if (!jog && h > .3 && h < .5) add({ T, s: s - dir * .15, dir, v0, id: h < .4 ? 'm' : 'w', o: dir * .28 - .62, pal: V.at(-1) }); s += step * (.35 + 1.3 * hsh(ti, k, 306)); } });
  const seats = C.plan?.bench || []; seats.forEach((b, i) => { if (hsh(i, 1, 307) > (LITE ? .08 : .17) || Math.hypot(b[0], b[1]) < 9) return; b.occ = true; const n = [Math.cos(b[2]), -Math.sin(b[2])], o = hsh(i, 2, 307) < .4 ? [.36, -.36] : [.3 * (hsh(i, 3, 307) - .5)]; for (const w of o) add({ still: 1, id: ['m', 'w', 'f', 'nl'][Math.floor(hsh(i, w > 0 ? 4 : 5, 307) * 4)], x: b[0] + n[0] * .06 - n[1] * w, z: b[1] + n[1] * .06 + n[0] * w, ry: b[2] }); });
  const rods = []; (C.plan?.way || []).forEach((w, i) => { if (i % 9 || hsh(i, 1, 308) > (LITE ? .1 : .24)) return; const x = w[0] + w[4] * 2.72, z = w[1] + w[5] * 2.72; add({ still: 2, id: 'f', x, z, ry: -Math.atan2(w[5], w[4]) }); rods.push(V.at(-1)); });
  for (const p of V) if (p.still) p.y = C.H(p.x, p.z);
  for (const id of KS) { const n = V.filter(p => p.id === id).length; if (!n) continue; GE[id] = ['', '0'].map((e, lo) => { const b = geo('p_' + id + e, id), m = skin(partMat(patch, SK), SW[id]), q = new THREE.InstancedMesh(b, m, n); q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); b.setAttribute('an', q.an = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); q.frustumCulled = false; q.count = 0; if (!lo) { q.castShadow = q.receiveShadow = true; q.customDepthMaterial = skin(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), SW[id]); } all.push(q); g.add(q); return q; }); }
  let rod = null; if (rods.length) { const m = partMat(patch, SK); mats.push(m); rod = new THREE.InstancedMesh(K.rod.g, m, rods.length); rod.frustumCulled = false; rods.forEach((p, i) => { const f = [.4, 1.12]; rod.setMatrixAt(i, M.compose(X.set(p.x + Math.cos(p.ry) * f[0], p.y + f[1], p.z - Math.sin(p.ry) * f[0]), Q.setFromEuler(E.set(0, p.ry, 0)), S.setScalar(K.rod.s))); }); g.add(rod); }
  let last = null; const me = { x: 1e9, y: 0, z: 0 }, FAR = LITE ? 120 : 260, HI = LITE ? 12 : 28;
  const tight = (x, z) => C.fence(x, z) || C.block(x, z) || C.solid(x, z) || C.water(x, z) > .2 || seats.some(b => Math.abs(b[0] - x) < 1.2 && Math.abs(b[1] - z) < 1.2);
  function step(t, px, pz, py = 0) {
    const dt = last === null ? 0 : Math.min(.1, Math.max(0, t - last)); last = t; me.x = px ?? 1e9; me.z = pz ?? 0; me.y = py; for (const id in GE) GE[id][0].count = GE[id][1].count = 0;
    const act = []; for (const p of V) { const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < 40) act.push(p); p.far = d; }
    for (const p of V) {
      if (!p.still) {
        const w = p.v0; let go = w; const c = at(p.T, p.s), tx = c[3] * p.dir, tz = c[4] * p.dir, rx = -c[4], rz = c[3];      // r: bên phải của tuyến, không theo chiều đi
        if (p.far < 40) {
          let want = 0; const look = p.jog ? 5 : 3, see = (qx, qz, R, stop) => { const dx = qx - p.x, dz = qz - p.z, a = dx * tx + dz * tz, q = dx * rx + dz * rz; if (a < -.3 || a > look || Math.abs(q) > R) return; if (!want) want = Math.abs(q) < .05 ? p.dir : q > 0 ? -1 : 1; const need = q + want * R; if (stop && a < .75 && Math.abs(q) < R * .8) go = 0; else if (a < 1.6) go = Math.min(go, w * .6); p.nd = p.d + need; };
          p.nd = 0; if (Math.abs(me.y - c[1]) < 1.6) see(me.x, me.z, .8, true); for (const q of act) if (q !== p && q !== p.pal && q.pal !== p && (q.dir !== p.dir || q.v < p.v0 * .8)) see(q.x, q.z, .62, false);
          if (want) { let nd = Math.max(-1.25, Math.min(1.25, p.nd)); const test = v => tight(c[0] + rx * (p.o + v) + tx, c[2] + rz * (p.o + v) + tz); if (test(nd)) { nd = Math.max(-1.25, Math.min(1.25, p.nd - want * 1.6)); if (test(nd)) nd = p.d; } p.dt = nd; p.hold = .8; } else if ((p.hold = (p.hold || 0) - dt) < 0) p.dt = 0;
          if (go === 0) { p.w = (p.w || 0) + dt; p.d += Math.sign(p.dt - p.d) * Math.min(Math.abs(p.dt - p.d), dt * .5); if (p.w > 3.5) { p.dir *= -1; p.w = 0; p.dt = 0; } } else p.w = 0;
        } else p.dt = 0;
        p.v += Math.max(-4 * dt, Math.min(2 * dt, go - p.v)); const ds = p.v * dt, od = p.d; p.d += Math.max(-.55 * ds, Math.min(.55 * ds, p.dt - p.d)); p.s += ds * p.dir; if (p.s < .5 || p.s > p.T.T - .5) { p.dir = p.s < .5 ? 1 : -1; p.s = Math.min(p.T.T - .5, Math.max(.5, p.s)); }
        const q = at(p.T, p.s); p.x = q[0] - q[4] * (p.o + p.d); p.z = q[2] + q[3] * (p.o + p.d); p.y = q[1]; const lat = ds > 1e-4 ? (p.d - od) / ds : 0, yaw = Math.atan2(-(q[4] * p.dir + q[3] * lat), q[3] * p.dir - q[4] * lat); if (p.ry === undefined) p.ry = yaw; const e = yaw - p.ry; p.ry += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 6);
        p.a += (p.v / p.v0 * (p.jog ? 1.45 : 1) - p.a) * Math.min(1, dt * 6); p.ph = (p.ph + ds * 6.2832 / (p.jog ? 2.3 : 1.42) / p.sz) % 6.2832;
      }
      const d = p.far = Math.hypot(p.x - me.x, p.z - me.z); if (d > FAR || !GE[p.id]) continue; const m = GE[p.id][d < HI ? 0 : 1], i = m.count++, k = p.sz * Math.min(1, (FAR - d) / 20 + .02);
      m.setMatrixAt(i, M.compose(X.set(p.x, p.y, p.z), Q.setFromEuler(E.set(0, p.ry, 0)), S.setScalar(k))); m.instanceColor.array.set(p.col, i * 3); const A = m.an.array, j = i * 4; A[j] = p.still ? Math.sin(t * .8 + p.ph) * .3 : p.ph; A[j + 1] = p.still ? 0 : p.a; A[j + 2] = p.still === 1 ? .85 : p.still === 2 ? .75 + .04 * Math.sin(t * .7 + p.ph) : p.jog ? 1.35 : .22; A[j + 3] = p.still || 0;
    }
    for (const id in GE) for (const m of GE[id]) if (m.count) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.an.needsUpdate = true; else m.count = 0;
  }
  function push(x, z, y) { let r = null; for (const p of V) { if (p.far > 12 || Math.abs((p.y ?? 0) - y) > 1.6) continue; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), R = .52; if (d < R && d > .001) { x = p.x + dx / d * R; z = p.z + dz / d * R; r = [x, z]; } } return r; }
  step(0, 0, 0); return { g, V, PT, step, push, dispose() { for (const m of all) { m.geometry.dispose(); m.customDepthMaterial?.dispose(); m.dispose(); } rod?.dispose(); for (const m of mats) m.dispose(); } };
}
