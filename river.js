// Ven sông Sài Gòn: tàu buýt sông, tàu nhà hàng, sà lan, ghe, bến nổi, đèn đường, ghế đá, lan can, lục bình (textures/river.bin, dựng bằng Blender).
// Kiểu dáng gần đúng; số lượng, chỗ đặt và đường chạy là mô phỏng.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const LITE = matchMedia('(pointer:coarse)').matches, WATER = -1.6, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export async function loadRiver(f = 'river') {
  const [m, bin] = await Promise.all([fetch(`textures/${f}.json`).then(r => r.json()), fetch(`textures/${f}.bin`).then(r => { if (!r.ok) throw Error(f + '.bin ' + r.status); return r.arrayBuffer(); })]), out = {}, A = THREE.InterleavedBufferAttribute;
  for (const k in m) { if (k === 'at') { out.at = m.at; continue; } const [o, n, i, s] = m[k], g = new THREE.BufferGeometry(), u8 = new THREE.InterleavedBuffer(new Uint8Array(bin, o, n * 16), 16); g.setAttribute('position', new A(new THREE.InterleavedBuffer(new Int16Array(bin, o, n * 8), 8), 3, 0)); g.setAttribute('normal', new A(new THREE.InterleavedBuffer(new Int8Array(bin, o, n * 16), 16), 3, 8, true)); g.setAttribute('ao', new A(u8, 1, 11, true)); g.setAttribute('cc', new A(u8, 4, 12, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, o + n * 16, i), 1)); out[k] = { g, s }; }
  return out;
}
/* Xếp chỗ: dò hai mép sông quanh chỗ đứng, đặt lan can, đèn, ghế dọc bờ gần và đèn dọc bờ xa */
export function planRiver(water, solid) {
  const edge = (z, x0, d) => { for (let x = x0; Math.abs(x - x0) < 520; x += d * 2) if (water(x, z) < .3) { let a = x - d * 2, b = x; for (let k = 0; k < 7; k++) { const m = (a + b) / 2; water(m, z) < .3 ? b = m : a = m; } return b; } return null; };
  const mid = []; for (const s of [1, -1]) { let c = -140; for (let z = s > 0 ? 0 : -10; Math.abs(z) <= 900; z += s * 10) { if (water(c, z) < .9) { let f = null; for (let k = 4; k < 260 && f === null; k += 4) for (const q of [c + k, c - k]) if (water(q, z) > .9) { f = q; break; } if (f === null) break; c = f; } const a = edge(z, c, -1), b = edge(z, c, 1); if (a === null || b === null) break; c = (a + b) / 2; mid[s > 0 ? 'push' : 'unshift']([z, a, b]); } }
  const P = { mid, rail: [], lamp: [], bench: [], far: [], way: [] };
  const line = (side, z0, z1, off, step, f) => {      // đi dọc mép nước cách bờ off mét, cứ step mét gọi f(x, z, hướng dọc bờ, hướng ra sông)
    let p = null, L = 0, next = 0, k = 0; for (let z = z0; z <= z1; z += .8) { const m = mid.reduce((a, b) => Math.abs(b[0] - z) < Math.abs(a[0] - z) ? b : a), e = edge(z, (m[1] + m[2]) / 2, side); if (e === null) { p = null; continue; } const q = [e + side * off, z]; if (!p || Math.abs(q[0] - p[0]) > 2.2) { p = q; next = L; continue; } const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; while (next <= L + d) { const t = next - L; f(p[0] + u[0] * t, p[1] + u[1] * t, u, [-side * u[1], side * u[0]], k++); next += step; } L += d; p = q; } };
  const RZ = LITE ? 130 : 330, ok = (x, z) => water(x, z) < .1 && !solid(x, z); let last = null;
  line(1, -RZ, RZ * .9, 1.3, 2.4, (x, z) => { if (last && Math.hypot(x - last[0], z - last[1]) < 2.9) { const a = [(x + last[0]) / 2, (z + last[1]) / 2]; P.rail.push([...a, Math.atan2(x - last[0], z - last[1]), Math.hypot(x - last[0], z - last[1]) / 2.4]); } last = [x, z]; });
  line(1, -330, 300, 3.8, 12, (x, z, u, n, k) => { if (!ok(x, z)) return; if (k % 2) { if (Math.abs(z) > 7) P.lamp.push([x, z, -Math.atan2(u[1], u[0])]); } else for (const o of [-1.9, 1.9]) P.bench.push([x + u[0] * o, z + u[1] * o, -Math.atan2(n[1], n[0])]); });
  line(1, -330, 300, 4.95, 3, (x, z, u, n) => { if (ok(x, z)) P.way.push([x, z, u[0], u[1], n[0], n[1]]); });
  line(-1, -430, 430, 3.8, 28, (x, z, u) => { if (ok(x, z)) P.far.push([x, z, -Math.atan2(u[1], u[0])]); });
  // Bến và tàu nhà hàng neo ở bờ Quận 1
  const at = z => mid.reduce((a, b) => Math.abs(b[0] - z) < Math.abs(a[0] - z) ? b : a), sl = z => { const a = at(z - 20), b = at(z + 20); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  P.pontoon = [at(-215)[1] + 13.5, -215, Math.PI / 2 + sl(-215)]; P.cruise = [at(-72)[1] + 10, -72, Math.PI / 2 + sl(-72)];
  return P;
}
/* Vật liệu chung cho tàu, đèn, xe. Cờ: 1 kính, 2 đèn, 3-6 cửa sổ sáng ban đêm, 7 sơn xe theo màu riêng, 8 vải theo màu riêng, 9 lá hoa */
export function partMat(patch, SK) {
  const mat = patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), [['#include <color_fragment>', `if(wp.y<${(WATER - .02).toFixed(2)})discard;
    float fl=floor(vc.a*255.+.5);diffuseColor.rgb=pow(vc.rgb,vec3(2.2));
    #ifdef USE_COLOR
    if(fl>6.5&&fl<8.5)diffuseColor.rgb*=vColor;
    #endif
    vec3 glow=vec3(0.),vd=normalize(wp-pc);`],
    ['#include <emissivemap_fragment>', `if(fl>.5&&fl<7.5){if(fl>1.5&&fl<2.5)glow=diffuseColor.rgb*(.12+2.2*night);
    else{vec3 wn=inverseTransformDirection(normal,viewMatrix),rf=reflect(vd,wn);vec3 sr=pow(max(mix(Z,H,exp(-max(rf.y,0.)*4.))*day,0.),vec3(2.2));glow=sr*(.1+.75*pow(1.-abs(dot(vd,wn)),4.));if(fl>6.5)glow*=.45;else if(fl>2.5)glow+=vec3(1.,.68,.34)*night*1.1*(.65+.35*sin(wp.x*2.1+wp.z*1.7));}}
    totalEmissiveRadiance+=glow;`], ['#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.55+.45*va;reflectedLight.indirectDiffuse*=va;reflectedLight.indirectDiffuse+=diffuseColor.rgb*cityLamp(wp)*va*.6;']], 'vc=cc;va=ao;', 'varying vec4 vc;varying float va;');
  { const f = mat.onBeforeCompile; mat.onBeforeCompile = s => { f(s); Object.assign(s.uniforms, SK); s.vertexShader = 'attribute vec4 cc;attribute float ao;\n' + s.vertexShader; s.fragmentShader = 'uniform vec3 Z,H;uniform float day;\n' + s.fragmentShader; }; }
  return mat;
}
/* Quầng sáng đèn: [x, y, z, cỡ, r, g, b] */
export function haloPoints(halo, airU, U) {
  const hg = new THREE.BufferGeometry(), hp = new Float32Array(halo.flatMap(h => h.slice(0, 3))), hu = { ...airU, ...U, px: { value: 400 } }; hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('hs', new THREE.BufferAttribute(new Float32Array(halo.map(h => h[3])), 1)); hg.setAttribute('hc', new THREE.BufferAttribute(new Float32Array(halo.flatMap(h => h.slice(4))), 3));
  const hm = new THREE.Points(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: hu,
    vertexShader: 'attribute float hs;attribute vec3 hc;varying vec3 c;uniform float px,night,fk;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=length(p.xyz);p.xyz*=1.-min(.5,.4/d);gl_Position=projectionMatrix*p;float s=hs*px/d;gl_PointSize=clamp(s,3.,220.);c=hc*night*exp(-d*fk*.8)*min(1.,s/3.)*smoothstep(.5,5.,d);if(night<.01)gl_Position=vec4(2.,2.,2.,1.);}',
    fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);a=a*a*a*.42+exp(-r*r*160.)*1.1;gl_FragColor=vec4(c*a,min(1.,a));}' }));
  const sz = new THREE.Vector2(); hm.onBeforeRender = (gl, _, cam) => { const t = gl.getRenderTarget(), h = t ? t.height : gl.getDrawingBufferSize(sz).y; hu.px.value = h / 2 * cam.projectionMatrix.elements[5]; hm.material.uniformsNeedUpdate = true; };
  return { m: hm, g: hg, p: hp };
}
/* C: bản đồ thành phố; patch: gắn sương, bóng nhà (city.js); U: đêm; SK: màu trời */
export function makeRiver(R, P, C, airU, U, SK, patch, hsh, REF) {
  const g = new THREE.Group(), H = C.H, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(), S = new THREE.Vector3(), bin = [], add = (m, ref) => { m.frustumCulled = false; if (ref) m.layers.enable(REF); g.add(m); bin.push(m); return m; };
  const mat = partMat(patch, SK);
  const inst = (k, n, ref, cast) => { const m = add(new THREE.InstancedMesh(R[k].g, mat, n), ref); m.castShadow = !!cast; m.receiveShadow = !!cast; m.k = R[k].s; return m; }, set = (m, i, x, y, z, ry, rx = 0, rz = 0, s = 1, sz = 1) => m.setMatrixAt(i, M.compose(X.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(m.k * s, m.k * s, m.k * s * sz)));
  /* ----- bờ ----- */
  const halo = [], glob = (x, y, z, r, s, c) => halo.push([x, y, z, s, ...c]), WARM = [1, .72, .4];
  const rail = inst('rail', P.rail.length, false), lamp = inst('lamp', P.lamp.length, false, true), bench = inst('bench', P.bench.length, false, true), far = inst('lamp', P.far.length, true);
  P.rail.forEach((p, i) => set(rail, i, p[0], H(p[0], p[1]) - .03, p[1], p[2], 0, 0, 1, p[3])); P.bench.forEach((p, i) => set(bench, i, p[0], H(p[0], p[1]) - .02, p[1], p[2]));
  for (const [m, l] of [[lamp, P.lamp], [far, P.far]]) l.forEach((p, i) => { const y = H(p[0], p[1]) - .03; set(m, i, p[0], y, p[1], p[2]); for (const s of [1, -1]) glob(p[0] + Math.cos(p[2]) * .6 * s, y + 3.93, p[1] - Math.sin(p[2]) * .6 * s, 0, m === far ? 10 : 2.6, WARM); });
  /* ----- trên sông ----- */
  const pon = inst('pontoon', 1, true); set(pon, 0, P.pontoon[0], WATER, P.pontoon[1], P.pontoon[2]);
  for (let i = 0; i < 7; i++) glob(P.pontoon[0] - Math.cos(P.pontoon[2]) * (i * 4 - 12), WATER + 3.5, P.pontoon[1] + Math.sin(P.pontoon[2]) * (i * 4 - 12), 0, 5, [1, .85, .6]);
  // Đường chạy: đi bên phải, quay đầu ở hai cuối khúc sông. Vòng ngoài dài hơn vòng trong nên tàu không cắt đường nhau; cùng vòng thì cùng tốc độ
  const near = (l, i, n) => l.slice(Math.max(0, i - n), i + n + 1), LN0 = P.mid.map((p, i, l) => [p[0], Math.max(...near(l, i, 6).map(q => q[1])), Math.min(...near(l, i, 6).map(q => q[2]))]), LANE = LN0.map((p, i, l) => { const w = near(l, i, 6), a = w.reduce((s, q) => s + q[1], 0) / w.length, b = w.reduce((s, q) => s + q[2], 0) / w.length; return [p[0], (a + b) / 2, b - a]; });      // [z, tim luồng, bề rộng luồng]
  const track = (k, zn, zmax) => { const m = LANE.filter(p => p[0] >= -zn && p[0] <= zmax), pt = []; for (const s of [1, -1]) for (let q = 0; q < m.length; q += 5) { const p = m[s > 0 ? q : m.length - 1 - q]; pt.push(new THREE.Vector3(p[1] + s * k * p[2], 0, p[0])); }
    const c = new THREE.CatmullRomCurve3(pt, true, 'centripetal'), n = 400, a = c.getSpacedPoints(n), L = c.getLength(); return { L, at(s) { s = ((s / L) % 1 + 1) % 1 * n; const i = Math.floor(s), f = s - i, p = a[i], q = a[(i + 1) % n], w = a[(i + 4) % n], v = a[(i + n - 3) % n]; return [p.x + (q.x - p.x) * f, p.z + (q.z - p.z) * f, Math.atan2(-(w.z - v.z), w.x - v.x)]; } }; };
  // loại, đường, tốc độ (m/s), chỗ lúc đầu, dài, đèn [x, y, z, cỡ, màu]
  const B = [], T1 = track(-.21, 525, 680), T2 = track(-.075, 415, 550), T3 = track(-.29, 560, 720), T4 = track(-.36, 590, 750)      /* phía bắc quay đầu trước trụ cầu Ba Son */, W1 = [1, .95, .85], ship = (k, t, v, s, len, l) => B.push({ k, t, v, s, len, l });
  const busL = [[2.2, 4.55, 0, 3, W1], [-7.9, 2.7, 0, 5, WARM], [-3, 2.3, 0, 5, WARM], [2, 2.3, 0, 5, WARM]], barL = [[-15, 9.5, 0, 4, W1], [-12.2, 6.1, 0, 5, WARM]], samL = [[-3, 1.55, 0, 2.2, WARM]], zs = (t, z, s) => { let b = 0, e = 1e9; for (let i = 0; i < 400; i++) { const p = t.at(i / 400 * t.L), d = Math.abs(p[1] - z) + (Math.sign(Math.sin(p[2])) === s ? 0 : 500); if (d < e) { e = d; b = i / 400 * t.L; } } return b; };      // chỗ trên đường chạy ứng với z, theo chiều s (1: ngược về bắc)
  ship('bus', T1, 6, zs(T1, 110, 1), 18.5, busL); ship('bus', T1, 6, zs(T1, -330, -1), 18.5, busL); ship('barge', T2, 2.4, zs(T2, 210, 1), 44, barL); ship('barge', T2, 2.4, zs(T2, -260, -1), 44, barL);
  ship('sampan', T3, 1.6, zs(T3, 30, 1), 10.4, samL); ship('sampan', T3, 1.6, zs(T3, -150, -1), 10.4, samL); ship('sampan', T4, 1.7, zs(T4, 40, -1), 10.4, samL); ship('sampan', T4, 1.7, zs(T4, -70, 1), 10.4, samL);
  B.push({ k: 'cruise', v: 0, p: P.cruise, len: 42, l: [...Array(9)].flatMap((_, i) => [[-19 + i * 4.2, 9.6, 5, 11, [1.3, 1.2, 1]], [-18 + i * 4, 3.9, -4.4, 9, WARM], [-18 + i * 4, 6.6, -4.4, 9, WARM]]) });
  const by = {}; for (const b of B) { b.i = (by[b.k] ||= { n: 0 }).n++; } for (const k in by) by[k].m = inst(k, by[k].n, true); const n0 = halo.length; for (const b of B) { b.h = halo.length; for (const l of b.l) glob(0, 0, 0, 0, l[3], l[4]); }
  /* ----- lục bình trôi theo dòng ----- */
  const NL = LITE ? 26 : 60, lily = inst('lily', NL, false), LM = P.mid.filter(p => Math.abs(p[0]) < 400), LZ = LM[0][0], LN = (LM.length - 1) * 10; const LL = [...Array(NL)].map((_, i) => ({ z: hsh(i, 1, 91), k: i % 3 ? .93 - .16 * hsh(i, 2, 91) ** 2 : .1 + .8 * hsh(i, 2, 91), s: .55 + .9 * hsh(i, 3, 91), a: hsh(i, 4, 91) * 6.28 }));
  /* ----- vệt nước sau tàu ----- */
  const wg = new THREE.PlaneGeometry(1, 1); wg.rotateX(-Math.PI / 2); const mv = B.filter(b => b.v), wk = add(new THREE.InstancedMesh(wg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { ...airU, ...U, day: SK.day, HC: SK.H },
    vertexShader: 'varying vec2 u;varying vec3 wp;void main(){u=vec2(.5-position.x,position.z*2.);wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
    fragmentShader: `varying vec2 u;varying vec3 wp;uniform sampler2D gt;uniform vec3 fc,pc,HC;uniform float fk,t,day,night;float n(vec2 p){return texture2D(gt,p/256.).r;}
    void main(){float a=abs(u.y),x=u.x,e=n(wp.xz*3.1+t*.6)*.6+n(wp.xz*7.3-t)*.4;float v=exp(-pow((a-.1-x*.82)*(16.-9.*x),2.)),c=smoothstep(.2,.3,x)*exp(-pow(a/(.1+.1*x),2.))*(1.-smoothstep(.3,1.,x));
    float o=(v*.55*smoothstep(0.,.05,x)*(1.-smoothstep(.35,1.,x))+c*.8)*smoothstep(.25,.75,e+.18)*(1.-smoothstep(.9,1.,a));vec3 k=(HC*.55+.35)*day+vec3(.05,.06,.09)*night;float d=length(wp-pc);gl_FragColor=vec4(mix(k,fc,1.-exp(-d*fk)),o*.75);}` }), mv.length), false);
  /* ----- quầng sáng đèn ----- */
  const { m: hm, g: hg, p: hp } = haloPoints(halo, airU, U); add(hm, true);
  function step(t) {
    let w = 0; for (const b of B) {
      const p = b.p || b.t.at(b.s + b.v * t), q = b.i * 1.7 + b.len, big = b.len > 30 ? .3 : 1, y = WATER + .05 * big * Math.sin(t * .9 + q), rx = .022 * big * Math.sin(t * .75 + q * 2), rz = .008 * big * Math.sin(t * .6 + q) + (b.k === 'bus' ? .012 : 0), m = by[b.k].m; b.x = p[0]; b.z = p[1];
      set(m, b.i, p[0], y, p[1], p[2], rx, rz); M.scale(X.set(1 / m.k, 1 / m.k, 1 / m.k)); b.l.forEach((l, j) => { X.set(l[0], l[1], -l[2]).applyMatrix4(M).toArray(hp, (b.h + j) * 3); });
      if (b.v) { const L = b.len * .9 + b.v * 9, W = L * .42 + b.len * .08, c = Math.cos(p[2]), s = -Math.sin(p[2]), o = b.len * .46 - L / 2; wk.setMatrixAt(w++, M.compose(X.set(p[0] + c * o, WATER + .03, p[1] + s * o), Q.setFromEuler(E.set(0, p[2], 0)), S.set(L, 1, W))); }
    }
    LL.forEach((l, i) => { const z = (l.z * LN + t * .35) % LN, f = z / 10, j = Math.min(LM.length - 2, Math.floor(f)), a = LM[j], b = LM[j + 1], e = f - j, x0 = a[1] + (b[1] - a[1]) * e, x1 = a[2] + (b[2] - a[2]) * e; set(lily, i, x0 + 3 + (x1 - x0 - 6) * l.k, WATER + .01 + .015 * Math.sin(t + i), LZ + z, l.a + .05 * Math.sin(t * .2 + i), 0, 0, l.s * Math.min(1, z / 15, (LN - z) / 15) + .001); });
    for (const k in by) by[k].m.instanceMatrix.needsUpdate = true; wk.instanceMatrix.needsUpdate = lily.instanceMatrix.needsUpdate = hg.attributes.position.needsUpdate = true;
  }
  step(0); return { g, step, B, P, dispose() { for (const m of bin) { m.dispose?.(); if (m.geometry === wg || m.geometry === hg) m.geometry.dispose(); if (m.material !== mat) m.material.dispose(); } mat.dispose(); } };
}
